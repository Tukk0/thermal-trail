let pendingTeam=[null,null],teamAdvice=null;
const suitColors=['#69e7ff','#ffbb67'];
const teamKeys=[{KeyW:-8,KeyA:-1,KeyS:8,KeyD:1,KeyQ:0,KeyE:GIVE},
 {ArrowUp:-8,ArrowLeft:-1,ArrowDown:8,ArrowRight:1,Enter:0,NumpadEnter:0,ShiftRight:GIVE}];
const commandName=a=>a===GIVE?'передать 20%':a===0?'ждать':directions[a];
const problemText={double:'Выберите одного отправителя. Второй игрок может сделать шаг или подождать.',
 collision:'Не занимайте одну клетку и не проходите сквозь друг друга. Один может подождать.',
 key:'Перед входом в шлюз одному из вас нужно забрать синюю карту.',
 1:'В момент входа в ворота А напарник должен оказаться на круглой плите А.',
 2:'В момент входа в ворота Б напарник должен оказаться на круглой плите Б.'};
$('teamStart').onclick=()=>{
 const next=partners.findIndex((a,i)=>!sideRecord('coop',i));
 openRoom('coop',next<0?0:next)
};
function teamJournal(){
 $('teamEntries').innerHTML=partners.map((a,i)=>{
  const best=sideRecord('coop',i);
  return '<button data-pair="'+i+'"><b>'+pad(i+1)+' · '+a.name+'</b><small>'+(best?best.turn+' '+turns(best.turn)+' · '+best.heat+'% на двоих':'Открыть уровень')+'</small></button>'+(best?'<p>'+a.line+'</p>':'')
 }).join('');
 $('teamDiary').showModal();$('teamDiary').scrollTop=0
}
$('teamEntries').onclick=e=>{
 const b=e.target.closest('button[data-pair]');
 if(b){$('teamDiary').close();openRoom('coop',Number(b.dataset.pair))}
};
function teamResult(){
 const won=success(),last=level===partners.length-1,who='Игрок '+(s.victim+1);
 $('outcome').textContent=won?(last?'Общая память':'Оба в шлюзе!'):s.end==='cold'?who+' без тепла':s.end==='laser'?who+' попал под луч':who+' пойман';
 $('score').textContent='Ходов '+s.turn+'   /   ① '+s.heat+'%    ② '+s.heat2+'%';
 $('reason').textContent=won?(practice?'Тестовый запуск. Журнал не изменился.':'В журнале '+partners.filter((a,i)=>sideRecord('coop',i)).length+' из '+partners.length+' записей.'):s.end==='cold'?'Для выхода нужен запас хотя бы 10% после шага. Поделитесь теплом или измените маршрут.':s.end==='laser'?'Шагайте на бирюзовый пунктир и сразу уходите с луча.':'Удерживайте часового на ромбе, пока напарник не минует пост.';
 $('logLine').hidden=!won;$('logLine').textContent=won?area.line:'';
 $('next').hidden=!won;$('next').textContent=last?(practice?'Выбрать уровень':'В главное меню'):'Дальше · '+partners[level+1].name+' →';
 $('rewind').hidden=!prev||!canUndo;$('retry').textContent='Повторить вдвоём'
}
function cancelTeam(){
 if(busy||!area.coop||s.end)return;
 clearUI();draw()
}
$('cancelPair').onclick=cancelTeam;
function teamKey(e){
 for(const j of [0,1]){
  const a=teamKeys[j][e.code];
  if(a==null)continue;
  e.preventDefault();chooseTeam(j,a);return true
 }
 return false
}
function chooseTeam(j,a){
 if(!playing||!area.coop||busy||s.end||teamPos(s)[j]===exit)return;
 if(!teamMoves(s,j).includes(a)){
  msg=a===GIVE?['Передача недоступна','Встаньте рядом. Нужно от 40% у отправителя и до 80% у получателя.']:['Игрок '+(j+1)+' · путь закрыт','Выберите свободную клетку или подождите.'];
  return draw()
 }
 pendingTeam[j]=a;msg=null;
 if(teamAdvice&&teamAdvice[j]!==a)teamAdvice=null;
 const cmd=pendingTeam.map((x,k)=>teamPos(s)[k]===exit?0:x);
 if(cmd.includes(null))return draw();
 const state=teamStep(s,cmd);
 if(state.problem){
  clearUI();msg=['Ход не потрачен',problemText[state.problem]];return draw()
 }
 teamControls();
 return act({state})
}
$('teamPads').onclick=e=>{
 const b=e.target.closest('button[data-cmd]');
 if(b)return chooseTeam(Number(b.dataset.suit),Number(b.dataset.cmd))
};
function teamClick(i){
 const candidates=[0,1].filter(j=>{
  const p=teamPos(s)[j];
  return p!==exit&&(i===p||near(p).includes(i)&&i!==s.d)
 });
 if(candidates.length){
  const j=candidates.find(j=>pendingTeam[j]==null&&teamPos(s)[j]===i)??candidates.find(j=>pendingTeam[j]==null)??candidates[0];
  return chooseTeam(j,i-teamPos(s)[j])
 }
 msg=['Выберите соседнюю клетку','Если оба рядом, используйте цветные панели. Нажатие на костюм означает ожидание.'];draw()
}
function teamHint(){
 const path=teamPlan(s);
 if(!path)msg=['Дальше пути нет',prev&&canUndo?'Отмените общий ход или повторите уровень.':'Повторите уровень и проверьте, где можно сберечь тепло.'];
 else{
  teamAdvice=path[0];
  msg=['Следующий общий ход',teamAdvice.map((a,j)=>'Игрок '+(j+1)+' — '+(teamPos(s)[j]===exit?'в шлюзе':commandName(a))).join('. ')+'.']
 }
 draw()
}
function teamTip(){
 if(s.end)return success()?['Вы справились вместе',practice?'Тест завершён.':'Загляните в журнал, чтобы перечитать найденные записи.']:['Попробуйте ещё раз',area.help];
 if(msg)return msg;
 const chosen=pendingTeam.findIndex(c=>c!=null);
 if(chosen>=0)return ['Ждём игрока '+(2-chosen),'Игрок '+(chosen+1)+' — '+commandName(pendingTeam[chosen])+'. До хода напарника команду можно изменить.'];
 if(teamPos(s).includes(exit))return ['Один уже в шлюзе','Игрок '+(s.p===exit?2:1)+' может идти самостоятельно. У напарника тепло больше не убывает.'];
 if(s.last?.includes(GIVE))return ['Передано 20% тепла','Игрок '+(2-s.last.indexOf(GIVE))+' получил тепло. За общий ход каждый костюм потратил 10%.'];
 if(s.reason==='beacon')return ['Часовой у ромба','Удерживайте пульт, пока напарник не отойдёт от дрона.'];
 if(teamPos(s).some(p=>laser(p,s.turn+1,s)))return ['Уходите с луча','Лазер включится на следующем ходу.'];
 if(s.turn&&level===0)return ['Каждый ход стоит 10%','Дойдите до шлюза с остатком хотя бы 10% у каждого. Пауза тоже расходует тепло.'];
 if(level===1&&s.turn)return ['Держитесь рядом','Если тепло уже передано, идите к шлюзу разными путями.'];
 return [s.turn?'Действуйте вместе':'Выберите по команде',area.help]
}
function teamControls(){
 $('teamPanel').hidden=$('mateKey').hidden=!area.coop;
 $('youKey').textContent=area.coop?'Игрок 1':'Вы';
 if(!area.coop)return;
 $('hint').textContent='Подсказка для двоих';
 $('cancelPair').disabled=pendingTeam.every(x=>x==null)||busy;
 $('teamPads').innerHTML=teamPos(s).map((p,j)=>{
  const heat=teamHeat(s)[j],picked=pendingTeam[j],allowed=teamMoves(s,j);
  const label=p===exit?'В шлюзе':picked==null?(j?'Стрелки':'W A S D'):'✓ '+commandName(picked);
  function button(a,text){
   const cls=[picked===a?'chosen':'',teamAdvice?.[j]===a?'suggested':''].join(' ');
   const disabled=s.end||p===exit||!allowed.includes(a);
   return '<button class="'+cls+'" data-suit="'+j+'" data-cmd="'+a+'" aria-label="Игрок '+(j+1)+' · '+commandName(a)+'" aria-pressed="'+(picked===a)+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
  }
  return '<div class="pilot" style="--suit:'+suitColors[j]+'"><div class="row"><b>Игрок '+(j+1)+'</b><strong class="'+(heat<=20&&p!==exit?'danger':'')+'">'+heat+'%</strong></div>'+
   '<div class="fuel"><i style="width:'+heat+'%"></i></div><div class="chosenMove">'+label+'</div>'+
   '<div class="directionPad">'+[-1,-8,8,1].map(a=>button(a,echoMark(a))).join('')+'</div>'+
   '<div class="pairActions">'+button(0,'Ждать <kbd>'+(j?'Enter':'Q')+'</kbd>')+button(GIVE,'Отдать 20% <kbd>'+(j?'⇧ прав.':'E')+'</kbd>')+'</div></div>'
 }).join('')
}
function teamTile(i){
 const c=map[i];
 if(c==='a'||c==='b')return tint('#b794ff',.23)+'<circle cx="40" cy="40" r="28" fill="#573987" stroke="#d8baff" stroke-width="4"/>'+echoLetter(c);
 if(c==='1'||c==='2'){
  const pad=map.indexOf(c==='1'?'a':'b');
  const held=teamPos(s).some((p,j)=>teamTarget(p,pendingTeam[j]??0)===pad);
  const color=held?'#77ffc7':'#d6a8ff';
  return tint(color,.18)+'<path d="M10 15V65M70 15V65'+(held?'':'M10 22H70M10 58H70')+'" stroke="'+color+'" stroke-width="6"/><rect x="21" y="20" width="38" height="40" rx="6" fill="#1e1932" stroke="'+color+'" stroke-width="2"/>'+echoLetter(c)
 }
 if(c==='!')return '<path d="M40 7L73 40 40 73 7 40Z" fill="#551536" stroke="#ff98cc" stroke-width="4"/>'+ring(12,'#ffc4e5');
 if(c==='t')return tint('#ff91bb',.24)+'<g fill="none" stroke="#ffc2df" stroke-width="5" stroke-linecap="round"><path d="M21 19Q2 40 21 61M29 27Q17 40 29 53M51 27Q63 40 51 53M59 19Q78 40 59 61"/><circle cx="40" cy="40" r="5"/></g>';
 return ''
}
function paintTeam(){
 let html='',intent='';
 for(const i of cells)if('ab12!t'.includes(map[i]))html+=at(i,teamTile(i));
 for(const i of beams)html+=at(i,laserSprite(laser(i,s.turn+1,s)));
 for(const i of cans)if(full(s,i))html+=at(i,use('can'));
 if(!s.access)html+=at(key,use('card'))+at(exit,tint('#132543',.8)+use('lock'));
 for(const v of s.trail)html+=at(v.i,'<g opacity="'+(.25+v.life*.23)+'">'+tint(suitColors[v.owner],.18)+turn(v.dir,use('prints'))+'</g>');
 const pos=teamPos(s);
 for(const j of [0,1]){
  const p=pos[j],color=suitColors[j];
  if(p===exit){
   html+=at(exit,'<g transform="translate('+(j?49:1)+' 0)">'+teamBadge(j)+'</g>');continue
  }
  if(!s.end)for(const d of teamMoves(s,j)){
   if(d===0||d===GIVE)continue;
   const i=p+d,selected=pendingTeam[j]===d,guided=teamAdvice?.[j]===d;
   const fill=laser(i,s.turn+1,s)?'#ff5f77':color;
   let cue=tint(fill,selected?.39:.085);
   if('.PQD'.includes(map[i])&&!pos.includes(i)){
    const overlap=dist(i,pos[1-j])===1&&pos[1-j]!==exit;
    const glyph=turn(d,iconArrow(fill,48));
    cue+=overlap?'<g transform="translate('+(j?32:0)+' 16) scale(.6)">'+glyph+'</g>':glyph
   }
   html+=at(i,cue);
   if(selected||guided)intent+=at(i,ring(34,guided?'white':color))
  }
  html+=at(p,'<g id="pilot'+j+'">'+tint(color,.26)+'<g class="suit'+j+'">'+use('player')+'</g>'+teamBadge(j)+'</g>')
 }
 if(s.d>=0){
  html+=at(s.d,'<g id="hunter">'+tint('#ff5274',.21)+use('sensor')+use('bot')+'</g>');
  if(!s.end){
   const cmd=teamAdvice||pendingTeam.map(x=>x??0),forecast=teamStep(s,cmd);
   if(!forecast.problem)intent+=arrow(s.d,forecast.d)
  }
 }
 $('play').innerHTML=html;$('intent').innerHTML=intent;
 const [title,info]=teamTip();
 $('title').textContent=title;$('info').textContent=info
}
function teamBadge(j){
 return '<circle cx="15" cy="15" r="14" stroke="#101c29" stroke-width="2" fill="'+suitColors[j]+'"/><text x="15" y="22" text-anchor="middle" fill="#041322" font-size="20" font-weight="900">'+(j+1)+'</text>'
}
async function animateTeam(before,next){
 const short=reduce(),from=teamPos(before),to=teamPos(next);
 $('turn').textContent='Общий ход';
 for(const j of [0,1]){
  if(from[j]===exit)continue;
  const [x,y]=vector(from[j],to[j]);
  const frames=x||y?[{transform:pos(0,0)},{transform:pos(x/2,y/2-5)},{transform:pos(x,y)}]:[{opacity:1},{opacity:.57},{opacity:1}];
  motion($('pilot'+j),frames,195)
 }
 const giver=next.last.indexOf(GIVE);
 if(giver>=0){
  const [x,y]=vector(from[giver],to[1-giver]);
  $('spark').innerHTML=at(from[giver],'<circle id="orb" cx="40" cy="40" r="10" filter="url(#glow)" fill="#ffb346"/>');
  motion($('orb'),[{transform:pos(0,0)},{transform:pos(x,y)}],210);audio.play('link')
 }else audio.play(next.last.some(Boolean)?'step':'wait');
 await pause(short?20:215);
 if(next.gain||next.gain2||giver>=0){
  const p=giver>=0?to[1-giver]:next.gain?next.p:next.q;
  burst(p,'#8effc9');audio.play('gain',X(p))
 }else if(!before.access&&next.access)audio.play('key');
 else if(to.some(p=>'abt'.includes(map[p])))audio.play('echoPad');
 if(before.d>=0){
  await pause(short?10:80);
  $('turn').textContent='Ход дрона';
  const [x,y]=vector(before.d,next.d);
  if(x||y){motion($('hunter'),[{transform:pos(0,0)},{transform:pos(x,y)}],185);audio.play('drone',X(next.d))}
  await pause(short?10:190)
 }
 if(next.end){audio.play(next.end);burst(next.end==='win'?exit:to[next.victim],next.end==='win'?'#ffde87':'#ff747e');await pause(short?0:130)}
 else if(teamHeat(next).some((h,j)=>h<=20&&teamHeat(before)[j]>20))audio.play('warn')
}
