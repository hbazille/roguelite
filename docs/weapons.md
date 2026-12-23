# Weapons

How weapons behave in combat. Ship, tiles and components: [tiles.md](tiles.md).

Rules without a mark are decided. **(proposal)** marks what was added to complete them. All proposed numbers are placeholders until balancing.

## 1. Overview

| | Ion | Laser | Rocket | Drone |
|---|---|---|---|---|
| Role | Opens the shield | Main damage | Bypasses the shield | Constant random pressure |
| Against the shield | Turns levels off for 1 s | Loses 1 power per active level | Ignores it | Same as laser |
| Can target | Any tile | Any tile | Outer tiles only | Random |
| Tiles hit per shot | 1 | 1 or more | 1 | 1 |
| Damages tiles | No | Yes | Yes | Yes |
| Hurts crew | No | Yes | No **(proposal)** | Yes |
| Disables components | Yes | No | No | No |
| Uses | Energy | Energy | Rockets | Energy **(proposal)** |
| Tiles taken | 4 | 5 | 5 | 6 |

Combat runs in **real time**, since weapons are timed in seconds. Pausing to give orders, as in FTL, is a **(proposal)**.

## 2. Shield

The shield covers the whole ship and has **1 to 4 levels**, equal to the tier of the generator **(proposal)**.

- An active level weakens lasers. Lasers do not wear it down.
- Only ion shots turn levels off. They come back by themselves after 1 second.
- Rockets pass through.
- A destroyed, disabled or unpowered generator gives no shield.

## 3. Ion

Fast fire that opens a short window for the other weapons.

| | T1 | T2 | T3 | T4 **(proposal)** |
|---|---|---|---|---|
| Time between shots | 2 s | 2 s | 2 s | 2 s |
| Shield levels turned off | 1 | 2 | 3 | 4 |
| Duration | 1 s | 1 s | 1 s | 1 s |
| Energy **(proposal)** | 1 | 2 | 3 | 4 |

1. The player targets any tile. Each shot hits one tile.
2. The shot turns off as many shield levels as its tier.
3. **Leftover power disables the component (proposal).** If the shot has more power than there are active levels, it also turns off the component on the target tile, 1 second per leftover level.
4. It never damages tiles or crew.

*Example: a T3 shot against 1 active level turns off the shield for 1 s and the target component for 2 s.*

## 4. Laser

The main source of damage, best fired while the shield is down.

| **(proposal)** | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Power | 2 | 3 | 4 | 5 |
| Tiles hit | 1 | 2 | 3 | 4 |
| Time between shots | 5 s | 5 s | 5 s | 5 s |
| Energy | 1 | 2 | 3 | 4 |

1. The player targets any tile. When a shot hits several tiles, they are in a straight line starting from the target **(proposal)**.
2. **Damage = power - active shield levels**, with a minimum of 0.
3. This damage applies to each tile hit: to its integrity and to the crew standing on it.

| Damage per tile | No shield | 1 level | 2 levels | 3 levels | 4 levels |
|---|---|---|---|---|---|
| T1 | 2 | 1 | 0 | 0 | 0 |
| T2 | 3 | 2 | 1 | 0 | 0 |
| T3 | 4 | 3 | 2 | 1 | 0 |
| T4 | 5 | 4 | 3 | 2 | 1 |

## 5. Rocket

Reliable damage against the outline of the ship, limited by its ammunition.

| **(proposal)** | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Damage | 2 | 3 | 4 | 5 |
| Time between shots | 8 s | 8 s | 8 s | 8 s |
| Rockets used per shot | 1 | 1 | 1 | 1 |

1. The player targets an **outer tile**: a tile with at least one side facing space.
2. The rocket ignores the shield.
3. It damages the integrity of that tile. A reinforcement on an outer side absorbs part of the damage **(proposal)**.
4. When an outer tile is destroyed, the tiles behind it become outer tiles. Rockets therefore dig into a ship from the outside.
5. Rockets are kept in ordinary storage slots. Without rockets in stock, the launcher does not fire.

## 6. Drone

Autonomous lasers that need no orders.

| | T1 | T2 | T3 | T4 **(proposal)** |
|---|---|---|---|---|
| Drones | 1 | 2 | 3 | 4 |
| Laser power **(proposal)** | 2 | 2 | 2 | 2 |
| Time between shots, per drone **(proposal)** | 4 s | 4 s | 4 s | 4 s |
| Energy **(proposal)** | 1 | 2 | 3 | 4 |

1. Drones fly around the enemy ship and fire at random tiles.
2. Their shots follow the laser rules, including the loss of 1 power per active shield level.
3. If the drone bay is destroyed, disabled or unpowered, its drones stop firing.

## 7. How they work together

| Combination | Effect |
|---|---|
| Ion, then laser | The laser fires at full power during the 1-second window |
| Ion on the shield generator | Leftover power disables the generator, so the shield stays down longer |
| Several ions, offset | The shield can stay down almost all the time |
| Rocket + laser | Rockets open the hull, lasers finish the inside |

**To watch when balancing:** two offset ion cannons can cancel a shield permanently. If this is too strong, the shield can become immune for a short time after coming back.

## 8. Weapon data

`props` of the component file described in tiles.md. Durations are in seconds.

```json
{ "type": "ion", "cooldown": 2, "shield_levels_off": 1, "off_duration": 1 }
```

```json
{ "type": "laser", "cooldown": 5, "power": 2, "tiles_hit": 1 }
```

```json
{ "type": "rocket", "cooldown": 8, "damage": 2, "ammo": "rocket", "ammo_per_shot": 1, "target": "outer" }
```

```json
{ "type": "drone", "drones": 1, "drone_cooldown": 4, "power": 2 }
```

## 9. Open questions

1. Is "leftover power" the right way to disable components, or should it be a chance on each shot?
2. Can drones be shot down, and do they then cost a resource?
3. Do weapons need a crew member to fire, or only to fire faster?
4. Can shots miss? This decides whether engines give evasion.
5. Can a rocket cause an air breach or a fire?
6. Should a legendary weapon also have a unique rule, and not only higher numbers?
