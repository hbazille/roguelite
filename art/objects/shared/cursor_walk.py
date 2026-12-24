"""The mouse pointer when the chosen person of the crew will walk there: two pale boot prints, one ahead of the other. A small brass arrow, and this sign in a dark disc with a brass
ring at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    foot = lambda x, y: group(rect(-3.6, -8, 7.2, 10.5, 3.6, CREAM, 1.4) + rect(-3, 4, 6, 4.5, 2, CREAM, 1.4), x, y, 12)
    return cursor(foot(-5, 4) + foot(5.5, -3.5))
