"""The edge of the ship where there is no hull, behind the nozzles of an engine: only the thin iron frame of the floor, flush with the tile. Nothing sticks out in space,
so that nothing stands in front of the nozzles. The outside is at the top. Centered on the side of the tile.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 96)


@hull_paint
def draw(tier):
    return rect(-4, 49, 136, 8, 0, HULL[5], 0) + path("M-4 49.500H132", w=OUT) + path("M-4 57H132", w=OUT * .85)
