"use strict";
/* Game 3: Ark Pairs */
const ANIMALS=[{e:'🐪',en:'Camel',ar:'جمل'},{e:'🐑',en:'Sheep',ar:'خروف'},{e:'🦁',en:'Lion',ar:'أسد'},{e:'🕊️',en:'Dove',ar:'حمامة'},{e:'🐘',en:'Elephant',ar:'فيل'},{e:'🦒',en:'Giraffe',ar:'زرافة'},{e:'🐢',en:'Turtle',ar:'سلحفاة'},{e:'🐇',en:'Rabbit',ar:'أرنب'},
 {e:'🐄',en:'Cow',ar:'بقرة'},{e:'🐎',en:'Horse',ar:'حصان'},{e:'🐓',en:'Rooster',ar:'ديك'},{e:'🦆',en:'Duck',ar:'بطة'},{e:'🐐',en:'Goat',ar:'ماعز'},{e:'🐝',en:'Bee',ar:'نحلة'},{e:'🐜',en:'Ant',ar:'نملة'},{e:'🐈',en:'Cat',ar:'قطة'}];
const PLAIN=[
 {s:`<circle cx="20" cy="20" r="15" fill="#2C7A74"/>`,en:'Circle',ar:'دائرة'},
 {s:`<rect x="6" y="6" width="28" height="28" rx="5" fill="#C9714A"/>`,en:'Square',ar:'مربع'},
 {s:`<path d="M20 5l16 29H4z" fill="#E0A83A" stroke="#E0A83A" stroke-width="3" stroke-linejoin="round"/>`,en:'Triangle',ar:'مثلث'},
 {s:`<path d="M20 3l5 11.5 12.5 1-9.5 8.2 3 12.2L20 29.5 9 35.9l3-12.2L2.5 15.5l12.5-1z" fill="#7A8B4A"/>`,en:'Star',ar:'نجمة'},
 {s:`<path d="M20 35S5 26 5 15a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 11-15 20-15 20z" fill="#E58A7B"/>`,en:'Heart',ar:'قلب'},
 {s:`<path d="M20 3l14 17-14 17L6 20z" fill="#5BB6D6" stroke="#5BB6D6" stroke-width="2" stroke-linejoin="round"/>`,en:'Diamond',ar:'معين'},
 {s:`<path transform="translate(8 3) scale(1.7)" d="M10 0A10 10 0 1 0 10 20A13 13 0 0 1 10 0Z" fill="#8C5A86"/>`,en:'Moon',ar:'هلال'},
 {s:`<path d="M20 4l14 8v16l-14 8-14-8V12z" fill="#1F5F5B"/>`,en:'Hexagon',ar:'سداسي'},
 {s:`<ellipse cx="20" cy="20" rx="16" ry="10" fill="#D98A5B"/>`,en:'Oval',ar:'بيضاوي'},
 {s:`<path d="M20 4l15.200000 11-5.800000 18H10.600000L4.800000 15z" fill="#4C5C96"/>`,en:'Pentagon',ar:'خماسي'},
 {s:`<circle cx="20" cy="20" r="12" fill="none" stroke="#C9714A" stroke-width="7"/>`,en:'Ring',ar:'حلقة'},
 {s:`<path d="M20 4C13 15 9 21 9 26a11 11 0 0 0 22 0c0-5-4-11-11-22z" fill="#5BB6D6"/>`,en:'Drop',ar:'قطرة'}
];
const ARKLV=[
 {p:3,c:3,name:'Small deck',story:'Nuh, peace be upon him, built the ark as Allah commanded him.'},
 {p:4,c:4,name:'Middle deck',story:'The animals came aboard the ark in pairs, two by two.'},
 {p:6,c:4,name:'Big deck',story:'Nuh called his people to worship Allah alone for many, many years.'},
 {p:8,c:4,name:'Full deck',story:'Only a few people believed and joined Nuh on the ark.'},
 {p:6,c:4,words:true,name:'Word match',story:'The rain fell from the sky and water rose from the earth.'},
 {p:10,c:5,name:'Crowded ark',story:'Allah kept everyone aboard the ark safe from the flood.'},
 {p:8,c:4,words:true,name:'Word match 2',story:'When the water went down, the ark came to rest on Mount Judi.'},
 {p:12,c:4,name:'The whole ark',story:'Nuh thanked Allah. He was a truly grateful servant.'}
];
const STARBACK=`<svg viewBox="0 0 40 40"><g fill="none" stroke="#E0A83A" stroke-width="2.2" stroke-linejoin="round"><rect x="9" y="9" width="22" height="22"/><rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="3" fill="#E0A83A"/></svg>`;

function startArk(lv){
  const L=ARKLV[lv],pairs=L.p,cols=L.c;
  const pool=(S.animals?ANIMALS:PLAIN).map((a,i)=>Object.assign({k:i},a));
  const set=shuffle(pool.slice()).slice(0,pairs);
  // in word levels one card of each pair shows the picture and the other shows the word
  const deck=shuffle([...set.map(a=>({a,w:false})),...set.map(a=>({a,w:!!L.words}))]);
  let open=[],lock=false,matched=0,misses=0,hintT=null;
  const fs=Math.round(Math.min(window.innerWidth,480)/cols*.5);
  stage.innerHTML=`<div class="ark">
    <svg class="sea" viewBox="0 0 360 ${pairs>8?108:132}" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="arkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3EA"/><stop offset="1" stop-color="#F4E9D8"/></linearGradient></defs>
      <rect width="360" height="132" fill="url(#arkSky)"/>
      <circle cx="306" cy="30" r="16" fill="#FFF1B8"/>
      <g fill="#fff" opacity=".8"><ellipse cx="60" cy="26" rx="26" ry="8"/><ellipse cx="80" cy="20" rx="16" ry="8"/></g>
      <path class="wave2" d="M-40 96q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V140H-40z" fill="#9AD3E2"/>
      <g class="sail" id="sail"><g class="bob">
        <rect x="150" y="48" width="60" height="30" rx="3" fill="#D9A566"/>
        <path d="M142 50l38-20 38 20z" fill="#8A5A34"/>
        <rect x="160" y="58" width="10" height="12" rx="2" fill="#8A5A34"/><rect x="190" y="58" width="10" height="12" rx="2" fill="#8A5A34"/>
        <g id="aboard"></g>
        <path d="M76 78H284C282 100 266 116 244 116H116C94 116 78 100 76 78Z" fill="#A9743F"/>
        <path d="M76 78H284" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/>
        <path d="M84 92H276M96 104H264" stroke="#8A5A34" stroke-width="2" opacity=".5"/>
      </g></g>
      <path class="wave1" d="M-40 112q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V140H-40z" fill="#7CC4D8"/>
    </svg>
    <p class="cap" id="cap">${L.words?'Match each picture with its word':'Find two of each'}</p>
    <div class="grid" id="grid" style="--cols:${cols};--gw:${cols===3?380:460}px;--fs:${fs}px"></div>
  </div>`;
  const grid=$('#grid'),cap=$('#cap'),aboard=$('#aboard');
  const meta=()=>setMeta(`${matched} / ${pairs}`);meta();
  const pic=a=>a.e?a.e:`<svg viewBox="0 0 40 40">${a.s}</svg>`;
  const face=d=>d.w?`<span class="word"><b class="ar">${d.a.ar}</b><small>${d.a.en}</small></span>`:pic(d.a);
  function armHint(){
    clearTimeout(hintT);$$('.mcard.hint',grid).forEach(c=>c.classList.remove('hint'));
    if(lv>=5)return; // the hardest levels have no hints
    hintT=later(()=>{
      if(open.length!==1)return;
      const m=$$('.mcard',grid).find(c=>c!==open[0]&&c.dataset.k===open[0].dataset.k);
      if(m)m.classList.add('hint');
    },15000);
  }
  function board(a){
    const i=matched-1,step=Math.min(40,190/Math.max(1,pairs-1)),x=180-((pairs-1)*step)/2+i*step;
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.setAttribute('class','hop');
    g.innerHTML=a.e?`<text x="${x}" y="77" text-anchor="middle" font-size="${pairs>8?15:20}">${a.e}</text>`:`<g transform="translate(${x-9} 59) scale(.45)">${a.s}</g>`;
    aboard.appendChild(g);
  }
  deck.forEach(d=>{
    const a=d.a,c=el('button','mcard',`<span class="inner"><span class="back">${STARBACK}</span><span class="front">${face(d)}</span></span>`);
    c.dataset.k=a.k;c.setAttribute('aria-label','Card');
    c.onclick=()=>{
      if(lock||c.classList.contains('up'))return;
      c.classList.add('up');sfx.flip();open.push(c);armHint();
      if(open.length<2)return;
      const [x,y]=open;
      if(x.dataset.k===y.dataset.k){
        open=[];matched++;
        later(()=>{
          x.classList.add('ok');y.classList.add('ok');sfx.place();meta();board(a);track('pairs',1);
          cap.innerHTML=S.labels?`<span>${a.en}</span><span class="ar">${a.ar}</span>`:`<span>${a.en}</span>`;say(a.en);
          if(matched===pairs){
            clearTimeout(hintT);
            const stars=misses<=Math.ceil(pairs*.6)?3:misses<=Math.ceil(pairs*1.5)?2:1;
            later(()=>$('#sail').classList.add('go'),900);
            later(()=>finish('All aboard!',L.story,stars),2200);
          }
        },500);
      }else{
        lock=true;misses++;
        later(()=>{x.classList.remove('up');y.classList.remove('up');open=[];lock=false},1300);
      }
    };
    grid.appendChild(c);
  });
}
GAMES.ark={title:'Ark Pairs',levels:ARKLV.map(l=>l.name),
  notes:ARKLV.map(l=>l.words?`${l.p} pictures and their words`:`${l.p} pairs`),start:startArk};
