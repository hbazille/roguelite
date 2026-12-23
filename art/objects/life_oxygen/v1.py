"""An air plant seen from above, one heavy pink casing with a thick metal edge. A large ventilation turbine blows the air; the compressor is a pink drum with metal ribs. In a
dark bay, tall oxygen bottles of glass with metal caps are full of pale blue bubbles. Between them, the round oxygen sign: O2 in white on blue. It always runs: nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, turbine, ribs and caps in the metal of the tier.
T1: A turbine and a bay with two short bottles, a repair plate.
T2: Bottles two tiles long.
T3: A compressor more, in a square.
T4: A second turbine; round glasses instead of the bottles, with a captured star each."""
from kit.shapes import *

# T: turbine, B: bottles, D: compressor
SHAPE = {
    1: ["TB"],
    2: ["TB", ".B"],
    3: ["TB", "DB"],
    4: ["TB", "DB", "T."],
}


def draw(tier):
    k, shape = Kit(tier, "life"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T")) + "".join(k.drum(x, y, 58, 78, 2, 90) for x, y in spots(shape, "D"))
    for x, y, h, _ in runs(shape, "B"):
        s += k.bay(x - 34, y - h / 2, 68, h)
        s += "".join(k.bottled_star(x, y + d, 21, "air", 6) for d in (-66, 0, 66)) if tier == 4 else "".join(k.cell(x + d, y, 27, h - 10, "air", full=True) for d in (-14, 14))
    s += k.sign("oxygen", 112, 48, 25)
    return s + (k.patch(20, 80, 28, 18, -14) if tier == 1 else "")
