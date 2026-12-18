import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export const REMINDER_TEXT = "It's after midnight. Consider going to bed!";

export function createMidnightReminder(_runtime: {
  now: () => Date;
  setInterval: (callback: () => void, ms: number) => unknown;
  clearInterval: (id: unknown) => void;
}) {
  return function midnightReminder(pi: ExtensionAPI) {
    pi.on("session_start", () => {});
    pi.on("session_shutdown", () => {});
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
