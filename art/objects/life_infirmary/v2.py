"""An operating theatre seen from above, in one heavy pink casing with a thick metal edge. An operating table
with a white pillow and a pink sheet, more than one tile long. At its foot, a round turret carries two jointed metal surgeon arms that end in pincers; on it, the round health sign: a pink heart with a white cross. Around it,
a screen with the line of a heartbeat and dark bays with bottles of glowing pink serum. It always runs: it heals the crew on its effect tiles. Nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, table frame, arms and caps in the metal of the tier.
Separate parts, moving as long as it is running: the two arms, which swing around the turret, and the line of the heartbeat.
T1: The table and its arms, a repair plate.
T2: A screen more.
T3: A bay of serum more.
T4: Two bays with round glasses of starlight, a star on the sheet."""
from kit.shapes import *

# L: table and arms, M: screen, S: serum
SHAPES = {
    "v2":  ("L/L", "L/L/M", "L./L./MS", "LS/L./MS"),
    "v5":  ("L/L", ".L/ML", ".LS/ML.",  "SLS/ML."),
    "v8":  ("L/L", "ML/.L", "SML/..L",  "S../SML/..L"),
    "v11": ("L/L", "LM/L.", "SLM/.L.",  ".S./SLM/.L."),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    s = k.chassis(shape) + "".join(k.monitor(x - 36, y - 28, 72, 56, 1 if tier < 3 else 2) for x, y in spots(shape, "M")) + "".join(k.serum(x, y) for x, y in spots(shape, "S"))
    x, y = middle(shape, "L")
    s += k.bed(x, y - 36, 60, 128)
    for side in (-1, 1):
        a, b, c, foot = x + side * 21, x + side * 27, y + 16, y + 76
        claw = f"M{a-6} {c}L{a-5} {c+12}H{a+5}L{a+6} {c}"
        arm = k.pipe(f"M{x} {foot-2}L{b} {foot-20}L{a} {c+14}", 8, k.trim) + k.bolt(b, foot - 20, 6) + path(claw, w=6.4) + path(claw, w=3.2, stroke=k.K3)
        s += separate("claw", x, foot, 80, 136, group(arm, -x, -foot), phase=0 if side < 0 else .5)
    s += cover(x, y + 76, 60, 60, k.sign("health", 0, 0, 27))
    return s + (cover(x + 32, y + 96, 34, 30, k.patch(0, 0, 26, 16, -30)) if tier == 1 else "")
