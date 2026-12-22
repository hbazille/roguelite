# Project: general context

Reference document, to be given as context before working on a specific part of the game. Game title: to be decided.

## 1. In one sentence
A 2D space roguelite in which you build your ship tile by tile and cross a dying galaxy to keep it from going dark, with a story at the heart of the game.

## 2. The initial idea
- An FTL with a much more substantial story.
- An alternative to current sci-fi games, which are mostly sandbox or focused on piloting.
- An element of chance, but a game with a real ending.

## 3. References

| Game | What we take from it |
|---|---|
| FTL | Sector jumps, ship management |
| Galaxy Trucker | Tile-based ship building |
| Cosmoteer, Space Haven | Modular ship, life on board |
| RimWorld | Crew management, scaled down |
| Hades, Returnal | Dying moves you forward |

## 4. Pillars
1. **The ship is built by the player**, and its layout must matter.
2. **The story is at the center.**
3. **Dying makes you progress**: you keep advantages and get further into the story.
4. **Localized damage**: each tile has its own integrity, with no global hull.

## 5. Universe and story (first draft)
- A distant robotic species is draining the energy from the galaxy's stars.
- The galaxy is in political chaos, with everyone defending their own interests.
- A small group of anarchists with no resources is trying to save it.
- They form a multi-species crew and look for a path to the center of the galaxy, which is hostile to everyone.
- On the map, stars gradually disappear, which reduces the possible jumps.

## 6. Structure of a run
- 5 sectors of increasing difficulty, with bosses.
- Each sector brings higher-tier tiles.
- A main quest and side quests, which grant temporary and permanent advantages (better starting tiles, modified draw probabilities).
- Idea: a "capsule of hope" sends the permanent upgrades to another galaxy after death.

## 7. Ship and crew
- Tile-based construction: living space, storage, weapons, propulsion, power, shields, hull, etc.
- Tiles can be damaged, with possible states (breached, impassable, disconnected, contaminated) and random defects.
- The environment affects the ship.
- Crew chosen by the player, with different advantages.
- **Functionality first**, then possibly life simulation (O2, CO2, temperature, food, toilets, sleep).

The detailed design of the tiles is handled separately, in several stages.

## 8. Art direction
2D, for readability. Idea: top-down view in understated pixel art.

## 9. Constraints
- Small team, limited budget, AI-assisted development.
- Local image generation (RTX 5070 Ti, 32 GB of RAM).
- **Don't be too ambitious.**
- Extensible code: being able to add a property (e.g. sleep) without rewriting everything.

## 10. Out of scope
Multiplayer, 3D, pure sandbox.

## 11. Development order
1. Core gameplay: tiles, sectors, characters, bosses.
2. Quests and side story.
3. Life simulation, if the rest works.

## 12. Open questions
- Combat: real time with pause, like FTL, or turn-based?
- After a victory: definitive ending, or replayability (several victories before the true ending, like Hades)?
- How can starting over be justified in the story (capsule, time loop, other)?
- Do you lose everything if the capsule is destroyed? Hugo is against this.
- Pixel art or a more modern style?
- Engine and language?
