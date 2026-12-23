"""A thick riveted armored wall seen from above: four heavy plates held together by three clamps. Fills the full width, so that walls line up."""
from kit.shapes import *

PIXELS = (128, 32)


def draw():
    s = rect(1.7, 5, 124.6, 22, 3, M1, OUT) + rect(5, 8.5, 118, 9, 2, M2, 0) + path("M6 9.5H122", w=1.6, stroke=M4)
    for x in (32, 64, 96):
        s += path(f"M{x} 6V26", w=IN)
    for x in (0, 1, 2, 3):
        s += bolt(16.5 + x * 31.7, 17, 4.4)
    for x in (32, 64, 96):
        s += rect(x - 4.5, 3, 9, 26, 3, K2, IN)
    return s
