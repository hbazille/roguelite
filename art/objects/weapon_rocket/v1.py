"""A heavy missile launcher seen from above, shaped like an arrowhead. In the center, one big armored launch tube; the sharp red nose
of a missile sticks out of it toward the top. Two swept armored wings, red with a metal edge, start from the tube and
go back toward the sides; they carry small missile tubes. At the back, the tube is fixed on a thick bolted
metal mount, the only part in the ship.
T1: One missile only, bare patched wings.
T2: One small missile on each wing.
T3: Two small missiles on each wing, the outer one lower, golden collars.
T4: One obsidian missile with a star on its body, a captured star on each wing, constellations."""
from kit.shapes import *

SHAPE = [".O.", "OOO", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    s = ""
    for side in (-1, 1):
        at = lambda pts: polygon([(176 + side * a, b) for a, b in pts])
        for d, top in {1: (), 2: ((88, 118),), 3: ((74, 115), (114, 134)), 4: ()}[tier]:
            s += k.rocket(176 + side * d, top + 40, 80, 24)
        s += path(at([(30, 134), (56, 144), (172, 204), (172, 226), (150, 234), (30, 234)]), k.M1, OUT) + path(at([(30, 150), (52, 156), (150, 208), (150, 226), (30, 226)]), dark, IN)
        s += path(at([(36, 160), (52, 164), (140, 210), (140, 219), (36, 219)]), red, 0, "none") + path(at([(50, 143), (164, 203)]), w=3, stroke=k.M4 if tier < 4 else k.M3)
        for d, top in {1: (), 2: ((88, 118),), 3: ((74, 115), (114, 134)), 4: ()}[tier]:
            s += rect(176 + side * d - 17, top + 48, 34, 13, 4, k.K2, IN) + rect(176 + side * d - 13, top + 61, 26, 226 - top - 61, 3, k.M1, IN) + rect(176 + side * d - 8, top + 65, 5, 226 - top - 70, 2, k.M3, 0)
        if tier == 4:
            s += k.bottled_star(176 + side * 82, 200, 17, "weapon", 5) + k.constellation([(176 + side * a, b) for a, b in ((112, 206), (126, 222), (142, 212))], 4)
        s += k.bolts([(176 + side * 161, 216)], 3.6)
        if tier == 1:
            s += path(at([(80, 176), (80, 226)])[:-1])
    # Mount, then the main tube and its missile.
    s += path("M144 266H208L222 284V336L212 347H140L130 336V284Z", k.M1, OUT) + path("M147 270H205L217 286V318H135V286Z", k.M2, 0, "none") + rect(150, 304, 52, 28, 5, k.M0, IN) + "".join(rect(157, y, 38, 4, 2, k.K2, 1.3) for y in (310, 317, 324)) + k.bolts([(139, 300), (213, 300), (139, 336), (213, 336)], 4)
    s += k.rocket(176, {1: 84, 2: 78, 3: 78, 4: 78}[tier], {1: 136, 2: 150, 3: 150, 4: 150}[tier], {1: 46, 2: 52, 3: 56, 4: 58}[tier])
    s += path("M138 128L150 112H202L214 128V270L206 290H146L138 270Z", k.M1, OUT) + path("M144 131L153 118H199L208 131V268L201 284H151L144 268Z", k.M2, 0, "none") + path("M153 134V262", w=5, stroke=k.M4 if tier < 4 else k.M3)
    s += rect(132, 118, 88, 14, 5, k.K2, IN) + rect(138, 121, 40, 3, 1, k.K3, 0) + rect(134, 252, 84, 15, 4, dark, IN) + rect(138, 255, 76, 5, 2, red, 0)
    s += k.bottled_star(176, 196, 20 + tier * 2, "weapon", 6)
    if tier == 1:
        s += k.patch(196, 236, 32, 22, 14) + k.patch(82, 208, 30, 18, 24)
    if tier == 3:
        s += rect(132, 146, 88, 12, 4, k.K2, IN) + k.gauge(176, 238, 11, 40)
    if tier == 4:
        s += k.constellation([(152, 152), (166, 142), (184, 154), (200, 142)], 5)
    return s + k.bolts([(148, 276), (204, 276)], 3.4)
