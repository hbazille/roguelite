import type { Helm, Tool } from "../../screens/flight/helm";
import { tierPicker, toolButton } from "../../screens/controls/controls";
import { hack, hit, landingOf, repair, sweepOf } from "../../sim/live";
import { isShared } from "../../sim/objects";
import { key, type Position, type Side, SIDES, specOf } from "../../sim/ship";
import { t } from "../../text";
import { choice, el, press } from "../../ui";

/** What the arrows mean, for each side the shots fly to. */
const ARROWS: Record<Side, string> = { north: "↑", east: "→", south: "↓", west: "←" };

/** Four arrows to choose the side that shots fly to. */
function sidePicker(now: () => Side, pick: (side: Side) => void) {
  const root = el("div", { className: "sides", title: t("Where the shots fly") });
  const draw = () => root.replaceChildren(choice(SIDES.map((side): [Side, string] => [side, ARROWS[side]]), now(), (side) => { pick(side); draw(); }));
  draw();
  return root;
}

/** Right side: what another ship can do to this one, with any weapon, and repairs. */
export function attackPanel(helm: Helm) {
  const { live } = helm;
  const weapons = [...new Map([...live.objects.values()].filter((o) => !isShared(o) && specOf(o).shot).map((o) => [o.component, o])).values()];
  let tier = 1, toward: Side = "south";

  const attack = (component: string): Tool => {
    const spec = () => specOf({ ...weapons.find((w) => w.component === component)!, tier });
    const sideTo = (position: Position) => spec().shot!.fromEdge ? toward : sweepOf(live, spec().shot!, position);
    return {
      aim: (position) => landingOf(live, spec().shot!, position, sideTo(position)),
      use(position) {
        const { shot, shots = 1 } = spec();
        let refused: string | undefined;
        for (let i = 0; i < shots; i++) refused = hit(live, shot!, position, sideTo(position));
        return refused;
      },
    };
  };
  /** A hacking station of the tier chosen, against those of the ship. */
  const intrude: Tool = {
    doors: true,
    aim: (position) => helm.machineOn(position)?.tiles.map((t) => t.position) ?? [],
    use(position, door) {
      const machine = helm.machineOn(position);
      return door ? hack(live, tier, { door }) : machine ? hack(live, tier, { machine: machine.index }) : t("Choose a door or a machine");
    },
  };
  const watch: Tool = { aim: () => [], use: () => undefined, sight: () => tier };
  const mend: Tool = { aim: (position) => live.tiles.has(key(...position)) ? [position] : [], use: (position) => repair(live, position) };

  const pick = (tool?: Tool) => () => {
    helm.tool = tool;
    helm.member = undefined;
  };
  const guns = weapons.map((weapon) => ({ name: weapon.name, asksSide: specOf(weapon).shot!.fromEdge, tool: attack(weapon.component) }));
  const buttons: { tool?: Tool; button: HTMLElement }[] = [
    { button: toolButton("select", t("Select"), "Esc", pick()) },
    ...guns.map(({ name, tool }) => ({ tool, button: toolButton("target", name, "", pick(tool), "attack") })),
    { tool: intrude, button: toolButton("door", t("Hack"), "", pick(intrude), "attack") },
    { tool: watch, button: toolButton("eye", t("Seen by"), "", pick(watch)) },
    { tool: mend, button: toolButton("repair", t("Repair"), "", pick(mend)) },
  ];
  const tiers = tierPicker((of) => t("Enemy of tier {tier}", { tier: of }), () => tier, (picked) => { tier = picked; });
  const sides = sidePicker(() => toward, (side) => { toward = side; });

  return {
    root: el("div", { className: "plate panels" }, el("h2", {}, t("Attacker")), tiers.root,
      el("div", { className: "tools" }, ...buttons.map((b) => b.button)), sides),
    update() {
      sides.hidden = !guns.some((g) => g.asksSide && g.tool === helm.tool);
      tiers.update();
      for (const { tool, button } of buttons) press(button, tool === helm.tool);
    },
  };
}
