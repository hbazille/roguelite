"""A radar antenna seen from above. A heavy metal casing with cut corners and a thick violet edge. On it, a
round dish made of ribs and rings, with a small violet receiver held over its center by three metal struts. Next to it, a round radar screen, and the big gear that turns the dish.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: A small dish and the radar screen, a repair plate.
T2: The gear more.
T3: A very large dish on four tiles, with an inner ring, lamps in the corners.
T4: The very large dish in obsidian: two pale starlight orbits with moons turn around a captured star; the radar screen next to it."""
from kit.shapes import *

# D: dish, R: radar screen, G: gear
SHAPE = {
    1: ["DR"],
    2: ["DR", "G."],
    3: ["DD", "DD"],
    4: ["DDR", "DD."],
}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R")) + "".join(k.cog(x, y, 36) for x, y in spots(shape, "G"))
    s += k.dish(*middle(shape, "D"), 39 if tier < 3 else 96)
    if tier > 2:
        s += "".join(k.lamp(x, y, 7, FAMILY["nerve"][2]) for x in (24, 200) for y in (24, 200))
    return s + (k.patch(112, 80, 30, 18, -10) if tier == 1 else "")
