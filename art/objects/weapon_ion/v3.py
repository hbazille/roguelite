"""A storm projector seen from above. A massive red armored casing with a thick metal edge stands in
the ship. A short and fat corkscrew coil ends in a sharp cyan crystal between two metal prongs: only this tip sticks out in space.
At its foot, a large flat coil around the round ion sign: a blue atom on cream. Next to it, a high voltage transformer: two fat metal windings between two bolted yokes. Then a big
dynamo: a red drum with metal ribs. It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill. Separate parts, when it fires: the sparks of the tip, the winding that climbs.
Painted red, with edges, bolts, yokes and coils in the metal of the tier.
T1: A short and thin coil, a transformer, a repair plate.
T2: A thicker coil, a transformer and a dynamo.
T3: A wide coil, two dynamos, or a long one.
T4: A huge coil of pale starlight, the dynamos with inlaid stars, a radiator with metal fins."""
from kit.shapes import *

# B: flat coil, E: transformer, D: dynamo, F: radiator
SHAPES = {
    "v3":  (".O/EB", "..O/DEB",  "..O/DEB/D..", "..O/DEB/DF."),
    "v6":  ("O./BE", "O../BED",  "O../BED/..D", "O../BFD/E.D"),
    "v9":  ("O/B/E", ".O/DB/.E", "..O/DDB/..E", "..O/DFB/D.E"),
    "v12": (".O/EB", ".O/EB/.D", ".O./EB./.DD", ".O./EB./FDD"),
    "v15": ("O/B/E", ".O/.B/DE", ".O/EB/DD",    ".O./FBE/DD."),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F"))
    for x, y, h, turn in runs(shape, "D"):
        s += k.drum(x, y, 60, h, 4 if h > 80 else 2, turn) + (k.inlay(x, y, h, turn) if tier == 4 else "")
    x, y = middle(shape, "B")
    s += k.tesla(x, {1: 48, 2: 32, 3: 16, 4: 3}[tier], y - 26, {1: 40, 2: 52, 3: 64, 4: 76}[tier], {1: 3, 2: 4, 3: 5, 4: 5}[tier])
    r = 37 + tier * 1.5
    s += cover(x, y, 2 * r + 4, 2 * r + 4, k.ring(0, 0, r, 12, 2 + tier * .3, 4) + k.spiral(0, 0, r - 6, 1, 20) + k.sign("ion", 0, 0, 22))  # above the foot of the winding
    s += "".join(k.transformer(a, b) for a, b in spots(shape, "E"))
    return s + (cover(x + 32, y + 33, 34, 28, k.patch(0, 0, 25, 16, -30)) if tier == 1 else "")
