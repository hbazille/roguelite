import { t } from "../../../text";
import { el } from "../../../ui";

const KEY = "last-hope.divider";
/** Width of the enemy, in percent of the screen: at first, and how far the player can go. Beyond, the panels have no room left. */
const USUAL = 40, LEAST = 25, MOST = 60;
/** What an arrow key moves, in percent. */
const STEP = 2;

/** The line between the two ships: the player drags it to see one of them larger. Their choice is kept in the browser. */
export function divider(foe: HTMLElement) {
  const root = el("div", {
    className: "divider", role: "separator", tabIndex: 0, ariaOrientation: "vertical", ariaValueMin: String(LEAST), ariaValueMax: String(MOST),
    ariaLabel: t("Share of the enemy on the screen"), title: t("Drag to see one of the ships larger. Double-click to put it back"),
  });
  let share = USUAL;

  function show(wanted: number) {
    share = Math.min(MOST, Math.max(LEAST, wanted));
    foe.style.width = `${share}vw`;
    root.ariaValueNow = String(Math.round(share));
  }
  function choose(wanted: number) {
    show(wanted);
    localStorage.setItem(KEY, String(share));
  }

  root.onpointerdown = (e) => { if (e.button === 0) root.setPointerCapture(e.pointerId); };
  root.onpointermove = (e) => { if (root.hasPointerCapture(e.pointerId)) choose((1 - e.clientX / innerWidth) * 100); };
  root.ondblclick = () => choose(USUAL);
  root.onkeydown = (e) => {
    const way = { ArrowLeft: STEP, ArrowRight: -STEP }[e.key];
    if (way) choose(share + way);
  };
  show(Number(localStorage.getItem(KEY)) || USUAL);
  return root;
}
