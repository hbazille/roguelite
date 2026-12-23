"""One heavy main engine in the shape of an arrow pointing to the back, seen from above. In the ship, a wide metal
mount with a round orange glass porthole. Behind it, in space, a long orange armored engine body flanked by two swept wings,
each carrying a short booster. The nozzle is made of metal petals around a sharp spike, inside a
long flame that ends in a point. The boosters are shorter than the main nozzle, so that the whole engine ends in one point.
T1: The boosters are missing, their places are closed by plates; a patched body.
T2: Two boosters.
T3: Larger boosters, a coil around the neck of the main nozzle, a compressor gear and gauges.
T4: A captured star in the mount, constellations on the wings, white and blue fire."""
from kit.shapes import *

SHAPE = [".X.", "OOO", ".O."]


def draw(tier):
    k = Kit(tier)
    paint = k.paint("thruster")
    s = ""
    # Swept wings and their boosters.
    for side in (-1, 1):
        at = lambda pts: polygon([(176 + side * x, y) for x, y in pts])
        s += path(at([(30, 120), (150, 120), (172, 134), (172, 152), (60, 222), (30, 222)]), k.M1, OUT)
        s += path(at([(36, 127), (148, 127), (164, 137), (164, 147), (60, 212), (36, 212)]), k.M2, 0, "none") + path(at([(44, 132), (144, 132)]), w=3, stroke=k.M4 if tier < 4 else k.M3)
        x = 176 + side * 104
        if tier == 1:
            s += rect(x - 24, 138, 48, 40, 5, k.M1, OUT) + group(rect(-28, -6, 56, 12, 2, k.wood[1], IN) + k.bolts([(-21, 0), (21, 0)], 2.8), x, 158, 14 * side)
        else:
            w = 40 if tier == 2 else 48
            s += k.nozzle(x, 178, w, 58) + k.tank(x, 152, w + 4, 70, paint, bands=(.24, .82))
            s += k.bottled_star(x, 150, 9, "thruster", 3) if tier == 4 else ""
        s += k.bolts([(176 + side * 160, 143)], 3.6)
        if tier == 4:
            s += k.constellation([(176 + side * a, b) for a, b in ((166, 142), (146, 136), (140, 154))], 4)
    # Main engine.
    s += k.nozzle(176, 226, 88, 122)
    s += path("M132 70H220L230 104V170L220 226H132L122 170V104Z", paint[0], OUT) + path("M137 76H215L223 106V168L214 220H138L129 168V106Z", paint[1], 0, "none")
    s += path("M137 104V168", w=5, stroke=paint[2]) + path("M123 116H229M124 186H228")
    s += "".join(rect(176 + d - 4, 122, 8, 40, 3, k.M0, 1.4) for d in (-24, -8, 8, 24)) if tier < 3 else ""
    if tier == 3:
        s += k.gear(176, 144, 28, 12, .3) + k.gauge(148, 204, 11, 40) + k.gauge(204, 204, 11, -30)
    if tier == 4:
        s += k.constellation([(150, 134), (170, 122), (186, 150), (206, 138), (198, 172), (160, 170)], 6)
    if tier >= 3:
        s += k.cone_coil(176, 218, 246, 92, 86, 3)
    # Mount, in the ship.
    s += path("M136 6H216L222 14V66L230 78V92H122V78L130 66V14Z", k.M1, OUT) + path("M139 12H213L216 17V68L224 80V86H128V80L136 68V17Z", k.M2, 0, "none")
    s += k.bottled_star(176, 48, 22 + tier, "thruster", 6) + k.bolts([(140, 18), (212, 18), (134, 82), (218, 82)], 3.8)
    if tier == 1:
        s += k.patch(196, 200, 36, 24, 12) + k.patch(150, 80, 26, 16, -8)
    if tier == 2:
        s += k.gauge(176, 204, 12, 40)
    return s
