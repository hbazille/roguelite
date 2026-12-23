"""Thick overlapping armor scales with huge rivets, bulging toward space (top).
T1: Two dented scales and a badly fitted repair plate.
T2: Three silver scales.
T3: Four golden scales with a raised bronze spike on each.
T4: Three obsidian scales, each inlaid with a star, over a pale starlight edge."""
from kit.shapes import *

PIXELS = (128, 32)


def scale(k, x, w):
    s = path(f"M{x} 29V14Q{x} 8 {x+6} 7Q{x+w/2} 2 {x+w-6} 7Q{x+w} 8 {x+w} 14V29Z", k.M1, OUT)
    s += path(f"M{x+4} 21V15Q{x+4} 11 {x+8} 10.5Q{x+w/2} 6.5 {x+w-8} 10.5Q{x+w-4} 11 {x+w-4} 15V21Z", k.M2, 0, "none")
    return s + path(f"M{x+8} 12.5Q{x+w/2} 8 {x+w-8} 12.5", w=1.8, stroke=k.M4 if k.tier < 4 else k.M3)


def draw(tier):
    k = Kit(tier)
    if tier == 1:
        return scale(k, 64, 62) + scale(k, 2, 66) + k.bolts([(14, 22), (54, 22), (114, 22)], 4) + k.patch(86, 18, 34, 18, 7)
    if tier == 3:
        s = ""
        for x in (92, 62, 32, 2):
            w = 34
            s += scale(k, x, w) + path(f"M{x+w/2-5} 23L{x+w/2} 8L{x+w/2+5} 23Z", k.K2, IN) + k.bolts([(x + 8, 22), (x + 26, 22)], 3)
        return s
    s = rect(2, 24, 124, 6, 2, k.K2, IN) if tier == 4 else ""
    for x in (84, 43, 2):
        s += scale(k, x, 42) + (star(x + 21, 19, 8.5) + k.bolts([(x + 8, 23), (x + 34, 23)], 2.6) if tier == 4 else k.bolts([(x + 11, 22), (x + 31, 22)], 4))
    return s
