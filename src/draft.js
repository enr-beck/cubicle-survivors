/* Draft only, not part of the game: redesigns start screen and displays for screenshots. */
import { S } from './save.js';
import { texts, euro, language } from './i18n.js';
import { titleCast, placePreview } from './graphics/render.js';
import { ART } from './graphics/art.js';
import { OUTFITS } from './graphics/outfits.js';
import { pen } from './graphics/primitives.js';
import { icon, portrait, bossPortrait } from './graphics/sprites.js';
import { CHARACTERS } from './data/career.js';
import { game } from './state.js';
import { agreement } from './game/goals.js';
import { currentStress } from './game/stress.js';

const $ = (id) => document.getElementById(id);
const T = {
  de: {
    controls: 'Steuerung',
    best: 'Bester Arbeitstag',
    wd: ['MI', 'MO', '31'],
    done: 'erledigt',
  },
  fr: {
    controls: 'Commandes',
    best: 'Meilleure journée',
    wd: ['MER', 'LUN', '31'],
    done: 'traités',
  },
}[language];
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  pad: svg(
    '<path d="M7 7h10a5 5 0 0 1 5 5l-.6 4.6a2.4 2.4 0 0 1-4.3 1L15.400 15H8.600l-1.700 2.600a2.400 2.400 0 0 1-4.300-1L2 12a5 5 0 0 1 5-5zm0 2.500v1.500H5.500v1.600H7V14h1.600v-1.400H10V11H8.600V9.500zm9 .3a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm2 2.300a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z" fill-rule="evenodd"/>',
  ),
  gear: svg(
    '<path fill-rule="evenodd" d="M10 2h4l.6 2.900 1.900 1 2.800-1 2 3.500-2.200 2v2.200l2.200 2-2 3.500-2.800-1-1.900 1.100L14 22h-4l-.6-2.800-1.900-1.100-2.800 1-2-3.500 2.200-2v-2.200l-2.200-2 2-3.500 2.800 1 1.900-1zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/>',
  ),
  news: svg('<path d="M3 10v4h3l9 5V5L6 10zm14-1.500v7a4 4 0 0 0 0-7z"/>'),
};

const BELL =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" stroke="#1f1a24" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22q-5 13 0 27M63 22q5 13 0 27" fill="none" stroke="#d93833" stroke-width="4"/><circle cx="36" cy="36" r="21" fill="#d93833"/><circle cx="36" cy="36" r="8" fill="#fbf6e9"/><path d="M24 27q4-6 10-7" fill="none" stroke="#fff"/><path d="M36 57v6h12" fill="none"/></svg>',
  );
/* The floor with its furniture and enemies, without the player */
function placeScene(place, w = 560, h = 300) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      x.save();
      x.scale(0.8, 0.8);
      x.fillStyle = x.createPattern(im, 'repeat');
      x.fillRect(0, 0, w * 2, h * 2);
      x.restore();
      const l = x.createRadialGradient(w / 2, h * 0.35, 20, w / 2, h * 0.4, w * 0.6);
      l.addColorStop(0, 'rgba(230,255,235,.35)');
      l.addColorStop(1, 'rgba(20,10,30,.3)');
      x.fillStyle = l;
      x.fillRect(0, 0, w, h);
      pen(x);
      const keep = titleCast(place).filter(({ role, y }) => role !== 'hero' && y < 0);
      x.translate(w / 2 - 8, h * 0.8);
      x.scale(1.36, 1.36);
      for (const { k, x: px, y, q } of keep) {
        x.fillStyle = 'rgba(12,26,36,.33)';
        x.beginPath();
        x.ellipse(px, y + 70, ART[k][0] * 0.38 * q, ART[k][0] * 0.14 * q, 0, 0, 7);
        x.fill();
        x.save();
        x.translate(px, y + 70);
        x.scale(q, q);
        ART[k][2](x, 0);
        x.restore();
      }
      ok(c.toDataURL());
    };
    im.src = placePreview(place);
  });
}

function calendar() {
  const n = S.day,
    stress = currentStress(),
    chart =
      '<path d="M66 84h48" stroke="#1f1a24" stroke-width="2.500"/><path d="M69 82V74h8v8zM80 82V66h8v16zM91 82V70h8v12zM102 82V58h8v24z" fill="#d93833" stroke="#1f1a24" stroke-width="2"/>';
  const big = n === 2 ? 34 : 46;
  return `<svg viewBox="0 0 180 104" class="art"><g stroke="#1f1a24" stroke-width="3.500" stroke-linejoin="round">
  <path d="M52 20l78-3 3 76-78 3z" fill="#e6dcc4"/><path d="M50 14h80v80H50z" fill="#fff"/><path d="M50 14h80v20H50z" fill="${['#3d8f86', '#d93833', '#4a3f63'][n]}"/>
  <path d="M68 7v13M112 7v13" stroke-width="7" stroke-linecap="round"/><path d="M68 7v13M112 7v13" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></g>
  <text x="90" y="${n === 2 ? 56 : 81}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${n === 2 ? 22 : T.wd[n].length > 2 ? 40 : big}" fill="#1f1a24">${T.wd[n]}</text>${n === 2 ? chart : ''}
  ${stress ? `<g transform="translate(136 70) rotate(8)"><path d="M-6-20h34v34H-6z" fill="#ff9dae" stroke="#1f1a24" stroke-width="3"/><text x="11" y="5" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="24" fill="#1f1a24">${stress}</text></g>` : ''}</svg>`;
}
const GOAL_ART = {
  weapons: 'briefcase',
  gear: 'piggybank',
  health: 'fruit',
  early: 'timeclock',
  promotions: 'certificate',
};
function contract() {
  const goal = agreement();
  return `<svg viewBox="0 0 180 104" class="art"><g transform="rotate(-3 90 52)"><path d="M42 8h82l14 14v76H42z" fill="#fff" stroke="#1f1a24" stroke-width="3.500" stroke-linejoin="round"/><path d="M124 8v14h14" fill="#e6dcc4" stroke="#1f1a24" stroke-width="3" stroke-linejoin="round"/>
  <path d="M52 20h40" stroke="#1f1a24" stroke-width="5"/><path d="M52 32h${goal ? 32 : 74}M52 41h${goal ? 30 : 66}M52 50h${goal ? 32 : 74}M52 59h${goal ? 26 : 50}" stroke="#cfc5ae" stroke-width="3.500"/>
  <path d="M52 86h44" stroke="#1f1a24" stroke-width="2"/>${goal ? `<path d="M55 83c6-14 9-12 8-3 5-12 8-10 8-2 4-8 7-7 8-1l12-4" fill="none" stroke="#3d6fd1" stroke-width="2.500" stroke-linecap="round"/><image href="${icon(GOAL_ART[goal.k])}" x="88" y="26" width="42" height="42"/>` : '<path d="M52 80l7 6M59 80l-7 6" stroke="#d93833" stroke-width="2.500"/>'}</g>
  ${goal ? `<g transform="translate(130 80) rotate(-10)" fill="none" stroke="#d93833"><rect x="-32" y="-14" width="64" height="27" rx="4" fill="#fbf6e9" stroke-width="3.500"/><text y="7" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="21" fill="#d93833" stroke="none">${euro(goal.stake)}</text></g>` : ''}</svg>`;
}

async function title(variant) {
  document.body.classList.add('draft', 'v' + variant);
  const card = $('title').querySelector('.card'),
    today = $('today'),
    scene = await placeScene(S.place);
  card.querySelector('dl').remove();
  /* tiles */
  const art = [
    `<div class="art photo" style="background:${CHARACTERS[S.character].c}"><img src="${portrait(S.character, S.looks.outfit)}"></div>`,
    `<img class="art scene" src="${scene}">`,
    calendar(),
    contract(),
  ];
  [...today.children].forEach((b, i) => {
    b.classList.add('t' + i);
    b.innerHTML = `<div class="frame">${art[i]}</div><div class="cap">${b.innerHTML}</div>`;
  });
  /* secondary modes with pictures */
  const pic = { todaily: 'cal', toMarathon: 'manager', toshop: 'money' };
  for (const [k, a] of Object.entries(pic)) {
    const b = $(k) || card.querySelector('.' + k);
    let label = b.textContent,
      extra = '';
    if (k === 'toshop') [label, extra] = [texts.ui.office, euro(S.money)];
    b.innerHTML = `<img src="${icon(a)}"><span>${label}</span>${extra ? `<em>${extra}</em>` : ''}`;
  }
  const links = card.querySelector('.links');
  $('titleSettings').innerHTML = ICONS.gear + `<span>${texts.ui.settings}</span>`;
  $('news').innerHTML = ICONS.news + `<span>${texts.ui.changelog}</span>`;
  links.insertAdjacentHTML(
    'afterbegin',
    `<button id="controls">${ICONS.pad}<span>${T.controls}</span></button>`,
  );
  const note = document.createElement('div');
  note.id = 'bestNote';
  note.innerHTML = `<b>${T.best}</b><span>${texts.title.best(true, '17:00', 1204)}</span>`;
  if (innerWidth < 701) today.before(note);
  else card.append(note);
}

function hudDraft() {
  const c = CHARACTERS[S.character],
    hp = $('hp'),
    lvl = $('lvl'),
    badge = document.createElement('div');
  document.body.classList.add('draft');
  badge.id = 'badge';
  badge.style.setProperty('--c', c.c);
  hp.parentNode.append(badge);
  badge.innerHTML = `<div class="strip"><i></i><span>${texts.characters[S.character].name}</span></div><div class="photo"><img src="${portrait(S.character, S.looks.outfit)}"></div><div class="data"><div class="line"><strong></strong><span></span></div></div>`;
  badge.querySelector('.data').prepend(hp);
  lvl.hidden = true;
  const boss = $('boss'),
    name = boss.firstElementChild;
  name.insertAdjacentHTML('afterend', '<div class="face"><img></div>');
  boss.insertAdjacentHTML('beforeend', '<p><strong></strong><em></em></p>');
  let lastName;
  const tick = () => {
    requestAnimationFrame(tick);
    if (!game.p) return;
    badge.querySelector('strong').textContent = texts.offers
      ? (language === 'fr' ? 'Niveau ' : 'Level ') + game.p.lv
      : '';
    badge.querySelector('.line span').textContent = game.kills + ' ' + T.done;
    badge.classList.toggle('low', game.p.hp < game.p.mh * 0.3);
    if (name.textContent !== lastName) {
      lastName = name.textContent;
      const [, a, b] = lastName.match(/^(.*?)(?: \((.*)\))?$/);
      boss.querySelector('p strong').textContent = a;
      boss.querySelector('p em').textContent = b || '';
      const ev = !game.boss;
      boss.classList.toggle('event', ev);
      if (game.boss) boss.querySelector('.face img').src = bossPortrait(game.boss.k);
      else boss.querySelector('.face img').src = BELL;
    }
  };
  tick();
}
function help() {
  const u = texts.ui,
    k = (...a) => a.map((x) => `<kbd>${x}</kbd>`).join('');
  const finger = svg(
    '<path d="M9 21c-2-2-4-5-5-7 1-1.500 2.500-1 4 .8V4a1.700 1.700 0 0 1 3.400 0v6l6 1.300c1.500.4 2.200 1.500 2 3L18.500 21z"/>',
  );
  const d = document.createElement('div');
  d.id = 'help';
  d.innerHTML = `<div><h2>${T.controls}</h2><section><h3>${u.move}</h3><div class="keys">${k('W', 'A', 'S', 'D')}<i></i>${k('←', '↑', '↓', '→')}</div><div class="keys" style="margin-top:8px">${ICONS.pad}${finger}</div></section><section><h3>${u.attack}</h3>${u.attackHow}</section><section><h3>${u.dodge}</h3><div class="keys">${k('Leertaste')}<i></i><kbd class="a">A</kbd><i></i><img src="${icon('rollchair')}"></div></section><button class="alt" style="margin-top:8px">${u.back}</button></div>`;
  document.body.append(d);
}
window.draft = { title, hudDraft, help };
