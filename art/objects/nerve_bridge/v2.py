"""A navigator's table seen from above. A thick metal top with a violet edge, with one post per tile: a flight
stick on its control panel, with a fat grip, a red thumb button and a column of colored round buttons on each side; behind it, a padded violet leather armchair facing up; next to them, a long map, a round radar screen, a desk with gauges and red levers. No sign: the stick and the seat say it all.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when it is running: the buttons around the stick light up one after the other, the beam of the radar turns. The stick never moves.
T1: The stick with four buttons and its seat, a repair plate.
T2: A paper map with a red route more.
T3: A violet map screen with a constellation instead of the paper, a radar more.
T4: A desk with gauges and levers more; a captured star in the grip of the stick, a winged throne."""
from kit.shapes import *

# W: flight stick, S: seat, M: map, R: radar, K: gauges and levers
SHAPES = {
    "v2":  ("W/S", "M/W/S", "M./W./SR", "M../W../SRK"),
    "v5":  ("W/S", "M/W/S", "MR/W./S.", "KMR/.W./.S."),
    "v7":  ("W/S", "MW/.S", "MW./.SR",  "MW./.SR/..K"),
    "v9":  ("W/S", "WM/S.", "R./WM/S.", "KR./.WM/.S."),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    dark, base, light = FAMILY["nerve"]
    s = k.chassis(shape) + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R"))
    s += "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    for x, y in spots(shape, "M"):
        if tier == 2:
            s += k.paper_map(x, y, 4)
            continue
        pts = [(x - 16, y + 26), (x + 10, y + 12), (x - 10, y - 6), (x + 14, y - 24)]
        s += rect(x - 33, y - 42, 66, 84, 7, k.K2, OUT * .8) + rect(x - 27, y - 36, 54, 72, 4, dark, IN) + "".join(path(f"M{x-25} {y+v}H{x+25}", w=1.2, stroke=base) for v in (-18, 0, 18))
        s += path("M" + "L".join(f"{a} {b}" for a, b in pts), w=1.6, stroke=light) + "".join(star(a, b, 8) for a, b in pts)
    x, y = middle(shape, "S")
    return s + k.armchair(x, y + 1, .94 if tier < 4 else .8) + k.joystick(*middle(shape, "W"))
