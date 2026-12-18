import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export const REMINDER_TEXT = "It's after midnight. Consider going to bed!";

export default function midnightReminder(pi: ExtensionAPI) {
  pi.registerCommand("bedtime-test", {
    description: "Preview the bedtime reminder notification",
    handler: async (_args, ctx) => {
      if (ctx.mode !== "tui") return;
      ctx.ui.notify(REMINDER_TEXT, "info");
    },
  });
}
