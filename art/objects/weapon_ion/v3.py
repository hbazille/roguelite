"""A storm projector seen from above: a wide arrowhead on a square of four tiles. Two thick arms start from large flat
Tesla coils in the bottom corners and meet at the top in a sharp cyan crystal. In the middle, a large round cyan glass
where lightning gathers before it leaves through the tip. The left coil stands on a bolted metal plate, the only part in the ship.
T1: Thin arms, only the left coil works, the other is an empty socket, a repair plate.
T2: Two coils.
T3: Larger coils, coils wound around the arms, a gauge.
T4: Two captured stars replace the coils, a large one shines in the middle, constellations on the arms."""
from kit.shapes import *

SHAPE = ["OO", "XO"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = k.pipe("M44 184H180", 16)
    w = {1: 24, 2: 30, 3: 34, 4: 34}[tier]
    for side in (-1, 1):
        at = lambda pts: polygon([(112 + side * a, b) for a, b in pts])
        s += path(at([(4, 34), (4 + w * .5, 40), (70 + w * .7, 176), (70 - w * .5, 186), (4, 76)]), k.M1, OUT)
        s += path(at([(8, 48), (2 + w * .4, 48), (68 + w * .45, 172), (72 - w * .3, 176), (8, 70)]), k.M2, 0, "none")
        s += path(f"M{112+side*(6+w*.3)} 54L{112+side*(66+w*.4)} 164", w=3, stroke=k.M4 if tier < 4 else k.M3)
        if tier == 3:
            s += k.coil(112 + side * 48, 112, 44, 42, 5, -28 * side)
        if tier == 4:
            s += k.constellation([(112 + side * a, b) for a, b in ((24, 66), (40, 88), (46, 112), (62, 132))], 5)
    s += path("M112 3L124 38H100Z", base, OUT) + path("M111 14V36H104Z", light, 0, "none") + k.taper(112, 36, 60, 34, 46) + rect(86, 56, 52, 11, 4, k.K2, IN)
    s += k.ring(112, 138, 46, 14, 3) + k.bottled_star(112, 138, 27 + tier, "shield", 5)
    s += path("M14 138H72L84 150V210L73 221H14L3 210V149Z", k.M1, OUT) + path("M17 143H70L79 152V160H8V152Z", k.M2, 0, "none") + k.bolts([(13, 149), (74, 149), (13, 211), (74, 211)], 4)
    for side, x in ((-1, 42), (1, 182)):
        if tier == 4:
            s += k.bottled_star(x, 182, 28, "shield", 6)
        elif tier == 1 and side == 1:
            s += circle(x, 182, 27, k.M1, OUT) + circle(x, 182, 16, k.M0, IN) + k.bolts(around(x, 182, 21.5, 6), 2.4)
        else:
            s += k.spiral(x, 182, 30 + tier * 3, 3, 13) + k.dome(x, 182, 13, FAMILY["shield"])
            s += zigzag([(x - side * 30, 170), (x - side * 36, 158), (x - side * 28, 154), (x - side * 38, 144)], light, 2.4)
        s += zigzag([(112 + side * 8, 18), (112 + side * 19, 14), (112 + side * 17, 27), (112 + side * 28, 26)], light, 1.8 + tier * .4)
    if tier == 3:
        s += k.gauge(112, 204, 13, 30)
    return s + (k.patch(154, 118, 28, 18, 60) if tier == 1 else "")
