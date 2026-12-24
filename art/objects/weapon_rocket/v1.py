"""A giant missile launcher seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. One huge
red launch tube with metal bands lies on it and points up; only its end sticks out in space:
seen from above, the cylinder is a plain rectangle, closed by a flat metal collar, with a warning strip behind it. No mouth and no hole. Around it, big lying recoil dampers: red drums with metal ribs. Around the foot of the tube, a thick metal recoil sleeve. Behind it, the round missile sign, red on cream, between bolts. A hydraulic ram, a wide plate on a thick cylinder, pushes the next missile. No missile is visible: they wait in the storage.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, collar, bands, ribs and bolts in the metal of the tier.
Separate parts: the plate of the ram slides as long as it is running; the recoil sleeve jumps back only when it fires.
T1: A short tube, one damper, a repair plate.
T2: A wider tube, two dampers.
T3: A very wide tube, more dampers or a ram.
T4: A colossal tube, two dampers and a ram. Stars inlaid on the dampers and on the tube."""
from kit.shapes import *

# B: foot of the tube, G: tube, D: damper, E: ram
SHAPES = {
    "v1":  (".O/DB", ".O./DBD",  ".O./DGD/.B.", ".O./DGD/EB."),
    "v4":  ("O./BD", "O../BDD",  "O../BED/.D.", "O../BED/.DD"),
    "v6":  (".O/DB", ".O/DB/D.", ".O./EBD/D..", ".O./EBD/D.D"),
    "v10": ("O/B/D", ".O/DB/.D", ".O/DG/DB",    "..O/EDG/.DB"),
    "v13": ("O/B/D", ".O/.B/DD", "..O/..G/DDB", "..O/E.G/DDB"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.ram(x, y) for x, y in spots(shape, "E"))
    for x, y in spots(shape, "D"):
        s += k.drum(x, y, 58, 76, 2, 90) + (k.constellation([(x - 18, y + 6), (x, y - 8), (x + 18, y + 4)], 6) if tier == 4 else "")
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 46, 2: 26, 3: 10, 4: 3}[tier], y - (24 if spots(shape, "G") else 4), {1: 50, 2: 62, 3: 76, 4: 82}[tier], {1: 1, 2: 1, 3: 3, 4: 2}[tier], y - (44 if spots(shape, "G") else 24))
    s += k.sign("missile", x, y + 16, 24) + k.bolts([(x - 33, y + 30), (x + 33, y + 30)], 3.6)
    if tier == 4:
        s += k.constellation([(x - 20, y * .44), (x + 6, y * .5), (x - 10, y * .58), (x + 22, y * .64)], 8)
    return s + (k.repair(shape) if tier == 1 else "")
