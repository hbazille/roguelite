"""A spiky ball of cyan electricity, white in the center."""
from kit.shapes import *

PIXELS = (48, 48)
TREATMENT = "size"


def draw():
    dark, base, light = FAMILY["shield"]
    s = burst(24, 24, 22, 11, 8, base, OUT * .85) + circle(24, 24, 11, light, 0)
    return s + star(24, 24, 11)
