"""Three thick overlapping armor scales with huge rivets, bulging toward space (top)."""
from kit.shapes import *

PIXELS = (128, 32)


def draw():
    s = ""
    for x in (84, 43, 2):
        s += path(f"M{x} 29V13Q{x} 7 {x+6} 6Q{x+21} 1 {x+36} 6Q{x+42} 7 {x+42-.6} 13V29Z", M1, OUT)
        s += path(f"M{x+4} 21V14Q{x+4} 10 {x+8} 9.5Q{x+21} 5.5 {x+34} 9.5Q{x+37.5} 10 {x+37.5} 14V21Z", M2, 0, "none")
        s += path(f"M{x+7} 12Q{x+21} 7 {x+34} 12", w=1.8, stroke=M4)
        s += bolt(x + 11, 21, 4) + bolt(x + 31, 21, 4)
    return s
