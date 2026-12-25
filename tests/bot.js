/* Bot, der ganze Arbeitstage spielt. Läuft in Node (siehe simulation.js) und im Browser:
   index.html#test öffnen, diese Datei laden und in der Konsole spiele(true) aufrufen. */
(() => {
  /* Zu welcher Waffe welches Zubehör gehört: beides zusammen ergibt die Weiterentwicklung. */
  const ZUBEHOER = {
    tacker: 'koffein', tassen: 'fell', locher: 'nadel', pfuetze: 'obst', stuhl: 'schuhe',
    mail: 'magnet', laser: 'batterie', gummi: 'kette', pflanze: 'giess',
  };

  /* Weicht Gegnern und Geschossen aus und läuft sonst zum nächsten Erfahrungspunkt.
     Kabel im Serverraum sieht er nicht. */
  function steuerung(vorsicht) {
    let merk = null;
    const bot = () => {
      const s = test.s, p = s.p;
      let x = 0, y = 0;
      for (const e of s.foes) {
        const dx = p.x - e.x, dy = p.y - e.y, mitte = Math.hypot(dx, dy), d = mitte - e.r;
        if (d >= 170) continue;
        const w = vorsicht * (e.f.boss ? 5 : 1) * 900 / Math.max(d, 8) ** 1.6;
        x += dx / mitte * w;
        y += dy / mitte * w;
      }
      for (const b of s.bad) {
        const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy);
        if (d < 90) { x += dx / d * vorsicht * 8; y += dy / d * vorsicht * 8; }
      }
      let ziel = null, nah = 1e9;
      for (const g of s.gems) {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (d < nah) { nah = d; ziel = g; }
      }
      if (ziel) { x += (ziel.x - p.x) / nah * 7; y += (ziel.y - p.y) / nah * 7; }

      /* Hängt er an einem Möbelstück fest, läuft er kurz zur Seite. */
      if (!merk || s.T < merk.t) merk = { x: p.x, y: p.y, t: s.T, bis: 0, winkel: 0 };
      if (s.T - merk.t > .5) {
        if (Math.hypot(p.x - merk.x, p.y - merk.y) < 25) {
          merk.bis = s.T + .9;
          merk.winkel = Math.random() < .5 ? 0 : Math.PI;
        }
        merk.x = p.x; merk.y = p.y; merk.t = s.T;
      }
      if (s.T < merk.bis) return [Math.cos(merk.winkel), Math.sin(merk.winkel)];
      const l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
    bot.manual = true;
    return bot;
  }

  /* Bewertet eine Haftnotiz beim Levelaufstieg. */
  function wert(o, p, klug) {
    if (o.evo) return 99;
    if (!klug) return Math.random();
    if (o.ps) {
      const waffe = Object.keys(ZUBEHOER).find(k => ZUBEHOER[k] === o.k);
      return (p.w[waffe] ? 3 : 1) - (p.p[o.k] || 0) * .4 + Math.random();
    }
    if (o.x) return Math.random();
    const neu = Object.keys(p.w).length < 3 ? 3 : 1.5;
    return (p.w[o.k] ? 2.5 + p.w[o.k] * .2 : neu) + Math.random();
  }

  /* Spielt einen Arbeitstag mit 30 Schritten pro Spielsekunde.
     klug: wählt Upgrades mit Plan, sonst zufällig. Was in test.S steht (Figur, Tag, Ort, Shop), gilt. */
  globalThis.spiele = (klug, bisSekunde = 800) => {
    test.bot(steuerung(1.6));
    test.reset();
    const ereignisse = [];
    let zuletzt = '';
    for (let i = 0; i < 60000; i++) {
      const s = test.s;
      if (s.state === 'level') {
        const werte = test.deal.map(o => wert(o, s.p, klug));
        test.choose(werte.indexOf(Math.max(...werte)));
        continue;
      }
      if (s.state !== 'play' || s.T > bisSekunde) break;
      test.update(1 / 30);
      const jetzt = test.ev ? test.ev.k : test.cake ? 'cake' : '';
      if (jetzt !== zuletzt) {
        if (jetzt) ereignisse.push(jetzt + Math.round(s.T));
        zuletzt = jetzt;
      }
    }
    if (test.s.state !== 'end') test.finish(false);
    const s = test.s;
    return {
      sieg: document.getElementById('eh').textContent.includes('Endlich'),
      sekunden: Math.round(s.T),
      level: s.p.lv,
      waffen: { ...s.p.w },
      schaden: { ...s.dealt },
      ereignisse,
    };
  };
})();
