"""Send the backgrounds of output/ to the game: game/public/backgrounds/, with its list, backgrounds.json.

Usage: python art/backgrounds/publish.py
What is in output/ is what goes in the game: delete the images that you do not keep before publishing.
A zone with no image in output/ (not made on this computer) stays as it is in the game, unless its prompt is gone.
"""
import json
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
SOURCE, PROMPTS = HERE / "output", HERE / "prompts"
GAME = HERE.parent.parent / "game" / "public" / "backgrounds"
QUALITY = 90  # WebP: ten times smaller than PNG, with no visible loss on these soft images


def main():
    images = sorted(SOURCE.glob("*/*.png"))
    if not images:
        raise SystemExit("Nothing to send. Make the images first: art\\backgrounds\\generate.bat")
    new = removed = 0
    for image in images:
        target = GAME / image.parent.name / f"{image.stem}.webp"
        if not target.exists():  # the name holds the seed: a file never changes
            target.parent.mkdir(parents=True, exist_ok=True)
            Image.open(image).convert("RGB").save(target, "WEBP", quality=QUALITY, method=6)
            new += 1
    made = {image.parent.name for image in images}
    zones = {prompt.stem for prompt in PROMPTS.glob("*.txt")}
    for target in GAME.glob("*/*.webp"):
        zone = target.parent.name
        if zone not in zones or zone in made and not (SOURCE / zone / f"{target.stem}.png").exists():
            target.unlink()
            removed += 1
    catalog = {}
    for target in sorted(GAME.glob("*/*.webp")):
        catalog.setdefault(target.parent.name, []).append(f"{target.parent.name}/{target.name}")
    (GAME / "backgrounds.json").write_text(json.dumps({"zones": catalog}, indent=1) + "\n", encoding="utf-8")
    size = sum(f.stat().st_size for f in GAME.glob("*/*.webp")) / 1e6
    print(f"{new} new, {removed} removed. The game has {sum(map(len, catalog.values()))} backgrounds ({size:.1f} MB).")


if __name__ == "__main__":
    main()
