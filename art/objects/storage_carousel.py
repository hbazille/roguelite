"""A large round rotating store, like a revolver drum seen from above. Steel rim with a toothed edge, blue
painted turntable, a crank in the center. 15 square storage slots: 10 in the outer ring, 5 in the
inner ring, all turned toward the center.
T1: Some teeth are missing, worn paint, a repair plate on the rim.
T2: Complete teeth, a copper crank.
T3: Golden rim with lamps, a gear in the center.
T4: Night metal turntable, a captured star in the center, small stars between the slots."""
from kit.shapes import *

SHAPE = ["XX", "XX"]
SLOTS = [*around(112, 112, 79, 10), *around(112, 112, 36.5, 5, 36)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    if tier == 4:
        dark, base = k.M1, k.M2
    s = "".join(group(rect(-7, -109, 14, 14, 3, k.K2, IN), 112, 112, a) for i, (_, _, a) in enumerate(around(0, 0, 1, 20, 9)) if tier > 1 or i not in (2, 3, 9, 16))
    s += circle(112, 112, 104, k.M1, OUT) + circle(112, 112, 100, "none", 2, k.M3)
    s += circle(112, 112, 97.5, dark, IN) + circle(112, 112, 95, base, 0) + circle(112, 112, 57.5, "none", 5.5) + circle(112, 112, 57.5, "none", 2.6, k.M2 if tier < 4 else k.K2)
    s += "".join(k.slot(*p) for p in SLOTS)
    if tier == 3:
        s += "".join(k.lamp(x, y, 3.2, YELLOW) for x, y, _ in around(112, 112, 92, 10, 18))
        return s + k.gear(112, 112, 16, 9, .3)
    if tier == 4:
        s += "".join(star(x, y, 7) for x, y, _ in around(112, 112, 90, 10, 18))
        return s + k.bottled_star(112, 112, 12, "storage", 3)
    s += k.dome(112, 112, 15, k.trim) + path("M112 112L122 104", w=8) + path("M112 112L122 104", w=4.8, stroke=k.M3) + circle(123, 103, 5, RED, IN)
    return s + (k.patch(187, 187, 30, 18, -45) if tier == 1 else "")
