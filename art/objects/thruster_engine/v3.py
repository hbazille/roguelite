"""A group of jet engines in two steps, seen from above. A massive orange armored casing with a metal edge stands in the ship. One engine per tile: a big orange
cylinder with metal ribs, lying toward the back. In front, a large metal turbine takes in the air. Only the nozzles stick out in space, at the back: square
metal nozzles made of three steering flaps with pointed ends, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, long and ending in a point.
Painted orange, with edges, ribs, turbine and nozzles in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles on two steps.
T3: Three nozzles, two in front and one further back.
T4: Four nozzles, two on each step, stars inlaid on the cylinders, white and blue flames."""
from kit.shapes import *

# A: engine, T: turbine, O: nozzle
SHAPE = {
    1: ["T", "A", "O"],
    2: ["AT", "OA", ".O"],
    3: ["AAT", "OOA", "..O"],
    4: ["AAT.", "OOAA", "..OO"],
}


def draw(tier):
    k, shape = Kit(tier, "thruster"), SHAPE[tier]
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 48, 54 + tier * 3, 74 + tier * 8, 66 + tier * 13, "flat") for x, y in engines) + k.chassis(shape)
    s += "".join(k.turbine(x, y, 36, FAMILY["thruster"][0]) for x, y in spots(shape, "T"))
    for x, y in engines:
        s += k.drum(x, y, 62, 80, 2) + (k.constellation([(x - 8, y - 14), (x + 9, y - 2), (x - 6, y + 13)], 6) if tier == 4 else "")
    return s + (k.patch(76, 142, 28, 18, 10) if tier == 1 else "")
