"""The person of `crew_idle` who is called, and full of joy: the head thrown back with a laughing face, the goggles on the forehead, both arms thrown up in a V that wave,
and the body that jumps. Separate parts: the suit, then the face and the gloves."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    jump, swing = abs(wave(t, 0)), 6 * wave(t * 2 % 1)
    hands = [(-37 - swing, -31 - 6 * jump), (37 - swing, -31 - 6 * jump)]
    big = lambda s: group(s, 0, 4 - 5 * jump, 0, .97 + .07 * jump)
    return big(suit(hands, [(-13, 22), (13, 22)])), big("".join(glove(*h) for h in hands) + face(mouth=.5 + .5 * jump))


def draw(tier):
    return crew(pose, 8, .7)
