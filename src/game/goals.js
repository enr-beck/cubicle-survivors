/* Zielvereinbarung: Einsatz abbuchen, das Ziel während der Runde prüfen und am Ende auszahlen. */
import { GOALS, PAYOUT } from '../data/goals.js';
import { clock, min } from '../util.js';
import { texts, euro } from '../i18n.js';
import { S, save } from '../save.js';
import { game, gearSlots } from '../state.js';
import { say } from './messages.js';

const count = {
  weapons: () => Object.keys(game.p.w).length,
  gear: () => Object.keys(game.p.p).length,
  promotions: () => Object.values(game.p.w).filter((level) => level > 5).length,
};
/* Ab wann ein Ziel nicht mehr zu schaffen ist */
const broken = {
  weapons: (limit) => count.weapons() > limit,
  gear: (limit) => count.gear() > limit,
  health: (limit) => game.p.hp < game.p.mh * limit,
  early: (limit) => game.T >= limit,
  promotions: () => false,
};

/* Das gewählte Ziel für den nächsten Tag, solange das Geld für den Einsatz reicht */
export const agreement = () => (S.goal && S.money >= S.goal.stake ? S.goal : null);

/* Jede Beförderung braucht ihre Ausstattung. Wer weniger davon trägt, muss auch weniger Waffen befördern. */
export const goalLimit = (k, character = game.character) =>
  k === 'promotions' ? min(GOALS[k].limit, gearSlots(character)) : GOALS[k].limit;

export function goalText(k, character) {
  const limit = goalLimit(k, character);
  return texts.goals[k].text(
    k === 'health' ? texts.percent(limit * 100) : k === 'early' ? clock(limit) : limit,
  );
}

/* Der Einsatz ist sofort weg und gespeichert, damit Neuladen eine verlorene Runde nicht rettet.
   Jede Vereinbarung gilt für einen Tag, die tägliche Schicht lässt sie unberührt. */
export function startGoal() {
  game.goal = null;
  if (game.dailyRun || !S.goal) return;
  const goal = agreement();
  S.goal = null;
  if (goal) {
    S.money -= goal.stake;
    game.goal = { ...goal, status: 'open', settled: false };
    say(texts.goal.started(texts.goals[goal.k].name, goalText(goal.k)));
  }
  save();
}

/* Nach dem Sieg über den letzten Boss zählt nichts mehr, auch nicht in den Überstunden. */
export function checkGoal() {
  const { goal } = game;
  if (goal?.status !== 'open' || game.won || !broken[goal.k](goalLimit(goal.k))) return;
  goal.status = 'failed';
  say(texts.goal.failed(texts.goals[goal.k].name));
}

/* Rechnet am ersten Ende der Runde ab und liefert die Vereinbarung, danach nichts mehr. */
export function settleGoal(win) {
  const { goal } = game;
  if (!goal || goal.settled) return null;
  goal.settled = true;
  const limit = goalLimit(goal.k),
    reached = goal.k !== 'promotions' || count.promotions() >= limit;
  goal.status = win && goal.status === 'open' && reached ? 'done' : 'failed';
  if (goal.status === 'done') S.money += goal.stake * PAYOUT;
  return goal;
}

/* Zwischenstand für Pause und Auswahl beim Levelaufstieg, leer ohne laufende Vereinbarung */
export function goalStatus() {
  const { goal } = game;
  if (!goal || goal.settled) return '';
  const t = texts.goal,
    { name } = texts.goals[goal.k];
  if (goal.status === 'failed') return t.failed(name);
  return (
    t.current(name, goalText(goal.k)) +
    (count[goal.k] ? ' ' + t.progress(count[goal.k](), goalLimit(goal.k)) : '')
  );
}
export const stakeHint = () => {
  const { goal } = game;
  return goal?.status === 'open' && !goal.settled ? texts.goal.quitHint(euro(goal.stake)) : '';
};
