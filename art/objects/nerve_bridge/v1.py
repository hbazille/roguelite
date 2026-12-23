"""The pilot station of the ship, seen from above. A heavy metal desk with a violet edge, with one post per tile: a wooden ship's wheel, a round
radar screen, a round star chart. Behind the wheel, on the same casing, a padded violet leather armchair facing up. The round command sign, a white ship's wheel on violet, is between them.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when scanning: the ship's wheel swings left and right, the beam of the radar turns.
T1: The wheel and its seat, a repair plate.
T2: A radar more.
T3: A star chart more.
T4: A desk with gauges and red levers more; a captured star is the hub of the wheel, a winged throne."""
from kit.shapes import *

# W: wheel, S: seat, R: radar, C: star chart, K: gauges and levers
SHAPES = {
    "v1":  ("W/S", "RW/.S", "RWC/.S.",  ".K./RWC/.S."),
    "v4":  ("W/S", "RW/.S", "CRW/..S",  "WRK/S.C"),
    "v6":  ("W/S", "R/W/S", "R./CW/.S", "R../KWC/.S."),
    "v8":  ("W/S", "RW/.S", "RCW/..S",  "R../KCW/..S"),
    "v10": ("W/S", "WR/S.", "WRC/S..",  "..R/WKC/S.."),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    s = k.chassis(shape) + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R")) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C"))
    s += "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    x, y = middle(shape, "S")
    s += k.armchair(x, y + 1, .94 if tier < 4 else .8) + k.wheel(*middle(shape, "W"), 25)
    return s + k.sign("command", *between(shape, "W", "S"), 20)
