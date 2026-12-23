"""An armored missile magazine seen from above, on a square of four tiles. A thick blue frame with metal corners holds two rows of
four cradles. Each cradle is a dark recess with the outline of a missile pointing up and two small clamps. It stays empty: the
game draws the missiles. Between the rows, a red and cream hazard strip with a round blue glass.
T1: Worn paint, a repair plate on the frame, a wooden plank on the strip.
T2: Clean paint, metal clamps on the strip.
T3: Golden frame, a hand wheel on each side of the strip.
T4: Obsidian frame, constellations instead of the hazard strip, a captured star in the middle."""
from kit.shapes import *

SHAPE = ["XX", "XX"]
ITEM = "shared/missile"
SLOTS = [(x, y, 0) for y in (54, 170) for x in (32, 85, 139, 192)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = path("M18 3H206L221 18V206L206 221H18L3 206V18Z", base if tier < 4 else k.M2, OUT) + path("M20 6.500H204", w=2, stroke=light)
    s += path("M20 9H204L215 20V204L204 215H20L9 204V20Z", k.M1, IN) + rect(9, 101, 206, 22, 0, k.K1, IN)
    s += "".join(path(f"M{x} 121L{x+10} 103H{x+20}L{x+10} 121Z", FAMILY["weapon"][1] if i % 2 else CREAM, 0, "none") for i, x in enumerate(range(12, 196, 19)) if tier < 4 and not 70 < x < 128)
    s += "".join(k.missile_slot(x, y) for x, y, _ in SLOTS)
    s += k.bottled_star(112, 112, 11 + tier, "storage", 5)
    if tier == 1:
        s += group(rect(-30, -6, 60, 12, 2, k.wood[1], IN) + k.bolts([(-23, 0), (23, 0)], 2.6), 172, 112, -8) + k.patch(26, 10, 32, 15, -5)
    elif tier == 3:
        s += k.valve(48, 112, 11, k.K3) + k.valve(176, 112, 11, k.K3)
    elif tier == 4:
        s += k.constellation([(24, 112), (42, 107), (60, 116), (76, 109)], 5) + k.constellation([(148, 109), (164, 116), (182, 107), (200, 112)], 5)
    else:
        s += "".join(rect(x, 98, 12, 28, 3, k.K2, IN) for x in (52, 160))
    return s + k.bolts([(14, 14), (210, 14), (14, 210), (210, 210)], 4.4)
