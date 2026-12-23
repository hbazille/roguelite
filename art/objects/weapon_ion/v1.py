"""A squat Tesla cannon seen from above, pointing up. A red armored casing with a thick metal edge stands in the
ship. In front, a big bolted ring around a solid metal cap with a thin cyan ring; from it rises a fat corkscrew coil in the metal of the tier,
narrower toward the top, that ends in a sharp cyan crystal between two metal prongs: only this tip sticks out in space. Next to it, big
dynamos: red drums with metal ribs. It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill. Separate parts, when it fires: the sparks of the tip, the winding that climbs, the ring at its foot that turns, the crystal of T4 that flashes.
Painted red, with edges, bolts, ribs and coils in the metal of the tier.
T1: A small, short coil, one dynamo, a repair plate.
T2: A thicker coil, two dynamos.
T3: A very wide coil, three dynamos; those in a line make one long drum.
T4: No coil: two huge curved obsidian blades close in a pointed arch around one solid cyan crystal, dynamos with inlaid stars."""
from kit.shapes import *

# B: ring and coil, D: dynamo
SHAPES = {
    "v1":  (".O/DB", ".O./DBD",  "O../BDD/.D.", "O../BDD/.DD"),
    "v4":  ("O./BD", ".O/DB/D.", ".O./DBD/D..", ".O./DBD/D.D"),
    "v7":  ("O/B/D", "O./B./DD", "O../B../DDD", "O../B.D/DDD"),
    "v10": (".O/DB", ".O/DB/D.", "..O/.DB/DD.", "..O/.DB/DDD"),
    "v13": ("O./BD", "O./BD/D.", ".O./.BD/DD.", ".O./.BD/DDD"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    s = k.chassis(shape)
    for x, y, h, turn in runs(shape, "D"):
        s += k.drum(x, y, 60, h, 4 if h > 80 else 2, turn) + (k.inlay(x, y, h, turn) if tier == 4 else "")
    x, y = middle(shape, "B")
    if tier == 4:
        s += crystal(x, 24, y - 34, 40, "shield")
        long = y - 80
        s += separate("crystal", x, 40 + long / 2, 20, long, path(f"M0 {-long / 2 + 4}L7 {long / 2 - 2}H-7Z", "#FFFFFF", 0, "none"))
        for side in (-1, 1):
            d = f"M{x+side*27} {y-34}C{x+side*46} 108 {x+side*34} 48 {x+side*5} 15"
            s += path(d, w=21) + path(d, w=15, stroke=k.K2) + path(d, w=8, stroke=k.M2) + path(d, w=2.4, stroke=k.M3)
    else:
        s += k.tesla(x, {1: 46, 2: 26, 3: 5}[tier], y - 18, {1: 42, 2: 58, 3: 76}[tier], {1: 3, 2: 4, 3: 5}[tier])
    s += k.spinner(x, y, 36 + tier, k.ring(0, 0, 36 + tier, 12, 2 + tier * .4) + k.hub(0, 0, 23 + tier, FAMILY["shield"][1]))
    return s + (cover(x + 28, y + 28, 40, 34, k.patch(0, 0, 30, 20, -30)) if tier == 1 else "")
