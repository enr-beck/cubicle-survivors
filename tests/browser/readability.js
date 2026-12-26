/* Läuft im Browser (page.evaluate) und braucht deshalb alles in einer Funktion.
   Sucht auf einem Bildschirm sichtbare Texte, die sich schlecht oder gar nicht lesen lassen. */
export async function findTextProblems(selector) {
  const MIN_SIZE = 12;
  /* Mindestkontrast nach WCAG AA. Für gesperrte Knöpfe verlangt die Norm nichts, hier stehen dort
     aber die Aufgaben zum Freischalten, also gilt wenigstens der Wert für große Schrift. */
  const CONTRAST = 4.5,
    CONTRAST_LARGE = 3;

  await document.fonts.ready;
  const screen = document.querySelector(selector);
  const problems = [];

  const color = (css) => {
    const [r, g, b, a = 1] = css.match(/[\d.]+/g).map(Number);
    return { rgb: [r, g, b], a };
  };
  const mix = (below, above, a) => below.map((v, i) => v * (1 - a) + above[i] * a);
  /* Farbe von Text und Hintergrund, wie sie nach allen durchscheinenden Ebenen ankommt.
     Unter allem liegt die Spielfläche, dafür steht die Teppichfarbe des body. */
  const paint = (path, below) => {
    const [element, ...inner] = path;
    const style = getComputedStyle(element);
    const own = color(style.backgroundColor);
    const back = mix(below, own.rgb, own.a);
    let result;
    if (inner.length) result = paint(inner, back);
    else {
      const text = color(style.color);
      result = { back, text: mix(back, text.rgb, text.a) };
    }
    const opacity = +style.opacity;
    return { back: mix(below, result.back, opacity), text: mix(below, result.text, opacity) };
  };
  const luminance = (rgb) => {
    const [r, g, b] = rgb
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (element) => {
    const path = [];
    for (let e = element; e !== document.documentElement; e = e.parentElement) path.unshift(e);
    const { back, text } = paint(path, [255, 255, 255]);
    const [dark, light] = [luminance(back), luminance(text)].sort((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05);
  };

  /* Anzeigen im Spiel und Erklärungen lassen Berührungen durch, elementFromPoint würde sie übersehen */
  const solid = document.createElement('style');
  solid.textContent = '#hud, #hud *, #tip, #tip * { pointer-events: auto !important; }';
  document.head.append(solid);

  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    const parent = node.parentElement;
    /* Meldungen blenden sich ein und aus */
    if (!text || !parent.checkVisibility() || parent.closest('#msg, textarea')) continue;
    const report = (problem) => problems.push(`${problem}: ${text}`);

    if (/undefined|NaN|\[object/.test(text)) report('Platzhalter');

    const style = getComputedStyle(parent);
    const size = parseFloat(style.fontSize);
    if (size < MIN_SIZE) report(`Schrift nur ${size}px`);
    const large = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700);
    const ratio = contrast(parent);
    if (ratio < (large || parent.closest(':disabled') ? CONTRAST_LARGE : CONTRAST))
      report(`Kontrast nur ${ratio.toFixed(2)}`);

    parent.scrollIntoView({ block: 'center', behavior: 'instant' });
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) {
      report('ragt aus dem Bild');
      continue;
    }
    const top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    if (!top || !(parent.contains(top) || top.contains(parent)))
      report(`verdeckt von <${top?.localName} id="${top?.id}">`);

    /* Die Uhrzeiten der Bosse stehen mittig unter ihrer Marke und dürfen über den Balken ragen */
    if (parent.closest('#marks')) continue;
    /* Die Stufe sitzt absichtlich auf der Ecke ihres Symbols */
    if (parent.matches('.slot b')) continue;
    for (let e = parent; e !== screen; e = e.parentElement) {
      const box = e.getBoundingClientRect();
      const outside =
        r.left < box.left - 1 ||
        r.right > box.right + 1 ||
        ((e.matches('button') || getComputedStyle(e).overflowY === 'hidden') &&
          (r.top < box.top - 1 || r.bottom > box.bottom + 1));
      if (outside) {
        report(`ragt aus <${e.localName} id="${e.id}" class="${e.className}">`);
        break;
      }
    }
  }
  for (const area of screen.querySelectorAll('textarea'))
    if (
      area.checkVisibility() &&
      (area.scrollHeight > area.clientHeight || area.scrollWidth > area.clientWidth)
    )
      problems.push('ragt aus dem Textfeld: ' + area.value);

  solid.remove();
  screen.scrollTop = 0;
  return problems;
}
