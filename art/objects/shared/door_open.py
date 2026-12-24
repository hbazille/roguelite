"""The same door, open: the two panels have slid into the posts, leaving the way free. Lamps are yellow. A
thin dashed rail marks the floor.
T1: One panel is stuck halfway out.
T2: Both panels are in, a thin rail.
T3: Golden panel edges.
T4: The rail ends in one small star in the middle."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    s = path("M24 16H104", w=1.8, stroke=k.M2 if tier == 4 else k.M1, extra='stroke-dasharray="6 6"')
    if tier == 4:
        s += star(64, 16, 6, k.K2)
    for x, w in ((20, 24 if tier == 1 else 10), (98, 10)):
        s += rect(x, 7, w, 18, 2, k.M1, OUT * .85)
        if tier > 2:
            s += rect(x + (7 if x < 50 else 0), 8.5, 3, 15, 1, k.K2, 0)
    return s + k.door_posts(YELLOW)
