"use strict";
/* Caravan journeys: pack water and food, travel an old route stop by stop, learn about each place */
const ROUTES=[
  {id:'taif',n:"Ta'if",sub:'A short trip into the mountains',need:1,k:1,cloth:0,stops:[
    {n:'The mountain road',fact:"The road to Ta'if climbs high into the mountains, where the air is cooler than in Makkah.",q:'What is the air like high in the mountains?',a:'Cooler',o:['Hotter','Full of sand','Just the same']},
    {n:"Ta'if",fact:"Ta'if is a green town in the mountains near Makkah. It is famous for its roses and its fruit.",q:"What is Ta'if famous for?",a:'Roses and fruit',o:['Snow and ice','Big ships','Tall towers']}]},
  {id:'yemen',n:'Yemen',sub:'The winter journey to the south',need:1,k:1.6,cloth:1,stops:[
    {n:'The southern road',fact:"Long ago the people of Makkah sent two big caravans each year: in winter to Yemen and in summer to Sham. The Qur'an speaks of these journeys in Surah Quraysh.",q:'Where did the winter caravan go?',a:'Yemen',o:['Sham','Egypt','Iraq']},
    {n:'Najran',fact:'Najran is an old oasis town on the road between Makkah and Yemen. Caravans rested here and filled their water skins.',q:'What did caravans do in Najran?',a:'Rest and take water',o:['Build ships','Climb snowy peaks','Catch fish']},
    {n:"Sana'a",fact:"Sana'a is one of the oldest cities in the world. Its tall houses are decorated with white patterns. Fine striped cloth was woven in Yemen.",q:'What was woven in Yemen?',a:'Fine striped cloth',o:['Paper','Glass','Carpets of grass']}]},
  {id:'sham',n:'Damascus',sub:'The summer journey to the north',need:2,k:2.2,cloth:1,stops:[
    {n:'Madinah',fact:"Madinah is the city of the Prophet ﷺ. His mosque, al-Masjid an-Nabawi, is there.",q:'Which mosque is in Madinah?',a:"The Prophet's Mosque",o:['The Umayyad Mosque','Al-Aqsa Mosque','The Blue Mosque']},
    {n:'Tabuk',fact:'Tabuk lies in the north of Arabia, on the old road to Sham. Travellers stopped at its spring.',q:'Where is Tabuk?',a:'In the north of Arabia',o:['In the south of Arabia','In Egypt','In Yemen']},
    {n:'Damascus',fact:'Damascus is one of the oldest cities in the world. Its great Umayyad Mosque was built about 1,300 years ago.',q:'Which famous mosque is in Damascus?',a:'The Umayyad Mosque',o:["The Prophet's Mosque",'Masjid al-Haram','The Blue Mosque']}]},
  {id:'egypt',n:'Cairo',sub:'Across the Sinai to Egypt',need:3,k:2.8,cloth:1,stops:[
    {n:'Yanbu',fact:'Yanbu is a port on the Red Sea. Ships and caravans met here.',q:'On which sea is Yanbu?',a:'The Red Sea',o:['The Black Sea','The Dead Sea','The North Sea']},
    {n:'Aqaba',fact:'At Aqaba the road turns west and crosses the Sinai desert towards Egypt.',q:'Which desert lies between Aqaba and Egypt?',a:'The Sinai',o:['The Gobi','The Kalahari','The Empty Quarter']},
    {n:'Cairo',fact:'Cairo lies on the river Nile. For hundreds of years the kiswa of the Kaaba was made in Egypt and carried to Makkah with the pilgrim caravan.',q:'Which river flows through Cairo?',a:'The Nile',o:['The Tigris','The Euphrates','The Jordan']}]},
  {id:'iraq',n:'Baghdad',sub:"Along Zubaydah's road",need:4,k:3.4,cloth:1,stops:[
    {n:"Zubaydah's road",fact:'This road is named after Zubaydah, the wife of the caliph Harun al-Rashid. She had wells and water pools built along it for the pilgrims.',q:'What did Zubaydah have built along the road?',a:'Wells and water pools',o:['Tall towers','Bridges of gold','Harbours']},
    {n:'Kufa',fact:'Kufa is an old city in Iraq. Kufic, an early style of Arabic writing, is named after it.',q:'What is named after Kufa?',a:'A style of Arabic writing',o:['A kind of camel','A sweet fruit','A mountain']},
    {n:'Baghdad',fact:'Baghdad lies on the river Tigris. In Abbasid times it was famous for its scholars and its libraries.',q:'Which river flows through Baghdad?',a:'The Tigris',o:['The Nile','The Jordan','The Indus']}]}
];
/* small pictures for the story cards on the road */
const CVIC={
  sun:`<svg viewBox="0 0 40 40"><g stroke="#23233A" stroke-width="2.5" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M8 32l3.5-3.5M28.5 11.5L32 8"/></g><circle cx="20" cy="20" r="8.5" fill="#F5C24C" stroke="#23233A" stroke-width="2.5"/></svg>`,
  storm:`<svg viewBox="0 0 40 40"><g fill="none" stroke="#23233A" stroke-width="2.8" stroke-linecap="round"><path d="M5 14h20a5 5 0 1 0-5-5"/><path d="M5 22h27a5 5 0 1 1-5 5"/><path d="M8 30h12"/></g></svg>`,
  people:`<svg viewBox="0 0 40 40"><g stroke="#23233A" stroke-width="2.5"><path d="M7 36c0-9 3-13 7-13s7 4 7 13z" fill="#F4937C"/><circle cx="14" cy="15" r="5" fill="#E8C49A"/><path d="M19 36c0-9 3-13 7-13s7 4 7 13z" fill="#6E7FD6"/><circle cx="26" cy="15" r="5" fill="#E8C49A"/></g></svg>`,
  well:`<svg viewBox="0 0 40 40"><g stroke="#23233A" stroke-width="2.5" stroke-linejoin="round"><path d="M8 20h24v14H8z" fill="#E8C49A"/><path d="M6 20h28" fill="none"/><path d="M11 20V8h18v12" fill="none"/><path d="M7 9l13-5 13 5z" fill="#F4937C"/><path d="M20 12v6" fill="none"/></g><path d="M11 27h18" stroke="#6E7FD6" stroke-width="3"/></svg>`,
  road:`<svg viewBox="0 0 40 40"><path d="M16 4h8l10 32H6z" fill="#FBEACB" stroke="#23233A" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 8v4M20 17v5M20 27v6" stroke="#23233A" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  pin:`<svg viewBox="0 0 40 40"><path d="M20 37s-11-11-11-20a11 11 0 0 1 22 0c0 9-11 20-11 20z" fill="#F4937C" stroke="#23233A" stroke-width="2.5"/><circle cx="20" cy="17" r="4.5" fill="#FFF7EA" stroke="#23233A" stroke-width="2.5"/></svg>`,
  ask:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#6E7FD6" stroke="#23233A" stroke-width="2.5"/><path d="M15 15a5 5 0 1 1 7 4.5c-1.500000.700000-2 1.500000-2 3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="28" r="2" fill="#fff"/></svg>`
};
const CVEV_IC=['sun','storm','people','well','road'];
const CVEV=[
  {t:'The sun is very hot today.',o:[['Travel by night','1 extra food',{f:1}],['Travel by day','1 extra water',{w:1}]]},
  {t:'A sandstorm is coming.',o:[['Wait in the tents','1 extra food',{f:1}],['Go the long way round','1 extra water',{w:1}]]},
  {t:'You meet travellers who are thirsty.',o:[['Share your water','1 water, a bigger reward',{w:1,b:1}],['Keep going','',{}]]},
  {t:'You find a well beside the road.',o:[['Fill the water skins','1 water back',{w:-1}]]},
  {t:'The road is clear and the camels are rested.',o:[['Keep going','',{}]]}
];
/* ---------- plug-ins ----------
   Extra parts of the caravan game live in their own files and fill in CVX. Every hook is optional:
   CVX.ride(box,info,done)   play one stretch of road inside box. info={route,leg,night,cv}.
                             Call done({coins,w,f}) once (numbers are added to the caravan). Stop all
                             timers yourself, also when the #caravan screen is no longer active.
   CVX.market(box,info,done) a market at a stop (or in Makkah before leaving). info={route,stop,stopIndex,cv,free}.
                             free() is the room left on the camels. Goods go in cv.cargo {id:count}; pay with
                             S.city.coins. Call done() when the player leaves the market.
   CVX.home(cv)              when the caravan is back: returns {coins,text} for leftover cargo, or null.
   CVX.pick(box,info)        draw the route choice. info={routes,level,resting,start}. start(route) begins
                             packing with that route (a copy may add or skip stops).
   CVX.mapSvg(cv)            the map shown during the journey, as an <svg> string.
   CVX.onDone(cv,full)       called once when a journey ends (full: reached the last stop).
   A stop may carry: q/a/o (question, optional), give:{w,f} (supplies found there), oasis:true (no market). */
const CVX={};
let cv={st:'pick'};
const cvCar=()=>{const c=S.city;c.car=c.car||{next:0,done:0,cloth:0};return c.car};
const cvCap=()=>10+2*Math.max(0,...Object.values(S.city.g).filter(b=>b.t==='camel'&&!b.nw).map(b=>b.lv));
const cvLoad=()=>cv.w+cv.f+Object.values(cv.cargo||{}).reduce((a,b)=>a+b,0);
const cvFree=()=>cvCap()-cvLoad();
const cvUnit=()=>Math.max(5,Math.round(cityStats().rate*5));
const cvBase=r=>Math.max(150,cityStats().rate*400)*r.k;
const cvStop=()=>cv.r.stops[cv.i-1];

function cvMap(){
  if(CVX.mapSvg)return CVX.mapSvg(cv);
  const r=cv.r,n=r.stops.length,P=i=>[34+i*(272/n),118-i*(78/n)+(i%2?-10:8)];
  let path='M'+P(0).join(' ');for(let i=1;i<=n;i++)path+='L'+P(i).join(' ');
  let o=`<rect width="340" height="150" rx="20" fill="#EAD6AC"/><path d="M0 150V96q60-30 120-8t110-22 110 6V150z" fill="#E0C894" opacity=".7"/><path d="${path}" fill="none" stroke="#B98F5E" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  for(let i=0;i<=n;i++){const [x,y]=P(i),done=i<=cv.i;
    o+=i?`<circle cx="${x}" cy="${y}" r="7" fill="${done?'#E0A83A':'#fff'}" stroke="${done?'#B67F1D':'#B98F5E'}" stroke-width="2"/><text x="${x}" y="${y-13}" text-anchor="middle" font-size="10" font-weight="800" fill="#23403D">${r.stops[i-1].n}</text>`
      :`<rect x="${x-7}" y="${y-8}" width="14" height="14" fill="#1C1C1C"/><rect x="${x-7}" y="${y-4}" width="14" height="2.5" fill="#E0A83A"/><text x="${x}" y="${y+19}" text-anchor="middle" font-size="10" font-weight="800" fill="#23403D">Makkah</text>`}
  const [cx,cy]=P(cv.i);
  o+=`<g transform="translate(${cx+12} ${cy+4})">${S.animals?camelFig(0,0):'<rect x="-5" y="-9" width="10" height="8" rx="2" fill="#B98A52"/>'}</g>`;
  return `<svg class="cvmap" viewBox="0 0 340 150">${o}</svg>`;
}
const cvChips=()=>{const cg=Object.values(cv.cargo||{}).reduce((a,b)=>a+b,0);
  return `<div class="cvchips"><span><i style="background:#5BB6D6"></i>Water ${cv.w}</span><span><i style="background:#D9A566"></i>Food ${cv.f}</span>${cg?`<span><i style="background:#8C5A86"></i>Goods ${cg}</span>`:''}<span>Stop ${Math.min(cv.i+(cv.ph==='event'?1:0),cv.r.stops.length)} of ${cv.r.stops.length}</span></div>`};
const camelIcon=()=>`<svg viewBox="-16 -22 34 28">${S.animals?camelFig(0,0):'<rect x="-8" y="-12" width="16" height="12" rx="3" fill="#B98A52"/>'}</svg>`;

function cvStartPack(route){
  const n=route.stops.length;cv={st:'pack',r:route,w:n+1,f:n+1,i:0,ok:0,asked:0,share:0,ride:0,cargo:{}};
  while(cvFree()<0){if(cv.w>=cv.f)cv.w--;else cv.f--}
  sfx.pick();caravanRender();
}
function caravanRender(){
  const b=$('#cvBody'),c=S.city,car=cvCar(),L=c.haram;
  $('#cvCoins').textContent=fmt(c.coins);$('#cvTitle').textContent=cv.st==='pick'?'Caravans':cv.r.n;
  if(cv.st==='pick'){
    const wait=car.next-Date.now();
    b.innerHTML=`<p class="mlead">Send a caravan along an old road. Pack well, choose wisely on the way, and learn about each place.${car.cloth?` You carry ${car.cloth} roll${car.cloth>1?'s':''} of cloth: ${10*Math.min(5,car.cloth)}% off your next kiswa.`:''}</p>`+
      (wait>0?`<p class="mlead"><b>The camels are resting.</b> They can leave again in <span id="cvWait">${fdur(wait)}</span>.</p>`:'')+`<div id="cvPick"></div>`;
    const box=$('#cvPick');
    if(CVX.pick){CVX.pick(box,{routes:ROUTES,level:L,resting:wait>0,start:cvStartPack});return}
    box.innerHTML=ROUTES.map((r,i)=>{const lock=r.need>L;
      return `<button class="scard${lock||wait>0?' off':''}" ${lock||wait>0?'disabled':`data-r="${i}"`}>${camelIcon()}<span class="tx"><b>${r.n}</b><small>${lock?'From Kaaba level '+r.need:r.sub}</small><small>${r.stops.length} stops · about ${fmt(cvBase(r))} coins${r.cloth?' · cloth for the kiswa':''}</small></span></button>`}).join('');
  }else if(cv.st==='pack'){
    const cap=cvCap(),n=cv.r.stops.length,cost=(cv.w+cv.f)*cvUnit(),cg=cvLoad()-cv.w-cv.f;
    const row=(k,name,col)=>`<div class="cvrow"><i style="background:${col}"></i><b>${name}</b><button data-st="${k}-">−</button><span>${cv[k]}</span><button data-st="${k}+">+</button></div>`;
    b.innerHTML=`<h3 class="cvh">Pack for ${cv.r.n}</h3><p class="mlead">Each of the ${n} stops uses 1 water and 1 food. Things can happen on the way, so a little extra is wise. Your camels can carry ${cap}.</p>
      ${row('w','Water','#5BB6D6')}${row('f','Food','#D9A566')}
      <p class="mlead">Packed ${cvLoad()} of ${cap}${cg?` (${cg} goods)`:''}.</p>
      ${CVX.market?'<button class="btn sec2" data-mk="1" style="margin-bottom:12px;background:#EFE5D2;color:var(--ink);box-shadow:0 6px 0 #D9CDB6">Buy goods in Makkah</button>':''}
      <button class="btn${c.coins<cost?' poor':''}" data-go="1">Set off<small style="display:block;font-size:12px;opacity:.85">${fmt(cost)} coins for water and food</small></button>`;
  }else if(cv.st==='go'){
    if(cv.ph==='ride'||cv.ph==='market')return;   // a plug-in owns the screen
    let card;
    if(cv.ph==='event')card=`<div class="cvx"><span class="cvx-tag">On the road to ${cv.r.stops[cv.i].n}</span><span class="cvx-ic">${cv.evIc||CVIC.road}</span><h3 class="cvh">${cv.ev.t}</h3><p class="mlead">What will you do?</p><div class="lopts">${cv.ev.o.map((o,i)=>`<button class="lopt" data-ev="${i}">${o[0]}${o[1]?`<small class="cvs">${o[1]}</small>`:''}</button>`).join('')}</div></div>`;
    else if(cv.ph==='fact'){const s=cvStop(),g=s.give;
      card=`<div class="cvx"><span class="cvx-tag y">${s.oasis?'Oasis':'Stop '+cv.i}</span><span class="cvx-ic">${CVIC.pin}</span><h3 class="cvh">You reach ${s.n}</h3><p class="cvfact">${s.fact}</p>${g?`<span class="cvx-found">You found ${[g.w?g.w+' water':'',g.f?g.f+' food':''].filter(Boolean).join(' and ')}</span>`:''}<button class="btn" data-fc="1">Continue</button></div>`}
    else{const s=cvStop();
      card=`<div class="cvx"><span class="cvx-tag b">The guide asks</span><span class="cvx-ic">${CVIC.ask}</span><h3 class="cvh">${s.q}</h3><div class="lopts">${cv.opts.map(o=>`<button class="lopt${cv.pick?(o===s.a?' right':o===cv.pick?' wrong':''):''}" ${cv.pick?'':`data-ans="${o.replace(/"/g,'&quot;')}"`}>${o}</button>`).join('')}</div>${cv.pick?`<p class="mlead" style="margin-top:14px"><b>${cv.pick===s.a?'Correct!':'The answer is: '+s.a}</b></p><button class="btn" data-nx="1">Continue</button>`:''}</div>`}
    b.innerHTML=cvMap()+cvChips()+card;
  }else{
    const r=cv.r,full=cv.i>=r.stops.length;
    b.innerHTML=cvMap()+`<div class="ldone" style="padding-top:18px"><h3>${full?'The caravan is home!':'The caravan turned back'}</h3><p>${full?`You reached ${r.n} and came home safely.`:`You ran out of ${cv.out}. Pack a little more next time.`}<br>${cv.asked?`${cv.ok} of ${cv.asked} answers right.`:''}${cv.homeTxt?'<br>'+cv.homeTxt:''}</p><div class="rew">+${fmt(cv.rew)} coins · +${cv.xp} XP${cv.gotCloth?' · 1 roll of cloth':''}</div></div><button class="btn" data-end="1" style="margin-top:18px">Continue</button>`;
  }
}
/* the journey: supplies → something on the road → the ride → a stop (fact, market, question) → next */
function cvLeg(){
  if(cv.w<1||cv.f<1){cv.out=cv.w<1?'water':'food';cvFinish();return}
  cv.w--;cv.f--;{const k=Math.floor(Math.random()*CVEV.length);cv.ev=CVEV[k];cv.evIc=CVIC[CVEV_IC[k]]}cv.ph='event';caravanRender();
}
function cvRide(){
  if(!CVX.ride){cvArrive();return}
  cv.ph='ride';const b=$('#cvBody');b.innerHTML='';b.scrollTop=0;let once=false;
  CVX.ride(b,{route:cv.r,leg:cv.i,night:cv.i%2===1,cv},res=>{
    if(once||cv.st!=='go')return;once=true;res=res||{};
    cv.w=Math.max(0,cv.w+(res.w|0));cv.f=Math.max(0,cv.f+(res.f|0));
    if(res.coins>0){cv.ride+=res.coins}
    cvArrive();
  });
}
function cvArrive(){
  cv.i++;const g=cvStop().give;
  if(g){cv.w+=g.w|0;cv.f+=g.f|0}
  cv.ph='fact';sfx.place();caravanRender();$('#cvBody').scrollTop=0;
}
function cvMarket(){
  const s=cvStop();
  if(!CVX.market||s.oasis){cvQuestion();return}
  cv.ph='market';const b=$('#cvBody');b.innerHTML='';b.scrollTop=0;let once=false;
  CVX.market(b,{route:cv.r,stop:s,stopIndex:cv.i-1,cv,free:cvFree},()=>{if(once||cv.st!=='go')return;once=true;cvQuestion()});
}
function cvQuestion(){
  const s=cvStop();
  if(!s.q){cvNext();return}
  cv.ph='q';cv.pick=null;cv.opts=shuffle([s.a,...s.o]);caravanRender();
}
function cvNext(){if(cv.i>=cv.r.stops.length)cvFinish();else cvLeg()}
function cvFinish(){
  const r=cv.r,c=S.city,car=cvCar(),full=cv.i>=r.stops.length;
  const home=CVX.home?CVX.home(cv):null;
  cv.homeTxt=home&&home.text||'';
  cv.rew=Math.round(cvBase(r)*(cv.i/r.stops.length)*(1+.25*cv.ok+.25*cv.share)+cv.ride+(home&&home.coins||0));
  cv.xp=full?15:5;cv.gotCloth=full&&r.cloth;
  c.coins+=cv.rew;if(cv.gotCloth)car.cloth=Math.min(5,car.cloth+1);
  car.done+=full?1:0;car.next=Date.now()+300000*r.k;
  if(CVX.onDone)CVX.onDone(cv,full);
  addXP(cv.xp);track('city',1);sfx.win();save();cv.st='end';caravanRender();
}
function openCaravan(){
  leave();cur={game:'caravan'};cv={st:'pick'};show('caravan');caravanRender();$('#cvBody').scrollTop=0;cleanup=save;
}
$('#cvBody').addEventListener('click',e=>{
  if(cv.ph==='ride'||cv.ph==='market'||cv.st==='mk')return;     // plug-ins handle their own taps
  const t=e.target.closest('button');if(!t)return;const d=t.dataset,c=S.city;
  if(d.r){cvStartPack(ROUTES[+d.r]);return}
  else if(d.st){const k=d.st[0],up=d.st[1]==='+';if(up&&cvFree()<=0){sfx.nope();return}cv[k]=Math.max(0,cv[k]+(up?1:-1));sfx.pick()}
  else if(d.mk){cv.st='mk';const b=$('#cvBody');b.innerHTML='';sfx.pick();
    CVX.market(b,{route:cv.r,stop:{n:'Makkah'},stopIndex:-1,cv,free:cvFree},()=>{if(cv.st==='mk'){cv.st='pack';caravanRender()}});return}
  else if(d.go){const cost=(cv.w+cv.f)*cvUnit();if(c.coins<cost){sfx.nope();return}c.coins-=cost;cv.st='go';sfx.place();cvLeg();return}
  else if(d.ev){const x=cv.ev.o[+d.ev][2];cv.w=Math.max(0,cv.w-(x.w||0));cv.f=Math.max(0,cv.f-(x.f||0));if(x.b)cv.share++;sfx.pick();cvRide();return}
  else if(d.fc){sfx.pick();cvMarket();return}
  else if(d.ans){const s=cvStop();cv.pick=d.ans;cv.asked++;if(d.ans===s.a){cv.ok++;sfx.place()}else sfx.nope()}
  else if(d.nx){sfx.pick();cvNext();return}
  else if(d.end){sfx.pick();cv={st:'pick'}}
  else return;
  caravanRender();
});
$('#cvBack').onclick=()=>{sfx.pick();if(cv.st==='mk'){cv.st='pack';caravanRender()}else if(cv.st==='pack'){cv={st:'pick'};caravanRender()}else openCity()};
