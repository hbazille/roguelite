"""A gap one tile wide between two parts of the ship, closed by the plain hull, seen from above: the whole tile in space is plated. Drawn with the opening at the top, where the edge
makes a small V. In the middle, a large square iron hatch with a cross brace."""
from kit.shapes import *

PIXELS = (176, 176)
TIERS = (1,)


def draw(tier):
    a, b = 24, 152  # the tile
    s = '<clipPath id="notch"><rect x="15" y="22" width="146" height="139"/></clipPath>'
    v = lambda d: f"M{a} {a}H{n(a + d)}L{a + 64} {n(a + 64 - d)}L{n(b - d)} {a}H{b}V{b}H{a}Z"
    c = rect(a - 9, a, 146, 137, 0, HULL[5], 0) + "".join(path(v(d), color, 0, "none") for d, color in HULL_BANDS[:3])
    c += path(f"M{a + 48} {a}L{a + 64} {a + 16}L{b - 48} {a}", w=OUT)
    c += rect(a + 24, a + 34, 80, 74, 8, HULL[4], OUT * .85) + rect(a + 30, a + 40, 68, 62, 5, HULL[5], IN)
    c += path(f"M{a + 34} {a + 44}L{b - 34} {a + 98}M{b - 34} {a + 44}L{a + 34} {a + 98}", w=9) + path(f"M{a + 34} {a + 44}L{b - 34} {a + 98}M{b - 34} {a + 44}L{a + 34} {a + 98}", w=5.5, stroke=HULL[6])
    c += path(f"M{a} {a - 9}V{b}H{b}V{a - 9}", w=OUT) + path(f"M{a - 9} {a - 9}V{b + 9}H{b + 9}V{a - 9}", w=OUT * .85)
    return s + f'<g clip-path="url(#notch)">{c}</g>' + hull_post(a, b) + hull_post(b, b)
