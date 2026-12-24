"""An air plant seen from above, one heavy pink casing with a thick metal edge. A large ventilation turbine blows the air; the compressor is a pink drum with metal ribs. In a
dark bay, tall oxygen bottles of glass with metal caps are full of pale blue bubbles. Between them, the round oxygen sign: O2 in white on blue. It always runs: nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, turbine, ribs and caps in the metal of the tier.
Separate parts, moving as long as it is running: the blades of the turbines, the bubbles, the light of the round glasses.
T1: A turbine and a bay with two short bottles, a repair plate.
T2: Longer bottles.
T3: A compressor more.
T4: A second turbine; round glasses instead of the bottles, with a captured star each."""
from kit.shapes import *

# T: turbine, B: bottles, D: compressor
SHAPES = {
    "v1":  ("TB",  "TB/.B", "TB/DB",    "TB/DB/T."),
    "v4":  ("BT",  "BT/B.", "TD/B./B.", "TTD/B../B.."),
    "v7":  ("BT",  "BBT",   "T../BBD",  "T../TBD/.B."),
    "v10": ("T/B", "B./BT", "TB./.BD",  "TT./.BD/.B."),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T")) + "".join(k.drum(x, y, 58, 78, 2, 90) for x, y in spots(shape, "D"))
    for x, y, h, turn in runs(shape, "B"):
        part = k.bay(-34, -h / 2, 68, h)
        part += "".join(k.bottled_star(0, d, 21, "air", 6, "star") for d in ((-66, 0, 66) if h > 80 else (0,))) if tier == 4 else "".join(k.cell(d, 0, 27, h - 10, "air", full=True) for d in (-14, 14))
        s += group(part, x, y, turn)
    s += k.sign("oxygen", *between(shape, "T", "B"), 25)
    return s + (k.repair(shape) if tier == 1 else "")
