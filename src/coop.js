// Q is the second suit. Both players commit a command before time advances.
const partners=[
 {id:'twins',name:'Два сигнала',label:'Встреча',heat:90,second:90,
  goal:'Дойдите вдвоём до жёлтого шлюза. Внутри можно бесплатно ждать напарника.',
  help:'Нажмите D и → по одному разу, в любом порядке. Когда оба выберут действие, костюмы сделают шаг.',
  line:'Станция будит сразу два костюма. В наушниках звучит мой голос. «Скажи, у тебя на стекле тоже трещина слева?»',
  grid:['########','########','#P...###','###...E#','###.#.##','#Q....##','########','########']},
 {id:'hand',name:'Рука помощи',label:'Обмен теплом',heat:100,second:60,
  goal:'У второго костюма мало тепла. Передайте ему 20%, пока стоите рядом.',
  help:'Игрок 1 нажимает E, игрок 2 идёт вправо. Передача заменяет шаг. Держите в запасе ещё 10% на выход.',
  line:'Я передаю часть тепла. Левое запястье покалывает у нас обоих. Даже шрам один на двоих.',
  grid:['########','########','#P....##','#Q.##.E#','##.....#','########','########','########']},
 {id:'relay',name:'Подержи дверь',label:'Плита А',heat:90,second:100,
  goal:'Встаньте на круглую плиту А, чтобы пропустить напарника через ворота А к общей карте.',
  help:'Плита работает уже в момент шага. Подождите на ней, если второй костюм ещё в пути.',
  line:'У двери оба говорим «После тебя». Смеёмся одновременно. Второй раз смеюсь только я.',
  grid:['########','#P.a...#','######.#','#####.E#','#####.##','#Q..1K##','########','########']},
 {id:'phase',name:'Противофаза',label:'Два лазера',heat:90,second:90,
  goal:'Подберите синюю карту и пройдите лазеры. Бирюзовый пунктир пропускает на ближайшем ходу.',
  help:'Проверьте лучи перед командой. Для ожидания нажмите Q или Enter. На самом луче останавливаться опасно.',
  line:'Мы считаем вспышки. На третьей я сбиваюсь. Напарник продолжает счёт, и впервые я слышу, как звучит мой голос со стороны.',
  grid:['########','########','#P.X.K##','#####..#','#####.E#','#Q.x..##','########','########']},
 {id:'divert',name:'На приманку',label:'Ложный сигнал',heat:100,second:90,
  goal:'Нажмите на пульт с волнами. Часовой полетит к розовому ромбу, освобождая проход к карте.',
  help:'Пока один костюм стоит на пульте, ромб удерживает дрона. Отпустите пульт, когда напарник пройдёт пост.',
  line:'На пульте два поля для подписи. Я ставлю семёрку. В соседнем поле появляется такая же, только с поперечной чертой.',
  grid:['########','#P.t..C#','######.#','####!#E#','#Q..DK.#','########','########','########']},
 {id:'ferry',name:'Переправа',label:'Эстафета',heat:100,second:100,
  goal:'По очереди откройте А и Б. Синяя карта нужна обоим, забрать её может любой.',
  help:'Первый костюм открывает А для второго. Пройдя через А, второй добирается до плиты Б.',
  line:'«Останешься у двери?» — «Да». Датчик показывает, что у нас обоих подскочило давление. В прошлый раз дверь захлопнулась.',
  grid:['########','#K.E####','#2#..b##','#.###.##','#a###1##','#.###.##','#P###Q##','########']},
 {id:'supply',name:'Последний бак',label:'Общий запас',heat:70,second:100,
  goal:'Доберитесь до развилки, поделитесь теплом и решите, кому достанется единственная канистра.',
  help:'Встретьтесь у соединения коридоров. Передать 20% можно с соседней клетки, если у отправителя не меньше 40%.',
  line:'На канистре нацарапаны две звезды. Я помню, как рисую первую. Напарник помнит, как сестра дорисовывает вторую.',
  grid:['########','####K..#','#P...#.#','##..##E#','##Q.C..#','########','########','########']},
 {id:'watch',name:'Смена караула',label:'Карта за постом',heat:100,second:100,
  goal:'Откройте проход к пульту, затем уведите часового от карты. Следите за теплом обоих костюмов.',
  help:'Игрок 2 удерживает А. Игрок 1 проходит за ворота и включает ромб. Перед уходом дождитесь безопасного расстояния.',
  line:'Из криобанка приходит запрос на обратную запись. Источник один. В очереди два ответа. Оба начинаются словом «Я».',
  grid:['########','#..C1.P#','#.#t####','#.######','#E#!####','#.KD.aQ#','########','########']},
 {id:'crossing',name:'Крест-накрест',label:'Две блокировки',heat:100,second:100,
  goal:'Согласуйте открытие обеих дверей и пересеките лучи. Дойти до шлюза нужно с теплом.',
  help:'Сначала игрок 2 открывает Б. За воротами Б есть плита А. Лучи меняют фазу после каждого общего хода.',
  line:'«Если запишут только одного из нас, кто вернётся домой?» Я смотрю на два разных маршрута на стекле. Провожу между ними линию.',
  grid:['########','########','#QbX1K##','#####.##','#####.E#','######x#','#P.2.aC#','########']},
 {id:'confluence',name:'Общая память',label:'Последняя смена',heat:100,second:30,
  goal:'Поделитесь теплом, откройте А и отвлеките дрона. Доставьте обе копии памяти к шлюзу.',
  help:'Передайте тепло у старта. Второй костюм открывает проход к пульту. Держите сигнал, пока напарник не заберёт карту.',
  line:'На экране два файла. Система просит выбрать, какой сохранить. Мы нажимаем одновременно. В капсуле семь открываются глаза. Я помню обе дороги.',
  grid:['########','###.aQP#','###C##C#','###.##1#','###D!#t#','###K##.#','###.E..#','########']}
].map(a=>({...a,coop:true,noLure:true,chapter:1,kind:'guard',route:a.grid.join('').includes('D')?[a.grid.join('').indexOf('D')]:[]}));
const GIVE=20;
const teamStart=()=>({...suit(area.heat),q:map.indexOf('Q'),heat2:area.second,gain2:0});
const teamPos=u=>[u.p,u.q];
const teamHeat=u=>[u.heat,u.heat2];
function teamMoves(u,j){
 const who=teamPos(u),p=who[j],h=teamHeat(u);
 if(p===exit)return [0];
 const list=near(p).filter(i=>i!==u.d).map(i=>i-p);
 list.push(0);
 if(who[1-j]!==exit&&dist(u.p,u.q)===1&&h[j]>=40&&h[1-j]<=80)list.push(GIVE);
 return list
}
function teamProblem(u,cmd,to){
 if(cmd[0]===GIVE&&cmd[1]===GIVE)return 'double';
 if(to[0]===to[1]&&to[0]!==exit||to[0]===u.q&&to[1]===u.p&&u.p!==u.q)return 'collision';
 for(let j=0;j<2;j++){
  const c=map[to[j]];
  if((c==='1'||c==='2')&&cmd[j]!==0&&map[to[1-j]]!==(c==='1'?'a':'b'))return c;
 }
 if(!u.access&&to.includes(exit)&&!to.includes(key))return 'key';
 return ''
}
const teamTarget=(p,cmd)=>cmd===GIVE?p:p+cmd;
function teamStep(u,cmd){
 const from=teamPos(u),to=from.map((p,j)=>teamTarget(p,cmd[j]));
 const problem=teamProblem(u,cmd,to);
 if(problem)return {problem};
 const h=teamHeat(u),gain=[0,0],turn=u.turn+1;
 let taken=u.taken;
 for(let j=0;j<2;j++){
  if(from[j]===exit)continue;
  h[j]+=(cmd[1-j]===GIVE?20:cmd[j]===GIVE?-20:0)-10;
  if(full(u,to[j])){
   taken|=1<<cans.indexOf(to[j]);
   gain[j]=Math.min(60,100-h[j]);
   h[j]+=gain[j]
  }
 }
 const t={...u,p:to[0],q:to[1],turn,taken,heat:h[0],heat2:h[1],gain:gain[0],gain2:gain[1],
  access:u.access||to.includes(key),last:cmd,reason:'',victim:-1};
 // Simultaneous prints have equal age. Suit 1 wins ties, as with captures.
 t.trail=u.trail.filter(v=>!from.includes(v.i)&&!to.includes(v.i));
 for(let j=1;j>=0;j--)if(!to.includes(from[j]))t.trail.unshift({i:from[j],life:4,dir:cmd[j],owner:j});
 if(u.d>=0){
  const beacon=map.indexOf('!'),ns=near(u.d);
  const target=to.find(p=>p!==exit&&ns.includes(p));
  const trace=t.trail.find(v=>ns.includes(v.i));
  if(beacon>=0&&to.includes(map.indexOf('t'))&&dist(u.d,beacon)<=1){t.d=beacon;t.reason='beacon'}
  else if(target!=null){t.d=target;t.reason='capture'}
  else if(trace){t.d=trace.i;t.reason='track'}
  else t.d=patrol[u.d]
 }
 t.trail=t.trail.filter(v=>v.life>1).map(v=>({...v,life:v.life-1}));
 for(let j=0;j<2;j++){
  if(to[j]===exit&&h[j]>0)continue;
  t.end=h[j]<=0?'cold':laser(to[j],turn,t)?'laser':to[j]===t.d?'caught':'';
  if(t.end){t.victim=j;return t}
 }
 if(to.every(p=>p===exit))t.end='win';
 return t
}
// Search pairs of commands. A suit already in the airlock no longer pays heat.
function teamPlan(start){
 const bins=[],seen=new Set();
 let lo=Infinity,hi=0;
 function add(u,path){
  const [a,b]=teamPos(u).map(i=>moves[i][exit]);
  const stock=u.heat+u.heat2+60*cans.filter(i=>full(u,i)).length;
  if(stock<(a+b+2)*10)return;
  const f=path.length*2+a+b;
  (bins[f]??=[]).push([u,path]);lo=Math.min(lo,f);hi=Math.max(hi,f)
 }
 add(start,[]);
 while(lo<=hi){
  const node=bins[lo]?.pop();
  if(!node){lo++;continue}
  const [u,path]=node;
  const k=[u.p,u.q,u.heat,u.heat2,u.turn%2,u.taken,+u.access,u.d];
  if(u.d>=0)for(const v of u.trail)k.push(v.i*4+v.life);
  const id=k.join(',');
  if(seen.has(id))continue;
  seen.add(id);
  const one=teamMoves(u,0),two=teamMoves(u,1);
  for(const a of one)for(const b of two){
   const cmd=[a,b],v=teamStep(u,cmd);
   if(v.end==='win')return [...path,cmd];
   if(!v.end&&!v.problem)add(v,[...path,cmd])
  }
 }
 return null
}
