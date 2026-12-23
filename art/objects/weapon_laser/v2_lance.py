"""A sniper laser: one very long straight barrel, three tiles long, made to pierce a line of tiles. On its
right, a bank of glass energy cells lying in a metal frame, two tiles long, feeds the breech. At the bottom, a small red armored breech with a red glass. Glass lenses in thick rings are
spaced along the barrel, which ends in a red glowing muzzle.
T1: One lens, two energy cells, a bent support and a repair plate on the barrel.
T2: Two lenses, three cells, a coil near the breech.
T3: Three lenses, four cells, a longer coil, side rails.
T4: The barrel is open: a single beam of starlight held between two rails passes through four lenses,
fed by two captured stars."""
from kit.shapes import *

SHAPE = ["X.", "XX", "XX"]


def draw(tier):
    k = Kit(tier)
    dark, red, light = FAMILY["weapon"]
    pdark, paint, plight = k.paint("weapon")
    # Energy bank, on the right.
    s = k.pipe("M48 300H138", 14, k.trim) + k.pipe("M48 196H138", 10, k.trim)
    s += k.beam(134, 134, 13, 212) + k.beam(205, 134, 13, 212)
    if tier == 4:
        s += k.bottled_star(176, 184, 33, "weapon", 7) + k.bottled_star(176, 296, 33, "weapon", 7)
    else:
        count = tier + 1
        for i in range(count):
            y, h = 240 + (i - (count - 1) / 2) * 204 / count, 116 / count + 2
            s += rect(140, y - h / 2, 72, h, 8, dark, OUT) + rect(150, y - h / 2 + 5, 52, h - 10, 4, red, 0) + rect(153, y - h / 2 + 7, 46, 4, 2, light, 0)
            s += rect(136, y - h / 2 - 2, 13, h + 4, 4, k.K2, IN) + rect(203, y - h / 2 - 2, 13, h + 4, 4, k.K2, IN)
    s += k.ring(48, 300, 45, 14, 3)
    if tier == 4:
        s += rect(37, 10, 22, 250, 11, red, IN) + rect(42, 14, 12, 246, 6, light, 0) + rect(45.5, 14, 5, 246, 2.5, "#FFFFFF", 0)
        for x in (18, 68):
            s += rect(x, 6, 10, 258, 5, k.M2, OUT) + rect(x + 3, 12, 2.5, 244, 1, k.M3, 0)
    else:
        w = 22 + tier * 3
        if tier == 3:
            s += k.beam(10, 40, 9, 220) + k.beam(77, 40, 9, 220)
        s += rect(48 - w / 2, 16, w, 250, 3, k.M2, OUT) + rect(48 - w * .3, 24, w * .18, 230, 2, k.M4, 0)
        s += rect(48 - w / 2 - 6, 5, w + 12, 28, 6, k.M1, OUT) + rect(48 - w * .35, 3, w * .7, 14, 4, red, IN) + rect(44, 5.5, 8, 7, 3, light, 0)
        if tier > 1:
            s += k.coil(48, 236 if tier == 2 else 230, 40 if tier == 2 else 56, w + 14, 4 if tier == 2 else 6)
    for y in {1: (110,), 2: (80, 160), 3: (66, 118, 170), 4: (40, 98, 156, 214)}[tier]:
        s += rect(6 if tier > 2 else 16, y - 9, 84 if tier > 2 else 64, 18, 6, k.K2, OUT * .85) + f'<ellipse cx="48" cy="{y}" rx="25" ry="15" fill="{dark}" stroke="{INK}" stroke-width="{OUT*.85}"/><ellipse cx="48" cy="{y}" rx="20" ry="10.5" fill="{red}"/>'
        s += star(48, y, 13) if tier == 4 else path(f"M33 {y-2}Q38 {y-8} 48 {y-8}", w=2.8, stroke="#FFFFFF")
    if tier == 1:
        s += k.patch(49, 178, 38, 26, 6)
    s += path("M22 262H74L86 286L82 326L68 344H28L14 326L10 286Z", pdark, OUT) + path("M25 267H71L80 288L76 322L64 338H32L20 322L16 288Z", paint, 0, "none") + path("M27 270H69", w=2.4, stroke=plight)
    s += k.bottled_star(48, 296, 17 + tier, "weapon", 5)
    return s + "".join(rect(34, y, 28, 4, 2, INK, 0) for y in (326, 333)) + k.bolts([(27, 330), (69, 330)], 2.6)
