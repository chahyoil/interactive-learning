"use strict";
/* ═════════ 재료와 부서짐 · 1장 힘과 변형 ═════════ */

/* ───────── 1장 전용 부품 (3종) ───────── */
// 1. 용수철 (세로 기본, hor:1이면 가로)
ART.material1Spring=(w,d,h,o)=>{
  const m=mat(o,"steel"), coils=o.coils||6, col=m[1], hi=m[0];
  if(o.hor){
    const cy=d/2, cz=h/2, r=Math.min(d,h)*.38, x0=10, x1=w-10, pts3=[];
    const N=coils*12;
    for(let i=0;i<=N;i++){
      const t=i/N, a=t*coils*Math.PI*2;
      pts3.push([x0+(x1-x0)*t, cy+Math.cos(a)*r, cz+Math.sin(a)*r]);
    }
    return cube(0,cy-r-4,cz-r-4,10,(r+4)*2,(r+4)*2,MAT.navy)
      +line(pts3,"var(--outline)",6.4)
      +line(pts3,col,3.4)
      +line(pts3.filter((_,i)=>i%2===0),hi,1.2)
      +cube(w-10,cy-r-4,cz-r-4,10,(r+4)*2,(r+4)*2,MAT.navy);
  }
  const cx=w/2, cy=d/2, r=Math.min(w,d)*.36, z0=10, z1=Math.max(20,h-10), pts3=[];
  const N=coils*12;
  for(let i=0;i<=N;i++){
    const t=i/N, a=t*coils*Math.PI*2;
    pts3.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r, z0+(z1-z0)*t]);
  }
  return cyl(cx,cy,0,r*1.12,8,MAT.navy)
    +line(pts3,"var(--outline)",6.4)
    +line(pts3,col,3.4)
    +cyl(cx,cy,h-8,r*1.12,8,MAT.navy);
};
SIZE.material1Spring=[72,72,120];

// 2. 압력 용기 (kind: "cyl" 원통 | "sphere" 구형 | "pot" 압력 밥솥)
ART.material1Tank=(w,d,h,o)=>{
  const m=mat(o,"steel"), kind=o.kind||"cyl", q=v=>v.toFixed(1);
  if(kind==="pot"){
    const cx=w/2, cy=d/2, r=Math.min(w,d)*.42, bh=h*.66, lift=(o.lift||0)*12;
    let s=cyl(cx,cy,0,r,bh,m);
    s+=cube(0,cy-10,bh*.62,w*.12,20,12,MAT.navy)+cube(w*.88,cy-10,bh*.62,w*.12,20,12,MAT.navy);
    s+=cyl(cx,cy,bh,r*1.03,10,MAT.navy)+cyl(cx,cy,bh+10,r*.78,8,m);
    s+=cyl(cx,cy,bh+18,6,10,MAT.steel);
    s+=cyl(cx,cy,bh+24+lift,13,18,o.steam?MAT.sun:MAT.bad);
    if(o.steam){
      const [a,b]=P(cx,cy,bh+46+lift);
      for(const dx of [-12,0,12]){
        s+=`<path class="i" d="M${q(a+dx*.5)} ${q(b)}q${dx>0?6:-6} -10 0 -22q${dx>0?-5:5} -10 0 -18" style="fill:none;stroke:var(--acc);stroke-width:2.6;opacity:.85"/>`;
      }
    }
    return s;
  }
  if(kind==="sphere"){
    const cx=w/2, cy=d/2, r=Math.min(w,d,h)*.39, cz=h*.56;
    const [a,b]=P(cx,cy,cz);
    let s="";
    for(const [lx,ly] of [[cx-r*.72,cy+r*.45],[cx+r*.72,cy+r*.45],[cx,cy-r*.72]]){
      s+=cyl(lx,ly,0,5,cz*.78,MAT.navy);
    }
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/>`;
    s+=`<path class="n" d="M${q(a-r*.55)} ${q(b-r*.55)}a${q(r*.7)} ${q(r*.7)} 0 0 1 ${q(r*.8)} ${q(-r*.1)}a${q(r*.9)} ${q(r*.9)} 0 0 0 ${q(-r*.95)} ${q(r*.7)}Z" style="fill:${m[0]};opacity:.55"/>`;
    s+=`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r)}" ry="${q(r*.3)}" style="fill:none;stroke:${m[2]};stroke-width:2"/>`;
    return s;
  }
  if(o.hor){
    const r=Math.min(d,h)*.36*(1+(o.bulge||0)*.14), cy=d/2, cz=h/2, x0=24, x1=w-24;
    const [a0,b0]=P(x0,cy,cz), [a1,b1]=P(x1,cy,cz);
    const dx=a1-a0, dy=b1-b0, L=Math.hypot(dx,dy)||1, nx=-dy/L*r, ny=dx/L*r;
    let s=cube(w*.2,cy-r*.6,0,14,r*1.2,cz-r*.5,MAT.navy)+cube(w*.72,cy-r*.6,0,14,r*1.2,cz-r*.5,MAT.navy);
    s+=`<path d="M${q(a0+nx)} ${q(b0+ny)}L${q(a1+nx)} ${q(b1+ny)}A${q(r)} ${q(r)} 0 0 0 ${q(a1-nx)} ${q(b1-ny)}L${q(a0-nx)} ${q(b0-ny)}A${q(r)} ${q(r)} 0 0 1 ${q(a0+nx)} ${q(b0+ny)}Z" style="fill:${m[1]}"/>`;
    s+=`<ellipse cx="${q(a1)}" cy="${q(b1)}" rx="${q(r*.52)}" ry="${q(r)}" transform="rotate(${(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)} ${q(a1)} ${q(b1)})" style="fill:${m[0]}"/>`;
    for(const u of [.25,.5,.75]){
      const mx=a0+dx*u, my=b0+dy*u;
      s+=`<line class="i" x1="${q(mx+nx*.92)}" y1="${q(my+ny*.92)}" x2="${q(mx-nx*.92)}" y2="${q(my-ny*.92)}" style="stroke:${m[2]};stroke-width:2.2"/>`;
    }
    if(o.rip){
      const xm=a0+dx*.5, ym=b0+dy*.5;
      s+=`<path class="i" d="M${q(xm-dx*.22)} ${q(ym-dy*.22-4)}l10 6 12 -7 12 7 10 -6" style="fill:none;stroke:var(--bad);stroke-width:3.8"/>`;
    }
    return s;
  }
  const cx=w/2, cy=d/2, r=Math.min(w,d)*.36*(1+(o.bulge||0)*.14), z0=14, bh=h-38;
  let s=cyl(cx-r*.65,cy+r*.4,0,5,16,MAT.navy)+cyl(cx+r*.65,cy+r*.4,0,5,16,MAT.navy)+cyl(cx,cy-r*.65,0,5,16,MAT.navy);
  s+=cyl(cx,cy,z0,r,bh,m);
  if(o.flat){
    s+=cyl(cx,cy,z0+bh,r*1.06,8,MAT.navy);
  } else {
    const [a,b]=P(cx,cy,z0+bh), rx=r*RX, ry=r*RY;
    s+=`<path d="M${q(a-rx)} ${q(b)}A${q(rx)} ${q(rx*.68)} 0 0 1 ${q(a+rx)} ${q(b)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a-rx)} ${q(b)}Z" style="fill:${m[0]}"/>`;
  }
  if(o.hole){
    const [ha,hb]=P(cx+r*.3,cy+r*.72,z0+bh*.52);
    if(o.ring) s+=`<circle cx="${q(ha)}" cy="${q(hb)}" r="15" style="fill:var(--sun)"/>`;
    s+=`<circle cx="${q(ha)}" cy="${q(hb)}" r="9" style="fill:#1c2940"/>`;
  }
  if(o.rip){
    const [ra,rb]=P(cx,cy+r*.85,z0+bh*.5);
    s+=`<path class="i" d="M${q(ra)} ${q(rb-22)}l-4 11 7 11 -5 12 4 10" style="fill:none;stroke:var(--bad);stroke-width:3.8"/>`;
  }
  return s;
};
SIZE.material1Tank=[120,120,145];

// 3. 볼트와 비틀림 축 (kind: "bolt" 볼트 | "shaft" 구동축)
ART.material1Bolt=(w,d,h,o)=>{
  const m=mat(o,"steel"), kind=o.kind||"bolt", q=v=>v.toFixed(1);
  if(kind==="shaft"){
    const r=Math.min(d,h)*.34, cy=d/2, cz=h/2, x0=18, x1=w-18;
    const [a0,b0]=P(x0,cy,cz), [a1,b1]=P(x1,cy,cz);
    const dx=a1-a0, dy=b1-b0, L=Math.hypot(dx,dy)||1, nx=-dy/L*r, ny=dx/L*r;
    const ang=(Math.atan2(dy,dx)*180/Math.PI).toFixed(1);
    let s=`<ellipse cx="${q(a0)}" cy="${q(b0)}" rx="${q(r*.62)}" ry="${q(r*1.25)}" transform="rotate(${ang} ${q(a0)} ${q(b0)})" style="fill:${MAT.navy[1]}"/>`;
    s+=`<path d="M${q(a0+nx)} ${q(b0+ny)}L${q(a1+nx)} ${q(b1+ny)}A${q(r*.52)} ${q(r)} ${ang} 0 0 ${q(a1-nx)} ${q(b1-ny)}L${q(a0-nx)} ${q(b0-ny)}Z" style="fill:${m[1]}"/>`;
    const tw=(o.twist||0)*1.3;
    for(const k of [-.65,-.22,.22,.65]){
      const pts2=[];
      for(let i=0;i<=12;i++){
        const u=i/12, th=k+u*tw, sgn=Math.sin(th);
        if(Math.abs(sgn)<=.96){
          pts2.push(`${q(a0+dx*u+nx*sgn)},${q(b0+dy*u+ny*sgn)}`);
        }
      }
      if(pts2.length>1) s+=`<polyline class="i" points="${pts2.join(" ")}" style="fill:none;stroke:${m[2]};stroke-width:2"/>`;
    }
    s+=`<ellipse cx="${q(a1)}" cy="${q(b1)}" rx="${q(r*.52)}" ry="${q(r)}" transform="rotate(${ang} ${q(a1)} ${q(b1)})" style="fill:${m[0]}"/>`;
    if(o.hollow){
      s+=`<ellipse cx="${q(a1)}" cy="${q(b1)}" rx="${q(r*.36)}" ry="${q(r*.7)}" transform="rotate(${ang} ${q(a1)} ${q(b1)})" style="fill:#24304a"/>`;
    }
    return s;
  }
  const cx=w/2, cy=d/2, r=Math.min(w,d)*.24, sh=o.cut?10:0, mid=h*.48;
  let s="";
  s+=cyl(cx-sh,cy,2,r*1.45,14,MAT.navy);
  s+=cyl(cx-sh,cy,16,r,mid-16,m);
  s+=cyl(cx+sh,cy,mid,r,h-mid-20,m);
  for(let k=0;k<3;k++){
    const zt=22+k*7;
    if(zt<mid-4) s+=disc(cx-sh,cy,zt,r*1.02,"none",'class="i" style="stroke:rgba(35,33,29,.45);stroke-width:1.4"');
  }
  s+=cyl(cx+sh,cy,h-20,r*1.55,16,o.cut?MAT.bad:MAT.navy);
  if(o.cut){
    const [fa,fb]=P(cx,cy,mid);
    s+=`<line class="i" x1="${q(fa-16)}" y1="${q(fb-2)}" x2="${q(fa+16)}" y2="${q(fb+2)}" style="stroke:var(--bad);stroke-width:3"/>`;
  }
  return s;
};
SIZE.material1Bolt=[68,68,104];

/* ───────── 1장 기존 레슨 KEEP["stress"] 확장 (6 → 8단계) ───────── */
{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const A_CM=144; // 12mm × 12mm
  const CMAT=[
    {n:"무른 강철",lim:[250,250],note:["250MPa쯤에서 영구히 늘어나요.","당길 때와 누를 때 한계가 같아요."]},
    {n:"주철",lim:[200,750],note:["속 틈이 벌어져 200MPa쯤에 끊어져요.","누르면 틈이 닫혀 750MPa까지 버텨요."]}
  ];
  const cSig=S=>S.cF*1000/A_CM;
  const cLim=S=>CMAT[S.cm].lim[S.cdir];
  const fyB=S=>250*S.bs*S.bs/1000;
  const pcrB=S=>Math.PI*Math.PI*200000*(S.bs**4/12)/(S.bL*S.bL)/1000;
  const bowRod=(Lpx,spx,bow,tone)=>{
    const N=16, z0=18, up=[], dn=[];
    for(let i=0;i<=N;i++){
      const u=i/N, x=-110+bow*Math.sin(Math.PI*u), z=z0+u*Lpx;
      up.push([x+spx/2,z]); dn.unshift([x-spx/2,z]);
    }
    return prism("brod",[...up,...dn],{y:-spx/2,t:spx,tone});
  };
  more(KEEP["stress"],{
    init:{cF:45,cm:1,cdir:1,bL:700,bs:12},
    goals:[["당김과 누름의 차이",0],["길고 가늘면 좌굴",1]],
    steps:[
      {n:"누르는 힘",k:"직접 해보기",h:"누를 때는 한계가 달라요",legend:"12×12mm 막대 기준, 대표적인 재료 예시 값이에요.",
       b:`<p>주철이나 돌처럼 잘 깨지는 재료는 당길 때보다 <b>누르는 힘</b>에 훨씬 강해요.</p>`,
       c:S=>{
         const sig=cSig(S), lim=cLim(S), over=sig>lim;
         return ctl(picks("재료","cm",CMAT.map(m=>m.n),S.cm)+picks("방향","cdir",["당기기","누르기"],S.cdir)+range("힘","cF",S.cF,10,120,5,S.cF+"kN","약하게","세게"))
           +`<p>응력 <b>${num(sig)}MPa</b> (한계 약 ${lim}MPa). ${over?"한계 넘음! ":""}${CMAT[S.cm].note[S.cdir]}</p>`;
       },
       hud:S=>{
         const sig=cSig(S), lim=cLim(S);
         return [["응력",num(sig)+"MPa",1],["한계","약 "+lim+"MPa",0],["상태",sig>lim?"한계 넘음":"버텨요",sig>lim?1:0]];
       },
       scene:S=>{
         const sig=cSig(S), lim=cLim(S), over=sig>lim, push=S.cdir===1;
         const len=push?Math.max(115,175-S.cF*.45):175+S.cF*.4, s=push?36+S.cF*.08:Math.max(24,36-S.cF*.06);
         const x0=-235, Z=62, tone=over?"bad":push?"acc":"sun";
         const b1=part("bar","bc1",160,-40,{w:52,d:48,h:Math.min(185,Math.max(6,sig/800*180)),m:over?"bad":"acc",grow:1});
         const b2=part("bar","bc2",245,-40,{w:52,d:48,h:Math.max(6,lim/800*180),m:"steel",grow:1});
         return {
           B:[
             {id:"gl",x:x0-36,y:-34,z:Z-34,w:36,d:68,h:68,tone:"dark"},
             {id:"bar",x:x0,y:-s/2,z:Z-s/2,w:len,d:s,h:s,tone},
             {id:"gr",x:x0+len,y:-34,z:Z-34,w:36,d:68,h:68,tone:"dark"},
             b1,b2
           ],
           W:[push
             ?{p:[[x0+len+82,0,Z],[x0+len+40,0,Z]],tone:"bad",arrow:1,over:1}
             :{p:[[x0+len+40,0,Z],[x0+len+82,0,Z]],tone:"bad",arrow:1,over:1}],
           L:[
             {id:"mbar",x:x0+len/2,y:0,z:Z+s/2,dy:-28,text:push?"압축":"인장",tone:push?"":"sun"},
             above(b1,num(sig)+"MPa",{tone:over?"bad":""}),
             under(b2,"한계 "+lim)
           ],
           V:[[-275,40,0],[285,20,190]]
         };
       }},
      {n:"옆으로 꺾임",k:"직접 해보기",h:"길고 가늘면 옆으로 꺾여요",legend:"양 끝이 회전할 수 있는 강철(약 200GPa) 막대의 오일러 좌굴 계산이에요.",
       b:`<p>길고 가는 막대를 누르면 찌그러지기 전에 옆으로 휘어요. 이걸 <b>좌굴</b>이라고 해요.</p>`,
       c:S=>{
         const fy=fyB(S), pc=pcrB(S), buck=pc<fy;
         return ctl(range("길이 L","bL",S.bL,200,1200,50,S.bL+"mm","짧게","길게")+range("두께 s","bs",S.bs,8,24,2,S.bs+"mm","가늘게","굵게"))
           +`<p>눌림 ${num1(fy)}kN vs 좌굴 <b>${pc>=100?num(pc):num1(pc)}kN</b>. ${buck?"<b>옆으로 먼저 꺾여요.</b>":"<b>곧게 버텨요.</b>"}</p>`;
       },
       r:`빨대를 누르면 꺾이는 까닭이에요. 길이가 2배면 좌굴 힘은 4분의 1이에요.`,
       hud:S=>{
         const fy=fyB(S), pc=pcrB(S);
         return [["눌림 한계",num1(fy)+"kN",0],["좌굴 한계",(pc>=100?num(pc):num1(pc))+"kN",1],["먼저 오는 쪽",pc<fy?"좌굴 (옆으로 휨)":"눌림 찌그러짐",1]];
       },
       scene:S=>{
         const fy=fyB(S), pc=pcrB(S), buck=pc<fy;
         const Lpx=70+(S.bL-200)/1000*120, spx=10+(S.bs-8)/16*18, bow=buck?clamp((1-pc/fy)*42,8,42):0;
         const b1=part("bar","bf1",115,0,{w:58,d:50,h:clamp(Math.sqrt(fy)*13,8,175),m:"acc",grow:1});
         const b2=part("bar","bf2",215,0,{w:58,d:50,h:clamp(Math.sqrt(pc)*13,8,175),m:buck?"bad":"green",grow:1});
         return {
           B:[
             {id:"bot",x:-155,y:-34,z:0,w:90,d:68,h:18,tone:"dark"},
             bowRod(Lpx,spx,bow,buck?"bad":"acc"),
             {id:"top",x:-155,y:-34,z:18+Lpx,w:90,d:68,h:18,tone:"dark"},
             b1,b2
           ],
           W:[{p:[[-110,0,18+Lpx+62],[-110,0,18+Lpx+22]],tone:"bad",arrow:1,over:1}],
           L:[
             {id:"lb0",x:-110,y:34,z:0,dy:24,text:buck?"옆으로 꺾임":"곧게 버팀",tone:buck?"bad":"ok"},
             above(b1,"눌림 "+num1(fy)+"kN"),
             under(b2,"좌굴 "+(pc>=100?num(pc):num1(pc))+"kN",{tone:buck?"bad":"mute"})
           ],
           V:[[-170,40,0],[265,30,255]]
         };
       }}
    ]
  });
}

/* ───────── 2. 늘어났다 돌아오기 (ELASTIC) ───────── */
const ELASTIC=(()=>{
  const MATS=[
    {n:"강철",E:200,nu:.30,al:12e-6,sy:250,m:"acc"},
    {n:"구리",E:120,nu:.34,al:17e-6,sy:70,m:"sun"},
    {n:"알루미늄",E:70,nu:.33,al:23e-6,sy:240,m:"teal"}
  ];
  const PMAT=[
    {n:"강철",nu:.30,m:"acc"},
    {n:"구리",nu:.34,m:"sun"},
    {n:"알루미늄",nu:.33,m:"teal"},
    {n:"고무",nu:.49,m:"violet"}
  ];
  const YM=[
    {n:"강철",E:200,sy:250,m:"acc"},
    {n:"알루미늄 합금",E:70,sy:240,m:"teal"},
    {n:"순구리",E:120,sy:70,m:"sun"}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dL4=S=>S.F*1000*2000/(MATS[S.m4].E*1000*S.A);
  const sig4=S=>S.F*1000/S.A;
  const dLT=S=>MATS[S.tm].al*10000*S.dT;
  const sigT=S=>MATS[S.tm].E*1000*MATS[S.tm].al*S.dT;
  const ySig=S=>S.yF*10;
  const yPerm=S=>{ const m=YM[S.ym], s=ySig(S); return s>m.sy?(s-m.sy)/250:0; };
  const yEl=S=>{ const m=YM[S.ym], s=Math.min(ySig(S),m.sy); return s/(m.E*1000)*1000; };
  return {
    id:"elastic",title:"늘어났다 돌아오기",sub:"금속 막대가 용수철처럼 늘어났다 제자리로 돌아오는 원리를 계산해요.",
    legend:"강철 약 200GPa, 구리 약 120GPa, 알루미늄 약 70GPa로 계산했어요. 늘어남은 크게 그렸어요.",
    key:"탄성 훅의 법칙 탄성계수 영률 푸아송 비 열팽창 항복 강도",
    init:()=>({step:0,hF:40,hk:4,s3:100,m4:0,F:20,A:100,pm:0,pe:.12,tm:0,dT:40,lock:0,ym:0,yF:18,yoff:0}),
    enter:S=>{ S.yoff=0; },
    changed:(S,k)=>{ if(k==="ym"||k==="yF") S.yoff=0; },
    acts:{yrel:S=>{ S.yoff=S.yoff?0:1; }},
    goals:[["막대도 아주 뻣뻣한 용수철",0],["훅의 법칙과 탄성계수",1],["실제 늘어남 계산하기",3],["가로 줄어듦과 열팽창",4],["돌아오지 않는 한계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["성질","탄성",1],["힘을 빼면","원래 길이로",0]];
      if(s===1) return [["힘 F",S.hF+"N",0],["강성 k",S.hk+"N/mm",0],["늘어남",(S.hF/S.hk).toFixed(1)+"mm",1]];
      if(s===2) return [["응력",S.s3+"MPa",0],["강철",(S.s3/200).toFixed(2)+"mm",1],["알루미늄",(S.s3/70).toFixed(2)+"mm",1]];
      if(s===3) return [["응력",num1(sig4(S))+"MPa",0],["늘어남 ΔL",dL4(S).toFixed(2)+"mm",1]];
      if(s===4){ const p=PMAT[S.pm]; return [["푸아송 비",p.nu.toFixed(2),0],["세로","+"+S.pe.toFixed(2)+"%",0],["가로","-"+(S.pe*p.nu).toFixed(3)+"%",1]]; }
      if(s===5) return [["자유 팽창",dLT(S).toFixed(1)+"mm",S.lock?0:1],["막았을 때 응력",S.lock?num(sigT(S))+"MPa":"0MPa",S.lock?1:0]];
      const m=YM[S.ym], sg=ySig(S);
      return [["응력",sg+"MPa",1],["항복 한계","약 "+m.sy+"MPa",0],["상태",sg>m.sy?"영구 변형":"탄성 구간",sg>m.sy?1:0]];
    },
    steps:[
      {n:"용수철과 막대",k:"개념",h:"쇠 막대도 뻣뻣한 용수철이에요",
       b:`<p>쇠 막대를 확대하면 원자들이 <b>작은 용수철</b>처럼 이어져 있어요. 조금 당겼다 놓으면 제자리로 돌아와요.</p>`,
       r:`다리 케이블과 건물 기둥도 무게가 실리면 눈에 안 보일 만큼 늘어나며 버텨요.`,
       scene:()=>{
         const sp=part("material1Spring","sp",-170,0,{w:74,d:74,h:126,coils:6,m:"acc"});
         const rodB={id:"rod",x:-30,y:-24,z:0,w:48,d:48,h:126,tone:"acc"};
         const atoms=[0,1,2].map(i=>({id:"at"+i,x:135+i*58,y:-14,z:46,w:28,d:28,h:28,...WHEEL,tone:i===1?"sun":"acc"}));
         const sp1={...part("material1Spring","as0",178,0,{w:36,d:24,h:24,hor:1,coils:3,m:"steel"}),z:48};
         const sp2={...part("material1Spring","as1",236,0,{w:36,d:24,h:24,hor:1,coils:3,m:"steel"}),z:48};
         return {
           B:[sp,rodB,...atoms,sp1,sp2],
           L:[under(sp,"용수철"),above(rodB,"강철 막대"),{id:"al",x:205,y:20,z:12,dy:30,text:"원자 사이가 용수철처럼",tone:"sun"}],
           V:[[-220,40,0],[290,40,150]]
         };
       }},
      {n:"훅의 법칙",k:"직접 해보기",h:"힘이 두 배면 늘어남도 두 배",
       b:`<p><b>힘 = 강성 × 늘어남</b>이 <b>훅의 법칙</b>이에요. 강성이 클수록 덜 늘어나요.</p>`,
       c:S=>{
         const d=S.hF/S.hk;
         return ctl(range("당기는 힘 F","hF",S.hF,10,100,5,S.hF+"N","약하게","세게")+range("용수철 강성 k","hk",S.hk,2,10,1,S.hk+"N/mm","무르게","뻣뻣하게"))
           +`<p>${S.hF}N ÷ ${S.hk} = <b>${d.toFixed(1)}mm</b>. ${S.hk>=8?"강성이 커서 뻣뻣해요.":S.hk<=3?"강성이 작아 잘 늘어나요.":"힘과 늘어남이 비례해요."}</p>`;
       },
       r:`체중계와 자동차 서스펜션도 이 관계를 써요.`,
       scene:S=>{
         const d=S.hF/S.hk, len=90+clamp(d*3.4,0,150);
         const sp={...part("material1Spring","sp",-200+len/2,0,{w:len,d:56,h:56,hor:1,coils:7,m:d>30?"sun":"acc"}),z:32};
         const wall={id:"wl",x:-224,y:-44,z:0,w:24,d:88,h:116,tone:"dark"};
         const wt=part("bar","wt",160,0,{w:64,d:54,h:clamp(d*3.6,8,180),m:"sun",grow:1});
         return {
           B:[wall,sp,wt],
           W:[{p:[[-200+len+6,0,60],[-200+len+20+S.hF*.45,0,60]],tone:"bad",arrow:1,over:1}],
           L:[under(wall,"고정 벽"),above(sp,`+${d.toFixed(1)}mm`,{tone:"sun"}),under(wt,"늘어남 비교")],
           V:[[-225,50,0],[220,50,190]]
         };
       }},
      {n:"탄성계수",k:"직접 해보기",h:"재료 고유의 뻣뻣함을 비교해요",
       b:`<p>재료 자체의 뻣뻣함을 <b>탄성계수(E)</b>라고 해요. 강철 약 200, 구리 약 120, 알루미늄 약 70GPa예요.</p>`,
       c:S=>{
         const rows=MATS.map(m=>[m.n,`약 ${m.E}GPa`,`<b>${(S.s3/m.E).toFixed(2)}mm</b>`]);
         return ctl(range("1m 막대 응력","s3",S.s3,20,160,10,S.s3+"MPa","20MPa","160MPa"))
           +table(["재료","탄성계수","1m 늘어남"],rows)
           +`<p>알루미늄은 강철보다 약 <b>2.9배</b> 더 늘어나요.</p>`;
       },
       scene:S=>{
         const B=[], L=[];
         MATS.forEach((m,i)=>{
           const y=-110+i*110, ext=(S.s3/m.E)*36;
           B.push({id:"cl"+i,x:-230,y:y-18,z:0,w:24,d:36,h:36,tone:"dark"});
           B.push({id:"mb"+i,x:-206,y:y-13,z:5,w:200,d:26,h:26,face:m.n,fs:17,tone:i===0?"acc":i===1?"sun":""});
           if(ext>1) B.push({id:"ex"+i,x:-6,y:y-13,z:5,w:ext,d:26,h:26,tone:"bad"});
           L.push({id:"el"+i,x:-6+ext+16,y:y,z:18,dy:-28,text:`+${(S.s3/m.E).toFixed(2)}mm`,tone:i===2?"sun":"mute"});
         });
         return {B,L,W:[{p:[[-6,-135,2],[-6,135,2]],tone:"mute"}],V:[[-235,-120,0],[160,130,50]]};
       }},
      {n:"늘어남 계산",k:"직접 해보기",h:"힘과 넓이로 늘어남을 구해요",
       b:`<p>길이 2,000mm 막대를 당겨요. <b>ΔL = (힘 × 길이) ÷ (탄성계수 × 넓이)</b>예요.</p>`,
       c:S=>{
         const m=MATS[S.m4], d=dL4(S), sg=sig4(S);
         return ctl(picks("재료","m4",MATS.map(x=>`${x.n} (${x.E})`),S.m4)+range("당기는 힘 F","F",S.F,5,40,5,S.F+"kN","5kN","40kN")+range("단면적 A","A",S.A,50,300,25,S.A+"mm²","가늘게","굵게"))
           +`<p>응력 ${num1(sg)}MPa → <b>${d.toFixed(2)}mm</b>. ${sg>m.sy?"항복을 넘어 더 늘어나요.":"탄성 구간이라 놓으면 돌아와요."}</p>`;
       },
       scene:S=>{
         const m=MATS[S.m4], d=dL4(S), s=18+Math.sqrt(S.A)*1.15, ext=clamp(d*14,3,130), Z=58, x0=-210;
         const over=sig4(S)>m.sy;
         return {
           B:[
             {id:"gl",x:x0-34,y:-36,z:Z-36,w:34,d:72,h:72,tone:"dark"},
             {id:"bar",x:x0,y:-s/2,z:Z-s/2,w:190,d:s,h:s,tone:over?"bad":S.m4===1?"sun":"acc"},
             {id:"ex",x:x0+190,y:-s/2,z:Z-s/2,w:ext,d:s,h:s,tone:"sun"},
             {id:"gr",x:x0+190+ext,y:-36,z:Z-36,w:34,d:72,h:72,tone:"dark"}
           ],
           W:[{p:[[x0+226+ext,0,Z],[x0+244+ext+S.F*.9,0,Z]],tone:"bad",arrow:1,over:1},{p:[[-20,-60,2],[-20,60,2]],tone:"mute"}],
           L:[{id:"dl",x:x0+190+ext/2,y:0,z:Z+s/2,dy:-30,text:`+${d.toFixed(2)}mm`,tone:over?"bad":"sun"},{id:"z0",x:-20,y:60,z:0,dy:22,text:"처음 길이 2m",tone:"mute"}],
           V:[[-250,65,0],[220,65,110]]
         };
       }},
      {n:"가로 줄어듦",k:"직접 해보기",h:"당기면 옆구리가 홀쭉해져요",
       b:`<p>고무줄처럼 금속도 당기면 가늘어져요. 그 비율을 <b>푸아송 비</b>라고 해요.</p>`,
       c:S=>{
         const p=PMAT[S.pm], lat=S.pe*p.nu, shrink=20*(lat/100)*1000;
         return ctl(picks("재료","pm",PMAT.map(x=>`${x.n} (${x.nu})`),S.pm)+range("세로 변형률","pe",S.pe,.02,.20,.02,S.pe.toFixed(2)+"%","조금","많이"))
           +`<p>가로는 <b>${lat.toFixed(3)}%</b> 줄어요 (폭 20mm면 약 ${shrink.toFixed(1)}µm).</p>`;
       },
       r:`금속은 약 0.3, 고무는 약 0.5라 부피가 거의 그대로예요.`,
       scene:S=>{
         const p=PMAT[S.pm], k=S.pe/.20, dx=k*95, dy=k*p.nu*34, w0=210, d0=78, h0=78;
         const w1=w0+dx, d1=d0-dy, h1=h0-dy;
         return {
           B:[
             {id:"gh",x:-w0/2,y:-d0/2,z:40,w:w0,d:d0,h:h0,tone:"ghost"},
             {id:"st",x:-w1/2,y:-d1/2,z:40+(h0-h1)/2,w:w1,d:d1,h:h1,tone:S.pm===1?"sun":"acc"}
           ],
           W:[
             {p:[[w1/2+10,0,79],[w1/2+52,0,79]],tone:"bad",arrow:1,over:1},
             {p:[[-w1/2-10,0,79],[-w1/2-52,0,79]],tone:"bad",arrow:1,over:1},
             {p:[[0,d0/2+38,79],[0,d1/2+6,79]],tone:"sun",arrow:1,over:1},
             {p:[[0,-d0/2-38,79],[0,-d1/2-6,79]],tone:"sun",arrow:1,over:1}
           ],
           L:[
             {id:"lx",x:w1/2+32,y:0,z:115,dy:-12,text:`세로 +${S.pe.toFixed(2)}%`,tone:"bad"},
             {id:"ly",x:0,y:d0/2+38,z:40,dy:26,text:`가로 -${(S.pe*p.nu).toFixed(3)}%`,tone:"sun"}
           ],
           V:[[-210,-90,0],[210,95,140]]
         };
       }},
      {n:"열팽창",k:"직접 해보기",h:"데우기만 해도 막대가 길어져요",
       b:`<p>온도가 오르면 원자 간격이 벌어져요. 길이 10m 막대를 데우고 양끝도 막아 보세요.</p>`,
       c:S=>{
         const m=MATS[S.tm], dl=dLT(S), sg=sigT(S);
         return ctl(picks("재료","tm",MATS.map(x=>x.n),S.tm)+range("온도 상승 ΔT","dT",S.dT,0,80,5,"+"+S.dT+"℃","0℃","+80℃")+picks("양끝","lock",["자유롭게 둠","벽으로 막음"],S.lock))
           +`<p>${S.lock?`막으면 <b>${num(sg)}MPa</b>의 열응력이 생겨요.${sg>m.sy?" 항복을 넘어요!":""}`:`<b>${dl.toFixed(1)}mm</b> 길어져요. 다리 이음매에 틈을 두는 까닭이에요.`}</p>`;
       },
       scene:S=>{
         const m=MATS[S.tm], dl=dLT(S), sg=sigT(S), lk=S.lock===1;
         const ext=lk?0:clamp(dl*4.5,0,90), bow=lk?clamp(sg/220*28,0,32):0;
         const N=16, up=[], dn=[], x0=-190, L=290+ext;
         for(let i=0;i<=N;i++){ const u=i/N, z=48+bow*Math.sin(Math.PI*u); up.push([x0+L*u,z+16]); dn.unshift([x0+L*u,z-16]); }
         const B=[
           {id:"wl",x:x0-30,y:-34,z:0,w:30,d:68,h:96,tone:"dark"},
           prism("tbar",[...up,...dn],{y:-16,t:32,tone:lk?(sg>m.sy?"bad":"sun"):S.tm===1?"sun":"acc"})
         ];
         if(lk) B.push({id:"wr",x:x0+290,y:-34,z:0,w:30,d:68,h:96,tone:"dark"});
         const W=lk&&S.dT>0?[
           {p:[[x0+290,0,48],[x0+245,0,48]],tone:"bad",arrow:1,over:1},
           {p:[[x0,0,48],[x0+45,0,48]],tone:"bad",arrow:1,over:1}
         ]:[];
         return {
           B,W,
           L:[
             {id:"tt",x:x0+L/2,y:0,z:72+bow,dy:-26,text:lk?`열응력 ${num(sg)}MPa`:`+${dl.toFixed(1)}mm 늘어남`,tone:lk?(sg>m.sy?"bad":"sun"):"ok"},
             {id:"dt",x:x0+L/2,y:34,z:0,dy:24,text:`온도 +${S.dT}℃`,tone:"mute"}
           ],
           V:[[-225,50,0],[215,50,120]]
         };
       }},
      {n:"탄성 한계",k:"직접 해보기",h:"한계를 넘기면 못 돌아와요",legend:"단면적 100mm², 길이 1,000mm 막대 예시예요. 소성 늘어남은 단순화했어요.",
       b:`<p><b>항복 강도</b>를 넘겨 당기면 원자 층이 미끄러져, 힘을 빼도 변형이 남아요.</p>`,
       c:S=>{
         const m=YM[S.ym], sg=ySig(S), pm=yPerm(S), el=yEl(S);
         return ctl(picks("재료","ym",YM.map(x=>x.n),S.ym)+range("당기는 힘 F","yF",S.yF,2,32,2,S.yF+"kN","2kN","32kN")+GAP+act("yrel",S.yoff?"다시 당기기":"힘 놓아 보기"))
           +`<p>응력 <b>${sg}MPa</b> (항복 약 ${m.sy}MPa). ${S.yoff?(pm>0?`${el.toFixed(2)}mm만 돌아오고 <b>${pm.toFixed(2)}mm</b>는 남아요.`:"<b>원래 길이로 돌아왔어요!</b>"):(pm>0?"항복 넘음! 놓아 보세요.":"탄성 구간이에요. 놓아 보세요.")}</p>`;
       },
       scene:S=>{
         const m=YM[S.ym], sg=ySig(S), pm=yPerm(S), el=yEl(S), off=S.yoff===1;
         const elPx=off?0:clamp(el*26,4,64), pmPx=clamp(pm*85,0,100), x0=-210, Z=54;
         const B=[
           {id:"gl",x:x0-32,y:-34,z:Z-34,w:32,d:68,h:68,tone:"dark"},
           {id:"b0",x:x0,y:-17,z:Z-17,w:180,d:34,h:34,tone:"acc"}
         ];
         if(pmPx>0) B.push({id:"bp",x:x0+180,y:-17,z:Z-17,w:pmPx,d:34,h:34,tone:"bad"});
         if(elPx>0) B.push({id:"be",x:x0+180+pmPx,y:-17,z:Z-17,w:elPx,d:34,h:34,tone:"sun"});
         B.push({id:"gr",x:x0+180+pmPx+elPx,y:-34,z:Z-34,w:32,d:68,h:68,tone:"dark"});
         return {
           B,
           W:[
             {p:[[-30,-54,2],[-30,54,2]],tone:"mute"},
             ...(off?[]:[{p:[[x0+216+pmPx+elPx,0,Z],[x0+254+pmPx+elPx,0,Z]],tone:"bad",arrow:1,over:1}])
           ],
           L:[
             {id:"z0",x:-30,y:54,z:0,dy:22,text:"원래 끝",tone:"mute"},
             {id:"st",x:x0+180+(pmPx+elPx)/2,y:0,z:Z+17,dy:-30,text:off?(pm>0?"영구 변형 남음":"제자리 복귀"):(pm>0?"항복 넘음!":"탄성 늘어남"),tone:pm>0?"bad":off?"ok":"sun"}
           ],
           V:[[-245,60,0],[220,60,105]]
         };
       }}
    ]
  };
})();

/* ───────── 3. 휘는 막대 (BEAM) ───────── */
const BEAM=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const E_ST=200000, E_AL=70000;
  const sag=(F,L,E,I)=>(F*1000)*(L**3)/(48*E*I);
  const SECS=[
    {n:"속 찬 사각",desc:"40×40mm",I:40*40**3/12},
    {n:"속 빈 관",desc:"외 50 · 내 30mm",I:(50**4-30**4)/12},
    {n:"I자 모양",desc:"높이 80 · 날개 50mm",I:(50*80**3-40*60**3)/12}
  ];
  const curvedBeam=(id,x0,x1,zBase,th,dpx,defPx,mode,tone="acc",y0=-20,t=40)=>{
    const N=24, up=[], dn=[];
    for(let i=0;i<=N;i++){
      const u=i/N, x=x0+(x1-x0)*u;
      const drop=mode===1?defPx*(u*u*(3-u)/2):defPx*Math.sin(Math.PI*u);
      const z=zBase-drop;
      up.push([x,z+th]); dn.unshift([x,z]);
    }
    return prism(id,[...up,...dn],{y:y0,t,tone});
  };
  const secModel=(k,cx,cy)=>{
    if(k===0) return [{id:"sc0",x:cx-24,y:cy-24,z:20,w:48,d:48,h:48,tone:"acc"}];
    if(k===1) return [
      {id:"sc0",x:cx-30,y:cy-30,z:14,w:60,d:60,h:10,tone:"acc"},
      {id:"sc1",x:cx-30,y:cy-30,z:64,w:60,d:60,h:10,tone:"acc"},
      {id:"sc2",x:cx-30,y:cy-30,z:24,w:10,d:60,h:40,tone:"acc"},
      {id:"sc3",x:cx+20,y:cy-30,z:24,w:10,d:60,h:40,tone:"acc"}
    ];
    return [
      {id:"sc0",x:cx-30,y:cy-28,z:4,w:60,d:56,h:11,tone:"sun"},
      {id:"sc1",x:cx-8,y:cy-28,z:15,w:16,d:56,h:60,tone:"acc"},
      {id:"sc2",x:cx-30,y:cy-28,z:75,w:60,d:56,h:11,tone:"sun"}
    ];
  };
  return {
    id:"beam",title:"휘는 막대",sub:"길이, 두께, 단면 모양에 따라 막대가 얼마나 휘는지 계산해요.",
    legend:"강철 약 200GPa, 알루미늄 약 70GPa의 탄성 보 식으로 계산했어요. 처짐은 크게 그렸어요.",
    key:"보 처짐 단면 2차 모멘트 I자 빔 중립축 외팔보 캔틸레버",
    init:()=>({step:0,L:1200,F:5,bw:30,bh:30,sec:0,pos:20,sF:6,cant:0,cF:2,dm:0,ds:0}),
    goals:[["보와 처짐의 뜻",0],["길이와 두께의 세제곱 효과",1],["같은 무게, 다른 단면",3],["위는 압축, 아래는 인장",4],["외팔보와 보 설계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["받침","양 끝",0],["가장 많이 휘는 곳","가운데",1]];
      if(s===1){ const I=40*40**3/12, d=sag(S.F,S.L,E_ST,I); return [["길이 L",S.L+"mm",0],["힘 F",S.F+"kN",0],["처짐 δ",d.toFixed(2)+"mm",1]]; }
      if(s===2){ const I=S.bw*S.bh**3/12, d=sag(3,1200,E_ST,I); return [["단면적",S.bw*S.bh+"mm²",0],["뻣뻣함 I",num(I/1000)+"천 mm⁴",0],["처짐 δ",d.toFixed(2)+"mm",1]]; }
      if(s===3){ const sc=SECS[S.sec], d=sag(10,1500,E_ST,sc.I); return [["단면적","1,600mm² (같음)",0],["I 값",num(sc.I/1000)+"천 mm⁴",0],["처짐 δ",d.toFixed(2)+"mm",1]]; }
      if(s===4){ const M=S.sF*1000*1000/4, I=40*40**3/12, sg=M*Math.abs(S.pos)/I; return [["높이 위치",S.pos===0?"중립축 (0)":(S.pos>0?"위 +":"아래 ")+S.pos+"mm",0],["굽힘 응력",num(sg)+"MPa",1],["성질",S.pos>0?"눌림":S.pos<0?"당겨짐":"힘 없음",1]]; }
      if(s===5){ const I=40*40**3/12, d0=sag(S.cF,1000,E_ST,I), d=S.cant?d0*16:d0; return [["받침",S.cant?"한쪽 고정":"양 끝 받침",0],["처짐 δ",d.toFixed(2)+"mm",1],["비율",S.cant?"16배":"1배",1]]; }
      const E=S.dm?E_AL:E_ST, rho=S.dm?2.70:7.85, d=sag(6,1500,E,SECS[S.ds].I), m=16*150*rho/1000, ok=d<=5&&m<=15;
      return [["처짐 (≤5mm)",d.toFixed(2)+"mm",d<=5?0:1],["무게 (≤15kg)",m.toFixed(1)+"kg",m<=15?0:1],["판정",ok?"통과!":"조건 미달",1]];
    },
    steps:[
      {n:"양 끝 받침",k:"개념",h:"양 끝을 받치고 누르면 휘어요",
       b:`<p>벽돌 두 개 위에 판자를 걸치고 가운데를 밟으면 아래로 휘어요. 이 막대를 <b>보</b>, 내려앉은 길이를 <b>처짐</b>이라고 해요.</p>`,
       r:`책꽂이 선반, 다리 상판, 건물 천장까지 옆으로 걸친 구조는 모두 보의 원리를 써요.`,
       scene:()=>({
         B:[
           {id:"s1",x:-220,y:-24,z:0,w:42,d:48,h:76,tone:"dark"},
           {id:"s2",x:178,y:-24,z:0,w:42,d:48,h:76,tone:"dark"},
           curvedBeam("bm",-200,200,76,26,40,26,0,"acc")
         ],
         W:[
           {p:[[-195,21,89],[195,21,89]],tone:"mute",over:1},
           {p:[[0,0,152],[0,0,104]],tone:"bad thick",arrow:1,over:1}
         ],
         L:[{id:"dl",x:0,y:21,z:46,dy:26,text:"가운데 처짐 δ",tone:"sun"}],
         V:[[-225,30,0],[225,30,160]]
       })},
      {n:"가운데 처짐",k:"직접 해보기",h:"길어지면 처짐이 확 커져요",
       b:`<p>40×40mm 강철 보예요. 처짐은 <b>힘 × 길이³ ÷ (48 × E × I)</b>예요.</p>`,
       c:S=>{
         const I=40*40**3/12, d=sag(S.F,S.L,E_ST,I);
         return ctl(range("보 길이 L","L",S.L,500,2000,100,S.L+"mm","짧게","길게")+range("가운데 힘 F","F",S.F,1,10,1,S.F+"kN","약하게","세게"))
           +`<p>처짐 <b>${d.toFixed(2)}mm</b>. ${S.L>=1800?"길이의 세제곱이라 처짐이 확 커져요.":S.L<=700?"짧으면 거의 안 휘어요.":"길이가 2배면 처짐은 <b>8배</b>예요."}</p>`;
       },
       r:`책꽂이 가운데 칸막이를 세우면 길이가 반이 되어 처짐이 8분의 1로 줄어요.`,
       scene:S=>{
         const I=40*40**3/12, d=sag(S.F,S.L,E_ST,I), half=75+(S.L-500)/1500*145, drop=clamp(d*2.4,2,54);
         return {
           B:[
             {id:"s1",x:-half-22,y:-24,z:0,w:40,d:48,h:76,tone:"dark"},
             {id:"s2",x:half-18,y:-24,z:0,w:40,d:48,h:76,tone:"dark"},
             curvedBeam("bm",-half,half,76,24,40,drop,0,d>15?"bad":d>6?"sun":"acc")
           ],
           W:[{p:[[0,0,130+S.F*3.5-drop],[0,0,102-drop]],tone:"bad",arrow:1,over:1}],
           L:[{id:"dl",x:0,y:22,z:72-drop,dy:30,text:`δ = ${d.toFixed(2)}mm`,tone:d>15?"bad":"sun"}],
           V:[[-245,30,0],[245,30,170]]
         };
       }},
      {n:"세제곱 효과",k:"직접 해보기",h:"자를 세우면 훨씬 뻣뻣해요",
       b:`<p>길이 1,200mm 강철 보에 3kN을 올려요. <b>I = 폭 × 높이³ ÷ 12</b>예요.</p>`,
       c:S=>{
         const I=S.bw*S.bh**3/12, d=sag(3,1200,E_ST,I);
         return ctl(range("가로 폭 b","bw",S.bw,10,60,10,S.bw+"mm","좁게","넓게")+range("세로 높이 h","bh",S.bh,10,60,10,S.bh+"mm","납작","높게"))
           +`<p>처짐 <b>${d.toFixed(2)}mm</b>. ${S.bh>S.bw?"세로로 세워 훨씬 덜 휘어요.":S.bw>S.bh?"납작해 많이 휘어요. 폭과 높이를 바꿔 보세요.":"높이가 2배면 처짐은 <b>8분의 1</b>이에요."}</p>`;
       },
       scene:S=>{
         const I=S.bw*S.bh**3/12, d=sag(3,1200,E_ST,I), drop=clamp(Math.min(52,Math.sqrt(d)*9),2,52);
         const sec={id:"sec",x:-245,y:-S.bw/2,z:24,w:24,d:S.bw*1.1,h:S.bh*1.3,tone:"sun"};
         return {
           B:[
             sec,
             {id:"s1",x:-125,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             {id:"s2",x:195,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             curvedBeam("bm",-108,212,76,10+S.bh*.45,S.bw*.8,drop,0,d>20?"bad":"acc",-S.bw*.4,S.bw*.8)
           ],
           W:[{p:[[52,0,145+S.bh*.45-drop],[52,0,90+S.bh*.45-drop]],tone:"bad",arrow:1,over:1}],
           L:[above(sec,`${S.bw}×${S.bh}mm`,{tone:"sun"}),{id:"dl",x:52,y:24,z:68-drop,dy:30,text:`처짐 ${d.toFixed(2)}mm`,tone:d>20?"bad":""}],
           V:[[-260,40,0],[235,40,175]]
         };
       }},
      {n:"단면 모양",k:"직접 해보기",h:"가운데를 비우고 위아래로 모아요",
       b:`<p>세 모양 모두 <b>단면적이 1,600mm²로 무게가 같아요.</b> 힘 10kN에서 처짐을 비교해요.</p>`,
       c:S=>{
         const sc=SECS[S.sec], d=sag(10,1500,E_ST,sc.I), r=sc.I/SECS[0].I;
         return ctl(picks("단면 모양 (같은 무게)","sec",SECS.map(x=>x.n),S.sec))
           +`<p>${sc.desc}. 사각보다 <b>${r.toFixed(1)}배</b> 뻣뻣해 처짐이 <b>${d.toFixed(2)}mm</b>예요.</p>`;
       },
       r:`철골 건물에 I자 빔을, 자전거 프레임에 속 빈 관을 쓰는 까닭이에요.`,
       scene:S=>{
         const sc=SECS[S.sec], d=sag(10,1500,E_ST,sc.I), drop=clamp(d*2.7,3,48);
         return {
           B:[
             ...secModel(S.sec,-205,0),
             {id:"s1",x:-95,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             {id:"s2",x:195,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             curvedBeam("bm",-78,212,76,22,40,drop,0,S.sec===2?"sun":"acc")
           ],
           W:[{p:[[67,0,142-drop],[67,0,100-drop]],tone:"bad",arrow:1,over:1}],
           L:[{id:"sn",x:-205,y:34,z:0,dy:26,text:sc.n,tone:"sun"},{id:"dl",x:67,y:22,z:70-drop,dy:30,text:`처짐 ${d.toFixed(2)}mm`,tone:S.sec===2?"ok":"bad"}],
           V:[[-250,45,0],[235,45,155]]
         };
       }},
      {n:"위아래 응력",k:"직접 해보기",h:"위는 눌리고 아래는 당겨져요",
       b:`<p>위가 눌리고 아래가 당겨지며, 정가운데 <b>중립축</b>은 응력이 0이에요.</p>`,
       c:S=>{
         const M=S.sF*1000*1000/4, I=40*40**3/12, sg=M*Math.abs(S.pos)/I;
         return ctl(range("높이 위치","pos",S.pos,-20,20,5,S.pos===0?"가운데 0mm":(S.pos>0?"위 +":"아래 ")+S.pos+"mm","맨 아래","맨 위")+range("가운데 힘 F","sF",S.sF,2,12,2,S.sF+"kN","약하게","세게"))
           +`<p>${S.pos===0?"중립축이라 응력이 <b>0MPa</b>예요. 가운데를 비워도 괜찮아요.":S.pos>0?`위로 눌리는 응력 <b>${num(sg)}MPa</b>예요.`:`아래로 당기는 응력 <b>${num(sg)}MPa</b>예요.`}</p>`;
       },
       r:`콘크리트 보 아래쪽에 철근을 넣는 까닭이에요.`,
       scene:S=>{
         const drop=8+S.sF*1.8, k=(S.pos+20)/40, zSel=76-drop+k*36;
         const bTop=curvedBeam("bt",-185,185,94,18,40,drop,0,"bad");
         const bBot=curvedBeam("bb",-185,185,76,18,40,drop,0,"acc");
         const mark={id:"mk",x:-16,y:-24,z:zSel-4,w:32,d:48,h:8,tone:"sun"};
         const W=[{p:[[-180,21,94-drop],[180,21,94-drop]],tone:"solid",over:1}];
         if(S.pos>0) W.push({p:[[-65,24,zSel],[-20,24,zSel]],tone:"bad",arrow:1,over:1},{p:[[65,24,zSel],[20,24,zSel]],tone:"bad",arrow:1,over:1});
         if(S.pos<0) W.push({p:[[-20,24,zSel],[-65,24,zSel]],tone:"sun",arrow:1,over:1},{p:[[20,24,zSel],[65,24,zSel]],tone:"sun",arrow:1,over:1});
         return {
           B:[{id:"s1",x:-205,y:-24,z:0,w:36,d:48,h:76,tone:"dark"},{id:"s2",x:169,y:-24,z:0,w:36,d:48,h:76,tone:"dark"},bBot,bTop,mark],
           W,
           L:[{id:"lu",x:0,y:-20,z:116-drop,dy:-24,text:"위: 눌림(압축)",tone:"bad"},{id:"ld",x:0,y:24,z:72-drop,dy:30,text:"아래: 당김(인장)",tone:"sun"}],
           V:[[-215,35,0],[215,35,145]]
         };
       }},
      {n:"외팔보",k:"직접 해보기",h:"한쪽만 고정하면 16배 처져요",
       b:`<p>다이빙대처럼 한쪽 끝만 벽에 고정한 보를 <b>외팔보(캔틸레버)</b>라고 해요.</p>`,
       c:S=>{
         const I=40*40**3/12, d0=sag(S.cF,1000,E_ST,I), d=S.cant?d0*16:d0;
         return ctl(picks("받침 방식","cant",["양 끝 받침","한쪽만 고정"],S.cant)+range("힘 F","cF",S.cF,1,5,1,S.cF+"kN","1kN","5kN"))
           +`<p>처짐 <b>${d.toFixed(2)}mm</b>. ${S.cant?`양 끝 받침(${d0.toFixed(2)}mm)의 꼭 <b>16배</b>예요.`:`한쪽만 고정하면 <b>${(d0*16).toFixed(2)}mm</b>로 16배 커져요.`}</p>`;
       },
       r:`외팔보는 벽에 붙은 뿌리가 가장 힘들어 뿌리를 두껍게 만들어요.`,
       scene:S=>{
         const I=40*40**3/12, d0=sag(S.cF,1000,E_ST,I), d=S.cant?d0*16:d0;
         const drop=clamp(d*1.9,3,62);
         const B=S.cant
           ?[{id:"wl",x:-225,y:-36,z:0,w:54,d:72,h:150,tone:"dark"},curvedBeam("bm",-171,195,88,24,40,drop,1,"bad")]
           :[{id:"s1",x:-210,y:-24,z:0,w:40,d:48,h:88,tone:"dark"},{id:"s2",x:170,y:-24,z:0,w:40,d:48,h:88,tone:"dark"},curvedBeam("bm",-190,190,88,24,40,drop,0,"acc")];
         const ax=S.cant?192:0, az=112-drop;
         return {
           B,
           W:[{p:[[ax,0,az+46],[ax,0,az+2]],tone:"bad",arrow:1,over:1}],
           L:[
             {id:"lb",x:S.cant?192:0,y:24,z:84-drop,dy:30,text:`δ = ${d.toFixed(2)}mm`,tone:S.cant?"bad":"ok"},
             ...(S.cant?[{id:"rt",x:-171,y:36,z:112,dy:-30,text:"뿌리에 최대 힘",tone:"sun"}]:[])
           ],
           V:[[-230,40,0],[225,40,165]]
         };
       }},
      {n:"보 설계",k:"직접 해보기",h:"가볍고 덜 처지는 보를 골라요",
       b:`<p>길이 1,500mm, 힘 6kN이에요. <b>처짐 5.0mm 이하</b>와 <b>무게 15kg 이하</b>를 둘 다 맞춰 보세요.</p>`,
       c:S=>{
         const E=S.dm?E_AL:E_ST, rho=S.dm?2.70:7.85, d=sag(6,1500,E,SECS[S.ds].I), m=16*150*rho/1000, ok=d<=5&&m<=15;
         return ctl(picks("재료","dm",["강철 (무거움)","알루미늄 (가벼움)"],S.dm)+picks("단면 (1,600mm²)","ds",SECS.map(x=>x.n),S.ds))
           +(ok?`<p class="ok-msg">통과! 가벼운 알루미늄에 <b>I자 단면</b>으로 처짐(${d.toFixed(2)}mm)과 무게(${m.toFixed(1)}kg)를 모두 잡았어요.</p>`
             :`<p>처짐 ${d.toFixed(2)}mm, 무게 ${m.toFixed(1)}kg. ${m>15?"무게가 15kg을 넘어요.":""} ${d>5?"처짐이 5mm를 넘어요.":""}</p>`);
       },
       scene:S=>{
         const E=S.dm?E_AL:E_ST, rho=S.dm?2.70:7.85, d=sag(6,1500,E,SECS[S.ds].I), m=16*150*rho/1000, ok=d<=5&&m<=15;
         const drop=clamp(d*2.1,3,52);
         const b1=part("bar","gd",155,-45,{w:52,d:44,h:clamp(d*7,8,175),m:d<=5?"green":"bad",grow:1});
         const b2=part("bar","gm",235,-45,{w:52,d:44,h:clamp(m*7,8,175),m:m<=15?"green":"bad",grow:1});
         return {
           B:[
             {id:"s1",x:-235,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             {id:"s2",x:35,y:-24,z:0,w:34,d:48,h:76,tone:"dark"},
             curvedBeam("bm",-218,52,76,22,40,drop,0,ok?"sun":d>5?"bad":"acc"),
             b1,b2
           ],
           W:[{p:[[-83,0,136-drop],[-83,0,98-drop]],tone:"bad",arrow:1,over:1}],
           L:[
             {id:"st",x:-83,y:24,z:70-drop,dy:30,text:ok?"설계 통과!":SECS[S.ds].n,tone:ok?"ok":"mute"},
             above(b1,`처짐 ${d.toFixed(1)}mm`,{tone:d<=5?"ok":"bad"}),
             under(b2,`무게 ${m.toFixed(1)}kg`,{tone:m<=15?"ok":"bad"})
           ],
           V:[[-245,40,0],[275,30,190]]
         };
       }}
    ]
  };
})();

/* ───────── 4. 미끄러지게 하는 힘 (SHEAR) ───────── */
const SHEAR=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const G_ST=79000;
  const SHK=[
    {n:"속 찬 30mm",D:30,d:0,w:1},
    {n:"속 빈 50mm (같은 무게)",D:50,d:40,w:1},
    {n:"속 찬 60mm (지름 2배)",D:60,d:0,w:4}
  ];
  const shaftCalc=(T,D,d)=>{
    const J=Math.PI*(D**4-d**4)/32;
    const tau=(T*1000)*(D/2)/J;
    const deg=(T*1000)*1000/(G_ST*J)*180/Math.PI;
    return {J,tau,deg};
  };
  return {
    id:"shear",title:"미끄러지게 하는 힘",sub:"가위질, 볼트, 비틀리는 축처럼 면을 따라 미는 전단 힘을 계산해요.",
    legend:"강철 전단 강도 약 300MPa, 전단탄성계수 약 79GPa 기준으로 계산했어요.",
    key:"전단 전단 응력 볼트 비틀림 토크 속 빈 축 접착 용접",
    init:()=>({step:0,sF:30,sA:150,bn:2,bd:12,tq:450,td:28,shk:0,jm:0,jL:35,wn:1,wd:14}),
    goals:[["전단 힘과 전단 응력",0],["볼트 개수와 지름 계산",2],["비틀리는 축과 속 빈 관",3],["접착과 용접 이음",5],["이음의 가장 약한 곳",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["힘의 방향","면에 나란히",1],["비유","가위질·카드 밀기",0]];
      if(s===1){ const t=S.sF*1000/S.sA; return [["전단 힘",S.sF+"kN",0],["잘리는 넓이",S.sA+"mm²",0],["전단 응력 τ",num(t)+"MPa",1]]; }
      if(s===2){ const A=S.bn*Math.PI*S.bd*S.bd/4, t=60000/A; return [["볼트 넓이",num(A)+"mm²",0],["전단 응력",num(t)+"MPa",1],["한계 300MPa",t>300?"끊어짐":"버팀",t>300?1:0]]; }
      if(s===3){ const c=shaftCalc(S.tq,S.td,0); return [["바깥 전단 응력",num(c.tau)+"MPa",1],["비틀린 각도",c.deg.toFixed(1)+"°",1]]; }
      if(s===4){ const k=SHK[S.shk], c=shaftCalc(800,k.D,k.d); return [["바깥 응력",num(c.tau)+"MPa",1],["비틀림 각",c.deg.toFixed(1)+"°",0],["무게 비",k.w+"배",0]]; }
      if(s===5){ const lim=S.jm?200:18, A=40*S.jL, t=30000/A; return [["이음 넓이",num(A)+"mm²",0],["전단 응력",num1(t)+"MPa",1],["결과",t>lim?"떨어짐":"버팀",t>lim?1:0]]; }
      const tb=45000/(S.wn*Math.PI*S.wd*S.wd/4), sn=45000/((50-S.wd)*6), ok=tb<=300&&sn<=250;
      return [["볼트 (≤300)",num(tb)+"MPa",tb>300?1:0],["구멍 옆 판 (≤250)",num(sn)+"MPa",sn>250?1:0],["판정",ok?"둘 다 안전":"파괴!",1]];
    },
    steps:[
      {n:"가위질",k:"개념",h:"면을 따라 옆으로 미는 힘이에요",
       b:`<p>가위 날이 엇갈려 종이를 자르듯, 카드 묶음의 위를 옆으로 밀면 층이 미끄러져요. 이렇게 면에 나란한 힘을 <b>전단 힘</b>이라고 해요.</p>`,
       r:`당김·누름은 면에 수직이고 전단은 면에 나란해요. 펀치와 볼트도 전단을 다뤄요.`,
       scene:()=>({
         B:seq(6,i=>({id:"cd"+i,x:-110+i*18,y:-44,z:i*20,w:170,d:88,h:18,tone:i===5?"sun":i===0?"dark":"acc"})),
         W:[
           {p:[[-15,0,126],[95,0,126]],tone:"bad thick",arrow:1,over:1},
           {p:[[25,0,9],[-95,0,9]],tone:"bad thick",arrow:1,over:1}
         ],
         L:[{id:"sh",x:75,y:-44,z:126,dy:-26,text:"위로 옆 밀기",tone:"bad"},{id:"sb",x:-75,y:44,z:0,dy:26,text:"아래로 반대 힘",tone:"mute"}],
         V:[[-130,50,0],[170,50,145]]
       })},
      {n:"전단 응력",k:"직접 해보기",h:"힘을 잘리는 넓이로 나눠요",
       b:`<p>전단 응력 <b>τ = 힘 ÷ 잘리는 넓이</b>예요. 단위는 인장 응력과 같은 MPa예요.</p>`,
       c:S=>{
         const t=S.sF*1000/S.sA, cut=t>300;
         return ctl(range("미는 힘 F","sF",S.sF,5,60,5,S.sF+"kN","약하게","세게")+range("잘리는 넓이 A","sA",S.sA,50,300,25,S.sA+"mm²","좁게","넓게"))
           +`<p>${S.sF}000N ÷ ${S.sA}mm² = <b>${num(t)}MPa</b>. ${cut?"한계(약 300MPa)를 넘어 잘려요!":"아직 잘리지 않고 버텨요."}</p>`;
       },
       scene:S=>{
         const t=S.sF*1000/S.sA, cut=t>300, drop=clamp(t/300*24,2,34), h=20+S.sA*.14;
         return {
           B:[
             {id:"die",x:-195,y:-40,z:0,w:160,d:80,h:52,tone:"dark"},
             {id:"pl",x:-175,y:-24,z:52,w:140,d:48,h,tone:"acc"},
             {id:"pr",x:-35,y:-24,z:52-drop,w:140,d:48,h,tone:cut?"bad":"sun"},
             {id:"pun",x:-35,y:-36,z:52+h-drop,w:80,d:72,h:44,tone:"dark"}
           ],
           W:[
             {p:[[5,0,104+h-drop+44],[5,0,98+h-drop]],tone:"bad thick",arrow:1,over:1},
             {p:[[-35,28,10],[-35,28,116]],tone:"sun",over:1}
           ],
           L:[{id:"ct",x:-75,y:44,z:0,dy:28,text:"잘리는 면",tone:"sun"},{id:"tv",x:125,y:-15,z:68+h-drop,dy:-28,text:`τ = ${num(t)}MPa`,tone:cut?"bad":"ok"}],
           V:[[-200,55,0],[190,55,175]]
         };
       }},
      {n:"볼트 전단",k:"직접 해보기",h:"볼트 개수와 지름을 정해요",
       b:`<p>철판 둘을 볼트로 묶어 <b>60kN</b>으로 당겨요. 볼트 단면이 옆으로 밀려요.</p>`,
       c:S=>{
         const A=S.bn*Math.PI*S.bd*S.bd/4, t=60000/A, cut=t>300;
         return ctl(pickN("볼트 개수","bn",[1,2,3,4],S.bn,"개")+GAP+range("볼트 지름 d","bd",S.bd,8,20,2,S.bd+"mm","가늘게","굵게"))
           +`<p>넓이 ${num(A)}mm² → <b>${num(t)}MPa</b>. ${cut?"300MPa를 넘어 볼트가 끊어져요!":"한계 안이라 버텨요."}</p>`;
       },
       r:`지름이 2배면 단면적은 4배예요. 양쪽에서 감싸면 잘리는 면이 2배예요.`,
       scene:S=>{
         const A=S.bn*Math.PI*S.bd*S.bd/4, t=60000/A, cut=t>300, gapX=cut?24:0;
         const bw=38+S.bd*1.5;
         const bolts=seq(S.bn,i=>({...part("material1Bolt","bt"+i,-(S.bn-1)*44+i*88,0,{w:bw,d:bw,h:96,cut:cut?1:0,m:cut?"bad":"steel"}),z:10}));
         return {
           B:[
             {id:"p1",x:-225-gapX,y:-52,z:24,w:315,d:104,h:22,tone:"acc"},
             {id:"p2",x:-90+gapX,y:-52,z:46,w:315,d:104,h:22,tone:"sun"},
             ...bolts
           ],
           W:[
             {p:[[-232-gapX,0,35],[-276-gapX,0,35]],tone:"bad",arrow:1,over:1},
             {p:[[232+gapX,0,57],[276+gapX,0,57]],tone:"bad",arrow:1,over:1}
           ],
           L:[{id:"lb",x:0,y:0,z:108,dy:-26,text:cut?`${num(t)}MPa · 끊어짐!`:`${num(t)}MPa · 안전`,tone:cut?"bad":"ok"}],
           V:[[-280,60,0],[280,60,130]]
         };
       }},
      {n:"비틀리는 축",k:"직접 해보기",h:"비틀면 바깥쪽이 가장 힘들어요",
       b:`<p>축을 비틀면 단면 안에 전단 응력이 생겨요. <b>중심은 0</b>이고 <b>바깥</b>이 가장 커요.</p>`,
       c:S=>{
         const c=shaftCalc(S.tq,S.td,0);
         return ctl(range("비트는 힘(토크) T","tq",S.tq,100,1000,50,S.tq+"N·m","약하게","세게")+range("축 지름 d","td",S.td,20,44,4,S.td+"mm","가늘게","굵게"))
           +`<p>바깥 <b>${num(c.tau)}MPa</b>, 1m당 <b>${c.deg.toFixed(1)}°</b> 비틀려요. ${c.tau>250?"지름을 키워 보세요.":"지름이 조금만 커져도 확 줄어요."}</p>`;
       },
       scene:S=>{
         const c=shaftCalc(S.tq,S.td,0), sz=46+S.td*1.7;
         const sh={...part("material1Bolt","sh",-20,0,{kind:"shaft",w:290,d:sz,h:sz,twist:clamp(c.deg/16,0,1),m:c.tau>250?"bad":"acc"}),z:24};
         const wl={id:"wl",x:-195,y:-55,z:0,w:34,d:110,h:126,tone:"dark"};
         return {
           B:[wl,sh],
           W:[{p:[[135,-36,24+sz],[135,36,24+sz],[135,44,24+sz*.5]],tone:"bad",arrow:1,over:1}],
           L:[above(sh,`바깥 ${num(c.tau)}MPa`,{tone:c.tau>250?"bad":"sun"}),under(sh,`비틀림 ${c.deg.toFixed(1)}°`)],
           V:[[-200,60,0],[170,60,145]]
         };
       }},
      {n:"속 빈 축",k:"직접 해보기",h:"지름이 두 배면 여덟 배 세져요",
       b:`<p>비틀림 응력은 <b>지름의 세제곱</b>에 반비례해요. 토크 800N·m에서 같은 무게의 두 축을 비교해요.</p>`,
       c:S=>{
         const k=SHK[S.shk], c=shaftCalc(800,k.D,k.d), c0=shaftCalc(800,30,0);
         return ctl(picks("축 모양 (토크 800N·m)","shk",SHK.map(x=>x.n),S.shk))
           +`<p>응력 <b>${num(c.tau)}MPa</b>, 비틀림 ${c.deg.toFixed(1)}°. ${S.shk===1?`무게는 같은데 응력이 <b>${(c0.tau/c.tau).toFixed(1)}분의 1</b>이에요!`:S.shk===2?"응력은 8분의 1이지만 4배 무거워요.":"가운데 재료가 일을 거의 안 해요."}</p>`;
       },
       r:`자동차 구동축과 자전거 핸들이 속 빈 파이프인 까닭이에요.`,
       scene:S=>{
         const k=SHK[S.shk], c=shaftCalc(800,k.D,k.d), sz=42+k.D*1.5;
         const sh={...part("material1Bolt","sh",-90,0,{kind:"shaft",w:240,d:sz,h:sz,hollow:S.shk===1?1:0,twist:clamp(c.deg/16,0,1),m:S.shk===1?"green":c.tau>140?"bad":"acc"}),z:22};
         const b1=part("bar","bt",145,-40,{w:54,d:48,h:clamp(c.tau*1.1,10,180),m:c.tau>140?"bad":"acc",grow:1});
         const b2=part("bar","bw",225,-40,{w:54,d:48,h:k.w*38,m:"sun",grow:1});
         return {
           B:[sh,b1,b2],
           L:[under(sh,k.n),above(b1,num(c.tau)+"MPa",{tone:c.tau>140?"bad":"ok"}),under(b2,`무게 ${k.w}배`)],
           V:[[-215,65,0],[265,30,195]]
         };
       }},
      {n:"접착과 용접",k:"직접 해보기",h:"넓게 겹치면 약한 풀도 강해요",
       b:`<p>폭 40mm 판 둘을 겹쳐 <b>30kN</b>으로 당겨요.</p>`,
       c:S=>{
         const lim=S.jm?200:18, A=40*S.jL, t=30000/A, bad=t>lim;
         return ctl(picks("이음 방법","jm",["접착제 (18MPa)","용접 (200MPa)"],S.jm)+range("겹친 길이 L","jL",S.jL,10,80,5,S.jL+"mm","짧게","길게"))
           +`<p>넓이 ${num(A)}mm² → <b>${num1(t)}MPa</b>. ${bad?"한계를 넘어 떨어져요!":"넓게 겹쳐 버텨요."}</p>`;
       },
       r:`비행기와 차체에도 접착제를 넓게 발라 가볍게 이어 붙여요.`,
       scene:S=>{
         const lim=S.jm?200:18, A=40*S.jL, t=30000/A, bad=t>lim, lap=30+S.jL*1.7;
         return {
           B:[
             {id:"p1",x:-220,y:-36,z:18,w:160+lap,d:72,h:18,tone:"acc"},
             {id:"gl",x:-60,y:-34,z:36,w:lap,d:68,h:8,tone:bad?"bad":S.jm?"dark":"sun"},
             {id:"p2",x:-60,y:-36,z:44,w:160+lap,d:72,h:18,tone:""}
           ],
           W:[
             {p:[[-228,0,27],[-268,0,27]],tone:"bad",arrow:1,over:1},
             {p:[[108+lap,0,53],[148+lap,0,53]],tone:"bad",arrow:1,over:1}
           ],
           L:[
             {id:"la",x:-60+lap/2,y:0,z:68,dy:-28,text:`겹침 ${S.jL}mm · ${num1(t)}MPa`,tone:bad?"bad":"ok"},
             {id:"lb",x:-60+lap/2,y:38,z:0,dy:24,text:S.jm?"용접 이음":"접착 이음",tone:"mute"}
           ],
           V:[[-270,50,0],[275,50,105]]
         };
       }},
      {n:"가장 약한 곳",k:"직접 해보기",h:"이음에서 먼저 끊어지는 곳을 찾아요",
       b:`<p>폭 50mm, 두께 6mm 철판(항복 250MPa)을 <b>45kN</b>으로 당겨요. 볼트가 너무 굵으면 구멍 옆 판이 얇아져요.</p>`,
       c:S=>{
         const tb=45000/(S.wn*Math.PI*S.wd*S.wd/4), sn=45000/((50-S.wd)*6), ok=tb<=300&&sn<=250;
         return ctl(pickN("세로 줄 볼트 수","wn",[1,2],S.wn,"개")+GAP+range("볼트 지름 d","wd",S.wd,8,24,2,S.wd+"mm","가늘게","굵게"))
           +(ok?`<p class="ok-msg">균형 통과! 볼트(${num(tb)}MPa)와 옆 판(${num(sn)}MPa) 모두 안전해요.</p>`
             :`<p>${tb>300?`<b>볼트(${num(tb)}MPa)</b>가 먼저 끊어져요.`:""} ${sn>250?`<b>구멍 옆 판(${num(sn)}MPa)</b>이 먼저 찢어져요.`:""}</p>`);
       },
       scene:S=>{
         const tb=45000/(S.wn*Math.PI*S.wd*S.wd/4), sn=45000/((50-S.wd)*6), ok=tb<=300&&sn<=250;
         const bw=32+S.wd*1.4;
         const bolts=seq(S.wn,i=>({...part("material1Bolt","wb"+i,-135+i*85,0,{w:bw,d:bw,h:90,cut:tb>300?1:0,m:tb>300?"bad":"steel"}),z:12}));
         const b1=part("bar","gb",135,-40,{w:54,d:46,h:clamp(tb/300*130,10,180),m:tb>300?"bad":"green",grow:1});
         const b2=part("bar","gp",225,-40,{w:54,d:46,h:clamp(sn/250*130,10,180),m:sn>250?"bad":"green",grow:1});
         return {
           B:[
             {id:"pl",x:-230,y:-48,z:26,w:245,d:96,h:22,tone:sn>250?"bad":"acc"},
             {id:"pr",x:-170,y:-48,z:48,w:210,d:96,h:22,tone:"sun"},
             ...bolts,b1,b2
           ],
           L:[
             {id:"jn",x:-100,y:48,z:0,dy:26,text:ok?"균형 통과!":"약한 곳 파괴",tone:ok?"ok":"bad"},
             above(b1,`볼트 ${num(tb)}`,{tone:tb>300?"bad":"ok"}),
             under(b2,`옆 판 ${num(sn)}`,{tone:sn>250?"bad":"ok"})
           ],
           V:[[-240,60,0],[270,40,190]]
         };
       }}
    ]
  };
})();

/* ───────── 5. 압력을 담는 통 (VESSEL) ───────── */
const VESSEL=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const VMAT=[
    {n:"강철",al:125,rho:7.85,m:"acc"},
    {n:"알루미늄 합금",al:120,rho:2.70,m:"teal"},
    {n:"순구리",al:35,rho:8.96,m:"sun"}
  ];
  const sh2=S=>S.pr*S.rad/S.th;
  const sh5=S=>2.5*300/S.vt;
  const mass5=S=>2*Math.PI*300*S.vt*1000*VMAT[S.vm].rho*1e-6;
  const potUp=S=>S.wp*(Math.PI*1.5*1.5)/1000;
  const potG=S=>S.wm*9.81/1000;
  return {
    id:"vessel",title:"압력을 담는 통",sub:"가스통, 보일러, 압력 밥솥의 벽이 안쪽 압력을 어떻게 버티는지 계산해요.",
    legend:"벽이 반지름보다 얇은 압력 용기 식으로 계산했어요. 부풀어 오름은 크게 그렸어요.",
    key:"압력 용기 둘레 응력 후프 응력 구형 탱크 돔 압력 밥솥 안전 추",
    init:()=>({step:0,pr:2.0,rad:200,th:4,p3:2.5,dir:0,shp:0,p4:3.0,vm:0,vt:6,lid:0,noz:0,wm:70,wp:80}),
    goals:[["풍선과 소시지가 터지는 방향",0],["원통 둘레 응력 계산",1],["둘레는 길이의 두 배",2],["구형 탱크와 벽 두께 정하기",3],["뚜껑·구멍과 압력 밥솥 추",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["안쪽 압력","벽을 바깥으로 밈",0],["터지는 방향","세로로 길게",1]];
      if(s===1){ const sh=sh2(S); return [["둘레 응력",num(sh)+"MPa",1],["강철 항복","250MPa",0],["상태",sh>250?"위험!":"버팀",sh>250?1:0]]; }
      if(s===2){ const sh=S.p3*200/4, sa=sh/2; return [["둘레 응력",num(sh)+"MPa",1],["길이 응력",num(sa)+"MPa",0],["비율","2 : 1",0]]; }
      if(s===3){ const sig=S.p4*300/6/(S.shp?2:1); return [["모양",S.shp?"구형 탱크":"원통 탱크",0],["벽 응력",num(sig)+"MPa",1],["원통 대비",S.shp?"절반 (50%)":"기준 (100%)",1]]; }
      if(s===4){ const m=VMAT[S.vm], sh=sh5(S); return [["둘레 응력",num(sh)+"MPa",sh>m.al?1:0],["허용 한계",m.al+"MPa",0],["벽 무게",mass5(S).toFixed(1)+"kg",0]]; }
      if(s===5){ const lk=S.lid?0.6:2.5, hk=S.noz?1.3:3.0; return [["뚜껑 끝",lk.toFixed(1)+"배",S.lid?0:1],["구멍 둘레",hk.toFixed(1)+"배",S.noz?0:1]]; }
      const fu=potUp(S), fg=potG(S), op=fu>=fg;
      return [["올리는 힘",fu.toFixed(2)+"N",1],["추 무게",fg.toFixed(2)+"N",0],["안전 추",op?"들리며 김 빠짐":"닫혀 있음",op?1:0]];
    },
    steps:[
      {n:"터지는 곳",k:"개념",h:"긴 소시지는 세로로 터져요",
       b:`<p>소시지를 삶거나 긴 풍선을 세게 불면 늘 <b>옆구리가 세로로</b> 갈라져요. 안쪽 압력이 벽을 바깥으로 밀며 당기기 때문이에요.</p>`,
       r:`탄산음료 캔, 가스통, 보일러, 잠수함까지 압력을 담는 통은 모두 같은 원리를 따라요.`,
       scene:()=>{
         const tk=part("material1Tank","tk",0,0,{kind:"cyl",hor:1,w:260,d:112,h:112,bulge:.5,rip:1,m:"acc"});
         return {
           B:[tk],
           W:[
             {p:[[0,0,104],[0,0,144]],tone:"bad",arrow:1,over:1},
             {p:[[0,56,56],[0,96,56]],tone:"bad",arrow:1,over:1},
             {p:[[0,-56,56],[0,-96,56]],tone:"bad",arrow:1,over:1}
           ],
           L:[above(tk,"둘레로 당기는 힘이 가장 커요",{tone:"bad"}),under(tk,"세로로 길게 찢어짐")],
           V:[[-170,-100,0],[170,100,155]]
         };
       }},
      {n:"둘레 응력",k:"직접 해보기",h:"반지름이 클수록 벽이 팽팽해요",
       b:`<p>원통의 <b>둘레 응력 = 압력 × 반지름 ÷ 두께</b>예요. 큰 통일수록 벽이 두꺼워야 해요.</p>`,
       c:S=>{
         const sh=sh2(S), bad=sh>250;
         return ctl(pickN("반지름 r","rad",[100,200,300],S.rad,"mm")+range("안쪽 압력 p","pr",S.pr,.5,4,.5,S.pr.toFixed(1)+"MPa","0.5MPa","4MPa")+range("벽 두께 t","th",S.th,2,10,1,S.th+"mm","얇게","두껍게"))
           +`<p>${S.pr.toFixed(1)}×${S.rad}÷${S.th} = <b>${num(sh)}MPa</b>. ${bad?"강철 항복(250MPa)을 넘었어요!":"항복 한계 안에서 버텨요."}</p>`;
       },
       scene:S=>{
         const sh=sh2(S), bad=sh>250, sz=96+S.rad*.16;
         const tk=part("material1Tank","tk",-105,0,{kind:"cyl",w:sz,d:sz,h:145,bulge:clamp(sh/300,0,1),rip:bad?1:0,m:bad?"bad":sh>160?"sun":"acc"});
         const b1=part("bar","bs",115,-20,{w:58,d:50,h:clamp(sh/300*160,8,185),m:bad?"bad":"acc",grow:1});
         const b2=part("bar","bl",205,-20,{w:58,d:50,h:250/300*160,m:"steel",grow:1});
         return {
           B:[tk,b1,b2],
           L:[under(tk,`r=${S.rad}mm · t=${S.th}mm`),above(b1,num(sh)+"MPa",{tone:bad?"bad":"sun"}),under(b2,"강철 한계 250")],
           V:[[-195,70,0],[245,50,195]]
         };
       }},
      {n:"둘레 vs 길이",k:"직접 해보기",h:"둘레 힘이 길이의 두 배예요",
       b:`<p>r 200mm, t 4mm 원통이에요. 둘레는 <b>p·r ÷ t</b>, 길이는 <b>p·r ÷ 2t</b>예요.</p>`,
       c:S=>{
         const sh=S.p3*200/4, sa=sh/2;
         return ctl(picks("방향","dir",["둘레 방향","길이 방향"],S.dir)+range("압력 p","p3",S.p3,1,5,.5,S.p3.toFixed(1)+"MPa","1MPa","5MPa"))
           +`<p>둘레 <b>${num(sh)}MPa</b>, 길이 <b>${num(sa)}MPa</b>. ${S.dir?"뚜껑을 미는 힘은 절반이에요.":"그래서 세로로 터져요."}</p>`;
       },
       r:`파이프의 세로 용접선을 더 꼼꼼히 검사하는 까닭이에요.`,
       scene:S=>{
         const sh=S.p3*200/4, sa=sh/2;
         const tk={...part("material1Tank","tk",-105,0,{kind:"cyl",hor:1,w:210,d:96,h:96,bulge:S.p3/8,m:S.dir?"acc":"sun"}),z:16};
         const b1=part("bar","bh",120,-30,{w:54,d:46,h:clamp(sh*.65,10,175),m:S.dir?"steel":"bad",grow:1});
         const b2=part("bar","ba",205,-30,{w:54,d:46,h:clamp(sa*.65,10,175),m:S.dir?"acc":"steel",grow:1});
         const W=S.dir
           ?[{p:[[-215,0,64],[-255,0,64]],tone:"acc",arrow:1,over:1},{p:[[6,0,64],[46,0,64]],tone:"acc",arrow:1,over:1}]
           :[{p:[[-105,0,114],[-105,0,152]],tone:"bad",arrow:1,over:1},{p:[[-105,48,64],[-105,86,64]],tone:"bad",arrow:1,over:1}];
         return {
           B:[tk,b1,b2],W,
           L:[above(b1,`둘레 ${num(sh)}`,{tone:S.dir?"mute":"bad"}),under(b2,`길이 ${num(sa)}`,{tone:S.dir?"":"mute"})],
           V:[[-260,90,0],[245,40,185]]
         };
       }},
      {n:"구형 탱크",k:"직접 해보기",h:"공 모양은 응력이 절반이에요",
       b:`<p>r 300mm, t 6mm 통이에요. 구형은 어느 방향이나 <b>p·r ÷ 2t</b>예요.</p>`,
       c:S=>{
         const sC=S.p4*300/6, sS=sC/2, curS=S.shp?sS:sC;
         return ctl(picks("통 모양","shp",["원통 탱크","구형 탱크"],S.shp)+range("압력 p","p4",S.p4,1,5,.5,S.p4.toFixed(1)+"MPa","1MPa","5MPa"))
           +`<p>최대 응력 <b>${num(curS)}MPa</b>. ${S.shp?`원통(${num(sC)}MPa)의 절반이에요.`:`구형이면 <b>${num(sS)}MPa</b>로 줄어요.`}</p>`;
       },
       r:`고압 가스 탱크가 공 모양인 까닭이에요. 만들기는 더 까다로워요.`,
       scene:S=>{
         const sC=S.p4*300/6, sS=sC/2;
         const tk=part("material1Tank","tk",-105,0,{kind:S.shp?"sphere":"cyl",w:136,d:136,h:150,m:S.shp?"green":"acc"});
         const b1=part("bar","bc",115,-25,{w:56,d:48,h:clamp(sC*.65,10,175),m:S.shp?"steel":"sun",grow:1});
         const b2=part("bar","bs",205,-25,{w:56,d:48,h:clamp(sS*.65,10,175),m:S.shp?"green":"steel",grow:1});
         return {
           B:[tk,b1,b2],
           L:[under(tk,S.shp?"구형 탱크":"원통 탱크"),above(b1,`원통 ${num(sC)}MPa`,{tone:S.shp?"mute":"sun"}),under(b2,`구형 ${num(sS)}MPa`,{tone:S.shp?"ok":"mute"})],
           V:[[-185,75,0],[245,45,190]]
         };
       }},
      {n:"두께 정하기",k:"직접 해보기",h:"안전한 최소 두께를 정해요",
       b:`<p>압력 2.5MPa, 반지름 300mm 원통이에요. 여유 2배의 <b>허용 응력</b> 안에 들게 두께를 정해요.</p>`,
       c:S=>{
         const m=VMAT[S.vm], sh=sh5(S), wt=mass5(S), ok=sh<=m.al, minT=2.5*300/m.al;
         return ctl(picks("재료","vm",VMAT.map(x=>`${x.n} (${x.al})`),S.vm)+range("벽 두께 t","vt",S.vt,2,24,1,S.vt+"mm","얇게","두껍게"))
           +(ok?`<p class="ok-msg">안전! ${num(sh)}MPa ≤ ${m.al}MPa, 무게 ${wt.toFixed(1)}kg (최소 ${minT.toFixed(1)}mm).</p>`
             :`<p><b>${num(sh)}MPa</b>로 한계(${m.al}MPa) 초과! 최소 <b>${minT.toFixed(1)}mm</b> 필요해요.</p>`);
       },
       scene:S=>{
         const m=VMAT[S.vm], sh=sh5(S), wt=mass5(S), ok=sh<=m.al;
         const tk=part("material1Tank","tk",-115,0,{kind:"cyl",w:110+S.vt*1.2,d:110+S.vt*1.2,h:145,rip:ok?0:1,m:ok?m.m:"bad"});
         const b1=part("bar","bs",105,-30,{w:54,d:48,h:clamp(sh/200*140,8,180),m:ok?"green":"bad",grow:1});
         const b2=part("bar","bw",195,-30,{w:54,d:48,h:clamp(wt*.45,8,180),m:"sun",grow:1});
         return {
           B:[tk,b1,b2],
           L:[under(tk,`두께 ${S.vt}mm`),above(b1,`${num(sh)}MPa`,{tone:ok?"ok":"bad"}),under(b2,`무게 ${wt.toFixed(0)}kg`)],
           V:[[-190,75,0],[235,45,190]]
         };
       }},
      {n:"뚜껑과 구멍",k:"직접 해보기",h:"납작 뚜껑과 구멍 둘레가 약해요",legend:"원통 벽의 기본 둘레 응력을 1배로 둔 어림 비교예요.",
       b:`<p><b>납작한 뚜껑</b>은 모서리가 휘고, 배관 <b>구멍</b>은 둘레에 응력이 몰려요.</p>`,
       c:S=>{
         const lk=S.lid?.6:2.5, hk=S.noz?1.3:3.0;
         return ctl(picks("뚜껑","lid",["납작 뚜껑","둥근 돔"],S.lid)+picks("배관 구멍","noz",["구멍만 뚫음","보강 고리 덧댐"],S.noz))
           +`<p>뚜껑 <b>${lk.toFixed(1)}배</b>, 구멍 <b>${hk.toFixed(1)}배</b>. ${S.lid&&S.noz?"약한 곳을 모두 보강했어요!":"둥글게 하거나 두껍게 덧대요."}</p>`;
       },
       r:`가스통 끝이 둥글고 파이프 자리에 두꺼운 고리를 덧대는 까닭이에요.`,
       scene:S=>{
         const lk=S.lid?.6:2.5, hk=S.noz?1.3:3.0, bad=!S.lid||!S.noz;
         const tk=part("material1Tank","tk",-110,0,{kind:"cyl",w:124,d:124,h:150,flat:S.lid?0:1,hole:1,ring:S.noz,m:bad?"sun":"acc"});
         const b1=part("bar","bl",110,-30,{w:54,d:48,h:lk*52,m:S.lid?"green":"bad",grow:1});
         const b2=part("bar","bh",200,-30,{w:54,d:48,h:hk*52,m:S.noz?"green":"bad",grow:1});
         return {
           B:[tk,b1,b2],
           L:[under(tk,S.lid?"둥근 돔":"납작 뚜껑"),above(b1,`뚜껑 ${lk}배`,{tone:S.lid?"ok":"bad"}),under(b2,`구멍 ${hk}배`,{tone:S.noz?"ok":"bad"})],
           V:[[-185,75,0],[245,45,180]]
         };
       }},
      {n:"압력 밥솥 추",k:"직접 해보기",h:"추가 들리며 압력을 지켜요",legend:"증기 구멍 지름 3mm(넓이 약 7.1mm²) 기준 실제 계산이에요.",
       b:`<p>지름 3mm 구멍 위의 <b>안전 추</b>가 압력 힘과 맞서다 들리면 김이 빠져요.</p>`,
       c:S=>{
         const fu=potUp(S), fg=potG(S), op=fu>=fg, pOpen=fg/(Math.PI*2.25)*1000;
         return ctl(range("추 무게 m","wm",S.wm,40,100,10,S.wm+"g","가볍게","무겁게")+range("안쪽 압력 p","wp",S.wp,0,140,10,S.wp+"kPa","0kPa","140kPa"))
           +`<p>올림 ${fu.toFixed(2)}N vs 추 ${fg.toFixed(2)}N. ${op?`<b>김이 빠져요!</b> 약 ${num(pOpen)}kPa 유지.`:`약 <b>${num(pOpen)}kPa</b>에서 열려요.`}</p>`;
       },
       r:`구멍이 막힐 때를 대비해 보조 안전 밸브가 하나 더 있어요.`,
       scene:S=>{
         const fu=potUp(S), fg=potG(S), op=fu>=fg;
         const pot=part("material1Tank","pt",-100,0,{kind:"pot",w:158,d:158,h:136,lift:op?1:0,steam:op?1:0,m:op?"sun":"steel"});
         const b1=part("bar","bu",120,-30,{w:54,d:48,h:clamp(fu*140,6,175),m:op?"bad":"acc",grow:1});
         const b2=part("bar","bg",205,-30,{w:54,d:48,h:clamp(fg*140,6,175),m:"navy",grow:1});
         return {
           B:[pot,b1,b2],
           L:[under(pot,op?"김이 빠지며 압력 유지":"압력이 오르는 중"),above(b1,`올림 ${fu.toFixed(2)}N`,{tone:op?"bad":""}),under(b2,`추 ${fg.toFixed(2)}N`)],
           V:[[-190,85,0],[245,50,190]]
         };
       }}
    ]
  };
})();

/* ───────── 6. 여유를 두는 설계 (SAFEFAC) ───────── */
const SAFEFAC=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const TRIALS=(()=>{
    const r=rng(42);
    const tri=()=>r()+r()+r()-1.5;
    return seq(40,()=>({s:250*(1+tri()*.12),l:1+tri()*.18}));
  })();
  const fails=sf=>TRIALS.filter(t=>t.s<(250/sf)*t.l).length;
  const USES=[
    {n:"비행기",sf:1.5,txt:"약 1.5배",why:"무게 제약이 크고 정밀 계산과 잦은 점검을 해요.",m:"acc"},
    {n:"건물·다리",sf:1.8,txt:"약 1.7~2.0배",why:"하중을 비교적 잘 알지만 오래 써서 여유를 둬요.",m:"steel"},
    {n:"기계 부품",sf:2.5,txt:"약 2~3배",why:"진동과 충격처럼 정확히 재기 어려운 힘이 섞여요.",m:"sun"},
    {n:"엘리베이터 줄",sf:10,txt:"약 8~12배",why:"끊어지면 큰 사고가 나고 줄이 닳아 크게 잡아요.",m:"bad"}
  ];
  const DMAT=[{n:"강철 (250MPa)",sy:250,rho:7.85},{n:"알루미늄 합금 (240MPa)",sy:240,rho:2.70}];
  const dCalc=S=>{
    const m=DMAT[S.dm], A=Math.PI*S.dd*S.dd/4, sg=40000/A, sf=m.sy/sg, wt=A*1500*m.rho*1e-6;
    return {A,sg,sf,wt,ok:sf>=2.5&&wt<=6.0};
  };
  const pWeight=S=>{
    const m=DMAT[S.pm], A=80000*S.sf4/m.sy;
    return A*2000*m.rho*1e-6;
  };
  return {
    id:"safefac",title:"여유를 두는 설계",sub:"예상 밖의 힘과 오차를 견디기 위해 안전계수를 어떻게 정할까요.",
    legend:"강철 항복 약 250MPa, 알루미늄 합금 약 240MPa로 실제 계산했어요.",
    key:"안전계수 여유 하중 자중 무게 점검 교체 주기",
    init:()=>({step:0,sf:1.3,sf3:2.0,pm:0,sf4:2.0,use:0,dm:0,dd:20,yr:5,cut:0}),
    goals:[["안전계수의 뜻",0],["오차와 흔들림 덮기",1],["굵기와 무게의 맞바꾸기",2],["쓰임마다 다른 기준",4],["직접 설계와 점검 주기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["예상 응력","100MPa",0],["재료 한계","200MPa",0],["안전계수","2.0배",1]];
      if(s===1){ const f=fails(S.sf); return [["안전계수",S.sf.toFixed(1)+"배",0],["시험 부품","40개",0],["고장 난 수",f+"개",f?1:0]]; }
      if(s===2){ const A=200*S.sf3, wt=3.14*S.sf3; return [["허용 응력",num(250/S.sf3)+"MPa",0],["단면적",num(A)+"mm²",1],["무게",wt.toFixed(1)+"kg",1]]; }
      if(s===3){ const wp=pWeight(S), pay=Math.max(0,20-wp); return [["부품 무게",wp.toFixed(1)+"kg",wp>20?1:0],["실을 짐",pay.toFixed(1)+"kg",1]]; }
      if(s===4){ const u=USES[S.use]; return [["분야",u.n,0],["안전계수",u.txt,1]]; }
      if(s===5){ const c=dCalc(S); return [["안전계수 (≥2.5)",c.sf.toFixed(2)+"배",c.sf>=2.5?0:1],["무게 (≤6kg)",c.wt.toFixed(1)+"kg",c.wt<=6?0:1],["결과",c.ok?"통과!":"조정 필요",1]]; }
      const th=Math.max(2,10-.4*S.yr), sfNow=2.5*(th/10), rep=S.cut===0&&S.yr>=10, br=S.cut===1&&S.yr>=15;
      return [["남은 두께",rep?"10.0mm (교체)":th.toFixed(1)+"mm",0],["안전계수",rep?"2.50배":sfNow.toFixed(2)+"배",br?1:0],["상태",br?"파괴!":rep?"교체 완료":"사용 중",br?1:0]];
    },
    steps:[
      {n:"안전계수란",k:"개념",h:"딱 맞게 만들지 않고 여유를 둬요",
       b:`<p>100kg에 끊어지는 줄에 99kg을 매달면 아슬아슬해요. <b>버티는 힘 ÷ 걸릴 힘</b>을 <b>안전계수(SF)</b>라고 해요.</p>`,
       r:`안전계수 2.0은 예상한 힘의 두 배까지 버틸 수 있게 넉넉히 설계했다는 뜻이에요.`,
       scene:()=>{
         const b1=part("bar","ld",-125,0,{w:76,d:68,h:90,m:"acc"});
         const b2=part("bar","cp",125,0,{w:76,d:68,h:180,m:"green"});
         return {
           B:[b1,b2],
           W:[{p:[[-76,0,90],[76,0,90]],tone:"sun",over:1}],
           L:[under(b1,"예상 힘 100"),above(b2,"버티는 힘 200",{tone:"ok"}),under(b2,"여유 2.0배",{tone:"sun"})],
           V:[[-185,60,0],[185,60,205]]
         };
       }},
      {n:"어림의 한계",k:"직접 해보기",h:"재료도 힘도 조금씩 달라요",legend:SIM,
       b:`<p>같은 강철도 강도가 조금씩 다르고 충격도 들쭉날쭉해요. 40개를 시험해 봐요.</p>`,
       c:S=>{
         const f=fails(S.sf);
         return ctl(range("안전계수 SF","sf",S.sf,1.0,2.5,.1,S.sf.toFixed(1)+"배","딱 맞게","넉넉히"))
           +`<p>40개 중 <b>${f}개</b> 고장. ${f===0?"흔들림을 모두 덮고 다 무사해요!":f>10?"여유가 없어 절반 가까이 망가져요.":"조금 더 키워 보세요."}</p>`;
       },
       r:`작은 흠집, 제작 오차, 예상 밖 충격까지 안전계수로 덮어 줘요.`,
       scene:S=>{
         const f=fails(S.sf);
         const B=TRIALS.map((t,i)=>{
           const bad=t.s<(250/S.sf)*t.l;
           return part("pack","t"+i,-200+(i%8)*56,-100+Math.floor(i/8)*52,{w:40,d:36,h:bad?14:32,m:bad?"bad":"green"});
         });
         return {
           B,
           L:[{id:"sm",x:0,y:-125,z:42,dy:-24,text:f?`40개 중 ${f}개 고장`:"40개 모두 안전!",tone:f?"bad":"ok"}],
           V:[[-235,-120,0],[235,140,70]]
         };
       }},
      {n:"여유와 굵기",k:"직접 해보기",h:"안전계수가 크면 굵고 무거워요",
       b:`<p>길이 2m 강철 막대가 <b>50kN</b>을 버텨요. 안전계수에 따라 굵기와 무게가 달라져요.</p>`,
       c:S=>{
         const A=200*S.sf3, wt=3.14*S.sf3, sd=Math.sqrt(A);
         return ctl(range("안전계수 SF","sf3",S.sf3,1.0,5.0,.5,S.sf3.toFixed(1)+"배","1배","5배"))
           +`<p>한 변 ${sd.toFixed(1)}mm, 무게 <b>${wt.toFixed(1)}kg</b>. 여유가 ${S.sf3.toFixed(1)}배면 무게와 값도 <b>${S.sf3.toFixed(1)}배</b>예요.</p>`;
       },
       scene:S=>{
         const wt=3.14*S.sf3, s=16+Math.sqrt(200*S.sf3)*1.45, Z=62;
         const b1=part("bar","mw",185,0,{w:64,d:54,h:clamp(wt*10.5,12,175),m:S.sf3>=4?"sun":"acc",grow:1});
         return {
           B:[
             {id:"gl",x:-240,y:-44,z:Z-44,w:32,d:88,h:88,tone:"dark"},
             {id:"rod",x:-208,y:-s/2,z:Z-s/2,w:240,d:s,h:s,tone:"acc"},
             {id:"gr",x:32,y:-44,z:Z-44,w:32,d:88,h:88,tone:"dark"},
             b1
           ],
           L:[{id:"sr",x:-88,y:0,z:Z+s/2,dy:-28,text:`SF = ${S.sf3.toFixed(1)}배`,tone:"sun"},above(b1,`${wt.toFixed(1)}kg`),under(b1,"막대 무게")],
           V:[[-245,55,0],[230,55,190]]
         };
       }},
      {n:"무게의 역설",k:"직접 해보기",h:"무거우면 자기 무게에 눌려요",
       b:`<p>전체 무게 <b>한도가 20kg</b>이에요. 80kN을 버틸 부품을 만들고 남은 만큼만 짐을 실어요.</p>`,
       c:S=>{
         const wp=pWeight(S), pay=Math.max(0,20-wp);
         return ctl(picks("재료","pm",["강철","알루미늄 합금"],S.pm)+range("안전계수 SF","sf4",S.sf4,1.5,4.5,.5,S.sf4.toFixed(1)+"배","1.5배","4.5배"))
           +`<p>부품 ${wp.toFixed(1)}kg → 실을 짐 <b>${pay.toFixed(1)}kg</b>. ${wp>=20?"부품만으로 한도를 넘었어요!":S.pm?"알루미늄이라 짐 자리가 넉넉해요.":"강철은 짐 자리가 훅 줄어요."}</p>`;
       },
       r:`비행기는 안전계수를 못 키우는 대신 꼼꼼한 점검으로 지켜요.`,
       scene:S=>{
         const wp=pWeight(S), pay=Math.max(0,20-wp), u=8.2;
         const pad=part("pad","pd",0,0,{w:220,d:150,h:10});
         const bp={id:"bp",x:-42,y:-36,z:10,w:84,d:72,h:clamp(wp*u,8,195),tone:wp>20?"bad":"dark"};
         const B=[pad,bp];
         if(pay>.2) B.push({id:"bg",x:-42,y:-36,z:10+wp*u,w:84,d:72,h:pay*u,tone:"sun"});
         return {
           B,
           W:[{p:[[-96,40,10+20*u],[96,40,10+20*u]],tone:"bad",over:1}],
           L:[
             {id:"lim",x:110,y:40,z:10+20*u,dy:0,text:"한도 20kg",tone:"bad"},
             {id:"lw",x:-125,y:0,z:10+Math.min(wp,20)*u/2,dy:0,text:`부품 ${wp.toFixed(1)}kg`,tone:wp>20?"bad":"mute"},
             ...(pay>.5?[{id:"lp",x:-125,y:0,z:10+wp*u+pay*u/2,dy:-12,text:`짐 ${pay.toFixed(1)}kg`,tone:"sun"}]:[])
           ],
           V:[[-165,80,0],[165,80,210]]
         };
       }},
      {n:"쓰임별 값",k:"직접 해보기",h:"쓰이는 곳마다 기준이 달라요",legend:"널리 알려진 대략적인 설계 범위예요. 실제 기준은 규정에 따라 달라요.",
       b:`<p>무게 부담, 점검 횟수, 사고의 크기에 따라 <b>쓰이는 곳마다</b> 안전계수를 다르게 정해요.</p>`,
       c:S=>{
         const u=USES[S.use];
         return ctl(picks("쓰이는 곳","use",USES.map(x=>x.n),S.use))
           +`<p><b>${u.n}</b>: 안전계수 <b>${u.txt}</b>. ${u.why}</p>`;
       },
       scene:S=>{
         const B=USES.map((u,i)=>part("bar","u"+i,-210+i*140,0,{w:74,d:62,h:18+u.sf*16,m:i===S.use?"sun":u.m,grow:1}));
         const L=B.map((b,i)=>i%2?under(b,`${USES[i].n} (${USES[i].sf}배)`,{tone:i===S.use?"sun":"mute"}):above(b,`${USES[i].n} (${USES[i].sf}배)`,{tone:i===S.use?"sun":"mute"}));
         return {B,L,V:[[-260,50,0],[260,50,195]]};
       }},
      {n:"설계 도전",k:"직접 해보기",h:"여유와 무게를 함께 맞춰 봐요",
       b:`<p>길이 1.5m 막대로 <b>40kN</b>을 당겨요. <b>안전계수 2.5배 이상</b>, <b>무게 6kg 이하</b>로 맞춰요.</p>`,
       c:S=>{
         const c=dCalc(S);
         return ctl(picks("재료","dm",DMAT.map(x=>x.n),S.dm)+range("막대 지름 d","dd",S.dd,14,34,2,S.dd+"mm","가늘게","굵게"))
           +(c.ok?`<p class="ok-msg">통과! 안전계수 <b>${c.sf.toFixed(2)}배</b>, 무게 <b>${c.wt.toFixed(1)}kg</b>예요.</p>`
             :`<p>안전계수 ${c.sf.toFixed(2)}배, 무게 ${c.wt.toFixed(1)}kg. ${c.sf<2.5?"지름을 더 키워요.":""} ${c.wt>6?"너무 무거워요.":""}</p>`);
       },
       scene:S=>{
         const c=dCalc(S), sz=30+S.dd*1.65;
         const sh={...part("material1Bolt","ds",-95,0,{kind:"shaft",w:235,d:sz,h:sz,twist:0,m:c.ok?"green":c.sf<2.5?"bad":"acc"}),z:24};
         const b1=part("bar","gs",125,-30,{w:54,d:48,h:clamp(c.sf*36,10,175),m:c.sf>=2.5?"green":"bad",grow:1});
         const b2=part("bar","gw",215,-30,{w:54,d:48,h:clamp(c.wt*18,10,175),m:c.wt<=6?"green":"bad",grow:1});
         return {
           B:[sh,b1,b2],
           L:[under(sh,`지름 ${S.dd}mm`),above(b1,`SF ${c.sf.toFixed(1)}배`,{tone:c.sf>=2.5?"ok":"bad"}),under(b2,`무게 ${c.wt.toFixed(1)}kg`,{tone:c.wt<=6?"ok":"bad"})],
           V:[[-220,65,0],[255,40,190]]
         };
       }},
      {n:"점검과 교체",k:"직접 해보기",h:"얇아지면 여유도 줄어들어요",legend:"처음 두께 10mm(SF 2.5)가 해마다 0.4mm씩 녹슬어 얇아진다고 본 예시예요.",
       b:`<p>녹과 마모로 해마다 얇아져요. <b>언제 교체하느냐</b>가 끝까지 안전을 지켜요.</p>`,
       c:S=>{
         const th=Math.max(2,10-.4*S.yr), sfNow=2.5*(th/10), rep=S.cut===0&&S.yr>=10, br=S.cut===1&&S.yr>=15;
         return ctl(range("사용 시간","yr",S.yr,0,15,1,S.yr+"년","새 부품","15년 뒤")+picks("관리 기준","cut",["SF 1.5에서 교체","끝까지 버티기"],S.cut))
           +`<p>${rep?"10년째 <b>교체해 여유 2.5배로 되살렸어요!</b>":br?"두께 4mm(SF 1.0)에 <b>부러졌어요!</b>":`남은 두께 ${th.toFixed(1)}mm, 안전계수 <b>${sfNow.toFixed(2)}배</b>예요.`}</p>`;
       },
       r:`정기 점검과 제때 교체가 있어야 안전계수가 끝까지 지켜져요.`,
       scene:S=>{
         const th=Math.max(2,10-.4*S.yr), sfNow=2.5*(th/10), rep=S.cut===0&&S.yr>=10, br=S.cut===1&&S.yr>=15;
         const curTh=rep?10:th, curSf=rep?2.5:sfNow;
         const ck=part("clock","ck",-205,0,{t:S.yr/15,st:br?"bad":"ok"});
         const pl={id:"pl",x:-60,y:-34,z:24,w:130,d:68,h:curTh*6.5,tone:br?"bad":rep?"sun":"acc"};
         const b1=part("bar","bs",185,0,{w:64,d:54,h:clamp(curSf*64,12,170),m:br?"bad":curSf<=1.5?"sun":"green",grow:1});
         return {
           B:[ck,pl,b1],
           L:[above(ck,`${S.yr}년 경과`,{tone:"mute"}),under(pl,`두께 ${curTh.toFixed(1)}mm`,{tone:br?"bad":rep?"ok":"mute"}),above(b1,`SF ${curSf.toFixed(2)}배`,{tone:br?"bad":"ok"})],
           V:[[-250,55,0],[230,55,190]]
         };
       }}
    ]
  };
})();
