const assert=require('node:assert/strict');
const B=require('../game/engine');
let s=B.make('stages',1,742);
assert.equal(s.cells.length,63);
const group=B.groups(s.cells)[0],start=s.cells[group[0]],e=start.e;
const c=B.merge(s,group[0]);assert.equal(c.e,e+1);assert.equal(c.gain,(2**(e+1))*group.length);assert.equal(s.score,c.gain);assert.equal(s.moves,B.stages[0].moves-1);assert(s.cells.some(x=>x.id===start.id&&x.e===e+1));assert.equal(new Set(s.cells.map(x=>x.id)).size,63);
s=B.undo(s);assert.equal(s.score,0);assert.equal(s.undo,1);assert.equal(s.moves,B.stages[0].moves);assert(B.hint(s).length>=2);assert.equal(s.hint,2);assert(B.shuffle(s));assert.equal(s.shuffle,1);
let diag=Array.from({length:63},(_,i)=>({id:i,e:i+1}));diag[8].e=diag[0].e;assert.deepEqual(B.group(diag,0),[0]);diag[1].e=diag[0].e;assert.equal(B.group(diag,0).length,3);
for(let level=1;level<=B.LEVELS;level++){for(let seed=1;seed<=12;seed++){let a=B.make('stages',level,seed);while(!B.result(a)){const g=B.groups(a.cells).sort((x,y)=>a.cells[y[0]].e-a.cells[x[0]].e||y.length-x.length)[0];assert(g);assert(B.merge(a,g[0]));assert(a.cells.every(Boolean));assert(new Set(a.cells.map(x=>x.id)).size===63);}assert(['win','lose'].includes(B.result(a)));}}
const en=B.make('endless',1,12);for(let i=0;i<250;i++){const g=B.groups(en.cells).sort((x,y)=>y.length-x.length)[0];assert(B.merge(en,g[0]));assert.equal(B.result(en),null);}assert.equal(en.moves,null);assert.equal(en.turn,250);
console.log('Engine tests passed: 216 seeded stage runs, endless, scoring, tools and adjacency');
