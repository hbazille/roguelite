"""Drawing kit: ink lines, materials and mechanical parts.

Every object file calls Kit(tier) to get its materials, then decides by itself
what each tier looks like.
"""
import colorsys
import random
from math import cos, pi, sin

INK = "#2A1A1F"
CREAM = "#FFF3D9"
LEATHER = "#8A5230"
RED = "#D8343A"
YELLOW = "#FFD23F"
OUT, IN = 3.4, 1.8  # ink widths: outline, inner lines
SLOT = 36           # every storage slot has this size, so that any item fits anywhere

# One metal per tier: copper, silver, gold, obsidian.
# Main metal: recess, shadow, base, light, highlight. Trim (rings, bolts, gears): shadow, base, light.
# Large coils use the main metal. The trim never uses the metal of another tier, so that the tier is clear at first sight.
METALS = {
    1: (("#3A1710", "#8F4224", "#C96C3C", "#EE9C68", "#FFD3AC"), ("#2C2830", "#55505C", "#918B99")),   # copper, dark iron
    2: (("#262C3F", "#7683A0", "#BEC8D9", "#E6ECF6", "#FFFFFF"), ("#2A303E", "#5A6579", "#9CA8BC")),   # silver, gunmetal
    3: (("#42220F", "#B8740F", "#F5B92E", "#FFDC6E", "#FFF8D2"), ("#4A2814", "#875326", "#CB9450")),   # gold, bronze
    4: (("#050409", "#17131F", "#2B2538", "#75669F", "#DCD0FF"), ("#6A6490", "#BDB4E6", "#FFFFFF")),   # obsidian, starlight
}
WOODS = {
    1: ("#5A3A28", "#95694A", "#BC8F6A"),
    2: ("#5A4538", "#A08672", "#CDB7A4"),
    3: ("#5E2F1A", "#A2552C", "#D98F55"),
    4: ("#120F17", "#383143", "#75698A"),
}
# Paint of each family: shadow, base, light.
FAMILY = {
    "weapon": ("#8E1B28", "#E0393E", "#FF8A7A"),
    "power": ("#1E7A38", "#4CCB5A", "#B4F7A0"),
    "shield": ("#157A9E", "#35C9EE", "#B0F4FF"),
    "thruster": ("#B0421A", "#FF7A2E", "#FFC870"),
    "nerve": ("#4F2AA3", "#8E5BEF", "#D2B8FF"),
    "storage": ("#213E94", "#3B63D6", "#8FB0FF"),
}


# --- Lines and simple shapes -------------------------------------------------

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


def mirror(content, x):
    """Content drawn around x = 0, flipped left to right and placed at x."""
    return f'<g transform="translate({n(x)} 0) scale(-1 1)">{content}</g>'


def around(cx, cy, r, count, start=0):
    """Points on a circle, with their angle. 0 = top, clockwise."""
    for i in range(count):
        a = start + 360 * i / count
        yield cx + r * sin(a * pi / 180), cy - r * cos(a * pi / 180), a


def polygon(points):
    return "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points) + "Z"


def cell_slots(shape):
    """Four storage slots, 2 by 2, in the middle of every tile of a shape."""
    return [(48 + 128 * x + a, 48 + 128 * y + b, 0) for y, line in enumerate(shape) for x, c in enumerate(line) if c == "X"
            for b in (-19.5, 19.5) for a in (-19.5, 19.5)]


def union(boxes, fill, r=6, w=OUT):
    """Several rectangles (x, y, w, h) merged into one outlined shape."""
    return ("".join(rect(*b, r, fill, w) for b in boxes)
            + "".join(rect(x + w / 2, y + w / 2, bw - w, bh - w, max(0, r - w / 2), fill, 0) for x, y, bw, bh in boxes))


def star(x, y, r, fill="#FFFFFF", extra=""):
    k = r * .16
    d = (f"M{n(x)} {n(y-r)}Q{n(x+k)} {n(y-k)} {n(x+r)} {n(y)}Q{n(x+k)} {n(y+k)} {n(x)} {n(y+r)}"
         f"Q{n(x-k)} {n(y+k)} {n(x-r)} {n(y)}Q{n(x-k)} {n(y-k)} {n(x)} {n(y-r)}Z")
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def big_star(x, y, r, fill="#FFFFFF"):
    """Eight-pointed star: a captured star, only for legendary objects."""
    return group(star(0, 0, r * .68, fill), x, y, 45) + star(x, y, r, fill)


def burst(x, y, big, small, points, fill, w=IN, turn=0):
    pts = []
    for i, (px, py, _) in enumerate(around(x, y, 1, points * 2, turn)):
        k = small if i % 2 else big * (1 if i % 4 == 0 else .8)
        pts.append((x + (px - x) * k, y + (py - y) * k))
    return path(polygon(pts), fill, w)


def zigzag(points, color, w=2.6):
    d = "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points)
    return path(d, w=w + 2.8) + path(d, w=w, stroke=color)


def cable(d, color=LEATHER, w=3.4):
    return path(d, w=w + 2.8) + path(d, w=w, stroke=color)


def trefoil(x, y, r):
    """Radiation sign."""
    s = circle(x, y, r, YELLOW, IN)
    for a in (0, 120, 240):
        s += group(path(f"M0 0L{n(-r*.42)} {n(-r*.72)}A{n(r*.84)} {n(r*.84)} 0 0 1 {n(r*.42)} {n(-r*.72)}Z", INK, 0, "none"), x, y, a)
    return s + circle(x, y, r * .24, YELLOW, 0) + circle(x, y, r * .15, INK, 0)


def bolt_sign(x, y, k=1.0, fill="#FFFFFF"):
    """Lightning sign."""
    return group(path("M4 -16L-8 3H-1L-5 16L8 -4H1Z", fill, IN), x, y, 0, k)


# --- Textures: patina and worn paint (tier 1), obsidian (tier 4) -----------------------------------------

def _blots(seed, tile, count, low, high, color):
    rng = random.Random(seed)
    s = ""
    for _ in range(count):
        r = rng.uniform(low, high)
        x, y = rng.uniform(r * 1.6, tile - r * 1.6), rng.uniform(r * 1.6, tile - r * 1.6)
        for _ in range(4):
            s += f'<circle cx="{x + rng.uniform(-r, r):.1f}" cy="{y + rng.uniform(-r, r):.1f}" r="{r * rng.uniform(.45, .9):.1f}" fill="{color}"/>'
    return s


def _pattern(name, base, spots, tile):
    return (f'<pattern id="{name}" width="{tile}" height="{tile}" patternUnits="userSpaceOnUse">'
            f'<rect width="{tile}" height="{tile}" fill="{base}"/>{spots}</pattern>')


def _worn(color):
    r, g, b = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    return "#" + "".join(f"{round(c * 255):02X}" for c in colorsys.hsv_to_rgb(h, s * .82, v * .84))


def _shards(seed, tile, count, colors):
    """Sharp flakes of volcanic glass."""
    rng = random.Random(seed)
    s = ""
    for i in range(count):
        x, y = rng.uniform(12, tile - 12), rng.uniform(12, tile - 12)
        pts = [(x + rng.uniform(5, 12) * cos(a + i), y + rng.uniform(5, 12) * sin(a + i)) for a in (0, 2, 4)]
        s += f'<path d="{polygon(pts)}" fill="{colors[i % len(colors)]}"/>'
    return s


_COPPER = METALS[1][0]
_GLASS = METALS[4][0]
# Tier 1: copper with green patina, and chipped paint. Tier 4: obsidian facets.
TEXTURES = ("<defs>" + _pattern("metal1a", _COPPER[1], _blots("a", 83, 3, 4, 7, "#3F7F70"), 83)
            + _pattern("metal1b", _COPPER[2], _blots("b", 71, 3, 3, 6, "#5FA590") + _blots("c", 71, 4, 2, 4, "#A9532B"), 71)
            + _pattern("metal4a", _GLASS[1], _shards("d", 61, 7, ("#241E31", "#0C0A12")), 61)
            + _pattern("metal4b", _GLASS[2], _shards("e", 67, 8, ("#3D3552", "#1C1726", "#4C4268")), 67)
            + "".join(_pattern(f"worn-{f}", _worn(c[1]), _blots(f, 59, 4, 1.5, 3.4, _COPPER[2]), 59) for f, c in FAMILY.items())
            + "</defs>")


# --- Parts, made with the materials of a tier --------------------------------

class Kit:
    """Materials and parts of one tier. 1 copper, 2 silver, 3 gold, 4 legendary obsidian."""

    def __init__(self, tier):
        self.tier = tier
        metal, trim = METALS[tier]
        self.M0, self.M1, self.M2, self.M3, self.M4 = metal
        self.K1, self.K2, self.K3 = trim
        if tier in (1, 4):
            self.M1, self.M2 = f"url(#metal{tier}a)", f"url(#metal{tier}b)"
        # Coils are in the metal of the tier; obsidian does not conduct, so legendary coils are threads of starlight.
        self.C1, self.C2, self.C3 = (metal[1], metal[2], metal[4]) if tier < 4 else trim
        self.metal, self.trim = (self.M1, self.M2, self.M4), trim
        self.wood = WOODS[tier]
        self.glow = {1: 0, 2: .2, 3: .4, 4: .6}[tier]

    def paint(self, family):
        dark, base, light = FAMILY[family]
        return (_worn(dark), f"url(#worn-{family})", _worn(light)) if self.tier == 1 else (dark, base, light)

    # Small parts

    def bolt(self, x, y, r=3.2):
        return circle(x, y, r, self.K2, 1.5) + circle(x - r * .25, y - r * .25, r * .35, self.K3, 0)

    def bolts(self, points, r=3.2):
        return "".join(self.bolt(p[0], p[1], r) for p in points)

    def lamp(self, x, y, r=3, color=CREAM):
        return circle(x, y, r, color, 1.5) + circle(x - r * .3, y - r * .3, r * .3, "#FFFFFF", 0)

    def gauge(self, x, y, r, angle=40):
        s = circle(x, y, r, self.K2, IN) + circle(x, y, r * .74, CREAM, 1.2)
        for px, py, _ in around(x, y, r * .55, 5, -100):
            s += circle(px, py, max(.6, r * .06), INK, 0)
        s += group(path(f"M0 0V{n(-r*.52)}", w=max(1.4, r * .16), stroke=RED), x, y, angle)
        return s + circle(x, y, max(1, r * .14), INK, 0)

    def valve(self, x, y, r, color=RED, spokes=5):
        """Hand wheel."""
        s = ""
        for i in range(spokes):
            s += group(path(f"M0 0V{n(-r)}", w=r * .34 + 2.4) + path(f"M0 0V{n(-r)}", w=r * .34, stroke=color), x, y, i * 360 / spokes)
        s += circle(x, y, r, "none", r * .36 + 2.6) + circle(x, y, r, "none", r * .36, color)
        return s + circle(x, y, r * .3, self.K2, 1.5)

    def gear(self, x, y, r, teeth=8, hole=.4):
        s = "".join(group(path(f"M-{n(r*.17)} 0L-{n(r*.13)} {n(-r)}H{n(r*.13)}L{n(r*.17)} 0Z", self.K2, IN), x, y, i * 360 / teeth) for i in range(teeth))
        s += circle(x, y, r * .78, self.K2, IN) + circle(x, y, r * .75, self.K2, 0)
        return s + circle(x, y, r * .6, "none", 1.4, self.K3) + circle(x, y, r * hole, self.M0, IN)

    def patch(self, x, y, w, h, turn=0):
        """Repair plate, badly aligned."""
        c = [(-w / 2 + 4, -h / 2 + 4), (w / 2 - 4, -h / 2 + 4), (w / 2 - 4, h / 2 - 4), (-w / 2 + 4, h / 2 - 4)]
        return group(rect(-w / 2, -h / 2, w, h, 2, "#A29CAC", IN) + "".join(circle(a, b, 1.7, INK, 0) for a, b in c), x, y, turn)

    def constellation(self, points, r=4.5):
        """Stars and lines inlaid in obsidian: signature of legendary objects."""
        d = "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points)
        return path(d, w=1.3, stroke=self.M3) + "".join(star(x, y, r if i % 2 else r * 1.35, "#FFFFFF") for i, (x, y) in enumerate(points))

    # Large parts

    def beam(self, x, y, w, h):
        """Steel girder, long side horizontal or vertical."""
        s = rect(x, y, w, h, 3, self.M1, OUT)
        return s + (rect(x + 4, y + h * .2, w - 8, h * .25, 1.5, self.M3, 0) if w > h else rect(x + w * .2, y + 4, w * .25, h - 8, 1.5, self.M3, 0))

    def bottled_star(self, x, y, r, family, ring=4.5):
        """Signature of the game: a star shining behind a round glass."""
        dark, base, light = FAMILY[family]
        s = circle(x, y, r + ring + 5, light, 0, extra=f'opacity="{self.glow}"') if self.glow else ""
        s += circle(x, y, r + ring, self.K2, OUT * .85) + circle(x, y, r + ring * .45, "none", 1.2, self.K3)
        s += circle(x, y, r, dark, IN) + circle(x, y, r * .8, base, 0) + circle(x, y, r * .52, light, 0)
        s += big_star(x, y, r * .86) if self.tier == 4 else star(x, y, r * (.5 + .1 * self.tier))
        a = r * .72
        return s + path(f"M{n(x-a)} {n(y-r*.22)}A{n(a*1.03)} {n(a*1.03)} 0 0 1 {n(x-r*.22)} {n(y-a)}", w=max(1.6, r * .1), stroke="#FFFFFF", extra='opacity=".85"')

    def coil(self, x, y, length, width, turns, turn=0):
        """Winding along a vertical axis, centered on x, y."""
        step = length / turns
        s = rect(-width * .28, -length / 2 - 4, width * .56, length + 8, 2, self.M1, IN)
        for i in range(turns):
            top = -length / 2 + i * step
            s += rect(-width / 2, top, width, step, step / 2, self.C2, 1.5)
            s += path(f"M{n(-width*.3)} {n(top+step*.38)}H{n(width*.12)}", w=max(1.1, step * .16), stroke=self.C3)
        return group(s, x, y, turn)

    def spiral(self, x, y, r, turns, inner):
        """Coil seen from above: thick rings."""
        step = (r - inner) / turns
        s = circle(x, y, r, self.C1, OUT * .85)
        for i in range(turns):
            rr = r - step * (i + .5)
            s += circle(x, y, rr, "none", step * .62, self.C2) + circle(x, y, rr - step * .12, "none", step * .16, self.C3)
            s += circle(x, y, r - step * (i + 1), "none", 1.3)
        return s

    def pipe(self, d, w=7, tones=None):
        tones = tones or self.metal
        return path(d, w=w + OUT) + path(d, w=w, stroke=tones[1]) + path(d, w=w * .26, stroke=tones[2])

    def tank(self, x, y, w, h, tones=None, turn=0, bands=(.22, .78)):
        """Round-ended pressure tank, long side vertical, centered on x, y."""
        dark, base, light = tones or self.metal
        r = w * .46
        s = rect(-w / 2, -h / 2, w, h, r, dark, OUT)
        s += rect(-w * .34, -h / 2 + 2.5, w * .68, h - 5, r * .7, base, 0)
        s += rect(-w * .2, -h / 2 + r * .7, w * .15, h - r * 1.4, w * .07, light, 0)
        for k in bands:
            s += rect(-w / 2 - 1.5, -h / 2 + h * k - 3, w + 3, 6, 2, self.K2, IN)
        return group(s, x, y, turn)

    def dome(self, x, y, r, tones=None):
        """Ball or lid seen from above."""
        dark, base, light = tones or self.metal
        a = r * .62
        return (circle(x, y, r, dark, OUT) + circle(x, y, r * .84, base, 0)
                + path(f"M{n(x-a)} {n(y-r*.15)}A{n(a)} {n(a)} 0 0 1 {n(x-r*.15)} {n(y-a)}", w=max(2, r * .13), stroke=light))

    def ring(self, x, y, r, count=12, size=3.2, width=6):
        """Bolted round base."""
        return (circle(x, y, r, self.M1, OUT) + circle(x, y, r - width * .7, self.M2, 1.3, self.M3)
                + self.bolts(around(x, y, r - width * 1.4, count, 180 / count), size))

    def slot(self, x, y, turn=0):
        """Empty storage slot, centered on x, y. The game draws the stored item on it."""
        h = SLOT / 2
        edge, face = {1: ("#8F4224", "#EDBE9A"), 2: ("#7683A0", "#E9EEF6"), 3: ("#B8740F", "#FFE7A8"), 4: ("#17131F", "#CFC6EC")}[self.tier]
        return group(rect(-h, -h, SLOT, SLOT, 5, edge, IN) + rect(-h + 3.5, -h + 3.5, SLOT - 7, SLOT - 7, 3, face, 0), x, y, turn)

    def rocket(self, x, y, length, width, turn=0, flame=False):
        """Fat rocket pointing up, centered on x, y."""
        h, w = length / 2, width / 2
        dark, red, _ = self.paint("weapon")
        body = CREAM if self.tier < 4 else self.M2
        s = ""
        if flame:
            hot, core = ("#FF7A2E", "#FFE08A") if self.tier < 4 else ("#35C9EE", "#FFFFFF")
            s += path(f"M{n(-w*.6)} {n(h*.62)}Q{n(-w*.9)} {n(h*.95)} 0 {n(h*1.5)}Q{n(w*.9)} {n(h*.95)} {n(w*.6)} {n(h*.62)}Z", hot, IN)
            s += path(f"M{n(-w*.3)} {n(h*.62)}Q{n(-w*.4)} {n(h*.9)} 0 {n(h*1.18)}Q{n(w*.4)} {n(h*.9)} {n(w*.3)} {n(h*.62)}Z", core, 0, "none")
        for side in (-1, 1):
            s += path(f"M{n(side*w*.7)} {n(h*.2)}L{n(side*w*1.45)} {n(h*.62)}V{n(h*.9)}L{n(side*w*.6)} {n(h*.72)}Z", red, IN)
        s += rect(-w * .55, h * .62, w * 1.1, h * .2, 1, self.K2, IN)
        s += path(f"M0 {n(-h)}C{n(w*1.1)} {n(-h*.62)} {n(w*1.15)} {n(h*.1)} {n(w*.66)} {n(h*.68)}H{n(-w*.66)}C{n(-w*1.15)} {n(h*.1)} {n(-w*1.1)} {n(-h*.62)} 0 {n(-h)}Z", body, IN * 1.15)
        s += path(f"M0 {n(-h)}C{n(w*.75)} {n(-h*.75)} {n(w*.88)} {n(-h*.5)} {n(w*.93)} {n(-h*.32)}H{n(-w*.93)}C{n(-w*.88)} {n(-h*.5)} {n(-w*.75)} {n(-h*.75)} 0 {n(-h)}Z", red, IN)
        if self.tier == 4:
            s += big_star(0, h * .1, w * .75)
        else:
            s += circle(0, h * .08, w * .36, self.K2, 1.4) + circle(0, h * .08, w * .18, self.M0, 0)
        return group(s, x, y, turn)

    def door_posts(self, lamp):
        """The two solid posts of a door, 128 x 32, with a lamp each."""
        s = ""
        for x in (1.7, 104.3):
            s += rect(x, 2, 22, 28, 4, self.M1, OUT) + rect(x + 4, 5.5, 14, 6, 2, self.M3, 0)
            s += self.lamp(x + 11, 18, 5, lamp)
        return s

    def pad(self, x, y, works, scale=1):
        """Round landing pad for a drone, radius 45. When it does not work, it is closed by shutters."""
        _, red, light = self.paint("weapon")
        s = circle(0, 0, 45, red if works else self.M1, OUT) + circle(0, 0, 41, "none", 1.8, light if works else self.M3) + circle(0, 0, 36, self.M2, IN)
        if not works:
            for d in (-24, -12, 0, 12, 24):
                half = (35 ** 2 - d ** 2) ** .5
                s += path(f"M{n(-half)} {d}H{n(half)}", w=IN)
            for a in (45, -45):
                s += group(rect(-37, -6, 74, 12, 2, self.wood[1], IN) + self.bolts([(-30, 0), (30, 0)], 2.4), 0, 0, a)
            return group(s, x, y, 0, scale)
        s += circle(0, 0, 28, "none", 3, CREAM) + path("M-9 -13V13M9 -13V13M-9 0H9", w=4.5, stroke=CREAM)
        if self.tier == 3:
            s += "".join(self.lamp(px, py, 3, YELLOW) for px, py, _ in around(0, 0, 40.5, 8, 22.5))
        if self.tier == 4:
            s += "".join(star(px, py, 6) for px, py, _ in around(0, 0, 40.5, 8, 22.5))
        for side in (-1, 1):
            s += rect(side * 37 - 9, -9, 18, 18, 4, self.K2, IN) + rect(side * 29 - 5, -5, 10, 10, 2, self.M3, IN) + self.bolt(side * 38, 0, 3)
        return group(s, x, y, 0, scale)

    def catwalk(self, x, y, w, h):
        s = rect(x, y, w, h, 3, self.M1, OUT)
        if w > h:
            return s + "".join(path(f"M{i} {y+3}V{y+h-3}", w=1.4, stroke=self.M3) for i in range(int(x) + 8, int(x + w) - 3, 9))
        return s + "".join(path(f"M{x+3} {i}H{x+w-3}", w=1.4, stroke=self.M3) for i in range(int(y) + 8, int(y + h) - 3, 9))

    def arm(self, reach=78, bend=34, thick=15):
        """Jointed robot arm with a claw, from 0, 0 toward the right."""
        joints = f"M0 0L{n(reach*.45)} {bend}L{reach} 8"
        s = path(joints, w=thick) + path(joints, w=thick * .7, stroke=self.M2) + path(joints, w=thick * .2, stroke=self.M4)
        claw = f"M{reach} 8L{reach+15} -3M{reach} 8L{reach+16} 17"
        s += path(claw, w=9) + path(claw, w=5.2, stroke=self.K2)
        s += self.dome(0, 0, thick * .95, self.trim) + circle(reach * .45, bend, thick * .6, self.K2, IN)
        return s + circle(reach * .45, bend, 3, self.M0, 0) + circle(reach, 8, thick * .45, self.K2, IN)

    def wheel(self, x, y, r):
        """Ship's wheel. Legendary: a captured star is the hub."""
        s = ""
        for i in range(8):
            s += group(path(f"M0 0V{-r-10}", w=8) + path(f"M0 0V{-r-10}", w=4.8, stroke=self.wood[2]) + circle(0, -r - 11, 3.4, self.K2, 1.4), x, y, i * 45)
        s += circle(x, y, r, "none", 10) + circle(x, y, r, "none", 6.4, self.K2 if self.tier > 2 else self.wood[1])
        if self.tier == 4:
            return s + self.bottled_star(x, y, r * .52, "nerve", 3)
        return s + circle(x, y, r * .4, self.K2, IN) + circle(x, y, 3, self.K3, 0)

    def armchair(self, x, y, scale=1):
        """Violet leather armchair facing up, about 92 wide and 86 high. Winged in legendary."""
        dark, base, light = self.paint("nerve")
        s = ""
        if self.tier == 4:
            for side in (-1, 1):
                s += path(f"M{side*30} 20Q{side*62} 14 {side*56} -38Q{side*44} -20 {side*30} -18Z", self.K2, OUT * .8) + path(f"M{side*36} 8Q{side*50} 0 {side*52} -20", w=2, stroke=self.K3)
        s += rect(-40, -42, 80, 82, 18, dark, OUT) + rect(-28, -46, 56, 60, 12, base, IN) + rect(-22, -41, 40, 18, 8, light, 0)
        s += path("M-34 26Q0 8 34 26", w=2, stroke=light) + "".join(circle(v, 30, 2.4, self.K3, 1) for v in (-24, -8, 8, 24)) + "".join(circle(v, -6, 2.2, dark, 0) for v in (-12, 0, 12))
        for v in (-46, 30):
            s += rect(v, -44, 16, 56, 7, self.wood[1], IN) + rect(v + 4, -39, 3, 44, 1.5, self.wood[2], 0)
        if self.tier == 1:
            s += self.patch(14, 24, 24, 16, 14)
        return group(s, x, y, 0, scale)

    def radar(self, x, y, r):
        dark, base, light = FAMILY["nerve"]
        s = circle(0, 0, 32, self.K2, OUT) + circle(0, 0, 26, dark, IN) + path("M0 0V-24A24 24 0 0 1 21 -12Z", base, 0, "none")
        s += circle(0, 0, 14, "none", 1.4, base) + path("M0 0L21 -12", w=2.2, stroke=light) + circle(-10, 11, 2.6, "#FFFFFF", 0) + circle(11, 8, 2, "#FFFFFF", 0)
        return group(s, x, y, 0, r / 32)

    def star_chart(self, x, y, r):
        dark, _, light = FAMILY["nerve"]
        pts = ((-16, 10), (-6, -10), (6, 3), (16, -13))
        s = circle(0, 0, 32, self.K2, OUT) + circle(0, 0, 26, dark, IN) + path("M" + "L".join(f"{a} {b}" for a, b in pts), w=1.6, stroke=light)
        return group(s + "".join(star(a, b, 6) for a, b in pts), x, y, 0, r / 32)

    def map_table(self, x, y):
        """Round table, radius 46. A paper map in tier 1, then a glowing map, then a captured star."""
        dark, base, light = FAMILY["nerve"]
        s = self.gear(0, 0, 47, 18, .3) if self.tier == 3 else ""
        r = 40 if self.tier == 3 else 44
        s += circle(0, 0, r, self.wood[1], OUT) + circle(0, 0, r - 3, "none", 4, self.K2)
        if self.tier == 1:
            s += group(rect(-27, -21, 54, 42, 2, CREAM, IN) + path("M-20 10Q-10 -12 2 0T20 -10", w=2.2, stroke=RED, extra='stroke-dasharray="5 4"') + circle(-20, 10, 3.2, RED, 1.2) + circle(6, 10, 4, "none", 1.3), 0, 0, -8)
        elif self.tier == 4:
            s += self.bottled_star(0, 0, 30, "nerve", 4)
        else:
            s += circle(0, 0, 32, dark, IN) + circle(0, 0, 22, "none", 1.5, base) + circle(0, 0, 11, "none", 1.5, base) + path("M-22 8L-8 -12L6 6L22 -10", w=1.6, stroke=light)
            s += "".join(star(a, b, 7) for a, b in ((-22, 8), (-8, -12), (6, 6), (22, -10)))
        return group(s, x, y)

    def reel(self, x, y, r):
        """Tape reel. Legendary: a disc of light."""
        if self.tier == 4:
            dark, base, _ = FAMILY["nerve"]
            return circle(x, y, r, self.K2, OUT * .8) + circle(x, y, r * .8, dark, IN) + circle(x, y, r * .55, "none", 1.3, base) + big_star(x, y, r * .7)
        s = circle(x, y, r, self.K2, OUT * .8) + circle(x, y, r * .8, LEATHER, IN) + circle(x, y, r * .42, CREAM, IN)
        return s + "".join(circle(px, py, r * .09, INK, 0) for px, py, _ in around(x, y, r * .23, 3))

    def keys(self, x, y, columns, rows, pitch=14):
        """Typewriter keys, some missing in tier 1. x, y is the center of the first key."""
        s = ""
        for row in range(rows):
            for col in range(columns):
                px, py = x + col * pitch, y + row * pitch
                if self.tier == 1 and (row * 5 + col) % 11 == 3:
                    s += circle(px, py, pitch * .24, self.M0, 1)
                    continue
                violet = (row + col * 2) % 13 == 1
                s += circle(px, py + 1.4, pitch * .41, INK, 0) + circle(px, py - .3, pitch * .38, FAMILY["nerve"][1] if violet else CREAM, 1.3)
        return s

    # Pointed parts: everything that fires or pushes ends in a point.

    def taper(self, x, top, bottom, a, b, fill=None):
        """Tapered metal body seen from above, a wide at the top and b wide at the bottom."""
        a, b = a / 2, b / 2
        side = lambda p, q: polygon([(x + a * p, top + 3), (x + a * q, top + 3), (x + b * q, bottom - 3), (x + b * p, bottom - 3)])
        return (path(polygon([(x - a, top), (x + a, top), (x + b, bottom), (x - b, bottom)]), fill or self.M2, OUT)
                + path(side(.5, .86), self.M1, 0, "none") + path(side(-.6, -.32), self.M4 if self.tier < 4 else self.M3, 0, "none"))

    def barrel(self, x, top, bottom, a, b, rings=3, coil=0, family="weapon"):
        """Gun barrel pointing up: narrow at the muzzle, wide at the breech, ending in a sharp glowing crystal at `top`."""
        dark, base, light = FAMILY[family]
        tip = top + a * 1.5
        width = lambda y: a + (b - a) * (y - tip) / (bottom - tip)
        s = path(f"M{n(x)} {n(top)}L{n(x+a*.42)} {n(tip+4)}H{n(x-a*.42)}Z", base, OUT * .85) + path(f"M{n(x-1)} {n(top+7)}V{n(tip+2)}H{n(x-a*.24)}Z", light, 0, "none")
        s += self.taper(x, tip, bottom, a, b)
        if coil:
            s += self.cone_coil(x, bottom - (bottom - tip) * .42, bottom - 6, width(bottom - (bottom - tip) * .42) + 7, b + 9, coil)
        span = (bottom - tip) * (.55 if coil else .9)
        for i in range(rings):
            y = tip + 1 + span * i / rings
            s += rect(x - width(y) / 2 - 4, y, width(y) + 8, 9, 3, self.K2, IN) + rect(x - width(y) / 2, y + 2, width(y) * .5, 2.2, 1, self.K3, 0)
        return s

    def cone_coil(self, x, top, bottom, a, b, turns):
        """Winding that gets narrower toward the top."""
        step, s = (bottom - top) / turns, ""
        for i in range(turns):
            w, y = a + (b - a) * (i + .5) / turns, top + i * step
            s += rect(x - w / 2, y, w, step, step / 2, self.C2, IN) + path(f"M{n(x-w*.32)} {n(y+step*.38)}H{n(x+w*.1)}", w=max(1.2, step * .16), stroke=self.C3)
        return s

    def hull(self, x, y, w, h, family="weapon"):
        """Armored housing seen from above, narrow at the front (top), centered on x, y."""
        dark, base, light = self.paint(family)
        shape = [(-.2, -.5), (.2, -.5), (.5, .06), (.5, .3), (.3, .5), (-.3, .5), (-.5, .3), (-.5, .06)]
        at = lambda k, dy=0: polygon([(x + a * w * k, y + b * h * k + dy) for a, b in shape])
        s = path(at(1), dark, OUT) + path(at(.86, -1), base, 0, "none")
        s += path(f"M{n(x-w*.2)} {n(y-h*.5)}L{n(x-w*.13)} {n(y-h*.2)}M{n(x+w*.2)} {n(y-h*.5)}L{n(x+w*.13)} {n(y-h*.2)}M{n(x-w*.5)} {n(y+h*.3)}L{n(x-w*.26)} {n(y+h*.2)}M{n(x+w*.5)} {n(y+h*.3)}L{n(x+w*.26)} {n(y+h*.2)}")
        return s + path(f"M{n(x-w*.21)} {n(y-h*.36)}L{n(x-w*.4)} {n(y+h*.05)}", w=3, stroke=light)

    def nozzle(self, x, y, w, length):
        """Engine nozzle seen from above, pointing down: metal petals around a sharp spike, inside a flame that ends in a point."""
        fire, core = ("#FF7A2E", "#FFF0B0") if self.tier < 4 else ("#35C9EE", "#FFFFFF")
        h, e, out = w / 2, w * .36, y + length * .46
        flame = lambda k, end: f"M{n(x-e*k)} {n(out-2)}C{n(x-e*k*1.15)} {n(out+length*.2)} {n(x-e*k*.45)} {n(out+length*.3)} {n(x)} {n(end)}C{n(x+e*k*.45)} {n(out+length*.3)} {n(x+e*k*1.15)} {n(out+length*.2)} {n(x+e*k)} {n(out-2)}Z"
        s = path(flame(.92, y + length), fire, OUT) + path(flame(.66, y + length * .88), core, 0, "none")
        s += path(f"M{n(x-e*.42)} {n(out)}L{n(x)} {n(y+length*.76)}L{n(x+e*.42)} {n(out)}Z", self.K2, IN)
        s += self.taper(x, y, out, w, e * 2)
        s += "".join(path(f"M{n(x+h*k)} {n(y+4)}L{n(x+e*k)} {n(out-1)}", w=IN) for k in (-.3, .3))
        return s + rect(x - h - 4, y - 5, w + 8, 11, 4, self.K2, IN) + rect(x - h, y - 2.5, w * .55, 2.6, 1, self.K3, 0)

    def nacelle(self, x, top, neck, w, tones=None):
        """Engine body with a pointed nose, narrower at the neck, where the nozzle starts."""
        dark, base, light = tones or self.metal
        def shape(k):
            h, t, q = w / 2 * k, top + (1 - k) * w * .8, w * .42 * k
            return f"M{n(x)} {n(t)}Q{n(x+h)} {n(t+w*.5)} {n(x+h)} {n(t+w*1.05)}L{n(x+q)} {n(neck)}H{n(x-q)}L{n(x-h)} {n(t+w*1.05)}Q{n(x-h)} {n(t+w*.5)} {n(x)} {n(t)}Z"
        return path(shape(1), dark, OUT) + path(shape(.78), base, 0, "none") + path(f"M{n(x-w*.22)} {n(top+w*.72)}V{n(neck-10)}", w=w * .08, stroke=light)

    # Storage places for large items, with the outline of the item, so that an empty rack is recognizable.

    def missile_slot(self, x, y):
        """Cradle for one missile, 36 x 84, centered on x, y."""
        edge, face = self.M0, {1: "#7A4630", 2: "#59647C", 3: "#8A5A1C", 4: "#3A3252"}[self.tier]
        s = rect(x - 18, y - 42, 36, 84, 7, edge, IN)
        s += path(f"M{x} {y-34}C{x+9} {y-22} {x+9} {y} {x+7} {y+14}L{x+13} {y+24}V{y+32}L{x+5} {y+28}H{x-5}L{x-13} {y+32}V{y+24}L{x-7} {y+14}C{x-9} {y} {x-9} {y-22} {x} {y-34}Z", face, 0, "none")
        return s + "".join(rect(x + d, y + 1, 6, 9, 2, self.K2, 1.4) for d in (-18, 12))

    def drone_slot(self, x, y):
        """Charging dock for one drone, 78 x 78, centered on x, y."""
        edge, face = self.M0, {1: "#7A4630", 2: "#59647C", 3: "#8A5A1C", 4: "#3A3252"}[self.tier]
        s = path(polygon([(x + a, y + b) for a, b in ((-25, -39), (25, -39), (39, -25), (39, 25), (25, 39), (-25, 39), (-39, 25), (-39, -25))]), edge, IN * 1.2)
        s += path(f"M{x-19} {y-17}L{x+19} {y+17}M{x+19} {y-17}L{x-19} {y+17}", w=7, stroke=face) + "".join(circle(x + a, y + b, 10, face, 0) for a in (-19, 19) for b in (-17, 17))
        s += path(f"M{x} {y-19}L{x+12} {y-12}V{y+10}L{x+6} {y+20}H{x-6}L{x-12} {y+10}V{y-12}Z", face, 0, "none")
        for a in (0, 90, 180, 270):
            s += group(rect(-7, -41, 14, 9, 2.5, self.K2, 1.5), x, y, a)
        return s
