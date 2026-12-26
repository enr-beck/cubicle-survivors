/* Bot, der ganze Arbeitstage spielt. Läuft in Node (siehe simulation.js) und im Browser:
   npm run dev starten, die Adresse mit #test öffnen und in der Konsole eingeben:
   await import('/tests/bot.js'); playDay(true) */
(() => {
  /* Zu welcher Waffe welches Zubehör gehört: beides zusammen ergibt die Weiterentwicklung. */
  const ACCESSORIES = {
    stapler: 'caffeine',
    mugs: 'thickskin',
    punch: 'tiepin',
    spill: 'fruit',
    chair: 'sneakers',
    mail: 'magnet',
    laser: 'battery',
    rubberband: 'clipchain',
    plant: 'wateringcan',
    blaster: 'magazine',
    briefcase: 'filecart',
  };

  /* Weicht Gegnern und Geschossen aus und läuft sonst zum nächsten Erfahrungspunkt.
     Kabel im Serverraum sieht er nicht, auch nicht die des Serverschranks. In der Kantine
     weicht er dem Kellenschlag aus, aber weder Pfützen und Tabletts noch der Suppenwelle.
     In der Chefetage sieht er Kurs und Rotstift, aber weder Drehtüren noch, wen der Schirm schützt. */

  /* Points along the announced lines of the board, close enough to treat them as circles */
  const linePoints = (s) =>
    (s.strikes || []).flatMap(({ points }) =>
      points.slice(1).flatMap(([x2, y2], i) => {
        const [x1, y1] = points[i],
          n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 24);
        return Array.from({ length: n }, (_, j) => ({
          x: x1 + ((x2 - x1) * j) / n,
          y: y1 + ((y2 - y1) * j) / n,
          r: 20,
        }));
      }),
    );
  function steering(caution) {
    let memory = null,
      dangerSince = null,
      swappedAt = null;
    const walk = () => {
      const s = test.s,
        p = s.p;
      let x = 0,
        y = 0;
      for (const e of s.foes) {
        const dx = p.x - e.x,
          dy = p.y - e.y,
          centerDist = Math.hypot(dx, dy),
          d = centerDist - e.r;
        if (d >= 170) continue;
        const w = (caution * (e.f.boss ? 5 : 1) * 900) / Math.max(d, 8) ** 1.6;
        x += (dx / centerDist) * w;
        y += (dy / centerDist) * w;
      }
      for (const b of s.bad) {
        const dx = p.x - b.x,
          dy = p.y - b.y,
          d = Math.hypot(dx, dy);
        if (d < 90) {
          x += (dx / d) * caution * 8;
          y += (dy / d) * caution * 8;
        }
      }
      /* Wolken der erkälteten Kollegin sieht er, die Vorwarnung und den Blick der Mikromanagerin nicht */
      for (const q of s.clouds || []) {
        const dx = p.x - q.x || 0.1,
          dy = p.y - q.y,
          d = Math.hypot(dx, dy);
        if (d < 95) {
          x += (dx / d) * caution * 12;
          y += (dy / d) * caution * 12;
        }
      }
      /* aus den angezeigten Kreisen von Kellenschlag und Virus-Mail läuft er heraus */
      for (const q of [...(s.ladles || []), ...s.foes.filter((e) => e.fuse > 0)]) {
        const dx = p.x - q.x || 0.1,
          dy = p.y - q.y,
          d = Math.hypot(dx, dy);
        if (d < 110) {
          x += (dx / d) * caution * 12;
          y += (dy / d) * caution * 12;
        }
      }
      /* takes the shortest way out of every line of the board */
      for (const strike of s.strikes || []) {
        let closest = null,
          l = 65;
        for (const q of linePoints({ strikes: [strike] })) {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < l) [closest, l] = [q, d];
        }
        if (!closest) continue;
        x += ((p.x - closest.x || 0.1) / (l || 0.1)) * caution * 12;
        y += ((p.y - closest.y) / (l || 0.1)) * caution * 12;
      }
      let goal = null,
        nearest = 1e9;
      for (const g of s.gems) {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (d < nearest) {
          nearest = d;
          goal = g;
        }
      }
      if (goal) {
        x += ((goal.x - p.x) / nearest) * 7;
        y += ((goal.y - p.y) / nearest) * 7;
      }

      /* Hängt er an einem Möbelstück fest, läuft er kurz zur Seite. */
      if (!memory || s.T < memory.t) memory = { x: p.x, y: p.y, t: s.T, until: 0, angle: 0 };
      if (s.T - memory.t > 0.5) {
        if (Math.hypot(p.x - memory.x, p.y - memory.y) < 25) {
          memory.until = s.T + 0.9;
          memory.angle = Math.random() < 0.5 ? 0 : Math.PI;
        }
        memory.x = p.x;
        memory.y = p.y;
        memory.t = s.T;
      }
      if (s.T < memory.until) return [Math.cos(memory.angle), Math.sin(memory.angle)];
      const l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
    /* Rollt wie ein Mensch erst, wenn es eng wird, und das nach einer kurzen Schrecksekunde: bei mehreren
       Gegnern dicht um ihn herum, einem nahen Boss oder in einer angekündigten Gefahr. Liefert die
       Richtung, in der am Ende am meisten Platz ist, sonst null. */
    const dodge = () => {
      const s = test.s,
        { p } = s;
      /* Ältere Fassungen des Spiels, mit denen simulation.js vergleichen kann, haben keine Rolle */
      if (!test.roll || p.roll || p.rollWait > 0) return null;
      const gap = (o, x = p.x, y = p.y) => Math.hypot(o.x - x, o.y - y) - (o.r || 0) - p.r,
        foes = s.foes.filter((e) => e.role !== 'virus' && gap(e) < 300),
        zones = [
          ...(s.clouds || []).map((q) => ({ x: q.x, y: q.y, r: 64 })),
          ...(s.ladles || []).map((q) => ({ x: q.x, y: q.y, r: 80 })),
          ...linePoints(s),
          ...s.foes.filter((e) => e.fuse > 0).map((e) => ({ x: e.x, y: e.y, r: 95 })),
        ],
        danger =
          foes.filter((e) => gap(e) < 28).length >= 3 ||
          foes.some((e) => e.f.boss && gap(e) < 25) ||
          zones.some((q) => gap(q) < 0);
      if (!danger) {
        dangerSince = null;
        return null;
      }
      dangerSince ??= s.T;
      if (s.T - dangerSince < 0.2) return null;
      let best = null,
        most = -Infinity;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * Math.PI,
          x = p.x + Math.cos(a) * 180,
          y = p.y + Math.sin(a) * 180;
        let room = 0;
        for (const o of [...foes, ...zones, ...s.bad]) {
          const d = gap(o, x, y);
          if (d < 90) room -= (o.f?.boss ? 5 : 1) / Math.max(d, 8);
        }
        if (room > most) [best, most] = [a, room];
      }
      return [Math.cos(best), Math.sin(best)];
    };
    /* Vertauscht der Hacker die Steuerung, braucht der Bot wie ein Mensch einen Moment, um umzudenken. */
    const bot = () => {
      const { swap, T } = test.s,
        away = dodge(),
        [x, y] = away || walk();
      if (away) test.roll();
      if (!(swap?.warn <= 0)) swappedAt = null;
      else swappedAt ??= T;
      return swappedAt !== null && T - swappedAt > 0.6 ? [-x, -y] : [x, y];
    };
    bot.manual = true;
    return bot;
  }

  /* Neue Waffe oder Ausstattung, die das Ziel der Zielvereinbarung verfehlen würde */
  function overLimit(o, p) {
    const { goal } = test.s,
      kind = o.ps ? 'gear' : 'weapons',
      owned = o.ps ? p.p : p.w;
    if (o.x || owned[o.k] || goal?.k !== kind || goal.status !== 'open') return false;
    return Object.keys(owned).length >= goal.limit;
  }

  /* Bewertet eine Haftnotiz beim Levelaufstieg. */
  function score(o, p, smart) {
    if (o.evo) return 99;
    if (!smart) return Math.random();
    if (o.ps) {
      const weapon = Object.keys(ACCESSORIES).find((k) => ACCESSORIES[k] === o.k);
      return (p.w[weapon] ? 3 : 1) - (p.p[o.k] || 0) * 0.4 + Math.random();
    }
    /* Das Butterbrot lohnt sich nur bei wenig Leben, kleine Boni immer */
    if (o.x) return o.k === 'bread' && p.hp > p.mh / 2 ? 0 : Math.random();
    const fresh = Object.keys(p.w).length < 3 ? 3 : 1.5;
    return (p.w[o.k] ? 2.5 + p.w[o.k] * 0.2 : fresh) + Math.random();
  }

  /* Streicht Neues, das zu keiner Waffe passt, sobald er drei Waffen hat. Liefert die Karte oder -1. */
  function unwanted(deal, p) {
    if (Object.keys(p.w).length < 3) return -1;
    return deal.findIndex(
      (o) =>
        !o.evo &&
        !o.x &&
        (o.ps
          ? !p.p[o.k] && !Object.keys(p.w).some((weapon) => ACCESSORIES[weapon] === o.k)
          : !p.w[o.k]),
    );
  }

  /* Spielt einen Arbeitstag mit 30 Schritten pro Spielsekunde.
     smart: wählt Upgrades mit Plan, sonst zufällig. Was in test.S steht (Figur, Tag, Ort, Shop), gilt. */
  globalThis.playDay = (smart, untilSecond = 800) => {
    test.bot(steering(1.6));
    test.reset();
    const events = [];
    let lastEvent = '';
    for (let i = 0; i < 60000; i++) {
      const s = test.s;
      if (s.state === 'level') {
        const strike = smart && test.vetoes > 0 ? unwanted(test.deal, s.p) : -1;
        if (strike >= 0) {
          test.strike(strike);
          continue;
        }
        const scores = test.deal.map((o) => (overLimit(o, s.p) ? -1 : score(o, s.p, smart))),
          best = Math.max(...scores);
        if (best < 0) test.decline();
        else test.choose(scores.indexOf(best));
        continue;
      }
      if (s.state !== 'play' || s.T > untilSecond) break;
      test.update(1 / 30);
      const current = test.ev ? test.ev.k : test.cake ? 'cake' : '';
      if (current !== lastEvent) {
        if (current) events.push(current + Math.round(s.T));
        lastEvent = current;
      }
    }
    if (test.s.state !== 'end') test.finish(false);
    const s = test.s;
    return {
      /* Ältere Fassungen des Spiels, mit denen simulation.js vergleichen kann, melden den Sieg nur als Text */
      won: s.won ?? document.getElementById('eh').textContent.includes('Endlich'),
      seconds: Math.round(s.T),
      goal: s.goal?.status,
      level: s.p.lv,
      weapons: { ...s.p.w },
      damage: { ...s.dealt },
      events,
    };
  };
})();
