// Runs the game in its own window, in full screen: `npm run play`, or start.bat. Closing the window, or Quit in the menu, stops everything.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { build, preview } from "vite";

/** Always the same: the browser keeps the ships of the player by address. Not the one of `npm run dev`, which can stay open. */
const PORT = 5180, ADDRESS = `http://localhost:${PORT}/`;
/** Already on Windows. */
const EDGE = ["ProgramFiles(x86)", "ProgramFiles"].map((name) => join(process.env[name] ?? "", "Microsoft/Edge/Application/msedge.exe")).find(existsSync);
/** A profile of its own: with the one of the player, an Edge already open would ignore the full screen. */
const PROFILE = join(process.env.LOCALAPPDATA ?? "", "LastHopeGame");
/** Not dist/: `npm run e2e` makes it again, and a game that is open still reads its files there. */
const BUILT = "node_modules/.play";

let edge;
/** Asks the window to close, instead of killing it: it saves the ships of the player first. */
const close = () => edge ? spawn("taskkill", ["/pid", String(edge.pid)]) : process.exit();

/** A page cannot close its own window: it asks for it here, see src/screens/quit.ts. */
const quitting = {
  name: "quit",
  configurePreviewServer({ middlewares }) {
    middlewares.use("/quit", (request, answer, next) => {
      if (request.method !== "POST") return next();
      answer.end();
      close();
    });
  },
};

// Built once, not the server of `npm run dev`: it opens the page again at each change of the code, in the middle of a battle.
await build({ logLevel: "warn", build: { outDir: BUILT, emptyOutDir: true } });
await preview({ plugins: [quitting], build: { outDir: BUILT }, preview: { port: PORT, strictPort: true } });
if (EDGE) {
  // Not --start-fullscreen: the bar of Edge would come down when the mouse touches the top.
  edge = spawn(EDGE, [`--app=${ADDRESS}`, "--kiosk", `--user-data-dir=${PROFILE}`, "--no-first-run", "--disable-background-mode"]);
  edge.on("exit", () => process.exit());
  console.log("The game runs in its own window. Close it, or this one, to stop.");
} else console.log(`Edge is missing: open ${ADDRESS} in a browser.`);
