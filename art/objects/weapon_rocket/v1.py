"""A giant missile launcher seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. One huge
red launch tube with metal bands lies on it and points up; only its mouth sticks out in space. The top of the tube is cut away at the front, in a
metal lip shaped like an arch: one looks down into a big black bore. Next to it, big lying recoil dampers: red drums with metal ribs. Behind it, a solid metal cap between bolts. No missile is visible: they wait in the storages.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, lip, bands, ribs and bolts in the metal of the tier.
T1: A short tube with a narrow bore, one damper, a repair plate.
T2: A wider tube between two dampers.
T3: A very wide tube, one tile longer, between two dampers.
T4: A colossal tube, with the widest bore, two dampers and a big gear. Stars inlaid on the dampers and on the tube."""
from kit.shapes import *

# B: foot of the tube, G: tube, D: damper, E: gear
SHAPE = {
    1: [".O", "DB"],
    2: [".O.", "DBD"],
    3: [".O.", "DGD", ".B."],
    4: [".O.", "DGD", "EB."],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.cog(x, y) for x, y in spots(shape, "E"))
    for x, y in spots(shape, "D"):
        s += k.drum(x, y, 58, 76, 2, 90) + (k.constellation([(x - 18, y + 6), (x, y - 8), (x + 18, y + 4)], 6) if tier == 4 else "")
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 46, 2: 26, 3: 10, 4: 3}[tier], y - (4 if tier < 3 else 24), {1: 50, 2: 62, 3: 76, 4: 88}[tier], {1: 1, 2: 1, 3: 3, 4: 2}[tier])
    s += k.hub(x, y + 12, 19 + tier) + k.bolts([(x - 30, y + 28), (x + 30, y + 28)], 3.8)
    if tier == 4:
        s += k.constellation([(x - 20, 134), (x + 6, 146), (x - 10, 170), (x + 22, 184)], 8)
    return s + (k.patch(x + 28, y - 6, 30, 22, 10) if tier == 1 else "")
