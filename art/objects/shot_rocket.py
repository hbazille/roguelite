"""A fat little cream rocket flying up, red nose and fins, orange flame."""
from kit.shapes import *

PIXELS = (32, 80)
TREATMENT = "size"


def draw():
    return rocket(16, 30, 55, 18, flame=True)
