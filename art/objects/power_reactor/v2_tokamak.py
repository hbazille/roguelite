"""A fusion reactor in the shape of a ring. A thick round tube seen from above, open on top, with green
plasma turning inside. Thick magnet coils are wrapped around the tube at regular intervals. In the
center, a solenoid seen from above, joined to the ring by pipes. Below on the left, a round injector
tank feeds the ring through a thick pipe.
T1: Six magnets, weak plasma, a repair plate, a hand wheel on the injector.
T2: Eight magnets, a radiation sign on the injector.
T3: Ten magnets, bright plasma, a large gauge on the injector.
T4: A captured star in the center feeds a ring of stars; eight starlight magnets, a second star in the injector."""
from kit.shapes import *

SHAPE = ["XX", "XX", "X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    c, r = 112, 79
    # Injector.
    s = k.pipe("M48 304V170", 24, k.trim) + rect(29, 226, 38, 14, 4, k.M2, IN)
    if tier == 4:
        s += k.ring(48, 304, 44, 12, 3, 5) + k.bottled_star(48, 304, 29, "power", 5)
    else:
        s += k.dome(48, 304, 44) + k.bolts(around(48, 304, 38, 10), 2.8)
        s += {1: k.valve(48, 304, 20), 2: trefoil(48, 304, 22), 3: k.gauge(48, 304, 23, 40)}[tier]
    s += "".join(k.pipe(f"M{c} {c}L{n(x)} {n(y)}", 11, k.trim) for x, y, _ in around(c, c, r - 14, 4))
    # The tube and its plasma.
    s += circle(c, c, r, "none", 49) + circle(c, c, r, "none", 42.5, k.M1) + circle(c, c, r + 15.5, "none", 4, k.M3)
    s += circle(c, c, r, "none", 27) + circle(c, c, r, "none", 23.5, dark) + circle(c, c, r, "none", 9 + tier * 3.6, base)
    if tier > 1:
        s += circle(c, c, r, "none", 3 + tier * 2, light)
    if tier == 3:
        s += circle(c, c, r, "none", 3.4, "#FFFFFF", 'stroke-dasharray="30 18"')
    if tier == 4:
        s += "".join(big_star(x, y, 14) for x, y, _ in around(c, c, r, 8, 22.5))
    # Magnets.
    for x, y, a in around(c, c, r, {1: 6, 2: 8, 3: 10, 4: 8}[tier]):
        s += group(rect(-10, -28.5, 20, 57, 5, k.C1, OUT * .9) + "".join(rect(d, -27, 8, 54, 3, k.C2, 1.4) + path(f"M{d+2.6} -21V8", w=1.6, stroke=k.C3) for d in (-8.5, .5)), x, y, a)
    # Solenoid.
    if tier == 4:
        return s + k.ring(c, c, 40, 12, 2.6, 5) + k.bottled_star(c, c, 27, "power", 4)
    s += k.spiral(c, c, 32 + tier * 2, 2 + tier, 14) + k.bottled_star(c, c, 10, "power", 3)
    return s + (k.patch(166, 168, 32, 22, -45) if tier == 1 else "")
