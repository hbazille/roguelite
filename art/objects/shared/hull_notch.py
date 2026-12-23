"""A gap one tile wide between two parts of the ship, closed by the plain hull, seen from above: the whole tile in space is plated. Drawn with the opening at the top, where the edge
makes a small V. In the middle, a large square iron hatch with a cross brace.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (176, 176)


@hull_paint
def draw(tier):
    a, b = 24, 152  # the tile
    s = '<clipPath id="notch"><rect x="15" y="22" width="146" height="139"/></clipPath>'
    v = lambda d: f"M{a} {a}H{n(a + d)}L{a + 64} {n(a + 64 - d)}L{n(b - d)} {a}H{b}V{b}H{a}Z"
    c = rect(a - 9, a, 146, 137, 0, HULL[5], 0) + "".join(path(v(d), color, 0, "none") for d, color in HULL_BANDS[:3])
    c += path(f"M{a + DEEP} {a}L{a + 64} {a + 64 - DEEP}L{b - DEEP} {a}", w=OUT)
    c += rect(a + 31, a + 50, 66, 66, 8, HULL[4], OUT * .85) + rect(a + 37, a + 56, 54, 54, 5, HULL[5], IN)
    c += path(f"M{a + 42} {a + 61}L{b - 42} {a + 105}M{b - 42} {a + 61}L{a + 42} {a + 105}", w=9) + path(f"M{a + 42} {a + 61}L{b - 42} {a + 105}M{b - 42} {a + 61}L{a + 42} {a + 105}", w=5.5, stroke=HULL[6])
    c += path(f"M{a} {a - 9}V{b}H{b}V{a - 9}", w=OUT) + path(f"M{a - 9} {a - 9}V{b + 9}H{b + 9}V{a - 9}", w=OUT * .85)
    return s + f'<g clip-path="url(#notch)">{c}</g>' + hull_post(a, b) + hull_post(b, b)
