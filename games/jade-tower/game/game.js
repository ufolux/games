'use strict';
const $=id=>document.getElementById(id), canvas=$('tower'),ctx=canvas.getContext('2d'), model=TowerModel;
const storeKey='jade-tower-v1';
const strings={
zh:{title:'玉环叠塔',level:'关卡',progress:'已清除',time:'用时',drag:'拖动旋转',clear:'圆满！',advance:'下一关',again:'再玩一次',hint:'提示',shuffle:'重排',restart:'重玩',instructions:'配对每列最上方的相同玉牌。拖动或按方向键旋转塔身，找到背面的牌。',footer:'无需赶时间 · 享受每次瓦解',locked:'请先移除上方玉牌',different:'图案不同，再找找',blocked:'保留两列玉牌，才能配对',shuffled:'玉牌已重排，继续配对',noPairs:'没有可配对的玉牌，请重排',hinted:'亮起的两张玉牌是一对',complete:'本关用时',all:'恭喜通关！',selected:'已选中，寻找相同玉牌'},
en:{title:'Jade Tower',level:'LEVEL',progress:'CLEARED',time:'TIME',drag:'DRAG TO ROTATE',clear:'Tower cleared!',advance:'Next level',again:'Play again',hint:'Hint',shuffle:'Shuffle',restart:'Replay',instructions:'Match identical topmost tiles in different columns. Drag or use arrow keys to find the tiles behind the tower.',footer:'NO RUSH · ENJOY THE FALL',locked:'Remove the tiles above first',different:'Those tiles have different symbols',blocked:'Keep two columns available to match',shuffled:'Tiles shuffled. Keep matching!',noPairs:'No available pairs. Shuffle to continue.',hinted:'Match the two glowing tiles',complete:'Time',all:'All towers cleared!',selected:'Selected. Find its twin'}
};
const glyphs=['✦','☯','❖','✿','☀','☾','竹','山','水','雲','星','風'],colors=['#286a58','#ae4b37','#296790','#934c82','#b46d20','#537873','#2a7353','#9d5841','#306f9c','#6b5b84','#a86523','#37665e'];
let lang='zh',muted=false,unlocked=1,level=1,seconds=0,started=false,won=false,columns=[],total=0,selected=null,hints=[],rotation=0,particles=[],faces=[],W=0,H=0,dpr=1,geo=null,lastFrame=0,gesture=null,toastTimer=0,winTimer=0,velocity=0,raf=0,preferReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{let data=JSON.parse(localStorage.getItem(storeKey)||'{}');lang=data.lang==='en'||data.lang==='zh'?data.lang:/^zh/i.test(navigator.language||'')?'zh':'en';muted=!!data.muted;unlocked=Math.min(model.LEVELS,Math.max(1,Number(data.unlocked)||1));level=Math.min(unlocked,Math.max(1,Number(data.level)||1));}catch{}
const tr=k=>strings[lang][k];
function save(){try{localStorage.setItem(storeKey,JSON.stringify({lang,muted,unlocked,level}));}catch{}}
function localize(){document.documentElement.lang=lang==='en'?'en':'zh-CN';document.title=tr('title');document.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));$('language').textContent=lang==='en'?'中文':'EN';$('sound').textContent=muted?'♪̸':'♫';$('sound').setAttribute('aria-pressed',String(!muted));}
function notify(key){$('status').textContent=tr(key);$('status').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('status').classList.remove('visible'),key==='selected'?950:1800);}
function fmt(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function hud(){let count=columns.reduce((s,c)=>s+c.length,0);$('lv').textContent=String(level).padStart(2,'0');$('remaining').textContent=(total-count)+'/'+total;$('bar').style.width=(100*(total-count)/total)+'%';$('clock').textContent=fmt(seconds);$('prev').disabled=level<=1;$('next').disabled=level>=unlocked;$('advance').textContent=level===model.LEVELS?tr('all'):tr('advance');$('advance').disabled=level===model.LEVELS;}
function reset(l){clearTimeout(winTimer);level=l;columns=model.generate(level);total=columns.reduce((n,c)=>n+c.length,0);selected=null;hints=[];particles=[];rotation=0;velocity=0;gesture=null;seconds=0;started=false;won=false;$('win').hidden=true;$('status').classList.remove('visible');hud();save();requestDraw();}
function rotate(a){rotation=(rotation+a)%(Math.PI*2);requestDraw();}
function resize(){let r=canvas.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);requestDraw();}
function geometry(){const n=columns.length,height=4+Math.floor((level-1)/4),radius=n/(2*Math.PI)*1.03,pitch=0.8,outer=radius+.12;
 const scale=Math.min((W-20)/(outer*2+.22),(H-96)/(height*pitch*.91+outer*.828+.4));
 return {n,height,radius,outer,inner:radius-.40,pitch,s:scale,cx:W*.5,cy:(H-47)*.5+(height*pitch*.91)*scale/2};
}
function point(r,a,y){let x=r*Math.sin(a+rotation),z=r*Math.cos(a+rotation);return {x:geo.cx+x*geo.s,y:geo.cy-y*.91*geo.s+z*.414*geo.s,d:z*.91+y*.414};}
function poly(p,fill,stroke='#423c246b',width=.8){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function mix(hex,k){let n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')';}
function quadAt(p,u,v){let a={x:p[0].x+(p[1].x-p[0].x)*u,y:p[0].y+(p[1].y-p[0].y)*u},b={x:p[3].x+(p[2].x-p[3].x)*u,y:p[3].y+(p[2].y-p[3].y)*u};return {x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v};}
function tileSymbol(f,t,shade,active){
 const p=f.p,top=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),height=Math.hypot(p[3].x-p[0].x,p[3].y-p[0].y);
 if(top<5)return;
 const inset=[[.13,.13],[.87,.13],[.87,.87],[.13,.87]].map(([u,v])=>quadAt(p,u,v));
 poly(inset,mix(active?'#fffae7':'#e3d9b2',shade),'#3a604540',.6);
 const q=quadAt(p,.5,.52), ux=(p[1].x-p[0].x)/top,uy=(p[1].y-p[0].y)/top;
 ctx.save();ctx.translate(q.x,q.y);ctx.transform(ux,uy,0,1,0,0);ctx.scale(Math.min(1,top/height),1);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(height*.69)+'px Georgia,"Noto Sans CJK SC",serif';ctx.fillStyle=colors[t.type];ctx.fillText(glyphs[t.type],0,0);ctx.restore();
}
function drawTower(){geo=geometry();faces=[];const {n,outer,inner,pitch,s}=geo;
 // cast shadow and ornamental jade tray
 ctx.save();ctx.translate(W/2,geo.cy+outer*.414*s+10);ctx.scale(1,.37);let g=ctx.createRadialGradient(0,0,0,0,0,outer*s*1.17);g.addColorStop(0,'#061c167d');g.addColorStop(.78,'#061c166e');g.addColorStop(1,'#061c1600');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,outer*s*1.17,0,Math.PI*2);ctx.fill();ctx.restore();
 let rim=[];for(let i=0;i<=96;i++)rim.push(point(outer+.15,i/96*Math.PI*2,-.12));poly(rim,'#387263','#b7cb9255',1);
 let rInner=[];for(let i=0;i<=96;i++)rInner.push(point(inner-.05,i/96*Math.PI*2,-.11));poly(rInner,'#183e33','#b4c99038',1);
 const tiles=[];for(let c=0;c<n;c++)for(let t of columns[c]){
  let a=c/n*Math.PI*2-Math.PI/n+.025,b=c/n*Math.PI*2+Math.PI/n-.025,y=t.r*pitch+.02,Y=y+pitch-.04;
  const p=[point(outer,a,Y),point(outer,b,Y),point(outer,b,y),point(outer,a,y)],q=[point(inner,a,Y),point(inner,b,Y),point(inner,b,y),point(inner,a,y)];const front=Math.cos(c/n*Math.PI*2+rotation),depth=(p[0].d+p[1].d+p[2].d+p[3].d)/4;
  tiles.push({t,p,q,front,depth,active:t===columns[c].at(-1)});
 }
 tiles.sort((a,b)=>a.depth-b.depth);
 for(const f of tiles){let {t,p,q,front,active}=f,lit=.94+.10*Math.cos(t.c/n*Math.PI*2+rotation-.65),chosen=selected?.id===t.id||hints.includes(t.id);
 const bright=chosen?1.19:1;
 if(front<0){poly(p,mix('#b89d54',lit*.71));poly([q[0],q[1],q[2],q[3]],mix('#d9b96d',lit*.82));}
 // visible side walls and cap
 const side= Math.sin(t.c/n*Math.PI*2+rotation)>0 ? [p[0],q[0],q[3],p[3]] : [p[1],q[1],q[2],p[2]];
 poly(side,mix('#c69e4d',lit*.79));
 poly([p[0],p[1],q[1],q[0]],mix(chosen?'#fff0a3':'#ead18a',lit*bright),'#704e3478',.7);
 if(front>-.025){poly(p,mix(chosen?'#f9e18d':'#d5ba78',lit*(active?1.03:.89)*bright),chosen?'#fff4ad':'#6b4e3177',chosen?2.8:0.65);tileSymbol(f,t,Math.min(1.04,lit*(active?1:.9)),active);faces.push(f);}
 if(chosen){ctx.save();ctx.shadowBlur=11;ctx.shadowColor='#fff2a5';ctx.strokeStyle='#fff6b8';ctx.lineWidth=1.4;ctx.beginPath();[p[0],p[1],q[1],q[0]].forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.stroke();ctx.restore();}
 }
}
function pointIn(p,x,y){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if(((p[i].y>y)!=(p[j].y>y))&&(x<(p[j].x-p[i].x)*(y-p[i].y)/(p[j].y-p[i].y)+p[i].x))inside=!inside;}return inside}
function breakTile(t){if(preferReduced)return;let a=t.c/columns.length*Math.PI*2;let o=point(geo.outer,a,t.r*geo.pitch+.37);for(let i=0;i<19;i++){let v=(Math.random()-.5)*180;particles.push({x:o.x,y:o.y,vx:v+Math.sin(a+rotation)*95,vy:-40-Math.random()*105,life:.42+Math.random()*.30,size:2+Math.random()*6,angle:Math.random()*6,spin:(Math.random()-.5)*10,color:['#ecd58c','#fff5ce','#c6a35c','#88b79c'][i%4]});}}
function drawParticles(dt){for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=210*dt;p.life-=dt;p.angle+=p.spin*dt;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,p.life*2));ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=p.color;ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.7);ctx.restore();}particles=particles.filter(p=>p.life>0);}
let ac;function chime(kind){if(muted)return;try{ac ||=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();let t=ac.currentTime;for(let [f,delay] of (kind==='match'?[[580,0],[870,.05]]:[[390,0]])){let o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.035,t+delay);g.gain.exponentialRampToValueAtTime(.0001,t+delay+.18);o.connect(g).connect(ac.destination);o.start(t+delay);o.stop(t+delay+.19);}}catch{}}
function haptic(pattern){if(!preferReduced&&!muted&&matchMedia('(pointer: coarse)').matches)navigator.vibrate?.(pattern);}
function select(t){if(won)return;requestDraw();if(columns[t.c].at(-1)?.id!==t.id){notify('locked');return;}started=true;if(selected?.id===t.id){selected=null;return;}
 if(!selected){selected=t;chime('select');haptic(9);notify('selected');return;}
 if(selected.type!==t.type){selected=t;notify('different');chime('select');return;}
 const a=selected;if(!model.removable(columns,a,t)){selected=t;notify('blocked');return;}
 if(geo){breakTile(a);breakTile(t);}model.remove(columns,a,t);selected=null;hints=[];hud();chime('match');haptic([12,28,12]);
 if(columns.every(c=>!c.length)){won=true;unlocked=Math.min(model.LEVELS,Math.max(unlocked,level+1));hud();save();winTimer=setTimeout(()=>{$('result').textContent=tr('complete')+' · '+fmt(seconds);$('win').hidden=false;},preferReduced?0:550);}
 else if(!model.legalPairs(columns).length)notify('noPairs');
}
function cap(f){return [f.p[0],f.p[1],f.q[1],f.q[0]];}
function edgeDistance(p,x,y){return Math.min(...p.map((a,i)=>{let b=p[(i+1)%p.length],dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-u*dx,y-a.y-u*dy);}));}
function pick(x,y,touch){
 // Exact visible surfaces take priority. Only assist near-misses on exposed tops.
 for(let i=faces.length-1;i>=0;i--){let f=faces[i];if(!columns[f.t.c].includes(f.t))continue;if(pointIn(f.p,x,y)||pointIn(cap(f),x,y)){select(f.t);return;}}
 if(!touch)return;
 let closest=null,distance=9;
 for(let i=faces.length-1;i>=0;i--){let f=faces[i];if(columns[f.t.c].at(-1)?.id!==f.t.id)continue;let d=Math.min(edgeDistance(f.p,x,y),edgeDistance(cap(f),x,y));if(d<distance){closest=f;distance=d;}}
 if(closest)select(closest.t);
}
function hint(){if(won)return;velocity=0;requestDraw();let pairs=model.legalPairs(columns);if(!pairs.length){notify('noPairs');return;}let best=pairs.find(p=>p.some(t=>t.id===selected?.id))||pairs[0];if(selected&&!best.includes(selected))selected=null;hints=best.map(t=>t.id);rotation=-best[0].c/columns.length*Math.PI*2;notify('hinted');}
function shuffle(){if(won)return;velocity=0;requestDraw();model.assign(columns,model.random((Date.now()>>>0)||1));hints=[];selected=null;notify('shuffled');}
canvas.addEventListener('pointerdown',e=>{
 if(gesture||!e.isPrimary||e.button!==0||won)return;
 velocity=0;requestDraw();canvas.setPointerCapture(e.pointerId);
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,drag:false,touch:e.pointerType==='touch',speed:0};
});
canvas.addEventListener('pointermove',e=>{
 if(gesture?.id!==e.pointerId)return;
 let g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y,threshold=g.touch?9:5;
 if(!g.drag&&Math.hypot(dx,dy)>threshold)g.drag=true;
 if(!g.drag)return;
 let delta=(e.clientX-g.last)/Math.max(W,1)*Math.PI*2,elapsed=Math.max(8,e.timeStamp-g.time);
 rotate(delta);g.speed=Math.max(-7,Math.min(7,delta*1000/elapsed));g.last=e.clientX;g.time=e.timeStamp;
});
canvas.addEventListener('pointerup',e=>{
 if(gesture?.id!==e.pointerId)return;
 let g=gesture;gesture=null;
 if(!g.drag){let r=canvas.getBoundingClientRect();pick(e.clientX-r.left,e.clientY-r.top,g.touch);}
 else if(g.touch&&!preferReduced&&e.timeStamp-g.time<160){velocity=g.speed;requestDraw();}
});
function cancelGesture(e){if(gesture?.id===e.pointerId){gesture=null;velocity=0;requestDraw();}}
canvas.addEventListener('pointercancel',cancelGesture);
canvas.addEventListener('lostpointercapture',cancelGesture);
function nudge(a){velocity=0;rotate(a);}
$('left').onclick=()=>nudge(-Math.PI/4);$('right').onclick=()=>nudge(Math.PI/4);$('hint').onclick=hint;$('shuffle').onclick=shuffle;$('restart').onclick=$('again').onclick=()=>reset(level);
$('prev').onclick=()=>{if(level>1)reset(level-1)};$('next').onclick=()=>{if(level<unlocked)reset(level+1)};$('advance').onclick=()=>{if(level<model.LEVELS)reset(level+1)};
$('language').onclick=()=>{lang=lang==='zh'?'en':'zh';localize();hud();if(won)$('result').textContent=tr('complete')+' · '+fmt(seconds);save();};$('sound').onclick=()=>{muted=!muted;localize();save();};
document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nudge((e.key==='ArrowLeft'?-1:1)*Math.PI/12);}else if(e.key==='Escape'){selected=null;requestDraw();}});
setInterval(()=>{if(started&&!won&&!document.hidden){seconds++;$('clock').textContent=fmt(seconds)}},1000);
function requestDraw(){if(!raf)raf=requestAnimationFrame(frame);}
function frame(t){
 raf=0;let dt=Math.min(.04,(t-lastFrame)/1000||0);lastFrame=t;
 if(Math.abs(velocity)>.05){rotation=(rotation+velocity*dt)%(Math.PI*2);velocity*=Math.exp(-11*dt);}else velocity=0;
 ctx.clearRect(0,0,W,H);drawTower();drawParticles(dt);
 if(velocity||particles.length)requestDraw();
}
localize();reset(level);resize();new ResizeObserver(resize).observe(canvas);
// read-only state snapshot used by browser regression tests.
window.jadeTower={state:()=>({columns:columns.map(c=>c.map(t=>({...t}))),level,unlocked,won,rotation,selected:selected?.id,hints:[...hints],faces:faces.map(f=>({id:f.t.id,p:f.p.map(v=>({...v}))}))})};
