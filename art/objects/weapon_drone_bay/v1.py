"""A drone hangar seen from above, with its hangars around the runway. One massive red armored casing with a thick metal edge stands in the
ship. In the middle, a big round landing pad, like the one of a helicopter: a large cream H in a cream circle, on a dark deck with a bolted metal edge.
From it, a launch runway with two metal rails and cream chevrons goes up and sticks out in space, the only part outside. The bay has
one hangar per drone to launch, each on its own tile: two closed armored red doors in a metal frame, with a warning strip. Between the pad and a hangar, the round drone sign: a drone on cream. No drone is visible: the game shows them once they fly.
It gains one hangar, and one tile, per tier. A solid machine: no light, no glass, nothing to fill.
Painted red, with edges, rails, door frames and bolts in the metal of the tier.
Separate part: the chevrons of the runway, which light up one after the other only at a launch.
T1: One hangar, a repair plate.
T2: Two hangars.
T3: Three hangars.
T4: Four hangars, stars inlaid between them and around the pad."""
from kit.shapes import *

# R: landing pad and foot of the runway, H: hangar
SHAPES = {
    "v1":  ("O/R/H", "O./R./HH", ".O./.R./HHH", ".O./HR./HHH"),
    "v2":  ("O./RH", "O../RHH",  "O../RHH/H..", "O../RHH/HH."),
    "v3":  (".O/HR", ".O./HRH",  ".O./HRH/.H.", "O../RH./HHH"),
    "v4":  ("O./RH", "O../RHH",  "O../RHH/..H", "O../RHH/H.H"),
    "v5":  ("O/R/H", "O./RH/H.", "O../R../HHH", "O../R.H/HHH"),
    "v6":  ("O./RH", "O./RH/.H", "O../RHH/.H.", "O../RHH/.HH"),
    "v7":  (".O/HR", "..O/HHR",  "..O/HHR/.H.", "..O/HHR/.HH"),
    "v8":  (".O/HR", "..O/HHR",  "..O/HHR/H..", "..O/HHR/H.H"),
    "v9":  (".O/HR", ".O/HR/H.", "..O/.HR/HH.", "..O/HHR/HH."),
    "v10": ("O/R/H", ".O/.R/HH", "..O/..R/HHH", "..O/.HR/HHH"),
    "v11": ("O./RH", "O./RH/H.", ".O./.RH/HH.", "..O/H.R/HHH"),
    "v12": ("O./RH", "O./RH/.H", "O./RH/HH",    ".O./.RH/HHH"),
    "v13": (".O/HR", ".O./HRH",  ".O./HRH/..H", ".O./HRH/.HH"),
    "v14": (".O/HR", ".O/HR/H.", ".O./HRH/H..", ".O./HRH/HH."),
    "v15": ("O/R/H", ".O/HR/.H", "O../RH./.HH", ".O./HRH/H.H"),
}


def draw(tier, shape):
    k = Kit(tier, "weapon")
    x, y = middle(shape, "R")
    s = k.chassis(shape) + k.ramp(x, {1: 44, 2: 30, 3: 16, 4: 3}[tier], y)
    s += "".join(k.hangar(*p) for p in spots(shape, "H"))
    s += k.sign("drone", *between(shape, "R", "H"), 23)
    for a, b, turn in joints(body(shape, "OR")):
        s += star(a, b, 13) if tier == 4 else ""
    return s + (k.patch(x + 34, y + 34, 24, 15, -45) if tier == 1 else "")
