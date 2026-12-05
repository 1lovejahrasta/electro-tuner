/* ============================================================
   ESSI LIVE JAM · ESSI listens to Jah's MIDI and plays with him.
   Ears (rule-based, instant, offline): chord · key · pulse · movement.
   Modes: FOLLOW (bass + soft pad under your chords)
          RESPOND (+ answers your melodic phrases when you pause)
          EVOLVE (+ joins your groove once you set a pulse)
          SILENCE
   ESSI stays spacious until you establish a pulse. She accompanies, never competes.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GN=()=>window.Genesis;
const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const now=()=>performance.now()/1000;
const CH=[['',[0,4,7]],['m',[0,3,7]],['dim',[0,3,6]],['sus2',[0,2,7]],['sus4',[0,5,7]],['7',[0,4,7,10]],['maj7',[0,4,7,11]],['m7',[0,3,7,10]],['5',[0,7]],['add9',[0,2,4,7]]];
const MAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],MIN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const J={mode:st('ej_mode')||'follow',amt:+(st('ej_amt')||.6),held:new Map(),ons:[],hist:new Array(12).fill(0),chord:null,key:null,pulse:null,phase:'stillness',energy:0,bend:0,lastBend:0,phrase:[],lastNote:0,answered:true,
  src:st('ej_src')||'both',voices:new Map(),bassM:null,pad:[],hist2:[],t0:now(),grooveT:null,lastChordT:0,on:st('ej_on')==='1'};

/* ---------- ears ---------- */
function onNote(m,v,src){const t=now();try{bandHear(m,v,src)}catch(e){}J.held.set(m,{v,t});J.ons.push({t,m,v});J.ons=J.ons.filter(o=>t-o.t<12);J.hist[m%12]+=v*1.5;J.energy=J.energy*.7+v*.3;J.lastNote=t;
  const g=J.ons.filter(o=>t-o.t<.07).length<=1;if(J.held.size===1&&g){J.phrase.push({m,v,t});J.phrase=J.phrase.filter(p=>t-p.t<5).slice(-6)}J.answered=false;
  clearTimeout(J.cT);J.cT=setTimeout(analyse,60)}
function onOff(m){const h=J.held.get(m);if(h)J.hist[m%12]+=clamp(now()-h.t,0,4)*.6;J.held.delete(m)}
function chordOf(ms){const pcs=[...new Set(ms.map(m=>m%12))];if(pcs.length<2)return null;const low=Math.min(...ms)%12;let best=null;
  for(let r=0;r<12;r++)for(const [q,iv] of CH){const tpl=iv.map(i=>(r+i)%12);const hit=pcs.filter(p=>tpl.includes(p)).length,miss=tpl.length-hit,extra=pcs.length-hit;const sc=hit*2-miss*1.2-extra*1.5+(r===low?.6:0)+(iv.length===3?.3:0);if(!best||sc>best.sc)best={r,q,sc,tpl}}
  return best&&best.sc>2?{root:best.r,q:best.q,name:NN[best.r]+best.q,tones:best.tpl}:null}
function keyOf(){const h=J.hist,s=h.reduce((a,b)=>a+b,0);if(s<4)return null;let best=null;for(let r=0;r<12;r++)for(const [mode,P] of [['major',MAJ],['minor',MIN]]){let c=0;for(let i=0;i<12;i++)c+=P[i]*h[(i+r)%12];if(!best||c>best.c)best={r,mode,c}}
  const rel=best.mode==='major'?(best.r+9)%12:(best.r+3)%12;return {r:best.r,mode:best.mode,name:best.mode==='major'?`${NN[best.r]} major / ${NN[rel]} minor`:`${NN[best.r]} minor / ${NN[rel]} major`,scale:best.mode==='major'?[0,2,4,5,7,9,11].map(i=>(best.r+i)%12):[0,2,3,5,7,8,10].map(i=>(best.r+i)%12)}}
function pulseOf(){const t=now(),g=[];J.ons.filter(o=>t-o.t<5&&!o.essi).forEach(o=>{if(!g.length||o.t-g[g.length-1]>.07)g.push(o.t)});if(g.length<6)return null;const io=[];for(let i=1;i<g.length;i++)io.push(g[i]-g[i-1]);io.sort((a,b)=>a-b);const med=io[io.length>>1];
  const mad=io.map(x=>Math.abs(x-med)).sort((a,b)=>a-b)[io.length>>1];if(med<.08||med>1.2||mad/med>.22)return null;let bpm=60/med;while(bpm>150)bpm/=2;while(bpm<70)bpm*=2;return {bpm:Math.round(bpm),beat:60/bpm,last:g[g.length-1],sub:med}}
function analyse(){const ms=[...J.held.keys()];const c=chordOf(ms);J.key=keyOf();if(c&&(!J.chord||c.name!==J.chord.name)){J.chord=c;J.lastChordT=now();respondChord(c);GN().emit('jam-chord',c.name)}
  phase();ui()}
function projPulse(){try{const G=GN().G;if(!G||!G.playing)return null;const c=GN().ctx(),beat=60/G.bpm,el=c.currentTime-G.startT;if(el<0)return null;const k=Math.floor(el/beat),lastA=G.startT+k*beat;return {bpm:G.bpm,beat,last:now()-(c.currentTime-lastA),sub:beat/2,proj:true}}catch(e){return null}}
function phase(){const t=now(),dens=J.ons.filter(o=>t-o.t<4).length/4;J.pulse=(J.src!=='live'&&projPulse())||pulseOf();const minor=J.chord&&/m|dim/.test(J.chord.q)&&!/maj/.test(J.chord.q);const bent=t-J.lastBend<3;
  const p=J.pulse?'awakening':(minor||bent)?'transformation':'stillness';if(p!==J.phase){J.phase=p;GN().emit('jam-phase',p)}return dens}
setInterval(()=>{const t=now();J.energy*=.985;J.hist=J.hist.map(x=>x*.997);if(J.held.size===0&&t-J.lastNote>1.1&&!J.answered){J.answered=true;answer()}if(t-J.lastNote>8&&J.bassM!==null){release()}phase();if(J.ui)uiLive()},150);

/* ---------- ESSI's voice ---------- */
function A(){const a=GN().audio();if(a.c.state==='suspended')a.c.resume();return a.c}
function out(){return GN().trk('essi').in}
function mtof(m){const ref=(GN().aRef&&GN().aRef())||440;return ref*Math.pow(2,(m-69)/12)}
function voice(m,v,t,dur,kind){const c=A();t=t||c.currentTime;const o1=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();
  o1.type=kind==='bass'?'triangle':kind==='pluck'?'sawtooth':'sine';o2.type='sine';o1.frequency.value=mtof(m);o2.frequency.value=mtof(m)*(kind==='bass'?.5:2);o2.detune.value=kind==='pad'?6:0;
  lp.type='lowpass';lp.frequency.value=kind==='bass'?700:kind==='pluck'?2200:1600;lp.Q.value=.7;const og=c.createGain();og.gain.value=kind==='bass'?.35:.15;o1.connect(lp);o2.connect(og);og.connect(lp);lp.connect(g);g.connect(out());
  const a=kind==='pad'?1.2:kind==='bass'?.04:.005,peak=(kind==='pad'?.07:kind==='bass'?.22:.11)*v*(.4+J.amt);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);
  o1.start(t);o2.start(t);
  if(dur){g.gain.setTargetAtTime(.0001,t+Math.max(a,dur),kind==='pluck'?.08:.35);o1.stop(t+dur+2.5);o2.stop(t+dur+2.5)}hist(m,v,t,dur||2);return {g,o1,o2,stop:(tt)=>{tt=tt||c.currentTime;g.gain.cancelScheduledValues(tt);g.gain.setTargetAtTime(.0001,tt,.4);try{o1.stop(tt+3);o2.stop(tt+3)}catch(e){}}}}
function hist(m,v,t,d){const G=GN().G,bar=60/(G.bpm||90)*4;J.hist2.push({x:(now()-J.t0)/bar,w:d/bar,y:clamp((m-30)/60,0,1)});if(J.hist2.length>400)J.hist2.shift();J.lastPlay={m,t:now()}}
function release(){if(J.bassV){J.bassV.stop();J.bassV=null}J.pad.forEach(p=>p.stop());J.pad=[];J.bassM=null}
function respondChord(c){if(!J.on||J.mode==='silence')return;if(gridNow()){release();return}const v=clamp(J.energy*1.1,.25,1);
  if(J.bassV)J.bassV.stop();J.pad.forEach(p=>p.stop());J.pad=[];
  let b=36+c.root;J.bassM=b;J.bassV=voice(b,v,0,null,'bass');
  if(J.amt>.25){const tones=c.tones.slice(0,3).map(pc=>60+((pc-0+12)%12));tones.forEach((m,i)=>{J.pad.push(voice(m+(m<62?12:0),v*.7,A().currentTime+i*.04,null,'pad'))})}}
function answer(){if(!J.on||!['respond','evolve'].includes(J.mode)||J.phrase.length<3||J.pulse||gridNow())return;const ph=J.phrase.slice(-5),k=J.key,sc=k?k.scale:[0,2,4,5,7,9,11];
  const snapS=m=>{for(let d=0;d<6;d++){if(sc.includes((m+d)%12))return m+d;if(sc.includes(((m-d)%12+12)%12))return m-d}return m};
  const pivot=ph[0].m,c=A();let t=c.currentTime+.25;const inv=Math.random()<.5;
  ph.forEach((n,i)=>{let m=inv?pivot-(n.m-pivot):n.m;m=snapS(m+12);const dt=i?clamp(ph[i].t-ph[i-1].t,.12,.8):0;t+=dt;voice(m,clamp(n.v*.75,.25,.9),t,clamp(dt||.3,.15,.6)*1.4,'pluck')});J.phrase=[];GN().emit('jam-answer')}
function groove(){if(J.grooveT)return;const tick=()=>{if(!J.on||J.mode!=='evolve'||!J.pulse){clearTimeout(J.grooveT);J.grooveT=null;return}const c=A(),p=J.pulse,ch=J.chord;if(ch){
    const beat=p.beat,start=c.currentTime+.05;const bass=[0,0,7,12],bm=36+ch.root;for(let i=0;i<4;i++)voice(bm+bass[i],clamp(J.energy,.35,.9),start+i*beat,beat*.8,'bass');
    if(J.amt>.4){const arp=ch.tones.concat(ch.tones[0]+12);for(let i=0;i<8;i++)voice(72+arp[i%arp.length],.35+J.amt*.3,start+i*beat/2,beat*.4,'pluck')}}
    J.grooveT=setTimeout(tick,p.beat*4*1000)};if(J.bassV){J.bassV.stop();J.bassV=null}J.pad.forEach(x=>x.stop());J.pad=[];tick()}

/* ---------- panel ---------- */
const MODES=[['follow','Follow','bass + soft pad under your chords'],['respond','Respond','also answers your melodies when you pause'],['evolve','Evolve','also joins your groove when you set a pulse'],['silence','Silence','ESSI only listens']];
function ui(){const el=$('lxJam')||$('ejPanel');if(!el)return;if(!el.dataset.b){el.dataset.b=1;el.innerHTML=`<div class="ej">
  <div class="ej-top"><button class="gn-btn ej-on" id="ejOn"></button><div class="ej-modes">${MODES.map(([k,n,d])=>`<button class="ej-m" data-m="${k}" title="${d}">${n}</button>`).join('')}</div>
   <label class="gn-lbl">How much ESSI plays <input type="range" id="ejAmt" min="0" max="1" step="0.01"></label><button class="gn-btn" id="ejVoice">Voice level → Mixer</button></div>
  <div class="ej-src"><span>ESSI listens to:</span><button data-src="live" title="Only what you play on your keyboard">🎹 My playing</button><button data-src="playback" title="The tracks you already recorded, while the song plays">▶ The song</button><button data-src="both" title="Your recorded song AND your live playing (best for jamming over your track)">✦ Both</button></div>
  <div class="ej-int"><small>ESSI'S INTENTION</small><b id="ejInt">…</b><span id="ejModeD"></span></div>
  <div class="ej-band"><div class="ej-feel"><span>Feel</span>${['auto','reggae','hiphop','house','ambient'].map(f=>`<button data-feel="${f}">${{auto:'✦ Auto',reggae:'Reggae',hiphop:'Hip-hop / Soul',house:'House',ambient:'Ambient / Healing'}[f]}</button>`).join('')}</div>
   <label class="gn-lbl">Creativity <small>familiar</small><input type="range" id="ejCre" min="0" max="1" step="0.01"><small>exploratory</small></label>
   <button class="gn-btn" id="ejCap" title="While you record (R), ESSI's bass, keys and melody are written to their own tracks you can edit, keep or delete.">● Record ESSI's parts</button></div>
  <div class="ej-vision" id="ejVision"></div>
  <div class="ej-read"><div><small>ESSI HEARS</small><b id="ejChord">–</b></div><div><small>KEY</small><b id="ejKey">listening…</b></div><div><small>TIME</small><b id="ejTime">free</b></div><div><small>MOVEMENT</small><b id="ejPhase">Stillness</b></div><div><small>ENERGY</small><i class="ej-bar"><i id="ejEn"></i></i></div></div>
  <canvas id="ejScope" width="900" height="70"></canvas>
  <p class="ej-note" id="ejNote"></p>
  <p class="ej-small">ESSI's ears are fast rules running on this device (no internet, no delay): she reads your chord, your key and your pulse. Her playing goes to the <b>ESSI Live Jam</b> track, so you can mute, solo or turn her down in the Mixer (X).</p></div>`;
  $('ejOn').onclick=()=>{J.on=!J.on;st('ej_on',J.on?'1':'0');if(!J.on)release();ui();GN().emit('jam-on',J.on)};
  el.querySelectorAll('.ej-m').forEach(b=>b.onclick=()=>{J.mode=b.dataset.m;st('ej_mode',J.mode);if(J.mode==='silence')release();ui();GN().emit('jam-mode',J.mode)});
  el.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{J.src=b.dataset.src;st('ej_src',J.src);ui()});el.querySelectorAll('[data-feel]').forEach(b=>b.onclick=()=>{B.feel=b.dataset.feel;st('ej_feel',B.feel);bandReset();ui()});$('ejCre').value=B.cre;$('ejCre').oninput=e=>{B.cre=+e.target.value;st('ej_cre',B.cre)};$('ejCap').onclick=()=>{B.cap=!B.cap;ui()};$('ejAmt').value=J.amt;$('ejAmt').oninput=e=>{J.amt=+e.target.value;st('ej_amt',J.amt)};$('ejVoice').onclick=()=>window.Studio&&Studio.lower('mixer',true);J.ui=true}
  $('ejOn').textContent=J.on?'🤖 ESSI is jamming':'▶ Start ESSI Live Jam';$('ejOn').classList.toggle('on',J.on);el.querySelectorAll('.ej-m').forEach(b=>b.classList.toggle('on',b.dataset.m===J.mode));el.querySelectorAll('[data-src]').forEach(b=>b.classList.toggle('on',b.dataset.src===J.src));el.querySelectorAll('[data-feel]').forEach(b=>b.classList.toggle('on',b.dataset.feel===B.feel));{const cb=$('ejCap');if(cb){cb.classList.toggle('on',B.cap);cb.textContent=B.cap?'● ESSI\'s parts will record with you':'● Record ESSI\'s parts'}}uiLive()}
const MODE_HELP={follow:'FOLLOW · She holds a soft bass and pad under your chords. She never plays melody.',respond:'RESPOND · Like Follow, and when you pause she answers your melody with a short phrase.',evolve:'EVOLVE · Like Respond, and when there is a steady beat she joins the groove with bass and arpeggios.',silence:'SILENCE · She only listens and learns. No sound.'};
function intent(){if(!J.on)return 'Off. Press "Start ESSI Live Jam", then play or press Space to play your song.';const G=GN().G,pb=G&&G.playing,heard=J.heardPB&&now()-J.heardPB<2,src={live:'your keyboard',playback:'your song',both:'your song and your keyboard'}[J.src];
  if(J.mode==='silence')return 'Listening quietly to '+src+'. I won\'t play.';
  if(J.src==='playback'&&!pb)return 'I\'m set to listen to your song. Press Space to play it and I\'ll join in.';
  if(!J.chord&&!J.held.size)return pb&&heard?'Listening to your song… I\'ll come in once I hear the harmony.':'Waiting. Play a chord'+(J.src!=='live'?' or press Space to play your song':'')+'.';
  const ch=J.chord?J.chord.name:'your notes',k=J.key?' in '+J.key.name.split(' / ')[0]:'',tm=J.pulse?(J.pulse.proj?` locked to the song at ${J.pulse.bpm} BPM`:` following your ${J.pulse.bpm} BPM pulse`):'';
  if(!J.key)return `I hear ${ch}, but I'm not sure of the key yet, so I'm keeping it sparse.`;
  {const g=gridNow();if(g){const fl={reggae:'reggae',hiphop:'hip-hop / soul',house:'house',ambient:'ambient'}[B.feelNow||feelNow(g)];const lock=g.kind==='proj'?`locked to your song at ${g.bpm} BPM`:`locked to your ${g.bpm} BPM pulse`;
    if(J.mode==='follow')return `Playing ${fl} bass and keys on the grid, ${lock}. Next chord I see: ${B.vision[2]||'…'}.`;
    if(B.intent==='melody')return `Developing a melody from your rhythm (bar ${(B.phr-1)%4+1} of 4), ${lock}, heading to ${B.vision[2]||'the next chord'}.`;
    if(J.mode==='respond')return `Holding the groove ${lock}. When you rest, I answer your phrase on the beat.`;
    return `Grooving ${fl} ${lock}. I'll add melody in the spaces you leave.`}}
  if(J.mode==='follow')return `Holding a soft ${J.chord?NN[J.chord.root]:''} bass and pad under ${ch}${k}${tm}.`;
  if(J.mode==='respond')return `Supporting ${ch}${k}. When ${heard&&J.src!=='live'?'the melody':'you'} pause${heard&&J.src!=='live'?'s':''}, I'll answer with a short phrase.`;
  return J.pulse?`Grooving with you${tm}: bass and arpeggios on ${ch}${k}.`:`Supporting ${ch}${k}. Give me a steady beat (or press Space) and I'll groove.`}
const PH={stillness:'Stillness',transformation:'Transformation',awakening:'Awakening'};
function uiLive(){if(!$('ejChord'))return;{const vz=$('ejVision');if(vz){const g=gridNow();const h=g&&B.vision.length?`<small>HARMONIC VISION</small>${B.vision.map((c,i)=>`<span class="${i===1?'now':i===2?'next':''}">${['before','now','next','then'][i]}<b>${c}</b></span>`).join('')}`:'<small>HARMONIC VISION</small><span>Play your song or set a steady beat and ESSI will lock to the grid.</span>';if(vz._h!==h){vz._h=h;vz.innerHTML=h}}}{const i=$('ejInt');if(i){const tx=intent();if(i.textContent!==tx)i.textContent=tx}const md=$('ejModeD');if(md)md.textContent=MODE_HELP[J.mode]||''}$('ejChord').textContent=J.chord?J.chord.name:(J.held.size===1?NN[[...J.held.keys()][0]%12]+' (note)':'–');$('ejKey').textContent=J.key?J.key.name:'listening…';
  $('ejTime').textContent=J.pulse?(J.pulse.proj?`song ${J.pulse.bpm} BPM`:`pulse ${J.pulse.bpm} BPM`):'free (no pulse)';$('ejPhase').textContent=PH[J.phase];$('ejEn').style.width=Math.round(J.energy*100)+'%';
  const note={stillness:'Stillness: long chords and space. ESSI holds a soft bass and pad under you.',transformation:'Transformation: minor colours and bends. ESSI follows your harmony and leaves room.',awakening:'Awakening: there is a steady beat. ESSI plays on the grid: bass on your kick, keys in your rhythm, melody in your spaces.'}[J.phase];
  $('ejNote').textContent=J.on?note+(J.mode==='silence'?' (Silence mode: ESSI only listens.)':''):'Tap Start, choose a mode, then play your Launchkey. ESSI starts listening right away.';scope()}
function scope(){const cv=$('ejScope');if(!cv)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const t=now();
  J.ons.forEach(o=>{const X=W-(t-o.t)/12*W;x.fillStyle='#FFC928';x.fillRect(X,H-8-(o.m-36)/60*(H-16),3,3)});
  J.hist2.slice(-80).forEach(h=>{});x.fillStyle='#8fa596';x.font='10px system-ui';x.fillText('last 12 seconds of your playing →',6,12);if(J.lastPlay&&t-J.lastPlay.t<1.5){x.fillStyle='#8270FF';x.fillText('ESSI ♪',W-50,12)}}

/* ==========================================================
   ESSI MUSICIANSHIP ENGINE (v77) · composes in musical time
   Grid-locked to the song (or to your pulse), plans one bar ahead,
   reads upcoming chords from your recorded parts, builds motifs from
   YOUR rhythm, develops them over 4 bars, answers in your rests,
   locks bass to your kick, comps with voice leading, plays real
   Library instruments on the ESSI mixer strip.
   ========================================================== */
const B={liveHeld:new Set(),plan:-1,key0:null,sched:[],rh:new Float32Array(16).fill(0),kick:null,lastUserAbs:-99,userOn:[],motif:null,phr:0,prevVoicing:null,lastMel:null,answerBars:0,vision:[],feel:st('ej_feel')||'auto',cre:+(st('ej_cre')||.45),cap:false};
const LIBP=n=>{try{const p=GN().LIB.find(x=>x.name===n);return p?p.P:null}catch(e){return null}};
const ROLEP={bass:['Roots Sub','Dub Sub','Midnight 808'],comp:{reggae:['Roots Bubble','Organ Dub'],house:['Astral Keys','Golden Rhodes'],ambient:['Samadhi','Moonlight Nirvana'],hiphop:['Neo Soul Velvet','Golden Rhodes']},mel:{reggae:['Dub Messenger','Sacred Kalimba'],house:['Golden Arp','Crystal Drops'],ambient:['Astral Whistle','Celestial Chimes'],hiphop:['Spirit Calling','Sacred Kalimba']}};
function patchFor(role,feel){const L=role==='bass'?ROLEP.bass:(ROLEP[role][feel]||ROLEP[role].hiphop);for(const n of L){const P=LIBP(n);if(P)return Object.assign({},P,{__bus:'essi',mono:role==='bass'?true:P.mono,glide:role==='bass'?.03:P.glide})}return {__bus:'essi'}}
function gridNow(){let G;try{G=GN().G}catch(e){return null}if(G&&G.playing&&J.src!=='live'){return {kind:'proj',sd:GN().stepDur(),t0:G.startT,sw:G.swing||0,bpm:G.bpm}}
  if(J.pulse&&!J.pulse.proj){const c=A(),beat=J.pulse.beat,lastA=c.currentTime-(now()-J.pulse.last);if(!B.pt0||Math.abs(((lastA-B.pt0)/beat)-Math.round((lastA-B.pt0)/beat))>.12||Math.abs((B.pbeat||0)-beat)>.01){B.pt0=lastA;B.pbeat=beat}return {kind:'pulse',sd:beat/4,t0:B.pt0,sw:0,bpm:J.pulse.bpm}}
  return null}
const stepT=(g,abs)=>g.t0+abs*g.sd+(abs%2===1?g.sd*g.sw*.5:0);
function feelNow(g){if(B.feel!=='auto')return B.feel;const k=B.kick;if(k&&k[8]&&!k[0])return 'reggae';if(g&&g.bpm>=118)return 'house';if(g&&g.bpm<76)return 'ambient';return 'hiphop'}
/* ---- harmony map from recorded parts (ahead of time) ---- */
function userTracks(){try{return GN().tracks().filter(t=>t.type==='inst'&&!t.essi&&!(GN().G.mix[t.id]||{}).mute)}catch(e){return []}}
function songBar(bar){try{const G=GN().G;if(G.playing&&G.cyc.on&&G.cyc.e>G.cyc.s&&bar>=G.cyc.e){const L=G.cyc.e-G.cyc.s;return G.cyc.s+((bar-G.cyc.e)%L+L)%L}}catch(e){}return bar}
function chordForBar(bar){bar=songBar(bar);const w=new Array(12).fill(0);let low=999,any=false;const s0=bar*16,s1=s0+16;userTracks().forEach(t=>{let E;try{E=GN().evts(t)}catch(e){E=[]}E.forEach(n=>{const a=Math.max(s0,n.s),b=Math.min(s1,n.s+n.len);if(b>a){any=true;const met=(n.s%4===0?1.3:1);w[n.m%12]+=(b-a)*(n.v||.7)*met;if(n.m<low)low=n.m}})});
  if(!any)return null;const pcs=w.map((x,i)=>[x,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1]);const ms=pcs.map(pc=>60+pc);if(low<999)ms.push(low);const c=chordOf(ms);if(c)c.low=low;return c}
function chordAt(g,bar){const live=J.chord&&now()-J.lastChordT<6&&B.liveHeld.size>=2;if(live)return J.chord;if(g.kind==='proj'){const c=chordForBar(bar);if(c)return c}return J.chord||(J.key?{root:J.key.r,tones:[J.key.r,(J.key.r+(J.key.mode==='minor'?3:4))%12,(J.key.r+7)%12],name:NN[J.key.r]+(J.key.mode==='minor'?'m':''),q:J.key.mode==='minor'?'m':''}:null)}
function scaleOf(){return J.key?J.key.scale:[0,2,4,5,7,9,11]}
function snapScale(m,dir){const sc=scaleOf();for(let d=0;d<7;d++){const a=m+(dir<0?-d:d);if(sc.includes(((a%12)+12)%12))return a}return m}
function stepScale(m,n){const sc=scaleOf();let x=snapScale(m,1);const dir=n<0?-1:1;for(let i=0;i<Math.abs(n);i++){x+=dir;while(!sc.includes(((x%12)+12)%12))x+=dir}return x}
function nearestTone(m,tones,dir){let best=m,bd=99;for(let o=-2;o<=2;o++)tones.forEach(pc=>{const c=Math.floor(m/12)*12+pc+o*12,d=Math.abs(c-m)+(dir&&Math.sign(c-m)!==dir&&c!==m?.5:0);if(d<bd){bd=d;best=c}});return best}
/* ---- rhythm fingerprint (his onsets on the 16th grid) ---- */
function bandHear(m,v,src){const g=gridNow();if(!g)return;const abs=Math.round((A().currentTime-g.t0)/g.sd);B.rh[((abs%16)+16)%16]+=v;if(src!=='pb'){B.liveHeld.add(m);B.lastUserAbs=abs;B.userOn.push({abs,m,v});B.userOn=B.userOn.filter(o=>abs-o.abs<64)}else B.lastPbAbs=abs;}
function rhythmCells(n){const base=[1.2,.2,.5,.25,.9,.2,.5,.3,1,.2,.5,.25,.9,.2,.6,.3];const sc=base.map((b,i)=>b*.6+B.rh[i]*1.4+Math.random()*.25*B.cre);const pick=[];const order=sc.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]);for(const [,i] of order){if(pick.length>=n)break;if(pick.every(p=>Math.abs(p-i)>=2))pick.push(i)}if(!pick.some(p=>p%4===0))pick[pick.length-1]=0;return pick.sort((a,b)=>a-b)}
function newMotif(){const n=Math.round(2+J.amt*5);const st2=rhythmCells(n);let iv=0,dir=Math.random()<.5?1:-1;const notes=st2.map((s,i)=>{const dur=Math.max(1,Math.min(6,(st2[i+1]??16)-s-(Math.random()<.3?1:0)));if(i){const leap=Math.random()<.12+B.cre*.15;iv+=dir*(leap?3:(Math.random()<.7?1:2));if(leap)dir=-dir;else if(Math.random()<.25)dir=-dir}return {s,dur,iv,acc:s%4===0?1:.75}});return notes}
function realize(motif,ch,anchor,stage){const tones=ch?ch.tones:[0,4,7];let start=nearestTone(anchor,tones);const out=[];let ivs=motif.map(n=>n.iv);if(stage===2&&B.cre>.35){if(Math.random()<.5)ivs=ivs.map(x=>-x)}
  motif.forEach((n,i)=>{let s=n.s,dur=n.dur;if(stage===2&&B.cre>.25&&i>0&&Math.random()<.4)s=Math.min(15,s+(Math.random()<.5?1:2));let m=stepScale(start,ivs[i]);if(s%4===0)m=nearestTone(m,tones);out.push({s,dur,m,acc:n.acc})});
  if(stage===3&&out.length){const keep=out.slice(0,Math.max(1,Math.ceil(out.length*.6)));const last=keep[keep.length-1];last.m=nearestTone(last.m,[tones[0],tones[1]]);last.dur=Math.max(4,16-last.s);return keep}return out}
/* ---- voicing with voice leading ---- */
function voicing(ch,withRoot){const pcs=(ch.tones||[]).slice(0,4);const cand=[];for(let base=52;base<=60;base++){const v=pcs.filter((pc,i)=>withRoot||i>0||pcs.length<3).map(pc=>{let m=base+((pc-base%12+12)%12);return m}).sort((a,b)=>a-b);if(v.length>=2&&v[v.length-1]<=74)cand.push(v)}if(!cand.length)return pcs.map(pc=>60+pc);const prev=B.prevVoicing;let best=cand[0],bd=1e9;cand.forEach(v=>{const d=prev?v.reduce((a,m,i)=>a+Math.abs(m-(prev[i]??prev[prev.length-1])),0):Math.abs(v[0]-57)*2;if(d<bd){bd=d;best=v}});B.prevVoicing=best;return best}
const COMP={reggae:[[4,1.5],[12,1.5]],hiphop:[[0,6],[10,5]],house:[[2,1],[6,1],[10,1],[14,1]],ambient:[[0,16]]};
const BASSR={reggae:[0,3,10],hiphop:[0,7,10],house:[0,4,8,12],ambient:[0]};
/* ---- schedule helpers ---- */
function hasTake(role,abs){if(B.cap)return false;try{const sb=songBar(Math.floor(abs/16))*16+abs%16;return GN().tracks().some(t=>t.essi===role&&!(GN().G.mix[t.id]||{}).mute&&GN().evts(t).some(n=>n.s<=sb&&n.s+n.len>sb-16&&Math.floor(n.s/16)===Math.floor(sb/16)))}catch(e){return false}}
function bplay(role,m,v,abs,dur,g,feel){if(g.kind==='proj'&&hasTake(role,abs))return;const t=stepT(g,abs);const c=A();if(t<c.currentTime+.005)return;const P=patchFor(role,feel);const key='essi-'+role;GN().noteOn(m,clamp(v,.1,1),t,true,key,P);const vk=key+':'+m;const off=t+Math.max(.06,dur*g.sd*.95);
  const tm=setTimeout(()=>{try{const vo=GN().G.voices.get(vk);if(vo&&vo.pb)GN().noteOff(vk,off,true,true)}catch(e){}},Math.max(0,(off-c.currentTime)*1000-30));B.sched.push({tm,vk,t,off,role,m,abs,dur,v});if(B.cap&&g.kind==='proj')capNote(role,abs,dur,m,v);
  B.sched=B.sched.filter(x=>x.off>c.currentTime-1);setTimeout(()=>{if(!J.ui)return;J.ons.push({t:now(),m,v,essi:1})},Math.max(0,(t-c.currentTime)*1000))}
function cancelFuture(role){const c=A();B.sched.forEach(x=>{if((!role||x.role===role)&&x.t>c.currentTime+.01){clearTimeout(x.tm);try{GN().noteOff(x.vk,undefined,true,true)}catch(e){}x.dead=1}});B.sched=B.sched.filter(x=>!x.dead)}
function bandReset(){cancelFuture();B.plan=-1;B.motif=null;B.phr=0;B.prevVoicing=null;B.answerBars=0}
/* ---- plan one bar ---- */
function planBar(bar,g){const feel=feelNow(g),ch=chordAt(g,bar),nx=chordAt(g,bar+1)||ch,s0=bar*16;B.vision=[chordAt(g,bar-1),ch,nx,chordAt(g,bar+2)].map(c=>c?c.name:'·');B.feelNow=feel;if(!ch||J.mode==='silence'){B.intent='listen';return}
  const amt=J.amt,en=clamp(J.energy,.35,1),userBusy=B.userOn.filter(o=>o.abs>=s0-16).length,userBass=(ch.low!=null&&ch.low<45)||[...B.liveHeld].some(m=>m<45);
  // kick map for this bar
  let kick=null;try{const sb=songBar(bar)*16;const dt=GN().tracks().find(t=>t.type==='drums'&&!(GN().G.mix[t.id]||{}).mute);if(dt&&g.kind==='proj'&&GN().drumOn&&GN().drumOn(dt,sb)){const P=GN().patAt(dt,sb);kick=P[0].map(x=>x>0)}}catch(e){}B.kick=kick;
  // BASS
  if(!userBass&&amt>.15&&feel!=='ambient'){let hits=kick&&kick.some(Boolean)?kick.map((x,i)=>x?i:-1).filter(i=>i>=0):BASSR[feel].slice();if(!hits.includes(0)&&feel!=='reggae')hits.unshift(0);if(amt<.35)hits=hits.filter(i=>i%8===0||i===hits[0]);
    const root=36+ch.root;hits.forEach((h,i)=>{const nextH=hits[i+1]??16;let m=root;if(i>0){const r=Math.random();m=r<.45?root:r<.75?root+7:root+12;if(feel==='house'&&i%2)m=root+12}bplay('bass',m,en*.85,s0+h,Math.max(1,nextH-h-(feel==='house'?1:0)),g,feel)});
    if(nx&&nx.root!==ch.root&&!hits.includes(14)&&amt>.3){const tgt=36+nx.root,ap=Math.random()<.5?tgt-1:stepScale(tgt,1);bplay('bass',ap,en*.7,s0+14,2,g,feel)}}
  else if(feel==='ambient'&&!userBass)bplay('bass',36+ch.root,en*.6,s0,16,g,feel);
  // COMPING
  const userChords=B.liveHeld.size>=3;if(amt>.2&&!(userChords&&feel!=='reggae')){const pat=COMP[feel];const vo=voicing(ch,userBass||feel==='ambient');pat.forEach(([s,d],i)=>{if(amt<.45&&i%2)return;vo.forEach(m=>bplay('comp',m,en*.55,s0+s,d,g,feel))})}
  // MELODY (respond / evolve) with motif development
  B.intent='support';if(J.mode==='follow')return;const userResting=(g.kind==='proj'?Math.round((A().currentTime-g.t0)/g.sd):B.lastUserAbs+99)-B.lastUserAbs>=6;
  let playMel=false;if(J.mode==='respond'){if(B.answerBars>0){playMel=true;B.answerBars--}else if(userResting&&B.userOn.filter(o=>o.abs>=s0-32).length>=3){B.answerBars=1;playMel=true;B.motif=null}}
  else if(J.mode==='evolve'){playMel=userBusy<6||B.cre>.6}
  if(!playMel){B.intent=J.mode==='respond'?'waiting':'support';return}
  const stage=B.phr%4;if(!B.motif||stage===0){if(J.mode==='respond'&&B.userOn.length>=3){const ph=B.userOn.slice(-6);const base=ph[0].m;B.motif=ph.map((o,i)=>({s:((o.abs%16)+16)%16,dur:2,iv:Math.round((o.m-base)/2)*(B.cre>.5?-1:1),acc:1})).filter((x,i,a)=>!i||x.s>a[i-1].s);if(B.motif.length<2)B.motif=newMotif()}else B.motif=newMotif()}
  const reg=(()=>{const u=B.userOn.slice(-8).map(o=>o.m);const avg=u.length?u.reduce((a,b)=>a+b,0)/u.length:64;return avg>70?62:72})();const anchor=B.lastMel!=null&&Math.abs(B.lastMel-reg)<9?B.lastMel:reg;
  const notes=realize(B.motif,ch,anchor,stage);notes.forEach(n=>{bplay('mel',clamp(n.m,reg-10,reg+12),en*(.55+.3*n.acc),s0+n.s,n.dur,g,feel);B.lastMel=n.m});B.phr++;B.intent='melody'}
function bandTick(){if(!J.on){if(B.plan!==-1)bandReset();return}const g=gridNow();if(!g){if(B.plan!==-1)bandReset();return}const key=g.kind+':'+g.t0.toFixed(3)+':'+g.sd.toFixed(4);if(key!==B.key0){bandReset();B.key0=key}
  const c=A(),cur=Math.floor((c.currentTime-g.t0)/g.sd),curBar=Math.floor(cur/16);let target=curBar+((cur%16)>=10?1:0);if(B.plan<curBar)B.plan=curBar-1;while(B.plan<target){B.plan++;if(B.plan===curBar&&(cur%16)>2)continue;planBar(B.plan,g)}}
setInterval(bandTick,40);
/* ---- capture ESSI into real tracks while recording ---- */
function capTrack(role){const names={bass:'ESSI Bass',comp:'ESSI Keys',mel:'ESSI Melody'};let t=GN().tracks().find(x=>x.essi===role);if(!t){t=GN().addTrack('inst');if(!t)return null;t.essi=role;t.name=names[role];const P=patchFor(role,B.feelNow||'hiphop');delete P.__bus;t.P=Object.assign({},P);t.patch=names[role];t.notes=[];GN().saveTracks();GN().emit('tracks')}return t}
function capNote(role,abs,dur,m,v){try{if(!GN().G.rec)return;const t=capTrack(role);if(!t)return;t.notes.push({s:abs,len:dur,m,v:+v.toFixed(2)});clearTimeout(B.capT);B.capT=setTimeout(()=>{GN().tracks().filter(x=>x.essi).forEach(x=>{x.regions=null;GN().ensureRegions(x)});GN().saveTracks();GN().emit('tracks')},400)}catch(e){}}
function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}
  g.on_((e,d)=>{if(e==='pbnote'&&d&&J.src!=='live'&&d.tid!=='essi'){const tt=GN().track(d.tid);if(tt&&tt.essi)return;onNote(d.m,(d.v==null?.7:d.v)*.8,'pb');const mm=d.m;setTimeout(()=>{onOff(mm);clearTimeout(J.cT);J.cT=setTimeout(analyse,60)},Math.max(60,(d.len||.25)*1000));J.heardPB=now();return}
    if(e==='pbhit'&&d&&J.src!=='live'){J.ons.push({t:now(),m:36+d.i,v:d.v});J.energy=J.energy*.85+d.v*.15;J.heardPB=now();return}
    if(e==='note'&&d&&J.src==='playback')return;if(e==='note'&&d)onNote(d.m,d.v==null?.7:d.v);else if(e==='noteoff'&&d){B.liveHeld.delete(d.m);onOff(d.m);clearTimeout(J.cT);J.cT=setTimeout(analyse,60)}else if(e==='bend'){J.bend=d;if(Math.abs(d)>.15)J.lastBend=now()}else if(e==='pad'&&d){J.ons.push({t:now(),m:36+d.i,v:d.v});J.energy=J.energy*.8+d.v*.2}
    else if(e==='studio'||e==='built')setTimeout(ui,50);else if(e==='stop'||e==='goto'||e==='play'){bandReset();B.key0=null}});setTimeout(ui,500)}
window.EssiJam={band:()=>B,gridNow,chordForBar,bandReset,intent,state:()=>({src:J.src,on:J.on,mode:J.mode,chord:J.chord&&J.chord.name,chordQ:J.chord&&J.chord.q,root:J.chord?J.chord.root:null,key:J.key&&J.key.name,pulse:J.pulse&&J.pulse.bpm,beat:J.pulse&&J.pulse.beat,lastOnset:J.pulse&&J.pulse.last,phase:J.phase,energy:J.energy,held:[...J.held.entries()].map(([m,h])=>({m,v:h.v,t:h.t})),bend:J.bend}),
  history:()=>J.hist2,_dbg:()=>({ons:J.ons.map(o=>+o.t.toFixed(3)),pulse:pulseOf()}),_chordOf:chordOf,_feed:(m,v)=>onNote(m,v),_off:onOff,ui};
hook();
})();
