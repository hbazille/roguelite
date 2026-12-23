"""A shield projector. A big cyan glass dome in a bolted steel collar, in the center. Six Tesla towers
stand around it in a hexagon, each a thick flat copper coil topped by a cyan ball. Steel arms wound
with copper link the dome to the towers, fat pipes link the towers together, and the floor stays
visible between the arms."""
from kit.shapes import *

TILES = (2, 2)


def draw():
    dark, base, light = FAMILY["shield"]
    towers = list(around(112, 112, 84, 6))
    s = ""
    for (x, y, _), (x2, y2, _) in zip(towers, towers[1:] + towers[:1]):
        s += pipe(f"M{n(x)} {n(y)}L{n(x2)} {n(y2)}", 12)
        s += group(rect(-8, -9, 16, 18, 3, base, IN) + bolt(0, 0, 3), (x + x2) / 2, (y + y2) / 2, _ + 30)
    for x, y, a in towers:
        s += pipe(f"M112 112L{n(x)} {n(y)}", 13) + group(coil(0, -56, 16, 26, 3), 112, 112, a)
    s += circle(112, 112, 48, M1, OUT) + circle(112, 112, 44, M2, 1.3, M3) + bolts([(x, y) for x, y, _ in around(112, 112, 43, 12, 15)], 3)
    s += bottled_star(112, 112, 33, "shield", 4)
    s += path(polygon([(x, y) for x, y, _ in around(112, 112, 30, 6)]), "none", 1.5, light)
    for x, y, a in towers:
        s += spiral(x, y, 24, 3, 9) + dome(x, y, 9.5, FAMILY["shield"])
        p = lambda d, e: (112 + d * sin((a + e) * pi / 180), 112 - d * cos((a + e) * pi / 180))
        s += zigzag([p(60, 14), p(54, 20), p(50, 12), p(42, 17)], light, 2.2)
    return s
