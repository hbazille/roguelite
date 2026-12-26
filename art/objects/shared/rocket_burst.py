"""A missile that a drone destroys in flight: a comic book explosion with the broken missile thrown out of it. Behind, dark puffs of smoke. In the middle, spiky
red, orange and yellow layers, white in the center. On top, large pieces of the missile fly away from the center, cut with jagged edges, in the red of the weapons
and the metal of the tier: its nose, its tail with its two fins, a piece of its pale body with a metal ring, and small bolts. Everything is still: the game makes
it grow, then fade.
T1: A small burst, a round red nose, a short copper tail, one piece of body.
T2: A larger burst, a sharp nose with a silver tip, a piece of body with a red band, two bolts.
T3: A full-size burst, a nose with a golden tip, a red booster with its golden cone on the other side, four bolts.
T4: The largest one, with a large white star in the center: an obsidian spike with an amethyst edge, a red wing swept back, and small white stars instead of bolts."""
from kit.shapes import *

PIXELS = (176, 176)
C = 88
SMOKE = ("#3B2F45", "#5A4A63")


def puffs(size):
    """Two tones of smoke, outlined as one cloud."""
    spots = [(x, y, r) for r, (x, y, _) in zip((22, 17, 24, 18, 21, 16, 23), around(C, C, 50 * size, 7, 20))]
    edge = "".join(circle(x, y, r * size + OUT / 2, INK, 0) for x, y, r in spots)
    return edge + "".join(circle(x, y, r * size, SMOKE[0], 0) for x, y, r in spots) + "".join(circle(x - 4, y - 5, r * size * .6, SMOKE[1], 0) for x, y, r in spots)


def torn(w, y, side):
    """A jagged edge across a tube of width w, from one side to the other."""
    return "".join(f"L{n(side * w * (.5 - i / 4))} {n(y + (6 if i % 2 else -3))}" for i in range(5))


def nose(k, tier, red, light):
    """The front of the missile, pointing up, torn at its foot."""
    if tier == 4:
        return path(f"M0 -40L15 12{torn(30, 12, 1)}Z", k.M1, OUT) + path("M0 -30L-3 8H-9Z", k.K2, 0) + path("M0 -30L-3 8", w=2, stroke=k.K3)
    r, h = (17, 30) if tier == 1 else (14, 36)
    s = path(f"M{-r} 10C{-r} {-h*.4} {-r*.5} {-h*.8} 0 {-h}C{r*.5} {-h*.8} {r} {-h*.4} {r} 10{torn(2 * r, 10, 1)}Z", red, OUT)
    s += path(f"M{n(-r*.5)} 2C{n(-r*.5)} -10 {n(-r*.4)} -16 {n(-r*.15)} {n(-h*.72)}", w=2.8, stroke=light)
    return s if tier == 1 else s + path(f"M-7 {-h+13}C-6 {-h+7} -3 {-h+3} 0 {-h}C3 {-h+3} 6 {-h+7} 7 {-h+13}Z", k.M2, OUT * .8)


def tail(k, tier, red, light):
    """The back of the missile, pointing down, with its two fins and its nozzle."""
    r = 16 if tier == 1 else 14
    if tier == 4:
        s = path("M-6 -16L-34 14V34L-18 20L-4 18Z", red, OUT) + path("M-12 -4L-30 16V27", w=4, stroke=k.K2)
        return s + path("M6 -16L34 14V34L18 20L4 18Z", red, OUT) + path("M12 -4L30 16V27", w=4, stroke=k.K2) + path(f"M-14 -12V20L-8 26H8L14 20V-12{torn(28, -12, 1)}Z", k.M1, OUT) + rect(-15, 8, 30, 8, 2, k.K2, IN)
    s = "".join(path(f"M{a*(r-2)} -8L{a*(r+16)} 6V26L{a*(r-2)} 20Z", red, OUT * .9) + path(f"M{a*(r+8)} 5V16", w=2.6, stroke=light) for a in (-1, 1))
    s += path(f"M{n(-r*.55)} 20H{n(r*.55)}L{n(r*.8)} 33H{n(-r*.8)}Z", k.M0, OUT * .8)
    return s + path(f"M{-r} -14V22H{r}V-14{torn(2 * r, -14, 1)}Z", CREAM, OUT) + rect(-r - 2, 10, 2 * r + 4, 9, 2, k.M2, IN) + rect(-r + 1, 12, r * .8, 2.4, 1, k.M3, 0)


def shell(k, tier, red):
    """A piece of the body, torn at both ends."""
    if tier == 4:
        return path("M-15 -13L-4 -17L3 -11L15 -15L12 4L16 13L4 10L-3 16L-13 11Z", k.M1, OUT) + path("M-9 -8V8", w=3, stroke=k.K2) + star(4, -1, 7)
    s = path("M-14 -14L-5 -10L2 -16L8 -11L14 -15V13L7 9L1 15L-6 10L-14 14Z", CREAM, OUT) + rect(-14, -4, 28, 8, 0, red if tier > 1 else k.M2, IN)
    return s + path("M8 -9V9", w=3, stroke="#B9AE9C")


def booster(k, red):
    return path(f"M-9 -6C-9 -18 -4 -24 0 -27C4 -24 9 -18 9 -6V14{torn(18, 14, 1)}Z", red, OUT) + path("M-9 -8C-9 -18 -4 -24 0 -27C4 -24 9 -18 9 -8Z", k.M2, OUT * .8) + rect(-10, 2, 20, 7, 2, k.M2, IN)


def draw(tier):
    k = Kit(tier)
    _, red, light = k.paint("weapon")
    size, points = {1: (.76, 9), 2: (.88, 10), 3: (1, 12), 4: (1, 12)}[tier]
    at = lambda content, turn, far, scale=1: group(content, C + far * size * sin(turn * pi / 180), C - far * size * cos(turn * pi / 180), turn, scale * (.8 + .2 * size))
    s = puffs(size)
    for color, big, small, w, turn in (("#E0393E", 66, 40, OUT, 0), ("#FF7A2E", 53, 32, 0, 8), ("#FFC93F", 39, 24, 0, 0)):
        s += burst(C, C, big * size, small * size, points, color, w, turn)
    s += big_star(C, C, 34) if tier == 4 else star(C, C, 28 * size)
    s += at(nose(k, tier, red, light), 38, 56) + at(group(tail(k, tier, red, light), 0, 0, 180), 218, 54)
    s += at(shell(k, tier, red), 300, 58)
    if tier == 3:
        s += at(booster(k, red), 125, 60)
    small = [(80, 70), (165, 66), (340, 72), (262, 70)][:{1: 0, 2: 2, 3: 4, 4: 4}[tier]]
    for turn, far in small:
        x, y = C + far * size * sin(turn * pi / 180), C - far * size * cos(turn * pi / 180)
        s += star(x, y, 9) if tier == 4 else k.bolt(x, y, 5)
    return s
