const assert=require('node:assert/strict'), levels=require('../game/levels.js');
for(const {n,g,rows,cols,h} of levels){
 const opts=h.map((_,i)=>{let rr=g.flatMap((j,k)=>j===i?[Math.floor(k/n)]:[]);return Array.from({length:Math.max(...rr)-Math.min(...rr)+2},(_,k)=>Math.min(...rr)+k)});
 const targets=rows.concat(cols);
 let combos=0;
 const values=opts.map((op,i)=>op.map(height=>{let c=Array(n*2).fill(0);g.forEach((j,k)=>{if(j===i&&Math.floor(k/n)>=height){c[Math.floor(k/n)]++;c[n+k%n]++}});return c}));
 const maxs=Array.from({length:opts.length+1},()=>Array(n*2).fill(0));
 for(let i=opts.length-1;i>=0;i--)for(let k=0;k<2*n;k++)maxs[i][k]=maxs[i+1][k]+Math.max(...values[i].map(v=>v[k]));
 function go(i,left){if(left.some((v,k)=>v<0||v>maxs[i][k]))return;if(i===opts.length){combos++;return}for(let v of values[i])go(i+1,left.map((x,k)=>x-v[k]));}
 go(0,targets);assert.equal(combos,1,'unique solution');
 const counts=Array(n*2).fill(0);g.forEach((j,k)=>{if(Math.floor(k/n)>=h[j]){counts[Math.floor(k/n)]++;counts[n+k%n]++}});assert.deepEqual(counts,targets)
}
console.log(levels.length+' puzzles have verified unique solutions');
