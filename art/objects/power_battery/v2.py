"""An old voltaic pile, three tiles long, lying flat. A stack of thick metal discs separated by green glowing
layers, held between two end caps by two long rods. A big terminal ball at each end, a lightning
sign in the middle.
T1: Few layers, most of them dark, one crooked disc.
T2: Every other layer glows.
T3: Many thin layers, all bright, and a gauge.
T4: Star crystals float between the discs."""
from kit.shapes import *

SHAPE = ["X", "X", "X"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    s = k.dome(48, 14, 11, k.trim) + k.dome(48, 338, 11, k.trim)
    count = {1: 8, 2: 10, 3: 13, 4: 8}[tier]
    step = 284 / count
    s += rect(20, 32, 56, 288, 4, dark, IN)
    for i in range(count):
        y = 34 + i * step
        glow = tier > 2 or i % 2 == (1 if tier == 1 else 0)
        h = step * (.5 if tier < 4 else .62)
        if glow:
            s += rect(20, y + step - h, 56, h, 3, base, IN) + rect(25, y + step - h + 3, 46, max(2, h * .3), 1.5, light, 0)
        disc = rect(-36, 0, 72, step - h + 2, 4, k.M2, OUT * .85) + rect(-30, 2.6, 60, 3, 1.5, k.M4, 0)
        s += group(disc, 48, y - 1, 5 if tier == 1 and i == 6 else 0)
        if tier == 4:
            s += big_star(48, y + step - h / 2, 11)
    for x in (13, 83):
        s += path(f"M{x} 26V326", w=9) + path(f"M{x} 26V326", w=5.6, stroke=k.K2) + path(f"M{x-1.4} 30V322", w=1.5, stroke=k.K3)
    for y in (19, 315):
        s += rect(4, y, 88, 18, 6, k.M1, OUT) + rect(10, y + 3.5, 76, 4, 2, k.M3, 0) + k.bolts([(13, y + 9), (83, y + 9)], 3.6)
    if tier < 4:
        s += circle(48, 176, 20, k.M2, OUT * .85) + (k.gauge(48, 176, 16, 60) if tier == 3 else bolt_sign(48, 176, .95, YELLOW))
    return s
