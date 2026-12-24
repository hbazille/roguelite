"""A foam pump seen from above, in one heavy pink casing with a thick metal edge. A pump pushes the foam: two fat pink cylinders whose pistons go up and down in turn; a water turret with metal arms and nozzles over blue drops of water
stands next to it; then a fire hose rolled on a metal reel, and bays with red pressure bottles. Between the pump and the turret, the round fire sign: an orange flame on dark red. It always runs: it puts out the fires on its effect tiles. Nothing fills or empties. It gains one tile per tier.
Painted pink, with edges, reel, arms and necks in the metal of the tier.
Separate parts: the pistons of the pump slide as long as it is running; only when it puts out a fire, the arms of the sprinkler turn and the nozzle of the hose goes round its reel.
T1: The pump and the turret, a repair plate.
T2: The hose reel more.
T3: A bay of bottles more.
T4: Two bays of bottles with a star on their label; the drops are starlight."""
from kit.shapes import *

# T: pump, S: water turret, H: hose reel, B: bottles
SHAPES = {
    "v3":  ("T/S", "T/S/H", "T./S./HB", "T../S../HBB"),
    "v6":  ("S/T", "S/T/H", "TS/.H/.B", "TSH/.B./.B."),
    "v9":  ("ST",  "STH",   "T../SHB",  "T../SHB/..B"),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.pump(x, y) for x, y in spots(shape, "T")) + "".join(k.sprinkler(x, y) for x, y in spots(shape, "S"))
    s += "".join(k.hose(x, y) for x, y in spots(shape, "H")) + "".join(k.bottles(x, y, 70) for x, y in spots(shape, "B"))
    s += k.sign("fire", *between(shape, "T", "S"), 25)
    return s + (k.repair(shape) if tier == 1 else "")
