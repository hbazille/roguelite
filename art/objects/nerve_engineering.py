"""A repair workshop in the shape of a horseshoe. A sturdy wooden workbench seen from above, with planks
and copper corners. Jointed steel robot arms hold a large copper gear in the middle of the bench.
On the left leg: a wrench, a screwdriver and loose bolts. On the right leg: a red toolbox and a
steel vise. A small violet work lamp.
T1: One robot arm, worn planks, a chipped gear.
T2: Two robot arms, a full set of tools.
T3: Two golden arms with a blowtorch flame, a second gear, a gauge.
T4: Four thin arms build a small star over a bench of black wood."""
from kit.shapes import *

SHAPE = ["XXX", "X.X"]


def arm(k, reach=78, bend=34, thick=15):
    joints = f"M0 0L{reach*.45} {bend}L{reach} 8"
    s = path(joints, w=thick) + path(joints, w=thick * .7, stroke=k.M2) + path(joints, w=thick * .2, stroke=k.M4)
    claw = f"M{reach} 8L{reach+15} -3M{reach} 8L{reach+16} 17"
    s += path(claw, w=9) + path(claw, w=5.2, stroke=k.K2)
    return s + k.dome(0, 0, thick * .95, k.trim) + circle(reach * .45, bend, thick * .6, k.K2, IN) + circle(reach * .45, bend, 3, k.M0, 0) + circle(reach, 8, thick * .45, k.K2, IN)


def draw(tier):
    k = Kit(tier)
    w0, w1, w2 = k.wood
    s = union([(4, 4, 344, 88), (4, 4, 88, 216), (260, 4, 88, 216)], w1, 6)
    s += path("M10 9.500H342", w=2.4, stroke=w2)
    for y in (26, 48, 70):
        s += path(f"M6 {y}H346", w=1.7, stroke=w0)
    s += path("M6 92H90M262 92H346", w=1.7, stroke=w0)
    for x in (26, 48, 70, 282, 304, 326):
        s += path(f"M{x} 94V218", w=1.7, stroke=w0)
    s += path("M130 6V25M214 28V47M110 72V90M236 72V90", w=1.7, stroke=w0)
    for x, y, a in ((2.5, 2.5, 0), (349.5, 2.5, 90), (349.5, 221.5, 180), (2.5, 221.5, 270)):
        s += group(path("M2 2H27L2 27Z", k.K2, IN) + k.bolt(9.5, 9.5, 3), x, y, a)
    # The work in progress, and the arms.
    if tier == 4:
        s += circle(176, 48, 42, FAMILY["nerve"][1], 0, extra='opacity=".45"')
        for x in (82, 270):
            for y, b in ((24, 0), (74, -4)):
                part = group(arm(k, 50, b, 11), x, y) if x < 176 else mirror(group(arm(k, 50, b, 11), 0, y), x)
                s += part
        s += burst(176, 48, 33, 22, 8, FAMILY["nerve"][2], OUT * .8) + big_star(176, 48, 30)
    else:
        if tier == 3:
            s += k.gear(214, 68, 20, 9, .3)
        s += k.gear(176, 46, 38, 12, .24)
        if tier == 1:
            s += path("M192 8L206 24L212 10Z", w1, 0, "none") + path("M188 14L198 20L206 26", w=2)
        s += group(arm(k), 62, 34)
        if tier > 1:
            s += mirror(group(arm(k), 0, 34), 290)
        if tier == 3:
            s += path("M201 34L168 42L201 50Q206 42 201 34Z", "#35C9EE", IN) + path("M200 38L182 42L200 46Z", "#FFFFFF", 0, "none") + burst(166, 42, 10, 5, 7, YELLOW)
    # Tools on the left leg.
    s += group(path("M-30 0H26", w=12) + path("M-30 0H26", w=8, stroke=k.M3) + path("M42 -11A13 13 0 1 0 42 11L32 6V-6Z", k.M3, IN) + circle(-32, 0, 9, k.M3, IN) + circle(-32, 0, 3.6, INK, 0), 32, 156, -84)
    if tier > 1:
        s += group(path("M0 0H40", w=7) + path("M0 0H40", w=4, stroke=k.M4) + rect(-26, -7, 28, 14, 5, RED, IN), 66, 136, 84)
        s += k.bolts([(56, 206), (72, 200)], 4)
    s += k.bolts([(60, 118)], 4)
    # Toolbox and vise on the right leg.
    dark, red, light = k.paint("weapon")
    s += rect(272, 108, 64, 48, 6, red, OUT) + rect(278, 114, 52, 18, 3, k.M0, IN) + rect(292, 138, 24, 9, 4, k.K2, IN) + path("M284 123H304M310 119V128M318 119V128", w=3.4, stroke=k.M3)
    s += rect(278, 176, 52, 13, 3, k.M1, OUT) + rect(284, 194, 40, 13, 3, k.M2, OUT) + path("M304 190V216M294 215H314", w=6) + path("M304 200V216M294 215H314", w=3, stroke=k.K2)
    if tier == 3:
        s += k.gauge(330, 72, 11, 40)
    if tier == 1:
        s += k.patch(270, 60, 34, 22, 8)
    if tier == 4:
        s += k.constellation([(56, 112), (78, 104), (74, 80), (48, 66), (22, 78)], 5) + k.constellation([(270, 98), (290, 88), (312, 94), (334, 78)], 5)
    return s + k.bottled_star(24 if tier < 4 else 304, 48, 9, "nerve", 3)
