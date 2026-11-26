"use strict";
/* Game 2: put things in order (wudu steps, daily prayers, Islamic months) */
const SK='#F3D9B8',LN='#1F5F5B',WT='#5BB6D6';
const drop=(x,y)=>`<path d="M${x} ${y}c-2.6 3.6-4 5.4-4 7.3a4 4 0 0 0 8 0c0-1.9-1.4-3.7-4-7.3z" fill="${WT}"/>`;
const wi=s=>`<svg viewBox="0 0 48 48" fill="none" stroke="${LN}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const WUDU=[
 {en:'Intention',ar:'النية',why:'We begin with the intention in our heart.',
  icon:wi(`<path d="M24 40S9 30.5 9 19.5A8.2 8.2 0 0 1 24 15a8.2 8.2 0 0 1 15 4.5C39 30.5 24 40 24 40z" fill="#E99A8B"/>`)},
 {en:'Bismillah',ar:'بسم الله',why:'We say Bismillah before we start.',
  icon:wi(`<rect x="5" y="10" width="38" height="26" rx="9" fill="#FFF3D6"/><path d="M17 36l-3 6 9-6" fill="#FFF3D6"/><text x="24" y="28" text-anchor="middle" font-size="11.5" font-weight="700" fill="${LN}" stroke="none" font-family="Segoe UI,Tahoma,serif">بسم الله</text>`)},
 {en:'Hands',ar:'اليدان',why:'We wash both hands up to the wrists.',
  icon:wi(`<path d="M7 41V25c0-2 3-2 3 0v-7c0-2.2 3.2-2.2 3.2 0v-2c0-2.2 3.2-2.2 3.2 0v3c0-2 3-2 3 0v13l2.4-3.6c1.4-2 4.2-.4 3 1.8L21 41z" fill="${SK}"/><path d="M41 41V25c0-2-3-2-3 0v-7c0-2.2-3.2-2.2-3.2 0v-2c0-2.2-3.2-2.2-3.2 0v3c0-2-3-2-3 0v9" fill="${SK}"/>${drop(24,4)}`)},
 {en:'Mouth',ar:'المضمضة',why:'We rinse the mouth with water.',
  icon:wi(`<path d="M7 25c4-6 9-8 13-5.5 2 1.2 6 1.2 8 0C32 17 37 19 41 25c-5 8-11 11-17 11S12 33 7 25z" fill="#E99A8B"/><path d="M7 25c6 2 28 2 34 0"/>${drop(24,3)}`)},
 {en:'Nose',ar:'الاستنشاق',why:'We rinse the nose with water.',
  icon:wi(`<path d="M27 7c0 11-10 18-10 25 0 5 5 7 9 7s8-2 8-6c0-9-4-15-4-26z" fill="${SK}"/><path d="M19 34c1 2 3 2 4 0M28 34c1 2 3 2 4 0"/>${drop(38,10)}`)},
 {en:'Face',ar:'الوجه',why:'We wash the whole face.',
  icon:wi(`<ellipse cx="24" cy="25" rx="13" ry="16" fill="${SK}"/>${drop(17,18)}${drop(31,18)}${drop(24,28)}`)},
 {en:'Arms',ar:'الذراعان',why:'We wash the arms up to the elbows, right then left.',
  icon:wi(`<path d="M10 39L28 21" stroke-width="14"/><path d="M10 39L28 21" stroke="${SK}" stroke-width="9"/><circle cx="33" cy="16" r="6.5" fill="${SK}"/>${drop(12,8)}${drop(40,30)}`)},
 {en:'Head',ar:'مسح الرأس',why:'We wipe over the head with wet hands.',
  icon:wi(`<path d="M10 41V29a14 14 0 0 1 28 0v12z" fill="${SK}"/><path d="M11 13c8-7 18-7 26 0" stroke="${WT}" stroke-width="3.4"/><path d="M33 8l4.5 5-6 1.5" stroke="${WT}" stroke-width="3"/>`)},
 {en:'Ears',ar:'الأذنان',why:'We wipe the ears.',
  icon:wi(`<path d="M19 40c-2-4-7-8-7-17a12 12 0 0 1 24 0c0 6-5 8-7 11s-2 7-6 7c-2 0-3-.5-4-1z" fill="${SK}"/><path d="M19 24a5.5 5.5 0 0 1 11 0c0 3-3.4 3.6-4.4 6.6"/>${drop(40,6)}`)},
 {en:'Feet',ar:'القدمان',why:'We wash the feet up to the ankles, right then left.',
  icon:wi(`<path d="M17 42c-5 0-7-5-6-11s1-13 6-13 7 5 7 11-2 13-7 13z" fill="${SK}"/><circle cx="12" cy="12" r="2.6" fill="${SK}"/><circle cx="18" cy="9.5" r="2.4" fill="${SK}"/><circle cx="23.5" cy="11" r="2.2" fill="${SK}"/><path d="M33 42c-4 0-6-4-5.4-9s.9-10 5.4-10 5.6 4 5.6 9-1.6 10-5.6 10z" fill="${SK}"/><circle cx="30" cy="18" r="2" fill="${SK}"/><circle cx="35" cy="16.5" r="2" fill="${SK}"/><circle cx="39.5" cy="18.5" r="1.8" fill="${SK}"/>`)}
];
const skyI=(bg,body)=>`<svg viewBox="0 0 48 48"><rect x="4" y="6" width="40" height="36" rx="10" fill="${bg}"/>${body}<path d="M4 33H44V34A8 8 0 0 1 36 42H12A8 8 0 0 1 4 34Z" fill="#C9A66B"/><rect x="4" y="6" width="40" height="36" rx="10" fill="none" stroke="${LN}" stroke-width="2.6"/></svg>`;
const st3=`<circle cx="12" cy="13" r="1.3" fill="#fff"/><circle cx="35" cy="12" r="1.5" fill="#fff"/><circle cx="20" cy="20" r="1" fill="#fff"/><circle cx="30" cy="22" r="1" fill="#fff"/>`;
const PRAYERS=[
 {en:'Fajr',ar:'الفجر',why:'Fajr is prayed at dawn, before the sun rises.',icon:skyI('#4C5C96',st3+`<rect x="5" y="26" width="38" height="8" fill="#F3A98C" opacity=".7"/><circle cx="24" cy="34" r="6" fill="#FFD98A"/>`)},
 {en:'Dhuhr',ar:'الظهر',why:'Dhuhr is prayed after midday.',icon:skyI('#8FD0E8',`<circle cx="24" cy="17" r="7.500000" fill="#FFD23F"/><path d="M24 5v3M12 17h3M33 17h3M15.500000 8.500000l2 2M32.500000 8.500000l-2 2" stroke="#FFD23F" stroke-width="2.200000" stroke-linecap="round"/>`)},
 {en:'Asr',ar:'العصر',why:'Asr is prayed in the afternoon.',icon:skyI('#F4DFA8',`<circle cx="33" cy="23" r="6.500000" fill="#F2A23A"/>`)},
 {en:'Maghrib',ar:'المغرب',why:'Maghrib is prayed just after sunset.',icon:skyI('#E0744F',`<circle cx="24" cy="33" r="9" fill="#FFE08A"/>`)},
 {en:'Isha',ar:'العشاء',why:'Isha is prayed at night.',icon:skyI('#1E2A55',st3+`<path transform="translate(19 10) scale(.8)" d="M10 0A10 10 0 1 0 10 20A13 13 0 0 1 10 0Z" fill="#FFE08A"/>`)}
];
const moonI=wi(`<path transform="translate(15 9) scale(1.5)" d="M10 0A10 10 0 1 0 10 20A13 13 0 0 1 10 0Z" fill="#E0A83A" stroke="none"/>`);
const MONTHS=[['Muharram','محرم'],['Safar','صفر'],['Rabi al-Awwal','ربيع الأول'],['Rabi al-Thani','ربيع الآخر'],['Jumada al-Ula','جمادى الأولى'],['Jumada al-Thani','جمادى الآخرة'],['Rajab','رجب'],["Sha'ban",'شعبان'],['Ramadan','رمضان'],['Shawwal','شوال'],["Dhul Qa'dah",'ذو القعدة'],['Dhul Hijjah','ذو الحجة']]
  .map(([en,ar],i)=>({en,ar,txt:true,icon:moonI,
    why:i===8?'Ramadan is month 9, the month of fasting.':i===11?'Dhul Hijjah is month 12, the month of Hajj.':`${en} is month ${i+1} of the Islamic year.`}));
const pickW=a=>a.map(i=>WUDU[i]);
const WDONE='Wudu is complete. Now we are clean and ready to pray.';
const ORDER=[
 {name:'First steps',note:'6 wudu steps',items:pickW([2,3,4,5,6,9]),cols:3,basin:true,done:WDONE},
 {name:'More steps',note:'8 wudu steps',items:pickW([2,3,4,5,6,7,8,9]),cols:4,basin:true,done:WDONE},
 {name:'All the steps',note:'10 wudu steps',items:WUDU,cols:5,basin:true,done:WDONE},
 {name:'Five daily prayers',note:'From dawn to night',items:PRAYERS,cols:5,intro:'Put the prayers in order',done:'These are the five daily prayers.'},
 {name:'Pictures only',note:'10 steps, no words, no hints',items:WUDU,cols:5,basin:true,noText:true,noHint:true,done:WDONE},
 {name:'Islamic months',note:'12 months of the year',items:MONTHS,cols:4,noHint:true,intro:'Put the months in order',done:'You know all twelve months of the Islamic year.'},
 {name:'From memory',note:'10 steps, the cards turn over',items:WUDU,cols:5,basin:true,memory:true,noHint:true,done:WDONE}
];

function startOrder(lv){
  const L=ORDER[lv],order=L.items,n=order.length;let placed=0,misses=0,hintT=null,hidden=false;
  const intro=L.intro||'Put the steps in order';
  stage.innerHTML=`<div class="wudu${L.noText?' notext':''}">
    ${L.basin?`<svg class="basin" viewBox="0 0 200 104">
      <defs><clipPath id="bowl"><path d="M22 44H178C178 84 150 98 100 98S22 84 22 44Z"/></clipPath></defs>
      <path d="M150 6h-34a10 10 0 0 0-10 10v10" stroke="#B9C4BF" stroke-width="9" fill="none" stroke-linecap="round"/>
      <rect x="146" y="0" width="12" height="44" rx="4" fill="#B9C4BF"/>
      <g class="dropfall">${drop(106,30)}</g>
      <path d="M22 44H178C178 84 150 98 100 98S22 84 22 44Z" fill="#FFF9EF"/>
      <g clip-path="url(#bowl)"><g id="water" style="transform:translateY(56px)"><rect x="0" y="44" width="200" height="60" fill="#7CC4D8"/><path d="M0 44q12.5-5 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v6H0z" fill="#A5DBEA"/></g></g>
      <path d="M22 44H178C178 84 150 98 100 98S22 84 22 44Z" fill="none" stroke="#1F5F5B" stroke-width="4"/>
      <rect x="14" y="40" width="172" height="8" rx="4" fill="#1F5F5B"/>
    </svg>`:'<div style="height:14px"></div>'}
    <p class="cap" id="cap">${L.memory?'Look carefully…':intro}</p>
    <div class="wgrid slots" id="slots" style="--cols:${L.cols}"></div>
    <div class="wgrid" id="wtray" style="--cols:${L.cols};padding:0 10px"></div>
  </div>`;
  const slotsEl=$('#slots'),trayEl=$('#wtray'),cap=$('#cap'),water=$('#water');
  const slots=order.map((_,i)=>{const s=el('div','slot',`<span class="num">${i+1}</span>`);s.dataset.i=i;slotsEl.appendChild(s);return s});
  let idx=shuffle(order.map((_,i)=>i));
  if(idx.every((v,i)=>v===i))idx.reverse();
  const cards=[];
  idx.forEach(i=>{
    const cell=el('div','wcell'),c=el('button','wcard'+(order[i].txt?' txt':''),`${order[i].icon}<span>${order[i].en}</span>`);
    c.dataset.i=i;cell.appendChild(c);trayEl.appendChild(cell);cards[i]=c;bind(c,i);
  });
  const meta=()=>setMeta(`${placed} / ${n}`);meta();
  const nextEmpty=()=>slots.findIndex(s=>!s.classList.contains('full'));
  if(L.memory)later(()=>{hidden=true;cards.forEach(c=>{if(!c.classList.contains('placed'))c.classList.add('down')});cap.textContent='Now tap them in order'},7000);
  function clearHint(){$$('.hint',stage).forEach(e=>e.classList.remove('hint'))}
  function armHint(){
    clearTimeout(hintT);clearHint();if(L.noHint)return;
    hintT=later(()=>{const k=nextEmpty();if(k<0)return;slots[k].classList.add('hint');cards[k].classList.add('hint')},10000);
  }
  function nope(c){
    misses++;sfx.nope();c.classList.add('back');c.style.transform='';
    if(hidden){c.classList.remove('down');later(()=>{if(!c.classList.contains('placed'))c.classList.add('down')},1300)}
    later(()=>{c.classList.remove('back');
      c.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'none'}],{duration:320})},40);
  }
  function place(c,i){
    const a=c.getBoundingClientRect();
    c.style.transform='';c.classList.remove('drag','down');slots[i].appendChild(c);slots[i].classList.add('full');c.classList.add('placed');
    const b=c.getBoundingClientRect();
    c.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
    placed++;meta();sfx.place();track('steps',1);
    if(water)water.style.transform=`translateY(${56*(1-placed/n)}px)`;
    const st=order[i];
    cap.innerHTML=S.labels?`<span>${st.why}</span><span class="ar">${st.ar}</span>`:`<span>${st.why}</span>`;
    say(st.why);
    if(placed===n){clearTimeout(hintT);clearHint();
      const stars=misses<=1?3:misses<=5?2:1;
      later(()=>finish('Alhamdulillah!',L.done,stars),1500)}
    else armHint();
  }
  function bind(c,i){
    let st=null,dragging=false;
    c.addEventListener('pointerdown',e=>{
      if(c.classList.contains('placed')||st)return;e.preventDefault();
      try{c.setPointerCapture(e.pointerId)}catch(_){}
      st={x:e.clientX,y:e.clientY};dragging=false;clearHint();
    });
    c.addEventListener('pointermove',e=>{
      if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
      if(!dragging&&Math.hypot(dx,dy)>8){dragging=true;c.classList.add('drag');sfx.pick()}
      if(dragging)c.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`;
    });
    const end=e=>{
      if(!st)return;st=null;
      if(dragging){
        dragging=false;
        const s=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('slot'));
        c.classList.remove('drag');
        if(s&&!s.classList.contains('full')){+s.dataset.i===i?place(c,i):nope(c)}
        else{c.classList.add('back');c.style.transform='';later(()=>c.classList.remove('back'),320)}
      }else if(e.type==='pointerup'){
        const k=nextEmpty();k===i?place(c,i):nope(c);
      }
      if(placed<n)armHint();
    };
    c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  }
  armHint();
}
GAMES.wudu={title:'In Order',levels:ORDER.map(l=>l.name),notes:ORDER.map(l=>l.note),memory:[6],start:startOrder};
