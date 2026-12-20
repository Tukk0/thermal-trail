const assert=require('node:assert/strict');
const walk=(u,i)=>{
 const a=options(u).find(a=>a.type==='walk'&&a.i===i);
 assert.ok(a,area.name+' '+i);
 return step(u,a)
};
const wait=u=>step(u,{type:'wait',i:u.p});
for(let n=4;n<20;n++){
 configure(n);
 const kind=['flow','jam','flip','link'][Math.floor(n/4)-1];
 const point=area[kind];
 assert.equal(map[point],'.');
 if(kind==='flow'){
  assert.equal(dist(point,area.to),1);
  assert.match(map[area.to],/[.C]/);
 }
 const from=near(point).find(i=>i!==area.to&&!/[XxOE]/.test(map[i]));
 const before={...initial(70),p:from,d:-1,trail:[{i:from,life:2}]};
 const copy=JSON.stringify(before);
 const after=walk(before,point);
 assert.equal(JSON.stringify(before),copy);
 if(kind==='flow'){
  assert.equal(after.p,area.to);
  assert.equal(after.turn,1);
  assert.equal(after.heat,60+after.gain);
  assert.equal(after.trail.length,0);
  assert.ok(!options({...before,d:area.to}).some(a=>a.type==='walk'&&a.i===point));
 }else if(kind==='jam'){
  const d=near(point).find(i=>i!==from);
  const a=walk({...before,d},point),b=wait(a),c=wait(b);
  assert.equal(a.reason,'jammed');assert.equal(a.d,d);
  assert.equal(b.reason,'jammed');assert.equal(c.end,'caught');
  assert.equal(walk({...before,d,pulsed:true},point).end,'caught');
 }else if(kind==='flip'){
  const beam=beams[0];
  assert.ok(beams.length&&after.flipped);
  assert.equal(laser(beam,1,before),laser(beam,2,after));
  assert.notEqual(laser(beam,2,after),laser(beam,3,after));
  assert.equal(walk(walk(after,from),point).flipped,false);
 }else{
  assert.ok(after.linked);
  assert.equal(after.heat,50);
  assert.equal(walk({...before,linked:true},point).heat,60);
  assert.equal(walk({...before,heat:20},point).end,'cold')
 }
}
// Test both extremes without refilling the suit between rooms.
const allOptions=options;
for(const collect of [true,false]){
 options=collect?allOptions:s=>allOptions(s).filter(a=>a.i!==area.link);
 let heat=100;
 for(let n=0;n<levels.length;n++){
  configure(n);
  const u=initial(heat),min=collect&&n>=15?[80,70,50,60,10][n-15]:storyNeeds[n+1];
  const path=solve(u,true,false,min,collect&&n>=16);
  assert.ok(path,area.name);
  const v=path.reduce(step,u);
  assert.ok(v.log&&v.end==='win');
  assert.equal(!!v.linked,collect&&n>=16);
  heat=v.heat
 }
}
options=allOptions;
console.log('Sector devices, all tapes with 4 or 0 capsules and no heat resets OK');
