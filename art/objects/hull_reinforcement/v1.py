"""A reinforcement of the hull seen from above. It fills one tile at the edge of the ship; the tile in front of it, at the top, is
empty space and nothing is drawn there: it only forces the reinforcement to face space. Along the front edge, a thick armored
plate in the shape of a wide blunt arrowhead, with huge rivets, takes the shots. Behind it, two short hydraulic jacks absorb the shock,
fixed on a bolted anchor bar at the back.
T1: One dented plate with a badly fitted repair plate, one jack replaced by a wooden beam.
T2: Two layers of plates, two jacks.
T3: Three layers with bronze spikes on the front, a gauge between the jacks.
T4: One block of obsidian with a constellation, a captured star between the jacks."""
from kit.shapes import *

SHAPE = ["O", "X"]


def draw(tier):
    k = Kit(tier)
    s = ""
    # Jacks, on the anchor bar.
    for side in (-1, 1):
        x = 48 + side * 29
        if tier == 1 and side == 1:
            s += group(rect(-7, -22, 14, 44, 3, k.wood[1], IN * 1.3) + path("M-2 -16V16", w=2, stroke=k.wood[2]), x, 188, 6)
            continue
        s += rect(x - 5, 165, 10, 30, 2, k.K3, IN) + rect(x - 9, 184, 18, 24, 4, k.M1, OUT * .85) + rect(x - 5, 188, 4, 14, 1.5, k.M3, 0)
    s += path("M10 202H86L93 208V221H3V208Z", k.M1, OUT) + rect(9, 206, 78, 6, 2, k.M2, 0) + k.bolts([(12, 214), (84, 214)] + ([(48, 214)] if tier < 3 else []), 3.6)
    # Armored plate, along the edge.
    top = 137 if tier == 3 else 130
    if tier == 3:
        for x, y in ((48, 137), (20, 146), (76, 146)):
            s += path(f"M{x-8} {y+8}L{x} {y-8}L{x+8} {y+8}Z", k.K2, OUT * .8)
    layers, step = {1: (1, 0), 2: (2, 14), 3: (3, 11), 4: (1, 0)}[tier]
    deep = {1: 40, 2: 28, 3: 22, 4: 42}[tier]
    for i in reversed(range(layers)):
        y, h = top + i * step, 45 - i * 4
        s += path(f"M48 {y}L{48+h} {y+13}V{y+deep}L{38+h} {y+deep+7}L48 {y+deep-4}L{58-h} {y+deep+7}L{48-h} {y+deep}V{y+13}Z", k.M1, OUT)
        s += path(f"M48 {y+6}L{42+h} {y+17}V{y+deep-7}L48 {y+deep-17}L{54-h} {y+deep-7}V{y+17}Z", k.M2, 0, "none")
        s += path(f"M{55-h} {y+17}L48 {y+7}L{41+h} {y+17}", w=2.4, stroke=k.M4 if tier < 4 else k.M3)
    if tier == 1:
        s += k.bolts([(14, 154), (48, 146), (14, 166)], 4.4) + k.patch(72, 159, 32, 22, 10)
    elif tier == 4:
        s += k.constellation([(12, 160), (24, 148), (37, 158), (48, 142), (60, 158), (73, 148), (84, 160)], 6) + k.bottled_star(48, 190, 10, "shield", 4)
    else:
        s += k.bolts([(12, top + 20), (84, top + 20), (48, top + 13)], 4.4)
    return s + (k.gauge(48, 198, 11, 40) if tier == 3 else "")
