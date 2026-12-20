const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const admin=process.argv.includes('--admin');
const html=fs.readFileSync(admin?'thermal-trail-admin.html':'thermal-trail.html','utf8'),script=html.split('<script>')[1].split('</script>')[0];
const saves=new Map();
const ids=new Set(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]));
function boot(quiet=false){
 const elements={},document={
  body:{dataset:quiet?{quiet:''}:{},classList:{add(){},remove(){}}},
  querySelectorAll(){return []},
  getElementById(id){
   assert.ok(ids.has(id)||['walker','hunter','orb'].includes(id),id);
   return elements[id]??={style:{},lastChild:{},parentElement:{},setAttribute(){},
    children:Array(2).fill({setAttribute(){},classList:{toggle(){}}}),
    classList:{toggle(){},remove(){},add(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}}
  },addEventListener(){}
 };
 const ctx=vm.createContext({document,window:{},assert,console,localStorage:{getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)}});
 vm.runInContext(script+'\nanimateTurn=async()=>{};assert.equal(playing,false);',ctx);
 return s=>vm.runInContext(s,ctx);
}
async function finish(run,params='false'){
 await run('(async()=>{while(!s.end){recommend('+params+');assert.ok(advice,area.name+" "+s.heat+" "+msg);await act(advice)}assert.equal(s.end,"win");assert.ok(success());})();');
}
async function testAdmin(){
 saves.clear();
 const run=boot();
 await run('openRoom("campaign");recommend();act(advice)');
 const checkpoint=new Map(saves);
 run(`
  $('adminBtn').onclick();
  assert.ok($('admin').open);
  for(const kind of Object.keys(collections)){
   showPack(kind);
   assert.equal($('jumpList').innerHTML.split('data-jump=').length-1,collections[kind].length);
   for(const preset of ['full','min','logs']){
    $('entry').value=preset;
    for(let i=0;i<collections[kind].length;i++){
     $('jumpList').onclick({target:{closest:()=>({dataset:{jump:String(i)}})}});
     assert.ok(practice&&!$('admin').open);
     assert.equal(mode,kind); assert.equal(level,i); assert.equal(s.turn,0);
     assert.equal(startHeat,story()?(preset==='full'?100:preset==='min'?needs[i]:storyNeeds[i]):area.heat);
     assert.deepEqual(s,initial(startHeat)); assert.equal(historyRun.length,0);
     assert.ok(!$('levels').innerHTML.includes('disabled'));
    }
   }
  }
  $('entry').value='min';
  jumpTo('campaign',18);
  restart();
 `);
 await finish(run);
 run('const carried=s.heat;$("next").onclick();assert.equal(level,19);assert.equal(startHeat,carried);assert.ok(practice)');
 await finish(run);
 run(`$('next').onclick();assert.ok($('admin').open);jumpTo('training',0)`);
 await finish(run);
 run('$("next").onclick();assert.ok(practice&&level===1);jumpTo("special",3)');
 await finish(run);
 run(`
  $('next').onclick();assert.ok(practice&&level===4);
  jumpTo('campaign',1);
  pickLevel({target:{closest:()=>({dataset:{level:'16'}})}});
  assert.equal(level,16);assert.equal(s.heat,needs[16]);
  showHome();$('startCampaign').onclick();
  assert.ok(!practice);assert.equal(level,0);assert.equal(s.turn,1);
 `);
 assert.deepEqual(saves,checkpoint);
 console.log('Admin: all 44 levels, heat presets, carry, finale, return and save isolation OK');
}
async function testOldSave(){
 const key='thermal-trail-mayak-2';
 // Checkpoints created by the original fourth room, including a save before moving.
 for(const turn of [0,1]){
  const state={p:50+turn,d:28,turn,heat:100-turn*10,trail:turn?[{i:50,dir:1,life:3}]:[],
   bait:null,used:false,end:'',reason:turn?'patrol':undefined,last:turn?{type:'walk',i:51}:null,
   taken:0,log:false,access:true};
  saves.set(key,JSON.stringify({run:Array(3).fill({heat:100,turn:5,cans:1,log:true}),state}));
  let run=boot();
  run('openRoom("campaign");assert.equal(area.id,"old-fork");assert.equal(level,3);assert.equal(home,50);assert.equal(s.p,50+'+turn+')');
  run=boot();
  run('openRoom("campaign");assert.equal(area.id,"old-fork");assert.equal(s.d,28)');
  await finish(run);
  run('$("next").onclick();assert.equal(level,4);returnTo(3);$("yes").onclick();assert.equal(area.id,"fork");assert.equal(s.p,51)');
 }
 saves.clear();
 console.log('Legacy checkpoints at turn 0 and mid-room OK');
}
async function testSectorSaves(){
 const key='thermal-trail-mayak-2';
 for(const [n,field] of [[4,'flow'],[8,'jam'],[12,'flip'],[16,'link']]){
  saves.clear();
  let run=boot();
  run('openRoom("campaign");$("transmission").close()');
  run('historyRun=Array('+n+').fill({heat:100,turn:5,cans:1,log:true});enter('+n+');$("transmission").close()');
  const checkpoint=JSON.parse(saves.get(key));
  await run(`(async()=>{
   const dest=area.${field},from=near(dest).find(i=>i!==s.d&&i!==area.to);
   s={...s,p:from};
   await act(options(s).find(a=>a.i===dest&&a.type==='walk'));
   assert.ok(featureEvent(s))
  })()`);
  const after=saves.get(key);
  run=boot();
  run('openRoom("campaign");assert.equal(feature(),"'+field+'")');
  assert.equal(saves.get(key),after);
  run('assert.ok(prev);undo();assert.equal(s.heat,100);assert.ok(!s.pulsed&&!s.flipped&&!s.linked)');
  delete checkpoint.sectorVersion;
  saves.set(key,JSON.stringify(checkpoint));
  run=boot();
  run('openRoom("campaign");assert.ok(area.classic&&!feature());assert.equal(level,'+n+')')
 }
 saves.clear();
 console.log('Sector saves, undo and legacy rules OK')
}
async function testEcho(){
 saves.clear();
 let run=boot();
 await run('openRoom("campaign");recommend();act(advice)');
 const checkpoint=saves.get('thermal-trail-mayak-2');
 await run('showHome();$("echoStart").onclick();assert.ok(s.recording);$("wait").onclick()');
 run('recommend();assert.ok(!advice);undo();assert.equal(s.turn,0);assert.ok($("echoMode").disabled)');
 for(let i=0;i<5;i++){
  run('assert.equal(mode,"echo");assert.equal(level,'+i+');assert.ok(s.recording)');
  await run('recommend();act(advice)');
  run=boot();
  run('$("echoStart").onclick();assert.ok(s.recording);assert.equal(s.turn,1)');
  await run('(async()=>{while(s.recording){recommend();if(!advice)break;await act(advice)}assert.ok(solve(playback(s.tape)))})()');
  run('const tape=s.tape.slice();$("echoMode").onclick();assert.ok(!s.recording);$("echoMode").onclick();assert.deepEqual(s.tape,tape);undo();assert.equal(s.tape.length,tape.length-1)');
  await run('recommend();act(advice)');
  await run('$("echoMode").onclick();recommend();act(advice)');
  run=boot();
  run('$("echoStart").onclick();assert.ok(!s.recording);assert.equal(s.turn,1);undo();assert.equal(s.turn,0);restart()');
  await finish(run);
  run('assert.ok(sideRecord(mode,level));assert.equal($("logLine").textContent,area.line);$("next").onclick()')
 }
 run('assert.ok($("echoArchive").open&&!$("lastEcho").hidden);$("echoArchive").close();$("editEcho").onclick();assert.ok(s.recording);restart();assert.equal(s.turn,0)');
 run('showHome();$("startCampaign").onclick();assert.equal(s.turn,1);assert.ok($("echoMode").hidden&&$("echoPanel").hidden)');
 assert.equal(saves.get('thermal-trail-mayak-2'),checkpoint);
 console.log('Echo UI, undo, edit, reload, archive and separate saves OK')
}
async function testTeam(){
 saves.clear();
 let run=boot();
 await run('openRoom("campaign");recommend();act(advice)');
 const checkpoint=saves.get('thermal-trail-mayak-2');
 run('showHome();$("teamStart").onclick();assert.equal(mode,"coop");assert.ok(!$("teamPanel").hidden)');
 run('teamKey({code:"KeyD",preventDefault(){}});assert.equal(s.turn,0);assert.equal(pendingTeam[0],1);cancelTeam();assert.equal(pendingTeam[0],null)');
 await run('chooseTeam(1,1);chooseTeam(0,1)');
 run('assert.equal(s.turn,1);assert.equal(s.p,18);assert.equal(s.q,42);assert.equal(s.heat2,80)');
 run=boot();
 run('$("teamStart").onclick();assert.equal(s.turn,1);assert.equal(s.heat2,80);undo();assert.deepEqual(s,initial());restart()');
 for(let i=0;i<10;i++){
  run('assert.equal(level,'+i+');assert.equal(mode,"coop")');
  if(i===1){
   run('chooseTeam(1,-8);chooseTeam(0,8);assert.equal(s.turn,0);assert.equal(pendingTeam[0],null)');
   await run('chooseTeam(0,GIVE);chooseTeam(1,1)');
   run('assert.equal(s.heat,70);assert.equal(s.heat2,70);undo();assert.deepEqual(s,initial());restart()')
  }
  await run('(async()=>{while(!s.end){recommend();assert.ok(teamAdvice,area.name);const cmd=teamAdvice.slice(),positions=teamPos(s);for(const j of [0,1])if(positions[j]!==exit)await chooseTeam(j,cmd[j]);assert.ok(s.turn<=21)}assert.ok(success());assert.ok(sideRecord(mode,level));assert.equal($("logLine").textContent,area.line)})()');
  run('$("next").onclick()')
 }
 run('assert.equal(playing,false);$("teamStart").onclick();routeMenu();assert.ok($("teamDiary").open);assert.ok($("teamEntries").innerHTML.includes(partners[9].line));$("teamDiary").close();showHome();$("startCampaign").onclick();assert.equal(s.turn,1);assert.ok($("teamPanel").hidden)');
 assert.equal(saves.get('thermal-trail-mayak-2'),checkpoint);
 console.log('Coop input, save, undo, ten wins and journal OK')
}
async function test(){
 await testTeam();
 await testEcho();
 await testSectorSaves();
 await testOldSave();
 assert.equal(ids.has('adminBtn'),admin);
 if(admin)await testAdmin();
 // Muting music stays independent of the selected theme and the effects switch.
 const quietPrefs=JSON.stringify({music:true,sound:true,theme:1});
 saves.set('mayak-sound',quietPrefs);
 const quiet=boot(true);
 quiet('assert.equal($("music").title,"Включить музыку");assert.equal($("sound").title,"Включить звуки");$("music").onclick();$("sound").onclick()');
 assert.equal(saves.get('mayak-sound'),quietPrefs);
 saves.delete('mayak-sound');
 console.log('Quiet preview ignores enabled audio preferences and leaves them intact');
 const muted=boot();
 muted('$("music").onclick();$("theme").onchange({target:{value:"1"}});openRoom("training");showHome()');
 assert.deepEqual(JSON.parse(saves.get('mayak-sound')),{music:false,sound:true,theme:1});
 const restored=boot();
 restored('assert.equal($("music").title,"Включить музыку");assert.equal($("theme").value,"1");$("sound").onclick();$("music").onclick()');
 assert.deepEqual(JSON.parse(saves.get('mayak-sound')),{music:true,sound:false,theme:1});
 console.log('Music mute, theme and effects settings OK');
 for(const variant of ['false','false,true','true']){
  saves.clear();let run=boot();
  run('openRoom("campaign")');
  for(let i=0;i<20;i++){
   run(`
    assert.equal(!!$('transmission').open,level%4===0);
    if(level%4===0){
     assert.equal($('signalTitle').textContent,transmissions[level/4][1]);
     $('transmission').close();
    }
    for(const i of pods[level]||[])assert.equal(map[i],'#');
   `);
   run('assert.equal(level,'+i+');assert.equal(s.heat,historyRun.at(-1)?.heat??100);assert.equal(s.turn,0);');
   await run('recommend('+variant+');act(advice);');
   const state=saves.get('thermal-trail-mayak-2');run=boot();run('openRoom("campaign")');
   assert.equal(state,saves.get('thermal-trail-mayak-2'));
   run('assert.ok(!$("transmission").open);$("subtitle").onclick();assert.ok($("transmission").open);$("transmission").close()');
   run('undo();assert.deepEqual(s,initial(startHeat));restart();');
   await finish(run,variant);
   run=boot();run('openRoom("campaign");assert.equal(s.end,"win");$("next").onclick()')
  }
  run('assert.ok($("transmission").open);assert.equal($("signalTitle").textContent,transmissions[countLogs()===20?6:5][1]);$("transmission").close();$("route").close()');
  run('assert.equal(s.end,"win");console.log($("outcome").textContent,totalTurns(),countLogs());assert.equal(countLogs()===20,'+(variant==='true')+');returnTo(4);$("yes").onclick();assert.equal(level,4);assert.equal(s.heat,historyRun[3].heat);assert.equal(s.turn,0);');
 }
 let run=boot();
 await run('openRoom("campaign"); recommend();act(advice)');
 const checkpoint=saves.get('thermal-trail-mayak-2');
 run('showHome();$("training").onclick()');
 for(let n=0;n<4;n++){
  run('assert.equal(level,'+n+');assert.equal(mode,"training");assert.equal($("area").textContent,area.name)');
  await finish(run);run('$("next").onclick()')
 }
 run('assert.equal(playing,false)');
 for(let n=0;n<5;n++){
  run('openRoom("special",'+n+'); assert.equal(s.turn,0)');
  await run('recommend();act(advice)');
  run=boot();run('openRoom("special",'+n+');assert.equal(s.turn,1);undo();assert.equal(s.turn,0);restart()');
  await finish(run);
  run('assert.ok(sideRecord(mode,level));assert.equal($("area").textContent,area.name);console.log(area.name,s.turn,s.heat);$("next").onclick()')
 }
 run('assert.equal(playing,false);openRoom("campaign");assert.equal(level,4);assert.equal(s.turn,1)');
 assert.equal(saves.get('thermal-trail-mayak-2'),checkpoint);
 run('openRoom("special",0);assert.equal(s.turn,0);assert.ok(sideRecord(mode,level));assert.equal(targets(s).length,0)');
 run('openRoom("special",2);assert.ok(!unlocked({...s,log:true}));assert.ok(!unlocked({...s,access:true}));assert.ok(unlocked({...s,log:true,access:true}))');
 run('openRoom("special",4);const once=step(s,{type:"wait",i:s.p});const twice=step(once,{type:"wait",i:s.p});assert.equal(once.d,29);assert.equal(twice.mid,37);assert.equal(twice.d,36)');
 run('openRoom("special",1);assert.equal(step({...s,turn:11},{type:"wait",i:s.p}).end,"timeout")');
 for(let i=0;i<10;i++)await run('act({type:"wait",i:s.p})');
 run('assert.equal(s.end,"cold")');
}
test().catch(e=>{console.error(e);process.exitCode=1});
