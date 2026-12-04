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
function onNote(m,v){const t=now();J.held.set(m,{v,t});J.ons.push({t,m,v});J.ons=J.ons.filter(o=>t-o.t<12);J.hist[m%12]+=v*1.5;J.energy=J.energy*.7+v*.3;J.lastNote=t;
  const g=J.ons.filter(o=>t-o.t<.07).length<=1;if(J.held.size===1&&g){J.phrase.push({m,v,t});J.phrase=J.phrase.filter(p=>t-p.t<5).slice(-6)}J.answered=false;
  clearTimeout(J.cT);J.cT=setTimeout(analyse,60)}
function onOff(m){const h=J.held.get(m);if(h)J.hist[m%12]+=clamp(now()-h.t,0,4)*.6;J.held.delete(m)}
function chordOf(ms){const pcs=[...new Set(ms.map(m=>m%12))];if(pcs.length<2)return null;const low=Math.min(...ms)%12;let best=null;
  for(let r=0;r<12;r++)for(const [q,iv] of CH){const tpl=iv.map(i=>(r+i)%12);const hit=pcs.filter(p=>tpl.includes(p)).length,miss=tpl.length-hit,extra=pcs.length-hit;const sc=hit*2-miss*1.2-extra*1.5+(r===low?.6:0)+(iv.length===3?.3:0);if(!best||sc>best.sc)best={r,q,sc,tpl}}
  return best&&best.sc>2?{root:best.r,q:best.q,name:NN[best.r]+best.q,tones:best.tpl}:null}
function keyOf(){const h=J.hist,s=h.reduce((a,b)=>a+b,0);if(s<4)return null;let best=null;for(let r=0;r<12;r++)for(const [mode,P] of [['major',MAJ],['minor',MIN]]){let c=0;for(let i=0;i<12;i++)c+=P[i]*h[(i+r)%12];if(!best||c>best.c)best={r,mode,c}}
  const rel=best.mode==='major'?(best.r+9)%12:(best.r+3)%12;return {r:best.r,mode:best.mode,name:best.mode==='major'?`${NN[best.r]} major / ${NN[rel]} minor`:`${NN[best.r]} minor / ${NN[rel]} major`,scale:best.mode==='major'?[0,2,4,5,7,9,11].map(i=>(best.r+i)%12):[0,2,3,5,7,8,10].map(i=>(best.r+i)%12)}}
function pulseOf(){const t=now(),g=[];J.ons.filter(o=>t-o.t<5).forEach(o=>{if(!g.length||o.t-g[g.length-1]>.07)g.push(o.t)});if(g.length<6)return null;const io=[];for(let i=1;i<g.length;i++)io.push(g[i]-g[i-1]);io.sort((a,b)=>a-b);const med=io[io.length>>1];
  const mad=io.map(x=>Math.abs(x-med)).sort((a,b)=>a-b)[io.length>>1];if(med<.08||med>1.2||mad/med>.22)return null;let bpm=60/med;while(bpm>150)bpm/=2;while(bpm<70)bpm*=2;return {bpm:Math.round(bpm),beat:60/bpm,last:g[g.length-1],sub:med}}
function analyse(){const ms=[...J.held.keys()];const c=chordOf(ms);J.key=keyOf();if(c&&(!J.chord||c.name!==J.chord.name)){J.chord=c;J.lastChordT=now();respondChord(c);GN().emit('jam-chord',c.name)}
  phase();ui()}
function projPulse(){try{const G=GN().G;if(!G||!G.playing)return null;const c=GN().ctx(),beat=60/G.bpm,el=c.currentTime-G.startT;if(el<0)return null;const k=Math.floor(el/beat),lastA=G.startT+k*beat;return {bpm:G.bpm,beat,last:now()-(c.currentTime-lastA),sub:beat/2,proj:true}}catch(e){return null}}
function phase(){const t=now(),dens=J.ons.filter(o=>t-o.t<4).length/4;J.pulse=(J.src!=='live'&&projPulse())||pulseOf();const minor=J.chord&&/m|dim/.test(J.chord.q)&&!/maj/.test(J.chord.q);const bent=t-J.lastBend<3;
  const p=J.pulse?'awakening':(minor||bent)?'transformation':'stillness';if(p!==J.phase){J.phase=p;GN().emit('jam-phase',p)}if(J.pulse&&J.on&&J.mode==='evolve')groove();return dens}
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
function respondChord(c){if(!J.on||J.mode==='silence')return;const v=clamp(J.energy*1.1,.25,1);
  if(J.bassV)J.bassV.stop();J.pad.forEach(p=>p.stop());J.pad=[];
  let b=36+c.root;J.bassM=b;J.bassV=voice(b,v,0,null,'bass');
  if(J.amt>.25){const tones=c.tones.slice(0,3).map(pc=>60+((pc-0+12)%12));tones.forEach((m,i)=>{J.pad.push(voice(m+(m<62?12:0),v*.7,A().currentTime+i*.04,null,'pad'))})}}
function answer(){if(!J.on||!['respond','evolve'].includes(J.mode)||J.phrase.length<3||J.pulse)return;const ph=J.phrase.slice(-5),k=J.key,sc=k?k.scale:[0,2,4,5,7,9,11];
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
  <div class="ej-read"><div><small>ESSI HEARS</small><b id="ejChord">–</b></div><div><small>KEY</small><b id="ejKey">listening…</b></div><div><small>TIME</small><b id="ejTime">free</b></div><div><small>MOVEMENT</small><b id="ejPhase">Stillness</b></div><div><small>ENERGY</small><i class="ej-bar"><i id="ejEn"></i></i></div></div>
  <canvas id="ejScope" width="900" height="70"></canvas>
  <p class="ej-note" id="ejNote"></p>
  <p class="ej-small">ESSI's ears are fast rules running on this device (no internet, no delay): she reads your chord, your key and your pulse. Her playing goes to the <b>ESSI Live Jam</b> track, so you can mute, solo or turn her down in the Mixer (X).</p></div>`;
  $('ejOn').onclick=()=>{J.on=!J.on;st('ej_on',J.on?'1':'0');if(!J.on)release();ui();GN().emit('jam-on',J.on)};
  el.querySelectorAll('.ej-m').forEach(b=>b.onclick=()=>{J.mode=b.dataset.m;st('ej_mode',J.mode);if(J.mode==='silence')release();ui();GN().emit('jam-mode',J.mode)});
  el.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{J.src=b.dataset.src;st('ej_src',J.src);ui()});$('ejAmt').value=J.amt;$('ejAmt').oninput=e=>{J.amt=+e.target.value;st('ej_amt',J.amt)};$('ejVoice').onclick=()=>window.Studio&&Studio.lower('mixer',true);J.ui=true}
  $('ejOn').textContent=J.on?'🤖 ESSI is jamming':'▶ Start ESSI Live Jam';$('ejOn').classList.toggle('on',J.on);el.querySelectorAll('.ej-m').forEach(b=>b.classList.toggle('on',b.dataset.m===J.mode));el.querySelectorAll('[data-src]').forEach(b=>b.classList.toggle('on',b.dataset.src===J.src));uiLive()}
const MODE_HELP={follow:'FOLLOW · She holds a soft bass and pad under your chords. She never plays melody.',respond:'RESPOND · Like Follow, and when you pause she answers your melody with a short phrase.',evolve:'EVOLVE · Like Respond, and when there is a steady beat she joins the groove with bass and arpeggios.',silence:'SILENCE · She only listens and learns. No sound.'};
function intent(){if(!J.on)return 'Off. Press "Start ESSI Live Jam", then play or press Space to play your song.';const G=GN().G,pb=G&&G.playing,heard=J.heardPB&&now()-J.heardPB<2,src={live:'your keyboard',playback:'your song',both:'your song and your keyboard'}[J.src];
  if(J.mode==='silence')return 'Listening quietly to '+src+'. I won\'t play.';
  if(J.src==='playback'&&!pb)return 'I\'m set to listen to your song. Press Space to play it and I\'ll join in.';
  if(!J.chord&&!J.held.size)return pb&&heard?'Listening to your song… I\'ll come in once I hear the harmony.':'Waiting. Play a chord'+(J.src!=='live'?' or press Space to play your song':'')+'.';
  const ch=J.chord?J.chord.name:'your notes',k=J.key?' in '+J.key.name.split(' / ')[0]:'',tm=J.pulse?(J.pulse.proj?` locked to the song at ${J.pulse.bpm} BPM`:` following your ${J.pulse.bpm} BPM pulse`):'';
  if(!J.key)return `I hear ${ch}, but I'm not sure of the key yet, so I'm keeping it sparse.`;
  if(J.mode==='follow')return `Holding a soft ${J.chord?NN[J.chord.root]:''} bass and pad under ${ch}${k}${tm}.`;
  if(J.mode==='respond')return `Supporting ${ch}${k}. When ${heard&&J.src!=='live'?'the melody':'you'} pause${heard&&J.src!=='live'?'s':''}, I'll answer with a short phrase.`;
  return J.pulse?`Grooving with you${tm}: bass and arpeggios on ${ch}${k}.`:`Supporting ${ch}${k}. Give me a steady beat (or press Space) and I'll groove.`}
const PH={stillness:'Stillness',transformation:'Transformation',awakening:'Awakening'};
function uiLive(){if(!$('ejChord'))return;{const i=$('ejInt');if(i){const tx=intent();if(i.textContent!==tx)i.textContent=tx}const md=$('ejModeD');if(md)md.textContent=MODE_HELP[J.mode]||''}$('ejChord').textContent=J.chord?J.chord.name:(J.held.size===1?NN[[...J.held.keys()][0]%12]+' (note)':'–');$('ejKey').textContent=J.key?J.key.name:'listening…';
  $('ejTime').textContent=J.pulse?(J.pulse.proj?`song ${J.pulse.bpm} BPM`:`pulse ${J.pulse.bpm} BPM`):'free (no pulse)';$('ejPhase').textContent=PH[J.phase];$('ejEn').style.width=Math.round(J.energy*100)+'%';
  const note={stillness:'Stillness: long chords and space. ESSI holds a soft bass and pad under you.',transformation:'Transformation: minor colours and bends. ESSI follows your harmony and leaves room.',awakening:'Awakening: you set a pulse. In Evolve, ESSI locks to it with bass and arpeggios.'}[J.phase];
  $('ejNote').textContent=J.on?note+(J.mode==='silence'?' (Silence mode: ESSI only listens.)':''):'Tap Start, choose a mode, then play your Launchkey. ESSI starts listening right away.';scope()}
function scope(){const cv=$('ejScope');if(!cv)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const t=now();
  J.ons.forEach(o=>{const X=W-(t-o.t)/12*W;x.fillStyle='#FFC928';x.fillRect(X,H-8-(o.m-36)/60*(H-16),3,3)});
  J.hist2.slice(-80).forEach(h=>{});x.fillStyle='#8fa596';x.font='10px system-ui';x.fillText('last 12 seconds of your playing →',6,12);if(J.lastPlay&&t-J.lastPlay.t<1.5){x.fillStyle='#8270FF';x.fillText('ESSI ♪',W-50,12)}}

function hook(){const g=GN();if(!g||!g.on_){setTimeout(hook,300);return}
  g.on_((e,d)=>{if(e==='pbnote'&&d&&J.src!=='live'&&d.tid!=='essi'){onNote(d.m,(d.v==null?.7:d.v)*.8);const mm=d.m;setTimeout(()=>{onOff(mm);clearTimeout(J.cT);J.cT=setTimeout(analyse,60)},Math.max(60,(d.len||.25)*1000));J.heardPB=now();return}
    if(e==='pbhit'&&d&&J.src!=='live'){J.ons.push({t:now(),m:36+d.i,v:d.v});J.energy=J.energy*.85+d.v*.15;J.heardPB=now();return}
    if(e==='note'&&d&&J.src==='playback')return;if(e==='note'&&d)onNote(d.m,d.v==null?.7:d.v);else if(e==='noteoff'&&d){onOff(d.m);clearTimeout(J.cT);J.cT=setTimeout(analyse,60)}else if(e==='bend'){J.bend=d;if(Math.abs(d)>.15)J.lastBend=now()}else if(e==='pad'&&d){J.ons.push({t:now(),m:36+d.i,v:d.v});J.energy=J.energy*.8+d.v*.2}
    else if(e==='studio'||e==='built')setTimeout(ui,50)});setTimeout(ui,500)}
window.EssiJam={intent,state:()=>({src:J.src,on:J.on,mode:J.mode,chord:J.chord&&J.chord.name,chordQ:J.chord&&J.chord.q,root:J.chord?J.chord.root:null,key:J.key&&J.key.name,pulse:J.pulse&&J.pulse.bpm,beat:J.pulse&&J.pulse.beat,lastOnset:J.pulse&&J.pulse.last,phase:J.phase,energy:J.energy,held:[...J.held.entries()].map(([m,h])=>({m,v:h.v,t:h.t})),bend:J.bend}),
  history:()=>J.hist2,_dbg:()=>({ons:J.ons.map(o=>+o.t.toFixed(3)),pulse:pulseOf()}),_chordOf:chordOf,_feed:(m,v)=>onNote(m,v),_off:onOff,ui};
hook();
})();
