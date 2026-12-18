import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMidnightReminder, REMINDER_TEXT } from '../src/reminder.js';
import shippedExtension from '../extensions/midnight-reminder.ts';

function rig(mode = 'tui', initial = new Date(2026, 11, 19, 0, 0)) {
  let now = initial;
  const timers = new Map();
  const notifications = [];
  const handlers = {};
  const commands = {};
  let nextId = 0;
  const context = {
    mode,
    // RPC has a UI too; this catches adapters that mistakenly guard on hasUI.
    hasUI: mode === 'tui' || mode === 'rpc',
    ui: { notify: (text, level) => notifications.push([text, level]) },
  };
  const pi = {
    on(name, handler) {
      handlers[name] = handler;
    },
    registerCommand(name, options) {
      commands[name] = options.handler;
    },
  };
  const load = () => createMidnightReminder({
    now: () => now,
    setInterval(fn, ms) {
      const id = ++nextId;
      timers.set(id, { fn, ms });
      return id;
    },
    clearInterval: (id) => timers.delete(id),
  })(pi);
  const start = (sessionContext = context) => handlers.session_start?.({ reason: 'startup' }, sessionContext);
  const shutdown = () => handlers.session_shutdown?.({ reason: 'reload' }, context);
  const tick = () => {
    for (const timer of [...timers.values()]) {
      timer.fn();
    }
  };
  const set = (date) => { now = date; };
  return { load, start, shutdown, tick, timers, notifications, commands, set, context };
}

const at = (day, hour, minute) => new Date(2026, 11, day, hour, minute);
const message = [REMINDER_TEXT, 'info'];

test('shipped Pi entry registers preview and session lifecycle hooks', async () => {
  const handlers = {};
  const commands = {};
  const pi = {
    on: (name, handler) => { handlers[name] = handler; },
    registerCommand: (name, options) => { commands[name] = options.handler; },
  };
  shippedExtension(pi);
  assert.equal(typeof handlers.session_start, 'function');
  assert.equal(typeof handlers.session_shutdown, 'function');
  assert.equal(typeof commands['bedtime-test'], 'function');

  const notifications = [];
  const context = {
    mode: 'tui',
    ui: { notify: (text, level) => notifications.push([text, level]) },
  };
  await commands['bedtime-test']('', context);
  assert.deepEqual(notifications, [[REMINDER_TEXT, 'info']]);
});

test('interactive startup checks immediately and starts one 30s timer; repeated ticks stay silent', () => {
  const r = rig();
  r.load();
  r.start();
  assert.deepEqual(r.notifications, [message]);
  assert.deepEqual([...r.timers.values()].map(t => t.ms), [30000]);
  r.tick();
  r.tick();
  assert.deepEqual(r.notifications, [message]);
});

test('idle midnight triggers, later ticks same date silent, next date eligible even after rollback', () => {
  const r = rig('tui', at(18, 23, 59));
  r.load();
  r.start();
  assert.equal(r.notifications.length, 0);
  r.set(at(19, 0, 0));
  r.tick();
  r.tick();
  assert.deepEqual(r.notifications, [message]);
  r.set(at(20, 0, 0));
  r.tick();
  r.set(at(19, 0, 1));
  r.tick();
  assert.deepEqual(r.notifications, [message, message]);
});

test('delayed tick at 06:00 skips missed reminder', () => {
  const r = rig('tui', at(18, 23, 59));
  r.load();
  r.start();
  r.set(at(19, 6, 0));
  r.tick();
  assert.deepEqual(r.notifications, []);
});

test('preview does not consume automatic reminder', async () => {
  const r = rig('tui', at(18, 23, 59));
  r.load();
  r.start();
  await r.commands['bedtime-test']('', r.context);
  r.set(at(19, 0, 0));
  r.tick();
  assert.deepEqual(r.notifications, [message, message]);
});

for (const mode of ['rpc', 'print']) {
  test(`${mode} has no timer, automatic reminder or preview`, async () => {
    const r = rig(mode);
    r.load();
    r.start();
    r.tick();
    await r.commands['bedtime-test']('', r.context);
    assert.equal(r.timers.size, 0);
    assert.deepEqual(r.notifications, []);
  });
}

test('second startup permanently invalidates a captured callback from the first context', () => {
  const r = rig('tui', at(18, 23, 59));
  r.load();
  r.start();
  const oldCallback = [...r.timers.values()][0].fn;
  const newNotifications = [];
  const newContext = {
    mode: 'tui',
    hasUI: true,
    ui: { notify: (text, level) => newNotifications.push([text, level]) },
  };

  r.start(newContext);
  assert.equal(r.timers.size, 1);
  r.set(at(19, 0, 0));
  oldCallback();
  r.tick();

  assert.deepEqual(r.notifications, []);
  assert.deepEqual(newNotifications, [message]);
});

test('shutdown cancels old context; reload starts only a new timer', () => {
  const old = rig('tui', at(18, 23, 59));
  old.load();
  old.start();
  const oldCallback = [...old.timers.values()][0]?.fn;
  old.shutdown();
  assert.equal(old.timers.size, 0);
  old.set(at(19, 0, 0));
  oldCallback?.();
  assert.deepEqual(old.notifications, []);

  const fresh = rig('tui', at(19, 0, 0));
  fresh.load();
  fresh.start();
  assert.equal(fresh.timers.size, 1);
  assert.deepEqual(fresh.notifications, [message]);
});
