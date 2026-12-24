"""The person of `crew_idle` who repairs what is in front of them: leaning forward, both hands ahead, a big steel wrench in the right one that turns a brass
nut back and forth, with a few yellow sparks. Separate parts: the suit, then the head, the gloves and the tools."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    turn = 26 * wave(t)
    a = (turn + 58) * pi / 180
    hands = [(-17, -33), (2 + 31 * sin(a), -48 + 31 * cos(a))]
    wrench = group(limb([(0, 8), (0, 38)], 6.5, STEEL) + path("M-10 -9L-9 5Q0 14 9 5L10 -9L5 -10L4 0H-4L-5 -10Z", STEEL, OUT * .75), 2, -48, -turn - 58)
    nut = group(path(polygon([(x, y) for x, y, _ in around(0, 0, 7, 6)]), BRASS, IN) + circle(0, 0, 2.6, "#42220F", 0), 2, -48, -turn)
    s = wrench + nut + "".join(glove(*h) for h in hands)
    if t > .6:
        s += spark(-13, -53, 7) + spark(17, -57, 5, "#FF9A3A")
    return suit(hands, lift=-3), tank(-3) + s + head(y=-9, turn=-turn * .2)


def draw(tier):
    return crew(pose, 8, .9)
