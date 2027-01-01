(function(root){
  const en = [
    'FIND YOUR WAY','CHOOSE KINDNESS','QUIET MORNING','GROW AT YOUR PACE',
    'MAKE ROOM FOR JOY','LOOK TO THE STARS','SMALL STEPS COUNT','FOLLOW THE RIVER',
    'BUILD A BETTER DAY','KEEP CURIOSITY ALIVE','SUNLIGHT FINDS A WAY','DREAM WITH OPEN EYES'
  ];
  const zh = [
    '沿着小路寻找春天','慢慢走也能到远方','今天也要记得微笑','把时间留给热爱',
    '星光照亮回家路','每一步都值得珍惜','让好奇心带你旅行','微风把烦恼带走',
    '一朵花开一方天地','在平凡日子里发光','给自己一点勇气吧','最美风景就在途中'
  ];
  function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
  function adjacent(i,n){return [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(x=>x>=0&&x<n*n)}
  function clues(path,n){const rows=Array(n).fill(0),cols=rows.slice();for(const i of path){rows[Math.floor(i/n)]++;cols[i%n]++}return {rows,cols}}
  function solve(p,limit=2){
    let count=0, example=null;
    const rows=p.rows.slice(),cols=p.cols.slice(),used=new Set(),n=p.size, target=p.length;
    function dfs(i,path){
      if(count>=limit||used.has(i)||!rows[Math.floor(i/n)]||!cols[i%n]||(i===p.end&&path.length!==target-1))return;
      used.add(i);path.push(i);rows[Math.floor(i/n)]--;cols[i%n]--;
      if(path.length===target){
        if(i===p.end && p.given.every(x=>used.has(x))){count++;example=path.slice()}
      }else{
        const rem=target-path.length, dist=Math.abs(Math.floor(i/n)-Math.floor(p.end/n))+Math.abs(i%n-p.end%n);
        if(dist<=rem&&(rem-dist)%2===0 && p.given.filter(x=>!used.has(x)).length<=rem)for(const j of adjacent(i,n))dfs(j,path);
      }
      rows[Math.floor(i/n)]++;cols[i%n]++;used.delete(i);path.pop();
    }
    dfs(p.start,[]);return {count,example};
  }
  function generate(lang,level){
    let phrase=(lang==='zh'?zh:en)[level], letters=[...phrase.replaceAll(' ','')],n=level<6?5:6;
    if(letters.length>17)n=6;
    let random=rng((level+1)*61377+(lang==='zh'?709:0));
    function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
    let path;
    function walk(p){
      if(p.length===letters.length)return p;
      const last=p.at(-1);
      for(const j of shuffle(adjacent(last,n))){
        if(p.includes(j))continue;
        // Avoid dense loops but allow longer paths with touching edges.
        if(p.length<letters.length-2 && adjacent(j,n).filter(k=>p.includes(k)).length>1 && random()<.8)continue;
        const next=walk([...p,j]);if(next)return next;
      }
      return null;
    }
    for(let t=0;t<30&&!path;t++)path=walk([Math.floor(random()*n*n)]);
    if(!path)throw new Error('Unable to construct path');
    let {rows,cols}=clues(path,n),given=[];
    const p={phrase,length:path.length,size:n,start:path[0],end:path.at(-1),rows,cols,given};
    let candidate=shuffle(path.slice(1,-1));
    // Ensure every puzzle has exactly one solution to the numerical and fixed-cell clues.
    while(solve(p).count!==1 && candidate.length)given.push(candidate.pop());
    if(solve(p).count!==1){
      // For the rare path whose occupied cells admit multiple orderings, regenerate.
      return generateUnique(lang,level,random,phrase,letters,n);
    }
    if(!given.length)given.push(candidate.pop());
    return populate(p,path,letters,lang,random);
  }
  function generateUnique(lang,level,random,phrase,letters,n){
    // Snake-shaped paths without shortcuts; variable orientation plus random offsets.
    const canonical=[];for(let r=0;r<n;r+=2){for(let c=0;c<n;c++){canonical.push(r*n+(r%4===0?c:n-1-c))}if(r+1<n)canonical.push((r+1)*n+(r%4===0?n-1:0))}
    const offset=Math.floor(random()*(canonical.length-letters.length+1)), path=canonical.slice(offset,offset+letters.length);
    const transform=Math.floor(random()*8);
    const mapped=path.map(i=>{let r=Math.floor(i/n),c=i%n;if(transform&1)[r,c]=[c,r];if(transform&2)r=n-1-r;if(transform&4)c=n-1-c;return r*n+c});
    const {rows,cols}=clues(mapped,n),p={phrase,length:mapped.length,size:n,start:mapped[0],end:mapped.at(-1),rows,cols,given:mapped.slice(1,-1).filter((_,i)=>i%4===0)};
    let extras=mapped.slice(1,-1).filter(x=>!p.given.includes(x));
    while(solve(p).count!==1&&extras.length)p.given.push(extras.pop());
    if(solve(p).count!==1)throw new Error('nonunique fallback');
    return populate(p,mapped,letters,lang,random);
  }
  function populate(p,path,letters,lang,random){
    const alphabet=lang==='zh'?[...'光山水风月日星花梦路天空雨云海树春夏秋冬心飞鸟草林远近石蓝白夜暖彩田笑']: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    const cells=Array.from({length:p.size*p.size},()=>alphabet[Math.floor(random()*alphabet.length)]);
    path.forEach((i,k)=>cells[i]=letters[k]);
    return {...p,cells,solution:path};
  }
  const puzzles={en:en.map((_,i)=>generate('en',i)),zh:zh.map((_,i)=>generate('zh',i))};
  const api={puzzles,solve,adjacent,clues};if(typeof module!=='undefined')module.exports=api;else root.Trails=api;
})(globalThis);
