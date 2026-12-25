/* Lädt das Spiel in Node. Bildschirm, Ton und Browserspeicher sind Attrappen,
   die Spiellogik ist die echte aus index.html. Ersetzt globale Funktionen wie setTimeout,
   deshalb nur in einem eigenen Prozess verwenden. */
const fs = require('fs'), path = require('path'), vm = require('vm');

const nichts = () => {};
const ctx = new Proxy({}, {
  get: (_, k) => k === 'measureText' ? () => ({ width: 50 }) : () => new Proxy({}, { get: () => nichts }),
  set: () => true,
});

function element() {
  const werte = {
    style: {}, dataset: {}, classList: { add: nichts, remove: nichts },
    textContent: '', innerHTML: '', hidden: false, offsetHeight: 400, children: [],
    getContext: () => ctx,
  };
  const verwandt = ['firstChild', 'firstElementChild', 'lastChild', 'previousElementSibling'];
  return new Proxy(nichts, {
    get(_, k) {
      if (k in werte) return werte[k];
      if (verwandt.includes(k)) return element();
      if (k === Symbol.toPrimitive) return () => 0;
      return () => element();
    },
    set(_, k, v) { werte[k] = v; return true; },
  });
}

module.exports = (datei = path.join(__dirname, '..', 'index.html')) => {
  const elemente = {}, speicher = {};
  const global = {
    window: globalThis, self: globalThis, navigator: {}, Path2D: class {},
    innerWidth: 1211, innerHeight: 908, devicePixelRatio: 1, location: { hash: '#test' },
    document: {
      getElementById: id => elemente[id] || (elemente[id] = element()),
      createElement: element, querySelectorAll: () => [], addEventListener: nichts, hidden: false,
    },
    localStorage: { getItem: k => k in speicher ? speicher[k] : null, setItem: (k, v) => { speicher[k] = v; } },
    matchMedia: () => ({ matches: false }), performance: { now: () => 1e9 },
    addEventListener: nichts, requestAnimationFrame: nichts,
    setInterval: nichts, setTimeout: nichts, clearTimeout: nichts,
  };
  for (const [k, value] of Object.entries(global))
    Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
  const skript = fs.readFileSync(datei, 'utf8').match(/<script>\n([\s\S]*)<\/script>/);
  if (!skript) throw new Error('Kein Skript gefunden in ' + datei);
  vm.runInThisContext(skript[1], { filename: datei });
  return globalThis.test;
};
