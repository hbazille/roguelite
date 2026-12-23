"""Send the images made by build.py to the game: art/output/ is copied to game/public/objects/.

Usage: python art/publish.py
Only the files that changed are copied, and those that no longer exist are removed from the game.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE, GAME = HERE / "output", HERE.parent / "game" / "public" / "objects"


def main():
    if not (SOURCE / "catalog.json").exists():
        raise SystemExit("Nothing to send. Make the images first: python art/build.py")
    # Never send a half-made build: it would break the game.
    objects = json.loads((SOURCE / "catalog.json").read_text(encoding="utf-8"))["objects"]
    missing = {i for o in objects for i in [o["image"]] + [p["image"] for p in o.get("parts", [])] if not (SOURCE / i).exists()}
    if missing:
        raise SystemExit(f"{len(missing)} images are missing, such as {min(missing)}. Make them again: python art/build.py")
    GAME.mkdir(parents=True, exist_ok=True)
    files = {f.name for f in SOURCE.iterdir() if f.suffix in (".png", ".json")}
    before = {f.name for f in GAME.iterdir() if f.suffix in (".png", ".json")}
    changed = {n for n in files & before if (SOURCE / n).read_bytes() != (GAME / n).read_bytes()}
    for name in files - before | changed:
        (GAME / name).write_bytes((SOURCE / name).read_bytes())
    for name in before - files:
        (GAME / name).unlink()
    for what, names in (("new", files - before), ("changed", changed), ("removed", before - files)):
        print(f"{len(names):5} {what}" + (": " + ", ".join(sorted(names)[:8]) + (", ..." if len(names) > 8 else "") if names else ""))
    print("The game is up to date. Reload its page to see the images.")


if __name__ == "__main__":
    main()
