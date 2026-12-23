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
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "nerve": "Command and technical",
            "storage": "Storage", "hull": "Hull", "shared": "Shared elements"}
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
            if not any((x + a, y + b) not in d.cells for x, y in d.inside for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0))) and len(d.inside) < len(d.cells):
                raise SystemExit(f"{d.name}: its tile in the ship is surrounded by its own tiles, it cannot touch the ship")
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


def properties(d, tier, sources):
    """Content of the .json file of an image. Any field of properties.json is copied as it is."""
    folder, geometry = d.name.split("/")
    if folder not in sources:
        sources[folder] = json.loads((HERE / "objects" / folder / "properties.json").read_text(encoding="utf-8"))
    data = {"id": d.file(tier), "image": d.file(tier) + ".png"}
    if d.shape:
        data |= {"component": folder, "geometry": geometry}
    if len(d.tiers) > 1:
        data["tier"] = tier
    data |= sources[folder] if d.shape else sources[folder][geometry]
    if d.shape:
        data |= {"size": [len(d.shape[0]), len(d.shape)], "tiles": [{"x": x, "y": y, "type": "ship" if (x, y) in d.inside else "space"} for x, y in d.cells]}
    return data


def to_json(data):
    """Readable JSON: short lists and tiles stay on one line."""
    text = json.dumps(data, indent=2, ensure_ascii=False)
    return re.sub(r"[\[{][^\[\]{}]*[\]}]", lambda m: re.sub(r"\s*\n\s*", " ", m[0]).replace("[ ", "[").replace(" ]", "]"), text) + "\n" if "tiles" in data else text + "\n"


def page(drawings, data):
    """index.html: every object, its prompt and its properties. The data is inside the page, so it opens without a server."""
    objects = [{"name": d.name, "family": d.family, "familyName": FAMILIES[d.family], "component": d.name.split("/")[0], "brief": d.brief,
                "shape": d.shape, "size": [d.width, d.height], "notes": d.notes, "tiers": {t: data[d.file(t)] for t in d.tiers}} for d in drawings]
    content = json.dumps(objects, ensure_ascii=False).replace("<", "\\u003c")
    template = (HERE / "kit" / "page.html").read_text(encoding="utf-8")
    (HERE / "index.html").write_text(template.replace("{{DATA}}", content).replace("{{VERSION}}", str(int(time.time()))), encoding="utf-8")


def ship(drawings, images):
    """Everything together on a small test ship, on a transparent background."""
    objects = {d.name: d for d in drawings}
    layout = [  # name, tier, x, y in tiles
        ("weapon_laser/v1", 3, 12, 0),
        ("weapon_rocket/v1", 2, 8, 1),
        ("weapon_rocket/v3", 3, 17, 1),
        ("weapon_ion/v1", 2, 4, 4),
        ("weapon_ion/v2", 4, 20, 3),
        ("weapon_laser/v3", 1, 0, 7),
        ("weapon_drone_bay/v1", 4, 24, 7),
        ("hull_reinforcement/v1", 1, 11, 2),
        ("hull_reinforcement/v1", 3, 15, 2),
        ("hull_reinforcement/v1", 2, 7, 3),
        ("hull_reinforcement/v1", 2, 22, 5),
        ("hull_reinforcement/v1", 4, 3, 8),
        ("nerve_bridge/v3", 3, 12, 3),
        ("storage_missile/v1", 2, 8, 4),
        ("storage_missile/v2", 3, 15, 4),
        ("nerve_sensors/v1", 3, 18, 4),
        ("power_battery/v2", 2, 4, 6),
        ("power_reactor/v1", 1, 5, 6),
        ("shield_generator/v2", 4, 8, 6),
        ("nerve_engineering/v3", 3, 11, 6),
        ("nerve_hacking/v3", 3, 15, 7),
        ("power_reactor/v2", 4, 18, 6),
        ("storage_drone/v1", 3, 20, 7),
        ("storage/v1", 4, 1, 9),
        ("storage/v3", 3, 5, 9),
        ("storage/v4", 2, 8, 9),
        ("shield_generator/v1", 3, 11, 9),
        ("storage_drone/v2", 4, 15, 9),
        ("storage/v2", 1, 18, 9),
        ("power_reactor/v3", 2, 21, 9),
        ("thruster_engine/v2", 4, 7, 12),
        ("thruster_engine/v1", 3, 12, 12),
        ("thruster_engine/v2", 2, 17, 12),
    ]
    hull = {3: (11, 15), 4: (7, 19), 5: (7, 19), 6: (4, 22), 7: (4, 22), 8: (4, 22), 9: (1, 25), 10: (1, 25), 11: (6, 20)}  # row: first and last tile
    floor, used = {(x, y) for y, (a, b) in hull.items() for x in range(a, b + 1)}, {}
    for name, _, x, y in layout:
        floor |= {(x + cx, y + cy) for cx, cy in objects[name].inside}
    for name, _, x, y in layout:
        for cx, cy in objects[name].cells:
            tile = x + cx, y + cy
            if tile in used:
                raise SystemExit(f"Test ship: {name} overlaps {used[tile]} at {tile}")
            if (cx, cy) not in objects[name].inside and tile in floor:
                raise SystemExit(f"Test ship: {name} needs empty space at {tile}")
            used[tile] = name
    image = Image.new("RGBA", (28 * TILE, 16 * TILE))
    at = lambda v: v * TILE + 64
    for x, y in floor:
        image.alpha_composite(images["shared/floor", 1], (at(x), at(y)))
    stock = ["shared/missile", "weapon_ion/v3", "power_battery/v1", "shared/drone", "nerve_hacking/v2"]
    for name, tier, x, y in layout:
        left, top = at(x) + MARGIN, at(y) + MARGIN
        image.alpha_composite(images[name, tier], (left, top))
        module = objects[name].module
        # Some stored items, to show how slots are used.
        own = getattr(module, "ITEM", None)
        for i, (sx, sy, _) in enumerate(getattr(module, "SLOTS", [])):
            if i % 3 != 2:
                item = images[own or stock[i % len(stock)], tier if own else 1 + i % 4].copy()
                if not own:
                    item.thumbnail((29, 29), Image.LANCZOS)
                image.alpha_composite(item, (round(left + sx - item.width / 2), round(top + sy - item.height / 2)))
        for px, py in getattr(module, "PADS", [])[:tier]:
            image.alpha_composite(images["shared/drone", tier], (left + px - 32, top + py - 32))
    for name, tier, x, y in [("wall", 1, 5, 9), ("door", 2, 6, 9), ("wall", 2, 7, 9), ("wall", 3, 9, 9), ("door_open", 3, 10, 9), ("wall", 4, 13, 9), ("door", 4, 14, 9)]:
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
