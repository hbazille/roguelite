"""Make every image of the game from the drawings in objects/.

Usage: python art/build.py
Writes game/ (transparent PNG files), catalogue.html and ship.png.
Needs Pillow, and Microsoft Edge or Chrome to turn the drawings into PNG.
"""
import html
import importlib
import sys
import tempfile
import time
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
from kit import tiers  # noqa: E402

TILE, MARGIN = 128, 16
FAMILIES = {"weapon": "Weapons", "power": "Power", "shield": "Shield", "thruster": "Thrusters", "nerve": "Command and technical",
            "storage": "Storage", "": "Shared elements"}
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
ZOOM = 4      # drawn larger, then reduced: smoother lines
PAGE = 960    # width of the sheet used for rendering


class Drawing:
    def __init__(self, name):
        module = importlib.import_module(f"objects.{name}")
        self.name, self.module = name, module
        self.brief = " ".join(module.__doc__.split())
        self.tiles = getattr(module, "TILES", None)
        self.width, self.height = getattr(module, "PIXELS", None) or tuple(t * TILE - 2 * MARGIN for t in self.tiles)
        self.treatment = getattr(module, "TREATMENT", "metal")
        family = name.split("_")[0]
        self.family = family if self.tiles else ""
        self.svg = module.draw()


def load():
    order = list(FAMILIES)
    drawings = [Drawing(p.stem) for p in sorted((HERE / "objects").glob("*.py"))]
    return sorted(drawings, key=lambda d: (order.index(d.family), d.name))


def render(tier, drawings, position, height, browser, folder):
    parts = ""
    for d in drawings:
        x, y = position[d.name]
        content = tiers.apply(d.svg, tier, d.treatment, d.width, d.height)
        parts += f'<svg style="left:{x}px;top:{y}px" width="{d.width}" height="{d.height}" viewBox="0 0 {d.width} {d.height}">{content}</svg>'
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
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp, ThreadPoolExecutor(3) as pool:
        sheets = list(pool.map(lambda t: render(t, drawings, position, y + row, browser, Path(temp)), (1, 2, 3)))
    images = {}
    for d in drawings:
        x, y = position[d.name]
        box = (x * ZOOM, y * ZOOM, (x + d.width) * ZOOM, (y + d.height) * ZOOM)
        for tier, sheet in enumerate(sheets, 1):
            images[d.name, tier] = sheet.crop(box).resize((d.width, d.height), Image.LANCZOS)
    return images


def files(d):
    return [f"{d.name}.png"] if d.treatment == "none" else [f"{d.name}_t{t}.png" for t in (1, 2, 3)]


def catalogue(drawings):
    """Page showing every object with its prompt."""
    body, family = "", None
    for d in drawings:
        if d.family != family:
            family = d.family
            body += f"<h2>{FAMILIES[family]}</h2>"
        size = f"{d.tiles[0]}x{d.tiles[1]} tiles" if d.tiles else f"{d.width}x{d.height} px"
        slots = f" · {len(d.module.SLOTS)} slots" if hasattr(d.module, "SLOTS") else ""
        pictures = "".join(f'<img src="game/{f}" alt="">' for f in files(d))
        body += (f'<section><div class="art">{pictures}</div><h3>{d.name}</h3><small>{size}{slots}</small>'
                 f'<p>{html.escape(d.brief)}</p><button data-name="{d.name}">Copy the redraw prompt</button></section>')
    page = (HERE / "kit" / "catalogue_template.html").read_text(encoding="utf-8")
    (HERE / "catalogue.html").write_text(page.replace("{{BODY}}", body).replace("{{VERSION}}", str(int(time.time()))), encoding="utf-8")


def ship(drawings, images):
    """Everything together on a small test ship, on a transparent background."""
    modules = {d.name: d.module for d in drawings}
    layout = [  # name, tier, x, y in tiles
        ("weapon_laser", 1, 1, 0), ("weapon_laser", 3, 4, 0), ("nerve_bridge", 2, 2, 0),
        ("weapon_ion", 2, 0, 1), ("weapon_ion", 3, 5, 1), ("nerve_hacking", 2, 1, 2), ("power_reactor", 3, 2, 2),
        ("weapon_rocket", 2, 4, 2), ("nerve_engineering", 1, 4, 3), ("storage_cabinet", 1, 0, 2),
        ("shield_generator", 2, 0, 4), ("weapon_drone_bay", 1, 4, 4), ("storage_rack", 2, 2, 4), ("storage_chest", 3, 2, 5),
        ("nerve_sensors", 3, 3, 5), ("storage_carousel", 3, 2, 6), ("power_battery", 1, 0, 6), ("thruster_engine", 2, 1, 6),
        ("thruster_engine", 3, 4, 6), ("thruster_maneuver", 1, 5, 6), ("thruster_maneuver", 2, 0, 7), ("power_battery", 3, 5, 7),
    ]
    image = Image.new("RGBA", (7 * TILE, 9 * TILE))
    for x in range(6):
        for y in range(8):
            if (x, y) not in {(0, 0), (5, 0)}:
                image.alpha_composite(images["floor", 1], (x * TILE + 64, y * TILE + 64))
    stock = ["shot_rocket", "weapon_ion", "shot_rocket", "power_battery", "weapon_rocket", "drone", "weapon_laser"]
    for name, tier, x, y in layout:
        left, top = x * TILE + 64 + MARGIN, y * TILE + 64 + MARGIN
        image.alpha_composite(images[name, tier], (left, top))
        # Some stored items, to show how slots are used.
        for i, (sx, sy, _) in enumerate(getattr(modules[name], "SLOTS", [])):
            if i % 3 != 2:
                item = images[stock[i % len(stock)], 2].copy()
                item.thumbnail((29, 29), Image.LANCZOS)
                image.alpha_composite(item, (round(left + sx - item.width / 2), round(top + sy - item.height / 2)))
        for px, py in getattr(modules[name], "PADS", [])[:tier]:
            image.alpha_composite(images["drone", tier], (left + px - 32, top + py - 32))
    for name, tier, x, y in [("wall", 1, 0, 4), ("door", 1, 1, 4), ("door_open", 2, 2, 4), ("wall", 2, 3, 4), ("wall", 3, 4, 4), ("door", 3, 5, 4),
                             ("reinforcement", 1, 1, 0), ("reinforcement", 2, 2, 0), ("reinforcement", 2, 3, 0), ("reinforcement", 3, 4, 0)]:
        image.alpha_composite(images[name, tier], (x * TILE + 64, y * TILE + 64 - 16))
    image.save(HERE / "ship.png")


def main():
    drawings = load()
    images = make_images(drawings)
    out = HERE / "game"
    out.mkdir(exist_ok=True)
    wanted = set()
    for d in drawings:
        for tier, file in enumerate(files(d), 1):
            images[d.name, tier].save(out / file)
            wanted.add(file)
    for old in out.glob("*.png"):
        if old.name not in wanted:
            old.unlink()
    catalogue(drawings)
    ship(drawings, images)
    print(f"{len(drawings)} objects, {len(wanted)} images in art/game/")


if __name__ == "__main__":
    main()
