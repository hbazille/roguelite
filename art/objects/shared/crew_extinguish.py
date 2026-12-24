"""The person of `crew_idle` who puts out a fire: a red bottle with a brass valve under the left arm, a black horn held ahead in the right hand, and a cone of
thick white foam that comes out of it in puffs. Separate parts: the suit, then the head, the gloves, the bottle and the foam."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    aim = 7 * wave(t)
    hands = [(-24, -20), (12, -25)]
    bottle = group(rect(-9, -20, 18, 38, 8, RED, OUT * .85) + rect(-5.5, -14, 4, 24, 2, "#FF8A7A", 0) + rect(-6, -27, 12, 9, 3, BRASS, IN) + rect(-9, 2, 18, 6, 0, CREAM, 1.4), -31, -13, -14)
    hose = path("M-32 -38Q-16 -52 8 -30", w=7) + path("M-32 -38Q-16 -52 8 -30", w=3.4, stroke="#5A6579")
    foam = ""
    for i in range(7):
        far = (i / 7 + t) % 1
        foam += circle((i % 3 - 1) * 17 * far, -8 - 27 * far, 4 + 8 * far, WHITE if i % 2 else "#DDF8FF", 1.7, extra=f'opacity="{n(1 if far < .7 else (1 - far) / .3)}"')
    horn = group(foam + path("M-4 5L-8 -11H8L4 5Z", "#3A3340", OUT * .75), 10, -33, aim)
    return suit(hands), tank() + bottle + hose + horn + "".join(glove(*h) for h in hands) + head(x=2, turn=aim * .7)


def draw(tier):
    return crew(pose, 8, .8)
