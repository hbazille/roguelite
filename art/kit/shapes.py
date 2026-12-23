"""Drawing kit shared by every object: palette, ink lines and mechanical parts.

Metal is always drawn with the neutral greys below. tiers.py replaces them.
"""
from math import cos, pi, sin

INK = "#2A1A1F"
CREAM = "#FFF3D9"
LEATHER = "#8A5230"
WOOD = ("#6E4526", "#A06D41", "#C99461")
# Main metal, from recess to highlight, and trim metal (coils, rings, bolts).
M0, M1, M2, M3, M4 = "#3B3B40", "#6E6E76", "#A3A3AC", "#CFCFD6", "#F2F2F5"
K1, K2, K3 = "#7B7B70", "#B5B5A8", "#DEDED2"
# Enamel and starlight of each family: shadow, base, light.
FAMILY = {
    "weapon": ("#8E1B28", "#E0393E", "#FF8A7A"),
    "power": ("#1E7A38", "#4CCB5A", "#B4F7A0"),
    "shield": ("#157A9E", "#35C9EE", "#B0F4FF"),
    "thruster": ("#B0421A", "#FF7A2E", "#FFC870"),
    "nerve": ("#4F2AA3", "#8E5BEF", "#D2B8FF"),
    "storage": ("#213E94", "#3B63D6", "#8FB0FF"),
}
HALO = "0.1234"  # opacity placeholder, set by tiers.py
OUT, IN = 3.4, 1.8  # ink widths: outline, inner lines
METAL = (M1, M2, M4)
TRIM = (K1, K2, K3)


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def path(d, fill="none", w=IN, stroke=INK, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{n(w)}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def circle(x, y, r, fill="none", w=IN, stroke=INK, extra=""):
    line = f'stroke="{stroke}" stroke-width="{n(w)}"' if w else ""
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}" {line} {extra}/>'


def rect(x, y, w, h, r=0, fill="none", sw=IN, extra=""):
    line = f'stroke="{INK}" stroke-width="{n(sw)}"' if sw else ""
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(r)}" fill="{fill}" {line} {extra}/>'


def group(content, x=0, y=0, turn=0, scale=1):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({n(scale)})">{content}</g>'


def around(cx, cy, r, count, start=0):
    """Points on a circle, with their angle. 0 = top, clockwise."""
    for i in range(count):
        a = start + 360 * i / count
        yield cx + r * sin(a * pi / 180), cy - r * cos(a * pi / 180), a


def polygon(points):
    return "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points) + "Z"


def cut_box(x, y, w, h, c):
    """Rectangle with cut corners."""
    return polygon([(x + c, y), (x + w - c, y), (x + w, y + c), (x + w, y + h - c),
                    (x + w - c, y + h), (x + c, y + h), (x, y + h - c), (x, y + c)])


# --- Parts ------------------------------------------------------------------

def bolt(x, y, r=3.2):
    return circle(x, y, r, K2, 1.5) + circle(x - r * .25, y - r * .25, r * .35, K3, 0)


def bolts(points, r=3.2):
    return "".join(bolt(x, y, r) for x, y in points)


def star(x, y, r, fill="#FFFFFF", extra=""):
    k = r * .16
    d = (f"M{n(x)} {n(y-r)}Q{n(x+k)} {n(y-k)} {n(x+r)} {n(y)}Q{n(x+k)} {n(y+k)} {n(x)} {n(y+r)}"
         f"Q{n(x-k)} {n(y+k)} {n(x-r)} {n(y)}Q{n(x-k)} {n(y-k)} {n(x)} {n(y-r)}Z")
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def bottled_star(x, y, r, family, ring=4.5):
    """Signature of the game: a star shining in a glass porthole."""
    dark, base, light = FAMILY[family]
    s = circle(x, y, r + ring + 5, light, 0, extra=f'opacity="{HALO}"')
    s += circle(x, y, r + ring, K2, OUT * .85) + circle(x, y, r + ring * .45, "none", 1.2, K3)
    s += circle(x, y, r, dark, IN) + circle(x, y, r * .8, base, 0) + circle(x, y, r * .52, light, 0)
    s += star(x, y, r * .74)
    a = r * .72
    s += path(f"M{n(x-a)} {n(y-r*.22)}A{n(a*1.03)} {n(a*1.03)} 0 0 1 {n(x-r*.22)} {n(y-a)}", w=max(1.6, r * .1), stroke="#FFFFFF", extra='opacity=".85"')
    return s


def coil(x, y, length, width, turns, turn=0):
    """Copper winding along a vertical axis, centered on x, y."""
    step = length / turns
    s = rect(-width * .28, -length / 2 - 4, width * .56, length + 8, 2, M1, IN)
    for i in range(turns):
        top = -length / 2 + i * step
        s += rect(-width / 2, top, width, step, step / 2, K2, 1.5)
        s += path(f"M{n(-width*.3)} {n(top+step*.38)}H{n(width*.12)}", w=1.1, stroke=K3)
    return group(s, x, y, turn)


def spiral(x, y, r, turns, inner):
    """Coil seen from above: thick copper rings."""
    step = (r - inner) / turns
    s = circle(x, y, r, K1, OUT * .85)
    for i in range(turns):
        rr = r - step * (i + .5)
        s += circle(x, y, rr, "none", step * .62, K2) + circle(x, y, rr - step * .12, "none", step * .16, K3)
        s += circle(x, y, r - step * (i + 1), "none", 1.3)
    return s


def pipe(d, w=7, metal=(M2, M4)):
    return (path(d, w=w + OUT, extra='stroke-linecap="butt"') + path(d, w=w, stroke=metal[0])
            + path(d, w=w * .28, stroke=metal[1]))


def gauge(x, y, r, angle=40):
    s = circle(x, y, r, K2, IN) + circle(x, y, r * .74, CREAM, 1.2)
    for px, py, a in around(x, y, r * .55, 5, -100):
        s += circle(px, py, max(.6, r * .06), INK, 0)
    s += group(path(f"M0 0V{n(-r*.52)}", w=max(1.4, r * .16), stroke="#D8343A"), x, y, angle)
    return s + circle(x, y, max(1, r * .14), INK, 0)


def gear(x, y, r, teeth=8, fill=K2, hole=.4):
    s = "".join(group(path(f"M-{n(r*.17)} 0L-{n(r*.13)} {n(-r)}H{n(r*.13)}L{n(r*.17)} 0Z", fill, IN), x, y, i * 360 / teeth) for i in range(teeth))
    s += circle(x, y, r * .78, fill, IN) + circle(x, y, r * .75, fill, 0)
    return s + circle(x, y, r * .6, "none", 1.2, K3) + circle(x, y, r * hole, M0, IN)


def zigzag(points, color, w=2.6):
    d = "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points)
    return path(d, w=w + 2.8) + path(d, w=w, stroke=color)


def lamp(x, y, r=3, color=CREAM):
    return circle(x, y, r, color, 1.5) + circle(x - r * .3, y - r * .3, r * .3, "#FFFFFF", 0)


def panel(d_outer, family, d_inner=None):
    """Enamel panel: dark rim, bright face."""
    dark, base, _ = FAMILY[family]
    return path(d_outer, dark if d_inner else base, IN) + (path(d_inner, base, 0, "none") if d_inner else "")


def plate(d_outer, d_inner):
    """Cast metal base under every machine."""
    return path(d_outer, M1, OUT) + path(d_inner, M2, 1.3, M3)


def rocket(x, y, length, width, turn=0, flame=False):
    """Fat little rocket pointing up, centered on x, y."""
    h, w = length / 2, width / 2
    dark, red, light = FAMILY["weapon"]
    s = ""
    if flame:
        s += path(f"M{n(-w*.6)} {n(h*.62)}Q{n(-w*.9)} {n(h*.95)} 0 {n(h*1.5)}Q{n(w*.9)} {n(h*.95)} {n(w*.6)} {n(h*.62)}Z", "#FF7A2E", IN)
        s += path(f"M{n(-w*.3)} {n(h*.62)}Q{n(-w*.4)} {n(h*.9)} 0 {n(h*1.18)}Q{n(w*.4)} {n(h*.9)} {n(w*.3)} {n(h*.62)}Z", "#FFE08A", 0, "none")
    s += path(f"M{n(-w*.7)} {n(h*.2)}L{n(-w*1.45)} {n(h*.62)}V{n(h*.9)}L{n(-w*.6)} {n(h*.72)}Z", red, IN)
    s += path(f"M{n(w*.7)} {n(h*.2)}L{n(w*1.45)} {n(h*.62)}V{n(h*.9)}L{n(w*.6)} {n(h*.72)}Z", red, IN)
    s += rect(-w * .55, h * .62, w * 1.1, h * .2, 1, K2, IN)
    s += path(f"M0 {n(-h)}C{n(w*1.1)} {n(-h*.62)} {n(w*1.15)} {n(h*.1)} {n(w*.66)} {n(h*.68)}H{n(-w*.66)}C{n(-w*1.15)} {n(h*.1)} {n(-w*1.1)} {n(-h*.62)} 0 {n(-h)}Z", CREAM, IN * 1.15)
    s += path(f"M0 {n(-h)}C{n(w*.75)} {n(-h*.75)} {n(w*.88)} {n(-h*.5)} {n(w*.93)} {n(-h*.32)}H{n(-w*.93)}C{n(-w*.88)} {n(-h*.5)} {n(-w*.75)} {n(-h*.75)} 0 {n(-h)}Z", red, IN)
    s += circle(0, h * .08, w * .36, K2, 1.4) + circle(0, h * .08, w * .18, M0, 0)
    return group(s, x, y, turn)


def tank(x, y, w, h, tones=METAL, turn=0, bands=(.22, .78)):
    """Round-ended pressure tank seen from above, long side vertical, centered on x, y."""
    dark, base, light = tones
    r = w * .46
    s = rect(-w / 2, -h / 2, w, h, r, dark, OUT)
    s += rect(-w * .34, -h / 2 + 2.5, w * .68, h - 5, r * .7, base, 0)
    s += rect(-w * .2, -h / 2 + r * .7, w * .15, h - r * 1.4, w * .07, light, 0)
    for k in bands:
        s += rect(-w / 2 - 1.5, -h / 2 + h * k - 3, w + 3, 6, 2, K2, IN)
    return group(s, x, y, turn)


def dome(x, y, r, tones=METAL):
    """Riveted ball or lid seen from above."""
    dark, base, light = tones
    s = circle(x, y, r, dark, OUT) + circle(x, y, r * .84, base, 0)
    a = r * .62
    return s + path(f"M{n(x-a)} {n(y-r*.15)}A{n(a)} {n(a)} 0 0 1 {n(x-r*.15)} {n(y-a)}", w=max(2, r * .13), stroke=light)


def valve(x, y, r, color="#D8343A", spokes=5):
    """Hand wheel."""
    s = ""
    for i in range(spokes):
        s += group(path(f"M0 0V{n(-r)}", w=r * .34 + 2.4) + path(f"M0 0V{n(-r)}", w=r * .34, stroke=color), x, y, i * 360 / spokes)
    s += circle(x, y, r, "none", r * .36 + 2.6) + circle(x, y, r, "none", r * .36, color)
    return s + circle(x, y, r * .3, K2, 1.5)


def cable(d, color=LEATHER, w=3.4):
    return path(d, w=w + 2.8) + path(d, w=w, stroke=color)


SLOT = 36  # every storage slot has this size, so that any item fits anywhere


def slot(x, y, turn=0):
    """Empty storage slot, centered on x, y. The game draws the stored item on it."""
    h = SLOT / 2
    s = rect(-h, -h, SLOT, SLOT, 5, "#B98D5E", IN) + rect(-h + 3.5, -h + 3.5, SLOT - 7, SLOT - 7, 3, "#EBCFA2", 0)
    return group(s, x, y, turn)


def trefoil(x, y, r):
    """Radiation sign."""
    s = circle(x, y, r, "#FFD23F", IN)
    for a in (0, 120, 240):
        s += group(path(f"M0 0L{n(-r*.42)} {n(-r*.72)}A{n(r*.84)} {n(r*.84)} 0 0 1 {n(r*.42)} {n(-r*.72)}Z", INK, 0, "none"), x, y, a)
    return s + circle(x, y, r * .24, "#FFD23F", 0) + circle(x, y, r * .15, INK, 0)


def bell(x, y, top, bottom, h, rings=2):
    """Engine nozzle lying flat, opening toward the bottom."""
    t, b = top / 2, bottom / 2
    s = path(f"M{n(x-t)} {n(y)}C{n(x-t)} {n(y+h*.45)} {n(x-b)} {n(y+h*.5)} {n(x-b)} {n(y+h)}H{n(x+b)}C{n(x+b)} {n(y+h*.5)} {n(x+t)} {n(y+h*.45)} {n(x+t)} {n(y)}Z", M2, OUT)
    s += path(f"M{n(x-t*.45)} {n(y+3)}C{n(x-t*.45)} {n(y+h*.5)} {n(x-b*.62)} {n(y+h*.5)} {n(x-b*.62)} {n(y+h-5)}", w=max(2, bottom * .07), stroke=M3)
    for i in range(rings):
        k = .3 + i * .28
        half = t + (b - t) * (.18 + k * .72)
        s += rect(x - half, y + h * k, half * 2, h * .1, h * .05, K2, IN)
    s += f'<ellipse cx="{n(x)}" cy="{n(y+h)}" rx="{n(b)}" ry="{n(b*.24)}" fill="{M1}" stroke="{INK}" stroke-width="{OUT}"/>'
    s += f'<ellipse cx="{n(x)}" cy="{n(y+h)}" rx="{n(b*.78)}" ry="{n(b*.15)}" fill="{FAMILY["thruster"][1]}"/>'
    s += f'<ellipse cx="{n(x)}" cy="{n(y+h)}" rx="{n(b*.45)}" ry="{n(b*.08)}" fill="#FFF0B0"/>'
    return s


def burst(x, y, big, small, points, fill, w=IN, turn=0):
    pts = []
    for i, (px, py, _) in enumerate(around(x, y, 1, points * 2, turn)):
        k = small if i % 2 else big * (1 if i % 4 == 0 else .8)
        pts.append((x + (px - x) * k, y + (py - y) * k))
    return path(polygon(pts), fill, w)


def door_frame():
    s = ""
    for x in (1.7, 104.3):
        s += rect(x, 2, 22, 28, 4, M2, OUT) + rect(x + 4, 5.5, 14, 4, 2, M3, 0) + lamp(x + 11, 18, 4.6, FAMILY["power"][1])
    return s
