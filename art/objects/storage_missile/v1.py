"""An armored missile magazine seen from above. A thick blue frame with bolted corners. Two open cradles on each tile: a dark recess with the outline of a missile pointing up and two small clamps. It gains one tile per tier: 2, 4, 6, then 8 missiles. It stays empty: the game draws the missiles, a separate part. Between two tiles, a red and cream hazard strip.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles side by side. Clean paint.
T3: Three tiles in an angle. Golden frame, a hand wheel on each strip.
T4: Four tiles in a square. Obsidian frame, constellations instead of the hazard strips, a captured star in the middle."""
from kit.shapes import *

# S: two cradles
SHAPE = {
    1: ["S"],
    2: ["SS"],
    3: ["SS", "S."],
    4: ["SS", "SS"],
}
ITEM = "shared/missile"
SLOTS = places(SHAPE, ((-20, 0), (20, 0)))


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.frame(shape) + "".join(k.missile_slot(x, y) for x, y, _ in SLOTS[tier])
    for x, y, turn in joints(shape):
        part = rect(-38, -11, 76, 22, 3, k.K1, IN)
        if tier == 4:
            part += k.constellation([(-28, 3), (-10, -4), (8, 4), (28, -3)], 6)
        else:
            part += "".join(path(f"M{v} 9L{v+10} -9H{v+20}L{v+10} 9Z", FAMILY["weapon"][1] if i % 2 else CREAM, 0, "none") for i, v in enumerate((-35, -20, -5, 10))) + (k.valve(0, 0, 11, k.K3) if tier == 3 else "")
        s += group(part, x, y, turn)
    return s + (k.bottled_star(112, 112, 16, "storage", 5) if tier == 4 else k.patch(48, 88, 30, 12, -4) if tier == 1 else "")
