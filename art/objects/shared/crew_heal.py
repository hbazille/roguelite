"""What shows that someone of the crew is being healed, to lay over them, seen from above: a thin ring of light green around their shoulders, broken in four arcs, see-through.
The middle stays empty, so that the person is seen. Separate part: plump green medical crosses with a pale edge of light and an ink outline, two sizes, that rise on both sides,
one after the other, and never stop."""
from kit.shapes import *

PIXELS = (144, 144)
TIERS = (1,)
GREEN, PALE = "#4FD684", "#D6FFE3"


def draw(tier):
    s = circle(72, 72, 52, "none", 9, GREEN, 'stroke-dasharray="58 23.680" stroke-dashoffset="-12" opacity=".7"')
    s += circle(72, 72, 52, "none", 3.4, PALE, 'stroke-dasharray="58 23.680" stroke-dashoffset="-12" opacity=".9"')
    plus = lambda r: cross(0, 0, r, GREEN) + path(f"M{n(-r * .7)} 0H{n(-r * .1)}M0 {n(-r * .7)}V{n(-r * .1)}", w=r * .2, stroke=PALE)
    for x, y, r, phase in ((23, 102, 20, 0), (121, 106, 20, .5), (42, 124, 14, .3), (104, 127, 14, .8)):
        s += separate("cure", x, y, r * 2 + 6, r * 2 + 6, plus(r), phase=phase)
    return s
