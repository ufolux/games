const assert=require('node:assert/strict'),L=require('../game/logic');
let losses=0;
for(let i=1;i<=30;i++){
 const st=L.make(i),path=L.solve(st);assert(path,'solvable '+i);let s=st;
 for(const c of path){const before=JSON.stringify(s);const n=L.move(s,c);assert.equal(JSON.stringify(s),before);assert.equal(n.boarded+L.sum(n.loop)+n.queues.reduce((a,q)=>a+L.sum(q),0),n.total);assert(L.sum(n.loop)<=n.capacity);s=n}
 assert.equal(s.status,'win');assert.equal(s.departed,s.fleet.length);
 for(let trial=0;trial<50;trial++){let t=st;while(t.status==='play'){const q=t.queues.map((a,i)=>a.length?i:-1).filter(i=>i>=0);t=L.move(t,q[(trial+t.turns)%q.length])}if(t.status==='lose')losses++}
}
assert(losses>0);console.log('30 levels verified; '+losses+' losing trial routes found.');
