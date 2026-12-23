"""A shield projector seen from above, massive. In the center, a blue octagonal block with a metal edge around a
dark glass dome. Thick blue arms with a metal edge each end in a curved emitter: a wide arc of dark glass in a metal frame, facing outward, like a small piece of shield. The first arm carries the round shield sign: a cyan shield on dark blue. It has one charge per tier, and gains one tile per tier. 
Separate parts: the cyan light of each emitter, one charge each, and of the dome, which is on as soon as there is one charge.
Painted blue, with trims, bolts and coils in the metal of the tier.
T1: One emitter in front, a repair plate.
T2: Two emitters, on the left and on the right.
T3: Three emitters.
T4: Four emitters in a cross, a captured star in the dome, a star inlaid on the other arms."""
from kit.shapes import *

# G: dome, E: emitter
SHAPE = {
    1: ["E", "G"],
    2: ["EGE"],
    3: [".E.", "EGE"],
    4: [".E.", "EGE", ".E."],
}


def draw(tier):
    k, shape = Kit(tier, "shield"), SHAPE[tier]
    _, base, light = FAMILY["shield"]
    x, y = middle(shape, "G")
    s, arc = "", "M-32 -138Q0 -184 32 -138"
    for a, b in spots(shape, "E"):
        turn = {(0, -1): 0, (1, 0): 90, (0, 1): 180, (-1, 0): 270}[((a > x) - (a < x), (b > y) - (b < y))]
        part = k.block(-43, -146, 86, 112, 12) + "".join(rect(d - 6, -84, 12, 40, 3, k.K2, IN) + rect(d - 3, -80, 3, 32, 1.4, k.K3, 0) for d in (-24, 24))
        part += rect(-14, -80, 28, 34, 3, k.M0, IN) + "".join(path(f"M-14 {v}H14", w=2, stroke=k.K2) for v in (-72, -63, -54)) + (star(0, -106, 14) if tier == 4 else k.hub(0, -106, 13))
        s += group(part + path(arc, w=25) + path(arc, w=19, stroke=k.K2) + path(arc, w=11, stroke=empty("shield")), x, y, turn)
        glow = path(arc, w=11, stroke=base) + path(arc, w=4.5, stroke="#FFFFFF" if tier == 4 else light)
        separate("emitter", (a - x) * 149 / 128 + x, (b - y) * 149 / 128 + y, 80, 52, group(glow, 0, 149), turn)
    a, b = spots(shape, "E")[0]
    s += k.sign("shield", x + (a - x) * 104 / 128, y + (b - y) * 104 / 128, 21)
    s += k.block(x - 47, y - 47, 94, 94, 24) + k.bottled_star(x, y, 27 + tier, "shield", 6, "dome")
    return s + (k.patch(x + 28, y + 30, 28, 18, -45) if tier == 1 else "")
