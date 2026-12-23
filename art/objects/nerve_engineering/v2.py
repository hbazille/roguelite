"""A long repair bench that follows the corner of a room, in the shape of an L with equal sides. A sturdy wooden
workbench with planks and metal corners. On the top side, robot arms hold a large gear, next to a vise.
On the left side, a wrench, a screwdriver, loose bolts, and a red toolbox at the end. A violet work lamp
in the angle.
T1: One robot arm, worn planks, a repair plate.
T2: Two robot arms.
T3: Two robot arms, a second gear, a gauge.
T4: Two arms build a small star on a bench of black wood, constellations on the planks."""
from kit.shapes import *

SHAPE = ["XXX", "X..", "X.."]


def draw(tier):
    k = Kit(tier)
    w0, w1, w2 = k.wood
    dark, red, light = k.paint("weapon")
    s = union([(4, 4, 344, 88), (4, 4, 88, 344)], w1, 6) + path("M10 9.500H342", w=2.4, stroke=w2)
    s += "".join(path(f"M6 {y}H346", w=1.7, stroke=w0) for y in (26, 48, 70)) + "".join(path(f"M{x} 94V346", w=1.7, stroke=w0) for x in (26, 48, 70)) + path("M6 92H90M150 28V47M250 6V25M290 50V69M27 190H47M49 250H69", w=1.7, stroke=w0)
    for x, y, a in ((2.5, 2.5, 0), (349.5, 2.5, 90), (349.5, 93.5, 180), (93.5, 349.5, 180), (2.5, 349.5, 270)):
        s += group(path("M2 2H27L2 27Z", k.K2, IN) + k.bolt(9.5, 9.5, 3), x, y, a)
    # The work in progress, and the arms.
    if tier == 4:
        s += circle(196, 46, 40, FAMILY["nerve"][1], 0, extra='opacity=".45"') + burst(196, 46, 33, 22, 8, FAMILY["nerve"][2], OUT * .8) + big_star(196, 46, 30)
        s += k.constellation([(28, 118), (54, 134), (36, 158), (62, 176)], 6)
    else:
        s += k.gear(236, 66, 19, 9, .3) if tier == 3 else ""
        s += k.gear(196, 46, 37, 12, .24)
    s += group(k.arm(62), 98, 32)
    if tier > 1:
        s += mirror(group(k.arm(56, 32), 0, 32), 288)
    if tier == 3:
        s += k.gauge(112, 76, 10, 40)
    # Vise.
    s += rect(306, 24, 13, 48, 3, k.M1, OUT) + rect(324, 30, 13, 36, 3, k.M2, OUT) if tier > 1 else k.patch(300, 40, 46, 28, 8)
    # Tools.
    if tier < 4:
        s += group(path("M0 0H40", w=7) + path("M0 0H40", w=4, stroke=k.M4) + rect(-26, -7, 28, 14, 5, RED, IN), 68, 132, 84)
    s += group(path("M-30 0H26", w=12) + path("M-30 0H26", w=8, stroke=k.M3) + path("M42 -11A13 13 0 1 0 42 11L32 6V-6Z", k.M3, IN) + circle(-32, 0, 9, k.M3, IN) + circle(-32, 0, 3.6, INK, 0), 32, 210 if tier == 4 else 160, -84)
    s += k.bolts([(62, 204), (70, 222), (56, 236)], 4)
    s += rect(14, 268, 68, 52, 6, red, OUT) + rect(20, 274, 56, 20, 3, k.M0, IN) + rect(36, 300, 24, 9, 4, k.K2, IN) + path("M26 284H48M54 279V289M62 279V289", w=3.4, stroke=k.M3)
    return s + k.bottled_star(46, 48, 13, "nerve", 4)
