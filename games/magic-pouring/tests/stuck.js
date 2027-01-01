const {start}=require('./harness');let s=5;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;let shown=0,falseShown=0,missed=0,won=0,none=0,noneWrong=0;
for(const n of [5,10,20,25,26,30,35,36,37,40])for(let k=0;k<3;k++){const g=start({blank:true,saved:{level:n}});const {GAME:G,MP:M}=g.w;
 for(let i=0;i<80;i++){const m=M.moves(G.state);if(!m.length||M.isWon(G.state))break;const x=m[Math.floor(rnd()*m.length)];g.tap(x[0]);g.run(20);g.tap(x[1]);g.run(1300)}
 g.run(3000);const open=g.doc.getElementById('stuck').hasAttribute('open'),dead=!M.moves(G.state).length&&!M.isWon(G.state);
 if(M.isWon(G.state))won++;if(open&&dead)shown++;if(open&&!dead)falseShown++;if(dead&&!open)missed++;
 if(open){g.click('#stuckUndo');g.run(100);g.click('#hint');const t=g.doc.getElementById('tip').textContent;if(t.startsWith('从这里'))none++;else if(!/倒进/.test(t))noneWrong++}}
console.log({shown,falseShown,missed,won,noneAfterUndo:none,noneWrong});
