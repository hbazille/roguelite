"""A command table in the shape of an L, seen from above, used standing. A thick wooden top with a metal edge and a large rounded
outer corner. At the top, a round radar screen. Along the side, a long map. In the corner, a wooden
ship's wheel. At the end of the short side, a round star chart. Gauges and red levers between them.
T1: Worn wood, a paper map with a red route, a dead star chart, one gauge.
T2: A long violet screen replaces the paper map, the star chart works, two gauges.
T3: Polished wood with a golden edge and a golden wheel, four gauges, more levers.
T4: Obsidian table, a captured star is the hub of the wheel, constellations glow along the edge."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    w0, w1, w2 = k.wood
    desk = "M5 30Q5 5 30 5H66Q91 5 91 30V232Q91 261 120 261H194Q219 261 219 286V322Q219 347 194 347H80Q5 347 5 272Z"
    s = path(desk, w1, OUT) + path("M14 90H82M14 222H82M134 270V338", w=1.5, stroke=w0) + path("M15 34Q15 15 34 15H60", w=2, stroke=w2)
    s += path(desk, "none", 8.5) + path(desk, "none", 5.4, k.M2) + path(desk, "none", 1.4, k.M4)
    s += k.radar(48, 48, 30)
    # Long map.
    if tier == 1:
        s += group(rect(-25, -52, 50, 104, 2, CREAM, IN) + path("M-14 38Q14 24 0 2T12 -36", w=2.4, stroke=RED, extra='stroke-dasharray="6 4"') + circle(-14, 38, 3.4, RED, 1.2)
                   + path("M8 -40L16 -32M16 -40L8 -32", w=2.4, stroke=RED) + circle(-12, -22, 6, "none", 1.3) + circle(13, 26, 4, "none", 1.3), 48, 156, 4)
    else:
        pts = ((34, 196), (56, 176), (40, 152), (62, 134), (46, 114))
        s += rect(20, 98, 56, 116, 7, k.K2, OUT * .8) + rect(26, 104, 44, 104, 4, dark, IN) + "".join(path(f"M28 {y}H68", w=1.2, stroke=base) for y in (125, 146, 167, 188))
        s += path("M" + "L".join(f"{x} {y}" for x, y in pts), w=1.6, stroke=light) + "".join(star(x, y, 7) for x, y in pts)
    # Short side.
    s += k.star_chart(178, 304, 30) if tier > 1 else circle(178, 304, 30, k.K2, OUT) + circle(178, 304, 24, k.M0, IN) + path("M166 291L177 303L171 310L189 319", w=2, stroke=k.M3)
    s += k.gauge(121, 286, 10, -40) + (k.gauge(121, 322, 10, 50) if tier > 1 else "")
    if tier > 2:
        s += k.gauge(24, 234, 8, 10) + k.gauge(73, 234, 8, 80)
    for x in (48,) if tier < 3 else (42, 54):
        s += rect(x - 4, 226, 8, 18, 3, k.M0, IN) + circle(x, 229, 5, RED, IN)
    s += k.wheel(62, 291, 24)
    if tier == 4:
        s += k.constellation([(18, 262), (24, 288), (20, 306), (34, 328)], 5)
    return s + (k.patch(196, 268, 28, 16, 12) if tier == 1 else "")
