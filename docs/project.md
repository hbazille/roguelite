# Project: general context

Reference document, to be given as context before working on a specific part of the game. Game title: to be decided.

## 1. In one sentence
A 2D steampunk cartoon space roguelite in which you build your ship tile by tile and cross a dying galaxy to keep it from going dark, with a story at the heart of the game.

## 2. The initial idea
- An FTL with a much more substantial story.
- An alternative to current sci-fi games, which are mostly sandbox or focused on piloting.
- An element of chance, but a game with a real ending.

## 3. References

| Game | What we take from it |
|---|---|
| FTL | Sector jumps, ship management |
| Galaxy Trucker | Building a ship piece by piece, without its matching puzzle |
| Cosmoteer, Space Haven | Modular ship, life on board |
| RimWorld | Crew management, scaled down |
| Hades, Returnal | Dying moves you forward |

## 4. Pillars
1. **The ship is built by the player**, and its layout must matter.
2. **The story is at the center.**
3. **Dying makes you progress**: you keep advantages and get further into the story.
4. **Localized damage**: each tile and each component has its own structure, with no global hull.

## 5. Universe and story (first draft)
- A distant robotic species is draining the energy from the galaxy's stars.
- The galaxy is in political chaos, with everyone defending their own interests.
- A small group of anarchists with no resources is trying to save it.
- They form a multi-species crew and look for a path to the center of the galaxy, which is hostile to everyone.
- On the map, stars gradually disappear, which reduces the possible jumps.

## 6. Structure of a run
Two modes, chosen on the title:
- **Arcade** (name: **(proposal)**), playable now: the starter ship of the chosen difficulty, then battle after battle, each enemy stronger, until the ship is lost. No story and no end. It is saved by itself, and resumed from the title.
- **Story**, to come: the rest of this section.

- 5 sectors of increasing difficulty, with bosses.
- Each sector brings higher-tier components (T1 to T3). T4 is legendary.
- At each jump, new tiles and components are offered for sale. What is not bought is lost: no offer can be held.
- A main quest and side quests, which grant temporary and permanent advantages (better starting components, modified offer probabilities).
- Idea: a "capsule of hope" sends the permanent upgrades to another galaxy after death.

## 7. Ship and crew
- The player buys identical white tiles to enlarge the ship. They serve as corridors and living space.
- Weapons and technical components, in shapes of a few tiles (cross, T, L...), are bought and placed on them. Each one exists in several geometries, and gets larger with its tier.
- Only space and money limit construction. Any component fits next to any other.
- Walls and doors (T1 to T4) separate areas, a better hull protects the outside of the ship.
- The crew works on machines, repairs and fights fires. Without it, the ship is lost.
- After a battle, the winner takes a component of the other ship, or scrap, which buys tiles and a better hull, with some of its missiles and drones. It takes nothing if the reactor of the other ship exploded. Then it builds, and jumps to the next battle. A ship in trouble can flee by a jump.
- Tiles can be damaged, with possible states (breached, on fire, disconnected, contaminated) and random defects.
- The environment affects the ship.
- Crew chosen by the player, with different advantages.
- **Functionality first**, then possibly life simulation (O2, CO2, temperature, food, toilets, sleep).

Details: [tiles.md](tiles.md) for the ship, [weapons.md](weapons.md) for combat.

## 8. Art direction
2D top-down view, for readability. **Steampunk and cartoon**: chunky machines running on bottled starlight, thick ink outlines, flat colors. Massive machines in the spirit of Galaxy Trucker. The color of the body gives the family of a component, the metal of its trims and its parts give its tier. Full rules in [tiles.md](tiles.md), section 7.

## 9. Constraints
- Small team, limited budget, AI-assisted development.
- Images are drawn as code, with no image generator.
- The game is written in TypeScript with PixiJS, with no graphic editor. See [game/README.md](../game/README.md).
- **Don't be too ambitious.**
- Extensible code: being able to add a property (e.g. sleep) without rewriting everything.

## 10. Out of scope
Multiplayer, 3D, pure sandbox.

## 11. Development order
1. Core gameplay: tiles, sectors, characters, bosses.
2. Quests and side story.
3. Life simulation, if the rest works.

## 12. Open questions
- After a victory: definitive ending, or replayability (several victories before the true ending, like Hades)?
- How can starting over be justified in the story (capsule, time loop, other)?
- Do you lose everything if the capsule is destroyed? Hugo is against this.
