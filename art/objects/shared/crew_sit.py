"""The person of `crew_idle` in the seat of a bridge: smaller, the legs bent forward, grey boots together ahead, both hands on a small flight stick that leans to each side.
Separate parts: the suit, then the head, the gloves and the stick."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    lean = 5 * wave(t)
    hands = [(lean - 7, -33), (lean + 7, -32)]
    stick = limb([(0, -27), (lean, -36)], 5, "#4A434F") + circle(lean, -38, 5, RED, IN)
    small = lambda s: group(s, 0, 3, 0, .86)
    return small(suit(hands, [(-21, -33), (21, -33)], knees=True)), small(tank() + stick + "".join(glove(*h) for h in hands) + head(turn=lean * 2.4))


def draw(tier):
    return crew(pose, 8, 2.4)
