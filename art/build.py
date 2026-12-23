"""Make everything the game needs from the drawings in objects/, in output/, with index.html to browse it.

Usage: python art/build.py
Writes, for each object and tier, an image (.png) and its properties (.json),
and ship.png, a test ship, all in output/; then index.html, next to this file.
Needs Pillow, and Microsoft Edge or Chrome to turn the drawings into PNG.
"""
import importlib
import json
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from kit.shapes import TEXTURES  # noqa: E402

OUTPUT = HERE / "output"
TILE, MARGIN = 128, 16
TIER_NAMES = {1: "copper", 2: "silver", 3: "gold", 4: "obsidian"}
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "nerve": "Command and technical",
            "storage": "Storage", "shared": "Shared elements"}
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
ZOOM = 4      # drawn larger, then reduced: smoother lines
PAGE = 2200    # width of the sheet used for rendering


class Drawing:
    def __init__(self, name):
        module = importlib.import_module("objects." + name.replace("/", "."))
        self.name, self.module = name, module
        # The prompt: a general description, then one line per tier.
        text = " ".join(module.__doc__.split())
        self.brief, *notes = re.split(r"\s*\bT[1-4]: ", text)
        self.notes = dict(enumerate(notes, 1))
        self.shape = getattr(module, "SHAPE", None)
        if self.shape:
            self.cells = [(x, y) for y, line in enumerate(self.shape) for x, c in enumerate(line) if c != "."]
            self.inside = [(x, y) for x, y in self.cells if self.shape[y][x] == "X"]
            self.width, self.height = len(self.shape[0]) * TILE - 2 * MARGIN, len(self.shape) * TILE - 2 * MARGIN
        else:
            self.width, self.height = module.PIXELS
        self.tiers = getattr(module, "TIERS", (1, 2, 3, 4))
        self.family = name.split("/")[0].split("_")[0]

    def file(self, tier):
        """Name of the image and of its properties, without extension."""
        name = self.name.removeprefix("shared/").replace("/", "_")
        return f"{name}_t{tier}" if len(self.tiers) > 1 else name


def load():
    order = list(FAMILIES)
    drawings = [Drawing(f"{p.parent.name}/{p.stem}") for p in sorted((HERE / "objects").glob("*/*.py"))]
    return sorted(drawings, key=lambda d: (order.index(d.family), d.name))


def check_fairness(drawings):
    """All geometries of a component take the same number of tiles, in different shapes."""
    groups = {}
    for d in drawings:
        if d.shape:
            groups.setdefault(d.name.split("/")[0], []).append(d)
    for component, group in groups.items():
        if len({len(d.cells) for d in group}) > 1:
            raise SystemExit(f"{component}: every geometry must take the same number of tiles, not " + ", ".join(f"{len(d.cells)} ({d.name})" for d in group))
        if len({len(d.inside) for d in group}) > 1:
            raise SystemExit(f"{component}: every geometry must take the same number of tiles inside the ship")
        if len({len(getattr(d.module, "SLOTS", [])) for d in group}) > 1:
            raise SystemExit(f"{component}: every geometry must have the same number of slots")
        seen = {}
        for d in group:
            turns, rows = [], [line.replace("O", "X") for line in d.shape]
            for _ in range(4):
                rows = ["".join(r) for r in zip(*rows[::-1])]
                turns.append(tuple(rows))
            if min(turns) in seen:
                raise SystemExit(f"{d.name} has the same shape as {seen[min(turns)]}")
            seen[min(turns)] = d.name


def render(tier, drawings, position, height, browser, folder):
    parts = f'<svg width="0" height="0">{TEXTURES}</svg>'
    for d in drawings:
        if tier in d.tiers:
            x, y = position[d.name]
            parts += f'<svg style="left:{x}px;top:{y}px" width="{d.width}" height="{d.height}" viewBox="0 0 {d.width} {d.height}">{d.module.draw(tier)}</svg>'
    page = folder / f"t{tier}.html"
    page.write_text(f"<!DOCTYPE html><style>body{{margin:0}}svg{{position:absolute;overflow:hidden}}</style>{parts}", encoding="utf-8")
    shot = folder / f"t{tier}.png"
    subprocess.run([browser, "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
                    "--default-background-color=00000000", f"--force-device-scale-factor={ZOOM}",
                    f"--user-data-dir={folder / f'browser{tier}'}", f"--window-size={PAGE},{height}",
                    f"--screenshot={shot}", page.as_uri()], check=True, timeout=60, capture_output=True)
    # Edge can return before the image is written.
    for _ in range(150):
        try:
            return Image.open(shot).convert("RGBA")
        except OSError:
            time.sleep(.2)
    raise SystemExit("The browser did not produce the image.")


def make_images(drawings):
    browser = next((b for b in BROWSERS if Path(b).exists()), None)
    if not browser:
        raise SystemExit("Microsoft Edge or Chrome is needed.")
    position, x, y, row = {}, 0, 0, 0
    for d in sorted(drawings, key=lambda d: -d.height):
        if x + d.width > PAGE:
            x, y, row = 0, y + row + 4, 0
        position[d.name] = (x, y)
        x, row = x + d.width + 4, max(row, d.height)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp, ThreadPoolExecutor(4) as pool:
        sheets = list(pool.map(lambda t: render(t, drawings, position, y + row, browser, Path(temp)), (1, 2, 3, 4)))
    images = {}
    for d in drawings:
        x, y = position[d.name]
        box = (x * ZOOM, y * ZOOM, (x + d.width) * ZOOM, (y + d.height) * ZOOM)
        for tier in d.tiers:
            images[d.name, tier] = sheets[tier - 1].crop(box).resize((d.width, d.height), Image.LANCZOS)
            if d.shape:
                check_shape(d, tier, images[d.name, tier])
    return images


def check_shape(d, tier, image):
    """Warn when a drawing covers a tile that is not in its shape."""
    alpha = image.getchannel("A")
    for y, line in enumerate(d.shape):
        for x, c in enumerate(line):
            if c == ".":
                left, top = x * TILE - MARGIN, y * TILE - MARGIN
                box = (max(0, left), max(0, top), min(d.width, left + TILE), min(d.height, top + TILE))
                if alpha.crop(box).point(lambda a: 255 if a > 40 else 0).getbbox():
                    print(f"Warning: {d.name} T{tier} covers the empty tile {x},{y} of its shape")


def for_tier(value, tier):
    """In properties.json, a list of 4 values gives one value per tier."""
    if isinstance(value, dict):
        return {key: for_tier(v, tier) for key, v in value.items()}
    return value[tier - 1] if isinstance(value, list) and len(value) == 4 else value


def properties(d, tier, sources):
    """Content of the .json file of an image."""
    folder, geometry = d.name.split("/")
    if folder not in sources:
        sources[folder] = json.loads((HERE / "objects" / folder / "properties.json").read_text(encoding="utf-8"))
    source = for_tier(sources[folder] if d.shape else sources[folder][geometry], tier)
    data = {"schema_version": 1, "id": d.file(tier), "name": source.pop("name"), "category": source.pop("category"), "function": source.pop("function")}
    if d.shape:
        data |= {"component": folder, "geometry": geometry}
    if len(d.tiers) > 1:
        data |= {"tier": tier, "metal": TIER_NAMES[tier], "legendary": tier == 4}
    data["image"] = {"file": d.file(tier) + ".png", "size": [d.width, d.height]}
    if d.shape:
        data["image"]["offset"] = [MARGIN, MARGIN]
        data["placement"] = {
            "size": [len(d.shape[0]), len(d.shape)],
            "shape": d.shape,
            "tiles": [{"position": [x, y], "where": "ship" if (x, y) in d.inside else "space"} for x, y in d.cells],
            "rotation": source.pop("rotation"),
            "exhaust": [{"position": [x, y], "side": side} for x, y, side in getattr(d.module, "EXHAUST", [])],
        }
    elif "placed_on" in source:
        data["placement"] = {"on": source.pop("placed_on")}
    props = source.pop("props")
    slots, pads = getattr(d.module, "SLOTS", []), getattr(d.module, "PADS", [])
    if slots:
        props["slots"] = len(slots)
    data |= source | {"props": props}
    if slots:
        data["slots"] = [{"center": [round(x, 1), round(y, 1)], "angle": round(a, 1)} for x, y, a in slots]
    if pads:
        data["pads"] = [{"center": [x, y]} for x, y in pads[:tier]]
    return data


def to_json(data):
    """Readable JSON: short lists and small objects stay on one line."""
    text = json.dumps(data, indent=2, ensure_ascii=False)
    for _ in range(3):
        text = re.sub(r"([\[{])\n\s+([^\[\]{}]*|[^{}\n]*\[[^\[\]{}\n]*\][^{}]*?)\n\s+([\]}])",
                      lambda m: short if len(short := m[1] + re.sub(r"\n\s+", " ", m[2]) + m[3]) < 90 else m[0], text)
    return text + "\n"


def page(drawings, data):
    """index.html: every object, its prompt and its properties. The data is inside the page, so it opens without a server."""
    objects = [{"name": d.name, "family": d.family, "familyName": FAMILIES[d.family], "component": d.name.split("/")[0], "brief": d.brief,
                "notes": d.notes, "tiers": {t: data[d.file(t)] for t in d.tiers}} for d in drawings]
    content = json.dumps(objects, ensure_ascii=False).replace("<", "\\u003c")
    template = (HERE / "kit" / "page.html").read_text(encoding="utf-8")
    (HERE / "index.html").write_text(template.replace("{{DATA}}", content).replace("{{VERSION}}", str(int(time.time()))), encoding="utf-8")


def ship(drawings, images):
    """Everything together on a small test ship, on a transparent background."""
    objects = {d.name: d for d in drawings}
    layout = [  # name, tier, x, y in tiles
        ("weapon_rocket/v2_silo", 3, 3, 0),
        ("nerve_bridge/v3_command", 3, 5, 0),
        ("weapon_rocket/v3_rail", 2, 7, 0),
        ("weapon_ion/v2_lance", 2, 2, 1),
        ("weapon_laser/v2_lance", 4, 10, 1),
        ("weapon_drone_bay/v2_runway", 3, 1, 2),
        ("weapon_laser/v3_broadside", 2, 4, 2),
        ("weapon_ion/v3_storm", 4, 8, 0),
        ("weapon_drone_bay/v3_nest", 2, 4, 3),
        ("power_battery/v2_voltaic_pile", 2, 0, 3),
        ("storage/v4_chests", 2, 7, 3),
        ("power_reactor/v2_tokamak", 4, 9, 4),
        ("nerve_hacking/v2_cipher", 1, 11, 4),
        ("storage/v3_shelf", 3, 1, 5),
        ("nerve_hacking/v3_console", 3, 6, 5),
        ("thruster_maneuver/v1_corner", 1, 12, 2),
        ("nerve_engineering/v2_bench", 3, 10, 6),
        ("shield_generator/v1_cross", 3, 0, 6),
        ("power_reactor/v3_towers", 2, 6, 6),
        ("storage/v1_carousel", 4, 3, 7),
        ("shield_generator/v2_dome", 4, 11, 7),
        ("storage/v2_rack", 1, 5, 7),
        ("nerve_engineering/v3_forge", 2, 1, 8),
        ("nerve_sensors/v2_telescope", 3, 9, 7),
        ("nerve_sensors/v3_array", 1, 6, 8),
        ("thruster_maneuver/v2_lateral", 2, 2, 11),
        ("thruster_engine/v2_twin", 1, 1, 11),
        ("thruster_engine/v3_cluster", 3, 5, 11),
        ("thruster_engine/v1_long", 4, 9, 11),
    ]
    used, floor = {}, set()
    for name, _, x, y in layout:
        for cx, cy in objects[name].cells:
            if (x + cx, y + cy) in used:
                raise SystemExit(f"Test ship: {name} overlaps {used[x + cx, y + cy]}")
            used[x + cx, y + cy] = name
        floor |= {(x + cx, y + cy) for cx, cy in objects[name].inside}
    # Free tiles inside the ship are corridors.
    halls = set()
    for y in range(3, 11):
        row = [x for x, v in floor if v == y] + [1, 11]
        halls |= {(x, y) for x in range(min(row), max(row) + 1)}
    for tile in halls | floor:
        if tile in used and tile not in floor:
            raise SystemExit(f"Test ship: {used[tile]} needs empty space at {tile}")
    image = Image.new("RGBA", (15 * TILE, 15 * TILE))
    at = lambda v: v * TILE + 64
    for x, y in floor | halls:
        image.alpha_composite(images["shared/floor", 1], (at(x), at(y)))
    stock = ["shared/shot_rocket", "weapon_ion/v3_storm", "power_battery/v1_cells", "shared/drone", "nerve_hacking/v2_cipher"]
    for name, tier, x, y in layout:
        left, top = at(x) + MARGIN, at(y) + MARGIN
        image.alpha_composite(images[name, tier], (left, top))
        module = objects[name].module
        # Some stored items, to show how slots are used.
        for i, (sx, sy, _) in enumerate(getattr(module, "SLOTS", [])):
            if i % 3 != 2:
                item = images[stock[i % len(stock)], 1 + i % 4].copy()
                item.thumbnail((29, 29), Image.LANCZOS)
                image.alpha_composite(item, (round(left + sx - item.width / 2), round(top + sy - item.height / 2)))
        for px, py in getattr(module, "PADS", [])[:tier]:
            image.alpha_composite(images["shared/drone", tier], (left + px - 32, top + py - 32))
    for name, tier, x, y in [("wall", 1, 1, 5), ("door", 2, 2, 5), ("wall", 2, 3, 5), ("wall", 3, 4, 7), ("door_open", 3, 5, 7), ("wall", 4, 7, 5), ("door", 4, 8, 5), ("door", 1, 9, 7),
                             ("reinforcement", 1, 4, 0), ("reinforcement", 2, 5, 0), ("reinforcement", 3, 6, 0), ("reinforcement", 4, 7, 0), ("reinforcement", 2, 8, 0)]:
        image.alpha_composite(images["shared/" + name, tier], (at(x), at(y) - 16))
    image.save(OUTPUT / "ship.png")


def main():
    drawings = load()
    check_fairness(drawings)
    images = make_images(drawings)
    OUTPUT.mkdir(exist_ok=True)
    sources, data = {}, {}
    for d in drawings:
        for tier in d.tiers:
            name = d.file(tier)
            data[name] = properties(d, tier, sources)
            images[d.name, tier].save(OUTPUT / f"{name}.png")
            (OUTPUT / f"{name}.json").write_text(to_json(data[name]), encoding="utf-8")
    # Remove the files of objects that no longer exist.
    for old in OUTPUT.iterdir():
        if old.suffix in (".png", ".json") and old.stem not in data and old.name != "ship.png":
            old.unlink()
    page(drawings, data)
    ship(drawings, images)
    print(f"{len(drawings)} objects, {len(data)} images and their properties in art/output/. Open art/index.html to see them.")


if __name__ == "__main__":
    main()
