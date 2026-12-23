"""A storm projector seen from above, bent to get around other machines. A massive red armored casing with a thick metal edge stands in
the ship. On the right, a short and fat corkscrew coil ends in a sharp cyan crystal between two metal prongs: only this tip sticks out in space.
At its foot, a large flat coil around a solid metal cap with a thin cyan ring. On its left, a large metal gear that turns the coil. Further, a big
dynamo: a red drum with metal ribs. It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill. Separate part: the sparks of the tip, when it fires.
Painted red, with edges, bolts, gear and coils in the metal of the tier.
T1: A short and thin coil, a gear, a repair plate.
T2: A thicker coil, a gear and a dynamo in a line.
T3: A wide coil, the dynamo is two tiles long and turns the corner.
T4: A huge coil of pale starlight, the long dynamo with inlaid stars, a radiator with metal fins."""
from kit.shapes import *

# B: flat coil, E: gear, D: dynamo, F: radiator
SHAPE = {
    1: [".O", "EB"],
    2: ["..O", "DEB"],
    3: ["..O", "DEB", "D.."],
    4: ["..O", "DEB", "DF."],
}


def draw(tier):
    k, shape = Kit(tier, "weapon"), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F"))
    for x, y, h, turn in runs(shape, "D"):
        s += k.drum(x, y, 60, h, 4 if h > 80 else 2, turn) + (k.constellation([(x - 10, y - 40), (x + 12, y - 14), (x - 8, y + 12), (x + 10, y + 38)], 7) if tier == 4 else "")
    x, y = middle(shape, "B")
    s += k.tesla(x, {1: 48, 2: 32, 3: 16, 4: 3}[tier], y - 26, {1: 40, 2: 52, 3: 64, 4: 76}[tier], {1: 3, 2: 4, 3: 5, 4: 5}[tier])
    r = 37 + tier * 1.5
    s += k.ring(x, y, r, 12, 2 + tier * .3, 4) + k.spiral(x, y, r - 8, 2, r * .45) + k.hub(x, y, r * .45, FAMILY["shield"][1])
    s += "".join(k.cog(a, b) for a, b in spots(shape, "E"))
    return s + (k.patch(x + 30, y + 30, 28, 18, -30) if tier == 1 else "")
