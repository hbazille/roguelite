"""The person of `crew_idle` who runs a machine: both hands ahead, that push and pull two brass levers with red knobs, one after the other.
Separate parts: the suit, then the head, the gloves and the levers."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    push = 8 * wave(t)
    hands = [(-16, -34 - push), (16, -34 + push)]
    levers = "".join(rect(x - 7, -55, 14, 30, 5, "#3A3340", IN) + limb([(x, -36), (x, y - 9)], 4, BRASS) + circle(x, y - 10, 5.4, RED, IN) for x, y in hands)
    return suit(hands, lift=-2), tank(-2) + levers + "".join(glove(*h) for h in hands) + head(y=-6, turn=-push * .9)


def draw(tier):
    return crew(pose, 8, 1.2)
