"""A large warehouse shelf in the shape of an L, seen from above. Open blue steel frame with bolted
uprights and diagonal braces at both ends. 28 square storage slots: a column 2 wide on
the left and a double row at the bottom.
T1: Worn paint, a wooden plank as a brace, a repair plate.
T2: Clean blue frame, copper joints.
T3: Golden shelves, a winch with a hand wheel at the top.
T4: Night metal frame, a captured star at the top, constellations along the rails."""
from kit.shapes import *

SHAPE = ["X..", "X..", "XXX"]
SLOTS = ([(28.5 + c * 39, 50.5 + r * 39, 0) for r in range(8) for c in range(2)]
         + [(106.5 + c * 39, 284.5 + r * 39, 0) for r in range(2) for c in range(6)])


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    if tier == 4:
        base = k.M2
    s = union([(3, 3, 90, 346), (3, 259, 346, 90)], base, 7) + union([(8.5, 30, 79, 314), (8.5, 264.5, 334, 79.5)], k.M1, 3, IN)
    s += path("M10 8.500H86M96 264H340", w=1.8, stroke=light)
    s += "".join(k.slot(*p) for p in SLOTS)
    # Top end of the column.
    s += path("M12 28L30 9L48 28L66 9L84 28", w=5.5) + path("M12 28L30 9L48 28L66 9L84 28", w=2.8, stroke=k.K2)
    # Right end of the double row.
    brace = "M325 268L341 286L325 304L341 322L325 340"
    s += path(brace, w=5.5) + path(brace, w=2.8, stroke=k.K2)
    for x, y in ((8, 8), (88, 8), (8, 344), (344, 344), (344, 264)):
        s += k.bolt(x, y, 4.4)
    if tier == 1:
        s += group(rect(-40, -5, 80, 10, 2, k.wood[1], IN) + k.bolts([(-34, 0), (34, 0)], 2.6), 48, 18, -8) + k.patch(332, 262, 28, 15, 6)
    elif tier == 2:
        s += "".join(rect(x, y, 14, 10, 3, k.K2, IN) for x, y in ((41, 2), (170, 257), (250, 257)))
    elif tier == 3:
        s += rect(33, 6, 30, 20, 4, k.K2, OUT * .8) + k.valve(48, 16, 6) + "".join(rect(x, 256, 12, 10, 3, k.K2, IN) for x in (150, 210, 270))
    else:
        s += k.bottled_star(48, 17, 9, "storage", 3) + k.constellation([(116, 262), (170, 263), (222, 261), (290, 263), (326, 262)], 4.5)
    return s
