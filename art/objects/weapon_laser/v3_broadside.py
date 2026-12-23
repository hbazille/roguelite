"""A row of small laser guns on a wide rail, three tiles wide, like the broadside of an old warship: it hits
several tiles side by side. Each gun has a red armored house with a round glass, and a short barrel
pointing up. A long rail with bolts carries them all.
At both ends, behind the rail, a big glass energy tank in a bolted collar.
T1: Two guns, dim tanks, and an empty mount in the middle.
T2: Three guns.
T3: Five guns in a tight row.
T4: Four star crystals instead of barrels, joined by a line of light, a captured star in each tank."""
from kit.shapes import *

SHAPE = ["XXX", "X.X"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    pdark, paint, plight = k.paint("weapon")
    s = ""
    for x in (48, 304):
        s += k.pipe(f"M{x-20} 84V170", 11, k.trim) + k.pipe(f"M{x+20} 84V170", 11, k.trim)
        if tier == 4:
            s += k.bottled_star(x, 176, 34, "weapon", 7)
        else:
            s += k.ring(x, 176, 43, 12, 2.8, 5) + circle(x, 176, 32, dark, OUT) + circle(x, 176, 18 + tier * 4, red, 0) + circle(x, 176, 6 + tier * 4, light, 0) + path(f"M{x-23} 169A24 24 0 0 1 {x-7} 153", w=3.6, stroke="#FFFFFF")
            s += "".join(group(rect(-4, -34, 8, 68, 2, k.K2, IN), x, 176, a) for a in ((0,) if tier == 1 else (45, -45)))
    s += k.beam(4, 58, 344, 14) + k.beam(4, 78, 344, 14) + k.bolts([(12, 85), (340, 85)], 3)
    places = {1: (48, 304), 2: (48, 176, 304), 3: (38, 107, 176, 245, 314), 4: (44, 132, 220, 308)}[tier]
    if tier == 1:
        s += circle(176, 70, 23, k.M1, OUT) + circle(176, 70, 13, k.M0, IN) + k.bolts(around(176, 70, 18, 6), 2.4) + cable("M84 74Q130 56 156 76")
    if tier == 4:
        s += path("M44 24H308", w=6) + path("M44 24H308", w=3, stroke=light)
    for x in places:
        w = 26 if tier == 3 else 32
        if tier == 4:
            s += path(f"M{x-20} 56Q{x-30} 28 {x-17} 6M{x+20} 56Q{x+30} 28 {x+17} 6", w=10) + path(f"M{x-20} 56Q{x-30} 28 {x-17} 6M{x+20} 56Q{x+30} 28 {x+17} 6", w=6, stroke=k.K2)
            s += path(f"M{x} 2L{x+14} 26L{x} 52L{x-14} 26Z", red, IN) + path(f"M{x} 2V52L{x-14} 26Z", light, 0, "none") + star(x, 25, 11)
        else:
            for d in (0,) if tier < 3 else (-8, 8):
                b = 18 if tier < 3 else 12
                s += rect(x + d - b / 2, 10, b, 40, 2, k.M2, OUT * .9) + rect(x + d - b / 2 + 3, 16, 3, 28, 1.5, k.M4, 0) + rect(x + d - b / 2 - 2.5, 4, b + 5, 11, 3, k.K2, IN) + rect(x + d - 3, 2.5, 6, 7, 2, red, 1.3)
        s += path(f"M{x-w*.6} 40H{x+w*.6}L{x+w} 58V82L{x+w*.7} 93H{x-w*.7}L{x-w} 82V58Z", pdark, OUT) + path(f"M{x-w*.55} 44H{x+w*.55}L{x+w*.86} 60V80L{x+w*.62} 89H{x-w*.62}L{x-w*.86} 80V60Z", paint, 0, "none") + path(f"M{x-w*.5} 46H{x+w*.5}", w=2, stroke=plight)
        s += k.bottled_star(x, 68, 13, "weapon", 4)
    return s + (k.patch(326, 82, 24, 16, -20) if tier == 1 else "")
