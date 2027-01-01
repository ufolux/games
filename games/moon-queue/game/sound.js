// Small synthesized sounds, no audio files.
const Snd={on:true,ac:null,last:0,
  wake(){if(!this.ac)try{this.ac=new(window.AudioContext||window.webkitAudioContext)();this.out=this.ac.createGain();this.out.gain.value=.5;this.out.connect(this.ac.destination)}catch{}this.ac?.resume?.()},
  tone(f,t,d,v,type='sine',to){const a=this.ac,o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(this.out);o.start(s);o.stop(s+d+.02)},
  noise(t,d,v,f0,f1){const a=this.ac,n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);let x=0;for(let i=0;i<n;i++){x=x*.6+(Math.random()*2-1)*.4;c[i]=x}const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain(),w=a.currentTime+t;s.buffer=b;l.type='lowpass';l.frequency.setValueAtTime(f0,w);l.frequency.exponentialRampToValueAtTime(f1,w+d);g.gain.setValueAtTime(.0001,w);g.gain.exponentialRampToValueAtTime(v,w+d*.2);g.gain.exponentialRampToValueAtTime(.0005,w+d);s.connect(l).connect(g).connect(this.out);s.start(w)},
  play(k){if(!this.on||!this.ac||this.ac.state!=='running')return;const n=performance.now();
    if(k==='coin'){if(n-this.last<140)return;this.last=n;this.tone(1180+Math.random()*160,0,.12,.045,'triangle')}
    else if(k==='tap')this.tone(520,0,.07,.12,'triangle',760);
    else if(k==='buy'){this.tone(587,0,.1,.16,'triangle');this.tone(880,.07,.16,.15,'triangle')}
    else if(k==='no')this.tone(190,0,.12,.14,'triangle',150);
    else if(k==='build')[523,659,784,1047].forEach((f,i)=>this.tone(f,i*.08,.28,.15,'triangle'));
    else if(k==='gem')[1319,1568,2093].forEach((f,i)=>this.tone(f,i*.06,.22,.08));
    else if(k==='beep')this.tone(740,0,.11,.1,'square');
    else if(k==='launch'){this.noise(0,2.8,.5,300,1800);this.tone(70,0,2.2,.25,'sawtooth',180)}
    else if(k==='paid')[784,988,1175,1568].forEach((f,i)=>this.tone(f,i*.07,.3,.12,'triangle'));
    else if(k==='land')this.noise(0,1.8,.22,1400,200)}};
