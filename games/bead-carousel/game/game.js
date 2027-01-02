(()=>{
'use strict';
const $=id=>document.getElementById(id), P=Prism, KEY='bead-carousel-v1';
const colors=['#f5c75b','#fc786d','#60c8ef','#86dfa9','#b996f3'], symbols=['✦','♥','●','◆','✚'];
const texts={zh:{title:'彩珠转盘',home:'‹ 合集',stage:'关卡',levels:'选关',arch:'彩虹收集器',feed:'珠盒 · 点击最上方',undo:'撤销',hint:'提示',restart:'重来',help:'投入珠盒，转盘自动把彩珠送入同色的亮起弧格。先清内层，才能露出外层。缓冲区装满就失败！',buffer:'缓冲区',cleared:'收集',left:'盒剩余',ready:'先选择亮起颜色！',stored:'暂存成功',match:'漂亮！彩珠归位',chain:'连锁收集！',full:'转盘空间不够，先试试其他颜色',stuck:'没有空间了！撤销一步，再换个策略。',win:'彩虹完成！',next:'下一关',again:'再玩一次',close:'返回',choose:'选择关卡',ask:'重新开始本关？',cancel:'取消',hinted:'试试闪亮的珠盒',noHint:'需要撤销或者重来',all:'全关通关！',undoed:'已撤销',colors:['黄色','红色','蓝色','绿色','紫色'],box:'珠盒'},en:{title:'Bead Carousel',home:'‹ Games',stage:'LEVEL',levels:'Levels',arch:'Rainbow collector',feed:'Bead packs · Tap topmost',undo:'Undo',hint:'Hint',restart:'Restart',help:'Feed the top packs. The carousel sends matching beads to lit arc pockets. Clear inner pockets to uncover outer ones. A full buffer ends the round.',buffer:'BUFFER',cleared:'COLLECTED',left:'packs left',ready:'Start with a lit colour!',stored:'Stored in carousel',match:'Lovely match!',chain:'Chain reaction!',full:'No buffer space. Try another colour.',stuck:'No space remains. Undo and try another route.',win:'Rainbow complete!',next:'Next level',again:'Play again',close:'Back',choose:'Choose a level',ask:'Restart this level?',cancel:'Cancel',hinted:'Try the glowing pack',noHint:'Undo or restart to recover',all:'All levels complete!',undoed:'Move undone',colors:['Gold','Coral','Sky','Mint','Violet'],box:'pack'}};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
let lang=saved.lang==='en'||saved.lang==='zh'?saved.lang:/^zh/i.test(navigator.language||'')?'zh':'en',unlocked=Math.max(1,Math.min(P.MAX,+saved.unlocked||1)),level=Math.max(1,Math.min(unlocked,+saved.level||1)),state,initial,history=[],angle=0,generation=0,toastTimer,endTimer,ended=false;
const t=k=>texts[lang][k],svg=(tag,attr)=>{let el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attr)el.setAttribute(k,attr[k]);return el};
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function persist(){try{localStorage.setItem(KEY,JSON.stringify({lang,unlocked,level,state,ended,history:history.slice(-30)}))}catch{}}
function valid(s){return s&&Array.isArray(s.targets)&&Array.isArray(s.lanes)&&Array.isArray(s.buffer)&&s.cap===initial.cap&&s.targets.length===initial.targets.length&&s.lanes.length===initial.lanes.length&&s.targets.every((a,i)=>Array.isArray(a)&&a.length<=initial.targets[i].length&&a.join(',')===initial.targets[i].slice(initial.targets[i].length-a.length).join(','))&&s.lanes.every((a,i)=>Array.isArray(a)&&a.length<=initial.lanes[i].length&&a.join(',')===initial.lanes[i].slice(initial.lanes[i].length-a.length).join(','))&&s.buffer.length<=s.cap&&s.buffer.every(c=>Number.isInteger(c)&&c>=0&&c<colors.length)&&s.targets.flat().length===s.lanes.flat().length+s.buffer.length}
function clearFx(){generation++;clearTimeout(endTimer);clearTimeout(toastTimer);document.querySelectorAll('.fly').forEach(e=>e.remove());$('sparkles').replaceChildren()}
function start(n,restore=false){clearFx();level=n;initial=P.level(n);state=restore&&!saved.ended&&valid(saved.state)?saved.state:P.copy(initial);history=restore&&!saved.ended&&Array.isArray(saved.history)?saved.history.filter(valid):[];angle=0;ended=false;draw();message('ready');persist()}
function point(r,a){let q=a*Math.PI/180;return [180+r*Math.cos(q),169+r*Math.sin(q)]}
function band(r1,r2,a,b){const x=point(r2,a),y=point(r2,b),z=point(r1,b),w=point(r1,a);return 'M'+x.join(',')+' A'+r2+','+r2+' 0 0 1 '+y.join(',')+' L'+z.join(',')+' A'+r1+','+r1+' 0 0 0 '+w.join(',')+' Z'}
function arcs(){const g=$('arcs');g.replaceChildren();const sectors=initial.targets.length,layers=initial.targets[0].length,width=180/sectors,step=82/layers;
 for(let i=0;i<sectors;i++)for(let j=0;j<layers;j++){
  let cleared=layers-state.targets[i].length,lit=j===cleared,c=initial.targets[i][j],gone=j<cleared,a=180+i*width+1,b=a+width-2,r1=86+j*step,r2=r1+step-3;
  let path=svg('path',{d:band(r1,r2,a,b),fill:gone?'#183449':colors[c],opacity:gone?.5:lit?1:.56,stroke:lit?'#fff3c5':'#182d42','stroke-width':lit?2:1});
  g.append(path);let [x,y]=point((r1+r2)/2,(a+b)/2);let text=svg('text',{x,y:y+3.5,'text-anchor':'middle','font-size':lit?13:9,'font-weight':'900',fill:gone?'#58788a':'#14283a',opacity:gone?.7:1});text.textContent=gone?'✓':symbols[c];g.append(text);
  if(lit){let p=point(r2-3,a+(b-a)*.13);g.append(svg('circle',{cx:p[0],cy:p[1],r:2,fill:'#fff7bd'}))}
 }
}
function rotor(){const g=$('rotor');g.replaceChildren();const slots=state.cap*3;
 for(let i=0;i<slots;i++){const a=270+i*360/slots;const p=point(62,a);let c=state.buffer[Math.floor(i/3)];
 let spoke=svg('path',{d:'M'+point(34,a).join(',')+' L'+point(54,a).join(','),stroke:'#49667e','stroke-width':1,opacity:.8});g.append(spoke);
 g.append(svg('circle',{cx:p[0],cy:p[1],r:Math.min(8.5,150/slots),fill:c===undefined?'#0b2030':colors[c],stroke:c===undefined?'#4a6b7a':'#fff8','stroke-width':1.1}));
 if(c!==undefined){g.append(svg('circle',{cx:p[0]-2,cy:p[1]-2,r:2.5,fill:'#ffffff8c'}))}
 }
 g.style.transform='rotate('+angle+'deg)';
 $('bufferValue').textContent=state.buffer.length+'/'+state.cap;$('bufferTitle').textContent=t('buffer');$('bufferValue').setAttribute('fill',state.buffer.length>=state.cap-1?'#ffad92':'#effbff');
}
function lanes(){const root=$('lanes');root.style.setProperty('--lanes',state.lanes.length);root.replaceChildren();
 state.lanes.forEach((lane,i)=>{const col=document.createElement('div');col.className='lane';if(!lane.length){col.innerHTML='<div style="height:44px;display:grid;place-items:center;color:#5c8a9a">✓</div>'}
 lane.forEach((c,j)=>{const b=document.createElement(j?'div':'button');b.className='block'+(j?'':' ready');b.style.setProperty('--c',colors[c]);b.innerHTML='<b>'+symbols[c]+'</b>';if(!j){b.dataset.lane=i;b.setAttribute('aria-label',t('colors')[c]+' '+t('box')+' '+(i+1));let touch=null,skip=false; b.onpointerdown=e=>{if(e.pointerType==='touch'){touch={id:e.pointerId,x:e.clientX,y:e.clientY};skip=false}};b.onpointermove=e=>{if(touch&&e.pointerId===touch.id&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>12)skip=true};b.onpointercancel=()=>{touch=null;skip=true};b.onpointerup=()=>{touch=null};b.onclick=e=>{if(e.detail&&skip){skip=false;return}skip=false;pick(i,b)}}else{b.setAttribute('aria-hidden','true')}col.append(b)});root.append(col)})
}
function draw(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=t('title')+' · Bead Carousel';$('lang').textContent=lang==='zh'?'EN':'中文';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
 $('level').textContent=String(level).padStart(2,'0');const total=initial.targets.flat().length,left=state.targets.flat().length;$('progressLabel').textContent=(total-left)+' / '+total+' '+t('cleared');$('progress').style.width=(100*(total-left)/total)+'%';$('goalCount').textContent=state.targets.filter(a=>a.length).length+' / '+state.targets.length;$('remaining').textContent=state.lanes.flat().length+' '+t('left');$('undo').disabled=!history.length;$('hint').disabled=ended;arcs();rotor();lanes()}
function message(k){$('status').textContent=t(k);clearTimeout(toastTimer);if(k!=='ready')toastTimer=setTimeout(()=>{$('status').textContent=ended?'':t('ready')},1600)}
function fly(from,c,clear){if(reduce()||!from)return;const r=from.getBoundingClientRect(),d=$('dial').getBoundingClientRect(),matrix=$('dial').getScreenCTM();
 const dest=(x,y)=>matrix?new DOMPoint(x,y).matrixTransform(matrix):{x:d.left+d.width*x/360,y:d.top+d.height*y/259};
 const a={x:r.left+r.width/2,y:r.top+r.height/2},b=dest(180,249),ver=generation;
 for(let j=0;j<3;j++){const ball=document.createElement('span');ball.className='fly';ball.style.setProperty('--c',colors[c]);ball.style.left=a.x-6+'px';ball.style.top=a.y-6+'px';document.body.append(ball);
 const end=clear.find(x=>x.color===c),p=end?dest(...point(100,180+(end.sector+.5)*180/initial.targets.length)):dest(...point(61,90+j*20));
 const dx=b.x-a.x,dy=b.y-a.y,ex=p.x-a.x,ey=p.y-a.y;
 const anim=ball.animate([{transform:'translate(0,0) scale(.7)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(1)',opacity:1,offset:.43},{transform:'translate('+ex+'px,'+ey+'px) scale(.9)',opacity:.1}],{duration:460+j*42,easing:'ease-out'});anim.finished.then(()=>ball.remove(),()=>ball.remove());
 }
 if(clear.length){for(const item of clear){const [x,y]=point(100,180+(item.sector+.5)*180/initial.targets.length),spark=svg('g',{});for(let i=0;i<5;i++){const theta=i*2*Math.PI/5;spark.append(svg('circle',{cx:x+Math.cos(theta)*13,cy:y+Math.sin(theta)*13,r:2.5,fill:'#fff8c2'}))}$('sparkles').append(spark);spark.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{delay:200,duration:330}).finished.then(()=>spark.remove(),()=>spark.remove())}}
}
function pick(i,el){if(ended)return;const result=P.move(state,i);if(!result){message('full');el.animate?.([{transform:'translateX(-3px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:160});return}
 history.push(P.copy(state));fly(el,result.color,result.clear);state=result.state;angle+=83+result.clear.length*18;draw();message(result.clear.length>1?'chain':result.clear.length?'match':'stored');try{navigator.vibrate?.(result.clear.length?15:7)}catch{}
 const won=P.win(state),stuck=!won&&!state.lanes.some((_,i)=>P.move(state,i));if(won||stuck){ended=true;if(won)unlocked=Math.min(P.MAX,Math.max(unlocked,level+1));const v=generation;endTimer=setTimeout(()=>{if(v===generation)end(won)},reduce()?0:440)}persist()}
function modal(html){$('modalBody').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function close(){if($('modal').open)$('modal').close()}
function end(won){modal('<div class="star">'+(won?'✦ ✦ ✦':'◉')+'</div><h2>'+t(won?'win':'full')+'</h2><p>'+t(won?(level===P.MAX?'all':'match'):'stuck')+'</p>'+(won&&level<P.MAX?'<button class="primary" id="next">'+t('next')+'</button>':'')+'<button id="again">'+t('again')+'</button>'+(!won&&history.length?'<button id="rescue">'+t('undo')+'</button>':''));
 if($('next'))$('next').onclick=()=>{close();start(level+1)};$('again').onclick=()=>{close();start(level)};if($('rescue'))$('rescue').onclick=undo}
function undo(){if(!history.length)return;clearFx();state=history.pop();ended=false;angle-=83;close();draw();message('undoed');persist()}
$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';draw();message('ready');persist()};
$('undo').onclick=undo;$('hint').onclick=()=>{if(ended)return;const route=P.solve(state);if(!route?.length){message('noHint');return}const b=$('lanes').querySelector('[data-lane="'+route[0]+'"]');if(b){b.classList.add('hinted');setTimeout(()=>b.classList.remove('hinted'),1600)}message('hinted')};
$('restart').onclick=()=>{modal('<h2>'+t('ask')+'</h2><button id="yes" class="primary">'+t('restart')+'</button><button id="no">'+t('cancel')+'</button>');$('yes').onclick=()=>{close();start(level)};$('no').onclick=close};
$('levels').onclick=()=>{modal('<h2>'+t('choose')+'</h2><div class="levels">'+Array.from({length:P.MAX},(_,i)=>'<button '+(i+1>unlocked?'disabled':'')+' data-level="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div><button id="close">'+t('close')+'</button>');$('modalBody').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{close();start(Number(b.dataset.level))});$('close').onclick=close};
$('modal').addEventListener('cancel',e=>{if(ended)e.preventDefault()});
start(level,true);
})();
