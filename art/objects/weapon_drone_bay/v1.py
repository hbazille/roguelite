"""A U-shaped hangar for drones. Four round landing pads, two on each side, joined by catwalks to a round
control tower with a red glass dome in the middle. A small red fuel tank stands on each side of the
tower. Pads have a red rim, a white H and two clamps. They stay empty: the game draws the drones. Only the tower is in the ship.
T1: Only the top left pad works, the others are closed by shutters with crossed planks.
T2: Two pads work.
T3: Three pads work, with runway lights, and a gear around the tower.
T4: The four pads work, a ring of stars around each one, a captured star in the tower."""
from kit.shapes import *

SHAPE = ["O.O", "OXO"]
PADS = [(48, 48), (304, 48), (48, 176), (304, 176)]  # where drones are parked, one more per tier


def draw(tier):
    k = Kit(tier)
    s = k.catwalk(48, 159, 256, 34) + k.catwalk(31, 60, 34, 100) + k.catwalk(287, 60, 34, 100)
    for i, (x, y) in enumerate(PADS):
        s += k.pad(x, y, i < tier)
    s += "".join(k.tank(x, 176, 24, 74, k.paint("weapon")) for x in (112, 240))
    if tier == 3:
        s += k.gear(176, 176, 47, 14, .3)
    s += k.ring(176, 176, 40 if tier == 3 else 45, 12, 3) + k.bottled_star(176, 176, 20 + tier, "weapon", 5)
    return s + (k.patch(200, 204, 24, 18, -30) if tier == 1 else "")
