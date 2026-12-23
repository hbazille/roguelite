"""A tile on fire, to lay over a floor tile or over any machine: a dark scorched patch with glowing embers, see-through, and tall cartoon flames
in orange, yellow and cream with a thick ink outline. The machine stays visible between them. Separate part: the flames, which never stop."""
from kit.shapes import *

PIXELS = (128, 128)
TIERS = (1,)


def flame(w, h, t):
    """One drawing of a flame standing on y = h/2, at the moment t (0 to 1) of its loop."""
    s = ""
    for k, color, late in ((1, "#FF5A1F", 0), (.66, "#FFC23A", .12), (.34, "#FFF7D6", .24)):
        a = 2 * pi * (t - late)
        low, tall, lean = h / 2 - 5, (h - 14) * k * (.88 + .12 * sin(a)), w * .16 * k * sin(a + 1)
        r, tip = (w / 2 - 5) * k, low - tall
        s += path(f"M{n(-r)} {n(low-r*.6)}C{n(-r*1.1)} {n(low-tall*.45)} {n(-r*.25+lean)} {n(low-tall*.55)} {n(lean*1.6)} {n(tip)}"
                  f"C{n(r*.35+lean)} {n(low-tall*.62)} {n(r*1.1)} {n(low-tall*.42)} {n(r)} {n(low-r*.6)}C{n(r*.9)} {n(low+2)} {n(-r*.9)} {n(low+2)} {n(-r)} {n(low-r*.6)}Z", color, OUT if k == 1 else 0, INK if k == 1 else "none")
    # A spark that flies off.
    up = (t + .3) % 1
    return s + circle(w * .3 * sin(up * 5), h * (.1 - .5 * up), 2.6 * (1 - up) + .8, YELLOW, 1.2)


def draw(tier):
    s = path("M14 74Q6 40 34 26Q60 6 92 22Q124 38 116 76Q118 108 84 116Q48 126 26 108Q12 96 14 74Z", "#1C1218", 0, "none", 'opacity=".55"')
    s += path("M30 74Q26 48 50 40Q76 28 96 50Q108 78 88 98Q58 112 38 98Q30 88 30 74Z", "#7A1420", 0, "none", 'opacity=".6"')
    s += "".join(circle(x, y, r, c, 0) for x, y, r, c in ((24, 60, 3, "#FF7A2E"), (104, 96, 3.4, "#FF7A2E"), (62, 112, 2.6, YELLOW), (108, 58, 2.4, YELLOW), (36, 104, 2.6, "#FF7A2E")))
    big, small = ([flame(w, h, i / 8) for i in range(8)] for w, h in ((48, 76), (34, 52)))
    for x, y, frames, w, h, phase in ((42, 38, small, 34, 52, .1), (88, 40, small, 34, 52, .6), (62, 58, big, 48, 76, .35), (30, 80, small, 34, 52, .8), (98, 80, small, 34, 52, .3), (64, 88, small, 34, 52, 0)):
        s += separate("fire", x, y, w, h, frames=frames, phase=phase)
    return s
