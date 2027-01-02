/* Pure deterministic puzzle generator and geometry. */
(function(root){
'use strict';
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const key=(x,y)=>x+','+y;
function rect(a,b){return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1};}
function cells(rectangle){const a=[];for(let y=rectangle.y;y<rectangle.y+rectangle.h;y++)for(let x=rectangle.x;x<rectangle.x+rectangle.w;x++)a.push(key(x,y));return a}
function preview(level,tiles,tile,end){const r=rect(tile,end),area=r.w*r.h,valid=new Set(level.mask),other=new Set(tiles.filter(t=>t.id!==tile.id).map(t=>key(t.x,t.y))),used=cells(r);return {...r,area,left:tile.n-area,clear:used.every(c=>valid.has(c)&&!other.has(c)),exact:area===tile.n&&used.every(c=>valid.has(c)&&!other.has(c))};}
function ends(level,tiles,tile){const results=[];for(const c of level.mask){const [x,y]=c.split(',').map(Number);const p=preview(level,tiles,tile,{x,y});if(p.exact)results.push({x,y});}return results;}
function hint(level,tiles){for(const t of tiles){const e=ends(level,tiles,t)[0];if(e)return {id:t.id,...e};}return null;}
function create(level){
 const r=rng(level*7919+272377),cols=level<5?5:level<16?6:7,rows=level<5?7:level<16?8:9;
 const mask=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let allowed;
  switch(Math.floor((level-1)/4)%5){
    case 0: {const sl=Math.round((rows-1-y)*(cols-1)/(rows-1));allowed=Math.abs(x-sl)<=1+(level>3?1:0);break;}
    case 1: allowed=(y>0&&y<rows-1)||(x>0&&x<cols-1);break;
    case 2: allowed=(x>=Math.floor(Math.abs(y-(rows-1)/2)/2) && x<cols-Math.floor(Math.abs(y-(rows-1)/2)/2));break;
    case 3: allowed=Math.abs(x-((y<rows/2)?cols-2:1))<=2;break;
    default: allowed=!(x===0&&y===rows-1)&&!(x===cols-1&&y===0)&&!(x===Math.floor(cols/2)&&y===Math.floor(rows/2));break;
  }
  if(allowed)mask.push(key(x,y));
 }
 const set=new Set(mask),options=[];
 for(const c of mask){const [x,y]=c.split(',').map(Number);
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const box=rect({x,y},{x:x+dx,y:y+dy}),n=box.w*box.h;
   if(n<2||n>(level<5?6:level<16?9:12))continue;
   const footprint=cells(box);if(footprint.every(k=>set.has(k)))options.push({x,y,n,end:{x:x+dx,y:y+dy},footprint});
  }
 }
 const target=Math.min(mask.length-2,Math.ceil(mask.length*(level<3?.34:level<8?.43:level<16?.49:.56))),tiles=[],occupied=new Set();
 // Add in reverse solution order. The chosen rectangle is empty of tiles
 // already added, which will be removed LATER in the final solution.
 while(tiles.length<target){
  const eligible=options.filter(o=>!occupied.has(key(o.x,o.y))&&o.footprint.every(k=>!occupied.has(k)));
  if(!eligible.length)break;
  // Prefer placements crossing the footprint of already-planned moves, to create dependencies.
  const best=shuffle(eligible,r).sort((a,b)=>score(b)-score(a)).slice(0,Math.min(7,eligible.length));
  function score(o){return (tiles.some(t=>t.footprint.includes(key(o.x,o.y)))?5:0)+(o.n>=4?2:0)+(o.n>=6&&level>5?1:0);}
  const o=best[Math.floor(r()*best.length)],i=tiles.length;
  tiles.push({...o,id:i,color:Math.floor(r()*6)});occupied.add(key(o.x,o.y));
 }
 const solution=tiles.slice().reverse().map(t=>({id:t.id,...t.end}));
 return {level,cols,rows,mask,tiles:tiles.map(({id,x,y,n,color})=>({id,x,y,n,color})),solution};
}
const api={create,preview,ends,hint,rect,cells,key};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Prism=api;
})(globalThis);
