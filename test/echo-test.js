const assert=require('node:assert/strict');
for(const [i,room] of echoes.entries()){
 configure(i,echoes);
 assert.equal(map.length,64);
 let rec=initial();
 const path=planEcho(rec.tape);
 assert.ok(path&&path.length<=area.capacity+1,area.name);
 assert.equal(solve(playback(rec.tape)),null);
 for(const p of path.slice(1)){
  const a=options(rec).find(a=>a.i===p);
  assert.ok(a);
  rec=step(rec,a);
  assert.equal(rec.heat,room.heat);
  assert.equal(rec.d,-1)
 }
 assert.deepEqual(rec.tape,path);
 if(rec.turn===area.capacity)assert.equal(options(rec).length,0);
 let u=playback(path),decoy=false;
 const gates=[];
 for(const a of solve(u)){
  assert.ok(options(u).some(b=>b.i===a.i&&b.type===a.type));
  assert.ok(!onTape(a.i));
  if('12'.includes(map[a.i])&&a.type==='walk'){
   assert.ok(gateOpen(u,a.i));
   gates.push(map[a.i])
  }
  u=step(u,a);
  if(u.reason==='echo'){
   assert.equal(u.d,tapeAt(u));assert.equal(map[u.d],'!');decoy=true
  }
 }
 assert.equal(decoy,map.includes('D'));
 assert.equal(gates.join(''),['1','12','1','121','121'][i]);
 assert.equal(u.end,'win');assert.ok(u.heat>=10);
 assert.equal(tapeAt(u,100),path.at(-1))
}
configure(0,echoes);
const short=playback([17,18,19,20]);
assert.equal(solve(short).length,5);
assert.equal(solve(playback([17,18,19,19,20])),null);
assert.equal(planEcho([17,17]),null);
configure(1,echoes);
assert.equal(solve(playback([17,18,19,20,21,22])),null);
assert.ok(solve(playback([17,18,19,19,20,21,22])));
configure(4,echoes);
assert.equal(solve(playback([17,18,19,20,21,22,22,21,20,19,18])),null);
console.log('Echo: five solutions, gates, timing, hold and drone OK');
