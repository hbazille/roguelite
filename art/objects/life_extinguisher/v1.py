"""A fire station seen from above, in one heavy pink casing with a thick metal edge. In a long dark bay, red pressure bottles with metal necks stand side by side; next to
them, a fire hose rolled on a metal reel, and a water turret: metal arms with nozzles over blue drops of water. Between them, the round fire sign: an orange flame on dark red. It always runs: it puts out the fires on its effect tiles. Nothing fills or empties. It gains one tile per tier.
Painted pink, with edges, reel, arms and necks in the metal of the tier.
T1: Two short bottles and the reel, a repair plate.
T2: Bottles two tiles long.
T3: A water turret more.
T4: Bottles three tiles long with a star on their label; the drops are starlight."""
from kit.shapes import *

# B: bottles, H: hose reel, S: water turret
SHAPE = {
    1: ["BH"],
    2: ["BH", "B."],
    3: ["BH", "BS"],
    4: ["BH", "BS", "B."],
}


def draw(tier):
    k, shape = Kit(tier, "life"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.bottles(x, y, h) for x, y, h, _ in runs(shape, "B"))
    s += "".join(k.hose(x, y) for x, y in spots(shape, "H")) + "".join(k.sprinkler(x, y) for x, y in spots(shape, "S"))
    s += k.sign("fire", 112, 48, 25)
    return s + (k.patch(80, 82, 26, 16, -10) if tier == 1 else "")
