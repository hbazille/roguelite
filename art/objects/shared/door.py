"""A closed sliding door, much thicker than a wall and seen at first sight: two heavy panels locked together in the
middle, painted in plain bright yellow, without any stripe: a band of light along one side, a band of shadow along the other, in a frame
in the metal of the tier. On each side, a solid post with a big green lamp. Nothing else on a ship has yellow plates this large.
T1: Two panels with a straight seam.
T2: A gunmetal lock bar over the seam.
T3: A round golden lock in the middle.
T4: Sealed by a small captured star."""
from kit.shapes import *

PIXELS = (128, 48)


def draw(tier):
    k = Kit(tier)
    plate = lambda x: rect(x, 12.5, 23, 23, 2, YELLOW, 0) + rect(x, 12.5, 23, 5, 2, "#FFEFA0", 0) + rect(x, 30, 23, 5.5, 2, "#E0A21E", 0) + rect(x, 12.5, 23, 23, 2, "none", IN)
    s = "".join(rect(x, 7, 32, 34, 3, k.M1, OUT) + plate(x + 4.5) for x in (32, 64))
    if tier == 2:
        s += rect(59.5, 9, 9, 30, 2, k.K2, IN)
    elif tier == 3:
        s += circle(64, 24, 9.5, k.M2, OUT * .85) + circle(64, 24, 4, k.K2, IN)
    elif tier == 4:
        s += k.bottled_star(64, 24, 8.5, "shield", 3)
    return s + k.door_posts("#4BE36B")
