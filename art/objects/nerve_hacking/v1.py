"""A mechanical mainframe computer seen from above, in one heavy metal casing with a thick violet edge. One machine per tile: spinning tape reels,
a big violet lens, a telephone switchboard with plugged cables, a typewriter keyboard with a strip of printed paper. The round hacking sign: a white open padlock on violet.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts: the light of the lens pulses when it is running; the reels turn only when hacking.
T1: Reels and a keyboard, a repair plate.
T2: A lens more.
T3: A switchboard with three cables more.
T4: Four reels that are turning star discs, the switchboard is a constellation linked by light."""
from kit.shapes import *

# T: tape reels, L: lens, P: switchboard, K: keyboard
SHAPES = {
    "v1":  ("T/K", "T./LK", "T./P./LK", "TT/P./LK"),
    "v4":  ("KT",  "KTL",   "T../KPL",  "T../TPL/.K."),
    "v6":  ("TK",  "TKL",   "TPL/..K",  "T../TPL/..K"),
    "v8":  ("K/T", "TK/.L", "TK/.P/.L", "TT./.P./.LK"),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    s = k.chassis(shape) + "".join(k.reels(x, y) for x, y in spots(shape, "T")) + "".join(k.switchboard(x, y) for x, y in spots(shape, "P"))
    s += "".join(k.typewriter(x, y) for x, y in spots(shape, "K")) + "".join(k.ring(x, y, 40, 12, 2.6) + k.bottled_star(x, y, 23, "nerve", 4, "lens") for x, y in spots(shape, "L"))
    s += k.sign("hacking", *joints(shape)[0][:2], 20)
    return s + (k.repair(shape) if tier == 1 else "")
