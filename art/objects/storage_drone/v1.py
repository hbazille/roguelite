"""A drone rack seen from above, on a square of four tiles. Four octagonal charging docks in a thick blue frame, around a round blue glass that
charges them. Each dock is a dark recess with the outline of a drone and four clamps. It stays empty: the game draws the
drones. A small lamp next to each dock.
T1: Worn paint, two dead lamps, a repair plate.
T2: Clean paint, thick cables from the glass to the docks.
T3: Golden frame, a gear around the glass, a gauge.
T4: Obsidian frame with constellations, a captured star in the middle."""
from kit.shapes import *

SHAPE = ["XX", "XX"]
ITEM = "shared/drone"
SLOTS = [(x, y, 0) for y in (54, 170) for x in (54, 170)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = path("M22 3H202L221 22V202L202 221H22L3 202V22Z", base if tier < 4 else k.M2, OUT) + path("M24 6.500H200", w=2, stroke=light)
    s += path("M24 9H200L215 24V200L200 215H24L9 200V24Z", k.M1, IN) + path("M112 9V215M9 112H215", w=20) + path("M112 10V214M10 112H214", w=16, stroke=k.K2)
    s += "".join(k.drone_slot(x, y) for x, y, _ in SLOTS)
    if tier in (2, 3):
        s += "".join(cable(f"M112 112L{112+a*32} {112+b*32}", LEATHER, 5) for a in (-1, 1) for b in (-1, 1))
    if tier == 3:
        s += k.gear(112, 112, 34, 14, .3)
    s += k.bottled_star(112, 112, 17 + tier, "storage", 6)
    for i, (x, y) in enumerate(((112, 22), (112, 202), (22, 112), (202, 112))):
        s += k.lamp(x, y, 5.5, k.K1 if tier == 1 and i > 1 else "#7CF06A" if tier < 4 else "#FFFFFF")
    if tier == 1:
        s += k.patch(196, 200, 34, 22, -42)
    if tier == 4:
        s += "".join(group(k.constellation([(-8, -76), (6, -62), (-5, -48)], 5), 112, 112, a) for a in (0, 90, 180, 270))
    return s
