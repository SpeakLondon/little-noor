"use strict";
/* Game 4: Makkah Builder (isometric city around the Kaaba, from the early days until today) */
const TW=34,TH=24,GN=13,GC=6,MAXL=8;
const HCAP=[30,60,100,160,240,340,460,600];
const HCOST=[1500,5000,15000,40000,90000,180000,350000];
const HSTONE=[5,10,20,30,45,60,80];      // stone the builders need for each new era
const HTIME=[2,8,24,48,72,120,168];      // hours the builders need for each new era
const TAPC=[1,3,10,30,100,300,1000,3000];         // coins for one tap on the Kaaba, per Kaaba level
const KPRICE=[0,800,2500,6000,15000,35000,80000,150000];
const LPRICE=[0,500,1500,4000,10000,25000,60000,120000];
const C_DAY=300000,C_MONTH=7200000,C_PRAY=12000;    // a game day is 5 minutes, a game month 2 hours
const HM=['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani",'Jumada al-Ula','Jumada al-Akhirah','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhul Qa'dah",'Dhul Hijjah'];
const SALAH=[{n:'Fajr',f:.22},{n:'Dhuhr',f:.5},{n:'Asr',f:.64},{n:'Maghrib',f:.77},{n:'Isha',f:.86}];
/* The eras are simplified for children; years are rough. */
const ERAS=[
  {n:'Early days',y:'around 630',t:'The Kaaba stands in open sand and wears striped cloth from Yemen.'},
  {n:'Time of the Caliphs',y:'around 650',t:'A low wall is built around the open space. White cloth comes from Egypt.'},
  {n:'Abbasid era',y:'around 800',t:'Covered walkways with columns are built, and the first minaret rises.'},
  {n:'Later Abbasid era',y:'around 1200',t:'More minarets rise, and the cloth of the Kaaba turns green.'},
  {n:'Mamluk era',y:'around 1400',t:'The Kaaba now wears black, as it still does today.'},
  {n:'Ottoman era',y:'around 1600',t:'The walkways get small domes, and a band of gold writing circles the Kaaba.'},
  {n:'Saudi era',y:'around 1960',t:'The mosque grows much bigger, with white marble floors and two storeys.'},
  {n:'Today',y:'our time',t:'Millions of pilgrims visit every year.'}
];
const KIS=[
  {n:'Striped Yemeni cloth',f:['#F6F1E6','#EAE2D1','#D8CEB8'],stripe:'#B5473C'},
  {n:'White Egyptian cloth',f:['#FFFFFF','#F3EEE2','#DED6C3']},
  {n:'Red silk',f:['#C2584B','#A63F34','#832D25']},
  {n:'Green silk',f:['#4C9A6A','#35804F','#25633B']},
  {n:'Plain black',f:['#2E2E2E','#1C1C1C','#0D0D0D']},
  {n:'Black with gold band',f:['#2E2E2E','#1C1C1C','#0D0D0D'],band:1},
  {n:'Gold band and door curtain',f:['#2E2E2E','#1C1C1C','#0D0D0D'],band:1,door:1},
  {n:'Kiswa of today',f:['#2E2E2E','#1C1C1C','#0D0D0D'],band:1,door:1,orn:1}
];
const LOOKS=[
  {n:'Ihram',era:1,c:'#FFFFFF'},
  {n:'Desert travellers',era:2,c:'#C9A873'},
  {n:'Blue robes',era:3,c:'#5B8DB8'},
  {n:'Children',era:4,c:'#FFFFFF',s:.68},
  {n:'Green robes',era:5,c:'#6E9B62'},
  {n:'Rose robes',era:6,c:'#C9798A'},
  {n:'Sun umbrellas',era:7,c:'#F3EEE2',um:'#5BB6D6'},
  {n:'Helpers',era:8,c:'#E0A83A'}
];
const IMAM={c:'#6B4A2E',hat:'#FFFFFF',inr:'#FFFFFF'};
const gLook=modern=>modern?{c:'#8A8F5A',hat:'#2B2B2B'}:{c:'#3E6B4F',hat:'#B5473C'};
const LAND=[{need:2,cost:3000},{need:4,cost:30000},{need:6,cost:150000}];
const B={
  road:{n:'Road',cost:15,unlock:1},
  tent:{n:'Tent camp',cost:40,unlock:1,cap:6},
  camel:{n:'Caravan station',cost:120,unlock:1,unique:true,carry:true},
  zamzam:{n:'Zamzam well',cost:90,unlock:1,bonus:.06},
  madrasa:{n:'Madrasa',cost:300,unlock:1,unique:true,txt:'A school where your scholars learn'},
  guard:{n:'Guard post',cost:400,unlock:2,hb:.05},
  food:{n:'Food kitchen',cost:250,unlock:2,bonus:.08},
  souq:{n:'Market',cost:700,unlock:3,bonus:.14},
  hotel:{n:'Guest house',cost:350,unlock:4,cap:30},
  garden:{n:'Garden',cost:600,unlock:5,bonus:.1},
  bus:{n:'Bus station',cost:2500,unlock:7,cap:60,bonus:.1},
  tower:{n:'Tower hotel',cost:6000,unlock:7,cap:160},
  clock:{n:'Clock tower',cost:40000,unlock:8,cap:300,bonus:.6,unique:true},
  rock:{n:'Rock',cost:0,unlock:99,obst:true}
};
// how many of each building the city may have, per Kaaba level (roads are free to place)
const LIM={tent:[4,6,8,10,12,14,16,18],zamzam:[1,2,2,3,3,4,4,5],guard:[0,1,2,2,3,3,4,4],food:[0,1,2,2,3,3,4,4],souq:[0,0,1,2,2,3,3,4],
  hotel:[0,0,0,2,3,4,5,6],garden:[0,0,0,0,1,2,2,3],bus:[0,0,0,0,0,0,1,2],tower:[0,0,0,0,0,0,1,2]};
const bLim=(t,L)=>t==='road'?1e9:B[t].unique?1:LIM[t]?LIM[t][Math.min(MAXL,L)-1]:1e9;
const bCount=(c,t)=>Object.values(c.g).filter(b=>b.t===t).length;
const limNext=(t,L)=>{for(let l=L+1;l<=MAXL;l++)if(bLim(t,l)>bLim(t,L))return l;return 0};
const HOTELN=['Guest house','Guest house','Inn','Inn','Hotel','Hotel','Modern hotel','Modern hotel'];
const bName=b=>b.t==='hotel'?HOTELN[b.lv-1]:B[b.t].n;
const inPlaza=(i,j)=>Math.abs(i-GC)<=1&&Math.abs(j-GC)<=1;
const ring=(i,j)=>Math.max(Math.abs(i-GC),Math.abs(j-GC));
const mult=lv=>1+.5*(lv-1);
const upCost=b=>Math.round(B[b.t].cost*Math.pow(b.lv+1,1.6));
const upStone=b=>b.t==='road'||b.lv<2?0:Math.min(40,Math.round((b.lv-1)*(1+B[b.t].cost/400)));      // the first upgrade needs no stone
const ij=k=>k.split(',').map(Number);
const nb=(i,j)=>[[i+1,j],[i-1,j],[i,j+1],[i,j-1]];
const fdur=ms=>{const sc=Math.max(0,Math.ceil(ms/1000));if(sc<60)return sc+'s';const m=Math.max(0,Math.ceil(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d}d ${h}h`:h?`${h}h ${m%60}m`:`${m}m`};
let cDirty=false;
/* seconds a first build takes; every level after that takes three times longer */
const BTIME={rock:30,madrasa:60,tent:10,camel:20,zamzam:20,guard:30,food:45,souq:60,hotel:90,garden:60,bus:300,tower:600,clock:3600};
const bTime=(t,to)=>BTIME[t]*1000*to*to;
const builders=c=>2+(c.haram>=3)+(c.haram>=5)+(c.haram>=7);
const busy=c=>Object.values(c.g).filter(b=>b.end).length;
/* shave time off everything that is being built */
function speedUp(ms){const c=S.city;for(const k in c.g)if(c.g[k].end)c.g[k].end-=ms;if(c.up)c.up.end-=ms}
/* Bring older saves up to date once. */
function cfix(){
  const c=S.city;
  if(!c.v||c.v<3){
    const old=c.v===2||Object.keys(c.g).length>0;
    if(c.v!==2){
      const g={};for(const k in c.g){const [i,j]=ij(k);g[(i+2)+','+(j+2)]=c.g[k]}
      c.g=g;c.land=Object.keys(g).length?1:0;c.looks={};c.kis=0;
    }
    const h=Math.max(1,Math.min(MAXL,c.haram||1));
    c.kown={1:1};c.lown={0:1};
    if(old){for(let i=1;i<=h;i++)c.kown[i]=1;LOOKS.forEach((l,i)=>{if(l.era<=h)c.lown[i]=1})}
    c.kis=old?(c.kis||h):1;
    c.cal={m:10,t:Date.now()};c.hajj={mina:1,muz:1,arafah:1,done:0,run:null};c.up=null;c.v=3;
  }
  if(c.v===3){                                   // batch 2: stone, supplies, orders, the guided first day
    c.stone=c.stone||0;c.res=c.res||{water:0,food:0,dates:0};c.ord=[];c.convoy=0;
    const real=Object.values(c.g).filter(b=>b.t!=='zamzam'&&b.t!=='road').length;c.tut=real?99:1;
    if(c.up)c.up.end=Math.min(c.up.end,Date.now()+HTIME[Math.max(0,Math.min(MAXL,c.haram||1)-1)]*3600000);
    c.v=4;
  }
  c.haram=Math.max(1,Math.min(MAXL,c.haram||1));
  return c;
}
/* cloth brought home by caravans makes the next kiswa cheaper */
const kPrice=i=>Math.round(KPRICE[i]*(1-.1*Math.min(5,(S.city.car&&S.city.car.cloth)||0)));
const kisOf=c=>c.kown[c.kis]?c.kis:1;
const looksOn=c=>LOOKS.filter((l,i)=>c.lown[i]&&(i===0||c.looks[i]!==false));

/* ---------- time ---------- */
function cDay(now=Date.now()){
  const f=(now%C_DAY)/C_DAY,pr=SALAH.find(p=>f>=p.f&&f<p.f+C_PRAY/C_DAY);
  const dk=f<.2?1:f<.28?1-(f-.2)/.08:f<.74?0:f<.82?(f-.74)/.08:1;
  return{f,pr,dk};
}
const hajjOpen=()=>cfix().cal.m===11;
const hajjIn=()=>{const cal=cfix().cal;return (11-cal.m)*C_MONTH-(Date.now()-cal.t)};

/* ---------- economy ---------- */
function cityConn(){
  const g=S.city.g,seen={},q=[],out={};
  const plazaAdj=(i,j)=>nb(i,j).some(([a,b])=>inPlaza(a,b));
  for(const k in g){if(g[k].t!=='road')continue;const [i,j]=ij(k);if(plazaAdj(i,j)){seen[k]=1;q.push([i,j])}}
  while(q.length){const [i,j]=q.pop();for(const [a,b] of nb(i,j)){const k=a+','+b;if(g[k]&&g[k].t==='road'&&!seen[k]){seen[k]=1;q.push([a,b])}}}
  for(const k in g){const [i,j]=ij(k);out[k]=g[k].t==='road'?!!seen[k]:plazaAdj(i,j)||nb(i,j).some(([a,b])=>seen[a+','+b])}
  return out;
}
function cityStats(){
  const c=cfix(),conn=cityConn();let cap=8,bonus=0,hb=0;
  for(const k in c.g){
    const b=c.g[k],d=B[b.t];if(b.t==='road'||b.nw)continue;
    const m=mult(b.lv)*(conn[k]?1:.5);
    if(d.cap)cap+=d.cap*m;if(d.bonus)bonus+=d.bonus*m;if(d.hb)hb+=d.hb*m;
  }
  const sc=c.sch||{};bonus+=.05*(sc.ar||0);hb+=.05*(sc.fq||0);   // what the scholars have learned
  const hc=Math.round(HCAP[c.haram-1]*(1+Math.min(1,hb))),p=Math.floor(Math.min(cap,hc));
  return{p,room:Math.floor(cap),hc,rate:p*.08*(1+bonus),bonus};
}
function cityTick(){
  const c=cfix(),now=Date.now();let dt=(now-c.last)/1000;c.last=now;
  const cal=c.cal;
  if(cal.m<11){
    const adv=Math.floor((now-cal.t)/C_MONTH);
    if(adv>0){cal.m=Math.min(11,cal.m+adv);cal.t+=adv*C_MONTH;
      if(cal.m===11){toast('🕋','Dhul Hijjah has come','It is time for Hajj');cDirty=true}}
  }
  for(const k in c.g){const b=c.g[k];if(b.end&&now>=b.end){
    if(b.t==='rock'){delete c.g[k];c.stone=(c.stone||0)+rockStone(c);cJustDone.push({k,txt:'+'+rockStone(c)+' stone'});cDirty=true;continue}
    if(b.nw)delete b.nw;else b.lv++;delete b.end;cDirty=true;cJustDone.push({k,txt:b.lv>1?'Level '+b.lv+'!':'Finished!'})}}
  if(c.up&&now>=c.up.end&&c.haram<MAXL){
    c.haram++;c.up=null;cDirty=true;const E=ERAS[c.haram-1];
    toast('🕋',E.n+', '+E.y,'The builders have finished');
  }
  if(dt<=0)return 0;dt=Math.min(dt,28800);         // at most eight hours of visits while away
  plusTick(c,now,dt);
  const e=cityStats().rate*dt;c.coins+=e;return e;
}

/* ---------- isometric drawing ---------- */
const dia=(x,y,s=1)=>`${x},${y-TH*s} ${x+TW*s},${y} ${x},${y+TH*s} ${x-TW*s},${y}`;
function box(x,y,s,h,ct,cl,cr){
  const a=TW*s,b=TH*s;
  return `<path d="M${x-a} ${y-h}L${x} ${y+b-h}V${y+b}L${x-a} ${y}Z" fill="${cl}"/><path d="M${x+a} ${y-h}L${x} ${y+b-h}V${y+b}L${x+a} ${y}Z" fill="${cr}"/><path d="M${x} ${y-b-h}L${x+a} ${y-h}L${x} ${y+b-h}L${x-a} ${y-h}Z" fill="${ct}"/>`;
}
function band(x,y,s,z,col,w=2,dash=''){
  const a=TW*s,b=TH*s;
  return `<path d="M${x-a} ${y-z}L${x} ${y+b-z}L${x+a} ${y-z}" fill="none" stroke="${col}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
}
function pyr(x,y,s,z,h,cl,cr){
  const a=TW*s,b=TH*s;
  return `<path d="M${x-a} ${y-z}L${x} ${y+b-z}L${x} ${y-z-h}Z" fill="${cl}"/><path d="M${x+a} ${y-z}L${x} ${y+b-z}L${x} ${y-z-h}Z" fill="${cr}"/>`;
}
const idome=(x,y,r,z,c)=>`<ellipse cx="${x}" cy="${y-z}" rx="${r}" ry="${r*.6}" fill="${c}"/><path d="M${x-r} ${y-z}A${r} ${r*1.05} 0 0 1 ${x+r} ${y-z}Z" fill="${c}"/><path d="M${x-r*.55} ${y-z-r*.2}A${r*.7} ${r*.8} 0 0 1 ${x-r*.1} ${y-z-r*.85}" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const shd=(x,y,s)=>`<ellipse cx="${x+3}" cy="${y+3}" rx="${TW*s*1.05}" ry="${TH*s*1.05}" fill="rgba(90,60,20,.18)"/>`;
const tree=(x,y)=>`<rect x="${x-1.5}" y="${y-10}" width="3" height="10" fill="#8A5A34"/><circle cx="${x}" cy="${y-14}" r="7.5" fill="#6E8F3E"/><circle cx="${x-2}" cy="${y-16}" r="4.5" fill="#8CAE55"/>`;
const palm=(x,y)=>`<path d="M${x} ${y}q3-9 0-18" stroke="#8A5A34" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x} ${y-18}q-8-5-13 0M${x} ${y-18}q8-5 13 0M${x} ${y-18}q-5-9-11-8M${x} ${y-18}q5-9 11-8" stroke="#6E8F3E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const rock=(x,y)=>`<path d="M${x-9} ${y+2}q2-9 8-8t9 8z" fill="#BFA77A"/><path d="M${x+2} ${y+4}q2-5 6-5t5 5z" fill="#CDB68A"/>`;
const cres=(x,y,s,c='#E0A83A')=>`<path transform="translate(${x-4*s} ${y}) scale(${s*.8})" d="M10 0A10 10 0 1 0 10 20A13 13 0 0 1 10 0Z" fill="${c}"/>`;
const camelFig=(x,y)=>`<g fill="#B98A52" stroke="#B98A52"><path d="M${x-5} ${y-5}v6M${x-2} ${y-5}v6M${x+3} ${y-5}v6M${x+6} ${y-5}v6" stroke-width="1.5" fill="none"/><ellipse cx="${x}" cy="${y-7}" rx="7.5" ry="3.6" stroke="none"/><path d="M${x-4} ${y-9}q3.5-6 7 0z" stroke="none"/><path d="M${x+6} ${y-8}q3-1 3.5-7" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="${x+10.5}" cy="${y-15}" rx="2.6" ry="1.6" stroke="none"/></g>`;
/* a tiny faceless figure; l is a look: c robe, hat, inr inner stripe, um umbrella */
const pfig=l=>`<path d="M-2.8 0Q-3.1-6.6 0-7.1Q3.1-6.6 2.8 0Z" fill="${l.c}" stroke="rgba(90,60,20,.4)" stroke-width=".5"/>`+(l.inr?`<path d="M-.8-.2V-6.6H.8V-.2Z" fill="${l.inr}"/>`:'')+`<circle cy="-8.7" r="2" fill="#D9B48F"/>`+(l.hat?`<path d="M-2.3-8.9A2.3 2.4 0 0 1 2.3-8.9Z" fill="${l.hat}"/>`:'')+(l.um?`<path d="M0-12V-5" stroke="#8A8A8A" stroke-width=".6"/><path d="M-5.2-11.6A5.2 4.4 0 0 1 5.2-11.6Z" fill="${l.um}"/>`:'');
const pickLook=(on,i)=>i%3===0?on[0]:on[(i*7+3)%on.length];
const DRAW={
  rock:(x,y)=>`<ellipse cx="${x+2}" cy="${y+4}" rx="22" ry="9" fill="rgba(35,35,58,.15)"/><path d="M${x-20} ${y+2}q-2-16 12-20q10-8 20 2q10 4 6 18z" fill="#A7A3C9" stroke="#23233A" stroke-width="2" stroke-linejoin="round"/><path d="M${x-8} ${y-12}q6-4 12 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/><path d="M${x+6} ${y+6}q-2-9 8-11q7 2 6 11z" fill="#BFBCD9" stroke="#23233A" stroke-width="2" stroke-linejoin="round"/>`,
  tent:(x,y,l)=>{const s=.4+.03*l,h=14+2.5*l;
    return shd(x,y,s)+(l>=3?pyr(x-15,y+3,.2,0,11,'#fff','#E4DCCB')+pyr(x+15,y+3,.2,0,11,'#fff','#E4DCCB'):'')+pyr(x,y,s,0,h,'#FFFFFF','#E4DCCB')+`<path d="M${x} ${y-h}v-8" stroke="#8A5A34" stroke-width="1.5"/><path d="M${x} ${y-h-8}l7 2.5-7 2.5z" fill="${l>=6?'#E0A83A':'#2C7A74'}"/>`},
  camel:(x,y,l)=>{let s=`<polygon points="${dia(x,y,.86)}" fill="#DDBF86"/><polygon points="${dia(x,y,.86)}" fill="none" stroke="#A8703F" stroke-width="1.6" stroke-dasharray="2 5"/>`+pyr(x-11,y-7,.27,0,13+l,'#C98F5B','#A8703F');
    const sp=[[8,6],[-4,12],[13,-6]],n=Math.min(3,1+(l>>1));
    for(let i=0;i<n;i++)s+=S.animals?camelFig(x+sp[i][0],y+sp[i][1]):box(x+sp[i][0],y+sp[i][1]-2,.12,6,'#C98F5B','#B98A52','#9A7040');
    return s},
  zamzam:(x,y,l)=>{const h=9+2*l;return shd(x,y,.46)+box(x,y,.42,h,'#FFFDF6','#EFE6D2','#DDD0B4')+band(x,y,.42,h*.5,'#5BB6D6',2.5)+idome(x,y,9+l*.7,h,l>=6?'#3C9CC0':'#5BB6D6')},
  guard:(x,y,l)=>{const h=11+l,m=l>=5;return shd(x-6,y-2,.32)+box(x-8,y-3,.27,h,m?'#5E6B3A':'#3E6B4F','#F1ECE0','#DDD5C2')+band(x-8,y-3,.27,h-1.5,'#E0A83A',2)+`<path d="M${x-8} ${y-3-h-TH*.27}v-9" stroke="#8A5A34" stroke-width="1.3"/><path d="M${x-8} ${y-12-h-TH*.27}l6 2-6 2z" fill="#3E6B4F"/><g transform="translate(${x+11} ${y+8}) scale(1.5)">${pfig(gLook(m))}</g>`+(l>=3?`<g transform="translate(${x+1} ${y+14}) scale(1.5)">${pfig(gLook(m))}</g>`:'')},
  madrasa:(x,y,l)=>{const h=18;return shd(x,y,.74)+box(x,y,.7,h,'#F8F1DE','#EADCB8','#D6C394')+band(x,y,.7,h-1.5,'#2C7A74',3)+band(x,y,.7,7,'#8A6A44',6,'4 6')+idome(x,y-2,11,h,'#2C7A74')+`<path d="M${x} ${y-h-14}v-7" stroke="#E0A83A" stroke-width="1.5"/><circle cx="${x}" cy="${y-h-22}" r="2" fill="#E0A83A"/>`},
  hotel:(x,y,l)=>{const h=14+8*l;let s=shd(x,y,.68);
    if(l<=2){          // mud-brick guest house
      s+=box(x,y,.62,h,'#E7C894','#CFA56C','#B58A52')+band(x,y,.62,h-1.5,'#F1DAB0',3);
      for(let z=7;z<h-4;z+=9)s+=band(x,y,.62,z,'#7A5230',3,'2 7');
      s+=`<polygon points="${dia(x,y-h,.34)}" fill="#D9B77E"/>`;
    }else if(l<=4){    // stone inn with arched windows
      s+=box(x,y,.62,h,'#F3E8CF','#DFCEA8','#C7B289')+band(x,y,.62,h-1.5,'#fff',3);
      for(let z=8;z<h-4;z+=10)s+=band(x,y,.62,z,'#8A6A44',4.5,'3 5');
      s+=idome(x,y,7,h,'#EFE2C4');
    }else if(l<=6){    // plastered hotel
      s+=box(x,y,.62,h,'#FFF4DD','#EAD5AE','#D4B885');
      for(let z=8;z<h-3;z+=9)s+=band(x,y,.62,z,'#6FAFBD',3.5,'3 3');
      s+=box(x,y-h,.3,6,'#3C8F88','#2C7A74','#1F5F5B');
    }else{             // modern glass hotel
      s+=box(x,y,.62,h,'#E3F6F8','#86C6D0','#5A9FAC');
      for(let z=7;z<h-3;z+=7)s+=band(x,y,.62,z,'#fff',1.2);
      s+=`<path d="M${x} ${y+TH*.62}v${-h}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`+band(x,y,.62,h-1.5,'#E0A83A',3)+box(x,y-h,.3,5,'#F4F4F4','#DADADA','#C4C4C4');
    }
    return s},
  food:(x,y,l)=>{const h=10+2*l;return shd(x,y,.64)+box(x,y,.6,h,'#D9644A','#F6E7CB','#E3CDA4')+band(x,y,.6,h-1.5,'#fff',3,'5 5')+band(x,y,.6,4,'#B98F5E',5,'6 8')+box(x+6,y-h-2,.12,6+l,'#EFE6D2','#DDD0B4','#C9BA98')},
  garden:(x,y,l)=>{let s=`<polygon points="${dia(x,y,.92)}" fill="#A9C273"/><polygon points="${dia(x,y,.5)}" fill="#B9D083"/>`;
    const sp=[[-14,0],[12,-3],[0,10],[-1,-11],[14,7],[-13,9]];for(let i=0;i<Math.min(6,l+1);i++)s+=tree(x+sp[i][0],y+sp[i][1]);
    if(l>=4)s+=`<ellipse cx="${x+3}" cy="${y+1}" rx="6" ry="4" fill="#7CC4D8"/>`;return s},
  souq:(x,y,l)=>{const h=9+2*l;return shd(x,y,.76)+box(x,y,.72,h,'#C9714A','#F1DFBE','#DCC49A')+band(x,y,.72,3.5,'#8A5A34',5,'5 7')+idome(x-9,y-2,6,h,'#FFF4DD')+idome(x+9,y-2,6,h,'#FFF4DD')+(l>=3?idome(x,y+6,5,h,'#FFE9B8'):'')+(l>=6?idome(x,y-9,5,h,'#FFE9B8'):'')},
  bus:(x,y,l)=>`<polygon points="${dia(x,y,.92)}" fill="#C9C2B4"/><polygon points="${dia(x,y,.92)}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4"/>`+box(x-7,y-3,.34,9+l,'#fff','#F4F4F4','#DADADA')+band(x-7,y-3,.34,6+l,'#2C7A74',3)+(l>=3?box(x+11,y+6,.26,8,'#fff','#F4F4F4','#DADADA')+band(x+11,y+6,.26,5,'#C9714A',2.5):''),
  tower:(x,y,l)=>{const h=46+10*l;let s=shd(x,y,.52)+box(x,y,.46,h,'#C6ECEF','#6FB3BC','#4A8F99');
    for(let z=8;z<h-2;z+=8)s+=band(x,y,.46,z,'#fff',1.1);
    return s+box(x,y-h,.2,7,'#F3D48A','#E0A83A','#B67F1D')+`<path d="M${x} ${y-h-7}v-9" stroke="#E0A83A" stroke-width="1.5"/>`},
  clock:(x,y,l)=>{const h=96+5*l,a=TW*.5,b=TH*.5,zc=h-15;let s=shd(x,y,.58)+box(x,y,.5,h,'#F3E3BD','#DCC59A','#C2A776');
    for(let z=9;z<h-32;z+=9)s+=band(x,y,.5,z,'#8FB8BF',3,'3 3');
    s+=band(x,y,.5,h-3,'#2C7A74',4);
    for(const sx of[-1,1]){const cx=x+sx*a/2,cy=y+b/2-zc;s+=`<circle cx="${cx}" cy="${cy}" r="6.5" fill="#fff" stroke="#2C7A74" stroke-width="1.6"/><path d="M${cx} ${cy}v-4M${cx} ${cy}l${3*sx} 1.5" stroke="#1F5F5B" stroke-width="1.3" stroke-linecap="round"/>`}
    return s+pyr(x,y,.5,h,24,'#2C7A74','#1F5F5B')+`<path d="M${x} ${y-h-24}v-8" stroke="#E0A83A" stroke-width="2"/>`+cres(x,y-h-46,1)}
};
/* Roads grow arms towards neighbouring roads and the Haram, so they join up. */
function roadArt(x,y,i,j,g,L,ok){
  const w=.27,e=.52,isR=(a,b)=>inPlaza(a,b)||(g[a+','+b]&&g[a+','+b].t==='road');
  const P=(a,b)=>`${(x+(a-b)*TW).toFixed(1)},${(y+(a+b)*TH).toFixed(1)}`;
  const col=L>=7?'#8D8F96':L>=5?'#BDB6A6':'#C7A873',line=L>=7?'#fff':L>=5?'#DAD4C6':'#DCC79B';
  const arms=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>isR(i+a,j+b)),c=arms.length?w:.36;
  let d=`<polygon points="${P(-c,-c)} ${P(c,-c)} ${P(c,c)} ${P(-c,c)}"/>`,ln='';
  for(const [a,b] of arms){
    d+=a?`<polygon points="${P(a*(w-.03),-w)} ${P(a*e,-w)} ${P(a*e,w)} ${P(a*(w-.03),w)}"/>`:`<polygon points="${P(-w,b*(w-.03))} ${P(w,b*(w-.03))} ${P(w,b*e)} ${P(-w,b*e)}"/>`;
    ln+=`M${P(0,0)}L${P(a*.5,b*.5)}`;
  }
  return `<g fill="${col}" opacity="${ok?1:.6}" pointer-events="none">${d}</g>`+(ln?`<path d="${ln}" stroke="${line}" stroke-width="1.4" stroke-dasharray="${L>=7?'4 4':'1 5'}" stroke-linecap="round" fill="none" pointer-events="none"/>`:'');
}
/* The Kaaba keeps its shape; only the cloth (kiswa) changes. kid is 1..8 */
function kaaba(x,y,kid){
  const K=KIS[kid-1],s=.78,h=30,a=TW*s,b=TH*s;
  const R=(t,z)=>`${x+a*t},${y+b*(1-t)-z}`,Lf=(t,z)=>`${x-a+a*t},${y+b*t-z}`;
  let o=shd(x,y,.86)+box(x,y,s,h,K.f[0],K.f[1],K.f[2]);
  if(K.stripe)for(const P of[Lf,R])for(let n=0;n<5;n++){const t0=n/5+.06,t1=t0+.08;o+=`<polygon points="${P(t0,0)} ${P(t1,0)} ${P(t1,h)} ${P(t0,h)}" fill="${K.stripe}" opacity="${P===R?.8:.95}"/>`}
  if(K.band)o+=band(x,y,s,h-8,'#E0A83A',3.6)+band(x,y,s,h-12.5,'#B88A2C',1);
  if(K.orn)o+=band(x,y,s,h-16,'#E0A83A',2,'3 8');
  o+=K.door?`<polygon points="${R(.52,2.5)} ${R(.74,2.5)} ${R(.74,13)} ${R(.52,13)}" fill="#E0A83A"/><polygon points="${R(.57,4.5)} ${R(.69,4.5)} ${R(.69,11)} ${R(.57,11)}" fill="none" stroke="#8A6410" stroke-width=".8"/>`
    :`<polygon points="${R(.55,3)} ${R(.71,3)} ${R(.71,13.5)} ${R(.55,13.5)}" fill="#7A5230" stroke="#5E3D21" stroke-width=".8"/>`;
  return o;
}
const minaret=(x,y,L)=>{const h=30+6*L;return box(x,y,.11,h,'#fff','#F8F3E6','#E0D6BE')+band(x,y,.15,h*.72,L>=6?'#E0A83A':'#C9B88F',3)+(L>=7?band(x,y,.15,h*.45,'#E0A83A',2.5):'')+pyr(x,y,.13,h,13,L>=5?'#2C7A74':'#B98F5E',L>=5?'#1F5F5B':'#8A6A44')+`<circle cx="${x}" cy="${y-h-14}" r="1.8" fill="#E0A83A"/>`};
function wall(x1,y1,x2,y2,L,fill){
  const h=L<3?7:L<5?15:L<7?19:L<8?27:30;
  const arch=(z,w)=>`<path d="M${x1} ${y1-z}L${x2} ${y2-z}" stroke="#BDAE8C" stroke-width="${w}" stroke-dasharray="5 4.5" stroke-dashoffset="-2"/>`;
  let s=`<polygon points="${x1},${y1} ${x2},${y2} ${x2},${y2-h} ${x1},${y1-h}" fill="${fill}"/>`;
  if(L>=7)s+=arch(5.5,8)+arch(17.5,8);else if(L>=3)s+=arch(h*.36,h*.5);
  s+=`<path d="M${x1} ${y1-h}L${x2} ${y2-h}" stroke="${L>=8?'#E0A83A':L>=6?'#2C7A74':L>=3?'#fff':'#CDB98E'}" stroke-width="3" stroke-linecap="round"/>`;
  if(L===6)s+=idome((x1+x2)/2,(y1+y2)/2,5.5,h+1,'#F8F3E6');
  return s;
}
const HPTS=`0,${-3*TH} ${3*TW},0 0,${3*TH} ${-3*TW},0`;
const MATAF=L=>L>=7?['#FBF8F0','#F2ECDF','#E5DDCB']:L>=5?['#E9E2D2','#E1D9C6','#D3CAB5']:['#F1E0B9','#ECD9AE','#E0CB9A'];

const lampAt=(x,y)=>`<circle cx="${x}" cy="${y}" r="22" fill="url(#cGlowG)"/><circle cx="${x}" cy="${y-6}" r="2.6" fill="#FFE59A" stroke="#B67F1D" stroke-width=".8"/>`;
function cityParts(lastKey){
  const c=cfix(),L=c.haram,R=3+c.land,Rv=c.land<LAND.length?R+1:R,conn=cityConn(),objs=[],mt=MATAF(L);
  let ground='',guards=0,lamps=[[0,-3*TH-6],[3*TW+4,0],[-3*TW-4,0],[0,3*TH+4]].map(([x,y])=>lampAt(x,y)).join('');
  for(let s=2*(GC-Rv);s<=2*(GC+Rv);s++)for(let i=GC-Rv;i<=GC+Rv;i++){
    const j=s-i;if(j<GC-Rv||j>GC+Rv)continue;
    const x=(i-j)*TW,y=(s-2*GC)*TH,d=s-2*GC,k=i+','+j,b=c.g[k],hsh=(i*7+j*13)%11;
    if(inPlaza(i,j)){ground+=`<polygon data-k="H" points="${dia(x,y)}" fill="${mt[s%2]}" stroke="${mt[2]}" stroke-width=".8"/>`;continue}
    if(ring(i,j)>R){
      ground+=`<polygon data-k="L" points="${dia(x,y)}" fill="${s%2?'#D9C69C':'#D3BF93'}" stroke="#C8B385" stroke-width=".8" stroke-dasharray="3 3"/>`;
      if(hsh%4===0)objs.push({d,s:`<g data-k="L">${rock(x,y)}</g>`});
      continue;
    }
    ground+=`<polygon data-k="${k}" points="${dia(x,y)}" fill="${s%2?'#EAD6AC':'#E5CFA2'}" stroke="#DCC492" stroke-width=".8"/>`;
    if(b&&b.t==='road'){ground+=roadArt(x,y,i,j,c.g,L,conn[k]);continue}
    ground+=`<path d="M${x-12+hsh} ${y-4+hsh%5}h5M${x+4-hsh%4} ${y+7-hsh%6}h4M${x-3} ${y-11+hsh%3}h3" stroke="#D6BD8A" stroke-width="1.3" stroke-linecap="round" pointer-events="none"/>`;
    if(b){if(b.t==='guard'&&!b.nw)guards++;
      const art=DRAW[b.t](x,y,b.lv);if(!b.nw)lamps+=lampAt(x+(i+j)%2*8-4,y+6);
      objs.push({d,s:`<g class="bld${k===lastKey?' new':''}" data-k="${k}">${b.end?`<g opacity="${b.nw?.45:1}">${art}</g>${b.t==='rock'?'':`<path d="M${x-15} ${y+6}v-24M${x+15} ${y+6}v-24M${x-15} ${y-6}h30M${x-15} ${y-16}h30" stroke="#A8703F" stroke-width="1.6" fill="none"/>`}<g class="bob2"><g transform="translate(${x+(b.t==='rock'?-14:13)} ${y+2}) scale(1.35)">${pfig({c:'#F4937C',hat:'#F5C24C'})}<path d="M2.4-5l4-3" stroke="#7A4A2A" stroke-width="1.1" stroke-linecap="round"/></g></g><rect x="${x-20}" y="${y+7}" width="40" height="13" rx="6.5" fill="#23403D"/><text class="ctime" data-e="${b.end}" x="${x}" y="${y+16.6}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">${fdur(b.end-Date.now())}</text>`:art}${conn[k]||b.t==='rock'?'':`<circle cx="${x+18}" cy="${y+6}" r="6" fill="#C9714A"/><path d="M${x+18} ${y+2.5}v4M${x+18} ${y+9}v.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`}</g>`})}
    else if(hsh===0)objs.push({d,s:`<g data-k="${k}">${palm(x,y)}</g>`});
  }
  if(L>=8)ground+=`<polygon points="${HPTS}" fill="#F6D77A" opacity=".22" pointer-events="none"/>`;
  const H=s=>`<g data-k="H">${s}</g>`;
  if(L>=2){
    const fl=L<3?'#E6D3A8':L<5?'#EFE2C4':'#F8F3E6',fr=L<3?'#D9C492':L<5?'#E2D2AE':'#E9DFC8';
    for(let n=0;n<3;n++){
      objs.push({d:-3+n-.4,s:H(wall(-n*TW,(n-3)*TH,-(n+1)*TW,(n-2)*TH,L,fl))});
      objs.push({d:-3+n-.39,s:H(wall(n*TW,(n-3)*TH,(n+1)*TW,(n-2)*TH,L,fr))});
    }
  }
  if(L>=3)objs.push({d:-2.5,s:H(minaret(0,-3*TH,L))});
  if(L>=4)objs.push({d:-.1,s:H(minaret(-3*TW,0,L))},{d:-.09,s:H(minaret(3*TW,0,L))});
  // guards from the guard posts stand watch at the corners of the mataf
  [[-1.32,1.32],[1.32,-1.32],[1.36,1.36],[-1.3,-1.3]].slice(0,Math.min(4,guards)).forEach(([a,b])=>
    objs.push({d:a+b>0?.5:-.5,s:H(`<g transform="translate(${(a-b)*TW} ${(a+b)*TH}) scale(1.35)">${pfig(gLook(L>=7))}</g>`)}));
  objs.sort((a,b)=>a.d-b.d);
  return{ground,lamps,before:objs.filter(o=>o.d<=0).map(o=>o.s).join(''),kaaba:`<g data-k="T" id="cTap">${kaaba(0,0,kisOf(c))}</g>`,after:objs.filter(o=>o.d>0).map(o=>o.s).join(''),Rv};
}
function cityArt(){
  const p=cityParts(),on=looksOn(S.city);let dots='';
  for(let i=0;i<16;i++){const a=i*.393,r=.85+(i%3)*.2,dx=r*Math.cos(a),dy=r*Math.sin(a),l=pickLook(on,i);dots+=`<g transform="translate(${(dx-dy)*TW} ${(dx+dy)*TH}) scale(${l.s||1})">${pfig(l)}</g>`}
  return `<svg viewBox="-190 -150 380 290" preserveAspectRatio="xMidYMid slice">${p.ground}${p.before}${dots}${p.kaaba}${p.after}</svg>`;
}
/* Routes from every place pilgrims stay to the mataf: along roads when there are any. */
function cityPaths(only){
  const g=S.city.g,dist={},par={},q=[],out=[];
  for(const k in g){if(g[k].t!=='road')continue;const [i,j]=ij(k),pz=nb(i,j).find(([a,b])=>inPlaza(a,b));if(pz){dist[k]=0;par[k]=pz;q.push([i,j])}}
  for(let h=0;h<q.length;h++){const [i,j]=q[h];for(const [a,b] of nb(i,j)){const k=a+','+b;if(g[k]&&g[k].t==='road'&&!(k in dist)){dist[k]=dist[i+','+j]+1;par[k]=[i,j];q.push([a,b])}}}
  for(const k in g){
    if(only?k!==only:!B[g[k].t].cap)continue;
    const [i,j]=ij(k),pts=[[i,j]],pz=nb(i,j).find(([a,b])=>inPlaza(a,b));
    if(pz)pts.push(pz);
    else{
      const rs=nb(i,j).filter(([a,b])=>(a+','+b) in dist).sort((p,q)=>dist[p[0]+','+p[1]]-dist[q[0]+','+q[1]]);
      if(rs.length){let cur=rs[0];while(!inPlaza(cur[0],cur[1])){pts.push(cur);cur=par[cur[0]+','+cur[1]]}pts.push(cur)}
      else pts.push([GC+Math.max(-1,Math.min(1,i-GC)),GC+Math.max(-1,Math.min(1,j-GC))]);
    }
    const l=pts[pts.length-1];pts.push([GC+(l[0]-GC)*.72,GC+(l[1]-GC)*.72]);
    out.push(pts.map(([a,b])=>[a-GC,b-GC]));
  }
  return out;
}

/* ---------- things to tap: coins, pilgrims who need help, arrivals, carpets before prayer, surprise events ---------- */
let cBubs=[],cBubId=0,cGrp={},cRushKey='',cNextEvt=0,cArr=0;
const HELPS=[
  `<path d="M0-6.5C-3-2.5-4.5 0-4.5 2a4.5 4.5 0 0 0 9 0C4.5 0 3-2.5 0-6.5z" fill="#3C9CC0"/>`,
  `<text y="4.5" text-anchor="middle" font-size="13" font-weight="900" fill="#C9714A">?</text>`,
  `<path d="M-6 5L0-5.5 6 5z" fill="#fff" stroke="#2C7A74" stroke-width="1.6" stroke-linejoin="round"/>`
];
const speech=i=>`<g transform="translate(0 -32)" class="bob2"><path d="M-11-11h22v19h-7l-4 5-4-5h-7z" fill="#fff" stroke="#E0A83A" stroke-width="1.6" stroke-linejoin="round"/>${i}</g>`;
function bubRender(){
  const L=S.city.haram;
  $('#cBub').innerHTML=cBubs.map(b=>{
    let h;
    if(b.type==='help')h=`<circle r="26" cy="-14" fill="transparent"/><g transform="scale(1.7)">${pfig(LOOKS[0])}</g>${speech(HELPS[b.help])}`;
    else if(b.type==='arr')h=`<circle r="28" cy="-8" fill="${cArr===b.id?'rgba(224,168,58,.35)':'transparent'}" stroke="${cArr===b.id?'#E0A83A':'none'}" stroke-width="2"/>${L>=7?box(-6,-2,.42,12,'#fff','#F4F4F4','#DADADA')+band(-6,-2,.42,7,'#2C7A74',3):S.animals?`<g transform="scale(1.5)">${camelFig(-6,2)}</g>`:box(-8,0,.2,8,'#C98F5B','#B98A52','#9A7040')}<g transform="translate(12 6) scale(1.5)">${pfig(LOOKS[1])}</g><g transform="translate(20 0) scale(1.5)">${pfig(LOOKS[0])}</g>${speech(HELPS[2])}`;
    else if(b.type==='rug')h=`<circle r="24" fill="transparent"/><polygon points="${dia(0,0,.3)}" fill="#B5473C" stroke="#E0A83A" stroke-width="1.6"/><polygon points="${dia(0,0,.14)}" fill="#E0A83A"/>${b.done?'':`<circle r="14" fill="none" stroke="#E0A83A" stroke-width="2" stroke-dasharray="4 4" class="bob2"/>`}`;
    else if(b.type==='pile')h=`<circle r="24" fill="transparent"/>`+(b.wet?`<ellipse rx="12" ry="6" fill="#5BB6D6" stroke="#fff" stroke-width="1.5"/><ellipse cx="-3" cy="-1" rx="4" ry="1.6" fill="#fff" opacity=".6"/>`:`<path d="M-13 4q5-14 13-12t13 12z" fill="#C9A873" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`);
    else h=`<circle r="26" fill="transparent"/><g class="bob2"><circle r="9" fill="#E0A83A" stroke="#fff" stroke-width="2"/><circle r="5.5" fill="none" stroke="#FFE9A8" stroke-width="1.4"/></g>`;
    return `<g data-b="${b.id}" class="cbub" transform="translate(${b.x} ${b.y})">${h}</g>`}).join('');
}
function grpNew(title,icon,n,bonus,quiet){const id=++cBubId;cGrp[id]={title,icon,left:n,bonus,quiet};return id}
function grpHit(b){
  const g=cGrp[b.grp];if(!g||--g.left>0)return;
  S.city.coins+=g.bonus;addXP(5);delete cGrp[b.grp];
  if(g.quiet){cFloat(0,-62,g.title+' +'+fmt(g.bonus));sfx.win()}else toast(g.icon,g.title,'+'+fmt(g.bonus)+' coins');
}
function bubTick(rate){
  const c=S.city,now=Date.now(),n0=cBubs.length,R=3+c.land;
  cBubs=cBubs.filter(b=>b.exp>now&&!(b.type==='rug'&&!b.done&&now>b.dead));let ch=cBubs.length!==n0;
  if(cArr&&!cBubs.some(b=>b.id===cArr)){cArr=0;if(cSelK==='A'){cSelK=null;citySheet()}}
  const tile=()=>{const i=GC-R+Math.floor(Math.random()*(2*R+1)),j=GC-R+Math.floor(Math.random()*(2*R+1));return inPlaza(i,j)?null:{i,j,k:i+','+j,x:(i-j)*TW,y:(i+j-2*GC)*TH}};
  const free=t=>t&&(!c.g[t.k]||c.g[t.k].t==='road')&&!cBubs.some(b=>b.k===t.k);
  const count=ty=>cBubs.filter(b=>b.type===ty).length;
  // coins waiting at a building
  if(Math.random()<.04&&count('coin')<3){
    const ks=Object.keys(c.g).filter(k=>c.g[k].t!=='road'&&c.g[k].t!=='rock'&&!c.g[k].end&&!cBubs.some(b=>b.k===k));
    if(ks.length){const k=ks[Math.floor(Math.random()*ks.length)],[i,j]=ij(k),b=c.g[k];
      cBubs.push({id:++cBubId,type:'coin',k,x:(i-j)*TW,y:(i+j-2*GC)*TH-hOf(b.t,b.lv)-4,val:Math.max(5,rate*40),exp:now+864e5});ch=true}
  }
  // a pilgrim who needs help
  if(false&&Math.random()<.022&&count('help')<2){const t=tile();
    if(free(t)){cBubs.push({id:++cBubId,type:'help',k:t.k,x:t.x,y:t.y+4,help:Math.floor(Math.random()*3),val:Math.max(10,rate*60),exp:now+864e5});ch=true}}
  // a caravan or bus arriving at the edge of the city
  if(Math.random()<.007&&!count('arr')&&Object.values(c.g).some(b=>B[b.t].cap&&!b.nw)){const t=tile();
    if(free(t)&&ring(t.i,t.j)===R){cBubs.push({id:++cBubId,type:'arr',k:t.k,x:t.x,y:t.y+4,val:Math.max(20,rate*150),exp:now+864e5});ch=true}}
  // carpets to roll out just before each prayer
  const d=cDay(now),pre=18000/C_DAY,np=SALAH.find(p=>(p.n==='Dhuhr'||p.n==='Maghrib')&&d.f>=p.f-pre&&d.f<p.f),key=np?Math.floor(now/C_DAY)+np.n:'';
  if(np&&key!==cRushKey){
    cRushKey=key;const g=grpNew('Ready for '+np.n,'',4,Math.max(30,rate*90),true),end=now+(np.f-d.f)*C_DAY;
    [[1.25,.1],[.1,1.25],[-1.25,-.1],[-.1,-1.25]].forEach(([a,b])=>cBubs.push({id:++cBubId,type:'rug',x:(a-b)*TW,y:(a+b)*TH,val:Math.max(2,rate*3),exp:end+C_PRAY,dead:end,grp:g}));ch=true;
  }
  // now and then something unexpected
  if(!cNextEvt)cNextEvt=now+300000;
  if(now>cNextEvt){
    cNextEvt=now+480000+Math.random()*360000;const kind=Math.floor(Math.random()*2),bonus=Math.max(50,rate*120);
    if(kind<2){
      const g=grpNew(kind?'The rain is mopped up':'The sand is swept away',kind?'🌧️':'🌬️',6,bonus);let n=0;
      for(let q=0;q<40&&n<6;q++){const t=tile();if(t&&!cBubs.some(b=>b.k===t.k)&&(!c.g[t.k]||c.g[t.k].t==='road')){cBubs.push({id:++cBubId,type:'pile',wet:kind,k:t.k,x:t.x,y:t.y,val:Math.max(2,rate*3),exp:now+60000,grp:g});n++}}
      cGrp[g].left=n;toast(kind?'🌧️':'🌬️',kind?'Rain!':'A sandstorm!',kind?'Tap the puddles to mop them up':'Tap the sand piles to sweep them away');
    }else{
      const g=grpNew('Everyone is looked after','🤲',5,bonus);let n=0;
      for(let q=0;q<40&&n<5;q++){const t=tile();if(free(t)){cBubs.push({id:++cBubId,type:'help',k:t.k,x:t.x,y:t.y+4,help:Math.floor(Math.random()*3),val:Math.max(10,rate*30),exp:now+60000,grp:g});n++}}
      cGrp[g].left=n;toast('👥','A crowded day','Many pilgrims need your help');
    }
    ch=true;
  }
  if(ch)bubRender();
}
function cFloat(x,y,txt){
  const tx=document.createElementNS('http://www.w3.org/2000/svg','text');
  tx.setAttribute('class','cplus');tx.setAttribute('x',x);tx.setAttribute('y',y);tx.setAttribute('text-anchor','middle');tx.textContent=txt;
  $('#cSvg').appendChild(tx);setTimeout(()=>tx.remove(),800);
}
/* a coin flies from where it was tapped to the coin counter */
function cFly(r){
  const to=$('#cCoins').getBoundingClientRect(),app=$('#app').getBoundingClientRect();
  for(let n=0;n<3;n++){
    const d=document.createElement('i');d.className='cfly';d.style.left=(r.left+r.width/2-app.left-11)+'px';d.style.top=(r.top+r.height/2-app.top-11)+'px';$('#app').appendChild(d);
    const dx=to.left-r.left-r.width/2+4,dy=to.top-r.top-r.height/2+2;
    d.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.45+(n-1)*18}px,${dy*.45-30}px) scale(1.15)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:.9}],{duration:650+n*90,easing:'cubic-bezier(.5,0,.5,1)'}).onfinish=()=>{d.remove();if(n===2){const p=$('#cCoins').parentNode;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}};
  }
}
function bubTap(id){
  const c=S.city,b=cBubs.find(x=>x.id===id);if(!b||b.done)return;
  if(b.type==='arr'){cArr=cArr===id?0:id;cSelK=cArr?'A':null;sfx.pick();bubRender();citySheet();return}
  if(b.type==='rug')b.done=true;else cBubs=cBubs.filter(x=>x!==b);
  c.coins+=b.val;sfx.coin();cFloat(b.x,b.y-20,'+'+fmt(b.val));
  if(b.type!=='rug'&&b.type!=='pile'){const el=$(`#cBub [data-b="${id}"]`);if(el)cFly(el.getBoundingClientRect())}
  if(b.type==='coin'){track('collect',1);c.tutCoin=1}
  if(b.type==='help'){c.helped=(c.helped||0)+1;speedUp(60000);addXP(2);track('help',1);cityTick()}
  if(b.grp)grpHit(b);
  bubRender();cityHud();
}
/* the waiting caravan or bus is sent to the lodging that was tapped */
function arrDeliver(k){
  const c=S.city,b=cBubs.find(x=>x.id===cArr);cArr=0;cSelK=null;if(!b)return;
  cBubs=cBubs.filter(x=>x!==b);c.coins+=b.val;c.helped=(c.helped||0)+1;speedUp(120000);addXP(3);track('help',1);sfx.win();
  const [i,j]=ij(k);cFloat((i-j)*TW,(i+j-2*GC)*TH-30,'+'+fmt(b.val));
  cityTick();bubRender();citySheet();
}
/* missions for the era you are in */
function cityMissions(){
  const c=cfix(),L=c.haram,s=cityStats(),conn=cityConn(),bs=Object.values(c.g).filter(b=>b.t!=='road'&&!b.nw);
  const want=Math.round(HCAP[L-1]*.6),rw=Math.round((L<MAXL?HCOST[L-1]:HCOST[MAXL-2])*.05);
  return [
    {t:`Welcome ${fmt(want)} pilgrims`,p:s.p,n:want},
    {t:L===1?'Have 5 buildings':`Have 3 buildings at level ${L}`,p:L===1?bs.length:bs.filter(b=>b.lv>=L).length,n:L===1?5:3},
    {t:'Link every building to the Haram by road',p:bs.length>=3&&Object.keys(c.g).every(k=>conn[k])?1:0,n:1},
    {t:`Help ${10*L*L} pilgrims in total`,p:c.helped||0,n:10*L*L}
  ].map((m,i)=>Object.assign(m,{id:L+'-'+i,rw,got:!!(c.ms&&c.ms[L+'-'+i]),p:Math.min(m.p,m.n)}));
}
function claimMission(id){
  const c=S.city,m=cityMissions().find(x=>x.id===id);if(!m||m.got||m.p<m.n)return;
  c.ms=c.ms||{};c.ms[id]=1;c.coins+=m.rw;speedUp(1800000*c.haram);addXP(15);sfx.win();
  toast('🎯','Mission complete','+'+fmt(m.rw)+' coins, and the builders work faster');save();
}

/* ---------- screen ---------- */
let cMoveK=null,cRmArm=null,cZoom=1,cBaseW=680,cNoClick=0,cSch=[],cSelK=null,cLast=null,cPil=[],cSig='',cRaf=0,cT=0,cWalk=[],cPaths=[];
const hOf=(t,l)=>({rock:30,road:22,tent:36+3*l,camel:34,zamzam:34+3*l,guard:44,madrasa:52,hotel:30+8*l,food:28+3*l,garden:36,souq:30+2*l,bus:28,tower:68+10*l,clock:150+5*l})[t];
const bArt=(t,l)=>`<svg viewBox="-42 ${-hOf(t,l)} 84 ${hOf(t,l)+28}">${t==='road'?`<polygon points="${dia(0,0)}" fill="#E5CFA2"/>`+roadArt(0,0,-99,-99,{'-98,-99':{t:'road'},'-100,-99':{t:'road'}},S.city.haram,true):DRAW[t](0,0,l)}</svg>`;
const kArt=id=>`<svg viewBox="-42 -64 84 92">${kaaba(0,0,id)}</svg>`;
const effTxt=(t,l)=>{const d=B[t],m=mult(l),a=[];if(d.cap)a.push(`Room for ${Math.round(d.cap*m)} pilgrims`);if(d.bonus)a.push(`+${Math.round(d.bonus*m*100)}% coins`);if(d.hb)a.push(`The Haram holds ${Math.round(d.hb*m*100)}% more pilgrims`);if(d.txt)a.push(d.txt);if(d.carry)a.push(`Send caravans along the old roads. They can carry ${10+2*l}`);return a.join(' · ')};

function cityRender(){
  const p=cityParts(cLast),c=S.city,sv=$('#cSvg');cLast=null;
  const W=(2*p.Rv+1)*TW+8,Hh=(2*p.Rv+1)*TH,TOP=150;
  sv.setAttribute('viewBox',`${-W} ${-Hh-TOP} ${2*W} ${2*Hh+TOP+12}`);
  cBaseW=2*W;sv.style.width=sv.style.minWidth=Math.round(cBaseW*cZoom)+'px';
  if(typeof decoRender==='function')decoRender();
  $('#cGround').innerHTML=p.ground;$('#cLamps').innerHTML=p.lamps;$('#cBefore').innerHTML=p.before;$('#cKaaba').innerHTML=p.kaaba;$('#cAfter').innerHTML=p.after;
  $('#cImam').innerHTML=`<g transform="translate(${.86*TW} ${.86*TH}) scale(1.5)">${pfig(IMAM)}</g>`;
  const n=Math.max(8,Math.min(60,Math.round(8+cityStats().p/10))),on=looksOn(c),sig=n+'|'+on.map(l=>l.n).join();
  if(sig!==cSig||!cPil.length){
    cSig=sig;let h='';
    for(let i=0;i<n;i++)h+=`<g style="display:none">${pfig(pickLook(on,i))}</g>`;
    $('#cPB').innerHTML=h;$('#cPF').innerHTML=h;
    const bk=$('#cPB').children,fr=$('#cPF').children;
    cPil=Array.from({length:n},(_,i)=>{const r=.8+(i%5)*.135+Math.random()*.04;return{r,rc:r,pr:[.86,1.1,1.34][i%3],a:Math.random()*6.283,sp:.009+Math.random()*.006,sc:pickLook(on,i).s||1,b:bk[i],f:fr[i]}});
  }
  // people walking between their lodging and the Kaaba
  const mk=Object.keys(c.g).find(k=>c.g[k].t==='madrasa'&&!c.g[k].nw);cSch=[];
  if(mk&&typeof COURSES!=='undefined'){
    const pth=cityPaths(mk)[0];
    $('#cSch').innerHTML=Object.keys(COURSES).map(k=>`<g data-k="${mk}" style="cursor:pointer"><circle r="9" cy="-7" fill="transparent"/><g transform="scale(1.45)">${pfig(COURSES[k].look)}<rect x="1.6" y="-5.4" width="3" height="2.4" rx=".4" fill="#C9714A" stroke="#7A4A2A" stroke-width=".4"/></g></g>`).join('');
    cSch=Array.from($('#cSch').children,(el,i)=>({el,path:pth,seg:0,t:i*.5,dir:1,wait:i*50,o:i?.12:-.12}));
  }else $('#cSch').innerHTML='';
  cPaths=cityPaths();
  const nw=cPaths.length?Math.min(18,3+cPaths.length*2):0;let h='';
  for(let i=0;i<nw;i++){const l=pickLook(on,i+5);h+=`<g style="display:none"><g transform="scale(${l.s||1})">${pfig(l)}</g></g>`}
  $('#cWalk').innerHTML=h;
  cWalk=Array.from($('#cWalk').children,(el,i)=>({el,wait:i*14,path:null,seg:0,t:0,o:(Math.random()-.5)*.16}));
}
function cityMoveTo(k){
  const c=S.city,from=cMoveK,R=3+c.land;
  if(k===from){cMoveK=null;citySheet();return}
  if(!/^\d+,\d+$/.test(k)){sfx.nope();return}
  const [i,j]=ij(k);
  if(inPlaza(i,j)||ring(i,j)>R||c.g[k]){sfx.nope();return}
  c.g[k]=c.g[from];delete c.g[from];cMoveK=null;cSelK=k;cLast=k;sfx.place();save();cityRender();citySheet();
}
/* camera: zoom keeps the point under the fingers still; tapping something brings it into view */
function cityZoomTo(z,cx,cy){
  const m=$('#cMap'),sv=$('#cSvg');z=Math.max(.55,Math.min(2.2,z));if(Math.abs(z-cZoom)<.002)return;
  const a=sv.getBoundingClientRect(),fx=(cx-a.left)/a.width,fy=(cy-a.top)/a.height;
  cZoom=z;sv.style.width=sv.style.minWidth=Math.round(cBaseW*z)+'px';
  const b=sv.getBoundingClientRect();m.scrollLeft+=b.left+fx*b.width-cx;m.scrollTop+=b.top+fy*b.height-cy;
}
function cityFocus(k){
  const m=$('#cMap'),sv=$('#cSvg');let x=0,y=0;
  if(/^\d+,\d+$/.test(k)){const [i,j]=ij(k);x=(i-j)*TW;y=(i+j-2*GC)*TH}else if(k!=='H')return;
  const ctm=sv.getScreenCTM();if(!ctm)return;
  const px=ctm.a*x+ctm.e,py=ctm.d*y+ctm.f,r=m.getBoundingClientRect(),dx=px-(r.left+r.width/2),dy=py-(r.top+r.height*.45);
  if(Math.abs(dx)>r.width*.22||Math.abs(dy)>r.height*.22)m.scrollBy({left:dx,top:dy,behavior:'smooth'});
}
(function(){
  const m=$('#cMap');let pinch=null,drag=null,hold=null;
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  m.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch={d:dist(e.touches),z:cZoom};clearTimeout(hold)}},{passive:true});
  m.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();const t=e.touches;
    cityZoomTo(pinch.z*dist(t)/pinch.d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2);cNoClick=Date.now()+350}},{passive:false});
  m.addEventListener('touchend',e=>{if(e.touches.length<2)pinch=null});
  m.addEventListener('wheel',e=>{e.preventDefault();cityZoomTo(cZoom*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
  // with a mouse, drag to pan (fingers already scroll natively)
  m.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse')drag={x:e.clientX,y:e.clientY,l:m.scrollLeft,t:m.scrollTop,moved:false};
    // press and hold a building to move it, like Clash of Clans
    const t=e.target.closest&&e.target.closest('.bld');clearTimeout(hold);
    if(t&&!cMoveK&&S.city.g[t.dataset.k]&&S.city.g[t.dataset.k].t!=='rock'){const k=t.dataset.k,x0=e.clientX,y0=e.clientY;hold=setTimeout(()=>{if(!S.city.g[k])return;cSelK=k;cMoveK=k;cNoClick=Date.now()+400;try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}sfx.pick();citySheet()},550);
      const cancel=ev=>{if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>10)clearTimeout(hold)};m.addEventListener('pointermove',cancel,{once:false});setTimeout(()=>m.removeEventListener('pointermove',cancel),600)}
  });
  m.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;if(drag.moved){m.scrollLeft=drag.l-dx;m.scrollTop=drag.t-dy}});
  const end=()=>{clearTimeout(hold);if(drag&&drag.moved)cNoClick=Date.now()+200;drag=null};
  m.addEventListener('pointerup',end);m.addEventListener('pointercancel',end);m.addEventListener('pointerleave',()=>{drag=null});
  m.addEventListener('click',e=>{if(Date.now()<cNoClick){e.stopPropagation();e.preventDefault()}},true);
})();
function cityCenter(){
  const m=$('#cMap'),sv=$('#cSvg'),vb=sv.viewBox.baseVal,r=sv.getBoundingClientRect();
  m.scrollLeft=(m.scrollWidth-m.clientWidth)/2;
  m.scrollTop=Math.max(0,(-vb.y/vb.height)*r.height-m.clientHeight/2);
}
function cityLoop(ts){
  cRaf=requestAnimationFrame(cityLoop);
  if(ts-cT<33)return;cT=ts;
  const praying=!!cDay().pr;
  $('#cImam').style.display=praying?'':'none';
  for(const p of cPil){
    if(!praying)p.a-=p.sp;                       // walking round the Kaaba, anticlockwise; standing in rings at prayer time
    p.rc+=((praying?p.pr:p.r)-p.rc)*.08;
    const dx=p.rc*Math.cos(p.a),dy=p.rc*Math.sin(p.a),behind=dx+dy<0,e=behind?p.b:p.f,o=behind?p.f:p.b;
    e.setAttribute('transform',`translate(${((dx-dy)*TW).toFixed(1)} ${((dx+dy)*TH).toFixed(1)}) scale(${p.sc})`);e.style.display='';o.style.display='none';
  }
  for(const w of cSch){
    if(w.wait>0){w.wait--}
    else{w.t+=.012;if(w.t>=1){w.t=0;w.seg++;if(w.seg>=w.path.length-1){w.seg=0;w.path=w.path.slice().reverse();w.wait=90+Math.floor(Math.random()*90)}}}
    const a=w.path[w.seg],b=w.path[w.seg+1]||a,di=a[0]+(b[0]-a[0])*w.t+w.o,dj=a[1]+(b[1]-a[1])*w.t-w.o;
    w.el.setAttribute('transform',`translate(${((di-dj)*TW).toFixed(1)} ${((di+dj)*TH).toFixed(1)})`);
  }
  for(const w of cWalk){
    if(w.wait>0){if(--w.wait===0&&cPaths.length){const pth=cPaths[Math.floor(Math.random()*cPaths.length)];w.path=Math.random()<.5?pth:pth.slice().reverse();w.seg=0;w.t=0}continue}
    if(!w.path){w.wait=30;continue}
    w.t+=.022;
    if(w.t>=1){w.t=0;w.seg++;if(w.seg>=w.path.length-1){w.path=null;w.el.style.display='none';w.wait=20+Math.floor(Math.random()*120);continue}}
    const a=w.path[w.seg],b=w.path[w.seg+1],di=a[0]+(b[0]-a[0])*w.t+w.o,dj=a[1]+(b[1]-a[1])*w.t-w.o;
    w.el.setAttribute('transform',`translate(${((di-dj)*TW).toFixed(1)} ${((di+dj)*TH).toFixed(1)})`);w.el.style.display='';
  }
}
function cityHud(){
  const c=cfix();
  if(cDirty){cDirty=false;cityRender();citySheet();celebrate();return}
  const s=cityStats(),d=cDay();
  const sb=$('#cServe');if(sb){const r=svReady();sb.classList.toggle('ready',r);sb.querySelector('small').innerHTML=r?'Pilgrims are coming':'Helpers rest · '+fdur(svS().rest-Date.now())}
  $('#cCoins').textContent=fmt(c.coins);$('#cStone').textContent=Math.floor(c.stone||0);tutTick(c);goalTick(c);$('#cRate').textContent='+'+(s.rate<10?s.rate.toFixed(1):fmt(s.rate))+'/s';
  $('#cPil').textContent=fmt(s.p);$('#cCap').textContent='of '+fmt(s.hc);
  const freeB=busy(c)<builders(c);
  $$('[data-cost],[data-stone],[data-builder]',$('#cSheet')).forEach(e=>e.classList.toggle('poor',c.coins<+(e.dataset.cost||0)||(c.stone||0)<+(e.dataset.stone||0)||(e.dataset.builder&&!freeB)));
  const has=t=>Object.values(c.g).some(b=>b.t===t&&!b.nw);
  $$('#cMenu [data-m]').forEach(b=>b.classList.toggle('off',(b.dataset.m==='caravan'&&!has('camel'))||(b.dataset.m==='school'&&!has('madrasa'))));
  $('#cDark').setAttribute('opacity',(d.dk*.42).toFixed(3));$('#cLamps').setAttribute('opacity',d.dk.toFixed(3));
  const mix=(a,b)=>'#'+[0,2,4].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-d.dk)+parseInt(b.substr(i,2),16)*d.dk).toString(16).padStart(2,'0')).join('');
  $('#cMap').style.background=`linear-gradient(180deg,${mix('BFE3EA','27306E')} 0%,${mix('EBD9B4','4F5394')} 30%,${mix('E4CC9C','7A6E9E')} 100%)`;
  $('#cChip').innerHTML=`<span>${d.dk>.5?'🌙':'☀️'}</span>${HM[c.cal.m]}<small>${d.pr?d.pr.n+' prayer':d.dk>.5?'Night':'Day'}</small>`;
  $('#cChip').classList.toggle('pray',!!d.pr);
  $('#cHajjBtn').classList.toggle('hot',hajjOpen());
  const lf=$('#cLeft');if(lf&&c.up)lf.textContent=fdur(c.up.end-Date.now());
  $$('.ctime').forEach(e=>e.textContent=fdur(+e.dataset.e-Date.now()));
  bubTick(s.rate);
}
function citySheet(){
  if(cMoveK){                                    // moving a building: show where it may go
    const c=cfix(),b=c.g[cMoveK],R=3+c.land;$('#cSel').style.display='none';
    let h='';for(let i=GC-R;i<=GC+R;i++)for(let j=GC-R;j<=GC+R;j++){const k=i+','+j;if(!inPlaza(i,j)&&!c.g[k])h+=`<polygon points="${dia((i-j)*TW,(i+j-2*GC)*TH,.86)}" class="cmv"/>`}
    const [mi,mj]=ij(cMoveK);h+=`<polygon points="${dia((mi-mj)*TW,(mi+mj-2*GC)*TH)}" class="cmv from"/>`;
    $('#cMoveHi').innerHTML=h;
    $('#cSheet').innerHTML=`<div class="hd"><b>Move the ${b?bName(b):'building'}</b><small></small><button class="x" data-a="mvx" aria-label="Cancel">✕</button></div><p>Tap a green tile to put it there.</p>`;
    return;
  }
  $('#cMoveHi').innerHTML='';
  const sh=$('#cSheet'),c=cfix(),k=cSelK,sel=$('#cSel'),L=c.haram;
  if(!k){sel.style.display='none';sh.innerHTML=`<p>Tap the sand to build. Builders free: ${builders(c)-busy(c)} of ${builders(c)}.<br>Tap the Kaaba to see its era. Hold a building to move it.</p>`;return}
  const X=`<button class="x" data-a="x" aria-label="Close">✕</button>`;
  sel.style.display='none';
  if(k==='H'){
    sel.style.display='';sel.setAttribute('points',HPTS);
    const E=ERAS[L-1],nx=Object.keys(B).filter(t=>B[t].unlock===L+1).map(t=>B[t].n);
    sh.innerHTML=`<div class="hd"><b>The Kaaba</b><small>Level ${L} of ${MAXL}</small>${X}</div>
      <div class="binfo">${kArt(kisOf(c))}<div class="tx"><b>${E.n}, ${E.y}.</b> ${E.t}<br>Room for up to ${fmt(HCAP[L-1])} pilgrims. Buildings can reach level ${Math.min(MAXL,L+1)}.${L<MAXL?`<br>Next: ${ERAS[L].n}${nx.length?', opens '+nx.join(' and '):''}.`:''}</div></div>
      ${L>=MAXL?'':c.up?`<div class="brow"><button class="btn" disabled>The builders are at work<small>Ready in <span id="cLeft">${fdur(c.up.end-Date.now())}</span></small></button></div>`
      :`<div class="brow"><button class="btn" data-a="hup" data-stone="${HSTONE[L-1]}" data-cost="${HCOST[L-1]}">Travel to the ${ERAS[L].n}<small>${fmt(HCOST[L-1])} coins · ${HSTONE[L-1]} stone · takes ${fdur(HTIME[L-1]*3600000)}</small></button></div>`}`;
  }else if(k==='K'){
    const cur=kisOf(c);
    sh.innerHTML=`<div class="hd"><b>Kiswa</b><small>the cloth of the Kaaba</small>${X}</div><div class="blist">${KIS.map((K,i)=>{const id=i+1,lock=id>L,own=c.kown[id];
      return `<button class="bcard${lock?' lock':''}${id===cur?' on':''}" data-a="${lock?'':own?'kis:'+id:'kbuy:'+id}"${!lock&&!own?` data-cost="${kPrice(i)}"`:''}>${kArt(id)}<b>${K.n}</b><small>${ERAS[i].n}</small><span class="cost">${lock?'Level '+id:id===cur?'Wearing':own?'Choose':fmt(kPrice(i))}</span></button>`}).join('')}</div>`;
  }else if(k==='P'){
    sh.innerHTML=`<div class="hd"><b>Pilgrims</b><small>who comes to visit</small>${X}</div><div class="blist">${LOOKS.map((l,i)=>{const lock=l.era>L,own=c.lown[i],on=own&&(i===0||c.looks[i]!==false);
      return `<button class="bcard${lock?' lock':''}${on?' on':''}" data-a="${lock||i===0?'':own?'look:'+i:'lbuy:'+i}"${!lock&&!own?` data-cost="${LPRICE[i]}"`:''}><svg viewBox="-9 -15 18 18"><g transform="scale(${l.s||1})">${pfig(l)}</g></svg><b>${l.n}</b><small>${lock?ERAS[l.era-1].n:'&nbsp;'}</small><span class="cost">${lock?'Level '+l.era:!own?fmt(LPRICE[i]):i===0?'Always':on?'Visiting':'Hidden'}</span></button>`}).join('')}</div>`;
  }else if(k==='A'){
    sh.innerHTML=`<div class="hd"><b>${L>=7?'A bus':'A caravan'} has arrived</b><small></small>${X}</div><p class="hx">Tap a tent camp or hotel to give these pilgrims a place to stay.</p>`;
  }else if(k==='O'){
    sh.innerHTML=orderSheet(c,X);
  }else if(k==='G'){
    sh.innerHTML=goalSheet(c,X);
  }else if(k==='L'){
    const n=LAND[c.land];
    sh.innerHTML=`<div class="hd"><b>More land</b><small></small>${X}</div>
      <div class="binfo"><svg viewBox="-42 -30 84 60"><polygon points="${dia(0,0)}" fill="#D9C69C" stroke="#C8B385" stroke-dasharray="3 3"/>${rock(0,0)}</svg><div class="tx">${n?`Buy the next ring of sand around your city: ${8*(4+c.land)} new tiles to build on.`:'You own all the land.'}</div></div>
      ${n?`<div class="brow">${L<n.need?`<button class="btn" disabled>Buy land<small>Needs Kaaba level ${n.need}</small></button>`:`<button class="btn" data-a="land" data-cost="${n.cost}">Buy land<small>${fmt(n.cost)} coins</small></button>`}</div>`:''}`;
  }else{
    const [i,j]=ij(k);sel.style.display='';sel.setAttribute('points',dia((i-j)*TW,(i+j-2*GC)*TH));
    const b=c.g[k];
    if(b&&b.t==='rock'){
      sh.innerHTML=`<div class="hd"><b>A big rock</b><small></small>${X}</div><div class="binfo">${bArt('rock',1)}<div class="tx">Clear it to make room and get <b>${rockStone(c)} stone</b>. Stone is needed for upgrades and new eras.</div></div>
        <div class="brow">${b.end?`<button class="btn" data-a="help">Help the builders<small>Ready in <span class="ctime" data-e="${b.end}">${fdur(b.end-Date.now())}</span></small></button>`:`<button class="btn" data-a="clear" data-builder="1">Clear the rock<small>${fdur(bTime('rock',1))} · uses a builder</small></button>`}</div>`;
      cityHud();return;
    }
    if(b){
      const conn=cityConn()[k],road=b.t==='road',top=b.lv>=MAXL||b.t==='madrasa',gate=b.lv>L;
      sh.innerHTML=`<div class="hd"><b>${bName(b)}</b><small>${road?'':'Level '+b.lv}</small>${X}</div>
        <div class="binfo">${bArt(b.t,b.lv)}<div class="tx">${road?(conn?'This road reaches the Haram.':'<em>This road does not reach the Haram yet.</em>'):effTxt(b.t,b.lv)+(conn?'':'<br><em>No road nearby, so it works at half strength.</em>')+(top?'':`<br>Next level: ${effTxt(b.t,b.lv+1)}`)}</div></div>
        <div class="brow">${b.t==='madrasa'&&!b.end?'<button class="btn" data-a="school">Open the madrasa</button>':''}${b.t==='camel'&&!b.nw?'<button class="btn" data-a="caravan">Send a caravan</button>':''}${b.end?`<button class="btn" data-a="help">Help the builders<small>Ready in <span class="ctime" data-e="${b.end}">${fdur(b.end-Date.now())}</span></small></button>`:road||top?'':gate?`<button class="btn" disabled>Upgrade<small>Needs Kaaba level ${b.lv}</small></button>`:`<button class="btn" data-a="up" data-stone="${upStone(b)}" data-builder="1" data-cost="${upCost(b)}">Upgrade<small>${fmt(upCost(b))} coins${upStone(b)?' · '+upStone(b)+' stone':''} · ${fdur(bTime(b.t,b.lv+1))}</small></button>`}<button class="btn sec2" data-a="mv">Move</button></div><button class="link rmlink" data-a="rm">${cRmArm===k?'Tap again to remove it for good':'Remove'}</button>`;
    }else{
      const has=t=>Object.values(c.g).some(x=>x.t===t);
      sh.innerHTML=`<div class="hd"><b>Build here</b><small></small>${X}</div><div class="blist">${Object.keys(B).filter(t=>!B[t].obst&&!(B[t].unique&&has(t))).map(t=>{
        const d=B[t],lock=d.unlock>L,n=bCount(c,t),lim=bLim(t,L),full=!lock&&t!=='road'&&n>=lim,nx=full?limNext(t,L):0;
        const tag=t==='road'||lock||d.unique?'':`<i class="bnum${full?' full':''}">${n}/${lim}</i>`;
        return `<button class="bcard${lock||full?' lock':''}" data-a="${lock||full?'':'b:'+t}" data-cost="${d.cost}"${t==='road'?'':' data-builder="1"'}>${tag}${bArt(t,1)}<b>${d.n}</b><small>${lock?'Kaaba level '+d.unlock:full?`All ${lim} built.${nx?' Kaaba level '+nx+' allows more.':''}`:t==='road'?'links to the Haram':effTxt(t,1)}</small><span class="cost">${full?'Full':fmt(d.cost)+(t==='road'?'':' · '+fdur(bTime(t,1)))}</span></button>`}).join('')}</div>`;
    }
  }
  cityHud();
}
function cityAct(a){
  const c=S.city,k=cSelK;let recenter=false;
  const pay=n=>{if(c.coins<n){sfx.nope();return false}c.coins-=n;return true};
  if(a==='school'){openMadrasa();return}
  if(a==='caravan'){openCaravan();return}
  if(a==='x'){cSelK=null;cArr=0}
  else if(a==='hup'){if(c.up||c.haram>=MAXL)return;if((c.stone||0)<HSTONE[c.haram-1]){sfx.nope();toast('🪨','Not enough stone','Clear rocks on your land to get stone');return}if(!pay(HCOST[c.haram-1]))return;c.stone-=HSTONE[c.haram-1];c.up={end:Date.now()+HTIME[c.haram-1]*3600000};sfx.win();track('city',1);toast('🕋','The builders have started','Ready in '+fdur(HTIME[c.haram-1]*3600000))}
  else if(a.startsWith('kbuy:')){const id=+a.slice(5);if(id>c.haram||!pay(kPrice(id-1)))return;if(c.car)c.car.cloth=0;c.kown[id]=1;c.kis=id;sfx.win();toast('🕋','New kiswa',KIS[id-1].n)}
  else if(a.startsWith('kis:')){const id=+a.slice(4);if(!c.kown[id])return;c.kis=id;sfx.place()}
  else if(a.startsWith('lbuy:')){const i=+a.slice(5);if(LOOKS[i].era>c.haram||!pay(LPRICE[i]))return;c.lown[i]=1;c.looks[i]=true;sfx.win()}
  else if(a.startsWith('look:')){const i=+a.slice(5);c.looks[i]=c.looks[i]===false;sfx.pick()}
  else if(a==='land'){const n=LAND[c.land];if(!n||c.haram<n.need||!pay(n.cost))return;c.land++;cSelK=null;recenter=true;sfx.win();track('city',1);toast('🏜️','More land','Your city has grown')}
  else if(a==='help'){const b=c.g[k];if(!b||!b.end)return;b.end-=2000;sfx.pick();cityTick();if(cDirty)cityHud();else $$('.ctime').forEach(e=>{e.dataset.e=b.end;e.textContent=fdur(b.end-Date.now())});return}
  else if(a==='up'){const b=c.g[k];if(b.end||b.lv>c.haram)return;if(busy(c)>=builders(c)){sfx.nope();toast('🔨','All builders are busy','Wait until one is free');return}if((c.stone||0)<upStone(b)){sfx.nope();toast('🪨','Not enough stone','Clear rocks on your land to get stone');return}if(!pay(upCost(b)))return;c.stone-=upStone(b);b.end=Date.now()+bTime(b.t,b.lv+1);sfx.place();track('city',1)}
  else if(a==='clear'){const b=c.g[k];if(!b||b.t!=='rock'||b.end)return;if(busy(c)>=builders(c)){sfx.nope();toast('🔨','All builders are busy','Wait until one is free');return}b.end=Date.now()+bTime('rock',1);sfx.place()}
  else if(a.startsWith('goal:')){goalGo(c,a.slice(5));return}
  else if(a.startsWith('ord:')){orderDo(c,+a.slice(4));save();citySheet();cityHud();return}
  else if(a==='mv'){cMoveK=k;cRmArm=null;sfx.pick();citySheet();return}
  else if(a==='mvx'){cMoveK=null;sfx.pick();citySheet();return}
  else if(a==='rm'){if(cRmArm!==k){cRmArm=k;sfx.nope();citySheet();setTimeout(()=>{if(cRmArm===k){cRmArm=null;if(cSelK===k)citySheet()}},4000);return}
    const b=c.g[k];c.coins+=Math.round(B[b.t].cost*.4);delete c.g[k];cRmArm=null;cSelK=null;sfx.pick()}
  else if(a.startsWith('b:')){const t=a.slice(2);if(B[t].unlock>c.haram)return;if(bCount(c,t)>=bLim(t,c.haram)){sfx.nope();toast('🏗️','No room for more yet','A higher Kaaba level allows more');return}if(t!=='road'&&busy(c)>=builders(c)){sfx.nope();toast('🔨','All builders are busy','Wait until one is free');return}if(!pay(B[t].cost))return;c.g[k]=t==='road'?{t,lv:1}:{t,lv:1,nw:1,end:Date.now()+bTime(t,1)};cLast=k;sfx.place();track('city',1)}
  else return;
  save();cityRender();citySheet();checkBadges();
  if(recenter)cityCenter();
}
function openCity(){
  leave();cur={game:'city'};show('city');cSelK=null;cMoveK=null;cRmArm=null;cPil=[];cDirty=false;cBubs=[];cGrp={};cArr=0;cNextEvt=0;bubRender();
  cityRender();citySheet();cityHud();cityCenter();
  cRaf=requestAnimationFrame(cityLoop);
  cleanup=()=>{cancelAnimationFrame(cRaf);save()};
}
$('#cSvg').addEventListener('click',e=>{
  const bb=e.target.closest('[data-b]');if(bb){bubTap(+bb.dataset.b);return}
  const t=e.target.closest('[data-k]');if(!t)return;
  if(cArr){const b=S.city.g[t.dataset.k];if(b&&B[b.t].cap&&!b.nw){arrDeliver(t.dataset.k);return}}
  if(cMoveK){cityMoveTo(t.dataset.k);return}
  if(t.dataset.k==='T'){cSelK='H';sfx.pick();citySheet();cityFocus('H');return}
  cSelK=t.dataset.k;sfx.pick();citySheet();cityFocus(cSelK);
});
$('#cSheet').addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(t&&t.dataset.a)cityAct(t.dataset.a);
});
$('#cMenu').addEventListener('click',e=>{
  const t=e.target.closest('[data-m]');if(!t)return;sfx.pick();
  if(t.dataset.m==='hajj')openHajj();
  else if(t.dataset.m==='caravan'){if(Object.values(S.city.g).some(b=>b.t==='camel'&&!b.nw))openCaravan();else toast('🐪','Build a caravan station first','Tap the sand and choose Caravan station')}
  else if(t.dataset.m==='school'){if(Object.values(S.city.g).some(b=>b.t==='madrasa'&&!b.end))openMadrasa();else toast('📖','Build a madrasa first','Tap the sand and choose Madrasa')}
  else{cSelK=cSelK===t.dataset.m?null:t.dataset.m;citySheet()}
});
