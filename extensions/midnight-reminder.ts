import { createMidnightReminder } from "../src/reminder.js";

// Pi discovers this entry point; the shared runtime is plain ESM for both entries.
export default createMidnightReminder({
  now: () => new Date(),
  setInterval: (callback, ms) => setInterval(callback, ms),
  clearInterval: (id) => clearInterval(id),
});
