"""A heavy laser turret seen from above. A massive red armored casing with a thick metal edge stands in the ship. One gun
points up: a thick red jacket with metal bands, a metal barrel and a sharp ruby tip; only the barrel sticks out in space. It comes out of
a red armored turret, narrow at the front, with the round laser sign: a red beam on cream. The other tiles hold radiators: thick metal cooling fins in a dark bay.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, barrels, bands and bolts in the metal of the tier.
T1: A short and thin gun, one radiator on the left, a repair plate.
T2: A thicker gun between two radiators.
T3: A very thick gun, one tile longer, between two radiators.
T4: Two open obsidian blades close to a point around one long solid ruby; a red drum with metal ribs next to it."""
from kit.shapes import *

# B: turret, G: gun, F: radiator, D: drum
SHAPE = {
    1: [".O", "FB"],
    2: [".O.", "FBF"],
    3: [".O.", ".G.", "FBF"],
    4: [".O.", "DG.", "FBF"],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F"))
    s += "".join(k.drum(x, y, 56, h, 2, turn) for x, y, h, turn in runs(shape, "D"))
    x, y = middle(shape, "B")
    s += k.blades(x, 3, y - 30, 84) if tier == 4 else k.gun(x, {1: 48, 2: 26, 3: 3}[tier], y - 14, {1: 34, 2: 46, 3: 62}[tier], {1: 1, 2: 1, 3: 3}[tier])
    s += k.hull(x, y + 2, 84, 76) + k.sign("laser", x, y + 8, 24)
    return s + (k.patch(x + 30, y + 32, 30, 20, -14) if tier == 1 else "")
