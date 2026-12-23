"""A tall steel safe cabinet seen from above, with rounded top and bottom like a boiler. Blue painted
body, riveted steel bands, a round vault wheel at the bottom. 8 square storage slots, 2 by 4."""
from kit.shapes import *

TILES = (1, 2)
SLOTS = [(29 + c * 38, 40 + r * 39, 0) for r in range(4) for c in range(2)]


def draw():
    dark, base, light = FAMILY["storage"]
    s = path("M4 44Q4 4 48 4Q92 4 92 44V180Q92 220 48 220Q4 220 4 180Z", dark, OUT)
    s += path("M8.5 44Q8.5 8.5 48 8.500Q87.5 8.5 87.5 44V180Q87.5 215.5 48 215.500Q8.5 215.5 8.5 180Z", base, 0, "none")
    s += path("M18 24Q30 12 48 12", w=2.6, stroke=light)
    s += rect(7.5, 19, 81, 160, 6, M1, IN)
    s += "".join(slot(*p) for p in SLOTS)
    s += circle(48, 197, 17.5, M2, OUT * .85) + valve(48, 197, 11, K2, 6)
    return s + bolts([(20, 188), (76, 188), (48, 13.5)], 3)
