// The main story is always available. Tapes fill in the personal memories.
const transmissions=[
 ['Криобанк  /  03:17','Тринадцатый сигнал','Криосон  12 / 12','Сигнал  13',
  'Реактор заглох. Все двенадцать членов экипажа спят в капсулах. За стеклом шлема мигает предупреждение.',
  '«В отсеке обнаружен ещё один источник тепла». Метка движется вместе со мной.',
  'Дойдите до реактора, пока капсулы держатся на резерве.'],
 ['Контур обогрева','Куда уходит тепло','Капсула  07','Возврат тепла',
  'На схеме вспыхивает дорожка моих следов. Дрон снимает с пола последние крупицы тепла. Под стеклом седьмой капсулы оттаивает иней.',
  '«Вернуть всё доступное тепло в криобанк». В приказе нет исключения для моего костюма.',
  'Найдите карту доступа и проберитесь в узел связи.'],
 ['Внешний канал','Кто говорит?','Буксир  /  приём','Координаты  —',
  '«Маяк, это буксир. Принимаю двенадцать сигналов из криобанка. Кто у вас на связи?»',
  'Я называю своё имя. После долгой паузы голос отвечает. «По моим данным, вы в капсуле номер семь».',
  'Каждая кассета хранит часть координат. Для вызова буксира нужны все 20.'],
 ['Архив смены','Резервная смена','Память  07','Костюм  13',
  'Считыватель узнаёт меня и открывает запись перед вылетом. Мой голос, моя привычка стучать по столу.',
  '«Если нас не удастся разбудить, загрузите копию моей памяти в ремонтный скафандр. Пусть у нас будет ещё одна попытка».',
  'Восстановите питание внешнего контура.'],
 ['Внутренняя связь','По ту сторону стекла','Капсула  07','Костюм  13',
  'Подхожу к седьмой капсуле. Прикладываю ладонь к стеклу. С той стороны ко мне медленно тянется рука.',
  'Загорается надпись «Обратная запись доступна». Всё, что я помню с момента пробуждения, можно вернуть спящему человеку.',
  'Доставьте тепло в реактор. Оставьте для запуска хотя бы 10%.'],
 ['Реактор работает','До следующей смены','Криосон  12 / 12','Маяк молчит',
  'Тепло снова течёт по трубам. Все двенадцать капсул в безопасности. Без полных координат буксир проходит мимо.',
  'Перед отключением я отправляю в капсулу 07 память об этой ночи. Теперь там знают дорогу к маяку.',
  'Соберите все 20 записей за одну кампанию, чтобы передать координаты.'],
 ['Буксир  /  бортовой журнал','Двенадцать на борту','Спасено  12 / 12','Память принята',
  'Я передаю координаты и закрываю глаза. Когда открываю их снова, сестра сидит рядом. За иллюминатором буксира медленно поворачивается станция.',
  '«Что тебе снилось?» Я беру её за руку. «Как мы с тобой вырезали две звезды на корпусе дрона».',
  'Маяк погас. На стекле седьмой капсулы остался тёплый отпечаток ладони.']
];

function transmissionArt(index){
 const path=d=>'<path d="'+d+'"/>';
 const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const group=(x,y,inside)=>'<g transform="translate('+x+' '+y+')">'+inside+'</g>';
 const warm=inside=>'<g class="amber">'+inside+'</g>';
 const ping=(x,y)=>group(x,y,'<circle class="ping" r="13"/><circle fill="currentColor" r="4"/>');
 const wave=t=>path('M0 '+t+'h46l5 -5 5 5h20l5 8 8 -33 8 45 7 -20h18l6 -6 6 6h46');
 const pod='<rect x="-13" y="-25" width="26" height="50" rx="10" fill="#10354d"/>'+
  '<rect x="-9" y="-20" width="18" height="32" rx="7" fill="#29607b"/>'+
  circle(0,-10,4)+path('M-6 7V2Q0 -5 6 2V7M-4 18H4');
 const pods=Array.from({length:12},(_,i)=>group(90+i%6*42,48+65*Math.floor(i/6),pod)).join('');
 let art='';
 if(index===0||index>=5){
  art=pods+path('M354 14V146')+group(401,80,wave(0));
  art+=index===0?warm(ping(490,55)+path('M401 109H581')):index===5?warm(path('M410 114H571')):ping(490,55);
 }else if(index===1){
  art=group(492,80,'<g transform="scale(2.15)">'+pod+'</g>')+
   path('M82 99H184L228 61H333L383 99H463M82 107H187L231 69H330L380 107H463')+
   warm('<path class="flux" d="M82 103H186L230 65H331L381 103H463"/>'+ping(281,65)+wave(42))
 }else if(index===2){
  art=path('M54 144Q170 82 311 148 M129 117L152 75L173 114 M107 52Q134 120 202 86Z M152 69L168 36')+
   warm(ping(168,36))+path('M207 31Q235 49 220 79M229 17Q266 43 245 81')+
   group(392,56,path('M0 13H31L46 0H107L137 14L110 29H42L31 23H0Z M62 0V29M79 0V29 M32 9V-7H47V0'))+
   '<path class="flux" d="M260 52L390 72"/>'+warm(ping(536,70))
 }else{
  art=group(74,83,wave(0))+group(382,83,warm(wave(0)))+circle(318,80,40)+circle(318,80,33)+
   (index===3?warm(path('M298 80H338M324 65L339 80L324 95')):warm(path('M338 80H298M312 65L297 80L312 95')))+
   ping(163,58)+warm(ping(471,58))
 }
 return '<svg viewBox="0 0 640 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">'+art+'</svg>'
}

function showTransmission(index){
 const [channel,title,left,right,first,second,mission]=transmissions[index];
 const ending=index>=acts.length;
 $('channel').textContent=channel;
 $('chapterNumber').textContent=ending?'Эпилог':'Глава '+pad(index+1)+'  /  '+acts[index];
 $('signalTitle').textContent=title;
 $('telemetry').innerHTML=transmissionArt(index);
 $('readout').textContent=left;
 $('signal').textContent=right;
 $('firstLine').textContent=first;
 $('secondLine').textContent=second;
 $('mission').textContent=mission;
 if(ending&&links()===4)$('mission').textContent+=' Из четырёх капсул приходит один ответ. Три удара, пауза, ещё два. Наш старый знак «Я здесь».';
 else if(!ending&&feature())$('mission').textContent+=' '+devices[feature()][1];
 $('continueStory').textContent=ending?'К итогам':s.turn||s.end?'Вернуться в отсек':'Войти в отсек →';
 $('transmission').showModal();
 $('transmission').scrollTop=0;
 audio.play(ending&&links()===4?'answer':'radio')
}
function chapterStart(){
 if(story()&&!practice&&level%4===0)showTransmission(level/4)
}
$('subtitle').onclick=()=>{if(story()&&!busy)showTransmission(Math.floor(level/4))};
