"""A nuclear reactor seen from above, massive. On a heavy green casing with a thick metal edge, an open pressure vessel: a bolted metal collar around a dark
pool with a honeycomb of fuel rods. Around it, big electromagnets: a fat metal coil between two green armored blocks. Two
large green cooling drums with metal ribs, one with the round radioactivity sign, black on yellow, the other with a red hand wheel. It has two states only, off and on, and gains one tile per tier. Separate light, when it is on: every rod glows green.
Painted green, with edges, ribs, bolts and coils in the metal of the tier.
Separate parts: the green light, and the pistons of the pump, which slide when it is on.
T1: One electromagnet, two drums, 7 rods, a repair plate.
T2: Two electromagnets, 13 rods.
T3: A cooling pump more, two fat cylinders with pistons, 19 rods.
T4: Two pumps; seven round glasses in the pool, each for a captured star. Pale starlight magnets."""
from kit.shapes import *

# R: vessel, M: electromagnet, C: cooling drum, T: pump
SHAPES = {
    "v1":  (".M./CRC", ".M./CRC/.M.", "TM./CRC/.M.", "TM./CRC/.MT"),
    "v4":  ("RCM/C..", "RCM/M../C..", "TCR/M.M/C..", "TTR/M.M/C.C"),
    "v7":  (".RM/CC.", ".M./.RM/CC.", "TM./.RM/CC.", "TTM/.RM/CC."),
}


def draw(tier, shape):
    k = Kit(tier, "power")
    dark, base, light = FAMILY["power"]
    s = k.chassis(shape) + "".join(k.spring(x, y, 84, 58) for x, y in spots(shape, "M")) + "".join(k.pump(x, y) for x, y in spots(shape, "T"))
    x, y = middle(shape, "R")
    s += "".join(k.drum(a, b, 66, 92, 2, 90) for a, b in spots(shape, "C")) + k.sign("radioactivity", *spots(shape, "C")[0], 25) + k.valve(*spots(shape, "C")[1], 14)
    s += circle(x, y, 46, k.K2, OUT) + circle(x, y, 43, "none", 2, k.K3) + k.bolts(around(x, y, 41, 12, 15), 2.8) + circle(x, y, 36, dark, OUT * .85) + circle(x, y, 33, empty("power"), 0)
    if tier == 4:
        return s + "".join(k.bottled_star(a, b, 8, "power", 2.6, "light") for a, b in [(x, y)] + [p[:2] for p in around(x, y, 22, 6)])
    for r, count, start in ((0, 1, 0), (12.8, 6, 0), (26, 6, 0), (22.5, 6, 30))[:tier + 1]:
        for a, b, _ in around(x, y, r, count, start):
            s += circle(a, b, 5.6, "#0E140F", IN) + separate("light", a, b, 18, 18, circle(0, 0, 7.6, base, 0, extra='opacity=".6"') + circle(0, 0, 5.6, light, IN) + circle(0, 0, 3, "#FFFFFF", 0))
    return s + (k.patch(x + 40, y + 36, 30, 20, -42) if tier == 1 else "")
