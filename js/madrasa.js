"use strict";
/* The madrasa: scholars who learn in short lessons. Every fifth level is a bigger review. */
const AL=[
  {ar:'ا',n:'Alif',s:'a'},{ar:'ب',n:'Ba',s:'b'},{ar:'ت',n:'Ta',s:'t'},
  {ar:'ث',n:'Tha',s:'th, as in think'},{ar:'ج',n:'Jim',s:'j'},{ar:'ح',n:'Ha',s:'h, deep in the throat'},
  {ar:'خ',n:'Kha',s:'kh'},{ar:'د',n:'Dal',s:'d'},{ar:'ذ',n:'Dhal',s:'th, as in this'}
];
const AW=[
  {ar:'باب',tr:'bab',en:'Door'},{ar:'تاج',tr:'taj',en:'Crown'},{ar:'حج',tr:'hajj',en:'Hajj'},
  {ar:'أخ',tr:'akh',en:'Brother'},{ar:'جد',tr:'jadd',en:'Grandfather'}
];
const others=(arr,not,n=3)=>shuffle(arr.filter(x=>x!==not)).slice(0,n);
function letterQs(set,pool){
  const q=[];
  for(const l of set){
    q.push({q:`Which letter is ${l.n}?`,a:l.ar,o:others(pool,l).map(x=>x.ar),ar:1});
    q.push({q:'What is this letter called?',big:l.ar,a:l.n,o:others(pool,l).map(x=>x.n)});
    q.push({q:`Which letter makes the sound “${l.s}”?`,a:l.ar,o:others(pool,l).map(x=>x.ar),ar:1});
  }
  return shuffle(q);
}
function wordQs(){
  const q=[];
  for(const w of AW){
    q.push({q:'What does this word mean?',big:w.ar,sub:w.tr,a:w.en,o:others(AW,w).map(x=>x.en)});
    q.push({q:`Which word means “${w.en}”?`,a:w.ar,o:others(AW,w).map(x=>x.ar),ar:1});
  }
  return shuffle(q);
}
const learnL=(t,set)=>({learn:t,rows:set.map(l=>[l.ar,l.n,'sounds like “'+l.s+'”']),ar:1});
const FQ=[
  {t:'The five pillars of Islam',rows:[['Shahada','','Saying that there is no god but Allah, and that Muhammad ﷺ is His messenger'],['Salah','','The five daily prayers'],['Zakat','','Giving a share to people in need'],['Sawm','','Fasting in the month of Ramadan'],['Hajj','','The journey to Makkah']],
   q:[{q:'How many pillars does Islam have?',a:'Five',o:['Three','Four','Seven']},
      {q:'Which is the first pillar?',a:'Shahada',o:['Hajj','Zakat','Sawm']},
      {q:'What is salah?',a:'The prayer',o:['Fasting','Giving to people in need','A journey']},
      {q:'What is zakat?',a:'Giving a share to people in need',o:['The prayer','Fasting','Washing before prayer']},
      {q:'What is sawm?',a:'Fasting',o:['The prayer','The journey to Makkah','Giving']},
      {q:'Where do Muslims go for Hajj?',a:'Makkah',o:['Cairo','Istanbul','Damascus']},
      {q:'Which pillar is the journey to Makkah?',a:'Hajj',o:['Salah','Zakat','Shahada']}]},
  {t:'The five daily prayers',rows:[['Fajr','','At dawn'],['Dhuhr','','At midday'],['Asr','','In the afternoon'],['Maghrib','','At sunset'],['Isha','','At night'],['Qibla','','The direction of the Kaaba, which we face when we pray']],
   q:[{q:'How many times a day do Muslims pray?',a:'Five',o:['Two','Three','Seven']},
      {q:'Which prayer is at dawn?',a:'Fajr',o:['Isha','Asr','Maghrib']},
      {q:'Which prayer is at midday?',a:'Dhuhr',o:['Fajr','Maghrib','Isha']},
      {q:'Which prayer is in the afternoon?',a:'Asr',o:['Fajr','Isha','Dhuhr']},
      {q:'Which prayer is at sunset?',a:'Maghrib',o:['Fajr','Dhuhr','Asr']},
      {q:'Which prayer is at night?',a:'Isha',o:['Fajr','Dhuhr','Asr']},
      {q:'What do we face when we pray?',a:'The Kaaba',o:['The sun','The moon','The sea']},
      {q:'What is the direction of prayer called?',a:'Qibla',o:['Wudu','Zakat','Iftar']}]},
  {t:'Wudu, washing before prayer',rows:[['Start','','We say Bismillah and use clean water'],['Face','','We wash the face'],['Arms','','We wash the arms up to the elbows'],['Head','','We wipe the head with wet hands'],['Feet','','We wash the feet up to the ankles']],
   q:[{q:'What do we do before we pray?',a:'Wudu',o:['Iftar','Hajj','Zakat']},
      {q:'What do we use for wudu?',a:'Clean water',o:['Sand from the road','Milk','Juice']},
      {q:'What do we say when we begin?',a:'Bismillah',o:['Goodbye','Good night','Nothing at all']},
      {q:'Up to where do we wash the arms?',a:'The elbows',o:['The wrists','The fingers','The shoulders']},
      {q:'What do we do with the head?',a:'Wipe it with wet hands',o:['Leave it dry','Cover it with sand','Wash it three times with soap']},
      {q:'Up to where do we wash the feet?',a:'The ankles',o:['The toes','The knees','The heels only']},
      {q:'Which of these do we wash in wudu?',a:'The face',o:['The back','The knees','The shoulders']}]},
  {t:'Fasting and Hajj',rows:[['Ramadan','','The month of fasting'],['Fasting','','From dawn until sunset'],['Suhoor','','The meal before dawn'],['Iftar','','The meal at sunset'],['Eid al-Fitr','','The celebration when Ramadan ends'],['Hajj','','In the month of Dhul Hijjah, once in a lifetime for those who are able']],
   q:[{q:'In which month do Muslims fast?',a:'Ramadan',o:['Muharram','Rajab','Shawwal']},
      {q:'From when until when do we fast?',a:'From dawn until sunset',o:['From sunset until dawn','From midday until midnight','All day and all night']},
      {q:'What is the meal before dawn called?',a:'Suhoor',o:['Iftar','Eid','Qibla']},
      {q:'What is the meal at sunset called?',a:'Iftar',o:['Suhoor','Wudu','Fajr']},
      {q:'Which celebration comes when Ramadan ends?',a:'Eid al-Fitr',o:['Eid al-Adha','Hajj','Isha']},
      {q:'In which month is Hajj?',a:'Dhul Hijjah',o:['Ramadan','Safar','Rajab']},
      {q:'How often must a Muslim who is able go on Hajj?',a:'Once in a lifetime',o:['Every year','Every month','Five times']}]}
];
const pairsOf=(title,items)=>({pairs:title,items:shuffle(items.slice()).slice(0,4)});
const COURSES={
  ar:{n:'Arabic scholar',sub:'Arabic',look:{c:'#2C7A74',hat:'#FFFFFF'},gain:'Each level: +5% coins in your city',unit:'The first letters',
    names:['Alif, Ba, Ta','Tha, Jim, Ha','Kha, Dal, Dhal','First words','Review'],
    steps:lv=>lv<3?[learnL('New letters',AL.slice(lv*3,lv*3+3)),...letterQs(AL.slice(lv*3,lv*3+3),AL.slice(0,lv*3+3)).slice(0,6)]
      :lv===3?[{learn:'New words',rows:AW.map(w=>[w.ar,w.en,'we say “'+w.tr+'”']),ar:1},...wordQs().slice(0,7)]
      :[pairsOf('Match each letter with its name',AL.map(l=>[l.ar,l.n])),...letterQs(AL,AL).slice(0,6),pairsOf('Match each word with its meaning',AW.map(w=>[w.ar,w.en])),...wordQs().slice(0,4)]},
  fq:{n:'Fiqh scholar',sub:'Fiqh',look:{c:'#6B4A2E',hat:'#E0A83A'},gain:'Each level: the Haram holds 5% more pilgrims',unit:'How we worship',
    names:['The five pillars','The five prayers','Wudu','Fasting and Hajj','Review'],
    steps:lv=>lv<4?[{learn:FQ[lv].t,rows:FQ[lv].rows},...shuffle(FQ[lv].q.slice()).slice(0,6)]
      :[pairsOf('Match each pillar with its meaning',[['Shahada','The words of faith'],['Salah','The prayer'],['Zakat','Giving'],['Sawm','Fasting'],['Hajj','The journey']]),
        ...shuffle(FQ.flatMap(f=>f.q)).slice(0,8),
        pairsOf('Match each prayer with its time',[['Fajr','Dawn'],['Dhuhr','Midday'],['Asr','Afternoon'],['Maghrib','Sunset'],['Isha','Night']])]}
};
const SOON=["Qur'an scholar",'History scholar'];
let mSub=null,mQ=[],mTotal=0,mOk=0,mLv=0,mSel=null;
const schLv=k=>(S.city.sch&&S.city.sch[k])||0;
const figBig=l=>`<svg viewBox="-9 -15 18 18">${pfig(l)}</svg>`;

function madrasaRender(){
  const b=$('#mBody');$('#mCoins').textContent=fmt(S.city.coins);
  if(!mSub){
    $('#mTitle').textContent='Madrasa';
    b.innerHTML=`<p class="mlead">Your scholars learn in short lessons. What they learn makes your city better.</p>`+
      Object.keys(COURSES).map(k=>{const c=COURSES[k],n=schLv(k),t=c.names.length;
        return `<button class="scard" data-s="${k}">${figBig(c.look)}<span class="tx"><b>${c.n}</b><small>${c.gain}</small><span class="pb"><i style="width:${100*n/t}%"></i></span></span><span class="lv">Level ${n}</span></button>`}).join('')+
      SOON.map(n=>`<div class="scard off">${figBig({c:'#B9C4BF'})}<span class="tx"><b>${n}</b><small>Coming later</small></span></div>`).join('');
    return;
  }
  const c=COURSES[mSub],n=schLv(mSub),off=[0,46,72,46,0];
  $('#mTitle').textContent=c.n;
  const node=(i,name,state,big)=>`<div class="pnode ${state}${big?' big':''}" style="--dx:${off[i%5]}px">
    ${state==='cur'?'<span class="start">Start</span>':''}
    <button ${state==='lock'?'disabled':`data-l="${i}"`} aria-label="${name}">${state==='done'?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.500000 4.500000L19 7.500000"/></svg>':state==='lock'?'<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.500000 11V8a3.500000 3.500000 0 0 1 7 0v3"/></svg>':big?'<svg viewBox="0 0 24 24"><path d="M12 3.500000l2.600000 5.300000 5.900000.800000-4.300000 4.100000 1 5.800000-5.200000-2.800000-5.200000 2.800000 1-5.800000L3.500000 9.600000l5.900000-.800000z"/></svg>':`<b>${i+1}</b>`}</button>
    <small>${name}</small></div>`;
  b.innerHTML=`<div class="punit"><small>Unit 1</small><b>${c.unit}</b></div><div class="path">${c.names.map((nm,i)=>node(i,nm,i<n?'done':i===n?'cur':'lock',i%5===4)).join('')}</div>
    <div class="punit off"><small>Unit 2</small><b>Coming later</b></div><div class="path">${[0,1,2,3,4].map(i=>node(i,i===4?'Review':'Level '+(i+6),'lock',i===4)).join('')}</div>`;
}
function openMadrasa(sub){
  leave();cur={game:'madrasa'};mSub=sub||null;show('madrasa');madrasaRender();
  $('#mBody').scrollTop=0;cleanup=save;
}
/* ----- a lesson ----- */
function lessonStart(lv){
  leave();cur={game:'lesson'};mLv=lv;mQ=COURSES[mSub].steps(lv);
  mTotal=mQ.filter(s=>!s.learn).length;mOk=0;show('lesson');lessonStep();
}
const lessonBar=()=>$('#lProg').style.width=(100*mOk/mTotal)+'%';
function lessonFoot(kind,title,sub){
  const f=$('#lFoot');f.className='lfoot '+kind;
  f.innerHTML=(title?`<div class="msg"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</div>`:'')+`<button class="btn" id="lNext">Continue</button>`;
  $('#lNext').onclick=()=>{sfx.pick();lessonStep()};
}
function lessonStep(){
  const b=$('#lBody'),f=$('#lFoot');lessonBar();f.className='lfoot';f.innerHTML='';
  const s=mQ.shift();if(!s){lessonDone();return}
  if(s.learn){
    b.innerHTML=`<h3>${s.learn}</h3><div class="lrows">${s.rows.map(r=>`<div class="lrow"><span class="${s.ar?'ar bigar':'term'}">${r[0]}</span><span><b>${r[1]}</b><small>${r[2]}</small></span></div>`).join('')}</div>`;
    lessonFoot('','');
  }else if(s.pairs){
    const L=shuffle(s.items.map((p,i)=>({i,t:p[0]}))),R=shuffle(s.items.map((p,i)=>({i,t:p[1]})));let left=s.items.length;mSel=null;
    const isAr=t=>/[؀-ۿ]/.test(t);
    b.innerHTML=`<h3>${s.pairs}</h3><div class="lpairs"><div>${L.map(x=>`<button class="lopt${isAr(x.t)?' ar':''}" data-side="l" data-i="${x.i}">${x.t}</button>`).join('')}</div><div>${R.map(x=>`<button class="lopt" data-side="r" data-i="${x.i}">${x.t}</button>`).join('')}</div></div>`;
    b.onclick=e=>{
      const t=e.target.closest('.lopt');if(!t||t.classList.contains('gone'))return;
      if(!mSel||mSel.dataset.side===t.dataset.side){if(mSel)mSel.classList.remove('sel');mSel=t;t.classList.add('sel');sfx.pick();return}
      if(mSel.dataset.i===t.dataset.i){[mSel,t].forEach(x=>{x.classList.remove('sel');x.classList.add('gone')});mSel=null;sfx.place();
        if(--left===0){mOk++;lessonBar();b.onclick=null;lessonFoot('good','Well done!')}}
      else{const a=mSel;mSel=null;[a,t].forEach(x=>{x.classList.remove('sel');x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),450)});sfx.nope()}
    };
  }else{
    const opts=shuffle([s.a,...s.o]);
    b.onclick=null;
    b.innerHTML=`<h3>${s.q}</h3>${s.big?`<div class="lbig ar">${s.big}${s.sub?`<small>${s.sub}</small>`:''}</div>`:''}<div class="lopts${s.ar?' two':''}">${opts.map(o=>`<button class="lopt${s.ar?' ar':''}">${o}</button>`).join('')}</div>`;
    $$('.lopt',b).forEach(btn=>btn.onclick=()=>{
      if(b.dataset.lock)return;b.dataset.lock=1;
      const good=btn.textContent===s.a;
      $$('.lopt',b).forEach(x=>{if(x.textContent===s.a)x.classList.add('right')});
      if(good){mOk++;lessonBar();sfx.place();lessonFoot('good','Correct!')}
      else{btn.classList.add('wrong');sfx.nope();mQ.push(s);lessonFoot('bad','Not quite','The answer is: '+s.a)}
    });
    delete b.dataset.lock;
  }
}
function lessonDone(){
  const c=S.city,first=mLv>=schLv(mSub),review=mLv%5===4,rate=cityStats().rate;
  const xp=first?(review?40:20):5,coins=Math.round(first?Math.max(100,rate*300):Math.max(20,rate*60));
  if(first){c.sch=c.sch||{};c.sch[mSub]=mLv+1}
  c.coins+=coins;sfx.win();addXP(xp);save();
  $('#lProg').style.width='100%';
  $('#lBody').innerHTML=`<div class="ldone">${figBig(COURSES[mSub].look)}<h3>${review?'Review complete!':'Lesson complete!'}</h3><p>${first?`Your ${COURSES[mSub].n.toLowerCase()} is now level ${mLv+1}.`:'Good practice.'}</p><div class="rew">+${xp} XP · +${fmt(coins)} coins</div></div>`;
  const f=$('#lFoot');f.className='lfoot good';f.innerHTML=`<button class="btn" id="lNext">Continue</button>`;
  $('#lNext').onclick=()=>{sfx.pick();openMadrasa(mSub);checkBadges()};
}
$('#mBody').addEventListener('click',e=>{
  const s=e.target.closest('[data-s]');if(s){sfx.pick();mSub=s.dataset.s;madrasaRender();$('#mBody').scrollTop=0;return}
  const l=e.target.closest('[data-l]');if(l){sfx.pick();lessonStart(+l.dataset.l)}
});
$('#mBack').onclick=()=>{sfx.pick();if(mSub){mSub=null;madrasaRender()}else openCity()};
$('#lClose').onclick=()=>{sfx.pick();openMadrasa(mSub)};
