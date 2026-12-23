"""A mechanical mainframe computer in the shape of an L. A tall steel cabinet with spinning tape reels at
the top, a big violet lens, rows of small lamps, and a telephone switchboard with plugged cables.
At its foot, to the right, a desk with a typewriter keyboard and a strip of printed paper.
Violet only on the lens and the lamps.
T1: One reel, the second is missing, half of the lamps are dead, few cables.
T2: Two reels, all the lamps, a full switchboard.
T3: Four reels, a second lens on the desk, golden trim.
T4: The reels are turning star discs, the switchboard is a constellation linked by light."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]


def reel(k, x, y, r):
    if k.tier == 4:
        return circle(x, y, r, k.K2, OUT * .8) + circle(x, y, r * .8, FAMILY["nerve"][0], IN) + circle(x, y, r * .55, "none", 1.3, FAMILY["nerve"][1]) + big_star(x, y, r * .7)
    s = circle(x, y, r, k.K2, OUT * .8) + circle(x, y, r * .8, LEATHER, IN) + circle(x, y, r * .42, CREAM, IN)
    return s + "".join(circle(px, py, r * .09, INK, 0) for px, py, _ in around(x, y, r * .23, 3))


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["nerve"]
    # Desk at the foot, then the cabinet.
    s = rect(70, 262, 150, 86, 10, k.M1, OUT) + rect(76, 268, 138, 74, 7, k.M2, 1.3)
    s += rect(4, 4, 88, 344, 11, k.M1, OUT) + rect(10, 10, 76, 332, 7, k.M2, 1.3)
    # Tape reels.
    if tier == 3:
        places = [(29, 32, 16.5), (67, 32, 16.5), (29, 72, 16.5), (67, 72, 16.5)]
    else:
        places = [(48, 34, 23), (48, 84, 23)]
        s += path("M26 34V84M70 34V84", w=4.4) + path("M26 34V84M70 34V84", w=2, stroke=LEATHER if tier < 4 else light)
    if tier == 1:
        s += circle(48, 84, 21, k.M0, IN) + k.bolt(48, 84, 4)
        places = places[:1]
    s += "".join(reel(k, *p) for p in places)
    s += k.bottled_star(48, 138, 18, "nerve", 5)
    for i, x in enumerate((18, 78)):
        for j, y in enumerate((120, 132, 144, 156)):
            dead = tier == 1 and (i + j) % 2
            s += k.lamp(x, y, 4, k.M0 if dead else light if (i + j) % 2 else base)
    # Switchboard.
    s += rect(15, 172, 66, 88, 5, k.M0, IN)
    if tier == 4:
        pts = [(26, 246), (38, 222), (28, 200), (50, 186), (68, 202), (58, 226), (70, 246)]
        s += path("M" + "L".join(f"{x} {y}" for x, y in pts), w=2, stroke=light) + "".join(star(x, y, 9 if i % 2 else 7) for i, (x, y) in enumerate(pts))
    else:
        for row in range(6):
            for col in range(5):
                s += circle(24 + col * 12, 183 + row * 13.4, 3.2, k.K2, 1)
        s += cable("M24 183Q34 236 48 210", RED, 3.2)
        if tier > 1:
            s += cable("M72 183Q78 230 60 236", base, 3.2) + cable("M36 250Q46 256 48 196", YELLOW, 3.2)
        if tier == 3:
            s += cable("M24 236Q40 200 72 223", light, 3.2)
    for y in (276, 286, 296):
        s += rect(24, y, 48, 5, 2.5, INK, 0)
    s += k.gauge(48, 322, 13, -30 + 30 * tier)
    # Printer paper and keyboard.
    s += rect(114, 252, 58, 36, 2, CREAM, IN) + path("M121 259H164M121 265H154M121 271H166M121 277H148", w=1.7, stroke=INK if tier < 4 else base) + rect(104, 282, 78, 8, 4, k.K2, IN)
    for row in range(3):
        for col in range(8):
            x, y = 104 + col * 14, 300 + row * 14.5
            if tier == 1 and (row, col) in ((0, 3), (2, 6)):
                s += circle(x, y, 3.4, k.M0, 1)
                continue
            s += circle(x, y + 1.4, 5.8, INK, 0) + circle(x, y - .3, 5.3, base if (row, col) in ((0, 7), (2, 0)) else CREAM, 1.3)
    if tier >= 3:
        s += k.bottled_star(200, 278, 8, "nerve", 3)
    if tier == 1:
        s += k.patch(74, 270, 26, 20, 14) + k.patch(196, 278, 26, 16, -8)
    return s
