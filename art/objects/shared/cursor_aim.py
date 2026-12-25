"""The mouse pointer while a weapon is aimed: a small red crosshair, half the size of the other pointers, with an ink outline and a white dot in the middle, which is the point aimed at."""
from kit.shapes import *

TIERS = (1,)
PIXELS = (32, 32)


def draw(tier):
    marks = "M16 2V8M16 24V30M2 16H8M24 16H30"
    s = circle(16, 16, 9, "none", 5) + path(marks, w=5) + circle(16, 16, 9, "none", 2.4, "#FF4A4F") + path(marks, w=2.4, stroke="#FF4A4F")
    return s + circle(16, 16, 1.8, "#FFFFFF", 1)
