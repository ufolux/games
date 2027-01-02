(function(root){
'use strict';
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
const clone=o=>JSON.parse(JSON.stringify(o));
function cells(p){return Array.from({length:p.len},(_,i)=>[p.x+(p.axis==='h'?i:0),p.y+(p.axis==='v'?i:0)])}
function fits(s,p,x,y){const q={...p,x,y};return cells(q).every(([x,y])=>x>=0&&x<s.w&&y>=0&&y<s.h&&!s.pieces.some(t=>t.id!==p.id&&cells(t).some(c=>c[0]===x&&c[1]===y)))}
function gate(s,p,dir){return p.axis==='h'?(dir<0?s.gates.left[p.y]:s.gates.right[p.y]):(dir<0?s.gates.top[p.x]:s.gates.bottom[p.x])}
function range(s,p){let min=0,max=0;while(fits(s,p,p.x+(p.axis==='h'?min-1:0),p.y+(p.axis==='v'?min-1:0)))min--;while(fits(s,p,p.x+(p.axis==='h'?max+1:0),p.y+(p.axis==='v'?max+1:0)))max++;return [min,max]}
function canExit(s,p,dir){const [min,max]=range(s,p),d=dir<0?min:max;const pos=(p.axis==='h'?p.x:p.y)+d,limit=(p.axis==='h'?s.w:s.h)-p.len;return pos===(dir<0?0:limit)&&gate(s,p,dir)===p.color}
function move(s,id,delta,exit=false){const p=s.pieces.find(p=>p.id===id);if(!p)return false;if(exit){if(!canExit(s,p,Math.sign(delta)))return false;s.pieces=s.pieces.filter(t=>t.id!==id);return true}const [min,max]=range(s,p);delta=Math.max(min,Math.min(max,Math.round(delta)));if(!delta)return false;if(p.axis==='h')p.x+=delta;else p.y+=delta;return true}
function make(level){
 const r=rng(0x718DA3+level*134343),w=level<=4?6:level<=18?7:8,h=w+1,n=level<=4?3:level<=12?4:5;
 const arr=len=>Array.from({length:len},()=>Math.floor(r()*n));const s={w,h,gates:{left:arr(h),right:arr(h),top:arr(w),bottom:arr(w)},pieces:[],level};
 let id=0,used=0;const target=Math.floor(w*h*(level<=3?.78:level<=12?.84:.88));
 while(used<target){
  const opts=[];for(const axis of ['h','v'])for(let line=0;line<(axis==='h'?h:w);line++)for(const dir of [-1,1])for(let len=1;len<=3;len++){
   const dim=axis==='h'?w:h,start=dir<0?0:dim-len;let p={id,axis,len,x:axis==='h'?start:line,y:axis==='h'?line:start,color:0};p.color=gate(s,p,dir);
   if(!fits(s,p,p.x,p.y))continue;
   for(let pos=start;pos>=0&&pos<=dim-len;pos-=dir){
    let x=axis==='h'?pos:line,y=axis==='h'?line:pos;if(!fits(s,p,x,y))break;
    // Prefer longer bars and placements deeper into the board.
    opts.push({p:{...p,x,y},score:len*1.3+Math.abs(pos-start)*.52+r()*9});
   }
  }
  if(!opts.length)break;opts.sort((a,b)=>b.score-a.score);const p=opts[0].p;s.pieces.push(p);used+=p.len;id++;
 }
 return s;
}
const api={make,clone,cells,fits,gate,range,canExit,move};
if(typeof module!=='undefined')module.exports=api;else root.Prism=api;
})(typeof window!=='undefined'?window:globalThis);
