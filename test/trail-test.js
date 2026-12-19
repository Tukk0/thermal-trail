const assert=require('node:assert/strict');
const wait=s=>step(s,{i:s.p,type:'wait'});
let total=0;
for(let n=0;n<levels.length;n++){
 configure(n);
 const start=initial(),q=[[start,[]]],seen=new Set();
 for(const [u,path] of q){
  if(path.length>10||seen.size>12000)break;
  const k=JSON.stringify([u.p,u.d,u.trail,u.bait,u.turn%2,u.used,u.taken,u.access]);
  if(seen.has(k))continue;seen.add(k);
  let stop=false;
  for(const a of options(u)){
   const v=step(u,a);
   if(v.end&&v.end!=='win')continue;
   if(!v.end)q.push([v,[...path,a.i]]);
   if(v.reason!=='track'||!u.trail.some(z=>z.life===1&&z.i===v.d))continue;
   assert.ok(!v.trail.some(z=>z.i===v.d));
   const [old,why]=drone({...v,d:u.d});
   if(old===v.d)continue;
   console.log(n+1,area.name,path.join(','),'then',a.type,a.i,'drone',u.d,'to fading',v.d,'formerly',old,why);
   total++;stop=true;break
  }
  if(stop)break
 }
}
assert.ok(total>0);
configure(0);
const before={...initial(),d:36,p:55,trail:[{i:37,life:1,dir:-8}]},copy=JSON.stringify(before);
const t=wait(before);
assert.equal(t.d,37);assert.equal(t.reason,'track');assert.equal(t.trail.length,0);assert.equal(JSON.stringify(before),copy);
assert.equal(wait({...before,trail:[{i:28,life:2},...before.trail]}).d,28);
assert.equal(wait({...before,p:35}).d,35);
assert.equal(wait({...before,bait:{i:28,life:2}}).d,28);
assert.equal(wait({...before,trail:[]}).reason,'patrol');
console.log('OK',total);
