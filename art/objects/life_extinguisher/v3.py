"""A foam pump seen from above, to follow a wall, in one heavy pink casing with a thick metal edge. A large metal turbine pumps; a water turret with metal arms and nozzles over blue drops of water
stands next to it; at the corner, a fire hose rolled on a metal reel, then a long bay with red pressure bottles. Between the turbine and the turret, the round fire sign: an orange flame on dark red. It always runs: it puts out the fires on its effect tiles. Nothing fills or empties. It gains one tile per tier.
Painted pink, with edges, reel, arms and necks in the metal of the tier.
T1: The turbine and the turret, a repair plate.
T2: The hose reel more, in a line.
T3: A bay of bottles more, after the corner.
T4: Two bays of bottles with a star on their label; the drops are starlight."""
from kit.shapes import *

# T: turbine, S: water turret, H: hose reel, B: bottles
SHAPE = {
    1: ["T", "S"],
    2: ["T", "S", "H"],
    3: ["T.", "S.", "HB"],
    4: ["T..", "S..", "HBB"],
}


def draw(tier):
    k, shape = Kit(tier, "life"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.turbine(x, y, 36) for x, y in spots(shape, "T")) + "".join(k.sprinkler(x, y) for x, y in spots(shape, "S"))
    s += "".join(k.hose(x, y) for x, y in spots(shape, "H")) + "".join(k.bottles(x, y, 70) for x, y in spots(shape, "B"))
    s += k.sign("fire", 48, 112, 25)
    return s + (k.patch(80, 82, 26, 16, -14) if tier == 1 else "")
