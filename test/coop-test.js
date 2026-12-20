const assert=require('node:assert/strict');
assert.equal(partners.length,10);
for(const [i,room] of partners.entries()){
 configure(i,partners);
 assert.ok(room.grid.length===8&&room.grid.every(r=>r.length===8));
 for(const c of 'PQE')assert.equal(map.split(c).length,2);
 let u=initial();
 const plan=teamPlan(u);
 assert.ok(plan,room.name);
 let beacon=false,shared=false;
 const gates=new Set();
 for(const cmd of plan){
  for(const j of [0,1])assert.ok(teamMoves(u,j).includes(cmd[j]));
  const before=u;
  u=teamStep(u,cmd);
  assert.ok(!u.problem);
  assert.equal(u.turn,before.turn+1);
  for(const j of [0,1]){
   const h=teamHeat(u)[j],old=teamHeat(before)[j];
   assert.ok(h>0&&h<=100);
   if(teamPos(before)[j]===exit)assert.equal(h,old);
   const p=teamPos(u)[j];
   if('12'.includes(map[p])&&cmd[j]){
    gates.add(map[p]);assert.equal(map[teamPos(u)[1-j]],map[p]==='1'?'a':'b')
   }
  }
  if(cmd.includes(GIVE))shared=true;
  if(u.reason==='beacon'){beacon=true;assert.equal(map[u.d],'!')}
 }
 for(const c of '12')if(map.includes(c))assert.ok(gates.has(c),room.name);
 if(map.includes('D'))assert.ok(beacon,room.name);
 if([1,6,9].includes(i))assert.ok(shared,room.name);
 assert.equal(u.end,'win');assert.equal(u.p,exit);assert.equal(u.q,exit);
 console.log('Coop',i+1,room.name,u.turn,u.heat,u.heat2)
}
configure(1,partners);
const start=initial();
assert.equal(teamStep(start,[8,0]).problem,'collision');
assert.equal(teamStep(start,[8,-8]).problem,'collision');
assert.equal(teamStep(start,[GIVE,GIVE]).problem,'double');
const given=teamStep(start,[GIVE,1]);
assert.equal(given.heat,70);assert.equal(given.heat2,70);
assert.ok(teamPlan(given));
const back=teamStep({...start,heat:20,heat2:50},[1,GIVE]);
assert.equal(back.heat,30);assert.equal(back.heat2,20);
assert.equal(teamMoves({...start,heat:30},0).includes(GIVE),false);
assert.equal(teamMoves({...start,heat2:90},0).includes(GIVE),false);
assert.equal(teamStep({...start,heat2:10},[0,0]).victim,1);
configure(2,partners);
const gate={...initial(),p:10,q:43};
assert.equal(teamStep(gate,[0,1]).problem,'1');
assert.equal(teamStep(gate,[1,1]).q,44);
configure(3,partners);
assert.equal(teamStep({...initial(),q:42},[0,1]).end,'');
assert.equal(teamStep({...initial(),q:42,turn:1},[0,1]).end,'laser');
configure(4,partners);
const caught=teamStep({...initial(),q:34},[0,1]);
assert.equal(caught.end,'caught');assert.equal(caught.victim,1);
const decoy=teamStep({...initial(),p:10,q:34},[1,1]);
assert.equal(decoy.reason,'beacon');assert.equal(decoy.end,'');
console.log('Coop: collisions, doors, exchange, failure and decoy OK');
