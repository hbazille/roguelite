"""The gun port of a plated gap one tile wide, seen from above: the whole tile in space is plated, as in `hull_notch`, and a straight channel is cut
through the plate, in the line of the gun, and is open at its end: the plate ends on each side with its bright edge, a dark lower deck with two guide rails, and nothing across, so that a rocket flies straight out.
The gun comes from below and points to the opening, at the top.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (176, 176)


@hull_paint
def draw(tier):
    a, b = 24, 152  # the tile
    s = rect(a - 9, a, 146, 137, 0, HULL[5], 0) + rect(a, a, 128, 128, 0, HULL[1], 0) + "".join(rect(x, a, 3, 124, 0, HULL[0], 0) for x in (a + 3, b - 6))
    s += path(f"M{a} {a}V{b}H{b}V{a}", w=OUT) + path(f"M{a - 9} {a}V{b + 9}H{b + 9}V{a}", w=OUT * .85) + hull_trench(b - 1, (a + 28, a + 2), (b - 28, a + 2))
    return s + "".join(circle(x, y, 3, HULL[2], 1.4) for x in (a + 15, b - 15) for y in (a + 24, a + 64, a + 104)) + hull_post(a, b) + hull_post(b, b)
