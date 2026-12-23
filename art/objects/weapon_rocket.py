"""A launcher with four big steel tubes lying side by side on two girders, bolted to the deck.
A fat rocket with a red nose sticks out of each tube, pointing up. Red band around the tubes,
exhaust vents at the back, a gauge and a red hand wheel on the sides."""
from kit.shapes import *

TILES = (2, 1)


def draw():
    dark, red, light = FAMILY["weapon"]
    s = ""
    for y in (46, 72):
        s += rect(4, y, 216, 12, 3, M1, OUT) + rect(8, y + 2.5, 208, 3, 1.5, M3, 0)
    for x in (43, 89, 135, 181):
        s += rect(x - 14, 84, 28, 9, 3, M0, IN)
        s += rocket(x, 35, 64, 25)
        s += rect(x - 19, 34, 38, 53, 5, M1, OUT) + rect(x - 13, 36, 26, 49, 3, M2, 0) + rect(x - 8, 38, 5, 45, 2, M4, 0)
        s += rect(x - 21, 31, 42, 9, 3, K2, IN) + rect(x - 20.5, 58, 41, 12, 2, red, IN) + rect(x - 15, 60.5, 30, 2.5, 1, light, 0)
        s += path(f"M{x-6} 87V92M{x} 87V92M{x+6} 87V92", w=2, stroke=FAMILY["thruster"][1])
    s += gauge(12, 65, 8.5, -40) + valve(211, 65, 8)
    return s
