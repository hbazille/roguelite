"""A drone hangar along two walls, seen from above, with its runway on the left. One massive red armored casing with a thick metal edge stands in the
ship. A launch runway with two metal rails and cream chevrons sticks out in space at the top, the only part outside. The bay has
one hangar per drone to launch, each on its own tile: two closed armored red doors in a metal frame, with a warning strip. No drone is visible: the game shows them once they fly.
It gains one hangar, and one tile, per tier. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, rails, door frames and bolts in the metal of the tier.
T1: One hangar next to the runway, a repair plate.
T2: Two hangars in a line.
T3: Three hangars.
T4: Four hangars, stars inlaid between them."""
from kit.shapes import *

# R: runway, H: hangar
SHAPE = {
    1: ["O.", "RH"],
    2: ["O..", "RHH"],
    3: ["O..", "RHH", "H.."],
    4: ["O..", "RHH", "HH."],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    x, y = middle(shape, "R")
    s = k.chassis(shape) + k.ramp(x, {1: 44, 2: 30, 3: 16, 4: 3}[tier], y + 38)
    s += "".join(k.hangar(*p) for p in spots(shape, "H"))
    for a, b, turn in joints(body(shape, "OR")):
        s += star(a, b, 13) if tier == 4 else ""
    return s + (k.patch(x + 30, y + 32, 30, 20, -14) if tier == 1 else "")
