"""The person of `crew_idle` who feeds a gun and makes it faster: both hands on a brass crank that turns, and golden energy that jumps ahead: two chevrons
that go up and small golden stars. Separate parts: the suit, then the head, the gloves, the crank and the energy."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    a = 2 * pi * t
    x, y = 12 * sin(a), -36 - 7 * cos(a)
    hands = [(x - 9, y + 2), (x + 9, y - 1)]
    crank = circle(0, -36, 15, "#3A3340", IN) + circle(0, -36, 15, "none", 2.4, BRASS) + limb([(0, -36), (x, y)], 5, BRASS)
    energy = ""
    for i in range(2):
        up = (t + i / 2) % 1
        energy += group(path("M-13 6L0 -5L13 6", w=9) + path("M-13 6L0 -5L13 6", w=4.6, stroke=BRASS_LIGHT), 0, -50 - 18 * up, 0, .75 + .3 * up).replace("<g ", f'<g opacity="{n(min(1, 2.4 * (1 - up)))}" ', 1)
    energy += "".join(star(side * (24 + 6 * wave(t, .2)), -44 - 16 * ((t + late) % 1), 8 * (1 - (t + late) % 1) + 2, BRASS_LIGHT, f'stroke="{INK}" stroke-width="1.3"') for side, late in ((-1, 0), (1, .5)))
    return suit(hands, lift=-2), tank(-2) + crank + energy + "".join(glove(*h) for h in hands) + head(y=-6, turn=6 * wave(t))


def draw(tier):
    return crew(pose, 8, .8)
