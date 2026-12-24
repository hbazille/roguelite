"""A greenhouse seen from above, in one heavy pink casing with a thick metal edge: its plants make the air of the ship.
A very large round glass over green plants in dark soil, on a bolted metal ring. Next to it, long planters full of plants in metal frames, and a ventilation turbine that
blows the air into the ship. Beside the glass, the round oxygen sign: O2 in white on blue. It always runs: nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, glass frames, bolts and turbine in the metal of the tier.
Separate parts: the plants, which always sway, and the blades of the turbine, which turn as long as it is running.
T1: The round glass and one planter, a repair plate.
T2: Two planters.
T3: A turbine more; the plants are in bloom.
T4: Three planters and a turbine; plants of pale starlight, with a captured star in each flower."""
from kit.shapes import *

# G: round glass, P: planter, T: turbine
SHAPES = {
    "v3":  ("PG", "PGP",   "PGP/.T.", ".P./PGP/.T."),
    "v6":  ("GP", "GP/P.", "TGP/.P.", "TGP/.P./.P."),
    "v9":  ("PG", "PPG",   "TPG/..P", "T../PPG/..P"),
}


SOIL = "#3A2420"


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T"))
    for x, y in spots(shape, "P"):
        s += rect(x - 37, y - 34, 74, 68, 9, k.K2, OUT * .85) + rect(x - 32, y - 31, 40, 2.6, 1.2, k.K3, 0) + rect(x - 30, y - 27, 60, 54, 5, SOIL, IN) + path(f"M{x-24} {y-8}H{x+24}M{x-24} {y+8}H{x+24}", w=2.4, stroke="#5C3B30")
        s += k.plants(x, y, [(-14, -11, 18), (15, -9, 17), (-10, 13, 17), (15, 13, 18)])
    x, y = middle(shape, "G")
    s += circle(x, y, 46, k.K2, OUT) + circle(x, y, 43, "none", 2, k.K3) + k.bolts(around(x, y, 41, 8, 22.5), 3) + circle(x, y, 36, SOIL, IN)
    s += k.plants(x, y, [(-15, -11, 19), (15, -11, 19), (0, 16, 20), (0, -2, 16)]) + cover(x - 19, y - 19, 26, 26, path("M-9 9A30 30 0 0 1 9 -9", w=4, stroke="#FFFFFF", extra='opacity=".85"'))
    s += k.sign("oxygen", *between(shape, "G", "P"), 21)
    return s + (k.repair(shape) if tier == 1 else "")
