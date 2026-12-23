"""A long red bolt of light flying up, white in the center."""
from kit.shapes import *

PIXELS = (24, 96)
TREATMENT = "size"


def draw():
    dark, red, light = FAMILY["weapon"]
    s = path("M12 3Q21 12 21 28V70Q21 86 12 93Q3 86 3 70V28Q3 12 12 3Z", red, OUT * .85)
    return s + path("M12 13Q16 20 16 31V67Q16 78 12 84Q8 78 8 67V31Q8 20 12 13Z", light, 0, "none") + rect(10, 26, 4, 46, 2, "#FFFFFF", 0) + star(12, 22, 6.5)
