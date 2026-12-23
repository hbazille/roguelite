"""A bow shield, curved like an arch and open toward the back, made to stand around a room or a corridor.
A thick arched pipe carries Tesla coils topped by cyan balls. At the top of the arch, a cyan glass
dome in a bolted collar.
T1: Two coils at the feet, two empty sockets on the shoulders.
T2: Four coils.
T3: Four large coils, a second inner pipe, cyan lamps along the arch.
T4: Star balls on an arch of obsidian, joined by a thread of light."""
from kit.shapes import *

SHAPE = ["XXX", "X.X"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    arch = "M48 176V96Q48 48 96 48H256Q304 48 304 96V176"
    s = k.pipe(arch, 26)
    if tier == 3:
        s += k.pipe("M72 176V104Q72 72 104 72H248Q280 72 280 104V176", 9, k.trim)
        s += "".join(k.lamp(x, y, 5, base) for x, y in ((106, 40), (246, 40), (42, 110), (310, 110)))
    if tier == 4:
        s += path(arch, w=3.5, stroke=light) + "".join(star(x, y, 8) for x, y in ((48, 118), (304, 118), (112, 48), (240, 48)))
    for i, (x, y) in enumerate(((48, 176), (304, 176), (50, 50), (302, 50))):
        if tier == 4:
            s += k.bottled_star(x, y, 33 if i < 2 else 27, "shield", 6)
        elif tier == 1 and i > 1:
            s += circle(x, y, 27, k.M1, OUT) + circle(x, y, 16, k.M0, IN) + k.bolts(around(x, y, 21.5, 6), 2.6)
        else:
            s += k.spiral(x, y, 36 + tier * 2 if i < 2 else 34 + tier * 2, 2 + tier, 15) + k.dome(x, y, 15, FAMILY["shield"])
    s += k.ring(176, 48, 44, 14, 3, 5) + k.bottled_star(176, 48, 24 + tier * 1.5, "shield", 5)
    return s + (k.patch(236, 52, 28, 20, 10) if tier == 1 else "")
