"""The pilot station of the ship. A curved wooden desk with a steel edge, facing up. A wooden ship's
wheel in the middle, a round radar screen on the left, a round star chart on the right, a wide
violet screen at the top, gauges and red levers between them. Behind the desk, a padded violet
leather armchair seen from above. No colored background: the floor shows around the furniture."""
from kit.shapes import *

TILES = (2, 1)


def draw():
    dark, base, light = FAMILY["nerve"]
    desk = "M8 48Q8 5 56 5H168Q216 5 216 48V62Q216 76 202 76H178Q166 76 160 66Q150 55 112 55Q74 55 64 66Q58 76 46 76H22Q8 76 8 62Z"
    s = path(desk, WOOD[1], OUT) + path("M16 30Q26 11 58 11H166Q198 11 208 30", w=1.6, stroke=WOOD[2])
    s += path("M20 66H46M178 66H204M60 58Q80 47 112 47Q144 47 164 58", w=1.3, stroke=WOOD[0])
    s += path(desk, "none", 7.5) + path(desk, "none", 4.6, M2) + path(desk, "none", 1.2, M4)
    # Screens.
    s += rect(80, 9, 64, 18, 5, K2, OUT * .8) + rect(84, 12, 56, 12, 3, dark, IN) + path("M88 19L98 19L102 15L107 22L112 17L118 19H136", w=1.5, stroke=light)
    s += circle(40, 43, 21, K2, OUT * .85) + circle(40, 43, 16.5, dark, IN) + path("M40 43V28A15 15 0 0 1 53 35.500Z", base, 0, "none")
    s += circle(40, 43, 9, "none", 1.2, base) + path("M40 43L53 35.5", w=1.8, stroke=light) + circle(34, 50, 1.8, "#FFFFFF", 0) + circle(47, 47, 1.5, "#FFFFFF", 0)
    s += circle(184, 43, 21, K2, OUT * .85) + circle(184, 43, 16.5, dark, IN) + path("M174 49L180 37L188 45L194 36", w=1.4, stroke=light)
    s += "".join(star(x, y, 4) for x, y in ((174, 49), (180, 37), (188, 45), (194, 36)))
    s += gauge(69, 32, 7, -40) + gauge(155, 32, 7, 55)
    for x in (68, 156):
        s += rect(x - 3, 43, 6, 14, 3, M0, IN) + circle(x, 45, 4.2, "#D8343A", IN)
    # Armchair.
    s += rect(88, 66, 48, 26, 9, dark, OUT) + rect(96, 62, 32, 22, 6, base, IN) + rect(101, 65, 22, 9, 4, light, 0)
    s += rect(86, 62, 11, 24, 5, WOOD[1], IN) + rect(127, 62, 11, 24, 5, WOOD[1], IN)
    # Ship's wheel.
    for _, _, a in around(0, 0, 1, 8):
        s += group(path("M0 0V-21", w=6.6) + path("M0 0V-21", w=3.6, stroke=WOOD[2]) + circle(0, -21, 2.4, K2, 1.3), 112, 43, a)
    s += circle(112, 43, 14, "none", 7.4) + circle(112, 43, 14, "none", 4.4, WOOD[1])
    return s + circle(112, 43, 5.5, K2, IN)
