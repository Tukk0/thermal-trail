// The score and every effect are synthesized locally after the first gesture.
const audio=(()=>{
 let ctx,master,score,channel,fx,noise,beat=0,next=0;
 let prefs={music:true,sound:true,theme:0};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('mayak-sound'))||{})}catch{}
 prefs.theme=prefs.theme===1?1:0;
 const hz=n=>440*2**((n-69)/12);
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
 // Fade the previous arrangement out with its own voices still ringing.
 function resetChannel(){
  const t=ctx.currentTime;
  if(channel){
   const old=channel;
   old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.115);
   setTimeout(()=>old.disconnect(),1300)
  }
  channel=ctx.createGain();channel.connect(score.input);
  channel.gain.setValueAtTime(.001,t);channel.gain.setTargetAtTime(1,t,.105);
  beat=0;next=t+.045
 }
 // Dry notes and delay returns share a final fader. Effects bypass it.
 function startMusic(){
  const input=ctx.createGain(),echo=ctx.createDelay(),wet=ctx.createGain(),out=ctx.createGain();
  echo.delayTime.value=.56;wet.gain.value=.23;out.gain.value=.43;
  input.connect(out);input.connect(echo).connect(wet).connect(out);wet.connect(echo);
  out.connect(master);
  score={input,echo,wet,out,clock:setInterval(schedule,105)};
  resetChannel();schedule()
 }
 function stopMusic(){
  const {input,echo,wet,out,clock}=score,t=ctx.currentTime;
  clearInterval(clock);
  score=channel=null;
  out.gain.setValueAtTime(out.gain.value,t);
  out.gain.linearRampToValueAtTime(0,t+.015);
  // Retire only this mix, even if the player switches back on immediately.
  setTimeout(()=>{out.disconnect();input.disconnect();echo.disconnect();wet.disconnect()},60)
 }
 // Сияние: rolling 6/8 with a felt piano and a slow counter-melody.
 const nocturne=[
  [41,48,57,60,64,69],[36,43,52,55,62,67],[38,45,53,57,60,65],[34,41,50,53,57,62],
  [43,50,58,62,65,69],[38,45,53,60,64,69],[34,41,53,57,60,65],[36,43,52,55,62,67]
 ];
 const melody=[[72,76,77,76],[74,72,67,0],[69,72,76,72],[70,69,65,0],[67,69,74,77],[76,72,69,0],[65,69,72,74],[72,67,64,0]];
 function aurora(t,len){
  const k=beat%12,i=Math.floor(beat/12)%8,ch=nocturne[i],cycle=Math.floor(beat/96)%2;
  if(!k){
   note(channel,t,hz(ch[0]),len*16,.17,'sine',.13,0,-.12);
   for(const j of [1,2,3,4]){
    note(channel,t,hz(ch[j]),len*19,.061,'sine',.84,0,(j-2.5)*.34);
    note(channel,t,hz(ch[j])*.997,len*17,.026,'sine',1.14,0,(2.5-j)*.24)
   }
  }
  const pick=[1,3,4,2,3,5,1,3,cycle?2:4,2,4,3][k];
  const f=hz(ch[pick]),time=t+(k%3)*.008;
  if(k%3!==2||i%2===0){
   note(channel,time,f,1.7,k%3?.046:.074,'sine',.023,0,-.3);
   note(channel,time,2.003*f,.75,.012,'sine',.01,0,-.24)
  }
  if(k%3===0){
   const m=melody[i][k/3];
   if(m){
    const freq=hz(m-(cycle&&i<4?12:0));
    note(channel,t,freq,2.45,.087,'sine',.057,0,.24);
    note(channel,t,freq*2.001,.93,.015,'sine',.028,0,.34)
   }
  }
 }
 const chords=[[38,45,53,60,64],[34,41,50,57,60],[41,48,55,57,64],[36,43,52,55,62],[38,45,53,57,65],[34,41,48,53,62],[31,38,46,53,57],[33,40,48,55,62]];
 function schedule(){
  if(!score||ctx.state!=='running'||document.hidden||!prefs.music)return;
  if(next<ctx.currentTime)next=ctx.currentTime+.045;
  while(next<ctx.currentTime+.25){
   if(prefs.theme===1){
    const duration=20/68;
    aurora(next,duration);next+=duration;beat++;continue
   }
   const part=Math.floor(level/4),len=30/(72+part*4),k=beat%16,i=Math.floor(beat/16)%8,ch=chords[i],t=next;
   if(k===0){
    ch.forEach((v,j)=>{note(channel,t,hz(v),len*21,j?.065:.125,'sine',.64,0,(j-2)*.24);
      if(j>=2)note(channel,t,hz(v)*1.003,len*20,.024,'sine',.84,0,(2-j)*.3)});
   }
   if(k%4===0)note(channel,t,hz(ch[0]-12),1.25,.13,'sine',.08);
   const phrase=[2,-1,-1,3,-1,4,-1,-1,1,-1,2,-1,4,-1,3,-1];
   const pick=phrase[(k+(i%2?8:0))%16];
   if(pick>=0&&(i!==3||k<9)){
    const f=hz(ch[pick]+12+(i===5&&k===12?12:0));
    note(channel,t,f,1.85,.045,'sine',.03,0,k%3?.38:-.45);
    note(channel,t,f*2.002,.41,.006,'sine',.017);
   }
   if(k%8===0||part>=2&&k%8===5)note(channel,t,133,.25,.085,'sine',.009,43);
   if(k%4===2||part>=3&&k%2)air(channel,t,3900,1650,.24,.016);
   next+=len;beat++
  }
 }
 function update(){
  $('theme').value=String(prefs.theme);
  for(const id of ['music','sound']){
   const b=$(id);b.setAttribute('aria-pressed',String(prefs[id]));
   b.title=(prefs[id]?'Выключить ':'Включить ')+(id==='music'?'музыку':'звуки');
   b.setAttribute('aria-label',b.title)
  }
  if(ctx){
   if(prefs.music&&!score)startMusic();
   if(!prefs.music&&score)stopMusic();
   fx.gain.setTargetAtTime(prefs.sound?.51:0,ctx.currentTime,.016);
  }
 }
 function unlock(event){
  // Let the first click on mute change the preference before starting audio.
  if(event?.target?.closest?.('#music'))return;
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   try{
    ctx=new AC();fx=ctx.createGain();
    master=ctx.createDynamicsCompressor();master.connect(ctx.destination);
    const toneFilter=ctx.createBiquadFilter();toneFilter.type='lowpass';toneFilter.frequency.value=2450;toneFilter.Q.value=.36;
    fx.connect(toneFilter).connect(master);
    fx.gain.value=0;
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
    update();
   }catch{return}
  }
  if(ctx.state==='suspended')ctx.resume().then(schedule).catch(()=>{});
 }
 function play(id,x=3.5){
  if(!ctx||!prefs.sound||document.hidden)return;
  const t=ctx.currentTime,pan=(x-3.5)*.11;
  const tone=(f,d,v,to=0,offset=0,attack=.016)=>note(fx,t+offset,f,d,v,'sine',attack,to,pan);
  // A low boot contact, a short scuff and a separate floating motor.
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
  if(seq)seq.forEach((f,i)=>{
   const at=i*(id==='finish'?.23:.112);
   tone(f,id==='finish'?1.84:.87,.078,0,at,.024);
   tone(f*2.001,.44,.012,0,at,.022)
  })
 }
 function savePrefs(){try{localStorage.setItem('mayak-sound',JSON.stringify(prefs))}catch{}}
 $('theme').onchange=e=>{
  prefs.theme=Number(e.target.value);
  if(score){resetChannel();schedule()}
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
