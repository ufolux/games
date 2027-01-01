// All words in both languages.
const TXT={zh:{
  title:'排队上月球',sub:'管好你的火箭站，让大家都坐上火箭',start:'开工',cont:'接着干',
  earth:'地球站',moon:'月球站',mars:'火星站',to_earth:'月球',to_moon:'火星',to_mars:'土星',
  ticket:'售票',health:'体检',suit:'装备间',gate:'登机口',lounge:'候机厅',vend:'汽水机',cafe:'咖啡厅',dome:'观星室',
  perMin:'每分钟收入',coins:'金币',gems:'宝石',tasks:'任务',settings:'设置',
  tab0:'站厅',tab1:'火箭',tab2:'商店',navRoutes:'航线',navHome:'站厅',navCrew:'员工',
  walk:'走得更快',serve:'办理更快',bus:'班车更勤',seats:'火箭座位',fare:'船票涨价',turn:'火箭回程',want:'进店几率',price:'小店涨价',vip:'贵客更多',
  lv:'{n} 级',max:'已满级',sec:'{n} 秒',seat:'{n} 座',
  tunit:'建好 {n} 处设施',tlaunch:'发射 {n} 次火箭',tup:'升级 {n} 次',tpax:'送走 {n} 位旅客',tvip:'送走 {n} 位贵客',claim:'领取',tdone:'这一站的任务全做完了',
  crewT:'员工',crewS:'用宝石升级，三个站都有效',c_ticket:'售票员豆豆',c_health:'医生圆圆',c_suit:'裁缝阿补',c_gate:'检票员滴滴',c_pilot:'机长呼呼',c_chef:'店长糖糖',
  d_fast:'{s}快 {n}%',d_pilot:'火箭回程快 {n}%',d_chef:'小店收入多 {n}%',
  routesT:'航线',built:'已建 {a}/{b}',locked:'建完{s}全部设施后开通',go:'前往',here:'在这里',openNow:'开通',
  away:'你不在的时候，火箭站赚了',take:'收下',openT:'{s}全部建好了！',openS:'新航线可以开通了：{a} → {b}',openGo:'去{s}',later:'再待一会儿',
  endT:'三座火箭站全部建好！',endS:'从地球一路排到土星，大家都上了火箭。你可以继续经营任何一站。',ok:'好',
  sound:'声音',on:'开',off:'关',lang:'语言',reset:'重新开始',resetQ:'再点一次，清空全部进度',close:'关闭',
  h1:'装备间最慢，队伍都堵在那儿。先加一台。',h2:'用金币升级，赚得更快',h3:'急的话，点一点正在办理的柜台，能催快一点',h4:'上下拖动，能看到整个站',full:'排满了',launch:'发射！'
},en:{
  title:'Moon Queue',sub:'Run your rocket station and get everyone on board',start:'Open up',cont:'Back to work',
  earth:'Earth station',moon:'Moon station',mars:'Mars station',to_earth:'Moon',to_moon:'Mars',to_mars:'Saturn',
  ticket:'Tickets',health:'Check-up',suit:'Suit room',gate:'Gate',lounge:'Lounge',vend:'Soda',cafe:'Café',dome:'Star deck',
  perMin:'Income / min',coins:'Coins',gems:'Gems',tasks:'Tasks',settings:'Settings',
  tab0:'Station',tab1:'Rocket',tab2:'Shops',navRoutes:'Routes',navHome:'Station',navCrew:'Crew',
  walk:'Faster walking',serve:'Faster service',bus:'More buses',seats:'Rocket seats',fare:'Ticket price',turn:'Rocket return',want:'Shop visits',price:'Shop prices',vip:'More VIPs',
  lv:'Lv {n}',max:'Max',sec:'{n}s',seat:'{n}',
  tunit:'Build {n} facilities',tlaunch:'Launch {n} rockets',tup:'Upgrade {n} times',tpax:'Send off {n} travellers',tvip:'Send off {n} VIPs',claim:'Claim',tdone:'All tasks here are done',
  crewT:'Crew',crewS:'Train them with gems. It counts at every station.',c_ticket:'Bean, tickets',c_health:'Dr. Dot',c_suit:'Patch, tailor',c_gate:'Beep, gate',c_pilot:'Captain Whoosh',c_chef:'Sugar, shops',
  d_fast:'{s} {n}% faster',d_pilot:'Rocket back {n}% sooner',d_chef:'Shops earn {n}% more',
  routesT:'Routes',built:'Built {a}/{b}',locked:'Opens when {s} is fully built',go:'Go',here:'You are here',openNow:'Open',
  away:'While you were away, your station earned',take:'Collect',openT:'{s} is complete!',openS:'A new route is ready: {a} to {b}',openGo:'Go to {s}',later:'Stay a bit',
  endT:'All three stations are complete!',endS:'From Earth to Saturn, everyone made it on board. You can keep running any station.',ok:'OK',
  sound:'Sound',on:'On',off:'Off',lang:'Language',reset:'Start over',resetQ:'Tap again to erase everything',close:'Close',
  h1:'The suit room is slowest and holds everyone up. Add a second pod.',h2:'Spend coins on upgrades to earn faster',h3:'In a hurry? Tap a busy desk to speed it up',h4:'Drag up and down to see the whole station',full:'Full',launch:'Lift-off!'
}};
let LANG='en';
const T=(k,v)=>(TXT[LANG][k]??k).replace(/\{(\w+)\}/g,(_,x)=>v?.[x]??'');
const num=n=>{n=Math.floor(n);const cut=(x,u)=>(x>=100?Math.floor(x):Math.floor(x*10)/10)+u;
  if(LANG==='zh')return n<1e4?String(n):n<1e8?cut(n/1e4,'万'):cut(n/1e8,'亿');
  return n<1e4?n.toLocaleString('en-US'):n<1e6?cut(n/1e3,'K'):n<1e9?cut(n/1e6,'M'):cut(n/1e9,'B')};
