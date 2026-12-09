"use strict";
/* Batch 3: the days-played calendar, Noor's Book, the real Islamic calendar, good night, and gentle nature sounds */

/* ---------- days played (never resets) ---------- */
function markPlayed(){
  S.played=S.played||[];const t=dayStr();
  if(!S.played.includes(t)){S.played.push(t);if(S.played.length>400)S.played=S.played.slice(-400)}
}
function calendarHtml(){
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),lead=(first.getDay()+6)%7;
  const set=new Set(S.played||[]),name=now.toLocaleString('en',{month:'long'});let cells='';
  for(let i=0;i<lead;i++)cells+='<i></i>';
  for(let d=1;d<=days;d++){const k=dayStr(new Date(y,m,d)),on=set.has(k),today=d===now.getDate();cells+=`<i class="${on?'on':''}${today?' today':''}">${on?'<b>✦</b>':d}</i>`}
  const n=[...set].filter(k=>k.startsWith(dayStr(first).slice(0,7))).length;
  return `<div class="cal"><div class="calh"><b>${name}</b><small>${n} day${n===1?'':'s'} with Noor this month · ${set.size} in total</small></div><div class="calg">${['M','T','W','T','F','S','S'].map(d=>`<u>${d}</u>`).join('')}${cells}</div></div>`;
}

/* ---------- Noor's Book: things you collect by playing ---------- */
function bookPages(){
  const c=cfix(),seen=(c.car&&c.car.map&&c.car.map.seen)||{},ar=(c.sch&&c.sch.ar)||0,story=(S.story&&S.story.done)||0;
  const places=[];ROUTES.forEach(r=>r.stops.forEach(s=>{if(!places.some(p=>p.n===s.n))places.push({n:s.n,fact:s.fact})}));
  const letters=AL.map((l,i)=>({l,got:ar>=Math.floor(i/3)+1}));
  return [
    {id:'kis',n:'Kiswas',items:KIS.map((K,i)=>({got:!!c.kown[i+1],t:K.n,art:kArt(i+1),sub:ERAS[i].n}))},
    {id:'era',n:'Eras',items:ERAS.map((E,i)=>({got:c.haram>=i+1,t:E.n,sub:E.y,txt:E.t}))},
    {id:'pla',n:'Places',items:places.map(p=>({got:!!seen[p.n],t:p.n,txt:p.fact}))},
    {id:'let',n:'Letters',items:[...letters.map(x=>({got:x.got,t:x.l.n,ar:x.l.ar})),...AW.map(w=>({got:ar>=4,t:w.en,ar:w.ar}))]},
    {id:'sto',n:'Story',items:CHS.map((C,i)=>({got:story>i,t:C.t,sub:'Chapter '+(i+1)}))},
    {id:'haj',n:'Hajj',items:HSTAGE.map(h=>({got:(c.hajj&&c.hajj.done)>0,t:h.t,txt:h.done}))}
  ];
}
let bookTab='kis';
function bookRender(){
  const pages=bookPages(),pg=pages.find(p=>p.id===bookTab)||pages[0],all=pages.flatMap(p=>p.items),got=all.filter(i=>i.got).length;
  $('#bkTitle').textContent=`Noor's Book · ${got} / ${all.length}`;
  $('#bkTabs').innerHTML=pages.map(p=>`<button data-t="${p.id}" class="${p.id===pg.id?'on':''}">${p.n}<small>${p.items.filter(i=>i.got).length}/${p.items.length}</small></button>`).join('');
  $('#bkGrid').innerHTML=pg.items.map((it,i)=>`<button class="bks${it.got?'':' off'}" data-i="${i}">${it.got?(it.art||(it.ar?`<span class="bar ar">${it.ar}</span>`:`<span class="bstar">✦</span>`)):'<span class="bq">?</span>'}<b>${it.got?it.t:'Not found yet'}</b>${it.got&&it.sub?`<small>${it.sub}</small>`:''}</button>`).join('');
  $('#bkGrid').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const it=pg.items[+b.dataset.i];sfx.pick();
    if(!it.got){toast('🔍','Not found yet','Keep playing to find this one');return}
    toast('📖',it.t,it.txt||it.sub||'');if(it.ar)say(it.t)};
}
function openBook(){leave();cur={game:'book'};show('book');bookRender();cleanup=save}
$('#bkTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){bookTab=b.dataset.t;sfx.pick();bookRender()}};
$('#bkBack').onclick=()=>{sfx.pick();goHome()};
$('#bookBtn').onclick=()=>{sfx.pick();openBook()};

/* ---------- the real Islamic calendar ---------- */
function hijriToday(){
  if(window.hijriOverride)return window.hijriOverride;
  for(const cal of ['islamic-umalqura','islamic-civil','islamic']){
    try{const f=new Intl.DateTimeFormat('en-u-ca-'+cal+'-nu-latn',{day:'numeric',month:'numeric'});
      if(!f.resolvedOptions().calendar.startsWith('islamic'))continue;
      const parts=f.formatToParts(new Date()),m=+parts.find(p=>p.type==='month').value,d=+parts.find(p=>p.type==='day').value;
      if(m>=1&&m<=12&&d>=1)return{m,d}}catch(e){}
  }
  return null;
}
function islamicEvent(){
  const h=hijriToday();if(!h)return null;
  if(h.m===9)return{id:'ramadan',t:'Ramadan Mubarak',sub:'The month of fasting. Lanterns light up the city.'};
  if(h.m===10&&h.d<=3)return{id:'eid',t:'Eid al-Fitr Mubarak',sub:'Ramadan is over. The city celebrates.'};
  if(h.m===12&&h.d<=9)return{id:'hajj',t:'The ten days of Dhul Hijjah',sub:'Pilgrims from all over the world travel to Makkah.'};
  if(h.m===12&&h.d<=13)return{id:'eid',t:'Eid al-Adha Mubarak',sub:'The pilgrims and the whole city celebrate.'};
  if(h.m===1&&h.d<=2)return{id:'newyear',t:'A new Islamic year',sub:'The year starts with the month of Muharram.'};
  return null;
}
function decoRender(){
  const ev=islamicEvent(),g=$('#cDeco'),chip=$('#cEvent');if(!g)return;
  if(!ev){g.innerHTML='';chip.hidden=true;return}
  chip.hidden=false;chip.innerHTML=`<b>${ev.t}</b><small>${ev.sub}</small>`;
  const pts=[[-3*TW,0],[0,-3*TH],[3*TW,0],[0,3*TH],[-3*TW,0]];let o='';
  for(let s=0;s<4;s++){const [x1,y1]=pts[s],[x2,y2]=pts[s+1];
    o+=`<path d="M${x1} ${y1-34}Q${(x1+x2)/2} ${(y1+y2)/2-14} ${x2} ${y2-34}" fill="none" stroke="#23233A" stroke-width="1.2"/>`;
    for(let n=1;n<6;n++){const t=n/6,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t-34+Math.sin(t*Math.PI)*20*.5;
      o+=ev.id==='ramadan'?`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0v3" stroke="#23233A" stroke-width="1"/><rect x="-3" y="3" width="6" height="8" rx="2" fill="#F5C24C" stroke="#23233A" stroke-width="1"/><circle cy="7" r="6" fill="rgba(255,210,122,.35)"/></g>`
        :`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M-4 0h8l-4 7z" fill="${['#F4937C','#F5C24C','#6E7FD6','#6FAE6A'][n%4]}" stroke="#23233A" stroke-width="1"/>`}}
  g.innerHTML=o;
}

/* ---------- good night, city ---------- */
function openNight(){
  leave();cur={game:'night'};show('night');S.night=dayStr();save();sfx.win();
  $('#ngStars').innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*53)%60}%;animation-delay:${(i%7)*.4}s"></i>`).join('');
  cleanup=save;
}
$('#ngSay').onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('Bismika Allahumma amutu wa ahya. In your name, O Allah, I die and I live.');u.lang='en-US';u.rate=.8;speechSynthesis.speak(u)}catch(e){}};
$('#ngDone').onclick=()=>{sfx.pick();goHome()};
$('#nightBtn').onclick=()=>{sfx.pick();openNight()};
/* the morning after a good night, the city has a small gift */
function morningGift(){
  if(!S.night||S.night===dayStr()||S.nightGift===S.night)return;
  const g=Math.round(Math.max(60,cityStats().rate*180));S.city.coins+=g;S.nightGift=S.night;save();
  setTimeout(()=>toast('🌅','Good morning!',`The city rested well: +${fmt(g)} coins`),1800);
}

/* ---------- gentle nature sounds: doves by day, crickets at night (no music) ---------- */
let natT=0;
function natureTick(){
  clearTimeout(natT);natT=setTimeout(natureTick,30000+Math.random()*35000);
  if(!S.sound||S.nature===false||!$('#city').classList.contains('active')||document.hidden)return;
  const night=cDay().dk>.5;
  if(night){for(let n=0;n<3;n++)for(let k=0;k<3;k++)tone(4300,n*.5+k*.06,.04,'sine',.006)}
  else{tone(380,0,.28,'sine',.014);tone(330,.3,.45,'sine',.012);tone(380,1.1,.22,'sine',.01);tone(330,1.35,.4,'sine',.009)}
}
natT=setTimeout(natureTick,20000);
