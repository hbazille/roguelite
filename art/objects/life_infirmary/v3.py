"""A healing pod seen from above. The pod is a very large lying capsule, two tiles long: a thick metal frame around a
glass tub full of translucent pink serum, with a white pillow, wide enough for one person. At its foot, the round health sign: a pink heart with a white cross. It stands on a heavy pink casing with a thick metal edge. Around it, a dark
bay with bottles of glowing pink serum, a screen with the line of a heartbeat, and a desk with two gauges and red levers. It always runs: it heals the crew on its effect tiles. Nothing fills or empties. It gains one tile per tier.

Painted pink, with edges, capsule frame, bands and caps in the metal of the tier.
Separate parts, moving as long as it is running: the line of the heartbeat, the bubbles of the pod.
T1: The pod alone, a repair plate.
T2: A bay of serum more.
T3: A screen more, a third band on the pod.
T4: A desk at the foot of the pod, stars in the serum, round glasses of starlight instead of the bottles."""
from kit.shapes import *

# P: pod, S: serum, M: screen, C: desk
SHAPES = {
    "v3":  ("P/P", "SP/.P", "SPM/.P.",  "SPM/.P./.C."),
    "v6":  ("P/P", "P./PS", "S./MP/.P", "S../MPC/.P."),
    "v9":  ("P/P", "S/P/P", "SP./.PM",  "SP./.PM/.C."),
}


def draw(tier, shape):
    k = Kit(tier, "life")
    _, base, light = FAMILY["life"]
    s = k.chassis(shape) + "".join(k.serum(x, y) for x, y in spots(shape, "S")) + "".join(k.monitor(x - 36, y - 28, 72, 56, 2) for x, y in spots(shape, "M"))
    s += "".join(k.dials(x, y) for x, y in spots(shape, "C"))
    x, y = middle(shape, "P")
    s += rect(x - 42, y - 102, 84, 204, 40, k.K2, OUT) + rect(x - 37, y - 97, 74, 194, 36, "none", 2.4).replace(INK, k.K3) + rect(x - 30, y - 90, 60, 180, 28, empty("life"), IN * 1.3)
    s += rect(x - 28, y - 46, 56, 134, 26, base, 0, 'opacity=".55"') + rect(x - 18, y - 42, 36, 4, 2, light, 0) + rect(x - 20, y - 80, 40, 26, 10, CREAM, IN)
    for a, r, phase in ((14, 5, .1), (-10, 3.4, .3), (12, 4, .55), (-12, 4.5, .85)):
        q = r * (3.8 if tier == 4 else 2) + 3
        s += separate("bubble", x + a, y + 28, q, q, star(0, 0, r * 1.9) if tier == 4 else circle(0, 0, r, "none", 1.8, light), phase=phase, distance=62)
    for t in (-52, 52) if tier < 3 else (-60, 0, 60):
        s += "".join(rect(a, y + t - 6, 14, 12, 3.5, k.K2, IN) + rect(a + 3, y + t - 3.4, 6, 2.6, 1.2, k.K3, 0) for a in (x - 47, x + 33))
    s += k.sign("health", x, y + 60, 25)
    return s + (k.patch(x + 28, y - 82, 28, 18, 42) if tier == 1 else "")
