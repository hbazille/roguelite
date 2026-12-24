"""A long red bolt of light flying up, white in the center, with ink outline.
T1: A short thin bolt.
T2: A longer bolt with a small star at its tip.
T3: A full-length thick bolt with a bright core.
T4: A lance of light: a large white star at the tip, pale starlight sparks along the tail."""
from kit.shapes import *

PIXELS, SCALE = (38, 154), 1.6


def draw(tier):
    _, red, light = FAMILY["weapon"]
    h, w = {1: (26, 5), 2: (35, 7), 3: (45, 9), 4: (45, 8)}[tier]
    bolt = lambda w, h: f"M12 {48-h}Q{12+w} {48-h*.75} {12+w} {48-h*.4}V{48+h*.45}Q{12+w} {48+h*.8} 12 {48+h}Q{12-w} {48+h*.8} {12-w} {48+h*.45}V{48-h*.4}Q{12-w} {48-h*.75} 12 {48-h}Z"
    s = path(bolt(w, h), red, OUT * .85) + path(bolt(w * .48, h * .78), light, 0, "none") + rect(12 - w * .2, 48 - h * .5, w * .4, h, w * .2, "#FFFFFF", 0)
    if tier == 4:
        s += big_star(12, 20, 11.5) + "".join(star(x, y, 4.5, "#EDE6FF") for x, y in ((8, 56), (16, 66), (10, 78)))
    elif tier > 1:
        s += star(12, 48 - h * .55, 3.6 + tier)
    return group(s, scale=SCALE)
