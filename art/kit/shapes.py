"""Drawing kit: ink lines, materials and mechanical parts.

Every object file calls Kit(tier) to get its materials, then decides by itself
what each tier looks like.
"""
import colorsys
import random
import re
import zlib
from math import ceil, cos, pi, sin

INK = "#2A1A1F"
CREAM = "#FFF3D9"
LEATHER = "#8A5230"
RED = "#D8343A"
YELLOW = "#FFD23F"
OUT, IN = 3.4, 1.8  # ink widths: outline, inner lines
PARTS = []           # parts drawn by the game on top of the current object, see separate()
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
    "life": ("#94285F", "#EE5FA0", "#FFC2DD"),
    "air": ("#3F7FA6", "#A6E1F5", "#FFFFFF"),  # oxygen, only as a content
}
# Body of the machines of each family: shadow, base, light, highlight. Deeper than FAMILY, so that lights and glass stand out.
BODY = {
    "weapon": ("#8E1B28", "#D2333B", "#FF8A7A", "#FFE0D6"),
    "power": ("#14532B", "#2C8B48", "#6FCB7E", "#D2F7D0"),
    "shield": ("#0E4F70", "#1C86AE", "#6CC8E4", "#DDF8FF"),
    "thruster": ("#A83C14", "#F07028", "#FFB25E", "#FFE9C2"),
    "life": ("#842A5B", "#D4528C", "#F79BC4", "#FFE4F0"),
}  # command machines ("nerve") are in the bare metal of the tier, with a violet edge


# Worn paint of tier 1 when the usual fading would look like copper.
WORN_BODY = {"thruster": ("#A3521A", "#F0913A", "#FFC68A")}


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


def around(cx, cy, r, count, start=0):
    """Points on a circle, with their angle. 0 = top, clockwise."""
    for i in range(count):
        a = start + 360 * i / count
        yield cx + r * sin(a * pi / 180), cy - r * cos(a * pi / 180), a


def polygon(points):
    return "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points) + "Z"


def outline(shape, inset=12, cut=16):
    """Outline of all the tiles of a SHAPE, with cut corners, for a casing that fills them."""
    cells = {(x, y) for y, line in enumerate(shape) for x, c in enumerate(line) if c != "."}
    after = {}
    for x, y in cells:
        for a, b, p, q in ((0, -1, (x, y), (x + 1, y)), (1, 0, (x + 1, y), (x + 1, y + 1)), (0, 1, (x + 1, y + 1), (x, y + 1)), (-1, 0, (x, y + 1), (x, y))):
            if (x + a, y + b) not in cells:
                after[p] = q
    start = min(after)
    loop, p = [start], after[start]
    while p != start:
        loop.append(p)
        p = after[p]
    points = []
    for i, (x, y) in enumerate(loop):
        (px, py), (qx, qy) = loop[i - 1], loop[(i + 1) % len(loop)]
        (a, b), (c, d) = (x - px, y - py), (qx - x, qy - y)
        if (a, b) != (c, d):
            vx, vy = 128 * x - 16 + (16 + inset) * -(b + d), 128 * y - 16 + (16 + inset) * (a + c)
            points += [(vx - a * cut, vy - b * cut), (vx + c * cut, vy + d * cut)]
    return points


def body(shape, without="O"):
    """The same shape without its tiles in space, or without other letters: what a casing covers."""
    return ["".join("." if c in without else c for c in line) for line in shape]


def spots(shape, letters):
    """Centers of the tiles that have one of these letters."""
    return [(48 + 128 * x, 48 + 128 * y) for y, line in enumerate(shape) for x, c in enumerate(line) if c in letters]


def middle(shape, letter):
    """Center of all the tiles of a letter, for one big part on several tiles."""
    at = spots(shape, letter)
    return sum(x for x, _ in at) / len(at), sum(y for _, y in at) / len(at)


def runs(shape, letter):
    """Tiles of a letter merged in straight lines, for long parts: (x, y, length, turn), turn 0 when vertical, 90 when horizontal."""
    left, found = set(spots(shape, letter)), []
    for dx, dy, turn in ((0, 128, 0), (128, 0, 90)):
        for x, y in sorted(left):
            line = [(x, y)]
            while (line[-1][0] + dx, line[-1][1] + dy) in left:
                line.append((line[-1][0] + dx, line[-1][1] + dy))
            if len(line) > 1 and line[0] in left:
                left -= set(line)
                found.append((x + dx * (len(line) - 1) / 2, y + dy * (len(line) - 1) / 2, 128 * len(line) - 56, turn))
    return found + [(x, y, 72, 0) for x, y in sorted(left)]


def joints(shape):
    """Middle of each side between two tiles of the shape: (x, y, turn), turn 0 when one tile is above the other, 90 when they are side by side."""
    at = set(spots(shape, "".join(shape).replace(".", "").replace("O", "")))
    return [(x, y + 64, 0) for x, y in sorted(at) if (x, y + 128) in at] + [(x + 64, y, 90) for x, y in sorted(at) if (x + 128, y) in at]


FOUR = (-19.5, -19.5), (19.5, -19.5), (-19.5, 19.5), (19.5, 19.5)  # ordinary slots of one tile


def places(shape, offsets):
    """Storage places: the same ones on every tile."""
    return [(x + a, y + b, 0) for x, y in spots(shape, "S") for a, b in offsets]


def between(shape, a, b):
    """Middle of the side between a tile of letter a and a tile of letter b, for a sign."""
    ends = lambda x, y, turn: ((x, y - 64), (x, y + 64)) if turn == 0 else ((x - 64, y), (x + 64, y))
    of = {p: c for c in a + b for p in spots(shape, c)}
    return next((x, y) for x, y, turn in joints(shape) if {of.get(p) for p in ends(x, y, turn)} == {a, b})


def lines(shape, letter, dx=0, dy=128):
    """Tiles of a letter grouped by column, or by row with dx=128, dy=0: lists of centers."""
    at = spots(shape, letter)
    found = []
    for x, y in at:
        if (x - dx, y - dy) not in at:
            line = [(x, y)]
            while (line[-1][0] + dx, line[-1][1] + dy) in at:
                line.append((line[-1][0] + dx, line[-1][1] + dy))
            found.append(line)
    return found


def heart(shape):
    """Where four tiles meet, or else the side between two tiles that is closest to the middle."""
    at = spots(shape, "".join(shape).replace(".", "").replace("O", ""))
    for x, y in at:
        if {(x + 128, y), (x, y + 128), (x + 128, y + 128)} <= set(at):
            return x + 64, y + 64
    cx, cy = (sum(v) / len(at) for v in zip(*at))
    return min(((x, y) for x, y, _ in joints(shape)), key=lambda p: (p[0] - cx) ** 2 + (p[1] - cy) ** 2)


# The plain hull: bright edge, plate, shadow, stripe, then dark, middle and light iron.
HULL = ("#C9C0D6", "#625A75", "#443D55", "#9C3F52", "#231F2E", "#4A4358", "#A39BB0")
DEEP = 28  # how far the hull goes in space. All the pieces share this outer line, and the 45 degree ones continue each other.
HULL_BANDS = ((DEEP, HULL[2]), (25, HULL[0]), (21.5, HULL[1]), (8.5, HULL[3]), (4.5, HULL[1]))  # distance to the side of the tile, color up to there
HULL_LINES = ((DEEP, OUT), (8.5, IN), (4.5, IN))


def hull_seam(x, y, turn=0):
    """The joint between two plates, with its rivets. (x, y) is on the side of the tile, the outside is at the top."""
    s = path(f"M0 {1 - DEEP}V-1", w=IN) + path("M2.4 -24V-10", w=1.6, stroke=HULL[0])
    return group(s + "".join(circle(a, -15, 2.2, HULL[2], 1.3) for a in (-7, 8.5)), x, y, turn)


def hull_side():
    """A straight piece of plain hull, 128x72, centered on the side of its tile."""
    s = "".join(rect(-4, 36 - d, 136, d, 0, color, 0) for d, color in HULL_BANDS) + rect(-4, 36, 136, 9, 0, HULL[5], 0)
    s += "".join(path(f"M-4 {36 - d}H132", w=w) for d, w in HULL_LINES + ((0, OUT), (-9, OUT * .85)))
    return s + hull_seam(0, 36) + hull_seam(128, 36)


def hull_layers(edge, base):
    """Hull of any outline: `edge(d)` gives the points of the line at a distance d from the ship, `base` closes them on the ship side."""
    s = "".join(path(polygon(edge(d) + base), color, 0, "none") for d, color in HULL_BANDS)
    return s + "".join(path("M" + "L".join(f"{n(x)} {n(y)}" for x, y in edge(d)), w=w) for d, w in HULL_LINES)


def hull_hollow(bay=True):
    """The hollow of a step, filled at 45 degrees: 176x176, the tile starts at 24, 24, with the ship on the left and below. `bay`: with its dark bay and rivets."""
    a, b = 24, 152
    c = hull_layers(lambda d: [(a + d - 20, a - 20), (b + 20, b - d + 20)], [(a - 20, b + 20)])
    c += rect(a - 9, a, 9, 137, 0, HULL[5], 0) + rect(a - 9, b, 137, 9, 0, HULL[5], 0)  # iron frame, over the floor
    c += path(f"M{a + 5} {a + 14}V{b - 5}H{b - 14}", w=3, stroke=HULL[0])
    if bay:
        c += path(polygon([(a + 17, a + 50), (b - 50, b - 17), (a + 17, b - 17)]), HULL[4], OUT * .85)
        c += "".join(path(f"M{a + 23} {b - 24 - v}H{a + 23 + 44 - v}", w=5.5, stroke=HULL[5]) for v in (0, 12, 24))
        c += "".join(circle(x, y, 3, HULL[2], 1.4) for x, y in ((a + 13, a + 34), (b - 34, b - 13), (a + 68, b - 60)))
    c += path(f"M{a} {a - 9}V{b}H{b + 9}", w=OUT) + path(f"M{a - 9} {a - 9}V{b + 9}H{b + 9}", w=OUT * .85)
    return f'<clipPath id="tile"><rect x="15" y="22" width="139" height="139"/></clipPath><g clip-path="url(#tile)">{c}{hull_seam(a, a, 90)}{hull_seam(b, b)}</g>' + hull_post(a, b)


def hull_trench(bottom, left, right):
    """A straight channel cut in the hull for a gun, 72 px wide, open on the outside: whatever is shot goes straight out. The gun points to the top.
    `bottom`: y on the ship side; `left`, `right`: (x, y) of the two sides at the outside, on the edge of the hull. The hull ends there with the same bright edge as everywhere.
    Between them, a dark lower deck with two guide rails."""
    (a, p), (b, q) = left, right
    at = lambda x: p + (q - p) / (b - a) * (x - a)  # edge of the hull
    strip = lambda x, w, color: path(polygon([(x, bottom), (x, at(x)), (x + w, at(x + w)), (x + w, bottom)]), color, 0, "none")
    s = strip(a, b - a, "#393346") + strip(a, 9, "#1C1826") + strip(b - 9, 9, "#1C1826") + path(f"M{a} {p}L{b} {q}", w=OUT)
    s += "".join(path(f"M{x} {n(at(x) + 6)}V{bottom}", w=5) + path(f"M{x} {n(at(x) + 6)}V{bottom}", w=2.6, stroke=HULL[6]) for x in (a + 24, b - 24))
    s += strip(a - 3, 3, HULL[2]) + strip(a - 6.5, 3.5, HULL[0]) + strip(b, 3, HULL[2]) + strip(b + 3, 3.5, HULL[0])
    return s + path(f"M{a} {p}V{bottom}M{b} {q}V{bottom}", w=OUT)


# The hull is drawn once, in the colors of tier 1. A better hull only changes color: same order as HULL, then deck and shadow of the channel of a gun.
HULL_TIERS = {
    2: ("#FFFFFF", "#AEB9CC", "#7683A0", "#9C3F52", "#2A303E", "#5A6579", "#E6ECF6", "#49536A", "#2A303E"),  # silver
    3: ("#FFF8D2", "#E0A32E", "#A8701A", "#9C3F52", "#3A1F10", "#875326", "#FFDC6E", "#6B4220", "#42220F"),  # gold
    4: ("#F3EDFF", "#9B7FF0", "#6E4FC9", "#5FE0FF", "#1D1730", "#3E2F6E", "#D9CCFF", "#2B2150", "#17131F"),  # starlit amethyst on an obsidian frame: plain obsidian cannot be seen in space
}


def hull_paint(draw):
    """For a piece of the hull: draws it in the colors of its tier."""
    def painted(tier):
        s = draw(tier)
        for old, new in zip(HULL + ("#393346", "#1C1826"), HULL_TIERS.get(tier, ())):
            s = s.replace(old, "@" + new[1:])
        return re.sub("@(?=[0-9A-F]{6})", "#", s)
    return painted


def hull_post(x, y):
    """Square iron post with a rivet, on a corner of a tile."""
    return rect(x - 11.5, y - 11.5, 23, 23, 6, HULL[5], OUT * .85) + circle(x, y, 5, HULL[6], IN)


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


def cross(x, y, r, fill="#FFFFFF"):
    """Medical cross."""
    a = r * .36
    return path(polygon([(x + p, y + q) for p, q in ((-a, -r), (a, -r), (a, -a), (r, -a), (r, a), (a, a), (a, r), (-a, r), (-a, a), (-r, a), (-r, -a), (-a, -a))]), fill, IN)


def crystal(x, top, bottom, w, family):
    """One long solid crystal pointing up, with two facets."""
    dark, base, light = FAMILY[family]
    a = w / 2
    s = path(polygon([(x, top), (x + a, bottom), (x - a, bottom)]), base, OUT * .85)
    return s + path(polygon([(x, top + 6), (x, bottom - 1), (x - a + 2, bottom - 1)]), light, 0, "none") + path(polygon([(x, top + 6), (x + a - 2, bottom - 1), (x + a * .45, bottom - 1)]), dark, 0, "none")


def gleam(x, top, bottom, half, foot, notch=0, tint="#FFD9D2"):
    """The light of a pointed crystal, a separate part that covers all of it, tip to foot, when the gun shoots. The crystal goes from (x, top) to `half` px on each side
    at `bottom`. `foot`: where it goes under the breech; `notch`: how much further its two sides are visible than its middle."""
    top += 4
    long = foot + notch - top
    at = lambda y: max(0, half * (y + 4) / (bottom - top + 4) - 1.2)
    def shape(k):
        a, b = k * at(long), k * min(17, at(long))
        return polygon([(0, -long / 2), (a, long / 2), (b, long / 2 - notch), (-b, long / 2 - notch), (-a, long / 2)])
    return separate("crystal", x, top + long / 2, 2 * at(long) + 2, long, path(shape(1), tint, 0, "none") + path(shape(.62), "#FFFFFF", 0, "none"))


# Signs: one color and one symbol each, the same in every tier. (color of the face, symbol drawn around 0, 0 for a face of radius 16)
# One per component, named after what it does: energy for batteries, radioactivity for reactors, fire for extinguishers, health for infirmaries,
# thrust for engines, command for bridges, crate for storages; the others have the name of their machine.
_blade = path("M-6.700 -11.600A13.400 13.400 0 0 1 6.700 -11.600L2.300 -4A4.600 4.600 0 0 0 -2.300 -4Z", INK, 0, "none")
SIGNS = {
    "energy": ("#2A2140", path("M4.500 -14L-9 2.500H-1.500L-4.500 14L9 -3.500H1.500Z", YELLOW, 1.4)),
    "radioactivity": (YELLOW, "".join(group(_blade, 0, 0, a) for a in (0, 120, 240)) + circle(0, 0, 2.9, INK, 0)),
    "shield": ("#123A5C", path("M0 -12.500Q5 -9 10.500 -9V0C10.500 7 5 11 0 13.500C-5 11 -10.500 7 -10.500 0V-9Q-5 -9 0 -12.500Z", "#35C9EE", 1.6) + path("M0 -9.500Q-4 -6.800 -8 -6.500V0C-8 5 -4 8.500 0 10.500Z", "#D9F8FF", 0, "none")),
    "fire": ("#7A1420", path("M1 -14C3 -8 10.500 -4.500 10.500 4C10.500 10 6 13.500 0 13.500S-10.500 10 -10.500 4C-10.500 -.5 -7.500 -3 -6 -6.500C-4.500 -5 -3.500 -3.500 -3 -2C-.5 -5 1.500 -9 1 -14Z", "#FF7A2E", 1.4) + path("M.5 -2.500C2 1 5.500 2.500 5.500 6.500C5.500 10 3 11.800 0 11.800S-5.500 10 -5.500 6.500C-5.500 4 -3.500 3 -3 1C-1.500 2 -.5 .5 .5 -2.500Z", "#FFE27A", 0, "none")),
    "health": ("#FFFFFF", path("M0 13C-9 6 -13 1 -13 -4.500C-13 -12 -4 -13 0 -7C4 -13 13 -12 13 -4.500C13 1 9 6 0 13Z", "#E8357F", 1.4) + path("M-2 -7H2V-3H6V1H2V5H-2V1H-6V-3H-2Z", "#FFFFFF", 0, "none")),
    "oxygen": ("#1F6FB5", path("M-4 -7.500A5.200 6.500 0 0 1 -4 5.500A5.200 6.500 0 0 1 -4 -7.500Z", w=4, stroke="#FFFFFF") + path("M5 2.200C5.500 -1.200 11 -.8 10.500 2.800C10.200 5 6 7 5 9.500H11", w=2.700, stroke="#FFFFFF")),
    "laser": (CREAM, "".join(group(path("M0 -3V-10.500", w=2.200, stroke="#D8232E"), -3, 0, a) for a in range(0, 360, 45) if a != 90) + path("M-3 0H14", w=3.600, stroke="#D8232E") + circle(-3, 0, 4.600, "#D8232E", 0)),
    "ion": (CREAM, "".join(group('<ellipse rx="13" ry="5" fill="none" stroke="#1C86AE" stroke-width="2.4"/>', 0, 0, a) for a in (30, 90, 150)) + circle(0, 0, 4.200, "#0E4F70", 0)),
    "missile": (CREAM, path("M0 -14C5 -9 5 -3 5 4L10 9V13H-10V9L-5 4C-5 -3 -5 -9 0 -14Z", "#D8232E", 1.4) + circle(0, -4, 2.400, CREAM, 1.2)),
    "drone": (CREAM, path("M-8 -8L8 8M8 -8L-8 8", w=3.400, stroke="#443D55") + "".join(circle(a, b, 4.300, "#D8232E", 1.4) for a in (-8, 8) for b in (-8, 8)) + rect(-4.500, -5, 9, 10, 3, "#443D55", 0)),
    "thrust": (CREAM, path("M-4.500 -13H4.500L8.500 -3H-8.500Z", "#443D55", 1.4) + path("M-7.500 -1H7.500C7.500 5 2.500 7 0 14.500C-2.500 7 -7.500 5 -7.500 -1Z", "#FF6A1F", 1.4) + path("M-3.500 0H3.500C3.500 3.500 1.200 4.500 0 8C-1.200 4.500 -3.500 3.500 -3.500 0Z", "#FFD23F", 0, "none")),
    "hacking": ("#4F2AA3", path("M-5 -1V-6A5 5 0 0 1 5 -7.500", w=3, stroke="#FFFFFF") + rect(-8, -1, 16, 12.500, 2.500, "#FFFFFF", 0) + circle(0, 4, 2.200, "#4F2AA3", 0) + path("M0 4V8.500", w=2, stroke="#4F2AA3")),
    "sensors": ("#4F2AA3", circle(-7, 7, 3.200, "#FFFFFF", 0) + "".join(path(f"M-7 {7-r}A{r} {r} 0 0 1 {r-7} 7", w=2.800, stroke="#FFFFFF") for r in (7.5, 13, 18.5))),
    "crate": ("#4F2AA3", rect(-9, -9, 18, 18, 2, "#FFE7B8", 1.4) + path("M-9 -3H9M-9 3H9M0 -9V-3M0 3V9", w=1.8)),
}


def separate(kind, x, y, w, h, svg="", turn=0, phase=None, frames=None, **motion):
    """Something that fills, empties or moves: charge, fan, flame... It becomes an image of its own, w x h, linked in the JSON of the
    object with its place, and drawn above the object. x, y is its center, `svg` is drawn around 0, 0. How it moves depends on its kind: see
    motion.py; `motion` completes it. `phase` (0 to 1) shifts this place in the loop. `frames`: a list of drawings instead of `svg`, for
    a shape that changes.
    Returns a mark to add to the drawing, also inside a group(): the build finds the place of the part from it."""
    w, h = (2 * ceil(v / 2 - 1e-6) for v in (w, h))  # whole and even, so that the center is exact
    if frames:
        motion["count"] = len(frames)
        svg = "".join(f'<svg x="{w * (i - len(frames) / 2)}" y="{-h / 2}" width="{w}" height="{h}" viewBox="{-w / 2} {-h / 2} {w} {h}">{f}</svg>' for i, f in enumerate(frames))
    PARTS.append({"kind": kind, "w": w, "h": h, "svg": svg, "phase": phase, "motion": motion})
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(turn)})"><part n="{len(PARTS) - 1}"/></g>'


def cover(x, y, w, h, svg):
    """A still part that must stay above a moving one: sign, collar, repair plate..."""
    return separate("cover", x, y, w, h, svg)


def empty(family):
    """Color of a glass with nothing inside."""
    d = FAMILY[family][0]
    return "#" + "".join(f"{round(int(d[i:i + 2], 16) * .34 + 10):02X}" for i in (1, 3, 5))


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
            + _pattern("metal4c", "#514B6E", _shards("f", 59, 8, ("#67608A", "#3B3652", "#7D76A2")), 59)
            + "".join(_pattern(f"worn-{f}", _worn(c[1]), _blots(f, 59, 4, 1.5, 3.4, _COPPER[2]), 59) for f, c in FAMILY.items())
            + "".join(_pattern(f"body-{f}", WORN_BODY[f][1] if f in WORN_BODY else _worn(c[1]), _blots(f + "2", 67, 3, 1.5, 3.6, _COPPER[2]), 67) for f, c in BODY.items())
            + "</defs>")


# --- Parts, made with the materials of a tier --------------------------------

class Kit:
    """Materials and parts of one tier. 1 copper, 2 silver, 3 gold, 4 legendary obsidian.

    Without a family, bodies (M) are in the metal of the tier, and trims (K) in another metal.
    With a family, bodies are painted in its color, and trims, bolts and coils are in the metal of the tier.
    """

    def __init__(self, tier, family=None):
        self.tier = tier
        metal, trim = METALS[tier]
        self.M0, self.M1, self.M2, self.M3, self.M4 = metal
        self.K1, self.K2, self.K3 = trim
        if tier in (1, 4):
            self.M1, self.M2 = f"url(#metal{tier}a)", f"url(#metal{tier}b)"
        # Coils are in the metal of the tier; obsidian does not conduct, so legendary coils are threads of starlight.
        self.C1, self.C2, self.C3 = (metal[1], metal[2], metal[4]) if tier < 4 else trim
        self.raw = self.M1, self.M2, self.M4
        if family in BODY:
            # Polished obsidian: lighter, to stand out against the ink and the paint.
            self.raw = self.raw if tier < 4 else (self.M2, "url(#metal4c)", self.M4)
            self.K1, self.K2, self.K3 = trim = self.raw
            self.M1, self.M2, self.M3, self.M4 = BODY[family]
            if tier == 1:
                faded = WORN_BODY.get(family) or (_worn(self.M1), "", _worn(self.M3))
                self.M1, self.M2, self.M3 = faded[0], f"url(#body-{family})", faded[2]
        self.metal, self.trim = (self.M1, self.M2, self.M4), trim
        # Edge of the casings.
        self.E2, self.E3 = ("#7A4BDB", "#C9AEFF") if family == "nerve" else (self.K2, self.K3)
        self.wood = (self.M1, self.M2, self.M3) if family == "nerve" else WOODS[tier]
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

    def repair(self, shape):
        """Repair plate of a small machine, near the side between its two tiles."""
        x, y, turn = joints(shape)[0]
        return self.patch(x + (31 if turn else 33), y + (34 if turn else 31), 26, 16, -12)

    def inlay(self, x, y, h, turn=0):
        """Stars inlaid along a drum of length h."""
        count = 5 if h > 80 else 3
        pts = [((-10, 11)[i % 2], (h - 46) * (i / (count - 1) - .5)) for i in range(count)]
        return self.constellation([(x + (b if turn else a), y + (a if turn else b)) for a, b in pts], 7)

    def sign(self, name, x, y, r=22):
        """Round enamel sign that says what the machine does, see SIGNS, in a metal ring of the tier. Painted, never a light. One per machine, on a solid part."""
        face, symbol = SIGNS[name]
        return circle(x, y, r, self.K2, OUT * .85) + circle(x, y, r * .92, "none", 1.4, self.K3) + circle(x, y, r * .8, face, IN) + group(symbol, x, y, 0, r * .8 / 17)

    def label(self, name, shape):
        """Sign of a storage: between two tiles, or small and above the items when there is only one tile."""
        at = joints(shape)
        return self.sign(name, *at[0][:2], 19) if at else cover(48, 48, 34, 34, self.sign(name, 0, 0, 14))

    # Large parts

    def bottled_star(self, x, y, r, family, ring=4.5, kind=None, over="", phase=None):
        """Signature of the game: a star shining behind a round glass. With a `kind`, the glass is empty and its light is a separate part;
        `over` is what stays above the light, drawn around 0, 0."""
        dark, base, light = FAMILY[family]
        a = r * .72
        shine = lambda x, y: path(f"M{n(x-a)} {n(y-r*.22)}A{n(a*1.03)} {n(a*1.03)} 0 0 1 {n(x-r*.22)} {n(y-a)}", w=max(1.6, r * .1), stroke="#FFFFFF", extra='opacity=".85"')
        halo = lambda x, y: circle(x, y, r + ring + 5, light, 0, extra=f'opacity="{self.glow}"') if self.glow and not kind else ""
        lit = lambda x, y: (circle(x, y, r, dark, IN) + circle(x, y, r * .8, base, 0) + circle(x, y, r * .52, light, 0)
                                 + (big_star(x, y, r * .86) if self.tier == 4 else star(x, y, r * (.5 + .1 * self.tier))) + shine(x, y))
        s = halo(x, y) + circle(x, y, r + ring, self.K2, OUT * .85) + circle(x, y, r + ring * .45, "none", 1.2, self.K3)
        if not kind:
            return s + lit(x, y)
        light_part = separate(kind, x, y, 2 * r + 4, 2 * r + 4, lit(0, 0) + over, phase=phase)
        return s + circle(x, y, r, empty(family), IN) + circle(x, y, r * .62, "none", 1.4, dark) + shine(x, y) + light_part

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

    def frame(self, shape):
        """Open storage frame that follows the shape: a violet edge around a bare metal floor."""
        _, base, light = self.paint("nerve")
        return (path(polygon(outline(shape, 3, 8)), base if self.tier < 4 else self.M2, OUT) + path(polygon(outline(shape, 5.5, 7)), w=1.6, stroke=light)
                + path(polygon(outline(shape, 9, 5)), self.M1, IN))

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
        """The two solid posts of a door, 128 x 32, with a lamp each. The 20 px at each end go under the pillars of the walls."""
        s = rect(1.7, 5, 24, 22, 3, self.M1, OUT) + rect(102.3, 5, 24, 22, 3, self.M1, OUT)
        for x in (19, 90):
            s += rect(x, 2, 19, 28, 4, self.M1, OUT) + rect(x + 3.5, 5.5, 12, 5.5, 2, self.M3, 0)
            s += self.lamp(x + 9.5, 18, 4.8, lamp)
        return s

    def joystick(self, x, y, scale=1):
        """Flight stick on its control panel, seen from above, 76 wide and 70 high: a violet leather boot, a fat grip leaning forward with a red thumb button, and a column of
        round buttons on each side. The stick never moves; the light of the buttons is a separate part. Legendary: a captured star in the grip."""
        dark, base, light = self.paint("nerve")
        s = rect(-38, -35, 76, 70, 11, self.K2, OUT * .85) + rect(-30, -32, 40, 2.6, 1.2, self.K3, 0) + rect(-34, -28.5, 68, 59, 8, self.M0, IN)
        rows = {1: 2, 2: 3, 3: 3, 4: 4}[self.tier]
        colors = (RED, YELLOW, CREAM, FAMILY["nerve"][2], "#6FCB7E")
        for side in (-1, 1):
            for i in range(rows):
                a, b, color = side * 26.5, 1 + (i - (rows - 1) / 2) * (17 if rows < 4 else 13.5), colors[(i * 2 + (side > 0)) % 5]
                s += circle(a, b, 5.6, color, IN)
                lit = circle(0, 0, 5.6, color, IN) + (star(0, 0, 5.4) if self.tier == 4 else circle(0, 0, 3.2, "#FFFFFF", 0))
                s += separate("lamp", a, b, 14, 14, lit, phase=round((i + (side > 0) * .5) / rows, 2))
        s += circle(0, 9, 18.5, dark, OUT * .85) + circle(0, 8, 13.5, base, IN) + circle(0, 7, 9, dark, IN)
        s += path("M0 8V-6", w=13) + path("M0 8V-6", w=9, stroke=self.K2)
        s += path("M-9 2C-12 -6 -13 -16 -9 -23Q0 -30 9 -23C13 -16 12 -6 9 2Q0 7 -9 2Z", self.K1 if self.tier < 4 else self.K2, OUT * .85) + path("M-6.500 -3C-8 -9 -8 -14 -6.500 -19", w=2.6, stroke=self.K3)
        s += self.bottled_star(0, -13, 6, "nerve", 2) if self.tier == 4 else circle(0.500, -16, 5.4, RED, IN) + circle(-1, -17.500, 1.5, "#FFFFFF", 0)
        return group(s, x, y, 0, scale)

    def armchair(self, x, y, scale=1):
        """Violet leather armchair facing up, about 92 wide and 86 high. Winged in legendary. The mark says where someone of the crew sits: see find_places() in the build."""
        dark, base, light = self.paint("nerve")
        s = ""
        if self.tier == 4:
            for side in (-1, 1):
                s += path(f"M{side*30} 20Q{side*62} 14 {side*56} -38Q{side*44} -20 {side*30} -18Z", self.K2, OUT * .8) + path(f"M{side*36} 8Q{side*50} 0 {side*52} -20", w=2, stroke=self.K3)
        s += rect(-40, -42, 80, 82, 18, dark, OUT) + rect(-28, -46, 56, 60, 12, base, IN) + rect(-22, -41, 40, 18, 8, light, 0)
        s += path("M-34 26Q0 8 34 26", w=2, stroke=light) + "".join(circle(v, 30, 2.4, self.K3, 1) for v in (-24, -8, 8, 24)) + "".join(circle(v, -6, 2.2, dark, 0) for v in (-12, 0, 12))
        for v in (-46, 30):
            s += rect(v, -44, 16, 56, 7, WOODS[self.tier][1], IN) + rect(v + 4, -39, 3, 44, 1.5, WOODS[self.tier][2], 0)
        if self.tier == 1:
            s += self.patch(14, 24, 24, 16, 14)
        return group(s + "<seat/>", x, y, 0, scale)

    def radar(self, x, y, r):
        dark, base, light = FAMILY["nerve"]
        s = circle(0, 0, 32, self.K2, OUT) + circle(0, 0, 26, dark, IN) + circle(0, 0, 14, "none", 1.4, base)
        s += circle(-10, 11, 2.6, "#FFFFFF", 0) + circle(11, 8, 2, "#FFFFFF", 0)
        beam = path("M0 0V-24A24 24 0 0 1 21 -12Z", base, 0, "none", 'opacity=".75"') + path("M0 0L21 -12", w=2.2, stroke=light)
        return group(s + separate("sweep", 0, 0, 52, 52, beam), x, y, 0, r / 32)

    def star_chart(self, x, y, r):
        dark, _, light = FAMILY["nerve"]
        pts = ((-16, 10), (-6, -10), (6, 3), (16, -13))
        s = circle(0, 0, 32, self.K2, OUT) + circle(0, 0, 26, dark, IN) + path("M" + "L".join(f"{a} {b}" for a, b in pts), w=1.6, stroke=light)
        return group(s + "".join(star(a, b, 6) for a, b in pts), x, y, 0, r / 32)

    def reel(self, x, y, r):
        """Tape reel. Legendary: a disc of light."""
        if self.tier == 4:
            dark, base, _ = FAMILY["nerve"]
            return circle(x, y, r, self.K2, OUT * .8) + circle(x, y, r * .8, dark, IN) + circle(x, y, r * .55, "none", 1.3, base) + separate("reel", x, y, r * 1.5, r * 1.5, big_star(0, 0, r * .7))
        s = circle(x, y, r, self.K2, OUT * .8)
        disc = circle(0, 0, r * .8, LEATHER, IN) + "".join(group(path(f"M0 {n(-r*.72)}V{n(-r*.45)}", w=2, stroke=CREAM), 0, 0, a) for a in (0, 120, 240))
        disc += circle(0, 0, r * .42, CREAM, IN) + "".join(circle(px, py, r * .09, INK, 0) for px, py, _ in around(0, 0, r * .23, 3))
        return s + separate("reel", x, y, r * 1.7, r * 1.7, disc)

    def keys(self, x, y, columns, rows, pitch=14):
        """Typewriter keys. x, y is the center of the first key."""
        s = ""
        for row in range(rows):
            for col in range(columns):
                px, py = x + col * pitch, y + row * pitch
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

    def hull(self, x, y, w, h, family="weapon"):
        """Armored housing seen from above, narrow at the front (top), centered on x, y."""
        dark, base, light = self.paint(family)
        shape = [(-.2, -.5), (.2, -.5), (.5, .06), (.5, .3), (.3, .5), (-.3, .5), (-.5, .3), (-.5, .06)]
        at = lambda k, dy=0: polygon([(x + a * w * k, y + b * h * k + dy) for a, b in shape])
        s = path(at(1), dark, OUT) + path(at(.86, -1), base, 0, "none")
        s += path(f"M{n(x-w*.2)} {n(y-h*.5)}L{n(x-w*.13)} {n(y-h*.2)}M{n(x+w*.2)} {n(y-h*.5)}L{n(x+w*.13)} {n(y-h*.2)}M{n(x-w*.5)} {n(y+h*.3)}L{n(x-w*.26)} {n(y+h*.2)}M{n(x+w*.5)} {n(y+h*.3)}L{n(x+w*.26)} {n(y+h*.2)}")
        return s + path(f"M{n(x-w*.21)} {n(y-h*.36)}L{n(x-w*.4)} {n(y+h*.05)}", w=3, stroke=light)

    # Heavy housings and what is fixed on them.

    def casing(self, points, edge=5):
        """Thick painted housing with a metal edge, seen from above: lit at the top, in the shade at the bottom.
        `points` is the outline of the paint; the metal and the ink add edge + 3.4 px around it."""
        d = polygon(points)
        name = f"clip{zlib.crc32(d.encode()):x}"
        s = f'<clipPath id="{name}"><path d="{d}"/></clipPath>' + path(d, w=2 * (edge + OUT))
        if edge:
            s += path(d, w=2 * edge, stroke=self.E2) + path(d, w=edge * .95, stroke=self.E3)
        s += (f'<g clip-path="url(#{name})"><path d="{d}" fill="{self.M1}"/><g transform="translate(0 -8)"><path d="{d}" fill="{self.M3}"/>'
              f'<g clip-path="url(#{name})"><path d="{d}" fill="{self.M2}" transform="translate(0 11.5)"/></g></g></g>')
        return s + path(d, w=IN)

    def chassis(self, shape, without="O"):
        """Casing of all the tiles of a shape, with a braced panel between two tiles and a bolted plate where four tiles meet, so that no large plate stays empty.
        Draw it first: the long parts lie on it."""
        shape = body(shape, "O" + without)
        return self.casing(outline(shape)) + self.braces(shape)

    def braces(self, shape):
        s, at = "", set(spots(shape, "".join(shape).replace(".", "")))
        for x, y, turn in joints(shape):
            panel = rect(-27, -21, 54, 42, 5, self.M1, IN) + rect(-10, -15, 20, 30, 3, self.M0, 1.4) + "".join(path(f"M-10 {v}H10", w=1.6, stroke=self.K2) for v in (-8, 0, 8))
            panel += "".join(rect(d - 5, -25, 10, 50, 3.5, self.K2, IN) + rect(d - 2.6, -20, 2.6, 40, 1.2, self.K3, 0) for d in (-19, 19))
            s += group(panel, x, y, turn)
        for x, y in sorted(at):
            if {(x + 128, y), (x, y + 128), (x + 128, y + 128)} <= at:
                s += circle(x + 64, y + 64, 21, self.K2, OUT * .85) + circle(x + 64, y + 64, 15, self.M2, IN) + self.bolt(x + 64, y + 64, 6)
        return s

    def block(self, x, y, w, h, cut=14, edge=True):
        """Casing with four cut corners, from its top left corner."""
        e = 6.7 if edge else 1.7
        x, y, w, h, c = x + e, y + e, w - 2 * e, h - 2 * e, max(4, cut - e * .5)
        return self.casing([(x + c, y), (x + w - c, y), (x + w, y + c), (x + w, y + h - c), (x + w - c, y + h), (x + c, y + h), (x, y + h - c), (x, y + c)], 5 if edge else 0)

    def bay(self, x, y, w, h, r=6):
        """Dark recess in a casing, where parts are visible."""
        return rect(x, y, w, h, r, self.K2, IN) + rect(x + 4, y + 4, w - 8, h - 8, max(2, r - 2), "#1C1218", IN)

    def grille(self, x, y, w, h, bars=4):
        """Vent: dark slots, side by side along the longest side."""
        if w > h:
            step = w / bars
            return "".join(rect(x + i * step + step * .2, y, step * .6, h, step * .28, "#1C1218", 1.4) for i in range(bars))
        step = h / bars
        return "".join(rect(x, y + i * step + step * .2, w, step * .6, step * .28, "#1C1218", 1.4) for i in range(bars))

    def fins(self, x, y, w, h, count=4):
        """Metal cooling fins, side by side along the longest side."""
        s = ""
        for i in range(count):
            a, b, c, d = (x + i * w / count, y, w / count - 3, h) if w > h else (x, y + i * h / count, w, h / count - 3)
            s += rect(a, b, c, d, 2.5, self.K2, 1.5) + (rect(a + 2.4, b + 3, 2, d - 6, 1, self.K3, 0) if w > h else rect(a + 3, b + 2.2, c - 6, 2, 1, self.K3, 0))
        return s

    def hazard(self, x, y, w, h):
        """Warning stripes, cream and ink."""
        count = max(2, round(w / h))
        step = w / count
        s = rect(x, y, w, h, 1, CREAM, 0)
        s += "".join(path(polygon([(x + i * step, y + h), (x + (i + .5) * step, y), (x + (i + 1) * step, y), (x + (i + .5) * step, y + h)]), INK, 0, "none") for i in range(count))
        return s + rect(x, y, w, h, 1.5, "none", IN)

    def hub(self, x, y, r, accent=None):
        """Solid bolted cap of a turret or an axle, all in metal: nothing that shines or could be filled. `accent` is the color of a thin painted ring."""
        s = circle(x, y, r, self.K2, OUT * .85) + circle(x, y, r * .86, "none", 1.6, self.K3)
        s += circle(x, y, r * .66, self.M1, IN) + (circle(x, y, r * .66, "none", r * .13, accent) if accent else "")
        if self.tier > 1 and r > 15:
            s += self.bolts(around(x, y, r * .8, 6 + 2 * (self.tier > 2)), r * .085)
        s += self.dome(x, y, r * .4, self.trim)
        if self.tier == 1:
            return s + path(f"M{n(x-r*.22)} {n(y+r*.12)}L{n(x+r*.22)} {n(y-r*.12)}", w=max(2, r * .1))
        return s + (star(x, y, r * .36) if self.tier == 4 else "")

    def cell(self, x, y, w, h, family, spans=None, full=False):
        """Big empty battery cell: metal caps, a terminal at the top, a dark glass. Its glowing charge is a separate part, or several when `spans`
        gives the lengths of the glass, from top to bottom: (y1, y2). What crosses the glass must be a cover(). `full`: the content never changes, it is drawn in the cell. Centered on x, y."""
        dark, base, light = FAMILY[family]
        cap, t = max(7, h * .13) if h < 150 else 22, -h / 2 + 6
        bubbles = lambda m: "".join(circle(w * a, m / 2 - m * b, w * c, "#FFFFFF", 1.2, dark) for a, b, c in ((.24, .2, .08), (-.1, .42, .06), (.18, .62, .1), (-.02, .82, .07))) if family == "air" and not full else ""
        glass, inner = t + cap, h - 6 - 2 * cap
        s = rect(-w * .22, -h / 2, w * .44, 10, 2, self.K3, IN) + rect(-w / 2, t, w, h - 6, w * .18, empty(family), OUT * .85)
        s += rect(-w * .36, glass + 3, max(2, w * .1), inner - 6, 1.5, "#FFFFFF", 0, 'opacity=".45"')
        for y1, y2 in spans or [(y + glass, y + glass + inner)]:
            # A separate charge stays inside the ink of its glass and caps.
            edge = 0 if full else 2
            m = y2 - y1 - 2 * edge
            glow = (rect(-w / 2 + 2, -m / 2, w - 4, m, 2 if full else 4, base, 0) + rect(-w * .16, -m / 2 + 3, w * .32, m - 6, w * .1, light, 0)
                     + bubbles(m) + rect(-w * .36, -m / 2 + 3, max(2, w * .1), m - 6, 1.5, "#FFFFFF", 0, 'opacity=".8"')
                    + (big_star(0, 0, w * .62 if full else w / 2 - 3) if self.tier == 4 else ""))
            if full:
                s += group(glow, 0, (y1 + y2) / 2 - y)
                # Bubbles go up along the glass.
                for a, b, c in ((.24, .8, .1), (-.12, .58, .08), (.16, .38, .12), (-.02, .18, .09)) if family == "air" else ():
                    q = w * c
                    s += separate("bubble", w * a, y2 - y - q - 3, 2 * q + 3, 2 * q + 3, circle(0, 0, q, "#FFFFFF", 1.2, dark), phase=b, distance=round(m - 2 * q - 6))
            else:
                s += separate("charge", 0, (y1 + y2) / 2 - y, w - 4, m, glow)
        for top in (t, -h / 2 + h - cap):
            s += rect(-w / 2 - 1, top, w + 2, cap, 3, self.K2, IN) + rect(-w * .34, top + cap * .25, w * .34, min(4, cap * .24), 1, self.K3, 0)
        return group(s, x, y)

    def drum(self, x, y, w, h, ribs=2, turn=0):
        """Large horizontal boiler or generator seen from above: painted barrel, metal ribs and end caps. Long side h, centered on x, y."""
        s = rect(-w * .34, -h / 2, w * .68, h, 5, self.K2, OUT) + rect(-w * .22, -h / 2 + 2.6, w * .2, h - 5, 2, self.K3, 0)
        t, b = -h / 2 + 8, h - 16
        s += rect(-w / 2, t, w, b, 11, self.M1, OUT) + rect(-w * .43, t + 2, w * .72, b - 4, 9, self.M2, 0) + rect(-w * .31, t + 6, w * .13, b - 12, w * .06, self.M4 if self.tier < 4 else self.M3, 0)
        for i in range(ribs):
            py = t + b * ((i + .5) / ribs if ribs > 1 else .5)
            if ribs > 1:
                py = t + 9 + (b - 18) * i / (ribs - 1)
            s += rect(-w / 2 - 1.5, py - 5, w + 3, 10, 3.5, self.K2, IN) + rect(-w * .38, py - 2.6, w * .42, 2.8, 1.4, self.K3, 0)
        return group(s, x, y, turn)

    def claws(self, x, y, r, count, reach=.5, start=0):
        """Metal claws that hold a glass dome of radius r."""
        claw = path(polygon([(-9, -r - 7), (9, -r - 7), (6, -r * .86), (0, -r * reach), (-6, -r * .86)]), self.K2, IN * 1.2) + path(f"M-3 {n(-r-3)}L-1 {n(-r*.72)}", w=2, stroke=self.K3) + circle(0, -r - 1, 2, INK, 0)
        return "".join(group(claw, x, y, start + 360 * i / count) for i in range(count))

    def hangar(self, x, y):
        """Closed hangar doors of a drone bay, centered on x, y: two armored leaves in a metal frame, with a warning strip."""
        s = rect(x - 34, y - 34, 68, 68, 8, self.K2, OUT * .85) + rect(x - 30, y - 31, 40, 2.6, 1.2, self.K3, 0) + rect(x - 28, y - 27, 56, 54, 4, self.M1, IN)
        for side in (-1, 1):
            s += rect(x - 26 if side < 0 else x + 2, y - 25, 24, 37, 3, self.M2, IN) + rect(x + side * 14 - 8, y - 20, 16, 4, 2, self.M3, 0) + rect(x + side * 7 - 2.5, y - 10, 5, 15, 2, self.K2, 1.4)
        return s + self.hazard(x - 26, y + 15, 52, 10)

    def helipad(self, x, y, r=37):
        """Landing pad of the drones, like the one of a helicopter: a big cream H in a cream circle, on a dark round deck with a metal edge. Stars around it in legendary."""
        s = circle(x, y, r, self.K2, OUT) + circle(x, y, r * .93, "none", 1.8, self.K3) + circle(x, y, r * .84, "#4A2028", IN)
        s += circle(x, y, r * .66, "none", 4.4, CREAM)
        s += "".join(star(a, b, 8) if self.tier == 4 else self.bolt(a, b, 2.6) for a, b, _ in around(x, y, r * (.84 if self.tier == 4 else .9), 8, 22.5))
        h = f"M{n(x-8)} {n(y-12)}V{n(y+12)}M{n(x+8)} {n(y-12)}V{n(y+12)}M{n(x-8)} {n(y)}H{n(x+8)}"
        return s + path(h, w=6.4, stroke=CREAM, extra='style="stroke-linecap:square;stroke-linejoin:miter"')

    def ramp(self, x, top, pad):
        """Launch ramp of the drones, sticking out toward the front: two metal rails and cream chevrons, that start from a round landing pad centered at y = `pad`."""
        bottom = pad + 34
        s = self.casing([(x - 26, top + 26), (x - 12, top + 9), (x + 12, top + 9), (x + 26, top + 26), (x + 26, bottom), (x - 26, bottom)])
        s += rect(x - 17, top + 24, 34, bottom - top - 30, 4, "#4A2028", IN)
        count = int((pad - 38 - top - 24) / 19)
        for i in range(count):
            s += separate("chevron", x, top + 35.5 + i * 19, 24, 16, path("M-9 4.500L0 -4.500L9 4.500", w=4.6, stroke=CREAM if i % 2 == 0 else FAMILY["weapon"][2]), phase=round(i / count, 2))
        for d in (-26, 26):
            s += rect(x + d - 5, top + 16, 10, bottom - top - 20, 4, self.K2, IN) + rect(x + d - 2.5, top + 21, 2.6, bottom - top - 32, 1.2, self.K3, 0)
        return s + self.helipad(x, pad)

    # Machines that fill one tile, centered on x, y.

    def radiator(self, x, y):
        """Thick cooling fins in a dark bay."""
        return self.bay(x - 33, y - 29, 66, 58) + self.fins(x - 25, y - 21, 53, 42, 4)

    def turbine(self, x, y, r=32):
        """Fan that blows air, with more blades at each tier; a star on its hub in legendary. Only for a machine that ventilates: there is no air to blow elsewhere."""
        return self.fan(x, y, r, {1: 5, 2: 7, 3: 9, 4: 8}[self.tier], star(0, 0, r * .3) if self.tier == 4 else "")

    def cog(self, x, y, r=33):
        """Big gear on its axle."""
        return separate("gear", x, y, 2 * r + 4, 2 * r + 4, self.gear(0, 0, r, 12, .3) + self.hub(0, 0, r * .42))

    def pump(self, x, y, moving=True):
        """Pump for a liquid: two fat cylinders, whose pistons go up and down in turn (still without `moving`), and a collector between them, with room for a sign."""
        s = self.bay(x - 35, y - 37, 70, 74, 12) + rect(x - 8, y - 32, 16, 64, 4, self.M2, IN)
        s += "".join(rect(x - 22, y + v - 5, 44, 10, 4, self.K2, IN) for v in (-16, 20)) + self.hub(x, y, 13)
        for side, phase in ((-1, 0), (1, .5)):
            a = x + side * 21
            rod = rect(-4, -6, 8, 26, 2, self.K3, IN) + rect(-10, -13, 20, 11, 4, self.K2, IN) + rect(-6, -10.5, 8, 2.6, 1.2, self.K3, 0)
            tube = rect(-11, -21, 22, 42, 5, self.M1, OUT * .85) + rect(-8.5, -18, 13, 36, 3, self.M2, 0) + rect(-6.5, -14, 3.6, 28, 1.6, self.M3, 0) + rect(-12, -21, 24, 9, 3, self.K2, IN)
            if moving:
                s += separate("piston", a, y - 20, 24, 42, rod, phase=phase) + cover(a, y + 13, 28, 46, tube)
            else:
                s += group(rod, a, y - 20) + group(tube, a, y + 13)
        return s

    def ram(self, x, y):
        """Hydraulic ram that pushes the next missile: one thick cylinder, and a wide plate on a rod that goes forward and back."""
        s = self.bay(x - 35, y - 38, 70, 76, 12)
        plate = rect(-6, -4, 12, 30, 2, self.K3, IN) + rect(-27, -18, 54, 15, 4, self.K2, OUT * .85) + rect(-21, -14.5, 28, 3.4, 1.4, self.K3, 0)
        s += separate("ram", x, y - 14, 58, 54, plate)
        return s + cover(x, y + 17, 46, 46, rect(-19, -20, 38, 40, 6, self.M1, OUT * .85) + rect(-15, -17, 24, 34, 4, self.M2, 0) + rect(-11, -12, 5, 24, 2, self.M3, 0) + rect(-21, -21, 42, 11, 4, self.K2, IN) + rect(-15, -18, 20, 3, 1.3, self.K3, 0))

    def transformer(self, x, y):
        """High voltage transformer: two fat metal windings between two bolted yokes."""
        s = self.bay(x - 35, y - 37, 70, 74, 12) + "".join(self.coil(x + a, y, 48, 29, 4) for a in (-16, 16))
        return s + "".join(rect(x - 34, y + v - 7, 68, 14, 4, self.K2, OUT * .85) + rect(x - 27, y + v - 4, 32, 3, 1.4, self.K3, 0) + self.bolts([(x - 27, y + v + 1), (x + 27, y + v + 1)], 3) for v in (-29, 29))

    def tank(self, x, y, r=36):
        """Round fuel tank under pressure, held by two crossed metal straps. Its middle is free for a sign."""
        s = circle(x, y, r + 3, self.K2, OUT) + circle(x, y, r - 1, self.M1, IN) + circle(x, y - 1, r * .86, self.M2, 0)
        s += "".join(group(rect(-5, -r - 1, 10, 2 * r + 2, 2, self.K2, IN) + rect(-2.4, -r + 2, 2.6, 2 * r - 4, 1.2, self.K3, 0), x, y, a) for a in (45, 135))
        return s + path(f"M{n(x-r*.6)} {n(y-r*.14)}A{n(r*.62)} {n(r*.62)} 0 0 1 {n(x-r*.14)} {n(y-r*.6)}", w=4, stroke=self.M4) + self.bolts(around(x, y, r - 1, 4, 45), 3.6)

    def flasks(self, x, y):
        """Two lying fuel flasks, tied by a wide metal strap with room for a sign."""
        s = "".join(rect(x + a - 6, y - 42, 12, 12, 3, self.K2, IN) + rect(x + a - 17, y - 34, 34, 74, 16, self.M1, OUT * .85) + rect(x + a - 13, y - 30, 22, 66, 11, self.M2, 0) + rect(x + a - 9, y - 22, 5, 50, 2.5, self.M4, 0) for a in (-19, 19))
        return s + rect(x - 40, y - 8, 80, 20, 5, self.K2, OUT * .85) + rect(x - 34, y - 4, 40, 3.4, 1.4, self.K3, 0)

    def spring(self, x, y, length, w):
        """Recoil spring between two armored blocks."""
        s = self.coil(x, y, length - 26, w, max(3, round(length / 17)))
        return s + "".join(self.block(x - w / 2 - 7, y + d * (length / 2 - 9) - 11, w + 14, 22, 7, False) for d in (-1, 1))

    def dish(self, x, y, r):
        """Radar dish: ribs, rings, a violet receiver on three struts. Legendary: orbits around a captured star."""
        light, last = FAMILY["nerve"][2], self.tier == 4
        rib = self.M3 if last else self.M1
        s = circle(x, y, r, self.M2, OUT) + circle(x, y, r * .87, self.M2 if last else self.M3, IN)
        s += "".join(group(path(f"M0 {n(-r*.2)}V{n(-r*.94)}", w=1.8, stroke=rib), x, y, a) for a in range(0, 360, 30 if r > 50 else 45))
        s += circle(x, y, r * .62, "none", 2, rib) + circle(x, y, r * .94, "none", 2.8, self.K2 if last else self.M4)
        if self.tier == 3:
            s += circle(x, y, r * .52, "none", r * .085 + 2.4) + circle(x, y, r * .52, "none", r * .06, self.K2)
        turning = ""
        if last:
            for a, side in ((28, 1), (-38, -1)):
                ring = f'cx="0" cy="0" rx="{n(r*.83)}" ry="{n(r*.32)}" fill="none"'
                turning += group(f'<ellipse {ring} stroke="{INK}" stroke-width="{n(r*.04+4)}"/><ellipse {ring} stroke="{self.K2}" stroke-width="{n(r*.03+1.6)}"/>' + circle(side * r * .83, 0, r * .06 + 3, light, IN), 0, 0, a)
        else:
            turning += "".join(group(path(f"M0 0V{n(-r*.88)}", w=r * .05 + 4) + path(f"M0 0V{n(-r*.88)}", w=r * .04 + 1.4, stroke=self.K2) + self.bolt(0, -r * .88, r * .03 + 2), 0, 0, a) for a in (60, 180, 300))
        q = r * .15 + 3 + self.tier * .6
        return s + separate("orbit", x, y, 2 * r + 4, 2 * r + 4, turning) + cover(x, y, 2 * q + 24, 2 * q + 24, self.bottled_star(0, 0, q, "nerve", 4))

    def reels(self, x, y):
        """Two tape reels and the tape between them."""
        d = f"M{x-17} {y-30}L{x+17} {y-12}M{x-17} {y+12}L{x+17} {y+30}"
        return path(d, w=4.4) + path(d, w=2, stroke=LEATHER if self.tier < 4 else FAMILY["nerve"][2]) + self.reel(x - 14, y - 14, 20) + self.reel(x + 14, y + 14, 20)

    def switchboard(self, x, y):
        """Telephone switchboard with plugged cables. Legendary: a constellation."""
        _, base, light = FAMILY["nerve"]
        s = rect(x - 33, y - 31, 66, 62, 5, self.M0, IN)
        if self.tier == 4:
            pts = [(x + a, y + b) for a, b in ((-24, 20), (-14, -4), (-22, -20), (2, -22), (20, -12), (10, 8), (24, 22))]
            return s + path("M" + "L".join(f"{n(a)} {n(b)}" for a, b in pts), w=2, stroke=light) + "".join(star(a, b, 8) for a, b in pts)
        s += "".join(circle(x - 24 + c * 12, y - 22 + q * 11, 3, self.K2, 1) for q in range(5) for c in range(5))
        for i, (a, b, c, d) in enumerate(((-24, -22, 0, 0), (24, -22, 12, 22), (-12, 22, 12, -11))[:self.tier]):
            s += cable(f"M{x+a} {y+b}Q{x+(a+c)/2} {y+max(b,d)+18} {x+c} {y+d}", (RED, base, YELLOW)[i], 3.2)
        return s

    def typewriter(self, x, y):
        """Three rows of round keys under a strip of printed paper."""
        s = rect(x - 24, y - 37, 48, 30, 2, CREAM, IN) + path(f"M{x-17} {y-29}H{x+17}M{x-17} {y-22}H{x+8}M{x-17} {y-15}H{x+13}", w=1.7, stroke=INK if self.tier < 4 else FAMILY["nerve"][1])
        return s + rect(x - 32, y - 11, 64, 8, 4, self.K2, IN) + self.keys(x - 28, y + 5, 5, 3, 14)

    def paper_map(self, x, y, turn=0):
        return group(rect(-27, -30, 54, 60, 2, CREAM, IN) + path("M-17 18Q-8 -6 2 2T14 -16", w=2.4, stroke=RED, extra='stroke-dasharray="5 4"') + circle(-17, 18, 3.4, RED, 1.2)
                     + path("M10 -22L18 -14M18 -22L10 -14", w=2.4, stroke=RED) + circle(-13, -16, 5, "none", 1.3) + circle(13, 17, 3.6, "none", 1.3), x, y, turn)

    def dials(self, x, y):
        """Two gauges and two red levers."""
        s = self.gauge(x - 18, y - 15, 13, -40) + self.gauge(x + 18, y - 15, 13, 50)
        return s + "".join(rect(x + a - 5, y + 8, 10, 24, 3, self.M0, IN) + circle(x + a, y + 12 + b, 6.5, RED, IN) for a, b in ((-16, 0), (0, 13), (16, 3)))

    # Guns.

    def screw(self, x, top, bottom, a, b, turns, shift=0):
        """Thick slanted winding, narrower toward the top, like a corkscrew. `shift` (0 to 1) moves it up by a part of a turn."""
        step, s = (bottom - top) / turns, ""
        for i in range(turns + (shift > 0)):
            i -= shift
            w, y = (a + (b - a) * (i + .5) / turns - step) / 2, top + (i + .5) * step
            d = f"M{n(x-w)} {n(y+step*.22)}L{n(x+w)} {n(y-step*.22)}"
            s += path(d, w=step + 2.4) + path(d, w=step - 1, stroke=self.C2) + path(f"M{n(x-w*.7)} {n(y-step*.02)}L{n(x+w*.1)} {n(y-step*.2)}", w=max(1.4, step * .2), stroke=self.C3)
        return s

    def tesla(self, x, top, bottom, b, turns):
        """Ion gun pointing up: a corkscrew coil that gets narrower, and a sharp cyan crystal between two metal prongs."""
        dark, base, light = FAMILY["shield"]
        a = b * .4
        s = self.taper(x, top + 24, bottom, a * .7, b * .72)
        # The winding climbs when the gun fires. Six drawings, cut at both ends.
        start, long = top + 38, bottom - top - 34
        s += separate("coil", x, start + long / 2, b + 8, long, frames=[self.screw(0, 2 - long / 2, long / 2 - 4, a, b, turns, i / 6) for i in range(6)])
        s += path(f"M{x} {top}L{x+8} {top+28}H{x-8}Z", base, OUT * .85) + path(f"M{x-1} {top+8}V{top+25}H{x-5}Z", light, 0, "none")
        s += rect(x - a / 2 - 5, top + 27, a + 10, 11, 4, self.K2, IN) + rect(x - a / 2, top + 29.5, a * .5, 2.6, 1, self.K3, 0)
        for side in (-1, 1):
            d = f"M{x+side*(a/2+1)} {top+30}L{x+side*(a/2+4)} {top+19}L{x+side*9} {top+9}"
            s += path(d, w=8) + path(d, w=4.6, stroke=self.K2)
        s += separate("spark", x, top + 13, 70, 26, "".join(zigzag([(v * 14, 1), (v * 22, -6), (v * 21, 6), (v * 30, 2)], light, 1.6 + self.tier * .5) for v in (-1, 1)))
        return s

    def gun(self, x, top, bottom, w, bands):
        """Laser gun pointing up: ruby tip, metal barrel, then a thick painted jacket with metal bands."""
        dark, base, light = FAMILY["weapon"]
        tip, mid = top + w * .55, top + (bottom - top) * .4
        s = path(f"M{x} {top}L{n(x+w*.2)} {n(tip+3)}H{n(x-w*.2)}Z", base, OUT * .85) + path(f"M{x-1} {n(top+7)}V{n(tip)}H{n(x-w*.12)}Z", light, 0, "none")
        s += gleam(x, top, tip + 3, w * .2, tip)
        s += rect(x - w * .25, tip, w * .5, mid - tip + 8, 3, self.K2, OUT) + rect(x - w * .14, tip + 5, w * .1, mid - tip, 1.5, self.K3, 0)
        s += "".join(path(f"M{n(x-w*.25)} {n(y)}H{n(x+w*.25)}", w=IN) for y in (tip + 17, tip + 23, tip + 29))
        s += rect(x - w * .34, tip, w * .68, 11, 4, self.K2, IN * 1.2) + rect(x - w * .24, tip + 3, w * .3, 2.6, 1, self.K3, 0)
        jacket = lambda q, y: polygon([(x - w * .32 * q, mid + y), (x + w * .32 * q, mid + y), (x + w * .5 * q, mid + w * .34), (x + w * .5 * q, bottom - y), (x - w * .5 * q, bottom - y), (x - w * .5 * q, mid + w * .34)])
        s += path(jacket(1, 0), self.M1, OUT) + path(jacket(.76, 4), self.M2, 0, "none") + path(f"M{n(x-w*.33)} {n(mid+w*.42)}V{n(bottom-8)}", w=w * .08, stroke=self.M4 if self.tier < 4 else self.M3)
        room = bottom - mid - w * .4 - 12
        for i in range(bands):
            y = mid + w * .4 + room * (i + .5) / bands
            s += rect(x - w * .53, y - 5, w * 1.06, 10, 3.5, self.K2, IN) + rect(x - w * .4, y - 2.6, w * .45, 2.8, 1.3, self.K3, 0)
        return s + rect(x - w * .56, bottom - 12, w * 1.12, 13, 4, self.K2, IN) + rect(x - w * .44, bottom - 9, w * .5, 3, 1.4, self.K3, 0)

    def blades(self, x, top, bottom, w, foot):
        """Legendary laser: two open blades that close to a point around one long solid ruby. `foot`: where the ruby goes under the breech."""
        dark, base, light = FAMILY["weapon"]
        h = bottom - top
        s = path(polygon([(x, top + 6), (x + w * .28, bottom), (x - w * .28, bottom)]), dark, IN)
        s += path(polygon([(x, top + 6), (x, bottom), (x - w * .28, bottom)]), light, 0, "none") + path(polygon([(x, top + h * .16), (x + w * .1, bottom), (x - w * .1, bottom)]), base, IN)
        s += gleam(x, top + 6, bottom, w * .28, foot, 8)
        for side in (-1, 1):
            at = lambda pts: polygon([(x + side * w * a, top + h * b) for a, b in pts])
            s += path(at([(.01, 0), (.34, .3), (.5, 1), (.27, 1), (.17, .38)]), self.M2, OUT) + path(at([(.3, .3), (.34, .3), (.5, 1), (.42, 1)]), self.K2, IN)
            s += self.constellation([(x + side * w * a, top + h * b) for a, b in ((.25, .42), (.3, .6), (.34, .8))], 5)
        return s

    def fan(self, x, y, r, blades=7, cap=""):
        """Turbine seen from above. The blades are a separate part that turns, with `cap` on their hub."""
        s = circle(x, y, r, self.K2, OUT) + circle(x, y, r * .82, "#1C1218", IN)
        blade = path(f"M0 0Q{n(-r*.42)} {n(-r*.36)} {n(-r*.2)} {n(-r*.76)}Q{n(r*.12)} {n(-r*.82)} {n(r*.26)} {n(-r*.7)}Q0 {n(-r*.4)} 0 0Z", self.K3 if self.tier < 4 else self.trim[1], IN)
        return s + separate("fan", x, y, r * 1.66, r * 1.66, "".join(group(blade, 0, 0, 360 * i / blades) for i in range(blades)) + self.dome(0, 0, r * .26, self.trim) + cap)

    def launcher(self, x, top, bottom, w, bands, sleeve):
        """Big launch tube lying flat, pointing up. Seen from above, a cylinder is a plain rectangle: no mouth, no hole, only a flat metal collar at the front.
        `sleeve`: y of the thick recoil sleeve around its foot, a separate part that jumps back at each shot."""
        a, start = w / 2, top + 24
        s = rect(x - a, top + 4, w, bottom - top - 4, 4, self.M1, OUT) + rect(x - a + 4, top + 8, w * .72, bottom - top - 14, 3, self.M2, 0)
        s += rect(x - w * .33, top + 10, w * .13, bottom - top - 18, 3, self.M4 if self.tier < 4 else self.M3, 0)
        s += rect(x - a - 5, top, w + 10, 20, 4, self.K2, OUT * .85) + rect(x - a + 2, top + 4, w * .55, 4, 1.8, self.K3, 0) + self.hazard(x - a + 1, start, w - 2, 11)
        start += 18
        for i in range(bands):
            y = start + (sleeve - 14 - start) * (i + .3) / bands
            s += rect(x - a - 4, y, w + 8, 13, 4, self.K2, IN) + rect(x - a + 3, y + 3, w * .5, 3, 1.4, self.K3, 0)
        ring = rect(-a - 7, -10, w + 14, 20, 5, self.K2, OUT * .85) + rect(-a, -6, w * .55, 4, 1.8, self.K3, 0) + path(f"M{n(-a-5)} 4H{n(a+5)}", w=IN)
        return s + separate("recoil", x, sleeve, w + 20, 26, ring)

    def exhaust(self, x, y, neck, mouth, h, flame, kind="bell"):
        """Massive metal nozzle pointing down. `bell`: round, wider at the mouth. `flat`: square, made of three steering flaps with pointed ends. `spike`: a short collar
        around a long metal point. Its flame, `flame` px long and ending in a point, is a separate part."""
        colors = ("#FF5A1F", "#FFC23A", "#FFF7D6") if self.tier < 4 else ("#1C86E0", "#5FE0FF", "#FFFFFF")
        d1, d2, d3 = self.raw
        out, m, p, point = y + h, mouth / 2, neck / 2, ""
        if kind == "spike":
            # The flame starts at the collar, around the point.
            out, flame = y + h * .5, flame + h * .5
            q, long = m * .52, h * .62
            point = path(polygon([(-q, 0), (q, 0), (0, long)]), d2, OUT) + path(polygon([(q * .25, 2), (q * .8, 2), (0, long - 5)]), d1, 0, "none") + path(f"M{n(-q*.5)} 4L{n(-q*.1)} {n(long*.7)}", w=3, stroke=d3)
        top = 3 - flame / 2
        fire = ""
        for q, color, tip in ((.86, colors[0], 1), (.58, colors[1], .8), (.3, colors[2], .56)):
            e = (flame - 7) * tip
            fire += path(f"M{n(-m*q)} {n(top)}C{n(-m*q*1.1)} {n(top+e*.45)} {n(-m*q*.4)} {n(top+e*.6)} 0 {n(top+e)}C{n(m*q*.4)} {n(top+e*.6)} {n(m*q*1.1)} {n(top+e*.45)} {n(m*q)} {n(top)}Z", color, OUT if q > .8 else 0, INK if q > .8 else "none")
        fire = separate("flame", x, out + 6 + flame / 2, mouth + 10, flame, fire + (group(point, 0, -flame / 2) if point else ""))
        if kind == "flat":
            s = fire + rect(x - p - 4, y, neck + 8, h * .5, 3, d2, OUT) + rect(x + p * .45, y + 3, p * .5, h * .5 - 6, 1, d1, 0) + self.hazard(x - p, y + h * .3, neck, 9)
            w, t, b = (mouth + 4) / 3, y + h * .46, out - 9
            left = x - w * 1.5
            s += path(polygon([(left, t), (left + 3 * w, t), (left + 3 * w, b)] + [(left + v * w, b + (14 if v % 1 else 0)) for v in (2.5, 2, 1.5, 1, .5, 0)]), d2, OUT)
            for i in range(3):
                a = left + i * w
                s += rect(a + w * .62, t + 4, w * .24, b - t - 5, 1, d1, 0) + rect(a + 4, t + 5, 3, b - t - 6, 1.4, d3, 0) + (path(f"M{n(a)} {n(t)}V{n(b)}", w=IN * 1.2) if i else "")
            return s + rect(x - m - 2, y + h * .44, mouth + 4, 10, 3.5, d2, IN * 1.2) + rect(x - m + 4, y + h * .44 + 3, mouth * .5, 2.6, 1.2, d3, 0)
        s = fire + (group(point, x, out + 6) if point else "")
        s += path(polygon([(x - p, y), (x + p, y), (x + m, out), (x - m, out)]), d2, OUT) + path(polygon([(x + p * .4, y + 3), (x + p * .85, y + 3), (x + m * .85, out - 3), (x + m * .4, out - 3)]), d1, 0, "none")
        s += path(f"M{n(x-p*.6)} {n(y+5)}L{n(x-m*.6)} {n(out-5)}", w=max(3, mouth * .07), stroke=d3)
        for t in () if point else (.22, .52):
            q = p + (m - p) * t + 4
            s += rect(x - q, y + h * t, 2 * q, max(7, h * .1), 3, d2, IN * 1.2) + rect(x - q * .75, y + h * t + 2.4, q * .8, 2.4, 1, d3, 0)
        return s + rect(x - m - 4, out - 7, mouth + 8, 13, 5, d2, OUT * .85) + rect(x - m + 2, out - 4, mouth * .5, 3, 1.4, d3, 0)

    # Life support.

    def bed(self, x, y, w, h):
        """Hospital bed seen from above, pillow at the top, centered on x, y."""
        dark, base, light = self.paint("life")
        a, t = w / 2, y - h / 2
        s = rect(x - a, t, w, h, 9, self.K2, OUT) + rect(x - a + 3.5, t + 3, w - 7, 3, 1.5, self.K3, 0) + rect(x - a + 6, t + 9, w - 12, h - 17, 6, CREAM, IN)
        s += rect(x - a + 11, t + 13, w - 22, h * .17, 6, "#FFFFFF", IN)
        s += rect(x - a + 6, t + h * .46, w - 12, h * .54 - 8, 6, base, IN) + rect(x - a + 6, t + h * .46, w - 12, 8, 3, light, IN)
        s += cross(x, t + h * .74, w * .17) if self.tier < 4 else big_star(x, t + h * .74, w * .26)
        return s

    def monitor(self, x, y, w, h, beats=2):
        """Screen with the line of a heartbeat, from its top left corner."""
        light = FAMILY["life"][2] if self.tier < 4 else "#FFFFFF"
        s, step = rect(x, y, w, h, 7, self.K2, OUT * .8) + rect(x + 5, y + 5, w - 10, h - 10, 4, "#2A1024", IN), (w - 20) / beats
        pts = []
        for i in range(-1, beats + 2):
            at = 10 - w / 2 + i * step
            pts += [(at, 0), (at + step * .3, 0), (at + step * .42, -h * .27), (at + step * .58, h * .25), (at + step * .7, 0)]
        line = path("M" + "L".join(f"{n(a)} {n(b)}" for a, b in pts), w=2.8, stroke=light)
        # The line runs to the left, by one beat.
        return s + separate("trace", x + w / 2, y + h / 2, w - 14, h - 14, frames=[group(line, -step * i / 12) for i in range(12)])

    def serum(self, x, y):
        """Dark bay with two bottles of glowing serum. Legendary: two glasses of starlight."""
        s = self.bay(x - 34, y - 32, 68, 64)
        if self.tier == 4:
            return s + "".join(self.bottled_star(x + d, y, 11, "life", 3) for d in (-15, 15))
        return s + "".join(self.cell(x + d, y - 1, 26, 54, "life", full=True) for d in (-14, 14))

    # Fire fighting.

    def bottles(self, x, y, h):
        """Two red pressure bottles side by side in a dark bay, with metal necks and a cream label. h is the height of the bay."""
        s, m = self.bay(x - 34, y - h / 2, 68, h), h / 2
        dark, red, light = self.paint("weapon")
        for d in (-14, 14):
            s += rect(x + d - 4, y - m + 6, 8, 12, 2, self.K2, IN) + rect(x + d - 9, y - m + 8, 18, 5, 2, self.K3, IN)
            s += rect(x + d - 11.5, y - m + 16, 23, h - 23, 10, dark, OUT * .8) + rect(x + d - 9, y - m + 18, 15, h - 28, 7, red, 0) + rect(x + d - 6, y - m + 24, 3.4, h - 42, 1.7, light, 0)
            s += rect(x + d - 11.5, y - 4, 23, 13, 0, CREAM, IN) + (star(x + d, y + 2.5, 7, INK) if self.tier == 4 else path(f"M{x+d-6} {y+2.5}H{x+d+6}", w=2.4, stroke=RED))
        return s

    def hose(self, x, y, r=36):
        """Fire hose rolled on a metal reel, with its nozzle."""
        s = circle(x, y, r, self.K2, OUT) + "".join(circle(x, y, r * k, "none", r * .17 + 2.4) + circle(x, y, r * k, "none", r * .17, c) for k, c in ((.8, CREAM), (.6, "#E8CFA0"), (.4, CREAM)))
        nozzle = rect(-6, -r - 1, 12, 21, 3, self.K2, IN) + rect(-3, -r + 3, 2.6, 13, 1, self.K3, 0)
        return s + separate("reel", x, y, 2 * r + 6, 2 * r + 6, nozzle + self.hub(0, 0, r * .32), 45)

    def sprinkler(self, x, y, r=36):
        """Water turret: metal arms with nozzles around a cap, and blue drops of water."""
        water, light = FAMILY["shield"][1:]
        s = circle(x, y, r + 4, self.M1, OUT) + circle(x, y, r - 1, "#17415C", IN)
        s += "".join(group(path("M0 -8C-7 2 -5 7 0 7S7 2 0 -8Z", water if self.tier < 4 else "#FFFFFF", IN), a, b, t) for a, b, t in around(x, y, r * .72, 6, 30))
        arms = "".join(group(path(f"M0 0V{n(-r*.8)}", w=10) + path(f"M0 0V{n(-r*.8)}", w=6, stroke=self.K2) + rect(-6, -r * .92, 12, 9, 3, self.K3, IN), 0, 0, t) for t in range(0, 360, 60))
        return s + separate("arms", x, y, 2 * r + 2, 2 * r + 2, arms + self.hub(0, 0, r * .4, water))

    def plants(self, x, y, spots):
        """Plants of a greenhouse seen from above, around x, y. `spots`: (x, y, radius) of each plant. In bloom from tier 3."""
        dark, base, light = ("#256B3A", "#4DB356", "#A6E37A") if self.tier < 4 else ("#6A6490", "#BDB4E6", "#FFFFFF")
        leaf = lambda r, color: path(f"M0 0C{n(-r*.42)} {n(-r*.3)} {n(-r*.34)} {n(-r*.8)} 0 {n(-r)}C{n(r*.34)} {n(-r*.8)} {n(r*.42)} {n(-r*.3)} 0 0Z", color, IN) + path(f"M0 {n(-r*.2)}V{n(-r*.72)}", w=1.2)
        s = ""
        for i, (a, b, r) in enumerate(spots):
            plant = "".join(group(leaf(r, dark if j % 2 else base), 0, 0, j * 60) for j in range(6)) + "".join(group(leaf(r * .66, light), 0, 0, j * 90 + 20) for j in range(4))
            if self.tier > 2:
                plant += big_star(0, 0, r * .5) if self.tier == 4 else circle(0, 0, r * .2, FAMILY["life"][1], IN) + circle(0, 0, r * .07, "#FFFFFF", 0)
            # Each one sways in its own time.
            s += separate("plant", a, b, 2 * r + 4, 2 * r + 4, plant, i * 25, phase=round((i * .37 + (x + y) / 500) % 1, 2))
        return group(s, x, y)
