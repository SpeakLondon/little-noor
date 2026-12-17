"use strict";
/* Little Noor: shared state, sound, navigation, progress and the home screen */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>n<1000?String(Math.floor(n)):n<1e6?(n/1e3).toFixed(n<1e4?1:0)+'K':n<1e9?(n/1e6).toFixed(n<1e7?1:0)+'M':(n/1e9).toFixed(1)+'B';
const dayStr=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

/* ---------- state ---------- */
const newState=()=>({sound:true,nature:true,labels:true,voice:false,animals:true,
  done:{masjid:0,wudu:0,ark:0},stars:{masjid:[],wudu:[],ark:[]},
  xp:0,badges:{},streak:{last:'',n:0,best:0},daily:null,
  city:{coins:120,haram:1,g:{},last:Date.now()}});
/* Saving: a version number, three rolling backups, and a save that cannot be read is never overwritten */
const KEY=window.LN_KEY||'littleNoor',SAVE_V=2;      // the stand-alone caravan game keeps its own save
const readSave=r=>{try{const v=r&&JSON.parse(r);return v&&typeof v==='object'&&v.city&&v.city.g?v:null}catch(e){return null}};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
let S=newState(),saveFrom='new';
(function(){
  const raw=lsGet(KEY);let v=readSave(raw);
  if(raw&&!v){                                   // keep the damaged save aside and fall back to the newest backup
    lsSet(KEY+'.broken',raw);
    for(const k of ['.bak1','.bak2','.bak3']){v=readSave(lsGet(KEY+k));if(v){saveFrom='backup';break}}
  }else if(v)saveFrom='save';
  if(!v)return;
  S=Object.assign(newState(),v);
  S.done=Object.assign(newState().done,v.done||{});
  S.stars=Object.assign(newState().stars,v.stars||{});
  S.streak=Object.assign(newState().streak,v.streak||{});
  S.city=Object.assign(newState().city,v.city||{});
})();
const save=()=>{S.sv=SAVE_V;lsSet(KEY,JSON.stringify(S))};
/* copy the current save into the backup slots (on start and every ten minutes) */
function backupSave(){
  const cur=lsGet(KEY);if(!readSave(cur)||cur===lsGet(KEY+'.bak1'))return;
  const b1=lsGet(KEY+'.bak1'),b2=lsGet(KEY+'.bak2');
  if(b2)lsSet(KEY+'.bak3',b2);if(b1)lsSet(KEY+'.bak2',b1);lsSet(KEY+'.bak1',cur);
}
/* a backup code a parent can keep and paste back (also to move to a new phone) */
const bkSum=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h.toString(36)};
const bkMake=()=>{save();const b=btoa(unescape(encodeURIComponent(JSON.stringify(S))));return 'LN1.'+b+'.'+bkSum(b)};
const bkRead=code=>{const p=String(code).replace(/\s+/g,'').split('.');if(p.length!==3||p[0]!=='LN1'||bkSum(p[1])!==p[2])return null;try{return readSave(decodeURIComponent(escape(atob(p[1]))))}catch(e){return null}};

/* ---------- sound ---------- */
let ac;
function tone(f,t=0,d=.25,type='sine',g=.07){
  if(!S.sound)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),a=ac.createGain(),s=ac.currentTime+t;
    o.type=type;o.frequency.value=f;
    a.gain.setValueAtTime(0.0001,s);a.gain.linearRampToValueAtTime(g,s+.02);a.gain.exponentialRampToValueAtTime(.0001,s+d);
    o.connect(a);a.connect(ac.destination);o.start(s);o.stop(s+d+.05);
  }catch(e){}
}
/* soft natural sounds made from filtered noise: taps, knocks, swishes and one small bell, never melodies */
let noiseBuf=null;
function swish(t=0,d=.15,f=1200,q=1,g=.05,f2=0){
  if(!S.sound)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),a=ac.createGain(),s=ac.currentTime+t;
    src.buffer=noiseBuf;fl.type='bandpass';fl.Q.value=q;fl.frequency.setValueAtTime(f,s);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,s+d);
    a.gain.setValueAtTime(.0001,s);a.gain.linearRampToValueAtTime(g,s+Math.min(.03,d/3));a.gain.exponentialRampToValueAtTime(.0001,s+d);
    src.connect(fl);fl.connect(a);a.connect(ac.destination);src.start(s);src.stop(s+d+.05);
  }catch(e){}
}
const sfx={
  pick:()=>swish(0,.06,2600,2,.06),
  place:()=>{tone(170,0,.14,'sine',.09);swish(0,.08,900,1.2,.05)},
  nope:()=>tone(150,0,.2,'sine',.06),
  flip:()=>swish(0,.2,700,.8,.05,3200),
  coin:()=>tone(1450,0,.12,'triangle',.035),
  badge:()=>{swish(0,.35,600,.7,.05,3000);tone(1180,.18,.5,'sine',.03)},
  win:()=>{swish(0,.55,380,.6,.05,2600);tone(880,.3,.8,'sine',.035)}
};
function say(t){
  if(!S.voice||!window.speechSynthesis)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;u.volume=.8;speechSynthesis.speak(u)}catch(e){}
}

/* ---------- toasts ---------- */
const toastQ=[];let toastBusy=false;
function toast(icon,title,sub){toastQ.push([icon,title,sub]);if(!toastBusy)nextToast()}
function nextToast(){
  const t=toastQ.shift(),e=$('#toast');if(!t){toastBusy=false;return}
  toastBusy=true;e.querySelector('span').textContent=t[0];e.querySelector('b').textContent=t[1];e.querySelector('small').textContent=t[2]||'';
  e.classList.add('on');sfx.badge();
  setTimeout(()=>{e.classList.remove('on');setTimeout(nextToast,500)},2800);
}

/* ---------- progress: xp, stars, streak, goals, badges ---------- */
const need=L=>50+L*30;
function lvl(xp){let L=1,x=xp;while(x>=need(L)){x-=need(L);L++}return{L,x,need:need(L)}}
function addXP(n){
  const a=lvl(S.xp).L;S.xp+=n;const b=lvl(S.xp).L;
  if(b>a)toast('🎉','Level '+b+'!','You reached a new level');
}
const coinGift=base=>Math.round(base*Math.pow(S.city.haram,1.6));

function touchStreak(){
  if(typeof markPlayed==='function')markPlayed();
  const t=dayStr();if(S.streak.last===t)return;
  const y=new Date();y.setDate(y.getDate()-1);
  S.streak.n=S.streak.last===dayStr(y)?S.streak.n+1:1;
  S.streak.last=t;S.streak.best=Math.max(S.streak.best,S.streak.n);save();
}
const GOALS={
  city:{t:'Build or upgrade 2 things',n:2},
  collect:{t:'Collect 5 bags of coins',n:5},
  help:{t:'Help 5 pilgrims',n:5}
};
function ensureDaily(){
  const t=dayStr();if(S.daily&&S.daily.date===t&&S.daily.g.every(g=>GOALS[g.id]))return;
  S.daily={date:t,g:Object.keys(GOALS).map(id=>({id,p:0,d:false}))};save();
}
function track(id,n=1){
  ensureDaily();
  if(id==='city')addXP(3);
  for(const g of S.daily.g){
    if(g.id!==id||g.d)continue;
    g.p=Math.min(GOALS[id].n,g.p+n);
    if(g.p>=GOALS[id].n){
      g.d=true;const c=coinGift(40);S.city.coins+=c;
      toast('🎯','Goal complete!',GOALS[id].t+' · +20 XP · +'+fmt(c)+' coins');addXP(20);
    }
  }
  save();
}
const BADGES=[
  {id:'d3',i:'🌙',n:'Three days',d:'Play on 3 different days',ok:()=>(S.played||[]).length>=3},
  {id:'d7',i:'📅',n:'Seven days',d:'Play on 7 different days',ok:()=>(S.played||[]).length>=7},
  {id:'h3',i:'🕋',n:'Caretaker',d:'Reach Kaaba level 3',ok:()=>S.city.haram>=3},
  {id:'h5',i:'🕌',n:'Guardian',d:'Reach Kaaba level 5',ok:()=>S.city.haram>=5},
  {id:'h8',i:'🌟',n:'Our time',d:'Reach Kaaba level 8',ok:()=>S.city.haram>=8},
  {id:'p500',i:'🏨',n:'Great host',d:'Welcome 500 pilgrims',ok:()=>cityStats().p>=500},
  {id:'land',i:'🏜️',n:'Explorer',d:'Buy more land',ok:()=>S.city.land>=1},
  {id:'kis3',i:'🧵',n:'Weaver',d:'Own 3 kiswas',ok:()=>Object.keys(S.city.kown).length>=3},
  {id:'hj1',i:'⛺',n:'First Hajj',d:'Finish a Hajj season',ok:()=>S.city.hajj.done>=1},
  {id:'hj5',i:'🏆',n:'Host of Hajj',d:'Finish 5 Hajj seasons',ok:()=>S.city.hajj.done>=5}
];
function checkBadges(){
  for(const b of BADGES){
    if(S.badges[b.id])continue;
    let ok=false;try{ok=b.ok()}catch(e){}
    if(ok){S.badges[b.id]=dayStr();toast(b.i,'New badge: '+b.n,b.d)}
  }
  save();
}

/* ---------- navigation ---------- */
let timers=[],cleanup=null,cur=null;
const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t};
function leave(){
  timers.forEach(clearTimeout);timers=[];
  if(cleanup){cleanup();cleanup=null}
}
const show=id=>$$('.screen').forEach(s=>s.classList.toggle('active',s.id===id));

function renderHome(){
  ensureDaily();
  const l=lvl(S.xp),cs=cityStats();
  const pd=(S.played||[]).length;$('#hmStreak').innerHTML=`<span>🌙</span>${pd} day${pd===1?'':'s'}`;if($('#calBox'))$('#calBox').innerHTML=calendarHtml();
  $('#lvRing').style.strokeDashoffset=151*(1-l.x/l.need);
  $('#lvNum').textContent=l.L;$('#lvName').textContent='Level '+l.L;
  $('#lvXp').textContent=`${l.x} / ${l.need} XP`;$('#lvBar').style.width=(100*l.x/l.need)+'%';
  $('#hmStars').textContent=S.city.hajj.done;
  $('#featArt').innerHTML=cityArt();
  $('#featSub').textContent=`${ERAS[S.city.haram-1].n} ·${fmt(cs.p)} pilgrims · ${fmt(S.city.coins)} coins`;
  const ml=$('#missions');ml.innerHTML='';let md=0;const ms=cityMissions();
  for(const m of ms){
    if(m.got)md++;const ready=!m.got&&m.p>=m.n;
    const e=el('div','goal'+(m.got?' done':''),`<span class="ck">${m.got?'✓':''}</span><div class="g"><b>${m.t}</b><div class="pb"><i style="width:${100*m.p/m.n}%"></i></div></div>${ready?`<button class="claim">Claim ${fmt(m.rw)}</button>`:`<span class="rw">${m.got?'Done':fmt(m.p)+' / '+fmt(m.n)}</span>`}`);
    if(ready)e.querySelector('.claim').onclick=()=>{claimMission(m.id);renderHome()};
    ml.appendChild(e);
  }
  $('#misSub').textContent=`${ERAS[S.city.haram-1].n} · ${md} of ${ms.length}`;
  const gl=$('#goals');gl.innerHTML='';let gd=0;
  for(const g of S.daily.g){
    const G=GOALS[g.id];if(g.d)gd++;
    gl.appendChild(el('div','goal'+(g.d?' done':''),`<span class="ck">${g.d?'✓':''}</span><div class="g"><b>${G.t}</b><div class="pb"><i style="width:${100*g.p/G.n}%"></i></div></div><span class="rw">${g.d?'Done':g.p+' / '+G.n}</span>`));
  }
  $('#goalsSub').textContent=`${gd} of ${S.daily.g.length} done`;
  const bl=$('#badges');bl.innerHTML='';let bn=0;
  for(const b of BADGES){
    const on=!!S.badges[b.id];if(on)bn++;
    const e=el('button','badge '+(on?'on':'off'),`<span>${b.i}</span><small>${b.n}</small>`);
    e.onclick=()=>{toastQ.length=0;toast(b.i,b.n,on?'Earned! '+b.d:b.d)};bl.appendChild(e);
  }
  $('#badgesSub').textContent=`${bn} of ${BADGES.length}`;
  if(typeof storyHome==='function')storyHome();
}
function goHome(){leave();checkBadges();renderHome();show('home')}
/* ---------- grown-ups gate and settings ---------- */
const modal=$('#modal'),holdBtn=$('#holdBtn');let holdT=null;
function openGate(){$('#gate').hidden=false;$('#settings').hidden=true;modal.classList.add('on')}
function closeModal(){modal.classList.remove('on');stopHold();renderHome()}
function stopHold(){clearTimeout(holdT);holdT=null;holdBtn.classList.remove('go')}
if(holdBtn){                                     // the settings panel only exists in the main game
holdBtn.addEventListener('pointerdown',e=>{
  e.preventDefault();holdBtn.classList.add('go');
  holdT=setTimeout(()=>{stopHold();$('#gate').hidden=true;$('#settings').hidden=false;
    $('#resetBtn').textContent='Reset all progress';
    $$('#settings input').forEach(i=>i.checked=!!S[i.dataset.k])},3000);
});
['pointerup','pointerleave','pointercancel'].forEach(t=>holdBtn.addEventListener(t,stopHold));
holdBtn.addEventListener('contextmenu',e=>e.preventDefault());
$('#gear').onclick=openGate;$('#gateCancel').onclick=closeModal;$('#closeSet').onclick=closeModal;
$$('#settings input').forEach(i=>i.onchange=()=>{S[i.dataset.k]=i.checked;save();if(i.dataset.k==='sound'&&i.checked)sfx.place()});
let resetArm=false;
$('#bkMake').onclick=()=>{const t=$('#bkCode');t.hidden=false;t.readOnly=true;t.value=bkMake();t.focus();t.select();$('#bkGo').hidden=true;
  $('#bkMsg').textContent='Keep this code somewhere safe, for example in a note or an e-mail to yourself.';
  try{navigator.clipboard.writeText(t.value).then(()=>{$('#bkMsg').textContent+=' It has been copied.'},()=>{})}catch(e){}};
$('#bkLoad').onclick=()=>{const t=$('#bkCode');t.hidden=false;t.readOnly=false;t.value='';t.focus();$('#bkGo').hidden=false;
  $('#bkMsg').textContent='Paste a backup code and tap Restore. This replaces the game on this phone.'};
$('#bkGo').onclick=()=>{const v=bkRead($('#bkCode').value);
  if(!v){$('#bkMsg').textContent='This code does not work. Check that all of it was copied.';return}
  lsSet(KEY+'.before-restore',JSON.stringify(S));if(lsSet(KEY,JSON.stringify(v)))location.reload()};
$('#resetBtn').onclick=()=>{
  if(!resetArm){resetArm=true;$('#resetBtn').textContent='Tap again to erase everything';setTimeout(()=>{resetArm=false;$('#resetBtn').textContent='Reset all progress'},4000);return}
  resetArm=false;lsSet(KEY+'.before-reset',JSON.stringify(S));
  const keep={sound:S.sound,labels:S.labels,voice:S.voice,animals:S.animals};
  S=Object.assign(newState(),keep);touchStreak();ensureDaily();save();$('#resetBtn').textContent='Progress reset';
};
}
