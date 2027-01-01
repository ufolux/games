'use strict';
const patterns=[
['The Umbrella','雨伞',[ [64,184],[64,184],[190,62],[316,184],[190,184],[190,314],[106,258],[190,258] ],[4,1,2,3,4,7,6,5,7],{'1-2':'M64 184 Q64 62 190 62','2-3':'M190 62 Q316 62 316 184'}],
['Paper Lantern','纸灯笼',[[190,42],[114,107],[68,185],[114,271],[190,332],[266,271],[312,185],[266,107],[190,185]],[6,8,0,1,2,3,4,5,6,7,0],{}],
['Little Kite','纸鸢',[[190,37],[78,157],[190,246],[302,157],[190,157],[146,295],[214,332],[177,353]],[0,1,2,3,0,4,2,5,6,7],{}],
['The Sailboat','帆船',[[55,255],[106,314],[274,314],[325,255],[190,255],[190,58],[66,216],[294,216],[190,216]],[4,0,1,2,3,4,8,6,5,8,7,5],{}],
['Mountain Pass','山谷',[[39,289],[109,158],[190,289],[271,158],[341,289],[190,65],[190,158]],[5,1,0,2,1,6,5,3,4,2,3,6],{}],
['The Butterfly','蝴蝶',[[190,190],[82,63],[45,166],[92,260],[154,310],[298,63],[335,166],[288,260],[226,310],[190,83],[190,312]],[9,0,1,2,0,3,4,0,5,6,0,7,8,0,10],{}],
['Compass Rose','罗盘',[[190,31],[349,190],[190,349],[31,190],[190,190],[132,132],[248,132],[248,248],[132,248]],[4,0,5,3,8,2,7,1,6,0,1,2,3,0],{}],
['Window Garden','花窗',[[75,75],[190,75],[305,75],[75,190],[190,190],[305,190],[75,305],[190,305],[305,305]],[4,1,0,3,6,7,8,5,2,1,5,4,3,7,4],{}],
['Little Crown','王冠',[[57,112],[110,190],[190,60],[270,190],[323,112],[299,285],[81,285],[190,285],[190,190]],[8,2,1,0,6,7,5,4,3,2,0],{}],
['Twin Diamonds','双钻',[[45,190],[116,101],[190,190],[116,279],[264,101],[335,190],[264,279],[190,44],[190,336]],[7,1,0,3,2,1,4,5,6,2,4,7,2,8,3,6,8],{}],
['Taking Root','枝桠',[[190,325],[190,225],[190,135],[190,52],[92,83],[52,170],[92,250],[288,83],[328,170],[288,250]],[0,1,6,5,2,4,3,2,1,9,8,2,7,3],{}],
['The Golden Seal','金印',[[190,36],[290,70],[344,157],[316,264],[240,331],[140,331],[64,264],[36,157],[90,70],[190,190]],[9,0,1,2,9,3,4,5,9,6,7,8,0,4,8,2,6,1,5,3],{}]
];
// Each ordered sequence above is a certificate of a connected Euler trail.
const edgeKey=(a,b)=>[Math.min(a,b),Math.max(a,b)].join('-');
const levels=patterns.map(([en,zh,points,solution,curves])=>{
 const edges=solution.slice(1).map((b,i)=>[solution[i],b]);
 const keys=edges.map(([a,b])=>edgeKey(a,b));
 if(new Set(keys).size!==keys.length)throw Error('Duplicate edge in '+en);
 return {en,zh,points,solution,curves,edges,keys};
});
const copy={
 en:{title:'Golden Stroke',eyebrow:'THE WOODCRAFT COLLECTION',intro:'One continuous line. Every groove, exactly once.',levels:'Levels',engraving:'ENGRAVING NO.',undo:'Undo',restart:'Restart',hint:'Hint',foot:'Tap a dot or drag through connected dots.',choose:'Choose a pattern',complete:'CRAFT COMPLETE',nice:'Beautiful work!',continue:'Next pattern →',replay:'Trace again',start:'Choose any dot to begin your stroke.',trace:'Follow an untraced groove to the next dot.',bad:'That groove cannot be used. Try another dot.',stuck:'✕  No unused groove left. Undo or restart.',hinted:'Follow the highlighted dot.',nohint:'This route cannot finish. Undo a step.',win:'Every groove traced exactly once!',done:'completed',again:'All patterns →'},
 zh:{title:'一笔成金',eyebrow:'木刻工坊 · 一笔画',intro:'一笔连线，每条刻痕只走一次。',levels:'关卡',engraving:'木刻编号',undo:'撤销',restart:'重来',hint:'提示',foot:'点击圆点，或沿刻痕拖动手指。',choose:'选择图案',complete:'木刻完成',nice:'精彩的一笔！',continue:'下一关 →',replay:'再画一次',start:'选择任意圆点开始描画。',trace:'沿未描过的刻痕走向下一个圆点。',bad:'这条刻痕不能再走，请选择其他圆点。',stuck:'✕  无路可走，撤销或重来。',hinted:'走向高亮的圆点。',nohint:'当前路线无法完成，请撤销一步。',win:'所有刻痕都恰好描过一次！',done:'已完成',again:'所有关卡 →'}
};
let save={};try{save=JSON.parse(localStorage.getItem('golden-stroke-v1'))||{}}catch{}
let lang=save.lang==='zh'?'zh':save.lang==='en'?'en':(/^zh/.test(navigator.language)?'zh':'en');
let index=Number.isInteger(save.index)&&save.index>=0&&save.index<levels.length?save.index:0;
let completed=new Set(Array.isArray(save.completed)?save.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<levels.length):[]);
let path=Array.isArray(save.path)?save.path:[], note='', hint=null, pointer=null, previousPoint=null, startPoint=null, pointerRadius=23, pendingInvalid=null, renderedIndex=-1;
const $=id=>document.getElementById(id), t=key=>copy[lang][key], level=()=>levels[index], used=()=>new Set(path.slice(1).map((b,i)=>edgeKey(path[i],b))), current=()=>path.at(-1);
function validatePath(p,l){const keys=new Set();return p.every((n,i)=>Number.isInteger(n)&&l.solution.includes(n)&&(!i||(l.keys.includes(edgeKey(p[i-1],n))&&!keys.has(edgeKey(p[i-1],n))&&keys.add(edgeKey(p[i-1],n)))))}
if(!validatePath(path,level()))path=[];
function persist(){try{localStorage.setItem('golden-stroke-v1',JSON.stringify({lang,index,completed:[...completed],path}))}catch{}}
function available(n=current(),u=used()){return level().edges.flatMap(([a,b])=>u.has(edgeKey(a,b))?[]:a===n?[b]:b===n?[a]:[])}
function route(n,u){if(u.size===level().edges.length)return [];for(const b of available(n,u)){const k=edgeKey(n,b);u.add(k);const rest=route(b,u);u.delete(k);if(rest!==null)return [b,...rest]}return null}
function hintMove(){clearGesture();if(used().size===level().edges.length)return;let result=path.length?route(current(),used()):[level().solution[0]];hint=result===null?null:result[0];note=result===null?'nohint':'hinted';render()}
function setLevel(i){if(i<0||i>=levels.length)return;clearGesture();index=i;path=[];hint=null;note='';persist();render()}
function undo(){clearGesture();if(!path.length)return;path.pop();hint=null;note='';persist();render()}
function restart(){clearGesture();path=[];note='';hint=null;persist();render()}
function select(n,quiet=false){
 if(used().size===level().edges.length||n===current())return false;
 if(!path.length||available().includes(n)){path.push(n);note='';hint=null;if(used().size===level().edges.length){completed.add(index);persist();render();setTimeout(()=>{if(used().size===level().edges.length&&!$('win').open)$('win').showModal()},340)}else{persist();render()}return true}
 if(!quiet){note='bad';render()}return false;
}
function fmt(n){return String(n).padStart(2,'0')}
function render(){
 const l=level(),u=used(),c=current(),win=u.size===l.edges.length,stuck=path.length&&!win&&available().length===0;
 document.documentElement.lang=lang;$('language').textContent=lang==='zh'?'English':'中文';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));$('title').textContent=t('title');$('counter').textContent=fmt(index+1)+' / '+fmt(levels.length);$('name').textContent=l[lang];$('engraving').textContent=fmt(index+1);$('count').textContent=u.size+' / '+l.edges.length;$('fill').style.width=100*u.size/l.edges.length+'%';$('prev').disabled=index===0;$('next').disabled=index===levels.length-1;$('undo').disabled=!path.length;$('hint').disabled=win;$('finished').textContent=completed.size+' / '+levels.length+' '+t('done');
 const msg=win?'win':note|| (stuck?'stuck':path.length?'trace':'start');$('status').className='status '+(win?'win':stuck||msg==='bad'||msg==='nohint'?'error':'');$('statusText').textContent=t(msg);
 // Keep the SVG geometry mounted while moving. Only newly traced edges animate.
 if(renderedIndex!==index){
  const shape=(a,b)=>l.curves[edgeKey(a,b)]||'M'+l.points[a].join(' ')+' L'+l.points[b].join(' ');
  $('lines').innerHTML=l.edges.map(([a,b])=>'<path class="groove" d="'+shape(a,b)+'"/><path class="groove-top" d="'+shape(a,b)+'"/>').join('')+l.edges.map(([a,b])=>'<path class="traced" data-edge="'+edgeKey(a,b)+'" d="'+shape(a,b)+'"/>').join('');
  $('dots').innerHTML=l.points.map(([x,y],i)=>!l.solution.includes(i)?'':'<g class="node" transform="translate('+x+' '+y+')" data-node="'+i+'" tabindex="0" role="button"><circle class="halo" r="15"/><circle class="rim" r="10"/><circle class="center" r="5.5"/><circle class="hit" r="28"/></g>').join('');
  renderedIndex=index;
 }
 const next=path.length?available(c,u):[];
 $('lines').querySelectorAll('[data-edge]').forEach(el=>el.classList.toggle('lit',u.has(el.dataset.edge)));
 $('dots').querySelectorAll('[data-node]').forEach(el=>{
  const i=+el.dataset.node;
  el.classList.toggle('current',i===c);el.classList.toggle('available',next.includes(i));el.classList.toggle('hint',hint===i);
  el.setAttribute('aria-label',(lang==='zh'?'圆点 ':'Dot ')+(i+1));
 });
 $('feedback').innerHTML=stuck?'<g transform="translate('+l.points[c].join(' ')+')"><circle r="15" fill="#ffd8b6" stroke="#c94325" stroke-width="2"/><path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#c94325" stroke-width="4" stroke-linecap="round"/></g>':'';
 $('winText').textContent=t('win');$('advance').textContent=index===levels.length-1?t('again'):t('continue');
}
// Work in board coordinates so finger tolerance is consistent at different zoom levels.
function boardPoint(event){
 const matrix=$('puzzle').getScreenCTM();if(!matrix)return null;
 return new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
}
function locate(q,candidates=new Set(level().solution),radius=pointerRadius){
 let best=radius,n=null;
 for(const i of candidates){
  const [x,y]=level().points[i],d=Math.hypot(x-q.x,y-q.y);
  if(d<best){best=d;n=i}
 }
 return n;
}
function showGuide(q){
 const c=current(),guide=$('guide');
 if(c===undefined||used().size===level().edges.length||!available().length){guide.setAttribute('visibility','hidden');return}
 const [x,y]=level().points[c];
 // Keep the temporary guide within the engraving, even when pointer capture sends events outside it.
 const tx=Math.max(0,Math.min(380,q.x)),ty=Math.max(0,Math.min(380,q.y));
 guide.setAttribute('d','M'+x+' '+y+' L'+tx+' '+ty);
 guide.setAttribute('visibility','visible');
}
function clearGesture(){
 const captured=pointer;
 pointer=null;previousPoint=null;startPoint=null;pendingInvalid=null;
 $('guide').setAttribute('visibility','hidden');
 if(captured!==null&&$('puzzle').hasPointerCapture(captured))$('puzzle').releasePointerCapture(captured);
}
function sweep(q){
 if(!previousPoint){previousPoint=q;return}
 const from=previousPoint,dist=Math.hypot(q.x-from.x,q.y-from.y),steps=Math.max(1,Math.ceil(dist/7));
 // A fast swipe may skip a dot between native pointer events. Sweep intermediate points in order,
 // considering only legal next nodes, and never add a groove twice.
 for(let i=1;i<=steps;i++){
  const p={x:from.x+(q.x-from.x)*i/steps,y:from.y+(q.y-from.y)*i/steps};
  const n=locate(p,path.length?available():new Set(level().solution));
  if(n!==null&&select(n,true))pendingInvalid=null;
 }
 previousPoint=q;showGuide(q);
}
$('puzzle').addEventListener('pointerdown',e=>{
 if(pointer!==null||!e.isPrimary||e.button>0||used().size===level().edges.length)return;
 const q=boardPoint(e);if(!q)return;
 const m=$('puzzle').getScreenCTM(),scale=Math.hypot(m.a,m.b)||1;
 pointerRadius=e.pointerType==='touch'?Math.min(34,Math.max(26,25/scale)):23;
 const n=locate(q);if(n===null)return;
 pointer=e.pointerId;previousPoint=q;startPoint=q;
 $('puzzle').setPointerCapture(e.pointerId);
 if(n!==current()&&!select(n,true))pendingInvalid=n;
 showGuide(q);e.preventDefault();
});
$('puzzle').addEventListener('pointermove',e=>{
 if(pointer!==e.pointerId)return;
 for(const sample of (e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){
  const q=boardPoint(sample);if(!q)continue;
  if(Math.hypot(q.x-startPoint.x,q.y-startPoint.y)>8)pendingInvalid=null;
  sweep(q);
 }
});
function endPointer(e){
 if(pointer!==e.pointerId)return;
 if(e.type==='pointerup'){
  const q=boardPoint(e);
  if(q&&Math.hypot(q.x-startPoint.x,q.y-startPoint.y)>8){pendingInvalid=null;sweep(q)}
  if(pendingInvalid!==null)select(pendingInvalid);
 }
 clearGesture();
}
$('puzzle').addEventListener('pointerup',endPointer);$('puzzle').addEventListener('pointercancel',endPointer);$('puzzle').addEventListener('lostpointercapture',endPointer);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGesture()});
$('puzzle').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const n=e.target.dataset.node;if(n!==undefined){e.preventDefault();select(+n);$('dots').querySelector('[data-node="'+n+'"]')?.focus()}}});
$('language').onclick=()=>{lang=lang==='en'?'zh':'en';persist();render();if($('menu').open)showLevels(false)};
$('prev').onclick=()=>setLevel(index-1);$('next').onclick=()=>setLevel(index+1);$('undo').onclick=undo;$('restart').onclick=restart;$('hint').onclick=hintMove;
function showLevels(open=true){clearGesture();$('levelgrid').innerHTML=levels.map((l,i)=>'<button class="'+(completed.has(i)?'done ':'')+(i===index?'selected':'')+'" data-i="'+i+'">'+fmt(i+1)+(completed.has(i)?' ✓':'')+'<span>'+l[lang]+'</span></button>').join('');if(open)$('menu').showModal()}
$('levels').onclick=()=>showLevels();$('close').onclick=()=>$('menu').close();$('levelgrid').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;$('menu').close();setLevel(+b.dataset.i)};
$('advance').onclick=()=>{$('win').close();if(index<levels.length-1)setLevel(index+1);else showLevels()};
$('replay').onclick=()=>{$('win').close();restart()};
render();
