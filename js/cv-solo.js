"use strict";
/* The caravan as a game of its own (caravan.html): its own save, coins, camel upgrades and rank.
   Fills in the few things caravan.js normally takes from the Makkah city. */
const camelFig=(x,y)=>`<g fill="#B98A52" stroke="#B98A52"><path d="M${x-5} ${y-5}v6M${x-2} ${y-5}v6M${x+3} ${y-5}v6M${x+6} ${y-5}v6" stroke-width="1.5" fill="none"/><ellipse cx="${x}" cy="${y-7}" rx="7.5" ry="3.6" stroke="none"/><path d="M${x-4} ${y-9}q3.5-6 7 0z" stroke="none"/><path d="M${x+6} ${y-8}q3-1 3.5-7" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="${x+10.5}" cy="${y-15}" rx="2.6" ry="1.6" stroke="none"/></g>`;
const fdur=ms=>{const sc=Math.max(0,Math.ceil(ms/1000));if(sc<60)return sc+'s';const m=Math.ceil(ms/60000),h=Math.floor(m/60);return h?h+'h '+(m%60)+'m':m+'m'};
const SOLO_MAX=10;
const soloCamel=()=>{const g=S.city.g;g.cv=g.cv&&g.cv.t==='camel'?g.cv:{t:'camel',lv:1};return g.cv};
const soloRank=()=>Math.min(5,1+Math.floor(((S.city.car&&S.city.car.done)||0)/2));
const soloUpCost=lv=>Math.round(150*Math.pow(lv,1.6));
function cityStats(){return{rate:.3+.25*(soloRank()-1)+.05*soloCamel().lv}}
function openCity(){cv={st:'pick'};caravanRender()}       // "back" from the route list stays in the caravan game

function soloBar(){
  const bar=$('#cvSolo');if(!bar)return;
  const c=S.city,cm=soloCamel(),rk=soloRank(),done=(c.car&&c.car.done)||0,show=cv.st==='pick';
  bar.hidden=!show;$('#cvBack').style.visibility=show?'hidden':'';
  if(!show)return;
  const next=ROUTES.find(r=>r.need>rk),left=next?(next.need-1)*2-done:0,cost=soloUpCost(cm.lv);
  bar.innerHTML=`<div class="svrow"><span class="svic"><svg viewBox="-16 -22 34 28">${camelFig(0,0)}</svg></span><span class="svtx"><b>Camels level ${cm.lv}</b><small>They carry ${10+2*cm.lv}</small></span>`+
    (cm.lv<SOLO_MAX?`<button class="btn sm${c.coins<cost?' poor':''}" id="cvUp">Upgrade<small>${fmt(cost)} coins</small></button>`:'<em>Strongest!</em>')+`</div>`+
    `<div class="svrow"><span class="svic">⭐</span><span class="svtx"><b>Caravan rank ${rk}</b><small>${next?`${left} more journey${left===1?'':'s'} to open ${next.n}`:'Every road is open'}</small></span></div>`;
  const up=$('#cvUp');if(up)up.onclick=()=>{const k=soloUpCost(cm.lv);if(c.coins<k){sfx.nope();return}c.coins-=k;cm.lv++;sfx.win();save();toast('🐪','Stronger camels','They can carry '+(10+2*cm.lv)+' now');caravanRender()};
}
/* route locks follow the caravan rank instead of the Kaaba level */
const soloRender=caravanRender;
caravanRender=function(){S.city.haram=soloRank();soloRender();soloBar()};

/* no long rest between journeys here, and cloth (for the kiswa) becomes coins */
const soloDone=CVX.onDone;
CVX.onDone=(j,full)=>{
  if(soloDone)soloDone(j,full);
  const car=cvCar();car.next=0;
  if(j.gotCloth){j.gotCloth=false;j.rew+=60;S.city.coins+=60;j.homeTxt=(j.homeTxt?j.homeTxt+'<br>':'')+'The cloth you brought home sold for 60 coins.'}
  car.cloth=0;
  if(full&&soloRank()>(j.rank0||1))setTimeout(()=>toast('⭐','Caravan rank '+soloRank(),'A new road may be open'),600);
};
const soloStart=cvStartPack;
cvStartPack=function(route){soloStart(route);cv.rank0=soloRank()};

backupSave();soloCamel();
show('caravan');cur={game:'caravan'};cv={st:'pick'};caravanRender();cleanup=save;
setInterval(save,10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
document.addEventListener('contextmenu',e=>e.preventDefault());
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
