const {make,sheet}=require('./h.js'),{Rules}=require(__dirname+'/../game/js/rules.js');let o=[];
const a=make(390,844,1.2,'zh');
// 随便遛遛 20 个院子
for(let n=1;n<=24;n++){const t=Date.now();a.app.open('free',n);const g=Date.now()-t;a.app.tick(1/60);const P=a.app.play,B=P.B;if([4,9,24].includes(n)){a.run(.1);o.push(a.copy())}let c=0;while(B.left){a.dog(Rules.movable(B)[0]);a.app.tick(1/60);if(c++>900)throw new Error('stuck '+n)}process.stdout.write(n+':'+P.total+'/'+g+'ms ')}
// 骨头用完 -> 再给三根 -> 接着走 -> 一颗星
a.app.open('lv',11);a.run(.1);while(a.app.play.phase==='play'){const B=a.app.play.B;a.dog(B.dogs.find(d=>!d.gone&&!d.red&&Rules.block(B,d)));a.run(.9)}a.run(1.2);if(a.app.state.over!=='lose')throw 1;const s=a.store;const r=make(390,844,1,'zh',JSON.parse(JSON.stringify(s)));r.tap('start');r.run(1.3);console.log('\nreload after lose ->',r.app.state.over);a.tap('more');a.run(.1);while(a.app.play.B.left){a.dog(Rules.movable(a.app.play.B)[0]);a.run(.03)}a.run(4);console.log('stars after continue',a.app.play.stars,a.app.state.over);
// 放大、双指、拖动、按住看路后滑开不算点
a.app.open('lv',59);a.run(.1);const P=a.app.play;let p=a.app;p.down(1,150,400);p.down(2,250,400);for(let i=1;i<=20;i++){p.move(1,150-i*4,400-i*3);p.move(2,250+i*4,400+i*3);p.tick(1/60)}p.up(1,0,0);p.up(2,0,0);a.run(.3);console.log('pinch z',P.z.toFixed(2),'left',P.B.left);const x0=P.px;p.down(1,200,400);for(let i=1;i<=20;i++){p.move(1,200-i*6,400-i*3);p.tick(1/60)}p.up(1,80,340);a.run(.3);console.log('pan',x0.toFixed(0),P.px.toFixed(0),'left',P.B.left,'bumps',P.bumps);o.push(a.copy());
// 帧耗时
for(const [l,z] of [[59,1],[59,0],[40,0]]){a.app.open('lv',l);a.app.tick(1/60);if(z)a.tap('zoom');a.app.tick(1/60);a.app.tick(1/60);const t=process.hrtime.bigint();for(let i=0;i<60;i++)a.app.tick(1/60);console.log('lv',l+1,z?'zoomed':'fit','ms/frame',(Number(process.hrtime.bigint()-t)/6e7).toFixed(2))}
const b=make(1180,760,.9,'en');b.app.open('lv',23);b.run(.2);o.push(b.copy());const c=make(844,390,.9,'en');c.run(.1);o.push(c.copy());c.app.open('lv',10);c.run(.2);o.push(c.copy());sheet(o,'m1');
