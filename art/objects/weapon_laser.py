"""A heavy laser turret, three tiles long. A red armored turret house with a hatch and vents turns on a
large bolted ring at the bottom. Long thick barrels wound with copper coils point up, with red
glowing muzzles. On both sides of the turret, glass energy cells glow red in steel cradles.
T1: One patched barrel, one small cell per side, bare house with a repair plate.
T2: Two barrels side by side, two cells per side.
T3: Three golden barrels, the middle one longer, three cells per side.
T4: Two open rails hold a line of floating star crystals that grow toward the muzzle, a captured star in the house."""
from kit.shapes import *

SHAPE = [".X.", ".X.", "XXX"]


def barrel(k, x, top, width):
    dark, red, light = FAMILY["weapon"]
    h = width / 2
    s = rect(x - h, top + 14, width, 218 - top, 3, k.M2, OUT) + rect(x - h * .55, top + 24, width * .18, 200 - top, 2, k.M4, 0)
    s += k.coil(x, 176, 62, width + 10, 7) + rect(x - h - 4, 92, width + 8, 11, 3, k.K2, IN) + rect(x - h - 4, 58, width + 8, 8, 3, k.K2, IN)
    s += rect(x - h - 5, top + 3, width + 10, 28, 6, k.M1, OUT) + rect(x - h - 1, top + 12, width + 2, 6, 2, k.M3, 0)
    return s + rect(x - h * .7, top, width * .7, 14, 4, red, IN) + rect(x - h * .3, top + 3, width * .3, 8, 3, light, 0)


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    pdark, paint, plight = k.paint("weapon")
    s = ""
    # Energy cells.
    for side in (-1, 1):
        cx = 176 + side * 128
        s += k.beam(min(cx, 176) if side > 0 else cx - 44, 268, 172, 13) + k.beam(min(cx, 176) if side > 0 else cx - 44, 328, 172, 13)
        places = {1: (0,), 2: (-19, 19), 3: (-29, 0, 29), 4: (0,)}[tier]
        w = {1: 34, 2: 32, 3: 25, 4: 0}[tier]
        for d in places:
            if tier == 4:
                s += k.bottled_star(cx, 304, 31, "weapon", 8)
                continue
            x = cx + d
            s += rect(x - w / 2, 264, w, 80, 8, dark, OUT) + rect(x - w / 2 + 5, 286 - tier * 4, w - 10, 48 + tier * 4, 4, red, 0) + rect(x - w / 2 + 7, 290 - tier * 4, 4, 36, 2, light, 0)
            s += rect(x - w / 2 - 2, 260, w + 4, 14, 4, k.K2, IN) + rect(x - w / 2 - 2, 334, w + 4, 13, 4, k.K2, IN)
    s += k.ring(176, 282, 66, 18, 3.2)
    # Barrels.
    if tier == 1:
        s += barrel(k, 176, 6, 32) + k.patch(177, 130, 38, 26, 5)
    elif tier == 2:
        s += barrel(k, 154, 6, 25) + barrel(k, 198, 6, 25)
    elif tier == 3:
        s += barrel(k, 145, 30, 21) + barrel(k, 207, 30, 21) + barrel(k, 176, 3, 25)
    else:
        s += rect(158, 14, 36, 210, 16, red, 0, extra='opacity=".35"')
        for i, y in enumerate((206, 172, 134, 88, 36)):
            r = 13 + i * 4
            s += path(f"M176 {y-r*1.1}L{176+r*.62} {y}L176 {y+r*1.1}L{176-r*.62} {y}Z", red, IN) + path(f"M176 {y-r*1.1}V{y+r*1.1}L{176-r*.62} {y}Z", light, 0, "none") + star(176, y, r * .62)
        for side in (-1, 1):
            x = 176 + side * 34
            s += rect(x - 9, 8, 18, 216, 7, k.M2, OUT) + rect(x - 5, 14, 3.5, 200, 1.7, k.M3, 0)
            for y in (60, 112, 154, 190):
                s += rect(x - 11, y, 22, 9, 3, k.K2, IN)
            s += k.dome(x, 14, 10, k.trim)
        s += k.constellation([(142, 98), (143, 82), (141, 42)], 3) + k.constellation([(210, 98), (209, 82), (211, 42)], 3)
    # Recoil block, then the armored house.
    s += rect(126, 218, 100, 24, 5, k.M1, OUT) + rect(132, 222, 88, 6, 2, k.M3, 0)
    s += path("M142 234H210L232 262L226 318L206 340H146L126 318L120 262Z", pdark, OUT) + path("M145 240H207L225 264L220 315L203 334H149L132 315L127 264Z", paint, 0, "none")
    s += path("M127 268L150 258M225 268L202 258M134 314L152 304M218 314L200 304", w=IN) + path("M147 243H205", w=2.6, stroke=plight)
    s += k.bottled_star(176, 270, 20 + tier, "weapon", 6)
    s += circle(176, 316, 14, k.M2, IN) + circle(176, 316, 10, k.M1, 1.3) + rect(169, 313, 14, 6, 2, k.K2, 1.3)
    for x in (134, 206):
        for y in (280, 288, 296):
            s += rect(x, y, 12, 4, 2, INK, 0)
    if tier == 1:
        s += k.patch(208, 320, 26, 18, 24)
    if tier == 4:
        s += k.constellation([(140, 298), (150, 318), (146, 330)], 4) + k.constellation([(212, 298), (202, 318), (206, 330)], 4)
    return s + k.bolts([(148, 248), (204, 248), (154, 328), (198, 328)], 3)
