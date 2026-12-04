/* ============================================================
   ZION FX · real insert plug-ins for every channel strip (Web Audio)
   Channel EQ · Compressor · Limiter · Gain · Overdrive · Bitcrusher
   Chorus · Tremolo / Auto Pan · Tape Delay · ChromaVerb
   create(ctx,type,params) → {in,out,set(k,v),bypass(on),kill()}
   ============================================================ */
(function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dB=d=>Math.pow(10,d/20);
// param spec: [key,label,min,max,default,unit,(log)]
const DEFS={
 'Channel EQ':{cat:'EQ',col:'#4FC3FF',p:[['hpf','Low Cut',20,800,20,'Hz',1],['lowG','Low',-15,15,0,'dB'],['midF','Mid Freq',150,8000,1000,'Hz',1],['midG','Mid',-15,15,0,'dB'],['midQ','Mid Q',.3,8,1,'x'],['highG','High',-15,15,0,'dB'],['out','Gain',-24,12,0,'dB']]},
 'Compressor':{cat:'Dynamics',col:'#FFC928',p:[['thr','Threshold',-60,0,-18,'dB'],['ratio','Ratio',1,20,4,':1'],['att','Attack',.001,.2,.01,'s',1],['rel','Release',.02,1.5,.2,'s',1],['make','Make-up',0,24,4,'dB']]},
 'Limiter':{cat:'Dynamics',col:'#FF8A1F',p:[['gain','Gain',0,18,3,'dB'],['ceil','Ceiling',-12,0,-.3,'dB'],['rel','Release',.01,.5,.08,'s',1]]},
 'Gain':{cat:'Utility',col:'#9BA89E',p:[['gain','Gain',-30,24,0,'dB'],['phase','Phase invert',0,1,0,'sw'],['width','Stereo width',0,2,1,'x']]},
 'Overdrive':{cat:'Distortion',col:'#FF3434',p:[['drive','Drive',0,1,.4,''],['tone','Tone',500,12000,4000,'Hz',1],['out','Output',-24,6,-4,'dB'],['mix','Mix',0,1,1,'']]},
 'Bitcrusher':{cat:'Distortion',col:'#C77DFF',p:[['bits','Resolution',2,16,8,'bit'],['drive','Drive',0,1,.2,''],['tone','Tone',800,16000,9000,'Hz',1],['mix','Mix',0,1,.6,'']]},
 'Chorus':{cat:'Modulation',col:'#2EE6C8',p:[['rate','Rate',.05,6,.6,'Hz',1],['depth','Depth',0,1,.5,''],['mix','Mix',0,1,.45,'']]},
 'Tremolo':{cat:'Modulation',col:'#00FF85',p:[['rate','Rate',.1,16,4,'Hz',1],['depth','Depth',0,1,.6,''],['pan','Auto Pan',0,1,0,'']]},
 'Tape Delay':{cat:'Delay',col:'#8270FF',p:[['time','Time',.03,1.5,.375,'s',1],['fb','Feedback',0,.95,.4,''],['tone','Tone',500,10000,3000,'Hz',1],['mix','Mix',0,1,.3,''],['sync','Sync to BPM',0,1,1,'sw']]},
 'ChromaVerb':{cat:'Reverb',col:'#FF5FA2',p:[['size','Size',.3,8,2.5,'s',1],['pre','Pre-delay',0,.2,.02,'s'],['damp','Damping',1000,16000,7000,'Hz',1],['mix','Mix',0,1,.3,'']]},
 'Zion Pulse':{cat:'Zion',col:'#FF3FA4',zion:1,idea:'Draw a volume shape that pumps in time with the beat (sidechain and stutter).',p:[['rate','Rate',0,4,2,'div'],['depth','Depth',0,1,.85,''],['smooth','Smooth',0,1,.35,''],['mix','Mix',0,1,1,'']]},
 'Zion Space':{cat:'Zion',col:'#7C5CFF',zion:1,idea:'Big reverb with tempo echoes feeding into it.',p:[['size','Size',.5,10,3.5,'s',1],['pre','Pre-delay',0,.25,.03,'s'],['damp','Tone',1000,16000,6000,'Hz',1],['echo','Echo',0,1,.35,''],['time','Echo time',0,4,1,'div2'],['fb','Feedback',0,.9,.45,''],['mix','Mix',0,1,.35,'']]},
 'Zion Dust':{cat:'Zion',col:'#E8B04A',zion:1,idea:'Vinyl crackle, tape hiss and warble for an old-record feel.',p:[['crackle','Crackle',0,1,.4,''],['hiss','Hiss',0,1,.15,''],['wow','Wow',0,1,.3,''],['tone','Tone',800,14000,5500,'Hz',1],['mix','Mix',0,1,1,'']]}};
const ORDER=['Zion Pulse','Zion Space','Zion Dust','Channel EQ','Compressor','Limiter','Gain','Overdrive','Bitcrusher','Chorus','Tremolo','Tape Delay','ChromaVerb'];
const PDIV=[['1 bar',4],['1/2',2],['1/4',1],['1/8',.5],['1/16',.25]],SDIV=[['1/2',2],['1/4',1],['1/8 dot',.75],['1/8',.5],['1/16',.25]];
const DUCK=[0,.22,.45,.65,.8,.9,.96,1,1,1,1,1,1,1,1,1];
function fmtDiv(u,v){const L=u==='div'?PDIV:SDIV;return (L[clamp(Math.round(v),0,L.length-1)]||L[0])[0]}
function defaults(type){const o={};DEFS[type].p.forEach(p=>o[p[0]]=p[4]);if(type==='Zion Pulse')o.curve=DUCK.slice();return o}
const PRESETS={
 'Zion Pulse':[['Sidechain Duck',{rate:2,depth:.85,smooth:.35,curve:DUCK}],['Hard Pump',{rate:2,depth:1,smooth:.15,curve:[0,0,.3,.6,.85,1,1,1,1,1,1,1,1,1,1,1]}],['Stutter 1/16',{rate:3,depth:1,smooth:.05,curve:[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0]}],['Trance Gate',{rate:0,depth:1,smooth:.08,curve:[1,1,0,1,1,0,1,0,1,1,0,1,0,1,1,0]}],['Slow Swell',{rate:0,depth:.9,smooth:1,curve:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1,1,1,.6,.2]}],['Heartbeat',{rate:1,depth:.8,smooth:.4,curve:[1,.3,1,.2,0,0,0,0,0,0,0,0,0,0,0,0]}]],
 'Zion Space':[['Dub Chamber',{size:3,pre:.02,damp:5000,echo:.5,time:2,fb:.55,mix:.35}],['Cathedral',{size:8,pre:.05,damp:5000,echo:.1,time:1,fb:.3,mix:.45}],['Astral Echo',{size:5,pre:.04,damp:7000,echo:.8,time:2,fb:.7,mix:.4}],['Small Glow',{size:1,pre:.005,damp:9000,echo:.2,time:3,fb:.3,mix:.2}]],
 'Zion Dust':[['Dusty Vinyl',{crackle:.5,hiss:.2,wow:.3,tone:5000,mix:1}],['Old Radio',{crackle:.3,hiss:.4,wow:.1,tone:2500,mix:1}],['Warped Tape',{crackle:.1,hiss:.15,wow:.9,tone:7000,mix:1}],['Light Dust',{crackle:.2,hiss:.05,wow:.12,tone:9000,mix:1}]],
 'Channel EQ':[['Vocal Air',{hpf:90,lowG:-2,midF:3000,midG:2,highG:4}],['808 Clean Low',{hpf:30,lowG:3,midF:400,midG:-4,highG:-3}],['Lo-Fi Phone',{hpf:500,lowG:-10,midF:1500,midG:6,midQ:1.5,highG:-12}],['Warm Keys',{hpf:60,lowG:2,midF:2500,midG:-2,highG:-3}]],
 'Compressor':[['Gentle Glue',{thr:-14,ratio:2,att:.03,rel:.25,make:2}],['Vocal Upfront',{thr:-22,ratio:4,att:.005,rel:.12,make:6}],['Drum Smash',{thr:-35,ratio:12,att:.002,rel:.08,make:10}],['808 Control',{thr:-18,ratio:5,att:.02,rel:.2,make:4}]],
 'Limiter':[['Safe',{gain:2,ceil:-1,rel:.1}],['Loud',{gain:8,ceil:-.3,rel:.06}],['Master Polish',{gain:4,ceil:-1,rel:.08}]],
 'Gain':[['Unity',{gain:0,phase:0,width:1}],['Mono Low',{width:0}],['Wide',{width:1.6}]],
 'Overdrive':[['Warm Tape',{drive:.2,tone:6000,out:-2,mix:.5}],['Crunch',{drive:.55,tone:4000,out:-6,mix:1}],['Fuzz',{drive:.95,tone:2500,out:-10,mix:1}]],
 'Bitcrusher':[['Lo-Fi 12',{bits:12,drive:.1,tone:9000,mix:.5}],['Retro 8',{bits:8,drive:.2,tone:7000,mix:.7}],['Destroy',{bits:4,drive:.5,tone:5000,mix:1}]],
 'Chorus':[['Subtle Width',{rate:.4,depth:.35,mix:.3}],['Dreamy',{rate:.9,depth:.7,mix:.5}],['Wobble',{rate:3,depth:.9,mix:.5}]],
 'Tremolo':[['Rhodes Trem',{rate:4.5,depth:.4,pan:0}],['Auto Pan',{rate:2,depth:0,pan:.8}],['Chop',{rate:8,depth:1,pan:0}]],
 'Tape Delay':[['Dub Echo',{time:.375,fb:.65,tone:2200,mix:.35,sync:1}],['Slap',{time:.09,fb:.1,tone:5000,mix:.25,sync:0}],['Long Echo',{time:.75,fb:.5,tone:3500,mix:.3,sync:1}]],
 'ChromaVerb':[['Room',{size:.8,pre:.005,damp:8000,mix:.2}],['Hall',{size:3,pre:.03,damp:6000,mix:.3}],['Infinite',{size:8,pre:.08,damp:4000,mix:.5}]]};
let NB=null;function noiseB(c){if(NB&&NB.sampleRate===c.sampleRate)return NB;const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB=b}
function crackB(c){const n=c.sampleRate*3,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++){if(Math.random()<.00035){const a=(Math.random()*.8+.2)*(Math.random()<.1?1:.35),L=4+Math.floor(Math.random()*40);for(let j=0;j<L&&i+j<n;j++)d[i+j]+=a*(Math.random()*2-1)*Math.exp(-j/(L/3))}}}return b}
function ir(c,sec,damp){const n=Math.max(1,Math.floor(c.sampleRate*sec)),b=c.createBuffer(2,n,c.sampleRate);const k=Math.exp(-1/(c.sampleRate/(damp/2.5)*0+1));
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0;const a=clamp(damp/20000,.05,.98);for(let i=0;i<n;i++){const t=i/c.sampleRate;lp=lp*(1-a)+(Math.random()*2-1)*a;d[i]=lp*Math.pow(1-t/sec,2.2)*(t<.01?t/.01:1)}}return b}
function curveDrive(amt){const k=amt*80,n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=k?Math.tanh(x*(1+k))/Math.tanh(1+k):x}return cv}
function curveBits(bits,drive){const n=4096,cv=new Float32Array(n),st=Math.pow(2,Math.round(bits)-1);for(let i=0;i<n;i++){let x=i/(n-1)*2-1;x=Math.tanh(x*(1+drive*6))/Math.tanh(1+drive*6);cv[i]=Math.round(x*st)/st}return cv}
function create(c,type,P,bpm){P=Object.assign(defaults(type),P||{});const inp=c.createGain(),out=c.createGain(),dry=c.createGain(),wet=c.createGain(),bp=c.createGain(),act=c.createGain();
  inp.connect(dry);dry.connect(act);wet.connect(act);act.connect(out);bp.gain.value=0;inp.connect(bp);bp.connect(out);
  const nodes={};let set=()=>{};const T=()=>c.currentTime;
  const mixer=m=>{dry.gain.setTargetAtTime(1-m,T(),.02);wet.gain.setTargetAtTime(m,T(),.02)};
  switch(type){
   case'Channel EQ':{const h=c.createBiquadFilter(),l=c.createBiquadFilter(),m=c.createBiquadFilter(),hi=c.createBiquadFilter(),g=c.createGain();h.type='highpass';l.type='lowshelf';l.frequency.value=110;m.type='peaking';hi.type='highshelf';hi.frequency.value=8000;
     inp.connect(h);h.connect(l);l.connect(m);m.connect(hi);hi.connect(g);g.connect(wet);dry.gain.value=0;wet.gain.value=1;Object.assign(nodes,{h,l,m,hi,g});
     set=(k,v)=>{const t=T();if(k==='hpf')h.frequency.setTargetAtTime(v,t,.02);if(k==='lowG')l.gain.setTargetAtTime(v,t,.02);if(k==='midF')m.frequency.setTargetAtTime(v,t,.02);if(k==='midG')m.gain.setTargetAtTime(v,t,.02);if(k==='midQ')m.Q.setTargetAtTime(v,t,.02);if(k==='highG')hi.gain.setTargetAtTime(v,t,.02);if(k==='out')g.gain.setTargetAtTime(dB(v),t,.02)};break}
   case'Compressor':{const k=c.createDynamicsCompressor(),g=c.createGain();inp.connect(k);k.connect(g);g.connect(wet);dry.gain.value=0;wet.gain.value=1;k.knee.value=6;nodes.k=k;
     set=(n,v)=>{const t=T();if(n==='thr')k.threshold.setTargetAtTime(v,t,.02);if(n==='ratio')k.ratio.setTargetAtTime(v,t,.02);if(n==='att')k.attack.setTargetAtTime(v,t,.02);if(n==='rel')k.release.setTargetAtTime(v,t,.02);if(n==='make')g.gain.setTargetAtTime(dB(v),t,.02)};break}
   case'Limiter':{const pre=c.createGain(),k=c.createDynamicsCompressor(),post=c.createGain();k.ratio.value=20;k.knee.value=0;k.attack.value=.002;inp.connect(pre);pre.connect(k);k.connect(post);post.connect(wet);dry.gain.value=0;wet.gain.value=1;nodes.k=k;
     set=(n,v)=>{const t=T();if(n==='gain')pre.gain.setTargetAtTime(dB(v),t,.02);if(n==='ceil'){k.threshold.setTargetAtTime(v-1,t,.02);post.gain.setTargetAtTime(dB(Math.min(0,v)),t,.02)}if(n==='rel')k.release.setTargetAtTime(v,t,.02)};break}
   case'Gain':{const g=c.createGain(),sp=c.createChannelSplitter(2),mg=c.createChannelMerger(2),mid=c.createGain(),L=c.createGain(),R=c.createGain(),sL=c.createGain(),sR=c.createGain();
     inp.connect(g);g.connect(sp);sp.connect(L,0);sp.connect(R,1);L.connect(mg,0,0);R.connect(mg,0,1);// width: cross-feed
     sp.connect(sL,0);sp.connect(sR,1);sL.connect(mg,0,1);sR.connect(mg,0,0);mg.connect(wet);dry.gain.value=0;wet.gain.value=1;let ph=1,w=1;
     const upd=()=>{const a=(1+w)/2*ph,b=(1-w)/2*ph;L.gain.value=a;R.gain.value=a;sL.gain.value=b;sR.gain.value=b};upd();
     set=(n,v)=>{if(n==='gain')g.gain.setTargetAtTime(dB(v),T(),.02);if(n==='phase'){ph=v>=.5?-1:1;upd()}if(n==='width'){w=v;upd()}};break}
   case'Overdrive':{const sh=c.createWaveShaper(),lp=c.createBiquadFilter(),g=c.createGain();sh.oversample='4x';lp.type='lowpass';inp.connect(sh);sh.connect(lp);lp.connect(g);g.connect(wet);
     set=(n,v)=>{if(n==='drive')sh.curve=curveDrive(v);if(n==='tone')lp.frequency.setTargetAtTime(v,T(),.02);if(n==='out')g.gain.setTargetAtTime(dB(v),T(),.02);if(n==='mix')mixer(v)};break}
   case'Bitcrusher':{const sh=c.createWaveShaper(),lp=c.createBiquadFilter();lp.type='lowpass';inp.connect(sh);sh.connect(lp);lp.connect(wet);let b=P.bits,d=P.drive;
     set=(n,v)=>{if(n==='bits'){b=v;sh.curve=curveBits(b,d)}if(n==='drive'){d=v;sh.curve=curveBits(b,d)}if(n==='tone')lp.frequency.setTargetAtTime(v,T(),.02);if(n==='mix')mixer(v)};break}
   case'Chorus':{const d1=c.createDelay(.05),d2=c.createDelay(.05),o1=c.createOscillator(),o2=c.createOscillator(),g1=c.createGain(),g2=c.createGain(),pL=c.createStereoPanner(),pR=c.createStereoPanner();pL.pan.value=-.7;pR.pan.value=.7;
     d1.delayTime.value=.014;d2.delayTime.value=.019;o1.connect(g1);g1.connect(d1.delayTime);o2.connect(g2);g2.connect(d2.delayTime);o2.frequency.value=0;inp.connect(d1);inp.connect(d2);d1.connect(pL);d2.connect(pR);pL.connect(wet);pR.connect(wet);o1.start();o2.start();nodes.osc=[o1,o2];
     set=(n,v)=>{if(n==='rate'){o1.frequency.value=v;o2.frequency.value=v*1.27}if(n==='depth'){g1.gain.value=.004*v;g2.gain.value=.005*v}if(n==='mix')mixer(v)};break}
   case'Tremolo':{const g=c.createGain(),pn=c.createStereoPanner(),o=c.createOscillator(),dg=c.createGain(),pg=c.createGain();o.connect(dg);dg.connect(g.gain);o.connect(pg);pg.connect(pn.pan);inp.connect(g);g.connect(pn);pn.connect(wet);dry.gain.value=0;wet.gain.value=1;o.start();nodes.osc=[o];let dep=P.depth;
     set=(n,v)=>{if(n==='rate')o.frequency.value=v;if(n==='depth'){dep=v;g.gain.value=1-v/2;dg.gain.value=v/2}if(n==='pan')pg.gain.value=v};break}
   case'Tape Delay':{const dl=c.createDelay(4),fb=c.createGain(),lp=c.createBiquadFilter(),hp=c.createBiquadFilter();lp.type='lowpass';hp.type='highpass';hp.frequency.value=120;inp.connect(dl);dl.connect(lp);lp.connect(hp);hp.connect(fb);fb.connect(dl);hp.connect(wet);dry.gain.value=1;
     let time=P.time,sync=P.sync;const upd=()=>{const bt=60/(bpm||90);let tt=time;if(sync>=.5){const opts=[bt/4,bt/3,bt/2,bt*2/3,bt*.75,bt,bt*1.5,bt*2];tt=opts.reduce((a,b)=>Math.abs(b-time)<Math.abs(a-time)?b:a)}dl.delayTime.setTargetAtTime(clamp(tt,.01,3.9),T(),.05)};
     set=(n,v)=>{if(n==='time'){time=v;upd()}if(n==='sync'){sync=v;upd()}if(n==='fb')fb.gain.setTargetAtTime(v,T(),.02);if(n==='tone')lp.frequency.setTargetAtTime(v,T(),.02);if(n==='mix'){wet.gain.setTargetAtTime(v,T(),.02);dry.gain.value=1}};nodes.bpm=b=>{bpm=b;upd()};break}
   case'ChromaVerb':{const pre=c.createDelay(1),cv=c.createConvolver(),lp=c.createBiquadFilter();lp.type='lowpass';inp.connect(pre);pre.connect(cv);cv.connect(lp);lp.connect(wet);let size=P.size,damp=P.damp;cv.buffer=ir(c,size,damp);
     set=(n,v)=>{if(n==='size'){size=v;clearTimeout(nodes.t);nodes.t=setTimeout(()=>{cv.buffer=ir(c,size,damp)},120)}if(n==='pre')pre.delayTime.setTargetAtTime(v,T(),.02);if(n==='damp'){damp=v;lp.frequency.setTargetAtTime(v,T(),.02)}if(n==='mix')mixer(v)};break}}
  if(type==='Zion Pulse'){const g=c.createGain();g.gain.value=0;inp.connect(g);g.connect(wet);let curve=(P.curve||DUCK).slice(),rate=P.rate,depth=P.depth,smooth=P.smooth,t0=0,src=null,buf=null,L=1;
     const SR=Math.max(3000,Math.min(c.sampleRate,12000));
     const build=()=>{const beats=PDIV[clamp(Math.round(rate),0,4)][1];L=beats*60/(bpm||90);const n=Math.max(64,Math.round(L*SR));buf=c.createBuffer(1,n,SR);const d=buf.getChannelData(0),w=Math.max(.04,smooth);
       for(let i=0;i<n;i++){const pos=i/n*16,i0=Math.floor(pos)%16,i1=(i0+1)%16,fr=pos-Math.floor(pos);let v=curve[i0];if(fr>1-w){let x=(fr-(1-w))/w;x=x*x*(3-2*x);v=curve[i0]+(curve[i1]-curve[i0])*x}d[i]=1-depth+depth*clamp(v,0,1)}};
     const restart=()=>{if(!buf)build();const old=src;src=c.createBufferSource();src.buffer=buf;src.loop=true;src.connect(g.gain);const when=Math.max(T()+.005,0);let off=((when-t0)/L)%1;if(off<0)off+=1;src.start(when,off*L);if(old)try{old.stop(when)}catch(e){}};
     let pend=0;const later=()=>{if(pend)return;pend=1;Promise.resolve().then(()=>{pend=0;build();restart()})};
     nodes.sync=t=>{t0=t||0;build();restart()};nodes.bpm=b=>{bpm=b;build();restart()};nodes.phase=()=>{const x=((T()-t0)/L)%1;return x<0?x+1:x};nodes.curve=()=>curve;nodes.stop=()=>{if(src)try{src.stop()}catch(e){}};
     set=(n,v)=>{if(n==='rate'){rate=v;later()}if(n==='depth'){depth=v;later()}if(n==='smooth'){smooth=v;later()}if(n==='curve'&&Array.isArray(v)){curve=v.slice(0,16);while(curve.length<16)curve.push(1);later()}if(n==='mix')mixer(v)}}
  if(type==='Zion Space'){const pre=c.createDelay(1),cv=c.createConvolver(),lp=c.createBiquadFilter(),eg=c.createGain(),dl=c.createDelay(4),fb=c.createGain(),elp=c.createBiquadFilter(),eo=c.createGain();lp.type='lowpass';elp.type='lowpass';elp.frequency.value=3500;
     inp.connect(pre);pre.connect(cv);cv.connect(lp);lp.connect(wet);inp.connect(eg);eg.connect(dl);dl.connect(elp);elp.connect(fb);fb.connect(dl);elp.connect(eo);eo.connect(wet);elp.connect(pre);eo.gain.value=.8;let size=P.size,damp=P.damp,time=P.time;cv.buffer=ir(c,size,damp);
     const upd=()=>{const bt=60/(bpm||90);dl.delayTime.setTargetAtTime(clamp(SDIV[clamp(Math.round(time),0,4)][1]*bt,.02,3.9),T(),.05)};nodes.bpm=b=>{bpm=b;upd()};nodes.size=()=>size;
     set=(n,v)=>{if(n==='size'){size=v;clearTimeout(nodes.t);nodes.t=setTimeout(()=>{cv.buffer=ir(c,size,damp)},120)}if(n==='pre')pre.delayTime.setTargetAtTime(v,T(),.02);if(n==='damp'){damp=v;lp.frequency.setTargetAtTime(v,T(),.02);elp.frequency.setTargetAtTime(Math.min(v,6000),T(),.02)}if(n==='echo')eg.gain.setTargetAtTime(v,T(),.02);if(n==='time'){time=v;upd()}if(n==='fb')fb.gain.setTargetAtTime(v,T(),.02);if(n==='mix'){dry.gain.setTargetAtTime(1,T(),.02);wet.gain.setTargetAtTime(v*1.4,T(),.02)}}}
  if(type==='Zion Dust'){const dl=c.createDelay(.1),lp=c.createBiquadFilter(),hp=c.createBiquadFilter(),o1=c.createOscillator(),o2=c.createOscillator(),w1=c.createGain(),w2=c.createGain();dl.delayTime.value=.012;lp.type='lowpass';hp.type='highpass';hp.frequency.value=45;
     o1.frequency.value=.55;o2.frequency.value=6.3;o1.connect(w1);o2.connect(w2);w1.connect(dl.delayTime);w2.connect(dl.delayTime);inp.connect(dl);dl.connect(lp);lp.connect(hp);hp.connect(wet);
     const cr=c.createBufferSource(),crG=c.createGain(),crF=c.createBiquadFilter(),hs=c.createBufferSource(),hsF=c.createBiquadFilter(),hsG=c.createGain();cr.buffer=crackB(c);cr.loop=true;crF.type='highpass';crF.frequency.value=900;cr.connect(crF);crF.connect(crG);crG.connect(wet);
     hs.buffer=noiseB(c);hs.loop=true;hsF.type='bandpass';hsF.frequency.value=5000;hsF.Q.value=.4;hs.connect(hsF);hsF.connect(hsG);hsG.connect(wet);[o1,o2,cr,hs].forEach(o=>o.start());nodes.osc=[o1,o2,cr,hs];
     set=(n,v)=>{const t=T();if(n==='crackle')crG.gain.setTargetAtTime(v*.35,t,.03);if(n==='hiss')hsG.gain.setTargetAtTime(v*.025,t,.03);if(n==='wow'){w1.gain.setTargetAtTime(v*.0025,t,.03);w2.gain.setTargetAtTime(v*.00025,t,.03)}if(n==='tone')lp.frequency.setTargetAtTime(v,t,.02);if(n==='mix')mixer(v)}}
  Object.entries(P).forEach(([k,v])=>set(k,v));
  let an=null;if(!(typeof OfflineAudioContext!=='undefined'&&c instanceof OfflineAudioContext)){an=c.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.6;out.connect(an)}
  const fx={type,in:inp,out,an,set(k,v){fx.P[k]=v;set(k,v)},P,nodes,bypass(on){fx.off=!!on;bp.gain.setTargetAtTime(on?1:0,T(),.01);act.gain.setTargetAtTime(on?0:1,T(),.01)},kill(){try{inp.disconnect();out.disconnect()}catch(e){}if(nodes.stop)nodes.stop();(nodes.osc||[]).forEach(o=>{try{o.stop()}catch(e){}})}};
  return fx}
window.ZionFX={DEFS,ORDER,defaults,create,PRESETS,PDIV,SDIV,fmtDiv};
})();
