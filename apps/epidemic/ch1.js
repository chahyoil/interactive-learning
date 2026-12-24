"use strict";
/* ═════════ 1장 병이 퍼지는 길 ═════════ */

{ // ───── 1장 전용 부품 (최대 3개, 이름은 epidemic1로 시작)
  const q=v=>v.toFixed(1), pt=(x,y,z)=>P(x,y,z).map(q).join(" ");

  // 병원체: kind = virus | bacteria | fungi | parasite, sc = 크기 배율
  ART.epidemic1Microbe=(w,d,h,o)=>{
    const k=o.kind||"virus", sc=o.sc||1, cx=w/2, cy=d/2, cz=h*.52;
    const def={virus:"bad",bacteria:"acc",fungi:"sun",parasite:"violet"}[k]||"acc";
    const m=MAT[o.m||def]||MAT.acc, [ax,ay]=P(cx,cy,cz), r=Math.min(w,d)*.28*sc;
    let s=disc(cx,cy,0,Math.max(8,r*1.05),"rgba(20,30,50,.18)",NOL);
    if(k==="virus"){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, x1=ax+Math.cos(a)*r*.85, y1=ay+Math.sin(a)*r*.85;
        const x2=ax+Math.cos(a)*r*1.42, y2=ay+Math.sin(a)*r*1.42;
        s+=`<path class="i" d="M${q(x1)} ${q(y1)}L${q(x2)} ${q(y2)}" style="stroke:${m[2]};stroke-width:${q(2.8*sc)}"/>`
          +`<circle cx="${q(x2)}" cy="${q(y2)}" r="${q(3.2*sc)}" style="fill:${m[0]}"/>`;
      }
      s+=`<circle cx="${q(ax)}" cy="${q(ay)}" r="${q(r)}" style="fill:${m[1]}"/>`
        +`<circle class="n" cx="${q(ax-r*.28)}" cy="${q(ay-r*.28)}" r="${q(r*.36)}" style="fill:${m[0]};opacity:.75"/>`
        +`<circle class="n" cx="${q(ax+r*.25)}" cy="${q(ay+r*.2)}" r="${q(r*.18)}" style="fill:${m[2]};opacity:.55"/>`;
    } else if(k==="bacteria"){
      const L=r*1.45, R=r*.68;
      s+=`<path class="i" d="M${q(ax+L*.75)} ${q(ay-R*.3)}q${q(R*.7)} ${q(-R*.5)} ${q(R*1.1)} ${q(R*.15)}t${q(R*.9)} ${q(-R*.2)}" style="fill:none;stroke:${m[2]};stroke-width:${q(2*sc)}"/>`
        +`<path class="i" d="M${q(ax+L*.75)} ${q(ay+R*.25)}q${q(R*.7)} ${q(R*.45)} ${q(R*1.05)} ${q(-R*.1)}t${q(R*.85)} ${q(R*.25)}" style="fill:none;stroke:${m[2]};stroke-width:${q(2*sc)}"/>`
        +`<g transform="translate(${q(ax)} ${q(ay)}) rotate(-18)">`
        +`<rect x="${q(-L)}" y="${q(-R)}" width="${q(L*2)}" height="${q(R*2)}" rx="${q(R)}" style="fill:${m[1]}"/>`
        +`<rect class="n" x="${q(-L*.75)}" y="${q(-R*.68)}" width="${q(L*1.5)}" height="${q(R*.55)}" rx="${q(R*.28)}" style="fill:${m[0]};opacity:.65"/>`
        +`<ellipse class="i" cx="0" cy="${q(R*.1)}" rx="${q(L*.48)}" ry="${q(R*.34)}" style="fill:none;stroke:${m[2]};stroke-width:${q(1.6*sc)}"/>`
        +`</g>`;
    } else if(k==="fungi"){
      const r1=r*.88, r2=r*.56;
      s+=`<path class="i" d="M${q(ax)} ${q(ay+r*1.05)}V${q(ay-r*.1)}" style="stroke:${m[2]};stroke-width:${q(4.5*sc)}"/>`
        +`<ellipse cx="${q(ax)}" cy="${q(ay-r*.15)}" rx="${q(r*1.25)}" ry="${q(r*.68)}" style="fill:${m[1]}"/>`
        +`<ellipse class="n" cx="${q(ax-r*.2)}" cy="${q(ay-r*.34)}" rx="${q(r*.65)}" ry="${q(r*.28)}" style="fill:${m[0]};opacity:.75"/>`
        +`<circle cx="${q(ax-r*.95)}" cy="${q(ay+r*.45)}" r="${q(r2)}" style="fill:${m[0]}"/>`
        +`<circle cx="${q(ax+r*.95)}" cy="${q(ay+r*.35)}" r="${q(r2*.82)}" style="fill:${m[1]}"/>`
        +`<circle class="n" cx="${q(ax+r*.35)}" cy="${q(ay-r*.22)}" r="${q(r1*.18)}" style="fill:#fff;opacity:.75"/>`
        +`<circle class="n" cx="${q(ax-r*.35)}" cy="${q(ay-r*.05)}" r="${q(r1*.15)}" style="fill:#fff;opacity:.7"/>`;
    } else {
      const rx=r*1.32, ry=r*.88;
      s+=`<path class="i" d="M${q(ax+rx*.85)} ${q(ay+ry*.1)}q${q(r*.7)} ${q(r*.3)} ${q(r*1.1)} ${q(-r*.3)}" style="fill:none;stroke:${m[2]};stroke-width:${q(2.6*sc)}"/>`
        +`<g transform="translate(${q(ax)} ${q(ay)}) rotate(12)">`
        +`<ellipse cx="0" cy="0" rx="${q(rx)}" ry="${q(ry)}" style="fill:${m[1]}"/>`
        +`<ellipse class="n" cx="${q(-rx*.2)}" cy="${q(-ry*.28)}" rx="${q(rx*.6)}" ry="${q(ry*.32)}" style="fill:${m[0]};opacity:.7"/>`
        +`<circle cx="${q(-rx*.18)}" cy="${q(ry*.05)}" r="${q(ry*.36)}" style="fill:${m[2]}"/>`
        +`<circle class="n" cx="${q(rx*.38)}" cy="${q(ry*.15)}" r="${q(ry*.18)}" style="fill:${m[0]}"/>`
        +`<circle class="n" cx="${q(rx*.24)}" cy="${q(-ry*.22)}" r="${q(ry*.14)}" style="fill:#fff;opacity:.7"/>`
        +`</g>`;
    }
    if(o.good) s+=ico("check","S",cx,cy,cz+r*1.25,16*sc,"#1f5533",3);
    return s;
  };
  SIZE.epidemic1Microbe=[74,74,74];

  // 감염의 사슬 고리: cut=1이면 고리가 끊어져 벌어져요, badge=짧은 글자
  ART.epidemic1Link=(w,d,h,o)=>{
    const m=MAT[o.m||(o.cut?"off":"acc")]||MAT.acc, cy=d/2, cz=h*.52;
    const [ax,ay]=P(w/2,cy,cz), rx=w*.38, ry=h*.34;
    let s=disc(w/2,cy,0,w*.34,"rgba(20,30,50,.15)",NOL);
    if(!o.cut){
      s+=`<ellipse cx="${q(ax)}" cy="${q(ay+5)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${m[2]}"/>`
        +`<ellipse cx="${q(ax)}" cy="${q(ay)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${m[1]}"/>`
        +`<ellipse class="n" cx="${q(ax)}" cy="${q(ay-3)}" rx="${q(rx*.82)}" ry="${q(ry*.72)}" style="fill:${m[0]};opacity:.55"/>`
        +`<ellipse cx="${q(ax)}" cy="${q(ay+1)}" rx="${q(rx*.52)}" ry="${q(ry*.44)}" style="fill:var(--stage)"/>`;
    } else {
      s+=`<g transform="translate(-7 -2) rotate(-14 ${q(ax)} ${q(ay)})">`
        +`<path d="M${q(ax-2)} ${q(ay-ry)}A${q(rx)} ${q(ry)} 0 1 0 ${q(ax-2)} ${q(ay+ry)}L${q(ax-2)} ${q(ay+ry*.48)}A${q(rx*.52)} ${q(ry*.48)} 0 1 1 ${q(ax-2)} ${q(ay-ry*.48)}Z" style="fill:${m[1]}"/>`
        +`</g><g transform="translate(7 2) rotate(14 ${q(ax)} ${q(ay)})">`
        +`<path d="M${q(ax+2)} ${q(ay-ry)}A${q(rx)} ${q(ry)} 0 1 1 ${q(ax+2)} ${q(ay+ry)}L${q(ax+2)} ${q(ay+ry*.48)}A${q(rx*.52)} ${q(ry*.48)} 0 1 0 ${q(ax+2)} ${q(ay-ry*.48)}Z" style="fill:${m[1]}"/>`
        +`</g>`
        +ico("x","S",w/2,cy,cz,26,"var(--bad)",3.8);
    }
    if(o.badge) s+=`<circle cx="${q(ax)}" cy="${q(ay-ry-2)}" r="11" style="fill:${o.cut?"var(--bad)":m[2]}"/>`
      +`<text class="w" x="${q(ax)}" y="${q(ay-ry-1.5)}" font-size="13" style="fill:#fff">${esc(o.badge)}</text>`;
    if(o.icon) s+=ico(o.icon,"S",w/2,cy,cz+ry+8,18,o.cut?"var(--bad)":"#fff",2.4);
    return s;
  };
  SIZE.epidemic1Link=[92,62,62];

  // 전파 모습 부품: mode = drop(큰 침방울) | aero(떠도는 알갱이) | vector(모기) | barrier(방어막/마스크)
  ART.epidemic1Spray=(w,d,h,o)=>{
    const md=o.mode||"drop", cy=d/2, m=MAT[o.m||"acc"]||MAT.acc;
    let s="";
    if(md==="drop"){
      const arc=[[w*.08,cy,h*.78],[w*.32,cy,h*.62],[w*.54,cy,h*.34],[w*.72,cy,8]];
      s+=line(arc,"rgba(79,130,210,.55)",2.2,'stroke-dasharray="4 5"');
      for(const [lx,ly,lz,rad] of [[w*.2,cy-6,h*.72,4.5],[w*.38,cy+5,h*.52,5.2],[w*.52,cy-4,h*.3,5.5],[w*.66,cy+4,12,4.8],[w*.76,cy,5,4]]){
        const [a,b]=P(lx,ly,lz);
        s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(rad)}" style="fill:#67a8e8"/>`;
      }
      s+=disc(w*.72,cy,0,16,"rgba(103,168,232,.35)",NOL);
    } else if(md==="aero"){
      const ptsA=[[w*.1,cy-12,h*.78],[w*.28,cy+10,h*.74],[w*.44,cy-8,h*.82],[w*.62,cy+12,h*.72],[w*.78,cy-6,h*.79],[w*.92,cy+6,h*.7],[w*.36,cy,h*.56],[w*.7,cy+2,h*.58],[w*.54,cy-14,h*.64]];
      s+=line([[w*.06,cy,h*.76],[w*.48,cy-8,h*.8],[w*.94,cy+4,h*.72]],"rgba(210,130,45,.45)",1.8,'stroke-dasharray="3 5"');
      s+=line([[w*.12,cy+8,h*.62],[w*.52,cy+10,h*.58],[w*.9,cy-4,h*.64]],"rgba(210,130,45,.35)",1.6,'stroke-dasharray="3 5"');
      for(const [lx,ly,lz] of ptsA){
        const [a,b]=P(lx,ly,lz);
        s+=`<circle cx="${q(a)}" cy="${q(b)}" r="3.2" style="fill:var(--sun)"/>`;
      }
    } else if(md==="vector"){
      const [a,b]=P(w/2,cy,h*.58);
      s+=disc(w/2,cy,0,16,"rgba(20,30,50,.18)",NOL)
        +`<ellipse cx="${q(a-10)}" cy="${q(b-13)}" rx="14" ry="6" transform="rotate(-28 ${q(a-10)} ${q(b-13)})" style="fill:rgba(210,235,255,.78)"/>`
        +`<ellipse cx="${q(a+6)}" cy="${q(b-14)}" rx="13" ry="5.5" transform="rotate(24 ${q(a+6)} ${q(b-14)})" style="fill:rgba(210,235,255,.72)"/>`
        +`<path class="i" d="M${q(a-14)} ${q(b+4)}L${q(a-22)} ${q(b+16)}M${q(a-4)} ${q(b+6)}L${q(a-8)} ${q(b+20)}M${q(a+6)} ${q(b+5)}L${q(a+12)} ${q(b+18)}M${q(a+12)} ${q(b+2)}L${q(a+24)} ${q(b+12)}" style="stroke:#23211d;stroke-width:1.8"/>`
        +`<ellipse cx="${q(a-8)}" cy="${q(b+2)}" rx="13" ry="5" transform="rotate(-14 ${q(a-8)} ${q(b+2)})" style="fill:#4b5563"/>`
        +`<circle cx="${q(a+8)}" cy="${q(b-1)}" r="5" style="fill:#374151"/>`
        +`<path class="i" d="M${q(a+12)} ${q(b)}L${q(a+25)} ${q(b+4)}" style="stroke:#b4412f;stroke-width:2.2"/>`;
    } else {
      const bw=16, bd=d*.86, bh=h*.88;
      s+=cube(w/2-bw/2,(d-bd)/2,0,bw,bd,bh,MAT[o.m||"green"])
        +onR((d-bd)/2+6,bh*.14,bd-12,bh*.72,w/2+bw/2,"rgba(255,255,255,.32)")
        +ico(o.icon||"shield","R",w/2+bw/2,d/2,bh*.52,Math.min(bd,bh)*.56,"#fff",2.4);
    }
    return s;
  };
  SIZE.epidemic1Spray=[110,74,84];
}

/* ═════════ 1-1. 병을 일으키는 것들 ═════════ */
const PATHOGEN=(()=>{
  const KINDS=[
    {k:"virus",nm:"바이러스",m:"bad",sz:"약 0.1㎛",cell:"세포 없음",host:"남의 세포에 들어가야 늘어나요.",ex:"감기·독감 원인"},
    {k:"bacteria",nm:"세균",m:"acc",sz:"약 1~5㎛",cell:"단세포(핵막 없음)",host:"먹이와 온도가 맞으면 스스로 둘로 나뉘어요.",ex:"결핵·일부 식중독"},
    {k:"fungi",nm:"곰팡이",m:"sun",sz:"약 5~10㎛",cell:"세포 있음(핵 있음)",host:"포자를 퍼뜨리며 습하고 따뜻한 곳에서 자라요.",ex:"무좀·곰팡이 감염"},
    {k:"parasite",nm:"기생충",m:"violet",sz:"수십 ㎛~수 cm",cell:"단세포~다세포",host:"다른 생물의 몸에 기대어 양분을 얻어 살아요.",ex:"말라리아·회충"}
  ];
  const GOOD=[
    ["장 속 유산균","소화를 돕고 장벽을 지켜 줘요. 나쁜 균이 들어와도 앉을 자리를 내주지 않아요.",1],
    ["피부 상재균","피부 겉면에 살며 약한 산성을 유지해 다른 병원체가 자라기 어렵게 막아 줘요.",1],
    ["식중독 세균","오염된 음식으로 들어와 장에서 독소를 만들면 배탈과 설사를 일으켜요.",0]
  ];
  const MATCH=[
    {ill:"감기",ans:0,hint:"코와 목 세포 안에서 빠르게 늘어나는 작은 입자예요."},
    {ill:"결핵",ans:1,hint:"스스로 분열하는 막대 모양 단세포가 일으켜요."},
    {ill:"무좀",ans:2,hint:"습한 발가락 사이에서 포자로 번지는 병원체예요."},
    {ill:"말라리아",ans:3,hint:"모기가 옮기는 단세포 기생충(원충)이 원인이에요."}
  ];
  const NAMES=[
    ["구균","‘구(공)’ 모양 세균이에요. 포도송이처럼 뭉치면 포도상구균이라고 불러요.","bacteria","acc"],
    ["간균","‘간(막대)’ 모양 세균이에요. 길쭉한 알약처럼 생겨서 붙은 이름이에요.","bacteria","teal"],
    ["코로나바이러스","겉면 돌기가 왕관(코로나)처럼 둘러져 있어서 붙은 이름이에요.","virus","bad"],
    ["아형(H1N1)","독감 바이러스 겉면의 두 단백질(H·N) 종류를 숫자로 적어 구분해요.","virus","violet"]
  ];
  return {
    id:"pathogen",title:"병을 일으키는 것들",sub:"눈에 보이지 않는 아주 작은 생명체와 입자들이 병을 일으켜요.",legend:EX,
    key:"병원체 세균 바이러스 곰팡이 기생충 상재균 구균 간균 크기 세포",
    init:()=>({step:0,ord:[],bio:0,good:0,mi:0,ma:[-1,-1,-1,-1],nm:0}),
    enter:S=>{ if(S.step===1&&S.ord.length===4) S.ord=[]; },
    acts:{
      put:(S,v)=>{ const i=+v; if(S.ord.includes(i)||S.ord.length>=4) return; S.ord=[...S.ord,i]; },
      clrOrd:S=>{ S.ord=[]; },
      pickM:(S,v)=>{ const a=[...S.ma]; a[S.mi]=+v; S.ma=a; },
      clrM:S=>{ S.ma=[-1,-1,-1,-1]; S.mi=0; }
    },
    goals:[["네 가지 병원체 알기",0],["크기 순서대로 세우기",1],["세포 유무와 사는 법",2],["이로운 균의 역할",3],["병과 원인 짝짓기",4],["이름 속 모양 힌트",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주요 병원체","4가지",0]];
      if(s===1){ const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i); return [["놓은 개수",`${S.ord.length} / 4`,0],["순서",S.ord.length<4?"놓는 중":ok?"맞았어요!":"다시 확인",ok?1:0]]; }
      if(s===2) return [["고른 병원체",KINDS[S.bio].nm,0],["세포",KINDS[S.bio].cell,1]];
      if(s===3) return [["고른 미생물",GOOD[S.good][0],0],["우리 몸에",GOOD[S.good][2]?"이로워요":"병을 일으켜요",1]];
      if(s===4){ const n=S.ma.filter((v,i)=>v===MATCH[i].ans).length; return [["맞힌 짝",`${n} / 4`,1]]; }
      if(s===5) return [["이름",NAMES[S.nm][0],1]];
      return [["다음 주제","병이 건너가는 길",0]];
    },
    steps:[
      {n:"네 가지",k:"개념",h:"눈에 안 보이는 네 가지 병원체",
       b:`<p>집 안에 몰래 들어오는 불청객도 종류가 제각각이에요. 몸에 들어와 병을 일으키는 아주 작은 존재를 통틀어 <b>병원체</b>라고 해요.</p><p>대표적인 병원체로 <b>바이러스</b>, <b>세균</b>, <b>곰팡이</b>, <b>기생충</b> 네 가지가 있어요.</p>`,
       r:`크기도, 생김새도, 살아가는 방식도 서로 달라서 막는 방법도 달라져요.`,
       scene:()=>{
         const base=part("pad","lab",0,0,{w:580,d:150,h:10});
         const B=KINDS.map((t,i)=>part("epidemic1Microbe","m"+i,-225+i*150,0,{kind:t.k,m:t.m,sc:[.75,.95,1.05,1.15][i],delay:i*70}));
         const L=B.map((b,i)=>i%2?under(b,KINDS[i].nm,{tone:"sun"}):above(b,KINDS[i].nm));
         return {B:[base,...B],L,V:[[-260,0,0],[260,0,100]]};
       }},
      {n:"크기 순서",k:"직접 해보기",h:"작은 것부터 큰 것까지 줄 세워요",
       b:`<p>병원체는 크기 차이가 커요. <b>가장 작은 것부터</b> 차례로 눌러 줄 세워 보세요.</p>`,
       c:S=>{
         const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i);
         const showOrd=S.ord.length?S.ord.map(i=>KINDS[i].nm).join(" → "):"비어 있음";
         return ctl(`<div class="lb">작은 것부터 차례로 누르세요</div><div class="picks">${[1,3,0,2].map(i=>`<button type="button" data-run="put" data-text="${i}" aria-pressed="${S.ord.includes(i)}">${KINDS[i].nm}</button>`).join("")}</div>`+GAP+act("clrOrd","다시 놓기",1))
           +`<p>순서: <b>${showOrd}</b><br>${S.ord.length<4?"네 가지를 모두 놓으면 크기를 비교해요.":ok?"정확해요! <b>바이러스 → 세균 → 곰팡이 → 기생충</b> 순이에요.":"조금 달라요. 바이러스가 가장 작고 기생충이 가장 커요."}</p>`;
       },
       r:`바이러스와 세균은 10배 넘게 차이 나고, 기생충 중엔 맨눈으로 보이는 것도 있어요.`,
       scene:S=>{
         const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i);
         const B=[], L=[];
         seq(4,i=>{
           const x=-225+i*150, picked=S.ord[i];
           const barH=picked!==undefined?[26,64,104,148][picked]:16;
           const bar=part("bar","sb"+i,x,40,{w:70,d:62,h:barH,m:picked===undefined?"steel":ok?"green":picked===i?"acc":"bad",grow:1});
           B.push(bar);
           if(picked!==undefined){
             const mc=part("epidemic1Microbe","m"+picked,x,-60,{kind:KINDS[picked].k,m:KINDS[picked].m,sc:[.6,.85,1.02,1.18][picked]});
             B.push(mc);
             L.push(above(mc,`${i+1}. ${KINDS[picked].nm}`,{tone:ok?"ok":picked===i?"sun":"bad"}));
             L.push(under(bar,KINDS[picked].sz));
           } else {
             L.push(under(bar,`${i+1}번째`));
           }
         });
         return {B,L,V:[[-240,-80,0],[240,60,165]]};
       }},
      {n:"세포 유무",k:"직접 해보기",h:"혼자 살아가는 방식이 달라요",
       b:`<p>세균과 곰팡이는 스스로 <b>세포</b>를 갖고 있지만, 바이러스는 세포가 없어요. 하나씩 골라 차이를 보세요.</p>`,
       c:S=>{
         const t=KINDS[S.bio];
         return ctl(picks("병원체 고르기","bio",KINDS.map(x=>x.nm),S.bio))
           +`<p><b>${t.nm}</b> (${t.cell}): ${t.host}</p>`;
       },
       r:`항생제는 세균의 세포벽 등을 공격하는 약이라, 세포가 없는 바이러스에는 듣지 않아요.`,
       scene:S=>{
         const t=KINDS[S.bio], needHost=S.bio===0||S.bio===3;
         const mc=part("epidemic1Microbe","m0",-170,0,{kind:t.k,m:t.m,sc:1.15});
         const cell=part("chip","host",150,0,{w:116,d:106,h:36,m:needHost?"sun":"green",icon:needHost?"lock":"bolt"});
         const B=[mc,cell], L=[above(mc,`${t.nm} · ${t.cell}`,{tone:"sun"}),under(cell,needHost?"남의 세포(숙주) 필요":"스스로 늘어나요",{tone:needHost?"bad":"ok"})];
         if(!needHost){
           const mc2=part("epidemic1Microbe","m1",150,-115,{kind:t.k,m:t.m,sc:.82});
           B.push(mc2);
         }
         const W=[{...link(mc,cell),flow:go2(1.4,needHost?"bad":"green"),arrow:1}];
         return {B,L,W,V:[[-210,-120,0],[210,70,110]]};
       }},
      {n:"이로운 균",k:"직접 해보기",h:"모두 병을 일으키지는 않아요",
       b:`<p>세균이라고 해서 다 나쁜 건 아니에요. 우리 몸의 장과 피부에는 함께 살아가는 <b>상재균</b>이 아주 많아요.</p>`,
       c:S=>ctl(picks("미생물 고르기","good",GOOD.map(g=>g[0]),S.good))+`<p>${GOOD[S.good][1]}</p>`,
       r:`몸속 이로운 균은 소화를 돕고 빈자리를 채워 해로운 병원체가 자리 잡지 못하게 막아 줘요.`,
       scene:S=>{
         const isGood=GOOD[S.good][2];
         const body=part("pad","gut",0,20,{w:360,d:160,h:10,m:isGood?"pad":"bad"});
         const f1=part("epidemic1Microbe","g1",-110,15,{kind:"bacteria",m:"green",sc:.88,good:1});
         const f2=part("epidemic1Microbe","g2",20,25,{kind:"bacteria",m:"green",sc:.88,good:1});
         const intr=part("epidemic1Microbe","badm",isGood?240:120,isGood?-90:20,{kind:"bacteria",m:"bad",sc:.95});
         const B=[body,f1,f2,intr];
         const L=[under(body,isGood?"장·피부 방어선 튼튼":"나쁜 균이 자리 잡음",{tone:isGood?"ok":"bad"}),above(f1,"이로운 상재균",{tone:"ok"}),above(intr,isGood?"들어올 틈 없음":"식중독 세균",{tone:"bad"})];
         const W=[{...link(intr,f2),tone:isGood?"cut":"bad",arrow:!isGood}];
         return {B,L,W,V:[[-200,-110,0],[260,110,100]]};
       }},
      {n:"원인 짝짓기",k:"직접 해보기",h:"같은 병이라도 원인이 달라요",
       b:`<p>네 가지 병의 원인이 되는 병원체를 짝지어 보세요.</p>`,
       c:S=>{
         const curM=MATCH[S.mi], pick=S.ma[S.mi], right=pick===curM.ans;
         return ctl(
           `<div class="lb">병 고르기</div><div class="picks">${MATCH.map((m,i)=>`<button type="button" data-set="mi" data-val="${i}" aria-pressed="${i===S.mi}">${m.ill}${S.ma[i]===m.ans?" ✓":""}</button>`).join("")}</div>`
           +`<div class="lb">어느 병원체일까요?</div><div class="picks">${KINDS.map((k,i)=>`<button type="button" data-run="pickM" data-text="${i}" aria-pressed="${pick===i}">${k.nm}</button>`).join("")}</div>`
         )+`<p>${pick<0?"아래에서 원인 병원체를 골라 보세요.":right?`맞아요! ${curM.hint}`:`아쉬워요. ${curM.hint}`}</p>`;
       },
       r:`폐렴이나 설사처럼 비슷한 증상도 원인이 세균·바이러스로 달라 검사가 필요해요.`,
       scene:S=>{
         const curM=MATCH[S.mi], pick=S.ma[S.mi], right=pick===curM.ans;
         const card=part("doc","ill",-170,0,{w:76,d:28,h:92,m:"white"});
         const shown=pick>=0?pick:curM.ans;
         const mc=part("epidemic1Microbe","mc",150,0,{kind:KINDS[shown].k,m:pick<0?"off":right?"green":"bad",sc:1.1});
         const L=[above(card,curM.ill,{tone:"sun"}),under(mc,pick<0?"원인을 골라 보세요":right?`정답: ${KINDS[pick].nm}`:`${KINDS[pick].nm}은 달라요`,{tone:pick<0?"mute":right?"ok":"bad"})];
         const W=[{...link(card,mc),tone:pick<0?"road":right?"acc":"cut",flow:right?go2(1.4,"green"):null}];
         return {B:[card,mc],L,W,V:[[-210,0,0],[210,0,100]]};
       }},
      {n:"이름 읽기",k:"직접 해보기",h:"병원체 이름에는 생김새 힌트가 있어요",
       b:`<p>어려워 보이는 병원체 이름도 뜯어보면 <b>모양이나 특징</b>을 그대로 적은 경우가 많아요.</p>`,
       c:S=>ctl(picks("이름 고르기","nm",NAMES.map(x=>x[0]),S.nm))+`<p><b>${NAMES[S.nm][0]}</b>: ${NAMES[S.nm][1]}</p>`,
       r:`모양·발견 장소·표면 특징을 이름으로 붙여 두면 연구자들이 서로 헷갈리지 않고 소통할 수 있어요.`,
       scene:S=>{
         const [title,,kd,col]=NAMES[S.nm];
         const B=[], L=[];
         if(S.nm===0){
           const p=part("pad","pl",0,0,{w:240,d:160,h:10});
           B.push(p);
           for(let i=0;i<3;i++) B.push(part("epidemic1Microbe","sp"+i,-65+i*65,i%2?-25:25,{kind:"virus",m:"acc",sc:.72}));
           L.push(above(B[2],"둥근 공 모양이 모인 구균",{tone:"sun"}));
         } else {
           const mc=part("epidemic1Microbe","nm0",0,0,{kind:kd,m:col,sc:1.3});
           const mon=part("monitor","sc0",-210,0,{icon:"search",text:S.nm===3?"H1N1":undefined,fs:22});
           B.push(mon,mc);
           L.push(under(mon,"현미경 관찰"),above(mc,title,{tone:"sun"}));
         }
         return {B,L,V:[[-230,0,0],[160,0,110]]};
       }},
      {n:"몸속에서는",k:"개념",h:"몸에 들어온 뒤의 싸움과 다음 이야기",
       b:`<p>병원체가 몸에 들어오면 우리 몸의 면역 세포가 맞서 싸워요. 몸속에서 감기와 열이 나고 면역 세포가 싸우는 이야기는 <b>몸속 탐험(body)</b> 앱의 ‘감기와 열’에서 자세히 볼 수 있어요.</p><p>이제 이 앱에서는 병원체가 <b>사람에서 사람으로 어떻게 퍼지는지</b> 따라가 볼게요.</p>`,
       scene:()=>{
         const mc=part("epidemic1Microbe","m0",-240,0,{kind:"virus",m:"bad",sc:.95});
         const p1=part("person","p1",-40,0,{h:64,m:"acc"});
         const sh=part("epidemic1Spray","sh",60,-70,{mode:"barrier",m:"green",w:60,d:54,h:60});
         const cr=part("crowd","cr",220,0,{n:6,w:140,d:110});
         return {B:[mc,p1,sh,cr],L:[under(mc,"병원체"),above(p1,"몸속 면역(body 앱)"),under(cr,"사람들 사이로 전파",{tone:"sun"})],W:[{...link(mc,p1),flow:go2(1.5,"bad",1)},{...link(p1,cr),flow:go2(1.8,"sun",2)}],V:[[-260,-80,0],[260,80,100]]};
       }}
    ]
  };
})();

/* ═════════ 1-2. 병이 건너가는 길 ═════════ */
const ROUTE_=(()=>{
  const DROP_INFO=[
    ["큰 침방울(비말)","무거워서 보통 1~2m 안에서 바닥으로 뚝 떨어져요. 가까이 마주 보고 대화할 때 주로 닿아요."],
    ["작은 알갱이(에어로졸)","아주 가벼워 공기 중에 오래 떠돌아요. 창문이 닫힌 방에서는 멀리 있는 사람에게도 닿을 수 있어요."]
  ];
  const CONTACT=[
    ["직접 닿기","악수나 포옹처럼 아픈 사람과 살이 바로 닿을 때 병원체가 옮겨 가요."],
    ["물건 거치기","문손잡이·휴대폰에 묻은 병원체가 다른 사람의 손으로, 다시 눈·코·입으로 들어가요."],
    ["손 씻기 뒤","비누와 물로 손을 씻으면 손에 묻은 병원체가 씻겨 나가 다음 사람에게 가지 않아요."]
  ];
  const RMATCH=[
    {ill:"독감",ans:0,why:"기침과 재채기 때 나오는 침방울로 주로 퍼져요."},
    {ill:"콜레라",ans:1,why:"병원체가 섞인 오염된 물을 마실 때 주로 옮아요."},
    {ill:"말라리아",ans:2,why:"사람끼리 바로 옮지 않고 모기가 피를 빨 때 옮겨요."},
    {ill:"유행성 눈병",ans:3,why:"눈을 비빈 손이나 함께 쓴 수건을 거쳐 잘 옮아요."}
  ];
  const RNAMES=["침방울(비말)","오염된 물","모기(매개체)","손·물건 접촉"];
  // 거리(m)와 시간(분)에 따른 단순 상대 위험 (1m, 15분 = 1.0배 기준)
  const risk=(d,t)=>(1.3/(d*d+0.3))*(t/15);
  return {
    id:"route",title:"병이 건너가는 길",sub:"병원체는 침방울, 손, 물, 모기 등 저마다 다른 길로 옮겨 다녀요.",legend:EX,
    key:"전파 경로 비말 에어로졸 공기 접촉 수인성 매개체 수직 전파 거리 시간",
    init:()=>({step:0,air:0,ct:0,net:0,ri:0,ra:[-1,-1,-1,-1],dist:10,mins:15}),
    acts:{
      pickR:(S,v)=>{ const a=[...S.ra]; a[S.ri]=+v; S.ra=a; }
    },
    goals:[["침방울과 작은 알갱이 차이",0],["손과 물건을 거치는 접촉",1],["물·음식과 매개체",2],["엄마에서 아기로",4],["병마다 주된 길 짝짓기",5],["거리와 시간에 따른 위험",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 입자",S.air?"에어로졸":"비말",0],["멀리 있는 사람",S.air?"닿을 수 있어요":"거의 안전",1]];
      if(s===1) return [["상태",CONTACT[S.ct][0],0],["옮겨 감",S.ct===2?"막았어요":"옮겨 갈 수 있어요",1]];
      if(s===2) return [["전파 경로","물과 음식",0]];
      if(s===3) return [["모기장",S.net?"사용":"없음",0],["전파",S.net?"차단":"모기가 옮김",1]];
      if(s===4) return [["전파 경로","수직 전파",0]];
      if(s===5){ const n=S.ra.filter((v,i)=>v===RMATCH[i].ans).length; return [["맞힌 짝",`${n} / 4`,1]]; }
      const d=S.dist/10, rk=risk(d,S.mins);
      return [["거리",d.toFixed(1)+"m",0],["시간",S.mins+"분",0],["상대 위험",rk.toFixed(1)+"배",1]];
    },
    steps:[
      {n:"방울과 공기",k:"직접 해보기",h:"큰 방울은 떨어지고, 작은 알갱이는 떠요",
       b:`<p>물뿌리개에서 나온 큰 물방울은 발앞에 떨어지지만, 안개처럼 고운 입자는 한참 떠돌아요. 기침할 때 나오는 <b>비말</b>과 <b>에어로졸</b>도 그래요.</p>`,
       c:S=>ctl(picks("입자 크기","air",["큰 침방울(비말)","작은 알갱이(에어로졸)"],S.air))+`<p>${DROP_INFO[S.air][1]}</p>`,
       r:`닫힌 실내에서 오래 머물면 작은 알갱이가 쌓여요. 창문을 열어 환기하는 일이 중요한 까닭이에요.`,
       scene:S=>{
         const p0=part("person","src",-250,0,{h:64,m:"bad"});
         const sp=part("epidemic1Spray","sp",-105,0,{mode:S.air?"aero":"drop",w:140,d:74,h:84});
         const p1=part("person","near",50,0,{h:60,m:"bad"});
         const p2=part("person","far",230,0,{h:60,m:S.air?"bad":"green"});
         const L=[under(p0,"기침한 사람"),above(sp,S.air?"공기 중 오래 떠돎":"1~2m 안에서 떨어짐",{tone:"sun"}),under(p1,"1m 거리"),above(p2,S.air?"3m도 노출":"3m는 안전",{tone:S.air?"bad":"ok"})];
         const W=[{...link(p0,p1),flow:go2(1.4,"bad",1)},...(S.air?[{...link(p1,p2),flow:go2(1.8,"sun",1)}]:[])];
         return {B:[p0,sp,p1,p2],L,W,V:[[-260,0,0],[260,0,100]]};
       }},
      {n:"손과 물건",k:"직접 해보기",h:"손과 물건을 거쳐 눈·코·입으로 가요",
       b:`<p>기침을 가린 손으로 문손잡이를 잡으면 병원체가 남아요. 이렇게 닿아서 옮기는 길을 <b>접촉 전파</b>라고 해요.</p>`,
       c:S=>ctl(picks("상황 고르기","ct",CONTACT.map(x=>x[0]),S.ct))+`<p>${CONTACT[S.ct][1]}</p>`,
       r:`눈·코·입을 만지기 전과 외출 뒤에 비누로 손을 씻으면 간접 접촉 고리를 쉽게 끊을 수 있어요.`,
       scene:S=>{
         const a=part("person","a",-220,0,{h:62,m:"bad"});
         const b=part("person","b",220,0,{h:62,m:S.ct===2?"green":"bad"});
         const mid=S.ct===0?null:S.ct===1?part("phone","obj",0,0,{icon:"bolt",c:"var(--bad)"}):part("epidemic1Spray","bar",0,0,{mode:"barrier",m:"green",icon:"check",w:70,d:66,h:78});
         const B=mid?[a,mid,b]:[a,b];
         const L=[under(a,"감염자"),...(mid?[above(mid,S.ct===1?"물건 표면에 남음":"비누로 씻어 냄",{tone:S.ct===1?"bad":"ok"})]:[]),under(b,S.ct===2?"안전해요":"감염 위험",{tone:S.ct===2?"ok":"bad"})];
         const W=mid?[{...link(a,mid),flow:go2(1.4,"bad",1)},{...link(mid,b),tone:S.ct===2?"cut":"road",flow:S.ct===2?null:go2(1.4,"bad",1)}]:[{...link(a,b),flow:go2(1.2,"bad",2)}];
         return {B,L,W,V:[[-240,0,0],[240,0,100]]};
       }},
      {n:"물과 음식",k:"개념",h:"오염된 물과 음식으로 여럿이 함께 걸려요",
       b:`<p>마을 우물 하나가 오염되면 그 물을 마신 집들이 한꺼번에 탈이 나요. 이렇게 물과 음식을 타고 퍼지는 길을 <b>수인성·식품 매개 전파</b>라고 해요.</p><p>여러 사람이 같은 물이나 음식을 나누어 먹을 때 한꺼번에 환자가 늘어나요.</p>`,
       r:`깨끗한 상하수도, 물 끓여 마시기, 음식 충분히 익히기가 이 길을 막는 가장 확실한 방법이에요.`,
       scene:()=>{
         const water=part("bucket","wtr",-170,0,{n:6,max:10,w:88,d:88,h:104});
         const ps=[-1,0,1].map(i=>part("person","p"+i,170,i*125,{h:58,m:"bad"}));
         const L=[above(water,"오염된 물·음식",{tone:"bad"}),...ps.map((p,i)=>under(p,`주민 ${i+1}`))];
         const W=ps.map(p=>({...link(water,p,{at:0}),flow:go2(1.6,"bad",1)}));
         return {B:[water,...ps],L,W,V:[[-200,-150,0],[220,160,110]]};
       }},
      {n:"매개체",k:"직접 해보기",h:"모기와 진드기가 병원체를 실어 날라요",
       b:`<p>어떤 병은 사람끼리 바로 옮지 않고, 모기나 진드기 같은 동물이 대신 옮겨 줘요. 이런 동물을 <b>매개체</b>라고 해요.</p>`,
       c:S=>ctl(picks("방어 방법","net",["그대로 두기","모기장·방충망 쓰기"],S.net))+`<p>${S.net?"모기장이 모기의 접근을 막아 병원체가 건너오지 못해요.":"모기가 감염된 사람을 문 뒤 다른 사람을 물면서 병원체를 옮겨요."}</p>`,
       r:`고인 물을 없애 모기가 번식할 곳을 줄이는 일도 중요한 공중보건 대책이에요.`,
       scene:S=>{
         const a=part("person","a",-230,0,{h:62,m:"bad"});
         const bug=part("epidemic1Spray","bug",-20,0,{mode:"vector",w:100,d:74,h:84});
         const b=part("person","b",230,0,{h:62,m:S.net?"green":"bad"});
         const B=[a,bug,b], L=[under(a,"감염자"),above(bug,"매개체(모기)",{tone:"sun"}),under(b,S.net?"모기장으로 보호":"물려서 감염",{tone:S.net?"ok":"bad"})];
         const W=[{...link(a,bug),flow:go2(1.5,"bad",1)},{...link(bug,b),tone:S.net?"cut":"road",flow:S.net?null:go2(1.5,"bad",1)}];
         if(S.net){ const sh=part("epidemic1Spray","sh",120,0,{mode:"barrier",m:"green",w:60,d:72,h:78}); B.push(sh); }
         return {B,L,W,V:[[-250,0,0],[250,0,100]]};
       }},
      {n:"엄마와 아기",k:"개념",h:"어머니에서 아기로 이어지기도 해요",
       b:`<p>임신 중 태반을 통하거나, 출산과 수유 과정에서 어머니에서 아기로 병원체가 전해지는 길을 <b>수직 전파</b>라고 해요.</p><p>일반 사람들 사이에서 옆으로 퍼지는 ‘수평 전파’와 구별해서 불러요.</p>`,
       r:`임신 중 미리 검사하고 의료진과 예방 조치를 상의하면 아기에게 옮겨 갈 위험을 크게 낮출 수 있어요.`,
       scene:()=>{
         const pad=part("pad","pd",0,0,{w:360,d:150,h:10});
         const mom=part("person","mom",-110,0,{h:74,m:"acc"});
         const baby=part("person","baby",95,0,{w:28,d:28,h:40,m:"sun"});
         const sh=part("safe","sh",230,0,{icon:"shield",m:"green",w:66,d:58,h:66});
         return {B:[pad,mom,baby,sh],L:[above(mom,"어머니"),under(baby,"아기 (수직 전파)",{tone:"sun"}),above(sh,"산전 검사·예방",{tone:"ok"})],W:[{...link(mom,baby),arrow:1,flow:go2(1.8,"sun",1)},link(baby,sh)],V:[[-180,0,0],[260,0,90]]};
       }},
      {n:"길 짝짓기",k:"직접 해보기",h:"병마다 주로 타는 길이 달라요",
       b:`<p>병원체마다 잘 퍼지는 길이 따로 있어요. 네 가지 병의 <b>주된 전파 경로</b>를 짝지어 보세요.</p>`,
       c:S=>{
         const m=RMATCH[S.ri], pick=S.ra[S.ri], ok=pick===m.ans;
         return ctl(
           `<div class="lb">병 고르기</div><div class="picks">${RMATCH.map((x,i)=>`<button type="button" data-set="ri" data-val="${i}" aria-pressed="${i===S.ri}">${x.ill}${S.ra[i]===x.ans?" ✓":""}</button>`).join("")}</div>`
           +`<div class="lb">주된 길은?</div><div class="picks">${RNAMES.map((t,i)=>`<button type="button" data-run="pickR" data-text="${i}" aria-pressed="${pick===i}">${t}</button>`).join("")}</div>`
         )+`<p>${pick<0?"아래에서 주된 전파 경로를 골라 보세요.":ok?`맞아요! ${m.why}`:`다시 생각해 봐요. ${m.why}`}</p>`;
       },
       scene:S=>{
         const m=RMATCH[S.ri], pick=S.ra[S.ri], ok=pick===m.ans;
         const card=part("doc","ill",-180,0,{w:78,d:28,h:92});
         const idx=pick>=0?pick:m.ans;
         const rObj=idx===0?part("epidemic1Spray","ro",160,0,{mode:"drop"})
           :idx===1?part("bucket","ro",160,0,{n:6,max:10,w:80,d:80,h:96})
           :idx===2?part("epidemic1Spray","ro",160,0,{mode:"vector"})
           :part("phone","ro",160,0,{icon:"bolt",c:ok?"#3b8152":"var(--bad)"});
         const L=[above(card,m.ill,{tone:"sun"}),under(rObj,pick<0?"길을 골라 보세요":ok?`정답: ${RNAMES[pick]}`:`${RNAMES[pick]}은 달라요`,{tone:pick<0?"mute":ok?"ok":"bad"})];
         const W=[{...link(card,rObj),tone:pick<0?"road":ok?"acc":"cut",flow:ok?go2(1.4,"green"):null}];
         return {B:[card,rObj],L,W,V:[[-210,0,0],[220,0,100]]};
       }},
      {n:"거리와 시간",k:"직접 해보기",h:"가까울수록, 오래 있을수록 위험해요",legend:"1m 거리·15분을 1.0배 기준으로 어림한 모형이에요.",
       b:`<p><b>거리</b>를 벌리고 <b>시간</b>을 줄이면 침방울 노출이 얼마나 달라질까요?</p>`,
       c:S=>{
         const d=S.dist/10, rk=risk(d,S.mins);
         return ctl(
           range("사람 사이 거리","dist",S.dist,5,30,5,d.toFixed(1)+"m","0.5m","3.0m")
           +range("함께한 시간","mins",S.mins,5,60,5,S.mins+"분","5분","60분")
         )+`<p>기준(1m·15분)의 <b>${rk.toFixed(1)}배</b>예요. ${rk>=2.5?"너무 가까워 노출이 커요. 거리를 벌려 보세요.":rk>=0.8?"보통 수준이에요. 거리나 시간을 줄여 보세요.":"노출이 크게 줄었어요."}</p>`;
       },
       r:`거리 두기, 짧은 만남, 실내 환기를 함께 쓰면 전파 위험을 크게 낮출 수 있어요.`,
       scene:S=>{
         const d=S.dist/10, rk=risk(d,S.mins);
         const p0=part("person","p0",-250,0,{h:64,m:"bad"});
         const bx=-140+(d-0.5)/2.5*220;
         const p1=part("person","p1",bx,0,{h:62,m:rk>=2?"bad":rk>=0.8?"sun":"green"});
         const bar=part("bar","rk",240,0,{w:70,d:62,h:Math.min(185,Math.max(12,rk*28)),m:rk>=2?"bad":rk>=0.8?"sun":"green",grow:1});
         const L=[under(p0,"감염자"),above(p1,`${d.toFixed(1)}m · ${S.mins}분`,{tone:rk>=2?"bad":rk>=0.8?"sun":"ok"}),above(bar,`위험 ${rk.toFixed(1)}배`,{tone:rk>=2?"bad":rk>=0.8?"sun":"ok"})];
         const W=[{...link(p0,p1),flow:go2(Math.min(3.5,0.6+d*.8),rk>=2?"bad":"sun",rk>=2?3:1)}];
         return {B:[p0,p1,bar],L,W,V:[[-260,0,0],[260,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 1-3. 감염의 사슬 ═════════ */
const CHAIN=(()=>{
  const LINKS=[
    {nm:"병원체",off:"병원체",ex:"감기 바이러스처럼 병을 일으키는 존재예요.",cut:"소독과 청결로 병원체 수를 줄여요."},
    {nm:"머무는 곳",off:"병원소",ex:"병원체가 살고 번식하는 사람·동물·물이에요.",cut:"아픈 사람을 따로 두는 격리로 분리해요."},
    {nm:"나오는 문",off:"탈출구",ex:"기침, 콧물, 상처처럼 병원체가 나오는 통로예요.",cut:"기침 예절과 마스크로 밖으로 못 나오게 막아요."},
    {nm:"건너가는 길",off:"전파 경로",ex:"침방울, 손, 물, 모기처럼 옮겨 가는 길이에요.",cut:"손 씻기, 환기, 모기장으로 길을 끊어요."},
    {nm:"들어가는 문",off:"침입구",ex:"다른 사람의 코·입·눈·상처처럼 들어가는 곳이에요.",cut:"깨끗한 손 유지와 마스크로 들어오는 문을 막아요."},
    {nm:"걸리기 쉬운 사람",off:"감수성 숙주",ex:"아직 면역이 약해 병에 걸릴 수 있는 사람이에요.",cut:"백신 접종과 건강 관리로 저항력을 높여요."}
  ];
  const POS=[[-250,-85],[0,-85],[250,-85],[250,95],[0,95],[-250,95]];
  const MID_SCR=[3,1,4,2]; // 가운데 4고리 섞은 순서 (건너가는 길, 머무는 곳, 들어가는 문, 나오는 문)
  const ACT_MATCH=[
    {act:"격리",ans:1,why:"병원체가 머무는 사람(병원소)을 다른 사람과 떼어 놓아요."},
    {act:"마스크(환자)",ans:2,why:"기침·말할 때 침방울이 나오는 문(탈출구)을 막아 줘요."},
    {act:"손 씻기",ans:3,why:"손과 물건을 타고 건너가는 길(전파 경로)을 끊어요."},
    {act:"백신 접종",ans:5,why:"면역을 키워 걸리기 쉬운 사람(감수성 숙주)을 지켜 줘요."}
  ];
  const ACT_OPTS=[[1,"머무는 곳"],[2,"나오는 문"],[3,"건너가는 길"],[5,"걸리기 쉬운 사람"]];
  const LAYERS=[
    ["손 씻기",0.5],
    ["마스크 쓰기",0.6],
    ["창문 환기",0.5]
  ];
  const remRisk=S=>{
    let p=1;
    if(S.l0) p*=1-LAYERS[0][1];
    if(S.l1) p*=1-LAYERS[1][1];
    if(S.l2) p*=1-LAYERS[2][1];
    return p;
  };
  return {
    id:"chain",title:"감염의 사슬",sub:"여섯 고리가 모두 이어져야 병이 옮겨 가요. 한 고리만 끊어도 막을 수 있어요.",legend:EX,
    key:"감염의 사슬 병원소 탈출구 전파 경로 침입구 감수성 숙주 격리 마스크 손 씻기 백신",
    init:()=>({step:0,lk:0,ord:[],cut:0,ci:0,ca:[-1,-1,-1,-1],l0:1,l1:0,l2:0}),
    enter:S=>{ if(S.step===2&&S.ord.length===4) S.ord=[]; },
    acts:{
      putL:(S,v)=>{ const i=+v; if(S.ord.includes(i)||S.ord.length>=4) return; S.ord=[...S.ord,i]; },
      clrL:S=>{ S.ord=[]; },
      pickC:(S,v)=>{ const a=[...S.ca]; a[S.ci]=+v; S.ca=a; },
      tog0:S=>{ S.l0=S.l0?0:1; },
      tog1:S=>{ S.l1=S.l1?0:1; },
      tog2:S=>{ S.l2=S.l2?0:1; }
    },
    goals:[["여섯 고리 이름 알기",0],["각 고리의 역할 보기",1],["사슬 순서 맞추기",2],["한 고리 끊어 보기",3],["방역 대책 짝짓기",4],["여러 고리 겹쳐 막기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["사슬 고리","6개",0]];
      if(s===1) return [["고른 고리",`${S.lk+1}. ${LINKS[S.lk].nm}`,1],["전문 용어",LINKS[S.lk].off,0]];
      if(s===2){ const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i+1); return [["채운 고리",`${S.ord.length} / 4`,0],["결과",S.ord.length<4?"채우는 중":ok?"사슬 완성!":"순서 확인",ok?1:0]]; }
      if(s===3) return [["끊은 고리",S.cut?`${S.cut}. ${LINKS[S.cut-1].nm}`:"없음",1],["전파",S.cut?"멈췄어요!":"이어져요",S.cut?1:0]];
      if(s===4){ const n=S.ca.filter((v,i)=>v===ACT_MATCH[i].ans).length; return [["맞힌 짝",`${n} / 4`,1]]; }
      if(s===5){ const r=Math.round(remRisk(S)*100); return [["켜진 대책",`${S.l0+S.l1+S.l2}개`,0],["남은 위험(예시)",`${r}%`,1]]; }
      return [["핵심","가장 약한 고리 끊기",0]];
    },
    steps:[
      {n:"여섯 고리",k:"개념",h:"병이 옮겨 가려면 고리 여섯 개가 이어져야 해요",
       b:`<p>자전거 체인은 고리가 하나만 빠져도 굴러가지 않아요. 감염병이 퍼지는 과정도 여섯 고리가 이어진 <b>감염의 사슬</b>과 같아요.</p><p>병원체에서 시작해 걸리기 쉬운 사람까지 여섯 단계가 모두 이어져야 병이 옮겨요.</p>`,
       r:`여섯 고리를 알면 “어디를 막으면 가장 잘 끊어질까?”를 체계적으로 찾을 수 있어요.`,
       scene:()=>{
         const B=LINKS.map((t,i)=>part("epidemic1Link","lk"+i,POS[i][0],POS[i][1],{m:i===0?"bad":i===5?"sun":"acc",badge:String(i+1),delay:i*50}));
         const L=B.map((b,i)=>i<3?above(b,LINKS[i].nm,{tone:i===0?"bad":"mute"}):under(b,LINKS[i].nm,{tone:i===5?"sun":"mute"}));
         const W=seq(5,i=>({...link(B[i],B[i+1]),flow:go2(1.6,"sun",1),arrow:1}));
         return {B,L,W,V:[[-290,-130,0],[290,145,95]]};
       }},
      {n:"고리 역할",k:"직접 해보기",h:"여섯 고리가 맡은 일을 하나씩 봐요",
       b:`<p>고리마다 뜻과 예시가 달라요. 번호를 눌러 여섯 고리가 실제 생활에서 무엇을 가리키는지 확인해 보세요.</p>`,
       c:S=>ctl(picks("고리 고르기","lk",LINKS.map((x,i)=>`${i+1} ${x.nm}`),S.lk))+`<p><b>${LINKS[S.lk].nm}</b>(${LINKS[S.lk].off}): ${LINKS[S.lk].ex}</p>`,
       r:`머무는 곳(병원소)은 사람뿐 아니라 동물, 오염된 물, 흙이 될 수도 있어요.`,
       scene:S=>{
         const B=LINKS.map((t,i)=>part("epidemic1Link","lk"+i,POS[i][0],POS[i][1],{m:i===S.lk?"sun":"navy",badge:String(i+1),hit:["lk",i]}));
         const L=B.map((b,i)=>i<3?above(b,LINKS[i].nm,{tone:i===S.lk?"sun":"mute"}):under(b,LINKS[i].nm,{tone:i===S.lk?"sun":"mute"}));
         const W=seq(5,i=>({...link(B[i],B[i+1]),tone:i===S.lk||i+1===S.lk?"sun":"road"}));
         return {B,L,W,V:[[-290,-130,0],[290,145,95]]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"사슬의 가운데 네 고리를 이어 보세요",
       b:`<p>첫 고리는 <b>병원체</b>, 마지막은 <b>걸리기 쉬운 사람</b>이에요. 가운데 네 고리를 알맞은 순서대로 눌러 사슬을 완성해 보세요.</p>`,
       c:S=>{
         const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i+1);
         const txt=S.ord.length?S.ord.map(i=>LINKS[i].nm).join(" → "):"아직 비어 있어요";
         return ctl(`<div class="lb">가운데 4고리 순서대로 누르기</div><div class="picks">${MID_SCR.map(i=>`<button type="button" data-run="putL" data-text="${i}" aria-pressed="${S.ord.includes(i)}">${LINKS[i].nm}</button>`).join("")}</div>`+GAP+act("clrL","다시 놓기",1))
           +`<p>병원체 → <b>${txt}</b> → 걸리기 쉬운 사람</p><p>${S.ord.length<4?"머무는 곳에서 나와 길을 건너 들어가는 흐름을 떠올려 보세요.":ok?"완벽해요! 여섯 고리가 매끄럽게 이어졌어요.":"순서가 엇갈렸어요. ‘머무는 곳 → 나오는 문 → 건너가는 길 → 들어가는 문’ 순이에요."}</p>`;
       },
       scene:S=>{
         const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i+1);
         const slots=[0,S.ord[0],S.ord[1],S.ord[2],S.ord[3],5];
         const B=[], L=[], W=[];
         slots.forEach((v,i)=>{
           const placed=v!==undefined;
           const b=part("epidemic1Link","sl"+i,POS[i][0],POS[i][1],{m:!placed?"off":ok?"green":v===i?"acc":"bad",cut:!placed?0:0,badge:String(i+1)});
           B.push(b);
           const lb=placed?LINKS[v].nm:`${i+1}번 빈칸`;
           L.push(i<3?above(b,lb,{tone:!placed?"mute":ok?"ok":v===i?"sun":"bad"}):under(b,lb,{tone:!placed?"mute":ok?"ok":v===i?"sun":"bad"}));
         });
         for(let i=0;i<5;i++) if(slots[i]!==undefined&&slots[i+1]!==undefined) W.push({...link(B[i],B[i+1]),flow:ok?go2(1.4,"green",1):null,arrow:1});
         return {B,L,W,V:[[-290,-130,0],[290,145,95]]};
       }},
      {n:"고리 끊기",k:"직접 해보기",h:"고리 하나만 끊어도 전파가 멈춰요",
       b:`<p>여섯 고리 중 <b>어느 하나라도</b> 끊어지면 병원체는 다음 사람에게 닿지 못해요. 고리를 하나 골라 끊어 보세요.</p>`,
       c:S=>ctl(picks("어느 고리를 끊을까요?","cut",["안 끊음",...LINKS.map((x,i)=>`${i+1} ${x.nm}`)],S.cut))+`<p>${S.cut?`<b>${LINKS[S.cut-1].nm}</b> 고리가 끊어졌어요. ${LINKS[S.cut-1].cut}`:"지금은 여섯 고리가 모두 이어져 병이 퍼지고 있어요. 그림의 고리를 눌러도 끊어져요."}</p>`,
       scene:S=>{
         const cutIdx=S.cut-1;
         const B=LINKS.map((t,i)=>part("epidemic1Link","lk"+i,POS[i][0],POS[i][1],{m:i===cutIdx?"off":cutIdx>=0&&i>cutIdx?"green":"acc",cut:i===cutIdx?1:0,badge:String(i+1),hit:["cut",i===cutIdx?0:i+1]}));
         const L=B.map((b,i)=>{
           const txt=i===cutIdx?`${LINKS[i].nm} 끊김`:i===5&&S.cut?"안전해요!":LINKS[i].nm;
           const tn=i===cutIdx?"bad":i===5&&S.cut?"ok":"mute";
           return i<3?above(b,txt,{tone:tn}):under(b,txt,{tone:tn});
         });
         const W=seq(5,i=>{
           const dead=cutIdx>=0&&i>=cutIdx;
           return {...link(B[i],B[i+1]),tone:i===cutIdx?"cut":dead?"mute":"road",flow:dead?null:go2(1.6,"bad",1)};
         });
         return {B,L,W,V:[[-290,-130,0],[290,145,95]]};
       }},
      {n:"대책 짝짓기",k:"직접 해보기",h:"생활 방역이 어느 고리를 끊을까요?",
       b:`<p>방역 대책이 감염의 사슬 속 어느 고리를 끊는지 짝지어 보세요.</p>`,
       c:S=>{
         const m=ACT_MATCH[S.ci], pick=S.ca[S.ci], ok=pick===m.ans;
         return ctl(
           `<div class="lb">대책 고르기</div><div class="picks">${ACT_MATCH.map((x,i)=>`<button type="button" data-set="ci" data-val="${i}" aria-pressed="${i===S.ci}">${x.act}${S.ca[i]===x.ans?" ✓":""}</button>`).join("")}</div>`
           +`<div class="lb">어느 고리를 끊나요?</div><div class="picks">${ACT_OPTS.map(([id,nm])=>`<button type="button" data-run="pickC" data-text="${id}" aria-pressed="${pick===id}">${nm}</button>`).join("")}</div>`
         )+`<p>${pick<0?"아래에서 끊어지는 고리를 골라 보세요.":ok?`정확해요! ${m.why}`:`아쉬워요. ${m.why}`}</p>`;
       },
       r:`마스크는 아픈 사람이 쓰면 나오는 문, 건강한 사람이 쓰면 들어가는 문을 막아 줘요.`,
       scene:S=>{
         const m=ACT_MATCH[S.ci], pick=S.ca[S.ci], ok=pick===m.ans;
         const B=LINKS.map((t,i)=>part("epidemic1Link","lk"+i,POS[i][0],POS[i][1],{m:pick===i?(ok?"green":"bad"):"navy",cut:ok&&pick===i?1:0,badge:String(i+1)}));
         const L=B.map((b,i)=>{
           const tn=pick===i?(ok?"ok":"bad"):"mute";
           const tx=ok&&pick===i?`${m.act} ✓`:LINKS[i].nm;
           return i<3?above(b,tx,{tone:tn}):under(b,tx,{tone:tn});
         });
         const W=seq(5,i=>({...link(B[i],B[i+1]),tone:ok&&i===pick?"cut":"road"}));
         return {B,L,W,V:[[-290,-130,0],[290,145,95]]};
       }},
      {n:"겹겹이 막기",k:"직접 해보기",h:"하나로 부족하면 여러 고리를 겹쳐 막아요",legend:"이해를 돕기 위해 각 대책의 감소율을 예시로 넣었어요.",
       b:`<p>현실에서는 한 가지 방법만으로 100% 막기 어려워요. 구멍 난 치즈 조각을 겹치듯 여러 대책을 함께 써 보세요.</p>`,
       c:S=>{
         const r=Math.round(remRisk(S)*100);
         return ctl(
           `<div class="lb">대책 켜고 끄기</div><div class="picks">`
           +`<button type="button" data-act="tog0" aria-pressed="${!!S.l0}">손 씻기 (-50%)</button>`
           +`<button type="button" data-act="tog1" aria-pressed="${!!S.l1}">마스크 (-60%)</button>`
           +`<button type="button" data-act="tog2" aria-pressed="${!!S.l2}">창문 환기 (-50%)</button>`
           +`</div>`
         )+`<p>남은 전파 위험은 처음의 <b>${r}%</b>예요. ${r<=15?"세 가지를 겹치니 위험이 10분의 1 수준으로 뚝 떨어졌어요!":r<=50?"하나보다 둘을 겹칠 때 훨씬 튼튼해져요.":"대책을 하나씩 켜서 변화를 확인해 보세요."}</p>`;
       },
       r:`한 대책에 빈틈이 생겨도 다음 대책이 받아 내기 때문에, 공중보건에서는 여러 겹 방어를 기본으로 삼아요.`,
       scene:S=>{
         const r=remRisk(S), on=[S.l0,S.l1,S.l2];
         const p0=part("person","s0",-280,0,{h:60,m:"bad"});
         const ws=LAYERS.map((ly,i)=>part("epidemic1Spray","w"+i,-145+i*105,0,{mode:"barrier",m:on[i]?"green":"off",w:52,d:68,h:on[i]?78:28}));
         const p1=part("person","s1",175,0,{h:60,m:r<=.25?"green":r<=.5?"sun":"bad"});
         const bar=part("bar","rb",270,0,{w:58,d:54,h:Math.max(10,r*170),m:r<=.25?"green":r<=.5?"sun":"bad",grow:1});
         const L=[under(p0,"감염자"),...ws.map((w,i)=>i%2?under(w,LAYERS[i][0],{tone:on[i]?"ok":"mute"}):above(w,LAYERS[i][0],{tone:on[i]?"ok":"mute"})),above(bar,`위험 ${Math.round(r*100)}%`,{tone:r<=.25?"ok":r<=.5?"sun":"bad"})];
         const W=[{...link(p0,p1),flow:go2(1+(1-r)*3,r<=.25?"green":"bad",r>.5?3:1)}];
         return {B:[p0,...ws,p1,bar],L,W,V:[[-295,0,0],[295,0,185]]};
       }},
      {n:"약한 고리",k:"개념",h:"병마다 가장 끊기 쉬운 고리가 달라요",
       b:`<table class="calc"><tr><th>유형</th><th>주요 고리</th><th>대표 대책</th></tr><tr><td><b>호흡기</b></td><td>나오는 문·길</td><td>마스크·환기</td></tr><tr><td><b>물·음식</b></td><td>건너가는 길</td><td>끓이기·손 씻기</td></tr><tr><td><b>모기 매개</b></td><td>건너가는 길</td><td>방충망·고인 물 제거</td></tr><tr><td><b>예방 가능</b></td><td>걸리기 쉬운 사람</td><td>백신 접종</td></tr></table><p>감염의 사슬을 그려 보면 어느 고리부터 끊어야 가장 큰 효과를 낼지 한눈에 보여요.</p>`,
       scene:()=>{
         const sh=part("safe","sh",-180,0,{icon:"shield",m:"green",w:88,d:76,h:88});
         const cr=part("crowd","cr",140,0,{n:9,w:170,d:130,m:"green"});
         const lk=part("epidemic1Link","lk",-10,-120,{m:"off",cut:1,w:88,d:58,h:58});
         return {B:[lk,sh,cr],L:[above(lk,"한 고리만 끊어도"),under(sh,"맞춤 방역"),above(cr,"마을을 지켜요",{tone:"ok"})],W:[{...link(sh,cr),flow:go2(1.8,"green",1)}],V:[[-230,-140,0],[240,90,100]]};
       }}
    ]
  };
})();

/* ═════════ 1-4. 걸리고 나서 드러나기까지 ═════════ */
const INCUBATE=(()=>{
  // 사람 100명의 잠복기 분포 (1~14일): 0=폭 좁음(평균 3.1일), 1=폭 넓음(평균 7.0일)
  const DIST=[
    [4,24,40,22,7,2,1,0,0,0,0,0,0,0],
    [0,1,3,7,12,16,18,15,11,7,5,3,1,1]
  ];
  const cum=(k,d)=>DIST[k].slice(0,d).reduce((a,b)=>a+b,0);
  const RANGES=[[2,4,"2~4일"],[3,5,"3~5일"],[5,8,"5~8일"]];
  const load=d=>Math.exp(-((d-5)*(d-5))/5.5);
  return {
    id:"incubation",title:"걸리고 나서 드러나기까지",sub:"병원체가 들어와도 바로 아프지 않아요. 몸속에서 숨어 자라는 시간이 있어요.",legend:EX,
    key:"잠복기 분포 평균 폭 무증상 전파 증상 전 전파 세대 간격 달력 역추적",
    init:()=>({step:0,day:2,dk:0,cutD:4,pre:1,gen:3,symD:12,rngI:1}),
    goals:[["잠복기의 뜻 알기",0],["몸속 병원체 변화 보기",1],["사람마다 다른 잠복기 분포",2],["증상 전 전파의 위험",3],["세대 간격과 번지는 속도",4],["달력으로 감염일 거꾸로 찾기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["잠복기","감염 → 증상 시작",0]];
      if(s===1) return [["경과",`${S.day}일째`,0],["상태",S.day<4?"잠복기 (증상 없음)":S.day<9?"증상 있음":"회복",1]];
      if(s===2) return [["고른 분포",S.dk?"넓은 분포":"좁은 분포",0],[`${S.cutD}일째까지 증상`,cum(S.dk,S.cutD)+"%",1]];
      if(s===3) return [["전파 시작",S.pre?"증상 2일 전":"증상 시작일",1],["걸러내기",S.pre?"어려워요":"비교적 쉬워요",0]];
      if(s===4){ const w=Math.floor(14/S.gen); return [["세대 간격",`${S.gen}일`,0],["2주 동안 세대",`${w}번`,1]]; }
      if(s===5){ const [lo,hi]=RANGES[S.rngI]; return [["증상 시작",`5월 ${S.symD}일`,0],["감염 추정",`5월 ${S.symD-hi}~${S.symD-lo}일`,1]]; }
      return [["핵심","긴 잠복기일수록 추적 어려움",0]];
    },
    steps:[
      {n:"잠복기란",k:"개념",h:"들어가서 증상이 나올 때까지 걸리는 시간",
       b:`<p>화분에 씨앗을 심어도 바로 싹이 나지 않고 흙 속에서 자라는 시간이 필요해요. 병원체가 몸에 들어온 날부터 열·기침 같은 증상이 처음 나타날 때까지를 <b>잠복기</b>라고 해요.</p>`,
       r:`병의 종류에 따라 몇 시간 만에 증상이 나오는 것도 있고, 몇 주 뒤에 드러나는 것도 있어요.`,
       scene:()=>{
         const p0=part("person","p0",-230,0,{h:60,m:"acc"});
         const ck=part("clock","ck",0,0,{t:.35,w:78,d:78,h:92});
         const p1=part("person","p1",230,0,{h:60,m:"bad"});
         const m0=part("epidemic1Microbe","m0",-230,-115,{kind:"virus",m:"bad",sc:.78});
         return {B:[m0,p0,ck,p1],L:[under(p0,"0일 · 감염"),above(ck,"잠복기 (숨어 자람)",{tone:"sun"}),under(p1,"4일 · 증상 시작",{tone:"bad"})],W:[{...link(p0,ck),flow:go2(1.5,"sun",1)},{...link(ck,p1),flow:go2(1.5,"bad",1),arrow:1}],V:[[-250,-130,0],[250,60,105]]};
       }},
      {n:"하루하루",k:"직접 해보기",h:"잠복기 동안 몸속 병원체가 늘어나요",
       b:`<p>바람 마을의 가상의 병이에요. 0일에 감염되고 4일째에 열이 나요. 날짜를 옮기며 몸속 변화를 보세요.</p>`,
       c:S=>ctl(range("감염 뒤 지난 날","day",S.day,0,10,1,S.day+"일째","0일","10일"))+`<p>${S.day===0?"방금 병원체가 들어왔어요. 아직 수가 아주 적어요.":S.day<4?`<b>잠복기</b>예요. 겉으로는 멀쩡해 보이지만 몸속 병원체가 늘어나고 있어요.`:S.day<9?"증상이 나타났어요. 몸이 병원체와 본격적으로 싸우는 시기예요.":"병원체가 크게 줄어들어 증상이 가라앉았어요."}</p>`,
       scene:S=>{
         const v=load(S.day), phase=S.day<4?0:S.day<9?1:2;
         const ps=part("person","me",-210,0,{h:66,m:["acc","bad","green"][phase]});
         const ck=part("clock","ck",-20,-105,{t:S.day/10,st:phase===1?"bad":"ok",w:72,d:72,h:86});
         const mon=part("monitor","mn",-20,30,{data:seq(11,i=>load(i)),st:phase===1?"bad":"ok"});
         const bar=part("bar","lv",210,0,{w:72,d:64,h:Math.max(10,v*165),m:["sun","bad","green"][phase],grow:1});
         const L=[under(ps,["잠복기(겉은 멀쩡)","열·기침 증상","회복 중"][phase],{tone:["sun","bad","ok"][phase]}),above(bar,`병원체 양`,{tone:phase===1?"bad":"sun"})];
         return {B:[ps,ck,mon,bar],L,V:[[-230,-120,0],[240,80,175]]};
       }},
      {n:"사람마다 다름",k:"직접 해보기",h:"같은 병도 잠복기가 똑같지 않아요",legend:SIM,
       b:`<p>같은 날 감염된 100명도 증상이 나오는 날이 제각각이에요. 평균과 <b>퍼진 폭</b>을 함께 봐야 해요.</p>`,
       c:S=>ctl(
         picks("잠복기 모양","dk",["좁은 분포(3일)","넓은 분포(7일)"],S.dk)
         +range("관찰한 날짜","cutD",S.cutD,1,14,1,S.cutD+"일째","1일","14일")
       )+`<p>${S.cutD}일째까지 <b>${cum(S.dk,S.cutD)}%</b>가 증상을 보였어요. ${cum(S.dk,S.cutD)<95?`아직 ${100-cum(S.dk,S.cutD)}%는 증상 전이에요.`:"대부분 증상이 드러났어요."}</p>`,
       r:`3장에서 배울 관찰 기간은 평균이 아니라 분포의 꼬리까지 보고 정해요.`,
       scene:S=>{
         const arr=DIST[S.dk], mx=Math.max(...arr);
         const B=chart(arr,{sp:36,w:28,d:54,unit:160/mx,id:"d",lag:15,tone:i=>i===S.cutD-1?"sun":i<S.cutD?"acc":"bad"});
         const L=[above(B[S.cutD-1],`${S.cutD}일째 · 누적 ${cum(S.dk,S.cutD)}%`,{tone:"sun"})];
         return {B,L,V:[[-250,0,0],[250,0,175]]};
       }},
      {n:"증상 전 전파",k:"직접 해보기",h:"아프기 전에도 남에게 옮길 수 있어요",
       b:`<p>열이 난 뒤에야 옮기는 병도 있지만, <b>증상이 나오기 하루 이틀 전부터</b> 이미 옮기는 병도 있어요.</p>`,
       c:S=>ctl(picks("병의 성질","pre",["증상 뒤에 옮기는 병","증상 2일 전부터 옮기는 병"],S.pre))+`<p>${S.pre?"2~3일째에는 아직 본인이 아픈 줄 몰라 일상생활을 하다가 주변에 옮길 수 있어요.":"증상이 시작된 4일째부터 옮겨서, 열이 나면 바로 쉬는 것만으로도 전파를 많이 막아요."}</p>`,
       r:`증상이 아예 없이 지나가는 ‘무증상 감염’이 있는 병은 체온 측정만으로 모두 찾기가 어려워요.`,
       scene:S=>{
         const days=seq(7,i=>{
           const x=-210+i*70, sym=i>=3, inf=S.pre?i>=1&&i<=5:i>=3&&i<=6;
           return part("bar","dy"+i,x,40,{w:52,d:48,h:sym?74:inf?52:24,m:sym?"bad":inf?"sun":"steel",grow:1});
         });
         const p0=part("person","p0",-140,-95,{h:56,m:S.pre?"sun":"acc"});
         const p1=part("person","p1",140,-95,{h:56,m:S.pre?"bad":"green"});
         const L=[under(days[1],S.pre?"2일째부터 전파!":"아직 전파 안 함",{tone:S.pre?"bad":"ok"}),under(days[5],"4일째 증상 시작",{tone:"bad"}),above(p0,"잠복기 중인 사람"),above(p1,S.pre?"모르고 만났다가 감염":"아직 안전",{tone:S.pre?"bad":"ok"})];
         const W=[{...link(p0,p1),tone:S.pre?"bad":"cut",flow:S.pre?go2(1.4,"bad",2):null}];
         return {B:[...days,p0,p1],L,W,V:[[-240,-120,0],[240,80,100]]};
       }},
      {n:"세대 간격",k:"직접 해보기",h:"한 사람에서 다음 사람까지 걸리는 시간",legend:"단순한 예시로 2주(14일) 안에 몇 번 건너뛰는지 세어 봤어요.",
       b:`<p>먼저 걸린 사람이 감염된 날부터, 그 사람에게 옮은 다음 사람이 감염된 날까지의 시간을 <b>세대 간격</b>이라고 해요.</p>`,
       c:S=>{
         const w=Math.floor(14/S.gen);
         return ctl(range("세대 간격","gen",S.gen,2,7,1,S.gen+"일","짧음(2일)","김(7일)"))+`<p>같은 14일 동안 <b>${w}번</b> 다음 사람으로 건너가요. ${S.gen<=3?"간격이 짧아서 2주 만에 여러 세대가 훌쩍 지나가요.":"간격이 길면 번지는 박자가 느려져 대응할 시간이 조금 더 생겨요."}</p>`;
       },
       r:`잠복기가 짧고 증상 전 전파가 있는 병은 세대 간격도 짧아져서 유행이 아주 빨리 커져요.`,
       scene:S=>{
         const w=Math.min(7,Math.floor(14/S.gen));
         const pad=part("pad","tm",0,10,{w:540,d:110,h:10});
         const ps=seq(w+1,i=>{
           const x=-230+i*(460/Math.max(1,w));
           return part("person","g"+i,x,10,{h:56,m:i===0?"sun":"bad",delay:i*40});
         });
         const W=seq(w,i=>({...link(ps[i],ps[i+1]),arrow:1,flow:go2(1.3,"bad",1)}));
         const L=[above(ps[0],"0일(첫 사람)"),above(ps[w],`${w*S.gen}일째 · ${w}세대`,{tone:"bad"}),under(pad,`세대 간격 ${S.gen}일`)];
         return {B:[pad,...ps],L,W,V:[[-270,0,0],[270,70,90]]};
       }},
      {n:"달력 역추적",k:"직접 해보기",h:"증상일로 감염된 날을 거꾸로 찾아요",legend:SIM,
       b:`<p>바람 마을 민수의 증상일에서 잠복기만큼 <b>달력을 거꾸로</b> 세어 감염 시점을 찾아봐요.</p>`,
       c:S=>{
         const [lo,hi,lbl]=RANGES[S.rngI], a=S.symD-hi, b=S.symD-lo;
         return ctl(
           range("증상이 시작된 날","symD",S.symD,10,15,1,`5월 ${S.symD}일`,"5월 10일","5월 15일")
           +picks("이 병의 잠복기","rngI",RANGES.map(r=>r[2]),S.rngI)
         )+`<p>${S.symD}일에서 ${lbl}을 거꾸로 빼면 <b>5월 ${a}일~${b}일</b> 사이에 감염됐을 가능성이 커요.</p>`;
       },
       r:`역학 조사관은 이 기간에 방문한 장소와 만난 사람 목록을 살펴 감염원을 찾아요.`,
       scene:S=>{
         const [lo,hi]=RANGES[S.rngI], a=S.symD-hi, b=S.symD-lo;
         const B=[], L=[];
         for(let i=0;i<14;i++){
           const d=i+2, col=i%7, rowI=Math.floor(i/7);
           const x=-225+col*75, y=rowI*105-45;
           const isSym=d===S.symD, isEst=d>=a&&d<=b;
           const bx=part("pack","cal"+i,x,y,{w:56,d:56,h:isSym?44:isEst?32:14,m:isSym?"bad":isEst?"sun":"white",text:String(d),fs:16});
           B.push(bx);
           if(isSym) L.push(under(bx,`5/${d} 증상 시작`,{tone:"bad"}));
           if(d===a) L.push(above(bx,`5/${a}~${b} 추정`,{tone:"sun"}));
         }
         return {B,L,V:[[-260,-80,0],[260,100,85]]};
       }},
      {n:"긴 잠복기",k:"개념",h:"잠복기가 길수록 찾기 어려운 까닭",
       b:`<p>잠복기가 1~2일이면 어제 먹은 음식과 만난 사람을 쉽게 떠올릴 수 있어요. 하지만 2주 전 일은 기억하기 어렵고, 그사이 다른 도시로 이동해 있을 수도 있어요.</p><p>그래서 잠복기가 긴 병일수록 기록과 조사가 중요해져요.</p>`,
       scene:()=>{
         const p0=part("person","p0",-240,0,{h:62,m:"bad"});
         const a=part("tower","t0",20,-105,{w:76,d:68,h:96,m:"white"});
         const b=part("crowd","t1",190,0,{w:120,d:95,n:6,m:"steel"});
         const c=part("tower","t2",20,105,{w:76,d:68,h:96,m:"sun"});
         return {B:[p0,a,b,c],L:[under(p0,"2주 전 감염?"),above(a,"장소 A?"),above(b,"장소 B?",{tone:"sun"}),under(c,"장소 C?")],W:[link(p0,a,{tone:"cut"}),link(p0,b,{tone:"cut"}),link(p0,c,{tone:"cut"})],V:[[-260,-130,0],[260,145,110]]};
       }}
    ]
  };
})();

/* ═════════ 1-5. 몇 사람에게 퍼뜨릴까 ═════════ */
const SUPER=(()=>{
  // 과분산(슈퍼전파) 표본 뽑기: 평균 약 1.5명, 대부분 0명이고 가끔 큰 수가 나옴 (시드 rng만 사용)
  const drawSkew=r=>{
    const u=r();
    if(u<0.62) return 0;
    if(u<0.78) return 1;
    if(u<0.86) return 2;
    if(u<0.91) return 3+Math.floor(r()*2); // 3~4
    if(u<0.96) return 5+Math.floor(r()*4); // 5~8
    return 9+Math.floor(r()*6);            // 9~14
  };
  // 비교용 평균 2.0 두 분포: 0=고르게(포아송 λ=2), 1=쏠려서(평균 약 2.0)
  const drawCmp=(r,skew)=>{
    if(!skew) return poisson(r,2);
    const u=r();
    if(u<0.60) return 0;
    if(u<0.74) return 1;
    if(u<0.82) return 2;
    if(u<0.89) return 3+Math.floor(r()*3); // 3~5
    return 7+Math.floor(r()*8);            // 7~14
  };
  const binOf=k=>k===0?0:k===1?1:k===2?2:k<=4?3:4;
  const BINS=["0명","1명","2명","3~4명","5명+"];
  const make20=seed=>{ const r=rng(seed); return seq(20,()=>drawSkew(r)); };
  const makeCmp=(seed,skew)=>{ const r=rng(seed); return seq(10,()=>drawCmp(r,skew)); };
  const roomExp=S=>0.5*(S.c1?3:1)*(S.c2?2.5:1)*(S.c3?2:1);
  const pairs=n=>n*(n-1)/2;
  const hasOne=n=>1-Math.pow(0.95,n);
  return {
    id:"superspread",title:"몇 사람에게 퍼뜨릴까",sub:"모두가 똑같이 퍼뜨리지 않아요. 많은 사람은 0명, 소수가 여럿에게 옮겨요.",legend:SIM,
    key:"슈퍼전파 과분산 평균 모의실험 닫힌 공간 3밀 모임 크기",
    init:()=>({step:0,nonce:1,hist:[0,0,0,0,0],last:null,cnt:0,sum:0,mx:0,simRun:1,arr20:make20(5003),cmpSkew:1,cmpRun:1,cmpArr:makeCmp(8011,1),c1:1,c2:1,c3:0,mSize:12}),
    changed:(S,k)=>{ if(k==="cmpSkew"){ S.cmpRun++; S.cmpArr=makeCmp(8011+S.cmpRun*7919,S.cmpSkew); } },
    acts:{
      draw1:S=>{
        S.nonce++; const r=rng(1009+S.nonce*7919), k=drawSkew(r);
        S.last=k; S.cnt++; S.sum+=k; if(k>S.mx) S.mx=k;
        const h=[...S.hist]; h[binOf(k)]++; S.hist=h;
      },
      draw10:S=>{
        S.nonce++; const r=rng(1009+S.nonce*7919), h=[...S.hist]; let last=0;
        for(let i=0;i<10;i++){ const k=drawSkew(r); last=k; S.cnt++; S.sum+=k; if(k>S.mx) S.mx=k; h[binOf(k)]++; }
        S.last=last; S.hist=h;
      },
      reset1:S=>{ S.hist=[0,0,0,0,0]; S.last=null; S.cnt=0; S.sum=0; S.mx=0; },
      sim20:S=>{ S.simRun++; S.arr20=make20(5003+S.simRun*7919); },
      cmpGo:S=>{ S.cmpRun++; S.cmpArr=makeCmp(8011+S.cmpRun*7919,S.cmpSkew); },
      tc1:S=>{ S.c1=S.c1?0:1; },
      tc2:S=>{ S.c2=S.c2?0:1; },
      tc3:S=>{ S.c3=S.c3?0:1; }
    },
    goals:[["평균 뒤에 숨은 쏠림",0],["한 사람 전파 수 뽑아 보기",1],["20명 모의실험으로 분포 보기",2],["같은 평균, 다른 모양 비교",3],["닫힌 공간의 세 조건",4],["모임 크기와 짝의 수",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["10명 평균","1.0명",0],["0명인 사람","7명",1]];
      if(s===1) return [["뽑은 사람",S.cnt+"명",0],["방금 결과",S.last===null?"–":S.last+"명",1],["가장 큰 값",S.cnt?S.mx+"명":"–",0]];
      if(s===2){
        const tot=S.arr20.reduce((a,b)=>a+b,0), zeros=S.arr20.filter(x=>x===0).length;
        return [["20명 합계",tot+"명",1],["0명인 사람",zeros+"명",0]];
      }
      if(s===3){
        const tot=S.cmpArr.reduce((a,b)=>a+b,0), mx=Math.max(...S.cmpArr);
        return [["10명 합계",tot+"명",0],["최대 전파",mx+"명",1]];
      }
      if(s===4) return [["켜진 조건",`${S.c1+S.c2+S.c3}개`,0],["예상 전파(예시)",`${roomExp(S).toFixed(1)}명`,1]];
      if(s===5) return [["모임 인원",S.mSize+"명",0],["만나는 짝",num(pairs(S.mSize))+"쌍",1],["감염자 포함",pct(hasOne(S.mSize)),0]];
      return [["30명 1방","435쌍",0],["6명 5방","75쌍",1]];
    },
    steps:[
      {n:"평균의 함정",k:"개념",h:"모두가 똑같이 퍼뜨리지는 않아요",legend:EX,
       b:`<p>반 평균 키가 160cm라고 모두 160cm는 아니에요. 감염자 10명이 평균 1명에게 옮겼더라도, 7명은 0명이고 <b>단 1명이 8명에게</b> 옮겼을 수 있어요.</p><p>이렇게 아주 적은 사람이 큰 비중을 옮기는 현상을 <b>슈퍼전파</b>라고 해요.</p>`,
       r:`그래서 “평균 몇 명에게 옮긴다”는 숫자만 보지 않고, 얼마나 한쪽으로 쏠려 있는지도 함께 살펴봐요.`,
       scene:()=>{
         const vals=[0,0,0,0,0,0,0,1,1,8];
         const B=chart(vals,{sp:50,w:38,d:58,unit:20,id:"ex",min:8,tone:i=>vals[i]>=5?"bad":vals[i]?"acc":"steel"});
         const L=[above(B[2],"7명은 0명",{tone:"mute"}),above(B[9],"1명이 8명에게!",{tone:"bad"})];
         return {B,L,V:[[-250,0,0],[260,0,180]]};
       }},
      {n:"한 사람 뽑기",k:"직접 해보기",h:"한 사람이 몇 명에게 퍼뜨릴지 뽑아 봐요",
       b:`<p>바람 마을의 감염자 한 명이 몇 명에게 옮기는지 주사위처럼 뽑아 봐요. 누를 때마다 <b>새로운 난수</b>로 결과가 달라져요.</p>`,
       c:S=>ctl(act("draw1","한 사람 뽑기")+act("draw10","10명 한꺼번에 뽑기",1)+act("reset1","처음부터",1))
         +`<p>${S.cnt?`방금 뽑은 사람은 <b>${S.last}명</b>에게 옮겼어요. 지금까지 ${S.cnt}명 중 ${S.hist[0]}명이 0명, 최대 <b>${S.mx}명</b>이에요.`:`단추를 눌러 보세요. 0명이 자주 나오다가 가끔 큰 수가 튀어나오는지 확인해 봐요.`}</p>`,
       scene:S=>{
         const mx=Math.max(1,...S.hist);
         const B=chart(S.hist,{sp:94,w:66,d:66,unit:145/mx,id:"h",min:8,tone:i=>i===4?"bad":i===0?"steel":"acc"});
         const L=B.map((b,i)=>i%2?under(b,`${BINS[i]} (${S.hist[i]})`):above(b,`${BINS[i]} (${S.hist[i]})`,{tone:i===4&&S.hist[4]?"bad":"mute"}));
         return {B,L,V:[[-240,0,0],[240,0,175]]};
       }},
      {n:"20명 실험",k:"직접 해보기",h:"20명씩 뽑아 보면 매번 유행이 달라요",
       b:`<p>바람 마을의 감염자 20명이 각각 몇 명에게 옮겼는지 한꺼번에 뽑아 봤어요. 누를 때마다 새 결과가 나와요.</p>`,
       c:S=>{
         const tot=S.arr20.reduce((a,b)=>a+b,0), top4=[...S.arr20].sort((a,b)=>b-a).slice(0,4).reduce((a,b)=>a+b,0);
         const share=tot?Math.round(top4/tot*100):0, zeros=S.arr20.filter(x=>x===0).length;
         return ctl(act("sim20","20명 새로 뽑기"))
           +`<p>이번에는 20명이 모두 <b>${tot}명</b>에게 옮겼어요. 그중 ${zeros}명은 0명이고, 상위 4명(20%)이 전체의 <b>${share}%</b>를 차지했어요.</p>`;
       },
       r:`쏠림이 큰 병은 운 좋게 조용히 꺼지기도 하지만, 큰 전파가 한 번 터지면 갑자기 번져요.`,
       scene:S=>{
         const mx=Math.max(4,...S.arr20), bi=S.arr20.indexOf(Math.max(...S.arr20));
         const B=chart(S.arr20,{sp:27,w:21,d:52,unit:155/mx,id:"s20",min:6,lag:10,tone:i=>S.arr20[i]>=5?"bad":S.arr20[i]?"acc":"steel"});
         const L=[above(B[bi],`최다 ${S.arr20[bi]}명`,{tone:S.arr20[bi]>=5?"bad":"sun"})];
         return {B,L,V:[[-270,0,0],[270,0,175]]};
       }},
      {n:"두 병 비교",k:"직접 해보기",h:"평균은 똑같이 2명인데, 모양이 달라요",
       b:`<p>두 병 모두 평균은 <b>2명</b>이에요. 하지만 고르게 퍼지는 병과 쏠려서 퍼지는 병은 막대 모양이 완전히 달라요.</p>`,
       c:S=>{
         const zeros=S.cmpArr.filter(x=>x===0).length, bigs=S.cmpArr.filter(x=>x>=5).length;
         return ctl(picks("병의 모양","cmpSkew",["고르게 퍼짐 (평균 2)","쏠려서 퍼짐 (평균 2)"],S.cmpSkew)+GAP+act("cmpGo","10명 다시 뽑기",1))
           +`<p>${S.cmpSkew?`0명이 ${zeros}명, 5명 이상이 ${bigs}명이에요. 소수의 큰 전파를 막는 전략이 아주 잘 먹혀요.`:`0명이 ${zeros}명, 대부분 1~3명 사이에 몰려 있어요. 모두가 조금씩 옮기는 모습이에요.`}</p>`;
       },
       scene:S=>{
         const mx=Math.max(5,...S.cmpArr), bi=S.cmpArr.indexOf(Math.max(...S.cmpArr));
         const B=chart(S.cmpArr,{sp:52,w:38,d:58,unit:155/mx,id:"cp",min:8,tone:i=>S.cmpArr[i]>=5?"bad":S.cmpArr[i]?"acc":"steel"});
         const L=[above(B[bi],`최대 ${S.cmpArr[bi]}명`,{tone:S.cmpArr[bi]>=5?"bad":"sun"}),under(B[0],S.cmpSkew?"쏠린 분포":"고른 분포")];
         return {B,L,V:[[-260,0,0],[260,0,175]]};
       }},
      {n:"닫힌 공간",k:"직접 해보기",h:"슈퍼전파는 환경이 만들 때가 많아요",legend:EX,
       b:`<p>슈퍼전파는 <b>사람 많고 환기 안 되는 닫힌 곳</b>에서 잘 생겨요. 세 조건을 켜고 꺼 보세요.</p>`,
       c:S=>{
         const e=roomExp(S);
         return ctl(
           `<div class="lb">공간의 조건 (3밀)</div><div class="picks">`
           +`<button type="button" data-act="tc1" aria-pressed="${!!S.c1}">밀집(사람 많음)</button>`
           +`<button type="button" data-act="tc2" aria-pressed="${!!S.c2}">밀폐(환기 없음)</button>`
           +`<button type="button" data-act="tc3" aria-pressed="${!!S.c3}">밀접(가까움)</button>`
           +`</div>`
         )+`<p>예상 전파는 약 <b>${e.toFixed(1)}명</b>이에요. ${e>=5?"세 조건이 겹치면 한 모임에서 여럿이 걸릴 수 있어요.":e>=2?"조건이 겹칠수록 위험이 곱셈으로 커져요.":"환기와 거리 두기만으로도 위험이 크게 낮아져요."}</p>`;
       },
       r:`노래·응원처럼 큰 소리를 내는 닫힌 실내에서는 작은 알갱이가 더 많이 나와 위험이 커져요.`,
       scene:S=>{
         const e=roomExp(S), n=S.c1?12:4;
         const rm=part("pad","rm",-60,0,{w:280,d:190,h:12,m:S.c2?"bad":"pad"});
         const cr=part("crowd","cr",-60,0,{w:S.c3?130:220,d:S.c3?100:150,n,h:44});
         const bar=part("bar","eb",210,0,{w:68,d:62,h:Math.min(180,Math.max(14,e*22)),m:e>=5?"bad":e>=2?"sun":"green",grow:1});
         const B=[rm,cr,bar];
         if(S.c2) B.push(part("epidemic1Spray","ae",-60,-105,{mode:"aero",w:150,d:60,h:70}));
         const L=[under(rm,S.c2?"환기 안 되는 실내":"환기되는 공간",{tone:S.c2?"bad":"ok"}),above(bar,`예상 ${e.toFixed(1)}명`,{tone:e>=5?"bad":e>=2?"sun":"ok"})];
         return {B,L,V:[[-220,-120,0],[260,115,190]]};
       }},
      {n:"모임 크기",k:"직접 해보기",h:"모임이 커질수록 만나는 짝이 급격히 늘어요",legend:"마을에 감염자가 20명 중 1명(5%) 있다고 가정해 계산했어요.",
       b:`<p>방에 사람이 늘면 서로 마주치는 <b>짝의 수</b>는 인원보다 훨씬 빠르게 커져요. 인원을 늘려 보며 확인해 봐요.</p>`,
       c:S=>ctl(range("모임 인원","mSize",S.mSize,4,30,2,S.mSize+"명","4명","30명"))
         +`<p>서로 만나는 짝은 <b>${num(pairs(S.mSize))}쌍</b>이에요. 감염자가 한 명 이상 섞여 있을 확률도 <b>${pct(hasOne(S.mSize))}</b>로 올라가요.</p>`,
       r:`인원이 2배가 되면 만나는 짝은 약 4배가 돼요. 큰 모임 하나가 슈퍼전파의 불씨가 되기 쉬운 까닭이에요.`,
       scene:S=>{
         const pr=pairs(S.mSize), p1=hasOne(S.mSize);
         const cr=part("crowd","cr",-180,0,{n:Math.min(16,S.mSize),w:160,d:130,h:44});
         const b1=part("bar","b1",70,0,{w:66,d:62,h:Math.max(10,pr/435*170),m:pr>150?"bad":"acc",grow:1});
         const b2=part("bar","b2",230,0,{w:66,d:62,h:Math.max(10,p1*170),m:p1>.6?"sun":"green",grow:1});
         const L=[under(cr,`모임 ${S.mSize}명`),above(b1,`${num(pr)}쌍`,{tone:pr>150?"bad":"mute"}),under(b2,`감염자 ${pct(p1)}`,{tone:p1>.6?"sun":"ok"})];
         return {B:[cr,b1,b2],L,V:[[-260,0,0],[270,0,185]]};
       }},
      {n:"작게 나누기",k:"개념",h:"그래서 큰 모임을 줄이고 나눠요",
       b:`<p>30명이 한 방에 모이면 만나는 짝이 <b>435쌍</b>이고, 감염자 1명이 최대 29명에게 옮길 수 있어요.</p><p>같은 30명도 6명씩 5방으로 나누면 짝은 <b>75쌍</b>으로 줄고, 감염자가 있어도 최대 5명까지만 닿아요.</p>`,
       r:`유행할 때 대형 행사를 줄이고 소규모로 나누는 까닭은 한 번의 큰 슈퍼전파를 미리 잘라 내기 위해서예요.`,
       scene:()=>{
         const bigRoom=part("crowd","big",-200,0,{n:16,w:170,d:135,h:44,m:"bad"});
         const s1=part("crowd","s1",140,-105,{n:4,w:92,d:74,h:40,m:"sun"});
         const s2=part("crowd","s2",140,0,{n:4,w:92,d:74,h:40,m:"green"});
         const s3=part("crowd","s3",140,105,{n:4,w:92,d:74,h:40,m:"green"});
         const L=[above(bigRoom,"30명 한 방 · 435쌍",{tone:"bad"}),above(s1,"6명씩 나누면 75쌍",{tone:"sun"}),under(s3,"다른 방은 안전",{tone:"ok"})];
         return {B:[bigRoom,s1,s2,s3],L,V:[[-280,-130,0],[220,145,100]]};
       }}
    ]
  };
})();
