import load from './environment.js';
const test = await load(); await import('./bot.js');
const { game } = await import('../src/state.js');
const { ACHIEVEMENTS } = await import('../src/data/career.js');
let out=[];
for (const place of ['office','server','mailroom','carpark']) for (const day of [0,2]) for(let i=0;i<4;i++){
 Object.assign(test.S,{character:'hero',day,place,stress:0,upgrades:{},achievements:Object.keys(ACHIEVEMENTS)});
 const o=[];const r=playDay(true,900);
 out.push([place,day,Math.round(r.seconds),game.kills,(game.kills/r.seconds).toFixed(1),game.bonus,r.won]);
}
console.log(out.map(x=>x.join(' ')).join('\n'));
