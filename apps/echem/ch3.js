"use strict";
/* ═════════ 3장: 전기분해와 도금 ═════════ */

{ // ───── 3장 전용 실물 부품 (echem3*)
  const ELC={
    cu:["#eba57e","#c97448","#9e532e"], ag:["#f4f7fb","#d4dde6","#adb8c6"],
    al:["#e5eaf0","#bec8d4","#97a4b4"], c:["#5e636e","#3d424c","#282b33"],
    pt:["#e9edf3","#c5cdd7","#9fa9b6"], fe:["#a0a8b4","#788290","#58616e"],
    zn:["#cad6e2","#a1b2c4","#7d90a4"], ni:["#dfe4de","#b8c0b6","#939c91"],
    cr:["#edf2f7","#cad4df","#a2b0bf"], au:["#fde282","#e5b535","#b88a18"]
  };
  const LIQ={
    blue:["rgba(116,186,238,.52)","rgba(74,152,216,.38)","rgba(49,122,188,.44)"],
    clear:["rgba(182,226,246,.46)","rgba(148,208,236,.32)","rgba(122,188,220,.38)"],
    melt:["rgba(249,176,102,.68)","rgba(232,126,56,.52)","rgba(196,92,34,.58)"],
    green:["rgba(128,216,168,.50)","rgba(86,184,132,.36)","rgba(60,152,104,.42)"],
    amber:["rgba(246,208,118,.52)","rgba(222,174,72,.38)","rgba(186,140,44,.44)"]
  };
  const polBadge=(x,y,z,pol)=>{
    if(!pol) return "";
    const [a,b]=P(x,y,z), bg=pol==="+"?"#d9483b":"#2d6cdf";
    return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="10.5" style="fill:${bg}"/><text class="w" x="${a.toFixed(1)}" y="${(b+0.5).toFixed(1)}" font-size="14" style="fill:#fff">${pol}</text>`;
  };

  // 전해조/도금조: 투명 수조, 용액, 양쪽 전극, 도금층, 기포, 양극 찌꺼기
  ART.echem3Bath=(w,d,h,o)=>{
    const bh=8, lh=Math.round(h*.72), lc=LIQ[o.liq||"blue"]||LIQ.blue;
    const mL=ELC[o.elL||"c"]||ELC.c, mR=ELC[o.elR||"c"]||ELC.c;
    const twL=Math.max(8,Math.round(16*(o.thL??1))), twR=Math.max(8,Math.round(16*(o.thR??1)));
    const exL=Math.round(w*.22-twL/2), exR=Math.round(w*.78-twR/2);
    const ed=Math.round(d*.54), ey=Math.round((d-ed)/2), ez=bh+10, eh=h-ez+16;
    let s=cube(0,0,0,w,d,bh,o.hot?MAT.bad:MAT.steel);
    if(o.hot) s+=onT(8,8,w-16,d-16,bh,"rgba(255,198,92,.55)");
    // 뒤쪽 유리벽과 바닥 용액
    s+=pg([[0,0,h],[w,0,h],[w,0,bh],[0,0,bh]],"rgba(255,255,255,.32)",'class="k"');
    s+=pg([[0,0,h],[0,d,h],[0,d,bh],[0,0,bh]],"rgba(230,240,250,.28)",'class="k"');
    s+=onT(3,3,w-6,d-6,bh+1,lc[2],NOL);
    // 양극 찌꺼기 (귀금속 침전물)
    if(o.sludge){
      const sx=exL+twL/2, sy=d/2;
      s+=disc(sx,sy,bh+2,22,"#5c5147",NOL)+disc(sx-5,sy+3,bh+4,11,"#c89b3c",NOL)+disc(sx+7,sy-2,bh+3,9,"#adb8c6",NOL);
    }
    // 왼쪽 전극
    s+=cube(exL,ey,ez,twL,ed,eh,mL);
    if(o.impL){
      for(let i=0;i<5;i++){
        const [a,b]=P(exL+twL/2+(i%2?2:-2),ey+ed,ez+14+i*12);
        s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2.2" style="fill:${i%2?"#e5b535":"#58616e"}"/>`;
      }
    }
    if(o.coatL>0){
      const cm=ELC[o.coatCol||"cu"]||ELC.cu, ct=Math.max(2,Math.round(o.coatL*6));
      s+=cube(exL-ct,ey-2,ez,twL+ct*2,ed+4,lh-ez-2,cm);
    }
    // 오른쪽 전극
    s+=cube(exR,ey,ez,twR,ed,eh,mR);
    if(o.coatR>0){
      const cm=ELC[o.coatCol||"cu"]||ELC.cu, ct=Math.max(2,Math.round(o.coatR*7));
      s+=cube(exR-ct,ey-2,ez,twR+ct*2,ed+4,lh-ez-2,cm);
      if(o.rough){
        for(let i=0;i<6;i++){
          const [a,b]=P(exR-ct-2,ey+10+i*9,ez+12+(i*13)%Math.max(18,lh-ez-18));
          s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4" style="fill:${cm[1]}"/>`;
        }
      }
    }
    // 기포 (왼쪽/오른쪽)
    const drawBub=(bx,n,col)=>{
      for(let i=0;i<n;i++){
        const [a,b]=P(bx+((i%3)-1)*9,d*.46+((i%2)-.5)*14,ez+12+(i/(Math.max(1,n)))*(lh-ez-12));
        s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(3.2+(i%2)*1.4).toFixed(1)}" style="fill:${col};opacity:.9"/>`;
      }
    };
    if(o.bubL) drawBub(exL+twL/2,o.bubL,o.bubLC||"#e8f7ff");
    if(o.bubR) drawBub(exR+twR/2,o.bubR,o.bubRC||"#e8f7ff");
    // 용액 윗면과 앞/오른쪽 반투명 면
    s+=onT(3,3,w-6,d-6,lh,lc[0],'class="k"');
    s+=onF(3,bh,w-6,lh-bh,d-3,lc[1],NOL)+onR(3,bh,d-6,lh-bh,w-3,lc[2],NOL);
    // 수조 앞 테두리와 광택선
    s+=line([[0,d,h],[w,d,h],[w,0,h],[0,0,h],[0,d,h]],"var(--outline)",2);
    s+=line([[0,d,bh],[0,d,h]],"var(--outline)",1.8)+line([[w,d,bh],[w,d,h]],"var(--outline)",1.8)+line([[w,0,bh],[w,0,h]],"var(--outline)",1.8);
    s+=line([[w*.08,d,h*.28],[w*.08,d,h*.84]],"rgba(255,255,255,.72)",3);
    // 전극 부호
    s+=polBadge(exL+twL/2,d/2,h+14,o.polL)+polBadge(exR+twR/2,d/2,h+14,o.polR);
    return s;
  };
  SIZE.echem3Bath=[220,130,124];

  // 직류 전원 장치 / 전지
  ART.echem3Power=(w,d,h,o)=>{
    if(o.kind==="cell"){
      const r=Math.min(w,d)*.36, cx=w/2, cy=d/2;
      let s=cube(4,4,0,w-8,d-8,8,MAT.steel);
      s+=cyl(cx,cy,8,r,h-20,mat(o,"acc"));
      s+=cyl(cx,cy,h-12,r*.42,10,MAT.sun);
      s+=word(o.volt||"1.1V","S",cx,cy,h*.45,15,"#fff",1);
      return s+polBadge(cx,cy,h+6,"+");
    }
    const m=mat(o,"navy"), st=o.st||"ok";
    let s=cube(0,0,0,w,d,h,m);
    // 앞면 패널과 표시창
    s+=onF(w*.08,h*.48,w*.84,h*.38,d,"#101a30",'class="k"');
    if(o.volt) s+=word(o.volt,"F",w*.5,d,h*.67,o.fs||17,st==="bad"?"#ff8674":st==="off"?"#6b7280":"#69f0ae",1);
    // 상태 LED와 다이얼
    const [lx,ly]=P(w*.18,d,h*.26), [dx,dy]=P(w*.48,d,h*.26);
    s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.2" style="fill:${LED[st]}"/>`;
    s+=`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="7.5" style="fill:#93a3b6"/><circle class="n" cx="${(dx+2).toFixed(1)}" cy="${(dy-2).toFixed(1)}" r="2" style="fill:#16203a"/>`;
    // + / - 단자
    const [px,py]=P(w*.74,d,h*.26), [nx,ny]=P(w*.88,d,h*.26);
    s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" style="fill:#d9483b"/><circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="5" style="fill:#2d6cdf"/>`;
    s+=onT(w*.12,d*.2,w*.76,d*.55,h,"rgba(255,255,255,.14)");
    s+=ico("bolt","T",w*.5,d*.48,h,24,st==="off"?"#9ca3af":"#ffd166",2.2);
    return s;
  };
  SIZE.echem3Power=[104,72,76];

  // 금속 판 / 도금 시편 / 석출 덩어리
  ART.echem3Plate=(w,d,h,o)=>{
    const baseM=ELC[o.metal||"fe"]||ELC.fe;
    const fill=Math.max(.14,Math.min(1,o.fill??.78));
    const bh=Math.max(10,Math.round((h-10)*fill));
    let s=cube(0,0,0,w,d,8,MAT.steel);
    const px=Math.round(w*.12), py=Math.round(d*.16), pw=Math.round(w*.76), pd=Math.round(d*.68);
    s+=cube(px,py,8,pw,pd,bh,baseM);
    // 불순물 점
    if(o.imp>0){
      const n=Math.min(8,Math.round(o.imp));
      for(let i=0;i<n;i++){
        const [a,b]=P(px+10+(i*19)%(pw-18),py+pd,14+(i*17)%Math.max(12,bh-12));
        s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2.6" style="fill:${i%2?"#47505c":"#d4a02c"}"/>`;
      }
    }
    // 도금층 (윗면+앞면 껍질)
    if(o.coat>0){
      const cm=ELC[o.coatM||"cu"]||ELC.cu, ct=Math.max(3,Math.round(o.coat*16));
      s+=cube(px-2,py-2,8+bh,pw+4,pd+4,ct,cm);
      if(o.rough){
        for(let i=0;i<7;i++){
          const rx=px+6+(i*13)%(pw-10), ry=py+6+((i*17)%(pd-10));
          s+=cube(rx,ry,8+bh+ct,6,6,5+(i%3)*3,cm);
        }
      }
    }
    if(o.tag) s+=word(o.tag,"F",w/2,py+pd,8+bh/2,o.fs||16,o.metal==="c"||o.metal==="fe"?"#fff":"#23211d");
    return s;
  };
  SIZE.echem3Plate=[96,70,86];
}

/* ═════════ 레슨 1: 전기로 억지로 분해하기 ═════════ */
const ELYSIS=(()=>{
  const RXNS=[
    ["구리·아연 (다니엘 역반응)",1.10,"Zn²⁺가 아연으로, 구리가 Cu²⁺로 돌아가요."],
    ["물 전기분해 (수소·산소)",1.23,"물에서 수소와 산소 기체가 갈라져 나와요."],
    ["염화구리 수용액 (CuCl₂)",1.02,"(-)극에 구리가 붙고 (+)극에 염소가 나와요."]
  ];
  const CMPS=[
    ["에너지 흐름","화학 에너지 → 전기 에너지","전기 에너지 → 화학 에너지"],
    ["전극 부호","(-)극 산화 · (+)극 환원","(+)극 산화 · (-)극 환원"],
    ["스스로 여부","전압(+)이라 저절로 일어나요","외부 전원으로 억지로 일으켜요"],
    ["대표 예시","건전지, 휴대폰 사용 중","도금, 금속 제련, 배터리 충전"]
  ];
  return {
    id:"electrolysis-basics",
    title:"전기로 억지로 분해하기",
    sub:"저절로 안 일어나는 반응에 전기를 밀어 넣어 물질을 나눠요.",
    legend:EX,
    key:"전기분해 전해조 산화 환원 양극 음극 용융 염화나트륨 분해 전압",
    init:()=>({step:0,mode:0,melt:0,tick:0,rxn:1,v:1.5,cmp:0}),
    enter:S=>{ S.tick=0; },
    acts:{
      move:S=>{ if(S.tick>=4) return false; S.tick++; if(S.tick>=4) return false; },
      resetMove:S=>{ S.tick=0; }
    },
    goals:[
      ["전지와 전기분해의 차이",0],
      ["(+)극 산화, (-)극 환원",1],
      ["녹인 소금과 이온의 길",2],
      ["필요한 최소 전압 구하기",4],
      ["전지와 전기분해 비교",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방식",S.mode?"전기분해":"전지",1],["방향",S.mode?"전기 → 화학":"화학 → 전기",0]];
      if(s===1) return [["(+)극","산화 (전자 잃음)",1],["(-)극","환원 (전자 얻음)",1]];
      if(s===2) return [["소금 상태",S.melt?"녹음 (액체)":"고체",0],["전기 분해",S.melt?"진행 중":"안 됨",1]];
      if(s===3) return [["진행",`${S.tick} / 4단계`,0],["이동","Na⁺→(-), Cl⁻→(+)",1]];
      if(s===4){ const need=RXNS[S.rxn][1], ok=S.v>need; return [["최소 전압",need.toFixed(2)+" V",0],["건 전압",S.v.toFixed(1)+" V",1],["반응",ok?"일어나요":"부족해요",ok?1:0]]; }
      if(s===5) return [["비교 항목",CMPS[S.cmp][0],1]];
      return [["공통 원리","전기로 억지 반응",1]];
    },
    steps:[
      {n:"억지 반응",k:"직접 해보기",h:"전지는 저절로, 전기분해는 억지로",
       b:`<p>물은 아래로 저절로 흐르지만 펌프를 쓰면 위로 퍼 올려요. <b>전기분해</b>도 전기를 밀어 넣어 안 일어나던 반응을 억지로 일으켜요.</p>`,
       c:S=>ctl(picks("상황 고르기","mode",["전지 (저절로)","전기분해 (억지로)"],S.mode))+`<p>${S.mode?"바깥 전원이 전자를 밀어 넣어 <b>화학 반응을 강제로</b> 일으켜요.":"물질이 스스로 반응하며 <b>전기를 바깥으로</b> 내보내요."}</p>`,
       r:`휴대폰을 쓸 때는 전지 반응, 충전할 때는 전기를 넣어 되돌리는 전기분해와 같은 원리예요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-210,0,{kind:S.mode?"dc":"cell",volt:S.mode?"전원 ON":"1.1 V",m:S.mode?"navy":"acc"});
         const b=part("echem3Bath","bt",120,0,{liq:"blue",elL:"cu",elR:"zn",polL:"+",polR:"-",coatR:S.mode?.6:0,coatCol:"zn",bubL:S.mode?3:0});
         return {
           B:[p,b],
           L:[under(p,S.mode?"외부 직류 전원":"스스로 내는 전지"),above(b,S.mode?"전기를 받아 분해":"반응하며 전기 생산",{tone:S.mode?"sun":"ok"}),under(b,"전해질 수조")],
           W:[{...link(p,b,{off:-18}),flow:go2(1.4,S.mode?"sun":"green",2),back:!S.mode},{...link(p,b,{off:18}),flow:go2(1.4,"acc",2),back:!!S.mode}]
         };
       }},
      {n:"두 전극",k:"개념",h:"(+)극에서 산화, (-)극에서 환원",
       b:`<p>전원의 <b>(+)극</b>에 이은 전극은 전자를 빼앗아 <b>산화</b>를 일으켜요. <b>(-)극</b>에 이은 전극은 전자를 건네줘 <b>환원</b>을 일으켜요.</p><p>전자는 도선을 따라 (+)극에서 전원을 거쳐 (-)극으로 흘러요.</p>`,
       r:`전해조에서는 전자가 빠져나가는 (+)극이 산화 전극, 전자가 들어오는 (-)극이 환원 전극이에요.`,
       scene:()=>{
         const p=part("echem3Power","pw",-215,0,{volt:"4.0 V",st:"ok"});
         const b=part("echem3Bath","bt",125,0,{liq:"clear",elL:"c",elR:"c",polL:"+",polR:"-",bubL:4,bubR:5,bubLC:"#d4f06b",bubRC:"#e8f7ff"});
         return {
           B:[p,b],
           L:[under(p,"직류 전원"),above(b,"(+) 산화 · (-) 환원",{tone:"sun"}),under(b,"전자: (+) → 전원 → (-)")],
           W:[{...link(p,b,{off:-18}),flow:go2(1.5,"sun",2),back:1},{...link(p,b,{off:18}),flow:go2(1.5,"acc",2)}]
         };
       }},
      {n:"소금 녹이기",k:"직접 해보기",h:"녹인 염화나트륨을 나눠 봐요",
       b:`<p>고체 소금(NaCl)은 이온이 꽉 묶여 전기가 안 통해요. 800°C 넘게 <b>녹여야</b> 이온이 움직여 나트륨과 염소로 나뉘어요.</p>`,
       c:S=>ctl(picks("소금 상태","melt",["고체 (25°C)","녹인 액체 (801°C 이상)"],S.melt))+`<p>${S.melt?"이온이 자유롭게 움직여 (-)극에 <b>나트륨(Na)</b>, (+)극에 <b>염소(Cl₂) 기체</b>가 나와요.":"고체 상태에서는 이온이 제자리에 묶여 있어 전류가 0 A예요."}</p>`,
       r:`공장에서는 녹는점을 600°C쯤으로 낮추려고 염화칼슘(CaCl₂)을 섞어 에너지를 줄여요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-215,0,{volt:S.melt?"통전 중":"0.0 A",st:S.melt?"ok":"off"});
         const b=part("echem3Bath","bt",120,0,{liq:S.melt?"melt":"clear",hot:S.melt,elL:"c",elR:"fe",polL:"+",polR:"-",coatR:S.melt?.75:0,coatCol:"ag",bubL:S.melt?5:0,bubLC:"#d4f06b"});
         return {
           B:[p,b],
           L:[under(p,S.melt?"전류 흐름":"전류 없음"),above(b,S.melt?"(+) Cl₂ 기체 · (-) Na 금속":"이온이 고정돼 안 움직여요",{tone:S.melt?"sun":"mute"}),under(b,S.melt?"용융 염화나트륨":"고체 소금")],
           W:[{...link(p,b),flow:S.melt?go2(1.4,"sun",2):null,tone:S.melt?"road":"cut"}]
         };
       }},
      {n:"이온의 길",k:"직접 해보기",h:"양이온은 (-)극, 음이온은 (+)극으로",
       b:`<p>전기를 걸면 액체 속 이온이 반대 부호 전극으로 움직여요. 박자를 보내 <b>Na⁺</b>와 <b>Cl⁻</b>가 어디로 가는지 보세요.</p>`,
       c:S=>ctl(playBtn("move","이온 이동 보기",600)+act("resetMove","처음으로",1))+`<p>${S.tick===0?"가운데 섞여 있던 이온들이 출발할 준비를 해요.":S.tick<4?`Na⁺는 <b>(-)극</b>으로, Cl⁻는 <b>(+)극</b>으로 헤엄쳐 가요. (${S.tick}/4)`:"도착했어요! (-)극에서 Na⁺가 전자를 받아 Na, (+)극에서 Cl⁻가 전자를 잃어 Cl₂가 됐어요."}</p>`,
       r:`도선에서는 전자가, 액체 속에서는 이온이 전하를 날라야 회로 전체에 전류가 흘러요.`,
       scene:S=>{
         const k=S.tick/4;
         const anode=part("echem3Plate","an",-250,0,{metal:"c",tag:"+",fill:.9});
         const cathode=part("echem3Plate","ca",250,0,{metal:"fe",tag:"-",fill:.9,coat:k>=1?.6:0,coatM:"ag"});
         const na=part("pack","na",Math.round(-30+k*155),82,{w:58,d:44,h:34,m:k>=1?"green":"sun",text:k>=1?"Na":"Na+"});
         const cl=part("pack","cl",Math.round(30-k*155),-82,{w:58,d:44,h:34,m:k>=1?"acc":"violet",text:k>=1?"Cl2":"Cl-"});
         return {
           B:[anode,cathode,cl,na],
           L:[under(anode,"(+)극 · 산화",{tone:"mute"}),above(cathode,"(-)극 · 환원",{tone:"mute"}),under(na,k>=1?"나트륨 생성":"양이온 → (-)"),above(cl,k>=1?"염소 생성":"음이온 → (+)")],
           W:[{...link(anode,cathode,{off:-105}),flow:go2(1.8,"sun",2)}],
           V:[[-270,-115,0],[270,115,0]]
         };
       }},
      {n:"최소 전압",k:"직접 해보기",h:"전지 전압을 거슬러 밀어야 해요",legend:SIM,
       b:`<p>반응을 거꾸로 일으키려면 원래 전지 전압보다 <b>큰 전압</b>을 걸어야 해요. 25°C 표준 전위 기준 최소 전압을 확인해 봐요.</p>`,
       c:S=>{ const [nm,need,desc]=RXNS[S.rxn], ok=S.v>need; return ctl(picks("분해 대상","rxn",["구리·아연","물 분해","염화구리"],S.rxn)+GAP+range("걸어 준 전압","v",S.v,0,2.5,0.1,S.v.toFixed(1)+" V","0 V","2.5 V"))+`<p>${nm}의 최소 전압은 <b>${need.toFixed(2)} V</b>예요. ${ok?`전압이 충분해 분해가 일어나요! ${desc}`:"전압이 모자라 아직 분해되지 않아요."}</p>`; },
       r:`실제로는 전극 표면의 저항(과전압) 때문에 계산한 최소 전압보다 조금 더 걸어야 반응이 빨라져요.`,
       scene:S=>{
         const need=RXNS[S.rxn][1], ok=S.v>need;
         const p=part("echem3Power","pw",-220,0,{volt:S.v.toFixed(1)+" V",st:ok?"ok":"off"});
         const b1=part("bar","need",20,0,{w:64,d:58,h:Math.round(need*90),m:"steel",grow:1});
         const b2=part("bar","mine",215,0,{w:64,d:58,h:Math.max(12,Math.round(S.v*90)),m:ok?"green":"bad",grow:1});
         return {
           B:[p,b1,b2],
           L:[under(p,"전원 전압"),above(b1,`최소 ${need.toFixed(2)} V`,{tone:"mute"}),under(b2,`${S.v.toFixed(1)} V · ${ok?"분해 시작":"부족"}`,{tone:ok?"ok":"bad"})],
           W:[{...link(p,b1),flow:ok?go2(1.4,"green",2):null}],
           V:[[215,0,245]]
         };
       }},
      {n:"한눈에 비교",k:"직접 해보기",h:"전지와 전기분해, 무엇이 다를까요?",
       b:`<p>항목을 골라 전지와 전기분해를 견줘 보세요. <b>전자를 잃으면 산화, 얻으면 환원</b>이라는 뜻은 같고 극의 부호만 바뀌어요.</p>`,
       c:S=>ctl(picks("비교할 항목","cmp",CMPS.map(x=>x[0]),S.cmp))+table(["구분","전지","전기분해"],[[`<b>${CMPS[S.cmp][0]}</b>`,CMPS[S.cmp][1],CMPS[S.cmp][2]]]),
       scene:S=>{
         const c=part("echem3Power","cell",-185,0,{kind:"cell",volt:"전지",m:"acc"});
         const b=part("echem3Bath","el",135,0,{liq:"blue",elL:"cu",elR:"cu",polL:"+",polR:"-",coatR:.7,coatCol:"cu"});
         return {
           B:[c,b],
           L:[above(c,CMPS[S.cmp][1],{tone:"ok"}),under(c,"전지 (갈바니)"),above(b,CMPS[S.cmp][2],{tone:"sun"}),under(b,"전기분해 (전해조)")],
           W:[link(c,b,{tone:"mute"})]
         };
       }},
      {n:"반응의 확장",k:"개념",h:"생활 곳곳에서 물질을 만들어요",
       b:`<p>‘화학 반응’ 앱에서 맛보기로 본 ‘전기로 억지로 시키기’가 바로 전기분해예요.</p><p>이제 이 원리로 물에서 수소를 뽑고, 금속에 옷을 입히고(도금), 광석에서 금속을 얻는 법을 숫자로 배워요.</p>`,
       r:`다음 레슨에서는 물이 섞인 용액에서 여러 이온 중 누가 먼저 나오는지 가려내 볼게요.`,
       scene:()=>{
         const p=part("echem3Power","pw",-250,0,{volt:"DC 전원",st:"ok"});
         const a=part("echem3Bath","h2",90,-135,{w:150,d:92,h:88,liq:"clear",elL:"pt",elR:"pt",bubL:3,bubR:4});
         const m=part("echem3Plate","pl",90,10,{metal:"fe",coat:.65,coatM:"au",tag:"도금"});
         const f=part("tower","sm",90,150,{w:84,d:76,h:96,m:"steel",icon:"bolt"});
         return {
           B:[p,a,m,f],
           L:[under(p,"전기 에너지"),above(a,"수소·기체 생산",{tone:"sun"}),under(m,"금속 도금"),under(f,"알루미늄 제련")],
           W:[{...link(p,a,{at:-85}),flow:go2(1.8,"sun",1)},{...link(p,m,{at:-85}),flow:go2(1.8,"acc",1)},{...link(p,f,{at:-85}),flow:go2(1.8,"green",1)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 어느 이온이 먼저 나올까 ═════════ */
const COMPETE=(()=>{
  const CATS=[
    ["Na⁺",-2.71,0,"물","수소 기체(H₂)","나트륨 이온은 전자를 아주 안 받으려 해요. 대신 물이 환원돼 <b>수소 기체</b>가 나와요."],
    ["Zn²⁺",-0.76,0,"물","수소 기체(H₂)","보통 중성 물(약 -0.41 V)보다 전위가 낮아 물이 먼저 환원돼 <b>수소 기체</b>가 잘 나와요."],
    ["Cu²⁺",0.34,1,"Cu²⁺","구리 금속(Cu)","물보다 환원 전위가 훨씬 커서 <b>구리 금속</b>이 (-)극에 먼저 달라붙어요."],
    ["Ag⁺",0.80,1,"Ag⁺","은 금속(Ag)","전자를 아주 잘 받는 편이라 물보다 훨씬 먼저 <b>은 금속</b>이 석출돼요."]
  ];
  const SOLS=[
    ["질산은 (AgNO₃)","clear","ag","은 (Ag)","산소 (O₂)","Ag⁺(+0.80 V)가 물보다 커서 (-)극에 은이 붙고, (+)극에는 물이 산화돼 산소가 나와요."],
    ["황산구리 (CuSO₄)","blue","cu","구리 (Cu)","산소 (O₂)","Cu²⁺(+0.34 V)가 물보다 커서 (-)극에 구리가 붙고, (+)극에는 산소가 나와요."],
    ["황산나트륨 (Na₂SO₄)","clear","","수소 (H₂)","산소 (O₂)","Na⁺와 SO₄²⁻ 대신 양쪽 모두 물이 반응해 (-)극에 수소, (+)극에 산소가 나와요."]
  ];
  const SUMS=[
    ["진한 NaCl","clear","c","c","수소 (H₂)","염소 (Cl₂)","과전압 때문에 (+)극에서 산소 대신 염소가 먼저 나와요.",5,5,"#d4f06b","#e8f7ff",0,"cu"],
    ["CuSO₄ (탄소)","blue","c","c","구리 (Cu)","산소 (O₂)","구리가 붙어 용액의 파란색이 점점 옅어져요.",4,0,"#e8f7ff","#e8f7ff",.8,"cu"],
    ["CuSO₄ (구리)","blue","cu","cu","구리 (Cu)","구리 녹음","(+)극 구리가 녹아 용액 농도가 일정하게 유지돼요.",0,0,"#e8f7ff","#e8f7ff",.8,"cu"],
    ["AgNO₃ (탄소)","clear","pt","pt","은 (Ag)","산소 (O₂)","(-)극에 은빛 금속이 덮이고 (+)극에서 산소가 나와요.",4,0,"#e8f7ff","#e8f7ff",.8,"ag"]
  ];
  return {
    id:"ion-competition",
    title:"어느 이온이 먼저 나올까",
    sub:"물과 소금 이온이 함께 있을 때 누가 먼저 전자를 주고받을지 고르세요.",
    legend:EX,
    key:"수용액 전기분해 환원 전위 경쟁 수소 염소 구리 은 활성 전극",
    init:()=>({step:0,pick1:0,cat:2,cuOn:0,sol:0,guess:0,el:0,sum:0}),
    goals:[
      ["물도 반응 후보예요",0],
      ["소금물에서 나오는 기체",1],
      ["환원 전위가 큰 이온이 먼저",2],
      ["여러 수용액 직접 고르기",4],
      ["전극 재료가 바꾸는 결과",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["용액 속 후보","이온 + 물(H₂O)",1]];
      if(s===1) return [["(-)극 정답","수소 기체(H₂)",1],["(+)극","염소 기체(Cl₂)",0]];
      if(s===2){ const c=CATS[S.cat]; return [[c[0]+" 전위",(c[1]>0?"+":"")+c[1].toFixed(2)+" V",0],["(-)극 승자",c[4],1]]; }
      if(s===3) return [["전원",S.cuOn?"켜짐":"꺼짐",0],["(-)극",S.cuOn?"구리 석출":"대기",1]];
      if(s===4){ const ok=S.guess===S.sol; return [["선택 결과",ok?"맞아요!":"다시 골라요",ok?1:0],["(+)극","산소 기체(O₂)",0]]; }
      if(s===5) return [["(+)극 변화",S.el?"구리 판 녹음":"산소 기체",1],["용액 농도",S.el?"일정함":"줄어듦",0]];
      const u=SUMS[S.sum]; return [["(-)극",u[4],1],["(+)극",u[5],1]];
    },
    steps:[
      {n:"물도 후보",k:"개념",h:"물 속에는 이온과 물이 함께 있어요",
       b:`<p>소금을 물에 녹이면 Na⁺와 Cl⁻뿐 아니라 수많은 <b>물(H₂O) 분자</b>가 전극 주위를 둘러싸요.</p><p>전기를 걸면 전극마다 이온과 물이 서로 먼저 반응하려고 경쟁해요.</p>`,
       r:`녹인 소금에는 물이 없지만, 수용액에서는 물도 전자를 얻거나 잃는 당당한 후보예요.`,
       scene:()=>{
         const b=part("echem3Bath","bt",0,0,{liq:"clear",elL:"c",elR:"c",polL:"+",polR:"-"});
         const l1=part("pack","l1",-230,-55,{w:62,d:44,h:34,m:"violet",text:"Cl-"});
         const l2=part("pack","l2",-230,55,{w:62,d:44,h:34,m:"acc",text:"H2O"});
         const r1=part("pack","r1",230,-55,{w:62,d:44,h:34,m:"sun",text:"Na+"});
         const r2=part("pack","r2",230,55,{w:62,d:44,h:34,m:"acc",text:"H2O"});
         return {
           B:[l1,l2,b,r1,r2],
           L:[above(b,"수용액 속 경쟁",{tone:"sun"}),under(l2,"(+)극 산화 후보"),under(r2,"(-)극 환원 후보")],
           W:[link(l1,b,{at:-155}),link(l2,b,{at:-155}),link(r1,b,{at:155}),link(r2,b,{at:155})]
         };
       }},
      {n:"소금물 선택",k:"직접 해보기",h:"소금물에서는 누가 먼저 나올까요?",
       b:`<p>진한 염화나트륨(NaCl) 수용액에 전기를 걸어요. <b>(-)극</b>에서 실제로 나오는 물질을 골라 보세요.</p>`,
       c:S=>ctl(picks("(-)극에서 나오는 것은?","pick1",["나트륨 금속 (Na)","수소 기체 (H₂)"],S.pick1))+`<p>${S.pick1?"<b>맞아요!</b> Na⁺보다 물이 전자를 훨씬 잘 받아 (-)극에서 수소(H₂) 기체가 나와요. (+)극에서는 염소(Cl₂) 기체가 나와요.":"아쉬워요. Na⁺는 환원되기 아주 어려워(-2.71 V) 물이 대신 전자를 받아요. 수소를 골라 보세요."}</p>`,
       r:`산소 기체는 반응이 더뎌(과전압) 진한 소금물의 (+)극에서는 보통 염소 기체가 먼저 나와요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-215,0,{volt:"3.5 V",st:"ok"});
         const b=part("echem3Bath","bt",120,0,{liq:"clear",elL:"c",elR:"c",polL:"+",polR:"-",bubL:5,bubLC:"#d4f06b",bubR:5,bubRC:"#e8f7ff"});
         return {
           B:[p,b],
           L:[under(p,"직류 전원"),above(b,S.pick1?"(+) Cl₂ · (-) H₂ 기체":"(-)극을 다시 살펴봐요",{tone:S.pick1?"ok":"sun"}),under(b,"진한 소금물")],
           W:[{...link(p,b),flow:go2(1.4,"sun",2)}]
         };
       }},
      {n:"환원 전위",k:"직접 해보기",h:"전위가 큰 쪽이 (-)극에서 먼저 나와요",legend:"25°C 기준 교과서 표준 환원 전위(중성 물은 약 -0.41 V)예요.",
       b:`<p>(-)극에서는 전자를 더 좋아하는 쪽, 즉 <b>환원 전위가 큰 쪽</b>이 먼저 전자를 받아 환원돼요.</p>`,
       c:S=>{ const c=CATS[S.cat]; return ctl(picks("물과 겨룰 양이온","cat",CATS.map(x=>`${x[0]} (${x[1]>0?"+":""}${x[1].toFixed(2)}V)`),S.cat))+`<p>${c[5]}</p>`; },
       r:`2장에서 본 표준 전위표에서 위에 있을수록 (-)극에서 먼저 석출된다고 기억하면 쉬워요.`,
       scene:S=>{
         const c=CATS[S.cat], metalWin=c[2];
         const wBar=part("bar","wb",-230,0,{w:64,d:58,h:100,m:"acc",grow:1});
         const iBar=part("bar","ib",-60,0,{w:64,d:58,h:Math.max(18,Math.round(100+(c[1]+0.41)*45)),m:metalWin?"sun":"steel",grow:1});
         const b=part("echem3Bath","bt",175,0,{liq:S.cat===2?"blue":"clear",elL:"c",elR:"c",polL:"+",polR:"-",bubR:metalWin?0:5,coatR:metalWin?.85:0,coatCol:S.cat===2?"cu":"ag"});
         return {
           B:[wBar,iBar,b],
           L:[above(wBar,"물 -0.41 V",{tone:"mute"}),under(iBar,`${c[0]} ${c[1]>0?"+":""}${c[1].toFixed(2)} V`,{tone:metalWin?"sun":"mute"}),above(b,`(-)극: ${c[4]}`,{tone:metalWin?"ok":"sun"})],
           V:[[-230,0,220]]
         };
       }},
      {n:"구리 vs 수소",k:"직접 해보기",h:"구리 이온은 물보다 먼저 붙어요",
       b:`<p>황산구리(CuSO₄) 수용액의 <b>Cu²⁺(+0.34 V)</b>는 물보다 전위가 커요. 전원을 켜서 두 전극 변화를 보세요.</p>`,
       c:S=>ctl(picks("전원 스위치","cuOn",["끄기","켜기 (탄소 전극)"],S.cuOn))+`<p>${S.cuOn?"(-)극에 붉은 <b>구리</b>가 덮이고, (+)극에서는 황산 이온 대신 물이 산화돼 <b>산소 기체</b>가 올라와요.":"전원을 켜면 구리 이온과 물 중 누가 전자를 받는지 바로 보여요."}</p>`,
       r:`황산 이온(SO₄²⁻)과 질산 이온(NO₃⁻)은 산화되기 어려워, 비활성 (+)극에서는 보통 물이 산소를 내요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-215,0,{volt:S.cuOn?"2.0 V":"0.0 V",st:S.cuOn?"ok":"off"});
         const b=part("echem3Bath","bt",120,0,{liq:"blue",elL:"c",elR:"c",polL:"+",polR:"-",bubL:S.cuOn?5:0,coatR:S.cuOn?.85:0,coatCol:"cu"});
         return {
           B:[p,b],
           L:[under(p,S.cuOn?"전원 켜짐":"전원 꺼짐"),above(b,S.cuOn?"(+) O₂ 기체 · (-) Cu 석출":"반응 전",{tone:S.cuOn?"ok":"mute"}),under(b,"황산구리 수용액")],
           W:[{...link(p,b),flow:S.cuOn?go2(1.4,"sun",2):null,tone:S.cuOn?"road":"cut"}]
         };
       }},
      {n:"수용액 고르기",k:"직접 해보기",h:"질산은·황산구리, 무엇이 나올까요?",
       b:`<p>비활성 전극(백금·탄소)을 쓸 때 용액마다 <b>(-)극</b>에서 나오는 물질을 직접 맞혀 보세요.</p>`,
       c:S=>{ const s=SOLS[S.sol], ok=S.guess===S.sol; return ctl(picks("수용액","sol",SOLS.map(x=>x[0]),S.sol)+GAP+picks("(-)극 생성물 고르기","guess",["은 (Ag)","구리 (Cu)","수소 (H₂)"],S.guess))+`<p>${ok?`<b>정답이에요!</b> ${s[5]}`:`다시 생각해 봐요. ${s[0]} 속 양이온과 물의 환원 전위를 비교해 보세요.`}</p>`; },
       scene:S=>{
         const s=SOLS[S.sol], ok=S.guess===S.sol, hasM=!!s[2];
         const b=part("echem3Bath","bt",-95,0,{liq:s[1],elL:"pt",elR:"pt",polL:"+",polR:"-",bubL:4,bubR:hasM?0:5,coatR:hasM?.85:0,coatCol:s[2]||"cu"});
         const r=hasM?part("echem3Plate","res",195,0,{metal:"pt",coat:.8,coatM:s[2],tag:s[2].toUpperCase()}):part("bucket","res",195,0,{n:6,max:10});
         return {
           B:[b,r],
           L:[under(b,s[0]),above(b,`(+)극: ${s[4]}`,{tone:"mute"}),above(r,ok?`맞아요: ${s[3]}`:"무엇이 나올까요?",{tone:ok?"ok":"sun"})],
           W:[{...link(b,r),arrow:1,flow:ok?go2(1.4,"green",2):null}]
         };
       }},
      {n:"전극 재료",k:"직접 해보기",h:"(+)극을 구리로 바꾸면 결과가 달라져요",
       b:`<p>같은 황산구리 수용액이라도 <b>(+)극 재료</b>를 바꾸면 반응이 달라져요. 두 경우를 비교해 보세요.</p>`,
       c:S=>ctl(picks("(+)극 재료","el",["탄소 (비활성 전극)","구리 (활성 전극)"],S.el))+`<p>${S.el?"물보다 구리 판이 더 쉽게 산화돼 <b>구리 판이 녹아 Cu²⁺</b>가 돼요. 용액 속 구리 농도가 그대로 유지돼요.":"탄소 막대는 안 변해 물이 산화되며 <b>산소 기체</b>가 나와요. 구리가 줄어 용액 색이 옅어져요."}</p>`,
       r:`전기도금과 구리 정련에서는 바로 이 성질을 써서 (+)극 금속을 녹여 용액을 계속 채워요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-215,0,{volt:S.el?"0.4 V":"2.0 V",st:"ok"});
         const b=part("echem3Bath","bt",120,0,{liq:"blue",elL:S.el?"cu":"c",thL:S.el?.6:1,elR:"cu",polL:"+",polR:"-",bubL:S.el?0:5,coatR:.85,coatCol:"cu"});
         return {
           B:[p,b],
           L:[under(p,S.el?"낮은 전압으로 충분":"물 분해 전압 필요"),above(b,S.el?"(+) 구리 녹음 · (-) 구리 붙음":"(+) 산소 기체 · (-) 구리 붙음",{tone:"sun"}),under(b,S.el?"Cu²⁺ 농도 일정":"Cu²⁺ 점점 감소")],
           W:[{...link(p,b),flow:go2(1.4,S.el?"green":"sun",2)}]
         };
       }},
      {n:"한눈에 정리",k:"직접 해보기",h:"어느 이온이 먼저인지 표로 정리해요",
       b:`<p>자주 나오는 네 가지 수용액의 전기분해 결과를 눌러 확인해 보세요.</p>`,
       c:S=>{ const u=SUMS[S.sum]; return ctl(picks("수용액 선택","sum",SUMS.map(x=>x[0]),S.sum))+table(["(-)극","(+)극"],[[`<b>${u[4]}</b>`,`<b>${u[5]}</b>`]])+`<p>${u[6]}</p>`; },
       scene:S=>{
         const u=SUMS[S.sum];
         const p=part("echem3Power","pw",-215,0,{volt:"통전",st:"ok"});
         const b=part("echem3Bath","bt",120,0,{liq:u[1],elL:u[2],elR:u[3],polL:"+",polR:"-",bubL:u[7],bubR:u[8],bubLC:u[9],bubRC:u[10],coatR:u[11],coatCol:u[12],thL:S.sum===2?.65:1});
         return {
           B:[p,b],
           L:[under(p,"직류 전원"),above(b,`(+) ${u[5]} · (-) ${u[4]}`,{tone:"ok"}),under(b,u[0])],
           W:[{...link(p,b),flow:go2(1.5,"sun",2)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 패러데이 법칙으로 양 구하기 ═════════ */
const FARADAY=(()=>{
  const F=96485;
  const MET=[
    {name:"은",sym:"Ag",M:107.9,n:1,key:"ag"},
    {name:"구리",sym:"Cu",M:63.5,n:2,key:"cu"},
    {name:"알루미늄",sym:"Al",M:27.0,n:3,key:"al"}
  ];
  const mass=(i,min,m)=>i*(min*60)*m.M/(m.n*F);
  const fmtT=sec=>{ const m=sec/60; return m>=120?`${(m/60).toFixed(1)}시간`:`${m.toFixed(1)}분`; };
  return {
    id:"faraday-law",
    title:"패러데이 법칙으로 양 구하기",
    sub:"흐른 전류와 시간만 알면 금속이 몇 g 붙는지 정확히 계산할 수 있어요.",
    legend:SIM,
    key:"패러데이 법칙 전하량 쿨롱 패러데이 상수 96485 몰질량 석출 질량 전류 효율",
    init:()=>({step:0,i1:4,m1:20,q2:96500,i3:5,m3:30,met:1,i4:5,m4:40,ne:2,m6:1,g6:5,i6:4,eff:90}),
    goals:[
      ["전하량 Q = 전류 × 시간",0],
      ["전자 몰 수 = Q ÷ 96,485",1],
      ["전류·시간으로 질량 계산",2],
      ["이온 전하수(n)의 영향",4],
      ["시간 역산과 전류 효율",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0){ const q=S.i1*S.m1*60; return [["전류 × 시간",`${S.i1} A × ${S.m1*60}초`,0],["전하량 Q",num(q)+" C",1]]; }
      if(s===1) return [["전하량 Q",num(S.q2)+" C",0],["전자 몰 수",(S.q2/F).toFixed(2)+" mol",1]];
      if(s===2){ const q=S.i3*S.m3*60, m=mass(S.i3,S.m3,MET[1]); return [["전하량 Q",num(q)+" C",0],["구리 질량",m.toFixed(2)+" g",1]]; }
      if(s===3){ const mt=MET[S.met], m=mass(S.i4,S.m4,mt); return [["금속",`${mt.name}(n=${mt.n})`,0],["석출 질량",m.toFixed(2)+" g",1]]; }
      if(s===4) return [["전자",S.ne+" mol",0],["은 / 구리 / 알루미늄",`${(S.ne*107.9).toFixed(0)} / ${(S.ne*63.5/2).toFixed(1)} / ${(S.ne*27/3).toFixed(1)} g`,1]];
      if(s===5){ const mt=MET[S.m6], t=S.g6*mt.n*F/(mt.M*S.i6); return [["목표",`${mt.name} ${S.g6} g`,0],["필요 시간",fmtT(t),1]]; }
      const th=mass(5,60,MET[1]), real=th*S.eff/100;
      return [["이론 질량",th.toFixed(2)+" g",0],["실제 질량",real.toFixed(2)+" g",1]];
    },
    steps:[
      {n:"전하량 Q",k:"직접 해보기",h:"전류 × 시간 = 지나간 전하량",
       b:`<p>수도꼭지 물줄기 세기에 틀어 둔 시간을 곱하면 물의 양이 나와요. 전기도 <b>전하량 Q(C) = 전류(A) × 시간(초)</b>예요.</p>`,
       c:S=>{ const sec=S.m1*60, q=S.i1*sec; return ctl(range("전류","i1",S.i1,1,10,1,S.i1+" A","1 A","10 A")+range("시간","m1",S.m1,5,60,5,`${S.m1}분 (${num(sec)}초)`,"5분","60분"))+`<p>${S.i1} A × ${num(sec)}초 = <b>${num(q)} C</b>의 전하가 지나갔어요.</p>`; },
       r:`시간은 반드시 ‘초’로 바꿔 곱해야 해요. 1분은 60초, 1시간은 3,600초예요.`,
       scene:S=>{
         const q=S.i1*S.m1*60, lvl=Math.min(10,Math.max(1,Math.round(q/3600)));
         const p=part("echem3Power","pw",-220,0,{volt:S.i1+" A",st:"ok"});
         const ck=part("clock","ck",-20,-125,{t:S.m1/60,w:76,d:76,h:88});
         const bk=part("bucket","bk",180,0,{n:lvl,max:10,w:96,d:96,h:118});
         return {
           B:[p,ck,bk],
           L:[under(p,S.i1+" A"),above(ck,S.m1+"분",{tone:"mute"}),above(bk,num(q)+" C",{tone:"sun"}),under(bk,"모인 전하량")],
           W:[{...link(p,bk),flow:go2(Math.max(.6,2.2-S.i1*.15),"sun",3)}]
         };
       }},
      {n:"전자 몰 수",k:"직접 해보기",h:"96,485 C마다 전자 1 mol이 흘러요",
       b:`<p>전자 1 mol이 가진 전하량이 <b>패러데이 상수 F = 96,485 C/mol</b>이에요. 전하량 Q를 96,485로 나누면 흐른 전자 몰 수가 돼요.</p>`,
       c:S=>{ const ne=S.q2/F; return ctl(range("전하량 Q","q2",S.q2,10000,300000,10000,num(S.q2)+" C","1만 C","30만 C"))+`<p>${num(S.q2)} ÷ 96,485 = 전자 <b>${ne.toFixed(2)} mol</b>이 전극을 지나갔어요.</p>`; },
       r:`1 A의 전류를 약 26시간 48분 동안 계속 흘려 보내야 겨우 전자 1 mol(96,485 C)이 모여요.`,
       scene:S=>{
         const ne=S.q2/F;
         const bk=part("bucket","bk",-220,0,{n:Math.max(1,Math.round(S.q2/30000)),max:10,w:96,d:96,h:116});
         const ch=part("chip","dv",0,0,{text:"÷F",fs:20,m:"sun"});
         const br=part("bar","ne",220,0,{w:70,d:62,h:Math.max(24,Math.round(ne*58)),m:"acc",grow:1});
         return {
           B:[bk,ch,br],
           L:[under(bk,num(S.q2)+" C"),above(ch,"96,485 C/mol",{tone:"mute"}),under(br,`전자 ${ne.toFixed(2)} mol`,{tone:"sun"})],
           W:[{...link(bk,ch),flow:go2(1.5,"sun",2)},{...link(ch,br),flow:go2(1.5,"acc",2)}],
           V:[[220,0,210]]
         };
       }},
      {n:"석출 질량",k:"직접 해보기",h:"전자 몰 수로 구리 석출 질량을 구해요",
       b:`<p>구리 이온(Cu²⁺) 1 mol이 금속으로 붙으려면 전자가 <b>2 mol</b> 필요해요. 구리 1 mol은 63.5 g이에요.</p>`,
       c:S=>{ const q=S.i3*S.m3*60, ne=q/F, nCu=ne/2, m=nCu*63.5; return ctl(range("전류","i3",S.i3,1,10,1,S.i3+" A","1 A","10 A")+range("시간","m3",S.m3,10,120,10,S.m3+"분","10분","120분"))+`<p>전자 ${ne.toFixed(2)} mol → 구리 ${nCu.toFixed(3)} mol → <b>${m.toFixed(2)} g</b>이 석출돼요.</p>`; },
       r:`패러데이 법칙을 한 줄로 쓰면 ‘질량 m = (I × t × M) ÷ (n × 96,485)’예요.`,
       scene:S=>{
         const m=mass(S.i3,S.m3,MET[1]);
         const p=part("echem3Power","pw",-230,0,{volt:S.i3+" A",st:"ok"});
         const b=part("echem3Bath","bt",-10,0,{w:180,d:114,h:108,liq:"blue",elL:"cu",elR:"cu",polL:"+",polR:"-",coatR:Math.min(1,m/18),coatCol:"cu"});
         const pl=part("echem3Plate","pl",235,0,{metal:"cu",fill:Math.min(1,.18+m/22),tag:m.toFixed(1)+"g"});
         return {
           B:[p,b,pl],
           L:[under(p,`${S.i3} A · ${S.m3}분`),under(b,"Cu²⁺ + 2e⁻ → Cu"),above(pl,`구리 ${m.toFixed(2)} g`,{tone:"sun"})],
           W:[{...link(p,b),flow:go2(1.4,"sun",2)},{...link(b,pl),arrow:1}]
         };
       }},
      {n:"금속 슬라이더",k:"직접 해보기",h:"금속·전류·시간별 질량 비교",
       b:`<p>금속마다 몰질량(M)과 전하수(n)가 달라 같은 전기로도 석출 질량이 달라요.</p>`,
       c:S=>{ const mt=MET[S.met], q=S.i4*S.m4*60, m=mass(S.i4,S.m4,mt); return ctl(picks("금속 고르기","met",["은","구리","알루미늄"],S.met)+range("전류","i4",S.i4,1,20,1,S.i4+" A","1 A","20 A")+range("시간","m4",S.m4,10,120,10,S.m4+"분","10분","120분"))+`<p>몰질량 ${mt.M.toFixed(1)}, 전하 +${mt.n} · ${num(q)} C → <b>${mt.name} ${m.toFixed(2)} g</b>이 나와요.</p>`; },
       scene:S=>{
         const mt=MET[S.met], m=mass(S.i4,S.m4,mt);
         const p=part("echem3Power","pw",-220,0,{volt:S.i4+" A",st:"ok"});
         const pl=part("echem3Plate","pl",10,0,{metal:mt.key,fill:Math.min(1,.18+m/140),tag:mt.sym});
         const br=part("bar","ms",225,0,{w:70,d:62,h:Math.max(18,Math.min(185,Math.round(m*1.15))),m:"sun",grow:1});
         return {
           B:[p,pl,br],
           L:[under(p,`${S.i4} A × ${S.m4}분`),above(pl,`${mt.name} (n=${mt.n})`,{tone:"mute"}),under(br,m.toFixed(2)+" g",{tone:"sun"})],
           W:[{...link(p,pl),flow:go2(1.4,"sun",2)},link(pl,br)],
           V:[[225,0,205]]
         };
       }},
      {n:"전하수 n",k:"직접 해보기",h:"구리 1 mol에는 전자 2 mol이 필요해요",
       b:`<p>똑같은 <b>전자 몰 수</b>를 흘려도 은(Ag⁺)은 1개, 구리(Cu²⁺)는 2개, 알루미늄(Al³⁺)은 3개의 전자가 필요해요.</p>`,
       c:S=>{ const ne=S.ne; return ctl(range("흐른 전자 몰 수","ne",ne,1,6,1,ne+" mol","1 mol","6 mol"))+table(["금속","필요 전자","나온 몰 수","질량"],MET.map(mt=>[`<b>${mt.name}</b>`,`${mt.n}e⁻`,`${(ne/mt.n).toFixed(2)} mol`,`<b>${(ne/mt.n*mt.M).toFixed(1)} g</b>`])); },
       r:`은은 몰질량이 크고 전하수까지 1이라, 같은 전하량으로 가장 무겁게 석출돼요.`,
       scene:S=>{
         const ne=S.ne, ms=MET.map(mt=>ne/mt.n*mt.M);
         const ps=MET.map((mt,i)=>part("echem3Plate","m"+i,-200+i*200,0,{metal:mt.key,fill:Math.min(1,.16+ms[i]/660),tag:mt.sym}));
         return {
           B:ps,
           L:[...ps.map((b,i)=>above(b,`${ms[i].toFixed(1)} g`,{tone:i===0?"sun":i===1?"ok":"mute"})),...ps.map((b,i)=>under(b,`${MET[i].name} (${(ne/MET[i].n).toFixed(2)} mol)`))]
         };
       }},
      {n:"시간 역산",k:"직접 해보기",h:"원하는 질량을 얻으려면 몇 분 걸릴까요?",
       b:`<p>질량 식을 거꾸로 풀면 필요한 시간을 구할 수 있어요. <b>시간(초) = (질량 × n × 96,485) ÷ (몰질량 × 전류)</b></p>`,
       c:S=>{ const mt=MET[S.m6], t=S.g6*mt.n*F/(mt.M*S.i6); return ctl(picks("금속","m6",["은 (Ag)","구리 (Cu)"],S.m6)+GAP+range("목표 질량","g6",S.g6,1,20,1,S.g6+" g","1 g","20 g")+range("전류","i6",S.i6,1,10,1,S.i6+" A","1 A","10 A"))+`<p>${mt.name} <b>${S.g6} g</b>을 ${S.i6} A로 얻으려면 <b>${fmtT(t)}</b>이 걸려요.</p>`; },
       scene:S=>{
         const mt=MET[S.m6], t=S.g6*mt.n*F/(mt.M*S.i6);
         const pl=part("echem3Plate","tg",-210,0,{metal:mt.key,fill:Math.min(1,.2+S.g6/22),tag:S.g6+"g"});
         const p=part("echem3Power","pw",0,0,{volt:S.i6+" A",st:"ok"});
         const ck=part("clock","ck",210,0,{t:Math.min(1,t/14400),w:84,d:84,h:96});
         return {
           B:[pl,p,ck],
           L:[under(pl,`목표: ${mt.name} ${S.g6} g`),under(p,S.i6+" A"),above(ck,fmtT(t),{tone:"sun"})],
           W:[link(pl,p),{...link(p,ck),flow:go2(1.4,"sun",2)}]
         };
       }},
      {n:"전류 효율",k:"직접 해보기",h:"실제로는 100% 다 붙지 않아요",
       b:`<p>구리를 5 A로 60분 돌리면 이론상 5.92 g이 나와요. 하지만 전류 일부가 수소 기체 같은 <b>부반응</b>으로 새면 덜 붙어요.</p>`,
       c:S=>{ const th=mass(5,60,MET[1]), real=th*S.eff/100; return ctl(range("전류 효율","eff",S.eff,50,100,5,S.eff+"%","50%","100%"))+`<p>실제 석출은 <b>${real.toFixed(2)} g</b>이고, 나머지 <b>${100-S.eff}%</b>의 전류는 수소 기체 같은 딴일에 쓰였어요.</p>`; },
       r:`구리 도금은 효율이 95% 넘게 높지만, 크롬 도금은 수소가 많이 나와 효율이 15~25%쯤으로 낮아요.`,
       scene:S=>{
         const th=mass(5,60,MET[1]), real=th*S.eff/100, waste=Math.round((100-S.eff)/10);
         const b=part("echem3Bath","bt",-155,0,{w:195,d:120,h:112,liq:"blue",elL:"cu",elR:"cu",polL:"+",polR:"-",coatR:S.eff/100,coatCol:"cu",bubR:waste});
         const b1=part("bar","th",95,0,{w:62,d:58,h:150,m:"steel",grow:1});
         const b2=part("bar","re",235,0,{w:62,d:58,h:Math.round(150*S.eff/100),m:S.eff>=90?"green":S.eff>=70?"sun":"bad",grow:1});
         return {
           B:[b,b1,b2],
           L:[under(b,waste?`부반응 기포 ${100-S.eff}%`:"부반응 없음"),above(b1,`이론 ${th.toFixed(2)} g`,{tone:"mute"}),above(b2,`실제 ${real.toFixed(2)} g`,{tone:S.eff>=90?"ok":"sun"})],
           V:[[235,0,185]]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 도금 두께 계산하기 ═════════ */
const PLATING=(()=>{
  const F=96485;
  const PM=[
    {name:"구리",sym:"Cu",M:63.5,n:2,rho:8.96,key:"cu",liq:"blue"},
    {name:"은",sym:"Ag",M:107.9,n:1,rho:10.5,key:"ag",liq:"clear"}
  ];
  const USES=[
    ["니켈 (Ni)","ni","녹을 막고 은은한 광택을 내요. 크롬 도금 아래 바탕층으로도 자주 써요.","safe","shield","부식 방지·바탕층"],
    ["크롬 (Cr)","cr","아주 단단하고 긁힘에 강해요. 수도꼭지와 자동차 부품 표면에 쓰여요.","safe","star","단단한 광택 표면"],
    ["금 (Au)","au","녹슬지 않고 전기가 잘 통해요. 전자기기 단자와 회로 접점에 얇게 입혀요.","chip","bolt","전자 접점·단자"],
    ["구리 (Cu)","cu","전기를 아주 잘 보내요. 회로 기판(PCB)의 가느다란 배선을 만들 때 써요.","chip","link","회로 배선"]
  ];
  const mass=(i,min,m)=>i*(min*60)*m.M/(m.n*F);
  const thickUm=(m,rho,area)=>m/rho/area*10000;
  return {
    id:"electroplating",
    title:"도금 두께 계산하기",
    sub:"물건 표면에 얇은 금속 옷을 고르게 입히고 두께를 계산해요.",
    legend:SIM,
    key:"전기도금 도금 두께 밀도 넓이 전류 밀도 니켈 크롬 금 안전",
    init:()=>({step:0,wire:1,pm:0,pi:3,pt:30,dm:0,area:80,thk:20,ci:4,cd:3,use:0}),
    goals:[
      ["물건은 (-)극, 금속 판은 (+)극",0],
      ["질량을 두께로 바꾸기",2],
      ["원하는 두께까지 걸리는 시간",4],
      ["센 전류가 거친 면을 만들어요",5],
      ["도금의 쓰임과 안전",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["물건 연결",S.wire?"(-)극":"(+)극",1],["결과",S.wire?"도금 성공":"물건이 녹음",1]];
      if(s===1) return [["(+)극","금속 판 녹음",0],["용액 농도","일정 유지",1]];
      if(s===2){ const mt=PM[S.pm], m=mass(S.pi,S.pt,mt); return [["전하량",num(S.pi*S.pt*60)+" C",0],["석출 질량",m.toFixed(2)+" g",1]]; }
      if(s===3){ const mt=PM[S.dm], m=mass(2,30,mt), um=thickUm(m,mt.rho,S.area); return [["부피",(m/mt.rho).toFixed(3)+" cm³",0],["도금 두께",um.toFixed(1)+" μm",1]]; }
      if(s===4){ const m=100*(S.thk/10000)*8.96, min=m*2*F/(63.5*S.ci)/60; return [["목표 두께",S.thk+" μm",0],["필요 시간",min.toFixed(1)+"분",1]]; }
      if(s===5) return [["전류 (100cm²당)",S.cd+" A",0],["표면 상태",S.cd<=4?"매끈해요":S.cd<=7?"조금 거침":"거칠고 들뜸",1]];
      if(s===6) return [["금속",USES[S.use][0],1],["핵심 쓰임",USES[S.use][5],0]];
      return [["가장 먼저","보호구·환기·정화",1]];
    },
    steps:[
      {n:"물건 연결",k:"직접 해보기",h:"도금할 물건은 (-)극에 달아요",legend:EX,
       b:`<p>금속 이온은 (+)전하를 띠어 <b>(-)극</b>으로 가 전자를 받고 금속으로 붙어요. 쇠 숟가락을 어느 극에 달아야 은 도금이 될까요?</p>`,
       c:S=>ctl(picks("쇠 숟가락 연결","wire",["(+)극에 연결","(-)극에 연결"],S.wire))+`<p>${S.wire?"<b>맞아요!</b> 은 이온(Ag⁺)이 (-)극인 숟가락 표면에서 전자를 받아 은빛 옷을 입어요.":"(+)극에 달면 도금은커녕 숟가락의 철이 용액으로 녹아 나와요. (-)극에 달아야 해요."}</p>`,
       r:`플라스틱처럼 전기가 안 통하는 물건은 표면에 얇은 전도성 막을 먼저 입힌 뒤 도금해요.`,
       scene:S=>{
         const p=part("echem3Power","pw",-215,0,{volt:"1.5 V",st:S.wire?"ok":"bad"});
         const b=part("echem3Bath","bt",120,0,{liq:"clear",elL:S.wire?"ag":"fe",thL:S.wire?.8:.55,elR:S.wire?"fe":"ag",polL:"+",polR:"-",coatR:S.wire?.85:0,coatCol:"ag"});
         return {
           B:[p,b],
           L:[under(p,"직류 전원"),above(b,S.wire?"(-)극 숟가락에 은 도금!":"(+)극 숟가락이 녹아요!",{tone:S.wire?"ok":"bad"}),under(b,S.wire?"(+) 은 판 · (-) 숟가락":"(+) 숟가락 · (-) 은 판")],
           W:[{...link(p,b),flow:go2(1.4,S.wire?"green":"bad",2)}]
         };
       }},
      {n:"금속 판 보충",k:"개념",h:"(+)극 금속 판이 이온을 채워 줘요",legend:EX,
       b:`<p>구리 도금을 할 때 <b>(+)극</b>에 구리 판을 달면, (-)극에서 줄어든 만큼 (+)극 구리 판이 녹아 Cu²⁺를 보충해요.</p><p>덕분에 오래 도금해도 용액 속 금속 이온 농도가 거의 일정하게 유지돼요.</p>`,
       r:`시간이 지나 (+)극 금속 판이 얇아지면 새 판으로 갈아 끼워 계속 써요.`,
       scene:()=>{
         const p=part("echem3Power","pw",-215,0,{volt:"2.0 A",st:"ok"});
         const b=part("echem3Bath","bt",120,0,{liq:"blue",elL:"cu",thL:.55,elR:"fe",polL:"+",polR:"-",coatR:.9,coatCol:"cu"});
         return {
           B:[p,b],
           L:[under(p,"일정 전류 공급"),above(b,"(+) Cu → Cu²⁺ → (-) Cu",{tone:"sun"}),under(b,"(+) 판은 얇아지고 (-) 물건은 두꺼워져요")],
           W:[{...link(p,b),flow:go2(1.5,"sun",2)}]
         };
       }},
      {n:"질량 구하기",k:"직접 해보기",h:"전류 × 시간으로 붙는 질량을 먼저 구해요",
       b:`<p>두께를 계산하려면 먼저 <b>석출 질량</b>을 구해야 해요. 금속, 전류, 시간을 바꿔 붙는 질량을 보세요.</p>`,
       c:S=>{ const mt=PM[S.pm], m=mass(S.pi,S.pt,mt); return ctl(picks("도금 금속","pm",["구리 (Cu, 63.5)","은 (Ag, 107.9)"],S.pm)+GAP+range("전류","pi",S.pi,1,10,1,S.pi+" A","1 A","10 A")+range("시간","pt",S.pt,10,60,10,S.pt+"분","10분","60분"))+`<p>전하량 ${num(S.pi*S.pt*60)} C → <b>${mt.name} ${m.toFixed(2)} g</b>이 물건 표면에 붙어요.</p>`; },
       scene:S=>{
         const mt=PM[S.pm], m=mass(S.pi,S.pt,mt);
         const p=part("echem3Power","pw",-220,0,{volt:S.pi+" A",st:"ok"});
         const b=part("echem3Bath","bt",-5,0,{w:180,d:114,h:108,liq:mt.liq,elL:mt.key,elR:"fe",polL:"+",polR:"-",coatR:Math.min(1,m/12),coatCol:mt.key});
         const pl=part("echem3Plate","pl",230,0,{metal:"fe",coat:Math.min(1,m/12),coatM:mt.key,tag:m.toFixed(1)+"g"});
         return {
           B:[p,b,pl],
           L:[under(p,`${S.pi} A · ${S.pt}분`),under(b,mt.name+" 도금조"),above(pl,`${mt.name} ${m.toFixed(2)} g`,{tone:"sun"})],
           W:[{...link(p,b),flow:go2(1.4,"sun",2)},{...link(b,pl),arrow:1}]
         };
       }},
      {n:"두께 계산",k:"직접 해보기",h:"질량 ÷ 밀도 ÷ 넓이 = 도금 두께",
       b:`<p>2 A로 30분 도금했어요. 질량을 <b>밀도</b>로 나누면 부피(cm³), 다시 <b>넓이(cm²)</b>로 나누면 두께가 돼요. (1 cm = 10,000 μm)</p>`,
       c:S=>{ const mt=PM[S.dm], m=mass(2,30,mt), v=m/mt.rho, um=thickUm(m,mt.rho,S.area); return ctl(picks("금속 (밀도)","dm",["구리 (8.96 g/cm³)","은 (10.5 g/cm³)"],S.dm)+GAP+range("도금할 표면 넓이","area",S.area,20,200,20,S.area+" cm²","20 cm²","200 cm²"))+`<p>${m.toFixed(2)} g ÷ ${mt.rho} = ${v.toFixed(3)} cm³ → 넓이 ${S.area} cm²에 <b>${um.toFixed(1)} μm</b> 두께로 덮여요.</p>`; },
       r:`머리카락 한 올 굵기가 보통 50~100 μm예요. 넓이가 2배가 되면 같은 질량으로 두께는 절반이 돼요.`,
       scene:S=>{
         const mt=PM[S.dm], m=mass(2,30,mt), um=thickUm(m,mt.rho,S.area);
         const pw=Math.round(74+S.area*.48);
         const pl=part("echem3Plate","pl",-95,0,{w:pw,d:74,h:76,metal:"fe",fill:.55,coat:Math.min(1,um/75),coatM:mt.key,tag:S.area+"cm²"});
         const br=part("bar","tk",205,0,{w:68,d:60,h:Math.max(8,Math.min(180,Math.round(um*1.0))),m:"sun",grow:1});
         return {
           B:[pl,br],
           L:[under(pl,`넓이 ${S.area} cm²`),above(br,`${um.toFixed(1)} μm`,{tone:"sun"}),under(br,"도금 두께")],
           W:[link(pl,br)],
           V:[[205,0,195]]
         };
       }},
      {n:"목표 시간",k:"직접 해보기",h:"원하는 두께를 얻을 시간을 구해 봐요",
       b:`<p>넓이 100 cm² 판에 구리를 입혀요. 원하는 <b>목표 두께(μm)</b>와 전류를 고르면 걸리는 시간이 계산돼요.</p>`,
       c:S=>{ const m=100*(S.thk/10000)*8.96, min=m*2*F/(63.5*S.ci)/60; return ctl(range("목표 두께","thk",S.thk,5,50,5,S.thk+" μm","5 μm","50 μm")+range("전류","ci",S.ci,1,10,1,S.ci+" A","1 A","10 A"))+`<p>필요한 구리는 ${m.toFixed(2)} g이고, ${S.ci} A로 <b>${min.toFixed(1)}분</b> 동안 도금해야 해요.</p>`; },
       r:`두께를 두 배로 높이거나 넓이가 두 배면, 같은 전류에서 필요한 시간도 꼭 두 배가 돼요.`,
       scene:S=>{
         const m=100*(S.thk/10000)*8.96, min=m*2*F/(63.5*S.ci)/60;
         const pl=part("echem3Plate","pl",-205,0,{metal:"fe",fill:.62,coat:S.thk/50,coatM:"cu",tag:S.thk+"μm"});
         const p=part("echem3Power","pw",0,0,{volt:S.ci+" A",st:"ok"});
         const ck=part("clock","ck",205,0,{t:Math.min(1,min/180),w:84,d:84,h:96});
         return {
           B:[pl,p,ck],
           L:[under(pl,`구리 ${m.toFixed(2)} g`),under(p,S.ci+" A"),above(ck,min.toFixed(1)+"분",{tone:"sun"})],
           W:[link(pl,p),{...link(p,ck),flow:go2(1.4,"sun",2)}]
         };
       }},
      {n:"전류 세기",k:"직접 해보기",h:"전류가 너무 세면 거칠게 붙어요",legend:"구리 도금(넓이 100 cm²)의 전류 밀도 영향을 보여 주는 모형이에요.",
       b:`<p>빨리 끝내려고 전류를 무작정 키우면 이온이 미처 다 못 와서 표면이 <b>거칠고 울퉁불퉁</b>해져요.</p>`,
       c:S=>ctl(range("전류 (넓이 100 cm²당)","cd",S.cd,1,12,1,S.cd+" A","천천히","너무 셈"))+`<p>${S.cd<=4?"이온이 천천히 고르게 쌓여 <b>매끈하고 튼튼한</b> 도금층이 돼요.":S.cd<=7?"속도는 빠르지만 모서리가 두꺼워지고 표면이 슬슬 거칠어져요.":"전류가 너무 세요! 수소 기포가 같이 나와 도금이 <b>거칠고 쉽게 떨어져요.</b>"}</p>`,
       r:`실제 공정에서는 용액을 저어 주고 온도와 전류 밀도를 알맞은 범위에 맞춰 고르게 입혀요.`,
       scene:S=>{
         const bad=S.cd>=8, warn=S.cd>=5&&S.cd<8;
         const b=part("echem3Bath","bt",-130,0,{w:200,d:120,h:112,liq:"blue",elL:"cu",elR:"fe",polL:"+",polR:"-",coatR:.85,coatCol:"cu",rough:bad?1:0,bubR:bad?6:warn?2:0});
         const pl=part("echem3Plate","zm",185,0,{w:116,d:84,h:96,metal:"fe",fill:.6,coat:.8,coatM:"cu",rough:bad?1:0,tag:bad?"거침":warn?"주의":"매끈"});
         return {
           B:[b,pl],
           L:[under(b,`전류 ${S.cd} A / 100 cm²`),above(pl,bad?"거칠고 들뜬 표면":warn?"모서리 쏠림 시작":"고르고 매끈한 표면",{tone:bad?"bad":warn?"sun":"ok"}),under(pl,"표면 확대")],
           W:[{...link(b,pl),arrow:1,flow:go2(Math.max(.5,2.2-S.cd*.14),bad?"bad":"sun",2)}]
         };
       }},
      {n:"도금 쓰임",k:"직접 해보기",h:"니켈·크롬·금, 쓰임에 맞게 골라요",legend:EX,
       b:`<p>금속마다 단단함, 녹을 막는 힘, 전기가 통하는 정도가 달라요. 눌러서 대표 쓰임을 비교해 보세요.</p>`,
       c:S=>ctl(picks("도금 금속","use",USES.map(x=>x[0]),S.use))+`<p>${USES[S.use][2]}</p>`,
       r:`수도꼭지는 철 위에 구리 → 니켈 → 크롬 순서로 여러 겹 도금해 녹과 긁힘을 함께 막아요.`,
       scene:S=>{
         const u=USES[S.use];
         const pl=part("echem3Plate","pl",-150,0,{w:112,d:80,h:92,metal:"fe",fill:.65,coat:.8,coatM:u[1],tag:u[1].toUpperCase()});
         const ob=part(u[3],"ob",150,0,{m:S.use===2?"sun":"acc",icon:u[4]});
         return {
           B:[pl,ob],
           L:[above(pl,u[0]+" 도금",{tone:"sun"}),under(pl,"바탕 금속 + 겉옷"),above(ob,u[5],{tone:"ok"})],
           W:[{...link(pl,ob),arrow:1}]
         };
       }},
      {n:"안전 수칙",k:"개념",h:"도금 약품은 반드시 안전하게 다뤄요",legend:EX,
       b:`<p>도금에 쓰이는 약품은 강한 산성·염기성이거나 중금속 이온을 포함해 피부와 눈에 해로워요. 그래서 함부로 직접 만들지 않아요.</p><p>전문 시설에서는 보호구와 환기 장치를 갖추고, 쓴 용액은 반드시 정화 처리한 뒤 내보내요.</p>`,
       r:`전기화학 원리를 이해하는 것과 위험한 약품을 다루는 일은 별개예요. 안전과 환경 관리가 가장 먼저예요.`,
       scene:()=>{
         const b=part("echem3Bath","bt",-210,0,{w:176,d:112,h:104,liq:"amber",elL:"ni",elR:"fe",polL:"+",polR:"-"});
         const sf=part("safe","sf",15,0,{m:"sun",icon:"shield"});
         const db=part("db","tr",225,0,{m:"green",icon:"check"});
         return {
           B:[b,sf,db],
           L:[under(b,"도금 약품 수조"),above(sf,"보호구 · 환기",{tone:"sun"}),above(db,"폐수 정화 처리",{tone:"ok"})],
           W:[link(b,sf),{...link(sf,db),flow:go2(1.8,"green",2)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 금속을 뽑고 다듬기 ═════════ */
const SMELT=(()=>{
  const F=96485;
  const KGM=[
    {name:"은 (Ag)",M:107.9,n:1,key:"ag"},
    {name:"구리 (Cu)",M:63.5,n:2,key:"cu"},
    {name:"알루미늄 (Al)",M:27.0,n:3,key:"al"}
  ];
  const IMPS=[
    ["아연·철 (Zn, Fe)","반응이 구리보다 세서 (+)극에서 함께 녹아 <b>용액 속 이온</b>으로 남아요. 환원 전위가 낮아 (-)극에는 안 붙어요."],
    ["구리 (Cu)","(+)극에서 녹아 Cu²⁺가 된 뒤, (-)극으로 이동해 <b>99.99% 순수 구리</b>로 달라붙어요."],
    ["은·금 (Ag, Au)","낮은 전압에서는 산화되지 못해 (+)극 아래로 떨어져 <b>양극 찌꺼기</b>가 돼요. 이 귀금속을 따로 모아 회수해요!"]
  ];
  const purity=v=>v<=0.4?99.99:v<=0.8?99.99-(v-0.4)*0.65:Math.max(98.2,99.73-(v-0.8)*2.4);
  return {
    id:"refining-smelting",
    title:"금속을 뽑고 다듬기",
    sub:"전기분해로 알루미늄을 뽑고, 구리를 99.99%까지 순수하게 다듬어요.",
    legend:SIM,
    key:"알루미늄 제련 홀 에루 빙정석 구리 전해 정련 양극 찌꺼기 재활용 순도",
    init:()=>({step:0,ka:150,hr:24,kgM:2,ref:0,imp:2,rec:60,rv:0.3}),
    goals:[
      ["알루미늄을 녹여 뽑는 원리",0],
      ["알루미늄 1 kg과 막대한 전기",1],
      ["구리 전해 정련 극 연결",3],
      ["귀금속 양극 찌꺼기 찾기",4],
      ["재활용과 순도 관리",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["온도","약 950°C",0],["원료","산화알루미늄 + 빙정석",1]];
      if(s===1){ const kg=(S.ka*1000)*(S.hr*3600)*27.0/(3*F)/1000; return [["전류 · 시간",`${S.ka} kA · ${S.hr}시간`,0],["이론 생산량",num(kg)+" kg",1]]; }
      if(s===2){ const mt=KGM[S.kgM], ne=1000/mt.M*mt.n; return [["금속 1 kg",mt.name,0],["필요 전자",ne.toFixed(1)+" mol",1]]; }
      if(s===3) return [["조동(불순 구리)",S.ref?"(-)극":"(+)극",1],["정련 결과",S.ref?"분리 실패":"순수 구리 획득",1]];
      if(s===4) return [["불순물",IMPS[S.imp][0],0],["모이는 곳",["용액 속","(-)극","바닥 찌꺼기"][S.imp],1]];
      if(s===5){ const e=(100-S.rec)*14+S.rec*0.7; return [["100 kg 필요 전기",num(e)+" kWh",1],["아낀 비율",Math.round((1400-e)/14)+"%",1]]; }
      return [["정련 전압",S.rv.toFixed(1)+" V",0],["예상 순도",purity(S.rv).toFixed(2)+"%",1]];
    },
    steps:[
      {n:"홀-에루법",k:"개념",h:"알루미늄은 산화물을 녹여 전기로 뽑아요",legend:EX,
       b:`<p>알루미늄은 산소와 너무 세게 묶여 있어 숯불로 못 뽑아요. 산화알루미늄(Al₂O₃)을 녹인 <b>빙정석</b>에 섞어 약 950°C에서 전기분해해요.</p><p>이것이 <b>홀-에루 공정</b>이에요. (-)극에 녹은 알루미늄이 모이고, (+)극 탄소 막대는 산소와 만나 CO₂로 줄어들어요.</p>`,
       r:`순수한 산화알루미늄은 녹는점이 2,050°C가 넘지만, 빙정석을 섞으면 약 950°C로 낮아져요.`,
       scene:()=>{
         const p=part("echem3Power","pw",-215,0,{volt:"4.5 V",st:"ok"});
         const b=part("echem3Bath","bt",120,0,{liq:"melt",hot:1,elL:"c",elR:"al",polL:"+",polR:"-",bubL:4,bubLC:"#cfd6df",coatR:.8,coatCol:"al"});
         return {
           B:[p,b],
           L:[under(p,"큰 전류 공급"),above(b,"(+) CO₂ 기체 · (-) 녹은 Al",{tone:"sun"}),under(b,"홀-에루 용융 전해조 (약 950°C)")],
           W:[{...link(p,b),flow:go2(1.3,"sun",3)}]
         };
       }},
      {n:"막대한 전기",k:"직접 해보기",h:"제련조 하나에 수십만 A가 흘러요",legend:"전류 효율 100% 기준 이론 생산량과 4.5 V 기준 전력량이에요.",
       b:`<p>알루미늄 제련조는 거대한 전류가 하루 종일 흘러요. 전류(kA)와 시간을 바꿔 생산량과 전력량을 계산해 봐요.</p>`,
       c:S=>{ const kg=(S.ka*1000)*(S.hr*3600)*27.0/(3*F)/1000, kwh=S.ka*4.5*S.hr; return ctl(range("제련조 전류","ka",S.ka,50,300,50,S.ka+" kA","50 kA","300 kA")+range("가동 시간","hr",S.hr,1,24,1,S.hr+"시간","1시간","24시간"))+`<p>이론상 알루미늄 <b>${num(kg)} kg</b>을 얻고, 4.5 V 기준 전기 약 <b>${num(kwh)} kWh</b>가 들어요.</p>`; },
       r:`알루미늄 1 kg에 보통 13~15 kWh의 전기가 들어, 제련소는 수력처럼 전기가 싼 곳에 짓는 편이에요.`,
       scene:S=>{
         const kg=(S.ka*1000)*(S.hr*3600)*27.0/(3*F)/1000;
         const tw=part("tower","tw",-250,0,{w:84,d:74,h:102,m:"steel",icon:"bolt"});
         const b=part("echem3Bath","bt",-10,0,{w:184,d:114,h:106,liq:"melt",hot:1,elL:"c",elR:"al",polL:"+",polR:"-",bubL:4,bubLC:"#cfd6df",coatR:Math.min(1,kg/2200),coatCol:"al"});
         const pl=part("echem3Plate","al",235,0,{metal:"al",fill:Math.min(1,.18+kg/2500),tag:num(kg)+"kg"});
         return {
           B:[tw,b,pl],
           L:[under(tw,"발전소 전력"),above(b,`${S.ka} kA · ${S.hr}시간`,{tone:"sun"}),above(pl,`Al ${num(kg)} kg`,{tone:"ok"})],
           W:[{...link(tw,b),flow:go2(1.1,"sun",3)},{...link(b,pl),arrow:1}]
         };
       }},
      {n:"1 kg의 전자",k:"직접 해보기",h:"알루미늄 1 kg에 전자가 111 mol 들어요",
       b:`<p>알루미늄은 몰질량이 작고(27.0 g) 전하수가 <b>+3</b>이라, 같은 1 kg을 뽑을 때 필요한 전자 몰 수가 유난히 많아요.</p>`,
       c:S=>{ const mt=KGM[S.kgM], mMol=1000/mt.M, ne=mMol*mt.n; return ctl(picks("1 kg 뽑을 금속","kgM",KGM.map(x=>`${x.name} (+${x.n})`),S.kgM))+`<p>${mt.name} 1 kg은 ${mMol.toFixed(1)} mol이고, 전자가 <b>${ne.toFixed(1)} mol</b>(약 ${big(ne*F)} C) 필요해요.</p>`; },
       r:`알루미늄 1 kg은 구리 1 kg의 약 3.5배, 은 1 kg의 약 12배나 많은 전자가 필요해요.`,
       scene:S=>{
         const nes=KGM.map(mt=>1000/mt.M*mt.n);
         const B=chart(nes,{sp:205,w:84,d:76,unit:1.55,id:"km",lag:50,tone:i=>i===S.kgM?"sun":"acc"});
         return {
           B,
           L:[...B.map((b,i)=>above(b,`${nes[i].toFixed(1)} mol`,{tone:i===S.kgM?"sun":"mute"})),...B.map((b,i)=>under(b,KGM[i].name))],
           V:[[205,0,195]]
         };
       }},
      {n:"구리 정련",k:"직접 해보기",h:"불순한 구리는 (+)극, 순수 구리는 (-)극",legend:EX,
       b:`<p>광석에서 막 뽑은 구리(조동, 약 98~99%)에는 불순물이 섞여 있어요. 황산구리 용액에서 <b>조동 판을 어느 극</b>에 달아야 할까요?</p>`,
       c:S=>ctl(picks("불순한 구리(조동) 연결","ref",["(+)극에 달기","(-)극에 달기"],S.ref))+`<p>${S.ref?"(-)극에 달면 불순한 판 위에 구리가 그대로 덮여 순도를 못 올려요. 녹아내릴 (+)극에 달아야 해요.":"<b>맞아요!</b> (+)극 조동이 녹아 Cu²⁺가 되고, 반대편 (-)극 얇은 순수 구리 판에 구리만 깨끗하게 붙어요."}</p>`,
       r:`전해 정련을 거치면 순도가 보통 99.99% 이상으로 올라가 전기가 아주 잘 통하는 전선용 구리가 돼요.`,
       scene:S=>{
         const ok=!S.ref;
         const p=part("echem3Power","pw",-215,0,{volt:"0.3 V",st:ok?"ok":"bad"});
         const b=part("echem3Bath","bt",120,0,{liq:"blue",elL:"cu",elR:"cu",thL:ok?.75:1,impL:ok?1:0,polL:"+",polR:"-",coatR:ok?.9:0,coatCol:"cu",sludge:ok?1:0});
         return {
           B:[p,b],
           L:[under(p,"낮은 정련 전압"),above(b,ok?"(+) 조동 녹음 → (-) 99.99% Cu":"불순물이 분리되지 않아요",{tone:ok?"ok":"bad"}),under(b,ok?"(+) 불순 구리 · (-) 순수 구리":"극을 반대로 달았어요")],
           W:[{...link(p,b),flow:go2(1.5,ok?"green":"bad",2)}]
         };
       }},
      {n:"불순물 행방",k:"직접 해보기",h:"은과 금은 바닥에 가라앉아 보물이 돼요",legend:EX,
       b:`<p>조동에는 아연·철처럼 반응이 센 금속과, <b>은·금</b>처럼 반응이 약한 귀금속이 섞여 있어요. 각각 어디로 가는지 골라 보세요.</p>`,
       c:S=>ctl(picks("조동 속 원소 고르기","imp",IMPS.map(x=>x[0]),S.imp))+`<p>${IMPS[S.imp][1]}</p>`,
       r:`구리 정련조 바닥의 양극 찌꺼기에서 회수하는 은과 금이 정련 비용을 줄이는 데 큰 몫을 해요.`,
       scene:S=>{
         const b=part("echem3Bath","bt",-95,0,{liq:"blue",elL:"cu",thL:.75,impL:1,elR:"cu",polL:"+",polR:"-",coatR:.85,coatCol:"cu",sludge:1});
         const out=S.imp===0?part("bucket","ou",200,0,{n:6,max:10}):S.imp===1?part("echem3Plate","ou",200,0,{metal:"cu",fill:.9,tag:"99.99%"}):part("echem3Plate","ou",200,0,{metal:"au",fill:.55,tag:"Ag·Au"});
         return {
           B:[b,out],
           L:[under(b,"구리 전해 정련조"),above(b,["용액에 이온 잔류","(-)극으로 이동","(+)극 아래 침전"][S.imp],{tone:"sun"}),above(out,["Zn²⁺, Fe²⁺ 용액","순수 구리 판","귀금속 양극 찌꺼기"][S.imp],{tone:S.imp===2?"sun":"ok"})],
           W:[{...link(b,out),arrow:1,flow:go2(1.6,"sun",2)}]
         };
       }},
      {n:"재활용 효과",k:"직접 해보기",h:"알루미늄을 재활용하면 전기가 95% 줄어요",legend:"신규 제련 약 14 kWh/kg, 재활용 약 0.7 kWh/kg으로 어림한 예시예요.",
       b:`<p>광석에서 새로 뽑을 때는 전기분해가 필요하지만, 이미 금속인 캔을 녹여 다시 쓰면 에너지가 <b>약 5%</b>만 들어요.</p>`,
       c:S=>{ const e=(100-S.rec)*14+S.rec*0.7, save=1400-e; return ctl(range("알루미늄 100 kg 중 재활용 비율","rec",S.rec,0,100,10,S.rec+"%","전부 새로","전부 재활용"))+`<p>필요한 에너지는 <b>${num(e)} kWh</b>예요. 전부 새로 뽑을 때보다 <b>${num(save)} kWh</b>(${Math.round(save/14)}%)를 아껴요.</p>`; },
       r:`알루미늄 캔 재활용은 전기분해 단계를 통째로 건너뛰어 전력과 탄소 배출을 크게 줄여요.`,
       scene:S=>{
         const e=(100-S.rec)*14+S.rec*0.7, save=1400-e;
         const b1=part("bar","ne",-185,0,{w:80,d:70,h:Math.max(10,Math.round(e/1400*180)),m:S.rec>=70?"green":"bad",grow:1});
         const b2=part("bar","sv",15,0,{w:80,d:70,h:Math.max(6,Math.round(save/1400*180)),m:"sun",grow:1});
         const pl=part("echem3Plate","al",215,0,{metal:"al",fill:.82,tag:"Al"});
         return {
           B:[b1,b2,pl],
           L:[above(b1,`필요 ${num(e)} kWh`,{tone:S.rec>=70?"ok":"bad"}),under(b2,`절약 ${num(save)} kWh`,{tone:"sun"}),above(pl,`재활용 ${S.rec}%`,{tone:"mute"})],
           V:[[-185,0,205],[15,0,205]]
         };
       }},
      {n:"순도와 전압",k:"직접 해보기",h:"순도를 올리려면 전압을 낮고 일정하게",legend:"전압이 높아질 때 불순물이 섞이는 경향을 나타낸 예시 모형이에요.",
       b:`<p>구리 정련은 보통 <b>0.2~0.4 V</b>의 낮은 전압으로 천천히 돌려요. 빨리 뽑으려고 전압을 높이면 어떻게 될까요?</p>`,
       c:S=>{ const pu=purity(S.rv); return ctl(range("정련 전압","rv",S.rv,0.2,1.4,0.1,S.rv.toFixed(1)+" V","0.2 V (정밀)","1.4 V (과전압)"))+`<p>예상 순도는 <b>${pu.toFixed(2)}%</b>예요. ${S.rv<=0.4?"구리만 골라 이동해 전선용 고순도 구리를 얻어요.":S.rv<=0.8?"속도는 빨라지지만 표면이 거칠고 불순물이 조금씩 끼어들어요.":"전압이 너무 높아 귀금속 일부나 수소가 섞여 순도가 크게 떨어져요."}</p>`; },
       r:`그래서 정련 공장에서는 전압을 낮게 지키고, 대신 전해조를 수백 개씩 나란히 놓아 생산량을 키워요.`,
       scene:S=>{
         const pu=purity(S.rv), bad=S.rv>0.8, warn=S.rv>0.4&&!bad;
         const p=part("echem3Power","pw",-205,0,{volt:S.rv.toFixed(1)+" V",st:bad?"bad":warn?"busy":"ok"});
         const pl=part("echem3Plate","cu",80,0,{w:116,d:84,h:96,metal:"cu",fill:.84,imp:bad?7:warn?3:0,rough:bad?1:0,coat:bad?.5:0,coatM:"cu",tag:pu.toFixed(2)+"%"});
         return {
           B:[p,pl],
           L:[under(p,"정련 전원"),above(pl,bad?"불순물 혼입 · 거친 표면":warn?"순도 하락 시작":"99.99% 고순도 구리",{tone:bad?"bad":warn?"sun":"ok"}),under(pl,"(-)극 정련 구리")],
           W:[{...link(p,pl),flow:go2(Math.max(.6,2.1-S.rv),bad?"bad":"green",2)}]
         };
       }}
    ]
  };
})();
