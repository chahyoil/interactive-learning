"use strict";
/* ═════════ 1장 이야기 만들기 전용 부품 (toon1*) ═════════ */
{
const TOON1_HEX={
  acc:["#b48aee","#7a45b8","#592f8a"], sun:["#f8d493","#eeb04a","#cf8a24"],
  blue:["#8ab8f0","#3a78c9","#255698"], green:["#a8dcb6","#55a66d","#3b8152"],
  bad:["#e08573","#b4412f","#8a2d1f"], teal:["#a5dad6","#4a9f9b","#357c79"],
  navy:["#5b6c8a","#35445f","#24304a"], white:["#ffffff","#e6ecf3","#cbd5e1"],
  card:["#f2dfb9","#d6b27b","#b8925b"], off:["#d5d9de","#adb4bd","#8c949f"]
};
const toon1Col=(k,def="acc")=>TOON1_HEX[k]||TOON1_HEX[def];

// 1) 캐릭터 피규어 (별이, 구름 고양이, 조연)
ART.toon1Chara=(w,d,h,o)=>{
  const q=v=>v.toFixed(1), cx=w/2, cy=d/2, sil=!!o.sil, kind=o.kind||"star";
  const baseM=sil?MAT.navy:mat(o,"steel");
  let s=cyl(cx,cy,0,Math.min(w,d)*.42,7,baseM);
  const H=Math.max(36,h-11), dk="#26252c";

  if(kind==="cat"){
    const [bx,by]=P(cx,cy,9), sc=H/86, bodyC=sil?dk:"#fbfdff", shC=sil?dk:"#dbe6f3";
    const ear=sil?dk:"#e9eff8", colC=sil?dk:toon1Col(o.coat||o.m||"sun")[1];
    // 구름 꼬리
    s+=`<path d="M${q(bx+15*sc)} ${q(by-14*sc)}c${q(15*sc)} ${q(-3*sc)} ${q(19*sc)} ${q(-18*sc)} ${q(10*sc)} ${q(-24*sc)}c${q(-6*sc)} ${q(-4*sc)} ${q(-12*sc)} ${q(2*sc)} ${q(-11*sc)} ${q(10*sc)}" style="fill:${bodyC}"/>`;
    // 몽실 구름 몸통
    s+=`<ellipse cx="${q(bx)}" cy="${q(by-17*sc)}" rx="${q(22*sc)}" ry="${q(16*sc)}" style="fill:${bodyC}"/>`;
    s+=`<circle cx="${q(bx-14*sc)}" cy="${q(by-14*sc)}" r="${q(10*sc)}" style="fill:${bodyC}"/>`;
    s+=`<circle cx="${q(bx+14*sc)}" cy="${q(by-14*sc)}" r="${q(10*sc)}" style="fill:${bodyC}"/>`;
    s+=`<ellipse class="n" cx="${q(bx)}" cy="${q(by-10*sc)}" rx="${q(18*sc)}" ry="${q(7*sc)}" style="fill:${shC}"/>`;
    // 목 리본/방울
    if(!sil) s+=`<path class="n" d="M${q(bx-12*sc)} ${q(by-30*sc)}q${q(12*sc)} ${q(6*sc)} ${q(24*sc)} 0v${q(5*sc)}q${q(-12*sc)} ${q(6*sc)} ${q(-24*sc)} 0Z" style="fill:${colC}"/><circle cx="${q(bx)}" cy="${q(by-26*sc)}" r="${q(4*sc)}" style="fill:#f8d493"/>`;
    // 머리 + 뾰족 귀
    const hy=by-46*sc, hr=17*sc;
    s+=`<polygon points="${q(bx-14*sc)},${q(hy-7*sc)} ${q(bx-16*sc)},${q(hy-27*sc)} ${q(bx-3*sc)},${q(hy-14*sc)}" style="fill:${ear}"/>`;
    s+=`<polygon points="${q(bx+14*sc)},${q(hy-7*sc)} ${q(bx+16*sc)},${q(hy-27*sc)} ${q(bx+3*sc)},${q(hy-14*sc)}" style="fill:${ear}"/>`;
    s+=`<circle cx="${q(bx)}" cy="${q(hy)}" r="${q(hr)}" style="fill:${bodyC}"/>`;
    if(!sil){
      const mood=o.mood||"smile";
      if(mood==="surprise"){
        s+=`<circle cx="${q(bx-6*sc)}" cy="${q(hy-2*sc)}" r="${q(3*sc)}" style="fill:#23211d"/><circle cx="${q(bx+6*sc)}" cy="${q(hy-2*sc)}" r="${q(3*sc)}" style="fill:#23211d"/><circle cx="${q(bx)}" cy="${q(hy+5*sc)}" r="${q(2.8*sc)}" style="fill:#e08573"/>`;
      }else if(mood==="sad"){
        s+=`<path class="i" d="M${q(bx-9*sc)} ${q(hy-4*sc)}l${q(5*sc)} ${q(3*sc)}M${q(bx+9*sc)} ${q(hy-4*sc)}l${q(-5*sc)} ${q(3*sc)}" style="fill:none;stroke:#23211d;stroke-width:2"/><path class="i" d="M${q(bx-4*sc)} ${q(hy+6*sc)}q${q(4*sc)} ${q(-4*sc)} ${q(8*sc)} 0" style="fill:none;stroke:#23211d;stroke-width:1.8"/>`;
      }else{
        s+=`<circle class="n" cx="${q(bx-6*sc)}" cy="${q(hy-2*sc)}" r="${q(2.5*sc)}" style="fill:#23211d"/><circle class="n" cx="${q(bx+6*sc)}" cy="${q(hy-2*sc)}" r="${q(2.5*sc)}" style="fill:#23211d"/>`;
        s+=`<path class="i" d="M${q(bx-5*sc)} ${q(hy+4*sc)}q${q(2.5*sc)} ${q(3*sc)} ${q(5*sc)} 0q${q(2.5*sc)} ${q(3*sc)} ${q(5*sc)} 0" style="fill:none;stroke:#23211d;stroke-width:1.8"/>`;
      }
    }
    return s;
  }

  // 사람형 캐릭터 (별이 / 조연)
  const ratio=Math.max(2,Math.min(7,o.headRatio||4.3));
  const hr=Math.max(8,Math.min(H*.26,H/(ratio*1.75)));
  const bodyH=Math.max(18,H-hr*2.05);
  const [fx,fy]=P(cx,cy,8), hy=fy-bodyH-hr;
  const coatM=toon1Col(o.coat||o.m||(kind==="side"?"teal":"acc"));
  const subM=toon1Col(o.subCol||"sun");
  const hairC=sil?dk:(kind==="side"?"#4b4a55":"#35445f");
  const skinC=sil?dk:"#f6d7bc", bodyC=sil?dk:coatM[1], darkC=sil?dk:coatM[2], accC=sil?dk:subM[1];
  const bw=Math.max(10,Math.min(w*.3,hr*.88));
  const legH=bodyH*.42, torsoH=bodyH-legH;

  // 망토 (뒤쪽)
  if(o.cape){
    s+=`<path d="M${q(fx-bw*.9)} ${q(fy-bodyH+2)}L${q(fx-bw*1.75)} ${q(fy-legH*.6)}Q${q(fx)} ${q(fy-legH*.1)} ${q(fx+bw*1.75)} ${q(fy-legH*.6)}L${q(fx+bw*.9)} ${q(fy-bodyH+2)}Z" style="fill:${sil?dk:coatM[2]}"/>`;
  }
  // 우산 소품 (오른쪽 옆)
  if(o.umbrella){
    const ux=fx+bw*1.35, uy=fy-bodyH*.35;
    s+=`<path class="i" d="M${q(ux)} ${q(fy-2)}V${q(hy-hr*.8)}" style="fill:none;stroke:${sil?dk:"#35445f"};stroke-width:2.6"/>`;
    s+=`<path d="M${q(ux-18)} ${q(hy-hr*.45)}A18 14 0 0 1 ${q(ux+18)} ${q(hy-hr*.45)}Z" style="fill:${sil?dk:"#bfe3ff"}"/>`;
    if(!sil) s+=`<path class="n" d="M${q(ux-11)} ${q(hy-hr*.52)}A12 9 0 0 1 ${q(ux+4)} ${q(hy-hr*.85)}" style="fill:none;stroke:#fff;stroke-width:2"/>`;
  }
  // 다리
  const lw=Math.max(4,bw*.34);
  s+=`<rect x="${q(fx-bw*.58)}" y="${q(fy-legH)}" width="${q(lw)}" height="${q(legH)}" rx="3" style="fill:${darkC}"/>`;
  s+=`<rect x="${q(fx+bw*.58-lw)}" y="${q(fy-legH)}" width="${q(lw)}" height="${q(legH)}" rx="3" style="fill:${darkC}"/>`;
  // 몸통 (코트)
  s+=`<path d="M${q(fx-bw*.88)} ${q(fy-bodyH+4)}Q${q(fx)} ${q(fy-bodyH-2)} ${q(fx+bw*.88)} ${q(fy-bodyH+4)}L${q(fx+bw*1.12)} ${q(fy-legH+3)}H${q(fx-bw*1.12)}Z" style="fill:${bodyC}"/>`;
  // 가방 (옆구리)
  if(o.bag){
    s+=`<rect x="${q(fx-bw*1.48)}" y="${q(fy-legH-torsoH*.42)}" width="${q(bw*.76)}" height="${q(Math.max(10,torsoH*.46))}" rx="3" style="fill:${sil?dk:"#c4842a"}"/>`;
    if(!sil) s+=`<line x1="${q(fx+bw*.6)}" y1="${q(fy-bodyH+5)}" x2="${q(fx-bw*.95)}" y2="${q(fy-legH-torsoH*.18)}" style="stroke:#8a5a18;stroke-width:2.2"/>`;
  }
  // 목도리 (목 + 날리는 끝)
  if(o.scarf){
    const sy=fy-bodyH+3;
    s+=`<rect x="${q(fx-bw*.92)}" y="${q(sy-3)}" width="${q(bw*1.84)}" height="${q(Math.max(6,hr*.35))}" rx="3" style="fill:${accC}"/>`;
    s+=`<path d="M${q(fx+bw*.55)} ${q(sy)}l${q(bw*1.05)} ${q(Math.max(9,torsoH*.34))}l${q(-bw*.42)} ${q(4)}l${q(-bw*.75)} ${q(-Math.max(7,torsoH*.28))}Z" style="fill:${accC}"/>`;
  }
  // 머리카락(뒤) + 얼굴
  s+=`<circle cx="${q(fx)}" cy="${q(hy)}" r="${q(hr)}" style="fill:${skinC}"/>`;
  s+=`<path d="M${q(fx-hr*1.02)} ${q(hy+hr*.1)}A${q(hr*1.02)} ${q(hr*1.04)} 0 1 1 ${q(fx+hr*1.02)} ${q(hy+hr*.1)}Q${q(fx+hr*.65)} ${q(hy-hr*.48)} ${q(fx)} ${q(hy-hr*.32)}Q${q(fx-hr*.65)} ${q(hy-hr*.48)} ${q(fx-hr*1.02)} ${q(hy+hr*.1)}Z" style="fill:${hairC}"/>`;
  // 별 모자
  if(o.hat){
    s+=`<ellipse cx="${q(fx)}" cy="${q(hy-hr*.78)}" rx="${q(hr*1.28)}" ry="${q(hr*.32)}" style="fill:${sil?dk:coatM[2]}"/>`;
    s+=`<path d="M${q(fx-hr*.88)} ${q(hy-hr*.78)}Q${q(fx-hr*.1)} ${q(hy-hr*2.05)} ${q(fx+hr*.78)} ${q(hy-hr*1.32)}L${q(fx+hr*.85)} ${q(hy-hr*.78)}Z" style="fill:${sil?dk:coatM[1]}"/>`;
    if(!sil) s+=`<circle class="n" cx="${q(fx+hr*.18)}" cy="${q(hy-hr*1.18)}" r="${q(Math.max(2.6,hr*.18))}" style="fill:#f8d493"/>`;
  }
  // 표정
  if(!sil){
    const ex=hr*.34, ey=hy+hr*.04, er=Math.max(1.8,hr*.11), mood=o.mood||"smile";
    if(mood==="smile"){
      s+=`<circle class="n" cx="${q(fx-ex)}" cy="${q(ey)}" r="${q(er)}" style="fill:#23211d"/><circle class="n" cx="${q(fx+ex)}" cy="${q(ey)}" r="${q(er)}" style="fill:#23211d"/>`;
      s+=`<path class="i" d="M${q(fx-hr*.24)} ${q(hy+hr*.38)}q${q(hr*.24)} ${q(hr*.24)} ${q(hr*.48)} 0" style="fill:none;stroke:#23211d;stroke-width:1.9"/>`;
    }else if(mood==="surprise"){
      s+=`<path class="i" d="M${q(fx-ex-er*1.3)} ${q(ey-hr*.28)}q${q(er*1.3)} ${q(-hr*.12)} ${q(er*2.6)} 0M${q(fx+ex-er*1.3)} ${q(ey-hr*.28)}q${q(er*1.3)} ${q(-hr*.12)} ${q(er*2.6)} 0" style="fill:none;stroke:#23211d;stroke-width:1.6"/>`;
      s+=`<circle cx="${q(fx-ex)}" cy="${q(ey)}" r="${q(er*1.35)}" style="fill:#23211d"/><circle cx="${q(fx+ex)}" cy="${q(ey)}" r="${q(er*1.35)}" style="fill:#23211d"/>`;
      s+=`<ellipse cx="${q(fx)}" cy="${q(hy+hr*.46)}" rx="${q(hr*.16)}" ry="${q(hr*.22)}" style="fill:#d96c5b"/>`;
    }else if(mood==="sad"){
      s+=`<path class="i" d="M${q(fx-ex-hr*.14)} ${q(ey-hr*.12)}l${q(hr*.28)} ${q(-hr*.12)}M${q(fx+ex-hr*.14)} ${q(ey-hr*.24)}l${q(hr*.28)} ${q(hr*.12)}" style="fill:none;stroke:#23211d;stroke-width:1.7"/>`;
      s+=`<circle class="n" cx="${q(fx-ex)}" cy="${q(ey+hr*.05)}" r="${q(er)}" style="fill:#23211d"/><circle class="n" cx="${q(fx+ex)}" cy="${q(ey+hr*.05)}" r="${q(er)}" style="fill:#23211d"/>`;
      s+=`<path class="i" d="M${q(fx-hr*.22)} ${q(hy+hr*.52)}q${q(hr*.22)} ${q(-hr*.2)} ${q(hr*.44)} 0" style="fill:none;stroke:#23211d;stroke-width:1.8"/>`;
      s+=`<circle class="n" cx="${q(fx+ex+hr*.14)}" cy="${q(ey+hr*.24)}" r="${q(er*.9)}" style="fill:#6ba6ee"/>`;
    }else if(mood==="angry"){
      s+=`<path class="i" d="M${q(fx-ex-hr*.16)} ${q(ey-hr*.24)}l${q(hr*.34)} ${q(hr*.16)}M${q(fx+ex+hr*.16)} ${q(ey-hr*.24)}l${q(-hr*.34)} ${q(hr*.16)}" style="fill:none;stroke:#23211d;stroke-width:2.1"/>`;
      s+=`<circle class="n" cx="${q(fx-ex)}" cy="${q(ey+hr*.04)}" r="${q(er)}" style="fill:#23211d"/><circle class="n" cx="${q(fx+ex)}" cy="${q(ey+hr*.04)}" r="${q(er)}" style="fill:#23211d"/>`;
      s+=`<path class="i" d="M${q(fx-hr*.24)} ${q(hy+hr*.48)}q${q(hr*.24)} ${q(-hr*.16)} ${q(hr*.48)} 0" style="fill:none;stroke:#23211d;stroke-width:2"/>`;
    }else if(mood==="shy"){
      s+=`<path class="i" d="M${q(fx-ex-hr*.14)} ${q(ey+hr*.02)}q${q(hr*.14)} ${q(-hr*.16)} ${q(hr*.28)} 0M${q(fx+ex-hr*.14)} ${q(ey+hr*.02)}q${q(hr*.14)} ${q(-hr*.16)} ${q(hr*.28)} 0" style="fill:none;stroke:#23211d;stroke-width:1.8"/>`;
      s+=`<ellipse class="n" cx="${q(fx-ex-hr*.1)}" cy="${q(ey+hr*.22)}" rx="${q(hr*.18)}" ry="${q(hr*.1)}" style="fill:#f29ca3;opacity:.75"/>`;
      s+=`<ellipse class="n" cx="${q(fx+ex+hr*.1)}" cy="${q(ey+hr*.22)}" rx="${q(hr*.18)}" ry="${q(hr*.1)}" style="fill:#f29ca3;opacity:.75"/>`;
      s+=`<path class="i" d="M${q(fx-hr*.14)} ${q(hy+hr*.42)}q${q(hr*.14)} ${q(hr*.14)} ${q(hr*.28)} 0" style="fill:none;stroke:#23211d;stroke-width:1.7"/>`;
    }else if(mood==="proud"){
      s+=`<path class="i" d="M${q(fx-ex-hr*.15)} ${q(ey-hr*.22)}q${q(hr*.15)} ${q(-hr*.08)} ${q(hr*.3)} 0M${q(fx+ex-hr*.15)} ${q(ey-hr*.22)}q${q(hr*.15)} ${q(-hr*.08)} ${q(hr*.3)} 0" style="fill:none;stroke:#23211d;stroke-width:1.8"/>`;
      s+=`<path class="i" d="M${q(fx-ex-hr*.13)} ${q(ey+hr*.05)}q${q(hr*.13)} ${q(-hr*.18)} ${q(hr*.26)} 0M${q(fx+ex-hr*.13)} ${q(ey+hr*.05)}q${q(hr*.13)} ${q(-hr*.18)} ${q(hr*.26)} 0" style="fill:none;stroke:#23211d;stroke-width:2"/>`;
      s+=`<path d="M${q(fx-hr*.26)} ${q(hy+hr*.36)}Q${q(fx)} ${q(hy+hr*.66)} ${q(fx+hr*.26)} ${q(hy+hr*.36)}Z" style="fill:#e08573"/>`;
    }
    if(o.glasses){
      const gr=Math.max(4,hr*.26);
      s+=`<circle cx="${q(fx-ex)}" cy="${q(ey)}" r="${q(gr)}" style="fill:rgba(255,255,255,.35);stroke:#23211d;stroke-width:1.6"/><circle cx="${q(fx+ex)}" cy="${q(ey)}" r="${q(gr)}" style="fill:rgba(255,255,255,.35);stroke:#23211d;stroke-width:1.6"/>`;
    }
  }
  return s;
};
SIZE.toon1Chara=[66,66,118];

// 2) 이야기 보드 / 만화 원고지 / 세계 배경판 / 설정표
ART.toon1Board=(w,d,h,o)=>{
  const mode=o.mode||"card", Y=d*.68, m=mat(o,"white");
  let s=cube(w*.12,0,0,w*.14,d,6,MAT.steel)+cube(w*.74,0,0,w*.14,d,6,MAT.steel);
  s+=cube(0,d*.32,6,w,d*.36,h-6,m);
  const Z=6, H=h-6;

  if(mode==="page"){
    s+=onF(w*.06,Z+H*.05,w*.88,H*.9,Y,"#fffdf8",'class="k"');
    const n=Math.max(1,Math.min(6,o.panels||4)), hi=o.hi??-1;
    const boxes=n===1?[[.1,.1,.8,.8]]:
      n===2?[[.1,.52,.8,.38],[.1,.1,.8,.38]]:
      n===3?[[.1,.6,.8,.3],[.1,.1,.38,.45],[.52,.1,.38,.45]]:
      n===4?[[.1,.52,.38,.38],[.52,.52,.38,.38],[.1,.1,.38,.38],[.52,.1,.38,.38]]:
      n===5?[[.1,.64,.8,.26],[.1,.36,.38,.24],[.52,.36,.38,.24],[.1,.1,.38,.22],[.52,.1,.38,.22]]:
      [[.1,.66,.38,.24],[.52,.66,.38,.24],[.1,.38,.38,.24],[.52,.38,.38,.24],[.1,.1,.38,.24],[.52,.1,.38,.24]];
    boxes.forEach(([bx,bz,bw,bh],i)=>{
      const fill=i===hi?"var(--sun-l)":"#eef3f9";
      s+=onF(w*bx,Z+H*bz,w*bw,H*bh,Y,fill,'class="k"');
      s+=onF(w*(bx+bw*.14),Z+H*(bz+bh*.2),w*(bw*.46),H*(bh*.26),Y,i===hi?"var(--acc-l)":"#b9c8da");
    });
    if(o.tag) s+=word(o.tag,"F",w/2,Y,Z+H*.5,o.fs||18,"#23211d");
    return s;
  }

  if(mode==="sheet"){
    s+=onF(w*.05,Z+H*.05,w*.9,H*.9,Y,"#fffdf8",'class="k"');
    s+=onF(w*.05,Z+H*.82,w*.9,H*.13,Y,toon1Col(o.m||"acc")[1]);
    if(o.tag) s+=word(o.tag,"F",w/2,Y,Z+H*.885,o.fs||14,"#fff");
    s+=onF(w*.1,Z+H*.34,w*.38,H*.42,Y,"#e9eff7",'class="k"');
    s+=ico(o.icon||"star","F",w*.29,Y,Z+H*.55,Math.min(w,H)*.28,toon1Col(o.m||"acc")[1],2.4);
    for(let i=0;i<4;i++) s+=onF(w*.54,Z+H*(.68-i*.1),w*(i===3?.24:.34),H*.055,Y,i?"#9fb1c6":"var(--acc)");
    const sw=o.swatches||["#7a45b8","#f8d493","#ffffff"];
    sw.forEach((c,i)=>{ s+=onF(w*(.1+i*.28),Z+H*.11,w*.22,H*.16,Y,c,'class="k"'); });
    return s;
  }

  if(mode==="map"){
    const sky=o.skyCol||"#8fc4f0", gnd=o.groundCol||"#d7cda8", stp=o.sceneType||"sky";
    s+=onF(w*.06,Z+H*.06,w*.88,H*.88,Y,sky,'class="k"');
    s+=onF(w*.06,Z+H*.06,w*.88,H*.32,Y,gnd);
    if(stp==="sky"){
      s+=onF(w*.16,Z+H*.66,w*.28,H*.11,Y,"#fff")+onF(w*.54,Z+H*.72,w*.3,H*.1,Y,"#fff");
      s+=onF(w*.22,Z+H*.34,w*.18,H*.26,Y,"#5b6c8a")+onF(w*.56,Z+H*.34,w*.22,H*.34,Y,"#35445f");
    }else if(stp==="clock"){
      s+=onF(w*.34,Z+H*.34,w*.32,H*.48,Y,"#35445f")+ico("gear","F",w*.5,Y,Z+H*.62,w*.26,"#f8d493",2.2);
    }else{
      s+=onF(w*.16,Z+H*.36,w*.68,H*.3,Y,"rgba(255,255,255,.35)")+ico("globe","F",w*.5,Y,Z+H*.52,w*.28,"#fff",2);
    }
    if(o.tag) s+=word(o.tag,"F",w/2,Y,Z+H*.22,o.fs||15,"#23211d");
    return s;
  }

  // 기본 mode==="card": 사건 카드
  const headC=o.st==="off"?"#959da7":toon1Col(o.m||"acc")[1];
  s+=onF(w*.06,Z+H*.06,w*.88,H*.88,Y,o.st==="off"?"#e5e8ec":"#fffdf8",'class="k"');
  s+=onF(w*.06,Z+H*.72,w*.88,H*.22,Y,headC);
  if(o.tag) s+=word(o.tag,"F",w/2,Y,Z+H*.83,o.fs||16,o.m==="sun"||o.m==="white"||o.m==="card"?"#23211d":"#fff");
  if(o.icon) s+=ico(o.icon,"F",w/2,Y,Z+H*.46,Math.min(w,H)*.38,o.st==="off"?"#8c949f":headC,2.4);
  else if(o.caption) s+=word(o.caption,"F",w/2,Y,Z+H*.44,o.cfs||15,"#23211d");
  if(!o.caption) for(let i=0;i<2;i++) s+=onF(w*.16,Z+H*(.22-i*.09),w*(i?.44:.68),H*.045,Y,"#b5c2d1");
  if(o.st==="bad") s+=ico("x","F",w/2,Y,Z+H*.46,Math.min(w,H)*.45,"var(--bad)",4);
  return s;
};
SIZE.toon1Board=[86,26,108];

// 3) 말풍선 / 생각풍선 / 내레이션 상자 / 소리 글자
ART.toon1Bubble=(w,d,h,o)=>{
  const st=o.style||"talk", Y=d*.7, m=mat(o,st==="sfx"?"sun":st==="box"?"card":"white");
  const z0=st==="talk"||st==="think"?12:0, bh=h-z0;
  let s="";
  if(st==="talk"){
    const tx=o.dir==="right"?w*.74:w*.26;
    s+=pg([[tx-7,Y,z0+2],[tx+7,Y,z0+2],[o.dir==="right"?tx+10:tx-10,Y,0]],m[0]);
    s+=cube(0,d*.3,z0,w,d*.4,bh,m);
    s+=onF(w*.06,z0+bh*.08,w*.88,bh*.84,Y,o.st==="bad"?"#fbe0da":"#fffdf8");
  }else if(st==="think"){
    const tx=o.dir==="right"?w*.76:w*.24;
    const [a1,b1]=P(tx,Y,8), [a2,b2]=P(tx+(o.dir==="right"?7:-7),Y,2);
    s+=`<circle cx="${a1.toFixed(1)}" cy="${b1.toFixed(1)}" r="5" style="fill:${m[0]}"/><circle cx="${a2.toFixed(1)}" cy="${b2.toFixed(1)}" r="3" style="fill:${m[0]}"/>`;
    s+=cube(0,d*.3,z0,w,d*.4,bh,m);
    s+=onF(w*.08,z0+bh*.1,w*.84,bh*.8,Y,"#f8fbff",'class="dash"');
  }else if(st==="shout"||st==="sfx"){
    const col=toon1Col(o.m||(st==="sfx"?"sun":"bad"));
    s+=cube(0,d*.32,0,w,d*.36,h,col);
    s+=onF(w*.06,h*.08,w*.88,h*.84,Y,st==="sfx"?col[0]:"#fff7e2");
    s+=line([[w*.04,Y,h*.88],[w*.16,Y,h*.74]],col[2],2.2)+line([[w*.96,Y,h*.88],[w*.84,Y,h*.74]],col[2],2.2);
    s+=line([[w*.04,Y,h*.12],[w*.16,Y,h*.26]],col[2],2.2)+line([[w*.96,Y,h*.12],[w*.84,Y,h*.26]],col[2],2.2);
  }else{
    s+=cube(0,d*.3,0,w,d*.4,h,m);
    s+=onF(w*.06,h*.08,w*.88,h*.84,Y,o.st==="bad"?"#fbe0da":"#fbf4e2",'class="k"');
  }
  const midZ=z0+bh*.5;
  if(o.txt){
    const c=o.st==="bad"?"#8a2d1f":(st==="sfx"&&o.m==="bad"?"#fff":"#23211d");
    s+=word(o.txt,"F",w/2,Y,midZ,o.fs||(st==="sfx"?22:16),c);
  }else{
    const n=Math.max(1,Math.min(5,o.lines||2)), step=bh*.64/Math.max(n,1);
    for(let i=0;i<n;i++){
      const lz=z0+bh*.76-i*step-step*.45, lw=i===n-1&&n>1?w*.48:w*.72;
      s+=onF(w*.14,lz,lw,Math.min(7,step*.52),Y,o.st==="bad"?"#b4412f":"#5b6c8a");
    }
  }
  return s;
};
SIZE.toon1Bubble=[96,24,72];
}

/* ═════════ 1장 이야기 만들기 ═════════ */
const IDEA=(()=>{
  const GOALS=["고양이 집 찾기","바람 종 찾기"];
  const BLOCKS=["없음","해 뜨면 축소","안개 탑 장벽"];
  const AUDS=[
    ["초등 저학년","말풍선을 아주 짧게 쓰고, 큰 그림으로 감정을 바로 보여 줘요."],
    ["청소년","우정과 성장 고민을 섞고, 빠른 전개와 반전으로 몰입하게 해요."],
    ["어른 독자","일상의 여운과 말하지 않은 마음을 차분한 컷에 담아내요."]
  ];
  const FMTS=[
    ["4컷 만화","사건 1개와 반전 1개면 충분해요. 가볍게 끝까지 완성해 보기 좋아요."],
    ["단편(16쪽)","사건 2~3개로 기승전결을 또렷하게 보여 줘요. 첫 작품으로 많이 써요."],
    ["장편 연재","큰 목표 아래 매 화 작은 사건을 이어 가요. 세계와 인물을 오래 키워요."],
    ["짧은 영상(3분)","사건 2개 안팎을 움직임과 소리로 압축해요. 첫 10초가 중요해요."]
  ];
  const GENRES=[
    ["따뜻한 일상","포근함","비 오는 오후, 별이와 구름 고양이가 우산을 나눠 쓰며 마음을 열어요."],
    ["수수께끼 탐정","호기심","사라진 바람 종의 흔적을 따라, 별이가 마을 곳곳의 단서를 모아요."],
    ["하늘 모험","설렘","안개 탑 꼭대기까지 구름을 타고 오르며 바람 종을 되찾으러 떠나요."]
  ];
  const TWISTS=[
    ["흔한 설정 그대로","“아이가 동물과 여행한다”는 뼈대만 있어요. 익숙하지만 기억에 덜 남아요."],
    ["날씨에 따라 몸이 변함","비가 오면 커지고 해가 뜨면 작아지는 규칙 하나가 장면마다 새 재미를 만들어요."],
    ["고양이가 별이를 길들임","보통은 사람이 동물을 돌보지만, 관계를 뒤집으면 대사와 상황이 신선해져요."]
  ];
  const calcLen=S=>S.med===0
    ?{main:S.evs*4,unit:"쪽",cuts:S.evs*20,extra:`읽는 데 약 ${num1(S.evs*1.8)}분`}
    :{main:S.evs*1.5,unit:"분",cuts:Math.round(S.evs*18),extra:`초당 12장 기준 약 ${num(S.evs*90*12)}장`};

  return {id:"idea",title:"한 줄에서 시작",sub:"떠오른 마음 한 조각을 한 줄 줄거리와 분량 계획으로 키워요.",legend:EX,
    key:"아이디어 로그라인 독자 분량 쪽수 장르 한 끗",
    init:()=>({step:0,goal:1,block:1,aud:1,fmt:1,med:0,evs:4,genre:2,twist:1}),
    goals:[["이야기 씨앗 고르기",0],["한 줄 줄거리 짜기",1],["독자와 길이 정하기",2],["분량과 쪽수 어림하기",4],["장르와 나만의 한 끗",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주인공","별이",0],["짝꿍","구름 고양이",1]];
      if(s===1) return [["로그라인 요소",S.block?"3 / 3 완성":"2 / 3 부족",S.block?1:0]];
      if(s===2) return [["독자",AUDS[S.aud][0],0],["추천 말풍선",["아주 짧게","보통","깊게"][S.aud],1]];
      if(s===3) return [["작품 형식",FMTS[S.fmt][0],1],["어울리는 사건",["1개","2~3개","수십 개","2개"][S.fmt],0]];
      if(s===4){ const c=calcLen(S); return [["예상 분량",num1(c.main)+c.unit,1],["어림 컷 수",num(c.cuts)+"컷",0]]; }
      if(s===5) return [["장르",GENRES[S.genre][0],1],["핵심 감정",GENRES[S.genre][1],0]];
      return [["차별점",S.twist?"한 끗 추가":"기본 뼈대",1]];
    },
    steps:[
      {n:"씨앗",k:"개념",h:"작은 호기심 하나에서 시작해요",
       b:`<p>긴 만화도 처음엔 “구름이 고양이가 된다면?” 같은 <b>작은 질문</b> 하나예요. 거창한 세계보다 내가 보고 싶은 장면 하나가 먼저예요.</p><p>주인공 <b>별이</b>와 <b>구름 고양이</b> 이야기로 1장을 함께 만들어 봐요.</p>`,
       r:`떠오른 생각은 잊기 전에 메모장에 적어 둬요. 서로 다른 메모 두 개를 합치면 새 이야기가 되기도 해요.`,
       scene:()=>{
         const b=part("toon1Chara","byul",-210,0,{kind:"star",hat:1,scarf:1,m:"acc"}),
               c=part("toon1Chara","cat",0,0,{kind:"cat",m:"sun"}),
               sp=part("toon1Bubble","spark",210,0,{style:"think",txt:"구름?"});
         return {B:[b,c,sp],L:[under(b,"주인공 별이"),above(c,"구름 고양이",{tone:"sun"}),under(sp,"첫 호기심")],
           W:[{...link(b,c),flow:go2(1.8,"sun",1)},{...link(c,sp),flow:go2(1.8,"acc",1)}]};
       }},
      {n:"한 줄",k:"직접 해보기",h:"누가, 무엇을, 왜 힘든지 묶어요",
       b:`<p>이야기를 한 문장으로 줄인 글을 <b>로그라인</b>이라고 해요. 주인공, 목표, 방해물 셋이 들어가야 굴러가요.</p>`,
       c:S=>ctl(picks("별이의 목표","goal",GOALS,S.goal)+GAP+picks("방해물","block",BLOCKS,S.block))+
         `<p>${S.block?`“별이가 <b>${GOALS[S.goal]}</b>에 나서지만 <b>${BLOCKS[S.block]}</b>!” 다음이 궁금해져요.`:`“별이가 ${GOALS[S.goal]}에 나선다.” 방해물이 없어 바로 끝나 버려요.`}</p>`,
       r:`한 줄을 들려줬을 때 “그래서 어떻게 해?”라는 물음이 나오면 좋은 출발이에요.`,
       scene:S=>{
         const b=part("toon1Chara","byul",-220,0,{kind:"star",hat:1,scarf:1,m:"acc"}),
               g=part("toon1Board","goal",0,0,{mode:"card",m:"sun",tag:"목표",icon:S.goal?"bell":"star"}),
               k=part("toon1Board","blk",220,0,{mode:"card",m:S.block?"bad":"off",st:S.block?"ok":"off",tag:"방해물",icon:S.block?"bolt":"x"});
         return {B:[b,g,k],L:[under(b,"주인공 별이"),above(g,GOALS[S.goal],{tone:"sun"}),under(k,BLOCKS[S.block],{tone:S.block?"bad":"mute"})],
           W:[{...link(b,g),flow:go2(1.6,"sun",2)},{...link(g,k),tone:S.block?"road":"cut",flow:S.block?go2(1.6,"bad",1):null}]};
       }},
      {n:"독자",k:"직접 해보기",h:"누가 읽을지 정하면 톤이 잡혀요",
       b:`<p>같은 구름 고양이 이야기라도 <b>읽는 사람</b>에 따라 말투, 글 양, 긴장감이 달라져요. 독자를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("누가 읽을까요?","aud",AUDS.map(x=>x[0]),S.aud))+`<p>${AUDS[S.aud][1]}</p>`,
       r:`“모두가 좋아하는 이야기”보다 “딱 한 사람에게 선물하고 싶은 이야기”가 오히려 더 뚜렷해져요.`,
       scene:S=>{
         const u=part("crowd","aud",-220,0,{w:130,d:106,n:[6,9,12][S.aud],m:["sun","acc","navy"][S.aud]}),
               pg1=part("toon1Board","page",10,0,{mode:"page",panels:[2,5,4][S.aud],hi:0,w:96,h:116}),
               bb=part("toon1Bubble","bb",215,0,{style:"talk",lines:[1,3,4][S.aud],m:["sun","white","card"][S.aud]});
         return {B:[u,pg1,bb],L:[under(u,AUDS[S.aud][0]),above(pg1,`${[2,5,4][S.aud]}컷 구성`,{tone:"sun"}),under(bb,["짧은 대사","빠른 대화","차분한 대사"][S.aud])],
           W:[{...link(u,pg1),flow:go2(1.8,"sun",1)},link(pg1,bb)]};
       }},
      {n:"그릇",k:"직접 해보기",h:"이야기 크기에 맞는 길이를 골라요",
       b:`<p>짧은 농담을 100화로 늘리면 지루하고, 큰 모험을 4컷에 넣으면 급해요. 먼저 <b>작품 길이</b>를 골라요.</p>`,
       c:S=>ctl(picks("작품 형식","fmt",FMTS.map(x=>x[0]),S.fmt))+`<p>${FMTS[S.fmt][1]}</p>`,
       r:`처음 작품을 끝까지 완성해 볼 때는 4~16쪽 단편이나 1~3분 영상처럼 끝이 보이는 길이가 좋아요.`,
       scene:S=>{
         if(S.fmt===0){
           const p=part("toon1Board","f0",0,0,{mode:"page",panels:4,hi:3,w:104,h:126,m:"sun"});
           return {B:[p],L:[above(p,"4컷 한 편",{tone:"sun"}),under(p,"사건 1개 + 반전")]};
         }
         if(S.fmt===1){
           const B=[-1,0,1].map(i=>part("toon1Board","f"+i,i*165,0,{mode:"page",panels:4+i,hi:i===1?1:-1,m:i===1?"sun":"white"}));
           return {B,L:[under(B[0],"시작"),above(B[1],"16쪽 단편",{tone:"sun"}),under(B[2],"끝")],W:[link(B[0],B[1]),link(B[1],B[2])]};
         }
         if(S.fmt===2){
           const d=part("drawers","ser",-130,0,{r:3,c:3,open:4,m:"card"}), c=part("crowd","read",160,0,{w:140,d:110,n:12});
           return {B:[d,c],L:[above(d,"여러 화 연재",{tone:"sun"}),under(c,"오래 따라오는 독자")],W:[{...link(d,c),flow:go2(1.6,"acc",2)}]};
         }
         const m=part("monitor","mv",-110,0,{icon:"play",m:"acc"}), cl=part("clock","cl",150,0,{t:.25});
         return {B:[m,cl],L:[above(m,"짧은 영상",{tone:"sun"}),under(cl,"3분 안팎")],W:[{...link(m,cl),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"분량 셈",k:"직접 해보기",h:"사건 수로 쪽수와 상영 시간을 재요",legend:SIM,
       b:`<p><b>큰 사건 수</b>로 분량을 어림해요. 만화는 사건당 4쪽(20컷), 영상은 1.5분(18컷)으로 계산해요.</p>`,
       c:S=>{
         const c=calcLen(S);
         return ctl(picks("매체","med",["만화 (쪽수)","애니메이션 (분)"],S.med)+GAP+range("큰 사건 수","evs",S.evs,1,12,1,S.evs+"개","1개","12개"))+
           `<p>약 <b>${num1(c.main)}${c.unit}</b>, <b>${num(c.cuts)}컷</b>(${c.extra})이에요. ${S.evs<=3?"첫 단편으로 끝내기 알맞아요.":S.evs<=7?"중편이라 일정을 나눠 잡아요.":"장편이라 여러 화로 쪼개요."}</p>`;
       },
       r:`실제 분량은 연출에 따라 달라져요. 시작 전에 끝낼 수 있는 양인지 재는 기준이에요.`,
       scene:S=>{
         const c=calcLen(S), vals=[S.evs,Math.round(c.main),Math.round(c.cuts/10)];
         const labels=[`사건 ${S.evs}개`,`${num1(c.main)}${c.unit}`,`약 ${num(c.cuts)}컷`];
         const ms=["acc","sun","violet"];
         const B=vals.map((v,i)=>part("bar","m"+i,-180+i*180,0,{w:74,d:64,h:Math.max(18,Math.min(185,v*(i===0?14:i===1?(S.med?9:3.8):7.5))),m:ms[i],grow:1}));
         return {B,L:[under(B[0],labels[0]),above(B[1],labels[1],{tone:"sun"}),under(B[2],labels[2])],V:[[0,0,190]]};
       }},
      {n:"두 장르",k:"직접 해보기",h:"같은 줄거리도 장르에 따라 달라져요",
       b:`<p>“별이가 구름 고양이를 따라간다”는 한 줄도 <b>장르</b>를 바꾸면 전혀 다른 재미가 생겨요.</p>`,
       c:S=>ctl(picks("장르 고르기","genre",GENRES.map(x=>x[0]),S.genre))+`<p>${GENRES[S.genre][2]}</p>`,
       r:`장르는 독자와의 약속이에요. 탐정물이라면 앞부분에 단서를 숨겨 둬야 결말이 납득돼요.`,
       scene:S=>{
         const ch=part("toon1Chara","byul",-210,0,{kind:"star",coat:["sun","navy","acc"][S.genre],hat:S.genre===1?1:0,scarf:S.genre===0?1:0,cape:S.genre===2?1:0,glasses:S.genre===1?1:0,bag:S.genre===2?1:0}),
               bd=part("toon1Board","map",0,0,{mode:"map",skyCol:["#f8d8b0","#455880","#8fc4f0"][S.genre],groundCol:["#d8cfa8","#6c758a","#a8d4b0"][S.genre],sceneType:["sky","clock","sky"][S.genre],tag:GENRES[S.genre][0]}),
               bb=part("toon1Bubble","say",210,0,{style:["talk","think","shout"][S.genre],m:["white","card","sun"][S.genre],txt:["따끈해","단서다!","출발!"][S.genre]});
         return {B:[ch,bd,bb],L:[under(ch,"별이 차림"),above(bd,GENRES[S.genre][1],{tone:"sun"}),under(bb,"분위기 대사")],
           W:[link(ch,bd),link(bd,bb)]};
       }},
      {n:"한 끗",k:"직접 해보기",h:"익숙한 뼈대에 나만의 한 끗을 얹어요",
       b:`<p>“아이가 동물과 모험한다”는 뼈대는 흔해요. 여기에 <b>나만의 규칙이나 관계</b>를 하나 얹으면 새로워져요.</p>`,
       c:S=>ctl(picks("무엇을 비틀어 볼까요?","twist",TWISTS.map(x=>x[0]),S.twist))+`<p>${TWISTS[S.twist][1]}</p>`,
       r:`모든 게 낯설면 독자가 따라오기 힘들어요. 익숙한 뼈대 위에 신선한 한 끗을 얹는 편이 잘 읽혀요.`,
       scene:S=>{
         const base=part("toon1Board","base",-210,0,{mode:"card",m:"steel",tag:"뼈대",caption:"모험 틀"}),
               tw=part("toon1Board","tw",0,0,{mode:"card",m:S.twist?"sun":"off",st:S.twist?"ok":"off",tag:"한 끗",icon:S.twist?"bolt":"x"}),
               cat=part("toon1Chara","cat",210,0,{kind:"cat",m:S.twist===2?"acc":"sun",h:S.twist===1?88:118});
         return {B:[base,tw,cat],L:[under(base,"익숙한 80%"),above(tw,S.twist?"새로움 20%":"한 끗 없음",{tone:S.twist?"sun":"mute"}),under(cat,["평범한 짝꿍","크기 변화","주도권 역전"][S.twist])],
           W:[link(base,tw),{...link(tw,cat),flow:S.twist?go2(1.5,"sun",2):null}]};
       }}
    ]};
})();

const STORY=(()=>{
  const CARDS=[
    {tag:"기",name:"고양이 만남",icon:"heart",m:"acc",desc:"비 오는 골목에서 별이가 구름 고양이를 만나요."},
    {tag:"승",name:"안개 탑 길",icon:"search",m:"teal",desc:"바람 종을 찾으러 둘이 안개 탑으로 올라가요."},
    {tag:"전",name:"햇빛 위기",icon:"bolt",m:"bad",desc:"갑자기 해가 떠서 고양이가 주먹만 해져요!"},
    {tag:"결",name:"우산 귀환",icon:"star",m:"green",desc:"별이가 유리 우산 그늘로 구해 마을로 돌아와요."}
  ];
  const SLOTS=["기 (열기)","승 (펼치기)","전 (꺾기)","결 (맺기)"];
  const SEQS=[[0,1,2,3],[2,0,1,3],[3,0,1,2]];
  const SEQ_INFO=[
    ["시간순","사건이 일어난 차례대로 흐르므로 누구나 편안하게 따라와요."],
    ["위기 먼저","“왜 저렇게 작아졌지?” 하고 첫 장면부터 궁금증을 끌어올려요."],
    ["결말 먼저","행복한 끝을 먼저 보여 준 뒤, 거기까지 간 과정을 풀어내요."]
  ];
  const splitCuts=(tot,pace)=>{
    const w=pace?[0.1,0.35,0.4,0.15]:[0.2,0.35,0.3,0.15];
    const c=[0,1,2].map(i=>Math.max(1,Math.round(tot*w[i])));
    c.push(Math.max(1,tot-c[0]-c[1]-c[2]));
    return c;
  };
  const okCount=ord=>ord.filter((v,i)=>v===i).length;

  return {id:"story",title:"이야기 뼈대",sub:"사건을 기승전결로 쌓고 순서를 바꿔 보며 긴장을 만들어요.",legend:EX,
    key:"기승전결 갈등 복선 반전 사건 순서 에피소드 컷 수",
    init:()=>({step:0,wall:2,order:[2,0,3,1],sel:-1,tap:-1,seqMode:0,clue:1,viewAt:1,epEv:1,totCuts:40,pace:0}),
    enter:S=>{ S.sel=-1; },
    changed:(S,k)=>{
      if(k==="tap"){
        if(S.sel<0) S.sel=S.tap;
        else if(S.sel===S.tap) S.sel=-1;
        else{ const o=[...S.order]; [o[S.sel],o[S.tap]]=[o[S.tap],o[S.sel]]; S.order=o; S.sel=-1; }
      }
    },
    acts:{
      mvL:S=>{ if(S.sel>0){ const o=[...S.order]; [o[S.sel-1],o[S.sel]]=[o[S.sel],o[S.sel-1]]; S.order=o; S.sel--; } },
      mvR:S=>{ if(S.sel>=0&&S.sel<3){ const o=[...S.order]; [o[S.sel+1],o[S.sel]]=[o[S.sel],o[S.sel+1]]; S.order=o; S.sel++; } },
      shuffle:S=>{ S.order=[2,0,3,1]; S.sel=-1; },
      solve:S=>{ S.order=[0,1,2,3]; S.sel=-1; }
    },
    goals:[["시작·중간·끝의 역할",0],["바라는 것과 막는 것",1],["기승전결 직접 놓기",2],["순서 바꾸기와 복선",3],["한 화 설계와 컷 수 셈",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["구조","3토막",0],["흐름","시작→중간→끝",1]];
      if(s===1) return [["갈등 세기",["없음","약함","강함"][S.wall],1]];
      if(s===2) return [["맞힌 자리",`${okCount(S.order)} / 4`,1],["고른 칸",S.sel<0?"없음":SLOTS[S.sel].slice(0,1),0]];
      if(s===3) return [["첫 장면",CARDS[SEQS[S.seqMode][0]].tag+" · "+CARDS[SEQS[S.seqMode][0]].name,1]];
      if(s===4) return [["복선",S.clue?"심어 둠":"없음",0],["독자 반응",S.viewAt?(S.clue?"아, 그래서!":"갑자기?"):"기대감",1]];
      if(s===5) return [["한 화 사건",S.epEv+"개",0],["읽기 호흡",["심심함","딱 좋음","빠듯함","급함","과밀"][S.epEv],1]];
      const c=splitCuts(S.totCuts,S.pace);
      return [["전체 분량",`${S.totCuts}컷 (약 ${Math.round(S.totCuts/5)}쪽)`,0],["절정(전)",c[2]+"컷",1]];
    },
    steps:[
      {n:"세 토막",k:"개념",h:"이야기는 시작·중간·끝으로 흘러요",
       b:`<p>이야기는 <b>시작</b>에서 평범한 날이 깨지고, <b>중간</b>에서 부딪히며 커지고, <b>끝</b>에서 바뀐 모습으로 닫혀요.</p><p>세 토막이 계단처럼 올라가야 독자가 끝까지 따라와요.</p>`,
       r:`중간만 길면 지루하고, 끝이 허전하면 찜찜해요. 짧은 4컷 만화에도 이 세 토막이 다 들어 있어요.`,
       scene:()=>{
         const b0=part("toon1Board","st0",-210,0,{mode:"card",m:"acc",tag:"시작",caption:"만남",z:0}),
               b1=part("toon1Board","st1",0,0,{mode:"card",m:"sun",tag:"중간",caption:"위기",z:20}),
               b2=part("toon1Board","st2",210,0,{mode:"card",m:"green",tag:"끝",caption:"해결",z:40});
         return {B:[b0,b1,b2],L:[under(b0,"일상이 깨짐"),above(b1,"문제가 커짐",{tone:"sun"}),under(b2,"바뀐 모습")],
           W:[{...link(b0,b1,{z:12}),flow:go2(1.6,"sun",1)},{...link(b1,b2,{z:30}),flow:go2(1.6,"green",1)}]};
       }},
      {n:"갈등",k:"직접 해보기",h:"바라는 것을 막는 벽이 이야기의 힘이에요",
       b:`<p>별이는 구름 고양이를 하늘마루로 데려가고 싶어요. 목표를 가로막는 부딪힘을 <b>갈등</b>이라고 해요.</p>`,
       c:S=>ctl(picks("가로막는 벽의 세기","wall",["벽 없음","작은 비구름","강한 햇빛(축소)"],S.wall))+
         `<p>${["아무 방해도 없으면 두 컷 만에 끝나서 이야기가 심심해요.","작은 방해가 생겼지만 금방 넘어갈 수 있어 긴장이 약해요.","규칙과 부딪히는 큰 벽이에요! 별이가 어떻게 해낼지 궁금해져요."][S.wall]}</p>`,
       r:`갈등은 꼭 싸움이 아니에요. 시간 제한, 오해, 주인공의 두려움도 훌륭한 벽이 돼요.`,
       scene:S=>{
         const ch=part("toon1Chara","byul",-230,0,{kind:"star",hat:1,scarf:1,mood:["smile","shy","surprise"][S.wall]}),
               ob=S.wall===0?part("pad","obs",0,0,{w:76,d:66,h:8,m:"off"}):S.wall===1?part("pack","obs",0,0,{w:64,d:54,h:46,m:"sun",text:"비"}):part("tower","obs",0,0,{w:76,d:68,h:132,m:"bad",icon:"bolt"}),
               gl=part("toon1Board","goal",230,0,{mode:"card",m:"green",tag:"목표",icon:"star"});
         return {B:[ch,ob,gl],L:[under(ch,"별이의 바람"),above(ob,["벽 없음","작은 벽","큰 갈등"][S.wall],{tone:["mute","sun","bad"][S.wall]}),under(gl,"하늘마루 귀환")],
           W:[{...link(ch,ob),flow:go2(1.6,S.wall===2?"bad":"sun",1)},{...link(ob,gl),tone:S.wall===2?"cut":"road"}]};
       }},
      {n:"기승전결",k:"직접 해보기",h:"사건 카드를 기승전결 자리에 놓아 봐요",
       b:`<p>그림 속 카드나 아래 단추로 <b>두 자리를 바꿔</b> 기→승→전→결 순서로 놓아 보세요.</p>`,
       c:S=>{
         const ok=okCount(S.order);
         const pickBtns=`<div class="lb">카드 골라 자리 바꾸기</div><div class="picks">${S.order.map((cid,pos)=>`<button type="button" data-set="tap" data-val="${pos}" aria-pressed="${S.sel===pos}">${pos+1}. ${CARDS[cid].name}</button>`).join("")}</div>`;
         const tools=`<div class="picks" style="margin-top:8px">${S.sel>=0?`<button type="button" data-act="mvL">← 왼쪽</button><button type="button" data-act="mvR">오른쪽 →</button>`:""}<button type="button" data-act="solve">정답 보기</button><button type="button" data-act="shuffle">섞기</button></div>`;
         return ctl(pickBtns+tools)+
           `<p>${ok===4?"<b>기→승→전→결 완성!</b> 위기(전)에서 긴장이 가장 높아지고 우산으로 닫혀요.":S.sel>=0?`‘${CARDS[S.order[S.sel]].name}’을 골랐어요. 바꿀 카드를 눌러 보세요.`:`4장 중 <b>${ok}장</b>이 제자리에 있어요.`}</p>`;
       },
       r:`기(열기)→승(펼치기)→전(꺾기)→결(맺기)은 짧은 만화부터 연재 한 화까지 두루 써요.`,
       scene:S=>{
         const xs=[-255,-85,85,255], pads=[], cards=[], L=[];
         xs.forEach((x,pos)=>{
           const cid=S.order[pos], c=CARDS[cid], right=cid===pos, picked=S.sel===pos;
           const pd=part("pad","slot"+pos,x,0,{w:102,d:62,h:10,m:right?"green":"pad"});
           const cd=part("toon1Board","ev"+cid,x,0,{z:picked?34:10,w:82,d:24,h:100,mode:"card",m:picked?"sun":right?c.m:"card",tag:String(pos+1),caption:c.name,cfs:13,hit:["tap",pos]});
           pads.push(pd); cards.push(cd);
           L.push(pos%2===0?under(pd,SLOTS[pos],{tone:right?"ok":"mute"}):above(cd,SLOTS[pos],{tone:picked?"sun":right?"ok":"mute"}));
         });
         return {B:[...pads,...cards],L,V:[[0,0,155]]};
       }},
      {n:"순서 바꾸기",k:"직접 해보기",h:"일어난 순서와 보여 주는 순서는 달라요",
       b:`<p>시간대로 보여 줄 수도 있지만, <b>위기 장면부터 먼저</b> 꺼내면 독자가 “왜 저렇게 됐지?” 하고 궁금해해요.</p>`,
       c:S=>ctl(picks("보여 주는 순서","seqMode",SEQ_INFO.map(x=>x[0]),S.seqMode))+`<p>${SEQ_INFO[S.seqMode][1]}</p>`,
       r:`시간순을 바꾸는 구성을 역순 구성이나 플래시백이라고 해요. 독자가 헷갈리지 않게 시간 표시를 남겨요.`,
       scene:S=>{
         const ord=SEQS[S.seqMode], xs=[-255,-85,85,255], B=[], L=[];
         ord.forEach((cid,pos)=>{
           const c=CARDS[cid], z=[0,16,38,10][cid];
           const cd=part("toon1Board","ev"+cid,xs[pos],0,{z,w:80,d:24,h:98,mode:"card",m:c.m,tag:c.tag,caption:c.name,cfs:13});
           B.push(cd);
           L.push(pos%2===0?under(cd,`${pos+1}번째`,{tone:pos===0?"sun":"mute"}):above(cd,`${pos+1}번째`,{tone:"mute"}));
         });
         const W=[0,1,2].map(i=>({...link(B[i],B[i+1],{z:12}),flow:go2(1.5,"sun",1)}));
         return {B,L,W,V:[[0,0,155]]};
       }},
      {n:"복선",k:"직접 해보기",h:"반전은 앞장면에 몰래 심어 둬요",
       b:`<p>결말에 유리 우산이 갑자기 나오면 억지 같아요. 앞에 <b>복선</b>을 심어 두면 “아, 그래서!” 하고 감탄해요.</p>`,
       c:S=>ctl(picks("1화 우산 힌트","clue",["없음","슬쩍 비춤"],S.clue)+GAP+picks("보는 시점","viewAt",["앞장면 (1화)","결말 (회수)"],S.viewAt))+
         `<p>${S.viewAt?(S.clue?"1화의 유리 우산이 여기서 쓰여요! <b>납득하는 반전</b>이에요.":"없던 우산이 갑자기 나와 “어디서 났지?” 하고 어색해요."):(S.clue?"별이 손에 유리 우산을 슬쩍 그려 뒀어요.":"단서 없이 넘어가요. 결말을 눌러 비교해 보세요.")}</p>`,
       r:`복선은 자연스럽게 숨겼다가 결정적인 순간에 꺼내야 재미가 살아요.`,
       scene:S=>{
         const b1=part("toon1Board","sc1",-210,0,{mode:"card",m:S.viewAt===0?"sun":"acc",tag:"1화",caption:S.clue?"우산 힌트":"평범함"}),
               ch=part("toon1Chara","byul",0,0,{kind:"star",hat:1,scarf:1,umbrella:S.clue||S.viewAt===1?1:0,mood:S.viewAt&&!S.clue?"surprise":"proud"}),
               b2=part("toon1Board","sc2",210,0,{mode:"card",m:S.viewAt===1?(S.clue?"green":"bad"):"steel",st:S.viewAt===1&&!S.clue?"bad":"ok",tag:"결말",caption:"우산 구출"});
         const A=S.clue?[{id:"hint",from:"sc1",to:"sc2",w:.28}]:[];
         return {B:[b1,ch,b2],A,L:[under(b1,S.clue?"복선 심기":"힌트 없음",{tone:S.clue?"ok":"mute"}),above(ch,S.clue||S.viewAt?"유리 우산":"우산 없음",{tone:"sun"}),under(b2,S.viewAt?(S.clue?"자연스러운 반전":"갑작스러운 전개"):"결말 예정",{tone:S.viewAt&&!S.clue?"bad":"ok"})],
           W:[link(b1,ch),link(ch,b2)]};
       }},
      {n:"한 화 목표",k:"직접 해보기",h:"한 화에는 큰 사건 하나만 담아요",
       b:`<p>한 화(16쪽)에 사건을 너무 많이 넣으면 다 급하게 지나가고, 없으면 다음 화가 안 궁금해요. <b>한 화에 큰 사건 하나</b>가 알맞아요.</p>`,
       c:S=>ctl(range("한 화에 넣을 사건 수","epEv",S.epEv,0,4,1,S.epEv+"개","0개","4개"))+
         `<p>${["아무 일도 안 일어나 독자가 다음 화를 누를 이유가 없어요.","<b>딱 좋아요!</b> 사건 하나에 감정과 여운을 충분히 담을 수 있어요.","약간 빠듯하지만 작은 부사건 하나 정도는 곁들일 수 있어요.","설명이 몰려 인물 감정을 보여 줄 틈이 줄어들어요.","사건이 줄줄이 스쳐 지나가 요약본처럼 읽혀요."][S.epEv]}</p>`,
       r:`연재 만화는 한 화 끝에 다음 화가 궁금한 작은 물음표를 남겨 두는 경우가 많아요.`,
       scene:S=>{
         const base=part("pad","ep",0,0,{w:360,d:120,h:12,m:S.epEv===1?"green":S.epEv>2?"bad":"pad"});
         const cards=seq(S.epEv,i=>part("toon1Board","epc"+i,-(S.epEv-1)*42+i*84,0,{z:12,w:Math.min(76,300/Math.max(1,S.epEv)-8),d:22,h:92,mode:"card",m:S.epEv>2?"bad":S.epEv===1?"sun":"acc",tag:String(i+1),icon:["star","bolt","bell","heart"][i]}));
         return {B:[base,...cards],L:[under(base,"한 화 그릇 (16쪽)"),{id:"st",x:0,y:0,z:110,dy:-26,text:S.epEv===0?"텅 비었어요":S.epEv===1?"여유롭고 선명해요":S.epEv===2?"조금 빠듯해요":"너무 빽빽해요!",tone:S.epEv===1?"ok":S.epEv>2?"bad":"sun"}],V:[[0,0,150]]};
       }},
      {n:"컷 수 셈",k:"직접 해보기",h:"뼈대 비율로 컷 수를 어림해 봐요",legend:SIM,
       b:`<p>전체 컷 수를 기·승·전·결 비율로 나눠 봐요. 보통 <b>승과 전</b>에 가장 많은 컷을 써요.</p>`,
       c:S=>{
         const c=splitCuts(S.totCuts,S.pace);
         return ctl(range("전체 컷 수","totCuts",S.totCuts,16,80,4,S.totCuts+"컷","16컷","80컷")+GAP+picks("배분","pace",["표준 (20·35·30·15)","빠른 도입 (10·35·40·15)"],S.pace))+
           `<p>기 <b>${c[0]}</b> · 승 <b>${c[1]}</b> · 전 <b>${c[2]}</b> · 결 <b>${c[3]}컷</b>(약 ${Math.round(S.totCuts/5)}쪽). ${S.pace?"도입을 줄이고 절정에 힘을 실어요.":"안정적으로 쌓아 가는 배분이에요."}</p>`;
       },
       r:`미리 컷 수를 잡아 두면 도입부만 길다 결말이 급해지는 실수를 줄여요.`,
       scene:S=>{
         const c=splitCuts(S.totCuts,S.pace), nm=["기","승","전","결"], ms=["acc","teal","sun","green"];
         const B=c.map((v,i)=>part("bar","cb"+i,-210+i*140,0,{w:68,d:62,h:Math.max(16,v*5.2),m:ms[i],grow:1}));
         return {B,L:B.map((b,i)=>i%2===0?under(b,`${nm[i]} ${c[i]}컷`,{tone:"mute"}):above(b,`${nm[i]} ${c[i]}컷`,{tone:i===2?"sun":""})),V:[[0,0,190]]};
       }}
    ]};
})();

const CHARA=(()=>{
  const SILS=[
    {name:"별이",kind:"star",hat:1,scarf:1,bag:0,cape:0,m:"acc",why:"뾰족한 별 모자와 날리는 목도리 윤곽이 바로 별이에요!"},
    {name:"구름 고양이",kind:"cat",m:"sun",why:"뾰족한 두 귀와 몽실몽실한 꼬리가 구름 고양이의 특징이에요!"},
    {name:"우체부 도윤",kind:"side",hat:0,scarf:0,bag:1,cape:1,m:"teal",why:"넓게 퍼진 망토와 옆 가방 윤곽이 바람 우체부 도윤이에요!"}
  ];
  const MOODS=[
    ["smile","미소","눈이 동그랗고 입꼬리가 부드럽게 올라가 편안해 보여요."],
    ["surprise","놀람","눈썹이 치솟고 눈과 입이 커져 깜짝 놀란 순간이 전해져요."],
    ["sad","슬픔","눈썹 끝이 처지고 입이 내려가며 눈물 한 방울이 마음을 보여 줘요."],
    ["angry","화남","눈썹이 안쪽으로 꺾여 날카로운 긴장감이 생겨요."],
    ["shy","부끄럼","눈이 휘어지고 볼이 붉어져 수줍은 기분이 드러나요."],
    ["proud","뿌듯함","반달 눈과 활짝 열린 입으로 자신감이 느껴져요."]
  ];
  const PALS=[
    {name:"바다빛",coat:"teal",sub:"sun",sw:["#4a9f9b","#ffffff","#eeb04a"],txt:"시원한 청록(70%)에 흰색(25%)을 받치고, 노란 목도리(5%)로 시선을 모아요."},
    {name:"숲빛",coat:"green",sub:"bad",sw:["#55a66d","#f2dfb9","#e08573"],txt:"차분한 초록(70%)과 크림색(25%)에 따뜻한 주황(5%)으로 활기를 줘요."},
    {name:"밤하늘",coat:"acc",sub:"sun",sw:["#7a45b8","#35445f","#f8d493"],txt:"신비로운 보라(70%)와 남색(25%) 속에 별빛 노랑(5%)이 또렷하게 빛나요."}
  ];
  return {id:"chara",title:"캐릭터 설정",sub:"마음속 약점부터 실루엣, 등신 비율, 표정과 색까지 한 장에 정리해요.",legend:EX,
    key:"캐릭터 설정 욕망 약점 실루엣 등신 비율 표정 배색 설정표",
    init:()=>({step:0,hat:1,scarf:1,bag:1,umb:0,silT:0,silG:-1,headR:4,mood:0,pal:2,who:0}),
    enter:S=>{ S.silG=-1; },
    acts:{
      tHat:S=>{ S.hat=S.hat?0:1; }, tScarf:S=>{ S.scarf=S.scarf?0:1; },
      tBag:S=>{ S.bag=S.bag?0:1; }, tUmb:S=>{ S.umb=S.umb?0:1; },
      nextSil:S=>{ S.silT=(S.silT+1)%3; S.silG=-1; }
    },
    goals:[["바라는 것과 약점",0],["겉모습 세 특징과 실루엣",1],["머리 크기 비율 조절",3],["표정과 색 정하기",4],["설정 한 장에 정리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바라는 것","마을 지키기",0],["약점","높은 곳 무서움",1]];
      if(s===1){ const n=S.hat+S.scarf+S.bag+S.umb; return [["고른 특징",n+"개",1],["추천 개수","3개 안팎",0]]; }
      if(s===2) return [["실루엣 문제",`${S.silT+1} / 3`,0],["결과",S.silG<0?"고르는 중":S.silG===S.silT?"정답!":"다시 봐요",1]];
      if(s===3) return [["비율",S.headR+"등신",1],["머리 비중",Math.round(100/S.headR)+"%",0]];
      if(s===4) return [["표정",MOODS[S.mood][1],1]];
      if(s===5) return [["배색",PALS[S.pal].name,1],["비율","70 : 25 : 5",0]];
      return [["설정표",S.who?"구름 고양이":"주인공 별이",1]];
    },
    steps:[
      {n:"마음",k:"개념",h:"바라는 것과 약점이 캐릭터를 움직여요",
       b:`<p>완벽한 주인공은 이야기가 생기지 않아요. <b>간절히 바라는 것</b>과 그걸 막는 <b>약점</b>이 부딪힐 때 살아 있는 인물이 돼요.</p><p>별이는 하늘마루를 지키고 싶지만, 높은 곳을 무서워해요.</p>`,
       r:`구름 고양이도 “비엔 강하지만 햇볕에 약하다”처럼 장점과 약점을 짝지으면 행동이 자연스러워져요.`,
       scene:()=>{
         const w=part("toon1Board","want",-215,0,{mode:"card",m:"sun",tag:"바람",caption:"종 찾기"}),
               ch=part("toon1Chara","byul",0,0,{kind:"star",hat:1,scarf:1,m:"acc"}),
               wk=part("toon1Board","weak",215,0,{mode:"card",m:"bad",tag:"약점",caption:"고소공포"});
         return {B:[w,ch,wk],L:[under(w,"앞으로 미는 힘"),above(ch,"주인공 별이",{tone:"sun"}),under(wk,"발목 잡는 약점",{tone:"bad"})],
           W:[{...link(w,ch),flow:go2(1.5,"sun",1)},{...link(wk,ch),flow:go2(1.5,"bad",1)}]};
       }},
      {n:"세 특징",k:"직접 해보기",h:"겉모습 특징은 세 가지만 뚜렷하게",
       b:`<p>장식을 열 개나 달면 매 컷 그리기 힘들고 기억도 안 나요. 누구나 떠올릴 <b>겉모습 특징 3가지</b>만 골라 보세요.</p>`,
       c:S=>{
         const n=S.hat+S.scarf+S.bag+S.umb;
         const btn=(a,t,on)=>`<button type="button" data-act="${a}" aria-pressed="${on}">${t}</button>`;
         return ctl(`<div class="lb">소품 켜고 끄기</div><div class="picks">${btn("tHat","별 모자",!!S.hat)+btn("tScarf","노란 목도리",!!S.scarf)+btn("tBag","가죽 가방",!!S.bag)+btn("tUmb","유리 우산",!!S.umb)}</div>`)+
           `<p>지금 <b>${n}개</b>예요. ${n===0?"특징이 없으면 배경 속 사람과 섞여 보여요.":n<3?"좋아요! 한두 가지만 더 얹으면 실루엣이 더 또렷해져요.":n===3?"<b>딱 좋아요!</b> 기억에 남으면서도 여러 번 그리기 편해요.":"4개는 조금 바빠요. 컷마다 빼먹지 않고 그리기 힘들어져요."}</p>`;
       },
       r:`만화에서는 같은 인물을 수백 번 그려요. 기억에 남으면서도 빨리 그릴 수 있는 단순함이 힘이에요.`,
       scene:S=>{
         const n=S.hat+S.scarf+S.bag+S.umb;
         const ch=part("toon1Chara","byul",-110,0,{kind:"star",w:84,d:84,h:152,hat:S.hat,scarf:S.scarf,bag:S.bag,umbrella:S.umb,m:"acc"}),
               b1=part("bar","mem",100,0,{w:62,d:58,h:Math.max(16,[20,65,115,150,155][n]),m:n===3?"green":"sun",grow:1}),
               b2=part("bar","eff",230,0,{w:62,d:58,h:Math.max(16,[18,45,75,105,165][n]),m:n>3?"bad":"steel",grow:1});
         return {B:[ch,b1,b2],L:[under(ch,`특징 ${n}개`),above(b1,"기억에 남음",{tone:n===3?"ok":"sun"}),under(b2,"그리는 수고",{tone:n>3?"bad":"mute"})],V:[[0,0,180]]};
       }},
      {n:"실루엣",k:"직접 해보기",h:"까만 그림자만 보고도 알아볼까요?",
       b:`<p>캐릭터를 까맣게 칠한 <b>실루엣</b>만 봐도 누구인지 구별되면 좋은 디자인이에요. 그림자가 누구인지 맞혀 보세요.</p>`,
       c:S=>{
         const t=SILS[S.silT], right=S.silG===S.silT;
         return ctl(picks("이 그림자는 누구일까요?","silG",SILS.map(x=>x.name),S.silG)+GAP+act("nextSil","다른 그림자 보기",1))+
           `<p>${S.silG<0?"겉윤곽(모자, 귀, 망토)을 보고 골라 보세요.":right?`<b>맞아요!</b> ${t.why}`:"다시 윤곽을 살펴보세요. 머리 위와 어깨 모양에 힌트가 있어요."}</p>`;
       },
       r:`등장인물이 여럿일 때는 키, 머리 모양, 소품 윤곽을 서로 다르게 잡아야 멀리서 그려도 헷갈리지 않아요.`,
       scene:S=>{
         const t=SILS[S.silT], right=S.silG===S.silT;
         const stage=part("pad","sp",0,0,{w:190,d:150,h:12,m:right?"sun":"pad"}),
               ch=part("toon1Chara","silc",0,0,{z:12,w:92,d:92,h:158,kind:t.kind,hat:t.hat,scarf:t.scarf,bag:t.bag,cape:t.cape,m:t.m,sil:right?0:1});
         return {B:[stage,ch],L:[above(ch,right?t.name:"누구일까요?",{tone:right?"ok":"sun"}),under(stage,right?"색이 켜졌어요!":"까만 실루엣 점검")],V:[[0,0,190]]};
       }},
      {n:"등신 비율",k:"직접 해보기",h:"머리 크기가 분위기와 나이를 바꿔요",legend:SIM,
       b:`<p>전체 키가 머리 높이의 몇 배인지를 <b>등신</b>이라고 해요. 슬라이더로 별이의 등신을 바꿔 보세요.</p>`,
       c:S=>{
         const pctH=Math.round(100/S.headR);
         return ctl(range("머리 크기 비율","headR",S.headR,2,7,1,S.headR+"등신","2등신","7등신"))+
           `<p>머리가 전체 키의 약 <b>${pctH}%</b>예요. ${S.headR<=3?"머리가 커서 귀엽고 동글동글한 개그·아동물 분위기예요.":S.headR<=5?"친근한 소년·소녀 느낌으로 모험과 일상 만화에 자주 써요.":"팔다리가 길어져 진지한 이야기나 어른 인물에 어울려요."}</p>`;
       },
       r:`한 작품 안에서도 평소엔 4~5등신으로 그리다가, 웃긴 장면에서만 잠깐 2등신으로 줄이는 연출을 자주 써요.`,
       scene:S=>{
         const ch=part("toon1Chara","byul",-100,0,{kind:"star",w:84,d:84,h:162,headRatio:S.headR,hat:0,scarf:1,m:"acc"});
         const unit=Math.round(150/S.headR);
         const blocks=seq(S.headR,i=>part("pack","hd"+i,140,0,{z:i*unit,w:46,d:42,h:Math.max(12,unit-2),m:i===S.headR-1?"sun":"white",text:i===S.headR-1?"머리":String(S.headR-i),fs:12}));
         return {B:[ch,...blocks],L:[under(ch,`${S.headR}등신`),above(blocks.at(-1),`머리 ${Math.round(100/S.headR)}%`,{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"표정 목록",k:"직접 해보기",h:"눈썹과 입만 바꿔도 감정이 달라져요",
       b:`<p>작품을 그리기 전에 자주 쓸 <b>표정 목록</b>을 미리 그려 둬요. 같은 얼굴도 눈썹과 입 모양이 감정을 결정해요.</p>`,
       c:S=>ctl(picks("별이의 표정","mood",MOODS.map(m=>m[1]),S.mood))+`<p>${MOODS[S.mood][2]}</p>`,
       r:`표정을 조금 크게 과장할수록 작은 컷이나 휴대폰 화면에서도 감정이 한눈에 읽혀요.`,
       scene:S=>{
         const ch=part("toon1Chara","face",-115,0,{kind:"star",w:104,d:104,h:156,headRatio:2.2,mood:MOODS[S.mood][0],scarf:1,m:"acc"}),
               bb=part("toon1Bubble","say",135,0,{style:S.mood===1||S.mood===3?"shout":S.mood===4?"think":"talk",m:["white","sun","white","bad","white","sun"][S.mood],txt:["반가워!","헉?!","흑...","안 돼!","에헤헤","해냈어!"][S.mood]});
         return {B:[ch,bb],L:[under(ch,"표정: "+MOODS[S.mood][1]),above(bb,"대사도 같이 달라져요",{tone:"sun"})],W:[link(ch,bb)]};
       }},
      {n:"옷과 색",k:"직접 해보기",h:"색은 세 가지로 묶어야 눈에 들어와요",
       b:`<p>색이 너무 많으면 시선이 흩어져요. 넓은 <b>바탕색(70%)</b>, <b>보조색(25%)</b>, 눈을 끄는 <b>강조색(5%)</b> 셋으로 묶어요.</p>`,
       c:S=>ctl(picks("별이 배색 고르기","pal",PALS.map(p=>p.name),S.pal))+`<p>${PALS[S.pal].txt}</p>`,
       r:`주인공이 배경에 묻히지 않도록 강조색은 배경에 잘 안 쓰는 색으로 골라요. 자세한 배색은 3장 채색에서 배워요.`,
       scene:S=>{
         const p=PALS[S.pal], ch=part("toon1Chara","byul",-175,0,{kind:"star",w:82,d:82,h:150,hat:1,scarf:1,coat:p.coat,subCol:p.sub});
         const b0=part("bar","p0",20,0,{w:64,d:58,h:126,m:p.coat,grow:1}),
               b1=part("bar","p1",145,0,{w:64,d:58,h:52,m:S.pal===2?"navy":S.pal===1?"card":"white",grow:1}),
               b2=part("bar","p2",260,0,{w:64,d:58,h:22,m:p.sub,grow:1});
         return {B:[ch,b0,b1,b2],L:[under(ch,p.name+" 차림"),above(b0,"바탕 70%",{tone:"sun"}),under(b1,"보조 25%"),above(b2,"강조 5%")],V:[[0,0,175]]};
       }},
      {n:"설정 한 장",k:"직접 해보기",h:"캐릭터 설정을 한 장에 모아 둬요",
       b:`<p>긴 작품에서 인물이 흔들리지 않게 핵심을 <b>설정표</b> 한 장에 모아 둬요.</p>`,
       c:S=>{
         const rows=S.who===0
           ?[["목표·약점","바람 종 · 고소공포"],["3특징","별 모자·목도리·가방"],["비율·색","4등신 · 보라+노랑"]]
           :[["목표·약점","귀환 · 햇볕에 축소"],["3특징","뾰족 귀·꼬리·방울"],["비율·색","2등신 · 흰색+노랑"]];
         return ctl(picks("누구의 설정표?","who",["주인공 별이","구름 고양이 뭉게"],S.who))+table(["항목","정리"],rows);
       },
       r:`여럿이 애니메이션을 만들 때 이 설정표가 기준이 돼요.`,
       scene:S=>{
         const ch=part("toon1Chara","who",-145,0,{kind:S.who?"cat":"star",w:84,d:84,h:146,hat:1,scarf:1,bag:1,m:S.who?"sun":"acc"}),
               sh=part("toon1Board","sht",115,0,{mode:"sheet",w:122,d:28,h:144,m:S.who?"sun":"acc",tag:S.who?"뭉게 설정표":"별이 설정표",icon:S.who?"heart":"star",swatches:S.who?["#ffffff","#dbe6f3","#eeb04a"]:["#7a45b8","#35445f","#f8d493"]});
         return {B:[ch,sh],L:[under(ch,S.who?"구름 고양이 뭉게":"주인공 별이"),above(sh,"한 장 설정표",{tone:"sun"})],W:[link(ch,sh)]};
       }}
    ]};
})();

const WORLD_=(()=>{
  const RULES=[
    ["① 비에 뭉침","비가 내리면 구름이 모여 고양이처럼 형태가 또렷해져요."],
    ["② 해에 흩어짐","강한 햇볕을 받으면 몸이 주먹만 하게 줄어들어 힘을 못 써요."],
    ["③ 유리 우산","투명한 유리 우산이 햇빛을 걸러 주어 구름 고양이를 지켜 줘요."]
  ];
  const TOWNS=[
    ["바람 항구 마을","언덕 위 풍차 탑과 바람 종, 유리 우산이 마을 곳곳에 보여요.","sky","globe","acc"],
    ["시계 톱니 도시","거대한 시계탑과 톱니바퀴 간판, 회중시계 소품이 어울려요.","clock","gear","card"],
    ["바닷속 유리 마을","둥근 유리 돔 건물과 물방울 가로등, 산호 열쇠가 무대를 설명해요.","sea","shield","teal"]
  ];
  const TIMES=[
    ["맑은 아침","#9fd4ff","#b7dca8",.25,"smile","기분 좋게 모험을 시작하는 밝고 산뜻한 색이에요."],
    ["노을 저녁","#f4a574","#a97e68",.72,"shy","시간이 얼마 남지 않은 아쉬움과 따뜻한 여운을 줘요."],
    ["비 오는 밤","#364b74","#495568",.92,"surprise","차갑고 어두운 색이 비밀과 긴장감을 키워 줘요."]
  ];
  const NMA=["하늘","구름","바람"], NMB=["마루","나루","고개"];
  const NMDESC=["높고 탁 트인 언덕 마을 느낌이에요.","배와 바람이 드나드는 항구 느낌이에요.","구름을 넘어가는 높은 길목 느낌이에요."];

  return {id:"world",title:"세계 꾸미기",sub:"시간·장소와 규칙 세 가지로 별이가 사는 하늘마루를 설계해요.",legend:EX,
    key:"세계관 배경 시간 장소 규칙 소품 색 분위기 지명 이름",
    init:()=>({step:0,rule:0,weather:0,town:0,tod:0,intro:1,nmA:0,nmB:0}),
    goals:[["시간과 장소 정하기",0],["세계 규칙 세 가지만",1],["규칙이 갈등을 만들 때",2],["소품·건물과 색 분위기",3],["자연스럽게 안내하고 이름 짓기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["장소","하늘마루",0],["시간","오후 4시",1]];
      if(s===1) return [["핵심 규칙","3가지",0],["선택",RULES[S.rule][0],1]];
      if(s===2) return [["날씨",["보슬비","흐림","맑은 정오"][S.weather],0],["고양이 크기",["크고 활발","보통","주먹 크기!"][S.weather],1]];
      if(s===3) return [["무대",TOWNS[S.town][0],1]];
      if(s===4) return [["시간대",TIMES[S.tod][0],1],["분위기",["산뜻함","여운","긴장감"][S.tod],0]];
      if(s===5) return [["전달 방식",S.intro?"장면으로 체험":"긴 설명문",1]];
      return [["지어낸 마을 이름",NMA[S.nmA]+NMB[S.nmB],1]];
    },
    steps:[
      {n:"때와 곳",k:"개념",h:"시간과 장소를 정하면 무대가 열려요",
       b:`<p>인물이 살아가는 무대를 <b>세계관</b>이라고 해요. “언제, 어디인가?” 두 가지만 정해도 옷차림과 도구가 자연스럽게 떠올라요.</p><p>별이의 무대는 오후 4시면 비가 오는 항구 마을 <b>하늘마루</b>예요.</p>`,
       r:`현실과 닮은 동네여도 좋아요. “오후 4시마다 비가 온다”처럼 작은 차이 하나면 특별한 무대가 돼요.`,
       scene:()=>{
         const tw=part("tower","tw",-215,0,{m:"white",h:126,icon:"globe"}),
               mp=part("toon1Board","mp",0,0,{mode:"map",w:106,h:118,skyCol:"#8fc4f0",groundCol:"#b7dca8",tag:"하늘마루"}),
               cl=part("clock","cl",215,0,{t:.33});
         return {B:[tw,mp,cl],L:[under(tw,"안개 탑 (장소)"),above(mp,"무대: 하늘마루",{tone:"sun"}),under(cl,"오후 4시 (시간)")],
           W:[link(tw,mp),link(mp,cl)]};
       }},
      {n:"규칙 셋",k:"직접 해보기",h:"세계의 규칙은 세 가지만 정해요",
       b:`<p>규칙이 너무 많으면 작가도 헷갈리고 독자도 지쳐요. 이야기에 꼭 쓰이는 <b>핵심 규칙 3가지</b>만 또렷하게 세워요.</p>`,
       c:S=>ctl(picks("핵심 규칙 살펴보기","rule",RULES.map(r=>r[0]),S.rule))+`<p>${RULES[S.rule][1]}</p>`,
       r:`한번 세운 규칙은 끝까지 지켜야 해요. 위기 순간에 갑자기 규칙을 깨면 독자가 실망해요.`,
       scene:S=>{
         const xs=[-210,0,210], B=RULES.map((r,i)=>part("toon1Board","rl"+i,xs[i],0,{z:i===S.rule?26:0,mode:"card",m:i===S.rule?"sun":"acc",tag:`규칙 ${i+1}`,icon:["heart","bolt","shield"][i]}));
         return {B,L:[under(B[0],"비 오면 뭉침",{tone:S.rule===0?"sun":"mute"}),above(B[1],"해 뜨면 흩어짐",{tone:S.rule===1?"sun":"mute"}),under(B[2],"우산이 빛 차단",{tone:S.rule===2?"sun":"mute"})],V:[[0,0,155]]};
       }},
      {n:"규칙과 벽",k:"직접 해보기",h:"좋은 규칙은 주인공을 곤란하게 해요",
       b:`<p>세계 규칙이 주인공을 돕기만 하면 긴장이 없어요. <b>규칙이 앞을 막을 때</b> 멋진 위기가 생겨요.</p>`,
       c:S=>ctl(picks("하늘 날씨 바꾸기","weather",["보슬비","구름 낌","맑은 정오"],S.weather))+
         `<p>${["비가 내려 구름 고양이가 커지고 씩씩해요. 아직은 평온한 시간이에요.","구름이 걷히기 시작해요. 곧 해가 뜰 것 같아 슬슬 긴장돼요.","<b>규칙 ② 발동!</b> 정오 햇볕에 고양이가 작아져 별이가 우산을 펼쳐야 해요."][S.weather]}</p>`,
       r:`마법이나 기술 규칙을 정할 땐 “무엇을 할 수 있나?”보다 “무엇을 못 하나(한계)”를 먼저 적어요.`,
       scene:S=>{
         const cat=part("toon1Chara","cat",-205,0,{kind:"cat",m:"sun",h:[118,92,62][S.weather],mood:["smile","smile","sad"][S.weather]}),
               sky=part("toon1Board","sky",0,0,{mode:"map",skyCol:["#5f82ab","#9ab0c7","#f8d46e"][S.weather],groundCol:"#c9c2a4",tag:["비","흐림","정오"][S.weather]}),
               ch=part("toon1Chara","byul",205,0,{kind:"star",hat:1,scarf:1,umbrella:S.weather===2?1:0,mood:["smile","shy","surprise"][S.weather]});
         return {B:[cat,sky,ch],L:[under(cat,["활발함","조금 작아짐","위기! 축소"][S.weather],{tone:S.weather===2?"bad":"ok"}),above(sky,"날씨 규칙",{tone:"sun"}),under(ch,S.weather===2?"우산으로 막기":"별이")],
           W:[{...link(sky,cat),flow:go2(1.5,S.weather===2?"bad":"sun",1)},link(sky,ch)]};
       }},
      {n:"소품·건물",k:"직접 해보기",h:"소품과 건물 모양이 세계를 설명해요",
       b:`<p>글로 “여기는 바람 마을이에요”라고 적지 않아도, <b>건물 모양과 작은 소품</b>이 그 세계를 한눈에 알려 줘요.</p>`,
       c:S=>ctl(picks("마을 성격 고르기","town",TOWNS.map(t=>t[0]),S.town))+`<p>${TOWNS[S.town][1]}</p>`,
       r:`가로등, 우편함, 컵 같은 일상 소품 몇 개만 그 세계답게 바꿔도 배경 전체가 살아나요.`,
       scene:S=>{
         const t=TOWNS[S.town],
               b1=part("tower","bld",-210,0,{m:t[4],icon:t[3],h:128}),
               b2=part("toon1Board","sc",0,0,{mode:"map",w:104,h:116,sceneType:t[2],skyCol:["#8fc4f0","#d4b78c","#4f9db8"][S.town],groundCol:["#a8d4b0","#8c7a62","#2d6b80"][S.town],tag:t[0].slice(0,5)}),
               b3=S.town===1?part("clock","pr",210,0,{t:.4}):part("safe","pr",210,0,{m:t[4],icon:["bell","gear","key"][S.town]});
         return {B:[b1,b2,b3],L:[under(b1,"대표 건물"),above(b2,"마을 풍경",{tone:"sun"}),under(b3,["바람 종","시계 소품","산호 열쇠"][S.town])],
           W:[link(b1,b2),link(b2,b3)]};
       }},
      {n:"색 분위기",k:"직접 해보기",h:"시간대와 날씨 색이 기분을 만들어요",
       b:`<p>같은 하늘마루 골목이라도 <b>배경의 주된 색</b>을 바꾸면 설레거나, 쓸쓸하거나, 긴장되는 분위기가 돼요.</p>`,
       c:S=>ctl(picks("장면의 시간대","tod",TIMES.map(t=>t[0]),S.tod))+`<p>${TIMES[S.tod][5]}</p>`,
       r:`장면마다 대표 색을 미리 정해 두는 그림을 컬러 스크립트라고 해요. 3장 채색에서 더 자세히 배워요.`,
       scene:S=>{
         const t=TIMES[S.tod],
               cl=part("clock","cl",-215,0,{t:t[3]}),
               mp=part("toon1Board","mood",0,0,{mode:"map",w:116,h:126,skyCol:t[1],groundCol:t[2],tag:t[0]}),
               ch=part("toon1Chara","byul",215,0,{kind:"star",hat:1,scarf:1,mood:t[4],m:"acc"});
         return {B:[cl,mp,ch],L:[under(cl,t[0]),above(mp,["밝고 산뜻","따뜻한 여운","차갑고 긴장"][S.tod],{tone:"sun"}),under(ch,"별이의 기분")],
           W:[link(cl,mp),link(mp,ch)]};
       }},
      {n:"데려오기",k:"직접 해보기",h:"낯선 세계는 설명 대신 체험으로 열어요",
       b:`<p>첫 쪽에 설정을 길게 적으면 독자가 지쳐요. <b>인물이 겪는 사건</b> 속에 규칙을 자연스럽게 녹여요.</p>`,
       c:S=>ctl(picks("규칙 알리기","intro",["긴 설명문 6줄","햇볕 피하는 장면"],S.intro))+
         `<p>${S.intro?"장면만 보고도 “아, 해를 싫어하는구나!” 하고 저절로 이해해요.":"글이 너무 길어 이야기가 시작되기도 전에 독자가 덮기 쉬워요."}</p>`,
       r:`독자가 낯선 세계에 익숙해지도록, 처음엔 마을 사정을 잘 모르는 손님 인물을 등장시키기도 해요.`,
       scene:S=>{
         const cr=part("crowd","rd",-215,0,{w:130,d:106,n:9,gray:S.intro?0:3});
         if(!S.intro){
           const bx=part("toon1Bubble","txt",35,0,{style:"box",w:140,h:112,lines:5,st:"bad"});
           return {B:[cr,bx],L:[under(cr,"지루한 독자",{tone:"bad"}),above(bx,"긴 설정 설명문",{tone:"bad"})],W:[{...link(cr,bx),tone:"cut"}]};
         }
         const cat=part("toon1Chara","cat",10,0,{kind:"cat",m:"sun",h:90}),
               pg1=part("toon1Board","pg",215,0,{mode:"page",panels:3,hi:1,m:"green"});
         return {B:[cr,cat,pg1],L:[under(cr,"몰입한 독자",{tone:"ok"}),above(cat,"햇볕 피하는 장면",{tone:"sun"}),under(pg1,"자연스러운 이해")],
           W:[{...link(cr,cat),flow:go2(1.5,"green",2)},link(cat,pg1)]};
       }},
      {n:"이름 짓기",k:"직접 해보기",h:"지어낸 이름에도 소리 규칙을 맞춰요",
       b:`<p>마을과 소품 이름을 아무렇게나 지으면 세계가 따로 놀아요. <b>우리말 느낌이나 소리 규칙</b>을 맞추면 한 세계처럼 들려요.</p>`,
       c:S=>ctl(picks("앞말 (풍경)","nmA",NMA,S.nmA)+GAP+picks("뒷말 (장소)","nmB",NMB,S.nmB))+
         `<p>지어낸 지명은 <b>${NMA[S.nmA]}${NMB[S.nmB]}</b>예요. ${NMDESC[S.nmB]}</p>`,
       r:`등장인물 이름끼리는 첫 글자나 끝소리가 겹치지 않게 지어야 독자가 이름을 덜 헷갈려요.`,
       scene:S=>{
         const a=part("toon1Board","na",-215,0,{mode:"card",m:"acc",tag:"앞말",caption:NMA[S.nmA]}),
               b=part("toon1Board","nb",0,0,{mode:"card",m:"sun",tag:"뒷말",caption:NMB[S.nmB]}),
               res=part("toon1Bubble","nr",215,0,{style:"box",m:"green",w:116,h:76,txt:NMA[S.nmA]+NMB[S.nmB],fs:18});
         return {B:[a,b,res],L:[under(a,"풍경 낱말"),above(b,"장소 낱말",{tone:"sun"}),under(res,"완성된 지명",{tone:"ok"})],
           W:[{...link(a,b),flow:go2(1.5,"sun",1)},{...link(b,res),flow:go2(1.5,"green",1)}]};
       }}
    ]};
})();

const SCRIPT_=(()=>{
  const TRIMS=[
    ["초안 (32자)","“어? 지금 하늘에 해가 떠서 구름 고양이가 작아지고 있잖아!”","그림에 이미 보이는 걸 말로 다 설명해 숨이 차고 긴장이 풀려요."],
    ["중복 빼기 (16자)","“해가 떴어! 고양이가 작아져!”","훨씬 빨라졌어요. 그래도 그림만 보면 알 수 있는 말이 조금 남아 있어요."],
    ["핵심만 (8자)","“안 돼, 우산!”","짧고 다급해요! 독자의 눈이 다음 컷으로 곧장 뛰어가요."]
  ];
  const TONES=[
    {who:0,line:"“일단 가 보자! 유리 우산은 내가 챙겼어.”",short:"가 보자!",why:"짧고 힘찬 말끝과 행동 중심 표현이 씩씩한 별이와 딱 맞아요."},
    {who:1,line:"“나사 하나만 조이면 종이 다시 울립니다.”",short:"조이면 돼요",why:"차분한 존댓말과 도구 낱말이 수리공 하루의 성격이에요."},
    {who:2,line:"“냐옹… 해는 싫어, 비 오는 날이 좋아.”",short:"비가 좋아",why:"느긋한 말끝과 날씨 취향이 구름 고양이 뭉게의 말투예요."}
  ];
  const NARS=[
    ["설명 상자로 다 적기","“별이는 오후 4시가 되자 마음이 급해져 언덕을 달렸다.” 설명이 길어 그림이 가려져요."],
    ["짧은 시간 + 대사","네모 상자는 “오후 4시.” 딱 한 줄만 두고, 급한 마음은 별이의 짧은 대사로 넘겨요."],
    ["설명 없이 그림만","시계탑 바늘과 뛰어가는 별이만 보여 줘요. 글 없이도 뜻이 또렷하게 전해져요."]
  ];
  const SFXS=[
    ["똑똑","작은 빗방울이 우산에 닿는 잔잔한 소리예요. 작고 동근 글씨가 어울려요.","teal",82,62],
    ["휘잉~","안개 탑을 스치는 바람 종 소리예요. 길게 뻗는 글씨가 바람의 흐름을 보여 줘요.","acc",104,74],
    ["쾅!!","무거운 문이 닫히는 큰 충격이에요. 굵고 뾰족한 글씨가 화면을 흔들어요.","bad",126,92]
  ];
  const calcBub=chars=>({lines:Math.ceil(chars/8),cover:Math.min(78,Math.round(10+chars*1.15)),sec:(chars/6).toFixed(1)});

  return {id:"script",title:"대사와 설명",sub:"짧고 살아 있는 대사, 말투, 말풍선 글자 수와 첫 세 컷을 다듬어요.",legend:EX,
    key:"대사 시나리오 보여주기 말투 말풍선 글자 수 내레이션 효과음 첫 세 컷",
    init:()=>({step:0,trim:0,toneQ:0,toneP:-1,chars:18,nar:1,sfx:1,hook:1}),
    enter:S=>{ S.toneP=-1; },
    acts:{nextTone:S=>{ S.toneQ=(S.toneQ+1)%3; S.toneP=-1; }},
    goals:[["말하지 않고 보여 주기",0],["대사를 짧게 줄이기",1],["말투로 사람 구분하기",2],["글자 수와 말풍선 크기",3],["설명 줄이기·소리 글자·첫 세 컷",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원칙","보여 주기",1]];
      if(s===1) return [["글자 수",["32자","16자","8자"][S.trim],1],["호흡",["길고 느림","보통","빠르고 다급"][S.trim],0]];
      if(s===2) return [["말투 문제",`${S.toneQ+1} / 3`,0],["결과",S.toneP<0?"고르는 중":S.toneP===TONES[S.toneQ].who?"정답!":"다시 봐요",1]];
      if(s===3){ const b=calcBub(S.chars); return [["예상 줄 수",b.lines+"줄",0],["컷 가림",b.cover+"%",1]]; }
      if(s===4) return [["내레이션",["많음","최소","없음"][S.nar],1]];
      if(s===5) return [["소리 크기",["작음","보통","매우 큼"][S.sfx],1]];
      return [["첫 3컷",S.hook?"호기심 유발":"평범한 시작",1]];
    },
    steps:[
      {n:"보여 주기",k:"개념",h:"말로 설명하기 전에 그림으로 보여 줘요",
       b:`<p>만화와 애니메이션은 <b>그림으로 말하는 매체</b>예요. “나는 지금 무서워”라고 적는 대신, 놀란 표정과 높은 절벽을 보여 줘요.</p><p>이 원칙을 <b>보여 주기(Show, don't tell)</b>라고 해요.</p>`,
       r:`그림만 보고도 알 수 있는 말을 대사로 또 쓰면, 독자는 같은 내용을 두 번 읽는 느낌이 들어요.`,
       scene:()=>{
         const b1=part("toon1Bubble","tell",-210,0,{style:"talk",w:110,h:92,lines:4,m:"off"}),
               ch=part("toon1Chara","byul",10,0,{kind:"star",hat:1,scarf:1,mood:"surprise",m:"acc"}),
               pg1=part("toon1Board","show",215,0,{mode:"page",panels:2,hi:1,m:"sun"});
         return {B:[b1,ch,pg1],L:[under(b1,"말로만 설명",{tone:"mute"}),above(ch,"표정으로 전달",{tone:"sun"}),under(pg1,"그림으로 보여 주기",{tone:"ok"})],
           W:[{...link(b1,ch),tone:"cut"},{...link(ch,pg1),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"짧은 대사",k:"직접 해보기",h:"긴 문장은 숨 한 번에 읽히게 쳐내요",
       b:`<p>한 말풍선에 글이 길면 눈이 멈춰요. 그림이 이미 보여 주는 말을 빼고 <b>핵심 한마디</b>만 남겨 보세요.</p>`,
       c:S=>ctl(picks("대사 다듬기","trim",TRIMS.map(t=>t[0]),S.trim))+`<p><b>${TRIMS[S.trim][1]}</b><br>${TRIMS[S.trim][2]}</p>`,
       r:`소리 내어 읽어 봤을 때 한 숨에 자연스럽게 나오면 좋은 대사예요. 숨이 차면 말풍선을 둘로 나눠요.`,
       scene:S=>{
         const ch=part("toon1Chara","byul",-160,0,{kind:"star",hat:1,scarf:1,mood:"surprise",m:"acc"}),
               bb=part("toon1Bubble","trb",105,0,{
                 style:S.trim===2?"shout":"talk",
                 w:[134,110,96][S.trim],h:[106,82,72][S.trim],
                 lines:[4,2,1][S.trim],txt:S.trim===2?"안 돼, 우산!":"",
                 m:["white","sun","bad"][S.trim],st:S.trim===0?"bad":"ok"
               });
         return {B:[ch,bb],L:[under(ch,"다급한 별이"),above(bb,["32자 (너무 김)","16자 (보통)","8자 (딱 핵심)"][S.trim],{tone:["bad","sun","ok"][S.trim]})],W:[link(ch,bb)]};
       }},
      {n:"말투 구분",k:"직접 해보기",h:"이름을 가려도 누구 말인지 알 수 있어요",
       b:`<p>인물마다 <b>말버릇과 문장 길이</b>가 다르면 이름표를 가려도 구분돼요. 대사를 보고 화자를 맞혀 보세요.</p>`,
       c:S=>{
         const t=TONES[S.toneQ], right=S.toneP===t.who;
         return ctl(`<p class="sentence">${t.line}</p>`+picks("누구의 대사일까요?","toneP",["별이","하루","뭉게"],S.toneP)+GAP+act("nextTone","다음 대사 보기",1))+
           `<p>${S.toneP<0?"말끝과 자주 쓰는 낱말에 힌트가 있어요.":right?`<b>맞아요!</b> ${t.why}`:"다시 읽어 보세요. 말투와 존댓말을 살펴봐요."}</p>`;
       },
       r:`대본을 쓴 뒤 이름표를 가리고 읽어 보면, 모든 인물이 똑같이 말하는 버릇을 고칠 수 있어요.`,
       scene:S=>{
         const t=TONES[S.toneQ], bb=part("toon1Bubble","qbb",-205,0,{style:"talk",m:"sun",w:114,h:78,txt:t.short,dir:"right"});
         const cs=[
           part("toon1Chara","c0",125,-145,{kind:"star",hat:1,scarf:1,m:S.toneP===0?(t.who===0?"green":"bad"):"acc"}),
           part("toon1Chara","c1",125,0,{kind:"side",glasses:1,bag:1,m:S.toneP===1?(t.who===1?"green":"bad"):"teal"}),
           part("toon1Chara","c2",125,145,{kind:"cat",m:S.toneP===2?(t.who===2?"green":"bad"):"sun"})
         ];
         const nm=["별이","하루","뭉게"];
         return {B:[bb,...cs],L:[above(bb,"누구의 말투?",{tone:"sun"}),...cs.map((c,i)=>under(c,nm[i],{tone:S.toneP===i?(t.who===i?"ok":"bad"):"mute"}))],
           W:cs.map((c,i)=>({...link(bb,c,{at:-45}),flow:S.toneP===i?go2(1.4,t.who===i?"green":"bad",1):null}))};
       }},
      {n:"풍선 크기",k:"직접 해보기",h:"글자 수에 따라 말풍선 크기가 달라져요",legend:SIM,
       b:`<p>한 줄에 <b>8자</b>가 들어간다고 보고, 글자 수가 늘 때 줄 수와 컷 가림 비율이 어떻게 커지는지 재 봐요.</p>`,
       c:S=>{
         const b=calcBub(S.chars);
         return ctl(range("말풍선 글자 수","chars",S.chars,6,48,6,S.chars+"자","6자","48자"))+
           `<p>약 <b>${b.lines}줄</b>, 읽는 데 ${b.sec}초, 컷의 약 <b>${b.cover}%</b>를 가려요. ${S.chars<=18?"그림이 시원하게 보이고 한눈에 읽혀요.":S.chars<=30?"적당하지만 인물의 얼굴은 피해서 놓아야 해요.":"말풍선이 너무 커요! 두 말풍선이나 두 컷으로 나누세요."}</p>`;
       },
       r:`휴대폰으로 읽는 만화는 한 말풍선에 15~25자 안팎이 편해요. 말풍선 자리 잡기는 2장에서 이어 배워요.`,
       scene:S=>{
         const b=calcBub(S.chars),
               pg1=part("toon1Board","cut",-205,0,{mode:"page",panels:1,w:98,h:122}),
               bb=part("toon1Bubble","bub",0,0,{style:"talk",w:84+S.chars*1.1,h:54+b.lines*14,lines:Math.min(5,b.lines),st:S.chars>=36?"bad":"ok",m:S.chars>=36?"bad":S.chars>=24?"sun":"white"}),
               bar=part("bar","cov",210,0,{w:68,d:62,h:Math.max(18,b.cover*2.1),m:S.chars>=36?"bad":S.chars>=24?"sun":"green",grow:1});
         return {B:[pg1,bb,bar],L:[under(pg1,"컷 한 칸"),above(bb,`${S.chars}자 · ${b.lines}줄`,{tone:S.chars>=36?"bad":"sun"}),under(bar,`가림 ${b.cover}%`,{tone:S.chars>=36?"bad":"ok"})],V:[[0,0,185]]};
       }},
      {n:"설명 줄이기",k:"직접 해보기",h:"네모 설명 상자는 꼭 필요할 때만 써요",
       b:`<p>이야기 밖에서 알려 주는 네모 상자를 <b>내레이션</b>이라고 해요. 너무 자주 쓰면 설명서처럼 보여요.</p>`,
       c:S=>ctl(picks("전달 방법","nar",["긴 설명 상자","짧은 시간+대사","그림만"],S.nar))+`<p>${NARS[S.nar][1]}</p>`,
       r:`“3일 뒤”처럼 시간이나 장소를 훌쩍 건너뛸 때 짧은 내레이션 한 줄은 아주 쓸모 있어요.`,
       scene:S=>{
         const cl=part("clock","cl",-215,0,{t:.33}),
               ch=part("toon1Chara","byul",215,0,{kind:"star",hat:1,scarf:1,mood:"surprise",m:"acc"});
         const mid=S.nar===0?part("toon1Bubble","nr",0,0,{style:"box",w:130,h:98,lines:4,st:"bad"}):
           S.nar===1?part("toon1Bubble","nr",0,0,{style:"box",w:94,h:58,txt:"오후 4시",m:"card"}):
           part("toon1Board","nr",0,0,{mode:"page",panels:2,hi:0,m:"green"});
         return {B:[cl,mid,ch],L:[under(cl,"시간 단서"),above(mid,["긴 설명 상자","짧은 한 줄","그림으로만"][S.nar],{tone:["bad","sun","ok"][S.nar]}),under(ch,"별이 행동")],
           W:[link(cl,mid),link(mid,ch)]};
       }},
      {n:"소리 글자",k:"직접 해보기",h:"소리 글자는 그림에 리듬을 넣어요",
       b:`<p>만화는 소리가 안 나지만 <b>소리 글자(효과음)</b>를 그려 넣으면 들리는 것 같아요. 글자 크기와 모양이 소리의 세기를 알려 줘요.</p>`,
       c:S=>ctl(picks("소리 글자 고르기","sfx",["똑똑 (빗방울)","휘잉~ (바람)","쾅!! (문 닫힘)"],S.sfx))+`<p>${SFXS[S.sfx][1]}</p>`,
       r:`소리가 나오는 애니메이션에서는 글자 대신 실제 효과음과 음악으로 바꿔요. 소리의 원리는 음악 앱에서 더 볼 수 있어요.`,
       scene:S=>{
         const sf=SFXS[S.sfx],
               bd=part("toon1Board","sc",-155,0,{mode:"map",w:106,h:118,sceneType:["sky","sky","clock"][S.sfx],skyCol:["#6e94ba","#8fc4f0","#3a4a68"][S.sfx],tag:["빗방울","바람 종","안개 문"][S.sfx]}),
               fx=part("toon1Bubble","fx",135,0,{style:"sfx",w:sf[3],h:sf[4],m:sf[2],txt:sf[0],fs:[18,22,26][S.sfx]});
         return {B:[bd,fx],L:[under(bd,"장면"),above(fx,["작고 잔잔","길고 부드러움","크고 강렬"][S.sfx],{tone:S.sfx===2?"bad":"sun"})],W:[{...link(bd,fx),flow:go2([2.2,1.5,.9][S.sfx],S.sfx===2?"bad":"sun",S.sfx+1)}]};
       }},
      {n:"처음 세 컷",k:"직접 해보기",h:"처음 세 컷 안에 독자를 붙잡아요",
       b:`<p>독자는 보통 <b>처음 세 컷</b>을 보고 계속 읽을지 정해요. 시선 끌기, 주인공, 물음표로 문을 열어요.</p>`,
       c:S=>ctl(picks("첫 세 컷 구성","hook",["풍경→풍경→인사","우산→표정→고양이!"],S.hook))+
         `<p>${S.hook?"세 컷 만에 주인공과 사건이 열려 다음 쪽을 넘기고 싶어져요.":"세 컷이 지나도록 사건이 없어 흥미를 잃기 쉬워요."}</p>`,
       r:`이야기 뼈대·캐릭터·세계·대사가 모였어요. 이제 2장 ‘콘티와 컷 나누기’에서 이 대본을 화면으로 옮겨요.`,
       scene:S=>{
         const t=S.hook?["1컷 우산","2컷 별이","3컷 고양이!"]:["1컷 하늘","2컷 골목","3컷 인사"];
         const ms=S.hook?["acc","sun","green"]:["off","off","steel"];
         const B=seq(3,i=>part("toon1Board","h"+i,-215+i*215,0,{z:S.hook?i*16:0,mode:"page",panels:1,hi:S.hook?0:-1,m:ms[i],tag:t[i],fs:13}));
         return {B,L:[under(B[0],S.hook?"시선 끌기":"잔잔함"),above(B[1],S.hook?"주인공 등장":"아직 풍경",{tone:S.hook?"sun":"mute"}),under(B[2],S.hook?"물음표 던지기!":"사건 없음",{tone:S.hook?"ok":"bad"})],
           W:[{...link(B[0],B[1],{z:10}),flow:S.hook?go2(1.2,"sun",2):null},{...link(B[1],B[2],{z:22}),flow:S.hook?go2(1.2,"green",2):null}]};
       }}
    ]};
})();
