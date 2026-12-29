/* Statistics in the HR office: runs and wins. */
import { $, clock } from '../util.ts';
import { texts } from '../i18n.ts';
import { ROUND_LIMIT, MIN_TIME, UPGRADE_GROUPS } from '../data/statistics.ts';
import { statistics } from '../game/statistics.ts';

const share = ({ rounds, wins }) => texts.percent(Math.round((wins / rounds) * 100));

const upgradeGroup = (from) => {
  const next = UPGRADE_GROUPS[UPGRADE_GROUPS.indexOf(from) + 1];
  return texts.statistics.upgradeLevels(from, next && next - 1);
};

export function showStatistics() {
  const t = texts.statistics,
    { total, daily, places, days, stress, characters, upgrades } = statistics();
  $('statisticsTotal').textContent = total.rounds
    ? t.total(total.rounds, total.wins, share(total))
    : t.none;
  $('statisticsDetails').hidden = !total.rounds && !daily.rounds;
  $('statisticsHint').textContent = t.hint(ROUND_LIMIT, clock(MIN_TIME));
  $('statistics').innerHTML = [
    [texts.daily.place, places, (k) => texts.places[k].name],
    [texts.daily.day, days, (k) => texts.days[k].name],
    [texts.ui.stress, stress, texts.stress.level],
    [t.upgrades, upgrades, upgradeGroup],
    [texts.daily.character, characters, (k) => texts.characters[k].name],
    [texts.ui.dailyShift, daily.rounds ? [daily] : [], () => t.attempts],
  ]
    .filter(([, list]) => list.length)
    .map(
      ([title, list, name]) =>
        `<div><h4>${title}</h4><dl>${list.map((o) => `<div><dt>${name(o.k)}</dt><dd>${t.wins(o.wins, o.rounds, share(o))}</dd></div>`).join('')}</dl></div>`,
    )
    .join('');
}
