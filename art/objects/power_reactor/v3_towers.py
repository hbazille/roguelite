"""A nuclear plant in the shape of a U. In the middle, a round bolted vessel open on a green glowing pool with
fuel rods. On each side, a turbine wound with a thick coil. At the top of each arm, a round cooling
tower seen from above, with cartoon white steam coming out.
T1: Three fuel rods, the right tower is cold and patched, without steam.
T2: Seven fuel rods, two steaming towers.
T3: Thirteen fuel rods, larger coils, gauges on the pipes, more steam.
T4: A captured star instead of the rods, a small star shines in the steam of each tower."""
from kit.shapes import *

SHAPE = ["X.X", "XXX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["power"]
    c, y0 = 176, 169
    s = k.pipe(f"M48 {y0}H304", 20, k.trim)
    for i, x in enumerate((48, 304)):
        s += k.pipe(f"M{x-18} 60V170", 12, k.trim) + k.pipe(f"M{x+18} 60V170", 12, k.trim)
        # Turbine.
        w = 62 + tier * 5
        s += rect(x - 42, y0 - w / 2 + 6, 84, w - 12, 9, k.M1, OUT) + k.coil(x, y0, 54, w, 4 + tier, 90)
        s += "".join(rect(x + d - 5, y0 - w / 2 - 2, 10, w + 4, 4, k.K2, IN) for d in (-37, 37))
        # Cooling tower.
        s += k.ring(x, 48, 44, 14, 2.8, 5) + circle(x, 48, 32, k.M0, OUT) + circle(x, 48, 26, "none", 2, k.M1)
        if tier == 1 and i:
            s += k.patch(x + 10, 52, 46, 26, -18)
            continue
        puffs = [(-9, 7, 13), (10, 9, 12), (0, -8, 15)] + [(14, -10, 9), (-15, -8, 9)] * (tier > 2)
        s += "".join(circle(x + a, 48 + b, r, "#FFFFFF", IN) for a, b, r in puffs) + "".join(circle(x + a, 48 + b, r - 1.5, "#FFFFFF", 0) for a, b, r in puffs)
        s += "".join(path(f"M{x+a-r*.5} {48+b+r*.3}Q{x+a} {48+b+r*.8} {x+a+r*.5} {48+b+r*.3}", w=1.6, stroke="#C9D3E4") for a, b, r in puffs[:2])
        if tier == 4:
            s += burst(x, 47, 21, 14, 8, base, IN) + big_star(x, 47, 19)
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
