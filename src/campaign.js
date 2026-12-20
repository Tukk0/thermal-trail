const countLogs=()=>historyRun.filter(r=>r.log).length+Number(s.log);
const countCans=u=>u.taken.toString(2).split('1').length-1;
const totalTurns=()=>historyRun.reduce((sum,r)=>sum+r.turn,s.turn);
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 80 80"><use href="#'+id+'"/></svg>';
function menu(){
 const won=success(),act=story()?Math.floor(level/4):area.chapter||0;
 $('routeBtn').hidden=practice||mode==='training';
 $('routeBtn').lastChild.textContent=story()?'Маршрут':area.coop?'Журнал':area.echo?'Архив':'Испытания';
 $('droneKey').parentElement.hidden=s.d<0;
 $('lure').hidden=s.d<0||!!area.noLure;
 $('supply').hidden=!cans.length;
 $('logNum').hidden=archive<0;
 $('gear').hidden=!cans.length&&key<0&&archive<0;
 $('warm').hidden=!story();
 document.body.dataset.act=act;
 const colors=[['#2a4459','#142839'],['#255055','#102e36'],['#38435c','#191f3a'],['#4a3958','#271b35'],['#564149','#261c2b']][act];
 $('floor').children[0].setAttribute('stop-color',colors[0]);$('floor').children[1].setAttribute('stop-color',colors[1]);
 if(!story()){
  const pack=collections[mode],name=mode==='training'?'Обучение':area.coop?'Вдвоём':area.echo?'Эхо':'Испытания';
  $('levels').innerHTML=pack.map((a,i)=>'<button data-level="'+i+'" title="'+a.name+'" '+(i===level?'aria-current="step"':'')+' class="'+(!practice&&sideRecord(mode,i)||i===level&&won?'done':'')+'"><b>'+pad(i+1)+'</b><span>'+a.name+'</span></button>').join('');
  $('count').textContent=name+' / '+(level+1)+' из '+pack.length;
  $('subtitle').textContent=pad(level+1)+' / '+area.label;
 }else{
 const passed=i=>i<level&&i>=level-historyRun.length;
 $('levels').innerHTML=levels.map((a,i)=>'<button data-level="'+i+'" title="'+pad(i+1)+' · '+a.name+'" aria-label="Отсек '+(i+1)+' '+a.name+'" '+(level===i?'aria-current="step"':'')+(!practice&&i>level?' disabled':'')+' class="'+(passed(i)||i===level&&won?'done':'')+'"><b>'+(passed(i)?'✓':pad(i+1))+'</b></button>').join('');
 $('count').textContent='МАЯК   /   '+pad(level+1)+' из 20';
 $('subtitle').textContent=pad(level+1)+' / '+acts[act];
 }
 if(practice)$('subtitle').textContent='Тест · '+$('subtitle').textContent;
 $('subtitle').disabled=!story();
 $('subtitle').title=story()?'Перечитать сводку главы':'';
 $('area').textContent=area.name;
 document.title=area.name+' · Тепловой след';
 $('goal').innerHTML=area.goal.replace('жёлтого шлюза','<b class="gold">жёлтого шлюза</b>').replace('в реактор','в <b class="gold">реактор</b>');
 $('model').textContent=area.kind==='tracker'?'Следопыт':area.kind==='guard'?'Часовой':'Дрон';
 $('droneKey').className='dot '+(area.kind||'');
 $('coldKey').hidden=!map.includes('~');$('liftKey').hidden=!portal.length;
 $('goalKey').textContent=final()?'Реактор':'Шлюз';
 $('fees').textContent='Шаг −10%  ·  '+(area.noLure?'Приманка недоступна':'Приманка −30%')+(map.includes('~')?'  ·  Поток −20%':'  ·  В шлюзе +0%');
 $('hazard').hidden=!/[xX]/.test(map);
 $('target').textContent=final()?'Реактор · нужно 10%':'После выхода нужно '+needs[level+1]+'%'+(storyNeeds[level+1]>needs[level+1]?'   ·   Все записи '+storyNeeds[level+1]+'%':'');
 if(!story()){
  $('fees').textContent='Шаг −10%'+(s.d>=0&&!area.noLure?'  ·  Приманка −30%':'')+(map.includes('~')?'  ·  Поток −20%':'');
  $('target').textContent=area.limit?'Лимит · '+area.limit+' ходов':area.reserve?'После выхода нужно '+reserve()+'%':area.rush?'Дрон ускоряется на чётных ходах':area.requireLog?'Соберите карту и кассету':'У шлюза должно остаться тепло';
 }
 $('record').textContent='На входе '+startHeat+'%';
}
function record(){
 const old=records[level];
 if(area.coop){
  const total=s.heat+s.heat2;
  if(!old||old.heat<total||old.heat===total&&old.turn>s.turn)records[level]={heat:total,turn:s.turn};
  return
 }
 if(!old||old.heat<s.heat||old.heat===s.heat&&old.turn>s.turn)records[level]={heat:s.heat,turn:s.turn};
}
function snapshot(){return {heat:s.heat,turn:s.turn,log:s.log,linked:!!s.linked,cans:countCans(s)}}
function enter(n){
 configure(n);startHeat=historyRun.at(-1)?.heat??100;restart();chapterStart()
}
function routeMenu(){if(busy)return;
 if(practice)return openAdmin();
 if(area.coop)return teamJournal();
 if(area.echo)return openEchoArchive();
 if(!story())return showHome('special');
 const won=s.end==='win'&&s.heat>=needs[level+1],run=won?[...historyRun,snapshot()]:historyRun;
 $('summary').textContent='Пройдено '+run.length+' из 20   ·   Ходов '+totalTurns()+'   ·   Записей '+countLogs()+' из 20. Соберите все записи за одну кампанию, чтобы передать сигнал спасателям.';
 $('chapters').innerHTML=levels.map((a,i)=>{
  const r=run[i],start=i?run[i-1]?.heat:100,rec=records[i];
  return (i%4?'':'<h3>'+pad(1+i/4)+'  /  '+acts[i/4]+'</h3>')+
  '<button data-level="'+i+'" '+(i>level?'disabled':'')+' class="'+(i===level?'current':'')+'">'+pad(i+1)+' · '+a.name+'<small>'+(r?start+' → '+r.heat+'%'+(r.log?'  ◆':'')+(r.linked?'  ♥':''):i===level?'Сейчас · '+s.heat+'%':'От '+needs[i]+'%')+'</small></button>'+
  (rec?'<div style="font-size:12px;color:#a6c3d6;padding:2px 10px">Рекорд · '+rec.heat+'% тепла за '+rec.turn+' '+turns(rec.turn)+'.</div>':'')+
  (r?.log||i===level&&s.log?'<p>'+a.log+'</p>':'')
 }).join('');
 $('saveStatus').textContent=(savedOK?'Игра сохраняется после каждого хода в этом браузере.':'Браузер блокирует сохранение. Прогресс доступен до закрытия страницы.')+' Нажмите на пройденный отсек, чтобы вернуться к его началу.';
 $('route').showModal();$('route').scrollTop=0
}
function returnTo(n){
 const first=n===0,h=first?100:historyRun[n-1].heat;
 $('question').textContent=first?'Начать заново?':'Вернуться в «'+levels[n].name+'»?';
 $('warning').textContent='Запас на входе составит '+h+'%. '+(first?'Текущая кампания и её записи будут сброшены.':'Прогресс и записи с этого отсека и дальше будут сброшены.')+' Личные рекорды сохранятся.';
 $('yes').onclick=()=>{$('confirm').close();if($('route').open)$('route').close();historyRun=historyRun.slice(0,n);enter(n)};
 $('confirm').showModal()
}
function pickLevel(e){if(busy)return;
 const b=e.target.closest('button[data-level]');if(!b)return;
 const n=Number(b.dataset.level);
 if(practice)return jumpTo(mode,n);
 if(!story())return selectSide(n);
 if(n<level)returnTo(n);
 else if(n===level){if($('route').open)$('route').close();else routeMenu()}
}
$('routeBtn').onclick=routeMenu;$('chapters').onclick=$('levels').onclick=pickLevel;
$('fresh').onclick=()=>returnTo(0);
$('items').innerHTML=[
 ...Object.entries(devices).map(([id,[label,info]])=>[id,label,info]),
 ['beam','Лазеры','Красный луч сработает в ближайший ход. Бирюзовый пунктир пропускает на один ход. Уходите с клетки до следующего разряда. Дрону лучи не вредят.'],
 ['can','Канистра','До +60% после оплаты шага, максимум 100%. Можно забрать и на последние 10%. Срабатывает один раз.'],
 ['tape','Запись экипажа','Необязательная цель. Соберите 20 записей за кампанию для особой концовки. Читайте их в «Маршруте».'],
 ['ice','Холодный поток','Стирает след, но шаг стоит 20%.'],
 ['card','Карта доступа','Открывает замок на выходе из текущего отсека.'],
 ['lift','Лифт','Шаг на кольца переносит на вторую платформу и стирает след. Дрон не пользуется лифтом, но может занять площадку.']
].map(([id,name,t])=>'<p>'+icon(id)+'<span><b>'+name+'.</b> '+t+'</span></p>').join('');
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
const at=(i,body)=>'<g transform="translate('+X(i)*80+' '+Y(i)*80+')">'+body+'</g>';
const use=(id)=>'<use href="#'+id+'"/>';
const angle=d=>({1:90,'-1':-90,8:180,'-8':0}[d]||0);
const turn=(d,body)=>'<g transform="rotate('+angle(d)+' 40 40)">'+body+'</g>';
const tint=(color,opacity)=>'<rect x="3" y="3" width="74" height="74" rx="6" fill="'+color+'" fill-opacity="'+opacity+'" stroke="'+color+'" stroke-width="2.5"/>';
const ring=(r,c)=>'<circle cx="40" cy="40" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="3"/>';
const iconArrow=(color,dy)=>'<path d="M27 '+dy+'l13 -12 13 12" fill="none" stroke="'+color+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
const arrow=(from,to)=>from===to?'':at(from,turn(to-from,'<path d="M40 11V-10" stroke="#381031" stroke-width="10"/><path d="M40 12V-10" stroke="#ff5369" stroke-width="5"/><path d="M27 -4 40 -20 53 -4Z" fill="#ff5369" stroke="#ffb5a7" stroke-width="1.5" filter="url(#glow)"/>'));
const vents=[0,5,15,17,26,38,47,56,60,63];
// These windows replace blocked tiles only. Numbers match the crew manifest.
const pods={0:[3,11,19],1:[29,30,31],2:[5,6,29],3:[26,28,43],17:[2,7,9,13,16,19,20,23,34,37,40,47]};
const isPod=i=>story()&&area.id!=='old-fork'&&pods[level]?.includes(i);
const bulkheads=()=>area.coop||area.echo||mode==='training'||area.id==='fork';
function bulkhead(i){
 // A continuous rim outlines corridors, leaving the surrounding machinery dim.
 const open=j=>j>=0&&j<64&&dist(i,j)===1&&(map[j]!=='#'||isPod(j));
 const edges=(open(i-8)?'M0 3H80':'')+(open(i+1)?'M77 0V80':'')+
             (open(i+8)?'M0 77H80':'')+(open(i-1)?'M3 0V80':'');
 const detail=i%7===0?'<rect x="14" y="20" width="52" height="40" rx="5" fill="url(#grate)" opacity=".55"/>':
  '<path d="M12 12h5m45 56h5" stroke="#30455b" stroke-width="3"/>';
 return '<rect width="80" height="80" fill="#081120"/><rect x="1" y="1" width="78" height="78" rx="4" fill="#101d2d" stroke="#1b2c3d"/>'+detail+
  (edges?'<path d="'+edges+'" stroke="#2b485d" stroke-width="6"/><path d="'+edges+'" stroke="#6b9db7" stroke-width="2" stroke-dasharray="14 2"/>':'')
}
function obstacle(i){
 if(!isPod(i))return bulkheads()?bulkhead(i):equipment(i);
 const n=level===17?pods[level].indexOf(i)+1:[1,2,3,4,5,6,8,9,10,7,11,12][level*3+pods[level].indexOf(i)];
 return use('cryo')+'<text x="40" y="68" text-anchor="middle" fill="'+(n===7?'#ffc884':'#c3edf7')+'" font-family="monospace" font-size="14" font-weight="bold">'+pad(n)+'</text>'
}
function station(){
 setScenery();
$('station').innerHTML='<rect width="640" height="640" fill="url(#tiles)"/>'+cells.map(i=>at(i,map[i]==='#'?obstacle(i):map[i]==='~'?use('ice'):vents.includes(i)?'<rect x="15" y="21" width="50" height="38" rx="4" fill="url(#grate)" stroke="#486878" stroke-width="2" opacity=".8"/>':i%7===1?'<path d="M13 57l9 9h26M64 34V15H47" fill="none" stroke="#a2cde1" opacity=".17" stroke-width="2"/>':'')).join('')+'<rect width="640" height="640" fill="url(#vignette)"/>'+at(exit,use('exitLight'))+at(exit,use(final()?'core':'gate'));
}
const directions={1:'вправо','-1':'влево',8:'вниз','-8':'вверх'};
const same=(a,b)=>a&&b&&a.type===b.type&&a.i===b.i;
// Preview states are immutable and can be reused until a move or undo.
const previews=new WeakMap();
function previewTurn(){
 if(!previews.has(s)){
  const actions=options(s),wait=actions.find(a=>a.type==='wait');
  const results=new Map(actions.map(a=>[a,step(s,a)]));
  previews.set(s,{walk:actions.filter(a=>a.type==='walk'),lure:actions.filter(a=>a.type==='lure'),wait:results.get(wait),results});
 }
 return previews.get(s)
}
const possible=()=>previewTurn()[aim?'lure':'walk'];
const turns=n=>n%100>=11&&n%100<=14?'ходов':n%10===1?'ход':n%10>=2&&n%10<=4?'хода':'ходов';
function recommend(logs=false,warm=false){
 if(s.end||busy)return;
 clearUI();
 if(area.coop)return teamHint();
 if(s.recording)return suggestEcho();
 const threshold=logs&&story()?storyNeeds[level+1]:reserve();
 let path=solve(s,logs,warm,threshold),limited=false;
 if(logs&&!path){
  path=solve(s,true,false,needs[level+1]);limited=!!path
 }
 if(!path&&area.echo){
  msg=solve(playback(s.tape))?['Путь перекрыт','Нажмите «Повторить», чтобы снова пройти с той же записью.']:['Измените запись','Нажмите «Правка», затем «Подсказка».'];
 }else if(!path){
  msg=logs&&solve(s,false,false,needs[level+1])?['Запись уже не достать','До выхода пройти можно. Ради записи повторите отсек с начальным запасом '+startHeat+'%.']:['Маршрут оборвался',prev&&canUndo?'Вернитесь на один ход или повторите отсек.':'Повторите отсек с тем же запасом тепла.'];
 }else{
  advice=path[0];aim=advice.type==='lure';
  const after=path.reduce(step,s);
  const title=aim?'Бросьте приманку '+directions[advice.i-s.d]:advice.type==='wait'?'Нажмите «Ждать»':'Шагните '+directions[advice.i-s.p];
  msg=[title,limited?'Запись доступна, но для сбора всех 20 нужно вынести '+threshold+'%. Этот путь оставит '+after.heat+'%.':(aim?'Выберите белую рамку. ':advice.type==='wait'?'Пропустите ход. ':'Идите на клетку в белой рамке. ')+(logs?(s.log?'Все записи':'С записью'):warm?'С запасом':'До выхода')+' — ещё '+path.length+' '+turns(path.length)+'. Остаток '+after.heat+'%.'];
 }
 draw()
}
function tip(){
 if(area.echo)return echoTip();
 if(!story())return sideTip();
 if(s.end==='win'&&s.heat<needs[level+1])return ['Не хватает '+(needs[level+1]-s.heat)+'% тепла','Повторите отсек. «С запасом» поможет найти путь с достаточным остатком.'];
 if(practice&&s.end==='win')return ['Тест пройден','Выберите другой уровень через «Админку». Основное сохранение не изменилось.'];
 if(s.end==='win')return [final()?'Итоги кампании':'Отсек пройден',final()?'Откройте «Маршрут», чтобы прочитать собранные записи.':s.log?'Запись сохранена. Откройте «Маршрут», чтобы прочитать журнал экипажа.':'Вы можете повторить отсек, чтобы сохранить больше тепла или забрать запись.'];
 if(s.end)return ['Попробуйте ещё раз','При повторе у вас снова будет '+startHeat+'% тепла. Канистры вернутся на место.'];
 if(msg)return msg;
 if(laser(s.p,s.turn+1,s))return ['Уходите с луча','Лазер включится на этом ходу. Сойдите с клетки. Ожидание или бросок приманки приведут к поражению.'];
 if(aim)return ['Куда бросить приманку?','Выберите оранжевую клетку рядом с дроном. Приманка удержит его там на три хода.'];
 if(startHeat<needs[level])return ['Не хватает тепла на маршрут','Вернитесь в предыдущий отсек через «Маршрут» и вынесите не меньше '+needs[level]+'%.'];
 if(featureEvent(s)==='link'||featureEvent(s)==='jam')return featureHint();
 if(featureEvent(s)==='flow')return ['След смыло','Течение перенесло вас ещё на одну клетку за тот же ход.'+(s.gain?' Канистра дала +'+s.gain+'%.':'')];
 if(featureEvent(s)==='flip')return ['Фаза '+(s.flipped?'Б':'А'),'Цвета лучей сохранились. На следующем ходу можно пройти через пунктир.'];
 if(s.jammed===1)return featureHint();
 if(area.id==='fork'&&s.p===35&&s.d===19)return ['Вы в двух шагах от поста','Сверните в сторону. На следующем ходу следопыт заметит отпечаток, который вы здесь оставите.'];
 if(area.id==='fork'&&s.d===27&&s.reason==='scent')return ['Он покинул пост','Теперь обойдите его сбоку. Не стойте на месте, пока он идёт по следу.'];
 if(!s.turn&&feature()&&level%4===0){
  if(area.flow!=null&&s.heat<=20)return ['Сначала за теплом','Сверните вправо, затем вверх за канистрой. Течение унесёт вас мимо неё.'];
  return featureHint()
 }
 if(!s.turn)return area.intro;
 if(s.gain)return ['Канистра  +'+s.gain+'%',s.heat===100?'Костюм полностью заряжен. Излишки тепла сгорают. Следующую канистру лучше взять позже.':'Тепло поступило в костюм. Следующий отсек вы начнёте с тем запасом, который донесёте до шлюза.'];
 if(s.heat===10)return ['Последний шаг','Нужно сразу попасть на канистру. Если её нет рядом, вернитесь на ход или повторите отсек.'];
 if(s.last.type==='walk'&&s.p===archive)return ['Запись экипажа  ·  '+pad(level+1),area.log];
 if(s.last.type==='walk'&&s.p===key)return ['Доступ получен',final()?'Теперь можно передать топливо в реактор.':'Замок снят. Идите к жёлтому шлюзу или заберите ещё одну канистру.'];
 if(s.last.type==='walk'&&map[s.p]==='O')return ['Лифт прибыл','След исчез. Чтобы вернуться, сойдите с платформы и снова шагните на неё.'];
 if(s.last.type==='walk'&&map[s.p]==='~')return ['След исчез','Вы потратили 20% тепла. Дрон больше не видит ваш предыдущий маршрут.'];
 if(s.bait)return ['Дрон отвлёкся',s.bait.life===3?'Ещё два хода можно идти мимо него.':s.bait.life===2?'До конца действия остался один ход.':'На следующем ходу дрон снова начнёт поиск.'];
 if(!level&&s.turn===1&&s.p===50)return ['Дрон пошёл по следу','Он занял вашу прошлую клетку. Шагните вправо на канистру, пока он не догнал вас.'];
 if(!s.access)return ['Нужна карта доступа','Ищите синюю карту с ключом. До неё выход заблокирован.'];
 if(dist(s.p,exit)===1&&s.heat-10<needs[level+1])return ['На выходе будет мало тепла','Найдите канистру или повторите отсек. Выход стоит 10%, после него нужно оставить '+needs[level+1]+'%.'];
 if(dist(s.p,exit)===1)return [final()?'Реактор рядом':'Шлюз рядом',s.log?'Проверьте ход дрона и шагните на жёлтую клетку.':'Можно завершить отсек сейчас или вернуться за розовой кассетой.'];
 if(s.heat<lower(s,false)*10+needs[level+1])return ['Ищите канистру','Без пополнения тепла не хватит. Подсказка учитывает оставшиеся канистры.'];
 if(!level&&!s.log)return ['Запись экипажа','Розовая кассета хранит сообщение. Соберите все 20 записей, чтобы вызвать спасателей.'];
 if(s.reason==='scent')return ['Следопыт заметил след','Дрон летит к тёплой клетке в двух шагах от него. Используйте освободившийся проход.'];
 if(s.reason==='track')return ['Дрон идёт по следу','Не стойте на месте. Даже бледный след ещё заметен. Он исчезнет после хода дрона.'];
 return area.intro
}
