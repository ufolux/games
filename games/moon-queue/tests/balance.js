// A bot plays each station: it buys the cheapest useful thing, sometimes badly. Prints when things open.
const {Game,UPS,UNITS,CREW,CREW_COST}=require('../game/sim.js');
const reach=+process.argv[2]||.5;let crew={},gems=0;
for(let s=0;s<3;s++){const g=new Game(s,null,crew);let log=[],t=0,next=0,idle=0,last=0,gapMax=0,lastBuy=0;
  while(!g.done()&&t<3600*2){g.step(.05);t+=.05;g.events.length=0;
    if(t>next){next=t+2+Math.random()*3;
      gems+=g.claim();const c=CREW.slice().sort((a,b)=>(crew[a]||0)-(crew[b]||0))[0];if((crew[c]||0)<5&&gems>=CREW_COST[crew[c]||0]){gems-=CREW_COST[crew[c]||0];crew[c]=(crew[c]||0)+1}
      const u=g.nextUnits().sort((a,b)=>a.cost-b.cost)[0];
      if(u&&g.buyUnit(u.id)){log.push(`${u.id}@${(t/60).toFixed(1)} (${g.rateNow()}/min)`);gapMax=Math.max(gapMax,t-last);last=t;lastBuy=t}
      const k=Object.keys(UPS).filter(k=>g.up[k]<UPS[k].max&&(UPS[k].tab<2||g.shopOn.some(x=>x)||k==='vip')&&g.upCost(k)<(u?g.unitCost(u)*reach:1e18)).sort((a,b)=>g.upCost(a)-g.upCost(b))[0];
      if(k&&g.buyUp(k))lastBuy=t}}
  console.log(g.S.id,(t/60).toFixed(1)+'min',log.join('  '));console.log('  ups',JSON.stringify(g.up),'launch',g.stat.launch,'pax',g.stat.pax,'rate',g.rateNow(),'queues',g.st.map(x=>x.list.length+'/'+x.d.cap).join(' '),'onfloor',g.pax.length,'gems',gems,'maxgap',gapMax.toFixed(0))}
