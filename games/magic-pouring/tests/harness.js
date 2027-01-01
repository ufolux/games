// Runs the real game files in jsdom with a real 2D canvas and a clock that the test drives.
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'../game');
exports.start=function({W=393,H=851,dpr=2,lang='zh-CN',saved,calm=false,blank=false}={}){
  const html=fs.readFileSync(root+'/index.html','utf8').replace(/<script src=.*?<\/script>/g,'').replace(/<link.*?>/g,'');
  const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://game.test/',pretendToBeVisual:false});const w=dom.window;
  let now=1000,q=[],timers=[],id=1;
  w.innerWidth=W;w.innerHeight=H;w.devicePixelRatio=dpr;
  Object.defineProperty(w,'innerWidth',{value:W,configurable:true});Object.defineProperty(w,'innerHeight',{value:H,configurable:true});Object.defineProperty(w,'devicePixelRatio',{value:dpr,configurable:true});
  Object.defineProperty(w.navigator,'language',{value:lang});w.matchMedia=()=>({matches:calm,addEventListener(){}});
  w.requestAnimationFrame=f=>{q.push(f);return id++};w.performance.now=()=>now;
  w.setTimeout=(f,ms)=>{timers.push({f,at:now+(ms||0),id:++id});return id};w.clearTimeout=i=>{timers=timers.filter(t=>t.id!==i)};
  const real=new Map(),proto=w.HTMLCanvasElement.prototype;
  const get=c=>{if(!real.has(c)||real.get(c).width!==c.width||real.get(c).height!==c.height)real.set(c,createCanvas(c.width,c.height));return real.get(c)};
  const grad={addColorStop(){}},nop=()=>grad;proto.getContext=function(){const el=this;if(blank)return new Proxy({}, {get:()=>nop,set:()=>true});return new Proxy({}, {get:(_,k)=>{const x=get(el).getContext('2d');if(k==='drawImage')return (i,...a)=>x.drawImage(get(i),...a);const v=x[k];return typeof v==='function'?v.bind(x):v},set:(_,k,v)=>{get(el).getContext('2d')[k]=v;return true}})};
  w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};
  if(saved)w.localStorage.setItem('magic-pouring',JSON.stringify(saved));
  const errors=[];w.addEventListener('error',e=>errors.push(e.message));
  for(const f of ['lang','logic','levels','glass','sound','scene','game'])w.eval(fs.readFileSync(`${root}/${f}.js`,'utf8'));
  const api={w,errors,doc:w.document,
    run(ms){for(const end=now+ms;now<end;){now+=16;const f=q;q=[];f.forEach(x=>x(now));const due=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);due.forEach(t=>t.f())}},
    idle:()=>q.length===0,
    tap(i){w.document.querySelector(`#spots [data-i="${i}"]`).click()},
    click(s){w.document.querySelector(s).click()},
    shot(f){fs.writeFileSync(f,get(w.document.getElementById('board')).toBuffer('image/png'))}};
  return api;
};
