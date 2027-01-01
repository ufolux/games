'use strict';
const L=FishLogic,$=s=>document.querySelector(s);
const colors=['#ffaaa0','#8ddc9f','#7bd5ef','#f5d16d','#b6a0ef','#f09ccf'], symbols=['●','◆','∿','★','✚','♥'];
const names={zh:['珊瑚鱼','海草鱼','浪花鱼','太阳鱼','紫星鱼','粉心鱼'],en:['Coral','Kelp','Wave','Sunny','Lilac','Rosy']};
const translations={
zh:{home:'游戏',title:'鱼鱼环游',level:'关卡',progress:'已登船',loop:'环游队列',next:'下一班',dock:'候船码头',tip:'点按最上方的鱼群，它们会自动找船。',tap:'↑ 点按出发',undo:'撤销',hint:'提示',restart:'重开',levels:'关卡',rule:'同色鱼才能登船。满员开船，下一班接替。环游队列溢出就失败。',hinted:'试试发出高亮的鱼群。',noHint:'这条路线可能走不通了，试试撤销。',undone:'已撤销上一步。',win:'圆满启航！',winText:'所有小鱼都找到自己的船啦。',lose:'码头拥堵了',loseText:'环游路线装不下更多小鱼，换个发船顺序试试。',final:'全部关卡完成！',nextLevel:'下一关',again:'再试一次',close:'关闭',resume:'继续',select:'选择关卡',selectText:'完成当前关卡即可解锁下一关。',move:'发出',fish:'条',waiting:'等待',empty:'空',shuttle:'船',full:'满员离港'},
en:{home:'Games',title:'Fish Shuttle',level:'LEVEL',progress:'Boarded',loop:'Loop capacity',next:'Next up',dock:'Departure docks',tip:'Tap the front school. They find their own shuttle.',tap:'↑ TAP TO SEND',undo:'Undo',hint:'Hint',restart:'Retry',levels:'Levels',rule:'Fish board their matching shuttle. Full shuttles leave, making room for the next. Don’t overflow the loop.',hinted:'Send the highlighted school.',noHint:'This route may be blocked. Try undoing a turn.',undone:'Last turn undone.',win:'Bon voyage!',winText:'Every little fish found a ride.',lose:'Lagoon jam!',loseText:'The loop has overflowed. Try a different dispatch order.',final:'All levels completed!',nextLevel:'Next level',again:'Try again',close:'Close',resume:'Resume',select:'Choose a level',selectText:'Complete the current level to unlock the next.',move:'Send',fish:'fish',waiting:'waiting',empty:'Empty',shuttle:'Shuttle',full:'Full shuttle departed'}
};
const key='fish-shuttle-v1';
let data;try{data=JSON.parse(localStorage.getItem(key))}catch(e){}
if(!data||!data.state||data.state.level<1||data.state.level>L.total||!data.state.queues){data={lang:'zh',unlocked:1,state:L.make(1),history:[]}}
let lang=data.lang==='en'?'en':'zh', s=data.state, history=Array.isArray(data.history)?data.history:[], unlocked=Math.max(1,data.unlocked||1), dialogMode='', highlighted=-1, notice='';
const tr=k=>translations[lang][k];
function save(){try{localStorage.setItem(key,JSON.stringify({lang,unlocked,state:s,history}))}catch(e){}}
function fish(c,small=false){
 const col=colors[c],sym=symbols[c];
 return '<svg viewBox="0 0 34 34" aria-hidden="true"><g><path d="M10 16Q4 8 2 11L3 22Q5 25 11 19" fill="'+col+'" stroke="#1e5360" stroke-width="1.2"/><path d="M13 8Q12 2 17 4L22 9M14 24Q17 30 21 24" fill="'+col+'" stroke="#1e5360" stroke-width="1.1"/><ellipse cx="20" cy="17" rx="12" ry="10.5" fill="'+col+'" stroke="#214b58" stroke-width="1.2"/><ellipse cx="17.5" cy="12.5" rx="5.6" ry="2.7" fill="#fff" opacity=".32"/><ellipse cx="26" cy="16" rx="2.4" ry="2.8" fill="#24495a"/><circle cx="26.6" cy="15.2" r=".8" fill="white"/><path d="M27 20q2 1 3-1" stroke="#24495a" stroke-width=".7" fill="none"/><text x="15" y="20" text-anchor="middle" font-size="8" font-weight="900" fill="#254f5c">'+sym+'</text></g></svg>';
}
function svgFish(c,x,y,scale=1){return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+fish(c).replace('<svg viewBox="0 0 34 34" aria-hidden="true">','<g transform="translate(-17 -17)">').replace('</svg>','</g>')+'</g>'}
function reeds(x,y,flip=1){return '<g transform="translate('+x+' '+y+') scale('+flip+' 1)"><ellipse rx="15" ry="7" fill="#1d6e65"/><path d="M0 0Q-12-11-8-19M0 0Q-1-23 5-27M0 0Q11-10 15-13" fill="none" stroke="#80b791" stroke-width="3" stroke-linecap="round"/><ellipse cx="6" cy="-23" rx="4" ry="8" fill="#a3cda1" transform="rotate(20 6 -23)"/></g>'}
function bus(b,x){
 if(!b)return '<g><rect x="'+(x-43)+'" y="94" width="86" height="135" rx="25" fill="#245b69" stroke="#78b6ba" stroke-dasharray="5 6"/><text x="'+x+'" y="165" fill="#a0cacc" text-anchor="middle" font-size="11">'+tr('empty')+'</text></g>';
 const c=colors[b.c], left=x-43;
 let seats='';
 for(let i=0;i<b.seats;i++){const sx=x+(i%2?18:-18),sy=134+Math.floor(i/2)*26;seats+='<rect x="'+(sx-14)+'" y="'+(sy-12)+'" width="28" height="24" rx="7" fill="#133f50" stroke="'+c+'" stroke-opacity=".65"/>'+(i<b.filled?svgFish(b.c,sx,sy,.72):'<text x="'+sx+'" y="'+(sy+4)+'" text-anchor="middle" font-size="12" fill="'+c+'" opacity=".5">'+symbols[b.c]+'</text>')}
 return '<g><rect x="'+(left-3)+'" y="92" width="92" height="145" rx="28" fill="#082e3d" opacity=".48"/><rect x="'+left+'" y="86" width="86" height="145" rx="24" fill="'+c+'" stroke="#d4eee0" stroke-width="2"/><rect x="'+(left+5)+'" y="91" width="76" height="135" rx="20" fill="#285864" stroke="#143c4b" stroke-width="2"/><rect x="'+(left+10)+'" y="98" width="66" height="19" rx="8" fill="#447f8e" stroke="#9bd7d8" stroke-width="1.5"/><path d="M'+(left+15)+' 102h56" stroke="#b3e1df" opacity=".6" stroke-linecap="round"/>'+seats+'<rect x="'+(left+13)+'" y="209" width="60" height="14" rx="7" fill="'+c+'"/><text x="'+x+'" y="219" text-anchor="middle" font-size="11" font-weight="900" fill="#183d49">'+symbols[b.c]+' '+b.filled+'/'+b.seats+'</text><circle cx="'+(left+9)+'" cy="220" r="3" fill="#fff3c7"/><circle cx="'+(left+77)+'" cy="220" r="3" fill="#fff3c7"/></g>';
}
let animToken=0;
function draw(){
 const arr=s.loop.flatMap(g=>Array(g.n).fill(g.c)), route='M200 278H109Q47 278 47 218V105Q47 44 109 44H291Q353 44 353 105V218Q353 278 291 278Z';
 const arrows=[[105,44,0],[200,44,0],[295,44,0],[353,110,90],[353,205,90],[290,278,180],[110,278,180],[47,205,270],[47,110,270]].map(([x,y,r])=>'<g transform="translate('+x+' '+y+') rotate('+r+')" opacity=".54"><path d="m-7-4 5 4-5 4m6-8 5 4-5 4" fill="none" stroke="#e0eed2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>').join('');
 let bubbles='';for(let i=0;i<22;i++){const x=(i*53+12)%390+5,y=(i*83+22)%300+10;bubbles+='<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%4)+'" fill="none" stroke="#b7e9da" opacity=".15"/>'}
 $('#lagoon').innerHTML='<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#3b9ba0"/><stop offset="1" stop-color="#236d7c"/></linearGradient><linearGradient id="island" x2="0" y2="1"><stop stop-color="#d8e5b6"/><stop offset="1" stop-color="#87bfa4"/></linearGradient></defs><rect width="400" height="320" fill="url(#water)"/>'+bubbles+'<path d="'+route+'" stroke="#133d4d" stroke-width="48" fill="none" stroke-linejoin="round" opacity=".4"/><path d="'+route+'" stroke="#8bc7bd" stroke-width="46" fill="none" stroke-linejoin="round"/><path id="route" d="'+route+'" stroke="#297b88" stroke-width="38" fill="none" stroke-linejoin="round"/><path d="'+route+'" stroke="#a6d7cc" stroke-width="1" stroke-dasharray="4 5" opacity=".35" fill="none"/>'+arrows+'<rect x="83" y="76" width="234" height="166" rx="34" fill="url(#island)" stroke="#dbedd0" stroke-width="2"/><path d="M200 84v148" stroke="#649b94" stroke-width="2" stroke-dasharray="5 6"/>'+bus(s.berth[0],148)+bus(s.berth[1],252)+reeds(20,45)+reeds(380,290,-1)+reeds(19,292)+reeds(383,43,-1)+'<path d="M182 306V291M200 306V291M218 306V291" stroke="#f6e2a6" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 5"/><g id="swimmers">'+arr.map((c,i)=>'<g class="swim" data-i="'+i+'">'+svgFish(c,0,0,.86)+'</g>').join('')+'</g>';
 const path=$('#route'), length=path.getTotalLength(), fishNodes=[...document.querySelectorAll('.swim')], token=++animToken, start=performance.now();
 function frame(now){if(token!==animToken)return;for(let i=0;i<fishNodes.length;i++){const d=((now-start)*.063+length*.17+i*length/Math.max(fishNodes.length,9))%length,p=path.getPointAtLength(d),q=path.getPointAtLength((d+1)%length);fishNodes[i].setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+')')}if(fishNodes.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame)}
 frame(start);
}
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=tr('title');$('#lang').textContent=lang==='zh'?'EN':'中文';
 for(const [id,t] of Object.entries({homeText:'home',title:'title',levelLabel:'level',progressText:'progress',loopLabel:'loop',nextLabel:'next',dockTitle:'dock',tip:'tip',tapLabel:'tap',rule:'rule'})) $('#'+id).textContent=tr(t);
 ['undo','hint','restart','levels'].forEach(k=>$('#'+k+' span').textContent=tr(k));
 $('#levelNumber').textContent=String(s.level).padStart(2,'0')+' / '+L.total;
 $('#progress').style.width=(s.boarded/s.total*100)+'%';$('#progressCount').textContent=s.boarded+' / '+s.total;
 $('#loopCount').textContent=L.sum(s.loop)+' / '+s.capacity;$('.board-caption').classList.toggle('danger',L.sum(s.loop)>=s.capacity);
 $('#fleet').innerHTML=s.fleet.slice(s.next,s.next+7).map(b=>'<span class="mini" style="--c:'+colors[b.c]+'" title="'+names[lang][b.c]+'">'+symbols[b.c]+'</span>').join('')+(s.fleet.length>s.next+7?'<span class="mini more">+'+(s.fleet.length-s.next-7)+'</span>':'');
 $('#queues').style.setProperty('--cols',s.queues.length);
 $('#queues').innerHTML=s.queues.map((q,i)=>'<div class="queue'+(!q.length?' empty':'')+'">'+(!q.length?'✓':q.slice(0,4).map((g,j)=>{const icon=Array(g.n).fill(fish(g.c)).join('');return j?'<div class="group">'+icon+'</div>':'<button class="group front'+(highlighted===i?' hinted':'')+'" data-col="'+i+'" aria-label="'+tr('move')+' '+g.n+' '+names[lang][g.c]+' '+tr('fish')+'" '+(s.status!=='play'?'disabled':'')+'>'+icon+'</button>'}).join('')+(q.length>4?'<div class="group more">+'+(q.length-4)+'</div>':''))+'</div>').join('');
 $('#undo').disabled=!history.length;$('#hint').disabled=s.status!=='play';$('#notice').textContent=notice;
 draw();save();
}
function show(mode){
 dialogMode=mode;const modal=$('#modal');$('#levelGrid').className='';$('#levelGrid').innerHTML='';$('#primary').hidden=false;$('#close').hidden=false;
 if(mode==='levels'){$('#modalArt').textContent='⚓';$('#modalTitle').textContent=tr('select');$('#modalText').textContent=tr('selectText');$('#levelGrid').className='levelGrid';$('#levelGrid').innerHTML=Array.from({length:L.total},(_,i)=>'<button data-level="'+(i+1)+'" class="'+(s.level===i+1?'current':'')+'" '+(i+1>unlocked?'disabled':'')+'>'+(i+1)+'</button>').join('');$('#primary').hidden=true;$('#close').textContent=tr('close')}
 else{const win=mode==='win';$('#modalArt').textContent=win?'✦ 🐟 ✦':'⚓';$('#modalTitle').textContent=win?(s.level===L.total?tr('final'):tr('win')):tr('lose');$('#modalText').textContent=tr(win?'winText':'loseText');$('#close').textContent=tr('resume');$('#primary').textContent=win&&s.level<L.total?tr('nextLevel'):tr('again')}
 if(!modal.open)modal.showModal();
}
function start(level){s=L.make(level);history=[];highlighted=-1;notice='';if($('#modal').open)$('#modal').close();render()}
function dispatch(i){if(s.status!=='play'||!s.queues[i]?.length)return;history.push(L.clone(s));const departed=s.departed;s=L.move(s,i);highlighted=-1;notice=s.departed>departed?tr('full'):'';if(s.status==='win')unlocked=Math.max(unlocked,Math.min(L.total,s.level+1));render();if(s.status!=='play')show(s.status)}
$('#queues').addEventListener('click',e=>{const b=e.target.closest('[data-col]');if(b)dispatch(Number(b.dataset.col))});
$('#lang').onclick=()=>{lang=lang==='en'?'zh':'en';notice='';render();if($('#modal').open)show(dialogMode)};
$('#undo').onclick=()=>{if(!history.length)return;s=history.pop();highlighted=-1;notice=tr('undone');if($('#modal').open)$('#modal').close();render()};
$('#hint').onclick=()=>{const solution=L.solve(s);highlighted=solution?.[0]??-1;notice=tr(highlighted<0?'noHint':'hinted');render()};
$('#restart').onclick=()=>start(s.level);$('#levels').onclick=()=>show('levels');$('#close').onclick=()=>$('#modal').close();$('#primary').onclick=()=>start(dialogMode==='win'&&s.level<L.total?s.level+1:s.level);
$('#levelGrid').onclick=e=>{if(e.target.dataset.level)start(Number(e.target.dataset.level))};
document.addEventListener('keydown',e=>{if($('#modal').open)return;if(/^[1-4]$/.test(e.key))dispatch(Number(e.key)-1);if(e.key.toLowerCase()==='h')$('#hint').click();if(e.key.toLowerCase()==='u')$('#undo').click()});
render();if(s.status!=='play')show(s.status);
