(function(root,factory){const api=factory();if(typeof module==='object' && module.exports) module.exports=api;else root.Prism=api})(globalThis,()=>{
'use strict';
const MAX=30;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mix(a,r){for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function copy(s){return {targets:s.targets.map(a=>a.slice()),lanes:s.lanes.map(a=>a.slice()),buffer:s.buffer.slice(),cap:s.cap}}
function move(s,lane){
 if(!s.lanes[lane]?.length||s.buffer.length>=s.cap)return null;
 const n=copy(s),color=n.lanes[lane].shift(),clear=[];
 n.buffer.push(color);
 // A filled inner pocket reveals the next layer. Continue until no stored color fits.
 let changed=true;
 while(changed){changed=false;
  for(let i=0;i<n.targets.length;i++){
   let c=n.targets[i][0],k=n.buffer.indexOf(c);if(k<0)continue;
   const depth=s.targets[i].length-n.targets[i].length;
   n.buffer.splice(k,1);n.targets[i].shift();clear.push({sector:i,color:c,depth});changed=true;
  }
 }
 if(n.buffer.length>n.cap)return null;
 return {state:n,color,clear};
}
function win(s){return s.targets.every(x=>!x.length)}
function key(s){return s.lanes.map(x=>x.length).join(',')+'|'+s.targets.map(x=>x.length).join(',')+'|'+s.buffer.slice().sort().join('')}
function solve(s,limit=80000){
 let tested=0;const seen=new Set();
 function visit(a){
  if(win(a))return [];if(++tested>limit)return null;const k=key(a);if(seen.has(k))return null;seen.add(k);
  const opts=a.lanes.map((_,i)=>({i,m:move(a,i)})).filter(a=>a.m).sort((a,b)=>b.m.clear.length-a.m.clear.length||a.m.state.buffer.length-b.m.state.buffer.length);
  for(const o of opts){let rest=visit(o.m.state);if(rest)return [o.i,...rest]}return null;
 }
 return visit(s);
}
function level(n){
 n=Math.max(1,Math.min(MAX,n));
 const sectors=n<4?3:n<13?4:5, layers=n<5?2:n<19?3:4, colors=n<5?3:n<16?4:5, lanes=n<10?3:4, cap=n<4?3:n<12?3:4;
 for(let attempt=0;attempt<32;attempt++){
  let r=rng(n*8123+98723+attempt*2379);
  const targets=Array.from({length:sectors},()=>Array.from({length:layers},()=>Math.floor(r()*colors)));
  const remaining=targets.map(a=>a.slice()), sequence=[];
  while(remaining.some(a=>a.length)){const a=remaining.filter(a=>a.length);sequence.push(a[Math.floor(r()*a.length)].shift())}
  // Swap nearby releases, then build evenly populated stacks. Validate a complete route.
  for(let i=0;i<sequence.length-1;i++)if(r()<.76){const j=Math.min(sequence.length-1,i+1+Math.floor(r()*Math.min(4,n/3+1)));[sequence[i],sequence[j]]=[sequence[j],sequence[i]]}
  const stacks=Array.from({length:lanes},()=>[]);
  const order=mix(Array.from({length:lanes},(_,i)=>i),r);
  sequence.forEach((c,i)=>{if(i%lanes===0)mix(order,r);stacks[order[i%lanes]].push(c)});
  const s={targets,lanes:stacks,buffer:[],cap};if(solve(s))return s;
 }
 throw Error('unable to generate a solvable level');
}
return {MAX,level,move,win,solve,copy};
});
