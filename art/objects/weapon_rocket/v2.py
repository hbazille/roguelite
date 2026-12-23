"""A long-range missile launcher seen from above, shaped like a spear. A long sharp missile lies on a launch rail three tiles long,
pointing up. The rail is a metal girder, wide at the bottom and narrow at the top. At the foot, a red
armored housing, narrow at the front, turns on a bolted ring. On both sides, a swept blast shield held by a hydraulic jack.
Only the housing is in the ship.
T1: A small missile held by leather straps, a patched housing.
T2: A larger missile held by two metal clamps.
T3: Two missiles side by side, golden clamps, a gauge on each shield.
T4: One huge obsidian missile with a star on its body, held by starlight claws, a captured star in the housing."""
from kit.shapes import *

SHAPE = [".O.", ".O.", "OXO"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    s = ""
    for side in (-1, 1):
        at = lambda pts: polygon([(176 + side * a, b) for a, b in pts])
        s += k.pipe(f"M{176+side*40} 322H{176+side*134}", 11, k.trim)
        s += path(at([(56, 250), (76, 250), (172, 306), (172, 338), (150, 338), (56, 288)]), k.M1, OUT) + path(at([(62, 258), (76, 258), (164, 309), (164, 318), (62, 268)]), k.M2, 0, "none") + path(at([(62, 274), (164, 326), (152, 331), (62, 284)]), red, IN)
        s += k.bolts([(176 + side * a, b) for a, b in ((84, 268), (118, 288), (152, 309))], 3.4)
        if tier == 3:
            s += k.gauge(176 + side * 104, 326, 14, 30 * side)
        if tier == 4:
            s += k.bottled_star(176 + side * 104, 326, 12, "weapon", 4)
    s += k.ring(176, 292, 54, 16, 3.2)
    # Rail.
    s += path("M158 56H194L218 256H134Z", k.M1, OUT) + path("M166 70H186L200 246H152Z", k.M0, IN)
    s += "".join(path(f"M{n(160-(y-60)*.12)} {y}L{n(192+(y-26)*.12)} {y+34}M{n(192+(y-60)*.12)} {y}L{n(160-(y-26)*.12)} {y+34}", w=7) + path(f"M{n(160-(y-60)*.12)} {y}L{n(192+(y-26)*.12)} {y+34}M{n(192+(y-60)*.12)} {y}L{n(160-(y-26)*.12)} {y+34}", w=3.6, stroke=k.M2) for y in (72, 110, 148, 186))
    if tier == 3:
        s += k.rocket(155, 130, 226, 28) + k.rocket(197, 130, 226, 28)
    else:
        s += k.rocket(176, *{1: (128, 190, 34), 2: (126, 240, 44), 4: (127, 246, 56)}[tier])
    if tier == 1:
        s += "".join(rect(138, y, 76, 10, 3, LEATHER, IN) + k.bolts([(142, y + 5), (210, y + 5)], 3) for y in (120, 166))
    elif tier < 4:
        s += "".join(rect(176 - w / 2, y, w, 13, 4, k.K2, OUT * .85) + rect(181 - w / 2, y + 3, w - 10, 2.8, 1, k.K3, 0) + k.bolts([(183 - w / 2, y + 7), (169 + w / 2, y + 7)], 3) for y, w in ((112, 80), (176, 92)))
    else:
        for side in (-1, 1):
            for y in (110, 184):
                d = f"M{176+side*42} {y+18}Q{176+side*44} {y-6} {176+side*20} {y-4}"
                s += path(d, w=12) + path(d, w=7.6, stroke=k.K2)
    s += k.hull(176, 294, 104, 104) + k.bottled_star(176, 294, 20 + tier, "weapon", 6)
    s += "".join(rect(176 + d - 3, 327, 6, 12, 2, INK, 0) for d in (-15, -5, 5, 15))
    return s + (k.patch(208, 318, 28, 18, 30) if tier == 1 else "")
