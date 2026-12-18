import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createMidnightReminder } from "../../extensions/midnight-reminder.ts";

// Explicitly loaded demo entry point; never auto-discovered as a production extension.
let clock = new Date(2026, 11, 18, 23, 59);
let ticks = 0;
let automatic = 0;
const adapter = createMidnightReminder({
  now: () => new Date(clock),
  setInterval: (callback, _productionPeriod) => setInterval(() => {
    ticks++;
    callback();
  }, 1000),
  clearInterval: (id) => clearInterval(id as ReturnType<typeof setInterval>),
  onAutomatic: () => {
    automatic++;
  },
});
function display() {
  const date = [
    clock.getFullYear(),
    String(clock.getMonth() + 1).padStart(2, "0"),
    String(clock.getDate()).padStart(2, "0"),
  ].join("-");
  const time = [
    String(clock.getHours()).padStart(2, "0"),
    String(clock.getMinutes()).padStart(2, "0"),
  ].join(":");
  return `${date} ${time}`;
}

export default function demo(pi: ExtensionAPI) {
  adapter(pi);
  pi.registerCommand("demo-clock", {
    description: "Set demo local clock: /demo-clock YYYY-MM-DD HH:MM (or no args for status)",
    handler: async (args, ctx) => {
      if (ctx.mode !== "tui") return;
      const value = args.trim();
      if (value) {
        const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
        if (!match) {
          ctx.ui.notify("Use /demo-clock YYYY-MM-DD HH:MM", "error");
          return;
        }
        const [, year, month, day, hour, minute] = match.map(Number);
        const candidate = new Date(year, month - 1, day, hour, minute);
        const valid = candidate.getFullYear() === year
          && candidate.getMonth() === month - 1
          && candidate.getDate() === day
          && candidate.getHours() === hour
          && candidate.getMinutes() === minute;
        if (!valid) {
          ctx.ui.notify("Invalid local date/time", "error");
          return;
        }
        clock = candidate;
      }
      ctx.ui.notify(`Demo local time: ${display()}; ticks: ${ticks}; automatic reminders: ${automatic}`, "info");
    },
  });
}
