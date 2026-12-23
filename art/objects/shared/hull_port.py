"""The gun port of the plain hull, seen from above: the same straight piece, where a straight channel is cut
through the plate, in the line of the gun, and is open at its end: the plate ends on each side with its bright edge, a dark lower deck with two guide rails, and nothing across, so that a rocket flies straight out.
The gun lies in it and points into space. The outside is at the top. Centered on the side of the tile.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    return hull_side() + hull_trench(35, (28, 8), (100, 8))
