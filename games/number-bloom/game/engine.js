(function(root) {
  'use strict';
  const COLS=7, ROWS=9, LEVELS=18;
  const stages=Array.from({length:LEVELS},(_,i)=>({target:5+Math.floor(i/2)+(i%2===0?1:0), moves:33+Math.floor(i/3)*3, base:1+Math.floor(i/2), goal:i%2===0?'tile':'score'}));
  function rng(seed){let n=seed>>>0||1;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};}
  function random(state){state.seed=(state.seed^state.seed<<13)>>>0;state.seed=(state.seed^state.seed>>>17)>>>0;state.seed=(state.seed^state.seed<<5)>>>0;return state.seed/4294967296;}
  function tile(state){const base=state.mode==='endless'?Math.max(1,Math.max(...state.cells.map(c=>c?c.e:1))-5):stages[state.level-1].base;
    const n=random(state);return {e:base+(n<.42?0:n<.76?1:n<.94?2:3),id:++state.uid};}
  function neighbors(i){const x=i%COLS,y=Math.floor(i/COLS);return [x>0?i-1:-1,x<COLS-1?i+1:-1,y>0?i-COLS:-1,y<ROWS-1?i+COLS:-1].filter(n=>n>=0);}
  function group(cells,i){if(!cells[i])return [];const found=new Set([i]), queue=[i];while(queue.length){const p=queue.shift();for(const n of neighbors(p))if(!found.has(n)&&cells[n]&&cells[n].e===cells[i].e){found.add(n);queue.push(n);}}return [...found];}
  function groups(cells){const seen=new Set(), out=[];for(let i=0;i<cells.length;i++){if(seen.has(i))continue;const g=group(cells,i);g.forEach(n=>seen.add(n));if(g.length>=2)out.push(g);}return out;}
  function make(mode='stages',level=1,seed=Date.now()>>>0){level=Math.max(1,Math.min(LEVELS,level));const state={mode,level,seed:seed||1,uid:0,cells:[],score:0,moves:mode==='endless'?null:stages[level-1].moves,turn:0,undo:2,hint:3,shuffle:2,history:null,peak:1};for(let i=0;i<COLS*ROWS;i++)state.cells.push(tile(state));ensure(state);state.peak=Math.max(...state.cells.map(c=>c.e));return state;}
  function ensure(state){if(groups(state.cells).length===0)state.cells[1].e=state.cells[0].e;}
  function snapshot(s){const clone=JSON.parse(JSON.stringify(s));clone.history=null;return clone;}
  function goalScore(state){return (2**stages[state.level-1].target)*(28+Math.floor(state.level/3));}
  function result(state){if(state.mode==='endless')return null;const stage=stages[state.level-1];return (stage.goal==='tile'&&state.peak>=stage.target)||(stage.goal==='score'&&state.score>=goalScore(state))?'win':state.moves<=0?'lose':null;}
  function merge(state,i){if(result(state))return null;const g=group(state.cells,i);if(g.length<2)return null;
    state.history=snapshot(state);const e=state.cells[i].e+1;const gain=2**e*g.length;const removed=g.filter(n=>n!==i).map(n=>state.cells[n].id);const origin=state.cells[i].id;
    const next={e,id:origin};for(const n of g)state.cells[n]=null;state.cells[i]=next;
    for(let x=0;x<COLS;x++){let stack=[];for(let y=ROWS-1;y>=0;y--){const c=state.cells[y*COLS+x];if(c)stack.push(c);}for(let y=ROWS-1;y>=0;y--)state.cells[y*COLS+x]=stack.length?stack.shift():tile(state);}
    state.score+=gain;state.turn++;if(state.moves!==null)state.moves--;state.peak=Math.max(state.peak,e);ensure(state);
    return {gain,e,removed,origin,group:g};
  }
  function undo(state){if(!state.history||!state.undo)return null;const old=state.history;old.undo=state.undo-1;old.hint=state.hint;old.shuffle=state.shuffle;old.history=null;return old;}
  function shuffle(state){if(!state.shuffle||result(state))return false;state.history=snapshot(state);for(let i=state.cells.length-1;i>0;i--){const j=Math.floor(random(state)*(i+1));[state.cells[i],state.cells[j]]=[state.cells[j],state.cells[i]];}state.shuffle--;ensure(state);return true;}
  function hint(state){if(!state.hint||result(state))return [];const gs=groups(state.cells).sort((a,b)=>state.cells[b[0]].e-state.cells[a[0]].e||b.length-a.length);if(!gs.length)return [];state.hint--;return gs[0];}
  const api={COLS,ROWS,LEVELS,stages,group,groups,make,merge,undo,shuffle,hint,result,goalScore};if(typeof module!=='undefined')module.exports=api;else root.Bloom=api;
})(typeof window==='undefined'?globalThis:window);
