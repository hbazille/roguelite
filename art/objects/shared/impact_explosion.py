"""A comic book explosion: spiky red, orange and yellow layers, white in the center.
T1: A small puff with few spikes.
T2: A medium explosion with two pieces of debris.
T3: A full-size explosion with many spikes and debris.
T4: A star that bursts: violet and blue outer layers, yellow middle, a large white star in the center."""
from kit.shapes import *

PIXELS = (96, 96)


def draw(tier):
    size, points = {1: (.66, 8), 2: (.84, 10), 3: (1, 12), 4: (1, 12)}[tier]
    colors = ("#E0393E", "#FF7A2E", "#FFC93F") if tier < 4 else ("#4F2AA3", "#35C9EE", "#FFD23F")
    s = burst(48, 48, 45 * size, 29 * size, points, colors[0], OUT)
    s += burst(48, 48, 36 * size, 23 * size, points, colors[1], 0, 8) + burst(48, 48, 27 * size, 17 * size, points - 2, colors[2], 0)
    s += big_star(48, 48, 28) if tier == 4 else star(48, 48, 19 * size)
    debris = ((20, 22, 4), (78, 28, 5), (72, 76, 4), (18, 70, 3.4))[:{1: 0, 2: 2, 3: 4, 4: 0}[tier]]
    s += "".join(circle(x, y, r, "#FFF0B0", IN) for x, y, r in debris)
    return s + ("".join(star(x, y, 7) for x, y in ((18, 20), (79, 26), (74, 78), (17, 72))) if tier == 4 else "")
