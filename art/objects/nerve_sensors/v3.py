"""A group of radar dishes seen from above, to watch every direction at once. One heavy metal casing with a thick violet edge. In the center, the operator's round radar screen; around it, one dish per
tile, with ribs, a ring and a small violet receiver on three metal struts.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: The screen and one dish, a repair plate.
T2: A dish on each side.
T3: Three dishes with an inner ring.
T4: Four dishes in a cross, with orbits around a captured star; a star on the screen."""
from kit.shapes import *

# R: radar screen, D: dish
SHAPE = {
    1: ["RD"],
    2: ["DRD"],
    3: [".D.", "DRD"],
    4: [".D.", "DRD", ".D."],
}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    x, y = middle(shape, "R")
    s = k.chassis(shape) + k.radar(x, y, 36) + (star(x, y, 18) if tier == 4 else "") + "".join(k.dish(a, b, 39) for a, b in spots(shape, "D"))
    return s + (k.patch(112, 80, 30, 18, -10) if tier == 1 else "")
