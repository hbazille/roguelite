"""Someone of the crew who waits, seen from above and facing up: a padded suit in white and grey, that the game paints, two small brass air bottles on the
back, a round leather cap with a short stiff peak at the front and a brass button on top, thick orange leather gloves along the body. They breathe, and look a little to each side.
Separate parts: the suit, then the head, the gloves and the bottles. The rest of the crew is this same person."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    hands = [(side * (35 + wave(t)), 15 - wave(t)) for side in (-1, 1)]
    return suit(hands), tank() + "".join(glove(*h) for h in hands) + head(turn=12 * wave(t))


def draw(tier):
    return crew(pose, 8, 3.2)
