"""The pilot station of the ship, in the shape of a T. A wide curved wooden desk with a metal edge, facing
up. A wooden ship's wheel in the middle, a round radar screen on the left, a round star chart on
the right, a wide violet screen at the top, gauges and red levers between them. Below the desk, a
padded violet leather armchair seen from above. The floor shows around the furniture.
T1: Only the radar works; a paper map with a red route lies in place of the star chart, no top screen.
T2: Both round screens and the top screen.
T3: Polished desk with golden edge, four gauges, more levers, a golden wheel.
T4: A captured star replaces the wheel's hub, a hologram of constellations floats over the desk, a winged throne."""
from kit.shapes import *

SHAPE = ["XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    w0, w1, w2 = k.wood
    desk = "M5 40Q5 5 44 5H308Q347 5 347 40V80Q347 92 335 92H262Q250 92 240 84Q214 72 176 72Q138 72 112 84Q102 92 90 92H17Q5 92 5 80Z"
    s = path(desk, w1, OUT) + path("M14 32Q18 13 46 13H306Q334 13 338 32", w=2, stroke=w2)
    s += path("M14 84H92M260 84H338M104 72Q134 60 176 60Q218 60 248 72M20 24H98M254 24H332", w=1.5, stroke=w0)
    s += path(desk, "none", 8.5) + path(desk, "none", 5.4, k.M2) + path(desk, "none", 1.4, k.M4)
    # Radar.
    s += circle(56, 49, 32, k.K2, OUT) + circle(56, 49, 26, dark, IN) + path("M56 49V25A24 24 0 0 1 77 37Z", base, 0, "none")
    s += circle(56, 49, 14, "none", 1.4, base) + path("M56 49L77 37", w=2.2, stroke=light) + circle(46, 60, 2.6, "#FFFFFF", 0) + circle(67, 57, 2, "#FFFFFF", 0)
    # Star chart, or a paper map.
    if tier == 1:
        s += group(rect(-36, -25, 72, 50, 2, CREAM, IN) + path("M-28 12Q-14 -14 2 0T28 -12", w=2.2, stroke=RED, extra='stroke-dasharray="5 4"')
                   + circle(-28, 12, 3.4, RED, 1.2) + path("M24 -16L32 -8M32 -16L24 -8", w=2.4, stroke=RED) + circle(-12, -13, 5, "none", 1.3) + circle(12, 13, 3.4, "none", 1.3), 296, 49, -6)
    else:
        s += circle(296, 49, 32, k.K2, OUT) + circle(296, 49, 26, dark, IN)
        pts = ((280, 59), (290, 39), (302, 52), (312, 36))
        s += path("M" + "L".join(f"{x} {y}" for x, y in pts), w=1.6, stroke=light) + "".join(star(x, y, 6) for x, y in pts)
        s += rect(124, 10, 104, 22, 5, k.K2, OUT * .8) + rect(129, 13.5, 94, 15, 3, dark, IN) + path("M134 22H150L156 16L163 26L170 18L178 22H216", w=2, stroke=light)
    # Instruments.
    s += k.gauge(105, 46, 11, -40)
    if tier > 1:
        s += k.gauge(247, 46, 11, 55)
    if tier > 2:
        s += k.gauge(105, 22, 8, 10) + k.gauge(247, 22, 8, 80)
    for x in (126, 226) if tier < 3 else (122, 132, 220, 230):
        s += rect(x - 4, 44, 8, 18, 3, k.M0, IN) + circle(x, 47, 5, RED, IN)
    s += k.armchair(176, 176) + k.wheel(176, 78, 23)
    if tier == 4:
        s += k.constellation([(82, 74), (96, 62), (124, 74), (112, 62)], 5) + k.constellation([(268, 78), (256, 62), (228, 72), (238, 60)], 5)
    return s
