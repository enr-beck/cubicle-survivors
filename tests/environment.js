/* Lädt das Spiel in Node. Bildschirm, Ton und Browserspeicher sind Attrappen,
   die Spiellogik ist die echte aus src/. Ersetzt globale Funktionen wie setTimeout,
   deshalb nur in einem eigenen Prozess verwenden. */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const noop = () => {};
/* Wie im Browser: Eine ungültige Farbe im Verlauf bricht das Zeichnen ab */
const gradient = {
  addColorStop(at, color) {
    if (!/^(#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|rgba?\([^)]+\)|[a-z]+)$/i.test(color))
      throw new SyntaxError('Ungültige Farbe ' + color);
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

function element() {
  const values = {
    style: {},
    dataset: {},
    classList: { add: noop, remove: noop, toggle: noop },
    textContent: '',
    innerHTML: '',
    hidden: false,
    offsetHeight: 400,
    children: [],
    getContext: () => ctx,
  };
  const relatives = ['firstChild', 'firstElementChild', 'lastChild', 'previousElementSibling'];
  return new Proxy(noop, {
    get(_, k) {
      if (k in values) return values[k];
      if (relatives.includes(k)) return element();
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
    navigator: {},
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
      createElement: element,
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
