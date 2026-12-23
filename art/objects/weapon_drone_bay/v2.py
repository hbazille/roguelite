"""A straight launch strip for drones, three tiles long, with its service area at the foot. Four small round landing pads in a
row on a catwalk, with a red rim, a white H and two clamps each. Yellow arrows between the pads show
the way out, toward the top. At the foot,
to the right, a round control tower with a red glass dome, then a red fuel tank. Pads stay empty: the game draws the drones on them.
Only the tower is in the ship.
T1: Only the first pad works, the three others are closed by crossed planks.
T2: Two pads work.
T3: Three pads work, with runway lights.
T4: The four pads work, with a ring of stars around each one."""
from kit.shapes import *

SHAPE = ["O..", "O..", "OXO"]
PADS = [(48, 42 + 89 * i) for i in range(4)]  # where drones are parked, one more per tier


def draw(tier):
    k = Kit(tier)
    s = k.catwalk(60, 288, 230, 34) + k.pipe("M200 334H290", 9, k.trim)
    s += k.tank(300, 304, 60, 92, k.paint("weapon"), 90) + k.valve(300, 304, 14, k.K2)
    s += k.ring(176, 304, 44, 12, 3) + k.bottled_star(176, 304, 20 + tier, "weapon", 5)
    s += k.catwalk(30, 20, 36, 312) + k.beam(6, 24, 9, 304) + k.beam(81, 24, 9, 304)
    for i, (x, y) in enumerate(PADS):
        s += k.pad(x, y, i < tier, .87)
    for y in (86.5, 175.5, 264.5):
        for side in (-1, 1):
            s += path(f"M{48+side*36-6} {y+5}L{48+side*36} {y-5}L{48+side*36+6} {y+5}Z", YELLOW if tier > 1 else k.M3, IN)
    return s
