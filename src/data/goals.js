/* Zielvereinbarung: Einsatz vor dem Arbeitstag auf ein Ziel, das man schafft oder nicht.
   Jedes Ziel verlangt zusätzlich, den Tag zu überstehen. Texte stehen in src/lang/.
   Die Grenzen sind mit dem Bot gemessen, siehe planning/decisions.md. */
export const GOALS = {
  /* höchstens so viele verschiedene Waffen */
  weapons: { limit: 2 },
  /* höchstens so viele verschiedene Ausstattungen */
  gear: { limit: 2 },
  /* nie unter diesen Anteil des Lebens fallen */
  health: { limit: 0.5 },
  /* den letzten Boss vor diesem Zeitpunkt besiegen, 525 ist 17:45 Uhr */
  early: { limit: 525 },
  /* so viele Waffen befördern, 4 sind alle, die man tragen kann.
     Der Außendienstler braucht nur 3, siehe goalLimit in src/game/goals.js */
  promotions: { limit: 4 },
};
export const STAKES = [100, 250, 500];
/* So oft kommt der Einsatz zurück, wenn das Ziel geschafft ist */
export const PAYOUT = 2;
