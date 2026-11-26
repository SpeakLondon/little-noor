"use strict";
/* Start-up: streak, daily goals, coins earned while away, home screen */
touchStreak();ensureDaily();
const awayMs=Date.now()-S.city.last,awayCoins=cityTick();
if(storyFirst())openStory(0);else openCity();
checkBadges();
if(awayMs>120000&&awayCoins>=1)toast('🕋','Welcome back!','Pilgrims visited while you were away: +'+fmt(awayCoins)+' coins');
setInterval(()=>{cityTick();if($('#city').classList.contains('active'))cityHud();else if($('#hajj').classList.contains('active'))hajjHud()},1000);
setInterval(save,10000);
$('#feat').onclick=()=>{sfx.pick();openCity()};
$('#cBack').onclick=goHome;
document.addEventListener('contextmenu',e=>e.preventDefault());
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
