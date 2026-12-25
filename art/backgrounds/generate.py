"""Makes space backgrounds with a local ComfyUI, from the texts of prompts/, into output/<zone>/.

Every file of prompts/ is a zone, except style.txt (added to each zone) and negative.txt.
The zone with the fewest images comes first, so successive batches fill all zones evenly.
"""
import argparse
import json
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
PROMPTS = HERE / "prompts"
SHARED = ("style", "negative")
# Both workflows come from templates of ComfyUI. Z-Image Turbo has no negative prompt.
WORKFLOWS = {"klein": "workflow.json", "z_image": "workflow_z_image.json"}
# Nodes that both name the same way
PROMPT, NEGATIVE, WIDTH, HEIGHT, SEED, SAVE = "76", "75:67", "75:68", "75:69", "75:73", "9"


def call(url, payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    request = urllib.request.Request(url, data, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=60) as answer:
        return answer.read()


def read(name):
    return (PROMPTS / f"{name}.txt").read_text(encoding="utf-8").strip()


def make(url, model, zone, width, height, folder):
    """Makes one image of a zone and returns its file."""
    graph = json.loads((HERE / WORKFLOWS[model]).read_text(encoding="utf-8"))
    seed = random.randrange(2**48)
    graph[PROMPT]["inputs"]["value"] = f"{read(zone)} {read('style')}"
    if NEGATIVE in graph:
        graph[NEGATIVE]["inputs"]["text"] = read("negative")
    graph[WIDTH]["inputs"]["value"] = width
    graph[HEIGHT]["inputs"]["value"] = height
    seeds = graph[SEED]["inputs"]
    seeds["noise_seed" if "noise_seed" in seeds else "value"] = seed
    graph[SAVE]["inputs"]["filename_prefix"] = f"lasthope_backgrounds/{zone}"
    job = json.loads(call(f"{url}/prompt", {"prompt": graph}))["prompt_id"]
    while not (entry := json.loads(call(f"{url}/history/{job}")).get(job)):
        time.sleep(3)
    if entry["status"]["status_str"] != "success":
        sys.exit(f"ComfyUI failed on {zone}: see its console.")
    image = entry["outputs"][SAVE]["images"][0]
    query = urllib.parse.urlencode({key: image[key] for key in ("filename", "subfolder", "type")})
    file = folder / zone / f"{zone}_{seed}.png"
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_bytes(call(f"{url}/view?{query}"))
    return file


def main():
    zones = sorted(path.stem for path in PROMPTS.glob("*.txt") if path.stem not in SHARED)
    options = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    options.add_argument("zones", nargs="*", help=f"zones to make (all by default): {', '.join(zones)}")
    options.add_argument("--model", choices=WORKFLOWS, default="klein", help="image model")
    options.add_argument("--minutes", type=float, default=20, help="no new image starts if it would end later")
    options.add_argument("--count", type=int, help="stop after this number of images")
    options.add_argument("--size", default="3840x1088", help="width x height, multiples of 16")
    options.add_argument("--out", type=Path, default=HERE / "output")
    options.add_argument("--url", default="http://127.0.0.1:8188", help="address of ComfyUI")
    args = options.parse_args()
    unknown = set(args.zones) - set(zones)
    if unknown:
        options.error(f"unknown zone: {', '.join(sorted(unknown))}")
    width, height = (int(side) for side in args.size.split("x"))
    try:
        call(f"{args.url}/system_stats")
    except urllib.error.URLError:
        sys.exit(f"ComfyUI does not answer at {args.url}. Start it, then run this again (other port: --url).")
    start, last, made = time.time(), 0, 0
    while made != args.count and time.time() - start + last < args.minutes * 60:
        zone = min(args.zones or zones, key=lambda name: len(list((args.out / name).glob("*.png"))))
        begin = time.time()
        file = make(args.url, args.model, zone, width, height, args.out)
        last, made = time.time() - begin, made + 1
        print(f"{made}. {file} ({last:.0f} s)", flush=True)


if __name__ == "__main__":
    main()
