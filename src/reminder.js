import { eligibleDate } from './policy.js';

export const REMINDER_TEXT = "It's after midnight. Consider going to bed!";

export function createMidnightReminder(runtime) {
  return function midnightReminder(pi) {
    let stopSchedule;
    const reminded = new Set();

    pi.on('session_start', (_event, ctx) => {
      stopSchedule?.();
      stopSchedule = undefined;
      reminded.clear();
      if (ctx.mode !== 'tui') return;

      let active = true;
      const check = () => {
        if (!active) return;
        const date = eligibleDate(runtime.now());
        if (date === null || reminded.has(date)) return;
        reminded.add(date);
        ctx.ui.notify(REMINDER_TEXT, 'info');
        runtime.onAutomatic?.();
      };
      check();
      const timer = runtime.setInterval(check, 30_000);
      stopSchedule = () => {
        active = false;
        runtime.clearInterval(timer);
      };
    });

    pi.on('session_shutdown', () => {
      stopSchedule?.();
      stopSchedule = undefined;
    });

    pi.registerCommand('bedtime-test', {
      description: 'Preview the bedtime reminder notification',
      handler: async (_args, ctx) => {
        if (ctx.mode !== 'tui') return;
        ctx.ui.notify(REMINDER_TEXT, 'info');
      },
    });
  };
}
