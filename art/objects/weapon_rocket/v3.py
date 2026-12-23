"""A missile battery seen from above, on a block of four tiles, with its loader behind on the left. Launch tubes stand side by side,
longer in the middle and shorter at the sides, so that the red noses of the missiles draw an arrowhead pointing up. A thick red
armored chevron with a metal edge holds the tubes. Behind, one tile long, an automatic loader: an armored
feed with a hatch and a round red glass, the only part in the ship.
T1: Two missiles in the middle, the side tubes are closed by plates, a repair plate.
T2: Four missiles.
T3: Five missiles, golden collars, a gauge on the loader.
T4: Three large obsidian missiles with a star, constellations on the chevron, a captured star in the loader."""
from kit.shapes import *

SHAPE = ["OO", "OO", "X."]


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    # Loader.
    s = k.beam(12, 200, 13, 136) + k.beam(71, 200, 13, 136)
    s += path("M20 228H76L88 248V322L76 346H20L8 322V248Z", k.M1, OUT) + path("M24 234H72L81 250V320L72 339H24L15 320V250Z", k.M2, 0, "none")
    s += k.bottled_star(48, 278, 17 + tier, "weapon", 6) + (k.gauge(48, 322, 12, 40) if tier == 3 else "".join(rect(30, y, 36, 5, 2, k.M0, 1.3) for y in (314, 324)))
    # Tubes and missiles.
    count, pitch = {1: (4, 53), 2: (4, 53), 3: (5, 43), 4: (3, 70)}[tier]
    w = pitch - 9
    for i in range(count):
        d = i - (count - 1) / 2
        x, top = 112 + d * pitch, 3 + abs(d) * {4: 40, 5: 27, 3: 44}[count] - (20 if count == 4 else 0)
        if tier == 1 and i in (0, 3):
            s += rect(x - w / 2, top + 56, w, 214 - top - 56, 5, k.M1, OUT) + group(rect(-w * .55, -6, w * 1.1, 12, 2, k.wood[1], IN), x, top + 72, 12)
            continue
        s += k.rocket(x, top + 66, 132, w * .72)
        s += rect(x - w / 2, top + 62, w, 214 - top - 62, 5, k.M1, OUT) + rect(x - w * .32, top + 68, w * .64, 200 - top - 62, 3, k.M2, 0) + rect(x - w * .24, top + 72, w * .14, 190 - top - 62, 2, k.M4 if tier < 4 else k.M3, 0)
        s += rect(x - w / 2 - 2, top + 58, w + 4, 13, 4, k.K2, IN) + rect(x - w / 2 + 2, top + 61, w * .5, 3, 1, k.K3, 0)
    # Chevron.
    s += path("M112 118L218 176V206L206 218H18L6 206V176Z", k.M1, OUT) + path("M112 134L206 184V202L200 208H24L18 202V184Z", dark, IN) + path("M112 143L198 189V200H26V189Z", red, 0, "none")
    s += path("M14 178L112 125L210 178", w=3, stroke=k.M4 if tier < 4 else k.M3) + k.bolts([(20, 194), (204, 194)], 3.6) + k.bottled_star(112, 178, 13 + tier, "weapon", 4)
    if tier == 1:
        s += k.patch(166, 188, 32, 20, 18)
    if tier == 4:
        s += k.constellation([(46, 194), (62, 184), (78, 194)], 5) + k.constellation([(146, 194), (162, 184), (178, 194)], 5)
    return s
