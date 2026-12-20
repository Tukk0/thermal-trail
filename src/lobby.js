function showHome(view='home'){
 if(busy)return;
 playing=false;practice=false;delete document.body.dataset.test;clearUI();
 document.body.dataset.view=view;
 document.body.dataset.act='0';
 $('game').hidden=true;$('lobby').hidden=false;
 $('choices').hidden=view!=='home';$('specials').hidden=view!=='special';
 document.title='Тепловой след · '+(view==='home'?'Главное меню':'Особые уровни');
 const campaign=readSave('campaign'),n=Array.isArray(campaign?.run)&&levels[campaign.run.length]?campaign.run.length:0;
 const completed=kind=>collections[kind].filter((_,i)=>sideRecord(kind,i)).length;
 $('campaignInfo').textContent=campaign?.state?(n===levels.length-1&&campaign.state.end==='win'?'Кампания завершена · Итоги':'Продолжить · '+pad(n+1)+' / '+levels.length+' · '+levels[n].name):'Операция «Маяк» · 20 отсеков';
 $('trainingInfo').textContent='Пройдено '+completed('training')+' из '+lessons.length;
 $('specialInfo').textContent='Пройдено '+completed('special')+' из '+challenges.length;
 $('teamInfo').textContent='Одна клавиатура · '+completed('coop')+' из '+partners.length;
 $('echoInfo').textContent='Архив запусков · '+completed('echo')+' из '+echoes.length;
 $('resumeNote').textContent=savedOK?'':'Сохранение недоступно. Прогресс останется только до закрытия страницы.';
 if(view==='special'){
  $('missions').innerHTML=challenges.map((a,i)=>{
   const best=sideRecord('special',i),state=readSave('special',i)?.state;
   const progress=state&&!state.end&&state.turn?'Ход '+state.turn:best?'✓ '+best.heat+'%':'';
   return '<button data-id="'+i+'"><span class="num">'+pad(i+1)+'</span><span><b>'+a.name+'</b><small>'+a.label+'</small></span><em>'+progress+'</em></button>'
  }).join('')
 }
}
$('startCampaign').onclick=()=>openRoom('campaign');
$('training').onclick=()=>{
 const next=lessons.findIndex((a,i)=>!sideRecord('training',i));
 openRoom('training',next<0?0:next);
};
$('challenge').onclick=()=>showHome('special');
$('missions').onclick=e=>{
 const b=e.target.closest('button[data-id]');
 if(b)openRoom('special',Number(b.dataset.id))
};
$('returnHome').onclick=$('homeBtn').onclick=()=>showHome();
$('leaveRoom').onclick=()=>showHome(mode==='special'?'special':'home');
