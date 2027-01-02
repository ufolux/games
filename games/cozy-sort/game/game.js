(() => {
'use strict';
const $=id=>document.getElementById(id), keys=Object.keys(ART), MAX=30, CAP=7, SAVE='cozy-sort-v1';
const T={zh:{title:'房间收纳',home:'合集',level:'关卡',rooms:'房间',tray:'临时收纳',undo:'撤销',hint:'提示',shuffle:'重排',restart:'重来',help:'点击物品完成上方订单。临时收纳格装满就失败，注意先找目标物品！',left:'件待收纳',order:'订单完成！',match:'收纳成功！',wrong:'暂存物品',full:'收纳格满啦',lost:'先找到订单物品，或使用撤销，再试一次吧。',win:'房间整洁啦！',winText:'每件小物都有了自己的位置。',next:'下一关',again:'再玩一次',close:'返回',choose:'选择房间',last:'全部房间已整理！',restartAsk:'重新开始本关？',cancel:'取消',recovered:'已恢复',noHint:'订单物品都被挡住了，试试重排。',done:'已完成'},en:{title:'Cozy Sort',home:'Games',level:'LEVEL',rooms:'Rooms',tray:'Holding tray',undo:'Undo',hint:'Hint',shuffle:'Shuffle',restart:'Restart',help:'Tap items to complete the orders above. The holding tray is limited: look for requested items first!',left:'items left',order:'Order complete!',match:'Packed away!',wrong:'Held for later',full:'Tray is full!',lost:'Find order items first, or undo a move and try again.',win:'All tidy!',winText:'Every little thing has found its place.',next:'Next room',again:'Play again',close:'Back',choose:'Choose a room',last:'All rooms are tidy!',restartAsk:'Restart this room?',cancel:'Cancel',recovered:'Move undone',noHint:'Order items are covered. Try a shuffle.',done:'Cleared'}};
const themes=[
 ['晨光卧室','Sunrise Bedroom','#f2cbd4','#e7bc9e','#f2d7bb','#cb9c86'],
 ['森林书房','Woodland Study','#c5ddd0','#d8c3a2','#f4e1b7','#a3aa85'],
 ['海边工作室','Seaside Studio','#b8dbe5','#e5d4b6','#d8ece0','#82b0b9'],
 ['甜点厨房','Honey Kitchen','#f6d7ad','#e4b895','#f2ceb3','#cea589'],
 ['夕阳衣帽间','Sunset Closet','#e2c8e5','#d8bfae','#e8cee4','#b79ebf'],
 ['温暖阁楼','Amber Attic','#e1c2a8','#cdb18e','#f3d4a7','#b48b68']
];
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let stored={};try{stored=JSON.parse(localStorage.getItem(SAVE)||'{}')||{}}catch{}
let lang=stored.lang==='en'||stored.lang==='zh'?stored.lang:/^zh/i.test(navigator.language||'')?'zh':'en',unlocked=Math.max(1,Math.min(MAX,+stored.unlocked||1)),stars=stored.stars||{},level=Math.max(1,Math.min(unlocked,+stored.level||1));
let state,history=[],busy=false,toastTimer,revision=0;
const tr=k=>T[lang][k],name=k=>ART[k][lang==='zh'?0:1];
function persist(){try{localStorage.setItem(SAVE,JSON.stringify({lang,unlocked,stars,level,state}))}catch{}}
function gen(n){
 const r=rng(94711+n*8969), typeCount=n<=3?6:n<=12?9:12, count= n<=3?4:n<=12?4:5;
 const types=shuffle(keys.slice(),r).slice(0,typeCount), items=[];
 // Assign evenly spaced centers with light scatter, with the active order group
 // in front on the z-axis. Exposed target centers always exist in each wave.
 for(let g=typeCount/3-1;g>=0;g--){
   const batch=[];for(const type of types.slice(g*3,g*3+3))for(let i=0;i<count;i++)batch.push({type,g});
   shuffle(batch,r);for(const o of batch)items.push({...o,id:items.length});
 }
 // A staggered grid means every collectible has its own center/hit region.
 const cols=n<=3?4:n<=12?5:6, rows=Math.ceil(items.length/cols), positions=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)positions.push({x:Math.max(10,Math.min(90,10+(80/(cols-1))*i+(r()-.5)*10)),y:Math.max(8,Math.min(92,8+(84/Math.max(1,rows-1))*j+(r()-.5)*6))});
 shuffle(positions,r);
 items.forEach((o,i)=>Object.assign(o,positions[i],{rot:Math.round((r()-.5)*70),size:Math.min(24,100/cols*1.32),cell:100/rows*1.32,taken:false}));
 return {n,types,count,items,orderIndex:0,counts:{},tray:[],moves:0,undo:3,hint:3,shuffle:2,ended:null};
}
function valid(s){return s&&s.n===level&&Array.isArray(s.items)&&Array.isArray(s.types)&&Array.isArray(s.tray)&&s.counts&&s.types.every(k=>ART[k])&&s.items.every(o=>ART[o.type])&&!s.ended}
function start(n,restore=false){revision++;level=n;history=[];busy=false;state=restore&&valid(stored.state)?stored.state:gen(n);draw();persist()}
function active(){return state.types.slice(state.orderIndex,state.orderIndex+3)}
function wanted(k){return active().includes(k)&&(state.counts[k]||0)<state.count}
function snapshot(){history.push(JSON.parse(JSON.stringify(state)));if(history.length>30)history.shift()}
function notify(k){const el=$('toast');el.textContent=tr(k);el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),1150)}
function orderCheck(){let advanced=false;
 while(state.orderIndex<state.types.length&&active().every(k=>(state.counts[k]||0)>=state.count)){
  state.orderIndex+=3;advanced=true;
  state.tray=state.tray.filter(k=>{if(wanted(k)){state.counts[k]=(state.counts[k]||0)+1;return false}return true})
 }
 return advanced;
}
// Visual feedback is independent of puzzle state: rapid taps remain responsive.
function flyItem(el, target){
 if(!el || !target || typeof el.animate!=='function' || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=el.getBoundingClientRect(),b=target.getBoundingClientRect(),clone=el.cloneNode(true);
 clone.removeAttribute('data-id');clone.removeAttribute('data-type');clone.removeAttribute('aria-label');
 clone.className='fly-item';clone.tabIndex=-1;clone.setAttribute('aria-hidden','true');
 clone.style.cssText='left:'+(a.left+a.width/2)+'px;top:'+(a.top+a.height/2)+'px;width:'+a.width+'px;height:'+a.height+'px';
 document.body.append(clone);
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 clone.animate([{transform:'translate(-50%,-50%) scale(1.04)',opacity:1},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.52)',opacity:.95}],{duration:230,easing:'cubic-bezier(.2,.72,.36,1)'}).finished.then(()=>clone.remove(),()=>clone.remove());
}
function flash(el, color){if(!el||typeof el.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 el.animate([{boxShadow:'0 0 0 3px '+color,transform:'scale(1.035)'},{boxShadow:'',transform:'none'}],{duration:280,easing:'ease-out'});}
function pick(id){if(busy||state.ended)return;const item=state.items.find(o=>o.id===id);if(!item||item.taken)return;
 snapshot();item.taken=true;state.moves++;
 const yes=wanted(item.type);if(yes)state.counts[item.type]=(state.counts[item.type]||0)+1;else state.tray.push(item.type);
 const orderTarget=yes?$('orders').children[active().indexOf(item.type)]:$('tray').children[state.tray.length-1];
 const el=$('items').querySelector('[data-id="'+id+'"]');if(el){flyItem(el,orderTarget);el.classList.add('removing');el.tabIndex=-1;const rev=revision;setTimeout(()=>{if(rev===revision)el.remove()},175)}
 const advance=orderCheck();notify(advance?'order':yes?'match':'wrong');
 if(state.orderIndex===state.types.length){state.ended='win';stars[level]=Math.max(stars[level]||0,state.undo===3&&state.hint===3&&state.shuffle===2?3:state.undo>=1?2:1);unlocked=Math.min(MAX,Math.max(unlocked,level+1));}
 else if(state.tray.length>=CAP){state.ended='loss'}
 drawStatus();flash(advance?$('orders'):yes?$('orders').children[active().indexOf(item.type)]:$('tray').children[state.tray.length-1],yes?'#84b585':'#e3a26b');persist();if(state.ended){busy=true;const rev=revision;setTimeout(()=>{if(rev===revision){busy=false;endModal()}},250)}
}
function drawStatus(){
 const theme=themes[(level-1)%themes.length], total=state.items.length, removed=state.items.filter(o=>o.taken).length;
 $('level').textContent=String(level).padStart(2,'0');$('theme').textContent=theme[lang==='zh'?0:1];
 $('remaining').textContent=(total-removed)+' '+tr('left');$('progress').style.width=removed/total*100+'%';
 $('orders').innerHTML=active().map(k=>'<div class="order'+((state.counts[k]||0)>=state.count?' done':'')+'">'+icon(k)+'<div class="label">'+name(k)+'<span class="num">'+(state.counts[k]||0)+'/'+state.count+'</span></div></div>').join('')||'<div class="order done" style="grid-column:1/-1">'+tr('done')+' ✓</div>';
 $('tray').innerHTML=Array.from({length:CAP},(_,i)=>'<div class="slot">'+(state.tray[i]?icon(state.tray[i]):'')+'</div>').join('');
 $('traycount').textContent=state.tray.length+'/'+CAP;$('tray').parentElement.classList.toggle('danger',state.tray.length>=5);
 for(const key of ['undo','hint','shuffle']){$(key+'Count').textContent=state[key];$(key).disabled=!state[key]||(key==='undo'&&!history.length)||!!state.ended}
}
function draw(){
 document.querySelectorAll('.fly-item').forEach(el=>el.remove());
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=tr('title')+' · Cozy Sort';$('lang').textContent=lang==='zh'?'EN':'中文';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));
 const theme=themes[(level-1)%themes.length];['wall','floor','rug','trim'].forEach((k,i)=>$('room').style.setProperty('--'+k,theme[i+2]));
 const root=$('items');root.innerHTML='';for(const o of state.items){if(o.taken)continue;
 const b=document.createElement('button');b.className='item';b.dataset.id=o.id;b.dataset.type=o.type;b.setAttribute('aria-label',name(o.type));b.style.cssText='left:'+o.x+'%;top:'+o.y+'%;--rot:'+o.rot+'deg;--size:'+o.size+'%;--cell:'+(o.cell||18)+'cqh;z-index:'+(10+Math.round(o.y*3)+(state.types.length/3-o.g)*400);b.innerHTML=icon(o.type);b.addEventListener('click',()=>pick(o.id));root.append(b)}
 drawStatus();
}
function undo(){if(!history.length||!state.undo)return;const prev=history.pop(),remaining=state.undo-1, hint=state.hint,sh=state.shuffle;state=prev;state.undo=remaining;state.hint=hint;state.shuffle=sh;revision++;busy=false;closeModal();draw();persist();notify('recovered')}
function hint(){if(!state.hint||state.ended)return;const candidates=[...$('items').querySelectorAll('.item:not(.removing)')].filter(el=>wanted(el.dataset.type));if(!candidates.length){notify('noHint');return}
 state.hint--;candidates[0].classList.add('hinted');setTimeout(()=>candidates[0].classList.remove('hinted'),1900);drawStatus();persist()}
function scramble(){if(!state.shuffle||state.ended)return;state.shuffle--;const remaining=state.items.filter(o=>!o.taken),pos=remaining.map(({x,y,rot})=>({x,y,rot}));shuffle(pos,rng(Date.now()));remaining.forEach((o,i)=>Object.assign(o,pos[i]));draw();persist()}
function modal(html){$('modalBody').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function closeModal(){if($('modal').open)$('modal').close()}
function endModal(){if(state.ended==='win'){modal('<div class="big">✧</div><h2>'+tr('win')+'</h2><div class="stars">'+('★'.repeat(stars[level]))+('☆'.repeat(3-stars[level]))+'</div><p>'+tr(level===MAX?'last':'winText')+'</p>'+(level<MAX?'<button class="primary" id="next">'+tr('next')+'</button>':'')+'<button id="again">'+tr('again')+'</button>');if(level<MAX)$('next').onclick=()=>{closeModal();start(level+1)}}
 else{modal('<div class="big">☁</div><h2>'+tr('full')+'</h2><p>'+tr('lost')+'</p><button class="primary" id="again">'+tr('again')+'</button>'+(history.length&&state.undo?'<button id="rescue">'+tr('undo')+'</button>':''));
 if($('rescue'))$('rescue').onclick=undo;}
 $('again').onclick=()=>{closeModal();start(level)};
}
$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';draw();persist()};
$('undo').onclick=undo;$('hint').onclick=hint;$('shuffle').onclick=scramble;
$('reset').onclick=()=>{modal('<h2>'+tr('restartAsk')+'</h2><button id="yes" class="primary">'+tr('restart')+'</button><button id="no">'+tr('cancel')+'</button>');$('yes').onclick=()=>{closeModal();start(level)};$('no').onclick=closeModal};
$('select').onclick=()=>{modal('<h2>'+tr('choose')+'</h2><div class="levels">'+Array.from({length:MAX},(_,i)=>'<button data-level="'+(i+1)+'" '+(i+1>unlocked?'disabled':'')+' class="'+(i+1===level?'current':'')+'">'+(i+1)+'<br><small>'+('★'.repeat(stars[i+1]||0)||'·')+'</small></button>').join('')+'</div><button id="close">'+tr('close')+'</button>');$('modalBody').querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{closeModal();if(+el.dataset.level!==level)start(+el.dataset.level)});$('close').onclick=closeModal};
$('modal').addEventListener('cancel',e=>{if(state.ended)e.preventDefault()});
start(level,true);
})();
