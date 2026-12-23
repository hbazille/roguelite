"""A tail fin of the ship, seen from above, on a rear corner: the plain hull of the flank widens and sweeps back in a thick pointed fin, that ends behind the ship. Dark steel plate with a
bright edge, a wine red tip, an iron hinge line and two rivets. Drawn for the right side, with the ship at the top left, the front at the top, and centered on the corner of the tile."""
from kit.shapes import *

PIXELS = (224, 224)
TIERS = (1,)


def draw(tier):
    c = 112
    fin = lambda k: polygon([(c, c - 54), (c + 48 - k, c - 54), (c + 96 - k, c + 14 + k * .5), (c + 96 - k, c + 90 - k * 2), (c + 80 + k * .3, c + 90 - k * 2), (c + 46, c + 48 - k), (c, c + 48 - k)])
    s = path(fin(0), HULL[2], 0, "none") + path(fin(4), HULL[0], 0, "none") + path(fin(9), HULL[1], 0, "none")
    s += path(polygon([(c + 96, c + 40), (c + 96, c + 90), (c + 80, c + 90), (c + 60, c + 64)]), HULL[3], IN) + path(f"M{c + 90} {c + 50}V{c + 82}", w=3, stroke="#B8667A")
    s += path(f"M{c + 15} {c - 54}V{c + 15}H{c}", w=0) + path(f"M{c + 11.5} {c - 54}V{c + 11.5}H{c}", w=9, stroke=INK) + path(f"M{c + 11.5} {c - 54}V{c + 11.5}H{c}", w=5.5, stroke=HULL[3])
    s += path(f"M{c + 30} {c - 34}L{c + 66} {c + 20}V{c + 50}", w=9) + path(f"M{c + 30} {c - 34}L{c + 66} {c + 20}V{c + 50}", w=5, stroke=HULL[6])
    s += path(f"M{c + 48} {c - 54}L{c + 96} {c + 14}V{c + 90}H{c + 80}L{c + 46} {c + 48}H{c}V{c}", w=OUT) + path(f"M{c} {c - 54}V{c}", w=OUT)
    return s + hull_post(c, c)
