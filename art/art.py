"""Tile art pipeline. Guide: art/README.md

  python art/art.py status
  python art/art.py generate --category weapon --variants 4
  python art/art.py sheet
  python art/art.py pick weapon_laser_t1 1002
  python art/art.py export
  python art/art.py prompts
"""
import argparse
import json
import os
import re
import shutil
import tomllib
import urllib.error
import urllib.request
from pathlib import Path

ART = Path(__file__).resolve().parent
STYLE = tomllib.loads((ART / "config" / "style.toml").read_text(encoding="utf-8"))
CATEGORIES = tomllib.loads((ART / "config" / "tiles.toml").read_text(encoding="utf-8"))
RAW = Path(os.environ.get("COMFYUI_OUTPUT", STYLE["comfyui"]["output"])) / "tiles"
SIZE = STYLE["module_size"]
RAW_NAME = re.compile(r"(?P<id>.+_t[123])_s(?P<seed>\d+)_\d+_$")

# tile name -> (category, subtype), for example weapon_laser -> (weapon, laser)
TILES = {f"{c}_{s}": (c, s) for c, data in CATEGORIES.items() for s in data["tiles"]}


def build_prompt(name, tier):
    category, subtype = TILES[name]
    data = CATEGORIES[category]
    return STYLE["template"].strip().format(
        subject=data["tiles"][subtype],
        tier=STYLE["tiers"][f"T{tier}"],
        accent=data["accent"],
        background=data["background"],
    )


def raw_images():
    """Latest raw image for each (tile id, seed)."""
    found = {}
    for path in sorted(RAW.glob("*/*.png")):
        match = RAW_NAME.match(path.stem)
        if match:
            found[match["id"], int(match["seed"])] = path
    return found


def cut_out(path):
    """Remove the flat background and reduce to the module size."""
    from PIL import Image, ImageChops

    image = Image.open(path).convert("RGB")
    background = Image.new("RGB", image.size, image.getpixel((2, 2)))
    r, g, b = ImageChops.difference(image, background).split()
    distance = ImageChops.lighter(ImageChops.lighter(r, g), b)
    module = image.convert("RGBA")
    module.putalpha(distance.point(lambda d: 255 if d > STYLE["background_tolerance"] else 0))
    return module.resize((SIZE, SIZE), Image.NEAREST)


def cmd_status(args):
    print(f"{'':10}" + "".join(f"{f'T{t}':>8}" for t in (1, 2, 3)) + "   (picked / total)")
    for category, data in CATEGORIES.items():
        row = f"{category:10}"
        for tier in (1, 2, 3):
            done = sum((ART / "selected" / category / f"{category}_{s}_t{tier}.png").exists() for s in data["tiles"])
            row += f"{done}/{len(data['tiles'])}".rjust(8)
        print(row)


def cmd_generate(args):
    if not (args.names or args.category or args.all):
        raise SystemExit("Choose tile names, --category or --all.")
    unknown = set(args.names) - set(TILES)
    if unknown:
        raise SystemExit(f"Unknown tile(s): {', '.join(sorted(unknown))}. See config/tiles.toml.")
    names = [n for n, (c, _) in TILES.items() if args.all or n in args.names or c in (args.category or [])]

    workflow = json.loads((ART / "config" / "workflow_api.json").read_text(encoding="utf-8"))

    def node(class_type):
        return next(n["inputs"] for n in workflow.values() if n["class_type"] == class_type)

    existing = raw_images()
    queued = skipped = 0
    for name in names:
        for tier in args.tier:
            for seed in range(args.seed, args.seed + args.variants):
                if (f"{name}_t{tier}", seed) in existing and not args.force:
                    skipped += 1
                    continue
                queued += 1
                print(f"{name}_t{tier}  seed {seed}")
                if args.dry_run:
                    continue
                node("PrimitiveStringMultiline")["value"] = build_prompt(name, tier)
                node("RandomNoise")["noise_seed"] = seed
                node("SaveImage")["filename_prefix"] = f"tiles/{TILES[name][0]}/{name}_t{tier}_s{seed}"
                request = urllib.request.Request(
                    STYLE["comfyui"]["url"] + "/prompt",
                    data=json.dumps({"prompt": workflow}).encode(),
                    headers={"Content-Type": "application/json"},
                )
                try:
                    urllib.request.urlopen(request, timeout=30).read()
                except urllib.error.HTTPError as error:
                    raise SystemExit(f"ComfyUI refused the request: {error.read().decode()}")
                except urllib.error.URLError as error:
                    raise SystemExit(f"ComfyUI is not reachable, is it open? ({error.reason})")
    print(f"{queued} image(s) {'to generate' if args.dry_run else 'queued'}, {skipped} already there")


def cmd_sheet(args):
    from PIL import Image, ImageDraw

    groups = {}
    for (tile_id, seed), path in raw_images().items():
        groups.setdefault(f"{path.parent.name}_{tile_id[-2:]}", []).append((tile_id, seed, path))
    (ART / "sheets").mkdir(exist_ok=True)
    cell = SIZE * max(1, 192 // SIZE)
    for group, items in groups.items():
        columns = min(4, len(items))
        rows = -(-len(items) // columns)
        sheet = Image.new("RGB", (columns * (cell + 8), rows * (cell + 40)), "#2B303A")
        draw = ImageDraw.Draw(sheet)
        for i, (tile_id, seed, path) in enumerate(items):
            x, y = (i % columns) * (cell + 8), (i // columns) * (cell + 40)
            big = cut_out(path).resize((cell, cell), Image.NEAREST)
            sheet.paste(big, (x, y), big)
            draw.text((x + 4, y + cell + 4), f"{tile_id}\n{seed}", fill="white")
        sheet.save(ART / "sheets" / f"{group}.png")
        print(f"sheets/{group}.png: {len(items)} image(s)")
    if not groups:
        print(f"No image found in {RAW}")


def cmd_pick(args):
    path = raw_images().get((args.tile, args.seed))
    if not path:
        raise SystemExit(f"No image for {args.tile} with seed {args.seed} in {RAW}")
    target = ART / "selected" / path.parent.name / f"{args.tile}.png"
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(path, target)
    print(f"{path.name} -> selected/{path.parent.name}/{target.name}")


def cmd_export(args):
    count = 0
    for path in sorted((ART / "selected").glob("*/*.png")):
        target = ART / "modules" / path.parent.name / path.name
        target.parent.mkdir(parents=True, exist_ok=True)
        cut_out(path).save(target)
        count += 1
    print(f"{count} module(s) of {SIZE}x{SIZE} px written to modules/")


def cmd_prompts(args):
    for name, (category, _) in TILES.items():
        lines = [f"# {name}", ""]
        for tier in (1, 2, 3):
            lines += [f"## T{tier}: `{name}_t{tier}`", "", "```text", build_prompt(name, tier), "```", ""]
        lines += ["## Variants from the T1 image (image edit workflow)", ""]
        for tier in ("T2", "T3"):
            lines += [f"{tier}:", "", "```text", STYLE["edit_template"].format(tier=STYLE["tiers"][tier]), "```", ""]
        target = ART / "prompts" / category / f"{name}.md"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(TILES)} prompt files written to prompts/")


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
commands = parser.add_subparsers(dest="command", required=True)
commands.add_parser("status", help="show what is picked and what is missing").set_defaults(run=cmd_status)
p = commands.add_parser("generate", help="queue images in ComfyUI")
p.add_argument("names", nargs="*", help="tile names, such as weapon_laser")
p.add_argument("--category", nargs="+", choices=list(CATEGORIES))
p.add_argument("--all", action="store_true", help="every tile")
p.add_argument("--tier", nargs="+", type=int, choices=[1, 2, 3], default=[1])
p.add_argument("--variants", type=int, default=1, help="images per tile, one seed each")
p.add_argument("--seed", type=int, default=1000, help="first seed")
p.add_argument("--force", action="store_true", help="generate again even if the image exists")
p.add_argument("--dry-run", action="store_true", help="only list the images")
p.set_defaults(run=cmd_generate)
commands.add_parser("sheet", help="build contact sheets to compare images").set_defaults(run=cmd_sheet)
p = commands.add_parser("pick", help="keep one image for a tile")
p.add_argument("tile", help="for example weapon_laser_t1")
p.add_argument("seed", type=int)
p.set_defaults(run=cmd_pick)
commands.add_parser("export", help="turn picked images into game modules").set_defaults(run=cmd_export)
commands.add_parser("prompts", help="write copy-paste prompt files").set_defaults(run=cmd_prompts)

args = parser.parse_args()
args.run(args)
