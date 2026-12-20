const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function test() {
  const sources = [];
  const ctx = {
    currentTime: 0,
    createGain() {
      return {
        connect(node){ return node; },
        gain: {
          cancelScheduledValues(){},
          setValueAtTime(value){ this.value=value; },
          linearRampToValueAtTime(value,when){ this.value=value; this.when=when; }
        }
      };
    },
    createBufferSource() {
      const source = {
        connect(node){ this.fader=node; return node; },
        start(when,offset){ this.offset=offset; },
        stop(when){ this.end=when; }
      };
      sources.push(source);
      return source;
    }
  };
  const {createPlayer:makePlayer,smoothLoop} = vm.runInNewContext(
    fs.readFileSync('src/music.js','utf8')+'\n({createPlayer,smoothLoop})');
  const channels = [new Float32Array(12100),new Float32Array(12100)];
  channels[0][49]=.25;
  channels[1][49]=-.25;
  smoothLoop({sampleRate:100,length:12100,numberOfChannels:2,getChannelData:i=>channels[i]});
  for(const c of channels)assert.equal(c[12049],c[49]);
  const pending = [];
  const load = () => new Promise(resolve => pending.push(() => resolve({length:12100,sampleRate:100})));
  const player = makePlayer(ctx,{},load,(_,error)=>{throw error;});
  let decode = player.select(0);
  await player.select(null);
  pending.shift()();
  await decode;
  assert.equal(sources.length,0,'mute during decode');
  decode = player.select(0);
  pending.shift()();
  await decode;
  assert.equal(sources[0].loopStart,.5);
  assert.equal(sources[0].loopEnd,120.5);
  for(let second=0;second<120;second++){
    ctx.currentTime=second;
    for(let i=0;i<6;i++)assert.ok(Number.isFinite(player.chime(i)));
  }
  ctx.currentTime=128;
  decode=player.select(1);
  await player.select(0);
  pending.shift()();
  await decode;
  assert.equal(sources.length,1,'no stale switch after rapid theme changes');
  decode=player.select(1);
  pending.shift()();
  await decode;
  assert.equal(sources[0].fader.gain.when,sources[1].fader.gain.when);
  assert.equal(sources[0].fader.gain.value,0);
  assert.equal(sources[1].fader.gain.value,1);
  for(let second=0;second<120;second++){
    ctx.currentTime=128+second;
    for(let i=0;i<6;i++)assert.ok(Number.isFinite(player.chime(i)));
  }
  ctx.currentTime=249;
  await player.select(null);
  assert.ok(sources[1].end<=249.03);
  decode=player.select(0);
  pending.shift()();
  await decode;
  assert.equal(sources[2].offset,8.5,'resume from position modulo loop length');
  console.log('Music decode races, crossfades, mute and loop positions OK');
}
test().catch(error=>{console.error(error);process.exitCode=1;});
