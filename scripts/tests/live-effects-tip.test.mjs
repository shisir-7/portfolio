import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../../js/live-effects-tip.js', import.meta.url), 'utf8');
const key = 'sa-hide-live-effects-tip';

function visit(storage = new Map(), unavailable = false) {
  let handler;
  const tip = { hidden: true, contains: () => true };
  const preference = { checked: false };
  const toggle = { focused: false, focus() { this.focused = true; } };
  const close = { addEventListener(type, callback) { assert.equal(type, 'click'); handler = callback; } };
  const elements = {
    'effects-tip': tip, 'effects-tip-close': close,
    'effects-tip-dismiss': preference, 'effects-toggle': toggle
  };
  const localStorage = {
    getItem(name) { if (unavailable) throw Error('Unavailable'); return storage.get(name) ?? null; },
    setItem(name, value) { if (unavailable) throw Error('Unavailable'); storage.set(name, value); }
  };
  vm.runInNewContext(source, {
    document: { getElementById: id => elements[id], activeElement: close }, localStorage
  });
  return { tip, preference, toggle, close: () => handler?.() };
}

test('unchecked dismissal lasts only for this visit', () => {
  const storage = new Map();
  const first = visit(storage);
  assert.equal(first.tip.hidden, false);
  first.close();
  assert.equal(first.tip.hidden, true);
  assert.equal(first.toggle.focused, true);
  assert.equal(storage.has(key), false);
  assert.equal(visit(storage).tip.hidden, false);
});

test('checked dismissal is remembered on later visits', () => {
  const storage = new Map();
  const first = visit(storage);
  first.preference.checked = true;
  first.close();
  assert.equal(storage.get(key), 'true');
  assert.equal(visit(storage).tip.hidden, true);
});

test('storage failures do not prevent displaying or closing the tip', () => {
  const page = visit(new Map(), true);
  assert.equal(page.tip.hidden, false);
  page.preference.checked = true;
  page.close();
  assert.equal(page.tip.hidden, true);
});
