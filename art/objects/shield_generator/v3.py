"""A wall of shield cells seen from above, like a piece of honeycomb. One heavy blue casing with a metal edge carries one big hexagon per tile: a thick
blue frame with a metal edge around dark glass. One tile holds a round glass, the heart of the machine; beside it, the round shield sign, a cyan shield on dark blue. It has one charge per tier, and gains one tile per tier. 
Separate parts: the cyan light of each hexagon, one charge each, and of the round heart, which is on as soon as there is one charge.
Painted blue, with trims, bolts and coils in the metal of the tier.
T1: The heart and one hexagon, a repair plate.
T2: Two hexagons.
T3: Three hexagons, with a second hexagon in their light.
T4: Four hexagons; the lights are captured stars."""
from kit.shapes import *

# G: heart, H: hexagon
SHAPES = {
    "v3":  ("HG", "HG/H.", "HGH/H..", "HGH/H.H"),
    "v6":  ("GH", "HGH",   "HGH/.H.", "HGH/.H./.H."),
    "v9":  ("HG", "HHG",   "HHG/..H", "H../HHG/..H"),
}


def draw(tier, shape):
    k = Kit(tier, "shield")
    dark, base, light = FAMILY["shield"]
    s = k.chassis(shape)
    hexagon = lambda x, y, r: polygon([p[:2] for p in around(x, y, r, 6, 30)])
    for x, y in spots(shape, "H"):
        s += path(hexagon(x, y, 47), k.K2, OUT) + path(hexagon(x, y, 41), k.M2, IN) + path(hexagon(x, y, 34), empty("shield"), IN * 1.3)
        glow = path(hexagon(0, 0, 32), base, 0, "none") + path(hexagon(0, 0, 21), light, 0, "none") + (path(hexagon(0, 0, 26), "none", 2.4, "#FFFFFF") if tier == 3 else "")
        glow += big_star(0, 0, 25) if tier == 4 else star(0, 0, 11 + tier * 2)
        light_part = separate("charge", x, y, 66, 66, glow + path("M-24 -4L-14 -22H-2", w=4, stroke="#FFFFFF", extra='opacity=".85"'))
        s += path(hexagon(x, y, 21), "none", 1.6, dark) + path(f"M{x-24} {y-4}L{x-14} {y-22}H{x-2}", w=4, stroke="#FFFFFF", extra='opacity=".5"') + light_part
    x, y = middle(shape, "G")
    s += k.ring(x, y, 40, 12, 2.6) + k.bottled_star(x, y, 22 + tier, "shield", 4, "dome")
    s += k.sign("shield", *between(shape, "H", "G"), 21)
    return s + (k.patch(x + 34, y + 34, 24, 15, -40) if tier == 1 else "")
