"""A heavy missile mortar seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. A wide
red launch tube with metal bands points up; only its end sticks out in space:
seen from above, the cylinder is a plain rectangle, closed by a flat metal collar, with a warning strip behind it. No mouth and no hole. The tube comes out of a red armored breech with the round missile sign, red on cream. Around the foot of the tube, a thick metal recoil sleeve. Next to it, a large recoil spring in the metal of the tier, held between two
red armored blocks. No missile is visible: they wait in the storages.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, collar, bands, spring and bolts in the metal of the tier.
Separate part: the recoil sleeve, which jumps back when it fires.
T1: A short tube, a short spring, a repair plate.
T2: A wider tube, a longer spring.
T3: A very wide tube, a very long spring.
T4: A colossal tube, a huge pale starlight spring, a radiator with metal fins. Stars inlaid on the tube."""
from kit.shapes import *

# B: breech, G: tube, S: spring, F: radiator
SHAPES = {
    "v3":  ("O./BS", "O./BS/.S", "O./GS/BS",    "O../GSF/BS."),
    "v5":  (".O/SB", "..O/SSB",  "..O/SSB/F..", "..O/SSB/FF."),
    "v9":  ("O/B/S", "O./B./SS", "O../G../BSS", "O../G.F/BSS"),
    "v12": (".O/SB", ".O/SB/S.", "..O/.SB/FS.", "..O/.SG/FSB"),
    "v15": ("O./BS", ".O./SBS",  ".O./FBS/..S", ".O./FGS/.BS"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F"))
    s += "".join(group(k.spring(0, 0, h + 4, 42 + tier * 4), x, y, turn) for x, y, h, turn in runs(shape, "S"))
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 46, 2: 28, 3: 12, 4: 3}[tier], y - 14, {1: 48, 2: 60, 3: 74, 4: 82}[tier], {1: 1, 2: 1, 3: 3, 4: 2}[tier], y - 54)
    s += k.hull(x, y + 2, 82, 74) + k.sign("missile", x, y + 8, 23)
    if tier == 4:
        s += k.constellation([(x - 16, 64), (x + 10, 78), (x - 8, 100), (x + 14, 122)], 8)
    return s + (k.repair(shape) if tier == 1 else "")
