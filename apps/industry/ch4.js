"use strict";
/* ═════════ 4장 공장을 움직이는 부품 ═════════ */

{ // ───── 4장 전용 부품 (최대 3개: 선반, 나사·게이지, 도르래·모터)
  const q=v=>v.toFixed(1);
  // x축을 따라 놓인 원기둥(가공물·축)
  const xCyl=(x0,x1,cy,cz,r,m)=>{
    const k=r*.72, top=[[x0,cy-k,cz+k],[x1,cy-k,cz+k],[x1,cy+k,cz+k],[x0,cy+k,cz+k]];
    const front=[[x0,cy+k,cz+k],[x1,cy+k,cz+k],[x1,cy+k,cz-k],[x0,cy+k,cz-k]];
    const cap=Array.from({length:12},(_,i)=>{ const a=i/12*Math.PI*2; return [x1,cy+Math.cos(a)*r,cz+Math.sin(a)*r]; });
    return pg(top,m[0])+pg(front,m[1])+pg(cap,m[2]);
  };
  // y축을 축으로 서 있는 바퀴(도르래·플라이휠)
  const wheel3d=(cx,cy,cz,r,th,ang,m,spokes=6)=>{
    const N=20, b=[], f=[];
    for(let i=0;i<N;i++){ const a=i/N*Math.PI*2; b.push([cx+Math.cos(a)*r,cy-th/2,cz+Math.sin(a)*r]); f.push([cx+Math.cos(a)*r,cy+th/2,cz+Math.sin(a)*r]); }
    let s=pg(b,m[2]);
    for(let i=0;i<N;i++){ const j=(i+1)%N, a=(i+.5)/N*Math.PI*2; if(Math.cos(a)+Math.sin(a)>-.25) s+=pg([b[i],b[j],f[j],f[i]],Math.sin(a)>0?m[0]:m[2],'class="k"'); }
    s+=pg(f,m[1]);
    const inner=Array.from({length:16},(_,i)=>{ const a=i/16*Math.PI*2; return [cx+Math.cos(a)*r*.74,cy+th/2,cz+Math.sin(a)*r*.74]; });
    s+=pg(inner,"rgba(255,255,255,.22)",'class="k"');
    for(let i=0;i<spokes;i++){ const a=ang+i/spokes*Math.PI*2; s+=line([[cx,cy+th/2,cz],[cx+Math.cos(a)*r*.74,cy+th/2,cz+Math.sin(a)*r*.74]],"#24304a",2.4); }
    const hub=Array.from({length:10},(_,i)=>{ const a=i/10*Math.PI*2; return [cx+Math.cos(a)*r*.22,cy+th/2+.4,cz+Math.sin(a)*r*.22]; });
    return s+pg(hub,MAT.steel[0]);
  };

  // 1. 공작기계(선반 · 보링 기계 · 나사 깎는 선반)
  ART.industry4Lathe=function(w,d,h,o){
    const m=mat(o,"navy"), st=o.st||"ok", mode=o.mode||"lathe", pos=o.pos??.45, cut=o.cut??.4;
    let s=cube(8,d*.18,0,22,d*.64,h*.36,MAT.navy)+cube(w-30,d*.18,0,22,d*.64,h*.36,MAT.navy);
    s+=cube(2,d*.16,h*.36,w-4,d*.68,h*.14,MAT.steel)+onT(6,d*.26,w-12,d*.12,h*.5,"#6a7890")+onT(6,d*.62,w-12,d*.12,h*.5,"#6a7890");
    if(mode==="screw"){
      s+=xCyl(18,w-14,d*.84,h*.43,3.5,MAT.sun);
      for(let i=0;i<10;i++){ const lx=28+i*(w-50)/10; s+=line([[lx,d*.86,h*.46],[lx+4,d*.86,h*.40]],"#7a5418",1.2); }
    }
    // 주축대(왼쪽)와 심압대(오른쪽)
    s+=cube(4,d*.16,h*.5,36,d*.68,h*.42,m)+onF(12,h*.6,18,h*.2,d*.84,"#16203a",'class="k"');
    const [la,lb]=P(16,d*.84,h*.7); s+=`<circle class="n led" cx="${q(la)}" cy="${q(lb)}" r="3.2" style="fill:${LED[st]}"/>`;
    s+=cube(w-30,d*.26,h*.5,24,d*.48,h*.34,MAT.steel)+xCyl(w-6,w+2,d*.5,h*.68,7,MAT.navy);
    const x0=40, x1=w-30, cx=x0+8+pos*(x1-x0-18);
    if(mode==="bore"){
      // 와트 실린더 통 + 안쪽을 파내는 보링 막대
      s+=xCyl(x0+8,x1-8,d*.5,h*.72,18,o.m==="bad"?MAT.bad:MAT.navy);
      s+=xCyl(x0-2,x1+2,d*.5,h*.72,5,MAT.white);
      s+=cube(cx-7,d*.32,h*.5,14,d*.36,h*.14,MAT.sun);
    }else{
      const r1=o.raw?15:13, r2=Math.max(6,r1*(1-cut*.42));
      if(cx>x0+2) s+=xCyl(x0,cx,d*.5,h*.72,r1,o.raw?MAT.card:MAT.steel);
      if(x1>cx+2) s+=xCyl(cx,x1,d*.5,h*.72,r2,mode==="screw"?MAT.sun:MAT.white);
      if(mode==="screw"){
        const n=Math.max(3,Math.round((x1-cx)/7));
        for(let i=0;i<n;i++){ const tx=cx+3+i*(x1-cx-6)/n; s+=line([[tx,d*.5+r2*.7,h*.72+r2*.6],[tx+3,d*.5+r2*.7,h*.72-r2*.6]],"#7a5418",1.4); }
      }
      if(o.raw) for(let i=0;i<3;i++) s+=cube(x0+10+i*24,d*.42,h*.72+r1*.5,8,8,5,MAT.card);
      // 공구대(칼날 받침)
      s+=cube(cx-10,d*.62,h*.5,20,d*.32,h*.16,MAT.acc)+cube(cx-3,d*.54,h*.66,6,d*.24,h*.12,MAT.sun);
    }
    if(o.spin){
      const [sx,sy]=P(cx,d*.5,h*.76);
      s+=`<path class="i" d="M${q(sx-2)} ${q(sy-4)}l-7-9M${q(sx+2)} ${q(sy-5)}l6-10M${q(sx)} ${q(sy-6)}l1-12" style="stroke:var(--sun);stroke-width:2.2"/>`;
    }
    return s;
  };
  SIZE.industry4Lathe=[168,78,92];

  // 2. 나사(볼트·너트) / 공차 끼워맞춤 / 통과·불통과 게이지
  ART.industry4Screw=function(w,d,h,o){
    const mode=o.mode||"bolt", cx=w/2, cy=d/2;
    if(mode==="fit"){
      const gap=o.gap??0, bad=gap<-.15||gap>.35, rHole=w*.23, rPin=Math.max(8,Math.min(w*.32,rHole*(1-gap*.35)));
      let s=cube(8,10,0,w-16,d-20,h*.46,MAT.steel)+disc(cx,cy,h*.46,rHole,"#24304a");
      const zPin=gap<-.15?h*.52:h*.22;
      const pm=gap<-.15?MAT.bad:gap>.35?MAT.sun:MAT.green;
      s+=cyl(cx,cy,zPin,rPin,h*.44,pm);
      if(gap<-.15) s+=ico("x","S",cx,cy,h*.72,30,"#fff",3.6);
      else if(gap>.35) s+=line([[cx-rHole,cy,h*.5],[cx-rPin-2,cy,h*.5]],"var(--bad)",2.2)+line([[cx+rPin+2,cy,h*.5],[cx+rHole,cy,h*.5]],"var(--bad)",2.2);
      else s+=ico("check","S",cx,cy,h*.76,26,"#fff",3.4);
      return s;
    }
    if(mode==="gauge"){
      const res=o.res??1; // 0: 너무 작음(정지도 통과), 1: 합격, 2: 너무 큼(통과 못 함)
      let s=cube(6,d*.28,0,w-12,d*.44,h*.22,MAT.navy)+cube(6,d*.28,h*.22,16,d*.44,h*.52,MAT.steel)+cube(w-22,d*.28,h*.22,16,d*.44,h*.52,MAT.steel);
      s+=cube(6,d*.28,h*.74,w*.34,d*.44,h*.14,MAT.green)+cube(w*.58,d*.28,h*.74,w*.36,d*.44,h*.14,MAT.bad);
      const r=res===0?11:res===2?21:15, pz=res===2?h*.72:res===0?h*.24:h*.48, pm=res===1?MAT.green:MAT.bad;
      s+=cyl(cx,cy,pz,r,h*.24,pm)+ico(res===1?"check":"x","S",cx,cy,pz+h*.18,24,"#fff",3.2);
      return s;
    }
    // 기본 bolt 모양
    const dia=o.dia??.8, pitch=Math.max(5,Math.min(18,o.pitch??10)), m=mat(o,"steel");
    const r=Math.min(w,d)*.24*dia, shH=h*.68;
    let s=cyl(cx,cy,0,r,shH,m);
    const lines=Math.floor((shH-8)/pitch);
    for(let i=0;i<lines;i++){
      const z=6+i*pitch, [a,b]=P(cx,cy,z), rx=r*RX, ry=r*RY;
      s+=`<path class="i" d="M${q(a-rx)} ${q(b+2)}Q${q(a)} ${q(b+ry*1.25)} ${q(a+rx)} ${q(b-2)}" style="fill:none;stroke:${o.angle?"var(--sun-d)":"#24304a"};stroke-width:${o.angle?2.2:1.6}"/>`;
    }
    if(o.nut){
      const nz=Math.max(6,Math.min(shH-22,(o.nutPos??.35)*(shH-24)+4)), nm=o.nutBad?MAT.bad:MAT.sun;
      s+=cyl(cx+(o.nutBad?5:0),cy,nz,r*1.58,18,nm);
      if(o.nutBad) s+=ico("x","S",cx+5,cy,nz+20,28,"#fff",3.6);
    }
    // 육각 머리
    s+=cyl(cx,cy,shH,r*1.62,h*.24,m)+disc(cx,cy,shH+h*.24,r*1.1,"rgba(255,255,255,.22)",NOL);
    return s;
  };
  SIZE.industry4Screw=[92,92,120];

  // 3. 도르래(천장 축 · 고정/헐거운 바퀴 · 안전 덮개 · 전기 모터)
  ART.industry4Pulley=function(w,d,h,o){
    const m=mat(o,"acc"), cx=w/2, cy=d/2;
    if(o.motor){
      let s=cube(w*.16,d*.22,0,w*.68,d*.56,h*.14,MAT.navy)+xCyl(w*.16,w*.8,cy,h*.44,h*.28,MAT.teal);
      for(let i=0;i<5;i++) s+=line([[w*.24+i*10,d*.24,h*.64],[w*.24+i*10,d*.76,h*.64]],"#24304a",1.4);
      s+=xCyl(w*.8,w*.94,cy,h*.44,h*.1,MAT.steel)+ico("bolt","F",w*.48,d*.76,h*.44,24,"#fff",2.4);
      return s;
    }
    const r=Math.min(w,h)*.42*(o.rad??.8), cz=o.hang?h*.42:h*.54;
    let s="";
    if(o.hang){
      s+=cube(w*.22,d*.22,h*.86,w*.56,d*.56,h*.14,MAT.navy)+cube(w*.42,d*.36,cz,w*.16,d*.28,h*.86-cz,MAT.steel);
    }else{
      s+=cube(w*.14,d*.2,0,w*.72,d*.6,h*.12,MAT.navy)+cube(w*.42,d*.36,h*.12,w*.16,d*.28,cz-h*.12,MAT.steel);
    }
    if(o.loose){
      s+=wheel3d(cx,cy-14,cz,r*.92,11,o.ang??0,o.on?MAT.off:MAT.sun,6);
      s+=wheel3d(cx,cy+10,cz,r,12,o.on?(o.ang??0):0,o.on?m:MAT.off,6);
    }else{
      s+=wheel3d(cx,cy,cz,r,14,o.ang??0,m,6);
    }
    if(o.slip){
      const [sx,sy]=P(cx+r*.7,cy+8,cz+r*.6);
      s+=`<path class="i" d="M${q(sx)} ${q(sy)}l8-7M${q(sx+2)} ${q(sy+5)}l10-2M${q(sx-3)} ${q(sy-5)}l5-10" style="stroke:var(--bad);stroke-width:2.5"/>`;
    }
    if(o.guard){
      s+=cube(cx-r-6,cy-16,cz-r-6,r*2+12,32,r*2+12,["rgba(168,220,182,.26)","rgba(85,166,109,.22)","rgba(59,129,82,.24)"])+onF(cx-r-2,cz-r-2,r*2+4,r*2+4,cy+16,"none",'class="dash"');
    }
    return s;
  };
  SIZE.industry4Pulley=[88,60,96];
}

/* ───────── 1. 쇠를 깎는 기계 ───────── */
const MACHTOOL=(()=>{
  const SEQ=["쇠 막대 물리기","빠르게 돌리기","칼날 대고 밀기"];
  const GAPS=[10,6,3,1.5,.5], leak=g=>Math.min(82,Math.round(g*8));
  const PREC=[
    ["5mm","손으로 줄질","쌀알 두 개 폭쯤 차이 나요. 톱니가 헛돌아요.",120],
    ["1mm","초기 보링","동전 두께 안쪽이에요. 증기기관 실린더가 버텨요.",56],
    ["0.1mm","19세기 선반","종이 한 장 두께예요. 나사와 축이 딱 맞아요.",22],
    ["0.01mm","정밀 연삭","머리카락보다 가늘어요. 오늘날 엔진 부품 수준이에요.",8]
  ];
  const DEPTHS=[.5,1,2,3], FEEDS=[.1,.2,.3,.4,.5], LEN=200, TOTAL=6, RPM=200;
  const cutCalc=(di,fi)=>{
    const dp=DEPTHS[di], fd=FEEDS[fi], passes=Math.ceil(TOTAL/dp);
    const per=LEN/(fd*RPM), time=passes*per, load=dp*fd*10;
    return {dp,fd,passes,time,load,hot:load>=8};
  };
  return {
    id:"machine-tool",title:"쇠를 깎는 기계",sub:"사람 손의 한계를 넘어, 기계가 더 정밀한 기계를 만들기 시작했어요.",
    legend:EX,key:"공작기계 선반 보링 정밀도 윌킨슨 모즐리 나사 선반 마더 머신",
    init:()=>({step:0,ord:[],err:"",gi:2,pr:1,ms:1,gr:1,di:1,fi:2}),
    enter:S=>{ S.ord=[]; S.err=""; },
    acts:{
      pickSeq:(S,t)=>{
        if(S.ord.includes(t)) return;
        if(t===SEQ[S.ord.length]){ S.ord=[...S.ord,t]; S.err=""; }
        else S.err=`먼저 ‘${SEQ[S.ord.length]}’부터 해야 안전하게 깎여요.`;
      },
      resetSeq:S=>{ S.ord=[]; S.err=""; }
    },
    goals:[["손 다듬기의 한계",0],["선반이 쇠를 깎는 순서",1],["실린더 구멍 파는 보링",2],["줄어드는 오차 눈금",3],["모즐리의 나사 선반",4],["깎는 양과 시간 계산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["도구","망치·줄 → 공작기계",0]];
      if(s===1) return [["완성한 순서",`${S.ord.length} / 3단계`,1]];
      if(s===2){ const g=GAPS[S.gi]; return [["실린더 틈",g+"mm",0],["새는 증기(예시)",leak(g)+"%",1]]; }
      if(s===3) return [["허용 오차",PREC[S.pr][0],1],["가공 방식",PREC[S.pr][1],0]];
      if(s===4) return [["칼날 이동",S.ms?"기어+이송 나사":"사람 손",1],["나사 간격",S.ms?["촘촘함","보통","넓음"][S.gr]:"들쭉날쭉",0]];
      if(s===5) return [["공작기계 별명","어머니 기계",1]];
      const c=cutCalc(S.di,S.fi); return [["왕복 횟수",c.passes+"번",0],["총 가공 시간",c.time.toFixed(1)+"분",1],["칼날 부담",c.hot?"너무 커요":"적당해요",c.hot?1:0]];
    },
    steps:[
      {n:"손의 한계",k:"개념",h:"망치와 줄로는 똑같은 둥근 쇠를 못 깎아요",
       b:`<p>칼로 사과를 깎으면 표면이 울퉁불퉁해요. 옛 대장장이가 망치와 줄로 쇠를 다듬을 때도 똑같았어요. 지름이 몇 mm씩 어긋났지요.</p><p>그래서 쇠를 단단히 고정하고 기계 힘으로 깎는 <b>공작기계</b>가 태어났어요.</p>`,
       r:`증기기관과 방적기를 설계해도, 쇠를 도면대로 깎을 기계가 없으면 제대로 돌지 않았어요.`,
       scene:()=>{
         const p=part("person","man",-230,20,{h:62,m:"sun"}), r=part("pack","raw",-120,20,{w:54,d:46,h:40,m:"card",text:"거친 쇠",fs:13});
         const l=part("industry4Lathe","lathe",150,0,{raw:1,pos:.2,cut:.1});
         return {B:[p,r,l],L:[under(p,"손으로 다듬기"),above(r,"울퉁불퉁",{tone:"bad"}),above(l,"공작기계(선반)",{tone:"sun"}),under(l,"일정하게 깎기")],W:[{...link(r,l),arrow:1}]};
       }},
      {n:"선반 순서",k:"직접 해보기",h:"선반은 세 순서로 쇠를 둥글게 깎아요",
       b:`<p>도자기를 물레에 올려 돌리며 빚듯, <b>선반</b>은 쇠 막대를 돌리고 고정된 칼날로 깎아요. 알맞은 순서대로 눌러 보세요.</p>`,
       c:S=>{
         const btns=["빠르게 돌리기","칼날 대고 밀기","쇠 막대 물리기"].map(t=>`<button type="button" data-run="pickSeq" data-text="${t}" ${S.ord.includes(t)?'aria-pressed="true" disabled':""}>${t}</button>`).join("");
         return ctl(`<div class="lb">차례대로 눌러 보세요</div><div class="picks">${btns}</div>`+(S.ord.length?GAP+act("resetSeq","처음부터",1):""))+
           `<p>${S.err?`<b>${S.err}</b>`:S.ord.length===3?"완벽해요! 쇠가 빙글빙글 돌며 일정한 굵기로 매끈하게 깎였어요.":`지금까지: ${S.ord.length?S.ord.join(" → "):"아직 시작 전이에요."}`}</p>`;
       },
       scene:S=>{
         const n=S.ord.length, l=part("industry4Lathe","lathe",0,0,{w:210,d:92,h:110,raw:n<3?1:0,spin:n>=2?1:0,pos:n===3?.82:n===2?.35:.12,cut:n===3?.75:.15,m:n===3?"acc":"navy"});
         return {B:[l],L:[above(l,n===0?"1단계: 막대를 물려요":n===1?"막대 고정 완료":n===2?"빠르게 회전 중":"매끈하게 깎였어요!",{tone:n===3?"ok":"sun"}),under(l,"선반 작업")]};
       }},
      {n:"실린더 보링",k:"직접 해보기",h:"와트 증기기관을 살린 구멍 깎기",
       b:`<p>증기기관은 큰 쇠 통 안쪽이 완벽히 둥글어야 증기가 안 새요. 통 안쪽을 깎는 기술을 <b>보링</b>이라 해요. 틈을 줄여 보세요.</p>`,
       c:S=>{ const g=GAPS[S.gi]; return ctl(range("실린더와 피스톤 틈","gi",S.gi,0,4,1,g+"mm","10mm (거침)","0.5mm (정밀)"))+`<p>틈이 ${g}mm면 증기가 약 <b>${leak(g)}%</b> 새어 나가요. ${g<=1.5?"동전 두께 안쪽이에요! 와트 기관이 힘차게 돌아가요.":"틈이 넓어 증기 힘이 밖으로 다 빠져요."}</p>`; },
       r:`1770년대 존 윌킨슨이 대포 구멍을 뚫던 기술을 발전시켜 만든 보링 기계가 와트 증기기관을 실용화했어요.`,
       scene:S=>{
         const g=GAPS[S.gi], lk=leak(g);
         const l=part("industry4Lathe","bore",-110,0,{mode:"bore",pos:.2+S.gi*.16,spin:S.gi>=2?1:0,m:g>3?"bad":"acc",st:g>3?"bad":"ok"});
         const b=part("bar","lk",180,0,{h:10+lk*1.8,m:g>3?"bad":g>1.5?"sun":"green",grow:1});
         return {B:[l,b],L:[under(l,"보링 기계"),above(l,`틈 ${g}mm`,{tone:g<=1.5?"ok":"bad"}),above(b,`증기 손실 ${lk}%`,{tone:g>3?"bad":"sun"}),under(b,"새는 양")],V:[[180,0,180]]};
       }},
      {n:"눈금 정밀도",k:"직접 해보기",h:"오차가 1mm에서 머리카락보다 작아져요",
       b:`<p>공작기계가 좋아질수록 깎은 크기의 오차, 즉 <b>정밀도</b> 눈금이 10분의 1씩 줄었어요. 슬라이더로 시대를 옮겨 보세요.</p>`,
       c:S=>ctl(range("정밀도 단계","pr",S.pr,0,3,1,PREC[S.pr][0],"5mm","0.01mm"))+`<p><b>${PREC[S.pr][1]}</b> 수준이에요. ${PREC[S.pr][2]}</p>`,
       r:`눈금이 10분의 1로 줄어들 때마다 기계의 흔들림을 막는 단단한 몸체와 정밀한 측정 도구가 함께 발전했어요.`,
       scene:S=>{
         const B=PREC.map(([lb,, ,bh],i)=>part("bar","pr"+i,-210+i*140,0,{w:74,d:64,h:bh,m:i===S.pr?"sun":i<S.pr?"acc":"steel",grow:1}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${PREC[i][0]}`,{tone:i===S.pr?"sun":"mute"})),V:[[0,0,160]]};
       }},
      {n:"나사 선반",k:"직접 해보기",h:"모즐리가 손 대신 기어로 칼날을 밀었어요",
       b:`<p>옛날엔 나사 홈을 사람이 손으로 칼날을 밀어 깎았어요. 1800년경 헨리 모즐리는 기어와 <b>이송 나사</b>로 칼날이 일정하게 움직이게 했어요.</p>`,
       c:S=>ctl(picks("칼날 미는 법","ms",["사람 손으로","기어 + 이송 나사"],S.ms)+(S.ms?GAP+picks("기어 비율","gr",["촘촘한 나사","보통 나사","넓은 나사"],S.gr):""))+`<p>${S.ms?"기어를 바꾸기만 하면 원하는 간격의 나사를 몇 개든 똑같이 깎아요.":"손이 조금만 떨려도 나사산 간격이 제각각이 돼요."}</p>`,
       scene:S=>{
         const pt=S.ms?[7,11,15][S.gr]:12;
         const l=part("industry4Lathe","lathe",-105,0,{mode:S.ms?"screw":"lathe",pos:.65,spin:1,m:S.ms?"acc":"navy",st:S.ms?"ok":"busy"});
         const sc=part("industry4Screw","sc",190,0,{pitch:pt,angle:S.ms,m:S.ms?"sun":"steel",nut:S.ms?0:1,nutBad:S.ms?0:1});
         return {B:[l,sc],L:[under(l,S.ms?"모즐리 나사 선반":"손으로 미는 선반"),above(sc,S.ms?"일정한 나사산":"간격이 어긋남",{tone:S.ms?"ok":"bad"})],W:[{...link(l,sc),flow:go2(1.4,S.ms?"sun":"bad",2)}]};
       }},
      {n:"기계의 어머니",k:"개념",h:"기계가 더 정밀한 기계를 만들어요",
       b:`<p>공작기계를 <b>어머니 기계</b>라고 불러요. 정밀한 선반이 좋은 증기기관과 방적기를 만들고, 그 힘으로 다시 더 정밀한 공작기계를 만들기 때문이에요.</p><p>이 되먹임 덕분에 19세기 기술이 눈덩이처럼 커졌어요.</p>`,
       scene:()=>{
         const l1=part("industry4Lathe","l1",-230,30,{w:140,d:68,h:80,m:"navy",spin:1});
         const m1=part("industry4Pulley","m1",0,-95,{rad:.82,m:"sun"});
         const s1=part("industry4Screw","s1",0,115,{w:76,d:76,h:96,m:"acc",angle:1});
         const l2=part("industry4Lathe","l2",230,30,{w:150,d:74,h:88,mode:"screw",m:"green",spin:1});
         return {B:[l1,m1,s1,l2],L:[under(l1,"1세대 선반"),above(m1,"증기·공장 부품"),under(s1,"정밀 나사"),above(l2,"더 정밀한 2세대 선반",{tone:"ok"})],
           W:[{...link(l1,m1),flow:go2(1.6,"sun",2)},{...link(l1,s1),flow:go2(1.6,"acc",2)},{...link(m1,l2),flow:go2(1.6,"green",2)},{...link(s1,l2),flow:go2(1.6,"green",2)}]};
       }},
      {n:"깎는 시간",k:"직접 해보기",h:"한 번에 얼마나 깊이 깎을까요?",legend:"길이 200mm 축에서 반지름 6mm를 200RPM으로 깎는 계산이에요.",
       b:`<p>쇠를 한 번에 많이 깎으면 빠르지만 칼날이 뜨거워지고 떨려요. <b>깎는 깊이</b>와 <b>밀어 주는 속도</b>를 조절해 보세요.</p>`,
       c:S=>{
         const c=cutCalc(S.di,S.fi);
         return ctl(range("한 번에 깎는 깊이","di",S.di,0,3,1,c.dp+"mm","0.5mm (얇게)","3mm (깊게)")+range("1바퀴당 칼날 이동","fi",S.fi,0,4,1,c.fd+"mm","느리게","빠르게"))+
           `<p>총 ${c.passes}번 왕복해 <b>${c.time.toFixed(1)}분</b> 걸려요. ${c.hot?"칼날에 힘이 너무 몰려 <b>표면이 거칠어지고 날이 상해요.</b>":"칼날이 무리 없이 매끈하게 깎아요."}</p>`;
       },
       scene:S=>{
         const c=cutCalc(S.di,S.fi);
         const l=part("industry4Lathe","lathe",-130,0,{spin:1,pos:.35+S.fi*.12,cut:.25+S.di*.22,m:c.hot?"bad":"acc",st:c.hot?"bad":"ok"});
         const ck=part("clock","ck",100,-80,{t:Math.min(.98,c.time/60),st:c.hot?"bad":"ok"});
         const br=part("bar","tm",220,40,{h:Math.min(180,10+c.time*2.8),m:c.hot?"bad":"sun",grow:1});
         return {B:[l,ck,br],L:[under(l,c.hot?"과부하 위험!":"안정 가공",{tone:c.hot?"bad":"ok"}),above(ck,`${c.time.toFixed(1)}분`,{tone:"sun"}),under(br,`${c.passes}번 왕복`)],V:[[220,40,180]]};
       }}
    ]
  };
})();

/* ───────── 2. 나사 규격 ───────── */
const SCREWSTD=(()=>{
  const DIAS=[6,8,10,12], PITCHES=[1,1.25,1.5,1.75,2];
  const TARGETS=[[8,1.5,"기계 덮개용"],[10,2.0,"철골 이음용"],[12,1.0,"정밀 축 고정용"]];
  const ND=[8,10,12], NP=[1.0,1.5,2.0];
  const METRIC=[
    ["M4 × 0.7",4,.7,"안경·작은 전자 기기에 자주 써요."],
    ["M6 × 1.0",6,1.0,"가구나 자전거 부품에 흔히 보여요."],
    ["M8 × 1.25",8,1.25,"가전제품이나 기계 덮개에 많이 써요."],
    ["M10 × 1.5",10,1.5,"철제 선반이나 구조물 이음에 써요."],
    ["M12 × 1.75",12,1.75,"무거운 기계 틀이나 엔진에 써요."]
  ];
  return {
    id:"screw-standard",title:"나사 규격",sub:"공장마다 제각각이던 나사가 하나의 약속으로 모인 이야기를 계산해 봐요.",
    legend:SIM,key:"나사 규격 피치 지름 휘트워스 1841 볼트 너트 미터 나사 ISO",
    init:()=>({step:0,di:1,pi:2,tp:1.5,tr:8,tg:0,nd:1,np:1,mi:2,mc:12,std:0}),
    acts:{ nextBolt:S=>{ S.tg=(S.tg+1)%TARGETS.length; } },
    goals:[["나사가 제각각이던 불편",0],["지름과 피치 이해하기",1],["회전 수와 이동 거리 계산",2],["휘트워스의 규격(1841년)",3],["볼트와 너트 짝 맞추기",4],["미터 나사 읽기와 표준 효과",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공장별 나사","서로 안 맞아요",1]];
      if(s===1){ const p=PITCHES[S.pi]; return [["지름",DIAS[S.di]+"mm",0],["피치",p+"mm",1],["10mm당 산 수",(10/p).toFixed(1)+"개",0]]; }
      if(s===2) return [["이동 거리",(S.tp*S.tr).toFixed(1)+"mm",1],["10mm 조이려면",Math.ceil(10/S.tp)+"바퀴",0]];
      if(s===3) return [["제안 연도","1841년",0],["나사산 각도","55도",1]];
      if(s===4){ const [td,tp]=TARGETS[S.tg], ok=ND[S.nd]===td&&NP[S.np]===tp; return [["목표 볼트",`${td}mm / ${tp}mm`,0],["결과",ok?"꼭 맞아요":"안 맞아요",1]]; }
      if(s===5){ const m=METRIC[S.mi]; return [["바깥 지름",m[1]+"mm",0],["표준 피치",m[2]+"mm",1]]; }
      return [["보관할 나사 종류",S.std?"3종류":`${S.mc*3}종류`,1],["기계 수",S.mc+"대",0]];
    },
    steps:[
      {n:"제각각 나사",k:"개념",h:"너트 하나 잃어버리면 새로 깎아야 했어요",legend:EX,
       b:`<p>열쇠 100개가 다 비슷해 보이지만 자물쇠마다 딱 하나만 맞는다고 생각해 보세요. 19세기 초 나사가 딱 그랬어요.</p><p>공장마다 자기 선반대로 깎아서, 다른 공장 너트는 <b>겉은 비슷해도</b> 끼워지지 않았어요.</p>`,
       r:`기차가 고장 나도 그 기차를 만든 공장의 나사가 아니면 수리할 수 없어 큰 불편을 겪었어요.`,
       scene:()=>{
         const a=part("industry4Screw","s1",-200,0,{dia:.72,pitch:7,m:"steel"}), b=part("industry4Screw","s2",0,0,{dia:.92,pitch:14,m:"sun",nut:1,nutBad:1,nutPos:.6}), c=part("industry4Screw","s3",200,0,{dia:.82,pitch:10,m:"acc"});
         return {B:[a,b,c],L:[under(a,"A 공장 나사"),above(b,"너트가 걸려요!",{tone:"bad"}),under(b,"B 공장 나사"),under(c,"C 공장 나사")]};
       }},
      {n:"피치와 지름",k:"직접 해보기",h:"나사를 정하는 두 숫자: 지름과 피치",
       b:`<p>나사가 맞으려면 굵기인 <b>지름</b>과, 나사산과 옆 나사산 사이 간격인 <b>피치</b>가 같아야 해요. 두 값을 바꿔 보세요.</p>`,
       c:S=>{
         const d=DIAS[S.di], p=PITCHES[S.pi];
         return ctl(range("나사 지름","di",S.di,0,3,1,d+"mm","6mm","12mm")+range("나사산 간격(피치)","pi",S.pi,0,4,1,p+"mm","1.0mm (촘촘)","2.0mm (넓음)"))+
           `<p>10mm 길이에 나사산이 <b>${(10/p).toFixed(1)}개</b> 들어가요. ${p<=1.25?"산이 촘촘해 진동에도 잘 안 풀려요.":"산이 넓어 적은 바퀴로 빠르게 조여요."}</p>`;
       },
       scene:S=>{
         const d=DIAS[S.di], p=PITCHES[S.pi];
         const sc=part("industry4Screw","sc",-100,0,{w:110,d:110,h:145,dia:.58+S.di*.16,pitch:6+S.pi*3,angle:1,m:"acc"});
         const br=part("bar","cnt",160,0,{h:14+(10/p)*14,m:"sun",grow:1});
         return {B:[sc,br],L:[under(sc,`지름 ${d}mm · 피치 ${p}mm`),above(br,`10mm당 ${(10/p).toFixed(1)}산`,{tone:"sun"})],V:[[160,0,175]]};
       }},
      {n:"나아가는 거리",k:"직접 해보기",h:"한 바퀴 돌릴 때마다 피치만큼 나아가요",legend:"단줄 나사 기준으로 이동 거리 = 피치 × 회전 수로 계산했어요.",
       b:`<p>나사를 한 바퀴 돌리면 너트는 딱 <b>피치 1칸</b>만큼 움직여요. 피치와 회전 수를 바꿔 이동 거리를 계산해 봐요.</p>`,
       c:S=>{
         const dist=S.tp*S.tr;
         return ctl(range("피치","tp",S.tp,.5,2.5,.5,S.tp+"mm","0.5mm","2.5mm")+range("돌린 바퀴 수","tr",S.tr,1,20,1,S.tr+"바퀴","1바퀴","20바퀴"))+
           `<p>${S.tp}mm × ${S.tr}바퀴 = <b>${dist.toFixed(1)}mm</b> 이동해요. 10mm 깊이까지 잠그려면 ${Math.ceil(10/S.tp)}바퀴 돌려야 해요.</p>`;
       },
       scene:S=>{
         const dist=S.tp*S.tr, frac=Math.min(1,dist/50);
         const sc=part("industry4Screw","sc",-110,0,{w:110,d:110,h:150,dia:.85,pitch:5+S.tp*4,nut:1,nutPos:1-frac*.85,m:"steel"});
         const br=part("bar","mv",150,0,{h:8+dist*3.2,m:"acc",grow:1});
         return {B:[sc,br],L:[above(sc,`${S.tr}바퀴 회전`,{tone:"sun"}),under(sc,"볼트와 너트"),above(br,`${dist.toFixed(1)}mm 이동`,{tone:"ok"})],V:[[150,0,180]]};
       }},
      {n:"휘트워스",k:"개념",h:"1841년, 휘트워스가 나사 약속을 제안했어요",legend:EX,
       b:`<p>1841년 영국 기술자 조지프 휘트워스가 전국 공장의 나사를 모아 평균을 낸 <b>표준 나사 규격</b>을 제안했어요.</p><p>나사산 각도를 <b>55도</b>로 통일하고 지름별 피치를 정하자, 영국 철도 회사들이 먼저 받아들여 수리가 훨씬 쉬워졌어요.</p>`,
       r:`한 번 정해진 표준은 전국의 철도·조선소·공장으로 퍼지며 산업 전체의 공통 언어가 됐어요.`,
       scene:()=>{
         const c=part("industry4Screw","std",0,0,{w:110,d:110,h:145,angle:1,nut:1,nutPos:.45,m:"sun"});
         const f1=part("tower","f1",-240,-110,{w:76,d:70,h:96}), f2=part("tower","f2",-240,110,{w:76,d:70,h:96}), f3=part("tower","f3",240,0,{w:84,d:76,h:112,m:"acc"});
         return {B:[f1,f2,c,f3],L:[under(f1,"철도 공장"),under(f2,"기계 공장"),above(c,"1841 휘트워스 55°",{tone:"sun"}),under(f3,"어디서나 호환")],
           W:[{...link(f1,c),flow:go2(1.5,"sun",2)},{...link(f2,c),flow:go2(1.5,"sun",2)},{...link(c,f3),flow:go2(1.5,"green",2)}]};
       }},
      {n:"짝 맞추기",k:"직접 해보기",h:"볼트에 꼭 맞는 너트를 골라 끼워 봐요",
       b:`<p>눈앞의 볼트에 맞는 너트를 골라 보세요. 지름과 피치 중 <b>하나라도</b> 다르면 끝까지 잠기지 않아요.</p>`,
       c:S=>{
         const [td,tp,use]=TARGETS[S.tg], d=ND[S.nd], p=NP[S.np], ok=d===td&&p===tp;
         const msg=ok?"딱 맞아요! 너트가 끝까지 부드럽게 돌아가요.":d<td?"너트 구멍이 볼트보다 작아서 아예 안 들어가요.":d>td?"너트 구멍이 너무 커서 헛돌며 빠져 버려요.":"지름은 맞지만 <b>피치가 달라</b> 두세 바퀴 돌다 산이 엇갈려 걸려요.";
         return ctl(picks("너트 지름","nd",ND.map(v=>v+"mm"),S.nd)+GAP+picks("너트 피치","np",NP.map(v=>v.toFixed(1)+"mm"),S.np)+GAP+act("nextBolt","다른 볼트 꺼내기",1))+
           `<p>목표 볼트(${use}): <b>지름 ${td}mm · 피치 ${tp.toFixed(1)}mm</b><br>${msg}</p>`;
       },
       scene:S=>{
         const [td,tp]=TARGETS[S.tg], d=ND[S.nd], p=NP[S.np], ok=d===td&&p===tp;
         const sc=part("industry4Screw","sc",0,0,{w:122,d:122,h:160,dia:.62+((td-8)/4)*.36,pitch:6+tp*4,nut:1,nutPos:ok?.25:.68,nutBad:ok?0:1,m:ok?"green":"steel"});
         return {B:[sc],L:[above(sc,ok?"부드럽게 잠겼어요!":d!==td?"지름이 안 맞아요":"피치가 엇갈려요!",{tone:ok?"ok":"bad"}),under(sc,`볼트 ${td}mm / ${tp.toFixed(1)}mm`)]};
       }},
      {n:"미터 나사",k:"직접 해보기",h:"M8 × 1.25는 무슨 뜻일까요?",legend:EX,
       b:`<p>지금은 mm 단위와 60도 나사산을 쓰는 <b>ISO 미터 나사</b>가 널리 쓰여요. 규격을 골라 읽어 보세요.</p>`,
       c:S=>{
         const m=METRIC[S.mi];
         return ctl(picks("미터 나사 규격","mi",METRIC.map(x=>x[0]),S.mi))+
           `<p><b>M</b>은 미터 나사, 앞 숫자 <b>${m[1]}</b>은 바깥 지름(${m[1]}mm), 뒤 숫자 <b>${m[2]}</b>는 피치(${m[2]}mm)예요. ${m[3]}</p>`;
       },
       r:`나사가 힘을 키우는 빗면 원리는 machine 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const m=METRIC[S.mi], k=S.mi/4;
         const sc=part("industry4Screw","sc",-90,0,{w:110,d:110,h:145,dia:.55+k*.5,pitch:6+k*9,angle:1,m:"acc",nut:1,nutPos:.38});
         const dc=part("doc","spec",150,0,{w:84,d:30,h:102,m:"white"});
         return {B:[sc,dc],L:[under(sc,m[0],{tone:"sun"}),above(dc,`지름 ${m[1]}mm / 피치 ${m[2]}mm`,{tone:"ok"}),under(dc,"ISO 60° 규격")],W:[link(sc,dc)]};
       }},
      {n:"표준의 힘",k:"직접 해보기",h:"규격을 통일하면 예비 부품이 얼마나 줄까요?",legend:EX,
       b:`<p>기계마다 나사 3종류가 쓰여요. 기계 수가 늘 때, 공장마다 <b>제각각</b>인 경우와 <b>표준 통일</b>을 비교해 보세요.</p>`,
       c:S=>{
         const kinds=S.std?3:S.mc*3;
         return ctl(range("공장의 기계 수","mc",S.mc,5,30,5,S.mc+"대","5대","30대")+picks("나사 방식","std",["기계마다 제각각","표준 규격 통일"],S.std))+
           `<p>챙겨야 할 나사 종류가 <b>${kinds}종류</b>예요. ${S.std?"기계가 30대로 늘어도 3종류만 넉넉히 두면 바로 고쳐요.":"기계가 늘수록 창고가 복잡해지고, 맞는 나사를 찾다 시간이 다 가요."}</p>`;
       },
       scene:S=>{
         const kinds=S.std?3:S.mc*3;
         const dr=part("drawers","dr",-140,0,{r:S.std?2:4,c:S.std?2:4,open:S.std?1:5,m:S.std?"green":"card"});
         const br=part("bar","kd",140,0,{h:12+kinds*1.8,m:S.std?"green":"bad",grow:1});
         return {B:[dr,br],L:[under(dr,"예비 부품 서랍"),above(br,`${kinds}종류 보관`,{tone:S.std?"ok":"bad"})],V:[[140,0,190]]};
       }}
    ]
  };
})();

/* ───────── 3. 바꿔 끼우는 부품 ───────── */
const INTERCH=(()=>{
  const GPARTS=[9.92,10.06,9.80,9.91,10.04,9.94,9.79,9.93];
  const judge=v=>v<9.85?0:v>9.98?2:1; // 0: 너무 작음, 1: 합격, 2: 너무 큼
  const TOLS=[
    ["±0.5mm","헐거움",1,45,"값은 싸지만 맞물림이 들쭉날쭉해요."],
    ["±0.1mm","일반 기계",2,92,"대부분의 공업 부품에 가장 균형 잡혀요."],
    ["±0.02mm","정밀 부품",6,99,"부드럽게 돌아가지만 가공비가 크게 뛰어요."],
    ["±0.005mm","초정밀",18,100,"온도 변화까지 따져야 해 비용이 아주 커요."]
  ];
  const QTYS=[20,50,100,200,500,1000], FIX=600, VAR=1, HAND=8; // 만 원 단위
  const unitCost=q=>Math.round((FIX/q+VAR)*10)/10;
  return {
    id:"interchangeable",title:"바꿔 끼우는 부품",sub:"장인이 하나씩 맞추던 시대에서, 아무 부품이나 골라 조립하는 시대로 바뀌었어요.",
    legend:EX,key:"호환 부품 공차 게이지 통과 불통과 미국식 대량 생산 재봉틀 시계 단가",
    init:()=>({step:0,way:1,cnt:4,dia:9.90,gi:0,ok:0,ng:0,ti:1,qi:3}),
    enter:S=>{ S.gi=S.ok=S.ng=0; },
    acts:{
      checkOne:S=>{ const v=GPARTS[S.gi%GPARTS.length]; judge(v)===1?S.ok++:S.ng++; S.gi++; },
      resetG:S=>{ S.gi=S.ok=S.ng=0; }
    },
    goals:[["손맞춤 조립의 한계",0],["수리 시간 비교하기",1],["허용 오차(공차) 맞추기",2],["통과·불통과 게이지 검사",3],["공차와 제작 비용의 관계",4],["대량 생산과 한 개 값 계산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["부품 교환","서로 바꿀 수 없어요",1]];
      if(s===1){ const m=S.way?S.cnt*15:S.cnt*240; return [["고장 기계",S.cnt+"대",0],["총 수리 시간",m>=60?`${(m/60).toFixed(1)}시간`:m+"분",1]]; }
      if(s===2){ const d=S.dia, st=d>=10?"안 들어가요":d<9.85?"너무 헐거워요":"딱 맞아요"; return [["축 지름",d.toFixed(2)+"mm",0],["판정(구멍 10.00mm)",st,1]]; }
      if(s===3) return [["합격",S.ok+"개",1],["불합격",S.ng+"개",0]];
      if(s===4){ const t=TOLS[S.ti]; return [["공차",t[0],0],["상대 비용",t[2]+"배",1]]; }
      if(s===5) return [["퍼진 물건","시계·재봉틀·자전거",1]];
      const q=QTYS[S.qi]; return [["대량 생산 단가",unitCost(q)+"만 원",1],["손 제작 단가",HAND+"만 원",0]];
    },
    steps:[
      {n:"짝맞춤 한계",k:"개념",h:"옛날 기계는 부품을 서로 바꿀 수 없었어요",
       b:`<p>수제 구두처럼 옛 장인은 부품 두 개를 줄로 조금씩 갈아 그 둘만 맞게 맞췄어요. 1번 기계 부품은 2번 기계에 맞지 않았지요.</p><p>19세기 초, 똑같은 규격으로 만들어 아무거나 갈아 끼우는 <b>호환 부품</b> 생각이 퍼졌어요.</p>`,
       r:`옛날엔 자물쇠나 소총의 잠금 장치처럼 부품이 많은 물건에서 "부품 하나만 바꿔 고치자"는 생각이 처음 커졌어요.`,
       scene:()=>{
         const a=part("safe","m1",-180,0,{w:92,d:76,h:88,icon:"gear",m:"navy"}), b=part("safe","m2",180,0,{w:92,d:76,h:88,icon:"gear",m:"steel"});
         const p1=part("industry4Screw","p1",-180,-120,{w:64,d:64,h:76,dia:.72,m:"sun"}), p2=part("industry4Screw","p2",180,-120,{w:64,d:64,h:76,dia:.95,m:"acc"});
         return {B:[p1,p2,a,b],L:[under(a,"1번 기계 (전용 #1)"),under(b,"2번 기계 (전용 #2)"),{id:"no",x:0,y:-120,z:40,dy:-20,text:"서로 못 바꿔요",tone:"bad"}],W:[{...link(p1,p2),tone:"cut"}]};
       }},
      {n:"고치는 시간",k:"직접 해보기",h:"부품 하나가 부러지면 얼마나 걸릴까요?",
       b:`<p>손맞춤 기계는 부품을 새로 맞춰 깎는 데 대당 <b>4시간</b> 걸려요. 호환 부품은 창고에서 꺼내 끼우면 <b>15분</b>이면 끝나요.</p>`,
       c:S=>{
         const m=S.way?S.cnt*15:S.cnt*240, hr=(m/60).toFixed(1);
         return ctl(picks("부품 방식","way",["손맞춤 제작 (4시간/대)","호환 부품 (15분/대)"],S.way)+GAP+range("고장 난 기계 수","cnt",S.cnt,1,10,1,S.cnt+"대","1대","10대"))+
           `<p>모두 고치는 데 <b>${m>=60?hr+"시간":m+"분"}</b> 걸려요. ${S.way?"장인이 없어도 예비 부품만 있으면 금방 다시 돌려요.":"기계가 멈춰 있는 동안 공장이 통째로 쉬어야 해요."}</p>`;
       },
       scene:S=>{
         const m=S.way?S.cnt*15:S.cnt*240;
         const src=S.way?part("drawers","src",-170,0,{r:3,c:3,open:4,m:"green"}):part("industry4Lathe","src",-160,0,{raw:1,spin:1,m:"bad"});
         const ck=part("clock","ck",40,-60,{t:Math.min(.98,m/2400),st:S.way?"ok":"bad"});
         const br=part("bar","tm",210,20,{h:Math.min(180,8+m/14),m:S.way?"green":"bad",grow:1});
         return {B:[src,ck,br],L:[under(src,S.way?"규격 부품 창고":"하나씩 새로 깎기"),above(br,m>=60?`${(m/60).toFixed(1)}시간`:`${m}분`,{tone:S.way?"ok":"bad"})],V:[[210,20,190]]};
       }},
      {n:"공차",k:"직접 해보기",h:"완벽히 같을 순 없으니, 허용 범위를 정해요",legend:"구멍 지름 10.00mm, 합격 축 범위 9.85~9.95mm인 예시예요.",
       b:`<p>아무리 좋은 기계도 0.000mm까지 똑같이 깎지는 못해요. 그래서 "이 범위 안이면 합격"이라 정하는 <b>공차</b>를 둬요.</p>`,
       c:S=>{
         const d=S.dia, st=d>=10?0:d<9.85?2:1;
         return ctl(range("깎은 축의 지름","dia",S.dia,9.70,10.15,.05,d.toFixed(2)+"mm","9.70mm","10.15mm"))+
           `<p>${["구멍(10.00mm)보다 크거나 같아 <b>아예 들어가지 않아요.</b>","틈이 0.05~0.15mm라 부드럽게 들어가고 흔들리지 않아요. <b>합격!</b>","틈이 너무 넓어 돌 때 <b>덜걱거리고 빨리 닳아요.</b>"][st]}</p>`;
       },
       scene:S=>{
         const d=S.dia, gap=d>=10?-.5:d<9.85?.65:0;
         const sc=part("industry4Screw","fit",0,0,{w:140,d:140,h:150,mode:"fit",gap});
         return {B:[sc],L:[above(sc,d>=10?"안 들어가요!":d<9.85?"너무 헐거워요!":"딱 맞아요 (합격)",{tone:gap===0?"ok":"bad"}),under(sc,`축 ${d.toFixed(2)}mm → 구멍 10.00mm`)]};
       }},
      {n:"게이지 검사",k:"직접 해보기",h:"자 눈금을 읽지 않고 꽂아만 봐요",
       b:`<p>수천 개마다 자 눈금을 읽으면 느려요. 큰 입구엔 들어가고 작은 입구엔 걸리면 합격인 <b>통과·불통과 게이지</b>를 써요.</p>`,
       c:S=>{
         const last=S.gi?GPARTS[(S.gi-1)%GPARTS.length]:null, res=last===null?1:judge(last);
         return ctl(act("checkOne","부품 하나 게이지에 대 보기")+act("resetG","처음부터",1))+
           `<p>${last===null?"버튼을 눌러 부품이 게이지를 통과하는지 검사해 보세요.":`방금 부품: <b>${last.toFixed(2)}mm</b> → ${["너무 작아 정지 구멍까지 쑥 빠졌어요. 불합격!","통과 입구는 들어가고 정지 입구에 걸렸어요. 합격!","너무 커서 통과 입구에도 안 들어가요. 불합격!"][res]}`}</p>`;
       },
       r:`게이지 덕분에 숙련공이 아니어도 1초 만에 불량품을 골라낼 수 있었어요.`,
       scene:S=>{
         const last=S.gi?GPARTS[(S.gi-1)%GPARTS.length]:9.92, res=judge(last);
         const g=part("industry4Screw","gg",-140,0,{w:128,d:110,h:132,mode:"gauge",res});
         const b1=part("bar","ok",105,0,{w:58,d:54,h:10+S.ok*22,m:"green",grow:1}), b2=part("bar","ng",240,0,{w:58,d:54,h:10+S.ng*22,m:"bad",grow:1});
         return {B:[g,b1,b2],L:[under(g,"통과 · 정지 게이지"),above(g,S.gi?`${last.toFixed(2)}mm`:"검사 대기",{tone:res===1?"ok":"bad"}),above(b1,`합격 ${S.ok}`,{tone:"ok"}),under(b2,`불합격 ${S.ng}`,{tone:"bad"})],V:[[240,0,160]]};
       }},
      {n:"공차와 비용",k:"직접 해보기",h:"공차를 좁힐수록 만드는 값이 크게 뛰어요",
       b:`<p>그렇다면 모든 부품을 0.005mm로 깎으면 될까요? 공차를 좁힐수록 가공 시간과 불량률이 함께 늘어 값이 뛰어요.</p>`,
       c:S=>{
         const t=TOLS[S.ti];
         return ctl(range("허용 공차","ti",S.ti,0,3,1,t[0],"±0.5mm (널널)","±0.005mm (초정밀)"))+
           `<p>상대 비용 약 <b>${t[2]}배</b>예요. ${t[4]}</p>`;
       },
       r:`좋은 설계는 무조건 정밀한 게 아니라, 기능에 꼭 필요한 만큼만 공차를 정하는 거예요.`,
       scene:S=>{
         const t=TOLS[S.ti];
         const l=part("industry4Lathe","lt",-170,0,{spin:1,m:S.ti===3?"bad":"acc",pos:.3+S.ti*.18});
         const b1=part("bar","fit",50,0,{w:72,d:62,h:10+t[3]*1.4,m:"green",grow:1});
         const b2=part("bar","cost",190,0,{w:72,d:62,h:10+t[2]*9,m:S.ti>=2?"bad":"sun",grow:1});
         return {B:[l,b1,b2],L:[under(l,`공차 ${t[0]}`),above(b1,"정밀 맞물림"),above(b2,`비용 ${t[2]}배`,{tone:S.ti>=2?"bad":"sun"})],V:[[190,0,190]]};
       }},
      {n:"미국식 생산",k:"개념",h:"재봉틀과 시계가 보통 집에도 들어왔어요",
       b:`<p>19세기 중반 미국 공장들은 전용 공작기계와 게이지를 묶어 규격 부품을 쏟아냈어요. 유럽 사람들은 이를 <b>미국식 제조 방식</b>이라 불렀지요.</p><p>덕분에 비싸던 회중시계, 재봉틀, 농기계, 자전거가 보통 가정에도 빠르게 퍼졌어요.</p>`,
       scene:()=>{
         const l=part("industry4Lathe","lt",-240,0,{mode:"screw",spin:1,m:"acc"});
         const bt=part("belt","bt",0,0,{w:220,d:54,h:30});
         const ps=[-60,0,60].map((x,i)=>part("pack","pk"+i,x,0,{z:30,w:34,d:32,h:24,m:"sun",text:"규격",fs:11}));
         const cr=part("crowd","cr",250,0,{n:9,w:130,d:110});
         return {B:[l,bt,...ps,cr],L:[under(l,"전용 공작기계"),above(bt,"똑같은 부품들",{tone:"sun"}),under(cr,"시계·재봉틀 보급")],W:[{...link(l,bt),flow:go2(1.4,"sun",2)},{...link(bt,cr),flow:go2(1.4,"green",2)}]};
       }},
      {n:"생산량과 값",k:"직접 해보기",h:"많이 만들수록 한 개 값이 뚝 내려가요",legend:"틀·게이지 준비비 600만 원, 부품 재료비 1만 원, 손 제작 8만 원 예시예요.",
       b:`<p>규격 대량 생산은 처음 틀과 게이지를 만드는 돈이 커요. 하지만 <b>생산량</b>이 늘면 준비비가 나뉘어 한 개 값이 내려가요.</p>`,
       c:S=>{
         const q=QTYS[S.qi], u=unitCost(q);
         return ctl(range("만드는 개수","qi",S.qi,0,5,1,num(q)+"개","20개","1,000개"))+
           `<p>손 제작은 늘 8만 원이지만, 규격 대량 생산은 개당 <b>${u}만 원</b>이에요. ${u>HAND?"수량이 적을 땐 준비비 때문에 오히려 손 제작이 싸요.":"약 86개를 넘기면서부터 대량 생산이 훨씬 싸져요."}</p>`;
       },
       scene:S=>{
         const q=QTYS[S.qi], u=unitCost(q);
         const b1=part("bar","hd",-130,0,{w:84,d:72,h:HAND*10,m:"navy",grow:1});
         const b2=part("bar","ms",40,0,{w:84,d:72,h:Math.min(185,u*10),m:u<=HAND?"green":"bad",grow:1});
         const n=Math.min(6,S.qi+1), ps=seq(n,i=>part("pack","q"+i,195+(i%2)*44,-40+Math.floor(i/2)*42,{w:34,d:32,h:24,m:"sun"}));
         return {B:[b1,b2,...ps],L:[above(b1,"손 제작 8만 원"),under(b2,`대량 ${u}만 원`,{tone:u<=HAND?"ok":"bad"}),{id:"qn",x:215,y:50,z:0,dy:48,text:`${num(q)}개 생산`,tone:"sun"}],V:[[40,0,195]]};
       }}
    ]
  };
})();

/* ───────── 4. 축과 벨트로 힘 나누기 ───────── */
const SHAFTBELT=(()=>{
  const DS=[10,20,30,40,50], BASE=120;
  const slipOf=(t,l)=>l>t?Math.min(60,(l-t)*15):0;
  return {
    id:"shaft-belt",title:"축과 벨트로 힘 나누기",sub:"증기기관 하나의 회전 힘을 천장 축과 가죽 벨트로 공장 구석구석 나눴어요.",
    legend:SIM,key:"천장 축 라인 샤프트 벨트 풀리 회전비 꼬인 벨트 헐거운 바퀴 안전 덮개 전기 모터",
    init:()=>({step:0,ang:0,mch:3,d1:2,d2:1,cross:0,on:1,tens:3,load:3,guard:0,elec:0}),
    acts:{
      spin:(S,dt)=>{ S.ang=(S.ang+(dt||.04)*3.2)%(Math.PI*2); }
    },
    goals:[["천장 축으로 여러 기계 돌리기",0],["바퀴 크기비와 회전 수 계산",1],["벨트 꼬아 반대 방향 돌리기",2],["헐거운 바퀴로 켜고 끄기",3],["벨트 미끄러짐과 안전 덮개",4],["전기 모터로 바뀐 까닭",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["연결한 기계",S.mch+"대",1],["필요한 힘(예시)",(S.mch*2.5).toFixed(1)+"마력",0]];
      if(s===1){ const a=DS[S.d1], b=DS[S.d2]; return [["받는 바퀴 속도",Math.round(BASE*a/b)+" RPM",1],["힘(토크) 배율",(b/a).toFixed(2)+"배",0]]; }
      if(s===2) return [["벨트 모양",S.cross?"8자 꼬기":"나란히",0],["받는 쪽 방향",S.cross?"반대 방향":"같은 방향",1]];
      if(s===3) return [["천장 축","계속 회전 중",0],["내 기계",S.on?"돌아가요":"멈췄어요",1]];
      if(s===4){ const sl=slipOf(S.tens,S.load); return [["미끄러짐",sl+"%",1],["실제 속도",Math.round(BASE*(1-sl/100))+" RPM",0]]; }
      if(s===5) return [["회전 부위",S.guard?"안전 덮개 있음":"그대로 노출",1]];
      return [["1대만 켤 때 낭비",S.elec?"거의 없음":"빈 축 마찰 30%",1]];
    },
    steps:[
      {n:"천장 축",k:"직접 해보기",h:"기관 하나로 공장 기계 여러 대를 돌려요",legend:EX,
       b:`<p>초기 증기기관은 크고 비싸서 기계마다 달 수 없었어요. 대신 천장에 긴 <b>회전 축</b>(라인 샤프트)을 매달고 <b>가죽 벨트</b>로 힘을 나눴어요.</p>`,
       c:S=>ctl(range("축에 이을 기계 수","mch",S.mch,1,4,1,S.mch+"대","1대","4대")+GAP+playBtn("spin","축 돌려 보기",16))+
         `<p>기관 한 대(10마력)가 기계 ${S.mch}대(약 ${(S.mch*2.5).toFixed(1)}마력)를 함께 돌려요. ${S.mch===4?"기관 힘이 꽉 찼어요. 더 늘리면 전체 속도가 떨어져요.":"벨트만 걸면 새 기계를 바로 돌릴 수 있어요."}</p>`,
       scene:S=>{
         const a=Math.round(S.ang*16)/16, eng=part("industry4Pulley","eng",-270,-40,{rad:.96,ang:a,m:"sun"});
         const sh=seq(S.mch,i=>part("industry4Pulley","sh"+i,-90+i*125,-120,{w:72,d:50,h:78,hang:1,rad:.72,ang:a,m:"acc"}));
         const ms=seq(S.mch,i=>part("industry4Lathe","mc"+i,-90+i*125,85,{w:110,d:58,h:66,spin:1,pos:.5,m:"navy"}));
         return {B:[eng,...sh,...ms],L:[under(eng,"증기기관"),above(sh[0],"천장 회전 축",{tone:"sun"}),{id:"ml",x:-90+(S.mch-1)*62,y:150,z:0,dy:26,text:`기계 ${S.mch}대 가동`,tone:"ok"}],
           W:[{p:[[-235,-40,56],[-90+(S.mch-1)*125,-120,38]],tone:"road",flow:go2(1.1,"sun",3)},...sh.map((h,i)=>({...link(h,ms[i]),flow:go2(1.2,"acc",2)}))],V:[[290,110,0],[-270,-120,0]]};
       }},
      {n:"회전비 계산",k:"직접 해보기",h:"바퀴 크기비로 속도와 힘을 바꿔요",legend:"주는 축은 120 RPM으로 돌고, 벨트가 미끄러지지 않는다고 계산했어요.",
       b:`<p><b>받는 속도 = 주는 속도 × (주는 바퀴 지름 ÷ 받는 바퀴 지름)</b>이에요. 두 바퀴 크기를 바꿔 보세요.</p>`,
       c:S=>{
         const d1=DS[S.d1], d2=DS[S.d2], rpm=Math.round(BASE*d1/d2);
         return ctl(range("주는 바퀴 지름","d1",S.d1,0,4,1,d1+"cm","10cm","50cm")+range("받는 바퀴 지름","d2",S.d2,0,4,1,d2+"cm","10cm","50cm")+playBtn("spin","돌려 보기",16))+
           `<p>120 × (${d1} ÷ ${d2}) = <b>${rpm} RPM</b>. ${rpm>BASE?"받는 바퀴가 작아 더 빨라졌어요. 대신 비트는 힘은 줄어요.":rpm<BASE?"받는 바퀴가 커서 느려졌지만, 쇠를 깎는 힘은 "+(d2/d1).toFixed(1)+"배 세졌어요.":"크기가 같아 속도와 힘이 그대로 전해져요."}</p>`;
       },
       scene:S=>{
         const d1=DS[S.d1], d2=DS[S.d2], k1=.45+S.d1*.13, k2=.45+S.d2*.13;
         const a1=Math.round(S.ang*16)/16, a2=Math.round((S.ang*d1/d2)*16)/16;
         const p1=part("industry4Pulley","p1",-170,0,{w:110,d:64,h:120,rad:k1,ang:a1,m:"sun"});
         const p2=part("industry4Pulley","p2",170,0,{w:110,d:64,h:120,rad:k2,ang:a2,m:"acc"});
         const z1=65+46*k1, z2=65+46*k2, b1=65-46*k1, b2=65-46*k2;
         return {B:[p1,p2],L:[above(p1,`주는 쪽 ${d1}cm · 120 RPM`,{tone:"sun"}),under(p2,`받는 쪽 ${d2}cm · ${Math.round(BASE*d1/d2)} RPM`,{tone:"ok"})],
           W:[{p:[[-170,0,z1],[170,0,z2]],tone:"road",flow:go2(Math.max(.5,1.8*d2/d1),"sun",3)},{p:[[170,0,b2],[-170,0,b1]],tone:"road",flow:go2(Math.max(.5,1.8*d2/d1),"sun",3)}]};
       }},
      {n:"꼬인 벨트",k:"직접 해보기",h:"벨트를 8자로 꼬면 거꾸로 돌아요",
       b:`<p>기어를 새로 넣지 않고도 벨트를 <b>8자 모양</b>으로 한 번 꼬아 걸면 받는 바퀴가 반대 방향으로 돌아요.</p>`,
       c:S=>ctl(picks("벨트 거는 법","cross",["나란히 걸기","8자로 꼬아 걸기"],S.cross)+GAP+playBtn("spin","돌려 보기",16))+
         `<p>${S.cross?"위쪽 벨트가 아래로 넘어가며 <b>반대 방향</b>으로 돌아요. 대신 교차 지점이 서로 쓸려 가죽이 더 빨리 닳아요.":"두 바퀴가 똑같은 시계 방향으로 돌아요. 벨트끼리 부딪치지 않아 오래 써요."}</p>`,
       scene:S=>{
         const a=Math.round(S.ang*16)/16, a2=S.cross?-a:a;
         const p1=part("industry4Pulley","p1",-175,0,{w:104,d:62,h:112,rad:.84,ang:a,m:"sun"});
         const p2=part("industry4Pulley","p2",175,0,{w:104,d:62,h:112,rad:.84,ang:a2,m:S.cross?"violet":"acc"});
         const W=S.cross
           ?[{p:[[-175,0,98],[175,0,26]],tone:"road",flow:go2(1.2,"sun",3)},{p:[[175,0,98],[-175,0,26]],tone:"road",flow:go2(1.2,"sun",3)}]
           :[{p:[[-175,0,98],[175,0,98]],tone:"road",flow:go2(1.2,"sun",3)},{p:[[175,0,26],[-175,0,26]],tone:"road",flow:go2(1.2,"sun",3)}];
         return {B:[p1,p2],L:[above(p1,"시계 방향 ↻",{tone:"sun"}),under(p2,S.cross?"반시계 방향 ↺":"시계 방향 ↻",{tone:S.cross?"sun":"ok"})],W};
       }},
      {n:"헐거운 바퀴",k:"직접 해보기",h:"천장 축은 돌지만 내 기계만 멈출 수 있어요",
       b:`<p>선반 한 대를 멈추려고 증기기관을 끄면 공장 전체가 서요. 그래서 축 위에 헛도는 <b>헐거운 바퀴</b>를 옆에 붙여 뒀어요.</p>`,
       c:S=>ctl(picks("벨트 위치(포크 막대로 밀기)","on",["헐거운 바퀴 (멈춤)","고정 바퀴 (켜짐)"],S.on)+GAP+playBtn("spin","돌려 보기",16))+
         `<p>${S.on?"벨트가 <b>고정 바퀴</b>에 걸려 선반이 힘차게 돌아가요.":"벨트를 <b>헐거운 바퀴</b>로 밀었어요. 천장 축은 계속 돌지만 선반만 안전하게 멈췄어요."}</p>`,
       r:`오늘날 자동차의 클러치처럼 동력을 이어 주거나 끊어 주는 구실을 막대 하나로 해낸 거예요.`,
       scene:S=>{
         const a=Math.round(S.ang*16)/16;
         const top=part("industry4Pulley","top",-180,-90,{hang:1,rad:.8,ang:a,m:"sun"});
         const mid=part("industry4Pulley","mid",0,30,{w:100,d:76,h:104,loose:1,on:S.on,rad:.82,ang:a,m:"acc"});
         const lt=part("industry4Lathe","lt",200,30,{spin:S.on,pos:.5,m:S.on?"acc":"off",st:S.on?"ok":"off"});
         return {B:[top,mid,lt],L:[above(top,"천장 축 (계속 회전)",{tone:"sun"}),under(mid,S.on?"고정 바퀴 연결":"헐거운 바퀴 헛돔",{tone:S.on?"ok":"mute"}),above(lt,S.on?"기계 가동 중":"기계 정지",{tone:S.on?"ok":"bad"})],
           W:[{...link(top,mid),flow:go2(1.1,"sun",2)},{...link(mid,lt),tone:S.on?"road":"cut",flow:S.on?go2(1.1,"green",2):null}]};
       }},
      {n:"벨트 미끄러짐",k:"직접 해보기",h:"너무 무겁거나 느슨하면 벨트가 헛돌아요",legend:"부하가 팽팽함을 넘으면 1단계당 15%씩 미끄러진다고 본 예시예요.",
       b:`<p>벨트는 마찰력으로 힘을 전해요. 기계 부하에 비해 벨트가 느슨하면 <b>미끄러지며</b> 속도가 떨어지고 열이 나요.</p>`,
       c:S=>{
         const sl=slipOf(S.tens,S.load), out=Math.round(BASE*(1-sl/100));
         return ctl(range("벨트 팽팽함","tens",S.tens,1,5,1,S.tens+"단계","느슨함","팽팽함")+range("기계 작업 부하","load",S.load,1,5,1,S.load+"단계","가벼움","무거움"))+
           `<p>${sl?`<b>${sl}% 미끄러져</b> 속도가 ${out} RPM으로 줄었어요. 대신 갑작스런 과부하 때 기계가 부서지는 걸 막아 주기도 해요.`:"미끄러짐 없이 <b>120 RPM</b>이 온전히 전해져요."}</p>`;
       },
       scene:S=>{
         const sl=slipOf(S.tens,S.load), out=Math.round(BASE*(1-sl/100));
         const p1=part("industry4Pulley","p1",-180,0,{rad:.84,ang:.4,m:"sun"});
         const p2=part("industry4Pulley","p2",40,0,{rad:.84,ang:.4,slip:sl>0?1:0,m:sl>0?"bad":"acc"});
         const br=part("bar","sp",220,0,{h:10+out*1.2,m:sl>0?"bad":"green",grow:1});
         return {B:[p1,p2,br],L:[under(p1,"120 RPM"),above(p2,sl?`미끄러짐 ${sl}%!`:"잘 맞물림",{tone:sl?"bad":"ok"}),above(br,`${out} RPM`)],
           W:[{...link(p1,p2),flow:go2(sl?2.4:1.1,sl?"bad":"sun",3)}],V:[[220,0,175]]};
       }},
      {n:"안전 덮개",k:"직접 해보기",h:"머리 위에서 도는 벨트는 늘 위험했어요",legend:EX,
       b:`<p>19세기 공장 안에는 가죽 벨트 수십 줄이 덮개 없이 돌아다녔어요. 옷자락이나 머리카락이 감기는 사고가 잦았지요.</p>`,
       c:S=>ctl(picks("공장 안전 설비","guard",["초기 공장 (덮개 없음)","안전 덮개 + 비상 멈춤"],S.guard))+
         `<p>${S.guard?"회전 바퀴와 벨트에 철망 <b>안전 덮개</b>를 씌우고, 손 닿는 곳에 비상 멈춤 스위치를 두어 사고를 크게 줄였어요.":"드러난 벨트와 바퀴 옆에서 좁게 서서 일해 작은 실수도 큰 부상으로 이어졌어요."}</p>`,
       r:`이후 여러 나라에서 공장 안전 법규를 만들어 회전 부품에 덮개를 씌우도록 의무화했어요.`,
       scene:S=>{
         const man=part("person","wk",-170,40,{h:64,m:S.guard?"green":"sun"});
         const pul=part("industry4Pulley","pl",20,0,{w:102,d:64,h:112,rad:.84,guard:S.guard,slip:S.guard?0:1,m:S.guard?"green":"bad"});
         const brk=part("breaker","em",200,0,{open:S.guard?0:1});
         return {B:[man,pul,brk],L:[under(man,"작업자"),above(pul,S.guard?"안전 덮개 보호":"노출된 회전 벨트!",{tone:S.guard?"ok":"bad"}),under(brk,S.guard?"비상 멈춤 스위치":"멈춤 장치 없음")]};
       }},
      {n:"전기 모터로",k:"직접 해보기",h:"기계마다 전기 모터를 달자 천장이 깨끗해졌어요",legend:EX,
       b:`<p>20세기 초 <b>전기 모터</b>가 퍼지자 무거운 천장 축과 벨트가 사라졌어요. 기계 4대 중 1대만 켤 때를 비교해 봐요.</p>`,
       c:S=>ctl(picks("동력 방식","elec",["천장 축 + 벨트","기계별 전기 모터"],S.elec))+
         `<p>${S.elec?"필요한 기계 1대만 스위치를 켜면 돼요. 천장이 밝아지고, 기계를 공정 순서대로 자유롭게 배치할 수 있어요.":"기계 1대만 써도 천장 축 전체를 돌려야 해서 힘의 약 <b>30%</b>가 빈 마찰로 새요. 축이 고장 나면 전체가 멈춰요."}</p>`,
       scene:S=>{
         const B=[], L=[], W=[];
         if(S.elec){
           seq(4,i=>{ const m=part("industry4Pulley","m"+i,-210+i*140,-70,{w:76,d:52,h:74,motor:1,m:i===0?"teal":"off",st:i===0?"ok":"off"});
             const l=part("industry4Lathe","l"+i,-210+i*140,80,{w:110,d:56,h:66,spin:i===0?1:0,m:i===0?"green":"off",st:i===0?"ok":"off"});
             B.push(m,l); if(i===0) W.push({...link(m,l),flow:go2(1,"green",2)}); });
           L.push({id:"t1",x:-210,y:-70,z:74,dy:-30,text:"1번만 켜기",tone:"ok"},{id:"t2",x:140,y:80,z:66,dy:-30,text:"나머지는 끔",tone:"mute"});
         }else{
           seq(4,i=>{ const h=part("industry4Pulley","m"+i,-210+i*140,-85,{w:76,d:52,h:78,hang:1,rad:.72,m:"bad"});
             const l=part("industry4Lathe","l"+i,-210+i*140,80,{w:110,d:56,h:66,spin:i===0?1:0,m:i===0?"sun":"off",st:i===0?"ok":"off"});
             B.push(h,l); W.push({...link(h,l),flow:i===0?go2(1,"sun",2):go2(2,"bad",1)}); });
           W.push({p:[[-230,-85,36],[230,-85,36]],tone:"road",flow:go2(1.1,"bad",4)});
           L.push({id:"t1",x:0,y:-85,z:78,dy:-30,text:"빈 축 전체가 계속 헛돌아요",tone:"bad"});
         }
         return {B,L,W,V:[[-240,-90,0],[240,120,0]]};
       }}
    ]
  };
})();

/* ───────── 5. 한 지붕 아래 공장 ───────── */
const FACTSYS=(()=>{
  // 애덤 스미스(1776) 핀 공장 예시 모형: 혼자 20개, 10명 분업 시 48,000개
  const pinOut=(n,div)=>div?(n===1?20:Math.round(20*Math.pow(240,(n-1)/9)*n/10)*10):n*20;
  const CITIES=[
    [1750,2,"작은 상업 마을 수준이었어요."],
    [1801,7.5,"방적 공장이 들어서며 인구가 빠르게 늘었어요."],
    [1831,18,"철도와 증기 공장이 모여 거대한 공업 도시가 됐어요."],
    [1851,30,"100년 만에 인구가 15배쯤 불어 주거와 위생이 벅찼어요."]
  ];
  return {
    id:"factory-system",title:"한 지붕 아래 공장",sub:"사람과 기계를 한 건물에 모으고 일을 나누자, 생산 방식과 도시가 크게 바뀌었어요.",
    legend:EX,key:"공장 제도 분업 애덤 스미스 핀 공장 공정 배치 시계 도시화 맨체스터 위생 상하수도",
    init:()=>({step:0,wk:6,div:1,ord:1,sys:1,yr:2,coal:3,san:1}),
    goals:[["일을 나누는 분업의 힘",0],["공정 순서대로 배치하기",1],["시계에 맞춘 공장 하루",2],["공장 도시의 인구 변화",3],["연기·폐수와 도시 위생",4],["공장 제도가 남긴 과제",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const out=pinOut(S.wk,S.div); return [["작업자",S.wk+"명",0],["하루 생산량(예시)",num(out)+"개",1],["1인당",num(Math.round(out/S.wk))+"개",0]]; }
      if(s===1) return [["배치 1회 이동",S.ord?"45m":"180m",1],["하루 100회",S.ord?"4.5km":"18km",0]];
      if(s===2) return [["일하는 곳",S.sys?"한 지붕 공장":"각자의 집",0],["시간 기준",S.sys?"시계와 종소리":"해와 날씨",1]];
      if(s===3){ const c=CITIES[S.yr]; return [["연도",c[0]+"년",0],["도시 인구(예시)",`약 ${c[1]}만 명`,1]]; }
      if(s===4) return [["공장 밀집도",S.coal+"단계",0],["공기·강물 상태",S.coal>=4?"심하게 오염":S.coal>=2?"탁해짐":"맑음",1]];
      if(s===5) return [["상하수도",S.san?"분리 정비됨":"우물과 섞임",1],["수인성 병 위험",S.san?"크게 낮아짐":"매우 높음",0]];
      return [["공장 제도","풍요와 과제 함께",0]];
    },
    steps:[
      {n:"핀 공장 분업",k:"직접 해보기",h:"일을 잘게 나누면 하루에 몇 개나 만들까요?",legend:"애덤 스미스의 1776년 핀 공장 예시를 바탕으로 만든 모형이에요.",
       b:`<p>핀 하나를 철사 펴기, 자르기, 끝 갈기, 머리 붙이기로 나누면 도구를 바꿀 일이 없어요. 이를 <b>분업</b>이라 해요.</p>`,
       c:S=>{
         const out=pinOut(S.wk,S.div);
         return ctl(range("작업자 수","wk",S.wk,1,10,1,S.wk+"명","1명","10명")+picks("일하는 방식","div",["혼자 처음부터 끝까지","공정 나눠 맡기(분업)"],S.div))+
           `<p>하루 약 <b>${num(out)}개</b>(1인당 ${num(Math.round(out/S.wk))}개). ${S.div&&S.wk>1?"같은 동작만 반복해 숙련이 빨라지고 도구 바꾸는 시간이 사라져요.":"혼자 모든 도구를 번갈아 쓰느라 하루 20개 남짓에 머물러요."}</p>`;
       },
       scene:S=>{
         const out=pinOut(S.wk,S.div), n=Math.min(5,S.wk);
         const bt=part("belt","bt",-70,20,{w:260,d:54,h:30});
         const ps=seq(n,i=>part("person","p"+i,-170+i*50,-55,{h:50,m:S.div?["acc","sun","green","violet","teal"][i%5]:"navy"}));
         const br=part("bar","out",200,0,{h:10+Math.log10(Math.max(10,out))*36,m:S.div?"sun":"navy",grow:1});
         return {B:[...ps,bt,br],L:[under(bt,S.div?"공정별 분업":"각자 처음부터 끝까지"),above(br,`하루 ${num(out)}개`,{tone:S.div?"sun":"mute"})],V:[[200,0,190]]};
       }},
      {n:"흐르는 순서",k:"직접 해보기",h:"기계를 일 순서대로 놓으면 발걸음이 줄어요",
       b:`<p>재료에서 가공, 조립, 포장까지 <b>흐르는 순서</b>대로 기계를 놓으면 무거운 짐을 들고 오갈 일이 줄어요.</p>`,
       c:S=>ctl(picks("기계 배치","ord",["뒤섞인 배치","공정 순서 배치"],S.ord))+
         `<p>${S.ord?"재료 → 가공 → 조립 → 포장이 한 줄로 이어져 이동이 <b>4분의 1</b>로 줄었어요.":"작업마다 공장 반대편까지 짐을 나르느라 하루 18km를 헛걸음해요."}</p>`,
       r:`오늘날 공장의 세부 배치와 동선 최적화는 factory 앱에서 이어서 배워요.`,
       scene:S=>{
         const xs=[-240,-80,80,240], idx=S.ord?[0,1,2,3]:[0,3,1,2];
         const st=[
           part("pack","st0",xs[idx[0]],0,{w:60,d:54,h:44,m:"card",text:"재료",fs:14}),
           part("industry4Lathe","st1",xs[idx[1]],0,{w:116,d:60,h:72,spin:1,m:"acc"}),
           part("industry4Screw","st2",xs[idx[2]],0,{w:74,d:74,h:92,nut:1,m:"sun"}),
           part("drawers","st3",xs[idx[3]],0,{w:84,d:54,h:84,r:2,c:2,m:"green"})
         ];
         const nm=["1. 재료","2. 가공","3. 조립","4. 포장"];
         const W=[0,1,2].map(i=>({...link(st[i],st[i+1],{off:S.ord?0:(i-1)*32}),tone:S.ord?"road":"cut",flow:go2(S.ord?1.2:2.2,S.ord?"green":"bad",2)}));
         return {B:st,L:st.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:S.ord?"ok":"bad"})),W};
       }},
      {n:"기계 시간",k:"직접 해보기",h:"해와 계절 대신 시계와 종소리에 맞춰요",
       b:`<p>집에서 일할 땐 날씨나 집안일에 맞춰 쉬엄쉬엄 했어요. 하지만 증기 공장은 <b>기계가 도는 시간</b>에 사람을 맞췄어요.</p>`,
       c:S=>ctl(picks("일하는 틀","sys",["가내 수공업 (집)","공장 제도 (한 지붕)"],S.sys))+
         `<p>${S.sys?"모두 같은 시각에 출근해 종소리에 맞춰 일하고 쉬었어요. 관리와 대량 생산엔 유리했지만 노동 강도가 크게 높아졌어요.":"내 도구로 내 속도에 맞춰 일하지만, 재료를 나르고 모으는 데 시간이 많이 들었어요."}</p>`,
       scene:S=>{
         if(S.sys){
           const tw=part("tower","fac",-60,0,{w:124,d:96,h:145,m:"acc"}), ck=part("clock","ck",-230,-30,{t:.25,w:84,d:84,h:96}), cr=part("crowd","cr",170,20,{n:12,w:140,d:110});
           return {B:[ck,tw,cr],L:[under(ck,"정해진 출근 시각"),above(tw,"한 지붕 공장",{tone:"sun"}),under(cr,"함께 맞춰 일해요")],W:[{...link(cr,tw,{back:1}),flow:go2(1.3,"sun",2)}]};
         }
         const h1=part("pad","h1",-180,-70,{w:120,d:90,h:10,text:"집 A"}), h2=part("pad","h2",40,90,{w:120,d:90,h:10,text:"집 B"}), h3=part("pad","h3",190,-70,{w:120,d:90,h:10,text:"집 C"});
         const p1=part("person","p1",-180,-70,{z:10}), p2=part("person","p2",40,90,{z:10,m:"sun"}), p3=part("person","p3",190,-70,{z:10,m:"green"});
         return {B:[h1,h2,h3,p1,p2,p3],L:[above(p1,"각자 시간에 맞춰"),above(p3,"흩어진 작업장",{tone:"mute"})]};
       }},
      {n:"커진 도시",k:"직접 해보기",h:"공장 주변으로 사람들이 몰려 도시가 커졌어요",legend:"18~19세기 영국 공업 도시 맨체스터의 성장 흐름을 어림한 예시예요.",
       b:`<p>공장이 일자리를 만들자 농촌 사람들이 일제히 도시로 몰려들었어요. 슬라이더로 100년 사이의 변화를 보세요.</p>`,
       c:S=>{ const c=CITIES[S.yr]; return ctl(range("연도","yr",S.yr,0,3,1,c[0]+"년","1750년","1851년"))+`<p>인구 약 <b>${c[1]}만 명</b>이에요. ${c[2]}</p>`; },
       scene:S=>{
         const B=chart(CITIES.map(c=>c[1]),{x:-230,y:40,sp:95,w:62,d:62,unit:5.2,id:"ct",tone:i=>i===S.yr?"sun":"acc"});
         const n=1+S.yr*2, tw=seq(n,i=>part("tower","tw"+i,120+(i%3)*72,-80+Math.floor(i/3)*84,{w:58,d:54,h:65+(i%3)*20,m:i%2?"steel":"white"}));
         return {B:[...B,...tw],L:[above(B[S.yr],`${CITIES[S.yr][0]}년 · ${CITIES[S.yr][1]}만`,{tone:"sun"}),{id:"cl",x:190,y:90,z:0,dy:40,text:"커진 공장 도시",tone:"mute"}],V:[[280,100,175]]};
       }},
      {n:"연기와 강물",k:"직접 해보기",h:"굴뚝 연기와 폐수가 도시 환경을 바꿨어요",
       b:`<p>좁은 도시에 석탄 공장이 빽빽이 들어서면 공기와 강물이 빠르게 나빠져요. 공장 밀집도를 올려 보세요.</p>`,
       c:S=>ctl(range("공장 밀집도","coal",S.coal,1,5,1,S.coal+"단계","드문드문","빽빽함"))+
         `<p>${S.coal>=4?"매연이 햇빛을 가리고, 정화 없는 폐수가 강으로 흘러 식수까지 위협했어요.":S.coal>=2?"굴뚝 연기가 늘고 강물이 점점 탁해지기 시작해요.":"아직 자연이 감당할 수 있는 수준이에요."}</p>`,
       r:`런던과 맨체스터 같은 초기 공업 도시는 짙은 석탄 매연과 안개가 섞인 스모그로 오래 시달렸어요.`,
       scene:S=>{
         const tw=seq(S.coal,i=>part("tower","fc"+i,-230+i*76,(i%2)*44-20,{w:60,d:54,h:80+i*8,m:S.coal>=4?"navy":"steel",st:S.coal>=4?"bad":"busy"}));
         const b1=part("bar","air",160,-50,{w:64,d:54,h:12+S.coal*30,m:S.coal>=4?"bad":"sun",grow:1});
         const b2=part("bar","wat",240,55,{w:64,d:54,h:12+(6-S.coal)*28,m:S.coal>=4?"bad":"teal",grow:1});
         return {B:[...tw,b1,b2],L:[{id:"f",x:-140,y:70,z:0,dy:46,text:`석탄 공장 ${S.coal}구역`,tone:"mute"},above(b1,"매연 농도",{tone:S.coal>=4?"bad":"sun"}),under(b2,"강물 맑기")],V:[[240,55,180]]};
       }},
      {n:"도시의 위생",k:"직접 해보기",h:"깨끗한 물과 하수도가 도시를 바꿨어요",
       b:`<p>19세기 중반 콜레라 같은 전염병이 도시를 휩쓸자, 오염된 물이 원인임이 밝혀졌어요. 그 뒤 도시의 물길이 달라졌어요.</p>`,
       c:S=>ctl(picks("도시 물길","san",["정비 전 (우물·하수 섞임)","상하수도 분리 정비 후"],S.san))+
         `<p>${S.san?"마시는 물(상수도)과 버리는 물(하수도)을 따로 묻고 공중보건 법을 세우자 전염병이 크게 줄었어요.":"공장 폐수와 생활 하수가 식수 우물로 스며들어 도시 전체로 병이 빠르게 번졌어요."}</p>`,
       r:`1854년 런던에서 오염된 펌프 우물과 콜레라의 관계를 지도로 밝혀낸 조사는 근대 공중보건의 출발점이 됐어요.`,
       scene:S=>{
         const src=part("db","wsrc",-220,-70,{m:S.san?"teal":"bad",text:"식수",fs:15});
         const out=part("db","wout",-220,100,{m:"navy",text:"하수",fs:15});
         const ct=part("crowd","city",150,0,{w:150,d:120,n:12});
         const W=S.san
           ?[{...link(src,ct),flow:go2(1.2,"green",3)},{p:[[-165,100,2],[150,145,2]],tone:"road",flow:go2(1.6,"acc",2)}]
           :[{...link(src,ct),flow:go2(1.2,"bad",3)},{...link(out,src),flow:go2(1.1,"bad",2)}];
         return {B:[src,out,ct],L:[above(src,S.san?"깨끗한 상수도":"오염된 식수!",{tone:S.san?"ok":"bad"}),under(out,"생활·공장 하수"),above(ct,S.san?"위생 개선":"전염병 위험!",{tone:S.san?"ok":"bad"})],W};
       }},
      {n:"공장의 명암",k:"개념",h:"풍요와 과제를 함께 남긴 공장 제도",
       b:`<table class="calc"><tr><th>얻은 것</th><th>함께 생긴 과제</th></tr><tr><td>물건을 빠르고 싸게 생산</td><td>긴 노동과 안전사고</td></tr><tr><td>규격 부품과 기술 축적</td><td>매연·폐수와 도시 과밀</td></tr><tr><td>새로운 직업과 교통 발달</td><td>노동법·위생 정비 필요</td></tr></table><p>공장 제도가 만든 문제를 풀려는 노력이 오늘날의 <b>안전 규정·노동법·환경 기준</b>으로 이어졌어요.</p>`,
       scene:()=>{
         const f=part("tower","fc",-190,0,{w:96,d:84,h:126,m:"acc"}), pk=part("pack","gd",-10,-80,{w:60,d:54,h:44,m:"sun",text:"풍요",fs:15});
         const sf=part("safe","sf",-10,95,{w:68,d:56,h:66,icon:"shield",m:"green"}), gl=part("globe","gl",190,0,{w:90,d:90,h:116});
         return {B:[f,pk,sf,gl],L:[under(f,"공장 제도"),above(pk,"대량 생산"),under(sf,"안전·법·위생"),under(gl,"오늘의 도시")],
           W:[{...link(f,pk),flow:go2(1.4,"sun",2)},{...link(f,sf),flow:go2(1.4,"green",2)},{...link(pk,gl),flow:go2(1.5,"acc",2)},{...link(sf,gl),flow:go2(1.5,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 6. 그 뒤에 이어진 것 ───────── */
const AFTERGLOW=(()=>{
  const ERAS=[
    ["1700년대 이전","물·바람·사람",[75,15,5,5],"물레방아와 풍차처럼 강가나 바람 부는 곳에만 공장을 지을 수 있었어요."],
    ["1800년대","석탄과 증기",[20,70,5,5],"증기기관 덕분에 강에서 떨어져도 석탄이 닿는 도시 어디에나 공장이 섰어요."],
    ["1900년대","석유와 전기",[5,30,40,25],"전선으로 힘을 보내 기계마다 모터를 달고, 석유 엔진이 자동차와 비행기를 열었어요."],
    ["오늘날","전기·재생에너지",[3,22,35,40],"기후 문제를 줄이려 태양광·풍력 같은 재생에너지와 고효율 전기로 옮겨 가는 중이에요."]
  ];
  const LEG=[
    ["마력 (HP)","와트가 증기기관 힘을 설명하려고 말 한 마리의 일(약 746W)에 빗댄 단위가 오늘날 자동차 출력에도 남았어요."],
    ["철도 표준시","옛날엔 마을마다 해 위치로 시각을 정해 몇 분씩 달랐지만, 철도 시간표를 맞추려 전국이 같은 시계를 쓰게 됐어요."],
    ["표준 규격","철도 레일 폭(궤간)과 미터 나사 규격처럼 산업혁명 때 굳어진 약속이 100년 넘게 전 세계를 잇고 있어요."]
  ];
  const SHIP=[[1800,"돛배·마차",35,100],[1850,"철도·초기 증기선",12,35],[1900,"대형 철제 증기선",6,15]];
  const MOD=[
    ["수동 선반 (19세기)","사람이 핸들을 돌리고 기어를 갈아 끼워 깎아요. 대량 생산엔 좋지만 모양을 바꿀 때마다 손이 많이 가요."],
    ["CNC 기계 (20세기)","컴퓨터가 숫자 좌표대로 칼날을 움직여요. 복잡한 쇠 부품도 0.01mm 수준으로 빠르고 똑같이 깎아요."],
    ["3D 프린터·로봇","깎아 내는 대신 설계 파일대로 층층이 쌓아 올려요. 단 한 개짜리 맞춤 부품도 틀 없이 바로 만들어요."]
  ];
  const EVENTS=[
    {y:"1712년",t:"뉴커먼 증기기관"},
    {y:"1769년",t:"와트 분리 응축기 특허"},
    {y:"1830년",t:"리버풀-맨체스터 철도"},
    {y:"1841년",t:"휘트워스 나사 규격 제안"},
    {y:"1856년",t:"베서머 강철 제련법"}
  ];
  const SHUF=[2,4,0,3,1]; // 섞어 보여 주는 고정 순서
  return {
    id:"after-industry",title:"그 뒤에 이어진 것",sub:"석탄과 증기가 연 길은 전기, 석유, 그리고 오늘의 디지털 공장으로 이어졌어요.",
    legend:EX,key:"에너지 변화 석탄 석유 전기 마력 표준시 세계 무역 경인선 3D프린터 로봇 연표",
    init:()=>({step:0,er:1,lg:0,sh:1,md:1,done:[],hint:""}),
    enter:S=>{ S.done=[]; S.hint=""; },
    acts:{
      place:(S,t)=>{
        const want=EVENTS[S.done.length];
        if(!want||S.done.includes(t)) return;
        if(t===want.t){ S.done=[...S.done,t]; S.hint=""; }
        else S.hint=`‘${t}’보다 먼저 일어난 사건이 남아 있어요!`;
      },
      resetTl:S=>{ S.done=[]; S.hint=""; }
    },
    goals:[["에너지의 변화 흐름",0],["증기 시대가 남긴 말과 시간",1],["세계 무역과 나라 간 격차",2],["한국의 근대화와 산업 변화",3],["로봇과 3D 프린터로 이어짐",4],["산업혁명 핵심 연표 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["시대",ERAS[S.er][0],0],["주된 동력",ERAS[S.er][1],1]];
      if(s===1) return [["남긴 유산",LEG[S.lg][0],1]];
      if(s===2){ const d=SHIP[S.sh]; return [["대서양 횡단(예시)",`약 ${d[2]}일`,1],["운송비 지수",d[3]+" (1800년=100)",0]]; }
      if(s===3) return [["경인선 개통","1899년",1]];
      if(s===4) return [["가공 방식",MOD[S.md][0],1]];
      if(s===5) return [["4개의 바퀴","동력·방직·철·부품",0]];
      return [["맞춘 사건",`${S.done.length} / 5개`,1]];
    },
    steps:[
      {n:"에너지 변화",k:"직접 해보기",h:"물과 바람에서 석탄, 석유, 전기로",legend:"시대별 에너지 비중의 흐름을 보여 주는 예시 그래프예요.",
       b:`<p>인류가 쓰는 <b>주된 에너지</b>가 바뀔 때마다 공장의 위치와 기계의 모습이 새로 쓰였어요. 시대를 골라 비교해 봐요.</p>`,
       c:S=>ctl(picks("시대","er",ERAS.map(e=>e[0]),S.er))+`<p><b>${ERAS[S.er][1]}</b> 시대예요. ${ERAS[S.er][3]}</p>`,
       scene:S=>{
         const nm=["물·바람","석탄","석유","전기·재생"], vs=ERAS[S.er][2], ms=["teal","navy","sun","green"];
         const B=vs.map((v,i)=>part("bar","en"+i,-210+i*140,90-i*60,{w:74,d:64,h:10+v*1.75,m:ms[i],grow:1}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${nm[i]} ${vs[i]}%`,{tone:vs[i]===Math.max(...vs)?"sun":"mute"})),V:[[-210,90,220],[210,-90,180]]};
       }},
      {n:"남긴 흔적",k:"직접 해보기",h:"마력과 표준시는 증기 시대의 흔적이에요",
       b:`<p>증기기관차는 박물관에 갔지만, 그때 만들어진 <b>말과 시간과 규격</b>은 지금도 우리 일상에 그대로 남아 있어요.</p>`,
       c:S=>ctl(picks("어느 흔적을 볼까요?","lg",LEG.map(x=>x[0]),S.lg))+`<p>${LEG[S.lg][1]}</p>`,
       scene:S=>{
         if(S.lg===0){
           const p=part("industry4Pulley","hp",-130,0,{rad:.88,m:"sun"}), b=part("bar","w",130,0,{h:130,m:"acc",grow:1});
           return {B:[p,b],L:[under(p,"1마력 (1 HP)"),above(b,"약 746W",{tone:"sun"})],W:[{...link(p,b),flow:go2(1.2,"sun",2)}]};
         }
         if(S.lg===1){
           const c1=part("clock","c1",-170,0,{t:.25,w:88,d:88,h:104}), c2=part("clock","c2",170,0,{t:.25,w:88,d:88,h:104});
           return {B:[c1,c2],L:[under(c1,"런던 12:00"),under(c2,"리버풀 12:00"),{id:"sy",x:0,y:-55,z:60,dy:-10,text:"철도 표준시로 통일",tone:"ok"}],W:[{...link(c1,c2),flow:go2(1.1,"green",3)}]};
         }
         const sc=part("industry4Screw","sc",-130,0,{angle:1,nut:1,m:"acc"}), pd=part("pad","rl",140,0,{w:160,d:90,h:12,text:"표준 궤간",fs:15});
         return {B:[sc,pd],L:[above(sc,"표준 나사 규격",{tone:"sun"}),under(pd,"지금도 이어지는 약속")]};
       }},
      {n:"무역과 격차",k:"직접 해보기",h:"철도와 증기선이 세계를 잇고 격차도 키웠어요",
       b:`<p>운송 시간이 며칠로 줄자 세계가 하나의 시장으로 묶였어요. 하지만 산업화가 빠른 나라와 늦은 나라의 <b>격차</b>도 커졌어요.</p>`,
       c:S=>{
         const d=SHIP[S.sh];
         return ctl(range("시대","sh",S.sh,0,2,1,`${d[0]}년 (${d[1]})`,"1800년","1900년"))+
           `<p>대서양 횡단이 약 <b>${d[2]}일</b>, 운송비는 1800년 대비 <b>${d[3]}%</b> 수준이에요. 값싼 공산품이 세계로 퍼졌지만, 식민지 경쟁과 불평등도 깊어졌어요.</p>`;
       },
       scene:S=>{
         const d=SHIP[S.sh], dur=[2.8,1.5,.7][S.sh];
         const a=part("tower","eu",-240,0,{w:84,d:76,h:112,m:"acc"}), g=part("globe","gl",0,0,{w:104,d:104,h:134}), b=part("tower","us",240,0,{w:84,d:76,h:112,m:"sun"});
         return {B:[a,g,b],L:[under(a,"유럽 항구"),above(g,`대서양 약 ${d[2]}일`,{tone:"sun"}),under(b,"아메리카·아시아")],
           W:[{...link(a,g),flow:go2(dur,"sun",3)},{...link(g,b),flow:go2(dur,"green",3)}]};
       }},
      {n:"한국의 근대화",k:"개념",h:"한국에도 철도와 공장이 들어왔어요",
       b:`<p>1899년 제물포와 노량진을 잇는 <b>경인선</b>이 열리며 한국에도 증기기관차가 달리기 시작했어요.</p><p>20세기 후반에는 섬유에서 철강, 조선, 기계, 반도체로 이어지며 긴 산업화 과정을 짧은 기간에 압축해 거쳤어요.</p>`,
       r:`오래 쌓인 기초 공작기계와 소재·부품 기술이 지금도 첨단 제조업의 든든한 바탕이 돼요.`,
       scene:()=>{
         const t1=part("tower","k1",-230,0,{w:78,d:70,h:96,m:"card"}), t2=part("industry4Lathe","k2",-20,0,{w:146,d:70,h:84,spin:1,m:"acc"}), t3=part("chip","k3",220,0,{w:98,d:98,h:34,m:"sun",icon:"bolt"});
         return {B:[t1,t2,t3],L:[under(t1,"1899 경인선·섬유"),above(t2,"철강·조선·기계",{tone:"sun"}),under(t3,"오늘의 반도체·로봇")],
           W:[{...link(t1,t2),flow:go2(1.4,"sun",2)},{...link(t2,t3),flow:go2(1.4,"green",2)}]};
       }},
      {n:"3D 프린터·로봇",k:"직접 해보기",h:"이제는 컴퓨터가 선반과 프린터를 움직여요",
       b:`<p>선반에서 시작한 제조 기술은 컴퓨터 제어(<b>CNC</b>)를 거쳐, 설계도대로 층층이 쌓는 <b>3D 프린터</b>와 로봇으로 이어졌어요.</p>`,
       c:S=>ctl(picks("제조 세대","md",MOD.map(m=>m[0]),S.md))+`<p>${MOD[S.md][1]}</p>`,
       scene:S=>{
         if(S.md===0){
           const p=part("person","wk",-170,20,{h:60,m:"sun"}), l=part("industry4Lathe","lt",70,0,{w:180,d:84,h:98,spin:1,m:"navy"});
           return {B:[p,l],L:[under(p,"사람이 직접 조작"),above(l,"수동 선반",{tone:"sun"})],W:[link(p,l)]};
         }
         if(S.md===1){
           const m=part("monitor","mn",-170,0,{icon:"gear",m:"acc"}), l=part("industry4Lathe","lt",90,0,{w:180,d:84,h:98,mode:"screw",spin:1,m:"acc"});
           return {B:[m,l],L:[under(m,"숫자 코드(CNC)"),above(l,"컴퓨터 자동 가공",{tone:"ok"})],W:[{...link(m,l),flow:go2(1,"green",3)}]};
         }
         const lp=part("laptop","lp",-210,0,{ui:"web"}), ch=part("chip","rb",10,0,{m:"sun",icon:"gear"}), pk=part("pack","p3",210,0,{w:68,d:62,h:54,m:"green",text:"3D",fs:18});
         return {B:[lp,ch,pk],L:[under(lp,"3D 설계 파일"),above(ch,"로봇 · 3D 프린터",{tone:"sun"}),under(pk,"층층이 맞춤 제작")],W:[{...link(lp,ch),flow:go2(1,"sun",2)},{...link(ch,pk),flow:go2(1,"green",2)}]};
       }},
      {n:"네 개의 바퀴",k:"개념",h:"산업혁명을 움직인 네 개의 기술 바퀴",
       b:`<p>지금까지 배운 4장은 서로 맞물려 돌아갔어요. 정밀한 공작기계가 증기기관을 살렸고, 증기기관이 방직 공장과 철도를 돌렸지요.</p><p>하나의 발명이 아니라 <b>동력·방직·철과 운송·규격 부품</b>이 서로를 밀어 올린 흐름이었어요.</p>`,
       scene:()=>{
         const c1=part("tower","c1",-200,-95,{w:80,d:72,h:104,m:"bad"}), c2=part("belt","c2",200,-95,{w:136,d:54,h:34});
         const c3=part("globe","c3",200,95,{w:84,d:84,h:108}), c4=part("industry4Lathe","c4",-200,95,{w:140,d:68,h:78,spin:1,m:"acc"});
         return {B:[c1,c2,c3,c4],L:[above(c1,"1장 증기 동력",{tone:"sun"}),above(c2,"2장 실과 천"),under(c3,"3장 쇠·철도·증기선"),under(c4,"4장 정밀 부품·공장",{tone:"ok"})],
           W:[{...link(c1,c2),flow:go2(1.5,"sun",2)},{...link(c2,c3),flow:go2(1.5,"acc",2)},{...link(c3,c4),flow:go2(1.5,"green",2)},{...link(c4,c1),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"연표 맞추기",k:"직접 해보기",h:"산업혁명의 큰 장면을 시간 순서대로 놓아 봐요",legend:"목차에 나온 널리 알려진 연도를 순서대로 맞춰 보는 마무리 활동이에요.",
       b:`<p>산업혁명의 다섯 장면을 <b>가장 이른 해부터</b> 차례대로 눌러 연표를 완성해 보세요.</p>`,
       c:S=>{
         const btns=SHUF.map(i=>EVENTS[i]).map(ev=>`<button type="button" data-run="place" data-text="${ev.t}" ${S.done.includes(ev.t)?'aria-pressed="true" disabled':""}>${ev.t}</button>`).join("");
         return ctl(`<div class="lb">가장 이른 사건부터 눌러 보세요</div><div class="picks">${btns}</div>`+(S.done.length?GAP+act("resetTl","다시 섞기",1):""))+
           `<p>${S.hint?`<b>${S.hint}</b>`:S.done.length===5?"모두 맞혔어요! 1712년 증기기관에서 1856년 강철 대량 생산까지 144년의 흐름을 완성했어요.":`지금까지 ${S.done.length}개 놓았어요. ${S.done.length?`마지막: ${EVENTS[S.done.length-1].y} ${S.done.at(-1)}`:""}`}</p>`;
       },
       scene:S=>{
         const B=EVENTS.map((ev,i)=>part("bar","ev"+i,-240+i*120,0,{w:76,d:64,h:i<S.done.length?50+i*28:18,m:i<S.done.length?"acc":"off",grow:1}));
         const L=B.map((b,i)=>(i%2?under:above)(b,i<S.done.length?`${EVENTS[i].y}`:"?",{tone:i<S.done.length?"sun":"mute"}));
         return {B,L,V:[[240,0,185]]};
       }}
    ]
  };
})();
