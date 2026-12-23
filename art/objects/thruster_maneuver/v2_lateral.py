"""A lateral thruster, three tiles wide, to slide sideways. An orange fuel ball in the center, and two bell
nozzles lying flat, one opening toward the left, one toward the right, with fire inside. Two beams
bolted to the deck hold everything.
Only the fuel ball is inside the ship.
T1: The right nozzle is small and patched.
T2: Two equal nozzles, coils on the throats, a gauge.
T3: Two larger ringed nozzles, longer coils, a gauge and a hand wheel.
T4: A captured star in the center, white and blue fire on both sides."""
from kit.shapes import *

SHAPE = ["OXO"]
EXHAUST = [(0, 0, "west"), (2, 0, "east")]


def draw(tier):
    k = Kit(tier)
    s = k.beam(76, 16, 200, 13) + k.beam(76, 67, 200, 13)
    for side in (-1, 1):
        small = tier == 1 and side == 1
        part = k.pipe("M0 0V100", 22) + k.bell(0, 92, 30, 52 if small else {1: 64, 2: 72, 3: 80, 4: 80}[tier], 58 if small else 70, min(tier, 3))
        part += k.coil(0, 68, 22 + tier * 6, 46, 2 + tier) if tier > 1 else rect(-21, 58, 42, 15, 4, k.K2, IN)
        s += group(part + rect(-20, 86, 40, 13, 4, k.K2, IN), 176, 48, -90 * side)
    if tier == 4:
        return s + k.ring(176, 48, 45, 12, 3, 5) + k.bottled_star(176, 48, 30, "thruster", 5)
    s += k.dome(176, 48, 42, k.paint("thruster")) + path("M137 56Q176 78 215 56", w=10) + path("M137 56Q176 78 215 56", w=6.4, stroke=k.M2) + k.bolts([(153, 64), (199, 64)], 3.4)
    if tier == 1:
        return s + k.patch(190, 32, 30, 20, 20) + k.patch(258, 48, 24, 20, -10)
    return s + (k.gauge(176, 37, 14, 45) if tier == 2 else k.gauge(161, 35, 12, 45) + k.valve(192, 35, 11))
