"""A heavy shield dome seen from above. A blue casing with a thick metal edge; in it, a dark
glass dome on a metal ring, like a jewel. Energy converters, big blue drums with metal ribs, feed it. The round shield sign, a cyan shield on dark blue, is beside the dome. Small round dark glasses on the converters, or around the dome, show the charges. It has one charge per tier, and gains one tile per tier.
On a square of four tiles, the dome is huge, held by eight strong metal claws.
Separate parts: the cyan light of each small glass, and of the dome, which is on as soon as there is one charge.
Painted blue, with edges, claws, ribs and coils in the metal of the tier.
T1: A converter with one small glass, a repair plate.
T2: Two small glasses.
T3: Three small glasses.
T4: Four small glasses; all the lights are captured stars."""
from kit.shapes import *

# G: dome, K: converter
SHAPES = {
    "v2":  ("G/K", "G./KK", "GG/GG",    "GG/GG/K."),
    "v5":  ("K/G", "KK/G.", ".KK/KG.",  "GGK/GG."),
    "v8":  ("KG",  "K./KG", "KK./.KG",  "KK./.KK/..G"),
    "v11": ("K/G", "K/K/G", "K./K./KG", "KK./.K./.KG"),
}


def draw(tier, shape):
    k = Kit(tier, "shield")
    x, y = middle(shape, "G")
    huge = len(spots(shape, "G")) == 4
    s = k.chassis(shape) + "".join(k.drum(a, b, 62, h, 3 if h > 80 else 2, turn) for a, b, h, turn in runs(shape, "K"))
    r, claws = 62 if huge else 29, (8, .62, 22.5)
    s += circle(x, y, r + 14, k.M1, OUT) + circle(x, y, r + 10, "none", 2, k.M3)
    s += k.bottled_star(x, y, r, "shield", 7, "dome", k.claws(0, 0, r + 2, *claws) if huge else "") + (k.claws(x, y, r + 2, *claws) if huge else "")
    corners = [(x - 80, y - 80), (x + 80, y - 80), (x - 80, y + 80), (x + 80, y + 80)]
    for a, b in corners[:tier] if huge else spots(shape, "K"):
        s += k.bottled_star(a, b, 13, "shield", 5, "charge")
    s += k.sign("shield", *(between(shape, "G", "K") if not huge else spots(shape, "K")[0] if tier == 4 else (x + 78, y + 78)), 22 if huge else 21)
    return s + (k.repair(shape) if tier == 1 else "")
