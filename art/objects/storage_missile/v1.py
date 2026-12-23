"""An armored missile magazine seen from above. A thick blue frame with bolted corners. Two open cradles on each tile: a dark recess with the outline of a missile pointing up and two small clamps. It gains one tile per tier: 2, 4, 6, then 8 missiles. It stays empty: the game draws the missiles, a separate part. Between two tiles, a red and cream hazard strip. A round sign, a red missile on cream, is between two tiles; on a single tile, it is in the middle, small.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean paint.
T3: Three tiles. Golden frame, a hand wheel on each strip.
T4: Four tiles. Obsidian frame, constellations instead of the hazard strips, a captured star in the middle."""
from kit.shapes import *

# S: two cradles
SHAPES = {
    "v1":  ("S", "SS",  "SS/S.", "SS/SS"),
    "v3":  ("S", "SS",  "SSS",   "SSS/..S"),
    "v5":  ("S", "S/S", ".S/SS", ".SS/SS."),
}
ITEM = "shared/missile"
SLOTS = ((-20, 0), (20, 0))


def draw(tier, shape):
    k = Kit(tier)
    s = k.frame(shape) + "".join(k.missile_slot(x, y) for x, y, _ in places(shape, SLOTS))
    for x, y, turn in joints(shape):
        part = rect(-38, -11, 76, 22, 3, k.K1, IN)
        if tier == 4:
            part += k.constellation([(-28, 3), (-10, -4), (8, 4), (28, -3)], 6)
        else:
            part += "".join(path(f"M{v} 9L{v+10} -9H{v+20}L{v+10} 9Z", FAMILY["weapon"][1] if i % 2 else CREAM, 0, "none") for i, v in enumerate((-35, -20, -5, 10))) + (k.valve(0, 0, 11, k.K3) if tier == 3 else "")
        s += group(part, x, y, turn)
    return s + k.label("missile", shape) + (k.bottled_star(*heart(shape), 16, "storage", 5) if tier == 4 else k.patch(48, 88, 30, 12, -4) if tier == 1 else "")
