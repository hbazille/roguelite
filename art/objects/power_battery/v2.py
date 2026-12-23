"""A giant battery seen from above. A heavy green casing with a thick metal edge; in dark bays, very long cells
lie side by side from one end to the other, empty, with metal caps, a terminal at the top and a dark glass. Wide metal straps cross them, with the round energy sign: a yellow lightning.
Separate part: the glowing green charge of each cell, one piece per tile. It gains one tile, and two charges, per tier.
Painted green, with edges, caps, straps and bolts in the metal of the tier.
T1: Two short cells, two charges above the sign, a repair plate.
T2: Two cells, two tiles long, four charges.
T3: Two cells, three tiles long, six charges.
T4: Four cells, two tiles long, in a square around one large sign, eight charges; each charge is a captured star."""
from kit.shapes import *

# C: cells
SHAPE = {
    1: ["C"],
    2: ["C", "C"],
    3: ["C", "C", "C"],
    4: ["CC", "CC"],
}


def draw(tier):
    k, shape = Kit(tier, "power"), SHAPE[tier]
    s, high = k.chassis(shape), len(shape)
    h = 128 * high - 60
    for column in range(len(shape[0])):
        x, y = 48 + 128 * column, 64 * high - 16
        s += k.bay(x - 34, y - h / 2, 68, h)
        cap = max(7, (h - 10) * .13) if h - 10 < 150 else 22
        straps = [128 * i + 112 for i in range(high - 1)]
        gap = 26 if tier < 4 else 17
        spans = [(y - 18, y + 5)] if tier == 1 else list(zip([y - h / 2 + 11 + cap] + [t + gap for t in straps], [t - gap for t in straps] + [y + h / 2 - 5 - cap]))
        s += "".join(k.cell(x + d, y, 27, h - 10, "power", spans) for d in (-14, 14))
        for t in straps:
            s += rect(x - 42, t - 11, 84, 22, 6, k.K2, OUT * .85) + rect(x - 34, t - 7, 40, 3.4, 1.6, k.K3, 0) + (k.sign("energy", x, t, 23) if tier < 4 else "")
    return s + (k.sign("energy", 48, 72, 19) + k.patch(16, 82, 24, 16, 16) if tier == 1 else k.sign("energy", 112, 112, 32) if tier == 4 else "")
