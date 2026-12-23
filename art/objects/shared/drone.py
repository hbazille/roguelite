"""A small combat drone seen from above: red armored body, glowing red eye, short barrel pointing up,
propellers at the end of crossed arms. Propellers are light, to stand out against space.
T1: Three small propellers, the fourth arm is broken, a repair plate.
T2: Four propellers.
T3: Four golden propellers, two barrels.
T4: No propellers: four small floating stars carry the red body, which has pale starlight fins."""
from kit.shapes import *

PIXELS = (64, 64)


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    arms = "M13 15L51 49M51 15L13 49"
    s = path(arms, w=9.5) + path(arms, w=6, stroke=k.M3 if tier == 4 else k.M2)
    for i, (x, y) in enumerate(((13, 15), (51, 15), (13, 49), (51, 49))):
        if tier == 4:
            s += circle(x, y, 11, FAMILY["shield"][1], OUT * .8) + circle(x, y, 8, FAMILY["shield"][2], 0) + big_star(x, y, 9.5)
        elif tier == 1 and i == 3:
            s += k.bolt(47, 45, 4)
        else:
            r = 10 if tier == 1 else 11
            s += circle(x, y, r, k.M3, OUT * .8) + circle(x, y, r - 2.8, "none", 1.2, k.M0)
            s += group(path("M-7 0H7", w=4.6) + path("M-7 0H7", w=2.2, stroke=k.K3), x, y, 35 if i in (0, 3) else -35) + circle(x, y, 2.6, k.K2, 1.3)
    for x in (27, 37) if tier == 3 else (32,):
        w = 7 if tier == 3 else 10
        s += rect(x - w / 2, 2.5, w, 18, 2.5, k.M3, OUT * .8) + rect(x - w / 2 - 1, 2.5, w + 2, 6, 2, k.K2, IN)
    s += path("M32 13L44 20V42L38 52H26L20 42V20Z", red, OUT) + path("M26 47H38", w=2, stroke=dark if tier > 1 else INK)
    if tier == 4:
        s += path("M20 24L25 32L20 41ZM44 24L39 32L44 41Z", k.K2, IN)
    return s + k.bottled_star(32, 31, 7.5, "weapon", 2.4) + (k.patch(38, 45, 13, 10, 20) if tier == 1 else "")
