"""A nuclear reactor in the shape of a cross, seen from above. In the center, the open pressure vessel: a
thick bolted collar around a green glowing pool, with a honeycomb of fuel rods and control rods.
At the top and at the bottom, a big copper electromagnet in a steel yoke. On the left and on the
right, a fat cooling tank joined to the vessel by thick pipes, one with a radiation sign, the
other with a hand wheel.
T1: 7 fuel rods in a dark pool, thin electromagnets, a repair plate on the collar.
T2: 13 fuel rods, larger electromagnets.
T3: 19 fuel rods in a bright pool, double electromagnets, pressure gauges.
T4: No rods: a large captured star shines in the vessel, held by lightning from golden magnets."""
from kit.shapes import *

SHAPE = [".X.", "XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    s = "".join(k.pipe(f"M{a} {y}H{b}", 13, (k.K2, k.K2, k.K3)) for a, b in ((60, 130), (222, 292)) for y in (152, 200))
    # Electromagnets.
    for a in (0, 180):
        part = k.beam(-22, -128, 44, 66) if tier == 1 else rect(-30, -132, 60, 70, 4, k.M1, OUT)
        part += rect(-46, -172, 92, 22, 5, k.M2, OUT) + rect(-38, -168, 76, 5, 2, k.M4, 0) + k.bolts([(-36, -157), (36, -157)], 3)
        if tier == 1:
            part += k.coil(0, -125, 36, 62, 4)
        elif tier == 2:
            part += k.coil(0, -122, 50, 80, 5)
        else:
            part += k.coil(-23, -122, 50, 42, 5) + k.coil(23, -122, 50, 42, 5)
        s += group(part, 176, 176, a)
    # Cooling tanks.
    for x in (48, 304):
        s += k.dome(x, 176, 45) + circle(x, 176, 34, "none", IN) + k.bolts(around(x, 176, 39.5, 10, 18), 2.8)
    s += trefoil(48, 176, 21) + k.valve(304, 176, 18)
    # Pressure vessel.
    s += k.ring(176, 176, 74, 18, 4.4, 8) + (circle(176, 176, 62, light, 0, extra=f'opacity="{k.glow}"') if k.glow else "")
    s += circle(176, 176, 55, dark, OUT) + circle(176, 176, 50, base, 0, extra=f'opacity="{.55 if tier == 1 else 1}"')
    if tier == 4:
        s += circle(176, 176, 40, light, 0)
        for x, y, a in around(176, 176, 1, 4, 45):
            p = lambda d, e: (176 + d * sin((a + e) * pi / 180), 176 - d * cos((a + e) * pi / 180))
            s += zigzag([p(54, 0), p(46, 9), p(40, -8), p(30, 2)], "#FFFFFF", 2.6)
        s += burst(176, 176, 36, 25, 8, light, IN) + big_star(176, 176, 34)
        s += k.constellation([(26, 154), (40, 146), (58, 148), (70, 158)], 5) + k.constellation([(282, 154), (296, 146), (314, 148), (326, 158)], 5)
        return s
    rings = [(0, 1), (19, 6)] + [(38, 6)] * (tier > 1) + [(33, 6)] * (tier > 2)
    count = 0
    for i, (r, number) in enumerate(rings):
        for x, y, _ in ([(176, 176, 0)] if not r else around(176, 176, r, number, 30 if i == 3 else 0)):
            if count % 4 == 0:
                s += circle(x, y, 8, k.K2, IN) + path(f"M{n(x-4)} {n(y)}H{n(x+4)}M{n(x)} {n(y-4)}V{n(y+4)}", w=2)
            else:
                s += circle(x, y, 7.8, light, IN) + circle(x, y, 3.8, "#FFFFFF", 0)
            count += 1
    if tier == 1:
        s += k.patch(228, 218, 30, 22, -42)
    if tier == 3:
        s += k.gauge(122, 122, 11, 40) + k.gauge(230, 230, 11, -30)
    return s
