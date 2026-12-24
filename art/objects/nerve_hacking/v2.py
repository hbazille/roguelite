"""A large cipher machine seen from above, like a giant coding typewriter in a heavy metal casing
with cut corners and a thick violet edge. Toothed rotors at the top, like those of a safe, each with a tall cream window where digits from 0 to 9 roll by, never a letter; with a row of violet lamps under them; rows of big
round keys at the bottom. The round hacking sign: a white open padlock on violet.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts: the stars pulse when it is running; only when hacking, the digits of the rotors roll, each rotor at its own speed, and the lamps light up one after the other.
T1: Two rotors, a few keys, a repair plate.
T2: Four rotors, a few keys.
T3: Four golden rotors, more keys.
T4: Three tiles of rotors, replaced by five captured stars joined by a thread of light."""
from kit.shapes import *

# A: rotors, K: keys
SHAPES = {
    "v2":  ("A/K", "AA/K.", "AA/KK",    "AAA/KK."),
    "v10": ("A/K", "AA/.K", "AA./.KK",  "AAA/.KK"),
    "v11": ("A/K", "AA/K.", "AA/K./K.", "AAA/K../K.."),
}


DIGITS = ("M0 -8Q5.500 -8 5.500 0T0 8T-5.500 0T0 -8Z", "M-3.500 -4.500L1 -8V8M-3.500 8H5", "M-5 -4Q-5 -8 0 -8T5 -4Q5 -1 -5 8H5", "M-5 -8H5L0 -2Q5.500 -2 5.500 3T0 8Q-4 8 -5 5", "M3 8V-8L-5.500 4H6",
          "M5 -8H-4L-4.500 -1Q5.500 -3 5.500 3T0 8Q-4 8 -5 5.500", "M4 -8Q-5 -4 -5 3A5 5 0 1 0 5 3A5 5 0 0 0 -5 3", "M-5 -8H5L-1 8",
          "M0 -8A4 3.800 0 0 1 0 -.4A4 3.800 0 0 1 0 -8ZM0 -.4A5 4.200 0 0 1 0 8A5 4.200 0 0 1 0 -.4Z", "M-4 8Q5 4 5 -3A5 5 0 1 0 -5 -3A5 5 0 0 0 5 -3")
ROTORS = ((7, 2.4), (3, 3.2), (9, 2), (4, 2.8))  # digit at rest, and seconds for one turn: no two rotors turn together


def rolling(w, first):
    """A window of a rotor, w x 42, in 40 drawings: the ten digits go up, one after the other, darker at both ends as on a cylinder."""
    def frame(i):
        at = first + i / 4
        s = rect(-w / 2, -21, w, 42, 0, CREAM, 0)
        for d in range(int(at) - 1, int(at) + 3):
            y = (d - at) * 25
            s += path(f"M{n(-w/2)} {n(y+12.5)}H{n(w/2)}", w=1.2, stroke="#C9B48C") + group(path(DIGITS[d % 10], w=2.8), 0, y)
        return s + "".join(rect(-w / 2, y, w, h, 0, INK, 0, f'opacity="{o}"') for y, h, o in ((-21, 5, .5), (-16, 5, .2), (11, 5, .2), (16, 5, .5)))
    return [frame(i) for i in range(40)]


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
            s += rect(x - w / 2, 11, w, 60, 5, k.K2, OUT * .8) + rect(x - w / 2 + 3, 15, 3.4, 52, 1.7, k.K3, 0)
            window, (first, period) = 2 * round(w * .35), ROTORS[i]
            s += rect(x - window / 2 - 1, 19, window + 2, 44, 2, CREAM, IN * 1.5) + separate("digits", x, 41, window, 42, frames=rolling(window, first), period=period)
    s = k.chassis(shape) + group(s, left - 48, top - 48)
    for row in lines(shape, "K", 128, 0):
        x, y, h = (row[0][0] + row[-1][0]) / 2, row[0][1], 128 * len(row) - 56
        columns = 3 if h < 80 else 8
        s += rect(x - h / 2 + 1, y - 36, h - 2, 72, 7, k.M1, IN)
        s += k.keys(x - 24 if h < 80 else x - 91, y - 23, columns, 3, 24 if h < 80 else 26)
    s += k.sign("hacking", *between(shape, "A", "K"), 20)
    return s + (k.repair(shape) if tier == 1 else "")
