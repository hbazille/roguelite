"""A wide engine cluster in the shape of an upside-down T, for the stern of a large ship. One big orange fuel
tank at the top feeds a thick horizontal manifold, which carries three bell nozzles in a row opening
toward the bottom, with fire inside.
Only the tank is inside the ship.
T1: Two nozzles only, the right one is closed by a plate.
T2: Three nozzles.
T3: Three larger ringed nozzles with coils, gauges on the manifold.
T4: A captured star in the tank, three nozzles with white and blue fire, constellations on the manifold."""
from kit.shapes import *

SHAPE = [".X.", "OOO"]
EXHAUST = [(0, 1, "south"), (1, 1, "south"), (2, 1, "south")]


def draw(tier):
    k = Kit(tier)
    s = ""
    for i, x in enumerate((48, 176, 304)):
        if tier == 1 and i == 2:
            s += rect(x - 26, 150, 52, 22, 5, k.M1, OUT) + k.bolts([(x - 17, 163), (x + 17, 163)], 3.4) + group(rect(-30, -6, 60, 12, 2, k.wood[1], IN), x, 160, -14)
            continue
        s += k.bell(x, 146, 40, {1: 74, 2: 80, 3: 88, 4: 88}[tier], 64, min(tier, 3))
        if tier > 1:
            s += k.coil(x, 156, 20, 52, 3)
    s += k.pipe("M150 60V124", 12, k.trim) + k.pipe("M202 60V124", 12, k.trim) + rect(158, 90, 36, 34, 3, k.M1, OUT)
    s += rect(5, 116, 342, 34, 15, k.M1, OUT) + rect(13, 121, 326, 14, 7, k.M2, 0) + rect(20, 123.5, 312, 4, 2, k.M4 if tier < 4 else k.M3, 0)
    s += "".join(rect(x, 113, 11, 40, 4, k.K2, IN) for x in (86, 124, 217, 255))
    if tier == 4:
        s += k.ring(176, 50, 46, 14, 3, 5) + k.bottled_star(176, 50, 32, "thruster", 5) + k.constellation([(20, 138), (38, 128), (56, 140), (76, 130)], 5) + k.constellation([(276, 130), (296, 140), (314, 128), (332, 138)], 5)
    else:
        s += k.tank(176, 52, 78, 98, k.paint("thruster"), bands=(.2, .8)) + k.bottled_star(176, 52, 15 + tier, "thruster", 5)
        if tier == 1:
            s += k.patch(192, 80, 30, 20, -12)
        s += k.valve(176, 133, 12) if tier < 3 else k.gauge(156, 133, 12, 40) + k.gauge(196, 133, 12, -20)
    return s
