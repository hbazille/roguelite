"""A narrow cockpit in the shape of an L, for a slim ship. A rounded wooden dashboard at the top
with one round radar screen between two gauges, a small ship's wheel in front of it, and a violet
leather armchair behind. At the back, a round map table, and to its
right a big celestial globe in a metal ring.
T1: Worn wood, a wooden crate instead of the globe, one gauge missing, a patched seat.
T2: Radar, two gauges, two red levers.
T3: Golden wheel and edge, four gauges, two levers.
T4: A captured star in the wheel, a star chart instead of the radar, a winged throne."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]


def draw(tier):
    k = Kit(tier)
    w0, w1, w2 = k.wood
    desk = "M5 48Q5 5 48 5Q91 5 91 48V88Q91 97 82 97Q76 97 74 90Q68 78 48 78Q28 78 22 90Q20 97 14 97Q5 97 5 88Z"
    s = path(desk, w1, OUT) + path("M16 40Q18 16 48 15", w=2, stroke=w2) + path(desk, "none", 7.5) + path(desk, "none", 4.6, k.M2) + path(desk, "none", 1.3, k.M4)
    s += k.star_chart(48, 37, 23) if tier == 4 else k.radar(48, 37, 23)
    s += k.gauge(18, 62, 8, -40) + (k.gauge(78, 62, 8, 50) if tier > 1 else circle(78, 62, 6, k.M0, IN))
    if tier > 2:
        s += k.gauge(16, 80, 6, 10) + k.gauge(80, 80, 6, 80)
    if tier == 2 or tier == 3:
        s += "".join(rect(x - 3, 58, 6, 13, 2, k.M0, IN) + circle(x, 60, 4, RED, IN) for x in (31, 65))
    s += k.map_table(48, 304)
    if tier == 1:
        s += rect(142, 270, 68, 68, 4, w1, OUT) + "".join(path(f"M144 {y}H208", w=1.7, stroke=w0) for y in (287, 304, 321)) + path("M146 274L206 334", w=9) + path("M146 274L206 334", w=5.6, stroke=w2)
    else:
        dark, base, light = FAMILY["nerve"]
        s += "".join(group(rect(-6, -46, 12, 14, 3, k.K2, IN), 176, 304, a) for a in (0, 90, 180, 270)) + circle(176, 304, 41, k.K2, OUT) + circle(176, 304, 32, dark, IN) + circle(176, 304, 26, base, 0)
        s += "".join(f'<ellipse cx="176" cy="304" rx="{r}" ry="32" fill="none" stroke="{light}" stroke-width="1.5"/>' for r in (11, 23)) + path("M144 304H208M149 288H203M149 320H203", w=1.5, stroke=light)
        s += "".join(star(x, y, 6 + tier) for x, y in ((164, 294), (188, 312), (184, 286)))
    return s + k.armchair(48, 178, .92 if tier < 4 else .76) + k.wheel(48, 92, 17)
