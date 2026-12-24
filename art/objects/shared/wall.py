"""A plain armored wall seen from above: one smooth metal plate with a light edge. Fills the full width, so that
walls line up. Very quiet, so that the machines stand out.
T1: Tarnished plate with a single joint.
T2: Clean silver plate, one bolt near each end.
T3: Golden plate with a dark groove along it.
T4: Obsidian plate crossed by a pale thread with one small star."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    s = rect(1.7, 7, 124.6, 18, 3, k.M1, OUT) + rect(5, 10, 118, 6, 2, k.M2, 0)
    if tier == 1:
        return s + path("M70 8V24", w=IN)
    if tier == 2:
        return s + k.bolts([(14, 17), (114, 17)], 3)
    if tier == 3:
        return s + path("M12 19H116", w=3, stroke=k.K2)
    return s + path("M14 16H114", w=1.4, stroke=k.M4) + star(64, 16, 5.5, k.K3)
