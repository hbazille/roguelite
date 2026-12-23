"""A tall steel safe cabinet seen from above, with rounded top and bottom like a boiler. Blue painted
body, riveted steel bands, a round vault wheel at the bottom. 8 square storage slots, 2 by 4.
T1: Worn paint, a three-spoke wheel, a repair plate at the top.
T2: Clean blue paint, a copper wheel.
T3: Golden frame, a double wheel, a pressure gauge at the top.
T4: Night metal body, a captured star in the vault door, constellations on the ends."""
from kit.shapes import *

SHAPE = ["X", "X"]
SLOTS = [(29 + c * 38, 40 + r * 39, 0) for r in range(4) for c in range(2)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    if tier == 4:
        dark, base = k.M1, k.M2
    s = path("M4 44Q4 4 48 4Q92 4 92 44V180Q92 220 48 220Q4 220 4 180Z", dark, OUT)
    s += path("M8.500 44Q8.500 8.500 48 8.500Q87.500 8.500 87.500 44V180Q87.500 215.500 48 215.500Q8.500 215.500 8.500 180Z", base, 0, "none")
    s += path("M18 24Q30 12 48 12", w=2.6, stroke=light)
    s += rect(7.5, 19, 81, 160, 6, k.M1, IN) + (path("M10.500 176V22H85.500V176Z", w=1.4, stroke=k.M4) if tier > 2 else "")
    s += "".join(k.slot(*p) for p in SLOTS)
    if tier == 4:
        s += k.bottled_star(48, 197, 13, "storage", 4)
        return s + k.constellation([(16, 184), (22, 196), (30, 206)], 4) + k.constellation([(80, 184), (74, 196), (66, 206)], 4) + star(48, 13.5, 5)
    s += circle(48, 197, 17.5, k.M2, OUT * .85) + k.valve(48, 197, 11, k.K2, {1: 3, 2: 6, 3: 8}[tier])
    s += k.bolts([(20, 188), (76, 188)], 3)
    return s + (k.patch(60, 13, 24, 12, 10) if tier == 1 else k.bolt(48, 13.5, 3) if tier == 2 else k.gauge(48, 12.5, 8, 40))
