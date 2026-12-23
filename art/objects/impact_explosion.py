"""A comic book explosion: spiky red, orange and yellow layers, white in the center."""
from kit.shapes import *

PIXELS = (96, 96)
TREATMENT = "size"


def draw():
    s = burst(48, 48, 45, 29, 11, "#E0393E", OUT) + burst(48, 48, 36, 23, 11, "#FF7A2E", 0, 8) + burst(48, 48, 27, 17, 9, "#FFC93F", 0)
    s += star(48, 48, 19)
    return s + "".join(circle(x, y, r, "#FFF0B0", IN) for x, y, r in ((20, 22, 4), (78, 28, 5), (72, 76, 4)))
