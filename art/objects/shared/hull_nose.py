"""The prow of the ship, seen from above: where the front is a single tile wide, the plain hull ends in a long tapered nose. Same dark steel plate, bright edge and wine red stripe as the
straight piece, which follow the point. The tip is painted wine red, with a round headlight; two creases run along the nose. Drawn pointing to the top, centered on the front side of the tile.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (256, 224)


@hull_paint
def draw(tier):
    x, y = 128, 112
    edge = lambda d: [(x - 64 - d, y), (x - 20 - d * .1, y - d * 3.3), (x + 20 + d * .1, y - d * 3.3), (x + 64 + d, y)]
    s = hull_layers(edge, []) + rect(x - 68, y, 136, 9, 0, HULL[5], 0) + path(f"M{x - 64} {y}H{x + 64}", w=OUT) + path(f"M{x - 64} {y + 9}H{x + 64}", w=OUT * .85)
    tip = [(x - 22.8, y - 92.4), (x + 22.8, y - 92.4), (x + 41, y - 68), (x, y - 56), (x - 41, y - 68)]
    s += path(polygon(tip), HULL[3], OUT * .85) + path(f"M{x - 19} {y - 86}H{x + 19}", w=3, stroke="#C97284")
    s += "".join(path(f"M{x + k * 56} {y - 33}L{x + k * 37} {y - 58}", w=2.4, stroke=HULL[2]) for k in (-1, 1))
    s += rect(x - 26, y - 50, 52, 14, 7, HULL[5], IN) + rect(x - 21, y - 46.500, 42, 7, 3.5, "#FFC94D", 1.4)
    return s + circle(x, y - 74, 7.5, HULL[5], IN) + circle(x, y - 74, 4.2, "#FFE9A8", 0) + hull_post(x - 64, y) + hull_post(x + 64, y)
