"""An operating theatre seen from above, in one heavy pink casing with a thick metal edge. An operating table
with a white pillow and a pink sheet, more than one tile long. At its foot, a round turret carries two jointed metal surgeon arms that end in pincers. Around it,
a screen with the line of a heartbeat and dark bays with bottles of glowing pink serum. It always runs: it heals the crew on its effect tiles. Nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, table frame, arms and caps in the metal of the tier.
T1: The table and its arms, a repair plate.
T2: A screen more.
T3: A bay of serum more, a surgical lamp on the turret.
T4: Two bays with round glasses of starlight, a captured star in the turret, a star on the sheet."""
from kit.shapes import *

# L: table and arms, M: screen, S: serum
SHAPE = {
    1: ["L", "L"],
    2: ["L", "L", "M"],
    3: ["L.", "L.", "MS"],
    4: ["LS", "L.", "MS"],
}


def draw(tier):
    k, shape = Kit(tier, "life"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.monitor(x - 36, y - 28, 72, 56, 1 if tier < 3 else 2) for x, y in spots(shape, "M")) + "".join(k.serum(x, y) for x, y in spots(shape, "S"))
    s += k.bed(48, 76, 60, 128)
    for side in (-1, 1):
        x = 48 + side * 21
        claw = f"M{x-6} 128L{x-5} 140H{x+5}L{x+6} 128"
        s += k.pipe(f"M48 186L{48+side*27} 168L{x} 142", 8, k.trim) + k.bolt(48 + side * 27, 168, 6) + path(claw, w=6.4) + path(claw, w=3.2, stroke=k.K3)
    s += circle(48, 188, 25, k.K2, OUT) + circle(48, 188, 21, "none", 2, k.K3)
    s += k.bottled_star(48, 188, 13, "life", 3) if tier == 4 else circle(48, 188, 16, CREAM, IN) + star(48, 188, 13, YELLOW) if tier == 3 else circle(48, 188, 16, k.M2, IN) + cross(48, 188, 10)
    return s + (k.patch(80, 208, 26, 16, -30) if tier == 1 else "")
