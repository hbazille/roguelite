"""A command table seen from above, used standing. A thick metal top with a violet edge, with one post per tile: a round radar screen, a long map, a wooden
ship's wheel, a round star chart, a desk with gauges and red levers. The round command sign, a white ship's wheel on violet, is between two posts.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when scanning: the ship's wheel swings left and right, the beam of the radar turns.
T1: A radar and the wheel, a repair plate.
T2: A paper map with a red route.
T3: A violet map screen with a constellation instead of the paper, a star chart.
T4: A desk with gauges and levers; a captured star is the hub of the wheel."""
from kit.shapes import *

# R: radar, M: map, W: wheel, C: star chart, K: gauges and levers
SHAPES = {
    "v2":  ("R/W", "R/M/W", "R./M./WC", "R../M../WCK"),
    "v5":  ("RW",  "RWM",   "RWM/.C.",  "RWM/.K./.C."),
    "v7":  ("W/R", "RW/.M", "RW./.MC",  "RW./.MK/..C"),
    "v9":  ("W/R", "M/W/R", "RM/.W/.C", "RM./.WK/.C."),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    dark, base, light = FAMILY["nerve"]
    s = k.chassis(shape) + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R")) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C"))
    s += "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    for x, y in spots(shape, "M"):
        if tier == 2:
            s += k.paper_map(x, y, 4)
            continue
        pts = [(x - 16, y + 26), (x + 10, y + 12), (x - 10, y - 6), (x + 14, y - 24)]
        s += rect(x - 33, y - 42, 66, 84, 7, k.K2, OUT * .8) + rect(x - 27, y - 36, 54, 72, 4, dark, IN) + "".join(path(f"M{x-25} {y+v}H{x+25}", w=1.2, stroke=base) for v in (-18, 0, 18))
        s += path("M" + "L".join(f"{a} {b}" for a, b in pts), w=1.6, stroke=light) + "".join(star(a, b, 8) for a, b in pts)
    s += k.wheel(*middle(shape, "W"), 25)
    s += k.sign("command", *joints(shape)[0][:2], 20)
    return s + (k.repair(shape) if tier == 1 else "")
