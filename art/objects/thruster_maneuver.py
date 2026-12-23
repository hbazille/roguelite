"""A small steering thruster. One round orange fuel ball held by a steel strap, two copper pipes going
down to two short bell nozzles that open toward the bottom, with fire inside. A steel beam bolted
to the deck holds everything."""
from kit.shapes import *

TILES = (1, 1)


def draw():
    s = bell(24, 56, 18, 36, 32, 1) + bell(72, 56, 18, 36, 32, 1)
    s += rect(4, 46, 88, 14, 4, M1, OUT) + rect(8, 49, 80, 3.5, 1.7, M3, 0) + bolts([(12, 54), (84, 54)], 3)
    s += pipe("M34 20Q16 20 18 50", 7, (K2, K3)) + pipe("M62 20Q80 20 78 50", 7, (K2, K3))
    s += dome(48, 30, 26, FAMILY["thruster"]) + path("M22.5 32Q48 44 73.5 32", w=8.5) + path("M22.5 32Q48 44 73.5 32", w=5.2, stroke=M2)
    return s + bolt(48, 38, 3.4) + gauge(48, 18, 8, 45)
