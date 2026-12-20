let busy=false;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(el,frames,duration,easing='cubic-bezier(.27,.08,.19,1)'){
 if(!el||reduce())return;
 return el.animate(frames,{duration,easing,fill:'forwards'})
}
function burst(i,c){
 const group=$('spark');
 group.innerHTML=at(i,Array.from({length:11},(_,n)=>'<circle cx="40" cy="40" r="'+(n%3+1.6)+'" fill="'+c+'"/>').join('')+ring(26,c));
 [...group.querySelectorAll('circle')].forEach((el,k)=>{
  const a=k*2.4,r=22+k*3;
  motion(el,k===11?[{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'scale(1.7)'}]:[{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:'translate('+Math.sin(a)*r+'px,'+Math.cos(a)*r+'px)'}],380)
 })
}
function vector(i,j){return [(X(j)-X(i))*80,(Y(j)-Y(i))*80]}
const pos=(x,y)=>'translate('+x+'px,'+y+'px)';
async function animateTurn(before,next,a){
 if(area.coop)return animateTeam(before,next);
 const walk=a.type==='walk',flow=walk&&a.i===area.flow,lift=walk&&map[a.i]==='O';
 const player=$('walker'),bot=$('hunter');
 const [dx,dy]=vector(before.p,a.i);
 const short=reduce();
 if(before.recording){
  audio.play('ab!'.includes(map[next.p])?'echoPad':'echoStep',X(next.p));
  motion(player,[{transform:pos(0,0),opacity:.65},{transform:pos(dx,dy),opacity:1}],145);
  await pause(short?0:150);return
 }
 if(area.echo){
  const [x,y]=vector(tapeAt(before),tapeAt(next));
  motion($('echoGhost'),[{transform:pos(0,0)},{transform:pos(x,y)}],205);
  if((x||y)&&'ab!'.includes(map[tapeAt(next)]))audio.play('echoPad',X(tapeAt(next)))
 }
 $('turn').textContent=walk?'Ваш шаг':a.type==='wait'?'Ожидание':'Бросок';
 if(walk){
  const loot=$('loot'+next.p);
  if(loot)motion(loot,[{opacity:1},{opacity:0}],145);
  audio.play('step',X(next.p));
  if(flow){
   const [x,y]=vector(before.p,next.p);
   motion(player,[{transform:pos(0,0)},{transform:pos(dx,dy),offset:.5},{transform:pos(x,y)}],330,'ease-in-out');
   audio.play('flow');await pause(short?0:130)
  }else if(lift){
   motion(player,[{transform:pos(0,0)},{transform:pos(dx,dy)+' scale(.25)',opacity:0}],160);
   audio.play('lift');await pause(short?35:165);
   const [x,y]=vector(before.p,next.p);
   motion(player,[{transform:pos(x,y)+' scale(.25)',opacity:0},{transform:pos(x,y),opacity:1}],125);
  }else{
   motion(player,[{transform:pos(0,0)},{transform:pos(dx*.45,dy*.45-6)+' rotate('+Math.sign(dx)*5+'deg)',offset:.47},{transform:pos(dx,dy)}],205,'cubic-bezier(.33,0,.24,1)');
  }
 }else if(a.type==='lure'){
  audio.play('lure');$('spark').innerHTML=at(before.p,'<circle id="orb" cx="40" cy="40" r="9" filter="url(#glow)" fill="#ffd57e"/>');
  motion($('orb'),[{transform:pos(0,0)},{transform:pos(dx/2,dy/2-46)},{transform:pos(dx,dy)}],195,'linear')
 }else audio.play('wait');
 await pause(short?60:lift?130:210);
 if(a.type==='lure')burst(a.i,'#ffb969');
 if(walk){
  const pickup=next.gain?'gain':next.log&&!before.log?'log':next.access&&!before.access?'key':map[next.p]==='~'?'ice':'';
  if(pickup){audio.play(pickup,X(next.p));burst(next.p,({gain:'#79ffd0',log:'#ffc3fa',key:'#aceaff',ice:'#cfffff'})[pickup]);}
  const event=featureEvent(next);
  if(event&&event!=='flow'){
   burst(next.p,({jam:'#95caff',flip:'#daafff',link:'#ff9481'})[event]);audio.play(event)
  }
  if(!lift&&!flow&&map[next.p]!=='~'&&map[before.p]!=='~'){
   $('foot').innerHTML=at(before.p,turn(next.p-before.p,use('prints')));
   motion($('foot'),[{opacity:0},{opacity:.94}],115);
  }
 }
 $('heat').textContent=next.heat+'%';meter(next.heat);
 await pause(short?70:84);
 if(before.d>=0){
  if(next.reason==='scent'&&before.reason!=='scent'&&before.reason!=='track')audio.play('trailLock',X(before.d));
  const route=area.rush&&next.turn%2===0&&next.mid!==next.p?[next.mid,next.d]:[next.d];
  let from=before.d;
  for(const [index,to] of route.entries()){
   $('turn').textContent=route.length===1?'Ход дрона':'Дрон · '+(index+1)+'/2';
   const [x,y]=vector(before.d,from),[bx,by]=vector(before.d,to);
   if(to!==from){
    audio.play('drone',X(to));
    motion(bot,[{transform:pos(x,y)},{transform:pos(x+(bx-x)*.72,y+(by-y)*.72-4)+' rotate('+Math.sign(bx-x)*-9+'deg)'},{transform:pos(bx,by)}],205,'cubic-bezier(.4,.02,.15,.98)');
   }else motion(bot,[{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],160);
   await pause(short?70:210);
   from=to;
  }
 }
 if(next.end){
  audio.play(next.end==='win'?(final()?'finish':next.heat<reserve()?'warn':'win'):next.end);
  burst(next.p,next.end==='win'?'#ffde87':'#ff747e');
  await pause(short?10:160);
 }else if(next.heat<=20&&before.heat>20)audio.play('warn');
 else if(next.heat===30&&before.heat>30)audio.play('breath');
}
function meter(h){
 if(!$('bar').children.length)$('bar').innerHTML='<i></i>'.repeat(10);
 [...$('bar').children].forEach((b,i)=>{b.classList.toggle('on',i*10<h);b.classList.toggle('target',(i+1)*10===reserve())})
}
function laserSprite(hot){
 const color=hot?'#ff556f':'#65eed7';
 return tint(color,hot?.19:.06)+'<path d="M5 18V62M75 18V62" stroke="#041729" stroke-width="10"/><path d="M7 22V58M73 22V58" stroke="'+color+'" stroke-width="4"/><path d="M8 29H72M8 51H72" stroke="'+color+'" '+(hot?'filter="url(#glow)" stroke-width="4"':'stroke-dasharray="6 6" stroke-width="2"')+'/>'+(hot?'<path d="M8 29H72M8 51H72" stroke="#ffe0ce" stroke-width="1.5"/>':'')
}
