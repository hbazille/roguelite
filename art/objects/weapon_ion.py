"""A Tesla cannon on a round swivel mount. A thick barrel wound with copper coil points up and ends in
ball electrodes with an electric arc between them. A glowing cyan bulb sits on the mount. On both
sides, red capacitor tanks stand on a steel cradle and feed the gun with thick cables.
T1: One dented capacitor per side, a thin coil, two electrodes, a repair plate on the mount.
T2: Two capacitors per side, a longer coil.
T3: Three capacitors per side, a double coil, golden arc guards around the electrodes.
T4: No barrel: two curved prongs hold a floating captured star. The capacitors are flat spiral coils."""
from kit.shapes import *

SHAPE = [".X.", "XXX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = k.beam(6, 150, 340, 14) + k.beam(6, 198, 340, 14)
    # Capacitors, and the cables to the gun.
    for side in (-1, 1):
        if tier == 4:
            s += cable(f"M{176+side*128} 176Q{176+side*84} 146 {176+side*44} 172", k.K2, 6)
            s += k.spiral(176 + side * 128, 178, 42, 4, 14) + k.bottled_star(176 + side * 128, 178, 12, "shield", 3)
            continue
        places = {1: (124,), 2: (106, 146), 3: (92, 122, 152)}[tier]
        for d in places:
            s += cable(f"M{176+side*d} 140Q{176+side*(d-20)} 118 {176+side*44} 168", LEATHER, 4)
        for d in places:
            s += k.tank(176 + side * d, 177, {1: 38, 2: 34, 3: 27}[tier], 80, k.paint("weapon")) + k.dome(176 + side * d, 137, 7, k.trim)
        s += k.lamp(176 + side * 72, 157, 4, base)
    s += k.ring(176, 166, 56, 14, 3.4)
    if tier == 1:
        s += k.patch(208, 190, 26, 20, -40)
    if tier < 4:
        width = {1: 30, 2: 36, 3: 42}[tier]
        s += rect(176 - width / 2, 34, width, 112, 5, k.M2, OUT) + rect(176 - width * .3, 40, 5, 90, 2, k.M4, 0)
        if tier == 3:
            s += k.coil(176, 118, 34, 66, 3) + k.coil(176, 70, 40, 56, 4)
        else:
            s += k.coil(176, 98 if tier == 1 else 90, 44 if tier == 1 else 72, 52, 4 if tier == 1 else 7)
        for side in (-1, 1):
            tip = 176 + side * 27
            s += path(f"M176 46L{tip} 24", w=13) + path(f"M176 46L{tip} 24", w=8.5, stroke=k.M2)
            if tier == 3:
                s += path(f"M{176+side*18} 48Q{176+side*50} 42 {176+side*42} 6", w=8) + path(f"M{176+side*18} 48Q{176+side*50} 42 {176+side*42} 6", w=4.6, stroke=k.M3)
            s += k.dome(tip, 17, 11, k.trim)
        s += zigzag([(161, 16), (168, 7), (175, 24), (182, 8), (191, 17)], light, 2 + tier * .6)
        s += k.bottled_star(176, 166, 25 + tier, "shield", 6)
    else:
        s += circle(176, 52, 45, base, 0, extra='opacity=".3"')
        for side in (-1, 1):
            d = f"M{176+side*20} 134C{176+side*62} 110 {176+side*52} 50 {176+side*26} 12"
            s += path(d, w=15) + path(d, w=10.5, stroke=k.M2) + path(d, w=2.4, stroke=k.M3) + k.dome(176 + side * 26, 12, 7, k.trim)
        s += k.coil(176, 118, 24, 40, 3) + k.dome(176, 100, 9, k.trim)
        s += zigzag([(176, 94), (170, 86), (181, 80), (176, 70)], light, 3)
        for side in (-1, 1):
            s += zigzag([(176 + side * 26, 18), (176 + side * 14, 22), (176 + side * 20, 32), (176 + side * 10, 38)], light, 2.4)
        s += burst(176, 52, 28, 19, 8, base, OUT * .8) + big_star(176, 52, 25)
        s += k.bottled_star(176, 168, 26, "shield", 6) + k.constellation([(136, 184), (142, 158), (132, 146)], 4) + k.constellation([(216, 184), (210, 158), (220, 146)], 4)
    return s
