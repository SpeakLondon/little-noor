"use strict";
/* Hajj season: get Mina, Muzdalifah and Arafah ready, then welcome pilgrims in Dhul Hijjah */
const HSITE={
  mina:{n:'Mina',d:'Tents where the pilgrims stay.',x:78},
  muz:{n:'Muzdalifah',d:'Open ground and lamps for the night.',x:182},
  arafah:{n:'Arafah',d:'Shade and water for the day of Arafah.',x:288}
};
const HSCAP=[40,100,250,600,1500,4000,10000,25000];
const HSCOST=[800,2500,6000,15000,35000,80000,160000];
/* each step of Hajj is something the child does, not a Continue button */
const HSTAGE=[
  {s:'mina',t:'8 Dhul Hijjah · Mina',x:'The pilgrims travel to Mina and stay in tents. Tap the glowing arrow to lead them along the road.',need:3,done:'You reached Mina. The pilgrims rest in their tents.'},
  {s:'arafah',t:'9 Dhul Hijjah · Arafah',x:'The most important day of Hajj. The pilgrims stand and make du\'a until sunset. Press and hold the sun until it sets.',need:1,hold:1,done:'The sun has set. Now the pilgrims go to Muzdalifah.'},
  {s:'muz',t:'The night · Muzdalifah',x:'The pilgrims rest under the open sky and gather small pebbles. Tap the seven glowing pebbles.',need:7,night:1,done:'Seven pebbles, ready for tomorrow.'},
  {s:'mina',t:'10 Dhul Hijjah · Mina',x:'It is Eid al-Adha. The pilgrims throw seven small pebbles at the pillar called Jamrat al-Aqabah. Tap the pillar seven times.',need:7,done:'Eid Mubarak! The pilgrims celebrate Eid al-Adha.'},
  {s:'kaaba',t:'Makkah · Tawaf',x:'The pilgrims return to the Kaaba and walk around it seven times. Tap the Kaaba for each round.',need:7,done:'Seven rounds. The Hajj is complete, alhamdulillah.'}
];
const hStepDone=r=>{const st=HSTAGE[r.st];return st.hold?(r.hold||0)>=1:(r.p||0)>=st.need};
function hPlayLayer(r){
  const st=HSTAGE[r.st],p=r.p||0,ok=hStepDone(r),glow=(x,y,rr)=>ok?'':`<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="#F5C24C" stroke-width="3" stroke-dasharray="4 4" class="st-pulse" pointer-events="none"/>`;
  const cnt=st.hold?'':`<g><rect x="140" y="-150" width="80" height="34" rx="17" fill="#FFF7EA" stroke="#23233A" stroke-width="2.5"/><text x="180" y="-127" text-anchor="middle" font-size="18" font-weight="700" fill="#23233A">${Math.min(p,st.need)} / ${st.need}</text></g>`;
  if(r.st===0){const x=30+(HSITE.mina.x-30)*p/3+34;return cnt+(ok?'':`<g data-h="go" style="cursor:pointer"><circle cx="${x}" cy="196" r="22" fill="transparent"/><path d="M${x-9} 188h10v-6l12 14-12 14v-6h-10z" fill="#F5C24C" stroke="#23233A" stroke-width="2" stroke-linejoin="round"/>${glow(x+1,196,20)}</g>`)}
  if(r.st===1){const y=-70+(r.hold||0)*230;return `<g data-h="sun" id="hSun" style="cursor:pointer;transform:translate(0px,${y}px)"><circle cx="300" cy="0" r="34" fill="transparent"/><circle cx="300" cy="0" r="20" fill="#F5C24C" stroke="#23233A" stroke-width="2.5"/>${glow(300,0,28)}</g>`}
  if(r.st===2){let o=cnt;for(let i=0;i<7;i++){const x=HSITE.muz.x-48+i*16,y=212+(i%2)*10,got=i<p;o+=got?'':`<g data-h="peb" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><ellipse cx="${x}" cy="${y}" rx="4" ry="3" fill="#C9CDDA" stroke="#23233A" stroke-width="1.2"/>${i===p?glow(x,y,10):''}</g>`}return o}
  if(r.st===3){const x=HSITE.mina.x+40;return cnt+`<g data-h="pillar" style="cursor:pointer"><rect x="${x-22}" y="120" width="44" height="80" fill="transparent"/><rect x="${x-7}" y="136" width="14" height="52" rx="3" fill="#E8E1D0" stroke="#23233A" stroke-width="2.5"/><rect x="${x-14}" y="186" width="28" height="8" rx="2" fill="#C9B79A" stroke="#23233A" stroke-width="2"/>${glow(x,160,26)}</g>`}
  if(r.st===4){const a=-p*Math.PI*2/7;let back='',front='';for(let i=0;i<20;i++){const b=a+i*Math.PI/10,f=`<g transform="translate(${(180+Math.cos(b)*80).toFixed(1)} ${(60+Math.sin(b)*30).toFixed(1)}) scale(1.3)">${pfig(LOOKS[0])}</g>`;if(Math.sin(b)<0)back+=f;else front+=f}
    return cnt+`<ellipse cx="180" cy="62" rx="100" ry="38" fill="#F2ECDF" stroke="#23233A" stroke-width="2.5"/>${back}<g data-h="kaaba" style="cursor:pointer"><rect x="130" y="-10" width="100" height="90" fill="transparent"/><path d="M180 30l26-10v40l-26 10z" fill="#0D0D0D" stroke="#23233A" stroke-width="2"/><path d="M180 30l-26-10v40l26 10z" fill="#1C1C1C" stroke="#23233A" stroke-width="2"/><path d="M154 20l26-10 26 10-26 10z" fill="#2E2E2E" stroke="#23233A" stroke-width="2"/><path d="M154 28l26 10 26-10" stroke="#E0A83A" stroke-width="3" fill="none"/>${glow(180,40,40)}</g>${front}`}
  return '';
}
let hSel=null,hN=0;
const hPrice=()=>8+6*S.city.haram;
const hBoost=()=>1+Math.min(1,(S.city.convoy||0)/100);   // pilgrims welcomed on the notice board make Hajj better
const hMax=()=>{const h=S.city.hajj;return Math.min(HSCAP[h.mina-1],HSCAP[h.muz-1],HSCAP[h.arafah-1])};
const hStep=m=>m>=5000?250:m>=1000?50:m>=200?10:5;

function hajjScene(){
  const h=S.city.hajj,run=h.run,st=run?HSTAGE[run.st]:null,night=st&&st.night;
  const lab=(id)=>{const s=HSITE[id];return `<text x="${s.x}" y="236" text-anchor="middle" font-size="13" font-weight="800" fill="${night?'#fff':'#23403D'}">${s.n}</text><text x="${s.x}" y="251" text-anchor="middle" font-size="10" font-weight="700" fill="${night?'#C9D6E8':'#6B7F7C'}">Level ${h[id]} · ${fmt(HSCAP[h[id]-1])}</text>`};
  const sky=night?'#16284A':'#BFE3EA';
  $('#hScene').parentNode.style.background=`linear-gradient(${sky} 60%,${night?'#4A5570':'#EAD6AC'} 60%)`;
  let o=`<rect y="-200" width="360" height="460" fill="${sky}"/>`;
  o+=night?`<circle cx="300" cy="-60" r="15" fill="#FFF1B8"/><circle cx="293" cy="-65" r="13" fill="#16284A"/><g fill="#fff">${[[40,-90],[90,12],[150,-130],[210,-40],[250,-150],[330,40],[20,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>`:(run&&run.st===1?'':`<circle cx="300" cy="-60" r="18" fill="#FFF1B8"/>`);
  o+=`<path d="M0 120q40-46 80-10t70-18 80 14 70-30 60 26V260H0z" fill="${night?'#3B4660':'#D9BE8E'}"/><path d="M0 150q90-22 180-6t180-8V260H0z" fill="${night?'#4A5570':'#EAD6AC'}"/>`;
  o+=`<path d="M12 196H348" stroke="${night?'#77829C':'#C7A873'}" stroke-width="9" stroke-linecap="round"/><path d="M12 196H348" stroke="${night?'#A9B3C9':'#F1E0B9'}" stroke-width="1.5" stroke-dasharray="5 7"/>`;
  // Makkah marker
  if(!(run&&run.st===4))o+=`<g><rect x="6" y="170" width="16" height="17" fill="#1C1C1C"/><rect x="6" y="174" width="16" height="3" fill="#E0A83A"/></g>`;
  // Mina: rows of tents
  let m='';const nt=Math.min(18,3+h.mina*2);
  for(let i=0;i<nt;i++){const r=i%3,cx=HSITE.mina.x-36+Math.floor(i/3)*14+r*4,cy=180-r*13;m+=`<path d="M${cx-7} ${cy}l7-10 7 10z" fill="#fff" stroke="#D8CEB8" stroke-width=".8"/>`}
  // Muzdalifah: lamps on open ground
  let z=`<ellipse cx="${HSITE.muz.x}" cy="174" rx="40" ry="11" fill="${night?'#5A6684':'#DDC592'}"/>`;
  for(let i=0;i<Math.min(8,h.muz+1);i++){const cx=HSITE.muz.x-35+i*10;z+=`<path d="M${cx} 176v-18" stroke="#7A6A50" stroke-width="1.6"/><circle cx="${cx}" cy="156" r="${night?4:2.6}" fill="#FFE08A" opacity="${night?.95:.8}"/>`}
  // Arafah: the hill and shade
  let a=`<path d="M${HSITE.arafah.x-34} 180q30-52 64 0z" fill="${night?'#6B7690':'#C9A873'}"/><rect x="${HSITE.arafah.x-3}" y="141" width="5" height="14" fill="#fff"/>`;
  for(let i=0;i<Math.min(7,h.arafah);i++){const cx=HSITE.arafah.x-42+i*13,cy=186-(i%2)*4;a+=`<rect x="${cx-1}" y="${cy-8}" width="2" height="8" fill="#8A5A34"/><circle cx="${cx}" cy="${cy-11}" r="5" fill="#6E8F3E"/>`}
  const grp=(id,body)=>`<g data-s="${id}" style="cursor:pointer">${hSel===id?`<ellipse cx="${HSITE[id].x}" cy="182" rx="52" ry="58" fill="rgba(224,168,58,.2)" stroke="#E0A83A" stroke-width="2.5"/>`:''}<rect x="${HSITE[id].x-52}" y="120" width="104" height="136" fill="transparent"/>${body}${lab(id)}</g>`;
  o+=grp('mina',m)+grp('muz',z)+grp('arafah',a);
  // the pilgrims at the place they are now
  if(st){
    const cx=run.st===0?30+(HSITE.mina.x-30)*(run.p||0)/3:st.s==='kaaba'?30:HSITE[st.s].x,nd=run.st===4?0:Math.min(46,10+Math.round(run.n/8));
    for(let i=0;i<nd;i++){const x=cx+((i*37)%70)-35,y=188+((i*53)%22);o+=`<g transform="translate(${st.s==='kaaba'?cx+((i*37)%36):x} ${y}) scale(.8)">${pfig(LOOKS[0])}</g>`}
  }
  if(run)o+=hPlayLayer(run);
  $('#hScene').innerHTML=o;
}
function hajjHud(){
  const c=S.city;
  $('#hCoins').textContent=fmt(c.coins);$('#hMonth').textContent=HM[c.cal.m];
  $$('[data-cost]',$('#hSheet')).forEach(e=>e.classList.toggle('poor',c.coins<+e.dataset.cost));
  const w=$('#hWait');if(w)w.textContent=fdur(hajjIn());
  if(w&&hajjOpen())hajjSheet();
}
function hajjSheet(){
  const sh=$('#hSheet'),c=cfix(),h=c.hajj,L=c.haram;
  const X=`<button class="x" data-a="x" aria-label="Close">✕</button>`;
  if(h.run){
    const st=HSTAGE[h.run.st],last=h.run.st===HSTAGE.length-1,ok=hStepDone(h.run);
    sh.innerHTML=`<div class="hd"><b>${st.t}</b><small>${fmt(h.run.n)} pilgrims</small></div>
      <p class="hx">${ok?st.done:st.x}</p>
      <div class="brow"><button class="btn" data-a="next"${ok?'':' disabled'}>${last?'Finish Hajj':'Continue'}<small>${last?'+'+fmt(Math.round(h.run.n*hPrice()*3*hBoost()))+' coins':'Step '+(h.run.st+1)+' of '+HSTAGE.length}</small></button></div>`;
  }else if(hSel){
    const s=HSITE[hSel],lv=h[hSel],top=lv>=MAXL,gate=lv>=L;
    sh.innerHTML=`<div class="hd"><b>${s.n}</b><small>Level ${lv}</small>${X}</div>
      <p class="hx">${s.d} Room for ${fmt(HSCAP[lv-1])} pilgrims${top?'.':', next level '+fmt(HSCAP[lv])+'.'}</p>
      <div class="brow">${top?'':gate?`<button class="btn" disabled>Improve<small>Needs Kaaba level ${lv+1}</small></button>`:`<button class="btn" data-a="sup" data-cost="${HSCOST[lv-1]}">Improve ${s.n}<small>${fmt(HSCOST[lv-1])} coins</small></button>`}</div>`;
  }else if(hajjOpen()){
    const mx=hMax(),stp=hStep(mx);hN=Math.max(stp,Math.min(mx,hN||mx));
    const small=Object.keys(HSITE).filter(k=>HSCAP[h[k]-1]===mx).map(k=>HSITE[k].n)[0];
    sh.innerHTML=`<div class="hd"><b>Welcome the pilgrims</b><small>Hajj ${h.done+1}</small></div>
      <p class="hx">How many pilgrims will you look after? You have room for ${fmt(mx)} (the smallest place is ${small}).</p>
      <div class="hrange"><input type="range" id="hRange" min="${stp}" max="${mx}" step="${stp}" value="${hN}"><b id="hNum">${fmt(hN)}</b></div>
      <div class="brow"><button class="btn" data-a="go" id="hGo" data-cost="${hN*hPrice()}">Start Hajj<small id="hCost">${fmt(hN*hPrice())} coins for food and travel</small></button></div>`;
  }else{
    sh.innerHTML=`<div class="hd"><b>Getting ready for Hajj</b><small>${h.done} done</small></div>
      <p class="hx">Hajj happens in the month of Dhul Hijjah. It comes in about <b id="hWait">${fdur(hajjIn())}</b>.<br>Tap Mina, Muzdalifah or Arafah to make room for more pilgrims.</p>`;
  }
  hajjHud();
}
function hajjAct(a){
  const c=S.city,h=c.hajj;
  const pay=n=>{if(c.coins<n){sfx.nope();return false}c.coins-=n;return true};
  if(a==='x')hSel=null;
  else if(a==='sup'){if(h[hSel]>=c.haram||!pay(HSCOST[h[hSel]-1]))return;h[hSel]++;hN=0;sfx.place();track('city',1)}
  else if(a==='go'){if(!hajjOpen()||!pay(hN*hPrice()))return;h.run={n:hN,st:0};hSel=null;sfx.win()}
  else if(a==='next'){
    if(!hStepDone(h.run))return;
    if(h.run.st<HSTAGE.length-1){h.run.st++;h.run.p=0;h.run.hold=0;sfx.place()}
    else{
      const rew=Math.round(h.run.n*hPrice()*3*hBoost());c.convoy=0;c.coins+=rew;h.done++;h.run=null;c.cal={m:0,t:Date.now()};
      sfx.win();addXP(40);track('city',1);toast('🕋','Hajj complete','The pilgrims thank you: +'+fmt(rew)+' coins');
    }
  }else return;
  save();hajjScene();hajjSheet();checkBadges();
}
function openHajj(){
  leave();cur={game:'hajj'};show('hajj');hSel=null;
  hajjScene();hajjSheet();
  cleanup=save;
}
let hHoldT=0;
$('#hScene').addEventListener('pointerdown',e=>{
  const r=S.city.hajj.run;if(!r||!e.target.closest('[data-h="sun"]')||hStepDone(r))return;
  clearInterval(hHoldT);sfx.pick();
  hHoldT=setInterval(()=>{r.hold=Math.min(1,(r.hold||0)+.025);const sun=$('#hSun');if(sun)sun.style.transform=`translate(0px,${-70+r.hold*230}px)`;
    if(r.hold>=1){clearInterval(hHoldT);sfx.win();save();hajjScene();hajjSheet()}},100);
});
['pointerup','pointerleave','pointercancel'].forEach(t=>$('#hScene').addEventListener(t,()=>clearInterval(hHoldT)));
$('#hScene').addEventListener('click',e=>{
  const r=S.city.hajj.run;
  if(r){const t=e.target.closest('[data-h]');if(!t||t.dataset.h==='sun'||hStepDone(r))return;
    r.p=(r.p||0)+1;sfx[hStepDone(r)?'win':'place']();save();hajjScene();hajjSheet();return}
  const t=e.target.closest('[data-s]');if(!t)return;
  hSel=hSel===t.dataset.s?null:t.dataset.s;sfx.pick();hajjScene();hajjSheet();
});
$('#hSheet').addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(t)hajjAct(t.dataset.a);
});
$('#hSheet').addEventListener('input',e=>{
  if(e.target.id!=='hRange')return;
  hN=+e.target.value;$('#hNum').textContent=fmt(hN);
  $('#hCost').textContent=fmt(hN*hPrice())+' coins for food and travel';
  $('#hGo').dataset.cost=hN*hPrice();hajjHud();
});
$('#hBack').onclick=()=>{sfx.pick();openCity()};
