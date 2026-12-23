"""A mechanical mainframe computer seen from above, in one heavy metal casing with a thick violet edge. One machine per tile: spinning tape reels,
a big violet lens, a telephone switchboard with plugged cables, a typewriter keyboard with a strip of printed paper.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: Reels and a keyboard, a repair plate.
T2: A lens more, in the angle.
T3: A switchboard with three cables more.
T4: Four reels that are turning star discs, the switchboard is a constellation linked by light."""
from kit.shapes import *

# T: tape reels, L: lens, P: switchboard, K: keyboard
SHAPE = {
    1: ["T", "K"],
    2: ["T.", "LK"],
    3: ["T.", "P.", "LK"],
    4: ["TT", "P.", "LK"],
}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.reels(x, y) for x, y in spots(shape, "T")) + "".join(k.switchboard(x, y) for x, y in spots(shape, "P"))
    s += "".join(k.typewriter(x, y) for x, y in spots(shape, "K")) + "".join(k.ring(x, y, 40, 12, 2.6) + k.bottled_star(x, y, 23, "nerve", 4) for x, y in spots(shape, "L"))
    return s + (k.patch(78, 80, 28, 18, -14) if tier == 1 else "")
