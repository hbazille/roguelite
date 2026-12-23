"""A missile seen from above, pointing up, without flame, as it is kept in a missile storage: long sharp red nose, cream body, red fins.
T1: A small dented missile with a repair plate.
T2: A cream missile.
T3: A larger missile.
T4: An obsidian missile with a star on its body."""
from kit.shapes import *

PIXELS = (32, 80)


def draw(tier):
    k = Kit(tier)
    length, width = {1: (62, 17), 2: (68, 18), 3: (74, 19), 4: (74, 20)}[tier]
    return k.rocket(16, 41, length, width) + (k.patch(17, 50, 10, 8, 15) if tier == 1 else "")
