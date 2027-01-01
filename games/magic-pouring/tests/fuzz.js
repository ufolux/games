const {start}=require('./harness');const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(+process.argv[2]);
let stuck=0,won=0,hints=0,none=0,bad=0;const g=start({blank:true,saved:{level:20+(+process.argv[2])%20}});const G=g.w.GAME,el=i=>g.doc.getElementById(i);
const tot=()=>G.state.bottles.join('').length+G.state.tube;
for(let k=0;k<2500;k++){const u=tot(),l=G.level;const r=rnd();
 if(el('stuck').hasAttribute('open')){stuck++;g.click(rnd()<.5?'#stuckUndo':'#stuckAgain')}
 else if(el('won').hasAttribute('open')){won++;g.click('#next')}
 else if(r<.03)g.click('#undo');else if(r<.06){g.click('#hint');hints++;if(el('tip').textContent.startsWith('从这里'))none++}
 else if(r<.063)g.click('#again');else{const s=g.doc.querySelectorAll('#spots button');s[Math.floor(rnd()*s.length)].click()}
 if(G.level===l&&tot()!==u){bad++;console.log('liquid changed')}
 g.run(rnd()<.6?30:300)}
g.run(4000);G.shown.bottles.forEach((l,i)=>{if(l.reduce((a,b)=>a+b[1],0)!==G.state.bottles[i].length)bad++});
console.log({stuck,won,hints,none,bad,errors:g.errors});
