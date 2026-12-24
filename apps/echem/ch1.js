"use strict";
/* ═════════ 1장 전자가 옮겨 가는 길 ═════════ */
(()=>{
  const q=v=>v.toFixed(1);
  const ATOM_COL={
    zn:["#dce7f2","#95afc8","#66819c","#1c2940"], cu:["#f2bc92","#d17f47","#9c5627","#fff"],
    fe:["#c9d1db","#7d8b9c","#505d6e","#fff"], ag:["#f8fafc","#cfd8e3","#98a5b5","#1c2940"],
    au:["#fde68a","#e5b53a","#b5841c","#1c2940"], mg:["#e1eee9","#9dc0b6","#6b8f85","#1c2940"],
    al:["#e7ecf2","#b3bfcd","#8291a3","#1c2940"], mn:["#ddbaf2","#9a5cc9","#6b3596","#fff"],
    o:["#f5a497","#d85a47","#a43928","#fff"], h:["#ffffff","#d8ecfa","#9fc7e6","#1c2940"],
    cl:["#cdeba8","#7ab855","#4e8731","#1c2940"], c:["#7e8591","#4c525e","#2d323b","#fff"],
    s:["#fae588","#deb935","#ab8918","#1c2940"], n:["#9ec5f5","#4f86d6","#2e5ca3","#fff"],
    i:["#d4b3e8","#8c56b3","#5d3280","#fff"],
    acc:["var(--acc-l)","var(--acc)","var(--acc-d)","#fff"],
    sun:["var(--sun-l)","var(--sun)","var(--sun-d)","#23211d"],
    bad:["var(--bad-l)","var(--bad)","var(--bad-d)","#fff"],
    green:["#a8dcb6","#55a66d","#3b8152","#fff"],
    violet:["#cbb9ee","#8e72c9","#6c52a6","#fff"],
    teal:["#a5dad6","#4a9f9b","#357c79","#fff"],
    off:["#dfe3e8","#b7bec7","#8e96a1","#35445f"]
  };
  const LIQ_COL={
    clear:["rgba(218,240,255,.52)","rgba(176,216,246,.42)","rgba(135,186,228,.45)"],
    blue:["#91d2ff","#3b94e0","#246eb0"], paleblue:["#c2e5ff","#7ebff2","#549ad1"],
    purple:["#cc87eb","#8e3db8","#622387"], pink:["#f9c8dd","#ec94b9","#cf6c97"],
    brown:["#b8885c","#885932","#5f3b1e"], green:["#bee8c5","#79c788","#519e61"],
    amber:["#f7cf78","#d99a2e","#a87018"], orange:["#ffd27d","#f29e38","#c9761c"]
  };
  const ROD_COL={
    zn:["#dce7f2","#9db6cf","#6f89a3"], cu:["#f2bc92","#d17f47","#9c5627"],
    fe:["#c5cdd7","#7e8c9e","#525f70"], ag:["#f8fafc","#d2dbe5","#9aa8b8"],
    au:["#fde68a","#e5b53a","#b5841c"], mg:["#e1eee9","#a3c4ba","#719489"],
    al:["#e7ecf2","#b5c1cf","#8594a6"], brown:["#b38357","#82542e","#59361a"],
    teal:["#a8ddd8","#52a8a2","#387f7a"]
  };

  /* 1. 원자/이온 구슬 부품: sym(기호), sub(산화수/전하 배지), col(색), ec(전자 점 0~6), glow(강조) */
  ART.echem1Atom=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)*.39, [a,b]=P(cx,cy,h*.56);
    const col=ATOM_COL[o.col||"acc"]||ATOM_COL.acc;
    let s=o.flat?"":cyl(cx,cy,0,r*.66,6,MAT.steel);
    if(o.glow){
      const gc=o.glow==="ox"?"#f59e0b":o.glow==="red"?"#3b82f6":o.glow==="ok"?"#42b872":"#ef5350";
      s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r+7)}" style="fill:${gc};opacity:.24"/>`;
    }
    if(o.ec>0){
      s+=`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r*1.32)}" ry="${q(r*.52)}" transform="rotate(-18 ${q(a)} ${q(b)})" style="fill:none;stroke:rgba(60,80,115,.35);stroke-width:1.6;stroke-dasharray:4 3"/>`;
    }
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${col[1]}"/>`;
    s+=`<path class="n" d="M${q(a-r*.55)} ${q(b-r*.62)}a${q(r*.72)} ${q(r*.72)} 0 0 1 ${q(r*.98)} ${q(-r*.05)}a${q(r*.88)} ${q(r*.88)} 0 0 0 ${q(-r*.98)} ${q(r*.58)}z" style="fill:${col[0]};opacity:.72"/>`;
    s+=`<path class="n" d="M${q(a+r*.62)} ${q(b-r*.48)}a${q(r*.95)} ${q(r*.95)} 0 0 1 ${q(-r*1.12)} ${q(r*1.18)}a${q(r*.9)} ${q(r*.9)} 0 0 0 ${q(r*1.12)} ${q(-r*1.18)}z" style="fill:${col[2]};opacity:.45"/>`;
    if(o.sym){
      const fs=o.fs||(o.sym.length>4?14:o.sym.length>2?17:21);
      s+=`<text class="w" x="${q(a)}" y="${q(b+1)}" font-size="${fs}" style="fill:${col[3]}">${esc(o.sym)}</text>`;
    }
    if(o.ec>0){
      const n=Math.min(6,o.ec), ang=-18*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang);
      for(let i=0;i<n;i++){
        const th=(i/n)*Math.PI*2+.4, ex=Math.cos(th)*r*1.32, ey=Math.sin(th)*r*.52;
        const px=a+ex*ca-ey*sa, py=b+ex*sa+ey*ca;
        s+=`<circle cx="${q(px)}" cy="${q(py)}" r="4.3" style="fill:#ffd24c;stroke:#23211d;stroke-width:1.3"/>`;
      }
    }
    if(o.sub!==undefined&&o.sub!==""){
      const bw=Math.max(28,String(o.sub).length*9+12), bx=a+r*.72, by=b-r*.78;
      const bg=String(o.sub).startsWith("+")?"#fde2a6":String(o.sub).startsWith("-")?"#cbe3fc":"#eef2f7";
      s+=`<rect x="${q(bx-bw/2)}" y="${q(by-11)}" width="${q(bw)}" height="22" rx="11" style="fill:${bg};stroke:#23211d;stroke-width:1.5"/>`;
      s+=`<text class="w mono" x="${q(bx)}" y="${q(by+1)}" font-size="12.5" style="fill:#1c2940">${esc(o.sub)}</text>`;
    }
    return s;
  };
  SIZE.echem1Atom=[86,86,92];

  /* 2. 유리 비커 부품: liq(용액색), lv(높이 0~0.85), rod(담근 금속), coat(석출 코팅), bub(기포), sed(앙금), txt(앞 글자) */
  ART.echem1Beaker=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)/2-4, lv=o.lv??.62, lh=Math.max(0,h*lv);
    const [a,b]=P(cx,cy,0), rx=r*RX, ry=r*RY;
    let s=disc(cx,cy,0,r,"rgba(150,185,220,.26)");
    const lm=o.liq&&o.liq!=="none"?(LIQ_COL[o.liq]||LIQ_COL.clear):null;
    if(o.sed){
      const sc=ROD_COL[o.sed]||ROD_COL.brown;
      s+=cyl(cx,cy,2,r*.78,10,sc);
    }
    if(lm&&lh>2){
      s+=cyl(cx,cy,2,r*.88,lh,lm,'class="k"');
    }
    if(o.rod){
      const rm=ROD_COL[o.rod]||ROD_COL.zn, rw=16, rd=10, rh=h*.98;
      s+=cube(cx-rw/2,cy-rd/2,8,rw,rd,rh,rm);
      if(o.coat){
        const cm=ROD_COL[o.coat]||ROD_COL.cu, ch=Math.max(18,lh-6);
        s+=cube(cx-rw/2-1.5,cy-rd/2-1.5,8,rw+3,rd+3,ch,cm);
      }
    }
    if(o.bub>0&&lh>14){
      const n=Math.min(6,o.bub);
      for(let i=0;i<n;i++){
        const [bx,by]=P(cx+((i%3)-1)*12,cy+((i%2)-.5)*10,16+(i+1)*(lh-14)/(n+1));
        s+=`<circle cx="${q(bx)}" cy="${q(by)}" r="${(2.6+(i%2)*1.1).toFixed(1)}" style="fill:rgba(255,255,255,.88);stroke:#4e6b8a;stroke-width:1.1"/>`;
      }
    }
    s+=`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(190,220,248,.16)"/>`;
    s+=`<ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.18)"/>`;
    s+=`<path class="i" d="M${q(a-rx*.72)} ${q(b-h*.86)}V${q(b-h*.14)}" style="stroke:rgba(255,255,255,.72);stroke-width:4"/>`;
    for(let i=1;i<=3;i++){
      const ty=b-h*(i*.22);
      s+=`<path class="i" d="M${q(a+rx*.34)} ${q(ty)}h${q(rx*.24)}" style="stroke:rgba(35,50,72,.5);stroke-width:1.6"/>`;
    }
    if(o.txt){
      s+=`<text class="w" x="${q(a)}" y="${q(b-lh*.45)}" font-size="14" style="fill:${o.liq==="purple"||o.liq==="brown"||o.liq==="blue"?"#fff":"#1c2940"}">${esc(o.txt)}</text>`;
    }
    return s;
  };
  SIZE.echem1Beaker=[104,104,124];

  /* 3. 뷰렛과 스탠드 부품: lv(액체 높이 0~1), liq(색), open(밸브 열림), drop(방울) */
  ART.echem1Buret=(w,d,h,o)=>{
    const lv=Math.max(0,Math.min(1,o.lv??.82)), lm=LIQ_COL[o.liq||"purple"]||LIQ_COL.purple;
    const bx=w*.62, by=d*.58, topZ=h*.96, botZ=38, tubeH=topZ-botZ, r=9.5;
    let s=cube(w*.06,d*.12,0,w*.62,d*.76,8,MAT.steel);
    s+=cyl(w*.22,d*.26,8,3.6,h*.88,MAT.navy);
    s+=line([[w*.22,d*.26,h*.62],[bx-8,by-4,h*.62]],"#35445f",4.5);
    if(lv>.02) s+=cyl(bx,by,botZ+2,r*.78,tubeH*lv,lm,'class="k"');
    const [a,b]=P(bx,by,botZ), rx=r*RX, ry=r*RY;
    s+=`<path d="M${q(a-rx)} ${q(b-tubeH)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-tubeH)}" style="fill:rgba(210,234,252,.24)"/>`;
    s+=`<ellipse cx="${q(a)}" cy="${q(b-tubeH)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.32)"/>`;
    for(let i=1;i<=6;i++){
      const ty=b-tubeH*(i/7);
      s+=`<path class="i" d="M${q(a-rx*.15)} ${q(ty)}h${q(rx*.65)}" style="stroke:rgba(35,50,72,.55);stroke-width:1.4"/>`;
    }
    s+=cyl(bx,by,botZ-10,5.5,10,MAT.white);
    const [va,vb]=P(bx,by,botZ-5);
    s+=o.open
      ? `<rect x="${q(va+7)}" y="${q(vb-9)}" width="6" height="18" rx="3" style="fill:var(--sun);stroke:#23211d;stroke-width:1.4"/>`
      : `<rect x="${q(va+4)}" y="${q(vb-3)}" width="16" height="6" rx="3" style="fill:var(--bad);stroke:#23211d;stroke-width:1.4"/>`;
    s+=`<path d="M${q(va-4.5)} ${q(vb+5)}L${q(va)} ${q(vb+19)}L${q(va+4.5)} ${q(vb+5)}Z" style="fill:rgba(220,236,250,.75)"/>`;
    if(o.drop){
      s+=`<path d="M${q(va)} ${q(vb+22)}C${q(va-5)} ${q(vb+30)} ${q(va-5)} ${q(vb+35)} ${q(va)} ${q(vb+35)}C${q(va+5)} ${q(vb+35)} ${q(va+5)} ${q(vb+30)} ${q(va)} ${q(vb+22)}Z" style="fill:${lm[1]}"/>`;
    }
    return s;
  };
  SIZE.echem1Buret=[84,84,162];
})();

/* ═════════ 레슨 1: 산화수 세기 ═════════ */
const OXNUM=(()=>{
  const fmt=n=>n>0?"+"+n:String(n);
  const ie=n=>"013678".includes(String(Math.abs(n)).slice(-1))?"이에요":"예요";
  const RULES=[
    {nm:"Zn",full:"Zn 금속",sym:"Zn",col:"zn",ans:0,ec:2,why:"홑원소 금속이라 산화수가 <b>0</b>이에요."},
    {nm:"O₂",full:"O₂ 기체",sym:"O",col:"o",ans:0,ec:4,pair:1,why:"같은 원자끼리 묶인 홑원소라 <b>0</b>이에요."},
    {nm:"H₂O의 O",full:"물 속 O",sym:"O",col:"o",ans:-2,ec:6,water:"O",why:"화합물 속 산소는 보통 <b>-2</b>예요."},
    {nm:"H₂O의 H",full:"물 속 H",sym:"H",col:"h",ans:1,ec:0,water:"H",why:"화합물 속 수소는 보통 <b>+1</b>이에요."},
    {nm:"Cu²⁺",full:"Cu²⁺ 이온",sym:"Cu²⁺",col:"cu",ans:2,ec:0,why:"단원자 이온은 전하 그대로 <b>+2</b>예요."}
  ];
  const RVALS=[-2,0,1,2];
  const CMPS=[
    {nm:"CO₂(C)",sym:"C",col:"c",other:"O",ocol:"o",cnt:2,oox:-2,tot:0,ans:4,eq:"x + 2×(-2) = 0"},
    {nm:"NH₃(N)",sym:"N",col:"n",other:"H",ocol:"h",cnt:3,oox:1,tot:0,ans:-3,eq:"x + 3×(+1) = 0"},
    {nm:"SO₃(S)",sym:"S",col:"s",other:"O",ocol:"o",cnt:3,oox:-2,tot:0,ans:6,eq:"x + 3×(-2) = 0"},
    {nm:"MnO₄⁻",sym:"Mn",col:"mn",other:"O",ocol:"o",cnt:4,oox:-2,tot:-1,ans:7,eq:"x + 4×(-2) = -1"}
  ];
  const CHGS=[
    {nm:"Zn 0→+2",sym:"Zn",col:"zn",a:0,b:2,ox:1},
    {nm:"Cu +2→0",sym:"Cu",col:"cu",a:2,b:0,ox:0},
    {nm:"Fe +2→+3",sym:"Fe",col:"fe",a:2,b:3,ox:1},
    {nm:"Mn +7→+2",sym:"Mn",col:"mn",a:7,b:2,ox:0}
  ];
  const FES=[
    {nm:"Fe (0)",ox:0,sym:"Fe",liq:"clear",rod:"fe",ec:3,match:0,desc:"전자를 잃지 않은 쇳덩이예요."},
    {nm:"Fe²⁺ (+2)",ox:2,sym:"Fe²⁺",liq:"green",rod:"",ec:1,match:1,desc:"전자 2개를 잃은 연녹색 이온이에요."},
    {nm:"Fe³⁺ (+3)",ox:3,sym:"Fe³⁺",liq:"amber",rod:"",ec:0,match:2,desc:"전자 3개를 잃은 황갈색 이온이에요."}
  ];
  const FEPAIR=["Fe 못","FeO","Fe₂O₃ 녹"];
  const RXNS=[
    {nm:"Zn + Cu²⁺",a:["Zn","zn",0,2],b:["Cu","cu",2,0],opts:["Zn (0→+2)","Cu²⁺ (+2→0)"],ans:0},
    {nm:"Fe + Cu²⁺",a:["Fe","fe",0,2],b:["Cu","cu",2,0],opts:["Fe (0→+2)","Cu²⁺ (+2→0)"],ans:0},
    {nm:"Fe³⁺ + I⁻",a:["I","i",-1,0],b:["Fe","fe",3,2],opts:["I⁻ (-1→0)","Fe³⁺ (+3→+2)"],ans:0}
  ];
  const CNTS=[
    {nm:"Zn+Cu²⁺",a:"Zn",ac:"zn",b:"Cu²⁺",bc:"cu",e:2,desc:"Zn 1개가 2e⁻를 내주고 Cu²⁺ 1개가 받아요."},
    {nm:"Zn+2Ag⁺",a:"Zn",ac:"zn",b:"2Ag⁺",bc:"ag",e:2,desc:"Zn 1개가 2e⁻를 내주고 Ag⁺ 2개가 1e⁻씩 받아요."},
    {nm:"2Al+3Cu²⁺",a:"2Al",ac:"al",b:"3Cu²⁺",bc:"cu",e:6,desc:"Al 2개가 3e⁻씩 총 6e⁻를 내주고 Cu²⁺ 3개가 받아요."}
  ];
  return {
    id:"oxidation-number",title:"산화수 세기",sub:"원자가 전자를 얼마나 잃고 얻었는지 숫자로 적어요.",
    legend:"교과서의 일반적인 산화수 규칙으로 계산한 값이에요.",
    key:"산화수 산화 환원 전자 홑원소 화합물 철 산화상태",
    init:()=>({step:0,rEx:0,rAns:1,cmp:0,guess:0,chgEx:0,oxPick:0,feState:1,fePair:1,rxn:0,whoOx:0,cntRx:0,cntMul:1}),
    changed:(S,k)=>{ if(k==="cmp") S.guess=0; if(k==="rxn") S.whoOx=0; },
    goals:[["산화수의 뜻",0],["기본 규칙 익히기",1],["화합물 속 산화수 계산",2],["산화와 환원 판정",3],["한 원소의 여러 산화수",4],["반응 전후 비교와 전자 세기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전자 잃음","+ (증가)",1],["전자 얻음","- (감소)",0]];
      if(s===1){ const r=RULES[S.rEx]; return [["물질",r.full,0],["판정",RVALS[S.rAns]===r.ans?"맞아요":"다시 골라요",1]]; }
      if(s===2){ const c=CMPS[S.cmp], sum=S.guess+c.cnt*c.oox; return [["목표 합",fmt(c.tot),0],["지금 합",fmt(sum),sum===c.tot?0:1]]; }
      if(s===3){ const g=CHGS[S.chgEx]; return [["변화",`${fmt(g.a)} → ${fmt(g.b)}`,0],["구분",g.ox?"산화":"환원",1]]; }
      if(s===4) return [["철의 산화수",fmt(FES[S.feState].ox),0],["짝짓기",S.fePair===FES[S.feState].match?"맞아요":"달라요",1]];
      if(s===5){ const x=RXNS[S.rxn]; return [["산화",`${x.a[0]} (${fmt(x.a[2])}→${fmt(x.a[3])})`,1],["환원",`${x.b[0]} (${fmt(x.b[2])}→${fmt(x.b[3])})`,0]]; }
      const c=CNTS[S.cntRx], tot=c.e*S.cntMul; return [["잃은 전자",tot+"개",1],["얻은 전자",tot+"개",0]];
    },
    steps:[
      {n:"전자 장부",k:"개념",h:"산화수는 전자의 가계부예요",
       b:`<p>돈을 주고받을 때 장부에 +와 -를 적듯, 원자가 전자를 잃거나 얻은 정도를 적은 숫자가 <b>산화수</b>예요.</p><p>전자는 음(-)전하라 잃으면 숫자가 <b>올라가고(+)</b>, 얻으면 <b>내려가요(-)</b>.</p>`,
       r:`화학 반응(react) 앱에서 맛본 전자 주고받기를 여기서는 산화수 숫자로 꼼꼼히 세어 봐요.`,
       scene:()=>{
         const a=part("echem1Atom","zn",-220,0,{sym:"Zn",sub:"+2",col:"zn",ec:0,glow:"ox"});
         const m=part("doc","book",0,-120,{w:58,d:22,h:70,m:"white"});
         const b=part("echem1Atom","cu",220,0,{sym:"Cu",sub:"0",col:"cu",ec:2,glow:"red"});
         return {B:[m,a,b],L:[above(a,"전자 2개 잃음 (0→+2)",{tone:"sun"}),under(a,"아연"),above(m,"산화수 장부",{tone:"mute"}),above(b,"전자 2개 얻음 (+2→0)",{tone:"ok"}),under(b,"구리")],W:[{...link(a,b),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"기본 규칙",k:"직접 해보기",h:"먼저 세 가지 기준을 익혀요",
       b:`<p>홑원소는 <b>0</b>, 산소는 보통 <b>-2</b>, 수소는 보통 <b>+1</b>이에요.</p>`,
       c:S=>{
         const r=RULES[S.rEx], ok=RVALS[S.rAns]===r.ans;
         return ctl(picks("물질","rEx",RULES.map(x=>x.nm),S.rEx)+GAP+picks("산화수","rAns",RVALS.map(fmt),S.rAns))+`<p>${ok?`<b>맞아요!</b> ${r.why}`:`${fmt(RVALS[S.rAns])} 말고 기본 규칙을 떠올려 보세요.`}</p>`;
       },
       r:`과산화수소(H₂O₂)의 산소(-1)처럼 예외도 있어서 ‘보통’이라고 해요.`,
       scene:S=>{
         const r=RULES[S.rEx], ok=RVALS[S.rAns]===r.ans;
         const st=part("safe","chk",220,0,{icon:ok?"check":"x",m:ok?"green":"bad"});
         if(r.water){
           const o=part("echem1Atom","mo",-90,0,{sym:"O",sub:r.water==="O"?fmt(RVALS[S.rAns]):"-2",col:"o",ec:4,glow:r.water==="O"?(ok?"ok":"ox"):""});
           const h1=part("echem1Atom","mh1",-250,-85,{w:68,d:68,h:74,sym:"H",sub:r.water==="H"?fmt(RVALS[S.rAns]):"+1",col:"h",glow:r.water==="H"?(ok?"ok":"ox"):""});
           const h2=part("echem1Atom","mh2",-250,95,{w:68,d:68,h:74,sym:"H",sub:"+1",col:"h"});
           return {B:[h1,o,h2,st],L:[above(o,"물 분자 (H₂O)",{tone:"mute"}),above(st,ok?"규칙에 맞아요":"다시 골라 봐요",{tone:ok?"ok":"bad"})],W:[link(h1,o),link(h2,o),link(o,st)]};
         }
         if(r.pair){
           const a=part("echem1Atom","o1",-220,0,{sym:"O",sub:fmt(RVALS[S.rAns]),col:"o",ec:4,glow:ok?"ok":""});
           const b=part("echem1Atom","o2",-50,0,{sym:"O",sub:fmt(RVALS[S.rAns]),col:"o",ec:4,glow:ok?"ok":""});
           return {B:[a,b,st],L:[under(a,"같은 원자 결합"),above(st,ok?"규칙에 맞아요":"다시 골라 봐요",{tone:ok?"ok":"bad"})],W:[link(a,b),link(b,st)]};
         }
         const a=part("echem1Atom","one",-140,0,{sym:r.sym,sub:fmt(RVALS[S.rAns]),col:r.col,ec:r.ec,glow:ok?"ok":""});
         return {B:[a,st],L:[under(a,r.full),above(st,ok?"규칙에 맞아요":"다시 골라 봐요",{tone:ok?"ok":"bad"})],W:[link(a,st)]};
       }},
      {n:"화합물 계산",k:"직접 해보기",h:"전체 합으로 숨은 산화수를 구해요",
       b:`<p>중성 화합물은 산화수 합이 <b>0</b>, 다원자 이온은 전체 <b>전하</b>와 같아요. 합을 맞춰 보세요.</p>`,
       c:S=>{
         const c=CMPS[S.cmp], sum=S.guess+c.cnt*c.oox, ok=sum===c.tot;
         return ctl(picks("물질","cmp",CMPS.map(x=>x.nm),S.cmp)+GAP+range(`${c.sym}의 산화수 (x)`,"guess",S.guess,-4,7,1,fmt(S.guess),"-4","+7"))+`<p>${c.eq} → 지금 합 <b>${fmt(sum)}</b>. ${ok?`<b>정답!</b> ${c.sym}의 산화수는 ${fmt(c.ans)}${ie(c.ans)}.`:sum<c.tot?"값을 올려 보세요.":"값을 내려 보세요."}</p>`;
       },
       scene:S=>{
         const c=CMPS[S.cmp], sum=S.guess+c.cnt*c.oox, ok=sum===c.tot;
         const cen=part("echem1Atom","cen",-110,0,{sym:c.sym,sub:fmt(S.guess),col:c.col,glow:ok?"ok":"ox"});
         const pos=[[-260,-105],[-260,105],[40,-105],[40,105]].slice(0,c.cnt);
         const ots=pos.map(([x,y],i)=>part("echem1Atom","ot"+i,x,y,{w:64,d:64,h:70,sym:c.other,sub:fmt(c.oox),col:c.ocol,flat:1}));
         const bar=part("bar","sum",230,0,{w:76,d:64,h:Math.max(14,80+(sum-c.tot)*10),m:ok?"green":"bad",grow:1});
         return {B:[...ots,cen,bar],L:[under(cen,`${c.sym} = ${fmt(S.guess)}`,{tone:ok?"ok":"sun"}),above(bar,ok?`합 ${fmt(sum)} 일치!`:`합 ${fmt(sum)} (목표 ${fmt(c.tot)})`,{tone:ok?"ok":"bad"})],W:ots.map(o=>link(cen,o)),V:[[230,0,170]]};
       }},
      {n:"산화·환원",k:"직접 해보기",h:"올라가면 산화, 내려가면 환원이에요",
       b:`<p>산화수가 커지면 전자를 잃은 <b>산화</b>, 작아지면 전자를 얻은 <b>환원</b>이에요. 판정해 보세요.</p>`,
       c:S=>{
         const g=CHGS[S.chgEx], diff=g.b-g.a, ok=(S.oxPick===0)===Boolean(g.ox);
         return ctl(picks("변화","chgEx",CHGS.map(x=>x.nm),S.chgEx)+GAP+picks("판정","oxPick",["산화 (잃음)","환원 (얻음)"],S.oxPick))+`<p>${ok?"<b>맞아요!</b> ":"다시 봐요. "}${fmt(g.a)}→${fmt(g.b)}로 ${Math.abs(diff)}만큼 ${diff>0?"올라 전자 "+diff+"개를 잃는 <b>산화</b>예요.":"내려 전자 "+Math.abs(diff)+"개를 얻는 <b>환원</b>이에요."}</p>`;
       },
       scene:S=>{
         const g=CHGS[S.chgEx], ok=(S.oxPick===0)===Boolean(g.ox);
         const b1=part("echem1Atom","bf",-230,0,{sym:g.sym,sub:fmt(g.a),col:g.col,ec:g.ox?3:0});
         const b2=part("echem1Atom","af",30,0,{sym:g.sym,sub:fmt(g.b),col:g.col,ec:g.ox?0:3,glow:g.ox?"ox":"red"});
         const m1=part("bar","h1",180,-75,{w:50,d:50,h:18+g.a*20,m:"steel",grow:1});
         const m2=part("bar","h2",255,35,{w:50,d:50,h:18+g.b*20,m:g.ox?"sun":"acc",grow:1});
         return {B:[b1,b2,m1,m2],L:[under(b1,"반응 전 "+fmt(g.a)),under(b2,"반응 후 "+fmt(g.b)),above(m2,ok?(g.ox?"산화 맞아요":"환원 맞아요"):(g.ox?"올라갔어요":"내려갔어요"),{tone:ok?"ok":"bad"})],W:[{...link(b1,b2),arrow:1,flow:go2(1.4,g.ox?"sun":"acc",2)}],V:[[255,35,175]]};
       }},
      {n:"여러 산화수",k:"직접 해보기",h:"철은 상황에 따라 산화수가 달라요",
       b:`<p>철(Fe)은 <b>+2</b>와 <b>+3</b> 등 여러 산화수를 가져요. 짝지어 보세요.</p>`,
       c:S=>{
         const f=FES[S.feState], ok=S.fePair===f.match;
         return ctl(picks("철의 상태","feState",FES.map(x=>x.nm),S.feState)+GAP+picks("물질","fePair",FEPAIR,S.fePair))+`<p>${f.desc} ${ok?`<b>일치!</b> 산화수는 ${fmt(f.ox)}${ie(f.ox)}.`:`${FEPAIR[S.fePair]} 속 철은 ${fmt(FES[S.fePair].ox)}${ie(FES[S.fePair].ox)}.`}</p>`;
       },
       r:`FeO는 철이 +2, 붉은 녹(Fe₂O₃)은 산소 3개를 철 2개가 나눠 +3이에요.`,
       scene:S=>{
         const f=FES[S.feState], ok=S.fePair===f.match;
         const bk=part("echem1Beaker","bk",-200,0,{liq:f.liq,rod:f.rod,lv:f.rod?.5:.7,txt:f.ox?f.sym:""});
         const at=part("echem1Atom","fe",10,0,{sym:f.sym,sub:fmt(f.ox),col:"fe",ec:f.ec,glow:ok?"ok":""});
         const cd=part("pack","cd",220,0,{w:78,d:58,h:52,m:ok?"green":"card",text:FEPAIR[S.fePair].split(" ")[0],fs:17});
         return {B:[bk,at,cd],L:[under(bk,f.nm),above(at,`산화수 ${fmt(f.ox)}`,{tone:"sun"}),above(cd,ok?"짝이 맞아요":"다시 짝지어 봐요",{tone:ok?"ok":"bad"})],W:[link(bk,at),link(at,cd)]};
       }},
      {n:"전후 비교",k:"직접 해보기",h:"반응 전후의 산화수를 비교해요",
       b:`<p>반응식 양쪽의 산화수를 적어 보면 누가 산화되고 환원되는지 바로 보여요.</p>`,
       c:S=>{
         const x=RXNS[S.rxn], ok=S.whoOx===x.ans;
         return ctl(picks("반응","rxn",RXNS.map(v=>v.nm),S.rxn)+GAP+picks("산화되는 물질","whoOx",x.opts,S.whoOx))+`<p>${ok?`<b>맞아요!</b> ${x.a[0]} 쪽이 올라 산화되고, ${x.b[0]} 쪽이 내려 환원돼요.`:`${x.b[0]} 쪽은 산화수가 내려가 <b>환원</b>이에요.`}</p>`;
       },
       scene:S=>{
         const x=RXNS[S.rxn];
         const a1=part("echem1Atom","a1",-210,-105,{sym:x.a[0],sub:fmt(x.a[2]),col:x.a[1],glow:"ox"});
         const a2=part("echem1Atom","a2",160,-105,{sym:x.a[0],sub:fmt(x.a[3]),col:x.a[1],glow:"ox"});
         const b1=part("echem1Atom","b1",-210,105,{sym:x.b[0],sub:fmt(x.b[2]),col:x.b[1],glow:"red"});
         const b2=part("echem1Atom","b2",160,105,{sym:x.b[0],sub:fmt(x.b[3]),col:x.b[1],glow:"red"});
         return {B:[a1,a2,b1,b2],L:[above(a1,`${x.a[0]}: ${fmt(x.a[2])}→${fmt(x.a[3])} (산화)`,{tone:"sun"}),under(b1,`${x.b[0]}: ${fmt(x.b[2])}→${fmt(x.b[3])} (환원)`,{tone:"mute"})],W:[{...link(a1,a2),arrow:1,flow:go2(1.5,"sun",2)},{...link(b1,b2),arrow:1,flow:go2(1.5,"acc",2)}]};
       }},
      {n:"전자 수 세기",k:"직접 해보기",h:"옮겨 간 전자 개수를 세어 봐요",
       b:`<p>산화수 변화에 원자 수를 곱하면 <b>옮겨 간 전자 수</b>가 나와요.</p>`,
       c:S=>{
         const c=CNTS[S.cntRx], tot=c.e*S.cntMul;
         return ctl(picks("반응식","cntRx",CNTS.map(v=>v.nm),S.cntRx)+GAP+range("묶음 수","cntMul",S.cntMul,1,4,1,S.cntMul+"묶음","1묶음","4묶음"))+`<p>${c.desc} 총 <b>${tot}개</b>가 건너가요.</p>`;
       },
       r:`잃은 전자 수와 얻은 전자 수는 늘 같아요. 반쪽 반응의 바탕이에요.`,
       scene:S=>{
         const c=CNTS[S.cntRx], tot=c.e*S.cntMul;
         const l=part("echem1Atom","dl",-250,0,{sym:c.a,col:c.ac,glow:"ox"});
         const r=part("echem1Atom","dr",250,0,{sym:c.b,col:c.bc,glow:"red"});
         const b1=part("bar","el",-75,-105,{w:54,d:50,h:12+tot*6.5,m:"sun",grow:1});
         const b2=part("bar","er",75,-105,{w:54,d:50,h:12+tot*6.5,m:"acc",grow:1});
         return {B:[b1,b2,l,r],L:[under(l,"전자 내줌"),under(r,"전자 받음"),above(b1,`잃음 ${tot}e⁻`,{tone:"sun"}),above(b2,`얻음 ${tot}e⁻`,{tone:"mute"})],W:[{...link(l,r),arrow:1,flow:go2(1.4,"sun",Math.min(4,Math.ceil(tot/4)))}],V:[[0,-105,180]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 반쪽 반응으로 나누기 ═════════ */
const HALFRXN=(()=>{
  const fmt=n=>n>0?"+"+n:String(n);
  const ERX=[
    {nm:"Zn→Zn²⁺",l:"Zn",lc:"zn",lq:0,r:"Zn²⁺",rc:"zn",rq:2,eq:"Zn → Zn²⁺ + 2e⁻"},
    {nm:"Cu²⁺→Cu",l:"Cu²⁺",lc:"cu",lq:2,r:"Cu",rc:"cu",rq:0,eq:"Cu²⁺ + 2e⁻ → Cu"},
    {nm:"Fe²⁺→Fe³⁺",l:"Fe²⁺",lc:"fe",lq:2,r:"Fe³⁺",rc:"fe",rq:3,eq:"Fe²⁺ → Fe³⁺ + e⁻"}
  ];
  const LCMS=[
    {nm:"Zn(2e⁻)+Ag⁺(1e⁻)",oe:2,re:1,best:[1,2],a:"Zn",ac:"zn",b:"Ag⁺",bc:"ag"},
    {nm:"Al(3e⁻)+Cu²⁺(2e⁻)",oe:3,re:2,best:[2,3],a:"Al",ac:"al",b:"Cu²⁺",bc:"cu"}
  ];
  const CHKS=[
    {nm:"Al+Cu²⁺",eq:"Al + Cu²⁺ → Al³⁺ + Cu",atomOk:1,lq:2,rq:3,ans:2,why:"원자는 맞지만 전하가 +2와 +3으로 달라요."},
    {nm:"2Al+3Cu²⁺",eq:"2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu",atomOk:1,lq:6,rq:6,ans:0,why:"원자(Al 2, Cu 3)와 전하(+6)가 모두 맞아요."},
    {nm:"Zn+2Ag⁺→Ag",eq:"Zn + 2Ag⁺ → Zn²⁺ + Ag",atomOk:0,lq:2,rq:2,ans:1,why:"전하는 +2로 같지만 은 원자가 2개와 1개예요."},
    {nm:"Fe+2Ag⁺",eq:"Fe + 2Ag⁺ → Fe²⁺ + 2Ag",atomOk:1,lq:2,rq:2,ans:0,why:"원자(Fe 1, Ag 2)와 전하(+2)가 모두 맞아요."}
  ];
  return {
    id:"half-reaction",title:"반쪽 반응으로 나누기",sub:"산화와 환원을 따로 적고, 주고받는 전자 수를 맞춰요.",
    legend:"원자 수와 전하 균형을 단계마다 직접 계산해요.",
    key:"반쪽 반응 산화 반쪽 환원 반쪽 최소공배수 구경꾼 이온 알짜 이온 아연 구리",
    init:()=>({step:0,side:0,eRx:0,ePos:1,eNum:2,lcmEx:0,mOx:1,mRed:1,mergeSt:0,chkEq:0,chkAns:2,prog:40}),
    changed:(S,k)=>{ if(k==="eRx"){ S.ePos=0; S.eNum=1; } if(k==="lcmEx"){ S.mOx=1; S.mRed=1; } if(k==="chkEq") S.chkAns=0; },
    goals:[["산화·환원 반쪽 나누기",0],["전자 써 넣기",1],["최소공배수로 전자 맞추기",2],["두 반쪽 더해 합치기",3],["구경꾼 이온 빼기",4],["원자·전하 동시 점검과 예시",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보는 부분",["전체 반응","산화 반쪽","환원 반쪽"][S.side],1]];
      if(s===1){ const x=ERX[S.eRx], lq=x.lq-(S.ePos===0?S.eNum:0), rq=x.rq-(S.ePos===1?S.eNum:0); return [["왼쪽 전하",fmt(lq),0],["오른쪽 전하",fmt(rq),lq===rq?0:1]]; }
      if(s===2){ const x=LCMS[S.lcmEx], o=x.oe*S.mOx, r=x.re*S.mRed; return [["내는 전자",o+"개",0],["받는 전자",r+"개",o===r?0:1]]; }
      if(s===3) return [["남은 전자",S.mergeSt===0?"양쪽 6e⁻":"0개 (소거)",1]];
      if(s===4) return [["참여 이온","Zn, Cu²⁺",1],["구경꾼 이온","SO₄²⁻",0]];
      if(s===5){ const c=CHKS[S.chkEq]; return [["원자 수",c.atomOk?"맞음":"틀림",c.atomOk?0:1],["전하 합",`${fmt(c.lq)} vs ${fmt(c.rq)}`,c.lq===c.rq?0:1]]; }
      const p=S.prog/100; return [["남은 Cu²⁺",(1-p).toFixed(1)+" mol",0],["석출 구리",(p*63.5).toFixed(1)+" g",1]];
    },
    steps:[
      {n:"반쪽 나누기",k:"직접 해보기",h:"산화와 환원을 두 식에 따로 적어요",
       b:`<p>나간 돈과 들어온 돈을 따로 적듯, 전체 반응을 <b>산화 반쪽</b>과 <b>환원 반쪽</b>으로 나눠 봐요.</p>`,
       c:S=>ctl(picks("보기","side",["전체","산화 반쪽","환원 반쪽"],S.side))+`<p>${["<b>Zn + Cu²⁺ → Zn²⁺ + Cu</b>는 두 반쪽이 짝을 이뤄요.","<b>Zn → Zn²⁺ + 2e⁻</b> 아연이 전자를 내고 녹아요.","<b>Cu²⁺ + 2e⁻ → Cu</b> 구리 이온이 전자를 받아 붙어요."][S.side]}</p>`,
       r:`반쪽으로 나누면 전자의 출발지와 도착지가 보여 전지의 두 극을 이해할 때 꼭 쓰여요.`,
       scene:S=>{
         const oxOn=S.side!==2, rdOn=S.side!==1;
         const z1=part("echem1Atom","z1",-200,-105,{sym:"Zn",sub:"0",col:oxOn?"zn":"off",glow:S.side===1?"ox":""});
         const z2=part("echem1Atom","z2",180,-105,{sym:"Zn²⁺",sub:"+2",col:oxOn?"zn":"off"});
         const c1=part("echem1Atom","c1",-200,105,{sym:"Cu²⁺",sub:"+2",col:rdOn?"cu":"off",glow:S.side===2?"red":""});
         const c2=part("echem1Atom","c2",180,105,{sym:"Cu",sub:"0",col:rdOn?"cu":"off"});
         return {B:[z1,z2,c1,c2],L:[above(z1,"산화: Zn → Zn²⁺ + 2e⁻",{tone:oxOn?"sun":"mute"}),under(c1,"환원: Cu²⁺ + 2e⁻ → Cu",{tone:rdOn?"":"mute"})],W:[{...link(z1,z2),arrow:1,flow:oxOn?go2(1.5,"sun",2):null},{...link(c1,c2),arrow:1,flow:rdOn?go2(1.5,"acc",2):null}]};
       }},
      {n:"전자 넣기",k:"직접 해보기",h:"전하 합이 같게 전자를 써 넣어요",
       b:`<p>양쪽 <b>전하 합</b>이 같아지게 전자(e⁻)의 위치와 개수를 맞춰 보세요.</p>`,
       c:S=>{
         const x=ERX[S.eRx], lq=x.lq-(S.ePos===0?S.eNum:0), rq=x.rq-(S.ePos===1?S.eNum:0), ok=lq===rq;
         return ctl(picks("반쪽 식","eRx",ERX.map(v=>v.nm),S.eRx)+GAP+picks("위치","ePos",["왼쪽","오른쪽"],S.ePos)+GAP+pickN("전자 개수","eNum",[1,2,3],S.eNum,"e⁻"))+`<p>${ok?`<b>정확해요!</b> ${x.eq} (양쪽 전하 ${fmt(lq)}).`:`왼쪽 ${fmt(lq)}, 오른쪽 ${fmt(rq)}로 달라요. 큰 쪽에 e⁻를 넣어요.`}</p>`;
       },
       scene:S=>{
         const x=ERX[S.eRx], lq=x.lq-(S.ePos===0?S.eNum:0), rq=x.rq-(S.ePos===1?S.eNum:0), ok=lq===rq;
         const a=part("echem1Atom","el",-210,0,{sym:x.l,sub:fmt(x.lq),col:x.lc});
         const b=part("echem1Atom","er",150,0,{sym:x.r,sub:fmt(x.rq),col:x.rc,glow:ok?"ok":""});
         const ep=part("pack","ep",S.ePos===0?-90:275,0,{w:58,d:46,h:40,m:ok?"green":"sun",text:S.eNum+"e⁻",fs:16});
         return {B:[a,b,ep],L:[under(a,`왼쪽 전하 ${fmt(lq)}`,{tone:ok?"ok":"mute"}),under(b,`오른쪽 전하 ${fmt(rq)}`,{tone:ok?"ok":"bad"}),above(ep,ok?"전하 일치!":"위치·개수 조절",{tone:ok?"ok":"sun"})],W:[{...link(a,b),arrow:1}]};
       }},
      {n:"전자 맞추기",k:"직접 해보기",h:"최소공배수로 전자 수를 맞춰요",
       b:`<p>내는 전자와 받는 전자가 다르면 배수를 곱해 <b>최소공배수</b>로 맞춰요.</p>`,
       c:S=>{
         const x=LCMS[S.lcmEx], o=x.oe*S.mOx, r=x.re*S.mRed, ok=o===r, minOk=S.mOx===x.best[0]&&S.mRed===x.best[1];
         return ctl(picks("예시","lcmEx",LCMS.map(v=>v.nm),S.lcmEx)+GAP+pickN("산화 배수","mOx",[1,2,3],S.mOx,"배")+GAP+pickN("환원 배수","mRed",[1,2,3],S.mRed,"배"))+`<p>내는 <b>${o}e⁻</b> vs 받는 <b>${r}e⁻</b>. ${minOk?`<b>딱 맞아요!</b> 최소공배수 ${o}개예요.`:ok?`같지만 ${x.best[0]}배·${x.best[1]}배로 줄일 수 있어요.`:"두 전자 수를 똑같이 맞춰 보세요."}</p>`;
       },
       scene:S=>{
         const x=LCMS[S.lcmEx], o=x.oe*S.mOx, r=x.re*S.mRed, ok=o===r;
         const a=part("echem1Atom","la",-260,0,{sym:`${S.mOx>1?S.mOx:""}${x.a}`,col:x.ac,glow:"ox"});
         const b=part("echem1Atom","lb",260,0,{sym:`${S.mRed>1?S.mRed:""}${x.b}`,col:x.bc,glow:"red"});
         const b1=part("bar","bo",-75,0,{w:64,d:58,h:16+o*20,m:ok?"green":"sun",grow:1});
         const b2=part("bar","br",75,0,{w:64,d:58,h:16+r*20,m:ok?"green":"bad",grow:1});
         return {B:[a,b1,b2,b],L:[under(a,`${S.mOx}배`),above(b,`${S.mRed}배`,{tone:"mute"}),above(b1,`내는 ${o}e⁻`,{tone:ok?"ok":"sun"}),under(b2,`받는 ${r}e⁻`,{tone:ok?"ok":"bad"})],W:[{...link(a,b1),flow:ok?go2(1.4,"green",2):null},{...link(b2,b),flow:ok?go2(1.4,"green",2):null}],V:[[0,0,190]]};
       }},
      {n:"식 합치기",k:"직접 해보기",h:"두 반쪽을 더하고 전자를 지워요",
       b:`<p>전자 수가 같아지면 두 식을 더해요. 양쪽에 똑같이 있는 <b>6e⁻</b>는 서로 지워져요.</p>`,
       c:S=>ctl(picks("순서","mergeSt",["1. 나란히","2. 6e⁻ 소거","3. 전체 식"],S.mergeSt))+`<p>${["산화: 2Al → 2Al³⁺ + <b>6e⁻</b><br>환원: 3Cu²⁺ + <b>6e⁻</b> → 3Cu","양쪽의 <b>6e⁻</b>를 수학 식처럼 지워 내요.","완성: <b>2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu</b>. 양쪽 전하가 +6으로 같아요."][S.mergeSt]}</p>`,
       scene:S=>{
         const st=S.mergeSt;
         const a1=part("echem1Atom","a1",-240,st===2?0:-100,{sym:"2Al",col:"al"});
         const a2=part("echem1Atom","a2",180,st===2?0:-100,{sym:"2Al³⁺",col:"al",glow:st===2?"ok":""});
         const c1=part("echem1Atom","c1",st===2?-100:-240,st===2?0:100,{sym:"3Cu²⁺",col:"cu"});
         const c2=part("echem1Atom","c2",st===2?300:180,st===2?0:100,{sym:"3Cu",col:"cu",glow:st===2?"ok":""});
         const B=[a1,c1,a2,c2], L=[];
         if(st<2){
           const e1=part("pack","e1",0,-100,{w:58,d:44,h:38,m:st===1?"bad":"sun",text:"6e⁻",fs:16});
           const e2=part("pack","e2",0,100,{w:58,d:44,h:38,m:st===1?"bad":"sun",text:"6e⁻",fs:16});
           B.push(e1,e2);
           L.push(above(e1,st===1?"양쪽 6e⁻ 소거!":"산화 6e⁻",{tone:st===1?"bad":"sun"}),under(e2,"환원 6e⁻",{tone:st===1?"bad":"mute"}));
           return {B,L,W:[link(a1,e1),link(e1,a2),link(c1,e2),link(e2,c2)]};
         }
         return {B,L:[above(a1,"반응물 (총 +6)",{tone:"sun"}),above(a2,"생성물 (총 +6)",{tone:"ok"})],W:[{...link(c1,a2),arrow:1,flow:go2(1.5,"green",2)}]};
       }},
      {n:"구경꾼 이온",k:"개념",h:"반응에 안 끼는 구경꾼은 빼요",
       b:`<p>황산구리(CuSO₄) 용액에 아연을 넣으면 황산 이온(<b>SO₄²⁻</b>)은 반응 전후 그대로 떠 있어요. 이런 이온이 <b>구경꾼 이온</b>이에요.</p><p>구경꾼을 빼고 실제 변하는 입자만 남긴 식이 <b>알짜 이온 반응식</b>이에요.</p>`,
       r:`염화구리(CuCl₂)를 써도 Cl⁻만 구경꾼이 될 뿐, 알짜 이온 반응식은 Zn + Cu²⁺ → Zn²⁺ + Cu로 같아요.`,
       scene:()=>{
         const z=part("echem1Atom","zn",-220,-50,{sym:"Zn",col:"zn",glow:"ox"});
         const c=part("echem1Atom","cu",180,-50,{sym:"Cu²⁺",col:"cu",glow:"red"});
         const s=part("echem1Atom","so",-20,130,{sym:"SO₄²⁻",col:"off",fs:15});
         return {B:[z,c,s],L:[above(z,"실제 반응 (산화)",{tone:"sun"}),above(c,"실제 반응 (환원)",{tone:"ok"}),under(s,"구경꾼 이온 (변화 없음)",{tone:"mute"})],W:[{...link(z,c),arrow:1,flow:go2(1.4,"sun",2)}]};
       }},
      {n:"전하 점검",k:"직접 해보기",h:"원자와 전하가 둘 다 맞아야 해요",
       b:`<p>원자 수만 맞고 전하가 틀린 식은 잘못된 식이에요. 아래 식을 점검해 보세요.</p>`,
       c:S=>{
         const c=CHKS[S.chkEq], ok=S.chkAns===c.ans;
         return ctl(picks("식 고르기","chkEq",CHKS.map(v=>v.nm),S.chkEq)+GAP+picks("판정","chkAns",["맞아요","원자 틀림","전하 틀림"],S.chkAns))+`<p><b>${c.eq}</b><br>${ok?"<b>정확해요!</b> ":"아쉬워요. "}${c.why}</p>`;
       },
       scene:S=>{
         const c=CHKS[S.chkEq], good=c.ans===0;
         const b1=part("bar","ql",-190,0,{w:74,d:62,h:20+c.lq*24,m:"acc",grow:1});
         const b2=part("bar","qr",10,0,{w:74,d:62,h:20+c.rq*24,m:c.lq===c.rq?"acc":"bad",grow:1});
         const st=part("safe","res",220,0,{icon:good?"check":"x",m:good?"green":"bad"});
         return {B:[b1,b2,st],L:[above(b1,`왼쪽 전하 ${fmt(c.lq)}`),above(b2,`오른쪽 전하 ${fmt(c.rq)}`,{tone:c.lq===c.rq?"":"bad"}),under(st,c.atomOk?(c.lq===c.rq?"완벽해요":"전하 불일치"):"원자 수 불일치",{tone:good?"ok":"bad"})],V:[[0,0,180]]};
       }},
      {n:"아연과 구리",k:"직접 해보기",h:"아연판을 구리 이온 용액에 넣어요",
       b:`<p><b>Zn + Cu²⁺ → Zn²⁺ + Cu</b> 반응을 진행해 보세요. 아연이 녹으며 파란 용액이 맑아져요.</p>`,
       c:S=>{
         const p=S.prog/100;
         return ctl(range("반응 진행","prog",S.prog,0,100,20,S.prog+"%","시작 전","반응 끝"))+`<p>아연 <b>${(p*65.4).toFixed(1)} g</b>이 녹고, 붉은 구리 <b>${(p*63.5).toFixed(1)} g</b>이 막대에 붙어요. ${S.prog===0?"아직 진한 파란색이에요.":S.prog<100?"푸른빛이 옅어지고 있어요.":"Cu²⁺가 다 반응해 투명해졌어요."}</p>`;
       },
       r:`아연 1몰(65.4 g)과 구리 1몰(63.5 g)의 질량이 비슷해 막대 무게 변화는 작아요.`,
       scene:S=>{
         const liq=S.prog<40?"blue":S.prog<100?"paleblue":"clear";
         const bk=part("echem1Beaker","bk",0,0,{liq,lv:.68,rod:"zn",coat:S.prog>0?"cu":"",txt:S.prog<100?"Cu²⁺":"Zn²⁺"});
         const zn=part("echem1Atom","zn",-220,0,{sym:"Zn²⁺",sub:"+2",col:"zn",glow:S.prog>0?"ox":""});
         const cu=part("bar","rem",220,0,{w:64,d:58,h:10+(100-S.prog)*1.3,m:"acc",grow:1});
         return {B:[zn,bk,cu],L:[under(zn,"녹아 나온 Zn²⁺"),above(bk,S.prog>0?"구리가 붙은 아연판":"깨끗한 아연판",{tone:S.prog>0?"sun":"mute"}),above(cu,`남은 Cu²⁺ ${100-S.prog}%`,{tone:"mute"})],W:[{...link(bk,zn),flow:S.prog>0&&S.prog<100?go2(1.6,"sun",2):null}],V:[[220,0,160]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 누가 더 전자를 잘 내줄까 ═════════ */
const ACTSERIES=(()=>{
  const SER=[
    {s:"Mg",nm:"마그네슘",rk:6,col:"mg",desc:"전자를 아주 잘 내줘 산과 격렬히 반응해요."},
    {s:"Zn",nm:"아연",rk:5,col:"zn",desc:"전자를 잘 내줘 도금이나 건전지 재료로 써요."},
    {s:"Fe",nm:"철",rk:4,col:"fe",desc:"공기와 물에 오래 닿으면 서서히 녹슬어요."},
    {s:"(H)",nm:"수소 (기준)",rk:3,col:"h",desc:"산에 녹는 금속과 안 녹는 금속을 가르는 기준이에요."},
    {s:"Cu",nm:"구리",rk:2,col:"cu",desc:"수소보다 뒤라 묽은 염산엔 안 녹고 은 이온은 밀어내요."},
    {s:"Ag",nm:"은",rk:1,col:"ag",desc:"반응성이 작아 광택이 오래가고 이온은 쉽게 석출돼요."},
    {s:"Au",nm:"금",rk:0,col:"au",desc:"전자를 가장 꽉 붙잡아 공기나 산에도 거의 안 변해요."}
  ];
  const RODS=[
    {s:"Mg",nm:"마그네슘",rk:6,col:"mg"},{s:"Zn",nm:"아연",rk:5,col:"zn"},{s:"Fe",nm:"철",rk:4,col:"fe"},{s:"Cu",nm:"구리",rk:2,col:"cu"},{s:"Ag",nm:"은",rk:1,col:"ag"}
  ];
  const IONS=[
    {s:"Zn²⁺",m:"Zn",nm:"아연",rk:5,liq:"clear",coat:"zn"},
    {s:"Fe²⁺",m:"Fe",nm:"철",rk:4,liq:"green",coat:"fe"},
    {s:"Cu²⁺",m:"Cu",nm:"구리",rk:2,liq:"blue",coat:"cu"},
    {s:"Ag⁺",m:"Ag",nm:"은",rk:1,liq:"clear",coat:"ag"}
  ];
  const ACIDS=[
    {nm:"Mg",col:"mg",bub:6,msg:"수소보다 훨씬 앞이라 수소 기체(H₂) 거품이 세게 올라와요."},
    {nm:"Zn",col:"zn",bub:4,msg:"수소보다 앞이라 수소 기체 거품이 보글보글 잘 생겨요."},
    {nm:"Fe",col:"fe",bub:2,msg:"수소보다 앞이라 천천히 녹으며 작은 거품이 올라와요."},
    {nm:"Cu",col:"cu",bub:0,msg:"수소보다 뒤라서 묽은 염산에 넣어도 거품이 안 생겨요."},
    {nm:"Ag",col:"ag",bub:0,msg:"수소보다 훨씬 뒤라서 묽은 산에 전혀 녹지 않아요."}
  ];
  const JOBS=[
    {nm:"전기 접점",opts:["철(Fe)","아연(Zn)","금(Au)"],cols:["fe","zn","au"],ans:2,why:"반응성이 가장 작은 금(Au)은 공기와 습기에도 녹슬지 않아 접점이 오래가요."},
    {nm:"구리 얻기",opts:["철(Fe)","은(Ag)","금(Au)"],cols:["fe","ag","au"],ans:0,why:"구리보다 반응성이 큰 철(Fe)을 넣어야 구리 이온을 밀어내고 구리를 얻어요."},
    {nm:"은 석출",opts:["구리(Cu)","은(Ag)","금(Au)"],cols:["cu","ag","au"],ans:0,why:"은보다 반응성이 큰 구리(Cu)를 넣어야 은 이온이 금속 은으로 석출돼요."}
  ];
  const DEPS=[
    {nm:"Zn+Cu²⁺",a:"Zn",ac:"zn",am:65.4,b:"Cu",bc:"cu",bm:63.5,ratio:1,e:2,eq:"Zn + Cu²⁺ → Zn²⁺ + Cu"},
    {nm:"Cu+2Ag⁺",a:"Cu",ac:"cu",am:63.5,b:"Ag",bc:"ag",bm:107.9,ratio:2,e:2,eq:"Cu + 2Ag⁺ → Cu²⁺ + 2Ag"},
    {nm:"2Al+3Cu²⁺",a:"Al",ac:"al",am:27.0,b:"Cu",bc:"cu",bm:63.5,ratio:1.5,e:3,eq:"2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu"}
  ];
  return {
    id:"activity-series",title:"누가 더 전자를 잘 내줄까",sub:"금속마다 전자를 내주고 이온이 되려는 세기가 달라요.",
    legend:"교과서의 금속 반응성 순서를 바탕으로 계산해요.",
    key:"반응성 이온화 경향 치환 구리 은 수소 산 귀금속 금 백금 석출량",
    init:()=>({step:0,mIdx:1,rodM:1,ionM:2,tAg:0,acidM:1,job:0,pickM:2,depRx:1,depMol:2}),
    enter:S=>{ S.tAg=0; },
    changed:(S,k)=>{ if(k==="job") S.pickM=0; },
    acts:{agStep:S=>{ S.tAg=S.tAg>=5?0:S.tAg+1; if(S.tAg>=5) return false; }},
    goals:[["금속 반응성 순서",0],["센 금속의 밀어내기",1],["구리선과 은 이온 모의실험",2],["수소 기준과 산 반응",3],["귀금속과 쓰임 고르기",4],["몰 수로 석출량 계산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=SER[S.mIdx]; return [["원소",m.nm,0],["위치",m.rk>3?"수소보다 앞":m.rk===3?"기준선":"수소보다 뒤",1]]; }
      if(s===1){ const r=RODS[S.rodM], i=IONS[S.ionM]; return [["비교",`${r.s} vs ${i.m}`,0],["반응 여부",r.rk>i.rk?"일어나요!":"안 일어나요",1]]; }
      if(s===2) return [["지난 시간",S.tAg+"분",0],["용액 색",S.tAg===0?"무색":S.tAg<3?"연한 파랑":"파란색 (Cu²⁺)",1]];
      if(s===3){ const a=ACIDS[S.acidM]; return [["금속",a.nm,0],["수소 기체",a.bub?"발생해요":"안 나와요",1]]; }
      if(s===4) return [["금·백금 반응성","가장 낮음",1],["자연 상태","순수 금속",0]];
      if(s===5){ const j=JOBS[S.job]; return [["선택",j.opts[S.pickM],0],["적합 여부",S.pickM===j.ans?"알맞아요":"안 맞아요",1]]; }
      const d=DEPS[S.depRx], mol=S.depMol*.1, dm=mol*d.ratio; return [[`${d.a} 녹음`,mol.toFixed(1)+" mol",0],[`${d.b} 석출`,`${dm.toFixed(2)} mol (${(dm*d.bm).toFixed(1)} g)`,1]];
    },
    steps:[
      {n:"반응성 줄",k:"직접 해보기",h:"전자를 잘 내주는 순서로 세워요",
       b:`<p>금속마다 전자를 내주고 이온이 되려는 힘(<b>반응성</b>)이 달라요. 왼쪽일수록 쉽게 산화돼요.</p>`,
       c:S=>{ const m=SER[S.mIdx]; return ctl(picks("금속","mIdx",SER.map(x=>x.s),S.mIdx))+`<p><b>${m.nm}</b>: ${m.desc}</p>`; },
       r:`오른쪽(Au 쪽)일수록 전자를 꽉 잡아, 이온이라면 금속으로 돌아오기 쉬워요.`,
       scene:S=>{
         const B=SER.map((m,i)=>part("bar","sr"+i,-270+i*90,0,{w:58,d:58,h:28+m.rk*24,m:i===S.mIdx?"sun":m.rk===3?"bad":m.rk>3?"acc":"steel",grow:1,delay:i*30}));
         return {B,L:[above(B[S.mIdx],`${SER[S.mIdx].nm}`,{tone:"sun"}),under(B[0],"전자 잘 내줌"),under(B[3],"수소 기준",{tone:"bad"}),under(B[6],"아주 안정")],V:[[0,0,195]]};
       }},
      {n:"밀어내기",k:"직접 해보기",h:"센 금속이 약한 이온을 밀어내요",
       b:`<p>반응성이 큰 금속 막대를 작은 금속 이온 용액에 넣으면 자리를 바꿔요.</p>`,
       c:S=>{
         const r=RODS[S.rodM], i=IONS[S.ionM], go=r.rk>i.rk;
         return ctl(picks("금속 막대","rodM",RODS.map(x=>x.s),S.rodM)+GAP+picks("용액 이온","ionM",IONS.map(x=>x.s),S.ionM))+`<p>${go?`<b>반응해요!</b> ${r.nm} 막대가 녹고 <b>${i.nm}(${i.m})</b>이 표면에 석출돼요.`:r.rk===i.rk?"같은 금속이라 변화가 없어요.":`<b>반응 안 해요.</b> ${r.nm} 쪽 반응성이 작아 이온을 밀어내지 못해요.`}</p>`;
       },
       scene:S=>{
         const r=RODS[S.rodM], i=IONS[S.ionM], go=r.rk>i.rk;
         const bk=part("echem1Beaker","bk",-140,0,{liq:i.liq,lv:.66,rod:r.col,coat:go?i.coat:"",txt:i.s});
         const b1=part("bar","r1",115,-55,{w:58,d:54,h:26+r.rk*22,m:go?"sun":"steel",grow:1});
         const b2=part("bar","r2",225,45,{w:58,d:54,h:26+i.rk*22,m:"acc",grow:1});
         return {B:[bk,b1,b2],L:[above(bk,go?`${i.m} 석출!`:`변화 없음`,{tone:go?"ok":"mute"}),above(b1,`막대 ${r.s}`,{tone:go?"sun":"mute"}),under(b2,`이온 ${i.s}`)],V:[[115,-55,180]]};
       }},
      {n:"구리와 은",k:"직접 해보기",h:"구리선을 은 이온 용액에 넣어 봐요",
       b:`<p>무색 질산은(AgNO₃) 용액에 구리선을 넣으면 <b>Cu + 2Ag⁺ → Cu²⁺ + 2Ag</b> 반응이 일어나요.</p>`,
       c:S=>ctl(range("지난 시간","tAg",S.tAg,0,5,1,S.tAg+"분","0분","5분")+GAP+playBtn("agStep",S.tAg>=5?"처음부터 다시":"자동 진행",550))+`<p>${S.tAg===0?"구리선은 붉고 용액은 투명해요. 재생하거나 슬라이더를 옮겨 보세요.":S.tAg<5?"은빛 결정이 자라고, Cu²⁺가 녹아 나와 용액이 <b>파랗게</b> 변해요.":"구리선이 은 결정으로 덮이고 용액이 진한 파란색이 됐어요."}</p>`,
       r:`구리 1몰(63.5 g)이 녹을 때 은 2몰(215.8 g)이 붙어 막대가 점점 무거워져요.`,
       scene:S=>{
         const liq=S.tAg===0?"clear":S.tAg<3?"paleblue":"blue";
         const bk=part("echem1Beaker","bk",-100,0,{liq,lv:.68,rod:"cu",coat:S.tAg>0?"ag":"",txt:S.tAg>1?"Cu²⁺":"Ag⁺"});
         const bar=part("bar","agm",190,0,{w:72,d:62,h:14+S.tAg*28,m:"steel",grow:1});
         return {B:[bk,bar],L:[under(bk,S.tAg>0?"은 결정이 자란 구리선":"깨끗한 구리선"),above(bar,`석출된 은 ${(S.tAg*2.2).toFixed(1)} g`,{tone:S.tAg>0?"sun":"mute"})],W:[{...link(bk,bar),flow:S.tAg>0&&S.tAg<5?go2(1.4,"acc",2):null}],V:[[190,0,175]]};
       }},
      {n:"산에 녹을까",k:"직접 해보기",h:"수소보다 앞선 금속만 산에 녹아요",
       b:`<p>묽은 산 속 <b>H⁺</b>보다 반응성이 큰 금속만 <b>수소 기체(H₂)</b> 거품을 내며 녹아요.</p>`,
       c:S=>{ const a=ACIDS[S.acidM]; return ctl(picks("묽은 산에 넣을 금속","acidM",ACIDS.map(x=>x.nm),S.acidM))+`<p><b>${a.nm}</b>: ${a.msg}</p>`; },
       r:`실험실에서는 묽은 산을 안전 장비와 함께 다뤄요. 구리·은은 묽은 염산에 안 녹아요.`,
       scene:S=>{
         const a=ACIDS[S.acidM];
         const bk=part("echem1Beaker","bk",-110,0,{liq:"clear",lv:.7,rod:a.col,bub:a.bub,txt:"H⁺"});
         const h2=part("echem1Atom","h2",190,0,{sym:a.bub?"H₂ ↑":"–",col:a.bub?"sun":"off",flat:1});
         return {B:[bk,h2],L:[under(bk,`${a.nm} + 묽은 산`),above(h2,a.bub?"수소 기체 발생!":"반응 안 함",{tone:a.bub?"sun":"mute"})],W:[a.bub?{...link(bk,h2),arrow:1,flow:go2(1.2,"sun",Math.min(3,Math.ceil(a.bub/2)))}:{...link(bk,h2),tone:"cut"}]};
       }},
      {n:"금과 백금",k:"개념",h:"금과 백금이 안 변하는 까닭이에요",
       b:`<p>철은 금세 녹슬고 구리도 청록빛으로 변하지만, <b>금(Au)과 백금(Pt)</b>은 반응성 줄의 맨 끝이라 전자를 좀처럼 내주지 않아요.</p><p>덕분에 공기·물·습기를 만나도 수천 년 동안 원래 빛깔을 지켜요.</p>`,
       r:`땅속에서 화합물이 아닌 순수한 금속 덩어리(사금 등)로 발견되는 까닭도 반응성이 아주 작기 때문이에요.`,
       scene:()=>{
         const fe=part("echem1Atom","fe",-220,0,{sym:"Fe",sub:"녹슴",col:"fe",glow:"ox"});
         const cu=part("echem1Atom","cu",0,0,{sym:"Cu",sub:"변색",col:"teal"});
         const au=part("echem1Atom","au",220,0,{sym:"Au",sub:"그대로",col:"au",glow:"ok"});
         return {B:[fe,cu,au],L:[under(fe,"쉽게 산화"),above(cu,"서서히 변색",{tone:"mute"}),under(au,"안 변하는 귀금속",{tone:"ok"})]};
       }},
      {n:"금속 고르기",k:"직접 해보기",h:"반응성 순서로 알맞은 금속을 골라요",
       b:`<p>반응성이 커야 할 때와 작아야 할 때가 달라요. 상황에 맞는 금속을 골라 보세요.</p>`,
       c:S=>{
         const j=JOBS[S.job], ok=S.pickM===j.ans;
         return ctl(picks("상황","job",JOBS.map(x=>x.nm),S.job)+GAP+picks("금속","pickM",j.opts,S.pickM))+`<p>${ok?"<b>알맞은 선택이에요!</b> ":"다시 골라 보세요. "}${j.why}</p>`;
       },
       scene:S=>{
         const j=JOBS[S.job], ok=S.pickM===j.ans;
         const left=S.job===0?part("chip","tg",-210,0,{icon:"bolt",m:"acc"}):part("echem1Beaker","tg",-210,0,{liq:S.job===1?"blue":"clear",lv:.65,txt:S.job===1?"Cu²⁺":"Ag⁺"});
         const met=part("echem1Atom","mt",10,0,{sym:j.opts[S.pickM].split("(")[0],col:j.cols[S.pickM],glow:ok?"ok":""});
         const chk=part("safe","ck",220,0,{icon:ok?"check":"x",m:ok?"green":"bad"});
         return {B:[left,met,chk],L:[under(left,j.nm),above(met,j.opts[S.pickM],{tone:"sun"}),under(chk,ok?"알맞아요":"안 맞아요",{tone:ok?"ok":"bad"})],W:[link(left,met),link(met,chk)]};
       }},
      {n:"석출량 계산",k:"직접 해보기",h:"몰 수로 석출되는 질량을 계산해요",
       b:`<p>몰 비와 원자량(Cu 63.5, Ag 107.9)으로 석출되는 금속 질량을 구해요.</p>`,
       c:S=>{
         const d=DEPS[S.depRx], n1=S.depMol*.1, n2=n1*d.ratio, m1=n1*d.am, m2=n2*d.bm;
         return ctl(picks("반응","depRx",DEPS.map(x=>x.nm),S.depRx)+GAP+range(`${d.a} 녹은 양`,"depMol",S.depMol,1,5,1,n1.toFixed(1)+" mol","0.1 mol","0.5 mol"))+`<p><b>${d.eq}</b><br>${d.a} ${m1.toFixed(1)} g이 녹으면 ${d.b} <b>${n2.toFixed(2)} mol (${m2.toFixed(1)} g)</b>이 붙어요.</p>`;
       },
       scene:S=>{
         const d=DEPS[S.depRx], n1=S.depMol*.1, n2=n1*d.ratio, m1=n1*d.am, m2=n2*d.bm;
         const bk=part("echem1Beaker","bk",-220,0,{w:92,d:92,h:108,liq:d.b==="Cu"?"blue":"clear",rod:d.ac,coat:d.bc,lv:.64});
         const b1=part("bar","m1",10,0,{w:74,d:62,h:14+m1*1.3,m:"sun",grow:1});
         const b2=part("bar","m2",215,0,{w:74,d:62,h:14+Math.min(175,m2*1.3),m:"acc",grow:1});
         return {B:[bk,b1,b2],L:[under(bk,`전자 ${(n1*d.e).toFixed(1)} mol 이동`),above(b1,`녹은 ${d.a} ${m1.toFixed(1)} g`,{tone:"sun"}),under(b2,`석출 ${d.b} ${m2.toFixed(1)} g`,{tone:"ok"})],W:[{...link(bk,b1),flow:go2(1.5,"sun",2)},{...link(b1,b2),arrow:1,flow:go2(1.5,"acc",2)}],V:[[215,0,190]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 산성·염기성 물에서 식 맞추기 ═════════ */
const ACIDBASEHALF=(()=>{
  const fmt=n=>n>0?"+"+n:String(n);
  const NEEDS=[
    {nm:"산소(O)",tool:"H₂O",why:"부족한 산소 1개마다 반대편에 <b>H₂O 1개</b>를 더해요."},
    {nm:"수소(H)",tool:"H⁺",why:"산성 물에서는 부족한 수소 1개마다 <b>H⁺ 1개</b>를 더해요."},
    {nm:"전하",tool:"e⁻",why:"양쪽 전하가 같아지게 큰 쪽에 <b>전자(e⁻)</b>를 더해요."}
  ];
  const ORDS=[
    {nm:"1. 중심",eq:"NO₃⁻ → NO",note:"질소(N)가 양쪽 1개씩 맞는지 먼저 확인해요."},
    {nm:"2. 산소",eq:"NO₃⁻ → NO + <b>2H₂O</b>",note:"오른쪽에 O가 2개 모자라 H₂O 2개를 더해요."},
    {nm:"3. 수소",eq:"NO₃⁻ + <b>4H⁺</b> → NO + 2H₂O",note:"오른쪽 H가 4개라 왼쪽에 H⁺ 4개를 더해요."},
    {nm:"4. 전자",eq:"NO₃⁻ + 4H⁺ + <b>3e⁻</b> → NO + 2H₂O",note:"왼쪽 전하(+3)를 오른쪽(0)에 맞추려 3e⁻를 넣어요."}
  ];
  const BASES=[
    {nm:"1. 산성식",eq:"MnO₄⁻ + 4H⁺ + 3e⁻ → MnO₂ + 2H₂O",note:"먼저 산성 규칙대로 O, H, 전하를 맞춰요."},
    {nm:"2. +OH⁻",eq:"MnO₄⁻ + 4H⁺ + <b>4OH⁻</b> + 3e⁻ → MnO₂ + 2H₂O + <b>4OH⁻</b>",note:"양쪽에 H⁺ 수만큼 OH⁻ 4개씩을 더해요."},
    {nm:"3. 물 합침",eq:"MnO₄⁻ + <b>4H₂O</b> + 3e⁻ → MnO₂ + 2H₂O + 4OH⁻",note:"왼쪽 4H⁺와 4OH⁻가 만나 4H₂O가 돼요."},
    {nm:"4. 물 소거",eq:"MnO₄⁻ + <b>2H₂O</b> + 3e⁻ → MnO₂ + <b>4OH⁻</b>",note:"양쪽에서 겹치는 2H₂O를 빼면 완성이에요!"}
  ];
  return {
    id:"balance-acid-base",title:"산성·염기성 물에서 식 맞추기",sub:"물속에서 산소와 수소가 들어간 반쪽 반응을 차근차근 맞춰요.",
    legend:"원자 수와 전하 합을 단계마다 실제 계산해요.",
    key:"산성 용액 염기성 용액 H+ OH- H2O 과망가니즈산 MnO4- MnO2 전하 합",
    init:()=>({step:0,need:0,ord:0,nW:4,nH:4,nE:3,feMul:1,baseSt:0,env:0,verEq:0,verE:5}),
    changed:(S,k)=>{ if(k==="verEq") S.verE=S.verEq?3:5; },
    goals:[["물과 H⁺로 원자 채우기",0],["산소→수소→전자 순서",1],["과망가니즈산 식 맞추기",2],["산성 전체 식 합치기",3],["염기성 OH⁻ 변환과 생성물",4],["전하 합으로 최종 검산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["부족한 것",NEEDS[S.need].nm,0],["채우는 재료",NEEDS[S.need].tool,1]];
      if(s===1) return [["맞추기 단계",`${S.ord+1} / 4`,1],["지금 맞춘 것",["N","O","H","전하"][S.ord],0]];
      if(s===2){ const oOk=S.nW===4, hOk=S.nH===S.nW*2, qOk=(-1+S.nH-S.nE)===2; return [["O·H 균형",oOk&&hOk?"맞음":"조절 필요",oOk&&hOk?0:1],["전하 합",`${fmt(-1+S.nH-S.nE)} vs +2`,qOk?0:1]]; }
      if(s===3) return [["MnO₄⁻ 받는 e⁻","5개",0],["Fe²⁺ 내는 e⁻",S.feMul+"개",S.feMul===5?0:1]];
      if(s===4) return [["변환 단계",`${S.baseSt+1} / 4`,1],["남은 H⁺",S.baseSt<2?"4개":"0개",0]];
      if(s===5) return [["생성물",S.env===0?"Mn²⁺ (무색)":"MnO₂ (갈색)",1],["얻는 전자",S.env===0?"5개":"3개",0]];
      const lq=S.verEq===0?(-1+8-S.verE):(-1-S.verE), rq=S.verEq===0?2:-4;
      return [["왼쪽 전하",fmt(lq),lq===rq?0:1],["오른쪽 전하",fmt(rq),0]];
    },
    steps:[
      {n:"물속 재료",k:"직접 해보기",h:"산소와 수소는 물과 H⁺로 채워요",
       b:`<p>MnO₄⁻ → Mn²⁺처럼 산소가 사라져 보일 땐 물속의 <b>H₂O</b>, <b>H⁺</b>, <b>e⁻</b>로 짝을 맞춰요.</p>`,
       c:S=>ctl(picks("부족한 것","need",NEEDS.map(x=>x.nm),S.need))+`<p>${NEEDS[S.need].why}</p>`,
       r:`물속 반응이라 물 분자와 수소 이온이 곁에서 자유롭게 참여해요.`,
       scene:S=>{
         const m1=part("echem1Atom","m1",-240,-90,{sym:"MnO₄⁻",col:"mn",fs:15});
         const m2=part("echem1Atom","m2",240,-90,{sym:"Mn²⁺",col:"acc",fs:15});
         const ts=[["H₂O","acc"],["H⁺","sun"],["e⁻","violet"]].map(([t,c],i)=>part("pack","t"+i,-170+i*170,95,{w:76,d:54,h:46,m:i===S.need?c:"off",text:t,fs:19}));
         return {B:[m1,m2,...ts],L:[above(m1,"산소 4개 있음",{tone:"mute"}),above(m2,"산소 0개",{tone:"mute"}),under(ts[S.need],`${NEEDS[S.need].nm} 해결!`,{tone:"sun"})],W:[{...link(m1,m2),arrow:1}]};
       }},
      {n:"맞추기 순서",k:"직접 해보기",h:"산소 → 수소 → 전자 순서로 맞춰요",
       b:`<p><b>NO₃⁻ → NO</b>를 네 단계 순서대로 눌러 따라가 보세요. 순서가 바뀌면 앞이 틀어져요.</p>`,
       c:S=>ctl(picks("단계","ord",ORDS.map(x=>x.nm),S.ord))+`<p>${ORDS[S.ord].eq}<br>${ORDS[S.ord].note}</p>`,
       scene:S=>{
         const l=part("echem1Atom","no3",-230,0,{sym:"NO₃⁻",col:"n",fs:16});
         const r=part("echem1Atom","no",110,0,{sym:"NO",col:"n",glow:S.ord===3?"ok":""});
         const B=[l,r], L=[under(l,"반응물"),under(r,"생성물")];
         if(S.ord>=1){ const w=part("echem1Atom","h2o",265,0,{w:74,d:74,h:80,sym:"2H₂O",col:"acc",fs:15,flat:1}); B.push(w); L.push(above(w,"O 맞춤",{tone:S.ord===1?"sun":"mute"})); }
         if(S.ord>=2){ const hp=part("echem1Atom","hp",-115,-110,{w:70,d:70,h:76,sym:"4H⁺",col:"sun",fs:16,flat:1}); B.push(hp); L.push(above(hp,"H 맞춤",{tone:S.ord===2?"sun":"mute"})); }
         if(S.ord>=3){ const e=part("pack","el",-115,110,{w:64,d:46,h:40,m:"green",text:"3e⁻",fs:17}); B.push(e); L.push(under(e,"전하 0 = 0!",{tone:"ok"})); }
         return {B,L,W:[{...link(l,r),arrow:1}]};
       }},
      {n:"MnO₄⁻ 연습",k:"직접 해보기",h:"과망가니즈산 이온 계수를 넣어요",
       b:`<p>산성 <b>MnO₄⁻</b> 반쪽 식의 O, H, 전하가 모두 맞게 세 계수를 골라 보세요.</p>`,
       c:S=>{
         const oOk=S.nW===4, hOk=S.nH===S.nW*2, lq=-1+S.nH-S.nE, qOk=lq===2, all=oOk&&hOk&&qOk;
         return ctl(pickN("오른쪽 H₂O","nW",[2,4,6],S.nW,"개")+GAP+pickN("왼쪽 H⁺","nH",[4,6,8],S.nH,"개")+GAP+pickN("왼쪽 e⁻","nE",[3,5,7],S.nE,"개"))+`<p>${all?"<b>완벽해요!</b> MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O!":!oOk?`산소: 왼쪽 4개, 오른쪽 ${S.nW}개. H₂O부터 맞춰요.`:!hOk?`수소: 왼쪽 ${S.nH}개, 오른쪽 ${S.nW*2}개. H⁺를 맞춰요.`:`전하: 왼쪽 ${fmt(lq)}, 오른쪽 +2. e⁻를 맞춰요.`}</p>`;
       },
       scene:S=>{
         const oOk=S.nW===4, hOk=S.nH===S.nW*2, qOk=(-1+S.nH-S.nE)===2;
         const b1=part("echem1Beaker","bl",-230,0,{liq:"purple",lv:.68,txt:"MnO₄⁻"});
         const b2=part("echem1Beaker","br",230,0,{liq:"clear",lv:.68,txt:"Mn²⁺"});
         const cs=[["O",oOk],["H",hOk],["전하",qOk]].map(([t,ok],i)=>part("safe","c"+i,-95+i*95,0,{w:62,d:54,h:62,icon:ok?"check":"x",m:ok?"green":"bad"}));
         return {B:[b1,...cs,b2],L:[above(b1,`+${S.nH}H⁺ +${S.nE}e⁻`,{tone:"sun"}),above(b2,`+${S.nW}H₂O`,{tone:"mute"}),under(cs[0],"산소"),under(cs[1],"수소"),under(cs[2],"전하")],W:[{...link(b1,b2),flow:oOk&&hOk&&qOk?go2(1.4,"green",3):null}]};
       }},
      {n:"전체 식 합치기",k:"직접 해보기",h:"철(II) 이온과 합쳐 식을 완성해요",
       b:`<p>MnO₄⁻는 전자 <b>5개</b>를 받고, Fe²⁺ → Fe³⁺ + e⁻는 <b>1개</b>를 내줘요. 몇 배를 곱할까요?</p>`,
       c:S=>{
         const ok=S.feMul===5;
         return ctl(pickN("Fe²⁺ 반쪽 배수","feMul",[1,2,3,5],S.feMul,"배"))+`<p>${ok?"<b>정답!</b> MnO₄⁻ + <b>5Fe²⁺</b> + 8H⁺ → Mn²⁺ + <b>5Fe³⁺</b> + 4H₂O (전하 +17).":`Fe²⁺ ${S.feMul}개는 전자 ${S.feMul}개만 내줘요. 5개와 맞춰 보세요.`}</p>`;
       },
       r:`과망가니즈산 이온 1개가 Fe²⁺ 5개를 산화시켜요. 다음 레슨 적정에서 바로 써요.`,
       scene:S=>{
         const ok=S.feMul===5;
         const mn=part("echem1Atom","mn",-260,0,{sym:"MnO₄⁻",sub:"5e⁻",col:"mn",fs:15,glow:"red"});
         const fe=part("echem1Atom","fe",260,0,{sym:`${S.feMul}Fe²⁺`,sub:`${S.feMul}e⁻`,col:"green",fs:15,glow:ok?"ok":"ox"});
         const b1=part("bar","eb1",-75,0,{w:58,d:54,h:16+5*24,m:"violet",grow:1});
         const b2=part("bar","eb2",75,0,{w:58,d:54,h:16+S.feMul*24,m:ok?"green":"sun",grow:1});
         return {B:[mn,b1,b2,fe],L:[under(mn,"받는 쪽"),above(fe,"내는 쪽",{tone:"mute"}),above(b1,"필요 5e⁻",{tone:"mute"}),under(b2,`공급 ${S.feMul}e⁻`,{tone:ok?"ok":"sun"})],W:[{...link(fe,mn),flow:ok?go2(1.4,"green",3):null}],V:[[0,0,175]]};
       }},
      {n:"염기성 변환",k:"직접 해보기",h:"염기성에서는 H⁺를 OH⁻로 바꿔요",
       b:`<p>염기성 물에는 <b>OH⁻</b>가 많아요. 산성 식 양쪽에 OH⁻를 더해 물로 바꿔 봐요.</p>`,
       c:S=>ctl(picks("순서","baseSt",BASES.map(x=>x.nm),S.baseSt))+`<p>${BASES[S.baseSt].eq}<br>${BASES[S.baseSt].note}</p>`,
       scene:S=>{
         const st=S.baseSt;
         const l=part("echem1Atom","mn",-230,0,{sym:"MnO₄⁻",col:"mn",fs:15});
         const r=part("echem1Atom","mo",220,0,{sym:"MnO₂",col:"c",fs:16,glow:st===3?"ok":""});
         const lp=part("pack","lp",-70,-85,{w:92,d:48,h:42,m:st===2?"green":"sun",text:["4H⁺","4H⁺+4OH⁻","4H₂O","2H₂O"][st],fs:15});
         const rp=part("pack","rp",80,95,{w:98,d:48,h:42,m:st===3?"green":"acc",text:["2H₂O","2H₂O+4OH⁻","2H₂O+4OH⁻","4OH⁻"][st],fs:14});
         return {B:[l,lp,rp,r],L:[under(l,"반응물"),above(lp,st<2?"H⁺가 있어요":"물로 바뀜",{tone:st<2?"sun":"ok"}),under(rp,st===3?"2H₂O 소거 완료":"생성물 쪽",{tone:st===3?"ok":"mute"})],W:[{...link(l,r),arrow:1}]};
       }},
      {n:"산성 vs 염기성",k:"직접 해보기",h:"용액 성질에 따라 생성물이 달라요",
       b:`<p>같은 보라색 <b>MnO₄⁻</b>(+7)도 산성이냐 약염기성이냐에 따라 생성물과 전자 수가 달라요.</p>`,
       c:S=>ctl(picks("용액 환경","env",["산성 (H⁺)","약염기성 (OH⁻)"],S.env))+`<p>${S.env===0?"산성에서는 전자 <b>5개</b>를 얻어 무색 <b>Mn²⁺(+2)</b>가 돼요.":"중성·약염기성에서는 전자 <b>3개</b>를 얻어 갈색 앙금 <b>MnO₂(+4)</b>가 돼요."}</p>`,
       r:`pH에 따라 반응 경로가 달라져서 실험할 때는 먼저 용액의 산성을 맞춰요.`,
       scene:S=>{
         const b1=part("echem1Beaker","b1",-210,0,{liq:"purple",lv:.7,txt:"MnO₄⁻"});
         const b2=part("echem1Beaker","b2",210,0,{liq:S.env===0?"clear":"brown",sed:S.env===1?"brown":"",lv:.7,txt:S.env===0?"Mn²⁺":"MnO₂"});
         const e=part("pack","ep",0,0,{w:72,d:50,h:44,m:S.env===0?"acc":"sun",text:S.env===0?"+5e⁻":"+3e⁻",fs:18});
         return {B:[b1,e,b2],L:[under(b1,"보라색 (+7)"),above(e,S.env===0?"전자 5개 얻음":"전자 3개 얻음",{tone:"sun"}),under(b2,S.env===0?"무색 Mn²⁺ (+2)":"갈색 앙금 MnO₂ (+4)",{tone:S.env===0?"ok":"bad"})],W:[{...link(b1,e),flow:go2(1.4,"sun",2)},{...link(e,b2),arrow:1,flow:go2(1.4,"acc",2)}]};
       }},
      {n:"전하 검산",k:"직접 해보기",h:"마지막은 전하 합으로 검산해요",
       b:`<p>계수 하나만 틀려도 전하 합이 어긋나요. 전자 수를 바꿔 일치하는 순간을 찾으세요.</p>`,
       c:S=>{
         const isB=S.verEq===1, lq=isB?(-1-S.verE):(-1+8-S.verE), rq=isB?-4:2, ok=lq===rq;
         return ctl(picks("검산 식","verEq",["산성 MnO₄⁻→Mn²⁺","염기성 MnO₄⁻→MnO₂"],S.verEq)+GAP+range("왼쪽 전자 수","verE",S.verE,1,7,1,S.verE+"e⁻","1개","7개"))+`<p>왼쪽 <b>${fmt(lq)}</b> vs 오른쪽 <b>${fmt(rq)}</b>. ${ok?`<b>일치해요!</b> 전자 ${S.verE}개가 정답이에요.`:lq>rq?"전자를 더 넣어 보세요.":"전자를 줄여 보세요."}</p>`;
       },
       scene:S=>{
         const isB=S.verEq===1, lq=isB?(-1-S.verE):(-1+8-S.verE), rq=isB?-4:2, ok=lq===rq;
         const b1=part("bar","cl",-190,0,{w:74,d:62,h:Math.max(14,85+lq*10),m:ok?"green":"sun",grow:1});
         const b2=part("bar","cr",10,0,{w:74,d:62,h:Math.max(14,85+rq*10),m:ok?"green":"acc",grow:1});
         const st=part("safe","st",220,0,{icon:ok?"check":"x",m:ok?"green":"bad"});
         return {B:[b1,b2,st],L:[above(b1,`왼쪽 ${fmt(lq)}`,{tone:ok?"ok":"sun"}),above(b2,`오른쪽 ${fmt(rq)}`,{tone:"mute"}),under(st,ok?"전하 합 일치!":"다시 맞추기",{tone:ok?"ok":"bad"})],V:[[0,0,170]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 산화·환원으로 양 재기 ═════════ */
const REDOXTITR=(()=>{
  const ANALS=[
    {nm:"Fe²⁺(1e⁻)",sym:"Fe²⁺",col:"green",e:1,why:"전자 1개를 내줘 MnO₄⁻ 1몰당 <b>5몰</b>이 반응해요."},
    {nm:"C₂O₄²⁻(2e⁻)",sym:"C₂O₄²⁻",col:"sun",e:2,why:"전자 2개를 내줘 MnO₄⁻ 1몰당 <b>2.5몰</b>이 반응해요."},
    {nm:"H₂O₂(2e⁻)",sym:"H₂O₂",col:"acc",e:2,why:"전자 2개를 내줘 MnO₄⁻ 1몰당 <b>2.5몰</b>이 반응해요."}
  ];
  const CKMN=[0.01,0.02,0.04];
  const DRINKS=[
    {nm:"오렌지",full:"오렌지 주스",ref:25,refMg:44.0,liq:"orange"},
    {nm:"사과",full:"사과 주스",ref:10,refMg:17.6,liq:"amber"},
    {nm:"비타민 음료",full:"비타민 음료",ref:40,refMg:70.4,liq:"orange"}
  ];
  const CHSUM=[
    {nm:"1.산화수",q:"어느 원자가 전자를 잃고 얻었나?",ex:"MnO₄⁻의 Mn은 +7, Mn²⁺는 +2예요."},
    {nm:"2.반쪽식",q:"주고받는 전자 수를 어떻게 맞추나?",ex:"산화·환원 반쪽으로 나눠 최소공배수를 구해요."},
    {nm:"3.반응성",q:"금속을 넣으면 반응이 일어날까?",ex:"Mg > Zn > Fe > (H) > Cu > Ag > Au로 판정해요."},
    {nm:"4.산·염기",q:"산소·수소가 든 식은 어떻게 맞추나?",ex:"H₂O → H⁺ → e⁻ 순으로 맞추고 염기성은 OH⁻로 바꿔요."},
    {nm:"5.적정",q:"모르는 용액의 진하기는 얼마인가?",ex:"끝점 부피와 전자 몰 비로 시료 농도를 구해요."}
  ];
  return {
    id:"redox-titration",title:"산화·환원으로 양 재기",sub:"색이 바뀌는 순간을 잡아, 용액 속 물질의 진하기를 구해요.",
    legend:SIM,
    key:"적정 끝점 종말점 과망가니즈산 몰 비 농도 비타민C 오차 메니스커스",
    init:()=>({step:0,vDrop:0,anal:0,mMn:2,vUsed:20,cKmn:1,drink:0,vI2:15,errV:5,chSum:0}),
    enter:S=>{ S.vDrop=0; },
    acts:{add1:S=>{ S.vDrop=Math.min(25,S.vDrop+1); }, resetV:S=>{ S.vDrop=0; }},
    goals:[["방울방울 끝점 찾기",0],["보라색이 스스로 알려 주는 끝점",1],["전자 수로 몰 비 구하기",2],["쓴 부피로 농도 계산",3],["비타민 C 재기와 눈금 오차",4],["1장 전체 이어 보기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["넣은 KMnO₄",S.vDrop+" mL",0],["용액 상태",S.vDrop<20?"무색 (반응 중)":S.vDrop===20?"연분홍 (끝점!)":"진보라 (지나침)",1]];
      if(s===1) return [["지시약","따로 안 넣음",0],["끝점 색","연한 분홍색",1]];
      if(s===2){ const a=ANALS[S.anal], e=S.mMn*5, am=e/a.e; return [["옮겨 간 전자",e+" mmol",0],[`${a.sym} 양`,am.toFixed(1)+" mmol",1]]; }
      if(s===3){ const c=CKMN[S.cKmn], fe=c*S.vUsed*5/25; return [["쓴 KMnO₄",S.vUsed+" mL",0],["Fe²⁺ 농도",fe.toFixed(3)+" M",1]]; }
      if(s===4){ const mg=S.vI2*0.01*176.1; return [["넣은 I₂",S.vI2+" mL",0],["비타민 C",mg.toFixed(1)+" mg",1]]; }
      if(s===5){ const dv=S.errV/10, v=20+dv, c=0.004*v, pe=dv/20*100; return [["잰 농도",c.toFixed(4)+" M",1],["오차 비율",(pe>=0?"+":"")+pe.toFixed(1)+"%",pe?1:0]]; }
      return [["1장 도구",CHSUM[S.chSum].nm,1]];
    },
    steps:[
      {n:"방울 넣기",k:"직접 해보기",h:"용액을 방울방울 넣어 끝점을 찾아요",
       b:`<p><b>Fe²⁺</b> 용액에 보라색 <b>KMnO₄</b>를 조금씩 넣어 반응이 끝나는 순간(<b>끝점</b>)을 찾아보세요.</p>`,
       c:S=>ctl(range("넣은 KMnO₄","vDrop",S.vDrop,0,25,1,S.vDrop+" mL","0 mL","25 mL")+GAP+act("add1","1 mL 더 넣기")+act("resetV","비우기",1))+`<p>${S.vDrop===0?"슬라이더나 단추로 방울을 떨어뜨려 보세요.":S.vDrop<20?"보라색이 들어가자마자 Fe²⁺와 반응해 <b>투명</b>해져요.":S.vDrop===20?"<b>20 mL, 끝점이에요!</b> 연한 분홍빛이 남아요.":"끝점을 지나 진한 보라색이 됐어요."}</p>`,
       scene:S=>{
         const liq=S.vDrop<20?"clear":S.vDrop===20?"pink":"purple";
         const bu=part("echem1Buret","bu",-150,0,{lv:Math.max(.08,.92-S.vDrop/30),liq:"purple",open:S.vDrop>0&&S.vDrop<25?1:0,drop:S.vDrop>0&&S.vDrop<25?1:0});
         const bk=part("echem1Beaker","bk",150,0,{liq,lv:.45+S.vDrop*.012,txt:S.vDrop<20?"Fe²⁺":S.vDrop===20?"끝점!":"초과"});
         return {B:[bu,bk],L:[above(bu,`뷰렛 ${S.vDrop} mL 사용`,{tone:"sun"}),under(bk,S.vDrop<20?"보라색이 사라져요":S.vDrop===20?"연한 분홍색 유지!":"너무 많이 넣었어요",{tone:S.vDrop===20?"ok":S.vDrop>20?"bad":"mute"})],W:[{...link(bu,bk),flow:S.vDrop>0&&S.vDrop<25?go2(1.2,"acc",2):null}]};
       }},
      {n:"끝점 색깔",k:"개념",h:"보라색이 남는 순간 반응이 끝나요",
       b:`<p>산·염기 적정은 지시약을 따로 넣지만, <b>KMnO₄</b>는 진한 보라색이라 반응이 끝나면 <b>스스로 연한 분홍색</b>을 내요.</p><p>진한 보라색이 되면 이미 양을 넘긴 거라 옅은 분홍빛에서 딱 멈춰야 해요.</p>`,
       r:`보통 연분홍색이 약 30초 동안 사라지지 않고 남을 때를 끝점으로 잡아요.`,
       scene:()=>{
         const b1=part("echem1Beaker","s1",-220,0,{liq:"clear",lv:.62,txt:"전"});
         const b2=part("echem1Beaker","s2",0,0,{liq:"pink",lv:.66,txt:"끝점"});
         const b3=part("echem1Beaker","s3",220,0,{liq:"purple",lv:.72,txt:"초과"});
         return {B:[b1,b2,b3],L:[under(b1,"Fe²⁺ 남음 (무색)"),above(b2,"연한 분홍 (딱 맞음!)",{tone:"ok"}),under(b3,"KMnO₄ 남음 (지나침)",{tone:"bad"})]};
       }},
      {n:"전자 몰 비",k:"직접 해보기",h:"전자 수로 두 물질의 몰 비를 구해요",
       b:`<p>끝점에서는 <b>얻은 전자 몰 수 = 잃은 전자 몰 수</b>예요. 물질마다 몰 비를 계산해 보세요.</p>`,
       c:S=>{
         const a=ANALS[S.anal], e=S.mMn*5, am=e/a.e;
         return ctl(picks("재려는 물질","anal",ANALS.map(x=>x.nm),S.anal)+GAP+range("쓴 MnO₄⁻ (5e⁻)","mMn",S.mMn,1,4,1,S.mMn+" mmol","1 mmol","4 mmol"))+`<p>전자 <b>${e} mmol</b> 이동 → ${a.sym} <b>${am.toFixed(1)} mmol</b>. ${a.why}</p>`;
       },
       scene:S=>{
         const a=ANALS[S.anal], e=S.mMn*5, am=e/a.e;
         const mn=part("echem1Atom","mn",-230,0,{sym:"MnO₄⁻",sub:`${S.mMn} mmol`,col:"mn",fs:15});
         const tg=part("echem1Atom","tg",230,0,{sym:a.sym,sub:`${am.toFixed(1)}`,col:a.col,fs:15});
         const eb=part("bar","eb",0,0,{w:74,d:62,h:16+e*8,m:"sun",grow:1});
         return {B:[mn,eb,tg],L:[under(mn,"산화제 (5e⁻)"),above(eb,`이동 전자 ${e} mmol`,{tone:"sun"}),under(tg,`환원제 ${am.toFixed(1)} mmol`,{tone:"ok"})],W:[{...link(tg,eb),flow:go2(1.4,"sun",2)},{...link(eb,mn),arrow:1,flow:go2(1.4,"sun",2)}],V:[[0,0,190]]};
       }},
      {n:"진하기 계산",k:"직접 해보기",h:"쓴 부피로 모르는 진하기를 구해요",
       b:`<p>Fe²⁺ 시료 <b>25 mL</b>가 끝점에 닿았어요. KMnO₄ 농도와 부피를 바꿔 진하기를 계산해 보세요.</p>`,
       c:S=>{
         const c=CKMN[S.cKmn], nMn=c*S.vUsed, nFe=nMn*5, cFe=nFe/25;
         return ctl(picks("KMnO₄ 농도","cKmn",["0.01 M","0.02 M","0.04 M"],S.cKmn)+GAP+range("끝점 부피","vUsed",S.vUsed,5,30,1,S.vUsed+" mL","5 mL","30 mL"))+`<p>MnO₄⁻ ${nMn.toFixed(2)} mmol × 5 = Fe²⁺ ${nFe.toFixed(2)} mmol → 농도 <b>${cFe.toFixed(3)} M</b>이에요.</p>`;
       },
       scene:S=>{
         const c=CKMN[S.cKmn], cFe=c*S.vUsed*5/25;
         const bu=part("echem1Buret","bu",-210,0,{lv:Math.max(.1,.95-S.vUsed/35),liq:"purple"});
         const bk=part("echem1Beaker","bk",0,0,{liq:"pink",lv:.62,txt:"25 mL"});
         const bar=part("bar","cf",215,0,{w:74,d:62,h:14+Math.min(180,cFe*720),m:"acc",grow:1});
         return {B:[bu,bk,bar],L:[above(bu,`${c} M · ${S.vUsed} mL`,{tone:"mute"}),under(bk,"끝점 도달"),above(bar,`Fe²⁺ ${cFe.toFixed(3)} M`,{tone:"sun"})],W:[link(bu,bk),link(bk,bar)],V:[[215,0,200]]};
       }},
      {n:"비타민 C 재기",k:"직접 해보기",h:"주스 속 비타민 C를 재 봐요",
       b:`<p>비타민 C(176.1 g/mol)는 아이오딘(I₂)과 <b>1:1</b>로 반응해요.</p>`,
       c:S=>{
         const d=DRINKS[S.drink], mg=S.vI2*0.01*176.1, st=S.vI2<d.ref?0:S.vI2===d.ref?1:2;
         return ctl(picks("시료 100 mL","drink",DRINKS.map(x=>x.nm),S.drink)+GAP+range("0.01 M I₂","vI2",S.vI2,5,50,5,S.vI2+" mL","5 mL","50 mL"))+`<p>계산값 <b>${mg.toFixed(1)} mg</b>. ${st===0?"더 넣어 끝점을 찾아보세요.":st===1?`<b>끝점!</b> ${d.full} 기준 약 ${d.refMg.toFixed(1)} mg이에요.`:"I₂가 남아 녹말과 만나 파래졌어요."}</p>`;
       },
       r:`녹말을 넣으면 남는 I₂가 푸른빛을 내 끝점을 알려 줘요. 실제 양은 제품마다 달라요.`,
       scene:S=>{
         const d=DRINKS[S.drink], mg=S.vI2*0.01*176.1, over=S.vI2>d.ref, hit=S.vI2===d.ref;
         const bu=part("echem1Buret","bu",-210,0,{lv:Math.max(.1,.95-S.vI2/58),liq:"amber",open:S.vI2<50?1:0,drop:S.vI2<50?1:0});
         const bk=part("echem1Beaker","bk",0,0,{liq:over?"blue":d.liq,lv:.64,txt:over?"파랑":"주스"});
         const bar=part("bar","vc",215,0,{w:72,d:62,h:14+mg*1.9,m:hit?"green":over?"bad":"sun",grow:1});
         return {B:[bu,bk,bar],L:[above(bu,`I₂ ${S.vI2} mL`,{tone:"mute"}),under(bk,hit?"딱 끝점!":over?"녹말-I₂ 파란빛":"비타민 C 남음",{tone:hit?"ok":over?"bad":"mute"}),above(bar,`${mg.toFixed(1)} mg`,{tone:hit?"ok":"sun"})],W:[link(bu,bk)],V:[[215,0,195]]};
       }},
      {n:"눈금 오차",k:"직접 해보기",h:"눈금 실수가 값을 얼마나 흔들까요?",
       b:`<p>진짜 끝점은 <b>20.0 mL</b>(0.080 M)예요. 부피를 잘못 읽으면 농도가 얼마나 틀어질까요?</p>`,
       c:S=>{
         const dv=S.errV/10, v=20+dv, c=0.004*v, pe=dv/20*100;
         return ctl(range("부피 읽기 오차","errV",S.errV,-10,15,5,(dv>=0?"+":"")+dv.toFixed(1)+" mL","-1.0 mL","+1.5 mL"))+`<p>${v.toFixed(1)} mL → <b>${c.toFixed(4)} M</b> (오차 <b>${(pe>=0?"+":"")+pe.toFixed(1)}%</b>). ${dv===0?"정확히 읽었어요!":dv>0?"끝점을 지나치면 농도가 부풀려져요.":"일찍 멈추면 농도가 낮게 나와요."}</p>`;
       },
       r:`뷰렛 눈금은 액체 가운데 오목한 바닥(메니스커스)에 눈높이를 맞춰 읽어요.`,
       scene:S=>{
         const dv=S.errV/10, v=20+dv, c=0.004*v, ok=dv===0;
         const bu=part("echem1Buret","bu",-215,0,{lv:.45-dv*.05,liq:"purple"});
         const b1=part("bar","tr",20,0,{w:74,d:62,h:120,m:"acc",grow:1});
         const b2=part("bar","ms",205,0,{w:74,d:62,h:Math.max(20,120*(v/20)),m:ok?"green":"bad",grow:1});
         return {B:[bu,b1,b2],L:[under(bu,`읽음 ${v.toFixed(1)} mL`),above(b1,"진짜 0.0800 M",{tone:"mute"}),above(b2,`잰 값 ${c.toFixed(4)} M`,{tone:ok?"ok":"bad"})],V:[[205,0,175]]};
       }},
      {n:"1장 정리",k:"직접 해보기",h:"전자가 옮겨 가는 길을 이어 봐요",
       b:`<p>1장의 다섯 도구는 모두 <b>전자 이동</b>으로 이어져 있어요. 하나씩 눌러 되짚어 보세요.</p>`,
       c:S=>{ const x=CHSUM[S.chSum]; return ctl(picks("1장 도구","chSum",CHSUM.map(v=>v.nm),S.chSum))+`<p><b>${x.q}</b><br>${x.ex}</p>`; },
       r:`물질을 알아내는 법(analysis) 앱에서는 빛이나 전극으로 농도를 더 정밀하게 재요.`,
       scene:S=>{
         const items=[
           part("echem1Atom","s0",-280,0,{w:72,d:72,h:78,sym:"+2",col:S.chSum===0?"sun":"steel",flat:1}),
           part("chip","s1",-140,0,{w:74,d:74,h:28,m:S.chSum===1?"sun":"navy",text:"e⁻",fs:18}),
           part("bar","s2",0,0,{w:64,d:58,h:95,m:S.chSum===2?"sun":"acc"}),
           part("echem1Beaker","s3",140,0,{w:84,d:84,h:98,liq:S.chSum===3?"purple":"blue",lv:.65}),
           part("echem1Buret","s4",280,0,{w:74,d:74,h:136,lv:.65,liq:"purple",drop:S.chSum===4?1:0})
         ];
         const labels=["산화수","반쪽 식","반응성","산·염기","적정"];
         return {B:items,L:items.map((b,i)=>i%2?above(b,labels[i],{tone:i===S.chSum?"sun":"mute"}):under(b,labels[i],{tone:i===S.chSum?"sun":"mute"})),W:[0,1,2,3].map(i=>({...link(items[i],items[i+1]),flow:i===S.chSum-1||i===S.chSum?go2(1.4,"sun",1):null}))};
       }}
    ]
  };
})();
