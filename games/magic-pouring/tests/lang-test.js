const {start}=require('./harness');const han=/[\u3400-\u9fff]/;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
const words=g=>[...g.doc.querySelectorAll('header,footer,#tip,#spots,dialog')].map(e=>[...e.querySelectorAll('*'),e].filter(x=>!x.closest('#langs')).map(x=>[...x.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('')+(x.getAttribute('aria-label')||'')).join('|')).join('|');
const a=g=>Object.keys(g.w.LANG.TEXT.zh);
let g=start({blank:true,lang:'en-US'});ok(a(g).join()===Object.keys(g.w.LANG.TEXT.en).join(),'keys differ');
const M=g.w.MP,G=g.w.GAME,tips=new Set();const see=()=>{const t=g.doc.getElementById('tip').textContent;if(t)tips.add(t);ok(!han.test(words(g)),'Chinese left: '+(words(g).match(/.{0,12}[\u3400-\u9fff]+.{0,12}/)||[])[0]);ok(!/undefined|NaN/.test(words(g)),'undefined')};
g.run(100);see();g.click('#openLevels');g.click('#openSettings');see();
for(const m of M.solve(G.state).path){g.tap(m[0]);g.run(50);see();g.tap(m[1]);g.run(1300);see()}g.run(3000);see();console.log(g.doc.getElementById('wonTitle').textContent,'/',g.doc.getElementById('wonText').textContent);
g.click('#next');g.run(50);g.tap(-1);see();g.click('#hint');see();
// switch to Chinese and back, with a game under way; the choice is kept
const s0=JSON.stringify(G.state);g.click('[data-lang=zh]');ok(g.doc.getElementById('undo').textContent.trim()==='撤销','zh undo');ok(g.doc.documentElement.lang==='zh-CN','lang attr');ok(JSON.stringify(G.state)===s0,'state kept');
ok(JSON.parse(g.w.localStorage.getItem('magic-pouring')).lang==='zh','saved');g.click('[data-lang=en]');see();
ok(start({blank:true,lang:'zh-CN'}).doc.getElementById('hint').textContent.trim()==='提示','zh phone');
ok(start({blank:true,lang:'zh-CN',saved:{level:3,lang:'en'}}).doc.getElementById('hint').textContent.trim()==='Hint','saved en');
ok(start({blank:true,lang:'zh-CN',saved:{level:3,best:{1:7},sound:true,signs:false}}).doc.getElementById('where').textContent.startsWith('第 3 关'),'old save');
console.log([...tips],g.doc.getElementById('where').textContent,bad?bad+' problems':'all fine',g.errors);
