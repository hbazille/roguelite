"""A long-range missile launcher seen from straight above. A massive red armored casing with a thick metal edge stands in the ship. One very
long red launch tube with metal bands lies on two tiles and points up; only its end sticks out in space:
seen from above, the cylinder is a plain rectangle, closed by a flat metal collar, with a warning strip behind it. No mouth and no hole. The tube comes out of an armored breech with the round missile sign, red on cream. Around the foot of the tube, a thick metal recoil sleeve. Next to the breech,
hydraulic rams, a wide plate on a thick cylinder, push the next missile. No missile is visible: they wait in the storage.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, collar, bands, plates and bolts in the metal of the tier.
Separate parts: the plates of the rams slide as long as it is running; the recoil sleeve jumps back only when it fires.
T1: A long and narrow tube alone, two bands, a repair plate.
T2: A wider tube, three bands, one ram.
T3: A very wide tube, four bands, two rams.
T4: A colossal tube, two rams and a recoil damper, a drum with ribs. Stars on the tube."""
from kit.shapes import *

# B: breech, G: tube, E: ram, D: damper
SHAPES = {
    "v2":  ("O/G/B", "O./G./BE", ".O./.G./EBE", ".O./DG./EBE"),
    "v7":  ("O/G/B", "O./G./BE", "O../G../BEE", "O../GE./BED"),
    "v8":  ("O/G/B", "O./GE/B.", "O../GEE/B..", "O../GEE/B.D"),
    "v11": ("O/G/B", ".O/EG/.B", "..O/EEG/..B", "..O/EEG/D.B"),
    "v14": ("O/G/B", ".O/.G/EB", ".O./.GE/EB.", ".O./.GE/EBD"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.ram(x, y) for x, y in spots(shape, "E"))
    s += "".join(k.drum(x, y, 58, h, 2, turn) for x, y, h, turn in runs(shape, "D"))
    x, y = middle(shape, "B")
    s += k.launcher(x, {1: 50, 2: 32, 3: 14, 4: 3}[tier], y - 20, {1: 46, 2: 58, 3: 72, 4: 82}[tier], {1: 2, 2: 3, 3: 4, 4: 3}[tier], y - 58)
    s += k.hull(x, y, 86, 78) + k.sign("missile", x, y + 6, 24)
    if tier == 4:
        s += k.constellation([(x - 18, 104), (x + 10, 116), (x - 12, 152), (x + 16, 168), (x - 8, 208)], 8)
    return s + (k.patch(x + 6, 172, 32, 24, 8) if tier == 1 else "")
