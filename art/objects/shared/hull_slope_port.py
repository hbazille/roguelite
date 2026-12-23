"""The gun port of a slanted plate, seen from above: the same large plate at 45 degrees as `hull_slope`, whose straight line goes on, where a straight channel is cut
through the plate, in the line of the gun, and is open at its end: the plate ends on each side with its bright edge, a dark lower deck with two guide rails, and nothing across, so that a rocket flies straight out.
The gun comes from below and points to the top. The ship is on the left and at the bottom, on the whole tile in space.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (176, 176)


@hull_paint
def draw(tier):
    a = 24  # the tile
    s = hull_hollow(bay=False)
    # On the left, the hull of the next tile goes on, straight down to the ship: the side of the channel is its edge.
    s += "".join(rect(a, a, d, 127, 0, color, 0) for d, color in HULL_BANDS) + "".join(path(f"M{a + d} {a}V{a + 127}", w=w) for d, w in HULL_LINES[1:]) + path(f"M{a} {a}V{a + 128}H{a + 128}", w=OUT)
    s += hull_trench(a + 127, (a + 28, a), (a + 100, a + 72)) + hull_post(a, a + 128)
    return s + "".join(circle(a + 15, a + y, 2.4, HULL[2], 1.3) for y in (12, 64, 112)) + circle(a + 115, a + 111, 3, HULL[2], 1.4)
