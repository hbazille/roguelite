"""A long slender missile flying up, seen from the side: a pointed red nose with a small steel tip, a straight pale body with a dark seam, a red band and a metal ring, two small
fins in the middle, three large swept red fins at the tail, one of them seen from its edge, and a dark nozzle. Separate part: the flame that comes out of the nozzle, long and
pointed, which never stops moving.
T1: A short missile, copper rings, a repair plate on the body.
T2: A longer one, silver rings, clean.
T3: A long one, golden rings, a second red band, larger fins.
T4: The longest one: an obsidian body with a white star, amethyst edges, and a white and blue flame."""
from kit.shapes import *

PIXELS = (96, 280)


def flame(w, h, t, colors):
    """One drawing of a flame that hangs from its top, at the moment t (0 to 1) of its loop."""
    s = ""
    for part, color, late in ((1, colors[0], 0), (.62, colors[1], .2), (.32, colors[2], .4)):
        a, top, r = 2 * pi * (t - late), 4 - h / 2, (w / 2 - 4) * part
        tip, lean = top + (h - 12) * (part * .75 + .25) * (.86 + .14 * sin(a)), w * .07 * sin(a * 2 + 1)
        s += path(f"M{n(-r*.8)} {n(top)}C{n(-r*1.3)} {n(top+h*.24)} {n(-r*.5+lean)} {n(top+h*.44)} {n(lean)} {n(tip)}"
                  f"C{n(r*.5+lean)} {n(top+h*.44)} {n(r*1.3)} {n(top+h*.24)} {n(r*.8)} {n(top)}Z", color, OUT * .9 if part == 1 else 0, INK if part == 1 else "none")
    return s


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    length, w, fire = {1: (128, 26, 62), 2: (148, 28, 74), 3: (166, 31, 84), 4: (174, 32, 90)}[tier]
    x, r, top = 48, w / 2, 8
    end, shoulder = top + length, top + length * .3
    body, seam = (CREAM, "#B9AE9C") if tier < 4 else (k.M1, k.K2)
    colors = ("#FF5A1F", "#FFC23A", "#FFF7D6") if tier < 4 else ("#1C86E0", "#5FE0FF", "#FFFFFF")
    metal, shine = (k.M2, k.M3) if tier < 4 else (k.K2, k.K3)
    span = 14 if tier < 3 else 18
    s = separate("fire", x, end + 8 + fire / 2, w + 6, fire, frames=[flame(w + 6, fire, i / 6, colors) for i in range(6)], period=.32)
    s += path(f"M{x-r*.55} {end-2}H{x+r*.55}L{x+r*.75} {end+11}H{x-r*.75}Z", k.M0, OUT * .8)
    for side in (-1, 1):
        # Small fins in the middle, large ones at the tail.
        a, b = x + side * (r - 2), top + length * .5
        s += path(f"M{n(a)} {n(b)}L{n(a+side*span*.62)} {n(b+13)}V{n(b+19)}H{n(a)}Z", red, OUT * .8)
        s += path(f"M{n(a)} {n(end-40)}L{n(a+side*span)} {n(end-14)}V{n(end+7)}L{n(a)} {n(end-3)}Z", red, OUT * .9) + path(f"M{n(a+side*span*.55)} {n(end-17)}V{n(end-4)}", w=2.4, stroke=light)
    s += path(f"M{n(x-r)} {n(shoulder)}H{n(x+r)}V{n(end)}H{n(x-r)}Z", body, OUT)
    s += rect(x + r * .3, shoulder + 3, r * .42, end - shoulder - 6, 2, seam, 0)
    s += rect(x - r, shoulder + 9, w, 8, 0, red, IN) + (rect(x - r, shoulder + 22, w, 5, 0, red, IN) if tier == 3 else "")
    s += rect(x - r - 2, end - 13, w + 4, 9, 2, metal, IN) + rect(x - r + 1, end - 11.5, w * .4, 2.4, 1, shine, 0)
    s += path(f"M{n(x-r)} {n(shoulder)}C{n(x-r)} {n(top+length*.16)} {n(x-r*.45)} {n(top+length*.06)} {x} {top}C{n(x+r*.45)} {n(top+length*.06)} {n(x+r)} {n(top+length*.16)} {n(x+r)} {n(shoulder)}Z", red, OUT)
    s += path(f"M{n(x-r*.5)} {n(shoulder-6)}C{n(x-r*.5)} {n(top+length*.18)} {n(x-r*.3)} {n(top+length*.12)} {n(x-r*.12)} {n(top+length*.08)}", w=2.8, stroke=light)
    s += rect(x - r - 2, shoulder - 3, w + 4, 7, 2, metal, IN)
    s += path(f"M{x} {end-34}V{end+3}", w=8) + path(f"M{x} {end-33}V{end+2}", w=3.6, stroke=red)
    if tier == 4:
        s += big_star(x, top + length * .56, 11)
    return s + (k.patch(x - 3, top + length * .56, 15, 11, 15) if tier == 1 else "")
