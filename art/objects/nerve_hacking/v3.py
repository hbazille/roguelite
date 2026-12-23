"""A hacking station seen from above, in one heavy metal casing with a thick violet edge. A long console: a big
violet lens in the middle, tape reels on the left, a telephone switchboard with plugged cables on the right. In front of the lens, a typewriter keyboard and a strip of printed paper.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: The reels and the lens, a repair plate.
T2: A switchboard with two cables more.
T3: The keyboard more.
T4: A desk with gauges and red levers more; star discs instead of reels, the switchboard is a constellation of light."""
from kit.shapes import *

# T: tape reels, L: lens, P: switchboard, K: keyboard, C: gauges and levers
SHAPE = {
    1: ["TL"],
    2: ["TLP"],
    3: ["TLP", ".K."],
    4: ["TLP", ".K.", ".C."],
}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.reels(x, y) for x, y in spots(shape, "T")) + "".join(k.switchboard(x, y) for x, y in spots(shape, "P"))
    s += "".join(k.typewriter(x, y) for x, y in spots(shape, "K")) + "".join(k.dials(x, y) for x, y in spots(shape, "C"))
    x, y = middle(shape, "L")
    s += k.ring(x, y, 42, 12, 2.6) + k.bottled_star(x, y, 26, "nerve", 5)
    return s + (k.patch(112, 80, 30, 18, -10) if tier == 1 else "")
