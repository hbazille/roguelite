"""A hangar for drones, made of round landing pads joined by steel catwalks. Three pads with red rims, a
white H and two clamps: one at the top, one at the bottom left, one at the bottom right. In the
center, a round control tower with a red glass dome. On its left, a red fuel tank with a hand
wheel; on its right, a crane gear. Pads stay empty: the game draws the drones on them.
T1: Only the top pad works. The two others are closed by rusty shutters with a crossed plank.
T2: Two pads work, the last one is closed.
T3: The three pads work, with runway lights around them.
T4: A fourth pad replaces the tower dome in the center, a ring of stars turns around each pad."""
from kit.shapes import *

SHAPE = [".X.", "XXX", "X.X"]
PADS = [(176, 48), (48, 304), (304, 304), (176, 176)]  # where drones are parked, one more per tier


def pad(k, x, y, works):
    dark, red, light = k.paint("weapon")
    s = circle(x, y, 45, red if works else k.M1, OUT) + circle(x, y, 41, "none", 1.8, light if works else k.M3)
    if not works:
        s += circle(x, y, 36, k.M2, IN)
        for d in (-24, -12, 0, 12, 24):
            half = (35 ** 2 - d ** 2) ** .5
            s += path(f"M{n(x-half)} {y+d}H{n(x+half)}", w=IN)
        for a in (45, -45):
            s += group(rect(-37, -6, 74, 12, 2, k.wood[1], IN) + k.bolts([(-30, 0), (30, 0)], 2.4), x, y, a)
        return s
    s += circle(x, y, 36, k.M2, IN) + circle(x, y, 28, "none", 3, CREAM) + path(f"M{x-9} {y-13}V{y+13}M{x+9} {y-13}V{y+13}M{x-9} {y}H{x+9}", w=4.5, stroke=CREAM)
    if k.tier == 3:
        s += "".join(k.lamp(px, py, 3, YELLOW) for px, py, _ in around(x, y, 40.5, 8, 22.5))
    if k.tier == 4:
        s += "".join(star(px, py, 6) for px, py, _ in around(x, y, 40.5, 8, 22.5))
    for side in (-1, 1):
        s += rect(x + side * 37 - 9, y - 9, 18, 18, 4, k.K2, IN) + rect(x + side * 29 - 5, y - 5, 10, 10, 2, k.M3, IN) + k.bolt(x + side * 38, y, 3)
    return s


def catwalk(k, x, y, w, h):
    s = rect(x, y, w, h, 3, k.M1, OUT)
    if w > h:
        s += "".join(path(f"M{i} {y+3}V{y+h-3}", w=1.4, stroke=k.M3) for i in range(int(x) + 8, int(x + w) - 3, 9))
    else:
        s += "".join(path(f"M{x+3} {i}H{x+w-3}", w=1.4, stroke=k.M3) for i in range(int(y) + 8, int(y + h) - 3, 9))
    return s


def draw(tier):
    k = Kit(tier)
    s = catwalk(k, 159, 70, 34, 80) + catwalk(k, 30, 159, 292, 34) + catwalk(k, 31, 176, 34, 100) + catwalk(k, 287, 176, 34, 100)
    for i in range(3):
        s += pad(k, *PADS[i], i < tier)
    # Fuel, on the left.
    s += k.pipe("M80 176H130", 9, (k.K2, k.K2, k.K3)) + k.tank(48, 176, 56, 88, k.paint("weapon")) + k.valve(48, 176, 13, k.K2)
    # Crane gear, on the right.
    s += k.gear(304, 176, 40, 12, .3) + path("M304 176L262 150", w=15) + path("M304 176L262 150", w=10, stroke=k.M2) + path("M304 176L262 150", w=2.6, stroke=k.M4) + k.dome(304, 176, 11, k.trim)
    s += path("M262 150Q250 156 256 166", w=7) + path("M262 150Q250 156 256 166", w=3.8, stroke=k.K2)
    if tier == 4:
        return s + pad(k, 176, 176, True)
    s += k.ring(176, 176, 45, 12, 3) + k.bottled_star(176, 176, 22, "weapon", 6)
    return s + (k.patch(200, 204, 24, 18, -30) if tier == 1 else "")
