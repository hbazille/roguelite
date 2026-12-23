"""A long ion lance seen from above, in the shape of an L. A single very long barrel wound with coils, wide at the bottom
and narrow at the top, ends in a sharp cyan crystal crackling with electricity. It stands on a round mount with a cyan
bulb. At its foot, to the right, a bank of red capacitors on a cradle feeds it. Only the round mount is in the ship.
T1: Coils on the lower part only, one capacitor, a repair plate.
T2: Coils on two thirds of the barrel, two capacitors.
T3: Coils on the full length with golden collars, three capacitors, a gauge.
T4: Two rails close to a point; between them, captured stars smaller and smaller toward the tip. A flat spiral coil replaces the capacitors."""
from kit.shapes import *

SHAPE = ["O.", "O.", "XO"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = k.beam(50, 276, 168, 13) + k.beam(50, 324, 168, 13)
    if tier == 4:
        s += cable("M176 304Q120 280 60 304", k.K2, 6) + k.spiral(176, 304, 42, 4, 14) + k.bottled_star(176, 304, 12, "shield", 3)
    else:
        for x in {1: (166,), 2: (150, 194), 3: (134, 168, 202)}[tier]:
            s += k.tank(x, 306, {1: 40, 2: 36, 3: 29}[tier], 80, k.paint("weapon")) + k.dome(x, 266, 7, k.trim)
    s += k.ring(48, 304, 44, 12, 3)
    if tier < 4:
        start = {1: 176, 2: 104, 3: 44}[tier]
        size = lambda y: 26 + 40 * (y - 30) / 236
        s += k.barrel(48, 3, 276, 14, 40, {1: 4, 2: 2, 3: 0}[tier] and 0, 0, "shield") + k.cone_coil(48, start, 266, size(start), size(266), {1: 7, 2: 12, 3: 16}[tier])
        for y in {1: (70, 120), 2: (60, 94), 3: (112, 184)}[tier]:
            w = size(y) + (0 if tier < 3 else 8)
            s += rect(48 - w / 2, y, w, 11, 4, k.K2, IN) + rect(52 - w / 2, y + 2.5, w * .45, 2.8, 1, k.K3, 0)
        for side in (-1, 1):
            s += zigzag([(48 + side * 7, 16), (48 + side * 17, 12), (48 + side * 15, 25), (48 + side * 26, 23)], light, 1.8 + tier * .5)
    else:
        s += path("M48 8L68 270H28Z", base, 0, "none", 'opacity=".45"')
        for i, y in enumerate((60, 96, 136, 180, 228)):
            s += burst(48, y, 11 + i * 3.5, 7 + i * 2.5, 8, base, IN) + big_star(48, y, 9 + i * 3.4)
        for side in (-1, 1):
            d = f"M{48+side*38} 270L{48+side*30} 120Q{48+side*24} 50 {48+side*3} 6"
            s += path(d, w=14) + path(d, w=9.4, stroke=k.M2) + path(d, w=2.4, stroke=k.M3)
            s += "".join(k.lamp(48 + side * a, y, 4.5, base) for a, y in ((31.5, 150), (35, 212)))
    s += k.bottled_star(48, 304, 21 + tier, "shield", 5)
    if tier == 1:
        s += k.patch(76, 328, 26, 18, -40)
    return s + (k.gauge(116, 304, 13, 40) if tier == 3 else "")
