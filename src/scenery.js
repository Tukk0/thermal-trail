// Fixed scenery is assembled once per chapter. Interactive objects remain on the board.
const machinery=[[],['pipeCase','valveCase'],['rackCase','dishCase'],['coilCase','fanCase'],['heatCase','boilerCase']];
function equipment(i){
 const sector=Math.floor(level/4);
 if(!story()||!sector)return use('crate')+use('edging');
 const model=machinery[sector][(X(i)+Y(i)*3+level)%4===0?1:0];
 return sector===1&&model==='pipeCase'&&map[i+1]==='#'?turn(1,use(model)):use(model)
}
function panorama(act){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const rotate=(deg,body)=>'<g transform="rotate('+deg+')">'+body+'</g>';
 const group=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>';
 const rim=(r,color,w,dash='none')=>'<circle r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const tube=(d,size)=>[['#010711',size+12],['#365269',size],['#162838',size-5],['#273e51',size*.61],['#101c2c',size*.41]].map(([c,w])=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>').join('');
 const glow='<circle r="320" fill="url(#sectorLight)"/>';
 const truss='<path d="M-89 670L0 0 89 670M-71 540L56 435 -44 325 31 230 -18 134 8 68M71 540L-56 435 44 325 -31 230 18 134 -8 68" stroke="#28425e" stroke-width="10" fill="none"/>';
 const frame='<path d="M-10 0H120L160 40H510M1600 880H1480L1420 820H1090" stroke="#243445" stroke-width="20" fill="none"/>';
 let scene='';
 if(act===0){
  // Glacier edge and the observation windows of the cryobank.
  scene=group(66,475,glow)+
   '<path d="M0 653L100 514 123 554 191 465 260 555 413 483 480 930H0Z" fill="#133553"/>'+
   '<path d="M0 653L100 514 52 618 96 586 28 699ZM123 554L191 465 143 578 176 545 100 670Z" fill="#5698b9"/>'+
   '<path d="M0 0V314L24 278 38 172 65 270 81 163 120 224 146 112 173 202 203 135 229 173 274 30 380 73 500 0Z" fill="#163149"/>'+
   repeat(17,i=>group(i*17,-10,'<path d="M0 0L7 '+(85+(i*113)%196)+' 25 0Z" fill="url(#icicle)"/>'))+
   group(1540,428,glow+'<rect x="-105" y="-330" width="218" height="660" rx="90" stroke="#213a54" stroke-width="28" fill="#0c253e"/><rect x="-73" y="-280" width="148" height="440" rx="70" fill="url(#icicle)"/><ellipse cy="-114" rx="49" ry="70" fill="#142b44"/><path d="M-71 90V-28Q0 -68 71 -28V90Z" fill="#142b44"/><path d="M-44 236H43" stroke="currentColor" stroke-width="6"/>')
 }else if(act===1){
  scene=group(42,580,glow)+repeat(4,i=>tube('M'+(26+i*59)+' -40V'+(150+i*109)+'q0 70 70 70H630',40))+
   tube('M1430 -20V280Q1430 380 1520 380H1650',90)+tube('M1500 960V615Q1500 490 1630 490',74)+
   group(91,369,rim(67,'#061725',26)+rim(67,'#488c8d',10)+repeat(8,i=>rotate(i*45,'<path d="M0 0V67" stroke="#40777e" stroke-width="7"/>'))+rim(11,'#102733',13))+
   '<path d="M0 565Q130 579 345 555T920 560T1600 558V920H0Z" fill="url(#flood)"/>'+
   '<g class="waves">'+repeat(105,i=>'<path d="M'+(i*251%1670-60)+' '+(571+i*137%330)+' q23 -6 '+(12+i*43%118)+' -3" fill="none" stroke="#72eada" opacity="'+(.09+i%5*.05)+'" stroke-width="3"/>')+'</g>'
 }else if(act===2){
  scene=group(1521,235,glow+'<circle r="125" fill="url(#comet)"/>'+rotate(-21,'<ellipse rx="227" ry="17" stroke="#6e89ca" stroke-width="9" fill="none"/>'))+
   group(105,417,truss+rotate(31,'<path d="M-124 -63Q0 130 124 -63Z" stroke="#577495" stroke-width="8" fill="#25395d"/><path d="M-100 -64L0 -156L100 -64M0 -156V24" stroke="#6984a6" stroke-width="7" fill="none"/><circle cy="-156" r="9" fill="currentColor"/>'+
   repeat(4,i=>'<path class="radioArc" style="animation-delay:-'+i+'s" d="M-'+(24+i*24)+' '+(-177-i*21)+'q'+(24+i*24)+' -27 '+(48+i*48)+' 0" fill="none" stroke="currentColor" stroke-width="3"/>')))+
   group(1505,635,truss+'<path d="M0 0V-180" stroke="#48618c" stroke-width="9"/><circle cy="-184" r="6" fill="#ff796e" class="lamp"/>')
 }else if(act===3){
  const rotor=glow+rim(260,'#19263e',86)+rim(301,'#607596',5)+rim(228,'#47316b',22)+
   '<g class="rotor">'+rim(266,'#705a90',49,'3 20')+rim(241,'#ba99fa',8,'88 40')+
   repeat(12,i=>rotate(i*30,'<path d="M-20 -234L-48 -113 0 -95 14 -234Z" fill="#292744" stroke="#45395d" stroke-width="4"/>'))+'</g>'+
   rim(101,'#9073ad',9)+rim(80,'#3a2a59',36)+rim(57,'#c6a9ff',3);
  scene=group(-66,408,rotor)+group(1710,620,rotor)+tube('M-25 764H112L195 856H500',28)
 }else{
  const columns=repeat(3,i=>group(i*81,0,'<rect x="-20" width="65" height="920" fill="url(#rod)"/>'+
   repeat(7,j=>group(-25,j*156,'<path d="M0 0H75V33H0Z" fill="#2c1e2b" stroke="#764439" stroke-width="5"/><path d="M21 16H54" stroke="#f99c5a" stroke-width="5"/>'))));
  scene=group(16,0,columns)+group(1411,0,columns)+group(69,493,glow+rim(170,'#411f26',76)+rim(171,'#935132',52,'12 15')+rim(130,'#ffa356',7)+
   '<circle r="117" fill="url(#fusion)" class="corePulse"/>'+rim(89,'#ffb363',3))+
   repeat(65,i=>'<circle class="ember" style="animation-delay:-'+i*.21+'s" cx="'+(i*139%1600)+'" cy="'+(390+i*267%580)+'" r="'+(1+i%3)+'" fill="#ffad61"/>')
 }
 return '<svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs>'+
  '<radialGradient id="sectorLight"><stop stop-color="currentColor" stop-opacity=".58"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="comet" cx=".2" cy=".2" r=".92"><stop stop-color="#c1d9ff"/><stop offset=".47" stop-color="#687dbc"/><stop offset="1" stop-color="#101732"/></radialGradient>'+
  '<linearGradient id="icicle" x2=".92" y2=".24"><stop stop-color="#132e45"/><stop offset=".75" stop-color="#39728e"/><stop offset="1" stop-color="#9adcf9"/></linearGradient>'+
  '<linearGradient id="flood" x2="0" y2="1"><stop stop-color="#32888b"/><stop offset=".12" stop-color="#0d4c58"/><stop offset="1" stop-color="#031828"/></linearGradient>'+
  '<linearGradient id="rod"><stop stop-color="#1b101e"/><stop offset=".46" stop-color="#9a4227"/><stop offset=".58" stop-color="#e47734"/><stop offset="1" stop-color="#321827"/></linearGradient>'+
  '<radialGradient id="fusion"><stop stop-color="#fff5c3"/><stop offset=".22" stop-color="#ffce6b"/><stop offset=".7" stop-color="#e64d27"/><stop offset="1" stop-color="#461627"/></radialGradient>'+
  '</defs>'+scene+frame+'</svg>'
}
let lastVista=-1;
function setScenery(){
 const act=story()?Math.floor(level/4):area.coop?1:area.echo?3:-1;
 if(lastVista===act)return;
 $('vista').innerHTML=act<0?'':panorama(act);
 lastVista=act
}
