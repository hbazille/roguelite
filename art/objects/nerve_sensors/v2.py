"""A long steampunk telescope lying flat, three tiles long, with an observer's desk at its foot, pointing up, to look far ahead. Metal tube
sections that get wider toward the top, thick rings between them, a large violet glass lens at the
top, a small eyepiece at the bottom. A toothed mount with a hand wheel turns it.
The desk, to the right, is wooden with metal corners and shows a violet star chart.
T1: Two sections, a paper notebook on the desk, a cracked lens and a repair plate.
T2: Three sections, a clean lens.
T3: Four sections, a small finder scope on the side, a gauge.
T4: Four obsidian sections engraved with a constellation, a captured star in the lens."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    s = k.beam(48, 296, 100, 14)
    s += rect(134, 262, 84, 84, 7, k.wood[1], OUT) + "".join(path(f"M136 {y}H216", w=1.7, stroke=k.wood[0]) for y in (283, 304, 325))
    s += "".join(group(path("M2 2H20L2 20Z", k.K2, IN), x, y, a) for x, y, a in ((132.5, 260.5, 0), (219.5, 260.5, 90), (219.5, 347.5, 180), (132.5, 347.5, 270)))
    if tier == 1:
        s += group(rect(-24, -28, 48, 56, 2, CREAM, IN) + path("M-16 -18H14M-16 -9H16M-16 0H8M-16 9H15M-16 18H4", w=1.7), 176, 304, 8)
    else:
        s += k.star_chart(176, 304, 32)
    s += k.gear(48, 226, 44, 16, .3)
    count = {1: 2, 2: 3, 3: 4, 4: 4}[tier]
    bottom, top = 316, 54
    step = (bottom - top) / count
    for i in range(count):
        w = 32 + 38 * (i + 1) / count
        y = bottom - step * (i + 1)
        s += rect(48 - w / 2, y, w, step + 2, 4, k.M2, OUT) + rect(48 - w * .32, y + 5, w * .14, step - 8, 2, k.M4, 0) + rect(48 + w * .24, y + 5, w * .12, step - 8, 2, k.M1, 0)
        s += rect(48 - w / 2 - 4, y + step - 9, w + 8, 14, 5, k.K2, IN)
    s += rect(40, 312, 16, 22, 3, k.M1, OUT) + rect(33, 330, 30, 16, 6, k.K2, OUT * .85)
    s += circle(48, 48, 44, k.K2, OUT) + circle(48, 48, 41, "none", 1.5, k.K3)
    s += circle(48, 48, 35, dark, IN) + circle(48, 48, 29, base, 0) + circle(48, 48, 18, light, 0)
    s += big_star(48, 48, 31) if tier == 4 else star(48, 48, 11 + tier * 3)
    s += path("M22 40A28 28 0 0 1 40 22", w=4.4, stroke="#FFFFFF", extra='opacity=".85"')
    if tier == 1:
        s += path("M66 30L56 42L70 50L62 64", w=2.2, stroke="#FFFFFF") + k.patch(56, 150, 36, 26, -8)
    if tier == 3:
        s += rect(78, 110, 14, 84, 4, k.M2, OUT) + rect(76, 104, 18, 12, 4, k.K2, IN) + circle(85, 103, 7, base, IN) + k.gauge(48, 286, 11, 40)
    if tier == 4:
        s += k.constellation([(38, 112), (60, 128), (44, 150), (58, 174), (42, 196)], 7)
    s += k.dome(48, 226, 21) + k.valve(48, 226, 13)
    return s
