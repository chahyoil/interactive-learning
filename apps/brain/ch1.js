"use strict";
/* ═════════ 1장 신호의 바탕 ═════════ */

/* ───────── 1장 전용 그림 부품 (brain1...) ───────── */
{
  const lobeFill=(on,base,all)=>on?MAT.sun:all?MAT[base]:MAT.white;

  // 뉴런: 왼쪽 수상돌기 + 세포체 + 축삭(말이집 선택) + 오른쪽 끝
  ART.brain1Neuron=(w,d,h,o)=>{
    const m=mat(o,"acc"), fire=o.fire?1:0, sm=fire?MAT.sun:m, th=o.thick||1;
    const cy=d*.5, sx=w*.30, sr=Math.min(w*.16,d*.32), sh=h*.68;
    let s="";
    // 수상돌기 가지
    const br=[[[0,d*.14,h*.42],[w*.14,d*.32,h*.44],[sx-sr*.7,cy-sr*.25,h*.44]],
      [[w*.02,d*.50,h*.46],[sx-sr*.8,cy,h*.44]],
      [[0,d*.86,h*.42],[w*.14,d*.68,h*.44],[sx-sr*.7,cy+sr*.25,h*.44]]];
    for(const a of br) s+=line(a,"var(--outline)",4.2)+line(a,sm[1],2.2);
    // 축삭
    const aw=6+th*3.2, ah=6+th*2.4, ax0=sx+sr*.6, axL=w*.88-ax0, az=h*.34-ah*.2;
    s+=cube(ax0,cy-aw/2,az,axL,aw,ah,fire?MAT.sun:m);
    // 말이집 조각 3개
    if(o.myelin){
      const mw=axL*.24, md=aw+11, mh=ah+11;
      for(let i=0;i<3;i++){
        const mx=ax0+axL*(.07+i*.31);
        s+=cube(mx,cy-md/2,Math.max(2,az-5),mw,md,mh,fire?MAT.white:MAT.teal);
        s+=onT(mx+2,cy-md/2+2,mw-4,md-4,Math.max(2,az-5)+mh,"rgba(255,255,255,.32)");
      }
    }
    // 축삭 끝 갈래
    const tx=w*.88;
    for(const ty of [d*.32,d*.68]){
      s+=line([[tx,cy,az+ah*.5],[w*.95,ty,az+ah*.5]],"var(--outline)",4.2)+line([[tx,cy,az+ah*.5],[w*.95,ty,az+ah*.5]],sm[1],2.2);
      s+=cyl(w*.95,ty,az+2,5.5,ah*.8,fire?MAT.sun:m);
    }
    // 세포체 + 핵
    s+=cyl(sx,cy,h*.08,sr,sh,sm);
    s+=disc(sx,cy,h*.08+sh,sr*.46,fire?"#fff7d6":"rgba(255,255,255,.42)");
    if(fire) s+=ico("bolt","S",sx,cy,h*.08+sh+2,sr*1.1,"#23211d",2.4,"#fff");
    else if(o.tag) s+=word(o.tag,"T",sx,cy,h*.08+sh,16,"#fff");
    return s;
  };
  SIZE.brain1Neuron=[150,96,56];

  // 시냅스: side="send"(보내는 끝) 또는 "recv"(받는 끝 + 수용체 문)
  ART.brain1Synapse=(w,d,h,o)=>{
    const m=mat(o,o.side==="recv"?"navy":"acc"), k=o.kind==="in"?"violet":"sun";
    let s="";
    if(o.side!=="recv"){
      // 보내는 쪽: 줄기 + 둥근 끝 + 소포 주머니 + 방출 물질
      s+=cube(0,d*.32,h*.28,w*.34,d*.36,h*.42,m);
      s+=cube(w*.26,d*.10,h*.10,w*.60,d*.80,h*.76,m);
      s+=onT(w*.32,d*.18,w*.48,d*.64,h*.86,"rgba(255,255,255,.18)");
      const ves=o.ves??3;
      for(let i=0;i<ves;i++){
        const vx=w*(.44+(i%2)*.22), vy=d*(.30+Math.floor(i/2)*.36+(i%2)*.06);
        s+=disc(vx,vy,h*.86,9.5,"#fff");
        s+=disc(vx,vy,h*.86,4.5,MAT[k][1],NOL);
      }
      if(o.pump){
        s+=cube(w*.46,d*.02,h*.86,w*.24,d*.22,h*.14,MAT.green);
        s+=ico("loop","T",w*.58,d*.13,h,13,"#fff",2.5);
      }
      const rel=o.rel||0;
      for(let i=0;i<rel;i++){
        const rx=w*(.89+(i%2)*.07), ry=d*(.20+(i/Math.max(1,rel-1))*.60), rz=h*(.26+(i%3)*.22);
        s+=disc(rx,ry,rz,5.2,MAT[k][1]);
      }
    }else{
      // 받는 쪽: 끝 블록 + 줄기 + 수용체 문
      s+=cube(w*.70,d*.32,h*.28,w*.30,d*.36,h*.42,m);
      s+=cube(w*.16,d*.10,h*.10,w*.60,d*.80,h*.76,m);
      s+=onT(w*.22,d*.18,w*.48,d*.64,h*.86,"rgba(255,255,255,.16)");
      const gates=o.gates||3, op=o.open||0, blk=o.blk?1:0;
      for(let i=0;i<gates;i++){
        const gy=d*(.18+i*.64/Math.max(1,gates-1)), isOpen=i<op&&!blk;
        const gm=blk?MAT.bad:isOpen?MAT[k]:MAT.steel;
        s+=cube(w*.04,gy-8,h*.24,w*.14,16,h*.46,gm);
        if(isOpen) s+=onT(w*.05,gy-5,w*.12,10,h*.70,"#fff");
        if(blk) s+=cube(w*.01,gy-6,h*.44,w*.09,12,h*.24,MAT.card);
      }
    }
    if(o.tag) s+=word(o.tag,"T",w*.50,d*.50,h*.87,14,"#fff");
    return s;
  };
  SIZE.brain1Synapse=[120,110,96];

  // 뇌: view="side"(네 엽 + 소뇌 + 뇌줄기) 또는 view="top"(왼·오른반구 + 뇌량)
  ART.brain1Brain=(w,d,h,o)=>{
    const hl=String(o.hl||""), has=k=>hl==="all"||hl.split(",").includes(k), all=!hl||hl==="all";
    let s="";
    if(o.view==="top"){
      const lm=hl==="left"||hl==="both"?MAT.sun:MAT.acc, rm=hl==="right"||hl==="both"?MAT.sun:MAT.teal;
      // 뇌량 다리
      s+=cube(w*.42,d*.28,h*.24,w*.16,d*.44,h*.36,MAT.white);
      // 왼반구, 오른반구
      s+=cube(w*.06,d*.10,h*.14,w*.38,d*.80,h*.72,lm);
      s+=cube(w*.56,d*.10,h*.14,w*.38,d*.80,h*.72,rm);
      for(const x0 of [w*.12,w*.62]){
        for(let i=0;i<3;i++) s+=line([[x0,d*(.24+i*.24),h*.87],[x0+w*.26,d*(.28+i*.22),h*.87]],"rgba(25,35,55,.35)",2);
      }
      if(o.eeg){
        for(const [ex,ey] of [[.20,.26],[.24,.54],[.22,.76],[.76,.26],[.74,.54],[.76,.76]])
          s+=disc(w*ex,d*ey,h*.88,6.5,MAT.sun[1])+line([[w*ex,d*ey,h*.88],[w*ex,d*ey,h*1.0]],MAT.navy[1],1.8);
      }
      return s;
    }
    // 옆모습: 뇌줄기, 소뇌, 관자엽, 뒤통수엽, 마루엽, 이마엽
    s+=cyl(w*.52,d*.50,0,w*.09,h*.32,lobeFill(has("stem"),"steel",all));
    s+=cube(w*.64,d*.24,h*.12,w*.26,d*.52,h*.28,lobeFill(has("cere"),"teal",all));
    for(let i=0;i<3;i++) s+=line([[w*.66,d*.76,h*(.18+i*.07)],[w*.88,d*.76,h*(.18+i*.07)]],"rgba(20,30,50,.32)",1.5);
    s+=cube(w*.34,d*.20,h*.24,w*.34,d*.62,h*.30,lobeFill(has("temp"),"violet",all));
    s+=cube(w*.68,d*.20,h*.40,w*.24,d*.60,h*.42,lobeFill(has("occ"),"green",all));
    s+=cube(w*.40,d*.18,h*.54,w*.28,d*.64,h*.40,lobeFill(has("par"),"acc",all));
    s+=cube(w*.08,d*.18,h*.32,w*.32,d*.64,h*.62,lobeFill(has("front"),"navy",all));
    // 주름 선
    s+=line([[w*.14,d*.36,h*.95],[w*.34,d*.46,h*.95]],"rgba(20,30,50,.30)",2);
    s+=line([[w*.45,d*.38,h*.95],[w*.63,d*.54,h*.95]],"rgba(20,30,50,.30)",2);
    s+=line([[w*.72,d*.40,h*.83],[w*.86,d*.56,h*.83]],"rgba(20,30,50,.30)",2);
    if(o.eeg){
      for(const [ex,ez] of [[.24,.95],[.54,.95],[.80,.83]])
        s+=disc(w*ex,d*.50,h*ez,6.5,MAT.sun[1])+line([[w*ex,d*.50,h*ez],[w*ex,d*.50,h*(ez+.10)]],MAT.navy[1],2);
    }
    return s;
  };
  SIZE.brain1Brain=[220,150,130];
}

/* ═════════ 기존 레슨 KEEP["nerve"] 8단계로 늘리기 ═════════ */
{
  // 널리 알려진 축삭 굵기(µm)별 전도 속도 어림:
  // 말이집 없음 ≈ 1.0 * sqrt(d) m/s, 말이집 있음 ≈ 6 * d m/s (Hursh 계수)
  const DIAS=[1,2,5,10,15,20];
  const spd=S=>{ const d=DIAS[S.dia]; return S.my?6*d:Math.sqrt(d); };
  const reach=S=>1000/spd(S); // 1 m 이동 시간(ms)
  more(KEEP["nerve"],{
    init:{my:1,dia:3},
    goals:[["굵기와 말이집의 속도 차이",0]],
    steps:[
      {n:"신호 속도",k:"직접 해보기",h:"굵기와 말이집이 속도를 바꿔요",legend:SIM,
       b:`<p>신경이 <b>굵고 말이집</b>이 있을수록 빨라져요. 1 m 가는 시간을 재 봐요.</p>`,
       c:S=>{ const d=DIAS[S.dia], v=spd(S), t=reach(S);
         return ctl(picks("말이집","my",["없음","있음"],S.my)+range("신경 굵기","dia",S.dia,0,5,1,d+" µm","가늘게","굵게"))+
           `<p>초속 <b>${v>=10?num(v):v.toFixed(1)} m</b>로 1 m를 <b>${ms(t)}</b> 만에 가요. ${S.my?`없을 때보다 약 <b>${Math.round(v/Math.sqrt(d))}배</b> 빨라요.`:"말이집을 켜면 속도가 크게 뛰어요."}</p>`; },
       r:`봉우리 크기는 같아 센 자극은 신호를 더 자주 쏴요. 쏜 뒤 짧은 쉬는 시간(불응기)이 있어요.`,
       hud:S=>[["신호 속도",`초속 ${spd(S)>=10?num(spd(S)):spd(S).toFixed(1)} m`,1],["1 m 도달",ms(reach(S)),1]],
       scene:S=>{
         const v=spd(S), k=S.dia/5, rad=14+k*20, B=[];
         // 기존 5단계와 어울리는 원기둥 축삭 + 말이집
         B.push({id:"core",axis:"x",p:circleP(),x:-260,y:-rad/2,z:85-rad/2,w:340,d:rad,h:rad,tone:"dark"});
         if(S.my){
           const wr=rad+18;
           for(let i=0;i<4;i++) B.push({id:"my"+i,axis:"x",p:circleP(),x:-244+i*84,y:-wr/2,z:85-wr/2,w:62,d:wr,h:wr,tone:"acc"});
         }
         const bar=part("bar","sp",220,0,{w:74,d:64,h:Math.max(10,v*1.55),m:S.my?"sun":"acc",grow:1});
         B.push(bar);
         const dur=Math.max(.35,Math.min(3.5,14/Math.sqrt(v)));
         return {B,
           W:[{p:[[-260,0,132],[80,0,132]],tone:"road",flow:go2(dur,S.my?"sun":"acc",2)}],
           L:[{id:"ax",x:-90,y:0,z:20,dy:44,text:`${DIAS[S.dia]} µm · ${S.my?"말이집 있음":"말이집 없음"}`,tone:"mute"},
              above(bar,`초속 ${v>=10?num(v):v.toFixed(1)} m`,{tone:S.my?"sun":""})],
           V:[[-260,0,180],[250,0,200]]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 1: SYNAPSE ═════════ */
const SYNAPSE=(()=>{
  const REST=-70, TH=-55, EX_STEP=4, IN_STEP=-3, HOP_MS=0.8, AXON_MS=10;
  const mv4=S=>REST+S.ex*EX_STEP+S.inh*IN_STEP;
  const mv3=S=>S.keyk?REST:REST+S.bound*4;
  const CLN=[["바로 치우기",2,1,1,"재흡수 일꾼과 분해 효소가 바로 치워 다음 신호를 받을 준비를 해요."],
    ["천천히 치우기",20,4,2,"물질이 틈에 오래 남아 문이 <b>약 20 ms</b> 동안 열려 있어요."],
    ["안 치우기",999,6,4,"문이 계속 열려 신호가 꺼지지 않아요. 새 신호도 구분하기 어려워요."]];
  return {
    id:"synapse",title:"신경 사이를 건너기",sub:"전기 신호가 끊긴 작은 틈을 신경세포들은 어떻게 건널까요?",
    legend:SIM,key:"시냅스 소포 신경전달물질 수용체 문턱 가중 재흡수 시냅스 지연",
    init:()=>({step:0,rel:0,keyk:0,bound:2,ex:3,inh:0,cln:0,hops:3,amt:2,rec:3}),
    enter:S=>{ S.rel=0; },
    goals:[["시냅스 틈과 주머니 방출",1],["수용체 문 열기",2],["입력을 모아 문턱 넘기",3],["청소와 틈의 지연 시간",5],["신호 세기를 바꾸는 법",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["틈 너비","약 20~40 nm",0],["건너는 방식","화학 물질",1]];
      if(s===1) return [["지금 단계",["신호 도착 전","칼슘 유입","물질 방출"][S.rel],1]];
      if(s===2) return [["열린 문",(S.keyk?0:S.bound)+" / 4개",1],["받는 쪽 전압",mv3(S)+" mV",0]];
      if(s===3){ const v=mv4(S); return [["받는 쪽 전압",v+" mV",1],["발화 여부",v>=TH?"발화!":"안 넘음",v>=TH?1:0]]; }
      if(s===4) return [["청소 방식",CLN[S.cln][0],0],["문 열림 시간",S.cln===2?"계속 열림":`약 ${CLN[S.cln][1]} ms`,1]];
      if(s===5) return [["틈 지연",(S.hops*HOP_MS).toFixed(1)+" ms",1],["전체 시간",(AXON_MS+S.hops*HOP_MS).toFixed(1)+" ms",0]];
      const jump=Math.round(S.amt*S.rec*2.5);
      return [["전달 세기",`+${jump} mV`,1],["문턱(−55 mV)",REST+jump>=TH?"넘음!":"부족",REST+jump>=TH?1:0]];
    },
    steps:[
      {n:"작은 틈",k:"개념",h:"두 뉴런은 살짝 떨어져 있어요",legend:EX,
       b:`<p>신경세포들은 전깃줄처럼 붙어 있지 않고, 강을 마주 본 두 부두처럼 떨어져 있어요. 이 좁은 틈이 <b>시냅스</b>예요.</p><p>전기가 공중을 건너기 어려워, 끝에서 화학 물질이라는 쪽지로 바꿔 띄워 보내요.</p>`,
       r:`화학 시냅스의 틈은 머리카락 굵기의 약 2,000분의 1인 20~40 nm 안팎이에요.`,
       scene:()=>{
         const a=part("brain1Synapse","sn",-150,0,{side:"send",m:"acc",ves:3,rel:0}), b=part("brain1Synapse","rc",150,0,{side:"recv",m:"navy",gates:3,open:0});
         return {B:[a,b],W:[{p:[[-60,-55,48],[-60,55,48]],tone:"bad"},{p:[[60,-55,48],[60,55,48]],tone:"bad"}],
           L:[under(a,"보내는 쪽"),above(b,"받는 쪽"),{id:"gp",x:0,y:0,z:0,dy:62,text:"시냅스 틈 (20~40 nm)",tone:"sun"}]};
       }},
      {n:"주머니 터짐",k:"직접 해보기",h:"전기가 닿으면 주머니가 열려요",legend:EX,
       b:`<p>전기 신호가 보내는 쪽 끝에 닿으면, 안에 대기하던 작은 주머니(<b>시냅스 소포</b>)가 막에 붙어 터져요.</p>`,
       c:S=>ctl(picks("순서대로 눌러 보기","rel",["1. 대기","2. 칼슘 유입","3. 물질 방출"],S.rel))+
         `<p>${["신호가 오기 전에는 물질이 주머니 안에 얌전히 담겨 있어요.","전기 신호가 닿자 칼슘 통로가 열려 주머니가 끝막 쪽으로 끌려가요.","주머니가 열리며 <b>신경전달물질</b>이 틈으로 쏟아져 나와요."][S.rel]}</p>`,
       r:`한 주머니에는 전달물질 분자 수천 개가 들어 있어요. 전기 신호 한 번에 주머니 여러 개가 동시에 열릴 수 있어요.`,
       scene:S=>{
         const a=part("brain1Synapse","sn",-150,0,{side:"send",m:S.rel?"sun":"acc",ves:3-S.rel,rel:S.rel===2?6:0}),
               b=part("brain1Synapse","rc",150,0,{side:"recv",m:"navy",gates:3,open:0});
         return {B:[a,b],
           W:[...(S.rel>=1?[{p:[[-290,0,48],[-215,0,48]],tone:"sun",arrow:1,flow:go2(.9,"sun",2)}]:[]),
              ...(S.rel===2?[{...link(a,b,{z:48}),flow:go2(1.1,"sun",3)}]:[])],
           L:[above(a,["주머니 대기","칼슘 유입!","물질 방출!"][S.rel],{tone:S.rel?"sun":"mute"}),under(b,"받는 쪽")]};
       }},
      {n:"문이 열려요",k:"직접 해보기",h:"맞는 열쇠가 꽂혀야 문이 열려요",
       b:`<p>받는 쪽 막에는 특정 물질만 맞는 <b>수용체</b> 문이 있어요. 열쇠를 맞춰 봐요.</p>`,
       c:S=>ctl(picks("열쇠 모양","keyk",["맞는 물질","다른 물질"],S.keyk)+range("닿은 개수","bound",S.bound,0,4,1,S.bound+"개","0개","4개"))+
         `<p>${S.keyk?"모양이 달라 문이 <b>하나도 안 열려요.</b> 전압은 −70 mV 그대로예요.":S.bound?`문 <b>${S.bound}개</b>가 열려 전압이 <b>${mv3(S)} mV</b>로 올랐어요.`:"닿은 물질이 없어 문이 닫혀 있어요."}</p>`,
       r:`맞는 짝끼리만 열리기 때문에 여러 물질이 있어도 엉뚱한 문이 열리지 않아요.`,
       scene:S=>{
         const op=S.keyk?0:S.bound, a=part("brain1Synapse","sn",-180,0,{side:"send",m:"acc",ves:2,rel:S.bound+1}),
               b=part("brain1Synapse","rc",40,0,{side:"recv",m:op?"green":"navy",gates:4,open:op}),
               bar=part("bar","mv",230,0,{w:64,d:58,h:12+(mv3(S)+75)*5.5,m:op?"sun":"steel",grow:1});
         return {B:[a,b,bar],W:[{...link(a,b,{z:48}),flow:S.bound?go2(1.2,S.keyk?"bad":"sun",Math.min(3,S.bound)):null}],
           L:[under(a,S.keyk?"안 맞는 열쇠":"맞는 열쇠",{tone:S.keyk?"bad":"ok"}),above(b,op?`문 ${op}개 열림`:"문 닫힘",{tone:op?"ok":"mute"}),above(bar,mv3(S)+" mV",{tone:op?"sun":"mute"})],
           V:[[230,0,150]]};
       }},
      {n:"모아 넘기기",k:"직접 해보기",h:"여러 입력을 모아 문턱을 넘어요",
       b:`<p>쉬는 전압 <b>−70 mV</b>에서 여러 입력을 더해 문턱 <b>−55 mV</b>를 넘겨 봐요.</p>`,
       c:S=>{ const v=mv4(S), ok=v>=TH;
         return ctl(range("켜는 입력 (+4 mV)","ex",S.ex,0,6,1,S.ex+"개","0개","6개")+range("끄는 입력 (−3 mV)","inh",S.inh,0,4,1,S.inh+"개","0개","4개"))+
           `<p>−70 + ${S.ex*4} − ${S.inh*3} = <b>${v} mV</b>. ${ok?"문턱 −55 mV를 넘어 <b>새 신호를 쐈어요!</b>":`문턱까지 <b>${TH-v} mV</b> 모자라 신호가 안 나가요.`}</p>`; },
       r:`켜는 입력과 끄는 입력을 한데 더해 결정하는 과정을 시냅스 가중(합산)이라고 해요.`,
       scene:S=>{
         const v=mv4(S), ok=v>=TH;
         const n1=part("brain1Neuron","exn",-220,-105,{m:"green",fire:S.ex>0?1:0,tag:`+${S.ex*4}`}),
               n2=part("brain1Neuron","inn",-220,105,{m:"bad",fire:0,tag:`−${S.inh*3}`}),
               n3=part("brain1Neuron","out",30,0,{m:"acc",fire:ok?1:0,myelin:1}),
               bar=part("bar","mv",240,0,{w:64,d:58,h:Math.max(8,(v+85)*4.5),m:ok?"sun":"acc",grow:1});
         return {B:[n1,n2,n3,bar],
           W:[{...link(n1,n3,{at:-100}),flow:S.ex?go2(1.2,"green",Math.min(3,S.ex)):null},
              {...link(n2,n3,{at:-100}),flow:S.inh?go2(1.4,"bad",Math.min(3,S.inh)):null}],
           L:[above(n1,`켜는 입력 ${S.ex}개`,{tone:"ok"}),under(n2,`끄는 입력 ${S.inh}개`,{tone:"bad"}),
              under(n3,ok?"문턱 넘음 · 발화!":"아직 문턱 아래",{tone:ok?"sun":"mute"}),above(bar,v+" mV",{tone:ok?"sun":""})],
           V:[[240,0,170]]};
       }},
      {n:"치우는 일꾼",k:"직접 해보기",h:"쓴 물질을 바로 치워야 해요",legend:EX,
       b:`<p>신호를 보낸 뒤 물질이 틈에 남아 있으면 문이 계속 열려요. 보내는 쪽이 다시 빨아들이거나(<b>재흡수</b>) 효소가 쪼개 치워요.</p>`,
       c:S=>ctl(picks("청소 속도","cln",CLN.map(c=>c[0]),S.cln))+`<p>${CLN[S.cln][4]}</p>`,
       r:`청소가 제때 이뤄져야 1초에도 수십~수백 번씩 새 신호를 또렷하게 구분해 받을 수 있어요.`,
       scene:S=>{
         const [,dur,rel,op]=CLN[S.cln];
         const a=part("brain1Synapse","sn",-180,0,{side:"send",m:"acc",ves:2,rel,pump:S.cln===0?1:0}),
               b=part("brain1Synapse","rc",60,0,{side:"recv",m:S.cln===2?"bad":"navy",gates:4,open:op}),
               ck=part("clock","ck",240,0,{t:S.cln===0?.08:S.cln===1?.45:.98,st:S.cln===2?"bad":"ok"});
         return {B:[a,b,ck],W:[{...link(a,b,{z:48}),flow:go2(S.cln===0?1.8:.9,S.cln===2?"bad":"sun",S.cln+1)}],
           L:[above(a,S.cln===0?"재흡수 작동":"청소 느림",{tone:S.cln===0?"ok":"bad"}),under(b,`문 ${op}개 열림`),above(ck,S.cln===2?"안 꺼짐":`약 ${dur} ms`,{tone:S.cln===2?"bad":"sun"})]};
       }},
      {n:"틈의 시간",k:"직접 해보기",h:"틈 하나 건널 때마다 시간이 들어요",
       b:`<p>화학 물질이 나와 문에 닿는 데 시냅스 하나당 약 <b>0.8 ms</b>가 걸려요. 축삭 50 cm를 가는 시간(10 ms)에 틈 시간을 더해 봐요.</p>`,
       c:S=>{ const sd=S.hops*HOP_MS, tot=AXON_MS+sd;
         return ctl(range("거치는 시냅스 수","hops",S.hops,1,15,1,S.hops+"개","1개","15개"))+
           `<p>틈에서 <b>${sd.toFixed(1)} ms</b>가 더해져 모두 <b>${tot.toFixed(1)} ms</b>예요. ${S.hops<=2?"시냅스가 적어 아주 빠르게 반응해요.":S.hops>=10?"거치는 단계가 많을수록 틈 시간이 크게 쌓여요.":"시냅스 수를 늘려 차이를 봐요."}</p>`; },
       r:`무릎 반사처럼 아주 빨라야 하는 길은 시냅스를 1~2개만 거쳐요. 반사 경로는 body 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const n=Math.min(4,S.hops), xs=seq(n,i=>-240+i*145);
         const ns=xs.map((x,i)=>part("brain1Neuron","h"+i,x,0,{w:116,d:76,h:44,m:"acc",fire:i===n-1?1:0}));
         const bar=part("bar","tm",290,0,{w:62,d:58,h:20+(AXON_MS+S.hops*HOP_MS)*6,m:"sun",grow:1});
         return {B:[...ns,bar],
           W:ns.slice(1).map((b,i)=>({...link(ns[i],b),flow:go2(1.2,"sun",1)})),
           L:[under(ns[0],S.hops>4?`시냅스 ${S.hops}개 (일부 표시)`:`시냅스 ${S.hops}개`),
              above(bar,(AXON_MS+S.hops*HOP_MS).toFixed(1)+" ms",{tone:"sun"})],
           V:[[290,0,180]]};
       }},
      {n:"세기 바꾸기",k:"직접 해보기",h:"신호를 키우는 두 가지 방법",
       b:`<p>보내는 <b>물질 양</b>을 늘리거나 받는 쪽 <b>수용체 문</b>을 늘리면 신호가 커져요.</p>`,
       c:S=>{ const jump=Math.round(S.amt*S.rec*2.5), ok=REST+jump>=TH;
         return ctl(range("보내는 물질 양","amt",S.amt,1,3,1,S.amt+"배","1배","3배")+range("받는 쪽 문 수","rec",S.rec,2,4,1,S.rec+"개","2개","4개"))+
           `<p>전압이 <b>+${jump} mV</b> 올라 ${REST+jump} mV가 돼요. ${ok?"<b>문턱을 넘어</b> 다음 세포로 신호가 잘 이어져요.":"아직 문턱(−55 mV) 아래예요. 물질이나 문을 늘려 보세요."}</p>`; },
       r:`이렇게 시냅스의 세기가 경험에 따라 바뀌는 성질이 배우고 기억하는 바탕이 돼요.`,
       scene:S=>{
         const jump=Math.round(S.amt*S.rec*2.5), ok=REST+jump>=TH;
         const a=part("brain1Synapse","sn",-180,0,{side:"send",m:ok?"sun":"acc",ves:S.amt+1,rel:S.amt*2}),
               b=part("brain1Synapse","rc",40,0,{side:"recv",m:ok?"green":"navy",gates:S.rec,open:Math.min(S.rec,S.amt+1)}),
               bar=part("bar","pw",230,0,{w:64,d:58,h:14+jump*5,m:ok?"sun":"acc",grow:1});
         return {B:[a,b,bar],W:[{...link(a,b,{z:48}),flow:go2(1.1,"sun",S.amt)}],
           L:[under(a,`물질 ${S.amt}배`),above(b,`문 ${S.rec}개`,{tone:ok?"ok":"mute"}),above(bar,`+${jump} mV`,{tone:ok?"sun":""})],
           V:[[230,0,170]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 2: TRANSMIT ═════════ */
const TRANSMIT=(()=>{
  const SITS=[
    ["보상을 기대하고 움직일 때",0,"<b>도파민</b>이 맞아요. 기대와 동기, 부드러운 움직임 조절에 크게 쓰여요."],
    ["기분과 잠의 리듬을 다듬을 때",1,"<b>세로토닌</b>이 맞아요. 기분 안정과 잠·깨어남 리듬에 관여해요."],
    ["근육을 움직이고 집중할 때",2,"<b>아세틸콜린</b>이 맞아요. 신경과 근육 사이, 그리고 주의·기억 회로에서 일해요."]
  ];
  const SUBS=["도파민","세로토닌","아세틸콜린"];
  const BAL=[
    ["너무 적을 때","bad","신호가 약해 움직임이 둔해지거나 의욕·집중이 떨어질 수 있어요."],
    ["알맞은 범위","ok","필요한 신호는 또렷하게 건너고, 불필요한 잡음은 잘 걸러져요."],
    ["너무 많을 때","bad","작은 자극에도 신호가 과하게 켜져 산만하거나 긴장이 커질 수 있어요."]
  ];
  const wave=(hz,amp,seed)=>{ const r=rng(seed); return seq(36,i=>Math.max(.08,Math.min(.92,.5+amp*Math.sin(i/35*hz*Math.PI*2)+(r()-.5)*amp*.28))); };
  return {
    id:"transmit",title:"신경이 쓰는 물질들",sub:"뇌 속에는 서로 다른 일을 맡은 화학 쪽지가 여러 종류 있어요.",
    legend:"원리를 설명하려고 단순하게 만든 예시예요.",key:"글루탐산 가바 도파민 세로토닌 아세틸콜린 아데노신 카페인",
    init:()=>({step:0,sig:0,sit:0,ans:0,org:0,bal:1,caf:0,ex2:3,in2:3}),
    enter:S=>{ S.ans=0; },
    goals:[["켜는 신호와 끄는 신호",0],["대표 전달물질의 역할",1],["문에 따라 달라지는 반응",2],["카페인이 졸음을 막는 법",4],["균형이 중요한 까닭",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["물질",S.sig?"가바 (GABA)":"글루탐산",0],["받는 쪽 전압",S.sig?"−76 mV (억제)":"−52 mV (발화)",1]];
      if(s===1) return [["고른 물질",SUBS[S.ans],0],["판정",S.ans===SITS[S.sit][1]?"맞아요!":"다시 골라 봐요",S.ans===SITS[S.sit][1]?1:0]];
      if(s===2) return [["물질","아세틸콜린 (같음)",0],["결과",S.org?"박동 늦춤":"근육 수축",1]];
      if(s===3) return [["상태",BAL[S.bal][0],1]];
      if(s===4) return [["아데노신 문",S.caf?"카페인이 막음":"열려 있음",1],["느낌",S.caf?"잠시 덜 졸림":"졸림 신호 전달",0]];
      if(s===5) return [["작용 원리","열기 · 막기 · 늦추기",0]];
      const net=S.ex2-S.in2;
      return [["켜기 − 끄기",(net>0?"+":"")+net,0],["회로 상태",Math.abs(net)<=1?"안정 균형":net>1?"과흥분":"신호 꺼짐",1]];
    },
    steps:[
      {n:"켜기와 끄기",k:"직접 해보기",h:"가속과 브레이크가 함께 있어요",
       b:`<p>뇌의 신호는 대부분 두 물질이 이끌어요. <b>글루탐산</b>은 다음 세포를 켜는 가속 페달이고, <b>가바(GABA)</b>는 끄는 브레이크예요.</p>`,
       c:S=>ctl(picks("보내는 물질","sig",["글루탐산 (켜기)","가바 (끄기)"],S.sig))+
         `<p>${S.sig?"가바가 붙으면 염소(−) 이온이 들어와 전압이 <b>−76 mV</b>로 내려가요. 신호가 나가지 않게 막아 줘요.":"글루탐산이 붙으면 양이온이 들어와 전압이 <b>−52 mV</b>로 올라 문턱(−55 mV)을 넘겨요."}</p>`,
       r:`꺼 주는 신호가 없으면 뇌 전체가 한꺼번에 켜져 버려요. 끄는 힘도 켜는 힘만큼 중요해요.`,
       scene:S=>{
         const inh=S.sig===1;
         const a=part("brain1Synapse","sn",-180,0,{side:"send",m:inh?"violet":"acc",ves:3,rel:4,kind:inh?"in":"ex"}),
               b=part("brain1Synapse","rc",40,0,{side:"recv",m:inh?"violet":"green",gates:3,open:inh?2:3,kind:inh?"in":"ex"}),
               bar=part("bar","mv",230,0,{w:64,d:58,h:inh?28:145,m:inh?"violet":"sun",grow:1});
         return {B:[a,b,bar],W:[{...link(a,b,{z:48}),flow:go2(1.1,inh?"acc":"sun",3)}],
           L:[under(a,inh?"가바 방출":"글루탐산 방출"),above(b,inh?"억제 문 열림":"흥분 문 열림",{tone:inh?"bad":"ok"}),above(bar,inh?"−76 mV":"−52 mV",{tone:inh?"mute":"sun"})],
           V:[[230,0,160]]};
       }},
      {n:"맡은 일",k:"직접 해보기",h:"물질마다 주로 맡은 일이 달라요",
       b:`<p>켜고 끄는 기본 신호 외에 뇌의 분위기를 조절하는 물질도 있어요. 상황에 맞는 물질을 짝지어 보세요.</p>`,
       c:S=>{ const ok=S.ans===SITS[S.sit][1];
         return ctl(picks("상황","sit",["보상·동작","기분·잠","근육·집중"],S.sit)+picks("어느 물질일까요?","ans",SUBS,S.ans))+
           `<p>${ok?SITS[S.sit][2]:`<b>${SITS[S.sit][0]}</b>에 주로 쓰이는 물질을 다시 골라 보세요.`}</p>`; },
       r:`한 물질이 한 가지 일만 하지는 않아요. 구역마다 쓰임이 조금씩 달라요.`,
       scene:S=>{
         const ok=S.ans===SITS[S.sit][1], ms=["sun","teal","acc"];
         const cards=SUBS.map((t,i)=>part("brain1Synapse","sb"+i,-200+i*200,40,{w:104,d:92,h:84,side:"send",m:i===S.ans?(ok?"green":"bad"):ms[i],ves:3,rel:i===S.ans?4:0}));
         const top=part("pad","qt",0,-125,{w:280,d:62,h:24,m:ok?"green":"sun",text:SITS[S.sit][0],fs:15});
         return {B:[top,...cards],
           L:[...cards.map((c,i)=>under(c,SUBS[i],{tone:i===S.ans?(ok?"ok":"bad"):"mute"})),above(top,ok?"짝이 맞아요!":"어느 물질일까요?",{tone:ok?"ok":"sun"})]};
       }},
      {n:"문에 따라",k:"직접 해보기",h:"같은 물질도 문에 따라 달라져요",
       b:`<p>같은 열쇠라도 어떤 문에 꽂히느냐에 따라 일이 달라져요. <b>아세틸콜린</b>을 두 곳에 보내 비교해 봐요.</p>`,
       c:S=>ctl(picks("보낼 곳 고르기","org",["팔 근육","심장 근육"],S.org))+
         `<p>${S.org?"심장의 문에 붙으면 신호가 줄어 <b>심장 박동이 느려져요.</b>":"팔 근육의 문에 붙으면 이온이 쏟아져 들어와 <b>근육이 빠르게 수축해요.</b>"}</p>`,
       r:`전달물질 자체에 ‘켜라·꺼라’가 적혀 있지 않아요. 어떤 <b>수용체 문</b>을 만나느냐가 결과를 정해요.`,
       scene:S=>{
         const a=part("brain1Synapse","sn",-220,0,{side:"send",m:"sun",ves:3,rel:4}),
               arm=part("brain1Synapse","arm",140,-105,{side:"recv",m:S.org===0?"green":"steel",gates:3,open:S.org===0?3:0,kind:"ex"}),
               hrt=part("brain1Synapse","hrt",140,105,{side:"recv",m:S.org===1?"violet":"steel",gates:3,open:S.org===1?2:0,kind:"in"});
         return {B:[a,arm,hrt],
           W:[{...link(a,arm,{at:-50,z:48}),flow:S.org===0?go2(.9,"green",3):null},
              {...link(a,hrt,{at:-50,z:48}),flow:S.org===1?go2(1.8,"acc",2):null}],
           L:[under(a,"같은 아세틸콜린"),above(arm,"팔 근육 · 수축",{tone:S.org===0?"ok":"mute"}),under(hrt,"심장 · 박동 늦춤",{tone:S.org===1?"sun":"mute"})]};
       }},
      {n:"균형 깨짐",k:"직접 해보기",h:"모자라도, 넘쳐도 불편해져요",
       b:`<p>신경전달물질은 많을수록 좋은 게 아니에요. 너무 적거나 너무 많을 때 신호가 어떻게 달라지는지 봐요.</p>`,
       c:S=>ctl(picks("신호 양 예시","bal",BAL.map(b=>b[0]),S.bal))+`<p>${BAL[S.bal][2]}</p>`,
       r:`실제 뇌에서는 여러 물질이 서로 얽혀 균형을 맞춰요. 이 그림은 균형의 뜻만 보여 주는 단순한 예시예요.`,
       scene:S=>{
         const data=S.bal===0?wave(2,.10,1):S.bal===1?wave(6,.28,2):wave(15,.42,3);
         const a=part("brain1Synapse","sn",-190,0,{side:"send",m:S.bal===1?"acc":"bad",ves:[1,3,4][S.bal],rel:[1,3,6][S.bal]}),
               mon=part("monitor","mn",150,0,{w:180,d:64,h:132,data,st:S.bal===1?"ok":S.bal===0?"busy":"bad"});
         return {B:[a,mon],W:[{...link(a,mon),flow:go2(S.bal===2?.6:S.bal===1?1.3:2.6,S.bal===1?"green":"bad",S.bal+1)}],
           L:[under(a,["방출 적음","적당함","과다 방출"][S.bal]),above(mon,BAL[S.bal][0],{tone:BAL[S.bal][1]})]};
       }},
      {n:"카페인",k:"직접 해보기",h:"커피는 졸림 쪽지의 자리를 막아요",
       b:`<p>깨어 있는 동안 쌓이는 <b>아데노신</b>이 문에 붙으면 졸려요. 커피 속 <b>카페인</b>이 들어오면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("카페인 상태","caf",["카페인 없음","카페인 마심"],S.caf))+
         `<p>${S.caf?"카페인이 아데노신 문에 먼저 끼어들어 <b>자리를 막아요.</b> 졸림 신호가 못 들어가 잠시 잠이 깨요.":"아데노신이 문에 차례로 붙어 뇌에 “이제 쉬자”는 신호를 보내요."}</p>`,
       r:`카페인은 피로를 없애지 않아요. 쌓인 아데노신이 문에 닿지 못하게 잠시 가려 둘 뿐이에요.`,
       scene:S=>{
         const a=part("brain1Synapse","sn",-170,0,{side:"send",m:"violet",ves:3,rel:5,kind:"in"}),
               b=part("brain1Synapse","rc",130,0,{side:"recv",m:S.caf?"sun":"navy",gates:3,open:S.caf?0:3,blk:S.caf,kind:"in"});
         return {B:[a,b],W:[{...link(a,b,{z:48}),tone:S.caf?"cut":"road",flow:S.caf?null:go2(1.3,"acc",3)}],
           L:[under(a,"아데노신 (졸림 신호)"),above(b,S.caf?"카페인이 문 막음":"졸림 신호 도착",{tone:S.caf?"sun":"mute"})]};
       }},
      {n:"세 가지 길",k:"개념",h:"외부 물질이 시냅스를 바꾸는 길",
       b:`<p>외부에서 들어온 물질이 시냅스에 영향을 주는 방법은 크게 셋이에요. <b>열쇠 흉내 내기</b>, <b>문 막기</b>, <b>청소 늦추기</b>예요.</p><p>이런 원리로 약이 몸에서 일하는 이야기는 <b>drug 앱</b>에서 자세히 다뤄요.</p>`,
       r:`모두 시냅스 틈에서 전달물질이 문에 붙는 양이나 시간을 바꾸는 원리예요.`,
       scene:()=>{
         const b1=part("brain1Synapse","w1",-220,0,{w:110,d:96,h:86,side:"recv",m:"green",gates:3,open:3,kind:"ex"}),
               b2=part("brain1Synapse","w2",0,0,{w:110,d:96,h:86,side:"recv",m:"navy",gates:3,open:0,blk:1}),
               b3=part("brain1Synapse","w3",220,0,{w:110,d:96,h:86,side:"send",m:"violet",ves:2,rel:6,pump:0});
         return {B:[b1,b2,b3],L:[above(b1,"1. 열쇠 흉내"),under(b2,"2. 문 막기"),above(b3,"3. 청소 늦추기")]};
       }},
      {n:"균형 맞추기",k:"직접 해보기",h:"하나만 높이면 되는 게 아니에요",legend:SIM,
       b:`<p>켜는 힘과 끄는 힘은 시소 같아요. 두 슬라이더로 균형을 맞춰 보세요.</p>`,
       c:S=>{ const net=S.ex2-S.in2, ok=Math.abs(net)<=1;
         return ctl(range("켜는 힘 (글루탐산)","ex2",S.ex2,1,5,1,S.ex2+"단계","약함","강함")+range("끄는 힘 (가바)","in2",S.in2,1,5,1,S.in2+"단계","약함","강함"))+
           `<p>${ok?"켜는 힘과 끄는 힘이 맞물려 <b>신호가 안정되게 흘러요.</b>":net>1?"켜는 힘만 너무 커서 <b>잡음이 폭주해요.</b> 끄는 힘을 늘려 보세요.":"끄는 힘만 너무 커서 <b>신호가 꺼져 버렸어요.</b>"}</p>`; },
       r:`뇌의 건강은 특정 물질을 무조건 늘리는 게 아니라, 회로마다 켜기와 끄기의 균형을 지키는 데 있어요.`,
       scene:S=>{
         const net=S.ex2-S.in2, ok=Math.abs(net)<=1;
         const b1=part("bar","ex",-210,0,{w:70,d:64,h:S.ex2*34,m:"sun",grow:1}),
               b2=part("bar","in",-60,0,{w:70,d:64,h:S.in2*34,m:"violet",grow:1}),
               mon=part("monitor","mn",175,0,{w:180,d:64,h:132,data:ok?wave(6,.26,7):net>1?wave(16,.44,8):wave(1.5,.06,9),st:ok?"ok":"bad"});
         return {B:[b1,b2,mon],L:[above(b1,`켜기 ${S.ex2}`,{tone:"sun"}),under(b2,`끄기 ${S.in2}`),above(mon,ok?"안정 균형":net>1?"과흥분!":"신호 꺼짐",{tone:ok?"ok":"bad"})],
           V:[[-210,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 3: WIRING ═════════ */
const WIRING=(()=>{
  const RAW=[30,30,30,80,80,80];
  const latResp=lat=>RAW.map((v,i)=>v-(lat/100)*((RAW[i-1]??v)+(RAW[i+1]??v))/2);
  const AB=[[0,0],[1,0],[0,1],[1,1]];
  const practTime=rep=>180+240*Math.exp(-rep/35);
  const NEURONS=8.6e10;
  return {
    id:"wiring",title:"신경 회로",sub:"단순한 뉴런들이 여러 모양으로 이어지면 복잡한 판단을 해내요.",
    legend:SIM,key:"신경 회로 가중치 AND OR 옆 억제 되먹임 고리 860억 인공 신경망",
    init:()=>({step:0,inp:5,wt:2,gate:1,ab:3,lat:40,loop:0,tick:0,rep:30,deg:5}),
    enter:S=>{ S.tick=0; },
    acts:{stepL:S=>{ S.tick=(S.tick+1)%6; }, rstL:S=>{ S.tick=0; }},
    goals:[["뉴런 하나의 판단",0],["AND와 OR 회로 만들기",1],["옆 억제로 윤곽 살리기",2],["되먹임 고리와 반복 학습",4],["뇌의 규모와 인공 신경망",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const sc=S.inp*S.wt; return [["입력 × 굵기",sc,1],["문턱(12)",sc>=12?"발화!":"안 넘음",sc>=12?1:0]]; }
      if(s===1){ const [a,b]=AB[S.ab], out=(a+b)>=(S.gate?2:1); return [["회로",S.gate?"그리고 (AND)":"또는 (OR)",0],["출력",out?"켜짐 1":"꺼짐 0",out?1:0]]; }
      if(s===2){ const r=latResp(S.lat); return [["어두운 경계",r[2].toFixed(1),0],["밝은 경계",r[3].toFixed(1),1]]; }
      if(s===3) return [["고리 종류",S.loop?"끄는 고리":"켜는 고리",0],["박자",S.tick+"박자",1]];
      if(s===4) return [["연습 횟수",S.rep+"번",0],["반응 시간",ms(practTime(S.rep)),1]];
      if(s===5) return [["뉴런 수","약 860억 개",0],["전체 연결","약 "+big(NEURONS*S.deg*1000)+" 개",1]];
      return [["사람 뇌 전력","약 20 W",1]];
    },
    steps:[
      {n:"단순 판단",k:"직접 해보기",h:"뉴런 하나는 합계만 따져요",
       b:`<p>입력에 <b>연결 굵기(가중치)</b>를 곱해 문턱 <b>12</b>를 넘으면 신호를 쏴요.</p>`,
       c:S=>{ const sc=S.inp*S.wt, ok=sc>=12;
         return ctl(range("입력 세기","inp",S.inp,0,10,1,S.inp,"0","10")+range("연결 굵기","wt",S.wt,1,3,1,S.wt+"배","가늘게","굵게"))+
           `<p>${S.inp} × ${S.wt} = <b>${sc}</b>. ${ok?"문턱 12를 넘어 <b>신호를 쐈어요!</b>":"문턱 12보다 작아 신호가 안 나가요. 입력이나 연결을 키워 보세요."}</p>`; },
       r:`연결이 굵으면 작은 입력에도 반응하고, 가늘면 큰 입력이 와야 반응해요.`,
       scene:S=>{
         const sc=S.inp*S.wt, ok=sc>=12;
         const a=part("brain1Neuron","n1",-210,0,{m:"acc",fire:S.inp>0?1:0,thick:S.wt,tag:String(S.inp)}),
               b=part("brain1Neuron","n2",40,0,{m:"acc",fire:ok?1:0,myelin:1,tag:ok?"ON":"OFF"}),
               bar=part("bar","sc",230,0,{w:64,d:58,h:Math.max(8,sc*6.5),m:ok?"sun":"steel",grow:1});
         return {B:[a,b,bar],W:[{...link(a,b),tone:S.wt===3?"sun thick":"road",flow:S.inp?go2(1.2,"sun",S.wt):null}],
           L:[under(a,`입력 ${S.inp} · ${S.wt}배`),under(b,ok?"발화!":"대기",{tone:ok?"sun":"mute"}),above(bar,`합계 ${sc}`,{tone:ok?"sun":""})],
           V:[[230,0,195]]};
       }},
      {n:"그리고·또는",k:"직접 해보기",h:"문턱만 바꿔도 규칙이 달라져요",
       b:`<p>입력 둘(A, B)을 출력 하나에 이어요. 문턱 <b>1</b>은 ‘또는(OR)’, 문턱 <b>2</b>는 ‘그리고(AND)’ 회로가 돼요.</p>`,
       c:S=>{ const [a,b]=AB[S.ab], need=S.gate?2:1, out=a+b>=need;
         return ctl(picks("출력 문턱","gate",["문턱 1 (OR)","문턱 2 (AND)"],S.gate)+picks("입력 A, B","ab",["0, 0","1, 0","0, 1","1, 1"],S.ab))+
           `<p>A(${a}) + B(${b}) = <b>${a+b}</b>. ${out?`문턱 ${need} 이상이라 <b>출력 켜짐!</b>`:`문턱 ${need}보다 작아 <b>출력 꺼짐.</b>`}</p>`; },
       r:`단순한 스위치를 층층이 이으면 얼굴 인식처럼 복잡한 판단도 해내요.`,
       scene:S=>{
         const [a,b]=AB[S.ab], out=a+b>=(S.gate?2:1);
         const na=part("brain1Neuron","na",-180,-105,{m:a?"sun":"navy",fire:a,tag:"A"}),
               nb=part("brain1Neuron","nb",-180,105,{m:b?"sun":"navy",fire:b,tag:"B"}),
               no=part("brain1Neuron","no",130,0,{m:out?"green":"navy",fire:out,myelin:1,tag:S.gate?"AND":"OR"});
         return {B:[na,nb,no],
           W:[{...link(na,no,{at:-20}),flow:a?go2(1,"sun",2):null},{...link(nb,no,{at:-20}),flow:b?go2(1,"sun",2):null}],
           L:[above(na,a?"A = 1":"A = 0",{tone:a?"sun":"mute"}),under(nb,b?"B = 1":"B = 0",{tone:b?"sun":"mute"}),above(no,out?"출력 1 (켜짐)":"출력 0 (꺼짐)",{tone:out?"ok":"mute"})]};
       }},
      {n:"옆 억제",k:"직접 해보기",h:"끄는 이웃이 경계를 또렷하게 해요",
       b:`<p>왼쪽 셋은 어둡고(30), 오른쪽 셋은 밝아요(80). 각 뉴런이 양옆 이웃의 밝기 일부를 깎아 내는 회로를 <b>옆 억제</b>라고 해요.</p>`,
       c:S=>{ const r=latResp(S.lat);
         return ctl(range("이웃을 끄는 비율","lat",S.lat,0,60,10,S.lat+"%","없음","강하게"))+
           `<p>경계 왼쪽은 <b>${r[2].toFixed(1)}</b>로 더 낮아지고, 오른쪽은 <b>${r[3].toFixed(1)}</b>로 이웃(${r[4].toFixed(1)})보다 도드라져요.</p>`; },
       r:`눈 망막과 피부 감각 회로에 이 배선이 있어, 물체의 윤곽과 경계를 훨씬 선명하게 느껴요.`,
       scene:S=>{
         const r=latResp(S.lat), B=chart(r,{sp:76,w:54,d:58,unit:2.2,id:"lt",tone:i=>i===2?"bad":i===3?"sun":i<3?"navy":"acc"});
         const W=S.lat?seq(5,i=>({p:[[B[i].x+27,40,14],[B[i+1].x+27,40,14]],tone:"bad"})):[];
         return {B,W,L:[above(B[2],`어두운 쪽 ${r[2].toFixed(0)}`,{tone:"bad"}),above(B[3],`밝은 쪽 ${r[3].toFixed(0)}`,{tone:"sun"})],
           V:[[0,0,190]]};
       }},
      {n:"되먹임 고리",k:"직접 해보기",h:"출력이 다시 입력으로 돌아와요",legend:EX,
       b:`<p>신호가 <b>고리</b>를 그리며 돌아올 수 있어요. 켜는 고리는 신호를 이어 가고, 끄는 고리는 멈춰 세워요.</p>`,
       c:S=>{ const inh=S.loop===1;
         return ctl(picks("고리 종류","loop",["켜는 고리","끄는 고리"],S.loop)+GAP+act("stepL","한 박자 보내기")+act("rstL","처음으로",1))+
           `<p>${inh?(S.tick<3?"신호가 도는 중이에요. 3번째 뉴런이 브레이크를 걸 거예요.":"3번째 뉴런이 끄는 신호를 보내 <b>과열을 막고 멈췄어요.</b>"):"신호가 고리를 따라 계속 돌며 <b>잠깐 정보를 붙잡아 둬요.</b>"}</p>`; },
       scene:S=>{
         const inh=S.loop===1, active=inh?(S.tick<3?S.tick:-1):S.tick%3;
         const n0=part("brain1Neuron","r0",-170,75,{w:124,d:82,h:48,m:"acc",fire:active===0?1:0,tag:"1"}),
               n1=part("brain1Neuron","r1",170,75,{w:124,d:82,h:48,m:"acc",fire:active===1?1:0,tag:"2"}),
               n2=part("brain1Neuron","r2",0,-120,{w:124,d:82,h:48,m:inh?"bad":"green",fire:active===2?1:0,tag:inh?"−":"+"}),
               all=[n0,n1,n2];
         return {B:all,
           W:[{...link(n0,n1),arrow:1,flow:active===0?go2(.9,"sun",2):null},
              {...link(n1,n2,{turn:"y"}),arrow:1,flow:active===1?go2(.9,"sun",2):null},
              {...link(n2,n0,{turn:"x"}),tone:inh?"bad":"road",arrow:1,flow:active===2?go2(.9,inh?"bad":"green",2):null}],
           L:[under(n0,"1번 뉴런"),under(n1,"2번 뉴런"),above(n2,inh?"3번 (브레이크)":"3번 (이어 주기)",{tone:inh?"bad":"ok"})]};
       }},
      {n:"반복의 힘",k:"직접 해보기",h:"자주 쓰는 길은 넓고 빨라져요",legend:"연습 효과를 보여 주는 단순한 모형이에요.",
       b:`<p>자전거 타기나 악기 연주를 반복하면 같은 회로가 거듭 켜져요. 시냅스가 단단해지고 말이집도 두터워져 반응이 빨라져요.</p>`,
       c:S=>{ const t=practTime(S.rep);
         return ctl(range("반복 연습 횟수","rep",S.rep,0,100,10,S.rep+"번","처음","100번"))+
           `<p>반응 시간이 처음(420 ms)에서 <b>${ms(t)}</b>로 줄었어요. ${S.rep===0?"아직 길이 좁아 서툴러요.":S.rep<50?"반복할수록 신호가 매끄럽게 지나가요.":"자주 쓴 길이 고속도로처럼 빨라졌어요."}</p>`; },
       r:`같이 자주 켜지는 뉴런끼리 연결이 강해지는 원리는 3장에서 더 자세히 배워요.`,
       scene:S=>{
         const t=practTime(S.rep), th=S.rep>=70?3:S.rep>=30?2:1, my=S.rep>=30?1:0;
         const a=part("brain1Neuron","p1",-200,0,{m:"acc",fire:S.rep>=20?1:0,myelin:my,thick:th}),
               b=part("brain1Neuron","p2",35,0,{m:"green",fire:S.rep>=50?1:0,myelin:my,thick:th}),
               bar=part("bar","rt",235,0,{w:64,d:58,h:Math.max(12,(t-100)*.5),m:t<240?"green":"sun",grow:1});
         return {B:[a,b,bar],W:[{...link(a,b),tone:th===3?"sun thick":"road",flow:go2(.5+(t-180)/200,"sun",th)}],
           L:[under(a,my?"말이집 보강됨":"연습 전"),above(bar,ms(t),{tone:t<240?"ok":"sun"})],V:[[235,0,185]]};
       }},
      {n:"뇌의 규모",k:"직접 해보기",h:"뉴런이 몇 개나 이어져 있을까요?",
       b:`<p>사람 뇌에는 뉴런이 약 <b>860억 개</b> 있어요. 뉴런 하나가 이웃 몇천 개와 이어져 있으니, 전체 시냅스 수를 곱해 봐요.</p>`,
       c:S=>{ const tot=NEURONS*S.deg*1000;
         return ctl(range("뉴런 하나당 연결 수","deg",S.deg,1,10,1,num(S.deg*1000)+"개","1,000개","10,000개"))+
           `<p>860억 × ${num(S.deg*1000)} = 약 <b>${big(tot)} 개</b>의 시냅스예요. ${S.deg>=5?"우리 은하의 별 개수(수천억 개)보다 천 배 넘게 많아요.":"연결 수를 늘려 얼마나 커지는지 보세요."}</p>`; },
       r:`860억 개는 2009년 세포 핵을 직접 세어 어림한 값으로 널리 알려져 있어요. 사람과 나이에 따라 차이가 있어요.`,
       scene:S=>{
         const tot=NEURONS*S.deg*1000;
         const br=part("brain1Brain","br",-90,0,{view:"top",hl:"both"}),
               bar=part("bar","cn",195,0,{w:76,d:68,h:18+S.deg*16,m:"sun",grow:1});
         return {B:[br,bar],W:[{...link(br,bar),flow:go2(1,"sun",Math.min(4,Math.ceil(S.deg/2)))}],
           L:[under(br,"뉴런 약 860억 개"),above(bar,`시냅스 약 ${big(tot)} 개`,{tone:"sun"})],V:[[195,0,195]]};
       }},
      {n:"인공 신경망",k:"개념",h:"닮은 점도, 다른 점도 커요",legend:EX,
       b:`<table class="calc"><tr><th></th><th>사람 뇌</th><th>인공 신경망</th></tr><tr><td><b>기본 원리</b></td><td>입력×연결 합해 판단</td><td>입력×가중치 합해 계산</td></tr><tr><td><b>신호 방식</b></td><td>전기 + 화학 물질</td><td>숫자 행렬 곱셈</td></tr><tr><td><b>쓰는 전력</b></td><td>약 20 W (전구 하나)</td><td>큰 모델은 수백 kW 이상</td></tr><tr><td><b>배우기</b></td><td>쓰면서 계속 조정</td><td>학습과 실행을 주로 나눔</td></tr></table><p>인공 신경망이 숫자로 배우는 원리는 <b>dl 앱</b>에서 자세히 다뤄요.</p>`,
       scene:()=>{
         const a=part("brain1Neuron","bio",-165,0,{m:"acc",fire:1,myelin:1}),
               b=part("chip","ai",165,0,{w:104,d:104,h:40,m:"sun",text:"AI",fs:24});
         return {B:[a,b],W:[{...link(a,b),tone:"mute"}],
           L:[above(a,"생물 뉴런 · 약 20 W",{tone:"ok"}),under(b,"인공 신경망 · 숫자 계산",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 4: BRAINMAP ═════════ */
const BRAINMAP=(()=>{
  const LOBES=[
    ["이마엽","front","이마 뒤쪽에 있어요. <b>계획 세우기, 판단, 몸 움직이기</b>를 주로 맡아요."],
    ["마루엽","par","정수리 쪽에 있어요. <b>피부 촉감과 공간 위치</b>를 모아 정리해요."],
    ["관자엽","temp","귀 옆쪽에 있어요. <b>소리 듣기, 말뜻 이해, 기억</b>에 깊게 쓰여요."],
    ["뒤통수엽","occ","머리 뒤쪽에 있어요. <b>눈으로 들어온 빛 정보</b>를 그림으로 풀어요."]
  ];
  const TASKS=[
    ["노래 듣기",2,"귀로 들어온 소리는 <b>관자엽</b>에서 주로 처리해요."],
    ["그림 보기",3,"눈이 보낸 시각 신호는 <b>뒤통수엽</b>에 먼저 모여서 풀려요."],
    ["계획 세우기",0,"앞일을 따지고 결정하는 일은 <b>이마엽</b>이 이끌어요."],
    ["물건 만지기",1,"손끝에 닿은 감촉과 모양은 <b>마루엽</b>이 정리해요."]
  ];
  // 피부 면적 대비 대뇌 감각 피질 비중 어림(설명용)
  const BODY=[
    ["손·손가락",5,28],
    ["입술·혀",2,24],
    ["얼굴",4,14],
    ["몸통·등",36,10],
    ["다리·발",38,12]
  ];
  const SUBS=[
    ["소뇌","cere","대뇌 뒤아래에 있어요. <b>몸의 균형</b>을 잡고 움직임을 부드럽게 다듬어요."],
    ["뇌줄기","stem","척수와 이어진 기둥이에요. <b>숨 쉬기·심장 박동</b>처럼 생명에 꼭 필요한 일을 자동으로 챙겨요."],
    ["대뇌","all","뇌의 가장 큰 겉덩어리예요. <b>생각, 기억, 말, 감각</b>을 폭넓게 맡아요."]
  ];
  const ACTS=[
    ["날아오는 공 잡기","occ,par,front,cere","뒤통수엽(보기), 마루엽(거리 가늠), 이마엽(움직임), 소뇌(균형)가 <b>함께 켜져요.</b>"],
    ["질문 듣고 대답하기","temp,front,par","관자엽(말 듣기), 마루엽(뜻 연결), 이마엽(말 만들기)이 <b>줄줄이 이어져요.</b>"],
    ["음악 들으며 걷기","temp,front,cere","관자엽(음악), 이마엽(발걸음), 소뇌(박자와 균형)가 <b>동시에 일해요.</b>"]
  ];
  return {
    id:"brainmap",title:"뇌 지도",sub:"뇌의 구역마다 주로 맡는 일이 다르지만, 늘 함께 손발을 맞춰요.",
    legend:"원리를 설명하려고 단순하게 만든 예시예요.",key:"이마엽 마루엽 관자엽 뒤통수엽 몸 지도 반구 뇌량 소뇌 뇌줄기",
    init:()=>({step:0,lobe:0,task:0,pickL:2,partB:0,hand:0,subB:0,actB:0}),
    enter:S=>{ S.pickL=0; },
    goals:[["대뇌의 네 엽",0],["구역별 역할 짝짓기",1],["감각 몸 지도의 넓이",2],["좌우 반구와 소뇌·뇌줄기",4],["함께 일하는 뇌",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 구역",LOBES[S.lobe][0],1]];
      if(s===1){ const ok=S.pickL===TASKS[S.task][1]; return [["상황",TASKS[S.task][0],0],["판정",ok?"맞아요!":"다시 골라 봐요",ok?1:0]]; }
      if(s===2){ const [nm,sk,cx]=BODY[S.partB]; return [[nm,`피부 ${sk}% · 뇌 ${cx}%`,0],["면적당 밀도",(cx/sk).toFixed(1)+"배",1]]; }
      if(s===3) return [["움직이는 손",S.hand?"왼손":"오른손",0],["주로 일하는 쪽",S.hand?"오른반구":"왼반구",1]];
      if(s===4) return [["살펴본 곳",SUBS[S.subB][0],1]];
      if(s===5) return [["알아낸 방법","관찰 → 뇌 촬영",0]];
      return [["켜진 구역 수",ACTS[S.actB][1].split(",").length+"곳 함께",1]];
    },
    steps:[
      {n:"네 구역",k:"직접 해보기",h:"대뇌 겉면은 네 엽으로 나눠요",
       b:`<p>대뇌 겉면은 지도처럼 크게 <b>네 엽</b>으로 나눠 불러요. 버튼을 눌러 위치와 맡은 일을 하나씩 살펴봐요.</p>`,
       c:S=>ctl(picks("구역 고르기","lobe",LOBES.map(l=>l[0]),S.lobe))+`<p>${LOBES[S.lobe][2]}</p>`,
       r:`이마엽(전두엽), 마루엽(두정엽), 관자엽(측두엽), 뒤통수엽(후두엽)이라는 한자 이름도 자주 써요.`,
       scene:S=>{
         const b=part("brain1Brain","br",0,0,{w:250,d:165,h:150,view:"side",hl:LOBES[S.lobe][1]});
         return {B:[b],L:[above(b,LOBES[S.lobe][0],{tone:"sun"}),{id:"dir",x:-170,y:40,z:0,dy:20,text:"← 앞쪽 (이마)",tone:"mute"},{id:"bk",x:175,y:40,z:0,dy:20,text:"뒤쪽 →",tone:"mute"}]};
       }},
      {n:"일 짝짓기",k:"직접 해보기",h:"이 일은 어느 엽이 주로 맡을까요?",
       b:`<p>일상에서 겪는 일을 골라, 그 정보를 가장 먼저 다루는 구역과 짝지어 보세요.</p>`,
       c:S=>{ const ok=S.pickL===TASKS[S.task][1];
         return ctl(picks("상황","task",["노래","그림","계획","촉감"],S.task)+picks("어느 엽일까요?","pickL",LOBES.map(l=>l[0]),S.pickL))+
           `<p>${ok?TASKS[S.task][2]:`<b>${TASKS[S.task][0]}</b>에 어울리는 구역을 다시 골라 보세요.`}</p>`; },
       scene:S=>{
         const ok=S.pickL===TASKS[S.task][1];
         const ic=["bell","eye","gear","star"][S.task];
         const card=part("monitor","tk",-205,0,{w:116,d:58,h:104,icon:ic,c:ok?"#5fe08a":"#ffc94d"}),
               br=part("brain1Brain","br",95,0,{w:230,d:155,h:140,view:"side",hl:LOBES[S.pickL][1]});
         return {B:[card,br],W:[{...link(card,br),flow:go2(1.1,ok?"green":"sun",2)}],
           L:[under(card,TASKS[S.task][0]),above(br,ok?`${LOBES[S.pickL][0]} 맞아요!`:`${LOBES[S.pickL][0]}?`,{tone:ok?"ok":"sun"})]};
       }},
      {n:"몸 지도",k:"직접 해보기",h:"예민한 곳일수록 뇌 자리가 넓어요",legend:"감각 지도의 넓이 차이를 보여 주는 어림 비율이에요.",
       b:`<p>마루엽에는 몸 부위를 맡는 <b>몸 지도</b>가 있어요. 피부 면적이 넓다고 뇌 자리도 넓은 건 아니에요.</p>`,
       c:S=>{ const [nm,sk,cx]=BODY[S.partB], ratio=(cx/sk).toFixed(1);
         return ctl(picks("몸 부위","partB",BODY.map(b=>b[0]),S.partB))+
           `<p>${nm}: 피부 <b>${sk}%</b>, 뇌 자리 <b>${cx}%</b> (면적당 <b>${ratio}배</b>). ${cx>sk?"감각 세포가 빽빽해 뇌 자리가 넓어요.":"감각 세포가 듬성해 뇌 자리는 작아요."}</p>`; },
       r:`손과 입술을 크게 그린 모형을 ‘호문쿨루스’라고 해요. 2장 피부 레슨에서 직접 확인해요.`,
       scene:S=>{
         const B=[];
         BODY.forEach(([,sk,cx],i)=>{
           const x=-210+i*105, sel=i===S.partB;
           B.push(part("bar","sk"+i,x,-42,{w:36,d:36,h:Math.max(8,sk*3.8),m:sel?"navy":"steel",grow:1}));
           B.push(part("bar","cx"+i,x,42,{w:36,d:36,h:Math.max(8,cx*4.8),m:sel?"sun":"acc",grow:1}));
         });
         const [nm,sk,cx]=BODY[S.partB];
         return {B,
           L:[above(B[S.partB*2],`피부 ${sk}%`,{tone:"mute"}),under(B[S.partB*2+1],`${nm} · 뇌 ${cx}%`,{tone:"sun"})],
           V:[[0,0,175]]};
       }},
      {n:"두 반구",k:"직접 해보기",h:"왼반구와 오른반구가 서로 이어져요",
       b:`<p>대뇌는 <b>왼반구</b>와 <b>오른반구</b>로 나뉘어요. 몸을 움직이는 길은 대부분 엇갈려 반대쪽 반구가 맡아요.</p>`,
       c:S=>ctl(picks("어느 손을 움직일까요?","hand",["오른손 움직이기","왼손 움직이기"],S.hand))+
         `<p>${S.hand?"<b>왼손</b>을 움직일 때는 주로 <b>오른반구</b>가 신호를 보내요.":"<b>오른손</b>을 움직일 때는 주로 <b>왼반구</b>가 신호를 보내요."} 가운데 다리(<b>뇌량</b>)가 두 반구의 소식을 쉴 새 없이 이어 줘요.</p>`,
       r:`‘좌뇌형·우뇌형 인간’ 같은 말은 지나친 단순화예요. 두 반구는 뇌량으로 묶여 늘 함께 일해요.`,
       scene:S=>{
         const br=part("brain1Brain","br",0,-85,{w:230,d:135,h:115,view:"top",hl:S.hand?"right":"left"}),
               lh=part("pad","lh",-155,115,{w:110,d:68,h:18,m:S.hand?"sun":"steel",text:"왼손",fs:16}),
               rh=part("pad","rh",155,115,{w:110,d:68,h:18,m:S.hand?"steel":"sun",text:"오른손",fs:16});
         // 교차 경로: 왼반구(-55,-20) -> 오른손(155,80), 오른반구(55,-20) -> 왼손(-155,80)
         return {B:[br,lh,rh],
           W:[{p:[[-55,-15,12],[155,82,12]],tone:S.hand?"mute":"sun",arrow:1,flow:S.hand?null:go2(1.1,"sun",2)},
              {p:[[55,-15,12],[-155,82,12]],tone:S.hand?"sun":"mute",arrow:1,flow:S.hand?go2(1.1,"sun",2):null}],
           L:[above(br,S.hand?"오른반구 → 왼손":"왼반구 → 오른손",{tone:"sun"}),under(lh,"왼손"),under(rh,"오른손")]};
       }},
      {n:"소뇌와 줄기",k:"직접 해보기",h:"대뇌 아래에도 숨은 일꾼이 있어요",
       b:`<p>뇌는 대뇌만 있는 게 아니에요. 뒤아래의 <b>소뇌</b>와 척수로 이어지는 <b>뇌줄기</b>가 몸의 기본을 튼튼히 지켜 줘요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","subB",SUBS.map(x=>x[0]),S.subB))+`<p>${SUBS[S.subB][2]}</p>`,
       r:`소뇌는 부피는 뇌의 약 10%이지만 뉴런 수는 절반 이상이 몰려 있을 만큼 빽빽해요.`,
       scene:S=>{
         const br=part("brain1Brain","br",-85,0,{w:235,d:155,h:140,view:"side",hl:SUBS[S.subB][1]}),
               info=part("monitor","inf",195,0,{w:130,d:58,h:108,icon:["loop","heart","bolt"][S.subB],c:"#7cc4ff"});
         return {B:[br,info],W:[{...link(br,info),flow:go2(1.2,"sun",2)}],
           L:[above(br,SUBS[S.subB][0],{tone:"sun"}),under(info,["균형·동작","숨·심장","생각·기억"][S.subB])]};
       }},
      {n:"지도 그리기",k:"개념",h:"뇌 지도는 어떻게 알게 됐을까요?",
       b:`<p>옛날에는 사고로 뇌의 특정 자리가 다친 뒤 어떤 기능이 달라지는지 관찰해 구역별 역할을 알아냈어요.</p><p>요즘은 다치지 않아도 <b>뇌파</b>와 <b>MRI</b>로 살아 있는 뇌가 일하는 모습을 안전하게 살펴봐요.</p>`,
       r:`19세기 의사들은 왼쪽 이마엽 일부가 다친 뒤 말하기가 어려워진 기록으로 언어 구역의 단서를 찾았어요.`,
       scene:()=>{
         const br=part("brain1Brain","br",-175,0,{w:205,d:140,h:126,view:"side",hl:"front"}),
               doc=part("doc","nt",40,-60,{w:58,d:22,h:76,m:"white"}),
               mon=part("monitor","sc",205,40,{w:136,d:58,h:112,icon:"eye",c:"#5fe08a"});
         return {B:[br,doc,mon],W:[link(br,doc),link(doc,mon)],
           L:[under(br,"관찰된 구역"),above(doc,"옛 기록"),under(mon,"요즘 뇌 촬영",{tone:"ok"})]};
       }},
      {n:"함께 일해요",k:"직접 해보기",h:"한 구역이 혼자 일하지 않아요",
       b:`<p>뇌 지도는 역할 분담표이지, 따로 노는 방이 아니에요. 일상 행동을 고르면 <b>여러 구역이 동시에</b> 켜지는 걸 볼 수 있어요.</p>`,
       c:S=>ctl(picks("일상 행동","actB",ACTS.map(a=>a[0]),S.actB))+`<p>${ACTS[S.actB][2]}</p>`,
       r:`그래서 뇌를 ‘부품 상자’보다 수많은 구역이 신호를 주고받는 <b>연결망</b>으로 이해하는 편이 정확해요.`,
       scene:S=>{
         const hl=ACTS[S.actB][1], n=hl.split(",").length;
         const br=part("brain1Brain","br",-60,0,{w:245,d:165,h:145,view:"side",hl}),
               bar=part("bar","cnt",205,0,{w:68,d:62,h:n*36,m:"sun",grow:1});
         return {B:[br,bar],W:[{...link(br,bar),flow:go2(1,"sun",n)}],
           L:[above(br,ACTS[S.actB][0],{tone:"sun"}),under(bar,`${n}곳이 함께 작동`,{tone:"ok"})],V:[[205,0,170]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 5: EEG ═════════ */
const EEG=(()=>{
  // 1초 구간의 뇌파 파형(0~1 정규화)을 진동수(hz)와 크기(amp)로 계산
  const wave=(hz,amp,seed=1)=>{ const r=rng(seed); return seq(48,i=>Math.max(.07,Math.min(.93,.5+amp*Math.sin(i/47*hz*Math.PI*2)+(r()-.5)*amp*.18))); };
  const BANDS=[
    ["델타 (Delta)",2,"1~4 Hz",.40,"아주 느리고 물결이 커요. <b>깊은 잠</b>에 들었을 때 주로 나타나요."],
    ["세타 (Theta)",6,"4~8 Hz",.28,"조금 느린 물결이에요. <b>졸릴 때나 얕은 잠</b>에서 자주 보여요."],
    ["알파 (Alpha)",10,"8~13 Hz",.25,"고르고 편안한 물결이에요. <b>눈을 감고 쉴 때</b> 뒤통수 쪽에서 또렷해요."],
    ["베타 (Beta)",20,"13~30 Hz",.14,"작고 빠른 물결이에요. <b>깨어 집중하고 생각할 때</b> 많아져요."]
  ];
  const SLEEP=[
    ["깨어 있음",20,.14,"베타파 위주","눈을 뜨고 활동할 때는 작고 빠른 물결이 나와요."],
    ["얕은 잠",6,.26,"세타파 증가","잠들기 시작하면 물결이 차츰 느려지고 커져요."],
    ["깊은 잠",2,.42,"델타파 위주","아주 느리고 큰 물결이 나오며 뇌와 몸이 푹 쉬어요."],
    ["꿈꾸는 잠 (REM)",18,.15,"빠른 파형","몸은 쉬고 있지만 뇌파는 깨어 있을 때처럼 빨라져요."]
  ];
  const READ=[
    ["파형 A",2,.41,0,"1초에 약 2번 크게 출렁이는 <b>델타파</b>예요. 깊은 잠 상태에 가까워요."],
    ["파형 B",10,.26,1,"1초에 약 10번 고르게 흔들리는 <b>알파파</b>예요. 눈 감고 편히 쉴 때 잘 보여요."],
    ["파형 C",22,.13,2,"1초에 20번 넘게 작고 빠르게 떠는 <b>베타파</b>예요. 집중해 생각할 때 특징이에요."]
  ];
  // 깊이별 5개 전극에 잡히는 상대 세기
  const SPREAD=[[18,46,95,48,18],[44,54,60,54,44]];
  return {
    id:"eeg",title:"뇌파로 보는 뇌",sub:"머리에 센서를 붙여 뇌가 내는 미세한 전기 물결을 읽어 봐요.",
    legend:SIM,key:"뇌파 EEG 델타 세타 알파 베타 진동수 헤르츠 잠 MRI 해상도",
    init:()=>({step:0,band:2,eyes:0,slp:2,dep:0,goalE:0,q:0,ansE:0}),
    enter:S=>{ S.ansE=0; },
    goals:[["머리 겉에서 재는 전기",0],["느린 파와 빠른 파",1],["눈 감기와 잠의 뇌파",3],["뇌파의 한계와 MRI 비교",5],["파형 보고 상태 맞히기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["재는 신호","수십 µV 전기",0],["방식","두피 전극",1]];
      if(s===1){ const [nm,hz]=BANDS[S.band]; return [[nm.split(" ")[0],hz+" Hz",1],["한 물결 시간",Math.round(1000/hz)+" ms",0]]; }
      if(s===2) return [["눈 상태",S.eyes?"감고 휴식":"뜨고 보기",0],["주된 뇌파",S.eyes?"알파 (약 10 Hz)":"베타 (약 20 Hz)",1]];
      if(s===3){ const [,hz,,tag]=SLEEP[S.slp]; return [["주된 파형",tag,1],["대표 진동수",hz+" Hz",0]]; }
      if(s===4) return [["신호 깊이",S.dep?"깊은 곳":"겉면",0],["자리 찾기",S.dep?"넓게 퍼져 흐림":"비교적 모임",1]];
      if(s===5) return [["추천 도구",S.goalE?"기능 MRI":"뇌파 (EEG)",1],["강점",S.goalE?"자리 1~2 mm":"시간 1 ms",0]];
      const ok=S.ansE===READ[S.q][3];
      return [["문제",READ[S.q][0],0],["판정",ok?"맞아요!":"다시 살펴봐요",ok?1:0]];
    },
    steps:[
      {n:"겉에서 재기",k:"개념",h:"수많은 뉴런이 함께 내는 물결",legend:EX,
       b:`<p>경기장 밖에서는 한 사람의 목소리는 안 들리지만, 관중 수만 명이 같이 외치면 들려요. 뇌도 똑같아요.</p><p>뉴런 수만 개가 동시에 낸 작은 전기 물결을 머리 겉 전극으로 잰 것이 <b>뇌파(EEG)</b>예요.</p>`,
       r:`두피에서 재는 전압은 보통 10~100 마이크로볼트(µV)로, 건전지(1.5 V)의 약 10만 분의 1만큼 아주 작아요.`,
       scene:()=>{
         const br=part("brain1Brain","br",-155,0,{w:215,d:145,h:132,view:"side",hl:"all",eeg:1}),
               mon=part("monitor","mn",165,0,{w:185,d:64,h:136,data:wave(9,.26,3),st:"ok"});
         return {B:[br,mon],W:[{...link(br,mon,{z:70}),flow:go2(1.1,"sun",2)}],
           L:[under(br,"두피 전극"),above(mon,"뇌파 파형 (µV)",{tone:"ok"})]};
       }},
      {n:"느린 파·빠른 파",k:"직접 해보기",h:"1초에 몇 번 흔들리느냐로 나눠요",
       b:`<p>뇌파는 1초에 흔들리는 횟수(<b>진동수, Hz</b>)에 따라 이름을 붙여요. 네 가지 대표 뇌파를 눌러 비교해 보세요.</p>`,
       c:S=>{ const [nm,hz,rngT,,desc]=BANDS[S.band];
         return ctl(picks("뇌파 종류","band",["델타","세타","알파","베타"],S.band))+
           `<p><b>${nm}</b>: ${rngT}, 한 번 출렁이는 데 약 <b>${Math.round(1000/hz)} ms</b>. ${desc}</p>`; },
       r:`실제 뇌파에는 여러 빠르기의 물결이 늘 섞여 있어요. 어떤 빠르기가 두드러지느냐로 상태를 살피는 거예요.`,
       scene:S=>{
         const [nm,hz,,amp]=BANDS[S.band];
         const mon=part("monitor","mn",-95,0,{w:235,d:68,h:158,data:wave(hz,amp,S.band+11),st:S.band===3?"busy":"ok"}),
               bHz=part("bar","hz",160,0,{w:54,d:54,h:12+hz*7.5,m:"sun",grow:1}),
               bAm=part("bar","am",255,0,{w:54,d:54,h:12+amp*320,m:"acc",grow:1});
         return {B:[mon,bHz,bAm],
           L:[above(mon,`${nm.split(" ")[0]} · ${hz} Hz`,{tone:"sun"}),under(bHz,`빠르기 ${hz} Hz`),above(bAm,"물결 크기",{tone:"mute"})],
           V:[[255,0,180]]};
       }},
      {n:"눈 감기",k:"직접 해보기",h:"눈만 감아도 파형이 바뀌어요",
       b:`<p>눈을 뜨면 뒤통수엽 뉴런들이 각자 바쁘게 일해요. 눈을 감고 편히 쉬면 발을 맞춰 <b>알파파</b>가 또렷해져요.</p>`,
       c:S=>ctl(picks("눈 상태","eyes",["눈 뜨고 보기","눈 감고 쉬기"],S.eyes))+
         `<p>${S.eyes?"뒤통수 쪽 전극에 1초에 약 <b>10번</b> 고르게 흔들리는 <b>알파파</b>가 크게 올라와요.":"시각 정보가 쏟아져 작고 빠른 <b>베타파(약 20 Hz)</b>가 우세해요."}</p>`,
       r:`1920년대 한스 베르거가 사람 뇌파를 처음 기록했을 때도 눈을 감았다 뜰 때 바뀌는 알파파를 가장 먼저 확인했어요.`,
       scene:S=>{
         const shut=S.eyes===1;
         const br=part("brain1Brain","br",-160,0,{w:210,d:140,h:130,view:"side",hl:"occ",eeg:1}),
               mon=part("monitor","mn",165,0,{w:195,d:64,h:142,data:wave(shut?10:20,shut?.30:.13,shut?21:22),st:shut?"ok":"busy"});
         return {B:[br,mon],W:[{...link(br,mon,{z:70}),flow:go2(shut?1.3:.7,shut?"green":"sun",2)}],
           L:[under(br,"뒤통수엽 측정"),above(mon,shut?"알파파 (약 10 Hz)":"베타파 (약 20 Hz)",{tone:shut?"ok":"sun"})]};
       }},
      {n:"잠의 물결",k:"직접 해보기",h:"잠이 깊어질수록 물결이 느려져요",
       b:`<p>잠자는 동안 뇌파는 크게 달라져요. 단계를 골라 빠르기와 물결 크기가 어떻게 변하는지 확인해 보세요.</p>`,
       c:S=>{ const [nm,hz,,tag,desc]=SLEEP[S.slp];
         return ctl(picks("잠의 단계","slp",SLEEP.map(x=>x[0]),S.slp))+
           `<p><b>${nm}</b> (${tag}, 약 ${hz} Hz): ${desc}</p>`; },
       r:`잠의 주기와 몸이 회복되는 이야기는 <b>body 앱</b>의 잠 레슨에서 이어져요.`,
       scene:S=>{
         const [,hz,amp,tag]=SLEEP[S.slp];
         const mon=part("monitor","mn",-95,0,{w:235,d:68,h:158,data:wave(hz,amp,S.slp+31),st:S.slp===2?"ok":S.slp===3?"busy":"ok"}),
               bHz=part("bar","hz",160,0,{w:54,d:54,h:12+hz*7.5,m:"sun",grow:1}),
               bAm=part("bar","am",255,0,{w:54,d:54,h:12+amp*320,m:"violet",grow:1});
         return {B:[mon,bHz,bAm],
           L:[above(mon,tag,{tone:"sun"}),under(bHz,`빠르기 ${hz} Hz`),above(bAm,"물결 크기",{tone:"mute"})],
           V:[[255,0,180]]};
       }},
      {n:"뇌파의 한계",k:"직접 해보기",h:"언제는 잘 알지만, 어디는 흐려요",
       b:`<p>전기가 두개골을 지나며 사방으로 퍼져요. 신호가 뇌 겉면에서 나올 때와 깊은 곳에서 나올 때를 비교해 봐요.</p>`,
       c:S=>ctl(picks("신호의 위치","dep",["뇌 겉면 (피질)","뇌 깊은 곳"],S.dep))+
         `<p>${S.dep?"깊은 곳 신호는 두개골을 지나며 넓게 퍼져 <b>어느 자리에서 나왔는지 짚기 어려워요.</b>":"겉면 신호는 가까운 전극에 강하게 잡히지만, 그래도 수 cm 범위로 퍼져 보여요."}</p>`,
       r:`뇌파는 1,000분의 1초(1 ms) 단위로 빠르게 따라가지만, 정확한 위치를 짚는 힘은 약해요.`,
       scene:S=>{
         const v=SPREAD[S.dep];
         const br=part("brain1Brain","br",-195,0,{w:195,d:135,h:115,view:"top",hl:S.dep?"both":"left",eeg:1});
         const B=chart(v,{x:35,y:0,sp:64,w:46,d:54,unit:1.6,id:"sp",tone:i=>i===2&&!S.dep?"sun":"acc"});
         return {B:[br,...B],
           L:[under(br,S.dep?"깊은 곳 신호":"겉면 신호"),above(B[2],S.dep?"전극마다 비슷하게 퍼짐":"가운데 전극에 집중",{tone:S.dep?"bad":"sun"})],
           V:[[290,0,175]]};
       }},
      {n:"MRI와 비교",k:"직접 해보기",h:"빠른 뇌파, 또렷한 MRI",legend:EX,
       b:`<p><b>뇌파</b>는 반응 시각을 1 ms 단위로 잡고, <b>기능 MRI</b>는 혈류 변화로 자리를 1~2 mm까지 또렷이 그려요.</p>`,
       c:S=>ctl(picks("무엇을 알고 싶나요?","goalE",["0.01초 순간 반응","정확한 활동 자리"],S.goalE))+
         `<p>${S.goalE?"어느 구역이 켜졌는지 <b>정확한 자리</b>가 중요하니 <b>기능 MRI</b>가 어울려요. 대신 1~2초쯤 느려요.":"소리를 듣고 <b>몇 ms 만에</b> 반응했는지 보려면 빠른 <b>뇌파(EEG)</b>가 어울려요."}</p>`,
       r:`MRI와 CT가 몸속 사진을 찍는 원리는 <b>medical 앱</b>에서 자세히 다뤄요.`,
       scene:S=>{
         const eegOk=S.goalE===0;
         const m1=part("monitor","eeg",-165,0,{w:160,d:62,h:126,data:wave(14,.25,41),st:eegOk?"ok":"off"}),
               m2=part("tower","mri",165,0,{w:116,d:96,h:132,m:eegOk?"steel":"acc",st:eegOk?"off":"ok",icon:"search"});
         return {B:[m1,m2],
           L:[above(m1,"뇌파 · 시간 1 ms",{tone:eegOk?"ok":"mute"}),under(m1,"자리 수 cm"),
              above(m2,"기능 MRI · 자리 1~2 mm",{tone:eegOk?"mute":"ok"}),under(m2,"시간 1~2초")]};
       }},
      {n:"파형 읽기",k:"직접 해보기",h:"물결만 보고 상태를 맞혀 봐요",
       b:`<p>1초짜리 뇌파 물결의 빠르기와 크기를 보고 어떤 상태인지 맞혀 보세요.</p>`,
       c:S=>{ const [,hz,,ans,why]=READ[S.q], ok=S.ansE===ans;
         return ctl(picks("파형 고르기","q",READ.map(x=>x[0]),S.q)+picks("어떤 상태일까요?","ansE",["델타·잠","알파·휴식","베타·집중"],S.ansE))+
           `<p>${ok?why:`1초에 몇 번 출렁이는지(${hz} Hz)와 물결 높이를 다시 보고 골라 보세요.`}</p>`; },
       r:`실제 판독에서는 여러 전극과 눈·근육 신호까지 함께 살펴 잡음을 걸러 내요.`,
       scene:S=>{
         const [nm,hz,amp,ans]=READ[S.q], ok=S.ansE===ans;
         const mon=part("monitor","mn",-65,0,{w:250,d:70,h:164,data:wave(hz,amp,S.q+51),st:ok?"ok":"busy"}),
               bHz=part("bar","hz",205,0,{w:64,d:58,h:12+hz*7,m:ok?"green":"sun",grow:1});
         return {B:[mon,bHz],
           L:[above(mon,ok?`${nm} · 맞아요!`:`${nm} (1초 구간)`,{tone:ok?"ok":"sun"}),under(bHz,`약 ${hz} Hz`)],
           V:[[205,0,180]]};
       }}
    ]
  };
})();
