"""A ship reactor in the shape of a U. In the middle, a round bolted vessel open on a green glowing pool with
fuel rods. On each side, a generator wound with a thick coil. At the top of each arm, a round cooling
turbine seen from above: a bolted ring with large metal fan blades over a green glow.
T1: Three fuel rods, the right turbine is broken and closed by a repair plate.
T2: Seven fuel rods, two turbines with six blades.
T3: Thirteen fuel rods, larger coils, gauges on the pipes, turbines with seven blades.
T4: A captured star instead of the rods, and a small one as the hub of each turbine."""
from kit.shapes import *

SHAPE = ["X.X", "XXX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    c, y0 = 176, 169
    s = k.pipe(f"M48 {y0}H304", 20, k.trim)
    for i, x in enumerate((48, 304)):
        s += k.pipe(f"M{x-18} 60V170", 12, k.trim) + k.pipe(f"M{x+18} 60V170", 12, k.trim)
        # Generator.
        w = 62 + tier * 5
        s += rect(x - 42, y0 - w / 2 + 6, 84, w - 12, 9, k.M1, OUT) + k.coil(x, y0, 54, w, 4 + tier, 90)
        s += "".join(rect(x + d - 5, y0 - w / 2 - 2, 10, w + 4, 4, k.K2, IN) for d in (-37, 37))
        # Cooling turbine.
        s += k.ring(x, 48, 44, 14, 2.8, 5) + circle(x, 48, 32, k.M0, OUT) + circle(x, 48, 26, "none", 2, k.M1)
        if tier == 1 and i:
            s += k.patch(x + 10, 52, 46, 26, -18)
            continue
        blades = {1: 5, 2: 6, 3: 7, 4: 8}[tier]
        s += circle(x, 48, 27, dark, 0) + circle(x, 48, 15, base, 0)
        s += "".join(group(path("M0 0Q-13 -12 -7 -29Q5 -30 9 -26Q0 -14 0 0Z", k.M2, IN), x, 48, 360 * j / blades) for j in range(blades))
        s += k.bottled_star(x, 48, 10, "power", 3) if tier == 4 else k.dome(x, 48, 9, k.trim)
    # Vessel.
    s += k.ring(c, y0, 51, 16, 3.4, 6) + circle(c, y0, 37, dark, OUT) + circle(c, y0, 33, base, 0, extra=f'opacity="{.55 if tier == 1 else 1}"')
    if tier == 4:
        return s + circle(c, y0, 27, light, 0) + burst(c, y0, 25, 17, 8, light, IN) + big_star(c, y0, 24)
    rods = {1: [p[:2] for p in around(c, y0, 13, 3)], 2: [(c, y0)] + [p[:2] for p in around(c, y0, 19, 6)],
            3: [(c, y0)] + [p[:2] for p in around(c, y0, 13, 6)] + [p[:2] for p in around(c, y0, 25.5, 6, 30)]}[tier]
    r = 6 if tier < 3 else 5.6
    for i, (x, y) in enumerate(rods):
        s += circle(x, y, r, k.K2, IN) + path(f"M{n(x-3)} {n(y)}H{n(x+3)}M{n(x)} {n(y-3)}V{n(y+3)}", w=1.6) if i % 4 == 0 else circle(x, y, r, light, IN) + circle(x, y, r * .5, "#FFFFFF", 0)
    return s + (k.gauge(112, y0, 12, 40) + k.gauge(240, y0, 12, -20) if tier == 3 else "")
