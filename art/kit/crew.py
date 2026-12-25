"""The crew, seen from above, facing up. A pose gives where the hands and the feet are at each moment, and what is held.

Someone is drawn in two separate parts, that move together: `suit`, in white and grey, that the game paints in the color of this person,
then `figure`: the head, the gloves and the tools, never painted. Everything is drawn around 0, 0, the middle of the shoulders.
"""
from kit.shapes import *

PIXELS = (136, 160)  # larger than a tile: foam and sparks go over what is in front
WHITE, SHADE, BOOT = "#FFFFFF", "#CFCBD4", "#6E6870"
GLOVE, SKIN, CAP, CAP_LIGHT, HAIR = "#C9803F", "#F6C79C", "#7A4426", "#A9683C", "#4A2A1C"
BRASS, BRASS_LIGHT, GLASS, STEEL = "#D99A2B", "#FFDC6E", "#7FE6FF", "#C3CAD6"


def limb(points, wide, fill=WHITE):
    """An arm or a leg: a thick line with an ink outline."""
    d = "M" + "L".join(f"{n(x)} {n(y)}" for x, y in points)
    return path(d, w=wide + 5.4) + path(d, w=wide, stroke=fill)


def suit(hands, feet=(), lift=0, knees=False):
    """What is painted: boots, legs of someone who sits, arms, shoulders."""
    s = ""
    for side, (x, y) in zip((-1, 1), feet):
        if knees:
            s += limb([(side * 13, 6), (x, y + 6)], 15, SHADE)
        s += f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="8" ry="11.5" fill="{BOOT}" stroke="{INK}" stroke-width="{OUT * .8}"/>'
    for side, (x, y) in zip((-1, 1), hands):
        # The elbow stays outside.
        s += limb([(side * 25, 3 + lift), (side * 6 + (side * 29 + x) / 2, (y + 3 + lift) / 2 + 3), (x, y)], 12, SHADE)
    s += path(f"M-34 {n(5+lift)}C-35 {n(-13+lift)} -18 {n(-15+lift)} 0 {n(-15+lift)}C18 {n(-15+lift)} 35 {n(-13+lift)} 34 {n(5+lift)}C33 {n(20+lift)} 18 {n(24+lift)} 0 {n(24+lift)}C-18 {n(24+lift)} -33 {n(20+lift)} -34 {n(5+lift)}Z", WHITE, OUT)
    s += "".join(path(f"M{side * 29} {n(-3+lift)}Q{side * 31} {n(9+lift)} {side * 24} {n(15+lift)}", w=5, stroke=SHADE) for side in (-1, 1))
    return s


def glove(x, y):
    return circle(x, y, 7.4, GLOVE, OUT * .75) + circle(x - 1.6, y - 2, 2.4, "#F0B070", 0)


def tank(lift=0):
    """The air on their back: two small brass bottles."""
    s = "".join(rect(x, 9 + lift, 11, 21, 5, BRASS, IN) + rect(x + 2.4, 12 + lift, 2.8, 14, 1.4, BRASS_LIGHT, 0) for x in (-12, 1))
    return s + rect(-14, 15 + lift, 28, 5, 2, LEATHER, 1.4)


def head(x=0, y=-3, turn=0, mask=False):
    """A leather cap sewn in four, whose peak at the front says where they look, or the dark mask of a welder over it."""
    peak = "" if mask else path("M-16 -8C-16 -22 -8 -27 0 -27C8 -27 16 -22 16 -8Z", CAP_LIGHT, OUT) + path("M-9 -20.5Q0 -25 9 -20.5", w=2.4, stroke="#D9975F")
    s = peak + circle(0, 0, 18, CAP, OUT) + path("M-13 -13Q0 -3 13 -13M-13 13Q0 3 13 13", w=1.6) + path("M-13 -4A13 13 0 0 1 -5 -12", w=4, stroke=CAP_LIGHT)
    if mask:
        s += path("M-17 -7Q-15 -23 0 -24Q15 -23 17 -7Q0 -1 -17 -7Z", "#5A6579", OUT * .8) + rect(-10, -18, 20, 7, 3, "#16323C", IN) + rect(-7, -16.6, 7, 2, 1, GLASS, 0)
    else:
        s += circle(0, 0, 4, BRASS, IN) + circle(-1, -1.2, 1.3, BRASS_LIGHT, 0)
    return group(s, x, y, turn)


def face(y=-5, mouth=1):
    """The head thrown back: one sees a laughing face, and a lock of hair that comes out of the cap."""
    s = circle(0, 0, 20, CAP, OUT) + circle(0, 3, 15.5, SKIN, IN)
    s += path("M-14 -3C-13 -10 -7 -13 0 -13C8 -13 13 -9 14 -3Q8 -4 5 -8Q-3 -2 -14 -3Z", HAIR, IN)
    s += "".join(path(f"M{side * 6 - 3.6} 2Q{side * 6} -3 {side * 6 + 3.6} 2", w=2.4) for side in (-1, 1))
    s += path(f"M-7 6Q0 {n(8 + 9 * mouth)} 7 6Z", "#7A1420", IN) + "".join(circle(side * 11, 6, 2.6, "#F09A86", 0) for side in (-1, 1))
    return group(s, 0, y)


def spark(x, y, r, color=YELLOW):
    return burst(x, y, r, r * .45, 5, color, 1.4) + circle(x, y, r * .32, WHITE, 0)


def wave(t, late=0):
    """From -1 to 1, in a loop: `t` goes from 0 to 1."""
    return sin(2 * pi * (t - late))


def crew(pose, count=8, period=.8):
    """A whole object of the crew. `pose(t)` returns the suit then the figure, at the moment t of its loop."""
    drawings = [pose(i / count) for i in range(count)]
    # Without this shadow, a dark suit is lost on a dark machine.
    s = '<ellipse cx="68" cy="84" rx="41" ry="33" fill="#150D14" opacity=".38"/>'
    return s + "".join(separate(kind, 68, 80, *PIXELS, frames=[d[i] for d in drawings], period=period) for i, kind in enumerate(("suit", "figure")))
