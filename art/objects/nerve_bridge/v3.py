"""A captain's post seen from above. A single violet leather armchair, and metal desks with a violet edge, on one casing. In the higher tiers, the desk is a
round table in the shape of a crescent, almost a closed ring, open at the back to let the captain in. On it: a ship's wheel in front of the seat, a round radar, a round star chart, gauges, a lever at each end. The round command sign, a white ship's wheel on violet, is between the wheel and the seat, or on the right of the crescent.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when scanning: the ship's wheel swings left and right, the beam of the radar turns.
T1: A desk with the wheel, then the seat, a repair plate.
T2: The wheel and a star chart beside it.
T3: The crescent table on four tiles, with a bronze wheel.
T4: The crescent in obsidian with constellations, a captured star in the wheel, a winged throne; a desk with gauges and red levers next to it."""
from kit.shapes import *

# W: wheel, S: seat, C: star chart, Q: crescent table and seat, K: gauges and levers
SHAPES = {
    "v3":  ("W/S", "WC/S.", "QQ/QQ", "QQK/QQ."),
    "v11": ("W/S", "CW/.S", "QQ/QQ", "KQQ/.QQ"),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    if tier < 3:
        s = k.chassis(shape) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C"))
        x, y = middle(shape, "S")
        s += k.armchair(x, y + 1, .94) + k.wheel(*middle(shape, "W"), 25)
        return s + k.sign("command", *between(shape, "W", "S"), 20)
    _, _, light = FAMILY["nerve"]
    w0, w1, w2 = k.wood
    (c, d), end = middle(shape, "Q"), 142
    at = lambda a, r: (c + r * sin(a * pi / 180), d - r * cos(a * pi / 180))
    p = lambda a, r: f"{n(at(a, r)[0])} {n(at(a, r)[1])}"
    # The desk beside, behind the ring.
    s = "".join(k.block(x - 92 if x > c else x + 32, y - 26, 60, 52, 6, False) + k.block(x - 46, y - 46, 92, 92, 18) + k.dials(x, y) for x, y in spots(shape, "K"))
    desk = f"M{p(-end, 107)}A107 107 0 1 1 {p(end, 107)}Q{p(end + 13, 84)} {p(end, 61)}A61 61 0 1 0 {p(-end, 61)}Q{p(-end - 13, 84)} {p(-end, 107)}Z"
    s += path(desk, w1, OUT) + "".join(path(f"M{p(a, 66)}L{p(a, 101)}", w=1.5, stroke=w0) for a in (-88, 88)) + path(f"M{p(-50, 98)}A98 98 0 0 1 {p(50, 98)}", w=2, stroke=w2)
    s += path(desk, "none", 8.5) + path(desk, "none", 5.4, k.E2) + path(desk, "none", 1.4, k.E3) + k.radar(*at(-62, 84), 21) + k.star_chart(*at(62, 84), 21)
    for side in (-1, 1):
        s += k.gauge(*at(side * 32, 84), 11, side * 32)
        if side == 1:
            s += k.sign("command", *at(101, 84), 19)
        elif tier == 4:
            s += k.constellation([at(side * a, r) for a, r in ((92, 74), (100, 92), (110, 78), (120, 94))], 5)
        else:
            x, y = at(side * 108, 84)
            s += group(rect(-16, -14, 32, 28, 4, k.K2, IN) + rect(-11, -9, 22, 18, 2, FAMILY["nerve"][0], 1.3) + path("M-8 2H-3L0 -5L4 5L6 0H9", w=1.7, stroke=light), x, y, side * 18)
        x, y = at(side * 131, 84)
        s += group(rect(-4, -9, 8, 18, 3, k.M0, IN) + circle(0, -6, 5, RED, IN), x, y, side * -48)
    return s + k.armchair(c, d + 22, .92 if tier < 4 else .82) + k.wheel(c, d - 62, 18)
