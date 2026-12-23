"""A shield projector seen from above, massive. A heavy blue casing with a metal edge. On one tile, a blue octagonal block with a metal edge around a
dark glass dome. On each other tile, a curved emitter: a wide arc of dark glass in a metal frame, facing outward, like a small piece of shield, with a solid metal cap behind it. The first one carries the round shield sign instead: a cyan shield on dark blue. It has one charge per tier, and gains one tile per tier.
Separate parts: the cyan light of each emitter, one charge each, and of the dome, which is on as soon as there is one charge.
Painted blue, with trims, bolts and coils in the metal of the tier.
T1: One emitter, a repair plate.
T2: Two emitters.
T3: Three emitters.
T4: Four emitters, a captured star in the dome, a star inlaid behind the other emitters."""
from kit.shapes import *

# G: dome, E: emitter
SHAPES = {
    "v1":  ("E/G", "EGE",   ".E./EGE",  ".E./EGE/.E."),
    "v4":  ("G/E", "E/G/E", "GE/E./E.", "GEE/E../E.."),
    "v7":  ("GE",  "GE/E.", "EGE/.E.",  "E../EGE/.E."),
    "v10": ("EG",  "E./GE", "EE./.GE",  "EE./.GE/.E."),
}


def draw(tier, shape):
    k = Kit(tier, "shield")
    _, base, light = FAMILY["shield"]
    x, y = middle(shape, "G")
    s, arc, at = k.chassis(shape), "M-32 -11Q0 -57 32 -11", spots(shape, "GE")
    mx, my = (sum(v) / len(at) for v in zip(*at))
    for i, (a, b) in enumerate(spots(shape, "E")):
        # Outward: a free side, if possible opposite to a neighbor, and away from the middle.
        sides = [(dx, dy) for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)) if (a + 128 * dx, b + 128 * dy) not in at]
        dx, dy = max(sides, key=lambda v: ((a - 128 * v[0], b - 128 * v[1]) in at, v[0] * (a - mx) + v[1] * (b - my)))
        turn = {(0, -1): 0, (1, 0): 90, (0, 1): 180, (-1, 0): 270}[dx, dy]
        s += group(path(arc, w=25) + path(arc, w=19, stroke=k.K2) + path(arc, w=11, stroke=empty("shield")), a, b, turn)
        glow = path(arc, w=11, stroke=base) + path(arc, w=4.5, stroke="#FFFFFF" if tier == 4 else light)
        s += separate("emitter", a + dx * 21, b + dy * 21, 80, 52, group(glow, 0, 21), turn)
        p = a - dx * 23, b - dy * 23
        s += k.sign("shield", *p, 21) if i == 0 else star(*p, 14) if tier == 4 else k.hub(*p, 14)
    s += k.block(x - 47, y - 47, 94, 94, 24) + k.bottled_star(x, y, 27 + tier, "shield", 6, "dome")
    return s + (k.patch(x + 30, y + 32, 26, 16, -45) if tier == 1 else "")
