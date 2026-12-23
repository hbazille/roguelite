"""A cooled laser cannon seen from above. A massive red armored casing with a thick metal edge stands in the ship. One gun
points up: a thick red jacket with a metal band, a metal barrel and a sharp ruby tip, with a metal cooling pipe along each side; only the barrel sticks out in
space. It is fixed on a wide red armored block with the round laser sign: a red beam on cream. Next to it, cooling turbines and a bolted ring around a solid metal cap.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, barrel, pipes, turbines and bolts in the metal of the tier.
Separate parts, when it fires: the bolted rings and the blades of the turbine, which turn, and the ruby tip, which flashes.
T1: A short and thin gun, one turbine with five blades, a repair plate.
T2: A thicker gun, a turbine with seven blades, the bolted ring.
T3: A very thick gun, two turbines with nine blades, the ring.
T4: Two open blades close to a point around one long solid ruby; two turbines, the ring and a radiator. A star inlaid on each cap."""
from kit.shapes import *

# B: gun, T: turbine, C: ring, F: radiator
SHAPES = {
    "v3":  (".O/TB", ".O/TB/.C", ".O./TBT/.C.", ".O./TBT/.CF"),
    "v5":  ("O./BT", ".O/TB/C.", "..O/TTB/.C.", "..O/TTB/FC."),
    "v9":  ("O/B/T", "O./B./TC", "O../B../TTC", "O../B.T/TFC"),
    "v12": (".O/TB", ".O/CB/T.", "..O/.TB/TC.", "..O/.TB/TFC"),
    "v15": ("O./BT", ".O./TBC",  ".O./TBT/C..", ".O./TBT/FC."),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F")) + "".join(k.turbine(x, y) for x, y in spots(shape, "T"))
    s += "".join(k.spinner(x, y, 36, k.ring(0, 0, 36, 12, 2 + tier * .3) + k.hub(0, 0, 23)) for x, y in spots(shape, "C"))
    x, y = middle(shape, "B")
    w = {1: 36, 2: 48, 3: 62, 4: 82}[tier]
    if tier == 4:
        s += k.blades(x, 3, y + 14, w)
    else:
        top = {1: 48, 2: 26, 3: 3}[tier]
        low = top + (y + 14 - top) * .4 + w * .34 + 6
        for d in (-w / 2 - 5, w / 2 + 5):
            s += rect(x + d - 5, low, 10, y + 14 - low, 4, k.K2, OUT * .85) + rect(x + d - 2.4, low + 5, 2.6, y - low, 1.2, k.K3, 0)
        s += k.gun(x, top, y + 14, w, 1)
    s += k.block(x - 42, y + 6, 84, 34, 9, False) + k.bolts([(x - 32, y + 23), (x + 32, y + 23)], 4.4) + k.sign("laser", x, y + 20, 22)
    return s + (k.patch(x + 35, y - 34, 24, 16, -12) if tier == 1 else "")
