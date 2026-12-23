"""A fabricator that makes spare parts, in the shape of a cross, seen from above. In the center, a round bolted plasma furnace with
a white-hot core. On the right, a bolted work plate with a jointed robot arm that holds a small gear. On the left, a round
coolant tank with a glass lid. At the top, a bin of metal parts: gears and bolts. At the bottom, two gas bottles held by a
strap feed the furnace. A small violet work lamp on the work plate.
T1: Weak plasma, a repair plate on the furnace, one gas bottle, few parts.
T2: Strong plasma, two bottles.
T3: Larger plasma with a gear ring around the furnace, a gauge on the bottles.
T4: A captured star burns in the furnace, small stars in the bin."""
from kit.shapes import *

SHAPE = [".X.", "XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    s = k.pipe("M60 176H292", 16, k.trim) + k.pipe("M176 60V292", 16, k.trim)
    # Bin of parts.
    s += path("M142 5H210L219 14V78L210 87H142L133 78V14Z", k.M1, OUT) + rect(143, 15, 66, 62, 4, k.M0, IN)
    parts = [(160, 34, 13), (190, 32, 11), (176, 56, 14), (200, 58, 9), (154, 62, 9)]
    for x, y, r in parts[:3] if tier == 1 else parts:
        s += big_star(x, y, r) if tier == 4 else k.gear(x, y, r, 8, .35)
    s += k.bolts([(138, 46), (214, 46)], 3)
    # Gas bottles.
    for x in ((176,) if tier == 1 else (154, 198)):
        s += k.tank(x, 304, 38, 84, k.paint("nerve")) + k.dome(x, 263, 7, k.trim)
    s += rect(130, 300, 92, 11, 4, k.K2, IN) + (k.gauge(176, 305, 14, 40) if tier == 3 else k.bolts([(136, 305), (216, 305)], 2.6))
    # Coolant tank.
    s += k.ring(48, 176, 44, 12, 3) + circle(48, 176, 31, "#157A9E", IN) + circle(48, 176, 26, "#35C9EE" if tier > 1 else "#5E97A6", 0) + path("M30 172A19 19 0 0 1 44 158", w=3.4, stroke="#FFFFFF") + path("M18 176H78M48 146V206", w=6) + path("M18 176H78M48 146V206", w=3, stroke=k.K3)
    # Work plate and robot arm.
    s += path("M270 133H338L347 142V210L338 219H270L261 210V142Z", k.M1, OUT) + path("M274 139H334L341 145V207L334 213H274L267 207V145Z", k.M2, 0, "none") + k.bolts([(272, 144), (336, 144), (272, 208), (336, 208)], 3.2)
    s += k.gear(318, 162, 15, 8, .35) + group(k.arm(48, 22, 12), 278, 196, -32) + k.bottled_star(326, 196, 8, "nerve", 3)
    # Furnace.
    if tier == 3:
        s += k.gear(176, 176, 68, 20, .3)
    s += k.ring(176, 176, 58, 18, 3.6, 7) + circle(176, 176, 42, "#4A1512", OUT)
    if tier == 4:
        s += circle(176, 176, 38, FAMILY["nerve"][0], 0) + circle(176, 176, 29, FAMILY["nerve"][1], 0) + big_star(176, 176, 40)
    else:
        r = {1: 20, 2: 28, 3: 34}[tier]
        s += circle(176, 176, r, "#E0393E", 0) + circle(176, 176, r * .78, "#FF7A2E", 0) + circle(176, 176, r * .54, "#FFD23F", 0) + circle(176, 176, r * .3, "#FFFFFF", 0)
        s += "".join(group(rect(-4, -41, 8, 15, 2, k.K2, IN), 176, 176, a) for a in range(0, 360, 60))
    return s + (k.patch(212, 214, 32, 22, -45) if tier == 1 else "")
