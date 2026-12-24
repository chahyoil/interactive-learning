"use strict";

/* ───────── 3장 전용 부품 (최대 3개, 이름은 em3로 시작) ───────── */
ART.em3Magnet=(w,d,h,o)=>{
  const ori=o.ori||"x", flip=o.flip?1:0, lbl=o.lbl!==0, hot=o.hot||0;
  const mN=hot>.85?MAT.off:MAT.bad, mS=hot>.85?MAT.off:MAT.acc;
  const a=flip?mS:mN, b=flip?mN:mS, la=flip?"S":"N", lb=flip?"N":"S";
  let s="";
  if(ori==="z"){
    const hh=h/2;
    s+=cube(0,0,0,w,d,hh,b)+cube(0,0,hh,w,d,hh,a);
    if(lbl){
      const fs=Math.min(20,Math.max(12,Math.min(w,hh)*.62));
      s+=word(lb,"F",w/2,d,hh*.5,fs,"#fff")+word(la,"F",w/2,d,hh*1.5,fs,"#fff");
    }
  }else if(ori==="y"){
    const dd=d/2;
    s+=cube(0,0,0,w,dd,h,a)+cube(0,dd,0,w,dd,h,b);
    if(lbl){
      const fs=Math.min(18,Math.max(11,Math.min(w,dd)*.58));
      s+=word(la,"T",w/2,dd*.5,h,fs,"#fff")+word(lb,"T",w/2,dd*1.5,h,fs,"#fff");
    }
  }else{
    const ww=w/2;
    s+=cube(0,0,0,ww,d,h,a)+cube(ww,0,0,ww,d,h,b);
    s+=line([[ww,0,h],[ww,d,h],[ww,d,0]],"rgba(255,255,255,.45)",1.4);
    if(lbl){
      const fs=Math.min(19,Math.max(11,Math.min(ww,d)*.58));
      s+=word(la,"T",ww*.5,d/2,h,fs,"#fff")+word(lb,"T",ww*1.5,d/2,h,fs,"#fff");
    }
  }
  if(hot>.15&&hot<=.85) s+=onT(2,2,w-4,d-4,h,`rgba(255,120,40,${(hot*.45).toFixed(2)})`);
  return s;
};
SIZE.em3Magnet=[140,46,36];

ART.em3Compass=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-2, cx=w/2, cy=d/2, ang=o.ang||0;
  const dx=Math.cos(ang), dy=Math.sin(ang), L=r*.72, bw=r*.22;
  let s=cyl(cx,cy,0,r,h,MAT.navy)+disc(cx,cy,h,r*.82,"#fbfdff",NOL);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2, c=Math.cos(a), sn=Math.sin(a);
    s+=line([[cx+c*r*.64,cy+sn*r*.64,h],[cx+c*r*.8,cy+sn*r*.8,h]],i===3?"#b4412f":"#8c949f",1.5);
  }
  const nTip=[cx+dx*L,cy+dy*L,h], sTip=[cx-dx*L,cy-dy*L,h];
  const w1=[cx-dy*bw,cy+dx*bw,h], w2=[cx+dy*bw,cy-dx*bw,h];
  s+=pg([w1,nTip,w2],"#c94430",'class="k"')+pg([w1,sTip,w2],"#3b78b8",'class="k"');
  const [px,py]=P(cx,cy,h);
  s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6" style="fill:#24304a"/>`;
  return s;
};
SIZE.em3Compass=[62,62,16];

ART.em3Coil=(w,d,h,o)=>{
  const ori=o.ori||"x", turns=Math.max(3,o.turns||7), core=o.core||0, cur=o.cur??1;
  const sw=o.sw||3.8, col=cur? (o.super?"#4cc0d8":"#e59a28") : "#9ca3af";
  const colBack=cur? (o.super?"#2b7f94":"#b37116") : "#757c87";
  const coreMat=core===2?MAT.white:core===3?MAT.bad:MAT.navy;
  let s="";
  const seg=(pts3,c,width)=>line(pts3,"var(--outline)",width+2.2)+line(pts3,c,width);
  if(ori==="z"){
    const cx=w/2, cy=d/2, R=Math.min(w,d)/2-4, z0=h*.14, z1=h*.86;
    const arc=(z,a0,a1)=>seq(15,k=>{ const t=a0+(a1-a0)*k/14; return [cx+R*Math.cos(t),cy+R*Math.sin(t),z]; });
    for(let i=0;i<turns;i++){ const z=z0+(z1-z0)*i/(turns-1); s+=seg(arc(z,Math.PI*.75,Math.PI*1.75),colBack,sw); }
    if(core) s+=cyl(cx,cy,0,R*.62,h,coreMat);
    for(let i=0;i<turns;i++){ const z=z0+(z1-z0)*i/(turns-1); s+=seg(arc(z,-Math.PI*.25,Math.PI*.75),col,sw); }
  }else{
    const cy=d/2, cz=h/2, R=Math.min(d,h)/2-4, x0=w*.1, x1=w*.9;
    const arc=(x,a0,a1)=>seq(15,k=>{ const t=a0+(a1-a0)*k/14; return [x,cy+R*Math.cos(t),cz+R*Math.sin(t)]; });
    for(let i=0;i<turns;i++){ const x=x0+(x1-x0)*i/(turns-1); s+=seg(arc(x,Math.PI*.75,Math.PI*1.75),colBack,sw); }
    if(core) s+=cube(0,d*.25,h*.25,w,d*.5,h*.5,coreMat);
    for(let i=0;i<turns;i++){ const x=x0+(x1-x0)*i/(turns-1); s+=seg(arc(x,-Math.PI*.25,Math.PI*.75),col,sw); }
  }
  return s;
};
SIZE.em3Coil=[172,72,72];

/* ───────── 1. 막대자석과 지구 ───────── */
const BARMAG=(()=>{
  const LBAR=6; // 자석 길이 6 cm 가정 (자극 쌍 모델)
  const poleForce=d=>1/(d*d)-2/((d+LBAR)*(d+LBAR))+1/((d+2*LBAR)*(d+2*LBAR));
  const fNorm=d=>poleForce(d)/poleForce(2)*10; // 2 cm에서 10 N 기준
  // 2D 자극 쌍(N=+1, S=-1) 자기장 벡터 [Bx, By]
  const fieldAt=(x,y,poles)=>{
    let bx=0, by=0;
    for(const [px,py,q] of poles){
      const dx=x-px, dy=y-py, r2=dx*dx+dy*dy+220;
      const k=q/Math.pow(r2,1.5);
      bx+=k*dx; by+=k*dy;
    }
    return [bx,by];
  };
  const CMP_POS=[
    ["N극 앞",-150,0],
    ["위쪽 가운데",0,-105],
    ["S극 뒤",150,0],
    ["아래쪽 가운데",0,105]
  ];
  const fline=(pts3,tone="acc",arrow=1)=>({p:pts3,tone,arrow,over:1});
  const dipoleArcs=(xc,yc,flip=0)=>{
    const W=[];
    const sx=flip?-1:1;
    for(const sgn of [-1,1]){
      for(const rad of [70,126]){
        const pts3=seq(25,i=>{
          const t=i/24, a=Math.PI*(1-t);
          const x=xc+sx*((-58)*(1-t)+58*t)-sx*Math.sin(a)*16;
          const y=yc+sgn*Math.sin(a)*rad;
          return [x,y,22];
        });
        W.push(fline(pts3,"acc",1));
      }
    }
    W.push(fline([[xc-sx*68,yc,22],[xc-sx*145,yc,22]],"acc",1));
    W.push(fline([[xc+sx*145,yc,22],[xc+sx*68,yc,22]],"acc",1));
    return W;
  };

  return {
    id:"bar",
    title:"막대자석과 지구",
    sub:"자석의 두 극과 자기장 선, 그리고 지구라는 거대한 자석을 살펴봐요.",
    legend:"빨강은 N극, 파랑은 S극과 자기장 선이에요.",
    key:"막대자석 N극 S극 자기장 선 쇳가루 홀극 지구 자기장 나침반 오로라",
    init:()=>({step:0,flip:0,dist:4,pos:1,lines:1,cfg:0,cuts:0,lat:30}),
    enter:S=>{ if(S.step===1&&!S.dist) S.dist=4; },
    goals:[["자석의 N극과 S극",0],["극끼리 밀고 당기는 힘",1],["나침반과 자기장 선",2],["반으로 잘라도 두 극",4],["지구 자석과 오로라",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["극의 개수","2개 (N·S)",0],["가장 센 곳","양쪽 끝",1]];
      if(s===1) return [["작용하는 힘",S.flip?"서로 밀어요":"서로 당겨요",1],["힘의 세기",fNorm(S.dist).toFixed(1)+" N",1]];
      if(s===2) return [["나침반 자리",CMP_POS[S.pos][0],0],["자기장 방향","N극 → S극",1]];
      if(s===3) return [["자석 배치",["하나","다른 극","같은 극"][S.cfg],0],["가운데 자기장",S.cfg===2?"아주 약해요":"세게 이어져요",1]];
      if(s===4) return [["조각 수",[1,2,4][S.cuts]+"개",0],["조각마다 극","N과 S 둘 다",1]];
      if(s===5) return [["위치",S.lat===0?"적도 0°":S.lat>0?`북위 ${S.lat}°`:`남위 ${-S.lat}°`,0],["북쪽 땅속","자석의 S극",1]];
      return [["태양풍 입자","극지방으로 모임",1],["지구 자기장","방패 역할",0]];
    },
    steps:[
      {n:"두 극",k:"개념",h:"자석에는 언제나 두 극이 있어요",legend:EX,
       b:`<p>냉장고에 붙는 자석 끝에는 <b>N극</b>과 <b>S극</b>이 있어요. 매달았을 때 북쪽(North)과 남쪽(South)을 가리키는 데서 붙은 이름이에요.</p><p>자석의 힘은 양쪽 끝에서 가장 세고, 한가운데에서는 거의 붙지 않아요.</p>`,
       r:`빨간 쪽을 N극, 파란 쪽을 S극으로 칠하는 약속을 많이 써요.`,
       scene:()=>{
         const m=part("em3Magnet","mag",0,0,{w:180,d:54,h:42});
         const clips=[
           part("pack","c0",-106,-16,{w:20,d:18,h:14,m:"steel"}),
           part("pack","c1",-104,14,{w:20,d:18,h:14,m:"steel"}),
           part("pack","c2",-84,40,{w:20,d:18,h:14,m:"steel"}),
           part("pack","c3",106,-14,{w:20,d:18,h:14,m:"steel"}),
           part("pack","c4",104,16,{w:20,d:18,h:14,m:"steel"}),
           part("pack","c5",84,40,{w:20,d:18,h:14,m:"steel"})
         ];
         return {B:[m,...clips],L:[{id:"ln",x:-75,y:-34,z:46,dy:-24,text:"N극 (강해요)",tone:"bad"},{id:"lm",x:0,y:42,z:0,dy:26,text:"가운데는 약해요",tone:"mute"},{id:"ls",x:75,y:-34,z:46,dy:-24,text:"S극 (강해요)"}]};
       }},
      {n:"밀고 당김",k:"직접 해보기",h:"같은 극은 밀고 다른 극은 당겨요",legend:"두 막대자석의 자극 사이 거리에 따른 상대 힘 모형이에요.",
       b:`<p>두 자석을 가까이 대면 <b>같은 극끼리는 밀고, 다른 극끼리는 당겨요.</b> 거리가 조금만 멀어져도 힘은 빠르게 약해져요.</p>`,
       c:S=>ctl(picks("오른쪽 자석","flip",["S극-N극 마주봄","S극-S극 마주봄"],S.flip)+range("두 자석 사이 거리","dist",S.dist,2,10,1,S.dist+" cm","가까움","멂"))+`<p>${S.flip?"같은 S극끼리 마주 봐서 서로 밀어내요.":"S극과 N극이 마주 봐서 서로 끌어당겨요."} 힘은 약 <b>${fNorm(S.dist).toFixed(1)} N</b>이에요.</p>`,
       r:`전하가 거리의 제곱에 반비례하는 것과 달리, 자석은 N·S 두 극이 붙어 있어 멀리서 보면 힘이 더 빨리 줄어요.`,
       scene:S=>{
         const gap=16+S.dist*14, cx=gap/2+68;
         const m1=part("em3Magnet","m1",-cx,0,{w:136,d:46,h:36,flip:0}); // 왼쪽 N, 오른쪽 S
         const m2=part("em3Magnet","m2",cx,0,{w:136,d:46,h:36,flip:S.flip}); // flip=0: 왼쪽 N(당김), flip=1: 왼쪽 S(밀림)
         const len=22+Math.min(64,fNorm(S.dist)*6.2), dir=S.flip?-1:1;
         const W=[
           fline([[-cx,0,48],[-cx+dir*len,0,48]],"bad",1),
           fline([[cx,0,48],[cx-dir*len,0,48]],"bad",1)
         ];
         return {B:[m1,m2],W,L:[under(m1,"고정 자석"),under(m2,S.flip?"밀려나요":"끌려와요",{tone:S.flip?"bad":"ok"}),{id:"gap",x:0,y:-40,z:44,dy:-22,text:`거리 ${S.dist} cm · ${fNorm(S.dist).toFixed(1)} N`,tone:"sun"}],V:[[-260,0,0],[260,0,0]]};
       }},
      {n:"자기장 선",k:"직접 해보기",h:"나침반이 가리키는 길을 이어요",legend:"나침반의 빨간 바늘(N극)이 자기장 방향이에요.",
       b:`<p>자석 힘이 미치는 공간이 <b>자기장</b>이에요. 나침반 바늘이 가리키는 길을 이으면 <b>자기장 선</b>이 돼요.</p>`,
       c:S=>ctl(picks("나침반 자리","pos",["N극 앞","위","S극 뒤","아래"],S.pos)+picks("자기장 선","lines",["숨기기","보이기"],S.lines))+`<p>바깥에서 <b>N극 → S극</b>으로 뻗고, 나침반 바늘이 선과 나란히 서요.</p>`,
       r:`자기장 선은 끊기거나 겹치지 않고 자석 속을 지나 닫힌 고리를 이뤄요.`,
       scene:S=>{
         const m=part("em3Magnet","mag",0,0,{w:140,d:46,h:36});
         const [,px,py]=CMP_POS[S.pos];
         const [bx,by]=fieldAt(px,py,[[-56,0,1],[56,0,-1]]);
         const cmp=part("em3Compass","cmp",px,py,{ang:Math.atan2(by,bx)});
         const W=S.lines?dipoleArcs(0,0,0):[];
         return {B:[m,cmp],W,L:[under(m,"막대자석"),above(cmp,"나침반",{tone:"sun",dy:-28})],V:[[-180,-130,0],[180,130,0]]};
       }},
      {n:"쇳가루 모양",k:"직접 해보기",h:"선이 몰린 곳이 자기장이 센 곳이에요",legend:"작은 선분은 각 자리에서 계산한 자기장 방향이에요.",
       b:`<p>자석 위에 종이를 올리고 쇳가루를 뿌리면 가루마다 작은 나침반처럼 줄을 서요. 선이 빽빽한 곳일수록 자기장이 세요.</p>`,
       c:S=>ctl(picks("자석 배치","cfg",["막대자석 하나","다른 극 마주보기","같은 극 마주보기"],S.cfg))+`<p>${["양쪽 끝으로 쇳가루가 빽빽하게 모여요.","마주 본 N극과 S극 사이를 쇳가루가 곧게 이어 줘요.","같은 극끼리 선을 밀어내서 한가운데에 <b>자기장이 0인 빈 자리</b>가 생겨요."][S.cfg]}</p>`,
       r:`눈에 보이지 않는 자기장의 모양과 세기를 한눈에 보여 주는 가장 오래된 실험이에요.`,
       scene:S=>{
         const pad=part("pad","paper",0,0,{w:440,d:250,h:6});
         const B=[pad], W=[], poles=[];
         if(S.cfg===0){
           B.push(part("em3Magnet","m0",0,0,{z:6,w:128,d:40,h:30}));
           poles.push([-50,0,1],[50,0,-1]);
         }else{
           const fl=S.cfg===2?1:0;
           B.push(part("em3Magnet","m1",-120,0,{z:6,w:116,d:38,h:28,flip:0}));
           B.push(part("em3Magnet","m2",120,0,{z:6,w:116,d:38,h:28,flip:fl}));
           poles.push([-164,0,1],[-76,0,-1],[76,0,fl?-1:1],[164,0,fl?1:-1]);
         }
         for(let gx=-180;gx<=180;gx+=36) for(let gy=-96;gy<=96;gy+=32){
           if(S.cfg===0&&Math.abs(gx)<74&&Math.abs(gy)<30) continue;
           if(S.cfg>0&&Math.abs(Math.abs(gx)-120)<66&&Math.abs(gy)<28) continue;
           const [bx,by]=fieldAt(gx,gy,poles), mag=Math.hypot(bx,by);
           if(mag<1e-7) continue;
           const ux=bx/mag*11, uy=by/mag*11;
           W.push({p:[[gx-ux,gy-uy,8],[gx+ux,gy+uy,8]],tone:mag>8e-5?"acc":"solid",over:1});
         }
         const L=S.cfg===2?[{id:"zero",x:0,y:0,z:20,dy:-30,text:"자기장이 상쇄돼요",tone:"sun"}]:
           S.cfg===1?[{id:"join",x:0,y:0,z:20,dy:-30,text:"선이 곧게 이어져요",tone:"ok"}]:
           [under(pad,"종이 위의 쇳가루")];
         return {B,W,L,V:[[-220,-125,0],[220,125,0]]};
       }},
      {n:"자르면",k:"직접 해보기",h:"반으로 잘라도 극은 늘 둘이에요",legend:EX,
       b:`<p>N극만 따로 떼어 낼 수 있을까요? 막대자석을 반으로 잘라 보면 <b>조각마다 새 N극과 S극</b>이 생겨요.</p>`,
       c:S=>ctl(picks("자석 자르기","cuts",["그대로 (1개)","반으로 (2개)","네 조각 (4개)"],S.cuts))+`<p>${["긴 막대자석 하나에 N극과 S극이 있어요.","둘로 잘라도 왼쪽 조각의 잘린 끝은 S극, 오른쪽 조각의 잘린 끝은 N극이 돼요.","네 조각으로 잘라도 마찬가지예요. 자석 속 수많은 작은 자석들이 줄지어 있기 때문이에요."][S.cuts]}</p>`,
       r:`전기에는 +전하와 −전하가 따로 있지만, 자기에는 N극 하나만 있는 홀극이 아직 자연에서 발견되지 않았어요.`,
       scene:S=>{
         const n=[1,2,4][S.cuts], w=n===1?220:n===2?112:62, gap=n===1?0:n===2?42:26;
         const sp=w+gap, x0=-(n-1)*sp/2;
         const B=seq(n,i=>part("em3Magnet","cut"+i,x0+i*sp,0,{w,d:46,h:36,delay:i*40}));
         const L=n===1?[under(B[0],"N극과 S극이 한 쌍")]:[above(B[0],"조각마다 N·S",{tone:"sun"}),under(B[n-1],`작은 자석 ${n}개`)];
         return {B,L,V:[[-210,0,0],[210,0,0]]};
       }},
      {n:"지구 자석",k:"직접 해보기",h:"지구는 거대한 막대자석이에요",legend:"나침반 N극이 북쪽을 가리키니 북쪽 땅속이 자석의 S극이에요.",
       b:`<p>나침반의 빨간 N극은 늘 북쪽을 가리켜요. 다른 극끼리 당기므로, <b>지구의 북쪽 땅속에는 자석의 S극</b>이 들어 있는 셈이에요.</p>`,
       c:S=>ctl(range("서 있는 위도","lat",S.lat,-60,60,30,S.lat===0?"적도 0°":S.lat>0?`북위 ${S.lat}°`:`남위 ${-S.lat}°`,"남반구","북반구"))+`<p>${S.lat===0?"적도에서는 자기장 선이 땅과 거의 나란히 북쪽을 향해요.":S.lat>0?"북반구에서는 자기장이 북쪽을 향하며 땅속으로 비스듬히 들어가요.":"남반구에서는 자기장이 땅에서 비스듬히 나와 북쪽을 향해요."}</p>`,
       r:`지구의 자기장은 약 25~65 μT로 냉장고 자석(약 5 mT)보다 약하지만, 우주 멀리까지 뻗어 지구를 감싸요.`,
       scene:S=>{
         const g=part("globe","earth",-30,0,{w:126,d:126,h:168});
         const m=part("em3Magnet","core",175,0,{w:44,d:44,h:112,ori:"z",flip:1}); // 위가 S극, 아래가 N극
         const W=[];
         for(const sgn of [-1,1]){
           const p=seq(21,i=>{
             const t=-Math.PI/2+Math.PI*i/20;
             return [-30+sgn*(70+58*Math.cos(t)),0,92+86*Math.sin(t)];
           });
           W.push(fline(p,"acc",1));
         }
         const rad=S.lat*Math.PI/180, mx=-30-98*Math.cos(rad), mz=92+76*Math.sin(rad);
         const cmp=part("em3Compass","ecmp",mx,46,{z:Math.max(0,mz-20),w:50,d:50,h:14,ang:-Math.PI/2});
         return {B:[g,cmp,m],W,L:[under(g,"지구 (위가 북쪽)"),above(m,"지구 속 자석 비유",{tone:"sun"}),under(m,"북쪽 = S극"),above(cmp,"나침반 N극 → 북쪽",{tone:"ok",dy:-26})],V:[[-180,0,180],[220,0,0]]};
       }},
      {n:"오로라",k:"개념",h:"극지방 하늘이 빛나는 까닭이에요",legend:"노란 흐름은 태양풍, 초록 고리는 극지방의 오로라예요.",
       b:`<p>태양에서는 전기를 띤 입자들이 쏟아져 나와요. 지구 자기장은 이 입자들을 옆으로 빗겨 가게 막아 주는 <b>거대한 방패</b>예요.</p><p>하지만 자기장 선이 땅으로 모이는 북극과 남극 쪽으로는 입자가 대기 속까지 들어와 공기와 부딪히며 <b>오로라</b>를 만들어요.</p>`,
       r:`전기를 띤 입자가 자기장에서 휘는 힘은 뒤 레슨 ‘움직이는 전하가 받는 힘’에서 직접 계산해요.`,
       scene:()=>{
         const g=part("globe","earth",40,0,{w:136,d:136,h:178});
         const W=[
           {p:[[-260,-50,120],[-120,-50,155],[40,-50,205],[220,-50,180]],tone:"sun",arrow:1,over:1,flow:go2(1.5,"sun",2)},
           {p:[[-260,50,70],[-120,50,35],[40,50,-5],[220,50,10]],tone:"sun",arrow:1,over:1,flow:go2(1.5,"sun",2)},
           {p:[[-240,0,105],[-100,0,135],[10,0,165],[40,0,156]],tone:"bad",arrow:1,over:1,flow:go2(1.6,"bad",2)},
           fline(seq(21,i=>{ const t=-Math.PI/2+Math.PI*i/20; return [40-108*Math.cos(t),0,98+84*Math.sin(t)]; }),"acc",1),
           fline(seq(21,i=>{ const t=-Math.PI/2+Math.PI*i/20; return [40+108*Math.cos(t),0,98+84*Math.sin(t)]; }),"acc",1)
         ];
         const auN={id:"auN",...CYL,x:10,y:-30,z:160,w:60,d:60,h:10,tone:"sun thin"};
         return {B:[g,auN],W,L:[{id:"sw",x:-200,y:0,z:120,dy:-30,text:"태양풍 입자",tone:"sun"},above(auN,"극지방 오로라",{tone:"ok",dy:-26}),under(g,"지구 자기장 방패")],V:[[-260,0,205],[220,0,0]]};
       }}
    ]
  };
})();

/* ───────── 2. 기존 레슨 KEEP["magnet"] 확장 (5단계 → 8단계) ───────── */
{
  const MU0=4*Math.PI*1e-7;
  // 직선 도선 B = μ₀I / (2πr) [μT] (r은 cm)
  const bLine=(I,rcm)=>MU0*I/(2*Math.PI*(rcm/100))*1e6;
  // 원형 고리 중심 B = μ₀I / (2R) [μT] (R은 cm)
  const bLoop=(I,Rcm)=>MU0*I/(2*(Rcm/100))*1e6;
  const ring3=(r,z,dir=1,a0=0,span=2*Math.PI)=>seq(49,i=>{ const a=a0+dir*span*i/48; return [r*Math.cos(a),-r*Math.sin(a),z]; });
  const HID_DIR=[1,-1,0]; // 전선 A: 위로(+z), B: 아래로(-z), C: 전류 없음
  const HID_TXT=["위로 (↑)","아래로 (↓)","전류 없음"];

  more(KEEP["magnet"],{
    init:{mr:4,mi:5,li:2,lr:6,hid:0,guess:-1},
    goals:[["거리와 전류로 자기장 계산",0],["원형 도선 크기와 전류",1],["나침반으로 전류 찾기",2]],
    steps:[
      {n:"거리와 세기",k:"직접 해보기",h:"전선에서 멀어질수록 약해져요",legend:SIM,
       b:`<p>긴 직선 전선에서 거리 r만큼 떨어진 곳의 자기장은 <b>B = μ₀I ÷ 2πr</b>이에요. 전류가 클수록 세고, 거리가 멀수록 반비례해 약해져요.</p>`,
       c:S=>{
         const b=bLine(S.mi,S.mr);
         return ctl(range("전류 I","mi",S.mi,1,10,1,S.mi+" A","1 A","10 A")+range("전선까지 거리 r","mr",S.mr,2,10,1,S.mr+" cm","2 cm","10 cm"))+`<p>μ₀ = 4π×10⁻⁷을 넣으면 2×10⁻⁷ × ${S.mi} ÷ ${(S.mr/100).toFixed(2)} = <b>${b.toFixed(1)} μT</b>예요. ${b>=50?"지구 자기장(약 50 μT)보다 세요.":"지구 자기장(약 50 μT)보다 약해요."}</p>`;
       },
       r:`거리를 두 배로 늘리면 자기장은 절반, 전류를 두 배로 늘리면 자기장은 두 배가 돼요.`,
       hud:S=>[["전류 / 거리",`${S.mi} A / ${S.mr} cm`,0],["자기장 B",bLine(S.mi,S.mr).toFixed(1)+" μT",1]],
       scene:S=>{
         const b=bLine(S.mi,S.mr), rx=26+S.mr*15;
         const wire={id:"w_line",...CYL,x:-12,y:-12,z:0,w:24,d:24,h:210,tone:"dark"};
         const cmp=part("em3Compass","probe",rx,0,{z:0,ang:-Math.PI/2});
         const meter=part("bar","bbar",235,-20,{w:54,d:50,h:Math.max(8,Math.min(185,b*1.7)),m:b>=50?"bad":"acc",grow:1});
         const W=[
           {p:[[0,0,25],[0,0,185]],tone:"sun",arrow:1,over:1},
           {p:ring3(rx,95,1,-Math.PI/4,Math.PI/2),tone:"acc",arrow:1,over:1},
           {p:ring3(rx,95,1,Math.PI/4,Math.PI),tone:"acc",over:0},
           {p:ring3(rx,95,1,5*Math.PI/4,Math.PI/2),tone:"acc",over:1},
           {p:[[14,0,8],[rx-32,0,8]],tone:"mute",arrow:1}
         ];
         return {B:[wire,cmp,meter],W,L:[{id:"wl",x:0,y:0,z:210,dy:-24,text:`I = ${S.mi} A`,tone:"sun"},under(cmp,`r = ${S.mr} cm`),above(meter,`${b.toFixed(1)} μT`,{tone:b>=50?"bad":"sun"})],V:[[-160,0,0],[265,0,200]]};
       }},
      {n:"원형 도선",k:"직접 해보기",h:"고리가 작고 전류가 세면 강해져요",legend:SIM,
       b:`<p>전선을 한 바퀴 둥글게 감은 <b>원형 도선</b> 중심의 자기장은 <b>B = μ₀I ÷ 2R</b>이에요. 전류를 두 배로 올리거나 반지름을 절반으로 줄이면 두 배 세져요.</p>`,
       c:S=>{
         const b=bLoop(S.li,S.lr);
         return ctl(range("전류 I","li",S.li,1,4,1,S.li+" A","1 A","4 A")+range("고리 반지름 R","lr",S.lr,4,12,2,S.lr+" cm","4 cm","12 cm"))+`<p>4π×10⁻⁷ × ${S.li} ÷ ${(S.lr*2/100).toFixed(2)} ≈ <b>${b.toFixed(1)} μT</b>예요.</p>`;
       },
       r:`여러 번 감은 코일은 한 바퀴 값에 감은 수 N을 곱해 B = μ₀NI ÷ 2R로 계산해요.`,
       hud:S=>[["전류 / 반지름",`${S.li} A / ${S.lr} cm`,0],["중심 자기장",bLoop(S.li,S.lr).toFixed(1)+" μT",1]],
       scene:S=>{
         const b=bLoop(S.li,S.lr), R=32+S.lr*10, bh=32+Math.min(145,b*2.1);
         const pad=part("pad","base",0,0,{w:280,d:280,h:6});
         const meter=part("bar","lbar",220,0,{w:54,d:50,h:Math.max(8,Math.min(185,b*2.6)),m:"acc",grow:1});
         const W=[
           {p:ring3(R,48,1,Math.PI/4,Math.PI),tone:"sun thick",over:0},
           {p:ring3(R,48,1,5*Math.PI/4,Math.PI),tone:"sun thick",over:1},
           {p:ring3(R,48,1,-Math.PI/4-.45,.9),tone:"acc",arrow:1,over:1},
           {p:[[0,0,48-bh*.35],[0,0,48+bh]],tone:"acc",arrow:1,over:1},
           {p:[[0,0,48],[R,0,48]],tone:"mute",arrow:1,over:1}
         ];
         return {B:[pad,meter],W,L:[{id:"rl",x:R/2,y:16,z:48,dy:22,text:`R = ${S.lr} cm`,tone:"mute"},{id:"bl",x:0,y:0,z:48+bh,dy:-24,text:`중심 B = ${b.toFixed(1)} μT`,tone:"sun"},under(meter,"자기장 세기")],V:[[-160,-150,0],[250,150,210]]};
       }},
      {n:"전류 찾기",k:"직접 해보기",h:"나침반으로 숨은 전류 방향을 찾아요",legend:"나침반 빨간 바늘(N극)이 가리키는 방향에 오른손을 맞춰 보세요.",
       b:`<p>벽 속에 숨어 있는 전선 둘레에 나침반 네 개를 놓았어요. 바늘이 도는 방향을 보고 <b>전류가 어느 쪽으로 흐르는지</b> 맞혀 보세요.</p>`,
       c:S=>{
         const ans=HID_DIR[S.hid], want=ans===1?0:ans===-1?1:2, ok=S.guess===want;
         return ctl(picks("숨은 전선","hid",["전선 A","전선 B","전선 C"],S.hid)+picks("전류 방향은?","guess",HID_TXT,S.guess))+`<p>${S.guess<0?"나침반 네 개의 빨간 바늘이 이루는 방향을 보고 골라 보세요.":ok?`<b>정답이에요!</b> ${["반시계로 도니 오른손 엄지가 위를 향해요.","시계로 도니 오른손 엄지가 아래를 향해요.","네 나침반이 모두 지구 북쪽을 나란히 가리키니 전류가 없어요."][S.hid]}`:"다시 봐요. 오른손 네 손가락을 빨간 바늘이 도는 쪽으로 감아 보세요."}</p>`;
       },
       r:`실제로 전선을 자르지 않고 전류를 재는 집게 전류계(클램프 미터)도 전선 둘레 자기장을 이용해요.`,
       hud:S=>{
         const ans=HID_DIR[S.hid], want=ans===1?0:ans===-1?1:2;
         return [["관찰한 전선","ABC"[S.hid],0],["결과",S.guess<0?"고르는 중":S.guess===want?"맞았어요!":"다시 확인",1]];
       },
       scene:S=>{
         const dir=HID_DIR[S.hid], want=dir===1?0:dir===-1?1:2, show=S.guess===want;
         const tube={id:"htube",...CYL,x:-24,y:-24,z:0,w:48,d:48,h:175,tone:show?"acc":"dark",face:show?(dir>0?"↑":dir<0?"↓":"0"):"?"};
         // 위에서 보아 반시계(+1): +x에서 -y(-π/2), -y에서 -x(π), -x에서 +y(π/2), +y에서 +x(0)
         const pts4=[[115,0,-Math.PI/2],[0,-115,Math.PI],[-115,0,Math.PI/2],[0,115,0]];
         const cmps=pts4.map(([x,y,a],i)=>part("em3Compass","hc"+i,x,y,{ang:dir===0?-Math.PI/2:dir>0?a:a+Math.PI}));
         const W=show&&dir?[{p:[[0,0,90-75*dir],[0,0,90+75*dir]],tone:"sun",arrow:1,over:1}]:[];
         return {B:[tube,...cmps],W,L:[{id:"hl",x:0,y:0,z:175,dy:-26,text:show?HID_TXT[want]:"숨은 전선 "+"ABC"[S.hid],tone:show?"ok":"sun"},under(cmps[3],"나침반 4개")],V:[[-155,-155,0],[155,155,195]]};
       }}
    ]
  });
}

/* ───────── 3. 움직이는 전하가 받는 힘 (로런츠 힘) ───────── */
const LORENTZ=(()=>{
  const QE=1.60e-19, ME=9.11e-31, AMU=1.66e-27;
  // 입자 질량 분석: 수소(1u), 헬륨(4u), 탄소(12u), v = 2e5 m/s, B = 0.1 T
  const IONS=[["수소 이온 (1 u)",1,"sun"],["헬륨 이온 (4 u)",4,"acc"],["탄소 이온 (12 u)",12,"bad"]];
  const ionR=u=>u*AMU*2e5/(QE*0.1)*100; // cm
  const elR=(v6,bmT)=>ME*(v6*1e6)/(QE*(bmT*1e-3))*1000; // mm
  const f13=(v6,b10)=>QE*(v6*1e6)*(b10/10)*1e13; // ×10⁻¹³ N
  const bArrows=(xs,ys,dir=1,z0=0,z1=120)=>{
    const W=[];
    for(const x of xs) for(const y of ys) W.push({p:[[x,y,dir>0?z0:z1],[x,y,dir>0?z1:z0]],tone:"acc",arrow:1});
    return W;
  };
  return {
    id:"lorentz",
    title:"움직이는 전하가 받는 힘",
    sub:"자기장 속을 달리는 전하가 휘어지는 힘 F = qvB를 계산해요.",
    legend:"노랑은 속도, 파랑은 자기장, 빨강은 로런츠 힘이에요.",
    key:"로런츠 힘 F=qvB 원운동 반지름 질량 분석기 CRT 전자빔 오로라",
    init:()=>({step:0,v1:3,b1:4,qsign:0,ang:90,bdir:0,t:0,ev:3,eb:2,ion:1,tv:2}),
    enter:S=>{ S.t=0; },
    acts:{orbit:(S,dt)=>{ S.t=(S.t+dt*.42)%1; }},
    goals:[["움직일 때만 받는 힘",0],["속도와 수직인 방향",1],["원을 그리는 반지름",2],["질량에 따른 휨",4],["전자빔과 쓰임새",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const f=f13(S.v1,S.b1); return [["속력 / 자기장",`${S.v1}×10⁶ m/s · ${(S.b1/10).toFixed(1)} T`,0],["자기력 F",f===0?"0 N":`${f.toFixed(2)}×10⁻¹³ N`,1]]; }
      if(s===1){ const f=f13(3,5)*Math.sin(S.ang*Math.PI/180); return [["각도 / 부호",`${S.ang}° · ${S.qsign?"음(−)":"양(+)"}`,0],["힘 크기",f<1e-4?"0 N":`${f.toFixed(2)}×10⁻¹³ N`,1]]; }
      if(s===2) return [["자기장",S.bdir?"아래 (−B)":"위 (+B)",0],["도는 방향",S.bdir?"반시계":"시계",1]];
      if(s===3) return [["속력 / 장",`${S.ev}×10⁶ m/s · ${S.eb} mT`,0],["원 반지름 r",elR(S.ev,S.eb).toFixed(1)+" mm",1]];
      if(s===4){ const r=ionR(IONS[S.ion][1]); return [["입자",IONS[S.ion][0],0],["도착 거리 2r",(2*r).toFixed(1)+" cm",1]]; }
      if(s===5) return [["편향 전류",S.tv===0?"0 A":(S.tv>0?"+":"")+S.tv+" A",0],["빔 위치",S.tv===0?"화면 가운데":S.tv>0?"오른쪽":"왼쪽",1]];
      return [["핵심 식","F = qvB",1],["힘의 방향","v와 B에 직각",0]];
    },
    steps:[
      {n:"움직일 때만",k:"직접 해보기",h:"움직이는 전하만 자기력을 받아요",legend:SIM,
       b:`<p>자석 옆에 가만히 놓인 전하는 자기력을 받지 않아요. 전하가 <b>움직일 때</b>만 힘 <b>F = qvB</b>를 받아요.</p>`,
       c:S=>{
         const f=f13(S.v1,S.b1);
         return ctl(range("양성자 속력 v","v1",S.v1,0,5,1,S.v1+"×10⁶ m/s","정지 0","빠름")+range("자기장 B","b1",S.b1,1,5,1,(S.b1/10).toFixed(1)+" T","0.1 T","0.5 T"))+`<p>${S.v1===0?"속력이 0이라 자기력도 <b>0 N</b>이에요. 슬라이더를 밀어 움직여 보세요.":`1.60×10⁻¹⁹ × ${S.v1}×10⁶ × ${(S.b1/10).toFixed(1)} = <b>${f.toFixed(2)}×10⁻¹³ N</b>이에요.`}</p>`;
       },
       r:`전기력은 멈춰 있어도 받지만, 자기력은 속도 v가 0이면 생기지 않아요.`,
       scene:S=>{
         const f=f13(S.v1,S.b1), q={id:"qp",...CYL,x:-24,y:-24,z:48,w:48,d:48,h:36,tone:"sun",face:"+",fs:26};
         const W=bArrows([-120,0,120],[-90,90],1,0,150);
         if(S.v1>0) W.push({p:[[26,0,66],[26+S.v1*30,0,66]],tone:"sun",arrow:1,over:1});
         if(f>0) W.push({p:[[0,26,66],[0,26+f*32,66]],tone:"bad",arrow:1,over:1});
         const L=[above(q,S.v1===0?"정지 → 힘 0":"양성자 (+)",{tone:S.v1===0?"mute":"sun",dy:-28})];
         if(S.v1>0) L.push({id:"vl",x:26+S.v1*30,y:-16,z:66,dy:-22,text:"속도 v",tone:"sun"});
         if(f>0) L.push({id:"fl",x:0,y:26+f*32,z:66,dy:24,text:`힘 F = ${f.toFixed(2)}×10⁻¹³ N`,tone:"bad"});
         return {B:[q],W,L,V:[[-150,-110,0],[200,190,165]]};
       }},
      {n:"수직인 힘",k:"직접 해보기",h:"힘은 늘 속도와 직각이에요",legend:SIM,
       b:`<p><b>로런츠 힘</b>은 속도 방향과 자기장 방향 둘 다에 직각이에요. 자기장과 나란히 날아가면 힘은 0이에요.</p>`,
       c:S=>{
         const rad=S.ang*Math.PI/180, f=f13(3,5)*Math.sin(rad);
         return ctl(picks("전하 부호","qsign",["양전하 (+)","음전하 (−)"],S.qsign)+range("v와 B 사이 각도 θ","ang",S.ang,0,90,15,S.ang+"°","나란함 0°","직각 90°"))+`<p>F = qvB sin ${S.ang}° = <b>${f<1e-4?"0 N":f.toFixed(2)+"×10⁻¹³ N"}</b>. ${S.ang===0?"자기장과 나란해 꺾이지 않아요.":S.qsign?"음전하는 양전하와 <b>반대쪽</b>으로 힘을 받아요.":"속도에 직각이라 빠르기는 그대로고 방향만 꺾여요."}</p>`;
       },
       r:`힘이 이동 방향에 늘 수직이라 자기력은 전하에 일을 하지 않고 속력도 바꾸지 않아요.`,
       scene:S=>{
         const rad=S.ang*Math.PI/180, sgn=S.qsign?-1:1, flen=130*Math.sin(rad);
         const q={id:"q2",...CYL,x:-24,y:-24,z:48,w:48,d:48,h:36,tone:S.qsign?"acc":"sun",face:S.qsign?"−":"+",fs:26};
         const W=[
           ...bArrows([-110,110],[-70,70],1,0,160),
           {p:[[0,0,66],[0,0,170]],tone:"acc",arrow:1,over:1},
           {p:[[0,0,66],[125*Math.sin(rad),0,66+125*Math.cos(rad)]],tone:"sun",arrow:1,over:1}
         ];
         if(flen>4) W.push({p:[[0,0,66],[0,sgn*flen,66]],tone:"bad",arrow:1,over:1});
         const vx=125*Math.sin(rad)+(S.ang>=45?58:22), vz=66+125*Math.cos(rad);
         const vdy=S.qsign&&S.ang>=45?30:(S.qsign&&S.ang===30?-34:-24);
         const fy=sgn>0?Math.max(flen,108):-Math.max(flen,110), fdy=sgn>0?28:(S.ang>=45?-28:14);
         const L=[{id:"bl",x:-110,y:-70,z:160,dy:-24,text:"자기장 B"},{id:"vl",x:vx,y:0,z:vz,dy:vdy,text:`속도 v (${S.ang}°)`,tone:"sun"}];
         if(flen>4) L.push({id:"fl",x:0,y:fy,z:66,dy:fdy,text:S.qsign?"반대 방향 힘 F":"힘 F (직각)",tone:"bad"});
         else L.push({id:"f0",x:0,y:108,z:66,dy:28,text:"힘 F = 0",tone:"mute"});
         return {B:[q],W,L,V:[[-130,-150,0],[160,150,195]]};
       }},
      {n:"원운동",k:"직접 해보기",h:"수직 힘을 계속 받으면 원을 그려요",legend:"노랑은 진행 방향, 빨강은 원 중심으로 당기는 자기력이에요.",
       b:`<p>달리는 전하가 진행 방향에 직각인 힘을 계속 받으면 줄에 매단 공처럼 <b>원운동</b>을 해요. 반지름은 <b>r = mv ÷ qB</b>예요.</p>`,
       c:S=>ctl(picks("자기장 방향","bdir",["위로 (+B)","아래로 (−B)"],S.bdir)+GAP+playBtn("orbit","입자 돌리기",16))+`<p>자기장이 ${S.bdir?"아래쪽이라 반시계":"위쪽이라 시계"} 방향으로 돌아요. 빨간 힘 화살표가 늘 원의 중심을 가리켜요.</p>`,
       r:`지구 자기장에 잡힌 태양풍 입자도 자기장 선 둘레를 빙글빙글 돌며 극지방으로 들어가 오로라를 만들어요.`,
       scene:S=>{
         const d=S.bdir?-1:1, R=108, a=d*2*Math.PI*S.t-Math.PI/2;
         // +B(+z)일 때 (0,-R)에서 +x로 출발하면 시계방향: x=R cos a, y=R sin a (a 증가: -π/2 → 0 → π/2 → π)
         const px=R*Math.cos(a), py=R*Math.sin(a);
         const vx=-d*Math.sin(a)*68, vy=d*Math.cos(a)*68;
         const fx=-Math.cos(a)*58, fy=-Math.sin(a)*58;
         const q={id:"orb",...CYL,x:px-18,y:py-18,z:48,w:36,d:36,h:28,tone:"sun",face:"+",fs:22};
         const circle=seq(49,i=>{ const u=2*Math.PI*i/48; return [R*Math.cos(u),R*Math.sin(u),62]; });
         const W=[
           ...bArrows([-125,0,125],[-110,110],d,0,130),
           {p:circle,tone:"mute",over:1},
           {p:[[px,py,62],[px+vx,py+vy,62]],tone:"sun",arrow:1,over:1},
           {p:[[px,py,62],[px+fx,py+fy,62]],tone:"bad",arrow:1,over:1}
         ];
         return {B:[q],W,L:[{id:"ctr",x:0,y:0,z:62,dy:-22,text:S.bdir?"반시계 원운동":"시계 원운동",tone:"sun"}],V:[[-160,-150,0],[160,150,150]]};
       }},
      {n:"반지름 조절",k:"직접 해보기",h:"빠르면 큰 원, 장이 세면 작은 원",legend:SIM,
       b:`<p>고른 자기장 속으로 전자를 쏘아 봐요. <b>r = mv ÷ qB</b>에 따라 속력이 빠를수록 큰 원, 자기장이 셀수록 작은 원을 그려요.</p>`,
       c:S=>{
         const r=elR(S.ev,S.eb);
         return ctl(range("전자 속력 v","ev",S.ev,1,6,1,S.ev+"×10⁶ m/s","느림","빠름")+range("자기장 B","eb",S.eb,1,5,1,S.eb+" mT","약함","셈"))+`<p>전자의 질량과 전하로 계산하면 반지름 r ≈ <b>${r.toFixed(1)} mm</b>예요. ${r>18?"관성이 커서 천천히 꺾여요.":"자기장이 꽉 잡아 급하게 꺾여요."}</p>`;
       },
       r:`실험실에서 이 원의 반지름을 재면 눈에 보이지 않는 전자의 전하 대 질량 비(e/m)를 구할 수 있어요.`,
       scene:S=>{
         const rmm=elR(S.ev,S.eb), R=Math.max(26,Math.min(118,rmm*3.4));
         const gun=part("chip","egun",-185,R,{z:30,w:66,d:54,h:34,m:"navy",text:"e⁻",fs:18});
         const cx=-95, cy=0;
         const beam=seq(49,i=>{ const u=Math.PI/2-2*Math.PI*i/48; return [cx+R*Math.cos(u),cy+R*Math.sin(u),47]; });
         const W=[
           ...bArrows([-180,-30,120],[-105,105],1,0,115),
           {p:[[-152,R,47],[cx,R,47]],tone:"sun",arrow:1,over:1},
           {p:beam,tone:"sun",over:1,flow:go2(1.4,"sun",3)},
           {p:[[cx,cy,47],[cx+R,cy,47]],tone:"bad",arrow:1,over:1}
         ];
         return {B:[gun],W,L:[under(gun,"전자총"),{id:"rad",x:cx+R+26,y:cy,z:47,dy:-22,text:`r = ${rmm.toFixed(1)} mm`,tone:"bad"}],V:[[-225,-125,0],[150,130,130]]};
       }},
      {n:"질량 나누기",k:"직접 해보기",h:"무거울수록 덜 휘어 멀리 떨어져요",legend:"전하 +e, 속력 2×10⁵ m/s, 자기장 0.1 T로 계산했어요.",
       b:`<p>같은 전하와 같은 속도로 쏘아도 <b>질량이 클수록</b> 원의 반지름이 커요. 반바퀴 돌아 검출기에 닿는 자리를 보면 입자의 무게를 가릴 수 있어요.</p>`,
       c:S=>{
         const [name,u]=IONS[S.ion], r=ionR(u);
         return ctl(picks("입자 고르기","ion",IONS.map(x=>x[0]),S.ion))+`<p>${name}은 반지름 r ≈ ${r.toFixed(1)} cm로 돌아 <b>${(2*r).toFixed(1)} cm</b> 자리에 떨어져요.</p>`;
       },
       r:`이렇게 입자를 질량별로 가르는 장치가 질량 분석기예요. 자세한 쓰임은 분석(analysis) 앱에서 다뤄요.`,
       scene:S=>{
         const src=part("chip","isrc",-170,135,{w:62,d:46,h:32,m:"sun",text:"+",fs:20});
         const det=part("pad","det",25,95,{w:360,d:24,h:36,m:"navy"});
         const Rs=[42,88,162];
         const W=[...bArrows([-110,15,140],[-95,25],1,0,105),{p:[[-170,112,24],[-170,95,24]],tone:"sun",arrow:1,over:1}];
         const B=[src,det], L=[under(src,"입자 발사"),{id:"dl",x:205,y:105,z:36,dy:26,text:"검출기 판",tone:"mute"}];
         IONS.forEach(([nm,u,m],i)=>{
           const R=Rs[i], sel=i===S.ion;
           const arc=seq(37,k=>{ const a=Math.PI*(1-k/36); return [-170+R+R*Math.cos(a),95-R*Math.sin(a),24]; });
           W.push({p:arc,tone:sel?m:"mute",arrow:1,over:1,flow:sel?go2(1.4,m,2):null});
           if(sel) L.push({id:"hit",x:-170+2*R,y:95,z:40,dy:-30,text:`${nm} · ${(2*ionR(u)).toFixed(1)} cm`,tone:m==="bad"?"bad":"sun"});
         });
         return {B,W,L,V:[[-215,-95,0],[225,175,115]]};
       }},
      {n:"옛날 TV",k:"직접 해보기",h:"코일 자기장으로 전자빔을 꺾어요",legend:"편향 코일 전류가 바뀌면 전자빔이 닿는 자리가 옮겨 가요.",
       b:`<p>옛 브라운관(CRT) TV 속에는 전자를 쏘는 총과 <b>편향 코일</b>이 들어 있었어요. 코일 전류를 빠르게 바꾸면 전자빔이 화면을 훑으며 그림을 그려요.</p>`,
       c:S=>ctl(range("편향 코일 전류","tv",S.tv,-3,3,1,S.tv===0?"0 A (가운데)":(S.tv>0?"+":"")+S.tv+" A","왼쪽","오른쪽"))+`<p>${S.tv===0?"자기장이 0이라 전자빔이 곧장 화면 한가운데에 닿아요.":`코일 자기장이 전자빔을 ${S.tv>0?"오른쪽":"왼쪽"}으로 꺾어 점 위치를 옮겼어요.`}</p>`,
       r:`요즘 평면 TV는 전자빔 대신 수많은 작은 화소(LED·OLED)가 제자리에서 빛을 내요.`,
       scene:S=>{
         const gun=part("server","crtg",-265,0,{w:68,d:54,h:66,n:2,m:"navy"});
         const c1=part("em3Coil","cc1",-95,-68,{w:84,d:44,h:44,turns:5,cur:S.tv!==0?1:0});
         const c2=part("em3Coil","cc2",-95,68,{w:84,d:44,h:44,turns:5,cur:S.tv!==0?1:0});
         const scr={id:"scr",x:210,y:-120,z:0,w:18,d:240,h:120,tone:"dark"};
         const ty=S.tv*34;
         const spot={id:"spot",...CYL,x:198,y:ty-12,z:44,w:16,d:24,h:24,tone:"sun"};
         const beam=seq(25,i=>{
           const t=i/24, x=-230+t*434;
           const bend=t<.32?0:Math.pow((t-.32)/.68,1.5)*ty;
           return [x,bend,56];
         });
         const W=[{p:beam,tone:"sun",arrow:1,over:1,flow:go2(1.1,"sun",3)}];
         if(S.tv!==0) W.push({p:[[-95,0,10],[-95,0,115]],tone:"acc",arrow:1,over:1});
         return {B:[gun,c1,c2,scr,spot],W,L:[under(gun,"전자총"),above(c1,"편향 코일",{tone:"sun"}),{id:"sl",x:218,y:120,z:0,dy:26,text:"형광 화면",tone:"mute"}],V:[[-295,-130,0],[245,140,130]]};
       }},
      {n:"쓰임새",k:"개념",h:"전하를 휘게 하는 힘의 쓰임새예요",legend:"같은 원리 F = qvB가 여러 곳에서 쓰여요.",
       b:`<p>전선 속 수많은 전자가 받는 로런츠 힘을 합치면 전선 자체가 밀리는 힘이 돼요. 이 힘으로 코일을 계속 돌리는 기계가 전동기(모터)예요.</p><p>강한 자석으로 입자를 둥글게 가속하는 입자 가속기와, 우주 입자를 막아 주는 지구 자기장도 같은 원리예요.</p>`,
       r:`전동기가 바퀴를 굴리는 법은 전기차(ev) 앱에서, 강한 자석을 쓰는 의료 영상은 의료기기(medical) 앱에서 더 자세히 볼 수 있어요.`,
       scene:()=>{
         const m=part("em3Coil","u1",-215,0,{w:124,d:60,h:60,turns:6,core:1});
         const acc={id:"u2",...CYL,x:-50,y:-50,z:12,w:100,d:100,h:28,tone:"acc"};
         const g=part("globe","u3",215,0,{w:92,d:92,h:122});
         const W=[{p:seq(37,i=>{ const a=2*Math.PI*i/36; return [64*Math.cos(a),64*Math.sin(a),26]; }),tone:"sun",over:1,flow:go2(1.4,"sun",2)}];
         return {B:[m,acc,g],W,L:[above(m,"전동기 (ev 앱)",{tone:"sun"}),under(acc,"입자 가속기"),above(g,"지구 자기장",{tone:"ok"})],V:[[-280,-80,0],[280,80,140]]};
       }}
    ]
  };
})();

/* ───────── 4. 전류끼리 밀고 당겨요 (앙페르 힘) ───────── */
const AMPERE=(()=>{
  const MU0=4*Math.PI*1e-7;
  // 단위 길이당 힘 F/L = μ₀I₁I₂ / (2πd) [μN/m] (d는 cm)
  const fPerM=(i1,i2,dcm)=>MU0*i1*i2/(2*Math.PI*(dcm/100))*1e6;
  const ring3=(cx,r,z,dir=1)=>seq(49,i=>{ const a=dir*2*Math.PI*i/48; return [cx+r*Math.cos(a),-r*Math.sin(a),z]; });
  const twoWires=(d1,d2,gap,flen,showRing=1)=>{
    const w1={id:"aw1",...CYL,x:-gap-11,y:-11,z:0,w:22,d:22,h:200,tone:"dark"};
    const w2={id:"aw2",...CYL,x:gap-11,y:-11,z:0,w:22,d:22,h:200,tone:"dark"};
    const attr=d1===d2, fs=attr?1:-1;
    const W=[
      {p:[[-gap,0,100-78*d1],[-gap,0,100+78*d1]],tone:"sun",arrow:1,over:1},
      {p:[[gap,0,100-78*d2],[gap,0,100+78*d2]],tone:"sun",arrow:1,over:1},
      {p:[[-gap+fs*16,0,100],[-gap+fs*(16+flen),0,100]],tone:"bad",arrow:1,over:1},
      {p:[[gap-fs*16,0,100],[gap-fs*(16+flen),0,100]],tone:"bad",arrow:1,over:1}
    ];
    if(showRing){
      W.push({p:ring3(-gap,gap*2,100,d1).slice(0,25),tone:"acc",over:0});
      W.push({p:ring3(-gap,gap*2,100,d1).slice(24),tone:"acc",arrow:1,over:1});
    }
    return {B:[w1,w2],W};
  };
  return {
    id:"ampere",
    title:"전류끼리 밀고 당겨요",
    sub:"자석 없이도 나란한 두 전선이 자기장을 통해 힘을 주고받아요.",
    legend:"노랑은 전류, 파랑은 자기장, 빨강은 두 전선이 주고받는 힘이에요.",
    key:"앙페르 힘 나란한 도선 전류 1A 정의 스피커 자기 부상",
    init:()=>({step:0,same:0,d1:0,d2:1,ai:5,ad:2,a1:1,sc:0}),
    goals:[["전선끼리 힘을 주고받는 까닭",0],["같은 방향은 당기고 반대는 밀어요",1],["힘 크기 계산하기",3],["1 A의 옛 정의와 쓰임",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["왼쪽 전선","자기장 만듦",0],["오른쪽 전선","자기장 속 힘 받음",1]];
      if(s===1) return [["두 전류",S.same?"둘 다 아래로":"둘 다 위로",0],["힘","서로 당겨요",1]];
      if(s===2){ const same=S.d1===S.d2; return [["방향",same?"같은 방향":"반대 방향",0],["힘",same?"서로 당겨요":"서로 밀어요",1]]; }
      if(s===3){ const f=fPerM(S.ai,S.ai,S.ad); return [["전류 / 거리",`${S.ai} A / ${S.ad} cm`,0],["1 m당 힘",f>=1000?(f/1000).toFixed(2)+" mN/m":f.toFixed(0)+" μN/m",1]]; }
      if(s===4){ const f=0.2*S.a1*S.a1; return [["전류 (1 m 간격)",S.a1+" A",0],["1 m당 힘",f.toFixed(1)+" μN/m",1]]; }
      if(s===5){ const i=S.sc?500:10, f=fPerM(i,i,0.4); return [["전류",i+" A",0],["밀어내는 힘",f>=1e6?(f/1e6).toFixed(1)+" N/m":(f/1000).toFixed(1)+" mN/m",1]]; }
      return [["코일끼리","큰 힘으로 밀거나 당김",1],["응용","자기 부상",0]];
    },
    steps:[
      {n:"나란한 전선",k:"개념",h:"전선 하나가 옆 전선에 장을 만들어요",legend:"왼쪽 전선의 파란 자기장이 오른쪽 전선을 지나가요.",
       b:`<p>전류가 흐르는 전선은 둘레에 자기장을 만들어요. 그 옆에 나란한 전선을 하나 더 두면, 두 번째 전선은 첫 번째 전선의 자기장 속에 놓여요.</p><p>그래서 자석 없이도 전선끼리 서로 힘을 주고받아요.</p>`,
       r:`1820년 프랑스 물리학자 앙페르가 이 현상을 밝혀내어 앙페르 힘이라고도 불러요.`,
       scene:()=>{
         const {B,W}=twoWires(1,1,92,42,1);
         return {B,W,L:[{id:"w1l",x:-92,y:0,z:202,dy:-22,text:"전선 1 (장 생성)",tone:"sun"},{id:"w2l",x:92,y:0,z:202,dy:-22,text:"전선 2 (힘 받음)",tone:"bad"},{id:"bl",x:-60,y:155,z:60,dy:24,text:"전선 1의 자기장"}],V:[[-170,-190,0],[170,190,215]]};
       }},
      {n:"같은 방향",k:"직접 해보기",h:"같은 쪽으로 흐르면 서로 당겨요",legend:EX,
       b:`<p>두 전선에 전류가 <b>같은 방향</b>으로 흐를 때 오른손 법칙을 써 보세요. 왼쪽 전선의 자기장이 오른쪽 전선을 안쪽으로 밀어 서로 당겨요.</p>`,
       c:S=>ctl(picks("두 전류 방향","same",["둘 다 위로 (↑ ↑)","둘 다 아래로 (↓ ↓)"],S.same))+`<p>${S.same?"둘 다 아래로 뒤집어도 자기장과 전류가 함께 뒤집혀 힘은 여전히 <b>안쪽(당김)</b>이에요.":"둘 다 위로 흐르면 두 전선이 서로 끌어당겨요."}</p>`,
       r:`전하는 같은 부호끼리 밀지만, 전류는 같은 방향끼리 당겨요. 방향이 반대가 되지 않게 주의해요.`,
       scene:S=>{
         const d=S.same?-1:1, {B,W}=twoWires(d,d,74,46,0);
         return {B,W,L:[{id:"l1",x:-74,y:0,z:202,dy:-22,text:S.same?"아래로 ↓":"위로 ↑",tone:"sun"},{id:"l2",x:74,y:0,z:202,dy:-22,text:S.same?"아래로 ↓":"위로 ↑",tone:"sun"},{id:"at",x:0,y:60,z:0,dy:26,text:"서로 끌어당겨요",tone:"ok"}],V:[[-140,-80,0],[140,80,215]]};
       }},
      {n:"방향 고르기",k:"직접 해보기",h:"반대 방향이면 서로 밀어내요",legend:EX,
       b:`<p>두 전선의 전류 방향을 따로 골라 보세요. 방향이 <b>반대</b>가 되면 오른손 힘의 방향이 바깥쪽을 향해 서로 밀어내요.</p>`,
       c:S=>{
         const same=S.d1===S.d2;
         return ctl(picks("왼쪽 전류 I₁","d1",["위로 ↑","아래로 ↓"],S.d1)+picks("오른쪽 전류 I₂","d2",["위로 ↑","아래로 ↓"],S.d2))+`<p>${same?"방향이 같아서 두 전선이 <b>서로 당겨요.</b>":"방향이 반대라서 두 전선이 <b>서로 밀어내요.</b>"}</p>`;
       },
       r:`한쪽 전류만 뒤집으면 힘의 방향이 바뀌고, 둘 다 뒤집으면 원래대로 돌아와요.`,
       scene:S=>{
         const d1=S.d1?-1:1, d2=S.d2?-1:1, same=d1===d2, gap=same?72:118;
         const {B,W}=twoWires(d1,d2,gap,52,0);
         return {B,W,L:[{id:"l1",x:-gap,y:0,z:202,dy:-22,text:d1>0?"I₁ ↑":"I₁ ↓",tone:"sun"},{id:"l2",x:gap,y:0,z:202,dy:-22,text:d2>0?"I₂ ↑":"I₂ ↓",tone:"sun"},{id:"res",x:0,y:65,z:0,dy:26,text:same?"같은 방향 → 당김":"반대 방향 → 밀림",tone:same?"ok":"bad"}],V:[[-185,-80,0],[185,80,215]]};
       }},
      {n:"힘 계산",k:"직접 해보기",h:"길이 1 m당 힘은 F/L = μ₀I₁I₂ ÷ 2πd",legend:SIM,
       b:`<p>전선 1의 자기장 <b>B = μ₀I₁ ÷ 2πd</b>에 전선 2가 받는 힘 <b>F = I₂LB</b>를 곱하면 <b>F/L = μ₀I₁I₂ ÷ 2πd</b>가 돼요.</p>`,
       c:S=>{
         const f=fPerM(S.ai,S.ai,S.ad);
         return ctl(range("두 전선의 전류 (I₁ = I₂)","ai",S.ai,1,10,1,S.ai+" A","1 A","10 A")+range("전선 사이 거리 d","ad",S.ad,1,5,1,S.ad+" cm","1 cm","5 cm"))+`<p>2×10⁻⁷ × ${S.ai} × ${S.ai} ÷ ${(S.ad/100).toFixed(2)} = <b>${f>=1000?(f/1000).toFixed(2)+" mN/m":f.toFixed(0)+" μN/m"}</b>예요.</p>`;
       },
       r:`두 전류를 모두 두 배로 올리면 힘은 네 배로 뛰고, 거리를 두 배로 벌리면 힘은 절반이 돼요.`,
       scene:S=>{
         const f=fPerM(S.ai,S.ai,S.ad), gap=44+S.ad*16, flen=Math.max(18,Math.min(68,Math.sqrt(f)*1.4));
         const {B,W}=twoWires(1,1,gap,flen,0);
         const bar=part("bar","fbar",225,0,{w:52,d:50,h:Math.max(8,Math.min(180,f/12)),m:"bad",grow:1});
         W.push({p:[[-gap,0,12],[gap,0,12]],tone:"mute",arrow:1});
         return {B:[...B,bar],W,L:[{id:"dl",x:0,y:28,z:12,dy:24,text:`d = ${S.ad} cm`,tone:"mute"},above(bar,f>=1000?(f/1000).toFixed(2)+" mN/m":f.toFixed(0)+" μN/m",{tone:"bad"})],V:[[-155,-60,0],[260,60,210]]};
       }},
      {n:"1 A 이야기",k:"직접 해보기",h:"1 암페어를 이 힘으로 정했었어요",legend:SIM,
       b:`<p>오랫동안 <b>1 A</b>는 “진공에서 1 m 떨어진 긴 두 전선에 같은 전류를 흘려 길이 1 m당 <b>2×10⁻⁷ N(0.2 μN)</b>의 힘이 생길 때의 전류”로 정의했어요.</p>`,
       c:S=>{
         const f=0.2*S.a1*S.a1;
         return ctl(range("두 전선의 전류","a1",S.a1,1,5,1,S.a1+" A","1 A","5 A"))+`<p>간격 1 m에서 1 m당 힘은 0.2 × ${S.a1}² = <b>${f.toFixed(1)} μN/m</b>예요. ${S.a1===1?"바로 이 0.2 μN/m가 1 A의 기준이었어요.":"전류가 커지면 힘은 제곱으로 늘어나요."}</p>`;
       },
       r:`2019년부터는 기본 전하량 e = 1.602176634×10⁻¹⁹ C을 고정해 1초에 흐르는 전하 수로 1 A를 정해요.`,
       scene:S=>{
         const f=0.2*S.a1*S.a1, {B,W}=twoWires(1,1,135,20+S.a1*9,0);
         const bar=part("bar","a1b",0,115,{w:64,d:44,h:Math.max(10,f*28),m:"sun",grow:1});
         W.push({p:[[-122,0,18],[122,0,18]],tone:"solid",arrow:1});
         return {B:[...B,bar],W,L:[{id:"m1",x:0,y:-18,z:18,dy:-20,text:"간격 1 m",tone:"mute"},above(bar,`${f.toFixed(1)} μN/m`,{tone:"sun"})],V:[[-170,-60,0],[170,150,210]]};
       }},
      {n:"전선과 스피커",k:"직접 해보기",h:"생활 속 전선에도 이 힘이 숨어 있어요",legend:"두 가닥 간격 4 mm인 전원 코드를 가정해 계산했어요.",
       b:`<p>가전제품 전원 코드 속에는 전류가 오가는 두 가닥이 나란히 붙어 있어요. 반대 방향이라 서로 밀지만, 평소 전류에서는 힘이 아주 작아요.</p>`,
       c:S=>{
         const i=S.sc?500:10, f=fPerM(i,i,0.4);
         return ctl(picks("전원 코드 상태","sc",["평소 사용 (10 A)","순간 합선 (500 A)"],S.sc))+`<p>${S.sc?`500 A가 흐르면 1 m당 <b>${(f/1e6).toFixed(1)} N</b>(약 1.3 kg 무게)으로 강하게 밀쳐 차단기가 바로 끊어야 해요.`:`10 A에서는 1 m당 <b>${(f/1000).toFixed(1)} mN</b>(종이 한 장 무게보다 작음)이라 전혀 느껴지지 않아요.`}</p>`;
       },
       r:`전류가 자기장에서 받는 힘으로 진동판을 울려 소리를 내는 평범한 장치가 바로 스피커예요.`,
       scene:S=>{
         const gap=S.sc?88:44, flen=S.sc?72:18;
         const {B,W}=twoWires(1,-1,gap,flen,0);
         const br=part("breaker","cb",225,0,{open:S.sc?1:0});
         return {B:[...B,br],W,L:[{id:"cd",x:0,y:65,z:0,dy:26,text:S.sc?"강하게 밀쳐요!":"힘이 아주 작아요",tone:S.sc?"bad":"ok"},under(br,S.sc?"차단기 작동":"정상")],V:[[-175,-60,0],[275,90,210]]};
       }},
      {n:"자기 부상",k:"개념",h:"밀어내는 힘으로 띄울 수도 있어요",legend:"같은 극이나 반대 전류 코일이 서로 밀어 올려요.",
       b:`<p>전선 한 가닥의 힘은 작지만, 전선을 여러 번 감은 <b>코일 두 개</b>를 마주 세우면 훨씬 큰 힘을 낼 수 있어요.</p><p>강한 전자석끼리 밀어내거나 당기는 힘을 정밀하게 조절하면 무거운 물체도 공중에 띄울 수 있어요.</p>`,
       r:`이렇게 자석의 힘으로 바퀴 없이 선로 위로 떠서 달리는 열차가 자기 부상 열차예요.`,
       scene:()=>{
         const track=part("pad","trk",0,0,{w:320,d:130,h:12});
         const cBot=part("em3Coil","cbot",0,0,{z:12,w:170,d:62,h:44,turns:7,core:1});
         const train=part("em3Coil","ctop",0,0,{z:108,w:170,d:62,h:46,turns:7,core:1});
         const W=[
           {p:[[-50,0,58],[-50,0,104]],tone:"bad",arrow:1,over:1},
           {p:[[50,0,58],[50,0,104]],tone:"bad",arrow:1,over:1}
         ];
         return {B:[track,cBot,train],W,L:[above(train,"떠 있는 차체 코일",{tone:"sun"}),{id:"gap",x:120,y:0,z:82,dy:0,text:"밀어내는 자기력",tone:"bad"},under(track,"선로 코일")],V:[[-180,-80,0],[180,80,175]]};
       }}
    ]
  };
})();

/* ───────── 5. 코일과 전자석 ───────── */
const SOLENOID=(()=>{
  const MU0=4*Math.PI*1e-7;
  const bSol=(n,I)=>MU0*n*I*1e3; // mT
  const bSat=I=>I===0?0:1.8*Math.tanh(I/2.2)+0.002*I; // T (연철 포화 모형 ~1.8 T)
  const JOBS=[
    ["고철 들기",0,"연철심은 세고 끄면 바로 놓아요."],
    ["고른 장 실험",1,"공기 코일은 고르고 예측하기 쉬워요."],
    ["3 T MRI",2,"초전도 코일은 열 없이 3 T를 넘겨요."]
  ];
  const OPTS=["연철심 전자석","빈 공기 코일","초전도 코일"];
  return {
    id:"solenoid",
    title:"코일과 전자석",
    sub:"긴 코일 속의 고른 자기장과 철심을 넣은 전자석의 한계를 살펴봐요.",
    legend:"노랑은 코일, 파랑은 자기장, 빨강은 힘이나 열이에요.",
    key:"솔레노이드 코일 B=μ₀nI 전자석 철심 크레인 초인종 자기 포화 초전도",
    init:()=>({step:0,sn:1000,si:2,matk:0,dev:0,sw:0,tn:800,ti:2,satI:2,job:0,ans:-1}),
    goals:[["코일 속 고른 자기장",0],["공식 B = μ₀nI 계산",1],["철심의 증폭과 쓰임",2],["전류와 열의 균형",4],["철심 포화와 전자석 고르기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["코일 안쪽","고른 자기장",1],["겉모습","막대자석과 같음",0]];
      if(s===1) return [["감은 수 / 전류",`${num(S.sn)}/m · ${S.si} A`,0],["안쪽 자기장",bSol(S.sn,S.si).toFixed(2)+" mT",1]];
      if(s===2) return [["속 재료",["공기","알루미늄","연철심"][S.matk],0],["자기장",S.matk===2?"약 1,000 mT (1.0 T)":"약 1.0 mT",1]];
      if(s===3) return [["장치",S.dev?"초인종":"크레인",0],["전자석",S.sw?"켜짐 (당김)":"꺼짐 (풀림)",1]];
      if(s===4){ const b=bSol(S.tn,S.ti), p=S.ti*S.ti*(S.tn/400); return [["자기장 B",b.toFixed(2)+" mT",1],["발열 P",p.toFixed(0)+" W",p>35?1:0]]; }
      if(s===5) return [["전류 I",S.satI+" A",0],["철심 자기장",bSat(S.satI).toFixed(2)+" T",1]];
      return [["상황",JOBS[S.job][0],0],["판정",S.ans<0?"고르는 중":S.ans===JOBS[S.job][1]?"딱 맞아요!":"다시 골라 봐요",1]];
    },
    steps:[
      {n:"고른 자기장",k:"개념",h:"긴 코일 속은 자기장이 고르게 뻗어요",legend:"파란 화살표가 안쪽에서 나란히 뻗어요.",
       b:`<p>전선을 용수철처럼 길게 감은 통을 <b>솔레노이드(코일)</b>라고 해요. 고리마다 만든 자기장이 안쪽에서는 한쪽으로 모이고, 바깥에서는 서로 엇갈려 약해져요.</p><p>그래서 코일 안은 어디나 세기와 방향이 거의 같은 <b>고른 자기장</b>이 돼요.</p>`,
       r:`멀리서 보면 막대자석과 똑같이 한쪽 끝이 N극, 반대쪽 끝이 S극이 돼요.`,
       scene:()=>{
         const coil=part("em3Coil","sol",0,0,{w:210,d:80,h:80,turns:9,core:0});
         const cOut=part("em3Compass","co",0,-105,{ang:Math.PI});
         const W=[
           {p:[[-160,0,40],[165,0,40]],tone:"acc",arrow:1,over:1},
           {p:[[-145,-14,40],[150,-14,40]],tone:"acc",arrow:1,over:1},
           {p:[[-145,14,40],[150,14,40]],tone:"acc",arrow:1,over:1},
           {p:seq(25,i=>{ const t=i/24, a=Math.PI*t; return [115-230*t,-40-Math.sin(a)*85,40]; }),tone:"mute",arrow:1}
         ];
         return {B:[coil,cOut],W,L:[{id:"sl",x:-155,y:0,z:72,dy:-24,text:"S극 쪽",tone:"mute"},{id:"nl",x:155,y:0,z:72,dy:-24,text:"N극 쪽",tone:"bad"},under(coil,"안쪽은 고른 자기장",{tone:"sun"}),above(cOut,"바깥은 약하고 반대",{tone:"mute"})],V:[[-180,-140,0],[180,80,100]]};
       }},
      {n:"세기 계산",k:"직접 해보기",h:"공기 코일 속은 B = μ₀nI예요",legend:SIM,
       b:`<p>긴 코일 안의 자기장은 <b>B = μ₀nI</b>예요. 여기서 <b>n</b>은 전체 감은 수가 아니라 <b>길이 1 m당 감은 수</b>예요.</p>`,
       c:S=>{
         const b=bSol(S.sn,S.si);
         return ctl(range("1 m당 감은 수 n","sn",S.sn,500,2500,500,num(S.sn)+"회/m","성글게","빽빽하게")+range("전류 I","si",S.si,1,5,1,S.si+" A","1 A","5 A"))+`<p>4π×10⁻⁷ × ${num(S.sn)} × ${S.si} = <b>${b.toFixed(2)} mT</b>예요.</p>`;
       },
       r:`코일 길이를 두 배로 늘리면서 감은 수도 두 배로 늘리면 n이 같아서 안쪽 자기장도 그대로예요.`,
       scene:S=>{
         const b=bSol(S.sn,S.si), turns=Math.round(3+S.sn/250);
         const coil=part("em3Coil","sol",-65,0,{w:196,d:76,h:76,turns,core:0});
         const bar=part("bar","sb",195,0,{w:56,d:50,h:Math.max(8,Math.min(180,b*11)),m:"acc",grow:1});
         const W=[{p:[[-195,0,38],[68,0,38]],tone:"acc",arrow:1,over:1,flow:go2(Math.max(.5,2.2-S.si*.3),"acc",Math.min(4,S.si))}];
         return {B:[coil,bar],W,L:[under(coil,`${num(S.sn)}회/m · ${S.si} A`),above(bar,`${b.toFixed(2)} mT`,{tone:"sun"})],V:[[-210,-60,0],[240,60,195]]};
       }},
      {n:"철심의 힘",k:"직접 해보기",h:"철심을 넣으면 수백~수천 배 세져요",legend:"빈 코일 1.0 mT에 비투자율 약 1,000인 연철심을 넣은 예시예요.",
       b:`<p>빈 코일 속에 <b>연철심</b>을 넣으면 철 속의 작은 자석들이 한꺼번에 정렬돼요. 그래서 자기장이 수백~수천 배나 강해져요.</p>`,
       c:S=>ctl(picks("코일 속 재료","matk",["빈 공기 (×1)","알루미늄 (×1)","연철심 (×1,000)"],S.matk))+`<p>${["공기만 있을 때는 약 <b>1.0 mT</b>로 약해요.","알루미늄은 자화가 거의 안 되어 공기와 비슷하게 약 <b>1.0 mT</b>예요.","연철심을 넣으면 약 <b>1,000 mT(1.0 T)</b>까지 뛰어올라 무거운 쇠도 들어 올려요."][S.matk]}</p>`,
       r:`전류를 끄면 연철심의 자성도 금세 사라져요. 필요할 때만 켜는 자석이 바로 전자석이에요.`,
       scene:S=>{
         const core=S.matk===0?0:S.matk===1?2:1;
         const coil=part("em3Coil","sol",-70,0,{w:190,d:76,h:76,turns:8,core});
         const clips=S.matk===2?seq(4,i=>part("pack","cl"+i,58+(i%2)*28,-22+Math.floor(i/2)*38,{z:12,w:24,d:22,h:18,m:"steel",delay:i*40})):[part("pack","cl0",95,0,{w:24,d:22,h:18,m:"steel"})];
         const bar=part("bar","mb",215,0,{w:56,d:50,h:S.matk===2?175:16,m:S.matk===2?"bad":"acc",grow:1});
         return {B:[coil,...clips,bar],L:[under(coil,["빈 공기 코일","알루미늄 심","연철심 전자석"][S.matk],{tone:S.matk===2?"sun":"mute"}),above(bar,S.matk===2?"1,000 mT (1.0 T)":"1.0 mT",{tone:S.matk===2?"bad":"mute"})],V:[[-190,-60,0],[255,60,195]]};
       }},
      {n:"크레인과 초인종",k:"직접 해보기",h:"전류를 켜고 끄며 일해요",legend:EX,
       b:`<p>전자석의 가장 큰 장점은 <b>스위치로 켜고 끌 수 있다</b>는 점이에요. 영구자석은 붙은 쇠를 떼기 어렵지만 전자석은 전류만 끊으면 바로 놓아요.</p>`,
       c:S=>ctl(picks("장치 고르기","dev",["고철 크레인","옛날 초인종"],S.dev)+picks("전류 스위치","sw",["끄기 (0 A)","켜기 (전류 흐름)"],S.sw))+`<p>${S.dev?(S.sw?"전자석이 쇠망치를 당겨 종을 <b>땡!</b> 치는 순간 접점이 떨어져 다시 돌아와요.":"스위치가 열려 쇠망치가 제자리에 쉬고 있어요."):(S.sw?"전자석이 켜져 무거운 고철 덩어리를 단단히 들어 올렸어요.":"전류를 끊자 자성이 사라져 고철이 원하는 자리에 툭 떨어져요.")}</p>`,
       r:`문 자동 잠금장치와 계전기(릴레이) 스위치도 같은 전자석 원리로 움직여요.`,
       scene:S=>{
         if(S.dev===0){
           const pad=part("pad","yard",0,0,{w:240,d:150,h:8});
           const crane=part("em3Coil","crn",0,0,{z:112,w:88,d:88,h:76,ori:"z",turns:6,core:1,cur:S.sw});
           const scrap=part("pack","scp",0,0,{z:S.sw?72:8,w:76,d:64,h:38,m:"steel",text:"고철",fs:16});
           const W=[{p:[[0,0,188],[0,0,225]],tone:"solid"}];
           if(S.sw) W.push({p:[[0,0,110],[0,0,148]],tone:"bad",arrow:1,over:1});
           return {B:[pad,scrap,crane],W,L:[above(crane,S.sw?"전류 ON (당김)":"전류 OFF",{tone:S.sw?"sun":"mute"}),under(pad,S.sw?"공중으로 들어 올림":"바닥에 내려놓음",{tone:S.sw?"ok":"mute"})],V:[[-130,-90,0],[130,90,235]]};
         }
         const coil=part("em3Coil","bcoil",-115,0,{w:126,d:64,h:64,turns:6,core:1,cur:S.sw});
         const bell={id:"bell",...CYL,x:105,y:-44,z:0,w:88,d:88,h:52,tone:"sun",face:"종",fs:20};
         const arm=part("pack","arm",S.sw?88:18,0,{z:18,w:24,d:24,h:28,m:"bad"});
         const W=[{p:[[-20,-60,32],[S.sw?88:18,0,32]],tone:"solid thick",over:1}];
         if(S.sw) W.push({p:[[196,-20,40],[225,-34,54]],tone:"sun",over:1},{p:[[196,20,40],[225,34,54]],tone:"sun",over:1});
         return {B:[coil,arm,bell],W,L:[under(coil,S.sw?"전자석 ON":"전자석 OFF"),above(bell,S.sw?"땡! 울려요":"조용해요",{tone:S.sw?"sun":"mute"})],V:[[-200,-80,0],[240,80,100]]};
       }},
      {n:"세기와 열",k:"직접 해보기",h:"감은 수와 전류를 함께 조절해요",legend:"전선 저항을 n에 비례한다고 두고 발열 P = I²R을 계산했어요.",
       b:`<p>전류만 올리면 <b>열(I²R)이 제곱으로</b> 늘어요. 감은 수를 늘리면 적은 전류로 같은 자기장을 얻어요.</p>`,
       c:S=>{
         const b=bSol(S.tn,S.ti), p=S.ti*S.ti*(S.tn/400);
         return ctl(range("1 m당 감은 수 n","tn",S.tn,400,2000,400,num(S.tn)+"회/m","적게","많이")+range("전류 I","ti",S.ti,1,6,1,S.ti+" A","1 A","6 A"))+`<p>자기장 <b>${b.toFixed(2)} mT</b>, 열 <b>${p.toFixed(0)} W</b>예요. ${p>45?"전류가 커서 과열돼요!":"n을 늘리고 I를 줄여 봐요."}</p>`;
       },
       r:`저항이 0인 초전도 코일은 열 없이 센 장을 만들어요. MRI는 의료기기(medical) 앱에서 다뤄요.`,
       scene:S=>{
         const b=bSol(S.tn,S.ti), p=S.ti*S.ti*(S.tn/400);
         const coil=part("em3Coil","hcoil",-130,0,{w:176,d:74,h:74,turns:Math.round(3+S.tn/250),core:0});
         const bBar=part("bar","bb",95,0,{w:54,d:50,h:Math.max(8,Math.min(175,b*11)),m:"acc",grow:1});
         const pBar=part("bar","pb",215,0,{w:54,d:50,h:Math.max(8,Math.min(175,p*1.4)),m:p>45?"bad":"sun",grow:1});
         return {B:[coil,bBar,pBar],L:[under(coil,p>45?"과열 주의!":"구리 코일",{tone:p>45?"bad":"mute"}),above(bBar,`자기장 ${b.toFixed(1)} mT`),under(pBar,`열 ${p.toFixed(0)} W`,{tone:p>45?"bad":"sun"})],V:[[-230,-60,0],[260,60,195]]};
       }},
      {n:"철심 포화",k:"직접 해보기",h:"철심에도 한계가 있어요",legend:"연철심이 약 1.8 T 부근에서 포화되는 모형이에요.",
       b:`<p>철심 속 작은 자석들이 거의 다 한쪽으로 정렬되고 나면, 전류를 더 올려도 자기장이 크게 늘지 않아요. 이 한계를 <b>자기 포화</b>라고 해요.</p>`,
       c:S=>{
         const b=bSat(S.satI);
         return ctl(range("코일 전류 I","satI",S.satI,0,10,1,S.satI+" A","0 A","10 A"))+`<p>${S.satI===0?"전류가 0이라 자기장도 0 T예요.":S.satI<=3?`아직 정렬할 자석이 남아 전류를 올린 만큼 <b>${b.toFixed(2)} T</b>까지 쑥쑥 올라가요.`:`<b>${b.toFixed(2)} T</b> 부근에서 거의 평평해졌어요. 철심이 이미 포화됐어요.`}</p>`;
       },
       r:`보통 연철은 약 1.6~2 T에서 포화돼요. 그보다 센 자기장이 필요하면 철심 없이 초전도 코일을 써요.`,
       scene:S=>{
         const vals=seq(10,i=>bSat(i+1));
         const B=chart(vals,{sp:46,w:34,d:56,unit:90,id:"st",tone:i=>i+1===S.satI?"sun":i>=4?"bad":"acc"});
         const curBar=S.satI>0?B[S.satI-1]:B[0];
         return {B,L:[above(curBar,S.satI?`${S.satI} A → ${bSat(S.satI).toFixed(2)} T`:"0 A → 0 T",{tone:"sun"}),{id:"pl",x:140,y:58,z:0,dy:26,text:"약 1.8 T에서 포화",tone:"bad"}],V:[[-240,-50,0],[240,80,190]]};
       }},
      {n:"전자석 고르기",k:"직접 해보기",h:"상황에 맞는 전자석을 골라요",legend:EX,
       b:`<p>상황에 맞는 코일을 골라 봐요. 힘·포화·열을 함께 생각해요.</p>`,
       c:S=>{
         const [name,want,why]=JOBS[S.job], ok=S.ans===want;
         return ctl(picks("어디에 쓰나요?","job",JOBS.map(j=>j[0]),S.job)+picks("고른 코일","ans",OPTS,S.ans))+`<p>${S.ans<0?"알맞은 코일을 눌러 보세요.":ok?`<b>딱 맞아요!</b> ${why}`:"포화 한계와 켰다 끄는 성질을 떠올려 봐요."}</p>`;
       },
       r:`필요한 자기장 세기와 켜고 끄는 조건에 따라 코일이 달라져요.`,
       scene:S=>{
         const want=JOBS[S.job][1], ok=S.ans===want;
         const c0=part("em3Coil","j0",-210,0,{w:136,d:62,h:62,turns:7,core:1,hit:["ans",0]});
         const c1=part("em3Coil","j1",0,0,{w:136,d:62,h:62,turns:7,core:0,hit:["ans",1]});
         const c2=part("em3Coil","j2",210,0,{w:136,d:62,h:62,turns:9,core:0,super:1,hit:["ans",2]});
         const all=[c0,c1,c2];
         return {B:all,L:all.map((b,i)=>above(b,OPTS[i],{tone:S.ans===i?(ok?"ok":"bad"):"mute"})),V:[[-290,-60,0],[290,60,115]]};
       }}
    ]
  };
})();

/* ───────── 6. 자석이 되는 물질 (강자성체) ───────── */
const FERRO=(()=>{
  const BASE_ANG=[.4,2.6,-1.9,1.3,3.0,-.8,2.1,-2.5,.9];
  const domAng=(i,ext)=>{
    const k=ext/4; // 0: 제멋대로, 1: 모두 +x(0 rad) 정렬
    return BASE_ANG[i]*(1-k);
  };
  const domMag=ext=>Math.round(Math.abs(BASE_ANG.reduce((a,_,i)=>a+Math.cos(domAng(i,ext)),0))/BASE_ANG.length*100);
  const OBJS=[
    ["철 못",1,"강자성체예요. 자기 구역이 바로 정렬돼 자석에 강하게 붙어요."],
    ["니켈 동전",1,"니켈도 철·코발트와 함께 대표적인 강자성체라 자석에 붙어요."],
    ["알루미늄 캔",0,"상자성체예요. 아주 미세하게 끌리지만 너무 약해 붙지 않아요."],
    ["구리 전선",0,"반자성체예요. 아주 미세하게 밀리지만 손으로는 못 느껴요."],
    ["나무 조각",0,"비금속 반자성체라 일상 자석에는 반응하지 않아요."]
  ];
  // 철 퀴리 온도 Tc = 770 °C (3D 강자성 임계지수 근사)
  const curieM=t=>t>=770?0:Math.round(100*Math.pow((770-t)/750,.365));
  return {
    id:"ferro",
    title:"자석이 되는 물질",
    sub:"원자 하나가 작은 자석이 되고, 구역이 정렬해 영구자석이 되기까지 살펴봐요.",
    legend:"빨간 바늘은 작은 자석(원자·자기 구역)이 향한 방향이에요.",
    key:"강자성체 상자성체 반자성체 자기 구역 자화 퀴리 온도 연자성체 경자성체 자기 기록",
    init:()=>({step:0,ext:0,touch:0,obj:0,temp:20,hard:0,ext2:1}),
    goals:[["원자 속 작은 자석",0],["자기 구역의 정렬",1],["자석에 붙는 물질과 안 붙는 물질",3],["퀴리 온도와 자성 상실",4],["영구자석과 자기 기록",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원인","전자의 스핀",1],["대표 원소","철·니켈·코발트",0]];
      if(s===1) return [["바깥 자기장",["없음","약함","보통","셈","아주 셈"][S.ext],0],["정렬된 정도",domMag(S.ext)+"%",1]];
      if(s===2) return [["바깥 자석",S.touch?"가까이":"멀리",0],["쇠못 상태",S.touch?"임시 자석":"평범한 쇠",1]];
      if(s===3) return [["물체",OBJS[S.obj][0],0],["자석에 붙을까?",OBJS[S.obj][1]?"척 붙어요":"안 붙어요",1]];
      if(s===4) return [["철의 온도",S.temp+" °C",0],["남은 자성",curieM(S.temp)+"%",1]];
      if(s===5){ const stay=S.ext2?95:(S.hard?90:5); return [["재료",S.hard?"경자성체":"연자성체",0],["남은 정렬",stay+"%",1]]; }
      return [["저장 원리","구역의 방향 (0·1)",1],["전원 꺼도","유지돼요",0]];
    },
    steps:[
      {n:"원자 자석",k:"개념",h:"원자 하나하나가 아주 작은 자석이에요",legend:"짝지은 전자는 상쇄되고, 짝 없는 전자가 자성을 남겨요.",
       b:`<p>자석을 아무리 작게 잘라도 극이 남는 까닭은 <b>원자 속 전자</b> 때문이에요. 전자의 스핀과 움직임이 원자 하나를 아주 작은 자석으로 만들어요.</p><p>대부분 물질은 전자끼리 방향이 반대라 상쇄되지만, 철·니켈·코발트 원자는 자성이 남아요.</p>`,
       r:`물질이 자석에 붙는지 여부는 결국 원자 속 전자가 자성을 남기고 서로 줄 설 수 있는지에 달려 있어요.`,
       scene:()=>{
         const p1=part("pad","pa",-155,0,{w:170,d:150,h:8});
         const p2=part("pad","pb",155,0,{w:170,d:150,h:8});
         const a1=part("em3Compass","c1",-195,0,{z:8,w:52,d:52,h:14,ang:0});
         const a2=part("em3Compass","c2",-115,0,{z:8,w:52,d:52,h:14,ang:Math.PI});
         const b1=part("em3Compass","c3",115,0,{z:8,w:52,d:52,h:14,ang:0});
         const b2=part("em3Compass","c4",195,0,{z:8,w:52,d:52,h:14,ang:0});
         return {B:[p1,p2,a1,a2,b1,b2],L:[under(p1,"서로 상쇄 (구리·물)"),above(p1,"합계 = 0",{tone:"mute",dy:-34}),under(p2,"방향이 남음 (철 원자)"),above(p2,"작은 자석!",{tone:"sun",dy:-34})]};
       }},
      {n:"자기 구역",k:"직접 해보기",h:"철 속 작은 구역들이 줄을 서요",legend:"바늘 9개가 철 조각 속 자기 구역 9곳을 나타내요.",
       b:`<p>평범한 쇠못 속에도 원자 자석들이 떼 지어 정렬한 <b>자기 구역</b>이 있어요. 평소엔 구역마다 방향이 제멋대로라 전체로는 자석이 아니에요.</p>`,
       c:S=>ctl(range("바깥 자기장 세기","ext",S.ext,0,4,1,["없음","약함","보통","셈","아주 셈"][S.ext],"0","최대"))+`<p>바깥 자기장을 높이면 구역들이 한쪽으로 돌아서 정렬도가 <b>${domMag(S.ext)}%</b>가 돼요.${S.ext===4?" 모든 구역이 나란히 서서 강한 자석이 됐어요.":""}</p>`,
       r:`바깥 자석을 대면 같은 방향의 구역이 넓어지고 다른 구역도 회전하면서 쇠 자체가 자석이 돼요.`,
       scene:S=>{
         const iron=part("pad","iron",60,0,{w:240,d:220,h:10});
         const cmps=seq(9,i=>part("em3Compass","dm"+i,-10+(i%3)*70,-70+Math.floor(i/3)*70,{z:10,w:52,d:52,h:14,ang:domAng(i,S.ext)}));
         const B=[iron,...cmps], L=[under(iron,`정렬도 ${domMag(S.ext)}%`,{tone:S.ext>=3?"ok":"mute"})];
         if(S.ext>0){
           const m=part("em3Magnet","extm",-215+S.ext*18,0,{w:116,d:44,h:34,flip:1});
           B.unshift(m);
           L.push(above(m,"바깥 자석",{tone:"sun"}));
         }
         return {B,L,V:[[-260,-125,0],[200,125,60]]};
       }},
      {n:"쇠가 붙어요",k:"직접 해보기",h:"자석에 닿은 쇠못도 자석이 돼요",legend:EX,
       b:`<p>막대자석을 쇠못에 가까이 대면 쇠못 속 자기 구역이 정렬돼요. 자석과 마주 본 쪽이 반대 극이 되어 끌어당기고, 그 끝에 또 다른 못이 붙어요.</p>`,
       c:S=>ctl(picks("막대자석","touch",["멀리 두기","쇠못에 가까이"],S.touch))+`<p>${S.touch?"첫 번째 쇠못이 임시 자석이 되면서 두 번째 쇠못까지 줄줄이 끌어당겼어요.":"자석이 멀면 두 쇠못 모두 자성이 없어 서로 붙지 않아요."}</p>`,
       r:`바깥 자기장 때문에 물질이 자석 성질을 띠는 현상을 자화라고 해요.`,
       scene:S=>{
         const m=part("em3Magnet","bm",S.touch?-150:-245,0,{w:126,d:44,h:34,flip:1}); // 오른쪽 N극
         const n1=S.touch?part("em3Magnet","n1",-15,0,{w:116,d:32,h:26,flip:1}):part("pack","n1",-15,0,{w:116,d:32,h:26,m:"steel",text:"쇠못 1",fs:14});
         const n2=S.touch?part("em3Magnet","n2",112,0,{w:106,d:32,h:26,flip:1}):part("pack","n2",170,0,{w:106,d:32,h:26,m:"steel",text:"쇠못 2",fs:14});
         const W=S.touch?[{p:[[-82,0,16],[-74,0,16]],tone:"bad",over:1},{p:[[45,0,16],[56,0,16]],tone:"bad",over:1}]:[];
         return {B:[m,n1,n2],W,L:[under(m,"막대자석"),above(n1,S.touch?"자화됨 (S-N)":"평범한 쇠못",{tone:S.touch?"sun":"mute"}),under(n2,S.touch?"줄줄이 붙어요!":"가만히 있어요",{tone:S.touch?"ok":"mute"})],V:[[-310,-60,0],[240,60,70]]};
       }},
      {n:"붙는 물질",k:"직접 해보기",h:"알루미늄과 구리는 왜 안 붙을까요?",legend:EX,
       b:`<p>금속이라고 다 자석에 붙지는 않아요. 자기 구역이 강하게 정렬하는 <b>철·니켈·코발트</b> 같은 <b>강자성체</b>만 자석에 척 붙어요.</p>`,
       c:S=>{
         const [nm,ok,desc]=OBJS[S.obj];
         return ctl(picks("가까이 댈 물체","obj",OBJS.map(x=>x[0]),S.obj))+`<p><b>${nm}</b>: ${desc}</p>`;
       },
       r:`알루미늄은 아주 약하게 끌리고(상자성), 구리나 물은 아주 약하게 밀려요(반자성). 너무 약해 손으로는 못 느껴요.`,
       scene:S=>{
         const [nm,ok]=OBJS[S.obj];
         const m=part("em3Magnet","tm",-135,0,{w:136,d:46,h:36,flip:1});
         const cols=["steel","steel","white","sun","card"];
         const it=part("pack","item",ok?-22:135,0,{w:72,d:52,h:38,m:cols[S.obj],text:nm.split(" ")[0],fs:15});
         const W=ok?[{p:[[20,0,18],[-62,0,18]],tone:"bad",arrow:1,over:1}]:[];
         return {B:[m,it],W,L:[under(m,"막대자석"),above(it,ok?"척 달라붙어요!":"붙지 않아요",{tone:ok?"ok":"mute"})],V:[[-215,-60,0],[215,60,80]]};
       }},
      {n:"열과 자성",k:"직접 해보기",h:"온도가 너무 높으면 자성이 사라져요",legend:"철의 퀴리 온도 약 770 °C를 기준으로 계산한 모형이에요.",
       b:`<p>온도가 올라가면 원자들이 세게 흔들려요. 흔들림이 정렬을 이기는 <b>퀴리 온도</b>를 넘으면 자석이 더 이상 자석이 아니게 돼요.</p>`,
       c:S=>{
         const m=curieM(S.temp);
         return ctl(range("철의 온도","temp",S.temp,20,900,40,S.temp+" °C","20 °C","900 °C"))+`<p>${S.temp>=770?"철의 퀴리 온도(약 770 °C)를 넘어 <b>자성이 0%</b>가 됐어요. 구역 정렬이 완전히 풀렸어요.":`남은 자성은 약 <b>${m}%</b>예요. ${S.temp>500?"퀴리 온도(770 °C)에 가까워질수록 빠르게 떨어져요.":"아직 원자들이 한쪽 방향을 잘 지키고 있어요."}`}</p>`;
       },
       r:`니켈의 퀴리 온도는 약 358 °C예요. 네오디뮴 자석도 뜨거운 곳에 오래 두면 자성이 영구히 약해질 수 있어요.`,
       scene:S=>{
         const m=curieM(S.temp), hot=Math.min(1,(S.temp-20)/800);
         const r=rng(17+S.temp);
         const mag=part("em3Magnet","hmag",-145,0,{w:136,d:48,h:38,hot});
         const pad=part("pad","hpad",45,0,{w:155,d:155,h:8});
         const cmps=seq(4,i=>{
           const spread=(1-m/100)*Math.PI;
           return part("em3Compass","hc"+i,10+(i%2)*70,-35+Math.floor(i/2)*70,{z:8,w:50,d:50,h:14,ang:(r()*2-1)*spread});
         });
         const bar=part("bar","tbar",225,0,{w:52,d:50,h:Math.max(6,m*1.6),m:m===0?"off":hot>.5?"bad":"acc",grow:1});
         return {B:[mag,pad,...cmps,bar],L:[under(mag,`${S.temp} °C`),above(bar,m?`자성 ${m}%`:"자성 사라짐",{tone:m===0?"bad":"sun"})],V:[[-225,-95,0],[265,95,180]]};
       }},
      {n:"영구와 임시",k:"직접 해보기",h:"바깥 장을 치운 뒤에도 남을까요?",legend:EX,
       b:`<p>바깥 자기장을 치웠을 때 정렬이 금방 풀리는 쇠가 <b>연자성체</b>(연철), 정렬이 오래 남는 재료가 <b>경자성체</b>(영구자석)예요.</p>`,
       c:S=>ctl(picks("재료","hard",["연철 (연자성체)","강철·네오디뮴 (경자성체)"],S.hard)+picks("바깥 코일","ext2",["끄기 (치움)","켜기 (자화)"],S.ext2))+`<p>${S.ext2?"바깥 코일이 켜져 있어 두 재료 모두 한쪽으로 강하게 정렬돼요.":S.hard?"코일을 꺼도 자기 구역이 그대로 남아 <b>영구자석</b>이 돼요.":"코일을 끄자 구역이 다시 흩어져 자성이 거의 사라져요. 전자석 철심에 딱 맞아요."}</p>`,
       r:`전자석 철심에는 연자성체를, 스피커·모터·냉장고 자석에는 경자성체를 골라 써요.`,
       scene:S=>{
         const align=S.ext2?4:(S.hard?3.8:0.2);
         const coil=part("em3Coil","ec",-175,0,{w:124,d:62,h:62,turns:6,core:0,cur:S.ext2});
         const box=part("pad","mat",75,0,{w:210,d:140,h:10,m:S.hard?"sun":"pad"});
         const cmps=seq(6,i=>part("em3Compass","mc"+i,5+(i%3)*70,-35+Math.floor(i/3)*70,{z:10,w:50,d:50,h:14,ang:domAng(i,align)}));
         const W=S.ext2?[{p:[[-110,0,32],[-32,0,32]],tone:"acc",arrow:1,over:1}]:[];
         return {B:[coil,box,...cmps],W,L:[under(coil,S.ext2?"코일 ON":"코일 OFF"),above(box,S.ext2?"정렬됨":S.hard?"자성이 남아요!":"금방 풀려요",{tone:S.ext2?"sun":S.hard?"ok":"mute",dy:-34}),under(box,S.hard?"영구자석 재료":"전자석 철심 재료")],V:[[-245,-85,0],[195,85,90]]};
       }},
      {n:"자기 기록",k:"개념",h:"자석의 방향으로 0과 1을 적어요",legend:"작은 구역의 N-S 방향이 0과 1을 나타내요.",
       b:`<p>경자성체의 얇은 막 위에 작은 구역마다 N-S 방향을 반대로 찍어 두면, 전원을 꺼도 방향이 오랫동안 남아요.</p><p>오른쪽을 <b>1</b>, 왼쪽을 <b>0</b>으로 약속해 읽고 쓰는 방식이 바로 <b>자기 기록</b>이에요.</p>`,
       r:`신용카드 뒷면의 검은 띠와 컴퓨터 하드디스크가 작은 자기 구역의 방향으로 데이터를 저장해요.`,
       scene:()=>{
         const bits=[1,0,1,1,0,1];
         const strip=part("pad","stp",0,20,{w:430,d:94,h:8});
         const cells=bits.map((b,i)=>part("em3Magnet","bit"+i,-175+i*70,20,{z:8,w:58,d:40,h:24,flip:b?1:0}));
         const head=part("em3Coil","hd",-35,-75,{z:36,w:76,d:54,h:54,ori:"z",turns:5,core:1});
         const W=[{p:[[-35,-42,36],[-35,20,34]],tone:"acc",arrow:1,over:1}];
         return {B:[strip,...cells,head],W,L:[above(head,"읽기·쓰기 헤드",{tone:"sun"}),...cells.map((c,i)=>under(c,String(bits[i]),{tone:bits[i]?"ok":"mute",dy:34}))],V:[[-220,-110,0],[220,90,110]]};
       }}
    ]
  };
})();
