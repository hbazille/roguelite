"""A drone nest in the shape of a cross, held in space by its foot, so that drones can leave in every direction. Four round landing
pads: one in the center, one at the top, one on the left and one on the right, joined by catwalks. At the bottom, a round control
mast with a red glass dome, the only part in the ship. Each pad has a red rim, a white H and two clamps. Pads stay empty: the game
draws the drones on them.
T1: Only the top pad works, the others are closed by crossed planks.
T2: Two pads work.
T3: Three pads work, with runway lights, and a gear around the mast.
T4: The four pads work, with a ring of stars around each one, and a captured star on the mast."""
from kit.shapes import *

SHAPE = [".O.", "OOO", ".X."]
PADS = [(176, 48), (48, 176), (304, 176), (176, 176)]  # where drones are parked, one more per tier


def draw(tier):
    k = Kit(tier)
    s = k.catwalk(48, 159, 256, 34) + k.catwalk(159, 48, 34, 256)
    for i, (x, y) in enumerate(PADS):
        s += k.pad(x, y, i < tier)
    if tier == 3:
        s += k.gear(176, 304, 47, 14, .3)
    s += k.ring(176, 304, 40 if tier == 3 else 45, 12, 3) + k.bottled_star(176, 304, 20 + tier, "weapon", 5)
    return s + (k.patch(200, 332, 24, 18, -30) if tier == 1 else "")
