"""A long steampunk telescope lying flat, pointing up, to look far ahead. Metal tube
sections that get wider toward the top, thick rings between them. At the top, a wide flat metal hood, and the edge of a violet glass lens that sticks out a little: the lens looks forward, so from above it is only a thin curved strip, never a circle. On the widest section, the round sensors sign: white waves on violet. A small eyepiece is at the bottom. A toothed mount with a red hand wheel turns it. It lies on a heavy metal casing with a thick violet edge, with the observer's desk at its foot.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
Separate parts, when scanning: the hand wheel turns, a white light pulses in the lens.
T1: A telescope two tiles long, two sections, a repair plate.
T2: Three tiles long, three sections.
T3: Four sections, a desk with a round star chart.
T4: Four sections engraved with a constellation, a lens of starlight; a star chart, and a desk with gauges and red levers."""
from kit.shapes import *

# L: telescope, C: star chart, K: gauges and levers
SHAPES = {
    "v2":  ("L/L", "L/L/L", "L./L./LC", "L../L../LCK"),
    "v5":  ("L/L", "L/L/L", "LC/L./L.", "LK/L./LC"),
    "v6":  ("L/L", "L/L/L", "L./LC/L.", "L../LKC/L.."),
    "v8":  ("L/L", "L/L/L", ".L/.L/CL", ".LK/.L./CL."),
    "v10": ("L/L", "L/L/L", "CL/.L/.L", "KL./.L./.LC"),
}


def draw(tier, shape):
    k = Kit(tier, "nerve")
    _, base, light = FAMILY["nerve"]
    s = k.chassis(shape) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C")) + "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    count, bottom, top = {1: 2, 2: 3, 3: 4, 4: 4}[tier], 128 * len(spots(shape, "L")) - 66, 36
    left, high = spots(shape, "L")[0]
    casing, s = s, ""
    mount = bottom - 62
    s += k.gear(48, mount, 44, 16, .3)
    step = (bottom - top) / count
    for i in range(count):
        w, y = 32 + 38 * (i + 1) / count, bottom - step * (i + 1)
        s += rect(48 - w / 2, y, w, step + 2, 4, k.M2, OUT) + rect(48 - w * .32, y + 5, w * .14, step - 8, 2, k.M4, 0) + rect(48 + w * .24, y + 5, w * .12, step - 8, 2, k.M1, 0)
        s += rect(48 - w / 2 - 4, y + step - 9, w + 8, 14, 5, k.K2, IN)
    s += rect(40, bottom - 4, 16, 20, 3, k.M1, OUT) + rect(33, bottom + 12, 30, 15, 6, k.K2, OUT * .85)
    # Seen from above: the lens is a thin strip at the end of a flat hood.
    glass, shine = (base, light) if tier < 4 else (light, "#FFFFFF")
    s += path("M14 18Q48 -8 82 18Z", glass, OUT * .85) + path("M25 13Q46 2 62 8", w=3, stroke=shine) + separate("light", 48, 9, 62, 14, path("M-26 5Q0 -13 26 5Z", "#FFFFFF", 0, "none"))
    s += rect(8, 16, 80, 28, 5, k.M2, OUT) + rect(13, 20, 50, 5, 2, k.M4, 0) + rect(66, 20, 15, 20, 2, k.M1, 0)
    s += rect(5, 38, 86, 12, 4, k.K2, OUT * .85) + rect(12, 41, 44, 3, 1.4, k.K3, 0)
    s += k.sign("sensors", 48, 77, 20)
    if tier == 4:
        s += k.constellation([(38, 112), (60, 128), (44, 150), (58, 174), (42, 196)], 7)
    s += k.dome(48, mount, 21) + separate("wheel", 48, mount, 36, 36, k.valve(0, 0, 13)) + (k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
    return casing + group(s, left - 48, high - 48)
