"use strict";
/* Hajj season: get Mina, Muzdalifah and Arafah ready, then welcome pilgrims in Dhul Hijjah */
const HSITE={
  mina:{n:'Mina',d:'Tents where the pilgrims stay.',x:78},
  muz:{n:'Muzdalifah',d:'Open ground and lamps for the night.',x:182},
  arafah:{n:'Arafah',d:'Shade and water for the day of Arafah.',x:288}
};
const HSCAP=[40,100,250,600,1500,4000,10000,25000];
const HSCOST=[800,2500,6000,15000,35000,80000,160000];
const HSTAGE=[
  {s:'mina',t:'8 Dhul Hijjah · Mina',x:'The pilgrims travel to Mina and stay in tents.'},
  {s:'arafah',t:'9 Dhul Hijjah · Arafah',x:'The most important day of Hajj. The pilgrims stand and make du\'a until sunset.'},
  {s:'muz',t:'The night · Muzdalifah',x:'The pilgrims rest under the open sky and gather small pebbles.',night:1},
  {s:'mina',t:'10 Dhul Hijjah · Mina',x:'It is Eid al-Adha. The pilgrims are back in Mina.'},
  {s:'kaaba',t:'Makkah',x:'The pilgrims return to the Kaaba for tawaf.'}
];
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
  o+=night?`<circle cx="300" cy="-60" r="15" fill="#FFF1B8"/><circle cx="293" cy="-65" r="13" fill="#16284A"/><g fill="#fff">${[[40,-90],[90,12],[150,-130],[210,-40],[250,-150],[330,40],[20,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>`:`<circle cx="300" cy="-60" r="18" fill="#FFF1B8"/>`;
  o+=`<path d="M0 120q40-46 80-10t70-18 80 14 70-30 60 26V260H0z" fill="${night?'#3B4660':'#D9BE8E'}"/><path d="M0 150q90-22 180-6t180-8V260H0z" fill="${night?'#4A5570':'#EAD6AC'}"/>`;
  o+=`<path d="M12 196H348" stroke="${night?'#77829C':'#C7A873'}" stroke-width="9" stroke-linecap="round"/><path d="M12 196H348" stroke="${night?'#A9B3C9':'#F1E0B9'}" stroke-width="1.5" stroke-dasharray="5 7"/>`;
  // Makkah marker
  o+=`<g><rect x="6" y="170" width="16" height="17" fill="#1C1C1C"/><rect x="6" y="174" width="16" height="3" fill="#E0A83A"/></g>`;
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
    const cx=st.s==='kaaba'?30:HSITE[st.s].x,nd=Math.min(46,10+Math.round(run.n/8));
    for(let i=0;i<nd;i++){const x=cx+((i*37)%70)-35,y=188+((i*53)%22);o+=`<g transform="translate(${st.s==='kaaba'?cx+((i*37)%36):x} ${y}) scale(.8)">${pfig(LOOKS[0])}</g>`}
  }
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
    const st=HSTAGE[h.run.st],last=h.run.st===HSTAGE.length-1;
    sh.innerHTML=`<div class="hd"><b>${st.t}</b><small>${fmt(h.run.n)} pilgrims</small></div>
      <p class="hx">${st.x}</p>
      <div class="brow"><button class="btn" data-a="next">${last?'Finish Hajj':'Continue'}<small>${last?'+'+fmt(Math.round(h.run.n*hPrice()*3*hBoost()))+' coins':'Step '+(h.run.st+1)+' of '+HSTAGE.length}</small></button></div>`;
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
    if(h.run.st<HSTAGE.length-1){h.run.st++;sfx.place()}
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
$('#hScene').addEventListener('click',e=>{
  const t=e.target.closest('[data-s]');if(!t||S.city.hajj.run)return;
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
