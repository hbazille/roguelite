"""A twin engine, staggered. An orange fuel ball, held by a metal strap, is the only part inside the ship.
Below it, a short combustion chamber opens into a ribbed bell nozzle toward the bottom. Beside it, to the
right and lower, a second and longer engine. A thick pipe joins both, a fire porthole on each, fire inside
the nozzles.
T1: The short engine is small and patched, bare pipes.
T2: Two clean engines, a gauge on the fuel ball.
T3: Two larger ringed engines, coils on the throats, a hand wheel and a gear on the long one.
T4: A captured star replaces the fuel ball and feeds two engines with white and blue fire."""
from kit.shapes import *

SHAPE = ["X.", "OO", ".O"]
EXHAUST = [(0, 1, "south"), (1, 2, "south")]


def draw(tier):
    k = Kit(tier)
    s = k.pipe("M48 60V130", 18, k.trim) + k.pipe("M48 142H176", 16, k.trim)
    # Short engine.
    s += k.bell(48, 158, 32, {1: 56, 2: 74, 3: 86, 4: 86}[tier], 54, min(tier, 2))
    s += k.tank(48, 132, 46, 62, bands=(.16, .84)) + (k.coil(48, 164, 18, 46, 3) if tier > 1 else "") + k.bottled_star(48, 132, 11 + tier, "thruster", 4)
    # Long engine.
    s += k.bell(176, 262, 38, {1: 74, 2: 82, 3: 90, 4: 90}[tier], 76, min(tier, 3))
    s += k.tank(176, 194, 54, 146, bands=(.1, .9)) + k.coil(176, 262, {1: 18, 2: 28, 3: 34, 4: 34}[tier], 54, {1: 2, 2: 3, 3: 4, 4: 4}[tier]) + k.bottled_star(176, 164, 14 + tier, "thruster", 5)
    if tier == 1:
        s += k.patch(180, 216, 34, 24, 9) + k.patch(64, 156, 24, 16, -12)
    elif tier == 2:
        s += "".join(rect(161, y, 30, 5, 2, k.M0, 1.3) for y in (204, 214, 224))
    elif tier == 3:
        s += k.gear(176, 216, 19, 9, .3)
    else:
        s += k.constellation([(168, 198), (184, 210), (170, 226), (182, 240)], 6)
    # Fuel ball.
    if tier == 4:
        return s + k.ring(48, 48, 45, 14, 3, 5) + k.bottled_star(48, 48, 31, "thruster", 5)
    s += k.dome(48, 48, 43, k.paint("thruster")) + path("M8 56Q48 78 88 56", w=10) + path("M8 56Q48 78 88 56", w=6.4, stroke=k.M2) + k.bolts([(24, 64), (72, 64)], 3.4)
    return s + {1: k.patch(62, 32, 32, 22, 20), 2: k.gauge(48, 37, 14, 40), 3: k.gauge(33, 35, 12, 45) + k.valve(64, 35, 11)}[tier]
