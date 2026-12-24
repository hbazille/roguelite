"""The mouse pointer while someone of the crew is chosen: a small brass arrow, whose tip is the point aimed at, and what they will do there."""
from kit.shapes import *

PIXELS = (64, 64)
TIP = 4  # of the arrow, from the left and from the top: the game knows it too


def cursor(sign, color="#3A3340"):
    """`sign` is drawn around 0, 0, in a disc of radius 19."""
    arrow = path(f"M{TIP} {TIP}L{TIP} 33L11 26.500L17 38L23.500 34.500L17.500 23.500L27 22Z", "#F5B92E", OUT * .85) + path("M8 12V23", w=2.6, stroke="#FFF8D2")
    return circle(42, 42, 19, color, OUT * .8) + circle(42, 42, 16.4, "none", 1.6, "#CB9450") + group(sign, 42, 42) + arrow
