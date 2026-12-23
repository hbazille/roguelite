"""A large cipher machine seen from above, like a giant coding typewriter in a heavy metal casing
with cut corners and a thick violet edge. Toothed letter rotors at the top spell HOPE, with a row of violet lamps under them; rows of big
round keys at the bottom.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: Two rotors, HO, a few keys, a repair plate.
T2: Four rotors, HOPE, a few keys on the left.
T3: Four golden rotors, keys on the whole width.
T4: Three tiles of rotors, replaced by five captured stars joined by a thread of light."""
from kit.shapes import *

# A: rotors, K: keys
SHAPE = {
    1: ["A", "K"],
    2: ["AA", "K."],
    3: ["AA", "KK"],
    4: ["AAA", "KK."],
}


LETTERS = {"H": "M-5 -8V8M5 -8V8M-5 0H5", "O": "M0 -8Q6 -8 6 0T0 8T-6 0T0 -8Z", "P": "M-5 8V-8H1Q6 -8 6 -3.500T1 1H-5", "E": "M5 -8H-5V8H5M-5 0H3"}


def draw(tier):
    k, shape = Kit(tier, "nerve"), SHAPE[tier]
    _, base, light = FAMILY["nerve"]
    s = k.chassis(shape)
    wide = 128 * len(spots(shape, "A")) - 56
    s += rect(12, 14, wide, 54, 6, k.M0, IN) + rect(12, 71, wide, 12, 6, k.M0, IN)
    s += "".join(k.lamp(20 + i * 14, 77, 4, light if i % 2 else base) for i in range(int((wide - 16) / 14) + 1))
    if tier == 4:
        s += path(f"M30 41H{wide-6}", w=5, stroke=light) + "".join(k.bottled_star(12 + wide * (i + .5) / 5, 41, 19, "nerve", 4) for i in range(5))
    else:
        count = 2 if tier == 1 else 4
        pitch = (wide - 4) / count
        w = pitch - 8
        for i in range(count):
            x = 14 + pitch * (i + .5)
            s += "".join(rect(x - w / 2 - 2, 12 + j * 9.4, w + 4, 5.4, 1.5, k.K2, 1.4) for j in range(6))
            s += rect(x - w / 2, 11, w, 60, 5, k.K2, OUT * .8) + rect(x - w / 2 + 3, 15, 3.4, 52, 1.7, k.K3, 0) + rect(x - w * .36, 28, w * .72, 26, 3, CREAM, IN) + group(path(LETTERS["HOPE"[i]], w=2.6), x, 41)
    for x, y, h, _ in runs(shape, "K"):
        columns = 3 if h < 80 else 8
        s += rect(x - h / 2 + 1, y - 36, h - 2, 72, 7, k.M1, IN)
        s += k.keys(x - 24 if h < 80 else x - 91, y - 23, columns, 3, 24 if h < 80 else 26)
    return s + (k.patch(80, 208, 28, 18, -14) if tier == 1 else "")
