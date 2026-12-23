"""A line of drone docks seen from above, in the shape of an L, to follow the wall of a hangar. Four octagonal charging docks, one per tile, each in its own
blue frame, joined by short thick metal couplings with a charging cable. Each dock is a dark recess with the
outline of a drone and four clamps. It stays empty: the game draws the drones.
T1: Worn paint, one coupling replaced by a plank, a repair plate.
T2: Clean paint, metal couplings.
T3: Golden frames, coils on the couplings.
T4: Obsidian frames, a small captured star in each coupling, a constellation on the corner."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]
ITEM = "shared/drone"
SLOTS = [(48, 48, 0), (48, 176, 0), (48, 304, 0), (176, 304, 0)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = ""
    for i, (x, y, turn) in enumerate(((48, 112, 0), (48, 240, 0), (112, 304, 90))):
        if tier == 1 and i == 1:
            s += group(rect(-9, -26, 18, 52, 3, k.wood[1], IN), x, y, turn + 6)
            continue
        part = rect(-22, -24, 44, 48, 4, k.M1, OUT) + rect(-15, -24, 7, 48, 1, k.M3, 0)
        part += k.coil(0, 0, 26, 50, 3) if tier == 3 else rect(-26, -6, 52, 12, 4, k.K2, IN)
        s += group(part, x, y, turn) + (k.bottled_star(x, y, 9, "storage", 4) if tier == 4 else "")
    for x, y, _ in SLOTS:
        s += path(polygon([(x + a, y + b) for a, b in ((-29, -45), (29, -45), (45, -29), (45, 29), (29, 45), (-29, 45), (-45, 29), (-45, -29))]), base if tier < 4 else k.M2, OUT)
        s += path(f"M{x-27} {y-41.500}H{x+27}", w=1.8, stroke=light) + k.drone_slot(x, y)
        s += "".join(k.lamp(x + a, y - 34, 4, "#7CF06A" if tier < 4 else "#FFFFFF") for a in (-33, 33))
    return s + (k.patch(78, 332, 28, 16, -42) if tier == 1 else "")
