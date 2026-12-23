"""A corner thruster in the shape of an L, for the corner of a ship. An orange fuel ball sits in the angle.
One bell nozzle opens toward the top, another toward the right, with fire inside, joined to the ball
by thick pipes.
Only the fuel ball is inside the ship.
T1: The right nozzle is small and patched, a thin pipe.
T2: Two equal nozzles, a gauge on the ball.
T3: Two larger ringed nozzles, coils on the pipes, a hand wheel.
T4: A captured star in the angle, white and blue fire."""
from kit.shapes import *

SHAPE = ["O.", "XO"]
EXHAUST = [(0, 0, "north"), (1, 1, "east")]


def draw(tier):
    k = Kit(tier)
    s = ""
    for turn in (180, -90):
        small = tier == 1 and turn == -90
        part = k.pipe("M0 0V110", 13 if small else 20) + k.bell(0, 92, 30, 56 if small else {1: 72, 2: 78, 3: 88, 4: 88}[tier], 60 if small else 70, min(tier, 3))
        part += k.coil(0, 66, 40, 44, 5) if tier > 2 else rect(-19, 58, 38, 12, 4, k.K2, IN)
        s += group(part + rect(-20, 84, 40, 13, 4, k.K2, IN), 48, 176, turn)
    if tier == 4:
        return s + k.ring(48, 176, 44, 12, 3, 5) + k.bottled_star(48, 176, 30, "thruster", 5)
    s += k.dome(48, 176, 42, k.paint("thruster")) + path("M9 184Q48 206 87 184", w=10) + path("M9 184Q48 206 87 184", w=6.4, stroke=k.M2) + k.bolts([(24, 192), (72, 192)], 3.4)
    if tier == 1:
        return s + k.patch(60, 160, 30, 20, 20)
    return s + (k.gauge(48, 166, 14, 45) if tier == 2 else k.gauge(33, 164, 12, 45) + k.valve(64, 164, 11))
