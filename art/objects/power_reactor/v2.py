"""A fusion reactor seen from above. A heavy green casing with a thick metal edge; on four of its tiles, a thick metal
ring, open on top, with thick magnet coils wrapped around it at regular intervals. In the center, a solenoid seen from above, joined to the ring by pipes. Next to it, the injector: a
large green drum with metal ribs and the round radioactivity sign, black on yellow. It has two states only, off and on, and gains one tile per tier. Separate light, when it is on: green plasma turns in the ring and the center shines.
Painted green, with edges, ribs, ring, bolts and coils in the metal of the tier.
Separate parts: the green light, and the pistons of the pump, which slide when it is on.
T1: The ring alone with six magnets, the sign in a corner, a repair plate.
T2: Eight magnets, a short injector.
T3: Ten magnets, a longer injector.
T4: Eight starlight magnets, a star in each piece of plasma, a large glass in the center for a captured star, a cooling pump more, two fat cylinders with pistons."""
from kit.shapes import *

# R: ring, I: injector, T: pump
SHAPES = {
    "v2":  ("RR/RR", "RR/RR/I.", "RR/RR/II",    "RR./RRT/II."),
    "v5":  ("RR/RR", ".I/RR/RR", ".II/RR./RR.", "TII/RR./RR."),
    "v8":  ("RR/RR", "RRI/RR.",  "..I/RRI/RR.", "T.I/RRI/RR."),
}


def draw(tier, shape):
    k = Kit(tier, "power")
    dark, base, light = FAMILY["power"]
    (c, d), r = middle(shape, "R"), 68
    s = k.chassis(shape) + "".join(k.pump(x, y) for x, y in spots(shape, "T"))
    s += "".join(k.drum(x, y, 62, h, 3 if h > 80 else 2, turn) for x, y, h, turn in runs(shape, "I"))
    x, y = runs(shape, "I")[0][:2] if tier > 1 else (0, 0)
    s += k.sign("radioactivity", x, y, 25) if tier > 1 else ""
    s += circle(c, d, 95, k.M1, IN) + circle(c, d, 50, "#1C1218", IN)
    s += "".join(k.pipe(f"M{c} {d}L{n(x)} {n(y)}", 11, k.trim) for x, y, _ in around(c, d, r - 14, 4))
    s += circle(c, d, r, "none", 45) + circle(c, d, r, "none", 38.5, k.K2) + circle(c, d, r + 14, "none", 3, k.K3)
    s += circle(c, d, r, "none", 27) + circle(c, d, r, "none", 23.5, empty("power")) + circle(c, d, r + 4, "none", 2, dark)
    # Plasma, one piece between two magnets.
    count = {1: 6, 2: 8, 3: 10, 4: 8}[tier]
    half = 180 / count - 8.5
    at = lambda q, a: f"{n(q*sin(a*pi/180))} {n(r-q*cos(a*pi/180))}"
    arc = lambda q: f"M{at(q, -half)}A{n(q)} {n(q)} 0 0 1 {at(q, half)}"
    plasma = path(arc(r), w=17, stroke=base) + path(arc(r), w=8, stroke=light) + (big_star(0, 0, 13) if tier == 4 else "")
    for x, y, a in around(c, d, r, count, 180 / count):
        s += separate("light", x, y, 2 * r * sin(half * pi / 180) + 26, 46, plasma, a)
    for x, y, a in around(c, d, r, count):
        s += group(rect(-10, -25.5, 20, 51, 5, k.C1, OUT * .9) + "".join(rect(v, -24, 8, 48, 3, k.C2, 1.4) + path(f"M{v+2.6} -18V6", w=1.6, stroke=k.C3) for v in (-8.5, .5)), x, y, a)
    if tier == 4:
        return s + k.bottled_star(c, d, 27, "power", 4, "light")
    s += k.spiral(c, d, 32 + tier, 2 + tier, 14) + k.bottled_star(c, d, 10, "power", 3, "light")
    return s + (k.patch(188, 188, 32, 22, -45) + k.sign("radioactivity", 37, 37, 20) if tier == 1 else "")
