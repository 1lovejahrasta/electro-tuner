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
const S={msel:new Set(),catch:st('lx_catch')!=='0',on:st('lx_on')!=='0',lib:st('lx_lib')==='1',insp:st('lx_insp')===null?innerWidth>900:st('lx_insp')==='1',lower:st('lx_lower')||'smart',lowerOpen:st('lx_lowerOpen')!=='0',sel:st('lx_sel')||'keys',ppb:+st('lx_ppb')||96,keysOn:st('lx_keys')!=='0',
  pr:{sel:null,drag:null,snap:1,top:84,rows:36,ppb:160},reg:null,clip:null,fx:[],libQ:'',libCat:st('lx_libCat')||'All',libIdx:-1,peaks:{},clips:{}};
const LOWER=[['smart','Smart Controls','B'],['mixer','Mixer','X'],['piano','Piano Roll','P'],['step','Step Sequencer','⇧P'],['loops','Live Loops','O'],['jam','ESSI Live Jam','J'],['light','Zion Light','⇧L']];
let RH=+(localStorage.getItem('lx_rh')||56); // track row height (vertical zoom)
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
   <div class="lx-cl"><button class="lx-ib" data-t="lib" title="Library (Y)">⧉<b>Y</b></button><button class="lx-ib zv-btn" id="lxVault" title="Sound Vault: your sample packs (F)">🗃<b>F</b></button><button class="lx-ib" data-t="insp" title="Inspector (I)">ⓘ<b>I</b></button><button class="lx-ib" data-t="smart" title="Smart Controls (B)">◎<b>B</b></button><button class="lx-ib" data-t="mixer" title="Mixer (X)">☷<b>X</b></button><button class="lx-ib" data-t="piano" title="Editors (E / P)">✎<b>E</b></button></div>
   <div class="lx-cc" id="lxCC"></div>
   <div class="lx-cr"><button class="lx-ib" data-t="loops" title="Live Loops (O)">▦<b>O</b></button><button class="lx-ib jam" data-t="jam" title="ESSI Live Jam (J)">✦<b>J</b></button><button class="lx-ib light" data-t="light" title="Zion Light (⇧L)">☀<b>⇧L</b></button><span id="lxCR2"></span></div>
  </div>
  <div class="lx-main"><aside class="lx-lib" id="lxLib"></aside><aside class="lx-insp" id="lxInsp"></aside>
   <section class="lx-tracks"><div class="lx-ttool"><button class="lx-plus" id="lxNew" title="New Tracks (⌥⌘N)">＋</button><span class="lx-tt">Tracks</span><button class="gn-btn sm" id="lxDup" title="Duplicate track (⌘D)">Duplicate</button><button class="gn-btn sm" id="lxDel" title="Delete track (⌘⌫)">Delete</button><button class="gn-btn sm" id="lxUndo" title="Undo (⌘Z)">↶ Undo</button><span class="lx-vsep"></span><button class="gn-btn sm" id="lxSplit" title="Split at playhead (⌘T)">✂ Split</button><button class="gn-btn sm" id="lxRep" title="Repeat region (⌘R)">⟳ Repeat</button><button class="gn-btn sm" id="lxLoopB" title="Loop region (L)">∞ Loop</button><span class="lx-sp"></span><button class="gn-btn sm lx-story" id="lxStory" title="Story map: the music draws its own path while it plays">✦ Story</button><button class="gn-btn sm" id="lxZo" title="Zoom out (⌘←)">−</button><button class="gn-btn sm" id="lxZi" title="Zoom in (⌘→)">＋</button><button class="gn-btn sm" id="lxZvo" title="Shorter tracks (⌘↑)">⇕−</button><button class="gn-btn sm" id="lxZvi" title="Taller tracks (⌘↓)">⇕＋</button><button class="gn-btn sm" id="lxFit" title="Fit the song in view (Z)">Fit</button><button class="gn-btn sm lx-catch" id="lxCatch" title="Catch playhead: the map follows while playing or recording (&#96; key)">⇥ Follow</button><button class="gn-btn sm" id="lxFull" title="Full view">⛶</button></div>
    <div class="lx-tbody"><div class="lx-heads" id="lxHeads"></div><div class="lx-arr" id="lxArr"><canvas id="lxArrC"></canvas></div></div></section></div>
  <div class="lx-lower" id="lxLower"><div class="lx-ltabs" id="lxTabs"></div><div class="lx-lbody">
   <div class="lx-pane" data-p="smart"></div><div class="lx-pane" data-p="mixer"><div class="lx-mixer" id="lxMixer"></div></div>
   <div class="lx-pane" data-p="piano"><div class="lx-prtool" id="lxPrTool"></div><div class="lx-prwrap"><canvas id="lxPR"></canvas></div></div>
   <div class="lx-pane" data-p="step"></div><div class="lx-pane" data-p="loops"></div><div class="lx-pane" data-p="jam" id="lxJam"></div><div class="lx-pane" data-p="light" id="lxLight"></div></div></div>
  <div class="lx-more"><details id="lxMoreD"><summary>Logic Link · Resonance Lab</summary><div id="lxMore"></div></details></div>`;
  head.after(W);W.before(proj);
  const cc=W.querySelector('#lxCC');[...bar.children].forEach(ch=>cc.appendChild(ch));bar.remove();
  const cr=W.querySelector('#lxCR2');['gnTeach','gnHelp'].forEach(id=>{const b=$(id);if(b)cr.appendChild(b)});
  {const lv=document.createElement('div');lv.id='lxLive';lv.className='lx-live';cr.prepend(lv)}const cv=document.createElement('button');cv.className='lx-ib';cv.title='Classic Genesis view';cv.textContent='⇄';cv.onclick=()=>{if(confirm('Switch to the classic Genesis view? (Come back with the 🎛 Studio view button.)')){st('lx_on','0');location.reload()}};cr.appendChild(cv);
  W.after(mean);root.classList.add('lx-compact');const ttl=document.createElement('div');ttl.className='lx-title';ttl.innerHTML='<span>☥</span><b>ZION STUDIO</b>';W.querySelector('.lx-cl').prepend(ttl);
  W.querySelector('#lxInsp').innerHTML=`<div id="lxRegion"></div><div id="lxStrip"></div><details class="lx-sec"><summary>MIDI In / Out</summary><div id="lxMidi"></div></details>`;W.querySelector('#lxMidi').appendChild(midi);if(learn)W.querySelector('#lxMidi').appendChild(learn);
  const pane=p=>W.querySelector(`.lx-pane[data-p="${p}"]`);
  if(syn)pane('smart').appendChild(syn);if(xy)pane('smart').appendChild(xy);if(seq)pane('step').appendChild(seq);if(perf)pane('loops').appendChild(perf);
  const more=W.querySelector('#lxMore');if(link)more.appendChild(link);const lab=$('rlLab');if(lab)more.appendChild(lab);
  if(grid&&!grid.children.length)grid.remove();
  const ctrl=$('gnCtrl'),keys=$('gnKeys');if(ctrl){const kb=document.createElement('div');kb.className='lx-kb';kb.id='lxKb';ctrl.before(kb);kb.appendChild(ctrl);if(keys)kb.appendChild(keys);kb.hidden=!S.keysOn}
  W.querySelector('#lxTabs').innerHTML=LOWER.map(([k,n,key])=>`<button class="lx-tab" data-p="${k}">${n} <b>${key}</b></button>`).join('')+`<button class="lx-tab lx-close" id="lxLClose" title="Hide (E)">▾</button>`;
  W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.onclick=()=>lower(b.dataset.p,true));$('lxLClose').onclick=()=>{S.lowerOpen=false;st('lx_lowerOpen','0');layout()};
  {const vb=W.querySelector('#lxVault');if(vb)vb.onclick=()=>window.Vault&&Vault.open()}W.querySelectorAll('.lx-ib[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='lib')toggle('lib');else if(t==='insp')toggle('insp');else lower(t)});
  $('lxZi').onclick=()=>zoom(1.25);$('lxZo').onclick=()=>zoom(.8);$('lxZvi').onclick=()=>zoomV(1.2);$('lxZvo').onclick=()=>zoomV(.83);$('lxFit').onclick=zoomFit;$('lxCatch').onclick=()=>{S.catch=!S.catch;st('lx_catch',S.catch?'1':'0');syncCatch()};$('lxFull').onclick=fullView;syncCatch();setInterval(catchTick,80);setTimeout(panelDrag,50);setTimeout(()=>{helpInit(W);toolSync();const st0=T(S.sel);if(st0)GN().setLive(st0.id)},60);GN().on_(e=>{if(e==='rec'||e==='live'||e==='tracks'||e==='patch')liveStatus()});$('lxNew').onclick=newDialog;$('lxDup').onclick=()=>dup(false);$('lxDel').onclick=del;$('lxUndo').onclick=undo;$('lxSplit').onclick=split;$('lxStory').onclick=()=>{S.story=!S.story;st('lx_story',S.story?'1':'0');$('lxStory').classList.toggle('on',S.story)};$('lxStory').classList.toggle('on',S.story);$('lxRep').onclick=repeatR;$('lxLoopB').onclick=loopR;
  if(!T(S.sel))S.sel=tracks()[0].id;
  arrInit();prInit();layout();renderAll();
  GN().on_((e,d)=>{if(e==='mix')mixerSync();if(['note','noteoff','dirty','stop','cycle','goto'].includes(e)){renderArr();if(e!=='note'&&e!=='noteoff')inspector();if(S.lowerOpen&&S.lower==='piano')prDraw()}
    if(['project','bank','stack','wave','tracks','patch','kit'].includes(e)){if(!T(S.sel))S.sel=tracks()[0].id;renderAll()}if(e==='play')loop();if(e==='regions'||e==='fx'){renderAll()}if(e==='pbnote'||e==='pbhit')spark(d,e);if(e==='pad'&&d)spark({tid:GN().G.armDrum,i:d.i,v:d.v},'pbhit');if(e==='note'&&d)spark({tid:GN().G.armInst,m:d.m,v:d.v,live:1},'pbnote')});
  loop();emit('studio')}
function emit(n,d){try{GN().emit(n,d)}catch(e){}}
function toggle(w){S[w]=!S[w];st('lx_'+w,S[w]?'1':'0');layout();if(w==='lib'&&S.lib)setTimeout(()=>{const q=$('lxQ');if(q)q.focus()},30)}
function lower(p,force){if(p==='step')setTimeout(patHint,20);if(S.lower===p&&S.lowerOpen&&!force){S.lowerOpen=false}else{S.lower=p;S.lowerOpen=true}st('lx_lower',S.lower);st('lx_lowerOpen',S.lowerOpen?'1':'0');layout();if(p==='piano')setTimeout(prDraw,30);if(p==='mixer')mixerSync();emit('lower',p)}
function layout(){const W=document.querySelector('.lx-win');if(!W)return;W.classList.toggle('show-lib',S.lib);W.classList.toggle('show-insp',S.insp);
  W.querySelectorAll('.lx-ib[data-t]').forEach(b=>{const t=b.dataset.t;b.classList.toggle('on',t==='lib'?S.lib:t==='insp'?S.insp:(S.lowerOpen&&S.lower===t))});
  $('lxLower').hidden=!S.lowerOpen;W.querySelectorAll('.lx-pane').forEach(p=>p.hidden=p.dataset.p!==S.lower);W.querySelectorAll('.lx-tab[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===S.lower));
  if(S.lib)libBuild();setTimeout(()=>{arrSize();prDraw()},20)}
function reveal(el){if(!el||!document.querySelector('.lx-win'))return;const p=el.closest('.lx-pane');if(p&&(p.hidden||!S.lowerOpen))lower(p.dataset.p,true);if(el.closest('.lx-insp')&&!S.insp)toggle('insp');if(el.closest('.lx-lib')&&!S.lib)toggle('lib');
  const d=el.closest('details');if(d)d.open=true;const kb=el.closest('.lx-kb');if(kb&&kb.hidden){kb.hidden=false;S.keysOn=true;st('lx_keys','1')}}

/* ---------- track operations (Logic key commands) ---------- */
function selTrack(id,keepMulti){if(!T(id))return;S.sel=id;if(!keepMulti||!S.msel.has(id))S.msel=new Set([id]);{const tt=T(id);GN().G.recTo=(tt.type==='inst'||tt.type==='drums')?id:null;GN().setLive(id);setTimeout(liveStatus,0)}st('lx_sel',id);const t=T(id);if(t.type==='inst'||t.type==='drums')GN().armTrack(id);renderArr();inspector();if(S.lib)libBuild();if(S.lowerOpen&&S.lower==='piano')prDraw();emit('track',id)}
function dup(withNotes){if(S.msel.size>1){const ids=tracks().filter(t=>S.msel.has(t.id)&&['inst','drums'].includes(t.type)).map(t=>t.id);const made=[];ids.forEach(id=>{const c=GN().dupTrack(id);if(c){if(!withNotes){if(c.type==='inst')c.notes.length=0;if(c.type==='drums')c.pat.forEach(r=>r.fill(0));c.regions=null}made.push(c.id)}});if(made.length){S.msel=new Set(made);S.sel=made[0];GN().saveTracks();GN().emit('tracks');renderAll();toast(`Duplicated ${made.length} tracks${withNotes?' with their content':''}`)}return}const t=selT();if(!t)return;if(!['inst','drums'].includes(t.type)){toast(`${t.name} can't be duplicated. Only instrument and drum tracks can.`);return}const c=GN().dupTrack(t.id);if(c){if(!withNotes&&c.type==='inst')c.notes.length=0;if(!withNotes&&c.type==='drums'){c.pat.forEach(r=>r.fill(0));c.regions=null}if(!withNotes)GN().saveTracks();GN().armTrack(c.id);S.sel=c.id;GN().emit('tracks');renderAll();toast(`Duplicated: ${c.name}${withNotes?' (with notes)':''}`)}}
function del(){if(S.msel.size>1){const ids=[...S.msel];const names=ids.map(i=>(T(i)||{}).name).filter(Boolean);ids.forEach(i=>{if(T(i))GN().delTrack(i)});S.msel=new Set();const n=tracks()[0];if(n)selTrack(n.id);renderAll();toast(`Deleted ${names.length} tracks · ⌘Z to undo`);return}const t=selT();if(!t)return;const i=tracks().indexOf(t);GN().delTrack(t.id);const n=tracks()[Math.max(0,i-1)];if(n)selTrack(n.id);renderAll();toast(`Deleted ${t.name} · ⌘Z to undo`)}
function undo(){if(GN().undoTracks()){if(!T(S.sel))S.sel=tracks()[0].id;selTrack(S.sel);renderAll();toast('Undo')}else toast('Nothing to undo')}
function rename(id){const h=document.querySelector(`.lx-hd[data-k="${id}"] .lx-tn b`);if(!h)return;const t=T(id);h.contentEditable='true';h.focus();document.getSelection().selectAllChildren(h);
  const done=ok=>{h.contentEditable='false';if(ok&&h.textContent.trim()&&h.textContent.trim()!==t.name)GN().renameTrack(id,h.textContent.trim());renderAll()};h.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();done(true)}if(e.key==='Escape'){done(false)}};h.onblur=()=>done(true)}
function toast(t){let el=$('lxToast');if(!el){el=document.createElement('div');el.id='lxToast';document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1800)}
function menu(x,y,items){closeMenu();const m=document.createElement('div');m.id='lxMenu';m.className='lx-menu';m.innerHTML=items.map((it,i)=>it==='-'?'<hr>':it.colors?`<div class="lx-mcol">${COLORS.map(c=>`<i data-c="${c}" style="background:${c}"></i>`).join('')}</div>`:`<button data-i="${i}" ${it.dis?'disabled':''}><span>${it.l}</span><kbd>${it.k||''}</kbd></button>`).join('');document.body.appendChild(m);
  const r=m.getBoundingClientRect();m.style.left=clamp(x,4,innerWidth-r.width-4)+'px';m.style.top=clamp(y,4,innerHeight-r.height-4)+'px';
  m.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{closeMenu();items[+b.dataset.i].f()});m.querySelectorAll('[data-c]').forEach(c=>c.onclick=()=>{closeMenu();const it=items.find(i=>i.colors);it.colors(c.dataset.c)});
  setTimeout(()=>addEventListener('pointerdown',closeMenu,{once:true,capture:false}),0);m.addEventListener('pointerdown',e=>e.stopPropagation())}
function closeMenu(){const m=$('lxMenu');if(m)m.remove()}
function trackMenu(e,id){e.preventDefault();const multi=S.msel.size>1&&S.msel.has(id);if(multi){S.sel=id}else selTrack(id);const t=T(id),canDup=['inst','drums'].includes(t.type);if(multi){const n=S.msel.size;menu(e.clientX,e.clientY,[{l:`Duplicate ${n} Tracks`,k:'⌘D',f:()=>dup(false)},{l:`Duplicate ${n} Tracks with Content`,k:'⌥⇧⌘D',f:()=>dup(true)},{l:`Delete ${n} Tracks`,k:'⌘⌫',f:del},'-',{l:'Select only this track',f:()=>{selTrack(id);renderAll()}}]);return}
  menu(e.clientX,e.clientY,[{l:'New Tracks…',k:'⌥⌘N',f:newDialog},{l:'Duplicate Track',k:'⌘D',f:()=>dup(false),dis:!canDup},{l:'Duplicate Track with Notes',k:'⌥⇧⌘D',f:()=>dup(true),dis:!canDup},{l:'Rename Track',k:'⇧↩',f:()=>rename(id)},{l:'Delete Track',k:'⌘⌫',f:del},'-',
   {l:t.type==='inst'?'Change Instrument… (Library)':t.type==='drums'?'Change Drum Kit… (Library)':'Show Library',k:'Y',f:()=>{if(!S.lib)toggle('lib');else libBuild()}},{l:'☥ Open Instrument Workbench',k:'double-click',f:()=>workbench(id)},...(t.type==='inst'?[{l:'☥ Open Zion 808',f:()=>zionInst(id,'Zion 808')},{l:'☥ Open Zion Keys',f:()=>zionInst(id,'Zion Keys')}]:[]),{l:'Open Mixer',k:'X',f:()=>lower('mixer',true)},'-',{colors:c=>{GN().colorTrack(id,c);renderAll()}}])}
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
function arrInit(){AC=$('lxArrC');AX=AC.getContext('2d');{const A=$('lxArr');if(A&&!A._wz){A._wz=1;A.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();if(e.altKey||e.shiftKey)zoomV(e.deltaY<0?1.1:.9);else zoom(e.deltaY<0?1.12:.89)}},{passive:false})}}FXC=document.createElement('canvas');FXC.className='lx-fxc';AC.after(FXC);FX=FXC.getContext('2d');let drag=null;
  const at=e=>{const r=AC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,step=x/S.ppb*16,t=tracks()[Math.floor((y-26)/RH)];return {x,y,step,t,bar:Math.floor(x/S.ppb)}};
  const regAt=(t,step)=>{if(!t||!['inst','drums'].includes(t.type))return null;const R=GN().regs(t);for(const r of R){const end=r.loop?nextStart(R,r):r.s+r.len;if(step>=r.s&&step<Math.min(end,1e6))return r}return null};
  AC.addEventListener('pointerdown',e=>{const h=at(e);if(h.y<26){if(h.y>=12){GN().goBar(h.bar);drag={k:'seek'};AC.setPointerCapture(e.pointerId);renderArr();return}drag={k:'ruler',b0:h.bar,moved:false};AC.setPointerCapture(e.pointerId);return}if(!h.t)return;selTrack(h.t.id);
    const r=regAt(h.t,h.step);if(r){S.reg={tid:h.t.id,id:r.id};if(h.t.type==='drums'){GN().editRegion(h.t.id,r.id);patHint()}const edge=(r.s+r.len-h.step)/16*S.ppb<9&&!r.loop;drag={k:edge?'len':'move',t:h.t,r,s0:h.step,rs:r.s,rl:r.len,copy:e.altKey,moved:false};AC.setPointerCapture(e.pointerId)}else S.reg=null;inspector();renderArr()});
  AC.addEventListener('pointermove',e=>{if(!drag)return;const h=at(e);if(drag.k==='seek'){if(h.bar!==GN().G.from){GN().goBar(Math.max(0,h.bar));renderArr()}return}if(drag.k==='ruler'){if(h.bar!==drag.b0){drag.moved=true;GN().setCycle(true,Math.min(drag.b0,h.bar),Math.max(drag.b0,h.bar)+1);renderArr()}return}
    const snap=e.shiftKey?1:4,d=Math.round((h.step-drag.s0)/snap)*snap;if(d)drag.moved=true;drag.ghost=drag.k==='move'?Math.max(0,drag.rs+d):Math.max(snap,drag.rl+d);renderArr()});
  AC.addEventListener('pointerup',e=>{if(!drag)return;const D=drag;drag=null;if(D.k==='seek')return;if(D.k==='ruler'){if(!D.moved){const G=GN().G;if(G.cyc.e>G.cyc.s)GN().setCycle(!G.cyc.on,G.cyc.s,G.cyc.e);else GN().setCycle(true,D.b0,D.b0+1);renderArr();toast(GN().G.cyc.on?'Cycle on':'Cycle off')}return}
    if(D.moved&&D.ghost!=null){if(D.k==='move'){const r=GN().moveRegion(D.t.id,D.r.id,D.ghost,D.copy);if(r)S.reg={tid:D.t.id,id:r.id};toast(D.copy?'Copied region':'Moved region')}else{GN().resizeRegion(D.t.id,D.r.id,D.ghost)}}renderAll()});
  AC.addEventListener('dblclick',e=>{const h=at(e);if(h.t){const r=regAt(h.t,h.step);if(r){S.reg={tid:h.t.id,id:r.id};if(h.t.type==='drums'){GN().editRegion(h.t.id,r.id);patHint()}openEditor(h.t)}else if(h.t.type==='inst'){/* Logic: double-click empty space = new empty region */const st=Math.floor(h.step/16)*16;const tt=h.t;tt.regions=GN().regs(tt);tt.regions.push({id:'r'+Date.now().toString(36),s:st,len:16,name:tt.name,loop:false,q:0,qs:50,tr:0,vel:0,gate:100,dly:0,mute:false});GN().saveTracks();GN().dirtyEv(tt.id);renderAll()}}});
  AC.addEventListener('contextmenu',e=>{const h=at(e);if(!h.t)return;const r=regAt(h.t,h.step);if(r){e.preventDefault();S.reg={tid:h.t.id,id:r.id};regionMenu(e)}else trackMenu(e,h.t.id)});
  addEventListener('resize',arrSize);drag=null;AC._drag=()=>drag}
let FXC,FX;const P_=[],LINKS=[];S.story=st('lx_story')!=='0';
function laneY(tid){const i=tracks().findIndex(t=>t.id===tid);return i<0?null:26+i*RH}
function spark(d,kind){if(!S.story||!FX||!d)return;const t=T(d.tid);if(!t)return;const y0=laneY(d.tid);if(y0==null)return;const G=GN().G;const x=(G.playing?(G.bar*16+Math.max(0,G.step))/16:G.from)*S.ppb;const col=t.col||'#FFC928',v=d.v==null?.7:d.v,now=performance.now();
  let y=y0+RH/2;if(kind==='pbnote'&&d.m!=null)y=y0+RH-8-clamp((d.m-36)/60,0,1)*(RH-20);
  if(t.type==='drums')P_.push({k:'ring',x,y:y0+RH/2,r:4,R:10+v*26,c:col,t:now,life:650});
  else{const n=2+Math.round(v*6);for(let i=0;i<n;i++)P_.push({k:'spark',x,y,vx:(Math.random()-.3)*1.2,vy:-(.6+Math.random()*1.6)*(.6+v),c:col,t:now,life:700+Math.random()*500,s:1+v*2.2});P_.push({k:'glyph',x,y,c:col,t:now,life:900,g:t.type==='essi'?'✦':t.type==='inst'?'·':'◆'})}
  LINKS.push({x,y,c:col,t:now});if(LINKS.length>48)LINKS.shift();if(P_.length>600)P_.splice(0,P_.length-600)}
function fxDraw(){if(!FX||!FXC.width)return;const W=FXC.width/(devicePixelRatio||1),H=FXC.height/(devicePixelRatio||1),now=performance.now(),G=GN().G;FX.clearRect(0,0,W,H);if(!S.story)return;FX.globalCompositeOperation='lighter';
  // constellation: the path of the music across the map
  for(let i=1;i<LINKS.length;i++){const a=LINKS[i-1],b=LINKS[i],age=(now-b.t)/4000;if(age>1||b.x<a.x-4)continue;FX.strokeStyle=hexA(b.c,.22*(1-age));FX.lineWidth=1;FX.beginPath();FX.moveTo(a.x,a.y);FX.lineTo(b.x,b.y);FX.stroke()}
  for(let i=P_.length-1;i>=0;i--){const p=P_[i],u=(now-p.t)/p.life;if(u>=1){P_.splice(i,1);continue}const a=1-u;
    if(p.k==='ring'){const r=p.r+(p.R-p.r)*u;FX.strokeStyle=hexA(p.c,.55*a);FX.lineWidth=1.6;FX.beginPath();FX.arc(p.x,p.y,r,0,7);FX.stroke()}
    else if(p.k==='spark'){p.x+=p.vx;p.y+=p.vy;p.vy*=.97;FX.fillStyle=hexA(p.c,.8*a);FX.beginPath();FX.arc(p.x,p.y,p.s*a+.3,0,7);FX.fill()}
    else{FX.fillStyle=hexA(p.c,.6*a);FX.font='12px serif';FX.fillText(p.g,p.x-3,p.y-u*14)}}
  // energy ribbons: each lane breathes with its own level
  if(G.playing&&G.ctx){tracks().forEach((t,i)=>{let lv=0;try{const b=GN().trk(t.id);lv=Math.max(peak(b.aL),peak(b.aR))}catch(e){}if(lv<.01)return;const y=26+i*RH+RH-3,ph=now/300;FX.strokeStyle=hexA(t.col||'#FFC928',.35);FX.lineWidth=1.2;FX.beginPath();for(let x=0;x<=W;x+=8){const yy=y-Math.abs(Math.sin(x/40+ph))*lv*10;x?FX.lineTo(x,yy):FX.moveTo(x,yy)}FX.stroke()});
    const x=(G.bar*16+Math.max(0,G.step))/16*S.ppb,gr=FX.createLinearGradient(x-60,0,x,0);gr.addColorStop(0,'rgba(255,201,40,0)');gr.addColorStop(1,'rgba(255,201,40,.10)');FX.fillStyle=gr;FX.fillRect(x-60,26,60,H-26)}
  FX.globalCompositeOperation='source-over'}function nextStart(R,r){const S2=R.slice().sort((a,b)=>a.s-b.s);const i=S2.indexOf(r);return S2[i+1]?S2[i+1].s:Math.max(r.s+r.len,nBars()*16)}
function regionMenu(e){const R=selReg();menu(e.clientX,e.clientY,[{l:'Split at Playhead',k:'⌘T',f:split},{l:'Repeat',k:'⌘R',f:repeatR},{l:R&&R.loop?'Loop off':'Loop',k:'L',f:loopR},'-',{l:'Copy',k:'⌘C',f:copyR},{l:'Cut',k:'⌘X',f:()=>{copyR();delR()}},{l:'Paste at Playhead',k:'⌘V',f:pasteR,dis:!S.clip},{l:'Delete Region',k:'⌫',f:delR},'-',{l:R&&R.mute?'Unmute Region':'Mute Region',k:'⌃M',f:()=>{const r=selReg();if(r){GN().setRegion(S.reg.tid,r.id,'mute',!r.mute);renderAll()}}},{l:'Region Inspector',k:'I',f:()=>{if(!S.insp)toggle('insp');inspector()}}])}
function selReg(){if(!S.reg)return null;const t=T(S.reg.tid);return t?GN().regs(t).find(r=>r.id===S.reg.id):null}
function patHint(){const p=document.querySelector('.lx-pane[data-p="step"]');if(!p)return;let h=$('lxPatHd');if(!h){h=document.createElement('div');h.id='lxPatHd';h.className='lx-pathd';p.prepend(h)}const G=GN().G,er=G.editReg,t=er&&T(er.tid),r=t&&GN().regs(t).find(x=>x.id===er.id);
  h.innerHTML=r?`<b>✎ Editing pattern</b> <span>${esc(t.name)} · bar ${Math.floor(r.s/16)+1}${r.len>16?'–'+Math.ceil((r.s+r.len)/16):''}</span><button class="gn-btn sm" id="lxPatRep">⟳ Add next bar (⌘R)</button><small>Each bar on the map keeps its own beat. The ring and the grid edit the glowing bar.</small>`:`<b>Pattern</b> <span>Click a drum region on the map to edit just that bar.</span>`;
  const rp=$('lxPatRep');if(rp)rp.onclick=()=>{const n=GN().repeatRegion(er.tid,er.id,1);if(n){S.reg={tid:er.tid,id:n.id};GN().editRegion(er.tid,n.id)}renderAll();patHint();toast('New bar added. Change it on the ring')}}
function phStep(){const G=GN().G;return G.playing?G.bar*16+Math.max(0,G.step):G.from*16}
function split(){const t=selT();if(!t||!['inst','drums'].includes(t.type)){toast('Select an instrument or drum track');return}const st=phStep();const b=GN().splitRegion(t.id,st);if(b){S.reg={tid:t.id,id:b.id};toast('Split at bar '+(Math.floor(st/16)+1))}else toast('Move the playhead inside a region to split it');renderAll()}
function repeatR(){const r=selReg();if(!r){toast('Select a region first');return}const n=GN().repeatRegion(S.reg.tid,r.id,1);if(n){S.reg={tid:S.reg.tid,id:n.id};if((T(S.reg.tid)||{}).type==='drums'){GN().editRegion(S.reg.tid,n.id);patHint()}}renderAll();toast('Repeated')}
function loopR(){const r=selReg();if(!r){toast('Select a region first');return}GN().setRegion(S.reg.tid,r.id,'loop',!r.loop);renderAll();toast(r.loop?'Loop off':'Loop on')}
function copyR(){const r=selReg();if(!r){toast('Select a region first');return}S.clip=GN().copyRegion(S.reg.tid,r.id);toast('Copied')}
function pasteR(){const t=selT();if(!S.clip||!t){toast('Nothing to paste');return}const r=GN().pasteRegion(t.id,S.clip,Math.floor(phStep()/4)*4);if(r){S.reg={tid:t.id,id:r.id};toast('Pasted at playhead')}else toast('Paste onto a '+(S.clip.type==='inst'?'instrument':'drum')+' track');renderAll()}
function delR(){const r=selReg();if(!r)return false;GN().deleteRegion(S.reg.tid,r.id);S.reg=null;renderAll();toast('Region deleted · ⌘Z to undo');return true}
function openEditor(t){if(t.type==='inst')lower('piano',true);else if(t.type==='drums')lower('step',true);else if(t.type==='essi')lower('jam',true);else if(t.type==='lab'){$('lxMoreD').open=true;$('rlLab')&&$('rlLab').scrollIntoView({behavior:'smooth'})}else lower('mixer',true)}
function nBars(){const G=GN().G;return Math.max(16,GN().arrBars()+4,G.cyc.on?G.cyc.e+2:0)}
function arrSize(){if(!AC)return;const w=nBars()*S.ppb,h=26+tracks().length*RH+RH;const dpr=devicePixelRatio||1;AC.width=w*dpr;AC.height=h*dpr;AC.style.width=w+'px';AC.style.height=h+'px';AX.setTransform(dpr,0,0,dpr,0,0);if(FXC){FXC.width=w*dpr;FXC.height=h*dpr;FXC.style.width=w+'px';FXC.style.height=h+'px';FX.setTransform(dpr,0,0,dpr,0,0)}renderArr()}
function zoom(f){const A=$('lxArr'),G=GN().G,ph=(G.playing?(G.bar*16+Math.max(0,G.step))/16:G.from);const old=S.ppb;S.ppb=clamp(Math.round(S.ppb*f),28,420);st('lx_ppb',S.ppb);arrSize();if(A){const keep=ph*old-A.scrollLeft;A.scrollLeft=Math.max(0,ph*S.ppb-keep)}zoomFlash('↔ '+Math.round(S.ppb/120*100)+'%')}
function zoomV(f){RH=clamp(Math.round(RH*f),36,140);st('lx_rh',RH);const w=document.querySelector('.lx-win');if(w)w.style.setProperty('--rh',RH+'px');arrSize();renderAll();zoomFlash('↕ '+RH+' px')}
function zoomFit(){const A=$('lxArr');if(!A)return;const bars=Math.max(4,GN().arrBars());S.ppb=clamp(Math.floor((A.clientWidth-8)/bars),28,420);st('lx_ppb',S.ppb);A.scrollLeft=0;arrSize();renderAll();zoomFlash('Fit '+bars+' bars')}
function zoomFlash(t){let z=$('lxZf');const A=$('lxArr');if(!A)return;if(!z){z=document.createElement('div');z.id='lxZf';z.className='lx-zf';A.parentElement.appendChild(z)}z.textContent=t;z.classList.add('on');clearTimeout(z._t);z._t=setTimeout(()=>z.classList.remove('on'),700)}
function syncCatch(){const b=$('lxCatch');if(b)b.classList.toggle('on',!!S.catch)}
function catchTick(){const A=$('lxArr'),G=GN()&&GN().G;if(!A||!G||!G.playing||!S.catch||!A.offsetParent)return;const x=(G.bar*16+Math.max(0,G.step))/16*S.ppb,w=A.clientWidth;if(x>A.scrollLeft+w*.82||x<A.scrollLeft)A.scrollLeft=Math.max(0,x-w*.12)}
function panelDrag(){const W=document.querySelector('.lx-win');if(!W)return;['lib','insp'].forEach(k=>{const el=$(k==='lib'?'lxLib':'lxInsp');if(!el||el.querySelector('.lx-grip'))return;const g=document.createElement('div');g.className='lx-grip';g.title='Drag to resize';el.appendChild(g);let x0=0,w0=0;
   g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);x0=e.clientX;w0=el.getBoundingClientRect().width;g._d=1;W.classList.add('lx-resizing')};g.onpointermove=e=>{if(!g._d)return;const w=clamp(w0+e.clientX-x0,k==='lib'?200:180,k==='lib'?520:420);W.style.setProperty(k==='lib'?'--libW':'--inspW',w+'px');st('lx_'+k+'W',w)};g.onpointerup=()=>{g._d=0;W.classList.remove('lx-resizing');arrSize();renderAll()};g.ondblclick=()=>{W.style.removeProperty(k==='lib'?'--libW':'--inspW');localStorage.removeItem('lx_'+k+'W');arrSize()}});
  const L=$('lxLower');if(L&&!L.querySelector('.lx-hgrip')){const g=document.createElement('div');g.className='lx-hgrip';g.title='Drag to resize';L.prepend(g);let y0=0,h0=0;const B=L.querySelector('.lx-lbody');
   g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);y0=e.clientY;h0=B.getBoundingClientRect().height;g._d=1};g.onpointermove=e=>{if(!g._d)return;const h=clamp(h0-(e.clientY-y0),120,innerHeight*.8);W.style.setProperty('--lowH',h+'px');st('lx_lowH',h)};g.onpointerup=()=>{g._d=0;if(S.lower==='piano')prDraw()}}
  [['--libW','lx_libW'],['--inspW','lx_inspW'],['--lowH','lx_lowH']].forEach(([v,k])=>{const x=st(k);if(x)W.style.setProperty(v,x+'px')});W.style.setProperty('--rh',RH+'px')}
function fullView(){const W=document.querySelector('.lx-win'),root=$('genesisRoot');if(!W)return;const on=!document.body.classList.contains('lx-fullview');document.body.classList.toggle('lx-fullview',on);try{if(on&&root.requestFullscreen&&!document.fullscreenElement)root.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen()}catch(e){}setTimeout(()=>{arrSize();renderAll()},250);const b=$('lxFull');if(b)b.classList.toggle('on',on)}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function renderArr(){if(!AX)return;const g=GN(),G=g.G,TS=tracks(),nb=nBars(),W=nb*S.ppb,H=26+TS.length*RH+RH;if(AC.height/(devicePixelRatio||1)<H-1){arrSize();return}AX.clearRect(0,0,W,H);
  AX.fillStyle='#0a0f0c';AX.fillRect(0,0,W,26);if(G.cyc.on){AX.fillStyle='rgba(255,201,40,.9)';AX.fillRect(G.cyc.s*S.ppb,3,(G.cyc.e-G.cyc.s)*S.ppb,9)}
  AX.font='600 10px ui-monospace,SFMono-Regular,Menlo,monospace';for(let b=0;b<nb;b++){const x=b*S.ppb;AX.fillStyle='#8a978d';AX.fillText(b+1,x+4,23);AX.fillStyle='#22352a';AX.fillRect(x,14,1,H);for(let q=1;q<4;q++){AX.fillStyle='#121d17';AX.fillRect(x+q*S.ppb/4,26,1,H)}}
  AX.fillStyle='#1d2b23';AX.fillRect(0,25,W,1);
  TS.forEach((t,i)=>{const y=26+i*RH,col=t.col||'#FFC928';AX.fillStyle=t.id===S.sel?'#101a14':i%2?'#070b09':'#090e0b';AX.fillRect(0,y,W,RH);AX.fillStyle='#121c16';AX.fillRect(0,y+RH-1,W,1);
    const reg=(x0,x1,label,sel,mut)=>{const w=Math.max(6,x1-x0-2);AX.fillStyle=hexA(col,mut?.06:sel?.3:.18);rr(x0+1,y+4,w,RH-8,3);AX.fill();AX.strokeStyle=sel?'#FFFFFF':hexA(col,.75);AX.lineWidth=sel?1.6:1;AX.stroke();AX.fillStyle=hexA(col,mut?.35:.9);AX.fillRect(x0+1,y+4,w,13);AX.fillStyle='#050907';AX.font='700 10px system-ui,-apple-system,sans-serif';AX.save();AX.beginPath();AX.rect(x0+1,y+4,w,13);AX.clip();AX.fillText(label,x0+5,y+14);AX.restore()};
    if(t.type==='drums'||t.type==='inst'){const R=g.regs(t).slice().sort((p,q)=>p.s-q.s),EV=t.type==='inst'?g.events(t):null;const ms=t.type==='inst'&&t.notes.length?t.notes.map(n=>n.m):[60],lo=Math.min(...ms)-1,hi=Math.max(...ms)+1;
      R.forEach((r,ri)=>{const isSel=S.reg&&S.reg.id===r.id&&S.reg.tid===t.id,dr=AC._drag&&AC._drag(),gh=dr&&dr.r===r&&dr.ghost!=null?dr:null;let s0=r.s,len=r.len;if(gh){if(gh.k==='move')s0=gh.ghost;else len=gh.ghost}
        const end=r.loop?Math.min(R[ri+1]?R[ri+1].s:nb*16,nb*16):s0+len;const x0=s0/16*S.ppb,x1=(s0+len)/16*S.ppb;reg(x0,x1,(r.mute?'◌ ':'')+(r.name||t.name)+(r.q?' · Q':'')+(r.tr?` · ${r.tr>0?'+':''}${r.tr}`:''),isSel,r.mute);
        if(r.loop){for(let k=s0+len;k<end;k+=len){const lx=k/16*S.ppb,lw=Math.min(len,end-k)/16*S.ppb;AX.fillStyle=hexA(col,.08);rr(lx+1,y+4,Math.max(4,lw-2),RH-8,3);AX.fill();AX.strokeStyle=hexA(col,.35);AX.setLineDash([3,3]);AX.stroke();AX.setLineDash([])}}
        if(t.type==='drums'){const RP=r.pat||t.pat,ed=G.editReg&&G.editReg.tid===t.id&&G.editReg.id===r.id;if(ed){AX.save();AX.shadowColor=col;AX.shadowBlur=14;AX.strokeStyle='#FFFFFF';AX.lineWidth=2;rr(x0+1,y+4,Math.max(6,x1-x0-2),RH-8,3);AX.stroke();AX.restore();AX.fillStyle='#FFFFFF';AX.font='700 9px system-ui';AX.fillText('✎ EDITING',Math.max(x0+5,x1-58),y+RH-6)}for(let k=s0;k<end;k+=16){for(let p=0;p<16;p++)for(let st=0;st<16;st++)if(RP[p][st]&&k+st<end){AX.fillStyle=hexA(col,(k<s0+len?.55:.25)+RP[p][st]*.4);AX.fillRect((k+st)/16*S.ppb+1,y+20+(p%10)*3,Math.max(1.5,S.ppb/16-2),2)}}}
        else{t.notes.forEach(n=>{if(n.s<r.s||n.s>=r.s+r.len)return;const nx=(n.s-r.s+s0)/16*S.ppb;if(nx>x1)return;AX.fillStyle=velCol(n.v);AX.fillRect(nx+1,y+RH-7-(n.m-lo)/(hi-lo)*(RH-27),Math.max(2,Math.min(n.len,r.s+r.len-n.s)/16*S.ppb-1),2.5)});
          if(r.loop)EV.forEach(n=>{if(n.s>=s0+len&&n.s<end){AX.fillStyle=hexA(col,.45);AX.fillRect(n.s/16*S.ppb+1,y+RH-7-(n.m-lo)/(hi-lo)*(RH-27),Math.max(2,n.len/16*S.ppb-1),2)}})}
        if(isSel&&!r.loop){AX.fillStyle='#FFC928';AX.fillRect(x1-4,y+18,3,RH-26)}})}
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
function heads(){const el=$('lxHeads');if(!el)return;const G=GN().G;const TS=tracks();const sig=JSON.stringify(TS.map(t=>[t.id,t.name,t.col,t.kit,t.patch,t.P&&t.P.stack]))+S.sel+JSON.stringify(TS.map(t=>G.mix[t.id]&&[G.mix[t.id].mute,G.mix[t.id].solo]))+G.armInst+'|'+[...S.msel].join(',');if(el._sig===sig)return;el._sig=sig;
  {const st_=T(S.sel);G.recTo=st_&&['inst','drums'].includes(st_.type)?S.sel:null}el.innerHTML=`<div class="lx-hr"></div>`+TS.map((t,i)=>{const m=G.mix[t.id]||{};const arm=((t.type==='inst'&&G.armInst===t.id)||(t.type==='drums'&&G.armDrum===t.id))&&(S.sel===t.id||!['inst','drums'].includes((T(S.sel)||{}).type));return `<div class="lx-hd ${S.sel===t.id?'sel':''}" data-k="${t.id}" draggable="true" style="--c:${t.col}"><span class="lx-num">${i+1}</span><span class="lx-tic">${ICON[t.type]}</span><span class="lx-tn"><b>${esc(t.name)}</b><small>${esc(sub(t))}</small></span>
   <button class="lx-ms lm ${m.mute?'on':''}" data-a="mute" title="Mute (M)">M</button><button class="lx-ms ls ${m.solo?'on':''}" data-a="solo" title="Solo (S)">S</button>${['inst','drums'].includes(t.type)?`<button class="lx-ms lr ${arm?'on':''}" data-a="arm" title="Record enable: your keyboard and pads play this track">R</button>`:'<span class="lx-ms ghost"></span>'}<canvas class="lx-hm" width="8" height="40" data-k="${t.id}"></canvas></div>`}).join('')+`<button class="lx-addrow" id="lxAddRow">＋ New Track <kbd>⌥⌘N</kbd></button>`;
  $('lxAddRow').onclick=newDialog;
  el.querySelectorAll('.lx-hd').forEach(h=>{const id=h.dataset.k;h.classList.toggle('msel',S.msel.size>1&&S.msel.has(id));h.onclick=e=>{const a=e.target.dataset.a;if(a==='arm'){GN().armTrack(id);selTrack(id);return}if(a){GN().setMix(id,a,!G.mix[id][a]);renderArr();mixerSync();return}if(e.shiftKey&&S.sel){const L=tracks().map(t=>t.id),i0=L.indexOf(S.sel),i1=L.indexOf(id);const set=new Set(L.slice(Math.min(i0,i1),Math.max(i0,i1)+1));S.msel=set;heads._sig=null;renderAll();return}if(e.metaKey||e.ctrlKey){if(S.msel.has(id)&&S.msel.size>1){S.msel.delete(id);if(S.sel===id)S.sel=[...S.msel][0]}else S.msel.add(id);heads._sig=null;renderAll();return}selTrack(id)};
    h.ondblclick=e=>{if(e.target.closest('.lx-tn b'))rename(id);else workbench(id)};h.oncontextmenu=e=>trackMenu(e,id);
    h.ondragstart=e=>{dragH=id;e.dataTransfer.effectAllowed='move';h.classList.add('drag')};h.ondragend=()=>{dragH=null;h.classList.remove('drag')};
    h.ondragover=e=>{if(dragH&&dragH!==id){e.preventDefault();h.classList.add('over')}};h.ondragleave=()=>h.classList.remove('over');
    h.ondrop=e=>{e.preventDefault();h.classList.remove('over');if(dragH&&dragH!==id){GN().moveTrack(dragH,tracks().findIndex(t=>t.id===id));renderAll()}}})}

/* ---------- Inspector ---------- */
function inspector(){const el=$('lxRegion');if(!el)return;const g=GN(),G=g.G,t=selT();if(!t)return;const R=t&&['inst','drums'].includes(t.type)?g.regs(t):[];let r=selReg();if(r&&S.reg.tid!==t.id)r=null;if(!r&&R.length){const ph=phStep();r=R.find(x=>ph>=x.s&&ph<x.s+x.len)||R[0]}
  const num=(k,v,min,max,unit)=>`<label class="lx-ip"><span>${k}</span><input type="number" data-r="${k}" value="${v}" min="${min}" max="${max}"><i>${unit||''}</i></label>`;
  const Q=[[0,'off'],[4,'1/4'],[2,'1/8'],[1,'1/16'],[.5,'1/32'],[2*2/3,'1/8 T'],[2/3,'1/16 T']];
  let regH='';if(r){regH=`<details class="lx-sec" open id="lxRegSec"><summary>Region: <b>${esc(r.name||t.name)}</b></summary>
    <label class="lx-ip"><span>Mute</span><input type="checkbox" data-rk="mute" ${r.mute?'checked':''}></label><label class="lx-ip"><span>Loop</span><input type="checkbox" data-rk="loop" ${r.loop?'checked':''}></label>
    ${t.type==='inst'?`<label class="lx-ip"><span>Quantize</span><select data-rk="q">${Q.map(([v,l])=>`<option value="${v}" ${Math.abs((r.q||0)-v)<1e-6?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="lx-ip"><span>Q-Swing</span><input type="range" data-rk="qs" min="0" max="100" value="${r.qs??50}"><i>${r.qs??50}%</i></label>
    <label class="lx-ip"><span>Transpose</span><input type="number" data-rk="tr" value="${r.tr||0}" min="-48" max="48"><i>st</i></label>
    <label class="lx-ip"><span>Velocity</span><input type="number" data-rk="vel" value="${r.vel||0}" min="-99" max="99"><i></i></label>
    <label class="lx-ip"><span>Gate Time</span><input type="range" data-rk="gate" min="10" max="200" value="${r.gate||100}"><i>${r.gate||100}%</i></label>
    <label class="lx-ip"><span>Delay</span><input type="number" data-rk="dly" value="${r.dly||0}" min="-500" max="500"><i>ms</i></label>`:''}
    <div class="lx-kv"><span>Position · Length</span><b>${Math.floor(r.s/16)+1}.${Math.floor(r.s%16/4)+1} · ${(r.len/16).toFixed(r.len%16?2:0)} bars</b></div>
    <div class="lx-row"><button class="gn-btn sm" data-act="split">✂ Split</button><button class="gn-btn sm" data-act="rep">⟳ Repeat</button><button class="gn-btn sm" data-act="del">Delete</button></div></details>`}
  const tp=t.tp||{};let trH='';if(t.type==='inst')trH=`<details class="lx-sec" open><summary>Track: ${ICON[t.type]} ${esc(t.name)}</summary>
    <div class="lx-kv"><span>Instrument</span><b class="lx-link" id="lxInsLib">${esc(t.patch||'Zion Synth')}</b></div>
    <label class="lx-ip"><span>Transpose</span><input type="number" data-tk="tr" value="${tp.tr||0}" min="-48" max="48"><i>st</i></label>
    <label class="lx-ip"><span>Velocity</span><input type="number" data-tk="vel" value="${tp.vel||0}" min="-99" max="99"><i></i></label>
    <label class="lx-ip"><span>Delay</span><input type="number" data-tk="dly" value="${tp.dly||0}" min="-500" max="500"><i>ms</i></label>
    <div class="lx-row"><button class="gn-btn sm" id="lxQ">Quantize notes (Q)</button><button class="gn-btn sm" id="lxSyn">Synth editor</button><button class="gn-btn sm zx-btn" id="lxZ808">☥ Zion 808</button><button class="gn-btn sm zx-btn" id="lxZKeys">☥ Zion Keys</button></div></details>`;
  else if(t.type==='drums')trH=`<details class="lx-sec" open><summary>Track: 🥁 ${esc(t.name)}</summary><div class="lx-kv"><span>Kit</span><b class="lx-link" id="lxInsLib">${esc(t.kit||'Zion 808')}</b></div><div class="lx-kv"><span>Swing · Quantize</span><b>${Math.round(G.swing*100)}% · 1/${G.quant}</b></div><p class="lx-dim">Pad tune, decay, pan and choke: Live Loops (O) → tap a pad.</p></details>`;
  else if(t.type==='audio')trH=`<details class="lx-sec" open><summary>Track: 🎵 ${esc(t.name)}</summary>${G.song?`<div class="lx-kv"><span>File</span><b>${esc(G.song.name)}</b></div><div class="lx-kv"><span>Song BPM</span><b>${G.song.bpm}</b></div>`:'<p class="lx-dim">No audio loaded. Logic Link → Load my song.</p>'}</details>`;
  else trH=`<details class="lx-sec" open><summary>Track: ${ICON[t.type]} ${esc(t.name)}</summary><p class="lx-dim">${t.type==='essi'?'ESSI plays here when Live Jam is on (J).':'Sounds from the Resonance Lab.'}</p></details>`;
  el.innerHTML=regH+trH;
  el.querySelectorAll('[data-rk]').forEach(i=>i.oninput=i.onchange=()=>{const k=i.dataset.rk;let v=i.type==='checkbox'?i.checked:+i.value;GN().setRegion(t.id,r.id,k,v);const lab=i.parentElement.querySelector('i');if(lab&&i.type==='range')lab.textContent=v+'%';renderArr()});
  el.querySelectorAll('[data-tk]').forEach(i=>i.onchange=()=>{GN().setTrackParam(t.id,i.dataset.tk,+i.value);renderArr()});
  el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{if(r)S.reg={tid:t.id,id:r.id};({split,rep:repeatR,del:delR})[b.dataset.act]()});
  if($('lxQ'))$('lxQ').onclick=quantizeNotes;if($('lxSyn'))$('lxSyn').onclick=()=>synthWin(t.id);if($('lxZ808'))$('lxZ808').onclick=()=>zionInst(t.id,'Zion 808');if($('lxZKeys'))$('lxZKeys').onclick=()=>zionInst(t.id,'Zion Keys');if($('lxInsLib'))$('lxInsLib').onclick=()=>{if(!S.lib)toggle('lib')};
  $('lxStrip').innerHTML=`<details class="lx-sec" open><summary>Channel Strip</summary><div class="lx-istrip">${strip(t)}</div></details>`;wireStrips($('lxStrip'))}
function inspectorFocus(){if(!S.insp)toggle('insp');inspector();const r=$('lxRegSec');if(r){r.open=true;r.scrollIntoView({block:'nearest'})}}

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
   <div class="lx-lbl">Audio FX</div><div class="lx-fxs">${(t.fx||[]).map((f,i)=>`<div class="lx-fxslot ${f.on===false?'off':''}" data-i="${i}" style="--fc:${(window.ZionFX&&ZionFX.DEFS[f.type]||{}).col||'#FFC928'}"><button class="lx-pow" data-pow="${i}" title="Bypass">⏻</button><button class="lx-fxn" data-open="${i}">${esc(f.type)}</button></div>`).join('')}<button class="lx-slot add" data-addfx="1" title="Add a plug-in">＋</button></div>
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
  el.querySelectorAll('.lx-strip').forEach(sx=>{const k=sx.dataset.k;if(k==='out')return;
    sx.querySelectorAll('[data-addfx]').forEach(b=>b.onclick=e=>fxMenu(e,k,null));
    sx.querySelectorAll('[data-open]').forEach(b=>{const i=+b.dataset.open;b.onclick=()=>insWin(k,i);b.oncontextmenu=e=>{e.preventDefault();const f=T(k).fx[i];menu(e.clientX,e.clientY,[{l:f.on===false?'Turn on':'Bypass',f:()=>{GN().bypassFX(k,i,f.on!==false);renderAll()}},{l:'Open window',f:()=>insWin(k,i)},{l:'Replace with…',f:()=>fxMenu(e,k,i,true)},{l:'Move up',dis:i===0,f:()=>{GN().moveFX(k,i,i-1);renderAll()}},{l:'Move down',dis:i>=T(k).fx.length-1,f:()=>{GN().moveFX(k,i,i+1);renderAll()}},'-',{l:'Remove',f:()=>{GN().removeFX(k,i);closeWin('lxIns_'+k+'_'+i);renderAll()}}])}});
    sx.querySelectorAll('[data-pow]').forEach(b=>{const i=+b.dataset.pow;b.onclick=()=>{const f=T(k).fx[i];GN().bypassFX(k,i,f.on!==false);renderAll()}})});
  el.querySelectorAll('.lx-strip').forEach(s=>{const k=s.dataset.k;if(k!=='out')s.onclick=e=>{if(!e.target.closest('button,.lx-knob,.lx-fader'))selTrack(k)}});
  el.querySelectorAll('.lx-pkn').forEach(p=>p.onclick=()=>{S.clips[p.dataset.pk]=0;S.peaks[p.dataset.pk]=null;p.classList.remove('clip')});drawEQs()}
function mixerBuild(){const el=$('lxMixer');if(!el)return;el.innerHTML=`<div class="lx-strips">${tracks().map(strip).join('')}</div>${masterStrip()}`;wireStrips(el)}
function mixerSync(){if(S.lowerOpen&&S.lower==='mixer')mixerBuild();inspector()}
function drawEQs(){document.querySelectorAll('canvas.lx-eq').forEach(c=>{const k=c.dataset.k,t=T(k),x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);x.fillStyle='#050907';x.fillRect(0,0,W,H);x.strokeStyle='#1d2b23';x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();
  const P=t&&t.type==='inst'?(t.id===GN().G.armInst?GN().G.P:t.P):null,fc=P?P.cutoff:18000,q=P?P.res:.7;x.strokeStyle=(t&&t.col)||'#F4F5E9';x.lineWidth=1.5;x.beginPath();
  for(let i=0;i<=W;i++){const f=20*Math.pow(1000,i/W),r=f/fc,mag=1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/Math.max(.5,q),2)),y=H/2-clamp(20*Math.log10(mag),-24,12)/24*(H/2);i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()})}
/* insert plug-ins */
function fxMenu(e,k,slot,replace){if(!window.ZionFX)return;const D=ZionFX.DEFS,cats={};ZionFX.ORDER.forEach(n=>{(cats[D[n].cat]=cats[D[n].cat]||[]).push(n)});const items=[];Object.entries(cats).forEach(([c,ns],ci)=>{if(ci)items.push('-');ns.forEach(n=>items.push({l:`<i class="lx-dot" style="background:${D[n].col}"></i>${n} <small>${c}</small>`,f:()=>{if(replace)GN().replaceFX(k,slot,n);else{const i=GN().addFX(k,n,slot);setTimeout(()=>insWin(k,i),30)}renderAll()}}))});menu(e.clientX,e.clientY,items)}
function closeWin(id){const w=$(id);if(w)w.remove()}
function fxPresets(type){let u={};try{u=JSON.parse(st('zfx_user')||'{}')}catch(e){}return [...((ZionFX.PRESETS||{})[type]||[]).map(([n,P])=>({n,P})),...((u[type]||[]).map(p=>({n:p.n,P:p.P,mine:1})))]}
function insWin(k,i){const t=T(k);if(!t||!t.fx||!t.fx[i])return;const f=t.fx[i],D=ZionFX.DEFS[f.type];const id='lxIns_'+k+'_'+i;
  const isDiv=u=>u==='div'||u==='div2';
  const ctl=([key,l,min,max,def,unit,lg])=>{const v=f.P[key]??def;const n=lg?Math.log(v/min)/Math.log(max/min):(v-min)/(max-min);return `<label class="lx-pk2"><span>${l}</span><i class="lx-knob big" data-k="${key}" data-min="${min}" data-max="${max}" data-lg="${lg||''}" data-v="${clamp(n,0,1)}"></i><b data-v="${key}">${fmtP(v,unit)}</b></label>`};
  const PL=fxPresets(f.type);
  const el=winShell(id,(D.zion?'☥ ':'')+f.type,esc(t.name)+' · slot '+(i+1),`<div class="zx-wrap" style="--zc:${D.col}">
   <div class="zx-pbar"><button class="zx-arr" id="${id}_pv" title="Previous preset">‹</button><button class="zx-pname" id="${id}_pn" title="All presets">${esc(f.pn||'Default')}</button><button class="zx-arr" id="${id}_nx" title="Next preset">›</button><button class="zx-save" id="${id}_sv" title="Save preset">Save</button></div>
   <canvas class="zx-viz" id="${id}_cv" width="560" height="${f.type==='Zion Pulse'?190:130}"></canvas>${D.idea?`<div class="zx-idea">${D.idea}${f.type==='Zion Pulse'?' Drag the dots to draw.':''}</div>`:''}
   <div class="lx-pwtool"><button class="gn-btn sm ${f.on===false?'':'lx-on'}" id="${id}_by">${f.on===false?'Bypassed':'⏻ On'}</button><button class="gn-btn sm" id="${id}_rs">Reset</button><button class="gn-btn sm" id="${id}_rm">Remove</button><span class="lx-pwcat" style="color:${D.col}">${D.cat}</span></div><div class="lx-pkgrid">${D.p.map(ctl).join('')}</div></div>`,Math.max(460,Math.min(700,140+D.p.length*92)));if(!el)return;el.classList.add('zx-win');el.style.setProperty('--zc',D.col);
  const knobs={};
  el.querySelectorAll('.lx-knob.big').forEach(kn=>{const key=kn.dataset.k,min=+kn.dataset.min,max=+kn.dataset.max,lg=!!kn.dataset.lg,spec=D.p.find(p=>p[0]===key);const draw=n=>{kn.style.setProperty('--a',(n*270-135)+'deg');kn.style.setProperty('--f',(n*75)+'%')};draw(+kn.dataset.v);
    const put=v=>{const n=lg?Math.log(v/min)/Math.log(max/min):(v-min)/(max-min);kn.dataset.v=clamp(n,0,1);draw(clamp(n,0,1));el.querySelector(`[data-v="${key}"]`).textContent=fmtP(v,spec[5])};knobs[key]=put;
    const rnd=String(spec[5]);knobBind(kn,{change:n=>{let v=lg?min*Math.pow(max/min,n):min+n*(max-min);if(rnd==='bit'||isDiv(rnd)||rnd.startsWith('o:')||rnd==='sw')v=Math.round(v);GN().setFX(k,i,key,v);el.querySelector(`[data-v="${key}"]`).textContent=fmtP(v,spec[5]);markEdit()},
      reset:()=>{const v=spec[4];GN().setFX(k,i,key,v);put(v);markEdit()},
      entry:()=>{if(rnd.startsWith('o:')||isDiv(rnd)||rnd==='sw'){const v=(Math.round(f.P[key]??spec[4])+1)%(max-min+1)+min;GN().setFX(k,i,key,v);put(v);markEdit();return}const cur=el.querySelector(`[data-v="${key}"]`).textContent;const s2=prompt(spec[1]+' (now '+cur+'):',String(cur).replace(/[^\d.\-]/g,''));if(s2==null||s2.trim()==='')return;let v=parseFloat(s2);if(isNaN(v))return;if(rnd==='Hz'&&/k/i.test(s2))v*=1000;if(rnd==='s'&&!/s/.test(s2)&&v>20)v/=1000;if(rnd===''&&v>1)v/=100;v=clamp(v,min,max);GN().setFX(k,i,key,v);put(v);markEdit()}})});
  const pn=$(id+'_pn');const markEdit=()=>{if(f.pn&&!/\*$/.test(f.pn)){f.pn+=' *';pn.textContent=f.pn}};
  const apply=p=>{const P=Object.assign(ZionFX.defaults(f.type),JSON.parse(JSON.stringify(p.P)));Object.entries(P).forEach(([a,b])=>GN().setFX(k,i,a,b));f.pn=p.n;pn.textContent=p.n;Object.entries(P).forEach(([a,b])=>knobs[a]&&knobs[a](b));GN().saveTracks()};
  const cur=()=>PL.findIndex(p=>p.n===String(f.pn||'').replace(/ \*$/,''));
  $(id+'_pv').onclick=()=>{if(!PL.length)return;const c=cur();apply(PL[c<=0?PL.length-1:c-1])};$(id+'_nx').onclick=()=>{if(!PL.length)return;apply(PL[(cur()+1)%PL.length])};
  pn.onclick=e=>{const r=pn.getBoundingClientRect();menu(r.left,r.bottom+4,PL.length?PL.map(p=>({l:(p.mine?'★ ':'')+esc(p.n),f:()=>apply(p)})):[{l:'No presets yet',dis:true}])};
  $(id+'_sv').onclick=()=>{const n=(prompt('Name this preset:',String(f.pn||f.type).replace(/ \*$/,'')+' (mine)')||'').trim();if(!n)return;let u={};try{u=JSON.parse(st('zfx_user')||'{}')}catch(e){}(u[f.type]=u[f.type]||[]).push({n,P:JSON.parse(JSON.stringify(f.P))});st('zfx_user',JSON.stringify(u));f.pn=n;pn.textContent=n;PL.push({n,P:f.P,mine:1});GN().saveTracks();toast('Preset saved')};
  $(id+'_by').onclick=()=>{GN().bypassFX(k,i,f.on!==false);el.remove();insWin(k,i);renderAll()};$(id+'_rs').onclick=()=>{apply({n:'Default',P:ZionFX.defaults(f.type)})};$(id+'_rm').onclick=()=>{GN().removeFX(k,i);el.remove();renderAll()};
  zxViz(el,$(id+'_cv'),k,i,f,D);emit('plugin',f.type)}
function zxViz(el,cv,k,i,f,D){const x=cv.getContext('2d'),W=cv.width,H=cv.height,col=D.col;let drag=-1;const live=()=>GN().fxLive(k,i);let td=null,fd=null;
  if(f.type==='Zion Pulse'){const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
    const setAt=e=>{const [px,py]=pt(e),j=clamp(Math.floor(px/(W/16)),0,15),v=clamp(1-(py-14)/(H-28),0,1);const c=(f.P.curve||[]).slice();while(c.length<16)c.push(1);c[j]=Math.round(v*100)/100;GN().setFX(k,i,'curve',c);if(f.pn&&!/\*$/.test(f.pn)){f.pn+=' *';const p=el.querySelector('.zx-pname');if(p)p.textContent=f.pn}};
    cv.style.cursor='crosshair';cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=1;setAt(e)};cv.onpointermove=e=>{if(drag>0)setAt(e)};cv.onpointerup=()=>{drag=-1;GN().saveTracks()}}
  const glow=(w,b)=>{x.shadowColor=col;x.shadowBlur=b||12;x.lineWidth=w||2;x.strokeStyle=col};
  const frame=()=>{if(!document.body.contains(el))return;requestAnimationFrame(frame);const fx=live(),an=fx&&fx.an;
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07060d');g.addColorStop(1,'#020403');x.shadowBlur=0;x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(255,255,255,.04)';x.lineWidth=1;for(let gx=0;gx<=W;gx+=W/16){x.beginPath();x.moveTo(gx,0);x.lineTo(gx,H);x.stroke()}for(let gy=0;gy<=H;gy+=H/4){x.beginPath();x.moveTo(0,gy);x.lineTo(W,gy);x.stroke()}
    let lvl=0;if(an){td=td||new Float32Array(an.fftSize);an.getFloatTimeDomainData(td);let s=0;for(let j=0;j<td.length;j+=4)s+=td[j]*td[j];lvl=Math.min(1,Math.sqrt(s/(td.length/4))*3)}
    if(f.type==='Zion Pulse'){const c=f.P.curve||[],dep=f.P.depth??.85,ph=fx&&fx.nodes.phase?fx.nodes.phase():0,pts=[];const sm=Math.max(.04,f.P.smooth??.35);
      for(let j=0;j<=160;j++){const pos=j/160*16,i0=Math.floor(pos)%16,i1=(i0+1)%16,fr=pos-Math.floor(pos);let v=c[i0]??1;if(fr>1-sm){let q=(fr-(1-sm))/sm;q=q*q*(3-2*q);v=(c[i0]??1)+((c[i1]??1)-(c[i0]??1))*q}pts.push([j/160*W,14+(1-(1-dep+dep*v))*(H-28)])}
      const lg=x.createLinearGradient(0,0,W,0);lg.addColorStop(0,'#FF8A1F');lg.addColorStop(.5,col);lg.addColorStop(1,'#C77DFF');
      x.beginPath();pts.forEach(([a,b],j)=>j?x.lineTo(a,b):x.moveTo(a,b));x.lineTo(W,H);x.lineTo(0,H);x.closePath();const fg=x.createLinearGradient(0,0,0,H);fg.addColorStop(0,col+'55');fg.addColorStop(1,col+'00');x.fillStyle=fg;x.fill();
      x.beginPath();pts.forEach(([a,b],j)=>j?x.lineTo(a,b):x.moveTo(a,b));x.shadowColor=col;x.shadowBlur=16+lvl*20;x.lineWidth=3;x.strokeStyle=lg;x.stroke();x.shadowBlur=0;
      for(let j=0;j<16;j++){const v=c[j]??1,px=(j+.5)*W/16,py=14+(1-v)*(H-28);x.fillStyle='#fff';x.beginPath();x.arc(px,py,3.5,0,7);x.fill();x.strokeStyle=col;x.lineWidth=2;x.stroke()}
      const px=ph*W,yi=Math.min(160,Math.floor(ph*160)),py=pts[yi][1];x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(px,0);x.lineTo(px,H);x.stroke();x.shadowColor='#fff';x.shadowBlur=20;x.fillStyle='#fff';x.beginPath();x.arc(px,py,6,0,7);x.fill();x.shadowBlur=0;return}
    if(f.type==='Channel EQ'&&fx&&fx.nodes.h){const n=200,fr=new Float32Array(n),m1=new Float32Array(n),p1=new Float32Array(n),tot=new Float32Array(n).fill(1);for(let j=0;j<n;j++)fr[j]=20*Math.pow(1000,j/(n-1));[fx.nodes.h,fx.nodes.l,fx.nodes.m,fx.nodes.hi].forEach(b=>{b.getFrequencyResponse(fr,m1,p1);for(let j=0;j<n;j++)tot[j]*=m1[j]});
      if(an){fd=fd||new Float32Array(an.frequencyBinCount);an.getFloatFrequencyData(fd);x.beginPath();for(let j=0;j<n;j++){const b=Math.min(fd.length-1,Math.round(fr[j]/(an.context.sampleRate/2)*fd.length)),y=H-clamp((fd[b]+100)/90,0,1)*H;j?x.lineTo(j/(n-1)*W,y):x.moveTo(0,y)}x.lineTo(W,H);x.lineTo(0,H);x.fillStyle=col+'22';x.fill()}
      x.beginPath();for(let j=0;j<n;j++){const y=H/2-clamp(20*Math.log10(tot[j]),-18,18)/18*(H/2-8);j?x.lineTo(j/(n-1)*W,y):x.moveTo(0,y)}glow(2.5,14);x.stroke();x.shadowBlur=0;return}
    if((f.type==='Compressor'||f.type==='Limiter')&&fx&&fx.nodes.k){const gr=Math.min(24,-fx.nodes.k.reduction||0);x.fillStyle=col;x.shadowColor=col;x.shadowBlur=18;x.fillRect(W-40,10,22,(gr/24)*(H-20));x.shadowBlur=0;x.fillStyle='#aab4ab';x.font='11px ui-monospace,monospace';x.fillText('GR '+gr.toFixed(1)+' dB',W-118,H-10)}
    if(f.type==='Zion Space'||f.type==='ChromaVerb'){const sz=f.P.size||2,cx=W/2,cy=H/2,t=performance.now()/1000;for(let r=0;r<7;r++){const ph=((t*.25*(2/Math.max(.5,sz))+r/7)%1),rad=ph*Math.min(W,H*2.2)*.5;x.globalAlpha=(1-ph)*(.25+lvl*.9);x.beginPath();x.ellipse(cx,cy,rad*1.6,rad*.6,0,0,7);glow(2,14);x.stroke()}x.globalAlpha=1;x.shadowBlur=0;
      const gr=x.createRadialGradient(cx,cy,0,cx,cy,30+lvl*60);gr.addColorStop(0,col+'cc');gr.addColorStop(1,col+'00');x.fillStyle=gr;x.fillRect(0,0,W,H);return}
    if(f.type==='Zion Dust'){const n=Math.round((f.P.crackle||0)*40*(.4+Math.random()));for(let j=0;j<n;j++){x.fillStyle=Math.random()<.5?col:'#fff';x.globalAlpha=Math.random();x.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}x.globalAlpha=1;
      const t=performance.now()/1000,wv=(f.P.wow||0)*10;x.beginPath();for(let j=0;j<=W;j+=4){const y=H/2+Math.sin(j/40+t*2)*wv+(td?td[Math.floor(j/W*(td.length-1))]*H*.8:0);j?x.lineTo(j,y):x.moveTo(0,y)}glow(2,10);x.stroke();x.shadowBlur=0;return}
    if(td){x.beginPath();const N=td.length;for(let j=0;j<W;j++){const y=H/2-td[Math.floor(j/W*N)]*H*.9;j?x.lineTo(j,y):x.moveTo(0,y)}glow(2,10+lvl*20);x.stroke();x.shadowBlur=0}
    else{x.fillStyle='#55665b';x.font='12px system-ui';x.fillText('Press play to see the sound',W/2-80,H/2)}};frame()}
function fmtP(v,u){if(u==='div'||u==='div2'||String(u).startsWith('o:'))return ZionFX.fmtDiv(String(u),v);if(u==='Hz')return v>=1000?(v/1000).toFixed(1)+' kHz':Math.round(v)+' Hz';if(u==='dB')return (v>0?'+':'')+v.toFixed(1)+' dB';if(u==='s')return v<1?Math.round(v*1000)+' ms':v.toFixed(2)+' s';if(u===':1')return v.toFixed(1)+':1';if(u==='bit')return Math.round(v)+' bit';if(u==='')return Math.round(v*100)+'%';if(u==='x')return v.toFixed(2)+'×';if(u==='sw')return v>=.5?'On':'Off';if(u==='st')return (v>0?'+':'')+Math.round(v)+' st';return v.toFixed(2)}
/* ---------- v75 · help tags, live input status, region-button safety ---------- */
const HELP={
 'data-t=lib':'Library · Y|Browse sounds and change the instrument or drum kit on the selected track.',
 'data-t=insp':'Inspector · I|Settings for the selected region (Quantize, Transpose…) and track, plus its channel strip.',
 'data-t=smart':'Smart Controls · B|The main knobs for the selected instrument and the XY effects pad.',
 'data-t=mixer':'Mixer · X|Every channel strip: volume, pan, plug-ins, sends and meters.',
 'data-t=piano':'Piano Roll · P|See and edit the notes of the selected region. E opens and closes the editor area.',
 'data-t=loops':'Live Loops · O|Pads and loops you can launch live. Pad tuning and choke groups live here.',
 'data-t=jam':'ESSI Live Jam · J|ESSI listens to your playing and plays along.',
 'data-t=light':'Zion Light · ⇧L|Sends the music to your lights (WLED or DMX).',
 'lxVault':'Sound Vault · F|Your own sample packs: add .zip packs or folders, then put sounds on pads or play them as instruments.',
 'lxNew':'New Tracks · ⌥⌘N|Add an instrument, drum, audio or ESSI track.',
 'lxDup':'Duplicate Track · ⌘D|Makes a new track with the same sound and effects (empty). ⌥⇧⌘D also copies the notes. Works on every selected track.',
 'lxDel':'Delete Track · ⌘⌫|Removes the selected track(s). ⌘Z brings them back.',
 'lxUndo':'Undo · ⌘Z|Takes back the last change.',
 'lxSplit':'Split Region · ⌘T|Cuts the selected region in two at the playhead.',
 'lxRep':'Repeat Region · ⌘R|Places a copy of the selected region right after it. Select a region first.',
 'lxLoopB':'Loop Region · L|Repeats the selected region until the next one, without making copies. Select a region first.',
 'lxStory':'Story Map|The music draws light trails on the map while it plays.',
 'lxZo':'Zoom Out · ⌘←|Shows more bars.','lxZi':'Zoom In · ⌘→|Makes the bars wider so you can see detail.',
 'lxZvo':'Shorter Tracks · ⌘↑|Fits more tracks on the screen.','lxZvi':'Taller Tracks · ⌘↓|Makes each track taller.',
 'lxFit':'Fit · Z|Zooms so the whole song fits in view.','lxCatch':'Follow (Catch) · `|The map scrolls with the playhead while you play or record.',
 'lxFull':'Full View|Studio fills the whole screen. Press again to go back.',
 'gnTeach':'Teach me|Step-by-step lessons on how to use the studio.','gnHelp':'Help|Tells you what each part does.'};
function helpInit(root){root.querySelectorAll('button,[data-t]').forEach(b=>{const k=b.id&&HELP[b.id]?b.id:b.dataset.t&&HELP['data-t='+b.dataset.t]?'data-t='+b.dataset.t:null;if(k){b.dataset.tip=HELP[k];b.removeAttribute('title')}})}
let TIP=null,tipT=0,tipFor=null;
function tipShow(el){const raw=el.dataset.tip||el.getAttribute('title');if(!raw)return;if(el.getAttribute('title')){el.dataset.tip=raw;el.removeAttribute('title')}if(!TIP){TIP=document.createElement('div');TIP.className='lx-tip';document.body.appendChild(TIP)}
  let [h,b]=raw.includes('|')?raw.split('|'):[raw,''];if(!b){const m=raw.match(/^(.{2,40}?)\s*(\([^)]+\))\s*$/);if(m)h=m[1]+' · '+m[2].slice(1,-1)}const [nm,key]=h.split(' · ');
  TIP.innerHTML=`<b>${esc(nm)}</b>${key?`<kbd>${esc(key)}</kbd>`:''}${b?`<span>${esc(b)}</span>`:''}`;TIP.classList.add('on');const r=el.getBoundingClientRect(),tw=TIP.offsetWidth,th=TIP.offsetHeight;let x=r.left+r.width/2-tw/2,y=r.bottom+8;if(y+th>innerHeight-8)y=r.top-th-8;TIP.style.left=clamp(x,8,innerWidth-tw-8)+'px';TIP.style.top=y+'px'}
function tipHide(){clearTimeout(tipT);tipFor=null;if(TIP)TIP.classList.remove('on')}
const TIPZONE='.lx-win,.lx-wb,.zv,.lx-pw,#lxMenu';
addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const el=e.target.closest&&e.target.closest('[data-tip],[title]');if(!el||!el.closest(TIPZONE)){if(tipFor)tipHide();return}if(el===tipFor)return;tipHide();tipFor=el;tipT=setTimeout(()=>tipShow(el),450)},true);
addEventListener('pointerdown',e=>{tipHide();if(e.pointerType!=='touch')return;const el=e.target.closest&&e.target.closest('[data-tip],[title]');if(!el||!el.closest(TIPZONE))return;tipFor=el;tipT=setTimeout(()=>{tipShow(el);setTimeout(tipHide,2600)},550)},true);
addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&tipFor&&!(TIP&&TIP.classList.contains('on')))clearTimeout(tipT)},true);
addEventListener('scroll',tipHide,true);
function liveStatus(){const el=$('lxLive');if(!el)return;const g=GN(),G=g.G,t=T(G.live||S.sel);if(!t){el.innerHTML='';return}const rec=G.rec;
  let what,sub2,cls;if(t.type==='drums'){what=t.name;sub2='DRUM MODE · C1 Kick · D1 Snare · F♯1 Hat';cls='dr'}else if(t.type==='inst'){what=t.name;sub2=(t.patch||'Zion Synth')+(t.P&&t.P.smp?' · Sampler':'');cls='in'}else if(t.type==='audio'){what=t.name;sub2='Audio track · keyboard is off';cls='off'}else{what=t.name;sub2=t.type==='essi'?'ESSI listens to your instrument':'Resonance Lab';cls='in'}
  el.className='lx-live '+cls+(rec?' rec':'');el.innerHTML=`<span class="ll-k">${t.type==='drums'?'🥁':t.type==='audio'?'🔇':'🎹'} KEYBOARD →</span><b>${esc(what)}</b><small>${esc(sub2)}</small>${rec?'<i>● REC</i>':''}`;el.dataset.tip='Live input|Your MIDI keyboard and computer keys play this track. Click any other track to switch. Selected = what you control · R = where you record · ✎ EDITING = the bar you are changing.'}
function toolSync(){const has=!!selReg();['lxRep','lxLoopB'].forEach(id=>{const b=$(id);if(b){b.disabled=!has;b.classList.toggle('lx-dis',!has)}});liveStatus()}
/* ☥ Instrument Workbench: double-click a track → what it is, its sounds, its effects, a play-along keyboard. Full view with ⛶ */
const KIND_OF_TRACK={drums:['Drum Kit','🥁','#FF3434'],audio:['Audio','🎵','#4FC3FF'],essi:['ESSI Live Jam','🤖','#8270FF'],lab:['Resonance Lab','🔔','#00FF85']};
function workbench(id){const t=T(id);if(!t)return;selTrack(id);let el=$('lxWB');const wasMax=el&&el.classList.contains('max');if(el)el.remove();
  if(t.type==='essi'){lower('jam',true);return}if(t.type==='lab'){const d=$('lxMoreD');if(d){d.open=true;d.scrollIntoView({behavior:'smooth'})}return}
  const kind=t.type==='inst'?kindOf(t):null,Z=kind?ZI[kind]:null;let [tyName,icon,col]=Z?[Z.type,Z.icon,Z.col]:(KIND_OF_TRACK[t.type]||['Track','🎚','#FFC928']);{const P=t.type==='inst'&&(GN().G.armInst===id?GN().G.P:t.P);if(P&&P.smp){const it=window.Vault&&Vault.items().find(i=>i.id===P.smp);tyName='Sampler · '+(it?it.pack:'Sound Vault');icon='🗃'}}
  el=document.createElement('div');el.id='lxWB';el.className='lx-wb'+(wasMax||st('lx_wbmax')==='1'?' max':'');el.style.setProperty('--zc',col);
  el.innerHTML=`<div class="wb-card"><div class="wb-h"><span class="wb-ic">${icon}</span><div class="wb-t"><small>${esc(tyName)}</small><b>${esc(t.name)}</b></div>
     <span class="wb-sp"></span><button class="gn-btn sm" id="wbBrowse" title="Browse sounds (Y)">🔎 Sounds</button><button class="gn-btn sm" id="wbVault" title="Your sample packs">🗃 Vault</button><button class="gn-btn sm" id="wbMax" title="Full view">⛶</button><button class="gn-btn sm" id="wbX" title="Close (Esc)">✕</button></div>
   <div class="wb-body"><aside class="wb-lib" id="wbLib"></aside><section class="wb-main" id="wbMain"></section><aside class="wb-fx" id="wbFx"></aside></div>
   <div class="wb-kb"><canvas id="wbKb" height="120"></canvas><div class="wb-kbt">Play-along keyboard · lit keys = what you're playing · numbers = suggested fingers</div></div></div>`;
  document.body.appendChild(el);el.onclick=e=>{if(e.target===el)el.remove()};
  $('wbX').onclick=()=>el.remove();$('wbVault').onclick=()=>{el.remove();window.Vault&&Vault.open()};$('wbMax').onclick=()=>{el.classList.toggle('max');st('lx_wbmax',el.classList.contains('max')?'1':'0');kbFit()};$('wbBrowse').onclick=()=>{el.classList.toggle('nolib');st('lx_wbnolib',el.classList.contains('nolib')?'1':'0')};if(st('lx_wbnolib')==='1')el.classList.add('nolib');
  // ---- sound browser
  const libBuildWB=()=>{const L=$('wbLib');if(!L)return;let items,cats;if(t.type==='drums'){items=Object.entries(GN().KITS).map(([k,v])=>({cat:'Drum Kits',name:k,idea:v.desc,kit:true}))}else if(t.type==='inst'){const VI=window.Vault?Vault.items().filter(i=>i.kind==='oneshot'&&!['kick','snare','clap','hat','cymbal','perc','fx'].includes(i.cat)).map(i=>({cat:'🗃 '+(Vault.CATNAME[i.cat]||'Vault'),name:i.name,idea:i.pack,vault:i})):[];items=userPatches().concat(GN().LIB,VI)}else items=[];if(t.type==='drums'&&window.Vault){items=items.concat(Vault.items().filter(i=>i.kind==='oneshot'&&['kick','snare','clap','hat','cymbal','perc','808','fx'].includes(i.cat)).map(i=>({cat:'🗃 '+(Vault.CATNAME[i.cat]||'Vault'),name:i.name,idea:i.pack+' · drag onto a pad',vault:i,pad:1})))}
    cats=['All',...new Set(items.map(i=>i.cat))];const cur=String(T(id).patch||T(id).kit||'').replace(/ \*$/,'');const q=(L._q||'').toLowerCase(),cat=L._c||'All';
    const show=items.filter(i=>(cat==='All'||i.cat===cat)&&(!q||(i.name+' '+i.cat+' '+(i.idea||'')).toLowerCase().includes(q)));
    L.innerHTML=`<input id="wbQ" placeholder="Search sounds…" value="${esc(L._q||'')}"><div class="wb-cats">${cats.map(c=>`<button data-c="${esc(c)}" class="${c===cat?'on':''}">${esc(c)}</button>`).join('')}</div><div class="wb-list">${show.map((i,j)=>`<button class="wb-it ${i.name===cur?'on':''}" data-j="${items.indexOf(i)}"><b>${esc(i.name)}</b><small>${esc(i.cat)} · ${esc(i.idea||'')}</small></button>`).join('')||'<p class="wb-empty">No sounds match.</p>'}</div>`;
    const qi=$('wbQ');qi.oninput=()=>{L._q=qi.value;libBuildWB();const n=$('wbQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)};
    L.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{L._c=b.dataset.c;libBuildWB()});
    L.querySelectorAll('.wb-it').forEach(b=>{const p0=items[+b.dataset.j];if(p0&&p0.vault){b.draggable=true;b.ondragstart=e=>{e.dataTransfer.setData('text/zion-vault',p0.vault.id);e.dataTransfer.effectAllowed='copy'}}});L.querySelectorAll('.wb-it').forEach(b=>b.onclick=()=>{const p=items[+b.dataset.j];if(p.vault){if(p.pad){Vault.preview(p.vault);toast('Drag it onto a pad, or use the Vault → Pad button');return}Vault.toSampler(p.vault,id).then(ok=>{if(ok){renderAll();workbench(id)}});return}if(p.kit){GN().setKit(id,p.name);GN().playPad(0,.9);setTimeout(()=>GN().playPad(1,.8),180);setTimeout(()=>GN().playPad(2,.6),360)}else{GN().loadPatch(id,p.P,p.name);GN().emit('tracks');GN().noteOn(kindOf(T(id))==='Zion 808'?36:60,.8);setTimeout(()=>GN().noteOff(kindOf(T(id))==='Zion 808'?36:60,0,false,true),550)}renderAll();workbench(id)})};
  libBuildWB();
  // ---- main instrument area
  const M=$('wbMain');
  if(t.type==='inst'){M.innerHTML='<div class="zx-host"></div>';const re=nk=>workbench(id);instPanel(M.querySelector('.zx-host'),id,kind,'wbI',re)}
  else if(t.type==='drums'){const K=GN().KITS,pads=GN().pads||[];M.innerHTML=`<div class="zx-wrap" style="--zc:${col}"><div class="zx-pbar"><button class="zx-arr" id="wbKp">‹</button><button class="zx-pname" id="wbKn">${esc(t.kit||'Zion 808')}</button><button class="zx-arr" id="wbKx">›</button><button class="zx-save" id="wbBeat">Edit beat</button></div>
     <div class="wb-pads">${Array.from({length:16},(_,i)=>`<button class="wb-pad" data-i="${i}" style="--pc:${(pads[i]||{}).col||col}"><b>${esc((pads[i]||{}).name||('Pad '+(i+1)))}</b><small>${i+1}</small></button>`).join('')}</div>
     <div class="zx-idea">Tap a pad to hear it. "Edit beat" opens the step sequencer for the glowing bar on the map.</div></div>`;
    const ks=Object.keys(K),ki=()=>Math.max(0,ks.indexOf(T(id).kit||'Zion 808')),go=k=>{GN().setKit(id,k);GN().playPad(0,.9);setTimeout(()=>GN().playPad(1,.8),180);renderAll();workbench(id)};
    $('wbKp').onclick=()=>go(ks[(ki()-1+ks.length)%ks.length]);$('wbKx').onclick=()=>go(ks[(ki()+1)%ks.length]);$('wbKn').onclick=()=>{const r=$('wbKn').getBoundingClientRect();menu(r.left,r.bottom+4,ks.map(k=>({l:esc(k)+` <small>${esc(K[k].desc||'')}</small>`,f:()=>go(k)})))};
    $('wbBeat').onclick=()=>{el.remove();const R=GN().regs(T(id));const r=(GN().G.editReg&&GN().G.editReg.tid===id&&R.find(x=>x.id===GN().G.editReg.id))||R[0];if(r){S.reg={tid:id,id:r.id};GN().editRegion(id,r.id)}lower('step',true);renderAll()};
    M.querySelectorAll('.wb-pad').forEach(b=>b.onpointerdown=()=>{GN().playPad(+b.dataset.i,.9);b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),160)});
    GN().on_((e,d)=>{if(!document.body.contains(M))return;if((e==='pbhit'&&d.tid===id)||e==='pad'){const i=d&&d.i!=null?d.i:null;const b=i!=null&&M.querySelector(`.wb-pad[data-i="${i}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140)}}})}
  else if(t.type==='audio'){M.innerHTML=`<div class="zx-wrap" style="--zc:${col}"><div class="zx-idea" style="font-size:14px;padding:30px">🎵 <b>${esc(t.name)}</b> holds an audio file (your song or a loop).<br><br>Use <b>Open</b> on the Genesis card to bring in a song. Sample packs come in the next update (Sound Vault).</div></div>`}
  // ---- effects chain (Logic channel-strip order)
  const fxBuild=()=>{const F=$('wbFx');if(!F)return;const L=T(id).fx||[];const D=window.ZionFX?ZionFX.DEFS:{};
    F.innerHTML=`<div class="wb-fxh">Signal chain</div><div class="wb-slot inst">${icon} ${esc(t.type==='inst'?(t.patch||'Zion Synth'):t.type==='drums'?(t.kit||'Zion 808'):tyName)}</div>
     ${L.map((f,i)=>`<div class="wb-slot fx ${f.on===false?'off':''}" style="--fc:${(D[f.type]||{}).col||'#FFC928'}"><button class="wb-pow" data-pow="${i}" title="On / bypass">⏻</button><button class="wb-fxn" data-open="${i}">${esc(f.type)}<small>${esc(f.pn||'')}</small></button><button class="wb-rm" data-rm="${i}" title="Remove">✕</button></div>`).join('')}
     <button class="wb-add" id="wbAdd">＋ Add effect</button><div class="wb-fxh" style="margin-top:12px">Sends</div>
     <label class="wb-send">Reverb <input type="range" min="0" max="1" step=".01" value="${(GN().G.mix[id]||{}).sendR||0}" data-send="sendR"></label><label class="wb-send">Delay <input type="range" min="0" max="1" step=".01" value="${(GN().G.mix[id]||{}).sendD||0}" data-send="sendD"></label>`;
    F.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>insWin(id,+b.dataset.open));F.querySelectorAll('[data-pow]').forEach(b=>b.onclick=()=>{const f=T(id).fx[+b.dataset.pow];GN().bypassFX(id,+b.dataset.pow,f.on!==false);fxBuild();renderAll()});
    F.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{GN().removeFX(id,+b.dataset.rm);fxBuild();renderAll()});$('wbAdd').onclick=e=>{fxMenu(e,id,null);const chk=setInterval(()=>{if(!$('lxMenu')){clearInterval(chk);fxBuild()}},300)};
    F.querySelectorAll('[data-send]').forEach(r=>r.oninput=()=>GN().setMix(id,r.dataset.send,+r.value))};
  fxBuild();GN().on_(e=>{if(e==='fx'&&$('wbFx'))fxBuild()});
  // ---- play-along keyboard
  const kc=$('wbKb'),kx=kc.getContext('2d'),held=new Map(),flash=new Map();const lo=t.type==='inst'&&kind==='Zion 808'?24:48,hi=lo+36;let keyPos=[];
  function kbFit(){kc.width=Math.max(400,kc.parentElement.clientWidth-20);kc.height=el.classList.contains('max')?150:110}
  const isB=m=>[1,3,6,8,10].includes(m%12);
  const drawKb=()=>{if(!document.body.contains(kc))return;requestAnimationFrame(drawKb);const W=kc.width,H=kc.height,nWh=[...Array(hi-lo+1).keys()].filter(i=>!isB(lo+i)).length,ww=W/nWh;kx.clearRect(0,0,W,H);keyPos=[];let wx=0;const now=performance.now();
    const pressed=[...held.keys()].sort((a,b)=>a-b),fing={};pressed.forEach((m,i)=>fing[m]=pressed.length>5?'':String(Math.min(5,i+1)));
    for(const pass of [0,1])for(let m=lo,w2=0;m<=hi;m++){const b=isB(m);let x0;if(!b){x0=w2*ww;w2++}else x0=w2*ww-ww*.32;if(b!==!!pass)continue;const w=b?ww*.64:ww-2,h=b?H*.6:H-2,on=held.has(m),fl=flash.has(m)?Math.max(0,1-(now-flash.get(m))/500):0;
      kx.fillStyle=on?col:(b?'#0d1110':'#e9ecdf');if(on||fl){kx.shadowColor=col;kx.shadowBlur=on?22:fl*18}if(!on&&fl)kx.fillStyle=b?'#2a1a1a':'#ffe9c2';kx.fillRect(x0+1,1,w,h);kx.shadowBlur=0;keyPos.push({m,x0,w,h,b});
      if(!b&&m%12===0){kx.fillStyle=on?'#050907':'#6b7a70';kx.font='600 10px system-ui';kx.fillText(NN[0]+(Math.floor(m/12)-1),x0+4,h-6)}
      if(on){kx.fillStyle='#050907';kx.font='800 12px system-ui';const lab=nn(m);kx.fillText(lab,x0+w/2-kx.measureText(lab).width/2,h-(b?6:20));if(fing[m]){kx.beginPath();kx.arc(x0+w/2,b?h-26:h-42,9,0,7);kx.fillStyle='#fff';kx.fill();kx.fillStyle='#050907';kx.font='800 11px system-ui';kx.fillText(fing[m],x0+w/2-3.5,(b?h-26:h-42)+4)}}}};
  if(t.type!=='inst'){el.querySelector('.wb-kb').style.display='none'}kbFit();addEventListener('resize',kbFit);drawKb();
  const hitKey=e=>{const r=kc.getBoundingClientRect(),x=(e.clientX-r.left)*kc.width/r.width,y=(e.clientY-r.top)*kc.height/r.height;const k=keyPos.filter(k=>k.b).find(k=>x>=k.x0&&x<=k.x0+k.w&&y<=k.h)||keyPos.filter(k=>!k.b).find(k=>x>=k.x0&&x<=k.x0+k.w);return k&&k.m};
  let down=null;kc.onpointerdown=e=>{if(t.type!=='inst')return;kc.setPointerCapture(e.pointerId);down=hitKey(e);if(down!=null){GN().noteOn(down,.85,0,false,id)}};kc.onpointerup=kc.onpointercancel=()=>{if(down!=null)GN().noteOff(down);down=null};
  GN().on_((e,d)=>{if(!document.body.contains(kc))return;if(e==='note'&&GN().G.armInst===id){held.set(d.m,1);flash.set(d.m,performance.now())}if(e==='noteoff'){held.delete(d.m)}if(e==='pbnote'&&d.tid===id)flash.set(d.m,performance.now())});
  const esc_=ev=>{if(ev.key==='Escape'&&$('lxWB')){$('lxWB').remove();removeEventListener('keydown',esc_)}};addEventListener('keydown',esc_)}
/* ☥ Zion instruments: Zion 808 + Zion Keys (big-knob panels over the Zion Synth engine) */
/* ☥ Zion instruments: Zion 808, Zion Keys, Zion Synth (big-knob panels over the Zion Synth engine) */
const ZI={
 'Zion 808':{cat:'Zion 808',type:'808 Bass',icon:'🔊',col:'#FF3434',idea:'Deep 808 bass. Play low notes; hold one key and press another to slide.',k:[['tune','Tune',-12,12,'st',0,1],['glide','Glide',0,.4,'s'],['decay','Decay',.2,4,'s',1],['punch','Punch',0,1,''],['drv','Drive',0,1,''],['sub','Sub',0,1,''],['cutoff','Tone',200,9000,'Hz',1]]},
 'Zion Keys':{cat:'Zion Keys',type:'Piano & Keys',icon:'🎹',col:'#4FC3FF',idea:'Electric piano and keys with a string layer you can blend in.',body:[['Rhodes','Tine EP'],['Bell','Bell (FM-ish)'],['Mallet','Mallet'],['Soft Piano','Harmonic 1-8'],['Organ','Drawbar 888']],k:[['lay','Strings',0,1,''],['cutoff','Tone',400,12000,'Hz',1],['decay','Decay',.3,5,'s',1],['l2d','Tremolo',0,1,''],['spread','Width',0,1,''],['_vinyl','Vinyl',0,1,''],['_space','Space',0,1,'']]},
 'Zion Synth':{cat:null,type:'Synthesizer',icon:'🎛',col:'#C77DFF',idea:'Analog-style synth: shape the tone, the attack and the movement.',body:[['Saw','sawtooth','wave'],['Square','square','wave'],['Triangle','triangle','wave'],['Sine','sine','wave']],k:[['cutoff','Cutoff',80,16000,'Hz',1],['res','Resonance',.1,12,'x'],['attack','Attack',.002,2,'s',1],['decay','Decay',.05,4,'s',1],['release','Release',.03,6,'s',1],['det','Detune',0,30,'c'],['l1d','Vibrato',0,40,'c'],['glide','Glide',0,.4,'s'],['_space','Space',0,1,'']]}};
function kindOf(t){if(!t||t.type!=='inst')return null;{const P=t.id&&GN().G.armInst===t.id?GN().G.P:t.P;if(P&&P.smp){const it=window.Vault&&Vault.items().find(i=>i.id===P.smp);return it&&it.cat==='808'?'Zion 808':'Zion Synth'}}const p=(GN().LIB.find(x=>x.name===String(t.patch||'').replace(/ \*$/,''))||{}).cat;if(p==='Zion 808'||p==='Bass')return 'Zion 808';if(['Zion Keys','Synth Keys','Electric Piano','Organ','Bells/Mallets'].includes(p))return 'Zion Keys';return 'Zion Synth'}
/* knob engine: vertical OR horizontal drag (both count), Shift = fine, ⌥-click = reset, double-click = type a value, glow + sparks while turning */
let SPK=null,SPX=null;const SPP=[];
function sparks(el,col,n){if(!SPK){SPK=document.createElement('canvas');SPK.className='lx-spk';document.body.appendChild(SPK);SPX=SPK.getContext('2d');const fit=()=>{SPK.width=innerWidth;SPK.height=innerHeight};fit();addEventListener('resize',fit);const loop=()=>{requestAnimationFrame(loop);if(!SPP.length){if(SPK._dirty){SPX.clearRect(0,0,SPK.width,SPK.height);SPK._dirty=0}return}SPK._dirty=1;SPX.clearRect(0,0,SPK.width,SPK.height);for(let i=SPP.length-1;i>=0;i--){const p=SPP[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.95;p.vy*=.95;p.l-=.035;if(p.l<=0){SPP.splice(i,1);continue}SPX.globalAlpha=p.l;SPX.fillStyle=p.c;SPX.shadowColor=p.c;SPX.shadowBlur=8;SPX.beginPath();SPX.arc(p.x,p.y,p.r*p.l+.5,0,7);SPX.fill()}SPX.globalAlpha=1;SPX.shadowBlur=0};loop()}
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2;for(let i=0;i<(n||3);i++){const a=Math.random()*Math.PI*2,sp=1+Math.random()*2.2;SPP.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,r:1.5+Math.random()*1.8,c:col||'#FFC928'})}if(SPP.length>220)SPP.splice(0,SPP.length-220)}
function knobBind(kn,o){const col=()=>getComputedStyle(kn).getPropertyValue('--zc').trim()||'#FFC928';const draw=n=>{kn.style.setProperty('--a',(n*270-135)+'deg');kn.style.setProperty('--f',(n*75)+'%')};draw(+kn.dataset.v||0);let x0=0,y0=0,n0=0,act=false;
  kn.onpointerdown=e=>{if(e.altKey){o.reset();return}kn.setPointerCapture(e.pointerId);x0=e.clientX;y0=e.clientY;n0=+kn.dataset.v||0;act=true;kn.classList.add('turning');sparks(kn,col(),8)};
  kn.onpointermove=e=>{if(!act)return;const d=((y0-e.clientY)+(e.clientX-x0))/(e.shiftKey?700:170),n=clamp(n0+d,0,1);if(n===+kn.dataset.v)return;kn.dataset.v=n;draw(n);o.change(n,e);sparks(kn,col(),2)};
  kn.onpointerup=kn.onpointercancel=()=>{if(!act)return;act=false;kn.classList.remove('turning');sparks(kn,col(),6);o.end&&o.end()};
  kn.ondblclick=e=>{e.preventDefault();o.entry&&o.entry()};kn.title=(kn.title?kn.title+' · ':'')+'Drag up/down or left/right · Shift = fine · ⌥-click = reset · double-click = type a value';return {draw}}
function instPanel(host,id,kind,pref,reload){const t=T(id);if(!t||t.type!=='inst')return;const Z=ZI[kind],lib=GN().LIB,G=GN().G;const smpIt=G.P.smp&&window.Vault?Vault.items().find(i=>i.id===G.P.smp):null;
  const list=smpIt?Vault.items().filter(i=>i.kind==='oneshot'&&i.cat===smpIt.cat).map(i=>({name:i.name,idea:i.pack,vault:i,P:null})):lib.filter(p=>kindOf({type:'inst',patch:p.name})===kind).sort((a,b)=>(b.cat===Z.cat)-(a.cat===Z.cat));
  if(!smpIt&&Z.cat&&list.length&&!list.some(p=>p.name===String(t.patch||'').replace(/ \*$/,''))){const p=list[0];GN().loadPatch(id,p.P,p.name);GN().emit('tracks')}
  const val=key=>{if(key==='_space')return (GN().G.mix[id]||{}).sendR||0;if(key==='_vinyl'){const f=(T(id).fx||[]).find(x=>x.type==='Zion Dust');return f&&f.on!==false?(f.P.crackle||0):0}return G.P[key]};
  const knob=([key,l,a,b,u,lg])=>{const v=val(key)??a;const n=lg?Math.log(Math.max(a,v)/a)/Math.log(b/a):(v-a)/(b-a);return `<label class="lx-pk2"><span>${l}</span><i class="lx-knob big" data-k="${key}" data-v="${clamp(n,0,1)}"></i><b data-v="${key}">${fmtP(v,u)}</b></label>`};
  const bodyKey=Z.body&&Z.body[0][2]?'wave':'stack';
  host.innerHTML=`<div class="zx-wrap zx-inst" style="--zc:${Z.col}">
   <div class="zx-pbar"><button class="zx-arr" id="${pref}_pv" title="Previous sound">‹</button><button class="zx-pname" id="${pref}_pn" title="All sounds">${esc(T(id).patch||(list[0]||{}).name||kind)}</button><button class="zx-arr" id="${pref}_nx" title="Next sound">›</button><button class="zx-save" id="${pref}_ed" title="Every setting">Edit all</button></div>
   <canvas class="zx-viz" id="${pref}_cv" width="600" height="120"></canvas><div class="zx-idea">${Z.idea}</div>
   ${Z.body&&!G.P.smp?`<div class="zx-chips">${Z.body.map(([n,s2])=>`<button data-body="${s2}" class="${G.P[bodyKey]===s2?'on':''}">${n}</button>`).join('')}</div>`:''}
   <div class="lx-pkgrid">${Z.k.map(knob).join('')}</div></div>`;
  const sp=k=>Z.k.find(q=>q[0]===k);const ping=()=>{const m=kind==='Zion 808'?36:60;GN().noteOn(m,.8);setTimeout(()=>GN().noteOff(m,0,false,true),kind==='Zion 808'?700:500)};
  const setV=(key,v)=>{if(key==='_space'){GN().setMix(id,'sendR',v);return}
    if(key==='_vinyl'){const L=T(id).fx||[];let j=L.findIndex(x=>x.type==='Zion Dust');if(j<0&&v>0){j=GN().addFX(id,'Zion Dust');renderAll()}if(j>=0){GN().setFX(id,j,'crackle',v);GN().setFX(id,j,'hiss',v*.4);GN().setFX(id,j,'wow',v*.45);if(v>0&&L[j]&&L[j].on===false)GN().bypassFX(id,j,false)}return}
    if(key==='decay'&&kind!=='Zion Synth'){G.P.decay=v;G.P.release=Math.max(.12,Math.min(2.5,v*(kind==='Zion 808'?.18:.5)))}else if(key==='glide'){G.P.glide=v;if(kind==='Zion 808'||v>0)G.P.mono=kind==='Zion 808'?true:G.P.mono}else if(key==='l2d'){G.P.l2t='amp';G.P.l2r=G.P.l2r>1?G.P.l2r:4.5;G.P.l2d=v}else if(key==='spread'){G.P.spread=v;G.P.uni=v>.05?2:1;G.P.det=v>.05?6:0}else if(key==='det'){G.P.det=v;if(v>1&&(G.P.uni||1)<2)G.P.uni=3}else if(key==='lay'){G.P.lay=v;if(!G.P.layStack)G.P.layStack='Strings Ensemble'}else if(['cutoff','res','attack','release'].includes(key))GN().setParam(key,v);else G.P[key]=v;
    GN().saveSet&&GN().saveSet();clearTimeout(setV.t);setV.t=setTimeout(()=>GN().saveTracks(),250);const tt=T(id);if(tt&&tt.patch&&!/\*$/.test(tt.patch)){tt.patch+=' *';const p=$(pref+'_pn');if(p)p.textContent=tt.patch}GN().emit('patch',id)};
  host.querySelectorAll('.lx-knob.big').forEach(kn=>{const key=kn.dataset.k,[,lab,a,b,u,lg,step]=sp(key);const lbl=host.querySelector(`[data-v="${key}"]`);const toV=n=>{let v=lg?a*Math.pow(b/a,n):a+n*(b-a);if(step)v=Math.round(v);return v};const toN=v=>lg?Math.log(Math.max(a,v)/a)/Math.log(b/a):(v-a)/(b-a);
    const kb=knobBind(kn,{change:n=>{const v=toV(n);setV(key,v);lbl.textContent=fmtP(v,u)},end:()=>{if(key!=='_space'&&key!=='_vinyl')ping()},reset:()=>{const d=(Z.cat?(list.find(p=>p.name===String(T(id).patch||'').replace(/ \*$/,''))||{}).P:null)||GN().DEF;const v=key[0]==='_'?0:(d[key]??a);setV(key,v);kn.dataset.v=clamp(toN(v),0,1);kb.draw(+kn.dataset.v);lbl.textContent=fmtP(v,u)},
      entry:()=>{const cur=lbl.textContent;const s2=prompt(lab+' (now '+cur+'):',String(cur).replace(/[^\d.\-]/g,''));if(s2==null||s2.trim()==='')return;let v=parseFloat(s2);if(isNaN(v))return;if(u==='Hz'&&/k/i.test(s2))v*=1000;if(u==='s'&&!/s/.test(s2)&&v>20)v/=1000;if(u===''&&v>1)v/=100;v=clamp(v,a,b);setV(key,v);kn.dataset.v=clamp(toN(v),0,1);kb.draw(+kn.dataset.v);lbl.textContent=fmtP(v,u)}})});
  host.querySelectorAll('[data-body]').forEach(b=>b.onclick=()=>{const v=b.dataset.body;G.P[bodyKey]=v;const w=$(bodyKey==='wave'?'gnWave':'gnStack');if(w){w.value=v;w.dispatchEvent(new Event('change'))}GN().saveTracks();host.querySelectorAll('[data-body]').forEach(x=>x.classList.toggle('on',x===b));ping()});
  const load=p=>{if(p.vault){Vault.toSampler(p.vault,id).then(ok=>{if(ok){renderAll();reload(kindOf(T(id)))}});return}GN().loadPatch(id,p.P,p.name);GN().emit('tracks');renderAll();const nk=kindOf(T(id));reload(nk);const m=nk==='Zion 808'?36:60;GN().noteOn(m,.8);setTimeout(()=>GN().noteOff(m,0,false,true),600)};
  const cur=()=>list.findIndex(p=>p.name===String(T(id).patch||'').replace(/ \*$/,''));
  $(pref+'_pv').onclick=()=>{if(!list.length)return;const c=cur();load(list[c<=0?list.length-1:c-1])};$(pref+'_nx').onclick=()=>{if(!list.length)return;load(list[(cur()+1)%list.length])};
  $(pref+'_pn').onclick=()=>{const r=$(pref+'_pn').getBoundingClientRect();menu(r.left,r.bottom+4,list.map(p=>({l:esc(p.name)+` <small>${esc(p.idea)}</small>`,f:()=>load(p)})))};$(pref+'_ed').onclick=()=>synthWin(id);
  const cv=$(pref+'_cv'),x=cv.getContext('2d'),W=cv.width,H=cv.height,lit=new Map();let td=null;
  GN().on_((e,d)=>{if(!document.body.contains(cv))return;if((e==='pbnote'&&d.tid===id)||(e==='note'&&GN().G.armInst===id))lit.set(d.m,performance.now())});
  const frame=()=>{if(!document.body.contains(cv))return;requestAnimationFrame(frame);const P=G.armInst===id?G.P:T(id).P,col=Z.col;x.shadowBlur=0;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#08070f');g.addColorStop(1,'#020403');x.fillStyle=g;x.fillRect(0,0,W,H);
    let lvl=0;try{const b=GN().bus(id),an=b&&(b.a||b.aL);if(an){td=td&&td.length===an.fftSize?td:new Float32Array(an.fftSize);an.getFloatTimeDomainData(td);let s=0;for(let j=0;j<td.length;j+=4)s+=td[j]*td[j];lvl=Math.min(1,Math.sqrt(s/(td.length/4))*4)}}catch(e){}
    if(kind==='Zion 808'){const dec=P.decay||1,pu=P.punch||0,pt=P.pdt||.06,dr=P.drv||0,span=Math.max(1.2,dec*1.6);x.beginPath();for(let j=0;j<=W;j++){const tt=j/W*span,amp=Math.exp(-tt/(dec/2.2));const fq=1+pu*2.5*Math.exp(-tt/pt);const y=H/2-Math.tanh(Math.sin(tt*60*fq)*(1+dr*6))/Math.tanh(1+dr*6)*amp*(H/2-10);j?x.lineTo(j,y):x.moveTo(0,y)}x.shadowColor=col;x.shadowBlur=10+lvl*30;x.lineWidth=2;x.strokeStyle=col;x.stroke();
      x.shadowBlur=0;x.fillStyle='#ffffffaa';x.font='11px ui-monospace,monospace';x.fillText('PUNCH '+Math.round(pu*100)+'%   DRIVE '+Math.round(dr*100)+'%   DECAY '+dec.toFixed(2)+'s'+(P.glide>0?'   GLIDE '+Math.round(P.glide*1000)+'ms':''),10,16)}
    else if(kind==='Zion Synth'){const A=Math.max(.002,P.attack),Dd=P.decay||.3,Sl=P.sustain??1,R=P.release||.5,tot=A+Dd+.6+R,X=s=>s/tot*(W-20)+10,Y=v=>H-12-v*(H-30);x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(A),Y(1));x.lineTo(X(A+Dd),Y(Sl));x.lineTo(X(A+Dd+.6),Y(Sl));x.lineTo(X(tot),Y(0));x.shadowColor=col;x.shadowBlur=10+lvl*30;x.lineWidth=2.5;x.strokeStyle=col;x.stroke();x.shadowBlur=0;
      const fc=P.cutoff||6000;x.beginPath();for(let j=0;j<=W;j++){const f=20*Math.pow(1000,j/W),r=f/fc,mag=1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/Math.max(.5,P.res||1),2)),y=H*.45-clamp(20*Math.log10(mag),-24,12)/24*(H*.35);j?x.lineTo(j,y):x.moveTo(0,y)}x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.2;x.stroke();x.fillStyle='#ffffffaa';x.font='11px ui-monospace,monospace';x.fillText('ENVELOPE   FILTER '+Math.round(fc)+' Hz',10,16)}
    else{const lo=48,hi=84,nW=W/((hi-lo+1)*7/12),now=performance.now();let wx=0;const pos={};for(let m=lo;m<=hi;m++){const b=[1,3,6,8,10].includes(m%12);if(!b){pos[m]=[wx,0];wx+=nW}else pos[m]=[wx-nW*.3,1]}
      for(const pass of [0,1])for(let m=lo;m<=hi;m++){const [px,b]=pos[m];if(b!==pass)continue;const age=lit.has(m)?(now-lit.get(m))/600:9,on=age<1;const w=b?nW*.6:nW-2,h=b?H*.55:H-4;x.fillStyle=on?col:(b?'#0b0f0d':'#1a2420');if(on){x.shadowColor=col;x.shadowBlur=24*(1-age)}x.globalAlpha=on?1-age*.6:1;x.fillRect(px+1,2,w,h);x.globalAlpha=1;x.shadowBlur=0}
      x.fillStyle=col+'33';x.fillRect(0,H-4,W*lvl,4)}};frame()}
function zionInst(id,kind){const t=T(id);if(!t||t.type!=='inst')return;selTrack(id);kind=kind||kindOf(t);const Z=ZI[kind];const wid='lxZI_'+id;const old=$(wid);if(old)old.remove();
  const el=winShell(wid,'☥ '+kind,esc(t.name),'<div class="zx-host"></div>',kind==='Zion Synth'?760:680);if(!el)return;el.classList.add('zx-win');el.style.setProperty('--zc',Z.col);
  const re=nk=>{if(nk!==kind){el.remove();zionInst(id,nk)}else instPanel(el.querySelector('.zx-host'),id,kind,wid,re)};instPanel(el.querySelector('.zx-host'),id,kind,wid,re)}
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
    else{const sn=S.pr.snap,s0=Math.max(0,Math.floor(h.s/sn)*sn),nw={s:s0,len:sn,m:h.m,v:+$('lxVel').value};N.push(nw);GN().ensureRegions(T(GN().G.armInst));S.pr.sel=nw;S.pr.drag={n:nw,mode:'len',s0:h.s,m0:h.m,ns:nw.s,nm:nw.m,nl:nw.len};GN().noteOn(h.m,nw.v);setTimeout(()=>GN().noteOff(h.m,0,false,true),300);changed()}prDraw()});
  PC.addEventListener('pointermove',e=>{const d=S.pr.drag;if(!d)return;const h=hit(e),sn=S.pr.snap;if(d.mode==='move'){d.n.s=Math.max(0,Math.round((d.ns+h.s-d.s0)/sn)*sn);d.n.m=clamp(d.nm+h.m-d.m0,21,108)}else d.n.len=Math.max(sn*.5,Math.round((d.nl+h.s-d.s0)/sn)*sn||sn);prDraw()});
  PC.addEventListener('pointerup',()=>{if(S.pr.drag){S.pr.drag=null;changed()}})}
function prDraw(){if(!PC||!PC.offsetParent)return;const G=GN().G,t=T(G.armInst),bars=Math.max(4,GN().arrBars()+1);$('lxPrName').innerHTML=`Piano Roll · <i style="color:${t?t.col:'#FFC928'}">${esc(t?t.name:'')}</i>`;
  const w=44+bars*S.pr.ppb,h=S.pr.rows*16,dpr=devicePixelRatio||1;PC.width=w*dpr;PC.height=h*dpr;PC.style.width=w+'px';PC.style.height=h+'px';PX.setTransform(dpr,0,0,dpr,0,0);
  for(let r=0;r<S.pr.rows;r++){const m=S.pr.top-r,blk=[1,3,6,8,10].includes(m%12);PX.fillStyle=blk?'#070b09':'#0b120e';PX.fillRect(44,r*16,w-44,16);PX.fillStyle=blk?'#16191a':'#e8e8e1';PX.fillRect(0,r*16,blk?28:44,15);if(m%12===0){PX.fillStyle='#050907';PX.font='600 9px system-ui';PX.fillText(nn(m),3,r*16+12)}}
  for(let b=0;b<=bars*16;b++){const x=44+b/16*S.pr.ppb;PX.fillStyle=b%16===0?'#2f4a3a':b%4===0?'#18281e':'#101a14';PX.fillRect(x,0,1,h);if(b%16===0&&b<bars*16){PX.fillStyle='#8a978d';PX.font='600 10px ui-monospace,monospace';PX.fillText(b/16+1,x+3,10)}}
  G.notes.forEach(n=>{const r=S.pr.top-n.m;if(r<0||r>=S.pr.rows)return;const x=44+n.s/16*S.pr.ppb,wd=Math.max(4,n.len/16*S.pr.ppb-1);PX.fillStyle=velCol(n.v);PX.fillRect(x,r*16+2,wd,12);PX.fillStyle='rgba(0,0,0,.35)';PX.fillRect(x,r*16+12,wd,2);if(n===S.pr.sel){PX.strokeStyle='#fff';PX.lineWidth=1.5;PX.strokeRect(x+.5,r*16+2.5,wd-1,11)}});
  if(G.playing){const x=44+(G.bar*16+Math.max(0,G.step))/16*S.pr.ppb;PX.fillStyle='#FFC928';PX.fillRect(x,0,1.5,h)}}
function changed(){const ti=T(GN().G.armInst);if(ti)GN().ensureRegions(ti,true);GN().saveTracks&&GN().saveTracks();GN().emit('dirty');prDraw();renderArr();inspector()}
function quantizeNotes(){const G=GN().G,sn=S.pr.snap||1;G.notes.forEach(n=>{n.s=Math.round(n.s/sn)*sn;n.len=Math.max(sn,Math.round(n.len/sn)*sn)});changed();emit('quantize');toast('Quantized to 1/'+(16/sn))}
function transpose(d){GN().G.notes.forEach(n=>n.m=clamp(n.m+d,21,108));changed()}
function delNote(){const N=GN().G.notes;if(!S.pr.sel)return;const i=N.indexOf(S.pr.sel);if(i>=0)N.splice(i,1);S.pr.sel=null;changed()}

/* ---------- live redraw + meters (dBFS, peak hold 1.5 s, clip latch) ---------- */
let raf=0;function loop(){cancelAnimationFrame(raf);const tick=()=>{raf=requestAnimationFrame(tick);const w=document.querySelector('.lx-win');if(!w||!w.offsetParent)return;const G=GN().G;if(G.playing){renderArr();if(S.lowerOpen&&S.lower==='piano')prDraw()}meters();fxDraw()};tick()}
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
function renderAll(){const h=$('lxHeads');if(h)h._sig='';renderArr();inspector();toolSync();if(S.lowerOpen&&S.lower==='piano')prDraw();if(S.lowerOpen&&S.lower==='mixer')mixerBuild();if(S.lib)libBuild()}

/* ---------- Logic key commands ---------- */
addEventListener('keydown',e=>{const w=document.querySelector('.lx-win');if(!w||!w.offsetParent)return;const tg=e.target;if((/INPUT|TEXTAREA|SELECT/.test(tg.tagName)&&tg.type!=='range')||tg.isContentEditable)return;if($('lxNewD'))return;
  const g=GN(),G=g.G,k=e.key,K=k.toLowerCase(),cmd=e.metaKey||e.ctrlKey,alt=e.altKey,sh=e.shiftKey;let hit=true;
  if(cmd&&K==='t')split();else if(cmd&&K==='r')repeatR();else if(cmd&&K==='c'&&S.reg)copyR();else if(cmd&&K==='x'&&S.reg){copyR();delR()}else if(cmd&&K==='v')pasteR();else if(cmd&&alt&&K==='n')newDialog();else if(cmd&&alt&&sh&&K==='d')dup(true);else if(cmd&&K==='d')dup(false);else if(cmd&&(k==='Backspace'||k==='Delete'))del();else if(e.ctrlKey&&K==='m'&&S.reg){const r=selReg();if(r){GN().setRegion(S.reg.tid,r.id,'mute',!r.mute);renderAll()}}else if(cmd&&K==='z')undo();
  else if(cmd&&K==='k'){const kb=$('lxKb');kb.hidden=!kb.hidden;S.keysOn=!kb.hidden;st('lx_keys',S.keysOn?'1':'0')}else if(cmd&&k==='ArrowRight')zoom(1.25);else if(cmd&&k==='ArrowLeft')zoom(.8);else if(cmd&&k==='ArrowDown')zoomV(1.2);else if(cmd&&k==='ArrowUp')zoomV(.83);else if(cmd)hit=false;
  else if(sh&&k==='Enter')rename(S.sel);
  else if(k===' '){G.playing?g.stop():g.play()}else if(k==='Enter'){if(G.playing)g.stop();g.goBar(0)}
  else if(K==='r'&&!sh)g.toggleRec();else if(K==='c')g.setCycle(!G.cyc.on),renderArr();else if(K==='k')g.toggleClick();
  else if(k==='`'){S.catch=!S.catch;st('lx_catch',S.catch?'1':'0');syncCatch();toast(S.catch?'Catch playhead ON: the map follows':'Catch playhead OFF')}else if(K==='z'&&!cmd){zoomFit()}else if(k===','){g.goBar(Math.max(0,G.from-1));renderArr()}else if(k==='.'){g.goBar(G.from+1);renderArr()}
  else if(k==='f'&&!cmd&&window.Vault)Vault.open();else if(K==='x')lower('mixer');else if(K==='b')lower('smart');else if(K==='e'){S.lowerOpen=!S.lowerOpen;st('lx_lowerOpen',S.lowerOpen?'1':'0');layout()}
  else if(k==='p')lower('piano');else if(k==='P')lower('step');else if(K==='o')lower('loops');else if(K==='j')lower('jam');else if(k==='L')lower('light');else if(k==='l')loopR();
  else if(K==='y')toggle('lib');else if(K==='i')toggle('insp');
  else if(K==='m'){g.setMix(S.sel,'mute',!G.mix[S.sel].mute);renderArr();mixerSync()}else if(K==='s'){g.setMix(S.sel,'solo',!G.mix[S.sel].solo);renderArr();mixerSync()}
  else if(k==='ArrowUp'||k==='ArrowDown'){const TS=tracks(),i=TS.findIndex(t=>t.id===S.sel);selTrack(TS[clamp(i+(k==='ArrowUp'?-1:1),0,TS.length-1)].id)}
  else if(K==='q')quantizeNotes();else if((k==='Backspace'||k==='Delete')&&S.lowerOpen&&S.lower==='piano'&&S.pr.sel)delNote();else if((k==='Backspace'||k==='Delete')&&S.reg)delR();else if((k==='Backspace'||k==='Delete')&&S.pr.sel)delNote();
  else hit=false;if(hit){e.preventDefault();emit('key',k)}});

function classicBtn(){if(S.on||$('lxBack'))return;const bar=document.querySelector('#genesisRoot .gn-bar');if(!bar)return;const b=document.createElement('button');b.id='lxBack';b.className='gn-btn gn-teach';b.textContent='🎛 Studio view';b.title='Logic-style production screen';b.onclick=()=>{st('lx_on','1');location.reload()};bar.appendChild(b)}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='built')setTimeout(()=>{build();classicBtn()},0)});if(g.G.built){build();classicBtn()}}
window.Studio={workbench,zionInst,insWin,reveal,lower,toggle,select:selTrack,newDialog,dup,del,undo,libLoad,synthWin,state:()=>({on:S.on,lib:S.lib,insp:S.insp,lower:S.lower,lowerOpen:S.lowerOpen,sel:S.sel}),enable:()=>{st('lx_on','1');location.reload()}};
hook();
})();
