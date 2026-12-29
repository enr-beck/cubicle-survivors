/* Runs in the browser (page.evaluate) and therefore needs everything in one function.
   Looks for visible texts on a screen that are hard or impossible to read. */
export async function findTextProblems(selector: string) {
  type Rgb = number[];
  const MIN_SIZE = 12;
  /* Minimum contrast according to WCAG AA. The standard requires nothing for disabled buttons, but here
     they show the tasks for unlocking, so at least the value for large type applies. */
  const CONTRAST = 4.5,
    CONTRAST_LARGE = 3;

  await document.fonts.ready;
  const screen = document.querySelector(selector)!;
  const problems: string[] = [];

  const color = (css: string) => {
    const [r, g, b, a = 1] = css.match(/[\d.]+/g)!.map(Number);
    return { rgb: [r!, g!, b!], a };
  };
  const mix = (below: Rgb, above: Rgb, a: number) =>
    below.map((v, i) => v * (1 - a) + above[i]! * a);
  /* Colour of the text and background as they arrive after all translucent layers.
     Below everything lies the canvas, the carpet colour of the body stands in for it. */
  const paint = (path: Element[], below: Rgb): { back: Rgb; text: Rgb } => {
    const [element, ...inner] = path as [Element, ...Element[]];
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
  const luminance = (rgb: Rgb) => {
    const [r, g, b] = rgb
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (element: Element) => {
    const path: Element[] = [];
    for (let e = element; e !== document.documentElement; e = e.parentElement!) path.unshift(e);
    const { back, text } = paint(path, [255, 255, 255]);
    const [dark, light] = [luminance(back), luminance(text)].sort((a, b) => a - b);
    return (light! + 0.05) / (dark! + 0.05);
  };

  /* Displays in the game and explanations let touches through, elementFromPoint would miss them.
     Messages slide in from above across the times of the bosses. They count where they come to rest, and not at all
     while none is showing. */
  const solid = document.createElement('style');
  solid.textContent = `#hud, #hud *, #tip, #tip * { pointer-events: auto !important; }
    #msg { transition: none !important; }
    #msg:not(.on) { pointer-events: none !important; }`;
  document.head.append(solid);

  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent!.trim();
    const parent = node.parentElement!;
    /* Messages fade in and out */
    if (!text || !parent.checkVisibility() || parent.closest('#msg, textarea')) continue;
    const report = (problem: string) => problems.push(`${problem}: ${text}`);

    if (/undefined|NaN|\[object/.test(text)) report('Placeholder');

    const style = getComputedStyle(parent);
    const size = parseFloat(style.fontSize);
    if (size < MIN_SIZE) report(`Type only ${size}px`);
    const large = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700);
    const ratio = contrast(parent);
    if (ratio < (large || parent.closest(':disabled') ? CONTRAST_LARGE : CONTRAST))
      report(`Contrast only ${ratio.toFixed(2)}`);

    parent.scrollIntoView({ block: 'center', behavior: 'instant' });
    const range = document.createRange();
    range.selectNodeContents(node);
    let r = range.getBoundingClientRect();
    /* WebKit does not notice that text in several columns lies further up, there it has to be scrolled by hand */
    if (r.top < 0 || r.bottom > innerHeight) {
      let box: Element | null = parent;
      while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
      box?.scrollBy({ top: r.top - innerHeight / 2, behavior: 'instant' });
      r = range.getBoundingClientRect();
    }
    if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) {
      report('sticks out of the screen');
      continue;
    }
    const top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    if (!top || !(parent.contains(top) || top.contains(parent)))
      report(`covered by <${top?.localName} id="${top?.id}">`);

    /* The times of the bosses are centred below their mark and may extend beyond the bar */
    if (parent.closest('#marks')) continue;
    /* The level sits on the corner of its icon on purpose, so does the money on its button */
    if (parent.matches('.slot b, #titleMoney')) continue;
    for (let e: Element = parent; e !== screen; e = e.parentElement!) {
      const box = e.getBoundingClientRect();
      const outside =
        r.left < box.left - 1 ||
        r.right > box.right + 1 ||
        ((e.matches('button') || getComputedStyle(e).overflowY === 'hidden') &&
          (r.top < box.top - 1 || r.bottom > box.bottom + 1));
      if (outside) {
        report(`sticks out of <${e.localName} id="${e.id}" class="${e.className}">`);
        break;
      }
    }
  }
  for (const area of screen.querySelectorAll('textarea'))
    if (
      area.checkVisibility() &&
      (area.scrollHeight > area.clientHeight || area.scrollWidth > area.clientWidth)
    )
      problems.push('sticks out of the text field: ' + area.value);

  solid.remove();
  screen.scrollTop = 0;
  return problems;
}
