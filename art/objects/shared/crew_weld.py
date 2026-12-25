"""The person of `crew_idle` who closes a hole in the floor: leaning forward, the dark steel mask of a welder over the front of the cap, a brass torch in the right hand with
a blue flame, a small steel plate held by the left one, and a white and blue star of light that shivers where they meet. Separate parts: the suit, then the head, the gloves,
the plate, the torch and the light."""
from kit.crew import *

TIERS = (1,)


def pose(t):
    move = 8 * wave(t)
    hands = [(-21, -34), (24, -29)]
    plate = group(rect(-15, -10, 30, 20, 3, STEEL, OUT * .75) + "".join(circle(a, b, 1.8, INK, 0) for a in (-11, 11) for b in (-6, 6)), -10, -45, -8)
    tip = (6 + move, -49)
    torch = limb([(24, -29), ((24 + tip[0]) / 2 + 2, -41)], 6, BRASS) + path(f"M{n(tip[0]+7)} -46L{n(tip[0])} -49", w=5, stroke="#35C9EE")
    r = 12 if round(t * 8) % 2 else 8.5
    light = circle(*tip, r * 1.35, "#7FE6FF", 0, extra='opacity=".45"') + burst(*tip, r, r * .42, 6, "#DDF8FF", 1.4, t * 90) + "".join(
        circle(tip[0] + a * ((t * 2 + i * .3) % 1), tip[1] - 11 * ((t * 2 + i * .3) % 1), 1.7, YELLOW, 0) for i, a in enumerate((-20, 13, 22)))
    return suit(hands, lift=-3), tank(-3) + plate + torch + light + "".join(glove(*h) for h in hands) + head(y=-9, mask=True)


def draw(tier):
    return crew(pose, 8, .8)
