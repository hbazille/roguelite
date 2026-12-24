"""The mouse pointer when the chosen person of the crew cannot go there: a small brass arrow, and a white cross in a red disc at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    cross = "M-6.500 -6.500L6.500 6.500M6.500 -6.500L-6.500 6.500"
    return cursor(path(cross, w=8) + path(cross, w=4.4, stroke="#FFFFFF"), "#D8343A")
