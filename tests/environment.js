/* Loads the game in Node. Screen, sound and browser storage are stand-ins,
   the game logic is the real one from src/. Replaces global functions such as setTimeout,
   so only use it in a process of its own. */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const noop = () => {};
/* As in the browser: an invalid colour in a gradient aborts the drawing */
const gradient = {
  addColorStop(at, color) {
    if (!/^(#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|rgba?\([^)]+\)|[a-z]+)$/i.test(color))
      throw new SyntaxError('Invalid colour ' + color);
  },
};
const ctx = new Proxy(
  {},
  {
    get: (_, k) =>
      k.endsWith?.('Gradient')
        ? () => gradient
        : k === 'measureText'
          ? () => ({ width: 50 })
          : () => new Proxy({}, { get: () => noop }),
    set: () => true,
  },
);

function element(children = []) {
  const values = {
    style: { setProperty: noop },
    dataset: {},
    classList: { add: noop, remove: noop, toggle: noop },
    textContent: '',
    innerHTML: '',
    hidden: false,
    offsetHeight: 400,
    children,
    getContext: () => ctx,
  };
  const relatives = ['firstChild', 'firstElementChild', 'lastChild', 'previousElementSibling'];
  return new Proxy(noop, {
    get(_, k) {
      if (k in values) return values[k];
      if (relatives.includes(k)) return element();
      /* the door sign of the boss writes into the two children of its paragraph */
      if (k === 'querySelector') return () => element([element(), element()]);
      if (k === Symbol.toPrimitive) return () => 0;
      return () => element();
    },
    set(_, k, v) {
      values[k] = v;
      return true;
    },
  });
}

export default async (
  file = path.join(import.meta.dirname, '..', 'src', 'main.js'),
  storage = {},
) => {
  const elements = {};
  const global = {
    window: globalThis,
    self: globalThis,
    navigator: { languages: ['de-DE'] },
    Path2D: class {
      constructor() {
        return new Proxy(this, { get: () => noop });
      }
    },
    innerWidth: 1211,
    innerHeight: 908,
    devicePixelRatio: 1,
    location: { hash: '#test' },
    document: {
      getElementById: (id) => elements[id] || (elements[id] = element()),
      createElement: () => element(),
      querySelectorAll: () => [],
      addEventListener: noop,
      documentElement: element(),
      hidden: false,
    },
    localStorage: {
      getItem: (k) => (k in storage ? storage[k] : null),
      setItem: (k, v) => {
        storage[k] = v;
      },
    },
    matchMedia: () => ({ matches: false }),
    performance: { now: () => 1e9 },
    addEventListener: noop,
    requestAnimationFrame: noop,
    setInterval: noop,
    setTimeout: noop,
    clearTimeout: noop,
  };
  for (const [k, value] of Object.entries(global))
    Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
  await import(pathToFileURL(path.resolve(file)).href);
  return globalThis.test;
};
