"""A small ward seen from above, on a pink casing with a thick metal edge. Hospital beds, each on its own tile: metal frame, cream
mattress, white pillow, pink blanket with a white cross. Next to them, a screen with the line of a heartbeat, and a dark bay with bottles of
glowing pink serum. Between a bed and the screen, the round health sign: a pink heart with a white cross. It always runs: it heals the crew on its effect tiles. Nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, bed frames, screen frame and caps in the metal of the tier.
Separate part, moving as long as it is running: the line of the heartbeat.
T1: One bed and its screen, a repair plate.
T2: Two beds, one screen.
T3: Two beds, a screen, a bay of serum.
T4: Three beds with a star on the blanket, a screen, round glasses of starlight instead of the bottles."""
from kit.shapes import *

# B: bed, M: screen, S: serum
SHAPES = {
    "v1":  ("B/M", "BB/M.", "BB/MS",    "BB/MS/B."),
    "v4":  ("M/B", "B/M/B", "SB/M./B.", "SMB/B../B.."),
    "v7":  ("MB",  "M./BB", "SM./.BB",  "SM./.BB/..B"),
    "v10": ("M/B", "M/B/B", "SM/.B/.B", "SM./.B./.BB"),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.bed(x, y, 58, 84) for x, y in spots(shape, "B")) + "".join(k.monitor(x - 36, y - 28, 72, 56, 1 if tier < 3 else 2) for x, y in spots(shape, "M"))
    s += "".join(k.serum(x, y) for x, y in spots(shape, "S"))
    s += k.sign("health", *between(shape, "B", "M"), 25)
    return s + (k.repair(shape) if tier == 1 else "")
