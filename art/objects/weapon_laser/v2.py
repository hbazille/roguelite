"""A sniper laser seen from above, made to pierce a line of tiles. A massive red armored casing with a thick metal edge stands in the
ship. One very long gun lies on two tiles and points up: a thick red jacket with metal bands, big red focus rings, a long metal
barrel and a sharp ruby tip; only the barrel sticks out in space. It comes out of a small red armored breech with the round laser sign: a red beam on cream.
Beside it, a cooling pump, two fat cylinders whose pistons go up and down in turn, and a large red drum with metal ribs.
It gains one tile per tier, and its gun gets longer and thicker, but it always fires the same number of shots. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, barrels, rings and bolts in the metal of the tier.
Separate parts: the pistons of the pump slide as long as it is running; the ruby flashes on its whole length only when it fires.
T1: A long and thin gun alone, one focus ring, a repair plate.
T2: A thicker gun, two focus rings, a pump.
T3: A very thick gun, three focus rings, a pump and a drum.
T4: Two open obsidian blades close to a point around one long solid ruby. Stars inlaid on the drum, a radiator with metal fins."""
from kit.shapes import *

# B: breech, G: gun, T: pump, D: drum, F: radiator
SHAPES = {
    "v2":  ("O/G/B", "O./G./BT", "O./GT/BD",    "O../GT./BDF"),
    "v7":  ("O/G/B", "O./GT/B.", "O../GTD/B..", "O../GTF/BD."),
    "v8":  ("O/G/B", "O./G./BT", "O../G../BTD", "O../GFT/B.D"),
    "v11": ("O/G/B", ".O/TG/.B", "..O/TDG/..B", "..O/TFG/D.B"),
    "v14": ("O/G/B", ".O/.G/TB", ".O./.GT/DB.", ".O./.GT/FBD"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    dark, red, _ = FAMILY["weapon"]
    s = k.chassis(shape) + "".join(k.radiator(x, y) for x, y in spots(shape, "F")) + "".join(k.pump(x, y) for x, y in spots(shape, "T"))
    for x, y, h, turn in runs(shape, "D"):
        s += k.drum(x, y, 62, h, 4 if h > 80 and tier == 3 else 2, turn) + (k.inlay(x, y, h, turn) if tier == 4 else "")
    x, y = middle(shape, "B")
    if tier == 4:
        s += k.blades(x, 3, y - 28, 84, y - 38)
    else:
        w = {1: 32, 2: 44, 3: 58}[tier]
        s += k.gun(x, {1: 50, 2: 26, 3: 3}[tier], y - 20, w, 2)
        for t in {1: (104,), 2: (74, 108), 3: (46, 82, 118)}[tier]:
            r = w * (.34 + t * .0012)
            s += rect(x - r - 8, t - 9, 2 * r + 16, 18, 6, k.K2, OUT * .85) + rect(x - r, t - 12, 2 * r, 24, 9, dark, OUT * .85) + rect(x - r + 4, t - 8.5, 2 * r - 8, 17, 6, red, 0)
            s += path(f"M{n(x-r*.62)} {t-4}H{n(x+r*.2)}", w=3, stroke="#FFFFFF")
    s += k.hull(x, y, 78, 74) + k.sign("laser", x, y + 6, 23)
    return s + (k.patch(x + 4, y - 98, 32, 22, 6) if tier == 1 else "")
