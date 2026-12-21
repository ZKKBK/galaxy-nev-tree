import assert from 'node:assert/strict';
import test from 'node:test';
import { canvasPoint, setupMobileLandscape } from '../src/ui/MobileLandscape.js';

test('mobile no longer shows a huge landscape prompt; rotation stays inside the settings control', (t) => {
  const { button, toolbarButton, classes } = mockPage(t);
  setupMobileLandscape(button, toolbarButton, false);
  assert.equal(button.hidden, true);
  assert.equal(toolbarButton.hidden, true);

  const controls = setupMobileLandscape(button, toolbarButton, true);
  assert.equal(button.hidden, true, 'the floating button is gone on entry');
  assert.equal(button.classList.contains('landscape-toggle-intro'), false);
  assert.equal(toolbarButton.hidden, false, 'the settings button remains available');

  controls.setPlaying(true);
  assert.equal(button.hidden, true);
  assert.equal(classes.has('playback-controls-hidden'), true);
  t.mock.timers.tick(10000);
  assert.equal(button.hidden, true);
  controls.toggleControls();
  assert.equal(classes.has('playback-controls-hidden'), false);
  assert.equal(button.hidden, true);

  toolbarButton.dispatchEvent(new Event('click'));
  assert.ok(classes.has('landscape-rotated'));
  assert.equal(toolbarButton.textContent, '退出横屏');
  toolbarButton.dispatchEvent(new Event('click'));
  assert.equal(classes.has('landscape-rotated'), false);
  assert.equal(toolbarButton.textContent, '横屏模式');
});

test('taps toggle controls during playback and playback end always restores the menu', (t) => {
  const { button, toolbarButton, portrait, classes } = mockPage(t);
  const hideToolbar = t.mock.fn();
  const landscape = setupMobileLandscape(button, toolbarButton, true, hideToolbar);
  landscape.setPlaying(true);
  assert.equal(classes.has('playback-controls-hidden'), true);
  for (const isHidden of [false, true, false]) {
    landscape.toggleControls();
    assert.equal(classes.has('playback-controls-hidden'), isHidden);
    assert.equal(button.hidden, true);
  }
  landscape.toggleControls();
  landscape.setPlaying(false);
  assert.equal(classes.has('playback-controls-hidden'), false);
  assert.equal(button.hidden, true);
  landscape.toggleControls();
  assert.equal(classes.has('playback-controls-hidden'), false);

  toolbarButton.dispatchEvent(new Event('click'));
  assert.ok(classes.has('landscape-rotated'));
  assert.deepEqual(canvasPoint({ getBoundingClientRect: () => ({ left: 0, top: 0, right: 390 }) }, 310, 125), [125, 80]);
  portrait.matches = false;
  portrait.dispatchEvent(new Event('change'));
  assert.equal(classes.has('landscape-rotated'), false);
  assert.deepEqual(canvasPoint({ getBoundingClientRect: () => ({ left: 0, top: 0, right: 390 }) }, 310, 125), [310, 125]);
  portrait.matches = true;
  portrait.dispatchEvent(new Event('change'));
  assert.ok(classes.has('landscape-rotated'));
  landscape.setPlaying(true);
  assert.equal(classes.has('playback-controls-hidden'), true);
  landscape.setPlaying(false);
  assert.equal(classes.has('playback-controls-hidden'), false);
});

test('toggling landscape requests fullscreen and orientation lock when supported, and falls back cleanly otherwise', async (t) => {
  const { button, toolbarButton, classes } = mockPage(t);
  let lockedTo = null;
  let unlocked = 0;
  let entered = 0;
  let exited = 0;
  const docElement = {
    async requestFullscreen() {
      entered++;
      globalThis.document.fullscreenElement = docElement;
    },
  };
  globalThis.document.documentElement = docElement;
  globalThis.document.fullscreenEnabled = true;
  globalThis.document.exitFullscreen = async () => {
    exited++;
    globalThis.document.fullscreenElement = null;
  };
  globalThis.screen = {
    orientation: {
      async lock(mode) { lockedTo = mode; },
      unlock() { unlocked++; },
    },
  };
  t.after(() => { delete globalThis.screen; });

  setupMobileLandscape(button, toolbarButton, true);
  toolbarButton.dispatchEvent(new Event('click'));
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(classes.has('landscape-rotated'));
  assert.equal(entered, 1);
  assert.equal(lockedTo, 'landscape');

  toolbarButton.dispatchEvent(new Event('click'));
  await Promise.resolve();
  assert.equal(classes.has('landscape-rotated'), false);
  assert.equal(exited, 1);
  assert.equal(unlocked, 1);

  delete docElement.requestFullscreen;
  toolbarButton.dispatchEvent(new Event('click'));
  await Promise.resolve();
  assert.ok(classes.has('landscape-rotated'));
  assert.equal(entered, 1);
});

function makeButton() {
  const buttonClasses = new Set();
  return Object.assign(new EventTarget(), {
    hidden: true,
    textContent: '横屏',
    classList: {
      contains: (name) => buttonClasses.has(name),
      toggle(name, value) {
        if (value) buttonClasses.add(name);
        else buttonClasses.delete(name);
      },
      remove(name) { buttonClasses.delete(name); },
    },
  });
}

function mockPage(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const portrait = Object.assign(new EventTarget(), { matches: true });
  const button = makeButton();
  const toolbarButton = makeButton();
  const classes = new Set();
  globalThis.window = Object.assign(new EventTarget(), { matchMedia: () => portrait, setTimeout, clearTimeout });
  globalThis.document = {
    body: {
      classList: {
        contains: (name) => classes.has(name),
        toggle(name, value) {
          if (value) classes.add(name);
          else classes.delete(name);
        },
      },
    },
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  return { button, toolbarButton, portrait, classes };
}
