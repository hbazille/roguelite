"""Drone docks locked together, seen from above. On each tile, one open octagonal charging dock: a dark recess with the outline of a drone and four clamps. It gains one tile per tier: 1, 2, 3, then 4 drones. It stays empty: the game draws the drones, a separate part. Each dock has its own octagonal blue frame with two small lamps; short thick metal couplings join them. A round sign, a drone on cream, is between two tiles; on a single tile, it is in a corner, small.
T1: One dock. Worn paint, a repair plate.
T2: Two docks. Clean paint, metal couplings.
T3: Three docks. Golden frames, coils on the couplings.
T4: Four docks. Obsidian frames, a small captured star on each coupling."""
from kit.shapes import *

# S: dock
SHAPES = {
    "v2":  ("S", "S/S", "S/S/S", "S./S./SS"),
    "v4":  ("S", "SS",  "SS/S.", "SSS/.S."),
    "v6":  ("S", "SS",  "SS/.S", "SS./.SS"),
}
ITEM = "shared/drone"
SLOTS = ((0, 0),)


def draw(tier, shape):
    k = Kit(tier)
    _, base, light = k.paint("storage")
    s = ""
    for x, y, turn in joints(shape):
        part = rect(-22, -24, 44, 48, 4, k.M1, OUT) + rect(-15, -24, 7, 48, 1, k.M3, 0) + (k.coil(0, 0, 26, 50, 3) if tier == 3 else rect(-26, -6, 52, 12, 4, k.K2, IN))
        s += group(part, x, y, turn) + (k.bottled_star(x, y, 9, "storage", 4) if tier == 4 else "")
    for x, y, _ in places(shape, SLOTS):
        s += path(polygon([(x + a, y + b) for a, b in ((-29, -45), (29, -45), (45, -29), (45, 29), (29, 45), (-29, 45), (-45, 29), (-45, -29))]), base if tier < 4 else k.M2, OUT)
        s += path(f"M{x-27} {y-41.5}H{x+27}", w=1.8, stroke=light) + k.drone_slot(x, y) + "".join(k.lamp(x + a, y - 34, 4, "#7CF06A" if tier < 4 else "#FFFFFF") for a in (-33, 33))
    return s + k.label("drone", shape, (-31, -31)) + (k.patch(80, 80, 24, 14, -42) if tier == 1 else "")
