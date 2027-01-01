// 用真的按键流程把每一关按解法走一遍；再乱走、撤回、用提示打通
const {make}=require('./h.js');const [k,of,mode]=process.argv.slice(2);const a=make(390,844,.5,'zh',null,true);const LV=require(__dirname+'/../game/js/levels.js').Levels;let seed=7+ +k;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const wait=()=>{let i=0;while(!['idle','over'].includes(a.app.play.phase)&&i++<900)a.app.tick(1/60);return i};const {Model}=require(__dirname+'/../game/js/model.js');let worst=0,st={moves:0,bad:0,redo:0};
for(let i=+k+(+process.argv[5]||0);i<LV.length;i+=+of){a.app.load(i+1);a.run(.2);const P=a.app.play;const t0=Date.now();
 if(mode==='sol'){for(const v of P.L.sol){(v[1]?a.drag:a.tapMove)(...v);worst=Math.max(worst,wait());}console.log(i+1,a.app.state.over&&a.app.state.over.k,'stars',P.stars,'used',P.used,'par',P.L.par,Date.now()-t0+'ms');if(P.stars!==3)process.exitCode=1;}
 else{ // 乱走 4 步，再一直用提示
  for(let q=0;q<4&&P.phase==='idle';q++){const mv=Model.moves(P.m).filter(v=>{const t=Model.clone(P.m);Model.move(t,...v);return Math.max(...t.w.flat().map(Math.abs))<=3});a.drag(...mv[rnd()*mv.length|0]);st.moves++;wait();}
  P.left=60;if(rnd()<.5){const b=P.hist.length;a.tap('undo');a.run(.5);if(P.hist.length!==b-1)throw new Error('undo')}
  let n=0,und=0;while(P.phase==='idle'&&n++<60){a.tap('hint');a.run(.1);if(!P.hint){console.log('no hint',P.tip,P.phase);break}if(P.hint.undo){und++;a.tap('undo');a.run(.4);continue}const h=P.hint;a.drag(h.id,h.e,h.h);st.moves++;wait();}
  console.log(i+1,a.app.state.over&&a.app.state.over.k,'hint steps',n,'undos',und,Date.now()-t0+'ms');if(!a.app.state.over)process.exitCode=1;}
}
console.log('longest wait frames',worst,JSON.stringify(st));
