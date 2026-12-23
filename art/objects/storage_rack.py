"""A wide steel warehouse shelf seen from above. Open blue steel frame with diagonal braces at both ends,
bolted uprights, and a leather strap along the front. 10 square storage slots, 5 by 2."""
from kit.shapes import *

TILES = (2, 1)
SLOTS = [(36 + c * 38, 26 + r * 39, 0) for r in range(2) for c in range(5)]


def draw():
    dark, base, light = FAMILY["storage"]
    s = ""
    for y in (4, 80):
        s += rect(3, y, 218, 9, 3, base, OUT) + path(f"M8 {y+2.5}H216", w=1.6, stroke=light)
    for x, d in ((3, "M9 14L16 44L9 78"), (209, "M215 14L208 44L215 78")):
        s += rect(x, 4, 12, 85, 3, base, OUT) + path(d, w=2.2, stroke=dark)
    s += rect(15, 6, 194, 79, 2, M1, IN)
    s += "".join(slot(*p) for p in SLOTS)
    s += rect(4, 85, 216, 7, 3, LEATHER, IN) + path("M8 88.500H216", w=1.2, stroke="#D9A066", extra='stroke-dasharray="4 4"')
    s += rect(103, 82, 18, 12, 3, K2, IN)
    return s + bolts([(9, 9), (215, 9), (9, 84), (215, 84)], 3.4)
