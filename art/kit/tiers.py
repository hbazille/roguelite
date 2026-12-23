"""Post-processing: turns a grey drawing into its T1, T2 or T3 version."""
import colorsys
import random

from .shapes import FAMILY, HALO, INK, K1, K2, K3, M0, M1, M2, M3, M4

# Main metal: recess, shadow, base, light, highlight. Trim: shadow, base, light.
METAL = {
    1: (("#2B211F", "#594842", "#806B60", "#A18B7C", "#BFA997"), ("#5E3320", "#9A5A38", "#C98A62")),   # rusty iron, dull copper
    2: (("#262C3F", "#68779A", "#AAB8CF", "#DAE3F0", "#FFFFFF"), ("#7E3218", "#C8622F", "#F5A271")),   # polished steel, copper
    3: (("#42220F", "#B8740F", "#F5B92E", "#FFDC6E", "#FFF8D2"), ("#8A2A18", "#D9532C", "#FFAE85")),   # gold, red copper
}
GLOW = {1: "0", 2: "0.22", 3: "0.5"}
SIZE = {1: .7, 2: .85, 3: 1}


def blots(seed, tile, count, low, high, color):
    """Irregular flat spots, repeated without visible seams."""
    rng = random.Random(seed)
    s = ""
    for _ in range(count):
        r = rng.uniform(low, high)
        x, y = rng.uniform(r * 1.6, tile - r * 1.6), rng.uniform(r * 1.6, tile - r * 1.6)
        for _ in range(4):
            s += f'<circle cx="{x + rng.uniform(-r, r):.1f}" cy="{y + rng.uniform(-r, r):.1f}" r="{r * rng.uniform(.45, .9):.1f}" fill="{color}"/>'
    return s


def pattern(name, base, spots, tile):
    return (f'<pattern id="{name}" width="{tile}" height="{tile}" patternUnits="userSpaceOnUse">'
            f'<rect width="{tile}" height="{tile}" fill="{base}"/>{spots}</pattern>')


def worn(color):
    """Old enamel: duller and darker."""
    r, g, b = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    return "#" + "".join(f"{round(c * 255):02X}" for c in colorsys.hsv_to_rgb(h, s * .82, v * .84))


def apply(svg, tier, treatment, width, height):
    """svg: content without its <svg> tag."""
    if treatment == "none":
        return svg
    if treatment == "size":
        k = SIZE[tier]
        svg = f'<g transform="translate({width * (1 - k) / 2} {height * (1 - k) / 2}) scale({k})">{svg}</g>'
        metal, trim = METAL[2]  # no rust on something that small
        for old, new in zip((M0, M1, M2, M3, M4, K1, K2, K3), metal + trim):
            svg = svg.replace(old, new)
        return svg.replace(HALO, GLOW[2])

    metal, trim = METAL[tier]
    defs = ""
    colors = dict(zip((M0, M1, M2, M3, M4, K1, K2, K3), metal + trim))
    if tier == 1:
        defs += pattern("rust1", metal[1], blots("a", 83, 4, 5, 9, "#7A3D22"), 83)
        defs += pattern("rust2", metal[2], blots("b", 71, 5, 4, 9, "#A8552C") + blots("c", 71, 4, 2, 4, "#C9743F"), 71)
        for family, (dark, base, _) in FAMILY.items():
            if f'fill="{base}"' in svg:
                defs += pattern(f"worn-{family}", worn(base), blots(family, 59, 4, 1.5, 3.4, metal[2]), 59)
                # Large painted areas are chipped, lines are only duller.
                svg = svg.replace(f'fill="{base}"', f'fill="url(#worn-{family})"')
            colors[base], colors[dark] = worn(base), worn(dark)
        svg = svg.replace(f'fill="{M1}"', 'fill="url(#rust1)"').replace(f'fill="{M2}"', 'fill="url(#rust2)"')
    for old, new in colors.items():
        svg = svg.replace(old, new)
    return (f"<defs>{defs}</defs>" if defs else "") + svg.replace(HALO, GLOW[tier])
