// Music and synthesized effects share a limiter, with independent switches.
const audio=(()=>{
 let ctx,player,fx,noise;
 let prefs={music:true,sound:true,theme:0};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('mayak-sound'))||{})}catch{}
 // Local QA and quiet copies must never start audio on the first move.
 const quiet=document.body.dataset.quiet!=null||['localhost','127.0.0.1','[::1]'].includes(window.location?.hostname);
 if(quiet)prefs.music=prefs.sound=false;
 prefs.theme=prefs.theme===1?1:0;
 function note(bus,when,f,d,vol,shape='sine',attack=.012,end=0,pan=0){
  const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner();
  p.pan.value=pan;o.type=shape;o.frequency.setValueAtTime(f,when);
  if(end)o.frequency.exponentialRampToValueAtTime(end,when+d);
  const a=g.gain;a.setValueAtTime(.00001,when);a.linearRampToValueAtTime(vol,when+attack);a.exponentialRampToValueAtTime(.00001,when+d);
  o.connect(g).connect(p).connect(bus);o.start(when);o.stop(when+d+.01)
 }
 function air(bus,t,f,end,d,v){
  const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;
  bp.type='bandpass';bp.Q.value=1.6;bp.frequency.setValueAtTime(f,t);bp.frequency.exponentialRampToValueAtTime(end,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  src.connect(bp).connect(g).connect(bus);src.start(t);src.stop(t+d)
 }
 function update(){
  $('theme').value=String(prefs.theme);
  for(const id of ['music','sound']){
   const b=$(id);b.setAttribute('aria-pressed',String(prefs[id]));
   b.title=(prefs[id]?'Выключить ':'Включить ')+(id==='music'?'музыку':'звуки');
   b.setAttribute('aria-label',b.title)
  }
  if(ctx){
   player.select(prefs.music?prefs.theme:null);
   fx.gain.setTargetAtTime(prefs.sound?.51:0,ctx.currentTime,.016);
  }
 }
 function unlock(event){
  // Let the first click on mute change the preference before starting audio.
  if(!prefs.music&&!prefs.sound||event?.target?.closest?.('#music'))return;
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   try{
    ctx=new AC();fx=ctx.createGain();
    const master=ctx.createDynamicsCompressor();master.connect(ctx.destination);
    player=createPlayer(ctx,master,embeddedTracks(ctx),(previous,error)=>{
     console.warn('Не удалось воспроизвести музыку',error);
     if(previous===null)prefs.music=false;
     else prefs.theme=previous;
     update()
    });
    const toneFilter=ctx.createBiquadFilter();toneFilter.type='lowpass';toneFilter.frequency.value=2450;toneFilter.Q.value=.36;
    fx.connect(toneFilter).connect(master);
    fx.gain.value=0;
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
    update();
   }catch{return}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function play(id,x=3.5){
  if(!ctx||!prefs.sound||document.hidden)return;
  const t=ctx.currentTime,pan=(x-3.5)*.11;
  const tone=(f,d,v,to=0,offset=0,attack=.016)=>note(fx,t+offset,f,d,v,'sine',attack,to,pan);
  // A low boot contact, a short scuff and a separate floating motor.
  if(id==='echoStep'){tone(330,.22,.038,294);tone(494,.31,.017,0,.07)}
  if(id==='echoSync'){tone(147,.7,.07);tone(220,.6,.046,0,.08);tone(330,.85,.032,0,.18);air(fx,t,480,1560,.35,.05)}
  if(id==='echoPad'){tone(440,.36,.042,0);tone(659,.43,.021,0,.08)}
  if(id==='flow'){air(fx,t,460,1880,.38,.16);air(fx,t+.11,1200,300,.4,.11)}
  if(id==='jam'){tone(443,.38,.061,111);air(fx,t,2100,220,.37,.11)}
  if(id==='flip'){tone(247,.34,.06,494);tone(494,.25,.053,247,.084)}
  if(id==='link'){tone(122,.32,.11,89);tone(133,.36,.076,94,.22);tone(392,.94,.037,0,.37)}
  if(id==='answer'){
   for(const at of [.16,.34,.52,1.08,1.26]){
    tone(224,.28,.092,155,at,.006);tone(485,.16,.029,330,at,.004)
   }
  }
  if(id==='radio'){
   air(fx,t,1650,490,.58,.085);
   tone(194,.96,.058,182,0,.09);
   tone(659,.48,.038,0,.07);
   tone(494,.87,.036,0,.25)
  }
  if(id==='trailLock'){tone(292,.24,.051,196);tone(147,.42,.032,0,.086)}
  if(id==='breath'){air(fx,t,520,960,.59,.083);air(fx,t+.45,890,380,.81,.068)}
  if(id==='step'){
   const f=98+Math.random()*12;
   air(fx,t,820,310,.19,.15);tone(f,.18,.132,f*.72);tone(f*1.52,.13,.046,f*1.1,.035)
  }
  if(id==='drone'){air(fx,t,650,940,.29,.081);tone(151,.32,.052,117,0,.062);tone(225,.29,.017,176,.012,.05)}
  if(id==='wait')tone(294,.24,.058,280);
  if(id==='lure'){tone(392,.31,.069,587);tone(587,.52,.064,0,.12);tone(784,.5,.032,0,.23)}
  if(id==='lift'||id==='ice'){
   air(fx,t,1800,410,.61,.12);tone(392,.56,.054,id==='lift'?587:294,0,.07)
  }
  if(id==='laser'){air(fx,t,1670,320,.47,.154);tone(440,.48,.082,98)}
  if(['cold','caught','laser'].includes(id)){tone(196,.86,.102,98,0,.045);tone(147,.88,.086,73,.135,.062)}
  const seq={gain:[440,659],key:[330,440,554],log:[392,494,587],win:[294,370,440,587],finish:[196,294,392,494,587,784],undo:[392,294],warn:[220,196]}[id];
  const notes={gain:[2,4],key:[1,2,4],log:[2,3,5],win:[0,1,2,4],finish:[0,1,2,3,4,5]}[id];
  if(seq)seq.forEach((f,i)=>{
   if(notes)f=player.chime(notes[i])??f;
   const at=i*(id==='finish'?.23:.112);
   tone(f,id==='finish'?1.84:.87,.078,0,at,.024);
   tone(f*2.001,.44,.012,0,at,.022)
  })
 }
 function savePrefs(){if(quiet)return;try{localStorage.setItem('mayak-sound',JSON.stringify(prefs))}catch{}}
 $('theme').onchange=e=>{
  prefs.theme=Number(e.target.value);
  unlock();update();savePrefs()
 };
 for(const id of ['music','sound'])$(id).onclick=()=>{
  prefs[id]=!prefs[id];unlock();update();savePrefs()
  if(id==='sound')play('gain')
 };
 document.addEventListener('pointerdown',unlock,{capture:true});
 document.addEventListener('keydown',unlock,{capture:true});
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend().catch(()=>{}):unlock()});
 update();return {play}
})();
