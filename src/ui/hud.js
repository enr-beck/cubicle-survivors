/* Anzeigen während des Spiels. */
import { $, min, clamp, clock } from '../util.js';
import { EVENT } from '../data/days.js';
import { game } from '../state.js';

const last = {};
const set = (k, v, fn) => {
  if (last[k] !== v) {
    last[k] = v;
    fn(v);
  }
};

export function hud() {
  set('c', clock(game.T), (v) => ($('clock').textContent = v));
  set('h', Math.ceil(game.p.hp) + ' / ' + game.p.mh, (v) => {
    $('hp').lastChild.textContent = v;
    $('hp').firstChild.style.width = (game.p.hp / game.p.mh) * 100 + '%';
  });
  set(
    'x',
    Math.round((game.p.xp / game.p.need) * 200) / 2,
    (v) => ($('xp').firstChild.style.width = min(100, v) + '%'),
  );
  set(
    'l',
    'Level ' + game.p.lv + ', ' + game.kills + ' erledigt',
    (v) => ($('lvl').textContent = v),
  );
  set('w', game.p.hp < game.p.mh * 0.3, (v) => ($('edge').className = v ? 'low' : ''));
  set(
    'b',
    game.boss ? game.boss.f.boss : game.ev ? EVENT[game.ev.k].n : game.cake ? EVENT.cake.n : '',
    (v) => {
      $('boss').hidden = !v;
      $('boss').firstElementChild.textContent = v;
    },
  );
  if (game.boss || game.ev || game.cake)
    $('boss').querySelector('i').style.width =
      clamp(
        (game.boss
          ? game.boss.hp / game.boss.mh
          : game.ev
            ? game.ev.t / game.ev.n
            : game.cake.hp / 60) * 100,
        0,
        100,
      ) + '%';
}
