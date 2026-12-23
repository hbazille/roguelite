"""A large cipher machine on a square of four tiles, like a giant coding typewriter in a wooden box with metal
corners. Toothed letter rotors at the top spell HOPE, a row of violet lamps in the middle, three rows of big
round keys at the bottom.
T1: Three rotors, one hidden by a repair plate, dead lamps, missing keys.
T2: Four rotors, all the lamps and keys.
T3: Five thin golden rotors, the last one with a star, a small gauge.
T4: The rotors are three captured stars, joined by a thread of light."""
from kit.shapes import *

SHAPE = ["XX", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    s = rect(4, 4, 216, 216, 14, k.wood[1], OUT) + "".join(path(f"M6 {y}H16M208 {y}H218", w=1.7, stroke=k.wood[0]) for y in (60, 112, 164))
    s += rect(16, 16, 192, 192, 9, k.M2, OUT * .8) + path("M24 21H200", w=2.4, stroke=k.M4 if tier < 4 else k.M3) + rect(26, 30, 172, 62, 6, k.M0, IN)
    if tier == 4:
        s += path("M56 61H168", w=5, stroke=light) + "".join(k.bottled_star(x, 61, 21, "nerve", 5) for x in (56, 112, 168))
    else:
        count = tier + 2
        pitch = 164 / count
        w = pitch - 9
        for i in range(count):
            x = 112 + (i - (count - 1) / 2) * pitch
            s += "".join(rect(x - w / 2 - 2, 25 + j * 9.6, w + 4, 5.4, 1.5, k.K2, 1.4) for j in range(8))
            s += rect(x - w / 2, 27, w, 68, 5, k.K2, OUT * .8) + rect(x - w / 2 + 3, 31, 3.4, 60, 1.7, k.K3, 0) + rect(x - w * .32, 48, w * .64, 26, 3, CREAM, IN)
            s += group([path("M-4 -7V7M4 -7V7M-4 0H4", w=2.4), path("M0 -7Q5 -7 5 0T0 7T-5 0T0 -7Z", w=2.4), path("M-4 7V-7H1Q5 -7 5 -3T1 1H-4", w=2.4), path("M4 -7H-4V7H4M-4 0H2", w=2.4), star(0, 0, 9, INK)][i], x, 61)
        if tier == 1:
            s += k.patch(168, 60, 44, 52, 7)
    s += rect(26, 101, 172, 16, 7, k.M0, IN) + "".join(k.lamp(36 + i * 16.9, 109, 5, k.M0 if tier == 1 and i % 2 else light if i % 2 else base) for i in range(10 if tier != 3 else 8))
    if tier == 3:
        s += k.gauge(184, 109, 13, 40)
    s += k.keys(34, 137, 7, 3, 26)
    for x, y, a in ((2.5, 2.5, 0), (221.5, 2.5, 90), (221.5, 221.5, 180), (2.5, 221.5, 270)):
        s += group(path("M2 2H28L2 28Z", k.K2, IN) + k.bolt(9.5, 9.5, 3), x, y, a)
    return s
