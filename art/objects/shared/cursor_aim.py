"""The mouse pointer while a weapon is aimed: a red crosshair with an ink outline and a white dot in the middle, which is the point aimed at."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    marks = "M32 5V20M32 44V59M5 32H20M44 32H59"
    s = circle(32, 32, 19, "none", 8) + path(marks, w=8) + circle(32, 32, 19, "none", 4, "#FF4A4F") + path(marks, w=4, stroke="#FF4A4F")
    return s + circle(32, 32, 3.6, "#FFFFFF", 1.8)
