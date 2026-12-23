"""A long-range missile launcher seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. One very
long red launch tube with metal bands lies on two tiles and points up; only its mouth sticks out in space. The top of the tube is cut away at the front, in a metal lip
shaped like an arch: one looks down into a big black bore. The tube comes out of an armored breech with a solid metal cap. Next to the breech, large
metal gears aim the tube. No missile is visible: they wait in the storages.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, lip, bands, gears and bolts in the metal of the tier.
T1: A long and narrow tube alone, two bands, a repair plate.
T2: A wider tube, three bands, one gear.
T3: A very wide tube, four bands, a gear on each side.
T4: A colossal tube with the widest bore, two gears and a recoil damper, a drum with ribs. A star inlaid on each cap, and stars on the tube."""
from kit.shapes import *

# B: breech, G: tube, E: gear, D: damper
SHAPE = {
    1: ["O", "G", "B"],
    2: ["O.", "G.", "BE"],
    3: [".O.", ".G.", "EBE"],
    4: [".O.", "DG.", "EBE"],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.cog(x, y) for x, y in spots(shape, "E"))
    s += "".join(k.drum(x, y, 58, h, 2, turn) for x, y, h, turn in runs(shape, "D"))
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 50, 2: 32, 3: 14, 4: 3}[tier], y - 20, {1: 46, 2: 58, 3: 72, 4: 84}[tier], {1: 2, 2: 3, 3: 4, 4: 3}[tier])
    s += k.hull(x, y, 86, 78) + k.hub(x, y + 4, 18 + tier)
    if tier == 4:
        s += k.constellation([(x - 18, 104), (x + 10, 116), (x - 12, 152), (x + 16, 168), (x - 8, 208)], 8)
    return s + (k.patch(x + 6, 172, 32, 24, 8) if tier == 1 else "")
