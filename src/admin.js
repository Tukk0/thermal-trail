// Included only in the standalone test build.
const packButtons=document.querySelectorAll('#packs button');
let selectedPack='campaign';
function entryHeat(kind,n){
 if(kind!=='campaign')return collections[kind][n].heat;
 return $('entry').value==='min'?needs[n]:$('entry').value==='logs'?storyNeeds[n]:100
}
function showPack(kind){
 selectedPack=kind;
 for(const b of packButtons)b.setAttribute('aria-pressed',String(b.dataset.pack===kind));
 $('entryOptions').hidden=kind!=='campaign';
 $('jumpList').innerHTML=collections[kind].map((room,i)=>
  '<button data-jump="'+i+'"'+(playing&&mode===kind&&level===i?' aria-current="step"':'')+'>'+
  '<b>'+pad(i+1)+'</b>'+room.name+'<small>'+entryHeat(kind,i)+'%'+(room.coop?' / '+room.second+'%':'')+'</small></button>'
 ).join('')
}
function openAdmin(){
 if(busy||$('admin').open)return;
 showPack(playing?mode:document.body.dataset.view==='special'?'special':selectedPack);
 $('admin').showModal();
 $('admin').scrollTop=0
}
function jumpTo(kind,n){
 if(busy||!collections[kind]?.[n])return;
 if($('admin').open)$('admin').close();
 openRoom(kind,n,true,entryHeat(kind,n))
}
$('adminBtn').onclick=openAdmin;
for(const b of packButtons)b.onclick=()=>showPack(b.dataset.pack);
$('entry').onchange=()=>showPack('campaign');
$('jumpList').onclick=e=>{
 const b=e.target.closest('button[data-jump]');
 if(b)jumpTo(selectedPack,Number(b.dataset.jump))
};
