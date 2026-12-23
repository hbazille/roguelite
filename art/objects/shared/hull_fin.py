"""A tail fin of the ship, seen from above, on a rear corner: the plain hull of the flank widens and sweeps back in a thick pointed fin, that ends behind the ship. Dark steel plate with a
bright edge, a wine red tip, an iron hinge line and two rivets. Drawn for the right side, with the ship at the top left, the front at the top, and centered on the corner of the tile.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (224, 224)


@hull_paint
def draw(tier):
    c = 112
    fin = lambda k: polygon([(c, c - 54), (c + 28 - k, c - 54), (c + 82 - k, c + 12 + k * .5), (c + 82 - k, c + 88 - k * 2), (c + 66 + k * .3, c + 88 - k * 2), (c + 32, c + 28 - k), (c, c + 28 - k)])
    s = path(fin(0), HULL[2], 0, "none") + path(fin(3), HULL[0], 0, "none") + path(fin(6.5), HULL[1], 0, "none")
    s += path(polygon([(c + 82, c + 38), (c + 82, c + 88), (c + 66, c + 88), (c + 47.500, c + 55)]), HULL[3], IN) + path(f"M{c + 76.500} {c + 48}V{c + 80}", w=3, stroke="#C97284")
    s += path(f"M{c + 6.500} {c - 54}V{c + 6.500}H{c}", w=5.8) + path(f"M{c + 6.500} {c - 54}V{c + 6.500}H{c}", w=2.4, stroke=HULL[3])
    s += path(f"M{c + 24} {c - 30}L{c + 56} {c + 14}V{c + 42}", w=8) + path(f"M{c + 24} {c - 30}L{c + 56} {c + 14}V{c + 42}", w=4.4, stroke=HULL[6])
    s += path(f"M{c + 28} {c - 54}L{c + 82} {c + 12}V{c + 88}H{c + 66}L{c + 32} {c + 28}H{c}V{c}", w=OUT) + path(f"M{c} {c - 54}V{c}", w=OUT)
    return s + hull_post(c, c)
