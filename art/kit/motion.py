"""How separate parts behave: when they are visible, and how and when they move. One line per kind of part, copied into catalog.json.

Triggers: "always" never stops. "work" becomes the `trigger` of the component, in its properties.json (shoot, thrust, scan...).
A part that is visible on "level" is there when the level (charges, stored items) reaches the `level` of its place.
"""

# Types of animation. Times are in seconds. `phase` of a place (0 to 1) shifts it in the loop.
#   spin     one turn clockwise every `period`
#   sway     swings `angle` degrees on each side
#   pulse    opacity goes from the second value to the first one, and back
#   chase    the same, but one place after the other, with their phases
#   blink    appears and disappears by jerks
#   flicker  length changes between two scales; the top edge does not move
#   rise     goes up by `distance` px, then starts again; fades in and out
#   slide    goes back by `distance` px and returns, smoothly
#   kick     jumps back by `distance` px, then returns slowly: a recoil
#   frames   the image is a strip of `count` frames, side by side; `size` is one frame
def pulse(low, period):
    return {"type": "pulse", "period": period, "opacity": [low, 1]}


MOTION = {  # kind: (visible, trigger of the movement, animation)
    "fan": ("always", "work", {"type": "spin", "period": 1.4}),
    "gear": ("always", "work", {"type": "spin", "period": 2.4}),
    "wheel": ("always", "work", {"type": "spin", "period": 1.8}),
    "piston": ("always", "work", {"type": "slide", "period": .9, "distance": 11}),
    "ram": ("always", "work", {"type": "slide", "period": 1.8, "distance": 14}),
    "recoil": ("always", "work", {"type": "kick", "period": 1.2, "distance": 9}),
    "arms": ("always", "work", {"type": "spin", "period": 1.6}),
    "reel": ("always", "work", {"type": "spin", "period": 2}),
    "sweep": ("always", "work", {"type": "spin", "period": 3}),
    "orbit": ("always", "work", {"type": "spin", "period": 6}),
    "coil": ("always", "work", {"type": "frames", "period": .4}),
    "trace": ("always", "work", {"type": "frames", "period": 1.2}),
    "helm": ("always", "work", {"type": "sway", "period": 5, "angle": 35}),
    "claw": ("always", "work", {"type": "sway", "period": 3, "angle": 5}),
    "chevron": ("always", "work", {"type": "chase", "period": .9, "opacity": [.2, 1]}),
    "lamp": ("always", "work", {"type": "chase", "period": 1.2, "opacity": [.15, 1]}),
    "lens": ("always", "work", pulse(.35, 1.1)),
    "star": ("always", "always", pulse(.6, 3)),
    "plant": ("always", "always", {"type": "sway", "period": 4, "angle": 6}),
    "bubble": ("always", "always", {"type": "rise", "period": 3.2}),
    "light": ("work", "work", pulse(.6, 1.8)),
    "flame": ("work", "work", {"type": "flicker", "period": .35, "scale": [.82, 1.1]}),
    "spark": ("work", "work", {"type": "blink", "period": .3}),
    "crystal": ("work", "work", pulse(.1, .4)),
    "charge": ("level", "always", pulse(.72, 2.4)),
    "dome": ("level", "always", pulse(.72, 2.4)),
    "emitter": ("level", "always", pulse(.6, 2.4)),
    "fire": ("always", "always", {"type": "frames", "period": .8}),
    "arc": ("always", "always", {"type": "blink", "period": .9}),
    # Still parts: something that must stay above a moving part, and stored items.
    "cover": ("always", None, None),
    "crate": ("level", None, None),
    "missile": ("level", None, None),
    "drone": ("level", None, None),
}
# On as soon as the level is 1: not a charge.
LIGHTS = {"dome"}


def behavior(kind, trigger, extra):
    """The fields of a part in the JSON. `trigger` is the one of the component, `extra` completes the animation."""
    visible, when, animation = MOTION[kind]
    data = {"visible": trigger if visible == "work" else visible}
    if animation:
        data["animation"] = {"type": animation["type"], "trigger": trigger if when == "work" else when} | animation | extra
    return data
