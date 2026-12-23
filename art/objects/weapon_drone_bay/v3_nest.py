"""A drone nest in the shape of a cross: four landing pads at the ends of the arms, so that drones can leave in
every direction. In the center, a control mast with a red glass dome, joined to the pads by catwalks.
Each pad has a red rim, a white H and two clamps. Pads stay empty: the game draws the drones on them.
T1: Only the top pad works, the others are closed by crossed planks.
T2: Two pads work.
T3: Three pads work, with runway lights, and a gear around the mast.
T4: The four pads work, with a ring of stars around each one, and a captured star on the mast."""
from kit.shapes import *

SHAPE = [".X.", "XXX", ".X."]
PADS = [(176, 48), (48, 176), (304, 176), (176, 304)]  # where drones are parked, one more per tier


def draw(tier):
    k = Kit(tier)
    s = k.catwalk(48, 159, 256, 34) + k.catwalk(159, 48, 34, 256)
    for i, (x, y) in enumerate(PADS):
        s += k.pad(x, y, i < tier)
    if tier == 3:
        s += k.gear(176, 176, 58, 16, .3)
    s += k.ring(176, 176, 48, 14, 3.2) + k.bottled_star(176, 176, 24 + tier, "weapon", 5)
    return s + (k.patch(204, 206, 28, 20, -45) if tier == 1 else "")
