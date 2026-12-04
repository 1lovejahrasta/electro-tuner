/* ============================================================
   ZION LIGHT · the room follows Jah's playing.
   velocity → brightness · held chord → geometry grows · pitch bend → light moves
   notes → colours (Rasta or seven-station palette) · more notes → more layers
   pulse → light travels in time · silence → slow fade to rest
   Movements: Stillness (gold) · Transformation (red/gold/green flow) · Awakening (travelling light)
   Outputs: on-screen stage + full-screen for a projector,
            WLED LED strip over USB (Adalight serial), DMX over Enttec DMX USB Pro (Web Serial).
   Safety: no strobe. Changes are smoothed; nothing flashes faster than 3 times a second.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const now=()=>performance.now()/1000;
const STATION=['#FF3434','#FF3434','#FF8A1F','#FF8A1F','#FFC928','#00FF85','#00FF85','#2EA8FF','#2EA8FF','#5B5BFF','#8270FF','#C77DFF']; // C..B → seven-station colours
const PAL={rasta:{name:'Rasta (red · gold · green)',stillness:['#FFC928','#FFB000'],transformation:['#FF3434','#FFC928','#00FF85'],awakening:['#00FF85','#FFC928','#FF3434']},
  stations:{name:'Seven stations (by note)'},gold:{name:'Gold only',stillness:['#FFC928'],transformation:['#FFC928','#FF9E1F'],awakening:['#FFD75E','#FFC928']}};
const L={pal:st('zl_pal')||'rasta',max:+(st('zl_max')||.85),on:st('zl_on')!=='0',leds:+(st('zl_leds')||60),dmxN:+(st('zl_dmxN')||4),dmxA:+(st('zl_dmxA')||1),
  I:0,grow:0,layers:1,rot:0,move:0,chase:0,cols:['#FFC928'],hits:[],wled:null,dmx:null,lastSend:0,full:false,out:[],ups:6};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

/* ---------- read the performance ---------- */
function features(){const g=GN(),G=g.G,J=window.EssiJam?EssiJam.state():null,t=now();let lv=0;try{const a=g.master().ana,b=new Float32Array(a.fftSize);a.getFloatTimeDomainData(b);for(let i=0;i<b.length;i+=4)lv=Math.max(lv,Math.abs(b[i]))}catch(e){}
  const held=J?J.held:[...G.voices.keys()].map(m=>({m,v:.6,t}));const hv=held.length?held.reduce((a,h)=>a+h.v,0)/held.length:0;const oldest=held.length?Math.min(...held.map(h=>h.t)):t;
  return {level:lv,held,hv,heldFor:held.length?t-oldest:0,n:held.length,bend:G.bend||0,phase:J?J.phase:(G.playing?'awakening':'stillness'),pulse:J&&J.pulse?J.beat:(G.playing?60/G.bpm:null),lastOnset:J&&J.lastOnset,energy:J?J.energy:lv}}
function update(dt){const f=features(),phase=f.phase;
  const target=clamp(Math.max(f.hv*.9,f.level*1.6,f.energy*.5)+(f.n?.12:0),0,1)*L.max;      // velocity & level → intensity
  const k=target>L.I?Math.min(1,dt*3):Math.min(1,dt*.6);L.I+=(target-L.I)*k;                  // rise fast-ish, fade slowly (no strobe)
  L.grow+=((f.n?clamp(f.heldFor/6,0,1):0)-L.grow)*Math.min(1,dt*.8);                         // held chord → geometry expands
  L.layers+=(clamp(f.n,1,6)-L.layers)*Math.min(1,dt*2);                                        // richness → layers
  L.move+=(f.bend-L.move)*Math.min(1,dt*4);L.rot+=dt*(.05+L.move*.8);                          // bend → spatial movement
  if(f.pulse){L.chase=((now()-(f.lastOnset||0))/f.pulse)%1;L.chasing=true}else L.chasing=false; // pulse → travelling light
  const P=PAL[L.pal];if(L.pal==='stations'){const pcs=f.held.map(h=>h.m%12);L.cols=pcs.length?[...new Set(pcs)].map(p=>STATION[p]):(L.cols.length?L.cols:['#FFC928'])}else L.cols=P[phase]||P.stillness;
  L.phase=phase;L.f=f}

/* ---------- draw the virtual stage ---------- */
function draw(cv,big){const x=cv.getContext('2d'),W=cv.width,H=cv.height,t=now(),I=L.I,cols=L.cols.map(hex);x.fillStyle='#030504';x.fillRect(0,0,W,H);
  const cx=W/2,cy=H*(big?.5:.46),R=Math.min(W,H)*(.12+.3*L.grow);
  // floor glow
  const c0=cols[0];const gr=x.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.7);gr.addColorStop(0,`rgba(${c0},${.35*I})`);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);
  // uplights
  L.out=[];const n=L.ups;for(let i=0;i<n;i++){const u=i/(n-1),col=colAt(u,t);const lx=W*(.06+.88*u),a=I*(L.chasing?(.35+.65*Math.max(0,1-Math.abs(((u-L.chase+1)%1)-0)*3)):1);
    const g2=x.createLinearGradient(lx,H,lx,H*.15);g2.addColorStop(0,`rgba(${col},${a})`);g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.beginPath();x.moveTo(lx-10,H);x.lineTo(lx-W*.06,H*.12);x.lineTo(lx+W*.06,H*.12);x.lineTo(lx+10,H);x.fill();L.out.push(col.map(v=>v*a))}
  // sacred geometry: layers of rings + petals
  x.save();x.translate(cx+L.move*W*.12,cy);x.rotate(L.rot);const lay=Math.round(L.layers);for(let l=0;l<lay;l++){const col=cols[l%cols.length],rr=R*(1+l*.28),pet=6+l*2;x.strokeStyle=`rgba(${col},${.25+.6*I})`;x.lineWidth=big?3:1.6;x.shadowColor=`rgb(${col})`;x.shadowBlur=18*I;
    for(let p=0;p<pet;p++){const a=p/pet*Math.PI*2;x.beginPath();x.arc(Math.cos(a)*rr*.5,Math.sin(a)*rr*.5,rr*.5,0,Math.PI*2);x.stroke()}}x.restore();x.shadowBlur=0;
  // ankh at centre
  x.fillStyle=`rgba(255,201,40,${.25+.6*I})`;x.font=`${Math.round(R*.6)}px serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('☥',cx+L.move*W*.12,cy);x.textAlign='start';x.textBaseline='alphabetic';
  // LED strip along the top
  const N=L.leds,lw=W/N,strip=[];for(let i=0;i<N;i++){const u=i/(N-1),col=colAt(u,t);let a=I;if(L.chasing){const d=Math.abs(((u-L.chase+1.5)%1)-.5);a*=.25+.75*Math.max(0,1-d*6)}else a*=.75+.25*Math.sin(t*.8+u*6);
    x.fillStyle=`rgba(${col},${a})`;x.fillRect(i*lw+1,big?10:6,lw-2,big?14:8);strip.push(col.map(v=>v*a))}L.strip=strip;
  if(!big){x.fillStyle='#8fa596';x.font='11px system-ui';x.fillText(`${{stillness:'Stillness',transformation:'Transformation',awakening:'Awakening'}[L.phase]||''} · brightness ${Math.round(I*100)}% · ${L.f?L.f.n:0} notes held${L.chasing?' · light travelling in time':''}`,8,H-8)}}
function colAt(u,t){const cs=L.cols.map(hex);if(cs.length===1)return cs[0].map(Math.round);const p=((u+t*.03+L.move*.3)%1+1)%1*cs.length,i=Math.floor(p),f=p-i;return mix(cs[i%cs.length],cs[(i+1)%cs.length],f).map(Math.round)}

/* ---------- hardware: WLED over USB (Adalight) + DMX (Enttec DMX USB Pro) ---------- */
async function connect(kind){if(!navigator.serial){msg('This browser cannot reach USB lights. Use Chrome on your computer.');return}
  try{const port=await navigator.serial.requestPort();await port.open({baudRate:kind==='wled'?115200:57600});const w=port.writable.getWriter();L[kind]={port,w};msg(kind==='wled'?'✅ WLED connected over USB. In WLED, set Serial / Adalight realtime on, 115200 baud.':'✅ DMX interface connected (Enttec DMX USB Pro protocol).');ui()}
  catch(e){msg('Not connected: '+(e.message||e))}}
async function disconnect(kind){const d=L[kind];if(!d)return;try{d.w.releaseLock();await d.port.close()}catch(e){}L[kind]=null;ui()}
function send(){const t=now();if(t-L.lastSend<1/30)return;L.lastSend=t;
  if(L.wled&&L.strip){const n=L.strip.length,hi=(n-1)>>8,lo=(n-1)&255,b=new Uint8Array(6+n*3);b.set([65,100,97,hi,lo,hi^lo^0x55]);L.strip.forEach((c,i)=>{b[6+i*3]=c[0];b[7+i*3]=c[1];b[8+i*3]=c[2]});L.wled.w.write(b).catch(()=>{})}
  if(L.dmx&&L.out.length){const ch=new Uint8Array(513);for(let f=0;f<L.dmxN;f++){const c=L.out[Math.floor(f/L.dmxN*L.out.length)]||[0,0,0],a=L.dmxA-1+f*3;if(a+3<=512){ch[1+a]=c[0];ch[2+a]=c[1];ch[3+a]=c[2]}}
    const len=ch.length,b=new Uint8Array(len+5);b[0]=0x7E;b[1]=6;b[2]=len&255;b[3]=len>>8;b.set(ch,4);b[len+4]=0xE7;L.dmx.w.write(b).catch(()=>{})}}

/* ---------- full-screen stage for a projector ---------- */
function full(){let d=$('zlFull');if(!d){d=document.createElement('div');d.id='zlFull';d.innerHTML='<canvas></canvas><button id="zlFullX">✕ Exit stage</button>';document.body.appendChild(d);$('zlFullX').onclick=()=>{document.fullscreenElement&&document.exitFullscreen();d.remove();L.full=false}}
  L.full=true;const cv=d.querySelector('canvas');const size=()=>{cv.width=innerWidth*(devicePixelRatio||1);cv.height=innerHeight*(devicePixelRatio||1)};size();addEventListener('resize',size);try{d.requestFullscreen()}catch(e){}
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('zlFull')){$('zlFull').remove();L.full=false}},{once:true});GN().emit('light-full')}

/* ---------- panel ---------- */
function msg(t){const m=$('zlMsg');if(m)m.textContent=t}
function ui(){const el=$('lxLight');if(!el)return;if(!el.dataset.b){el.dataset.b=1;el.innerHTML=`<div class="zl">
 <div class="zl-top"><button class="gn-btn" id="zlOn"></button><label class="gn-lbl">Colours <select id="zlPal">${Object.entries(PAL).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join('')}</select></label>
  <label class="gn-lbl">Max brightness <input type="range" id="zlMax" min="0.1" max="1" step="0.01"></label><button class="gn-btn zl-full" id="zlFullB">⛶ Full-screen stage (projector)</button></div>
 <canvas id="zlStage" width="900" height="300"></canvas>
 <div class="zl-map"><span><b>Hit harder</b> → brighter</span><span><b>Hold a chord</b> → the geometry grows</span><span><b>Pitch bend</b> → light moves</span><span><b>More notes</b> → more layers</span><span><b>Steady pulse</b> → light travels in time</span><span><b>Silence</b> → slow fade</span></div>
 <details class="lx-sec"><summary>🔌 Real lights (USB)</summary>
  <div class="gn-row"><button class="gn-btn" id="zlW"></button><label class="gn-lbl">LEDs <input type="number" id="zlLeds" min="1" max="300" style="width:60px"></label></div>
  <div class="gn-row"><button class="gn-btn" id="zlD"></button><label class="gn-lbl">RGB lights <input type="number" id="zlDN" min="1" max="32" style="width:50px"></label><label class="gn-lbl">Start address <input type="number" id="zlDA" min="1" max="510" style="width:60px"></label></div>
  <p class="ej-small">WLED: an ESP32 running WLED, plugged in by USB, Serial (Adalight) realtime on, 115200 baud. DMX: Enttec DMX USB Pro or compatible. Each light uses 3 channels (red, green, blue) from the start address. Built to these standards but not yet tested with your hardware.</p></details>
 <p class="ej-small" id="zlMsg"></p>
 <p class="ej-small">Safety: Zion Light never strobes. Changes are smoothed and nothing flashes faster than 3 times a second. The lights shape the mood of the room. They don't measure or treat the body. For a felt bass experience, a bass shaker can run from an audio output.</p></div>`;
  $('zlOn').onclick=()=>{L.on=!L.on;st('zl_on',L.on?'1':'0');ui()};$('zlPal').value=L.pal;$('zlPal').onchange=e=>{L.pal=e.target.value;st('zl_pal',L.pal)};$('zlMax').value=L.max;$('zlMax').oninput=e=>{L.max=+e.target.value;st('zl_max',L.max)};
  $('zlFullB').onclick=full;$('zlLeds').value=L.leds;$('zlLeds').onchange=e=>{L.leds=clamp(+e.target.value||60,1,300);st('zl_leds',L.leds)};$('zlDN').value=L.dmxN;$('zlDN').onchange=e=>{L.dmxN=clamp(+e.target.value||4,1,32);st('zl_dmxN',L.dmxN)};$('zlDA').value=L.dmxA;$('zlDA').onchange=e=>{L.dmxA=clamp(+e.target.value||1,1,510);st('zl_dmxA',L.dmxA)};
  $('zlW').onclick=()=>L.wled?disconnect('wled'):connect('wled');$('zlD').onclick=()=>L.dmx?disconnect('dmx'):connect('dmx')}
  $('zlOn').textContent=L.on?'💡 Zion Light is on':'▶ Turn on Zion Light';$('zlOn').classList.toggle('on',L.on);$('zlW').textContent=L.wled?'✅ WLED strip connected · disconnect':'🔌 Connect WLED LED strip (USB)';$('zlD').textContent=L.dmx?'✅ DMX connected · disconnect':'🔌 Connect DMX lights (USB)'}
let last=now();function frame(){requestAnimationFrame(frame);const t=now(),dt=Math.min(.1,t-last);last=t;if(!GN()||!GN().G||!GN().G.built)return;if(!L.on){if(L.I>0.001){L.I*=.9}else return}
  update(dt);const cv=$('zlStage');if(cv&&cv.offsetParent){const r=cv.getBoundingClientRect(),w=Math.round(r.width*(devicePixelRatio||1));if(cv.width!==w){cv.width=w;cv.height=Math.round(w/3)}draw(cv,false)}
  const f=$('zlFull');if(f)draw(f.querySelector('canvas'),true);if(L.wled||L.dmx){if(!(cv&&cv.offsetParent)&&!f){const off=L.off||(L.off=document.createElement('canvas'));off.width=300;off.height=100;draw(off,false)}send()}}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='studio'||e==='built')setTimeout(ui,60)});setTimeout(ui,600);frame()}
window.ZionLight={state:()=>({on:L.on,I:L.I,phase:L.phase,cols:L.cols,layers:L.layers,grow:L.grow,chasing:!!L.chasing,wled:!!L.wled,dmx:!!L.dmx}),full,ui};
hook();
})();
