"use strict";
/* ═════════ 2장 라우터: 다음 홉 찾기 ═════════ */

/* ───── 2장 전용 그림 부품 ───── */
ART.netgear2Router=(w,d,h,o)=>{
  const m=mat(o,"navy"), st=o.st||"ok", n=o.ports||4, sels=Array.isArray(o.sels)?o.sels:(o.sel>=0?[o.sel]:[]);
  let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.1,w*.84,d*.8,h,"rgba(255,255,255,.16)");
  const cx=w/2, cy=d/2;
  s+=disc(cx,cy,h,Math.min(w,d)*.27,"rgba(15,24,44,.32)",NOL);
  s+=line([[cx-18,cy,h],[cx+18,cy,h]],"#fff",2.1)+line([[cx,cy-15,h],[cx,cy+15,h]],"#fff",2.1);
  s+=line([[cx+11,cy-5,h],[cx+18,cy,h],[cx+11,cy+5,h]],"#fff",1.8)+line([[cx-11,cy-5,h],[cx-18,cy,h],[cx-11,cy+5,h]],"#fff",1.8);
  for(let i=0;i<n;i++){
    const pw=(w*.8)/n, px=w*.1+i*pw, act=sels.includes(i), dead=o.dead===i;
    s+=onF(px,h*.18,pw*.76,h*.44,d,dead?"#4b1e1b":act?"#274060":"#121b30",'class="k"');
    const c=st==="off"?"#6b7280":dead?LED.bad:act?"#ffc94d":LED[st];
    s+=onF(px+pw*.16,h*.7,pw*.42,h*.14,d,c,act||st!=="off"?`class="n led l${i%3}"`:NOL);
  }
  s+=onR(d*.16,h*.2,d*.68,h*.6,w,"rgba(255,255,255,.1)");
  if(o.tag) s+=word(o.tag,"R",w,d/2,h*.5,13,"#fff",1);
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.6,40,"#ff6b57",4.2);
  return s;
};
SIZE.netgear2Router=[116,94,44];

ART.netgear2Card=(w,d,h,o)=>{
  const m=mat(o,"navy"), rows=o.rows||[], n=Math.max(1,rows.length), topH=h*.22, bodyH=h-topH-10;
  let s=cube(w*.14,d*.15,0,w*.72,d*.7,6,MAT.steel)+cube(0,0,6,w,d,h-6,m);
  s+=onF(w*.05,h-topH+1,w*.9,topH-5,d,"rgba(10,18,34,.42)");
  if(o.head) s+=word(o.head,"F",w/2,d,h-topH*.52,o.hfs||12,"#fff");
  const rh=bodyH/n;
  rows.forEach((r,i)=>{
    const it=typeof r==="string"?{t:r}:r, rz=9+(n-1-i)*rh, st=it.st||(o.hi===i?"hi":"");
    const bg=st==="hi"?"#f8d493":st==="ok"?"#b9e6c5":st==="bad"?"#f0a497":st==="dim"?"rgba(255,255,255,.15)":"rgba(255,255,255,.88)";
    const fg=st==="dim"?"rgba(255,255,255,.6)":"#1c2940";
    s+=onF(w*.06,rz+1.5,w*.88,Math.max(4,rh-3),d,bg,'class="k"');
    if(it.t) s+=word(it.t,"F",w/2,d,rz+rh*.5,o.fs||12,fg,1);
  });
  return s;
};
SIZE.netgear2Card=[136,30,118];

ART.netgear2Node=(w,d,h,o)=>{
  const m=mat(o,"steel"), r=Math.min(w,d)/2-3, cx=w/2, cy=d/2;
  let s="";
  if(o.ring) s+=disc(cx,cy,1,r+8,o.ring===2?"rgba(85,166,109,.35)":"rgba(238,176,74,.42)",NOL);
  s+=cyl(cx,cy,2,r,h-2,m);
  s+=disc(cx,cy,h,r*.78,"rgba(255,255,255,.22)",NOL);
  const dark=m===MAT.steel||m===MAT.sun||m===MAT.white||m===MAT.off||m===MAT.card;
  if(o.lbl!==undefined) s+=word(String(o.lbl),"T",cx,cy,h,o.fs||15,dark?"#1c2940":"#fff",1);
  if(o.badge) s+=cyl(cx+r*.42,cy-r*.42,h,5.5,14,MAT.sun);
  return s;
};
SIZE.netgear2Node=[54,54,32];

/* ───── 1. 경로표와 전달표 ───── */
const RIBFIB=(()=>{
  const SRC=[
    ["직접 연결","포트에 선을 꽂고 주소를 주면 바로 생겨요. 가장 믿을 만한 경로예요.","192.0.2.0/24 → P1"],
    ["고정 경로","관리자가 직접 적어 넣어요. 작은 망이나 고정 출구에 자주 써요.","198.51.100.0/24 → P2"],
    ["동적 경로","이웃 라우터끼리 소식을 주고받아 자동으로 채워요. 길이 끊겨도 다시 찾아요.","203.0.113.0/24 → P3"]
  ];
  const TIE=[
    ["고정 vs 동적","같은 203.0.113.0/24라도 보통 고정 경로가 동적 경로보다 우선순위가 높아요.","고정 경로 (P2)",0],
    ["직접 vs 고정","직접 연결된 포트는 남을 거치지 않아 보통 가장 먼저 선택돼요.","직접 연결 (P1)",0],
    ["동적 A vs 동적 B","같은 동적 규칙끼리는 길 비용(메트릭)이 작은 쪽이 이겨요. 10이 30보다 작아요.","동적 A (비용 10)",0]
  ];
  const SYNC=[
    "이웃 라우터에서 새 경로 소식이 도착했어요.",
    "CPU가 큰 경로표(RIB)에 새 후보를 적어 넣어요.",
    "CPU가 기존 후보와 비교해 가장 좋은 길을 골라요.",
    "고른 최선 경로만 칩 안 전달표(FIB)로 복사해요.",
    "이제 패킷이 CPU를 거치지 않고 새 출구로 바로 나가요."
  ];
  const RCNT=[10,50,100,150], ESZ=[16,32,64];
  const memB=S=>RCNT[S.rc]*1e4*ESZ[S.es];
  return {
    id:"rib-fib",title:"경로표와 전달표",sub:"길을 모으는 큰 표(RIB)와 패킷을 바로 보내는 표(FIB)를 나눠 써요.",legend:EX,
    key:"RIB FIB 경로표 전달표 직접 연결 고정 경로 동적 경로 BGP 관리 거리 메트릭",
    init:()=>({step:0,src:0,tie:0,cut:0,sy:0,rc:2,es:1}),
    enter:S=>{ S.sy=0; S.cut=0; },
    acts:{sync:S=>{ S.sy=(S.sy+1)%5; }},
    goals:[["RIB와 FIB의 역할",0],["경로가 모이는 세 곳",1],["같은 접두어의 우선순위",2],["예비 경로와 전달표 갱신",3],["칩으로 복사하고 크기 셈하기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["경로표(RIB)","후보 모두 보관",0],["전달표(FIB)","최선만 보관",1]];
      if(s===1) return [["출처",SRC[S.src][0],1],["추가된 경로",SRC[S.src][2],0]];
      if(s===2) return [["비교 대상","203.0.113.0/24",0],["뽑힌 길",TIE[S.tie][2],1]];
      if(s===3) return [["P1 주 길",S.cut?"끊김":"정상",1],["전달표 출구",S.cut?"P2 (예비)":"P1 (주 길)",1]];
      if(s===4) return [["진행 단계",`${S.sy+1} / 5`,0],["새 경로 반영",S.sy>=3?"전달표 완료":"아직 전",1]];
      if(s===5) return [["경로 수",`${RCNT[S.rc]}만 개`,0],["전달표 크기",bytes(memB(S)),1]];
      return [["경로 계산","CPU · RIB",0],["패킷 전달","칩 · FIB",1]];
    },
    steps:[
      {n:"두 가지 표",k:"개념",h:"큰 지도와 출구 안내판은 달라요",
       b:`<p>라우터는 길을 찾을 때 표를 두 개 써요. 모든 후보 길을 모아 두는 큰 지도가 <b>경로표(RIB)</b>예요.</p><p>패킷이 쏟아질 때 큰 지도를 뒤지면 느려요. 그래서 가장 좋은 길만 추려 <b>전달표(FIB)</b>에 따로 적어요.</p>`,
       r:`RIB는 Routing Information Base, FIB는 Forwarding Information Base의 줄임말이에요.`,
       scene:()=>{
         const cpu=part("server","cpu",-250,0,{w:74,d:62,h:96,m:"navy",n:3});
         const rib=part("netgear2Card","rib",-80,-70,{m:"violet",head:"RIB 경로표",rows:["/24 P1 (비용10)","/24 P2 (예비)","/26 P3 (고정)","/0  P4 (기본)"]});
         const fib=part("netgear2Card","fib",95,45,{m:"acc",head:"FIB 전달표",hi:0,rows:["/24 → P1","/26 → P3","/0  → P4"]});
         const rt=part("netgear2Router","rt",265,45,{m:"navy",sel:0,tag:"R1"});
         return {B:[cpu,rib,fib,rt],L:[under(cpu,"경로 계산 CPU"),above(rib,"후보 모두 보관"),under(fib,"최선만 추림",{tone:"sun"}),above(rt,"바로 전달",{tone:"ok"})],W:[link(cpu,rib),{...link(rib,fib),arrow:1,flow:go2(1.8,"sun",1)},{...link(fib,rt),flow:go2(1.2,"green",2)}]};
       }},
      {n:"경로의 출처",k:"직접 해보기",h:"경로는 세 곳에서 모여요",
       b:`<p>경로표(RIB)에 적히는 길은 출처가 세 가지예요. 눌러서 어떤 경로가 생기는지 보세요.</p>`,
       c:S=>ctl(picks("출처","src",SRC.map(x=>x[0]),S.src))+`<p>${SRC[S.src][1]} (<b>${SRC[S.src][2]}</b>)</p>`,
       r:`통신사끼리 경로를 주고받는 동적 규칙인 BGP는 net 앱에서 자세히 배워요.`,
       scene:S=>{
         const src=S.src===0?part("laptop","src",-240,0,{w:98,d:74,h:74}):S.src===1?part("doc","src",-240,0,{w:54,d:22,h:68,m:"sun"}):part("netgear2Router","src",-240,0,{m:"teal",sel:2,tag:"이웃"});
         const rib=part("netgear2Card","rib",0,0,{m:"violet",head:"RIB 경로표",hi:S.src,rows:["192.0.2/24 직접","198.51.100/24 고정","203.0.113/24 동적"]});
         const rt=part("netgear2Router","rt",240,0,{m:"navy",sel:S.src,tag:"R1"});
         return {B:[src,rib,rt],L:[under(src,SRC[S.src][0],{tone:"sun"}),above(rib,"RIB에 모임"),under(rt,"내 라우터")],W:[{...link(src,rib),arrow:1,flow:go2(1.4,"sun",2)},{...link(rib,rt),flow:go2(1.6,"acc",1)}]};
       }},
      {n:"우선순위",k:"직접 해보기",h:"같은 주소에 후보가 여럿일 때",
       b:`<p>같은 <b>203.0.113.0/24</b> 길이 여럿 들어오면 RIB가 우선순위로 1등을 골라 FIB에 올려요.</p>`,
       c:S=>ctl(picks("후보 비교","tie",TIE.map(x=>x[0]),S.tie))+`<p>${TIE[S.tie][1]} 승자: <b>${TIE[S.tie][2]}</b></p>`,
       r:`보통 직접 연결, 고정 경로, 동적 경로 순으로 믿어요. 기준 점수는 장비마다 조금 달라요.`,
       scene:S=>{
         const nm=[["고정 경로","동적 경로"],["직접 연결","고정 경로"],["동적 A (10)","동적 B (30)"]][S.tie];
         const a=part("netgear2Router","ca",-230,-95,{m:"acc",sel:0,tag:"후보1"}), b=part("netgear2Router","cb",-230,95,{m:"off",st:"off",tag:"후보2"});
         const rib=part("netgear2Card","rib",15,0,{m:"violet",head:"RIB 비교",hi:0,rows:[{t:nm[0],st:"ok"},{t:nm[1],st:"dim"}]});
         const fib=part("netgear2Card","fib",235,0,{m:"acc",head:"FIB 채택",hi:0,rows:[{t:TIE[S.tie][2],st:"hi"}]});
         return {B:[a,b,rib,fib],L:[above(a,nm[0],{tone:"ok"}),under(b,nm[1],{tone:"mute"}),above(rib,"우선순위 비교"),under(fib,"전달표 등록",{tone:"sun"})],W:[{...link(a,rib,{at:-110}),flow:go2(1.3,"green",2)},link(b,rib,{at:-110}),{...link(rib,fib),arrow:1,flow:go2(1.3,"sun",2)}]};
       }},
      {n:"예비 경로",k:"직접 해보기",h:"탈락한 후보도 RIB에 남겨 둬요",
       b:`<p>전달표(FIB)에는 1등 길만 들어가지만, 경로표(RIB)는 <b>예비 길</b>을 버리지 않아요. 주 길을 끊어 보세요.</p>`,
       c:S=>ctl(picks("주 길(P1) 상태","cut",["정상 연결","P1 선 끊김"],S.cut))+`<p>${S.cut?"P1이 끊기자 RIB가 <b>예비 길(P2)</b>을 꺼내 FIB를 바로 바꿨어요. 덕분에 패킷이 계속 흘러요.":"지금은 P1이 1등이라 FIB에 적혀 있어요. P2는 RIB 안에서 조용히 기다려요."}</p>`,
       scene:S=>{
         const rib=part("netgear2Card","rib",-225,0,{m:"violet",head:"RIB (2개 보관)",rows:[{t:"P1 비용 10",st:S.cut?"bad":"ok"},{t:"P2 비용 20",st:S.cut?"ok":"dim"}]});
         const fib=part("netgear2Card","fib",-20,0,{m:"acc",head:"FIB (1개만)",hi:0,rows:[S.cut?"/24 → P2":"/24 → P1"]});
         const rt=part("netgear2Router","rt",145,0,{m:"navy",sel:S.cut?1:0,dead:S.cut?0:-1,tag:"R1"});
         const p1=part("server","p1",295,-95,{w:64,d:54,h:76,st:S.cut?"bad":"ok",m:"acc",n:2}), p2=part("server","p2",295,95,{w:64,d:54,h:76,m:"green",n:2});
         return {B:[rib,fib,rt,p1,p2],L:[under(rib,"예비도 보관"),above(fib,S.cut?"P2로 교체!":"P1 사용",{tone:S.cut?"sun":"ok"}),under(rt,"라우터"),above(p1,S.cut?"P1 끊김":"P1 주 길",{tone:S.cut?"bad":"ok"}),under(p2,"P2 예비 길",{tone:S.cut?"ok":"mute"})],W:[link(rib,fib),link(fib,rt),S.cut?{...link(rt,p1,{at:225}),tone:"cut"}:{...link(rt,p1,{at:225}),flow:go2(1.3,"green",2)},{...link(rt,p2,{at:225}),flow:S.cut?go2(1.3,"sun",2):null}]};
       }},
      {n:"칩으로 복사",k:"직접 해보기",h:"CPU가 만들고 칩에 복사해요",
       b:`<p>경로 계산은 CPU 소프트웨어가 하고, 고른 결과만 <b>전달 칩의 FIB</b>로 복사해요.</p>`,
       c:S=>ctl(act("sync",S.sy===4?"처음부터 다시":"다음 단계로"))+`<p><b>${S.sy+1}단계:</b> ${SYNC[S.sy]}</p>`,
       r:`CPU가 경로를 다시 계산해도 칩은 기존 FIB로 패킷을 멈추지 않고 보내요.`,
       scene:S=>{
         const cpu=part("server","cpu",-130,-115,{w:76,d:62,h:84,m:S.sy===1||S.sy===2?"sun":"navy",n:3});
         const rib=part("netgear2Card","rib",70,-115,{w:126,h:96,m:"violet",head:"CPU · RIB",hi:S.sy>=1?0:-1,rows:["새 후보 반영","최선 길 계산"]});
         const fib=part("netgear2Card","fib",70,105,{w:126,h:96,m:S.sy>=3?"acc":"steel",head:"칩 · FIB",hi:S.sy>=3?0:-1,rows:[S.sy>=3?"/24 → P2":"/24 → P1"]});
         const rt=part("netgear2Router","rt",-130,105,{m:"acc",sel:S.sy>=4?1:0,tag:"칩"});
         const pkt=part("pack","pk",-290,105,{m:"sun",text:"IP"});
         const dst=part("server","ds",265,105,{w:66,d:56,h:78,m:"green",n:2});
         return {B:[cpu,rib,pkt,rt,fib,dst],L:[above(cpu,"소프트웨어 CPU"),above(rib,S.sy>=1?"RIB 갱신":"RIB 대기",{tone:S.sy===1||S.sy===2?"sun":"mute"}),under(rt,"전달 칩"),under(fib,S.sy>=3?"FIB 복사 완료":"예전 FIB",{tone:S.sy>=3?"ok":"mute"}),under(dst,"다음 출구")],W:[{...link(cpu,rib),flow:S.sy===1||S.sy===2?go2(1.1,"sun",2):null},{...link(rib,fib),arrow:1,flow:S.sy===3?go2(1.1,"acc",2):null},{...link(pkt,rt),flow:go2(1.2,"sun",1)},link(rt,fib),{...link(fib,dst),flow:go2(1.2,S.sy>=4?"green":"acc",2)}]};
       }},
      {n:"표의 크기",k:"직접 해보기",h:"경로가 수십만 개라면요?",legend:SIM,
       b:`<p>인터넷 경로는 수십만 개가 넘어요. 경로 수와 한 칸 크기로 <b>전달표 크기</b>를 셈해 보세요.</p>`,
       c:S=>ctl(picks("경로 수","rc",RCNT.map(v=>v+"만"),S.rc)+picks("한 칸 크기","es",ESZ.map(v=>v+"B"),S.es))+`<p>FIB는 약 <b>${bytes(memB(S))}</b>, 예비 길까지 3배쯤 담는 RIB는 약 <b>${bytes(memB(S)*3)}</b>예요.</p>`,
       r:`칩의 빠른 메모리는 작아서 FIB만 추려 넣어요. 한 칸 크기는 칩마다 달라요.`,
       scene:S=>{
         const mb=memB(S)/1e6, b1=part("bar","brib",-200,0,{w:84,d:72,h:Math.min(180,10+mb*1.4),m:"violet",grow:1});
         const b2=part("bar","bfib",55,0,{w:84,d:72,h:Math.min(180,8+mb*.55),m:"acc",grow:1});
         const ch=part("chip","ch",250,0,{m:mb>40?"bad":"sun",icon:"bolt"});
         return {B:[b1,b2,ch],L:[above(b1,`RIB ${bytes(memB(S)*3)}`),under(b1,"큰 메모리(DRAM)"),above(b2,`FIB ${bytes(memB(S))}`,{tone:"sun"}),under(b2,"빠른 칩 메모리"),under(ch,mb>40?"칩 용량 빠듯":"칩에 넉넉함",{tone:mb>40?"bad":"ok"})],V:[[0,0,190]]};
       }},
      {n:"역할 정리",k:"개념",h:"RIB는 창고, FIB는 계산대예요",
       b:table(["구분","경로표(RIB)","전달표(FIB)"],["맡은 일|길 모으고 고르기|패킷 바로 내보내기","담긴 내용|후보·예비 길 모두|최선 길·출구만","보통 위치|CPU의 큰 메모리|전달 칩 메모리"].map(r=>r.split("|")))+`<p>이제 전달표(FIB) 안에서 <b>어느 규칙을 고르는지</b> 다음 레슨에서 직접 해 볼게요.</p>`,
       scene:()=>{
         const nb=part("netgear2Router","nb",-270,-90,{m:"teal",tag:"이웃"});
         const rib=part("netgear2Card","rib",-90,-90,{m:"violet",head:"RIB 경로표",rows:["후보 수집","우선순위 결정","예비 보관"]});
         const fib=part("netgear2Card","fib",95,85,{m:"acc",head:"FIB 전달표",hi:0,rows:["최선 경로","다음 홉","나가는 포트"]});
         const rt=part("netgear2Router","rt",265,85,{m:"acc",sel:1,tag:"R1"});
         return {B:[nb,rib,fib,rt],L:[under(nb,"경로 소식"),above(rib,"소프트웨어 · RIB"),under(fib,"전달 칩 · FIB",{tone:"sun"}),above(rt,"고속 전달",{tone:"ok"})],W:[{...link(nb,rib),flow:go2(1.8,"sun",1)},{...link(rib,fib),arrow:1,flow:go2(1.6,"acc",1)},{...link(fib,rt),flow:go2(1.1,"green",2)}]};
       }}
    ]
  };
})();

/* ───── 2. 가장 긴 접두어 일치 ───── */
const LPM=(()=>{
  const toInt=ip=>ip.split(".").reduce((a,b)=>((a<<8)|+b)>>>0,0);
  const match=(ip,pre,len)=>{ if(len===0) return true; const m=(0xFFFFFFFF<<(32-len))>>>0; return (toInt(ip)&m)===((toInt(pre)&m)>>>0); };
  const LENS=[24,25,26,28,32];
  const FIXED=[
    {pre:"0.0.0.0",len:0,port:"P4",name:"기본 경로"},
    {pre:"198.51.100.0",len:24,port:"P1",name:"큰 동네"},
    {pre:"198.51.100.64",len:26,port:"P2",name:"중간 구역"},
    {pre:"198.51.100.70",len:32,port:"P3",name:"특정 서버"}
  ];
  const IPS=["198.51.100.70","198.51.100.80","198.51.100.12","203.0.113.5"];
  const DEF_IPS=["198.51.100.12","203.0.113.5","192.0.2.44"];
  const EX_IPS=["198.51.100.70","198.51.100.71"];
  const LAB_R=[
    {pre:"0.0.0.0",len:0,port:"P4"},
    {pre:"198.51.100.0",len:24,port:"P1"},
    {pre:"198.51.100.64",len:26,port:"P2"},
    {pre:"198.51.100.64",len:28,port:"P3"}
  ];
  const LAB_IPS=["198.51.100.70","198.51.100.100","198.51.100.12","203.0.113.20"];
  const bestOf=(ip,rules)=>{ let b=-1; rules.forEach((r,i)=>{ if(r.on!==false&&match(ip,r.pre,r.len)&&(b<0||r.len>rules[b].len)) b=i; }); return b; };
  return {
    id:"lpm",title:"가장 긴 접두어 일치",sub:"주소가 여러 규칙에 맞으면, 가장 길게 겹치는 규칙이 이겨요.",legend:SIM,
    key:"LPM 최장 접두어 일치 접두어 길이 /24 기본 경로 0.0.0.0/0 전달표",
    init:()=>({step:0,li:2,ip:0,defOn:1,dip:1,exOn:1,eip:0,lab:[1,1,1,0],lip:0}),
    enter:S=>{},
    acts:{t0:S=>{S.lab[0]^=1;},t1:S=>{S.lab[1]^=1;},t2:S=>{S.lab[2]^=1;},t3:S=>{S.lab[3]^=1;}},
    goals:[["접두어와 길이(/24) 읽기",0],["여러 규칙이 동시에 맞을 때",2],["가장 긴 접두어가 이기는 까닭",3],["기본 경로와 예외 경로",4],["전달표 채우고 주소 넣기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전체 길이","32비트",0],["앞 동네 부분","24비트 (/24)",1]];
      if(s===1){ const len=LENS[S.li]; return [["접두어 길이","/"+len,1],["묶이는 주소 수",num(Math.pow(2,32-len))+"개",1]]; }
      if(s===2||s===3){ const ip=IPS[S.ip], ms=FIXED.filter(r=>match(ip,r.pre,r.len)), w=bestOf(ip,FIXED); return [["맞는 규칙",ms.length+"개",0],["승자",`/${FIXED[w].len} → ${FIXED[w].port}`,1]]; }
      if(s===4){ const ip=DEF_IPS[S.dip], ok=match(ip,"198.51.100.0",24), go=ok?"P1 (/24)":S.defOn?"P4 (기본 /0)":"버림"; return [["도착 주소",ip,0],["결과",go,1]]; }
      if(s===5){ const ip=EX_IPS[S.eip], hit=S.exOn&&ip==="198.51.100.70"; return [["도착 주소",ip,0],["나가는 포트",hit?"P2 (/32 예외)":"P1 (/24 기본)",1]]; }
      const rs=LAB_R.map((r,i)=>({...r,on:!!S.lab[i]})), w=bestOf(LAB_IPS[S.lip],rs);
      return [["켜진 규칙",S.lab.filter(Boolean).length+"개",0],["선택된 출구",w<0?"없음 (버림)":`${rs[w].port} (/${rs[w].len})`,1]];
    },
    steps:[
      {n:"접두어란",k:"개념",h:"앞부분만 보고 동네를 알아봐요",legend:EX,
       b:`<p>편지 봉투의 ‘서울시 강남구’처럼, IP 주소도 앞부분이 같은 주소끼리 한 동네로 묶여요. 이 앞부분을 <b>접두어</b>라고 해요.</p><p><b>198.51.100.0/24</b>는 앞 24비트(198.51.100)가 같으면 모두 한 동네라는 뜻이에요.</p>`,
       scene:()=>{
         const oc=["198","51","100","70"], B=oc.map((t,i)=>({id:"oc"+i,x:-255+i*105,y:-24,z:0,w:84,d:54,h:i<3?62:40,face:t,fs:22,tone:i<3?"acc":"sun"}));
         const rt=part("netgear2Router","rt",255,0,{m:"navy",sel:0,tag:"R1"});
         return {B:[...B,rt],L:[{id:"l1",x:-75,y:-24,z:62,dy:-84,text:"앞 24비트 = 동네 (접두어)",tone:""},{id:"l2",x:102,y:20,z:0,dy:60,text:"뒤 8비트 = 집 번호",tone:"sun"},under(rt,"라우터")],W:[{p:[[148,3,2],[188,3,2]],tone:"road",arrow:1,flow:go2(1.4,"sun",2)}]};
       }},
      {n:"길이 보기",k:"직접 해보기",h:"슬래시 뒤는 비교할 비트 수예요",
       b:`<p><b>198.51.100.64</b>의 끝 64를 8비트(<b>01000000</b>)로 펼쳤어요. 길이를 바꿔 보세요.</p>`,
       c:S=>{
         const len=LENS[S.li], fix=len-24, cnt=Math.pow(2,32-len);
         return ctl(picks("접두어 길이","li",LENS.map(v=>"/"+v),S.li))+`<p>앞 24 + 끝 <b>${fix}비트</b>를 비교해요. 뒤 ${8-fix}비트는 자유라 주소 <b>${cnt}개</b>(${64}~${64+cnt-1})를 묶어요.</p>`;
       },
       r:`길이가 1 늘면 비교 비트가 하나 늘어 묶이는 주소 수가 절반이 돼요.`,
       scene:S=>{
         const len=LENS[S.li], fix=len-24, bits="01000000", midX=fix<8?-241+(fix+7)/2*70:249;
         const B=seq(8,i=>({id:"bt"+i,x:-268+i*70,y:-24,z:0,w:54,d:52,h:i<fix?76:26,face:i<fix?bits[i]:"X",fs:20,tone:i<fix?"acc":"ghost"}));
         return {B,L:[{id:"lb1",x:-240+Math.max(0,fix-1)*35,y:-24,z:76,dy:-44,text:fix?`비교할 ${fix}비트`:"앞 24비트만 비교",tone:""},{id:"lb2",x:midX,y:115,z:0,dy:48,text:fix<8?`상관없음 ${8-fix}비트`:"딱 1개 주소만!",tone:"sun"}]};
       }},
      {n:"여럿이 맞아요",k:"직접 해보기",h:"한 주소가 여러 규칙에 맞아요",
       b:`<p>전달표에는 넓은 동네와 좁은 동네가 함께 있어요. 주소를 골라 맞는 규칙을 세어 보세요.</p>`,
       c:S=>{
         const ip=IPS[S.ip], ms=FIXED.filter(r=>match(ip,r.pre,r.len));
         return ctl(picks("도착 주소","ip",IPS,S.ip))+`<p><b>${ms.length}개</b> 일치: ${ms.map(r=>`/${r.len}(${r.port})`).join(", ")}. ${ms.length>1?"어느 출구로 보낼까요?":"기본 경로 하나만 맞아요."}</p>`;
       },
       scene:S=>{
         const ip=IPS[S.ip], pk=part("pack","pk",-265,0,{w:54,d:44,h:38,m:"sun",text:"IP"});
         const B=FIXED.map((r,i)=>{ const ok=match(ip,r.pre,r.len); return part("netgear2Card","r"+i,-45+i*128,(i%2?-55:55),{w:108,d:28,h:84,m:ok?"acc":"off",head:`/${r.len} → ${r.port}`,rows:[{t:r.pre.replace("198.51.100","..100"),st:ok?"ok":"dim"}]}); });
         return {B:[pk,...B],L:[under(pk,ip,{tone:"sun"}),...B.map((b,i)=>{ const ok=match(ip,FIXED[i].pre,FIXED[i].len); return (i%2?under:above)(b,ok?"일치!":"안 맞음",{tone:ok?"ok":"mute"}); })],W:B.map((b,i)=>({...link(pk,b,{at:-155}),flow:match(ip,FIXED[i].pre,FIXED[i].len)?go2(1.4,"sun",1):null}))};
       }},
      {n:"가장 긴 게 승자",k:"직접 해보기",h:"가장 긴 접두어가 이겨요",
       b:`<p>여러 규칙이 맞으면 비교 비트가 <b>가장 긴 규칙</b>을 골라요. 이게 <b>최장 접두어 일치(LPM)</b>예요.</p>`,
       c:S=>{
         const ip=IPS[S.ip], w=bestOf(ip,FIXED), r=FIXED[w];
         return ctl(picks("도착 주소","ip",IPS,S.ip))+`<p><b>/${r.len}</b>이 가장 길어 <b>${r.port} (${r.name})</b>로 보내요. 더 좁은 규칙이 우선이에요.</p>`;
       },
       r:`논리적으로는 표의 위아래 순서와 상관없이 가장 긴 접두어가 이겨요.`,
       scene:S=>{
         const ip=IPS[S.ip], w=bestOf(ip,FIXED);
         const B=FIXED.map((r,i)=>{ const ok=match(ip,r.pre,r.len); return part("bar","b"+i,-210+i*140,0,{w:74,d:62,h:ok?22+r.len*4.6:14,m:i===w?"sun":ok?"acc":"off",grow:1}); });
         return {B,L:B.map((b,i)=>{ const ok=match(ip,FIXED[i].pre,FIXED[i].len); return above(b,i===w?`승자 /${FIXED[i].len}→${FIXED[i].port}`:ok?`/${FIXED[i].len} (맞음)`:`/${FIXED[i].len} (X)`,{tone:i===w?"sun":ok?"":"mute"}); }),V:[[0,0,185]]};
       }},
      {n:"기본 경로 /0",k:"직접 해보기",h:"안 맞으면 0.0.0.0/0으로 가요",
       b:`<p><b>0.0.0.0/0</b>은 0비트를 비교해 모든 주소에 맞아요. 모르는 주소를 바깥으로 넘기는 안전망이에요.</p>`,
       c:S=>{
         const ip=DEF_IPS[S.dip], ok=match(ip,"198.51.100.0",24);
         return ctl(picks("기본 경로 0.0.0.0/0","defOn",["없음","있음 (P4)"],S.defOn)+picks("도착 주소","dip",DEF_IPS,S.dip))+`<p>${ok?"/24 규칙에 맞아 <b>P1</b>으로 가요.":S.defOn?"구체적 규칙이 없어 <b>0.0.0.0/0(P4)</b>로 가요.":"맞는 규칙이 없어 패킷을 <b>버려요.</b>"}</p>`;
       },
       scene:S=>{
         const ip=DEF_IPS[S.dip], ok=match(ip,"198.51.100.0",24), drop=!ok&&!S.defOn;
         const pk=part("pack","pk",-270,0,{m:"sun",text:"IP"}), rt=part("netgear2Router","rt",-60,0,{m:"navy",sel:ok?0:S.defOn?3:-1,st:drop?"bad":"ok",tag:"R1"});
         const p1=part("server","p1",210,-105,{w:72,d:60,h:86,m:"acc",n:2}), gl=part("globe","gl",210,105,{w:84,d:84,h:106});
         return {B:[pk,rt,p1,gl],L:[under(pk,ip),above(rt,drop?"길 없음 · 버림!":ok?"/24 일치":"/0 기본 경로",{tone:drop?"bad":ok?"ok":"sun"}),above(p1,"P1 (198.51.100/24)"),under(gl,S.defOn?"P4 (바깥 인터넷)":"기본 경로 없음",{tone:S.defOn?"sun":"mute"})],W:[{...link(pk,rt),flow:go2(1.3,"sun",2)},{...link(rt,p1,{at:75}),flow:ok?go2(1.3,"green",2):null},{...link(rt,gl,{at:75}),tone:S.defOn?"road":"cut",flow:!ok&&S.defOn?go2(1.3,"sun",2):null}]};
       }},
      {n:"예외 길 뚫기",k:"직접 해보기",h:"한 집만 다른 길로 빼내요",
       b:`<p>198.51.100.0/24는 P1으로 가요. 그중 <b>.70 한 대</b>만 P2로 옮겨도 규칙 255개를 다시 쓸 필요가 없어요.</p>`,
       c:S=>{
         const ip=EX_IPS[S.eip], hit=S.exOn&&ip==="198.51.100.70";
         return ctl(picks("예외 198.51.100.70/32","exOn",["없음","P2 추가"],S.exOn)+picks("보낼 주소","eip",EX_IPS,S.eip))+`<p>${hit?"/32가 더 길어 <b>.70만 P2</b>로 빠져요. 나머지 255개는 그대로예요.":"198.51.100.0/24를 따라 <b>P1</b>으로 가요."}</p>`;
       },
       scene:S=>{
         const ip=EX_IPS[S.eip], hit=S.exOn&&ip==="198.51.100.70";
         const rt=part("netgear2Router","rt",-200,0,{m:"acc",sel:hit?1:0,tag:"R1"});
         const pd=part("pad","pd",150,-95,{w:170,d:105,h:10,text:"/24 동네"}), sv1=part("server","s1",150,-95,{z:10,w:64,d:54,h:72,m:"navy",n:2});
         const sv2=part("server","s2",150,105,{w:68,d:58,h:82,m:S.exOn?"sun":"off",st:S.exOn?"ok":"off",n:3});
         return {B:[rt,pd,sv1,sv2],L:[under(rt,ip,{tone:"sun"}),above(sv1,"P1 (나머지 /24)",{tone:hit?"mute":"ok"}),under(sv2,S.exOn?"P2 (.70/32 예외)":"예외 규칙 없음",{tone:hit?"sun":"mute"})],W:[{...link(rt,sv1,{at:-25}),flow:hit?null:go2(1.3,"green",2)},{...link(rt,sv2,{at:-25}),tone:S.exOn?"road":"cut",flow:hit?go2(1.3,"sun",2):null}]};
       }},
      {n:"직접 채우기",k:"직접 해보기",h:"전달표를 채우고 주소를 넣어요",
       b:`<p>규칙을 켜고 끄며 전달표를 꾸며 보세요. 주소를 넣으면 <b>가장 긴 접두어</b>가 출구를 골라요.</p>`,
       c:S=>{
         const ip=LAB_IPS[S.lip], rs=LAB_R.map((r,i)=>({...r,on:!!S.lab[i]})), w=bestOf(ip,rs);
         const btns=LAB_R.map((r,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!S.lab[i]}">/${r.len}→${r.port}</button>`).join("");
         return ctl(`<div class="lb">규칙 켜기·끄기</div><div class="picks">${btns}</div>`+picks("도착 주소","lip",LAB_IPS,S.lip))+`<p>${w<0?"맞는 규칙이 없어 <b>버려요.</b> 규칙을 켜 보세요.":`<b>${rs[w].pre}/${rs[w].len}</b>이 가장 길어 <b>${rs[w].port}</b>로 나가요.`}</p>`;
       },
       scene:S=>{
         const ip=LAB_IPS[S.lip], rs=LAB_R.map((r,i)=>({...r,on:!!S.lab[i]})), w=bestOf(ip,rs);
         const pk=part("pack","pk",-285,0,{m:"sun",text:"IP"});
         const tb=part("netgear2Card","tb",-100,0,{w:152,h:126,m:"navy",head:"내 전달표 (FIB)",rows:rs.map((r,i)=>({t:`${r.len?r.pre.replace("198.51.100","..100"):"0.0.0.0"}/${r.len}→${r.port}`,st:!r.on?"dim":i===w?"hi":match(ip,r.pre,r.len)?"ok":""}))});
         const rt=part("netgear2Router","rt",105,0,{m:"acc",sel:w<0?-1:+rs[w].port[1]-1,st:w<0?"bad":"ok",tag:"R1"});
         const ps=[0,1,2,3].map(i=>part("bar","po"+i,275,-135+i*90,{w:46,d:44,h:w>=0&&+rs[w].port[1]-1===i?54:24,m:w>=0&&+rs[w].port[1]-1===i?"sun":"steel"}));
         return {B:[pk,tb,rt,...ps],L:[under(pk,ip),above(tb,"켜진 규칙 "+S.lab.filter(Boolean).length+"개"),under(rt,w<0?"버림!":`${rs[w].port} 선택`,{tone:w<0?"bad":"ok"}),...ps.map((b,i)=>({id:"pl"+i,x:b.x+b.w/2+42,y:b.y+b.d/2-18,z:22,dy:0,text:"P"+(i+1),tone:w>=0&&+rs[w].port[1]-1===i?"sun":"mute"}))],W:[{...link(pk,tb),flow:go2(1.4,"sun",1)},link(tb,rt),...ps.map((b,i)=>({...link(rt,b,{at:195}),flow:w>=0&&+rs[w].port[1]-1===i?go2(1.1,"green",2):null}))]};
       }}
    ]
  };
})();

/* ───── 3. 접두어 나무 ───── */
const TRIE=(()=>{
  // 198.51.100.x의 끝 8비트를 작은 이진 나무로 다뤄요
  const NODES={
    "":    {x:0,   y:-150,lbl:"시작",r:"P4"},
    "0":   {x:-155,y:-55, lbl:"0"},
    "1":   {x:155, y:-55, lbl:"1",   r:"P1"},
    "01":  {x:-100,y:45,  lbl:"01"},
    "10":  {x:75,  y:45,  lbl:"10"},
    "11":  {x:235, y:45,  lbl:"11"},
    "101": {x:135, y:140, lbl:"101", r:"P2"},
    "1011":{x:255, y:190, lbl:"1011",r:"P3"}
  };
  const EDGES=[["","0"],["","1"],["0","01"],["1","10"],["1","11"],["10","101"],["101","1011"]];
  const PLANT=[["","* → P4 (기본)"],["1","1* → P1 (.128/25)"],["101","101* → P2 (.160/27)"],["1011","1011* → P3 (.176/28)"]];
  const ADDRS=[
    {b:"10110100",ip:".180",path:["","1","10","101","1011"],best:["P4","P1","P1","P2","P3"]},
    {b:"10100110",ip:".166",path:["","1","10","101"],best:["P4","P1","P1","P2"]},
    {b:"10010000",ip:".144",path:["","1","10"],best:["P4","P1","P1"]},
    {b:"01010000",ip:".80", path:["","0","01"],best:["P4","P4","P4"]}
  ];
  const STRIDES=[1,2,4,8];
  const drawTree=(opts={})=>{
    const keys=opts.keys||Object.keys(NODES), B=[], L=[], W=[];
    const byId={};
    keys.forEach(k=>{
      const nd=NODES[k], m=opts.mat?.(k)||"steel", ring=opts.ring?.(k)||0, badge=opts.badge?.(k)?1:0;
      const b=part("netgear2Node","tr_"+(k||"root"),nd.x,nd.y,{m,lbl:nd.lbl,ring,badge,fs:nd.lbl.length>2?12:15});
      byId[k]=b; B.push(b);
      const t=opts.lbl?.(k); if(t) L.push((nd.y<0?above:under)(b,t,{tone:opts.ltone?.(k)||"mute"}));
    });
    EDGES.forEach(([a,b])=>{
      if(!byId[a]||!byId[b]) return;
      const on=opts.edge?.(a,b);
      W.push({from:byId[a].id,to:byId[b].id,tone:on?"sun":"road",flow:on?go2(1.2,"sun",1):null});
    });
    return {B,L,W,byId};
  };
  return {
    id:"trie",title:"접두어 나무",sub:"앞 비트부터 0과 1 갈림길을 따라가면 가장 긴 접두어를 찾아요.",legend:SIM,
    key:"트라이 trie 이진 나무 접두어 압축 멀티비트 메모리 읽기",
    init:()=>({step:0,pl:1,ai:0,dep:0,comp:0,st:0}),
    enter:S=>{ S.dep=0; },
    changed:(S,k)=>{ if(k==="ai") S.dep=0; },
    acts:{
      plant:S=>{ S.pl=S.pl%4+1; },
      stepBit:S=>{ const mx=ADDRS[S.ai].path.length-1; S.dep=S.dep>=mx?0:S.dep+1; }
    },
    goals:[["0과 1 갈림길 나무",0],["나무에 경로 심기",1],["비트 따라가며 마지막 경로 기억",2],["외길 줄이기(경로 압축)",4],["여러 비트씩 보기와 메모리 맞바꿈",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["왼쪽 갈래","0",0],["오른쪽 갈래","1",1]];
      if(s===1) return [["심은 경로",`${S.pl} / 4개`,1],["방금 심은 곳",PLANT[S.pl-1][1].split(" ")[0],0]];
      if(s===2||s===3){ const a=ADDRS[S.ai], d=Math.min(S.dep,a.path.length-1); return [["지금 깊이",`${d}비트`,0],["기억한 최선",a.best[d],1]]; }
      if(s===4) return [["방식",S.comp?"외길 압축":"그대로",0],["이동 칸 수",S.comp?"1칸":"4칸",1]];
      const k=STRIDES[S.st];
      if(s===5) return [["한 번에 볼 비트",k+"비트",0],["32비트 최대 읽기",Math.ceil(32/k)+"번",1]];
      return [["한 번에 볼 비트",k+"비트",0],["노드당 칸 수",num(Math.pow(2,k))+"칸",1]];
    },
    steps:[
      {n:"비트 갈림길",k:"개념",h:"0이면 왼쪽, 1이면 오른쪽으로 가요",legend:EX,
       b:`<p>32비트는 길어서 <b>198.51.100.x의 끝 8비트</b>로 작은 나무를 그려 볼게요. 갈림길마다 0이면 왼쪽, 1이면 오른쪽으로 내려가는 구조가 <b>접두어 나무(트라이)</b>예요.</p>`,
       r:`전달표의 모든 줄을 일일이 훑지 않고, 들어온 주소의 비트만 따라 내려가면 돼요.`,
       scene:()=>drawTree({
         keys:["","0","1","01","10","11"],
         mat:k=>k===""?"sun":k.startsWith("1")?"acc":"steel",
         lbl:k=>k===""?"시작점":k==="0"?"0 → 왼쪽":k==="1"?"1 → 오른쪽":null,
         ltone:k=>k===""?"sun":""
       })},
      {n:"경로 심기",k:"직접 해보기",h:"경로 규칙을 나무 자리에 걸어 둬요",
       b:`<p>접두어 비트대로 내려가다 <b>끝나는 자리</b>에 출구 포트를 달아 둬요. 단추를 눌러 경로를 하나씩 심어 보세요.</p>`,
       c:S=>ctl(act("plant",S.pl===4?"처음부터 심기":"다음 경로 심기"))+`<p>심은 규칙: <b>${PLANT.slice(0,S.pl).map(x=>x[1]).join(" · ")}</b></p>`,
       scene:S=>{
         const on=new Set(PLANT.slice(0,S.pl).map(x=>x[0])), last=PLANT[S.pl-1][0];
         return drawTree({
           mat:k=>k===last?"sun":on.has(k)?"acc":"steel",
           badge:k=>on.has(k),
           ring:k=>k===last?1:0,
           lbl:k=>on.has(k)?`${NODES[k].r} (${k||"*"})`:null,
           ltone:k=>k===last?"sun":"ok"
         });
       }},
      {n:"따라가기",k:"직접 해보기",h:"8비트를 한 비트씩 내려가요",
       b:`<p>주소를 고르고 <b>한 비트씩</b> 내려가 보세요. 갈래가 끊길 때까지 따라가요.</p>`,
       c:S=>{
         const a=ADDRS[S.ai], d=Math.min(S.dep,a.path.length-1), end=d===a.path.length-1;
         return ctl(picks("8비트 주소","ai",ADDRS.map(x=>x.b),S.ai)+GAP+act("stepBit",end?"처음부터":`다음 비트 (${d+1}번째)`))+`<p>${!d?"시작점이에요. 단추를 눌러 내려가 보세요.":end?`<b>${a.path[d]}</b>에서 가지가 끝났어요. 답은 <b>${a.best[d]}</b>예요.`:`${d}번째 비트 <b>${a.b[d-1]}</b>을 따라 <b>${a.path[d]}</b>로 왔어요.`}</p>`;
       },
       scene:S=>{
         const a=ADDRS[S.ai], d=Math.min(S.dep,a.path.length-1), vis=new Set(a.path.slice(0,d+1)), cur=a.path[d];
         return drawTree({
           mat:k=>k===cur?"sun":vis.has(k)?"acc":"steel",
           badge:k=>!!NODES[k].r,
           ring:k=>k===cur?1:0,
           edge:(x,y)=>vis.has(x)&&vis.has(y),
           lbl:k=>k===cur?`지금 여기 (답 ${a.best[d]})`:NODES[k].r?NODES[k].r:null,
           ltone:k=>k===cur?"sun":"mute"
         });
       }},
      {n:"마지막 경로",k:"직접 해보기",h:"지나온 마지막 경로가 답이에요",
       b:`<p>끝 자리가 비어 있어도 괜찮아요. 내려가며 <b>경로를 만날 때마다 기억을 덮어써요.</b></p>`,
       c:S=>{
         const a=ADDRS[S.ai], mx=a.path.length-1, d=Math.min(S.dep,mx), k=a.path[d], has=!!NODES[k].r;
         return ctl(picks("주소","ai",ADDRS.map(x=>x.b),S.ai)+range("깊이","dep",d,0,mx,1,`${d} / ${mx}`,"시작","끝"))+`<p>${has?`<b>${k||"*"}</b>에 경로가 있어 기억을 <b>${a.best[d]}</b>로 바꿔요.`:`<b>${k}</b>는 비어 있어 이전 기억 <b>${a.best[d]}</b>를 지켜요.`}</p>`;
       },
       scene:S=>{
         const a=ADDRS[S.ai], d=Math.min(S.dep,a.path.length-1), vis=new Set(a.path.slice(0,d+1)), cur=a.path[d];
         const tr=drawTree({
           mat:k=>k===cur?(NODES[k].r?"green":"sun"):vis.has(k)?"acc":"steel",
           badge:k=>!!NODES[k].r,
           ring:k=>k===cur?(NODES[k].r?2:1):0,
           edge:(x,y)=>vis.has(x)&&vis.has(y)
         });
         const mem=part("netgear2Card","mem",-255,60,{w:122,h:96,m:"acc",head:"기억한 최선",hi:0,rows:[{t:`출구 → ${a.best[d]}`,st:"hi"},{t:`위치: ${cur||"시작"}`,st:""}]});
         return {B:[...tr.B,mem],L:[...tr.L,under(mem,"마지막 만난 경로",{tone:"sun"}),above(tr.byId[cur],NODES[cur].r?"경로 발견!":"비어 있음",{tone:NODES[cur].r?"ok":"mute"})],W:tr.W};
       }},
      {n:"외길 줄이기",k:"직접 해보기",h:"갈래 없는 외길은 한 번에 건너뛰어요",
       b:`<p>중간에 다른 갈래도 없고 경로도 없는 외길은 자리만 차지해요. 외길을 하나로 묶어 <b>경로 압축</b>을 해 보세요.</p>`,
       c:S=>ctl(picks("나무 모양","comp",["그대로 (4단계)","외길 압축 (1단계)"],S.comp))+`<p>${S.comp?"중간 빈 칸 3개를 없애고 <b>‘0110’</b>을 한 번에 비교해요. 메모리도 줄고 내려가는 횟수도 줄어요.":"0 → 01 → 011 → 0110까지 빈 칸을 네 번이나 거쳐야 해요."}</p>`,
       scene:S=>{
         if(S.comp){
           const a=part("netgear2Node","c0",-140,-40,{m:"sun",lbl:"시작",badge:1}), b=part("netgear2Node","c4",140,40,{m:"green",lbl:"0110",ring:2,badge:1,fs:13});
           return {B:[a,b],L:[above(a,"시작점"),above(b,"한 번에 비교! (P3)",{tone:"ok"})],W:[{...link(a,b),tone:"sun",arrow:1,flow:go2(1.1,"green",2)}]};
         }
         const xs=[-240,-120,0,120,240], lbls=["시작","0","01","011","0110"];
         const B=lbls.map((t,i)=>part("netgear2Node","c"+i,xs[i],(i-2)*28,{m:i===0?"sun":i===4?"green":"steel",lbl:t,badge:i===0||i===4?1:0,fs:t.length>2?12:15}));
         return {B,L:[above(B[0],"시작"),under(B[2],"빈 외길 3칸",{tone:"bad"}),above(B[4],"도착 (P3)",{tone:"ok"})],W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:go2(1.8,"sun",1)}))};
       }},
      {n:"여러 비트씩",k:"직접 해보기",h:"여러 비트씩 보면 빨라져요",
       b:`<p>1비트씩 내려가면 32비트는 최대 <b>32번</b> 읽어요. 한 번에 보는 비트 수를 키워 보세요.</p>`,
       c:S=>{
         const k=STRIDES[S.st], r8=Math.ceil(8/k), r32=Math.ceil(32/k);
         return ctl(picks("한 번에 보는 비트","st",STRIDES.map(v=>v+"비트"),S.st))+`<p>8비트는 <b>${r8}단계</b>, 32비트는 <b>최대 ${r32}번</b> 읽어요(10ns씩 ${r32*10}ns).</p>`;
       },
       r:`메모리 읽기 횟수를 줄이는 것이 곧 라우터 속도를 올리는 길이에요.`,
       scene:S=>{
         const reads=STRIDES.map(k=>Math.ceil(32/k));
         const B=chart(reads,{sp:115,w:68,d:62,unit:5.2,id:"rd",tone:i=>i===S.st?"sun":"acc"});
         return {B,L:B.map((b,i)=>above(b,`${STRIDES[i]}비트 → ${reads[i]}번`,{tone:i===S.st?"sun":"mute"})),V:[[0,0,190]]};
       }},
      {n:"메모리 맞바꿈",k:"직접 해보기",h:"성큼 갈수록 칸이 확 늘어요",
       b:`<p>한 번에 <b>k비트</b>를 보려면 갈래가 <b>2<sup>k</sup>칸</b> 필요해요. 속도와 메모리를 견줘 보세요.</p>`,
       c:S=>{
         const k=STRIDES[S.st], slots=Math.pow(2,k), r32=Math.ceil(32/k);
         return ctl(picks("한 번에 보는 비트","st",STRIDES.map(v=>v+"비트"),S.st))+`<p>읽기는 <b>${r32}번</b>으로 줄지만, 자리마다 <b>${slots}칸</b>이 필요해요.${k>=8?" 빈 칸 낭비가 커져요.":""}</p>`;
       },
       r:`실제 라우터는 보통 첫 단계는 크게, 뒤 단계는 작게 섞어 균형을 맞춰요.`,
       scene:S=>{
         const k=STRIDES[S.st], r32=Math.ceil(32/k), slots=Math.pow(2,k);
         const b1=part("bar","spd",-140,0,{w:86,d:74,h:12+r32*5.2,m:"acc",grow:1});
         const b2=part("bar","mem",120,0,{w:86,d:74,h:12+Math.log2(slots)*21,m:k>=8?"bad":"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,`읽기 ${r32}번`),under(b1,"찾는 횟수 (낮을수록 빠름)"),above(b2,`노드당 ${slots}칸`,{tone:k>=8?"bad":"sun"}),under(b2,"메모리 부담")],V:[[0,0,195]]};
       }}
    ]
  };
})();

/* ───── 4. 해시 표로는 왜 어려울까 ───── */
const HASHHARD=(()=>{
  const KEYS=["198.51.100.70","198.51.100.0/24","198.51.100.64/26"];
  const SLOTS=KEYS.map(k=>hash(k)%16);
  const PROBES=[
    {len:32,mask:"198.51.100.70/32",hit:0},
    {len:28,mask:"198.51.100.64/28",hit:0},
    {len:26,mask:"198.51.100.64/26",hit:1,port:"P2"},
    {len:24,mask:"198.51.100.0/24", hit:1,port:"P1"}
  ];
  const LMODES=[["4종류",4],["16종류",16],["IPv4(33)",33],["IPv6(129)",129]];
  const buckets=memo(n=>{
    const r=rng(42), b=seq(8,()=>0);
    for(let i=0;i<n;i++) b[Math.floor(r()*8)]++;
    return b;
  });
  const ENGINES=[
    ["해시 표","정확히 같은 키는 1번에 찾지만, 접두어는 길이마다 따로 찾아야 해요."],
    ["접두어 나무","메모리를 아끼며 여러 비트씩 내려가요. 보통 몇 번 읽고 답을 찾아요."],
    ["TCAM","0·1·X로 모든 줄을 한꺼번에 비교해요. 빠르지만 전기와 면적 부담이 커요."]
  ];
  const MIX=[
    ["MAC 표 (정확 일치)","48비트 전체가 똑같아야 맞으니 보통 <b>해시 표</b>가 가장 알맞아요.",0],
    ["수십만 IP 경로","규모가 아주 커서 보통 <b>접두어 나무</b>(또는 나무와 해시 조합)를 써요.",1],
    ["복잡한 차단 규칙(ACL)","주소 범위와 포트를 한꺼번에 비교해야 해서 보통 <b>TCAM</b>을 써요.",2]
  ];
  return {
    id:"hash-hard",title:"해시 표로는 왜 어려울까",sub:"해시 표는 딱 같은 이름은 한 번에 찾지만, 길이가 다른 접두어에는 약해요.",legend:SIM,
    key:"해시 표 hash 정확 일치 접두어 길이 33번 충돌 트라이 TCAM",
    init:()=>({step:0,ki:0,pr:0,lm:2,cn:6,en:0,mx:0}),
    enter:S=>{ S.pr=0; },
    acts:{probe:S=>{ S.pr=(S.pr+1)%4; }},
    goals:[["해시 표가 빠른 일",0],["주소만 봐선 길이를 몰라요",1],["길이마다 따로 찾는 횟수",2],["해시 충돌의 추가 비용",4],["나무·TCAM과 섞어 쓰기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["일치 방식","정확히 같을 때",0],["찾는 횟수","보통 1번",1]];
      if(s===1) return [["해시 칸 번호",SLOTS[S.ki]+"번 칸",1],["저장된 /24 칸",SLOTS[1]+"번 칸",0]];
      if(s===2) return [["지금 찾는 표","/"+PROBES[S.pr].len,0],["결과",PROBES[S.pr].hit?`찾음 (${PROBES[S.pr].port})`:"없음 → 다음 표",1]];
      if(s===3){ const cnt=LMODES[S.lm][1]; return [["찾아야 할 표",cnt+"개",1],["1회 10ns 기준",num(cnt*10)+"ns",1]]; }
      if(s===4){ const b=buckets(S.cn), mx=Math.max(...b); return [["넣은 경로",S.cn+"개 (8칸)",0],["가장 긴 겹침",mx+"개",mx>1?1:0]]; }
      if(s===5) return [["방식",ENGINES[S.en][0],1],["접두어 적합도",["어려움","잘 맞음","아주 빠름"][S.en],0]];
      return [["쓰임새",MIX[S.mx][0],0],["보통 쓰는 방식",ENGINES[MIX[S.mx][2]][0],1]];
    },
    steps:[
      {n:"딱 맞을 때",k:"개념",h:"해시 표는 똑같은 키를 한 번에 찾아요",legend:EX,
       b:`<p><b>해시 표</b>는 이름표를 숫자로 바꿔 사물함 칸을 바로 여는 방식이에요. 1장의 MAC 주소처럼 <b>전체가 똑같아야</b> 맞는 일에는 아주 빨라요.</p>`,
       scene:()=>{
         const pk=part("pack","pk",-265,0,{m:"sun",text:"MAC"});
         const ch=part("chip","ha",-60,0,{m:"acc",icon:"hash",c:"#fff"});
         const dr=part("drawers","dr",185,0,{r:4,c:4,open:5,m:"card"});
         return {B:[pk,ch,dr],L:[under(pk,"AA:BB:01"),above(ch,"해시 → 5번 칸",{tone:"sun"}),under(dr,"1번 만에 열림!",{tone:"ok"})],W:[{...link(pk,ch),flow:go2(1.2,"sun",2)},{...link(ch,dr),arrow:1,flow:go2(1.2,"green",2)}]};
       }},
      {n:"길이를 몰라요",k:"직접 해보기",h:"주소만 봐선 길이를 몰라요",
       b:`<p>표에 <b>198.51.100.0/24</b>가 ${SLOTS[1]}번 칸에 있어요. 도착 주소 <b>.70</b>을 해시하면 어디가 나올까요?</p>`,
       c:S=>ctl(picks("해시에 넣을 키","ki",KEYS,S.ki))+`<p>결과는 <b>${SLOTS[S.ki]}번 칸</b>. ${S.ki===1?"표와 똑같이 넣어야 <b>"+SLOTS[1]+"번 칸</b>을 맞혀요.":"조금만 달라도 엉뚱한 칸이에요. 주소만 봐선 길이를 몰라요."}</p>`,
       scene:S=>{
         const ok=S.ki===1;
         const pk=part("pack","pk",-265,0,{m:"sun",text:"IP"});
         const ch=part("chip","ha",-60,0,{m:ok?"green":"bad",icon:"hash",c:"#fff"});
         const dr=part("drawers","dr",185,0,{r:4,c:4,open:SLOTS[S.ki],m:"card"});
         return {B:[pk,ch,dr],L:[under(pk,KEYS[S.ki]),above(ch,`${SLOTS[S.ki]}번 칸`,{tone:ok?"ok":"bad"}),under(dr,ok?"맞는 칸!":`헛발질 (답은 ${SLOTS[1]}번)`,{tone:ok?"ok":"bad"})],W:[{...link(pk,ch),flow:go2(1.3,"sun",2)},{...link(ch,dr),arrow:1,tone:ok?"road":"cut"}]};
       }},
      {n:"길이마다 따로",k:"직접 해보기",h:"길이마다 표를 따로 뒤져요",
       b:`<p>긴 길이부터 <b>길이마다 해시 표를 따로</b> 두고 차례로 찾아야 해요. <b>198.51.100.70</b>을 찾아 보세요.</p>`,
       c:S=>{
         const p=PROBES[S.pr];
         return ctl(act("probe",S.pr===3?"다시 /32부터":"다음 길이 찾기"))+`<p><b>/${p.len} 표</b>에서 ${p.mask} → ${p.hit?`<b>발견(${p.port})!</b>${S.pr===2?" 여기서 멈춰요.":""}`:"없음. 다음 표로 가요."}</p>`;
       },
       scene:S=>{
         const pk=part("pack","pk",-285,0,{m:"sun",text:".70"});
         const ds=PROBES.map((p,i)=>part("drawers","d"+i,-80+i*125,(i%2?-90:90),{w:84,d:46,h:78,r:3,c:3,open:i===S.pr?4:-1,m:i===S.pr?(p.hit?"green":"bad"):"card"}));
         return {B:[pk,...ds],L:[under(pk,"198.51.100.70"),...ds.map((b,i)=>(i%2?above:under)(b,`/${PROBES[i].len}${i===S.pr?(PROBES[i].hit?" 찾음":" 없음"):""}`,{tone:i===S.pr?(PROBES[i].hit?"ok":"bad"):"mute"}))],W:ds.map((b,i)=>({...link(pk,b,{at:-190}),flow:i===S.pr?go2(1.2,PROBES[i].hit?"green":"bad",2):null}))};
       }},
      {n:"33번 찾으면",k:"직접 해보기",h:"/32부터 /0까지 최대 33번",
       b:`<p>IPv4는 길이가 <b>33가지</b>예요. 표에 길이가 다양할수록 찾아야 할 표가 늘어나요.</p>`,
       c:S=>{
         const [nm,cnt]=LMODES[S.lm];
         return ctl(picks("표에 섞인 길이","lm",LMODES.map(x=>x[0]),S.lm))+`<p>${nm}이면 최악에 <b>${cnt}번</b> 찾아요. 1회에 10ns면 <b>${num(cnt*10)}ns</b>가 걸려요.</p>`;
       },
       r:`고속 라우터는 수십 나노초 안에 처리해야 해서 길이마다 찾긴 빠듯해요.`,
       scene:S=>{
         const vals=LMODES.map(x=>x[1]), B=chart(vals.map(v=>Math.min(130,v)),{sp:118,w:70,d:62,unit:1.3,id:"hc",tone:i=>i===S.lm?(vals[i]>=33?"bad":"sun"):"acc"});
         return {B,L:B.map((b,i)=>above(b,`${LMODES[i][0]} (${vals[i]}번)`,{tone:i===S.lm?(vals[i]>=33?"bad":"sun"):"mute"})),V:[[0,0,190]]};
       }},
      {n:"해시 충돌",k:"직접 해보기",h:"다른 접두어가 같은 칸에 겹쳐요",
       b:`<p>해시 표는 서로 다른 키가 같은 칸에 떨어질 수 있어요. 이것을 <b>해시 충돌</b>이라고 해요. 경로 수를 늘려 보세요.</p>`,
       c:S=>{
         const b=buckets(S.cn), mx=Math.max(...b), col=b.filter(v=>v>1).length;
         return ctl(range("8칸 해시 표에 넣을 경로","cn",S.cn,2,14,1,S.cn+"개","2개","14개"))+`<p>겹친 칸이 <b>${col}곳</b>이고, 가장 많이 쌓인 칸은 <b>${mx}개</b>를 차례로 비교해야 해요. ${mx>=3?"최악의 시간이 들쭉날쭉해져요.":"아직은 여유가 있어요."}</p>`;
       },
       scene:S=>{
         const b=buckets(S.cn), B=chart(b,{sp:76,w:46,d:54,unit:36,id:"cl",min:8,tone:i=>b[i]>=3?"bad":b[i]===2?"sun":b[i]?"acc":"off"});
         return {B,L:B.map((x,i)=>(i%2?under:above)(x,b[i]?b[i]+"개":"빔",{tone:b[i]>=3?"bad":b[i]===2?"sun":"mute"})),V:[[0,0,175]]};
       }},
      {n:"대신 뭘 쓸까",k:"직접 해보기",h:"그래서 나무나 TCAM을 써요",legend:EX,
       b:`<p>접두어를 빠르게 찾으려고 칩은 보통 <b>접두어 나무</b>나 <b>TCAM</b>을 써요. 비교해 보세요.</p>`,
       c:S=>ctl(picks("방식","en",ENGINES.map(x=>x[0]),S.en))+`<p>${ENGINES[S.en][1]}</p>`,
       r:`TCAM이 0·1·X로 한꺼번에 비교하는 원리는 4장에서 자세히 배워요.`,
       scene:S=>{
         const pk=part("pack","pk",-255,0,{m:"sun",text:"IP"});
         const mid=S.en===0?part("drawers","eng",0,0,{r:4,c:4,open:2,m:"card"}):S.en===1?part("netgear2Node","eng",0,0,{w:84,d:84,h:46,m:"acc",lbl:"나무",ring:1,badge:1}):part("chip","eng",0,0,{w:110,d:110,h:36,m:"sun",text:"TCAM",fs:20});
         const rt=part("netgear2Router","rt",245,0,{m:"navy",sel:S.en,tag:"R1"});
         return {B:[pk,mid,rt],L:[under(pk,"도착 주소"),above(mid,ENGINES[S.en][0],{tone:S.en?"ok":"bad"}),under(rt,"출구 결정")],W:[{...link(pk,mid),flow:go2(1.2,"sun",2)},{...link(mid,rt),flow:go2(S.en===2?.8:S.en===1?1.3:2.4,S.en?"green":"bad",2)}]};
       }},
      {n:"보통 섞어 써요",k:"직접 해보기",h:"실제 칩은 방식을 섞어 써요",legend:EX,
       b:`<p>칩 안에서도 표의 성격에 따라 알맞은 엔진을 나눠 써요. 표마다 골라 보세요.</p>`,
       c:S=>ctl(picks("표 종류","mx",["MAC 표","IP 경로","차단 규칙(ACL)"],S.mx))+`<p>${MIX[S.mx][1]}</p>`,
       r:`칩마다 조합은 달라요. 해시를 병렬로 쓰거나 나무와 TCAM을 함께 쓰기도 해요.`,
       scene:S=>{
         const k=MIX[S.mx][2], rt=part("netgear2Router","rt",-240,0,{m:"navy",sel:k,tag:"칩"});
         const e0=part("drawers","e0",155,-145,{w:92,d:50,h:76,r:3,c:3,open:k===0?4:-1,m:k===0?"sun":"off"});
         const e1=part("netgear2Node","e1",155,0,{w:74,d:74,h:40,m:k===1?"acc":"off",lbl:"나무",ring:k===1?1:0,badge:1});
         const e2=part("chip","e2",155,145,{w:96,d:96,h:30,m:k===2?"sun":"off",text:"TCAM",fs:18});
         const es=[e0,e1,e2], nm=["해시 표","접두어 나무","TCAM"];
         return {B:[rt,...es],L:[under(rt,"라우터 칩"),...es.map((b,i)=>above(b,nm[i],{tone:i===k?"ok":"mute"}))],W:es.map((b,i)=>({...link(rt,b,{at:-45}),flow:i===k?go2(1.1,"green",2):null}))};
       }}
    ]
  };
})();

/* ───── 5. 다음 홉과 ARP ───── */
const ARPHOP=(()=>{
  const DSTS=[
    {ip:"203.0.113.50",row:0,hop:"198.51.100.2 (R2)",port:"P2",direct:0},
    {ip:"198.51.100.80",row:1,hop:"직접 연결",port:"P2",direct:1},
    {ip:"192.0.2.30",row:2,hop:"직접 연결",port:"P1",direct:1}
  ];
  const ARP_TXT=[
    "R1은 다음 홉 198.51.100.2의 MAC 주소를 아직 몰라요.",
    "R1이 같은 선에 물린 모두에게 “198.51.100.2 누구예요?” 하고 방송으로 물어요.",
    "R2가 “저예요! 내 MAC은 BB:22예요” 하고 R1에게만 답해요.",
    "R1이 ARP 표에 적고, 이제 패킷에 BB:22를 붙여 바로 보내요."
  ];
  const BUF_CAP=3;
  return {
    id:"next-hop",title:"다음 홉과 ARP",sub:"라우터는 바로 다음 정류장(다음 홉)을 찾고, 그 MAC 주소를 ARP로 물어요.",legend:EX,
    key:"다음 홉 next hop ARP MAC 주소 ARP 표 기한 버퍼 이더넷 헤더 바꿔 쓰기 LAN",
    init:()=>({step:0,di:0,as:0,min:2,q:2,st:0,rw:0,wh:0}),
    enter:S=>{ S.as=0; },
    acts:{arp:S=>{ S.as=(S.as+1)%4; }},
    goals:[["다음 홉의 뜻",0],["전달표에서 다음 홉 읽기",1],["ARP로 MAC 묻고 답하기",2],["ARP 기한과 대기 패킷",3],["이더넷 머리 바꿔 쓰기와 마지막 구간",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["최종 도착지","203.0.113.50",0],["R1의 다음 홉","198.51.100.2 (R2)",1]];
      if(s===1){ const d=DSTS[S.di]; return [["도착지",d.ip,0],["다음 홉",`${d.hop} · ${d.port}`,1]]; }
      if(s===2) return [["ARP 단계",`${S.as+1} / 4`,0],["R2의 MAC",S.as>=2?"BB:22 (알음)":"모름",1]];
      if(s===3){ const exp=S.min>=5; return [["지난 시간",S.min+"분 (기한 5분)",0],["ARP 표",exp?"만료 → 다시 물음":"살아 있음 · 바로 전송",1]]; }
      if(s===4){ const kept=S.st===2?0:Math.min(S.q,BUF_CAP), drop=S.q-kept; return [["보관·전송",kept+"개",0],["버린 패킷",drop+"개",drop?1:0]]; }
      if(s===5) return [["IP 주소","그대로 유지",0],["이더넷 MAC",S.rw?"CC:02 → BB:22":"AA:10 → CC:01",1]];
      return [["보는 구간",S.wh?"마지막 라우터 R2":"중간 라우터 R1",0],["ARP로 묻는 대상",S.wh?"도착지 서버":"다음 홉 R2",1]];
    },
    steps:[
      {n:"다음 홉",k:"개념",h:"끝까지가 아니라 다음 정류장만 알아요",
       b:`<p>서울에서 부산 갈 때 모든 골목길을 외우지 않고 “일단 대전 방면으로”만 알면 돼요. 라우터도 최종 도착지가 아니라 바로 건너갈 <b>다음 홉</b>만 알면 돼요.</p>`,
       scene:()=>{
         const me=part("laptop","me",-295,0,{w:92,d:70,h:70}), r1=part("netgear2Router","r1",-105,0,{m:"acc",sel:1,tag:"R1"});
         const r2=part("netgear2Router","r2",105,0,{m:"sun",sel:1,tag:"R2"}), sv=part("server","sv",290,0,{w:72,d:60,h:88,m:"green",n:3});
         return {B:[me,r1,r2,sv],L:[under(me,"192.0.2.10"),above(r1,"내 라우터 R1"),above(r2,"다음 홉 R2",{tone:"sun"}),under(sv,"도착지 203.0.113.50",{tone:"ok"})],W:[{...link(me,r1),flow:go2(1.4,"sun",1)},{...link(r1,r2),flow:go2(1.2,"sun",2)},{...link(r2,sv),flow:go2(1.4,"green",1)}]};
       }},
      {n:"전달표 읽기",k:"직접 해보기",h:"다음 홉과 출구가 적혀 있어요",
       b:`<p>전달표에는 도착 대역마다 <b>출구 포트와 다음 홉</b>이 적혀 있어요. 도착지를 바꿔 보세요.</p>`,
       c:S=>{
         const d=DSTS[S.di];
         return ctl(picks("도착 주소","di",DSTS.map(x=>x.ip),S.di))+`<p>${d.direct?`<b>${d.port}</b>에 바로 붙은 동네예요. 다른 라우터를 거치지 않고 직접 보내요.`:`먼 동네라 <b>${d.port}</b>로 나가 <b>다음 홉 ${d.hop}</b>에게 넘겨요.`}</p>`;
       },
       scene:S=>{
         const d=DSTS[S.di];
         const tb=part("netgear2Card","tb",-200,0,{w:152,h:118,m:"navy",head:"R1 전달표",hi:d.row,rows:["203.0.113/24→R2 P2","198.51.100/24→직접 P2","192.0.2/24→직접 P1"]});
         const r1=part("netgear2Router","r1",10,0,{m:"acc",sel:d.port==="P1"?0:1,tag:"R1"});
         const p1=part("laptop","p1",240,-105,{w:92,d:70,h:70}), r2=part("netgear2Router","r2",240,105,{m:d.direct?"teal":"sun",tag:"R2"});
         return {B:[tb,r1,p1,r2],L:[above(tb,"LPM으로 찾음"),under(r1,d.port+" 선택",{tone:"sun"}),above(p1,"P1 · 192.0.2/24",{tone:d.port==="P1"?"ok":"mute"}),under(r2,"P2 · 198.51.100/24",{tone:d.port==="P2"?"ok":"mute"})],W:[link(tb,r1),{...link(r1,p1,{at:125}),flow:d.port==="P1"?go2(1.2,"green",2):null},{...link(r1,r2,{at:125}),flow:d.port==="P2"?go2(1.2,"sun",2):null}]};
       }},
      {n:"ARP로 묻기",k:"직접 해보기",h:"MAC을 모를 때 ARP로 물어요",
       b:`<p>이더넷으로 보내려면 다음 홉의 <b>MAC 주소</b>가 필요해요. IP로 MAC을 묻는 규칙이 <b>ARP</b>예요.</p>`,
       c:S=>ctl(act("arp",S.as===3?"처음부터 다시":"다음 단계로"))+`<p><b>${S.as+1}단계:</b> ${ARP_TXT[S.as]}</p>`,
       r:`같은 동네(LAN)의 MAC 통신 기초는 net 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const r1=part("netgear2Router","r1",-225,0,{m:"acc",sel:1,tag:"R1"});
         const r2=part("netgear2Router","r2",175,-105,{m:S.as>=2?"green":"navy",tag:"R2"});
         const h3=part("laptop","h3",175,115,{w:96,d:72,h:72,ui:S.as===1?"wait":"blank"});
         return {B:[r1,r2,h3],L:[under(r1,S.as===1?"198.51.100.2 누구?":S.as===3?"BB:22로 전송!":"R1",{tone:S.as===1?"sun":S.as===3?"ok":""}),above(r2,S.as===2?"저예요! BB:22":"R2 (198.51.100.2)",{tone:S.as>=2?"ok":"mute"}),under(h3,S.as===1?"내 주소 아님":"198.51.100.5",{tone:"mute"})],W:[{...link(r1,r2,{at:-30,back:S.as===2}),arrow:S.as>=1?1:0,flow:S.as===1?go2(1.2,"sun",2):S.as===2?go2(1.1,"green",2):S.as===3?go2(1.0,"acc",2):null},{...link(r1,h3,{at:-30}),flow:S.as===1?go2(1.2,"sun",1):null}]};
       }},
      {n:"ARP 표와 기한",k:"직접 해보기",h:"ARP 표도 기한이 지나면 지워요",
       b:`<p>배운 짝은 <b>ARP 표</b>에 적어 둬요. 장비가 바뀔 수 있어 기한(예: 5분)이 지나면 지워요.</p>`,
       c:S=>{
         const exp=S.min>=5;
         return ctl(range("지난 시간","min",S.min,0,8,1,S.min+"분","방금","8분 뒤"))+`<p>${exp?"기한 5분이 지나 지워졌어요. 다음 패킷 때 <b>ARP로 다시 물어요.</b>":`기한이 <b>${5-S.min}분</b> 남아 묻지 않고 바로 보내요.`}</p>`;
       },
       r:`실제 ARP 기한은 장비마다 몇 분~몇 시간으로 달라요. 만료 전에 미리 묻기도 해요.`,
       scene:S=>{
         const exp=S.min>=5;
         const ck=part("clock","ck",-255,0,{t:Math.min(1,S.min/5),st:exp?"bad":"ok"});
         const tb=part("netgear2Card","tb",-35,0,{w:148,h:106,m:exp?"off":"acc",head:"ARP 표 (기한 5분)",rows:[{t:exp?"(비어 있음)":"..100.2 → BB:22",st:exp?"dim":"ok"}]});
         const r2=part("netgear2Router","r2",225,0,{m:exp?"steel":"green",tag:"R2"});
         return {B:[ck,tb,r2],L:[under(ck,S.min+"분 경과",{tone:exp?"bad":""}),above(tb,exp?"만료됨! 다시 질문":"기억 사용",{tone:exp?"bad":"ok"}),under(r2,"다음 홉 R2")],W:[link(ck,tb),{...link(tb,r2),tone:exp?"cut":"road",flow:exp?null:go2(1.1,"green",2)}]};
       }},
      {n:"기다리는 패킷",k:"직접 해보기",h:"답을 기다리며 잠깐 모아 둬요",legend:SIM,
       b:`<p>ARP 답을 기다리는 동안 대기 칸(<b>3칸</b>)에 패킷을 모아 둬요. 넘치면 어떻게 될까요?</p>`,
       c:S=>{
         const kept=S.st===2?0:Math.min(S.q,BUF_CAP), drop=S.q-kept;
         return ctl(range("들어온 패킷","q",S.q,1,6,1,S.q+"개","1개","6개")+picks("ARP 상태","st",["대기 중","응답 도착","응답 없음"],S.st))+`<p>${S.st===2?`응답이 없어 <b>${S.q}개 모두</b> 버렸어요.`:S.st===1?`보관한 <b>${kept}개</b>를 보냈어요.${drop?` 넘친 ${drop}개는 버렸어요.`:""}`:`3칸까지 보관해요.${drop?` 넘친 <b>${drop}개</b>는 버려요.`:""}`}</p>`;
       },
       scene:S=>{
         const r1=part("netgear2Router","r1",-240,0,{m:"navy",st:S.st===2?"bad":"ok",tag:"R1"});
         const pks=seq(S.q,i=>{
           const over=i>=BUF_CAP||S.st===2;
           return part("pack","qp"+i,-75+(i%3)*54,i<3?-40:45,{w:40,d:34,h:28,m:over?"bad":S.st===1?"green":"sun",text:String(i+1),fs:14});
         });
         const r2=part("netgear2Router","r2",220,0,{m:S.st===2?"off":"green",st:S.st===2?"off":"ok",tag:"R2"});
         return {B:[r1,...pks,r2],L:[under(r1,"대기 칸 3개"),{id:"ql",x:-20,y:-40,z:46,dy:-34,text:S.st===2?"모두 버림":S.q>3?`${S.q-3}개 넘쳐서 버림`:"잠깐 보관 중",tone:S.st===2||S.q>3?"bad":"sun"},under(r2,S.st===1?"전송 시작!":S.st===2?"응답 없음":"ARP 대기",{tone:S.st===1?"ok":S.st===2?"bad":"mute"})],W:[link(r1,r2,{tone:S.st===2?"cut":"road",flow:S.st===1?go2(1.0,"green",3):null})]};
       }},
      {n:"머리말 바꾸기",k:"직접 해보기",h:"IP는 그대로, MAC만 바꿔요",
       b:`<p>라우터를 지날 때 <b>IP 주소는 그대로</b> 두고, 나가는 구간에 맞춰 <b>출발·도착 MAC</b>만 새로 붙여요.</p>`,
       c:S=>ctl(picks("어느 구간인가요?","rw",["R1 들어올 때","R1 나갈 때"],S.rw))+`<p>IP: <b>192.0.2.10 → 203.0.113.50</b> (유지)<br>MAC: <b>${S.rw?"CC:02(R1) → BB:22(R2)":"AA:10(PC) → CC:01(R1)"}</b></p>`,
       r:`3장의 TTL 1 줄이기와 체크섬 갱신을 빼면 출발·도착 IP는 끝까지 같아요.`,
       scene:S=>{
         const me=part("laptop","me",-275,0,{w:88,d:66,h:66}), r1=part("netgear2Router","r1",0,0,{m:"acc",sel:S.rw?1:0,tag:"R1"}), r2=part("netgear2Router","r2",265,0,{m:"green",tag:"R2"});
         const hd=part("netgear2Card","hd",S.rw?135:-135,-120,{w:148,h:96,m:S.rw?"sun":"violet",head:S.rw?"나갈 때 머리말":"들어올 때 머리말",hi:1,rows:[{t:"IP: ..2.10→..113.50",st:"ok"},{t:S.rw?"MAC: CC:02→BB:22":"MAC: AA:10→CC:01",st:"hi"}]});
         return {B:[me,r1,r2,hd],L:[under(me,"AA:10"),under(r1,"CC:01 / CC:02"),under(r2,"BB:22"),above(hd,S.rw?"MAC 새로 붙임!":"들어온 프레임",{tone:"sun"})],W:[{...link(me,r1),flow:S.rw?null:go2(1.1,"sun",2)},{...link(r1,r2),flow:S.rw?go2(1.1,"green",2):null}]};
       }},
      {n:"같은 동네라면",k:"직접 해보기",h:"마지막 라우터는 도착지 MAC을 물어요",
       b:`<p>도착지 동네에 닿으면 더 이상 다음 라우터가 없어요. 두 라우터의 차이를 비교해 보세요.</p>`,
       c:S=>ctl(picks("어느 라우터를 볼까요?","wh",["중간 라우터 R1","마지막 라우터 R2"],S.wh))+`<p>${S.wh?"203.0.113.0/24가 R2에 직접 연결돼 있어요. 그래서 <b>도착지 서버(.50)의 MAC</b>을 바로 ARP로 물어 전달해요.":"203.0.113.50이 멀리 있어 R1은 서버가 아니라 <b>다음 홉 R2의 MAC</b>을 물어요."}</p>`,
       scene:S=>{
         const r1=part("netgear2Router","r1",-235,0,{m:S.wh?"navy":"sun",sel:1,tag:"R1"});
         const r2=part("netgear2Router","r2",0,0,{m:S.wh?"sun":"acc",sel:1,tag:"R2"});
         const sv=part("server","sv",240,0,{w:76,d:62,h:92,m:S.wh?"green":"navy",n:3});
         return {B:[r1,r2,sv],L:[under(r1,"중간 R1"),above(r2,S.wh?"직접 연결 확인!":"R1의 다음 홉",{tone:"sun"}),under(sv,"203.0.113.50 (DD:50)",{tone:S.wh?"ok":"mute"})],W:[{...link(r1,r2),flow:S.wh?null:go2(1.1,"sun",2)},{...link(r2,sv),flow:S.wh?go2(1.1,"green",2):null}]};
       }}
    ]
  };
})();

/* ───── 6. 길이 여럿일 때 나눠 가기 ───── */
const ECMP=(()=>{
  const FLOWS=[
    {nm:"웹 보기",s:5,d:8,sp:10,dp:80},
    {nm:"영상",s:5,d:8,sp:11,dp:80},
    {nm:"파일",s:5,d:8,sp:12,dp:80},
    {nm:"게임",s:5,d:8,sp:13,dp:80}
  ];
  const fsum=f=>f.s+f.d+f.sp+f.dp;
  const SIX=[12,13,14,15,16,17];
  const EIGHT=[10,11,12,13,14,15,16,17];
  const LSPD=[1,10,25];
  return {
    id:"ecmp",title:"길이 여럿일 때 나눠 가기",sub:"비용이 같은 길이 여럿이면, 흐름 단위로 나눠 속도를 늘려요.",legend:SIM,
    key:"ECMP 동일 비용 다중 경로 해시 흐름 순서 뒤바뀜 재분배 코끼리 흐름 대역폭",
    init:()=>({step:0,ord:0,fl:0,kn:3,down:0,ele:1,elSz:9,ln:4,sp:1}),
    enter:S=>{},
    goals:[["비용이 같은 길 함께 쓰기",0],["패킷 단위 나눔의 순서 문제",1],["쉬운 합 해시로 흐름 고정",2],["길 끊김과 코끼리 흐름",4],["길 수와 총 속도 계산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["비용이 같은 길","2개 (각 비용 10)",0],["사용 방식","함께 나눔 (ECMP)",1]];
      if(s===1) return [["나누는 단위",S.ord?"흐름 하나 = 한 길":"패킷마다 번갈아",0],["도착 순서",S.ord?"1, 2, 3, 4 (정상)":"1, 3, 2, 4 (뒤바뀜)",1]];
      if(s===2){ const f=FLOWS[S.fl], sm=fsum(f); return [["작은 합",String(sm),0],["고른 길 (합 % 3)","길 "+(sm%3+1),1]]; }
      if(s===3) return [["길 수",S.kn+"개",0],["흐름 6개 배정",seq(S.kn,i=>SIX.filter(v=>v%S.kn===i).length).join(" : "),1]];
      if(s===4){ const mv=EIGHT.filter(v=>v%4!==v%3).length; return [["살아 있는 길",S.down?"3개 (% 3)":"4개 (% 4)",0],["길이 바뀐 흐름",S.down?`${mv} / 8개`:"0개",S.down?1:0]]; }
      if(s===5){ const l1=S.ele?S.elSz+3:7.5, l2=S.ele?3:7.5; return [["길 1 (한도 10G)",l1+"G",l1>10?1:0],["길 2 (한도 10G)",l2+"G",0]]; }
      const u=LSPD[S.sp]; return [["전체 합산 속도",`${S.ln*u}Gbps`,1],["흐름 1개 최대",`${u}Gbps`,0]];
    },
    steps:[
      {n:"같은 비용 길",k:"개념",h:"똑같이 좋은 길이 여럿이면 함께 써요",legend:EX,
       b:`<p>목적지까지 비용이 똑같은 길이 둘 이상 있을 때, 하나만 쓰면 아까워요. 모두 전달표에 올려 함께 나눠 쓰는 방법이 <b>ECMP</b>예요.</p>`,
       r:`Equal-Cost Multi-Path(동일 비용 다중 경로)의 줄임말이에요. 데이터센터에서 특히 널리 써요.`,
       scene:()=>{
         const r1=part("netgear2Router","r1",-230,0,{m:"acc",sels:[0,1],tag:"R1"});
         const m1=part("netgear2Router","m1",10,-105,{m:"teal",tag:"R2"}), m2=part("netgear2Router","m2",10,105,{m:"teal",tag:"R3"});
         const sv=part("server","sv",245,0,{w:74,d:60,h:90,m:"green",n:3});
         return {B:[r1,m1,m2,sv],L:[under(r1,"나눠 보내기"),above(m1,"길 1 (비용 10)",{tone:"ok"}),under(m2,"길 2 (비용 10)",{tone:"ok"}),under(sv,"203.0.113.10")],W:[{...link(r1,m1,{at:-115}),flow:go2(1.2,"sun",2)},{...link(r1,m2,{at:-115}),flow:go2(1.2,"sun",2)},{...link(m1,sv,{at:125}),flow:go2(1.2,"green",2)},{...link(m2,sv,{at:125}),flow:go2(1.2,"green",2)}]};
       }},
      {n:"순서 뒤바뀜",k:"직접 해보기",h:"패킷마다 나누면 순서가 뒤바뀌어요",legend:EX,
       b:`<p>위쪽 길은 <b>10ms</b>, 아래쪽 길은 <b>25ms</b> 걸려요. 같은 파일의 패킷 1~4를 패킷마다 번갈아 보내면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("나누는 방법","ord",["패킷마다 번갈아","흐름 하나는 한 길로"],S.ord))+`<p>${S.ord?"1, 2, 3, 4가 같은 길로 가서 <b>순서대로</b> 도착해요.":"1번과 3번이 빠른 길로 먼저 닿아 <b>1, 3, 2, 4</b>로 뒤바뀌어요. 받는 쪽이 패킷을 잃었다고 오해할 수 있어요."}</p>`,
       scene:S=>{
         const r1=part("netgear2Router","r1",-245,0,{m:"navy",sels:S.ord?[0]:[0,1],tag:"R1"});
         const l1=part("bar","l1",-35,-105,{w:96,d:36,h:18,m:"green"}), l2=part("bar","l2",-35,105,{w:96,d:36,h:18,m:S.ord?"off":"bad"});
         const ord=S.ord?[1,2,3,4]:[1,3,2,4];
         const pks=ord.map((n,i)=>part("pack","pk"+n,135+i*46,0,{w:36,d:34,h:28,m:!S.ord&&(n===3||n===2)?"bad":"sun",text:String(n),fs:15}));
         return {B:[r1,l1,l2,...pks],L:[under(r1,"보내는 쪽"),above(l1,"위 길 10ms",{tone:"ok"}),under(l2,"아래 길 25ms",{tone:S.ord?"mute":"bad"}),{id:"ol",x:205,y:0,z:34,dy:-36,text:S.ord?"도착: 1 → 2 → 3 → 4":"뒤바뀜: 1 → 3 → 2 → 4",tone:S.ord?"ok":"bad"}],W:[{...link(r1,l1,{at:-150}),flow:go2(.9,"green",2)},{...link(r1,l2,{at:-150}),flow:S.ord?null:go2(2.2,"bad",2)},link(l1,pks[0],{at:65}),link(l2,pks[0],{at:65})]};
       }},
      {n:"흐름 해시",k:"직접 해보기",h:"주소·포트 합으로 길을 정해요",
       b:`<p>주소 끝 수(5, 8)와 포트(출발, 80)를 더해 길 수(3)로 나눈 나머지로 길을 골라요.</p>`,
       c:S=>{
         const f=FLOWS[S.fl], sm=fsum(f), k=sm%3;
         return ctl(picks("흐름 (192.0.2.5 → 203.0.113.8)","fl",FLOWS.map(x=>`${x.nm}:${x.sp}`),S.fl))+`<p>${f.s}+${f.d}+${f.sp}+${f.dp}=<b>${sm}</b> → ${sm}%3=<b>${k}</b> → <b>길 ${k+1}</b> 고정!</p>`;
       },
       r:`실제 칩은 덧셈 대신 비트를 고르게 섞는 해시를 써요. 여기선 원리용 작은 합이에요.`,
       scene:S=>{
         const f=FLOWS[S.fl], k=fsum(f)%3;
         const pc=part("laptop","pc",-270,0,{w:92,d:68,h:68}), rt=part("netgear2Router","rt",-65,0,{m:"acc",sel:k,tag:"R1"});
         const ls=[0,1,2].map(i=>part("server","sv"+i,210,(i-1)*125,{w:68,d:56,h:76,m:i===k?"sun":"navy",n:2}));
         return {B:[pc,rt,...ls],L:[under(pc,`${f.nm} · 합 ${fsum(f)}`),above(rt,`% 3 = ${k}`,{tone:"sun"}),...ls.map((b,i)=>above(b,`길 ${i+1}${i===k?" (선택)":""}`,{tone:i===k?"ok":"mute"}))],W:[{...link(pc,rt),flow:go2(1.1,"sun",2)},...ls.map((b,i)=>({...link(rt,b,{at:70}),flow:i===k?go2(1.0,"green",3):null}))]};
       }},
      {n:"여러 흐름",k:"직접 해보기",h:"흐름 6개를 길마다 나눠 봐요",
       b:`<p>합이 <b>12, 13, 14, 15, 16, 17</b>인 서로 다른 흐름 6개가 왔어요. 길 수를 바꿔 골고루 나뉘는지 보세요.</p>`,
       c:S=>{
         const g=seq(S.kn,i=>SIX.filter(v=>v%S.kn===i));
         return ctl(pickN("사용할 길 수","kn",[2,3,4],S.kn,"개"))+`<p>${g.map((a,i)=>`길${i+1}: ${a.length}개`).join(" · ")}. 흐름이 여럿이면 길마다 고르게 퍼져 전체 속도가 올라가요.</p>`;
       },
       scene:S=>{
         const rt=part("netgear2Router","rt",-230,0,{m:"acc",sels:seq(S.kn,i=>i),tag:"R1"});
         const B=[rt], L=[under(rt,"흐름 6개 나누기")], W=[];
         seq(S.kn,i=>{
           const y=(i-(S.kn-1)/2)*115, a=SIX.filter(v=>v%S.kn===i);
           const sv=part("server","ln"+i,120,y,{w:62,d:52,h:68,m:"navy",n:2});
           B.push(sv); L.push({id:"lp"+i,x:120,y,z:68,dy:-24,text:`길 ${i+1} (${a.length}개)`,tone:a.length>2?"sun":"ok"});
           W.push({...link(rt,sv,{at:-65}),flow:go2(1.3,"sun",Math.max(1,a.length))});
           a.forEach((v,j)=>B.push(part("pack","f"+v,215+j*46,y,{w:36,d:32,h:26,m:"sun",text:String(v),fs:13})));
         });
         return {B,L,W,V:[[260,-170,0],[260,170,0]]};
       }},
      {n:"길이 끊기면",k:"직접 해보기",h:"길이 줄면 나머지가 달라져요",
       b:`<p>흐름 8개(합 10~17)를 4개 길(<b>% 4</b>)로 나누다 <b>길 4</b>가 끊겨 <b>% 3</b>으로 바뀌었어요.</p>`,
       c:S=>{
         const mv=EIGHT.filter(v=>v%4!==v%3), stay=EIGHT.length-mv.length;
         return ctl(picks("길 4 상태","down",["4개 정상 (% 4)","길 4 끊김 (% 3)"],S.down))+`<p>${S.down?`길 4 흐름은 2개뿐인데 <b>${mv.length}개</b>가 옮겼어요(${stay}개 유지). 분모가 바뀌었기 때문이에요.`:"4개 길에 2개씩 고르게 나뉘어 있어요."}</p>`;
       },
       r:`이를 줄이려고 일부 장비는 일관된 해시(resilient hashing)를 쓰기도 해요.`,
       scene:S=>{
         const k=S.down?3:4, rt=part("netgear2Router","rt",-240,0,{m:"navy",sels:seq(k,i=>i),dead:S.down?3:-1,tag:"R1"});
         const B=[rt], L=[under(rt,S.down?"합 % 3":"합 % 4",{tone:S.down?"sun":""})], W=[];
         seq(4,i=>{
           const y=(i-1.5)*105, dead=S.down&&i===3;
           const sv=part("server","dl"+i,50,y,{w:58,d:48,h:64,st:dead?"bad":"ok",m:dead?"bad":"navy",n:2});
           B.push(sv); L.push({id:"dn"+i,x:50,y,z:64,dy:-22,text:dead?"길 4 끊김":`길 ${i+1}`,tone:dead?"bad":"mute"});
           W.push(dead?{...link(rt,sv,{at:-100}),tone:"cut"}:{...link(rt,sv,{at:-100}),flow:go2(1.4,"green",1)});
           if(!dead){
             const arr=EIGHT.filter(v=>v%k===i);
             arr.forEach((v,j)=>{
               const moved=S.down&&(v%4!==v%3);
               B.push(part("pack","ef"+v,145+j*44,y,{w:34,d:30,h:26,m:moved?"sun":"green",text:String(v),fs:13}));
             });
           }
         });
         return {B,L,W,V:[[275,-160,0],[275,160,0]]};
       }},
      {n:"코끼리 흐름",k:"직접 해보기",h:"큰 흐름 하나가 한쪽을 채워요",
       b:`<p>10G 길 2개에 총 15G를 보내요. <b>큰 흐름(코끼리 흐름)</b> 하나가 섞이면 어떻게 될까요?</p>`,
       c:S=>{
         const l1=S.ele?S.elSz+3:7.5, l2=S.ele?3:7.5, over=l1>10;
         return ctl(picks("트래픽","ele",["작은 10개","큰 1개+작은 6개"],S.ele)+(S.ele?range("큰 흐름 크기","elSz",S.elSz,4,10,1,S.elSz+"G","4G","10G"):""))+`<p>${S.ele?`길 1에 <b>${l1}G</b>가 몰려요.${over?" 10G를 넘는데 길 2는 3G뿐이에요.":" 한쪽으로 쏠려요."}`:"두 길 모두 <b>7.5G</b>로 고르게 나뉘어요."}</p>`;
       },
       scene:S=>{
         const l1=S.ele?S.elSz+3:7.5, l2=S.ele?3:7.5, over=l1>10;
         const b1=part("bar","el1",-120,0,{w:92,d:76,h:12+l1*12.5,m:over?"bad":"sun",grow:1});
         const b2=part("bar","el2",120,0,{w:92,d:76,h:12+l2*12.5,m:"green",grow:1});
         const lim=part("pad","lm",0,0,{w:360,d:108,h:4});
         return {B:[lim,{...b1,z:4},{...b2,z:4}],L:[above(b1,`길 1 · ${l1}G${over?" 넘침!":""}`,{tone:over?"bad":"sun"}),above(b2,`길 2 · ${l2}G`,{tone:"ok"}),under(lim,"길 하나 한도 = 10Gbps")],V:[[0,0,190]]};
       }},
      {n:"길 수와 속도",k:"직접 해보기",h:"총 속도는 늘어도 한 흐름은 그대로",
       b:`<p>길 수를 늘리면 전체 합산 속도는 커져요. 하지만 <b>흐름 하나</b>의 최대 속도는 어떨까요?</p>`,
       c:S=>{
         const u=LSPD[S.sp];
         return ctl(range("길 수","ln",S.ln,1,8,1,S.ln+"개","1개","8개")+picks("길 하나 속도","sp",LSPD.map(v=>v+"G"),S.sp))+`<p>전체는 최대 <b>${S.ln*u}Gbps</b>지만, 흐름 하나는 한 길만 타서 <b>${u}Gbps</b>가 한계예요.</p>`;
       },
       scene:S=>{
         const u=LSPD[S.sp], tot=S.ln*u;
         const b1=part("bar","tot",-120,0,{w:90,d:74,h:14+S.ln*20,m:"acc",grow:1});
         const b2=part("bar","one",120,0,{w:90,d:74,h:34,m:"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,`전체 ${tot}Gbps`),under(b1,`길 ${S.ln}개 합산`),above(b2,`흐름 1개 ${u}Gbps`,{tone:"sun"}),under(b2,"한 길 속도 그대로")],V:[[0,0,195]]};
       }}
    ]
  };
})();
