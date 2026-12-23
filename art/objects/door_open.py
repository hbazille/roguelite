"""The same door, open: the two panels have slid into the posts, leaving the way free. Lamps are yellow. A
thin dashed rail marks the floor.
T1: One panel is stuck halfway out.
T2: Both panels are in, a thin rail.
T3: Golden panel edges, a double rail.
T4: The rail is a line of small stars."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    if tier == 4:
        s = path("M26 16H102", w=1.6, stroke=k.M2) + "".join(star(x, 16, 6, k.K2) + star(x, 16, 3.6) for x in (40, 52, 64, 76, 88))
    else:
        s = "".join(path(f"M24 {y}H104", w=1.8, stroke=k.M1, extra='stroke-dasharray="6 6"') for y in ((12, 20) if tier == 3 else (16,)))
    for x, w in ((20, 24 if tier == 1 else 10), (98, 10)):
        s += rect(x, 7, w, 18, 2, k.M1, OUT * .85)
        if tier > 2:
            s += rect(x + (7 if x < 50 else 0), 8.5, 3, 15, 1, k.K2, 0)
    return s + k.door_posts(YELLOW)
