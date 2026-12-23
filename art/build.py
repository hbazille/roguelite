"""Make every image of the game from the drawings in objects/.

Usage: python art/build.py
Writes game/ (transparent PNG files), catalogue.html and ship.png.
Needs Pillow, and Microsoft Edge or Chrome to turn the drawings into PNG.
"""
import html
import importlib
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
from kit.shapes import RUST  # noqa: E402

TILE, MARGIN = 128, 16
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "nerve": "Command and technical",
            "storage": "Storage", "": "Shared elements"}
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
ZOOM = 4      # drawn larger, then reduced: smoother lines
PAGE = 1100    # width of the sheet used for rendering


class Drawing:
    def __init__(self, name):
        module = importlib.import_module(f"objects.{name}")
        self.name, self.module = name, module
        # The prompt: a general description, then one line per tier.
        text = " ".join(module.__doc__.split())
        self.brief, *notes = re.split(r"\s*\bT[1-4]: ", text)
        self.notes = dict(enumerate(notes, 1))
        self.shape = getattr(module, "SHAPE", None)
        if self.shape:
            self.cells = [(x, y) for y, line in enumerate(self.shape) for x, c in enumerate(line) if c == "X"]
            self.width, self.height = len(self.shape[0]) * TILE - 2 * MARGIN, len(self.shape) * TILE - 2 * MARGIN
        else:
            self.width, self.height = module.PIXELS
        self.tiers = getattr(module, "TIERS", (1, 2, 3, 4))
        self.family = name.split("_")[0] if self.shape else ""

    def file(self, tier):
        return f"{self.name}_t{tier}.png" if len(self.tiers) > 1 else f"{self.name}.png"


def load():
    order = list(FAMILIES)
    drawings = [Drawing(p.stem) for p in sorted((HERE / "objects").glob("*.py"))]
    return sorted(drawings, key=lambda d: (order.index(d.family), d.name))


def render(tier, drawings, position, height, browser, folder):
    parts = f'<svg width="0" height="0">{RUST}</svg>' if tier == 1 else ""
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
            if c != "X":
                left, top = x * TILE - MARGIN, y * TILE - MARGIN
                box = (max(0, left), max(0, top), min(d.width, left + TILE), min(d.height, top + TILE))
                if alpha.crop(box).point(lambda a: 255 if a > 40 else 0).getbbox():
                    print(f"Warning: {d.name} T{tier} covers the empty tile {x},{y} of its shape")


def catalogue(drawings):
    """Page showing every object with its prompt."""
    body, family = "", None
    for d in drawings:
        if d.family != family:
            family = d.family
            body += f"<h2>{FAMILIES[family]}</h2>"
        size = f"{len(d.cells)} tiles" if d.shape else f"{d.width}x{d.height} px"
        grid = ""
        if d.shape:
            squares = "".join(f'<i class="{"on" if c == "X" else ""}"></i>' for line in d.shape for c in line)
            grid = f'<div class="grid" style="grid-template-columns:repeat({len(d.shape[0])},10px)">{squares}</div>'
        slots = f" · {len(d.module.SLOTS)} slots" if hasattr(d.module, "SLOTS") else ""
        pictures = "".join(f'<figure><img src="game/{d.file(t)}" alt=""><figcaption>{f"T{t}" if len(d.tiers) > 1 else ""}</figcaption></figure>' for t in d.tiers)
        notes = "".join(f"<li><b>T{t}</b> {html.escape(note)}</li>" for t, note in d.notes.items())
        body += (f'<section><div class="art">{pictures}</div><div class="name">{grid}<h3>{d.name}</h3><small>{size}{slots}</small></div>'
                 f'<div class="prompt"><p>{html.escape(d.brief)}</p><ul>{notes}</ul></div>'
                 f'<button data-name="{d.name}">Copy the redraw prompt</button></section>')
    page = (HERE / "kit" / "catalogue_template.html").read_text(encoding="utf-8")
    (HERE / "catalogue.html").write_text(page.replace("{{BODY}}", body).replace("{{VERSION}}", str(int(time.time()))), encoding="utf-8")


def ship(drawings, images):
    """Everything together on a small test ship, on a transparent background."""
    objects = {d.name: d for d in drawings}
    layout = [  # name, tier, x, y in tiles
        ("weapon_laser", 2, 1, 0), ("weapon_laser", 4, 5, 0), ("nerve_bridge", 3, 3, 0), ("storage_chest", 1, 3, 1), ("storage_chest", 4, 5, 1),
        ("weapon_rocket", 3, 0, 3), ("power_reactor", 4, 3, 3), ("weapon_ion", 2, 6, 3), ("shield_generator", 3, 0, 5), ("weapon_drone_bay", 2, 6, 5),
        ("nerve_engineering", 2, 3, 6), ("nerve_sensors", 2, 0, 8), ("storage_carousel", 3, 2, 8), ("power_battery", 1, 4, 8),
        ("storage_cabinet", 2, 6, 8), ("nerve_hacking", 1, 7, 8), ("storage_rack", 2, 0, 10), ("thruster_engine", 1, 3, 10), ("thruster_engine", 4, 5, 10),
        ("thruster_maneuver", 2, 7, 11), ("thruster_maneuver", 3, 8, 11),
    ]
    used = {}
    for name, _, x, y in layout:
        for cx, cy in objects[name].cells:
            if (x + cx, y + cy) in used:
                raise SystemExit(f"Test ship: {name} overlaps {used[x + cx, y + cy]}")
            used[x + cx, y + cy] = name
    halls = {(4, 2), (3, 3), (5, 3), (6, 3), (8, 3), (1, 3), (3, 5), (5, 5), (6, 5), (8, 5), (4, 7), (7, 7), (5, 8), (8, 8), (8, 9), (1, 10), (2, 10),
             (4, 10), (6, 10), (1, 11), (2, 11), (4, 11), (6, 11)}
    side = 9 * TILE + TILE
    image = Image.new("RGBA", (side, 13 * TILE + TILE))
    at = lambda v: v * TILE + 64
    for x, y in set(used) | halls:
        image.alpha_composite(images["floor", 1], (at(x), at(y)))
    stock = ["shot_rocket", "weapon_ion", "shot_rocket", "power_battery", "weapon_rocket", "drone", "weapon_laser"]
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
            image.alpha_composite(images["drone", tier], (left + px - 32, top + py - 32))
    for name, tier, x, y in [("wall", 1, 0, 5), ("wall", 2, 1, 5), ("door", 2, 2, 5), ("wall", 3, 3, 6), ("door_open", 3, 4, 6), ("wall", 4, 5, 6), ("door", 4, 6, 5), ("door", 1, 8, 5),
                             ("reinforcement", 1, 2, 0), ("reinforcement", 2, 3, 0), ("reinforcement", 3, 4, 0), ("reinforcement", 4, 5, 0)]:
        image.alpha_composite(images[name, tier], (at(x), at(y) - 16))
    image.save(HERE / "ship.png")


def main():
    drawings = load()
    images = make_images(drawings)
    out = HERE / "game"
    out.mkdir(exist_ok=True)
    wanted = {d.file(t) for d in drawings for t in d.tiers}
    for d in drawings:
        for tier in d.tiers:
            images[d.name, tier].save(out / d.file(tier))
    for old in out.glob("*.png"):
        if old.name not in wanted:
            old.unlink()
    catalogue(drawings)
    ship(drawings, images)
    print(f"{len(drawings)} objects, {len(wanted)} images in art/game/")


if __name__ == "__main__":
    main()
