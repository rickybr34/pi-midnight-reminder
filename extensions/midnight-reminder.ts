import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { eligibleDate } from "../src/policy.js";

export const REMINDER_TEXT = "It's after midnight. Consider going to bed!";

type Runtime = {
  now: () => Date;
  setInterval: (callback: () => void, ms: number) => unknown;
  clearInterval: (id: unknown) => void;
  onAutomatic?: () => void;
};

export function createMidnightReminder(runtime: Runtime) {
  return function midnightReminder(pi: ExtensionAPI) {
    let timer: unknown;
    let active = false;
    const reminded = new Set<string>();

    pi.on("session_start", (_event, ctx) => {
      if (timer !== undefined) runtime.clearInterval(timer);
      active = false;
      reminded.clear();
      if (ctx.mode !== "tui") { timer = undefined; return; }
      active = true;
      const check = () => {
        if (!active) return;
        const date = eligibleDate(runtime.now());
        if (date === null || reminded.has(date)) return;
        reminded.add(date);
        ctx.ui.notify(REMINDER_TEXT, "info");
        runtime.onAutomatic?.();
      };
      check();
      timer = runtime.setInterval(check, 30_000);
    });

    pi.on("session_shutdown", () => {
      active = false;
      if (timer !== undefined) runtime.clearInterval(timer);
      timer = undefined;
    });

    pi.registerCommand("bedtime-test", {
      description: "Preview the bedtime reminder notification",
      handler: async (_args, ctx) => {
        if (ctx.mode !== "tui") return;
        ctx.ui.notify(REMINDER_TEXT, "info");
      },
    });
  };
}

export default createMidnightReminder({
  now: () => new Date(),
  setInterval: (callback, ms) => setInterval(callback, ms),
  clearInterval: (id) => clearInterval(id as ReturnType<typeof setInterval>),
});
