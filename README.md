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
