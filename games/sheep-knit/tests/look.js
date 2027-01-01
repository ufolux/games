const {make,sheet,J}=require('./h.js'),{Gen}=require(J+'gen.js'),{Rules}=require(J+'rules.js');
const bot=(a,n)=>{for(let i=0;i<n&&a.app.U.S.left;i++){const m=Gen.pick(a.app.U.S,Gen.rng(i),2);if(!m)break;a.drag(m.f,m.i,m.cell);a.settle()}};
let a=make(390,844,1.3),o=[];a.run(.5);o.push(a.copy());a.tap('start');a.run(1.3);o.push(a.copy());bot(a,3);const m=Gen.pick(a.app.U.S,Gen.rng(1),2);a.drag(m.f,m.i,m.cell);a.run(.5);o.push(a.copy());
a.app.enter(18);a.run(.2);bot(a,9);o.push(a.copy());const q=Rules.options(a.app.U.S).find(m=>m.cell>=0&&m.rest);if(q)a.drag(q.f,q.i,q.cell,false);a.run(.2);o.push(a.copy());sheet(o,'l1');
o=[];a.app.cancel();a.app.enter(39);a.run(.3);bot(a,12);a.tap('hint');a.run(.8);o.push(a.copy());a.app.enter(0);a.run(.1);let g=0;while(a.app.U.S.left&&g++<90)bot(a,1);a.run(.8);o.push(a.copy());a.run(1.5);o.push(a.copy());
a.app.enter(32);a.run(.1);for(let s=0;s<40&&!a.app.over;s++){const u=a.app.U.S,k=Rules.options(u).filter(m=>m.cell<0)[0]||Rules.options(u)[0];if(!k)break;a.drag(k.f,k.i,k.cell);a.settle()}a.run(2);o.push(a.copy());a.app.act('home');a.app.act('pick');a.run(.1);o.push(a.copy());sheet(o,'l2');
