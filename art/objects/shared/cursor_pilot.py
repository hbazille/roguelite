"""The mouse pointer when the chosen person of the crew will take the seat of the bridge: a small brass arrow, and a flight stick in a violet disc with a brass
ring at its bottom right: a round leather boot, a fat grip and a red thumb button, as on the bridges."""
from kit.cursor import *

TIERS = (1,)


def draw(tier):
    boot = '<ellipse cx="0" cy="8" rx="10.5" ry="5" fill="#8E5BEF" stroke="#2A1A1F" stroke-width="1.8"/>'
    stick = path("M0 8L2 -5", w=10.4) + path("M0 8L2 -5", w=6.4, stroke="#C3CAD6") + path("M-1 5L0.500 -4", w=1.8, stroke="#FFFFFF")
    return cursor(boot + stick + circle(2.2, -7.5, 5, RED, 1.8) + circle(1, -9, 1.4, "#FFFFFF", 0), "#4F2AA3")
