"use strict";
/* Caravan plug-in: buying and selling goods (fills CVX.market and CVX.home) */
(()=>{
  /* goods: p = base price, u = [one, many] for the home sentence, from = where it comes from */
  const G={
    leather:{n:'Leather',p:4,u:['hide of leather','hides of leather'],from:'Tanners in Makkah turned hides into soft leather.'},
    roses:{n:'Rose water',p:6,u:['bottle of rose water','bottles of rose water'],from:"Made from the pink roses that grow in Ta'if."},
    raisins:{n:'Raisins',p:3,u:['bag of raisins','bags of raisins'],from:"Grapes from Ta'if, dried in the sun."},
    dates:{n:'Dates',p:3,u:['basket of dates','baskets of dates'],from:'Sweet fruit from the palm trees of the oases.'},
    frankincense:{n:'Frankincense',p:8,u:['sack of frankincense','sacks of frankincense'],from:'A sweet-smelling tree resin from southern Arabia.'},
    coffee:{n:'Coffee',p:7,u:['bag of coffee','bags of coffee'],from:'Coffee beans grown on the green mountains of Yemen.'},
    cloth:{n:'Striped cloth',p:6,u:['roll of striped cloth','rolls of striped cloth'],from:'Fine striped cloth woven in Yemen.'},
    glass:{n:'Glass',p:9,u:['crate of glass','crates of glass'],from:'Bright bottles and lamps blown in Damascus.'},
    steel:{n:'Steel',p:10,u:['bar of steel','bars of steel'],from:'Strong steel made by the smiths of Damascus.'},
    linen:{n:'Linen',p:6,u:['bale of linen','bales of linen'],from:'Cloth woven from flax that grows by the Nile.'},
    papyrus:{n:'Papyrus',p:7,u:['bundle of papyrus','bundles of papyrus'],from:'Writing sheets made from reeds along the Nile.'},
    paper:{n:'Paper',p:8,u:['stack of paper','stacks of paper'],from:'Baghdad had paper mills that made paper for writing.'},
    books:{n:'Books',p:12,u:['box of books','boxes of books'],from:'Copied by hand in Baghdad, the city of libraries.'}
  };
  /* markets by stop name: s = sells (made here, cheap), w = wants (pays well). Any market buys
     whatever you carry at a normal price. Stops not listed here have no market. */
  const M={
    'Makkah':{s:['leather'],w:['coffee','frankincense','glass','linen','paper','books']},
    "Ta'if":{s:['roses','raisins'],w:['leather','glass']},
    'Najran':{s:['dates'],w:['leather','raisins']},
    "Sana'a":{s:['frankincense','coffee','cloth'],w:['leather','roses','glass']},
    'Madinah':{s:['dates'],w:['leather','cloth']},
    'Tabuk':{s:[],w:['dates','raisins']},
    'Damascus':{s:['glass','steel'],w:['coffee','frankincense','cloth','dates','papyrus','paper']},
    'Yanbu':{s:[],w:['dates','leather']},
    'Aqaba':{s:[],w:['dates','raisins']},
    'Cairo':{s:['linen','papyrus'],w:['frankincense','coffee','roses','books','steel']},
    'Kufa':{s:[],w:['dates','leather']},
    'Baghdad':{s:['paper','books'],w:['frankincense','steel','cloth','linen']}
  };
  const cvtHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
  /* price of one good at one place; d = how many this visit bought (+) or sold (−) */
  const cvtPrice=(id,place,d)=>{
    const mk=M[place]||{s:[],w:[]},g=G[id];
    const base=g.p*Math.max(3,cityStats().rate*12);   // big enough that a good trade is worth the camel space
    const m=mk.s.includes(id)?.6:mk.w.includes(id)?1.65:1;
    const wob=.9+.2*cvtHash(dayStr()+'|'+id+'|'+place);
    const p=base*m*wob*Math.max(.5,1+.07*(d||0));
    return {buy:Math.max(1,Math.round(p)),sell:Math.max(1,Math.round(p*.85))};
  };
  const cvtWantedIn=id=>Object.keys(M).filter(k=>M[k].w.includes(id));
  const cvtSfx=k=>{try{(sfx[k]||sfx.pick)()}catch(e){}};
  const cvtCoins=()=>{const c=$('#cvCoins');if(c)c.textContent=fmt(S.city.coins)};
  const coinSvg='<svg class="cvt-coin" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#E0A83A"/><circle cx="8" cy="8" r="4.5" fill="none" stroke="#B67F1D" stroke-width="1.5"/></svg>';

  /* simple icons, viewBox 0 0 40 40 */
  const ICON={
    leather:'<path d="M9 9q11 4 22 0q3 6 0 11q3 6 0 11q-11-4-22 0q-3-5 0-11q-3-5 0-11z" fill="#A8693E"/><path d="M12 13q8 3 16 0M12 27q8-3 16 0" fill="none" stroke="#7A4826" stroke-width="1.5" stroke-dasharray="2 2"/>',
    roses:'<rect x="17" y="6" width="6" height="6" rx="1" fill="#B98F5E"/><path d="M16 12h8v4q7 4 7 11v4q0 3-3 3H12q-3 0-3-3v-4q0-7 7-11z" fill="#F2B8C6"/><path d="M11 24h18v6q0 2-2 2H13q-2 0-2-2z" fill="#E28AA2"/><circle cx="20" cy="22" r="3" fill="#D6567A"/>',
    raisins:'<g fill="#6B3B5E"><circle cx="16" cy="13" r="4"/><circle cx="24" cy="13" r="4"/><circle cx="12" cy="20" r="4"/><circle cx="20" cy="20" r="4"/><circle cx="28" cy="20" r="4"/><circle cx="16" cy="27" r="4"/><circle cx="24" cy="27" r="4"/><circle cx="20" cy="33" r="3.5"/></g><path d="M20 9V4" stroke="#7A8B4A" stroke-width="2" stroke-linecap="round"/>',
    dates:'<ellipse cx="20" cy="30" rx="15" ry="5" fill="#D9C08F"/><g fill="#7A3E1E"><ellipse cx="14" cy="25" rx="3.5" ry="6" transform="rotate(-25 14 25)"/><ellipse cx="20" cy="23" rx="3.5" ry="6.5"/><ellipse cx="26" cy="25" rx="3.5" ry="6" transform="rotate(25 26 25)"/></g>',
    frankincense:'<path d="M5 24h30q-2 11-15 11T5 24z" fill="#B98F5E"/><g fill="#F3DFA2" stroke="#D8B868" stroke-width="1"><circle cx="13" cy="21" r="4"/><circle cx="20" cy="18" r="4.5"/><circle cx="27" cy="21" r="4"/><circle cx="17" cy="24" r="3"/><circle cx="24" cy="24" r="3"/></g>',
    coffee:'<g fill="#6B4226"><ellipse cx="14" cy="15" rx="6" ry="8" transform="rotate(-30 14 15)"/><ellipse cx="26" cy="17" rx="6" ry="8" transform="rotate(25 26 17)"/><ellipse cx="19" cy="28" rx="6" ry="8" transform="rotate(80 19 28)"/></g><g stroke="#3E2414" stroke-width="1.5" fill="none"><path d="M11 10q4 5 6 10" /><path d="M29 12q-4 5-6 10"/><path d="M12 27q7 0 14 2"/></g>',
    cloth:'<rect x="6" y="11" width="28" height="18" rx="9" fill="#EAD6AC"/><g fill="#C9714A"><rect x="11" y="11" width="3" height="18"/><rect x="19" y="11" width="3" height="18"/><rect x="27" y="11" width="3" height="18"/></g><circle cx="29" cy="20" r="5" fill="#2C7A74"/><circle cx="29" cy="20" r="2" fill="#1F5F5B"/>',
    glass:'<path d="M16 5h8v8q8 4 8 13q0 9-12 9T8 26q0-9 8-13z" fill="#8FD0D0" opacity=".85"/><path d="M15 5h10" stroke="#2C7A74" stroke-width="2" stroke-linecap="round"/><path d="M13 20q-2 4-1 8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    steel:'<path d="M6 26l6-10h22l-6 10z" fill="#B9C2C8"/><path d="M6 26h22v6H6z" fill="#8C979E"/><path d="M28 26l6-10v6l-6 10z" fill="#6E7980"/><path d="M14 19h14" stroke="#E4EAED" stroke-width="2" stroke-linecap="round"/>',
    linen:'<rect x="7" y="25" width="26" height="7" rx="2" fill="#E9E2D0"/><rect x="9" y="18" width="24" height="7" rx="2" fill="#F7F2E6"/><rect x="7" y="11" width="26" height="7" rx="2" fill="#E9E2D0"/><g stroke="#C9BFA6" stroke-width="1"><path d="M7 14.5h26M9 21.5h24M7 28.5h26"/></g>',
    papyrus:'<rect x="9" y="8" width="22" height="24" fill="#E8D49A"/><g stroke="#C9AE68" stroke-width="1"><path d="M9 13h22M9 18h22M9 23h22M9 28h22M15 8v24M21 8v24M27 8v24"/></g><rect x="6" y="6" width="5" height="28" rx="2.5" fill="#B98F5E"/><rect x="29" y="6" width="5" height="28" rx="2.5" fill="#B98F5E"/>',
    paper:'<rect x="11" y="9" width="22" height="26" rx="2" fill="#E9E2D0" transform="rotate(6 22 22)"/><rect x="8" y="7" width="22" height="26" rx="2" fill="#fff" stroke="#D9CDB6"/><g stroke="#B8C9C7" stroke-width="1.5"><path d="M12 14h14M12 19h14M12 24h10"/></g>',
    books:'<rect x="6" y="24" width="28" height="8" rx="2" fill="#2C7A74"/><rect x="8" y="16" width="25" height="8" rx="2" fill="#C9714A"/><rect x="7" y="8" width="26" height="8" rx="2" fill="#8C5A86"/><g fill="#F3E3B8"><rect x="29" y="10" width="3" height="4"/><rect x="29" y="18" width="3" height="4"/><rect x="30" y="26" width="3" height="4"/></g>'
  };
  const cvtIcon=id=>`<svg class="cvt-ic" viewBox="0 0 40 40">${ICON[id]||''}</svg>`;

  let cvtCss=false;
  const cvtStyle=()=>{if(cvtCss)return;cvtCss=true;document.head.appendChild(el('style','',`
.cvt-room{display:inline-flex;align-items:center;gap:8px;margin:0 2px 14px;padding:8px 14px;border-radius:14px;background:#fff;box-shadow:var(--shadow);font-weight:800;font-size:14px}
.cvt-room i{width:12px;height:12px;border-radius:50%;background:#8C5A86}
.cvt-room.full{background:#F6E7D0}
.cvt-card{background:#fff;border-radius:20px;box-shadow:var(--shadow);padding:14px;margin-bottom:12px}
.cvt-top{display:flex;gap:12px;align-items:flex-start}
.cvt-ic{width:48px;height:48px;flex:none;border-radius:14px;background:var(--cream);padding:4px}
.cvt-tx{flex:1;min-width:0}
.cvt-nm{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-weight:900;font-size:17px;line-height:1.2}
.cvt-tag{font-size:11px;font-weight:900;color:#7A5410;background:#F7E2B5;border:1px solid #E0A83A;border-radius:10px;padding:2px 8px}
.cvt-from{margin:3px 0 0;color:var(--muted);font-weight:700;font-size:13px;line-height:1.3}
.cvt-hint{margin:4px 0 0;color:#8C5A86;font-weight:800;font-size:12px}
.cvt-act{display:flex;align-items:center;gap:10px;margin-top:12px}
.cvt-act button{flex:1;min-height:48px;border-radius:14px;background:#EFE5D2;color:var(--ink);font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 3px 0 #D9CDB6}
.cvt-act button.buy{background:#DDEEEA;box-shadow:0 3px 0 #B9D6D0}
.cvt-act button.dim{opacity:.45}
.cvt-act button b{font-size:20px;line-height:1}
.cvt-act .cvt-none{flex:1;min-height:48px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--muted);font-weight:700;font-size:12px;border-radius:14px;background:#F6F1E7}
.cvt-n{min-width:44px;text-align:center;font-weight:900;font-size:22px;line-height:1}
.cvt-n small{display:block;font-size:10px;font-weight:800;color:var(--muted)}
.cvt-coin{width:15px;height:15px;flex:none}
.cvt-want{margin:4px 4px 16px;color:var(--muted);font-weight:700;font-size:13px}
.cvt-leave{margin-top:8px}
`))};

  CVX.market=(box,info,done)=>{
    const place=info.stop&&info.stop.n||'Makkah',mk=M[place],cv=info.cv;
    cv.cargo=cv.cargo||{};
    const carried=()=>Object.keys(cv.cargo).filter(id=>cv.cargo[id]>0&&G[id]);
    if(!mk||(!mk.s.length&&!carried().length)){done();return}
    cvtStyle();
    const d={};let left=false;
    const ids=()=>{const o=mk.s.slice();carried().forEach(id=>{if(!o.includes(id))o.push(id)});return o};
    const root=el('div','cvt');box.appendChild(root);
    const draw=()=>{
      const free=info.free(),c=S.city.coins;
      const title=place==='Makkah'?'Makkah market':'Market of '+place;
      const wantNames=mk.w.map(id=>G[id].n.toLowerCase());
      let h=`<h3 class="cvh">${title}</h3>
        <p class="mlead">${mk.s.length?'Buy what is made here, and sell what people here want.':'Nothing is made here, but you can sell what you carry.'}</p>
        <div class="cvt-room${free>0?'':' full'}"><i></i>${free>0?`Room for ${free} more`:'The camels are full'}</div>`;
      ids().forEach(id=>{
        const g=G[id],n=cv.cargo[id]|0,pr=cvtPrice(id,place,d[id]),sellsHere=mk.s.includes(id),wanted=mk.w.includes(id);
        const wantIn=cvtWantedIn(id).filter(k=>k!==place).slice(0,3);
        h+=`<div class="cvt-card"><div class="cvt-top">${cvtIcon(id)}<div class="cvt-tx">
          <div class="cvt-nm">${g.n}${wanted?'<span class="cvt-tag">Wanted here</span>':''}</div>
          <p class="cvt-from">${g.from}</p>
          ${n&&wantIn.length?`<p class="cvt-hint">Sells well in: ${wantIn.join(', ')}</p>`:''}
        </div></div><div class="cvt-act">
          <button data-cvt-sell="${id}" class="${n?'':'dim'}" aria-label="Sell one ${g.n} for ${pr.sell} coins"><b>−</b>Sell ${coinSvg}${fmt(pr.sell)}</button>
          <div class="cvt-n">${n}<small>you have</small></div>
          ${sellsHere?`<button data-cvt-buy="${id}" class="buy${free>0&&c>=pr.buy?'':' dim'}" aria-label="Buy one ${g.n} for ${pr.buy} coins"><b>+</b>Buy ${coinSvg}${fmt(pr.buy)}</button>`:'<div class="cvt-none">Not sold here</div>'}
        </div></div>`;
      });
      if(wantNames.length)h+=`<p class="cvt-want">People here want: ${wantNames.join(', ')}.</p>`;
      h+=`<button class="btn cvt-leave" data-cvt-leave="1">Leave the market</button>`;
      root.innerHTML=h;
    };
    root.addEventListener('click',e=>{
      if(left)return;
      const t=e.target.closest('button');if(!t||!root.contains(t))return;
      const ds=t.dataset,c=S.city;
      if(ds.cvtLeave){left=true;cvtSfx('pick');done();return}
      if(ds.cvtBuy){const id=ds.cvtBuy,pr=cvtPrice(id,place,d[id]);
        if(info.free()<=0||c.coins<pr.buy){cvtSfx('nope');draw();return}
        c.coins-=pr.buy;cv.cargo[id]=(cv.cargo[id]|0)+1;d[id]=(d[id]|0)+1;
      }else if(ds.cvtSell){const id=ds.cvtSell,pr=cvtPrice(id,place,d[id]);
        if(!(cv.cargo[id]>0)){cvtSfx('nope');return}
        c.coins+=pr.sell;cv.cargo[id]--;if(!cv.cargo[id])delete cv.cargo[id];d[id]=(d[id]|0)-1;
      }else return;
      cvtSfx('coin');cvtCoins();draw();
    });
    draw();cvtCoins();
  };

  CVX.home=cv=>{
    const cg=cv&&cv.cargo||{},ids=Object.keys(cg).filter(id=>cg[id]>0&&G[id]);
    if(!ids.length)return null;
    let coins=0;const parts=[];
    ids.forEach(id=>{const n=cg[id];
      for(let k=0;k<n;k++)coins+=cvtPrice(id,'Makkah',-k).sell;   // each one sold lowers the price a little
      parts.push(n+' '+G[id].u[n===1?0:1]);
    });
    cv.cargo={};
    const list=parts.length>1?parts.slice(0,-1).join(', ')+' and '+parts[parts.length-1]:parts[0];
    return {coins,text:`You sold ${list} in Makkah for ${fmt(coins)} coins.`};
  };
})();
