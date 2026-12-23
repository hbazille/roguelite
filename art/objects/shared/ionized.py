"""An ionized tile, to lay over a floor tile or over any machine turned off by an ion shot: a pale cyan veil with a broken cyan ring, see-through.
Separate part: thick cyan and white lightning arcs that jump here and there, and never stop."""
from kit.shapes import *

PIXELS = (128, 128)
TIERS = (1,)


def draw(tier):
    _, base, light = FAMILY["shield"]
    s = circle(64, 64, 56, base, 0, extra='opacity=".2"') + circle(64, 64, 40, base, 0, extra='opacity=".18"')
    s += circle(64, 64, 55, "none", 3, base, 'stroke-dasharray="26 14 8 12" opacity=".75"')
    bolt = lambda pts: zigzag(pts, base, 5) + path("M" + "L".join(f"{x} {y}" for x, y in pts), w=2.4, stroke="#FFFFFF")
    arcs = (bolt([(-26, 6), (-12, -7), (-6, 5), (8, -8), (13, 4), (26, -6)]), bolt([(-18, -12), (-6, -9), (-9, 2), (6, 1), (3, 11), (19, 12)]), burst(0, 0, 15, 7, 6, light, IN) + star(0, 0, 9))
    for kind, x, y, turn, phase in ((0, 48, 32, -20, 0), (1, 92, 48, 30, .35), (0, 82, 94, 15, .6), (1, 34, 78, 80, .8), (2, 62, 62, 0, .15), (2, 102, 78, 0, .5), (2, 30, 50, 0, .7)):
        s += separate("arc", x, y, 64, 40, arcs[kind], turn, phase=phase)
    return s
