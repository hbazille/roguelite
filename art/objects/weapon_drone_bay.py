"""A hangar deck for drones. Steel grating deck with cut corners and black and yellow hazard stripes on
the edge. Three round landing pads with red rims, two steel clamps on each to hold a drone.
A small control tower with a red glass dome stands in the middle, linked to the pads by cables.
Pads stay empty: the game draws the drones on them."""
from kit.shapes import *

TILES = (2, 2)
# Where drones are parked, in pixels. Tier 1 uses the first one, tier 2 two, tier 3 all.
PADS = [(112, 60), (59, 152), (165, 152)]


def draw():
    dark, red, light = FAMILY["weapon"]
    s = path(cut_box(4, 4, 216, 216, 40), M1, OUT)
    # Grating.
    for i in range(1, 9):
        s += path(f"M{24*i+4} {44-24*i if i < 2 else 8}V{216}", w=1.2, stroke=M0) if 1 < i < 8 else ""
        s += path(f"M8 {24*i+4}H216", w=1.2, stroke=M0) if 1 < i < 8 else ""
    # Hazard stripes at the entrance.
    s += rect(44, 204, 136, 13, 2, "#FFD23F", IN)
    for x in range(50, 176, 16):
        s += path(f"M{x} 216L{x+8} 205H{x+15}L{x+7} 216Z", INK, 0, "none")
    for x, y in PADS:
        s += cable(f"M112 120Q{(x+112)/2+10} {(y+120)/2+8} {x} {y}", LEATHER, 5)
    for i, (x, y) in enumerate(PADS):
        s += circle(x, y, 46, red, OUT) + circle(x, y, 42.5, "none", 1.8, light) + circle(x, y, 37, M2, IN)
        s += circle(x, y, 29, "none", 3, CREAM) + path(f"M{x-9} {y-13}V{y+13}M{x+9} {y-13}V{y+13}M{x-9} {y}H{x+9}", w=4.5, stroke=CREAM)
        for side in (-1, 1):
            s += rect(x + side * 38 - 9, y - 9, 18, 18, 4, K2, IN) + rect(x + side * 29 - 5, y - 5, 10, 10, 2, M3, IN) + bolt(x + side * 40, y, 3)
    s += circle(112, 116, 21, M2, OUT) + bolts([(px, py) for px, py, _ in around(112, 116, 17.5, 6)], 2)
    s += bottled_star(112, 116, 10, "weapon", 3)
    s += path("M112 184V158", w=5.5) + path("M112 184V158", w=2.6, stroke=M3) + dome(112, 184, 8, TRIM)
    return s + bolts([(16, 100), (208, 100), (50, 14), (174, 14)], 3.6)
