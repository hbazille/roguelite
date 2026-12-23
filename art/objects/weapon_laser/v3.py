"""A twin laser turret seen from above. A massive red armored casing with a thick metal edge stands in the ship. Two guns
side by side point up, in every tier: thick red jackets with metal bands, metal barrels and sharp ruby tips; only the barrels stick out in
space. They are fixed on a red armored block with the round laser sign: a red beam on cream. Next to them, cooling turbines; behind them, a bolted ring around a solid metal cap.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, barrels, turbines and bolts in the metal of the tier.
T1: Two short and thin guns, one turbine with five blades, a repair plate.
T2: Two thicker guns, a turbine with seven blades, the bolted ring behind.
T3: Two very thick guns between two turbines with nine blades, the ring behind.
T4: Two pairs of obsidian blades, each around one long solid ruby, two turbines, the ring and a radiator. A star inlaid on each cap."""
from kit.shapes import *

# B: guns, T: turbine, C: ring, F: radiator
SHAPE = {
    1: [".O", "TB"],
    2: [".O", "TB", ".C"],
    3: [".O.", "TBT", ".C."],
    4: [".O.", "TBT", ".CF"],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F")) + "".join(k.turbine(x, y) for x, y in spots(shape, "T"))
    s += "".join(k.ring(x, y, 36, 12, 2 + tier * .3) + k.hub(x, y, 23) for x, y in spots(shape, "C"))
    x, y = middle(shape, "B")
    w = {1: 26, 2: 32, 3: 40, 4: 44}[tier]
    for side in (-1, 1):
        at = x + side * (w / 2 + 2)
        s += k.blades(at, 3, y + 14, w) if tier == 4 else k.gun(at, {1: 48, 2: 26, 3: 3}[tier], y + 14, w, 1)
    s += k.block(x - 42, y + 6, 84, 34, 9, False) + k.bolts([(x - 32, y + 23), (x + 32, y + 23)], 4.4) + k.sign("laser", x, y + 20, 22)
    return s + (k.patch(x - 64, y + 32, 30, 18, -12) if tier == 1 else "")
