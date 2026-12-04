/* ============================================================
   ZION PROJECTS · real folders on your computer, like Logic.
   You choose ONE home folder once ("Electro Tuner Projects").
   Every project is its own folder inside it:
     My Song/
       My Song.zion.json      ← the project (tempo, beat, synth, keys, pads)
       Audio Files/           ← your pad sounds and song
       MIDI/  Bounces/  Stems/  Resonance/
   Every export goes into the right sub-folder automatically.
   On phones without folder access, projects save and open as one .zip.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const GN=()=>window.Genesis;
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CAN=!!window.showDirectoryPicker;
const SUBS=['Audio Files','MIDI','Bounces','Stems','Resonance'];
const P={root:null,dir:null,name:st('zp_name')||'',dirty:false,saving:false,auto:st('zp_auto')!=='0',last:null,msg:''};

/* remember folder handles between visits */
function hdb(){return new Promise((res,rej)=>{const r=indexedDB.open('zion-projects',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function hput(k,v){const d=await hdb();return new Promise(r=>{const t=d.transaction('h','readwrite');t.objectStore('h').put(v,k);t.oncomplete=r})}
async function hget(k){const d=await hdb();return new Promise(r=>{const q=d.transaction('h').objectStore('h').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}
async function allowed(h,ask){if(!h)return false;const o={mode:'readwrite'};if(await h.queryPermission(o)==='granted')return true;if(!ask)return false;try{return await h.requestPermission(o)==='granted'}catch(e){return false}}

async function subdir(base,path){let d=base;for(const part of path.split('/').filter(Boolean))d=await d.getDirectoryHandle(part,{create:true});return d}
async function writeIn(base,path,name,data){const d=await subdir(base,path);const f=await d.getFileHandle(name,{create:true});const w=await f.createWritable();await w.write(data);await w.close()}
async function readIn(base,path){const parts=path.split('/').filter(Boolean),name=parts.pop();let d=base;for(const p of parts)d=await d.getDirectoryHandle(p);const f=await (await d.getFileHandle(name)).getFile();return f.arrayBuffer()}
const clean=n=>String(n).replace(/[\\/:*?"<>|]/g,'').trim().slice(0,60)||'Untitled';

/* ---------- desktop: folders ---------- */
async function chooseRoot(){try{const h=await showDirectoryPicker({id:'zion-projects',mode:'readwrite',startIn:'music'});P.root=h;await hput('root',h);say(`Home folder set: <b>${esc(h.name)}</b>. New projects go inside it.`);render();return h}catch(e){return null}}
async function needRoot(){if(P.root&&await allowed(P.root,true))return P.root;const h=await hget('root');if(h&&await allowed(h,true)){P.root=h;return h}return chooseRoot()}
async function newProject(){const name=clean(prompt('Name your new project:','Jah Rasta Session '+GN().stamp().slice(0,10))||'');if(!name)return;
  if(CAN){const root=await needRoot();if(!root)return;let dir;try{await root.getDirectoryHandle(name);if(!confirm(`A project called "${name}" already exists. Open it instead?`))return;return openDir(await root.getDirectoryHandle(name))}catch(e){}
    dir=await root.getDirectoryHandle(name,{create:true});for(const s of SUBS)await dir.getDirectoryHandle(s,{create:true});P.dir=dir;await hput('dir',dir)}
  P.name=name;st('zp_name',name);await save(true);say(`New project <b>${esc(name)}</b> created${CAN?` in ${esc(P.root.name)}`:''}. Everything you make now is saved there.`)}
async function save(quiet){if(P.saving)return;if(!P.name){return newProject()}P.saving=true;render();
  try{const {json,banks,song}=await GN().projState();json.name=P.name;const files=[];
    for(const [b,arr] of Object.entries(banks))for(let i=0;i<arr.length;i++)if(arr[i])files.push([json.pads[b][i].file,await GN().abToWav(arr[i].ab)]);
    if(song&&song.ab&&json.song)files.push([json.song.file,await GN().abToWav(song.ab)]);
    let J=[];try{J=JSON.parse(st('rl_journal')||'[]')}catch(e){}
    const pj=new TextEncoder().encode(JSON.stringify(json,null,1));
    if(CAN&&!P.dir){P.saving=false;return newProject()}
    if(CAN&&!(await allowed(P.dir,!quiet))){say('Tap 💾 Save once to let Electro Tuner write to your project folder.');return}
    if(CAN){await writeIn(P.dir,'',P.name+'.zion.json',pj);for(const [path,data] of files){const parts=path.split('/'),nm=parts.pop();await writeIn(P.dir,parts.join('/'),nm,data)}
      if(J.length)await writeIn(P.dir,'Resonance','Discovery Journal.json',JSON.stringify(J,null,1));}
    else{const z=[[P.name+'/'+P.name+'.zion.json',pj],...files.map(([p,d])=>[P.name+'/'+p,d])];if(J.length)z.push([P.name+'/Resonance/Discovery Journal.json',new TextEncoder().encode(JSON.stringify(J,null,1))]);
      const blob=GN()._zip(z.map(([name,data])=>({name,data})));const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=P.name+'.zionproject.zip';document.body.appendChild(a);a.click();a.remove()}
    P.dirty=false;P.last=new Date();if(!quiet)say(`Saved <b>${esc(P.name)}</b>${CAN&&P.dir?'':' as a .zip in your Downloads'}.`)}
  catch(e){say('Save failed: '+esc(e.message||e))}finally{P.saving=false;render()}}
async function openProject(){
  if(CAN){const root=await needRoot();if(!root)return;const list=[];for await (const [n,h] of root.entries())if(h.kind==='directory'){try{await h.getFileHandle(n+'.zion.json');list.push(h)}catch(e){try{for await (const [f] of h.entries())if(f.endsWith('.zion.json')){list.push(h);break}}catch(_){}}}
    picker(list);return}
  const inp=document.createElement('input');inp.type='file';inp.accept='.zip';inp.onchange=async()=>{const f=inp.files[0];if(f)await openZip(f)};inp.click()}
function picker(list){const box=$('zpList');box.innerHTML=(list.length?list.sort((a,b)=>a.name.localeCompare(b.name)).map((h,i)=>`<button class="gn-btn zp-it" data-i="${i}">📁 ${esc(h.name)}</button>`).join(''):'<span class="zp-msg">No projects in this folder yet.</span>')+`<button class="gn-btn" id="zpBrowse">Browse other folder…</button><button class="gn-btn" id="zpCancel">✕</button>`;box.hidden=false;
  box.querySelectorAll('.zp-it').forEach(b=>b.onclick=()=>{box.hidden=true;openDir(list.sort((a,b)=>a.name.localeCompare(b.name))[+b.dataset.i])});
  $('zpBrowse').onclick=async()=>{box.hidden=true;try{const h=await showDirectoryPicker({id:'zion-projects',mode:'readwrite'});openDir(h)}catch(e){}};$('zpCancel').onclick=()=>box.hidden=true}
async function openDir(dir){if(!await allowed(dir,true))return;let jf=null,name=dir.name;try{jf=await dir.getFileHandle(name+'.zion.json')}catch(e){for await (const [f,h] of dir.entries())if(f.endsWith('.zion.json')){jf=h;name=f.replace(/\.zion\.json$/,'');break}}
  if(!jf){say('That folder has no Electro Tuner project file (.zion.json).');return}
  const j=JSON.parse(await (await jf.getFile()).text());clearTimeout(tAuto);P.loading=true;try{await GN().projApply(j,async p=>{try{return await readIn(dir,p)}catch(e){return null}})}finally{P.loading=false}
  P.dir=dir;P.name=name;st('zp_name',name);await hput('dir',dir);P.dirty=false;P.last=null;render();say(`Opened <b>${esc(name)}</b>.`)}
/* phone: open a .zionproject.zip (stored zip made by this app) */
async function openZip(file){const u=new Uint8Array(await file.arrayBuffer()),dv=new DataView(u.buffer),files={};let o=0;const dec=new TextDecoder();
  while(o+30<=u.length&&dv.getUint32(o,true)===0x04034b50){const n=dv.getUint16(o+26,true),x=dv.getUint16(o+28,true),sz=dv.getUint32(o+18,true),name=dec.decode(u.subarray(o+30,o+30+n));const start=o+30+n+x;files[name]=u.slice(start,start+sz).buffer;o=start+sz}
  const jk=Object.keys(files).find(k=>k.endsWith('.zion.json'));if(!jk){say('That zip is not an Electro Tuner project.');return}
  const base=jk.split('/').slice(0,-1).join('/'),j=JSON.parse(dec.decode(files[jk]));clearTimeout(tAuto);P.loading=true;try{await GN().projApply(j,async p=>files[(base?base+'/':'')+p]||null)}finally{P.loading=false}
  P.name=jk.split('/').pop().replace(/\.zion\.json$/,'');st('zp_name',P.name);P.dirty=false;render();say(`Opened <b>${esc(P.name)}</b>.`)}
async function closeProject(){if(P.dirty&&confirm('Save changes first?'))await save();P.dir=null;P.name='';st('zp_name','');await hput('dir',null);render();say('Project closed. Exports go to Downloads again.')}

/* exports from Genesis and the lab land here */
async function write(sub,name,blob){try{if(!(CAN&&P.dir&&await allowed(P.dir,true)))return false;await writeIn(P.dir,sub,name,await blob.arrayBuffer());say(`Saved to <b>${esc(P.name)}/${esc(sub)}/</b>${esc(name)}`);return true}catch(e){say('Could not write to the folder: '+esc(e.message||e));return false}}
function active(){return !!(CAN&&P.dir)}

/* ---------- UI ---------- */
let tAuto=null;
function say(h){P.msg=h;const m=$('zpMsg');if(m)m.innerHTML=h}
function render(){const el=$('gnProj');if(!el)return;const t=P.last?P.last.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'';
  el.innerHTML=`<span class="zp-ic">📁</span><div class="zp-info"><b>${P.name?esc(P.name):'No project open'}</b><small>${P.name?(active()?`${esc(P.root?P.root.name+' / ':'')}${esc(P.name)} · ${P.saving?'saving…':P.dirty?'unsaved changes':t?'saved '+t:'ready'}`:(CAN?'folder access needed: tap Open or Save':'phone mode: saves as one .zip')):(CAN?'Make a project to file everything in its own folder, like Logic.':'Save your work as a project .zip')}</small></div>
   <div class="zp-btns"><button class="gn-btn" id="zpNew">＋ New</button><button class="gn-btn" id="zpOpen">Open</button><button class="gn-btn zp-save ${P.dirty?'dirty':''}" id="zpSave">💾 Save</button>${CAN?`<button class="gn-btn" id="zpRoot" title="Choose where projects live">Home folder</button>`:''}${P.name?`<button class="gn-btn" id="zpClose">Close</button>`:''}
   ${CAN&&P.name?`<label class="gn-lbl zp-auto"><input type="checkbox" id="zpAuto" ${P.auto?'checked':''}> auto-save</label>`:''}</div>
   <div class="zp-list" id="zpList" hidden></div><div class="zp-msg" id="zpMsg">${P.msg}</div>`;
  $('zpNew').onclick=newProject;$('zpOpen').onclick=openProject;$('zpSave').onclick=()=>save();if($('zpRoot'))$('zpRoot').onclick=chooseRoot;if($('zpClose'))$('zpClose').onclick=closeProject;
  if($('zpAuto'))$('zpAuto').onchange=e=>{P.auto=e.target.checked;st('zp_auto',P.auto?'1':'0')}}
function dirty(){if(!P.name||P.loading)return;P.dirty=true;render();if(P.auto&&active()){clearTimeout(tAuto);tAuto=setTimeout(()=>save(true),4000)}}
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'&&document.querySelector('#genesisRoot .gn-head')){e.preventDefault();save()}});
document.addEventListener('pointerdown',function once(){if(P.dir){P.dir.queryPermission({mode:'readwrite'}).then(s=>{if(s!=='granted')P.dir.requestPermission({mode:'readwrite'}).then(render,()=>{})}).catch(()=>{})}document.removeEventListener('pointerdown',once,true)},true);
async function restore(){try{const r=await hget('root');if(r)P.root=r;const d=await hget('dir');if(d&&P.name){P.dir=d}}catch(e){}render()}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}g.on_(e=>{if(e==='built')render();if(e==='dirty')dirty()});restore()}
window.ZionProject={active,write,save,open:openProject,new:newProject,state:()=>({name:P.name,active:active(),dirty:P.dirty,can:CAN})};
hook();
})();
