/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const LEGEND="원리를 배우는 단순한 모델이에요. 진단이나 검사 선택에는 쓸 수 없어요.";
const TUBE={axis:"x",p:circleP(24)};
const ARROW_P=[[0,.48],[.3,.1],[.12,.1],[.12,-.46],[-.12,-.46],[-.12,.1],[-.3,.1]];
const SPIN={axis:"y",p:ARROW_P};
const PROBE_HEAD_P=[[-.5,-.5],[.5,-.5],[.34,.5],[-.34,.5]];
const PROBE_HEAD={axis:"y",p:PROBE_HEAD_P};
const fmt=(v,d=1)=>Number(v).toFixed(d).replace(/\.0$/,"");
const pct1=r=>r<.001?"0.1% 미만":r>=.9995?"100%":r<.1||r>.99?(r*100).toFixed(1)+"%":Math.round(r*100)+"%";

/* ═════════ 1. X선 사진 ═════════ */
const L1=(()=>{
  // 대표 선감쇠계수 μ (cm⁻¹, 진단용 X선 ~60keV 수준 단순화 값)
  const MATS=[
    {n:"공기",mu:.0002,tone:"ghost",desc:"입자가 아주 드물어 X선이 거의 그대로 지나가요."},
    {n:"살",mu:.20,tone:"acc",desc:"물이 많아 X선 일부를 흡수해요. 약 3.5 cm마다 절반으로 줄어요."},
    {n:"뼈",mu:.55,tone:"",desc:"칼슘이 많아 X선을 강하게 막아요. 약 1.3 cm마다 절반으로 줄어요."}
  ];
  const att=(mu,d)=>Math.exp(-mu*d);
  // 가슴 단면 5구역 (전체 두께 12cm)
  const ZONES=[
    {n:"왼살",t:"살",parts:b=>[[.20,12]]},
    {n:"왼폐",t:"폐(공기)",parts:b=>[[.0002,9],[.20,3]]},
    {n:"척추",t:"뼈+살",parts:b=>[[.55,b],[.20,12-b]]},
    {n:"오른폐",t:"폐(공기)",parts:b=>[[.0002,9],[.20,3]]},
    {n:"오른살",t:"살",parts:b=>[[.20,12]]}
  ];
  const zoneTr=(i,b)=>Math.exp(-ZONES[i].parts(b).reduce((s,[m,d])=>s+m*d,0));
  const shadeName=tr=>tr>.3?"검은색 (X선 많음)":tr>.06?"회색 (중간)":"하얀색 (X선 적음)";
  const shadeTone=tr=>tr>.3?"dark":tr>.06?"acc":"";
  // 피폭 선량 상대값 (납 앞치마 0.5mm: μ≈80 cm⁻¹ → e^-4 ≈ 1.8%)
  const shieldK=Math.exp(-4);
  const dose=S=>100*S.time/(S.dist*S.dist)*(S.apron?shieldK:1);

  return {id:"xray",title:"X선 사진",sub:"X선이 몸을 뚫고 지나며 약해지는 원리로 속 그림자를 찍어요.",legend:LEGEND,real:"실제로는",
    init:()=>({step:0,mat:1,thick:4,zone:2,bone:3,depthPos:0,time:1,dist:1,apron:0}),
    enter:S=>{ if(S.step===2){ S.mat=1; S.thick=4; } if(S.step===3){ S.zone=2; S.bone=3; } if(S.step===5){ S.time=1; S.dist=1; S.apron=0; } },
    acts:{},
    goals:[["X선이 몸을 뚫고 지나는 원리",0],["조직마다 다른 약해짐",1],["두께에 따른 지수 감쇠 계산",2],["남은 세기로 만드는 그림자 사진",3],["한 장 사진의 한계와 선량 줄이기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["장치","X선관 → 몸 → 검출기",0],["원리","투과 세기 차이",0]];
      if(s===1) return [["시편 두께","3 cm",0],["남은 X선","공기 99.9% · 살 55% · 뼈 19%",1]];
      if(s===2){ const m=MATS[S.mat], tr=att(m.mu,S.thick); return [["재료",m.n,1],["두께",`${fmt(S.thick)} cm`,1],["남은 X선",pct1(tr),1]]; }
      if(s===3){ const tr=zoneTr(S.zone,S.bone); return [["고른 구역",ZONES[S.zone].t,1],["남은 X선",pct1(tr),1],["사진 밝기",shadeName(tr).split(" ")[0],0]]; }
      if(s===4) return [["앞뒤 배치",S.depthPos?"뒤쪽 덩어리":"앞쪽 덩어리",1],["그림자 위치","똑같음",0]];
      return [["상대 선량",`${fmt(dose(S))}%`,1],["납 앞치마",S.apron?"착용 (약 98% 차단)":"미착용",S.apron]];
    },
    steps:[
      {n:"투과하는 빛",k:"개념",h:"눈에 안 보이는 빛이 몸을 뚫어요",
       b:`<p>X선은 빛의 한 종류지만 에너지가 커서 옷과 살을 뚫고 지나가요. 반대편 <b>검출기</b>가 뚫고 나온 양을 재어 그림을 만들어요.</p>`,
       scene:()=>({
         B:[
           {id:"srcLeg",x:-206,y:-20,z:0,w:26,d:40,h:38,tone:"dark"},
           {id:"srcBase",x:-228,y:-34,z:38,w:72,d:68,h:54,tone:"dark"},
           {id:"srcTube",x:-156,y:-22,z:44,w:34,d:44,h:42,tone:"sun",...TUBE},
           {id:"bodyBack",x:-30,y:-50,z:0,w:60,d:34,h:112,tone:"acc"},
           {id:"boneIn",x:-13,y:-14,z:4,w:26,d:28,h:108,...CYL},
           {id:"bodyFront",x:-30,y:16,z:0,w:60,d:34,h:56,tone:"acc"},
           {id:"head",x:-20,y:-20,z:114,w:40,d:40,h:38,tone:"acc",...CYL},
           {id:"det",x:148,y:-68,z:0,w:22,d:136,h:132,tone:"dark"},
           {id:"detImg",x:172,y:-14,z:20,w:3,d:28,h:88,tone:"thin"}
         ],
         W:[
           {p:[[-118,-32,65],[-38,-32,65]],tone:"sun",arrow:1},
           {p:[[38,-32,65],[138,-32,65]],tone:"acc",arrow:1},
           {p:[[-118,0,65],[-38,0,65]],tone:"sun",arrow:1},
           {p:[[38,0,65],[138,0,65]],tone:"mute",arrow:1}
         ],
         L:[
           {id:"lx",x:-192,y:0,z:96,dy:-26,text:"X선관"},
           {id:"lb",x:0,y:0,z:154,dy:-26,text:"몸속 (살과 뼈)",tone:"sun"},
           {id:"ld",x:159,y:0,z:136,dy:-26,text:"검출기",tone:"mute"}
         ]
       })},
      {n:"조직별 차이",k:"원리",h:"공기·살·뼈가 막는 양이 달라요",
       b:`<p>밀도가 높고 무거운 원소가 많을수록 X선을 잘 막아요. 똑같이 <b>3 cm</b>를 지나도 공기는 거의 다 통과하고, 뼈는 대부분 막혀요.</p>`,
       r:`X선은 100%에서 시작해 조직을 지날 때마다 지수함수(e⁻ᵘˣ)로 줄어들어요.`,
       scene:()=>{
         const B=[], L=[], W=[];
         MATS.forEach((m,i)=>{
           const y=-135+i*100, tr=att(m.mu,3);
           B.push({id:"m"+i,x:-155,y,z:0,w:84,d:62,h:28,tone:m.tone,top:m.n,ts:19});
           const bar={id:"mb"+i,x:55,y,z:0,w:66,d:58,h:12+tr*96,tone:i===2?"sun":"acc",grow:1,delay:i*70};
           B.push(bar);
           L.push(above(bar,`${m.n} ${pct1(tr)}`,{dy:-24,tone:i===2?"sun":""}));
           W.push({p:[[-66,y+31,18],[49,y+29,18]],tone:i===0?"sun":"acc",arrow:1});
         });
         return {B,L,W};
       }},
      {n:"지수 감쇠",k:"직접 해보기",h:"두꺼워질수록 일정 비율로 줄어요",
       b:`<p>1 cm 지날 때마다 일정한 <b>비율</b>로 약해져요. 남은 세기는 <b>I = I₀ × e⁻ᵘᵈ</b>로 계산돼요.</p>`,
       c:S=>{
         const m=MATS[S.mat], tr=att(m.mu,S.thick);
         return ctl(
           picks("지나는 조직","mat",MATS.map(x=>x.n),S.mat)+
           range("두께 (d)","thick",S.thick,1,10,1,`${fmt(S.thick)} cm`,"1 cm","10 cm")
         )+`<p>남은 세기: <b>${pct1(tr)}</b> (흡수 ${pct1(1-tr)}). ${m.desc}</p>`;
       },
       scene:S=>{
         const m=MATS[S.mat], tr=att(m.mu,S.thick), tw=42+S.thick*12;
         const inB={id:"inBar",x:-205,y:-32,z:0,w:46,d:54,h:132,tone:"sun"};
         const blk={id:"sample",x:-tw/2,y:-52,z:0,w:tw,d:94,h:96,tone:m.tone,face:m.n,fs:19};
         const outB={id:"outBar",x:155,y:-32,z:0,w:46,d:54,h:10+tr*122,tone:"acc",grow:1};
         return {
           B:[inB,blk,outB],
           W:[
             {p:[[-154,-5,48],[-tw/2-6,-5,48]],tone:"sun",arrow:1},
             {p:[[tw/2+6,-5,48],[149,-5,48]],tone:tr>.35?"acc":"mute",arrow:1}
           ],
           L:[
             above(inB,"출발 100%",{dy:-24,tone:"sun"}),
             above(blk,`${fmt(S.thick)} cm`,{dy:-24,tone:"mute"}),
             above(outB,`도착 ${pct1(tr)}`,{dy:-24})
           ],
           V:[[-215,-60,0],[215,60,165]]
         };
       }},
      {n:"그림자 사진",k:"직접 해보기",h:"막힌 곳은 하얗고, 뚫린 곳은 검어요",
       b:`<p>가슴 단면 5구역에 X선을 쏘아 볼게요. X선이 많이 닿은 폐는 <b>검게</b>, 뼈에 막힌 척추는 <b>하얗게</b> 찍혀요.</p>`,
       c:S=>{
         const tr=zoneTr(S.zone,S.bone);
         return ctl(
           picks("살펴볼 구역","zone",ZONES.map(z=>z.n),S.zone)+
           range("척추 뼈 두께","bone",S.bone,1,5,1,`${fmt(S.bone)} cm`,"얇게","두껍게")
         )+`<p><b>${ZONES[S.zone].t}</b> 통과량 <b>${pct1(tr)}</b> → 사진은 <b>${shadeName(tr)}</b>이에요.</p>`;
       },
       scene:S=>{
         const B=[], L=[], W=[];
         ZONES.forEach((z,i)=>{
           const x=-210+i*88, tr=zoneTr(i,S.bone), sel=i===S.zone;
           const bodyTone=i===2?"":i===1||i===3?"ghost":"acc";
           const cz={id:"cz"+i,x,y:-125,z:0,w:68,d:72,h:i===2?22+S.bone*5:26,tone:bodyTone,top:z.n,ts:16,hit:["zone",i]};
           const px={id:"px"+i,x,y:45,z:0,w:68,d:62,h:sel?24:14,tone:shadeTone(tr),top:pct1(tr),ts:15,hit:["zone",i]};
           B.push(cz,px);
           W.push({p:[[x+34,-48,14],[x+34,40,14]],tone:sel?"sun":tr>.3?"acc":"mute",arrow:1});
           if(sel) L.push(above(cz,`${z.t} ${pct1(tr)}`,{z:112,dy:-32,tone:"sun"}));
         });
         L.push({id:"flb",x:0,y:155,z:0,dy:26,text:"X선 사진(검출기)",tone:"mute"});
         return {B,L,W};
       }},
      {n:"겹침의 한계",k:"직접 해보기",legend:"X선이 나란히 온다고 단순화했어요. 실제로는 X선관에 가까울수록 그림자가 조금 커요.",h:"한 장 그림자로는 앞뒤를 몰라요",
       b:`<p>X선 사진은 입체 몸속을 평면 한 장으로 눌러 담아요. 앞쪽에 있든 뒤쪽에 있든 <b>같은 줄에 놓이면 그림자가 똑같아요.</b></p>`,
       c:S=>ctl(picks("작은 덩어리 위치","depthPos",["앞쪽에 있음","뒤쪽에 있음"],S.depthPos))+
         `<p>위치를 바꿨는데도 앞쪽 검출기의 그림자는 <b>완전히 같아요.</b> 이 한계를 풀기 위해 다음 레슨의 CT가 나왔어요.</p>`,
       scene:S=>{
         const yDot=S.depthPos?-102:10;
         const src={id:"ovSrc",x:-28,y:-200,z:0,w:56,d:36,h:52,tone:"dark"};
         const noz={id:"ovNoz",x:-18,y:-164,z:10,w:36,d:18,h:34,tone:"sun",...WHEEL};
         const body={id:"ovBody",x:-98,y:-124,z:0,w:196,d:196,h:12,tone:"ghost"};
         const dot={id:"ovDot",x:-22,y:yDot,z:14,w:44,d:44,h:44,tone:"sun",...CYL};
         const det={id:"ovDet",x:-106,y:126,z:0,w:212,d:28,h:44,tone:"dark",face:"검출기",fs:18};
         const mark={id:"ovMark",x:-22,y:126,z:46,w:44,d:28,h:16,tone:""};
         return {
           B:[src,noz,body,dot,det,mark],
           W:[{p:[[0,-142,34],[0,yDot-6,34]],tone:"sun",arrow:1},{p:[[0,yDot+50,34],[0,122,34]],tone:"acc",arrow:1}],
           L:[above(src,"X선관",{dy:-22,tone:"mute"}),above(dot,S.depthPos?"뒤쪽 위치":"앞쪽 위치",{dy:-24,tone:"sun"}),{id:"lsh",x:0,y:168,z:0,dy:26,text:"그림자는 같은 자리"}],
           V:[[-125,-210,0],[125,195,110]]
         };
       }},
      {n:"선량 줄이기",k:"직접 해보기",h:"시간·거리·차폐로 쬐는 양을 줄여요",
       b:`<p><b>시간을 줄이고, 거리를 띄우고, 납 앞치마로 가리면</b> 방사선을 크게 줄일 수 있어요.</p>`,
       c:S=>ctl(
         range("찍는 시간","time",S.time,.2,2,.2,`${fmt(S.time)}배`,"짧게","길게")+
         range("X선관과의 거리","dist",S.dist,1,2.5,.5,`${fmt(S.dist)}배`,"가까이","멀리")+
         picks("납 앞치마","apron",["없음","착용 (0.5 mm)"],S.apron)
       )+`<p>상대 선량 <b>${fmt(dose(S))}%</b>. 거리가 2배면 1/4로 줄어요. 요즘 환자 촬영에서는 납 앞치마보다 찍을 부위를 좁히는 게 먼저예요.</p>`,
       scene:S=>{
         const d=dose(S), px=-110+S.dist*82;
         const src={id:"dSrc",x:-230,y:-30,z:0,w:56,d:60,h:66,tone:"dark",face:"X선",fs:18};
         const noz={id:"dNoz",x:-174,y:-18,z:16,w:22,d:36,h:36,tone:"sun",...TUBE};
         const man={id:"dMan",x:px,y:-26,z:0,w:46,d:52,h:82,tone:"acc",...CYL};
         const head={id:"dHead",x:px+7,y:-16,z:84,w:32,d:32,h:32,tone:"acc",...CYL};
         const bar={id:"dBar",x:176,y:-30,z:0,w:52,d:60,h:8+Math.min(130,d*.65),tone:d>50?"bad":d>15?"sun":"acc",grow:1};
         const B=[src,noz,man,head,bar];
         if(S.apron) B.push({id:"dPb",x:px-14,y:-26,z:8,w:10,d:52,h:68,tone:"sun"});
         return {
           B,
           W:[{p:[[-148,0,40],[S.apron?px-18:px-4,0,40]],tone:d>50?"bad":"sun",arrow:1}],
           L:[above(src,"X선관",{dy:-24,tone:"mute"}),above(bar,`선량 ${fmt(d)}%`,{dy:-24,tone:d>50?"bad":"sun"})],
           V:[[-238,-50,0],[238,60,165]]
         };
       }}
    ]};
})();

/* ═════════ 2. CT: 돌려 찍어 속 보기 ═════════ */
const L2=(()=>{
  // 3x3 두 배치: 위(0도) 그림자는 [0,3,2]로 똑같지만 속모양은 다름
  const PRESET=[
    [[0,3,0],[0,0,0],[0,0,2]],
    [[0,0,2],[0,0,0],[0,3,0]]
  ];
  const ANGS=[
    {n:"0° (세로)",vec:[0,1]},
    {n:"90° (가로)",vec:[1,0]},
    {n:"45° (대각)",vec:[1,1]},
    {n:"135° (반대각)",vec:[1,-1]}
  ];
  // 3x3 투영 계산 (각 선의 합과 평균)
  function proj3(g,a){
    if(a===0) return [0,1,2].map(c=>{ const s=g[0][c]+g[1][c]+g[2][c]; return {s,len:3,avg:s/3}; });
    if(a===1) return [0,1,2].map(r=>{ const s=g[r][0]+g[r][1]+g[r][2]; return {s,len:3,avg:s/3}; });
    if(a===2) return [0,1,2,3,4].map(k=>{ let s=0,len=0; for(let r=0;r<3;r++) for(let c=0;c<3;c++) if(r+c===k){ s+=g[r][c]; len++; } return {s,len,avg:s/len}; });
    return [-2,-1,0,1,2].map(k=>{ let s=0,len=0; for(let r=0;r<3;r++) for(let c=0;c<3;c++) if(r-c===k){ s+=g[r][c]; len++; } return {s,len,avg:s/len}; });
  }
  // 135°는 왼쪽 줄부터 읽도록 순서를 뒤집어요.
  const shown=a=>a===3?proj3(PRESET[0],3).reverse():proj3(PRESET[0],a);
  function bp3(g,nAng){
    const ps=[0,1,2,3].slice(0,nAng).map(a=>proj3(g,a));
    return [0,1,2].map(r=>[0,1,2].map(c=>{
      let sum=0;
      if(nAng>=1) sum+=ps[0][c].avg;
      if(nAng>=2) sum+=ps[1][r].avg;
      if(nAng>=3) sum+=ps[2][r+c].avg;
      if(nAng>=4) sum+=ps[3][r-c+2].avg;
      return sum/nAng;
    }));
  }
  // 4x4 격자 임의 각도 수 실제 역투영
  const PH4=[[0,1,0,0],[0,0,0,0],[0,0,1,0],[0,0,0,0]];
  const NOPTS=[1,2,4,8,16];
  function bp4(nAng){
    const BINS=13, SMIN=-3, DS=.5;
    const acc=Array.from({length:4},()=>[0,0,0,0]);
    for(let k=0;k<nAng;k++){
      const th=k*Math.PI/nAng, cs=Math.cos(th), sn=Math.sin(th);
      const vSum=new Array(BINS).fill(0), wSum=new Array(BINS).fill(0);
      for(let r=0;r<4;r++) for(let c=0;c<4;c++){
        const s=(c-1.5)*cs+(r-1.5)*sn, u=(s-SMIN)/DS, i=Math.floor(u), f=u-i;
        if(i>=0&&i<BINS){ vSum[i]+=PH4[r][c]*(1-f); wSum[i]+=(1-f); }
        if(i+1>=0&&i+1<BINS){ vSum[i+1]+=PH4[r][c]*f; wSum[i+1]+=f; }
      }
      const ray=vSum.map((v,i)=>wSum[i]>1e-6?v/wSum[i]:0);
      for(let r=0;r<4;r++) for(let c=0;c<4;c++){
        const s=(c-1.5)*cs+(r-1.5)*sn, u=(s-SMIN)/DS, i=Math.floor(u), f=u-i;
        const val=(i>=0&&i<BINS?ray[i]*(1-f):0)+(i+1>=0&&i+1<BINS?ray[i+1]*f:0);
        acc[r][c]+=val/nAng;
      }
    }
    return acc;
  }
  function contrast4(m){
    const tr=[m[0][1],m[2][2]], bg=[];
    for(let r=0;r<4;r++) for(let c=0;c<4;c++) if(!((r===0&&c===1)||(r===2&&c===2))) bg.push(m[r][c]);
    const minT=Math.min(...tr), maxB=Math.max(...bg);
    return {minT,maxB,ratio:maxB>1e-6?minT/maxB:9.9};
  }
  const bitGrid=mask=>[0,1,2].map(r=>[0,1,2].map(c=>(mask>>(r*3+c))&1?3:0));
  const toggleBit=(mask,idx)=>{ const next=mask^(1<<idx); return next===0?mask:next; };

  return {id:"ct",title:"CT: 돌려 찍어 속 보기",sub:"여러 방향에서 찍은 그림자를 되돌려 쌓아 단면 속을 되살려요.",legend:LEGEND,real:"실제로는",
    init:()=>({step:0,spin:0,lay:0,ang:0,k:1,mask:(1<<1)|(1<<8),nIdx:2,cell:-1}),
    enter:S=>{ S.cell=-1; if(S.step===3) S.k=1; if(S.step===5) S.nIdx=0; },
    changed:(S,k)=>{ if(k==="cell"&&S.cell>=0){ S.mask=toggleBit(S.mask,S.cell); S.cell=-1; } },
    acts:{
      spin:(S,dt)=>{ S.spin=(S.spin+(dt||.05)*1.4)%(Math.PI*2); },
      addAng:S=>{ S.k=S.k<4?S.k+1:1; },
      resetGrid:S=>{ S.mask=(1<<1)|(1<<8); }
    },
    goals:[["CT가 빙글빙글 도는 이유",0],["한 방향 그림자의 한계",1],["여러 방향에서 투영값 모으기",2],["역투영으로 속모양 되살리기",3],["각도 수와 화질의 관계",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["회전 각도",`${Math.round(S.spin*180/Math.PI)}°`,1],["방식","360° 연속 촬영",0]];
      if(s===1) return [["배치",S.lay?"배치 B":"배치 A",1],["위 그림자","0 · 3 · 2 (같음)",0]];
      if(s===2){ const p=shown(S.ang); return [["촬영 각도",ANGS[S.ang].n,1],["그림자 합",p.map(x=>x.s).join(" · "),1]]; }
      if(s===3){ const k=Math.max(1,Math.min(4,Math.round(S.k))), m=bp3(PRESET[0],k); return [["합친 각도",`${k}개`,1],["진짜 칸(뼈)",fmt(m[0][1],2),1],["가짜 교차칸",fmt(m[0][2],2),0]]; }
      if(s===4){ const g=bitGrid(S.mask), cnt=g.flat().filter(Boolean).length; return [["켜진 뼈 칸",`${cnt}칸`,1],["역투영 방향","4방향 합산",0]]; }
      const n=NOPTS[S.nIdx], c=contrast4(bp4(n));
      return [["촬영 각도",`${n}방향`,1],["진짜/배경 비",`${fmt(c.ratio,2)}배`,1]];
    },
    steps:[
      {n:"도넛 기계",k:"개념",h:"X선관이 몸 둘레를 빙글 돌아요",
       b:`<p>CT는 X선관과 검출기를 둥근 고리에 마주 달아 놓고, 사람 둘레를 돌며 <b>수많은 방향의 그림자</b>를 찍어요.</p>`,
       c:S=>ctl(playBtn("spin","CT 돌려 보기",16))+`<p>회전할 때마다 몸속을 통과하는 각도가 바뀌어 새로운 그림자가 쌓여요.</p>`,
       scene:S=>{
         const R=92, cz=120, a=S.spin, sx=Math.cos(a)*R, sz=cz+Math.sin(a)*R, dx=-Math.cos(a)*R, dz=cz-Math.sin(a)*R;
         const ring=Array.from({length:25},(_,i)=>{ const t=i/24*Math.PI*2; return [Math.cos(t)*R,19,cz+Math.sin(t)*R]; });
         const B=[
           {id:"gBot",x:-144,y:-42,z:0,w:288,d:44,h:48,tone:"dark"},
           prism("gL",[[-144,50],[-106,50],[-116,120],[-106,192],[-144,192]],{axis:"y",y:-38,t:36}),
           prism("gR",[[106,50],[144,50],[144,192],[106,192],[116,120]],{axis:"y",y:-38,t:36}),
           prism("gTop",[[-128,194],[128,194],[108,228],[-108,228]],{axis:"y",y:-38,t:36}),
           {id:"bedLeg",x:-22,y:64,z:0,w:44,d:42,h:84,tone:"dark"},
           {id:"bed",x:-32,y:-92,z:86,w:64,d:202,h:14,tone:"dark"},
           {id:"pat",x:-24,y:-68,z:102,w:48,d:120,h:38,tone:"acc",...WHEEL},
           {id:"patH",x:-18,y:56,z:104,w:36,d:34,h:34,tone:"acc",...CYL},
           {id:"ctSrc",x:sx-16,y:6,z:sz-16,w:32,d:26,h:32,tone:"sun",...WHEEL},
           {id:"ctDet",x:dx-16,y:6,z:dz-16,w:32,d:26,h:32,tone:"dark",...WHEEL}
         ];
         return {
           B,
           W:[{p:ring,tone:"mute"},{p:[[sx,19,sz],[dx,19,dz]],tone:"sun",arrow:1,over:1}],
           L:[above(B[8],"X선관",{dy:-22,tone:"sun"}),above(B[9],"검출기",{dy:-22,tone:"mute"})],
           V:[[-160,-105,0],[160,120,255]]
         };
       }},
      {n:"한 방향 한계",k:"직접 해보기",h:"같은 그림자, 다른 속모양",
       b:`<p>3×3 격자 속 뼈(3)와 덩어리(2)를 위에서만 찍으면 두 배치 모두 그림자가 <b>0 · 3 · 2</b>로 똑같아요.</p>`,
       c:S=>ctl(picks("속모양 바꾸기","lay",["배치 A","배치 B"],S.lay))+
         `<p>앞쪽 그림자 막대는 전혀 안 바뀌어요. <b>다른 방향</b>에서도 찍어야 둘을 가려낼 수 있어요.</p>`,
       scene:S=>{
         const g=PRESET[S.lay], ps=proj3(g,0), B=[], L=[], W=[];
         for(let r=0;r<3;r++) for(let c=0;c<3;c++){
           const v=g[r][c], x=-112+c*80, y=-148+r*68;
           B.push({id:`g${r}_${c}`,x,y,z:0,w:64,d:54,h:v?10+v*4:6,tone:v===3?"sun":v===2?"acc":"",top:String(v),ts:18});
         }
         ps.forEach((p,c)=>{
           const x=-112+c*80, b={id:"sh"+c,x,y:105,z:0,w:64,d:48,h:6+p.s*7,tone:p.s?"dark":"ghost",top:String(p.s),ts:18,grow:1};
           B.push(b); W.push({p:[[x+32,46,6],[x+32,100,6]],tone:"sun",arrow:1});
         });
         L.push({id:"lsh",x:0,y:202,z:0,dy:30,text:"위(0°) 그림자: 0 · 3 · 2",tone:"sun"});
         return {B,L,W};
       }},
      {n:"여러 방향 찍기",k:"직접 해보기",h:"각도를 돌리면 그림자가 달라져요",
       b:`<p>같은 속모양을 4방향에서 찍어 봐요. 각도마다 지나가는 줄이 달라서 <b>새로운 힌트</b>가 생겨요.</p>`,
       c:S=>{
         const p=shown(S.ang);
         return ctl(picks("촬영 각도","ang",ANGS.map(a=>a.n),S.ang))+
           `<p>줄마다 합친 그림자 값: <b>${p.map(x=>x.s).join(", ")}</b>. 방향이 바뀌니 속모양의 단서가 늘어요.</p>`;
       },
       scene:S=>{
         const g=PRESET[0], p=shown(S.ang), B=[], L=[], W=[];
         for(let r=0;r<3;r++) for(let c=0;c<3;c++){
           const v=g[r][c], x=-104+c*74, y=-118+r*68;
           B.push({id:`g${r}_${c}`,x,y,z:0,w:58,d:54,h:v?10+v*4:6,tone:v===3?"sun":v===2?"acc":"",top:String(v),ts:18});
         }
         if(S.ang===0) for(let i=0;i<3;i++) W.push({p:[[-75+i*74,-150,12],[-75+i*74,106,12]],tone:"sun",arrow:1});
         else if(S.ang===1) for(let i=0;i<3;i++) W.push({p:[[-142,-91+i*68,12],[132,-91+i*68,12]],tone:"sun",arrow:1});
         else for(let k=0;k<5;k++){
           // 45°는 행+열이 같은 칸끼리, 135°는 행−열이 같은 칸끼리 한 줄이에요.
           const d=S.ang===2, o=k-2, r0=d?Math.max(-.7,k-2.7):Math.max(-.7,o-.7), r1=d?Math.min(2.7,k+.7):Math.min(2.7,o+2.7);
           W.push({p:[r0,r1].map(r=>[-75+(d?k-r:r-o)*74,-91+r*68,12]),tone:"sun",arrow:1});
         }
         p.forEach((x,i)=>{
           const bx=S.ang===0?-104+i*74:S.ang===1?140:-145+i*62;
           const by=S.ang===0?115:S.ang===1?-118+i*68:118;
           const bw=S.ang<2?58:50;
           const b={id:"pr"+i,x:bx,y:by,z:0,w:bw,d:44,h:6+x.s*7,tone:x.s?"dark":"ghost",top:String(x.s),ts:17,grow:1};
           B.push(b);
         });
         L.push({id:"la",x:0,y:-165,z:24,dy:-20,text:ANGS[S.ang].n,tone:"sun"});
         L.push({id:"lp",x:S.ang===1?168:-15,y:S.ang===1?120:202,z:0,dy:26,text:"그림자 합",tone:"mute"});
         return {B,L,W,V:[[-160,-180,0],[208,230,70]]};
       }},
      {n:"역투영 계산",k:"직접 해보기",h:"그림자를 지나온 칸에 되돌려 쌓아요",
       b:`<p>각 줄의 그림자 값을 지나온 칸들에 고르게 나눠 얹는 계산이 <b>역투영</b>이에요. 각도를 하나씩 더해 보세요.</p>`,
       c:S=>{
         const k=Math.max(1,Math.min(4,Math.round(S.k)));
         const tip=["1방향만으로는 줄 전체가 똑같아 앞뒤를 몰라요.","2방향을 더했더니 빈 칸(0,2)에 가짜 교차점(0.83)이 생겼어요.","3방향을 더하니 진짜 두 칸(1.17, 1.11)이 우뚝 솟았어요!","4방향을 합치니 진짜 뼈(1.25)·덩어리(1.00)가 배경(0.54 이하)과 뚜렷이 갈라져요."][k-1];
         return ctl(
           range("합친 각도 수","k",k,1,4,1,`${k}방향`,"1방향","4방향")+
           act("addAng",k<4?"다음 각도 더하기":"1방향부터 다시")
         )+`<p>${tip}</p>`;
       },
       scene:S=>{
         const k=Math.max(1,Math.min(4,Math.round(S.k))), m=bp3(PRESET[0],k), B=[], L=[];
         for(let r=0;r<3;r++) for(let c=0;c<3;c++){
           const v=m[r][c], isTrue=(r===0&&c===1)||(r===2&&c===2), x=-114+c*82, y=-114+r*82;
           B.push({id:`g${r}_${c}`,x,y,z:0,w:64,d:64,h:6+v*16,tone:isTrue?"sun":v>.7?"bad":"acc",top:fmt(v,2),ts:16,grow:1});
         }
         L.push({id:"l1",x:-20,y:-138,z:24,dy:-28,text:`진짜 뼈 ${fmt(m[0][1],2)}`,tone:"sun"});
         L.push({id:"l2",x:110,y:165,z:0,dy:26,text:`덩어리 ${fmt(m[2][2],2)}`});
         if(k===2) L.push({id:"l3",x:175,y:-114,z:24,dy:-20,text:"가짜 교차점",tone:"bad"});
         return {B,L,V:[[-130,-160,0],[215,195,90]]};
       }},
      {n:"직접 맞춰 보기",k:"직접 해보기",h:"속모양을 바꿔 역투영을 시험해요",
       b:`<p>뒤쪽 격자 칸을 직접 눌러 뼈(3)를 놓아 보세요. 앞쪽에서 4방향 그림자만으로 속모양을 되살려요.</p>`,
       c:S=>ctl(act("resetGrid","기본 모양으로 되돌리기",1))+
         `<p>뒤쪽 칸을 눌러 켜고 꺼 보세요. 4방향만으로도 놓은 자리가 앞쪽에서 가장 높게 솟아올라요.</p>`,
       scene:S=>{
         const g=bitGrid(S.mask), m=bp3(g,4), B=[], L=[];
         for(let r=0;r<3;r++) for(let c=0;c<3;c++){
           const v=g[r][c], idx=r*3+c;
           B.push({id:`src${idx}`,x:-215+c*58,y:-86+r*58,z:0,w:46,d:46,h:v?18:6,tone:v?"sun":"",top:v?"3":"0",ts:17,hit:["cell",idx]});
           const rv=m[r][c];
           B.push({id:`rec${idx}`,x:48+c*58,y:-86+r*58,z:0,w:46,d:46,h:6+rv*8,tone:v?"acc":"",top:fmt(rv,1),ts:15,grow:1});
         }
         L.push({id:"lsrc",x:-135,y:110,z:0,dy:24,text:"원본 (눌러서 변경)",tone:"sun"});
         L.push({id:"lrec",x:128,y:110,z:0,dy:24,text:"4방향 역투영 결과"});
         return {B,L,W:[{p:[[-44,0,12],[40,0,12]],tone:"sun",arrow:1}]};
       }},
      {n:"각도 수와 화질",k:"직접 해보기",h:"각도가 많을수록 줄무늬가 사라져요",
       b:`<p>4×4 격자에서 각도 수를 늘려 가며 실제 역투영을 계산해요. 각도가 적으면 <b>줄무늬가 번지고</b>, 많을수록 또렷해져요.</p>`,
       c:S=>{
         const n=NOPTS[S.nIdx], c=contrast4(bp4(n));
         return ctl(picks("촬영 각도 수","nIdx",NOPTS.map(x=>x+"방향"),S.nIdx))+
           `<p>진짜 칸 최솟값 <b>${fmt(c.minT,2)}</b> vs 빈칸 최댓값 <b>${fmt(c.maxB,2)}</b> (대비 <b>${fmt(c.ratio,2)}배</b>). 각도가 늘수록 진짜 자리가 뚜렷해져요.</p>`;
       },
       r:`실제 CT는 수백~천 방향을 찍고, 번짐을 깎아 내는 필터 보정(여과 역투영)을 더해 선명한 단면을 만들어요.`,
       scene:S=>{
         const n=NOPTS[S.nIdx], m=bp4(n), maxV=Math.max(...m.flat(),.01), B=[], L=[];
         for(let r=0;r<4;r++) for(let c=0;c<4;c++){
           const v=m[r][c], isTrue=PH4[r][c]>0, norm=v/maxV;
           B.push({id:`f${r}_${c}`,x:-132+c*68,y:-132+r*68,z:0,w:52,d:52,h:6+norm*18,tone:isTrue?"sun":norm>.52?"bad":"acc",top:fmt(v,2),ts:14,grow:1});
         }
         L.push({id:"ln",x:25,y:190,z:0,dy:26,text:`${n}방향 (노랑=진짜)`,tone:"sun"});
         return {B,L,V:[[-145,-145,0],[155,220,70]]};
       }}
    ]};
})();

/* ═════════ 3. MRI: 자석으로 보기 ═════════ */
const L3=(()=>{
  const GAMMA=42.58; // 수소 라모어 상수 MHz/T
  const B_OPTS=[0,1.5,3.0];
  const RAND_ROT=[.4,-1.2,2.4,-2.1,1.1,-.6,2.8,-1.7,0.9];
  // 조직별 대표 T1, T2 (ms, 1.5T 수준 단순화 대표값)
  const TISS=[
    {n:"지방",t1:260,t2:80,tone:"sun"},
    {n:"근육",t1:900,t2:50,tone:"acc"},
    {n:"물",t1:2500,t2:500,tone:"dark"}
  ];
  const mT1=(t,t1)=>1-Math.exp(-t/t1);
  const mT2=(t,t2)=>Math.exp(-t/t2);
  // 기울기 자석 5구역 위치 (m)
  const SLICE_X=[-.10,-.05,0,.05,.10];
  const sliceB=(G,i)=>1.5+(G/1000)*SLICE_X[i];
  const sliceF=(G,i)=>GAMMA*sliceB(G,i);
  // 금속 주의 물건
  const ITEMS=[
    {n:"플라스틱 병",sh:"병",ferro:0,tone:"acc",note:"자석에 끌리지 않아요."},
    {n:"나무 막대",sh:"나무",ferro:0,tone:"",note:"자석에 반응하지 않아요."},
    {n:"철 가위",sh:"가위",ferro:1,tone:"bad",note:"강한 자석에 강하게 끌려 날아가 위험해요!"}
  ];
  const pullForce=(item,dist)=>item.ferro?Math.min(80,+(12*Math.pow(50/dist,3)).toFixed(1)):0;

  return {id:"mri",title:"MRI: 자석으로 보기",sub:"강한 자석과 전파로 몸속 수소의 반응을 읽어 내는 원리예요.",legend:LEGEND,real:"실제로는",
    init:()=>({step:0,bIdx:1,rfMatch:1,phase:0,t1:500,t2:80,grad:30,slice:3,item:2,dist:70}),
    enter:S=>{ if(S.step===2){ S.phase=0; } if(S.step===3){ S.t1=500; } if(S.step===4){ S.t2=80; } if(S.step===5){ S.grad=30; S.slice=3; } if(S.step===6){ S.item=2; S.dist=70; } },
    acts:{
      pulse:(S,dt)=>{ S.phase+= (dt||.05)*0.45; if(S.phase>=1){ S.phase=0; return false; } },
      resetPulse:S=>{ S.phase=0; }
    },
    goals:[["자석 속 수소의 정렬",1],["전파 공명과 돌아오는 신호",2],["T1·T2 시간으로 조직 구분",4],["기울기 자석으로 위치 찾기",5],["항상 켜진 자석과 금속 주의",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["주인공","몸속 물의 수소",0],["자석","꺼짐 (제멋대로)",0]];
      if(s===1){ const b=B_OPTS[S.bIdx]; return [["자석 세기",`${fmt(b)} T`,1],["공명 주파수",b?`${fmt(GAMMA*b)} MHz`:"없음",1]]; }
      if(s===2){ const p=S.phase, sig=(p>.3?Math.exp(-(p-.3)*3.6):p/.3)*(S.rfMatch?1:.08); return [["전파 주파수",S.rfMatch?"63.9 MHz (일치)":"50.0 MHz (불일치)",1],["돌아오는 신호",pct1(Math.max(0,Math.min(1,sig))),1]]; }
      if(s===3) return [["경과 시간",`${Math.round(S.t1)} ms`,1],["회복량(T1)",`지방 ${pct1(mT1(S.t1,260))} · 물 ${pct1(mT1(S.t1,2500))}`,1]];
      if(s===4) return [["경과 시간",`${Math.round(S.t2)} ms`,1],["남은 신호(T2)",`물 ${pct1(mT2(S.t2,500))} · 근육 ${pct1(mT2(S.t2,50))}`,1]];
      if(s===5){ const f=sliceF(S.grad,S.slice); return [["기울기",`${Math.round(S.grad)} mT/m`,1],["고른 주파수",`${f.toFixed(2)} MHz`,1]]; }
      const f=pullForce(ITEMS[S.item],S.dist);
      return [["물건",ITEMS[S.item].n,1],["거리",`${Math.round(S.dist)} cm`,0],["당기는 힘",f?`약 ${fmt(f)} kg힘`:"0 (안전)",f>10]];
    },
    steps:[
      {n:"몸속 수소",k:"개념",h:"몸속 물의 수소는 작은 자석이에요",
       b:`<p>우리 몸은 물이 많고, 물속 <b>수소 원자핵</b>은 아주 작은 자석처럼 행동해요. 평소엔 방향이 제멋대로라 전체 힘이 0이에요.</p>`,
       scene:()=>{
         const B=[];
         for(let i=0;i<9;i++){
           const r=Math.floor(i/3), c=i%3;
           B.push({id:"sp"+i,x:-110+c*90,y:-110+r*90,z:18,w:42,d:16,h:42,tone:i%2?"acc":"sun",rot:RAND_ROT[i],...SPIN});
         }
         return {B,L:[{id:"lsp",x:0,y:135,z:0,dy:22,text:"제멋대로 향한 수소 자석들",tone:"mute"}]};
       }},
      {n:"자석 정렬",k:"직접 해보기",h:"강한 자석에 넣으면 나란히 서요",
       b:`<p>MRI의 강한 자석을 켜면 수소들이 자석 축을 따라 줄 서요. 자석이 셀수록 팽이처럼 도는 빠르기(<b>공명 주파수</b>)도 빨라져요.</p>`,
       c:S=>{ const b=B_OPTS[S.bIdx];
         return ctl(picks("자석 세기 (B₀)","bIdx",["꺼짐 (0 T)","1.5 T","3.0 T"],S.bIdx))+
           `<p>${b?`<b>${fmt(b)} T</b>에서 수소 공명 주파수는 <b>${fmt(GAMMA*b)} MHz</b>예요. (42.58 × ${fmt(b)})`:"자석이 꺼져 있어 수소들이 다시 제멋대로 흩어졌어요."}</p>`;
       },
       scene:S=>{
         const b=B_OPTS[S.bIdx], B=[
           {id:"magBack",x:-175,y:-165,z:0,w:350,d:28,h:115,tone:b?"dark":"ghost",face:b?`주 자석 ${fmt(b)} T`:"자석 꺼짐",fs:20}
         ];
         for(let i=0;i<9;i++){
           const r=Math.floor(i/3), c=i%3;
           const rot=b===0?RAND_ROT[i]:(i===4?Math.PI:0);
           B.push({id:"sp"+i,x:-110+c*90,y:-95+r*78,z:18,w:42,d:16,h:42,tone:b?(i===4?"dark":"sun"):"acc",rot,...SPIN});
         }
         return {B,L:[{id:"lf",x:0,y:140,z:0,dy:22,text:b?`공명 주파수 ${fmt(GAMMA*b)} MHz`:"정렬되지 않음",tone:b?"sun":"mute"}]};
       }},
      {n:"전파 공명",k:"직접 해보기",h:"딱 맞는 전파로 흔들면 신호가 와요",
       b:`<p>공명 주파수(1.5 T에서 63.9 MHz)와 <b>딱 맞는 전파</b>를 쏘면 수소가 옆으로 눕고, 전파를 끄면 돌아오며 전파 신호를 내요.</p>`,
       c:S=>ctl(
         picks("전파 주파수","rfMatch",["50.0 MHz (빗나감)","63.9 MHz (딱 맞음)"],S.rfMatch)+
         playBtn("pulse","전파 쏘고 신호 보기",16)
       )+`<p>${S.rfMatch?"주파수가 맞아 수소가 크게 눕고 강한 신호가 돌아와요.":"주파수가 안 맞으면 수소가 거의 흔들리지 않아 신호가 약해요."}</p>`,
       scene:S=>{
         const p=S.phase, inRF=p>0&&p<=.3;
         const amp=S.rfMatch?1:.08;
         const tip=p===0?0:p<=.3?(p/.3)*(Math.PI/2)*amp:Math.exp(-(p-.3)*3.6)*(Math.PI/2)*amp;
         const sig=p===0?0:p<=.3?(p/.3)*amp:Math.exp(-(p-.3)*3.6)*amp;
         const rfBox={id:"rfTx",x:-205,y:-36,z:0,w:66,d:72,h:76,tone:inRF?"sun":"dark",face:"전파",fs:18};
         const sp=[0,1,2].map(i=>({id:"sp"+i,x:-75+i*56,y:-24,z:24,w:42,d:16,h:42,tone:"sun",rot:-tip,...SPIN}));
         const rx={id:"rfRx",x:135,y:-36,z:0,w:66,d:72,h:12+sig*120,tone:sig>.2?"acc":"ghost",grow:1};
         return {
           B:[rfBox,...sp,rx],
           W:[
             {p:[[-134,0,42],[-82,0,42]],tone:inRF?"sun":"mute",arrow:1},
             {p:[[88,0,42],[130,0,42]],tone:sig>.15?"acc":"mute",arrow:1}
           ],
           L:[above(rfBox,inRF?"전파 발사!":"전파 코일",{dy:-24,tone:inRF?"sun":"mute"}),above(rx,`신호 ${pct1(sig)}`,{dy:-24})],
           V:[[-215,-55,0],[215,65,165]]
         };
       }},
      {n:"T1 회복",k:"직접 해보기",h:"다시 일어서는 시간(T1)이 달라요",
       b:`<p>전파를 끈 뒤 세로로 회복하는 속도는 조직마다 달라요. <b>회복량 = 1 − e⁻ᵗ/ᵀ¹</b>로 계산돼요.</p>`,
       c:S=>ctl(range("전파 끈 뒤 시간 (t)","t1",S.t1,0,2000,50,`${Math.round(S.t1)} ms`,"0 ms","2000 ms"))+
         table(["조직","T1","회복량"],TISS.map(x=>[x.n,`${x.t1} ms`,`<b>${pct1(mT1(S.t1,x.t1))}</b>`]))+
         `<p>500 ms쯤 보면 <b>지방이 가장 빨리 회복해 밝고</b>, 물은 어두워요.</p>`,
       scene:S=>{
         const B=[], L=[], W=[];
         const pos=[[-112,112],[-32,32],[48,-48]];
         W.push({p:[[-170,-10,55],[10,-190,55]],tone:"mute"});
         TISS.forEach((x,i)=>{
           const v=mT1(S.t1,x.t1), [bx,by]=pos[i];
           const b={id:"t1_"+i,x:bx,y:by,z:0,w:64,d:64,h:10+v*100,tone:x.tone,top:x.n,ts:18,grow:1};
           B.push(b); L.push(above(b,pct1(v),{dy:-32,tone:i===0?"sun":""}));
           const pts3=[]; for(let k=0;k<=10;k++){ const tk=k*200; pts3.push([-170+k*18,-10-k*18,55+mT1(tk,x.t1)*95]); }
           W.push({p:pts3,tone:i===0?"sun":i===1?"acc":"mute"});
         });
         const u=S.t1/2000, cx=-170+u*180, cy=-10-u*180;
         W.push({p:[[cx,cy,48],[cx,cy,158]],tone:"solid"});
         return {B,L,W,V:[[-185,-200,0],[130,190,175]]};
       }},
      {n:"T2 사라짐",k:"직접 해보기",h:"신호가 사라지는 시간(T2)도 달라요",
       b:`<p>옆으로 누운 신호는 서로 엇갈리며 <b>e⁻ᵗ/ᵀ²</b>로 줄어들어요. 이번엔 T1과 반대로 <b>물이 가장 오래 남아요.</b></p>`,
       c:S=>ctl(range("신호 재는 시간 (t)","t2",S.t2,0,300,10,`${Math.round(S.t2)} ms`,"0 ms","300 ms"))+
         table(["조직","T2","남은 신호"],TISS.map(x=>[x.n,`${x.t2} ms`,`<b>${pct1(mT2(S.t2,x.t2))}</b>`]))+
         `<p>같은 몸을 찍어도 <b>언제 재느냐(T1·T2)</b>에 따라 밝은 조직이 바뀌어요.</p>`,
       scene:S=>{
         const B=[], L=[], W=[];
         const pos=[[-112,112],[-32,32],[48,-48]];
         W.push({p:[[-170,-10,55],[10,-190,55]],tone:"mute"});
         TISS.forEach((x,i)=>{
           const v=mT2(S.t2,x.t2), [bx,by]=pos[i];
           const b={id:"t2_"+i,x:bx,y:by,z:0,w:64,d:64,h:10+v*100,tone:x.tone,top:x.n,ts:18,grow:1};
           B.push(b); L.push(above(b,pct1(v),{dy:-32,tone:i===2?"sun":""}));
           const pts3=[]; for(let k=0;k<=10;k++){ const tk=k*30; pts3.push([-170+k*18,-10-k*18,55+mT2(tk,x.t2)*95]); }
           W.push({p:pts3,tone:i===0?"sun":i===1?"acc":"solid"});
         });
         const u=S.t2/300, cx=-170+u*180, cy=-10-u*180;
         W.push({p:[[cx,cy,48],[cx,cy,158]],tone:"solid"});
         return {B,L,W,V:[[-185,-200,0],[130,190,175]]};
       }},
      {n:"기울기 자석",k:"직접 해보기",h:"기울기 자석으로 위치를 구분해요",
       b:`<p>몸 전체의 주파수가 같으면 어디서 온 신호인지 몰라요. <b>기울기 자석</b>을 켜 위치마다 주파수를 조금씩 다르게 해요.</p>`,
       c:S=>{
         const fSel=sliceF(S.grad,S.slice);
         return ctl(
           range("기울기 세기","grad",S.grad,0,40,10,`${Math.round(S.grad)} mT/m`,"꺼짐","강하게")+
           picks("선택할 단면","slice",["-10","-5","0","+5","+10"].map(t=>t+"cm"),S.slice)
         )+`<p>${S.grad===0?"기울기가 0이라 <b>모든 단면이 63.87 MHz로 같아</b> 위치를 가릴 수 없어요.":`<b>${fSel.toFixed(2)} MHz</b>에 맞추면 딱 <b>${SLICE_X[S.slice]*100} cm</b> 단면만 반응해요.`}</p>`;
       },
       scene:S=>{
         const B=[], L=[];
         SLICE_X.forEach((xm,i)=>{
           const f=sliceF(S.grad,i), hit=S.grad===0||i===S.slice, bx=-196+i*82;
           const h=42+(S.grad>0?(i+1)*16:40);
           const b={id:"sl"+i,x:bx,y:-40,z:0,w:66,d:76,h,tone:hit?"sun":"acc",face:`${xm>0?"+":""}${xm*100}`,fs:17,hit:["slice",i]};
           B.push(b);
           if(i===S.slice||(S.grad===0&&i===2)) L.push(above(b,`${f.toFixed(2)} MHz`,{dy:-28,tone:"sun"}));
         });
         L.push({id:"lg",x:0,y:92,z:0,dy:26,text:S.grad?"오른쪽으로 자기장 증가":"기울기 0: 모두 같은 주파수",tone:"mute"});
         return {B,L,V:[[-210,-55,0],[215,120,155]]};
       }},
      {n:"금속 주의",k:"직접 해보기",h:"자석은 늘 켜져 있어 금속이 위험해요",
       b:`<p>MRI 초전도 자석은 검사 밖에서도 <b>항상 켜져 있어요.</b> 철 같은 금속은 가까울수록 강하게 빨려 들어가요.</p>`,
       c:S=>{
         const it=ITEMS[S.item], f=pullForce(it,S.dist);
         return ctl(
           picks("가져갈 물건","item",ITEMS.map(x=>x.n),S.item)+
           range("자석까지 거리","dist",S.dist,20,120,10,`${Math.round(S.dist)} cm`,"가까이","멀리")
         )+`<p>${it.note}${f?` 힘 약 <b>${fmt(f)} kg힘</b>(예시).`:""}</p>`;
       },
       r:`심장박동기나 금속 임플란트도 움직이거나 뜨거워질 수 있어 검사 전 꼭 알려야 해요.`,
       scene:S=>{
         const it=ITEMS[S.item], f=pullForce(it,S.dist), ix=-68+(S.dist-20)*1.6;
         const mriTop={id:"mriTop",x:-183,y:-60,z:96,w:68,d:120,h:24};
         const B=[
           {id:"mriBase",x:-225,y:-60,z:0,w:110,d:120,h:26,tone:"dark"},
           {id:"mriBack",x:-225,y:-60,z:28,w:42,d:120,h:92},
           {id:"mriL",x:-183,y:-60,z:28,w:68,d:28,h:66},
           {id:"mriBore",x:-181,y:-30,z:30,w:56,d:60,h:60,tone:"dark",...TUBE},
           {id:"mriR",x:-183,y:32,z:28,w:68,d:28,h:66},
           mriTop
         ];
         if(S.item===0){
           B.push(
             {id:"mObj",x:ix,y:-16,z:0,w:32,d:32,h:50,tone:"acc",...CYL},
             {id:"mObj2",x:ix+8,y:-8,z:52,w:16,d:16,h:14,tone:"sun",...CYL}
           );
         }else if(S.item===1){
           B.push({id:"mObj",x:ix-10,y:-8,z:0,w:68,d:16,h:16,tone:"sun"});
         }else{
           B.push(
             rod("mObj",[ix-14,32],[ix+32,50],{width:8,y:-10,t:8,tone:"bad"}),
             rod("mObj2",[ix-14,48],[ix+32,26],{width:8,y:0,t:8,tone:"dark"}),
             {id:"mObj3",x:ix+34,y:-10,z:42,w:18,d:8,h:18,tone:"bad",...WHEEL},
             {id:"mObj4",x:ix+34,y:0,z:14,w:18,d:8,h:18,tone:"bad",...WHEEL}
           );
         }
         const bar={id:"mBar",x:184,y:-26,z:0,w:48,d:52,h:8+f*1.3,tone:f>15?"bad":"sun",grow:1};
         B.push(bar);
         const W=f>0?[{p:[[ix-18,0,40],[-114,0,58]],tone:f>15?"bad":"sun",arrow:1,over:1}]:[];
         return {
           B,W,
           L:[above(mriTop,"초전도 자석 (ON)",{dy:-24,tone:"mute"}),{id:"lobj",x:ix+18,y:0,z:70,dy:-18,text:it.n,tone:f?"bad":""},above(bar,f?`${fmt(f)} kg힘`:"0 kg힘",{dy:-24,tone:f>15?"bad":"sun"})],
           V:[[-235,-70,0],[242,80,165]]
         };
       }}
    ]};
})();

/* ═════════ 4. 초음파: 메아리로 보기 ═════════ */
const L4=(()=>{
  const C_MS=1540; // 연부조직 음속 m/s
  // 음향 임피던스 Z (MRayl)
  const Z_SOFT=1.63, Z_GEL=1.48, Z_AIR=.0004;
  const BOUNDS=[
    {n:"지방",z:1.38,tone:"sun",desc:"성질이 비슷해 0.7%만 돌아오고 대부분 뒤로 지나가요."},
    {n:"뼈",z:7.80,tone:"",desc:"차이가 커서 43%가 강하게 반사되고 뒤쪽에 어두운 그림자가 생겨요."},
    {n:"공기",z:.0004,tone:"ghost",desc:"차이가 극단적이라 99.9%가 튕겨 나와 뒤쪽을 거의 못 봐요."}
  ];
  const refl=(z1,z2)=>Math.pow((z2-z1)/(z2+z1),2);
  // 주파수와 깊이/파장 (왕복 감쇠 1.0 dB/(cm·MHz), 40 dB 기준 도달 깊이)
  const waveLen=f=>1.54/f; // mm
  const reachCm=f=>40/f;   // cm
  // 도플러 편이 Δf = 2 * f0 * v * cos(θ) / c (f0 = 5 MHz)
  const dopplerHz=(v,deg)=>(2*5e6*v*Math.cos(deg*Math.PI/180))/C_MS;
  function mkProbe(cx,cy,z,id="probe"){
    const head={id:id+"_h",x:cx-28,y:cy-16,z,w:56,d:32,h:18,tone:"acc",...PROBE_HEAD};
    const grip={id:id,x:cx-15,y:cy-14,z:z+18,w:30,d:28,h:36,tone:"dark",...CYL};
    const cord={p:[[cx,cy,z+54],[cx,cy,z+68],[cx-18,cy,z+76]],tone:"solid"};
    return {B:[head,grip],W:[cord],top:grip};
  }

  return {id:"ultrasound",title:"초음파: 메아리로 보기",sub:"방사선 없이 아주 높은 소리의 메아리로 몸속과 피의 흐름을 봐요.",legend:LEGEND,real:"실제로는",
    init:()=>({step:0,ping:.22,depth:6,bnd:0,gel:1,freq:5,vel:.6,ang:30,flow:0}),
    enter:S=>{ S.ping=S.step===0?.22:0; S.flow=0; if(S.step===1) S.depth=6; if(S.step===2) S.bnd=0; if(S.step===3) S.gel=0; if(S.step===4) S.freq=5; if(S.step===5){ S.vel=.6; S.ang=30; } },
    acts:{
      ping:(S,dt)=>{ S.ping=(S.ping+(dt||.05)*.65)%1; },
      flow:(S,dt)=>{ S.flow=(S.flow+(dt||.05)*S.vel*1.2+4)%4; }
    },
    goals:[["소리의 메아리로 보는 원리",0],["시간으로 깊이 계산 (속도×시간÷2)",1],["경계 반사율과 젤의 역할",3],["주파수와 깊이·선명함의 맞바꿈",4],["도플러로 피의 속도 재기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["방식","초음파(높은 소리)",0],["방사선","사용 안 함",0]];
      if(s===1){ const us=2*(S.depth/100)/C_MS*1e6; return [["왕복 시간",`${us.toFixed(1)} μs`,1],["계산 깊이",`${S.depth.toFixed(1)} cm`,1]]; }
      if(s===2){ const b=BOUNDS[S.bnd], R=refl(Z_SOFT,b.z); return [["경계",`살 → ${b.n}`,1],["반사율",pct1(R),1],["투과율",pct1(1-R),0]]; }
      if(s===3){ const R=refl(S.gel?Z_GEL:Z_AIR,Z_SOFT); return [["피부 위",S.gel?"초음파 젤":"공기 틈",1],["몸속 투과율",pct1(1-R),1]]; }
      if(s===4) return [["주파수",`${fmt(S.freq)} MHz`,1],["파장(세밀함)",`${waveLen(S.freq).toFixed(2)} mm`,1],["도달 깊이",`약 ${reachCm(S.freq).toFixed(1)} cm`,1]];
      const df=dopplerHz(S.vel,S.ang);
      return [["피 속도",`${S.vel>=0?"+":""}${S.vel.toFixed(1)} m/s`,1],["각도",`${Math.round(S.ang)}°`,0],["주파수 변화",`${df>=0?"+":""}${(df/1000).toFixed(2)} kHz`,1]];
    },
    steps:[
      {n:"소리 메아리",k:"개념",h:"소리를 보내고 메아리를 들어요",
       b:`<p>초음파는 귀에 안 들리는 높은 소리를 몸속으로 보내요. 장기에 부딪혀 돌아오는 <b>메아리</b>를 받아 그림을 그려요.</p>`,
       c:S=>ctl(playBtn("ping","메아리 보내기",16))+`<p>방사선을 쓰지 않아 태아나 혈관을 볼 때도 널리 쓰여요.</p>`,
       scene:S=>{
         const p=S.ping, go=p<.5, u=go?p*2:(1-p)*2, wz=126-u*86;
         const pr=mkProbe(0,0,152);
         const skin={id:"skin",x:-82,y:-52,z:138,w:164,d:104,h:10,tone:"ghost"};
         const org={id:"organ",x:-58,y:-42,z:0,w:116,d:84,h:32,tone:"acc",...CYL};
         const wave={id:"wave",x:-26,y:-18,z:wz,w:52,d:36,h:8,tone:go?"sun":"acc",...CYL};
         return {
           B:[...pr.B,skin,org,wave],
           W:[...pr.W,{p:[[0,0,148],[0,0,36]],tone:"mute"},{p:go?[[36,0,wz+16],[36,0,wz-12]]:[[36,0,wz-12],[36,0,wz+16]],tone:go?"sun":"acc",arrow:1,over:1}],
           L:[above(pr.top,"탐촉자",{dy:-30,tone:"mute"}),{id:"lw",x:108,y:0,z:wz,dy:0,text:go?"내려가는 소리":"돌아오는 메아리",tone:go?"sun":""}],
           V:[[-110,-65,0],[170,65,245]]
         };
       }},
      {n:"깊이 계산",k:"직접 해보기",h:"거리 = 속도 × 시간 ÷ 2로 재요",
       b:`<p>몸속 소리 속도는 약 <b>1540 m/s</b>예요. 갔다 오는 <b>왕복 시간</b>을 재기 때문에 2로 나누면 정확한 깊이가 나와요.</p>`,
       c:S=>{
         const us=2*(S.depth/100)/C_MS*1e6;
         return ctl(range("장기 깊이","depth",S.depth,2,14,1,`${fmt(S.depth)} cm`,"얕게","깊게"))+
           `<p>왕복 시간 <b>${us.toFixed(1)} μs</b> → 1540 × ${us.toFixed(1)}μs ÷ 2 = <b>${S.depth.toFixed(1)} cm</b>.</p>`;
       },
       scene:S=>{
         const oz=136-S.depth*8.2;
         const pr=mkProbe(0,0,162);
         const org={id:"organ",x:-54,y:-38,z:Math.max(0,oz-20),w:108,d:76,h:20,tone:"sun",...CYL};
         const us=2*(S.depth/100)/C_MS*1e6;
         const zTop=158, zBot=Math.max(22,oz+2);
         return {
           B:[...pr.B,org],
           W:[
             ...pr.W,
             {p:[[-16,20,zTop],[-16,20,zBot]],tone:"sun",arrow:1,over:1},
             {p:[[16,20,zBot],[16,20,zTop]],tone:"acc",arrow:1,over:1}
           ],
           L:[above(pr.top,"탐촉자 (0 cm)",{dy:-30,tone:"mute"}),{id:"ldp",x:120,y:0,z:Math.max(14,oz),dy:0,text:`깊이 ${S.depth} cm (${us.toFixed(0)} μs)`,tone:"sun"}],
           V:[[-90,-55,0],[205,55,255]]
         };
       }},
      {n:"경계 반사",k:"직접 해보기",h:"성질 차이가 클수록 많이 튕겨요",
       b:`<p>소리가 지나는 성질(<b>음향 임피던스 Z</b>)이 다른 경계에서 메아리가 생겨요. <b>반사율 = ((Z₂−Z₁)/(Z₂+Z₁))²</b>이에요.</p>`,
       c:S=>{
         const b=BOUNDS[S.bnd], R=refl(Z_SOFT,b.z);
         return ctl(picks("살 다음 조직","bnd",BOUNDS.map(x=>x.n),S.bnd))+
           `<p>반사 <b>${pct1(R)}</b> · 통과 <b>${pct1(1-R)}</b>. ${b.desc}</p>`;
       },
       scene:S=>{
         const b=BOUNDS[S.bnd], R=refl(Z_SOFT,b.z), T=1-R;
         const rBar={id:"rBar",x:-225,y:-30,z:0,w:62,d:60,h:10+R*115,tone:"sun",grow:1};
         const s1={id:"s1",x:-115,y:-45,z:0,w:88,d:90,h:72,tone:"acc",face:"살",fs:20};
         const s2={id:"s2",x:-15,y:-45,z:0,w:88,d:90,h:72,tone:b.tone,face:b.n,fs:20};
         const tBar={id:"tBar",x:130,y:-30,z:0,w:62,d:60,h:10+T*115,tone:T<.1?"ghost":"acc",grow:1};
         return {
           B:[rBar,s1,s2,tBar],
           W:[
             {p:[[-24,0,82],[-158,0,82]],tone:"sun",arrow:1,over:1},
             {p:[[76,0,82],[126,0,82]],tone:T>.1?"acc":"mute",arrow:1,over:1}
           ],
           L:[above(rBar,`반사 ${pct1(R)}`,{dy:-26,tone:"sun"}),above(tBar,`통과 ${pct1(T)}`,{dy:-26})],
           V:[[-235,-55,0],[205,60,165]]
         };
       }},
      {n:"젤의 역할",k:"직접 해보기",h:"차가운 젤이 공기 틈을 없애요",
       b:`<p>탐촉자와 피부 사이에 아주 얇은 <b>공기 틈</b>만 있어도 소리가 99.9% 튕겨 나와요. 젤을 바르면 성질이 비슷해져 99.8% 통과해요.</p>`,
       c:S=>{
         const R=refl(S.gel?Z_GEL:Z_AIR,Z_SOFT);
         return ctl(picks("피부 위 상태","gel",["공기 틈 있음","초음파 젤 바름"],S.gel))+
           `<p>${S.gel?`젤(Z=1.48) 덕분에 <b>${pct1(1-R)}</b>가 몸속으로 들어가 장기가 또렷이 보여요.`:`공기(Z=0.0004)에서 <b>${pct1(R)}</b>가 튕겨 나와 속이 거의 안 보여요.`}</p>`;
       },
       scene:S=>{
         const pr=mkProbe(0,0,148);
         const gap={id:"gap",x:-48,y:-34,z:128,w:96,d:68,h:16,tone:S.gel?"sun":"ghost",face:S.gel?"젤":"공기",fs:14};
         const skin={id:"skin",x:-84,y:-54,z:86,w:168,d:108,h:38,tone:"acc",face:"피부·살",fs:18};
         const org={id:"organ",x:-50,y:-36,z:0,w:100,d:72,h:34,tone:S.gel?"sun":"ghost",face:S.gel?"장기":"?",fs:18};
         const W=S.gel
           ?[...pr.W,{p:[[0,36,144],[0,36,38]],tone:"sun",arrow:1,over:1}]
           :[...pr.W,{p:[[-24,28,144],[-82,28,176]],tone:"bad",arrow:1,over:1},{p:[[24,28,144],[82,28,176]],tone:"bad",arrow:1,over:1}];
         return {
           B:[...pr.B,gap,skin,org],W,
           L:[above(pr.top,S.gel?"99.8% 통과!":"99.9% 튕김!",{dy:-30,tone:S.gel?"sun":"bad"})],
           V:[[-110,-65,0],[110,65,245]]
         };
       }},
      {n:"주파수 선택",k:"직접 해보기",h:"높으면 선명하고, 낮으면 깊게 봐요",
       b:`<p>주파수가 높으면 <b>파장이 짧아</b> 작은 것도 구분하지만, 몸속에서 빨리 약해져 <b>깊이 못 들어가요.</b></p>`,
       c:S=>ctl(range("초음파 주파수","freq",S.freq,2,12,1,`${fmt(S.freq)} MHz`,"낮음 (깊게)","높음 (선명)"))+
         `<p>파장 <b>${waveLen(S.freq).toFixed(2)} mm</b> · 도달 깊이 약 <b>${reachCm(S.freq).toFixed(1)} cm</b>. ${S.freq<=4?"배 속 깊은 장기에 알맞아요.":S.freq>=8?"피부 가까운 혈관·갑상선을 세밀하게 봐요.":"중간 깊이와 선명함의 균형이에요."}</p>`,
       scene:S=>{
         const reach=Math.min(16,reachCm(S.freq)), zEnd=Math.max(36,172-reach*13.6), sharp=S.freq>=7, deepHit=reach>=10;
         const pr=mkProbe(0,0,174);
         const B=[...pr.B];
         if(sharp){
           B.push({id:"sh1",x:-36,y:-12,z:122,w:22,d:24,h:18,tone:"sun",...CYL},{id:"sh2",x:14,y:-12,z:122,w:22,d:24,h:18,tone:"sun",...CYL});
         }else{
           B.push({id:"shM",x:-36,y:-12,z:122,w:72,d:24,h:18,tone:"sun",...CYL});
         }
         B.push({id:"deepT",x:-44,y:-24,z:6,w:88,d:48,h:24,tone:deepHit?"acc":"ghost",face:deepHit?"보임":"안 닿음",fs:15});
         const W=[...pr.W,{p:[[-20,20,174],[-40,40,zEnd]],tone:"sun"},{p:[[20,-20,174],[40,-40,zEnd]],tone:"sun"}];
         const stepZ=Math.max(10,38-S.freq*2.3);
         for(let z=162;z>=zEnd;z-=stepZ){
           const t=(174-z)/Math.max(1,174-zEnd), hw=20+t*20;
           W.push({p:[[-hw,hw,z],[hw,-hw,z]],tone:"sun"});
         }
         return {
           B,W,
           L:[
             {id:"lsh",x:-118,y:0,z:132,dy:0,text:sharp?"얕은 두 점 구분!":"얕은 두 점 뭉개짐",tone:sharp?"sun":"mute"},
             {id:"ldp",x:118,y:0,z:24,dy:0,text:deepHit?"깊은 장기 도달":"깊은 곳 안 닿음",tone:deepHit?"":"mute"}
           ],
           V:[[-165,-50,0],[165,50,255]]
         };
       }},
      {n:"도플러 혈류",k:"직접 해보기",h:"움직이는 피가 소리 높이를 바꿔요",
       b:`<p>피가 다가오면 메아리 주파수가 <b>높아지고</b>, 멀어지면 <b>낮아져요.</b> 공식은 <b>Δf = 2f₀·v·cosθ ÷ c</b>예요.</p>`,
       c:S=>{
         const df=dopplerHz(S.vel,S.ang);
         return ctl(
           range("피 속도 (v)","vel",S.vel,-1,1,.2,`${S.vel>=0?"+":""}${S.vel.toFixed(1)} m/s`,"멀어짐","다가옴")+
           range("쏘는 각도 (θ)","ang",S.ang,30,90,15,`${Math.round(S.ang)}°`,"30° (비스듬히)","90° (수직)")+
           playBtn("flow","피 흘려 보기",16)
         )+`<p>변화 <b>${df>=0?"+":""}${(df/1000).toFixed(2)} kHz</b>.${Math.round(S.ang)===90?" 수직(90°)이면 속도를 잴 수 없어요.":" 실제 화면에선 방향을 색으로 칠해요."}</p>`;
       },
       scene:S=>{
         const df=dopplerHz(S.vel,S.ang), tone=Math.abs(df)<150?"":df>0?"bad":"acc";
         const B=[
           {id:"vesBot",x:-180,y:-34,z:0,w:360,d:68,h:10,tone:"ghost"},
           {id:"vesBack",x:-180,y:-34,z:12,w:360,d:8,h:34,tone:"dark"}
         ];
         for(let i=0;i<4;i++){
           const u=((i+S.flow)%4+4)%4, cx=-155+u*82;
           B.push({id:"rbc"+i,x:cx,y:-16,z:12,w:32,d:32,h:22,tone:tone||"sun",...CYL});
         }
         const rad=S.ang*Math.PI/180, px=Math.cos(rad)*138, pz=26+Math.sin(rad)*138;
         const pr=mkProbe(px,0,pz);
         B.push(...pr.B);
         const W=[...pr.W,{p:[[px,0,pz],[0,0,26]],tone:tone||"sun",arrow:1,over:1}];
         if(Math.abs(S.vel)>.05) W.push({p:S.vel>0?[[-90,40,18],[90,40,18]]:[[90,40,18],[-90,40,18]],tone:tone||"sun",arrow:1,over:1});
         return {
           B,W,
           L:[above(pr.top,`Δf ${df>=0?"+":""}${(df/1000).toFixed(2)} kHz`,{dy:-30,tone:tone||"sun"})],
           V:[[-195,-50,0],[195,55,255]]
         };
       }}
    ]};
})();

startApp("medical",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
