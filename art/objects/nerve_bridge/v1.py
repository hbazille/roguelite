"""The pilot station of the ship, seen from above. A heavy metal desk with a violet edge, with one post per tile: a wooden ship's wheel in the middle, a round
radar screen on the left, a round star chart on the right. Behind the wheel, on the floor, a padded violet leather armchair facing up.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: The wheel and its seat, a repair plate.
T2: A radar more, on the left.
T3: A star chart more, on the right.
T4: A desk with gauges and red levers more, in front; a captured star is the hub of the wheel, a winged throne."""
from kit.shapes import *

# W: wheel, S: seat, R: radar, C: star chart, K: gauges and levers
SHAPE = {
    1: ["W", "S"],
    2: ["RW", ".S"],
    3: ["RWC", ".S."],
    4: [".K.", "RWC", ".S."],
}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    s = k.chassis(shape, "S") + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R")) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C"))
    s += "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    x, y = middle(shape, "S")
    s += k.armchair(x, y + 1, .94 if tier < 4 else .8) + k.wheel(*middle(shape, "W"), 25)
    return s + (k.patch(80, 78, 28, 18, -14) if tier == 1 else "")
