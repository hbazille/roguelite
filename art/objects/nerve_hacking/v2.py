"""A large cipher machine seen from above, like a giant coding typewriter in a heavy metal casing
with cut corners and a thick violet edge. Toothed letter rotors at the top spell HOPE, with a row of violet lamps under them; rows of big
round keys at the bottom.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when hacking: the letters of the rotors roll by, the lamps light up one after the other, the stars pulse.
T1: Two rotors, HO, a few keys, a repair plate.
T2: Four rotors, HOPE, a few keys.
T3: Four golden rotors, more keys.
T4: Three tiles of rotors, replaced by five captured stars joined by a thread of light."""
from kit.shapes import *

# A: rotors, K: keys
SHAPES = {
    "v2":  ("A/K", "AA/K.", "AA/KK",    "AAA/KK."),
    "v10": ("A/K", "AA/.K", "AA./.KK",  "AAA/.KK"),
    "v11": ("A/K", "AA/K.", "AA/K./K.", "AAA/K../K.."),
}


LETTERS = {"H": "M-5 -8V8M5 -8V8M-5 0H5", "O": "M0 -8Q6 -8 6 0T0 8T-6 0T0 -8Z", "P": "M-5 8V-8H1Q6 -8 6 -3.500T1 1H-5", "E": "M5 -8H-5V8H5M-5 0H3"}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    _, base, light = FAMILY["nerve"]
    s, (left, top) = "", spots(shape, "A")[0]
    wide = 128 * len(spots(shape, "A")) - 56
    s += rect(12, 14, wide, 54, 6, k.M0, IN) + rect(12, 71, wide, 12, 6, k.M0, IN)
    lamps = int((wide - 16) / 14) + 1
    s += "".join(circle(20 + i * 14, 77, 4, empty("nerve"), 1.5) + separate("lamp", 20 + i * 14, 77, 10, 10, k.lamp(0, 0, 4, light if i % 2 else base), phase=round(1 - i / lamps, 2)) for i in range(lamps))
    if tier == 4:
        s += path(f"M30 41H{wide-6}", w=5, stroke=light) + "".join(k.bottled_star(12 + wide * (i + .5) / 5, 41, 19, "nerve", 4, "lens", phase=round(1 - i / 5, 2)) for i in range(5))
    else:
        count = 2 if tier == 1 else 4
        pitch = (wide - 4) / count
        w = pitch - 8
        for i in range(count):
            x = 14 + pitch * (i + .5)
            s += "".join(rect(x - w / 2 - 2, 12 + j * 9.4, w + 4, 5.4, 1.5, k.K2, 1.4) for j in range(6))
            s += rect(x - w / 2, 11, w, 60, 5, k.K2, OUT * .8) + rect(x - w / 2 + 3, 15, 3.4, 52, 1.7, k.K3, 0) + rect(x - w * .36, 28, w * .72, 26, 3, CREAM, IN)
            # The letters roll by, three drawings for each, and start from the right one.
            word = "HOPE"[i:] + "HOPE"[:i]
            s += separate("rotor", x, 41, w * .72 - 4, 22, frames=[group(path(LETTERS[word[j // 3]], w=2.6), 0, -24 * (j % 3) / 3) + group(path(LETTERS[word[(j // 3 + 1) % 4]], w=2.6), 0, 24 - 24 * (j % 3) / 3) for j in range(12)])
    s = k.chassis(shape) + group(s, left - 48, top - 48)
    for row in lines(shape, "K", 128, 0):
        x, y, h = (row[0][0] + row[-1][0]) / 2, row[0][1], 128 * len(row) - 56
        columns = 3 if h < 80 else 8
        s += rect(x - h / 2 + 1, y - 36, h - 2, 72, 7, k.M1, IN)
        s += k.keys(x - 24 if h < 80 else x - 91, y - 23, columns, 3, 24 if h < 80 else 26)
    return s + (k.repair(shape) if tier == 1 else "")
