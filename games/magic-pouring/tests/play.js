// Plays every level to the end through the page's own buttons.
const {start}=require('./harness');const [a,b]=process.argv.slice(2).map(Number);
const flat=l=>l.map(([n,u])=>n+':'+u).join(',');
let bad=0;const fail=m=>{bad++;console.log('FAIL',m)};
const g=start({blank:true,saved:{level:a}});const {GAME,MP}=g.w;const M=MP;
const same=(where)=>{const s=GAME.state;GAME.shown.bottles.forEach((l,i)=>{const u=l.reduce((x,y)=>x+y[1],0);if(u!==s.bottles[i].length)fail(where+` bottle ${i} shows ${flat(l)} is ${s.bottles[i]}`)});if(GAME.shown.tube[0][1]!==s.tube)fail(where+' tube')};
for(let n=a;n<=b;n++){
  g.run(100);if(GAME.level!==n)fail('level '+GAME.level+' not '+n);
  const units=x=>x.bottles.join('').length+x.tube,u0=units(GAME.state);
  const fast=n%2===0;// even levels: tap much faster than the animation
  if(n%3===0){ // wander, then undo everything
    const s0=JSON.stringify(GAME.state);let k=0;
    for(;k<6;k++){const m=M.moves(GAME.state);if(!m.length)break;const x=m[(k*7)%m.length];g.tap(x[0]);g.run(40);if(g.doc.querySelector(`#spots [data-i="${x[0]}"]`).getAttribute('aria-pressed')!=='true'){g.run(2500);g.tap(x[0])}g.tap(x[1]);g.run(120)}
    if(M.isWon(GAME.state)){fail('won early '+n)}
    g.run(4000);same('wander '+n);const st=g.doc.getElementById('stuck');if(st.hasAttribute('open'))g.click('#stuckUndo');
    let c=0;while(!g.doc.getElementById('undo').disabled&&c++<20)g.click('#undo');
    if(JSON.stringify(GAME.state)!==s0)fail('undo '+n);same('undo '+n)}
  const path=M.solve(GAME.state).path;
  for(const [x,y] of path){let t=0;
    for(;;){g.tap(x);g.run(16);if(g.doc.querySelector(`#spots [data-i="${x}"]`).getAttribute('aria-pressed')==='true')break;g.run(100);if(++t>80){fail('cannot pick '+x+' level '+n);break}}
    const before=JSON.stringify(GAME.state);g.tap(y);if(JSON.stringify(GAME.state)===before)fail(`move ${x}>${y} refused level ${n}`);
    g.run(fast?30:900)}
  if(!M.isWon(GAME.state))fail('not won '+n);if(units(GAME.state)!==u0)fail('liquid lost '+n);
  let t=0;while(!g.doc.getElementById('won').hasAttribute('open')&&t++<40)g.run(500);
  if(!g.doc.getElementById('won').hasAttribute('open'))fail('no win box '+n);same('end '+n);
  if(!g.idle()){g.run(3000);if(!g.idle())fail('never rests '+n)}
  g.click('#next')}
if(g.errors.length)fail(g.errors.join());
console.log(a+'-'+b,bad?bad+' problems':'all fine','saved',g.w.localStorage.getItem('magic-pouring').slice(0,60));
