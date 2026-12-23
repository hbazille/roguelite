"""A nuclear reactor seen from above. In the center, the open pressure vessel: a thick bolted steel
collar around a green glowing pool, with a honeycomb of fuel rods and steel control rods standing
in it. Four big copper electromagnets around it, on the four sides. Four fat cooling tanks in the
corners, joined to the vessel by thick pipes. Radiation sign, pressure gauge and hand wheels."""
from kit.shapes import *

TILES = (2, 2)


def draw():
    dark, base, light = FAMILY["power"]
    corners = [(36, 36), (188, 36), (188, 188), (36, 188)]
    s = "".join(pipe(f"M{a[0]} {a[1]}L{b[0]} {b[1]}", 9, (K2, K3)) for a, b in zip(corners, corners[1:] + corners[:1]))
    s += "".join(pipe(f"M112 112L{x} {y}", 17) for x, y in corners)
    # Electromagnets.
    for x, y, a in around(112, 112, 82, 4):
        s += coil(x, y, 34, 58, 4, a) + group(rect(-34, -109, 68, 13, 4, M2, OUT) + rect(-28, -106, 56, 3.5, 1.7, M4, 0) + bolt(-26, -101, 2.4) + bolt(26, -101, 2.4), 112, 112, a)
    # Cooling tanks.
    for x, y in corners:
        s += dome(x, y, 31) + circle(x, y, 23, "none", IN) + bolts([(px, py) for px, py, _ in around(x, y, 27, 8, 22.5)], 2.2)
    s += valve(36, 36, 12) + trefoil(188, 36, 15) + valve(188, 188, 12) + gauge(36, 188, 15, 35)
    # Pressure vessel.
    s += circle(112, 112, 63, M1, OUT) + circle(112, 112, 58, M2, 1.3, M3)
    s += bolts([(x, y) for x, y, _ in around(112, 112, 55, 16, 11.250)], 4)
    s += circle(112, 112, 52, light, 0, extra=f'opacity="{HALO}"')
    s += circle(112, 112, 46, dark, OUT) + circle(112, 112, 41, base, 0)
    rods = [(112, 112, 0)] + list(around(112, 112, 15.5, 6)) + list(around(112, 112, 31, 6)) + list(around(112, 112, 27, 6, 30))
    for i, (x, y, _) in enumerate(rods):
        if i in (0, 7, 9, 11):
            s += circle(x, y, 6.6, K2, IN) + path(f"M{n(x-3)} {n(y)}H{n(x+3)}M{n(x)} {n(y-3)}V{n(y+3)}", w=1.7)
        else:
            s += circle(x, y, 6.3, light, IN) + circle(x, y, 3, "#FFFFFF", 0)
    return s
