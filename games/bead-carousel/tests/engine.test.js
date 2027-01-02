const P=require('../game/engine.js'),assert=require('node:assert/strict');
for(let n=1;n<=P.MAX;n++){
 let s=P.level(n),route=P.solve(s),total=s.targets.flat().length;assert.equal(route.length,total);
 const old=JSON.stringify(s);P.move(s,route[0]);assert.equal(JSON.stringify(s),old);
 for(const i of route){const moved=P.move(s,i);assert.ok(moved);s=moved.state;assert.ok(s.buffer.length<=s.cap);assert.equal(s.targets.flat().length,s.lanes.flat().length+s.buffer.length)}
 assert.ok(P.win(s));assert.equal(s.buffer.length,0);assert.equal(s.lanes.flat().length,0);
}
assert.equal(P.move({targets:[[0]],lanes:[[1]],buffer:[2],cap:1},0),null);
assert.deepEqual(P.move({targets:[[0,1]],lanes:[[0]],buffer:[1],cap:2},0).clear.map(c=>c.color),[0,1]);
console.log('30 levels solvable; capacity, chain and nonmutating moves passed.');
