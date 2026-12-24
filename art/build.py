"""The drawing workshop: turns the drawings of objects/ into the images of the game.

Usage: python art/build.py
Only needed after a change in art/. The game never uses Python: it has its own copy of everything, made by publish.py.
Writes in output/, for each object and tier, an image (.png), and the image of each part that fills, empties or moves (charge, fan, flame...).
catalog.json gives, for each object, the tiles it takes and its parts: where they go, when they are visible and how they move.
prompts.json gives the prompt of each drawing, for the Assets module of the game.
Needs Pillow, and Microsoft Edge or Chrome to turn the drawings into PNG.
"""
import importlib
import json
import math
import re
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from kit.motion import LIGHTS, behavior  # noqa: E402
from kit.shapes import FAMILY, PARTS, SIGNS, TEXTURES, places  # noqa: E402

OUTPUT = HERE / "output"
TILE, MARGIN = 128, 16
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "life": "Life support", "nerve": "Command and technical",
            "shared": "Shared elements"}
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
ZOOM = 4      # drawn larger, then reduced: smoother lines
PAGE = 2200   # width of the sheets used for rendering
AREA = 4_000_000  # drawings on one sheet, in px: a browser cuts an image taller than 16384 px, zoom included


# Engines lie along the edge of the ship and can be 4 tiles wide; the others hold in 3x3.
LONG = {"thruster_engine"}
# The stick and the seat of a bridge say what it is: no sign.
NO_SIGN = {"nerve_bridge"}


class Drawing:
    """One version of an object. Several versions of a component can come from the same file: the same machine, in other shapes."""

    def __init__(self, source, version=None):
        module = importlib.import_module("objects." + source.replace("/", "."))
        name = f"{source.split('/')[0]}/{version}" if version else source
        self.name, self.module, self.source = name, module, source
        # The prompt: a general description, then one line per tier.
        self.brief, *notes = re.split(r"\s*\bT[1-4]: ", " ".join(module.__doc__.split()))
        self.notes = dict(enumerate(notes, 1))
        self.tiers = getattr(module, "TIERS", (1, 2, 3, 4))
        # One shape per tier: a letter is a tile in the ship (which one says what is drawn on it), O a tile in space, a dot a free tile.
        shapes = version and {t: rows.split("/") for t, rows in enumerate(module.SHAPES[version], 1)}
        self.letters = shapes
        self.shape = shapes and {t: [re.sub("[^O.]", "X", line) for line in shapes[t]] for t in self.tiers}
        if self.shape:
            self.cells = {t: [(x, y) for y, line in enumerate(s) for x, c in enumerate(line) if c != "."] for t, s in self.shape.items()}
            self.inside = {t: [(x, y) for x, y in self.cells[t] if s[y][x] == "X"] for t, s in self.shape.items()}
            self.size = {t: (len(s[0]) * TILE - 2 * MARGIN, len(s) * TILE - 2 * MARGIN) for t, s in self.shape.items()}
        else:
            self.size = {t: module.PIXELS for t in self.tiers}
        self.component = name.split("/")[0]
        self.properties = json.loads((HERE / "objects" / self.component / "properties.json").read_text(encoding="utf-8"))
        self.family = name.split("/")[0].split("_")[0]

    def file(self, tier):
        """Name of the image, without its parts and without extension. It is also the id of the object."""
        name = self.name.removeprefix("shared/").replace("/", "_")
        return f"{name}_t{tier}" if len(self.tiers) > 1 else name


def load():
    order = list(FAMILIES)
    drawings = []
    for p in sorted((HERE / "objects").glob("*/*.py")):
        # Drawings kept for later: neither built nor sent to the game.
        if json.loads((p.parent / "properties.json").read_text(encoding="utf-8")).get("unused"):
            continue
        source = f"{p.parent.name}/{p.stem}"
        versions = getattr(importlib.import_module("objects." + source.replace("/", ".")), "SHAPES", [None])
        drawings += [Drawing(source, v) for v in versions]
    names = [d.name for d in drawings]
    if len(set(names)) < len(names):
        raise SystemExit("Two files have the same version: " + ", ".join(sorted({n for n in names if names.count(n) > 1})))
    number = lambda d: int(d.name.split("/v")[1]) if d.shape else 0
    return sorted(drawings, key=lambda d: (order.index(d.family), d.component, number(d), d.name))


def check_composition(d, tier):
    """Refuse absurd shapes: tiles apart from each other, a gun or a nozzle that does not have free space in front of it."""
    ship, space, wrong = set(d.inside[tier]), set(d.cells[tier]) - set(d.inside[tier]), lambda why: SystemExit(f"{d.name} T{tier}: {why}")
    seen, todo = set(), [min(ship)]
    while todo:
        x, y = todo.pop()
        if (x, y) in ship - seen:
            seen.add((x, y))
            todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    if seen != ship:
        raise wrong("the tiles in the ship must hold together")
    if any((x + 1, y + b) in ship and (x + 1, y) not in ship and (x, y + b) not in ship for x, y in ship for b in (1, -1)):
        raise wrong("two tiles touch by a corner only, around a tile that nobody can reach")
    if d.family == "weapon" and (len(space) != 1 or not all((x, y + 1) in ship and min(b for _, b in ship) > y for x, y in space)):
        raise wrong("a weapon has one tile in space, ahead of the whole machine, in front of its gun")
    if d.family == "thruster" and (len(space) != tier or not all((x, y - 1) in ship and not any(a == x and b > y for a, b in ship | space) for x, y in space)):
        raise wrong("an engine has one nozzle per tier, each right behind a tile in the ship, with nothing behind it")
    if d.family not in ("weapon", "thruster") and space:
        raise wrong("this component has no tile in space")


def check_fairness(drawings):
    """At each tier, all geometries of a component take the same number of tiles. A component gets larger at each tier."""
    groups = {}
    for d in drawings:
        if d.shape:
            groups.setdefault(d.component, []).append(d)
    for d in drawings:
        for tier in d.tiers if d.shape else ():
            check_composition(d, tier)
    for component, group in groups.items():
        for tier in (1, 2, 3, 4):
            for what, count in (("tiles", lambda d: len(d.cells[tier])), ("tiles in the ship", lambda d: len(d.inside[tier]))):
                if len({count(d) for d in group}) > 1:
                    raise SystemExit(f"{component} T{tier}: every geometry must have the same number of {what}, not " + ", ".join(f"{count(d)} ({d.name})" for d in group))
        seen = {}
        for d in group:
            for tier in (1, 2, 3, 4):
                wide = 4 if component in LONG else 3
                if len(d.shape[tier]) > 3 or max(len(line) for line in d.shape[tier]) > wide or len({len(line) for line in d.shape[tier]}) > 1:
                    raise SystemExit(f"{d.name} T{tier}: a shape is a rectangle of {wide}x3 tiles at most")
                if tier > 1 and len(d.inside[tier]) <= len(d.inside[tier - 1]):
                    raise SystemExit(f"{d.name}: T{tier} must take more tiles than T{tier - 1}")
            # Small shapes can be the same: there is only one shape of 1 or 2 tiles. The largest ones must all differ, even rotated.
            turns, rows = [], d.shape[4]
            for _ in range(4):
                rows = ["".join(r) for r in zip(*rows[::-1])]
                turns.append(tuple(rows))
            if min(turns) in seen:
                raise SystemExit(f"{d.name} has the same T4 shape as {seen[min(turns)]}")
            seen[min(turns)] = d.name


def find_places(svg, name):
    """Take the marks out of a drawing. Returns the drawing, and for each mark of separate(): number of the part, x, y, turn, scale. Then the seat, if there is one."""
    found, seats = [], []

    def walk(node, x, y, turn, scale):
        for what, values in re.findall(r"(\w+)\(([^)]*)\)", node.get("transform", "")):
            v = [float(i) for i in values.replace(",", " ").split()]
            if what == "translate":
                a, (dx, dy) = math.radians(turn), (v + [0])[:2]
                x, y = x + scale * (dx * math.cos(a) - dy * math.sin(a)), y + scale * (dx * math.sin(a) + dy * math.cos(a))
            elif what == "rotate":
                turn += v[0]
            elif what == "scale":
                scale *= v[0]
        if node.tag == "part":
            found.append((int(node.get("n")), x, y, turn, scale))
        if node.tag == "seat":
            seats.append((x, y, turn))
        for child in node:
            walk(child, x, y, turn, scale)

    walk(ET.fromstring(f"<svg>{svg}</svg>"), 0, 0, 0, 1)
    missing = set(range(len(PARTS))) - {f[0] for f in found}
    if missing:
        raise SystemExit(f"{name}: add what separate() returns to the drawing, for " + ", ".join(sorted({PARTS[i]["kind"] for i in missing})))
    if len(seats) > 1:
        raise SystemExit(f"{name}: a machine has one seat")
    return re.sub(r'<part n="\d+"/>|<seat/>', "", svg), sorted(found, key=lambda f: f[0]), next(iter(seats), None)


def draw_all(drawings):
    """Every image to make, by tier: {file name: (width, height, drawing, view box)}. Also the parts of each object, see separate() in the kit,
    as written in the JSON, and their seat. The same part on several objects is one image, whose name starts with `part_`."""
    sheets, parts, used, seats = {t: {} for t in (1, 2, 3, 4)}, {}, {}, {}
    files = {d.name: d for d in drawings}
    for d in drawings:
        for tier in d.tiers:
            PARTS.clear()
            name, (width, height) = d.file(tier), d.size[tier]
            svg, marks, seats[name] = find_places(d.module.draw(tier, d.letters[tier]) if d.shape else d.module.draw(tier), name)
            sheets[tier][d.file(tier)] = width, height, svg, f"0 0 {width} {height}"
            drawn = svg + "".join(p["svg"] for p in PARTS)
            if d.shape and d.component not in NO_SIGN and not any(symbol in drawn for _, symbol in SIGNS.values()):
                raise SystemExit(f"{name}: a machine needs its sign, see k.sign()")
            trigger = d.properties.get("trigger", "always") if d.shape else "always"
            groups, level = {}, 0
            for number, x, y, turn, scale in marks:
                p = PARTS[number]
                w, h, drawing = p["w"], p["h"], p["svg"]
                if "<part" in drawing:
                    raise SystemExit(f"{name}: the part {p['kind']} holds another part")
                if abs(scale - 1) > 1e-6:
                    if "count" in p["motion"]:
                        raise SystemExit(f"{name}: a part with several drawings cannot be in a scaled group")
                    w, h, drawing = 2 * math.ceil(w * scale / 2), 2 * math.ceil(h * scale / 2), f'<g transform="scale({scale:.4f})">{drawing}</g>'
                key = tier, p["kind"], w, h, drawing
                used.setdefault(key, []).append(name)
                full = key + (str(p["motion"]),)
                if full not in groups:
                    groups[full] = {"kind": p["kind"], "image": key, "size": [w, h]} | behavior(p["kind"], trigger, p["motion"]) | {"at": []}
                place = {"x": round(x), "y": round(y), "rotation": round(turn, 1) % 360}
                if p["phase"] is not None:
                    place["phase"] = p["phase"] % 1
                if groups[full]["visible"] == "level":
                    level += p["kind"] not in LIGHTS
                    place["level"] = 1 if p["kind"] in LIGHTS else level
                groups[full]["at"].append(place)
            # Storage slots, with the image of what they hold.
            if hasattr(d.module, "SLOTS"):
                item = files[d.module.ITEM]
                slots = [{"x": round(x), "y": round(y), "rotation": a, "level": i} for i, (x, y, a) in enumerate(places(d.letters[tier], d.module.SLOTS), 1)]
                kind = d.module.ITEM.split("/")[1]
                groups["slots"] = {"kind": kind, "image": item.file(tier) + ".png", "size": list(item.size[item.tiers[0]])} | behavior(kind, trigger, {}) | {"at": slots}
            parts[name] = list(groups.values())
    # Names, once we know which parts are shared.
    names, count = {}, {}
    for key, owners in used.items():
        tier, kind, w, h, drawing = key
        stem = f"part_{kind}_t{tier}" if len(set(owners)) > 1 else f"{owners[0]}_{kind}"
        count[stem] = count.get(stem, 0) + 1
        names[key] = stem + (f"_{count[stem]}" if count[stem] > 1 else "")
        wide = w * next(p.get("animation", {}).get("count", 1) for p in parts[owners[0]] if p["image"] == key)
        sheets[tier][names[key]] = wide, h, drawing, f"{-wide / 2} {-h / 2} {wide} {h}"
    for part in (p for group in parts.values() for p in group):
        if isinstance(part["image"], tuple):
            part["image"] = names[part["image"]] + ".png"
    return sheets, parts, seats


def split(sheets):
    """Sheets small enough for the browser."""
    for items in sheets.values():
        sheet, area = {}, 0
        for name, item in items.items():
            if area > AREA:
                yield sheet
                sheet, area = {}, 0
            sheet[name] = item
            area += (item[0] + 4) * (item[1] + 4)
        yield sheet


def render(number, items, browser, folder):
    """Many images drawn on one sheet by the browser, then cut out."""
    position, x, y, row = {}, 0, 0, 0
    for name, (w, h, _, _) in sorted(items.items(), key=lambda i: -i[1][1]):
        if x + w > PAGE:
            x, y, row = 0, y + row + 4, 0
        position[name] = x, y
        x, row = x + w + 4, max(row, h)
    body = f'<svg width="0" height="0">{TEXTURES}</svg>' + "".join(
        f'<svg style="left:{position[name][0]}px;top:{position[name][1]}px" width="{w}" height="{h}" viewBox="{box}">{svg}</svg>' for name, (w, h, svg, box) in items.items())
    if (y + row) * ZOOM > 16000:
        raise SystemExit("A sheet is too tall for the browser: reduce AREA.")
    page = folder / f"{number}.html"
    page.write_text(f"<!DOCTYPE html><style>body{{margin:0}}svg{{position:absolute;overflow:hidden}}</style>{body}", encoding="utf-8")
    shot = folder / f"{number}.png"
    subprocess.run([browser, "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
                    "--default-background-color=00000000", f"--force-device-scale-factor={ZOOM}",
                    f"--user-data-dir={folder / f'browser{number}'}", f"--window-size={PAGE},{y + row}",
                    f"--screenshot={shot}", page.as_uri()], check=True, timeout=60, capture_output=True)
    # Edge can return before the image is written.
    for _ in range(150):
        try:
            sheet = Image.open(shot).convert("RGBA")
            break
        except OSError:
            time.sleep(.2)
    else:
        raise SystemExit("The browser did not produce the image.")
    images = {name: sheet.crop((x * ZOOM, y * ZOOM, (x + items[name][0]) * ZOOM, (y + items[name][1]) * ZOOM)).resize(items[name][:2], Image.LANCZOS) for name, (x, y) in position.items()}
    blank = [name for name, image in images.items() if not image.getchannel("A").getbbox()]
    if blank:
        raise SystemExit("Nothing is drawn in: " + ", ".join(blank))
    return images


def make_images(drawings):
    """Images by file name, then the parts, the levels and the seat of each object."""
    browser = next((b for b in BROWSERS if Path(b).exists()), None)
    if not browser:
        raise SystemExit("Microsoft Edge or Chrome is needed.")
    sheets, parts, seats = draw_all(drawings)
    check_motion(drawings, parts)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp, ThreadPoolExecutor(8) as pool:
        images = {name: image for sheet in pool.map(lambda i: render(*i, browser, Path(temp)), enumerate(split(sheets))) for name, image in sheet.items()}
    for d in drawings:
        for tier in d.tiers if d.shape else ():
            check_shape(d, tier, images[d.file(tier)])
    levels = {name: max((at.get("level", 0) for p in group for at in p["at"]), default=0) for name, group in parts.items()}
    for component in {d.component for d in drawings if d.shape}:
        for tier in (1, 2, 3, 4):
            if len({levels[d.file(tier)] for d in drawings if d.component == component}) > 1:
                raise SystemExit(f"{component} T{tier}: every geometry must have the same number of charges")
    return images, parts, levels, seats


def check_motion(drawings, parts):
    """Every machine has something that moves, in each tier. The storage only fills."""
    still = [d.file(tier) for d in drawings if d.shape and not hasattr(d.module, "SLOTS") for tier in d.tiers if not any("animation" in p for p in parts[d.file(tier)])]
    if still:
        raise SystemExit("Nothing moves on: " + ", ".join(still))


def check_shape(d, tier, image):
    """Warn when a drawing covers a tile that is not in its shape."""
    alpha = image.getchannel("A")
    for y, line in enumerate(d.shape[tier]):
        for x, c in enumerate(line):
            if c == ".":
                left, top = x * TILE - MARGIN, y * TILE - MARGIN
                box = (max(0, left), max(0, top), min(d.size[tier][0], left + TILE), min(d.size[tier][1], top + TILE))
                if alpha.crop(box).point(lambda a: 255 if a > 40 else 0).getbbox():
                    print(f"Warning: {d.name} T{tier} covers the empty tile {x},{y} of its shape")


def describe(d, tier, parts, levels, seat):
    """One object in catalog.json. Any field of its properties.json is copied as it is. The rules (effects, prices...) are in the game, not here."""
    component, geometry = d.name.split("/")
    data = {"id": d.file(tier), "image": d.file(tier) + ".png", "family": d.family, "component": component, "geometry": geometry}
    if len(d.tiers) > 1:
        data["tier"] = tier
    data |= d.properties if d.shape else d.properties[geometry]
    if d.shape:
        data |= {"size": [len(d.shape[tier][0]), len(d.shape[tier])], "tiles": [{"x": x, "y": y, "type": "ship" if (x, y) in d.inside[tier] else "space"} for x, y in d.cells[tier]]}
    if seat:
        x, y, turn = seat
        # In tiles, from the top left corner of the shape: the crew does not know pixels.
        data["seat"] = {"x": round((x + MARGIN) / TILE, 3), "y": round((y + MARGIN) / TILE, 3), "rotation": round(turn) % 360}
    if parts:
        data["parts"] = parts
    if levels:
        data["levels"] = levels
    return data


def main():
    drawings = load()
    check_fairness(drawings)
    images, parts, levels, seats = make_images(drawings)
    OUTPUT.mkdir(exist_ok=True)
    objects = [describe(d, tier, parts[d.file(tier)], levels[d.file(tier)], seats[d.file(tier)]) for d in drawings for tier in d.tiers]
    # Every link must lead to an image.
    lost = {(o["id"], link) for o in objects for link in [o["image"]] + [p["image"] for p in o.get("parts", [])] if link[:-4] not in images}
    if lost:
        raise SystemExit("Links to missing images: " + ", ".join(f"{a} -> {b}" for a, b in sorted(lost)))
    with ThreadPoolExecutor() as pool:
        list(pool.map(lambda i: i[1].save(OUTPUT / f"{i[0]}.png"), images.items()))
    # Remove the images of objects that no longer exist.
    for old in OUTPUT.glob("*.png"):
        if old.stem not in images:
            old.unlink()
    # One object per line: git shows which ones changed.
    line = lambda data: json.dumps(data, ensure_ascii=False)
    families = {f: {"name": name, "color": FAMILY.get(f, ("", "#8D8798"))[1]} for f, name in FAMILIES.items()}
    text = '{\n"families": ' + line(families) + ',\n"objects": [\n' + ",\n".join(map(line, objects)) + "\n]\n}\n"
    (OUTPUT / "catalog.json").write_text(text, encoding="utf-8", newline="\n")
    # One prompt per file of objects/, with the versions it draws.
    prompts = {}
    for d in drawings:
        prompts.setdefault(d.source, {"source": d.source, "names": [], "brief": d.brief, "notes": d.notes})["names"].append(d.name)
    (OUTPUT / "prompts.json").write_text("[\n" + ",\n".join(map(line, prompts.values())) + "\n]\n", encoding="utf-8", newline="\n")
    print(f"{len(drawings)} drawings, {len(objects)} objects and {len(images)} images in art/output/. To send them to the game: python art/publish.py")


if __name__ == "__main__":
    main()
