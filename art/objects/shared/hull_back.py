"""The stern of the plain hull: the same straight piece, whose plate is open on the machinery. In a long dark bay, two thick iron pipes run along the ship, held by three clamps.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    s = hull_side() + rect(8, 10, 112, 17, 4, HULL[4], OUT * .85)
    for y in (14.7, 22.3):
        s += rect(10, y - 3, 108, 6, 0, HULL[5], IN) + path(f"M12 {y - 1.2}H116", w=1.6, stroke=HULL[6])
    return s + "".join(rect(x - 5, 8.5, 10, 20, 3, HULL[6], IN) + circle(x, 18.5, 2, HULL[5], 1.2) for x in (26, 64, 102))
