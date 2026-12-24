"""A radar antenna seen from above. A heavy metal casing with cut corners and a thick violet edge. On it, a
round dish made of ribs and rings, with a small violet receiver held over its center by three metal struts. Next to it, a round radar screen, and the big gear that turns the dish. The round sensors sign: white waves on violet.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts: the beam of the radar turns when it is running; the gears and the struts or orbits of the dish turn only when scanning.
T1: A small dish and the radar screen, a repair plate.
T2: The gear more.
T3: A very large dish on four tiles, with an inner ring, lamps in the corners.
T4: The very large dish in obsidian: two pale starlight orbits with moons turn around a captured star; the radar screen next to it."""
from kit.shapes import *

# D: dish, R: radar screen, G: gear
SHAPES = {
    "v1":  ("DR",  "DR/G.", "DD/DD", "DDR/DD."),
    "v11": ("R/D", "RG/D.", "DD/DD", "RDD/.DD"),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    s = k.chassis(shape) + "".join(k.radar(x, y, 34) for x, y in spots(shape, "R")) + "".join(k.cog(x, y, 36) for x, y in spots(shape, "G"))
    s += k.dish(*middle(shape, "D"), 39 if tier < 3 else 96)
    if tier > 2:
        a, b = middle(shape, "D")
        s += "".join(k.lamp(x, y, 7, FAMILY["nerve"][2]) for x in (a - 88, a + 88) for y in (b - 88, b + 88) if (x, y) != (a - 88, b - 88)) + k.sign("sensors", a - 84, b - 84, 18)
    else:
        s += k.sign("sensors", *between(shape, "D", "R"), 20)
    return s + (k.repair(shape) if tier == 1 else "")
