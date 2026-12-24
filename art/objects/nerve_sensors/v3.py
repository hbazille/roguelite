"""A group of radar dishes seen from above, to watch every direction at once. One heavy metal casing with a thick violet edge. The operator's round radar screen, and one dish per
other tile, with ribs, a ring and a small violet receiver on three metal struts. The round sensors sign: white waves on violet.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts: the beam of the radar turns when it is running; the struts or orbits of the dishes turn only when scanning.
T1: The screen and one dish, a repair plate.
T2: Two dishes.
T3: Three dishes with an inner ring.
T4: Four dishes, with orbits around a captured star; a star on the screen."""
from kit.shapes import *

# R: radar screen, D: dish
SHAPES = {
    "v3":  ("RD",  "DRD",   ".D./DRD",  ".D./DRD/.D."),
    "v4":  ("DR",  "DR/.D", "DR./.DD",  "DR./.DD/..D"),
    "v7":  ("D/R", "D./RD", "D./DR/.D", "D../DRD/.D."),
    "v9":  ("R/D", "DD/.R", "DD./.RD",  "DD./.RD/.D."),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    x, y = middle(shape, "R")
    s = k.chassis(shape) + k.radar(x, y, 36) + (cover(x, y, 38, 38, star(0, 0, 18)) if tier == 4 else "") + "".join(k.dish(a, b, 39) for a, b in spots(shape, "D"))
    s += k.sign("sensors", *next(j[:2] for j in joints(shape) if (x - 64 <= j[0] <= x + 64 and y - 64 <= j[1] <= y + 64)), 19)
    return s + (k.repair(shape) if tier == 1 else "")
