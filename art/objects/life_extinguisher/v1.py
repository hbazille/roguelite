"""A fire station seen from above, in one heavy pink casing with a thick metal edge. In a long dark bay, red pressure bottles with metal necks stand side by side; next to
them, a fire hose rolled on a metal reel, and a water turret: metal arms with nozzles over blue drops of water. Between them, the round fire sign: an orange flame on dark red. It always runs: it puts out the fires on its effect tiles. Nothing fills or empties. It gains one tile per tier.
Painted pink, with edges, reel, arms and necks in the metal of the tier.
Separate parts, when it puts out a fire: the arms of the sprinkler turn, the nozzle of the hose goes round its reel.
T1: Two short bottles and the reel, a repair plate.
T2: Longer bottles.
T3: A water turret more.
T4: More bottles, with a star on their label; the drops are starlight."""
from kit.shapes import *

# B: bottles, H: hose reel, S: water turret
SHAPES = {
    "v1":  ("BH",  "BH/B.", "BH/BS",    "BH/BS/B."),
    "v4":  ("H/B", "H./BB", "S../HBB",  "S.H/BBB"),
    "v7":  ("B/H", "BB/.H", "S./BB/.H", "S../BBB/.H."),
    "v10": ("HB",  "B./BH", "SB./.BH",  "SB./.BH/.B."),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(group(k.bottles(0, 0, h), x, y, turn) for x, y, h, turn in runs(shape, "B"))
    s += "".join(k.hose(x, y) for x, y in spots(shape, "H")) + "".join(k.sprinkler(x, y) for x, y in spots(shape, "S"))
    s += k.sign("fire", *between(shape, "B", "H"), 25)
    return s + (k.repair(shape) if tier == 1 else "")
