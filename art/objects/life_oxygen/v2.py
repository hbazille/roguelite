"""An air purifier seen from above, in one heavy pink casing with a thick metal edge. On its long side, a very tall wide
glass column of pale blue bubbling oxygen, held by metal caps in a dark bay, with the round oxygen sign in its middle: O2 in white on blue. Around it, a ventilation turbine and big pink tanks with metal ribs. It always runs: nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, caps, ribs and turbine in the metal of the tier.
T1: The column alone, a repair plate.
T2: A turbine at the foot of the column.
T3: A tank next to the turbine.
T4: Two large round glasses in the place of the column, each with a captured star, and a tank at each end."""
from kit.shapes import *

# C: column, T: turbine, D: tank
SHAPE = {
    1: ["C", "C"],
    2: ["C", "C", "T"],
    3: ["C.", "C.", "TD"],
    4: ["CD", "C.", "TD"],
}


def draw(tier):
    k, shape = Kit(tier, "life"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T"))
    for x, y in spots(shape, "D"):
        s += k.drum(x, y, 60, 80, 2, 90) + (k.constellation([(x - 16, y + 6), (x, y - 8), (x + 16, y + 4)], 7) if tier == 4 else k.valve(x, y, 14))
    x, y = middle(shape, "C")
    s += k.bay(x - 34, y - 102, 68, 204)
    s += "".join(k.bottled_star(x, y + d, 21, "air", 6) for d in (-64, 64)) if tier == 4 else k.cell(x, y, 50, 192, "air", full=True)
    s += k.sign("oxygen", x, y, 28)
    return s + (k.patch(20, 206, 28, 18, -14) if tier == 1 else "")
