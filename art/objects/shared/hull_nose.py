"""The prow of the ship, seen from above: where the front is a single tile wide, the plain hull ends in a long tapered nose. Same dark steel plate, bright edge and wine red stripe as the
straight piece, which follow the point. The tip is painted wine red, with a round headlight; two creases run along the nose. Drawn pointing to the top, centered on the front side of the tile."""
from kit.shapes import *

PIXELS = (256, 224)
TIERS = (1,)


def draw(tier):
    x, y = 128, 112
    edge = lambda d: [(x - 64 - d, y), (x - 20 - d * .1, y - d * 2.05), (x + 20 + d * .1, y - d * 2.05), (x + 64 + d, y)]
    s = hull_layers(edge, []) + rect(x - 68, y, 136, 9, 0, HULL[5], 0) + path(f"M{x - 64} {y}H{x + 64}", w=OUT) + path(f"M{x - 64} {y + 9}H{x + 64}", w=OUT * .85)
    tip = [(x - 24.8, y - 98.4), (x + 24.8, y - 98.4), (x + 43, y - 71), (x, y - 58), (x - 43, y - 71)]
    s += path(polygon(tip), HULL[3], OUT * .85) + path(f"M{x - 21} {y - 92}H{x + 21}", w=3, stroke="#B8667A")
    s += "".join(path(f"M{x + k * 58} {y - 37}L{x + k * 36} {y - 62}", w=2.4, stroke=HULL[2]) for k in (-1, 1))
    s += rect(x - 26, y - 51, 52, 14, 7, HULL[5], IN) + rect(x - 21, y - 47.500, 42, 7, 3.5, "#FFC94D", 1.4)
    return s + circle(x, y - 78, 8, HULL[5], IN) + circle(x, y - 78, 4.6, "#FFE9A8", 0) + hull_post(x - 64, y) + hull_post(x + 64, y)
