"""A squat Tesla cannon seen from above, pointing up. A red armored casing with a thick metal edge stands in the
ship. In front, a big bolted ring around a solid metal cap with a thin cyan ring; from it rises a fat corkscrew coil in the metal of the tier,
narrower toward the top, that ends in a sharp cyan crystal between two metal prongs: only this tip sticks out in space. Next to it, big
dynamos: red drums with metal ribs. It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill. Separate part: the sparks of the tip, when it fires.
Painted red, with edges, bolts, ribs and coils in the metal of the tier.
T1: A small, short coil, one dynamo, a repair plate.
T2: A thicker coil between two dynamos.
T3: A very wide coil, a dynamo two tiles long on the left, a short one on the right.
T4: No coil: two huge curved obsidian blades close in a pointed arch around one solid cyan crystal, between two long dynamos with inlaid stars."""
from kit.shapes import *

# B: ring and coil, D: dynamo
SHAPE = {
    1: [".O", "DB"],
    2: [".O.", "DBD"],
    3: ["DO.", "DBD"],
    4: ["DOD", "DBD"],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape)
    for x, y, h, turn in runs(shape, "D"):
        s += k.drum(x, y, 60, h, 4 if h > 80 else 2, turn) + (k.constellation([(x - 10, y - 40), (x + 12, y - 14), (x - 8, y + 12), (x + 10, y + 38)], 7) if tier == 4 else "")
    x, y = middle(shape, "B")
    if tier == 4:
        s += crystal(x, 24, y - 34, 40, "shield")
        for side in (-1, 1):
            d = f"M{x+side*27} {y-34}C{x+side*62} 108 {x+side*42} 48 {x+side*5} 15"
            s += path(d, w=21) + path(d, w=15, stroke=k.K2) + path(d, w=8, stroke=k.M2) + path(d, w=2.4, stroke=k.M3)
    else:
        s += k.tesla(x, {1: 46, 2: 26, 3: 5}[tier], y - 18, {1: 42, 2: 58, 3: 76}[tier], {1: 3, 2: 4, 3: 5}[tier])
    s += k.ring(x, y, 36 + tier, 12, 2 + tier * .4) + k.hub(x, y, 23 + tier, FAMILY["shield"][1])
    return s + (k.patch(x + 28, y + 28, 30, 20, -30) if tier == 1 else "")
