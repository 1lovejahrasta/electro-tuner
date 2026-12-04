/* ============================================================
   ZION SOUND VAULT · your own sample packs inside Electro Tuner
   Import a folder (indexed in place, e.g. on your SSD) or a .zip
   (unzipped right here). Auto-tags type, BPM and key from names.
   One-shots → drum pads or a playable sampler. Loops → song track.
   Nothing is uploaded anywhere: files stay on your computer.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GN=()=>window.Genesis;
const AUDIO=/\.(wav|wave|aif|aiff|mp3|m4a|flac|ogg)$/i,MIDI=/\.midi?$/i;
/* ---------- storage ---------- */
let DB=null;
function db(){if(DB)return Promise.resolve(DB);return new Promise((res,rej)=>{const r=indexedDB.open('zion-vault',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('items',{keyPath:'id'});d.createObjectStore('roots');d.createObjectStore('blobs')};r.onsuccess=()=>{DB=r.result;res(DB)};r.onerror=()=>rej(r.error)})}
const tx=(st,mode,fn)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction(st,mode),s=t.objectStore(st);let out;Promise.resolve(fn(s)).then(v=>out=v);t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error)}));
const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const getAll=()=>tx('items','readonly',s=>req(s.getAll()));
const putItems=L=>tx('items','readwrite',s=>{L.forEach(i=>s.put(i))});
const getRoot=k=>tx('roots','readonly',s=>req(s.get(k)));
const putRoot=(k,h)=>tx('roots','readwrite',s=>{s.put(h,k)});
const allRoots=()=>tx('roots','readonly',s=>Promise.all([req(s.getAllKeys()),req(s.getAll())]).then(([k,v])=>k.map((x,i)=>[x,v[i]])));
const putBlob=(k,b)=>tx('blobs','readwrite',s=>{s.put(b,k)});
const getBlob=k=>tx('blobs','readonly',s=>req(s.get(k)));
let ITEMS=[];const ready=getAll().then(L=>{ITEMS=L||[];return ITEMS}).catch(()=>ITEMS);
/* ---------- auto-tagging from file and folder names ---------- */
const CATS=[['808','808s & Bass',/\b808s?\b|sub ?bass|\bbass\b|\breese/],['kick','Kicks',/\bkick|\bkik\b|\bbd\b/],['snare','Snares',/\bsnare|\bsnr\b|\bsd\b/],['clap','Claps',/\bclap/],['hat','Hi-Hats',/hi-?hat|\bhh\b|\bhat|\bclosed|\bopen ?hat|\boh\b|\bch\b/],
 ['perc','Percussion',/\bperc|\brim|\bshaker|\btamb|\bconga|\bbongo|\bclave|\bcowbell|\btom\b|\btoms\b|\bsnap/],['cymbal','Cymbals',/\bcrash|\bride|\bcymbal/],['vox','Vocals',/\bvox|\bvocal|\bchant|\bvoice|\bad-?lib/],
 ['piano','Piano & Keys',/\bpiano|\bkeys\b|\brhodes|\bep\b|\borgan|\bwurl/],['guitar','Guitar',/\bguitar|\bgtr\b|\bacoustic/],['synth','Synths & Leads',/\bsynth|\blead|\bpluck|\barp\b|\bbell/],['pad','Pads & Atmos',/\bpad\b|\bpads\b|\batmos|\bambient|\btexture|\bdrone/],
 ['fx','FX',/\bfx\b|\briser|\bsweep|\bimpact|\btransition|\bnoise|\bvinyl/],['drumloop','Drum Loops',/drum ?loop|\bbreak|\btop ?loop|\bgroove/],['melody','Melodies & Loops',/\bmelod|\bloop|\bchord|\bprogression|\bsample\b/]];
const CATNAME=Object.fromEntries(CATS.map(c=>[c[0],c[1]]));CATNAME.other='Other';CATNAME.midi='MIDI';
const KEYRX=/(?:^|[\s_\-\(\[])([A-G])([#♯b♭]?)\s?(maj(?:or)?|min(?:or)?|m(?![a-z]))?(?=$|[\s_\-\)\]\.])/i;
function tag(path){const parts=path.split('/'),file=parts[parts.length-1],name=file.replace(/\.[^.]+$/,''),low=(parts.slice(-3).join(' ')+' ').toLowerCase().replace(/[_\.]/g,' ');
  const isMidi=MIDI.test(file);let cat='other';for(const [k,,rx] of CATS)if(rx.test(low)){cat=k;break}
  const bm=name.match(/(\d{2,3})\s?-?bpm|bpm\s?-?(\d{2,3})/i)||name.match(/(?:^|[\s_\-])(\d{2,3})(?=[\s_\-]|$)/);let bpm=bm?+(bm[1]||bm[2]):0;if(bpm<55||bpm>200)bpm=0;
  const km=name.replace(/(\d{2,3})\s?bpm/i,'').match(KEYRX);let key='';if(km){key=km[1].toUpperCase()+(km[2]?(km[2]==='b'||km[2]==='♭'?'♭':'♯'):'')+(km[3]&&/^m(in)?/i.test(km[3])&&!/^maj/i.test(km[3])?'m':'')}
  const loop=!isMidi&&(bpm>0||/loop|melod|progression|break|groove/.test(low))&&!['kick','snare','clap','hat','cymbal'].includes(cat);
  if(isMidi)cat='midi';else if(loop&&['other','piano','guitar','synth'].includes(cat)&&/loop|melod/.test(low))cat='melody';
  return {name,cat,kind:isMidi?'midi':loop?'loop':'oneshot',bpm,key}}
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function keyRoot(key,base){if(!key)return null;const n=NOTE[key[0]];if(n==null)return null;const acc=key[1]==='♯'?1:key[1]==='♭'?-1:0;return base+((n+acc+12)%12)}
/* ---------- minimal ZIP reader (stored + deflate) ---------- */
async function unzip(file,onEntry,onProgress){const len=file.size,tail=await file.slice(Math.max(0,len-66000),len).arrayBuffer(),tv=new DataView(tail);let eo=-1;for(let i=tail.byteLength-22;i>=0;i--)if(tv.getUint32(i,true)===0x06054b50){eo=i;break}if(eo<0)throw new Error('Not a zip file');
  let count=tv.getUint16(eo+10,true),cdSize=tv.getUint32(eo+12,true),cdOff=tv.getUint32(eo+16,true);
  const cd=new DataView(await file.slice(cdOff,cdOff+cdSize).arrayBuffer());let p=0;const dec=new TextDecoder();const ents=[];
  for(let n=0;n<count&&p<cd.byteLength;n++){if(cd.getUint32(p,true)!==0x02014b50)break;const meth=cd.getUint16(p+10,true),csz=cd.getUint32(p+20,true),usz=cd.getUint32(p+24,true),nl=cd.getUint16(p+28,true),xl=cd.getUint16(p+30,true),cl=cd.getUint16(p+32,true),lo=cd.getUint32(p+42,true);
    const name=dec.decode(new Uint8Array(cd.buffer,cd.byteOffset+p+46,nl));ents.push({name,meth,csz,usz,lo});p+=46+nl+xl+cl}
  let i=0;for(const e of ents){i++;if(/\/$/.test(e.name)||/__MACOSX|(^|\/)\._|\.DS_Store/.test(e.name)||!(AUDIO.test(e.name)||MIDI.test(e.name)||/license|readme/i.test(e.name))){continue}
    const lh=new DataView(await file.slice(e.lo,e.lo+30).arrayBuffer());const ds=e.lo+30+lh.getUint16(26,true)+lh.getUint16(28,true);const raw=file.slice(ds,ds+e.csz);let blob;
    if(e.meth===0)blob=raw;else if(e.meth===8){const st=raw.stream().pipeThrough(new DecompressionStream('deflate-raw'));blob=await new Response(st).blob()}else continue;
    await onEntry(e.name,blob);onProgress&&onProgress(i,ents.length)}}
/* ---------- folders ---------- */
async function perm(h,write){const o={mode:write?'readwrite':'read'};if((await h.queryPermission(o))==='granted')return true;try{return (await h.requestPermission(o))==='granted'}catch(e){return false}}
async function walk(dir,base,out,prog){for await(const [name,h] of dir.entries()){if(name.startsWith('.')||name==='__MACOSX')continue;const path=base?base+'/'+name:name;if(h.kind==='directory')await walk(h,path,out,prog);else if(AUDIO.test(name)||MIDI.test(name)){out.push(path);if(out.length%50===0)prog&&prog(out.length)}}return out}
async function fileAt(dir,path){const parts=path.split('/');let d=dir;for(let i=0;i<parts.length-1;i++)d=await d.getDirectoryHandle(parts[i]);return (await d.getFileHandle(parts[parts.length-1])).getFile()}
async function writeAt(dir,path,blob){const parts=path.split('/').filter(x=>x&&x!=='.'&&x!=='..');let d=dir;for(let i=0;i<parts.length-1;i++)d=await d.getDirectoryHandle(parts[i],{create:true});const fh=await d.getFileHandle(parts[parts.length-1],{create:true});const w=await fh.createWritable();await w.write(blob);await w.close()}
const hasFS=()=>typeof window.showDirectoryPicker==='function';
const rid=()=>Math.random().toString(36).slice(2,9);
function mkItem(rootKey,path,pack,extra){const t=tag(path);return Object.assign({id:rootKey+':'+path,root:rootKey,path,pack},t,extra||{})}
async function indexFolder(h,status){const key='dir:'+h.name+':'+rid();await putRoot(key,h);status&&status('Scanning '+h.name+'…');const paths=await walk(h,'',[],n=>status&&status('Scanning '+h.name+'… '+n+' sounds'));
  const top=new Set(paths.map(p=>p.split('/')[0]));const L=paths.map(p=>mkItem(key,p,top.size>1&&p.includes('/')?p.split('/')[0]:h.name));await putItems(L);ITEMS=ITEMS.filter(i=>i.root!==key).concat(L);return L.length}
async function importFolder(status){if(!hasFS()){return importFilesFallback(status,true)}let h;try{h=await window.showDirectoryPicker({id:'zionvault',mode:'read'})}catch(e){return 0}return indexFolder(h,status)}
async function importZips(status){const files=await pickFiles('.zip,application/zip',true);if(!files.length)return 0;let dest=null;
  if(hasFS()){alert('Choose where to unzip the sounds.\n\nTip: pick a folder on your SSD, for example "Electro Tuner Sounds". Electro Tuner will remember it.');try{dest=await window.showDirectoryPicker({id:'zionvaultdest',mode:'readwrite'})}catch(e){return 0}}
  let total=0;for(const f of files){const pack=f.name.replace(/\.zip$/i,'');status&&status('Unzipping '+pack+'…');
    if(dest){const sub=await dest.getDirectoryHandle(pack,{create:true});await unzip(f,async(name,blob)=>{await writeAt(sub,name,blob)},(i,n)=>status&&status('Unzipping '+pack+'… '+Math.round(i/n*100)+'%'));total+=await indexFolder(sub,status)}
    else{const key='mem:'+pack+':'+rid();const L=[];await unzip(f,async(name,blob)=>{if(!(AUDIO.test(name)||MIDI.test(name)))return;if(blob.size>25e6)return;const it=mkItem(key,name,pack,{blob:1});await putBlob(it.id,blob);L.push(it)},(i,n)=>status&&status('Unzipping '+pack+'… '+Math.round(i/n*100)+'%'));await putItems(L);ITEMS=ITEMS.concat(L);total+=L.length}}
  return total}
async function importFilesFallback(status,folder){const files=await pickFiles('audio/*,.wav,.aif,.aiff,.mp3,.m4a,.flac,.mid',true,folder);if(!files.length)return 0;const key='mem:files:'+rid();const L=[];let i=0;
  for(const f of files){i++;const path=f.webkitRelativePath||f.name;if(!(AUDIO.test(path)||MIDI.test(path)))continue;if(f.size>25e6)continue;const it=mkItem(key,path,(f.webkitRelativePath||'').split('/')[0]||'My Sounds',{blob:1});await putBlob(it.id,f);L.push(it);if(i%20===0)status&&status('Saving '+i+'/'+files.length)}
  await putItems(L);ITEMS=ITEMS.concat(L);return L.length}
function pickFiles(accept,multi,folder){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.multiple=!!multi;if(folder)i.webkitdirectory=true;i.onchange=()=>res([...i.files]);i.oncancel=()=>res([]);i.click()})}
const NEEDS=new Set();
async function getFile(it){if(it.blob){const b=await getBlob(it.id);if(!b)throw new Error('missing');return new File([b],it.path.split('/').pop())}
  const h=await getRoot(it.root);if(!h)throw new Error('missing folder');if((await h.queryPermission({mode:'read'}))!=='granted'){NEEDS.add(it.root);if(!(await perm(h,false)))throw new Error('permission')}NEEDS.delete(it.root);return fileAt(h,it.path)}
const BUF=new Map();
async function getBuffer(it){if(BUF.has(it.id))return BUF.get(it.id);const f=await getFile(it);const ab=await f.arrayBuffer();const c=GN().ctx();const b=await c.decodeAudioData(ab);BUF.set(it.id,b);if(BUF.size>60)BUF.delete(BUF.keys().next().value);return b}
/* pitch detection (autocorrelation) for one-shots without a key in the name */
function detectRoot(buf){const sr=buf.sampleRate,d=buf.getChannelData(0);let st=0,pk=0;for(let i=0;i<Math.min(d.length,sr*.3);i++)if(Math.abs(d[i])>pk){pk=Math.abs(d[i]);st=i}st=Math.min(d.length-1,st+Math.floor(sr*.03));const N=Math.min(Math.floor(sr*.25),d.length-st);if(N<2048)return null;
  const minL=Math.floor(sr/1200),maxL=Math.floor(sr/28);let best=0,bl=0;for(let L=minL;L<=maxL;L++){let s=0;for(let i=0;i<N-L;i+=2)s+=d[st+i]*d[st+i+L];if(s>best){best=s;bl=L}}if(!bl)return null;const f=sr/bl;return Math.round(69+12*Math.log2(f/440))}
/* ---------- actions ---------- */
let PREV=null;
async function preview(it,btn){try{if(PREV){try{PREV.stop()}catch(e){}PREV=null}const b=await getBuffer(it);const c=GN().ctx();if(c.state==='suspended')c.resume();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.9;s.connect(g);g.connect(c.destination);s.start();PREV=s;if(btn){btn.classList.add('on');s.onended=()=>btn.classList.remove('on')}}catch(e){vaultMsg(e.message==='permission'?'Click "Reconnect" so Electro Tuner can open that folder again.':'That file could not be played.')}}
async function toPad(it,i){try{const f=await getFile(it);await GN().loadPad(i,f);GN().playPad(i,.9);return true}catch(e){vaultMsg('Could not load that sound on a pad.');return false}}
async function toSampler(it,tid){const t=GN().track(tid);if(!t||t.type!=='inst'){vaultMsg('Select an instrument track first (or make one with ＋).');return false}
  try{const b=await getBuffer(it);GN().loadSample(it.id,b);let root=keyRoot(it.key,it.cat==='808'?24:48);if(root==null){const r=detectRoot(b);root=r!=null?r:(it.cat==='808'?36:60)}
    const is808=it.cat==='808',P=Object.assign({},GN().DEF,is808?{mono:true,glide:.06,attack:.002,decay:Math.min(4,b.duration),sustain:0,release:.25,cutoff:9000,punch:.15,drv:.1}:{attack:.003,decay:Math.max(.3,b.duration),sustain:it.kind==='loop'?1:.6,release:.4,cutoff:16000},{smp:it.id,sroot:root,sname:it.name,sloop:0});
    GN().loadPatch(tid,P,it.name);GN().emit('tracks');const m=is808?36:60;GN().noteOn(m,.85);setTimeout(()=>GN().noteOff(m,0,false,true),700);return true}catch(e){vaultMsg(e.message==='permission'?'Click "Reconnect" first.':'That file could not be loaded.');return false}}
async function toSong(it){try{const f=await getFile(it);const bi=$('gnSongBpm');if(bi&&it.bpm)bi.value=it.bpm;await GN().loadSong(f);GN().emit('tracks');return true}catch(e){vaultMsg('Could not load that loop.');return false}}
/* restore samplers saved in tracks after a reload */
async function restoreSamplers(){await ready;const ids=new Set();(GN().tracks()||[]).forEach(t=>{if(t.type==='inst'&&t.P&&t.P.smp)ids.add(t.P.smp)});const G=GN().G;if(G.P&&G.P.smp)ids.add(G.P.smp);
  for(const id of ids){const it=ITEMS.find(i=>i.id===id);if(!it)continue;try{const h=it.blob?null:await getRoot(it.root);if(h&&(await h.queryPermission({mode:'read'}))!=='granted'){NEEDS.add(it.root);continue}GN().loadSample(id,await getBuffer(it))}catch(e){}}if(NEEDS.size)vaultMsg('Your Sound Vault folder needs one click: open 🗃 Sound Vault → Reconnect.')}
async function reconnect(){const R=await allRoots();let ok=0;for(const [k,h] of R){if(!h||!h.queryPermission)continue;if(await perm(h,false)){ok++;NEEDS.delete(k)}}await restoreSamplers();return ok}
/* ---------- UI ---------- */
function vaultMsg(t){const s=$('zvStatus');if(s){s.textContent=t;s.classList.add('on');clearTimeout(s._t);s._t=setTimeout(()=>s.classList.remove('on'),6000)}else{try{const el=document.createElement('div');el.className='zv-toast';el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),5000)}catch(e){}}}
const F={q:'',cat:'all',kind:'all',pack:'all'};
async function open(){await ready;let el=$('zvWin');if(el){el.remove();return}el=document.createElement('div');el.id='zvWin';el.className='zv';
  el.innerHTML=`<div class="zv-card"><div class="zv-h"><span class="zv-ic">🗃</span><div><small>YOUR SOUNDS</small><b>Sound Vault</b></div><span style="flex:1"></span>
    <button class="gn-btn sm" id="zvFolder" title="Index a folder of sounds where it is (your SSD, Downloads…)">📁 Add folder</button><button class="gn-btn sm" id="zvZip" title="Unzip downloaded sample packs">🗜 Add .zip packs</button><button class="gn-btn sm" id="zvRe" title="Allow access to your folders again after a restart">🔌 Reconnect</button><button class="gn-btn sm" id="zvX">✕</button></div>
   <div class="zv-status" id="zvStatus"></div>
   <div class="zv-body"><aside class="zv-side" id="zvSide"></aside><section class="zv-main"><div class="zv-tools"><input id="zvQ" placeholder="Search: 808, piano, 90 bpm, F#m…" value="${esc(F.q)}"><div class="zv-kinds" id="zvKinds"></div></div><div class="zv-list" id="zvList"></div>
    <div class="zv-foot" id="zvFoot"></div></section></div></div>`;
  document.body.appendChild(el);el.onclick=e=>{if(e.target===el)el.remove()};$('zvX').onclick=()=>el.remove();
  const status=t=>{const s=$('zvStatus');if(s){s.textContent=t;s.classList.add('on')}};const done=n=>{const s=$('zvStatus');if(s){s.textContent=n?`Added ${n} sounds ✓`:'Nothing new was added.';clearTimeout(s._t);s._t=setTimeout(()=>s.classList.remove('on'),5000)}render()};
  $('zvFolder').onclick=async()=>{try{done(await importFolder(status))}catch(e){status('Could not read that folder: '+e.message)}};
  $('zvZip').onclick=async()=>{try{done(await importZips(status))}catch(e){status('Could not unzip: '+e.message)}};
  $('zvRe').onclick=async()=>{const n=await reconnect();status(n?'Folders connected ✓':'No folders to reconnect yet.');render()};
  const qi=$('zvQ');qi.oninput=()=>{F.q=qi.value;render()};render()}
function render(){const side=$('zvSide'),list=$('zvList');if(!side||!list)return;const packs={},cats={};ITEMS.forEach(i=>{packs[i.pack]=(packs[i.pack]||0)+1;cats[i.cat]=(cats[i.cat]||0)+1});
  side.innerHTML=`<div class="zv-sh">Type</div><button data-cat="all" class="${F.cat==='all'?'on':''}">All sounds <i>${ITEMS.length}</i></button>${Object.keys(CATNAME).filter(k=>cats[k]).map(k=>`<button data-cat="${k}" class="${F.cat===k?'on':''}">${esc(CATNAME[k])} <i>${cats[k]}</i></button>`).join('')}
   <div class="zv-sh">Packs</div><button data-pack="all" class="${F.pack==='all'?'on':''}">All packs</button>${Object.keys(packs).sort().map(p=>`<button data-pack="${esc(p)}" class="${F.pack===p?'on':''}">${esc(p)} <i>${packs[p]}</i></button>`).join('')}`;
  side.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{F.cat=b.dataset.cat;render()});side.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{F.pack=b.dataset.pack;render()});
  $('zvKinds').innerHTML=[['all','All'],['oneshot','One-shots'],['loop','Loops'],['midi','MIDI']].map(([k,n])=>`<button data-k="${k}" class="${F.kind===k?'on':''}">${n}</button>`).join('');$('zvKinds').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{F.kind=b.dataset.k;render()});
  const words=F.q.toLowerCase().split(/\s+/).filter(Boolean);
  const show=ITEMS.filter(i=>(F.cat==='all'||i.cat===F.cat)&&(F.kind==='all'||i.kind===F.kind)&&(F.pack==='all'||i.pack===F.pack)&&words.every(w=>(i.name+' '+i.pack+' '+CATNAME[i.cat]+' '+(i.bpm?i.bpm+' bpm':'')+' '+i.key+' '+i.path).toLowerCase().includes(w)));
  const sel=window.Studio&&Studio.state?Studio.state().sel:null,st=sel&&GN().track(sel);
  if(!ITEMS.length){list.innerHTML=`<div class="zv-empty"><b>Your Sound Vault is empty.</b><br><br>1. Download free packs (for example from AngelicVibes).<br>2. Click <b>🗜 Add .zip packs</b> and pick the .zip files, or <b>📁 Add folder</b> if you already unzipped them.<br>3. Everything gets sorted for you: 808s, kicks, snares, pianos, loops (with BPM and key).<br><br>The sounds stay on your computer. Nothing is uploaded.</div>`;$('zvFoot').textContent='';return}
  const N=Math.min(show.length,400);list.innerHTML=show.slice(0,N).map((i,j)=>`<div class="zv-row" draggable="true" data-j="${j}"><button class="zv-play" data-play="${j}" title="Listen">▶</button><div class="zv-n"><b>${esc(i.name)}</b><small>${esc(CATNAME[i.cat]||'')} · ${esc(i.pack)}</small></div>
    <span class="zv-tag">${i.bpm?i.bpm+' bpm':''}</span><span class="zv-tag k">${esc(i.key||'')}</span>
    ${i.kind==='midi'?'<span class="zv-tag">MIDI</span>':`<button class="gn-btn sm" data-pad="${j}" title="Put on a drum pad">→ Pad</button><button class="gn-btn sm" data-smp="${j}" title="Play it on the keyboard as an instrument">→ Play it</button>${i.kind==='loop'?`<button class="gn-btn sm" data-song="${j}" title="Put this loop on the My Song track">→ Song</button>`:''}`}</div>`).join('');
  $('zvFoot').innerHTML=`${show.length} sounds${show.length>N?` (showing the first ${N}, search to narrow down)`:''} · Selected track: <b>${esc(st?st.name:'none')}</b>`;
  list.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>preview(show[+b.dataset.play],b));
  list.querySelectorAll('[data-smp]').forEach(b=>b.onclick=async()=>{const s2=window.Studio&&Studio.state().sel;const t=s2&&GN().track(s2);let tid=t&&t.type==='inst'?t.id:(GN().tracks().find(x=>x.type==='inst')||{}).id;if(!tid){vaultMsg('Make an instrument track first (＋ in Tracks).');return}if(await toSampler(show[+b.dataset.smp],tid))vaultMsg('Loaded on "'+GN().track(tid).name+'". Play your keyboard ✓')});
  list.querySelectorAll('[data-song]').forEach(b=>b.onclick=async()=>{if(await toSong(show[+b.dataset.song]))vaultMsg('Loop is on the My Song track ✓')});
  list.querySelectorAll('[data-pad]').forEach(b=>b.onclick=e=>{const it=show[+b.dataset.pad],names=(GN().pads||[]).map((p,i)=>(i+1)+' · '+(p&&p.name||'Pad'));const r=b.getBoundingClientRect();padMenu(r,names,async i=>{if(await toPad(it,i))vaultMsg('"'+it.name+'" is on pad '+(i+1)+' ✓')})});
  list.querySelectorAll('.zv-row').forEach(r=>r.ondragstart=e=>{const it=show[+r.dataset.j];e.dataTransfer.setData('text/zion-vault',it.id);e.dataTransfer.effectAllowed='copy'})}
function padMenu(r,names,cb){let m=$('zvPad');if(m)m.remove();m=document.createElement('div');m.id='zvPad';m.className='zv-padm';m.innerHTML=names.map((n,i)=>`<button data-i="${i}">${esc(n)}</button>`).join('');document.body.appendChild(m);m.style.left=Math.min(innerWidth-260,r.left)+'px';m.style.top=Math.min(innerHeight-300,r.bottom+4)+'px';m.querySelectorAll('button').forEach(b=>b.onclick=()=>{m.remove();cb(+b.dataset.i)});setTimeout(()=>addEventListener('pointerdown',function f(e){if(!m.contains(e.target)){m.remove();removeEventListener('pointerdown',f)}}),0)}
/* drop a vault sound onto a drum pad anywhere in the app */
addEventListener('dragover',e=>{if([...(e.dataTransfer&&e.dataTransfer.types||[])].includes('text/zion-vault')&&e.target.closest&&e.target.closest('.wb-pad,.gn-pad'))e.preventDefault()});
addEventListener('drop',async e=>{const id=e.dataTransfer&&e.dataTransfer.getData('text/zion-vault');if(!id)return;const pad=e.target.closest&&e.target.closest('.wb-pad,.gn-pad');if(!pad)return;e.preventDefault();const it=ITEMS.find(i=>i.id===id);const i=+(pad.dataset.i??[...pad.parentElement.children].indexOf(pad));if(it&&i>=0&&await toPad(it,i))vaultMsg('"'+it.name+'" is on pad '+(i+1)+' ✓')});
setTimeout(()=>{if(window.Genesis&&GN().audio)restoreSamplers().catch(()=>{})},2500);
window.Vault={open,ready,items:()=>ITEMS,tag,keyRoot,detectRoot,unzip,importZips,importFolder,toPad,toSampler,toSong,preview,getFile,getBuffer,reconnect,_putItems:putItems,_putBlob:putBlob,CATNAME};
})();
