"""A rocket engine lying flat. A steel combustion chamber in the middle with a fire porthole, two long
orange fuel tanks strapped on its sides, copper pipes feeding the throat, a red hand wheel on top.
The throat is wound with copper coil and opens into a large ribbed bell nozzle toward the bottom,
with fire inside."""
from kit.shapes import *

TILES = (1, 2)


def draw():
    s = bell(48, 142, 36, 84, 68, 2)
    s += pipe("M16 112Q18 136 38 138", 7, (K2, K3)) + pipe("M80 112Q78 136 58 138", 7, (K2, K3))
    s += tank(48, 72, 42, 128, bands=(.1, .9)) + coil(48, 140, 24, 48, 3)
    s += tank(16, 66, 25, 104, FAMILY["thruster"]) + tank(80, 66, 25, 104, FAMILY["thruster"])
    s += pipe("M16 18Q18 5 34 9", 6, (K2, K3)) + pipe("M80 18Q78 5 62 9", 6, (K2, K3))
    s += valve(48, 25, 11) + bottled_star(48, 64, 13, "thruster", 4)
    for y in (94, 101, 108):
        s += rect(35, y, 26, 4, 2, M0, 1.3)
    return s
