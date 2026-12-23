"""A sniper laser seen from above: one very long barrel, three tiles long, wide at the breech and narrow at the muzzle,
ending in a sharp red crystal, made to pierce a line of tiles. Glass lenses in thick rings are spaced along the barrel, smaller toward the tip.
At the bottom, a small red armored breech with a round red glass. On its right, a bank of glass energy cells lying in a metal
frame, two tiles long, feeds the breech. Only the breech is in the ship.
T1: One lens, two energy cells, a repair plate on the barrel.
T2: Two lenses, three cells, a coil near the breech.
T3: Three lenses, four cells, a longer coil.
T4: The barrel is open: a beam of starlight between two blades that close to a point, through four lenses,
fed by two captured stars."""
from kit.shapes import *

SHAPE = ["O.", "OO", "XO"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    s = k.pipe("M48 300H138", 14, k.trim) + k.pipe("M48 196H138", 10, k.trim)
    # Energy bank, cut at an angle toward the front.
    s += path("M136 168L212 134M136 168V341M212 134V341", w=15) + path("M136 168L212 134M136 168V341M212 134V341", w=10, stroke=k.M2)
    if tier == 4:
        s += k.bottled_star(174, 208, 30, "weapon", 7) + k.bottled_star(174, 300, 33, "weapon", 7)
    else:
        count = tier + 1
        for i in range(count):
            y, h = 262 + (i - (count - 1) / 2) * 164 / count, 98 / count + 2
            s += rect(140, y - h / 2, 68, h, 8, dark, OUT) + rect(150, y - h / 2 + 5, 48, h - 10, 4, red, 0) + rect(153, y - h / 2 + 7, 42, 4, 2, light, 0)
            s += rect(134, y - h / 2 - 2, 14, h + 4, 4, k.K2, IN) + rect(200, y - h / 2 - 2, 14, h + 4, 4, k.K2, IN)
    s += k.ring(48, 300, 45, 14, 3)
    if tier == 4:
        s += path("M48 8L62 264H34Z", red, IN) + path("M48 20L55 260H41Z", light, 0, "none") + path("M48 40L51 256H45Z", "#FFFFFF", 0, "none")
        for side in (-1, 1):
            at = lambda pts: polygon([(48 + side * a, b) for a, b in pts])
            s += path(at([(1, 4), (24, 80), (38, 268), (22, 268), (11, 90)]), k.M2, OUT) + path(at([(10, 44), (20, 90), (31, 256)])[:-1], w=2.4, stroke=k.M3)
    else:
        s += k.barrel(48, 3, 268, 18, 42 + tier * 3, 0, {1: 0, 2: 5, 3: 7}[tier])
        s += rect(33, 30, 30, 10, 4, k.K2, IN)
    for y in {1: (110,), 2: (78, 142), 3: (64, 106, 152), 4: (76, 122, 170, 222)}[tier]:
        r = 17 + y * .07
        s += rect(48 - r - 9, y - 9, 2 * r + 18, 18, 6, k.K2, OUT * .85) + f'<ellipse cx="48" cy="{y}" rx="{n(r)}" ry="{n(r*.62)}" fill="{dark}" stroke="{INK}" stroke-width="{OUT*.85}"/><ellipse cx="48" cy="{y}" rx="{n(r*.78)}" ry="{n(r*.42)}" fill="{red}"/>'
        s += star(48, y, 13) if tier == 4 else path(f"M{n(48-r*.6)} {y-2}Q{n(48-r*.4)} {n(y-r*.34)} 48 {n(y-r*.34)}", w=2.8, stroke="#FFFFFF")
    if tier == 1:
        s += k.patch(49, 186, 38, 26, 6)
    s += k.hull(48, 300, 86, 92) + k.bottled_star(48, 298, 18 + tier, "weapon", 5)
    return s + "".join(rect(48 + d - 2.5, 330, 5, 11, 2, INK, 0) for d in (-12, 0, 12))
