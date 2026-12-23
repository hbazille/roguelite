"""A U-shaped rocket launcher. Two launch pods stand on the left and right, joined by steel girders.
Fat cream rockets with red noses stick out of steel tubes, pointing up. In the middle, a low
control station with a red glass, a pressure gauge and a red hand wheel.
T1: One rocket per pod, one rusty tube held by straps.
T2: Two rockets per pod.
T3: Three rockets per pod in golden tubes.
T4: One giant night-blue rocket per pod, with a star painted on its body, on a golden cradle."""
from kit.shapes import *

SHAPE = ["X.X", "XXX"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    s = k.beam(4, 136, 344, 16) + k.beam(4, 196, 344, 16)
    s += cable("M48 180Q104 160 140 176", LEATHER, 5) + cable("M304 180Q248 160 212 176", LEATHER, 5)
    count = min(tier, 3) if tier < 4 else 1
    for cx in (48, 304):
        pitch = {1: 0, 2: 44, 3: 30, 4: 0}[tier]
        width = {1: 48, 2: 39, 3: 28, 4: 78}[tier]
        for i in range(count):
            x = cx + (i - (count - 1) / 2) * pitch
            top = 66 if tier == 4 else 92
            s += rect(x - width * .35, 204, width * .7, 14, 3, k.M0, IN)
            s += k.rocket(x, 78 if tier == 4 else 72, 146 if tier == 4 else 132, {1: 36, 2: 29, 3: 22, 4: 52}[tier])
            low = 122 if tier == 4 else top
            s += rect(x - width / 2, low, width, 208 - low, 5, k.M1, OUT) + rect(x - width * .34, low + 5, width * .68, 196 - low, 3, k.M2, 0) + rect(x - width * .24, low + 12, width * .13, 180 - low, 2, k.M4, 0)
            s += rect(x - width / 2 - 2, low - 4, width + 4, 13, 4, k.K2, IN) + rect(x - width / 2 - 1, 154, width + 2, 17, 2, red, IN) + rect(x - width * .38, 157, width * .76, 3.5, 1, light, 0)
            for d in (-.2, 0, .2):
                s += path(f"M{n(x+width*d)} 208V215", w=2.6, stroke=FAMILY["thruster"][1])
        if tier == 1:
            for y in (112, 186):
                s += rect(cx - 34, y, 68, 9, 3, LEATHER, IN) + k.bolts([(cx - 38, y + 4.5), (cx + 38, y + 4.5)])
        if tier == 4:
            s += k.constellation([(cx - 24, 196), (cx - 8, 184), (cx + 10, 192), (cx + 26, 180)], 5)
    # Control station.
    s += rect(132, 124, 88, 94, 12, k.M1, OUT) + rect(138, 130, 76, 82, 8, k.M2, 1.3)
    s += k.bottled_star(176, 156, 18, "weapon", 5) + k.gauge(155, 195, 12, -50 + tier * 35) + k.valve(197, 195, 10)
    if tier == 1:
        s += k.patch(206, 138, 24, 18, 18)
    return s + k.bolts([(144, 136), (208, 136)] if tier > 1 else [(144, 136)])
