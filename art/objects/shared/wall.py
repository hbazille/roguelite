"""A thick riveted armored wall seen from above: heavy plates held together by clamps. Fills the full
width, so that walls line up.
T1: Two uneven tarnished plates, one clamp, a repair plate.
T2: Four silver plates, three gunmetal clamps.
T3: Double thickness of golden plates, crossed braces.
T4: One seamless block of obsidian with a constellation running inside, pale starlight ends."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    s = rect(1.7, 5, 124.6, 22, 3, k.M1, OUT) + rect(5, 8.5, 118, 9, 2, k.M2, 0) + (path("M6 9.500H122", w=1.6, stroke=k.M4) if tier < 4 else "")
    if tier == 1:
        s += path("M58 6V26", w=IN) + k.bolts([(12, 17), (46, 17), (116, 17)], 4) + rect(54, 3, 9, 26, 3, k.K2, IN)
        return s + k.patch(88, 16, 32, 17, -5)
    if tier == 4:
        s += rect(6, 8.5, 116, 15, 4, k.M2, 0) + k.constellation([(18, 20), (36, 11), (54, 20), (72, 12), (92, 20), (110, 11)], 5)
        return s + "".join(rect(x, 3, 9, 26, 3, k.K2, IN) for x in (1.5, 117.5))
    if tier == 3:
        s = rect(1.7, 2, 124.6, 28, 3, k.M1, OUT) + rect(5, 5, 118, 9, 2, k.M2, 0) + rect(5, 18, 118, 8, 2, k.M2, 0) + path("M6 6H122", w=1.6, stroke=k.M4) + path("M3 16H125", w=IN)
        for x in (2, 34, 66, 98):
            s += path(f"M{x+4} 5L{x+24} 27M{x+24} 5L{x+4} 27", w=5.5) + path(f"M{x+4} 5L{x+24} 27M{x+24} 5L{x+4} 27", w=2.6, stroke=k.K2) + k.bolt(x + 14, 16, 4)
    for x in (32, 64, 96):
        s += path(f"M{x} 6V26", w=IN) + rect(x - 4.5, 3, 9, 26, 3, k.K2, IN)
    return s + (k.bolts([(16.5 + i * 31.7, 17) for i in range(4)], 4.4) if tier == 2 else "")
