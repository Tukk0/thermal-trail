const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const collections={campaign:levels,training:lessons,special:challenges,echo:echoes,coop:partners};
const campaignKey='thermal-trail-mayak-2';
const memory=new Map();
let mode='campaign',playing=false,practice=false,savedOK=true;
let historyRun=[],startHeat=100,s=initial(),prev=null,canUndo=true,aim=false,advice=null,msg=null,hover=null,records={};
const story=()=>mode==='campaign';
const final=()=>story()&&level===levels.length-1;
const reserve=()=>story()?needs[level+1]:area.reserve||10;
const success=()=>s.end==='win'&&s.heat>=reserve();
const slot=(kind,n)=>kind==='campaign'?campaignKey:'mayak-'+kind+'-'+collections[kind][n].id;

function readSave(kind,n=0){
 const k=slot(kind,n);
 if(!memory.has(k)){
  try{memory.set(k,JSON.parse(localStorage.getItem(k)))}catch{savedOK=false}
 }
 return memory.get(k)
}
function persist(){
 if(!playing||practice)return;
 const k=slot(mode,level);
 const data={classic:!!area.classic,sectorVersion:1,layout:area.id,state:s,prev,undo:canUndo,records:{...records},run:historyRun.slice()};
 memory.set(k,data);
 try{localStorage.setItem(k,JSON.stringify(data));savedOK=true}catch{savedOK=false}
}
function openRoom(kind,n=0,test=false,heat=100){
 if(busy)return;
 const pack=collections[kind];
 if(!pack?.[n])return;
 practice=test;
 if(practice)document.body.dataset.test='';
 else delete document.body.dataset.test;
 const data=practice?null:readSave(kind,n);
 mode=kind;
 historyRun=story()&&Array.isArray(data?.run)&&levels[data.run.length]?data.run.slice():[];
 configure(story()&&!practice?historyRun.length:n,pack);
 // A saved move and its undo must use the rules they were made with.
 if(story()&&level>=4&&data?.state&&(data.classic||!data.sectorVersion)){
  const classic={...area,classic:true};
  for(const name of ['flow','to','jam','flip','link'])delete classic[name];
  configure(level,{[level]:classic})
 }
 // Preserve the exact board under an in-flight save from the previous release.
 if(area.id==='fork'&&data?.state&&data.layout!=='fork'){
  const legacy={...area,id:'old-fork',noLure:false,route:[28],
   goal:'Уведите следопыта от шлюза отпечатками или приманкой.',
   grid:['#..##...','..#...#.','..#..#..','....DE..','.#..#.#.','..#C.CA.','..P..#..','#..#...#']};
  configure(level,{[level]:legacy})
 }
 startHeat=story()?historyRun.at(-1)?.heat??heat:area.heat;
 records={...data?.records};
 const resume=data?.state&&(story()||area.echo||!data.state.end)&&data.state.heat>=0&&data.state.p>=0&&data.state.p<64;
 s=resume?data.state:initial(startHeat);
 prev=resume?data.prev:null;
 canUndo=resume?data.undo!==false:true;
 playing=true;
 document.body.dataset.view='game';
 document.body.dataset.mode=kind;
 $('game').hidden=false;
 $('lobby').hidden=true;
 clearUI();menu();station();draw();persist();
 if(!resume)chapterStart();
}
function sideRecord(kind,n){
 return readSave(kind,n)?.records?.[n]
}
function selectSide(n){
 if(!story()&&n!==level)openRoom(mode,n,practice)
}
function nextSide(){
 const pack=collections[mode];
 if(level+1<pack.length)openRoom(mode,level+1,practice);
 else if(area.coop)practice?openAdmin():showHome();
 else if(area.echo)practice?openAdmin():openEchoArchive();
 else showHome(mode==='special'?'special':'home')
}
function sideTip(){
 if(s.end==='win'){
  if(!success())return ['Мало тепла','Нужен остаток '+reserve()+'%. Смените маршрут и соберите канистру ближе к выходу.'];
  return [mode==='training'?'Урок пройден':'Испытание пройдено',area.id==='trail'?'Теперь вы готовы к операции «Маяк».':area.id==='decoy'?'Попробуйте увести дрона без приманки.':'Результат не влияет на кампанию.']
 }
 if(s.end)return ['Попробуйте ещё раз',s.end==='timeout'?'Пройдите барьеры за '+area.limit+' ходов.':'Нажмите «Ещё раз» или отмените ход.'];
 if(msg)return msg;
 if(aim)return area.id==='decoy'?['Бросьте над часовым','Выберите верхний оранжевый круг.']:['Выберите цель','Нажмите на оранжевую клетку рядом с дроном.'];
 if(laser(s.p,s.turn+1,s))return ['Уходите с луча','На следующем ходу лазер включится. Не стойте на месте.'];
 if(!s.turn)return area.intro;
 if(area.id==='trail'){
  if(s.p===45)return ['Он летит к следу','Ещё шаг вправо. Если остановиться, дрон сократит расстояние.'];
  if(s.p===46)return ['Пост свободен','Поднимитесь на две клетки. Следопыт будет повторять ваш путь.'];
  if(s.p===38)return ['Ещё шаг вверх','Смотрите на фиолетового дрона. Он идёт за отпечатками.'];
  if(s.p===30||s.p===29)return ['Обойдите пост','Идите влево к клетке, где стоял следопыт.'];
  if(s.p===28)return ['Шлюз открыт','Один шаг вверх. Дрон остался позади.']
 }
 if(s.gain)return ['Канистра  +'+s.gain+'%',area.id==='fuel'?'Теперь двигайтесь вправо и вниз к шлюзу.':'Сверх 100% костюм не заряжается. До выхода нужно донести '+reserve()+'%.'];
 if(area.id==='steps')return ['К шлюзу','Идите по подсвеченным клеткам. Ящики перекрывают путь.'];
 if(area.id==='fuel')return countCans(s)?['Тепла достаточно','Двигайтесь вправо до шлюза.']:['За канистрой','Доберитесь до зелёной канистры до того, как тепло закончится.'];
 if(area.id==='decoy'&&s.used)return ['Путь свободен','Идите вправо без остановок. Когда приманка погаснет, дрон полетит за вами.'];
 if(area.requireLog)return [unlocked(s)?'Замок открыт':'Двойной замок',unlocked(s)?'Теперь к шлюзу.':s.access?'Осталось забрать кассету.':s.log?'Осталось забрать карту.':'Для выхода нужны карта и кассета.'];
 if(area.rush)return [s.turn%2?'Сейчас два шага':'Сейчас один шаг','Наведите на клетку, чтобы увидеть путь дрона. На чётном ходу он может преодолеть две клетки.'];
 if(s.last.type==='walk'&&map[s.p]==='~')return ['След исчез','Поток стёр след. Дрон вернётся к патрулю, если не увидит вас рядом.'];
 return area.intro
}
function sideResult(){
 if(area.coop)return teamResult();
 const win=success(),last=level===collections[mode].length-1,training=mode==='training';
 const reasons={timeout:['Время вышло','Пройдите барьеры за '+area.limit+' ходов.'],caught:['Дрон вас поймал','Сверьтесь с красными стрелками перед ходом.'],laser:['Лазер пробил костюм','Пересекайте барьер, когда виден бирюзовый пунктир.'],cold:['Вы замёрзли','Не расходуйте последнее тепло до выхода.'],win:['Недостаточно тепла','У шлюза нужно оставить '+reserve()+'%.']};
 $('outcome').textContent=win?(training?(last?'Обучение завершено':'Урок пройден'):'Испытание пройдено'):reasons[s.end][0];
 $('reason').textContent=win?(training?['Вы научились двигаться. Теперь попробуйте пополнить запас тепла.','Вы пополнили запас тепла и добрались до шлюза. Дальше вас ждёт часовой.','Теперь попробуйте освободить проход с помощью отпечатков.','Вы увели следопыта с поста без приманки. Пора на станцию «Маяк».'][level]:practice?'Тестовый запуск завершён. Рекорды не изменились.':'Лучший результат в этом испытании — '+records[level].heat+'% тепла за '+records[level].turn+' '+turns(records[level].turn)+'.'):reasons[s.end][1];
 $('score').textContent='Ходов '+s.turn+'   /   Тепло '+s.heat+'%';
 $('logLine').hidden=true;
 $('next').hidden=!win;
 $('next').textContent=last?(training?'В главное меню':'К испытаниям'):'Дальше · '+collections[mode][level+1].name+' →';
 $('rewind').hidden=!prev||!canUndo;
 $('retry').textContent=win?'Повторить':'Ещё раз';
 if(area.echo)echoResult(win,last)
}
