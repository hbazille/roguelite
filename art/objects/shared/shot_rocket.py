"""A fat little rocket flying up, seen from the side, red nose and fins, with a flame.
T1: A small dented rocket with a short flame and a repair plate.
T2: A cream rocket with an orange flame.
T3: A larger rocket with a golden ring and a long flame.
T4: An obsidian rocket with a star on its body and a white and blue flame."""
from kit.shapes import *

PIXELS, SCALE = (52, 128), 1.6


def draw(tier):
    k = Kit(tier)
    length, width = {1: (40, 14), 2: (48, 16), 3: (55, 19), 4: (55, 20)}[tier]
    return group(k.rocket(16, 31, length, width, flame=True) + (k.patch(17, 36, 9, 7, 15) if tier == 1 else ""), scale=SCALE)
