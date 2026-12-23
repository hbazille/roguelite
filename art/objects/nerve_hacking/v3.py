"""A hacking station in the shape of a T. A long metal console along the top: two tape reels on the left, a big
violet lens in the middle, a telephone switchboard with plugged cables on the right, and a row of
lamps. In front of it, a small desk with a typewriter keyboard and a strip of printed paper.
T1: One reel is missing, one cable, dead lamps and keys.
T2: Two reels, three cables.
T3: Three smaller reels, four cables, a gauge at each end of the lamps.
T4: Star discs instead of reels, the switchboard is a constellation of light."""
from kit.shapes import *

SHAPE = ["XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    # Desk.
    s = rect(130, 70, 92, 150, 10, k.M1, OUT) + rect(136, 100, 80, 114, 7, k.M2, 1.3)
    s += rect(4, 4, 344, 90, 11, k.M1, OUT) + rect(10, 10, 332, 78, 7, k.M2, 1.3)
    if tier == 3:
        s += "".join(k.reel(x, 36, 17) for x in (32, 70, 108))
    else:
        s += path("M40 17H96M40 57H96", w=4) + path("M40 17H96M40 57H96", w=1.8, stroke=LEATHER if tier < 4 else light)
        s += k.reel(40, 37, 22) + (k.reel(96, 37, 22) if tier > 1 else circle(96, 37, 20, k.M0, IN) + k.bolt(96, 37, 4))
    # Switchboard.
    s += rect(230, 15, 104, 48, 5, k.M0, IN)
    if tier == 4:
        pts = [(240, 52), (258, 28), (276, 44), (294, 24), (308, 48), (325, 28)]
        s += path("M" + "L".join(f"{x} {y}" for x, y in pts), w=2, stroke=light) + "".join(star(x, y, 9) for x, y in pts)
    else:
        s += "".join(circle(240 + c * 12, 24 + r * 10, 3, k.K2, 1) for r in range(4) for c in range(8))
        cables = [("M240 24Q250 66 276 44", RED), ("M324 24Q326 64 300 54", base), ("M264 54Q284 66 288 24", YELLOW), ("M252 24Q280 48 312 44", light)]
        s += "".join(cable(*c, 3) for c in cables[:{1: 1, 2: 3, 3: 4}[tier]])
    s += rect(20, 70, 312, 13, 6, k.M0, IN)
    s += "".join(k.lamp(x, 76.5, 4, k.M0 if tier == 1 and i % 3 else light if i % 2 else base) for i, x in enumerate(range(48, 316, 16)))
    if tier == 3:
        s += k.gauge(24, 76, 12, -30) + k.gauge(328, 76, 12, 40)
    # Paper, keys, lens.
    s += rect(150, 92, 52, 44, 2, CREAM, IN) + path("M157 110H194M157 117H186M157 124H196", w=1.7, stroke=INK if tier < 4 else base) + rect(142, 132, 68, 9, 4, k.K2, IN)
    s += k.keys(148, 157, 5, 4, 14)
    s += k.bottled_star(176, 44, 26, "nerve", 6)
    return s + (k.patch(330, 18, 30, 20, 14) if tier == 1 else "")
