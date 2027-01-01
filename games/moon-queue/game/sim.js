// Game rules only: no drawing, no DOM. Runs in the page and in Node for balance tests.
const GAP=12.5;                       // space between two travellers in a queue
const mkPath=pts=>{const p=pts.filter((a,i)=>!i||a[0]!==pts[i-1][0]||a[1]!==pts[i-1][1]),c=[0];for(let i=1;i<p.length;i++)c[i]=c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return{p,c,L:c[c.length-1]}};
const at=(P,d)=>{const{p,c}=P;if(d<=0||p.length<2)return[p[0][0],p[0][1]];for(let i=1;i<p.length;i++)if(d<=c[i]){const t=(d-c[i-1])/(c[i]-c[i-1]||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]}return p[p.length-1].slice()};

// ---- floor plans ----------------------------------------------------------
// lane: the line a traveller follows from the head of the queue to a desk; out: how they leave it.
const row=(xs,y)=>xs.map(x=>({x,y,f:'d'}));
const EARTH={
  door:[78,552],road:560,rocket:[290,150],dir:1,
  zones:{ticket:[10,430,196,118],health:[214,430,176,118],suit:[222,292,168,121],lounge:[10,292,190,121],gate:[10,172,190,102],cafe:[222,176,80,99],dome:[310,176,80,99]},
  signs:{ticket:[16,422],health:[220,422],suit:[228,284],lounge:[16,284],gate:[18,185]},
  stages:[
    {k:'ticket',q:[[78,552],[78,535],[190,535],[190,519],[30,519]],cap:15,lane:['y',496],exit:['y',489],out:[[210,489]],desks:row([48,106,164],474)},
    {k:'health',q:[[210,489],[210,535],[376,535],[376,519],[232,519]],cap:12,lane:['y',497],exit:['y',489],out:[[382,489]],desks:row([250,304,358],474)},
    {k:'suit',q:[[382,489],[382,405],[236,405],[236,390],[346,390]],cap:11,lane:['y',377],exit:['y',372],out:[[210,372]],desks:row([250,304,358],352)},
    {k:'gate',q:[[210,262],[32,262],[32,242],[90,242]],cap:12,lane:['y',230],exit:['y',190],out:[[124,190],[124,166],[124,118],[270,118]],desks:row([92,156],214)}],
  cx:210,aisles:[318,354,390],cols:[68,91,114,137,160,183],
  shops:[
    {k:'vend',cx:210,trunk:[[210,354],[44,354]],spots:[[44,354]],box:[16,336,22,34]},
    {k:'cafe',cx:210,trunk:[[210,284],[262,284],[262,262]],mid:262,spots:[[245,246],[279,246],[245,216],[279,216]],box:[222,176,80,102]},
    {k:'dome',cx:210,trunk:[[210,284],[350,284],[350,262]],mid:350,spots:[[332,246],[368,246],[350,222]],box:[310,176,80,102]}]};
const MOON={
  door:[330,552],road:560,rocket:[92,150],dir:-1,
  zones:{ticket:[10,444,380,104],health:[10,294,126,131],suit:[10,172,126,106],lounge:[156,294,142,131],gate:[156,172,142,106],dome:[314,176,76,104],cafe:[314,290,76,92],vend:[314,390,76,40]},
  signs:{ticket:[40,436],health:[40,286],suit:[18,185],lounge:[162,286],gate:[224,185,1]},
  stages:[
    {k:'ticket',q:[[330,552],[330,536],[374,536],[374,521],[46,521]],cap:18,lane:['y',502],exit:['y',496],out:[[20,496]],desks:row([66,136,206,276],482)},
    {k:'health',q:[[20,496],[20,304],[36,304],[36,420]],cap:12,lane:['x',62],exit:['x',70],out:[[70,284]],desks:[400,362,324].map(y=>({x:84,y,f:'l'}))},
    {k:'suit',q:[[70,284],[130,284],[130,269],[22,269]],cap:11,lane:['y',258],exit:['y',254],out:[[146,254]],desks:row([34,74,114],238)},
    {k:'gate',q:[[146,264],[290,264],[290,246],[176,246]],cap:12,lane:['y',232],exit:['y',190],out:[[226,190],[226,166],[226,118],[112,118]],desks:row([192,256],216)}],
  cx:146,aisles:[320,362,404],cols:[170,193,216,239,262,285],
  shops:[
    {k:'vend',cx:304,trunk:[[304,412],[336,412]],spots:[[336,412]],box:[350,396,22,34]},
    {k:'cafe',cx:304,trunk:[[304,340],[352,340]],mid:352,spots:[[334,322],[370,322],[334,360],[370,360]],box:[314,290,76,92]},
    {k:'dome',cx:304,trunk:[[304,262],[352,262]],mid:352,spots:[[334,246],[370,246],[352,222]],box:[314,176,76,104]}]};
const flip=o=>{const m=x=>400-x,pt=a=>[m(a[0]),a[1]],bx=b=>[400-b[0]-b[2],b[1],b[2],b[3]];return{...o,door:pt(o.door),rocket:pt(o.rocket),dir:-o.dir,signs:Object.fromEntries(Object.entries(o.signs).map(([k,a])=>[k,[m(a[0]),a[1],a[2]||2]])),zones:Object.fromEntries(Object.entries(o.zones).map(([k,b])=>[k,bx(b)])),
  stages:o.stages.map(s=>({...s,q:s.q.map(pt),lane:s.lane[0]==='x'?['x',m(s.lane[1])]:s.lane,exit:s.exit[0]==='x'?['x',m(s.exit[1])]:s.exit,out:s.out.map(pt),desks:s.desks.map(d=>({...d,x:m(d.x),f:d.f==='l'?'r':d.f}))})),
  cx:m(o.cx),cols:o.cols.map(m),shops:o.shops.map(s=>({...s,cx:m(s.cx),trunk:s.trunk.map(pt),mid:s.mid&&m(s.mid),spots:s.spots.map(pt),box:bx(s.box)}))}};
const MARS=flip(EARTH);

// ---- numbers ---------------------------------------------------------------
const STATIONS=[
  {id:'earth',map:EARTH,mult:1,start:60,bus:6,busEvery:12,vip:.12,hard:1},
  {id:'moon',map:MOON,mult:40,start:60,bus:8,busEvery:12,vip:.2,hard:1.25},
  {id:'mars',map:MARS,mult:1600,start:60,bus:10,busEvery:11,vip:.3,hard:1.7}];
const PAY={ticket:8,health:9,suit:12,fare:24,vend:22,cafe:45,dome:80};
const TIME={ticket:3,health:3.5,suit:4.2,gate:1.1,vend:2.5,cafe:5,dome:6.5};
// Things to build, cheapest first. n: which desk, seat block or shop it opens.
const UNITS=[
  {id:'suit2',s:'suit',n:1,cost:60},{id:'ticket2',s:'ticket',n:1,cost:160},{id:'health2',s:'health',n:1,cost:260},
  {id:'vend',s:'shop',n:0,cost:480},{id:'seat2',s:'seat',n:1,cost:900},{id:'suit3',s:'suit',n:2,cost:1500},
  {id:'cafe',s:'shop',n:1,cost:2300},{id:'health3',s:'health',n:2,cost:3400},{id:'gate2',s:'gate',n:1,cost:4600},
  {id:'ticket3',s:'ticket',n:2,cost:6000},{id:'seat3',s:'seat',n:2,cost:7800},{id:'ticket4',s:'ticket',n:3,cost:9500},{id:'dome',s:'shop',n:2,cost:12000}];
const UPS={
  walk:{tab:0,b:40,g:1.32,max:20},serve:{tab:0,b:50,g:1.34,max:20},bus:{tab:0,b:90,g:1.42,max:15},
  seats:{tab:1,b:70,g:1.75,max:9},fare:{tab:1,b:45,g:1.3,max:25},turn:{tab:1,b:60,g:1.4,max:15},
  want:{tab:2,b:120,g:1.38,max:15},price:{tab:2,b:140,g:1.34,max:20},vip:{tab:2,b:150,g:1.42,max:15}};
const upVal=(k,l)=>({walk:42*(1+.07*l),serve:Math.pow(.95,l),bus:Math.pow(.94,l),seats:8+2*l,fare:1+.15*l,turn:10*Math.pow(.93,l),want:Math.min(.95,.2+.05*l),price:1+.15*l,vip:.02*l})[k];
const upCost=(k,l,m)=>Math.round(UPS[k].b*Math.pow(UPS[k].g,l)*m);
const CREW=['ticket','health','suit','gate','pilot','chef'],CREW_COST=[5,10,18,30,45];
const TASKS=[['unit',1,3],['launch',1,3],['up',5,4],['unit',3,4],['pax',60,4],['launch',8,5],['up',15,5],['unit',6,6],['vip',20,6],['launch',25,7],['up',35,8],['unit',9,8],['pax',500,10],['launch',60,12],['up',70,12],['unit',99,20]];

class Game{
  constructor(idx,save,crew){
    this.idx=idx;this.S=STATIONS[idx];this.map=this.S.map;this.m=this.S.mult;this.crew=crew||{};
    const s=save||{};
    this.coins=s.coins??this.S.start*this.m;this.have=new Set(s.have||[]);this.up=Object.fromEntries(Object.keys(UPS).map(k=>[k,s.up?.[k]||0]));
    this.stat={launch:0,pax:0,vip:0,...s.stat};this.task=s.task||0;this.rate=s.rate||0;this.t=0;
    this.units=UNITS.filter(u=>u.id!=='ticket4'||this.map.stages[0].desks.length>3);
    this.events=[];this.pax=[];this.cars=[];this.carT=.5;this.nid=1;this.bins=[];this.mute=false;
    this.st=this.map.stages.map(d=>({d,Q:mkPath(d.q),list:[],res:0,desks:d.desks.map(x=>({...x,p:null,t:0,need:1,on:false,full:false})),hot:0}));
    this.seats=[];this.map.aisles.forEach((ay,b)=>this.map.cols.forEach(x=>[-10,10].forEach(o=>this.seats.push({x,y:ay+o,ay,b,p:null}))));
    this.shops=this.map.shops.map(d=>({d,spots:d.spots.map(()=>null)}));
    this.rocket={st:'board',t:0,on:0,due:0,sum:0,vip:0};this.refresh();
  }
  save(){return{coins:this.coins,have:[...this.have],up:this.up,stat:this.stat,task:this.task,rate:this.rateNow()}}
  n(s){return 1+[...this.have].filter(h=>UNITS.find(u=>u.id===h)?.s===s).length}
  refresh(){this.st.forEach(s=>s.desks.forEach((d,i)=>d.on=i<this.n(s.d.k)));this.blocks=this.n('seat');this.shopOn=[0,1,2].map(i=>this.have.has(['vend','cafe','dome'][i]));
    this.speed=upVal('walk',this.up.walk);this.cap=upVal('seats',this.up.seats)}
  crewK(k){return this.crew[k]||0}
  time(k){return TIME[k]*(this.st.some(s=>s.d.k===k)?upVal('serve',this.up.serve)/(1+.15*this.crewK(k)):1)}
  busEvery(){return this.S.busEvery*upVal('bus',this.up.bus)}
  turn(){return upVal('turn',this.up.turn)*(1-.08*this.crewK('pilot'))}
  vipChance(){return this.S.vip+upVal('vip',this.up.vip)}
  // money
  earn(v,x,y,k,p){v=Math.round(v*this.m*(p&&p.vip?3:1));if(this.mute)return v;this.coins+=v;this.bins.push([this.t,v]);this.events.push({e:'coin',v,x,y,k});return v}
  rateNow(){if(!this.bins.length)return this.rate;while(this.bins.length&&this.bins[0][0]<this.t-60)this.bins.shift();const sp=Math.min(60,Math.max(12,this.t-(this.t0||0))),r=this.bins.reduce((a,b)=>a+b[1],0)*60/sp,w=Math.min(1,(this.t-(this.t0||0))/60);return Math.round(r*w+(this.rate||r)*(1-w))}
  unitCost(u){return Math.round(u.cost*this.S.hard)*this.m}
  nextUnits(){return this.units.filter(u=>!this.have.has(u.id)&&(u.s==='shop'||this.n(u.s)===u.n))}
  buyUnit(id){const u=this.units.find(u=>u.id===id);if(!u||this.have.has(id)||this.coins<this.unitCost(u)||!this.nextUnits().includes(u))return false;this.coins-=this.unitCost(u);this.have.add(id);this.refresh();this.events.push({e:'unit',u});return true}
  upCost(k){return upCost(k,this.up[k],this.m)}
  buyUp(k){if(this.up[k]>=UPS[k].max||this.coins<this.upCost(k))return false;this.coins-=this.upCost(k);this.up[k]++;this.refresh();this.events.push({e:'up',k});return true}
  done(){return this.units.every(u=>this.have.has(u.id))}
  taskNow(){const t=TASKS[this.task];if(!t)return null;const goal=t[0]==='unit'?Math.min(t[1],this.units.length):t[1],v={unit:this.have.size,up:Object.values(this.up).reduce((a,b)=>a+b,0)}[t[0]]??this.stat[t[0]];return{k:t[0],goal,v:Math.min(v,goal),gem:t[2],ok:v>=goal}}
  claim(){const t=this.taskNow();if(!t||!t.ok)return 0;this.task++;return t.gem}
  tap(si,i){const d=this.st[si].desks[i];if(!d.on||!d.p||d.full||d.p.st!=='serve')return false;d.t+=.4;return true}
  // walking
  go(p,pts,next){p.P=mkPath(pts);p.d=0;p.st='walk';p.next=next}
  deskIn(s,d){const h=s.d.q[s.d.q.length-1],[a,v]=s.d.lane;return a==='y'?[h,[h[0],v],[d.x,v],[d.x,d.y]]:[h,[v,h[1]],[v,d.y],[d.x,d.y]]}
  deskOut(s,d){const[a,v]=s.d.exit;return[[d.x,d.y],a==='y'?[d.x,v]:[v,d.y],...s.d.out]}
  seatIn(from,s){return[...from,[this.map.cx,s.ay],[s.x,s.ay],[s.x,s.y]]}
  shopIn(s,sh,i){const d=sh.d,t=d.trunk,sp=d.spots[i],same=t[0][1]===s.ay;return[[s.x,s.y],[s.x,s.ay],...(same?t.slice(1):[[d.cx,s.ay],...t]),...(d.mid?[[d.mid,sp[1]]]:[]),sp]}
  room(i){const s=this.st[i];return s.list.length+s.res<s.d.cap}
  join(i){const s=this.st[i];return p=>{s.res--;s.list.push(p);p.st='queue';p.P=s.Q;p.d=0}}
  sit(seat){return p=>{p.st='seat';p.t=0;p.x=seat.x;p.y=seat.y;p.shop=null}}
  step(dt){
    this.t+=dt;const sp=this.speed*dt;
    // vehicles
    const stop=this.map.door[0],far=240;this.carT-=dt;
    if(this.carT<=0&&this.cars.length<2){const taxi=Math.random()<this.vipChance()*1.1,n=taxi?2:this.S.bus,dir=this.map.dir;this.cars.push({taxi,n,x:stop+dir*(far+120),t:0,seed:this.nid});this.carT=this.busEvery()*(taxi?.45:1)}
    this.cars.forEach((c,i)=>{const dir=this.map.dir;let goal=c.n?stop:stop-dir*560;const a=this.cars[i-1];if(a){const lim=a.x+dir*78;goal=dir>0?Math.max(goal,lim):Math.min(goal,lim)}
      const gap=(c.x-goal)*dir;if(gap>.5)c.x-=dir*Math.min(gap,Math.max(18,Math.min(190,gap*2.6))*dt);
      if(c.n&&Math.abs(c.x-stop)<1.5){c.t-=dt;if(c.t<=0&&this.room(0)){c.t=.38;c.n--;const p={id:this.nid++,vip:c.taxi,look:Math.floor(Math.random()*1e6),suit:false};this.st[0].res++;this.pax.push(p);const side=(c.n%3-1)*12;this.go(p,[[stop+side,this.map.road+6],[stop,this.map.road+2],this.st[0].d.q[0]],this.join(0))}}});
    this.cars=this.cars.filter(c=>c.n||Math.abs(c.x-stop)<500);
    // stages
    this.st.forEach((s,si)=>{
      s.list.forEach((p,i)=>{const goal=s.Q.L-i*GAP;if(p.d<goal)p.d=Math.min(goal,p.d+sp);p.still=p.d>=goal-.01});
      const gate=s.d.k==='gate',R=this.rocket;
      while(s.list.length&&s.list[0].d>=s.Q.L-.5){
        if(gate&&(R.st!=='board'||R.due>=this.cap))break;
        const d=s.desks.find(d=>d.on&&!d.p);if(!d)break;
        const p=s.list.shift();d.p=p;d.t=0;d.full=false;d.need=this.time(s.d.k);if(gate)R.due++;
        this.go(p,this.deskIn(s,d),p=>{p.st='serve'});
      }
      for(const d of s.desks){const p=d.p;if(!p||p.st!=='serve')continue;
        d.t+=dt;if(d.t<d.need)continue;
        if(!d.full){d.full=true;if(s.d.k==='suit'){p.suit=true;this.events.push({e:'suit',x:d.x,y:d.y})}if(PAY[s.d.k])this.earn(PAY[s.d.k],d.x,d.y-16,s.d.k,p)}
        const out=this.deskOut(s,d);
        if(gate){this.go(p,out,p=>{p.gone=true;const r=this.rocket;r.on++;r.sum+=p.vip?3:1;if(p.vip)r.vip++});d.p=null}
        else if(si<2){if(this.room(si+1)){this.st[si+1].res++;this.go(p,[...out,this.st[si+1].d.q[0]],this.join(si+1));d.p=null}}
        else{const free=this.seats.filter(x=>x.b<this.blocks&&!x.p);if(free.length){const near=free.filter(x=>x.b===free[0].b),seat=near[Math.floor(Math.random()*near.length)];seat.p=p;p.seat=seat;this.go(p,this.seatIn(out,seat),this.sit(seat));d.p=null}}
      }
      const busy=s.list.length+s.res>=s.d.cap-1&&!s.desks.some(d=>d.full);s.hot=Math.max(0,Math.min(6,s.hot+(busy&&!gate?dt:-dt*1.5)));
    });
    // lounge: wait, maybe shop, then be called to the gate
    const want=upVal('want',this.up.want);
    for(const p of this.pax)if(p.st==='seat'){p.t+=dt;
      if(!p.asked&&p.t>.6){p.asked=true;const opts=[];this.shops.forEach((sh,i)=>{if(this.shopOn[i]&&sh.spots.includes(null))opts.push(sh)});
        if(opts.length&&Math.random()<Math.min(.95,want*(p.vip?1.5:1))){const sh=opts[Math.floor(Math.random()*opts.length)],i=sh.spots.indexOf(null);sh.spots[i]=p;const path=this.shopIn(p.seat,sh,i);
          this.go(p,path,p=>{p.st='shop';p.t=0;p.need=TIME[sh.d.k];p.end=()=>{sh.spots[i]=null;this.earn(PAY[sh.d.k]*upVal('price',this.up.price)*(1+.2*this.crewK('chef')),p.x,p.y-12,sh.d.k,p);this.go(p,path.slice().reverse(),this.sit(p.seat))}})}}
      else if(p.t>1.6&&this.room(3)){this.st[3].res++;const s=p.seat;s.p=null;this.go(p,[[s.x,s.y],[s.x,s.ay],[this.map.cx,s.ay],this.st[3].d.q[0]],this.join(3))}}
      else if(p.st==='shop'){p.t+=dt;if(p.t>=p.need)p.end()}
    // move
    for(const p of this.pax){if(p.st==='walk'){p.d+=sp;if(p.d>=p.P.L){const e=p.P.p[p.P.p.length-1];p.x=e[0];p.y=e[1];p.next(p)}}
      if(p.st==='walk'||p.st==='queue'){const[x,y]=at(p.P,p.d);p.fx=x-(p.x??x);p.x=x;p.y=y}}
    this.pax=this.pax.filter(p=>!p.gone);
    // rocket
    const R=this.rocket;R.t+=dt;
    if(R.st==='board'&&R.on>=this.cap){R.st='count';R.t=0;this.events.push({e:'count'})}
    else if(R.st==='count'&&R.t>=2){R.st='launch';R.t=0;this.events.push({e:'launch'})}
    else if(R.st==='launch'&&R.t>=2.6){const n=R.on;if(!this.mute){this.stat.launch++;this.stat.pax+=n;this.stat.vip+=R.vip}const v=this.earn(PAY.fare*R.sum*upVal('fare',this.up.fare),this.map.rocket[0],70,'fare');this.events.push({e:'paid',v,n});Object.assign(R,{st:'away',t:0,on:0,due:0,sum:0,vip:0})}
    else if(R.st==='away'&&R.t>=this.turn()){R.st='land';R.t=0;this.events.push({e:'land'})}
    else if(R.st==='land'&&R.t>=2.2){R.st='board';R.t=0}
  }
  warm(sec){this.mute=true;for(let i=0;i<sec*20;i++)this.step(.05);this.mute=false;this.events.length=0;this.bins.length=0;this.t0=this.t}
}
if(typeof module!=='undefined')module.exports={Game,STATIONS,UNITS,UPS,TASKS,upVal,upCost,CREW,CREW_COST,mkPath,at};
