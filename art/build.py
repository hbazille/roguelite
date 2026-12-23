"""Make everything the game needs from the drawings in objects/, in output/, with index.html to browse it.

Usage: python art/build.py
Writes, for each object and tier, an image (.png) and its properties (.json), and the image of each part that fills, empties or moves
(charge, fan, flame...): the JSON says where it goes, when it is visible and how it moves. Storages also get one image per stage. Then ship.png,
a test ship, all in output/, and index.html, next to this file.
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
from kit.motion import LIGHTS, TRIGGERS, behavior  # noqa: E402
from kit.shapes import FAMILY, PARTS, TEXTURES, places  # noqa: E402

OUTPUT = HERE / "output"
TILE, MARGIN = 128, 16
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "life": "Life support", "nerve": "Command and technical",
            "storage": "Storage", "hull": "Hull", "shared": "Shared elements"}
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
# Storages: one full image per level, n0 (empty), n1, n2... The other machines are put together by the game, from their parts.
STORED = {"storage", "storage_missile", "storage_drone"}
ZOOM = 4      # drawn larger, then reduced: smoother lines
PAGE = 2200   # width of the sheets used for rendering
AREA = 4_000_000  # drawings on one sheet, in px: a browser cuts an image taller than 16384 px, zoom included


# Pieces that lie along the edge of the ship can be 4 tiles wide; the others hold in 3x3.
LONG = {"thruster_engine", "hull_reinforcement"}


class Drawing:
    """One version of an object. Several versions of a component can come from the same file: the same machine, in other shapes."""

    def __init__(self, source, version=None):
        module = importlib.import_module("objects." + source.replace("/", "."))
        name = f"{source.split('/')[0]}/{version}" if version else source
        self.name, self.module, self.source = name, module, source
        # The prompt: a general description, then one line per tier.
        text = " ".join(module.__doc__.split())
        self.brief, *notes = re.split(r"\s*\bT[1-4]: ", text)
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
        # Effect tiles: around the component, up to a number of sides that grows with the tier, or the whole ship.
        if "effect" in self.properties:
            for t in self.tiers:
                reach, does = self.properties["effect"]["range"][t - 1], self.properties["effect"]["does"]
                where = "in the whole ship" if reach == "ship" else f"on {len(self.around(t))} tiles, up to {reach} tile{'s' * (reach > 1)} away"
                self.notes[t] += f" Effect: {does[0].lower() + does[1:]} {where}."
        self.family = name.split("/")[0].split("_")[0]

    def around(self, tier):
        """Effect tiles of a tier, beside those of the component, counted from its top left tile: x or y can be negative."""
        reach = self.properties["effect"]["range"][tier - 1]
        if reach == "ship":
            return []
        area = {(x + a, y + b) for x, y in self.cells[tier] for a in range(-reach, reach + 1) for b in range(-reach, reach + 1) if abs(a) + abs(b) <= reach}
        return sorted(area - set(self.cells[tier]), key=lambda p: (p[1], p[0]))

    def file(self, tier):
        """Name of the image and of its properties, without extension."""
        name = self.name.removeprefix("shared/").replace("/", "_")
        return f"{name}_t{tier}" if len(self.tiers) > 1 else name

    def image(self, tier):
        """Name of the main image, without its parts. Empty, for a storage."""
        return self.file(tier) + ("_n0" if self.component in STORED else "")


def load():
    order = list(FAMILIES)
    drawings = []
    for p in sorted((HERE / "objects").glob("*/*.py")):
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
    if d.family not in ("weapon", "thruster", "hull") and space:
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
    """Take the marks left by separate() out of a drawing. Returns the drawing, and for each mark: number of the part, x, y, turn, scale."""
    found = []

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
        for child in node:
            walk(child, x, y, turn, scale)

    walk(ET.fromstring(f"<svg>{svg}</svg>"), 0, 0, 0, 1)
    missing = set(range(len(PARTS))) - {f[0] for f in found}
    if missing:
        raise SystemExit(f"{name}: add what separate() returns to the drawing, for " + ", ".join(sorted({PARTS[i]["kind"] for i in missing})))
    return re.sub(r'<part n="\d+"/>', "", svg), sorted(found, key=lambda f: f[0])


def draw_all(drawings):
    """Every image to make, by tier: {file name: (width, height, drawing, view box)}. Also the parts of each object, see separate() in the kit,
    as written in the JSON. The same part on several objects is one image, whose name starts with `part_`."""
    sheets, parts, used = {t: {} for t in (1, 2, 3, 4)}, {}, {}
    files = {d.name: d for d in drawings}
    for d in drawings:
        for tier in d.tiers:
            PARTS.clear()
            name, (width, height) = d.file(tier), d.size[tier]
            svg, marks = find_places(d.module.draw(tier, d.letters[tier]) if d.shape else d.module.draw(tier), name)
            sheets[tier][d.image(tier)] = width, height, svg, f"0 0 {width} {height}"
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
    return sheets, parts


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
    """Images by file name, and the parts of each object."""
    browser = next((b for b in BROWSERS if Path(b).exists()), None)
    if not browser:
        raise SystemExit("Microsoft Edge or Chrome is needed.")
    sheets, parts = draw_all(drawings)
    check_motion(drawings, parts)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp, ThreadPoolExecutor(8) as pool:
        images = {name: image for sheet in pool.map(lambda i: render(*i, browser, Path(temp)), enumerate(split(sheets))) for name, image in sheet.items()}
    for d in drawings:
        for tier in d.tiers if d.shape else ():
            check_shape(d, tier, images[d.image(tier)])
    levels = {name: max((at.get("level", 0) for p in group for at in p["at"]), default=0) for name, group in parts.items()}
    stages = {}
    for d in drawings:
        for tier in d.tiers if d.component in STORED else ():
            name = d.file(tier)
            # One full image per level, as written in the JSON. An item is there or not.
            for level in range(1, levels[name] + 1):
                images[f"{name}_n{level}"] = images[f"{name}_n0"].copy()
                add_parts(images[f"{name}_n{level}"], 0, 0, images, parts[name], lambda at: at["level"] <= level)
            stages[name] = [{"count": level, "image": f"{name}_n{level}.png"} for level in range(levels[name] + 1)]
    for component in {d.component for d in drawings if d.shape}:
        for tier in (1, 2, 3, 4):
            if len({levels[d.file(tier)] for d in drawings if d.component == component}) > 1:
                raise SystemExit(f"{component} T{tier}: every geometry must have the same number of charges")
    return images, parts, levels, stages


def check_motion(drawings, parts):
    """Every machine has something that moves, in each tier. Storages only fill, and reinforcements are plain armor."""
    still = [d.file(tier) for d in drawings if d.shape and d.family not in ("storage", "hull") for tier in d.tiers if not any("animation" in p for p in parts[d.file(tier)])]
    if still:
        raise SystemExit("Nothing moves on: " + ", ".join(still))


def add_parts(image, left, top, images, parts, shown=lambda at: True):
    """Draw the parts of an object, at rest, on an image where this object is at left, top. The game does the same, with movement."""
    for part in parts:
        source, (w, h), motion = images[part["image"][:-4]], part["size"], part.get("animation", {})
        if motion.get("type") == "frames":
            source = source.crop((0, 0, w, h))
        for at in filter(shown, part["at"]):
            up, a = motion["distance"] * at.get("phase", 0) if motion.get("type") == "rise" else 0, math.radians(at["rotation"])
            piece = source.rotate(-at["rotation"], Image.BICUBIC, expand=True) if at["rotation"] else source
            image.alpha_composite(piece, (round(left + at["x"] + up * math.sin(a) - piece.width / 2), round(top + at["y"] - up * math.cos(a) - piece.height / 2)))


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


def properties(d, tier, parts, levels, stages):
    """Content of the .json file of an image. Any field of properties.json is copied as it is."""
    folder, geometry = d.name.split("/")
    data = {"id": d.file(tier), "image": d.image(tier) + ".png"}
    if d.shape:
        data |= {"component": folder, "geometry": geometry}
    if len(d.tiers) > 1:
        data["tier"] = tier
    data |= d.properties if d.shape else d.properties[geometry]
    if d.shape:
        data |= {"size": [len(d.shape[tier][0]), len(d.shape[tier])], "tiles": [{"x": x, "y": y, "type": "ship" if (x, y) in d.inside[tier] else "space"} for x, y in d.cells[tier]]}
    if "effect" in data:
        effect = data["effect"]
        data["effect"] = {"does": effect["does"], "area": "ship"} if effect["range"][tier - 1] == "ship" else {"does": effect["does"], "area": "tiles", "range": effect["range"][tier - 1]}
        data["tiles"] += [{"x": x, "y": y, "type": "effect"} for x, y in d.around(tier)]
    if parts:
        data["parts"] = parts
    if levels:
        data["levels"] = levels
    if stages:
        data["stages"] = stages
    return data


def to_json(data):
    """Readable JSON: short lists and tiles stay on one line."""
    text = json.dumps(data, indent=2, ensure_ascii=False)
    return re.sub(r"[\[{][^\[\]{}]*[\]}]", lambda m: re.sub(r"\s*\n\s*", " ", m[0]).replace("[ ", "[").replace(" ]", "]"), text) + "\n" if "tiles" in data else text + "\n"


def page(drawings, data):
    """index.html: every object, its prompt and its properties. The data is inside the page, so it opens without a server."""
    show = lambda d, t, p: {"shape": d.shape and d.shape[t], "size": d.size[t]} | {k: p[k] for k in ("id", "name", "image", "trigger", "levels", "overlay") if k in p} | {"parts": p.get("parts", [])}
    objects = [{"name": d.name, "source": d.source, "family": d.family, "familyName": FAMILIES[d.family], "color": FAMILY.get(d.family, ("", "#8D8798"))[1], "component": d.component, "brief": d.brief,
                "notes": d.notes, "tiers": {t: show(d, t, data[d.file(t)]) for t in d.tiers}} for d in drawings]
    content = json.dumps(objects, ensure_ascii=False).replace("<", "\\u003c")
    template = (HERE / "kit" / "page.html").read_text(encoding="utf-8")
    (HERE / "index.html").write_text(template.replace("{{DATA}}", content).replace("{{TRIGGERS}}", json.dumps(TRIGGERS)).replace("{{VERSION}}", str(int(time.time()))), encoding="utf-8")


def draw_hull(image, images, floor, outside, at):
    """The plain hull around the floor. outside: name of the component on each used tile in space. There is no hull in front of the nozzles of an engine."""
    def put(name, x, y, turn):  # x, y: center, in tiles
        piece = images[name].rotate(-90 * turn, expand=True)
        image.alpha_composite(piece, (round(at(x)) - piece.width // 2, round(at(y)) - piece.height // 2))

    ends, posts = {}, {}  # corner of a tile: directions of the hull, and of the edges without hull, that start there
    for x, y in sorted(floor):
        for turn, (dx, dy) in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
            if (x + dx, y + dy) in floor:
                continue
            open_side = outside.get((x + dx, y + dy), "").startswith("thruster")
            bend = any((x + dx - side * dy, y + dy + side * dx) in floor for side in (-1, 1))  # an inner corner covers a part of the piece
            name = "hull_lip" if open_side else "hull" if bend or (x + dx, y + dy) in outside else {0: "hull_window", 2: "hull_vent"}.get((x + y) % 4, "hull")
            put(name, x + .5 + dx / 2, y + .5 + dy / 2, turn)
            for side in (-1, 1):
                corner = x + (1 + dx - side * dy) // 2, y + (1 + dy + side * dx) // 2
                (posts if open_side else ends).setdefault(corner, []).append(turn)
    for (x, y), turns in posts.items():
        if len(set(turns)) > 1:
            put("hull_post", x, y, 0)
    for (x, y), turns in ends.items():
        around = [(x + a, y + b) in floor for a, b in ((-1, 0), (-1, -1), (0, -1), (0, 0))]  # from the bottom left, clockwise
        if len(turns) == 1:
            put("hull_end", x, y, turns[0])
        elif sum(around) == 3:
            put("hull_corner_inner", x, y, (around.index(False) - 2) % 4)
        elif turns[0] != turns[1] or len(turns) > 2:
            for i in (i for i in range(4) if around[i]):
                put("hull_corner", x, y, i)


def ship(drawings, images, parts):
    """Everything together on a small test ship, with all its parts, on a transparent background."""
    objects = {d.name: d for d in drawings}
    layout = [  # name, tier, x, y in tiles
        ("hull_reinforcement/v1", 2, 1, 3),
        ("weapon_laser/v3", 1, 3, 2),
        ("weapon_ion/v2", 2, 5, 1),
        ("weapon_rocket/v2", 3, 7, 0),
        ("weapon_laser/v1", 4, 10, 0),
        ("weapon_ion/v1", 4, 13, 1),
        ("weapon_drone_bay/v1", 3, 16, 0),
        ("weapon_rocket/v3", 3, 19, 1),
        ("hull_reinforcement/v1", 3, 21, 2),
        ("nerve_bridge/v3", 4, 1, 5),
        ("shield_generator/v1", 4, 4, 5),
        ("power_reactor/v2", 3, 8, 5),
        ("nerve_sensors/v1", 3, 11, 5),
        ("storage/v1", 4, 14, 5),
        ("life_oxygen/v3", 4, 17, 5),
        ("power_reactor/v3", 2, 21, 5),
        ("storage_missile/v2", 4, 1, 8),
        ("life_infirmary/v2", 3, 13, 7),
        ("nerve_hacking/v2", 3, 6, 8),
        ("storage_drone/v1", 3, 10, 8),
        ("life_infirmary/v3", 2, 15, 8),
        ("storage/v4", 3, 19, 7),
        ("power_battery/v2", 3, 24, 7),
        ("nerve_sensors/v2", 2, 22, 8),
        ("shield_generator/v2", 2, 4, 9),
        ("power_battery/v1", 2, 18, 9),
        ("storage/v2", 2, 1, 10),
        ("storage/v3", 1, 8, 10),
        ("storage_missile/v1", 1, 11, 10),
        ("storage_drone/v2", 1, 15, 10),
        ("life_oxygen/v2", 1, 20, 10),
        ("life_extinguisher/v1", 3, 12, 11),
        ("thruster_engine/v4", 3, 5, 13),
        ("thruster_engine/v1", 4, 11, 13),
        ("thruster_engine/v3", 3, 18, 13),
    ]
    hull = {3: (7, 18), 4: (3, 22), 5: (1, 24), 6: (1, 24), 7: (1, 24), 8: (1, 24), 9: (1, 24), 10: (1, 24), 11: (1, 24), 12: (4, 21)}  # row: first and last tile
    floor, used = {(x, y) for y, (a, b) in hull.items() for x in range(a, b + 1)}, {}
    for name, tier, x, y in layout:
        floor |= {(x + cx, y + cy) for cx, cy in objects[name].inside[tier]}
    for name, tier, x, y in layout:
        for cx, cy in objects[name].cells[tier]:
            tile = x + cx, y + cy
            if tile in used:
                raise SystemExit(f"Test ship: {name} overlaps {used[tile]} at {tile}")
            if (cx, cy) not in objects[name].inside[tier] and tile in floor:
                raise SystemExit(f"Test ship: {name} needs empty space at {tile}")
            used[tile] = name
    image = Image.new("RGBA", (26 * TILE, 18 * TILE))
    at = lambda v: v * TILE + 64
    for x, y in floor:
        image.alpha_composite(images["floor"], (at(x), at(y)))
    draw_hull(image, images, floor, {tile: name for tile, name in used.items() if tile not in floor}, at)
    for name, tier, x, y in layout:
        d = objects[name]
        left, top, file = at(x) + MARGIN, at(y) + MARGIN, d.file(tier)
        image.alpha_composite(images[d.image(tier)], (left, top))
        # Everything works at once, and storages have some free slots.
        add_parts(image, left, top, images, parts[file], lambda at: "storage" not in name or at["level"] % 3)
    for name, x, y in [("fire", 6, 6), ("breached", 7, 6), ("ionized", 6, 7), ("fire", 11, 6), ("breached", 23, 8), ("ionized", 5, 6)]:
        image.alpha_composite(images[name], (at(x), at(y)))
        add_parts(image, at(x), at(y), images, parts[name])
    for name, tier, x, y in [("wall", 1, 8, 4), ("door", 1, 9, 4), ("wall", 2, 10, 4), ("door", 2, 11, 4), ("wall", 3, 13, 4), ("door_open", 3, 14, 4), ("wall", 4, 15, 4), ("door", 4, 16, 4)]:
        image.alpha_composite(images[f"{name}_t{tier}"], (at(x), at(y) - 16))
    image.save(OUTPUT / "ship.png")


def main():
    drawings = load()
    check_fairness(drawings)
    images, parts, levels, stages = make_images(drawings)
    OUTPUT.mkdir(exist_ok=True)
    data = {}
    for d in drawings:
        for tier in d.tiers:
            name = d.file(tier)
            data[name] = properties(d, tier, parts[name], levels[name], stages.get(name))
            (OUTPUT / f"{name}.json").write_text(to_json(data[name]), encoding="utf-8")
    # Every link of the JSON files must lead to an image.
    lost = {(name, link) for name, d in data.items() for link in [d["image"]] + [x["image"] for x in d.get("parts", []) + d.get("stages", [])] if link[:-4] not in images}
    if lost:
        raise SystemExit("Links to missing images: " + ", ".join(f"{a} -> {b}" for a, b in sorted(lost)))
    with ThreadPoolExecutor() as pool:
        list(pool.map(lambda i: i[1].save(OUTPUT / f"{i[0]}.png"), images.items()))
    # Remove the files of objects that no longer exist.
    for old in OUTPUT.iterdir():
        if old.suffix in (".png", ".json") and old.stem not in (images if old.suffix == ".png" else data) and old.name != "ship.png":
            old.unlink()
    page(drawings, data)
    ship(drawings, images, parts)
    print(f"{len(drawings)} objects, {len(images)} images and {len(data)} JSON files in art/output/. Open art/index.html to see them.")


if __name__ == "__main__":
    main()
