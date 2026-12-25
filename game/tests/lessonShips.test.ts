import { expect, test } from "vitest";
import { foeOf, launchLesson, LESSON_IDS, shipOf, startShooting } from "../src/screens/tutorial/plans";
import { type Battle, giveIn, stepBattle } from "../src/sim/battle";
import { STEP, stockOf } from "../src/sim/live";
import { whyGrounded } from "../src/sim/run";
import { problems } from "../src/sim/ship";
import { objects } from "./objects";

const pass = (battle: Battle, seconds: number) => { for (let i = 0; i < seconds / STEP; i++) stepBattle(battle); };

test.for(LESSON_IDS)("the ships of %s follow the building rules", (id) => {
  for (const ship of [shipOf(id), foeOf(id)]) if (ship) {
    expect(problems(ship, objects).map((p) => p.rule)).toEqual([]);
    if (id !== "build") expect(whyGrounded(ship, objects)).toBeUndefined();
  }
});

test.for(["levels", "attack", "spoils", "missiles", "spying"] as const)("%s: the ship survives a player who takes a long time to read", (id) => {
  const battle = launchLesson(id, objects).battle!;
  pass(battle, 180);
  expect(battle.end).toBeUndefined();
});

test.for([false, true])("missiles: even on the reactor, they do not end the battle before the lesson (someone at work: %s)", (isManned) => {
  const reactor = launchLesson("missiles", objects).battle!.fighters[1].live.machines.find((m) => m.spec.gives)!;
  for (const { position } of reactor.tiles) for (const toward of ["north", "east", "south", "west"] as const) {
    const { live, battle } = launchLesson("missiles", objects), { index } = live.machines.find((m) => m.object.component === "weapon_rocket")!;
    giveIn(battle!, 0, { do: "aim", machine: index, at: { position, toward } });
    giveIn(battle!, 0, { do: "auto", machine: index, on: true });
    if (isManned) giveIn(battle!, 0, { do: "walk", member: 0, to: live.machines[index]!.tiles[0]!.position });
    startShooting(battle!);
    pass(battle!, 60);
    expect(stockOf(live, "rocket"), "all shot").toBe(0);
    expect(battle!.end, `${position} ${toward}`).toBeUndefined();
  }
});
