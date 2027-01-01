// How much each single purchase adds to income, at a few points of station one.
const {Game,UPS,UNITS}=require('../game/sim.js');
const run=(have,up)=>{let r=0;for(let k=0;k<4;k++){const g=new Game(0,{have,up});g.warm(150);const a=g.coins;for(let i=0;i<20*400;i++){g.step(.05);g.events.length=0}r+=(g.coins-a)/6.667/4}return r};
for(const [n,l] of [[0,0],[3,3],[6,7],[9,10],[12,14]].filter((x,i)=>i==process.argv[2])){const have=UNITS.filter(u=>u.id!=='ticket4').slice(0,n).map(u=>u.id),up=Object.fromEntries(Object.keys(UPS).map(k=>[k,Math.min(UPS[k].max,l>9&&k==='seats'?7:l)]));
  const b=run(have,up),o=[];
  for(const k of Object.keys(UPS)){const d=3;o.push(k+'+3 '+((run(have,{...up,[k]:up[k]+d})/b-1)*100).toFixed(0)+'%')}
  for(const u of UNITS.filter(u=>!have.includes(u.id)&&u.id!=='ticket4').slice(0,5))o.push(u.id+' '+((run([...have,u.id],up)/b-1)*100).toFixed(0)+'%');
  console.log(n,l,Math.round(b)+'/min',o.join('  '))}
