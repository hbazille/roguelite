"""Two slim engine nacelles seen from above, one on each side of a mount, like those of a fighter. The mount is the only part in
the ship: a metal block with a round orange glass porthole. Two swept arms carry the nacelles in space. Each nacelle is
long, orange, with a pointed nose toward the front, and ends toward the back in metal petals around a sharp spike,
inside a flame that ends in a point.
T1: Thin nacelles, one of them patched, bare arms.
T2: Clean nacelles with a band.
T3: Larger nacelles with a coil around the neck and a gauge, double arms.
T4: A captured star in the mount and a small one in each nacelle, constellations, white and blue fire."""
from kit.shapes import *

SHAPE = ["OXO", "O.O"]


def draw(tier):
    k = Kit(tier)
    paint, w = k.paint("thruster"), {1: 58, 2: 66, 3: 76, 4: 76}[tier]
    s = ""
    for side in (-1, 1):
        x = 176 + side * 128
        s += path(polygon([(176 + side * a, b) for a, b in ((20, 24), (110, 62), (110, 100), (20, 74))]), k.M1, OUT) + path(polygon([(176 + side * a, b) for a, b in ((24, 32), (106, 68), (106, 80), (24, 48))]), k.M2, 0, "none")
        if tier >= 3:
            s += k.pipe(f"M{176+side*30} 70L{176+side*100} 92", 7, k.trim)
        s += k.nozzle(x, 136, w * .84, 84) + k.nacelle(x, 4, 138, w, paint)
        s += rect(x - w / 2 - 2, 66, w + 4, 11, 4, k.K2, IN) + rect(x - w / 2 + 3, 68.5, w * .4, 2.6, 1, k.K3, 0)
        if tier >= 3:
            s += k.cone_coil(x, 122, 146, w * .93, w * .87, 3)
        if tier == 4:
            s += k.bottled_star(x, 98, 12, "thruster", 4) + k.constellation([(x - 10, 56), (x + 2, 34), (x + 12, 52)], 5)
        elif tier == 3:
            s += k.gauge(x, 98, 13, 40 * side)
        else:
            s += "".join(rect(x - 13, y, 26, 5, 2, k.M0, 1.3) for y in (90, 100, 110))
    s += path("M142 4H210L220 18V78L206 92H146L132 78V18Z", k.M1, OUT) + path("M145 10H207L214 20V75L203 86H149L138 75V20Z", k.M2, 0, "none")
    s += k.bottled_star(176, 48, 21 + tier, "thruster", 6) + k.bolts([(145, 17), (207, 17), (145, 79), (207, 79)], 3.6)
    return s + (k.patch(308, 48, 30, 20, 12) + k.patch(206, 82, 24, 16, -20) if tier == 1 else "")
