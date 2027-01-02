(()=>{'use strict';
const $=id=>document.getElementById(id),P=Prism,MAX=40,KEY='candy-stretch-v1';
const palette=[['#f06e92','#ff9ab4','#bc3a64','#ffbacb'],['#45c5ca','#85e9e3','#21868e','#b6fff5'],['#8ebd54','#c7ea81','#527d29','#e1ffb0'],['#967ce6','#c2adff','#5f45a9','#e9d5ff'],['#f4af51','#ffdb81','#bf782c','#fff2b8'],['#5a93ed','#95c4ff','#3564b9','#c7e9ff']];
const strings={zh:{title:'星糖方阵',home:'‹ 游戏合集',level:'关卡',remaining:'剩余方块',levels:'选关',undo:'撤销',hint:'提示',restart:'重来',haptics:'振动',instruction:'按住彩块拖出矩形，让面积恰好等于数字。也可点彩块再点终点。',ready:'把数字变成面积 ✦',selected:'点选终点，或拖动彩块',exact:'完美！松手消除',blocked:'被挡住了，换个方向',short:'还差',long:'超出',cleared:'漂亮！星糖消散 ✨',again:'再玩一次',next:'下一关',win:'星光闪耀！',winText:'你让所有星糖化成了闪亮的碎片。',last:'40 关全部完成！',choose:'选择关卡',close:'返回',restartAsk:'重新开始这关？',cancel:'取消',hapticOn:'振动已开启',hapticOff:'振动已关闭',hinted:'试试这个方向',undone:'已撤销',noUndo:'没有动作可撤销',keyboard:'选中后按方向键，回车消除',chooseEnd:'松手确认',cells:'格',stars:'星',tile:'数字方块'},en:{title:'Candy Stretch',home:'‹ Games',level:'LEVEL',remaining:'Candies left',levels:'Levels',undo:'Undo',hint:'Hint',restart:'Restart',haptics:'Haptics',instruction:'Drag a candy into a rectangle whose area equals its number. Or tap a candy, then the opposite corner.',ready:'Turn numbers into area ✦',selected:'Tap the far corner or drag a candy',exact:'Perfect! Release to clear',blocked:'Blocked! Try another direction',short:'Need',long:'Too many',cleared:'Sweet! Candy dissolved ✨',again:'Play again',next:'Next level',win:'Stellar work!',winText:'Every candy has dissolved into stardust.',last:'All 40 levels completed!',choose:'Choose level',close:'Back',restartAsk:'Restart this level?',cancel:'Cancel',hapticOn:'Haptics on',hapticOff:'Haptics off',hinted:'Try this direction',undone:'Move undone',noUndo:'No move to undo',keyboard:'Arrow keys to extend, Enter to clear',chooseEnd:'Release to confirm',cells:'cells',stars:'stars',tile:'Number tile'}};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
let lang=saved.lang==='en'||saved.lang==='zh'?saved.lang:/^zh/i.test(navigator.language||'')?'zh':'en',unlocked=Math.max(1,Math.min(MAX,+saved.unlocked||1)),level=Math.max(1,Math.min(unlocked,+saved.level||1)),records=saved.records||{},haptics=saved.haptics!==false,puzzle,tiles,history=[],selected=null,end=null,pointer=null,completed=false,undoUsed=false,hintUsed=false,feedbackTimer,wonTimer,visualHint=null,hintTimer;
const tr=k=>strings[lang][k];
const color=(el,i)=>{['color','light','dark','edge'].forEach((k,j)=>el.style.setProperty('--'+k,palette[i][j]))};
function persist(){try{localStorage.setItem(KEY,JSON.stringify({lang,unlocked,level,records,haptics,tiles,history,completed,undoUsed,hintUsed}))}catch{}}
function vibrate(n){if(haptics&&navigator.vibrate)navigator.vibrate(n)}
function feedback(text,type=''){clearTimeout(feedbackTimer);$('feedback').className='feedback '+type;$('feedback').textContent=text;}
function message(k,type=''){feedback(tr(k),type);feedbackTimer=setTimeout(()=>feedback(tr('ready')),1600)}
function pos(el,x,y){el.style.gridColumn=x+1;el.style.gridRow=y+1}
function resize(){
 const play=$('board').parentElement,box=play.getBoundingClientRect(),shell=$('board').closest('.shell'),land=matchMedia('(min-width:650px) and (max-height:550px) and (orientation:landscape)').matches;
 const controls=Array.from(shell.children).filter(e=>e!==play).reduce((n,e)=>n+e.getBoundingClientRect().height,0);
 const style=getComputedStyle(shell),g=parseFloat(style.gap)||0;
 const height=land?box.height-16:Math.max(170,innerHeight-controls-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-g*5-24);
 const width=play.clientWidth-parseFloat(getComputedStyle(play).paddingLeft)-parseFloat(getComputedStyle(play).paddingRight);
 const unit=Math.max(18,Math.min(58,Math.floor(width/puzzle.cols),Math.floor(height/puzzle.rows)));
 $('board').style.setProperty('--unit',unit+'px');if(selected!==null&&end)showPreview(selected,end);if(visualHint)showHint(visualHint);
}
function layout(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=tr('title')+' · Candy Stretch';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t));$('lang').textContent=lang==='zh'?'EN':'中文';$('haptic').setAttribute('aria-pressed',String(haptics));$('hapticIcon').textContent=haptics?'◉':'○';$('board').style.setProperty('--cols',puzzle.cols);$('board').style.setProperty('--rows',puzzle.rows);$('grid').innerHTML='';for(const c of puzzle.mask){const [x,y]=c.split(',').map(Number),el=document.createElement('div');el.className='slot';pos(el,x,y);$('grid').append(el)}renderTiles();status();resize();requestAnimationFrame(resize);}
function renderTiles(){
 $('shapes').innerHTML='';for(const t of tiles){const el=document.createElement('button');el.className='tile';el.dataset.id=t.id;el.dataset.x=t.x;el.dataset.y=t.y;el.textContent=t.n;el.setAttribute('aria-label',tr('tile')+' '+t.n);pos(el,t.x,t.y);color(el,t.color);el.addEventListener('keydown',e=>keyTile(e,t.id));el.addEventListener('click',e=>{if(e.detail===0&&e.pointerType!=='touch'){choose(t.id);feedback(tr('keyboard'));}});$('shapes').append(el)}
}
function status(){$('level').textContent=String(level).padStart(2,'0');$('left').textContent=tiles.length+' / '+puzzle.tiles.length;$('bar').style.width=(100*(1-tiles.length/puzzle.tiles.length))+'%';$('undo').disabled=!history.length||completed;$('hint').disabled=completed;}
function start(n,restore=false){
 clearTimeout(wonTimer);clearHint();clearChoice();$('particles').replaceChildren();level=n;puzzle=P.create(n);
 const valid=restore&&Array.isArray(saved.tiles)&&saved.tiles.every(t=>puzzle.tiles.some(o=>o.id===t.id&&o.n===t.n&&o.x===t.x&&o.y===t.y))&&saved.tiles.length>0;
 tiles=valid?saved.tiles.slice():puzzle.tiles.slice();history=valid&&Array.isArray(saved.history)?saved.history:[];undoUsed=valid&&saved.undoUsed;hintUsed=valid&&saved.hintUsed;completed=false;layout();feedback(tr('ready'));persist();
}
function getTile(id){return tiles.find(t=>t.id===id)}
function tileEl(id){return $('shapes').querySelector('[data-id="'+id+'"]')}
function clearHint(){clearTimeout(hintTimer);visualHint=null;const e=$('shapes').querySelector('.hinted');if(e)e.classList.remove('hinted');if(!$('stretch').hidden&&$('stretch').classList.contains('hint'))$('stretch').hidden=true;}
function clearChoice(){selected=null;end=null;pointer=null;const e=$('shapes').querySelector('.selected,.active');if(e)e.classList.remove('selected','active');$('stretch').hidden=true;document.querySelectorAll('.slot.hot').forEach(e=>e.classList.remove('hot'));}
function choose(id){if(completed||!getTile(id))return;clearHint();clearChoice();selected=id;const t=getTile(id);end={x:t.x,y:t.y};tileEl(id)?.classList.add('selected');feedback(tr('selected'));}
function geometry(r){const board=$('board').getBoundingClientRect(),w=board.width/puzzle.cols,h=board.height/puzzle.rows,el=$('stretch');Object.assign(el.style,{left:(r.x*w+2)+'px',top:(r.y*h+2)+'px',width:(r.w*w-4)+'px',height:(r.h*h-4)+'px'})}
function showPreview(id,to){
 const t=getTile(id);if(!t)return null;const r=P.preview(puzzle,tiles,t,to),el=$('stretch');
 geometry(r);color(el,t.color);el.className='stretch '+(r.exact?'valid':!r.clear||r.left<0?'invalid':'');el.hidden=r.area===1;
 $('stretchCount').textContent=Math.max(0,r.left);$('stretchDimensions').textContent=r.w+' × '+r.h+' = '+r.area;
 feedback(r.exact?tr('exact'):!r.clear?tr('blocked'):r.left<0?tr('long')+' '+(-r.left)+' '+tr('cells'):tr('short')+' '+r.left+' '+tr('cells'),r.exact?'good':!r.clear||r.left<0?'bad':'');
 return r;
}
function point(x,y){
 const rect=$('board').getBoundingClientRect(),w=rect.width/puzzle.cols,h=rect.height/puzzle.rows;
 return {x:Math.max(0,Math.min(puzzle.cols-1,Math.floor((x-rect.left)/w))),y:Math.max(0,Math.min(puzzle.rows-1,Math.floor((y-rect.top)/h)))};
}
function hitTile(p){return tiles.find(t=>t.x===p.x&&t.y===p.y)}
function snapped(t,p,x,y){const b=$('board').getBoundingClientRect(),w=b.width/puzzle.cols,h=b.height/puzzle.rows;let best=p,dist=Infinity;
 // Stay exact-first; only snap near tile boundaries, never across blockers.
 if(P.preview(puzzle,tiles,t,p).exact)return p;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
 const q={x:p.x+dx,y:p.y+dy};if(q.x<0||q.x>=puzzle.cols||q.y<0||q.y>=puzzle.rows)continue;
 if(!P.preview(puzzle,tiles,t,q).exact)continue;
 const rx=b.left+q.x*w,ry=b.top+q.y*h,delta=Math.hypot(Math.max(rx-x,x-rx-w,0),Math.max(ry-y,y-ry-h,0));
 if(delta<=Math.min(9,w*.18)&&delta<dist){dist=delta;best=q;}
 }return best;
}
function burst(t,r){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=$('board').getBoundingClientRect(),w=b.width/puzzle.cols,h=b.height/puzzle.rows,layer=$('particles');
 for(let i=0;i<Math.min(25,r.area*4+5);i++){const el=document.createElement('i');el.className='spark';color(el,t.color);const x=(r.x+Math.random()*r.w)*w,y=(r.y+Math.random()*r.h)*h;el.style.left=x+'px';el.style.top=y+'px';layer.append(el);
 const angle=Math.random()*Math.PI*2,d=22+Math.random()*65;const a=el.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(angle)*d+'px),calc(-50% + '+(Math.sin(angle)*d+18)+'px)) rotate('+Math.random()*360+'deg) scale(.2)',opacity:0}],{duration:310+Math.random()*160,easing:'cubic-bezier(.15,.7,.45,1)'});a.finished.then(()=>el.remove(),()=>el.remove());}
}
function commit(id,to){const t=getTile(id);if(!t||completed)return false;const p=P.preview(puzzle,tiles,t,to);if(!p.exact){vibrate(18);const el=tileEl(id);clearChoice();if(el&&el.animate)el.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:120});feedback(!p.clear?tr('blocked'):p.left<0?tr('long')+' '+(-p.left)+' '+tr('cells'):tr('short')+' '+p.left+' '+tr('cells'),'bad');return false;}
 history.push(t);tiles=tiles.filter(o=>o.id!==id);clearChoice();tileEl(id)?.remove();burst(t,p);vibrate(9);status();message('cleared','good');
 if(!tiles.length){completed=true;const stars=undoUsed?1:hintUsed?2:3;records[level]=Math.max(records[level]||0,stars);unlocked=Math.min(MAX,Math.max(unlocked,level+1));status();persist();wonTimer=setTimeout(win,matchMedia('(prefers-reduced-motion: reduce)').matches?0:280);}else persist();return true;
}
$('board').addEventListener('pointerdown',e=>{
 if(completed||!e.isPrimary||e.button!==0||pointer)return;
 const p=point(e.clientX,e.clientY),t=hitTile(p);
 if(t){choose(t.id);pointer={id:e.pointerId,tile:t.id,x:e.clientX,y:e.clientY,moved:false,tapEnd:false};tileEl(t.id)?.classList.add('active');}
 else if(selected!==null){pointer={id:e.pointerId,tile:selected,x:e.clientX,y:e.clientY,moved:false,tapEnd:true};end=p;showPreview(selected,end);}
 else return;
 e.preventDefault();$('board').setPointerCapture(e.pointerId);
});
$('board').addEventListener('pointermove',e=>{
 if(!pointer||e.pointerId!==pointer.id)return;const t=getTile(pointer.tile);if(!t)return;
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5)pointer.moved=true;
 if(pointer.moved||pointer.tapEnd){const p=snapped(t,point(e.clientX,e.clientY),e.clientX,e.clientY);if(!end||end.x!==p.x||end.y!==p.y){end=p;showPreview(t.id,end);}}
});
$('board').addEventListener('pointerup',e=>{
 if(!pointer||e.pointerId!==pointer.id)return;
 const p=pointer,t=getTile(p.tile);pointer=null;if(!t)return;
 tileEl(t.id)?.classList.remove('active');
 if(p.moved||p.tapEnd||Math.hypot(e.clientX-p.x,e.clientY-p.y)>5){const b=$('board').getBoundingClientRect();if(e.clientX<b.left-18||e.clientX>b.right+18||e.clientY<b.top-18||e.clientY>b.bottom+18){clearChoice();feedback(tr('ready'));return;}
 const q=snapped(t,point(e.clientX,e.clientY),e.clientX,e.clientY);if(q.x===t.x&&q.y===t.y){clearChoice();feedback(tr('ready'));return;}commit(t.id,q);}
});
function cancelGesture(e){if(pointer&&pointer.id===e.pointerId){clearChoice();feedback(tr('ready'));}}
$('board').addEventListener('pointercancel',cancelGesture);$('board').addEventListener('lostpointercapture',cancelGesture);
$('board').addEventListener('contextmenu',e=>e.preventDefault());
function keyTile(e,id){
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(e.key==='Escape'){clearChoice();feedback(tr('ready'));return;}
 if(dir){e.preventDefault();if(selected!==id)choose(id);end={x:Math.max(0,Math.min(puzzle.cols-1,end.x+dir[0])),y:Math.max(0,Math.min(puzzle.rows-1,end.y+dir[1]))};showPreview(id,end);}
 else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(selected===id&&end&&(end.x!==getTile(id).x||end.y!==getTile(id).y)){commit(id,end);$('shapes').querySelector('button')?.focus()}else choose(id);}
}
function showHint(h){const t=getTile(h.id);if(!t)return;const r=P.preview(puzzle,tiles,t,h);geometry(r);const el=$('stretch');el.className='stretch hint';el.hidden=false;color(el,t.color);$('stretchCount').textContent='✦';$('stretchDimensions').textContent=r.w+' × '+r.h;tileEl(t.id)?.classList.add('hinted');}
function hint(){if(completed)return;clearChoice();clearHint();const h=P.hint(puzzle,tiles);if(!h)return;hintUsed=true;visualHint=h;showHint(h);message('hinted');hintTimer=setTimeout(clearHint,2300);persist();}
function undo(){if(!history.length||completed)return;clearHint();clearChoice();tiles.push(history.pop());undoUsed=true;renderTiles();status();message('undone');persist();}
function modal(content){$('modalBody').innerHTML=content;if(!$('modal').open)$('modal').showModal()}
function close(){if($('modal').open)$('modal').close()}
function win(){modal('<div class="stars">'+('★'.repeat(records[level]||3))+('☆'.repeat(3-(records[level]||3)))+'</div><h2>'+tr('win')+'</h2><p>'+tr(level===MAX?'last':'winText')+'</p>'+(level<MAX?'<button id="next" class="control primary">'+tr('next')+'</button>':'')+'<button id="again" class="control">'+tr('again')+'</button>');if($('next'))$('next').onclick=()=>{close();start(level+1)};$('again').onclick=()=>{close();start(level)};}
$('lang').onclick=()=>{clearHint();clearChoice();lang=lang==='zh'?'en':'zh';layout();feedback(tr('ready'));persist()};
$('undo').onclick=undo;$('hint').onclick=hint;$('haptic').onclick=()=>{haptics=!haptics;$('haptic').setAttribute('aria-pressed',String(haptics));$('hapticIcon').textContent=haptics?'◉':'○';message(haptics?'hapticOn':'hapticOff');vibrate(10);persist()};
$('restart').onclick=()=>{clearChoice();clearHint();modal('<h2>'+tr('restartAsk')+'</h2><button id="yes" class="control primary">'+tr('restart')+'</button><button id="no" class="control">'+tr('cancel')+'</button>');$('yes').onclick=()=>{close();start(level)};$('no').onclick=close};
$('levels').onclick=()=>{clearChoice();clearHint();modal('<h2>'+tr('choose')+'</h2><div class="levelgrid">'+Array.from({length:MAX},(_,i)=>'<button class="control" data-level="'+(i+1)+'" '+(i+1>unlocked?'disabled':'')+'>'+String(i+1).padStart(2,'0')+'<br><small>'+('★'.repeat(records[i+1]||0)||'·')+'</small></button>').join('')+'</div><button id="close" class="control">'+tr('close')+'</button>');$('modalBody').querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{close();start(+el.dataset.level)});$('close').onclick=close};
$('modal').addEventListener('cancel',e=>{if(completed)e.preventDefault()});window.addEventListener('resize',resize);start(level,true);
})();
