"""The mouse pointer when the chosen person of the crew will put out a fire: a cartoon flame, crossed by a puff of white foam. A small brass arrow, and this sign in a dark disc with a brass
ring at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    flame = path("M0 -13C9 -5 10 1 8 6C6 11 -6 11 -8 6C-10 1 -6 -1 -5 -6C-3 -4 -1 -6 0 -13Z", "#FF7A2E", 1.8) + path("M0 -3C4 1 4 4 3 6C2 8 -2 8 -3 6C-4 4 -2 2 0 -3Z", YELLOW, 0, "none")
    foam = "".join(circle(x, y, r, "#FFFFFF", 1.5) for x, y, r in ((-9, 8, 4.5), (8, 8, 4.5), (0, 10, 5)))
    return cursor(group(flame, 0, -1) + foam)
