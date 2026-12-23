"""A Tesla cannon seen from above, pointing up like a spear. A cone of thick coils, wide at the bottom and narrow at the
top, ends in a sharp cyan crystal crackling with electricity. It stands on a round swivel mount with a
glowing cyan bulb. On both sides, red capacitor tanks on a cradle, shorter and shorter toward the outside, feed the gun
with thick cables. Only the swivel mount is in the ship.
T1: One capacitor per side, few coils, a repair plate on the mount.
T2: Two capacitors per side, more coils.
T3: Three capacitors per side, a double cone of coils.
T4: No coils: two curved blades close in a pointed arch around a floating captured star. The capacitors are flat spiral coils."""
from kit.shapes import *

SHAPE = [".O.", "OXO"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = k.beam(6, 158, 340, 13) + k.beam(6, 200, 340, 13)
    for side in (-1, 1):
        if tier == 4:
            s += cable(f"M{176+side*128} 176Q{176+side*84} 146 {176+side*44} 172", k.K2, 6)
            s += k.spiral(176 + side * 128, 178, 42, 4, 14) + k.bottled_star(176 + side * 128, 178, 12, "shield", 3)
            continue
        places = {1: ((104, 84),), 2: ((90, 88), (132, 68)), 3: ((82, 92), (116, 76), (150, 60))}[tier]
        for d, h in places:
            s += cable(f"M{176+side*d} {218-h}Q{176+side*(d-20)} {200-h} {176+side*44} 168", LEATHER, 4)
        for d, h in places:
            s += k.tank(176 + side * d, 219 - h / 2, {1: 38, 2: 35, 3: 29}[tier], h, k.paint("weapon"))
    s += k.ring(176, 166, 55, 14, 3.4)
    if tier == 4:
        s += circle(176, 66, 38, base, 0, extra='opacity=".3"')
        for side in (-1, 1):
            d = f"M{176+side*16} 136C{176+side*66} 112 {176+side*42} 44 {176+side*3} 6"
            s += path(d, w=16) + path(d, w=11, stroke=k.M2) + path(d, w=2.4, stroke=k.M3)
        s += zigzag([(176, 118), (169, 108), (182, 102), (176, 92)], light, 3) + zigzag([(176, 18), (171, 28), (181, 32), (176, 42)], light, 2.6)
        s += burst(176, 68, 27, 18, 8, base, OUT * .8) + big_star(176, 68, 24)
        s += k.bottled_star(176, 168, 26, "shield", 6) + k.constellation([(136, 184), (142, 158), (132, 146)], 4) + k.constellation([(216, 184), (210, 158), (220, 146)], 4)
        return s
    s += k.barrel(176, 3, 140, 15, 34, 0, 0, "shield") + k.cone_coil(176, {1: 84, 2: 48, 3: 44}[tier], 134, {1: 40, 2: 34, 3: 34}[tier], {1: 56, 2: 62, 3: 70}[tier], {1: 5, 2: 8, 3: 8}[tier])
    if tier == 3:
        s += rect(147, 84, 58, 10, 4, k.K2, IN) + rect(152, 86.5, 26, 2.6, 1, k.K3, 0)
    for side in (-1, 1):
        s += zigzag([(176 + side * 7, 16), (176 + side * 16, 13), (176 + side * 14, 25), (176 + side * 24, 24)], light, 1.8 + tier * .5)
    s += k.bottled_star(176, 168, 25 + tier, "shield", 6)
    return s + (k.patch(208, 192, 26, 20, -40) if tier == 1 else "")
