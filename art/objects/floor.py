"""The standard white tile: cream enamel plate, thin frame, one rivet in each corner. Drawn plain, so that
machines stand out. There is only one: every tile of the ship is identical, so it has no tier."""
from kit.shapes import *

PIXELS = (128, 128)
TIERS = (1,)


def draw(tier):
    s = rect(0, 0, 128, 128, 0, "#C4B8A2", 0) + rect(1.5, 1.5, 125, 125, 8, "#F6F0E2", 0)
    s += path("M10 2H118Q126 2 126 10V118Q126 126 118 126H10Q2 126 2 118V10Q2 2 10 2Z", "none", 1.6, "#A3957F")
    s += rect(9, 9, 110, 110, 6, "#EFE7D5", 0) + rect(11, 11, 106, 106, 5, "#F6F0E2", 0)
    return s + "".join(circle(x, y, 3, "#DCD0BA", 1.2, "#A3957F") for x in (9, 119) for y in (9, 119))
