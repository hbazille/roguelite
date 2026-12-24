"""The person of `crew_idle` who walks: grey boots that come out in front and behind, one after the other, and arms that swing the other way.
Separate parts: the suit, then the head, the gloves and the bottles."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    step = wave(t)
    hands, feet = [(side * 33, 4 + side * step * 20) for side in (-1, 1)], [(side * 13, 2 - side * step * 28) for side in (-1, 1)]
    return suit(hands, feet), tank() + "".join(glove(*h) for h in hands) + head(turn=4 * step)


def draw(tier):
    return crew(pose, 8, .7)
