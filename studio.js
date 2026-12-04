/* ============================================================
   ZION STUDIO v2 · Logic Pro X workflow, Zion 3000 finish
   Tracks: ⌥⌘N new · ⌘D duplicate · ⌥⇧⌘D duplicate with notes · ⌘⌫ delete · ⇧↩ rename · ⌘Z undo
           drag to reorder · right-click menu · color · M S R
   Windows: Y Library (instant search, ↑↓ loads like Logic) · I Inspector · B Smart Controls · X Mixer
            P Piano Roll · E editor area · O Live Loops · J ESSI Live Jam · L Zion Light
   Transport: Space · R record · C cycle · K click · Return to start · , . bars · Q quantize
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];const nn=m=>NN[m%12]+(Math.floor(m/12)-1);
const ICON={drums:'🥁',inst:'🎹',audio:'🎵',essi:'🤖',lab:'🔔'};
const COLORS=['#FF3434','#FF8A1F','#FFC928','#00FF85','#2EE6C8','#4FC3FF','#5B7CFF','#8270FF','#C77DFF','#FF5FA2','#F4F5E9','#9BA89E'];
const S={on:st('lx_on')!=='0',lib:st('lx_lib')==='1',insp:st('lx_insp')===null?innerWidth>900:st('lx_insp')==='1',lower:st('lx_lower')||'smart',lowerOpen:st('lx_lowerOpen')!=='0',sel:st('lx_sel')||'keys',ppb:+st('lx_ppb')||96,keysOn:st('lx_keys')!=='0',
  pr:{sel:null,drag:null,snap:1,top:84,rows:36,ppb:160},libQ:'',libCat:st('lx_libCat')||'All',libIdx:-1,peaks:{},clips:{}};
const LOWER=[['smart','Smart Controls','B'],['mixer','Mixer','X'],['piano','Piano Roll','P'],['step','Step Sequencer','⇧P'],['loops','Live Loops','O'],['jam','ESSI Live Jam','J'],['light','Zion Light','L']];
const RH=56; // track row height
const tracks=()=>GN().tracks();
const T=id=>tracks().find(t=>t.id===id);
const selT=()=>T(S.sel)||tracks()[0];
const sub=t=>t.type==='inst'?(t.P&&t.patch?t.patch:'Zion Synth · '+(t.P?t.P.stack:'')):t.type==='drums'?(t.kit||'Zion 808')+' kit':t.type==='audio'?'Audio':t.type==='essi'?'AI accompanist':'Matter + vibration';

/* ---------- window ---------- */
function build(){const root=$('genesisRoot');if(!root||!S.on||root.classList.contains('lx'))return;if(!document.querySelector('#genesisRoot .gn-bar'))return;
  root.classList.add('lx');const head=root.querySelector('.gn-head'),proj=$('gnProj'),bar=root.querySelector('.gn-bar'),mean=$('gnMean'),midi=root.querySelector('.gn-midi'),learn=$('gnLearnBar'),grid=root.querySelector('.gn-grid');
  const card=c=>root.querySelector('.gn-card.'+c);const perf=card('gn-perf'),seq=card('gn-seq'),syn=card('gn-synth'),link=card('gn-link'),xy=card('gn-xycard');
  const W=document.createElement('div');W.className='lx-win';W.innerHTML=`
  <div class="lx-cbar">
   <div class="lx-cl"><button class="lx-ib" data-t="lib" title="Library (Y)">⧉<b>Y</b></button><button class="lx-ib" data-t="insp" title="Inspector (I)">ⓘ<b>I</b></button><button class="lx-ib" data-t="smart" title="Smart Controls (B)">◎<b>B</b></button><button class="lx-ib" data-t="mixer" title="Mixer (X)">☷<b>X</b></button><button class="lx-ib" data-t="piano" title="Editors (E / P)">✎<b>E</b></button></div>
   <div class="lx-cc" id="lxCC"></div>
   <div class="lx-cr"><button class="lx-ib" data-t="loops" title="Live Loops (O)">▦<b>O</b></button><button class="lx-ib jam" data-t="jam" title="ESSI Live Jam (J)">✦<b>J</b></button><button class="lx-ib light" data-t="light" title="Zion Light (L)">☀<b>L</b></button><span id="lxCR2"></span></div>
  </div>
  <div class="lx-main"><aside class="lx-lib" id="lxLib"></aside><aside class="lx-insp" id="lxInsp"></aside>
   <section class="lx-tracks"><div class="lx-ttool"><button class="lx-plus" id="lxNew" title="New Tracks (⌥⌘N)">＋</button><span class="lx-tt">Tracks</span><button class="gn-btn sm" id="lxDup" title="Duplicate track (⌘D)">Duplicate</button><button class="gn-btn sm" id="lxDel" title="Delete track (⌘⌫)">Delete</button><button class="gn-btn sm" id="lxUndo" title="Undo (⌘Z)">↶ Undo</button><span class="lx-sp"></span><button class="gn-btn sm" id="lxZo" title="Zoom out (⌘←)">−</button><button class="gn-btn sm" id="lxZi" title="Zoom in (⌘→)">＋</button></div>
    <div class="lx-tbody"><div class="lx-heads" id="lxHeads"></div><div class="lx-arr" id="lxArr"><canvas id="lxArrC"></canvas></div></div></section></div>
  <div class="lx-lower" id="lxLower"><div class="lx-ltabs" id="lxTabs"></div><div class="lx-lbody">
   <div class="lx-pane" data-p="smart"></div><div class="lx-pane" data-p="mixer"><div class="lx-mixer" id="lxMixer"></div></div>
   <div class="lx-pane" data-p="piano"><div class="lx-prtool" id="lxPrTool"></div><div class="lx-prwrap"><canvas id="lxPR"></canvas></div></div>
   <div class="lx-pane" data-p="step"></div><div class="lx-pane" data-p="loops"></div><div class="lx-pane" data-p="jam" id="lxJam"></div><div class="lx-pane" data-p="light" id="lxLight"></div></div></div>
  <div class="lx-more"><details id="lxMoreD"><summary>Logic Link · Resonance Lab</summary><div id="lxMore"></div></details></div>`;
  head.after(W);W.before(proj);
  const cc=W.querySelector('#lxCC');[...bar.children].forEach(ch=>cc.appendChild(ch));bar.remove();
  const cr=W.querySelector('#lxCR2');['gnTeach','gnHelp'].forEach(id=>{const b=$(id);if(b)cr.appendChild(b)});
  const cv=document.createElement('button');cv.className='lx-ib';cv.title='Classic Genesis view';cv.textContent='⇄';cv.onclick=()=>{if(confirm('Switch to the classic Genesis view? (Come back with the 🎛 Studio view button.)')){st('lx_on','0');location.reload()}};cr.appendChild(cv);
  W.after(mean);
  W.querySelector('#lxInsp').innerHTML=`<div id="lxRegion"></div><div id="lxStrip"></div><details class="lx-sec"><summary>MIDI In / Out</summary><div id="lxMidi"></div></details>`;W.querySelector('#lxMidi').appendChild(midi);if(learn)W.querySelector('#lxMidi').appendChild(learn);
  const pane=p=>W.querySelector(`.lx-pane[data-p="${p}"]`);
  if(syn)pane('smart').appendChild(syn);if(xy)pane('smart').appendChild(xy);if(seq)pane('step').appendChild(seq);if(perf)pane('loops').appendChild(perf);
  const more=W.querySelector('#lxMore');if(link)more.appendChild(link);const lab=$('rlLab');if(lab)more.appendChild(lab);
  if(grid&&!grid.children.length)grid.remove();
  const ctrl=$('gnCtrl'),keys=$('gnKeys');if(ctrl){const kb=document.createElement('div');kb.className='lx-kb';kb.id='lxKb';ctrl.before(kb);kb.appendChild(ctrl);if(keys)kb.appendChild(keys);kb.hidden=!S.keysOn}
  W.querySelector('#lxTabs').innerHTML=LOWER.map(([k,n,key])=>`<button class="lx-tab" data-p="${k}">${n} <b>${key}</b></button>`).join('')+`<button class="lx-tab lx-close" id="lxLClose" title="Hide (E)">▾</button>`;
  W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.onclick=()=>lower(b.dataset.p,true));$('lxLClose').onclick=()=>{S.lowerOpen=false;st('lx_lowerOpen','0');layout()};
  W.querySelectorAll('.lx-ib[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='lib')toggle('lib');else if(t==='insp')toggle('insp');else lower(t)});
  $('lxZi').onclick=()=>zoom(1.25);$('lxZo').onclick=()=>zoom(.8);$('lxNew').onclick=newDialog;$('lxDup').onclick=()=>dup(false);$('lxDel').onclick=del;$('lxUndo').onclick=undo;
  if(!T(S.sel))S.sel=tracks()[0].id;
  arrInit();prInit();layout();renderAll();
  GN().on_((e,d)=>{if(e==='mix')mixerSync();if(['note','noteoff','dirty','stop','cycle','goto'].includes(e)){renderArr();if(e!=='note'&&e!=='noteoff')inspector();if(S.lowerOpen&&S.lower==='piano')prDraw()}
    if(['project','bank','stack','wave','tracks','patch','kit'].includes(e)){if(!T(S.sel))S.sel=tracks()[0].id;renderAll()}if(e==='play')loop()});
  loop();emit('studio')}
function emit(n,d){try{GN().emit(n,d)}catch(e){}}
function toggle(w){S[w]=!S[w];st('lx_'+w,S[w]?'1':'0');layout();if(w==='lib'&&S.lib)setTimeout(()=>{const q=$('lxQ');if(q)q.focus()},30)}
function lower(p,force){if(S.lower===p&&S.lowerOpen&&!force){S.lowerOpen=false}else{S.lower=p;S.lowerOpen=true}st('lx_lower',S.lower);st('lx_lowerOpen',S.lowerOpen?'1':'0');layout();if(p==='piano')setTimeout(prDraw,30);if(p==='mixer')mixerSync();emit('lower',p)}
function layout(){const W=document.querySelector('.lx-win');if(!W)return;W.classList.toggle('show-lib',S.lib);W.classList.toggle('show-insp',S.insp);
  W.querySelectorAll('.lx-ib[data-t]').forEach(b=>{const t=b.dataset.t;b.classList.toggle('on',t==='lib'?S.lib:t==='insp'?S.insp:(S.lowerOpen&&S.lower===t))});
  $('lxLower').hidden=!S.lowerOpen;W.querySelectorAll('.lx-pane').forEach(p=>p.hidden=p.dataset.p!==S.lower);W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===S.lower));
  if(S.lib)libBuild();setTimeout(()=>{arrSize();prDraw()},20)}
function reveal(el){if(!el||!document.querySelector('.lx-win'))return;const p=el.closest('.lx-pane');if(p&&(p.hidden||!S.lowerOpen))lower(p.dataset.p,true);if(el.closest('.lx-insp')&&!S.insp)toggle('insp');if(el.closest('.lx-lib')&&!S.lib)toggle('lib');
  const d=el.closest('details');if(d)d.open=true;const kb=el.closest('.lx-kb');if(kb&&kb.hidden){kb.hidden=false;S.keysOn=true;st('lx_keys','1')}}

/* ---------- track operations (Logic key commands) ---------- */
function selTrack(id){if(!T(id))return;S.sel=id;st('lx_sel',id);const t=T(id);if(t.type==='inst'||t.type==='drums')GN().armTrack(id);renderArr();inspector();if(S.lib)libBuild();if(S.lowerOpen&&S.lower==='piano')prDraw();emit('track',id)}
function dup(withNotes){const t=selT();if(!t)return;if(!['inst','drums'].includes(t.type)){toast(`${t.name} can't be duplicated. Only instrument and drum tracks can.`);return}const c=GN().dupTrack(t.id);if(c){if(!withNotes&&c.type==='inst')c.notes.length=0;if(!withNotes&&c.type==='drums')c.pat.forEach(r=>r.fill(0));GN().armTrack(c.id);S.sel=c.id;GN().emit('tracks');renderAll();toast(`Duplicated: ${c.name}${withNotes?' (with notes)':''}`)}}
function del(){const t=selT();if(!t)return;const i=tracks().indexOf(t);GN().delTrack(t.id);const n=tracks()[Math.max(0,i-1)];if(n)selTrack(n.id);renderAll();toast(`Deleted ${t.name} · ⌘Z to undo`)}
function undo(){if(GN().undoTracks()){if(!T(S.sel))S.sel=tracks()[0].id;selTrack(S.sel);renderAll();toast('Undo')}else toast('Nothing to undo')}
function rename(id){const h=document.querySelector(`.lx-hd[data-k="${id}"] .lx-tn b`);if(!h)return;const t=T(id);h.contentEditable='true';h.focus();document.getSelection().selectAllChildren(h);
  const done=ok=>{h.contentEditable='false';if(ok&&h.textContent.trim()&&h.textContent.trim()!==t.name)GN().renameTrack(id,h.textContent.trim());renderAll()};h.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();done(true)}if(e.key==='Escape'){done(false)}};h.onblur=()=>done(true)}
function toast(t){let el=$('lxToast');if(!el){el=document.createElement('div');el.id='lxToast';document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1800)}
function menu(x,y,items){closeMenu();const m=document.createElement('div');m.id='lxMenu';m.className='lx-menu';m.innerHTML=items.map((it,i)=>it==='-'?'<hr>':it.colors?`<div class="lx-mcol">${COLORS.map(c=>`<i data-c="${c}" style="background:${c}"></i>`).join('')}</div>`:`<button data-i="${i}" ${it.dis?'disabled':''}><span>${it.l}</span><kbd>${it.k||''}</kbd></button>`).join('');document.body.appendChild(m);
  const r=m.getBoundingClientRect();m.style.left=clamp(x,4,innerWidth-r.width-4)+'px';m.style.top=clamp(y,4,innerHeight-r.height-4)+'px';
  m.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{closeMenu();items[+b.dataset.i].f()});m.querySelectorAll('[data-c]').forEach(c=>c.onclick=()=>{closeMenu();const it=items.find(i=>i.colors);it.colors(c.dataset.c)});
  setTimeout(()=>addEventListener('pointerdown',closeMenu,{once:true,capture:false}),0);m.addEventListener('pointerdown',e=>e.stopPropagation())}
function closeMenu(){const m=$('lxMenu');if(m)m.remove()}
function trackMenu(e,id){e.preventDefault();selTrack(id);const t=T(id),canDup=['inst','drums'].includes(t.type);
  menu(e.clientX,e.clientY,[{l:'New Tracks…',k:'⌥⌘N',f:newDialog},{l:'Duplicate Track',k:'⌘D',f:()=>dup(false),dis:!canDup},{l:'Duplicate Track with Notes',k:'⌥⇧⌘D',f:()=>dup(true),dis:!canDup},{l:'Rename Track',k:'⇧↩',f:()=>rename(id)},{l:'Delete Track',k:'⌘⌫',f:del},'-',
   {l:t.type==='inst'?'Change Instrument… (Library)':t.type==='drums'?'Change Drum Kit… (Library)':'Show Library',k:'Y',f:()=>{if(!S.lib)toggle('lib');else libBuild()}},{l:'Open Mixer',k:'X',f:()=>lower('mixer',true)},'-',{colors:c=>{GN().colorTrack(id,c);renderAll()}}])}
function newDialog(){closeMenu();let d=$('lxNewD');if(d)d.remove();d=document.createElement('div');d.id='lxNewD';d.className='lx-modal';const lib=GN().LIB,kits=Object.keys(GN().KITS);
  d.innerHTML=`<div class="lx-dlg"><div class="lx-dh">New Tracks <small>⌥⌘N</small></div>
   <div class="lx-types">${[['inst','🎹','Software Instrument','Zion Synth · 48 sounds'],['drums','🥁','Drummer / Drum Machine','16 pads · 6 kits'],['audio','🎵','Audio','your song from Logic'],['essi','✦','ESSI Live Jam','AI accompanist'],['lab','🔔','Resonance Lab','matter + vibration']].map(([k,ic,n,s],i)=>`<button class="lx-ty ${i?'':'on'}" data-k="${k}"><b>${ic}</b><span>${n}</span><small>${s}</small></button>`).join('')}</div>
   <div class="lx-drow" id="lxDInst"><label>Instrument <select id="lxDPatch">${lib.map((p,i)=>`<option value="${i}">${p.cat} · ${p.name}</option>`).join('')}</select></label></div>
   <div class="lx-drow" id="lxDKit" hidden><label>Kit <select id="lxDKitS">${kits.map(k=>`<option>${k}</option>`).join('')}</select></label></div>
   <div class="lx-drow"><label>Number of tracks <input type="number" id="lxDN" min="1" max="8" value="1"></label></div>
   <div class="lx-dbtn"><button class="gn-btn" id="lxDCancel">Cancel</button><button class="gn-btn lx-go" id="lxDCreate">Create</button></div></div>`;
  document.body.appendChild(d);let type='inst';d.querySelectorAll('.lx-ty').forEach(b=>b.onclick=()=>{type=b.dataset.k;d.querySelectorAll('.lx-ty').forEach(x=>x.classList.toggle('on',x===b));$('lxDInst').hidden=type!=='inst';$('lxDKit').hidden=type!=='drums';$('lxDN').disabled=!['inst','drums'].includes(type)});
  $('lxDCancel').onclick=()=>d.remove();d.onclick=e=>{if(e.target===d)d.remove()};d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')d.remove();if(e.key==='Enter')$('lxDCreate').click()});
  $('lxDCreate').onclick=()=>{const n=['inst','drums'].includes(type)?clamp(+$('lxDN').value||1,1,8):1;let last=null;for(let i=0;i<n;i++){last=GN().addTrack(type,(last||selT()||{}).id);if(type==='inst'){const p=lib[+$('lxDPatch').value];GN().loadPatch(last.id,p.P,p.name)}if(type==='drums')GN().setKit(last.id,$('lxDKitS').value)}
    d.remove();if(last){S.sel=last.id;selTrack(last.id)}renderAll();toast(`Created ${n} track${n>1?'s':''}`)};setTimeout(()=>$('lxDCreate').focus(),30)}

/* ---------- Tracks area / arrange ---------- */
let AC,AX;
function arrInit(){AC=$('lxArrC');AX=AC.getContext('2d');let drag=null;
  AC.addEventListener('pointerdown',e=>{const r=AC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,bar=Math.floor(x/S.ppb);
    if(y<26){drag={b0:bar,moved:false};AC.setPointerCapture(e.pointerId);return}const t=tracks()[Math.floor((y-26)/RH)];if(t)selTrack(t.id)});
  AC.addEventListener('pointermove',e=>{if(!drag)return;const r=AC.getBoundingClientRect(),bar=Math.floor((e.clientX-r.left)/S.ppb);if(bar!==drag.b0){drag.moved=true;GN().setCycle(true,Math.min(drag.b0,bar),Math.max(drag.b0,bar)+1);renderArr()}});
  AC.addEventListener('pointerup',()=>{if(drag&&!drag.moved){GN().goBar(drag.b0);renderArr()}drag=null});
  AC.addEventListener('dblclick',e=>{const r=AC.getBoundingClientRect(),t=tracks()[Math.floor((e.clientY-r.top-26)/RH)];if(t)openEditor(t)});
  AC.addEventListener('contextmenu',e=>{const r=AC.getBoundingClientRect(),t=tracks()[Math.floor((e.clientY-r.top-26)/RH)];if(t)trackMenu(e,t.id)});addEventListener('resize',arrSize)}
function openEditor(t){if(t.type==='inst')lower('piano',true);else if(t.type==='drums')lower('step',true);else if(t.type==='essi')lower('jam',true);else if(t.type==='lab'){$('lxMoreD').open=true;$('rlLab')&&$('rlLab').scrollIntoView({behavior:'smooth'})}else lower('mixer',true)}
function nBars(){const G=GN().G;return Math.max(16,GN().arrBars()+4,G.cyc.on?G.cyc.e+2:0)}
function arrSize(){if(!AC)return;const w=nBars()*S.ppb,h=26+tracks().length*RH+RH;const dpr=devicePixelRatio||1;AC.width=w*dpr;AC.height=h*dpr;AC.style.width=w+'px';AC.style.height=h+'px';AX.setTransform(dpr,0,0,dpr,0,0);renderArr()}
function zoom(f){S.ppb=clamp(Math.round(S.ppb*f),28,420);st('lx_ppb',S.ppb);arrSize()}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function renderArr(){if(!AX)return;const g=GN(),G=g.G,TS=tracks(),nb=nBars(),W=nb*S.ppb,H=26+TS.length*RH+RH;if(AC.height/(devicePixelRatio||1)<H-1){arrSize();return}AX.clearRect(0,0,W,H);
  AX.fillStyle='#0a0f0c';AX.fillRect(0,0,W,26);if(G.cyc.on){AX.fillStyle='rgba(255,201,40,.9)';AX.fillRect(G.cyc.s*S.ppb,3,(G.cyc.e-G.cyc.s)*S.ppb,9)}
  AX.font='600 10px ui-monospace,SFMono-Regular,Menlo,monospace';for(let b=0;b<nb;b++){const x=b*S.ppb;AX.fillStyle='#8a978d';AX.fillText(b+1,x+4,23);AX.fillStyle='#22352a';AX.fillRect(x,14,1,H);for(let q=1;q<4;q++){AX.fillStyle='#121d17';AX.fillRect(x+q*S.ppb/4,26,1,H)}}
  AX.fillStyle='#1d2b23';AX.fillRect(0,25,W,1);
  TS.forEach((t,i)=>{const y=26+i*RH,col=t.col||'#FFC928';AX.fillStyle=t.id===S.sel?'#101a14':i%2?'#070b09':'#090e0b';AX.fillRect(0,y,W,RH);AX.fillStyle='#121c16';AX.fillRect(0,y+RH-1,W,1);
    const reg=(x0,x1,label)=>{const w=Math.max(6,x1-x0-2);AX.fillStyle=hexA(col,.18);rr(x0+1,y+4,w,RH-8,3);AX.fill();AX.strokeStyle=hexA(col,.75);AX.lineWidth=1;AX.stroke();AX.fillStyle=hexA(col,.9);AX.fillRect(x0+1,y+4,w,13);AX.fillStyle='#050907';AX.font='700 10px system-ui,-apple-system,sans-serif';AX.save();AX.beginPath();AX.rect(x0+1,y+4,w,13);AX.clip();AX.fillText(label,x0+5,y+14);AX.restore()};
    if(t.type==='drums'&&t.pat&&t.pat.some(r=>r.some(v=>v))){const end=Math.max(g.arrBars(),G.cyc.on?G.cyc.e:4,4);reg(0,end*S.ppb,t.name+' · '+(t.kit||'Zion 808'));for(let b=0;b<end;b++)for(let p=0;p<16;p++)for(let s=0;s<16;s++)if(t.pat[p][s]){AX.fillStyle=hexA(col,.5+t.pat[p][s]*.5);AX.fillRect(b*S.ppb+s*S.ppb/16+1,y+20+(p%10)*3,Math.max(1.5,S.ppb/16-2),2)}}
    if(t.type==='inst'&&t.notes&&t.notes.length){const end=Math.ceil(t.notes.reduce((a,n)=>Math.max(a,n.s+n.len),0)/16);reg(0,Math.max(1,end)*S.ppb,t.name);const ms=t.notes.map(n=>n.m),lo=Math.min(...ms)-1,hi=Math.max(...ms)+1;t.notes.forEach(n=>{AX.fillStyle=velCol(n.v);AX.fillRect(n.s/16*S.ppb+1,y+RH-6-(n.m-lo)/(hi-lo)*(RH-26),Math.max(2,n.len/16*S.ppb-1),2.5)})}
    if(t.type==='audio'&&G.song&&G.song.buf){const sb=G.song.buf.duration/(60/G.song.bpm*4);reg(0,sb*S.ppb,G.song.name);wave(G.song.buf,0,sb*S.ppb,y+19,RH-26,col)}
    if(t.type==='essi'&&window.EssiJam){EssiJam.history().forEach(n=>{AX.fillStyle=col;AX.fillRect(n.x*S.ppb,y+20+(1-n.y)*(RH-28),Math.max(2,n.w*S.ppb),3)})}});
  const ph=G.playing?(G.bar*16+Math.max(0,G.step))/16:G.from;if(G.playing||G.from){const x=ph*S.ppb;AX.fillStyle='#FFC928';AX.fillRect(x,0,1.5,H);AX.beginPath();AX.moveTo(x-5,0);AX.lineTo(x+6,0);AX.lineTo(x+.5,8);AX.fill()}
  heads()}
function rr(x,y,w,h,r){AX.beginPath();AX.moveTo(x+r,y);AX.arcTo(x+w,y,x+w,y+h,r);AX.arcTo(x+w,y+h,x,y+h,r);AX.arcTo(x,y+h,x,y,r);AX.arcTo(x,y,x+w,y,r);AX.closePath()}
const WAVEC=new WeakMap();
function wave(buf,x0,x1,y,h,col){let pk=WAVEC.get(buf);if(!pk){const d=buf.getChannelData(0),n=600;pk=new Float32Array(n);const step=Math.floor(d.length/n);for(let i=0;i<n;i++){let m=0;for(let j=0;j<step;j+=24)m=Math.max(m,Math.abs(d[i*step+j]||0));pk[i]=m}WAVEC.set(buf,pk)}
  AX.fillStyle=hexA(col,.8);const w=x1-x0;for(let i=0;i<pk.length;i++){const x=x0+i/pk.length*w,a=pk[i]*h/2;AX.fillRect(x,y+h/2-a,Math.max(1,w/pk.length),Math.max(.5,a*2))}}
function velCol(v){const h=120-clamp(v,0,1)*120;return `hsl(${h},90%,55%)`}
let dragH=null;
function heads(){const el=$('lxHeads');if(!el)return;const G=GN().G;const TS=tracks();const sig=JSON.stringify(TS.map(t=>[t.id,t.name,t.col,t.kit,t.patch,t.P&&t.P.stack]))+S.sel+JSON.stringify(TS.map(t=>G.mix[t.id]&&[G.mix[t.id].mute,G.mix[t.id].solo]))+G.armInst;if(el._sig===sig)return;el._sig=sig;
  el.innerHTML=`<div class="lx-hr"></div>`+TS.map((t,i)=>{const m=G.mix[t.id]||{};const arm=(t.type==='inst'&&G.armInst===t.id)||(t.type==='drums'&&G.armDrum===t.id);return `<div class="lx-hd ${S.sel===t.id?'sel':''}" data-k="${t.id}" draggable="true" style="--c:${t.col}"><span class="lx-num">${i+1}</span><span class="lx-tic">${ICON[t.type]}</span><span class="lx-tn"><b>${esc(t.name)}</b><small>${esc(sub(t))}</small></span>
   <button class="lx-ms lm ${m.mute?'on':''}" data-a="mute" title="Mute (M)">M</button><button class="lx-ms ls ${m.solo?'on':''}" data-a="solo" title="Solo (S)">S</button>${['inst','drums'].includes(t.type)?`<button class="lx-ms lr ${arm?'on':''}" data-a="arm" title="Record enable: your keyboard and pads play this track">R</button>`:'<span class="lx-ms ghost"></span>'}<canvas class="lx-hm" width="8" height="40" data-k="${t.id}"></canvas></div>`}).join('')+`<button class="lx-addrow" id="lxAddRow">＋ New Track <kbd>⌥⌘N</kbd></button>`;
  $('lxAddRow').onclick=newDialog;
  el.querySelectorAll('.lx-hd').forEach(h=>{const id=h.dataset.k;h.onclick=e=>{const a=e.target.dataset.a;if(a==='arm'){GN().armTrack(id);selTrack(id);return}if(a){GN().setMix(id,a,!G.mix[id][a]);renderArr();mixerSync();return}selTrack(id)};
    h.ondblclick=e=>{if(e.target.closest('.lx-tn'))rename(id);else openEditor(T(id))};h.oncontextmenu=e=>trackMenu(e,id);
    h.ondragstart=e=>{dragH=id;e.dataTransfer.effectAllowed='move';h.classList.add('drag')};h.ondragend=()=>{dragH=null;h.classList.remove('drag')};
    h.ondragover=e=>{if(dragH&&dragH!==id){e.preventDefault();h.classList.add('over')}};h.ondragleave=()=>h.classList.remove('over');
    h.ondrop=e=>{e.preventDefault();h.classList.remove('over');if(dragH&&dragH!==id){GN().moveTrack(dragH,tracks().findIndex(t=>t.id===id));renderAll()}}})}

/* ---------- Inspector ---------- */
function inspector(){const el=$('lxRegion');if(!el)return;const g=GN(),G=g.G,t=selT();if(!t)return;
  let reg='';if(t.type==='inst')reg=`<div class="lx-kv"><span>Instrument</span><b class="lx-link" id="lxInsLib">${esc(t.patch||'Zion Synth')}</b></div><div class="lx-kv"><span>Notes</span><b>${t.notes.length}</b></div><div class="lx-row"><button class="gn-btn sm" id="lxQ">Quantize (Q)</button><button class="gn-btn sm" id="lxTd">−12</button><button class="gn-btn sm" id="lxTu">+12</button><button class="gn-btn sm" id="lxSyn">Synth editor</button></div>`;
  else if(t.type==='drums')reg=`<div class="lx-kv"><span>Kit</span><b class="lx-link" id="lxInsLib">${esc(t.kit||'Zion 808')}</b></div><div class="lx-kv"><span>Swing · Quantize</span><b>${Math.round(G.swing*100)}% · 1/${G.quant}</b></div>`;
  else if(t.type==='audio')reg=G.song?`<div class="lx-kv"><span>File</span><b>${esc(G.song.name)}</b></div><div class="lx-kv"><span>Song BPM</span><b>${G.song.bpm}</b></div>`:'<p class="lx-dim">No audio loaded. Logic Link → Load my song.</p>';
  else reg=`<p class="lx-dim">${t.type==='essi'?'ESSI plays here when Live Jam is on (J).':'Sounds from the Resonance Lab.'}</p>`;
  el.innerHTML=`<div class="lx-ih" style="--c:${t.col}">${ICON[t.type]} ${esc(t.name)}</div><details class="lx-sec" open><summary>Region</summary>${reg}</details>`;
  if($('lxQ'))$('lxQ').onclick=quantizeNotes;if($('lxTd'))$('lxTd').onclick=()=>transpose(-12);if($('lxTu'))$('lxTu').onclick=()=>transpose(12);if($('lxSyn'))$('lxSyn').onclick=()=>synthWin(t.id);if($('lxInsLib'))$('lxInsLib').onclick=()=>{if(!S.lib)toggle('lib')};
  $('lxStrip').innerHTML=`<details class="lx-sec" open><summary>Channel Strip</summary><div class="lx-istrip">${strip(t)}</div></details>`;wireStrips($('lxStrip'))}

/* ---------- Mixer (X): pro channel strips ---------- */
const DBMAX=6,DBMIN=-60,TAPER=1.8;
const pos2db=x=>x<=0.001?-Infinity:DBMAX-(DBMAX-DBMIN)*Math.pow(1-x,TAPER);
const db2pos=d=>d===-Infinity||d<=DBMIN?0:1-Math.pow((DBMAX-d)/(DBMAX-DBMIN),1/TAPER);
const vol2db=v=>v<=0.0001?-Infinity:20*Math.log10(v*v);const db2vol=d=>d===-Infinity?0:Math.sqrt(Math.pow(10,d/20));
const fmtDb=d=>d===-Infinity?'-∞':(d>0?'+':'')+d.toFixed(1);
function strip(t){const G=GN().G,m=G.mix[t.id]||{vol:1,pan:0},d=vol2db(m.vol),ins=t.type==='inst'?(t.patch||'Zion Synth'):t.type==='drums'?(t.kit||'Zion 808'):t.type==='audio'?'Audio In':t.type==='essi'?'ESSI Voice':'Lab In';
  return `<div class="lx-strip" data-k="${t.id}" style="--c:${t.col}">
   <div class="lx-patch" title="${esc(ins)}">${esc(ins)}</div><canvas class="lx-eq" width="84" height="26" data-k="${t.id}"></canvas>
   <button class="lx-slot inst" data-act="inst">${t.type==='inst'?'Zion Synth':t.type==='drums'?'Drum Kit':ins}</button>
   <div class="lx-lbl">Sends</div>
   <div class="lx-send"><span>Bus 1 · Verb</span><i class="lx-knob s" data-a="sendR" data-v="${m.sendR||0}"></i></div>
   <div class="lx-send"><span>Bus 2 · Delay</span><i class="lx-knob s" data-a="sendD" data-v="${m.sendD||0}"></i></div>
   <div class="lx-io">Stereo Out</div>
   <div class="lx-panw"><i class="lx-knob p" data-a="pan" data-v="${m.pan||0}" title="Pan · double-click to center"></i></div>
   <div class="lx-dbv"><span class="lx-dbn" data-db="${t.id}">${fmtDb(d)}</span><span class="lx-pkn" data-pk="${t.id}">-∞</span></div>
   <div class="lx-fw"><div class="lx-scale">${[6,0,-6,-12,-20,-30,-40,-60].map(v=>`<span style="bottom:${db2pos(v)*100}%">${v>0?'+'+v:v}</span>`).join('')}</div><div class="lx-fader" data-k="${t.id}"><i class="lx-cap" style="bottom:calc(${db2pos(d)*100}% - 10px)"></i></div><canvas class="lx-meter" width="14" height="180" data-k="${t.id}"></canvas></div>
   <div class="lx-msr"><button class="lx-ms lm ${m.mute?'on':''}" data-a="mute">M</button><button class="lx-ms ls ${m.solo?'on':''}" data-a="solo">S</button></div>
   <div class="lx-sname">${esc(t.name)}</div></div>`}
function masterStrip(){const G=GN().G,d=vol2db(Math.sqrt(G.P.vol));return `<div class="lx-strip out" data-k="out" style="--c:#F4F5E9"><div class="lx-patch">Stereo Out</div><canvas class="lx-eq" width="84" height="26" data-k="out"></canvas>
   ${['Overdrive','ChromaVerb','Tape Delay'].map(p=>`<button class="lx-slot" data-plug="${p}">${p}</button>`).join('')}<div class="lx-lbl">&nbsp;</div><div class="lx-io">Output 1-2</div><div class="lx-panw"></div>
   <div class="lx-dbv"><span class="lx-dbn" data-db="out">${fmtDb(d)}</span><span class="lx-pkn" data-pk="out">-∞</span></div>
   <div class="lx-fw"><div class="lx-scale">${[6,0,-6,-12,-20,-30,-40,-60].map(v=>`<span style="bottom:${db2pos(v)*100}%">${v>0?'+'+v:v}</span>`).join('')}</div><div class="lx-fader" data-k="out"><i class="lx-cap" style="bottom:calc(${db2pos(d)*100}% - 10px)"></i></div><canvas class="lx-meter" width="14" height="180" data-k="out"></canvas></div>
   <div class="lx-msr"></div><div class="lx-sname">Stereo Out</div></div>`}
function setVol(k,d){d=Math.min(DBMAX,d);if(k==='out'){const v=db2vol(d);GN().setParam('vol',clamp(v*v,0,1))}else GN().setMix(k,'vol',db2vol(d));document.querySelectorAll(`[data-db="${k}"]`).forEach(x=>x.textContent=fmtDb(d));document.querySelectorAll(`.lx-fader[data-k="${k}"] .lx-cap`).forEach(c=>c.style.bottom=`calc(${db2pos(d)*100}% - 10px)`)}
function wireStrips(el){el.querySelectorAll('.lx-fader').forEach(f=>{const k=f.dataset.k;const set=e=>{const r=f.getBoundingClientRect();setVol(k,pos2db(clamp(1-(e.clientY-r.top)/r.height,0,1)))};
    f.onpointerdown=e=>{if(e.altKey){setVol(k,0);return}f.setPointerCapture(e.pointerId);f._d=1;set(e)};f.onpointermove=e=>{if(f._d)set(e)};f.onpointerup=()=>{f._d=0};
    f.ondblclick=()=>{const v=prompt('Volume in dB (e.g. -3.5):','0');if(v!==null&&!isNaN(+v))setVol(k,+v)}});
  el.querySelectorAll('.lx-knob').forEach(kn=>{const k=kn.closest('.lx-strip').dataset.k,a=kn.dataset.a,pan=a==='pan';const draw=v=>{const n=pan?(v+1)/2:v;kn.style.setProperty('--a',(n*270-135)+'deg');kn.style.setProperty('--f',(pan?Math.abs(v)*50:v*100)+'%');kn.title=pan?(v===0?'Center':(v<0?'L ':'R ')+Math.round(Math.abs(v)*64)):Math.round(v*100)+'%'};draw(+kn.dataset.v);
    let y0=0,v0=0;kn.onpointerdown=e=>{kn.setPointerCapture(e.pointerId);y0=e.clientY;v0=+kn.dataset.v;kn._d=1};kn.onpointermove=e=>{if(!kn._d)return;let v=v0+(y0-e.clientY)/(pan?80:120);v=pan?clamp(v,-1,1):clamp(v,0,1);kn.dataset.v=v;draw(v);GN().setMix(k,a,v)};kn.onpointerup=()=>kn._d=0;kn.ondblclick=()=>{const v=pan?0:0;kn.dataset.v=v;draw(v);GN().setMix(k,a,v)}});
  el.querySelectorAll('button[data-a="mute"],button[data-a="solo"]').forEach(b=>{const k=b.closest('.lx-strip').dataset.k;b.onclick=()=>{GN().setMix(k,b.dataset.a,!GN().G.mix[k][b.dataset.a]);mixerSync();renderArr()}});
  el.querySelectorAll('[data-act="inst"]').forEach(b=>{const k=b.closest('.lx-strip').dataset.k,t=T(k);b.onclick=()=>{if(t&&t.type==='inst')synthWin(k);else if(t&&t.type==='drums'){selTrack(k);if(!S.lib)toggle('lib')}else if(t&&t.type==='essi')lower('jam',true)}});
  el.querySelectorAll('[data-plug]').forEach(b=>b.onclick=()=>fxWin(b.dataset.plug));
  el.querySelectorAll('.lx-strip').forEach(s=>{const k=s.dataset.k;if(k!=='out')s.onclick=e=>{if(!e.target.closest('button,.lx-knob,.lx-fader'))selTrack(k)}});
  el.querySelectorAll('.lx-pkn').forEach(p=>p.onclick=()=>{S.clips[p.dataset.pk]=0;S.peaks[p.dataset.pk]=null;p.classList.remove('clip')});drawEQs()}
function mixerBuild(){const el=$('lxMixer');if(!el)return;el.innerHTML=`<div class="lx-strips">${tracks().map(strip).join('')}</div>${masterStrip()}`;wireStrips(el)}
function mixerSync(){if(S.lowerOpen&&S.lower==='mixer')mixerBuild();inspector()}
function drawEQs(){document.querySelectorAll('canvas.lx-eq').forEach(c=>{const k=c.dataset.k,t=T(k),x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);x.fillStyle='#050907';x.fillRect(0,0,W,H);x.strokeStyle='#1d2b23';x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();
  const P=t&&t.type==='inst'?(t.id===GN().G.armInst?GN().G.P:t.P):null,fc=P?P.cutoff:18000,q=P?P.res:.7;x.strokeStyle=(t&&t.col)||'#F4F5E9';x.lineWidth=1.5;x.beginPath();
  for(let i=0;i<=W;i++){const f=20*Math.pow(1000,i/W),r=f/fc,mag=1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/Math.max(.5,q),2)),y=H/2-clamp(20*Math.log10(mag),-24,12)/24*(H/2);i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()})}
/* plug-in windows */
const FXP={'Overdrive':['drive'],'ChromaVerb':['reverb'],'Tape Delay':['delay']};
function winShell(id,title,subT,body,w){let el=$(id);if(el){el.remove();return null}el=document.createElement('div');el.className='lx-pw';el.id=id;el.style.width=(w||480)+'px';el.innerHTML=`<div class="lx-pwh"><span class="lx-pwd"></span><b>${title}</b><small>${subT}</small><button class="lx-pwx" title="Close">✕</button></div><div class="lx-pwb">${body}</div>`;document.body.appendChild(el);
  const r=el.getBoundingClientRect();el.style.left=clamp(innerWidth/2-r.width/2,8,innerWidth-r.width-8)+'px';el.style.top=clamp(innerHeight*.12,50,Math.max(50,innerHeight-r.height-8))+'px';el.querySelector('.lx-pwx').onclick=()=>el.remove();
  const h=el.querySelector('.lx-pwh');let d=null;h.onpointerdown=e=>{if(e.target.closest('button,select'))return;d={x:e.clientX-el.offsetLeft,y:e.clientY-el.offsetTop};h.setPointerCapture(e.pointerId)};h.onpointermove=e=>{if(d){el.style.left=(e.clientX-d.x)+'px';el.style.top=(e.clientY-d.y)+'px'}};h.onpointerup=()=>d=null;return el}
function fxWin(name){const P=GN().PARAMS,G=GN().G,ks=FXP[name]||[];const el=winShell('lxFX_'+name.replace(/\W/g,''),name,'Stereo Out · shared bus',ks.map(k=>{const p=P.find(q=>q.k===k);return `<label class="lx-pk"><span>${p.l}</span><input type="range" min="0" max="1" step="0.001" value="${(G.P[k]-p.min)/(p.max-p.min)}" data-k="${k}"><b data-v="${k}">${Math.round(G.P[k]/p.max*100)}%</b></label>`}).join(''),380);if(!el)return;
  el.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{const p=P.find(q=>q.k===i.dataset.k),v=p.min+(+i.value)*(p.max-p.min);GN().setParam(p.k,v);el.querySelector(`[data-v="${p.k}"]`).textContent=Math.round(v/p.max*100)+'%'})}
/* Zion Synth editor (instrument slot) */
const SP=[['OSC',[['wave','Wave',['sine','triangle','sawtooth','square']],['stack','Harmonics','STACK'],['uni','Unison',1,7,1],['det','Detune ¢',0,30],['spread','Stereo',0,1],['sub','Sub',0,1],['subOct','Sub oct',1,2,1],['noise','Breath',0,.3]]],
 ['FILTER',[['cutoff','Cutoff',60,18000,0,'log'],['res','Resonance',.1,12],['fenv','Env amt',-1,1],['fA','Env A',.001,2,0,'log'],['fD','Env D',.01,4,0,'log'],['fS','Env S',0,1]]],
 ['AMP',[['attack','Attack',.001,4,0,'log'],['decay','Decay',.01,6,0,'log'],['sustain','Sustain',0,1],['release','Release',.02,8,0,'log'],['vs','Velocity',0,1]]],
 ['MOD',[['l1r','Vib rate',.1,12],['l1d','Vib ¢',0,60],['l2t','LFO 2 →',['filter','amp','pan']],['l2r','LFO 2 rate',.02,12,0,'log'],['l2d','LFO 2 depth',0,1],['mono','Mono',['off','on']],['glide','Glide s',0,.5]]]];
function synthWin(id){const t=T(id);if(!t||t.type!=='inst')return;selTrack(id);const G=GN().G,P=()=>G.P,lib=GN().LIB,stacks=Object.keys(GN().STACKS);
  const ctl=([k,l,a,b,step,lg])=>{const v=P()[k];if(Array.isArray(a))return `<label class="lx-sc"><span>${l}</span><select data-k="${k}">${a.map(o=>`<option ${String(k==='mono'?(v?'on':'off'):v)===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
    if(a==='STACK')return `<label class="lx-sc wide"><span>${l}</span><select data-k="${k}">${stacks.map(o=>`<option ${v===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
    const n=lg?Math.log(v/a)/Math.log(b/a):(v-a)/(b-a);return `<label class="lx-sc"><span>${l}</span><input type="range" min="0" max="1" step="0.001" value="${clamp(n,0,1)}" data-k="${k}" data-a="${a}" data-b="${b}" data-s="${step||0}" data-l="${lg||''}"><b data-v="${k}">${fv(k,v)}</b></label>`};
  const el=winShell('lxSyn_'+id,'Zion Synth',esc(t.name),`<div class="lx-syhead"><select id="lxSyP"><option value="">— ${esc(t.patch||'Custom')} —</option>${lib.map((p,i)=>`<option value="${i}">${p.cat} · ${p.name}</option>`).join('')}</select><button class="gn-btn sm" id="lxSyPrev">◀</button><button class="gn-btn sm" id="lxSyNext">▶</button><button class="gn-btn sm" id="lxSySave">Save as…</button></div>
   <div class="lx-sygrid">${SP.map(([sec,cs])=>`<section><h5>${sec}</h5>${cs.map(ctl).join('')}</section>`).join('')}</div>`,620);if(!el)return;
  el.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k;i.oninput=i.onchange=()=>{let v;if(i.tagName==='SELECT'){v=k==='mono'?i.value==='on':(['subOct'].includes(k)?+i.value:i.value);if(k==='wave'){const w=$('gnWave');if(w){w.value=v;w.dispatchEvent(new Event('change'))}}if(k==='stack'){const w=$('gnStack');if(w){w.value=v;w.dispatchEvent(new Event('change'))}}}
    else{const a=+i.dataset.a,b=+i.dataset.b,u=+i.value;v=i.dataset.l?a*Math.pow(b/a,u):a+u*(b-a);if(+i.dataset.s)v=Math.round(v/ +i.dataset.s)*+i.dataset.s;const lb=el.querySelector(`[data-v="${k}"]`);if(lb)lb.textContent=fv(k,v)}
    if(['cutoff','res','attack','release'].includes(k))GN().setParam(k,v);else{G.P[k]=v;GN().saveSet&&GN().saveSet()}const tt=T(id);if(tt){tt.patch=(tt.patch||'Zion Synth').replace(/ \*$/,'')+' *'}GN().emit('patch',id);drawEQs()}});
  const load=i=>{const p=lib[i];if(!p)return;GN().loadPatch(id,p.P,p.name);GN().emit('tracks');el.remove();synthWin(id);GN().noteOn(60,.7);setTimeout(()=>GN().noteOff(60,0,false,true),450)};
  $('lxSyP').onchange=e=>load(+e.target.value);const cur=lib.findIndex(p=>p.name===t.patch);$('lxSyPrev').onclick=()=>load(cur<=0?lib.length-1:cur-1);$('lxSyNext').onclick=()=>load((cur+1)%lib.length);
  $('lxSySave').onclick=()=>{const n=(prompt('Save this sound as:',(t.patch||'Jah Rasta').replace(/ \*$/,'')+' (mine)')||'').trim();if(!n)return;const mine=userPatches();mine.push({cat:'My Sounds',name:n,idea:'saved by you',P:JSON.parse(JSON.stringify(G.P))});st('lx_mine',JSON.stringify(mine));t.patch=n;GN().emit('tracks');toast('Saved to Library → My Sounds')}}
function fv(k,v){if(k==='cutoff')return Math.round(v)+' Hz';if(['attack','decay','release','fA','fD','glide'].includes(k))return (v<1?Math.round(v*1000)+' ms':v.toFixed(2)+' s');if(k==='uni'||k==='subOct')return Math.round(v);if(['det','l1d'].includes(k))return Math.round(v)+'¢';if(['l1r','l2r'].includes(k))return v.toFixed(2)+' Hz';if(k==='res')return v.toFixed(1);if(k==='fenv')return (v>0?'+':'')+Math.round(v*100)+'%';return Math.round(v*100)+'%'}

/* ---------- Library (Y): find any sound in 2 seconds ---------- */
function userPatches(){try{return JSON.parse(st('lx_mine')||'[]')}catch(e){return []}}
function favs(){try{return JSON.parse(st('lx_favs')||'[]')}catch(e){return []}}
function recents(){try{return JSON.parse(st('lx_rec')||'[]')}catch(e){return []}}
function libItems(){const t=selT();if(t&&t.type==='drums')return Object.entries(GN().KITS).map(([k,v])=>({cat:'Drum Kits',name:k,idea:v.desc,kit:true}));return userPatches().concat(GN().LIB)}
function libBuild(){const el=$('lxLib');if(!el||!S.lib)return;const t=selT(),drums=t&&t.type==='drums',all=libItems(),fv_=favs(),rc=recents();const cats=drums?['All']:['All','★ Favorites','Recent',...new Set(all.map(p=>p.cat))];if(!cats.includes(S.libCat))S.libCat='All';
  const q=S.libQ.toLowerCase().trim();let list=all.filter(p=>(!q||(p.name+' '+p.cat+' '+p.idea).toLowerCase().includes(q)));
  if(!q){if(S.libCat==='★ Favorites')list=list.filter(p=>fv_.includes(p.name));else if(S.libCat==='Recent')list=rc.map(n=>list.find(p=>p.name===n)).filter(Boolean);else if(S.libCat!=='All')list=list.filter(p=>p.cat===S.libCat)}
  S.libList=list;const curName=drums?(t.kit||'Zion 808'):(t&&t.patch);
  el.innerHTML=`<div class="lx-libh"><b>Library</b><small>${drums?'Drum kits for':'Patches for'} <i style="color:${t?t.col:'#FFC928'}">${esc(t?t.name:'')}</i></small></div>
   <div class="lx-search"><span>⌕</span><input id="lxQ" placeholder="Search ${all.length} sounds…" value="${esc(S.libQ)}" autocomplete="off" spellcheck="false"><kbd>${list.length}</kbd></div>
   ${t&&!['inst','drums'].includes(t.type)?'<p class="lx-dim">Select an instrument or drum track to load sounds.</p>':''}
   <div class="lx-libcols"><div class="lx-cats">${cats.map(c=>`<button class="lx-cat ${S.libCat===c&&!q?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
   <div class="lx-pl" id="lxPl">${list.map((p,i)=>`<div class="lx-pi ${p.name===curName?'on':''} ${i===S.libIdx?'kb':''}" data-i="${i}"><span class="lx-pn"><b>${esc(p.name)}</b><small>${q||S.libCat==='All'?esc(p.cat)+' · ':''}${esc(p.idea)}</small></span><button class="lx-fav ${fv_.includes(p.name)?'on':''}" data-f="${esc(p.name)}" title="Favorite">★</button></div>`).join('')||'<p class="lx-dim">No sounds match.</p>'}</div></div>
   <p class="lx-dim lx-tip">Type to search · ↑ ↓ to audition and load · ★ to favorite</p>`;
  const qi=$('lxQ');qi.oninput=()=>{S.libQ=qi.value;S.libIdx=-1;const pos=qi.selectionStart;libBuild();const n=$('lxQ');n.focus();n.setSelectionRange(pos,pos)};
  qi.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();libMove(e.key==='ArrowDown'?1:-1)}else if(e.key==='Enter'){e.preventDefault();if(S.libList[S.libIdx<0?0:S.libIdx])libLoad(S.libList[S.libIdx<0?0:S.libIdx])}else if(e.key==='Escape'){qi.blur()}};
  el.querySelectorAll('.lx-cat').forEach(b=>b.onclick=()=>{S.libCat=b.dataset.c;S.libQ='';S.libIdx=-1;st('lx_libCat',S.libCat);libBuild()});
  el.querySelectorAll('.lx-pi').forEach(r=>r.onclick=e=>{if(e.target.closest('.lx-fav'))return;S.libIdx=+r.dataset.i;libLoad(S.libList[S.libIdx])});
  el.querySelectorAll('.lx-fav').forEach(b=>b.onclick=()=>{let f=favs();const n=b.dataset.f;f=f.includes(n)?f.filter(x=>x!==n):f.concat(n);st('lx_favs',JSON.stringify(f));libBuild()});
  const k=el.querySelector('.lx-pi.kb')||el.querySelector('.lx-pi.on');if(k)k.scrollIntoView({block:'nearest'})}
function libMove(d){if(!S.libList||!S.libList.length)return;S.libIdx=clamp((S.libIdx<0?(d>0?-1:S.libList.length):S.libIdx)+d,0,S.libList.length-1);libLoad(S.libList[S.libIdx],true)}
function libLoad(p,keepFocus){const t=selT();if(!t||!p)return;if(p.kit){if(t.type!=='drums')return;GN().setKit(t.id,p.name);GN().playPad(0,.9);setTimeout(()=>GN().playPad(1,.8),180);setTimeout(()=>GN().playPad(2,.6),360)}
  else{if(t.type!=='inst'){toast('Select an instrument track first');return}GN().loadPatch(t.id,p.P,p.name);GN().emit('tracks');let rc=recents().filter(n=>n!==p.name);rc.unshift(p.name);st('lx_rec',JSON.stringify(rc.slice(0,12)));
    const g=GN();[60,64,67].forEach((m,i)=>setTimeout(()=>g.noteOn(m,.7),i*30));setTimeout(()=>[60,64,67].forEach(m=>g.noteOff(m,0,false,true)),600)}
  renderArr();inspector();libBuild();if(keepFocus){const q=$('lxQ');if(q)q.focus()}emit('patchload',p.name)}

/* ---------- Piano Roll (P) ---------- */
let PC,PX;
function prInit(){PC=$('lxPR');PX=PC.getContext('2d');$('lxPrTool').innerHTML=`<span class="lx-tt" id="lxPrName">Piano Roll</span><label class="gn-lbl">Snap <select id="lxSnap"><option value="1">1/16</option><option value="2">1/8</option><option value="4">1/4</option></select></label><button class="gn-btn sm" id="lxPrQ">Quantize (Q)</button><label class="gn-lbl">Velocity <input type="range" id="lxVel" min="0.05" max="1" step="0.01" value="0.8"></label><button class="gn-btn sm" id="lxPrDel">Delete</button><button class="gn-btn sm" id="lxPrUp">▲</button><button class="gn-btn sm" id="lxPrDn">▼</button><span class="lx-hint">click empty = add · drag = move · drag right edge = length</span>`;
  $('lxSnap').onchange=e=>S.pr.snap=+e.target.value;$('lxPrQ').onclick=quantizeNotes;$('lxPrDel').onclick=delNote;$('lxPrUp').onclick=()=>{S.pr.top=Math.min(108,S.pr.top+6);prDraw()};$('lxPrDn').onclick=()=>{S.pr.top=Math.max(S.pr.rows+12,S.pr.top-6);prDraw()};
  $('lxVel').oninput=e=>{const n=S.pr.sel;if(n){n.v=+e.target.value;changed()}};
  const hit=e=>{const r=PC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return {x,y,m:S.pr.top-Math.floor(y/16),s:(x-44)/S.pr.ppb*16}};
  PC.addEventListener('pointerdown',e=>{const h=hit(e),N=GN().G.notes;if(h.x<44){GN().noteOn(h.m,.7);setTimeout(()=>GN().noteOff(h.m,0,false,true),350);return}
    const n=N.find(n=>n.m===h.m&&h.s>=n.s&&h.s<=n.s+n.len);PC.setPointerCapture(e.pointerId);
    if(n){S.pr.sel=n;$('lxVel').value=n.v;const edge=(n.s+n.len-h.s)/16*S.pr.ppb<8;S.pr.drag={n,mode:edge?'len':'move',s0:h.s,m0:h.m,ns:n.s,nm:n.m,nl:n.len}}
    else{const sn=S.pr.snap,s0=Math.max(0,Math.floor(h.s/sn)*sn),nw={s:s0,len:sn,m:h.m,v:+$('lxVel').value};N.push(nw);S.pr.sel=nw;S.pr.drag={n:nw,mode:'len',s0:h.s,m0:h.m,ns:nw.s,nm:nw.m,nl:nw.len};GN().noteOn(h.m,nw.v);setTimeout(()=>GN().noteOff(h.m,0,false,true),300);changed()}prDraw()});
  PC.addEventListener('pointermove',e=>{const d=S.pr.drag;if(!d)return;const h=hit(e),sn=S.pr.snap;if(d.mode==='move'){d.n.s=Math.max(0,Math.round((d.ns+h.s-d.s0)/sn)*sn);d.n.m=clamp(d.nm+h.m-d.m0,21,108)}else d.n.len=Math.max(sn*.5,Math.round((d.nl+h.s-d.s0)/sn)*sn||sn);prDraw()});
  PC.addEventListener('pointerup',()=>{if(S.pr.drag){S.pr.drag=null;changed()}})}
function prDraw(){if(!PC||!PC.offsetParent)return;const G=GN().G,t=T(G.armInst),bars=Math.max(4,GN().arrBars()+1);$('lxPrName').innerHTML=`Piano Roll · <i style="color:${t?t.col:'#FFC928'}">${esc(t?t.name:'')}</i>`;
  const w=44+bars*S.pr.ppb,h=S.pr.rows*16,dpr=devicePixelRatio||1;PC.width=w*dpr;PC.height=h*dpr;PC.style.width=w+'px';PC.style.height=h+'px';PX.setTransform(dpr,0,0,dpr,0,0);
  for(let r=0;r<S.pr.rows;r++){const m=S.pr.top-r,blk=[1,3,6,8,10].includes(m%12);PX.fillStyle=blk?'#070b09':'#0b120e';PX.fillRect(44,r*16,w-44,16);PX.fillStyle=blk?'#16191a':'#e8e8e1';PX.fillRect(0,r*16,blk?28:44,15);if(m%12===0){PX.fillStyle='#050907';PX.font='600 9px system-ui';PX.fillText(nn(m),3,r*16+12)}}
  for(let b=0;b<=bars*16;b++){const x=44+b/16*S.pr.ppb;PX.fillStyle=b%16===0?'#2f4a3a':b%4===0?'#18281e':'#101a14';PX.fillRect(x,0,1,h);if(b%16===0&&b<bars*16){PX.fillStyle='#8a978d';PX.font='600 10px ui-monospace,monospace';PX.fillText(b/16+1,x+3,10)}}
  G.notes.forEach(n=>{const r=S.pr.top-n.m;if(r<0||r>=S.pr.rows)return;const x=44+n.s/16*S.pr.ppb,wd=Math.max(4,n.len/16*S.pr.ppb-1);PX.fillStyle=velCol(n.v);PX.fillRect(x,r*16+2,wd,12);PX.fillStyle='rgba(0,0,0,.35)';PX.fillRect(x,r*16+12,wd,2);if(n===S.pr.sel){PX.strokeStyle='#fff';PX.lineWidth=1.5;PX.strokeRect(x+.5,r*16+2.5,wd-1,11)}});
  if(G.playing){const x=44+(G.bar*16+Math.max(0,G.step))/16*S.pr.ppb;PX.fillStyle='#FFC928';PX.fillRect(x,0,1.5,h)}}
function changed(){GN().saveTracks&&GN().saveTracks();GN().emit('dirty');prDraw();renderArr();inspector()}
function quantizeNotes(){const G=GN().G,sn=S.pr.snap||1;G.notes.forEach(n=>{n.s=Math.round(n.s/sn)*sn;n.len=Math.max(sn,Math.round(n.len/sn)*sn)});changed();emit('quantize');toast('Quantized to 1/'+(16/sn))}
function transpose(d){GN().G.notes.forEach(n=>n.m=clamp(n.m+d,21,108));changed()}
function delNote(){const N=GN().G.notes;if(!S.pr.sel)return;const i=N.indexOf(S.pr.sel);if(i>=0)N.splice(i,1);S.pr.sel=null;changed()}

/* ---------- live redraw + meters (dBFS, peak hold 1.5 s, clip latch) ---------- */
let raf=0;function loop(){cancelAnimationFrame(raf);const tick=()=>{raf=requestAnimationFrame(tick);const w=document.querySelector('.lx-win');if(!w||!w.offsetParent)return;const G=GN().G;if(G.playing){renderArr();if(S.lowerOpen&&S.lower==='piano')prDraw()}meters()};tick()}
const BUF=new Float32Array(512);
function peak(a){if(!a)return 0;a.getFloatTimeDomainData(BUF);let m=0;for(let i=0;i<BUF.length;i++){const v=Math.abs(BUF[i]);if(v>m)m=v}return m}
const dbY=(d,H)=>clamp((d-DBMIN)/(DBMAX-DBMIN),0,1)*H;
function meters(){const g=GN();if(!g.G.ctx)return;const now=performance.now();document.querySelectorAll('canvas.lx-meter,canvas.lx-hm').forEach(c=>{const k=c.dataset.k;let L=0,R=0;try{if(k==='out'){L=R=peak(g.master().ana)}else{const b=g.trk(k);L=peak(b.aL);R=peak(b.aR)}}catch(e){}
  const x=c.getContext('2d'),H=c.height,W=c.width;x.fillStyle='#030504';x.fillRect(0,0,W,H);const bw=(W-3)/2;
  [L,R].forEach((v,ch)=>{const d=v>0?20*Math.log10(v):-Infinity,key=k+ch;const P=S.peaks[key]||(S.peaks[key]={d:-Infinity,t:0});if(d>P.d||now-P.t>1500){P.d=d;P.t=now}if(d>=0)S.clips[k]=1;
    const h=dbY(d,H),x0=1+ch*(bw+1);const gr=x.createLinearGradient(0,H,0,0);gr.addColorStop(0,'#00c46a');gr.addColorStop(dbY(-12,H)/H,'#00FF85');gr.addColorStop(dbY(-6,H)/H,'#FFC928');gr.addColorStop(dbY(0,H)/H,'#FF3434');gr.addColorStop(1,'#FF3434');x.fillStyle=gr;x.fillRect(x0,H-h,bw,h);
    if(P.d>-Infinity){x.fillStyle=P.d>=0?'#FF3434':'#F4F5E9';x.fillRect(x0,H-dbY(P.d,H)-1,bw,1.5)}});
  if(c.classList.contains('lx-meter')){x.fillStyle='rgba(244,245,233,.18)';x.fillRect(0,H-dbY(0,H),W,1)}
  const pk=document.querySelector(`[data-pk="${k}"]`);if(pk){const m=Math.max((S.peaks[k+'0']||{}).d||-Infinity,(S.peaks[k+'1']||{}).d||-Infinity);pk.textContent=m===-Infinity?'-∞':m.toFixed(1);pk.classList.toggle('clip',!!S.clips[k])}})}
function renderAll(){const h=$('lxHeads');if(h)h._sig='';renderArr();inspector();if(S.lowerOpen&&S.lower==='piano')prDraw();if(S.lowerOpen&&S.lower==='mixer')mixerBuild();if(S.lib)libBuild()}

/* ---------- Logic key commands ---------- */
addEventListener('keydown',e=>{const w=document.querySelector('.lx-win');if(!w||!w.offsetParent)return;const tg=e.target;if((/INPUT|TEXTAREA|SELECT/.test(tg.tagName)&&tg.type!=='range')||tg.isContentEditable)return;if($('lxNewD'))return;
  const g=GN(),G=g.G,k=e.key,K=k.toLowerCase(),cmd=e.metaKey||e.ctrlKey,alt=e.altKey,sh=e.shiftKey;let hit=true;
  if(cmd&&alt&&K==='n')newDialog();else if(cmd&&alt&&sh&&K==='d')dup(true);else if(cmd&&K==='d')dup(false);else if(cmd&&(k==='Backspace'||k==='Delete'))del();else if(cmd&&K==='z')undo();
  else if(cmd&&K==='k'){const kb=$('lxKb');kb.hidden=!kb.hidden;S.keysOn=!kb.hidden;st('lx_keys',S.keysOn?'1':'0')}else if(cmd&&k==='ArrowRight')zoom(1.25);else if(cmd&&k==='ArrowLeft')zoom(.8);else if(cmd)hit=false;
  else if(sh&&k==='Enter')rename(S.sel);
  else if(k===' '){G.playing?g.stop():g.play()}else if(k==='Enter'){if(G.playing)g.stop();g.goBar(0)}
  else if(K==='r'&&!sh)g.toggleRec();else if(K==='c')g.setCycle(!G.cyc.on),renderArr();else if(K==='k')g.toggleClick();
  else if(k===','){g.goBar(Math.max(0,G.from-1));renderArr()}else if(k==='.'){g.goBar(G.from+1);renderArr()}
  else if(K==='x')lower('mixer');else if(K==='b')lower('smart');else if(K==='e'){S.lowerOpen=!S.lowerOpen;st('lx_lowerOpen',S.lowerOpen?'1':'0');layout()}
  else if(k==='p')lower('piano');else if(k==='P')lower('step');else if(K==='o')lower('loops');else if(K==='j')lower('jam');else if(K==='l')lower('light');
  else if(K==='y')toggle('lib');else if(K==='i')toggle('insp');
  else if(K==='m'){g.setMix(S.sel,'mute',!G.mix[S.sel].mute);renderArr();mixerSync()}else if(K==='s'){g.setMix(S.sel,'solo',!G.mix[S.sel].solo);renderArr();mixerSync()}
  else if(k==='ArrowUp'||k==='ArrowDown'){const TS=tracks(),i=TS.findIndex(t=>t.id===S.sel);selTrack(TS[clamp(i+(k==='ArrowUp'?-1:1),0,TS.length-1)].id)}
  else if(K==='q')quantizeNotes();else if((k==='Backspace'||k==='Delete')&&S.pr.sel)delNote();
  else hit=false;if(hit){e.preventDefault();emit('key',k)}});

function classicBtn(){if(S.on||$('lxBack'))return;const bar=document.querySelector('#genesisRoot .gn-bar');if(!bar)return;const b=document.createElement('button');b.id='lxBack';b.className='gn-btn gn-teach';b.textContent='🎛 Studio view';b.title='Logic-style production screen';b.onclick=()=>{st('lx_on','1');location.reload()};bar.appendChild(b)}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='built')setTimeout(()=>{build();classicBtn()},0)});if(g.G.built){build();classicBtn()}}
window.Studio={reveal,lower,toggle,select:selTrack,newDialog,dup,del,undo,libLoad,synthWin,state:()=>({on:S.on,lib:S.lib,insp:S.insp,lower:S.lower,lowerOpen:S.lowerOpen,sel:S.sel}),enable:()=>{st('lx_on','1');location.reload()}};
hook();
})();
