// 每一关用真的触摸流程走到底：点错、撞头、睡着、提示、中途退出接着玩，都走到
const {make}=require('./h.js'),{Rules}=require((process.env.J||__dirname+'/../game/js/')+'rules.js');const size=[[360,640],[390,844],[412,915],[768,1024],[1180,760]];let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const die=m=>{throw new Error(m)};
let worst=0,ws='';for(let i=+(process.argv[2]||0);i<+(process.argv[3]||60);i++){const [w,h]=size[i%5],a=make(w,h,1,i%2?'en':'zh');a.app.open('lv',i);a.app.tick(1/60);let P=a.app.play,n=0,bumps=0,left=false;const B=()=>a.app.play.B;
 if(P.fit<20)a.tap('zoom');
 while(B().left){n++;P=a.app.play;const b0=B().left;
  if(n===3){const d=B().dogs.find(d=>!d.gone&&!Rules.asleep(B(),d)&&Rules.block(B(),d));if(d&&P.z===1){a.dog(d);a.run(1.2);if(P.bumps!==1||!d.red)die(i+1+' bump '+P.bumps);const l=P.lives;a.dog(d);a.run(1.2);if(P.lives!==l)die('repeat cost');bumps=1}}
  if(n===5&&!left&&B().left>2){left=true;const L=B().left;a.tap('levels');a.app.tick(1/60);a.tap('home');a.app.tick(1/60);a.tap('start');a.run(1.2);P=a.app.play;if(P.i!==i||B().left!==L||P.bumps!==bumps)die(i+1+' resume '+P.i+' '+B().left+' '+L);continue}
  let d;if(P.z>1||rnd()<.2){a.tap('hint');a.app.tick(1/60);d=P.hint;if(!d)die('no hint')}else{const m=Rules.movable(B());d=m[rnd()*m.length|0]}
  a.dog(d,P.z>1?undefined:rnd()*d.cells.length|0);if(B().left!==b0-1)die(`${i+1} ${w}x${h} tap failed z${P.z} dog ${d.id} left ${B().left}`);a.run(rnd()<.3?.25:.05);const t=process.hrtime.bigint();a.app.tick(1/60);const ms=Number(process.hrtime.bigint()-t)/1e6;if(ms>worst){worst=ms;ws=i+1}}
 a.run(4);if(a.app.state.over!=='win')die('no win '+i);const st=a.store.stars[i];if(st!==(bumps?2:3))die('stars '+st);a.tap('next');a.run(.1);if(i<59&&a.app.play.i!==i+1)die('next');process.stdout.write(i+1+(bumps?'b':'')+(P.z>1?'z':'')+' ')}
console.log('\nworst frame ms',worst.toFixed(1),'level',ws);
