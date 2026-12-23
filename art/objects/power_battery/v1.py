"""A rack of big battery cells seen from above. One heavy green casing with a thick metal edge; on each tile, a
dark bay holds two fat empty battery cells standing side by side, with metal caps, a terminal and a dark glass. Separate part: the glowing green charge of each cell. Thick metal
bars join the bays, and one carries the round energy sign: a yellow lightning. It gains one tile, and two charges, per tier.
Painted green, with edges, caps, bars and bolts in the metal of the tier.
T1: One bay, two short charges above the sign, a repair plate.
T2: Two bays, four charges.
T3: Three bays, six charges.
T4: Four bays, eight charges; each charge is a captured star."""
from kit.shapes import *

# C: two cells
SHAPES = {
    "v1":  ("C", "C/C", "C./CC", "C./C./CC"),
    "v3":  ("C", "CC",  "CCC",   "CCC/..C"),
    "v5":  ("C", "CC",  "CC/C.", ".CC/CC."),
}


def draw(tier, shape):
    k = Kit(tier, "power")
    s = k.chassis(shape)
    for x, y in spots(shape, "C"):
        s += k.bay(x - 34, y - 34, 68, 68) + "".join(k.cell(x + d, y - 1, 26, 58, "power", [(y - 18, y + 5)] if tier == 1 else None) for d in (-14, 14))
    return s + (k.sign("energy", 48, 72, 19) + k.patch(80, 82, 24, 16, -16) if tier == 1 else k.sign("energy", *heart(shape), 25))
