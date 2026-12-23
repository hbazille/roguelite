"""A breached tile, to lay over a floor tile or over any machine: a large jagged hole torn through the plates, with the night of space
and a few stars inside. The torn plates show their thickness, a pale edge and a grey side; three bent pieces still hang over the hole, and cracks that run to the edges. Still."""
from kit.shapes import *

PIXELS = (128, 128)
TIERS = (1,)

# Outline of the hole, never round: long tears in the plates.
HOLE = ((22, 30), (39, 34), (46, 17), (57, 31), (76, 22), (80, 36), (106, 30), (97, 48), (110, 62), (98, 72), (107, 97), (84, 92), (74, 108), (61, 95), (38, 104), (36, 86), (16, 78), (31, 63), (20, 47), (33, 45))


def draw(tier):
    grow = lambda k, dy=0: polygon([(64 + (x - 64) * k, 64 + (y - 64) * k + dy) for x, y in HOLE])
    s = "".join(path(d, w=2.6) for d in ("M22 30L13 24L10 13L3 8", "M106 30L113 20L123 17", "M107 97L114 106L112 116L121 123", "M38 104L31 111L32 121", "M16 78L8 82L3 79", "M76 22L81 12L77 4"))
    # Thickness of the torn plates: pale edge, dark side, then the night.
    s += path(grow(1.1), "#D9D3E2", OUT) + path(grow(1), "#6F6880", IN) + path(grow(.9, 3), "#0B0916", IN) + path(grow(.84, 4), "#211C3D", 0, "none")
    # Plates still hanging over the hole.
    for pts, fold in ((((39, 34), (57, 31), (53, 50)), (45, 41)), (((98, 72), (84, 92), (79, 74)), (90, 77)), (((36, 86), (31, 63), (49, 73)), (38, 75))):
        s += path(polygon(pts), "#A39CB2", OUT * .75) + path(polygon([pts[0], fold, pts[2]]), "#E9E5F0", 0, "none") + path(polygon(pts), "none", OUT * .75)
    return s + star(70, 56, 9) + star(62, 84, 6, "#D2B8FF") + "".join(circle(x, y, r, "#FFFFFF", 0) for x, y, r in ((88, 48, 1.7), (52, 60, 1.5), (74, 72, 1.4), (46, 88, 1.4), (90, 62, 1.2), (72, 38, 1.4)))
