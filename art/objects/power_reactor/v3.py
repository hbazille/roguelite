"""A ship generator seen from above, massive. A huge green drum with metal ribs and end caps lies across a heavy casing with a thick metal edge, three tiles
long. In its middle, a thick bolted metal collar opens on a dark pool with fuel rods; next to it, the round radioactivity sign, black on yellow. On its sides, towers with a big cooling turbine seen from above and warning
stripes. It has two states only, off and on, and gains one tile per tier. Separate light, when it is on: every rod glows green.
Painted green, with edges, ribs, blades and bolts in the metal of the tier.
Separate parts: the green light, and the blades of the turbines, which turn when it is on.
T1: One tower, 3 rods, a repair plate.
T2: Two towers, 7 rods.
T3: Three towers, 14 rods, more ribs, a gauge.
T4: Four towers around the drum; three round glasses instead of the rods, each for a captured star."""
from kit.shapes import *

# R: pool, C: drum, T: tower with a turbine
SHAPES = {
    "v3":  ("T../CRC", "T.T/CRC",     "T.T/CRC/T..", "T.T/CRC/T.T"),
    "v6":  ("CRC/T..", "T../CRC/T..", "TT./CRC/T..", "TTT/CRC/T.."),
}


def draw(tier, shape):
    k = Kit(tier, "power")
    dark, base, light = FAMILY["power"]
    x, y = middle(shape, "R")
    s = k.casing(outline(body(shape))) + k.braces(body(shape, "OCR"))
    for a, b in spots(shape, "T"):
        side = 1 if b < y else -1
        s += k.turbine(a, b, 34) + k.hazard(a - 30, b + side * 54 - 7, 60, 14)
    s += k.drum(x, y, 84, 344, {1: 4, 2: 4, 3: 6, 4: 4}[tier], 90)
    if tier == 3:
        s += k.gauge(x + 100, y, 17, -30)
    s += k.sign("radioactivity", x - 100, y, 29)
    s += circle(x, y, 45.5, k.K2, OUT) + circle(x, y, 42, "none", 2, k.K3) + k.bolts(around(x, y, 41, 12, 15), 2.8) + circle(x, y, 37, dark, OUT) + circle(x, y, 33, empty("power"), 0)
    if tier == 4:
        return s + "".join(k.bottled_star(a, b, 11.5, "power", 3, "light") for a, b, _ in around(x, y, 17.5, 3))
    for r, count in {1: [(12, 3)], 2: [(0, 1), (20, 6)], 3: [(12, 5), (26, 9)]}[tier]:
        for a, b, _ in around(x, y, r, count):
            q = 8 if tier < 3 else 6
            s += circle(a, b, q, "#0E140F", IN) + separate("light", a, b, 2 * q + 5, 2 * q + 5, circle(0, 0, q + 1.8, base, 0, extra='opacity=".6"') + circle(0, 0, q, light, IN) + circle(0, 0, q * .48, "#FFFFFF", 0))
    return s + (k.patch(x + 96, y + 24, 34, 22, -14) if tier == 1 else "")
