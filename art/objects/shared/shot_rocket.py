"""A missile flying up, seen from the side, in the red of the weapons: a nose, a straight body with a dark seam, fins at the tail and a dark nozzle. A launcher
always fires a single one, so each tier is another missile, more and more advanced, known by its outline alone. Separate part: the flame that comes out of each
nozzle, long and pointed, which never stops moving.
T1: A short fat rocket, like a big firework: a round red nose, a pale body with a copper ring at each end, a repair plate, two wide square fins, a small flame.
T2: A slender clean missile, longer: a sharp silver tip on a red nose, a pale body with a red band and silver rings, two small fins in the middle, three swept
fins at the tail.
T3: A heavy missile with three engines: a long pale body with a golden tip, golden rings and two red bands, and on each side a red booster with a golden nose
cone and a golden strap, with its own nozzle and its own flame.
T4: The longest one, a captured star that flies: a faceted obsidian body with amethyst edges, a white star behind a round window lit in cyan, a long obsidian
spike at the nose, two large red wings swept back with amethyst edges and a second pair of small ones, and a large white and blue flame."""
from kit.shapes import *

PIXELS = (96, 280)
X, TOP = 48, 8
FIRE, STARLIGHT = ("#FF5A1F", "#FFC23A", "#FFF7D6"), ("#1C86E0", "#5FE0FF", "#FFFFFF")


def flame(w, h, t, colors):
    """One drawing of a flame that hangs from its top, at the moment t (0 to 1) of its loop."""
    s = ""
    for part, color, late in ((1, colors[0], 0), (.62, colors[1], .2), (.32, colors[2], .4)):
        a, top, r = 2 * pi * (t - late), 4 - h / 2, (w / 2 - 4) * part
        tip, lean = top + (h - 12) * (part * .75 + .25) * (.86 + .14 * sin(a)), w * .07 * sin(a * 2 + 1)
        s += path(f"M{n(-r*.8)} {n(top)}C{n(-r*1.3)} {n(top+h*.24)} {n(-r*.5+lean)} {n(top+h*.44)} {n(lean)} {n(tip)}"
                  f"C{n(r*.5+lean)} {n(top+h*.44)} {n(r*1.3)} {n(top+h*.24)} {n(r*.8)} {n(top)}Z", color, OUT * .9 if part == 1 else 0, INK if part == 1 else "none")
    return s


def engine(k, x, end, r, w, h, colors=FIRE, phase=0):
    """A nozzle under the tail, and its flame."""
    s = separate("fire", x, end + 8 + h / 2, w, h, frames=[flame(w, h, i / 6 + phase, colors) for i in range(6)], period=.32)
    return s + path(f"M{n(x-r*.55)} {end-2}H{n(x+r*.55)}L{n(x+r*.8)} {end+11}H{n(x-r*.8)}Z", k.M0, OUT * .8)


def nose(x, r, top, foot, color, sharp=.5):
    """A cone with curved sides, from its point to the body. The sharper, the thinner near its point."""
    h = foot - top
    return path(f"M{n(x-r)} {n(foot)}C{n(x-r)} {n(foot-h*.55)} {n(x-r*(1-sharp))} {n(top+h*.18)} {n(x)} {n(top)}"
                f"C{n(x+r*(1-sharp))} {n(top+h*.18)} {n(x+r)} {n(foot-h*.55)} {n(x+r)} {n(foot)}Z", color, OUT)


def tube(x, r, top, end, color, seam):
    return rect(x - r, top, 2 * r, end - top, 0, color, OUT) + rect(x + r * .3, top + 3, r * .42, end - top - 6, 2, seam, 0)


def ring(k, x, r, y, h=9):
    return rect(x - r - 2, y, 2 * r + 4, h, 2, k.M2, IN) + rect(x - r + 1, y + 1.8, r * .8, 2.4, 1, k.M3, 0)


def fin(x, side, top, foot, span, drop, colors):
    """A fin swept back, from the side of the body. `drop`: how far its outer edge goes down."""
    red, light = colors
    s = path(f"M{n(x)} {n(top)}L{n(x+side*span)} {n(top+drop)}V{n(foot+6)}L{n(x)} {n(foot)}Z", red, OUT * .9)
    return s + path(f"M{n(x+side*span*.55)} {n(top+drop*.55+7)}V{n(foot-3)}", w=2.6, stroke=light)


def draw(tier):
    k = Kit(tier)
    _, red, light = k.paint("weapon")
    paint, seam = (red, light), "#B9AE9C"
    shine = lambda x, r, top, foot: path(f"M{n(x-r*.5)} {n(foot-5)}C{n(x-r*.5)} {n(foot-(foot-top)*.4)} {n(x-r*.35)} {n(top+(foot-top)*.4)} {n(x-r*.18)} {n(top+(foot-top)*.28)}", w=2.8, stroke=light)
    if tier == 1:
        r, neck, end = 18, TOP + 36, TOP + 106
        s = engine(k, X, end, r, 32, 52)
        s += "".join(path(f"M{X+a*(r-2)} {end-34}L{X+a*(r+17)} {end-22}V{end+4}H{X+a*(r-2)}Z", red, OUT * .9) + path(f"M{X+a*(r+9)} {end-20}V{end-3}", w=2.6, stroke=light) for a in (-1, 1))
        s += tube(X, r, neck, end, CREAM, seam) + nose(X, r, TOP, neck, red, .15) + shine(X, r, TOP, neck)
        return s + ring(k, X, r, neck - 4) + ring(k, X, r, end - 13) + k.patch(X - 4, neck + 30, 17, 12, 15)
    if tier == 2:
        r, neck, end = 14, TOP + 48, TOP + 148
        s = engine(k, X, end, r, 32, 74)
        for a in (-1, 1):
            s += fin(X + a * (r - 2), a, neck + 32, neck + 50, 12, 14, paint) + fin(X + a * (r - 2), a, end - 42, end - 2, 22, 28, paint)
        s += tube(X, r, neck, end, CREAM, seam) + rect(X - r, neck + 10, 2 * r, 9, 0, red, IN)
        s += nose(X, r, TOP, neck, red) + shine(X, r, TOP + 12, neck) + nose(X, 6, TOP, TOP + 17, k.M2, .4)
        s += ring(k, X, r, neck - 4) + ring(k, X, r, end - 13)
        return s + path(f"M{X} {end-34}V{end+3}", w=8) + path(f"M{X} {end-33}V{end+2}", w=3.6, stroke=red)
    if tier == 3:
        r, neck, end, b, low, foot = 16, TOP + 50, TOP + 164, 9, TOP + 92, TOP + 160
        s = engine(k, X, end, r, 34, 84)
        for a in (-1, 1):
            x = X + a * (r + b + 1)
            s += engine(k, x, foot, b, 22, 58, phase=.3) + fin(x + a * (b - 2), a, foot - 26, foot - 2, 12, 14, paint)
        s += tube(X, r, neck, end, CREAM, seam) + rect(X - r, neck + 10, 2 * r, 9, 0, red, IN) + rect(X - r, neck + 24, 2 * r, 5, 0, red, IN)
        s += nose(X, r, TOP, neck, red) + shine(X, r, TOP + 14, neck) + nose(X, 7.5, TOP, TOP + 20, k.M2, .4)
        for a in (-1, 1):
            x = X + a * (r + b + 1)
            s += tube(x, b, low + 16, foot, red, k.paint("weapon")[0]) + nose(x, b, low, low + 18, k.M2, .3)
        s += ring(k, X, r, neck - 4) + rect(X - r - 2 * b - 3, foot - 38, 2 * (r + 2 * b + 3), 10, 3, k.M2, IN) + rect(X - r - 2 * b + 1, foot - 36, 24, 2.6, 1, k.M3, 0)
        return s + ring(k, X, r, end - 13) + k.bolts([(X - r - b - 1, foot - 33), (X, foot - 33), (X + r + b + 1, foot - 33)], 2.8)
    r, neck, end = 17, TOP + 58, TOP + 174
    s = engine(k, X, end, r, 40, 90, STARLIGHT)
    for a in (-1, 1):
        x = X + a * (r - 2)
        s += path(f"M{x} {neck+4}L{x+a*14} {neck+32}L{x} {neck+28}Z", red, OUT * .9)
        s += path(f"M{x} {end-72}L{x+a*29} {end-18}V{end+9}L{x+a*14} {end-6}L{x} {end-6}Z", red, OUT) + path(f"M{x+a*7} {end-54}L{x+a*26} {end-17}V{end-1}", w=4.4, stroke=k.K2)
    s += path(f"M{X-r} {neck}H{X+r}V{end-10}L{X+r-6} {end}H{X-r+6}L{X-r} {end-10}Z", k.M1, OUT)
    s += path(f"M{X-r+4} {neck+4}V{end-12}M{X+r-4} {neck+4}V{end-12}", w=3, stroke=k.K2)
    # The nose is a long cut stone: one light side, one dark side.
    s += path(f"M{X} {TOP}L{X+r} {neck}H{X-r}Z", k.M1, OUT) + path(f"M{X} {TOP+9}L{X-3} {neck-4}H{X-r+5}Z", k.K2, 0) + path(f"M{X} {TOP+9}L{X-3} {neck-4}", w=2, stroke=k.K3)
    s += path(f"M{X-r-2} {neck-5}H{X+r+2}V{neck+5}H{X-r-2}Z", red, IN)
    s += circle(X, neck + 32, 15, k.K2, OUT * .8) + circle(X, neck + 32, 10.5, STARLIGHT[0], IN) + big_star(X, neck + 32, 10)
    s += rect(X - r - 2, end - 24, 2 * r + 4, 9, 2, k.K2, IN) + rect(X - r + 1, end - 22.4, r * .8, 2.4, 1, k.K3, 0)
    return s + star(X, neck + 62, 6) + star(X, neck + 78, 4)
