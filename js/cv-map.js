"use strict";
/* Caravan plug-in: the map you uncover (fills CVX.pick, CVX.mapSvg and CVX.onDone)
   Save: S.city.car.map = {seen:{stopName:1}, done:{routeId:fullTrips}, trips:{routeId:{main,oasis,short}}, tries:{routeId:n}}
   Fog is cleared around Makkah, towards Ta'if, around every stop reached and along roads between reached stops. */
(()=>{
const INK='#5A4630',ROAD='#B98F5E',GOLD='#E0A83A',TEAL='#2C7A74',SEA='#9CCFD9';
const MK=[195,187];
/* stylised map positions (world 360 x 300): [x, y, label side] */
const POS={
  "The mountain road":[209,184,'t'],"Mountain spring":[217,207,'b'],"Ta'if":[230,196,'r'],
  'The southern road':[224,232,'r'],'Bishah oasis':[246,206,'r'],'Najran':[262,240,'r'],"Sana'a":[282,272,'r'],
  'Madinah':[192,146,'r'],'Khaybar oasis':[176,122,'l'],'Tabuk':[140,98,'r'],'Damascus':[134,30,'r'],
  'Yanbu':[162,160,'l'],'Wadi Feiran oasis':[84,94,'b'],'Aqaba':[111,80,'t'],'Cairo':[42,76,'b'],
  "Zubaydah's road":[226,160,'r'],'Fayd oasis':[246,114,'r'],'Kufa':[268,62,'l'],'Baghdad':[286,30,'r']};
const DEST={taif:[230,196],yemen:[282,272],sham:[134,30],egypt:[42,76],iraq:[286,30]};
/* the oasis stop of each road: inserted before stop index `at` */
const OASIS={
  taif:{at:1,n:'Mountain spring',fact:"High on the road to Ta'if, cool water trickles out of the rocks. Travellers stop here to drink and rest."},
  yemen:{at:1,n:'Bishah oasis',fact:'Bishah is a green valley on the road south, full of date palms.'},
  sham:{at:1,n:'Khaybar oasis',fact:'Khaybar is an old oasis north of Madinah, with springs and many gardens of date palms.'},
  egypt:{at:2,n:'Wadi Feiran oasis',fact:'Wadi Feiran is the biggest oasis in the Sinai: a long valley of palm trees between the mountains.'},
  iraq:{at:1,n:'Fayd oasis',fact:"Fayd was a big resting place on Zubaydah's road, with wells and a large pool of water."}};
const VNAME={main:'The main road',oasis:'Past the oasis',short:'The short road'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r1=v=>Math.round(v*10)/10;
const LOCK=`<svg class="cvm-lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="${INK}" stroke-width="2" fill="none"/><rect x="3" y="7" width="10" height="8" rx="2" fill="${INK}"/></svg>`;

/* ---------- CSS (once) ---------- */
if(!document.getElementById('cvmCss')){
  const st=document.createElement('style');st.id='cvmCss';
  st.textContent=`
.cvm-map{display:block;width:100%;border-radius:20px;box-shadow:var(--shadow);background:#F4E9D2;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.cvm-map [data-cvmr]{cursor:pointer}
.cvm-t{font-weight:800;fill:${INK};paint-order:stroke;stroke:#F4E9D2;stroke-width:3px;stroke-linejoin:round}
.cvm-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.cvm-chip{min-height:44px;padding:0 16px;border-radius:22px;background:#F4E9D2;box-shadow:inset 0 0 0 2px #D9C29A;font-weight:800;color:${INK};font-size:15px;display:inline-flex;align-items:center;gap:6px}
.cvm-chip.on{background:${TEAL};color:#fff;box-shadow:none}
.cvm-chip.on .cvm-lk path{stroke:#fff}.cvm-chip.on .cvm-lk rect{fill:#fff}
.cvm-lk{width:14px;height:14px;flex:none;vertical-align:-2px}
.cvm-card{background:#FBF5E8;border-radius:20px;padding:14px 12px;box-shadow:inset 0 0 0 2px #EAD6AC;scroll-margin:12px}
.cvm-card .cvh{color:${INK}}
.cvm-stops{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:0 2px 12px;font-size:13px;font-weight:800;color:${INK}}
.cvm-stops span{padding:5px 9px;border-radius:10px;background:#EAD6AC}
.cvm-stops span.oa{background:#CFE8E3;color:#1F5F5B}
.cvm-stops i{font-style:normal;color:${ROAD}}
.cvm-vars{display:grid;gap:8px;margin:0 0 14px}
.cvm-var{display:block;width:100%;text-align:left;min-height:52px;padding:10px 14px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px #E4D9C3;font-weight:800;color:${INK};font-size:15px}
.cvm-var small{display:block;font-weight:700;font-size:12px;color:#6B7F7C;margin-top:2px}
.cvm-var.on{box-shadow:inset 0 0 0 3px ${TEAL};background:#EAF5F3}
.cvm-note{margin:0 4px 12px;font-size:13px;font-weight:700;color:#8A7354}
.cvm-sub{display:block;font-size:12px;font-weight:700;opacity:.85}
.btn.cvm-off{background:#B9C4BF;box-shadow:0 6px 0 #9AA8A4}`;
  document.head.appendChild(st);
}

/* ---------- save data ---------- */
function data(){
  const c=S.city;c.car=c.car||{next:0,done:0,cloth:0};
  const m=c.car.map=c.car.map||{};
  m.seen=m.seen||{};m.done=m.done||{};m.trips=m.trips||{};m.tries=m.tries||{};
  return m;
}
const doneOf=(m,id)=>m.done[id]|0;

/* ---------- routes and their roads ---------- */
function oasisOf(r){
  return OASIS[r.id]||{at:Math.floor(r.stops.length/2),n:'Desert oasis',fact:'An oasis is a green place in the desert, with water and palm trees.'};
}
function variants(r,m){
  const d=doneOf(m,r.id),v=['main'];
  if(d>=1)v.push('oasis');
  if(d>=2&&r.stops.length>=3)v.push('short');
  return v;
}
function copyRoute(r,v){
  const c={...r,cvmVar:v,stops:r.stops.map(s=>{const t={...s};if(s.o)t.o=s.o.slice();if(s.give)t.give={...s.give};return t})};
  if(v==='oasis'){
    const o=oasisOf(r),at=Math.max(0,Math.min(o.at,c.stops.length-1));
    c.stops.splice(at,0,{n:o.n,fact:o.fact,oasis:true,give:{w:2,f:1}});
    c.k=r.k*1.15;
  }else if(v==='short'&&c.stops.length>1){c.stops.shift();c.k=r.k*.85}
  return c;
}
/* Makkah + every stop as points on the map; unknown names are spread between known ones */
function pts(r){
  const a=[{x:MK[0],y:MK[1],n:'Makkah',side:'b',mk:1}];
  r.stops.forEach(s=>{const p=POS[s.n];a.push(p?{x:p[0],y:p[1],side:p[2],n:s.n,oa:!!s.oasis}:{x:null,y:null,side:'r',n:s.n,oa:!!s.oasis})});
  const last=a[a.length-1];
  if(last.x==null){const d=DEST[r.id]||[MK[0]+70,MK[1]-70];last.x=d[0];last.y=d[1]}
  for(let i=1;i<a.length;i++)if(a[i].x==null){
    let j=i;while(a[j].x==null)j++;
    const p=a[i-1],q=a[j],t=1/(j-i+1);a[i].x=p.x+(q.x-p.x)*t;a[i].y=p.y+(q.y-p.y)*t;
  }
  return a;
}
const XY=o=>[o.x,o.y];
function pathD(a,f=XY){
  if(!a.length)return '';
  let d='M'+f(a[0]).map(r1).join(' ');
  for(let i=1;i<a.length;i++){
    const p=f(a[i-1]),q=f(a[i]),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,b=Math.min(8,L*.12)*(i%2?1:-1);
    d+=`Q${r1((p[0]+q[0])/2-dy/L*b)} ${r1((p[1]+q[1])/2+dx/L*b)} ${r1(q[0])} ${r1(q[1])}`;
  }
  return d;
}
function label(x,y,side,txt,size,w){
  // keep labels inside the picture: flip sides near the edges
  if(side==='r'&&x>w-70)side='l';else if(side==='l'&&x<70)side='r';
  const o=side==='r'?[x+9,y+3.5,'start']:side==='l'?[x-9,y+3.5,'end']:side==='t'?[x,y-9,'middle']:[x,y+15,'middle'];
  return `<text class="cvm-t" x="${r1(o[0])}" y="${r1(o[1])}" text-anchor="${o[2]}" font-size="${size}">${esc(txt)}</text>`;
}
const palm=(x,y,sc=1)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${sc})"><path d="M0 0q1-5 0-9" stroke="#7A5A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M0-9q-5-2-8 1M0-9q5-2 8 1M0-9q-2-4-5-5M0-9q2-4 5-5" stroke="#5E8C4A" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
const kaaba=(x,y,sc=1)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${sc})"><rect x="-7" y="-8" width="14" height="14" rx="1" fill="#1C1C1C"/><rect x="-7" y="-4" width="14" height="2.5" fill="${GOLD}"/></g>`;
const camel=(x,y)=>`<g transform="translate(${r1(x)} ${r1(y)})">${S.animals?camelFig(0,0):'<rect x="-6" y="-11" width="12" height="10" rx="3" fill="#B98A52"/>'}</g>`;

/* ---------- the land and the seas (world coordinates) ---------- */
const WORLD=`<rect x="-400" y="-400" width="1300" height="1200" fill="#EAD6AC"/>
<path d="M60 160q6-5 12 0M30 210q6-5 12 0M296 150q6-5 12 0M312 166q6-5 12 0M300 205q6-5 12 0M322 232q6-5 12 0M200 95q6-5 12 0" stroke="#D9C29A" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M232 140l5-7 5 7M238 176l5-7 5 7M226 252l5-7 5 7M258 186l4-6 4 6M116 128l4-6 4 6" stroke="#C9AE80" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="${SEA}" stroke="#86BCC8" stroke-width="1.2" stroke-linejoin="round">
<path d="M-400 -400H114L110 0L109 36L98 55L60 58L20 56L-400 52Z"/>
<path d="M109 81L114 88L126 110L151 145L156 160L182 190L210 226L240 260L256 296L300 300L380 288L800 280V340L400 330L300 322L238 302L188 262L148 210L110 150L84 108L66 76L70 75L94 103L99 105L107 84Z"/>
<path d="M326 60L342 70L354 90L380 116L430 148L800 168V110L440 108L386 80L348 58Z"/></g>
<path d="M28 54Q34 62 42 76Q52 150 64 240T80 700M120 -100Q200 10 268 62Q300 70 330 62M240 -100Q268 -10 286 28Q308 52 330 62" stroke="${SEA}" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M150 180q4-3 8 0M196 236q4-3 8 0M128 136q4-3 8 0M40 30q4-3 8 0" stroke="#C6E6EC" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<g font-style="italic" font-weight="700" font-size="11" text-anchor="middle"><text transform="translate(182 224) rotate(50)" fill="#4F8E9C">Red Sea</text><text x="84" y="152" fill="#9C8256">Egypt</text><text x="304" y="190" fill="#9C8256">Arabia</text></g>`;

/* fog puffs, the same every time */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let PUFFS='';
for(let i=0;i<90;i++){const x=rnd()*390-15,y=rnd()*330-15,r=14+rnd()*20;PUFFS+=`<circle cx="${x|0}" cy="${y|0}" r="${r|0}" fill="${i%3?'#F8F0DF':'#E6D4AE'}" opacity=".65"/>`}

/* ---------- the picker map ---------- */
let sel=null;const selVar={};
function pickerSvg(routes,lvl,m){
  const seen=n=>n==='Makkah'||!!m.seen[n];
  let holes=`<circle cx="${MK[0]}" cy="${MK[1]}" r="54" fill="url(#cvmHole)"/><circle cx="214" cy="190" r="32" fill="url(#cvmHole)"/>`;
  let lines='',hits='',dots='',pins='',done={};
  routes.forEach((r,i)=>{
    const lock=r.need>lvl,vs=variants(r,m),main=pts(copyRoute(r,'main')),dest=main[main.length-1],on=sel===r.id;
    // clear the fog along every road the caravan has walked
    vs.forEach(v=>{const a=pts(copyRoute(r,v));
      for(let j=1;j<a.length;j++){const p=a[j-1],q=a[j];
        if(seen(q.n)){holes+=`<circle cx="${r1(q.x)}" cy="${r1(q.y)}" r="34" fill="url(#cvmHole)"/>`;
          if(seen(p.n)){const L=Math.hypot(q.x-p.x,q.y-p.y),k=Math.floor(L/18);
            for(let t=1;t<k;t++)holes+=`<circle cx="${r1(p.x+(q.x-p.x)*t/k)}" cy="${r1(p.y+(q.y-p.y)*t/k)}" r="26" fill="url(#cvmHole)"/>`}}}});
    if(lock){
      pins+=`<g data-cvmr="${i}"><circle cx="${dest.x}" cy="${dest.y}" r="24" fill="transparent"/><circle cx="${dest.x}" cy="${dest.y}" r="10" fill="#D9C29A" stroke="${on?TEAL:INK}" stroke-width="${on?3:1.6}"/><text x="${dest.x}" y="${dest.y+4.5}" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">?</text><g transform="translate(${dest.x+7} ${dest.y-16}) scale(.6)"><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="3" y="7" width="10" height="8" rx="2" fill="${INK}"/></g></g>`;
      return;
    }
    const cur=on?(vs.includes(selVar[r.id])?selVar[r.id]:'main'):null;
    vs.forEach(v=>{if(v!==cur)lines+=`<path d="${pathD(pts(copyRoute(r,v)))}" fill="none" stroke="${ROAD}" stroke-width="2.4" stroke-dasharray="1.5 6" stroke-linecap="round" opacity="${on?.55:.95}"/>`});
    if(cur)lines+=`<path d="${pathD(pts(copyRoute(r,cur)))}" fill="none" stroke="${TEAL}" stroke-width="3.6" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    hits+=`<path data-cvmr="${i}" d="${pathD(main)}" fill="none" stroke="transparent" stroke-width="18" stroke-linecap="round"/>`;
    vs.forEach(v=>{const a=pts(copyRoute(r,v));
      for(let j=1;j<a.length-1;j++){const p=a[j];if(done[p.n])continue;done[p.n]=1;
        if(p.oa)dots+=palm(p.x,p.y+4);
        else dots+=`<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="4" fill="${seen(p.n)?GOLD:'#F4E9D2'}" stroke="${seen(p.n)?'#B67F1D':ROAD}" stroke-width="1.5"/>`;
        if(seen(p.n))dots+=label(p.x,p.y,p.side,p.n,9,360)}});
    const got=seen(dest.n);
    pins+=`<g data-cvmr="${i}"><circle cx="${dest.x}" cy="${dest.y}" r="24" fill="transparent"/>${on?`<circle cx="${dest.x}" cy="${dest.y}" r="14" fill="none" stroke="${TEAL}" stroke-width="2.5" opacity=".8"/>`:''}<circle cx="${dest.x}" cy="${dest.y}" r="8" fill="${got?GOLD:'#fff'}" stroke="${got?'#B67F1D':INK}" stroke-width="2"/>${got?'':`<circle cx="${dest.x}" cy="${dest.y}" r="2.5" fill="${INK}"/>`}${label(dest.x,dest.y,(POS[dest.n]||[0,0,'r'])[2],r.n,11,360)}</g>`;
  });
  const mk=kaaba(MK[0],MK[1])+label(MK[0],MK[1],'b','Makkah',11,360);
  return `<svg class="cvm-map" viewBox="0 0 360 300" role="img" aria-label="Map of the caravan roads">
<defs><clipPath id="cvmPc"><rect width="360" height="300" rx="20"/></clipPath>
<radialGradient id="cvmHole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<mask id="cvmFog" maskUnits="userSpaceOnUse" x="-20" y="-20" width="400" height="340"><rect x="-20" y="-20" width="400" height="340" fill="#fff"/>${holes}</mask></defs>
<g clip-path="url(#cvmPc)">${WORLD}<g mask="url(#cvmFog)"><rect x="-20" y="-20" width="400" height="340" fill="#F4E9D2" opacity=".86"/>${PUFFS}</g>
${lines}${hits}${dots}${pins}${mk}</g>
<rect x="1" y="1" width="358" height="298" rx="19" fill="none" stroke="#D9C29A" stroke-width="2"/></svg>`;
}
function card(r,lvl,m,resting){
  if(r.need>lvl)return `<div class="cvm-card"><h3 class="cvh">${LOCK} An unknown road</h3><p class="mlead">From Kaaba level ${r.need}. Then you will learn where this road goes.</p><button class="btn cvm-off" disabled>Choose this road</button></div>`;
  const vs=variants(r,m),v=vs.includes(selVar[r.id])?selVar[r.id]:'main',c=copyRoute(r,v),d=doneOf(m,r.id);
  let coins='';try{coins=`About ${fmt(cvBase(c))} coins`}catch(e){}
  const stops=`<div class="cvm-stops"><span>Makkah</span>${c.stops.map(s=>`<i>›</i><span${s.oasis?' class="oa"':''}>${esc(s.n)}</span>`).join('')}</div>`;
  const vsHtml=vs.length>1?`<div class="cvm-vars">${vs.map(k=>{const cc=copyRoute(r,k);
      const sub=k==='main'?`${cc.stops.length} stops`:k==='oasis'?`${cc.stops.length} stops · water and food at the oasis · a little more reward`:`${cc.stops.length} stops · skips ${esc(r.stops[0].n)} · a little less reward`;
      return `<button class="cvm-var${k===v?' on':''}" data-cvmv="${k}">${VNAME[k]}<small>${sub}</small></button>`}).join('')}</div>`:'';
  const note=d<1?`<p class="cvm-note">Finish this road once, and you may hear of another way.</p>`:
    d===1&&r.stops.length>=3?`<p class="cvm-note">You heard of an oasis on this road. Finish it once more to find a shorter way.</p>`:'';
  return `<div class="cvm-card"><h3 class="cvh">${esc(r.n)}</h3><p class="mlead">${esc(r.sub||'')}</p>${stops}
<p class="mlead">${coins}${r.cloth?' · cloth for the kiswa':''}${d?`<br>You finished this road ${d} time${d>1?'s':''}.`:''}</p>${vsHtml}${note}
<button class="btn${resting?' cvm-off':''}" ${resting?'disabled':'data-cvmgo="1"'}>Choose this road${resting?'<span class="cvm-sub">The camels are resting</span>':''}</button></div>`;
}
CVX.pick=(box,info)=>{
  const routes=info.routes||ROUTES,lvl=info.level|0,m=data();
  if(!routes.some(r=>r.id===sel))sel=(routes.find(r=>r.need<=lvl&&!doneOf(m,r.id))||routes[0]||{}).id;
  const draw=scroll=>{
    const r=routes.find(x=>x.id===sel);
    box.innerHTML=pickerSvg(routes,lvl,m)+
      `<div class="cvm-chips">${routes.map((x,i)=>`<button class="cvm-chip${x.id===sel?' on':''}" data-cvmr="${i}">${x.need>lvl?LOCK+'?':esc(x.n)}</button>`).join('')}</div>`+
      (r?card(r,lvl,m,info.resting):'');
    if(scroll){const c=box.querySelector('.cvm-card');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest',behavior:'smooth'})}
  };
  box.onclick=e=>{
    const t=e.target.closest('[data-cvmr],[data-cvmv],[data-cvmgo]');if(!t||!box.contains(t))return;
    const d=t.dataset;
    if(d.cvmr!=null){const r=routes[+d.cvmr];if(!r)return;sfx.pick();sel=r.id;draw(true)}
    else if(d.cvmv){sfx.pick();selVar[sel]=d.cvmv;draw(false)}
    else if(d.cvmgo){
      const r=routes.find(x=>x.id===sel);if(!r||r.need>lvl||info.resting)return;
      const vs=variants(r,m),v=vs.includes(selVar[r.id])?selVar[r.id]:'main';
      info.start(copyRoute(r,v));
    }
  };
  draw(false);
};

/* ---------- the small map during a journey ---------- */
CVX.mapSvg=cv=>{
  const r=cv.r,a=pts(r),n=a.length-1,W=340,H=150,pad=30;
  let x0=Math.min(...a.map(p=>p.x)),x1=Math.max(...a.map(p=>p.x)),y0=Math.min(...a.map(p=>p.y)),y1=Math.max(...a.map(p=>p.y));
  let w=Math.max(x1-x0+2*pad,150),h=y1-y0+2*pad;
  if(w/h<W/H)w=h*W/H;else h=w*H/W;
  const cx=(x0+x1)/2,cy=(y0+y1)/2;x0=cx-w/2;y0=cy-h/2;
  const s=W/w,P=o=>[(o.x-x0)*s,(o.y-y0)*s],at=Math.min(cv.i|0,n);
  let o=`<g transform="scale(${r1(s*1000)/1000}) translate(${r1(-x0)} ${r1(-y0)})">${WORLD}</g>`;
  o+=`<path d="${pathD(a,P)}" fill="none" stroke="${ROAD}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  if(at>0)o+=`<path d="${pathD(a.slice(0,at+1),P)}" fill="none" stroke="${GOLD}" stroke-width="3.6" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  a.forEach((p,i)=>{const [x,y]=P(p);
    if(!i){o+=kaaba(x,y)+label(x,y,'b','Makkah',10,W);return}
    const g=i<=at;
    o+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="7" fill="${g?GOLD:'#fff'}" stroke="${g?'#B67F1D':ROAD}" stroke-width="2"/>`;
    if(p.oa)o+=palm(x-11,y-3,.9);
    o+=label(x,y,i===n?(p.side||'r'):(i%2?'t':'b'),p.n,10,W);
  });
  let cp=P(a[at]);
  if(cv.st==='go'&&(cv.ph==='event'||cv.ph==='ride')&&at<n){const q=P(a[at+1]);cp=[cp[0]+(q[0]-cp[0])*.45,cp[1]+(q[1]-cp[1])*.45]}
  o+=camel(cp[0]+9,cp[1]+4);
  return `<svg class="cvmap cvm-j" viewBox="0 0 ${W} ${H}"><defs><clipPath id="cvmJc"><rect width="${W}" height="${H}" rx="20"/></clipPath></defs><g clip-path="url(#cvmJc)">${o}</g></svg>`;
};

/* ---------- remember where the caravan has been ---------- */
CVX.onDone=(cv,full)=>{
  const m=data(),r=cv.r,id=r.id,v=r.cvmVar||'main';
  const fresh=[];
  r.stops.slice(0,cv.i|0).forEach(s=>{if(!m.seen[s.n]){m.seen[s.n]=1;fresh.push(s.n)}});
  m.tries[id]=(m.tries[id]|0)+1;
  const before=doneOf(m,id);
  if(full){
    m.done[id]=before+1;
    const t=m.trips[id]=m.trips[id]||{main:0,oasis:0,short:0};t[v]=(t[v]|0)+1;
  }
  const base=ROUTES.find(x=>x.id===id),dest=base?base.n:r.n;
  if(fresh.length){
    fresh.forEach((n,i)=>{fresh[i]=n.replace(/^The /,'the ')});
    const names=fresh.length>1?fresh.slice(0,-1).join(', ')+' and '+fresh[fresh.length-1]:fresh[0];
    toast('🗺️','New on the map',`First time in ${names}.`);
  }
  if(full&&before===0)toast('🗺️','New on the map',`You heard of an oasis on the road to ${dest}.`);
  else if(full&&before===1&&base&&base.stops.length>=3)toast('🗺️','New on the map',`You found a shorter road to ${dest}.`);
};
})();
