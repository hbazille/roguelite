"""A missile rack with its hoist, seen from above, in the shape of a T. At the top, a row of six cradles side by side in a long blue frame. Below, in the
middle, two more cradles on a lift platform, between two toothed rails, ready to be raised. Each cradle is a dark recess with the outline
of a missile pointing up. It stays empty: the game draws the missiles.
T1: Worn paint, a repair plate, a wooden plank.
T2: Clean paint, gunmetal rails.
T3: Golden frame, a gear on each side of the lift.
T4: Obsidian frame with constellations, two small captured stars drive the lift."""
from kit.shapes import *

SHAPE = ["XXX", ".X."]
ITEM = "shared/missile"
SLOTS = [(x + d, 48, 0) for x in (48, 176, 304) for d in (-20, 20)] + [(156, 174, 0), (196, 174, 0)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = union([(3, 3, 346, 90), (131, 3, 90, 218)], base if tier < 4 else k.M2, 9) + union([(8, 8, 336, 80), (136, 8, 80, 208)], k.M1, 5, IN)
    s += path("M14 5.800H338", w=1.8, stroke=light)
    s += "".join(k.missile_slot(x, y) for x, y, _ in SLOTS)
    for x in (112, 240):
        s += rect(x - 9, 8, 18, 80, 2, k.K2, IN) + path(f"M{x-4} 18L{x+4} 26M{x-4} 34L{x+4} 42M{x-4} 50L{x+4} 58M{x-4} 66L{x+4} 74", w=2.4, stroke=k.K3)
    s += rect(136, 94, 80, 30, 2, k.K1, IN) + path("M158 118L176 100L194 118", w=7) + path("M158 118L176 100L194 118", w=4, stroke=YELLOW)
    for x in (130, 222):
        s += rect(x - 6, 112, 12, 106, 3, k.K2, IN) + "".join(path(f"M{x-5} {y}H{x+5}", w=1.6) for y in range(122, 214, 10))
        if tier == 3:
            s += k.gear(x, 113, 13, 8)
        if tier == 4:
            s += k.bottled_star(x, 113, 8, "storage", 3)
    if tier == 1:
        s += k.patch(240, 12, 34, 15, 6) + group(rect(-42, -5, 84, 10, 2, k.wood[1], IN) + k.bolts([(-34, 0), (34, 0)], 2.6), 176, 212, -4)
    if tier == 4:
        s += k.constellation([(106, 30), (118, 48), (108, 68)], 4) + k.constellation([(234, 68), (246, 48), (236, 30)], 4)
    return s + k.bolts([(9, 9), (343, 9), (9, 87), (343, 87)], 4)
