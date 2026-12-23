"""A long rocket engine lying flat, three tiles long, with an extra round orange fuel ball beside its top,
held by a metal strap and joined by a thick pipe. A combustion chamber in the middle with a fire
porthole, long orange fuel tanks strapped on its sides, pipes feeding the throat, a red hand wheel
on top. The throat is wound with a coil and opens into a large ribbed bell nozzle toward the
bottom, with fire inside.
Only the top of the chamber is inside the ship.
T1: One tank only, on the left, a patched chamber, a bare pipe on the right.
T2: Two tanks, a longer throat coil, two rings on the bell.
T3: Two tanks with golden bands, a gauge, a compressor gear, three rings on a larger bell.
T4: The fuel ball is a captured star, the tanks are glass tubes full of small stars, a captured star is the porthole, and the fire is white and blue."""
from kit.shapes import *

SHAPE = ["XO", "O.", "O."]
EXHAUST = [(0, 2, "south")]


def draw(tier):
    k = Kit(tier)
    trim = (k.K2, k.K2, k.K3)
    dark, base, light = k.paint("thruster")
    s = k.pipe("M48 40H176", 13, trim)
    if tier == 4:
        s += k.ring(176, 48, 45, 14, 3, 5) + k.bottled_star(176, 48, 31, "thruster", 5)
    else:
        s += k.dome(176, 48, 43, (dark, base, light)) + path("M136 56Q176 78 216 56", w=10) + path("M136 56Q176 78 216 56", w=6.4, stroke=k.M2) + k.bolts([(152, 64), (200, 64)], 3.4)
        s += k.patch(190, 30, 32, 22, 20) if tier == 1 else k.gauge(176, 36, 13, 40)
    s += k.bell(48, 240, 38, {1: 72, 2: 82, 3: 90, 4: 90}[tier], 98, min(tier, 3))
    s += k.pipe("M16 180Q16 226 40 232", 8, trim) + k.pipe("M80 180Q80 226 56 232", 8, trim)
    s += k.tank(48, 118, 46, 216, bands=(.08, .92))
    s += k.coil(48, 234, {1: 24, 2: 36, 3: 40, 4: 40}[tier], 52, {1: 3, 2: 4, 3: 5, 4: 5}[tier])
    for side, x in ((-1, 16), (1, 80)):
        if tier == 1 and side == 1:
            s += k.pipe("M80 60V190", 9, trim) + k.pipe("M80 62Q80 14 58 16", 8, trim) + k.valve(80, 124, 10)
            continue
        s += k.pipe(f"M{x} 40Q{x} 8 {48+side*14} 14", 7, trim)
        if tier == 4:
            s += rect(x - 13, 36, 26, 156, 12, FAMILY["thruster"][0], OUT) + rect(x - 8.5, 41, 17, 146, 8, FAMILY["thruster"][1], 0)
            s += "".join(star(x + (3 if i % 2 else -2), 62 + i * 21, 7 if i % 2 else 9) for i in range(6))
            s += rect(x - 14, 34, 28, 13, 4, k.K2, IN) + rect(x - 14, 182, 28, 13, 4, k.K2, IN)
        else:
            s += k.tank(x, 114, 27, 158, (dark, base, light), bands=(.14, .86) if tier == 2 else (.12, .37, .63, .88))
    s += k.valve(48, 32, 12)
    s += k.bottled_star(48, 88, 13 + tier, "thruster", 5)
    if tier == 3:
        s += k.gauge(48, 128, 11, 60) + k.gear(48, 164, 17, 9, .3)
    elif tier == 4:
        s += k.constellation([(42, 126), (55, 142), (44, 160), (52, 180)], 6)
    else:
        for y in (128, 138, 148):
            s += rect(34, y, 28, 5, 2, k.M0, 1.3)
        s += k.patch(50, 178, 30, 22, 9) if tier == 1 else k.gauge(48, 176, 10, 20)
    return s
