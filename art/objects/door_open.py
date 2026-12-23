"""The same door, open: the two panels have slid into the posts, leaving the way free. A thin dashed rail marks the floor."""
from kit.shapes import *

PIXELS = (128, 32)


def draw():
    s = path("M24 16H104", w=1.6, stroke=M1, extra='stroke-dasharray="6 6"')
    for x in (20, 98):
        s += rect(x, 7, 10, 18, 2, M1, OUT * .85)
    return s + door_frame()
