import test from 'node:test';
import assert from 'node:assert/strict';
import { Controls, sceneTabTarget } from '../src/ui/Controls.js';
import { ATMOSPHERES } from '../src/config/atmospheres.js';

test('scene keyboard navigation wraps and follows the rendered grid', () => {
  assert.equal(sceneTabTarget(0, 8, 'ArrowLeft'), 'proposal');
  assert.equal(sceneTabTarget(7, 8, 'ArrowRight'), 'christmas');
  assert.equal(sceneTabTarget(2, 4, 'ArrowDown'), 'anniversary');
  assert.equal(sceneTabTarget(5, 4, 'ArrowUp'), 'newyear');
  assert.equal(sceneTabTarget(3, 4, 'Home'), 'christmas');
  assert.equal(sceneTabTarget(3, 4, 'End'), 'proposal');
  assert.equal(sceneTabTarget(2, 4, 'Tab'), null);
});

test('only default titles are hidden in scenes that reserve the center for imagery', t => {
  let hidden;
  globalThis.document = { body: { classList: { toggle(key, value) {
    assert.equal(key, 'hide-greeting');
    hidden = value;
  } } } };
  t.after(() => { delete globalThis.document; });
  const controls = Object.create(Controls.prototype);
  for (const id of ['meteor', 'delivery', 'christmas']) {
    controls.atmosphereId = id;
    controls.savedGreeting = ATMOSPHERES[id].greeting;
    controls._syncDefaultTitle();
    assert.equal(hidden, id !== 'christmas');
    controls.savedGreeting = '写给你';
    controls._syncDefaultTitle();
    assert.equal(hidden, false);
  }
  controls.atmosphereId = 'newyear';
  controls.savedGreeting = ATMOSPHERES.newyear.greeting;
  controls._syncDefaultTitle();
  assert.equal(hidden, false);
});

test('automatic title size follows rotation without changing a manual preference', t => {
  const controls = Object.create(Controls.prototype);
  let stored = null;
  globalThis.localStorage = { getItem: () => stored };
  t.after(() => { delete globalThis.localStorage; });
  controls.atmosphereId = 'christmas';
  controls.experience = { canvas: { clientWidth: 1360, clientHeight: 820 } };
  controls.greetingEl = { style: {}, offsetHeight: 0 };
  controls.titleSize = controls._loadTitleSize();
  assert.equal(controls.titleSize, null);
  controls._applyTitleSize();
  const desktop = parseFloat(controls.greetingEl.style.fontSize);
  controls.experience.canvas.clientWidth = 390;
  controls._applyTitleSize();
  assert.ok(parseFloat(controls.greetingEl.style.fontSize) < desktop);
  stored = '104';
  controls.titleSize = controls._loadTitleSize();
  controls._applyTitleSize();
  assert.equal(controls.greetingEl.style.fontSize, '104px');
});

test('global shortcuts ignore IME composition and browser modifier keys', () => {
  const controls = Object.create(Controls.prototype);
  for (const prop of ['isComposing', 'ctrlKey', 'altKey', 'metaKey', 'defaultPrevented']) {
    controls._onKeydown({ key: 'r', [prop]: true });
  }
  controls._onKeydown({ key: 'Enter', keyCode: 229 });
});
