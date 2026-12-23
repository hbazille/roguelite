"""Three big glass accumulators standing side by side in a steel cradle, like old radio batteries.
Bubbling green liquid inside, copper caps, thick leather-covered cables looping from one cap to the
next, and a lightning bolt painted on the middle one."""
from kit.shapes import *

TILES = (1, 1)


def draw():
    dark, base, light = FAMILY["power"]
    s = ""
    for y in (28, 72):
        s += rect(2.5, y, 91, 11, 3, M1, OUT) + rect(6, y + 2, 84, 3, 1.5, M3, 0)
    for x in (18, 48, 78):
        s += rect(x - 13, 12, 26, 80, 8, dark, OUT) + rect(x - 9, 30, 18, 56, 5, base, 0) + path(f"M{x-9} 32Q{x-4} 27 {x} 32T{x+9} 32", w=2.4, stroke=light)
        s += circle(x + 3, 44, 2, light, 0) + circle(x - 1, 77, 2.6, light, 0) + circle(x + 4, 66, 1.6, light, 0)
        s += path(f"M{x-7} 36V68", w=2.2, stroke="#FFFFFF", extra='opacity=".75"')
        s += rect(x - 14, 10, 28, 13, 4, K2, OUT * .8) + rect(x - 14, 84, 28, 9, 4, K2, OUT * .8) + circle(x, 14, 4.5, M2, IN)
    s += cable("M18 13Q33 -3 48 13") + cable("M48 13Q63 -3 78 13")
    s += path("M51 42L42 58H48L45 72L55 54H49Z", "#FFFFFF", IN)
    return s
