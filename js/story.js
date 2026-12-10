"use strict";
/* Story mode: how the Kaaba began. Chapter 1 the empty valley, chapter 2 raising the Kaaba.
   Prophets and their families are never drawn: the story is told with places, light and narration. */
const ST_INK='#23233A',STO=` stroke="${ST_INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const stS=()=>S.story||(S.story={done:0});

/* ---------- scenery (360 x 300, sticker style) ---------- */
/* the scene fills the space above the text card; extra room is added as sky on top */
const stTopRoom=()=>{const e=$('#stScene'),w=e.clientWidth||340,h=e.clientHeight||300;return Math.max(0,Math.round(360*h/w-300))};
const stSvg=(inner,night)=>`<svg viewBox="0 ${-stTopRoom()} 360 ${300+stTopRoom()}" preserveAspectRatio="xMidYMax meet"><defs>
  <linearGradient id="stSkyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB2FF"/><stop offset=".9" stop-color="#FFE2C4"/></linearGradient>
  <linearGradient id="stSkyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2250"/><stop offset=".92" stop-color="#4B4E8C"/></linearGradient>
  <linearGradient id="stSkyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E8BE0"/><stop offset=".9" stop-color="#FFC9A8"/></linearGradient>
  <pattern id="stBrick" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#B9A68A"/><path d="M0 21.5H34M17 0V11M0 11H34M0 11V22M34 11V22" stroke="${ST_INK}" stroke-width="1.2" opacity=".5"/></pattern>
  </defs>${inner}</svg>`;
function stSky(kind){
  if(kind==='n')return `<rect y="-600" width="360" height="900" fill="url(#stSkyN)"/>`+[[30,30],[80,62],[140,22],[200,48],[252,18],[330,40],[300,92],[52,98],[170,80],[110,110]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.2+(i%3)*.5}" fill="#fff"/>`).join('')+`<circle cx="292" cy="58" r="16" fill="#FFF1B8"${STO}/><circle cx="300" cy="52" r="14" fill="#2A2E62"/>`;
  if(kind==='s')return `<rect y="-600" width="360" height="900" fill="url(#stSkyS)"/><circle cx="270" cy="150" r="26" fill="#F5C24C"${STO}/>`;
  return `<rect y="-600" width="360" height="900" fill="url(#stSkyD)"/><circle cx="292" cy="58" r="22" fill="#F5C24C"${STO}/><g fill="#fff"${STO}><path d="M40 60h46a10 10 0 0 0-14-12 14 14 0 0 0-26 2 9 9 0 0 0-6 10z"/></g>`;
}
function stLand(kind){
  const n=kind==='n';
  return `<path d="M0 205 L36 160 L76 182 L126 128 L176 176 L226 136 L276 170 L318 130 L360 164 V230 H0Z" fill="${n?'#4A4A8E':'#B9A7E0'}"${STO}/>`+
    `<path d="M-10 236 L16 150 L58 128 L96 172 L118 236Z" fill="${n?'#6A5A86':'#C9925E'}"${STO}/><path d="M370 236 L342 146 L300 132 L270 178 L252 236Z" fill="${n?'#5E4F7E':'#B27B4B'}"${STO}/>`+
    `<path d="M0 222 Q180 206 360 222 V300 H0Z" fill="${n?'#7E78B3':'#F3D9A4'}"${STO}/>`+
    `<g fill="${n?'#6A649E':'#E6C27F'}"><ellipse cx="60" cy="262" rx="9" ry="3"/><ellipse cx="300" cy="270" rx="12" ry="3.5"/><ellipse cx="200" cy="284" rx="7" ry="2.5"/></g>`;
}
const stTent=(x,y,s=1,c='#F4937C')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 L0 -36 L30 0Z" fill="${c}"${STO}/><path d="M0 -36V0" stroke="${ST_INK}" stroke-width="2.5"/><path d="M-6 0L0-14 6 0" fill="#7A4A2A"${STO}/></g>`;
const stPalm=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q6 -26 2 -50" stroke="${ST_INK}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 0 Q6 -26 2 -50" stroke="#B07A4A" stroke-width="4.5" fill="none" stroke-linecap="round"/>${[-150,-115,-65,-30].map(a=>`<ellipse cx="${2+Math.cos(a*Math.PI/180)*14}" cy="${-50+Math.sin(a*Math.PI/180)*6+4}" rx="16" ry="5" transform="rotate(${a+90+(a<-90?-40:40)} ${2+Math.cos(a*Math.PI/180)*14} ${-50+Math.sin(a*Math.PI/180)*6+4})" fill="#6FAE6A"${STO}/>`).join('')}</g>`;
const stBush=(x,y)=>`<g${STO} fill="none"><path d="M${x-10} ${y}l-6-12M${x} ${y}l0-16M${x+10} ${y}l6-12M${x-4} ${y}l-8-6M${x+4} ${y}l8-6"/></g>`;
const stWell=(x,y,water=true)=>`<ellipse cx="${x}" cy="${y}" rx="30" ry="10" fill="${water?'#8FB5F0':'#C9B79A'}"${STO}/>`+[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(.05+i/6*.9);return `<ellipse cx="${x-Math.cos(a)*34}" cy="${y+Math.sin(a)*12}" rx="9" ry="6" fill="#A7A3C9"${STO}/>`}).join('');
function stCamels(x,y,s,dir=-1){
  const one=(dx)=>S.animals?`<g transform="translate(${dx} 0)">${camelFig(0,0)}<g transform="translate(-1 -9)">${pfig(LOOKS[1])}</g></g>`:`<g transform="translate(${dx} 0)"><rect x="-8" y="-11" width="16" height="10" rx="3" fill="#B98A52"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${dir*s} ${s})">${one(0)}${one(24)}${one(48)}</g>`;
}
const stKaaba=(cx,by,w,h,door=true)=>`<g><path d="M${cx+w/2} ${by-h} l${w*.18} ${-w*.08} v${h} l${-w*.18} ${w*.08}z" fill="#9C8A70"${STO}/><rect x="${cx-w/2}" y="${by-h}" width="${w}" height="${h}" fill="url(#stBrick)"${STO}/>${door?`<rect x="${cx-11}" y="${by-34}" width="22" height="34" fill="#5A4630"${STO}/>`:''}</g>`;
const stCount=(t)=>`<g><rect x="132" y="22" width="96" height="38" rx="19" fill="#FFF7EA"${STO}/><text id="stCnt" x="180" y="48" text-anchor="middle" font-size="20" font-weight="700" fill="${ST_INK}">${t}</text></g>`;
const stGlow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#F5C24C" stroke-width="4" stroke-dasharray="5 5" class="st-pulse" pointer-events="none"/>`;

const SC={
  valley:()=>stSvg(stSky('d')+stLand('d')+stBush(150,250)+stBush(240,262)),
  tent:s=>stSvg(stSky(s.dusk?'s':'d')+stLand('d')+stTent(222,246,1)+`<path d="M148 252 q-12-2-9-13 q5-9 16-6 q11 3 6 16z" fill="${s.dusk?'#C9B79A':'#8FB5F0'}"${STO}/>`+stBush(90,256)),
  burst:()=>stSvg(stSky('d')+stLand('d')+stTent(270,246,.8)+`<ellipse cx="180" cy="246" rx="34" ry="10" fill="#8FB5F0"${STO}/><g class="st-bob"><path d="M180 240 q-10-22 0-40 q10 18 0 40z" fill="#8FB5F0"${STO}/><path d="M164 238 q-12-10-12-22 q10 8 12 22z" fill="#BFD6FA"${STO}/><path d="M196 238 q12-10 12-22 q-10 8-12 22z" fill="#BFD6FA"${STO}/></g><g fill="#fff"><circle cx="170" cy="206" r="2"/><circle cx="194" cy="214" r="2"/></g>`),
  years:()=>stSvg(stSky('d')+stLand('d')+stWell(90,252)+stTent(250,242,.7,'#F4937C')+stTent(300,250,.6,'#6E7FD6')+stTent(38,236,.55,'#F5C24C')+stPalm(330,250,.8)+stPalm(130,244,.6)+
    `<path d="M150 252 Q186 226 222 252Z" fill="#C97A5E"${STO}/>`+stGlow(186,244,34)+`<g><rect x="138" y="190" width="96" height="26" rx="13" fill="#FFF7EA"${STO}/><text x="186" y="208" text-anchor="middle" font-size="12" font-weight="700" fill="${ST_INK}">the place of the House</text></g>`),
  dua:()=>stSvg(stSky('s')+stLand('d')+stKaaba(180,252,110,100)+`<rect x="250" y="240" width="24" height="12" rx="3" fill="#C9B79A"${STO}/>`+stWell(70,256)+stPalm(320,252,.8)),
};

/* ---------- interactive steps ---------- */
const PLAY={
  sai(sc,ui){
    const pos={s:[64,190],m:[296,196]},HI={s:'M6 240 Q64 150 124 240',m:'M234 240 Q296 160 356 240'};
    let n=0,at='s',busy=false;
    sc.innerHTML=stSvg(stSky('d')+`<path d="M0 205 L36 160 L76 182 L126 128 L176 176 L226 136 L276 170 L318 130 L360 164 V230 H0Z" fill="#B9A7E0"${STO}/><path d="M0 222 Q180 206 360 222 V300 H0Z" fill="#F3D9A4"${STO}/>`+
      `<path data-h="s" d="${HI.s}Z" fill="#C9925E"${STO} style="cursor:pointer"/><path data-h="m" d="${HI.m}Z" fill="#B27B4B"${STO} style="cursor:pointer"/>`+
      `<path id="stHi" d="" fill="none" stroke="#F5C24C" stroke-width="6" class="st-pulse" pointer-events="none"/>`+
      `<text x="64" y="264" text-anchor="middle" font-size="15" font-weight="700" fill="${ST_INK}">Safa</text><text x="296" y="264" text-anchor="middle" font-size="15" font-weight="700" fill="${ST_INK}">Marwa</text>`+
      `<path d="M70 252 H290" stroke="${ST_INK}" stroke-width="2" stroke-dasharray="2 8" opacity=".4"/><g id="stFeet"></g>`+
      `<g id="stOrb" style="transform:translate(64px,190px);transition:transform 1.3s ease-in-out" pointer-events="none"><circle r="15" fill="#F5C24C" opacity=".3"/><circle r="7" fill="#FFF7EA"${STO}/></g>`+stCount('0 / 7'));
    const hi=sc.querySelector('#stHi'),orb=sc.querySelector('#stOrb'),cnt=sc.querySelector('#stCnt'),feet=sc.querySelector('#stFeet');
    hi.setAttribute('d',HI.m);
    sc.onclick=e=>{
      const h=e.target.closest('[data-h]');if(!h||busy||n>=7)return;
      if(h.dataset.h===at){sfx.nope();return}
      busy=true;at=h.dataset.h;n++;const [x,y]=pos[at];orb.style.transform=`translate(${x}px,${y}px)`;sfx.pick();hi.setAttribute('d','');
      setTimeout(()=>{
        feet.innerHTML+=`<g class="st-fade" fill="${ST_INK}" opacity=".25"><ellipse cx="${100+n*24}" cy="${n%2?246:256}" rx="3" ry="2"/></g>`;
        cnt.textContent=n+' / 7';busy=false;sfx.place();
        if(n>=7){ui.done()}else hi.setAttribute('d',HI[at==='s'?'m':'s']);
      },1300);
    };
  },
  basin(sc,ui){
    const P=[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*2*i/7+.3;return [180+Math.cos(a)*50,248+Math.sin(a)*16]});
    let left=P.length;
    sc.innerHTML=stSvg(stSky('d')+stLand('d')+stTent(290,244,.8)+`<ellipse cx="180" cy="248" rx="36" ry="11" fill="#8FB5F0"${STO}/><g class="st-bob"><path d="M180 242 q-8-18 0-32 q8 14 0 32z" fill="#8FB5F0"${STO}/></g>`+
      P.map(([x,y],i)=>`<g data-p="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="16" fill="transparent"/><circle cx="${x}" cy="${y}" r="9" fill="rgba(245,194,76,.25)" stroke="#F5C24C" stroke-width="3" stroke-dasharray="4 4" class="st-pulse"/></g>`).join('')+stCount('0 / 7'));
    const cnt=sc.querySelector('#stCnt');
    sc.onclick=e=>{
      const g=e.target.closest('[data-p]');if(!g||g.dataset.done)return;g.dataset.done=1;
      const [x,y]=P[+g.dataset.p];g.innerHTML=`<ellipse class="st-fade" cx="${x}" cy="${y}" rx="11" ry="7" fill="#A7A3C9"${STO}/>`;
      left--;cnt.textContent=(7-left)+' / 7';sfx.place();
      if(!left)ui.done();
    };
  },
  birds(sc,ui){
    sc.innerHTML=stSvg(stSky('d')+stLand('d')+stWell(170,250)+stTent(250,244,.75)+
      `<g class="st-spin" style="transform-origin:170px 120px">${[[120,120],[220,110],[170,70]].map(([x,y])=>`<path d="M${x-10} ${y-4} q5-6 10 0 q5-6 10 0" fill="none"${STO} stroke-width="2.5"/>`).join('')}</g>`+
      `<g id="stTents"></g><g data-c="1" id="stCar" style="cursor:pointer;transform:translate(0px,0px);transition:transform 2s ease-in-out"><rect x="250" y="220" width="110" height="50" fill="transparent"/>${stCamels(345,262,1.5)}</g>`+stGlow(310,248,40).replace('class="st-pulse"','class="st-pulse" id="stCarHi"'));
    sc.onclick=e=>{
      if(!e.target.closest('[data-c]')||sc.dataset.done)return;sc.dataset.done=1;
      sc.querySelector('#stCarHi').remove();sc.querySelector('#stCar').style.transform='translate(-70px,0px)';sfx.pick();
      setTimeout(()=>{sc.querySelector('#stTents').innerHTML=`<g class="st-fade">${stTent(64,240,.6,'#6E7FD6')+stTent(110,236,.5,'#F5C24C')+stPalm(40,250,.6)}</g>`;sfx.win();ui.done()},2000);
    };
  },
  build(sc,ui){
    const BW=34,BH=22,X0=112,BASE=252,ROWS=5,COLS=4,pile=[300,248];
    let k=0,phase='wall',busy=false;
    sc.innerHTML=stSvg(stSky('d')+stLand('d')+stWell(52,258)+stPalm(28,250,.6)+
      `<rect x="${X0}" y="${BASE-ROWS*BH}" width="${BW*COLS}" height="${ROWS*BH}" fill="none" stroke="${ST_INK}" stroke-width="2" stroke-dasharray="5 6" opacity=".35"/>`+
      `<g id="stWall"></g><g id="stExtra"></g>`+
      `<g data-pile="1" style="cursor:pointer"><rect x="262" y="214" width="80" height="50" fill="transparent"/>${[[284,252],[318,252],[300,232]].map(([x,y])=>`<rect x="${x-15}" y="${y-10}" width="30" height="20" rx="3" fill="#B9A68A"${STO}/>`).join('')}</g>`+
      `<g id="stPileHi">${stGlow(300,240,34)}</g>`+stCount('0 / 20'));
    const wall=sc.querySelector('#stWall'),ex=sc.querySelector('#stExtra'),cnt=sc.querySelector('#stCnt'),pileHi=sc.querySelector('#stPileHi');
    const place=()=>{
      const r=Math.floor(k/COLS),c=k%COLS,x=X0+c*BW,y=BASE-(r+1)*BH;
      const g=document.createElementNS('http://www.w3.org/2000/svg','g');
      g.setAttribute('style',`transform:translate(${pile[0]-x-BW/2}px,${pile[1]-y-BH}px);transition:transform .45s ease-out`);
      g.innerHTML=`<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="2" fill="${(r+c)%2?'#B9A68A':'#C7B597'}"${STO}/>`;
      wall.appendChild(g);requestAnimationFrame(()=>requestAnimationFrame(()=>g.style.transform='translate(0px,0px)'));
      k++;cnt.textContent=k+' / 20';sfx.place();
    };
    sc.onclick=e=>{
      if(busy)return;
      if(phase==='wall'&&e.target.closest('[data-pile]')){
        place();
        if(k===12){phase='maqam';pileHi.innerHTML='';
          ex.innerHTML=`<g data-mq="1" style="cursor:pointer"><rect x="240" y="196" width="52" height="60" fill="transparent"/><rect x="250" y="236" width="30" height="16" rx="3" fill="#C9B79A"${STO}/>${stGlow(265,244,22)}</g>`;
          ui.text("The walls grew high. Isma'il brought a large stone, and Ibrahim stood on it to keep building. This stone is the Maqam Ibrahim. Tap the stone.")}
        if(k===20){phase='black';pileHi.innerHTML='';
          ex.innerHTML+=`<g data-bs="1" style="cursor:pointer"><rect x="${X0-18}" y="${BASE-3*BH-10}" width="40" height="40" fill="transparent"/>${stGlow(X0+2,BASE-2.5*BH,16)}</g>`;
          ui.text('Last, they set a special stone in one corner of the House: the Black Stone. Tap the glowing corner.')}
      }else if(phase==='maqam'&&e.target.closest('[data-mq]')){
        phase='wall';ex.innerHTML=`<g class="st-fade"><rect x="${X0+BW*COLS+4}" y="${BASE-14}" width="28" height="14" rx="3" fill="#C9B79A"${STO}/><g fill="${ST_INK}" opacity=".45"><ellipse cx="${X0+BW*COLS+13}" cy="${BASE-7}" rx="3" ry="4.5"/><ellipse cx="${X0+BW*COLS+23}" cy="${BASE-7}" rx="3" ry="4.5"/></g></g>`;
        pileHi.innerHTML=stGlow(300,240,34);sfx.win();ui.text('Keep building. Tap the stones.');
      }else if(phase==='black'&&e.target.closest('[data-bs]')){
        phase='end';busy=true;sc.querySelector('[data-bs]').remove();
        ex.innerHTML+=`<g class="st-fade"><ellipse cx="${X0+4}" cy="${BASE-2.5*BH}" rx="9" ry="11" fill="#2E2E2E"${STO}/><ellipse cx="${X0+4}" cy="${BASE-2.5*BH}" rx="12" ry="14" fill="none" stroke="#C9CDDA" stroke-width="3"/></g>`+
          `<rect class="st-fade" x="${X0+BW*COLS/2-11}" y="${BASE-34}" width="22" height="34" fill="#5A4630"${STO}/>`;
        sfx.win();ui.done();
      }
    };
  },
  call(sc,ui){
    const G=[{x:20,y:262,to:[110,262],w:1},{x:330,y:270,to:[250,266],w:-1},{x:60,y:232,to:[132,240],w:1}];
    let left=G.length;
    sc.innerHTML=stSvg(stSky('d')+stLand('d')+`<path d="M0 266 Q90 256 150 258 M360 272 Q290 262 220 260 M40 232 Q100 236 150 246" fill="none" stroke="#E6C27F" stroke-width="10" stroke-linecap="round"/>`+
      stKaaba(184,256,70,64)+stWell(268,284,true).replace(/rx="30"/,'rx="20"')+
      G.map((g,i)=>`<g data-g="${i}" style="cursor:pointer;transform:translate(0px,0px);transition:transform 2.2s ease-in-out"><rect x="${g.x-30}" y="${g.y-34}" width="60" height="44" fill="transparent"/>${i===1?stCamels(g.x,g.y,1.1,-1):`<g transform="translate(${g.x} ${g.y}) scale(1.6)">${[0,7,14].map(dx=>`<g transform="translate(${dx*g.w} 0)">${pfig(LOOKS[dx?0:1])}</g>`).join('')}</g>`}${stGlow(g.x+(i===1?-20:10),g.y-10,26)}</g>`).join('')+stCount('0 / 3'));
    const cnt=sc.querySelector('#stCnt');
    sc.onclick=e=>{
      const t=e.target.closest('[data-g]');if(!t||t.dataset.done)return;t.dataset.done=1;
      const g=G[+t.dataset.g];t.querySelectorAll('.st-pulse').forEach(x=>x.remove());
      t.style.transform=`translate(${g.to[0]-g.x}px,${g.to[1]-g.y}px)`;sfx.pick();
      left--;cnt.textContent=(3-left)+' / 3';
      if(!left)setTimeout(()=>{sfx.win();ui.done()},2200);
    };
  }
};

/* ---------- chapters (texts need a check by a teacher before children use them) ---------- */
const CHS=[
  {t:'The empty valley',steps:[
    {sc:'valley',tx:'Long, long ago there was a dry valley between rocky mountains. There was no water, no trees and no people.'},
    {sc:'tent',tx:"Allah commanded the prophet Ibrahim, peace be upon him, to leave his wife Hajar and their baby son Isma'il in this valley. Hajar asked: “Has Allah told you to do this?” He said yes. Then she said: “Then Allah will not leave us.”"},
    {sc:'tent',dusk:1,tx:"Soon the water was gone, and baby Isma'il was thirsty. Hajar climbed the hill of Safa to look for help."},
    {play:'sai',tx:'She ran from Safa to Marwa and back again, seven times. Tap the glowing hill to follow her steps.',done:"Seven times! Pilgrims still walk between Safa and Marwa today. It is called sa'i."},
    {sc:'burst',tx:"Then, by the mercy of Allah, water burst from the ground beside Isma'il. This is the water of Zamzam."},
    {play:'basin',tx:'Hajar made a wall of earth and stones around the water so it would not run away. Tap the glowing spots to place the stones.',done:'This is the well of Zamzam. Its water still flows today.'},
    {play:'birds',tx:'Birds began to circle above the water. Travellers of the tribe of Jurhum saw them and asked Hajar if they could stay. Tap the caravan to welcome them.',done:'The valley was not empty any more. One day this place would become the city of Makkah.'}
  ]},
  {t:'Raising the Kaaba',steps:[
    {sc:'years',tx:"Years passed and Isma'il grew up. One day Ibrahim came back. Allah commanded him to build a House here, where people would worship Allah alone."},
    {play:'build',tx:"Isma'il brought the stones and Ibrahim built the walls. Tap the stones to build.",done:'The House was finished: simple stone walls, with the Black Stone in one corner.'},
    {sc:'dua',ar:'رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ',tx:'While they built, they prayed: “Our Lord, accept this from us. You are the All-Hearing, the All-Knowing.” (Qur’an 2:127)'},
    {play:'call',tx:'Allah told Ibrahim to call all people to come to His House. They came from far away, on foot and on camels. Tap each group to welcome them.',done:'This is the Kaaba, the first House built for the worship of Allah. Now it is your turn to look after it and its guests.'}
  ]}
];

/* ---------- the story screen ---------- */
let stCh=0,stI=0,stC=null,stAfter=null;
function openStory(ch){
  leave();cur={game:'story'};const st=stS();
  stCh=ch==null?Math.min(st.done,CHS.length-1):ch;stC=CHS[stCh];stAfter=null;stI=0;show('story');stRender();cleanup=save;
}
/* a short memory played from the city (story quests); after() runs back in the city */
function openMoment(title,steps,after){
  leave();cur={game:'story'};stC={t:title,steps,moment:true};stAfter=after||null;stI=0;show('story');stRender();cleanup=save;
}
function momentEnd(){const f=stAfter;stAfter=null;stC=null;openCity();if(f)f()}
function stRender(){
  const C=stC,s=C.steps[stI],last=stI===C.steps.length-1,sc=$('#stScene');
  $('#stCh').textContent=C.moment?`A memory · ${C.t}`:`Chapter ${stCh+1} · ${C.t}`;
  $('#stDots').innerHTML=C.steps.map((_,i)=>`<i class="${i<stI?'d':i===stI?'on':''}"></i>`).join('');
  $('#stCard').innerHTML=`<div class="st-body">${s.ar?`<p class="st-ar ar">${s.ar}</p>`:''}<p class="st-tx" id="stTx">${s.tx}</p></div><button class="btn" id="stNext"${s.play?' disabled':''}>${last?C.moment?'Back to my city':(stCh===CHS.length-1?'Start building Makkah':'Next chapter'):'Next'}</button>`;
  sc.onclick=null;
  const ui={done:()=>{if(s.done)$('#stTx').innerHTML=s.done;$('#stNext').disabled=false},text:t=>{$('#stTx').innerHTML=t}};
  if(s.play)PLAY[s.play](sc,ui);else sc.innerHTML=SC[s.sc](s);
  say(s.tx);
  $('#stNext').onclick=()=>{sfx.pick();if(stI<C.steps.length-1){stI++;stRender()}else if(C.moment)momentEnd();else stChapterDone()};
  $('#stCard .st-body').scrollTop=0;
}
function stChapterDone(){
  const st=stS(),first=st.done<=stCh;
  if(first){
    st.done=stCh+1;
    if(stCh===0){const g=S.city.g;if(!Object.values(g).some(b=>b.t==='zamzam')&&!g['8,7'])g['8,7']={t:'zamzam',lv:1};addXP(20);toast('💧','Chapter 1 complete','The well of Zamzam is now in your city')}
    if(stCh===1){S.city.coins+=300;addXP(30);toast('🕋','Chapter 2 complete','+300 coins to start building')}
    save();
  }
  if(stCh<CHS.length-1){stCh++;stC=CHS[stCh];stI=0;stRender()}else{openCity();checkBadges()}
}
/* the story on the star page, to replay it */
function storyHome(){
  const box=$('#stHome');if(!box)return;const st=stS();
  box.innerHTML=CHS.map((C,i)=>`<button class="st-hcard" data-sc="${i}"${i>st.done?' disabled':''}><span class="n">${i<st.done?'✓':i+1}</span><span><b>${C.t}</b><small>${i<st.done?'Watch again':i===st.done?'Start':'Locked'}</small></span></button>`).join('')+
    `<div class="st-hcard off"><span class="n">3</span><span><b>Makkah before Islam, and the Prophet ﷺ</b><small>Coming later</small></span></div>`;
  $('#stSub').textContent=`${Math.min(st.done,CHS.length)} of ${CHS.length} chapters`;
  box.onclick=e=>{const b=e.target.closest('[data-sc]');if(b&&!b.disabled){sfx.pick();openStory(+b.dataset.sc)}};
}
/* a brand new player starts with the story */
const storyFirst=()=>!S.story&&S.xp===0&&!Object.keys(S.city.g).length;
$('#stSkip').onclick=()=>{sfx.pick();if(stC&&stC.moment){momentEnd();return}stS();save();openCity()};
