"""A heavy shield dome seen from above. A blue casing with a thick metal edge; in it, a dark
glass dome is held by strong metal claws, like a jewel. The energy converter, a large blue drum with metal ribs, feeds it. Small round dark glasses around the dome show the charges. It has one charge per tier, and gains one tile per tier. 
Separate parts: the cyan light of each small glass, and of the dome, which is on as soon as there is one charge.
Painted blue, with edges, claws, ribs and coils in the metal of the tier.
T1: A small dome, a converter with one small glass, a repair plate.
T2: A small dome, a converter two tiles long with two small glasses.
T3: A huge dome on four tiles with eight claws, three small glasses in the corners, a gauge.
T4: The huge dome, four small glasses and a converter; all the lights are captured stars."""
from kit.shapes import *

# G: dome, K: converter
SHAPE = {
    1: ["G", "K"],
    2: ["G.", "KK"],
    3: ["GG", "GG"],
    4: ["GG", "GG", "K."],
}


def draw(tier):
    k, shape = Kit(tier, "shield"), SHAPE[tier]
    x, y = middle(shape, "G")
    s = k.chassis(shape) + "".join(k.drum(a, b, 62, h, 3 if h > 80 else 2, turn) for a, b, h, turn in runs(shape, "K"))
    r, claws = (62, (8, .62, 22.5)) if tier > 2 else (29, (6, .62, 0))
    s += circle(x, y, r + 14, k.M1, OUT) + circle(x, y, r + 10, "none", 2, k.M3)
    s += k.bottled_star(x, y, r, "shield", 7, "dome", k.claws(0, 0, r + 2, *claws) if r > 40 else "") + (k.claws(x, y, r + 2, *claws) if r > 40 else "")
    for a, b in {1: [(48, 176)], 2: [(72, 176), (152, 176)], 3: [(32, 32), (192, 32), (32, 192)], 4: [(32, 32), (192, 32), (32, 192), (192, 192)]}[tier]:
        s += k.bottled_star(a, b, 13, "shield", 5, "charge")
    if tier == 4:
        s += k.constellation([(34, 292), (56, 302), (38, 318)], 7)
    return s + (k.patch(76, 206, 28, 18, -30) if tier == 1 else k.gauge(192, 192, 16, 40) if tier == 3 else "")
