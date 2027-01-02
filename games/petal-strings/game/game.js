(() => {
'use strict';
const $=id=>document.getElementById(id);
const words={
 zh:{home:'合集',title:'花串物语',level:'关卡',levels:'关卡',garlands:'悬挂花串',garlandtip:'轻点或拖拽花朵至同色花串',basket:'备用花篮',feed:'花艺工作台',feedtip:'只能取下每列最上方的花',undo:'撤销',hint:'提示',reset:'重来',help:'轻点花朵后再点目标，也可以直接拖动花朵到对应花串或备用花篮。连成四朵同色花即完成一串；提前留意下一串需要的颜色。',next:'下一串',finished:'完成',wrong:'需要另一种花色',choose:'先选择一朵花',full:'花篮已满，试试撤销',good:'花串完成！',done:'满室花香',won:'所有花串都编好了！',continue:'下一关',again:'再玩一次',close:'关闭',lane:'花列',remaining:'朵剩余',hintNone:'当前路线走不通，试试撤销或重来',basketMove:'把花放进花篮',hookMove:'将选中的花放到闪烁的花串',select:'请选择关卡',all:'花艺大师！',congrats:'已完成全部30关，你的花房开满鲜花。'},
 en:{home:'Games',title:'Petal Strings',level:'LEVEL',levels:'Puzzles',garlands:'Hanging garlands',garlandtip:'Tap or drag to a matching string',basket:'Holding basket',feed:'Flower workbench',feedtip:'Only the top blossom can be picked',undo:'Undo',hint:'Hint',reset:'Restart',help:'Tap a flower and its destination, or drag it straight to the matching string or basket. Four matching flowers finish a string. Watch the next color on each tag.',next:'Next',finished:'Done',wrong:'This string needs a different color',choose:'Pick a flower first',full:'Basket full. Try undoing a move.',good:'Garland complete!',done:'A room in bloom',won:'Every garland is complete!',continue:'Next puzzle',again:'Play again',close:'Close',lane:'STEM',remaining:'left',hintNone:'No route found. Try undo or restart.',basketMove:'Park the selected flower in the basket',hookMove:'Place the flower on the highlighted string',select:'Choose a puzzle',all:'Master florist!',congrats:'All 30 puzzles are in bloom!'}
};
const colors=[
 ['玫瑰','Rose','#d87489','#f8afad','#a94362'],['蓝绣球','Sky','#679ebd','#abd6e1','#386e9b'],['金盏菊','Gold','#dfa744','#ffe0a0','#b6752f'],['紫苑','Lilac','#a389c6','#ded0f2','#76569d'],['薄荷花','Mint','#78ab8c','#c4e6bd','#4f886b'],['珊瑚花','Coral','#e28d60','#ffd1a8','#b75642']
];
const names=[['晨露花房','Dewdrop studio'],['窗边蓝调','Window garden'],['午后阳光','Afternoon light'],['花间小径','Garden path'],['晚霞花园','Sunset blooms'],['春日庆典','Spring festival']];
let uid=0;
function flower(c){
 const [, ,base,light,dark]=colors[c],id='f'+(++uid);let petals='';
 const count=[8,9,11,8,10,7][c];
 for(let k=0;k<count;k++){const angle=k*360/count;petals+=`<ellipse cx="30" cy="16.5" rx="${c===2?5.9:7.5}" ry="13" transform="rotate(${angle} 30 30)" fill="url(#${id}g)" stroke="${dark}" stroke-width=".35"/>`;}
 for(let k=0;k<6;k++){petals+=`<ellipse cx="30" cy="23" rx="5.3" ry="9.2" transform="rotate(${k*60+20} 30 30)" fill="${light}" opacity=".78" stroke="${base}" stroke-width=".5"/>`;}
 return `<svg class="flower" viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset=".7" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M30 43Q12 46 7 55Q23 59 30 47Q43 57 54 47Q45 40 30 43" fill="#638d65" stroke="#537953" stroke-width=".5"/>${petals}<circle cx="30" cy="30" r="6.4" fill="${dark}"/><circle cx="30" cy="30" r="4.2" fill="#f4d98d"/><circle cx="28.6" cy="28.6" r="1.5" fill="#fff4c8"/></svg>`;
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function levelData(level){
 const rand=rng(13787+level*9361),n=level<=5?2:3,lanesN=level<=3?2:level<=15?3:4,palette=Math.min(6,3+Math.floor((level-1)/6)),rounds=2+Math.floor((level-1)/10),cap=level<=4?4:level<=18?3:2;
 const orders=Array.from({length:n},(_,h)=>Array.from({length:rounds},(_,r)=>(h+r*(n+1)+Math.floor(rand()*palette))%palette));
 // Guarantee differing starting colors and an actual color change on each hook.
 for(let h=0;h<n;h++){orders[h][0]=(h+(level%palette))%palette;for(let r=1;r<rounds;r++)if(orders[h][r]===orders[h][r-1])orders[h][r]=(orders[h][r]+1)%palette;}
 const lanes=Array.from({length:lanesN},()=>[]),solution=[],counts=Array(n).fill(0),total=n*rounds*4;
 while(solution.length<total){
   const available=counts.map((v,h)=>v<rounds*4?h:-1).filter(h=>h>=0);
   const h=available[Math.floor(rand()*available.length)],c=orders[h][Math.floor(counts[h]/4)];
   const lane=Math.floor(rand()*lanesN);
   lanes[lane].push(c);solution.push({lane,hook:h});counts[h]++;
 }
 return {orders,lanes,solution,cap,total};
}
const key='petal-strings-v1';
function read(){try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}}
let saved=read(),lang=saved.lang==='en'||saved.lang==='zh'?saved.lang:/^zh/i.test(navigator.language||'')?'zh':'en',level=Math.min(30,Math.max(1,Number(saved.level)||1)),unlocked=Math.min(30,Math.max(level,Number(saved.unlocked)||1)),data=levelData(level),state=make(),history=[],selected=null,hinted=null,newSlot=null,timer,won=false;
function make(){return {pos:data.lanes.map(()=>0),counts:data.orders.map(()=>0),basket:[]};}
function valid(s){return s&&Array.isArray(s.pos)&&Array.isArray(s.counts)&&Array.isArray(s.basket)&&s.pos.length===data.lanes.length&&s.counts.length===data.orders.length&&s.pos.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=data.lanes[i].length)&&s.counts.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=data.orders[i].length*4)&&s.basket.length<=data.cap&&s.basket.every(v=>Number.isInteger(v)&&v>=0&&v<colors.length)&&s.pos.reduce((a,b)=>a+b,0)===s.counts.reduce((a,b)=>a+b,0)+s.basket.length;}
if(valid(saved.state)){state=saved.state;history=Array.isArray(saved.history)?saved.history.filter(valid).slice(-80):[];}
function save(){try{localStorage.setItem(key,JSON.stringify({level,unlocked,lang,state,history}));}catch{}}
function t(v){return words[lang][v]||v;}
function name(c){return colors[c][lang==='zh'?0:1];}
function active(s,h){return data.orders[h][Math.floor(s.counts[h]/4)];}
function sourceColor(s,src){if(!src)return undefined;return src.type==='lane'?data.lanes[src.index][s.pos[src.index]]:s.basket[src.index];}
function toast(msg,el){const node=$('toast');node.textContent=t(msg);node.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>node.classList.remove('show'),1350);if(el){el.classList.add('wrong');setTimeout(()=>el.classList.remove('wrong'),350);}}
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));$('lang').textContent=lang==='zh'?'EN':'中文';
 const sum=state.counts.reduce((a,b)=>a+b,0),sc=sourceColor(state,selected);
 $('level').textContent=String(level).padStart(2,'0');$('theme').textContent=names[Math.floor((level-1)/5)][lang==='zh'?0:1];$('progress').style.width=(sum/data.total*100)+'%';$('count').textContent=sum+' / '+data.total+' '+(lang==='zh'?'花朵':'blossoms');
 $('hooks').style.setProperty('--n',data.orders.length);
 $('hooks').innerHTML=data.orders.map((order,h)=>{
 const count=state.counts[h],idx=Math.floor(count/4),finished=idx>=order.length,c=finished?order.at(-1):order[idx],num=finished?4:count%4,next=order[idx+1],isNew=newSlot&&newSlot.h===h;
 return `<button class="hook ${finished?'complete':''} ${sc!==undefined&&sc===c&&!finished?'target':''} ${hinted?.dest===h?'hint':''}" data-hook="${h}" style="--petal:${colors[c][2]}" aria-label="${name(c)} ${num}/4"><div class="slots">${[0,1,2,3].map(i=>`<span class="slot ${i<num?'':'empty'} ${isNew&&i===num-1?'new':''}">${i<num?flower(c):''}</span>`).join('')}</div><span class="tag"><strong><i class="swatch"></i>${finished?'✓ ':''}${name(c)}</strong><small>${finished?t('finished'):next!==undefined?t('next')+': '+name(next):num+'/4 · '+(idx+1)+'/'+order.length}</small></span></button>`;
 }).join('');
 $('basketcount').textContent=state.basket.length+' / '+data.cap;
 $('basket').innerHTML=Array.from({length:data.cap},(_,i)=>`<button data-basket="${i}" class="${i>=state.basket.length?'empty':''} ${selected?.type==='basket'&&selected.index===i?'selected':''} ${hinted?.dest==='basket'&&i===state.basket.length?'hint':''}" aria-label="${i<state.basket.length?name(state.basket[i]):t('basket')}">${i<state.basket.length?flower(state.basket[i]):'+'}</button>`).join('');
 $('lanes').style.setProperty('--n',data.lanes.length);$('lanes').innerHTML=data.lanes.map((lane,i)=>{
 const q=lane.slice(state.pos[i]),picked=selected?.type==='lane'&&selected.index===i;
 return `<div class="lane"><h3>${t('lane')} ${i+1}</h3><button data-lane="${i}" class="${picked?'selected':''}" ${q.length?'':'disabled'} aria-label="${q.length?name(q[0]):t('finished')}">${q.length?flower(q[0]):'✓'}</button>${q.slice(1,3).map(c=>`<span class="preview">${flower(c)}</span>`).join('')}<span class="more">${q.length} ${t('remaining')}</span></div>`;
 }).join('');
 $('undo').disabled=!history.length;refreshSelection();newSlot=null;save();
}
function transition(s,src,dest){
 const c=sourceColor(s,src);
 if(c===undefined)return null;
 if(dest==='basket'){if(src.type!=='lane'||s.basket.length>=data.cap)return null;}
 else if(active(s,dest)!==c)return null;
 const next={pos:s.pos.slice(),counts:s.counts.slice(),basket:s.basket.slice()};
 if(src.type==='lane')next.pos[src.index]++;else next.basket.splice(src.index,1);
 if(dest==='basket')next.basket.push(c);else next.counts[dest]++;
 return next;
}
function refreshSelection(src=selected){
 const c=sourceColor(state,src);
 document.querySelectorAll('[data-lane],[data-basket]').forEach(b=>{
   const type=b.hasAttribute('data-lane')?'lane':'basket',i=Number(b.dataset[type]);
   const on=src?.type===type&&src.index===i;
   b.classList.toggle('selected',on);
   if(!b.classList.contains('empty'))b.setAttribute('aria-pressed',String(on));
 });
 document.querySelectorAll('[data-hook]').forEach(b=>b.classList.toggle('target',c!==undefined&&active(state,Number(b.dataset.hook))===c));
 $('basket').classList.toggle('target',src?.type==='lane'&&state.basket.length<data.cap);
}
function pick(type,index){
 if(won)return;const src={type,index};if(sourceColor(state,src)===undefined)return;
 selected=(selected?.type===type&&selected.index===index)?null:src;
 hinted=null;document.querySelectorAll('.hint').forEach(b=>b.classList.remove('hint'));
 refreshSelection();
}
function fly(c,origin,target){
 if(!origin||!target||!target.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const box=target.getBoundingClientRect(),size=Math.min(48,box.width,box.height)||38;
 const node=document.createElement('div');node.className='flight';node.innerHTML=flower(c);
 Object.assign(node.style,{width:size+'px',height:size+'px',left:(origin.x-size/2)+'px',top:(origin.y-size/2)+'px'});
 document.body.append(node);
 const a=node.animate([{transform:'translate(0,0) scale(1.12)'},{transform:`translate(${box.left+box.width/2-origin.x}px,${box.top+box.height/2-origin.y}px) scale(.85)`}],{duration:185,easing:'cubic-bezier(.2,.8,.25,1)'});
 a.onfinish=()=>node.remove();a.oncancel=()=>node.remove();
}
function sourcePoint(src){
 const b=document.querySelector(`[data-${src.type}="${src.index}"]`);if(!b)return null;
 const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};
}
function move(dest,el,origin){
 if(won)return;
 if(!selected){toast('choose');return;}
 const next=transition(state,selected,dest);
 if(!next){toast(dest==='basket'?'full':'wrong',el);return;}
 const c=sourceColor(state,selected),from=origin||sourcePoint(selected);
 const completed=dest!=='basket'&&next.counts[dest]%4===0;
 history.push(state);state=next;selected=null;hinted=null;
 if(dest!=='basket'){newSlot={h:dest};if(completed)toast('good');}
 render();
 const hook=dest==='basket'?null:document.querySelector(`[data-hook="${dest}"]`);
 const target=dest==='basket'?document.querySelector(`[data-basket="${state.basket.length-1}"]`):hook?.querySelectorAll('.slot')[(state.counts[dest]-1)%4];
 fly(c,from,target);
 if(completed&&hook)hook.classList.add('celebrate');
 if(state.counts.reduce((a,b)=>a+b,0)===data.total){won=true;unlocked=Math.max(unlocked,Math.min(30,level+1));save();setTimeout(victory,220);}
}
function start(l){level=l;data=levelData(l);state=make();history=[];won=false;selected=hinted=newSlot=null;if($('dialog').open)$('dialog').close();render();}
function victory(){if(!won)return;$('modal').innerHTML=`<div style="font-size:45px;color:#7a9675">❀</div><h2>${t(level===30?'all':'done')}</h2><p>${t(level===30?'congrats':'won')}</p><div class="modalbuttons"><button id="replay" class="secondary">${t('again')}</button>${level<30?`<button id="advance" class="primary">${t('continue')} →</button>`:''}</div>`;$('replay').onclick=()=>start(level);if($('advance'))$('advance').onclick=()=>start(level+1);if(!$('dialog').open)$('dialog').showModal();}
function levelMenu(){ $('modal').innerHTML=`<h2>${t('select')}</h2><div class="levelsgrid">${Array.from({length:30},(_,i)=>`<button data-level="${i+1}" ${i+1>unlocked?'disabled':''} class="${level===i+1?'current':''}">${i+1}</button>`).join('')}</div><button class="secondary" id="closeMenu">${t('close')}</button>`;$('modal').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>start(Number(b.dataset.level)));$('closeMenu').onclick=()=>$('dialog').close();$('dialog').showModal();}
function solve(initial){
 const seen=new Set();let nodes=0;const total=data.total;
 function dfs(s){if(s.counts.reduce((a,b)=>a+b,0)===total)return [];if(++nodes>45000)return null;const k=s.pos.join('.')+'|'+s.counts.join('.')+'|'+s.basket.join('.');if(seen.has(k))return null;seen.add(k);
 const sources=[...s.basket.map((_,i)=>({type:'basket',index:i})),...s.pos.map((_,i)=>({type:'lane',index:i}))],moves=[];
 for(const src of sources){const c=sourceColor(s,src);if(c===undefined)continue;for(let h=0;h<s.counts.length;h++)if(active(s,h)===c)moves.push({src,dest:h});}
 if(s.basket.length<data.cap)for(const src of sources)if(src.type==='lane'&&sourceColor(s,src)!==undefined)moves.push({src,dest:'basket'});
 for(const m of moves){const next=transition(s,m.src,m.dest),path=next&&dfs(next);if(path)return [m,...path];}return null;
 }return dfs(initial);
}
// Native taps remain click-driven; crossing a small movement threshold starts a direct drag.
let drag=null,suppressClick=false;
function dragTarget(x,y){
 const b=document.elementFromPoint(x,y);
 const hook=b?.closest('[data-hook]');if(hook)return {dest:Number(hook.dataset.hook),el:hook};
 const basket=b?.closest('#basket');if(basket)return {dest:'basket',el:basket};
 return null;
}
function clearDrag(){
 if(!drag)return;
 drag.ghost?.remove();
 drag.button.classList.remove('drag-source');
 document.querySelectorAll('.drop-hover,.drop-invalid').forEach(b=>b.classList.remove('drop-hover','drop-invalid'));
 const {button,id}=drag;drag=null;
 if(button.hasPointerCapture?.(id))button.releasePointerCapture(id);
 refreshSelection();
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||won||drag)return;
 suppressClick=false;
 const b=e.target.closest('[data-lane],[data-basket]');
 if(!b||b.disabled)return;
 const type=b.hasAttribute('data-lane')?'lane':'basket',src={type,index:Number(b.dataset[type])};
 if(sourceColor(state,src)===undefined)return;
 drag={id:e.pointerId,button:b,src,x:e.clientX,y:e.clientY,ghost:null};
});
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.ghost){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
   drag.button.setPointerCapture(e.pointerId);
   const ghost=document.createElement('div');ghost.className='drag-flower';ghost.innerHTML=flower(sourceColor(state,drag.src));document.body.append(ghost);
   drag.ghost=ghost;drag.button.classList.add('drag-source');refreshSelection(drag.src);
 }
 e.preventDefault();
 drag.ghost.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-82%)`;
 document.querySelectorAll('.drop-hover,.drop-invalid').forEach(b=>b.classList.remove('drop-hover','drop-invalid'));
 const target=dragTarget(e.clientX,e.clientY);
 if(target)target.el.classList.add(transition(state,drag.src,target.dest)?'drop-hover':'drop-invalid');
},{passive:false});
document.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {src,ghost}=drag,target=ghost&&dragTarget(e.clientX,e.clientY);
 clearDrag();
 if(!ghost)return;
 suppressClick=true;
 if(target){
   selected=src;hinted=null;refreshSelection();
   move(target.dest,target.el,{x:e.clientX,y:e.clientY-14});
 }
});
document.addEventListener('pointercancel',clearDrag);
document.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId&&drag.ghost)clearDrag();});
document.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('blur',clearDrag);
$('hooks').addEventListener('click',e=>{const b=e.target.closest('[data-hook]');if(b)move(Number(b.dataset.hook),b);});
$('basket').addEventListener('click',e=>{const b=e.target.closest('[data-basket]');if(!b)return;const i=Number(b.dataset.basket);if(i<state.basket.length)pick('basket',i);else move('basket',b);});
$('lanes').addEventListener('click',e=>{const b=e.target.closest('[data-lane]');if(b)pick('lane',Number(b.dataset.lane));});
$('undo').onclick=()=>{if(history.length){state=history.pop();won=false;selected=hinted=null;render();}};
$('hint').onclick=()=>{const path=solve(state);if(!path?.length){toast('hintNone');return;}selected=path[0].src;hinted=path[0];render();toast(hinted.dest==='basket'?'basketMove':'hookMove');};
$('levels').onclick=levelMenu;$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';render();};$('reset').onclick=()=>start(level);
$('dialog').addEventListener('cancel',e=>{if(won)e.preventDefault();});
render();if(state.counts.reduce((a,b)=>a+b,0)===data.total){won=true;unlocked=Math.max(unlocked,Math.min(30,level+1));save();victory();}
if(typeof window!=='undefined'&&new URLSearchParams(location.search).has('test'))window.__petal={levelData,solve,transition,get state(){return state;},get level(){return level;}};
})();
