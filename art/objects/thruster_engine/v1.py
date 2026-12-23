"""One big engine seen from above. A massive orange armored casing with a metal edge stands in the ship. In its middle, at the back, a round
orange glass; next to it, large metal turbines. Only the exhaust sticks out in space, at the back: one very
large metal nozzle, wider at its mouth. Separate part: the flame, long and ending in a point. It gains one tile per tier, and its exhaust gets larger.
Painted orange, with edges, turbines and exhaust in the metal of the tier.
T1: One turbine in front of the glass, a small exhaust, a repair plate.
T2: A turbine on each side.
T3: Three turbines around the glass, a large exhaust.
T4: Two turbines and two fuel drums with metal ribs, a captured star in the glass, a huge exhaust with a white and blue flame."""
from kit.shapes import *

# A: heart, T: turbine, D: fuel drum, O: exhaust
SHAPE = {
    1: ["T", "A", "O"],
    2: ["TAT", ".O."],
    3: [".T.", "TAT", ".O."],
    4: ["D.D", "TAT", ".O."],
}


def draw(tier):
    k, shape = Kit(tier, "thruster"), SHAPE[tier]
    x, y = middle(shape, "A")
    s = k.exhaust(x, y + 34, 52, {1: 60, 2: 72, 3: 84, 4: 92}[tier], {1: 74, 2: 90, 3: 108, 4: 124}[tier], {1: 70, 2: 92, 3: 112, 4: 124}[tier])
    s += k.chassis(shape) + "".join(k.turbine(a, b, 33, FAMILY["thruster"][0]) for a, b in spots(shape, "T"))
    s += "".join(k.drum(a, b, 58, h, 2) for a, b, h, _ in runs(shape, "D"))
    s += k.bottled_star(x, y - 4, 23 + tier, "thruster", 7) + k.hazard(x - 30, y + 29, 60, 8)
    return s + (k.patch(x + 28, y - 34, 30, 18, 10) if tier == 1 else "")
