"use strict";
/* Start-up: streak, daily goals, coins earned while away, home screen */
backupSave();touchStreak();ensureDaily();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const awayMs=Date.now()-S.city.last,awayCoins=cityTick();
openCity();      // new players meet Noor in the city; the story is told through quests
checkBadges();
if(awayMs>120000&&awayCoins>=1)toast('🕋','Welcome back!','Pilgrims visited while you were away: +'+fmt(awayCoins)+' coins');
setInterval(()=>{cityTick();if($('#city').classList.contains('active'))cityHud();else if($('#hajj').classList.contains('active'))hajjHud();else if($('#serve').classList.contains('active'))svHud()},1000);
setInterval(save,10000);
morningGift();
setInterval(backupSave,600000);
if(saveFrom==='backup')setTimeout(()=>toast('💾','Your game was restored','The last save could not be read, so a backup was used'),1500);
$('#feat').onclick=()=>{sfx.pick();openCity()};
$('#cBack').onclick=goHome;
document.addEventListener('contextmenu',e=>e.preventDefault());
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
