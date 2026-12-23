"""A mechanical mainframe computer. A tall steel cabinet with two spinning tape reels at the top, a big
violet lens, a row of small lamps, and a telephone switchboard with loose plugged cables. At the
bottom, a typewriter keyboard sticks out, with a strip of printed paper coming out above it.
Steel body, violet only on the lens and lamps."""
from kit.shapes import *

TILES = (1, 2)


def draw():
    dark, base, light = FAMILY["nerve"]
    s = rect(9, 3, 78, 156, 9, M1, OUT) + rect(14, 8, 68, 146, 6, M2, 1.3, extra="") + bolts([(17, 11), (79, 11)], 2.6)
    s += path("M30 47Q48 60 66 47", w=5.5) + path("M30 47Q48 60 66 47", w=2.8, stroke=LEATHER)
    for x in (30, 66):
        s += circle(x, 32, 16, K2, OUT * .8) + circle(x, 32, 12.5, LEATHER, IN) + circle(x, 32, 6.5, CREAM, IN)
        s += "".join(circle(px, py, 1.5, INK, 0) for px, py, _ in around(x, 32, 3.7, 3))
    s += bottled_star(48, 76, 13, "nerve", 4)
    for i, x in enumerate((22, 74)):
        for y in (66, 76, 86):
            s += lamp(x, y, 3.4, light if (y // 10 + i) % 2 else base)
    # Switchboard.
    s += rect(18, 101, 60, 38, 4, M0, IN)
    for row in range(3):
        for col in range(5):
            s += circle(26 + col * 11, 109 + row * 11, 2.6, K2, 1)
    s += cable("M26 109Q34 136 48 120", "#D8343A", 2.6) + cable("M70 109Q74 134 59 131", base, 2.6) + cable("M37 131Q44 144 48 109", "#FFD23F", 2.6)
    # Printer paper and keyboard.
    s += rect(4, 164, 88, 56, 9, M1, OUT) + rect(9, 169, 78, 46, 6, M2, 1.3)
    s += rect(27, 146, 42, 30, 2, CREAM, IN) + path("M32 152H62M32 157H56M32 162H64M32 167H52", w=1.4, stroke=INK) + rect(20, 171, 56, 6, 3, K2, IN)
    for row in range(3):
        for col in range(6):
            x, y = 17 + col * 12.4, 184 + row * 11.5
            s += circle(x, y + 1, 4.7, INK, 0) + circle(x, y - .3, 4.3, base if (row, col) in ((0, 5), (2, 0)) else CREAM, 1.3)
    return s
