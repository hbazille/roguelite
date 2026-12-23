"""A heavy laser turret seen from above, three tiles long, shaped like a spear. A red armored housing with a round
red glass, narrow at the front, turns on a large bolted ring at the bottom. Long barrels, wide at the
breech and narrow at the muzzle, point up and end in a sharp red crystal. On both sides of the turret, glass energy cells
glow red in cradles, shorter toward the outside. Only the turret is in the ship.
T1: One patched barrel, one cell per side, a repair plate on the housing.
T2: Two barrels side by side that come closer at the tip, two cells per side.
T3: Three golden barrels, the middle one longer, three cells per side.
T4: Two open blades close to a point around floating star crystals, smaller and smaller toward the tip, a captured star in the housing."""
from kit.shapes import *

SHAPE = [".O.", ".O.", "OXO"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    s = k.beam(6, 282, 340, 12) + k.beam(6, 328, 340, 12)
    for side in (-1, 1):
        if tier == 4:
            s += k.bottled_star(176 + side * 128, 306, 30, "weapon", 8)
            continue
        for d, h in {1: ((118, 80),), 2: ((104, 86), (144, 64)), 3: ((94, 90), (124, 74), (154, 58))}[tier]:
            x, w = 176 + side * d, {1: 38, 2: 34, 3: 26}[tier]
            s += rect(x - w / 2, 346 - h, w, h, 8, dark, OUT) + rect(x - w / 2 + 5, 358 - h, w - 10, h - 24, 4, red, 0) + rect(x - w / 2 + 7, 361 - h, 4, h - 40, 2, light, 0)
            s += rect(x - w / 2 - 2, 344 - h, w + 4, 13, 4, k.K2, IN) + rect(x - w / 2 - 2, 335, w + 4, 12, 4, k.K2, IN)
    s += k.ring(176, 282, 65, 18, 3.2)
    if tier == 1:
        s += k.barrel(176, 4, 246, 20, 46, 4) + k.patch(177, 150, 38, 26, 6)
    elif tier == 2:
        s += group(k.barrel(0, -240, 0, 17, 38, 3, 6), 155, 246, 3) + group(k.barrel(0, -240, 0, 17, 38, 3, 6), 197, 246, -3)
    elif tier == 3:
        s += k.barrel(142, 74, 246, 15, 34, 2, 5) + k.barrel(210, 74, 246, 15, 34, 2, 5) + k.barrel(176, 3, 246, 19, 42, 4, 6)
    else:
        s += path("M176 10L204 240H148Z", red, 0, "none", 'opacity=".4"')
        for i, y in enumerate((62, 96, 134, 176, 222)):
            r = 11 + i * 3
            s += path(f"M176 {y-r*1.2}L{176+r*.62} {y}L176 {y+r*1.1}L{176-r*.62} {y}Z", red, IN) + path(f"M176 {y-r*1.2}V{y+r*1.1}L{n(176-r*.62)} {y}Z", light, 0, "none") + star(176, y, r * .62)
        for side in (-1, 1):
            at = lambda pts: polygon([(176 + side * a, b) for a, b in pts])
            s += path(at([(1, 4), (30, 84), (46, 246), (24, 246), (15, 100)]), k.M2, OUT) + path(at([(12, 46), (25, 92), (36, 236)])[:-1], w=2.6, stroke=k.M3)
            s += k.constellation([(176 + side * a, b) for a, b in ((25, 112), (31, 150), (32, 190))], 5)
    s += k.taper(176, 226, 246, 84, 104, k.M1)
    s += k.hull(176, 288, 112, 112) + k.bottled_star(176, 284, 22 + tier, "weapon", 6)
    s += "".join(rect(176 + d - 3, 324, 6, 14, 2, INK, 0) for d in (-18, -6, 6, 18))
    if tier == 1:
        s += k.patch(212, 316, 28, 18, 34)
    return s + (k.constellation([(136, 310), (148, 330), (166, 326)], 4) + k.constellation([(216, 310), (204, 330), (186, 326)], 4) if tier == 4 else "")
