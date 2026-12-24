"""The mouse pointer when the chosen person of the crew will close a breach, or lay the floor again: a steel plate and the blue star of a torch. A small brass arrow, and this sign in a dark disc with a brass
ring at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    plate = rect(-11, -4, 18, 14, 2.5, "#C3CAD6", 1.8) + "".join(circle(x, y, 1.3, INK, 0) for x in (-8, 4) for y in (-1, 7))
    return cursor(plate + burst(5, -5, 10, 4.5, 6, "#7FE6FF", 1.6) + circle(5, -5, 3, "#FFFFFF", 0))
