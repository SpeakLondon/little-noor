"use strict";
/* Serve at the Haram: short rounds where groups of pilgrims arrive with a need and you help them.
   This is the game's peaceful version of a Clash of Clans attack: the main way to earn coins and stone. */
const SV_INK='#23233A';
const SVN={
  water:{n:'Water',stock:'water',has:c=>svHas(c,'zamzam'),ic:`<path d="M0-9C-5-2-7 1-7 4a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill="#8FB5F0" stroke="${SV_INK}" stroke-width="1.8"/>`},
  food:{n:'Food',stock:'food',has:c=>svHas(c,'food'),ic:`<path d="M-9-1h18a9 8 0 0 1-18 0z" fill="#F4937C" stroke="${SV_INK}" stroke-width="1.8"/><path d="M-4-4q2-4 4 0M2-5q2-4 4 0" stroke="${SV_INK}" fill="none" stroke-width="1.5" stroke-linecap="round"/>`},
  shade:{n:'Shade',has:c=>svHas(c,'tent'),ic:`<path d="M-10 0a10 9 0 0 1 20 0z" fill="#F5C24C" stroke="${SV_INK}" stroke-width="1.8"/><path d="M0 0v9" stroke="${SV_INK}" stroke-width="2" stroke-linecap="round"/>`},
  guide:{n:'Guide flag',has:c=>Object.values(c.g).some(b=>b.t==='road'),ic:`<path d="M-4 9V-9" stroke="${SV_INK}" stroke-width="2" stroke-linecap="round"/><path d="M-4-9h11l-3 4 3 4h-11z" fill="#6FAE6A" stroke="${SV_INK}" stroke-width="1.6" stroke-linejoin="round"/>`},
  carpet:{n:'Prayer carpet',has:c=>c.haram>=2,ic:`<rect x="-6" y="-9" width="12" height="18" rx="1.5" fill="#B5473C" stroke="${SV_INK}" stroke-width="1.6"/><path d="M-3-4l3-3 3 3" fill="none" stroke="#F5C24C" stroke-width="1.5"/>`}
};
const svHas=(c,t)=>Object.values(c.g).some(b=>b.t===t&&!b.nw);
const SV_ENTRY=[[24,88],[336,88],[14,286],[346,286],[66,500],[294,500]];
const SV_K=[180,262];
const SV_LV=[{coins:0,stone:0},{coins:400,stone:5},{coins:1500,stone:10},{coins:5000,stone:20},{coins:15000,stone:30}];
const svS=()=>{const c=S.city;c.srv=c.srv||{lv:1,rest:0,best:0,day:'',rounds:0};return c.srv};
const svHelpers=c=>2+Math.min(3,Object.values(c.g).filter(b=>b.t==='guard'&&!b.nw).length)+(svS().lv>=3)+(svS().lv>=5);
const svRestMs=c=>Math.max(120000,300000-Object.values(c.g).filter(b=>b.t==='guard'&&!b.nw).reduce((a,b)=>a+b.lv,0)*20000);
const svServeMs=()=>3000-400*(svS().lv-1);
const svNeedsOn=c=>Object.keys(SVN).filter(k=>SVN[k].has(c));
const svReady=()=>Date.now()>=svS().rest;
let SV=null,svRaf=0;

/* ---------- the scene ---------- */
const svIc=(k,s=1)=>`<g transform="scale(${s})">${SVN[k].ic}</g>`;
function svBase(){
  const [kx,ky]=SV_K;let o=`<rect x="-40" y="-40" width="440" height="600" fill="#F3DCAE"/>`;
  for(const [x,y] of SV_ENTRY)o+=`<path d="M${x} ${y}L${kx} ${ky}" stroke="#E6C27F" stroke-width="22" stroke-linecap="round"/><path d="M${x} ${y}L${kx} ${ky}" stroke="#FBEACB" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
  o+=`<ellipse cx="${kx}" cy="${ky+4}" rx="132" ry="78" fill="#EFE6D2" stroke="${SV_INK}" stroke-width="2.5"/><ellipse cx="${kx}" cy="${ky}" rx="96" ry="54" fill="#FBF8F0" stroke="${SV_INK}" stroke-width="2"/>`;
  for(let i=0;i<16;i++){const a=i*Math.PI/8,x=kx+Math.cos(a)*120,y=ky+4+Math.sin(a)*70;o+=`<circle cx="${x.toFixed(1)}" cy="${(y-6).toFixed(1)}" r="4" fill="#fff" stroke="${SV_INK}" stroke-width="1.4"/>`}
  o+=`<g id="svTawB"></g><g transform="translate(${kx} ${ky})"><path d="M0-14l30-12v40L0 26z" fill="#0D0D0D" stroke="${SV_INK}" stroke-width="2"/><path d="M0-14l-30-12v40L0 26z" fill="#1C1C1C" stroke="${SV_INK}" stroke-width="2"/><path d="M-30-26l30-12 30 12-30 12z" fill="#2E2E2E" stroke="${SV_INK}" stroke-width="2"/><path d="M-30-16L0-4 30-16" stroke="#E0A83A" stroke-width="4" fill="none"/></g><g id="svTawF"></g><g id="svGroups"></g><g id="svFx" pointer-events="none"></g>`;
  return o;
}
function svTawaf(t){
  const [kx,ky]=SV_K;let b='',f='';
  for(let i=0;i<14;i++){const a=-t*.25+i*Math.PI*2/14,x=kx+Math.cos(a)*70,y=ky+Math.sin(a)*38,g=`<g transform="translate(${x.toFixed(1)} ${(y+8).toFixed(1)}) scale(1.4)">${pfig(LOOKS[0])}</g>`;if(Math.sin(a)<0)b+=g;else f+=g}
  $('#svTawB').innerHTML=b;$('#svTawF').innerHTML=f;
}
function svGroupSvg(g){
  let figs='';const n=g.vip?6:g.n;
  for(let i=0;i<n;i++){const dx=(i%3-1)*11+(i>2?5:0),dy=(i>2?9:0);figs+=`<g transform="translate(${dx} ${dy}) scale(1.6)">${pfig(LOOKS[g.look])}</g>`}
  if(g.vip)figs=(S.animals?`<g transform="translate(-30 6) scale(1.6)">${camelFig(0,0)}</g>`:'')+figs;
  const w=g.need.length*34;
  const bub=g.need.map((k,i)=>`<g transform="translate(${-w/2+17+i*34} -58)"><circle r="16" fill="#fff" stroke="${SV_INK}" stroke-width="2"/>${svIc(k,1.05)}${g.got.includes(k)?`<circle r="16" fill="rgba(111,174,106,.85)"/><path d="M-6 0l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`:''}</g>`).join('');
  return `<circle r="42" cy="-20" fill="transparent"/>${g.vip?`<ellipse rx="34" ry="12" cy="8" fill="rgba(245,194,76,.35)"/>`:''}${figs}<g class="svbub">${bub}<rect x="${-w/2}" y="-80" width="${w}" height="6" rx="3" fill="#E1E4F7" stroke="${SV_INK}" stroke-width="1.2"/><rect class="svpat" x="${-w/2}" y="-80" width="${w}" height="6" rx="3" fill="#6FAE6A"/></g>`;
}

/* ---------- a round ---------- */
function svStart(){
  const c=cfix(),on=svNeedsOn(c);
  if(!svReady()){sfx.nope();return}
  if(!on.length){toast('💧','Build a Zamzam well first','Pilgrims need water when they arrive');return}
  const L=c.haram;
  SV={on,total:Math.min(14,6+L),spawned:0,maxC:Math.min(4,2+Math.floor(L/3)),groups:[],served:0,missed:0,coins:0,stone:0,next:1.2,t:0,last:performance.now(),sel:null,busy:[],id:0,
      pat:(S.gentle?60:22)*(1+.1*(svS().lv-1)),vip:L>=2&&Math.random()<.5?2+Math.floor(Math.random()*4):-1};
  $('#svCard').hidden=true;$('#svScene').innerHTML=svBase();svTray();svTop();sfx.win();
  cancelAnimationFrame(svRaf);svRaf=requestAnimationFrame(svLoop);
}
function svSpawn(){
  const c=S.city,free=SV_ENTRY.map((_,i)=>i).filter(i=>!SV.groups.some(g=>g.e===i&&g.st!=='gone'));if(!free.length)return;
  const e=free[Math.floor(Math.random()*free.length)],vip=SV.spawned===SV.vip,L=c.haram;
  const pool=shuffle(SV.on.slice()),k=vip?Math.min(pool.length,3):(L>=3&&Math.random()<.3?Math.min(2,pool.length):1);
  const g={id:++SV.id,e,n:2+Math.floor(Math.random()*4),look:Math.floor(Math.random()*Math.min(LOOKS.length,1+L)),need:pool.slice(0,k),got:[],st:'walk',p:0,pat:1,vip};
  const [ex,ey]=SV_ENTRY[e],[kx,ky]=SV_K,a=Math.atan2(ey-ky,ex-kx);
  g.from=[ex,ey];g.to=[kx+Math.cos(a)*150,ky+Math.sin(a)*96];g.ring=[kx+Math.cos(a)*86,ky+Math.sin(a)*48];
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.setAttribute('class','svgrp');el.dataset.g=g.id;el.innerHTML=svGroupSvg(g);
  $('#svGroups').appendChild(el);g.el=el;SV.groups.push(g);SV.spawned++;svTop();
}
function svLoop(now){
  if(!SV||!$('#serve').classList.contains('active')){SV=null;return}
  const dt=Math.min(.05,(now-SV.last)/1000);SV.last=now;SV.t+=dt;
  SV.next-=dt;const active=SV.groups.filter(g=>g.st==='walk'||g.st==='wait').length;
  if(SV.next<=0&&SV.spawned<SV.total&&active<SV.maxC){svSpawn();SV.next=3.5+Math.random()*2.5}
  for(const g of SV.groups){
    if(g.st==='walk'){g.p=Math.min(1,g.p+dt/4.2);if(g.p>=1)g.st='wait'}
    else if(g.st==='wait'){g.pat-=dt/(SV.pat*(g.vip?1.4:1));if(g.pat<=0){g.st='leave';g.p=1;SV.missed++;g.el.classList.add('miss');svTop()}}
    else if(g.st==='leave'){g.p-=dt/3;if(g.p<=0){g.st='gone';g.el.remove()}}
    else if(g.st==='in'){g.p=Math.min(1,g.p+dt/1.4);if(g.p>=1){g.st='gone';g.el.remove()}}
    if(g.st==='gone')continue;
    let x,y,op=1;
    if(g.st==='in'){x=g.to[0]+(g.ring[0]-g.to[0])*g.p;y=g.to[1]+(g.ring[1]-g.to[1])*g.p;op=1-g.p}
    else{x=g.from[0]+(g.to[0]-g.from[0])*g.p;y=g.from[1]+(g.to[1]-g.from[1])*g.p;if(g.st==='leave')op=g.p}
    g.el.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);g.el.style.opacity=op;
    const pb=g.el.querySelector('.svpat');if(pb){const w=g.need.length*34;pb.setAttribute('width',Math.max(0,w*g.pat).toFixed(1));pb.setAttribute('fill',g.pat>.5?'#6FAE6A':g.pat>.25?'#F5C24C':'#F4937C')}
  }
  svTawaf(SV.t);
  const busyBefore=SV.busy.length;SV.busy=SV.busy.filter(u=>u>now);if(SV.busy.length!==busyBefore)svTop();
  if(SV.spawned>=SV.total&&SV.groups.every(g=>g.st==='gone'||g.st==='in'||g.st==='leave')&&SV.groups.every(g=>g.st==='gone')){svEnd();return}
  svRaf=requestAnimationFrame(svLoop);
}
function svTray(){
  const c=S.city;
  $('#svTray').innerHTML=SV.on.map(k=>{const st=SVN[k].stock,n=st?Math.floor(c.res[st]||0):null,off=st&&n<1;
    return `<button class="svit${SV.sel===k?' on':''}${off?' off':''}" data-s="${k}"><svg viewBox="-13 -13 26 26">${SVN[k].ic}</svg><b>${SVN[k].n}</b><small>${st?n:'always'}</small></button>`}).join('');
}
function svTop(){
  if(!SV)return;const h=svHelpers(S.city),free=h-SV.busy.length;
  $('#svTop').innerHTML=`<span>Groups ${Math.min(SV.spawned,SV.total)} / ${SV.total}</span><span class="svh">${Array.from({length:h},(_,i)=>`<i class="${i<free?'on':''}"></i>`).join('')}<small>helpers</small></span><span>✓ ${SV.served}</span>`;
}
function svServe(g,k){
  const c=S.city,st=SVN[k].stock;
  if(!g.need.includes(k)||g.got.includes(k)){sfx.nope();g.el.classList.remove('shake');void g.el.getBoundingClientRect();g.el.classList.add('shake');return}
  if(st&&(c.res[st]||0)<1){sfx.nope();toast('💧',`No ${SVN[k].n.toLowerCase()} left`,st==='water'?'Zamzam wells make more water':'Food kitchens make more food');return}
  if(SV.busy.length>=svHelpers(c)){sfx.nope();toast('🙋','All helpers are busy','One will be free in a moment');return}
  if(st)c.res[st]-=1;
  SV.busy.push(performance.now()+svServeMs());g.got.push(k);sfx.place();
  const fx=document.createElementNS('http://www.w3.org/2000/svg','g'),m=g.el.getAttribute('transform');fx.setAttribute('transform',m);
  fx.innerHTML=`<g class="svpop">${svIc(k,1.6)}</g>`;$('#svFx').appendChild(fx);setTimeout(()=>fx.remove(),700);
  if(g.need.every(n=>g.got.includes(n))){
    g.st='in';g.p=0;const w=g.vip?3:1,coin=Math.round(Math.max(40,cityStats().rate*90))*w;SV.served++;SV.coins+=coin;SV.stone+=w;
    c.helped=(c.helped||0)+1;track('help',1);cFloat2(g,'+'+fmt(coin));sfx.coin();
  }
  g.el.innerHTML=svGroupSvg(g);svTray();svTop();
}
function cFloat2(g,txt){
  const t=document.createElementNS('http://www.w3.org/2000/svg','text'),m=g.el.getAttribute('transform');
  t.setAttribute('transform',m);t.setAttribute('y','-92');t.setAttribute('text-anchor','middle');t.setAttribute('class','cplus');t.textContent=txt;$('#svFx').appendChild(t);setTimeout(()=>t.remove(),800);
}
function svEnd(){
  const c=S.city,s=svS(),r=SV.served/SV.total,lan=r>=1?3:r>=.8?2:r>=.5?1:0,d=dayStr();
  let bonus=1;if(lan===3&&s.day!==d){bonus=1.5;s.day=d}
  const coins=Math.round(SV.coins*bonus),stone=SV.stone+lan*2;
  c.coins+=coins;c.stone=(c.stone||0)+stone;s.rest=Date.now()+svRestMs(c);s.rounds++;s.best=Math.max(s.best,lan);
  addXP(8+lan*4);track('city',1);sfx.win();save();
  $('#svTray').innerHTML='';
  $('#svCard').hidden=false;$('#svCard').innerHTML=`<h3>${lan===3?'Wonderful!':lan?'Well done!':'Thank you for helping'}</h3>
    <div class="svlan">${[0,1,2].map(i=>`<span class="${i<lan?'on':''}"></span>`).join('')}</div>
    <p>You helped ${SV.served} of ${SV.total} groups.</p>
    <div class="svrew"><span><i class="coin"></i>+${fmt(coins)}</span><span><i class="stone"></i>+${stone}</span>${bonus>1?'<span class="b">First 3 lanterns today!</span>':''}</div>
    <p class="svfact">Giving water to the pilgrims (siqayah) was an honoured job in Makkah.</p>
    <button class="btn" id="svHome">Back to the city</button>`;
  $('#svHome').onclick=()=>{sfx.pick();openCity()};
  SV=null;
}

/* ---------- getting ready ---------- */
function svPrep(){
  const c=cfix(),s=svS(),on=svNeedsOn(c),ready=svReady(),L=c.haram,up=SV_LV[s.lv];
  $('#svCard').hidden=false;$('#svTray').innerHTML='';$('#svTop').innerHTML='';
  const stock=on.map(k=>{const st=SVN[k].stock;return `<span class="svst"><svg viewBox="-13 -13 26 26">${SVN[k].ic}</svg>${st?Math.floor(c.res[st]||0):'✓'}</span>`}).join('');
  $('#svCard').innerHTML=`<h3>Serve at the Haram</h3>
    <p>Groups of pilgrims are coming. Tap a group, then tap what it needs. Help every group for 3 lanterns.</p>
    <div class="svstock">${stock||'<small>Build a Zamzam well to have water for the pilgrims.</small>'}</div>
    <div class="svrow"><span><b>${svHelpers(c)} helpers</b><small>Guard posts give more helpers and shorter rest.</small></span></div>
    <div class="svrow"><span><b>Helper level ${s.lv}</b><small>${s.lv<5?'Faster helping, more patient pilgrims':'Highest level'}</small></span>
      ${s.lv<5?`<button class="btn sm" id="svUp" data-cost="${up.coins}"${(c.coins<up.coins||(c.stone||0)<up.stone||L<s.lv+1)?' disabled':''}>Train<small>${L<s.lv+1?'Kaaba level '+(s.lv+1):fmt(up.coins)+' · '+up.stone+' stone'}</small></button>`:''}</div>
    <button class="btn" id="svGo"${ready&&on.length?'':' disabled'}>${ready?'Start':'Helpers rest · <span class="ctime" data-e="'+s.rest+'">'+fdur(s.rest-Date.now())+'</span>'}</button>`;
  $('#svGo').onclick=svStart;
  const u=$('#svUp');if(u)u.onclick=()=>{const p=SV_LV[s.lv];if(c.coins<p.coins||(c.stone||0)<p.stone||L<s.lv+1){sfx.nope();return}c.coins-=p.coins;c.stone-=p.stone;s.lv++;sfx.win();save();svPrep();svHud()};
}
function svHud(){
  const c=S.city;$('#svCoins').textContent=fmt(c.coins);$('#svStone').textContent=Math.floor(c.stone||0);
  $$('#serve .ctime').forEach(e=>e.textContent=fdur(+e.dataset.e-Date.now()));
  if(!SV&&!$('#svCard').hidden&&$('#svGo')&&$('#svGo').disabled&&svReady())svPrep();
}
function openServe(){
  leave();cur={game:'serve'};show('serve');SV=null;
  $('#svScene').innerHTML=svBase();svTawaf(0);svPrep();svHud();
  cleanup=()=>{cancelAnimationFrame(svRaf);SV=null;save()};
}
$('#svScene').addEventListener('click',e=>{
  if(!SV)return;const t=e.target.closest('.svgrp');if(!t)return;
  const g=SV.groups.find(x=>x.id===+t.dataset.g);if(!g||(g.st!=='wait'&&g.st!=='walk'))return;
  const left=g.need.filter(k=>!g.got.includes(k));
  if(SV.sel&&left.includes(SV.sel)){svServe(g,SV.sel);return}
  if(S.gentle&&left.length===1){svServe(g,left[0]);return}   // in gentle mode one tap is enough for small children
  SV.selG=g.id;SV.sel=null;svTray();$$('#svTray .svit').forEach(b=>b.classList.toggle('hint',left.includes(b.dataset.s)));
});
$('#svTray').addEventListener('click',e=>{
  if(!SV)return;const b=e.target.closest('.svit');if(!b)return;const k=b.dataset.s;sfx.pick();
  const g=SV.groups.find(x=>x.id===SV.selG&&(x.st==='wait'||x.st==='walk'));
  if(g&&g.need.includes(k)&&!g.got.includes(k)){svServe(g,k);if(g.st!=='in'){SV.sel=null}return}
  SV.sel=SV.sel===k?null:k;svTray();
});
$('#svBack').onclick=()=>{sfx.pick();openCity()};
$('#cServe').onclick=()=>{sfx.pick();openServe()};
