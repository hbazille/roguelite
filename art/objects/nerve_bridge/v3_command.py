"""A command room with two seats, on a square of four tiles. A wooden desk with a metal edge along the top, with
a round radar on the left, a round star chart on the right and a ship's wheel in the middle. Below, two
violet leather armchairs side by side.
T1: The star chart is dead, the second seat is a wooden crate.
T2: Two screens, two gauges, two armchairs.
T3: Four gauges, a golden edge.
T4: A captured star in the wheel, constellations on the desk, two winged thrones."""
from kit.shapes import *

SHAPE = ["XX", "XX"]


def draw(tier):
    k = Kit(tier)
    w0, w1, w2 = k.wood
    desk = "M5 24Q5 5 24 5H200Q219 5 219 24V80Q219 92 207 92H17Q5 92 5 80Z"
    s = path(desk, w1, OUT) + path("M16 14H208", w=2, stroke=w2) + path("M12 32H212M12 66H212", w=1.5, stroke=w0) + path(desk, "none", 8) + path(desk, "none", 5, k.M2) + path(desk, "none", 1.4, k.M4)
    s += k.radar(43, 46, 28)
    s += k.star_chart(181, 46, 28) if tier > 1 else circle(181, 46, 28, k.K2, OUT) + circle(181, 46, 22, k.M0, IN) + path("M169 34L180 45L174 52L191 60", w=2, stroke=k.M3)
    s += k.gauge(80, 22, 8, -40) + k.gauge(144, 22, 8, 40)
    if tier > 2:
        s += k.gauge(80, 80, 7, 10) + k.gauge(144, 80, 7, 80)
    if tier == 4:
        s += k.constellation([(18, 82), (34, 78), (52, 84)], 4.5) + k.constellation([(172, 84), (190, 78), (206, 82)], 4.5)
    s += k.wheel(112, 52, 21) + k.armchair(55, 170, .88)
    if tier == 1:
        return s + rect(136, 136, 68, 68, 4, w1, OUT) + "".join(path(f"M138 {y}H202", w=1.7, stroke=w0) for y in (153, 170, 187)) + path("M140 140L200 200", w=9) + path("M140 140L200 200", w=5.6, stroke=w2)
    return s + k.armchair(169, 170, .88)
