// node shot.mjs out.png W H lang script…  : opens the real page in Chromium
import {chromium} from 'playwright-core';
import http from 'http';import fs from 'fs';import path from 'path';
const root=new URL('../game/',import.meta.url).pathname;
export async function openGame({W=390,H=844,lang='zh-CN',dpr=2,saved,url}={}){
  const srv=http.createServer((q,r)=>{const f=root+(q.url==='/'?'index.html':path.basename(q.url));r.setHeader('content-type',{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'}[path.extname(f)]||'text/plain');fs.existsSync(f)?r.end(fs.readFileSync(f)):(r.statusCode=404,r.end())}).listen(0);
  const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=swiftshader','--disable-gpu']});
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:dpr,locale:lang,hasTouch:true,isMobile:W<700});await c.route(/fonts\.g/,r=>r.abort());
  const p=await c.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&errors.push(m.text()));
  if(saved)await p.addInitScript(s=>{if(!localStorage.getItem('space-queue-v1'))localStorage.setItem('space-queue-v1',JSON.stringify(s))},saved);
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);return{p,errors,close:async()=>{await b.close();srv.close()}}}
