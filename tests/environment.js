/* Lädt das Spiel in Node. Bildschirm, Ton und Browserspeicher sind Attrappen,
   die Spiellogik ist die echte aus index.html. Ersetzt globale Funktionen wie setTimeout,
   deshalb nur in einem eigenen Prozess verwenden. */
const fs = require('fs'), path = require('path'), vm = require('vm');

const noop = () => {};
const ctx = new Proxy({}, {
  get: (_, k) => k === 'measureText' ? () => ({ width: 50 }) : () => new Proxy({}, { get: () => noop }),
  set: () => true,
});

function element() {
  const values = {
    style: {}, dataset: {}, classList: { add: noop, remove: noop },
    textContent: '', innerHTML: '', hidden: false, offsetHeight: 400, children: [],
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
    set(_, k, v) { values[k] = v; return true; },
  });
}

module.exports = (file = path.join(__dirname, '..', 'index.html'), storage = {}) => {
  const elements = {};
  const global = {
    window: globalThis, self: globalThis, navigator: {}, Path2D: class {},
    innerWidth: 1211, innerHeight: 908, devicePixelRatio: 1, location: { hash: '#test' },
    document: {
      getElementById: id => elements[id] || (elements[id] = element()),
      createElement: element, querySelectorAll: () => [], addEventListener: noop, hidden: false,
    },
    localStorage: { getItem: k => k in storage ? storage[k] : null, setItem: (k, v) => { storage[k] = v; } },
    matchMedia: () => ({ matches: false }), performance: { now: () => 1e9 },
    addEventListener: noop, requestAnimationFrame: noop,
    setInterval: noop, setTimeout: noop, clearTimeout: noop,
  };
  for (const [k, value] of Object.entries(global))
    Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
  const script = fs.readFileSync(file, 'utf8').match(/<script>\n([\s\S]*)<\/script>/);
  if (!script) throw new Error('Kein Skript gefunden in ' + file);
  vm.runInThisContext(script[1], { filename: file });
  return globalThis.test;
};
