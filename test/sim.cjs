const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('thermal-trail.html','utf8'),script=html.split('<script>')[1].split('</script>')[0];
let raw=null;
function boot(){
 const elements={},document={body:{dataset:{},classList:{add(){},remove(){}}},querySelectorAll(){return []},getElementById(id){assert.ok(html.includes('id="'+id+'"')||['walker','hunter','orb'].includes(id),id);return elements[id]??={style:{},setAttribute(){},children:Array(2).fill({setAttribute(){},classList:{toggle(){}}}),classList:{toggle(){},remove(){},add(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}}},addEventListener(){}};
 const ctx=vm.createContext({document,assert,console,localStorage:{getItem(k){return k==='mayak-sound'?null:raw},setItem(k,v){raw=v}}});
 vm.runInContext(script+'\nanimateTurn=async()=>{}',ctx);
 return s=>vm.runInContext(s,ctx);
}
(async()=>{
for(const mode of ['false','false,true','true']){
 raw=null;let run=boot();
 for(let i=0;i<20;i++){
 run('assert.equal(level,'+i+');assert.equal(s.heat,historyRun.at(-1)?.heat??100);assert.equal(s.turn,0);');
 await run('recommend('+mode+');act(advice);');
 const state=raw;run=boot();assert.equal(state,raw);
 run('undo();assert.deepEqual(s,initial(startHeat));restart();');
 await run('(async()=>{while(!s.end){recommend('+mode+');assert.ok(advice,area.name+" "+s.heat+" "+msg);await act(advice)}assert.equal(s.end,"win");assert.ok(s.heat>=needs[level+1]);})();');
 run=boot();run('assert.equal(s.end,"win");$("next").onclick()')
 }
 run('assert.equal(s.end,"win");console.log($("outcome").textContent,totalTurns(),countLogs());assert.equal(countLogs()===20,'+(mode==='true')+');returnTo(4);$("yes").onclick();assert.equal(level,4);assert.equal(s.heat,historyRun[3].heat);assert.equal(s.turn,0);');
}
})()
