"""A water cannon seen from above, in one heavy pink casing with a thick metal edge. A round water turret: metal arms with nozzles around a cap, over blue drops of water.
Around it, big pink water tanks with metal ribs, the first one with the round fire sign, an orange flame on dark red, the other with a red hand wheel, a fire hose rolled on a metal reel, and a bay with red pressure bottles. It always runs: it puts out the fires on its effect tiles. Nothing fills or empties. It gains one tile per tier.
Painted pink, with edges, reel, arms and necks in the metal of the tier.
Separate parts, when it puts out a fire: the arms of the sprinkler turn, the nozzle of the hose goes round its reel.
T1: The turret and one tank, a repair plate.
T2: Two tanks.
T3: A hose reel more.
T4: A bay of bottles more; the drops are starlight, stars inlaid on the second tank."""
from kit.shapes import *

# S: water turret, D: tank, H: hose reel, B: bottles
SHAPES = {
    "v2":  ("DS",  "DSD",   ".H./DSD",  ".H./DSD/.B."),
    "v5":  ("SD",  "SD/D.", "HSD/.D.",  "HSD/DB."),
    "v8":  ("S/D", "DS/.D", "HS./.DD",  "HS./.DD/..B"),
    "v11": ("D/S", "D/S/D", "HS/.D/.D", "HS./.D./.DB"),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.bottles(x, y, 70) for x, y in spots(shape, "B")) + "".join(k.hose(x, y) for x, y in spots(shape, "H"))
    for i, (x, y) in enumerate(spots(shape, "D")):
        s += k.drum(x, y, 62, 80, 2, 90) + (k.sign("fire", x, y, 26) if i == 0 else k.constellation([(x - 16, y + 6), (x, y - 8), (x + 16, y + 4)], 7) if tier == 4 else k.valve(x, y, 14))
    return s + k.sprinkler(*middle(shape, "S"), 39) + (k.repair(shape) if tier == 1 else "")
