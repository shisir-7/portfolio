import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../../js/scroll-reveal.js', import.meta.url), 'utf8');

test('scroll reveals repeat even when particles are disabled', () => {
  const observers = [];
  const listeners = new Map();
  let plays = 0;
  class MockElement {
    constructor() { this.isConnected = true; this.attributes = new Set(); }
    animate() {
      plays += 1;
      return { finished: Promise.resolve(), cancel() {} };
    }
    matches() { return false; }
    closest(selector) { return selector === '.section--hero' ? this : null; }
    getBoundingClientRect() { return { top: 20, bottom: 120 }; }
    setAttribute(name) { this.attributes.add(name); }
    removeAttribute(name) { this.attributes.delete(name); }
  }
  class MockObserver {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  class MockMutationObserver {
    constructor(callback) { this.callback = callback; }
    observe() {}
    disconnect() {}
  }
  const element = new MockElement();
  const document = {
    readyState: 'complete',
    body: { classList: { contains: () => false } },
    querySelectorAll: () => [element],
    getElementById: () => null,
    addEventListener: (name, callback) => listeners.set(name, callback)
  };
  const window = {
    innerHeight: 800, IntersectionObserver: MockObserver,
    matchMedia: () => ({ matches: false, addEventListener() {} })
  };
  vm.runInNewContext(source, {
    window, document, Element: MockElement, IntersectionObserver: MockObserver,
    MutationObserver: MockMutationObserver,
    localStorage: { getItem: () => 'off' }
  });
  assert.equal(plays, 1);
  assert.equal(listeners.has('portfolio:particles-change'), false);
  observers[1].callback([{ target: element, isIntersecting: false }]);
  assert.equal(element.attributes.has('data-reveal-pending'), true);
  observers[0].callback([{ target: element, isIntersecting: true }]);
  assert.equal(plays, 2);
  assert.equal(element.attributes.has('data-reveal-pending'), false);
});
