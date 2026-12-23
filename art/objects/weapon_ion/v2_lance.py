"""A long ion accelerator in the shape of an L. A single tall coil, three tiles long, stands on a round mount
and points up. It ends in two electrodes with a cyan arc. A cyan bulb on the mount. At its foot, to the
right, a bank of red capacitors on a cradle feeds it.
T1: Short coil, one capacitor, a repair plate.
T2: Longer coil, two capacitors.
T3: Full-length double coil, three capacitors, a gauge.
T4: Floating rings guide a captured star along two rails, a flat spiral coil replaces the capacitors."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = k.beam(50, 276, 168, 13) + k.beam(50, 324, 168, 13)
    if tier == 4:
        s += cable("M176 304Q120 280 60 304", k.K2, 6) + k.spiral(176, 304, 42, 4, 14) + k.bottled_star(176, 304, 12, "shield", 3)
    else:
        for x in {1: (176,), 2: (156, 196), 3: (146, 176, 206)}[tier]:
            s += cable(f"M{x} 264Q{x-20} 248 {x-34} 262T80 292", LEATHER, 4) if x < 170 or tier == 1 else ""
            s += k.tank(x, 306, {1: 38, 2: 34, 3: 26}[tier], 78, k.paint("weapon")) + k.dome(x, 268, 7, k.trim)
    s += k.ring(48, 304, 44, 12, 3)
    if tier < 4:
        w = 24 + tier * 3
        s += rect(48 - w / 2, 34, w, 246, 4, k.M2, OUT) + rect(48 - w * .3, 42, 4.5, 220, 2, k.M4, 0)
        if tier == 3:
            s += k.coil(48, 218, 88, 60, 7) + k.coil(48, 112, 104, 50, 9)
        else:
            s += k.coil(48, 224 if tier == 1 else 170, 76 if tier == 1 else 180, 48, 6 if tier == 1 else 14)
        for side in (-1, 1):
            s += path(f"M48 46L{48+side*24} 23", w=12) + path(f"M48 46L{48+side*24} 23", w=7.6, stroke=k.M2) + k.dome(48 + side * 26, 16, 10, k.trim)
        s += zigzag([(35, 15), (42, 7), (47, 22), (54, 7), (61, 16)], light, 2 + tier * .5)
    else:
        s += rect(40, 60, 16, 220, 8, base, 0, extra='opacity=".45"')
        for side in (-1, 1):
            s += rect(48 + side * 32 - 5, 24, 10, 254, 5, k.M2, OUT) + rect(48 + side * 32 - 2, 30, 3, 240, 1.5, k.M3, 0)
        for i, y in enumerate((246, 208, 168, 126, 84)):
            ring = f'cx="48" cy="{y}" rx="36" ry="10" fill="none"'
            s += f'<ellipse {ring} stroke="{INK}" stroke-width="8.5"/><ellipse {ring} stroke="{k.K2}" stroke-width="5"/>' + star(48, y, 6 + i * 1.6)
        s += burst(48, 36, 29, 20, 8, base, OUT * .8) + big_star(48, 36, 26)
    s += k.bottled_star(48, 304, 21 + tier, "shield", 5)
    if tier == 1:
        s += k.patch(76, 328, 26, 18, -40)
    return s + (k.gauge(48, 262, 10, 40) if tier == 3 else "")
