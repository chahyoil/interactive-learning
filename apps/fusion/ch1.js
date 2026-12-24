"use strict";

/* ───────── 1장 전용 부품 (fusion1Star, fusion1Nucleus, fusion1Scale) ───────── */
{
const F1_STAR={
  red:["#f28b73","#d95338","#992f1d","#ffdcb3","#e8684a"],
  orange:["#ffba73","#e87c2e","#ab4d16","#fff2c2","#f59c47"],
  sun:["#ffe082","#f0ab35","#bd7517","#fffce0","#ffd363"],
  white:["#ffffff","#dbe7f8","#9fb5d4","#ffffff","#d9ebff"],
  blue:["#9ed8ff","#4a9cf0","#2460b0","#f0f9ff","#70bfff"]
};

ART.fusion1Star=function(w,d,h,o){
  const col=F1_STAR[o.col||"sun"]||F1_STAR.sun, [cx,cy]=P(w/2,d/2,h*.52), r=Math.min(w,d,h)*.41, q=v=>v.toFixed(1), glow=o.glow??.45;
  let s=disc(w/2,d/2,0,Math.min(w,d)*.33,"rgba(20,30,50,.15)",NOL);
  if(glow>0){
    s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r*(1.14+glow*.28))}" style="fill:${col[4]};opacity:${(.14+glow*.12).toFixed(2)}"/>`;
    s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r*(1.05+glow*.14))}" style="fill:${col[0]};opacity:${(.22+glow*.14).toFixed(2)}"/>`;
  }
  // 구 본체
  s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:${col[1]}"/>`;
  s+=`<path class="n" d="M${q(cx+r*.18)} ${q(cy-r*.95)}A${q(r)} ${q(r)} 0 0 1 ${q(cx-r*.7)} ${q(cy+r*.7)}A${q(r*.94)} ${q(r*.94)} 0 0 0 ${q(cx+r*.18)} ${q(cy-r*.95)}Z" style="fill:${col[2]};opacity:.5"/>`;
  s+=`<circle class="n" cx="${q(cx-r*.28)}" cy="${q(cy-r*.28)}" r="${q(r*.38)}" style="fill:${col[0]};opacity:.55"/>`;
  s+=`<circle class="n" cx="${q(cx-r*.36)}" cy="${q(cy-r*.36)}" r="${q(r*.14)}" style="fill:${col[3]};opacity:.85"/>`;

  // 등각 단면(앞쪽 120도 쐐기 절개)
  if(o.cut){
    const mode=o.mode||"sun", focus=o.focus;
    const ax=cx, ay=cy-r, bx=cx+r*.866, by=cy+r*.5, dx=cx-r*.866, dy=cy+r*.5;
    const wedge=(rad,fill,op=1)=>{
      const x1=cx, y1=cy-rad, x2=cx+rad*.866, y2=cy+rad*.5, x3=cx-rad*.866, y3=cy+rad*.5;
      return `<path d="M${q(cx)} ${q(cy)}L${q(x1)} ${q(y1)}A${q(rad)} ${q(rad)} 0 0 1 ${q(x2)} ${q(y2)}Z" style="fill:${fill};opacity:${op}"/><path d="M${q(cx)} ${q(cy)}L${q(x2)} ${q(y2)}A${q(rad)} ${q(rad)} 0 0 1 ${q(x3)} ${q(y3)}Z" style="fill:${fill};opacity:${(op*.88).toFixed(2)}"/><path d="M${q(cx)} ${q(cy)}L${q(x3)} ${q(y3)}A${q(rad)} ${q(rad)} 0 0 1 ${q(x1)} ${q(y1)}Z" style="fill:${fill};opacity:${(op*.94).toFixed(2)}"/>`;
    };
    const lay=mode==="massive"
      ? [[1,"#7cc4ff",2],[.72,"#b8e1ff",1],[.36,"#ff9a42",0]]
      : mode==="shell"
      ? [[1,"#d95338",2],[.45,"#f08943",1],[.26,"#ffe27a",0]]
      : mode==="hydro"
      ? [[1,"#f29a4b",2],[.72,"#f7c552",1],[.38,"#fff2b2",0]]
      : [[1,"#eb7a34",2],[.7,"#f6c453",1],[.3,"#fff7cc",0]];
    // 절개면 배경(어두운 안쪽 테두리)
    s+=`<path d="M${q(cx)} ${q(cy)}L${q(ax)} ${q(ay)}A${q(r)} ${q(r)} 0 1 1 ${q(dx)} ${q(dy)}Z" style="fill:${col[2]};opacity:.22"/>`;
    for(const [k,fill,idx] of lay){
      const op=focus===undefined?1:(focus===idx?1:.42);
      s+=wedge(r*k,fill,op);
    }
    if(mode==="shell") s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r*.14)}" style="fill:#dbe7f8"/>`;
    else s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r*(mode==="massive"?.2:.16))}" style="fill:#fffbe6"/>`;
    // 대류 소용돌이 표시
    if(mode==="sun"||mode==="walk"){
      for(let i=0;i<5;i++){
        const a=-Math.PI/2+.35+i*.95, mx=cx+Math.cos(a)*r*.84, my=cy+Math.sin(a)*r*.84;
        s+=`<circle class="i" cx="${q(mx)}" cy="${q(my)}" r="${q(r*.065)}" style="fill:none;stroke:#fff3d1;stroke-width:1.4;opacity:.85"/>`;
      }
    }
    if(mode==="massive"){
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2+.4, mx=cx+Math.cos(a)*r*.26, my=cy+Math.sin(a)*r*.26;
        s+=`<circle class="i" cx="${q(mx)}" cy="${q(my)}" r="${q(r*.055)}" style="fill:none;stroke:#fff6d6;stroke-width:1.5"/>`;
      }
    }
    // 절개 모서리선
    s+=`<path class="i" d="M${q(cx)} ${q(cy)}L${q(ax)} ${q(ay)}M${q(cx)} ${q(cy)}L${q(bx)} ${q(by)}M${q(cx)} ${q(cy)}L${q(dx)} ${q(dy)}" style="fill:none;stroke:var(--outline);stroke-width:1.6"/>`;
  }

  // 중력(안쪽 파랑)과 압력(바깥 주황) 화살표
  const arr=(x1,y1,x2,y2,c,sw)=>{
    const ang=Math.atan2(y2-y1,x2-x1), hl=7;
    return `<path class="i" d="M${q(x1)} ${q(y1)}L${q(x2)} ${q(y2)}M${q(x2-Math.cos(ang-.55)*hl)} ${q(y2-Math.sin(ang-.55)*hl)}L${q(x2)} ${q(y2)}L${q(x2-Math.cos(ang+.55)*hl)} ${q(y2-Math.sin(ang+.55)*hl)}" style="fill:none;stroke:${c};stroke-width:${sw}"/>`;
  };
  if(o.grav){
    const len=r*(.28+o.grav*.24), sw=2.2+o.grav*1.4;
    for(const a of [-Math.PI/4,Math.PI/4,3*Math.PI/4,-3*Math.PI/4]){
      s+=arr(cx+Math.cos(a)*(r+len),cy+Math.sin(a)*(r+len),cx+Math.cos(a)*(r+4),cy+Math.sin(a)*(r+4),"#2f6bc4",sw);
    }
  }
  if(o.pres){
    const len=r*(.28+o.pres*.26), sw=2.2+o.pres*1.4;
    for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      s+=arr(cx+Math.cos(a)*(r*.36),cy+Math.sin(a)*(r*.36),cx+Math.cos(a)*(r*.36+len),cy+Math.sin(a)*(r*.36+len),"#d94b2b",sw);
    }
  }
  if(o.tag) s+=`<text x="${q(cx)}" y="${q(cy)}" font-size="${o.fs||15}" style="fill:${o.col==="white"||o.col==="sun"?"#23211d":"#fff"}">${esc(o.tag)}</text>`;
  return s;
};
SIZE.fusion1Star=[140,140,140];

ART.fusion1Nucleus=function(w,d,h,o){
  const kind=o.kind||"p", [cx,cy]=P(w/2,d/2,h*.5), q=v=>v.toFixed(1), r0=Math.min(w,d,h)*.24;
  const orb=(x,y,r,c1,c2)=>`<circle cx="${q(x)}" cy="${q(y)}" r="${q(r)}" style="fill:${c1}"/><circle class="n" cx="${q(x-r*.3)}" cy="${q(y-r*.3)}" r="${q(r*.34)}" style="fill:${c2};opacity:.85"/>`;
  const PR=["#e05a47","#ffa899"], NT=["#7e91ab","#c7d5e8"];
  let s=kind==="gas"?"":disc(w/2,d/2,0,Math.min(w,d)*.24,"rgba(20,30,50,.13)",NOL);
  if(o.hot) s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*2.15)}" style="fill:var(--sun);opacity:${(.18+o.hot*.22).toFixed(2)}"/>`;

  if(kind==="p"){
    s+=orb(cx,cy,r0*1.15,...PR);
  }else if(kind==="n"){
    s+=orb(cx,cy,r0*1.15,...NT);
  }else if(kind==="d"){
    s+=orb(cx-r0*.55,cy-r0*.15,r0,...PR)+orb(cx+r0*.55,cy+r0*.15,r0,...NT);
  }else if(kind==="he3"){
    s+=orb(cx,cy-r0*.55,r0*.92,...NT)+orb(cx-r0*.6,cy+r0*.42,r0*.92,...PR)+orb(cx+r0*.6,cy+r0*.42,r0*.92,...PR);
  }else if(kind==="he4"){
    s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*1.9)}" style="fill:#ffd363;opacity:.25"/>`;
    s+=orb(cx-r0*.55,cy-r0*.45,r0*.92,...NT)+orb(cx+r0*.55,cy-r0*.45,r0*.92,...PR)+orb(cx-r0*.55,cy+r0*.45,r0*.92,...PR)+orb(cx+r0*.55,cy+r0*.45,r0*.92,...NT);
  }else if(kind==="c"||kind==="n13"||kind==="n14"||kind==="n15"||kind==="o15"){
    const pal=kind==="c"?["#4f5d78","#93a3bd"]:kind==="o15"?["#7c56b8","#c5a8f0"]:["#388c86","#8ad9d2"];
    const pts6=[[-.7,-.55],[.7,-.55],[-.95,.18],[.95,.18],[-.45,.75],[.45,.75],[0,-.15]];
    pts6.forEach(([dx,dy],i)=>s+=orb(cx+dx*r0*.9,cy+dy*r0*.9,r0*.72,...(i%2?PR:pal)));
  }else if(kind==="gamma"){
    s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*1.85)}" style="fill:#ffe066;opacity:.32"/>`;
    s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*1.05)}" style="fill:#ffcf40"/>`;
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      s+=`<path class="i" d="M${q(cx+Math.cos(a)*r0*1.2)} ${q(cy+Math.sin(a)*r0*1.2)}L${q(cx+Math.cos(a)*r0*1.75)} ${q(cy+Math.sin(a)*r0*1.75)}" style="stroke:#cf8a24;stroke-width:2"/>`;
    }
  }else if(kind==="nu"){
    s+=`<circle class="n" cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*1.5)}" style="fill:#5ec8c4;opacity:.22"/>`;
    s+=`<path class="i" d="M${q(cx-r0*1.9)} ${q(cy)}L${q(cx-r0*.7)} ${q(cy)}" style="stroke:#3d9e9a;stroke-width:2;stroke-dasharray:3 3"/>`;
    s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r0*.82)}" style="fill:#6bd6d0"/>`;
  }else if(kind==="gas"){
    const cnt=o.cnt||6, heat=o.heat||.3;
    const fill=heat>.7?"#e85a3a":heat>.45?"#f0a43b":"#4c95e0";
    const hi=heat>.7?"#ffb39e":heat>.45?"#ffe09e":"#a8d5ff";
    s+=cube(0,0,0,w,d,8,MAT.steel);
    s+=`<polygon points="${pts([P(0,0,h),P(w,0,h),P(w,d,h),P(0,d,h)])}" style="fill:rgba(255,255,255,.14);stroke:var(--outline);stroke-width:1.4;stroke-dasharray:4 4"/>`;
    s+=line([[0,d,8],[0,d,h]],"var(--outline)",1.3)+line([[w,d,8],[w,d,h]],"var(--outline)",1.3)+line([[w,0,8],[w,0,h]],"var(--outline)",1.3);
    const rr=rng(31+cnt*7+Math.round(heat*10));
    const list=seq(cnt,()=>[.16+rr()*.68,.16+rr()*.68,.18+rr()*.66]).sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);
    for(const [fx,fy,fz] of list){
      const [px,py]=P(fx*w,fy*d,8+fz*(h-16));
      const vl=5+heat*14, ang=rr()*6.28;
      s+=`<path class="i" d="M${q(px)} ${q(py)}L${q(px+Math.cos(ang)*vl)} ${q(py+Math.sin(ang)*vl)}" style="stroke:${fill};stroke-width:1.8;opacity:.7"/>`;
      s+=orb(px,py,5.8,fill,hi);
    }
    return s;
  }
  if(o.sym){
    const dark=kind==="gamma"||kind==="nu";
    s+=`<text x="${q(cx)}" y="${q(cy+.5)}" font-size="${o.fs||14}" style="fill:${dark?"#23211d":"#fff"}">${esc(o.sym)}</text>`;
  }
  return s;
};
SIZE.fusion1Nucleus=[56,56,56];

ART.fusion1Scale=function(w,d,h,o){
  const q=v=>v.toFixed(1), tilt=Math.max(-1,Math.min(1,o.tilt||0)), ang=tilt*.26;
  const [fx,fy]=P(w/2,d/2,h*.78), span=w*.42;
  const lx=fx-Math.cos(ang)*span, ly=fy-Math.sin(ang)*span, rx=fx+Math.cos(ang)*span, ry=fy+Math.sin(ang)*span;
  const lm=MAT[o.lcol||"acc"]||MAT.acc, rm=MAT[o.rcol||"sun"]||MAT.sun;
  const lh=14+(o.lval??.5)*34, rh=14+(o.rval??.5)*34;
  let s=cube(w*.34,d*.22,0,w*.32,d*.56,12,MAT.steel)+cyl(w/2,d/2,12,7,h*.64,MAT.navy);
  // 빔
  s+=`<path class="i" d="M${q(lx)} ${q(ly)}L${q(rx)} ${q(ry)}" style="stroke:#24304a;stroke-width:7"/>`;
  s+=`<path class="i" d="M${q(lx)} ${q(ly)}L${q(rx)} ${q(ry)}" style="stroke:#b7c3d1;stroke-width:2.5"/>`;
  // 받침점
  s+=`<circle cx="${q(fx)}" cy="${q(fy)}" r="9" style="fill:${o.ok?LED.ok:"#5b6c8a"}"/>`;
  if(o.ok) s+=`<path class="i" d="M${q(fx-3.5)} ${q(fy+.5)}L${q(fx-1)} ${q(fy+3)}L${q(fx+4)} ${q(fy-3)}" style="fill:none;stroke:#1a3d27;stroke-width:2.2"/>`;
  // 왼·오른 접시와 추
  const pan=(px,py,bh,m,txt)=>{
    const drop=34, pw=34;
    let out=`<path class="i" d="M${q(px)} ${q(py)}L${q(px-pw*.65)} ${q(py+drop)}M${q(px)} ${q(py)}L${q(px+pw*.65)} ${q(py+drop)}" style="stroke:#5b6c8a;stroke-width:1.6"/>`;
    out+=`<ellipse cx="${q(px)}" cy="${q(py+drop)}" rx="${q(pw*.85)}" ry="8" style="fill:#cbd5e1"/>`;
    out+=`<rect x="${q(px-20)}" y="${q(py+drop-bh)}" width="40" height="${q(bh)}" rx="5" style="fill:${m[1]}"/>`;
    out+=`<rect class="n" x="${q(px-18)}" y="${q(py+drop-bh+2)}" width="36" height="6" rx="2" style="fill:${m[0]}"/>`;
    if(txt) out+=`<text x="${q(px)}" y="${q(py+drop-bh/2+2)}" font-size="13" style="fill:${m===MAT.sun||m===MAT.white?"#23211d":"#fff"}">${esc(txt)}</text>`;
    return out;
  };
  s+=pan(lx,ly,lh,lm,o.ltxt||"")+pan(rx,ry,rh,rm,o.rtxt||"");
  return s;
};
SIZE.fusion1Scale=[240,96,136];
}

/* ═════════ 1장 별이 빛나는 이유 ═════════ */

const HYDRO=(()=>{
  const DEP_NAME=["표면 근처","얕은 층","중간 층","깊은 층","중심"];
  const DEP_P=[1,12,80,360,1000];
  const CASE_LBL=["중력이 더 셈","둘이 같음","압력이 더 셈"];
  const CASE_ANS=["오그라듦","그대로","부풀어 오름"];
  const THERMO=[
    ["평형 상태","중력과 압력이 딱 맞아 별의 크기와 온도가 일정하게 유지돼요."],
    ["핵융합 과열","온도가 오르면 압력이 커져 별이 부풀어요. 부풀면 식어서 핵융합이 다시 줄어요."],
    ["핵융합 약해짐","식으면 압력이 줄어 별이 오그라들어요. 눌리면 다시 뜨거워져 핵융합이 살아나요."]
  ];
  const tempK=S=>Math.round(1500*(S.m/10)/(S.rad/10));
  const presRel=S=>Math.pow(S.m/10,2)/Math.pow(S.rad/10,4);
  const starCol=T=>T>=2200?"blue":T>=1700?"white":T>=1200?"sun":"orange";
  return {
    id:"hydro-balance",title:"별은 왜 무너지지 않을까",sub:"안으로 당기는 중력과 밖으로 미는 압력이 맞서 별 모양을 지켜요.",
    legend:"별의 내부 구조를 간단한 비례 모형으로 계산했어요.",key:"정역학 평형 중력 압력 기체 온도 밀도 수축 팽창 자동 조절 태양 중심",
    init:()=>({step:0,pres:6,dep:3,t:2,rho:2,m:10,rad:10,casei:0,guess:0,th:0}),
    enter:S=>{ S.guess=0; },
    goals:[["중력과 압력의 균형",0],["깊이에 따른 압력 변화",1],["온도·밀도와 기체 압력",2],["크기와 중심 온도 관계",3],["균형이 깨질 때의 변화",4],["스스로 조절하는 별",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["안쪽 중력","6칸",0],["바깥 압력",S.pres+"칸",1],["별 상태",S.pres===6?"균형":S.pres<6?"수축":"팽창",1]];
      if(s===1) return [["깊이",DEP_NAME[S.dep-1],0],["상대 압력",num(DEP_P[S.dep-1])+"배",1]];
      if(s===2) return [["온도 × 밀도",`${S.t} × ${S.rho}`,0],["기체 압력",`${S.t*S.rho}배`,1]];
      if(s===3) return [["중심 온도",`약 ${num(tempK(S))}만 K`,1],["중심 압력",`${presRel(S)<10?presRel(S).toFixed(1):num(presRel(S))}배`,1]];
      if(s===4) return [["상황",CASE_LBL[S.casei],0],["판정",S.guess===S.casei?"맞아요":"다시 봐요",1]];
      if(s===5) return [["태양 중심 온도","약 1,500만 K",1],["태양 질량","지구의 약 33만 배",0]];
      return [["교란",THERMO[S.th][0],0],["결과",S.th?"다시 평형으로":"평형 유지",1]];
    },
    steps:[
      {n:"힘의 균형",k:"직접 해보기",h:"중력과 압력을 저울에 올려요",legend:EX,
       b:`<p>별은 거대한 가스 덩어리예요. 무거워서 안으로 <b>중력</b>이 당기지만, 뜨거운 기체가 밖으로 미는 <b>압력</b>이 버텨 줘요. 둘이 맞선 상태를 <b>정역학 평형</b>이라고 해요.</p>`,
       c:S=>ctl(range("밖으로 미는 압력","pres",S.pres,2,10,1,S.pres+"칸","약함","강함"))+`<p>${S.pres===6?"중력 6칸과 압력 6칸이 딱 맞아요. 별이 무너지지도 흩어지지도 않아요.":S.pres<6?"압력이 모자라 중력이 이겨요. 별이 안으로 오그라들어요.":"압력이 더 세서 별이 바깥으로 부풀어 올라요."}</p>`,
       r:`태양은 약 46억 년 동안 이 균형을 지키며 둥근 모양을 유지해 왔어요.`,
       scene:S=>{
         const diff=(6-S.pres)/4, sc=part("fusion1Scale","sc",-130,0,{tilt:diff,lcol:"acc",rcol:"sun",lval:.6,rval:S.pres/10,ltxt:"중력",rtxt:"압력",ok:S.pres===6});
         const sz=110+(S.pres-2)*8, st=part("fusion1Star","st",170,0,{w:sz,d:sz,h:sz,cut:1,mode:"hydro",grav:.65,pres:S.pres/10,col:S.pres<6?"orange":S.pres>6?"red":"sun"});
         return {B:[sc,st],L:[under(sc,S.pres===6?"딱 맞아요!":S.pres<6?"중력이 더 셈":"압력이 더 셈",{tone:S.pres===6?"ok":"bad"}),above(st,S.pres===6?"안정된 별":S.pres<6?"오그라듦":"부풀어 오름",{tone:S.pres===6?"ok":"sun"})],V:[[170,0,175],[-130,0,150]]};
       }},
      {n:"깊이별 압력",k:"직접 해보기",h:"깊을수록 위에서 누르는 무게가 커요",legend:"깊이에 따라 압력이 가파르게 커지는 모습을 단순화했어요.",
       b:`<p>이불을 여러 겹 덮으면 맨 아래가 가장 무거워요. 별도 <b>깊이</b> 들어갈수록 위에 쌓인 기체 무게가 커져서 압력이 치솟아요.</p>`,
       c:S=>ctl(range("별 속 깊이","dep",S.dep,1,5,1,DEP_NAME[S.dep-1],"표면 근처","중심"))+`<p><b>${DEP_NAME[S.dep-1]}</b>의 압력은 표면 근처의 약 <b>${num(DEP_P[S.dep-1])}배</b> 수준이에요. ${S.dep===5?"별 전체의 무게를 떠받치느라 압력이 가장 높아요.":"더 깊이 내려가 보세요."}</p>`,
       r:`바다 속으로 내려갈수록 수압이 세지는 것과 똑같은 원리예요.`,
       scene:S=>{
         const st=part("fusion1Star","st",-170,0,{w:150,d:150,h:150,cut:1,mode:"hydro",focus:S.dep>=4?0:S.dep>=2?1:2});
         const hs=DEP_P.map(v=>14+Math.log10(v)*46);
         const B=chart(hs,{x:60,y:0,sp:48,w:36,d:54,unit:1,id:"dp",tone:i=>i===S.dep-1?"sun":i<S.dep-1?"acc":"steel"});
         return {B:[st,...B],L:[under(st,"별 단면"),above(B[S.dep-1],`${DEP_NAME[S.dep-1]} · ${num(DEP_P[S.dep-1])}배`,{tone:"sun"})],V:[[260,0,170]]};
       }},
      {n:"온도와 압력",k:"직접 해보기",h:"뜨겁고 빽빽할수록 세게 밀어요",legend:"이상 기체 관계(압력 ∝ 온도 × 밀도)로 계산했어요.",
       b:`<p>기체 압력은 <b>온도 × 밀도</b>에 비례해요. thermo 앱처럼 뜨거울수록 입자가 빠르게 부딪혀요.</p>`,
       c:S=>ctl(range("기체 온도","t",S.t,1,4,1,S.t+"배","1배","4배")+range("입자 밀도","rho",S.rho,1,4,1,S.rho+"배","1배","4배"))+`<p>압력은 기준의 <b>${S.t*S.rho}배</b>예요. ${S.t*S.rho>=12?"입자가 빽빽하고 빨라 아주 세게 밀어요.":S.t*S.rho<=2?"느리고 성겨서 미는 힘이 약해요.":"둘을 함께 올리면 압력이 곱으로 커져요."}</p>`,
       r:`별 중심은 물보다 빽빽하면서도 뜨거운 기체 상태예요.`,
       scene:S=>{
         const ch=part("fusion1Nucleus","gas",-110,0,{w:130,d:130,h:120,kind:"gas",cnt:S.rho*4,heat:(S.t-1)/3});
         const b=part("bar","pr",160,0,{w:76,d:68,h:12+S.t*S.rho*11,m:S.t*S.rho>=12?"bad":S.t*S.rho>=6?"sun":"acc",grow:1});
         return {B:[ch,b],L:[under(ch,`입자 ${S.rho}배 · 속도 ↑`),above(b,`압력 ${S.t*S.rho}배`,{tone:"sun"}),under(b,"기체 압력")],V:[[160,0,200]]};
       }},
      {n:"줄면 뜨거워요",k:"직접 해보기",h:"질량과 반지름이 중심 온도를 정해요",legend:"태양 중심 약 1,500만 K 기준으로 T ∝ M÷R, P ∝ M²÷R⁴ 어림값이에요.",
       b:`<p>별이 무거울수록, 또 반지름이 줄어들수록 중심이 세게 눌려요. 중력을 버티려면 중심 <b>온도</b>가 올라가야 해요.</p>`,
       c:S=>ctl(range("별 질량","m",S.m,5,20,1,(S.m/10).toFixed(1)+" M☉","0.5배","2.0배")+range("별 반지름","rad",S.rad,5,15,1,(S.rad/10).toFixed(1)+" R☉","0.5배","1.5배"))+`<p>중심 온도는 <b>약 ${num(tempK(S))}만 K</b>, 중심 압력은 태양의 약 <b>${presRel(S)<10?presRel(S).toFixed(1):num(presRel(S))}배</b>예요. ${S.rad<10?"별이 줄어들면 중심이 더 뜨거워져요.":S.rad>10?"별이 커지면 중심 압력과 온도가 내려가요.":"태양 크기일 때 질량이 클수록 중심이 뜨거워요."}</p>`,
       scene:S=>{
         const T=tempK(S), sz=84+S.rad*6, st=part("fusion1Star","st",-120,0,{w:sz,d:sz,h:sz,cut:1,mode:"hydro",col:starCol(T),grav:Math.min(1,presRel(S)/4),pres:Math.min(1,presRel(S)/4),glow:Math.min(1,T/3000)});
         const bt=part("bar","bt",120,-65,{w:60,d:54,h:12+Math.min(170,T/28),m:T>2200?"bad":T>1400?"sun":"acc",grow:1});
         const bp=part("bar","bp",120,85,{w:60,d:54,h:12+Math.min(170,Math.log10(Math.max(.1,presRel(S))+1)*95),m:"violet",grow:1});
         return {B:[st,bt,bp],L:[under(st,`${(S.m/10).toFixed(1)}M☉ · ${(S.rad/10).toFixed(1)}R☉`),above(bt,`온도 ${num(T)}만 K`,{tone:"sun"}),under(bp,`압력 ${presRel(S)<10?presRel(S).toFixed(1):num(presRel(S))}배`)],V:[[120,-65,195]]};
       }},
      {n:"균형이 깨지면",k:"직접 해보기",h:"어느 쪽이 센지 보고 변화를 맞혀요",legend:EX,
       b:`<p>두 힘의 균형이 깨지면 별 크기가 바뀌어요. 상황을 고르고 결과를 맞혀 보세요.</p>`,
       c:S=>ctl(picks("상황","casei",CASE_LBL,S.casei)+GAP+picks("별의 변화","guess",CASE_ANS,S.guess))+`<p>${S.guess===S.casei?`<b>맞아요!</b> ${["중력이 이기면 별이 오그라들어요.","두 힘이 같으면 크기가 그대로예요.","압력이 이기면 별이 부풀어 올라요."][S.casei]}`:`다시 봐요. ${CASE_LBL[S.casei]} 쪽으로 움직여요.`}</p>`,
       scene:S=>{
         const sz=[104,136,168][S.casei], st=part("fusion1Star","st",-130,0,{w:sz,d:sz,h:sz,cut:1,mode:"hydro",col:["orange","sun","red"][S.casei],grav:[1,.6,.35][S.casei],pres:[.35,.6,1][S.casei]});
         const sc=part("fusion1Scale","sc",150,0,{tilt:[.7,0,-.7][S.casei],lcol:"acc",rcol:"sun",lval:[.9,.55,.3][S.casei],rval:[.3,.55,.9][S.casei],ltxt:"중력",rtxt:"압력",ok:S.casei===1});
         return {B:[st,sc],L:[above(st,S.guess===S.casei?CASE_ANS[S.casei]:"어떻게 될까?",{tone:S.guess===S.casei?"ok":"sun"}),under(sc,CASE_LBL[S.casei])],V:[[-130,0,180]]};
       }},
      {n:"태양의 중심",k:"개념",h:"태양 중심은 약 1,500만 K예요",legend:"널리 알려진 태양 모형의 대략적인 수치예요.",
       b:`<p>태양의 질량은 지구의 <b>약 33만 배</b>예요. 이 엄청난 무게가 누르는 중심은 온도가 <b>약 1,500만 K</b>, 밀도는 물의 약 150배에 이르러요.</p><p>압력은 지구 대기압의 약 2,500억 배나 돼요. 이 극한 조건 덕분에 중심에서 수소가 핵융합을 해요.</p>`,
       r:`표면 온도는 약 5,800 K로 중심보다 약 2,600배 낮아요. 빛나는 겉면은 태양에서 가장 차가운 곳이에요.`,
       scene:()=>{
         const e=part("globe","earth",-230,20,{w:76,d:76,h:100}), st=part("fusion1Star","st",10,0,{w:168,d:168,h:168,cut:1,mode:"sun",col:"sun",glow:.7});
         const b=part("bar","core",240,0,{w:64,d:58,h:150,m:"bad"});
         return {B:[e,st,b],L:[under(e,"지구"),under(st,"태양 (질량 약 33만 배)"),above(b,"중심 약 1,500만 K",{tone:"sun"}),under(b,"약 2,500억 기압")],W:[link(e,st,{tone:"mute"})]};
       }},
      {n:"온도 조절기",k:"직접 해보기",h:"별은 스스로 온도를 맞추는 조절기예요",legend:EX,
       b:`<p>핵융합이 갑자기 세지거나 약해져도 별은 쉽게 터지거나 꺼지지 않아요. 교란을 골라 별이 어떻게 되돌아오는지 보세요.</p>`,
       c:S=>ctl(picks("별 중심에 생긴 변화","th",THERMO.map(x=>x[0]),S.th))+`<p>${THERMO[S.th][1]}</p>`,
       r:`이처럼 변화가 원래대로 되돌아가게 하는 성질을 음의 되먹임이라고 해요. 덕분에 별이 수십억 년 안정돼요.`,
       scene:S=>{
         const s1=part("fusion1Star","st",-220,0,{w:[130,156,108][S.th],d:[130,156,108][S.th],h:[130,156,108][S.th],cut:1,mode:"hydro",col:["sun","red","orange"][S.th],pres:[.55,.95,.3][S.th],grav:[.55,.4,.9][S.th]});
         const stepTxt=[["압력 = 중력","크기 유지","온도 일정"],["압력 커짐 → 팽창","중심이 식음","핵융합 줄어 평형"],["압력 줄어듦 → 수축","중심이 뜨거워짐","핵융합 늘어 평형"]][S.th];
         const c1=part("pack","c1",20,-80,{w:104,d:52,h:38,m:S.th?"sun":"green",text:S.th===1?"팽창":S.th===2?"수축":"유지",fs:16});
         const c2=part("pack","c2",220,0,{w:104,d:52,h:38,m:S.th?"acc":"green",text:S.th===1?"냉각":S.th===2?"가열":"안정",fs:16});
         const c3=part("pack","c3",20,90,{w:104,d:52,h:38,m:"green",text:"평형 복귀",fs:15});
         return {B:[s1,c1,c2,c3],L:[under(s1,THERMO[S.th][0]),above(c1,stepTxt[0],{tone:"sun"}),above(c2,stepTxt[1]),under(c3,stepTxt[2],{tone:"ok"})],W:[{...link(s1,c1,{turn:"y"}),flow:go2(1.4)},{...link(c1,c2,{turn:"x"}),flow:go2(1.4,"acc")},{...link(c2,c3,{turn:"y"}),flow:go2(1.4,"green")}]};
       }}
    ]
  };
})();

const MASSLUM=(()=>{
  const lum=m=>Math.pow(m,3.5), life=m=>100*Math.pow(m,-2.5); // 억 년 단위
  const fmtL=v=>v>=100?num(v)+"배":v>=10?v.toFixed(1)+"배":v>=1?v.toFixed(2)+"배":v.toFixed(2)+"배";
  const fmtT=eok=>eok>=10000?`${(eok/10000).toFixed(1)}조 년`:eok>=10?`${num(eok)}억 년`:eok>=1?`${eok.toFixed(1)}억 년`:`${num(eok*10000)}만 년`;
  const mCol=m=>m>=4?"blue":m>=1.6?"white":m>=.8?"sun":"red";
  const P2=[.5,1,2,4], P4=[["적색왜성 0.5M☉",.5],["태양 1M☉",1],["시리우스급 2M☉",2],["푸른 별 5M☉",5]];
  return {
    id:"mass-luminosity",title:"무거운 별은 훨씬 밝아요",sub:"질량이 조금만 커져도 밝기가 폭증해서 연료를 훨씬 빨리 다 써요.",
    legend:"주계열 별의 대략적인 관계식(L ∝ M³·⁵, 수명 ∝ M⁻²·⁵)으로 계산했어요.",key:"질량 광도 관계 밝기 수명 100억 년 적색왜성 무거운 별",
    init:()=>({step:0,m:20,p2:2,m3:20,st4:1,q6:-1}),
    goals:[["질량과 밝기의 관계",0],["연료량과 소모 속도",1],["수명 공식 M÷L",2],["태양 100억 년과 비교",3],["가벼운 별의 긴 수명",4],["질량 8배 별 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const M=S.m/10; return [["별 질량",M.toFixed(1)+" M☉",0],["상대 밝기","약 "+fmtL(lum(M)),1]]; }
      if(s===1){ const M=P2[S.p2]; return [["연료량 (M)",M+"배",0],["쓰는 속도 (L)","약 "+fmtL(lum(M)),1]]; }
      if(s===2){ const M=S.m3/10; return [["질량",M.toFixed(1)+" M☉",0],["예상 수명","약 "+fmtT(life(M)),1]]; }
      if(s===3){ const M=P4[S.st4][1]; return [["선택한 별",P4[S.st4][0],0],["예상 수명","약 "+fmtT(life(M)),1]]; }
      if(s===4) return [["0.5 M☉ 수명","약 566억 년",1],["우주 나이","약 138억 년",0]];
      if(s===5) return [["질량","8 M☉",0],["수명 어림값",S.q6===1?"약 5,500만 년":"직접 골라 봐요",1]];
      return [["0.5 M☉","약 566억 년",0],["8 M☉","약 5,500만 년",1]];
    },
    steps:[
      {n:"질량과 밝기",k:"직접 해보기",h:"질량 두 배면 밝기는 약 11배예요",
       b:`<p>별이 무거울수록 중심이 세게 눌려 핵융합이 맹렬해져요. 수소를 태우는 별의 밝기는 대략 <b>L ∝ M<sup>3.5</sup></b>를 따라요.</p>`,
       c:S=>{ const M=S.m/10, L=lum(M); return ctl(range("별 질량","m",S.m,5,40,1,M.toFixed(1)+" M☉","0.5 M☉","4.0 M☉"))+`<p>질량이 태양의 <b>${M.toFixed(1)}배</b>면 밝기는 약 <b>${fmtL(L)}</b>예요. ${M<1?"태양보다 훨씬 어둡고 붉게 빛나요.":M===1?"태양과 똑같은 기준 밝기 1배예요.":M<2.5?"질량은 조금 늘었는데 밝기가 훌쩍 뛰었어요.":"질량 4배만 돼도 태양 100개 넘게 모은 것만큼 밝아요."}</p>`; },
       r:`아주 가볍거나 아주 무거운 별은 지수가 3.5에서 조금 달라지지만, 큰 흐름은 같아요.`,
       scene:S=>{
         const M=S.m/10, L=lum(M), s0=part("fusion1Star","sun",-220,0,{w:110,d:110,h:110,col:"sun",glow:.35});
         const sz=85+Math.pow(M,.55)*40, s1=part("fusion1Star","st",10,0,{w:sz,d:sz,h:sz,col:mCol(M),glow:Math.min(1,.2+Math.log10(L+1)*.38)});
         const b=part("bar","lum",230,0,{w:64,d:58,h:10+Math.min(180,Math.log10(L*15+1)*52),m:M>=2?"sun":"acc",grow:1});
         return {B:[s0,s1,b],L:[under(s0,"태양 1배"),under(s1,`질량 ${M.toFixed(1)}배`),above(b,`밝기 약 ${fmtL(L)}`,{tone:"sun"})],V:[[230,0,195]]};
       }},
      {n:"연료와 소모",k:"직접 해보기",h:"연료는 M배, 쓰는 속도는 L배예요",
       b:`<p>큰 차는 기름통이 크지만 기름을 더 빨리 먹어요. 별의 연료는 질량 <b>M</b>에, 소모 속도는 밝기 <b>L</b>에 비례해요.</p>`,
       c:S=>{ const M=P2[S.p2], L=lum(M); return ctl(picks("별 질량","p2",P2.map(v=>v+" M☉"),S.p2))+`<p>연료는 태양의 <b>${M}배</b>인데 쓰는 속도는 약 <b>${fmtL(L)}</b>예요. ${M>1?"연료보다 쓰는 속도가 훨씬 빠르게 늘어나요.":M<1?"연료는 절반이지만 쓰는 속도는 11분의 1뿐이에요.":"태양이 기준이에요."}</p>`; },
       r:`무거운 별이 연료를 더 많이 갖고 태어나도 먼저 바닥나는 까닭이에요.`,
       scene:S=>{
         const M=P2[S.p2], L=lum(M), bk=part("bucket","fuel",-210,0,{w:92,d:92,h:110,n:Math.min(10,Math.round(M*2.5)),max:10});
         const st=part("fusion1Star","st",80,0,{w:95+M*18,d:95+M*18,h:95+M*18,col:mCol(M),glow:Math.min(1,.2+M*.2)});
         const dur=Math.max(.35,2.4/Math.pow(L,.35));
         return {B:[bk,st],L:[under(bk,`연료 ${M}배`),above(st,`소모 속도 약 ${fmtL(L)}`,{tone:"sun"})],W:[{...link(bk,st),flow:go2(dur,M>=2?"bad":"sun",M>=2?4:2)}]};
       }},
      {n:"수명 계산",k:"직접 해보기",h:"수명은 연료 나누기 밝기예요",
       b:`<p>수명은 대략 <b>연료 ÷ 소모 속도</b>, 즉 <b>M ÷ L ≈ M<sup>−2.5</sup></b>예요. 슬라이더를 옮겨 수명이 어떻게 변하는지 계산해 보세요.</p>`,
       c:S=>{ const M=S.m3/10; return ctl(range("별 질량","m3",S.m3,5,50,5,M.toFixed(1)+" M☉","0.5 M☉","5.0 M☉"))+`<p>${M.toFixed(1)} ÷ ${fmtL(lum(M)).replace("배","")} → 태양 수명의 <b>${(life(M)/100)>=1?(life(M)/100).toFixed(1)+"배":(life(M)/100).toFixed(3)+"배"}</b>, 약 <b>${fmtT(life(M))}</b>이에요.</p>`; },
       r:`태양의 주계열 수명 약 100억 년을 기준으로 어림한 값이에요.`,
       scene:S=>{
         const M=S.m3/10, L=lum(M), T=life(M);
         const b1=part("bar","bm",-205,0,{w:64,d:56,h:14+M*28,m:"acc",grow:1});
         const b2=part("bar","bl",-45,0,{w:64,d:56,h:14+Math.min(165,Math.log10(L*12+1)*52),m:"bad",grow:1});
         const b3=part("bar","bt",115,0,{w:64,d:56,h:14+Math.min(165,Math.log10(T*10+1)*36),m:"green",grow:1});
         const ck=part("clock","ck",265,0,{t:Math.min(.95,Math.max(.06,1/(1+T/80)))});
         return {B:[b1,b2,b3,ck],L:[above(b1,`연료 ${M.toFixed(1)}배`),under(b2,`밝기 ${fmtL(L)}`,{tone:"bad"}),above(b3,`수명 ${fmtT(T)}`,{tone:"ok"}),under(ck,"타는 빠르기",{tone:"mute"})],V:[[115,0,190]]};
       }},
      {n:"태양과 비교",k:"직접 해보기",h:"태양 수명 100억 년과 나란히 봐요",
       b:`<p>태양은 약 <b>100억 년</b> 동안 수소를 태워요. 네 별 중 하나를 골라 밝기와 수명을 비교해 보세요.</p>`,
       c:S=>{ const [nm,M]=P4[S.st4]; return ctl(picks("비교할 별","st4",P4.map(x=>x[0]),S.st4))+`<p><b>${nm}</b>: 밝기 약 ${fmtL(lum(M))}, 수명 약 <b>${fmtT(life(M))}</b>. ${S.st4===0?"태양보다 다섯 배 넘게 오래 가요.":S.st4===1?"지구에 생명이 자랄 만큼 넉넉한 시간이에요.":S.st4===2?"태양보다 약 6분의 1로 줄어요.":"태양의 50분의 1도 안 돼 금방 지나가요."}</p>`; },
       scene:S=>{
         const xs=[-240,-80,80,240], B=[], L=[];
         P4.forEach(([nm,M],i)=>{
           const sz=74+Math.pow(M,.42)*28, st=part("fusion1Star","s"+i,xs[i],65,{w:sz,d:sz,h:sz,col:mCol(M),glow:i===S.st4?.85:.25,hit:["st4",i]});
           const h=16+Math.log10(life(M)*5+1)*38, br=part("bar","b"+i,xs[i],-80,{w:54,d:48,h,m:i===S.st4?"sun":"acc",grow:1});
           B.push(br,st);
           L.push(above(br,fmtT(life(M)),{tone:i===S.st4?"sun":"mute"}));
           if(i===S.st4) L.push(under(st,nm,{tone:"sun"}));
         });
         return {B,L,V:[[0,-80,190]]};
       }},
      {n:"가벼운 별",k:"개념",h:"가벼운 별은 우주 나이보다 오래 살아요",legend:"우주 나이는 약 138억 년으로 알려져 있어요.",
       b:`<p>질량이 태양의 절반인 <b>적색왜성</b>은 밝기가 약 11분의 1에 불과해요. 수소를 아껴 태우니 수명이 약 <b>500억 년 이상</b>에 이르러요.</p><p>현재 우주 나이가 약 138억 년이므로, 태어난 뒤 수명을 다한 적색왜성은 아직 우주에 하나도 없어요.</p>`,
       r:`가벼운 별은 속 전체가 대류로 잘 섞여 중심 밖 수소까지 끌어다 쓰므로 실제로는 더 오래 살아요.`,
       scene:()=>{
         const st=part("fusion1Star","rd",-210,0,{w:92,d:92,h:92,col:"red",glow:.2});
         const b1=part("bar","u",20,0,{w:76,d:66,h:52,m:"acc"}), b2=part("bar","rdt",200,0,{w:76,d:66,h:185,m:"green"});
         return {B:[st,b1,b2],L:[above(st,"적색왜성 0.5M☉"),under(b1,"우주 나이 약 138억 년"),above(b2,"수명 500억 년 이상",{tone:"ok"})],V:[[200,0,200]]};
       }},
      {n:"8배 별 계산",k:"직접 해보기",h:"질량 8배 별의 수명을 구해 봐요",
       b:`<p>질량이 태양의 <b>8배</b>인 별이에요. 8<sup>2.5</sup> = 64 × √8 ≈ <b>181</b>이에요. 태양 수명 100억 년을 181로 나누면 얼마일까요?</p>`,
       c:S=>ctl(picks("질량 8배 별의 수명 어림값은?","q6",["약 5억 년","약 5,500만 년","약 12억 년"],S.q6))+`<p>${S.q6<0?"100억 년 ÷ 181을 어림해 골라 보세요.":S.q6===1?"<b>맞아요!</b> 밝기가 약 1,450배나 되어 100억 ÷ 181 ≈ <b>약 5,500만 년</b> 만에 수소를 다 써요.":"100억을 약 180으로 나누면 1억 년보다 작아져요. 다시 골라 보세요."}</p>`,
       r:`실제 무거운 별 모형에서는 지수가 조금 완만해져 약 3,500만~4,000만 년 정도로 더 짧아지기도 해요.`,
       scene:S=>{
         const st=part("fusion1Star","b8",-210,0,{w:152,d:152,h:152,col:"blue",glow:1});
         const m1=part("pack","m1",10,-80,{w:102,d:50,h:38,m:"acc",text:"M = 8배",fs:15});
         const m2=part("pack","m2",10,80,{w:108,d:50,h:38,m:"bad",text:"L ≈ 1,450배",fs:14});
         const m3=part("pack","m3",220,0,{w:122,d:54,h:44,m:S.q6===1?"green":"sun",text:S.q6===1?"약 5,500만 년":"?",fs:15});
         return {B:[st,m1,m2,m3],L:[under(st,"무거운 푸른 별"),above(m3,S.q6===1?"정답!":"수명 = 100억 ÷ 181",{tone:S.q6===1?"ok":"sun"})],W:[link(st,m1,{turn:"y"}),link(st,m2,{turn:"y"}),{...link(m1,m3,{turn:"x"}),arrow:1},{...link(m2,m3,{turn:"x"}),arrow:1}]};
       }},
      {n:"크기와 일생",k:"개념",h:"무겁고 밝을수록 일생이 짧아요",legend:"세 별의 수명 차이를 한눈에 비교한 모형이에요.",
       b:`<p>cosmos 앱에서 별은 크기에 따라 수명이 크게 다르다고 배웠어요. 그 이유가 바로 <b>질량-광도 관계</b>예요.</p><p>질량이 클수록 중심이 뜨겁고 밝기가 폭증해, 연료를 넉넉히 갖고도 수천만 년 만에 수소를 다 써 버려요.</p>`,
       r:`다음 레슨에서는 별 중심에서 수소가 헬륨으로 바뀌며 실제로 얼마나 많은 에너지를 내는지 계산해 봐요.`,
       scene:()=>{
         const d=[["0.5M☉","red",84,175,"green","약 566억 년"],["1M☉","sun",114,90,"sun","약 100억 년"],["8M☉","blue",154,18,"bad","약 5,500만 년"]];
         const B=[], L=[];
         d.forEach(([t,c,sz,h,m,tx],i)=>{
           const x=-210+i*210, st=part("fusion1Star","s"+i,x,70,{w:sz,d:sz,h:sz,col:c,glow:.2+i*.4}), br=part("bar","b"+i,x,-80,{w:64,d:54,h,m});
           B.push(br,st); L.push(above(br,tx,{tone:i===2?"bad":i===0?"ok":"sun"}),under(st,t));
         });
         return {B,L,V:[[0,-80,190]]};
       }}
    ]
  };
})();

const PPCHAIN=(()=>{
  const SEQ_NAMES=["중수소 (²H)","헬륨-3 (³He)","헬륨-4 (⁴He)"];
  const FAST=[
    ["지금처럼 아주 느림","양성자 하나가 평균 수십억 년 만에 반응해요. 덕분에 태양이 약 100억 년 빛나요."],
    ["1,000배 빠름","수소를 순식간에 태워 태양 수명이 약 1,000만 년으로 뚝 줄어들어요."],
    ["한꺼번에 반응","연료가 한순간에 소진돼 별이 오래 빛나는 항성으로 살 수 없어요."]
  ];
  return {
    id:"pp-chain",title:"수소가 헬륨이 되는 길",sub:"양성자 네 개가 헬륨 하나가 될 때, 줄어든 약 0.7%의 질량이 빛이 돼요.",
    legend:"핵융합 반응식과 E = mc² 공식으로 계산한 대략값이에요.",key:"pp 연쇄 양성자 중수소 헬륨-3 헬륨-4 질량 결손 E=mc^2 26.7 MeV 중성미자",
    init:()=>({step:0,h:0,seqStep:0,wrong:-1,kg:1,sec:1,fast:0}),
    enter:S=>{ S.wrong=-1; },
    acts:{
      addH:S=>{ S.h=S.h<4?S.h+1:0; },
      pick0:S=>{ if(S.seqStep===0){ S.seqStep=1; S.wrong=-1; } else S.wrong=0; },
      pick1:S=>{ if(S.seqStep===1){ S.seqStep=2; S.wrong=-1; } else S.wrong=1; },
      pick2:S=>{ if(S.seqStep===2){ S.seqStep=3; S.wrong=-1; } else S.wrong=2; },
      resetSeq:S=>{ S.seqStep=0; S.wrong=-1; }
    },
    goals:[["4H → He 합치기",0],["pp 연쇄 중간 단계",1],["질량 결손과 E = mc²",2],["한 번에 약 26.7 MeV",3],["태양이 1초에 태우는 양",4],["중성미자와 첫 단계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["모은 양성자",S.h+" / 4개",1],["결과",S.h===4?"헬륨-4 + 에너지":"모으는 중",0]];
      if(s===1) return [["맞춘 순서",S.seqStep+" / 3단계",1]];
      if(s===2) return [["줄어든 질량",`${S.kg*7} mg`,1],["나온 에너지",`약 ${(S.kg*6.3).toFixed(1)}×10¹¹ J`,1]];
      if(s===3) return [["1회 에너지","약 26.7 MeV",1],["빛과 열","약 26.2 MeV",0]];
      if(s===4) return [["바뀐 수소",`약 ${S.sec*6}억 톤`,0],["줄어든 질량",`약 ${num(S.sec*400)}만 톤`,1]];
      if(s===5) return [["중성미자","지구까지 약 8분",1],["빛(광자)","속에서 부딪힘",0]];
      return [["태양 수명",["약 100억 년","약 1,000만 년","아주 짧음"][S.fast],1]];
    },
    steps:[
      {n:"4H → He",k:"직접 해보기",h:"양성자 넷을 모아 헬륨을 만들어요",legend:EX,
       b:`<p>별 중심의 수소는 전자가 떨어져 나간 <b>양성자</b>예요. 양성자 네 개를 넣어 <b>헬륨-4</b> 하나를 만들어 보세요.</p>`,
       c:S=>ctl(act("addH",S.h<4?`양성자 넣기 (${S.h}/4)`:"처음부터 다시"))+`<p>${S.h===0?"양성자 네 개가 모이면 헬륨 핵 하나가 돼요.":S.h<4?`양성자 ${S.h}개가 들어갔어요. ${4-S.h}개 더 넣어 보세요.`:"<b>4H → ⁴He 완성!</b> 양성자 둘이 중성자로 바뀌며 빛과 에너지가 쏟아져요."}</p>`,
       r:`양성자 둘이 중성자로 바뀔 때 양전자와 중성미자도 함께 생겨요.`,
       scene:S=>{
         const pad=part("pad","p0",0,0,{w:220,d:160,h:10,m:S.h===4?"sun":"pad"}), B=[pad], L=[];
         if(S.h<4){
           const pos=[[-190,-70],[-190,70],[190,-70],[190,70]];
           for(let i=0;i<4;i++){
             const inP=i<S.h, [x,y]=inP?[-45+(i%2)*90,-35+Math.floor(i/2)*70]:pos[i];
             B.push(part("fusion1Nucleus","p"+i,x,y,{z:inP?10:0,kind:"p",sym:"H",hot:inP?.5:0}));
           }
           L.push(above(pad,`양성자 ${S.h} / 4개`,{tone:"sun"}));
         }else{
           const he=part("fusion1Nucleus","he",0,0,{z:10,w:84,d:84,h:84,kind:"he4",sym:"⁴He",hot:1});
           const g1=part("fusion1Nucleus","g1",-210,0,{kind:"gamma",sym:"γ"}), g2=part("fusion1Nucleus","g2",210,0,{kind:"gamma",sym:"γ"});
           B.push(he,g1,g2);
           L.push(above(he,"헬륨-4 완성!",{tone:"ok"}),under(g1,"빛에너지"),under(g2,"빛에너지"));
           return {B,L,W:[{...link(he,g1),flow:go2(1,"sun",2)},{...link(he,g2),flow:go2(1,"sun",2)}]};
         }
         return {B,L};
       }},
      {n:"세 걸음 순서",k:"직접 해보기",h:"중간에 중수소와 헬륨-3을 거쳐요",legend:EX,
       b:`<p>양성자 넷이 동시에 부딪히기는 어려워 두 개씩 합쳐져요. <b>pp 연쇄</b>의 세 단계를 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음 단계의 핵 고르기</div><div class="picks"><button type="button" data-act="pick1" aria-pressed="${S.seqStep>1}">헬륨-3 (³He)</button><button type="button" data-act="pick0" aria-pressed="${S.seqStep>0}">중수소 (²H)</button><button type="button" data-act="pick2" aria-pressed="${S.seqStep>2}">헬륨-4 (⁴He)</button>${S.seqStep?`<button type="button" data-act="resetSeq">다시</button>`:""}</div>`)+`<p>${S.wrong>=0?`지금은 <b>${SEQ_NAMES[S.seqStep]}</b> 차례예요.`:S.seqStep===0?"1단계: 양성자 둘(p+p)이 먼저 무엇이 될까요?":S.seqStep===1?"2단계: 중수소에 양성자 하나가 더 붙어요!":S.seqStep===2?"3단계: 헬륨-3 둘이 만나 무엇이 될까요?":"<b>완벽해요!</b> ²H → ³He → ⁴He 순서로 진행돼요."}</p>`,
       r:`마지막 단계에서는 양성자 두 개가 다시 풀려나 다음 반응에 쓰여요.`,
       scene:S=>{
         const xs=[-210,0,210], kinds=["d","he3","he4"], syms=["²H","³He","⁴He"], lbl=["1. p+p → ²H","2. ²H+p → ³He","3. ³He+³He → ⁴He"];
         const B=xs.map((x,i)=>part("fusion1Nucleus","st"+i,x,0,{w:74,d:74,h:74,kind:i<S.seqStep?kinds[i]:"n",sym:i<S.seqStep?syms[i]:"?",hot:i<S.seqStep?.7:0}));
         const L=B.map((b,i)=>(i%2?above:under)(b,i<S.seqStep?lbl[i]:`${i+1}단계 ?`,{tone:i<S.seqStep?"ok":"mute"}));
         const W=[link(B[0],B[1],{flow:S.seqStep>=2?go2(1.4,"sun",1):null}),link(B[1],B[2],{flow:S.seqStep>=3?go2(1.4,"sun",1):null})];
         return {B,L,W};
       }},
      {n:"줄어든 질량",k:"직접 해보기",h:"질량 약 0.7%가 에너지가 돼요",legend:"E = mc² (c ≈ 3×10⁸ m/s), 질량 감소 약 0.7%로 계산했어요.",
       b:`<p>헬륨-4 하나는 원래 양성자 네 개보다 <b>약 0.7%</b> 가벼워요. 줄어든 질량은 <b>E = mc²</b>에 따라 엄청난 에너지가 돼요.</p>`,
       c:S=>{ const mg=S.kg*7, coal=S.kg*20; return ctl(range("바꾸는 수소 질량","kg",S.kg,1,10,1,S.kg+" g","1 g","10 g"))+`<p>줄어든 질량은 <b>${mg} mg</b>뿐이지만, 에너지는 약 <b>${(S.kg*6.3).toFixed(1)}×10¹¹ J</b>예요. 석탄 약 <b>${num(coal)}톤</b>을 태운 열량과 맞먹어요.</p>`; },
       r:`빛의 속도 c가 워낙 커서 c²을 곱하면 아주 작은 질량도 거대한 에너지가 돼요.`,
       scene:S=>{
         const sc=part("fusion1Scale","sc",-150,0,{tilt:-.35,lcol:"acc",rcol:"sun",lval:.82,rval:.72,ltxt:"4H",rtxt:"He"});
         const gm=part("fusion1Nucleus","gm",55,-90,{w:64,d:64,h:64,kind:"gamma",sym:"E",hot:1});
         const br=part("bar","en",235,40,{w:68,d:58,h:18+S.kg*16,m:"sun",grow:1});
         return {B:[sc,gm,br],L:[under(sc,"0.7% 가벼워짐"),above(gm,"E = mc²",{tone:"sun"}),under(br,`석탄 약 ${num(S.kg*20)}톤급`,{tone:"ok"})],W:[{...link(sc,gm,{turn:"x"}),flow:go2(1.1,"sun",2)}],V:[[235,40,190]]};
       }},
      {n:"26.7 MeV",k:"개념",h:"헬륨 하나마다 약 26.7 MeV가 나와요",legend:"pp 연쇄 1회(4H → He) 기준 대략적인 에너지 분배예요.",
       b:`<p>수소 넷이 헬륨 하나가 될 때 나오는 에너지는 <b>약 26.7 MeV</b>예요. 화학 연소 한 번보다 수백만 배 큰 에너지예요.</p><p>이 가운데 약 26.2 MeV는 별을 데우는 빛과 열이 되고, 약 0.5 MeV(약 2%)는 중성미자가 실어 날라요.</p>`,
       r:`MeV는 핵물리에서 쓰는 에너지 단위로, 전자 하나를 100만 볼트로 가속한 에너지예요.`,
       scene:()=>{
         const he=part("fusion1Nucleus","he",-210,0,{w:84,d:84,h:84,kind:"he4",sym:"⁴He",hot:.8});
         const b1=part("bar","b1",30,-50,{w:76,d:62,h:170,m:"sun"}), b2=part("bar","b2",200,50,{w:76,d:62,h:16,m:"teal"});
         return {B:[he,b1,b2],L:[under(he,"4H → ⁴He"),above(b1,"빛과 열 약 26.2 MeV",{tone:"sun"}),above(b2,"중성미자 약 0.5 MeV")],W:[{...link(he,b1,{turn:"y"}),flow:go2(1.2,"sun",2)},{...link(he,b2,{turn:"y"}),flow:go2(1.2,"acc",1)}]};
       }},
      {n:"태양의 1초",k:"직접 해보기",h:"태양은 1초에 수소 약 6억 톤을 바꿔요",legend:"태양의 실제 광도에서 역산한 대략적인 값이에요.",
       b:`<p>태양은 1초마다 수소 <b>약 6억 톤</b>을 헬륨으로 바꿔요. 그중 약 0.7%인 <b>약 400만 톤</b>의 질량이 매초 빛으로 변해 우주로 퍼져요.</p>`,
       c:S=>ctl(range("지나간 시간","sec",S.sec,1,10,1,S.sec+"초","1초","10초"))+`<p>${S.sec}초 동안 수소 약 <b>${S.sec*6}억 톤</b>이 바뀌고, 질량 약 <b>${num(S.sec*400)}만 톤</b>이 에너지로 사라졌어요. 그래도 태양 전체에 비하면 아주 작아요.</p>`,
       r:`이렇게 매초 수백만 톤씩 줄어들어도 태양 수명 100억 년 동안 줄어드는 질량은 전체의 0.1% 미만이에요.`,
       scene:S=>{
         const st=part("fusion1Star","st",-200,0,{w:146,d:146,h:146,col:"sun",glow:.8});
         const b1=part("bar","bh",40,-55,{w:68,d:56,h:16+S.sec*15,m:"acc",grow:1});
         const b2=part("bar","bm",205,55,{w:68,d:56,h:10+S.sec*10,m:"sun",grow:1});
         return {B:[st,b1,b2],L:[under(st,"태양"),above(b1,`수소 약 ${S.sec*6}억 톤`),above(b2,`질량 감소 약 ${num(S.sec*400)}만 톤`,{tone:"sun"})],W:[{...link(st,b1,{turn:"y"}),flow:go2(1.1,"acc",2)},{...link(st,b2,{turn:"y"}),flow:go2(.9,"sun",3)}],V:[[40,-55,180]]};
       }},
      {n:"중성미자",k:"개념",h:"중성미자는 별을 바로 빠져나와요",legend:"중성미자와 광자가 태양을 빠져나오는 길의 차이에요.",
       b:`<p>첫 단계에서 생기는 <b>중성미자</b>는 particle 앱에서 보았듯 다른 물질과 거의 부딪히지 않아요.</p><p>그래서 빛은 별 속에서 수만 년 헤매지만, 중성미자는 태양을 그대로 뚫고 나와 약 <b>8분</b> 만에 지구에 도착해요.</p>`,
       r:`지하 깊숙한 검출기에서 태양 중성미자를 관측해 별 중심의 핵융합을 직접 확인했어요.`,
       scene:()=>{
         const st=part("fusion1Star","st",-180,0,{w:152,d:152,h:152,cut:1,mode:"sun",col:"sun",glow:.6});
         const nu=part("fusion1Nucleus","nu",40,-40,{w:58,d:58,h:58,kind:"nu",sym:"ν"});
         const e=part("globe","e",240,0,{w:84,d:84,h:110});
         return {B:[st,nu,e],L:[under(st,"태양 중심"),above(nu,"부딪히지 않고 통과!",{tone:"ok"}),under(e,"지구 (약 8분)")],W:[{...link(st,nu,{turn:"y"}),flow:go2(.9,"green",2)},{...link(nu,e,{turn:"x"}),flow:go2(.9,"green",2)}]};
       }},
      {n:"느린 첫 걸음",k:"직접 해보기",h:"가장 느린 첫 단계가 수명을 정해요",legend:EX,
       b:`<p>양성자 둘이 부딪혀 중수소가 되려면 하나가 중성자로 바뀌어야 해요. 이 반응이 <b>극도로 느려서</b> 별이 천천히 오래 빛나요.</p>`,
       c:S=>ctl(picks("첫 단계(p+p) 속도라면?","fast",FAST.map(x=>x[0]),S.fast))+`<p>${FAST[S.fast][1]}</p>`,
       r:`양성자 하나는 평균 수십억 년 만에 반응하지만, 태양 중심에 입자가 워낙 많아 매초 막대한 에너지가 나와요.`,
       scene:S=>{
         const h1=[22,85,150][S.fast], b1=part("bar","g1",-200,0,{w:64,d:58,h:h1,m:S.fast?"bad":"acc",grow:1});
         const b2=part("bar","g2",-40,0,{w:64,d:58,h:135,m:"sun"}), b3=part("bar","g3",120,0,{w:64,d:58,h:115,m:"sun"});
         const ck=part("clock","ck",265,0,{t:[.08,.55,.95][S.fast],st:S.fast===2?"bad":"ok"});
         return {B:[b1,b2,b3,ck],L:[under(b1,"1단계 p+p"),above(b2,"2단계 (빠름)",{tone:"mute"}),under(b3,"3단계"),above(ck,["약 100억 년","약 1,000만 년","순식간"][S.fast],{tone:S.fast?"bad":"ok"})],V:[[-40,0,165]]};
       }}
    ]
  };
})();

const CNOCYCLE=(()=>{
  const CYC=[
    ["¹²C + H → ¹³N","탄소-12가 양성자를 잡아 질소-13이 돼요."],
    ["¹³N → ¹³C","질소-13이 붕괴해 탄소-13으로 바뀌어요."],
    ["¹³C + H → ¹⁴N","탄소-13이 양성자를 잡아 질소-14가 돼요."],
    ["¹⁴N + H → ¹⁵O","질소-14가 양성자를 잡아 산소-15가 돼요."],
    ["¹⁵O → ¹⁵N","산소-15가 붕괴해 질소-15가 돼요."],
    ["¹⁵N + H → ¹²C + ⁴He","질소-15가 양성자를 잡으면 헬륨-4가 나오고 탄소-12로 돌아와요!"]
  ];
  const ppR=T=>Math.pow(T/15,4), cnoR=T=>.01*Math.pow(T/15,20);
  const cnoShare=T=>{ const a=ppR(T), b=cnoR(T); return b/(a+b); };
  const M5=[
    ["0.8 M☉",.8,12,.002,"작고 덜 뜨거워 거의 모두 pp 연쇄예요."],
    ["1.0 M☉ (태양)",1.0,15,.01,"태양은 약 99%가 pp, 약 1%만 CNO예요."],
    ["1.3 M☉ (경계)",1.3,18,.5,"대략 태양 질량의 1.3배쯤에서 둘이 비슷해져요."],
    ["2.0 M☉",2.0,22,.92,"중심이 뜨거워 CNO 순환이 압도적으로 우세해요."],
    ["5.0 M☉",5.0,27,.99,"무거운 별은 사실상 CNO 순환이 에너지를 다 만들어요."]
  ];
  const WHY7=[
    ["뜨거운 중심","질량이 크면 중심 온도가 2,000만 K를 훌쩍 넘겨 CNO 순환에 불이 붙어요."],
    ["가파른 CNO 속도","온도가 조금만 올라도 CNO 반응 속도가 폭증해 밝기가 크게 뛰어요."],
    ["대류핵 순환","대류핵이 바깥의 신선한 수소를 중심으로 계속 끌어와 더 많은 연료를 빨리 태워요."]
  ];
  return {
    id:"cno-cycle",title:"무거운 별의 탄소 순환",sub:"더 뜨거운 별에서는 탄소·질소·산소가 촉매로 나서 수소를 빠르게 태워요.",
    legend:"CNO 순환과 온도 민감도를 간단한 비례식으로 어림한 값이에요.",key:"CNO 순환 탄소 질소 산소 촉매 온도 민감도 1.3 태양 질량 대류핵",
    init:()=>({step:0,cyc:0,cmp:0,temp:15,m5:1,why7:0}),
    acts:{ stepCno:S=>{ S.cyc=(S.cyc+1)%6; } },
    goals:[["탄소·질소·산소 촉매 고리",0],["pp와 같은 최종 결과",1],["온도 민감도 비교",2],["태양의 CNO 비율 약 1%",3],["1.3 태양 질량 경계",4],["무거운 별의 대류핵",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["순환 단계",`${S.cyc+1} / 6`,1],["반응",CYC[S.cyc][0],0]];
      if(s===1) return [["방식",S.cmp?"CNO 순환":"pp 연쇄",0],["최종 결과","4H → ⁴He (같음)",1]];
      if(s===2) return [["중심 온도",`${num(S.temp*100)}만 K`,0],["CNO 비율",pct(cnoShare(S.temp)),1]];
      if(s===3) return [["태양 pp 연쇄","약 99%",1],["태양 CNO 순환","약 1%",0]];
      if(s===4) return [["별 질량",M5[S.m5][0],0],["주력 반응",M5[S.m5][3]<.45?"pp 연쇄":M5[S.m5][3]<.55?"비슷함":"CNO 순환",1]];
      if(s===5) return [["태양 중심","복사층",0],["무거운 별 중심","대류핵",1]];
      return [["요인",WHY7[S.why7][0],1]];
    },
    steps:[
      {n:"촉매 고리",k:"직접 해보기",h:"탄소·질소·산소가 촉매로 돌아요",legend:EX,
       b:`<p>탄소(C)가 양성자를 하나씩 받아 <b>질소(N)·산소(O)</b>를 거쳐 다시 탄소로 돌아오는 길을 <b>CNO 순환</b>이라고 해요.</p>`,
       c:S=>ctl(act("stepCno",S.cyc<5?`다음 반응 (${S.cyc+2}/6)`:"다시 처음(¹²C)으로"))+`<p><b>${CYC[S.cyc][0]}</b>: ${CYC[S.cyc][1]}</p>`,
       r:`탄소는 없어지지 않고 되돌아오므로 반응을 돕는 촉매 역할을 해요.`,
       scene:S=>{
         const nodes=[["c","¹²C"],["n13","¹³N"],["c","¹³C"],["n14","¹⁴N"],["o15","¹⁵O"],["n15","¹⁵N"]];
         const B=nodes.map(([k,sym],i)=>{
           const a=-Math.PI/2+i*Math.PI/3;
           return part("fusion1Nucleus","c"+i,Math.cos(a)*175,Math.sin(a)*125,{w:62,d:62,h:62,kind:k,sym,hot:i===S.cyc?1:0});
         });
         const W=B.map((b,i)=>link(b,B[(i+1)%6],{flow:i===S.cyc?go2(1,"sun",2):null}));
         const L=[above(B[S.cyc],CYC[S.cyc][0],{tone:"sun"})];
         if(S.cyc===5){
           const he=part("fusion1Nucleus","he",0,0,{w:72,d:72,h:72,kind:"he4",sym:"⁴He",hot:1});
           B.push(he); L.push(under(he,"헬륨-4 방출!",{tone:"ok"}));
         }
         return {B,L,W,V:[[-210,-150,0],[210,150,0]]};
       }},
      {n:"같은 결과",k:"직접 해보기",h:"최종 결과는 pp와 똑같이 4H → He예요",legend:EX,
       b:`<p>중간에 탄소·질소·산소를 거치지만, 한 바퀴가 끝나면 탄소는 그대로 남아요. 결국 바뀌는 것은 <b>수소 넷 → 헬륨 하나</b>예요.</p>`,
       c:S=>ctl(picks("경로 비교","cmp",["pp 연쇄","CNO 순환"],S.cmp))+`<p>${S.cmp?"CNO 순환도 수소 네 개를 헬륨 하나로 바꾸며 약 <b>26.7 MeV</b>를 내요. 탄소-12는 다시 출발선으로 돌아가요.":"pp 연쇄는 양성자끼리 직접 합쳐 헬륨 하나와 약 <b>26.7 MeV</b>를 만들어요."}</p>`,
       scene:S=>{
         const h=part("fusion1Nucleus","h",-240,0,{w:68,d:68,h:68,kind:"p",sym:"4H"});
         const mid=part("hub","hub",0,0,{m:S.cmp?"violet":"sun",icon:S.cmp?"loop":"bolt"});
         const he=part("fusion1Nucleus","he",240,0,{w:76,d:76,h:76,kind:"he4",sym:"⁴He",hot:.8});
         const B=[h,mid,he], L=[under(h,"수소 4개"),above(mid,S.cmp?"탄소 촉매 순환":"직접 충돌 (pp)",{tone:"sun"}),under(he,"헬륨 1개 + 에너지")];
         if(S.cmp){
           const c=part("fusion1Nucleus","cat",0,-135,{w:60,d:60,h:60,kind:"c",sym:"¹²C",hot:.5});
           B.push(c); L.push(above(c,"촉매 (그대로 남음)",{tone:"ok"}));
         }
         return {B,L,W:[{...link(h,mid),flow:go2(1.2,"acc",2)},{...link(mid,he),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"온도 민감도",k:"직접 해보기",h:"온도가 조금만 올라도 속도가 폭증해요",legend:"pp ∝ T⁴, CNO ∝ T²⁰ 근처의 대략적인 비례로 어림했어요.",
       b:`<p>탄소는 전하가 커서 양성자와 합쳐지려면 더 뜨거워야 해요. 대신 온도가 오르면 CNO 속도가 <b>가파르게</b> 치솟아요.</p>`,
       c:S=>{ const sh=cnoShare(S.temp); return ctl(range("중심 온도","temp",S.temp,12,24,1,`${num(S.temp*100)}만 K`,"1,200만 K","2,400만 K"))+`<p>이 온도에서 CNO 비율은 <b>${pct(sh)}</b>예요. ${S.temp<=15?"태양 온도(1,500만 K)에서는 pp가 거의 전부예요.":S.temp<20?"온도가 오르자 CNO가 무섭게 따라붙어요.":"2,000만 K를 넘자 CNO가 pp를 훌쩍 앞질러요."}</p>`; },
       r:`pp는 대략 T⁴, CNO는 대략 T¹⁶~T²⁰에 비례해 온도에 훨씬 민감해요.`,
       scene:S=>{
         const a=ppR(S.temp), b=cnoR(S.temp), st=part("fusion1Star","st",-200,0,{w:136,d:136,h:136,col:S.temp>=21?"blue":S.temp>=18?"white":"sun",glow:Math.min(1,(S.temp-10)/14)});
         const hp=Math.max(12,Math.min(170,Math.log10(a*20+1)*52)), hc=Math.max(8,Math.min(170,Math.log10(b*20+1)*45));
         const b1=part("bar","pp",40,0,{w:72,d:62,h:hp,m:"sun",grow:1}), b2=part("bar","cno",210,0,{w:72,d:62,h:hc,m:"violet",grow:1});
         return {B:[st,b1,b2],L:[under(st,`${num(S.temp*100)}만 K`),above(b1,`pp ${pct(1-cnoShare(S.temp))}`),above(b2,`CNO ${pct(cnoShare(S.temp))}`,{tone:cnoShare(S.temp)>.5?"sun":"mute"})],V:[[210,0,190]]};
       }},
      {n:"태양은 약 1%",k:"개념",h:"태양은 대부분 pp이고 CNO는 약 1%예요",legend:"태양 내부 모형과 중성미자 관측에 따른 대략적인 비율이에요.",
       b:`<p>태양 중심은 약 1,500만 K예요. CNO 순환이 본격적으로 깨어나기엔 살짝 낮아서, 태양 빛의 <b>약 99%</b>는 pp 연쇄가 만들어요.</p><p>CNO 순환이 차지하는 몫은 대략 <b>1%</b> 안팎이에요.</p>`,
       r:`지구 지하 검출기가 태양에서 온 CNO 중성미자를 실제로 잡아내 이 비율을 확인했어요.`,
       scene:()=>{
         const st=part("fusion1Star","st",-200,0,{w:144,d:144,h:144,col:"sun",glow:.65});
         const b1=part("bar","pp",40,0,{w:84,d:66,h:175,m:"sun"}), b2=part("bar","cno",210,0,{w:84,d:66,h:8,m:"violet"});
         return {B:[st,b1,b2],L:[under(st,"태양 (약 1,500만 K)"),above(b1,"pp 연쇄 약 99%",{tone:"sun"}),above(b2,"CNO 약 1%")],V:[[40,0,195]]};
       }},
      {n:"1.3배 경계",k:"직접 해보기",h:"질량 약 1.3배보다 크면 CNO가 우세해요",legend:"별 질량에 따른 중심 온도와 반응 비율의 대략값이에요.",
       b:`<p>별 질량이 태양의 <b>약 1.3배</b>를 넘으면 중심이 충분히 뜨거워져 CNO 순환이 pp 연쇄를 앞질러요. 질량을 골라 확인해 보세요.</p>`,
       c:S=>{ const [nm,,,sh,msg]=M5[S.m5]; return ctl(picks("별 질량 고르기","m5",M5.map(x=>x[0]),S.m5))+`<p><b>${nm}</b>: pp ${pct(1-sh)}, CNO <b>${pct(sh)}</b>. ${msg}</p>`; },
       scene:S=>{
         const [,M,T,sh]=M5[S.m5], sz=90+Math.pow(M,.4)*36;
         const st=part("fusion1Star","st",-190,0,{w:sz,d:sz,h:sz,col:M>=2?"blue":M>=1.3?"white":M>=1?"sun":"orange",glow:Math.min(1,.25+M*.15)});
         const b1=part("bar","pp",40,0,{w:72,d:60,h:10+(1-sh)*160,m:"sun",grow:1}), b2=part("bar","cno",205,0,{w:72,d:60,h:10+sh*160,m:"violet",grow:1});
         return {B:[st,b1,b2],L:[under(st,`약 ${T}00만 K`),above(b1,`pp ${pct(1-sh)}`),above(b2,`CNO ${pct(sh)}`,{tone:sh>=.5?"sun":"mute"})],V:[[40,0,185]]};
       }},
      {n:"중심 대류핵",k:"개념",h:"무거운 별은 중심이 대류로 뒤섞여요",legend:"태양과 무거운 별의 내부 층 구조 비교예요.",
       b:`<p>CNO 순환은 가장 뜨거운 한가운데에 열이 몰려요. 빛만으로는 열을 다 빼지 못해, 중심 기체가 끓듯 뒤섞이는 <b>대류핵</b>이 생겨요.</p><p>태양과 반대예요. 태양은 안쪽이 조용한 복사층이고 바깥쪽이 대류층이에요.</p>`,
       r:`대류핵 덕분에 바깥의 수소가 중심으로 계속 공급돼 핵이 고르게 타요.`,
       scene:()=>{
         const s1=part("fusion1Star","s1",-165,0,{w:152,d:152,h:152,cut:1,mode:"sun",col:"sun",glow:.5});
         const s2=part("fusion1Star","s2",165,0,{w:168,d:168,h:168,cut:1,mode:"massive",col:"blue",glow:.8});
         return {B:[s1,s2],L:[above(s1,"태양형 (1.3M☉ 미만)"),under(s1,"안: 복사층 · 겉: 대류층"),above(s2,"무거운 별 (1.3M☉ 이상)",{tone:"sun"}),under(s2,"안: 대류핵 · 겉: 복사층")]};
       }},
      {n:"빨리 타는 이유",k:"직접 해보기",h:"무거운 별이 빨리 타는 이유가 하나 더",legend:EX,
       b:`<p>무거운 별은 중심이 뜨거워 CNO 순환이 폭증하는 데다, 대류핵이 연료를 끌어와 더 맹렬히 태워요. 요인마다 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("무거운 별 속 요인","why7",WHY7.map(x=>x[0]),S.why7))+`<p>${WHY7[S.why7][1]}</p>`,
       r:`그래서 질량 몇 배 차이로 수명이 수십억 년에서 수천만 년으로 확 줄어들어요.`,
       scene:S=>{
         const st=part("fusion1Star","st",-160,0,{w:160,d:160,h:160,cut:1,mode:"massive",col:"blue",glow:.9,focus:S.why7===2?0:undefined});
         const bs=WHY7.map(([t],i)=>part("pack","w"+i,170,(i-1)*105,{w:136,d:54,h:40,m:i===S.why7?"sun":"navy",text:t,fs:15,hit:["why7",i]}));
         return {B:[st,...bs],L:[under(st,"무거운 별 (CNO 우세)"),above(bs[S.why7],"선택됨",{tone:"sun"})],W:bs.map((b,i)=>({...link(st,b,{at:20}),flow:i===S.why7?go2(1.1,"sun",2):null}))};
       }}
    ]
  };
})();

const ENERGYPATH=(()=>{
  const WALK=(()=>{
    const r=rng(77), pts=[[0,0]];
    let x=0, y=0;
    for(let i=0;i<100;i++){ const a=r()*Math.PI*2; x+=Math.cos(a)*20; y+=Math.sin(a)*20; pts.push([x,y]); }
    return pts;
  })();
  const MFP=[["1 mm",.1],["0.3 mm",.03],["0.1 mm",.01]]; // cm 단위
  const escYr=cm=>Math.pow(7e10,2)/(cm*3e10*3.156e7); // R^2 / (l*c) in years
  const ZONES=[
    ["중심핵 (0~25%)","수소가 헬륨으로 합쳐지며 감마선 광자가 태어나는 곳이에요."],
    ["복사층 (25~70%)","광자가 수없이 부딪히고 튕기며 아주 느리게 바깥으로 빠져나가요."],
    ["대류층 (70~100%)","바깥쪽은 덜 뜨거워 빛이 막히므로, 뜨거운 기체 덩어리가 직접 올라와요."]
  ];
  const RACE=[
    ["출발 (0초)","태양 중심에서 감마선 광자와 중성미자가 동시에 출발해요."],
    ["2.3초 뒤","중성미자는 빛의 속도로 직진해 태양 표면을 이미 빠져나왔어요! 광자는 아직 중심 근처예요."],
    ["약 17만 년 뒤","수없이 부딪히며 가시광선으로 바뀐 광자가 마침내 표면에 도착해 우주로 떠나요."]
  ];
  return {
    id:"energy-path",title:"중심에서 표면까지의 긴 길",sub:"광자는 수없이 부딪히며 수만 년 이상 걸려 나오고, 중성미자는 2초 만에 나와요.",
    legend:"무작위 걸음(거리 ∝ √N)과 태양 반지름 약 70만 km로 어림한 계산이에요.",key:"무작위 걸음 광자 복사층 대류층 쌀알 무늬 중성미자 2초 햇빛",
    init:()=>({step:0,wN:10,nExp:4,mfp:1,zone:1,race:0}),
    acts:{
      walk:S=>{ S.wN=Math.min(100,S.wN+10); },
      resetW:S=>{ S.wN=10; }
    },
    goals:[["광자의 무작위 걸음",0],["√N 거리 법칙",1],["수만~수십만 년 탈출 시간",2],["복사층과 대류층 나누기",3],["표면의 쌀알 무늬",4],["중성미자 2초와 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const [x,y]=WALK[S.wN]; return [["걸음 수",S.wN+"걸음",0],["출발점 거리",`${(Math.hypot(x,y)/20).toFixed(1)}걸음`,1]]; }
      if(s===1){ const N=Math.pow(10,S.nExp); return [["걸음 수 N",big(N),0],["평균 거리 √N",num1(Math.sqrt(N)),1]]; }
      if(s===2){ const y=escYr(MFP[S.mfp][1]); return [["한 걸음 거리",MFP[S.mfp][0],0],["탈출 시간",`약 ${big(y)}년`,1]]; }
      if(s===3) return [["선택한 층",ZONES[S.zone][0],1]];
      if(s===4) return [["쌀알 하나 지름","약 1,000 km",0],["수명","약 몇 분",1]];
      if(s===5) return [["중성미자","약 2.3초",1],["광자","수만~수십만 년",0]];
      return [["태양 속 이동","수만~수십만 년",1],["표면→지구","약 8분",0]];
    },
    steps:[
      {n:"무작위 걸음",k:"직접 해보기",h:"광자가 수없이 부딪히며 나아가요",legend:SIM,
       b:`<p>별 속은 입자가 빽빽해 <b>광자</b>가 조금만 가도 부딪혀 방향이 제멋대로 바뀌어요. 이런 움직임을 <b>무작위 걸음</b>이라고 해요.</p>`,
       c:S=>{ const [x,y]=WALK[S.wN], d=(Math.hypot(x,y)/20).toFixed(1); return ctl(act("walk",S.wN<100?"10걸음 더 걷기":"100걸음 완료")+act("resetW","처음부터",1))+`<p><b>${S.wN}걸음</b>이나 걸었는데 출발점에서 겨우 <b>${d}걸음</b> 떨어졌어요. 왔다 갔다 하며 제자리를 맴돌아요.</p>`; },
       r:`실제 태양 속 광자는 표면에 닿기 전까지 상상을 초월할 만큼 많이 부딪혀요.`,
       scene:S=>{
         const pad=part("pad","p0",0,0,{w:360,d:300,h:8}), path=WALK.slice(0,S.wN+1).map(([x,y])=>[x,y,14]);
         const [ex,ey]=WALK[S.wN], ph=part("fusion1Nucleus","ph",ex,ey,{z:10,w:44,d:44,h:44,kind:"gamma",sym:"γ",hot:.8});
         const st=part("pack","st",0,0,{z:8,w:24,d:24,h:12,m:"acc"});
         return {B:[pad,st,ph],L:[above(ph,`${S.wN}걸음`,{tone:"sun"}),under(pad,"가운데 출발 · 파란 선은 직선 거리")],W:[{p:path,tone:"sun",over:1},{p:[[0,0,14],[ex,ey,14]],tone:"acc",over:1}],V:[[-180,-150,0],[180,150,0]]};
       }},
      {n:"√N의 법칙",k:"직접 해보기",h:"걸음이 N개면 거리는 √N배뿐이에요",legend:"평균 이동 거리 = 한 걸음 × √N 공식으로 계산했어요.",
       b:`<p>방향이 매번 바뀌면, <b>N걸음</b> 걸어 도달하는 평균 거리는 <b>√N</b>배에 그쳐요. 거리를 10배 늘리려면 걸음은 100배 필요해요.</p>`,
       c:S=>{ const N=Math.pow(10,S.nExp), rt=Math.sqrt(N); return ctl(range("걸음 수 N","nExp",S.nExp,1,6,1,big(N)+"걸음","10걸음","100만 걸음"))+`<p>똑바로 가면 ${big(N)}만큼 가지만, 무작위 걸음은 평균 <b>${num1(rt)}</b>만큼만 나아가요. 걸음이 많아질수록 차이가 벌어져요.</p>`; },
       r:`그래서 태양 반지름(약 70만 km)을 빠져나오는 데 천문학적인 걸음이 필요해요.`,
       scene:S=>{
         const N=Math.pow(10,S.nExp), rt=Math.sqrt(N);
         const b1=part("bar","str",-140,0,{w:76,d:64,h:24+S.nExp*26,m:"acc",grow:1});
         const b2=part("bar","rnd",140,0,{w:76,d:64,h:14+S.nExp*13,m:"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,`직진 ${big(N)}`),under(b1,"걸음 수 N"),above(b2,`무작위 ${num1(rt)}`,{tone:"sun"}),under(b2,"평균 거리 √N")],V:[[0,0,200]]};
       }},
      {n:"수만~수십만 년",k:"직접 해보기",h:"태양 밖으로 나오는 데 수만 년 이상",legend:"태양 반지름 약 70만 km, t ≈ R² ÷ (한 걸음 × 빛의 속도)로 어림했어요.",
       b:`<p>태양 속 광자가 부딪히기 전 가는 평균 거리는 밀리미터 안팎이에요. 거리를 바꿔 탈출 시간을 구해 보세요.</p>`,
       c:S=>{ const [lb,cm]=MFP[S.mfp], yr=escYr(cm); return ctl(picks("한 걸음 평균 거리","mfp",MFP.map(x=>x[0]),S.mfp))+`<p>평균 거리가 <b>${lb}</b>면 약 <b>${big(yr)}년</b> 걸려요. 실제 태양은 깊이에 따라 달라 대략 <b>수만~수십만 년</b> 걸려요.</p>`; },
       r:`중심에 가까울수록 빽빽해 한 걸음이 더 짧아요.`,
       scene:S=>{
         const yr=escYr(MFP[S.mfp][1]), st=part("fusion1Star","st",-175,0,{w:152,d:152,h:152,cut:1,mode:"walk",col:"sun",glow:.65});
         const b=part("bar","tm",70,0,{w:72,d:62,h:18+Math.min(165,yr/3300),m:"sun",grow:1});
         const ck=part("clock","ck",230,0,{t:[.25,.55,.92][S.mfp]});
         return {B:[st,b,ck],L:[under(st,"반지름 약 70만 km"),above(b,`약 ${big(yr)}년`,{tone:"sun"}),under(ck,"탈출 시간")],W:[{...link(st,b),flow:go2(2.6-S.mfp*.4,"sun",2)}],V:[[70,0,195]]};
       }},
      {n:"복사층과 대류층",k:"직접 해보기",h:"바깥쪽에선 대류로 열이 올라와요",legend:"태양 내부의 세 층(중심핵·복사층·대류층) 모형이에요.",
       b:`<p>태양 안쪽은 빛이 부딪히며 전하는 <b>복사층</b>이지만, 바깥 약 30%는 뜨거운 기체가 덩어리째 오르내리는 <b>대류층</b>이에요.</p>`,
       c:S=>ctl(picks("살펴볼 층","zone",ZONES.map(z=>z[0]),S.zone))+`<p>${ZONES[S.zone][1]}</p>`,
       r:`끓는 냄비의 물이 아래에서 데워져 위로 솟아오르는 것과 같은 대류 현상이에요.`,
       scene:S=>{
         const st=part("fusion1Star","st",-150,0,{w:164,d:164,h:164,cut:1,mode:"sun",col:"sun",glow:.6,focus:S.zone});
         const pads=ZONES.map(([t],i)=>part("pack","z"+i,175,(i-1)*105,{w:146,d:54,h:38,m:i===S.zone?"sun":"navy",text:t.split(" ")[0],fs:15,hit:["zone",i]}));
         return {B:[st,...pads],L:[under(st,"태양 단면"),above(pads[S.zone],ZONES[S.zone][0],{tone:"sun"})],W:pads.map((b,i)=>({...link(st,b,{at:20}),flow:i===S.zone?go2(1.2,"sun",2):null}))};
       }},
      {n:"쌀알 무늬",k:"개념",h:"표면의 쌀알 무늬가 대류 덩어리예요",legend:"태양 표면을 확대한 대류 세포 모형이에요.",
       b:`<p>대류층 꼭대기까지 올라온 뜨거운 기체는 밝게 빛난 뒤 식어서 가장자리로 가라앉아요. 그래서 표면에 <b>쌀알 무늬</b>가 생겨요.</p><p>sun 앱에서 보았듯 쌀알 하나 지름이 약 1,000 km에 이르며, 몇 분마다 새로 생기고 사라져요.</p>`,
       r:`가운데가 밝고 가장자리가 어두운 이유는 올라오는 기체가 가라앉는 기체보다 뜨겁기 때문이에요.`,
       scene:()=>{
         const pad=part("pad","p0",0,0,{w:320,d:260,h:10,m:"bad"}), B=[pad];
         for(let r=0;r<3;r++) for(let c=0;c<3;c++){
           const x=-100+c*100, y=-80+r*80, hot=(r+c)%2===0;
           B.push(part("bar",`g${r}_${c}`,x,y,{z:10,w:72,d:56,h:hot?42:18,m:hot?"sun":"bad"}));
         }
         return {B,L:[above(B[5],"뜨거운 기체 상승",{tone:"sun"}),under(pad,"가장자리로 식어 하강")]};
       }},
      {n:"광자 vs 중성미자",k:"직접 해보기",h:"중성미자는 약 2초 만에 나와요",legend:"70만 km ÷ 초속 30만 km ≈ 2.3초로 계산했어요.",
       b:`<p>중심에서 동시에 출발해도 <b>중성미자</b>는 부딪히지 않아 빛의 속도로 곧장 나와요. 70만 km를 약 <b>2.3초</b> 만에 통과해요.</p>`,
       c:S=>ctl(picks("경주 시점","race",RACE.map(r=>r[0]),S.race))+`<p>${RACE[S.race][1]}</p>`,
       r:`그래서 중성미자는 지금 이 순간 태양 중심의 상태를 바로 전해 주는 메신저예요.`,
       scene:S=>{
         const st=part("fusion1Star","st",-205,0,{w:152,d:152,h:152,cut:1,mode:"walk",col:"sun",glow:.6});
         const nx=[-125,215,265][S.race], gx=[-125,-95,215][S.race];
         const nu=part("fusion1Nucleus","nu",nx,-95,{w:56,d:56,h:56,kind:"nu",sym:"ν"});
         const ph=part("fusion1Nucleus","ph",gx,95,{w:56,d:56,h:56,kind:"gamma",sym:"γ",hot:.8});
         return {B:[st,nu,ph],L:[{id:"sl",x:-260,y:-20,z:0,dy:76,text:"태양 중심",tone:"mute"},above(nu,S.race?"중성미자 탈출! (2.3초)":"중성미자 출발",{tone:"ok"}),under(ph,S.race===2?"광자 탈출! (수만~수십만 년)":"광자 (안에서 헤맴)",{tone:S.race===2?"sun":"bad"})],W:[{p:[[-195,-95,30],[nx,-95,30]],tone:"acc",arrow:S.race>0},{p:[[-195,95,30],[gx,95,30]],tone:"sun",arrow:S.race>0}],V:[[265,0,0]]};
       }},
      {n:"오래된 햇빛",k:"개념",h:"오늘 햇빛은 만들어진 지 오래된 에너지예요",legend:"태양 중심에서 지구까지의 에너지 여정이에요.",
       b:`<p>태양 표면에서 지구까지 빛이 날아오는 시간은 약 <b>8분</b>이에요. 하지만 그 에너지가 중심에서 표면까지 나오는 데는 이미 <b>수만~수십만 년</b>이 걸렸어요.</p><p>부딪히며 에너지가 쪼개져 감마선이 우리가 보는 따뜻한 햇빛으로 바뀌었어요.</p>`,
       r:`오늘 쬐는 햇빛은 인류가 문자를 쓰기 전보다도 오래전에 태양 중심에서 태어난 에너지예요.`,
       scene:()=>{
         const c=part("fusion1Nucleus","c",-260,0,{w:64,d:64,h:64,kind:"gamma",sym:"γ",hot:1});
         const st=part("fusion1Star","st",-40,0,{w:146,d:146,h:146,cut:1,mode:"sun",col:"sun",glow:.7});
         const e=part("globe","e",240,0,{w:84,d:84,h:110});
         return {B:[c,st,e],L:[under(c,"중심핵 감마선"),above(st,"수만~수십만 년",{tone:"sun"}),under(e,"지구 (표면서 약 8분)")],W:[{...link(c,st),flow:go2(2.6,"bad",2)},{...link(st,e),flow:go2(.9,"sun",3)}]};
       }}
    ]
  };
})();

const HRPATH=(()=>{
  const MS=[
    {nm:"적색왜성",m:.5,T:3800,L:.09,col:"red",x:120,y:105},
    {nm:"오렌지 별",m:.8,T:4900,L:.45,col:"orange",x:60,y:55},
    {nm:"태양",m:1.0,T:5800,L:1,col:"sun",x:5,y:10},
    {nm:"흰 별",m:2.0,T:9000,L:11,col:"white",x:-55,y:-45},
    {nm:"푸른 별",m:5.0,T:17000,L:280,col:"blue",x:-110,y:-95},
    {nm:"큰 푸른 별",m:10,T:25000,L:3000,col:"blue",x:-155,y:-135}
  ];
  const ST3=[
    ["1. 주계열 (지금)","중심에서 수소를 안정적으로 태우며 띠 위에 오래 머물러요.","sun",110,5,10],
    ["2. 중심 수소 바닥","중심 수소가 다 타면 중심핵이 오그라들고 껍질에서 수소가 타기 시작해요.","orange",136,55,-30],
    ["3. 적색거성","바깥층이 크게 부풀어 표면은 식어 붉어지지만, 넓어져 훨씬 밝아져요.","red",172,115,-100]
  ];
  const L4=[.01,1,100,10000], T4=[.5,1,2];
  const rad4=S=>Math.sqrt(L4[S.l4]/Math.pow(T4[S.t4],4));
  const fmtR=r=>r>=10?num(r)+" R☉":r>=1?r.toFixed(1)+" R☉":r.toFixed(3)+" R☉";
  const LIFE=[
    {nm:"원시별",x:130,y:-35,col:"red",sz:64,desc:"가스 구름이 모여 수축하며 주계열로 내려와요."},
    {nm:"주계열",x:5,y:10,col:"sun",sz:52,desc:"약 100억 년 동안 수소를 태우며 가장 오래 머물러요."},
    {nm:"적색거성",x:125,y:-105,col:"red",sz:86,desc:"수소가 다 타면 크게 부풀어 오른쪽 위로 올라가요."},
    {nm:"행성상 성운",x:-90,y:-115,col:"blue",sz:46,desc:"바깥 가스를 우주로 날리고 뜨거운 중심핵이 드러나요."},
    {nm:"백색왜성",x:-110,y:105,col:"white",sz:34,desc:"핵융합을 멈추고 왼쪽 아래에서 천천히 식어 가요."}
  ];
  const hrBoard=()=>part("pad","hr",0,0,{w:410,d:330,h:10});
  return {
    id:"hr-path",title:"별이 걸어가는 H-R도 위의 길",sub:"표면 온도와 밝기를 지도에 찍으면 별의 크기와 일생이 한눈에 펼쳐져요.",
    legend:"태양을 1로 둔 상대값과 대표적인 H-R도 위치로 표현했어요.",key:"H-R도 주계열 적색거성 백색왜성 반지름 색 온도 진화 경로",
    init:()=>({step:0,plot:1,ms:2,st3:0,l4:2,t4:0,life:1}),
    acts:{ plotStar:S=>{ S.plot=S.plot<6?S.plot+1:1; } },
    goals:[["H-R도의 주계열 띠",0],["질량이 정하는 자리",1],["적색거성으로 변하기",2],["반지름 R = √(L÷T⁴)",3],["차가운데 밝은 별의 크기",4],["별의 한 생애 그리기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["찍은 별",`${S.plot} / 6개`,1],["모양",S.plot>=4?"대각선 띠!":"찍어 보세요",0]];
      if(s===1){ const b=MS[S.ms]; return [["질량",`${b.m} M☉`,0],["온도",`약 ${num(b.T)} K`,1],["밝기",`약 ${b.L} L☉`,1]]; }
      if(s===2) return [["단계",ST3[S.st3][0],1]];
      if(s===3) return [["밝기·온도",`L=${L4[S.l4]}, T=${T4[S.t4]}`,0],["반지름 R",`약 ${fmtR(rad4(S))}`,1]];
      if(s===4) return [["적색거성","차갑고 아주 큼",1],["백색왜성","뜨겁고 아주 작음",0]];
      if(s===5) return [["현재 단계",LIFE[S.life].nm,1],["진행",`${S.life+1} / 5`,0]];
      return [["지도 축","가로 온도 · 세로 밝기",1]];
    },
    steps:[
      {n:"점 찍기",k:"직접 해보기",h:"밝기와 온도 점들이 띠 모양이에요",legend:"H-R도는 왼쪽이 뜨겁고 위쪽이 밝아요.",
       b:`<p>별의 <b>표면 온도</b>(왼쪽이 뜨거움)와 <b>밝기</b>(위쪽이 밝음)를 지도에 찍은 그림이 <b>H-R도</b>예요. 별들을 찍어 보세요.</p>`,
       c:S=>ctl(act("plotStar",S.plot<6?`별 찍기 (${S.plot}/6)`:"처음부터 다시 찍기"))+`<p>${S.plot<4?`${MS[S.plot-1].nm}을 찍었어요. 계속 찍어 어떤 모양이 나오는지 보세요.`:"점들이 왼쪽 위에서 오른쪽 아래로 <b>대각선 띠</b>를 이뤄요. 이 띠가 <b>주계열</b>이에요."}</p>`,
       r:`밤하늘에서 관측되는 별 대부분이 수소를 태우는 시기라 이 주계열 띠 위에 놓여요.`,
       scene:S=>{
         const bd=hrBoard(), B=[bd], L=[{id:"ax",x:30,y:195,z:10,dy:26,text:"← 뜨거움 (온도) 차가움 →",tone:"mute"},{id:"ay",x:-225,y:50,z:10,dy:-18,text:"↑ 밝기",tone:"mute"}];
         for(let i=0;i<S.plot;i++){
           const d=MS[i], sz=42+i*6;
           B.push(part("fusion1Star","m"+i,d.x,d.y,{z:10,w:sz,d:sz,h:sz,col:d.col,glow:.3+i*.1}));
         }
         const last=MS[S.plot-1];
         L.push(above(B.at(-1),`${last.nm} (${num(last.T)}K)`,{tone:"sun"}));
         return {B,L};
       }},
      {n:"질량과 자리",k:"직접 해보기",h:"주계열 위의 자리는 질량이 정해요",legend:"질량별 주계열 별의 대략적인 온도와 밝기예요.",
       b:`<p>주계열 위에서 별이 어디에 앉을지는 <b>질량</b>이 정해요. 슬라이더로 질량을 바꿔 별이 어느 쪽으로 가는지 보세요.</p>`,
       c:S=>{ const b=MS[S.ms]; return ctl(range("별 질량","ms",S.ms,0,5,1,`${b.m} M☉`,"0.5 M☉","10 M☉"))+`<p><b>${b.nm}</b>(${b.m} M☉): 표면 온도 약 <b>${num(b.T)} K</b>, 밝기 약 <b>${b.L} L☉</b>. ${S.ms<2?"가벼워서 오른쪽 아래에 놓여요.":S.ms===2?"태양은 띠의 한가운데쯤이에요.":"무거울수록 왼쪽 위로 올라가요."}</p>`; },
       r:`질량이 크면 중심이 뜨거워 밝고 표면도 뜨거워져 왼쪽 위에 자리 잡아요.`,
       scene:S=>{
         const bd=hrBoard(), B=[bd], L=[];
         MS.forEach((d,i)=>{
           const on=i===S.ms, sz=on?74:36;
           const st=part("fusion1Star","m"+i,d.x,d.y,{z:on?24:10,w:sz,d:sz,h:sz,col:d.col,glow:on?.9:.15,hit:["ms",i]});
           B.push(st);
           if(on) L.push(above(st,`${d.m}M☉ · ${num(d.T)}K`,{tone:"sun"}));
         });
         return {B,L,V:[[0,0,110]]};
       }},
      {n:"적색거성",k:"직접 해보기",h:"수소가 다 타면 적색거성이 돼요",legend:EX,
       b:`<p>중심 수소가 다 타면 별은 주계열을 떠나요. 겉껍질이 크게 부풀어 오르며 차갑고 밝은 <b>적색거성</b>으로 변하는 과정을 따라가 보세요.</p>`,
       c:S=>ctl(picks("변화 단계","st3",ST3.map(x=>x[0]),S.st3))+`<p>${ST3[S.st3][1]}</p>`,
       r:`태양도 약 50억 년쯤 뒤에는 크게 부풀어 적색거성 단계를 겪을 것으로 보여요.`,
       scene:S=>{
         const [nm,,col,sz]=ST3[S.st3];
         const st=part("fusion1Star","st",-150,0,{w:sz,d:sz,h:sz,cut:1,mode:S.st3===2?"shell":"sun",col,glow:.4+S.st3*.25});
         const bd=part("pad","hr2",175,0,{w:220,d:200,h:10});
         const pts=[[155,35],[195,-10],[235,-55]];
         const dot=part("fusion1Star","dot",pts[S.st3][0],pts[S.st3][1],{z:12,w:46,d:46,h:46,col,glow:.7});
         return {B:[st,bd,dot],L:[under(st,nm,{tone:"sun"}),under(bd,"H-R도 오른쪽 위로 이동")],W:[{p:pts.slice(0,S.st3+1).map(q=>[q[0],q[1],14]),tone:"bad",over:1}],V:[[-150,0,185]]};
       }},
      {n:"반지름 계산",k:"직접 해보기",h:"반지름은 R = √(L ÷ T⁴)예요",legend:"태양을 L=1, T=1, R=1로 둔 상대값 계산이에요.",
       b:`<p>별의 밝기는 겉넓이(R²)와 온도 네제곱(T⁴)의 곱에 비례해요. 거꾸로 풀면 반지름 <b>R = √(L ÷ T<sup>4</sup>)</b>을 바로 구할 수 있어요.</p>`,
       c:S=>{ const R=rad4(S); return ctl(picks("밝기 L","l4",L4.map(v=>v+"배"),S.l4)+GAP+picks("표면 온도 T","t4",T4.map(v=>v+"배"),S.t4))+`<p>R = √(${L4[S.l4]} ÷ ${Math.pow(T4[S.t4],4)}) ≈ <b>${fmtR(R)}</b>. ${R>=20?"엄청나게 부풀어 오른 거성 크기예요!":R<.2?"지구 크기에 가까운 아주 작은 백색왜성급이에요.":"태양과 비교해 반지름 변화를 살펴보세요."}</p>`; },
       scene:S=>{
         const R=rad4(S), col=S.t4===0?"red":S.t4===1?"sun":"blue";
         const sz=Math.max(46,Math.min(176,82+Math.log10(R+0.02)*36));
         const s0=part("fusion1Star","s0",-210,0,{w:92,d:92,h:92,col:"sun",glow:.35});
         const st=part("fusion1Star","st",10,0,{w:sz,d:sz,h:sz,col,glow:Math.min(1,.25+S.l4*.25)});
         const br=part("bar","rb",235,0,{w:62,d:54,h:12+Math.max(0,Math.min(165,(Math.log10(R)+2)*38)),m:R>=20?"bad":R<.2?"acc":"sun",grow:1});
         return {B:[s0,st,br],L:[under(s0,"태양 (1 R☉)"),under(st,`R ≈ ${fmtR(R)}`,{tone:"sun"}),above(br,`T=${T4[S.t4]}배 · L=${L4[S.l4]}배`)],V:[[235,0,190]]};
       }},
      {n:"크기와 위치",k:"개념",h:"온도가 낮은데 아주 밝으면 커요",legend:"H-R도 구역별 별 크기 차이를 비교한 모형이에요.",
       b:`<p>차가운 별은 단위 넓이당 빛이 약해요. 그런데도 H-R도 <b>오른쪽 위</b>처럼 아주 밝다면, 겉넓이가 엄청나게 큰 거성이에요.</p><p>반대로 <b>왼쪽 아래</b>의 <b>백색왜성</b>은 뜨거운데도 어두워, 지구만 하게 아주 작아요.</p>`,
       r:`H-R도에서 왼쪽 아래에서 오른쪽 위로 갈수록 별의 반지름이 커지는 등반지름선이 그어져요.`,
       scene:()=>{
         const wd=part("fusion1Star","wd",-220,40,{w:54,d:54,h:54,col:"white",glow:.5});
         const su=part("fusion1Star","su",0,20,{w:102,d:102,h:102,col:"sun",glow:.5});
         const rg=part("fusion1Star","rg",215,-20,{w:174,d:174,h:174,col:"red",glow:.75});
         return {B:[wd,su,rg],L:[above(wd,"백색왜성"),under(wd,"뜨겁고 작음"),under(su,"태양 (중간)"),above(rg,"적색거성",{tone:"sun"}),under(rg,"차갑고 아주 큼")]};
       }},
      {n:"일생의 선",k:"직접 해보기",h:"별의 한 생애를 선으로 그려 봐요",legend:"태양 질량 별의 대표적인 H-R도 진화 경로예요.",
       b:`<p>별은 나이가 들며 온도와 밝기가 바뀌어 H-R도 위를 걸어가요. 슬라이더를 옮겨 태양의 <b>한 생애</b>를 선으로 이어 보세요.</p>`,
       c:S=>ctl(range("태양의 생애 단계","life",S.life,0,4,1,LIFE[S.life].nm,"탄생","백색왜성"))+`<p><b>${LIFE[S.life].nm}</b>: ${LIFE[S.life].desc}</p>`,
       r:`질량이 훨씬 큰 별은 오른쪽 위 초거성으로 이동한 뒤 4장에서 배울 초신성 폭발을 맞아요.`,
       scene:S=>{
         const bd=hrBoard(), B=[bd], L=[];
         const path=LIFE.slice(0,S.life+1).map(d=>[d.x,d.y,14]);
         LIFE.forEach((d,i)=>{
           if(i>S.life) return;
           const on=i===S.life, sz=on?d.sz+16:34;
           const st=part("fusion1Star","lf"+i,d.x,d.y,{z:on?18:10,w:sz,d:sz,h:sz,col:d.col,glow:on?.85:.2});
           B.push(st);
           if(on) L.push(above(st,d.nm,{tone:"sun"}));
         });
         L.push({id:"ax",x:0,y:175,z:10,dy:20,text:"← 뜨거움 · 표면 온도 · 차가움 →",tone:"mute"});
         return {B,L,W:path.length>1?[{p:path,tone:"acc",arrow:1,over:1}]:[]};
       }},
      {n:"별을 읽는 지도",k:"개념",h:"색과 밝기만으로 별의 정체를 읽어요",legend:"H-R도의 세 주요 무리(주계열·거성·백색왜성)예요.",
       b:`<p>cosmos 앱에서 배웠듯 별의 <b>색</b>이 표면 온도를 알려 줘요. 여기에 밝기를 더한 H-R도 한 장으로 별의 크기와 나이 단계까지 읽어요.</p><p>중력과 압력의 균형, 핵융합의 세기가 바로 이 지도 위 별의 자리를 결정해요.</p>`,
       r:`다음 2장에서는 별 중심에서 양성자끼리 밀어내는 벽을 어떻게 넘어 합쳐지는지 계산해 봐요.`,
       scene:()=>{
         const bd=hrBoard();
         const ms1=part("fusion1Star","ms1",-120,-105,{z:10,w:64,d:64,h:64,col:"blue",glow:.7});
         const ms2=part("fusion1Star","ms2",0,10,{z:10,w:56,d:56,h:56,col:"sun",glow:.5});
         const ms3=part("fusion1Star","ms3",115,105,{z:10,w:44,d:44,h:44,col:"red",glow:.2});
         const rg=part("fusion1Star","rg",130,-100,{z:10,w:92,d:92,h:92,col:"red",glow:.7});
         const wd=part("fusion1Star","wd",-115,105,{z:10,w:38,d:38,h:38,col:"white",glow:.5});
         return {B:[bd,ms1,ms2,ms3,rg,wd],L:[above(ms2,"주계열 띠",{tone:"sun"}),above(rg,"거성 무리",{tone:"bad"}),under(wd,"백색왜성 무리")],W:[{p:[[-120,-105,12],[115,105,12]],tone:"sun",over:1}]};
       }}
    ]
  };
})();
