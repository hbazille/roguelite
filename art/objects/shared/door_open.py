"""The same door, open: the two striped panels have slid into the posts, where only their end shows, and the way
between them is free: the floor is seen there. The lamps are yellow, and a thin dashed rail marks the floor.
T1: One panel is stuck a little further out.
T2: Both panels are in.
T3: Golden panel edges.
T4: One small star in the middle of the rail."""
from kit.shapes import *

PIXELS = (128, 48)


def draw(tier):
    k = Kit(tier)
    s = path("M46 24H84", w=2.4, stroke=k.M2 if tier == 4 else k.M1, extra='stroke-dasharray="6 6"')
    if tier == 4:
        s += star(64, 24, 6, k.K2)
    for x, w in ((33, 15 if tier == 1 else 11), (84, 11)):
        s += rect(x, 9, w, 30, 2, YELLOW, OUT * .85)
        if tier > 2:
            s += rect(x + (7 if x < 50 else 1), 10.5, 3, 27, 1, k.K2, 0)
    return s + k.door_posts(YELLOW)
