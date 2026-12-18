# Real TUI demo (simulated local clock)

From the repository root, run:

```sh
npm test
../pi-tools/node_modules/.bin/pi -e ./test/demo/simulated-clock.ts
```

Load **only** this demo entry point: it imports and runs the real reminder adapter with a test clock and a one-second scheduler instead of the production 30-second scheduler. It is under `test/demo/`, outside Pi's `.pi/extensions/` auto-discovery. The Pi TUI must stay open and awake for ticks to run. No model prompt is needed.

Enter these commands in the TUI, waiting at least three seconds where indicated:

```text
/demo-clock
/bedtime-test
/demo-clock
/demo-clock 2026-12-19 00:00
```

The first status shows 2026-12-18 23:59 and zero automatic reminders. The preview visibly shows `It's after midnight. Consider going to bed!` but the second status still shows zero automatic reminders. After setting midnight, wait at least three seconds idle: one automatic notification appears. Then enter:

```text
/demo-clock
```

The tick count should have increased by at least two, while automatic reminders remain **1**. To demonstrate a new date, enter `/demo-clock 2026-12-20 00:00`, wait two seconds, and check `/demo-clock`: automatic reminders should be **2**. `/demo-clock 2026-12-21 06:00` followed by an idle wait does not increase the count. Exit Pi normally when done.
