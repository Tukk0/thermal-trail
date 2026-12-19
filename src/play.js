function paint(){
 const actions=possible();
 const preview=hover||advice;
 const after=preview?step(s,preview):null;
 const dest=after?after.d:step(s,{type:'wait',i:s.p}).d;
 let html=portal.map(i=>at(i,use('lift'))).join('');
 for(const i of cells)if(/[xX]/.test(map[i]))html+=at(i,laserSprite(laser(i,s.turn+1)));
 for(const i of cans)if(full(s,i))html+=at(i,'<g id="loot'+i+'">'+use('can')+'</g>');
 if(!s.log)html+=at(archive,'<g id="loot'+archive+'">'+use('tape')+'</g>');
 if(!s.access)html+=at(key,'<g id="loot'+key+'">'+use('card')+'</g>')+at(exit,tint('#132543',.83)+use('lock'));
 if(preview?.type==='walk'&&map[preview.i]==='O')html+=at(land(preview.i),ring(32,'white'));
 for(const u of s.trail)html+=at(u.i,'<g opacity="'+(.25+u.life*.23)+'"><rect x="3" y="3" width="74" height="74" rx="6" fill="#ee721c" opacity=".38"/>'+turn(u.dir,use('prints'))+'</g>');
 if(s.bait)html+=at(s.bait.i,tint('#ffa531',.5)+ring(34,'#ffc156'));
 if(!s.end)for(let a of actions){
  const i=a.i,focus=same(a,preview),guided=same(a,advice)||(level===0&&!s.turn&&i===50&&!aim&&!advice),bad=['caught','cold','laser'].includes(step(s,a).end),color=bad?'#ff7b82':aim?'#ffad59':'#67edff';
  let square=tint(color,(focus||guided) ? .32 : .12);
  if(map[i]==='~')square+='<rect x="7" y="7" width="66" height="66" fill="#103a5b" opacity=".45"/>';
  if(aim)square+=ring(24,color)+ring(31,color);
  else if(i!==exit&&!full(s,i)&&!(i===key&&!s.access)&&!(i===archive&&!s.log)&&map[i]!=='O')square+=turn(i-s.p,iconArrow(color,46));
  if(guided)square+='<rect class="pulse" x="7" y="7" width="66" height="66" rx="5" stroke="white" fill="none" stroke-width="3"/>';
  html+=at(i,'<g class="option">'+square+'</g>')
 }
 html+=at(s.p,'<g id="walker">'+tint('#57dfff',.22)+use('suitLight')+use('player')+'</g>');
 if(!s.end&&laser(s.p,s.turn+1))html+=at(s.p,'<rect x="3" y="3" width="74" height="74" rx="8" stroke="#ff526d" fill="none" stroke-width="5" class="pulse"/>');
 if(s.end!=='caught')html+=at(s.d,'<g id="hunter">'+tint(area.kind==='tracker'?'#d690ff':area.kind==='guard'?'#ff8c63':'#fc4b65',.21)+'<g class="'+(area.kind||'')+'Bot">'+use('sensor')+use('bot')+'</g></g>');
 if(!s.end&&dest===s.d&&!s.bait)html+=at(s.d,'<path d="M32 63h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');
 if(!s.end)html+='<g id="intent">'+arrow(s.d,dest)+'</g>';
 if(s.bait)html+=at(s.bait.i,'<circle cx="65" cy="14" r="13" fill="#ffc16b"/><text x="65" y="19" text-anchor="middle" fill="#2c1a05" font-size="16" font-family="Arial" font-weight="bold">'+s.bait.life+'</text>');
 if(!s.end)for(let a of actions)html+=at(a.i,'<rect x="0" y="0" width="80" height="80" fill="transparent" style="cursor:pointer" role="button" aria-label="'+(aim?'Бросить приманку ':'Шаг ')+directions[a.i-(aim?s.d:s.p)]+'"/>');
 if(!s.end&&s.d!==s.p&&(full(s,s.d)||s.d===key&&!s.access||s.d===archive&&!s.log))html+=at(s.d,'<g transform="translate(40 38) scale(.5)">'+use(map[s.d]==='C'?'can':s.d===key?'card':'tape')+'</g>');
 $('play').innerHTML=html;
 let [title,info]=tip();
 if(hover){
  const move=aim?'Бросок':'Шаг '+directions[hover.i-s.p];
  title=move+' · останется '+after.heat+'%';
  info=after.end==='laser'?'Здесь ударит лазер. Дождитесь пунктирной линии.':after.end==='cold'?'Тепло закончится. Вы замёрзнете.':after.end==='caught'?'Осторожно! Дрон поймает вас на этой клетке.':after.end==='win'?(final()?'Топливо попадёт в реактор.':after.heat<needs[level+1]?'Для дальнейшего пути нужно '+needs[level+1]+'%. Поищите канистру.':'Тепла достаточно для продолжения пути.'):after.gain?'Канистра добавит '+after.gain+'% после шага. Максимум — 100%.':after.log&&!s.log?'Вы заберёте запись экипажа.':after.access&&!s.access?'Карта откроет замок на выходе.':!aim&&map[hover.i]==='O'?'Перенос на вторую платформу. След исчезнет.':map[hover.i]==='~'?'Поток сотрёт след и заберёт 20% тепла.':after.reason==='scent'?'Следопыт обнаружит след за две клетки и свернёт '+directions[dest-s.d]+'.':after.reason==='bait'?'Приманка удержит дрона на месте.':after.reason==='track'&&s.trail.some(u=>u.i===dest&&u.life===1)?'Дрон пойдёт на бледный след. Он исчезнет после хода дрона.':after.reason==='track'?'Дрон полетит '+directions[dest-s.d]+' по свежему следу. На этом ходу вы в безопасности.':dest===s.d?'Дрон останется на посту.':'Дрон продолжит патрулировать отсек.';
 }
 $('title').textContent=title;$('info').textContent=info;
}
function draw(){
 $('turn').textContent='Ход '+String(s.turn).padStart(2,'0');
 meter(s.heat);
 $('heat').textContent=s.heat+'%';$('heat').style.color=s.heat<=20?'#ff7180':'';
 $('undo').disabled=$('rewind').disabled=!prev||!canUndo;$('undo').textContent=canUndo?'↶  Отмена (1)':'↶  Отмена (0)';
 $('wait').disabled=aim||!!s.end;$('hint').disabled=$('warm').disabled=$('logHint').disabled=!!s.end;
 $('logHint').hidden=s.log&&storyNeeds[level+1]===needs[level+1];
 $('logHint').textContent=s.log?'Все записи':'За записью';
 $('hint').textContent='К выходу';
 $('supply').innerHTML=icon('can')+'Канистры '+countCans(s)+'/'+cans.length;
 $('logNum').innerHTML=icon('tape')+(s.log?'Запись взята':'Запись '+pad(level+1));
 $('access').hidden=key<0;$('access').innerHTML=icon('card')+(s.access?'Открыто':'Нужна карта');
 $('lure').disabled=s.used||s.heat<=30||!!s.end||!targets(s).length;
 $('baitText').textContent=aim?'Не бросать':s.used?'Использована':'Приманка';
 $('lure').classList.toggle('active',aim);
 $('result').hidden=!s.end;
 $('backtrack').hidden=startHeat>=needs[level];$('backtrack').textContent=level?'Вернуться в «'+levels[level-1].name+'»':'';
 $('target').classList.toggle('low',s.heat<needs[level+1]+10*lower(s,false)&&!cans.some(i=>full(s,i)&&moves[s.p][i]*10<=s.heat));
 if(s.end){
 const win=s.end==='win',complete=win&&final(),rescue=countLogs()===levels.length;
 $('outcome').textContent=win?(complete?(rescue?'Экипаж спасён!':'Реактор запущен!'):'Шлюз открыт!'):s.end==='cold'?'Вы замёрзли':s.end==='laser'?'Лазер пробил костюм':'Дрон вас поймал';
 $('score').textContent=(complete?'Кампания · ':'')+'Ходов '+(complete?totalTurns():s.turn)+'   /   Тепло '+s.heat+'%';
 $('reason').textContent=win?(complete?(rescue?'Маяк передал координаты. Буксир принял всех двенадцать человек.':'Капсулы снова получают тепло. Для сигнала спасателям нужны все записи. Собрано '+countLogs()+' из 20.'):'В отсек «'+levels[level+1].name+'» вы войдёте с тем же запасом тепла — '+s.heat+'%.'):(s.end==='laser'?'Красные лучи опасны. Шагайте на пунктир и сразу уходите с этой клетки.':s.end==='cold'?'До выхода нужно донести хотя бы немного тепла. Попробуйте маршрут через зелёную канистру.':'Дрон занял вашу клетку. Попробуйте отвлечь его приманкой или изменить маршрут.');
 $('logLine').hidden=!win;
 $('logLine').textContent=complete?'Канистр собрано '+historyRun.reduce((a,r)=>a+r.cans,countCans(s))+'   ·   Записей '+countLogs()+'/20':s.log?area.log:'Запись осталась в отсеке. Можно пройти дальше без неё.';
 $('next').hidden=!win;
 $('next').textContent=final()?'Итоги и записи':'Дальше · '+levels[level+1].name+' →';
 if(win&&!complete&&s.heat<needs[level+1]){
  $('outcome').textContent='Мало тепла для перехода';
  $('reason').textContent='На выходе осталось '+s.heat+'%. Для продолжения нужно '+needs[level+1]+'%. '+(canUndo?'Вернитесь на шаг или повторите отсек.':'Повторите отсек и попробуйте другой путь.');
  $('next').hidden=true
 }else if(win&&!complete&&s.log&&countLogs()===level+1&&s.heat<storyNeeds[level+1]){
  $('reason').textContent+=' Для финала со всеми записями понадобится '+storyNeeds[level+1]+'%.'
 }
 $('rewind').hidden=!prev||!canUndo;
 $('retry').textContent=win?'Переиграть отсек':'Ещё раз';
 }
 paint()
}
function clearUI(){aim=false;msg=advice=hover=null;$('toast').hidden=true}
async function act(a){
 if(!a||s.end||busy)return;
 const next=step(s,a);
 busy=true;document.body.classList.add('moving');
 try{await animateTurn(s,next,a)}
 catch(e){console.warn('Пропуск анимации',e)}
 finally{busy=false;document.body.classList.remove('moving');$('spark').innerHTML='';$('foot').innerHTML=''}
 prev=s;s=next;
 if(s.end==='win'&&s.heat>=needs[level+1]){record();prev=null;menu()}
 clearUI();persist();draw();
 if(s.gain&&!s.end){
  const el=$('toast');el.textContent='+'+s.gain+'%';el.style.left=(X(s.p)+.5)*12.5+'%';el.style.top=(Y(s.p)+.18)*12.5+'%';
  el.hidden=false;el.classList.remove('rise');void el.offsetWidth;el.classList.add('rise');
 }
}
$('toast').onanimationend=()=>$('toast').hidden=true;
function restart(){if(busy)return;s=initial(startHeat);prev=null;canUndo=true;clearUI();menu();station();persist();draw()}
function undo(){if(!busy&&prev&&canUndo){audio.play('undo');s=prev;prev=null;canUndo=false;clearUI();persist();draw()}}
function toggle(){if(busy||$('lure').disabled)return;const next=!aim;clearUI();aim=next;draw()}
function cell(e){let b=$('map').getBoundingClientRect();return Math.floor((e.clientX-b.left)*8/b.width)+8*Math.floor((e.clientY-b.top)*8/b.height)}
$('map').addEventListener('pointermove',e=>{if(busy||e.pointerType==='touch'||s.end)return;let a=possible().find(v=>v.i===cell(e))||null;if(hover?.i!==a?.i){hover=a;paint()}});
$('map').addEventListener('pointerleave',()=>{if(!busy&&hover){hover=null;paint()}});
$('map').onclick=e=>{
 if(busy||s.end)return;let i=cell(e),a=possible().find(v=>v.i===i);if(a)return act(a);
 hover=advice=null;
 msg=aim?['Цель вне зоны броска','Нажмите на оранжевую клетку рядом с дроном.']:
 i===s.d?['Путь перекрыт','На клетку с дроном идти нельзя. Отвлеките его или обойдите.']:
 i===exit&&!s.access?['Выход закрыт','Сначала подберите синюю карту доступа.']:
 full(s,i)?['Канистра тепла','Дойдите до неё по соседним клеткам. Она даст до 60% тепла.']:
 i===archive&&!s.log?['Запись экипажа','Заберите розовую кассету для особой концовки. Подсказка «За записью» проложит маршрут.']:
 i===key&&!s.access?['Карта доступа','Подойдите к карте, чтобы снять замок на выходе.']:
 /[Xx]/.test(map[i])?['Лазерный барьер',laser(i,s.turn+1)?'Сейчас луч ударит. Дождитесь бирюзового пунктира.':'Сейчас можно пройти. На следующем ходу обязательно покиньте клетку.']:
 map[i]==='~'?['Холодный поток','Стирает все следы. Вход стоит 20% тепла.']:
 map[i]==='O'?['Лифт',land(i)===s.d?'Площадка занята дроном.':'Шаг на кольца перенесёт вас на другую платформу.']:
 map[i]==='#'?['Здесь стоит ящик','Выберите свободную клетку по соседству с техником.']:['По одной клетке за ход','Нажимайте на стрелки рядом с техником или используйте клавиатуру.'];draw()
};
$('next').onclick=()=>{
 if(busy||s.end!=='win'||s.heat<needs[level+1])return;
 if(final())return routeMenu();
 historyRun.push(snapshot());enter(level+1)
};
$('warm').onclick=()=>recommend(false,true);$('hint').onclick=()=>recommend(false);$('logHint').onclick=()=>recommend(true);
$('reset').onclick=$('retry').onclick=restart;$('undo').onclick=$('rewind').onclick=undo;$('lure').onclick=toggle;
$('wait').onclick=()=>act({type:'wait',i:s.p});
$('backtrack').onclick=()=>returnTo(level-1);
$('help').onclick=()=>$('rules').showModal();
document.addEventListener('keydown',e=>{
 if(busy){if(e.code.startsWith('Arrow'))e.preventDefault();return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return;
 if(e.code==='Enter'&&s.end==='win'&&document.activeElement===document.body){e.preventDefault();$('next').click();return}
 const dirs={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8,KeyA:-1,KeyD:1,KeyW:-8,KeyS:8};
 if(e.code in dirs){e.preventDefault();let a=possible().find(a=>a.i===(aim?s.d:s.p)+dirs[e.code]);if(a)act(a);else if(!s.end){msg=['Путь закрыт','Выберите одну из подсвеченных клеток.'];paint()}return}
 if(e.code==='KeyR')restart();if(e.code==='KeyZ')undo();if(e.code==='KeyH')recommend();if(e.code==='KeyB'||(aim&&e.code==='Escape'))toggle();
});
menu();station();draw();persist();
