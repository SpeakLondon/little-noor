"use strict";
/* Game 1: Build the Masjid */
const arch=(w,h)=>`M0 ${h}V${h*.42}C0 ${h*.16} ${w*.28} ${h*.05} ${w/2} 0C${w*.72} ${h*.05} ${w} ${h*.16} ${w} ${h*.42}V${h}Z`;
const domeP=(w,h)=>`M0 ${h}C0 ${h*.42} ${w*.2} ${h*.14} ${w/2} 0C${w*.8} ${h*.14} ${w} ${h*.42} ${w} ${h}Z`;
const SHAPES={
  steps:(w,h)=>`<rect y="${h/2}" width="${w}" height="${h/2}" rx="2" fill="#D9BF91"/><rect x="8" width="${w-16}" height="${h/2}" rx="2" fill="#E6CFA3"/>`,
  hall:(w,h)=>{let s=`<rect width="${w}" height="${h}" rx="5" fill="#F6E7CB"/><rect class="deco" y="12" width="${w}" height="7" fill="#2C7A74"/><rect class="deco" y="${h-12}" width="${w}" height="12" fill="#E3CDA4"/>`;
    for(let x=10;x<w-6;x+=14)s+=`<rect class="deco" x="${x}" y="24" width="5" height="5" fill="#E0A83A" transform="rotate(45 ${x+2.5} 26.5)"/>`;return s},
  dome:(w,h)=>`<path d="${domeP(w,h)}" fill="#2C7A74"/><path class="deco" d="M${w*.2} ${h*.88}C${w*.2} ${h*.5} ${w*.32} ${h*.28} ${w*.42} ${h*.16}" stroke="#fff" stroke-opacity=".28" stroke-width="${w*.05}" fill="none" stroke-linecap="round"/><rect class="deco" y="${h-5}" width="${w}" height="5" fill="#E0A83A"/>`,
  finial:(w,h)=>`<rect x="${w/2-1.5}" y="15" width="3" height="${h-15}" fill="#E0A83A"/><circle cx="${w/2}" cy="20" r="3.5" fill="#E0A83A"/><path transform="translate(${w/2-4} 0) scale(.8)" d="M10 0A10 10 0 1 0 10 20A13 13 0 0 1 10 0Z" fill="#E0A83A"/>`,
  door:(w,h)=>`<path d="${arch(w,h)}" fill="#8A5A34"/><path class="deco" d="M${w/2} ${h*.06}V${h}" stroke="#6E4526" stroke-width="2"/><circle class="deco" cx="${w/2+5}" cy="${h*.62}" r="2" fill="#E0A83A"/><circle class="deco" cx="${w/2-5}" cy="${h*.62}" r="2" fill="#E0A83A"/>`,
  win:(w,h)=>`<path d="${arch(w,h)}" fill="#2C7A74"/><path class="glass deco" transform="translate(3.5 5)" d="${arch(w-7,h-5)}" fill="#8CCBD1"/>`,
  minaret:(w,h)=>{const c=w/2;return `<rect x="${c-9}" y="${h*.3}" width="18" height="${h*.7}" fill="#F6E7CB"/><rect class="deco" x="${c-9}" y="${h*.55}" width="18" height="5" fill="#2C7A74"/><rect class="deco" x="${c-9}" y="${h-10}" width="18" height="10" fill="#E3CDA4"/><rect x="${c-15}" y="${h*.26}" width="30" height="9" rx="3" fill="#E3CDA4"/><rect x="${c-7}" y="${h*.13}" width="14" height="${h*.13+1}" fill="#F6E7CB"/><path d="M${c-10} ${h*.13}Q${c-9} ${h*.05} ${c} ${h*.025}Q${c+9} ${h*.05} ${c+10} ${h*.13}Z" fill="#2C7A74"/><rect x="${c-1}" y="0" width="2" height="${h*.03}" fill="#E0A83A"/><path class="deco glass" transform="translate(${c-3} ${h*.165})" d="${arch(6,11)}" fill="#8CCBD1"/><path class="deco glass" transform="translate(${c-3.5} ${h*.38})" d="${arch(7,14)}" fill="#8CCBD1"/>`},
  arcade:(w,h)=>{let s=`<rect width="${w}" height="${h}" rx="4" fill="#F1DFBE"/><rect class="deco" y="8" width="${w}" height="6" fill="#2C7A74"/>`;const n=3,aw=(w-12)/n-4;
    for(let i=0;i<n;i++)s+=`<path class="deco" transform="translate(${8+i*(aw+4)} 26)" d="${arch(aw,h-26)}" fill="#B98F5E" opacity=".6"/>`;return s},
  fountain:(w,h)=>`<ellipse cx="${w/2}" cy="${h-9}" rx="${w/2}" ry="9" fill="#CDB487"/><ellipse class="deco" cx="${w/2}" cy="${h-11}" rx="${w/2-5}" ry="5.5" fill="#7CC4D8"/><rect x="${w/2-3}" y="${h*.35}" width="6" height="${h*.45}" fill="#CDB487"/><ellipse cx="${w/2}" cy="${h*.35}" rx="${w*.22}" ry="4" fill="#CDB487"/><path class="deco" d="M${w/2} ${h*.3}Q${w/2-9} ${h*.02} ${w/2-14} ${h*.3}M${w/2} ${h*.3}Q${w/2+9} ${h*.02} ${w/2+14} ${h*.3}" stroke="#7CC4D8" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  garden:(w,h)=>`<ellipse cx="${w*.25}" cy="${h*.7}" rx="${w*.25}" ry="${h*.3}" fill="#7A8B4A"/><ellipse cx="${w*.58}" cy="${h*.55}" rx="${w*.3}" ry="${h*.45}" fill="#8C9F58"/><ellipse cx="${w*.85}" cy="${h*.75}" rx="${w*.15}" ry="${h*.25}" fill="#7A8B4A"/><circle class="deco" cx="${w*.5}" cy="${h*.4}" r="3" fill="#F3B8A0"/><circle class="deco" cx="${w*.7}" cy="${h*.62}" r="3" fill="#F6D77A"/><circle class="deco" cx="${w*.25}" cy="${h*.62}" r="3" fill="#fff"/>`
};
const PNAMES={steps:['Steps','درج'],hall:['Prayer hall','المصلى'],dome:['Dome','قبة'],finial:['Crescent','هلال'],door:['Door','باب'],win:['Window','نافذة'],minaret:['Minaret','مئذنة'],arcade:['Arcade','رواق'],fountain:['Fountain','نافورة'],garden:['Garden','حديقة']};
const BUILDS=[
 [['steps','steps',110,326,180,14],['hall','hall',120,226,160,100],['dome','dome',150,158,100,68],['door','door',180,266,40,60],['winL','win',138,254,26,40],['winR','win',236,254,26,40],['finial','finial',191,124,18,36]],
 [['steps','steps',120,326,160,14],['hall','hall',130,216,140,110],['arcL','arcade',42,262,88,78],['arcR','arcade',270,262,88,78],['dome','dome',155,152,90,64],['sdL','dome',64,240,44,24],['sdR','dome',292,240,44,24],['door','door',182,268,36,58],['finial','finial',191,118,18,36],['fountain','fountain',168,352,64,46]],
 [['steps','steps',100,326,200,14],['hall','hall',110,220,180,106],['minL','minaret',48,110,40,230],['dome','dome',145,142,110,78],['minR','minaret',312,110,40,230],['door','door',178,262,44,64],['sdL','dome',112,200,32,22],['winL','win',126,256,26,42],['sdR','dome',256,200,32,22],['winR','win',248,256,26,42],['finial','finial',191,108,18,36],['gdL','garden',16,350,100,42],['fountain','fountain',168,352,64,46],['gdR','garden',284,350,100,42]],
 [['steps','steps',90,326,220,14],['hall','hall',100,224,200,102],['m1','minaret',22,150,40,190],['m2','minaret',62,110,40,230],['m3','minaret',298,110,40,230],['m4','minaret',338,150,40,190],['dome','dome',140,142,120,84],['sdL','dome',104,202,34,22],['sdR','dome',262,202,34,22],['finial','finial',191,108,18,36],['door','door',178,262,44,64],['w1','win',112,258,24,40],['w2','win',146,258,24,40],['w3','win',230,258,24,40],['w4','win',264,258,24,40],['fountain','fountain',168,352,64,46],['gdL','garden',10,354,100,42],['gdR','garden',290,354,100,42]],
 [['steps','steps',110,326,180,14],['hall','hall',120,206,160,120],['arcL','arcade',30,270,90,70],['arcR','arcade',280,270,90,70],['minL','minaret',0,130,40,210],['minR','minaret',360,130,40,210],['dome','dome',145,128,110,80],['a1','dome',38,250,34,22],['a2','dome',78,250,34,22],['a3','dome',288,250,34,22],['a4','dome',328,250,34,22],['h1','dome',124,186,30,22],['h2','dome',246,186,30,22],['finial','finial',191,94,18,36],['door','door',180,264,40,62],['winL','win',134,226,24,38],['winR','win',242,226,24,38],['fountain','fountain',168,352,64,46],['gdL','garden',20,356,110,40],['gdR','garden',270,356,110,40]]
];
const pieceSvg=p=>SHAPES[p.shape](p.w,p.h);

function startMasjid(lv){
  const memory=lv>=3;
  const pieces=BUILDS[lv].map(([id,shape,x,y,w,h])=>({id,shape,x,y,w,h,placed:false}));
  // level 1 keeps the building order; later levels hand out the pieces in a mixed order
  const queue=lv===0?pieces.slice():shuffle(pieces.slice());
  let placed=0,misses=0,peeks=0;
  let stars='';for(let i=0;i<26;i++)stars+=`<circle cx="${(i*73)%400}" cy="${-160+((i*131)%330)}" r="${1+(i%3)*.5}" fill="#fff" opacity="${.5+(i%4)*.12}"/>`;
  stage.innerHTML=`<div class="scene-wrap"><svg id="scene" class="${memory?'memory':''}" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet">
    <defs>
      <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3E0"/><stop offset=".75" stop-color="#D3EDEA"/><stop offset="1" stop-color="#F6EBD2"/></linearGradient>
      <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27335E"/><stop offset=".6" stop-color="#8C5A86"/><stop offset=".85" stop-color="#F09A6B"/><stop offset="1" stop-color="#FFD08A"/></linearGradient>
    </defs>
    <rect x="-400" y="-400" width="1200" height="745" fill="url(#skyDay)"/>
    <rect class="dusk" x="-400" y="-400" width="1200" height="745" fill="url(#skyDusk)"/>
    <g class="starsG">${stars}</g>
    <circle class="sun" cx="330" cy="60" r="26" fill="#FFF1B8"/>
    <g class="cloud" fill="#fff" opacity=".75"><ellipse cx="80" cy="70" rx="34" ry="11"/><ellipse cx="104" cy="62" rx="22" ry="11"/><ellipse cx="250" cy="30" rx="26" ry="8"/></g>
    <path d="M-400 345Q-100 300 100 332T400 322T800 340V345Z" fill="#D9C39A" opacity=".7"/>
    <rect x="-400" y="340" width="1200" height="400" fill="#E9D2A6"/>
    <ellipse cx="200" cy="341" rx="190" ry="7" fill="#DEC592"/>
    ${pieces.map(p=>`<g class="pc" data-id="${p.id}" transform="translate(${p.x} ${p.y})"><g class="ghost">${pieceSvg(p)}</g><g class="real">${pieceSvg(p)}</g></g>`).join('')}
  </svg><div class="bubble" id="bubble"></div>
  ${memory?`<div class="memo" id="memo">Look carefully…</div><button class="peekbtn" id="peek" style="display:none"><svg viewBox="0 0 24 24"><path d="M2 12s3.600000-7 10-7 10 7 10 7-3.600000 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Peek</button>`:''}
  </div><div class="tray" id="tray"></div>`;
  const scene=$('#scene'),tray=$('#tray'),flo=$('#float'),bubble=$('#bubble');
  const grp=p=>$(`.pc[data-id="${p.id}"]`,scene);
  const meta=()=>setMeta(`${placed} / ${pieces.length}`);meta();

  if(memory){
    // show the whole plan first, then hide it
    scene.classList.add('peek');
    later(()=>{scene.classList.remove('peek');$('#memo').style.opacity=0;$('#peek').style.display='flex'},4500);
    $('#peek').onclick=()=>{
      if(scene.classList.contains('peek'))return;
      peeks++;sfx.pick();scene.classList.add('peek');later(()=>scene.classList.remove('peek'),2200);
    };
  }
  function fillTray(){
    while(tray.children.length<4&&queue.length){
      const p=queue.shift();
      const b=el('button','titem',`<svg viewBox="-2 -2 ${p.w+4} ${p.h+4}">${pieceSvg(p)}</svg>`);
      b.setAttribute('aria-label',PNAMES[p.shape][0]);
      grp(p).classList.add('show');
      drag(b,p);tray.appendChild(b);
    }
  }
  function drag(b,p){
    let f=null,sc=1,fw=0,fh=0,ctm=null;
    const pos=e=>{f.style.transform=`translate(${e.clientX-fw/2}px,${e.clientY-fh-26}px)`};
    b.addEventListener('pointerdown',e=>{
      if(f)return;e.preventDefault();
      try{b.setPointerCapture(e.pointerId)}catch(_){}
      ctm=scene.getScreenCTM();sc=ctm.a;fw=p.w*sc;fh=p.h*sc;
      flo.innerHTML=`<svg width="${fw}" height="${fh}" viewBox="0 0 ${p.w} ${p.h}">${pieceSvg(p)}</svg>`;
      f=flo.firstChild;pos(e);b.classList.add('lift');sfx.pick();hideBubble();
    });
    b.addEventListener('pointermove',e=>{if(f)pos(e)});
    const end=e=>{
      if(!f)return;const fl=f;f=null;
      const cx=(e.clientX-ctm.e)/sc,cy=(e.clientY-26-fh/2-ctm.f)/sc;
      const tol=memory?46:62,pad=memory?8:20;
      let best=null,bd=1e9;
      for(const q of pieces){
        if(q.placed||q.shape!==p.shape||q.w!==p.w||q.h!==p.h)continue;
        const d=Math.hypot(q.x+q.w/2-cx,q.y+q.h/2-cy);
        const inside=cx>q.x-pad&&cx<q.x+q.w+pad&&cy>q.y-pad&&cy<q.y+q.h+pad;
        if((d<tol||inside)&&d<bd){best=q;bd=d}
      }
      fl.style.transition='transform .2s ease';
      if(best&&e.type!=='pointercancel'){
        if(best!==p){ // same shape, other spot: swap the two targets
          [p.x,best.x]=[best.x,p.x];[p.y,best.y]=[best.y,p.y];
          grp(best).setAttribute('transform',`translate(${best.x} ${best.y})`);
          grp(p).setAttribute('transform',`translate(${p.x} ${p.y})`);
        }
        fl.style.transform=`translate(${ctm.e+p.x*sc}px,${ctm.f+p.y*sc}px)`;
        later(()=>{
          fl.remove();p.placed=true;placed++;meta();track('pieces',1);
          const g=grp(p);g.classList.add('placed');sfx.place();
          g.addEventListener('click',()=>label(p,g));
          b.remove();fillTray();
          if(placed===pieces.length)complete();
        },200);
      }else{
        if(e.type==='pointerup'&&e.clientY<tray.getBoundingClientRect().top){misses++;sfx.nope()}
        const r=b.getBoundingClientRect();
        fl.style.transform=`translate(${r.left+r.width/2-fw/2}px,${r.top+r.height/2-fh/2}px) scale(${Math.min(1,58/Math.max(fw,fh))})`;
        later(()=>{fl.remove();b.classList.remove('lift')},210);
      }
    };
    b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  }
  let bt=null;
  function hideBubble(){bubble.classList.remove('on')}
  function label(p,g){
    if(!S.labels)return;
    const [en,ar]=PNAMES[p.shape],r=g.getBoundingClientRect(),w=scene.parentNode.getBoundingClientRect();
    bubble.innerHTML=`${en}<span class="ar">${ar}</span>`;
    bubble.style.left=Math.max(70,Math.min(w.width-70,r.left+r.width/2-w.left))+'px';
    bubble.style.top=Math.max(64,r.top-w.top-8)+'px';
    bubble.classList.add('on');sfx.pick();say(en);
    clearTimeout(bt);bt=later(hideBubble,2000);
  }
  function complete(){
    const slips=misses+peeks*2;
    const st=slips<=2?3:slips<=7?2:1;
    if(memory)$('#peek').style.display='none';
    later(()=>scene.classList.add('dusk-on'),500);
    later(()=>{tray.style.visibility='hidden';
      finish("Masha'Allah!",S.labels?'Your masjid is ready. Tap any part to see its name.':'Your masjid is ready.',st);
      // lift the scene so the finished masjid stays visible above the panel
      scene.parentNode.style.marginBottom=Math.max(0,$('#finish').offsetHeight-tray.offsetHeight-20)+'px'},2600);
  }
  fillTray();
}
GAMES.masjid={title:'Build the Masjid',
  levels:['Prayer Hall','Courtyard Masjid','Grand Masjid','Four Minarets','Garden Masjid'],
  notes:['7 pieces','10 pieces, mixed order','14 pieces, mixed order','18 pieces, from memory','20 pieces, from memory'],
  memory:[3,4],start:startMasjid};
