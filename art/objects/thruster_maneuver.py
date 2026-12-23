"""A small steering thruster. A round orange fuel ball held by a steel strap, copper pipes going down to
short bell nozzles that open toward the bottom, with fire inside. A steel beam bolted to the deck
holds everything.
T1: One single nozzle in the middle, a repair plate on the ball.
T2: Two nozzles, a small gauge.
T3: Two larger ringed golden nozzles, a gauge and a hand wheel.
T4: Three nozzles with white and blue fire, a captured star instead of the fuel ball."""
from kit.shapes import *

SHAPE = ["X"]


def draw(tier):
    k = Kit(tier)
    copper = (k.K2, k.K2, k.K3)
    places = {1: [48], 2: [24, 72], 3: [24, 72], 4: [17, 48, 79]}[tier]
    s = "".join(k.bell(x, 56, 18, {1: 46, 2: 34, 3: 42, 4: 29}[tier], 32, 2 if tier == 3 else 1) for x in places)
    s += k.beam(4, 46, 88, 14) + k.bolts([(12, 53), (84, 53)], 3)
    if tier > 1:
        s += k.pipe("M34 20Q16 20 18 50", 7, copper) + k.pipe("M62 20Q80 20 78 50", 7, copper)
    if tier == 4:
        return s + k.bottled_star(48, 31, 21, "thruster", 5)
    s += k.dome(48, 30, 26, k.paint("thruster")) + path("M22.5 32Q48 44 73.5 32", w=8.5) + path("M22.5 32Q48 44 73.5 32", w=5.2, stroke=k.M2) + k.bolt(48, 38, 3.4)
    if tier == 1:
        return s + k.patch(56, 18, 22, 15, 20)
    return s + (k.gauge(48, 18, 8, 45) if tier == 2 else k.gauge(38, 19, 8, 45) + k.valve(60, 20, 7))
