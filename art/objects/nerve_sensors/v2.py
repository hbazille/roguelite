"""A long steampunk telescope lying flat, pointing up, to look far ahead. Metal tube
sections that get wider toward the top, thick rings between them, a large violet glass lens at the
top, a small eyepiece at the bottom. A toothed mount with a red hand wheel turns it. It lies on a heavy metal casing with a thick violet edge, with the observer's desk at its foot.
The body is in the metal of the tier, the dominant color. Violet is only an accent: edge, screens, glass, lamps and leather. It gains one tile per tier.
T1: A telescope two tiles long, two sections, a repair plate.
T2: Three tiles long, three sections.
T3: Four sections, a desk with a round star chart.
T4: Four sections engraved with a constellation, a captured star in the lens; a star chart, and a desk with gauges and red levers."""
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
    dark, base, light = FAMILY["nerve"]
    s = k.chassis(shape) + "".join(k.star_chart(x, y, 34) for x, y in spots(shape, "C")) + "".join(k.dials(x, y) for x, y in spots(shape, "K"))
    count, bottom, top = {1: 2, 2: 3, 3: 4, 4: 4}[tier], 128 * len(spots(shape, "L")) - 66, 54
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
    s += circle(48, 48, 44, k.K2, OUT) + circle(48, 48, 41, "none", 1.5, k.K3) + circle(48, 48, 35, dark, IN) + circle(48, 48, 29, base, 0) + circle(48, 48, 18, light, 0)
    s += (big_star(48, 48, 31) if tier == 4 else star(48, 48, 11 + tier * 3)) + path("M22 40A28 28 0 0 1 40 22", w=4.4, stroke="#FFFFFF", extra='opacity=".85"')
    if tier == 4:
        s += k.constellation([(38, 112), (60, 128), (44, 150), (58, 174), (42, 196)], 7)
    s += k.dome(48, mount, 21) + k.valve(48, mount, 13) + (k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
    return casing + group(s, left - 48, high - 48)
