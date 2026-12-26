/* Worin Gegner zerfallen, wenn man sie besiegt. Nur fürs Auge, das Verhalten der Teile steht in src/game/debris.js.
   cut: Die Zeichnung selbst bricht in Stücke. Nur bei Dingen, nie bei Menschen und Tieren.
   Alles andere sind Teilchen mit ihren Farben. */
const PAPER = ['#fff', '#fbf6e9', '#dfe6ee'];
const SPARK = ['#ffd94a', '#fff3b0', '#ff9a3c'];
const CAKE = ['#e0a35c', '#ff9dae', '#fbf6e9'];
/* Menschen verlieren nur ihre Unterlagen */
const worker = (...colors) => ({ paper: [...PAPER, ...colors] });

export const DEBRIS = {
  note: { cut: true, paper: ['#ffd94a', '#ffe98a'] },
  mail: { cut: true, paper: PAPER },
  binder: { cut: true, paper: PAPER, shard: ['#3d6fd0', '#28324a'] },
  phone: { cut: true, spark: SPARK, shard: ['#dc3a35', '#4b4562'] },
  cal: { cut: true, paper: [...PAPER, '#dc3a35'] },
  mini: { cut: true, paper: PAPER },
  xls: { cut: true, paper: [...PAPER, '#5cae5a'] },
  consultant: worker('#ffd94a'),
  chatterbox: worker('#ff9dae'),
  thief: worker('#6fd0ff'),
  copier: { cut: true, paper: PAPER, spark: SPARK },
  sneezer: worker('#d6e87a'),
  micromanager: worker('#ff9dae'),
  error: { cut: true, spark: ['#ff6a5c', '#ffd94a'], shard: ['#fff', '#dc3a35'] },
  packet: { cut: true, spark: ['#6fd0ff', '#dff6ff'], shard: ['#3d6fd0', '#8fb4ff'] },
  drive: { cut: true, spark: SPARK, shard: ['#a9b3bf', '#5b6488'] },
  router: { cut: true, spark: ['#8ff0a8', '#ffd94a'], shard: ['#3a4468', '#dc3a35'] },
  ad: { cut: true, spark: SPARK, shard: ['#3d6fd0', '#fff', '#5cae5a'] },
  miniad: { cut: true, shard: ['#3d6fd0', '#fff'] },
  log: { cut: true, spark: ['#8ff0a8', '#6fd0ff'], shard: ['#28324a', '#5b6488'] },
  octopus: { drop: ['#8a5cc8', '#b48ae8'], paper: PAPER },
  backup: { cut: true, spark: SPARK, shard: ['#4b5672', '#ff9a3c'] },
  virus: { cut: true, drop: ['#c6f24a', '#6d8a2a'], paper: PAPER },
  pea: { drop: ['#8fce4a', '#5d8f2c'], crumb: ['#8fce4a', '#b9e67c'] },
  fly: { drop: ['#5b7ea0', '#dff3ff'] },
  tureen: { cut: true, drop: ['#a9c653', '#ff8a3c'], shard: ['#fff', '#5b8fb0'] },
  microwave: { cut: true, spark: SPARK, shard: ['#5b6488', '#ffd06a'] },
  gateau: { cut: true, crumb: CAKE },
  slice: { cut: true, crumb: CAKE },
  menu: { cut: true, shard: ['#2f4a40', '#6b3d2c'], paper: ['#ffd94a', '#fff'] },
  cutlery: { shard: ['#c7d0dc', '#fff'], paper: PAPER },
  waffle: { cut: true, crumb: ['#e8b04a', '#c4843a'], spark: SPARK },
  printer: { cut: true, paper: PAPER, spark: SPARK, shard: ['#5b6488', '#c7d0dc'] },
  meeting: { paper: [...PAPER, '#ffd94a'], crumb: ['#c4843a', '#e8b04a'] },
  cabinet: { cut: true, spark: ['#6fd0ff', '#fff3b0'], shard: ['#5b6488', '#28324a'] },
  hacker: { spark: ['#8ff0a8', '#fff'], paper: PAPER },
  update: { cut: true, shard: ['#3d6fd0', '#fff', '#c7d6ef'], spark: ['#6fd0ff', '#fff'] },
  dishwasher: { cut: true, drop: ['#7fc4dd', '#dff3ff'], shard: ['#fff', '#c7d0dc'], spark: SPARK },
  queue: worker('#5b8fb0'),
  guest: worker('#5b8fb0'),
  cook: { drop: ['#a9c653', '#ff8a3c'], crumb: CAKE, paper: PAPER },
  shredder: {
    cut: true,
    paper: [...PAPER, '#ff9dae'],
    spark: SPARK,
    shard: ['#4b5672', '#c7d0dc'],
  },
  golfcart: { shard: ['#fff', '#2f6b4f'], paper: PAPER, spark: SPARK },
  ceo: worker('#ffd94a', '#5cae5a'),
  cfo: worker('#ffd94a', '#dc3a35'),
  chro: worker('#d9c8f0'),
  manager: worker('#ffd94a', '#5cae5a'),
};
