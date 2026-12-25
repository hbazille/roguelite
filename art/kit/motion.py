"""How separate parts behave: when they are visible, and how and when they move. One line per kind of part, copied into catalog.json.

Triggers: "always" never stops, even without energy. "powered" lasts as long as the machine is running. "action" becomes the `trigger` of the component,
in its properties.json (shoot, scan...): what it does at one moment, only while it is running. So a missile launcher has a ram that works all
the time, and a sleeve that jumps back only at a shot. A machine that just runs has "powered" as its trigger.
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
    "fan": ("always", "powered", {"type": "spin", "period": 1.4}),  # oxygen generators only: a fan blows air
    "gear": ("always", "action", {"type": "spin", "period": 2.4}),  # radar dish
    "wheel": ("always", "action", {"type": "spin", "period": 1.8}),  # hand wheel of the telescope
    "piston": ("always", "powered", {"type": "slide", "period": .9, "distance": 11}),  # cooling, fuel and foam pumps
    "ram": ("always", "powered", {"type": "slide", "period": 1.8, "distance": 14}),  # missile launchers, pushes the next missile
    "recoil": ("always", "action", {"type": "kick", "period": 1.2, "distance": 9}),  # sleeve around a missile tube
    "arms": ("always", "action", {"type": "spin", "period": 1.6}),  # sprinklers
    "reel": ("always", "action", {"type": "spin", "period": 2}),  # fire hoses, tapes of the hacking stations
    "sweep": ("always", "powered", {"type": "spin", "period": 3}),  # radar screens
    "orbit": ("always", "action", {"type": "spin", "period": 6}),  # dishes
    "coil": ("always", "action", {"type": "frames", "period": .4}),  # winding of the ion cannons
    "digits": ("always", "action", {"type": "frames", "period": 2.4}),  # rotors of the cipher machine
    "trace": ("always", "powered", {"type": "frames", "period": 1.2}),  # heartbeat of the infirmaries
    "claw": ("always", "powered", {"type": "sway", "period": 3, "angle": 5}),  # surgeon arms
    "chevron": ("always", "action", {"type": "chase", "period": .9, "opacity": [.2, 1]}),  # runway of the drone bays
    "lamp": ("action", "action", {"type": "chase", "period": 1.2, "opacity": [.15, 1]}),  # hacking stations, buttons of the bridges
    "lens": ("powered", "powered", pulse(.35, 1.1)),  # hacking stations
    "star": ("powered", "powered", pulse(.6, 3)),  # bottled stars
    "plant": ("always", "always", {"type": "sway", "period": 4, "angle": 6}),  # greenhouses
    "bubble": ("powered", "powered", {"type": "rise", "period": 3.2}),  # oxygen generators, healing pods
    "light": ("action", "action", pulse(.6, 1.8)),  # reactors, lens of the telescope
    "flame": ("action", "action", {"type": "flicker", "period": .35, "scale": [.82, 1.1]}),  # engines
    "spark": ("action", "action", {"type": "blink", "period": .3}),  # tip of the ion cannons
    "crystal": ("action", "action", pulse(.1, .4)),  # tip of a gun
    "charge": ("level", "always", pulse(.72, 2.4)),  # batteries, shields
    "dome": ("level", "always", pulse(.72, 2.4)),  # shields: not a charge, lit with the first one
    "emitter": ("level", "always", pulse(.6, 2.4)),  # shields
    "fire": ("always", "always", {"type": "frames", "period": .8}),  # tile on fire
    "arc": ("always", "always", {"type": "blink", "period": .9}),  # ionized tile
    "cure": ("always", "always", {"type": "rise", "period": 1.6, "distance": 62}),  # crosses around someone who is healed
    # Someone of the crew: the game paints the suit. Each pose gives its own period.
    "suit": ("always", "always", {"type": "frames", "period": .8}),
    "figure": ("always", "always", {"type": "frames", "period": .8}),
    # Still parts: something that must stay above a moving part, and stored items.
    "cover": ("always", None, None),
    "crate": ("level", None, None),
}
# On as soon as the level is 1: not a charge.
LIGHTS = {"dome"}


def behavior(kind, trigger, extra):
    """The fields of a part in the JSON. `trigger` is the one of the component, `extra` completes the animation."""
    visible, when, animation = MOTION[kind]
    data = {"visible": trigger if visible == "action" else visible}
    if animation:
        data["animation"] = {"type": animation["type"], "trigger": trigger if when == "action" else when} | animation | extra
    return data
