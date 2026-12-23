"""A heavy gun turret on a round swivel mount. Red armored turret house with a crew hatch, vents and
bolted plates. Two long thick barrels side by side pointing up, wound with copper coils, with red
glowing muzzles. A glass chamber on the turret shows the light being charged."""
from kit.shapes import *

TILES = (1, 2)


def draw():
    dark, red, light = FAMILY["weapon"]
    s = circle(48, 172, 45, M1, OUT) + circle(48, 172, 41, M2, 1.3, M3)
    s += bolts([(x, y) for x, y, _ in around(48, 172, 41, 14)], 2.4)
    for x in (31, 65):
        s += rect(x - 10, 18, 20, 112, 3, M2, OUT) + rect(x - 5, 22, 4, 100, 2, M4, 0)
        s += rect(x - 13, 5, 26, 20, 5, M1, OUT) + rect(x - 7, 3, 14, 11, 4, red, IN) + rect(x - 3, 5, 6, 6, 3, light, 0)
        s += coil(x, 84, 46, 28, 6) + rect(x - 13, 40, 26, 8, 3, K2, IN)
    # Recoil block, then the armored house.
    s += rect(14, 114, 68, 18, 4, M1, OUT) + rect(18, 117, 60, 5, 2, M3, 0)
    s += path("M24 126H72L87 148L83 192L68 212H28L13 192L9 148Z", dark, OUT) + path("M26 131H70L82 149L78.5 190L66 207H30L17.5 190L14 149Z", red, 0, "none")
    s += path("M14 152L30 146M82 152L66 146M20 192L32 184M76 192L64 184", w=IN) + path("M27 133H69", w=2, stroke=light)
    s += bottled_star(48, 156, 14, "weapon", 4.5)
    s += circle(48, 188, 11, M2, IN) + circle(48, 188, 7.5, M1, 1.3) + rect(43, 186, 10, 4, 2, K2, 1.3)
    for x in (19, 71):
        for y in (164, 170, 176):
            s += rect(x - 1, y, 9, 3, 1.5, INK, 0)
    return s + bolts([(28, 138), (68, 138), (34, 204), (62, 204)], 2.6)
