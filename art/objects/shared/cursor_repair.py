"""The mouse pointer when the chosen person of the crew will repair what is there: a steel wrench. A small brass arrow, and this sign in a dark disc with a brass
ring at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    wrench = path("M0 -1V11", w=9.4) + path("M0 -1V11", w=5.4, stroke="#C3CAD6") + path("M-7 -12L-6.5 -4Q0 2 6.5 -4L7 -12L3.5 -12.500L3 -6H-3L-3.5 -12.500Z", "#C3CAD6", 1.8)
    return cursor(group(wrench, 0, 0, 40))
