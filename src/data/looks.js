/* Outfits and floor coverings from the HR office. They only change the looks.
   Names are in src/lang/, drawing happens in src/graphics/outfits.js and src/graphics/floors.js. */

export const LOOKS = {
  outfit: {
    headband: { p: 100 },
    partyhat: { p: 150 },
    shades: { p: 250 },
    santahat: { p: 250 },
    propeller: { p: 350 },
    cape: { p: 500 },
    wizardhat: { p: 600 },
    crown: { p: 1500 },
  },
  /* c: the two base colours. They are about as light as the floors that come with the game,
     so that cables, puddles and warning circles are just as easy to see. */
  floor: {
    parquet: { p: 250, c: ['#7f7263', '#786b5d'] },
    chess: { p: 300, c: ['#4d6f8e', '#5c7f9d'] },
    lawn: { p: 450, c: ['#4a7d49', '#437442'] },
    playrug: { p: 700, c: ['#447c66', '#666d7f'] },
    stars: { p: 900, c: ['#5f5792', '#665e9a'] },
  },
};
