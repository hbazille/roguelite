"""A twin laser seen from above, like the two guns of a fighter. Two pointed barrels, on the left and on the right, wide at the
breech and narrow at the muzzle, each end in a sharp red crystal. Each starts from a red armored housing, narrow at the front. A
thick metal bridge joins both to a central energy core with a round red glass, the only part in the ship.
T1: Thin barrels with one ring, a small core, a repair plate.
T2: Barrels with a coil at the breech, pipes on the bridge.
T3: Two barrels on each side, the outer one shorter, gauges and a gear around the core.
T4: Each barrel is a pair of blades closing to a point around star crystals, a captured star in the core."""
from kit.shapes import *

SHAPE = ["O.O", "OXO"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    s = path("M60 152H292L300 168V200L284 214H68L52 200V168Z", k.M1, OUT) + path("M64 158H288L293 170V184H59V170Z", k.M2, 0, "none") + path("M100 206H252", w=IN)
    if tier > 1:
        s += k.pipe("M80 146H272", 8, k.trim)
    if tier == 3:
        s += k.gear(176, 176, 47, 16, .3)
    for side in (-1, 1):
        x = 176 + side * 128
        if tier == 4:
            s += path(f"M{x} 8L{x+20} 142H{x-20}Z", red, 0, "none", 'opacity=".4"')
            for i, y in enumerate((52, 80, 112)):
                r = 11 + i * 3
                s += path(f"M{x} {n(y-r*1.2)}L{n(x+r*.62)} {y}L{x} {n(y+r*1.1)}L{n(x-r*.62)} {y}Z", red, IN) + star(x, y, r * .7)
            for t in (-1, 1):
                at = lambda pts: polygon([(x + t * a, b) for a, b in pts])
                s += path(at([(1, 4), (26, 62), (38, 146), (20, 146), (12, 66)]), k.M2, OUT) + path(at([(12, 38), (22, 70), (30, 138)])[:-1], w=2.4, stroke=k.M3)
        elif tier == 3:
            s += k.barrel(x + side * 22, 48, 146, 13, 28, 1, 3) + k.barrel(x - side * 12, 3, 146, 17, 38, 2, 5)
        else:
            s += k.barrel(x, 3, 146, 17, 36 + tier * 3, 2 if tier == 1 else 2, 0 if tier == 1 else 4)
        s += k.hull(x, 174, 90, 92) + k.bottled_star(x, 174, 14 + tier, "weapon", 5)
    s += k.ring(176, 176, 38, 12, 3) + k.bottled_star(176, 176, 18 + tier * 2, "weapon", 5)
    if tier == 1:
        s += k.patch(112, 186, 32, 20, 8) + k.patch(306, 104, 26, 18, -10)
    if tier in (2, 3):
        s += k.gauge(112, 184, 12, -30) + k.gauge(240, 184, 12, 40)
    if tier == 4:
        s += k.constellation([(100, 170), (112, 184), (126, 168)], 5) + k.constellation([(226, 168), (240, 184), (252, 170)], 5)
    return s
