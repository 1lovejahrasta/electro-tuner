/* ============================================================
   ZION SOUND GENESIS · Frequency Creator (FC)
   Designed by Jah Rasta · Powered by ESSI · part of Electro Tuner
   Phase 1: Logic-style control bar, futuristic performance pads,
   8-oscillator Frequency Creator synth, circular step sequencer
   with swing + quantized recording, XY effects pad, Smart Controls,
   MIDI keyboards (Launchkey / Yamaha) with MIDI Learn + MIDI out,
   your own songs/samples on pads, MIDI export for Logic.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nName=m=>NN[m%12]+(Math.floor(m/12)-1);
const aRef=()=>{try{return +JSON.parse(st('rl_a4')||'440')||440}catch(e){return 440}};
const mtof=m=>aRef()*Math.pow(2,(m-69)/12);

/* ---------- state ---------- */
const G={markers:(()=>{try{return JSON.parse(localStorage.getItem('gn_markers')||'[]')}catch(e){return []}})(),on:false,built:false,ctx:null,bpm:90,swing:0,steps:16,step:-1,playing:false,rec:false,click:false,cycle:true,
  quant:16,sel:0,bar:0,nextT:0,timer:null,learn:false,learnTarget:null,midi:null,out:null,echo:false,bend:0,mod:0,
  voices:new Map(),loops:{},
  P:{wave:'sawtooth',stack:'Harmonic 1-8',cutoff:6000,res:2,attack:.01,decay:.3,sustain:1,release:.6,uni:1,det:0,spread:0,sub:0,subOct:1,subWave:'sine',noise:0,fenv:0,fA:.005,fD:.3,fS:0,l1r:5.5,l1d:0,l2t:'filter',l2r:2,l2d:0,glide:0,mono:false,vs:.8,reverb:.25,delay:.15,drive:.1,vol:.8},
  map:{},sync:'int',sendClock:false,ticks:-1,spp:0,extTimes:[],notes:[],held:{},startT:0,song:null,songSrc:null,cap:null};
const PADDEF=[
 ['Kick','kick','#FF3434'],['Snare','snare','#FFC928'],['Closed Hat','hat','#00FF85'],['Open Hat','ohat','#00FF85'],
 ['Clap','clap','#FFC928'],['Rim','rim','#FF3434'],['Low Tom','tomL','#FF3434'],['High Tom','tomH','#FFC928'],
 ['Shaker','shaker','#00FF85'],['Bowl','bowl','#8270FF'],['Cosmic OM 136.1','om','#8270FF'],['Earth Day 194.18','earthday','#FFC928'],
 ['Rain','rain','#4FC3FF'],['Whistler','whistler','#8270FF'],['Schumann ×32','schumann','#00FF85'],['Bass Drop','sub','#FF3434']];
const pads=PADDEF.map(([name,kind,col])=>({name,kind,col,buf:null,mode:'oneshot',gain:1}));
let pat=Array.from({length:16},()=>new Array(16).fill(0));
const STACKS={
 'Pure':[[1,1]],
 'Octaves':[[1,1],[2,.5],[4,.25]],
 'Harmonic 1-8':[[1,1],[2,.5],[3,.33],[4,.25],[5,.2],[6,.17],[7,.14],[8,.12]],
 'Fifth Stack 2:3':[[1,1],[1.5,.6],[2,.4],[3,.25]],
 'Major 4:5:6':[[1,1],[1.25,.7],[1.5,.6]],
 'Minor 10:12:15':[[1,1],[1.2,.7],[1.5,.6]],
 'Bowl (inharmonic)':[[1,1],[2.71,.5],[5.2,.3],[8.4,.15]],
 'Earth (Year:Day)':[[1,1],[194.18/136.1,.6],[2,.3]],
 'Tine EP':[[1,1],[2,.25],[3,.05],[14,.08]],
 'Drawbar 888':[[.5,.8],[1,1],[1.5,.6],[2,.5],[3,.3],[4,.25]],
 'Hollow (odd)':[[1,1],[3,.33],[5,.2],[7,.14]],
 'Bell (FM-ish)':[[1,1],[2.76,.45],[5.4,.25],[8.93,.12]],
 'Mallet':[[1,1],[3.93,.35],[9.54,.1]],
 'Pipe Organ':[[.5,.5],[1,1],[2,.7],[3,.4],[4,.35],[6,.2],[8,.15]],
 'Strings Ensemble':[[1,1],[1.003,.8],[.997,.8],[2,.25]],
 'Sub + Fifth':[[.5,.9],[1,1],[1.5,.25]]};
/* ---------- factory library (48 patches) + drum kits ---------- */
const D={wave:'sawtooth',stack:'Pure',cutoff:6000,res:1,attack:.01,decay:.3,sustain:1,release:.6,uni:1,det:0,spread:0,sub:0,subOct:1,subWave:'sine',noise:0,fenv:0,fA:.005,fD:.3,fS:0,l1r:5.5,l1d:0,l2t:'filter',l2r:2,l2d:0,glide:0,mono:false,vs:.8,tune:0,punch:0,pdt:.06,drv:0,lay:0,layStack:'Strings Ensemble',layWave:'sawtooth',layAtk:.4,layOct:0,smp:'',sroot:60,sloop:0,sname:''};
function saveMarkers(){try{localStorage.setItem('gn_markers',JSON.stringify(G.markers||[]))}catch(e){}ev('markers')}
const SMP=new Map();function loadSample(id,buf){if(id&&buf)SMP.set(id,buf)}
const PR=(cat,name,idea,o)=>({cat,name,idea,P:Object.assign({},D,o)});
const LIB=[
 PR('Bass','Roots Sub','Deep, rounded reggae sine bass',{wave:'sine',stack:'Pure',cutoff:900,attack:.005,decay:.4,sustain:.85,release:.18,sub:.5,subOct:1,mono:true,glide:.03}),
 PR('Bass','Zion Analog','Warm detuned saw bass',{wave:'sawtooth',cutoff:700,res:3,fenv:.45,fD:.22,uni:2,det:9,sub:.4,release:.15,mono:true,glide:.02}),
 PR('Bass','Midnight 808','Long sliding sub with saturation',{wave:'sine',cutoff:2200,decay:1.6,sustain:0,release:.4,sub:.25,mono:true,glide:.12,noise:.02}),
 PR('Bass','Earth Pulse','Short filtered house bass',{wave:'square',cutoff:500,res:6,fenv:.6,fD:.12,decay:.18,sustain:.3,release:.08,sub:.3}),
 PR('Synth Keys','Astral Keys','Soft polyphonic analog keys',{wave:'triangle',stack:'Octaves',cutoff:3200,fenv:.25,fD:.4,decay:.8,sustain:.5,release:.5,uni:2,det:6,spread:.4}),
 PR('Synth Keys','Velvet Circuit','Warm filtered chord synth',{wave:'sawtooth',cutoff:1400,res:2,fenv:.3,fD:.5,decay:.9,sustain:.6,release:.7,uni:3,det:10,spread:.6}),
 PR('Synth Keys','Solar Digital','Bright additive keyboard',{wave:'sine',stack:'Harmonic 1-8',cutoff:9000,decay:.6,sustain:.45,release:.4}),
 PR('Synth Keys','After Hours','Dark stereo house keys',{wave:'square',stack:'Fifth Stack 2:3',cutoff:1100,res:3,fenv:.35,fD:.25,decay:.4,sustain:.35,release:.35,uni:2,det:8,spread:.8}),
 PR('Electric Piano','Golden Rhodes','Soft bell-like tine',{wave:'sine',stack:'Tine EP',cutoff:5000,attack:.004,decay:1.6,sustain:.25,release:.5,l2t:'amp',l2r:4.5,l2d:.15}),
 PR('Electric Piano','Neo Soul Velvet','Mellow, intimate electric piano',{wave:'sine',stack:'Tine EP',cutoff:2200,attack:.006,decay:2,sustain:.3,release:.6,vs:1}),
 PR('Electric Piano','Midnight Tines','Bright attack, chorus and warmth',{wave:'triangle',stack:'Tine EP',cutoff:6000,fenv:.3,fD:.15,decay:1.2,sustain:.3,release:.5,uni:2,det:7,spread:.6}),
 PR('Electric Piano','Vintage Temple','Tremolo and subtle saturation',{wave:'sine',stack:'Tine EP',cutoff:3500,decay:1.4,sustain:.35,release:.5,l2t:'amp',l2r:6,l2d:.35,noise:.01}),
 PR('Pads','Samadhi','Slowly evolving harmonic wash',{wave:'sine',stack:'Harmonic 1-8',cutoff:2500,attack:1.6,sustain:1,release:3.5,uni:3,det:7,spread:.8,l2t:'filter',l2r:.15,l2d:.5}),
 PR('Pads','Moonlight Nirvana','Airy nocturnal atmosphere',{wave:'triangle',stack:'Octaves',cutoff:3000,attack:1.2,release:4,uni:4,det:12,spread:1,noise:.04,l2t:'pan',l2r:.2,l2d:.6}),
 PR('Pads','Cosmic Ocean','Deep, wide filtered waves',{wave:'sawtooth',cutoff:900,res:3,attack:1.5,release:4,uni:5,det:14,spread:1,l2t:'filter',l2r:.1,l2d:.8,noise:.05}),
 PR('Pads',"Heaven's Gate",'Luminous sustained chord texture',{wave:'sawtooth',stack:'Major 4:5:6',cutoff:2600,attack:.9,release:3,uni:3,det:9,spread:.9}),
 PR('Leads',"Lion's Voice",'Expressive monophonic glide',{wave:'sawtooth',cutoff:2600,res:4,fenv:.35,fD:.3,sustain:.8,release:.25,mono:true,glide:.09,l1d:18,l1r:5.5}),
 PR('Leads','Solar Flame','Wide, bright unison saw',{wave:'sawtooth',cutoff:7000,res:1.5,uni:6,det:18,spread:1,release:.3}),
 PR('Leads','Dub Messenger','Rounded square-wave delay lead',{wave:'square',cutoff:1800,res:2,release:.35,mono:true,glide:.05,l1d:10}),
 PR('Leads','Astral Whistle','Smooth, breathy sine lead',{wave:'sine',cutoff:6000,attack:.06,release:.4,noise:.08,mono:true,glide:.07,l1d:14,l1r:5}),
 PR('Plucks','Sacred Kalimba','Short woody harmonic pluck',{wave:'sine',stack:'Mallet',cutoff:4000,attack:.002,decay:.5,sustain:0,release:.4}),
 PR('Plucks','Island Strings','Warm muted string-like attack',{wave:'sawtooth',cutoff:1200,fenv:.5,fD:.12,attack:.003,decay:.4,sustain:0,release:.3,uni:2,det:6}),
 PR('Plucks','Golden Arp','Bright rhythmic synth pluck',{wave:'square',cutoff:1600,res:5,fenv:.7,fD:.14,attack:.002,decay:.25,sustain:0,release:.2}),
 PR('Plucks','Crystal Drops','Delicate stereo bell plucks',{wave:'sine',stack:'Bell (FM-ish)',cutoff:9000,attack:.002,decay:.6,sustain:0,release:.6,uni:2,det:5,spread:1}),
 PR('Bells/Mallets','Temple Bowl','Long resonant metallic tones',{wave:'sine',stack:'Bowl (inharmonic)',cutoff:8000,attack:.004,decay:5,sustain:0,release:5}),
 PR('Bells/Mallets','Celestial Chimes','Shimmering high harmonics',{wave:'sine',stack:'Bell (FM-ish)',cutoff:12000,attack:.002,decay:3,sustain:0,release:3,uni:2,det:4,spread:1}),
 PR('Bells/Mallets','Bamboo Mallet','Hollow, percussive resonance',{wave:'triangle',stack:'Mallet',cutoff:3000,attack:.002,decay:.35,sustain:0,release:.3}),
 PR('Bells/Mallets','Crystal Gong','Slowly decaying inharmonic partials',{wave:'sine',stack:'Bowl (inharmonic)',cutoff:5000,attack:.01,decay:6,sustain:0,release:6,l2t:'amp',l2r:1.3,l2d:.25}),
 PR('Strings/Brass','Zion Strings','Warm layered ensemble synth',{wave:'sawtooth',stack:'Strings Ensemble',cutoff:3000,attack:.35,release:1,uni:3,det:10,spread:.9,l1d:6,l1r:5}),
 PR('Strings/Brass','Royal Brass','Filter-envelope brass swell',{wave:'sawtooth',cutoff:900,res:2,fenv:.55,fA:.12,fD:.6,fS:.4,attack:.06,release:.3,uni:2,det:6}),
 PR('Strings/Brass','Cosmic Cello','Dark expressive bowed texture',{wave:'sawtooth',cutoff:1500,attack:.25,release:.8,mono:true,glide:.06,l1d:12,l1r:5}),
 PR('Strings/Brass','Golden Horns','Punchy analog brass chords',{wave:'sawtooth',cutoff:1200,res:2,fenv:.6,fD:.25,fS:.3,attack:.02,release:.25,uni:2,det:5}),
 PR('Organ','Roots Bubble','Short reggae organ chords',{wave:'sine',stack:'Drawbar 888',cutoff:4000,attack:.003,decay:.15,sustain:0,release:.06}),
 PR('Organ','Cathedral Light','Rich additive pipe-organ texture',{wave:'sine',stack:'Pipe Organ',cutoff:7000,attack:.08,release:.8}),
 PR('Organ','Soul Sanctuary','Drawbar-style harmonic organ',{wave:'sine',stack:'Drawbar 888',cutoff:6000,attack:.005,release:.08,l2t:'amp',l2r:6.5,l2d:.12}),
 PR('Organ','Dub Chapel','Percussive organ with echo',{wave:'square',stack:'Drawbar 888',cutoff:2200,attack:.003,decay:.25,sustain:.2,release:.1}),
 PR('Drones/Healing','Sacred OM','Sustained harmonic drone',{wave:'sine',stack:'Harmonic 1-8',cutoff:1800,attack:2,release:5,uni:2,det:3,spread:.6}),
 PR('Drones/Healing','Heart Resonance','Soft, warm sustained tone',{wave:'sine',stack:'Octaves',cutoff:2500,attack:1.5,release:4,l2t:'amp',l2r:.25,l2d:.2}),
 PR('Drones/Healing','Sound Bath','Bowls and air, slowly breathing',{wave:'sine',stack:'Bowl (inharmonic)',cutoff:4000,attack:1,release:6,noise:.05,uni:2,det:4,spread:1,l2t:'pan',l2r:.12,l2d:.7}),
 PR('Drones/Healing','Deep Breath','Slow modulation and gentle swell',{wave:'triangle',stack:'Sub + Fifth',cutoff:1200,attack:2.5,release:5,noise:.06,l2t:'filter',l2r:.08,l2d:.6}),
 PR('Earth Frequencies','Gaia Pulse','Audible tone modulated at 7.83 Hz',{wave:'sine',stack:'Octaves',cutoff:3000,attack:.6,release:3,l2t:'amp',l2r:7.83,l2d:.5}),
 PR('Earth Frequencies','Earth OM','Earth year tone, 136.1 Hz family',{wave:'sine',stack:'Earth (Year:Day)',cutoff:2400,attack:1.2,release:4}),
 PR('Earth Frequencies','Lunar Tide','Moon-cycle tone family, slow tide',{wave:'triangle',stack:'Octaves',cutoff:2000,attack:1.5,release:4,l2t:'filter',l2r:.07,l2d:.6}),
 PR('Earth Frequencies','Solar Resonance','Sun-cycle tone family, bright and warm',{wave:'sine',stack:'Fifth Stack 2:3',cutoff:5000,attack:1,release:3.5,uni:2,det:5,spread:.8}),
 PR('Jah Rasta Signature','Be One','Warm spiritual chord texture',{wave:'sawtooth',stack:'Major 4:5:6',cutoff:2000,attack:.5,release:2.5,uni:3,det:8,spread:.9,l2t:'filter',l2r:.2,l2d:.3}),
 PR('Jah Rasta Signature','Spirit Calling','Breath-shaped flute-like synth',{wave:'sine',stack:'Hollow (odd)',cutoff:4500,attack:.08,release:.5,noise:.12,mono:true,glide:.05,l1d:16,l1r:5.2}),
 PR('Jah Rasta Signature','Transcending Ja','Soulful dub-inspired atmosphere',{wave:'square',stack:'Octaves',cutoff:1300,res:3,attack:.4,release:2.5,fenv:.3,fA:.6,fD:1.5,uni:2,det:9,spread:.8}),
 PR('Zion 808','Zion 808 Classic','Round sub with a short punch',{wave:'sine',cutoff:3000,attack:.003,decay:1.4,sustain:0,release:.25,punch:.45,pdt:.05,drv:.15,glide:.08,mono:true,vs:.5}),
 PR('Zion 808','Heavy Slide','Long gliding 808 with grit',{wave:'sine',cutoff:3500,attack:.003,decay:2.2,sustain:0,release:.35,punch:.5,pdt:.06,drv:.5,glide:.18,mono:true,vs:.5}),
 PR('Zion 808','Short Punch','Tight bouncy 808 for fast beats',{wave:'sine',cutoff:4000,attack:.002,decay:.45,sustain:0,release:.12,punch:.7,pdt:.035,drv:.3,glide:.05,mono:true,vs:.6}),
 PR('Zion 808','Distorted 808','Loud saturated 808 that cuts through',{wave:'sine',cutoff:5000,attack:.002,decay:1.6,sustain:0,release:.25,punch:.5,pdt:.05,drv:.85,glide:.1,mono:true,vs:.4}),
 PR('Zion 808','Dub Sub','Deep, clean dub low end',{wave:'sine',cutoff:900,attack:.004,decay:3,sustain:0,release:.4,punch:.2,pdt:.08,sub:.4,subWave:'sine',glide:.06,mono:true,vs:.5}),
 PR('Zion 808','Dancehall 808','Bright bouncy 808 for dancehall and trap',{wave:'triangle',cutoff:3800,attack:.002,decay:.9,sustain:0,release:.2,punch:.6,pdt:.03,drv:.4,glide:.07,mono:true,vs:.6}),
 PR('Zion Keys','Zion Rhodes','Warm tine electric piano with soft tremolo',{wave:'sine',stack:'Tine EP',cutoff:3500,attack:.004,decay:1.8,sustain:.25,release:.6,l2t:'amp',l2r:4.2,l2d:.25,vs:.85}),
 PR('Zion Keys','Rhodes + Strings','Electric piano with a slow string layer',{wave:'sine',stack:'Tine EP',cutoff:3800,attack:.004,decay:1.8,sustain:.25,release:.9,l2t:'amp',l2r:4.2,l2d:.2,lay:.45,layStack:'Strings Ensemble',layWave:'sawtooth',layAtk:.6,vs:.85}),
 PR('Zion Keys','Midnight Keys','Soft, sad late-night piano',{wave:'triangle',stack:'Harmonic 1-8',cutoff:2200,attack:.005,decay:2.4,sustain:.2,release:1.2,lay:.22,layStack:'Strings Ensemble',layWave:'triangle',layAtk:.9,vs:.9}),
 PR('Zion Keys','Bell Piano','Glassy bell-like keys',{wave:'sine',stack:'Bell (FM-ish)',cutoff:7000,attack:.003,decay:2.6,sustain:.1,release:1.4,vs:.85}),
 PR('Zion Keys','Mallet Keys','Wooden mallet tone',{wave:'sine',stack:'Mallet',cutoff:6000,attack:.002,decay:.9,sustain:0,release:.5,vs:.9}),
 PR('Zion Keys','Organ Dub','Reggae bubble organ',{wave:'sine',stack:'Drawbar 888',cutoff:5000,attack:.005,decay:.3,sustain:1,release:.12,l2t:'amp',l2r:6,l2d:.2,vs:.6}),
 PR('Jah Rasta Signature','Wiz Up','Expressive psychedelic synth lead',{wave:'sawtooth',stack:'Fifth Stack 2:3',cutoff:2500,res:6,fenv:.5,fD:.3,mono:true,glide:.08,l1d:20,l2t:'filter',l2r:3,l2d:.5})];
const KITS={
 'Zion 808':{k:[160,40,.55],s:[1500,.2,200],h:[9000,.05],o:.35,tom:1,clap:1600,drive:.15,desc:'Huge subs, punchy kicks, metallic hats, futuristic percussion'},
 'One Drop Reggae':{k:[120,55,.35],s:[2500,.12,330],h:[7000,.04],o:.25,tom:1.2,clap:1200,rimX:1,desc:'Warm kick, cross-stick, rimshots, shaker and dub percussion'},
 'Trap':{k:[180,38,.8],s:[1800,.16,220],h:[10000,.03],o:.3,tom:.9,clap:1900,desc:'Sliding 808s, sharp claps, rapid hats, dark accents'},
 'Boom Bap':{k:[110,48,.3],s:[900,.25,180],h:[6000,.07],o:.4,tom:1,clap:1300,dust:1,desc:'Dusty kicks, crunchy snares, loose hats, vinyl texture'},
 'Afro House':{k:[140,45,.5],s:[2200,.14,260],h:[8500,.04],o:.3,tom:1.5,clap:1500,desc:'Deep kick, congas and bongos on the toms, syncopated shakers'},
 'Healing Percussion':{k:[90,50,.6],s:[3000,.08,400],h:[5000,.09],o:.5,tom:.7,clap:1100,soft:1,desc:'Soft hand drums, bells, woodblock and air'}};

/* ---------- mixer tracks (like Logic channel strips) ---------- */
/* ---------- TRACKS (like Logic): drums · software instrument · audio · ESSI · lab ---------- */
const SYN=['wave','stack','cutoff','res','attack','decay','sustain','release','uni','det','spread','sub','subOct','subWave','noise','fenv','fA','fD','fS','l1r','l1d','l2t','l2r','l2d','glide','mono','vs','tune','punch','pdt','drv','lay','layStack','layWave','layAtk','layOct','smp','sroot','sloop','sname'];
const TCOL={drums:'#FF3434',inst:'#FFC928',audio:'#4FC3FF',essi:'#8270FF',lab:'#00FF85'};
const TICON={drums:'🥁',inst:'🎹',audio:'🎵',essi:'🤖',lab:'🔔'};
const pickSyn=P=>Object.fromEntries(SYN.map(k=>[k,P[k]]));
const blankPat=()=>Array.from({length:16},()=>new Array(16).fill(0));
G.tracks=null;G.armInst='keys';G.armDrum='drums';G.undo=[];
G.mix=(()=>{try{return JSON.parse(st('gn_mix')||'{}')||{}}catch(e){return {}}})();
function TRACKS_(){return G.tracks?G.tracks.map(t=>t.id):['drums','keys','song','essi','lab']}
Object.defineProperty(window,'__gnTracks',{get:()=>G.tracks,configurable:true});
function loadTracks(){if(G.tracks)return;let t=null;try{t=JSON.parse(st('gn_tracks')||'null')}catch(e){}
  if(t&&t.length){G.tracks=t;G.tracks.forEach(x=>{if(x.type==='drums'&&!x.pat)x.pat=blankPat();if(x.type==='inst'){x.notes=x.notes||[];x.P=Object.assign(pickSyn(G.P),x.P||{})}})}
  else G.tracks=[{id:'drums',type:'drums',name:'Zion Drums',pat},{id:'keys',type:'inst',name:'Frequency Creator',P:pickSyn(G.P),notes:G.notes},{id:'song',type:'audio',name:'My Song'},{id:'essi',type:'essi',name:'ESSI Live Jam'},{id:'lab',type:'lab',name:'Resonance Lab'}];
  G.armInst=st('gn_armI')||'keys';G.armDrum=st('gn_armD')||'drums';if(!trk_(G.armInst,'inst'))G.armInst=(G.tracks.find(x=>x.type==='inst')||{}).id;if(!trk_(G.armDrum,'drums'))G.armDrum=(G.tracks.find(x=>x.type==='drums')||{}).id;
  const a=trk_(G.armDrum);if(a)pat=a.pat;const k=trk_(G.armInst);if(k){G.notes=k.notes;Object.assign(G.P,k.P)}
  G.tracks.forEach(x=>{x.col=x.col||TCOL[x.type];mixOf(x.id)})}
function trk_(id,type){const t=(G.tracks||[]).find(x=>x.id===id);return t&&(!type||t.type===type)?t:null}
function mixOf(id){G.mix[id]=Object.assign({vol:id==='essi'?.7:1,pan:0,mute:false,solo:false},G.mix[id]||{});return G.mix[id]}
function saveTracks(){if(!G.tracks)return;EVC.clear();const a=trk_(G.armInst);if(a&&a.type==='inst')a.P=pickSyn(G.P);st('gn_tracks',JSON.stringify(G.tracks));st('gn_armI',G.armInst||'');st('gn_armD',G.armDrum||'');ev('tracks')}
function newId(type){let i=1,b=type==='inst'?'k':type==='drums'?'d':type;while(trk_(b+i))i++;return b+i}
function pushUndo(){G.undo.push({tracks:JSON.stringify(G.tracks),song:G.song,armI:G.armInst,armD:G.armDrum,mix:JSON.stringify(G.mix)});if(G.undo.length>30)G.undo.shift()}
function undoTracks(){const u=G.undo.pop();if(!u)return false;G.tracks=JSON.parse(u.tracks);G.mix=JSON.parse(u.mix);G.song=u.song;G.armInst=u.armI;G.armDrum=u.armD;const a=trk_(G.armDrum);if(a)pat=a.pat;const k=trk_(G.armInst);if(k){G.notes=k.notes;Object.assign(G.P,k.P)}if(M){TRACKS_().forEach(id=>{bus(id);wireFX(id)})}applyMix();saveTracks();uiAfterArm();return true}
function addTrack(type,after){loadTracks();pushUndo();const singles={audio:'song',essi:'essi',lab:'lab'};if(singles[type]&&trk_(singles[type])){return trk_(singles[type])}
  const id=singles[type]||newId(type),n={drums:'Zion Drums',inst:'Frequency Creator',audio:'My Song',essi:'ESSI Live Jam',lab:'Resonance Lab'}[type];const cnt=G.tracks.filter(x=>x.type===type).length;
  const t={id,type,name:cnt&&!singles[type]?`${n} ${cnt+1}`:n,col:TCOL[type],auto:true};if(type==='drums')t.pat=blankPat();if(type==='inst'){t.P=pickSyn(G.P);t.notes=[]}
  const i=after?G.tracks.findIndex(x=>x.id===after):-1;G.tracks.splice(i<0?G.tracks.length:i+1,0,t);mixOf(id);if(M)bus(id);applyMix();
  if(type==='inst')armTrack(id);else if(type==='drums')armTrack(id);saveTracks();return t}
function dupTrack(id){loadTracks();const t=trk_(id);if(!t)return null;if(!['drums','inst'].includes(t.type)){return null}pushUndo();const c=JSON.parse(JSON.stringify(t));c.id=newId(t.type);c.name=t.name+' copy';
  G.tracks.splice(G.tracks.indexOf(t)+1,0,c);G.mix[c.id]=Object.assign({},mixOf(id),{solo:false});if(M)bus(c.id);applyMix();armTrack(c.id);saveTracks();return c}
function delTrack(id){loadTracks();const t=trk_(id);if(!t)return false;if(t.type!=='audio'&&t.type!=='lab'&&t.type!=='essi'&&G.tracks.filter(x=>x.type===t.type).length===1&&t.type==='inst'&&false)return false;
  pushUndo();if(t.type==='inst')G.voices.forEach((v,k)=>{if(typeof k==='string'&&k.startsWith(id+':'))noteOff(k,0,true,true)});
  if(t.type==='audio'&&G.song){songStop()}
  G.tracks.splice(G.tracks.indexOf(t),1);if(t.type==='inst'&&G.armInst===id){const n=G.tracks.find(x=>x.type==='inst');G.armInst=n?n.id:null;if(n){G.notes=n.notes;Object.assign(G.P,n.P)}else G.notes=[]}
  if(t.type==='drums'&&G.armDrum===id){const n=G.tracks.find(x=>x.type==='drums');G.armDrum=n?n.id:null;pat=n?n.pat:blankPat()}
  if(M&&M.trk[id])M.trk[id].in.gain.value=0;saveTracks();uiAfterArm();return true}
function renameTrack(id,name,auto){const t=trk_(id);if(t&&name){t.name=String(name).slice(0,40);t.auto=!!auto;saveTracks()}}
function colorTrack(id,col){const t=trk_(id);if(t){t.col=col;saveTracks()}}
function moveTrack(id,to){const t=trk_(id);if(!t)return;const i=G.tracks.indexOf(t);G.tracks.splice(i,1);G.tracks.splice(clamp(to,0,G.tracks.length),0,t);saveTracks()}
function armTrack(id){const t=trk_(id);if(!t)return;if(t.type==='inst'){const a=trk_(G.armInst);if(a&&a.type==='inst')a.P=pickSyn(G.P);G.armInst=id;G.notes=t.notes;Object.assign(G.P,t.P)}
  else if(t.type==='drums'){if(!(G.editReg&&G.editReg.tid===id)){G.armDrum=id;pat=t.pat;G.editReg=null}else G.armDrum=id}st('gn_armI',G.armInst||'');st('gn_armD',G.armDrum||'');uiAfterArm();ev('arm',id)}
function uiAfterArm(){if(!G.built)return;try{$('gnWave').value=G.P.wave;$('gnStack').value=G.P.stack;document.querySelectorAll('.gn-knob').forEach(drawKnob);drawStack();stackInfo();drawRing();renderPads();uiLink()}catch(e){}}
G.cyc=(()=>{try{return JSON.parse(st('gn_cyc')||'null')||{on:false,s:0,e:4}}catch(e){return {on:false,s:0,e:4}}})();G.from=0;
function bus(id,m){m=m||M;if(!m.trk[id]){const c=m.bus.context,g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():c.createGain(),a=c.createAnalyser(),sp=c.createChannelSplitter(2),aL=c.createAnalyser(),aR=c.createAnalyser(),sR=c.createGain(),sD=c.createGain();a.fftSize=aL.fftSize=aR.fftSize=512;sR.gain.value=0;sD.gain.value=0;p.connect(m.bus);p.connect(a);p.connect(sp);sp.connect(aL,0);sp.connect(aR,1);p.connect(sR);sR.connect(m.verb);p.connect(sD);sD.connect(m.dl);m.trk[id]={in:g,p,a,aL,aR,sR,sD,fx:[]};wireFX(id,m)}return m.trk[id]}
/* insert plug-ins: track input → FX slots → pan/fader */
function wireFX(id,m){m=m||M;const b=m.trk[id];if(!b)return;const c=m.bus.context;try{b.in.disconnect()}catch(e){}b.fx.forEach(f=>f.kill());b.fx=[];const t=trk_(id),list=(t&&t.fx)||[];let node=b.in;
  if(window.ZionFX)list.forEach(d=>{if(!ZionFX.DEFS[d.type])return;const f=ZionFX.create(c,d.type,d.P,G.bpm);if(f.nodes.sync)f.nodes.sync((typeof OfflineAudioContext!=='undefined'&&c instanceof OfflineAudioContext)?0:(G.playing?G.startT:c.currentTime));if(d.on===false)f.bypass(true);node.connect(f.in);node=f.out;b.fx.push(f)});node.connect(b.p)}
function fxList(id){const t=trk_(id);if(!t)return null;t.fx=t.fx||[];return t.fx}
function addFX(id,type,slot){const L=fxList(id);if(!L||!window.ZionFX||!ZionFX.DEFS[type])return;pushUndo();const d={type,on:true,P:ZionFX.defaults(type)};if(slot==null||slot>=L.length)L.push(d);else L.splice(slot,0,d);if(M&&M.trk&&M.trk[id])wireFX(id);saveTracks();ev('fx',id);return L.indexOf(d)}
function removeFX(id,slot){const L=fxList(id);if(!L||!L[slot])return;pushUndo();L.splice(slot,1);if(M&&M.trk&&M.trk[id])wireFX(id);saveTracks();ev('fx',id)}
function replaceFX(id,slot,type){const L=fxList(id);if(!L||!L[slot])return;L[slot]={type,on:true,P:ZionFX.defaults(type)};if(M&&M.trk&&M.trk[id])wireFX(id);saveTracks();ev('fx',id)}
function setFX(id,slot,k,v){const L=fxList(id);if(!L||!L[slot])return;L[slot].P[k]=v;const f=M&&M.trk&&M.trk[id]&&M.trk[id].fx[slot];if(f)f.set(k,v);clearTimeout(setFX.t);setFX.t=setTimeout(saveTracks,300)}
function bypassFX(id,slot,off){const L=fxList(id);if(!L||!L[slot])return;L[slot].on=!off;const f=M&&M.trk&&M.trk[id]&&M.trk[id].fx[slot];if(f)f.bypass(off);saveTracks();ev('fx',id)}
function moveFX(id,from,to){const L=fxList(id);if(!L||!L[from])return;const [d]=L.splice(from,1);L.splice(to,0,d);if(M&&M.trk&&M.trk[id])wireFX(id);saveTracks();ev('fx',id)}
function applyMix(m,noMute){m=m||M;if(!m||!m.trk)return;const ids=TRACKS_();const anySolo=ids.some(k=>mixOf(k).solo);ids.forEach(k=>{const x=mixOf(k),t=bus(k,m);const on=noMute||(!x.mute&&(!anySolo||x.solo));
  t.in.gain.value=on?x.vol*x.vol:0;if(t.p.pan)t.p.pan.value=x.pan;t.sR.gain.value=x.sendR||0;t.sD.gain.value=x.sendD||0})}
function setMix(k,prop,v){mixOf(k)[prop]=v;st('gn_mix',JSON.stringify(G.mix));applyMix();ev('mix',{k,prop,v})}
/* ---------- REGIONS (Logic-style): notes live on the track, regions are windows with their own parameters ---------- */
let RID=1;const rid=()=>'r'+Date.now().toString(36)+(RID++);
const RDEF={loop:false,q:0,qs:50,tr:0,vel:0,gate:100,dly:0,mute:false};
function regs(t){if(!t)return [];if(!t.regions){t.regions=[];if(t.type==='drums')t.regions.push(Object.assign({id:rid(),s:0,len:16,name:t.name},RDEF,{loop:true}));if(t.type==='inst')ensureRegions(t,true)}return t.regions}
function inReg(r,s){return s>=r.s&&s<r.s+r.len}
function ensureRegions(t,quiet){if(!t||t.type!=='inst')return;t.regions=t.regions||[];const R=t.regions;let made=false;
  t.notes.forEach(n=>{if(R.some(r=>inReg(r,n.s)))return;const a=Math.floor(n.s/16)*16,b=Math.max(a+16,Math.ceil((n.s+n.len)/16)*16);const near=R.find(r=>r.s+r.len===a||r.s===b);if(near){if(near.s+near.len===a)near.len=b-near.s;else{near.len+=near.s-a;near.s=a}}else R.push(Object.assign({id:rid(),s:a,len:b-a,name:t.name},RDEF));made=true});
  R.sort((a,b)=>a.s-b.s);if(made){EVC.delete(t.id);if(!quiet)ev('regions',t.id)}}
const EVC=new Map();function dirtyEv(id){if(id)EVC.delete(id);else EVC.clear()}
function horizon(){return Math.max(arrBarsRaw()+8,G.cyc&&G.cyc.on?G.cyc.e+8:0,64)*16}
function events(t){if(!t||t.type!=='inst')return [];const c=EVC.get(t.id);if(c)return c;const out=[],R=regs(t).slice().sort((a,b)=>a.s-b.s),H=horizon(),tp=t.tp||{};
  R.forEach((r,i)=>{if(r.mute)return;const next=R[i+1]?R[i+1].s:Infinity,end=r.loop?Math.min(next,H):r.s+r.len,ns=t.notes.filter(n=>inReg(r,n.s)),sd=60/G.bpm/4,dl=((r.dly||0)+(tp.dly||0))/1000/sd;
    for(let off=0;r.s+off<end;off+=r.len){ns.forEach(n=>{let st=n.s-r.s;if(r.q>0){let g=Math.round(st/r.q);st=g*r.q;if(g%2===1)st+=(r.qs-50)/50*r.q*.5}let s=r.s+off+st+dl;if(s>=end||s<0)return;
      const m=clamp(n.m+(r.tr||0)+(tp.tr||0),0,127),v=clamp(n.v+((r.vel||0)+(tp.vel||0))/127,.02,1),len=Math.max(.05,n.len*(r.gate||100)/100);out.push({s,len,m,v,src:n})});if(!r.loop)break}});
  out.sort((a,b)=>a.s-b.s);EVC.set(t.id,out);return out}
function drumReg(t,abs){const R=regs(t);if(!R.length)return null;const S=R.slice().sort((a,b)=>a.s-b.s);for(let i=0;i<S.length;i++){const r=S[i];if(r.mute)continue;const next=S[i+1]?S[i+1].s:Infinity,end=r.loop?next:r.s+r.len;if(abs>=r.s&&abs<end)return r}return null}
function drumOn(t,abs){return !!drumReg(t,abs)}
const clP=p=>p.map(r=>r.slice());
function patAt(t,abs){const r=drumReg(t,abs);return (r&&r.pat)||t.pat}
function editRegion(tid,id){const t=trk_(tid);if(!t||t.type!=='drums')return false;const r=regionById(t,id);if(!r)return false;if(!r.pat)r.pat=clP(t.pat);if(G.armDrum!==tid)armTrack(tid);G.editReg={tid,id};pat=r.pat;try{drawRing();renderPads()}catch(e){}ev('editreg',{tid,id});return true}
function editTrackPat(){G.editReg=null;const a=trk_(G.armDrum);if(a)pat=a.pat;try{drawRing();renderPads()}catch(e){}ev('editreg',null)}
function regionById(t,id){return regs(t).find(r=>r.id===id)}
function splitRegion(tid,step){const t=trk_(tid);if(!t)return null;const r=regs(t).find(r=>inReg(r,step)&&step>r.s);if(!r)return null;pushUndo();const b=Object.assign({},r,{id:rid(),s:step,len:r.s+r.len-step,loop:false});if(r.pat)b.pat=clP(r.pat);r.len=step-r.s;r.loop=false;t.regions.push(b);t.regions.sort((a,b)=>a.s-b.s);dirtyEv(tid);saveTracks();ev('regions',tid);return b}
function moveRegion(tid,id,ns,copy){const t=trk_(tid),r=regionById(t,id);if(!r)return null;ns=Math.max(0,Math.round(ns));pushUndo();const d=ns-r.s;let target=r;
  if(copy){target=Object.assign({},r,{id:rid(),s:ns});if(r.pat)target.pat=clP(r.pat);if(t.type==='inst')t.notes.filter(n=>inReg(r,n.s)).forEach(n=>t.notes.push(Object.assign({},n,{s:n.s+d})));t.regions.push(target)}
  else{if(t.type==='inst')t.notes.forEach(n=>{if(inReg(r,n.s))n._mv=1});t.notes&&t.notes.forEach(n=>{if(n._mv){n.s+=d;delete n._mv}});r.s=ns}
  t.regions.sort((a,b)=>a.s-b.s);dirtyEv(tid);saveTracks();ev('regions',tid);return target}
function resizeRegion(tid,id,len){const t=trk_(tid),r=regionById(t,id);if(!r)return;r.len=Math.max(1,Math.round(len));dirtyEv(tid);saveTracks();ev('regions',tid)}
function repeatRegion(tid,id,times){const t=trk_(tid),r=regionById(t,id);if(!r)return null;let last=r;for(let k=0;k<(times||1);k++)last=moveRegion(tid,last.id,last.s+last.len,true);return last}
function deleteRegion(tid,id){const t=trk_(tid),r=regionById(t,id);if(!r)return;pushUndo();if(t.type==='inst'){for(let i=t.notes.length-1;i>=0;i--)if(inReg(r,t.notes[i].s))t.notes.splice(i,1)}t.regions.splice(t.regions.indexOf(r),1);dirtyEv(tid);saveTracks();ev('regions',tid)}
function setRegion(tid,id,k,v){const t=trk_(tid),r=regionById(t,id);if(!r)return;r[k]=v;dirtyEv(tid);saveTracks();ev('regions',tid)}
function copyRegion(tid,id){const t=trk_(tid),r=regionById(t,id);if(!r)return null;return {type:t.type,r:JSON.parse(JSON.stringify(r)),notes:t.type==='inst'?t.notes.filter(n=>inReg(r,n.s)).map(n=>Object.assign({},n,{s:n.s-r.s})):[]}}
function pasteRegion(tid,clip,at){const t=trk_(tid);if(!t||!clip||clip.type!==t.type)return null;pushUndo();const r=Object.assign({},clip.r,{id:rid(),s:Math.max(0,Math.round(at))});if(t.type==='inst')clip.notes.forEach(n=>t.notes.push(Object.assign({},n,{s:n.s+r.s})));regs(t).push(r);t.regions.sort((a,b)=>a.s-b.s);dirtyEv(tid);saveTracks();ev('regions',tid);return r}
function setTrackParam(tid,k,v){const t=trk_(tid);if(!t)return;t.tp=t.tp||{};t.tp[k]=v;dirtyEv(tid);saveTracks();ev('regions',tid)}
function arrBarsRaw(){loadTracks();return Math.max(1,...G.tracks.map(t=>t.type==='inst'?Math.ceil(Math.max(0,...regs(t).map(r=>r.s+r.len),...t.notes.map(n=>n.s+n.len))/16):t.type==='drums'?Math.ceil(Math.max(0,...regs(t).filter(r=>!r.loop).map(r=>r.s+r.len))/16):0))}
function arrBars(){loadTracks();const kl=arrBarsRaw()*16;const sl=G.song&&G.song.buf?G.song.buf.duration/(60/G.song.bpm*4):0;return Math.max(1,Math.ceil(kl/G.steps),Math.ceil(sl))}
/* ---------- events (the Teacher listens to these) ---------- */
const EV=[];function ev(n,d){if(G.offline)return;EV.forEach(f=>{try{f(n,d)}catch(e){}})}
G.sus=false;G.susHeld=new Set();G.oct=0;G.lq=st('gn_lq')||'bar';G.bank=st('gn_bank')||'A';
const SIM={name:'Launchkey 25 MK4 (SIMULATED)',id:'sim'};
function sim(bytes){midiIn({data:bytes},SIM)}
/* ---------- audio engine ---------- */
let M={};
function ctx(){
  if(G.ctx)return G.ctx;
  const c=G.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});M=chain(c);return c}
function chain(c){
  const master=c.createGain();master.gain.value=G.P.vol;
  const filt=c.createBiquadFilter();filt.type='lowpass';filt.frequency.value=18000;filt.Q.value=.7;
  const shaper=c.createWaveShaper();setDrive(shaper,G.P.drive);
  const dry=c.createGain();const verb=c.createConvolver();verb.buffer=irBuf(c,2.6);const vSend=c.createGain();vSend.gain.value=G.P.reverb;
  const dl=c.createDelay(2);dl.delayTime.value=60/G.bpm*.75;const fb=c.createGain();fb.gain.value=.35;const dSend=c.createGain();dSend.gain.value=G.P.delay;
  const bus=c.createGain();const ana=c.createAnalyser();ana.fftSize=2048;
  bus.connect(filt);filt.connect(shaper);shaper.connect(dry);dry.connect(master);
  shaper.connect(vSend);vSend.connect(verb);verb.connect(master);
  shaper.connect(dSend);dSend.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(master);
  master.connect(ana);ana.connect(c.destination);
  const m={bus,filt,shaper,vSend,dSend,dl,verb,master,ana,trk:{}};loadTracks();TRACKS_().forEach(id=>tbus(id,m));applyMix(m);return m}
function tbus(id,m){return bus(id,m)}
function irBuf(c,sec){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/c.sampleRate;lp=lp*.6+(Math.random()*2-1)*.4;d[i]=lp*Math.exp(-2.6*t)*(t<.03?t/.03:1)}}return b}
function setDrive(sh,amt){const k=amt*60,n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=k?(1+k)*x/(1+k*Math.abs(x)):x}sh.curve=cv}
function noiseBuf(c){if(M.noise)return M.noise;const n=c.sampleRate,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return M.noise=b}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}

/* built-in pad sounds (synthesized, so they work offline with no samples) */
function drum(kind,t,v,out,kit){const c=ctx();out=out||bus(G.armDrum||'drums').in;const K=KITS[kit]||KITS['Zion 808'];const g=c.createGain();g.connect(out);const V=K.soft?v*.8:v;
  const TF=G.tuneF||1;const osc=(type,f)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f*TF,t);const er=o.frequency.exponentialRampToValueAtTime.bind(o.frequency);o.frequency.exponentialRampToValueAtTime=(v,tt)=>er(v*TF,tt);return o};
  const nz=()=>{const s=c.createBufferSource();s.buffer=noiseBuf(c);return s};
  const stopAt=(n,d)=>{n.start(t);n.stop(t+d+.05)};
  switch(kind){
   case'kick':{const o=osc('sine',K.k[0]);o.frequency.exponentialRampToValueAtTime(K.k[1],t+.12);o.connect(g);env(g,t,.003,1.2*V,K.k[2]);stopAt(o,K.k[2]+.05);if(K.dust){const n=nz(),f=c.createBiquadFilter(),gg=c.createGain();f.type='bandpass';f.frequency.value=3000;n.connect(f);f.connect(gg);gg.connect(g);gg.gain.value=.06;stopAt(n,.05)}break}
   case'sub':{const o=osc('sine',110);o.frequency.exponentialRampToValueAtTime(36,t+.5);o.connect(g);env(g,t,.005,1.1*V,1.1);stopAt(o,1.2);break}
   case'snare':{const n=nz(),f=c.createBiquadFilter();f.type='highpass';f.frequency.value=K.s[0];n.connect(f);f.connect(g);env(g,t,.002,.7*V,K.s[1]);stopAt(n,K.s[1]+.05);
     const o=osc('triangle',K.s[2]),g2=c.createGain();o.connect(g2);g2.connect(out);env(g2,t,.002,.5*V,.1);stopAt(o,.12);break}
   case'hat':case'ohat':case'shaker':{const n=nz(),f=c.createBiquadFilter();f.type=kind==='shaker'?'bandpass':'highpass';f.frequency.value=kind==='shaker'?6500:K.h[0];n.connect(f);f.connect(g);const d=kind==='ohat'?K.o:kind==='shaker'?.09:K.h[1];env(g,t,kind==='shaker'?.02:.001,.45*V,d);stopAt(n,d+.05);break}
   case'clap':{const n=nz(),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=K.clap;f.Q.value=.8;n.connect(f);f.connect(g);
     g.gain.setValueAtTime(.0001,t);[0,.012,.024].forEach(o=>{g.gain.setValueAtTime(.8*V,t+o);g.gain.exponentialRampToValueAtTime(.05,t+o+.01)});g.gain.exponentialRampToValueAtTime(.0001,t+.25);stopAt(n,.28);break}
   case'rim':{const o=osc('square',1700),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1700;o.connect(f);f.connect(g);env(g,t,.001,.5*V,.04);stopAt(o,.06);break}
   case'tomL':case'tomH':{const b=(kind==='tomL'?110:180)*K.tom,o=osc('sine',b*1.6);o.frequency.exponentialRampToValueAtTime(b,t+.15);o.connect(g);env(g,t,.003,.9*V,.35);stopAt(o,.4);break}
   case'bowl':{const f0=mtof(60);[[1,1],[2.71,.5],[5.2,.3],[8.4,.15]].forEach(([r,a])=>{const o=osc('sine',f0*r),gg=c.createGain();o.connect(gg);gg.connect(g);env(gg,t,.004,a*.5*V,4/r);stopAt(o,4)});g.gain.value=1;break}
   case'om':case'earthday':case'schumann':{const f=kind==='om'?136.1:kind==='earthday'?194.18:7.83*32;
     const o=osc('sine',f),o2=osc('sine',f*2),g2=c.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2);g2.connect(g);
     if(kind==='schumann'){const l=osc('sine',7.83),lg=c.createGain();lg.gain.value=.35*V;l.connect(lg);lg.connect(g.gain);stopAt(l,2.6)}
     env(g,t,.25,.5*V,2.4);stopAt(o,2.7);stopAt(o2,2.7);break}
   case'rain':{for(let i=0;i<14;i++){const tt=t+Math.random()*.9,o=c.createOscillator(),gg=c.createGain();o.type='sine';const f=13000+Math.random()*9000;o.frequency.setValueAtTime(f,tt);o.frequency.exponentialRampToValueAtTime(f*1.4,tt+.03);o.connect(gg);gg.connect(g);env(gg,tt,.001,.12*V,.04);o.start(tt);o.stop(tt+.08)}g.gain.value=1;break}
   case'whistler':{const o=osc('sine',6500);o.frequency.exponentialRampToValueAtTime(700,t+1.6);o.connect(g);env(g,t,.02,.35*V,1.7);stopAt(o,1.8);break}
  }}
G.padset=(()=>{try{return JSON.parse(st('gn_padset')||'{}')}catch(e){return {}}})();G.choke={};
function PS(i){const k=G.bank+i;return Object.assign({tune:0,decay:1,pan:0,choke:0},G.padset[k]||{})}
function setPS(i,k,v){const key=G.bank+i;G.padset[key]=Object.assign(PS(i),{[k]:v});st('gn_padset',JSON.stringify(G.padset));ev('padset',{i,k,v})}
function playPad(i,v,t,tid){const c=ctx(),p=pads[i],ps=PS(i);let OUT=bus(tid||G.armDrum||'drums').in;t=t||c.currentTime;v=clamp(v==null?.9:v,0,1);const V=Math.pow(v,1.4);
  const hit=c.createGain();if(ps.pan&&c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=ps.pan;hit.connect(pn);pn.connect(OUT)}else hit.connect(OUT);OUT=hit;
  if(ps.choke){(G.choke[ps.choke]||[]).forEach(h=>{if(h.i!==i){try{h.g.gain.cancelScheduledValues(t);h.g.gain.setTargetAtTime(0,t,.008)}catch(e){}}});G.choke[ps.choke]=[{i,g:hit}]}
  if(ps.decay<1){hit.gain.setValueAtTime(1,t);hit.gain.setTargetAtTime(0,t+.02+ps.decay*.4,Math.max(.01,ps.decay*.25))}
  if(p.buf){
    if(p.mode==='loop'){if(G.loops[i]){stopLoop(i);return}const s=c.createBufferSource(),g=c.createGain();s.buffer=p.buf;s.loop=true;s.playbackRate.value=Math.pow(2,(ps.tune||0)/12);g.gain.value=V*p.gain;s.connect(g);g.connect(OUT);t=launchT(t);s.start(t);G.loops[i]={s,g};padLit(i,v,true);return}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=p.buf;s.playbackRate.value=Math.pow(2,(ps.tune||0)/12);g.gain.value=V*p.gain;s.connect(g);g.connect(OUT);s.start(t);
    if(p.mode==='gate')G.loops['g'+i]={s,g};
  }else{G.tuneF=Math.pow(2,(ps.tune||0)/12);try{drum(p.kind,t,V*p.gain,OUT,(trk_(tid||G.armDrum)||{}).kit)}finally{G.tuneF=1}}
  if(G.offline)return;
  if(G.rec&&G.playing&&t<=c.currentTime+.01&&(!G.recTo||G.recTo===(tid||G.armDrum)))recordHit(i,v);
  if(G.out&&G.echo&&t<=c.currentTime+.01)try{G.out.send([0x99,36+i,Math.round(v*127)]);G.out.send([0x89,36+i,0],performance.now()+120)}catch(e){}
  const delay=Math.max(0,(t-c.currentTime)*1000);setTimeout(()=>padLit(i,v),delay);if(t<=c.currentTime+.01)ev('pad',{i,v})}
function launchT(t){if(!G.playing||G.lq==='off'||G.sync==='ext')return t;const c=ctx(),sd=stepDur(),grid=G.lq==='bar'?G.steps:4;const p=(c.currentTime-G.startT)/sd;const nxt=Math.ceil((p+.02)/grid)*grid;return Math.max(t,G.startT+nxt*sd)}
function closeHeld(){Object.keys(G.held).forEach(m=>{const h=G.held[m];G.notes.push({s:h.s,len:Math.max(.25,pos16()-h.s),m:+m,v:h.v})});G.held={}}
function stopLoop(i){const l=G.loops[i];if(!l)return;try{l.g.gain.setTargetAtTime(0,ctx().currentTime,.05);l.s.stop(ctx().currentTime+.3)}catch(e){}delete G.loops[i];padLit(i,0,false)}
function padRelease(i){const l=G.loops['g'+i];if(l){try{l.g.gain.setTargetAtTime(0,ctx().currentTime,.03);l.s.stop(ctx().currentTime+.2)}catch(e){}delete G.loops['g'+i]}}

/* ---------- Frequency Creator synth (8 oscillators per voice) ---------- */
const GMD={35:0,36:0,37:5,38:1,39:4,40:1,41:6,42:2,43:6,44:2,45:7,46:3,47:7,48:7,49:9,50:7,51:8};
function drumPadFor(m){if(GMD[m]!=null)return GMD[m];if(m>=52&&m<60)return 8+(m-52);return ((m-36)%16+16)%16}
const LIVE_DRUM_HELD=new Map();
function setLive(id){const t=trk_(id);const was=G.live;G.live=id||null;G.kbDrums=t&&t.type==='drums'?id:null;G.kbOff=!!(t&&t.type==='audio');if(was!==G.live){G.voices.forEach((vo,k)=>{if(!vo.pb)noteOff(k,undefined,true,true)});G.susHeld&&G.susHeld.clear();G.sus=false;LIVE_DRUM_HELD.clear();ev('live',{id:G.live,drums:!!G.kbDrums})}}
function noteOn(m,v,t,pb,tid,Pov){if(!pb&&tid==null&&G.kbOff)return;if(!pb&&tid==null&&G.kbDrums&&typeof m==='number'){const i=drumPadFor(m);LIVE_DRUM_HELD.set(m,i);playPad(i,v==null?.9:v,undefined,G.kbDrums);try{selPad(i,true)}catch(e){}ev('note',{m,v,drum:i});keyLit(m,true);return}const c=ctx();t=t||c.currentTime;tid=tid||G.armInst||'keys';const key=pb?tid+':'+m:m;if(!pb)G.susHeld.delete(m);if(!pb)setTimeout(()=>ev('note',{m,v}),0);
  const TT=trk_(tid),P=Pov?Object.assign({},D,Pov):(TT&&TT.type==='inst'&&tid!==G.armInst&&TT.P)?Object.assign({},D,G.P,TT.P):Object.assign({},D,G.P),f0=mtof(m+(+P.tune||0));
  // mono / glide: retune the voice already sounding on this track
  if(P.mono){let old=null,ok=null;G.voices.forEach((vo,k)=>{if(vo.tid===tid&&!!vo.pb===!!pb&&k!==key&&!vo.rel0){old=vo;ok=k}});
    if(old){const gl=Math.max(.003,P.glide||0);if(old.smpS)old.smpS.playbackRate.setTargetAtTime(Math.pow(2,(m+(+P.tune||0)-(P.sroot||60))/12),t,gl/3);old.parts.forEach(([o,r])=>o.frequency.setTargetAtTime(f0*r,t,gl/3));if(old.subO)old.subO.frequency.setTargetAtTime(f0/Math.pow(2,P.subOct||1),t,gl/3);old.f0=f0;G.voices.delete(ok);G.voices.set(key,old);old.m=m;
      if(!pb){keyLit(m,true);if(G.rec&&G.playing&&(!G.recTo||G.recTo===tid))G.held[m]={s:pos16(),v}}return}}
  noteOff(key,t,true);
  const vel=Math.pow(clamp(1-P.vs+P.vs*clamp(v,0,1),0,1),1.3),V=vel*.3;
  const vg=c.createGain(),lp=c.createBiquadFilter(),pan=c.createStereoPanner?c.createStereoPanner():c.createGain();lp.type='lowpass';lp.Q.value=P.res;vg.connect(lp);let tail=lp;if(P.drv>0){const ws=c.createWaveShaper(),k=1+P.drv*24,n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*k)/Math.tanh(k)*.34}ws.curve=cv;ws.oversample='2x';lp.connect(ws);tail=ws}tail.connect(pan);pan.connect(bus((Pov&&Pov.__bus)||tid).in);
  // amp ADSR
  const A=Math.max(.002,P.attack),Dd=Math.max(.01,P.decay),Sl=clamp(P.sustain,0,1);vg.gain.setValueAtTime(.0001,t);vg.gain.exponentialRampToValueAtTime(Math.max(.0002,V),t+A);if(Sl<.999)vg.gain.setTargetAtTime(Math.max(.0001,V*Sl),t+A,Dd/3);
  // filter ADSR
  const base=clamp(P.cutoff,30,19000),amt=P.fenv||0;if(amt){const pk=clamp(base*Math.pow(2,amt*6),30,19500),su=clamp(base*Math.pow(2,amt*6*clamp(P.fS,0,1)),30,19500);lp.frequency.setValueAtTime(base,t);lp.frequency.exponentialRampToValueAtTime(pk,t+Math.max(.003,P.fA));lp.frequency.setTargetAtTime(su,t+Math.max(.003,P.fA),Math.max(.01,P.fD)/3)}else lp.frequency.value=base;
  // LFO 1 → pitch (vibrato; mod wheel adds depth)
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=P.l1r||5.5;lg.gain.value=f0*(P.l1d/1200*.69)+G.mod*f0*.012;lfo.connect(lg);lfo.start(t);
  // LFO 2 → filter / amp / pan
  let l2=null;if(P.l2d>0){l2=c.createOscillator();const g2=c.createGain();l2.frequency.value=P.l2r;l2.connect(g2);
    if(P.l2t==='amp'){const trem=c.createGain();trem.gain.value=1-P.l2d/2;g2.gain.value=P.l2d/2;tail.disconnect();tail.connect(trem);trem.connect(pan);g2.connect(trem.gain)}
    else if(P.l2t==='pan'&&pan.pan){g2.gain.value=P.l2d;g2.connect(pan.pan)}else{g2.gain.value=base*P.l2d*.8;g2.connect(lp.frequency)}l2.start(t)}
  // oscillators: harmonic stack × unison, + sub + breath noise
  const SB=P.smp&&SMP.get(P.smp);let smpS=null;if(SB){smpS=c.createBufferSource();smpS.buffer=SB;const rate=Math.pow(2,(m+(+P.tune||0)-(P.sroot||60))/12);smpS.playbackRate.value=rate;if(P.sloop){smpS.loop=true;smpS.loopStart=Math.min(SB.duration*.3,.2);smpS.loopEnd=SB.duration}const sg=c.createGain();sg.gain.value=3.2;smpS.connect(sg);sg.connect(vg);smpS.start(t);if(P.punch>0){const pk=Math.pow(2,P.punch*2.5),pt=Math.max(.01,P.pdt||.06);smpS.playbackRate.setValueAtTime(rate*pk,t);smpS.playbackRate.exponentialRampToValueAtTime(rate,t+pt)}}
  const stack=SB?[]:(STACKS[P.stack]||STACKS.Pure),uni=Math.max(1,Math.min(P.uni|0||1,7,Math.floor(16/stack.length)||1)),parts=[],oscs=[];
  const groups=[];for(let u=0;u<uni;u++){const pg=c.createStereoPanner?c.createStereoPanner():c.createGain();if(pg.pan)pg.pan.value=uni>1?clamp(P.spread,0,1)*(u/(uni-1)*2-1):0;pg.connect(vg);groups.push(pg)}
  stack.slice(0,8).forEach(([r,a])=>{for(let u=0;u<uni;u++){const o=c.createOscillator(),g=c.createGain();o.type=P.wave;o.frequency.value=f0*r;o._d=uni>1?P.det*(u/(uni-1)*2-1):0;o.detune.value=o._d+G.bend*200;g.gain.value=a/stack.length*1.6/Math.sqrt(uni);lg.connect(o.frequency);o.connect(g);g.connect(groups[u]);o.start(t);oscs.push(o);parts.push([o,r])}});
  let layG=null;if(P.lay>0){layG=c.createGain();layG.connect(lp);const LS=STACKS[P.layStack]||STACKS['Strings Ensemble'],lo=Math.pow(2,P.layOct||0),la=Math.max(.01,P.layAtk||.4);layG.gain.setValueAtTime(.0001,t);layG.gain.linearRampToValueAtTime(Math.max(.0002,V*P.lay),t+la);
    LS.slice(0,4).forEach(([r,a],j)=>{const o=c.createOscillator(),g=c.createGain();o.type=P.layWave||'sawtooth';o.frequency.value=f0*r*lo;o._d=(j%2?7:-7);o.detune.value=o._d+G.bend*200;g.gain.value=a/LS.length*1.2;lg.connect(o.frequency);o.connect(g);g.connect(layG);o.start(t);oscs.push(o);parts.push([o,r*lo])})}
  if(smpS)oscs.push(smpS);
  let subO=null;if(P.sub>0){subO=c.createOscillator();const sg=c.createGain();subO.type=P.subWave||'sine';subO.frequency.value=f0/Math.pow(2,P.subOct||1);subO._d=0;sg.gain.value=P.sub*.6;subO.connect(sg);sg.connect(vg);subO.start(t);oscs.push(subO)}
  let nzS=null;if(P.noise>0){nzS=c.createBufferSource();nzS.buffer=noiseBuf(c);nzS.loop=true;const bp=c.createBiquadFilter(),ng=c.createGain();bp.type='bandpass';bp.frequency.value=Math.min(12000,f0*3);bp.Q.value=.8;ng.gain.value=P.noise*.8;nzS.connect(bp);bp.connect(ng);ng.connect(vg);nzS.start(t);oscs.push(nzS)}
  if(P.punch>0){const pk=Math.pow(2,P.punch*2.5),pt=Math.max(.01,P.pdt||.06);parts.forEach(([o,r])=>{o.frequency.setValueAtTime(f0*r*pk,t);o.frequency.exponentialRampToValueAtTime(f0*r,t+pt)});if(subO){const sf=f0/Math.pow(2,P.subOct||1);subO.frequency.setValueAtTime(sf*pk,t);subO.frequency.exponentialRampToValueAtTime(sf,t+pt)}}
  G.voices.set(key,{vg,lp,oscs,parts,subO,lfo,lg,l2,f0,pb,tid,m,rel:P.release,base,layG,smpS});if(!pb)keyLit(m,true);if(G.rec&&G.playing&&!pb&&(!G.recTo||G.recTo===tid))G.held[m]={s:pos16(),v};
  if(!pb&&G.out&&G.echo)try{G.out.send([0x90,m,Math.round(v*127)])}catch(e){}}
function noteOff(m,t,silent,force){if(!silent&&typeof m==='number'&&LIVE_DRUM_HELD.has(m)){const i=LIVE_DRUM_HELD.get(m);LIVE_DRUM_HELD.delete(m);try{padRelease(i)}catch(e){}keyLit(m,false);ev('noteoff',{m});return}if(G.sus&&!silent&&!force&&G.voices.has(m)){G.susHeld.add(m);return}const c=ctx(),vo=G.voices.get(m);t=t||c.currentTime;if(vo){const r=Math.max(.02,vo.rel!=null?vo.rel:G.P.release);vo.rel0=1;vo.vg.gain.cancelScheduledValues(t);vo.vg.gain.setValueAtTime(Math.max(.0001,vo.vg.gain.value),t);vo.vg.gain.setTargetAtTime(.0001,t,r/4);if(vo.layG){vo.layG.gain.cancelScheduledValues(t);vo.layG.gain.setValueAtTime(Math.max(.0001,vo.layG.gain.value),t);vo.layG.gain.setTargetAtTime(.0001,t,r/4)}const end=t+r*1.6+.05;vo.oscs.forEach(o=>{try{o.stop(end)}catch(e){}});try{vo.lfo.stop(end)}catch(e){}if(vo.l2)try{vo.l2.stop(end)}catch(e){}G.voices.delete(m)}
  if(!silent&&G.held[m]){const h=G.held[m];G.notes.push({s:h.s,len:Math.max(.25,pos16()-h.s),m,v:h.v});delete G.held[m];ensureRegions(trk_(G.armInst));dirtyEv(G.armInst);uiLink();saveTracks();ev('dirty')}
  if(!silent&&!G.offline){keyLit(m,false);ev('noteoff',{m});if(G.out&&G.echo)try{G.out.send([0x80,m,0])}catch(e){}}}
function susSet(on){G.sus=on;if(!on){G.susHeld.forEach(m=>noteOff(m,0,false,true));G.susHeld.clear()}const b=$('gnSus');if(b)b.classList.toggle('on',on);ev('sus',on)}
function applyBend(){G.voices.forEach(vo=>vo.oscs.forEach(o=>{if(o.detune)o.detune.setTargetAtTime((o._d||0)+G.bend*200,ctx().currentTime,.01)}))}
function applyMod(){G.voices.forEach(vo=>vo.lg.gain.setTargetAtTime(G.mod*vo.f0*.012,ctx().currentTime,.02))}

/* ---------- parameters (Smart Controls, XY, MIDI Learn targets) ---------- */
const PARAMS=[
 {k:'cutoff',l:'Cutoff',min:80,max:18000,log:true,u:'Hz'},{k:'res',l:'Resonance',min:.1,max:12},{k:'attack',l:'Attack',min:.001,max:2,log:true,u:'s'},
 {k:'release',l:'Release',min:.02,max:6,log:true,u:'s'},{k:'reverb',l:'Reverb',min:0,max:1},{k:'delay',l:'Delay',min:0,max:.8},
 {k:'drive',l:'Drive',min:0,max:1},{k:'vol',l:'Volume',min:0,max:1}];
function setParam(k,v){G.P[k]=v;const c=G.ctx;if(c){const t=c.currentTime;
  if(k==='reverb')M.vSend.gain.setTargetAtTime(v,t,.03);if(k==='delay')M.dSend.gain.setTargetAtTime(v,t,.03);
  if(k==='vol')M.master.gain.setTargetAtTime(v,t,.03);if(k==='drive')setDrive(M.shaper,v);
  if(k==='cutoff'||k==='res')G.voices.forEach(vo=>{if(vo.lp){if(k==='cutoff')vo.lp.frequency.setTargetAtTime(v,t,.02);else vo.lp.Q.setTargetAtTime(v,t,.02)}});}
  const el=document.querySelector(`.gn-knob[data-k="${k}"]`);if(el)drawKnob(el);saveSet();ev('knob',k)}
function norm(p,v){return p.log?Math.log(v/p.min)/Math.log(p.max/p.min):(v-p.min)/(p.max-p.min)}
function denorm(p,n){n=clamp(n,0,1);return p.log?p.min*Math.pow(p.max/p.min,n):p.min+n*(p.max-p.min)}
function fmt(p,v){return p.u==='Hz'?(v>=1000?(v/1000).toFixed(1)+'k':Math.round(v))+' Hz':p.u==='s'?(v<1?Math.round(v*1000)+' ms':v.toFixed(1)+' s'):Math.round(v*100)+'%'}

/* ---------- timeline position (16th notes since bar 1) ---------- */
function pos16(){if(!G.playing)return 0;if(G.sync==='ext')return G.spp+Math.max(0,G.ticks)/6;return G.bar*G.steps+Math.max(0,G.step)+Math.min(1,Math.max(0,(ctx().currentTime-(G.stepT||0))/stepDur()))}
/* ---------- sequencer ---------- */
function stepDur(){return 60/G.bpm/4}
function schedule(){const c=ctx();while(G.nextT<c.currentTime+.12){if(G.step===G.steps-1||G.step<0){if(G.cyc.on&&G.cyc.e>G.cyc.s&&G.bar>=G.cyc.e){G.bar=G.cyc.s;songStart(G.nextT,G.bar*G.steps)}}
    G.step=(G.step+1)%G.steps;const s=G.step;let t=G.nextT;if(s%2===1)t+=stepDur()*G.swing*.5;
    {const tt=G.nextT;setTimeout(()=>{G.stepT=tt},Math.max(0,(tt-c.currentTime)*1000))}
    {const abs=G.bar*G.steps+s,sd=stepDur();G.tracks.forEach(T=>{if(T.type!=='inst')return;events(T).forEach(n=>{if(n.s>=abs&&n.s<abs+1){const on=G.nextT+(n.s-abs)*sd,key=T.id+':'+n.m;noteOn(n.m,n.v,on,true,T.id);{const tid=T.id,mm=n.m,vv=n.v,src=n.src,ln=Math.max(.05,n.len*sd);setTimeout(()=>ev('pbnote',{tid,m:mm,v:vv,s:n.s,src,len:ln}),Math.max(0,(on-c.currentTime)*1000))}const off=on+Math.max(.05,n.len*sd);setTimeout(()=>{const vo=G.voices.get(key);if(vo&&vo.pb)noteOff(key,off,true,true)},Math.max(0,(off-c.currentTime)*1000-40))}})})}
    {const ab=G.bar*G.steps+s;G.tracks.forEach(T=>{if(T.type!=='drums'||!drumOn(T,ab))return;{const PT=patAt(T,ab);for(let i=0;i<16;i++){const v=PT[i][s];if(v){playPad(i,v,t,T.id);const tid=T.id,ii=i;setTimeout(()=>ev('pbhit',{tid,i:ii,v,s:ab}),Math.max(0,(t-c.currentTime)*1000))}}}})}
    if(G.click&&s%4===0){const o=c.createOscillator(),g=c.createGain();o.frequency.value=s===0?1760:1100;o.connect(g);g.connect(c.destination);env(g,t,.001,.25,.05);o.start(t);o.stop(t+.08)}
    if(G.sendClock&&G.out){const base=performance.now()+(G.nextT-c.currentTime)*1000;for(let k=0;k<6;k++)try{G.out.send([0xF8],base+k*stepDur()*1000/6)}catch(e){}}
    const ss=s;setTimeout(()=>uiStep(ss),Math.max(0,(t-c.currentTime)*1000));
    G.nextT+=stepDur();if(s===G.steps-1)G.bar++}}
function play(){const c=ctx();if(c.state==='suspended')c.resume();if(G.playing)return;if(G.sync==='ext'){uiLink('Waiting for Logic: press Play in Logic and Genesis follows.');return}
  G.playing=true;G.step=-1;const outCyc=G.cyc.on&&(G.from<G.cyc.s||G.from>=G.cyc.e);G.bar=outCyc?G.cyc.s:G.from;const fs=outCyc?0:clamp(G.fromStep|0,0,G.steps-1);G.step=fs-1;G.nextT=c.currentTime+.06;G.startT=G.nextT-(G.bar*G.steps+fs)*stepDur();G.stepT=G.nextT;if(G.sendClock&&G.out)try{G.out.send([0xFA],performance.now()+55)}catch(e){}
  songStart(G.nextT,G.bar*G.steps+fs);if(M&&M.trk)Object.values(M.trk).forEach(b=>b.fx.forEach(f=>f.nodes.sync&&f.nodes.sync(G.startT)));G.timer=setInterval(schedule,25);schedule();uiTransport();ev('play')}
function stop(){if(G.playing){const abs=Math.max(0,G.bar*G.steps+G.step+1-(G.step===G.steps-1?G.steps:0));const back=Math.max(0,Math.round((G.nextT-ctx().currentTime)/stepDur()));const ab2=Math.max(0,abs-back);G.from=Math.floor(ab2/G.steps);G.fromStep=ab2%G.steps;G.paused=true}else if(!G.rec){G.paused=false;G.fromStep=0;G.from=G.cyc.on&&G.cyc.e>G.cyc.s?G.cyc.s:0;G.bar=G.from;ev('goto',G.from)}
  if(G.playing&&G.sendClock&&G.out&&G.sync==='int')try{G.out.send([0xFC])}catch(e){}closeHeld();songStop();G.playing=false;clearInterval(G.timer);G.timer=null;G.step=-1;Object.keys(G.loops).forEach(k=>{if(k[0]==='g')return;stopLoop(+k)});uiStep(-1);uiTransport();ev('stop')}
function recordHit(i,v){const c=ctx(),pos=(c.currentTime-(G.nextT-stepDur()))/stepDur();let s=G.step+(pos>.5?1:0);
  const grid=16/G.quant;s=Math.round(s/grid)*grid;s=((s%G.steps)+G.steps)%G.steps;pat[i][s]=Math.max(.15,v);savePat();if(i===G.sel)drawRing()}

/* ---------- MIDI ---------- */
async function midiConnect(){if(!navigator.requestMIDIAccess){alert('This browser has no MIDI support. Use Chrome on the phone or computer.');return}
  try{G.midi=await navigator.requestMIDIAccess({sysex:false});G.midi.onstatechange=midiList;midiList()}catch(e){uiMidi('MIDI permission was blocked. Allow MIDI for this app and try again.')}}
function midiList(){if(!G.midi)return;const ins=[...G.midi.inputs.values()],outs=[...G.midi.outputs.values()];
  ins.forEach(i=>i.onmidimessage=e=>midiIn(e,i));
  const sel=$('gnOut');if(sel){const cur=st('gn_out')||'';sel.innerHTML='<option value="">— none —</option>'+outs.map(o=>`<option value="${o.id}" ${o.id===cur?'selected':''}>${o.name}</option>`).join('');G.out=outs.find(o=>o.id===sel.value)||null}
  uiMidi(simDev()+(ins.length?ins.map(i=>`<span class="gn-dev real"><i id="led_${i.id.replace(/\W/g,'')}"></i>${i.name} <em>REAL</em></span>`).join(''):' No real keyboard found yet. Plug it in (USB) and it shows here.'));if(ins.length)ev('midi',ins.length)}
function simDev(){return `<span class="gn-dev sim"><i id="led_sim"></i>🧪 ${SIM.name}: on-screen keys, wheels and pads</span>`}
function clockIn(b,d1,d2){if(G.sync!=='ext')return false;const c=ctx();
  if(b===0xF2){G.spp=(d2<<7|d1);return true}
  if(b===0xFA||b===0xFB){if(b===0xFA)G.spp=0;G.ticks=-1;G.playing=true;G.extTimes=[];G.bar=Math.floor(G.spp/G.steps);G.step=(G.spp-1+G.steps)%G.steps;songStart(c.currentTime,G.spp);uiTransport();return true}
  if(b===0xFC){closeHeld();songStop();G.playing=false;G.step=-1;uiStep(-1);uiTransport();return true}
  if(b===0xF8){if(!G.playing)return true;G.ticks++;const now=performance.now();G.extTimes.push(now);if(G.extTimes.length>25)G.extTimes.shift();
    if(G.extTimes.length>=25){const bpm=60000/((G.extTimes[24]-G.extTimes[0]));if(Math.abs(bpm-G.bpm)>.4){G.bpm=Math.round(bpm*10)/10;const bi=$('gnBpm');if(bi)bi.value=G.bpm}}
    if(G.ticks%6===0){G.step=(G.step+1)%G.steps;if(G.step===0&&G.ticks>0)G.bar++;const st_=G.step;for(let i=0;i<16;i++){const v=pat[i][st_];if(v)playPad(i,v,c.currentTime)}uiStep(st_)}
    return true}
  return false}
function midiIn(e,dev){const [s,d1,d2]=e.data;if(s>=0xF0){clockIn(s,d1,d2);return}const type=s&0xf0,ch=(s&0x0f)+1;const led=$('led_'+dev.id.replace(/\W/g,''));if(led){led.classList.add('on');clearTimeout(led._t);led._t=setTimeout(()=>led.classList.remove('on'),90)}
  if(ctx().state==='suspended')ctx().resume();
  if(G.learn&&G.learnTarget&&(type===0xb0||type===0x90)){const key=(type===0xb0?'cc':'n')+ch+':'+d1;G.map[key]=G.learnTarget;st('gn_map',JSON.stringify(G.map));learnDone(key);return}
  if(type===0xb0){const key='cc'+ch+':'+d1,tgt=G.map[key];if(tgt){applyTarget(tgt,d2/127);return}if(d1===1){G.mod=d2/127;applyMod()}if(d1===64){susSet(d2>=64)}if(d1===1){wheelShow('gnModW',G.mod);ev('mod',G.mod)}return}
  if(type===0xe0){G.bend=((d2<<7|d1)-8192)/8192;applyBend();wheelShow('gnBendW',(G.bend+1)/2);ev('bend',G.bend);return}
  const isPad=ch===10||(/launchkey/i.test(dev.name)&&ch===10);
  if(type===0x90&&d2>0){const key='n'+ch+':'+d1;if(G.map[key]){applyTarget(G.map[key],1);return}
    if(isPad){const i=(d1-36)%16;if(i>=0){playPad(i,d2/127);selPad(i,true)}}else{noteOn(d1,d2/127);keyLit(d1,true)}}
  else if(type===0x80||(type===0x90&&d2===0)){if(isPad){const i=(d1-36)%16;if(i>=0)padRelease(i)}else{noteOff(d1);keyLit(d1,false)}}
  else if(type===0xa0&&isPad){const i=(d1-36)%16;padLit(i,d2/127,undefined,true)}}
function applyTarget(t,n){if(t.startsWith('p:')){const p=PARAMS.find(x=>x.k===t.slice(2));setParam(p.k,denorm(p,n))}
  else if(n>.5){if(t==='play')G.playing?stop():play();else if(t==='stop')stop();else if(t==='rec')toggleRec();else if(t==='click')toggleClick();else if(t==='undo')undo()}}
function panic(){for(let m=0;m<128;m++)noteOff(m);if(G.out)for(let c=0;c<16;c++)try{G.out.send([0xb0+c,123,0])}catch(e){}}

/* ---------- MIDI file export (for Logic) ---------- */
function exportMidi(){ev('export');const r=midiBytes();dl(new Blob([r.bytes],{type:'audio/midi'}),'Zion Genesis '+G.bpm+'bpm.mid','MIDI');uiLink('MIDI saved: tempo, drums'+(r.keys?' and your keys ('+G.notes.length+' notes)':'')+'. Drag it into Logic at bar 1.')}
function midiBytes(barsIn){const tpq=96,q=tpq/4,vlq=n=>{n=Math.max(0,Math.round(n));const b=[n&0x7f];while(n>>=7)b.unshift((n&0x7f)|0x80);return b};
  const chunk=(evs,name)=>{evs.sort((a,b)=>a.t-b.t||a.o-b.o);const nm=[...name].map(c=>c.charCodeAt(0));let d=[0,0xff,0x03,nm.length,...nm],last=0;evs.forEach(e=>{d.push(...vlq(e.t-last),...e.d);last=e.t});d.push(0,0xff,0x2f,0);const L=d.length;return [0x4d,0x54,0x72,0x6b,L>>>24&255,L>>16&255,L>>8&255,L&255,...d]};
  loadTracks();const bars=barsIn||Math.max(1,arrBars());
  const us=Math.round(60000000/G.bpm),tempo=chunk([{t:0,o:0,d:[0xff,0x51,3,us>>16&255,us>>8&255,us&255]},{t:0,o:1,d:[0xff,0x58,4,4,2,24,8]}],'Zion Genesis '+G.bpm+' BPM');
  const trs=[tempo];let ke=[];G.tracks.forEach(T=>{if(T.type==='drums'){const de=[];for(let b=0;b<bars;b++)for(let i=0;i<16;i++)for(let s2=0;s2<G.steps;s2++)if(drumOn(T,b*G.steps+s2)&&patAt(T,b*G.steps+s2)[i][s2]){const t=(b*G.steps+s2)*q;de.push({t,o:1,d:[0x99,36+i,Math.max(1,Math.round(patAt(T,b*G.steps+s2)[i][s2]*127))]},{t:t+q/2,o:0,d:[0x89,36+i,0]})}if(de.length)trs.push(chunk(de,T.name+' (pads 36-51)'))}
    if(T.type==='inst'){const ch=(G.tracks.filter(x=>x.type==='inst').indexOf(T))%9;const e=events(T).filter(n=>!barsIn||n.s<bars*G.steps).map(n=>[{t:n.s*q,o:1,d:[0x90|ch,n.m,Math.max(1,Math.round(n.v*127))]},{t:(n.s+n.len)*q,o:0,d:[0x80|ch,n.m,0]}]).flat();if(e.length){trs.push(chunk(e,T.name));ke=ke.concat(e)}}});
  const head=[0x4d,0x54,0x68,0x64,0,0,0,6,0,1,0,trs.length,0,tpq];
  return {bytes:new Uint8Array([...head,...trs.flat()]),keys:ke.length>0,bars}}

/* ---------- your own sounds on pads (saved on this device) ---------- */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open('zion-genesis',1);r.onupgradeneeded=()=>r.result.createObjectStore('pads');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function dbPut(k,v){const d=await db();return new Promise(r=>{const t=d.transaction('pads','readwrite');t.objectStore('pads').put(v,k);t.oncomplete=r})}
async function dbGet(k){const d=await db();return new Promise(r=>{const q=d.transaction('pads').objectStore('pads').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}
async function loadFile(i,file){const ab=await file.arrayBuffer();try{const buf=await ctx().decodeAudioData(ab.slice(0));pads[i].buf=buf;pads[i].name=file.name.replace(/\.[^.]+$/,'').slice(0,22);pads[i].mode=buf.duration>4?'loop':'oneshot';
  await dbPut(pk(i),{ab,name:pads[i].name,mode:pads[i].mode});renderPads();selPad(i);ev('dirty')}catch(e){alert('That file could not be read. Try WAV, MP3 or M4A.')}}
async function restorePads(){for(let i=0;i<16;i++){try{const r=await dbGet(pk(i));if(r&&r.ab){pads[i].buf=await ctx().decodeAudioData(r.ab.slice(0));pads[i].name=r.name;pads[i].mode=r.mode||'oneshot'}}catch(e){}}renderPads()}
async function clearPad(i){pads[i].buf=null;const d=PADDEF[i];pads[i].name=d[0];pads[i].mode='oneshot';stopLoop(i);try{await dbPut(pk(i),null)}catch(e){}renderPads();selPad(i)}

/* ---------- My Song track: your Logic bounce plays in sync with the transport ---------- */
function songStart(t,from16){songStop();if(!G.song||!G.song.buf||G.song.mute)return;const c=ctx(),src=c.createBufferSource(),g=c.createGain();src.buffer=G.song.buf;
  const rate=G.sync==='ext'?1:G.bpm/G.song.bpm;src.playbackRate.value=rate;g.gain.value=trk_('song')?G.song.vol:0;src.connect(g);g.connect(bus('song').in);
  const off=(from16||0)*(60/G.song.bpm/4);if(off<G.song.buf.duration){src.start(t,off);G.songSrc={src,g}}}
function songStop(){if(G.songSrc){try{G.songSrc.src.stop()}catch(e){}G.songSrc=null}}
async function loadSong(file){const ab=await file.arrayBuffer();try{const buf=await ctx().decodeAudioData(ab.slice(0));const bpm=+($('gnSongBpm').value)||G.bpm;
  G.song={buf,name:file.name.replace(/\.[^.]+$/,''),bpm,vol:.9,mute:false};await dbPut('song',{ab,name:G.song.name,bpm});G.bpm=bpm;$('gnBpm').value=bpm;uiLink();saveSet()}catch(e){alert('That song file could not be read. Bounce it from Logic as WAV (or MP3/M4A).')}}
async function restoreSong(){try{const r=await dbGet('song');if(r&&r.ab){G.song={buf:await ctx().decodeAudioData(r.ab.slice(0)),name:r.name,bpm:r.bpm||G.bpm,vol:.9,mute:false};uiLink()}}catch(e){}}
/* ---------- Bounce: record the Genesis mix to a WAV that starts at bar 1 ---------- */
function bounceToggle(){const c=ctx();ev('bounce');if(G.cap){finishBounce();return}
  const sp=c.createScriptProcessor(4096,2,2),L=[],R=[];M.master.connect(sp);sp.connect(c.destination);
  sp.onaudioprocess=e=>{if(!G.cap)return;L.push(new Float32Array(e.inputBuffer.getChannelData(0)));R.push(new Float32Array(e.inputBuffer.getChannelData(1)));e.outputBuffer.getChannelData(0).fill(0);e.outputBuffer.getChannelData(1).fill(0)};
  G.cap={sp,L,R,rate:c.sampleRate};if(G.sync==='int'){stop();play()}uiLink('⏺ Bouncing… play your parts. Tap Bounce again to finish.')}
function finishBounce(){const cap=G.cap;G.cap=null;try{M.master.disconnect(cap.sp);cap.sp.disconnect()}catch(e){}if(G.sync==='int')stop();
  const n=cap.L.reduce((a,b)=>a+b.length,0),bytes=44+n*4,buf=new ArrayBuffer(bytes),dv=new DataView(buf);let o=0;const w=(str)=>{for(const ch of str)dv.setUint8(o++,ch.charCodeAt(0))};
  w('RIFF');dv.setUint32(o,bytes-8,true);o+=4;w('WAVE');w('fmt ');dv.setUint32(o,16,true);o+=4;dv.setUint16(o,1,true);o+=2;dv.setUint16(o,2,true);o+=2;dv.setUint32(o,cap.rate,true);o+=4;dv.setUint32(o,cap.rate*4,true);o+=4;dv.setUint16(o,4,true);o+=2;dv.setUint16(o,16,true);o+=2;w('data');dv.setUint32(o,n*4,true);o+=4;
  for(let k=0;k<cap.L.length;k++){const l=cap.L[k],r=cap.R[k];for(let i=0;i<l.length;i++){dv.setInt16(o,clamp(l[i],-1,1)*32767,true);o+=2;dv.setInt16(o,clamp(r[i],-1,1)*32767,true);o+=2}}
  dl(new Blob([buf],{type:'audio/wav'}),'Zion Genesis bounce '+G.bpm+'bpm '+stamp()+'.wav','Bounces');uiLink('Bounce saved. In Logic, drop it at bar 1 with the project at '+G.bpm+' BPM.')}
/* ---------- Logic Package: MIDI + synchronized WAV stems + mix, in one ZIP ---------- */
function wavBytes(b){const n=b.length,ch=2,bytes=44+n*ch*2,buf=new ArrayBuffer(bytes),dv=new DataView(buf);let o=0;const w=str=>{for(const c of str)dv.setUint8(o++,c.charCodeAt(0))};
  w('RIFF');dv.setUint32(o,bytes-8,true);o+=4;w('WAVE');w('fmt ');dv.setUint32(o,16,true);o+=4;dv.setUint16(o,1,true);o+=2;dv.setUint16(o,ch,true);o+=2;dv.setUint32(o,b.sampleRate,true);o+=4;dv.setUint32(o,b.sampleRate*ch*2,true);o+=4;dv.setUint16(o,ch*2,true);o+=2;dv.setUint16(o,16,true);o+=2;w('data');dv.setUint32(o,n*ch*2,true);o+=4;
  const L=b.getChannelData(0),R=b.numberOfChannels>1?b.getChannelData(1):L;for(let i=0;i<n;i++){dv.setInt16(o,clamp(L[i],-1,1)*32767,true);o+=2;dv.setInt16(o,clamp(R[i],-1,1)*32767,true);o+=2}return new Uint8Array(buf)}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(d){let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  files.forEach(f=>{const name=enc.encode(f.name),data=f.data,crc=crc32(data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),name);off+=30+name.length+data.length});
  const csz=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csz,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'})}
async function renderStem(sel,bars){const save={ctx:G.ctx,M,voices:G.voices,loops:G.loops,sus:G.sus};const sd=stepDur(),len=bars*G.steps*sd+2.5,sr=44100;
  const oc=new OfflineAudioContext(2,Math.ceil(sr*len),sr);G.ctx=oc;M=chain(oc);applyMix(M,true);G.voices=new Map();G.loops={};G.sus=false;G.offline=true;
  try{const T=G.tracks.filter(x=>sel.ids.has(x.id));for(let b=0;b<bars;b++)for(let s2=0;s2<G.steps;s2++){const t=(b*G.steps+s2)*sd+(s2%2?sd*G.swing*.5:0)+.001;T.forEach(x=>{if(x.type==='drums'&&drumOn(x,b*G.steps+s2))for(let i=0;i<16;i++)if(patAt(x,b*G.steps+s2)[i][s2])playPad(i,x.pat[i][s2],t,x.id)})}
    T.forEach(x=>{if(x.type==='inst')events(x).filter(n=>n.s<bars*G.steps).sort((a,b)=>a.s-b.s).forEach(n=>{noteOn(n.m,n.v,n.s*sd+.001,true,x.id);noteOff(x.id+':'+n.m,Math.min(bars*G.steps,n.s+n.len)*sd,true,true)})});
    sel.song=sel.ids.has('song');
    if(sel.song&&G.song){const src=oc.createBufferSource(),g=oc.createGain();src.buffer=G.song.buf;src.playbackRate.value=G.bpm/G.song.bpm;g.gain.value=G.song.vol;src.connect(g);g.connect(bus('song').in);src.start(.001)}
    Object.values(G.loops).forEach(l=>{try{l.s.stop(bars*G.steps*sd)}catch(e){}})}
  finally{G.offline=false}
  try{return await oc.startRendering()}finally{G.ctx=save.ctx;M=save.M;G.voices=save.voices;G.loops=save.loops;G.sus=save.sus}}
async function exportPackage(){if(G.pkgBusy)return;G.pkgBusy=true;ev('package');const btn=$('gnPkg');if(btn)btn.disabled=true;
  try{const bars=+($('gnPkgBars')?$('gnPkgBars').value:4)||4,hasSong=!!(G.song&&!G.song.mute&&trk_('song'));loadTracks();
    const live=G.tracks.filter(x=>(x.type==='drums'&&x.pat.some(r=>r.some(v=>v)))||(x.type==='inst'&&events(x).length)||(x.type==='audio'&&hasSong));
    const jobs=live.map((x,i)=>({name:String(i+1).padStart(2,'0')+' '+x.name,sel:{ids:new Set([x.id])}}));
    jobs.push({name:'00 FULL MIX',sel:{ids:new Set(live.map(x=>x.id))}});
    const files=[],base='Zion Genesis '+G.bpm+'bpm';
    for(let k=0;k<jobs.length;k++){uiLink(`📦 Rendering ${k+1} of ${jobs.length}: ${jobs[k].name}…`);await new Promise(r=>setTimeout(r,30));
      const b=await renderStem(jobs[k].sel,bars);files.push({name:base+'/Stems/'+jobs[k].name.replace(/[\\/:*?"<>|]/g,'')+'.wav',data:wavBytes(b)})}
    const mid=midiBytes(bars);files.unshift({name:base+'/'+base+'.mid',data:mid.bytes});
    const info=`ZION SOUND GENESIS · Logic Package\nMade with Electro Tuner by Jah Rasta\n\nTempo: ${G.bpm} BPM · 4/4 · ${bars} bars · swing ${Math.round(G.swing*100)}%\nTuning reference: A = ${aRef()} Hz\nSynth: ${G.P.wave} wave, stack "${G.P.stack}"\n${G.song?'Song: '+G.song.name+' (song BPM '+G.song.bpm+')\n':''}\nHOW TO OPEN IN LOGIC PRO\n1. New empty project. Set the tempo to ${G.bpm} BPM.\n2. Drag the .mid file to bar 1: Logic makes a drum track and a keys track you can edit or swap instruments on.\n3. Select all the WAV files in Stems and drag them to bar 1 together. Choose "Create new tracks".\n   Every stem has the same length and starts at bar 1, so they line up.\n4. 00 FULL MIX is the whole thing in one file, to check against.\n\nStems include Genesis effects (filter, drive, reverb, delay) as you set them, plus a 2.5 s tail for reverb.\nPad numbers in the MIDI drum track: pad 1 = note 36 (C1) up to pad 16 = note 51.\n`;
    files.push({name:base+'/READ ME - project info.txt',data:new TextEncoder().encode(info)});
    if(window.ZionProject&&ZionProject.active()){const dir='Stems/'+stamp();for(const f of files){const parts=f.name.split('/');parts.shift();if(parts[0]==='Stems')parts.shift();const nm=parts.pop();await ZionProject.write([dir,...parts].join('/'),nm,new Blob([f.data]))}uiLink(`📦 Saved into your project folder: ${dir} (${jobs.length} WAV stems + MIDI + info). Drag them into Logic at bar 1.`);return}
    dl(zip(files),base+' Logic Package.zip');uiLink(`📦 Saved: ${jobs.length} WAV stems + MIDI + project info (${bars} bars). Unzip and drag into Logic at bar 1.`)}
  catch(e){uiLink('Package failed: '+(e&&e.message||e))}finally{G.pkgBusy=false;if(btn)btn.disabled=false}}
function dl(blob,name,sub){if(window.ZionProject&&ZionProject.active()){ZionProject.write(sub||'Exports',name,blob).then(ok=>{if(!ok)dlRaw(blob,name)});return}dlRaw(blob,name)}
function dlRaw(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
/* ---------- project (saved as a real folder by projects.js) ---------- */
function stamp(){const d=new Date(),z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}`}
async function projState(){const banks={};for(const b of ['A','B','C','D']){for(let i=0;i<16;i++){const r=await dbGet((b==='A'?'':b+':')+'pad'+i);if(r&&r.ab)(banks[b]=banks[b]||[])[i]={name:r.name,mode:r.mode||'oneshot',ab:r.ab}}}
  const song=await dbGet('song');
  return {json:{app:'Electro Tuner · Zion Sound Genesis',format:1,saved:new Date().toISOString(),bpm:G.bpm,swing:G.swing,quant:G.quant,steps:G.steps,lq:G.lq,bank:G.bank,aRef:aRef(),P:G.P,pattern:pat,notes:G.notes,map:G.map,tracks:(saveTracks(),G.tracks),armInst:G.armInst,armDrum:G.armDrum,mix:G.mix,markers:G.markers||[],
     pads:Object.fromEntries(Object.entries(banks).map(([b,a])=>[b,a.map((x,i)=>x?{pad:i+1,name:x.name,mode:x.mode,file:`Audio Files/Bank ${b} - Pad ${String(i+1).padStart(2,'0')} - ${x.name.replace(/[\\/:*?"<>|]/g,'')}.wav`}:null)])),
     song:song&&song.ab?{name:song.name,bpm:song.bpm,file:'Audio Files/Song - '+song.name.replace(/[\\/:*?"<>|]/g,'')+'.wav'}:null},banks,song}}
async function abToWav(ab){const b=await ctx().decodeAudioData(ab.slice(0));return wavBytes(b)}
async function projApply(j,getFile){stop();panic();G.markers=Array.isArray(j.markers)?j.markers:[];saveMarkers();pat=j.pattern&&j.pattern.length===16?j.pattern:pat;Object.assign(G.P,j.P||{});G.bpm=j.bpm||90;G.swing=j.swing||0;G.quant=j.quant||16;G.lq=j.lq||'bar';G.notes=j.notes||[];G.map=j.map||{};if(j.tracks&&j.tracks.length){G.tracks=j.tracks;G.armInst=j.armInst;G.armDrum=j.armDrum;if(j.mix)G.mix=j.mix}else{G.tracks=null;st('gn_tracks','');st('gn_pat',JSON.stringify(pat));}{const tk=G.tracks;G.tracks=null;if(tk)st('gn_tracks',JSON.stringify(tk));st('gn_armI',G.armInst||'');st('gn_armD',G.armDrum||'');loadTracks();if(M)TRACKS_().forEach(id=>bus(id));applyMix()}
  st('gn_lq',G.lq);st('gn_map',JSON.stringify(G.map));savePat();saveSet();
  for(const b of ['A','B','C','D'])for(let i=0;i<16;i++){const key=(b==='A'?'':b+':')+'pad'+i,e=j.pads&&j.pads[b]&&j.pads[b][i];let rec=null;if(e){const ab=await getFile(e.file);if(ab)rec={ab,name:e.name,mode:e.mode}}await dbPut(key,rec)}
  if(j.song){const ab=await getFile(j.song.file);await dbPut('song',ab?{ab,name:j.song.name,bpm:j.song.bpm}:null)}else await dbPut('song',null);G.song=null;
  for(let i=0;i<16;i++){const d=PADDEF[i];pads[i].buf=null;pads[i].name=d[0];pads[i].mode='oneshot'}G.bank=j.bank||'A';st('gn_bank',G.bank);
  if(G.built){$('gnBpm').value=G.bpm;$('gnSwing').value=G.swing;$('gnQuant').value=G.quant;$('gnLq').value=G.lq;$('gnWave').value=G.P.wave;$('gnStack').value=G.P.stack;document.querySelectorAll('.gn-knob').forEach(drawKnob);document.querySelectorAll('.gn-bank').forEach(x=>x.classList.toggle('on',x.dataset.b===G.bank));drawStack();stackInfo();meaning();drawRing()}
  await restorePads();await restoreSong();uiLink();selPad(0);ev('project')}
/* ---------- persistence ---------- */
function savePat(){dirtyEv();st('gn_pat',JSON.stringify(pat));const a=trk_(G.armDrum);if(G.editReg){const et=trk_(G.editReg.tid),er=et&&regionById(et,G.editReg.id);if(!er||er.pat!==pat)G.editReg=null}if(a&&!G.editReg)a.pat=pat;saveTracks();ev('dirty')}
function saveSet(){st('gn_set',JSON.stringify({P:G.P,bpm:G.bpm,swing:G.swing,quant:G.quant}));saveTracks();ev('dirty')}
const UNDO=[];function snap(){UNDO.push(JSON.stringify(pat));if(UNDO.length>40)UNDO.shift()}
function undo(){const s=UNDO.pop();if(s){pat=JSON.parse(s);savePat();drawRing();renderPads()}}
function loadSaved(){try{const p=JSON.parse(st('gn_pat')||'null');if(p&&p.length===16)pat=p}catch(e){}
  if(!st('gn_pat')){[0,4,8,12].forEach(s=>pat[0][s]=1);[4,12].forEach(s=>pat[1][s]=.9);for(let s=0;s<16;s+=2)pat[2][s]=s%4?.5:.8}
  try{const s=JSON.parse(st('gn_set')||'null');if(s){Object.assign(G.P,s.P||{});G.bpm=s.bpm||90;G.swing=s.swing||0;G.quant=s.quant||16}}catch(e){}
  try{G.map=JSON.parse(st('gn_map')||'{}')}catch(e){G.map={}}
  loadTracks()}

/* ---------- UI ---------- */
function build(){if(G.built)return;G.built=true;loadSaved();const root=$('genesisRoot');
  root.innerHTML=`
<div class="gn-head">
  <div class="gn-globe" aria-hidden="true"><span class="gn-ring r1"></span><span class="gn-ring r2"></span></div>
  <div class="gn-title"><div class="gn-name">ZION SOUND GENESIS</div><div class="gn-sub">FREQUENCY CREATOR · SOUND DESIGN · RHYTHM · COMPOSITION</div></div>
  <img class="gn-ankh" src="ankh.svg" alt="ankh">
  <div class="gn-jah"><div class="gn-aura"></div><img src="intro-fig.webp" alt="Jah Rasta"><span class="gn-sig">Jah Rasta</span></div>
</div>
<div class="gn-proj" id="gnProj"></div>
<div class="gn-bar">
  <div class="gn-tr"><button id="gnRew" title="Back to start">⏮</button><button id="gnStop" title="Stop">■</button><button id="gnPlay" class="play" title="Play">▶</button><button id="gnRec" class="rec" title="Record pads into the beat">●</button><button id="gnCyc" title="Cycle" class="on">⟲</button><button id="gnClick" title="Metronome">𝅘𝅥</button></div>
  <div class="gn-lcd"><div><b id="gnPos">1.1.1</b><small>BAR · BEAT · DIV</small></div><div><b><input id="gnBpm" type="number" min="40" max="240" value="90"></b><small>BPM</small></div><div><b id="gnKey">C</b><small>KEY</small></div><div><b>4/4</b><small>TIME</small></div><div><b id="gnRef">A 440</b><small>REFERENCE</small></div></div>
  <div class="gn-meter"><canvas id="gnMeter" width="120" height="28"></canvas></div>
  <button id="gnTeach" class="gn-btn gn-teach">🎓 Teach me</button><button id="gnHelp" class="gn-btn gn-qh" title="Quick Help: tap ? then tap anything">?</button>
</div>
<div class="gn-mean" id="gnMean"></div>
<div class="gn-midi">
  <button id="gnMidi" class="gn-btn">🎹 Connect MIDI</button><div id="gnDevs" class="gn-devs">Plug in your Launchkey or Yamaha with a USB cable, then tap Connect MIDI.</div>
  <label class="gn-lbl">Send to <select id="gnOut"><option value="">— none —</option></select></label>
  <label class="gn-chk"><input type="checkbox" id="gnEcho"> keys also play it</label>
  <label class="gn-lbl">Mic / interface in <select id="gnIn"><option value="">Phone mic (default)</option></select></label>
  <button id="gnLearn" class="gn-btn">🎛 MIDI Learn</button><button id="gnPanic" class="gn-btn" title="Stop all stuck notes">⛔ Panic</button>
</div>
<div class="gn-learnbar" id="gnLearnBar" hidden>MIDI Learn: tap a knob or a transport button on screen, then turn or press the control on your keyboard. <button class="gn-btn" id="gnLearnEnd">Done</button></div>
<div class="gn-grid">
 <section class="gn-card gn-perf">
  <div class="gn-ct"><span>PERFORMANCE PADS</span><small>Launchkey pads (drum mode) play these · harder hit = brighter glow</small></div>
  <div class="gn-banks" id="gnBanks">BANK ${['A','B','C','D'].map(b=>`<button class="gn-bank" data-b="${b}">${b}</button>`).join('')}<small>4 sets of 16 pads for your songs, stems and samples</small></div>
  <div class="gn-pads" id="gnPads"></div>
  <div class="gn-padedit" id="gnPadEdit"></div>
 </section>
 <section class="gn-card gn-seq">
  <div class="gn-ct"><span>ZION RING SEQUENCER</span><small id="gnSeqFor"></small></div>
  <div class="gn-ringwrap"><canvas id="gnRing" width="320" height="320"></canvas></div>
  <div class="gn-row">
   <label class="gn-lbl">Swing <input id="gnSwing" type="range" min="0" max="0.6" step="0.01"></label>
   <label class="gn-lbl">Quantize <select id="gnQuant"><option value="16">1/16</option><option value="8">1/8</option><option value="4">1/4</option></select></label>
   <label class="gn-lbl">Loops start <select id="gnLq"><option value="bar">next bar</option><option value="beat">next beat</option><option value="off">right away</option></select></label>
   <button class="gn-btn" id="gnClear">Clear pad</button><button class="gn-btn" id="gnUndo">↶ Undo</button><button class="gn-btn" id="gnExport">⬇ MIDI for Logic</button>
  </div>
 </section>
 <section class="gn-card gn-synth">
  <div class="gn-ct"><span>FREQUENCY CREATOR · 8 OSCILLATORS</span><small>your keyboard plays this</small></div>
  <div class="gn-row">
   <label class="gn-lbl">Wave <select id="gnWave"><option>sine</option><option>triangle</option><option>sawtooth</option><option>square</option></select></label>
   <label class="gn-lbl">Stack <select id="gnStack">${Object.keys(STACKS).map(k=>`<option>${k}</option>`).join('')}</select></label>
  </div>
  <canvas id="gnStackView" width="600" height="70"></canvas>
  <div class="gn-mean small" id="gnStackInfo"></div>
  <div class="gn-knobs" id="gnKnobs"></div>
 </section>
 <section class="gn-card gn-link">
  <div class="gn-ct"><span>LOGIC LINK · SYNC WITH YOUR SONGS</span><small id="gnLinkMsg"></small></div>
  <div class="gn-row">
   <label class="gn-lbl">Timing <select id="gnSync"><option value="int">Genesis leads (internal)</option><option value="ext">Follow Logic (MIDI clock in)</option></select></label>
   <label class="gn-chk"><input type="checkbox" id="gnClk"> send MIDI clock out</label>
  </div>
  <div class="gn-row gn-song">
   <label class="gn-btn gn-file">🎵 Load my song (Logic bounce)<input type="file" accept="audio/*" id="gnSongFile" hidden></label>
   <label class="gn-lbl">Song BPM <input id="gnSongBpm" type="number" min="40" max="240" value="90" style="width:64px"></label>
   <button class="gn-btn" id="gnSongMute">🔊 Song on</button>
   <span id="gnSongName" class="gn-songname"></span>
  </div>
  <div class="gn-row">
   <label class="gn-lbl">Bars <select id="gnPkgBars"><option>4</option><option>8</option><option>16</option></select></label><button class="gn-btn gn-pkg" id="gnPkg">📦 Logic Package (MIDI + WAV stems)</button></div>
  <div class="gn-row"><button class="gn-btn" id="gnBounce">⏺ Bounce WAV</button><button class="gn-btn" id="gnExport2">⬇ MIDI (drums + keys)</button><button class="gn-btn" id="gnClrKeys">Clear recorded keys</button>
  </div>
  <details class="gn-how"><summary>How to connect Logic on your Mac</summary>
   <ol><li>Open <b>Audio MIDI Setup</b> → Window → Show MIDI Studio → double-click <b>IAC Driver</b> → tick <b>Device is online</b>.</li>
   <li>In Logic: <b>File → Project Settings → Synchronization → MIDI</b> → turn on <b>Transmit MIDI Clock</b> to <b>IAC Driver Bus 1</b> (and Song Position Pointer).</li>
   <li>In Genesis: tap <b>Connect MIDI</b>, set Timing to <b>Follow Logic</b>. Press Play in Logic: Genesis plays in time, from the same bar.</li>
   <li>To record Genesis into Logic: set <b>Send to</b> = IAC Driver Bus 1 and tick <b>keys also play it</b>. Record-arm a MIDI track in Logic.</li>
   <li>On the phone: bounce your song from Logic (from bar 1), load it here with its BPM, make parts, then send the MIDI or WAV back and drop it at bar 1.</li></ol></details>
 </section>
 <section class="gn-card gn-xycard">
  <div class="gn-ct"><span>XY EFFECTS PAD</span><small>← → filter · ↑ space (reverb)</small></div>
  <div class="gn-xy" id="gnXY"><i id="gnXYdot"></i><span class="gn-xyl">FILTER →</span><span class="gn-xyt">SPACE ↑</span></div>
 </section>
</div>
<div class="gn-ctrl" id="gnCtrl">
  <div class="gn-wheel" id="gnBendW" data-kind="bend"><i></i><b>PITCH</b></div>
  <div class="gn-wheel" id="gnModW" data-kind="mod"><i></i><b>MOD</b></div>
  <div class="gn-ctl-col"><button class="gn-btn" id="gnOctD">◀ Oct</button><span id="gnOctV">C3–C6</span><button class="gn-btn" id="gnOctU">Oct ▶</button></div>
  <button class="gn-btn gn-sus" id="gnSus">SUSTAIN</button>
  <div class="gn-simtag">🧪 SIMULATED LAUNCHKEY 25 MK4 · uses the same MIDI path as the real one</div>
</div>
<div class="gn-keys" id="gnKeys"></div>`;
  // transport
  $('gnPlay').onclick=()=>{G.playing?stop():play()};$('gnStop').onclick=stop;$('gnRew').onclick=()=>{if(G.playing){stop();play()}};
  $('gnRec').onclick=toggleRec;$('gnClick').onclick=toggleClick;$('gnCyc').onclick=()=>setCycle(!G.cyc.on);$('gnCyc').classList.toggle('on',G.cyc.on);
  const bpm=$('gnBpm');bpm.value=G.bpm;bpm.onchange=()=>{G.bpm=clamp(+bpm.value||90,40,240);bpm.value=G.bpm;if(M.dl)M.dl.delayTime.value=60/G.bpm*.75;if(M.trk)Object.values(M.trk).forEach(b=>b.fx.forEach(f=>f.nodes.bpm&&f.nodes.bpm(G.bpm)));saveSet();meaning();ev('bpm',G.bpm)};
  $('gnSwing').value=G.swing;$('gnSwing').oninput=e=>{G.swing=+e.target.value;saveSet();meaning();ev('swing',G.swing)};
  $('gnQuant').value=G.quant;$('gnQuant').onchange=e=>{G.quant=+e.target.value;saveSet();meaning();ev('quant',G.quant)};
  $('gnClear').onclick=()=>{snap();pat[G.sel].fill(0);savePat();drawRing();renderPads()};$('gnUndo').onclick=undo;$('gnExport').onclick=exportMidi;
  $('gnMidi').onclick=midiConnect;fillInputs();navigator.mediaDevices&&navigator.mediaDevices.addEventListener&&navigator.mediaDevices.addEventListener('devicechange',fillInputs);
  $('gnIn').onchange=e=>{if(window.etSetInput)etSetInput(e.target.value)};$('gnPanic').onclick=panic;
  $('gnOut').onchange=e=>{st('gn_out',e.target.value);G.out=G.midi?[...G.midi.outputs.values()].find(o=>o.id===e.target.value)||null:null};
  $('gnEcho').checked=st('gn_echo')==='1';G.echo=$('gnEcho').checked;$('gnEcho').onchange=e=>{G.echo=e.target.checked;st('gn_echo',G.echo?'1':'0')};
  $('gnLearn').onclick=()=>{G.learn=!G.learn;G.learnTarget=null;$('gnLearnBar').hidden=!G.learn;document.body.classList.toggle('gn-learning',G.learn)};
  $('gnLearnEnd').onclick=()=>$('gnLearn').click();
  ['gnPlay','gnStop','gnRec','gnClick'].forEach(id=>{$(id).addEventListener('pointerdown',e=>{if(!G.learn)return;e.preventDefault();e.stopImmediatePropagation();G.learnTarget={gnPlay:'play',gnStop:'stop',gnRec:'rec',gnClick:'click'}[id];learnMark($(id))},true)});
  // synth
  $('gnWave').value=G.P.wave;$('gnWave').onchange=e=>{G.P.wave=e.target.value;saveSet();drawStack();ev('wave')};
  $('gnStack').value=G.P.stack;$('gnStack').onchange=e=>{G.P.stack=e.target.value;saveSet();drawStack();stackInfo();ev('stack',G.P.stack)};
  $('gnKnobs').innerHTML=PARAMS.map(p=>`<div class="gn-knob" data-k="${p.k}"><canvas width="84" height="84"></canvas><b>${p.l}</b><small></small></div>`).join('');
  document.querySelectorAll('.gn-knob').forEach(el=>{drawKnob(el);knobDrag(el)});
  drawStack();renderPads();selPad(0);buildKeys();xyInit();uiRef();
  $('gnSync').value=G.sync;$('gnSync').onchange=e=>{stop();G.sync=e.target.value;uiLink(G.sync==='ext'?'Following Logic: press Play in Logic.':'Genesis keeps its own time.')};
  $('gnClk').onchange=e=>{G.sendClock=e.target.checked};
  $('gnSongBpm').value=G.bpm;$('gnSongFile').onchange=e=>{const f=e.target.files[0];if(f)loadSong(f)};
  $('gnSongBpm').onchange=e=>{if(G.song){G.song.bpm=+e.target.value||G.song.bpm;dbGet('song').then(r=>{if(r){r.bpm=G.song.bpm;dbPut('song',r)}})}};
  $('gnSongMute').onclick=()=>{if(!G.song)return;G.song.mute=!G.song.mute;if(G.song.mute)songStop();uiLink()};
  $('gnBounce').onclick=bounceToggle;$('gnPkg').onclick=exportPackage;$('gnExport2').onclick=exportMidi;$('gnClrKeys').onclick=()=>{G.notes=[];uiLink('Recorded keys cleared.')};
  $('gnLq').value=G.lq;$('gnLq').onchange=e=>{G.lq=e.target.value;st('gn_lq',G.lq);ev('lq',G.lq)};
  document.querySelectorAll('.gn-bank').forEach(b=>{b.classList.toggle('on',b.dataset.b===G.bank);b.onclick=()=>setBank(b.dataset.b)});
  wheelInit('gnBendW');wheelInit('gnModW');wheelShow('gnBendW',.5);wheelShow('gnModW',0);
  $('gnSus').onclick=()=>sim([0xb0,64,G.sus?0:127]);
  $('gnOctD').onclick=()=>setOct(G.oct-1);$('gnOctU').onclick=()=>setOct(G.oct+1);setOct(G.oct);
  uiMidi(simDev()+' No real keyboard connected yet: tap Connect MIDI after plugging it in.');
  meaning();stackInfo();
  restorePads();restoreSong();meterLoop();uiLink();ev('built');
  try{navigator.permissions&&navigator.permissions.query({name:'midi'}).then(p=>{if(p.state==='granted'&&!G.midi)midiConnect()}).catch(()=>{})}catch(e){}}
function setOct(o){G.oct=clamp(o,-3,2);panic();buildKeys();const lo=48+G.oct*12;$('gnOctV').textContent=nName(lo).replace('♯','#')+'–'+nName(lo+36).replace('♯','#');ev('oct',G.oct)}
function wheelShow(id,n){const w=$(id);if(!w)return;w.querySelector('i').style.bottom=(clamp(n,0,1)*84+4)+'%'}
function wheelInit(id){const w=$(id),bend=w.dataset.kind==='bend';
  const set=e=>{const r=w.getBoundingClientRect(),n=clamp(1-(e.clientY-r.top)/r.height,0,1);if(bend){const v=Math.round(n*16383);sim([0xe0,v&127,v>>7])}else sim([0xb0,1,Math.round(n*127)])};
  w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);w.classList.add('on');set(e)});
  w.addEventListener('pointermove',e=>{if(w.classList.contains('on'))set(e)});
  w.addEventListener('pointerup',()=>{w.classList.remove('on');if(bend)sim([0xe0,0,64])})}
function meaning(){const m=$('gnMean');if(!m)return;const beat=60/G.bpm,bar=beat*4,step=beat/4;
  m.innerHTML=`<b>${G.bpm} BPM</b> = one beat every <b>${beat.toFixed(2)} s</b> · one bar (4 beats) = <b>${bar.toFixed(2)} s</b> · one ring step = <b>${step.toFixed(2)} s</b> · swing <b>${Math.round(G.swing*100)}%</b>${G.swing>0?' (every 2nd step waits a little)':' (straight, robot-even)'} · quantize <b>1/${G.quant}</b> (your hits snap to the nearest ${G.quant===16?'step':G.quant===8?'half beat':'beat'})`}
function stackInfo(){const el=$('gnStackInfo');if(!el)return;const s=STACKS[G.P.stack]||[],f=mtof(57);
  el.innerHTML=`<b>${G.P.stack}</b>: ${s.length} oscillator${s.length>1?'s':''}. Play A3 (${f.toFixed(1)} Hz) and you hear: `+s.map(([r])=>`<span>×${+r.toFixed(3)} = ${(f*r).toFixed(1)} Hz</span>`).join(' · ')}
async function setBank(b){if(b===G.bank)return;Object.keys(G.loops).forEach(k=>k[0]==='g'?padRelease(+k.slice(1)):stopLoop(+k));G.bank=b;st('gn_bank',b);
  for(let i=0;i<16;i++){const d=PADDEF[i];pads[i].buf=null;pads[i].name=d[0];pads[i].mode='oneshot'}
  document.querySelectorAll('.gn-bank').forEach(x=>x.classList.toggle('on',x.dataset.b===b));await restorePads();selPad(G.sel);ev('bank',b)}
function pk(i){return (G.bank==='A'?'':G.bank+':')+'pad'+i}
function uiLink(msg){const m=$('gnLinkMsg');if(!m)return;if(msg)m.textContent=msg;else m.textContent=(G.notes.length?G.notes.length+' recorded key notes · ':'')+(G.sync==='ext'?'following Logic':'internal clock');
  const n=$('gnSongName');if(n)n.textContent=G.song?('🎶 '+G.song.name+' · '+G.song.bpm+' BPM'):'No song loaded';const b=$('gnSongMute');if(b)b.textContent=G.song&&G.song.mute?'🔇 Song muted':'🔊 Song on';
  const bo=$('gnBounce');if(bo)bo.textContent=G.cap?'⏹ Finish bounce':'⏺ Bounce WAV'}
async function fillInputs(){const s=$('gnIn');if(!s||!navigator.mediaDevices)return;try{const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default');const cur=window.etInput?etInput():'';
  s.innerHTML='<option value="">Phone / computer mic</option>'+ds.map((d,i)=>`<option value="${d.deviceId}" ${d.deviceId===cur?'selected':''}>${d.label||'Audio input '+(i+1)+' (start the mic once to see names)'}</option>`).join('')}catch(e){}}
function toggleRec(){G.rec=!G.rec;if(G.rec){snap();if(!G.playing)play()}uiTransport();ev('rec',G.rec)}
function toggleClick(){G.click=!G.click;uiTransport();ev('click',G.click)}
function setCycle(on,s,e){if(on!==undefined&&on!==null)G.cyc.on=on;if(s!==undefined){G.cyc.s=Math.max(0,s);G.cyc.e=Math.max(G.cyc.s+1,e)}st('gn_cyc',JSON.stringify(G.cyc));const b=$('gnCyc');if(b)b.classList.toggle('on',G.cyc.on);ev('cycle',G.cyc)}
function goBar(b){G.fromStep=0;G.paused=false;G.from=Math.max(0,b|0);if(!G.playing){G.bar=G.from;$('gnPos')&&($('gnPos').textContent=`${G.from+1}.1.1`)}ev('goto',G.from)}
function uiTransport(){if(!G.built)return;$('gnPlay').classList.toggle('on',G.playing);$('gnRec').classList.toggle('on',G.rec);$('gnClick').classList.toggle('on',G.click)}
function uiStep(s){if(!G.built)return;if(s>=0)ev('pos',{bar:G.bar+1,beat:Math.floor(s/4)+1,step:s});$('gnPos').textContent=s<0?'1.1.1':`${G.bar+1}.${Math.floor(s/4)+1}.${s%4+1}`;G.ringStep=s;drawRing()}
function uiMidi(html){const d=$('gnDevs');if(d)d.innerHTML=html}
function uiRef(){const r=$('gnRef');if(r)r.textContent='A '+(+aRef()).toFixed(aRef()%1?1:0)}
function renderPads(){const w=$('gnPads');if(!w)return;
  w.innerHTML=pads.map((p,i)=>`<button class="gn-pad ${i===G.sel?'sel':''} ${p.buf?'smp':''} ${pat[i].some(v=>v)?'has':''}" data-i="${i}" style="--c:${p.col}"><span class="hx"></span><span class="ring"></span><b>${p.name}</b><small>${p.buf?(p.mode==='loop'?'⟲ LOOP':p.mode==='gate'?'HOLD':'ONE SHOT'):'PAD '+(i+1)}</small></button>`).join('');
  w.querySelectorAll('.gn-pad').forEach(b=>{const i=+b.dataset.i;
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(ctx().state==='suspended')ctx().resume();const r=b.getBoundingClientRect();const dy=(e.clientY-r.top)/r.height;const v=e.pressure&&e.pressure!==.5?e.pressure:clamp(1.15-dy*.6,.35,1);playPad(i,v);selPad(i,true)});
    b.addEventListener('pointerup',()=>padRelease(i));b.addEventListener('pointerleave',()=>padRelease(i))})}
function padLit(i,v,hold,soft){const b=document.querySelector(`.gn-pad[data-i="${i}"]`);if(!b)return;b.style.setProperty('--v',v);
  if(hold===true){b.classList.add('looping');return}if(hold===false){b.classList.remove('looping');return}
  if(soft)return;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}
function selPad(i,quiet){G.sel=i;document.querySelectorAll('.gn-pad').forEach(b=>b.classList.toggle('sel',+b.dataset.i===i));const p=pads[i];
  $('gnSeqFor').textContent='Pad '+(i+1)+' · '+p.name+' · tap the ring to add or remove a hit';
  if(!quiet||!$('gnPadEdit').dataset.i||+$('gnPadEdit').dataset.i!==i){const e=$('gnPadEdit');e.dataset.i=i;
    e.innerHTML=`<b style="color:${p.col}">Pad ${i+1}: ${p.name}</b>
      <label class="gn-btn gn-file">📂 Put my sound / song here<input type="file" accept="audio/*" hidden></label>
      ${p.buf?`<select class="gn-mode"><option value="oneshot">One shot</option><option value="loop">Loop (tap on/off)</option><option value="gate">Hold to play</option></select><button class="gn-btn gn-clr">Back to built-in</button>`:''}
      <label class="gn-lbl">Level <input class="gn-lvl" type="range" min="0" max="1.5" step="0.01" value="${p.gain}"></label>
      <label class="gn-lbl">Tune <input class="gn-ps" data-k="tune" type="range" min="-24" max="24" step="1" value="${PS(i).tune}"><b data-pv="tune">${PS(i).tune>0?'+':''}${PS(i).tune} st</b></label>
      <label class="gn-lbl">Decay <input class="gn-ps" data-k="decay" type="range" min="0.05" max="1" step="0.01" value="${PS(i).decay}"><b data-pv="decay">${Math.round(PS(i).decay*100)}%</b></label>
      <label class="gn-lbl">Pan <input class="gn-ps" data-k="pan" type="range" min="-1" max="1" step="0.01" value="${PS(i).pan}"><b data-pv="pan">${PS(i).pan?((PS(i).pan<0?'L':'R')+Math.round(Math.abs(PS(i).pan)*64)):'C'}</b></label>
      <label class="gn-lbl">Choke <select class="gn-ps" data-k="choke">${[0,1,2,3,4].map(g=>`<option value="${g}" ${PS(i).choke===g?'selected':''}>${g?'Group '+g:'Off'}</option>`).join('')}</select></label>`;
    e.querySelectorAll('.gn-ps').forEach(x=>x.oninput=x.onchange=(E)=>{const k=x.dataset.k,v=+x.value;setPS(i,k,v);const b=e.querySelector(`[data-pv="${k}"]`);if(b)b.textContent=k==='tune'?(v>0?'+':'')+v+' st':k==='decay'?Math.round(v*100)+'%':k==='pan'?(v?((v<0?'L':'R')+Math.round(Math.abs(v)*64)):'C'):'';if(k!=='choke'&&E.type==='change')playPad(i,.85)});
    e.querySelector('input[type=file]').onchange=ev=>{const f=ev.target.files[0];if(f)loadFile(i,f)};
    const m=e.querySelector('.gn-mode');if(m){m.value=p.mode;m.onchange=()=>{p.mode=m.value;stopLoop(i);renderPads();dbGet(pk(i)).then(r=>{if(r){r.mode=p.mode;dbPut(pk(i),r)}})}}
    const c=e.querySelector('.gn-clr');if(c)c.onclick=()=>clearPad(i);
    e.querySelector('.gn-lvl').oninput=ev=>{p.gain=+ev.target.value}}
  drawRing()}
function drawRing(){const c=$('gnRing');if(!c)return;const x=c.getContext('2d'),W=c.width,cx=W/2,cy=W/2,R=W*.38;x.clearRect(0,0,W,W);
  const col=pads[G.sel].col;
  // halo
  const g=x.createRadialGradient(cx,cy,R*.2,cx,cy,R*1.3);g.addColorStop(0,'rgba(255,201,40,.08)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,W);
  x.strokeStyle='rgba(41,69,53,.9)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
  // other pads as inner dots
  for(let s=0;s<G.steps;s++){const a=-Math.PI/2+s/G.steps*Math.PI*2;let n=0;for(let i=0;i<16;i++)if(i!==G.sel&&pat[i][s])n++;
    if(n){x.fillStyle='rgba(130,112,255,'+Math.min(.9,.25+n*.15)+')';x.beginPath();x.arc(cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62,3+n,0,7);x.fill()}}
  for(let s=0;s<G.steps;s++){const a=-Math.PI/2+s/G.steps*Math.PI*2,px=cx+Math.cos(a)*R,py=cy+Math.sin(a)*R,v=pat[G.sel][s],cur=s===G.ringStep;
    x.beginPath();x.arc(px,py,v?13:9,0,7);x.fillStyle=v?col:'#0D1712';x.globalAlpha=v?(.45+.55*v):1;x.fill();x.globalAlpha=1;
    x.lineWidth=cur?4:2;x.strokeStyle=cur?'#F4F5E9':(s%4===0?'#FFC928':'#294535');x.stroke();
    if(v&&cur){x.shadowColor=col;x.shadowBlur=24;x.beginPath();x.arc(px,py,15,0,7);x.strokeStyle=col;x.stroke();x.shadowBlur=0}}
  if(G.ringStep>=0){const a=-Math.PI/2+G.ringStep/G.steps*Math.PI*2;x.strokeStyle='rgba(255,201,40,.55)';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9);x.stroke()}
  x.fillStyle='#F4F5E9';x.font='700 15px system-ui';x.textAlign='center';x.fillText(pads[G.sel].name,cx,cy-4);x.font='12px system-ui';x.fillStyle='#FFC928';x.fillText(G.bpm+' BPM · swing '+Math.round(G.swing*100)+'%',cx,cy+16);
  if(!c._wired){c._wired=true;c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*W-cx,my=(e.clientY-r.top)/r.height*W-cy;const d=Math.hypot(mx,my);if(d<R*.7||d>R*1.3)return;
    let a=Math.atan2(my,mx)+Math.PI/2;if(a<0)a+=Math.PI*2;const s=Math.round(a/(Math.PI*2)*G.steps)%G.steps;snap();pat[G.sel][s]=pat[G.sel][s]?0:.9;if(pat[G.sel][s])playPad(G.sel,.9);savePat();drawRing();renderPads();ev('ring',{s,on:!!pat[G.sel][s]})})}}
function drawStack(){const c=$('gnStackView');if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);const st_=STACKS[G.P.stack];
  const cols=['#FF3434','#FFC928','#00FF85','#8270FF','#FF3434','#FFC928','#00FF85','#8270FF'];
  st_.forEach(([r,a],i)=>{const bw=W/8-10,bx=i*(W/8)+5,bh=a*(H-22);x.fillStyle=cols[i];x.globalAlpha=.85;x.fillRect(bx,H-16-bh,bw,bh);x.globalAlpha=1;x.fillStyle='#F4F5E9';x.font='11px system-ui';x.textAlign='center';x.fillText('×'+(Math.round(r*100)/100),bx+bw/2,H-3)});
  for(let i=st_.length;i<8;i++){const bx=i*(W/8)+5;x.strokeStyle='#294535';x.strokeRect(bx,H-30,W/8-10,14)}}
function drawKnob(el){const p=PARAMS.find(q=>q.k===el.dataset.k),v=G.P[p.k],n=norm(p,v),c=el.querySelector('canvas'),x=c.getContext('2d'),W=c.width,cx=W/2,cy=W/2,R=W*.38;x.clearRect(0,0,W,W);
  const a0=Math.PI*.75,a1=a0+Math.PI*1.5*n;x.lineCap='round';x.lineWidth=7;x.strokeStyle='#172a20';x.beginPath();x.arc(cx,cy,R,a0,a0+Math.PI*1.5);x.stroke();
  const gr=x.createLinearGradient(0,W,W,0);gr.addColorStop(0,'#FF3434');gr.addColorStop(.5,'#FFC928');gr.addColorStop(1,'#00FF85');x.strokeStyle=gr;x.shadowColor='#FFC928';x.shadowBlur=10;x.beginPath();x.arc(cx,cy,R,a0,a1);x.stroke();x.shadowBlur=0;
  x.fillStyle='#0b1510';x.beginPath();x.arc(cx,cy,R*.62,0,7);x.fill();x.strokeStyle='#F4F5E9';x.lineWidth=3;x.beginPath();x.moveTo(cx+Math.cos(a1)*R*.2,cy+Math.sin(a1)*R*.2);x.lineTo(cx+Math.cos(a1)*R*.55,cy+Math.sin(a1)*R*.55);x.stroke();
  el.querySelector('small').textContent=fmt(p,v);const mapped=Object.keys(G.map).find(k=>G.map[k]==='p:'+p.k);el.classList.toggle('mapped',!!mapped)}
function knobDrag(el){let y0=0,n0=0;const p=PARAMS.find(q=>q.k===el.dataset.k);
  el.addEventListener('pointerdown',e=>{if(G.learn){G.learnTarget='p:'+p.k;learnMark(el);return}el.setPointerCapture(e.pointerId);y0=e.clientY;n0=norm(p,G.P[p.k]);el.classList.add('drag')});
  el.addEventListener('pointermove',e=>{if(!el.classList.contains('drag'))return;setParam(p.k,denorm(p,n0+(y0-e.clientY)/160))});
  el.addEventListener('pointerup',()=>el.classList.remove('drag'));el.addEventListener('dblclick',()=>{})}
function learnMark(el){document.querySelectorAll('.gn-learn-on').forEach(x=>x.classList.remove('gn-learn-on'));el.classList.add('gn-learn-on');$('gnLearnBar').firstChild.textContent='Now turn a knob or press a button on your keyboard… '}
function learnDone(key){document.querySelectorAll('.gn-learn-on').forEach(x=>x.classList.remove('gn-learn-on'));$('gnLearnBar').firstChild.textContent='Linked ✓ ('+key+'). Tap another control to link, or Done. ';G.learnTarget=null;document.querySelectorAll('.gn-knob').forEach(drawKnob);ev('learn',key)}
function buildKeys(){const k=$('gnKeys');let h='';const lo=48+G.oct*12,hi=lo+36;for(let m=lo;m<=hi;m++){const b=[1,3,6,8,10].includes(m%12);h+=`<div class="gk ${b?'bk':'wk'}" data-m="${m}">${m%12===0?'<span>C'+(m/12-1)+'</span>':''}</div>`}k.innerHTML=h;
  k.querySelectorAll('.gk').forEach(el=>{const m=+el.dataset.m;el.addEventListener('pointerdown',e=>{e.preventDefault();if(ctx().state==='suspended')ctx().resume();const r=el.getBoundingClientRect();const vel=Math.round(clamp(40+(e.clientY-r.top)/r.height*87,40,127));sim([0x90,m,vel]);el._on=1});['pointerup','pointerleave','pointercancel'].forEach(t=>el.addEventListener(t,()=>{if(el._on){el._on=0;sim([0x80,m,0])}}))})}
function keyLit(m,on){const el=document.querySelector(`.gk[data-m="${m}"]`);if(el)el.classList.toggle('on',on);if(on){const kk=$('gnKey');if(kk)kk.textContent=NN[m%12]}}
function xyInit(){const p=$('gnXY'),d=$('gnXYdot');const set=(e)=>{const r=p.getBoundingClientRect(),nx=clamp((e.clientX-r.left)/r.width,0,1),ny=clamp((e.clientY-r.top)/r.height,0,1);
  d.style.left=nx*100+'%';d.style.top=ny*100+'%';ctx();const f=80*Math.pow(18000/80,nx);M.filt.frequency.setTargetAtTime(f,G.ctx.currentTime,.02);M.vSend.gain.setTargetAtTime((1-ny)*.9,G.ctx.currentTime,.03);M.dSend.gain.setTargetAtTime((1-ny)*.5,G.ctx.currentTime,.03);ev('xy',{nx,ny})};
  p.addEventListener('pointerdown',e=>{p.setPointerCapture(e.pointerId);p.classList.add('on');set(e)});p.addEventListener('pointermove',e=>{if(p.classList.contains('on'))set(e)});
  p.addEventListener('pointerup',()=>{p.classList.remove('on');ctx();M.filt.frequency.setTargetAtTime(18000,G.ctx.currentTime,.2);M.vSend.gain.setTargetAtTime(G.P.reverb,G.ctx.currentTime,.2);M.dSend.gain.setTargetAtTime(G.P.delay,G.ctx.currentTime,.2);d.style.left='100%';d.style.top='100%'})}
function meterLoop(){const c=$('gnMeter');if(!c)return;const x=c.getContext('2d');const buf=new Uint8Array(1024);
  (function f(){if(!G.on){G.meterRaf=0;return}G.meterRaf=requestAnimationFrame(f);if(!G.ctx||!M.ana)return;M.ana.getByteTimeDomainData(buf);let pk=0;for(const v of buf)pk=Math.max(pk,Math.abs(v-128));const lv=pk/128;
    x.clearRect(0,0,c.width,c.height);const n=20;for(let i=0;i<n;i++){x.fillStyle=i/n<lv?(i<12?'#00FF85':i<17?'#FFC928':'#FF3434'):'#16261d';x.fillRect(i*6,4,4,c.height-8)}})()}

/* ---------- power from the System Dock ---------- */
function setOn(on){if(on===G.on&&G.built)return;G.on=on;if(on){build();uiRef();if(G.ctx&&G.ctx.state==='suspended')G.ctx.resume();if(!G.meterRaf)meterLoop()}else{stop();panic();Object.keys(G.loops).forEach(k=>k[0]==='g'?padRelease(+k.slice(1)):stopLoop(+k));if(G.ctx&&G.ctx.state==='running')G.ctx.suspend()}}
window.Genesis={drumOn,stepDur:()=>stepDur(),evts:t=>events(t),saveMarkers,setLive,drumPadFor,loadSample,SMP,loadSong:f=>loadSong(f),editRegion,editTrackPat,patAt,PS,setPS,regs,events,ensureRegions,splitRegion,moveRegion,resizeRegion,repeatRegion,deleteRegion,setRegion,copyRegion,pasteRegion,setTrackParam,dirtyEv,addFX,removeFX,replaceFX,setFX,bypassFX,moveFX,fxLive:(id,i)=>M&&M.trk&&M.trk[id]&&M.trk[id].fx[i],saveSet,saveTracks,LIB,KITS,DEF:D,loadPatch:(id,P,name)=>{const t=trk_(id||G.armInst);if(!t||t.type!=='inst')return false;pushUndo();if(name){t.patch=name;if(t.auto!==false&&(t.auto||/^Frequency Creator( \d+)?$/.test(t.name)||LIB.some(p=>p.name===t.name.replace(/ \d+$/,'')))){let nm=name,i=2;while(G.tracks.some(x=>x!==t&&x.name===nm))nm=name+' '+(i++);t.name=nm;t.auto=true}}t.P=Object.assign({},D,pickSyn(Object.assign({},D,P)));if(t.id===G.armInst)Object.assign(G.P,t.P);saveTracks();uiAfterArm();ev('patch',t.id);return true},setKit:(id,k)=>{const t=trk_(id||G.armDrum);if(!t||t.type!=='drums'||!KITS[k])return false;t.kit=k;saveTracks();if(t.auto!==false&&(t.auto||/^Zion Drums( \d+)?$/.test(t.name)||KITS[t.name.replace(/ \d+$/,'')])){let nm=k,i=2;while(G.tracks.some(x=>x!==t&&x.name===nm))nm=k+' '+(i++);t.name=nm;t.auto=true;saveTracks()}ev('kit',k);return true},aRef:()=>aRef(),get TRACKS(){return TRACKS_()},tracks:()=>(loadTracks(),G.tracks),track:trk_,addTrack,dupTrack,delTrack,renameTrack,colorTrack,moveTrack,armTrack,undoTracks,bus:id=>{ctx();return bus(id)},setMix,applyMix,arrBars,setCycle,goBar,play,stop,toggleRec,toggleClick,setParam,drawKnobs:()=>document.querySelectorAll('.gn-knob').forEach(drawKnob),trk:k=>{ctx();return bus(k)},master:()=>{ctx();return M},snap,savePat,drawRing,renderPads,projState,projApply,abToWav,stamp,on_:f=>EV.push(f),emit:ev,wavBytes,dl,loadPad:(i,f)=>loadFile(i,f),renderStem,exportPackage,_zip:zip,audio:()=>({c:ctx(),bus:M&&M.bus}),ctx:()=>ctx(),pat:()=>pat,selPad,G,PARAMS,STACKS,pads,sim,meaning,setOn,get on(){return G.on},build,playPad,noteOn,noteOff,_midi:(d,name)=>midiIn({data:d},{name:name||'Launchkey 25 MK4',id:'test'}),_state:()=>({playing:G.playing,step:G.step,voices:G.voices.size,map:G.map,P:G.P,pat0:pat[0].join(''),pat3:pat[3].join('')})};
/* if Genesis was left ON last time, build it as soon as the page is ready (fixes the blank Genesis screen) */
function autoOn(){try{let o=JSON.parse(localStorage.getItem('rl_sys')||'null');if(typeof o==='string')o=JSON.parse(o);if(o&&o.genesis&&o.genesis.on&&!G.built)setOn(true)}catch(e){}}
if(document.readyState==='complete')setTimeout(autoOn,0);else addEventListener('load',()=>setTimeout(autoOn,0));
})();
