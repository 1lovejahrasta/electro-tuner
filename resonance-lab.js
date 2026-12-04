/* ============================================================
   ZION 3000 · RESONANCE LABORATORY
   Sound → matter → vibration → electrical signal → knowledge.
   QUESTION → GENERATE → MEASURE → COMPARE → UNDERSTAND → CREATE
   Simulated mode is always labeled. Live mode uses real inputs:
   input 1 = air mic (source), input 2 = contact / piezo mic (material).
   Findings are kept separate from personal or spiritual meaning.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* simulated material profiles: modes [frequency Hz, strength 0-1, ring time constant s] — teaching examples, not measurements */
const MAT={
 'Tibetan bowl':{modes:[[196,1,6],[540,.7,4.5],[1020,.5,3],[1650,.3,2]],floor:.02,col:'#FFC928'},
 'Wood':{modes:[[180,.9,.12],[410,.6,.08],[960,.35,.05]],floor:.12,col:'#c8894a'},
 'Metal plate':{modes:[[440,1,1.8],[1210,.8,1.4],[2350,.6,1],[3900,.4,.7]],floor:.03,col:'#8270FF'},
 'Glass':{modes:[[880,1,1.2],[2420,.6,.8],[4700,.3,.5]],floor:.03,col:'#00FF85'},
 'Water container':{modes:[[220,.7,.3],[520,.5,.25],[1300,.25,.15]],floor:.1,col:'#4FC3FF'},
 'Custom':{modes:null,floor:.05,col:'#FF3434'}};
const STAGES=['QUESTION','GENERATE','MEASURE','COMPARE','UNDERSTAND','CREATE'];
const L={mode:'sim',mat:st('rl_mat')||'Tibetan bowl',cf:st('rl_cf')?+st('rl_cf'):300,cd:st('rl_cd')?+st('rl_cd'):1.5,
  f0:60,f1:6000,amp:.3,dur:6,stage:0,sweeping:false,res:null,prev:null,decay:null,live:null,cap:null,lastWav:null,cursor:0,phase:0,tried:new Set()};
let J=[];try{J=JSON.parse(st('rl_journal')||'[]')}catch(e){}

function modes(name){const m=MAT[name||L.mat];if(m.modes)return m.modes;const f=L.cf,d=L.cd;return [[f,1,d],[f*2.71,.55,d*.7],[f*5.2,.3,d*.45]]}
function respAt(f,name){const ms=modes(name);let re=0,im=0;ms.forEach(([fm,g,tau])=>{const Q=clamp(Math.PI*fm*tau*.15,.7,40),x=Q*(f/fm-fm/f),den=1+x*x;re+=g/den;im+=-g*x/den});const fl=MAT[name||L.mat].floor;return {mag:Math.hypot(re+fl,im),ph:Math.atan2(im,re+fl)}}
const db=v=>20*Math.log10(Math.max(v,1e-5));
const FREQS=(()=>{const a=[];for(let i=0;i<=360;i++)a.push(20*Math.pow(400,i/360));return a})(); // 20 Hz … 8 kHz

/* ---------- results ---------- */
function simResult(name){name=name||L.mat;const curve=FREQS.map(f=>db(respAt(f,name).mag));const mx=Math.max(...curve),peaks=modes(name).slice().sort((p,q)=>q[1]-p[1]).map(([f])=>({f:Math.round(f),db:+(db(respAt(f,name).mag)-mx).toFixed(1)}));const top=modes(name).reduce((a,b)=>b[1]>a[1]?b:a);
  return {name,mode:'SIM',curve,src:FREQS.map(()=>0),peaks,ring:+(6.9*top[2]).toFixed(2)}}
function findPeaks(c){const mx=Math.max(...c),out=[];for(let i=2;i<c.length-2;i++)if(c[i]>c[i-1]&&c[i]>=c[i+1]&&c[i]>c[i-2]&&c[i]>mx-24){if(out.length&&i-out[out.length-1].i<10){if(c[i]>out[out.length-1].db)out[out.length-1]={i,f:FREQS[i],db:c[i]};continue}out.push({i,f:FREQS[i],db:c[i]})}
  return out.sort((a,b)=>b.db-a.db).slice(0,5).map(p=>({f:Math.round(p.f),db:+(p.db-mx).toFixed(1)}))}

/* ---------- audio ---------- */
function A(){const a=GN().audio();if(a.c.state==='suspended')a.c.resume();return a.c}
function bank(c,dest,name){const sum=c.createGain();sum.connect(dest);const inp=c.createGain();const fl=c.createGain();fl.gain.value=MAT[name||L.mat].floor;inp.connect(fl);fl.connect(sum);
  modes(name).forEach(([f,g,tau])=>{const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=clamp(Math.PI*f*tau*.15,.7,40);const gg=c.createGain();gg.gain.value=g*2;inp.connect(b);b.connect(gg);gg.connect(sum)});return inp}
function strikeInto(c,dest,t,name){modes(name).forEach(([f,g,tau])=>{const o=c.createOscillator(),e=c.createGain();o.frequency.value=f;e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.25*g,t+.004);e.gain.exponentialRampToValueAtTime(.0001,t+Math.min(12,6.9*tau));o.connect(e);e.connect(dest);o.start(t);o.stop(t+Math.min(12,6.9*tau)+.1)})}
function emit(n,d){try{GN().emit(n,d)}catch(e){}}

function sweep(){const c=A();if(L.sweeping){stopSweep();return}L.sweeping=true;setStage(1);const t=c.currentTime+.05,o=c.createOscillator(),g=c.createGain();
  o.frequency.setValueAtTime(L.f0,t);o.frequency.exponentialRampToValueAtTime(L.f1,t+L.dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(L.amp,t+.1);g.gain.setValueAtTime(L.amp,t+L.dur-.1);g.gain.exponentialRampToValueAtTime(.0001,t+L.dur);
  if(L.mode==='sim'){const out=c.createGain();out.gain.value=.5;out.connect(c.destination);const inp=bank(c,out);o.connect(g);g.connect(inp)}else{o.connect(g);g.connect(c.destination);liveSweepStart()}
  o.start(t);o.stop(t+L.dur+.05);L.sw={o,t};btn('rlSweep','■ Stop sweep');
  const tick=()=>{if(!L.sweeping)return;const p=clamp((c.currentTime-t)/L.dur,0,1);L.cursor=L.f0*Math.pow(L.f1/L.f0,p);$('rlNow').textContent=Math.round(L.cursor)+' Hz';if(L.mode==='live')liveSweepTick();draw();if(p>=1){finishSweep();return}requestAnimationFrame(tick)};tick()}
function stopSweep(){L.sweeping=false;try{L.sw.o.stop()}catch(e){}btn('rlSweep','▶ Run sweep')}
function finishSweep(){L.sweeping=false;btn('rlSweep','▶ Run sweep');setResult(L.mode==='sim'?simResult():liveSweepEnd());emit('rl-sweep')}
function strike(){const c=A();setStage(1);if(L.mode==='sim'){strikeInto(c,c.destination,c.currentTime+.02);const r=simResult();L.decay=decayCurve(r.ring);setResult(r);emit('rl-strike');return}
  liveDecay()}
function decayCurve(t60){return Array.from({length:120},(_,i)=>{const t=i/120*Math.max(3,t60*1.3);return {t,db:-60*t/t60}})}
function setResult(r){if(L.res&&L.res.name!==r.name)L.prev=L.res;L.res=r;L.tried.add(r.name);if(r.decay||!L.decay||L.decay.name!==r.name){L.decay=r.decay||(r.ring?decayCurve(r.ring):null);if(L.decay)L.decay.name=r.name}setStage(L.tried.size>1?3:2);draw();results()}

/* ---------- live inputs (real measurements) ---------- */
async function liveOn(){const c=A();if(L.live)return true;try{const dev=window.etInput?etInput():'';
  const s=await navigator.mediaDevices.getUserMedia({audio:{deviceId:dev?{exact:dev}:undefined,channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const src=c.createMediaStreamSource(s),sp=c.createChannelSplitter(2),aL=c.createAnalyser(),aR=c.createAnalyser();aL.fftSize=aR.fftSize=8192;aL.smoothingTimeConstant=aR.smoothingTimeConstant=.2;src.connect(sp);sp.connect(aL,0);sp.connect(aR,1);
  const ch=(s.getAudioTracks()[0].getSettings().channelCount)||1;L.live={s,src,sp,aL,aR,ch,fL:new Float32Array(4096),fR:new Float32Array(4096)};
  $('rlLiveInfo').innerHTML=ch>=2?'✅ 2 channels found. Input 1 = air mic (source). Input 2 = contact mic on the material.':'⚠️ Only 1 channel. Both lines come from the same mic, so the comparison is not meaningful yet. Plug both mics into your Volt 2 and choose it as the input.';return true}
 catch(e){$('rlLiveInfo').textContent='Microphone blocked or not found. Allow the mic and try again.';return false}}
function liveOff(){if(L.live){L.live.s.getTracks().forEach(t=>t.stop());L.live=null}}
function binOf(f){const c=A();return Math.round(f/(c.sampleRate/2)*4096)}
function liveSweepStart(){L.hL=new Float32Array(4096).fill(-140);L.hR=new Float32Array(4096).fill(-140);capStart()}
function liveSweepTick(){const v=L.live;if(!v)return;v.aL.getFloatFrequencyData(v.fL);v.aR.getFloatFrequencyData(v.fR);for(let i=0;i<4096;i++){if(v.fL[i]>L.hL[i])L.hL[i]=v.fL[i];if(v.fR[i]>L.hR[i])L.hR[i]=v.fR[i]}}
function liveSweepEnd(){capStop();const pick=h=>FREQS.map(f=>{const b=clamp(binOf(f),1,4095);let m=-140;for(let k=Math.max(1,b-2);k<=Math.min(4095,b+2);k++)m=Math.max(m,h[k]);return m});
  const sL=pick(L.hL),sR=pick(L.hR),curve=sR.map((r,i)=>clamp(r-sL[i],-60,40)),inR=FREQS.map((f,i)=>f>=L.f0&&f<=L.f1);const cut=curve.map((v,i)=>inR[i]?v:-60);
  return {name:L.mat+' (measured)',mode:'LIVE',curve:cut,src:sL.map(v=>v-Math.max(...sL)),peaks:findPeaks(cut),ring:L.res&&L.res.mode==='LIVE'?L.res.ring:null}}
function capStart(){const c=A(),v=L.live;if(!v)return;const sp=c.createScriptProcessor(4096,2,2),m=c.createGain();m.gain.value=0;const R=[];v.sp.connect(sp,1,0);sp.connect(m);m.connect(c.destination);sp.onaudioprocess=e=>{R.push(new Float32Array(e.inputBuffer.getChannelData(0)));if(R.length*4096>c.sampleRate*12)R.shift()};L.cap={sp,m,R,rate:c.sampleRate}}
function capStop(){const k=L.cap;if(!k)return null;L.cap=null;try{k.sp.disconnect();L.live.sp.disconnect(k.sp)}catch(e){}const n=k.R.reduce((a,b)=>a+b.length,0),c=A(),b=c.createBuffer(2,Math.max(1,n),k.rate);let o=0;k.R.forEach(x=>{b.getChannelData(0).set(x,o);b.getChannelData(1).set(x,o);o+=x.length});L.lastWav=b;return b}
async function liveDecay(){const v=L.live;if(!v){msg('Turn on Live inputs first.');return}capStart();msg('Strike the material now… measuring for 6 seconds.');const buf=new Float32Array(2048),env=[],t0=performance.now();
  await new Promise(res=>{const f=()=>{v.aR.getFloatTimeDomainData(buf);let s=0;for(const x of buf)s+=x*x;env.push({t:(performance.now()-t0)/1000,db:db(Math.sqrt(s/buf.length))});if(performance.now()-t0<6000)requestAnimationFrame(f);else res()};f()});
  capStop();let pk=0;env.forEach((e,i)=>{if(e.db>env[pk].db)pk=i});const base=env[pk].db;let t20=null;for(let i=pk;i<env.length;i++)if(env[i].db<base-20){t20=env[i].t-env[pk].t;break}
  const ring=t20?+(t20*3).toFixed(2):null;const curve=env.slice(pk).map(e=>({t:e.t-env[pk].t,db:e.db-base}));
  const r=L.res&&L.res.mode==='LIVE'?Object.assign({},L.res,{ring}):{name:L.mat+' (measured)',mode:'LIVE',curve:null,src:null,peaks:[],ring};r.decay=curve;L.decay=null;setResult(r);
  msg(ring?`Measured: fell 20 dB in ${t20.toFixed(2)} s, so about ${ring} s to fade out (−60 dB).`:'The sound did not fall 20 dB within 6 s, or it was too quiet. Try a firmer strike.');emit('rl-strike')}

/* ---------- drawing ---------- */
const xOf=(f,W)=>Math.log(f/20)/Math.log(400)*W;
function draw(){const cv=$('rlSpec');if(!cv)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height,pad=22;x.clearRect(0,0,W,H);x.font='11px system-ui';
  x.strokeStyle='#18301f';x.fillStyle='#8fa596';[50,100,200,500,1000,2000,5000].forEach(f=>{const X=xOf(f,W);x.beginPath();x.moveTo(X,0);x.lineTo(X,H-pad);x.stroke();x.fillText(f>=1000?f/1000+'k':f,X+2,H-6)});
  const y=d=>clamp((H-pad)*(1-(d+48)/60),0,H-pad);[0,-24,-48].forEach(d=>{x.beginPath();x.moveTo(0,y(d));x.lineTo(W,y(d));x.stroke();x.fillText(d+' dB',2,y(d)-2)});
  const line=(arr,col,w,dash)=>{if(!arr)return;x.setLineDash(dash||[]);x.strokeStyle=col;x.lineWidth=w;x.beginPath();arr.forEach((d,i)=>{const X=xOf(FREQS[i],W),Y=y(d);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.setLineDash([])};
  const r=L.res;if(L.prev&&r)line(norm(L.prev.curve),'rgba(244,245,233,.35)',1.5,[4,4]);
  if(r){line(r.src,'#4FC3FF',1.5,[2,3]);line(norm(r.curve),MAT[L.mat]?MAT[L.mat].col:'#FFC928',2.5);
    r.peaks.forEach((p,k)=>{const X=xOf(p.f,W),Y=y(norm(r.curve)[nearest(p.f)]);x.fillStyle='#FF3434';x.beginPath();x.arc(X,Y,4,0,7);x.fill();x.fillStyle='#F4F5E9';x.fillText(p.f+' Hz',X+5,Y-6-k%2*10)})}
  if(L.sweeping){const X=xOf(L.cursor,W);x.strokeStyle='#FFC928';x.beginPath();x.moveTo(X,0);x.lineTo(X,H-pad);x.stroke()}
  x.fillStyle=L.mode==='sim'?'#8270FF':'#00FF85';x.font='bold 11px system-ui';x.fillText(L.mode==='sim'?'SIMULATED DATA':'LIVE MEASUREMENT',W-130,14);
  drawWave();drawDecay()}
function norm(c){if(!c)return null;const m=Math.max(...c);return c.map(v=>v-m)}
function nearest(f){let b=0;FREQS.forEach((g,i)=>{if(Math.abs(g-f)<Math.abs(FREQS[b]-f))b=i});return b}
function drawWave(){const cv=$('rlWave');if(!cv)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const f=L.res&&L.res.peaks[0]?L.res.peaks[0].f:L.cf;const probe=+$('rlProbe').value||f;
  const r=respAt(probe);let g=Math.min(1,r.mag/Math.max(...modes().map(m=>m[1])));const ph=L.mode==='sim'?r.ph:0;if(L.mode==='live'){const c=L.res&&L.res.curve;g=c?Math.pow(10,norm(c)[nearest(probe)]/20):0}$('rlPh').textContent=L.mode==='sim'?`${probe} Hz · material answers at ${Math.round(g*100)}% strength, ${Math.round(-ph*180/Math.PI)}° behind the source (simulated)`:'Live phase comparison comes with 2-channel recordings.';
  const wl=(a,p,col)=>{x.strokeStyle=col;x.lineWidth=2;x.beginPath();for(let i=0;i<=W;i+=2){const Y=H/2-a*(H*.4)*Math.sin(i/W*Math.PI*6+p);i?x.lineTo(i,Y):x.moveTo(i,Y)}x.stroke()};wl(1,0,'#4FC3FF');wl(g,ph,MAT[L.mat].col)}
function drawDecay(){const cv=$('rlDecay');if(!cv)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const d=L.decay||(L.res&&L.res.decay);x.font='11px system-ui';
  x.strokeStyle='#18301f';x.fillStyle='#8fa596';[-20,-40,-60].forEach(v=>{const Y=-v/66*H;x.beginPath();x.moveTo(0,Y);x.lineTo(W,Y);x.stroke();x.fillText(v+' dB',2,Y-2)});if(!d||!d.length)return;
  const T=d[d.length-1].t||1;x.strokeStyle=MAT[L.mat].col;x.lineWidth=2.5;x.beginPath();d.forEach((p,i)=>{const X=p.t/T*W,Y=clamp(-p.db/66*H,0,H);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.fillStyle='#F4F5E9';x.fillText('0 s',2,H-3);x.fillText(T.toFixed(1)+' s',W-40,H-3)}
function results(){const r=L.res,el=$('rlRes');if(!el)return;if(!r){el.innerHTML='Run a sweep or strike to see results.';return}
  el.innerHTML=`<span class="rl-badge ${r.mode==='SIM'?'sim':'live'}">${r.mode==='SIM'?'🧪 SIMULATED':'📡 MEASURED'}</span> <b>${esc(r.name)}</b><br>`+(r.peaks.length?`Strongest resonance: <b>${r.peaks[0].f} Hz</b>. Other peaks: ${r.peaks.slice(1).map(p=>p.f+' Hz').join(', ')||'none'}.<br>`:'')+(r.ring?`Rings for about <b>${r.ring} s</b> before it fades out (−60 dB).`:'')+
   (L.prev?`<br><span class="rl-cmp">Compared with ${esc(L.prev.name)}: strongest ${L.prev.peaks[0]?L.prev.peaks[0].f+' Hz':'?'}, rings ${L.prev.ring||'?'} s.</span>`:'')}
function msg(t){const m=$('rlMsg');if(m)m.textContent=t}
function btn(id,t){const b=$(id);if(b)b.textContent=t}
function setStage(i){L.stage=Math.max(L.stage,i);document.querySelectorAll('.rl-stage').forEach((e,k)=>{e.classList.toggle('done',k<L.stage);e.classList.toggle('cur',k===L.stage)});const tip=['Write your question below: what do you want to find out?','Run a sweep or strike the material.','Look at the peaks and the ring time.','Change ONE thing: pick another material (or move the contact mic) and test again.','Save what you saw in the Discovery Journal. Keep your feelings and meanings in their own box.','Make something: save the sound as WAV or put it on a Genesis pad.'][L.stage];$('rlTip').textContent='ESSI: '+tip}

/* ---------- create: WAV + pad ---------- */
async function renderStrike(){const sr=44100,len=Math.min(12,6.9*Math.max(...modes().map(m=>m[2])))+.3,oc=new OfflineAudioContext(2,Math.ceil(sr*len),sr);strikeInto(oc,oc.destination,0.01);return oc.startRendering()}
async function soundBuf(){if(L.mode==='live'&&L.lastWav)return L.lastWav;return renderStrike()}
function fileName(){return 'Resonance '+L.mat.replace(/\W+/g,' ').trim()+(L.mode==='sim'?' (simulated)':' (measured)')+'.wav'}
async function saveWav(){const b=await soundBuf();GN().dl(new Blob([GN().wavBytes(b)],{type:'audio/wav'}),fileName(),'Resonance');setStage(5);emit('rl-create')}
async function toPad(){const b=await soundBuf(),f=new File([GN().wavBytes(b)],fileName(),{type:'audio/wav'});const i=GN().G.sel;await GN().loadPad(i,f);msg(`Loaded onto pad ${i+1} (bank ${GN().G.bank}). Tap it!`);setStage(5);emit('rl-create')}

/* ---------- discovery journal ---------- */
function saveEntry(){const q=$('rlQ').value.trim(),o=$('rlObs').value.trim(),m=$('rlMean').value.trim();if(!q&&!o){msg('Write a question or an observation first.');return}
  J.unshift({d:new Date().toISOString(),q,mat:L.mat,sensor:$('rlSensor').value,mode:L.res?L.res.mode:(L.mode==='sim'?'SIM':'LIVE'),peaks:L.res?L.res.peaks.map(p=>p.f):[],ring:L.res?L.res.ring:null,obs:o,mean:m});st('rl_journal',JSON.stringify(J.slice(0,200)));if(window.ZionProject&&ZionProject.active())ZionProject.write('Resonance','Discovery Journal.json',new Blob([JSON.stringify(J,null,1)],{type:'application/json'}));
  $('rlObs').value='';$('rlMean').value='';renderJ();setStage(4);emit('rl-journal');msg('Saved to your Discovery Journal.')}
function renderJ(){const el=$('rlJ');if(!el)return;el.innerHTML=J.length?J.slice(0,30).map((e,k)=>`<div class="rl-je"><div><span class="rl-badge ${e.mode==='SIM'?'sim':'live'}">${e.mode==='SIM'?'SIMULATED':'MEASURED'}</span> <b>${esc(e.mat)}</b> · ${new Date(e.d).toLocaleDateString()} · ${esc(e.sensor)} <button class="rl-del" data-k="${k}" title="Delete">✕</button></div>
  ${e.q?`<div><i>Question:</i> ${esc(e.q)}</div>`:''}${e.peaks.length?`<div><i>Result:</i> peaks ${e.peaks.join(', ')} Hz${e.ring?' · rings '+e.ring+' s':''}</div>`:''}${e.obs?`<div><i>I observed:</i> ${esc(e.obs)}</div>`:''}${e.mean?`<div class="rl-mean"><i>My interpretation (personal, not measured):</i> ${esc(e.mean)}</div>`:''}</div>`).join(''):'<p class="rl-empty">No entries yet. Your experiments will collect here.</p>';
  el.querySelectorAll('.rl-del').forEach(b=>b.onclick=()=>{J.splice(+b.dataset.k,1);st('rl_journal',JSON.stringify(J));renderJ()})}

/* ---------- UI ---------- */
function build(){if($('rlLab'))return;const anchor=$('gnCtrl');if(!anchor)return;const sec=document.createElement('section');sec.className='gn-card rl-card';sec.id='rlLab';
 sec.innerHTML=`<div class="gn-ct"><span>RESONANCE LABORATORY · MATTER &amp; VIBRATION</span><small>How does a material answer a sound?</small></div>
 <div class="rl-stages">${STAGES.map(s=>`<span class="rl-stage">${s}</span>`).join('')}</div><div class="rl-tip" id="rlTip"></div>
 <div class="gn-row"><div class="rl-mode"><button class="gn-btn" data-m="sim" id="rlSim">🧪 Simulated</button><button class="gn-btn" data-m="live" id="rlLive">📡 Live inputs</button></div>
  <label class="gn-lbl">Material <select id="rlMat">${Object.keys(MAT).map(k=>`<option>${k}</option>`).join('')}</select></label>
  <span id="rlCustom" class="rl-custom"><label class="gn-lbl">Main ring <input id="rlCf" type="number" min="40" max="8000"> Hz</label><label class="gn-lbl">Ring time <input id="rlCd" type="number" min=".05" max="10" step=".05"> s</label></span></div>
 <div class="rl-live" id="rlLiveBox" hidden><p id="rlLiveInfo">Turning on inputs…</p><p class="rl-small">Live setup: air mic in input 1, piezo contact mic touching the material in input 2 (a piezo needs a high-impedance input or a buffer). Keep the volume comfortable.</p></div>
 <div class="gn-row"><label class="gn-lbl">Sweep from <input id="rlF0" type="number" min="20" max="8000"> Hz</label><label class="gn-lbl">to <input id="rlF1" type="number" min="40" max="8000"> Hz</label>
  <label class="gn-lbl">Level <input id="rlAmp" type="range" min="0.05" max="0.6" step="0.01"></label><label class="gn-lbl">Time <input id="rlDur" type="number" min="2" max="30" style="width:52px"> s</label></div>
 <div class="gn-row"><button class="gn-btn rl-go" id="rlSweep">▶ Run sweep</button><button class="gn-btn" id="rlStrike">🔔 Strike / measure ring</button><b class="rl-now" id="rlNow"></b><span class="rl-msg" id="rlMsg"></span></div>
 <div class="rl-lbl">SPECTRUM: <span style="color:#4FC3FF">- - source</span> · <span style="color:#FFC928">━ material response</span> · <span style="opacity:.6">- - last material</span> · <span style="color:#FF3434">● resonance peaks</span></div>
 <canvas id="rlSpec" width="900" height="230"></canvas>
 <div class="rl-two"><div><div class="rl-lbl">WAVEFORM + PHASE at <input id="rlProbe" type="number" min="20" max="8000" style="width:70px"> Hz</div><canvas id="rlWave" width="440" height="120"></canvas><small id="rlPh" class="rl-small"></small></div>
  <div><div class="rl-lbl">DECAY: how long it keeps ringing</div><canvas id="rlDecay" width="440" height="120"></canvas></div></div>
 <div class="rl-res" id="rlRes"></div>
 <div class="gn-row"><button class="gn-btn" id="rlWav">⬇ Save sound as WAV</button><button class="gn-btn" id="rlPad">🥁 Put on selected Genesis pad</button></div>
 <details class="rl-jw" open><summary>📓 Discovery Journal</summary>
  <label class="rl-f">My question<input id="rlQ" placeholder="e.g. Which frequency makes my bowl ring the longest?"></label>
  <label class="rl-f">Sensor<select id="rlSensor"><option>Simulation</option><option>Phone mic</option><option>Air mic + contact mic</option><option>Contact mic only</option></select></label>
  <label class="rl-f">What I observed (facts)<textarea id="rlObs" rows="2" placeholder="What did you see and hear? Numbers help."></textarea></label>
  <label class="rl-f">My interpretation (personal or spiritual, kept separate)<textarea id="rlMean" rows="2" placeholder="What it means to you. Saved apart from the measurements."></textarea></label>
  <button class="gn-btn" id="rlSave">💾 Save entry</button><div id="rlJ" class="rl-jl"></div></details>
 <p class="rl-small">Honest science: simulated numbers are teaching examples. Only LIVE results come from your own sensors. Nothing here measures health or healing.</p>`;
 anchor.parentNode.insertBefore(sec,anchor);
 $('rlMat').value=L.mat;$('rlCf').value=L.cf;$('rlCd').value=L.cd;$('rlF0').value=L.f0;$('rlF1').value=L.f1;$('rlAmp').value=L.amp;$('rlDur').value=L.dur;$('rlProbe').value=modes()[0][0];
 const custom=()=>{$('rlCustom').style.display=L.mat==='Custom'?'':'none'};custom();
 $('rlMat').onchange=e=>{L.mat=e.target.value;st('rl_mat',L.mat);custom();$('rlProbe').value=modes()[0][0];if(L.mode==='sim'){const r=simResult();setResult(r)}else draw();emit('rl-mat',L.mat)};
 $('rlCf').onchange=e=>{L.cf=clamp(+e.target.value||300,40,8000);st('rl_cf',L.cf);if(L.mat==='Custom'&&L.mode==='sim')setResult(simResult())};
 $('rlCd').onchange=e=>{L.cd=clamp(+e.target.value||1.5,.05,10);st('rl_cd',L.cd);if(L.mat==='Custom'&&L.mode==='sim')setResult(simResult())};
 $('rlF0').onchange=e=>{L.f0=clamp(+e.target.value||60,20,7000)};$('rlF1').onchange=e=>{L.f1=clamp(+e.target.value||6000,L.f0+20,8000)};$('rlAmp').oninput=e=>{L.amp=+e.target.value};$('rlDur').onchange=e=>{L.dur=clamp(+e.target.value||6,2,30)};
 $('rlProbe').onchange=drawWave;
 const mode=async m=>{if(m==='live'&&!(await liveOn())){m='sim'}if(m==='sim')liveOff();L.mode=m;$('rlLiveBox').hidden=m!=='live';$('rlSim').classList.toggle('on',m==='sim');$('rlLive').classList.toggle('on',m==='live');if(m==='sim')$('rlSensor').value='Simulation';draw();emit('rl-mode',m)};
 $('rlSim').onclick=()=>mode('sim');$('rlLive').onclick=()=>{$('rlLiveBox').hidden=false;mode('live')};
 $('rlSweep').onclick=sweep;$('rlStrike').onclick=strike;$('rlWav').onclick=saveWav;$('rlPad').onclick=toPad;$('rlSave').onclick=saveEntry;
 $('rlQ').oninput=()=>{if($('rlQ').value.trim().length>5&&L.stage===0)setStage(1)};
 mode('sim');setStage(0);renderJ();results()}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='built')build()});build()}
window.ResLab={state:()=>({mode:L.mode,mat:L.mat,res:L.res,stage:L.stage,journal:J.length}),materials:MAT,strike,sweep:()=>sweep()};
hook();
})();
