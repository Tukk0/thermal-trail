// The violet corridor is a recording of an earlier shift. Its positions are
// replayed at the same tick as the live suit, before the drone responds.
const echoes=[
 {id:'call',name:'Отклик',label:'Одна плита',run:1,heat:60,capacity:4,
  task:'Оставьте копию на А. Она откроет ворота в нижнем коридоре.',
  cue:'Три шага вправо до плиты А. Затем нажмите «Пуск».',
  line:'Запуск 01. С моей стороны дверь не открыть. Останусь на плите. Может быть, на той стороне кто-нибудь есть.',
  grid:['########','########','#R==a###','########','#P..1.E#','########','########','########']},
 {id:'delay',name:'Пауза',label:'Двое ворот',run:2,heat:80,capacity:6,
  task:'Пройдите А на третьем ходу и Б на шестом. На лишний шаг тепла нет.',
  cue:'Копия приходит на А слишком рано. Вставьте в запись одну паузу кнопкой «Ждать».',
  line:'Запуск 02. По ту сторону тоже я. Стучу три раза и жду. Из прошлого приходит ответ, на один удар позже.',
  grid:['########','########','#R=a==b#','########','P..1..2E','########','########','########']},
 {id:'decibel',name:'Чужое тепло',label:'Отвлечение дрона',run:3,heat:90,capacity:6,
  task:'Откройте А, затем уведите часового на ромб. Заберите карту и выйдите.',
  cue:'Ромб притягивает дрона, пока на нём стоит копия. Сначала она должна пройти по А.',
  line:'Запуск 03. Часовой летит за теплом моей записи. На секунду забываю, что я тоже запись. Вспоминаю, когда он проходит сквозь меня.',
  grid:['########','########','##Ra=###','####!###','#P1.D.E#','#####K##','########','########']},
 {id:'loop',name:'Петля',label:'Возврат к первой плите',run:4,heat:70,capacity:9,
  task:'Откройте А, затем Б и снова А. Сверяйте шаги с лазером.',
  cue:'На Б можно задержаться. Запишите и обратный путь до А.',
  line:'Запуск 04. Система просит стереть три предыдущих запуска. Кнопка мигает уже час. Пока я её не нажму, они здесь.',
  grid:['########','#R=a=b##','########','#P.1xC.#','######2#','###E1..#','########','########']},
 {id:'twelve',name:'До рассвета',label:'Последняя передача',run:12,heat:100,capacity:10,
  task:'Пройдите А, отвлеките дрона, откройте Б и вернитесь к А. Карта у поворота.',
  cue:'Дайте костюму время пройти мимо часового. Задержите копию на ромбе, затем идите к Б.',
  line:'Запуск 12. В архиве осталось место для одной копии. Оставляю ей все наши маршруты. Если ты это читаешь, тринадцатый запуск удался.',
  grid:['########','########','#Ra=!=b#','#P1.D.2#','######K#','##E1XC.#','########','########']}
].map(a=>({...a,echo:true,noLure:true,goal:a.task,chapter:3,kind:'guard',
 route:a.grid.join('').includes('D')?[a.grid.join('').indexOf('D')]:[]}));
const onTape=i=>'R=ab!'.includes(map[i]);
const tapeAt=(u,tick=u.turn)=>u.tape[Math.min(tick,u.tape.length-1)];
const plateName=ch=>ch==='1'||ch==='a'?'А':'Б';
function gateOpen(u,i,tick=u.turn+1){
 const pad=map[i]==='1'?'a':'b';
 return map[tapeAt(u,tick)]===pad
}
const recordOptions=p=>[...near(p).filter(onTape).map(i=>({type:'walk',i})),{type:'wait',i:p}];
function recording(tape=[map.indexOf('R')]){
 return {...suit(area.heat),recording:true,tape,p:tape.at(-1),d:-1,turn:tape.length-1}
}
const playback=tape=>({...suit(area.heat),recording:false,tape});
function echoWalk(u,i){
 return !onTape(i)&&(!'12'.includes(map[i])||gateOpen(u,i))
}
// Search the two timelines in lockstep. Only the recorded prefix is fixed.
// Once two timelines meet at identical positions and time, past tape frames
// cannot affect the future. This also keeps wrong-prefix hints bounded.
function planEcho(tape){
 const queue=[playback(tape)],seen=new Set();
 for(const u of queue){
  if(u.end==='win')return u.tape;
  if(u.end)continue;
  const k=[u.turn,u.p,u.d,u.heat,u.taken,u.access,tapeAt(u),...u.trail.map(x=>x.i*4+x.life)].join(',');
  if(seen.has(k))continue;
  seen.add(k);
  const extend=u.turn+1>=u.tape.length&&u.turn<area.capacity;
  // Prefer a pause to unnecessary backtracking in equally short solutions.
  const choices=extend?recordOptions(tapeAt(u)):[];
  if(extend)choices.unshift(choices.pop());
  const frames=extend?choices.map(a=>[...u.tape,a.i]):[u.tape];
  for(const nextTape of frames){
   const v={...u,tape:nextTape};
   for(const a of options(v)){
    const w=step(v,a);
    if(w.end==='win')return nextTape;
    if(!w.end&&w.heat+60*cans.filter(i=>full(w,i)).length>lower(w,false)*10)queue.push(w)
   }
  }
 }
 return null
}
