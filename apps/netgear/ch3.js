"use strict";
/* ═════════ 3장 상자 안 구조와 처리 순서 ═════════ */

/* ───────── 3장 전용 실물 부품 (최대 3개) ───────── */
// 라인카드: 앞면 포트와 LED, 기판 위 전달 칩(ASIC)
ART.netgear3Card=function(w,d,h,o){
  const m=mat(o,"teal"), st=o.st||"ok", n=o.ports||4, bh=h*.46;
  let s=cube(0,0,0,w,d,bh,m);
  // 앞면 포트 패널
  s+=onF(w*.04,bh*.12,w*.92,bh*.76,d,"#1b263b",'class="k"');
  for(let i=0;i<n;i++){
    const px=w*(.08+i*.84/n), pw=w*.84/n*.72;
    const lit=st!=="off"&&(o.act===undefined||i<o.act);
    s+=onF(px,bh*.22,pw,bh*.38,d,"#0c1220",'class="k"')
      +onF(px+pw*.2,bh*.68,pw*.35,bh*.15,d,lit?LED[st]:"#46536c",lit?`class="n led l${i%3}"`:NOL);
  }
  // 기판 위 전달 칩
  const cm=o.st==="off"?MAT.off:MAT[o.cm||"navy"];
  s+=cube(w*.2,d*.14,bh,w*.6,d*.54,h-bh,cm)
    +onT(w*.28,d*.22,w*.44,d*.38,h,"rgba(255,255,255,.16)");
  if(o.chipTxt) s+=word(o.chipTxt,"T",w*.5,d*.41,h,o.fs||15,"#fff",1);
  else s+=ico(o.icon||"bolt","T",w*.5,d*.41,h,Math.min(w,d)*.32,"#fff",2.2);
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.75,38,"#ff6b57",4);
  return s;
};
SIZE.netgear3Card=[108,86,38];

// 스위치 패브릭: 카드를 서로 잇는 크로스바 격자 상자
ART.netgear3Fabric=function(w,d,h,o){
  const m=mat(o,"violet"), st=o.st||"ok", ln=o.lanes||3;
  let s=cube(0,0,0,w,d,h,m);
  s+=onT(w*.09,d*.09,w*.82,d*.82,h,"#182238",'class="k"');
  for(let i=0;i<ln;i++){
    const k=.2+i*.6/(ln-1||1);
    const hc=st==="bad"?"#ff6b57":st==="busy"?"#ffc94d":"#7cc4ff";
    s+=line([[w*.13,d*k,h],[w*.87,d*k,h]],hc,2.2)
      +line([[w*k,d*.13,h],[w*k,d*.87,h]],hc,2.2);
    for(let j=0;j<ln;j++){
      const kj=.2+j*.6/(ln-1||1), on=o.hot===undefined?i===j:(i+j)%ln===o.hot%ln;
      s+=disc(w*k,d*kj,h,on?4.2:2.4,on?(st==="bad"?"#ff6b57":"#ffd166"):"#4b5e80",NOL);
    }
  }
  for(let i=0;i<4;i++){
    s+=onF(w*(.14+i*.2),h*.28,w*.12,h*.44,d,"rgba(15,23,42,.45)")
      +onR(d*(.14+i*.2),h*.28,d*.12,h*.44,w,"rgba(15,23,42,.45)");
  }
  return s;
};
SIZE.netgear3Fabric=[114,114,44];

// 파이프라인 칸: 한 클럭 작업을 맡는 처리 칸
ART.netgear3Stage=function(w,d,h,o){
  const m=mat(o,"navy"), st=o.st||"ok", bh=h*.54;
  let s=cube(0,0,0,w,d,bh,m);
  // 양옆 가이드 벽과 위쪽 통과 슬롯
  s+=cube(0,0,bh,w,d*.14,h-bh,MAT.steel)
    +cube(0,d*.86,bh,w,d*.14,h-bh,MAT.steel)
    +onT(w*.06,d*.18,w*.88,d*.64,bh,"rgba(12,18,34,.35)");
  // 앞면 LED 띠와 배지
  s+=onF(w*.08,bh*.68,w*.84,bh*.16,d,st==="off"?"#6b7280":LED[st],st==="off"?NOL:`class="n led l0"`);
  if(o.badge) s+=word(o.badge,"F",w*.5,d,bh*.35,o.fs||14,"#fff",o.mono);
  else if(o.icon) s+=ico(o.icon,"F",w*.5,d,bh*.36,bh*.5,"#fff",2.2);
  // 칸 안에 머무는 패킷
  if(o.pkt){
    const pm=MAT[o.pkt.m||"sun"];
    s+=cube(w*.2,d*.24,bh+1,w*.6,d*.52,h-bh+8,pm);
    if(o.pkt.t) s+=word(o.pkt.t,"T",w*.5,d*.5,h+9,o.pkt.fs||14,"#23211d",1);
  }
  return s;
};
SIZE.netgear3Stage=[88,74,50];

/* ───────── 레슨 1: 두뇌와 근육 (PLANES) ───────── */
const PLANES=(()=>{
  const RATES=[1e4,1e5,1e6,1e7], CPU_CAP=5e5, ASIC_CAP=1e8;
  const WSTEP=[
    ["이웃 라우터가 새 경로를 알려 줘요.","198.51.100.0/24는 이제 포트 2가 더 가깝다는 소식이 제어 평면 CPU로 들어왔어요."],
    ["CPU가 경로표(RIB)를 고쳐요.","여러 이웃에게 받은 정보를 견주어 가장 좋은 길 하나를 고릅니다."],
    ["CPU가 칩의 전달표(FIB)에 새 값을 써요.","결정된 출구(포트 2)만 추려 데이터 평면 칩의 표에 복사해요."],
    ["칩이 새 표를 보고 패킷을 바로 보내요.","이제 198.51.100.5 패킷이 오면 CPU를 부르지 않고 칩이 곧장 포트 2로 내보내요."]
  ];
  const SPLIT=[
    ["정상 작동","CPU는 이웃과 경로 소식을 주고받고, 칩은 표를 보며 패킷을 쉼 없이 날라요."],
    ["CPU가 경로를 다시 계산 중","네트워크가 출렁여 CPU 사용률이 95%까지 올랐어요. 그래도 칩은 기존 표로 패킷을 계속 보내요."],
    ["CPU 소프트웨어 잠시 재시작","제어 프로그램이 잠깐 다시 켜져도, 칩 표가 살아 있으면 기존 길로 가는 패킷은 끊기지 않아요."]
  ];
  const CFGS=[
    ["198.51.100.0/24 → 포트 1","포트 1","ok","표 첫 줄이 포트 1로 적혀 있어요. 회로는 그대로이고 이 칸만 읽어요."],
    ["198.51.100.0/24 → 포트 2","포트 2","sun","표 첫 줄의 값만 포트 2로 덮어썼어요. 회로를 바꾼 게 아니라 표 값만 고친 거예요."],
    ["198.51.100.0/24 → 버림","버림","bad","행동 칸을 ‘버림’으로 덮어쓰자 같은 회로가 곧바로 패킷을 걸러 내요."]
  ];
  const USES=[
    ["작은 사무실 VPN","소프트웨어 라우터","속도는 수백 Mbps면 충분하고 새 기능을 자주 바꿔야 해요. 일반 CPU로 유연하게 돌리기 좋아요."],
    ["대형 통신사 백본","전용 칩 라우터","초당 수억 개 패킷을 끊김 없이 보내야 해요. 고정 회로와 빠른 표를 쓰는 전용 칩이 알맞아요."],
    ["새 프로토콜 실험실","소프트웨어 라우터","헤더 규칙을 날마다 고쳐 시험해야 해요. 칩을 새로 만들 수 없으니 소프트웨어로 실험해요."]
  ];
  return {
    id:"planes",title:"두뇌와 근육",sub:"길을 생각하는 CPU와 패킷을 나르는 칩은 따로 일해요.",legend:EX,
    key:"제어 평면 데이터 평면 control plane data plane ASIC FIB RIB CPU 소프트웨어 라우터",
    init:()=>({step:0,rate:2,mode:1,ws:0,sp:0,cfg:0,use:1}),
    enter:S=>{ S.ws=0; },
    acts:{wNext:S=>{ S.ws=(S.ws+1)%4; }, wReset:S=>{ S.ws=0; }},
    goals:[["제어 평면과 데이터 평면 나누기",0],["패킷이 CPU를 안 거치는 까닭",1],["바뀐 경로를 칩 표에 쓰기",2],["고정 회로와 덮어쓰는 표",5],["소프트웨어와 전용 칩 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["제어 평면","길 계산 (CPU)",0],["데이터 평면","패킷 전달 (칩)",1]];
      if(s===1){ const r=RATES[S.rate], cap=S.mode?ASIC_CAP:CPU_CAP, drop=Math.max(0,r-cap); return [["들어오는 패킷",`초당 ${big(r)}개`,0],["처리",S.mode?"전용 칩":"CPU 직접",0],["버려진 패킷",drop?`초당 ${big(drop)}개`:"0개",drop?1:0]]; }
      if(s===2) return [["진행 순서",`${S.ws+1} / 4`,1],["198.51.100.5 출구",S.ws===3?"포트 2":"포트 1",S.ws===3?1:0]];
      if(s===3) return [["제어 평면",["여유","계산 바쁨","재시작 중"][S.sp],S.sp?1:0],["데이터 평면","정상 전달 중",0]];
      if(s===4) return [["데이터 길","넓고 빠름",0],["제어 길","표 갱신 전용",1]];
      if(s===5) return [["회로 상태","고정 (변함없음)",0],["표의 값",CFGS[S.cfg][1],1]];
      return [["상황",USES[S.use][0],0],["어울리는 장비",USES[S.use][1],1]];
    },
    steps:[
      {n:"두 평면",k:"개념",h:"생각하는 두뇌, 나르는 근육",
       b:`<p>라우터는 일을 둘로 나눠요. 길을 계산하고 이웃과 대화하는 두뇌가 <b>제어 평면</b>(CPU), 표를 보고 패킷을 쏜살같이 나르는 근육이 <b>데이터 평면</b>(전용 칩)이에요.</p><p>작전판에 길을 그리는 감독과 공을 바로 패스하는 선수가 따로 움직이는 셈이에요.</p>`,
       r:`데이터 평면의 전용 칩은 보통 ASIC이나 NPU라고 불러요. 제어 평면은 일반 운영체제 위에서 경로 프로그램을 돌려요.`,
       scene:()=>{
         const cp=part("pad","cpPad",0,-135,{w:380,d:115,h:8,m:"pad"}), dp=part("pad","dpPad",0,115,{w:400,d:125,h:8,m:"pad"});
         const cpu=part("chip","cpu",-85,-135,{z:8,m:"sun",text:"CPU",fs:20}), rib=part("drawers","rib",110,-135,{z:8,w:92,d:62,h:76,r:3,c:2});
         const lc=part("netgear3Card","lc1",-120,115,{z:8,chipTxt:"ASIC"}), fab=part("netgear3Fabric","fab",120,115,{z:8,w:96,d:92,h:40});
         return {B:[cp,dp,cpu,rib,lc,fab],
           L:[above(cpu,"제어 평면 (두뇌)",{tone:"sun"}),under(rib,"경로표 계산"),under(lc,"데이터 평면 (근육)",{tone:"ok"}),under(fab,"패킷 고속 전달",{tone:"ok"})],
           W:[{...link(cpu,rib,{z:18}),flow:go2(2,"sun",1)},{p:[[-85,-78,10],[-85,50,10]],tone:"acc",arrow:1},{...link(lc,fab,{z:14}),flow:go2(1,"green",3)}]};
       }},
      {n:"빠른 길",k:"직접 해보기",h:"패킷이 CPU까지 안 가는 까닭",legend:SIM,
       b:`<p>패킷마다 CPU가 열어 보면 금방 막혀요. 모형에서 CPU는 초당 50만, 전용 칩은 1억 개를 처리해요.</p>`,
       c:S=>{ const r=RATES[S.rate], cap=S.mode?ASIC_CAP:CPU_CAP, drop=Math.max(0,r-cap), u=Math.min(100,r/cap*100);
         return ctl(picks("누가 전달할까요?","mode",["CPU가 직접","전용 칩이 전달"],S.mode)+range("들어오는 속도","rate",S.rate,0,3,1,`초당 ${big(r)}개`,"1만","1,000만"))
           +`<p>${S.mode?`칩 사용률은 <b>${u<1?"1% 미만":u.toFixed(1)+"%"}</b>, 손실 0개예요.`:drop?`CPU 한계를 넘어 초당 <b>${big(drop)}개</b>가 버려져요.`:"아직 CPU도 버텨요. 속도를 올려 보세요."}</p>`; },
       r:`실제 성능은 모델마다 다르지만, 전용 칩이 CPU보다 훨씬 많은 패킷을 일정하게 넘겨요.`,
       scene:S=>{
         const r=RATES[S.rate], over=!S.mode&&r>CPU_CAP;
         const cr=part("crowd","in",-290,0,{w:110,d:100,n:4+S.rate*3});
         const cpu=part("chip","cpu",0,-125,{m:over?"bad":!S.mode?"sun":"steel",text:"CPU",fs:20});
         const asic=part("netgear3Card","lc1",0,110,{m:S.mode?"teal":"steel",st:S.mode?"ok":"off",chipTxt:"ASIC"});
         const out=part("hub","out",260,0,{w:92,d:82,h:34,st:over?"bad":"ok"});
         return {B:[cr,cpu,asic,out],
           L:[under(cr,`초당 ${big(r)}개`),above(cpu,over?"CPU 과부하!":S.mode?"CPU 여유":"CPU가 직접 처리",{tone:over?"bad":S.mode?"mute":"sun"}),under(asic,S.mode?"칩이 고속 전달":"칩 미사용",{tone:S.mode?"ok":"mute"}),under(out,over?"패킷 손실 발생":"정상 출력",{tone:over?"bad":"ok"})],
           W:[{...link(cr,cpu,{turn:"y"}),flow:!S.mode?go2(over?.7:1.5,over?"bad":"sun",over?4:2):null},
              {...link(cpu,out,{turn:"x"}),flow:!S.mode?go2(over?2.8:1.5,over?"bad":"sun",over?1:2):null},
              {...link(cr,asic,{turn:"y"}),flow:S.mode?go2(.9,"green",3):null},
              {...link(asic,out,{turn:"x"}),flow:S.mode?go2(.9,"green",3):null}]};
       }},
      {n:"표 쓰기",k:"직접 해보기",h:"바뀐 길은 표에 써서 내려보내요",
       b:`<p>길 정보가 바뀌면 CPU가 먼저 계산하고, 완성된 답만 칩의 전달표에 내려보내요. 버튼을 눌러 네 단계를 따라가 보세요.</p>`,
       c:S=>ctl(act("wNext",S.ws<3?"다음 순서 보기":"처음부터")+act("wReset","초기화",1))+`<p><b>${S.ws+1}단계. ${WSTEP[S.ws][0]}</b><br>${WSTEP[S.ws][1]}</p>`,
       scene:S=>{
         const nb=part("hub","nb",-270,-125,{w:86,d:76,h:32,m:"navy",icon:"globe"});
         const cpu=part("chip","cpu",-20,-125,{m:S.ws===1||S.ws===2?"sun":"steel",text:"CPU",fs:19});
         const fib={id:"fib",x:170,y:-160,z:0,w:120,d:74,h:44,face:S.ws>=2?"표: 포트2":"표: 포트1",fs:17,tone:S.ws>=2?"acc":""};
         const lc=part("netgear3Card","lc1",-20,115,{chipTxt:"ASIC",st:"ok"});
         const p1=part("hub","p1",240,35,{w:84,d:70,h:30,m:S.ws<3?"acc":"steel",st:S.ws<3?"ok":"off"});
         const p2=part("hub","p2",240,175,{w:84,d:70,h:30,m:S.ws===3?"green":"steel",st:S.ws===3?"ok":"off"});
         return {B:[nb,cpu,fib,lc,p1,p2],
           L:[under(nb,"이웃 라우터"),above(cpu,S.ws===1?"경로 계산 중":"제어 CPU",{tone:S.ws===1?"sun":"mute"}),above(fib,S.ws>=2?"새 표 복사 완료":"기존 표",{tone:S.ws>=2?"ok":"mute"}),under(lc,"데이터 칩"),above(p1,"포트 1",{tone:S.ws<3?"":"mute"}),under(p2,"포트 2",{tone:S.ws===3?"ok":"mute"})],
           W:[{...link(nb,cpu),flow:S.ws===0?go2(1.1,"sun",2):null},
              {...link(cpu,fib),flow:S.ws===1||S.ws===2?go2(1.1,"acc",2):null},
              {p:[[230,-86,10],[230,5,10],[34,5,10],[34,68,10]],tone:S.ws===2?"sun":"mute",arrow:1},
              {...link(lc,p1,{at:110}),flow:S.ws<3?go2(1.3,"sun",2):null},
              {...link(lc,p2,{at:110}),flow:S.ws===3?go2(1.1,"green",3):null}]};
       }},
      {n:"나눈 까닭",k:"직접 해보기",h:"두 평면을 가르면 좋은 점",
       b:`<p>두뇌와 근육이 따로 있으면 한쪽이 바쁘거나 잠깐 멈춰도 다른 쪽이 흔들리지 않아요. 제어 평면 상태를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("제어 평면 상태","sp",["정상 작동","경로 재계산 바쁨","잠시 재시작"],S.sp))+`<p><b>${SPLIT[S.sp][0]}:</b> ${SPLIT[S.sp][1]}</p>`,
       r:`제어 평면이 다시 켜지는 동안 데이터 평면이 기존 표로 전달을 이어 가는 기능을 보통 ‘무중단 전달’이라고 불러요.`,
       scene:S=>{
         const cpu=part("server","cpu",0,-130,{w:92,d:76,h:96,m:S.sp===2?"off":S.sp===1?"sun":"navy",st:S.sp===2?"off":S.sp===1?"busy":"ok",icon:"gear"});
         const lcA=part("netgear3Card","lc1",-210,115,{chipTxt:"입구"});
         const lcB=part("netgear3Card","lc2",210,115,{chipTxt:"출구"});
         return {B:[cpu,lcA,lcB],
           L:[above(cpu,["CPU 여유","CPU 95% 바쁨","CPU 재시작 중"][S.sp],{tone:S.sp===2?"bad":S.sp===1?"sun":"ok"}),under(lcA,"들어오는 포트"),under(lcB,"패킷 전달 계속",{tone:"ok"})],
           W:[{p:[[0,-84,12],[0,65,12]],tone:S.sp===2?"cut":"mute"},{...link(lcA,lcB),flow:go2(1,"green",4)}]};
       }},
      {n:"상자 안",k:"개념",h:"라우터 상자 뚜껑을 열어 보면",
       b:`<p>실제 상자 안에는 앞면 포트 바로 뒤에 <b>전달 칩과 표 메모리</b>가 굵은 길로 이어져 있어요. 위쪽 제어 CPU는 얇은 제어 버스로 칩과 연결돼요.</p><p>보통 굵은 데이터 길은 패킷이, 얇은 제어 길은 표 쓰기와 관리 신호가 다녀요.</p>`,
       scene:()=>{
         const box=part("pad","ch",0,0,{w:520,d:300,h:10,m:"pad"});
         const port=part("hub","pts",-185,75,{z:10,w:96,d:78,h:34,n:4,m:"acc",icon:"link"});
         const asic=part("netgear3Card","lc1",20,75,{z:10,chipTxt:"ASIC",m:"teal"});
         const mem=part("drawers","mem",200,75,{z:10,w:88,d:62,h:76,r:3,c:2,m:"card"});
         const cpu=part("chip","cpu",-50,-95,{z:10,m:"sun",text:"CPU",fs:19});
         const mgmt=part("monitor","mg",165,-95,{z:10,w:102,d:50,h:84,icon:"gear"});
         return {B:[box,port,asic,mem,cpu,mgmt],
           L:[under(port,"앞면 포트"),under(asic,"전달 칩"),above(mem,"전달표 메모리"),above(cpu,"제어 CPU",{tone:"sun"}),above(mgmt,"관리 콘솔",{tone:"mute"})],
           W:[{...link(port,asic,{z:18}),tone:"acc",flow:go2(1,"green",3)},{...link(asic,mem,{z:18}),tone:"sun",flow:go2(1.4,"sun",2)},{...link(cpu,asic,{z:18,turn:"y"}),tone:"mute"},{...link(cpu,mgmt,{z:18}),tone:"mute"}]};
       }},
      {n:"고정 회로",k:"직접 해보기",h:"회로는 고정, 표의 값만 덮어써요",
       b:`<p>전용 칩의 <b>회로는 공장에서 만든 뒤 고정</b>이에요. 관리자가 설정을 바꿔도 회로를 다시 만드는 게 아니라 <b>표의 값만 덮어써요.</b></p>`,
       c:S=>ctl(picks("전달표 값 바꾸기","cfg",CFGS.map(c=>c[0]),S.cfg))+`<p>${CFGS[S.cfg][3]}</p>`,
       r:`6레슨의 속도 제한(CoPP)이나 4장의 차단 규칙(ACL)도 원리가 같아요. 회로는 고정이고 표의 숫자나 규칙만 덮어써요.`,
       scene:S=>{
         const c=CFGS[S.cfg];
         const cir=part("netgear3Stage","cir",-175,0,{w:110,d:86,h:56,m:"navy",badge:"고정 회로",fs:13});
         const tb={id:"tbl",x:-10,y:-55,z:0,w:136,d:110,h:48,face:c[1],fs:20,tone:c[2]==="ok"?"acc":c[2]};
         const p1=part("hub","p1",240,-95,{w:86,d:70,h:32,m:S.cfg===0?"acc":"steel",st:S.cfg===0?"ok":"off"});
         const p2=part("hub","p2",240,95,{w:86,d:70,h:32,m:S.cfg===1?"green":"steel",st:S.cfg===1?"ok":"off"});
         return {B:[cir,tb,p1,p2],
           L:[under(cir,"회로는 그대로",{tone:"mute"}),above(tb,`표 값: ${c[1]}`,{tone:c[2]==="ok"?"ok":c[2]}),above(p1,"포트 1",{tone:S.cfg===0?"":"mute"}),under(p2,"포트 2",{tone:S.cfg===1?"ok":"mute"})],
           W:[{...link(cir,tb),tone:"sun",arrow:1},
              {...link(tb,p1,{at:165}),flow:S.cfg===0?go2(1,"green",2):null},
              {...link(tb,p2,{at:165}),flow:S.cfg===1?go2(1,"sun",2):null}]};
       }},
      {n:"칩 vs SW",k:"직접 해보기",h:"소프트웨어 라우터와 칩 라우터",
       b:`<p>일반 서버(소프트웨어)로도 라우터를 만들 수 있어요. 상황에 따라 소프트웨어와 전용 칩 중 더 알맞은 쪽이 달라요.</p>`,
       c:S=>ctl(picks("어디에 쓸까요?","use",USES.map(u=>u[0]),S.use))+`<p>추천: <b>${USES[S.use][1]}</b><br>${USES[S.use][2]}</p>`,
       r:`실제 큰 네트워크에서는 바깥쪽 유연한 구간에 소프트웨어 라우터를, 엄청난 양이 모이는 중심에 전용 칩 라우터를 함께 써요.`,
       scene:S=>{
         const chipBest=S.use===1;
         const sw=part("server","sw",-195,0,{w:92,d:78,h:112,m:chipBest?"steel":"acc",st:chipBest?"ok":"ok",icon:"gear"});
         const hw=part("netgear3Card","hw",175,-35,{w:116,d:92,h:44,m:chipBest?"teal":"steel",chipTxt:"ASIC"});
         const fb=part("netgear3Fabric","fb",175,95,{w:102,d:86,h:38,m:chipBest?"violet":"steel"});
         const b1=part("bar","b1",-55,-45,{w:44,d:44,h:chipBest?48:118,m:chipBest?"steel":"sun",grow:1});
         const b2=part("bar","b2",25,-45,{w:44,d:44,h:chipBest?140:56,m:chipBest?"sun":"steel",grow:1});
         return {B:[sw,b1,b2,hw,fb],
           L:[under(sw,"소프트웨어 라우터",{tone:chipBest?"mute":"ok"}),above(b1,"유연함",{tone:"mute"}),above(b2,"전달 속도",{tone:"mute"}),above(hw,"전용 칩 라우터",{tone:chipBest?"ok":"mute"})],
           W:[link(hw,fb)]};
       }}
    ]
  };
})();

/* ───────── 레슨 2: 라인카드와 스위치 패브릭 (LINECARD) ───────── */
const LINECARD=(()=>{
  const DESTS=[
    ["192.0.2.10","카드 B · 포트 1",0,"카드 A의 칩이 전달표에서 192.0.2.0/24를 찾아 내부 꼬리표에 ‘카드 B’를 적어요."],
    ["198.51.100.5","카드 B · 포트 4",0,"같은 카드 B지만 포트 번호가 달라요. 내부 꼬리표에는 출구 카드와 포트 번호가 함께 담겨요."],
    ["203.0.113.8","카드 C · 포트 2",1,"목적지가 203.0.113.0/24라 ‘카드 C’ 꼬리표를 붙여 패브릭으로 넘겨요."]
  ];
  const JOURNEY=[
    ["외부 회선에서 카드 A로 도착","포트 1로 패킷이 들어왔어요. 아직 어디로 나갈지 몰라요."],
    ["카드 A 칩이 전달표 검색","입구 카드가 출구(카드 C · 포트 2)를 찾고 내부 꼬리표를 붙여요."],
    ["스위치 패브릭을 건너는 중","가운데 패브릭이 내부 꼬리표만 보고 패킷을 카드 C 쪽으로 이어 줘요."],
    ["카드 C가 출구 처리","내부 꼬리표를 떼어 내고 다음 홉에 맞는 새 MAC 머리말을 붙여요."],
    ["카드 C 포트 2로 전송 완료","패킷이 바깥 회선으로 빠져나갔어요. 한 번의 상자 통과 끝!"]
  ];
  const CELL_SZ=[64,512,1500];
  const resetCong=S=>{ S.t=0; S.q=0; S.sent=0; S.drop=0; };
  return {
    id:"line-card",title:"라인카드와 스위치 패브릭",sub:"포트가 달린 카드들이 가운데 패브릭을 건너 패킷을 주고받아요.",legend:EX,
    key:"라인카드 스위치 패브릭 크로스바 백플레인 비차단 초과 구독 셀 분할 섀시",
    init:()=>({step:0,dst:0,jp:0,cards:4,ports:8,fcap:400,srcs:3,t:0,q:0,sent:0,drop:0,psz:2,cell:1}),
    enter:S=>{ S.jp=0; resetCong(S); },
    changed:(S,k)=>{ if(k==="srcs") resetCong(S); },
    acts:{
      jNext:S=>{ S.jp=(S.jp+1)%5; }, jReset:S=>{ S.jp=0; },
      jAuto:S=>{ if(S.jp>=4) return false; S.jp++; if(S.jp>=4) return false; },
      cTick:S=>{ if(S.t>=15) return false; S.t++; const add=S.srcs; S.q+=add; const out=Math.min(S.q,1); S.q-=out; S.sent+=out; if(S.q>8){ S.drop+=S.q-8; S.q=8; } if(S.t>=15) return false; },
      cReset:resetCong
    },
    goals:[["라인카드와 패브릭의 역할",0],["들어온 카드가 먼저 목적지 찾기",1],["카드에서 패브릭을 건너는 길",2],["포트 속도와 패브릭 용량 맞추기",3],["한 출구로 몰릴 때와 셀 쪼개기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["라인카드","3장",0],["가운데 통로","스위치 패브릭",1]];
      if(s===1) return [["도착 주소",DESTS[S.dst][0],0],["내부 꼬리표",DESTS[S.dst][1],1]];
      if(s===2) return [["현재 위치",["입구 도착","카드 A 검색","패브릭 통과","카드 C 가공","출구 전송"][S.jp],1],["단계",`${S.jp+1} / 5`,0]];
      if(s===3){ const tot=S.cards*80, ok=S.fcap>=tot; return [["포트 합계",num(tot)+"Gbps",0],["패브릭 용량",num(S.fcap)+"Gbps",0],["상태",ok?"여유 (비차단)":`${(tot/S.fcap).toFixed(1)}:1 몰림`,ok?0:1]]; }
      if(s===4) return [["입구 수",S.srcs+"장 → 출구 1장",0],["출구 대기 줄",S.q+" / 8개",S.q>5?1:0],["버린 패킷",S.drop+"개",S.drop?1:0]];
      if(s===5){ const sz=CELL_SZ[S.psz], cnt=Math.ceil(sz/64); return [["패킷 크기",sz+"B",0],["패브릭 전송",S.cell?`64B 셀 ${cnt}조각`:"통째로 1덩어리",1]]; }
      return [["작은 스위치","칩 1장 고정",0],["큰 상자","카드 교체·확장",1]];
    },
    steps:[
      {n:"카드와 통로",k:"개념",h:"포트 카드와 가운데 연결 통로",
       b:`<p>포트가 수백 개인 큰 라우터는 칩 하나에 다 넣기 어려워요. 포트가 달린 <b>라인카드</b> 여러 장을 꽂고, 가운데 <b>스위치 패브릭</b>이 모든 카드를 서로 이어 줘요.</p><p>공항 터미널 여러 동을 지하 셔틀 허브가 서로 잇는 모습과 비슷해요.</p>`,
       r:`라인카드 하나를 고장 나도 빼서 갈아 끼울 수 있고, 패브릭도 보통 여분을 함께 꽂아 둬요.`,
       scene:()=>{
         const fb=part("netgear3Fabric","fab",0,0,{w:122,d:122,h:48});
         const cA=part("netgear3Card","lcA",-240,-90,{chipTxt:"카드 A"});
         const cB=part("netgear3Card","lcB",-240,120,{chipTxt:"카드 B"});
         const cC=part("netgear3Card","lcC",245,0,{chipTxt:"카드 C"});
         return {B:[cA,cB,fb,cC],
           L:[above(cA,"라인카드 A"),under(cB,"라인카드 B"),above(fb,"스위치 패브릭",{tone:"sun"}),under(cC,"라인카드 C")],
           W:[{...link(cA,fb,{at:-130}),flow:go2(1.4,"sun",2)},{...link(cB,fb,{at:-130}),flow:go2(1.6,"green",2)},{...link(fb,cC),flow:go2(1.2,"acc",2)}]};
       }},
      {n:"입구에서 찾기",k:"직접 해보기",h:"들어온 카드의 칩이 먼저 찾아요",
       b:`<p>패킷이 카드 A에 들어오면, 카드 A 위의 전달 칩이 자기 전달표를 먼저 찾아요. 그리고 <b>어느 카드로 갈지 적은 내부 꼬리표</b>를 붙여 패브릭에 넘겨요.</p>`,
       c:S=>ctl(picks("들어온 패킷의 목적지","dst",DESTS.map(d=>d[0]),S.dst))+`<p>내부 꼬리표: <b>${DESTS[S.dst][1]}</b><br>${DESTS[S.dst][3]}</p>`,
       r:`패브릭은 IP 주소 전체를 다시 찾지 않고 보통 입구 카드가 붙여 준 짧은 내부 꼬리표만 보고 빠르게 건네줘요.`,
       scene:S=>{
         const toC=DESTS[S.dst][2]===1;
         const cA=part("netgear3Card","lcA",-245,0,{chipTxt:"카드 A",m:"teal"});
         const fb=part("netgear3Fabric","fab",0,0,{hot:toC?2:0});
         const cB=part("netgear3Card","lcB",245,-115,{chipTxt:"카드 B",m:toC?"steel":"green",st:toC?"off":"ok"});
         const cC=part("netgear3Card","lcC",245,115,{chipTxt:"카드 C",m:toC?"green":"steel",st:toC?"ok":"off"});
         const pk=part("pack","tag",-120,-65,{w:54,d:42,h:32,m:"sun",text:toC?"→C":"→B",fs:15});
         return {B:[cA,pk,fb,cB,cC],
           L:[under(cA,"입구 칩이 표 검색"),above(pk,`꼬리표: ${toC?"카드 C":"카드 B"}`,{tone:"sun"}),under(fb,"패브릭"),above(cB,"카드 B",{tone:toC?"mute":"ok"}),under(cC,"카드 C",{tone:toC?"ok":"mute"})],
           W:[{...link(cA,fb),flow:go2(1.2,"sun",2)},{...link(fb,cB,{at:125}),flow:!toC?go2(1.2,"green",2):null},{...link(fb,cC,{at:125}),flow:toC?go2(1.2,"green",2):null}]};
       }},
      {n:"패브릭 건너기",k:"직접 해보기",h:"라인카드 → 패브릭 → 라인카드",
       b:`<p>패킷 하나가 입구 카드에서 패브릭을 건너 출구 카드로 빠져나가는 전체 길이에요. 버튼을 눌러 한 단계씩 움직여 보세요.</p>`,
       c:S=>ctl(act("jNext",S.jp<4?"다음 단계로":"처음부터")+playBtn("jAuto","자동으로 보기",850,1))+`<p><b>${S.jp+1}단계. ${JOURNEY[S.jp][0]}</b><br>${JOURNEY[S.jp][1]}</p>`,
       scene:S=>{
         const xs=[-325,-225,0,225,325], px=xs[S.jp], pz=S.jp>=1&&S.jp<=3?50:8;
         const cA=part("netgear3Card","lcA",-225,0,{chipTxt:"카드 A",m:S.jp===1?"sun":"teal"});
         const fb=part("netgear3Fabric","fab",0,0,{m:S.jp===2?"sun":"violet",hot:S.jp});
         const cC=part("netgear3Card","lcC",225,0,{chipTxt:"카드 C",m:S.jp===3?"sun":"teal"});
         const pkt=part("pack","pkt",px,0,{z:pz,w:44,d:36,h:28,m:S.jp===4?"green":"sun",text:S.jp===2?"꼬리표":"PKT",fs:12});
         return {B:[cA,fb,cC,pkt],
           L:[under(cA,"입구 라인카드 A"),under(fb,"스위치 패브릭"),under(cC,"출구 라인카드 C"),above(pkt,["도착","표 검색","패브릭 통과","머리말 교체","전송 끝!"][S.jp],{tone:S.jp===4?"ok":"sun"})],
           W:[{...link(cA,fb),tone:S.jp===2?"sun":"road"},{...link(fb,cC),tone:S.jp>=3?"acc":"road"}],
           V:[[-340,0,0],[340,0,110]]};
       }},
      {n:"용량 맞추기",k:"직접 해보기",h:"포트 속도와 패브릭 용량 계산",legend:SIM,
       b:`<p>카드 한 장에 10G 포트 8개(총 80Gbps)가 달려 있어요. 모든 포트가 동시에 보낼 때 패브릭이 버틸지 계산해 봐요.</p>`,
       c:S=>{ const tot=S.cards*80, ratio=tot/S.fcap;
         return ctl(pickN("라인카드 수","cards",[2,4,6,8],S.cards,"장")+range("패브릭 용량","fcap",S.fcap,200,800,100,num(S.fcap)+"Gbps","200G","800G"))
           +`<p>포트 합계는 ${S.cards}×80 = <b>${num(tot)}Gbps</b>. ${ratio<=1?"패브릭이 넉넉해 막히지 않아요(비차단).":`패브릭의 <b>${ratio.toFixed(1)}배</b>라 동시에 몰리면 줄이 생겨요.`}</p>`; },
       r:`늘 100% 찰 일은 드물어 비용을 줄이려고 패브릭을 작게 잡는 ‘초과 구독’도 많이 써요.`,
       scene:S=>{
         const tot=S.cards*80, st=S.fcap>=tot?"ok":S.fcap>=tot*.6?"busy":"bad";
         const showN=Math.min(6,S.cards);
         const cs=seq(showN,i=>part("netgear3Card","cd"+i,-255,((i-(showN-1)/2)*72),{w:78,d:54,h:28,ports:3,chipTxt:"C"+(i+1),fs:11}));
         const fb=part("netgear3Fabric","fab",-55,0,{st,w:110,d:110,h:46});
         const bP=part("bar","bP",165,55,{w:54,d:54,h:Math.max(10,tot/800*160),m:"acc",grow:1});
         const bF=part("bar","bF",265,-55,{w:54,d:54,h:Math.max(10,S.fcap/800*160),m:st==="ok"?"green":st==="busy"?"sun":"bad",grow:1});
         return {B:[...cs,fb,bP,bF],
           L:[above(fb,st==="ok"?"패브릭 여유":"패브릭 부족",{tone:st==="ok"?"ok":"bad"}),under(bP,`포트 ${num(tot)}G`),above(bF,`패브릭 ${num(S.fcap)}G`,{tone:st==="ok"?"ok":"bad"})],
           W:cs.map(c=>link(c,fb,{at:-155})),V:[[275,-55,190],[-260,-180,0],[-260,180,0]]};
       }},
      {n:"한곳 몰림",k:"직접 해보기",h:"모든 입구가 한 출구로 몰리면",legend:SIM,
       b:`<p>패브릭이 넉넉해도 여러 입구가 <b>한 출구 포트</b>로 몰리면 출구가 못 버텨요.</p>`,
       c:S=>ctl(picks("동시에 보내는 입구","srcs",["없음","1장","2장","3장"],S.srcs)+GAP+playBtn("cTick","패킷 흘리기",360)+act("cReset","비우기",1))
         +`<p>${!S.t?"출구는 박자마다 1개씩 내보내요. 흘려 보세요.":S.srcs<=1?"바로 빠져나가 줄이 <b>0개</b>예요.":`줄이 <b>${S.q}칸</b> 찼고 ${S.drop?`<b>${S.drop}개</b> 버려졌어요.`:"쌓이고 있어요."}`}</p>`,
       r:`이런 출구 혼잡을 버퍼와 출력 큐로 버티는 법은 4장에서 배워요.`,
       scene:S=>{
         const ins=seq(3,i=>part("netgear3Card","in"+i,-255,(i-1)*130,{w:90,d:70,h:32,chipTxt:"입구"+(i+1),m:i<S.srcs?"teal":"steel",st:i<S.srcs?"ok":"off"}));
         const fb=part("netgear3Fabric","fab",-20,0,{st:S.q>5?"bad":S.q>2?"busy":"ok"});
         const out=part("netgear3Card","out",200,0,{chipTxt:"출구1",st:S.q>5?"bad":S.q>2?"busy":"ok"});
         const qs=seq(S.q,i=>part("pack","q"+i,275+Math.floor(i/4)*36,-52+(i%4)*34,{w:28,d:26,h:20,m:i>=6?"bad":"sun"}));
         return {B:[...ins,fb,out,...qs],
           L:[above(ins[0],"입구 카드들",{tone:"mute"}),under(fb,"패브릭"),above(out,S.q>5?"출구 혼잡!":`대기 ${S.q}/8`,{tone:S.q>5?"bad":S.q?"sun":"ok"})],
           W:[...ins.map((c,i)=>({...link(c,fb,{at:-130}),flow:i<S.srcs?go2(1.1,"sun",2):null})),{...link(fb,out),flow:S.srcs?go2(1,S.q>5?"bad":"green",S.srcs):null}],
           V:[[340,0,0]]};
       }},
      {n:"잘게 쪼개기",k:"직접 해보기",h:"큰 패킷을 작은 조각으로 나눠요",legend:SIM,
       b:`<p>네트워크 패킷은 64B부터 1500B까지 크기가 들쭉날쭉해요. 큰 상자에서는 보통 패브릭에 넣기 전에 패킷을 <b>일정한 작은 조각(셀)</b>으로 나눠 보내요.</p>`,
       c:S=>{ const sz=CELL_SZ[S.psz], cnt=Math.ceil(sz/64);
         return ctl(picks("패킷 크기","psz",["64B (작음)","512B (중간)","1500B (큼)"],S.psz)+GAP+picks("패브릭 통과 방식","cell",["통째로 보내기","64B 셀로 쪼개기"],S.cell))
           +`<p>${S.cell?`${sz}B 패킷을 64B 셀 <b>${cnt}조각</b>으로 나눠 여러 패브릭 길에 고루 실어요. 출구 카드에서 다시 원래대로 합쳐요.`:`1500B처럼 큰 패킷을 통째로 보내면 길 하나를 오래 차지해 뒤 패킷이 기다리게 돼요.`}</p>`; },
       scene:S=>{
         const sz=CELL_SZ[S.psz], cnt=Math.min(6,Math.ceil(sz/64));
         const cA=part("netgear3Card","lcA",-265,0,{chipTxt:"입구"});
         const f1=part("netgear3Fabric","f1",0,-95,{w:92,d:78,h:36,m:"violet"});
         const f2=part("netgear3Fabric","f2",0,95,{w:92,d:78,h:36,m:S.cell?"violet":"steel",st:S.cell?"ok":"off"});
         const cC=part("netgear3Card","lcC",265,0,{chipTxt:"출구"});
         const bits=S.cell
           ?seq(cnt,i=>part("pack","b"+i,-95+Math.floor(i/2)*68,(i%2?-95:95),{z:44,w:26,d:24,h:18,m:"sun"}))
           :[part("pack","b0",0,-95,{z:44,w:34+S.psz*24,d:44,h:28,m:S.psz===2?"bad":"sun",text:sz+"B",fs:13})];
         return {B:[cA,f1,f2,cC,...bits],
           L:[under(cA,"입구 카드"),above(f1,S.cell?"패브릭 길 1 (고루 나눔)":"패브릭 길 1 (큰 덩어리)",{tone:S.cell?"ok":"sun"}),under(f2,S.cell?"패브릭 길 2 (함께 사용)":"패브릭 길 2 (놀고 있음)",{tone:S.cell?"ok":"mute"}),under(cC,"출구에서 재조립")],
           W:[{...link(cA,f1,{at:-135}),flow:go2(1.2,"sun",2)},{...link(cA,f2,{at:-135}),flow:S.cell?go2(1.2,"sun",2):null},
              {...link(f1,cC,{at:135}),flow:go2(1.2,"green",2)},{...link(f2,cC,{at:135}),flow:S.cell?go2(1.2,"green",2):null}]};
       }},
      {n:"작은 vs 큰 상자",k:"개념",h:"한 장짜리 스위치와 큰 상자",
       b:`<p>모든 장비에 거대한 패브릭이 따로 있지는 않아요. 포트 24~48개짜리 <b>한 장짜리 스위치</b>는 칩 하나 안에 입구·전달·출구가 다 들어 있어요.</p><p>반면 포트 수백 개를 꽂는 <b>큰 모듈 상자</b>는 라인카드와 패브릭을 나눠 원하는 만큼 늘려요.</p>`,
       r:`요즘 데이터센터에서는 한 장짜리 작은 스위치를 여러 대 엮어 큰 패브릭처럼 쓰는 구조도 매우 흔해요.`,
       scene:()=>{
         const sm=part("hub","sm",-215,0,{w:116,d:96,h:38,n:6,m:"acc",icon:"bolt"});
         const pd=part("pad","big",145,0,{w:320,d:250,h:10,m:"pad"});
         const c1=part("netgear3Card","c1",55,-70,{z:10,w:88,d:68,h:32,chipTxt:"카드1"});
         const c2=part("netgear3Card","c2",55,70,{z:10,w:88,d:68,h:32,chipTxt:"카드2"});
         const fb=part("netgear3Fabric","fb",215,0,{z:10,w:92,d:92,h:40});
         return {B:[sm,pd,c1,c2,fb],
           L:[above(sm,"한 장짜리 스위치"),under(sm,"칩 1개 · 작고 저렴"),above(fb,"큰 모듈 상자",{tone:"sun"}),under(pd,"카드 교체 · 대규모 확장")],
           W:[link(c1,fb,{z:18}),link(c2,fb,{z:18})]};
       }}
    ]
  };
})();

/* ───────── 레슨 3: 패킷이 지나는 파이프라인 (PIPE) ───────── */
const PIPE=(()=>{
  const STAGES=[
    ["머리말 읽기","파서","eye","들어온 비트 줄에서 출발·도착 MAC, IP 주소, TTL, 포트 번호 같은 칸을 잘라 꺼내요."],
    ["표 찾기","검색","search","꺼낸 도착 IP로 전달표(FIB)를 찾아 어느 출구 포트와 다음 홉으로 갈지 정해요."],
    ["고쳐 쓰기","수정","gear","TTL을 1 줄이고 체크섬을 고친 뒤, 다음 홉에 맞는 새 MAC 머리말로 바꿔 써요."],
    ["내보내기","출구","play","결정된 출구 포트의 대기 줄에 패킷을 올려 바깥 회선으로 보내요."]
  ];
  const PCOL=["sun","acc","green","violet","card"];
  const resetClk=S=>{ S.clk=0; S.done=0; };
  return {
    id:"pipeline",title:"패킷이 지나는 파이프라인",sub:"공장 조립 라인처럼 칸칸이 일을 나누면 클럭마다 새 패킷을 받아요.",legend:SIM,
    key:"파이프라인 클럭 처리량 지연 throughput latency parser lookup rewrite",
    init:()=>({step:0,sel:0,clk:0,done:0,k:4,np:8,exc:0,stN:4}),
    enter:S=>{ resetClk(S); },
    acts:{
      stepClk:S=>{ if(S.clk>=10) return false; S.clk++; if(S.clk>=4) S.done++; if(S.clk>=10) return false; },
      rstClk:resetClk
    },
    goals:[["파이프라인의 4단계 흐름",0],["클럭마다 한 칸씩 넘겨 보기",2],["처리량과 지연의 차이",3],["정상 패킷은 멈추지 않는 이유",4],["칸 수가 늘면 달라지는 점",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["단계 수","4칸 (단순화)",0],["처리 방식","일렬 분업",1]];
      if(s===1) return [["고른 칸",`${S.sel+1}. ${STAGES[S.sel][0]}`,1],["예산","1클럭 안에 끝",0]];
      if(s===2) return [["지나간 클럭",S.clk+"클럭",0],["나간 패킷",S.done+"개",1],["안에서 동시 처리",Math.min(S.clk,4)+"개",0]];
      if(s===3){ const pipe=S.k+S.np-1, seqT=S.k*S.np; return [["1개 지연",S.k+"클럭",0],["파이프라인",pipe+"클럭",1],["하나씩 처리",seqT+"클럭",0]]; }
      if(s===4) return [["정상 패킷","매 클럭 통과",0],["예외 패킷",S.exc?"옆길로 분리":"없음",S.exc?1:0]];
      if(s===5) return [["파이프라인 칸 수",S.stN+"칸",0],["패킷 1개 지연",S.stN+"클럭",1],["꾸준한 처리량","1클럭당 1개",0]];
      return [["실제 칩","보통 10칸 이상",0],["공통 원리","클럭마다 1개",1]];
    },
    steps:[
      {n:"일렬 공장",k:"개념",h:"칸칸이 나눈 패킷 조립 라인",legend:EX,
       b:`<p>패킷 하나를 처리하는 일을 자동차 조립 라인처럼 여러 칸으로 나눠요. 보통 <b>머리말 읽기 → 표 찾기 → 고쳐 쓰기 → 내보내기</b> 순서로 이해해요.</p><p>이 네 칸 순서는 이해를 돕는 단순화이고, 실제 단계 수와 순서는 칩마다 달라요.</p>`,
       scene:()=>{
         const xs=[-255,-85,85,255];
         const B=STAGES.map((st,i)=>part("netgear3Stage","st"+i,xs[i],0,{badge:st[1],icon:st[2],m:["navy","acc","teal","green"][i]}));
         const L=B.map((b,i)=>i%2?under(b,`${i+1}. ${STAGES[i][0]}`):above(b,`${i+1}. ${STAGES[i][0]}`));
         const W=[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1,flow:go2(1.4,"sun",1)}));
         return {B,L,W};
       }},
      {n:"한 클럭 일",k:"직접 해보기",h:"한 칸은 한 클럭 안에 끝내요",legend:EX,
       b:`<p>각 칸은 시계 박자 <b>한 클럭</b> 안에 자기 일만 끝내고 바로 다음 칸으로 넘겨요. 각 칸을 눌러 무슨 일을 하는지 살펴보세요.</p>`,
       c:S=>ctl(picks("살펴볼 칸","sel",STAGES.map((st,i)=>`${i+1}. ${st[0]}`),S.sel))+`<p><b>${STAGES[S.sel][0]}:</b> ${STAGES[S.sel][3]}</p>`,
       r:`한 칸이라도 정해진 박자 안에 못 끝내면 전체 시계 속도를 늦춰야 해요. 그래서 복잡한 일은 잘게 쪼개 칸을 나눠요.`,
       scene:S=>{
         const xs=[-255,-85,85,255];
         const B=STAGES.map((st,i)=>part("netgear3Stage","st"+i,xs[i],25,{z:i===S.sel?16:0,badge:st[1],m:i===S.sel?"sun":"navy",st:i===S.sel?"busy":"ok",hit:["sel",i]}));
         const ck=part("clock","ck",xs[S.sel],-125,{w:64,d:64,h:74,t:(S.sel+1)/4});
         const L=[...B.map((b,i)=>i%2?under(b,STAGES[i][0],{tone:i===S.sel?"sun":"mute"}):above(b,STAGES[i][0],{tone:i===S.sel?"sun":"mute"})),above(ck,"1클럭 예산",{tone:"sun"})];
         return {B:[...B,ck],L,W:[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1}))};
       }},
      {n:"클럭 넘기기",k:"직접 해보기",h:"클럭마다 한 칸씩 밀어 보세요",
       b:`<p>앞 패킷이 다음 칸으로 가면 빈 첫 칸에 새 패킷이 곧바로 들어와요. 클럭을 한 박자씩 넘겨 네 칸이 가득 차는 모습을 보세요.</p>`,
       c:S=>ctl(act("stepClk",S.clk<10?"다음 클럭 (+1)":"10클럭 완료")+playBtn("stepClk","자동 넘기기",650,1)+act("rstClk","처음부터",1))
         +`<p>${!S.clk?"아직 파이프라인이 비어 있어요. 첫 클럭을 눌러 P1을 넣어 보세요.":S.clk<4?`${S.clk}클럭째! P1이 ${S.clk}번 칸에 있고, 뒤따라 P${S.clk}까지 들어왔어요. 아직 완성된 패킷은 없어요.`:`<b>${S.clk}클럭째!</b> 4칸이 꽉 차서 이제 클럭마다 패킷 1개씩 쭉쭉 나와요. (총 ${S.done}개 완료)`}</p>`,
       scene:S=>{
         const xs=[-240,-80,80,240];
         const B=STAGES.map((st,i)=>{
           const pid=S.clk-i;
           const has=pid>=1&&pid<=10;
           return part("netgear3Stage","st"+i,xs[i],0,{badge:st[1],m:has?"acc":"navy",st:has?"ok":"off",pkt:has?{m:PCOL[(pid-1)%5],t:"P"+pid}:null});
         });
         const doneB=seq(Math.min(5,S.done),i=>part("pack","dn"+i,335,-70+i*35,{w:30,d:26,h:20,m:PCOL[i%5],text:"P"+(i+1),fs:11}));
         const L=[...B.map((b,i)=>i%2?under(b,`${i+1}. ${STAGES[i][1]}`):above(b,`${i+1}. ${STAGES[i][1]}`,{dy:-34})),...(S.done?[{id:"dnL",x:335,y:105,z:0,dy:28,text:`완료 ${S.done}개`,tone:"ok"}]:[])];
         return {B:[...B,...doneB],L,W:[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1})),V:[[355,0,70],[-260,0,70]]};
       }},
      {n:"처리량과 지연",k:"직접 해보기",h:"하나 걸리는 시간 vs 쏟아지는 속도",
       b:`<p>한 장이 지나가는 시간이 <b>지연</b>, 쏟아져 나오는 속도가 <b>처리량</b>이에요.</p>`,
       c:S=>{ const pipe=S.k+S.np-1, seqT=S.k*S.np;
         return ctl(range("파이프라인 칸 수","k",S.k,2,6,1,S.k+"칸","2칸","6칸")+range("보낼 패킷 수","np",S.np,1,20,1,S.np+"개","1개","20개"))
           +`<p>${S.np}개 처리: 파이프라인 <b>${pipe}클럭</b> vs 하나씩 <b>${seqT}클럭</b> (${(seqT/pipe).toFixed(1)}배 빠름).</p>`; },
       r:`한 장 지연은 못 줄여도, 여러 장을 겹쳐 처리량을 크게 키워요.`,
       scene:S=>{
         const pipe=S.k+S.np-1, seqT=S.k*S.np, mx=Math.max(seqT,12);
         const sts=seq(S.k,i=>part("netgear3Stage","st"+i,-290+i*76,0,{w:64,d:58,h:42,badge:String(i+1),m:"acc"}));
         const b1=part("bar","b1",165,-45,{w:54,d:54,h:Math.max(8,seqT/mx*165),m:"steel",grow:1});
         const b2=part("bar","b2",265,45,{w:54,d:54,h:Math.max(8,pipe/mx*165),m:"sun",grow:1});
         return {B:[...sts,b1,b2],
           L:[{id:"kL",x:-290+(S.k-1)*38,y:55,z:0,dy:36,text:`${S.k}칸 파이프라인`,tone:"mute"},above(b1,`하나씩 ${seqT}클럭`,{tone:"mute"}),above(b2,`겹쳐서 ${pipe}클럭`,{tone:"sun"})],
           V:[[270,0,190]]};
       }},
      {n:"멈추지 않는 길",k:"직접 해보기",h:"정상 패킷은 줄을 멈추지 않아요",legend:EX,
       b:`<p>파이프라인 중간에 CPU 대답을 기다리며 멈추면, 뒤따르던 수많은 정상 패킷이 한꺼번에 막혀요. 그래서 정상 길은 절대 멈추지 않아요.</p>`,
       c:S=>ctl(picks("들어온 패킷 상황","exc",["정상 패킷만 통과","예외(TTL 1) 섞임"],S.exc))
         +`<p>${S.exc?"예외 패킷에는 ‘CPU로 보내기’ 표시만 달고 칸을 그대로 지나가게 해요. 끝에서 옆길(punt)로 빼내니 정상 패킷 속도는 100% 그대로예요.":"정상 패킷이 매 클럭 한 칸씩 미끄러지듯 통과해요. 예외가 섞였을 때도 눌러 보세요."}</p>`,
       scene:S=>{
         const xs=[-255,-85,85,255];
         const B=STAGES.map((st,i)=>part("netgear3Stage","st"+i,xs[i],-45,{badge:st[1],m:"teal",pkt:{m:S.exc&&i===2?"bad":"sun",t:S.exc&&i===2?"예외":"정상",fs:11}}));
         const cpu=part("chip","cpu",255,140,{w:84,d:84,h:28,m:S.exc?"sun":"steel",text:"CPU",fs:18});
         const W=[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1,flow:go2(1,"green",2)}));
         W.push({...link(B[3],cpu),tone:S.exc?"bad":"mute",arrow:1,flow:S.exc?go2(1.5,"bad",1):null});
         return {B:[...B,cpu],
           L:[above(B[0],"머리말"),above(B[2],S.exc?"표시만 달고 통과":"정상 처리",{tone:S.exc?"sun":"ok"}),above(B[3],"정상 길 계속",{tone:"ok"}),under(cpu,S.exc?"예외만 옆길로(punt)":"CPU 대기 중",{tone:S.exc?"bad":"mute"})],W};
       }},
      {n:"칸을 늘리면",k:"직접 해보기",h:"칸을 하나 더 넣으면 어떻게 될까요?",
       b:`<p>보안 검사(ACL)나 통계 기록 같은 기능을 넣으려고 파이프라인 칸을 늘려 봐요. 지연과 처리량이 어떻게 달라질까요?</p>`,
       c:S=>ctl(pickN("파이프라인 칸 수","stN",[4,6,8],S.stN,"칸"))
         +`<p>칸이 ${S.stN}개가 되면 패킷 한 장이 빠져나오는 <b>지연은 ${S.stN}클럭</b>으로 늘어나요. 하지만 칸이 가득 찬 뒤의 <b>처리량은 여전히 1클럭당 1개</b>로 똑같아요.</p>`,
       r:`한 칸의 일을 둘로 쪼개 시계 속도를 높이면 처리량이 오르기도 해요. 여기서는 같은 시계 속도로 기능 칸을 덧붙인 경우예요.`,
       scene:S=>{
         const sp=S.stN===8?74:S.stN===6?94:125, x0=-(S.stN-1)*sp/2;
         const B=seq(S.stN,i=>part("netgear3Stage","st"+i,x0+i*sp,0,{w:Math.min(76,sp-14),d:64,h:44,badge:String(i+1),m:i>=4?"sun":"acc",delay:i*25}));
         const L=[{id:"lat",x:0,y:68,z:0,dy:36,text:`지연: ${S.stN}클럭 (칸 수만큼 증가)`,tone:"sun"},{id:"thr",x:0,y:-75,z:44,dy:-30,text:"처리량: 매 클럭 1개 그대로",tone:"ok"}];
         return {B,L,W:seq(S.stN-1,i=>({...link(B[i],B[i+1]),arrow:1}))};
       }},
      {n:"칩마다 달라요",k:"개념",h:"실제 칩의 파이프라인은 다양해요",legend:EX,
       b:`<p>실제 스위치·라우터 칩은 보통 패브릭 앞의 <b>입구 파이프라인</b>과 뒤의 <b>출구 파이프라인</b>으로 나뉘고, 단계도 10~20칸이 넘을 때가 많아요.</p><p>순서와 개수는 칩마다 달라도, 한 클럭씩 분업해 정상 패킷을 멈추지 않는 원리는 같아요.</p>`,
       r:`요즘은 P4 같은 언어로 표 찾기 순서나 헤더 해석을 바꿀 수 있는 프로그래밍 가능 파이프라인 칩도 쓰여요.`,
       scene:()=>{
         const p1=part("pad","inP",-215,0,{w:215,d:130,h:8,m:"pad"}), p2=part("pad","outP",215,0,{w:190,d:130,h:8,m:"pad"});
         const s1=part("netgear3Stage","i1",-265,0,{z:8,w:68,d:58,h:42,badge:"해석",fs:12,m:"navy"});
         const s2=part("netgear3Stage","i2",-165,0,{z:8,w:68,d:58,h:42,badge:"검색",fs:12,m:"acc"});
         const fb=part("netgear3Fabric","fb",0,0,{w:92,d:92,h:40});
         const s3=part("netgear3Stage","o1",165,0,{z:8,w:68,d:58,h:42,badge:"수정",fs:12,m:"teal"});
         const s4=part("netgear3Stage","o2",260,0,{z:8,w:68,d:58,h:42,badge:"출력",fs:12,m:"green"});
         return {B:[p1,p2,s1,s2,fb,s3,s4],
           L:[above(p1,"입구 파이프라인",{dy:-66}),under(fb,"패브릭 / 버퍼"),above(p2,"출구 파이프라인",{dy:-66})],
           W:[{...link(s1,s2,{z:18}),arrow:1},{...link(s2,fb,{z:18}),flow:go2(1.2,"sun",1)},{...link(fb,s3,{z:18}),flow:go2(1.2,"green",1)},{...link(s3,s4,{z:18}),arrow:1}]};
       }}
    ]
  };
})();

/* ───────── 레슨 4: TTL 줄이기와 체크섬 다시 계산 (TTLCSUM) ───────── */
const TTLCSUM=(()=>{
  // 16비트 1의 보수 덧셈 도우미 (작은 4워드 IPv4 머리말 예시)
  const hex4=v=>v.toString(16).toUpperCase().padStart(4,"0");
  const rawSum=a=>a.reduce((x,y)=>x+y,0);
  const fold16=s=>{ let v=s; while(v>0xFFFF) v=(v&0xFFFF)+(v>>>16); return v; };
  const csum16=a=>(~fold16(rawSum(a)))&0xFFFF;
  // RFC 1624 증분 갱신: HC' = ~(~HC + ~m + m')
  const incCsum=(hc,oldW,newW)=>csum16([(~hc)&0xFFFF,(~oldW)&0xFFFF,newW]);
  const WORDS=ttl=>[0x4500,(ttl<<8)|0x06,0xC000,0xC633]; // 버전·길이, TTL+TCP(06), 192.0, 198.51
  const TTL_PICKS=[64,63,10,255];
  return {
    id:"ttl-csum",title:"TTL 줄이기와 체크섬 다시 계산",sub:"라우터를 지날 때마다 수명(TTL)을 1 줄이고, 16비트 검사값도 바로 고쳐요.",legend:SIM,
    key:"TTL 수명 Time To Live 체크섬 16비트 1의 보수 덧셈 증분 갱신 RFC 1624 IPv4",
    init:()=>({step:0,ttl0:4,hop:0,arr:1,toMe:0,ti:0,fix:0,it:64}),
    enter:S=>{ S.hop=0; },
    changed:(S,k)=>{ if(k==="ttl0") S.hop=0; },
    acts:{
      nextHop:S=>{ const maxH=Math.min(3,S.ttl0); S.hop=S.hop>=maxH?0:S.hop+1; },
      rstHop:S=>{ S.hop=0; }
    },
    goals:[["TTL이 고리 패킷을 막는 이유",0],["전달할 때 TTL 1 줄이기",1],["TTL 1이 0이 되는 순간 예외",2],["16비트 1의 보수 체크섬 계산",3],["바뀐 값만 고치는 증분 갱신",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["TTL 뜻","남은 홉 수명",0],["0이 되면","폐기·예외 처리",1]];
      if(s===1){ const curT=Math.max(0,S.ttl0-S.hop); return [["지나온 라우터",S.hop+"대",0],["현재 TTL",String(curT),1]]; }
      if(s===2){ const n=S.arr-1, exc=!S.toMe&&n<=0; return [["도착 TTL",String(S.arr),0],["판정",S.toMe?"내 패킷 수신":exc?"0이 됨 → 예외(punt)":"TTL "+n+"로 전달",1]]; }
      if(s===3){ const ttl=TTL_PICKS[S.ti], ws=WORDS(ttl), cs=csum16(ws); return [["TTL (16진수)",`${ttl} (0x${ttl.toString(16).toUpperCase().padStart(2,"0")})`,0],["체크섬","0x"+hex4(cs),1]]; }
      if(s===4){ const oldC=csum16(WORDS(64)), newC=csum16(WORDS(63)), chk=fold16(rawSum(WORDS(63))+(S.fix?newC:oldC)); return [["보낸 체크섬","0x"+hex4(S.fix?newC:oldC),0],["다음 라우터 검사","0x"+hex4(chk),1]]; }
      if(s===5){ const wOld=(S.it<<8)|0x06, wNew=((S.it-1)<<8)|0x06, oldC=csum16(WORDS(S.it)), newC=incCsum(oldC,wOld,wNew); return [["옛 체크섬","0x"+hex4(oldC),0],["새 체크섬","0x"+hex4(newC),1]]; }
      return [["회로 처리","1클럭 안 완료",0],["IPv6는","머리말 체크섬 없음",1]];
    },
    steps:[
      {n:"수명 TTL",k:"개념",h:"길 잃은 패킷이 영원히 돌지 않게",legend:EX,
       b:`<p>경로표가 꼬여 라우터끼리 서로에게 패킷을 떠넘기는 고리가 생기면 패킷이 영원히 돌 수 있어요. 이걸 막으려고 IPv4 머리말에 <b>수명(TTL)</b> 숫자를 적어요.</p><p>라우터를 하나 지날 때마다 1씩 깎아, 수명이 다한 패킷을 멈춰 세워요.</p>`,
       r:`TTL은 원래 ‘초’ 단위 수명으로 이름 붙였지만, 실제로는 지날 수 있는 라우터 개수(홉 수)로 쓰여요.`,
       scene:()=>{
         const r1=part("hub","r1",-185,75,{w:92,d:80,h:34,m:"acc"}), r2=part("hub","r2",0,-130,{w:92,d:80,h:34,m:"acc"}), r3=part("hub","r3",185,75,{w:92,d:80,h:34,m:"acc"});
         const pk=part("pack","pk",0,-130,{z:42,w:46,d:36,h:28,m:"bad",text:"TTL 1",fs:12});
         return {B:[r1,r2,r3,pk],
           L:[under(r1,"라우터 A (TTL 3→2)"),above(pk,"고리에 빠져 1씩 감소!",{tone:"bad"}),under(r3,"라우터 C (TTL 2→1)")],
           W:[{...link(r1,r2),arrow:1,flow:go2(1.5,"sun",1)},{...link(r2,r3),arrow:1,flow:go2(1.5,"sun",1)},{...link(r3,r1),arrow:1,flow:go2(1.5,"bad",1)}]};
       }},
      {n:"1씩 줄이기",k:"직접 해보기",h:"라우터를 지날 때마다 1을 빼요",
       b:`<p>출발할 때 TTL을 정하고 패킷을 라우터 세 대 너머 목적지로 보내 보세요. 라우터 하나를 지날 때마다 TTL이 1씩 줄어들어요.</p>`,
       c:S=>{ const curT=S.ttl0-S.hop, dead=curT<=0;
         return ctl(range("출발 TTL","ttl0",S.ttl0,2,6,1,String(S.ttl0),"2","6")+GAP+act("nextHop",S.hop<3&&!dead?"다음 라우터로":"처음부터")+act("rstHop","되돌리기",1))
           +`<p>${!S.hop?`출발 전이에요. TTL은 <b>${S.ttl0}</b>이에요.`:dead?`라우터 ${S.hop}에서 1을 빼자 <b>0이 되어 멈췄어요!</b> 목적지까지 닿지 못했어요.`:S.hop===3?`라우터 3대를 지나 <b>TTL ${curT}</b>로 목적지에 무사히 도착했어요!`:`라우터 ${S.hop}을 지나며 TTL이 <b>${curT}</b>로 줄었어요.`}</p>`; },
       scene:S=>{
         const xs=[-250,-85,80,255], curT=S.ttl0-S.hop, dead=curT<=0;
         const rs=[0,1,2].map(i=>part("hub","r"+i,xs[i],0,{w:84,d:74,h:34,m:i<S.hop?(dead&&i===S.hop-1?"bad":"acc"):"navy"}));
         const dst=part("server","dst",xs[3],0,{w:76,d:64,h:92,m:S.hop===3&&!dead?"green":"steel"});
         const px=S.hop===0?-325:dead?xs[S.hop-1]:S.hop===3?xs[3]:xs[S.hop-1]+82;
         const pk=part("pack","pk",px,0,{z:S.hop===3&&!dead?96:dead?42:8,w:46,d:36,h:28,m:dead?"bad":S.hop===3?"green":"sun",text:"TTL "+curT,fs:11});
         return {B:[...rs,dst,pk],
           L:[under(rs[0],"라우터 1"),under(rs[1],"라우터 2"),under(rs[2],"라우터 3"),under(dst,"목적지"),above(pk,dead?"만료! 전달 중단":S.hop===3?"도착!":`남은 TTL ${curT}`,{tone:dead?"bad":S.hop===3?"ok":"sun"})],
           W:[link(rs[0],rs[1]),link(rs[1],rs[2]),link(rs[2],dst)],V:[[-340,0,0],[290,0,130]]};
       }},
      {n:"TTL 1의 순간",k:"직접 해보기",h:"TTL 1로 들어오면 그 자리에서 멈춰요",
       b:`<p>전달할 패킷이 TTL 1로 들어오면 0을 기다리지 않고 <b>1을 빼 0이 되는 순간</b> 예외로 처리해요.</p>`,
       c:S=>{ const n=S.arr-1, exc=!S.toMe&&n<=0;
         return ctl(pickN("들어온 TTL","arr",[3,2,1],S.arr,"")+picks("목적지","toMe",["다른 곳 전달","이 라우터 자신"],S.toMe))
           +`<p>${S.toMe?`내 주소라 전달하지 않고 TTL ${S.arr}이어도 <b>그대로 수신해요.</b>`:exc?`<b>1 − 1 = 0!</b> 바로 만료 예외(punt)로 CPU에 넘기고 전달하지 않아요.`:`${S.arr} − 1 = <b>${n}</b>이라 정상 길로 다음 홉에 보내요.`}</p>`; },
       r:`TTL 0 패킷은 선 밖으로 내보내지 않아요. 그래서 TTL 1이 바로 만료예요.`,
       scene:S=>{
         const n=S.arr-1, exc=!S.toMe&&n<=0;
         const pk=part("pack","inPk",-255,0,{w:52,d:40,h:30,m:exc?"bad":"sun",text:"TTL "+S.arr,fs:12});
         const stg=part("netgear3Stage","chk",-40,0,{w:106,d:82,h:54,m:exc?"bad":S.toMe?"sun":"teal",badge:S.toMe?"내 주소":"TTL - 1",fs:14});
         const out=part("netgear3Card","out",230,-95,{chipTxt:"다음 홉",m:!S.toMe&&!exc?"green":"steel",st:!S.toMe&&!exc?"ok":"off"});
         const cpu=part("chip","cpu",230,105,{m:exc?"bad":S.toMe?"sun":"steel",text:"CPU",fs:19});
         return {B:[pk,stg,out,cpu],
           L:[under(pk,`도착 TTL ${S.arr}`),above(stg,S.toMe?"전달 안 함":`${S.arr} − 1 = ${n}`,{tone:exc?"bad":"sun"}),above(out,!S.toMe&&!exc?`TTL ${n} 전달`:"전달 안 함",{tone:!S.toMe&&!exc?"ok":"mute"}),under(cpu,exc?"0이 됨 → 예외(punt)":S.toMe?"내 패킷 수신":"CPU 안 거침",{tone:exc?"bad":S.toMe?"sun":"mute"})],
           W:[{...link(pk,stg),arrow:1,flow:go2(1.2,exc?"bad":"sun",1)},
              {...link(stg,out,{at:95}),flow:!S.toMe&&!exc?go2(1,"green",2):null},
              {...link(stg,cpu,{at:95}),tone:exc?"bad":S.toMe?"sun":"road",flow:exc?go2(1.2,"bad",2):S.toMe?go2(1.2,"sun",2):null}]};
       }},
      {n:"16비트 덧셈",k:"직접 해보기",h:"16비트 1의 보수 덧셈으로 계산해요",
       b:`<p>머리말을 16비트 조각으로 더해 올림수를 다시 더하고 비트를 뒤집어요. 실제 20B(10조각)와 같은 원리를 4조각으로 계산해 봐요.</p>`,
       c:S=>{ const ttl=TTL_PICKS[S.ti], ws=WORDS(ttl), raw=rawSum(ws), hi=raw>>>16, lo=raw&0xFFFF, fld=fold16(raw), cs=csum16(ws);
         return ctl(picks("TTL 바꿔 보기","ti",TTL_PICKS.map(v=>`TTL ${v}`),S.ti))
           +table(["단계","16진수 계산"],[
             ["4조각 합",`4500+${hex4(ws[1])}+C000+C633 = <b>${raw.toString(16).toUpperCase()}</b>`],
             ["올림수 합",`${hex4(lo)} + ${hi} = <b>${hex4(fld)}</b>`],
             ["반전 (~)",`<b>${hex4(cs)}</b> (체크섬)`]
           ]); },
       scene:S=>{
         const ttl=TTL_PICKS[S.ti], ws=WORDS(ttl), cs=csum16(ws);
         const bs=ws.map((w,i)=>({id:"w"+i,x:-295,y:-150+i*88,z:0,w:96,d:58,h:34,face:hex4(w),fs:18,tone:i===1?"sun mono":"mono"}));
         const add=part("chip","add",-15,0,{w:102,d:96,h:34,m:"acc",text:"+16b",fs:20});
         const res={id:"res",x:175,y:-36,z:0,w:112,d:72,h:52,face:hex4(cs),fs:22,tone:"sun mono"};
         return {B:[...bs,add,res],
           L:[above(bs[0],"머리말 16비트 조각",{tone:"mute"}),above(add,"합 → 올림수 → ~반전"),under(res,`체크섬 0x${hex4(cs)}`,{tone:"sun"})],
           W:[...bs.map(b=>link(b,add,{at:-135})),{...link(add,res),arrow:1,flow:go2(1.2,"sun",1)}]};
       }},
      {n:"TTL과 체크섬",k:"직접 해보기",h:"TTL만 1 줄어도 체크섬이 바뀌어요",
       b:`<p>TTL도 머리말의 한 칸이에요. 라우터 1이 TTL을 64에서 63으로 줄였는데 체크섬을 옛 값 그대로 두면 다음 라우터에서 무슨 일이 생길까요?</p>`,
       c:S=>{ const oldC=csum16(WORDS(64)), newC=csum16(WORDS(63)), used=S.fix?newC:oldC, chk=fold16(rawSum(WORDS(63))+used);
         return ctl(picks("라우터 1의 행동","fix",["체크섬 안 고침 (옛 값)","체크섬 다시 계산"],S.fix))
           +`<p>라우터 2가 조각들과 체크섬(<b>0x${hex4(used)}</b>)을 모두 더하면 <b>0x${hex4(chk)}</b>예요. ${S.fix?"모든 비트가 1(FFFF)이라 <b>정상 통과!</b>":"FFFF가 아니에요! 머리말이 깨졌다고 보고 <b>패킷을 버려요.</b>"}</p>`; },
       scene:S=>{
         const oldC=csum16(WORDS(64)), newC=csum16(WORDS(63)), ok=!!S.fix;
         const r1=part("netgear3Stage","r1",-230,0,{w:104,d:80,h:52,m:"teal",badge:"TTL 64→63",fs:12});
         const pk=part("pack","pk",0,0,{w:76,d:54,h:34,m:ok?"sun":"bad",text:hex4(ok?newC:oldC),fs:15});
         const r2=part("netgear3Stage","r2",230,0,{w:104,d:80,h:52,m:ok?"green":"bad",st:ok?"ok":"bad",badge:ok?"FFFF":"FEFF",fs:15,mono:1});
         return {B:[r1,pk,r2],
           L:[under(r1,"라우터 1"),above(pk,ok?"새 체크섬":"옛 체크섬 그대로",{tone:ok?"ok":"bad"}),under(r2,ok?"검사 통과!":"깨짐 판정 · 버림",{tone:ok?"ok":"bad"})],
           W:[{...link(r1,pk),arrow:1},{...link(pk,r2),arrow:1,tone:ok?"acc":"bad"}]};
       }},
      {n:"차이만 고치기",k:"직접 해보기",h:"전체를 안 더하고 바뀐 만큼만 고쳐요",
       b:`<p>바뀐 건 TTL 1뿐인데 20바이트 전체를 매번 다시 더할 필요는 없어요. 16비트 칸의 위쪽 바이트가 1 줄었으니 체크섬은 보통 <b>+0x0100</b>만큼만 갱신해요.</p>`,
       c:S=>{ const wOld=(S.it<<8)|0x06, wNew=((S.it-1)<<8)|0x06, oldC=csum16(WORDS(S.it)), newC=incCsum(oldC,wOld,wNew);
         return ctl(range("들어온 TTL","it",S.it,2,255,1,String(S.it),"2","255"))
           +`<p>TTL ${S.it} → ${S.it-1}: 옛 체크섬 <b>0x${hex4(oldC)}</b>에 바뀐 차이만 반영하면 <b>0x${hex4(newC)}</b>예요. 10조각 전체를 다시 더한 값(<b>0x${hex4(csum16(WORDS(S.it-1)))}</b>)과 정확히 같아요.</p>`; },
       r:`올림수가 0xFFFF를 넘을 때의 모서리 경우까지 정확히 처리하는 공식이 RFC 1624에 정리돼 있어요.`,
       scene:S=>{
         const oldC=csum16(WORDS(S.it)), newC=incCsum(oldC,(S.it<<8)|0x06,((S.it-1)<<8)|0x06);
         const all=seq(10,i=>({id:"a"+i,x:-300+(i%5)*48,y:-130+Math.floor(i/5)*96,z:0,w:38,d:38,h:22,face:String(i+1),fs:13,tone:"thin"}));
         const inc=part("chip","inc",175,-45,{w:96,d:86,h:34,m:"sun",text:"+0100",fs:18});
         const out={id:"outC",x:120,y:95,z:0,w:122,d:62,h:38,face:hex4(newC),fs:20,tone:"acc mono"};
         return {B:[...all,inc,out],
           L:[{id:"al",x:-140,y:75,z:0,dy:65,text:"전체 다시 더하기 (10칸)",tone:"mute"},above(inc,`옛 ${hex4(oldC)} + 차이만`,{tone:"sun"}),under(out,`새 체크섬 ${hex4(newC)}`,{tone:"ok"})],
           W:[{...link(inc,out),arrow:1,flow:go2(1,"sun",1)}]};
       }},
      {n:"회로로 한 번에",k:"개념",h:"칩 안에서는 보통 회로가 바로 해요",legend:EX,
       b:`<p>TTL에서 1을 빼고 체크섬에 차이를 더하는 일은 덧셈 몇 줄뿐이라, 전용 칩의 <b>고쳐 쓰기 칸 회로</b>가 한 클럭 안에 끝내 버려요.</p><p>CPU를 부르는 건 1을 뺐을 때 0이 된 예외 순간뿐이에요.</p>`,
       r:`IPv6에서는 라우터 부담을 더 줄이려고 아예 머리말 체크섬을 없앴어요. 대신 TTL 이름만 ‘홉 제한(Hop Limit)’으로 바꿔 1씩 줄여요.`,
       scene:()=>{
         const p=part("pad","rw",0,0,{w:360,d:190,h:10,m:"pad"});
         const sub=part("chip","sub",-85,0,{z:10,w:88,d:84,h:30,m:"teal",text:"TTL-1",fs:17});
         const add=part("chip","add",85,0,{z:10,w:88,d:84,h:30,m:"sun",text:"+0100",fs:17});
         const inp=part("pack","pi",-285,0,{w:46,d:36,h:26,m:"card",text:"64",fs:14});
         const out=part("pack","po",285,0,{w:46,d:36,h:26,m:"green",text:"63",fs:14});
         return {B:[p,sub,add,inp,out],
           L:[above(p,"파이프라인 ‘고쳐 쓰기’ 칸",{dy:-96}),under(sub,"1 빼기 회로"),above(add,"체크섬 갱신 회로",{dy:-34}),under(out,"1클럭 안에 완료",{tone:"ok"})],
           W:[{...link(inp,sub,{z:18}),flow:go2(1,"sun",2)},{...link(sub,add,{z:18}),arrow:1},{...link(add,out,{z:18}),flow:go2(1,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 레슨 5: 옆길로 빼내기(punt) (PUNT) ───────── */
const PUNT=(()=>{
  const PKTS=[
    ["일반 전달 (TTL 50)",0,"정상 길 직행","전달표에서 출구만 찾아 바로 내보내요. CPU는 이 패킷이 지나간 줄도 몰라요."],
    ["TTL 만료 (TTL 1→0)",1,"CPU로 punt","1을 빼자 0이 됐어요. 보낸 쪽에 ‘시간 초과’ 알림을 만들려고 CPU로 빼내요."],
    ["라우터 자신에게 온 관리 패킷",1,"CPU로 punt","목적지가 라우터 자신의 주소예요. SSH나 ping에 답하려면 CPU가 읽어야 해요."],
    ["ARP 요청 (MAC 묻기)",1,"CPU로 punt","다음 홉의 MAC을 묻고 답해 ARP 표를 채우는 일은 제어 평면이 맡아요."],
    ["경로 프로토콜 (OSPF·BGP)",1,"CPU로 punt","이웃 라우터와 길 정보를 주고받는 메시지라 CPU가 경로표를 고쳐야 해요."]
  ];
  const resetSim=S=>{ S.tk=0; S.norm=0; S.pq=0; S.pDone=0; S.pDrop=0; S.r=rng(31); };
  return {
    id:"punt",title:"옆길로 빼내기(punt)",sub:"정상 패킷은 빠른 길로 그대로 보내고, 예외 패킷만 CPU행 옆길로 빼요.",legend:SIM,
    key:"punt 예외 패킷 고속 경로 저속 경로 CPU 큐 ICMP traceroute 소프트웨어 분기",
    init:()=>({step:0,pk:0,hi:0,tk:0,norm:0,pq:0,pDone:0,pDrop:0,r:rng(31),pin:600,pcap:400,sep:0,swm:1}),
    enter:S=>{ resetSim(S); },
    changed:(S,k)=>{ if(k==="hi") resetSim(S); },
    acts:{
      pTick:S=>{
        if(S.tk>=20) return false; S.tk++;
        const prob=S.hi?.32:.05;
        for(let i=0;i<6;i++){
          if(S.r()<prob){ if(S.pq<8) S.pq++; else S.pDrop++; }
          else S.norm++;
        }
        if(S.tk%2===0&&S.pq>0){ S.pq--; S.pDone++; }
        if(S.tk>=20) return false;
      },
      pReset:resetSim
    },
    goals:[["CPU가 봐야 하는 패킷 분류하기",0],["정상 길은 멈추지 않는 두 길",1],["예외 패킷만 CPU 큐에 쌓이는 모습",2],["큐가 차면 예외 패킷 버리기",3],["소프트웨어 분기와 하드웨어 punt 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["패킷 종류",PKTS[S.pk][0].split(" ")[0],0],["보낼 길",PKTS[S.pk][2],1]];
      if(s===1) return [["정상 패킷 길","고속 직행",0],["예외 패킷 길","옆길 (punt)",1]];
      if(s===2) return [["정상 통과",S.norm+"개 (손실 0)",0],["CPU 큐",S.pq+" / 8개",S.pq>5?1:0],["예외 버림",S.pDrop+"개",S.pDrop?1:0]];
      if(s===3){ const ex=Math.max(0,S.pin-S.pcap); return [["예외 유입",num(S.pin)+"/초",0],["CPU 처리",num(S.pcap)+"/초",0],["버려짐",ex?num(ex)+"/초":"0/초",ex?1:0]]; }
      if(s===4) return [["큐 구성",S.sep?"종류별 분리":"하나로 섞음",0],["경로 메시지",S.sep?"안전하게 통과":"밀려서 손실!",1]];
      if(s===5) return [["방식",S.swm?"칩 punt":"SW 분기",0],["정상 패킷 속도",S.swm?"100% 유지":"크게 느려짐",1]];
      return [["traceroute 원리","TTL 1,2,3… 만료",0],["답장 만드는 곳","각 라우터 CPU",1]];
    },
    steps:[
      {n:"누가 CPU로?",k:"직접 해보기",h:"CPU가 직접 봐야 하는 패킷 고르기",legend:EX,
       b:`<p>전용 칩은 정해진 전달 일만 빠르게 해요. 판단이나 답장이 필요한 특별한 패킷은 CPU로 빼내는데, 이 동작을 <b>punt</b>라고 불러요.</p>`,
       c:S=>ctl(picks("패킷을 골라 보세요","pk",PKTS.map(p=>p[0]),S.pk))+`<p>판정: <b>${PKTS[S.pk][2]}</b><br>${PKTS[S.pk][3]}</p>`,
       scene:S=>{
         const isP=PKTS[S.pk][1]===1;
         const pk=part("pack","pk",-260,0,{w:50,d:38,h:28,m:isP?"sun":"green",text:isP?"예외":"정상",fs:12});
         const cls=part("netgear3Stage","cls",-40,0,{w:102,d:80,h:52,m:isP?"sun":"teal",badge:"분류 칩",fs:13});
         const fast=part("netgear3Card","fast",235,-95,{chipTxt:"출구",m:isP?"steel":"green",st:isP?"off":"ok"});
         const cpu=part("chip","cpu",235,105,{m:isP?"sun":"steel",text:"CPU",fs:19});
         return {B:[pk,cls,fast,cpu],
           L:[under(pk,"들어온 패킷"),above(cls,"칩이 예외 판별"),above(fast,isP?"통과 안 함":"빠른 길 직행",{tone:isP?"mute":"ok"}),under(cpu,isP?"옆길로 punt!":"CPU 안 거침",{tone:isP?"sun":"mute"})],
           W:[{...link(pk,cls),flow:go2(1.2,isP?"sun":"green",1)},
              {...link(cls,fast,{at:95}),flow:!isP?go2(1,"green",3):null},
              {...link(cls,cpu,{at:95}),tone:isP?"sun":"road",flow:isP?go2(1.3,"sun",2):null}]};
       }},
      {n:"두 갈래 길",k:"개념",h:"옆길로 빼도 정상 길은 멈추지 않아요",legend:EX,
       b:`<p>고속도로 한쪽 끝에 톨게이트 사무실로 빠지는 <b>옆길</b>이 있는 것과 같아요. 사무실에 차가 밀려도 고속도로 본선 차들은 제 속도로 달려요.</p><p>하드웨어 라우터에서도 정상 패킷 길과 CPU행 옆길은 물리적으로 분리돼 있어요.</p>`,
       r:`고속으로 곧장 지나가는 길을 ‘빠른 길(fast path)’, CPU로 빠져 처리하는 길을 ‘느린 길(slow path)’이라고도 해요.`,
       scene:()=>{
         const c1=part("netgear3Card","c1",-255,-75,{chipTxt:"입구"});
         const fb=part("netgear3Fabric","fb",0,-75,{w:98,d:92,h:40});
         const c2=part("netgear3Card","c2",255,-75,{chipTxt:"출구"});
         const q=part("belt","pq",-5,115,{w:190,d:50,h:28});
         const cpu=part("chip","cpu",240,115,{m:"sun",text:"CPU",fs:19});
         return {B:[c1,fb,c2,q,cpu],
           L:[above(c1,"정상 고속 길 (멈춤 없음)",{tone:"ok"}),above(c2,"속도 그대로 출력",{tone:"ok"}),under(q,"예외 전용 옆길 (punt 큐)"),under(cpu,"제어 평면 CPU",{tone:"sun"})],
           W:[{...link(c1,fb),tone:"acc",flow:go2(.9,"green",3)},{...link(fb,c2),tone:"acc",flow:go2(.9,"green",3)},
              {p:[[-195,-15,4],[-195,115,4],[-112,115,4]],tone:"sun",arrow:1,flow:go2(2,"sun",1)},
              {...link(q,cpu),flow:go2(2.2,"sun",1)}]};
       }},
      {n:"속도 차이",k:"직접 해보기",h:"정상 패킷은 그대로, 예외만 쌓여요",
       b:`<p>매 박자 패킷 6개가 들어와요. 정상 패킷은 곧바로 빠져나가고, 예외 패킷만 느린 CPU행 큐(8칸)에 쌓여요. 예외 비율을 바꿔 흘려 보세요.</p>`,
       c:S=>ctl(picks("예외 패킷 비율","hi",["평소 (약 5%)","예외 폭증 (약 32%)"],S.hi)+GAP+playBtn("pTick","패킷 흘리기",300)+act("pReset","비우기",1))
         +`<p>${!S.tk?"눌러서 정상 길과 CPU 큐가 얼마나 다르게 움직이는지 보세요.":`정상 패킷 <b>${S.norm}개는 하나도 안 막히고 통과</b>했어요. 반면 예외 큐는 ${S.pq}칸 찼고 ${S.pDrop?`<b>${S.pDrop}개</b>가 넘쳐 버려졌어요.`:"아직 여유가 있어요."}`}</p>`,
       scene:S=>{
         const c1=part("netgear3Card","c1",-255,-80,{chipTxt:"입구"});
         const c2=part("netgear3Card","c2",255,-80,{chipTxt:"출구",m:"green"});
         const qs=seq(S.pq,i=>part("pack","pq"+i,-135+i*36,105,{w:28,d:28,h:22,m:i>=6?"bad":"sun"}));
         const pd=part("pad","qp",-10,105,{w:315,d:62,h:6,m:"pad"});
         const cpu=part("chip","cpu",255,105,{m:S.pq>5?"bad":S.pq>2?"sun":"navy",text:"CPU",fs:19});
         return {B:[c1,c2,pd,...qs,cpu],
           L:[above(c1,`정상 통과: ${S.norm}개`,{tone:"ok"}),under(pd,`CPU행 큐: ${S.pq}/8칸`,{tone:S.pq>5?"bad":"sun"}),under(cpu,S.pq>5?"CPU 바쁨":"CPU 처리 중",{tone:S.pq>5?"bad":"mute"})],
           W:[{...link(c1,c2),tone:"acc",flow:go2(.8,"green",4)},{p:[[-255,-20,4],[-255,105,4],[-175,105,4]],tone:"sun",arrow:1},{...link(pd,cpu),arrow:1}]};
       }},
      {n:"큐가 넘치면",k:"직접 해보기",h:"CPU행 큐가 꽉 차면 버려요",
       b:`<p>예외 유입이 CPU 처리 한도를 넘으면 100칸짜리 큐가 차고 넘친 만큼 버려요.</p>`,
       c:S=>{ const ex=Math.max(0,S.pin-S.pcap), fill=ex?(100/ex):0;
         return ctl(range("예외 유입","pin",S.pin,100,1500,100,`초당 ${num(S.pin)}개`,"100","1,500")+range("CPU 한도","pcap",S.pcap,200,1000,200,`초당 ${num(S.pcap)}개`,"200","1,000"))
           +`<p>${ex?`초당 <b>${num(ex)}개</b> 초과! 빈 큐가 <b>${fill<1?fill.toFixed(2):fill.toFixed(1)}초</b> 만에 차고 그 뒤로 버려져요.`:"유입을 따라잡아 버려지는 패킷이 없어요."}</p>`; },
       r:`큐를 너무 키우면 응답만 늦어져, 넘치는 예외를 버려 CPU를 지켜요.`,
       scene:S=>{
         const ex=Math.max(0,S.pin-S.pcap), over=ex>0;
         const c1=part("netgear3Card","c1",-255,0,{chipTxt:"칩"});
         const q=part("belt","qb",-25,0,{w:170,d:54,h:30});
         const cpu=part("chip","cpu",230,-65,{m:over?"bad":"sun",text:"CPU",fs:19});
         const drp=part("pack","drp",230,105,{w:58,d:46,h:34,m:over?"bad":"off",text:over?num(ex):"0",fs:14});
         return {B:[c1,q,cpu,drp],
           L:[under(c1,`유입 ${num(S.pin)}/초`),above(q,over?"큐 꽉 참!":"큐 여유",{tone:over?"bad":"ok"}),above(cpu,`처리 ${num(S.pcap)}/초`,{tone:over?"bad":"ok"}),under(drp,over?`버림 ${num(ex)}/초`:"버림 없음",{tone:over?"bad":"mute"})],
           W:[{...link(c1,q),flow:go2(over?.7:1.5,over?"bad":"sun",over?3:2)},{...link(q,cpu,{at:110}),flow:go2(1.3,"green",2)},{...link(q,drp,{at:110}),tone:over?"bad":"mute",flow:over?go2(1,"bad",2):null}]};
       }},
      {n:"옆길의 종류",k:"직접 해보기",h:"예외에도 중요한 순서가 있어요",legend:EX,
       b:`<p>모든 예외 패킷을 한 줄에 섞어 세우면, 덜 급한 TTL 만료 패킷이 몰릴 때 꼭 필요한 <b>경로 프로토콜 메시지</b>까지 같이 버려질 수 있어요.</p>`,
       c:S=>ctl(picks("CPU행 큐 구조","sep",["큐 1개로 섞어 담기","종류별 큐로 나누기"],S.sep))
         +`<p>${S.sep?"중요한 경로 메시지는 전용 줄로 바로 CPU에 닿아요. TTL 만료가 쏟아져도 이웃 라우터 연결이 끊기지 않아요.":"TTL 만료 패킷이 큐를 다 차지해 경로 메시지가 밀려 버려져요. 이웃 연결이 끊길 수 있어요."}</p>`,
       scene:S=>{
         const cpu=part("chip","cpu",245,0,{m:S.sep?"sun":"bad",text:"CPU",fs:19});
         if(!S.sep){
           const b=part("belt","b0",-55,0,{w:280,d:60,h:30});
           const ps=seq(5,i=>part("pack","p"+i,-145+i*46,0,{z:30,w:32,d:30,h:22,m:i===0?"sun":"bad",text:i===0?"경로":"TTL",fs:10}));
           return {B:[b,...ps,cpu],L:[above(ps[0],"뒤에 막힌 경로 메시지!",{tone:"bad"}),under(b,"섞여 있는 단일 큐"),under(cpu,"경로 메시지 놓침",{tone:"bad"})],W:[{...link(b,cpu),flow:go2(1.5,"bad",2)}]};
         }
         const b1=part("belt","b1",-55,-95,{w:260,d:52,h:28}), b2=part("belt","b2",-55,95,{w:260,d:52,h:28});
         const p1=part("pack","p0",-25,-95,{z:28,w:42,d:32,h:24,m:"green",text:"경로",fs:12});
         const p2=seq(4,i=>part("pack","p"+(i+1),-135+i*50,95,{z:28,w:32,d:30,h:22,m:"bad",text:"TTL",fs:10}));
         return {B:[b1,b2,p1,...p2,cpu],L:[above(b1,"중요 큐 (경로 메시지 안전)",{tone:"ok"}),under(b2,"일반 예외 큐 (TTL 만료)",{tone:"bad"}),under(cpu,"중요 신호 먼저 처리",{tone:"ok"})],
           W:[{...link(b1,cpu,{at:135}),flow:go2(1,"green",2)},{...link(b2,cpu,{at:135}),flow:go2(2,"bad",1)}]};
       }},
      {n:"SW 분기와 차이",k:"직접 해보기",h:"소프트웨어 if문과 어떻게 다를까요?",legend:EX,
       b:`<p>소프트웨어 라우터는 한 CPU 안에서 <code>if (ttl <= 1)</code>로 갈라 처리해요. 반면 전용 칩의 punt는 <b>일하는 기계 자체가 둘로 나뉘어요.</b></p>`,
       c:S=>ctl(picks("장비 구조","swm",["소프트웨어 분기 (한 CPU)","하드웨어 punt (칩 + CPU)"],S.swm))
         +`<p>${S.swm?"칩은 정상 패킷만 계속 밀고, CPU만 예외를 따로 처리해요. 예외가 폭증해도 정상 패킷 속도가 떨어지지 않아요.":"같은 CPU가 정상 전달과 예외 처리를 나눠 써요. 예외가 몰리면 정상 패킷 전달 속도까지 함께 곤두박질쳐요."}</p>`,
       scene:S=>{
         const cr=part("crowd","cr",-280,0,{w:110,d:96,n:8});
         if(!S.swm){
           const sv=part("server","sv",0,0,{w:100,d:84,h:112,m:"bad",st:"bad",icon:"gear"});
           const out=part("hub","out",255,0,{w:88,d:76,h:34,st:"bad"});
           return {B:[cr,sv,out],L:[under(cr,"정상 + 예외 섞임"),above(sv,"한 CPU가 둘 다 처리 → 과부하",{tone:"bad"}),under(out,"정상 속도까지 급락",{tone:"bad"})],
             W:[{...link(cr,sv),flow:go2(.9,"bad",3)},{...link(sv,out),flow:go2(3,"bad",1)}]};
         }
         const lc=part("netgear3Card","lc",0,-85,{chipTxt:"ASIC",m:"teal"});
         const cpu=part("chip","cpu",0,115,{m:"bad",text:"CPU",fs:19});
         const out=part("hub","out",255,-85,{w:88,d:76,h:34,m:"green"});
         return {B:[cr,lc,cpu,out],L:[under(cr,"정상 + 예외 섞임"),above(lc,"칩: 정상 길 100%",{tone:"ok"}),under(cpu,"CPU만 바쁨 (격리됨)",{tone:"sun"}),under(out,"정상 속도 유지!",{tone:"ok"})],
           W:[{...link(cr,lc,{turn:"y"}),flow:go2(.8,"green",3)},{...link(lc,out),flow:go2(.8,"green",3)},{...link(lc,cpu),tone:"bad",flow:go2(1.4,"bad",2)}]};
       }},
      {n:"traceroute",k:"개념",h:"traceroute가 바로 punt를 써요",legend:EX,
       b:`<p><code>net</code> 앱의 traceroute에서 TTL을 1, 2, 3으로 올려 보낼 때 돌아오는 답장이 바로 각 라우터에서 <b>punt되어 CPU가 만든 ICMP 알림</b>이에요.</p><p>그래서 라우터 CPU가 바빠 traceroute에 <code>*</code>가 떠도, 그 라우터를 지나가는 정상 패킷은 멀쩡할 수 있어요.</p>`,
       r:`장비마다 CPU를 아끼려고 ICMP 시간 초과 답장에 속도 제한을 걸어 두기도 해요. 다음 레슨에서 바로 그 장치를 배워요.`,
       scene:()=>{
         const me=part("laptop","me",-275,0,{w:92,d:70,h:70});
         const r1=part("hub","r1",-80,-50,{w:84,d:74,h:32,m:"acc"}), c1=part("chip","c1",-80,105,{w:62,d:62,h:24,m:"sun",text:"CPU",fs:13});
         const r2=part("hub","r2",110,-50,{w:84,d:74,h:32,m:"acc"}), c2=part("chip","c2",110,105,{w:62,d:62,h:24,m:"sun",text:"CPU",fs:13});
         const sv=part("server","sv",285,-50,{w:74,d:64,h:88,m:"green"});
         return {B:[me,r1,c1,r2,c2,sv],
           L:[under(me,"나 (traceroute)"),above(r1,"TTL 1 → punt"),under(c1,"답장 1"),above(r2,"TTL 2 → punt"),under(c2,"답장 2"),above(sv,"목적지")],
           W:[{...link(me,r1,{turn:"y"}),flow:go2(1.4,"sun",2)},{...link(r1,r2),flow:go2(1.4,"sun",1)},{...link(r2,sv),flow:go2(1.4,"green",1)},
              {...link(r1,c1),tone:"sun",arrow:1},{...link(r2,c2),tone:"sun",arrow:1},
              {p:[[-112,105,6],[-275,105,6],[-275,45,6]],tone:"bad",arrow:1}]};
       }}
    ]
  };
})();

/* ───────── 레슨 6: CPU를 지키는 속도 제한 (COPP) ───────── */
const COPP=(()=>{
  const BURST_IN=400, BURST_SEC=.5; // 0.5초 동안 초당 400개 = 200개 순간 유입
  const burstRes=(rate,bkt)=>{ const avail=bkt+rate*BURST_SEC, need=BURST_IN*BURST_SEC, pass=Math.min(need,avail); return {pass:Math.round(pass),drop:Math.round(need-pass)}; };
  const resetTok=S=>{ S.tok=4; S.ok=0; S.no=0; S.last=0; };
  return {
    id:"copp",title:"CPU를 지키는 속도 제한",sub:"예외 패킷이 쏟아져도 CPU가 버틸 수 있게 길목에서 속도를 조절해요.",legend:SIM,
    key:"CoPP Control Plane Policing 토큰 통 속도 제한 하드웨어 집행 설정값 버스트",
    init:()=>({step:0,tok:4,ok:0,no:0,last:0,lim:400,rate:200,bkt:100,split:1,bal:450}),
    enter:S=>{ resetTok(S); },
    acts:{
      t1:S=>{ if(S.tok>=1){ S.tok--; S.ok++; S.last=1; } else { S.no++; S.last=-1; } },
      t3:S=>{ let p=0; for(let i=0;i<3;i++){ if(S.tok>=1){ S.tok--; S.ok++; p++; } else S.no++; } S.last=p===3?1:p>0?2:-1; },
      tAdd:S=>{ S.tok=Math.min(6,S.tok+2); S.last=3; },
      tRst:resetTok
    },
    goals:[["예외 폭주에서 CPU 지키기",0],["토큰 통으로 속도 제한하기",1],["칩 집행과 설정값 덮어쓰기",2],["종류마다 따로 한도 두기",4],["한도 균형 잡기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지키는 대상","제어 평면 CPU",0],["길목 장치","CoPP",1]];
      if(s===1) return [["남은 토큰",S.tok+" / 6개",1],["통과",S.ok+"개",0],["버림",S.no+"개",S.no?1:0]];
      if(s===2){ const pass=Math.min(800,S.lim), drop=Math.max(0,800-S.lim); return [["표의 한도",num(S.lim)+"/초",1],["CPU 도달",num(pass)+"/초",pass>600?1:0],["칩이 버림",num(drop)+"/초",0]]; }
      if(s===3){ const r=burstRes(S.rate,S.bkt); return [["순간 유입","200개 (0.5초)",0],["통과",r.pass+"개",0],["버림",r.drop+"개",r.drop?1:0]]; }
      if(s===4) return [["방식",S.split?"종류별 따로":"한 통 묶기",0],["경로 메시지",S.split?"100% 안전":"약 49% 손실!",1]];
      if(s===5){ const st=S.bal<300?"정상 신호 손실!":S.bal<=600?"균형 적당!":"CPU 과부하!"; return [["설정한 한도",num(S.bal)+"/초",0],["결과",st,S.bal<300||S.bal>600?1:0]]; }
      return [["3장 핵심","빠른 길 + 안전한 옆길",1]];
    },
    steps:[
      {n:"CPU 보호",k:"개념",h:"예외 패킷이 쏟아지면 CPU가 바빠져요",legend:EX,
       b:`<p>잘못된 설정이나 갑작스런 장애로 예외 패킷이 쏟아지면 CPU행 큐가 넘쳐 중요한 경로 신호까지 놓칠 수 있어요.</p><p>그래서 CPU로 들어가는 길목에 속도 제한 문지기를 세워요. 이 방어 장치가 <b>CoPP</b>(제어 평면 정책)예요.</p>`,
       r:`CoPP는 데이터 평면의 정상 패킷은 건드리지 않고, 오직 CPU로 향하는 옆길 패킷의 속도만 조절해요.`,
       scene:()=>{
         const cr=part("crowd","cr",-285,0,{w:110,d:96,n:10});
         const lc=part("netgear3Card","lc",-75,-80,{chipTxt:"ASIC",m:"teal"});
         const out=part("hub","out",230,-80,{w:88,d:74,h:34,m:"green"});
         const gd=part("safe","gd",30,105,{w:76,d:66,h:74,m:"sun",icon:"shield"});
         const cpu=part("chip","cpu",230,105,{m:"acc",text:"CPU",fs:19});
         return {B:[cr,lc,out,gd,cpu],
           L:[under(cr,"정상 + 예외 폭주"),above(lc,"정상 길은 영향 없음",{tone:"ok"}),under(gd,"CoPP 속도 제한",{tone:"sun"}),under(cpu,"안전한 CPU",{tone:"ok"})],
           W:[{...link(cr,lc,{turn:"y"}),flow:go2(1,"green",3)},{...link(lc,out),flow:go2(1,"green",3)},
              {...link(lc,gd,{turn:"y"}),tone:"bad",flow:go2(.9,"bad",3)},{...link(gd,cpu),flow:go2(2,"sun",1)}]};
       }},
      {n:"토큰 통",k:"직접 해보기",h:"토큰이 있을 때만 통과해요",
       b:`<p>보통 속도 제한기는 <b>토큰 통</b> 방식으로 동작해요. 패킷 하나가 지나갈 때 토큰 1개를 내요. 통이 비면 들어온 패킷을 버려요.</p>`,
       c:S=>ctl(act("t1","패킷 1개 보내기")+act("t3","3개 몰아 보내기",1)+act("tAdd","1초 지나기 (토큰 +2)",1)+act("tRst","처음부터",1))
         +`<p>${S.last===0?"통에 토큰이 4개 있어요. 패킷을 보내거나 시간을 흘려 보세요.":S.last===1?"토큰 1개를 내고 <b>통과했어요!</b>":S.last===2?"남은 토큰만큼만 통과하고 <b>나머지는 버려졌어요.</b>":S.last===-1?"토큰이 0개라 <b>통과 못 하고 버려졌어요!</b>":"1초가 지나 토큰이 2개 채워졌어요. (최대 6개)"}</p>`,
       scene:S=>{
         const pk=part("pack","pk",-235,0,{w:50,d:38,h:28,m:S.last===-1?"bad":"sun",text:"예외",fs:13});
         const bk=part("bucket","bk",-15,0,{w:94,d:94,h:112,n:S.tok,max:6});
         const cpu=part("chip","cpu",235,0,{m:"acc",text:"CPU",fs:19});
         return {B:[pk,bk,cpu],
           L:[under(pk,"CPU행 패킷"),above(bk,`토큰 ${S.tok} / 6개`,{tone:S.tok?"sun":"bad"}),under(cpu,S.last===-1?"차단됨 (보호)":"CPU 수신",{tone:S.last===-1?"bad":"ok"})],
           W:[{...link(pk,bk),arrow:1},{...link(bk,cpu),tone:S.tok?"acc":"cut",arrow:1}]};
       }},
      {n:"회로와 설정",k:"직접 해보기",h:"집행은 칩이, 한도 값은 설정으로",
       b:`<p>1레슨에서 봤듯 <b>회로는 고정이고 표의 값만 덮어써요.</b> CoPP도 같아요. 속도를 재고 버리는 집행은 전용 칩 회로가 하고, 관리자는 설정으로 표의 한도 숫자만 바꿔요.</p>`,
       c:S=>{ const pass=Math.min(800,S.lim), drop=Math.max(0,800-S.lim);
         return ctl(range("설정한 CoPP 한도","lim",S.lim,100,1000,100,`초당 ${num(S.lim)}개`,"엄격히","느슨히"))
           +`<p>예외 패킷 800/초가 몰려와도 칩 회로가 표의 값(<b>${num(S.lim)}</b>)을 읽고 초당 <b>${num(drop)}개</b>를 미리 버려요. ${pass>600?"한도가 너무 높아 CPU(안전 600)가 버거워해요.":"CPU에는 초당 "+num(pass)+"개만 닿아 안전해요."}</p>`; },
       r:`속도 제한을 CPU가 직접 하면 쏟아지는 패킷을 받느라 이미 지쳐 버려요. 그래서 꼭 CPU 앞단 하드웨어가 집행해요.`,
       scene:S=>{
         const pass=Math.min(800,S.lim), over=pass>600;
         const cir=part("netgear3Stage","cir",-165,0,{w:104,d:82,h:54,m:"navy",badge:"고정 회로",fs:12});
         const reg={id:"reg",x:-10,y:-200,z:0,w:126,d:68,h:44,face:`한도 ${num(S.lim)}`,fs:16,tone:"sun"};
         const bk=part("bucket","bk",42,30,{w:84,d:84,h:98,n:Math.max(1,Math.round(S.lim/1000*6)),max:6});
         const cpu=part("chip","cpu",245,30,{m:over?"bad":"green",text:"CPU",fs:19});
         return {B:[cir,reg,bk,cpu],
           L:[under(cir,"하드웨어가 집행",{tone:"mute"}),above(reg,"표의 값만 덮어쓰기",{tone:"sun"}),under(bk,`통과 ${num(pass)}/초`),above(cpu,over?"CPU 과부하!":"CPU 안전",{tone:over?"bad":"ok"})],
           W:[{p:[[42,-130,6],[42,-16,6]],tone:"sun",arrow:1},{...link(cir,bk,{turn:"y"}),flow:go2(1,"bad",3)},{...link(bk,cpu),flow:go2(over?.8:1.8,over?"bad":"green",over?3:1)}]};
       }},
      {n:"순간 몰림",k:"직접 해보기",h:"평균 속도와 순간 여유(버스트)",
       b:`<p>정상 신호도 잠깐씩 몰려올 때가 있어요. 토큰 통이 크면 쌓아 둔 토큰으로 <b>순간 몰림(버스트)</b>은 통과시키고, 오래 이어지는 폭주만 막아요.</p>`,
       c:S=>{ const r=burstRes(S.rate,S.bkt);
         return ctl(range("초당 채우는 속도","rate",S.rate,100,400,100,`초당 ${S.rate}개`,"100","400")+range("통 크기 (버스트 여유)","bkt",S.bkt,50,200,50,S.bkt+"개","작게","크게"))
           +`<p>0.5초 동안 200개가 한꺼번에 왔어요. 통에 있던 ${S.bkt}개 + 0.5초간 채워진 ${S.rate/2}개 = ${S.bkt+S.rate/2}개까지 통과! 결과: <b>${r.pass}개 통과, ${r.drop}개 버림.</b></p>`; },
       scene:S=>{
         const r=burstRes(S.rate,S.bkt);
         const bk=part("bucket","bk",-195,0,{w:92,d:92,h:70+S.bkt*.35,n:Math.round(S.bkt/200*6),max:6});
         const b1=part("bar","b1",45,-40,{w:64,d:60,h:Math.max(8,r.pass*.8),m:"green",grow:1});
         const b2=part("bar","b2",195,45,{w:64,d:60,h:Math.max(8,r.drop*.8),m:r.drop?"bad":"steel",grow:1});
         return {B:[bk,b1,b2],
           L:[under(bk,`통 크기 ${S.bkt}개`),above(b1,`통과 ${r.pass}개`,{tone:"ok"}),above(b2,`버림 ${r.drop}개`,{tone:r.drop?"bad":"mute"})],
           V:[[200,0,185]]};
       }},
      {n:"종류별 한도",k:"직접 해보기",h:"종류마다 따로 한도를 둬요",
       b:`<p>지금 덜 급한 ping·TTL 만료가 초당 1,500개 쏟아지고 있어요. 경로 메시지(120/초)와 ARP(150/초)를 지키려면 통을 나눠야 해요.</p>`,
       c:S=>ctl(picks("CoPP 정책","split",["한 통으로 묶기 (합 900/초)","종류마다 따로 한도"],S.split))
         +`<p>${S.split?"경로 메시지(한도 500)와 ARP(한도 300)는 <b>100% 통과</b>해요. 폭주한 ‘그 밖’만 한도 100으로 잘라 내요.":"한 통(900/초)을 같이 쓰니 1,500개 폭주가 토큰을 거의 가져가, 경로 메시지도 약 <b>49%나 버려져요!</b>"}</p>`,
       r:`실제 장비의 기본 CoPP 정책도 보통 경로 프로토콜, ARP, 관리 접속, 그 밖의 패킷을 여러 등급으로 나눠 각각 한도를 둬요.`,
       scene:S=>{
         const cpu=part("chip","cpu",245,0,{m:"acc",text:"CPU",fs:19});
         if(!S.split){
           const b=part("bucket","bk0",-55,0,{w:102,d:102,h:116,n:1,max:6});
           const p1=part("pack","c1",-260,-120,{w:48,d:36,h:26,m:"bad",text:"경로",fs:12});
           const p2=part("pack","c2",-260,0,{w:48,d:36,h:26,m:"bad",text:"ARP",fs:12});
           const p3=part("pack","c3",-260,120,{w:48,d:36,h:26,m:"bad",text:"기타",fs:12});
           return {B:[p1,p2,p3,b,cpu],
             L:[above(p1,"경로 49% 손실!",{tone:"bad"}),under(p3,"기타 1,500/초 폭주",{tone:"bad"}),above(b,"공유 통 (고갈!)",{tone:"bad"}),under(cpu,"중요 신호 피해")],
             W:[link(p1,b,{at:-155}),link(p2,b),{...link(p3,b,{at:-155}),tone:"bad",flow:go2(.8,"bad",3)},{...link(b,cpu),flow:go2(1.4,"bad",2)}]};
         }
         const b1=part("bucket","bk1",-55,-135,{w:74,d:74,h:84,n:5,max:6});
         const b2=part("bucket","bk2",-55,0,{w:74,d:74,h:84,n:4,max:6});
         const b3=part("bucket","bk3",-55,135,{w:74,d:74,h:84,n:1,max:6});
         return {B:[b1,b2,b3,cpu],
           L:[above(b1,"경로: 한도 500 (100% 통과)",{tone:"ok"}),above(b2,"ARP: 한도 300 (100% 통과)",{tone:"ok"}),under(b3,"기타: 한도 100 (폭주 차단)",{tone:"sun"}),under(cpu,"경로·ARP 모두 안전",{tone:"ok"})],
           W:[{...link(b1,cpu,{at:115}),flow:go2(1.2,"green",2)},{...link(b2,cpu),flow:go2(1.4,"green",2)},{...link(b3,cpu,{at:115}),tone:"bad",flow:go2(2.6,"bad",1)}]};
       }},
      {n:"균형 잡기",k:"직접 해보기",h:"너무 낮추면 정상 신호도 떨어져요",
       b:`<p>평소 필요한 정상 제어 신호는 초당 300개, CPU가 버틸 수 있는 안전 한계는 초당 600개예요. 폭주가 와도 둘 다 지키는 한도를 찾아보세요.</p>`,
       c:S=>{ const lo=S.bal<300, hi=S.bal>600;
         return ctl(range("CoPP 한도 값","bal",S.bal,100,900,50,`초당 ${num(S.bal)}개`,"너무 낮음","너무 높음"))
           +`<p>${lo?`한도가 300보다 낮아 <b>정상 경로·ARP 신호가 초당 ${300-S.bal}개씩 떨어져요!</b> 이웃 연결이 끊길 수 있어요.`:hi?`폭주 때 CPU로 초당 ${num(S.bal)}개가 쏟아져 <b>안전 한계(600)를 넘겨요!</b> CPU가 느려져요.`:`<b>균형이 딱 맞아요!</b> 정상 신호 300개는 넉넉히 통과시키고, 폭주가 와도 CPU 안전 한계(600) 안에서 막아 내요.`}</p>`; },
       scene:S=>{
         const lo=S.bal<300, hi=S.bal>600;
         const bk=part("bucket","bk",-205,0,{w:92,d:92,h:106,n:Math.max(1,Math.round(S.bal/900*6)),max:6});
         const nb=part("hub","nb",35,-105,{w:92,d:78,h:34,m:lo?"bad":"green",st:lo?"bad":"ok"});
         const cpu=part("chip","cpu",215,95,{m:hi?"bad":lo?"sun":"green",text:"CPU",fs:19});
         return {B:[bk,nb,cpu],
           L:[under(bk,`한도 ${num(S.bal)}/초`),above(nb,lo?"정상 신호 손실!":"이웃 연결 안정",{tone:lo?"bad":"ok"}),under(cpu,hi?"CPU 과부하!":"CPU 안정",{tone:hi?"bad":"ok"})],
           W:[{...link(bk,nb,{at:-75}),tone:lo?"cut":"acc",flow:lo?null:go2(1.2,"green",2)},{...link(bk,cpu,{at:-75}),tone:hi?"bad":"road",flow:go2(hi?.7:1.6,hi?"bad":"sun",hi?3:1)}]};
       }},
      {n:"3장 되짚기",k:"개념",h:"상자 안 패킷 한 장의 전체 지도",legend:EX,
       b:`<p>3장에서 배운 모든 부품이 한 자리에 모였어요. 정상 패킷은 <b>입구 카드(파이프라인) → 패브릭 → 출구 카드</b>로 멈춤 없이 지나가요.</p><p>TTL 만료 같은 예외만 <b>punt → CoPP</b>를 거쳐 CPU로 가고, CPU는 고정 회로가 읽을 <b>표와 한도 값</b>을 덮어써요.</p>`,
       scene:()=>{
         const c1=part("netgear3Card","c1",-265,-95,{w:98,d:78,h:34,chipTxt:"파이프"});
         const fb=part("netgear3Fabric","fb",0,-95,{w:98,d:92,h:40});
         const c2=part("netgear3Card","c2",265,-95,{w:98,d:78,h:34,chipTxt:"출구",m:"green"});
         const bk=part("bucket","bk",-20,115,{w:82,d:82,h:96,n:4,max:6});
         const cpu=part("chip","cpu",245,115,{m:"sun",text:"CPU",fs:19});
         return {B:[c1,fb,c2,bk,cpu],
           L:[above(c1,"1. 입구·파이프라인"),above(fb,"2. 스위치 패브릭"),above(c2,"3. 출구 (정상 길)",{tone:"ok"}),under(bk,"4. punt + CoPP",{tone:"sun"}),under(cpu,"5. CPU (표 값 쓰기)",{tone:"sun"})],
           W:[{...link(c1,fb),tone:"acc",flow:go2(1,"green",2)},{...link(fb,c2),tone:"acc",flow:go2(1,"green",2)},
              {p:[[-265,-38,4],[-265,115,4],[-70,115,4]],tone:"sun",arrow:1,flow:go2(1.8,"sun",1)},
              {...link(bk,cpu),flow:go2(1.8,"sun",1)}]};
       }}
    ]
  };
})();
