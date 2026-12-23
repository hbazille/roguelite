"""A radar antenna seen from above. A very large round dish made of steel ribs and rings, with a small
violet receiver held over its center by three struts. It sits on a motor block at the bottom, with a
copper coil and a gear that makes it turn.
T1: Two panels of the dish are missing, one is covered by a repair plate.
T2: Complete dish, three struts.
T3: Golden dish with a second inner ring, four small antennas on the rim.
T4: Night metal dish engraved with constellations, two golden orbits with moons turn around a captured star."""
from kit.shapes import *

SHAPE = ["XX", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    x, y, r = 112, 98, 92
    s = k.beam(40, 194, 144, 18) + k.gear(38, 194, 27, 10) + k.coil(112, 206, 60, 28, 8, 90) + rect(160, 184, 56, 35, 7, k.M1, OUT) + rect(166, 189, 44, 9, 3, k.M3, 0) + k.lamp(200, 208, 6, light) + k.lamp(180, 208, 6, base)
    if tier == 3:
        for px, py, a in around(x, y, r + 1, 4, 45):
            s += group(rect(-7, -9, 14, 14, 3, k.K2, IN) + k.lamp(0, -5, 3, light), px, py, a)
    s += circle(x, y, r, k.M2, OUT) + circle(x, y, r * .87, k.M2 if tier == 4 else k.M3, IN)
    if tier == 1:
        for a in (30, 210):
            s += group(path("M0 -40V-80A80 80 0 0 1 40 -69L20 -35A40 40 0 0 0 0 -40Z", k.M0, IN), x, y, a)
    for _, _, a in around(0, 0, 1, 12):
        s += group(path(f"M0 -16V{n(-r*.95)}", w=2, stroke=k.M1 if tier < 4 else k.M3), x, y, a)
    s += circle(x, y, r * .66, "none", 2.2, k.M1 if tier < 4 else k.M3) + circle(x, y, r * .38, k.M2, 2, k.M1)
    s += circle(x, y, r * .94, "none", 3, k.M4 if tier < 4 else k.K2)
    if tier == 3:
        s += circle(x, y, r * .52, "none", 7) + circle(x, y, r * .52, "none", 4, k.K2)
    if tier == 4:
        s += k.constellation([(48, 82), (66, 50), (92, 62), (112, 30), (150, 44)], 7) + k.constellation([(74, 156), (100, 144), (138, 160), (162, 126)], 7)
        for a, (mx, my) in ((28, (76, 0)), (-38, (-76, 0))):
            ring = 'cx="0" cy="0" rx="76" ry="28" fill="none"'
            s += group(f'<ellipse {ring} stroke="{INK}" stroke-width="7.5"/><ellipse {ring} stroke="{k.K2}" stroke-width="4.4"/>' + circle(mx, my, 8, light, IN) + circle(mx - 2, my - 2, 2.6, "#FFFFFF", 0), x, y, a)
        return s + k.bottled_star(x, y, 21, "nerve", 5)
    for _, _, a in around(0, 0, 1, 3, 60):
        s += group(path(f"M0 0V{n(-r*.9)}", w=8) + path(f"M0 0V{n(-r*.9)}", w=4.4, stroke=k.K2) + k.bolt(0, -r * .9, 4.4), x, y, a)
    if tier == 1:
        s += k.patch(52, 82, 38, 28, -20)
    return s + k.bottled_star(x, y, 13 + tier * 2, "nerve", 5)
