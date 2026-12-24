"""The mouse pointer when the chosen person of the crew will run the machine: a brass gear. A small brass arrow, and this sign in a dark disc with a brass
ring at its bottom right."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    return cursor(Kit(3).gear(0, 0, 12.5, 8, .34))
