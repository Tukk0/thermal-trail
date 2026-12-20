// The cryobank scanner uses the same delayed response as the red movement arrow.
let scannerOn=true;
const hasScanner=()=>story()&&level<4||area.id==='trail';
function trailAge(u){
 if(!hasScanner()||!scannerOn||s.d===u.i)return '';
 return '<circle cx="64" cy="16" r="13" fill="#331b16" stroke="#ffa151" stroke-width="2"/>'+
  '<text x="64" y="21" font-family="monospace" font-size="16" font-weight="bold" fill="#ffe2b7" text-anchor="middle">'+u.life+'</text>'
}
function scannerTarget(forecast){
 if(!hasScanner()||!scannerOn||forecast?.tracked==null||s.end)return '';
 return at(forecast.tracked,'<path d="M7 25V7H25M55 7H73V25M73 55V73H55M25 73H7V55" stroke="#ffb452" fill="none" stroke-width="4"/>')
}
$('scanner').onclick=()=>{
 if(!hasScanner()||busy||s.end)return;
 scannerOn=!scannerOn;
 clearUI();
 msg=scannerOn?['Сканер включён','Цифра показывает, сколько ходов ещё виден след. Уголки отмечают цель дрона в прогнозе.']:['Сканер выключен','Сам след остаётся видимым для дрона, пока не остынет.'];
 draw()
};
// Device icons, previews and instructions all refer to the same board positions.
function feature(){
 if(area.flow!=null)return 'flow';
 if(area.jam!=null)return 'jam';
 if(area.flip!=null)return 'flip';
 if(area.link!=null)return 'link';
 return null
}
const devices={
 flow:['Течение','Бирюзовые стрелки сносят на соседнюю клетку и смывают след. Весь переход стоит 10%. На дрона течение не действует.'],
 jam:['Глушитель','Шаг на антенну останавливает дрона на этот ход и следующий. Глушитель срабатывает один раз.'],
 flip:['Смена фазы','При входе на плиту со стрелками лазеры пропускают смену фазы. Пунктир останется безопасным ещё на один ход, красный луч — опасным.'],
 link:['Обогрев','Первый шаг на сердце стоит 20%. Половина уйдёт капсуле. Можно обойти. Обогрейте все четыре капсулы, чтобы услышать ответ в эпилоге.']
};
const voices=[
 'Первая капсула. В динамике слышен чей-то сонный смех.',
 'Вторая капсула. «Дежурный, у нас опять тёплые окна».',
 'Третья капсула. В ответ кто-то выстукивает по стеклу три коротких удара.',
 'Четвёртая капсула. Знакомый голос шепчет моё имя.'
];
const links=()=>historyRun.filter(r=>r.linked).length+Number(!!s.linked);
function featureHint(state=s){
 const kind=feature();
 if(kind==='flow')return ['Течение · '+directions[area.to-area.flow],
  'Стрелки снесут вас ещё на клетку '+directions[area.to-area.flow]+' и смоют след. За весь переход уйдёт 10%.'+(s.d===area.to?' Выход занят дроном.':'')];
 if(kind==='jam'&&state.pulsed)return state.jammed>1?
  ['Дрон заглушён','Он пропустит ещё один ход. Сейчас можно проскочить рядом.']:
  ['Глушитель разряжен','Дрон снова двигается после вашего хода. Оставшиеся отпечатки ему видны.'];
 if(kind==='flip')return [state.flipped?'Фаза изменена':'Смена фазы',devices.flip[1]];
 if(kind==='link'&&state.linked)return ['Обогрев включён',voices[level-16]];
 return devices[kind]
}
function deviceInfo(){
 $('scanner').hidden=!hasScanner();
 $('scanner').disabled=!!s.end;
 $('scanner').setAttribute('aria-pressed',String(scannerOn));
 $('scanner').textContent=scannerOn?'Сканер включён':'Сканер выключен';
 const kind=feature(),b=$('deviceKey');
 b.hidden=!kind;
 if(!kind)return;
 const title=kind==='flow'?'Течение · −10%':kind==='jam'?(s.jammed>1?'Дрон пропустит ход':s.pulsed?'Антенна разряжена':'Глушитель · 2 хода'):
  kind==='flip'?'Фаза '+(s.flipped?'Б':'А'):
  s.linked?'Обогрев включён · '+links()+'/4':'Шаг с обогревом · −20%';
 b.innerHTML=icon(kind)+title;
 b.title=featureHint()[1];
 b.disabled=!!s.end;
}
$('deviceKey').onclick=()=>{
 if(!feature()||busy||s.end)return;
 clearUI();msg=featureHint();draw()
};
function drawDevice(){
 const kind=feature();
 if(!kind)return '';
 const off=kind==='jam'&&s.pulsed||kind==='link'&&s.linked;
 const symbol=kind==='flow'?turn(area.to-area.flow,use(kind)):use(kind);
 const badge=off?'<path d="M47 58l7 7 15-17" stroke="#dcfff1" fill="none" stroke-width="5"/>':'';
 return at(area[kind],'<g opacity="'+(off?.39:1)+'">'+symbol+'</g>'+badge)
}
function featureForecast(a,after){
 if(a.type!=='walk')return '';
 if(a.i===area.flow)return 'Течение снесёт вас '+directions[area.to-a.i]+' и смоет след.'+(after.gain?' Канистра даст +'+after.gain+'%.':'');
 if(a.i===area.jam&&!s.pulsed)return 'Дрон пропустит этот ход и следующий. Повторно глушитель не сработает.';
 if(a.i===area.flip)return 'Лазеры пропустят смену цвета. Пунктир останется безопасным ещё на один ход.';
 if(a.i===area.link&&!s.linked)return 'Капсула получит 10% тепла. Вместе с шагом вы потратите 20%.';
 if(after.reason==='jammed')return 'Дрон пропустит ход, затем снова включится.';
 return ''
}
function featureEvent(state){
 if(state.last?.type!=='walk')return '';
 const i=state.last.i;
 if(i===area.flow)return 'flow';
 if(i===area.jam&&state.jammed===2)return 'jam';
 if(i===area.flip)return 'flip';
 if(i===area.link&&state.donated)return 'link';
 return ''
}
