"use strict";
/* Story quests: characters in the city ask for things, and the story is told as you play.
   (Story texts need a check by a teacher before children use them.) */

/* ---------- the cast: ordinary, made-up people of Makkah. Prophets and Companions are never shown. ---------- */
const CAST={
  noor:{n:'Noor',r:'your little light'},
  salma:{n:'Salma',r:'the water-carrier',skin:'#C98E66',top:'#2C7A74',bg:'#BFE3EA',scarf:1},
  yusuf:{n:'Yusuf',r:'the caravan boy',skin:'#D9A77E',top:'#F5C24C',bg:'#FFE3B0'},
  hamid:{n:'Hamid',r:'the builder',skin:'#A8714D',top:'#FFF7EA',bg:'#F4C9B8',beard:1},
  layla:{n:'Layla',r:'the teacher',skin:'#E2B48F',top:'#6E7FD6',bg:'#D9DCF5',scarf:1}
};
const INK='#23233A';
let pfN=0;
/* character portraits: little animated sticker paintings. Faces are left blank on purpose (no eyes or mouth). */
function face(id){
  const n=++pfN,O=`stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const tw=(x,y,s,c,d)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="pf-twinkle" style="animation-delay:${d}s" d="M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="${c}"/></g>`;
  const skinFace=sk=>`<path d="M44 57h12v13H44z" fill="${sk}" ${O}/><path d="M44 58h12v4q-6 3-12 0z" fill="#000" opacity=".15"/>`+
    `<ellipse cx="50" cy="47" rx="13.5" ry="15.5" fill="${sk}" ${O}/><path d="M57 33.5Q65.5 47 57 61.8Q62.5 47 57 33.5Z" fill="#000" opacity=".12"/>`+
    `<ellipse cx="41.5" cy="52" rx="3.4" ry="2.1" fill="#F4937C" opacity=".4"/><ellipse cx="58.5" cy="52" rx="3.4" ry="2.1" fill="#F4937C" opacity=".4"/><path d="M42.5 40q2.5-4 7-4.6" stroke="#fff" stroke-width="2.2" opacity=".35" fill="none" stroke-linecap="round"/>`;
  const hijab=(c,c2,sk,dress)=>`<path d="M50 21C30.5 21 26.5 38 27.5 52C28.5 64 24.5 74 18.5 82H81.5C75.5 74 71.5 64 72.5 52C73.5 38 69.5 21 50 21Z" fill="${c}" ${O}/>`+
    `<path d="M12 104Q14 77 50 73Q86 77 88 104Z" fill="${dress}" ${O}/>`+
    `<g class="pf-head">${skinFace(sk)}<path d="M35.6 45C35 30.5 65 30.5 64.4 45C60 37.5 40 37.5 35.6 45Z" fill="${c}" ${O}/>`+
    `<path d="M36.3 50Q37.5 64.5 50 65Q62.5 64.5 63.7 50L67.5 77Q50 83 32.5 77Z" fill="${c}" ${O}/>`+
    `<path d="M40 70Q50 74 60 70" stroke="#fff" stroke-opacity=".3" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M38 33Q50 27 62 33" stroke="#fff" stroke-opacity=".35" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`+
    `<path class="pf-sway" d="M64 64Q76 75 72 94L63 92Q67 79 60 70Z" fill="${c2}" ${O}/>`;
  const turban=(c,fold,sk)=>`${skinFace(sk)}<path d="M34.5 44.5C31.5 24 68.5 24 65.5 44.5C60 38 40 38 34.5 44.5Z" fill="${c}" ${O}/><path d="M37 38Q50 31 63 38M39.5 32Q50 26.5 60.5 32" stroke="${fold}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="50" cy="35" r="2.2" fill="${fold}"/>`;
  const wrap=(defs,inner)=>`<svg class="pf" viewBox="0 0 100 100"><defs><clipPath id="pfc${n}"><circle cx="50" cy="50" r="50"/></clipPath>${defs}</defs><g clip-path="url(#pfc${n})">${inner}</g></svg>`;
  if(id==='noor')return wrap(`<radialGradient id="pfb${n}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#5A66C8"/><stop offset="1" stop-color="#27306E"/></radialGradient><radialGradient id="pfo${n}" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#FFFDF4"/><stop offset=".45" stop-color="#FFE59A"/><stop offset="1" stop-color="#F5C24C"/></radialGradient><radialGradient id="pfg${n}"><stop offset="0" stop-color="#FFD27A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>`,
    `<rect width="100" height="100" fill="url(#pfb${n})"/><path d="M14 22a8 8 0 1 0 8 11a6.5 6.5 0 1 1-8-11z" fill="#FFE59A" opacity=".9"/>`+
    `<g class="pf-spin">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,r1=i%2?24:22,r2=i%2?34:42;return `<path d="M${50+Math.cos(a)*r1} ${52+Math.sin(a)*r1}L${50+Math.cos(a)*r2} ${52+Math.sin(a)*r2}" stroke="#FFE59A" stroke-width="${i%2?2:3}" stroke-linecap="round" opacity=".55"/>`}).join('')}</g>`+
    `<circle class="pf-pulse" cx="50" cy="52" r="32" fill="url(#pfg${n})"/><g class="pf-breathe"><circle cx="50" cy="52" r="17" fill="url(#pfo${n})" ${O}/><path d="M42 45q3-5 9-5.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/></g>`+
    tw(80,24,1.2,'#FFF7EA',0)+tw(84,70,.9,'#FFE59A',.7)+tw(20,74,1,'#FFF7EA',1.3)+tw(68,86,.7,'#FFF7EA',.4)+tw(30,12,.7,'#FFE59A',1.7));
  if(id==='salma')return wrap('',
    `<rect width="100" height="100" fill="#CDEBF0"/><circle cx="20" cy="22" r="11" fill="#fff" opacity=".6"/><circle cx="30" cy="20" r="8" fill="#fff" opacity=".6"/>`+
    `<g class="pf-wave"><path d="M-20 66q5-4 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0V110H-20Z" fill="#8FB5F0" ${O}/></g>`+
    [12,24,88].map((x,i)=>`<path class="pf-drop" style="animation-delay:${i*.8}s" d="M${x} 40q-4 6 0 8q4-2 0-8z" fill="#6FA0E8" stroke="${INK}" stroke-width="1.4"/>`).join('')+
    `<g class="pf-breathe">${hijab('#2C7A74','#3E968F','#C98E66','#245F5B')}`+
    `<g class="pf-jug"><path d="M68 66h12v6h-12z" fill="#B0603F" ${O}/><ellipse cx="74" cy="84" rx="12.5" ry="13.5" fill="#C97A5E" ${O}/><path d="M85.5 76q8 3 3.5 13" fill="none" ${O}/><path d="M62.5 82q11.5 4.5 23 0" stroke="#F5C24C" stroke-width="2.6" fill="none"/><path d="M66.5 78q1-5 4.5-7" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="74" cy="66" rx="7" ry="2.4" fill="#8FB5F0" ${O}/></g></g>`);
  if(id==='yusuf')return wrap(`<linearGradient id="pfs${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9C2"/><stop offset="1" stop-color="#F7B98A"/></linearGradient>`,
    `<rect width="100" height="100" fill="url(#pfs${n})"/><circle class="pf-sun" cx="78" cy="28" r="11" fill="#F5C24C" ${O}/>`+
    `<g class="pf-camel"><g transform="translate(0 63)" fill="#9C6F42"><ellipse cx="0" cy="0" rx="6.5" ry="3.2"/><path d="M-3.5-2.5q3.5-6 7 0z"/><path d="M5-1q3.5-1 3.2-7" stroke="#9C6F42" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="8.6" cy="-8" rx="2" ry="1.3"/><path d="M-4.5 2v5M-1.5 2v5M1.5 2v5M4.5 2v5" stroke="#9C6F42" stroke-width="1.3"/></g></g>`+
    `<path d="M-2 72Q22 60 46 70T102 64V102H-2Z" fill="#F0C98A" ${O}/><path d="M-2 86Q30 76 60 84T102 80V102H-2Z" fill="#E6B46E" ${O}/>`+
    `<g class="pf-breathe"><path d="M13 104Q15 77 50 73Q85 77 87 104Z" fill="#FFF7EA" ${O}/><path d="M50 80v24" stroke="${INK}" stroke-width="2"/><path d="M30 104Q32 88 40 80M70 104Q68 88 60 80" stroke="#E6DCC8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M36 72Q50 82 64 72L66.5 79Q50 90 33.5 79Z" fill="#F4937C" ${O}/><path class="pf-sway" style="transform-origin:58px 82px" d="M57 82L63 100L56 98L53 84Z" fill="#F4937C" ${O}/>`+
    `<g class="pf-head">${turban('#F5C24C','#C9922E','#D9A77E')}<path class="pf-sway" d="M64 40Q75 48 71 63L65.5 61Q68.5 51 61 44.5Z" fill="#F5C24C" ${O}/></g></g>`);
  if(id==='hamid')return wrap('',
    `<rect width="100" height="100" fill="#F4C9B8"/>`+[14,30,46,62,78,94].map((y,r)=>`<path d="M0 ${y}H100" stroke="#E2A691" stroke-width="2"/>`+[0,1,2,3,4,5].map(i=>`<path d="M${i*20+(r%2?10:0)} ${y-16}v16" stroke="#E2A691" stroke-width="2"/>`).join('')).join('')+
    tw(22,30,.8,'#FFF7EA',0)+tw(80,22,.7,'#FFF7EA',1)+
    `<g class="pf-breathe"><path d="M12 104Q14 77 50 73Q86 77 88 104Z" fill="#FFF7EA" ${O}/><path d="M15 104Q17 80 37 74.5L43 104Z" fill="#8A6A44" ${O}/><path d="M85 104Q83 80 63 74.5L57 104Z" fill="#8A6A44" ${O}/>`+
    `<g class="pf-head">${turban('#FFF7EA','#CFC6B4','#A8714D')}<path d="M36.6 50Q37 66.5 50 69Q63 66.5 63.4 50Q60 58.5 50 59Q40 58.5 36.6 50Z" fill="#3B2A20" ${O}/></g>`+
    `<g><path d="M6 88l15-6.5 15 6.5-15 6.5z" fill="#EFE6D4" ${O}/><path d="M6 88v11l15 6.5V94.5z" fill="#C9B79A" ${O}/><path d="M36 88v11l-15 6.5V94.5z" fill="#B9A68A" ${O}/></g>`+
    `<g class="pf-tap"><path d="M81 98L85 70" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="M81 98L85 70" stroke="#B07A4A" stroke-width="3.5" stroke-linecap="round"/><rect x="76.5" y="61" width="17" height="10" rx="2.5" fill="#A7A3C9" ${O} transform="rotate(8 85 66)"/></g></g>`);
  if(id==='layla')return wrap('',
    `<rect width="100" height="100" fill="#DDE0F7"/><path d="M6 74V36Q6 18 22 16Q38 18 38 36V74Z" fill="#AEB6EC" ${O}/><path d="M27 30a6 6 0 1 0 5 8a4.6 4.6 0 1 1-5-8z" fill="#F5C24C"/>`+
    tw(14,40,.8,'#FFF7EA',0)+tw(30,52,.6,'#FFF7EA',.9)+tw(84,20,.9,'#F5C24C',.5)+tw(90,48,.6,'#FFF7EA',1.4)+
    `<g class="pf-breathe">${hijab('#6E7FD6','#8A97E0','#E2B48F','#4F5BB0')}`+
    `<g><path d="M50 85Q37 79 24 83V100Q37 96 50 102Z" fill="#FFF7EA" ${O}/><path d="M50 85Q63 79 76 83V100Q63 96 50 102Z" fill="#FFF7EA" ${O}/><path d="M30 88q8-2 15 1M30 93q8-2 15 1M55 89q8-3 15-1M55 94q8-3 15-1" stroke="#9AA0C8" stroke-width="1.6" fill="none" stroke-linecap="round"/>`+
    `<path class="pf-page" d="M50 85Q60 80.5 71 83.5V98.5Q60 96 50 101Z" fill="#F5E6C8" ${O}/></g></g>`);
  return '';
}
const qLook=id=>id==='salma'?{c:'#2C7A74',hat:'#2C7A74'}:id==='yusuf'?{c:'#C9925E',hat:'#F5C24C'}:id==='hamid'?{c:'#8A6A44',hat:'#FFF7EA'}:id==='layla'?{c:'#6E7FD6',hat:'#6E7FD6'}:{c:'#F5C24C'};

/* ---------- the first story: Ibrahim, Hajar and Isma'il (from the old chapters 1 and 2) ---------- */
const stepsOf=(ch,a,b)=>CHS[ch].steps.slice(a,b);
const tentsDone=c=>Object.values(c.g).filter(b=>b.t==='tent'&&!b.nw).length;
const QS=[
  {who:'noor',say:["Assalamu alaikum! I'm Noor, a little light. I will help you look after Makkah and its guests.",
      'But first, a memory. Long, long ago this valley was empty: no water, no trees and no people. Shall I show you how it began?'],
    btn:'Show me',instant:true,rew:{},
    moment:{t:'The empty valley',steps:()=>stepsOf(0,0,6)},
    give:c=>{if(!Object.values(c.g).some(b=>b.t==='zamzam')){const k=['8,7','7,8','8,5','5,8'].find(k=>!c.g[k]);if(k)c.g[k]={t:'zamzam',lv:1}}addXP(20)},
    after:()=>{S.story=S.story||{done:0};S.story.done=Math.max(S.story.done,1);toast('💧','The well of Zamzam','It is now in your city')}},
  {who:'salma',say:['Assalamu alaikum! I carry water from Zamzam to everyone who is thirsty.',
      'Long ago, birds circling over the water showed travellers that there was water here. People came to stay. Can you build 2 tent camps for our guests?'],
    ask:'Build 2 tent camps',thanks:'Our guests have a place to rest. JazakAllahu khayran! Do you want to see who came first?',
    goal:c=>({n:Math.min(2,tentsDone(c)),of:2}),go:c=>goalGo(c,'b:tent'),rew:{coins:150,stone:3},
    moment:{t:'Guests in the valley',steps:()=>stepsOf(0,6,7)}},
  {who:'hamid',say:["Assalamu alaikum! I'm Hamid, I build things. Years after Zamzam, the prophet Ibrahim, peace be upon him, came back to this valley.",
      'Allah commanded him to build a House here. Building needs stone! Clear rocks on your land and collect 5 stone.'],
    ask:'Collect 5 stone',thanks:'Good strong stone. Now let me tell you how the Kaaba was first built.',
    goal:c=>({n:Math.min(5,Math.floor(c.stone||0)),of:5}),
    go:c=>{const k=Object.keys(c.g).find(k=>c.g[k].t==='rock'&&!c.g[k].end)||Object.keys(c.g).find(k=>c.g[k].t==='rock');
      if(!k){toast('🪨','No rocks right now','New rocks appear every day');return}cSelK=k;citySheet();cityFocus(k);guideShow('Clear this rock to get stone.',k,false)},
    rew:{coins:200},moment:{t:'Raising the Kaaba',steps:()=>stepsOf(1,0,3)}},
  {who:'yusuf',say:["Assalamu alaikum! I'm Yusuf. My family brings pilgrims across the desert.",
      'Ibrahim, peace be upon him, called all people to come to the House, and they came from far away. Help our guests find the way: connect a tent camp to the Haram with a road.'],
    ask:'Connect a tent camp to the Haram',thanks:'Now every guest can walk to the House. Look how they came, long ago!',
    goal:c=>{const cn=cityConn();return{n:Object.keys(c.g).some(k=>c.g[k].t==='tent'&&!c.g[k].nw&&cn[k])?1:0,of:1}},
    go:c=>{const k=Object.keys(c.g).find(k=>c.g[k].t==='tent');if(!k){goalGo(c,'b:tent');return}cSelK=k;citySheet();cityFocus(k);guideShow('Build roads from this tent to the Haram.',k,false)},
    rew:{coins:300,stone:3},moment:{t:'The call to the House',steps:()=>stepsOf(1,3,4)},
    after:()=>{S.story.done=Math.max(S.story.done,2);toast('🕋','The story continues','Your helpers will tell more as Makkah grows');checkBadges()}}
];

/* ---------- what each character says about the era goals ---------- */
const GWHO={tent:'yusuf',hotel:'yusuf',camel:'yusuf',bus:'yusuf',tower:'yusuf',zamzam:'salma',food:'salma',garden:'salma',madrasa:'layla',guard:'hamid',souq:'hamid',clock:'hamid',u:'hamid',e:'hamid'};
function goalLine(c,x){
  const id=x.id==='u'||x.id==='e'?x.id:x.id.slice(2),who=GWHO[id]||'noor',got=x.of>1?` We have ${x.n} so far.`:'';
  const t=id==='e'?`Masha'Allah, the city has grown! Shall we travel to the ${ERAS[c.haram].n}? The Kaaba needs ${fmt(HCOST[c.haram-1])} coins and ${HSTONE[c.haram-1]} stone.`
    :id==='u'?`Strong buildings hold more guests. Let's upgrade 3 buildings to level ${c.haram+1}.${got}`
    :id==='madrasa'?'The children want to learn about the House of Allah. Shall we build a madrasa?'
    :who==='yusuf'?`Caravans keep arriving! ${x.txt}, please.${got}`
    :who==='salma'?`Our guests are tired and thirsty. Could you ${x.txt.toLowerCase()}?${got}`
    :`I'm ready to work! Let's ${x.txt.toLowerCase()}.${got}`;
  return{who,t};
}

/* ---------- state ---------- */
function qS(c){
  if(!c.q){const d=(S.story&&S.story.done)||0;c.q={i:d>=2?99:d>=1?2:0,acc:0}}
  return c.q;
}
const qCur=c=>{const q=qS(c);return q.i<QS.length?QS[q.i]:null};
const qProg=(c,Q)=>Q.goal?Q.goal(c):{n:0,of:1};
const qDone=(c,Q)=>{const p=qProg(c,Q);return p.n>=p.of};
/* the guided first day waits until Noor has told the first memory */
const qHoldTut=c=>qS(c).i===0;

/* the goal card shows the story quest while one is running */
let qAuto=false;
function questCard(c,el){
  const Q=qCur(c);if(!Q)return false;
  const tut=c.tut&&c.tut<99&&!qHoldTut(c);
  if(tut||cMoveK){el.hidden=true;questWalker(c,'','');return true}
  const q=qS(c),P=CAST[Q.who],p=qProg(c,Q),ready=q.acc&&qDone(c,Q);
  el.hidden=false;el.classList.toggle('claim',ready||!q.acc);
  const sig=['q',q.i,q.acc,p.n,ready].join('|');
  if(el.dataset.sig!==sig){el.dataset.sig=sig;
    el.innerHTML=`<span class="gi face">${face(Q.who)}</span><span class="gt"><small>${P.n} · ${P.r}</small><b>${!q.acc?`${P.n} wants to talk to you`:ready?'Done! Tap for your reward':Q.ask}</b>${q.acc&&!ready&&p.of>1?`<i class="gbar"><i style="width:${Math.round(100*p.n/p.of)}%"></i></i>`:''}</span><em>${!q.acc?'!':ready?'★':p.of>1?p.n+'/'+p.of:'…'}</em>`;
  }
  if(q.i===0&&!qAuto&&!cSelK&&$('#city').classList.contains('active')){qAuto=true;setTimeout(()=>{if(qS(S.city).i===0&&$('#city').classList.contains('active'))openTalk()},600)}
  questWalker(c,Q.who,!q.acc?'!':ready?'★':'');
  return true;
}

/* the character standing near the Haram */
let qWSig='';
function questWalker(c,who,mark){
  const g=$('#cQuest');if(!g)return;const sig=who+mark;if(sig===qWSig)return;qWSig=sig;
  if(!who){g.innerHTML='';return}
  g.innerHTML=`<g transform="translate(-24 54)"><g class="qwalk"><ellipse cx="0" cy="1" rx="8" ry="3" fill="rgba(90,60,20,.2)"/><g transform="scale(1.9)">${pfig(qLook(who))}</g>`+
    (mark?`<g class="qbob" transform="translate(0 -32)"><circle r="9" fill="${mark==='★'?'#F5C24C':'#F4937C'}" stroke="${INK}" stroke-width="2"/><text y="4.5" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${mark==='★'?'★':'!'}</text></g>`:'')+
    `<circle r="18" cy="-14" fill="transparent" style="cursor:pointer"/></g></g>`;
}

/* ---------- talking ---------- */
let tk=null;
function openTalk(){
  const c=S.city,Q=qCur(c);
  if(Q){
    const q=qS(c);
    if(!q.acc)tk={who:Q.who,lines:Q.say,i:0,btns:[[Q.btn||"Let's go!",'acc'],['Later','x']]};
    else if(qDone(c,Q))tk={who:Q.who,lines:[Q.thanks],i:0,btns:[['Claim reward','claim']]};
    else tk={who:Q.who,lines:[`${Q.ask}. ${(()=>{const p=qProg(c,Q);return p.of>1?`You have ${p.n} of ${p.of}.`:''})()}`],i:0,btns:[['Go','go'],['Later','x']]};
  }else{
    const x=goalItems(c).find(x=>!x.done);if(!x){cSelK='G';citySheet();return}
    const l=goalLine(c,x);tk={who:l.who,lines:[l.t],i:0,btns:[['Go','g:'+x.id],['All goals','all']]};
  }
  talkRender();
}
/* the character pops in from a corner and talks in a speech bubble */
const TK_SIDE={yusuf:'r',layla:'r'};
let tkT=0;
function talkRender(){
  const el=$('#cTalk');
  if(!tk){
    if(!el.hidden&&!el.classList.contains('out')){el.classList.add('out');clearTimeout(tkT);tkT=setTimeout(()=>{el.hidden=true;el.classList.remove('out');el.innerHTML='';el.dataset.who=''},300)}
    return;
  }
  clearTimeout(tkT);el.classList.remove('out');
  const P=CAST[tk.who],last=tk.i>=tk.lines.length-1;
  if(el.hidden||el.dataset.who!==tk.who||!el.querySelector('.tkbub')){
    el.dataset.who=tk.who;el.className='ctalk'+(TK_SIDE[tk.who]?' r':'');
    el.innerHTML=`<div class="tkchar">${face(tk.who)}</div><span class="tkname">${P.n}</span><div class="tkbub"></div>`;
  }
  el.hidden=false;
  const bub=el.querySelector('.tkbub');
  bub.innerHTML=`<b>${P.n}<small>${P.r}</small></b><p>${tk.lines[tk.i]}</p>
    <div class="tkbtns">${last?tk.btns.map((b,i)=>`<button class="btn sm${i?' sec2':''}" data-t="${b[1]}">${b[0]}</button>`).join(''):`<button class="btn sm" data-t="next">Next</button>`}
    <button class="tksay" data-t="say" aria-label="Read aloud"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="${INK}"/><path d="M16 8.5a5 5 0 0 1 0 7" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button></div>
    <svg class="tktail" viewBox="0 0 40 32"><path d="M3 0Q11 18 1 31Q26 23 34 0" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  bub.style.animation='none';void bub.offsetWidth;bub.style.animation='';      // pop again for every new line
  say(tk.lines[tk.i]);
}
function talkAct(a){
  const c=S.city,Q=qCur(c),q=qS(c);
  if(a==='say'){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tk.lines[tk.i]);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u)}catch(e){}return}
  sfx.pick();
  if(a==='next'){tk.i++;talkRender();return}
  tk=null;talkRender();try{speechSynthesis.cancel()}catch(e){}
  if(a==='x')return;
  if(a==='all'){cSelK='G';citySheet();return}
  if(a.startsWith('g:')){goalGo(c,a.slice(2));return}
  if(!Q)return;
  if(a==='go'){Q.go(c);return}
  if(a==='acc'){q.acc=1;save();if(Q.instant){questClaim(c,Q);return}Q.go(c);goalTick(c);return}
  if(a==='claim')questClaim(c,Q);
}
function questClaim(c,Q){
  const q=qS(c),r=Q.rew||{};
  if(r.coins)c.coins+=r.coins;if(r.stone)c.stone=(c.stone||0)+r.stone;if(Q.give)Q.give(c);
  q.i++;q.acc=0;sfx.win();save();
  if(r.coins||r.stone)toast('⭐','Quest done!',[r.coins&&`+${fmt(r.coins)} coins`,r.stone&&`+${r.stone} stone`].filter(Boolean).join(', '));
  const next=()=>{if(Q.after)Q.after();const N=qCur(S.city),tut=S.city.tut&&S.city.tut<99;if(N&&!tut)setTimeout(openTalk,500)};
  if(Q.moment)openMoment(Q.moment.t,Q.moment.steps(),next);else{cityRender();next()}
}

$('#cTalk').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)talkAct(b.dataset.t)});
$('#cSvg').addEventListener('click',e=>{if(e.target.closest('#cQuest')){e.stopPropagation();sfx.pick();openTalk()}},true);
