# Midnight Reminder Pi Extension

CS 480 Week 1 group project.

## Acceptance criteria

- The time window uses the machine’s local time and runs from 00:00 inclusive to 06:00 exclusive.
- Interactive Pi checks immediately on startup and at intervals of 60 seconds or less. A 30-second interval meets the requirement while the session is open, awake, and able to run its timer. The check reads the actual current time on every tick.
- The extension shows a visible Pi notification once per local calendar date during the current extension session. The next local date is eligible again. A fresh session or reload can remind again.
- Startup or resume between midnight and 06:00 can trigger the reminder. A delayed check after 06:00 skips the missed reminder.
- The `/bedtime-test` command previews the same notification and leaves the automatic reminder state untouched.
- Shutdown clears the timer. Reload creates one timer for the current session and releases the old context.
- Only interactive terminal mode starts a timer or shows reminders. Delivery calls for no model request, interruption of tools, or exit.

## Run the extension

Use Node.js 22.19 or newer and Pi 1.10.0. If needed, install the verified Pi version with `npm install -g @earendil-works/pi-coding-agent@1.10.0`. Run this from the repository root:

```sh
pi --extension ./extensions/midnight-reminder.ts
```

Type `/bedtime-test` in Pi to see the preview. The automatic check runs once when interactive Pi starts and every 30 seconds afterward. Pi stays open and accepts input after the reminder.

## Run the tests

```sh
npm test
```

Tests use the built-in Node.js test runner, a simulated local clock, and controlled timer callbacks. See the [demo instructions](test/demo/README.md) for an accelerated real-Pi demonstration.

## Review evidence

The initial policy suite had three expected failures at midnight, 05:59, and the next eligible date. The runtime suite had four expected failures covering startup, idle delivery, preview isolation, and reload. Both suites passed after implementation.

Review also found that a timer callback retained across a second startup could reach the previous context. A regression test reproduced it. Shutdown now invalidates each timer callback independently, so the old callback stays inactive after restart.
