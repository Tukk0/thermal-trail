let patrol,beams,level,area,map,exit,home,adj,cans,portal,archive,key,moves;
const X=i=>i%8,Y=i=>Math.floor(i/8),dist=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b));
const cells=Array.from({length:64},(_,i)=>i),near=i=>adj[i];
function configure(n,pack=levels){
 level=n;area=pack[n];map=area.grid.join('');exit=map.indexOf('E');home=map.indexOf('P');
 key=map.indexOf('K');archive=map.indexOf('A');
 cans=cells.filter(i=>map[i]==='C');portal=cells.filter(i=>map[i]==='O');
 adj=cells.map(i=>[i-8,i+1,i+8,i-1].filter(j=>j>=0&&j<64&&dist(i,j)===1&&map[j]!=='#'));
 beams=cells.filter(i=>/[xX]/.test(map[i]));
 // A breadth-first return to patrol depends only on the current cell.
 patrol=cells.map(i=>{
   const route=area.route,idx=route.indexOf(i);
   if(idx>=0)return route[(idx+1)%route.length];
   if(!route.length||map[i]==='#')return i;
   const q=[[i,null]],seen=new Set([i]);
   for(const [v,first] of q){
     if(route.includes(v))return first;
     for(const w of near(v))if(!seen.has(w)){seen.add(w);q.push([w,first??w])}
   }
   return i
 });
 // Lower bounds on remaining steps, ignoring drones and locks.
 moves=cells.map(i=>{
   const d=cells.map(()=>Infinity),q=[i];d[i]=0;
   for(const v of q)for(const j of near(v)){const w=land(j);if(!isFinite(d[w])){d[w]=d[v]+1;q.push(w)}}
   return d
 });
}
const land=i=>i===area.flow?area.to:map[i]==='O'?portal.find(j=>j!==i):i;
configure(0);
const initial=(heat=100)=>area.coop?teamStart():area.echo?recording():suit(heat);
const suit=heat=>({p:home,d:map.indexOf('D'),heat,turn:0,trail:[],bait:null,used:false,end:'',reason:'',last:null,taken:0,log:false,access:key<0,gain:0});
const full=(s,i)=>map[i]==='C'&&!(s.taken&(1<<cans.indexOf(i)));
const targets=s=>s.d<0||area.noLure?[]:near(s.d).filter(i=>i!==s.p&&i!==exit&&map[i]!=='~');
const unlocked=s=>s.access&&(!area.requireLog||s.log);
function options(s){
 if(s.end)return [];
 if(s.recording)return s.turn<area.capacity?recordOptions(s.p):[];
 const a=near(s.p).filter(i=>(!area.echo||echoWalk(s,i))&&i!==s.d&&land(i)!==s.d&&(i!==exit||unlocked(s))).map(i=>({i,type:'walk'}));
 if(!s.used&&s.heat>30)targets(s).forEach(i=>a.push({i,type:'lure'}));
 a.push({i:s.p,type:'wait'});return a;
}
function drone(s) {
 if(s.d<0)return [-1,"none"];
 if(s.jammed)return [s.d,'jammed'];
 const ns=near(s.d);
 if(area.echo&&map[tapeAt(s)]==='!'&&dist(s.d,tapeAt(s))<=1)return [tapeAt(s),'echo'];
 if(s.bait&&dist(s.d,s.bait.i)<=1)return [s.bait.i,'bait'];
 if(ns.includes(s.p))return [s.p,'capture'];
 for(const u of s.trail)if(ns.includes(u.i))return [u.i,'track',u.i];
 if(area.kind==='tracker')for(const u of s.trail){
  if(u.i===s.d)continue;
  const first=ns.find(i=>near(i).includes(u.i));
  if(first!=null)return [first,'scent',u.i];
 }
 return [patrol[s.d],'patrol'];
}
const laser=(i,n,u)=>map[i]===((n+Number(!!u?.flipped))%2?'X':'x');
function step(s,a){
 if(s.recording)return recording([...s.tape,a.i]);
 const lure=a.type==='lure', walk=a.type==='walk',ice=walk&&map[a.i]==='~',lift=walk&&map[a.i]==='O',flow=walk&&a.i===area.flow;
 const p=walk?land(a.i):s.p,grab=walk&&full(s,p);
 const donate=walk&&p===area.link&&!s.linked;
 const heat=s.heat-(lure?30:ice?20:10)-(donate?10:0),gain=grab?Math.min(60,100-heat):0;
 const t={...s,p,turn:s.turn+1,heat:Math.max(0,heat+gain),gain,used:s.used||lure,last:a,
  taken:grab?s.taken|(1<<cans.indexOf(p)):s.taken,access:s.access||p===key,log:s.log||p===archive};
 // Devices activate before the drone responds. One jam covers this and the next response.
 if(area.jam!=null){
  const pulse=walk&&p===area.jam&&!s.pulsed;
  t.pulsed=s.pulsed||pulse;
  t.jammed=pulse?2:Math.max(0,(s.jammed||0)-1)
 }
 if(walk&&p===area.flip)t.flipped=!s.flipped;
 if(area.link!=null)t.donated=donate;
 if(donate)t.linked=true;
 // Keep even the faintest print available to this turn's drone.
 t.trail=s.trail.filter(u=>u.i!==t.p&&(!walk||u.i!==s.p));
 if(ice||lift||flow)t.trail=[];
 else if(walk&&map[s.p]!=='~')t.trail.unshift({i:s.p,life:4,dir:t.p-s.p});
 if(lure)t.bait={i:a.i,life:3};
 else if(s.bait)t.bait=s.bait.life>1?{...s.bait,life:s.bait.life-1}:null;
 [t.d,t.reason,t.tracked]=drone(t);
 if(area.rush){
  t.mid=t.d;
  if(t.turn%2===0&&t.d!==t.p)[t.d,t.reason,t.tracked]=drone(t);
 }
 // A new print starts with three visible turns after this response.
 t.trail=t.trail.filter(u=>u.life>1).map(u=>({...u,life:u.life-1}));
 t.end=t.heat<=0?'cold':laser(t.p,t.turn,t)?'laser':t.d===t.p?'caught':t.p===exit&&unlocked(t)?'win':t.turn>=area.limit?'timeout':'';
 return t;
}
function lower(s,logs){
 const d=moves[s.p];
 if((logs||area.requireLog)&&!s.log){
  if(!s.access)return Math.min(d[key]+moves[key][archive]+moves[archive][exit],d[archive]+moves[archive][key]+moves[key][exit]);
  return d[archive]+moves[archive][exit];
 }
 return s.access?d[exit]:d[key]+moves[key][exit]
}
// Find a route accounting for single-use supplies, capping, portals and optional log.
function solve(s,logs=false,save=false,minimum=10,link=false){
 if(s.recording)return null;
 const buckets=[],seen=new Map();
 let high=0;
 function add(u,path){
  if(u.end&&u.end!=='win'||u.end&&((logs&&!u.log)||(link&&!u.linked)))return;
  const left=lower(u,logs),reserve=u.heat+(u.end?0:60*cans.filter(i=>full(u,i)).length);
  if(reserve<left*10+minimum||u.turn+left>area.limit)return;
  const f=path.length+left+(save?Math.max(0,100-reserve+left*10)/10:0);
  (buckets[f]??=[]).push([u,path]);high=Math.max(high,f);
 }
 add(s,[]);
 for(let f=0;f<=high;f++)for(const [u,path] of buckets[f]||[]){
  if(u.end==='win')return path;
  const k=[u.turn%2,area.echo?Math.min(u.turn,u.tape.length-1):0,!!u.flipped,!!u.linked,!!u.pulsed,u.jammed||0,u.p,u.d,u.bait?.i,u.bait?.life,+u.used,u.taken,+u.access,+((logs||area.requireLog)&&u.log),...u.trail.map(v=>v.i*4+v.life)].join(',');
  if(seen.get(k)>=u.heat)continue;seen.set(k,u.heat);
  for(const a of options(u))add(step(u,a),[...path,a]);
 }
 return null
}
