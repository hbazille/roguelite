"""A row of small radar dishes on a rail, with a motor behind the middle one, to watch every direction at once. Each dish is
round with ribs, a ring and a small violet receiver on three struts. A long toothed rack and coils
connect them. The motor is a big gear around a
violet lens, joined to the rail by a thick shaft.
T1: Two dishes, the middle one is missing, only its socket remains.
T2: Three dishes.
T3: Three larger dishes with an inner ring, lamps on the rail.
T4: Three obsidian dishes with a captured star each, joined by a constellation."""
from kit.shapes import *

SHAPE = ["XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    s = k.pipe("M176 60V170", 22) + k.coil(176, 112, 26, 42, 4)
    s += k.gear(176, 176, 45, 14, .3) + k.ring(176, 176, 30, 8, 2.6, 4) + k.bottled_star(176, 176, 12 + tier * 1.5, "nerve", 4)
    s += k.beam(14, 40, 324, 18) + k.coil(112, 49, 30, 32, 4, 90) + k.coil(240, 49, 30, 32, 4, 90)
    for i, x in enumerate((48, 176, 304)):
        if tier == 1 and i == 1:
            s += circle(x, 48, 28, k.M1, OUT) + circle(x, 48, 16, k.M0, IN) + k.bolts(around(x, 48, 22, 6), 2.8)
            continue
        r = 44 if tier > 1 else 41
        s += circle(x, 48, r, k.M2, OUT) + circle(x, 48, r * .85, k.M3 if tier < 4 else k.M2, IN)
        s += "".join(group(path(f"M0 -8V{n(-r*.92)}", w=1.7, stroke=k.M1 if tier < 4 else k.M3), x, 48, a) for a in range(0, 360, 36))
        s += circle(x, 48, r * .6, "none", 2, k.M1 if tier < 4 else k.M3) + circle(x, 48, r * .93, "none", 2.4, k.M4 if tier < 4 else k.K2)
        if tier == 3:
            s += circle(x, 48, r * .6, "none", 6) + circle(x, 48, r * .6, "none", 3.4, k.K2)
        if tier < 4:
            s += "".join(group(path(f"M0 0V{n(-r*.86)}", w=6.4) + path(f"M0 0V{n(-r*.86)}", w=3.2, stroke=k.K2) + k.bolt(0, -r * .86, 3.2), x, 48, a) for a in (60, 180, 300))
        s += k.bottled_star(x, 48, 8 + tier * 1.6 if tier < 4 else 19, "nerve", 4)
    if tier == 1:
        s += k.patch(322, 30, 30, 20, 30)
    if tier == 3:
        s += "".join(k.lamp(x, y, 4, light) for x in (112, 240) for y in (24, 73))
    if tier == 4:
        s += k.constellation([(80, 26), (112, 18), (146, 30)], 6) + k.constellation([(206, 70), (240, 80), (274, 68)], 6)
    return s
