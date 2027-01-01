// Ties the rules, the picture and the buttons together.
{
const $=s=>document.querySelector(s),KEY='space-queue-v1',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const blank=()=>({v:1,cur:0,open:1,gems:0,crew:{},st:[null,null,null],hint:0,sound:true,lang:null,seenEnd:false});
let D=blank(),G,V,tab=0,running=false,last=0,uiT=0,saveT=0,coachT=0,sheetKind=null;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const save=()=>{if(!G)return;D.st[D.cur]={...G.save(),at:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}};
// money earned while a station was not on screen: half speed, two hours at most
const offline=s=>{if(!s?.at||!s.rate)return 0;const m=Math.min(120,(Date.now()-s.at)/6e4);return m<1?0:Math.round(s.rate*m*.5)};
function load(i){D.cur=i;const s=D.st[i],gain=offline(s);if(gain)s.coins+=gain;G=new Game(i,s,D.crew);G.warm(s?45:22);V.set(G);layout();marks();cards();return gain}

// ---- sizes
function layout(){const top=$('#hud').getBoundingClientRect().height+2,wide=innerWidth>=900,bottom=wide?10:$('#dock').getBoundingClientRect().height+6;V.size(innerWidth,innerHeight,top,bottom,wide?370:0);$('#coach').style.bottom=bottom+6+'px';$('#coach').style.left=(innerWidth-V.side)/2+'px';place()}
const spot=u=>{const m=G.map;if(u.s==='seat')return[(m.cols[2]+m.cols[3])/2,m.aisles[u.n]];if(u.s==='shop'){const[x,y,w,h]=m.shops[u.n].box;return u.id==='vend'?[x+w/2+(x<60?12:x>340?-4:0),y+h/2+2]:[x+w/2,y+h*.62]}const s=m.stages.find(s=>s.k===u.s).desks[u.n];return s.f==='d'?[s.x,s.y-12]:[s.x+(s.f==='l'?20:-20),s.y]};
function marks(){$('#marks').innerHTML=G.nextUnits().map(u=>`<button class="mark" data-u="${u.id}" aria-label="${T(u.s==='shop'?u.id:u.s==='seat'?'lounge':u.s)} ${num(G.unitCost(u))}"><span><i class="coin"></i>${num(G.unitCost(u))}</span></button>`).join('');place()}
function place(){if(!G)return;const lim=innerHeight-(V.side?10:$('#dock').offsetHeight+14);for(const b of $('#marks').children){const u=G.units.find(u=>u.id===b.dataset.u),[x,y]=spot(u),py=V.Y(y);b.style.left=V.X(x)+'px';b.style.top=py+'px';b.style.visibility=py>lim||py<V.top?'hidden':''}}

// ---- upgrade cards
const val=(k,l)=>({walk:()=>'×'+(upVal('walk',l)/42).toFixed(2),serve:()=>T('sec',{n:(TIME.suit*upVal('serve',l)).toFixed(1)}),bus:()=>T('sec',{n:(G.S.busEvery*upVal('bus',l)).toFixed(1)}),seats:()=>T('seat',{n:upVal('seats',l)}),fare:()=>'×'+upVal('fare',l).toFixed(2),turn:()=>T('sec',{n:upVal('turn',l).toFixed(1)}),want:()=>Math.round(upVal('want',l)*100)+'%',price:()=>'×'+upVal('price',l).toFixed(2),vip:()=>Math.round((G.S.vip+upVal('vip',l))*100)+'%'})[k]();
function tabs(){$('#tabs').innerHTML=[0,1,2].map(i=>`<button role="tab" data-tab="${i}" aria-selected="${i===tab}" class="${i===tab?'on':''}">${T('tab'+i)}</button>`).join('')}
function cards(){$('#cards').innerHTML=Object.keys(UPS).filter(k=>UPS[k].tab===tab).map(k=>`<button class="card" data-k="${k}"><strong></strong><small></small><em></em><span class="buy"></span></button>`).join('');refresh()}
function refresh(){for(const b of document.querySelectorAll('.card')){const k=b.dataset.k,l=G.up[k],mx=l>=UPS[k].max,cost=G.upCost(k);b.classList.toggle('max',mx);b.classList.toggle('poor',!mx&&G.coins<cost);
    const sig=LANG+l;if(b.sig!==sig){b.sig=sig;b.children[0].textContent=T(k);b.children[1].textContent=T('lv',{n:l});b.children[2].innerHTML=val(k,l)+(mx?'':` → <b>${val(k,l+1)}</b>`);b.children[3].innerHTML=mx?T('max'):`<i class="coin"></i>${num(cost)}`}}
  for(const b of $('#marks').children)b.classList.toggle('poor',G.coins<G.unitCost(G.units.find(u=>u.id===b.dataset.u)));
  $('#coins').textContent=num(G.coins);$('#gems').textContent=num(D.gems);$('#rate').textContent=num(G.rateNow());$('#dot').hidden=!G.taskNow()?.ok;
  $('[data-nav=crew]').classList.toggle('ping',CREW.some(c=>(D.crew[c]||0)<5&&D.gems>=CREW_COST[D.crew[c]||0]));$('[data-nav=routes]').classList.toggle('ping',G.done()&&D.open<3&&D.cur===D.open-1)}
function words(){document.documentElement.lang=LANG==='zh'?'zh-CN':'en';document.title=T('title');document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));$('#bTasks').ariaLabel=T('tasks');$('#bSet').ariaLabel=T('settings');$('#coinBox').ariaLabel=T('coins');$('#gemBox').ariaLabel=T('gems');document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===LANG));$('#bStart').textContent=T(D.st.some(x=>x)?'cont':'start');tabs();if(G){cards();marks();V.dirty=true;coach()}}
const setLang=l=>{LANG=D.lang=l;words();save()};

// ---- coaching
function coach(){const c=$('#coach');document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint'));
  if(D.hint===0&&G.have.size)D.hint=1;if(D.hint===1&&Object.values(G.up).some(x=>x)){D.hint=2;coachT=9}
  if(D.hint<3&&running){c.hidden=false;c.textContent=T(D.hint===2.5?'h4':'h'+(D.hint+1));if(D.hint===0)$('[data-u=suit2]')?.classList.add('hint');if(D.hint===1)$(`.card:not(.poor):not(.max)`)?.classList.add('hint')}else c.hidden=true}

// ---- sheets
const open=(k,html)=>{sheetKind=k;$('#sheet').innerHTML=html;$('#veil').hidden=false;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.nav===(k==='routes'||k==='crew'?k:'home')))};
const close=()=>{if(sheetKind==='done')D.later=D.cur;sheetKind=null;$('#veil').hidden=true;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.nav==='home'))};
const shut=()=>`<button class="close" data-a="close">${T('close')}</button>`;
const art=(el,fn,w,h)=>{const d=Math.min(3,devicePixelRatio||1);el.width=w*d;el.height=h*d;const c=el.getContext('2d');c.scale(d,d);fn(c)};
function crewSheet(){open('crew',`<h2>${T('crewT')}</h2><p>${T('crewS')}</p>`+CREW.map(k=>{const l=D.crew[k]||0,mx=l>4,c=CREW_COST[l],n=Math.min(5,l+1);return`<div class="item"><canvas data-face="${k}"></canvas><div><h3>${T('c_'+k)}</h3><p>${k==='pilot'?T('d_pilot',{n:n*8}):k==='chef'?T('d_chef',{n:n*20}):T('d_fast',{s:T(k),n:n*15})}</p><div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<l?'f':''}"></i>`).join('')}</div></div><button class="buy" data-crew="${k}" ${mx||D.gems<c?'disabled':''}>${mx?T('max'):`<i class="gem"></i>${c}`}</button></div>`}).join('')+shut());
  document.querySelectorAll('[data-face]').forEach(e=>art(e,c=>{const k=e.dataset.face;c.fillStyle={ticket:'#ffd9c2',health:'#cdeee2',suit:'#d6dcff',gate:'#f6cfe0',pilot:'#cfe6ff',chef:'#ffe7a8'}[k];c.beginPath();c.arc(26,26,26,0,7);c.fill();c.translate(26,30);c.scale(2.35,2.35);drawBean(c,k==='pilot'?'#8f9bff':'#f7c9a3',k==='pilot'?'bear':'none',k==='pilot',{ticket:['#ff6b57','cap'],health:['#ffffff','heart'],suit:['#5b6cf0','goggle'],gate:['#3a2f63','pilot'],chef:['#8a5a3c','apron']}[k])},52,52))}
function taskSheet(){const t=G.taskNow();open('tasks',`<h2>${T('tasks')}</h2>`+(t?`<div class="item two"><div><h3>${T('t'+t.k,{n:t.goal})}</h3><div class="bar"><i style="width:${t.v/t.goal*100}%"></i></div><p>${t.v} / ${t.goal}</p></div><button class="buy" data-a="claim" ${t.ok?'':'disabled'}><i class="gem"></i>${t.gem}${t.ok?' '+T('claim'):''}</button></div>`:`<p>${T('tdone')}</p>`)+TASKS.slice(G.task+1,G.task+3).map(x=>`<div class="item two" style="opacity:.5"><h3>${T('t'+x[0],{n:x[0]==='unit'?Math.min(x[1],G.units.length):x[1]})}</h3><b><i class="gem"></i> ${x[2]}</b></div>`).join('')+shut())}
const builtOf=i=>i===D.cur?G.have.size:(D.st[i]?.have||[]).length,totalOf=i=>UNITS.length-(STATIONS[i].map.stages[0].desks.length>3?0:1);
function routeSheet(){open('routes',`<h2>${T('routesT')}</h2>`+STATIONS.map((s,i)=>{const on=i<D.open,can=!on&&i===D.open&&builtOf(i-1)>=totalOf(i-1),a=builtOf(i),b=totalOf(i);return`<div class="item ${i===D.cur?'here':''}"><canvas data-pl="${s.id}"></canvas><div><h3>${T(s.id)} → ${T('to_'+s.id)}</h3><p>${on?T('built',{a,b}):can?T('openS',{a:T(s.id),b:T('to_'+s.id)}):T('locked',{s:T(STATIONS[i-1].id)})}</p>${on?`<div class="bar"><i style="width:${a/b*100}%"></i></div>`:''}</div>${i===D.cur?`<span>${T('here')}</span>`:`<button class="buy" data-go="${i}" ${on||can?'':'disabled'}>${T(can?'openNow':'go')}</button>`}</div>`}).join('')+shut());
  document.querySelectorAll('[data-pl]').forEach(e=>art(e,c=>{const id=e.dataset.pl,th=THEME[id].sky,g=c.createLinearGradient(0,0,0,52);g.addColorStop(0,th[0]);g.addColorStop(1,th[1]);c.fillStyle=g;c.beginPath();c.arc(26,26,26,0,7);c.fill();c.clip();c.translate(26,26);c.scale(.5,.5);planet(c,id,0,0)},52,52))}
let sure=false;
function setSheet(){sure=false;open('set',`<h2>${T('settings')}</h2><div class="item two"><h3>${T('lang')}</h3><div class="seg"><button data-lang="zh" class="${LANG==='zh'?'on':''}">中文</button><button data-lang="en" class="${LANG==='en'?'on':''}">English</button></div></div><div class="item two"><h3>${T('sound')}</h3><div class="seg"><button data-snd="1" class="${D.sound?'on':''}">${T('on')}</button><button data-snd="" class="${D.sound?'':'on'}">${T('off')}</button></div></div><button class="close" data-a="reset">${T('reset')}</button>`+shut())}
function doneSheet(){const n=D.cur+1,end=n>2;if(end){if(D.seenEnd)return;D.seenEnd=true}else if(D.open>n||D.later===D.cur)return;
  open('done',`<canvas class="art"></canvas><h2>${end?T('endT'):T('openT',{s:T(G.S.id)})}</h2><p>${end?T('endS'):T('openS',{a:T(STATIONS[n].id),b:T('to_'+STATIONS[n].id)})}</p>`+(end?`<button class="go" data-a="close">${T('ok')}</button>`:`<button class="go" data-go="${n}">${T('openGo',{s:T(STATIONS[n].id)})}</button><button class="close" data-a="close">${T('later')}</button>`));
  const e=$('.art'),w=e.clientWidth;art(e,c=>{const id=STATIONS[Math.min(2,end?2:D.cur)].id,th=THEME[id],g=c.createLinearGradient(0,0,0,150);th.sky.forEach((x,i)=>g.addColorStop(i/2,x));c.fillStyle=g;c.fillRect(0,0,w,150);c.fillStyle='#fff';for(let i=0;i<40;i++)c.fillRect((i*73)%w,(i*37)%120,2,2);c.save();c.translate(w*.76,62);c.scale(1.25,1.25);planet(c,id,0,0);c.restore();c.save();c.translate(w*.34,128);c.rotate(.5);flame(c,1.2,0);drawRocket(c,th.rocket,1,V);c.restore()},w,150)}

// ---- buying
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function buyUp(k,b){if(G.buyUp(k)){Snd.play('buy');buzz(8);b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),180);refresh();coach();return true}if(G.up[k]<UPS[k].max)Snd.play('no');return false}
let hold=0;const stopHold=()=>{clearTimeout(hold);hold=0};
$('#cards').addEventListener('pointerdown',e=>{const b=e.target.closest('.card');if(!b)return;Snd.wake();const k=b.dataset.k;if(!buyUp(k,b))return;let w=380;const again=()=>{w=Math.max(90,w*.8);if(buyUp(k,b))hold=setTimeout(again,w)};stopHold();hold=setTimeout(again,420)});
for(const x of['pointerup','pointercancel','blur'])addEventListener(x,stopHold);
$('#cards').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('.card');if(b)buyUp(b.dataset.k,b)}});
$('#marks').addEventListener('click',e=>{const b=e.target.closest('.mark');if(!b)return;const u=G.units.find(u=>u.id===b.dataset.u);if(!G.buyUnit(u.id)){Snd.play('no');return}
  const[x,y]=spot(u);Snd.play('build');buzz(25);V.pop(x,y,30);V.shake=.5;V.dirty=true;D.gems+=1;marks();refresh();coach();save();if(G.done())setTimeout(()=>{if(!sheetKind)doneSheet()},1400)});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.tab,p=$('#panel');if(i===tab)p.classList.toggle('shut');else{tab=i;p.classList.remove('shut')}tabs();cards();layout();coach()});
$('#nav').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.nav;if(k==='crew')crewSheet();else if(k==='routes')routeSheet();else if(k)close()});
$('#bTasks').onclick=taskSheet;$('#bSet').onclick=setSheet;
$('#veil').addEventListener('click',e=>{if(e.target.id==='veil'){close();return}const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.a==='close')close();else if(d.a==='claim'){const n=G.claim();if(n){D.gems+=n;Snd.play('gem');refresh();taskSheet();save()}}
  else if(d.a==='reset'){if(!sure){sure=true;b.textContent=T('resetQ');b.style.color='#c22f22';return}const l=D.lang,s=D.sound;D=blank();D.lang=l;D.sound=s;close();load(0);running=true;save();coach();refresh()}
  else if(d.crew){const k=d.crew,l=D.crew[k]||0;if(l<5&&D.gems>=CREW_COST[l]){D.gems-=CREW_COST[l];D.crew[k]=l+1;Snd.play('gem');G.crew=D.crew;refresh();crewSheet();save()}}
  else if(d.lang){setLang(d.lang);setSheet()}else if('snd' in d){D.sound=Snd.on=!!d.snd;save();setSheet();Snd.play('buy')}
  else if(d.go){const i=+d.go;save();D.open=Math.max(D.open,i+1);const gain=load(i);save();close();Snd.play('build');coach();refresh();if(gain)gainSheet(gain)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetKind)close()});
const gainSheet=g=>open('gain',`<h2>${T('away')}</h2><div class="big"><i class="coin"></i>${num(g)}</div><button class="go" data-a="close">${T('take')}</button>`);

// ---- touching the hall: tap a busy desk, drag to look up and down
let drag=null;const cv=$('#cv');
cv.addEventListener('pointerdown',e=>{drag={y:e.clientY,s:V.scroll,moved:false};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientY-drag.y;if(Math.abs(d)>7)drag.moved=true;if(drag.moved&&V.over){V.scroll=Math.max(0,Math.min(V.over,drag.s-d));place()}});
cv.addEventListener('wheel',e=>{if(V.over){V.scroll=Math.max(0,Math.min(V.over,V.scroll+e.deltaY));place()}},{passive:true});
cv.addEventListener('pointerup',e=>{const was=drag;drag=null;if(!was||was.moved||!running)return;const[x,y]=V.world(e.clientX,e.clientY);let best=null,bd=30;G.st.forEach((s,i)=>s.desks.forEach((d,j)=>{const q=Math.hypot(d.x-x,d.y-10-y);if(d.on&&q<bd){bd=q;best=[i,j,d]}}));
  if(best&&G.tap(best[0],best[1])){V.pop(best[2].x,best[2].y-12,5);Snd.play('tap');buzz(5);if(D.hint===2)coachT=Math.min(coachT,1.2)}});

// ---- the clock
const ICON={fare:1};
function events(){for(const e of G.events){if(e.e==='coin'){if(e.k!=='fare'){V.say(e.x,e.y,'+'+num(e.v),'#ffe28a');Snd.play('coin')}}
    else if(e.e==='count')Snd.play('beep');else if(e.e==='launch'){Snd.play('launch');V.shake=1;const[x,y]=G.map.rocket;V.say(x,y-52,T('launch'),'#fff',true)}
    else if(e.e==='paid'){const[x]=G.map.rocket;V.say(x,96,'+'+num(e.v),'#ffc22e',true);V.coins(x,90,14);Snd.play('paid');$('#coinBox').classList.remove('hit');void $('#coinBox').offsetWidth;$('#coinBox').classList.add('hit')}
    else if(e.e==='land')Snd.play('land')}G.events.length=0}
function tick(now){requestAnimationFrame(tick);let dt=Math.min(.25,(now-last)/1000||0);last=now;const d=dt;for(let n=Math.ceil(dt/.034);dt>0&&n>0;n--){const s=Math.min(.034,dt);G.step(s);dt-=s}
  if(running)events();else G.events.length=0;V.frame(Math.min(.05,d));
  uiT+=d;if(uiT>.2){uiT=0;refresh();if(D.hint===2||D.hint===2.5){coachT-=.2;if(coachT<=0){const more=D.hint===2&&V.over>40;D.hint=more?2.5:3;coachT=6;coach()}}else if(D.hint===1&&!$('.card.hint'))coach()}
  saveT+=d;if(saveT>5&&running){saveT=0;save()}}
addEventListener('resize',()=>{if(G)layout()});
let hid=0;document.addEventListener('visibilitychange',()=>{if(!running)return;if(document.hidden){hid=Date.now();save()}else if(hid){const g=offline({...G.save(),at:hid});hid=0;last=performance.now();if(g){G.coins+=g;if(!sheetKind)gainSheet(g)}}});
addEventListener('pagehide',()=>running&&save());

function start(hot){const s=hot?.v===1?hot:read();if(s?.v===1)D={...blank(),...s};LANG=D.lang||(/^zh/i.test(navigator.language||'')?'zh':'en');Snd.on=D.sound;
  V=new View($('#cv'));document.body.classList.add('intro');const first=!D.st.some(x=>x),gain=load(D.cur);words();if(gain){$('#gain').hidden=false;$('#gain').innerHTML=`${T('away')}<div class="big"><i class="coin"></i>${num(gain)}</div>`}
  const begin=()=>{Snd.wake();running=true;$('#title').hidden=true;document.body.classList.remove('intro');if(!first&&D.hint<3&&G.have.size>2)D.hint=3;layout();refresh();coach();save();if(G.done())doneSheet()};
  $('#bStart').onclick=begin;$('#title').addEventListener('click',e=>{const l=e.target.closest('[data-lang]');if(l)setLang(l.dataset.lang)});
  if(hot?.v===1&&!first)begin();
  document.fonts?.ready.then(()=>{V.dirty=true;layout()});requestAnimationFrame(t=>{last=t;tick(t)})}
window.claude?.hot?.snapshot?.(()=>{if(running)save();return running?D:null});
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
window.__game=()=>({G,V,D,save,refresh,marks,coach,begin:()=>$('#bStart').click()});
}
