// Two-minute loops. The extra half-second at each end is codec pre-roll,
// so even decoders that retain encoder padding can loop inside the music.
const loopSeconds=120;
// Reward chimes borrow their notes from the sounding harmony. One symbol
// per four beats, in the same order as the phrases in music/*.py.
const harmony=[
 'ccagcfav'+'ccagcfav'+'facgbasv'+'afcgbfsv'+'facgbasv'+'ccagcfav',
 'EECAECBS'+'ECGBACSV'+'CDEBACEV'+'EECAECBS'
];
const voicings={
 // Orbit in C minor
 c:[60,63,67,70,74,79],a:[56,63,67,72,75,79],f:[60,65,68,72,75,79],
 g:[58,62,65,70,74,79],b:[58,65,70,72,77,82],v:[59,62,67,71,74,77],
 s:[60,65,67,72,74,79],
 // Aurora in E minor
 E:[59,64,67,71,76,78],C:[60,64,67,71,76,79],A:[57,64,69,71,76,81],
 B:[59,62,66,69,74,78],D:[57,62,66,69,74,76],G:[59,62,67,71,74,79],
 S:[59,64,66,69,76,78],V:[59,63,66,71,75,78]
};
// MP3 frames need not decode identically on the two sides of the seam.
// Blend into the pre-roll so the loop continues at adjacent sample frames.
function smoothLoop(buffer){
 const length=loopSeconds*buffer.sampleRate;
 const start=Math.round((buffer.length-length)/2);
 if(start<1)throw Error('Missing loop padding');
 const fade=Math.min(start,Math.round(buffer.sampleRate*.08));
 for(let c=0;c<buffer.numberOfChannels;c++){
  const samples=buffer.getChannelData(c);
  for(let i=0;i<fade;i++){
   const j=start-fade+i,w=.5-.5*Math.cos(Math.PI*(i+1)/fade);
   samples[j+length]=samples[j+length]*(1-w)+samples[j]*w
  }
 }
 return buffer
}
function createPlayer(ctx,destination,load,onError){
 const output=ctx.createGain();
 output.gain.value=0;
 output.connect(destination);
 let current=null,requested=null,generation=0;
 const positions=[0,0];
 function ramp(node,value,seconds){
  const gain=node.gain,now=ctx.currentTime;
  const from=gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from,now);
  gain.linearRampToValueAtTime(value,now+seconds)
 }
 function release(track,seconds){
  const {source,fader,theme,since}=track;
  positions[theme]=(ctx.currentTime-since)%loopSeconds;
  ramp(fader,0,seconds);
  source.stop(ctx.currentTime+seconds+.01)
 }
 async function select(theme){
  if(theme===requested)return;
  requested=theme;
  const token=++generation;
  if(theme===null){
   // Mute the entire mix, including any previous theme still fading out.
   ramp(output,0,.015);
   if(current)release(current,.015);
   current=null;
   return
  }
  if(current?.theme===theme)return;
  try{
   const buffer=await load(theme);
   if(token!==generation)return;
   const source=ctx.createBufferSource(),fader=ctx.createGain();
   const now=ctx.currentTime,offset=positions[theme];
   source.buffer=buffer;
   source.loop=true;
   source.loopStart=Math.round((buffer.length-loopSeconds*buffer.sampleRate)/2)/buffer.sampleRate;
   source.loopEnd=source.loopStart+loopSeconds;
   source.connect(fader).connect(output);
   source.onended=()=>{source.disconnect();fader.disconnect()};
   fader.gain.value=0;
   source.start(now,source.loopStart+offset);
   const transition=current?1.25:.075;
   if(current)release(current,transition);
   current={source,fader,theme,since:now-offset};
   ramp(output,.265,.015);
   ramp(fader,1,transition)
  }catch(error){
   if(token!==generation)return;
   requested=current?.theme??null;
   onError(requested,error)
  }
 }
 function chime(index){
  if(!current)return null;
  const line=harmony[current.theme],elapsed=(ctx.currentTime-current.since)%loopSeconds;
  const chord=line[Math.floor(elapsed*line.length/loopSeconds)];
  const midi=voicings[chord][index];
  return 440*2**((midi-69)/12)
 }
 return {select,chime}
}

function embeddedTracks(ctx){
 // Only retain the last requested decode. Repeated clicks share the same promise.
 let cache;
 return function load(theme){
  if(cache?.theme===theme)return cache.promise;
  const base64=$('track'+theme).textContent;
  let bytes;
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base64);
  else{
   const raw=atob(base64);
   bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  }
  const promise=ctx.decodeAudioData(bytes.buffer).then(smoothLoop);
  cache={theme,promise};
  promise.catch(()=>{if(cache?.promise===promise)cache=null});
  return promise
 }
}
