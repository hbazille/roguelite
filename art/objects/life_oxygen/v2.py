"""An air purifier seen from above, in one heavy pink casing with a thick metal edge. A very long wide
glass column of pale blue bubbling oxygen, held by metal caps in a dark bay, with the round oxygen sign in its middle: O2 in white on blue. Around it, a ventilation turbine and big pink tanks with metal ribs. It always runs: nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, caps, ribs and turbine in the metal of the tier.
Separate parts, moving as long as it is running: the blades of the turbine, the bubbles, the light of the round glasses.
T1: The column alone, a repair plate.
T2: A turbine more.
T3: A tank more.
T4: Two large round glasses in the place of the column, each with a captured star; two tanks."""
from kit.shapes import *

# C: column, T: turbine, D: tank
SHAPES = {
    "v2":  ("C/C", "C/C/T", "C./C./TD", "CD/C./TD"),
    "v5":  ("CC",  ".T/CC", ".TD/CC.",  "TDD/CC."),
    "v8":  ("C/C", "TC/.C", "TD./.CC",  "TD./.DC/..C"),
    "v11": ("C/C", "T/C/C", "TD/.C/.C", "TD./.D./.CC"),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T"))
    for x, y in spots(shape, "D"):
        s += k.drum(x, y, 60, 80, 2, 90) + (k.constellation([(x - 16, y + 6), (x, y - 8), (x + 16, y + 4)], 7) if tier == 4 else k.valve(x, y, 14))
    x, y, h, turn = runs(shape, "C")[0]
    part = k.bay(-34, -102, 68, 204)
    part += "".join(k.bottled_star(0, d, 21, "air", 6, "star") for d in (-64, 64)) if tier == 4 else k.cell(0, 0, 50, 192, "air", full=True)
    s += group(part, x, y, turn) + cover(x, y, 62, 62, k.sign("oxygen", 0, 0, 28))
    return s + (k.patch(x - 28, y + 94, 28, 18, -14) if tier == 1 else "")
