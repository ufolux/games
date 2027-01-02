const assert=require('node:assert/strict'),P=require('../game/engine.js');
for(let level=1;level<=40;level++){
 const p=P.create(level);assert.ok(p.tiles.length>=5);assert.equal(new Set(p.tiles.map(t=>P.key(t.x,t.y))).size,p.tiles.length);
 let t=p.tiles.slice();for(const step of p.solution){const tile=t.find(o=>o.id===step.id);assert.ok(P.preview(p,t,tile,step).exact,'solution '+level+' '+step.id);t=t.filter(o=>o.id!==step.id);}
 assert.equal(t.length,0);
 // Even greedy valid moves do not make a puzzle impossible: removing tiles only opens space.
 t=p.tiles.slice();while(t.length){const h=P.hint(p,t);assert.ok(h,'greedy '+level);assert.ok(P.preview(p,t,t.find(o=>o.id===h.id),h).exact);t=t.filter(o=>o.id!==h.id);}
 assert.deepEqual(p,P.create(level));
}
console.log('40 deterministic solvable levels and greedy validity passed');
