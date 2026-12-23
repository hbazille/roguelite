"""Three big round glass accumulators set in an L, like old laboratory jars seen from above. Green
glowing liquid inside, a thick copper collar, a steel cap with a terminal. Short steel cradles
and leather-covered cables join the jars. A lightning bolt is painted on the corner one.
T1: Liquid almost empty and dark, a cracked glass held by a repair plate.
T2: Liquid half full, clean steel caps.
T3: Full bright liquid with bubbles, gauges on the caps, double cables.
T4: Small captured stars float in the jars, tied by golden lines like a constellation."""
from kit.shapes import *

SHAPE = ["X.", "XX"]
JARS = [(48, 48), (48, 176), (176, 176)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    s = k.beam(26, 60, 13, 110) + k.beam(57, 60, 13, 110) + k.beam(60, 154, 110, 13) + k.beam(60, 185, 110, 13)
    for i, (x, y) in enumerate(JARS):
        s += k.ring(x, y, 45, 12, 2.8, 5)
        s += circle(x, y, 35, dark, OUT)
        r = {1: 19, 2: 27, 3: 32, 4: 32}[tier]
        s += circle(x, y, r, base, 0, extra='opacity=".7"' if tier == 1 else "")
        if tier > 1:
            s += circle(x, y, r * .74, light, 0, extra=f'opacity="{.25 * tier}"')
        if tier == 3:
            s += "".join(circle(x + a, y + b, c, "#FFFFFF", 0) for a, b, c in ((-22, 8, 3), (-12, 22, 2.4), (20, 16, 3.4), (22, -10, 2.2), (4, -25, 2.6)))
        if tier == 4:
            s += big_star(x, y, 27)
        s += path(f"M{x-25} {y-8}A26 26 0 0 1 {x-8} {y-25}", w=4, stroke="#FFFFFF", extra='opacity=".85"')
    # Cables between the terminals.
    lines = ["M48 48Q64 112 48 176", "M48 176Q112 160 176 176"]
    if tier == 3:
        lines += ["M48 48Q32 112 48 176", "M48 176Q112 192 176 176"]
    if tier < 4:
        s += "".join(cable(d, k.K2 if tier == 3 else LEATHER, 5) for d in lines)
        for i, (x, y) in enumerate(JARS):
            s += k.dome(x, y, 14) + (k.gauge(x, y, 11, 50) if tier == 3 and i != 1 else k.bolt(x, y, 5))
        s += circle(48, 176, 16, k.M2, IN) + bolt_sign(48, 176, .85, YELLOW)
    else:
        s += path("M48 78V146M78 176H146", w=4.4) + path("M48 78V146M78 176H146", w=2, stroke=k.K3) + star(48, 112, 9) + star(112, 176, 9)
    if tier == 1:
        s += path("M192 152L184 164L194 168L188 178", w=2, stroke="#FFFFFF") + k.patch(200, 198, 28, 20, -40)
    return s
