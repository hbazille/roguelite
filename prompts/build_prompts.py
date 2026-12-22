"""Rebuild the prompt files from the template and tier table in README.md.

Usage: python prompts/build_prompts.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).parent
readme = (ROOT / "README.md").read_text(encoding="utf-8")

TEMPLATE = re.search(r"```text\n(.*?)\n```", readme, re.S).group(1)
TIERS = dict(re.findall(r"^\| (T[123]) \| (.+?) \|$", readme, re.M))

MAGENTA, GREEN = "magenta #FF00FF", "green #00FF00"
ACCENTS = {
    "corridor": "light grey #8A93A0",
    "nerve": "violet #9B6BFF",
    "power": "yellow #FFC83D",
    "weapon": "red #E5484D",
    "shield": "cyan #3DD6F5",
    "thruster": "orange #FF8A3D",
    "storage": "tan #B08A5A",
    "living": "green #5FC97A",
    "plating": "steel blue grey #5B6470",
}

# Guns and nozzles on a clear side: top = muzzle, bottom = exhaust.
SUBJECTS = {
    "corridor": {
        "walkway": "a straight metal walkway with floor grating and two rows of small guide lamps",
        "junction": "a round floor hub made of metal grating with four small direction lamps",
        "airlock": "a round airlock hatch at the top of the image, with two hanging space suits and warning stripes",
    },
    "nerve": {
        "bridge": "a captain's chair surrounded by a curved control console with a round star map",
        "sensors": "a round radar table with a small dish antenna",
        "comms": "an antenna mast surrounded by transmitter racks",
        "engineering": "a workbench covered with tools and open cable panels",
        "hacking": "a ring of server blocks around a floating holographic lock",
    },
    "power": {
        "reactor": "a round reactor core with a glowing center and four cooling rods",
        "battery": "two rows of glowing energy cells in a metal rack",
        "solar": "a compact stack of folded solar panels",
    },
    "weapon": {
        "laser": "a gun turret with twin barrels pointing to the top of the image and two round lenses",
        "ion": "a gun turret with a ring of copper coils and electric arcs in cyan #3DD6F5",
        "beam": "a long prism lens cannon pointing to the top of the image",
        "missile": "a square launcher with four open silos showing pointed warheads",
        "flak": "a round turret with a cluster of short wide barrels",
        "mine": "a drop rack holding three spiked spherical mines",
        "drone_bay": "a square launch pad with two small docked drones",
        "railgun": "a cannon with two long magnetic rails pointing to the top of the image",
    },
    "shield": {
        "generator": "a hexagonal energy emitter with a small glass dome in the middle",
        "capacitor": "a stack of hexagonal coils",
        "bulwark": "a square base with four shield emitters pointing outward, one on each side",
    },
    "thruster": {
        "main_engine": "a large engine with its wide nozzle pointing to the bottom of the image",
        "maneuver": "a small thruster block with two short nozzles pointing to the bottom of the image",
        "jump_drive": "a suspended ring surrounded by warped light",
    },
    "storage": {
        "cargo": "a tight stack of four strapped cargo crates",
        "ammo": "a rack of artillery shells with hazard stripes",
        "fuel": "two round fuel tanks joined by pipes and valves",
        "vault": "a square strongbox with a heavy circular door on top",
    },
    "living": {
        "quarters": "two bunk beds side by side with pillows and folded blankets",
        "medbay": "a medical bed with a scanner arm above it",
        "mess": "a dining table with stools next to a kitchen counter",
        "life_support": "a set of air tanks with a round fan and a small planter",
        "training": "a simulator pod next to a training mat",
    },
    "plating": {
        "armor": "a thick block of layered armor plates",
        "strut": "an open metal truss with crossed beams",
    },
}

EDIT = ("Keep exactly the same object, silhouette, viewpoint, size, pixel style, "
        "accent color and background. Change only the materials to {material}.")

count = 0
for category, subtypes in SUBJECTS.items():
    folder = ROOT / category
    folder.mkdir(exist_ok=True)
    for subtype, subject in subtypes.items():
        name = f"{category}_{subtype}"
        out = [f"# {name}", ""]
        for tier, material in TIERS.items():
            prompt = TEMPLATE.format(
                SUBJECT=subject,
                TIER=material,
                ACCENT=ACCENTS[category],
                BACKGROUND=GREEN if category == "nerve" else MAGENTA,
            )
            out += [f"## {tier}: `{name}_{tier.lower()}`", "", "```text", prompt, "```", ""]
        out += ["## Variants from the T1 image (image edit workflow)", ""]
        for tier in ("T2", "T3"):
            out += [f"{tier}:", "", "```text", EDIT.format(material=TIERS[tier]), "```", ""]
        (folder / f"{name}.md").write_text("\n".join(out), encoding="utf-8")
        count += 1
print(f"{count} files written")
