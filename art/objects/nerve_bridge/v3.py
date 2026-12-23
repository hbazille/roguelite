"""A captain's post on a square of four tiles, seen from above. A round table in the shape of a crescent, almost a closed ring,
wooden with a metal edge, surrounds a single violet leather armchair; the ring is open at the back to let the captain in. On the table, from left
to right: a round radar, gauges, a ship's wheel in front of the seat, gauges, a round star chart, and a lever at each end.
T1: The star chart is dead, a paper map lies on the left end, a patched seat.
T2: Two screens, two gauges, a violet screen on each end.
T3: Golden edge and wheel, four gauges.
T4: Obsidian ring with constellations, a captured star in the wheel, a winged throne."""
from kit.shapes import *

SHAPE = ["XX", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    w0, w1, w2 = k.wood
    c = 112
    at = lambda a, r: (c + r * sin(a * pi / 180), c - r * cos(a * pi / 180))
    p = lambda a, r: f"{n(at(a, r)[0])} {n(at(a, r)[1])}"
    end = 142
    desk = f"M{p(-end, 107)}A107 107 0 1 1 {p(end, 107)}Q{p(end + 13, 84)} {p(end, 61)}A61 61 0 1 0 {p(-end, 61)}Q{p(-end - 13, 84)} {p(-end, 107)}Z"
    s = path(desk, w1, OUT) + "".join(path(f"M{p(a, 66)}L{p(a, 101)}", w=1.5, stroke=w0) for a in (-88, 88)) + path(f"M{p(-50, 98)}A98 98 0 0 1 {p(50, 98)}", w=2, stroke=w2)
    s += path(desk, "none", 8.5) + path(desk, "none", 5.4, k.M2) + path(desk, "none", 1.4, k.M4)
    s += k.radar(*at(-62, 84), 20)
    x, y = at(62, 84)
    s += k.star_chart(x, y, 20) if tier > 1 else circle(x, y, 20, k.K2, OUT) + circle(x, y, 15, k.M0, IN) + path(f"M{n(x-8)} {n(y-8)}L{n(x)} {n(y)}L{n(x-4)} {n(y+4)}L{n(x+8)} {n(y+9)}", w=2, stroke=k.M3)
    for a in (-32, 32):
        s += k.gauge(*at(a, 88 if tier < 3 else 92), 9 if tier < 3 else 8, a)
        if tier > 2:
            s += k.gauge(*at(a * 1.03, 73), 7, -a)
    # Ends of the table.
    for side in (-1, 1):
        x, y = at(side * 108, 84)
        if tier == 1 and side == -1:
            s += group(rect(-17, -13, 34, 26, 2, CREAM, IN) + path("M-11 6Q-4 -8 2 0T12 -6", w=2, stroke=RED, extra='stroke-dasharray="4 3"'), x, y, 20 * side)
        elif tier == 4:
            s += k.constellation([at(side * a, r) for a, r in ((92, 74), (100, 92), (110, 78), (120, 94))], 5)
        elif tier > 1:
            s += group(rect(-16, -14, 32, 28, 4, k.K2, IN) + rect(-11, -9, 22, 18, 2, dark, 1.3) + path("M-8 2H-3L0 -5L4 5L6 0H9", w=1.7, stroke=light), x, y, side * 18)
        x, y = at(side * 131, 84)
        s += group(rect(-4, -9, 8, 18, 3, k.M0, IN) + circle(0, -6, 5, RED, IN), x, y, side * -48)
    return s + k.armchair(c, 134, .92 if tier < 4 else .82) + k.wheel(c, 50, 18)
