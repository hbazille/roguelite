"""A launch rail in the shape of a corner. A long track with cross ties holds one big rocket lying flat and
pointing up. In the angle, a loading winch. To the right, spare rockets lie on a cradle, noses toward
the winch.
T1: A small rocket held by leather straps, a missing tie, one spare rocket.
T2: A larger rocket held by two metal clamps, two spare rockets.
T3: Two rockets side by side on the track, three spare rockets, a gauge on the winch.
T4: One huge obsidian rocket with a star on its body, held by starlight claws, and another one as a spare."""
from kit.shapes import *

SHAPE = ["X..", "X..", "XXX"]


def draw(tier):
    k = Kit(tier)
    s = ""
    # Spare rockets.
    s += k.beam(80, 268, 266, 12) + k.beam(80, 328, 266, 12)
    spares = {1: (0,), 2: (-20, 20), 3: (-28, 0, 28), 4: (0,)}[tier]
    for d in spares:
        s += k.rocket(226, 304 + d, 214, {1: 40, 2: 27, 3: 20, 4: 54}[tier], -90)
    s += "".join(rect(x, 260, 12, 88, 4, k.K2, OUT * .85) + k.bolts([(x + 6, 267), (x + 6, 341)], 3) for x in ((226,) if tier == 4 else (190, 256)))
    # Track.
    for i in range(8):
        if tier > 1 or i != 2:
            s += rect(5, 22 + i * 30, 86, 10, 3, k.wood[1], IN)
    s += k.beam(16, 8, 11, 270) + k.beam(69, 8, 11, 270)
    if tier == 3:
        s += k.rocket(27, 124, 234, 32) + k.rocket(69, 124, 234, 32)
    else:
        s += k.rocket(48, 126, *{1: (180, 34), 2: (232, 46), 4: (242, 58)}[tier])
    if tier == 1:
        s += "".join(rect(12, y, 72, 9, 3, LEATHER, IN) + k.bolts([(14, y + 4.5), (82, y + 4.5)], 3) for y in (106, 158))
    elif tier < 4:
        s += "".join(rect(5, y, 86, 12, 4, k.K2, OUT * .85) + rect(10, y + 2.5, 76, 2.8, 1, k.K3, 0) + k.bolts([(11, y + 6), (85, y + 6)], 3) for y in (92, 166))
    else:
        for side in (-1, 1):
            for y in (108, 176):
                d = f"M{48+side*40} {y+12}Q{48+side*42} {y-6} {48+side*22} {y-4}"
                s += path(d, w=12) + path(d, w=7.6, stroke=k.K2)
    # Winch.
    s += rect(6, 262, 84, 84, 14, k.M1, OUT) + rect(13, 269, 70, 70, 9, k.M2, 1.3) + k.valve(48, 304, 24)
    if tier == 3:
        s += k.gauge(70, 326, 12, 40)
    return s + (k.patch(24, 328, 30, 20, 14) if tier == 1 else "")
