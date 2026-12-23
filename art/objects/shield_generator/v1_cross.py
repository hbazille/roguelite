"""A light shield projector in the shape of a cross. A cyan glass dome in a bolted collar in the center,
and one Tesla tower at the end of each arm: a thick flat coil topped by a cyan ball. Arms wound with
coils join the dome to the towers.
T1: Two towers, top and bottom; the side arms end in empty sockets.
T2: Four towers.
T3: Four larger towers with double coils on the arms, and lightning.
T4: Four star balls around a captured star, arms of obsidian inlaid with stars."""
from kit.shapes import *

SHAPE = [".X.", "XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    s = ""
    for a in (0, 90, 180, 270):
        works = tier > 1 or a in (0, 180)
        arm = k.pipe("M0 0V-120", 24)
        if tier == 4:
            arm += star(0, -76, 9) + k.bottled_star(0, -128, 34, "shield", 7)
        elif works:
            arm += k.coil(0, -84, 22, 46, 3) + (k.coil(0, -78, 34, 52, 4) if tier == 3 else "")
            arm += k.spiral(0, -128, 38 + tier, 2 + tier, 15) + k.dome(0, -128, 16, FAMILY["shield"])
        else:
            arm += circle(0, -128, 30, k.M1, OUT) + circle(0, -128, 18, k.M0, IN) + k.bolts(around(0, -128, 24.5, 6), 2.8)
        if tier == 3:
            arm += zigzag([(28, -66), (33, -76), (25, -84), (31, -96)], light, 3)
        s += group(arm, 176, 176, a)
    s += k.ring(176, 176, 64, 16, 3.8, 7) + k.bottled_star(176, 176, 38 + tier * 2, "shield", 6)
    if tier < 4:
        s += path(polygon([p[:2] for p in around(176, 176, 32 + tier * 2, 6)]), "none", 1.8, light)
    return s + (k.patch(218, 218, 30, 20, -45) if tier == 1 else "")
