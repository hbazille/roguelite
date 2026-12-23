"""A heavy missile mortar seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. A wide
red launch tube with metal bands points up; only its mouth sticks out in space. The top of the tube is cut away at the front, in a metal lip shaped like an arch: one
looks down into a big black bore. The tube comes out of a red armored breech with a solid metal cap. On its right, a large recoil spring in the metal of the tier, held between two
red armored blocks. No missile is visible: they wait in the storages.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, lip, bands, spring and bolts in the metal of the tier.
T1: A short tube with a narrow bore, a short spring, a repair plate.
T2: A wider tube, a spring two tiles long.
T3: A very wide tube, one tile longer, and a very long spring.
T4: A colossal tube with the widest bore, a huge pale starlight spring, a radiator with metal fins. Stars inlaid on the tube and on the cap."""
from kit.shapes import *

# B: breech, G: tube, S: spring, F: radiator
SHAPE = {
    1: ["O.", "BS"],
    2: ["O.", "BS", ".S"],
    3: ["O.", "GS", "BS"],
    4: ["O..", "GSF", "BS."],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F"))
    s += "".join(k.spring(x, y, h + 4, 42 + tier * 4) for x, y, h, _ in runs(shape, "S"))
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 46, 2: 28, 3: 12, 4: 3}[tier], y - 14, {1: 48, 2: 60, 3: 74, 4: 86}[tier], {1: 1, 2: 1, 3: 3, 4: 2}[tier])
    s += k.hull(x, y + 2, 82, 74) + k.hub(x, y + 6, 18 + tier)
    if tier == 4:
        s += k.constellation([(x - 16, 116), (x + 10, 130), (x - 8, 160), (x + 14, 184)], 8)
    return s + (k.patch(x + 30, y + 30, 30, 20, -12) if tier == 1 else "")
