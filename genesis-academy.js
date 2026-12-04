/* ============================================================
   ESSI ACADEMY · Genesis Teacher + Quick Help
   Learn by seeing, hearing, touching and creating.
   Every lesson: See it → Meet the parts → Watch ESSI → Copy ESSI
   → Experiment → Show me. Progress counts only finished tasks.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const say=(t,btn)=>{if(window.essiSpeak)window.essiSpeak(t,btn)};

/* ---------- little pictures (SVG) ---------- */
const C={r:'#FF3434',y:'#FFC928',g:'#00FF85',v:'#8270FF',w:'#F4F5E9',d:'#294535'};
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" class="ac-pic" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
function wavePath(fn,cyc,w,h,y0){let d='';for(let x=0;x<=w;x+=2){const t=x/w*cyc;const y=y0-fn(t)*h;d+=(x?'L':'M')+x+' '+y.toFixed(1)}return d}
const SH={sine:t=>Math.sin(t*2*Math.PI),triangle:t=>1-4*Math.abs(((t+.25)%1)-.5),sawtooth:t=>2*(t%1)-1,square:t=>(t%1)<.5?1:-1};
const PIC={
 transport:()=>svg(300,90,`<rect x="4" y="10" width="292" height="40" rx="8" fill="#0b1510" stroke="${C.d}"/>
  ${['⏮','■','▶','●'].map((s,i)=>`<text x="${30+i*40}" y="38" fill="${i===2?C.g:i===3?C.r:C.w}" font-size="20" text-anchor="middle">${s}</text>`).join('')}
  <text x="200" y="38" fill="${C.y}" font-size="20" font-family="monospace">3.2.1</text>
  <text x="200" y="70" fill="${C.w}" font-size="11">BAR · BEAT · DIV</text><path d="M206 52v8M222 52v8M238 52v8" stroke="${C.y}"/>`),
 bpm:()=>svg(300,90,[90,120].map((b,j)=>{const n=b===90?3:4,y=24+j*40;return `<text x="4" y="${y+5}" fill="${C.w}" font-size="12">${b} BPM</text>`+Array.from({length:n*2},(_,i)=>`<circle cx="${80+i*(b===90?36:27)}" cy="${y}" r="${i%2?3:7}" fill="${i%2?C.d:(j?C.g:C.y)}"/>`).join('')}).join('')+`<text x="80" y="86" fill="${C.w}" font-size="10" opacity=".7">same 2 seconds →</text>`),
 velocity:()=>svg(300,90,`<rect x="20" y="20" width="70" height="60" rx="10" fill="${C.r}" opacity=".35"/><text x="55" y="16" fill="${C.w}" font-size="11" text-anchor="middle">soft</text>
  <rect x="200" y="20" width="70" height="60" rx="10" fill="${C.r}" style="filter:drop-shadow(0 0 10px ${C.r})"/><text x="235" y="16" fill="${C.w}" font-size="11" text-anchor="middle">hard</text>
  <path d="M100 50h90" stroke="${C.y}" stroke-width="2" marker-end="url(#a)"/><defs><marker id="a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${C.y}"/></marker></defs>`),
 ring:(on=[0,4,8,12])=>svg(160,160,Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2-Math.PI/2;return `<circle cx="${80+60*Math.cos(a)}" cy="${80+60*Math.sin(a)}" r="9" fill="${on.includes(i)?C.r:'#13241b'}" stroke="${C.d}"/><text x="${80+60*Math.cos(a)}" y="${84+60*Math.sin(a)}" fill="${C.w}" font-size="8" text-anchor="middle">${i+1}</text>`}).join('')+`<text x="80" y="84" fill="${C.y}" font-size="11" text-anchor="middle">1 bar</text>`),
 swing:()=>svg(300,90,`<text x="4" y="28" fill="${C.w}" font-size="11">straight</text>`+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${70+i*28}" y="16" width="8" height="18" fill="${C.y}"/>`).join('')+`<text x="4" y="68" fill="${C.w}" font-size="11">swing</text>`+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${70+i*28+(i%2?10:0)}" y="56" width="8" height="18" fill="${i%2?C.g:C.y}"/>`).join('')+`<text x="160" y="88" fill="${C.g}" font-size="10">every 2nd hit waits a little</text>`),
 stack:()=>svg(300,100,[[1,C.r,'220 Hz · 1×'],[2,C.y,'440 Hz · 2×'],[3,C.g,'660 Hz · 3×']].map(([n,c,l],j)=>`<path d="${wavePath(SH.sine,n*2,200,10,18+j*32)}" stroke="${c}" fill="none" stroke-width="2"/><text x="208" y="${22+j*32}" fill="${c}" font-size="11">${l}</text>`).join('')),
 env:()=>svg(300,90,`<path d="M10 80 L80 14 L230 14 L290 80" stroke="${C.g}" fill="rgba(0,255,133,.1)" stroke-width="2"/><text x="20" y="40" fill="${C.y}" font-size="11">attack</text><text x="232" y="40" fill="${C.y}" font-size="11">release</text><text x="120" y="10" fill="${C.w}" font-size="10">key held</text>`),
 filter:()=>svg(300,90,`<path d="M10 30 H150 Q190 30 210 80" stroke="${C.y}" fill="none" stroke-width="2"/><line x1="170" y1="10" x2="170" y2="86" stroke="${C.r}" stroke-dasharray="4"/><text x="174" y="20" fill="${C.r}" font-size="11">cutoff</text><text x="20" y="20" fill="${C.w}" font-size="11">lows pass ✓</text><text x="214" y="70" fill="${C.w}" font-size="11">highs fade</text>`),
 xy:()=>svg(160,130,`<rect x="10" y="10" width="140" height="110" rx="10" fill="#0b1510" stroke="${C.v}"/><circle cx="110" cy="40" r="10" fill="${C.y}" style="filter:drop-shadow(0 0 8px ${C.y})"/><text x="80" y="116" fill="${C.w}" font-size="10" text-anchor="middle">← dark · FILTER · bright →</text><text x="20" y="30" fill="${C.w}" font-size="10">↑ more space</text>`),
 midi:()=>svg(300,90,`<rect x="6" y="30" width="80" height="36" rx="6" fill="#13241b" stroke="${C.y}"/><text x="46" y="52" fill="${C.w}" font-size="11" text-anchor="middle">keyboard</text>
  <path d="M90 48 H200" stroke="${C.g}" stroke-width="2" stroke-dasharray="6 4"/><text x="145" y="40" fill="${C.g}" font-size="10" text-anchor="middle">"note A3, strong"</text>
  <rect x="204" y="30" width="90" height="36" rx="6" fill="#13241b" stroke="${C.v}"/><text x="249" y="52" fill="${C.w}" font-size="11" text-anchor="middle">Genesis makes sound</text><text x="145" y="80" fill="${C.w}" font-size="10" text-anchor="middle" opacity=".7">messages travel, not sound</text>`),
 logic:()=>svg(300,90,`<rect x="6" y="20" width="90" height="50" rx="8" fill="#13241b" stroke="${C.y}"/><text x="51" y="50" fill="${C.w}" font-size="11" text-anchor="middle">Genesis</text>
  <text x="150" y="34" fill="${C.g}" font-size="11" text-anchor="middle">MIDI = notes you can edit</text><text x="150" y="70" fill="${C.r}" font-size="11" text-anchor="middle">WAV = the real sound</text>
  <rect x="204" y="20" width="90" height="50" rx="8" fill="#13241b" stroke="${C.v}"/><text x="249" y="50" fill="${C.w}" font-size="11" text-anchor="middle">Logic Pro</text>`)
};

/* ---------- hands-on labs (small instruments inside the lesson) ---------- */
let labStop=null;function stopLab(){if(labStop){try{labStop()}catch(e){}labStop=null}}
function tone(f,dur,type,gain){const {c,bus}=GN().audio();if(c.state==='suspended')c.resume();const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(gain||.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur);o.connect(g);g.connect(bus);o.start();o.stop(c.currentTime+dur+.05)}
const LAB={
 freq(box,done){box.innerHTML=`<canvas class="ac-cv" width="600" height="150"></canvas><div class="ac-big"><b id="acHz">4</b> Hz <small>= <span id="acHz2">4</span> vibrations every second</small></div><input type="range" min="1" max="20" step="1" value="4" class="ac-range" id="acSl">`;
  const cv=box.querySelector('canvas'),x=cv.getContext('2d');let f=4,raf;
  const draw=()=>{raf=requestAnimationFrame(draw);const t=performance.now()/1000;x.clearRect(0,0,600,150);x.strokeStyle='#294535';for(let i=0;i<=10;i++){x.beginPath();x.moveTo(i*60,0);x.lineTo(i*60,150);x.stroke()}
   x.fillStyle='#F4F5E9';x.font='12px sans-serif';x.fillText('← 1 second →',250,145);x.strokeStyle='#FFC928';x.lineWidth=3;x.shadowColor='#FFC928';x.shadowBlur=8;x.beginPath();
   for(let px=0;px<=600;px+=2){const y=70-50*Math.sin(2*Math.PI*(f*px/600-t*.25));px?x.lineTo(px,y):x.moveTo(px,y)}x.stroke();x.shadowBlur=0};draw();
  box.querySelector('#acSl').oninput=e=>{f=+e.target.value;$('acHz').textContent=f;$('acHz2').textContent=f;if(f===10)done()};labStop=()=>cancelAnimationFrame(raf)},
 hear(box,done){const fs=[110,220,440,880];let n=new Set();box.innerHTML=`<div class="ac-btns">${fs.map(f=>`<button class="gn-btn ac-tone" data-f="${f}">${f} Hz</button>`).join('')}</div><p class="ac-note">Low numbers = slow vibration = low sound. Each one is <b>double</b> the last: an octave higher.</p>`;
  box.querySelectorAll('.ac-tone').forEach(b=>b.onclick=()=>{tone(+b.dataset.f,1.2,'sine',.3);b.classList.add('on');n.add(b.dataset.f);if(n.size>=4)done()})},
 clicks(box,done){box.innerHTML=`<div class="ac-big"><b id="acCps">2</b> clicks per second</div><input type="range" min="1" max="160" value="2" class="ac-range" id="acSl"><button class="gn-btn" id="acGo">▶ Start clicks</button><p class="ac-note" id="acMsg">Slide right slowly and listen.</p>`;
  let rate=2,on=false,tm=null,next=0;const {c,bus}=GN().audio();
  const tick=()=>{while(next<c.currentTime+.1){const o=c.createBufferSource(),b=c.createBuffer(1,64,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<64;i++)d[i]=(1-i/64)*(i%2?1:-1);o.buffer=b;const g=c.createGain();g.gain.value=.5;o.connect(g);g.connect(bus);o.start(next);next+=1/rate}};
  const msg=()=>{$('acMsg').textContent=rate<15?'You hear separate clicks: that is rhythm.':rate<30?'Clicks start to blur together…':'Now it is a buzz with a pitch! Rhythm became a note.'};
  box.querySelector('#acGo').onclick=e=>{on=!on;e.target.textContent=on?'■ Stop':'▶ Start clicks';if(on){if(c.state==='suspended')c.resume();next=c.currentTime+.05;tm=setInterval(tick,25)}else clearInterval(tm)};
  box.querySelector('#acSl').oninput=e=>{rate=+e.target.value;$('acCps').textContent=rate;msg();if(on&&rate>=40)done()};labStop=()=>clearInterval(tm)},
 waves(box,done){const tried=new Set();box.innerHTML=`<div class="ac-waves">${Object.keys(SH).map(k=>`<button class="ac-wv" data-k="${k}">${svg(120,50,`<path d="${wavePath(SH[k],2,120,18,25)}" stroke="${C.y}" fill="none" stroke-width="2.5"/>`)}<b>${k==='sawtooth'?'saw':k}</b></button>`).join('')}</div><p class="ac-note" id="acMsg">Tap each shape to hear it at 220 Hz. Same pitch, different colour.</p>`;
  const info={sine:'Smooth and pure. Deep bass and gentle drones.',triangle:'Soft, a little brighter. Flute-like.',sawtooth:'Buzzy and bright. Big synth leads and strings.',square:'Hollow and woody. Retro game sounds, clarinet-like.'};
  box.querySelectorAll('.ac-wv').forEach(b=>b.onclick=()=>{tone(220,1,b.dataset.k,b.dataset.k==='sine'?.3:.12);box.querySelectorAll('.ac-wv').forEach(x=>x.classList.toggle('on',x===b));$('acMsg').textContent=info[b.dataset.k];tried.add(b.dataset.k);if(tried.size>=4)done()})},
 ratios(box,done){const R=[['1×',1],['5/4',1.25],['3/2',1.5],['2×',2]];const on=new Set();
  box.innerHTML=`<p class="ac-note">Base tone: <b>220 Hz</b>. Tap ratios to stack them, then play.</p><div class="ac-btns">${R.map(([l,r])=>`<button class="gn-btn ac-r" data-r="${r}">${l}<small>${Math.round(220*r)} Hz</small></button>`).join('')}</div><button class="gn-btn" id="acPlay">▶ Play my chord</button><p class="ac-note" id="acMsg"></p>`;
  box.querySelectorAll('.ac-r').forEach(b=>b.onclick=()=>{const r=b.dataset.r;on.has(r)?on.delete(r):on.add(r);b.classList.toggle('on');tone(220*r,.6,'triangle',.15)});
  box.querySelector('#acPlay').onclick=()=>{on.forEach(r=>tone(220*r,2,'triangle',.12));const k=[...on].sort().join(',');const maj=k==='1,1.25,1.5';$('acMsg').innerHTML=maj?'✓ <b>4 : 5 : 6</b> = a major chord. Happy, bright.':on.size?'Nice. Try exactly <b>1×, 5/4, 3/2</b> for the major chord.':'Pick some ratios first.';if(maj)done()}},
 resonance(box,done){const MAT={Wood:{peak:180,decay:.25,col:C.y},Metal:{peak:880,decay:2.4,col:C.v},Glass:{peak:1400,decay:1.1,col:C.g}};const seen=new Set();
  box.innerHTML=`<div class="ac-sim">🧪 SIMULATED DATA · not a real measurement</div><div class="ac-btns">${Object.keys(MAT).map(k=>`<button class="gn-btn ac-m" data-k="${k}">${k}</button>`).join('')}</div><canvas class="ac-cv" width="600" height="150"></canvas><p class="ac-note" id="acMsg">Tap a material: see how long it rings after you strike it.</p>`;
  const cv=box.querySelector('canvas'),x=cv.getContext('2d');
  box.querySelectorAll('.ac-m').forEach(b=>b.onclick=()=>{const m=MAT[b.dataset.k];seen.add(b.dataset.k);x.clearRect(0,0,600,150);x.strokeStyle=m.col;x.lineWidth=2;x.beginPath();
   for(let px=0;px<600;px++){const t=px/600*3,y=75-60*Math.exp(-t/m.decay)*Math.sin(2*Math.PI*t*(m.peak/60));px?x.lineTo(px,y):x.moveTo(px,y)}x.stroke();x.fillStyle='#F4F5E9';x.font='12px sans-serif';x.fillText('0 s',4,145);x.fillText('3 s',570,145);
   const {c,bus}=GN().audio();const o=c.createOscillator(),g=c.createGain();o.frequency.value=m.peak;g.gain.setValueAtTime(.25,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+m.decay*2);o.connect(g);g.connect(bus);o.start();o.stop(c.currentTime+m.decay*2+.1);
   $('acMsg').innerHTML=`<b>${b.dataset.k}</b> (simulated): rings strongest near <b>${m.peak} Hz</b>, fades in about <b>${(m.decay*2).toFixed(1)} s</b>.`;if(seen.size>=2)done()})}
};

/* ---------- lessons ----------
 step: {st:stage, t:text (≤3 short sentences), pic, spot:'#id', task:'what to do', wait:fn(ev,data,mem)→true when done, lab, demo, q:{q,a:[...],ok}} */
const S={see:'See it',meet:'Meet the parts',watch:'Watch ESSI',copy:'Copy ESSI',exp:'Experiment',show:'Show me'};
const LESSONS=[
 {id:'s1',track:'Sound science',title:'Frequency',sub:'What a "Hz" really is',steps:[
  {st:'see',t:'Everything you hear is something shaking. Frequency counts how many shakes happen in one second. We measure it in Hertz (Hz).',lab:'freq',task:'Move the slider to 10 Hz.'},
  {st:'exp',t:'Real sound shakes much faster: hundreds of times a second. Tap each tone and listen to it climb.',lab:'hear',task:'Play all four tones.'},
  {st:'copy',t:'Your Genesis keyboard is a frequency machine. Every key is one exact frequency.',spot:'#gnKeys',task:'Play any key on the keyboard.',wait:(e)=>e==='note'},
  {st:'show',q:{q:'440 Hz means…',a:['440 vibrations every second','440 seconds long','440 times louder'],ok:0}}]},
 {id:'s2',track:'Sound science',title:'Rhythm to Pitch',sub:'When beats become a note',steps:[
  {st:'see',t:'A beat is a click that repeats. Make the clicks fast enough and your ear stops hearing clicks. It hears a note.',lab:'clicks',task:'Start the clicks and push past 40 per second.'},
  {st:'meet',t:'That is the secret link between drums and synths. Rhythm is slow frequency. Pitch is fast rhythm.',pic:'bpm'},
  {st:'show',q:{q:'At 100 clicks per second you hear…',a:['a note around 100 Hz','100 separate drum hits','silence'],ok:0}}]},
 {id:'s3',track:'Sound science',title:'Waveforms',sub:'The shape of a sound',steps:[
  {st:'see',t:'Two sounds can have the same pitch but a different shape. The shape gives the sound its colour.',lab:'waves',task:'Tap all four shapes.'},
  {st:'copy',t:'The Frequency Creator uses these same shapes. Pick one in the Wave box.',spot:'#gnWave',task:'Change the Wave.',wait:e=>e==='wave'},
  {st:'exp',t:'Now play a key and hear your new shape.',spot:'#gnKeys',task:'Play a key.',wait:e=>e==='note'},
  {st:'show',q:{q:'Which wave is smooth and pure, good for deep bass?',a:['Sine','Saw','Square'],ok:0}}]},
 {id:'s4',track:'Sound science',title:'Harmonic Ratios',sub:'Build a chord from numbers',steps:[
  {st:'see',t:'Chords are frequencies in simple number ratios. 2× is an octave. 3/2 is a fifth. 5/4 is a major third.',pic:'stack'},
  {st:'exp',t:'Build the major chord 4 : 5 : 6. That means 1×, 5/4 and 3/2.',lab:'ratios',task:'Play the 4 : 5 : 6 chord.'},
  {st:'copy',t:'Genesis can stack these for you on every key. Choose the Stack called Major 4:5:6.',spot:'#gnStack',task:'Set Stack to Major 4:5:6.',wait:(e,d)=>e==='stack'&&/4:5:6/.test(d)},
  {st:'exp',t:'One key now plays a whole chord. The line under the picture shows each frequency.',spot:'#gnKeys',task:'Play a key.',wait:e=>e==='note'},
  {st:'show',q:{q:'Doubling a frequency (2×) gives…',a:['the same note, one octave higher','a different random note','a quieter note'],ok:0}}]},
 {id:'s5',track:'Sound science',title:'Resonance',sub:'How things answer vibration',steps:[
  {st:'see',t:'Every object has frequencies it likes to ring at. Hit it and it answers with its own tone. That is resonance.',lab:'resonance',task:'Tap at least two materials.'},
  {st:'copy',t:'Now use the real lab. Scroll to the Resonance Laboratory, choose Tibetan bowl and tap Strike.',spot:'#rlLab',task:'Strike a material in the lab.',wait:e=>e==='rl-strike'},
  {st:'exp',t:'Change one thing only. Pick another material and run a sweep. The dotted line keeps your last result so you can compare.',spot:'#rlMat',task:'Run a sweep.',wait:e=>e==='rl-sweep'},
  {st:'meet',t:'Write what you saw in the Discovery Journal. Facts go in one box. What it means to you goes in its own box.',spot:'#rlSave',task:'Save a journal entry.',wait:e=>e==='rl-journal'},
  {st:'meet',t:'These numbers are simulated for learning. Switch to Live inputs with an air mic and a contact mic in your Volt 2, and the lab measures what really happens.'},
  {st:'show',q:{q:'The wood, metal and glass numbers in this lesson are…',a:['simulated examples','real measurements of my bowl','medical results'],ok:0}}]},

 {id:'g1',track:'Run your studio',title:'Control Your Studio',sub:'Transport and BAR.BEAT.DIV',steps:[
  {st:'see',t:'Play starts the music. Stop ends it. The gold numbers tell you where you are.',pic:'transport'},
  {st:'meet',t:'Read 3.2.1 as: bar 3, beat 2, first quarter of that beat. One bar holds 4 beats.',spot:'.gn-lcd'},
  {st:'copy',t:'Press Play and watch the first number count bars.',spot:'#gnPlay',task:'Press Play and let it reach bar 3.',wait:(e,d)=>e==='pos'&&d.bar>=3},
  {st:'copy',t:'Nice. Now stop it.',spot:'#gnStop',task:'Press Stop.',wait:e=>e==='stop'},
  {st:'show',q:{q:'In 3.2.1, the first number is the…',a:['bar','beat','BPM'],ok:0}}]},
 {id:'g2',track:'Run your studio',title:'Control the Speed',sub:'BPM and tempo',steps:[
  {st:'see',t:'BPM means beats per minute. A higher number packs more beats into the same time.',pic:'bpm'},
  {st:'meet',t:'This line does the maths for you while you work.',spot:'#gnMean'},
  {st:'copy',t:'Tap the BPM box, type 120 and press Enter.',spot:'#gnBpm',task:'Set the tempo to 120.',wait:(e,d)=>e==='bpm'&&d===120},
  {st:'exp',t:'Press Play and feel the faster pulse. Then set it back to any speed you like.',spot:'#gnPlay',task:'Press Play.',wait:e=>e==='play'},
  {st:'show',q:{q:'At 120 BPM, one beat lasts…',a:['half a second','one second','two seconds'],ok:0}}]},
 {id:'g3',track:'Run your studio',title:'Bring Your Pads to Life',sub:'Pads, velocity and banks',steps:[
  {st:'see',t:'Each pad plays a drum, a sound or your own song. Velocity is how hard you hit it.',pic:'velocity'},
  {st:'copy',t:'Tap a pad near its bottom edge for a soft hit.',spot:'#gnPads',task:'Play a soft hit.',wait:(e,d)=>e==='pad'&&d.v<.6},
  {st:'copy',t:'Now tap near the top edge for a hard hit. Watch it glow brighter.',spot:'#gnPads',task:'Play a hard hit.',wait:(e,d)=>e==='pad'&&d.v>.85},
  {st:'meet',t:'Banks hold 4 sets of 16 pads. Put songs and stems in Bank B and keep drums in Bank A.',spot:'#gnBanks',task:'Open Bank B.',wait:(e,d)=>e==='bank'&&d==='B'},
  {st:'exp',t:'Select a pad and tap Put my sound / song here to load a file from your phone. Then go back to Bank A.',spot:'#gnBanks',task:'Go back to Bank A.',wait:(e,d)=>e==='bank'&&d==='A'},
  {st:'show',q:{q:'Higher velocity usually gives…',a:['a louder, stronger sound','a faster tempo','a lower pitch'],ok:0}}]},
 {id:'g4',track:'Run your studio',title:'Create Your First Rhythm',sub:'The Zion Ring sequencer',steps:[
  {st:'see',t:'The ring is one bar cut into 16 steps. Light a step and the pad plays there, every time around.',pic:'ring'},
  {st:'watch',t:'Watch: ESSI plays a kick on steps 1, 5, 9 and 13. That is four on the floor.',demo:'ring'},
  {st:'copy',t:'Select the Kick pad (pad 1). Then tap steps 1, 5, 9 and 13 on the ring.',spot:'#gnRing',task:'Light kick steps 1, 5, 9, 13.',wait:()=>{const p=GN().pat()[0];return [0,4,8,12].every(i=>p[i])}},
  {st:'exp',t:'Press Play. Then add a snare on 5 and 13 if you want more.',spot:'#gnPlay',task:'Press Play.',wait:e=>e==='play'},
  {st:'show',q:{q:'Lighting more steps makes the BPM…',a:['stay the same: you just add more hits','go faster','go slower'],ok:0}}]},
 {id:'g5',track:'Run your studio',title:'Give It Groove',sub:'Swing, quantize, launch',steps:[
  {st:'see',t:'Straight timing is robot-even. Swing lets every second hit wait a little, so it bounces.',pic:'swing'},
  {st:'copy',t:'Slide Swing to the right while the beat plays.',spot:'#gnSwing',task:'Raise Swing past 20%.',wait:(e,d)=>e==='swing'&&d>=.2},
  {st:'meet',t:'Quantize snaps your recorded hits to the grid. 1/16 is the tightest.',spot:'#gnQuant',task:'Pick a Quantize value.',wait:e=>e==='quant'},
  {st:'meet',t:'Loops start waits so your song loops land on the next bar, right in time.',spot:'#gnLq',task:'Choose next bar.',wait:(e,d)=>e==='lq'&&d==='bar'},
  {st:'show',q:{q:'"Loops start: next bar" means…',a:['the loop waits and starts on the next bar','the loop plays slower','the loop is deleted'],ok:0}}]},
 {id:'g6',track:'Run your studio',title:'Build Sound From Frequency',sub:'Oscillators and the Stack',steps:[
  {st:'see',t:'An oscillator makes one steady vibration. The Stack mixes several at exact ratios.',pic:'stack'},
  {st:'copy',t:'Set Stack to Harmonic 1-8.',spot:'#gnStack',task:'Choose Harmonic 1-8.',wait:(e,d)=>e==='stack'&&/Harmonic/.test(d)},
  {st:'exp',t:'Play A3 (the A under the C4 label). The line under the picture shows 220, 440, 660 Hz and more (with A = 440).',spot:'#gnKeys',task:'Play A3.',wait:(e,d)=>e==='note'&&d.m%12===9},
  {st:'show',q:{q:'1× is 220 Hz. What is 3×?',a:['660 Hz','223 Hz','440 Hz'],ok:0}}]},
 {id:'g7',track:'Run your studio',title:'Shape Your Sound',sub:'Filter, attack, release',steps:[
  {st:'see',t:'The filter is a brightness control. Cutoff is where the highs start to fade.',pic:'filter'},
  {st:'copy',t:'Drag the Cutoff knob down while you play a key.',spot:'.gn-knob[data-k="cutoff"]',task:'Turn Cutoff.',wait:(e,d)=>e==='knob'&&d==='cutoff'},
  {st:'meet',t:'Attack is how slowly a sound fades in. Release is how slowly it fades out.',pic:'env'},
  {st:'copy',t:'Turn Attack up, then Release up. Play a key to hear a slow swell.',spot:'.gn-knob[data-k="attack"]',task:'Turn Attack and Release.',wait:(e,d,m)=>{if(e==='knob')m[d]=1;return m.attack&&m.release}},
  {st:'show',q:{q:'Which knob makes a sound fade away more slowly?',a:['Release','Cutoff','Drive'],ok:0}}]},
 {id:'g8',track:'Run your studio',title:'Move Your Sound',sub:'The XY effects pad',steps:[
  {st:'see',t:'One finger, two controls. Sideways changes the filter. Up and down changes the space (reverb and echo).',pic:'xy'},
  {st:'copy',t:'Play a loop or the beat, then drag your finger corner to corner.',spot:'#gnXY',task:'Move across the whole pad.',wait:(e,d,m)=>{if(e!=='xy')return;m.x0=Math.min(m.x0??1,d.nx);m.x1=Math.max(m.x1??0,d.nx);m.y0=Math.min(m.y0??1,d.ny);m.y1=Math.max(m.y1??0,d.ny);return m.x1-m.x0>.5&&m.y1-m.y0>.5}},
  {st:'show',q:{q:'How many settings does the XY pad move at once?',a:['Two','One','Eight'],ok:0}}]},
 {id:'g9',track:'Run your studio',title:'Connect Your Instruments',sub:'MIDI, wheels, sustain, Learn',steps:[
  {st:'see',t:'MIDI carries instructions, not sound. "Play A3, hard" travels down the cable and Genesis makes the sound.',pic:'midi'},
  {st:'meet',t:'Until your Launchkey is plugged in, this simulated one sends the exact same messages.',spot:'#gnCtrl'},
  {st:'copy',t:'Push the PITCH wheel up or down while holding a key. It springs back.',spot:'#gnBendW',task:'Bend the pitch.',wait:(e,d)=>e==='bend'&&Math.abs(d)>.3},
  {st:'copy',t:'Turn SUSTAIN on, play a few keys and let go. They keep ringing. Turn it off to let them fade.',spot:'#gnSus',task:'Use Sustain.',wait:(e,d)=>e==='sus'&&d===true},
  {st:'copy',t:'Shift the keyboard one octave.',spot:'#gnCtrl',task:'Tap an Oct button.',wait:e=>e==='oct'},
  {st:'meet',t:'MIDI Learn links a real knob to a screen knob. Tap MIDI Learn, tap Cutoff, then turn a knob on your Launchkey. That part needs the real keyboard.',spot:'#gnLearn'},
  {st:'show',q:{q:'Does MIDI carry the actual sound of your instrument?',a:['No, it carries instructions','Yes, the full audio','Only the drums'],ok:0}}]},
 {id:'g10',track:'Run your studio',title:'Take It Into Logic',sub:'Logic Link, MIDI and WAV',steps:[
  {st:'see',t:'MIDI keeps your notes editable. WAV keeps the real sound you made.',pic:'logic'},
  {st:'copy',t:'Export your beat and recorded keys as a MIDI file.',spot:'#gnExport2',task:'Tap MIDI (drums + keys).',wait:e=>e==='export'},
  {st:'meet',t:'Bounce WAV records everything you play into an audio file. Tap it, play, tap again to finish.',spot:'#gnBounce',task:'Start a bounce.',wait:e=>e==='bounce'},
  {st:'exp',t:'Tap Bounce again to finish and save the WAV. Drop both files into Logic at bar 1.',spot:'#gnBounce'},
  {st:'show',q:{q:'Which file lets you swap your synth for another instrument in Logic?',a:['The MIDI file','The WAV file','Neither'],ok:0}}]}
];

/* ---------- progress ---------- */
let PR={};try{PR=JSON.parse(st('ac_prog')||'{}')}catch(e){}
const save=()=>st('ac_prog',JSON.stringify(PR));

/* ---------- panel ---------- */
const A={open:false,L:null,i:0,ok:false,mem:{},picked:null};
function panel(){let p=$('acPanel');if(p)return p;p=document.createElement('div');p.id='acPanel';p.className='ac-panel';document.body.appendChild(p);return p}
function clearSpot(){document.querySelectorAll('.ac-spot').forEach(e=>e.classList.remove('ac-spot'))}
function layout(){document.body.classList.toggle('ac-side',A.open&&innerWidth>=680);document.body.classList.toggle('ac-on',A.open)}
function openAcademy(){A.open=true;A.L=null;layout();renderList()}
function close(){A.open=false;stopLab();clearSpot();panel().remove();layout();try{window.essiSpeak&&document.documentElement.dataset.essi==='speaking'&&window.essiSpeak('')}catch(e){}}
function head(extra){return `<div class="ac-head"><span class="ac-ankh">☥</span><div><b>ESSI ACADEMY</b><small>${extra||'Learn by seeing, hearing, touching and creating'}</small></div><button class="ac-x" id="acX" aria-label="Close">✕</button></div>`}
function renderList(){stopLab();clearSpot();const p=panel();const done=LESSONS.filter(l=>PR[l.id]).length;
  const tracks=[...new Set(LESSONS.map(l=>l.track))];
  p.innerHTML=head(`${done} of ${LESSONS.length} lessons finished`)+`<div class="ac-prog"><i style="width:${done/LESSONS.length*100}%"></i></div>`+
   tracks.map(t=>`<div class="ac-track">${t}</div>`+LESSONS.filter(l=>l.track===t).map(l=>`<button class="ac-item ${PR[l.id]?'done':''}" data-id="${l.id}"><span class="ac-num">${PR[l.id]?'✓':LESSONS.indexOf(l)+1}</span><span><b>${l.title}</b><small>${l.sub} · ${l.steps.length} steps</small></span></button>`).join('')).join('')+
   `<p class="ac-foot">Tip: tap <b>?</b> in the Genesis bar, then tap anything for a quick explanation.</p>`;
  $('acX').onclick=close;p.querySelectorAll('.ac-item').forEach(b=>b.onclick=()=>startLesson(b.dataset.id))}
function startLesson(id){A.L=LESSONS.find(l=>l.id===id);A.i=0;showStep()}
function showStep(){stopLab();clearSpot();const L=A.L,s=L.steps[A.i],p=panel();A.ok=!s.task&&!s.q&&!s.lab;A.mem={};A.picked=null;
  const n=LESSONS.indexOf(L)+1;
  p.innerHTML=head(`Lesson ${n} · ${L.title}`)+`<div class="ac-steps">${L.steps.map((_,j)=>`<i class="${j<A.i?'d':j===A.i?'c':''}"></i>`).join('')}</div>
   <div class="ac-stage">${S[s.st]} <small>· step ${A.i+1} of ${L.steps.length}</small></div>
   ${s.t?`<p class="ac-t">${s.t}</p>`:''}
   ${s.pic?`<div class="ac-picw">${PIC[s.pic]()}</div>`:''}
   ${s.lab?`<div class="ac-lab" id="acLab"></div>`:''}
   ${s.demo?`<button class="gn-btn ac-demo" id="acDemo">▶ Watch ESSI</button>`:''}
   ${s.q?`<p class="ac-t"><b>${s.q.q}</b></p><div class="ac-quiz">${s.q.a.map((a,j)=>`<button class="ac-ans" data-j="${j}">${a}</button>`).join('')}</div><p class="ac-fb" id="acFb"></p>`:''}
   ${s.task?`<div class="ac-task" id="acTask"><span>👉</span> ${s.task}</div>`:''}
   <div class="ac-nav"><button class="gn-btn" id="acBack">◀ Back</button><button class="gn-btn" id="acSay">🔊 Listen</button><button class="gn-btn ac-next" id="acNext">${A.i===L.steps.length-1?'Finish ✓':'Next ▶'}</button></div>`;
  $('acX').onclick=close;$('acBack').onclick=()=>{if(A.i>0){A.i--;showStep()}else renderList()};
  $('acSay').onclick=e=>say((s.t||'')+' '+(s.task?'Your task: '+s.task:'')+(s.q?' '+s.q.q:''),e.currentTarget);
  $('acNext').onclick=next;
  if(s.spot){const el=document.querySelector(s.spot);if(el){if(window.Studio)Studio.reveal(el);el.classList.add('ac-spot');setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:innerWidth>=680?'center':'start'}),60)}}
  if(s.lab)LAB[s.lab]($('acLab'),complete);
  if(s.demo)$('acDemo').onclick=()=>demo(s.demo);
  if(s.q)p.querySelectorAll('.ac-ans').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;p.querySelectorAll('.ac-ans').forEach(x=>x.classList.remove('ok','no'));
    if(j===s.q.ok){b.classList.add('ok');$('acFb').innerHTML='✓ Yes! '+(['Exactly right.','You got it.','That is it.'][A.i%3]);complete()}else{b.classList.add('no');$('acFb').textContent='Not quite. Look again and try another answer.'}});
  if(s.wait&&s.wait('check',null,A.mem))complete();
  upd()}
function upd(){const b=$('acNext');if(b)b.disabled=!A.ok}
function complete(){if(A.ok)return;A.ok=true;const t=$('acTask');if(t){t.classList.add('ok');t.innerHTML='<span>✓</span> Done! Tap Next.'}upd()}
function next(){if(!A.ok)return;const L=A.L;if(A.i<L.steps.length-1){A.i++;showStep()}else{PR[L.id]=Date.now();save();finish()}}
function finish(){clearSpot();const p=panel(),i=LESSONS.indexOf(A.L),nx=LESSONS[i+1];
  p.innerHTML=head('Lesson complete')+`<div class="ac-done"><div class="ac-star">☥</div><b>${A.L.title}: finished</b><p>You did it with your own hands. That is what counts here.</p></div><div class="ac-nav">${nx?`<button class="gn-btn ac-next" id="acNx">Next: ${nx.title} ▶</button>`:''}<button class="gn-btn" id="acAll">All lessons</button></div>`;
  $('acX').onclick=close;$('acAll').onclick=renderList;if(nx)$('acNx').onclick=()=>startLesson(nx.id);say('Lesson complete. '+A.L.title+'.')}
function demo(k){if(k==='ring'){GN().selPad(0);[0,1,2,3].forEach(j=>setTimeout(()=>GN().playPad(0,.95),j*500))}}

/* events from Genesis */
function onEv(e,d){if(!A.open||!A.L||A.ok)return;const s=A.L.steps[A.i];if(s&&s.wait&&s.wait(e,d,A.mem))complete();
  if(s&&s.wait&&(e==='ring'||e==='pad'))if(s.wait('check',null,A.mem))complete()}

/* ---------- Quick Help: tap ? then tap anything ---------- */
const HELP=[
 ['#gnPlay','Play','Starts the beat and your loops. Tap again to stop.'],['#gnStop','Stop','Stops everything that is playing.'],['#gnRec','Record','Records the pads and keys you play into the beat, in time.'],
 ['#gnRew','Back to start','Jumps back to bar 1.'],['#gnCyc','Cycle','Keeps repeating the bar, like a loop.'],['#gnClick','Metronome','A click on every beat to help you play in time.'],
 ['.gn-lcd','Position display','BAR.BEAT.DIV: 3.2.1 means bar 3, beat 2, first quarter of the beat. KEY is the last note you played. REFERENCE is your tuning (A = 440 Hz or 432 Hz).'],
 ['#gnBpm','BPM','Beats per minute: the speed. 120 BPM = one beat every half second.'],['#gnMean','What it means','Plain-language maths of your tempo, swing and quantize. It updates as you change things.'],
 ['#gnMeter','Level meter','How loud Genesis is right now. Red means too loud.'],
 ['#gnMidi','Connect MIDI','Finds keyboards plugged in by USB. Chrome asks permission the first time.'],['#gnDevs','Devices','REAL = a plugged-in keyboard. SIMULATED = the on-screen one, for practice.'],
 ['#gnOut','Send to','Sends what you play out to another device, like Logic on your Mac.'],['#gnEcho','Keys also play it','Your pads and keys are also sent out to the device in Send to.'],
 ['#gnIn','Mic / interface in','Which microphone or audio interface the tuner listens to.'],['#gnLearn','MIDI Learn','Links a real knob or button to a screen control. Tap Learn, tap the screen control, then move the real one.'],
 ['#gnPanic','Panic','Stops stuck notes instantly.'],['#gnBanks','Banks A–D','Four sets of 16 pads. Keep drums in A and songs, stems or samples in B, C, D.'],
 ['#gnPads','Performance pads','Tap to play. Low on the pad = soft, high = hard. Your Launchkey pads play these too.'],['#gnPadEdit','Pad settings','Load your own sound, choose One shot, Loop or Hold, and set its level.'],
 ['#gnRing','Zion Ring','One bar cut into 16 steps. Tap a step to make the selected pad play there.'],['#gnSwing','Swing','Makes every second step wait a little, for a bouncy groove.'],
 ['#gnQuant','Quantize','Snaps your recorded hits to the nearest step so they land in time.'],['#gnLq','Loops start','When a loop pad starts: on the next bar, next beat, or right away.'],
 ['#gnClear','Clear pad','Removes all steps of the selected pad from the ring.'],['#gnUndo','Undo','Takes back your last change to the ring.'],['#gnExport','MIDI for Logic','Saves the ring beat as a MIDI file Logic can open.'],
 ['#gnWave','Wave','The shape of each oscillator: sine (smooth), triangle (soft), saw (bright), square (hollow).'],['#gnStack','Stack','How many oscillators play together and at which ratios. 2× = octave, 3/2 = fifth.'],
 ['#gnStackView','Stack picture','Each bar is one oscillator. Taller = louder. Further right = higher frequency.'],['#gnStackInfo','Stack frequencies','The exact frequencies you hear when you play A3.'],
 ['.gn-knob[data-k="cutoff"]','Cutoff','Brightness. Lower it to make the sound darker and softer.'],['.gn-knob[data-k="res"]','Resonance','Adds a ring right at the cutoff point.'],
 ['.gn-knob[data-k="attack"]','Attack','How slowly the sound fades in.'],['.gn-knob[data-k="release"]','Release','How slowly the sound fades out after you let go.'],
 ['.gn-knob[data-k="reverb"]','Reverb','Space, like playing in a big hall.'],['.gn-knob[data-k="delay"]','Delay','Echoes in time with the BPM.'],
 ['.gn-knob[data-k="drive"]','Drive','Adds grit and warmth by pushing the sound harder.'],['.gn-knob[data-k="vol"]','Volume','The overall loudness of Genesis.'],
 ['#gnSync','Timing','Genesis leads, or Genesis follows Logic using MIDI clock.'],['#gnClk','Send MIDI clock','Lets another device follow Genesis tempo.'],
 ['#gnSongFile','Load my song','Load a song bounced from Logic to play and freestyle over.'],['#gnSongBpm','Song BPM','Tell Genesis the song tempo so the beat lines up.'],
 ['#gnSongMute','Song on/off','Mutes or unmutes your loaded song.'],['#gnBounce','Bounce WAV','Records everything Genesis plays into a WAV audio file.'],['#gnExport2','MIDI (drums + keys)','Saves your beat and recorded keys together as one MIDI file.'],
 ['#gnClrKeys','Clear recorded keys','Deletes the key notes you recorded.'],['#gnXY','XY pad','Sideways = filter brightness. Up = more space (reverb and echo). Let go and it resets.'],
 ['#gnBendW','Pitch wheel','Bends the note up or down. It springs back to the middle.'],['#gnModW','Mod wheel','Adds vibrato (a gentle wobble in pitch).'],
 ['#gnOctD','Octave down','Moves the keyboard 12 notes lower.'],['#gnOctU','Octave up','Moves the keyboard 12 notes higher.'],['#gnSus','Sustain','Like a piano pedal: notes keep ringing after you let go.'],
 ['#gnKeys','Keyboard','Each key is one exact frequency. Low on the key = soft, near the bottom = hard.'],['#gnTeach','Teach me','Opens ESSI Academy: short hands-on lessons.'],
 ['.lx-ib[data-t="lib"]','Library (Y)','Sounds for your keyboard: harmonic stacks, waves, drum banks and your own saved Jah Rasta sounds.'],['.lx-ib[data-t="insp"]','Inspector (I)','Settings for the selected track: region info, its channel strip and MIDI in/out.'],['.lx-ib[data-t="smart"]','Smart Controls (B)','The knobs that shape your sound, plus the XY pad.'],['.lx-ib[data-t="mixer"]','Mixer (X)','A channel strip per track: volume, pan, mute, solo, meters and plug-ins.'],['.lx-ib[data-t="piano"]','Editors (E / P)','The Piano Roll: see, add, move and stretch the notes you recorded.'],['.lx-ib[data-t="loops"]','Live Loops (O)','Your 16 performance pads and banks.'],['.lx-ib[data-t="jam"]','ESSI Live Jam (J)','ESSI listens to your chords, key and pulse and plays with you.'],['.lx-ib[data-t="light"]','Zion Light (L)','Lights follow your playing: on screen, on a projector, or real LED and DMX lights.'],
 ['#lxArrC','Tracks area','Each row is a track. Coloured blocks are regions. Tap the ruler to move the playhead. Drag in the ruler to make a yellow cycle area that repeats.'],['#lxHeads','Track headers','Tap to select a track. M mutes it, S solos it. Double-tap to open its editor.'],['#lxMixer','Mixer','Faders set each track\'s volume. Tap a plug-in slot to open its window.'],['#lxPR','Piano Roll','Tap empty space to add a note. Drag to move it. Drag its right edge to make it longer. Colour shows how hard it was played: green soft, red hard.'],
 ['.ej-modes','ESSI modes','Follow: bass and pad under your chords. Respond: also answers your melodies. Evolve: also joins your groove. Silence: ESSI only listens.'],['.ej-read','What ESSI hears','Your chord, your key, whether you have a steady pulse, and which movement you are in.'],['#zlStage','Zion Light stage','A preview of the room. The same picture can fill a projector and drive LED and DMX lights.'],['#zlFullB','Full-screen stage','Fills a screen or projector with the light show. Press Esc to leave.'],
 ['#lxNew','New Tracks (⌥⌘N)','Add instrument, drum, audio, ESSI or lab tracks. Choose the sound and how many.'],['.lx-addrow','New Track','Same as ⌥⌘N: opens the New Tracks dialog.'],['#lxDup','Duplicate (⌘D)','Copies the selected track with its sound. ⌥⇧⌘D also copies its notes.'],['#lxDel','Delete (⌘⌫)','Deletes the selected track. ⌘Z brings it back.'],['#lxUndo','Undo (⌘Z)','Undoes the last track change.'],
 ['.lx-search','Library search','Type any word: a name, a category or a feel ("warm", "bass", "bell"). ↑ ↓ loads each sound so you hear it right away.'],['.lx-cats','Categories','Browse by type. ★ Favorites and Recent keep your go-to sounds close.'],['.lx-fader','Fader','Drag to set the volume in dB. ⌥-click = 0 dB. Double-click to type a number.'],['.lx-knob','Knob','Drag up or down. Double-click to reset.'],['.lx-eq','EQ view','Shows the shape of this track\'s filter.'],['.lx-pkn','Peak','The loudest point in the last moments. Red means it clipped: click to clear.'],['.lx-slot.inst','Instrument slot','Opens the Zion Synth editor for this track (or the kit for drums).'],
 ['#zpNew','New project','Makes a new project folder inside your home folder, with Audio Files, MIDI, Bounces, Stems and Resonance folders, like a Logic project.'],['#zpOpen','Open project','Opens a project you saved before: beat, synth, keys, pads and sounds come back.'],
 ['#zpSave','Save','Saves the project into its folder (Cmd+S on the Mac). On the phone it saves one .zip.'],['#zpRoot','Home folder','The one folder where all your Electro Tuner projects live. Choose it once.'],['#zpAuto','Auto-save','Saves by itself a few seconds after every change.'],['.zp-info','Project','Which project is open and whether everything is saved. While a project is open, every export goes into its folder.'],
 ['#gnPkg','Logic Package','Makes one ZIP for Logic: a MIDI file, a WAV for every pad you used, your keys, your song and a full mix. All start at bar 1, so they line up.'],['#gnPkgBars','Bars','How many bars to put in the Logic Package.'],
 ['.rl-stages','Experiment steps','Question, generate, measure, compare, understand, create. The gold one is where you are.'],['#rlSim','Simulated','Practice with example materials. Clearly labeled: not real measurements.'],
 ['#rlLive','Live inputs','Uses your real mics. Input 1 = air mic (the source). Input 2 = contact mic touching the material.'],['#rlMat','Material','What you are testing. Custom lets you set its main ring and ring time.'],
 ['#rlF0','Sweep start','The lowest frequency the sweep begins with.'],['#rlF1','Sweep end','The highest frequency the sweep glides up to.'],['#rlAmp','Level','How loud the sweep plays. Keep it comfortable.'],['#rlDur','Time','How many seconds the sweep takes. Slower sweeps give clearer results.'],
 ['#rlSweep','Run sweep','Plays a tone that glides from low to high, so you can see which frequencies make the material ring strongest.'],['#rlStrike','Strike','Simulated: a strike of the material. Live: strike your real material and it measures how long it rings.'],
 ['#rlSpec','Spectrum','Left = low, right = high. The bright line is how strongly the material answers. Red dots are its resonance peaks.'],['#rlWave','Waveform + phase','Blue is the source. The coloured wave is the material. Smaller = weaker answer. Shifted = it answers a little late (phase).'],
 ['#rlDecay','Decay','How fast the ringing fades. Long and slow = the material keeps singing.'],['#rlWav','Save WAV','Saves the material sound to use in Logic.'],['#rlPad','Put on pad','Loads the material sound onto the selected Genesis pad.'],
 ['#rlSave','Save entry','Saves your question, facts and personal meaning to the Discovery Journal on this phone.']];
let qh=false;
function qhToggle(){qh=!qh;document.body.classList.toggle('ac-qh',qh);const b=$('gnHelp');if(b)b.classList.toggle('on',qh);if(!qh)qhClose();else qhShow(null,'Quick Help','Tap anything in Genesis to see what it does. Tap ? again to finish.')}
function qhClose(){const b=$('acBub');if(b)b.remove()}
function qhShow(el,t,x){qhClose();const b=document.createElement('div');b.id='acBub';b.className='ac-bub';b.innerHTML=`<b>${t}</b><p>${x}</p><div><button class="gn-btn" id="acBubSay">🔊</button><button class="gn-btn" id="acBubX">OK</button></div>`;document.body.appendChild(b);
  const r=el?el.getBoundingClientRect():{left:innerWidth/2-130,bottom:80,top:80};const bw=Math.min(280,innerWidth-16);b.style.width=bw+'px';
  b.style.left=clamp(r.left,8,innerWidth-bw-8)+'px';const below=r.bottom+8;b.style.top=(below+140<innerHeight?below:Math.max(8,r.top-150))+'px';
  $('acBubSay').onclick=e=>say(t+'. '+x,e.currentTarget);$('acBubX').onclick=()=>{qhClose()}}
document.addEventListener('pointerdown',e=>{if(!qh)return;const root=$('genesisRoot');if(!root||!root.contains(e.target))return;if(e.target.closest('#gnHelp'))return;
  for(let el=e.target;el&&el!==root;el=el.parentElement){const h=HELP.find(([sel])=>el.matches(sel));if(h){e.preventDefault();e.stopPropagation();qhShow(el,h[1],h[2]);return}}
  e.preventDefault();e.stopPropagation();qhShow(e.target,'Not explained yet','ESSI has no note for this part yet.')},true);
document.addEventListener('click',e=>{if(!qh)return;const root=$('genesisRoot');if(root&&root.contains(e.target)&&!e.target.closest('#gnHelp')){e.preventDefault();e.stopPropagation()}},true);

/* ---------- hook into Genesis ---------- */
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_((e,d)=>{onEv(e,d);if(e==='built')wire()});wire()}
function wire(){const t=$('gnTeach'),h=$('gnHelp');if(t&&!t._w){t._w=1;t.onclick=()=>A.open?close():openAcademy()}if(h&&!h._w){h._w=1;h.onclick=qhToggle}}
addEventListener('resize',layout);
window.Academy={open:openAcademy,close,start:startLesson,lessons:LESSONS,help:HELP,_state:()=>({open:A.open,lesson:A.L&&A.L.id,step:A.i,ok:A.ok,progress:PR})};
hook();
})();
