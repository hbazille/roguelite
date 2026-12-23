"""A stepped group of engines, seen from above. A massive orange armored casing with a metal edge stands in the ship, cut in steps at the back, so that the nozzles are
not in line. One engine per step: a square orange block with metal cooling fins and a small round orange glass. In front, a large metal turbine. Only the nozzles stick out in space, at the back: large
metal exhausts, wider at the mouth, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, ending in a point.
Painted orange, with edges, turbine, fins and nozzles in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles on two steps.
T3: Three nozzles, the middle one further back.
T4: Four nozzles, one further back, captured stars in the glasses, white and blue flames."""
from kit.shapes import *

# A: engine, T: turbine, O: nozzle
SHAPE = {
    1: ["TA", ".O"],
    2: ["TA", "AO", "O."],
    3: ["ATA", "OAO", ".O."],
    4: ["ATAA", "OAOO", ".O.."],
}


def draw(tier):
    k, shape = Kit(tier, "thruster"), SHAPE[tier]
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 50, 62 + tier * 4, 74 + tier * 8, 66 + tier * 13) for x, y in engines) + k.chassis(shape)
    s += "".join(k.turbine(x, y, 35, FAMILY["thruster"][0]) for x, y in spots(shape, "T"))
    for x, y in engines:
        s += k.block(x - 36, y - 36, 72, 66, 10, False) + k.fins(x - 29, y - 29, 16, 52, 5) + k.fins(x + 13, y - 29, 16, 52, 5) + k.bottled_star(x, y - 3, 12 + tier, "thruster", 4)
    return s + (k.patch(112, 78, 28, 18, 14) if tier == 1 else "")
