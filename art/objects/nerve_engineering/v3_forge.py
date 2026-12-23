"""A forge in the shape of a cross. In the center, a round furnace seen from above with burning coal and a
bolted ring. On the right, a big anvil on a wooden block with a hammer. On the left, a round wooden
water barrel with tongs. At the top, a crate full of coal. At the bottom, a big leather bellows blows
toward the fire. A small violet work lamp near the anvil.
T1: Weak fire, a cracked furnace held by a repair plate, little coal.
T2: A good fire, a hot metal bar on the anvil.
T3: White-hot fire, a gear on the anvil.
T4: A captured star burns in the furnace, a small star is being forged, small stars replace the coal."""
from kit.shapes import *

SHAPE = [".X.", "XXX", ".X."]


def draw(tier):
    k = Kit(tier)
    w0, w1, w2 = k.wood
    s = k.pipe("M90 176H262", 15, k.trim) + k.pipe("M176 80V270", 20, k.trim)
    # Coal crate.
    s += rect(134, 6, 84, 80, 6, w1, OUT) + rect(143, 15, 66, 62, 3, k.M0, IN)
    coal = [(156, 30), (176, 26), (196, 31), (160, 48), (180, 46), (198, 52), (157, 65), (176, 64), (195, 68)]
    for i, (x, y) in enumerate(coal[:4] if tier == 1 else coal):
        s += big_star(x, y, 10) if tier == 4 else path(f"M{x-9} {y+2}L{x-4} {y-8}L{x+6} {y-7}L{x+10} {y+2}L{x+3} {y+9}L{x-6} {y+8}Z", "#3B3540", IN) + path(f"M{x-4} {y-4}L{x+3} {y-3.5}", w=2, stroke="#8B8496")
    s += k.bolts([(139, 11), (213, 11), (139, 81), (213, 81)], 3)
    # Bellows.
    s += path("M166 262H186L190 278H162Z", k.K2, OUT * .85) + path("M162 276H190L214 332Q176 352 138 332Z", LEATHER, OUT)
    s += path("M156 291Q176 299 196 291M150 305Q176 315 202 305M144 319Q176 332 208 319", w=2.6, stroke="#5B3018") + path("M170 280L156 328", w=3, stroke="#B87A4E")
    s += rect(168, 326, 16, 21, 5, w2, OUT * .85) + k.bolts([(166, 281), (186, 281)], 2.6)
    # Furnace.
    f = 176
    s += k.ring(f, f, 60, 18, 3.6, 7) + circle(f, f, 44, "#4A1512", OUT)
    if tier == 4:
        s += circle(f, f, 40, "#157A9E", 0) + circle(f, f, 31, "#35C9EE", 0) + big_star(f, f, 42)
    else:
        z = {1: .8, 2: 1.12, 3: 1.32}[tier]
        s += burst(f, f, 32 * z, 23 * z, 9, "#E0393E", IN) + burst(f, f, 24 * z, 16 * z, 9, "#FF7A2E", 0, 10) + burst(f, f, 17 * z, 10 * z, 7, "#FFD23F" if tier < 3 else "#FFFFFF", 0)
        s += "".join(circle(x, y, 6.5, INK, 0) for x, y, _ in around(f, f, 35, 7, 12))
    # Anvil.
    a = circle(174, 52, 42, w1, OUT) + circle(174, 52, 32, "none", 1.7, w0) + circle(174, 52, 22, "none", 1.7, w0) + circle(174, 52, 39, "none", 4, k.K2)
    a += path("M134 52Q148 36 162 36H206V68H162Q148 68 134 52Z", k.M2, OUT) + path("M152 43H202", w=3.4, stroke=k.M4) + rect(192, 44, 8, 8, 1, k.M0, IN)
    a += {1: "", 2: rect(150, 52, 40, 8, 3, "#FF7A2E", IN) + rect(152, 53.5, 18, 3, 1.5, "#FFE08A", 0), 3: k.gear(172, 53, 15, 8, .3), 4: big_star(172, 53, 17)}[tier]
    a += group(rect(-3.5, 0, 7, 34, 3, w2, IN) + rect(-15, -9, 30, 14, 3, k.M3, OUT * .8), 196, 64, 28) + k.bottled_star(146, 82, 8, "nerve", 3)
    s += group(a, 130, 124)
    # Water barrel and tongs.
    s += circle(48, 176, 42, w1, OUT) + circle(48, 176, 39, "none", 4, k.K2) + circle(48, 176, 30, "#157A9E", IN) + circle(48, 176, 26, "#35C9EE" if tier > 1 else "#5E97A6", 0) + path("M32 170Q40 164 48 170T64 170M38 184Q46 178 54 184", w=2.4, stroke="#B0F4FF")
    d = "M60 138Q52 166 66 204M74 140Q74 170 58 206"
    s += path(d, w=7.5) + path(d, w=4.2, stroke=k.M3) + k.bolt(64, 172, 3.6)
    return s + (k.patch(212, 214, 32, 22, -45) if tier == 1 else "")
