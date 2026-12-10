"use strict";
/* Makkah Builder, batch 2: rocks and stone, supplies and the pilgrim notice board,
   the guided first day, Noor's next-step hint, and the celebration when building finishes. */
const RES={water:{n:'Water',c:'#8FB5F0'},food:{n:'Food',c:'#F4937C'},dates:{n:'Dates',c:'#9A5A33'}};
const RES_CAP=40;
const FROM=[[],["Yanbu","Ta'if","Madinah","Yemen"],["Madinah","Ta'if","Yemen","Najran"],["Baghdad","Kufa","Basra","Damascus"],
  ["Baghdad","Damascus","Cairo","Isfahan"],["Cairo","Mali","Damascus","Aleppo"],["Istanbul","Cairo","Morocco","Delhi"],
  ["Jakarta","Lahore","Lagos","Istanbul"],["Amsterdam","London","Kuala Lumpur","Dakar"]];

/* ---------- supplies ---------- */
function resRates(c){
  const r={water:0,food:0,dates:0};
  for(const k in c.g){const b=c.g[k];if(b.nw)continue;
    if(b.t==='zamzam')r.water+=b.lv/30;if(b.t==='food')r.food+=b.lv/30;if(b.t==='garden')r.dates+=b.lv/45;if(b.t==='souq')r.dates+=b.lv/60}
  return r;
}
function plusTick(c,now,dt){
  c.res=c.res||{water:0,food:0,dates:0};
  const r=resRates(c);for(const k in r)c.res[k]=Math.min(RES_CAP,c.res[k]+r[k]*dt);
  // a few rocks turn up on your land each day, like the obstacles in Clash of Clans
  const d=dayStr();if(c.rockDay!==d){c.rockDay=d;rockSpawn(c,c.rockFirst?2:3);c.rockFirst=1;cDirty=true}
  orderFill(c,now);
}

/* ---------- rocks and stone ---------- */
function rockSpawn(c,n){
  const R=3+c.land,free=[],have=Object.values(c.g).filter(b=>b.t==='rock').length;
  for(let i=GC-R;i<=GC+R;i++)for(let j=GC-R;j<=GC+R;j++){const k=i+','+j;if(!inPlaza(i,j)&&!c.g[k]&&ring(i,j)>=2&&k!==c.tutK)free.push(k)}
  shuffle(free).slice(0,Math.max(0,Math.min(n,6-have))).forEach(k=>c.g[k]={t:'rock',lv:1});
}
const rockStone=c=>2+c.haram;

/* ---------- the pilgrim notice board ---------- */
function orderMake(c){
  const r=resRates(c),L=c.haram,list=FROM[L]||FROM[1],n=4+Math.floor(Math.random()*(3+L*2)),need={water:Math.ceil(n*.8)};
  if(r.food>0)need.food=Math.ceil(n*.5);if(r.dates>0)need.dates=Math.ceil(n*.4);
  return{from:list[Math.floor(Math.random()*list.length)],n,need,rew:Math.round(n*(8+L*12))};
}
function orderFill(c,now){
  c.ord=c.ord||[];while(c.ord.length<3)c.ord.push({wait:now+c.ord.length*60000});
  c.ord.forEach((o,i)=>{if(o.wait&&now>=o.wait)c.ord[i]=orderMake(c)});
}
const orderReady=(c,o)=>o&&!o.wait&&Object.keys(o.need).every(k=>(c.res[k]||0)>=o.need[k]);
const resChip=(k,have,need)=>`<span class="rchip${need!=null&&have<need?' short':''}"><i style="background:${RES[k].c}"></i>${need!=null?`${Math.floor(have)}/${need}`:`${RES[k].n} ${Math.floor(have)}`}</span>`;
function orderSheet(c,X){
  const r=resRates(c),now=Date.now(),conv=c.convoy||0;
  const stock=Object.keys(RES).filter(k=>k==='water'||r[k]>0||(c.res[k]||0)>=1).map(k=>resChip(k,c.res[k]||0)).join('');
  const cards=c.ord.map((o,i)=>o.wait?`<div class="ocard wait"><b>A new group is on the way</b><small>Arrives in <span class="ctime" data-e="${o.wait}">${fdur(o.wait-now)}</span></small></div>`
    :`<div class="ocard"><svg viewBox="-11 -15 22 18">${pfig(LOOKS[Math.min(LOOKS.length-1,i+1)])}</svg><div class="ot"><b>${o.n} pilgrims from ${o.from}</b><span class="oneed">${Object.keys(o.need).map(k=>resChip(k,c.res[k]||0,o.need[k])).join('')}</span></div>
      <button class="btn" data-a="ord:${i}"${orderReady(c,o)?'':' disabled'}>Welcome<small>+${fmt(o.rew)}</small></button></div>`).join('');
  const how=r.water?'':'<p>Build a Zamzam well to have water for the pilgrims.</p>';
  return `<div class="hd"><b>Pilgrim notice board</b><small></small>${X}</div><div class="rrow">${stock}</div>${how}<div class="olist">${cards}</div>
    <p class="onote">Pilgrims you welcome join your next Hajj: <b>${conv}</b>${conv?` (+${Math.round(Math.min(1,conv/100)*100)}% Hajj reward)`:''}.<br>Wells give water, kitchens give food, gardens and markets give dates.</p>`;
}
function orderDo(c,i){
  const o=c.ord[i];if(!orderReady(c,o)){sfx.nope();return}
  for(const k in o.need)c.res[k]-=o.need[k];
  c.coins+=o.rew;c.convoy=(c.convoy||0)+o.n;c.helped=(c.helped||0)+1;addXP(6);track('help',1);
  c.ord[i]={wait:Date.now()+8*60000};sfx.win();toast('🤝','Welcome!',`${o.n} pilgrims from ${o.from} are looked after: +${fmt(o.rew)} coins`);
}

/* ---------- the guided first day (Noor's light leads the way) ---------- */
const TUT=[null,
  {t:'Tap the glowing sand and build a Tent camp. Pilgrims will stay there.',done:c=>Object.values(c.g).some(b=>b.t==='tent')},
  {t:'Build a road next to the tent, so the pilgrims can walk to the Kaaba.',done:c=>Object.values(c.g).some(b=>b.t==='road')},
  {t:'Coins are waiting at your tent. Tap them to collect.',done:c=>!!c.tutCoin},
  {t:'When the tent is finished, tap it and upgrade it. Your builders do the work.',done:c=>Object.values(c.g).some(b=>b.t==='tent'&&(b.lv>=2||(b.end&&!b.nw)))}
];
function tutTarget(c){
  const free=k=>{const [i,j]=ij(k);return !c.g[k]&&!inPlaza(i,j)&&ring(i,j)<=3+c.land};
  const tent=Object.keys(c.g).find(k=>c.g[k].t==='tent');
  if(c.tut===1){if(!c.tutK||!free(c.tutK))c.tutK=['8,6','6,8','4,6','6,4','8,5','5,8','8,7','7,8'].find(free)||null;return c.tutK}
  if(c.tut===2&&tent){const [i,j]=ij(tent);return nb(i,j).map(([a,b])=>a+','+b).filter(free).sort((p,q)=>{const [a,b]=ij(p),[e,f]=ij(q);return Math.hypot(a-GC,b-GC)-Math.hypot(e-GC,f-GC)})[0]||null}
  if(c.tut>=3)return tent||null;
  return null;
}
let gHideT=0;
function guideShow(text,k,sticky){
  const g=$('#cGuide');$('#cGuideTx').textContent=text;g.hidden=false;
  const hi=$('#cGuideHi');
  if(k){const [i,j]=ij(k);hi.innerHTML=`<polygon class="gpulse" points="${dia((i-j)*TW,(i+j-2*GC)*TH)}"/>`}else hi.innerHTML='';
  clearTimeout(gHideT);if(!sticky)gHideT=setTimeout(()=>{g.hidden=true;hi.innerHTML=''},7000);
}
function tutTick(c){
  if(qHoldTut(c)){$('#cGuide').hidden=true;$('#cGuideHi').innerHTML='';$('#cHint').hidden=true;return}
  if(!c.tut||c.tut>=TUT.length){if(c.tut&&c.tut<99){c.tut=99}$('#cHint').hidden=false;return}
  $('#cHint').hidden=true;
  if(TUT[c.tut].done(c)){
    c.tut++;sfx.win();
    if(c.tut>=TUT.length){c.tut=99;$('#cGuide').hidden=true;$('#cGuideHi').innerHTML='';toast('✨','Well done!','Tap the light any time and Noor shows a next step');save();return}
  }
  if(c.tut===3&&!cBubs.some(b=>b.type==='coin')){const k=tutTarget(c);if(k){const [i,j]=ij(k),b=c.g[k];cBubs.push({id:++cBubId,type:'coin',k,x:(i-j)*TW,y:(i+j-2*GC)*TH-hOf(b.t,b.lv)-4,val:15,exp:Date.now()+864e5});bubRender()}}
  const k=tutTarget(c);
  if($('#cGuideTx').textContent!==TUT[c.tut].t||$('#cGuide').hidden||($('#cGuideHi').dataset.k||'')!==(k||'')){guideShow(TUT[c.tut].t,k,true);$('#cGuideHi').dataset.k=k||''}
}

/* ---------- Noor's next step, any time ---------- */
function hintPick(c){
  const free=busy(c)<builders(c),L=c.haram,s=cityStats();
  const ready=(c.ord||[]).findIndex(o=>orderReady(c,o));
  if(svReady()&&svNeedsOn(c).length)return{t:'Pilgrims are arriving at the Haram. Tap Serve to help them.',k:null};
  if(ready>=0)return{t:'A group of pilgrims can be welcomed. Open the notice board.',open:'O'};
  const rock=Object.keys(c.g).find(k=>c.g[k].t==='rock'&&!c.g[k].end);
  if(free&&rock&&(c.stone||0)<10)return{t:'Clear a rock to get stone for your buildings.',k:rock};
  if(free){const up=Object.keys(c.g).filter(k=>{const b=c.g[k];return b.t!=='road'&&b.t!=='rock'&&!b.end&&b.lv<=L&&b.lv<MAXL&&c.coins>=upCost(b)&&(c.stone||0)>=upStone(b)})
    .sort((a,b)=>c.g[a].lv-c.g[b].lv)[0];if(up)return{t:`Upgrade your ${bName(c.g[up])}.`,k:up}}
  if(!c.up&&L<MAXL&&c.coins>=HCOST[L-1]&&(c.stone||0)>=HSTONE[L-1])return{t:`You can travel to the ${ERAS[L].n}. Tap the Kaaba.`,k:'H'};
  if(s.p>=s.room-2&&free)return{t:'The pilgrims need more room. Build a tent camp or a guest house.',k:null};
  if(free&&rock)return{t:'Clear a rock to get stone for your buildings.',k:rock};
  if(Object.values(c.g).some(b=>b.t==='camel'&&!b.nw)&&(!c.car||c.car.next<=Date.now()))return{t:'Your camels are rested. Send a caravan from the menu.',k:null};
  if(Object.values(c.g).some(b=>b.t==='madrasa'&&!b.nw))return{t:'Your scholars are ready for a lesson. Tap School.',k:null};
  return{t:'Collect coins and wait for the builders. Come back a little later.',k:null};
}
function hintShow(){
  const c=S.city,h=hintPick(c);sfx.pick();guideShow(h.t,h.k&&h.k!=='H'?h.k:null,false);
  if(h.k)cityFocus(h.k);if(h.open){cSelK=h.open;citySheet()}
  try{if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(h.t);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u)}}catch(e){}
}
$('#cHint').onclick=hintShow;
$('#cGuideSay').onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('#cGuideTx').textContent);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u)}catch(e){}};

/* ---------- era goals: always one clear next thing to do ---------- */
function goalItems(c){
  const L=c.haram,it=[],fin=t=>Object.values(c.g).filter(b=>b.t===t&&!b.nw).length;
  Object.keys(B).filter(t=>t!=='road'&&!B[t].obst&&B[t].unlock<=L).sort((a,b)=>B[a].cost-B[b].cost).forEach(t=>{
    const lim=bLim(t,L);if(lim<1)return;
    it.push({id:'b:'+t,t,txt:lim===1?`Build a ${B[t].n}`:`Build ${lim} ${B[t].n}s`,n:Math.min(lim,fin(t)),of:lim});
  });
  if(L<MAXL){
    const up=Object.values(c.g).filter(b=>b.t!=='road'&&!B[b.t].obst&&b.lv>L).length;
    it.push({id:'u',t:'tent',txt:`Upgrade 3 buildings to level ${L+1}`,n:Math.min(3,up),of:3});
    it.push({id:'e',t:'H',txt:`Travel to the ${ERAS[L].n}`,n:0,of:1,sub:c.up?'The builders are at work on the Kaaba':`${fmt(HCOST[L-1])} coins · ${HSTONE[L-1]} stone`});
  }
  it.forEach(x=>x.done=x.n>=x.of);
  return it;
}
const goalRew=c=>Math.max(50,Math.round(HCOST[c.haram-1>=HCOST.length?HCOST.length-1:c.haram-1]*.03/10)*10);
const goalIco=x=>x.t==='H'?kArt(kisOf(S.city)):bArt(x.t,1);
let gSig='';
function goalTick(c){
  const el=$('#cGoal');if(!el)return;
  const its=goalItems(c),L=c.haram;
  if(!c.gdone||qCur(c)){c.gdone=c.gdone||{};its.forEach(x=>{if(x.done)c.gdone[L+':'+x.id]=1})}      // goals reached in an old save or during the story quests count, without a reward      // goals already reached in an old save count, without a reward
  for(const x of its)if(x.done&&!c.gdone[L+':'+x.id]){
    c.gdone[L+':'+x.id]=1;const r=goalRew(c);c.coins+=r;c.stone=(c.stone||0)+2;sfx.win();
    toast('⭐','Goal done!',`${x.txt}: +${fmt(r)} coins, +2 stone`);save();
  }
  if(questCard(c,el)){gSig='';return}
  el.classList.remove('claim');
  const hide=(c.tut&&c.tut<99)||!!cMoveK,nx=its.find(x=>!x.done),dn=its.filter(x=>x.done).length;
  if(hide||!nx){el.hidden=true;gSig='';questWalker(c,'','');return}
  questWalker(c,goalLine(c,nx).who,'!');
  const sig=[nx.id,nx.n,dn,its.length,c.kis].join('|');el.hidden=false;if(sig===gSig)return;gSig=sig;
  el.innerHTML=`<span class="gi face">${face(goalLine(c,nx).who)}</span><span class="gt"><small>Goal ${dn+1} of ${its.length}</small><b>${nx.txt}</b><i class="gbar"><i style="width:${Math.round(100*nx.n/nx.of)}%"></i></i></span>${nx.of>1?`<em>${nx.n}/${nx.of}</em>`:''}`;
}
function goalSheet(c,X){
  const its=goalItems(c),dn=its.filter(x=>x.done).length,E=ERAS[c.haram-1];
  return `<div class="hd"><b>Goals: ${E.n}</b><small>${dn} of ${its.length} done</small>${X}</div><p class="hx">Each goal gives ${fmt(goalRew(c))} coins and 2 stone.</p><div class="glist">${its.map(x=>`<div class="grow${x.done?' done':''}"><span class="gi">${goalIco(x)}</span><span class="gt"><b>${x.txt}</b><small>${x.done?'Done':x.sub||(x.of>1?x.n+' of '+x.of:'')}</small></span>${x.done?'<i class="gok">✓</i>':`<button class="btn sm" data-a="goal:${x.id}">Go</button>`}</div>`).join('')}</div>`;
}
function goalFree(c){
  const R=3+c.land,ok=[];
  for(let i=GC-R;i<=GC+R;i++)for(let j=GC-R;j<=GC+R;j++){const k=i+','+j;if(c.g[k]||inPlaza(i,j))continue;
    const road=nb(i,j).some(([a,b])=>{const n=c.g[a+','+b];return n&&n.t==='road'})||nb(i,j).some(([a,b])=>inPlaza(a,b));
    ok.push({k,s:(road?0:100)+Math.hypot(i-GC,j-GC)})}
  ok.sort((a,b)=>a.s-b.s);return ok.length?ok[0].k:null;
}
function goalGo(c,id){
  sfx.pick();
  if(id==='e'){cSelK='H';citySheet();cityFocus('H');return}
  if(id==='u'){
    const k=Object.keys(c.g).filter(k=>{const b=c.g[k];return b.t!=='road'&&!B[b.t].obst&&!b.end&&b.lv<=c.haram&&b.lv<MAXL&&b.t!=='madrasa'}).sort((a,b)=>c.g[a].lv-c.g[b].lv)[0];
    if(!k){toast('🔨','Nothing to upgrade right now','Wait for the builders to finish');return}
    cSelK=k;citySheet();cityFocus(k);guideShow(`Upgrade your ${bName(c.g[k])}.`,k,false);return;
  }
  const t=id.slice(2),k=goalFree(c);
  if(!k){toast('🏜️','No free sand','Buy more land from the Era sheet, or move a building');return}
  cSelK=k;citySheet();cityFocus(k);guideShow(`Build a ${B[t].n} here. It works best next to a road.`,k,false);
}
$('#cGoal').onclick=()=>{sfx.pick();openTalk()};

/* ---------- finishing feels good ---------- */
let cJustDone=[];
function celebrate(){
  if(!cJustDone.length||!$('#city').classList.contains('active')){cJustDone=[];return}
  const sv=$('#cSvg');
  for(const d of cJustDone){
    const [i,j]=ij(d.k),x=(i-j)*TW,y=(i+j-2*GC)*TH-30;
    cFloat(x,y-8,d.txt);
    for(let n=0;n<8;n++){
      const s=document.createElementNS('http://www.w3.org/2000/svg','path'),a=n*Math.PI/4;
      s.setAttribute('d','M0-5l1.4 3.6 3.6 1.4-3.6 1.4L0 5l-1.4-3.6L-5 0l3.6-1.4z');s.setAttribute('fill',n%2?'#F5C24C':'#fff');
      s.setAttribute('stroke','#23233A');s.setAttribute('stroke-width','.8');s.setAttribute('pointer-events','none');sv.appendChild(s);
      s.animate([{transform:`translate(${x}px,${y}px) scale(.4)`,opacity:1},{transform:`translate(${x+Math.cos(a)*30}px,${y+Math.sin(a)*22}px) scale(1.2)`,opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>s.remove();
    }
  }
  sfx.win();cJustDone=[];
}
