"""A twin engine seen from above. A massive orange armored casing with a metal edge stands in the ship, bent to follow the stern. At the
back, a metal pump with two round orange glasses feeds two metal nozzles side by side: they are the only parts in space. Next to it, a large metal turbine and lying
orange fuel drums with metal ribs. Separate part: the flame, ending in a point, behind each nozzle. It gains one tile per tier, and its nozzles get larger.
Painted orange, with edges, turbine, ribs and nozzles in the metal of the tier.
T1: A turbine on the left, two small nozzles, a repair plate.
T2: A fuel drum in front of the pump.
T3: A fuel drum two tiles long across the front, larger nozzles.
T4: A fuel drum three tiles long, captured stars in the glasses, huge nozzles with white and blue flames."""
from kit.shapes import *

# A: pump, T: turbine, D: fuel drum, O: exhaust
SHAPE = {
    1: ["TA", ".O"],
    2: [".D", "TA", ".O"],
    3: ["DD", "TA", ".O"],
    4: ["DDD", ".TA", "..O"],
}


def draw(tier):
    k, shape = Kit(tier, "thruster"), SHAPE[tier]
    x, y = middle(shape, "A")
    s = "".join(k.exhaust(x + side * 23, y + 34, 27, {1: 28, 2: 32, 3: 35, 4: 37}[tier], {1: 70, 2: 86, 3: 104, 4: 122}[tier], {1: 50, 2: 66, 3: 82, 4: 94}[tier]) for side in (-1, 1))
    s += k.chassis(shape) + "".join(k.turbine(a, b, 33, FAMILY["thruster"][0]) for a, b in spots(shape, "T"))
    s += "".join(k.drum(a, b, 60, h, {1: 0, 2: 2, 3: 3, 4: 4}[tier], turn or 90) for a, b, h, turn in runs(shape, "D"))
    s += k.block(x - 40, y - 36, 80, 56, 12, False) + "".join(k.bottled_star(x + side * 19, y - 8, 11 + tier * .6, "thruster", 4) for side in (-1, 1)) + k.hazard(x - 30, y + 29, 60, 8)
    return s + (k.patch(x - 64, y - 28, 28, 18, 14) if tier == 1 else "")
