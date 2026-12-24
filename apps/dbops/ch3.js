"use strict";
/* ═════════ 3장 연결·백업·무중단 변경 ═════════ */

/* ───────── 3장 전용 그림 부품 (최대 3개) ───────── */
ART.dbops3Pool=function(w,d,h,o){
  const m=mat(o,"navy"), st=o.st||"ok", cap=Math.max(2,Math.min(10,o.cap||6)), used=Math.max(0,Math.min(cap,o.used??0));
  let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.1,w*.84,d*.8,h,st==="off"?"#9ba3ae":"#3d8ca8");
  const cols=cap>6?5:Math.min(cap,4), rows=Math.ceil(cap/cols);
  for(let i=0;i<cap;i++){
    const c=i%cols, r=Math.floor(i/cols), sw=(w*.76)/cols, sd=(d*.68)/rows, on=i<used&&st!=="off";
    s+=onT(w*.12+c*sw+2,d*.16+r*sd+2,sw-4,sd-4,h,on?(st==="bad"?"#ff6b57":st==="busy"?"#ffc94d":"#5fe08a"):"rgba(15,28,48,.38)",NOL);
  }
  const slots=Math.min(6,cap);
  for(let i=0;i<slots;i++){
    const sx=w*.08+i*(w*.84/slots), sw=w*.84/slots*.76, on=i<Math.round(used/cap*slots)&&st!=="off";
    s+=onF(sx,h*.2,sw,h*.46,d,"#141e34",'class="k"')+onF(sx+sw*.2,h*.72,sw*.6,h*.12,d,on?LED[st]:"#4a5872",on?`class="n led l${i%3}"`:NOL);
  }
  if(o.icon) s+=ico(o.icon,"R",w,d/2,h*.52,Math.min(d,h)*.54,"#fff",2.2);
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.6,40,"#ff6b57",4.2);
  return s;
};
SIZE.dbops3Pool=[124,84,74];

ART.dbops3Tape=function(w,d,h,o){
  const kind=o.kind||"full", m=mat(o,kind==="inc"?"green":kind==="wal"?"sun":"teal"), st=o.st||"ok";
  let s=cube(0,0,0,w,d,h,m)+onF(w*.08,h*.14,w*.84,h*.72,d,st==="off"?"#858d97":"#1c2840",'class="k"');
  const y=d, r1=Math.min(w,h)*.16;
  const [a1,b1]=P(w*.32,y,h*.52), [a2,b2]=P(w*.68,y,h*.52), q=v=>v.toFixed(1);
  s+=`<circle cx="${q(a1)}" cy="${q(b1)}" r="${q(r1)}" style="fill:#e8eef6"/><circle cx="${q(a1)}" cy="${q(b1)}" r="${q(r1*.38)}" style="fill:#24304a"/>`;
  s+=`<circle cx="${q(a2)}" cy="${q(b2)}" r="${q(r1)}" style="fill:#e8eef6"/><circle cx="${q(a2)}" cy="${q(b2)}" r="${q(r1*.38)}" style="fill:#24304a"/>`;
  s+=onF(w*.14,h*.18,w*.72,h*.12,d,kind==="inc"?"#5fe08a":kind==="wal"?"#ffc94d":"#7cc4ff");
  s+=onT(w*.12,d*.16,w*.76,d*.68,h,"rgba(255,255,255,.22)");
  if(o.text) s+=word(o.text,"T",w/2,d/2,h,o.fs||15,m===MAT.sun||m===MAT.off||m===MAT.white?"#1c2940":"#fff");
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.58,42,"#ff6b57",4.2);
  return s;
};
SIZE.dbops3Tape=[88,64,72];

ART.dbops3Table=function(w,d,h,o){
  const m=mat(o,"white"), st=o.st||"ok", cols=Math.max(2,Math.min(6,o.cols||4)), rows=Math.max(2,Math.min(5,o.rows||4));
  let s=cube(0,0,0,w,d,h,m);
  const cw=(w*.86)/cols, rd=(d*.82)/(rows+1);
  for(let c=0;c<cols;c++){
    const isNew=o.addCol&&c===cols-1;
    s+=onT(w*.07+c*cw+1.5,d*.09,cw-3,rd-2,h,isNew?"var(--sun)":st==="bad"?"var(--bad)":"var(--acc)",NOL);
    for(let r=0;r<rows;r++){
      const fill=st==="bad"?"rgba(180,65,47,.2)":isNew?"rgba(238,176,74,.42)":r%2?"rgba(35,33,29,.08)":"rgba(255,255,255,.65)";
      s+=onT(w*.07+c*cw+1.5,d*.09+(r+1)*rd+1.5,cw-3,rd-3,h,fill,NOL);
    }
  }
  s+=onF(w*.08,h*.28,w*.84,h*.42,d,st==="bad"?"#b4412f":"#24304a",'class="k"');
  if(o.text) s+=word(o.text,"F",w/2,d,h*.49,o.fs||14,"#fff");
  if(o.lock===1) s+=ico("clock","S",w*.5,d*.5,h+14,34,"#cf8a24",3.2);
  if(o.lock===2) s+=ico("lock","S",w*.5,d*.5,h+14,36,"#b4412f",3.2,"#fbe0da");
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.55,44,"#ff6b57",4.4);
  return s;
};
SIZE.dbops3Table=[124,90,56];

/* ───────── 1. 연결은 공짜가 아니에요 ───────── */
const CONNCOST=(()=>{
  const ACT=[2,4,8,16,32,64,128,256];
  // 8코어 서버 모형(USL): 동시에 일하는 연결이 너무 많으면 문맥 전환·잠금으로 처리량이 꺾여요
  const tput=n=>1000*n/(1+.06*(n-1)+.0025*n*(n-1));
  const MB=[2,5,10], RAM=4096;
  const RESP=[
    ["한도 10배 늘리기",0,"메모리가 부족해져 더 느려져요. <b>원인을 먼저 봐야 해요.</b>"],
    ["유휴 연결 정리",1,"일 안 하는 연결을 정리하면 당장 숨통이 트여요."],
    ["연결 풀 도입",1,"적은 DB 연결을 돌려 써서 한도를 지키는 근본 해결책이에요."],
    ["DB 바로 재시작",0,"<b>서비스가 끊기고</b> 원인이 남아 곧 다시 가득 차요."]
  ];
  return {
    id:"connection-cost",title:"연결은 공짜가 아니에요",sub:"연결을 하나 열 때마다 메모리와 CPU, 맺는 시간이 들어요.",legend:SIM,
    key:"연결 프로세스 스레드 메모리 핸드셰이크 TLS 문맥 전환 유휴 연결 max_connections",
    init:()=>({step:0,eng:0,conns:200,mb:1,rtt:5,tls:1,ai:3,idle:70,resp:1}),
    goals:[["연결마다 붙는 일손",0],["연결 수 × 메모리 계산",1],["새 연결의 인사 시간",2],["많아지면 꺾이는 처리량",3],["유휴 연결과 한도 대응",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방식",S.eng?"스레드(MySQL 예시)":"프로세스(PostgreSQL 예시)",0],["연결마다 메모리","따로 필요",1]];
      if(s===1){ const used=S.conns*MB[S.mb]; return [["연결 메모리",bytes(used*1e6),1],["4GB 중 남은 양",used>=RAM?"부족!":bytes((RAM-used)*1e6),used>2048?1:0]]; }
      if(s===2){ const trips=S.tls?4:2, h=trips*S.rtt; return [["인사 왕복",trips+"번",0],["맺는 시간",ms(h),1],["질문 시간","1ms",0]]; }
      if(s===3){ const n=ACT[S.ai]; return [["동시 연결",n+"개",0],["초당 처리량",num(tput(n))+"건",1]]; }
      if(s===4) return [["CPU 코어","8개",0],["같은 순간 계산","최대 8개",1]];
      if(s===5){ const idl=Math.round(200*S.idle/100); return [["일하는 연결",(200-idl)+"개",0],["놀고 있는 연결",idl+"개",1]]; }
      return [["연결 상태","100 / 100 꽉 참",0],["선택 평가",RESP[S.resp][1]?"좋은 대응":"위험해요",1]];
    },
    steps:[
      {n:"연결 한 개",k:"직접 해보기",h:"연결마다 전담 직원이 붙어요",legend:EX,
       b:`<p>앱이 데이터베이스에 연결하면 전담 일손이 하나 배정돼요. 보통 <b>PostgreSQL</b>은 프로세스를, <b>MySQL</b>은 스레드를 써요.</p>`,
       c:S=>ctl(picks("엔진 예시","eng",["PostgreSQL (프로세스)","MySQL (스레드)"],S.eng))+`<p>${S.eng?"한 프로세스 안에서 스레드가 메모리를 일부 나누어 써서 보통 조금 가벼워요. 그래도 연결마다 작업 공간이 들어요.":"연결마다 독립 프로세스가 떠서 안정적이지만, 연결 수가 커지면 메모리 부담이 빠르게 늘어요."}</p>`,
       r:`정확한 구조와 연결당 메모리는 버전, 운영체제, 설정마다 달라요.`,
       scene:S=>{
         const a=part("laptop","app",-250,0,{w:98,d:74,h:76}), d=part("db","db",220,0,{m:"violet"});
         const w=S.eng?[part("pad","room",-10,0,{w:156,d:150,h:10}),...seq(4,i=>part("chip","wk"+i,-46+(i%2)*72,-32+Math.floor(i/2)*64,{w:54,d:48,h:24,z:10,m:"teal",icon:"gear"}))]:seq(4,i=>part("server","wk"+i,-50+(i%2)*96,-54+Math.floor(i/2)*108,{w:64,d:54,h:62,n:2,m:"acc"}));
         return {B:[a,...w,d],L:[under(a,"앱"),{id:"mid",x:-10,y:-76,z:72,dy:-30,text:S.eng?"공용 공간 + 스레드 4개":"독립 프로세스 4개",tone:"sun"},under(d,"데이터베이스")],W:[{...link(a,S.eng?w[0]:w[0],{at:-145}),flow:go2(1.4)},{...link(S.eng?w[0]:w[3],d,{at:115}),flow:go2(1.4,"green")}]};
       }},
      {n:"메모리 셈",k:"직접 해보기",h:"연결 수 × 연결당 메모리예요",legend:EX,
       b:`<p>메모리 <b>4GB</b> DB예요. 캐시 자리도 남겨야 하는데, 연결이 얼마나 차지할까요?</p>`,
       c:S=>{ const used=S.conns*MB[S.mb]; return ctl(range("열린 연결 수","conns",S.conns,50,1000,50,S.conns+"개","50개","1,000개")+picks("연결당 메모리(예시)","mb",["2MB","5MB","10MB"],S.mb))+`<p>${S.conns} × ${MB[S.mb]}MB = <b>${bytes(used*1e6)}</b>. ${used>=RAM?"<b>메모리를 넘겨</b> 강제 종료될 수 있어요.":used>2048?"절반을 넘어 캐시가 줄어요.":"아직 캐시 자리가 넉넉해요."}</p>`; },
       r:`정렬이나 임시 계산이 많은 질문은 순간적으로 더 큰 메모리를 쓰기도 해요.`,
       scene:S=>{
         const used=S.conns*MB[S.mb], rem=Math.max(0,RAM-used), st=used>=RAM?"bad":used>2048?"busy":"ok";
         const d=part("db","db",-220,0,{st}), b1=part("bar","mem",20,0,{w:76,d:76,h:Math.max(8,Math.min(200,used/RAM*190)),m:used>=RAM?"bad":used>2048?"sun":"acc",grow:1}), b2=part("bar","rem",200,0,{w:76,d:76,h:Math.max(6,rem/RAM*190),m:rem? "green":"off",grow:1});
         return {B:[d,b1,b2],L:[under(d,"4GB 서버"),above(b1,"연결 "+bytes(used*1e6),{tone:used>=RAM?"bad":"sun"}),under(b2,rem?"남은 자리 "+bytes(rem*1e6):"자리 없음",{tone:rem?"ok":"bad"})],W:[{...link(d,b1),flow:go2(1.4,st==="bad"?"bad":"sun")}],V:[[20,0,205]]};
       }},
      {n:"맺는 시간",k:"직접 해보기",h:"새 연결은 인사를 여러 번 해요",legend:"네트워크 왕복 시간은 예시예요.",
       b:`<p>새 연결은 자리 확인(TCP), 암호화(TLS), 로그인까지 여러 번 오가요. 질문은 <b>1ms</b>뿐이에요.</p>`,
       c:S=>{ const trips=S.tls?4:2, h=trips*S.rtt; return ctl(range("왕복 시간","rtt",S.rtt,1,20,1,S.rtt+"ms","1ms","20ms")+picks("암호화(TLS)","tls",["끄기 (2번)","켜기 (4번)"],S.tls))+`<p>인사 <b>${ms(h)}</b> + 질문 1ms = <b>${ms(h+1)}</b>. 전체의 <b>${Math.round(h/(h+1)*100)}%</b>가 인사예요.</p>`; },
       r:`TLS 왕복 수는 버전에 따라 1~2번으로 달라요. 짧은 질문마다 새로 맺으면 손해예요.`,
       scene:S=>{
         const trips=S.tls?4:2, h=trips*S.rtt, a=part("laptop","app",-270,0,{w:92,d:70,h:72}), mid=part("safe","tls",-60,0,{w:64,d:54,h:64,icon:S.tls?"lock":"key",m:S.tls?"sun":"steel"}), d=part("db","db",130,0);
         const b=part("bar","tm",285,0,{w:58,d:58,h:Math.max(10,Math.min(190,h*2.3)),m:h>20?"bad":"sun",grow:1});
         return {B:[a,mid,d,b],L:[under(a,"앱"),above(mid,S.tls?"TCP+TLS+로그인":"TCP+로그인",{tone:"sun"}),under(d,"DB"),above(b,"인사 "+ms(h),{tone:h>20?"bad":"sun"})],W:[{...link(a,mid),flow:go2(.6+S.rtt/14,"sun",trips>2?3:2)},{...link(mid,d),flow:go2(.6+S.rtt/14,"acc",2)}],V:[[285,0,200]]};
       }},
      {n:"너무 많으면",k:"직접 해보기",h:"연결이 많을수록 오히려 느려져요",legend:SIM,
       b:`<p>코어 8개짜리 데이터베이스에 동시에 일하는 연결을 늘려 봤어요. 어느 지점부터 <b>초당 처리량</b>이 어떻게 바뀔까요?</p>`,
       c:S=>{ const n=ACT[S.ai], v=tput(n); return ctl(range("동시에 일하는 연결","ai",S.ai,0,7,1,n+"개","2개","256개"))+`<p>초당 <b>${num(v)}건</b>을 처리해요. ${S.ai<3?"아직 코어에 여유가 있어 늘릴수록 빨라져요.":S.ai<5?"코어 8개에서 가장 높은 구간이에요.":`연결이 너무 많아 <b>서로 자리를 뺏느라</b> 오히려 ${num(tput(16))}건보다 크게 떨어졌어요.`}</p>`; },
       r:`연결이 몰리면 CPU 차례 바꾸기(문맥 전환)와 내부 잠금 대기가 폭증해요.`,
       scene:S=>{
         const vals=ACT.map(tput), mx=Math.max(...vals), B=chart(vals,{sp:68,w:50,d:66,unit:175/mx,id:"cc",lag:28,tone:i=>i===S.ai?(i>4?"bad":"sun"):i===3?"green":"acc"});
         return {B,L:[above(B[S.ai],`${ACT[S.ai]}개 · ${num(vals[S.ai])}건`,{tone:S.ai>4?"bad":"sun"}),under(B[3],"가장 빠른 구간",{tone:"ok"})],V:[[0,0,195]]};
       }},
      {n:"코어와 일손",k:"개념",h:"같은 순간 일하는 건 코어 수만큼",legend:EX,
       b:`<p>창구가 8개인 은행에 손님 100명이 한꺼번에 말을 걸면 누구도 못 끝내요. CPU 코어가 8개라면 같은 순간 계산하는 연결도 <b>최대 8개</b>예요.</p><p>디스크 읽기를 기다리는 틈을 채울 약간의 여유만 더하면 충분해요. 나머지는 밖에서 줄을 서는 편이 훨씬 빨라요.</p>`,
       r:`이 때문에 많은 운영 안내에서 동시 활성 연결을 코어 수의 몇 배 안쪽으로 잡으라고 권해요.`,
       scene:()=>{
         const u=part("crowd","cr",-260,0,{w:136,d:114,n:12}), g=part("hub","gate",-40,0,{icon:"split",m:"sun"}), c=part("chip","cpu",180,0,{w:116,d:116,h:34,m:"green",text:"8코어",fs:20});
         return {B:[u,g,c],L:[under(u,"요청 100개"),above(g,"차례대로 입장",{tone:"sun"}),under(c,"CPU 코어 8개",{tone:"ok"})],W:[{...link(u,g),flow:go2(1.6,"bad",3)},{...link(g,c),flow:go2(1.2,"green",2)}]};
       }},
      {n:"놀고 있는 연결",k:"직접 해보기",h:"아무 일 안 해도 자리는 차지해요",legend:EX,
       b:`<p>연결 200개(개당 5MB)가 열려 있어요. 그중 질문을 안 보내고 쉬고 있는 <b>유휴 연결</b> 비율을 움직여 보세요.</p>`,
       c:S=>{ const idl=Math.round(200*S.idle/100), actN=200-idl; return ctl(range("쉬고 있는 연결 비율","idle",S.idle,0,90,10,S.idle+"%","모두 일함","90% 쉼"))+`<p>일하는 연결은 <b>${actN}개</b>뿐인데, 쉬는 <b>${idl}개</b>도 메모리 <b>${bytes(idl*5e6)}</b>와 연결 한도를 그대로 차지해요.</p>`; },
       r:`오래 쉬는 연결을 자동으로 닫아 주는 시간 제한을 두면 낭비를 줄일 수 있어요.`,
       scene:S=>{
         const on=Math.round(10*(100-S.idle)/100), B=seq(10,i=>part("pack","sl"+i,-240+(i%5)*78,-48+Math.floor(i/5)*96,{w:54,d:50,h:36,m:i<on?"green":"off",text:i<on?"일":"쉼",fs:14}));
         const d=part("db","db",230,0,{st:S.idle>=70?"busy":"ok"});
         return {B:[...B,d],L:[{id:"idL",x:-84,y:-76,z:36,dy:-30,text:`일 ${200-Math.round(200*S.idle/100)}개 · 쉼 ${Math.round(200*S.idle/100)}개`,tone:S.idle>=70?"sun":"ok"},under(d,"총 1GB 차지")],W:[{p:[[116,0,2],[174,0,2]],tone:"road",flow:go2(1.6,on<=2?"sun":"green",Math.max(1,Math.ceil(on/3)))}]};
       }},
      {n:"연결 한도",k:"직접 해보기",h:"한도에 닿으면 새 손님이 튕겨요",legend:EX,
       b:`<p>연결 한도 <b>100개</b>가 꽉 차 새 요청마다 오류가 떠요. 어떤 대응부터 할까요?</p>`,
       c:S=>ctl(picks("대응 고르기","resp",RESP.map(r=>r[0]),S.resp))+`<p>${RESP[S.resp][2]}</p>`,
       r:`보통 관리자용 예비 연결을 몇 개 남겨 둬 한도가 차도 상태를 점검할 수 있게 해요.`,
       scene:S=>{
         const ok=RESP[S.resp][1], u=part("crowd","cr",-260,0,{w:130,d:106,n:9}), br=part("breaker","br",-45,0,{open:ok?0:1}), d=part("db","db",170,40,{st:ok?"ok":"bad"}), adm=part("laptop","adm",170,-130,{w:84,d:62,h:64,ui:ok?"web":"lock"});
         return {B:[u,br,d,adm],L:[under(u,"새 요청"),above(br,ok?"숨통 트임":"거절됨",{tone:ok?"ok":"bad"}),under(d,"한도 100개"),above(adm,"관리자 예비 통로",{tone:"sun"})],W:[{...link(u,br),flow:go2(1.5,ok?"green":"bad")},{...link(br,d),tone:ok?"road":"cut",flow:ok?go2(1.5,"green"):null},{...link(adm,d),tone:"road"}]};
       }}
    ]
  };
})();

/* ───────── 2. 연결 풀 ───────── */
const CONNPOOL=(()=>{
  const SIZES=[2,4,6,8,12,16,24,36,48,64];
  // 초당 400요청, 기본 질문 15ms, 코어 8개 초과 시 경합 증가. 시드 고정 시뮬레이션
  const simPool=memo(sz=>{
    const r=rng(17), N=1500, arrMean=2.5, baseQ=15*(1+.028*Math.max(0,sz-12));
    const free=new Array(sz).fill(0); let t=0, wSum=0, qSum=0;
    for(let i=0;i<N;i++){
      t+=expo(r,arrMean);
      let k=0; for(let j=1;j<sz;j++) if(free[j]<free[k]) k=j;
      const start=Math.max(t,free[k]), dur=expo(r,baseQ);
      free[k]=start+dur; wSum+=start-t; qSum+=dur;
    }
    return {wait:wSum/N, run:qSum/N, tot:(wSum+qSum)/N, mem:sz*5};
  });
  const LEAK=[
    ["정상 반납","try/finally로 오류가 나도 꼭 돌려줘요. 풀 자리가 마르지 않아요."],
    ["오류 때 누락","평소엔 괜찮다가 <b>오류가 날 때마다</b> 연결이 하나씩 새어 나가요."],
    ["반납 코드 없음","요청마다 자리가 줄어 <b>금세 풀이 텅 비어요.</b>"]
  ];
  const resetQ=S=>{ S.active=[]; S.q=[]; S.doneN=0; S.dropN=0; S.nid=0; };
  return {
    id:"connection-pool",title:"연결 풀",sub:"연결을 미리 만들어 돌려 쓰면 빨라지고 데이터베이스도 편해져요.",legend:SIM,
    key:"연결 풀 connection pool PgBouncer 풀 크기 대기 시간 트랜잭션 풀링 연결 누수",
    init:()=>({step:0,useP:1,rps:100,pi:4,active:[],q:[],doneN:0,dropN:0,nid:0,loc:1,apps:6,per:20,leak:1,usedL:1,calls:0}),
    enter:S=>{ resetQ(S); S.usedL=1; S.calls=0; },
    changed:(S,k)=>{ if(k==="leak"){ S.usedL=1; S.calls=0; } },
    acts:{
      req:S=>{ if(S.active.length<4) S.active.push({id:S.nid++,left:2}); else S.q.push({id:S.nid++,wait:0}); },
      burst:S=>{ for(let i=0;i<5;i++){ if(S.active.length<4) S.active.push({id:S.nid++,left:2}); else S.q.push({id:S.nid++,wait:0}); } },
      tickQ:S=>{
        S.active=S.active.filter(x=>{ x.left--; if(x.left<=0){ S.doneN++; return false; } return true; });
        S.q.forEach(x=>x.wait++);
        const keep=[]; for(const x of S.q){ if(x.wait>4) S.dropN++; else keep.push(x); } S.q=keep;
        while(S.active.length<4&&S.q.length){ S.q.shift(); S.active.push({id:S.nid++,left:2}); }
      },
      clearQ:resetQ,
      tryL:S=>{ S.calls++; if(S.usedL>=6) return; if(S.leak>0) S.usedL=Math.min(6,S.usedL+1); },
      resetL:S=>{ S.usedL=1; S.calls=0; }
    },
    goals:[["연결을 돌려 쓰는 원리",0],["적당한 풀 크기 찾기",1],["풀이 비면 기다리는 줄",2],["앱 풀과 중간 풀러",3],["앱 서버 배수와 연결 누수",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const t=S.useP?2.2:17; return [["요청 1건 시간",t.toFixed(1)+"ms",1],["초당 인사 시간",S.useP?"거의 0ms":ms(S.rps*15),0]]; }
      if(s===1){ const a=simPool(SIZES[S.pi]); return [["풀 크기",SIZES[S.pi]+"개",0],["평균 응답",ms(a.tot),1],["연결 메모리",a.mem+"MB",0]]; }
      if(s===2) return [["사용 중",S.active.length+" / 4칸",0],["대기 줄",S.q.length+"개",1],["시간 초과",S.dropN+"개",S.dropN?1:0]];
      if(s===3) return [["앱 서버","3대",0],["DB 연결 수",S.loc?"15개 (모아 쓰기)":"45개 (15×3)",1]];
      if(s===4) return [["접속한 앱","수백 개",0],["실제 DB 연결","적은 수로 공유",1]];
      if(s===5){ const tot=S.apps*S.per; return [["총 연결 수",tot+"개",1],["DB 한도","200개",0]]; }
      return [["남은 풀 자리",(6-S.usedL)+" / 6칸",1],["새어 나간 연결",S.leak?Math.max(0,S.usedL-1)+"개":"0개",S.usedL>=6?1:0]];
    },
    steps:[
      {n:"미리 만들기",k:"직접 해보기",h:"연결을 미리 열어 돌려 써요",legend:EX,
       b:`<p>새 연결 인사는 <b>15ms</b>예요. 미리 열어 보관하는 <b>연결 풀</b>을 쓰면 0.2ms 만에 빌려 써요.</p>`,
       c:S=>ctl(picks("방식","useP",["매번 새로 맺기","연결 풀 사용"],S.useP)+range("초당 요청 수","rps",S.rps,20,200,20,`초당 ${S.rps}개`,"20개","200개"))+`<p>${S.useP?`인사 시간이 사라져 1건당 <b>2.2ms</b>예요. DB가 조용해요.`:`1건당 <b>17ms</b>예요. 1초에 <b>${ms(S.rps*15)}</b>를 인사만 하느라 써요.`}</p>`,
       r:`질문이 끝나면 닫지 않고 풀에 반납해 다음 요청이 이어받아요.`,
       scene:S=>{
         const a=part("laptop","app",-260,0,{w:96,d:72,h:74}), pl=part("dbops3Pool","pl",-15,0,{cap:6,used:S.useP?4:0,st:S.useP?"ok":"off",m:S.useP?"navy":"off"}), d=part("db","db",230,0,{st:S.useP?"ok":S.rps>120?"bad":"busy"});
         return {B:[a,pl,d],L:[under(a,`초당 ${S.rps}개`),above(pl,S.useP?"미리 열린 연결 돌려 쓰기":"풀 없음 (매번 새로 맺기)",{tone:S.useP?"ok":"bad"}),under(d,S.useP?"여유로움":"인사하느라 바쁨")],W:[{...link(a,pl),flow:go2(S.useP?.9:2.2,S.useP?"green":"bad",3)},{...link(pl,d),flow:go2(S.useP?.9:2.2,S.useP?"green":"bad",S.useP?2:4)}]};
       }},
      {n:"풀 크기",k:"직접 해보기",h:"풀은 작아도, 커도 느려져요",legend:SIM,
       b:`<p>코어 8개 DB에 초당 <b>400개</b> 요청이 와요. 평균 응답이 가장 짧은 풀 크기를 찾아보세요.</p>`,
       c:S=>{ const sz=SIZES[S.pi], a=simPool(sz); return ctl(range("연결 풀 크기","pi",S.pi,0,SIZES.length-1,1,sz+"개","2개","64개"))+`<p>대기 <b>${ms(a.wait)}</b> + 실행 <b>${ms(a.run)}</b> = <b>${ms(a.tot)}</b>. ${sz<=6?"자리가 모자라 줄이 쌓여요.":sz<=16?"대기와 경합이 모두 적은 <b>알맞은 크기</b>예요.":"동시 경합으로 실행이 늘고 메모리도 낭비돼요."}</p>`; },
       r:`알맞은 크기는 일마다 달라요. 작게 시작해 대기와 CPU를 보며 조절해요.`,
       scene:S=>{
         const sz=SIZES[S.pi], a=simPool(sz), pl=part("dbops3Pool","pl",-210,0,{cap:10,used:Math.min(10,Math.ceil(sz/6.4)),st:sz<=6?"bad":sz>24?"busy":"ok"});
         const b1=part("bar","wt",15,0,{w:72,d:72,h:Math.max(8,Math.min(190,a.tot*2.2)),m:a.tot>35?"bad":a.tot>24?"sun":"green",grow:1});
         const b2=part("bar","mm",195,0,{w:72,d:72,h:Math.max(8,Math.min(190,a.mem*.55)),m:sz>24?"sun":"acc",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`풀 ${sz}개`),above(b1,"평균 "+ms(a.tot),{tone:a.tot>35?"bad":a.tot<=24?"ok":"sun"}),under(b2,"메모리 "+a.mem+"MB")],V:[[15,0,200]]};
       }},
      {n:"풀이 비면",k:"직접 해보기",h:"자리가 다 차면 밖에서 기다려요",legend:SIM,
       b:`<p>풀 자리는 <b>4칸</b>이고 요청 하나는 2박자 걸려요. 4박자 넘게 기다리면 시간 초과로 실패해요. 직접 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="picks"><button type="button" data-act="req">요청 +1</button><button type="button" data-act="burst">5개 몰리기</button><button type="button" data-act="tickQ">1박자 진행</button><button type="button" data-act="clearQ">비우기</button></div>`)+`<p>${S.dropN?`줄이 너무 길어 <b>${S.dropN}개</b>가 시간 초과로 실패했어요.`:S.q.length?`풀 4칸이 꽉 차서 <b>${S.q.length}개</b>가 줄을 섰어요. ‘1박자 진행’을 눌러 보세요.`:S.active.length?`지금 <b>${S.active.length}칸</b>이 일하고 있어요. 더 눌러서 가득 채워 보세요.`:"‘5개 몰리기’를 눌러 풀이 꽉 찰 때를 보세요."}</p>`,
       r:`기다리는 시간 제한(timeout)이 없으면 장애 때 앱 서버 전체가 함께 멈춰요.`,
       scene:S=>{
         const bl=part("belt","bl",-180,0,{w:220,d:62,h:34}), pl=part("dbops3Pool","pl",55,0,{cap:4,used:S.active.length,st:S.dropN?"bad":S.q.length?"busy":"ok"}), d=part("db","db",245,0);
         const ps=S.q.slice(0,5).map((q,i)=>part("pack","q"+q.id,-95-i*42,0,{z:34,w:32,d:30,h:24,m:q.wait>=3?"bad":"sun",text:String(q.wait)}));
         return {B:[bl,...ps,pl,d],L:[under(bl,S.q.length?`대기 ${S.q.length}개`:"대기 줄 비어 있음",{tone:S.q.length>3?"bad":"mute"}),above(pl,`사용 ${S.active.length}/4`,{tone:S.active.length===4?"sun":"ok"}),under(d,"DB")],W:[{...link(pl,d),flow:S.active.length?go2(1.2,"green",Math.min(3,S.active.length)):null}]};
       }},
      {n:"어디에 둘까",k:"직접 해보기",h:"앱 안에 둘까, 중간에 둘까?",legend:EX,
       b:`<p>풀은 앱 안에 두거나 <b>PgBouncer</b> 같은 중간 도구로 세워요. DB 연결 수를 비교해 보세요.</p>`,
       c:S=>ctl(picks("풀 위치","loc",["앱 안에만","중간 풀러"],S.loc))+`<p>${S.loc?"앱 3대가 풀러에 모이고, 풀러가 DB엔 <b>적은 연결(15개)</b>만 유지해요.":"앱마다 풀을 15개씩 열어 DB에 <b>45개</b>가 직접 붙어요. 소규모엔 단순해요."}</p>`,
       r:`중간 풀러의 설정은 도구마다 달라요. 단계가 하나 느니 장애 대비도 챙겨요.`,
       scene:S=>{
         const sv=seq(3,i=>part("server","sv"+i,-255,(i-1)*130,{w:68,d:58,h:74,n:3,m:"acc"})), d=part("db","db",230,0,{st:S.loc?"ok":"busy"});
         if(S.loc){
           const mid=part("dbops3Pool","mid",-15,0,{cap:6,used:4,m:"sun",icon:"split"});
           return {B:[...sv,mid,d],L:[under(sv[2],"앱 서버 3대"),above(mid,"중간 풀러 (개념)",{tone:"sun"}),under(d,"DB 연결 15개",{tone:"ok"})],W:[...sv.map(s=>({...link(s,mid,{at:-135}),flow:go2(1.4,"sun",1)})),{...link(mid,d),flow:go2(1.2,"green",2)}]};
         }
         return {B:[...sv,d],L:[under(sv[2],"각자 풀 15개"),under(d,"DB 연결 45개",{tone:"bad"})],W:sv.map(s=>({...link(s,d,{at:10}),flow:go2(1.4,"sun",2)}))};
       }},
      {n:"잠깐 빌리기",k:"개념",h:"트랜잭션이 끝나면 바로 돌려줘요",legend:EX,
       b:`<p>앱은 DB에 한 번 묻고 결과를 계산하는 동안 연결을 가만히 쥐고 있곤 해요. 중간 풀러는 <b>트랜잭션이 도는 짧은 순간</b>에만 실제 DB 연결을 빌려줄 수 있어요.</p><p>트랜잭션이 끝나면 곧바로 다른 요청이 그 연결을 이어 써요. 대신 연결에 매달린 임시 표 같은 기능은 주의해야 해요.</p>`,
       r:`이 방식을 흔히 트랜잭션 풀링이라고 불러요. 지원 범위는 도구와 버전에 따라 달라요.`,
       scene:()=>{
         const ps=seq(3,i=>part("person","u"+i,-245,(i-1)*120,{h:52,m:["sun","acc","violet"][i]})), pl=part("dbops3Pool","pl",-15,0,{cap:4,used:2,m:"teal"}), d=part("db","db",220,0);
         return {B:[...ps,pl,d],L:[under(ps[2],"앱 요청 여럿"),above(pl,"트랜잭션 끝 → 바로 반납",{tone:"sun"}),under(d,"적은 DB 연결로 처리")],W:[...ps.map((p,i)=>({...link(p,pl,{at:-130}),flow:go2(1.4+i*.3,"sun",1)})),{...link(pl,d),flow:go2(1,"green",2)}]};
       }},
      {n:"서버가 늘면",k:"직접 해보기",h:"서버 수 × 풀 크기만큼 열려요",legend:EX,
       b:`<p>앱 서버가 늘면 각 풀도 곱해져 <b>DB 한도(200개)</b>를 넘기 쉬워요.</p>`,
       c:S=>{ const tot=S.apps*S.per; return ctl(range("앱 서버 수","apps",S.apps,2,20,2,S.apps+"대","2대","20대")+range("서버당 풀 크기","per",S.per,5,30,5,S.per+"개","5개","30개"))+`<p>${S.apps} × ${S.per} = <b>${tot}개</b>. ${tot>200?`<b>한도를 ${tot-200}개 넘겨</b> DB가 막혀요!`:tot>160?"한도에 가까워요. 풀을 줄이거나 풀러를 써요.":"한도 안에 안전해요."}</p>`; },
       r:`늘리기 전 ‘최대 서버 수 × 풀 크기’가 한도 안인지 곱해 봐요.`,
       scene:S=>{
         const tot=S.apps*S.per, nShow=Math.min(10,S.apps), sv=seq(nShow,i=>part("server","s"+i,-260+(i%5)*66,-56+Math.floor(i/5)*112,{w:50,d:44,h:54,n:2,m:"acc",st:tot>200?"busy":"ok"}));
         const d=part("db","db",220,-50,{st:tot>200?"bad":tot>160?"busy":"ok"}), b=part("bar","cnt",220,105,{w:72,d:62,h:Math.max(10,Math.min(165,tot/2.2)),m:tot>200?"bad":tot>160?"sun":"green",grow:1});
         return {B:[...sv,d,b],L:[{id:"al",x:-128,y:-90,z:54,dy:-30,text:`앱 ${S.apps}대 × ${S.per}개`,tone:"sun"},above(d,tot>200?"한도 초과!":"DB 한도 200",{tone:tot>200?"bad":"ok"}),under(b,`총 ${tot}개`,{tone:tot>200?"bad":"mute"})],W:[{p:[[54,0,2],[166,-45,2]],tone:tot>200?"cut":"road",flow:tot>200?null:go2(1.4,"sun",2)}],V:[[220,105,175]]};
       }},
      {n:"연결 누수",k:"직접 해보기",h:"안 돌려주면 풀이 말라요",legend:EX,
       b:`<p>풀은 6칸이에요. 반납이 빠진 코드가 있으면 요청마다 자리가 사라져요. 직접 눌러 보세요.</p>`,
       c:S=>ctl(picks("코드 상태","leak",LEAK.map(l=>l[0]),S.leak)+GAP+`<div class="picks"><button type="button" data-act="tryL">${S.leak===1?"오류 요청 실행":"요청 1회 실행"}</button><button type="button" data-act="resetL">초기화</button></div>`)+`<p>${S.usedL>=6?"<b>6칸이 모두 새어 나가</b> 다음 요청이 영영 기다려요!":S.leak===0&&S.calls?`요청 ${S.calls}회 실행했어요. 꼭 돌려줘서 풀이 마르지 않아요.`:LEAK[S.leak][1]}</p>`,
       r:`오래 반납되지 않은 연결을 알리는 누수 감지 설정을 켜 두면 빨리 찾아요.`,
       scene:S=>{
         const full=S.usedL>=6, a=part("laptop","app",-250,0,{w:96,d:72,h:74,ui:full?"err":"web"}), pl=part("dbops3Pool","pl",-10,0,{cap:6,used:S.usedL,st:full?"bad":S.usedL>=4?"busy":"ok"}), d=part("db","db",225,0,{st:full?"busy":"ok"});
         return {B:[a,pl,d],L:[under(a,full?"연결 못 빌림!":"앱"),above(pl,full?"풀이 말랐어요 (6/6)":"사용 중 "+S.usedL+" / 6",{tone:full?"bad":S.usedL>=4?"sun":"ok"}),under(d,"DB")],W:[{...link(a,pl),tone:full?"cut":"road",flow:full?null:go2(1.3,"sun")},{...link(pl,d),flow:go2(2,"acc",1)}]};
       }}
    ]
  };
})();

/* ───────── 3. 백업 종류 ───────── */
const BACKUPKINDS=(()=>{
  const GBS=[1,10,50,100,300,500];
  const fmtT=sec=>sec<60?`${Math.round(sec)}초`:sec<3600?`${Math.round(sec/60)}분`:`${(sec/3600).toFixed(1)}시간`;
  // 논리: 내보내기 50MB/s, 복원(SQL+인덱스) 15MB/s. 물리: 복사·복원 250MB/s (예시)
  const logOut=g=>g*1000/50, logIn=g=>g*1000/15, phyT=g=>g*1000/250;
  const DAYS=[7,14,30,60,90,180,365];
  const retGB=S=>{ const weeks=DAYS[S.di]/7, raw=weeks*130; return S.comp?raw*.4:raw; };
  const CHECKS=[
    ["별도 서버 복원","파일이 깨졌거나 암호 키가 안 맞는 문제를 미리 잡아요."],
    ["건수·표 확인","빠진 표나 최근 데이터가 비어 있지 않은지 대조해요."],
    ["복원 시간 측정","실제 장애 때 몇 분 안에 살릴 수 있는지 숫자로 알아요."]
  ];
  return {
    id:"backup-kinds",title:"백업 종류",sub:"백업 방식에 따라 크기, 걸리는 시간, 복구 속도가 크게 달라요.",legend:SIM,
    key:"논리 백업 물리 백업 전체 백업 증분 백업 3-2-1 규칙 보관 비용 복원 훈련",
    init:()=>({step:0,gi:2,inc:1,chg:6,where:2,fail:0,di:2,comp:1,c0:1,c1:0,c2:0}),
    acts:{c0:S=>{ S.c0=S.c0?0:1; }, c1:S=>{ S.c1=S.c1?0:1; }, c2:S=>{ S.c2=S.c2?0:1; }},
    goals:[["논리 백업과 복원 시간",0],["물리 백업의 속도",1],["전체 백업과 증분 백업",3],["다른 곳에 나눠 두기",4],["보관 비용과 복원 훈련",5]],
    hud:S=>{
      const s=S.step, g=GBS[S.gi];
      if(s===0) return [["DB 크기",g+"GB",0],["내보내기(예시)",fmtT(logOut(g)),0],["복원(예시)",fmtT(logIn(g)),1]];
      if(s===1) return [["논리 복원",fmtT(logIn(g)),0],["물리 복원",fmtT(phyT(g)),1]];
      if(s===2) return [["작은 DB·이사","논리 백업",0],["큰 DB·빠른 복구","물리 백업",1]];
      if(s===3){ const tot=S.inc?200+6*(200*S.chg/100):1400; return [["7일 저장 크기",num(tot)+"GB",1],["복원 때 읽는 파일",S.inc?"7개 차례로":"1개만",0]]; }
      if(s===4){ const safe=S.fail===0?S.where>=1:S.where===2; return [["사고",S.fail?"서버실 정전·화재":"디스크 고장",0],["백업 생존",safe?"안전해요":"함께 손실!",1]]; }
      if(s===5){ const gb=retGB(S); return [["보관 기간",DAYS[S.di]+"일",0],["저장 용량",num(gb)+"GB",1],["월 예시 비용",num(gb*30)+"원",0]]; }
      const n=S.c0+S.c1+S.c2; return [["완료한 점검",n+" / 3",1],["복구 자신감",n===3?"충분해요":n?"부족해요":"확인 안 됨",1]];
    },
    steps:[
      {n:"논리 백업",k:"직접 해보기",h:"데이터를 SQL 글로 내보내요",legend:"내보내기 50MB/s, 복원 15MB/s 예시 속도예요.",
       b:`<p><b>논리 백업</b>은 표 구조와 행을 SQL 문장이나 파일로 뽑아내요. 옮기기 쉽지만, 복원할 때 문장을 다시 실행해 오래 걸려요.</p>`,
       c:S=>{ const g=GBS[S.gi]; return ctl(range("데이터베이스 크기","gi",S.gi,0,5,1,g+"GB","1GB","500GB"))+`<p>내보내기 약 <b>${fmtT(logOut(g))}</b>, 복원 약 <b>${fmtT(logIn(g))}</b>예요. ${g<=10?"작은 DB에서는 간편하고 빠릅니다.":"커질수록 복원 시간이 급격히 길어져요."}</p>`; },
       r:`pg_dump, mysqldump가 대표적이에요. 다른 버전이나 다른 환경으로 표를 옮길 때 아주 유용해요.`,
       scene:S=>{
         const g=GBS[S.gi], d=part("db","db",-240,0), dc=part("doc","dc",-10,0,{w:54,d:22,h:68,m:"white"}), tp=part("dbops3Tape","tp",215,0,{kind:"full",m:"sun",text:"SQL",fs:15});
         return {B:[d,dc,tp],L:[under(d,g+"GB DB"),above(dc,"SQL 문장 변환",{tone:"sun"}),under(tp,"복원 약 "+fmtT(logIn(g)),{tone:g>=100?"bad":"ok"})],W:[{...link(d,dc),flow:go2(1.4,"sun",2)},{...link(dc,tp),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"물리 백업",k:"직접 해보기",h:"데이터 파일을 통째로 복사해요",legend:"물리 복사 250MB/s 예시 속도예요.",
       b:`<p><b>물리 백업</b>은 DB가 디스크에 쌓아 둔 데이터 파일을 그대로 복사해요. 복원도 파일을 복사하면 되어 큰 DB에서 빨라요.</p>`,
       c:S=>{ const g=GBS[S.gi]; return ctl(range("데이터베이스 크기","gi",S.gi,0,5,1,g+"GB","1GB","500GB"))+`<p>논리 복원 <b>${fmtT(logIn(g))}</b> vs 물리 복원 <b>${fmtT(phyT(g))}</b>. 같은 <b>${g}GB</b>라도 파일째 복사하는 쪽이 훨씬 빨라요.</p>`; },
       r:`물리 백업은 보통 같은 DB 엔진과 비슷한 버전에서 복원해요. 시점 복구의 바탕으로도 주로 쓰여요.`,
       scene:S=>{
         const g=GBS[S.gi], lH=Math.max(12,Math.min(195,logIn(g)/180)), pH=Math.max(8,Math.min(195,phyT(g)/180));
         const d=part("db","db",-230,0,{m:"teal"}), b1=part("bar","bl",15,0,{w:74,d:74,h:lH,m:"sun",grow:1}), b2=part("bar","bp",195,0,{w:74,d:74,h:pH,m:"teal",grow:1});
         return {B:[d,b1,b2],L:[under(d,g+"GB"),above(b1,"논리 "+fmtT(logIn(g)),{tone:"sun"}),under(b2,"물리 "+fmtT(phyT(g)),{tone:"ok"})],W:[{...link(d,b1),flow:go2(1.5,"teal")}],V:[[15,0,205]]};
       }},
      {n:"둘을 견주기",k:"개념",h:"상황에 따라 골라 쓰거나 함께 써요",legend:EX,
       b:`<table class="calc"><tr><th></th><th>논리 백업</th><th>물리 백업</th></tr><tr><td><b>방식</b></td><td>SQL·표 내보내기</td><td>데이터 파일 복사</td></tr><tr><td><b>복원 속도</b></td><td>크면 느려요</td><td>커도 빨라요</td></tr><tr><td><b>일부 표 복구</b></td><td>쉬워요</td><td>보통 전체 복원</td></tr><tr><td><b>버전 이동</b></td><td>자유로운 편</td><td>비슷한 버전 필요</td></tr></table><p>큰 서비스는 물리 백업으로 빠른 복구를 준비하고, 필요한 표만 논리 백업으로 따로 챙기기도 해요.</p>`,
       scene:()=>{
         const d1=part("db","d1",-200,40,{w:76,d:76,h:64,m:"sun"}), dc=part("doc","dc",-200,-95,{w:48,d:20,h:60}), d2=part("db","d2",170,40,{w:110,d:110,h:104,m:"teal"}), tp=part("dbops3Tape","tp",170,-110,{kind:"full",m:"teal",text:"FILE"});
         return {B:[dc,d1,tp,d2],L:[under(d1,"논리 (작은 DB·이사)"),under(d2,"물리 (큰 DB·빠른 복구)")],W:[{...link(d1,dc),arrow:1},{...link(d2,tp),arrow:1}]};
       }},
      {n:"전체와 증분",k:"직접 해보기",h:"바뀐 만큼만 쌓아 아껴요",legend:SIM,
       b:`<p>200GB DB를 7일간 백업해요. 매일 통째(<b>전체</b>)와 바뀐 부분만(<b>증분</b>)을 비교해 보세요.</p>`,
       c:S=>{ const tot=S.inc?200+6*(200*S.chg/100):1400; return ctl(picks("방식","inc",["매일 전체","전체 + 증분"],S.inc)+range("하루 변경률","chg",S.chg,2,20,2,S.chg+"%","2%","20%"))+`<p>7일 총 <b>${num(tot)}GB</b>. ${S.inc?`매일 전체보다 <b>${num(1400-tot)}GB</b> 아껴요. 복원은 7개를 차례로 합쳐요.`:"복원은 1개면 되지만 저장 공간이 크게 들어요."}</p>`; },
       r:`증분 사슬이 길면 복원이 느려져 보통 주 1회처럼 주기적으로 전체를 떠요.`,
       scene:S=>{
         const days=seq(7,i=>{ const isFull=!S.inc||i===0, h=isFull?82:Math.max(24,20+S.chg*2.4); return part("dbops3Tape","d"+i,-270+i*90,0,{w:64,d:50,h,kind:isFull?"full":"inc",text:isFull?"전체":"증"+i,fs:12}); });
         return {B:days,L:[under(days[0],"1일차 전체"),above(days[6],S.inc?`7일 합 ${num(200+6*200*S.chg/100)}GB`:"7일 합 1,400GB",{tone:S.inc?"ok":"sun"})],V:[[-270,0,100],[270,0,100]]};
       }},
      {n:"다른 곳에 두기",k:"직접 해보기",h:"같은 서버에만 두면 함께 잃어요",legend:EX,
       b:`<p>보관 위치와 사고를 골라 보세요. 사고에도 살아남아야 진짜 백업이에요.</p>`,
       c:S=>{ const safe=S.fail===0?S.where>=1:S.where===2; return ctl(picks("보관 위치","where",["같은 서버","같은 건물","다른 지역"],S.where)+picks("사고","fail",["디스크 고장","서버실 정전"],S.fail))+`<p>${safe?"<b>백업이 무사해요!</b> 새로 띄워 살릴 수 있어요.":"원본과 백업이 <b>함께 사라졌어요.</b>"}</p>`; },
       r:`‘3-2-1 규칙’은 사본 3부, 매체 2종, 외부 1부를 두는 원칙이에요.`,
       scene:S=>{
         const dead0=1, dead1=S.fail===1, srv=part("tower","t0",-210,0,{st:"bad",w:88,d:78,h:112});
         const tp=S.where===0?part("dbops3Tape","tp",-100,45,{st:"bad",text:"백업"}):S.where===1?part("dbops3Tape","tp",20,0,{st:dead1?"bad":"ok",text:"백업"}):part("dbops3Tape","tp",230,0,{st:"ok",m:"green",text:"원격"});
         const mid=S.where===2?[part("globe","gl",30,-125,{w:72,d:72,h:96})]:[];
         return {B:[srv,...mid,tp],L:[under(srv,"원본 서버실 (사고)",{tone:"bad"}),above(tp,S.where===2?"다른 지역 (안전)":S.where===1?(dead1?"같은 건물 손실!":"다른 서버 (생존)"):"같은 서버 손실!",{tone:(S.fail===0?S.where>=1:S.where===2)?"ok":"bad"})],W:[{...link(srv,tp),tone:(S.fail===0?S.where>=1:S.where===2)?"road":"cut"}]};
       }},
      {n:"보관과 비용",k:"직접 해보기",h:"오래 남길수록 비싸져요",legend:"100GB DB, 주 1회 전체+증분, GB당 월 30원 예시예요.",
       b:`<p>보관 기간과 압축 여부에 따라 저장 용량과 월 비용이 얼마나 달라질까요?</p>`,
       c:S=>{ const gb=retGB(S); return ctl(range("보관 기간","di",S.di,0,6,1,DAYS[S.di]+"일","7일","1년")+picks("압축","comp",["압축 안 함","압축 (-60%)"],S.comp))+`<p>공간 약 <b>${num(gb)}GB</b>, 월 예시 <b>${num(gb*30)}원</b>. ${DAYS[S.di]>=180?"오래 남길 땐 월 1개만 남기기도 해요.":"압축만 켜도 비용과 전송이 크게 줄어요."}</p>`; },
       r:`오래된 백업은 저렴한 장기 저장소로 옮겨 비용을 줄여요.`,
       scene:S=>{
         const vals=DAYS.map((_,i)=>{ const raw=DAYS[i]/7*130; return S.comp?raw*.4:raw; }), mx=Math.max(...vals);
         const B=chart(vals,{sp:76,w:54,d:64,unit:175/mx,id:"bk",lag:25,tone:i=>i===S.di?"sun":S.comp?"teal":"acc"});
         return {B,L:[above(B[S.di],`${DAYS[S.di]}일 · ${num(vals[S.di])}GB`,{tone:"sun"})],V:[[0,0,195]]};
       }},
      {n:"복원해 보기",k:"직접 해보기",h:"복원해 보지 않은 백업은 몰라요",legend:EX,
       b:`<p>백업 파일이 매일 쌓여도 막상 장애 날 때 안 열리는 일이 흔해요. 정기 복원 훈련 항목을 하나씩 눌러 점검해 보세요.</p>`,
       c:S=>{ const n=S.c0+S.c1+S.c2; return ctl(`<div class="picks"><button type="button" data-act="c0" aria-pressed="${!!S.c0}">1. 별도 서버 복원</button><button type="button" data-act="c1" aria-pressed="${!!S.c1}">2. 건수 확인</button><button type="button" data-act="c2" aria-pressed="${!!S.c2}">3. 시간 측정</button></div>`)+`<p>${n===3?"<b>세 가지 모두 확인했어요!</b> 실제 장애가 나도 당황하지 않고 시간 안에 살릴 수 있어요.":n===0?"아직 하나도 확인하지 않았어요. 위 단추를 눌러 점검해 보세요.":!S.c0?CHECKS[0][1]:!S.c1?CHECKS[1][1]:CHECKS[2][1]}</p>`; },
       r:`실제 운영에서는 정기적으로 자동 복원 시험을 돌려 백업이 살아 있는지 확인해요.`,
       scene:S=>{
         const tp=part("dbops3Tape","tp",-250,0,{kind:"full",text:"백업"}), sv=part("server","tst",-20,0,{m:S.c0?"green":"steel",st:S.c0?"ok":"off",icon:S.c0?"check":undefined});
         const tb=part("dbops3Table","tb",210,-65,{m:S.c1?"white":"off",st:S.c1?"ok":"off",text:S.c1?"건수 OK":"미확인"}), ck=part("clock","ck",210,100,{t:S.c2?.28:0,w:66,d:66,h:78});
         return {B:[tp,sv,tb,ck],L:[under(tp,"백업 파일"),above(sv,S.c0?"별도 복원 OK":"복원 전",{tone:S.c0?"ok":"mute"}),above(tb,S.c1?"데이터 대조 OK":"건수 미확인",{tone:S.c1?"ok":"mute"}),under(ck,S.c2?"소요 시간 기록":"시간 미측정",{tone:S.c2?"ok":"mute"})],W:[{...link(tp,sv),flow:S.c0?go2(1.4,"green"):null},{...link(sv,tb,{at:95}),flow:S.c1?go2(1.4,"sun",1):null},{...link(sv,ck,{at:95})}]};
       }}
    ]
  };
})();

/* ───────── 4. 시점 복구 직접 해보기 ───────── */
const PITRDO=(()=>{
  const LOGS=[
    {t:"09:10",msg:"주문 #101 추가",rows:101,bad:0},
    {t:"10:25",msg:"주문 #102 추가",rows:102,bad:0},
    {t:"11:40",msg:"회원 주소 수정",rows:102,bad:0},
    {t:"13:05",msg:"주문 #103 추가",rows:103,bad:0},
    {t:"14:20",msg:"주문 #104 추가",rows:104,bad:0},
    {t:"14:30",msg:"주문 표 실수 삭제!",rows:0,bad:1}
  ];
  const FIND=[
    ["11:40","정상 주소 수정이에요. 주문 표는 멀쩡해요.",0],
    ["13:05","정상 주문 #103이 들어온 기록이에요.",0],
    ["14:20","사고 직전 마지막 정상 주문(#104)이에요.",0],
    ["14:30","<b>찾았어요!</b> 이때 표가 실수로 지워졌어요. 바로 앞 14:20으로 돌려요.",1],
    ["14:35","이미 표가 빈 뒤 들어온 요청이 오류를 낸 시각이에요.",0]
  ];
  const fmtM=sec=>sec<60?`${Math.round(sec)}초`:sec<3600?`${Math.round(sec/60)}분`:`${(sec/3600).toFixed(1)}시간`;
  const recT=S=>({base:S.bsz*1000/200, wal:S.hrs*4000/40});
  const ARCH=[
    ["모두 보관","14:20까지 로그가 이어져 <b>원하는 시각 그대로</b> 복구해요.",1,"14:20"],
    ["12시 로그 누락","로그가 끊겨 <b>12:00 이전(11:40)</b>까지만 갈 수 있어요.",0,"11:40"],
    ["보관 꺼짐","로그가 없어 <b>00:00 전체 백업</b>으로만 돌아가요.",0,"00:00"]
  ];
  return {
    id:"pitr",title:"시점 복구 직접 해보기",sub:"전체 백업에 변경 로그를 이어 붙여 사고 직전 시각으로 되돌려요.",legend:SIM,
    key:"시점 복구 PITR WAL 아카이브 전체 백업 로그 재생 복구 시간 별도 서버",
    init:()=>({step:0,idx:0,find:0,stop:5,bsz:200,hrs:12,arch:0,safe:1}),
    enter:S=>{ S.idx=0; },
    acts:{nextL:S=>{ if(S.idx<6) S.idx++; }, resetL:S=>{ S.idx=0; }},
    goals:[["전체 백업만으론 생기는 공백",0],["로그 한 줄씩 재생하기",1],["사고 시각 찾고 직전에 멈추기",2],["복구 시간 계산과 로그 보관",4],["별도 서버에 먼저 열어 보기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전체 백업","00:00",0],["사고 시각","14:30",0],["백업만 복원 시","14시간 30분 손실",1]];
      if(s===1){ const cur=S.idx?LOGS[S.idx-1]:{t:"00:00",rows:100}; return [["재생 시각",cur.t,1],["주문 수",cur.rows+"건",1]]; }
      if(s===2) return [["살펴보는 시각",FIND[S.find][0],0],["판정",FIND[S.find][2]?"사고 시각!":"사고 아님",1]];
      if(s===3){ const cur=S.stop?LOGS[S.stop-1]:{t:"00:00",rows:100,bad:0}; return [["멈춘 시각",cur.t,1],["복구된 주문",cur.rows+"건",1]]; }
      if(s===4){ const r=recT(S); return [["백업 복원",fmtM(r.base),0],["로그 재생",fmtM(r.wal),0],["총 복구 시간",fmtM(r.base+r.wal),1]]; }
      if(s===5) return [["복구 가능한 시각",ARCH[S.arch][3],1],["상태",ARCH[S.arch][2]?"목표 달성":"일부 손실",1]];
      return [["복구 위치",S.safe?"별도 복구 서버":"운영 서버 직접",1],["안전도",S.safe?"확인 후 반영":"되돌리기 어려움",1]];
    },
    steps:[
      {n:"공백의 문제",k:"개념",h:"어젯밤 백업만으론 오늘이 날아가요",legend:EX,
       b:`<p>매일 새벽 00:00에 전체 백업을 떠 둬도 낮 <b>14:30</b>에 사고가 나면 오늘 주문이 모두 사라져요. 그래서 백업 뒤 바뀐 기록을 모아 두었다가 원하는 시각까지 재생하는 <b>시점 복구(PITR)</b>를 써요.</p>`,
       r:`dbengine 앱에서 배운 WAL(또는 MySQL의 binlog)처럼 DB가 바뀔 때마다 남긴 로그 파일을 따로 모아 두는 게 핵심이에요.`,
       scene:()=>{
         const tp=part("dbops3Tape","tp",-250,0,{kind:"full",text:"00:00"}), gap=part("bar","gap",0,0,{w:140,d:64,h:42,m:"bad"}), ck=part("clock","ck",230,0,{t:.6,st:"bad"});
         return {B:[tp,gap,ck],L:[under(tp,"어젯밤 전체 백업"),above(gap,"14시간 30분 공백!",{tone:"bad"}),under(ck,"14:30 사고")],W:[{...link(tp,gap),tone:"cut"},{...link(gap,ck),tone:"cut"}]};
       }},
      {n:"한 줄씩 재생",k:"직접 해보기",h:"로그를 한 줄씩 이어 재생해요",legend:EX,
       b:`<p>00:00 전체 백업(주문 100건)을 깐 뒤, 보관해 둔 로그를 <b>한 줄씩</b> 다시 실행해요. 차례대로 눌러 보세요.</p>`,
       c:S=>{ const cur=S.idx?LOGS[S.idx-1]:null; return ctl(`<div class="picks"><button type="button" data-act="nextL">${S.idx<6?`다음 재생 (${LOGS[S.idx].t})`:"재생 끝"}</button><button type="button" data-act="resetL">00:00부터 다시</button></div>`)+`<p>${!cur?"00:00 전체 백업 상태예요. 주문 100건이 들어 있어요.":cur.bad?`<b>${cur.t} ${cur.msg}</b> 끝까지 재생했더니 실수까지 그대로 재현됐어요!`:`<b>${cur.t}</b> ${cur.msg} → 주문 ${cur.rows}건이 됐어요.`}</p>`; },
       r:`로그를 끝까지 다 재생하면 실수한 명령까지 똑같이 실행돼요. 그래서 멈출 시각을 정확히 골라야 해요.`,
       scene:S=>{
         const tp=part("dbops3Tape","tp",-275,-60,{w:76,d:58,h:64,text:"00:00",fs:13});
         const lgs=LOGS.map((lg,i)=>part("pack","lg"+i,-190+i*76,95,{w:58,d:44,h:28,m:i<S.idx?(lg.bad?"bad":"green"):"off",text:lg.t,fs:12}));
         const bad=S.idx===6, tb=part("dbops3Table","tb",230,-60,{st:bad?"bad":"ok",text:bad?"0건!":(S.idx?LOGS[S.idx-1].rows:100)+"건"});
         return {B:[tp,...lgs,tb],L:[above(tp,"전체 백업",{tone:"mute"}),above(tb,bad?"표가 지워졌어요!":"복구 중 표",{tone:bad?"bad":"ok"}),{id:"lgL",x:0,y:125,z:0,dy:32,text:S.idx?`${S.idx} / 6 줄 재생됨`:"로그 6줄 대기 중",tone:bad?"bad":"sun"}],W:[{...link(tp,tb),flow:S.idx&&!bad?go2(1.4,"green",2):null}]};
       }},
      {n:"사고 찾기",k:"직접 해보기",h:"로그에서 문제의 순간을 찾아요",legend:EX,
       b:`<p>주문이 사라졌다는 연락이 왔어요. 시각별 로그를 눌러 <b>사고 시각</b>을 찾아보세요.</p>`,
       c:S=>ctl(picks("로그 시각","find",FIND.map(f=>f[0]),S.find))+`<p>${FIND[S.find][1]}</p>`,
       r:`평소에 삭제 권한을 분리하고, 위험한 작업 전엔 동료와 이중 확인하는 절차를 둬요.`,
       scene:S=>{
         const mn=part("monitor","mn",-230,0,{text:FIND[S.find][0],fs:19,st:S.find>=3?"bad":"ok"});
         const ks=FIND.map((f,i)=>part("pack","fd"+i,-55+i*56,95,{w:46,d:40,h:i===S.find?40:24,m:i===S.find?(i===3?"bad":"sun"):i>=3?"bad":"acc"}));
         const tb=part("dbops3Table","tb",235,-40,{st:S.find>=3?"bad":"ok",text:S.find>=3?"비어 있음":"정상"});
         return {B:[mn,...ks,tb],L:[under(mn,"감사 로그"),above(tb,S.find===3?"바로 이 시각!":S.find===4?"이미 지워진 뒤":"표 정상",{tone:S.find>=3?"bad":"ok"})],W:[{...link(mn,tb),tone:S.find>=3?"cut":"road"}]};
       }},
      {n:"직전 시각",k:"직접 해보기",h:"사고 바로 앞 시각에서 멈춰요",legend:EX,
       b:`<p>시점 복구 목표 시각을 직접 골라 보세요. 정상 주문은 최대한 살리고, <b>14:30 실수</b>는 실행하지 않아야 해요.</p>`,
       c:S=>{ const cur=S.stop?LOGS[S.stop-1]:{t:"00:00",rows:100,bad:0}; return ctl(range("복구 멈춤 시각","stop",S.stop,0,6,1,cur.t,"00:00","14:30"))+`<p>${S.stop===5?"<b>완벽해요!</b> 14:20에 멈춰 주문 104건을 모두 살리고 14:30 사고는 피했어요.":S.stop===6?"14:30까지 재생해 <b>실수 삭제까지 다시 실행</b>했어요. 한 칸 앞으로 돌려 보세요.":`표는 멀쩡하지만 ${cur.t} 이후 들어온 주문 <b>${104-cur.rows}건</b>을 잃어요.`}</p>`; },
       r:`실제 시점 복구에서는 초 단위 시각이나 로그 위치 번호(LSN·좌표)로 멈출 지점을 정밀하게 지정해요.`,
       scene:S=>{
         const tp=part("dbops3Tape","tp",-275,-50,{w:74,d:56,h:62,text:"00:00",fs:13});
         const lgs=LOGS.map((lg,i)=>part("pack","st"+i,-190+i*76,95,{w:58,d:44,h:i+1===S.stop?38:24,m:i<S.stop?(lg.bad?"bad":"green"):"off",text:lg.t,fs:12}));
         const bad=S.stop===6, ok=S.stop===5, rows=S.stop?LOGS[S.stop-1].rows:100;
         const tb=part("dbops3Table","tb",230,-50,{st:bad?"bad":"ok",text:bad?"0건!":rows+"건"});
         return {B:[tp,...lgs,tb],L:[under(tp,"전체 백업"),above(tb,ok?"104건 모두 복구!":bad?"사고 재현됨!":`${104-rows}건 손실`,{tone:ok?"ok":bad?"bad":"sun"})],W:[{...link(tp,tb),flow:bad?null:go2(1.4,ok?"green":"sun",2)}]};
       }},
      {n:"복구 시간",k:"직접 해보기",h:"백업 크기 + 로그만큼 걸려요",legend:"백업 200MB/s, 로그 시간당 4GB·재생 40MB/s 예시예요.",
       b:`<p>전체 백업을 푼 뒤 쌓인 로그를 재생해요. 크기와 시간에 따른 복구 시간을 계산해 보세요.</p>`,
       c:S=>{ const r=recT(S); return ctl(range("전체 백업 크기","bsz",S.bsz,50,500,50,S.bsz+"GB","50GB","500GB")+range("백업 뒤 흐른 시간","hrs",S.hrs,1,24,1,S.hrs+"시간","1시간","24시간"))+`<p>백업 <b>${fmtM(r.base)}</b> + 로그 <b>${fmtM(r.wal)}</b> = 총 <b>${fmtM(r.base+r.wal)}</b>.</p>`; },
       r:`전체 백업 간격이 길면 로그 재생이 늘어요. 목표 복구 시간에 맞춰 주기를 정해요.`,
       scene:S=>{
         const r=recT(S), tp=part("dbops3Tape","tp",-230,0,{kind:"full",text:S.bsz+"GB",fs:13});
         const b1=part("bar","rb",10,0,{w:76,d:76,h:Math.max(10,Math.min(185,r.base/15)),m:"teal",grow:1}), b2=part("bar","rw",190,0,{w:76,d:76,h:Math.max(10,Math.min(185,r.wal/15)),m:"sun",grow:1});
         return {B:[tp,b1,b2],L:[under(tp,"전체 백업"),above(b1,"백업 "+fmtM(r.base),{tone:"ok"}),under(b2,"로그 "+fmtM(r.wal),{tone:"sun"})],W:[{...link(tp,b1),flow:go2(1.4,"teal")}],V:[[10,0,200]]};
       }},
      {n:"로그가 없으면",k:"직접 해보기",h:"로그가 끊기면 못 가요",legend:EX,
       b:`<p>시점 복구는 백업 뒤 로그가 <b>하나도 빠짐없이</b> 있어야 해요. 보관 상태를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("로그 보관 상태","arch",ARCH.map(a=>a[0]),S.arch))+`<p>${ARCH[S.arch][1]}</p>`,
       r:`로그 자동 보관(아카이브)이 실패해도 모르면 사고 때 복구 못 해요. 감시가 필수예요.`,
       scene:S=>{
         const tp=part("dbops3Tape","tp",-260,0,{w:76,d:58,h:64,text:"00:00",fs:13});
         const segs=["09시","12시","14시"].map((t,i)=>part("dbops3Tape","sg"+i,-115+i*112,0,{w:64,d:50,h:52,kind:"wal",text:S.arch===1&&i===1?"누락":t,fs:12,st:S.arch===2?"off":S.arch===1&&i>=1?(i===1?"bad":"off"):"ok"}));
         const d=part("db","db",245,0,{st:S.arch?"busy":"ok"});
         return {B:[tp,...segs,d],L:[under(tp,"전체 백업"),above(segs[1],S.arch===1?"12시 파일 누락!":S.arch===2?"로그 보관 꺼짐":"연속 로그 정상",{tone:S.arch?"bad":"ok"}),under(d,"가능 시각 "+ARCH[S.arch][3])],W:[link(tp,segs[0]),{...link(segs[0],segs[1]),tone:S.arch?"cut":"road"},{...link(segs[1],segs[2]),tone:S.arch?"cut":"road"},{...link(segs[2],d),tone:S.arch?"cut":"road",flow:S.arch?null:go2(1.4,"green")}]};
       }},
      {n:"따로 열기",k:"직접 해보기",h:"운영 서버에 바로 덮지 않아요",legend:EX,
       b:`<p>복구할 때 운영 서버에 바로 덮어쓸까요, <b>별도 서버에 열어</b> 먼저 확인할까요?</p>`,
       c:S=>ctl(picks("복구 방법","safe",["운영 서버 덮어쓰기","별도 서버에 확인"],S.safe))+`<p>${S.safe?"<b>안전해요!</b> 14:20 데이터를 확인한 뒤 필요한 표만 옮기거나 전환해요.":"<b>위험해요!</b> 시각을 잘못 골랐을 때 되돌릴 길이 막혀요."}</p>`,
       r:`긴장된 장애 상황엔 실수가 잦아요. 늘 별도 환경에서 검증한 뒤 반영해요.`,
       scene:S=>{
         const prod=part("db","pr",-220,-80,{st:S.safe?"ok":"bad"}), tp=part("dbops3Tape","tp",-220,105,{kind:"full",text:"백업+로그",fs:12});
         if(S.safe){
           const stg=part("server","stg",105,65,{m:"green",icon:"check"}), chk=part("laptop","chk",245,-95,{w:92,d:70,h:72,ui:"web"});
           return {B:[prod,tp,stg,chk],L:[above(prod,"운영 서버 보존",{tone:"ok"}),under(tp,"백업 파일"),under(stg,"별도 복구 서버",{tone:"ok"}),above(chk,"시각·건수 먼저 확인",{tone:"sun"})],W:[{...link(tp,stg),flow:go2(1.4,"green")},{...link(stg,chk),flow:go2(1.4,"sun",1)}]};
         }
         return {B:[prod,tp],L:[above(prod,"운영 서버 덮어씀!",{tone:"bad"}),under(tp,"되돌리기 어려움")],W:[{...link(tp,prod),tone:"cut",arrow:1}]};
       }}
    ]
  };
})();

/* ───────── 5. 서비스 멈추지 않고 표 바꾸기 ───────── */
const ONLINEDDL=(()=>{
  const ROWS=[1e5,1e6,5e6,1e7,3e7,5e7];
  const lockSec=n=>n/5e5;
  const CHG=[
    ["빈 값 열 추가",1,"보통 <b>설계도(메타데이터)</b>만 고쳐 잠금이 아주 짧아요.",10],
    ["자료형 바꾸기",0,"보통 <b>표 전체를 다시 써서</b> 큰 표는 오래 잠겨요.",90],
    ["인덱스 추가",0,"기본 방식은 쓰기를 막아요. <b>동시 생성 옵션</b>을 써요.",60],
    ["열 이름 변경",1,"잠금은 짧지만 <b>옛 이름</b>을 찾는 앱이 오류를 내요.",12]
  ];
  const RPS=50;
  // 7단계 순서 맞추기 카드 (섞인 배치): 정답 순서는 [2, 3, 1, 0] = 새 열 추가 → 앱 배포 → 옛 데이터 채우기 → 제약 추가
  const CARDS=["제약 추가","옛 데이터 채우기","새 열 추가","앱 배포"];
  const ANS=[2,3,1,0];
  const WHY_BAD=[
    "먼저 <b>새 열 추가</b>부터 해야 앱이 새 열에 쓸 수 있어요.",
    "새 열을 추가했으면 다음은 <b>앱 배포</b>로 새 요청이 새 열도 채우게 해요.",
    "앱 배포 뒤에는 <b>옛 데이터 채우기</b>로 빈칸을 마저 채워요.",
    "마지막에 <b>제약 추가</b>(NOT NULL 등)를 걸어야 오류가 안 나요."
  ];
  return {
    id:"online-ddl",title:"서비스 멈추지 않고 표 바꾸기",sub:"큰 표의 모양을 바꿀 때 서비스가 멈추지 않게 잠금을 줄여요.",legend:SIM,
    key:"온라인 DDL ALTER TABLE 잠금 대기 lock_timeout 롤링 배포 확장 축소",
    init:()=>({step:0,ri:3,ci:0,slow:8,hasSlow:1,lim:2,dep:1,ord:[]}),
    enter:S=>{ S.ord=[]; },
    acts:{
      pick0:S=>{ if(S.ord.length<4&&!S.ord.includes(0)) S.ord=[...S.ord,0]; },
      pick1:S=>{ if(S.ord.length<4&&!S.ord.includes(1)) S.ord=[...S.ord,1]; },
      pick2:S=>{ if(S.ord.length<4&&!S.ord.includes(2)) S.ord=[...S.ord,2]; },
      pick3:S=>{ if(S.ord.length<4&&!S.ord.includes(3)) S.ord=[...S.ord,3]; },
      resetOrd:S=>{ S.ord=[]; }
    },
    goals:[["표 재작성이 만드는 잠금",0],["짧은 변경과 긴 변경",1],["온라인 DDL의 원리",2],["잠금 대기와 시간 제한",3],["무중단 배포와 안전한 4단계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const n=ROWS[S.ri], t=lockSec(n); return [["표 줄 수",big(n)+"줄",0],["잠금 시간(예시)",t<1?ms(t*1000):t.toFixed(0)+"초",1]]; }
      if(s===1) return [["작업",CHG[S.ci][0],0],["잠금 길이",CHG[S.ci][1]?"아주 짧음(예시)":"길 수 있음",1]];
      if(s===2) return [["원래 표","계속 읽고 쓰기",0],["새 표","뒤에서 준비 후 교체",1]];
      if(s===3){ const blk=S.hasSlow?S.slow*RPS:0; return [["ALTER 실행","10ms",0],["막힌 요청",num(blk)+"개",1]]; }
      if(s===4){ const w=S.lim===0?12:Math.min(12,S.lim); return [["대기 제한",S.lim?S.lim+"초":"제한 없음",0],["막힌 요청",num(w*RPS)+"개",1]]; }
      if(s===5) return [["옛 버전 서버","2대 실행 중",0],["오류 여부",S.dep?"오류 없음":"오류 발생!",1]];
      const okN=S.ord.filter((v,i)=>v===ANS[i]).length;
      return [["맞춘 순서",okN+" / 4",1],["상태",S.ord.length===4&&okN===4?"안전한 순서!":"순서 고르는 중",1]];
    },
    steps:[
      {n:"표 잠금 시간",k:"직접 해보기",h:"표 전체를 고치면 그만큼 잠겨요",legend:"초당 50만 줄 복사하는 예시 속도예요.",
       b:`<p>표 구조를 바꾸는 명령(<b>DDL</b>)이 표를 통째로 다시 쓰는 방식이면, 복사하는 동안 주문이 멈출 수 있어요. 줄 수를 늘려 보세요.</p>`,
       c:S=>{ const n=ROWS[S.ri], t=lockSec(n); return ctl(range("표의 줄 수","ri",S.ri,0,5,1,big(n)+"줄","10만","5,000만"))+`<p>예시 잠금 시간은 <b>${t<1?ms(t*1000):t.toFixed(0)+"초"}</b>예요. ${t<2?"개발 환경의 작은 표에서는 순식간이라 위험을 놓치기 쉬워요.":t<20?"운영 중에 하면 사용자가 멈춤을 바로 느껴요.":"<b>서비스 전체가 멈춰</b> 오류가 쏟아져요."}</p>`; },
       r:`작은 시험 DB에서 0.2초 걸린 변경이 운영의 큰 표에서는 몇 분씩 걸릴 수 있어요.`,
       scene:S=>{
         const t=lockSec(ROWS[S.ri]), bad=t>=10, u=part("crowd","cr",-255,0,{w:130,d:106,n:9}), tb=part("dbops3Table","tb",10,0,{cols:5,addCol:1,lock:2,st:bad?"bad":"ok",text:big(ROWS[S.ri])}), ck=part("clock","ck",230,0,{t:Math.min(.95,t/105),st:bad?"bad":"ok"});
         return {B:[u,tb,ck],L:[under(u,"서비스 요청"),above(tb,bad?"표 전체 잠김!":"복사 중",{tone:bad?"bad":"sun"}),under(ck,t<1?ms(t*1000):t.toFixed(0)+"초")],W:[{...link(u,tb),tone:bad?"cut":"road",flow:bad?null:go2(1.5,"sun")}]};
       }},
      {n:"짧은 vs 긴 변경",k:"직접 해보기",h:"설계도만 고치면 순식간이에요",legend:"엔진과 버전에 따라 실제 동작은 달라요.",
       b:`<p><b>설계도(메타데이터)</b>만 고치는 작업은 잠금이 아주 짧아요. 작업마다 비교해 보세요.</p>`,
       c:S=>ctl(picks("표 변경 작업","ci",CHG.map(c=>c[0]),S.ci))+`<p>${CHG[S.ci][2]}</p>`,
       r:`최신 PostgreSQL·MySQL은 상수 기본값 열 추가도 빨라요. 다만 버전마다 달라 미리 확인해요.`,
       scene:S=>{
         const short=CHG[S.ci][1], tb=part("dbops3Table","tb",-155,0,{cols:S.ci===0?5:4,addCol:S.ci===0?1:0,lock:short?1:2,text:short?"설계도 변경":"표 재작성"}), b=part("bar","lb",165,0,{w:84,d:84,h:CHG[S.ci][3]*1.9,m:short?"green":"bad",grow:1});
         return {B:[tb,b],L:[under(tb,CHG[S.ci][0]),above(b,short?"잠금 아주 짧음":"잠금 길 수 있음",{tone:short?"ok":"bad"})],W:[{...link(tb,b),flow:go2(1.5,short?"green":"bad")}],V:[[165,0,200]]};
       }},
      {n:"온라인 DDL",k:"개념",h:"옆에 새 표를 만들며 변경을 모아요",legend:EX,
       b:`<p>큰 표를 바꿔야 할 때 서비스를 멈추지 않는 방법이 <b>온라인 DDL</b>이에요. 원래 표는 계속 열어 두고, 옆에 새 모양의 표를 천천히 만들어요.</p><p>그사이에 들어온 쓰기는 따로 모아 두었다가 따라잡으면 아주 짧은 순간만 잠그고 두 표를 바꿔치기해요.</p>`,
       r:`엔진 내장 온라인 DDL 기능이나 그림자 표 복사 도구를 써요. 복사하는 동안 디스크 공간과 I/O 여유가 필요해요.`,
       scene:()=>{
         const u=part("crowd","cr",-265,0,{w:124,d:102,n:9}), t1=part("dbops3Table","t1",-25,-85,{cols:4,text:"원래 표"}), t2=part("dbops3Table","t2",-25,100,{cols:5,addCol:1,m:"green",text:"새 표"}), dc=part("doc","dl",225,10,{w:52,d:22,h:66,m:"sun"});
         return {B:[u,t1,t2,dc],L:[under(u,"서비스 계속"),above(t1,"읽기·쓰기 유지",{tone:"ok"}),under(t2,"뒤에서 복사·준비",{tone:"ok"}),above(dc,"변경 모아 반영",{tone:"sun"})],W:[{...link(u,t1,{at:-155}),flow:go2(1.2,"green",3)},{...link(t1,dc,{at:110}),flow:go2(1.4,"sun",2)},{...link(dc,t2,{at:110,back:0}),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"줄줄이 막힘",k:"직접 해보기",h:"짧은 변경도 줄 뒤에 서면 위험해요",legend:SIM,
       b:`<p>0.01초 변경도 잠깐 단독 잠금이 필요해요. 먼저 돌던 <b>느린 조회</b>가 있으면 뒤가 막혀요.</p>`,
       c:S=>{ const blk=S.hasSlow?S.slow*RPS:0; return ctl(picks("표 상태","hasSlow",["한가함","느린 조회 중"],S.hasSlow)+range("느린 조회 시간","slow",S.slow,2,20,2,S.slow+"초","2초","20초"))+`<p>${S.hasSlow?`ALTER가 <b>${S.slow}초</b> 기다리는 동안 뒤 요청 <b>${num(blk)}개</b>도 함께 막혀요!`:"먼저 잠근 조회가 없어 0.01초 만에 끝나요."}</p>`; },
       r:`짧은 DDL인데도 서비스 전체가 멈추는 사고의 단골 원인이에요.`,
       scene:S=>{
         const blk=S.hasSlow?S.slow*RPS:0, sq=part("doc","sq",-240,-90,{w:56,d:24,h:68,m:S.hasSlow?"sun":"off"}), tb=part("dbops3Table","tb",-25,0,{lock:S.hasSlow?2:1,st:S.hasSlow&&S.slow>=8?"bad":"ok",text:"회원 표"});
         const al=part("pack","al",-25,125,{w:64,d:44,h:32,m:S.hasSlow?"bad":"green",text:"ALTER",fs:12}), u=part("crowd","cr",220,35,{w:136,d:110,n:12,gray:S.hasSlow?Math.min(12,Math.ceil(S.slow/2)):0});
         return {B:[sq,tb,al,u],L:[above(sq,S.hasSlow?`느린 조회 (${S.slow}초)`:"느린 조회 없음",{tone:S.hasSlow?"sun":"mute"}),above(tb,S.hasSlow?"잠금 대기 중":"0.01초 완료",{tone:S.hasSlow?"bad":"ok"}),under(al,"ALTER 대기"),under(u,S.hasSlow?`뒤 요청 ${num(blk)}개 막힘!`:"막힘 없음",{tone:S.hasSlow?"bad":"ok"})],W:[{...link(sq,tb,{at:-130}),flow:S.hasSlow?go2(2,"sun",1):null},{...link(al,tb),tone:S.hasSlow?"cut":"road"},{...link(u,al,{at:105}),tone:S.hasSlow?"cut":"road"}]};
       }},
      {n:"잠금 제한",k:"직접 해보기",h:"안 되면 빨리 포기하고 다시 해요",legend:SIM,
       b:`<p>12초 느린 조회(초당 50요청) 중에 ALTER를 넣었어요. <b>잠금 대기 제한</b>을 걸어 보세요.</p>`,
       c:S=>{ const w=S.lim===0?12:Math.min(12,S.lim); return ctl(range("잠금 대기 제한","lim",S.lim,0,10,1,S.lim?S.lim+"초":"제한 없음","제한 없음","10초"))+`<p>${S.lim===0?`12초 내내 기다려 요청 <b>600개</b>가 막혔어요.`:S.lim<=2?`<b>${S.lim}초</b> 만에 물러나 피해가 최대 <b>${num(w*RPS)}개</b>로 끝나요. 잠시 뒤 재시도해요.`:`${S.lim}초 동안 <b>${num(w*RPS)}개</b>가 막혀요. 1~2초로 짧게 잡아요.`}</p>`; },
       r:`lock_timeout처럼 대기 제한을 짧게 걸고 쉬었다 재시도하는 습관이 안전해요.`,
       scene:S=>{
         const w=S.lim===0?12:Math.min(12,S.lim), ok=S.lim>0&&S.lim<=2;
         const br=part("breaker","br",-220,0,{open:S.lim?1:0}), tb=part("dbops3Table","tb",0,0,{lock:ok?1:2,st:ok?"ok":"bad",text:S.lim?S.lim+"초 제한":"제한 없음"});
         const b=part("bar","bl",220,0,{w:76,d:76,h:Math.max(12,w*15),m:ok?"green":w<=5?"sun":"bad",grow:1});
         return {B:[br,tb,b],L:[under(br,S.lim?"시간 넘으면 포기":"무한 대기"),above(tb,ok?"짧게 끊어 안전":"오래 막힘",{tone:ok?"ok":"bad"}),above(b,`막힌 요청 ${num(w*RPS)}개`,{tone:ok?"ok":"bad"})],W:[{...link(br,tb),flow:go2(1.5,ok?"green":"bad")}],V:[[220,0,195]]};
       }},
      {n:"함께 도는 앱",k:"직접 해보기",h:"옛 앱과 새 앱이 잠시 함께 돌아요",legend:EX,
       b:`<p>서버 3대를 한 대씩 새 버전으로 바꾸는 중이에요. 표에서 <b>옛 열 이름을 바로 바꿔 버리면</b> 어떻게 될까요?</p>`,
       c:S=>ctl(picks("표 바꾸는 방법","dep",["옛 열 이름 바로 바꾸기","새 열을 먼저 추가하기"],S.dep))+`<p>${S.dep?"<b>오류 없어요!</b> 옛 앱은 옛 열을, 새 앱은 새 열을 써서 배포하는 동안 둘 다 멀쩡히 돌아요.":"아직 바뀌지 않은 <b>옛 버전 서버 2대</b>가 옛 열을 찾지 못해 바로 오류를 쏟아내요!"}</p>`,
       r:`무중단 배포에서는 ‘표가 옛 버전과 새 버전 앱을 둘 다 받아 줄 수 있는가’를 먼저 따져요.`,
       scene:S=>{
         const sv=seq(3,i=>part("server","s"+i,-240,(i-1)*130,{w:70,d:60,h:76,n:3,m:i===0?"green":"navy",st:!S.dep&&i>0?"bad":"ok"}));
         const tb=part("dbops3Table","tb",165,0,{cols:S.dep?5:4,addCol:S.dep?1:0,text:S.dep?"옛열 + 새열":"새열만"});
         return {B:[...sv,tb],L:[above(sv[0],"새 버전 앱",{tone:"ok"}),under(sv[2],S.dep?"옛 버전도 정상":"옛 버전 2대 오류!",{tone:S.dep?"ok":"bad"}),above(tb,S.dep?"둘 다 호환":"옛 열 사라짐",{tone:S.dep?"ok":"bad"})],W:sv.map((s,i)=>({...link(s,tb,{at:-30}),tone:!S.dep&&i>0?"cut":"road",flow:!S.dep&&i>0?null:go2(1.3,i===0?"green":"sun")}))};
       }},
      {n:"안전한 4단계",k:"직접 해보기",h:"확장하고, 옮기고, 마지막에 줄여요",legend:EX,
       b:`<p>새 필수 열을 서비스 멈춤 없이 추가해 봐요. 아래 4단계를 <b>안전한 순서대로</b> 하나씩 눌러 맞춰 보세요.</p>`,
       c:S=>{
         const n=S.ord.length, badAt=S.ord.findIndex((v,i)=>v!==ANS[i]), doneOk=n===4&&badAt<0;
         return ctl(`<div class="picks">${CARDS.map((t,i)=>`<button type="button" data-act="pick${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}<button type="button" data-act="resetOrd">다시</button></div>`)+`<p>${!n?"순서를 눌러 보세요: ( ) → ( ) → ( ) → ( )":badAt>=0?`${badAt+1}번째가 어긋났어요. ${WHY_BAD[badAt]}`:doneOk?"<b>완벽해요!</b> 새 열 추가 → 앱 배포 → 옛 데이터 채우기 → 제약 추가. 한 번도 안 멈춰요.":`지금까지: <b>${S.ord.map(i=>CARDS[i]).join(" → ")}</b>. 다음 단계를 골라 보세요.`}</p>`;
       },
       r:`이 흐름을 확장-축소(Expand & Contract) 패턴이라고 해요. 옛 열 삭제도 앱이 완전히 바뀐 마지막에 해요.`,
       scene:S=>{
         const badAt=S.ord.findIndex((v,i)=>v!==ANS[i]);
         const stg=[
           part("dbops3Table","st0",-270,0,{w:102,d:74,h:48,cols:5,addCol:1,text:"열 추가"}),
           part("server","st1",-90,0,{w:68,d:58,h:82,n:3}),
           part("pack","st2",90,0,{w:58,d:50,h:42,text:"채움",fs:13}),
           part("safe","st3",270,0,{w:66,d:56,h:66,icon:"lock"})
         ].map((b,i)=>{
           const picked=i<S.ord.length, good=picked&&S.ord[i]===ANS[i], bad=picked&&S.ord[i]!==ANS[i];
           return {...b,m:good?"green":bad?"bad":"steel",st:picked?(good?"ok":"bad"):"off"};
         });
         const names=seq(4,i=>i<S.ord.length?`${i+1}. ${CARDS[S.ord[i]]}`:`${i+1}단계 ?`);
         return {B:stg,L:stg.map((b,i)=>under(b,names[i],{tone:i<S.ord.length?(S.ord[i]===ANS[i]?"ok":"bad"):"mute"})),W:seq(3,i=>({...link(stg[i],stg[i+1]),tone:badAt>=0&&i>=badAt?"cut":"road",flow:i<S.ord.length-1&&badAt<0?go2(1.4,"green",1):null}))};
       }}
    ]
  };
})();
