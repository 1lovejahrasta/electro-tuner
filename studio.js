/* ============================================================
   ZION STUDIO · Logic Pro X layout for Genesis
   Same places, same keys as Logic, Zion 3000 / Jah Rasta look.
   Control Bar · Library (Y) · Inspector (I) · Tracks + Arrange
   Lower: Smart Controls (B) · Mixer (X) · Piano Roll (P) · Step Sequencer · Live Loops (O)
          ESSI Live Jam (J) · Zion Light (L)
   Space play/stop · Return to start · R record · C cycle · K click · , . bar back/forward
   E main editor · M mute · S solo · ↑↓ track · Q quantize · ⌫ delete note · ⌘S save
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];const nn=m=>NN[m%12]+(Math.floor(m/12)-1);
const TR=[{k:'drums',n:'Zion Drums',ic:'🥁',col:'#FF3434',sub:'Zion Ring · 16 pads'},{k:'keys',n:'Frequency Creator',ic:'🎹',col:'#FFC928',sub:'your Launchkey'},{k:'song',n:'My Song',ic:'🎵',col:'#4FC3FF',sub:'audio from Logic'},{k:'essi',n:'ESSI Live Jam',ic:'🤖',col:'#8270FF',sub:'plays with you'},{k:'lab',n:'Resonance Lab',ic:'🔔',col:'#00FF85',sub:'matter + vibration'}];
const S={on:st('lx_on')!=='0',lib:st('lx_lib')==='1',insp:st('lx_insp')===null?innerWidth>900:st('lx_insp')==='1',lower:st('lx_lower')||'smart',lowerOpen:st('lx_lowerOpen')!=='0',sel:'keys',ppb:+st('lx_ppb')||90,keysOn:st('lx_keys')!=='0',
  pr:{sel:null,drag:null,snap:1,top:84,rows:36,ppb:160}};
const LOWER=[['smart','Smart Controls','B'],['mixer','Mixer','X'],['piano','Piano Roll','P'],['step','Step Sequencer','⇧P'],['loops','Live Loops','O'],['jam','ESSI Live Jam','J'],['light','Zion Light','L']];

/* ---------- build the Logic window ---------- */
function build(){const root=$('genesisRoot');if(!root||!S.on||root.classList.contains('lx'))return;if(!document.querySelector('#genesisRoot .gn-bar'))return;
  root.classList.add('lx');const head=root.querySelector('.gn-head'),proj=$('gnProj'),bar=root.querySelector('.gn-bar'),mean=$('gnMean'),midi=root.querySelector('.gn-midi'),learn=$('gnLearnBar'),grid=root.querySelector('.gn-grid');
  const card=c=>root.querySelector('.gn-card.'+c);const perf=card('gn-perf'),seq=card('gn-seq'),syn=card('gn-synth'),link=card('gn-link'),xy=card('gn-xycard');
  const W=document.createElement('div');W.className='lx-win';W.innerHTML=`
  <div class="lx-cbar">
   <div class="lx-cl"><button class="lx-ib" data-t="lib" title="Library (Y)">📚<b>Y</b></button><button class="lx-ib" data-t="insp" title="Inspector (I)">ⓘ<b>I</b></button><button class="lx-ib" data-t="smart" title="Smart Controls (B)">🎛<b>B</b></button><button class="lx-ib" data-t="mixer" title="Mixer (X)">🎚<b>X</b></button><button class="lx-ib" data-t="piano" title="Editors (E / P)">✎<b>E</b></button></div>
   <div class="lx-cc" id="lxCC"></div>
   <div class="lx-cr"><button class="lx-ib" data-t="loops" title="Live Loops / pads (O)">▦<b>O</b></button><button class="lx-ib jam" data-t="jam" title="ESSI Live Jam (J)">🤖<b>J</b></button><button class="lx-ib light" data-t="light" title="Zion Light (L)">💡<b>L</b></button><span id="lxCR2"></span></div>
  </div>
  <div class="lx-main"><aside class="lx-lib" id="lxLib"></aside><aside class="lx-insp" id="lxInsp"></aside>
   <section class="lx-tracks"><div class="lx-ttool"><span class="lx-tt">Tracks</span><button class="gn-btn sm" id="lxZo" title="Zoom out (⌘←)">−</button><button class="gn-btn sm" id="lxZi" title="Zoom in (⌘→)">＋</button><span class="lx-hint">tap the ruler to move the playhead · drag in the ruler for a cycle · double-tap a region to edit</span></div>
    <div class="lx-tbody"><div class="lx-heads" id="lxHeads"></div><div class="lx-arr" id="lxArr"><canvas id="lxArrC"></canvas></div></div></section></div>
  <div class="lx-lower" id="lxLower"><div class="lx-ltabs" id="lxTabs"></div><div class="lx-lbody">
   <div class="lx-pane" data-p="smart"></div><div class="lx-pane" data-p="mixer"><div class="lx-mixer" id="lxMixer"></div></div>
   <div class="lx-pane" data-p="piano"><div class="lx-prtool" id="lxPrTool"></div><div class="lx-prwrap"><canvas id="lxPR"></canvas></div></div>
   <div class="lx-pane" data-p="step"></div><div class="lx-pane" data-p="loops"></div><div class="lx-pane" data-p="jam" id="lxJam"></div><div class="lx-pane" data-p="light" id="lxLight"></div></div></div>
  <div class="lx-more"><details id="lxMoreD"><summary>More: Logic Link · Resonance Lab</summary><div id="lxMore"></div></details></div>`;
  // place pieces
  head.after(W);W.before(proj);
  const cc=W.querySelector('#lxCC');[...bar.children].forEach(ch=>cc.appendChild(ch));bar.remove();
  // move Teach + ? to right of control bar
  const cr=W.querySelector('#lxCR2');['gnTeach','gnHelp'].forEach(id=>{const b=$(id);if(b)cr.appendChild(b)});
  const cv=document.createElement('button');cv.className='lx-ib';cv.title='Classic Genesis view';cv.textContent='⇄';cv.onclick=()=>{if(confirm('Switch to the classic Genesis view? (You can come back with the 🎛 Studio view button.)')){st('lx_on','0');location.reload()}};cr.appendChild(cv);
  W.after(mean);
  const insp=W.querySelector('#lxInsp');insp.innerHTML=`<div class="lx-ih">Inspector</div><div id="lxRegion"></div><div id="lxStrip"></div><details class="lx-sec" open><summary>MIDI In / Out</summary><div id="lxMidi"></div></details>`;W.querySelector('#lxMidi').appendChild(midi);if(learn)W.querySelector('#lxMidi').appendChild(learn);
  const pane=p=>W.querySelector(`.lx-pane[data-p="${p}"]`);
  if(syn)pane('smart').appendChild(syn);if(xy)pane('smart').appendChild(xy);if(seq)pane('step').appendChild(seq);if(perf)pane('loops').appendChild(perf);
  const more=W.querySelector('#lxMore');if(link)more.appendChild(link);const lab=$('rlLab');if(lab)more.appendChild(lab);
  if(grid&&!grid.children.length)grid.remove();
  // keyboard strip at the bottom, ⌘K toggles (Musical Typing spot in Logic)
  const ctrl=$('gnCtrl'),keys=$('gnKeys');if(ctrl){const kb=document.createElement('div');kb.className='lx-kb';kb.id='lxKb';ctrl.before(kb);kb.appendChild(ctrl);if(keys)kb.appendChild(keys);kb.hidden=!S.keysOn}
  W.querySelector('#lxTabs').innerHTML=LOWER.map(([k,n,key])=>`<button class="lx-tab" data-p="${k}">${n} <b>${key}</b></button>`).join('')+`<button class="lx-tab lx-close" id="lxLClose" title="Hide (E)">▾</button>`;
  W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.onclick=()=>lower(b.dataset.p,true));$('lxLClose').onclick=()=>{S.lowerOpen=false;st('lx_lowerOpen','0');layout()};
  W.querySelectorAll('.lx-ib[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='lib')toggle('lib');else if(t==='insp')toggle('insp');else lower(t)});
  $('lxZi').onclick=()=>zoom(1.25);$('lxZo').onclick=()=>zoom(.8);
  arrInit();prInit();mixerBuild();libBuild();layout();renderAll();
  GN().on_((e,d)=>{if(['mix'].includes(e))mixerSync();if(['note','noteoff','dirty','stop','cycle','goto'].includes(e)){renderArr();inspector();if(S.lowerOpen&&S.lower==='piano')prDraw()}if(['project','bank','stack','wave'].includes(e))renderAll();if(e==='play')loop()});
  loop();emit('studio')}
function emit(n,d){try{GN().emit(n,d)}catch(e){}}
function toggle(w){S[w]=!S[w];st('lx_'+w,S[w]?'1':'0');layout()}
function lower(p,force){if(S.lower===p&&S.lowerOpen&&!force){S.lowerOpen=false}else{S.lower=p;S.lowerOpen=true}st('lx_lower',S.lower);st('lx_lowerOpen',S.lowerOpen?'1':'0');layout();if(p==='piano')setTimeout(prDraw,30);if(p==='mixer')mixerSync();emit('lower',p)}
function layout(){const W=document.querySelector('.lx-win');if(!W)return;W.classList.toggle('show-lib',S.lib);W.classList.toggle('show-insp',S.insp);
  W.querySelectorAll('.lx-ib[data-t]').forEach(b=>{const t=b.dataset.t;b.classList.toggle('on',t==='lib'?S.lib:t==='insp'?S.insp:(S.lowerOpen&&S.lower===t))});
  $('lxLower').hidden=!S.lowerOpen;W.querySelectorAll('.lx-pane').forEach(p=>p.hidden=p.dataset.p!==S.lower);W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===S.lower));
  setTimeout(()=>{arrSize();prDraw()},20)}
function reveal(el){if(!el||!document.querySelector('.lx-win'))return;const p=el.closest('.lx-pane');if(p&&(p.hidden||!S.lowerOpen))lower(p.dataset.p,true);if(el.closest('.lx-insp')&&!S.insp)toggle('insp');if(el.closest('.lx-lib')&&!S.lib)toggle('lib');
  const d=el.closest('details');if(d)d.open=true;const kb=el.closest('.lx-kb');if(kb&&kb.hidden){kb.hidden=false;S.keysOn=true;st('lx_keys','1')}}

/* ---------- Tracks area / arrange ---------- */
let AC,AX;
function arrInit(){AC=$('lxArrC');AX=AC.getContext('2d');const wrap=$('lxArr');let drag=null;
  AC.addEventListener('pointerdown',e=>{const r=AC.getBoundingClientRect(),x=e.clientX-r.left+wrap.scrollLeft*0,y=e.clientY-r.top,bar=Math.floor(x/S.ppb);
    if(y<24){drag={b0:bar,moved:false};AC.setPointerCapture(e.pointerId);return}
    const ti=Math.floor((y-24)/44);if(TR[ti]){selTrack(TR[ti].k)}});
  AC.addEventListener('pointermove',e=>{if(!drag)return;const r=AC.getBoundingClientRect(),bar=Math.floor((e.clientX-r.left)/S.ppb);if(bar!==drag.b0){drag.moved=true;const a=Math.min(drag.b0,bar),b=Math.max(drag.b0,bar)+1;GN().setCycle(true,a,b);renderArr()}});
  AC.addEventListener('pointerup',e=>{if(drag&&!drag.moved){GN().goBar(drag.b0);renderArr()}drag=null});
  AC.addEventListener('dblclick',e=>{const r=AC.getBoundingClientRect(),y=e.clientY-r.top,ti=Math.floor((y-24)/44);const k=TR[ti]&&TR[ti].k;if(k==='keys')lower('piano',true);else if(k==='drums')lower('step',true);else if(k==='essi')lower('jam',true);else if(k==='lab'){const d=$('lxMoreD');d.open=true;$('rlLab').scrollIntoView({behavior:'smooth'})}});
  addEventListener('resize',arrSize)}
function nBars(){const G=GN().G;return Math.max(8,GN().arrBars()+2,G.cyc.on?G.cyc.e+1:0)}
function arrSize(){if(!AC)return;const w=nBars()*S.ppb,h=24+TR.length*44;const dpr=devicePixelRatio||1;AC.width=w*dpr;AC.height=h*dpr;AC.style.width=w+'px';AC.style.height=h+'px';AX.setTransform(dpr,0,0,dpr,0,0);renderArr()}
function zoom(f){S.ppb=clamp(Math.round(S.ppb*f),30,400);st('lx_ppb',S.ppb);arrSize()}
function renderArr(){if(!AX)return;const g=GN(),G=g.G,pat=g.pat(),nb=nBars(),W=nb*S.ppb,H=24+TR.length*44;AX.clearRect(0,0,W,H);
  // ruler
  AX.fillStyle='#0b1510';AX.fillRect(0,0,W,24);if(G.cyc.on){AX.fillStyle='rgba(255,201,40,.85)';AX.fillRect(G.cyc.s*S.ppb,2,(G.cyc.e-G.cyc.s)*S.ppb,10)}
  AX.font='11px system-ui';for(let b=0;b<nb;b++){const x=b*S.ppb;AX.fillStyle='#8fa596';AX.fillText(b+1,x+3,22);AX.strokeStyle='#294535';AX.beginPath();AX.moveTo(x+.5,12);AX.lineTo(x+.5,H);AX.stroke();
    AX.strokeStyle='#14241b';for(let q=1;q<4;q++){AX.beginPath();AX.moveTo(x+q*S.ppb/4+.5,24);AX.lineTo(x+q*S.ppb/4+.5,H);AX.stroke()}}
  const songBars=G.song&&G.song.buf?G.song.buf.duration/(60/G.song.bpm*4):0,kb=Math.max(1,Math.ceil(G.notes.reduce((a,n)=>Math.max(a,n.s+n.len),0)/16));
  TR.forEach((t,i)=>{const y=24+i*44;AX.fillStyle=i%2?'#07100b':'#0a140e';AX.fillRect(0,y,W,44);if(S.sel===t.k){AX.fillStyle='rgba(255,201,40,.05)';AX.fillRect(0,y,W,44)}
    const reg=(x0,x1,label)=>{AX.fillStyle=t.col+'33';AX.strokeStyle=t.col;AX.lineWidth=1;rr(x0+1,y+3,x1-x0-2,38,5);AX.fill();AX.stroke();AX.fillStyle=t.col;AX.font='bold 10px system-ui';AX.fillText(label,x0+5,y+13)};
    if(t.k==='drums'){const has=pat.some(r=>r.some(v=>v));if(has){const end=Math.max(GN().arrBars(),G.cyc.on?G.cyc.e:4,4);for(let b=0;b<end;b++){reg(b*S.ppb,(b+1)*S.ppb,b===0?'Zion Ring':'');for(let p=0;p<16;p++)for(let s=0;s<16;s++)if(pat[p][s]){AX.fillStyle=t.col;AX.fillRect(b*S.ppb+s*S.ppb/16+1,y+16+(p%8)*3,Math.max(1.5,S.ppb/16-2),2)}}}}
    if(t.k==='keys'&&G.notes.length){reg(0,kb*S.ppb,'Keys · '+G.notes.length+' notes');const ms=G.notes.map(n=>n.m),lo=Math.min(...ms),hi=Math.max(...ms)+1;G.notes.forEach(n=>{AX.fillStyle=velCol(n.v);AX.fillRect(n.s/16*S.ppb,y+38-(n.m-lo)/(hi-lo)*22-2,Math.max(2,n.len/16*S.ppb-1),2.5)})}
    if(t.k==='song'&&G.song&&G.song.buf){reg(0,songBars*S.ppb,G.song.name);wave(G.song.buf,0,songBars*S.ppb,y+15,26,t.col)}
    if(t.k==='essi'&&window.EssiJam){const ev=EssiJam.history();ev.forEach(n=>{AX.fillStyle=t.col;AX.fillRect(n.x*S.ppb,y+16+(1-n.y)*20,Math.max(2,n.w*S.ppb),3)})}
  });
  if(G.playing||G.from){const x=((G.playing?Math.max(0,G.bar*16+Math.max(0,G.step)):G.from*16)/16)*S.ppb;AX.strokeStyle='#F4F5E9';AX.lineWidth=1.5;AX.beginPath();AX.moveTo(x,0);AX.lineTo(x,H);AX.stroke();AX.fillStyle='#F4F5E9';AX.beginPath();AX.moveTo(x-5,0);AX.lineTo(x+5,0);AX.lineTo(x,8);AX.fill()}
  heads()}
function rr(x,y,w,h,r){AX.beginPath();AX.moveTo(x+r,y);AX.arcTo(x+w,y,x+w,y+h,r);AX.arcTo(x+w,y+h,x,y+h,r);AX.arcTo(x,y+h,x,y,r);AX.arcTo(x,y,x+w,y,r);AX.closePath()}
const WAVEC=new WeakMap();
function wave(buf,x0,x1,y,h,col){let pk=WAVEC.get(buf);if(!pk){const d=buf.getChannelData(0),n=400;pk=new Float32Array(n);const step=Math.floor(d.length/n);for(let i=0;i<n;i++){let m=0;for(let j=0;j<step;j+=32)m=Math.max(m,Math.abs(d[i*step+j]||0));pk[i]=m}WAVEC.set(buf,pk)}
  AX.fillStyle=col;const w=x1-x0;for(let i=0;i<pk.length;i++){const x=x0+i/pk.length*w,a=pk[i]*h/2;AX.fillRect(x,y+h/2-a,Math.max(1,w/pk.length),a*2)}}
function velCol(v){const h=120-clamp(v,0,1)*120;return `hsl(${h},90%,55%)`}
function heads(){const el=$('lxHeads');if(!el)return;const G=GN().G;el.innerHTML=`<div class="lx-hr"></div>`+TR.map((t,i)=>{const m=G.mix[t.k];return `<div class="lx-hd ${S.sel===t.k?'sel':''}" data-k="${t.k}" style="--c:${t.col}"><span class="lx-num">${i+1}</span><span class="lx-tic">${t.ic}</span><span class="lx-tn"><b>${t.n}</b><small>${t.sub}</small></span><button class="lx-ms lm ${m.mute?'on':''}" data-a="mute" title="Mute (M)">M</button><button class="lx-ms ls ${m.solo?'on':''}" data-a="solo" title="Solo (S)">S</button><canvas class="lx-hm" width="6" height="34" data-k="${t.k}"></canvas></div>`}).join('');
  el.querySelectorAll('.lx-hd').forEach(h=>{h.onclick=e=>{const a=e.target.dataset.a;if(a){GN().setMix(h.dataset.k,a,!G.mix[h.dataset.k][a]);renderArr();return}selTrack(h.dataset.k)};h.ondblclick=()=>{const k=h.dataset.k;lower(k==='keys'?'piano':k==='drums'?'step':k==='essi'?'jam':'mixer',true)}})}
function selTrack(k){S.sel=k;renderArr();inspector();emit('track',k)}

/* ---------- Inspector ---------- */
function inspector(){const el=$('lxRegion');if(!el)return;const g=GN(),G=g.G,t=TR.find(x=>x.k===S.sel);
  let reg='';if(S.sel==='keys')reg=`<div class="lx-kv"><span>Notes</span><b>${G.notes.length}</b></div><div class="lx-kv"><span>Patch</span><b>${G.P.stack} · ${G.P.wave}</b></div><div class="lx-row"><button class="gn-btn sm" id="lxQ">Quantize 1/16 (Q)</button><button class="gn-btn sm" id="lxTd">−12</button><button class="gn-btn sm" id="lxTu">+12</button></div>`;
  else if(S.sel==='drums')reg=`<div class="lx-kv"><span>Pattern</span><b>16 steps · bank ${G.bank}</b></div><div class="lx-kv"><span>Swing</span><b>${Math.round(G.swing*100)}%</b></div><div class="lx-kv"><span>Quantize</span><b>1/${G.quant}</b></div>`;
  else if(S.sel==='song')reg=G.song?`<div class="lx-kv"><span>File</span><b>${G.song.name}</b></div><div class="lx-kv"><span>Song BPM</span><b>${G.song.bpm}</b></div>`:'<p class="lx-dim">No song loaded. Open More → Logic Link → Load my song.</p>';
  else if(S.sel==='essi')reg='<p class="lx-dim">ESSI plays here when Live Jam is on (J).</p>';else reg='<p class="lx-dim">Sounds from the Resonance Lab.</p>';
  el.innerHTML=`<details class="lx-sec" open><summary>Region: ${t.n}</summary>${reg}</details>`;
  if($('lxQ'))$('lxQ').onclick=quantizeNotes;if($('lxTd'))$('lxTd').onclick=()=>transpose(-12);if($('lxTu'))$('lxTu').onclick=()=>transpose(12);
  const m=G.mix[S.sel];$('lxStrip').innerHTML=`<details class="lx-sec" open><summary>Track: ${t.ic} ${t.n}</summary>${strip(t,m,true)}</details>`;wireStrip($('lxStrip'))}

/* ---------- Mixer (X) ---------- */
const PLUG={drums:['Channel EQ','Compressor'],keys:['Zion Stack Synth','Channel EQ'],song:['Channel EQ'],essi:['ESSI Voice'],lab:['Channel EQ'],out:['Channel EQ','Overdrive','ChromaVerb','Tape Delay']};
function strip(t,m,mini){return `<div class="lx-strip ${mini?'mini':''}" data-k="${t.k}" style="--c:${t.col}">
  <div class="lx-sn">${t.ic} ${mini?'':t.n}</div><div class="lx-slots">${(PLUG[t.k]||[]).map(p=>`<button class="lx-slot" data-plug="${p}" data-k="${t.k}">${p}</button>`).join('')}<button class="lx-slot add" disabled>Sends → Bus FX</button></div>
  <label class="lx-pan">Pan <input type="range" min="-1" max="1" step="0.01" value="${m.pan}" data-a="pan"></label>
  <div class="lx-fw"><input class="lx-fader" type="range" min="0" max="1.2" step="0.01" value="${m.vol}" data-a="vol" orient="vertical"><canvas class="lx-meter" width="10" height="120" data-k="${t.k}"></canvas></div>
  <div class="lx-db" data-db="${t.k}">${db(m.vol)}</div><div class="lx-msr"><button class="lx-ms lm ${m.mute?'on':''}" data-a="mute">M</button><button class="lx-ms ls ${m.solo?'on':''}" data-a="solo">S</button></div><div class="lx-sname" style="background:${t.col}">${t.n}</div></div>`}
const db=v=>v<=0.001?'-∞':(20*Math.log10(v*v)).toFixed(1)+' dB';
function wireStrip(el){el.querySelectorAll('.lx-strip').forEach(s=>{const k=s.dataset.k;if(k==='out')return;
  s.querySelectorAll('input[data-a]').forEach(i=>i.oninput=()=>{GN().setMix(k,i.dataset.a,+i.value);const d=document.querySelectorAll(`[data-db="${k}"]`);d.forEach(x=>x.textContent=db(GN().G.mix[k].vol))});
  s.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{GN().setMix(k,b.dataset.a,!GN().G.mix[k][b.dataset.a]);mixerSync();renderArr()})});
  el.querySelectorAll('.lx-slot[data-plug]').forEach(b=>b.onclick=()=>plugin(b.dataset.plug,b.dataset.k))}
function mixerBuild(){const el=$('lxMixer');if(!el)return;const G=GN().G;el.innerHTML=TR.map(t=>strip(t,G.mix[t.k])).join('')+`<div class="lx-strip out" data-k="out" style="--c:#F4F5E9"><div class="lx-sn">Stereo Out</div><div class="lx-slots">${PLUG.out.map(p=>`<button class="lx-slot" data-plug="${p}" data-k="out">${p}</button>`).join('')}</div><label class="lx-pan">&nbsp;</label>
   <div class="lx-fw"><input class="lx-fader" type="range" min="0" max="1" step="0.01" value="${G.P.vol}" id="lxOut" orient="vertical"><canvas class="lx-meter" width="10" height="120" data-k="out"></canvas></div><div class="lx-db" id="lxOutDb">${db(G.P.vol)}</div><div class="lx-msr"></div><div class="lx-sname" style="background:#F4F5E9;color:#050907">Stereo Out</div></div>`;
  wireStrip(el);$('lxOut').oninput=e=>{GN().setParam('vol',+e.target.value);$('lxOutDb').textContent=db(+e.target.value)}}
function mixerSync(){mixerBuild();inspector()}
/* plug-in windows (floating, like Logic) */
const PW={'Channel EQ':['cutoff','res'],'Overdrive':['drive'],'ChromaVerb':['reverb'],'Tape Delay':['delay'],'Zion Stack Synth':['attack','release','cutoff','res'],'Compressor':['drive'],'ESSI Voice':[]};
function plugin(name,k){const id='lxPW_'+name.replace(/\W/g,'');let w=$(id);if(w){w.remove();return}w=document.createElement('div');w.className='lx-pw';w.id=id;const P=GN().PARAMS,G=GN().G;
  const ks=PW[name]||[];const shared=k!=='out'&&ks.some(x=>['reverb','delay','drive','cutoff','res'].includes(x));
  w.innerHTML=`<div class="lx-pwh"><b>${name}</b><small>${k==='out'?'Stereo Out':TR.find(t=>t.k===k).n}</small><button class="lx-pwx">✕</button></div><div class="lx-pwb">${ks.length?ks.map(x=>{const p=P.find(q=>q.k===x),v=G.P[x];const pos=p.log?Math.log(v/p.min)/Math.log(p.max/p.min):(v-p.min)/(p.max-p.min);return `<label class="lx-pk"><span>${p.l}</span><input type="range" min="0" max="1" step="0.001" value="${pos}" data-k="${x}"><b data-v="${x}">${fmt(p,v)}</b></label>`}).join(''):'<p class="lx-dim">Open ESSI Live Jam (J) to shape ESSI\'s voice.</p>'}${shared?'<p class="lx-dim">In Genesis these effects are shared on the main bus, so they shape every track.</p>':''}</div>`;
  document.body.appendChild(w);const r=w.getBoundingClientRect();w.style.left=clamp(innerWidth/2-r.width/2+Math.random()*60-30,8,innerWidth-r.width-8)+'px';w.style.top=clamp(innerHeight/3,60,innerHeight-r.height-8)+'px';
  w.querySelector('.lx-pwx').onclick=()=>w.remove();w.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{const p=P.find(q=>q.k===i.dataset.k),u=+i.value,v=p.log?p.min*Math.pow(p.max/p.min,u):p.min+u*(p.max-p.min);GN().setParam(p.k,v);w.querySelector(`[data-v="${p.k}"]`).textContent=fmt(p,v)});
  const h=w.querySelector('.lx-pwh');let d=null;h.onpointerdown=e=>{d={x:e.clientX-w.offsetLeft,y:e.clientY-w.offsetTop};h.setPointerCapture(e.pointerId)};h.onpointermove=e=>{if(d){w.style.left=(e.clientX-d.x)+'px';w.style.top=(e.clientY-d.y)+'px'}};h.onpointerup=()=>d=null;emit('plugin',name)}
const fmt=(p,v)=>p.u==='Hz'?Math.round(v)+' Hz':p.u==='s'?v.toFixed(v<1?2:1)+' s':Math.round(v/(p.max||1)*100)+'%';

/* ---------- Library (Y) ---------- */
function libBuild(){const el=$('lxLib');if(!el)return;const g=GN(),G=g.G;let mine=[];try{mine=JSON.parse(st('lx_patches')||'[]')}catch(e){}
  const waves=['sine','triangle','sawtooth','square'];
  el.innerHTML=`<div class="lx-ih">Library</div><div class="lx-dim">Sounds for: <b>Frequency Creator</b></div>
  <details class="lx-sec" open><summary>⭐ Jah Rasta Signature</summary>${mine.length?mine.map((p,i)=>`<button class="lx-li ${p.name===st('lx_patch')?'on':''}" data-mine="${i}">${p.name}</button>`).join(''):'<p class="lx-dim">Shape a sound, then save it here.</p>'}<button class="gn-btn sm" id="lxSaveP">＋ Save current sound…</button></details>
  <details class="lx-sec" open><summary>Harmonic Stacks</summary>${Object.keys(g.STACKS).map(k=>`<button class="lx-li ${G.P.stack===k?'on':''}" data-stack="${k}">${k}</button>`).join('')}</details>
  <details class="lx-sec"><summary>Oscillator Wave</summary>${waves.map(w=>`<button class="lx-li ${G.P.wave===w?'on':''}" data-wave="${w}">${w}</button>`).join('')}</details>
  <details class="lx-sec"><summary>Drum Kits (banks)</summary>${['A','B','C','D'].map(b=>`<button class="lx-li ${G.bank===b?'on':''}" data-bank="${b}">Bank ${b}</button>`).join('')}</details>`;
  const setSel=(id,v)=>{const s=$(id);if(s){s.value=v;s.dispatchEvent(new Event('change'))}};
  el.querySelectorAll('[data-stack]').forEach(b=>b.onclick=()=>{setSel('gnStack',b.dataset.stack);libBuild();preview()});
  el.querySelectorAll('[data-wave]').forEach(b=>b.onclick=()=>{setSel('gnWave',b.dataset.wave);libBuild();preview()});
  el.querySelectorAll('[data-bank]').forEach(b=>b.onclick=()=>{const x=document.querySelector(`.gn-bank[data-b="${b.dataset.bank}"]`);if(x)x.click();setTimeout(libBuild,300)});
  el.querySelectorAll('[data-mine]').forEach(b=>b.onclick=()=>{const p=mine[+b.dataset.mine];setSel('gnWave',p.P.wave);setSel('gnStack',p.P.stack);g.PARAMS.forEach(q=>{if(p.P[q.k]!==undefined)g.setParam(q.k,p.P[q.k])});st('lx_patch',p.name);libBuild();preview()});
  $('lxSaveP').onclick=()=>{const n=(prompt('Name this sound:','Jah Rasta '+G.P.stack)||'').trim();if(!n)return;mine.push({name:n,P:JSON.parse(JSON.stringify(G.P))});st('lx_patches',JSON.stringify(mine));st('lx_patch',n);libBuild()}}
function preview(){const g=GN();g.noteOn(60,.6);setTimeout(()=>g.noteOff(60,0,false,true),500)}

/* ---------- Piano Roll (P) ---------- */
let PC,PX;
function prInit(){PC=$('lxPR');PX=PC.getContext('2d');$('lxPrTool').innerHTML=`<span class="lx-tt">Piano Roll · Frequency Creator</span><label class="gn-lbl">Snap <select id="lxSnap"><option value="1">1/16</option><option value="2">1/8</option><option value="4">1/4</option></select></label><button class="gn-btn sm" id="lxPrQ">Quantize (Q)</button><label class="gn-lbl">Velocity <input type="range" id="lxVel" min="0.05" max="1" step="0.01" value="0.8"></label><button class="gn-btn sm" id="lxPrDel">Delete note</button><button class="gn-btn sm" id="lxPrUp">▲</button><button class="gn-btn sm" id="lxPrDn">▼</button><span class="lx-hint">tap empty space = add note · drag = move · drag right edge = longer</span>`;
  $('lxSnap').onchange=e=>S.pr.snap=+e.target.value;$('lxPrQ').onclick=quantizeNotes;$('lxPrDel').onclick=delNote;$('lxPrUp').onclick=()=>{S.pr.top=Math.min(108,S.pr.top+6);prDraw()};$('lxPrDn').onclick=()=>{S.pr.top=Math.max(S.pr.rows+12,S.pr.top-6);prDraw()};
  $('lxVel').oninput=e=>{const n=S.pr.sel;if(n){n.v=+e.target.value;changed()}};
  const hit=e=>{const r=PC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const rowH=PC.clientHeight/S.pr.rows;const m=S.pr.top-Math.floor(y/rowH),s=(x-40)/S.pr.ppb*16;return {x,y,m,s}};
  PC.addEventListener('pointerdown',e=>{const h=hit(e),G=GN().G;if(h.x<40){GN().noteOn(h.m,.7);setTimeout(()=>GN().noteOff(h.m,0,false,true),350);return}
    const n=G.notes.find(n=>n.m===h.m&&h.s>=n.s&&h.s<=n.s+n.len);PC.setPointerCapture(e.pointerId);
    if(n){S.pr.sel=n;$('lxVel').value=n.v;const edge=(n.s+n.len-h.s)/16*S.pr.ppb<8;S.pr.drag={n,mode:edge?'len':'move',s0:h.s,m0:h.m,ns:n.s,nm:n.m,nl:n.len}}
    else{GN().snap&&0;const sn=S.pr.snap,s0=Math.max(0,Math.floor(h.s/sn)*sn);const nw={s:s0,len:sn,m:h.m,v:+$('lxVel').value};G.notes.push(nw);S.pr.sel=nw;S.pr.drag={n:nw,mode:'len',s0:h.s,m0:h.m,ns:nw.s,nm:nw.m,nl:nw.len};GN().noteOn(h.m,nw.v);setTimeout(()=>GN().noteOff(h.m,0,false,true),300);changed()}
    prDraw()});
  PC.addEventListener('pointermove',e=>{const d=S.pr.drag;if(!d)return;const h=hit(e),sn=S.pr.snap;if(d.mode==='move'){d.n.s=Math.max(0,Math.round((d.ns+h.s-d.s0)/sn)*sn);d.n.m=clamp(d.nm+h.m-d.m0,21,108)}else d.n.len=Math.max(sn*.5,Math.round((d.nl+h.s-d.s0)/sn)*sn||sn);prDraw()});
  PC.addEventListener('pointerup',()=>{if(S.pr.drag){S.pr.drag=null;changed()}})}
function prDraw(){if(!PC||!PC.offsetParent)return;const G=GN().G,bars=Math.max(4,GN().arrBars()+1);const w=40+bars*S.pr.ppb,h=S.pr.rows*16,dpr=devicePixelRatio||1;PC.width=w*dpr;PC.height=h*dpr;PC.style.width=w+'px';PC.style.height=h+'px';PX.setTransform(dpr,0,0,dpr,0,0);
  const rowH=16;for(let r=0;r<S.pr.rows;r++){const m=S.pr.top-r,blk=[1,3,6,8,10].includes(m%12);PX.fillStyle=blk?'#08110c':'#0d1912';PX.fillRect(40,r*rowH,w-40,rowH);PX.fillStyle=blk?'#111':'#e9e9e2';PX.fillRect(0,r*rowH,40,rowH-1);if(m%12===0){PX.fillStyle='#050907';PX.font='9px system-ui';PX.fillText(nn(m),3,r*rowH+12)}}
  for(let b=0;b<=bars*16;b++){const x=40+b/16*S.pr.ppb;PX.strokeStyle=b%16===0?'#3c6a4f':b%4===0?'#1f3a2a':'#13241b';PX.beginPath();PX.moveTo(x+.5,0);PX.lineTo(x+.5,h);PX.stroke();if(b%16===0&&b<bars*16){PX.fillStyle='#8fa596';PX.font='10px system-ui';PX.fillText(b/16+1,x+3,10)}}
  G.notes.forEach(n=>{const r=S.pr.top-n.m;if(r<0||r>=S.pr.rows)return;const x=40+n.s/16*S.pr.ppb,wd=Math.max(4,n.len/16*S.pr.ppb-1);PX.fillStyle=velCol(n.v);PX.fillRect(x,r*rowH+2,wd,rowH-4);if(n===S.pr.sel){PX.strokeStyle='#fff';PX.lineWidth=2;PX.strokeRect(x,r*rowH+2,wd,rowH-4)}});
  if(G.playing){const x=40+(G.bar*16+Math.max(0,G.step))/16*S.pr.ppb;PX.strokeStyle='#F4F5E9';PX.beginPath();PX.moveTo(x,0);PX.lineTo(x,h);PX.stroke()}}
function changed(){GN().emit('dirty');prDraw();renderArr();inspector()}
function quantizeNotes(){const G=GN().G,sn=S.pr.snap||1;G.notes.forEach(n=>{n.s=Math.round(n.s/sn)*sn;n.len=Math.max(sn,Math.round(n.len/sn)*sn)});changed();emit('quantize')}
function transpose(d){GN().G.notes.forEach(n=>n.m=clamp(n.m+d,21,108));changed()}
function delNote(){const G=GN().G;if(!S.pr.sel)return;G.notes=G.notes.filter(n=>n!==S.pr.sel);S.pr.sel=null;changed()}

/* ---------- live redraw + meters ---------- */
let raf=0;function loop(){cancelAnimationFrame(raf);const tick=()=>{raf=requestAnimationFrame(tick);if(!document.querySelector('.lx-win')||!document.querySelector('.lx-win').offsetParent)return;const G=GN().G;
  if(G.playing){renderArr();if(S.lowerOpen&&S.lower==='piano')prDraw()}meters()};tick()}
const buf=new Float32Array(512);
function level(a){a.getFloatTimeDomainData(buf);let m=0;for(let i=0;i<buf.length;i++)m=Math.max(m,Math.abs(buf[i]));return m}
function meters(){const g=GN();if(!g.G.ctx)return;document.querySelectorAll('canvas.lx-meter,canvas.lx-hm').forEach(c=>{const k=c.dataset.k;let lv=0;try{lv=k==='out'?level(g.master().ana):level(g.trk(k).a)}catch(e){}const x=c.getContext('2d'),H=c.height,W=c.width,hh=Math.min(1,lv)*H;x.clearRect(0,0,W,H);x.fillStyle='#0b1510';x.fillRect(0,0,W,H);const gr=x.createLinearGradient(0,H,0,0);gr.addColorStop(0,'#00FF85');gr.addColorStop(.7,'#FFC928');gr.addColorStop(1,'#FF3434');x.fillStyle=gr;x.fillRect(0,H-hh,W,hh)})}
function renderAll(){renderArr();inspector();if(S.lowerOpen&&S.lower==='piano')prDraw();libBuild()}

/* ---------- Logic key commands ---------- */
addEventListener('keydown',e=>{if(!document.querySelector('.lx-win')||!document.querySelector('.lx-win').offsetParent)return;const tg=e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(tg)&&e.target.type!=='range')return;
  const g=GN(),G=g.G,k=e.key,cmd=e.metaKey||e.ctrlKey;let hit=true;
  if(cmd&&k.toLowerCase()==='k'){const kb=$('lxKb');kb.hidden=!kb.hidden;S.keysOn=!kb.hidden;st('lx_keys',S.keysOn?'1':'0')}
  else if(cmd&&k==='ArrowRight')zoom(1.25);else if(cmd&&k==='ArrowLeft')zoom(.8);else if(cmd)hit=false;
  else if(k===' '){G.playing?g.stop():g.play()}
  else if(k==='Enter'){if(G.playing)g.stop();g.goBar(0)}
  else if(k==='r'||k==='R'){g.toggleRec()}
  else if(k==='c'||k==='C'){g.setCycle(!G.cyc.on);renderArr()}
  else if(k==='k'||k==='K'){g.toggleClick()}
  else if(k===','){g.goBar(Math.max(0,G.from-1));renderArr()}else if(k==='.'){g.goBar(G.from+1);renderArr()}
  else if(k==='x'||k==='X')lower('mixer');else if(k==='b'||k==='B')lower('smart');else if(k==='e'||k==='E'){S.lowerOpen=!S.lowerOpen;st('lx_lowerOpen',S.lowerOpen?'1':'0');layout()}
  else if(k==='p')lower('piano');else if(k==='P')lower('step');else if(k==='o'||k==='O')lower('loops');else if(k==='j'||k==='J')lower('jam');else if(k==='l'||k==='L')lower('light');
  else if(k==='y'||k==='Y')toggle('lib');else if(k==='i'||k==='I')toggle('insp');
  else if(k==='m'||k==='M'){g.setMix(S.sel,'mute',!G.mix[S.sel].mute);renderArr();mixerSync()}else if(k==='s'||k==='S'){g.setMix(S.sel,'solo',!G.mix[S.sel].solo);renderArr();mixerSync()}
  else if(k==='ArrowUp'||k==='ArrowDown'){const i=TR.findIndex(t=>t.k===S.sel);selTrack(TR[clamp(i+(k==='ArrowUp'?-1:1),0,TR.length-1)].k)}
  else if(k==='q'||k==='Q')quantizeNotes();else if((k==='Backspace'||k==='Delete')&&S.pr.sel)delNote();
  else hit=false;if(hit){e.preventDefault();emit('key',k)}});

function classicBtn(){if(S.on||$('lxBack'))return;const bar=document.querySelector('#genesisRoot .gn-bar');if(!bar)return;const b=document.createElement('button');b.id='lxBack';b.className='gn-btn gn-teach';b.textContent='🎛 Studio view';b.title='Logic-style production screen';b.onclick=()=>{st('lx_on','1');location.reload()};bar.appendChild(b)}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='built')setTimeout(()=>{build();classicBtn()},0)});if(g.G.built){build();classicBtn()}}
window.Studio={reveal,lower,toggle,select:selTrack,state:()=>({on:S.on,lib:S.lib,insp:S.insp,lower:S.lower,lowerOpen:S.lowerOpen,sel:S.sel}),enable:()=>{st('lx_on','1');location.reload()}};
hook();
})();
