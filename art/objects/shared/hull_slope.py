"""The hollow of a staircase of tiles, filled by the plain hull, seen from above: a large slanted plate at 45 degrees that makes a straight line of the steps. Drawn with the
ship on the left and at the bottom, on the whole tile in space. Same plate, edge and stripe as the straight piece. Between the stripe and the ship, the plate goes on, with a dark triangular
bay behind three thick slats, and three rivets."""
from kit.shapes import *

PIXELS = (176, 176)
TIERS = (1,)


def draw(tier):
    a, b = 24, 152  # the tile
    s = '<clipPath id="tile"><rect x="15" y="24" width="137" height="137"/></clipPath>'
    c = hull_layers(lambda d: [(a + d - 20, a - 20), (b + 20, b - d + 20)], [(a - 20, b + 20)])
    c += rect(a - 9, a, 9, 137, 0, HULL[5], 0) + rect(a - 9, b, 137, 9, 0, HULL[5], 0)  # iron frame, over the floor
    c += path(f"M{a + 5} {a + 14}V{b - 5}H{b - 14}", w=3, stroke=HULL[0])
    c += path(polygon([(a + 17, a + 50), (b - 50, b - 17), (a + 17, b - 17)]), HULL[4], OUT * .85)
    c += "".join(path(f"M{a + 23} {b - 24 - v}H{a + 23 + 44 - v}", w=5.5, stroke=HULL[5]) for v in (0, 12, 24))
    c += "".join(circle(x, y, 3, HULL[2], 1.4) for x, y in ((a + 13, a + 34), (b - 34, b - 13), (a + 68, b - 60)))
    c += path(f"M{a} {a - 9}V{b}H{b + 9}", w=OUT) + path(f"M{a - 9} {a - 9}V{b + 9}H{b + 9}", w=OUT * .85)
    return s + f'<g clip-path="url(#tile)">{c}{hull_seam(a, a, 90)}{hull_seam(b, b)}</g>' + hull_post(a, b)
