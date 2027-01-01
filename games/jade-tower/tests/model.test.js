const assert=require('node:assert/strict');
const m=require('../game/model.js');
let simulated=0, reshuffles=0;
for(let level=1;level<=m.LEVELS;level++) {
 for(let seed=1;seed<=30;seed++) {
  const c=m.generate(level,seed),total=c.flat().length,rand=m.random(seed+level);
  assert.equal(total%2,0);
  let removed=0;
  while(removed<total){
   let pairs=m.legalPairs(c);
   if(!pairs.length){m.assign(c,rand);reshuffles++;pairs=m.legalPairs(c);}
   assert(pairs.length,'shuffle must give a move');
   let [a,b]=pairs[Math.floor(rand()*pairs.length)];
   assert.equal(a.type,b.type); assert.notEqual(a.c,b.c);
   assert(m.remove(c,a,b));removed+=2;
  }
  assert(c.every(col=>!col.length));simulated++;
 }
}
assert(!m.removable([[{id:1,c:0,type:0},{id:2,c:0,type:0}], [{id:3,c:1,type:0},{id:4,c:1,type:0}]],{id:1,c:0,type:0},{id:4,c:1,type:0}));
console.log(simulated+' seeded towers complete; '+reshuffles+' recoverable shuffles');
