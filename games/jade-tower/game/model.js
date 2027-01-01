/* deterministic solvable tower generation, also used by Node tests */
const TowerModel=(()=>{
const LEVELS=24, SYMBOLS=12;
function random(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}}
function generate(level,seed=level*19857+9071){
 const n=10+2*Math.floor((level-1)/6),h=4+Math.floor((level-1)/4),rng=random(seed);
 const columns=Array.from({length:n},(_,c)=>Array.from({length:h},(_,r)=>({id:c*h+r,c,r,type:0})));
 assign(columns,rng,Math.min(SYMBOLS,5+Math.floor((level-1)/2)));return columns;
}
/* Compute a full solution by pairing available column tops (distinct columns where possible).
   The final pair can use adjacent vertical positions of a single column only if no others remain;
   avoid that by never leaving fewer than two columns while >0 tiles remain. */
function assign(columns,rng,count=SYMBOLS){
 const lengths=columns.map(c=>c.length);const total=lengths.reduce((a,b)=>a+b,0);const sequence=[];
 let last=-1;
 for(let p=0;p<total/2;p++){
  const available=lengths.map((v,i)=>v?i:-1).filter(v=>v>=0);
  const max=Math.max(...lengths), remain=total-p*2;
  let must=available.filter(c=>lengths[c]===remain/2);
  let first=must.length?must[0]:available[Math.floor(rng()*available.length)];
  const secondChoices=available.filter(c=>c!==first);
  let second=must.find(c=>c!==first)??secondChoices[Math.floor(rng()*secondChoices.length)];
  if(second===undefined)throw Error('unbalanced tower');
  let type=Math.floor(rng()*count);if(type===last)type=(type+1)%count;last=type;
  const a=columns[first][--lengths[first]],b=columns[second][--lengths[second]];
  a.type=b.type=type;sequence.push([a.id,b.id]);
 }
 return sequence;
}
function options(columns){const tops=columns.map(c=>c[c.length-1]).filter(Boolean);let pairs=[];for(let i=0;i<tops.length;i++)for(let j=i+1;j<tops.length;j++)if(tops[i].type===tops[j].type)pairs.push([tops[i],tops[j]]);return pairs;}
function removable(columns,a,b){if(!a||!b||a.c===b.c||a.type!==b.type)return false;
 const lengths=columns.map(c=>c.length);if(columns[a.c].at(-1)?.id!==a.id||columns[b.c].at(-1)?.id!==b.id)return false;
 lengths[a.c]--;lengths[b.c]--;const remaining=lengths.reduce((x,y)=>x+y,0);return Math.max(...lengths)<=remaining/2;
}
function remove(columns,a,b){if(!removable(columns,a,b))return false;columns[a.c].pop();columns[b.c].pop();return true;}
function legalPairs(columns){return options(columns).filter(([a,b])=>removable(columns,a,b));}
return {LEVELS,SYMBOLS,generate,assign,legalPairs,removable,remove,random};
})();
if(typeof module!=='undefined')module.exports=TowerModel;
