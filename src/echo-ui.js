$('echoStart').onclick=()=>{
 const next=echoes.findIndex((a,i)=>!sideRecord('echo',i));
 openRoom('echo',next<0?echoes.length-1:next);
 if(next<0&&!busy)openEchoArchive()
};
function openEchoArchive(){
 const count=echoes.filter((a,i)=>sideRecord('echo',i)).length;
 $('archiveStatus').textContent='Восстановлено '+count+' из '+echoes.length+'. Выберите запуск, чтобы пройти его снова или продолжить запись.';
 $('echoChapters').innerHTML=echoes.map((a,i)=>{
  const done=sideRecord('echo',i);
  return '<button data-run="'+i+'"><b>'+pad(a.run)+' · '+a.name+'</b><span>'+(done?a.line:'Сигнал потерян. Пройдите уровень, чтобы восстановить запись.')+'</span></button>'
 }).join('');
 $('lastEcho').hidden=count!==echoes.length;
 $('echoArchive').showModal();$('echoArchive').scrollTop=0
}
$('echoChapters').onclick=e=>{
 const b=e.target.closest('button[data-run]');
 if(!b)return;
 $('echoArchive').close();
 openRoom('echo',Number(b.dataset.run));
 if(success())changePhase(recording(s.tape))
};
function echoResult(win,last){
 if(win){
  $('outcome').textContent='Запуск '+pad(area.run)+' · '+area.name;
  $('reason').textContent=practice?'Тестовый запуск. Архив не изменился.':'Восстановлена запись из памяти скафандра.';
  $('logLine').hidden=false;
  $('logLine').textContent=area.line;
  if(last)$('next').textContent=practice?'Выбрать уровень':'Открыть архив'
 }
 $('retry').textContent='Повторить с эхом'
}
function changePhase(state){
 s=state;prev=null;canUndo=true;
 clearUI();menu();station();persist();draw()
}
function switchEcho(){
 if(!playing||!area.echo||busy||s.recording&&!s.turn)return;
 audio.play(s.recording?'echoSync':'undo');
 changePhase(s.recording?playback(s.tape):recording(s.tape))
}
$('echoMode').onclick=$('editEcho').onclick=switchEcho;
const echoMark=d=>({0:'Ⅱ',1:'→','-1':'←',8:'↓','-8':'↑'})[d];
function echoControls(){
 $('echoPanel').hidden=$('echoMode').hidden=$('echoKey').hidden=!area.echo;
 $('editEcho').hidden=!area.echo||!s.end;
 $('traceKey').hidden=!!s.recording;
 $('reset').textContent=area.echo?(s.recording?'↻ Очистить':'↻ Повторить'):'↻  Повтор отсека';
 delete document.body.dataset.recording;
 if(!area.echo)return;
 const n=s.tape.length-1,rec=s.recording;
 if(rec){
  document.body.dataset.recording='';
  $('undo').textContent='↶ Стереть шаг';$('undo').disabled=!n;
  $('wait').disabled=n>=area.capacity;
  $('turn').textContent='Шаг '+pad(n);
  $('hint').textContent='Подсказка';
 }
 $('echoMode').disabled=rec?!n:!!s.end;
 $('echoMode').textContent=rec?'▶  Пуск':'✎  Правка';
 $('echoMode').title=rec?'Начать проход (F)':'Изменить запись (F)';
 $('echoPhase').textContent=rec?'01 / Запись эха':'02 / Синхронизация';
 $('echoClock').textContent=rec?n+' / '+area.capacity:s.turn>=n?'Копия на месте':'Далее '+(s.turn+1)+' / '+n;
 $('frames').innerHTML=Array.from({length:rec?area.capacity:n},(_,i)=>{
  const d=s.tape[i+1]-s.tape[i],command=echoMark(d);
  const state=!command?'empty':rec?'set':i===s.turn?'next':i<s.turn?'done':'set';
  const label=(i+1)+' · '+(!command?'Свободно':d?directions[d]:'Ждать');
  return '<span class="'+state+'" title="'+label+'" aria-label="'+label+'">'+(command||'·')+'</span>'
 }).join('')
}
function suggestEcho(){
 if(s.turn&&solve(playback(s.tape)))msg=['Нажмите «Пуск»','Маршрут записан. Теперь ведите белый костюм к шлюзу.'];
 else{
  const path=planEcho(s.tape);
  if(!path)msg=['Сотрите последний шаг','С этой записью пройти нельзя. Нажмите «Стереть шаг» и снова запросите подсказку.'];
  else{
   const i=path[s.turn+1];
   advice=options(s).find(a=>a.i===i);
   msg=[i===s.p?'Нажмите «Ждать»':'Шагните '+directions[i-s.p],area.cue]
  }
 }
 draw()
}
function echoTip(){
 if(s.end)return success()?['Сигнал восстановлен',practice?'Тестовый запуск не меняет архив.':'Откройте «Архив», чтобы перечитать найденные сообщения.']:['Запись сохранена','Повторите проход с тем же эхом или измените маршрут копии.'];
 if(msg)return msg;
 if(s.recording){
  if(s.turn===area.capacity)return ['Запись заполнена','«Пуск» начнёт проход. Для правки сотрите один или несколько шагов.'];
  if(level===0&&map[s.p]==='a')return ['Нажмите «Пуск»','В конце записи копия останется на плите А. Теперь ваша очередь.'];
  return ['Ведите фиолетовую копию',area.cue]
 }
 if(!s.turn&&!solve(playback(s.tape)))return ['Не хватает синхронизации','С этой записью пройти нельзя. Нажмите «Правка», затем «Подсказка» или проверьте маршрут сами.'];
 if(!s.turn)return ['Ведите белый костюм','Вы и копия идёте одновременно. Зелёные ворота пропустят вас на ближайшем ходу.'];
 if(laser(s.p,s.turn+1,s))return ['Уходите с луча','Лазер включится на следующем ходу.'];
 if(s.d>=0&&map[s.p]==='1'&&map[tapeAt(s,s.turn+1)]!=='!'&&possible().some(a=>previewTurn().results.get(a).end==='caught'))return ['Часовой ещё на посту','Можно подождать внутри ворот. Двигайтесь, когда копия окажется на ромбе.'];
 if(s.reason==='echo'&&map[tapeAt(s,s.turn+1)]==='!')return ['Часовой отвлечён','Копия удерживает дрона на ромбе. Успейте пройти мимо.'];
 if(s.gain)return ['Тепло +'+s.gain+'%',area.task];
 const next=map[tapeAt(s,s.turn+1)];
 if('ab'.includes(next)){
  if(s.turn>=s.tape.length-1)return ['Ворота '+plateName(next)+' открыты','Копия остаётся на последней клетке. Идите к шлюзу.'];
  if(possible().some(a=>'12'.includes(map[a.i])))return ['Ворота '+plateName(next)+' пропустят вас','Можно войти на том же ходу, когда копия встаёт на плиту.']
 }
 if(s.turn>=s.tape.length-1)return ['Конец записи','Если ворота закрыты, нажмите «Правка» и измените путь копии.'];
 return ['Шаг в такт',area.task]
}
function echoCell(i){
 const c=map[i];
 if('ab'.includes(c))return ['Плита '+plateName(c),'Пока копия здесь, можно войти в ворота '+plateName(c)+'.'];
 if('12'.includes(c))return ['Ворота '+plateName(c),'Войти можно в тот же ход, когда копия окажется на плите '+plateName(c)+'.'];
 if(c==='!')return ['Тепловой маяк','Копия на ромбе притягивает соседнего часового и удерживает его на месте.'];
 if(s.recording)return ['Запись эха',s.turn===area.capacity?'Нажмите «Пуск» или сотрите последний шаг.':area.cue];
 if(onTape(i))return ['Маршрут копии','Здесь движется только эхо. Нажмите «Правка», чтобы изменить путь.'];
 return null
}
const echoLetter=ch=>'<text x="40" y="50" text-anchor="middle" fill="#fff" font-size="29" font-family="Arial" font-weight="bold">'+plateName(ch)+'</text>';
function echoBoard(){
 let out='';
 const here=tapeAt(s),next=tapeAt(s,s.turn+1);
 for(const i of cells){
  const c=map[i];
  if(onTape(i)){
   out+=at(i,tint('#bd85ff',.19));
   if('ab'.includes(c))out+=at(i,'<circle cx="40" cy="40" r="27" stroke="#e8caff" stroke-width="4" fill="#61349b"/>'+echoLetter(c));
   if(c==='!')out+=at(i,'<path d="M40 8L72 40 40 72 8 40Z" fill="#532652" stroke="#ff98cc" stroke-width="4"/>'+ring(12,'#ffc4e5'));
   if(!s.recording&&here!==next&&next===i)out+=at(i,'<rect x="7" y="7" width="66" height="66" rx="8" fill="none" stroke="#f4d9ff" stroke-width="3" stroke-dasharray="6 4"/>')
  }else if('12'.includes(c)){
   const open=!s.recording&&gateOpen(s,i),color=open?'#66ffbf':s.recording?'#cb9aff':'#ff768c';
   out+=at(i,tint(color,.16)+'<path d="M10 15V65M70 15V65'+(open?'':'M10 22H70M10 58H70')+'" stroke="'+color+'" stroke-width="6"/><rect x="21" y="20" width="38" height="40" rx="6" fill="#1e1932" stroke="'+color+'" stroke-width="2"/>'+echoLetter(c))
  }
 }
 if(s.tape.length>1)out+='<polyline points="'+s.tape.map(i=>(X(i)*80+40)+','+(Y(i)*80+70)).join(' ')+'" fill="none" stroke="#e5baff" stroke-opacity=".85" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>';
 return out
}
function echoActors(){
 const i=tapeAt(s);
 let out='';
 if(s.recording){
  out+=at(home,'<g opacity=".7">'+use('player')+'</g>');
  if(map.includes('D'))out+=at(map.indexOf('D'),use('bot'))
 }
 const glow='<g class="hologram">'+use('player')+'</g>';
 const scan='<path d="M18 29H61M15 37H65M15 45H65M19 53H61" stroke="#f8d7ff" stroke-opacity=".54" stroke-width="1.7"/>';
 const body=i===s.d?ring(36,'#eba8ff')+'<g transform="translate(46 1) scale(.43)">'+glow+'</g>':tint('#bb79ff',.36)+glow+scan;
 return out+at(i,'<g id="'+(s.recording?'walker':'echoGhost')+'">'+body+'</g>')
}
