"use strict";
/* Caravan plug-in: ride the road in first person, from the camel's back (fills CVX.ride) */
(function(){
const INK='#23233A',YE='#F5C24C',YED='#D9A22E',CO='#F4937C',CR='#FFF7EA',BL='#6E7FD6';
const CSS=`
.cvr2{position:relative;border:3px solid ${INK};border-radius:26px;overflow:hidden;box-shadow:0 5px 0 ${INK};background:#BFD0FF;touch-action:none;user-select:none;-webkit-user-select:none}
.cvr2 canvas{display:block;width:100%;height:100%}
.cvr2-top{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:8px;align-items:flex-start;pointer-events:none}
.cvr2-to{flex:1;min-width:0;background:${CR};border:2.5px solid ${INK};border-radius:16px;padding:6px 10px 7px;box-shadow:0 3px 0 ${INK}}
.cvr2-to small{display:block;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#6A6C86}
.cvr2-to b{display:block;font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cvr2-pb{height:9px;border-radius:6px;background:#E8EBFA;border:2px solid ${INK};margin-top:5px;overflow:hidden}
.cvr2-pb i{display:block;height:100%;width:0;background:${YE};border-right:2px solid ${INK}}
.cvr2-cnt{display:flex;flex-direction:column;gap:6px}
.cvr2-cnt span{display:flex;align-items:center;gap:6px;background:${CR};border:2.5px solid ${INK};border-radius:14px;padding:3px 10px 3px 5px;font-weight:700;font-size:14px;box-shadow:0 3px 0 ${INK};min-width:60px}
.cvr2-cnt i{width:16px;height:16px;border-radius:50%;border:2px solid ${INK};flex:none}
.cvr2-ctl{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:12px}
.cvr2-ctl button{width:76px;height:64px;border-radius:22px;background:${CO};border:3px solid ${INK};box-shadow:0 5px 0 ${INK};display:grid;place-items:center;flex:none}
.cvr2-ctl button:active{transform:translateY(3px);box-shadow:0 2px 0 ${INK}}
.cvr2-ctl svg{width:30px;height:30px;fill:none;stroke:${INK};stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.cvr2-ctl p{flex:1;margin:0;text-align:center;font-weight:500;font-size:13px;color:#6A6C86;line-height:1.3}
.cvr2-end{position:absolute;inset:0;display:grid;place-items:center;background:rgba(35,35,58,.3);padding:18px;animation:cvr2In .35s ease}
.cvr2-card{width:100%;background:${CR};border:3px solid ${INK};border-radius:26px;box-shadow:0 6px 0 ${INK};padding:20px 18px;text-align:center}
.cvr2-card h3{margin:0 0 4px;font-size:23px;font-weight:700}
.cvr2-card p{margin:0 0 12px;color:#6A6C86;font-weight:500}
.cvr2-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:16px}
.cvr2-chips span{background:#fff;border:2.5px solid ${INK};border-radius:14px;padding:5px 12px;font-weight:700;box-shadow:0 3px 0 ${INK}}
@keyframes cvr2In{from{opacity:0}to{opacity:1}}`;
function addCss(){if(document.getElementById('cvr2Css'))return;const s=document.createElement('style');s.id='cvr2Css';s.textContent=CSS;document.head.appendChild(s)}
const OBST=['rock','drift','bush'];
const arrow=d=>`<svg viewBox="0 0 24 24"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;

CVX.ride=(box,info,done)=>{
  addCss();
  const cv=info.cv,night=!!info.night,dest=info.route.stops[info.leg].n;
  const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  const H=Math.max(360,Math.min(560,(box.clientHeight||700)-150));
  box.innerHTML=`<div class="cvr2" style="height:${H}px"><canvas></canvas>
    <div class="cvr2-top"><div class="cvr2-to"><small>${night?'Night road to':'On the road to'}</small><b>${dest}</b><div class="cvr2-pb"><i></i></div></div>
    <div class="cvr2-cnt"><span><i style="background:${YE}"></i><b data-c="c">0</b></span><span><i style="background:#8FB5F0"></i><b data-c="w">0</b></span><span><i style="background:#A8643A"></i><b data-c="f">0</b></span></div></div></div>
    <div class="cvr2-ctl"><button data-d="-1" aria-label="Steer left">${arrow(-1)}</button><p>Swipe or tap left and right to steer.${night?' Follow the bright star.':''}</p><button data-d="1" aria-label="Steer right">${arrow(1)}</button></div>`;
  const wrap=box.querySelector('.cvr2'),cvs=wrap.querySelector('canvas'),ctx=cvs.getContext('2d'),bar=wrap.querySelector('.cvr2-pb i');
  const cnt={c:wrap.querySelector('[data-c=c]'),w:wrap.querySelector('[data-c=w]'),f:wrap.querySelector('[data-c=f]')};
  let W=0,dpr=1;
  const size=()=>{dpr=Math.min(2,window.devicePixelRatio||1);W=cvs.clientWidth||340;cvs.width=W*dpr;cvs.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  size();

  /* world: lanes at x=-1,0,1; z is the distance ahead */
  const ZF=26,V=rm?4.2:5.6,D=V*(rm?40:32),cval=Math.max(2,Math.round(cityStats().rate*2));
  let L=0,camX=0,travel=0,t=0,nextSp=7,objs=[],pops=[],shake=0,starX=0,lastT=performance.now(),stopped=false,ended=false;
  let gC=0,gW=0,gF=0,spill=0,lastSpill=-99,spD=0,spW=0;
  const palms=[];for(let i=0;i<10;i++)palms.push({x:(i%2?1:-1)*(2.5+Math.random()*1.4),z:3+i*2.6});
  const pebbles=[];for(let i=0;i<26;i++)pebbles.push({x:(Math.random()*3.2-1.6),z:Math.random()*ZF,r:.5+Math.random()*.8});
  const stars=[];for(let i=0;i<34;i++)stars.push({x:Math.random(),y:Math.random()*.9,r:.6+Math.random()*1.3,p:Math.random()*6});

  const hor=()=>H*.37,F=()=>(H*1.04-hor())*1.0;
  const P=(x,z)=>{const s=F()/z,U=s*.56;return{x:W/2+(x-camX)*U+shake,y:hor()+s,U}};

  function spawn(){
    const g=Math.random(),z=ZF,free=[-1,0,1];
    const coinLine=(l,n,z0)=>{for(let i=0;i<n;i++)objs.push({t:'coin',x:l,z:z0+i*1.3})};
    if(g<.3)coinLine(free[Math.floor(Math.random()*3)],4,z);
    else if(g<.62){const a=free.splice(Math.floor(Math.random()*3),1)[0];objs.push({t:OBST[Math.floor(Math.random()*3)],x:a,z});coinLine(free[Math.floor(Math.random()*2)],2,z-.6)}
    else if(g<.82){const k=free.splice(Math.floor(Math.random()*3),1)[0];free.forEach(l=>objs.push({t:OBST[Math.floor(Math.random()*3)],x:l,z}));coinLine(k,3,z-1)}
    else{const want=spD<4&&(spW>=3||Math.random()<.55)?'date':spW<3?'water':'coin';if(want==='date')spD++;if(want==='water')spW++;
      objs.push({t:want,x:free[Math.floor(Math.random()*3)],z})}
  }
  function steer(d){const n=Math.max(-1,Math.min(1,L+d));if(n!==L){L=n;try{sfx.pick()}catch(e){}}}

  /* drawing helpers, flat style with ink outlines */
  const lw=U=>Math.max(1.2,U*.022);
  function path(fill,U,fn){ctx.beginPath();fn();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=lw(U);ctx.strokeStyle=INK;ctx.stroke()}
  const ell=(x,y,rx,ry,rot=0)=>ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2);
  function shadow(x,y,U,w=.24){ctx.beginPath();ell(x,y,w*U,w*U*.28);ctx.fillStyle='rgba(35,35,58,.16)';ctx.fill()}
  const DRAWO={
    coin:(x,y,U,o)=>{shadow(x,y,U,.16);const sx=.3+.7*Math.abs(Math.cos(t*3+o.z));
      path(YE,U,()=>ell(x,y-.34*U,.16*U*sx,.16*U));ctx.beginPath();ell(x,y-.34*U,.09*U*sx,.09*U);ctx.strokeStyle=YED;ctx.lineWidth=lw(U);ctx.stroke()},
    date:(x,y,U)=>{shadow(x,y,U);path('#7BB36A',U,()=>ell(x,y-.06*U,.3*U,.08*U));
      for(const [dx,dy] of [[-.1,-.16],[.1,-.16],[0,-.26]])path('#9A5A33',U,()=>ell(x+dx*U,y+dy*U,.08*U,.11*U))},
    water:(x,y,U)=>{shadow(x,y,U,.2);path('#8FB5F0',U,()=>{ctx.moveTo(x-.06*U,y-.5*U);ctx.lineTo(x+.06*U,y-.5*U);ctx.quadraticCurveTo(x+.26*U,y-.3*U,x+.2*U,y-.08*U);ctx.quadraticCurveTo(x,y+.02*U,x-.2*U,y-.08*U);ctx.quadraticCurveTo(x-.26*U,y-.3*U,x-.06*U,y-.5*U)});
      ctx.beginPath();ctx.moveTo(x-.08*U,y-.45*U);ctx.lineTo(x+.08*U,y-.45*U);ctx.strokeStyle=CO;ctx.lineWidth=lw(U)*2;ctx.stroke()},
    rock:(x,y,U,o)=>{shadow(x,y,U,.3);path(o.hit?'#CFCBE3':'#A7A3C9',U,()=>{ctx.moveTo(x-.32*U,y);ctx.lineTo(x-.24*U,y-.26*U);ctx.lineTo(x-.04*U,y-.36*U);ctx.lineTo(x+.2*U,y-.3*U);ctx.lineTo(x+.32*U,y-.06*U);ctx.lineTo(x+.3*U,y);ctx.closePath()});
      ctx.beginPath();ctx.moveTo(x-.14*U,y-.26*U);ctx.lineTo(x+.04*U,y-.3*U);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=lw(U)*1.4;ctx.stroke()},
    drift:(x,y,U,o)=>{path(o.hit?'#F6E2B6':'#EBC27E',U,()=>{ctx.moveTo(x-.48*U,y);ctx.quadraticCurveTo(x-.1*U,y-.42*U,x+.48*U,y);ctx.closePath()});
      ctx.beginPath();ctx.moveTo(x-.22*U,y-.1*U);ctx.quadraticCurveTo(x,y-.2*U,x+.2*U,y-.08*U);ctx.strokeStyle='rgba(35,35,58,.25)';ctx.lineWidth=lw(U);ctx.stroke()},
    bush:(x,y,U,o)=>{shadow(x,y,U,.3);ctx.strokeStyle=INK;ctx.lineWidth=lw(U);
      for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(x+i*.06*U,y-.2*U);ctx.lineTo(x+i*.12*U,y-.44*U+Math.abs(i)*.05*U);ctx.stroke()}
      path(o.hit?'#C3D6A4':'#8BAF5A',U,()=>{ell(x,y-.16*U,.3*U,.17*U)})}
  };
  function palm(x,y,U){
    ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.12*U,y-.7*U,x+.04*U,y-1.3*U);ctx.strokeStyle=INK;ctx.lineWidth=lw(U)*2+.18*U;ctx.stroke();
    ctx.strokeStyle='#B07A4A';ctx.lineWidth=.18*U;ctx.stroke();
    for(const a of [-2.6,-1.9,-1.2,-.5,.2])path('#6FAE6A',U,()=>ell(x+.04*U+Math.cos(a)*.34*U,y-1.3*U+Math.sin(a)*.14*U+.08*U,.36*U,.09*U,a+Math.PI/2+.9*(a<-1.5?-1:1)))
  }
  function town(x,y,U){
    const b=(dx,w,h,c)=>path(c,U,()=>ctx.rect(x+dx*U,y-h*U,w*U,h*U));
    b(-1.6,.7,.7,CR);b(-.8,.6,1,'#FBE3C2');b(.5,.8,.6,CR);b(1.4,.5,.8,'#FBE3C2');
    path(CO,U,()=>{ctx.moveTo(x-.3*U,y-.9*U);ctx.arc(x,y-.9*U,.3*U,Math.PI,0);ctx.closePath()});b(-.32,.64,.9,CR);
    b(-.15+1.15,.18,1.6,CR);path(CO,U,()=>{ctx.moveTo(x+.98*U,y-1.6*U);ctx.lineTo(x+1.07*U,y-1.85*U);ctx.lineTo(x+1.16*U,y-1.6*U);ctx.closePath()});
    palm(x-2.1*U,y,U*.7);palm(x+2.1*U,y,U*.6);
  }
  function camel(){
    const u=Math.min(W,H)/360,bob=rm?0:Math.sin(t*6.5)*4*u,tilt=(L-camX)*.22;
    ctx.save();ctx.translate(W/2,H+8*u+bob);ctx.rotate(tilt*.5);
    // reins
    ctx.lineCap='round';
    for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*32*u,-132*u);ctx.quadraticCurveTo(s*80*u,-60*u,s*W*.42,20*u);ctx.strokeStyle=INK;ctx.lineWidth=9*u;ctx.stroke();ctx.strokeStyle=CO;ctx.lineWidth=5*u;ctx.stroke()}
    if(S.animals){
      path('#D9A566',u*40,()=>{ctx.moveTo(-50*u,30*u);ctx.quadraticCurveTo(-56*u,-60*u,-30*u,-118*u);ctx.lineTo(30*u,-118*u);ctx.quadraticCurveTo(56*u,-60*u,50*u,30*u);ctx.closePath()});
      ctx.beginPath();ctx.moveTo(0,20*u);ctx.quadraticCurveTo(-4*u,-50*u,0,-112*u);ctx.strokeStyle='#C08A4E';ctx.lineWidth=8*u;ctx.stroke();
      for(const s of [-1,1])path('#C99256',u*40,()=>ell(s*33*u,-166*u,8*u,14*u,s*.5));
      path('#D9A566',u*40,()=>ell(0,-142*u,42*u,34*u));
      path('#B8834A',u*40,()=>ell(0,-166*u,22*u,10*u));
      // halter with tassels
      ctx.beginPath();ctx.ellipse(0,-136*u,42*u,22*u,0,.15,Math.PI-.15);ctx.strokeStyle=INK;ctx.lineWidth=9*u;ctx.stroke();ctx.strokeStyle=CO;ctx.lineWidth=5*u;ctx.stroke();
      for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*36*u,-124*u);ctx.lineTo(s*40*u,-104*u);ctx.strokeStyle=INK;ctx.lineWidth=2*u;ctx.stroke();
        path(s<0?YE:BL,u*40,()=>ell(s*40*u,-100*u,5*u,6*u))}
      path(YE,u*40,()=>ell(0,-116*u,6*u,6*u));
    }else{
      path('#B07A4A',u*40,()=>{ctx.moveTo(-70*u,30*u);ctx.lineTo(-58*u,-40*u);ctx.quadraticCurveTo(0,-62*u,58*u,-40*u);ctx.lineTo(70*u,30*u);ctx.closePath()});
      path(CO,u*40,()=>{ctx.moveTo(-64*u,-6*u);ctx.quadraticCurveTo(0,-26*u,64*u,-6*u);ctx.lineTo(66*u,8*u);ctx.quadraticCurveTo(0,-12*u,-66*u,8*u);ctx.closePath()});
      path(YE,u*40,()=>ell(0,-56*u,12*u,16*u));
    }
    ctx.restore();
  }
  function scene(){
    const h=hor(),sky=ctx.createLinearGradient(0,0,0,h);
    if(night){sky.addColorStop(0,'#1E2250');sky.addColorStop(1,'#4B4E8C')}else{sky.addColorStop(0,'#9DB2FF');sky.addColorStop(1,'#FFE2C4')}
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,h+2);
    if(night){
      for(const s of stars){ctx.beginPath();ctx.arc(s.x*W,s.y*h,s.r*(rm?1:.8+.3*Math.sin(t*2+s.p)),0,7);ctx.fillStyle='#fff';ctx.fill()}
      path('#FFF1B8',40,()=>{ctx.arc(W*.8,h*.32,18,0,7)});ctx.beginPath();ctx.arc(W*.8+8,h*.32-5,16,0,7);ctx.fillStyle='#2A2E62';ctx.fill();
    }else{
      path(YE,40,()=>ctx.arc(W*.78,h*.38,24,0,7));
      for(const [cx,cy,k] of [[(W*.22+t*4)%(W+80)-40,h*.25,1],[(W*.6+t*2.5)%(W+120)-60,h*.15,.7]])
        path('#fff',40,()=>{ell(cx,cy,30*k,11*k);ell(cx+16*k,cy-7*k,16*k,10*k)});
    }
    // far hills, two layers with a little parallax
    const hill=(col,amp,yo,par,ph)=>path(col,40,()=>{ctx.moveTo(-10,h+2);for(let x=-10;x<=W+10;x+=8)ctx.lineTo(x,h-yo-amp*(.5+.5*Math.sin((x+camX*-par)/W*5+ph)));ctx.lineTo(W+10,h+2);ctx.closePath()});
    hill(night?'#5C5C9E':'#C9B6EA',16,10,14,1);hill(night?'#6E6BAE':'#A9B4F2',10,0,26,3);
    // ground
    const gr=ctx.createLinearGradient(0,h,0,H);
    if(night){gr.addColorStop(0,'#77719F');gr.addColorStop(1,'#5B5690')}else{gr.addColorStop(0,'#F7DFAE');gr.addColorStop(1,'#EFC88A')}
    ctx.fillStyle=gr;ctx.fillRect(0,h,W,H-h);
    ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(W,h);ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.stroke();
    // the road
    const a=P(-1.62,ZF),b=P(1.62,ZF),c=P(1.62,.9),d=P(-1.62,.9);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fillStyle=night?'#8A84BD':'#FBEACB';ctx.fill();
    ctx.lineWidth=2.5;ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(d.x,d.y);ctx.moveTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.stroke();
    // lane marks and pebbles moving towards you
    ctx.lineCap='round';
    for(const lx of [-.5,.5])for(let k=0;k<12;k++){const z=((k*2.2-travel)%26.4+26.4)%26.4+1;const p1=P(lx,z),p2=P(lx,z+.7);ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.strokeStyle='rgba(35,35,58,.22)';ctx.lineWidth=Math.max(1,p1.U*.04);ctx.stroke()}
    for(const pb of pebbles){const z=((pb.z-travel)%ZF+ZF)%ZF+.9,p=P(pb.x*1.4,z);ctx.beginPath();ell(p.x,p.y,pb.r*p.U*.04,pb.r*p.U*.015);ctx.fillStyle='rgba(35,35,58,.18)';ctx.fill()}
  }
  function drawFrame(){
    ctx.clearRect(0,0,W,H);scene();
    const rem=D-travel,list=[];
    for(const p of palms){const z=((p.z-travel*.999)%26+26)%26+1.2;list.push({z,f:()=>{const q=P(p.x,z);palm(q.x,q.y,q.U)}})}
    if(rem<ZF)list.push({z:Math.max(2.2,rem+1.5),f:()=>{const q=P(0,Math.max(2.2,rem+1.5));town(q.x,q.y,q.U)}});
    for(const o of objs)list.push({z:o.z,f:()=>{const q=P(o.x,o.z);DRAWO[o.t](q.x,q.y,q.U,o)}});
    list.sort((a,b)=>b.z-a.z).forEach(o=>o.f());
    // the guiding star at night shows the safe lane
    if(night){
      const ob=objs.filter(o=>OBST.includes(o.t)&&o.z>2.2&&!o.hit).sort((a,b)=>a.z-b.z)[0];
      let safe=L;if(ob){const blocked=objs.filter(o=>OBST.includes(o.t)&&Math.abs(o.z-ob.z)<1.5).map(o=>o.x);safe=[-1,0,1].filter(l=>!blocked.includes(l)).sort((a,b)=>Math.abs(a-L)-Math.abs(b-L))[0]}
      const tx=P(safe,8).x;starX+=(tx-starX)*.08;const sy=hor()*.55,r=11+(rm?0:2*Math.sin(t*3));
      ctx.beginPath();ctx.arc(starX,sy,r*2.4,0,7);ctx.fillStyle='rgba(245,194,76,.22)';ctx.fill();
      path(YE,40,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.42:r;ctx.lineTo(starX+Math.cos(a)*rr,sy+Math.sin(a)*rr)}ctx.closePath()});
    }
    camel();
    for(const p of pops){ctx.globalAlpha=Math.max(0,1-p.a/1);ctx.font=`700 ${18}px Fredoka,ui-rounded,sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.strokeText(p.s,p.x,p.y-p.a*40);ctx.fillStyle=p.c;ctx.fillText(p.s,p.x,p.y-p.a*40);ctx.globalAlpha=1}
  }
  function hitCheck(o){
    if(o.chk||o.z>1.75)return;o.chk=1;
    if(o.x!==Math.round(camX))return;
    const px=W/2,py=H*.62;
    if(o.t==='coin'){gC++;pops.push({s:'+'+fmt(cval),x:px+(Math.random()*40-20),y:py,a:0,c:YE});try{sfx.coin()}catch(e){}o.gone=1}
    else if(o.t==='date'){if(gF<3){gF++;pops.push({s:'+1 dates',x:px,y:py,a:0,c:'#C98A5A'});try{sfx.pick()}catch(e){}}o.gone=1}
    else if(o.t==='water'){if(gW<2){gW++;pops.push({s:'+1 water',x:px,y:py,a:0,c:'#8FB5F0'});try{sfx.pick()}catch(e){}}o.gone=1}
    else{o.hit=1;shake=rm?3:9;try{sfx.nope()}catch(e){}
      if(spill<2&&t-lastSpill>5&&cv.w+gW-spill>1){spill++;lastSpill=t;pops.push({s:'−1 water',x:px,y:py,a:0,c:'#fff'})}}
  }
  function hud(){
    bar.style.width=Math.min(100,100*travel/D)+'%';
    cnt.c.textContent=fmt(gC*cval);cnt.w.textContent=(gW-spill>0?'+':'')+(gW-spill);cnt.f.textContent=gF?'+'+gF:'0';
  }
  function finish(){
    ended=true;const coins=gC*cval;
    const chips=[gF?`+${gF} dates`:'',gW?`+${gW} water`:'',coins?`+${fmt(coins)} coins`:''].filter(Boolean);
    const endEl=document.createElement('div');endEl.className='cvr2-end';
    endEl.innerHTML=`<div class="cvr2-card"><h3>You reached ${dest}</h3><p>${night?'You followed the star through the night.':'The camels walked well under the sun.'}</p>${chips.length?`<div class="cvr2-chips">${chips.map(c=>`<span>${c}</span>`).join('')}</div>`:''}${spill?`<p>${spill} water spilled on the bumpy road.</p>`:''}<button class="btn">Continue</button></div>`;
    wrap.appendChild(endEl);try{sfx.place()}catch(e){}
    endEl.querySelector('button').onclick=()=>{stop();done({coins,w:gW-spill,f:gF})};
  }
  function frame(now){
    if(stopped)return;
    if(!wrap.isConnected||!$('#caravan').classList.contains('active')){stop();return}
    const dt=Math.min(.05,(now-lastT)/1000);lastT=now;t+=dt;
    if(!ended){
      travel+=V*dt;
      if(travel>=nextSp&&travel<D*.86){spawn();nextSp=travel+7+Math.random()*3}
      for(const o of objs){o.z-=V*dt;hitCheck(o)}
      objs=objs.filter(o=>o.z>.85&&!o.gone);
      if(travel>=D){travel=D;finish()}
    }
    camX+=(L-camX)*Math.min(1,dt*8);shake*=.85;if(Math.abs(shake)<.3)shake=0;else shake=-shake;
    pops.forEach(p=>p.a+=dt);pops=pops.filter(p=>p.a<1);
    drawFrame();hud();
    requestAnimationFrame(frame);
  }
  /* input: buttons, swipe or tap on the scene, arrow keys */
  let px0=0,py0=0;
  const onDown=e=>{px0=e.clientX;py0=e.clientY};
  const onUp=e=>{if(ended)return;const dx=e.clientX-px0;if(Math.abs(dx)>28)steer(dx>0?1:-1);else{const r=wrap.getBoundingClientRect();steer(e.clientX<r.left+r.width/2?-1:1)}};
  const onKey=e=>{if(e.key==='ArrowLeft'||e.key==='a')steer(-1);else if(e.key==='ArrowRight'||e.key==='d')steer(1)};
  wrap.addEventListener('pointerdown',onDown);wrap.addEventListener('pointerup',onUp);
  box.querySelectorAll('.cvr2-ctl button').forEach(b=>b.onclick=()=>steer(+b.dataset.d));
  document.addEventListener('keydown',onKey);window.addEventListener('resize',size);
  function stop(){stopped=true;document.removeEventListener('keydown',onKey);window.removeEventListener('resize',size)}
  requestAnimationFrame(frame);
};
})();
