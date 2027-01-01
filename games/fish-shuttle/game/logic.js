(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const sum=a=>a.reduce((s,g)=>s+g.n,0);
const total=30;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function make(level){
 const r=rng(level*58339+289), pick=a=>a[Math.floor(r()*a.length)], cols=level<4?3:4, count=Math.min(6,3+Math.floor((level-1)/5)), buses=4+Math.floor((level-1)/3), seats=level<12?4:5, capacity=level<8?7:level<21?6:5;
 const fleet=[]; for(let i=0;i<buses;i++)fleet.push({c:pick(Array.from({length:count},(_,j)=>j).filter(c=>c!==fleet[i-1]?.c&&c!==fleet[i-2]?.c)),seats});
 const queues=Array.from({length:cols},()=>[]), remaining=fleet.map(x=>x.seats);
 // Build a witness dispatch order. Each batch comes from one of the next two
 // unfinished buses, with occasional deliberate advance passengers.
 const witness=[]; let next=0, active=[0,1], waiting=0;
 while(remaining.some(n=>n)){
   active=active.filter(i=>remaining[i]>0);
   while(active.length<2&&next<fleet.length){if(!active.includes(next)&&remaining[next]>0)active.push(next);next++}
   const eligible=active.filter(i=>remaining[i]>0);
   const later=remaining.map((n,i)=>n>0&&!eligible.includes(i)?i:-1).filter(i=>i>=0);
   const advance=level>2&&later.length&&waiting<2&&r()<0.24;
   const i=advance?later[0]:pick(eligible);
   const n=Math.min(remaining[i],advance?1:1+Math.floor(r()*3));
   const col=Math.floor(r()*cols);
   queues[col].push({c:fleet[i].c,n});witness.push(col);remaining[i]-=n;
   waiting=advance?waiting+n:Math.max(0,waiting-n);
 }
 const s={level, capacity, queues, fleet, berth:[{...fleet[0],filled:0},{...fleet[1],filled:0}], next:2, loop:[], departed:0, boarded:0, total:buses*seats, status:'play', turns:0};
 // Actual boarding can reorder duplicate colors. Verify; regenerate by simply
 // distributing all passengers of the fleet in sequential order if needed.
 let check=clone(s);
 for(const c of witness){check=move(check,c); if(check.status!=='play')break}
 if(check.status!=='win'){
    s.queues=Array.from({length:cols},()=>[]);
    for(const f of fleet){let n=f.seats;while(n){let take=Math.min(n,1+Math.floor(r()*3));s.queues[Math.floor(r()*cols)].push({c:f.c,n:take});n-=take}}
 }
 return s;
}
function move(state,col){
 const s=clone(state);
 if(s.status!=='play'||!s.queues[col]?.length)return s;
 const batch=s.queues[col].shift();s.loop.push(batch);s.turns++;
 // Match circulating passengers to available shuttles. Dispatching and boarding
 // are one turn; a full shuttle instantly advances the shared waiting fleet.
 let changed=true;
 while(changed){
 changed=false;
 for(let b=0;b<2;b++){
  const bus=s.berth[b]; if(!bus)continue;
  for(let i=0;i<s.loop.length&&bus.filled<bus.seats;i++){
   const g=s.loop[i]; if(g.c!==bus.c)continue;
   const n=Math.min(g.n,bus.seats-bus.filled);bus.filled+=n;g.n-=n;s.boarded+=n;changed=true;
  }
  s.loop=s.loop.filter(g=>g.n);
  if(bus.filled===bus.seats){s.departed++;s.berth[b]=s.next<s.fleet.length?{...s.fleet[s.next++],filled:0}:null;changed=true}
 }
 }
 if(s.boarded===s.total)s.status='win';
 else if(sum(s.loop)>s.capacity||s.queues.every(q=>!q.length))s.status='lose';
 return s;
}
function key(s){return JSON.stringify([s.queues.map(q=>q.length),s.berth,s.next,s.loop.reduce((a,g)=>(a[g.c]=(a[g.c]||0)+g.n,a),Array(6).fill(0))])}
function solve(s,limit=60000){
 const seen=new Set();let nodes=0;
 function go(st){
  if(st.status==='win')return [];
  if(st.status==='lose'||++nodes>limit)return null;
  const k=key(st);if(seen.has(k))return null;seen.add(k);
  const choices=st.queues.map((q,i)=>q.length?{i,m:move(st,i)}:null).filter(Boolean).filter(x=>x.m.status!=='lose');
  choices.sort((a,b)=>sum(a.m.loop)-sum(b.m.loop)||b.m.boarded-a.m.boarded);
  for(const x of choices){const rest=go(x.m);if(rest)return [x.i,...rest]}
  return null;
 }
 return go(s);
}
const api={make,move,solve,sum,total,clone};if(typeof module!=='undefined')module.exports=api;else root.FishLogic=api;
})(globalThis);
