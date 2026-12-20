const assert=require('node:assert/strict');
let count=0,timeMax=0;
for(let n=0;n<levels.length;n++){
 configure(n);
 assert.equal(map.length,64); assert.equal(area.route.includes(map.indexOf('D')),true);
 area.route.forEach((v,j,a)=>{assert.notEqual(map[v],'#');if(a.length>1)assert.equal(dist(v,a[(j+1)%a.length]),1)});
 for(let h=10;h<=100;h+=10){
  const st=initial(h);
  for(const [logs,threshold,entry] of [[false,10,localNeeds[n]],[false,needs[n+1],needs[n]],[true,storyNeeds[n+1],storyNeeds[n]]]){
   const start=performance.now(),path=solve(st,logs,false,threshold);
   timeMax=Math.max(timeMax,performance.now()-start);assert.equal(!!path,h>=entry);count++;
   if(!path)continue;
   let u=st;
   for(const a of path){
    assert.ok(options(u).some(o=>o.type===a.type&&o.i===a.i));let t=step(u,a);
    assert.ok(dist(u.d,t.d)<=1&&map[t.d]!=='#'&&t.heat>0&&t.heat<=100&&t.trail.length<=3&&!laser(t.p,t.turn,t));
    if(t.gain){assert.equal(t.p,land(a.i));assert.ok(full(u,t.p)&&!full(t,t.p))}
    u=t;
   }
   assert.equal(u.end,'win');assert.ok(u.access&&u.heat>=threshold);if(logs)assert.ok(u.log);
  }
 }
}
console.log(count,'threshold checks OK, max ms',timeMax)
