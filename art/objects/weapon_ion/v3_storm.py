"""A storm generator on a square of four tiles: it does not aim, it lets lightning gather and jump. Flat
Tesla coils stand in the corners, joined to a large central cyan ball by arms. Lightning runs
from each coil to the ball.
T1: Two coils in opposite corners, two empty sockets.
T2: Three coils, the last socket is empty.
T3: Four large coils, a pipe frame between them.
T4: Four star balls and a large captured star in the center, with an orbit ring."""
from kit.shapes import *

SHAPE = ["XX", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    c, corners = 112, [(42, 42), (182, 182), (182, 42), (42, 182)]
    s = ""
    if tier >= 3:
        s += "".join(k.pipe(d, 10) for d in ("M42 42H182", "M42 182H182", "M42 42V182", "M182 42V182"))
    s += "".join(k.pipe(f"M{c} {c}L{x} {y}", 16) for x, y in corners)
    if tier == 4:
        s += circle(c, c, 72, "none", 10) + circle(c, c, 72, "none", 6, k.K2)
    s += k.ring(c, c, 57, 14, 3.4) + k.bottled_star(c, c, 32 + tier * 1.5, "shield", 5)
    for i, (x, y) in enumerate(corners):
        a = (1 if x > c else -1, 1 if y > c else -1)
        if tier == 4:
            s += k.bottled_star(x, y, 28, "shield", 6)
        elif i > tier:
            s += circle(x, y, 26, k.M1, OUT) + circle(x, y, 16, k.M0, IN) + k.bolts(around(x, y, 21, 6), 2.4)
            continue
        else:
            s += k.spiral(x, y, 38, 2 + tier, 14) + k.dome(x, y, 14, FAMILY["shield"])
        p = lambda d, e: (c + a[0] * d + a[1] * e, c + a[1] * d - a[0] * e)
        s += zigzag([p(48, 5), p(41, 11), p(38, 1), p(28, 6)], light, 2 + tier * .4)
    return s + (k.patch(150, 74, 28, 20, 45) if tier == 1 else "")
