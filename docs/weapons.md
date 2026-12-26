# Weapons

How weapons behave in combat. Ship, tiles and components: [tiles.md](tiles.md). They can all be tried in the game: Development, Ship test, then Battle.

Rules without a mark are decided. **(proposal)** marks what was added to complete them. All numbers are placeholders until balancing; they are in `game/src/data/`: `components.json`, `combat.json`, `crew.json` and `cargo.json`.

## 1. Overview

| | Ion | Laser | Rocket | Drone |
|---|---|---|---|---|
| Role | Opens the shield | Main damage | Bypasses the shield | Protects the ship from rockets |
| Against the shield | Stopped by it, but each shot turns off 1 level for a moment | Each active level takes 1 power, and stays on | Ignores it | - |
| Can target | Any tile | Any tile | Any tile, and the side it comes from | Incoming rockets |
| Can be avoided | No **(proposal)** | No **(proposal)** | Dodged by the engines, shot down by drones | - |
| Damages components | No | Yes | Yes | No |
| **Destroys the floor** | No | **Never** | **Yes, the only one** | No |
| Hurts crew | No | Yes | No **(proposal)** | No |
| Turns components off | Yes, 1 level per shot, never the reactor | No | No | No |
| Can cause | - | Fire | Breach | - |
| Uses | Energy | Energy | Energy and rockets | Energy and drones |
| A better tier gives | More shots **(proposal)** | More power, more tiles | A stronger rocket, never more of them | More drones |

Combat runs in **real time**, since weapons are timed in seconds. The player stops time whenever they want, and still gives orders, as in FTL. **A battle starts paused.**

**A ship loses when its whole crew is dead, or when its reactor is destroyed.** It has only one, and nobody can repair it during the battle. The two victories are not worth the same: section 12. A battle also ends when a ship jumps away: section 8. **A reactor cut off from the bridge is not destroyed**: the battle goes on.

Each weapon and each hacking station keeps its own target. The player shoots once at the right moment, or lets it shoot by itself each time it is ready **(proposal)**. **Lasers and ions never lack ammunition: every generated ship, like the starter ships, has at least one laser**, so that it is never left without anything to shoot. The player is advised to keep one, not forced to.

**A laser is a beam**: one line from the gun to the edge of the view, then from the edge of the view of the other ship to the impact. It lasts 1.2 s, and does its damage at the end. Ion shots and rockets fly: 1 s for an ion shot, 2 s for a rocket, and ion shots that leave together follow each other **(proposal)**. **What the shield stops ends on the shield**, a laser as an ion shot, not on the ship. **An ion shot lands before a laser that leaves with it**: shot together, the ion opens the shield for the laser. On Auto, an ion cannon shoots again just after the shield came back **(proposal)**: about 9 lasers of 10 get through a shield of the same tier. The beam is thin, and a little thicker at each tier.

## 2. Shield

The shield covers the whole ship and has **1 to 4 levels**, equal to the tier of the generator **(proposal)**.

- **Each active level takes 1 power from a laser, and loses nothing**: a laser never lowers a shield.
- **Only ion shots turn levels off.** The shield stops each one of them and loses 1 level: lightning runs over the bubble from where it was hit. A level comes back by itself after 4.5 seconds **(proposal)**.
- Rockets pass through.
- A damaged, disabled or unpowered generator gives no shield.
- Several generators add their levels, 4 at most **(proposal)**.
- How it looks: see the shield bubble in [tiles.md](tiles.md), section 7.

## 3. Ion

Fast fire that opens a short window for the other weapons.

| | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Shots at once **(proposal)** | 1 | 2 | 3 | 4 |
| Time between actions **(proposal)** | 5 s | 5 s | 5 s | 5 s |

1. The player targets any tile. As long as the shield has a level, it stops the shot and loses **1 level**, for 4.5 seconds.
2. **Without a shield, it ionizes the target tile**: the component there loses 1 level, for the same time. A T3 component works as a T2, a T1 stops. It keeps its share of energy **(proposal)**.
3. It never damages tiles or crew.
4. **The reactor is immune**: it can be aimed at, but nothing happens, and the player is told so.

*Example: 3 shots against 1 level of shield turn off the shield, then 2 levels of the target component.*

## 4. Laser

The main source of damage. A shield weakens it, or stops it.

| **(proposal)** | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Power | 1 | 2 | 3 | 4 |
| Tiles hit | 1 | 2 | 3 | 4 |
| Time between shots | 8.5 s | 8.5 s | 8.5 s | 8.5 s |

1. The player targets any tile. When a shot hits several tiles, they are in a straight line starting from the target, toward the side where there are the most components: nobody has to choose it **(proposal)**.
2. **Damage = power - active shield levels**, with a minimum of 0. At 0, the beam stops at the shield. The shield keeps its levels (section 2).
3. This damage applies on each tile hit: to the component there, and to the crew, 15% of its health per point **(proposal)**.
4. **A laser never destroys the floor.** It breaks components and may start fires; on bare floor, it only hurts the crew and may start a fire.
5. On each tile it reaches through the shield, it has a chance to **start a fire**: 15% **(proposal)**.

*Example: a T2 laser against 1 level of shield hits as a T1 laser, and the shield still has its level.*

## 5. Rocket

Reliable damage against the outline of the ship, limited by its ammunition.

| **(proposal)** | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Damage to a component | 3 | 4 | 5 | 6 |
| Time between shots | 18 s | 18 s | 18 s | 18 s |

**A launcher always fires one rocket, and uses one, whatever its tier.** A better launcher fires a more advanced rocket, with its own image. What it does to a tile depends on its tier and on the tier of the hull, which is the one of the whole floor:

| Rocket, compared to the hull | Part of the tile destroyed |
|---|---|
| At least 1 tier above | **100%**: the tile is torn off at once |
| Same tier | **50%** |
| Below | Half as much for each tier: 25%, 12.5%... **(proposal)** |

Someone at the launcher gives it 1 more level, so a rocket 1 tier better.

1. The player targets **any tile, then the side the rocket comes from**: a first click marks the tile. The enemy ship then gets dark, and four large arrows around it ask for the side. The one pointed at turns red and shows the tile that would really be hit; a click on it, or anywhere on that side, confirms. Nothing is chosen in advance. The rocket flies **in a straight line from the edge of the ship**.
2. **It explodes on the first tile on its way.** To reach the inside, rockets first dig through what is in front. **Each rocket goes through the hole of the last one and hits the next tile**, even beyond the chosen tile.
3. It ignores the shield.
4. **It destroys the floor, and nothing else does**: it damages the component and, apart, the tile under it (table above). **A machine that lost a part of its floor stops**, until the crew lays it again and repairs the machine. **Once all its floor is gone, it goes to the reserve at once**: it is out of the battle, and is placed again after it ([tiles.md](tiles.md), section 5).
5. It has a chance to **open a breach** where it explodes: 30% **(proposal)**.
6. The ship can dodge it (section 8). If it does not, drones can shoot it down before it lands (section 6).
7. Rockets are kept in the storage slots of the ship, one per shot. Without rockets in stock, the launcher does not fire.

## 6. Drone

Drones defend the ship that carries them. Once launched, they need no orders.

| | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Drones | 1 | 2 | 3 | 4 |
| Time before the next target, per drone **(proposal)** | 6 s | 6 s | 6 s | 6 s |

1. **Launching uses drones from the storage, one per level of the bay.** The bay needs 6 s to get ready **(proposal)**. When its level rises, it can launch one more.
2. Each drone that is ready shoots at the incoming rocket **just before it lands**, one after the other until it is destroyed, then needs a moment before the next one. A rocket shot down bursts beside the ship, before it touches it. **A drone has the level of its bay**, and what it does depends on the tier of the rocket:

   | Rocket, compared to the drone | Destroyed by one shot | Shots needed |
   |---|---|---|
   | Same tier, or below | 100% | 1 |
   | 1 tier above | **50%** | 2 |
   | 2 tiers above | 25% | 4 |
   | 3 tiers above | 12.5% | 8 |

   A rocket that is not destroyed does all its damage, and the shots are spent **(proposal)**.
3. If the drone bay is unpowered, damaged, ionized or hacked, its drones wait. **If it is switched off or broken, they are lost**, and they are not recovered after the battle **(proposal)**.

*Example: 1 T1 drone against a T2 rocket does not stop it, 2 T1 drones do. 1 drone against 2 launchers that shoot together lets one rocket through.*

## 7. Damage, fire and breach

1. **Only rockets destroy the floor.** Lasers and fire break the components, never the tile under them.
2. **A damaged component stops until it is fully repaired**, whatever hit it: laser, rocket or fire. The reactor alone goes on. While it is stopped, its energy goes to those that wait.
3. **A component can always be repaired, except the reactor**, even broken, as long as it keeps a tile of its floor. **The crew always mends the floor under it first**, lost or only damaged, then the machine: beside it, they reach all its tiles. A storage still loses its content.
4. **Fire burns on any tile, even under a component.** It takes 0.15 points per second from the component there, however many of its tiles burn **(proposal)**: about 1 point when someone comes at once, enough to break any T1 component, even the reactor, when it is forgotten. The crew always puts out the fire first, then repairs. It also hurts whoever stands in it, or puts it out by hand. On each tile, it goes out by itself after 60 s. A fire extinguisher puts it out on its effect tiles: a radius that grows with the tier, then the whole ship. Someone of the crew can also put it out by hand, more slowly: **from beside a component, they put out the whole component at once**, in the time of one tile. Without air, it goes out in a few seconds **(proposal)**.
5. **Fire spreads** to the tiles beside it, slowly enough to always end **(proposal)**. **Walls slow it down, but in the end it goes through.** They hold longer with their tier; a closed door holds half as long as a wall, an open one does not hold at all **(proposal)**.
6. **Each tile has its own oxygen**, which flows between tiles with no wall nor closed door between them **(proposal)**. The oxygen generators make it rise in the whole ship at a certain speed, more with their tier. Under 50%, the crew on the tile gets hurt.
7. **Breach**: the air of the tile leaks out until it is repaired. The more breaches, the faster the oxygen goes down.
8. **A room open to space is even worse.** It happens when a tile is destroyed: every room with a side on the hole, without a wall nor a closed door, loses its air. Closing a door saves the others.
9. **An open door of the hull empties its whole room**, by choice this time: it is how to blow out a fire without an extinguisher ([tiles.md](tiles.md), section 3). The air then comes back slowly, or at once from the next room when an inner door opens.
10. Repairing a tile closes its breach, puts out its fire and mends the walls around it **(proposal)**.

## 8. Jump and evasion

1. **Each engine carries a number of tiles**, more with its tier: 30, 60, 90, 120 **(proposal)**. The ship can jump when its engines carry all its tiles.
2. **What the engines can carry on top of that helps to dodge rockets**: 10% for each time they could carry the ship again, **50% at most**. Lost tiles still count: a ship does not dodge better because it was damaged.
3. Without a working bridge, there is no jump and no evasion.
4. **A ship can flee a battle by jumping.** It gets ready for 15 s, or 10 s with someone on the bridge, while the battle goes on, and stops if it can no longer jump **(proposal)**. Nobody wins, and there is nothing to take.
5. **An enemy that is losing may offer money and scrap for its life**, once, and the battle waits for the answer. If the player accepts, it leaves and pays. If not, it tries to jump away: when it succeeds, there is nothing to take. Breaking its engines or its bridge keeps it there.
6. It is losing when all its weapons that damage are broken, or when a third of its crew is left, after 45 s of battle. Then it gives up one time out of two, and fights to the end otherwise. An enemy that can no longer shoot at all always gives up **(proposal)**.
7. The ransom is about 25 money and 10 scrap per tier **(proposal)**: more money than a victory, but less scrap, and no component.

*Example: a ship of 30 tiles with two T1 engines carries 60 tiles. It jumps, and dodges 1 rocket out of 10. An engine lost, and it no longer dodges.*

## 9. Hacking

A hacking station takes control of the other ship, step by step. What counts is **the difference** between its strength, equal to its tier, and that of the enemy stations. Several stations add up, and a working bridge adds 1 to the defense **(proposal)**.

| Difference | What it can do |
|---|---|
| 0 or less | Nothing |
| 1 | Open and close the doors, those of the hull too |
| 2 | Also take 1 level from a component |
| 3, 4... | 2 levels, 3 levels..., on one component or several |

- **One action per turn.** Combat is in real time: a turn is the reload of the station, 15 s **(proposal)**. A door or a level takes one action, so they are taken one after the other.
- A component at level 0 stops. A level comes back after 22.5 s, and the component keeps its share of energy **(proposal)**.
- **The reactor is immune**: it can be aimed at, but nothing happens, and the player is told so.
- Hacking the enemy station lowers its defense.

## 10. Sensors

They show the enemy ship step by step, so every ship has some from the start. The best sensors of the ship count alone **(proposal)**.

| | What is seen |
|---|---|
| Without | The hull and the floor, in gray |
| T1 | Gray tiles where the components are |
| T2 | Which components they are, **in their own colors**, with their list **and their state**: damaged, on fire, breached, ionized, hacked, running or stopped |
| T3 | The floor in color, the walls and the doors |
| T4 | Everything: the crew, the air, and the damage, fires and breaches of the other tiles, the walls and the doors |

Any tile can be aimed at, even without sensors: the player just does not know what is there. The enemy has the same limits **(proposal)**.

## 11. How they work together

| Combination | Effect |
|---|---|
| Ion, then laser | The laser fires at full power while the shield is down |
| Ion on the shield generator | Once the shield is down, the generator loses levels too |
| Two ions, offset | The shield can stay down almost all the time |
| Two launchers or more, or a better one | More rockets than drones can stop, or stronger ones |
| Hacking, then a breach | Open doors let the emptiness in, and the fire |
| Hacking or ion on the bridge | The ship no longer dodges: time for rockets |
| Rockets, then lasers on the crew | Without floor nor air, nobody repairs |
| Rocket + laser | Rockets take the floor away, lasers break the machines inside |

**To watch when balancing:** The effect of an ion shot must stay a little shorter than the time between two shots. If it is longer, the next shot finds the shield already down and does not make it last: fewer lasers get through. The time of the laser must not be a multiple of the time of the ion cannon either, or the same laser would always meet the shield. Two offset ion cannons can cancel a shield permanently. If this is too strong, the shield can become immune for a short time after coming back. **Lasers alone never get through a shield that has as many levels as their power**: this is why no generated ship has lasers alone ([tiles.md](tiles.md), section 6).

## 12. After the battle

**If the reactor of the enemy exploded, nothing is left**: neither component, nor scrap, nor money. To take something, kill the crew and spare the ship.

Otherwise, the winner chooses **one** reward, on small cards in the middle of the screen, before going to the shipyard:

- **One component of the enemy ship, among all those that are not destroyed**: neither broken, nor on a lost tile. Never its reactor. What the player spares in battle can be taken. It goes to the reserve, as what is bought, and takes the place of another one when it is full ([tiles.md](tiles.md), section 5).
- **Scrap**, in proportion to the tier of the enemy ship, with a small random part (a bell curve), **and half of the missiles and drones left in its storages**, rounded up **(proposal)**. The card says how many: those without a free slot are left behind. The tier of a ship is the mean of those of its components: 20 scrap per tier, with a deviation of 15% **(proposal)**.

The winner also finds **money**, about 10 per tier **(proposal)**. After a ransom or an escape, there is nothing else to choose.

The player then builds with the scrap and the reserve, buys what is missing in the shop, and jumps to the next enemy: see [tiles.md](tiles.md), section 5.

The cards help to choose for the puzzle: **a component shows the tiles that it takes**, and what changes from the best one of the same kind aboard. This is only written for the card pointed at, on two short lines in the middle, under the cards: nothing stands beside them. A button hides them for a moment, to look at the ship behind; the one to come back is at the top.

## 13. Open questions

1. Can lasers and ion shots be dodged too, or only rockets (as now)?
2. Does a burnt wall also let the air out?
3. How long is a turn of hacking, and can the crew free a hacked component?
4. Should a legendary weapon also have a unique rule, and not only higher numbers?
