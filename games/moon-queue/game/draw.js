// Everything on the canvas. World is 400 wide; y 0 to 640 from the sky to the road.
const INK='#2b2350',PAPER='#fffaf0';
const THEME={
  earth:{sky:['#2c3c86','#7f74c4','#ffb59a'],far:'#5b7fa8',hill:'#4f9a7c',ground:'#79bf7a',spot:'#68ae6d',road:'#4d4a70',line:'#ffe9b8',floor:'#fff3df',tile:'#f8e6c9',wall:'#3a2f63',
    zone:{ticket:'#ffd9c2',health:'#cdeee2',suit:'#d6dcff',lounge:'#ffe7a8',gate:'#f6cfe0',shop:'#e9dcc9'},bus:'#ff7a59',rocket:['#fffaf0','#ff5d4f','#3c8fd8'],ears:['bear','cat','bunny','tuft'],skin:['#ff8f7a','#56bfae','#8f9bff','#f59ac0','#6fb7ee']},
  moon:{sky:['#0b0d2a','#1a1c4b','#3b3a7c'],far:'#8e8db0',hill:'#a9a8c6',ground:'#c4c3da',spot:'#b0afcb',road:'#7f7d9f',line:'#eef0ff',floor:'#f2f3ff',tile:'#e2e4f8',wall:'#2b2c5e',
    zone:{ticket:'#cfe6ff',health:'#d3f3e6',suit:'#ffdccb',lounge:'#e3d8ff',gate:'#ffe6a6',shop:'#d9dbee'},bus:'#5b8def',rocket:['#fffaf0','#7a5cf0','#ffb63d'],ears:['antenna','bear','fin','antenna2'],skin:['#7ed0a8','#b79bff','#ff9f8a','#71c6ef','#f2a5cf']},
  mars:{sky:['#8c3b4e','#dc7a57','#ffd19a'],far:'#b65a4a',hill:'#a8473c',ground:'#d4704c',spot:'#c05f40',road:'#7b3b41',line:'#ffd9ab',floor:'#fff1e0',tile:'#fbe0c6',wall:'#57243a',
    zone:{ticket:'#ffd0b0',health:'#cfeadb',suit:'#ffe19a',lounge:'#f7cdd3',gate:'#cfe0ff',shop:'#ecd6c4'},bus:'#35a08e',rocket:['#fffaf0','#ffb02e','#d6455b'],ears:['fin','eye','antenna2','bunny'],skin:['#74c98f','#f58c6c','#6cc3dd','#c29af2','#ef97b5']}};
class View{
  constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.bg=document.createElement('canvas');this.fx=[];this.cache=new Map();this.scroll=0;this.t=0;this.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;this.shake=0;this.lastSay=0}
  size(w,h,top,bottom,side=0){this.w=w;this.side=side;const rw=w;w-=side;this.h=h;this.dpr=Math.min(3,devicePixelRatio||1);this.cv.width=rw*this.dpr;this.cv.height=h*this.dpr;
    const avail=h-top-bottom;this.s=Math.max(Math.min(w/404,(avail+14)/628),Math.min(w/404,1.5)*.84);this.s=Math.min(this.s,w/396,1.7);
    this.ox=(w-400*this.s)/2;this.top=top;this.over=Math.max(0,628*this.s-avail-8);this.scroll=Math.min(this.scroll,this.over);this.cache.clear();this.dirty=true}
  get oy(){return this.top+4-this.scroll}
  X(x){return x*this.s+this.ox}Y(y){return y*this.s+this.oy}
  world(px,py){return[(px-this.ox)/this.s,(py-this.oy)/this.s]}
  set(g){this.g=g;this.th=THEME[g.S.id];this.fx=[];this.cache.clear();this.dirty=true;this.stars=Array.from({length:70},(_,i)=>[(i*97.3)%1000/1000,(i*61.7)%200-120,(i%5)/5+.5])}
  // ---- sprites
  sprite(key,r,fn){let s=this.cache.get(key);if(!s){const k=this.s*this.dpr,n=Math.ceil(r*2*k);s=document.createElement('canvas');s.width=s.height=n;s.r=r;const c=s.getContext('2d');c.scale(k,k);c.translate(r,r);fn(c);this.cache.set(key,s)}return s}
  put(c,s,x,y,sx=1,sy=1){c.drawImage(s,x-s.r*sx,y-s.r*sy,s.r*2*sx,s.r*2*sy)}
  bean(p){const n=p.look||0,col=p.vip?'#ffc22e':this.th.skin[n%5],ear=p.vip?'crown':this.th.ears[(n>>4)%4];return this.sprite('b'+col+ear+(p.suit?1:0),14,c=>drawBean(c,col,ear,p.suit))}
  staff(k){const hat={ticket:['#ff6b57','cap'],health:['#ffffff','heart'],suit:['#5b6cf0','goggle'],gate:['#3a2f63','pilot'],cafe:['#8a5a3c','apron'],dome:['#3b3a7c','pilot']}[k];return this.sprite('s'+k,14,c=>{drawBean(c,'#f7c9a3','none',false,hat)})}
  // ---- background, redrawn only when something is built
  paint(){const{g,th,s}=this,m=g.map,k=s*this.dpr,y0=-170,y1=1000;this.y0=y0;const b=this.bg;b.width=this.cv.width;b.height=Math.ceil((y1-y0)*k);const c=b.getContext('2d');c.scale(k,k);c.translate(this.ox/s,-y0);const L=-this.ox/s-2,R=(this.w-this.ox)/s+2,W=R-L;this.L=L;this.R=R;
    const sky=c.createLinearGradient(0,y0,0,168);th.sky.forEach((x,i)=>sky.addColorStop([0,.55,1][i],x));c.fillStyle=sky;c.fillRect(L,y0,W,172-y0);
    if(g.S.id!=='mars'||1){c.fillStyle='#fff';for(const[x,y,a]of this.stars){c.globalAlpha=a*(g.S.id==='moon'?.9:g.S.id==='earth'?.5:.2)*Math.max(.1,Math.min(1,(110-y)/140));c.beginPath();c.arc(L+x*W,y,a*1.1,0,7);c.fill()}c.globalAlpha=1}
    const px=m.dir>0?52:348;planet(c,g.S.id,px,66);
    // land
    c.fillStyle=th.far;c.beginPath();c.moveTo(L,170);for(let x=L;x<=R+6;x+=6)c.lineTo(x,138+Math.sin(x*.021+1)*12+Math.sin(x*.05)*4);c.lineTo(R,180);c.lineTo(L,180);c.fill();
    c.fillStyle=th.hill;c.beginPath();c.moveTo(L,175);for(let x=L;x<=R+6;x+=6)c.lineTo(x,154+Math.sin(x*.014+4)*9);c.lineTo(R,190);c.lineTo(L,190);c.fill();
    c.fillStyle=th.ground;c.fillRect(L,168,W,y1);c.fillStyle=th.spot;for(let i=0;i<60;i++){const x=L+(i*137.5)%W,y=180+(i*83)%760;c.beginPath();c.ellipse(x,y,9+i%5*3,4+i%3*2,0,0,7);c.fill()}
    if(W>440)for(let i=0;i<16;i++){const side=i%2,x=side?402+18+(i*47)%Math.max(20,R-430):-20-(i*47)%Math.max(20,-L-30),y=205+(i*41)%330;if(x>L-20&&x<R+20)prop(c,g.S.id,x,y,i)}
    // pad and tower
    const[rx,ry]=m.rocket,d=m.dir;c.fillStyle='rgba(30,20,60,.25)';c.beginPath();c.ellipse(rx,ry+7,52,9,0,0,7);c.fill();c.fillStyle='#8d88ad';rr(c,rx-44,ry-2,88,11,5);c.fill();c.fillStyle='#b9b5d2';rr(c,rx-44,ry-3,88,6,3);c.fill();
    c.strokeStyle='#c9485c';c.lineWidth=2.6;c.beginPath();for(const o of[42,54]){c.moveTo(rx+d*o,ry);c.lineTo(rx+d*o,ry-98)}c.stroke();c.lineWidth=1.5;c.beginPath();for(let i=0;i<7;i++){c.moveTo(rx+d*42,ry-i*14);c.lineTo(rx+d*54,ry-14-i*14);c.moveTo(rx+d*54,ry-i*14);c.lineTo(rx+d*42,ry-14-i*14)}c.stroke();
    // road
    c.fillStyle=th.road;c.fillRect(L,m.road,W,64);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(L,m.road,W,3);c.fillRect(L,m.road+61,W,3);c.fillStyle=th.line;for(let x=L-(L%34);x<R;x+=34){rr(c,x,m.road+55,16,2.6,1.3);c.fill()}
    // hall
    c.fillStyle='rgba(30,20,60,.22)';rr(c,2,172,404,388,16);c.fill();c.fillStyle=th.wall;rr(c,0,164,400,390,15);c.fill();c.fillStyle=th.floor;rr(c,6,170,388,378,10);c.fill();
    c.save();rr(c,6,170,388,378,10);c.clip();c.strokeStyle=th.tile;c.lineWidth=1;c.beginPath();for(let x=6;x<400;x+=20){c.moveTo(x,170);c.lineTo(x,550)}for(let y=170;y<550;y+=20){c.moveTo(6,y);c.lineTo(394,y)}c.stroke();c.restore();
    // zones
    for(const[z,box]of Object.entries(m.zones)){const shop=['vend','cafe','dome'].indexOf(z),open=shop<0||g.shopOn[shop];const[x,y,w,h]=box;if(z==='vend'&&!m.zones.vend)continue;
      c.fillStyle=shop>=0?(open?(z==='dome'?'#2f2f6e':'#ffdcb8'):th.zone.shop):th.zone[z];c.globalAlpha=shop>=0&&!open?.55:.8;rr(c,x+2,y+2,w-4,h-4,9);c.fill();c.globalAlpha=1;
      if(shop>=0){c.strokeStyle=th.wall;c.globalAlpha=open?1:.35;c.lineWidth=2.4;if(!open)c.setLineDash([5,5]);rr(c,x+2,y+2,w-4,h-4,9);c.stroke();c.setLineDash([]);c.globalAlpha=1}}
    // walking lanes
    c.lineCap=c.lineJoin='round';for(const s of g.st){line(c,s.d.q,'rgba(255,255,255,.75)',11);line(c,s.d.q,'rgba(60,45,110,.16)',1.4,[1,5])}
    for(const ay of m.aisles)line(c,[[m.cx,ay],[m.cols[m.cols.length-1],ay],[m.cols[0],ay]],'rgba(255,255,255,.6)',7);
    line(c,[[m.cx,m.aisles[2]],[m.cx,m.stages[3].q[0][1]]],'rgba(255,255,255,.6)',9);
    // doors
    c.fillStyle='#8fd3f2';rr(c,m.door[0]-24,545,48,11,3);c.fill();c.fillStyle='#d9f3ff';rr(c,m.door[0]-22,547,20,5,2);c.fill();rr(c,m.door[0]+2,547,20,5,2);c.fill();
    const gx=m.stages[3].out[1][0];c.fillStyle='#8fd3f2';rr(c,gx-15,162,30,10,3);c.fill();
    // bridge
    const by=m.stages[3].out[2][1];line(c,[[gx,166],[gx,by],[rx-d*16,by]],th.wall,17);line(c,[[gx,166],[gx,by],[rx-d*16,by]],'#dff1ff',12);
    // furniture
    for(const s of g.st)for(const t of s.desks)desk(c,s.d.k,t,t.on,th);
    for(const q of g.seats){const on=q.b<g.blocks;c.globalAlpha=on?1:.28;c.fillStyle=on?'#8f7fd0':'#a59fc0';rr(c,q.x-7.5,q.y-7,15,14,4.5);c.fill();c.fillStyle=on?'#b3a5ec':'#c4bfda';rr(c,q.x-7.5,q.y-7,15,11,4.5);c.fill();c.globalAlpha=1}
    m.shops.forEach((q,i)=>shop(c,q,g.shopOn[i],th));
    // signs
    c.textBaseline='middle';const sign=(k,x,y,al='left',dark)=>{c.font='600 12px '+FONT;c.textAlign=al;c.fillStyle=dark?'#fff':INK;c.fillText(T(k),x,y)};
    for(const[k,[x,y,a]]of Object.entries(m.signs)){c.globalAlpha=.9;sign(k,x,y,['left','center','right'][a||0])}
    ['cafe','dome'].forEach((k,i)=>{const[x,y,w]=m.zones[k];c.globalAlpha=g.shopOn[i+1]?.9:.6;sign(k,x+w/2,y+13,'center',k==='dome'&&g.shopOn[2])});c.globalAlpha=1;
    this.dirty=false}
  // ---- each frame
  frame(dt){const{g,c,th}=this,k=this.s*this.dpr,m=g.map;this.t+=dt;if(this.dirty)this.paint();
    this.shake=Math.max(0,this.shake-dt*2.2);const sh=this.calm?0:this.shake*2.4,jx=Math.sin(this.t*61)*sh,jy=Math.cos(this.t*53)*sh;
    c.setTransform(1,0,0,1,0,0);c.fillStyle=th.sky[0];c.fillRect(0,0,this.cv.width,this.cv.height);c.drawImage(this.bg,jx*k,((this.y0*this.s)+this.oy+jy)*this.dpr);
    c.setTransform(k,0,0,k,(this.ox+jx)*this.dpr,(this.oy+jy)*this.dpr);
    this.rocket(c);
    // staff
    const bob=(i,a)=>Math.sin(this.t*(a?9:2.4)+i*1.7)*(a?1.1:.5);
    for(const s of g.st)for(const[i,d]of s.desks.entries())if(d.on){const busy=d.p?.st==='serve'&&!d.full,[ox,oy]=s.d.k==='suit'?[0,-32]:d.f==='l'?[36,-1]:d.f==='r'?[-36,-1]:s.d.k==='gate'?[0,-22]:[0,-31];this.put(c,this.staff(s.d.k),d.x+ox,d.y+oy+bob(i,busy));if(s.d.k!=='suit')counter(c,s.d.k,d)}
    g.shops.forEach((q,i)=>{if(g.shopOn[i]&&q.d.k==='cafe')this.put(c,this.staff('cafe'),q.d.mid+22,q.d.box[1]+25+bob(i,q.spots.some(x=>x)))});
    // vehicles
    for(const v of g.cars)car(c,v,m,this,this.t);
    // travellers, back to front
    const ps=g.pax.slice().sort((a,b)=>a.y-b.y);
    for(const p of ps){if(p.x===undefined)continue;const walk=p.st==='walk'||(p.st==='queue'&&!p.still),hop=walk?Math.abs(Math.sin(p.d*.22)):0,sq=walk?1:1+Math.sin(this.t*3+p.id)*.02;
      c.fillStyle='rgba(43,35,80,.18)';c.beginPath();c.ellipse(p.x,p.y+6.5,6,2,0,0,7);c.fill();this.put(c,this.bean(p),p.x,p.y-hop*2.4,2-sq,sq);
      if(p.st==='shop')this.ring(c,p.x,p.y,p.t/p.need,'#ffb02e')}
    for(const s of g.st)for(const d of s.desks)if(d.on){if(s.d.k==='suit')pod(c,d,this.t);if(d.p?.st==='serve')this.ring(c,d.x,d.y,d.t/d.need,d.full?'#ff5d4f':'#3c6ff0');
      if(s.d.k==='health'&&d.p?.st==='serve'&&!d.full){c.strokeStyle='#27c29a';c.lineWidth=1.6;const y=d.y+Math.sin(this.t*6)*7;c.beginPath();c.moveTo(d.x-9,y);c.lineTo(d.x+9,y);c.stroke()}}
    // where it is stuck
    for(const s of g.st)if(s.hot>3){const[sx,sy,al]=m.signs[s.d.k],y=sy+(this.calm?0:Math.sin(this.t*5)*1.5);c.font='600 12px '+FONT;const tw=c.measureText(T(s.d.k)).width;c.font='700 11px '+FONT;const w=c.measureText(T('full')).width+12,x=al===2?sx-tw-w-5:al===1?sx+tw/2+5:sx+tw+5;c.fillStyle='#ff5d4f';rr(c,x,y-9,w,17,8);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(T('full'),x+w/2,y)}
    this.effects(c,dt)}
  ring(c,x,y,v,col){c.lineWidth=2.6;c.strokeStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x,y,10.5,0,7);c.stroke();c.strokeStyle=col;c.beginPath();c.arc(x,y,10.5,-1.57,-1.57+6.283*Math.min(1,v));c.stroke()}
  rocket(c){const g=this.g,R=g.rocket,[x,y]=g.map.rocket,d=g.map.dir;let up=0,fire=0;
    if(R.st==='launch'){up=Math.pow(R.t/2.6,2.3)*(y+330);fire=1}else if(R.st==='away')up=9e3;else if(R.st==='land'){const t=1-R.t/2.2;up=Math.pow(t,1.8)*420;fire=.7}else if(R.st==='count')fire=.25;
    if(up<2000){const jit=R.st==='count'&&!this.calm?Math.sin(this.t*70)*.8:0;c.save();c.translate(x+jit,y-up);if(fire)flame(c,fire,this.t);drawRocket(c,this.th.rocket,R.on/g.cap,this);c.restore();
      if(fire>.5&&up<150&&Math.random()<.8)for(let i=0;i<2;i++)this.fx.push({k:'smoke',x:x+(Math.random()-.5)*20,y:y+4,vx:(Math.random()-.5)*90,vy:-Math.random()*10,t:0,L:1.3+Math.random()*.6,r:6+Math.random()*7})}
    // seat counter
    const bx=x+d*72,by=y-84;c.fillStyle=INK;rr(c,bx-25,by-12,50,25,9);c.fill();c.font='700 13px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
    if(R.st==='count'){c.fillStyle='#ffc22e';c.fillText(String(Math.max(1,Math.ceil((2-R.t)*1.5))),bx,by+1)}else if(R.st==='launch'){c.fillStyle='#ffc22e';c.fillText('···',bx,by)}
    else if(R.st==='away'){const v=R.t/g.turn();c.fillStyle='rgba(255,255,255,.25)';rr(c,bx-18,by-3,36,6,3);c.fill();c.fillStyle='#7fd0ff';rr(c,bx-18,by-3,36*Math.min(1,v),6,3);c.fill()}else c.fillText(R.on+'/'+g.cap,bx,by+1)}
  // ---- effects
  say(x,y,s,col='#fff',big){this.fx.push({k:'say',x,y,s,col,t:0,L:big?1.6:.95,big})}
  pop(x,y,n=22){if(this.calm)n=6;const cs=['#ff5d4f','#ffc22e','#3c8fd8','#56bfae','#f59ac0'];for(let i=0;i<n;i++){const a=Math.random()*6.3,v=40+Math.random()*90;this.fx.push({k:'bit',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,t:0,L:.7+Math.random()*.5,col:cs[i%5],a})}}
  coins(x,y,n){const[tx,ty]=this.world(46,this.top-24);for(let i=0;i<n;i++)this.fx.push({k:'fly',x:x+(Math.random()-.5)*40,y:y+(Math.random()-.5)*26,tx,ty,t:-i*.045,L:.75})}
  effects(c,dt){if(this.fx.length>260)this.fx.splice(0,this.fx.length-260);
    for(const f of this.fx){f.t+=dt;const u=Math.max(0,f.t/f.L);if(f.t<0||u>=1)continue;
      if(f.k==='say'){c.globalAlpha=u>.6?(1-u)/.4:1;const y=f.y-u*(f.big?34:20);c.font=`700 ${f.big?19:11.5}px `+FONT;c.textAlign='center';c.textBaseline='middle';c.lineWidth=3.4;c.lineJoin='round';c.strokeStyle=INK;c.strokeText(f.s,f.x,y);c.fillStyle=f.col;c.fillText(f.s,f.x,y)}
      else if(f.k==='bit'){f.vy+=190*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;c.save();c.translate(f.x,f.y);c.rotate(f.a+u*9);c.globalAlpha=1-u*u;c.fillStyle=f.col;c.fillRect(-2.5,-1.6,5,3.2);c.restore()}
      else if(f.k==='smoke'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.97;c.globalAlpha=.75*(1-u);c.fillStyle=this.g.S.id==='mars'?'#ffdcb9':'#f4f2ff';c.beginPath();c.arc(f.x,f.y,f.r*(1+u*1.3),0,7);c.fill()}
      else if(f.k==='fly'){const e=u*u*(3-2*u),x=f.x+(f.tx-f.x)*e,y=f.y+(f.ty-f.y)*e-Math.sin(u*3.14)*20;coin(c,x,y,5.5)}
      c.globalAlpha=1}
    this.fx=this.fx.filter(f=>f.t<f.L)}
}
const FONT='Fredoka,"PingFang SC","Noto Sans SC","Microsoft YaHei","WenQuanYi Zen Hei",sans-serif';
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,h/2))};
const line=(c,p,col,w,dash)=>{c.strokeStyle=col;c.lineWidth=w;if(dash)c.setLineDash(dash);c.beginPath();p.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.stroke();c.setLineDash([])};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(k>0?x+(255-x)*k:x*(1+k))));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
function coin(c,x,y,r){c.fillStyle='#c97a12';c.beginPath();c.arc(x,y+.8,r,0,7);c.fill();c.fillStyle='#ffc22e';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.arc(x,y,r*.55,0,7);c.fill()}
function drawBean(c,col,ear,suit,hat){const dark=shade(col,-.22),E=(x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
  c.fillStyle=dark;
  if(ear==='bear'){E(-4.6,-5.4,2.5,2.5);E(4.6,-5.4,2.5,2.5)}
  else if(ear==='cat'){for(const s of[-1,1]){c.beginPath();c.moveTo(s*6.4,-3);c.lineTo(s*5.9,-9);c.lineTo(s*1.4,-6);c.fill()}}
  else if(ear==='bunny'){E(-2.9,-8.4,1.7,4,-.15);E(2.9,-8.4,1.7,4,.15)}
  else if(ear==='tuft'){E(-1,-7.6,1.3,2.4,-.5);E(1.2,-7.8,1.3,2.6,.35)}
  else if(ear==='fin'){c.beginPath();c.moveTo(-3.6,-5.5);c.quadraticCurveTo(0,-12.5,3.6,-5.5);c.fill()}
  else if(ear==='antenna'||ear==='antenna2'){c.strokeStyle=dark;c.lineWidth=1.3;for(const s of ear==='antenna'?[0]:[-1,1]){c.beginPath();c.moveTo(s*2,-6);c.lineTo(s*4,-10.5);c.stroke();E(s*4,-11,1.7,1.7)}}
  c.fillStyle=suit?'#cfd3ee':dark;E(0,.5,7,6.8);c.fillStyle=suit?'#fff':col;E(0,0,7,6.6);
  if(suit){c.fillStyle=col;E(0,-.7,5.3,4.9);c.fillStyle='#ff5d4f';c.fillRect(-1.6,4.6,3.2,1.3)}
  c.fillStyle='rgba(255,255,255,.35)';E(-2.6,-3.6,2,1.1,-.5);
  c.fillStyle='#2b2350';if(ear==='eye'){c.fillStyle='#fff';E(0,-.6,2.9,2.9);c.fillStyle='#2b2350';E(.3,-.4,1.4,1.5)}else{E(-2.3,-.2,1,1.25);E(2.3,-.2,1,1.25)}
  c.strokeStyle='#2b2350';c.lineWidth=.8;c.lineCap='round';c.beginPath();c.arc(0,1.5,1.2,.3,2.84);c.stroke();
  if(ear==='crown'){c.fillStyle='#ff5d4f';c.beginPath();c.moveTo(-4,-5.2);c.lineTo(-4.6,-9.6);c.lineTo(-1.9,-7.6);c.lineTo(0,-10.6);c.lineTo(1.9,-7.6);c.lineTo(4.6,-9.6);c.lineTo(4,-5.2);c.fill()}
  if(suit){c.strokeStyle='rgba(150,205,255,.95)';c.lineWidth=1.3;c.beginPath();c.arc(0,-.9,7.9,0,7);c.stroke();c.fillStyle='rgba(190,228,255,.22)';c.fill();c.strokeStyle='#fff';c.lineWidth=1.3;c.beginPath();c.arc(0,-.9,6.1,3.5,4.4);c.stroke()}
  if(hat){const[h,k]=hat;c.fillStyle=h;if(k==='goggle'){c.fillRect(-6.6,-3.4,13.2,1.4);c.fillStyle='#bfe6ff';E(-2.5,-3,2,1.8);E(2.5,-3,2,1.8)}else{c.beginPath();c.arc(0,-2.6,6.6,3.3,6.12);c.fill();if(k!=='heart'){c.fillStyle=shade(h,-.25);rr(c,-7.4,-4.4,14.8,2,1);c.fill()}if(k==='heart'){c.fillStyle='#ff6b8a';E(-1,-6.3,1.3,1.3);E(1,-6.3,1.3,1.3);c.beginPath();c.moveTo(-2.2,-6);c.lineTo(0,-3.6);c.lineTo(2.2,-6);c.fill()}if(k==='pilot'){c.fillStyle='#ffc22e';E(0,-5.8,1.3,1.3)}}}}
function desk(c,k,d,on,th){c.save();c.translate(d.x,d.y);if(d.f==='l')c.rotate(Math.PI/2);if(d.f==='r')c.rotate(-Math.PI/2);c.globalAlpha=on?1:.3;
  if(k==='suit'){c.fillStyle='#8a86b8';c.beginPath();c.ellipse(0,9,15,5,0,0,7);c.fill();c.fillStyle='#b9b6de';c.beginPath();c.ellipse(0,7,15,5,0,0,7);c.fill();if(!on){c.strokeStyle='#8a86b8';c.lineWidth=2;rr(c,-13,-20,26,28,12);c.stroke()}}
  else{const col={ticket:'#ff8c6e',health:'#3fb79b',gate:'#6f63c9'}[k];const y=k==='gate'?-22:-31;c.fillStyle=shade(th.zone[k],-.14);rr(c,-20,y-11,40,24,7);c.fill();if(!on){c.fillStyle=col;rr(c,-18,-24,36,12,4);c.fill()}
    if(k==='health'){c.fillStyle=on?'#eafff8':'#dcefe9';c.beginPath();c.arc(0,0,12.5,0,7);c.fill();c.strokeStyle='#3fb79b';c.lineWidth=2;c.beginPath();c.arc(0,0,12.5,0,7);c.stroke()}else{c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(0,0,11.5,0,7);c.fill()}}
  c.restore();c.globalAlpha=1}
function counter(c,k,d){const col={ticket:'#ff8c6e',health:'#3fb79b',gate:'#6f63c9'}[k];c.save();c.translate(d.x,d.y);if(d.f==='l')c.rotate(Math.PI/2);if(d.f==='r')c.rotate(-Math.PI/2);const y=k==='gate'?-17:-25;
  if(k==='gate'){c.fillStyle=shade(col,-.25);rr(c,10,-14,11,16,3);c.fill();c.fillStyle=col;rr(c,10,-16,11,12,3);c.fill();c.fillStyle='#bff5d2';rr(c,12,-14,7,4,1);c.fill()}
  else{c.fillStyle=shade(col,-.28);rr(c,-19,y+2,38,12,4);c.fill();c.fillStyle=col;rr(c,-19,y,38,9,4);c.fill();c.fillStyle='rgba(255,255,255,.35)';rr(c,-16,y+1.5,32,2,1);c.fill();if(k==='ticket'){c.fillStyle='#fffaf0';rr(c,7,y+2,8,4.5,1);c.fill();c.fillStyle='#2b2350';rr(c,-15,y-3,9,7,2);c.fill();c.fillStyle='#8be0ff';rr(c,-13.6,y-1.8,6.2,4,1);c.fill()}}
  c.restore()}
function pod(c,d,t){const x=d.x,y=d.y,busy=d.p?.st==='serve'&&!d.full;c.fillStyle=busy?'rgba(140,170,255,.34)':'rgba(190,215,255,.26)';rr(c,x-14,y-21,28,31,13);c.fill();c.strokeStyle='#7f88d8';c.lineWidth=2;rr(c,x-14,y-21,28,31,13);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(x-9,y-12);c.lineTo(x-9,y-1);c.stroke();c.fillStyle='#5b6cf0';rr(c,x-8,y-25,16,6,3);c.fill();
  if(busy){c.strokeStyle='#ffc22e';c.lineWidth=2;const a=(t*1.4%1);c.beginPath();c.ellipse(x,y-16+a*22,12,3.4,0,0,7);c.globalAlpha=1-Math.abs(a-.5);c.stroke();c.globalAlpha=1}}
function shop(c,q,on,th){const[x,y,w,h]=q.box;c.globalAlpha=on?1:.3;
  if(q.k==='vend'){c.fillStyle='#b83b4c';rr(c,x,y,w,h,4);c.fill();c.fillStyle='#ff6b6b';rr(c,x,y,w-3,h,4);c.fill();c.fillStyle='#dff4ff';rr(c,x+3,y+4,w-10,h-14,2);c.fill();['#ffc22e','#56bfae','#3c8fd8','#f59ac0','#ff8c6e','#8f9bff'].forEach((k,i)=>{c.fillStyle=k;rr(c,x+4.6+i%2*5,y+6+(i>>1)*6,3.4,4.4,1);c.fill()});c.fillStyle='#2b2350';rr(c,x+4,y+h-8,w-12,4,1);c.fill()}
  else if(q.k==='cafe'){c.fillStyle='#8a5a3c';rr(c,q.mid+6,y+31,30,8,3);c.fill();c.fillStyle='#b9805a';rr(c,q.mid+6,y+29,30,6,3);c.fill();
    for(const[sx,sy]of q.spots){c.fillStyle='#d9a06e';c.beginPath();c.ellipse(sx,sy+10,9,5,0,0,7);c.fill();c.fillStyle='#fffaf0';rr(c,sx+1,sy+6,5,4,1.5);c.fill()}}
  else{const sx=q.mid,sy=y+h-62;if(on){c.fillStyle='#fff';for(let i=0;i<22;i++){c.globalAlpha=.3+(i%4)/5;c.fillRect(x+8+(i*31)%(w-16),y+22+(i*19)%(h-32),1.5,1.5)}c.globalAlpha=1}
    c.strokeStyle=on?'#cfd3ff':'#55508a';c.lineWidth=2;c.beginPath();c.moveTo(sx,sy+2);c.lineTo(sx-7,sy+15);c.moveTo(sx,sy+2);c.lineTo(sx+7,sy+15);c.stroke();c.save();c.translate(sx,sy);c.rotate(-.55);c.fillStyle='#ffc22e';rr(c,-13,-4,26,8,3);c.fill();c.fillStyle='#ff6b57';rr(c,9,-5,6,10,2);c.fill();c.restore()}
  c.globalAlpha=1}
function planet(c,id,x,y){const ball=(r,a,b)=>{const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  c.fillStyle='rgba(255,255,255,.09)';c.beginPath();c.arc(x,y,44,0,7);c.fill();
  if(id==='earth'){ball(31,'#fff6dc','#d9c9e8');c.fillStyle='rgba(150,130,190,.35)';for(const[a,b,r]of[[-10,-8,7],[9,4,9],[-6,14,5],[14,-14,4]]){c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()}}
  else if(id==='moon'){ball(30,'#ff9a66','#b8413f');c.fillStyle='rgba(120,30,50,.3)';c.beginPath();c.ellipse(x-4,y+6,20,5,.2,0,7);c.fill();c.beginPath();c.ellipse(x+8,y-10,12,4,-.2,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x,y-28,10,3,0,0,7);c.fill();const ex=x+(x<200?74:-74);c.fillStyle='#4aa3e8';c.beginPath();c.arc(ex,y-34,11,0,7);c.fill();c.fillStyle='#7ed08a';c.beginPath();c.ellipse(ex-3,y-36,5,4,.4,0,7);c.ellipse(ex+5,y-29,3.5,3,0,0,7);c.fill()}
  else{const ring=(a,b)=>{c.strokeStyle='#ffe7b8';c.lineWidth=5;c.beginPath();c.ellipse(x,y,48,12,-.35,a,b);c.stroke();c.strokeStyle='#d99a6a';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,43,9.5,-.35,a,b);c.stroke()};ring(3.1,6.3);ball(25,'#ffe1a0','#d98a55');c.strokeStyle='rgba(180,95,60,.35)';c.lineWidth=3;c.beginPath();c.ellipse(x,y-6,23,5,-.35,.3,2.8);c.stroke();ring(0,3.2)}}
function prop(c,id,x,y,i){c.fillStyle='rgba(30,20,60,.18)';c.beginPath();c.ellipse(x+3,y+2,15,5,0,0,7);c.fill();
  if(id==='earth'){c.fillStyle='#7a5340';rr(c,x-2.5,y-14,5,16,2);c.fill();c.fillStyle=i%3?'#3f8f6c':'#4fa67a';c.beginPath();c.arc(x,y-26,14,0,7);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(x-4,y-30,7,0,7);c.fill()}
  else if(id==='moon'){c.fillStyle='#9a99ba';c.beginPath();c.ellipse(x,y,16,7,0,0,7);c.fill();c.fillStyle='#8483a6';c.beginPath();c.ellipse(x,y+1,11,4.4,0,0,7);c.fill()}
  else{c.fillStyle=i%2?'#a8473c':'#963d38';c.beginPath();c.moveTo(x-15,y+2);c.lineTo(x-9,y-18-i%4*5);c.lineTo(x+2,y-22-i%3*6);c.lineTo(x+14,y+2);c.fill();c.fillStyle='rgba(255,210,160,.25)';c.beginPath();c.moveTo(x-9,y-18-i%4*5);c.lineTo(x+2,y-22-i%3*6);c.lineTo(x-3,y+2);c.lineTo(x-12,y+2);c.fill()}}
function flame(c,f,t){const h=(26+Math.sin(t*50)*5)*f;for(const[x,w,k]of[[0,11,1.25],[-13,6,.8],[13,6,.8]]){const g=c.createLinearGradient(0,-6,0,h*k);g.addColorStop(0,'#fff3b0');g.addColorStop(.4,'#ffb02e');g.addColorStop(1,'rgba(255,80,60,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-w,-8);c.quadraticCurveTo(x-w*.7,h*k*.6,x,h*k);c.quadraticCurveTo(x+w*.7,h*k*.6,x+w,-8);c.fill()}}
function drawRocket(c,[body,nose,band],fill,v){const d=shade(nose,-.25);
  for(const s of[-1,1]){c.fillStyle=s<0?nose:d;c.beginPath();c.moveTo(s*14,-42);c.quadraticCurveTo(s*33,-26,s*30,0);c.quadraticCurveTo(s*22,-9,s*12,-9);c.fill()}
  c.fillStyle='#6b668f';rr(c,-9,-10,18,8,3);c.fill();
  const shape=()=>{c.beginPath();c.moveTo(-15,-8);c.bezierCurveTo(-24,-44,-19,-84,0,-112);c.bezierCurveTo(19,-84,24,-44,15,-8);c.closePath()};
  c.save();shape();c.clip();c.fillStyle=body;c.fillRect(-30,-115,60,115);c.fillStyle='rgba(60,45,110,.14)';c.fillRect(7,-115,30,115);c.fillStyle=nose;c.beginPath();c.moveTo(-30,-120);c.lineTo(30,-120);c.lineTo(30,-84);c.quadraticCurveTo(0,-76,-30,-84);c.fill();c.fillStyle=band;c.beginPath();c.moveTo(-30,-24);c.quadraticCurveTo(0,-17,30,-24);c.lineTo(30,-15);c.quadraticCurveTo(0,-8,-30,-15);c.fill();c.restore();
  const look=[3,21,38];[[-63,8.5,.01],[-43,7.5,.45],[-28.5,0,.9]].forEach(([y,r,at],i)=>{if(!r)return;c.fillStyle='#2b2350';c.beginPath();c.arc(0,y,r+2,0,7);c.fill();c.fillStyle='#8fd3f2';c.beginPath();c.arc(0,y,r,0,7);c.fill();if(fill>=at){c.save();c.beginPath();c.arc(0,y,r,0,7);c.clip();v.put(c,v.bean({look:look[i]}),0,y+2);c.restore()}c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.4;c.beginPath();c.arc(0,y,r-2,3.5,4.5);c.stroke()})}
function car(c,v,m,view,t){const d=m.dir,x=v.x,y=m.road+31,id=view.g.S.id,mv=Math.sin(t*14+v.seed)*.5;c.save();c.translate(x,y+(view.calm?0:mv));
  c.fillStyle='rgba(20,15,45,.3)';c.beginPath();c.ellipse(0,17-mv,v.taxi?24:38,4,0,0,7);c.fill();
  if(v.taxi){const h=Math.sin(t*4+v.seed)*1.6;c.translate(0,-2+h);c.fillStyle='rgba(190,230,255,.85)';c.beginPath();c.arc(0,-3,13,Math.PI,0);c.fill();for(let i=0;i<v.n;i++)view.put(c,view.bean({vip:true}),i*11-5.5,-5,.75,.75);c.fillStyle='#e09a12';c.beginPath();c.ellipse(0,4,25,8,0,0,7);c.fill();c.fillStyle='#ffc22e';c.beginPath();c.ellipse(0,1.5,25,7,0,0,7);c.fill();c.fillStyle='#fffaf0';for(const a of[-15,-5,5,15]){c.beginPath();c.arc(a,4,1.8,0,7);c.fill()}}
  else{const col=view.th.bus,n=view.g.S.bus,W=38;c.fillStyle='#2b2350';for(const a of id==='moon'?[-26,0,26]:[-23,23]){if(id==='mars')continue;c.beginPath();c.arc(a,13,id==='moon'?6.5:5.5,0,7);c.fill()}if(id==='mars'){c.fillStyle='rgba(140,240,220,.5)';for(const a of[-22,22]){c.beginPath();c.ellipse(a,15,10,3,0,0,7);c.fill()}}
    c.fillStyle=shade(col,-.25);rr(c,-W,-14,W*2,27,8);c.fill();c.fillStyle=col;rr(c,-W,-16,W*2,25,8);c.fill();c.fillStyle='#dff4ff';rr(c,-W+4,-12,W*2-8,12,4);c.fill();const per=Math.ceil(n/1),gap=(W*2-22)/(per-1||1);for(let i=0;i<v.n;i++)view.put(c,view.bean({look:v.seed*7+i*19}),-W+11+i*gap,-4.5,.62,.62);c.fillStyle=col;for(let i=1;i<4;i++)c.fillRect(-W+4+i*(W*2-8)/4-1,-12,2,12);c.fillStyle='#fff3b0';rr(c,-d*W-(d<0?4:0)+ (d>0?0:0),0,4,5,2);c.fill()}
  c.restore()}
