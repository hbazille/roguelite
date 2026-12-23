"""A giant battery seen from above. A heavy green casing with a thick metal edge; in dark bays, very long cells
lie side by side, empty, with metal caps, a terminal at the top and a dark glass. Wide metal straps cross them, with the round energy sign: a yellow lightning.
Separate parts: the glowing green charge of each cell, one piece per tile, which fills the glass from cap to strap; the straps and the sign, above the charges. It gains one tile, and two charges, per tier.
Painted green, with edges, caps, straps and bolts in the metal of the tier.
T1: Two short cells, two charges, the sign over their foot, a repair plate.
T2: Two long cells, or four short ones, four charges.
T3: Six charges.
T4: Eight charges, a large sign; each charge holds a captured star, whole inside its glass."""
from kit.shapes import *

# C: cells
SHAPES = {
    "v2":  ("C", "C/C", "C/C/C", "CC/CC"),
    "v4":  ("C", "C/C", "CC/C.", "C./CC/C."),
    "v6":  ("C", "C/C", "CC/.C", "CC./.CC"),
}


def draw(tier, shape):
    k = Kit(tier, "power")
    s, straps = k.chassis(shape), []
    for column in lines(shape, "C"):
        x, y = column[0][0], (column[0][1] + column[-1][1]) / 2
        h, cross = 128 * len(column) - 60, [b + 64 for _, b in column[:-1]]
        straps += [(x, t) for t in cross]
        s += k.bay(x - 34, y - h / 2, 68, h)
        cap = max(7, (h - 10) * .13) if h - 10 < 150 else 22
        # From cap to strap. The ends are hidden under the straps.
        spans = list(zip([y - h / 2 + 11 + cap] + [t + 7 for t in cross], [t - 7 for t in cross] + [y + h / 2 - 5 - cap]))
        s += "".join(k.cell(x + d, y, 27, h - 10, "power", spans) for d in (-14, 14))
    s += "".join(cover(x, t, 90, 28, rect(-42, -11, 84, 22, 6, k.K2, OUT * .85) + rect(-34, -7, 40, 3.4, 1.6, k.K3, 0)) for x, t in straps)
    if tier == 1:
        return s + cover(48, 72, 46, 46, k.sign("energy", 0, 0, 19)) + k.patch(16, 82, 24, 16, 16)
    x, y = heart(shape)
    # In the middle of four tiles, or on a strap.
    r = 32 if x % 128 == y % 128 == 112 else 24
    return s + cover(x, y, 2 * r + 8, 2 * r + 8, k.sign("energy", 0, 0, r))
