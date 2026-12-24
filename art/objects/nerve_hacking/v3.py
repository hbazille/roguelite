"""A hacking station seen from above, in one heavy metal casing with a thick violet edge. A console: a big
violet lens, tape reels, a telephone switchboard with plugged cables, a typewriter keyboard and a strip of printed paper. The round hacking sign: a white open padlock on violet.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts: the light of the lens pulses when it is running; the reels turn only when hacking.
T1: The reels and the lens, a repair plate.
T2: A switchboard with two cables more.
T3: The keyboard more.
T4: A desk with gauges and red levers more; star discs instead of reels, the switchboard is a constellation of light."""
from kit.shapes import *

# T: tape reels, L: lens, P: switchboard, K: keyboard, C: gauges and levers
SHAPES = {
    "v3":  ("TL",  "TLP",   "TLP/.K.",  "TLP/.K./.C."),
    "v5":  ("LT",  "P./LT", "TP./.LK",  "TP./.LK/..C"),
    "v7":  ("L/T", "P/L/T", "P./LK/T.", "TP./.LK/.C."),
    "v9":  ("T/L", ".T/PL", ".T./PLK",  ".T./PLK/.C."),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    s = k.chassis(shape) + "".join(k.reels(x, y) for x, y in spots(shape, "T")) + "".join(k.switchboard(x, y) for x, y in spots(shape, "P"))
    s += "".join(k.typewriter(x, y) for x, y in spots(shape, "K")) + "".join(k.dials(x, y) for x, y in spots(shape, "C"))
    x, y = middle(shape, "L")
    s += k.ring(x, y, 42, 12, 2.6) + k.bottled_star(x, y, 26, "nerve", 5, "lens")
    s += k.sign("hacking", *joints(shape)[0][:2], 20)
    return s + (k.repair(shape) if tier == 1 else "")
