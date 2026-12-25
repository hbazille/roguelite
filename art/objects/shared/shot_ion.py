"""A ball of cyan electricity, white in the center, with ink outline.
T1: A small ball with five weak spikes.
T2: A larger ball with eight spikes.
T3: A full-size ball with ten spikes and a bright core.
T4: A whole star wrapped in a thin pale starlight ring."""
from kit.shapes import *

PIXELS, SCALE = (106, 106), 2.2


def draw(tier):
    _, base, light = FAMILY["shield"]
    big, small, spikes = {1: (15, 8, 5), 2: (19, 10, 8), 3: (22, 13, 10), 4: (22, 14, 8)}[tier]
    s = burst(24, 24, big, small, spikes, base, OUT * .85) + circle(24, 24, small, light, 0)
    if tier < 4:
        return group(s + star(24, 24, 5 + tier * 2.4), scale=SCALE)
    ring = 'cx="0" cy="0" rx="20" ry="7" fill="none"'
    s += big_star(24, 24, 17) + group(f'<ellipse {ring} stroke="{INK}" stroke-width="4.6"/><ellipse {ring} stroke="#EDE6FF" stroke-width="2.2"/>', 24, 24, -30)
    return group(s, scale=SCALE)
