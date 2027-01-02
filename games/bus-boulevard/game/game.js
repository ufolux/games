(()=>{'use strict';
const $=id=>document.getElementById(id),MAX=30,KEY='bus-boulevard-v1',CAP=4;
const COLORS=['#f06d67','#63a9ef','#ebc14c','#69c57c','#a57be4','#e98cbd'],DIR=[[1,0],[0,1],[-1,0],[0,-1]],ARROWS=['→','↓','←','↑'];
const words={zh:{home:'‹ 游戏合集',title:'巴士出库',level:'关卡',levels:'选关',queue:'候车队伍',parking:'上客车位',lot:'停车场',lotTip:'只能沿箭头方向驶离',undo:'撤销',hint:'提示',reset:'重来',help:'沿箭头驶出没有被挡住的巴士。车位会自动接走同色乘客，装满即发车。所有车位占满且无法上客时失败。',done:'全部出发！',win:'一路顺风！',lose:'车位满了！',lost:'下一位乘客没有匹配的巴士。试试撤销或重新开始。',again:'再玩一次',next:'下一关',blocked:'前面有车挡住了！',parked:'巴士进入上客区',sent:'满载出发！',restarted:'重新开始',undone:'已撤销',choose:'选择关卡',close:'返回',restart:'重新开始本关？',cancel:'取消',cars:'辆已发车',colors:['红','蓝','黄','绿','紫','粉'],bus:'巴士'},en:{home:'‹ Games',title:'Bus Boulevard',level:'LEVEL',levels:'Levels',queue:'Passenger queue',parking:'Boarding bays',lot:'Parking lot',lotTip:'Exit in the arrow direction',undo:'Undo',hint:'Hint',reset:'Restart',help:'Tap a bus with a clear exit in its arrow direction. Matching passengers board automatically; full buses depart. If all bays fill and nobody can board, you lose.',done:'All passengers aboard!',win:'Bon voyage!',lose:'Bays are full!',lost:'No parked bus matches the next passenger. Undo or try again.',again:'Play again',next:'Next level',blocked:'Another bus blocks the way!',parked:'Bus parked',sent:'Full bus departed!',restarted:'Restarted',undone:'Move undone',choose:'Choose level',close:'Back',restart:'Restart this level?',cancel:'Cancel',cars:'buses departed',colors:['Red','Blue','Yellow','Green','Purple','Pink'],bus:'bus'}};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
let lang=saved.lang==='en'||saved.lang==='zh'?saved.lang:/^zh/i.test(navigator.language||'')?'zh':'en',unlocked=Math.min(MAX,Math.max(1,saved.unlocked||1)),level=Math.min(unlocked,saved.level||1),stars=saved.stars||{},s,history=[],timer;
const t=k=>words[lang][k],copy=o=>JSON.parse(JSON.stringify(o));
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let n=Math.imul(a^a>>>15,1|a);n=n+Math.imul(n^n>>>7,61|n)^n;return((n^n>>>14)>>>0)/4294967296}}
function mix(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function free(c,board,n){let [dx,dy]=DIR[c.dir],x=c.x+dx,y=c.y+dy;while(x>=0&&y>=0&&x<n&&y<n){if(board.some(a=>a.x===x&&a.y===y))return false;x+=dx;y+=dy}return true}
function make(n){
 const r=rng(88149+n*991),size=n<=3?5:n<=12?6:7,num=Math.min(size*size-3,11+Math.floor(n*.78)),colors=n<5?3:n<14?4:n<22?5:6;
 const cells=mix(Array.from({length:size*size},(_,i)=>({x:i%size,y:Math.floor(i/size)})),r).slice(0,num);
 // Remove a random boundary-visible cell, choosing an open exit. The full reverse
 // of this sequence preserves a legal solution without assigning a deadlock.
 let work=cells.slice(),cars=[],queue=[];
 while(work.length){
  const choices=[];for(const c of work)for(let d=0;d<4;d++)if(free({...c,dir:d},work,size))choices.push({c,d});
  const {c,d}=choices[Math.floor(r()*choices.length)],color=Math.floor(r()*colors),seats=n<7?3:3+Math.floor(r()*2);
  const car={...c,dir:d,color,seats,id:cars.length};cars.push(car);work=work.filter(a=>a!==c);
  for(let i=0;i<seats;i++)queue.push(color);
 }
 return {level,size,cars,queue,parking:[],total:num,departed:0,undo:3,hint:3,ended:null};
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({lang,unlocked,level,stars,state:s}))}catch{}}
function start(n,restore=false){document.querySelectorAll('.drive-ghost').forEach(el=>el.remove());level=n;history=[];s=restore&&saved.state?.level===n&&!saved.state.ended?saved.state:make(n);draw();persist()}
function loadPassengers(){let before=s.departed;while(s.queue.length){const i=s.parking.findIndex(c=>c.color===s.queue[0]&&c.loaded<c.seats);if(i<0)break;const b=s.parking[i];b.loaded++;s.queue.shift();if(b.loaded===b.seats){s.parking.splice(i,1);s.departed++}}return s.departed>before}
function notify(k){const m=$('message');m.textContent=t(k);m.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>m.classList.remove('on'),1300)}
// Animate a detached visual copy so the board updates instantly and accepts the next tap.
function drive(el,car){
 const sprite=el?.querySelector('.bus');if(!sprite||typeof sprite.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=sprite.getBoundingClientRect(),grid=$('grid').getBoundingClientRect(),[dx,dy]=DIR[car.dir];
 const ghost=sprite.cloneNode(true);ghost.classList.add('drive-ghost');ghost.style.transform='none';
 // Keep the bus's original orientation while moving towards its exit.
 const raw=r;
 const dist=dx>0?grid.right-raw.left:dx<0?raw.right-grid.left:dy>0?grid.bottom-raw.top:raw.bottom-grid.top;
 const width=sprite.offsetWidth,height=sprite.offsetHeight;
 ghost.style.left=(r.left+r.width/2-width/2)+'px';ghost.style.top=(r.top+r.height/2-height/2)+'px';ghost.style.width=width+'px';ghost.style.height=height+'px';
 document.body.append(ghost);
 ghost.animate([{transform:'rotate('+car.dir*90+'deg)',opacity:1},{transform:'translate('+dx*Math.min(dist,160)+'px,'+dy*Math.min(dist,160)+'px) rotate('+car.dir*90+'deg)',opacity:0}],{duration:235,easing:'cubic-bezier(.2,.55,.55,1)'}).finished.then(()=>ghost.remove(),()=>ghost.remove());
}
function flash(el,color){if(!el||typeof el.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 el.animate([{boxShadow:'inset 0 0 0 3px '+color},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:320,easing:'ease-out'});}
function pick(id){if(s.ended)return;const car=s.cars.find(c=>c.id===id);if(!car)return;
 if(!free(car,s.cars,s.size)){const el=$('grid').querySelector('[data-id="'+id+'"]');el.classList.remove('blocked');void el.offsetWidth;el.classList.add('blocked');setTimeout(()=>el.classList.remove('blocked'),300);notify('blocked');return}
 if(s.parking.length>=CAP)return;drive($('grid').querySelector('[data-id="'+id+'"]'),car);history.push(copy(s));s.cars=s.cars.filter(c=>c.id!==id);s.parking.push({...car,loaded:0});
 const sent=loadPassengers();notify(sent?'sent':'parked');
 if(!s.cars.length&&!s.queue.length){s.ended='win';stars[level]=Math.max(stars[level]||0,s.hint===3&&s.undo===3?3:s.undo>0?2:1);unlocked=Math.min(MAX,Math.max(unlocked,level+1))}
 else if(s.parking.length>=CAP||!s.cars.length)s.ended='lose';
 draw();flash(sent?$('queue'):$('parking'),sent?'#b6edb0':'#b9e3f4');persist();if(s.ended)end();
}
function bus(c,park=false){return '<span class="bus" style="--c:'+COLORS[c.color]+';--angle:'+(park?0:c.dir*90)+'deg"><span class="arrow">'+(park?c.loaded+'/'+c.seats:'➜')+'</span><span class="light"></span></span>'}
function draw(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';$('lang').textContent=lang==='zh'?'EN':'中文';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
 $('level').textContent=String(level).padStart(2,'0');$('count').textContent=s.departed+'/'+s.total+' '+t('cars');$('bar').style.width=s.departed/s.total*100+'%';
 $('qCount').textContent=s.queue.length;$('queue').innerHTML=s.queue.slice(0,17).map((c,i)=>'<span class="person'+(!i?' first':'')+'" style="--c:'+COLORS[c]+'" role="img" aria-label="'+t('colors')[c]+'"></span>').join('');
 $('pCount').textContent=s.parking.length+'/'+CAP;$('parking').innerHTML=Array.from({length:CAP},(_,i)=>'<div class="bay">'+(s.parking[i]?bus(s.parking[i],true)+'<span class="baynum">'+s.parking[i].loaded+'/'+s.parking[i].seats+'</span>':'·')+'</div>').join('');
 $('grid').style.setProperty('--n',s.size);$('grid').innerHTML='';for(let y=0;y<s.size;y++)for(let x=0;x<s.size;x++){const c=s.cars.find(a=>a.x===x&&a.y===y);const el=document.createElement(c?'button':'div');el.className='cell'+(c?'':' empty');if(c){el.dataset.id=c.id;el.dataset.color=c.color;el.setAttribute('aria-label',t('colors')[c.color]+' '+t('bus')+' '+ARROWS[c.dir]);el.innerHTML=bus(c);el.onclick=()=>pick(c.id)}$('grid').append(el)}
 $('undoCount').textContent=s.undo;$('hintCount').textContent=s.hint;$('undo').disabled=!history.length||!s.undo||!!s.ended;$('hint').disabled=!s.hint||!!s.ended;}
function modal(html){$('dialogBody').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function close(){$('dialog').close()}
function undo(){if(!history.length||!s.undo)return;document.querySelectorAll('.drive-ghost').forEach(el=>el.remove());const old=history.pop(),u=s.undo-1,h=s.hint;s=old;s.undo=u;s.hint=h;close();draw();persist();notify('undone')}
function end(){modal('<h2>'+t(s.ended==='win'?'win':'lose')+'</h2>'+(s.ended==='win'?'<div class="stars">'+('★'.repeat(stars[level]))+('☆'.repeat(3-stars[level]))+'</div><p>'+t('done')+'</p>':'<p>'+t('lost')+'</p>')+(s.ended==='win'&&level<MAX?'<button class="primary" id="next">'+t('next')+'</button>':'')+'<button id="again">'+t('again')+'</button>'+(s.ended==='lose'&&history.length&&s.undo?'<button id="rescue">'+t('undo')+'</button>':''));$('again').onclick=()=>{close();start(level)};if($('next'))$('next').onclick=()=>{close();start(level+1)};if($('rescue'))$('rescue').onclick=undo}
$('lang').onclick=()=>{lang=lang==='en'?'zh':'en';draw();persist()};
$('undo').onclick=undo;$('hint').onclick=()=>{if(!s.hint||s.ended)return;const candidates=s.cars.filter(c=>free(c,s.cars,s.size));const next=candidates.find(c=>c.color===s.queue[0])||candidates[0];if(next){s.hint--;draw();persist();const e=$('grid').querySelector('[data-id="'+next.id+'"]');e.classList.add('hinted');setTimeout(()=>e.classList.remove('hinted'),2200)}};
$('reset').onclick=()=>{modal('<h2>'+t('restart')+'</h2><button id="yes" class="primary">'+t('reset')+'</button><button id="no">'+t('cancel')+'</button>');$('yes').onclick=()=>{close();start(level)};$('no').onclick=close};
$('levels').onclick=()=>{modal('<h2>'+t('choose')+'</h2><div class="levelgrid">'+Array.from({length:MAX},(_,i)=>'<button data-level="'+(i+1)+'" '+(i+1>unlocked?'disabled':'')+'>'+(i+1)+'<br><small>'+('★'.repeat(stars[i+1]||0)||'·')+'</small></button>').join('')+'</div><button id="close">'+t('close')+'</button>');$('dialogBody').querySelectorAll('[data-level]').forEach(e=>e.onclick=()=>{close();start(Number(e.dataset.level))});$('close').onclick=close};
$('dialog').addEventListener('cancel',e=>{if(s.ended)e.preventDefault()});start(level,true);
})();
