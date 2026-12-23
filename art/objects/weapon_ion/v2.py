"""A long ion lance seen from above. A massive red armored casing with a thick metal edge stands in the ship. A very long and
thick corkscrew coil in the metal of the tier lies on two tiles, wide at the bottom and narrow at the top, and ends in a sharp cyan crystal between two
metal prongs: only this end sticks out in space. At its foot, a bolted ring around a solid metal cap with a thin cyan ring, and next to it a
large turbine that cools it. It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill. Separate part: the sparks of the tip, when it fires.
Painted red, with edges, bolts, turbine and coils in the metal of the tier.
T1: A long and thin coil alone, a repair plate.
T2: A thicker coil, a turbine with seven blades.
T3: A very thick coil with two collars, a turbine with nine blades and a dynamo, a red drum with metal ribs.
T4: Two obsidian rails close to a point around one very long solid cyan crystal; a turbine, a dynamo and a radiator. A star inlaid on each cap."""
from kit.shapes import *

# B: ring, G: coil, T: turbine, D: dynamo, F: radiator
SHAPES = {
    "v2":  ("O/G/B", "O./G./BT", "O./GD/BT",    "O../GD./BTF"),
    "v5":  ("O/G/B", "O./GT/B.", "O../GTD/B..", "O../GTF/BD."),
    "v8":  ("O/G/B", ".O/TG/.B", "..O/TDG/..B", "..O/TFG/.DB"),
    "v11": ("O/G/B", ".O/.G/TB", "..O/..G/TDB", "..O/T.G/FDB"),
    "v14": ("O/G/B", "O./GT/B.", ".O./TGD/.B.", ".O./TGF/.BD"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F")) + "".join(k.turbine(x, y) for x, y in spots(shape, "T"))
    s += "".join(k.drum(x, y, 60, h, 2, turn) for x, y, h, turn in runs(shape, "D"))
    x, y = middle(shape, "B")
    if tier < 4:
        b = {1: 36, 2: 50, 3: 68}[tier]
        s += k.tesla(x, {1: 54, 2: 28, 3: 5}[tier], y - 34, b, {1: 9, 2: 11, 3: 11}[tier])
        for t in (120, 190) if tier == 3 else ():
            w = b * (.4 + .6 * (t - 45) / 221) + 8
            s += rect(x - w / 2, t, w, 13, 5, k.K2, OUT * .8) + rect(x + 5 - w / 2, t + 3, w * .45, 3, 1, k.K3, 0)
    else:
        s += crystal(x, 24, y - 36, 40, "shield")
        for side in (-1, 1):
            d = f"M{x+side*31} {y-40}L{x+side*27} 130Q{x+side*22} 60 {x+side*5} 14"
            s += path(d, w=18) + path(d, w=12.6, stroke=k.K2) + path(d, w=6, stroke=k.M2) + path(d, w=2, stroke=k.M3)
    s += k.ring(x, y, 36 + tier, 12, 2 + tier * .3) + k.hub(x, y, 23 + tier, FAMILY["shield"][1])
    return s + (k.patch(x + 28, y + 28, 30, 20, -20) if tier == 1 else "")
