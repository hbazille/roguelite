"""A repair workshop. A sturdy wooden workbench seen from above, with planks and steel corners. Two
jointed steel robot arms fixed at the back corners hold a large copper gear in the middle. On the
bench: a wrench, a screwdriver, loose bolts, and a red toolbox. A small violet work lamp.
Wooden bench, no colored background."""
from kit.shapes import *

TILES = (2, 1)


def arm():
    joints = "M0 0L22 22L46 8"
    s = path(joints, w=13) + path(joints, w=9.6, stroke=M2) + path(joints, w=2.6, stroke=M4)
    s += path("M46 8L58 0M46 8L59 13", w=8) + path("M46 8L58 0M46 8L59 13", w=4.6, stroke=K2)
    return s + dome(0, 0, 11, TRIM) + circle(22, 22, 7.5, K2, IN) + circle(22, 22, 2.5, M0, 0) + circle(46, 8, 5.5, K2, IN)


def draw():
    s = rect(4, 6, 216, 84, 5, WOOD[1], OUT) + path("M8 10.500H216", w=2, stroke=WOOD[2])
    for y in (27, 48, 69):
        s += path(f"M5 {y}H219", w=1.7, stroke=WOOD[0])
    s += path("M60 7V26M150 28V47M84 49V68M176 70V89M40 70V89", w=1.7, stroke=WOOD[0])
    for x, y, a in ((2.5, 4.5, 0), (221.5, 4.5, 90), (221.5, 91.5, 180), (2.5, 91.5, 270)):
        s += group(path("M2 2H24L2 24Z", K2, IN) + bolt(8.5, 8.5, 2.6), x, y, a)
    s += gear(112, 44, 30, 10, hole=.24)
    s += group(arm(), 34, 26) + f'<g transform="translate(190 26) scale(-1 1)">{arm()}</g>'
    # Tools.
    s += group(path("M-22 0H18", w=9) + path("M-22 0H18", w=5.6, stroke=M3) + path("M30 -8A9 9 0 1 0 30 8L23 4V-4Z", M3, IN) + circle(-23, 0, 6, M3, IN) + circle(-23, 0, 2.3, INK, 0), 58, 76, -6)
    s += group(path("M0 0H24", w=5) + path("M0 0H24", w=2.4, stroke=M4) + rect(-16, -5, 18, 10, 4, "#D8343A", IN), 118, 82, -4)
    s += bolts([(98, 82), (152, 78)], 3)
    s += rect(164, 58, 42, 27, 4, "#D8343A", OUT * .85) + rect(168, 62, 34, 9, 2, M0, IN) + rect(178, 74, 14, 6, 3, K2, IN)
    return s + path("M112 8V18", w=6) + path("M112 8V18", w=3, stroke=M2) + bottled_star(112, 13, 5.5, "nerve", 2.5)
