// 首页封面 480×480：沙画、吸沙的小象和空地，都用游戏自己的画面
const fs=require('fs'),H=require('./h.js'),{createCanvas}=require('@napi-rs/canvas'),{Play}=require(H.J+'play.js'),{Lot}=require(H.J+'lot.js'),g=H.make(390,780,2);g.app.open(11);let w=0;
for(let t=0;t<60*(+process.argv[2]||6);t++){g.app.tick(1/60);if(w--<0){const e=Play.bot(g.app.play.m,1,Math.random);if(e){g.ele(e);w=26}}}
const c=createCanvas(480,480),x=c.getContext('2d'),V=g.app.view;x.drawImage(g.c,0,(V.sy-16)*2,780,780,0,0,480,480);fs.writeFileSync((process.env.OUT||'.')+'/cover.webp',c.toBuffer('image/webp',88));fs.writeFileSync((process.env.OUT||'.')+'/cover.png',c.toBuffer('image/png'));
