const assert=require('node:assert/strict'),E=require('../game/engine');
for(let n=1;n<=40;n++){
 const s=E.make(n);assert(s.pieces.length>7);
 for(const p of s.pieces)assert(E.fits(s,p,p.x,p.y));
 let count=s.pieces.length;
 for(const p of s.pieces.slice().reverse()){
  const d=E.canExit(s,p,-1)?-1:1;assert(E.canExit(s,p,d),'solvability '+n);assert(E.move(s,p.id,d,true));assert.equal(s.pieces.length,--count);
 }
}
console.log('40 seeded levels passed overlap, legal exits and constructive solvability.');
