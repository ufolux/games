// 像人一样一下一下点，把关卡从头走到尾：node play.js 起 止（从 0 数）。检查沙子一粒不多一粒不少、能过关、星星对
const H=require('./h.js'),{Play}=require(H.J+'play.js'),{Levels}=require(H.J+'levels.js'),{Sand}=require(H.J+'sand.js'),[a,b]=[+process.argv[2]||0,+process.argv[3]||Levels.length];let bad=0;
for(let i=a;i<b;i++){const g=H.make(390,780,.5);g.app.open(i);const P=g.app.play,m=P.m;let w=20,n=0,stirs=0;const caps=m.lot.all.reduce((s,e)=>s+e.cap,0),all=Sand.W*Sand.H;if(caps!==all){bad++;console.log(i+1,'装不平',caps)}
 for(let t=0;t<60*240&&g.app.state.over!=='win';t++){g.app.tick(1/60);if(t%30===0){const inb=m.riders.reduce((s,r)=>s+r.got,0);let c=0;for(const v of m.sand.col)if(v)c++;if(c!==m.sand.left){bad++;console.log(i+1,'沙子数不对');break}}
  if(g.app.state.over==='lose'){g.run(.6);g.tap('turn');stirs++;continue}if(w-->0||P.phase!=='play')continue;const e=Play.bot(m,.97,Math.random);if(e){g.ele(e);n++;w=24+Math.random()*30|0}}
 const ok=g.app.state.over==='win'&&g.store.stars[i]===(stirs?stirs>1?1:2:3);if(!ok)bad++;console.log(i+1,ok?'过关':'没过','点了',n,'象',m.lot.all.length,'秒',Math.round(m.t/60),stirs?'翻沙 '+stirs:'')}
console.log(bad?'有问题 '+bad:'都好');process.exit(bad?1:0);
