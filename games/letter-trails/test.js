const assert=require('node:assert/strict');const {puzzles,solve,adjacent,clues}=require('./game/puzzles');
let count=0;
for(const [lang,levels] of Object.entries(puzzles)){
  assert.equal(levels.length,12);
  for(const p of levels){
    assert.equal(new Set(p.solution).size,p.length);
    assert.equal(p.solution[0],p.start);assert.equal(p.solution.at(-1),p.end);
    assert(p.solution.every((x,i)=>!i||adjacent(p.solution[i-1],p.size).includes(x)));
    assert(p.given.every(x=>p.solution.includes(x)));
    assert.deepEqual(clues(p.solution,p.size),{rows:p.rows,cols:p.cols});
    assert.deepEqual(solve(p),{count:1,example:p.solution});
    assert.equal(p.solution.map(i=>p.cells[i]).join(''),p.phrase.replaceAll(' ',''));
    count++;
  }
}
console.log(count+' unique puzzles passed all checks');
