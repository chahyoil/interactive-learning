"use strict";
/* ═════════ 4장 고장을 견디며 일하기 ═════════ */

/* ───────── 4장 전용 부품 (최대 3개, 이름: distsys4…) ───────── */
ART.distsys4Wall=(w,d,h,o)=>{
  const slots=o.slots||[{lv:.3,st:"ok"}], split=o.split?1:0, n=slots.length;
  let s=cube(0,0,0,w,d,h*.18,MAT.navy);
  const pad=6, gap=split?7:0, cw=(w-pad*2-gap*(n-1))/n, z0=h*.18, wh=h*.76;
  // 뒤쪽 외벽
  s+=cube(0,0,z0,w,6,wh,MAT.steel)+cube(0,0,z0,6,d,wh,MAT.steel);
  for(let i=0;i<n;i++){
    const x0=pad+i*(cw+gap), sl=slots[i], fh=Math.max(4,wh*Math.min(1,sl.lv));
    const fm=sl.st==="bad"?MAT.bad:sl.st==="busy"?MAT.sun:MAT.green;
    s+=cube(x0+2,8,z0,cw-4,d-14,fh,fm);
    if(split&&i<n-1) s+=cube(x0+cw,4,z0,gap,d-8,wh+3,MAT.navy);
  }
  // 앞쪽 유리 테두리
  s+=onF(2,z0,w-4,wh,d,"rgba(180,210,240,.22)",'class="k"')+line([[2,d,z0+wh],[w-2,d,z0+wh]],"#35445f",2);
  return s;
};
SIZE.distsys4Wall=[154,84,74];

ART.distsys4Ledger=(w,d,h,o)=>{
  const rows=o.rows||[], m=mat(o,"card");
  let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.1,w*.84,d*.8,h,"#fbfdff",'class="k"');
  s+=onF(w*.08,h*.14,w*.84,h*.72,d,"#fbfdff",'class="k"');
  const maxR=Math.min(5,Math.max(rows.length,3)), rg=h*.66/maxR;
  for(let i=0;i<maxR;i++){
    const z=h*.8-(i+1)*rg, r=rows[i];
    if(r){
      const col=r[2]==="bad"?LED.bad:r[2]==="sun"?LED.busy:r[2]==="ok"?LED.ok:"#9fb1c6";
      s+=onF(w*.13,z+rg*.2,w*.1,rg*.56,d,col)+word(r[0],"F",w*.57,d,z+rg*.48,Math.min(12,rg*.78),"#23211d",1);
    }else{
      s+=onF(w*.15,z+rg*.34,w*.62,rg*.26,d,"#dfe6ee");
    }
  }
  s+=onT(w*.14,d*.22,w*.72,d*.1,h,"var(--acc)")+onT(w*.14,d*.44,w*.56,d*.08,h,"#9fb1c6")+onT(w*.14,d*.64,w*.64,d*.08,h,"#c5d1de");
  return s;
};
SIZE.distsys4Ledger=[110,64,74];

/* ───────── 1. 살아 있나 확인하기 ───────── */
const HEARTBEAT=(()=>{
  const IVS=[.5,1,2,5,10], MK=[1,2,3,5];
  // 10박자 심장 박동 시나리오: 3박자에서 잠깐 1번 유실, 7박자부터 진짜 꺼짐
  const STREAM=[1,1,0,1,1,1,0,0,0,0];
  // 오판과 지각 모의실험: 정상 응답 평균 0.25초, 가끔 네트워크 지연(가끔 밀림이면 12%, 평온이면 2%)
  const simTO=memo((to,jit)=>{
    const r=rng(41+jit*17), N=2000, pSpike=jit?.12:.02; let fp=0;
    for(let i=0;i<N;i++){
      const d=r()<pSpike?0.6+expo(r,jit?2.4:1.1):0.15+r()*0.25;
      if(d>to) fp++;
    }
    return {fp:fp/N,det:to};
  });
  // 가십 라운드별 전파(노드 8개, 0번이 처음 알고 매 라운드 각자 무작위 2곳에 전파)
  const GOSSIP=(()=>{
    const r=rng(88), rounds=[[0]], pairs=[[]];
    let known=new Set([0]);
    for(let t=0;t<6&&known.size<8;t++){
      const next=new Set(known), talk=[];
      for(const u of known){
        const a=Math.floor(r()*8), b=(a+1+Math.floor(r()*7))%8;
        for(const v of [a,b]){ if(v!==u){ next.add(v); talk.push([u,v]); } }
      }
      known=next; rounds.push([...known]); pairs.push(talk);
    }
    return {rounds,pairs};
  })();
  const CAUSES=[
    ["서버가 정말 꺼졌어요","전원이 나가서 아무 일도 못 해요. 바로 빼고 다른 서버로 넘겨야 해요."],
    ["잠깐 멈춰 있어요","메모리 정리 때문에 5초 동안 대답을 못 했어요. 곧 살아날 텐데 빼면 헛수고가 돼요."],
    ["길만 느려졌어요","서버는 멀쩡히 일하는데 중간 길이 막혀 답이 늦게 와요. 죽은 줄 알면 두 대가 겹쳐 일할 수도 있어요."]
  ];
  const missAt=(step,k)=>{
    let streak=0, falseAt=-1, realAt=-1;
    for(let i=0;i<step;i++){
      if(STREAM[i]) streak=0;
      else{
        streak++;
        if(streak>=k){
          if(i<6&&falseAt<0) falseAt=i+1;
          if(i>=6&&realAt<0) realAt=i+1;
        }
      }
    }
    return {streak,falseAt,realAt};
  };
  return {
    id:"heartbeat",title:"살아 있나 확인하기",sub:"서버가 멈췄는지 어떻게 빨리, 틀리지 않게 알아챌까요?",legend:EX,
    key:"하트비트 심장 박동 타임아웃 오판 가십 프로토콜 장애 감지",
    init:()=>({step:0,srvN:100,iv:2,mk:1,bt:0,to:3,jit:1,cause:0,gr:0}),
    enter:S=>{ S.bt=0; S.gr=0; },
    acts:{
      hbStep:S=>{ if(S.bt>=STREAM.length) return false; S.bt++; if(S.bt>=STREAM.length) return false; },
      hbReset:S=>{ S.bt=0; },
      gNext:S=>{ S.gr=Math.min(GOSSIP.rounds.length-1,S.gr+1); },
      gReset:S=>{ S.gr=0; }
    },
    goals:[["심장 박동 주고받기",0],["주기와 메시지 양",1],["몇 번 빠지면 고장으로 볼까",2],["오판과 늦은 발견 사이",3],["느림과 죽음의 한계",4],["소문처럼 퍼뜨리기",5],["고장 발견 뒤 할 일",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["확인 방식","하트비트",0],["살아 있는 서버","3 / 3대",1]];
      if(s===1){ const iv=IVS[S.iv]; return [["확인 주기",iv+"초",0],["초당 확인 신호",num(S.srvN/iv)+"건",1]]; }
      if(s===2){ const k=MK[S.mk], m=missAt(S.bt,k); return [["판정 기준",k+"번 연속 빠짐",0],["지금 판정",m.realAt>0?"고장 확인":m.falseAt>0?"오판!":S.bt?"정상":"대기",1]]; }
      if(s===3){ const a=simTO(S.to,S.jit); return [["오판 비율",pct(a.fp),a.fp>.05?1:0],["알아채는 시간",S.to+"초",1]]; }
      if(s===4) return [["감시 서버가 보는 것","응답 없음",1],["진짜 원인",["꺼짐","잠깐 정지","길 막힘"][S.cause],0]];
      if(s===5){ const kn=GOSSIP.rounds[S.gr].length; return [["라운드",S.gr+"회",0],["소식을 아는 서버",`${kn} / 8대`,1]]; }
      return [["남은 서버","2대",1],["우회 경로","자동 전환",0]];
    },
    steps:[
      {n:"심장 박동",k:"개념",h:"주기마다 살아 있다고 알려요",
       b:`<p>멀리 있는 친구가 괜찮은지 알려면 가끔 안부를 주고받아야 해요. 서버도 정해진 때마다 “나 살아 있어요!” 하고 짧은 신호를 보내요.</p><p>이 신호를 <b>하트비트</b>(심장 박동)라고 해요. 신호가 끊기면 고장을 의심해요.</p>`,
       r:`감시 서버가 먼저 “괜찮아요?” 하고 묻는 방식과, 각 서버가 스스로 신호를 보내는 방식 둘 다 써요.`,
       scene:()=>{
         const mon=part("monitor","mon",-200,0,{data:[.45,.45,.75,.2,.9,.45,.45,.75,.2,.45],st:"ok"});
         const svs=[-1,0,1].map(i=>part("server","s"+i,170,i*145,{h:82,m:"acc",st:"ok"}));
         return {B:[mon,...svs],L:[under(mon,"감시 서버"),...svs.map((b,i)=>above(b,"서버 "+"ABC"[i],{tone:"ok"}))],W:svs.map(b=>({...link(b,mon,{at:-10}),flow:go2(1.5,"green",2)}))};
       }},
      {n:"주기 계산",k:"직접 해보기",h:"자주 물을수록 신호가 쌓여요",legend:SIM,
       b:`<p>주기가 짧을수록 빨리 알지만 확인 신호가 쏟아져요.</p>`,
       c:S=>{
         const iv=IVS[S.iv], rate=S.srvN/iv;
         return ctl(range("서버 수","srvN",S.srvN,20,500,20,S.srvN+"대","20대","500대")+picks("확인 주기","iv",IVS.map(v=>v+"초"),S.iv))+
           `<p>초당 <b>${num(rate)}건</b>이 몰려요. ${rate>300?"감시 서버가 바빠질 수 있어요.":rate<30?`가볍지만 최소 ${iv}초 뒤에 알아요.`:"부담과 속도가 적당해요."}</p>`;
       },
       r:`서버가 수천 대면 감시 서버가 먼저 막혀요. 주기를 조절하거나 서로 확인해요.`,
       scene:S=>{
         const iv=IVS[S.iv], rate=S.srvN/iv;
         const mon=part("server","mon",-210,0,{m:"navy",st:rate>300?"bad":rate>120?"busy":"ok",icon:"heart"});
         const cnt=Math.min(6,Math.max(2,Math.ceil(S.srvN/80)));
         const svs=seq(cnt,i=>part("server","s"+i,20+(i%2)*105,(Math.floor(i/2)-(Math.ceil(cnt/2)-1)/2)*115,{w:62,d:54,h:66,n:3,m:"acc"}));
         const bar=part("bar","rt",255,0,{h:Math.min(185,Math.max(8,rate/5)),m:rate>300?"bad":rate>120?"sun":"green",grow:1});
         return {B:[mon,...svs,bar],L:[under(mon,"감시 서버"),above(bar,`초당 ${num(rate)}건`,{tone:rate>300?"bad":"sun"})],W:svs.slice(0,3).map(b=>({...link(b,mon,{at:-90}),flow:go2(Math.max(.5,iv*.7),rate>300?"bad":"green",rate>200?3:1)})),V:[[255,0,190]]};
       }},
      {n:"몇 번 빠지면",k:"직접 해보기",h:"한 번 빠졌다고 죽은 건 아니에요",legend:SIM,
       b:`<p>3박자째에 신호가 <b>잠깐 1번</b> 사라지고, 7박자째에 서버가 <b>진짜 멈춰요</b>. 몇 번 연속 빠지면 고장으로 볼지 정해 보세요.</p>`,
       c:S=>{
         const k=MK[S.mk], m=missAt(S.bt,k);
         return ctl(picks("고장 판정 기준","mk",MK.map(v=>v+"번 빠짐"),S.mk)+GAP+playBtn("hbStep","신호 보내기",420)+act("hbReset","처음부터",1))+
           `<p>${!S.bt?"재생을 눌러 10박자 동안 신호가 어떻게 오는지 보세요.":m.falseAt>0?`3박자째 잠깐 빠진 걸 고장으로 <b>오판했어요!</b> 멀쩡한 서버를 빼 버렸어요.`:m.realAt>0?`잠깐의 유실은 넘기고, ${m.realAt}박자째에 <b>진짜 고장</b>을 잡아냈어요.`:S.bt>=STREAM.length?`기준이 ${k}번이라 10박자 끝까지도 고장을 못 알아챘어요.`:`지금까지 연속 ${m.streak}번 빠졌어요.`}</p>`;
       },
       scene:S=>{
         const k=MK[S.mk], m=missAt(S.bt,k), dead=S.bt>=7;
         const mon=part("monitor","mon",-230,0,{st:m.realAt>0||m.falseAt>0?"bad":"ok",data:seq(10,i=>i<S.bt?(STREAM[i]?.8:.18):.45)});
         const sv=part("server","s0",230,0,{m:"acc",st:dead?"off":S.bt===3?"busy":"ok"});
         const bars=seq(10,i=>part("bar","b"+i,-115+i*26,115,{w:18,d:28,h:i<S.bt?(STREAM[i]?44:12):8,m:i>=S.bt?"steel":STREAM[i]?"green":"bad",grow:1}));
         return {B:[mon,sv,...bars],L:[under(mon,m.falseAt>0?"오판!":m.realAt>0?"고장 확인":"감시 중",{tone:m.falseAt>0?"bad":m.realAt>0?"sun":"ok"}),above(sv,dead?"진짜 꺼짐":S.bt===3?"1번 유실":"정상",{tone:dead?"bad":S.bt===3?"sun":"ok"})],W:[{...link(sv,mon),tone:dead?"cut":"road",flow:!dead&&S.bt&&STREAM[S.bt-1]?go2(1,"green",2):null}],V:[[0,120,60]]};
       }},
      {n:"오판과 지각",k:"직접 해보기",h:"예민하면 오판, 둔하면 늦어요",legend:SIM,
       b:`<p>기다리는 시간(<b>타임아웃</b>)을 줄이면 빨리 알지만 오판이 늘어요. 2,000번 모의실험 결과예요.</p>`,
       c:S=>{
         const a=simTO(S.to,S.jit);
         return ctl(range("기다리는 시간","to",S.to,1,10,1,S.to+"초","1초","10초")+picks("네트워크","jit",["평온함","가끔 밀림"],S.jit))+
           `<p>오판 <b>${pct(a.fp)}</b>, 알아챔 <b>${S.to}초</b>. ${a.fp>.05?"오판이 잦아 멀쩡한 서버를 자꾸 빼요.":"오판은 적고, 속도와 저울질해야 해요."}</p>`;
       },
       r:`오판이 아픈 DB는 넉넉히, 웹 서버는 짧게 잡아요.`,
       scene:S=>{
         const a=simTO(S.to,S.jit);
         const ck=part("clock","ck",-210,0,{t:S.to/10,st:a.fp>.05?"bad":"ok"});
         const b1=part("bar","fp",10,0,{w:74,d:64,h:Math.max(6,a.fp*900),m:a.fp>.05?"bad":"green",grow:1});
         const b2=part("bar","dt",195,0,{w:74,d:64,h:Math.max(8,S.to*17),m:S.to>6?"sun":"acc",grow:1});
         return {B:[ck,b1,b2],L:[under(ck,`기다림 ${S.to}초`),above(b1,`오판 ${pct(a.fp)}`,{tone:a.fp>.05?"bad":"ok"}),above(b2,`알아챔 ${S.to}초`,{tone:S.to>6?"sun":""})],V:[[10,0,185]]};
       }},
      {n:"느림 vs 죽음",k:"직접 해보기",h:"느린 것과 죽은 건 구별 못 해요",
       b:`<p>감시 서버가 보는 화면은 언제나 똑같이 <b>“응답 없음”</b>이에요. 세 가지 속사정을 바꿔 보며 왼쪽 화면을 보세요.</p>`,
       c:S=>ctl(picks("실제 속사정","cause",["정말 꺼짐","잠깐 정지","길 막힘"],S.cause))+`<p><b>${CAUSES[S.cause][0]}</b> ${CAUSES[S.cause][1]}</p>`,
       r:`분산 시스템의 근본 한계예요. 네트워크 너머에서는 “아주 느림”과 “죽음”을 완벽히 갈라낼 방법이 없어요.`,
       scene:S=>{
         const mon=part("monitor","mon",-235,0,{data:[.45,.45,.45,.45,.45],st:"bad"});
         const sv=part("server","s0",215,0,{m:"acc",st:S.cause===0?"off":S.cause===1?"busy":"ok"});
         const mid=S.cause===1?[part("clock","ck",215,-125,{t:.72,w:60,d:60,h:70,st:"bad"})]:S.cause===2?[part("pack","pk",0,0,{m:"sun",text:"느림",fs:13})]:[];
         return {B:[mon,...mid,sv],L:[under(mon,"감시 서버 화면"),above(mon,"응답 없음!",{tone:"bad"}),under(sv,["전원 꺼짐","잠깐 멈춤","멀쩡히 일하는 중"][S.cause],{tone:S.cause===2?"ok":"bad"})],W:[{...link(sv,mon),tone:S.cause===2?"road":"cut",flow:S.cause===2?go2(5.5,"sun",1):null}]};
       }},
      {n:"소문 퍼뜨리기",k:"직접 해보기",h:"서로에게 소문처럼 전해요",legend:SIM,
       b:`<p>감시 서버 한 대에 맡기면 거기가 막혀요. 대신 각 서버가 무작위 이웃 둘에게 소식을 전해요. 이걸 <b>가십</b>(소문) 방식이라고 해요.</p>`,
       c:S=>{
         const kn=GOSSIP.rounds[S.gr].length, done=kn===8;
         return ctl(act("gNext",done?"모두 알아요":"한 라운드 퍼뜨리기")+act("gReset","처음부터",1))+
           `<p>${!S.gr?"서버 1만 “서버 8이 이상해”를 알아요. 버튼을 눌러 퍼지는 속도를 보세요.":done?`단 <b>${S.gr}라운드</b> 만에 8대 모두가 알게 됐어요. 서버가 1,000대로 늘어도 10라운드 안팎이면 퍼져요.`:`${S.gr}라운드 만에 <b>${kn}대</b>가 알게 됐어요. 아는 서버가 늘수록 더 빨리 퍼져요.`}</p>`;
       },
       r:`중앙 감시 서버가 없어도 고장 정보를 나눌 수 있어요. 카산드라 같은 분산 저장소가 이런 방식을 써요.`,
       scene:S=>{
         const known=new Set(GOSSIP.rounds[S.gr]), pairs=GOSSIP.pairs[S.gr];
         const pos=seq(8,i=>{ const a=i/8*Math.PI*2-Math.PI/2; return [Math.round(Math.cos(a)*235),Math.round(Math.sin(a)*145)]; });
         const svs=pos.map(([x,y],i)=>part("server","g"+i,x,y,{w:58,d:52,h:62,n:2,m:i===7?"bad":known.has(i)?"sun":"navy",st:i===7?"off":"ok"}));
         const W=pairs.map(([u,v])=>({p:[[pos[u][0],pos[u][1],30],[pos[v][0],pos[v][1],30]],tone:"sun",arrow:1,over:1}));
         return {B:svs,L:[above(svs[0],"처음 앎",{tone:"sun"}),under(svs[7],"고장 난 서버",{tone:"bad"})],W,V:[[-280,-190,0],[280,190,0]]};
       }},
      {n:"발견한 뒤",k:"개념",h:"고장을 알면 바로 길을 바꿔요",
       b:`<p>고장을 알아채는 건 첫걸음이에요. 그다음 로드 밸런서가 고장 난 서버를 길목에서 빼고, 맡고 있던 일을 남은 서버로 넘겨요.</p><p>다시 살아나도 바로 넣지 않고, <b>몇 번 연속 정상</b>일 때 천천히 돌려보내요.</p>`,
       r:`오락가락하는 서버를 바로 넣었다 빼면 전체가 흔들려요. 그래서 복귀할 때도 확인 횟수를 둬요.`,
       scene:()=>{
         const lb=part("hub","lb",-225,0,{m:"acc"}), svs=[-1,0,1].map(i=>part("server","s"+i,140,i*145,{h:82,m:"acc",st:i===0?"bad":"ok"}));
         return {B:[lb,...svs],L:[under(lb,"로드 밸런서"),above(svs[0],"일 넘겨받음",{tone:"ok"}),above(svs[1],"길목에서 제외",{tone:"bad"}),under(svs[2],"일 넘겨받음",{tone:"ok"})],W:svs.map((b,i)=>i===1?{...link(lb,b,{at:-40}),tone:"cut"}:{...link(lb,b,{at:-40}),flow:go2(1.4,"green",2)})};
       }}
    ]
  };
})();

/* ───────── 2. 다시 시도하기 ───────── */
const RETRY=(()=>{
  const BASES=[100,200,500], CAPS=[2,4,8], CLIS=[50,100,200];
  // 재시도 폭풍 모의실험: 10초 동안 초당 새 요청 60개, 서버 처리력 100개/초. 2~3초에 잠깐 20개/초로 떨어짐
  const storm=memo((mode,cli)=>{
    const cap=t=>(t===2||t===3)?20:100, out=[]; let carry=0;
    for(let t=0;t<10;t++){
      const incoming=60+(t===2?cli*.4:0), total=incoming+carry;
      const done=Math.min(total,cap(t)), fail=total-done;
      out.push({total:Math.round(total),cap:cap(t),over:total>cap(t)});
      carry=mode===0?fail*0.95:fail*0.35;
    }
    return out;
  });
  // 지터 비교: 30명이 t=0에 실패 후 0~2초 사이 10칸(0.2초씩)에 도착
  const jitterDist=memo((jit,seed)=>{
    const buckets=Array(10).fill(0), r=rng(seed);
    for(let i=0;i<30;i++){
      const b=jit?Math.floor(r()*10):9;
      buckets[b]++;
    }
    return buckets;
  });
  const TASKS=[
    ["상품 목록 읽기",1,"몇 번을 읽어도 가게 데이터가 바뀌지 않아요. <b>안심하고 다시 시도</b>해도 돼요."],
    ["내 주소 덮어쓰기",1,"“서울시 별빛로 1”로 두 번 덮어써도 결과는 똑같아요. <b>다시 시도해도 안전</b>해요."],
    ["장바구니에 1개 더하기",0,"두 번 처리되면 <b>2개가 담겨요.</b> 그냥 다시 시도하면 수량이 틀려요."],
    ["카드 10,000원 결제",0,"두 번 처리되면 <b>중복 결제 사고</b>가 나요. 다음 레슨의 ‘요청 번호표’가 꼭 필요해요."]
  ];
  return {
    id:"retry",title:"다시 시도하기",sub:"실패했을 때 무작정 다시 물으면 오히려 서버를 쓰러뜨려요.",legend:SIM,
    key:"재시도 지수 백오프 지터 타임아웃 데드라인 재시도 폭풍",
    init:()=>({step:0,rMode:0,cli:1,base:1,cap:1,jit:0,seed:11,srvDown:0,maxR:2,task:0}),
    acts:{ reseed:S=>{ S.seed+=7; } },
    goals:[["일시적 오류와 재시도",0],["재시도 폭풍 막기",1],["기다림을 두 배씩 늘리기",2],["무작위 섞기(지터)",3],["시도 횟수 한도 정하기",4],["시간 제한과 전체 기한",5],["다시 해도 되는 일 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["1차 시도","실패",0],["2차 시도","성공",1]];
      if(s===1){ const a=storm(S.rMode,CLIS[S.cli]), bads=a.filter(x=>x.over).length; return [["최대 몰림",`초당 ${Math.max(...a.map(x=>x.total))}개`,1],["막힌 시간",bads+"초",bads>3?1:0]]; }
      if(s===2){ const b=BASES[S.base], c=CAPS[S.cap]*1000, ws=seq(6,i=>Math.min(c,b*2**i)); return [["6번째 기다림",ms(ws[5]),1],["총 기다림",ms(ws.reduce((x,y)=>x+y,0)),0]]; }
      if(s===3){ const bk=jitterDist(S.jit,S.seed); return [["한 칸 최대 몰림",Math.max(...bk)+"명",1],["동시 실패","30명",0]]; }
      if(s===4){ const p=S.srvDown?0:.6, ok=1-(1-p)**(S.maxR+1); return [["최종 성공률",pct(ok),1],["최대 요청 수",(S.maxR+1)+"배",0]]; }
      if(s===5) return [["전체 기한","3.0초",0],["남은 시간 전달","데드라인",1]];
      return [["재시도 안전",TASKS[S.task][1]?"안전해요":"주의 필요",1]];
    },
    steps:[
      {n:"잠깐 실패",k:"개념",h:"잠깐의 오류는 다시 물으면 풀려요",legend:EX,
       b:`<p>네트워크가 0.1초 흔들리거나 서버가 잠깐 바빠 요청이 실패할 수 있어요. 이때 포기하지 않고 한 번 더 묻는 걸 <b>재시도</b>라고 해요.</p><p>작은 딸꾹질은 재시도만으로 사용자가 모르게 넘길 수 있어요.</p>`,
       r:`하지만 아무 때나 곧바로 다시 물으면 더 큰 고장을 불러요. 어떻게 다시 물을지가 중요해요.`,
       scene:()=>{
         const me=part("laptop","me",-235,0,{ui:"web"}), sv=part("server","s0",215,0,{m:"acc",st:"ok",icon:"check"});
         return {B:[me,sv],L:[under(me,"사용자"),above(sv,"2차 성공",{tone:"ok"}),{id:"r1",x:-45,y:-75,z:0,dy:-18,text:"1차: 실패",tone:"bad"},{id:"r2",x:15,y:65,z:0,dy:24,text:"2차: 성공",tone:"ok"}],W:[{...link(me,sv,{off:-26}),tone:"cut"},{...link(me,sv,{off:26}),flow:go2(1.4,"green",2)}]};
       }},
      {n:"재시도 폭풍",k:"직접 해보기",h:"곧바로 다시 하면 더 막혀요",
       b:`<p>초당 100개를 처리하는 서버가 2~3초에 잠깐 느려졌어요. 실패한 요청이 <b>곧바로 몰리면</b> 어떻게 될까요?</p>`,
       c:S=>{
         const a=storm(S.rMode,CLIS[S.cli]), bads=a.filter(x=>x.over).length;
         return ctl(picks("재시도 방식","rMode",["곧바로 다시","쉬었다 다시"],S.rMode)+picks("실패 손님","cli",CLIS.map(v=>v+"명"),S.cli))+
           `<p>${S.rMode===0?`회복 뒤에도 재시도가 겹쳐 <b>${bads}초</b>간 넘쳐요. 이게 <b>재시도 폭풍</b>이에요.`:`잠깐 2초만 넘치고 <b>바로 회복</b>했어요. 숨 돌릴 틈 덕분이에요.`}</p>`;
       },
       r:`고장이 끝나도 재시도 때문에 못 살아나는 사고가 잦아요.`,
       scene:S=>{
         const a=storm(S.rMode,CLIS[S.cli]), mx=Math.max(120,...a.map(x=>x.total));
         const B=chart(a.map(x=>x.total),{sp:48,w:34,d:58,unit:165/mx,id:"st",lag:20,tone:i=>a[i].over?"bad":"green"});
         return {B,L:[above(B[2],"잠깐 고장",{tone:"bad"}),above(B[7],a[7].over?"아직도 폭풍!":"회복 완료",{tone:a[7].over?"bad":"ok"})],V:[[0,0,180]]};
       }},
      {n:"두 배씩 늘리기",k:"직접 해보기",h:"기다림을 두 배씩 늘려요",
       b:`<p>실패할수록 기다림을 두 배씩 늘리는 게 <b>지수 백오프</b>예요. 너무 길어지지 않게 상한도 둬요.</p>`,
       c:S=>{
         const b=BASES[S.base], c=CAPS[S.cap]*1000, ws=seq(6,i=>Math.min(c,b*2**i));
         return ctl(picks("처음 기다림","base",BASES.map(v=>v+"ms"),S.base)+picks("최대 상한","cap",CAPS.map(v=>v+"초"),S.cap))+
           `<p>순서: <b>${ws.map(ms).join(" → ")}</b>. ${ws[5]===c?`${CAPS[S.cap]}초 상한에 닿았어요.`:"아직 상한 전이에요."}</p>`;
       },
       r:`작은 오류는 빨리 풀고, 큰 고장일수록 서버를 덜 괴롭혀요.`,
       scene:S=>{
         const b=BASES[S.base], c=CAPS[S.cap]*1000, ws=seq(6,i=>Math.min(c,b*2**i));
         const B=chart(ws,{sp:105,w:52,d:60,unit:170/Math.max(2000,c),id:"bk",lag:35,tone:i=>ws[i]===c?"sun":"acc"});
         return {B,L:B.map((x,i)=>i%2?above(x,ms(ws[i]),{dy:-36,tone:ws[i]===c?"sun":"mute"}):under(x,ms(ws[i]),{dy:66,tone:ws[i]===c?"sun":"mute"})),V:[[0,0,185]]};
       }},
      {n:"무작위 섞기",k:"직접 해보기",h:"기다림에 무작위를 섞어 흩어요",
       b:`<p>30명이 동시에 실패해 똑같이 2초 뒤에 다시 오면 <b>또 한꺼번에 부딪혀요.</b> 기다림에 무작위(<b>지터</b>)를 섞어 흩어 보세요.</p>`,
       c:S=>{
         const bk=jitterDist(S.jit,S.seed), pk=Math.max(...bk);
         return ctl(picks("기다리는 방법","jit",["모두 똑같이 2초","0~2초 무작위(지터)"],S.jit)+(S.jit?GAP+act("reseed","다시 굴려 보기",1):""))+
           `<p>${S.jit?`30명이 골고루 흩어져 가장 몰린 순간도 <b>${pk}명</b>뿐이에요. 서버가 여유롭게 받아요.`:`30명이 <b>똑같은 순간</b>에 다시 몰려와요. 백오프만으로는 동시 몰림을 못 막아요.`}</p>`;
       },
       r:`실무에서는 ‘지수 백오프 + 지터’를 거의 늘 한 쌍으로 써요.`,
       scene:S=>{
         const bk=jitterDist(S.jit,S.seed), pk=Math.max(...bk), pi=bk.indexOf(pk);
         const B=chart(bk,{sp:48,w:34,d:58,unit:5.5,id:"jt",lag:15,tone:i=>bk[i]>10?"bad":i===pi?"sun":"acc"});
         return {B,L:[above(B[pi],`최대 ${pk}명`,{tone:pk>10?"bad":"sun"}),{id:"tm",x:0,y:65,z:0,dy:28,text:"0초 ~ 2초 사이 도착 분포",tone:"mute"}],V:[[0,0,185]]};
       }},
      {n:"횟수 한도",k:"직접 해보기",h:"끝없이 매달리지 않고 멈춰요",
       b:`<p>재시도에도 <b>최대 횟수</b>를 정해요. 서버 상태마다 횟수의 효과가 달라요.</p>`,
       c:S=>{
         const p=S.srvDown?0:.6, ok=1-(1-p)**(S.maxR+1);
         return ctl(picks("서버 상태","srvDown",["불안정 (60%)","완전 고장 (0%)"],S.srvDown)+range("최대 재시도","maxR",S.maxR,0,5,1,S.maxR+"회","0회","5회"))+
           `<p>${S.srvDown?`성공률은 <b>0%</b>인데 요청만 <b>${S.maxR+1}배</b> 늘어 부담만 커져요.`:`성공률이 60%에서 <b>${pct(ok)}</b>로 올라요. ${S.maxR>=3?"3회 넘으면 효과가 작아요.":"2~3회면 크게 올라요."}`}</p>`;
       },
       r:`보통 2~3회로 제한하고, 전체 재시도 비율을 막는 ‘재시도 예산’도 써요.`,
       scene:S=>{
         const p=S.srvDown?0:.6, ok=1-(1-p)**(S.maxR+1);
         const sv=part("server","s0",-210,0,{m:"acc",st:S.srvDown?"bad":"busy"});
         const b1=part("bar","ok",20,0,{w:76,d:64,h:Math.max(6,ok*165),m:ok>.85?"green":ok>0?"sun":"bad",grow:1});
         const b2=part("bar","ld",200,0,{w:76,d:64,h:(S.maxR+1)*27,m:S.srvDown&&S.maxR>1?"bad":"acc",grow:1});
         return {B:[sv,b1,b2],L:[under(sv,S.srvDown?"완전 고장":"불안정"),above(b1,`성공 ${pct(ok)}`,{tone:ok>.85?"ok":ok?"sun":"bad"}),above(b2,`요청 ${S.maxR+1}배`,{tone:S.srvDown&&S.maxR>1?"bad":"mute"})],V:[[20,0,185]]};
       }},
      {n:"시간 제한과 기한",k:"개념",h:"한 번의 제한과 전체 기한을 나눠요",legend:EX,
       b:`<p>한 번 기다릴 최대 시간은 <b>타임아웃</b>, 사용자가 참아 줄 전체 마감은 <b>데드라인</b>이에요. A가 B를, B가 C를 부를 때 남은 기한을 함께 넘겨요.</p><p>이미 기한이 지났다면 C는 굳이 일을 시작하지 않고 바로 멈춰요.</p>`,
       r:`기한을 안 넘기면 사용자는 이미 오류 화면을 봤는데 뒤쪽 서버들은 끝까지 일하는 낭비가 생겨요.`,
       scene:()=>{
         const me=part("laptop","me",-300,0,{w:84,d:64,h:68}), a=part("server","sa",-105,0,{w:68,d:58,h:84,m:"acc"}), b=part("server","sb",95,0,{w:68,d:58,h:84,m:"acc"}), c=part("server","sc",295,0,{w:68,d:58,h:84,m:"navy"});
         return {B:[me,a,b,c],L:[under(me,"기한 3.0초"),above(a,"남은 2.8초",{tone:"ok"}),under(b,"남은 1.9초",{tone:"sun"}),above(c,"남은 0.7초",{tone:"sun"})],W:[{...link(me,a),flow:go2(1.2,"green",1)},{...link(a,b),flow:go2(1.4,"sun",1)},{...link(b,c),flow:go2(1.6,"sun",1)}]};
       }},
      {n:"해도 되는 일",k:"직접 해보기",h:"다시 해도 안전한 일만 골라요",legend:EX,
       b:`<p>요청이 서버에 닿았는데 답장만 사라졌을 수도 있어요. 그래서 <b>두 번 실행돼도 괜찮은 일</b>인지 따져야 해요.</p>`,
       c:S=>ctl(picks("어떤 요청인가요?","task",TASKS.map(t=>t[0]),S.task))+`<p>${TASKS[S.task][2]}</p>`,
       r:`두 번 해도 결과가 같은 성질을 멱등성이라고 해요. 다음 레슨에서 결제 같은 일을 안전하게 만드는 법을 배워요.`,
       scene:S=>{
         const ok=TASKS[S.task][1], me=part("laptop","me",-235,0,{w:94,d:70,h:72}), sv=part("server","s0",40,0,{m:ok?"acc":"bad",icon:ok?"check":"x"});
         const pks=ok?[part("pack","p0",240,0,{m:"green",text:"1개",fs:15})]:[part("pack","p0",230,-42,{m:"bad",text:"1번",fs:14}),part("pack","p1",230,42,{m:"bad",text:"2번!",fs:14})];
         return {B:[me,sv,...pks],L:[under(me,"2번 전송"),above(sv,ok?"재시도 안전":"중복 위험!",{tone:ok?"ok":"bad"}),under(pks[pks.length-1],ok?"결과 1번과 같음":"2번 적용됨",{tone:ok?"ok":"bad"})],W:[{...link(me,sv),flow:go2(1.1,ok?"green":"bad",2)},...pks.map(p=>link(sv,p,{at:140}))]};
       }}
    ]
  };
})();

/* ───────── 3. 두 번 해도 한 번처럼 ───────── */
const IDEMP=(()=>{
  const OPS=[
    ["잔액 = 4만",1,()=>40000,"몇 번을 덮어써도 <b>40,000원</b> 그대로예요. 처음부터 멱등해요."],
    ["잔액 - 1만",0,n=>Math.max(0,50000-n*10000),"실행할 때마다 <b>10,000원씩 줄어들어요.</b> 멱등하지 않아요."],
    ["알림 끄기",1,()=>0,"이미 꺼진 알림을 또 꺼도 <b>꺼진 상태 그대로</b>예요. 멱등해요."],
    ["좋아요 +1",0,n=>n,"실행할 때마다 <b>숫자가 계속 올라가요.</b> 멱등하지 않아요."]
  ];
  const DAYS=[1,3,7,30];
  const GUARS=[
    ["많아야 한 번","At-most-once","실패해도 다시 보내지 않아요. 중복은 없지만 <b>잃어버릴 수 있어요.</b> 실시간 온도 측정처럼 하나 빠져도 되는 일에 써요."],
    ["적어도 한 번","At-least-once","답장이 올 때까지 다시 보내요. 잃지는 않지만 <b>두 번 올 수 있어요.</b> 받는 쪽이 중복을 걸러내야 해요."],
    ["딱 한 번처럼","Effectively-once","‘적어도 한 번’ + ‘요청 번호표(멱등키)’ 조합이에요. 메시지는 두 번 올 수 있어도 <b>효과는 딱 한 번</b>만 남아요."]
  ];
  return {
    id:"idempotent",title:"두 번 해도 한 번처럼",sub:"같은 요청이 두 번 와도 결과가 한 번과 같아야 안전해요.",legend:EX,
    key:"멱등성 멱등키 중복 요청 중복 결제 적어도 한 번 많아야 한 번 딱 한 번",
    init:()=>({step:0,tries:0,useKey:0,kTries:0,op:0,opN:0,rps:500,day:0,guar:2}),
    enter:S=>{ S.tries=0; S.kTries=0; S.opN=0; },
    acts:{
      pay:S=>{ S.tries=Math.min(3,S.tries+1); },
      pReset:S=>{ S.tries=0; },
      sendReq:S=>{ S.kTries=Math.min(3,S.kTries+1); },
      kReset:S=>{ S.kTries=0; },
      runOp:S=>{ S.opN=Math.min(4,S.opN+1); },
      opReset:S=>{ S.opN=0; }
    },
    changed:(S,k)=>{ if(k==="useKey") S.kTries=0; if(k==="op") S.opN=0; },
    goals:[["답장만 사라지는 상황",0],["중복 송금 직접 재현",1],["요청 번호표로 막기",2],["처음부터 멱등한 일",3],["번호 기억 기간 계산",4],["세 가지 전달 약속",5],["결과와 번호를 함께 저장",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["은행 처리","완료됨",0],["휴대폰 화면","응답 없음",1]];
      if(s===1) return [["보낸 횟수",S.tries+"번",0],["실제 남은 돈",num(50000-S.tries*10000)+"원",1]];
      if(s===2){ const bal=S.kTries?(S.useKey?40000:50000-S.kTries*10000):50000; return [["요청 번호표",S.useKey?"켜짐 (#K-42)":"꺼짐",0],["실제 남은 돈",num(bal)+"원",1]]; }
      if(s===3){ const v=S.opN?OPS[S.op][2](S.opN):S.op<2?50000:S.op===2?1:0; return [["실행 횟수",S.opN+"번",0],["결과",S.op===2?(v?"ON":"OFF"):num(v),1]]; }
      if(s===4){ const cnt=S.rps*86400*DAYS[S.day]; return [["저장할 번호 수",big(cnt)+"개",0],["필요한 공간",bytes(cnt*100),1]]; }
      if(s===5) return [["전달 약속",GUARS[S.guar][0],1],["실제 반영",S.guar===0?"0 또는 1번":S.guar===1?"1번 이상":"딱 1번",0]];
      return [["저장 방식","한 묶음(원자적)",1]];
    },
    steps:[
      {n:"사라진 답장",k:"개념",h:"송금은 됐는데 답장만 사라져요",
       b:`<p>별빛 은행에 10,000원 송금을 눌렀는데 “응답 없음”이 떴어요. 요청이 길에서 사라졌을 수도 있지만, <b>송금은 이미 끝나고 답장만 사라졌을 수도</b> 있어요.</p><p>보내는 쪽은 둘을 구별할 수 없어요.</p>`,
       r:`그래서 네트워크 오류 뒤에 무작정 다시 보내면 위험해요. 받는 쪽에서 대비해야 해요.`,
       scene:()=>{
         const ph=part("phone","ph",-250,0,{st:"bad",icon:"clock",c:"var(--bad)"}), sv=part("server","sv",0,0,{m:"acc",st:"ok",icon:"check"}), db=part("db","db",235,0,{m:"violet",text:"-1만",fs:16});
         return {B:[ph,sv,db],L:[under(ph,"응답 없음?"),above(sv,"처리 끝! 답장 보냄",{tone:"ok"}),under(db,"이미 빠져나감",{tone:"sun"})],W:[{...link(ph,sv,{off:-18}),flow:go2(1.4,"green",1)},{...link(sv,ph,{off:18}),tone:"cut"},{...link(sv,db),flow:go2(1.2,"sun",1)}]};
       }},
      {n:"중복 송금",k:"직접 해보기",h:"답이 안 와서 한 번 더 눌렀더니",
       b:`<p>통장에 <b>50,000원</b>이 있어요. 답장이 자꾸 끊기는 상황에서 10,000원 송금을 다시 눌러 보세요.</p>`,
       c:S=>ctl(act("pay",S.tries<3?"10,000원 송금 보내기":"3번 모두 보냄")+act("pReset","처음부터",1))+
         `<p>${!S.tries?"버튼을 눌러 첫 송금을 보내 보세요.":S.tries===1?"은행은 10,000원을 보냈지만 답장이 끊겼어요. 화면만 보고 <b>한 번 더</b> 눌러 보세요.":`<b>${S.tries}번 모두 빠져나가 ${num(S.tries*10000)}원</b>이 나갔어요! 은행은 새 부탁인지 재시도인지 몰랐어요.`}</p>`,
       scene:S=>{
         const ph=part("phone","ph",-255,0,{st:S.tries?"bad":"ok",text:S.tries?"오류":"5만",fs:16}), sv=part("server","sv",-20,0,{m:"acc"}), db=part("db","db",225,0,{m:S.tries>1?"bad":"violet",text:num((50000-S.tries*10000)/10000)+"만",fs:18});
         const pks=seq(S.tries,i=>part("pack","pk"+i,110,(i-1)*52,{w:36,d:32,h:24,m:i?"bad":"sun",text:"1만",fs:12}));
         return {B:[ph,sv,...pks,db],L:[under(ph,S.tries?"답이 안 와요":"보내기 전"),above(db,`잔액 ${num(50000-S.tries*10000)}원`,{tone:S.tries>1?"bad":"ok"})],W:[{...link(ph,sv),flow:S.tries?go2(1,"bad",1):null},{...link(sv,db),flow:S.tries?go2(1.2,"sun",1):null}],V:[[110,-90,0],[110,90,0]]};
       }},
      {n:"요청 번호표",k:"직접 해보기",h:"같은 번호표는 한 번만 처리해요",
       b:`<p>요청에 고유 번호표(<b>멱등키</b>)를 붙여요. 서버는 처리한 번호를 장부에 적고, 같은 번호엔 저장한 답만 돌려줘요.</p>`,
       c:S=>ctl(picks("요청 번호표(멱등키)","useKey",["끄기","켜기 (#K-42)"],S.useKey)+GAP+`<div class="picks"><button type="button" data-act="sendReq">${S.kTries<3?"같은 송금 보내기":"3번 보냄"}</button><button type="button" data-act="kReset">처음부터</button></div>`)+
         `<p>${!S.kTries?"요청을 여러 번 보내 번호표 유무를 비교해 보세요.":S.useKey?(S.kTries===1?"처음 온 <b>#K-42</b>를 처리하고 장부에 적었어요. 잔액 40,000원.":"장부에 <b>#K-42가 이미 있어요!</b> 돈을 빼지 않고 저장한 답만 보내요."):`번호표가 없어 <b>${S.kTries}번</b> 모두 빠져나갔어요. 번호표를 켜 보세요.`}</p>`,
       r:`결제 API들은 머리말에 ‘Idempotency-Key’를 받아 중복 결제를 막아요.`,
       scene:S=>{
         const bal=S.kTries?(S.useKey?40000:50000-S.kTries*10000):50000;
         const ph=part("phone","ph",-265,0,{icon:S.useKey?"key":"mail",c:S.useKey?"var(--acc)":"var(--bad)"});
         const sv=part("server","sv",-40,0,{m:"acc",icon:S.useKey&&S.kTries>1?"check":undefined});
         const lg=part("distsys4Ledger","lg",155,-115,{rows:S.useKey&&S.kTries?[["#K-42","완료","ok"]]:[]});
         const db=part("db","db",185,95,{m:!S.useKey&&S.kTries>1?"bad":"violet",text:num(bal/10000)+"만",fs:18});
         return {B:[ph,sv,lg,db],L:[under(ph,S.useKey?"#K-42 붙임":"번호표 없음"),above(lg,S.useKey?(S.kTries?"#K-42 기록됨":"장부 비어 있음"):"장부 안 씀",{tone:S.useKey&&S.kTries?"ok":"mute"}),under(db,`잔액 ${num(bal)}원`,{tone:!S.useKey&&S.kTries>1?"bad":"ok"})],W:[{...link(ph,sv),flow:S.kTries?go2(1.1,S.useKey?"green":"bad",1):null},link(sv,lg,{at:55}),{...link(sv,db,{at:55}),flow:S.kTries&&(!S.useKey||S.kTries===1)?go2(1.2,"sun",1):null}]};
       }},
      {n:"원래 멱등한 일",k:"직접 해보기",h:"처음부터 몇 번 해도 같은 일",
       b:`<p>여러 번 실행해도 결과가 같은 성질을 <b>멱등성</b>이라고 해요. 네 가지 일을 여러 번 눌러 보세요.</p>`,
       c:S=>ctl(picks("실행할 일","op",OPS.map(o=>o[0]),S.op)+GAP+`<div class="picks"><button type="button" data-act="runOp">${S.opN<4?`실행하기 (${S.opN}번)`:"4번 실행함"}</button><button type="button" data-act="opReset">초기화</button></div>`)+
         `<p>${!S.opN?"실행하기를 두세 번 눌러 값이 바뀌는지 보세요.":OPS[S.op][3]}</p>`,
       r:`가능하면 “1만 원 빼기”보다 “상태를 완료로 바꾸기”처럼 원래 멱등하게 설계해요.`,
       scene:S=>{
         const ok=OPS[S.op][1], v=S.opN?OPS[S.op][2](S.opN):S.op<2?50000:S.op===2?1:0;
         const h=S.op<2?Math.max(12,v/50000*140):S.op===2?(v?110:14):Math.max(12,v*34);
         const sv=part("server","sv",-185,0,{m:ok?"acc":"sun"}), bar=part("bar","vl",165,0,{w:84,d:70,h,m:ok?"green":S.opN>1?"bad":"acc",grow:1});
         return {B:[sv,bar],L:[under(sv,`${S.opN}번 실행`),above(bar,S.op===2?(v?"알림 ON":"알림 OFF"):num(v),{tone:ok?"ok":S.opN>1?"bad":"sun"})],W:[{...link(sv,bar),flow:S.opN?go2(1.1,ok?"green":"bad",1):null}],V:[[165,0,170]]};
       }},
      {n:"기억 기간",k:"직접 해보기",h:"번호표를 얼마나 기억할까요?",legend:SIM,
       b:`<p>번호 하나당 <b>100바이트</b>라고 보고, 기억 기간에 따라 필요한 공간을 계산해 봐요.</p>`,
       c:S=>{
         const cnt=S.rps*86400*DAYS[S.day], sz=cnt*100;
         return ctl(range("초당 요청 수","rps",S.rps,100,2000,100,`초당 ${num(S.rps)}건`,"100건","2,000건")+picks("기억 기간","day",DAYS.map(d=>d+"일"),S.day))+
           `<p>번호 <b>${big(cnt)}개</b>, 공간 <b>${bytes(sz)}</b>. ${DAYS[S.day]>=7?"오래 두면 안전하지만 비용이 커져요.":"보통 하루~며칠만 두고 지워요."}</p>`;
       },
       r:`만료 뒤 아주 늦은 재시도가 오지 않게 요청 유효 시간도 함께 둬요.`,
       scene:S=>{
         const cnt=S.rps*86400*DAYS[S.day], sz=cnt*100;
         const lg=part("distsys4Ledger","lg",-180,0,{rows:[["#K-01","1일","ok"],["#K-02","2일","ok"],["#K-03","만료","sun"]]});
         const ck=part("clock","ck",-180,-125,{w:64,d:64,h:74,t:DAYS[S.day]/30});
         const bar=part("bar","sp",165,0,{w:86,d:70,h:Math.min(185,Math.max(10,Math.log10(sz/1e6+1)*52)),m:sz>5e10?"bad":"acc",grow:1});
         return {B:[ck,lg,bar],L:[under(lg,`${DAYS[S.day]}일 보관`),above(bar,bytes(sz),{tone:sz>5e10?"bad":"sun"})],W:[link(lg,bar)],V:[[165,0,190]]};
       }},
      {n:"전달 약속 셋",k:"직접 해보기",h:"많아야 한 번, 적어도 한 번, 딱 한 번",
       b:`<p>메시지 전달에는 세 가지 약속이 있어요. 네트워크에서 “딱 한 번만 전달”은 불가능에 가까워, <b>재시도와 멱등키</b>를 합쳐 만들어요.</p>`,
       c:S=>ctl(picks("전달 약속","guar",GUARS.map(g=>g[0]),S.guar))+`<p><b>${GUARS[S.guar][0]}</b>(${GUARS[S.guar][1]}): ${GUARS[S.guar][2]}</p>`,
       scene:S=>{
         const a=part("laptop","me",-265,0,{w:88,d:66,h:68}), b=part("server","sv",30,0,{m:"acc"});
         const lg=S.guar===2?[part("distsys4Ledger","lg",30,-135,{w:92,d:54,h:60,rows:[["#ID","중복막음","ok"]]})]:[];
         const out=S.guar===0?[part("pack","o0",240,0,{m:"off",text:"0~1",fs:14})]:S.guar===1?[part("pack","o0",230,-42,{m:"sun",text:"1",fs:15}),part("pack","o1",230,42,{m:"bad",text:"2?",fs:15})]:[part("pack","o0",240,0,{m:"green",text:"딱 1",fs:14})];
         return {B:[a,b,...lg,...out],L:[under(a,"보내는 곳"),above(b,GUARS[S.guar][0],{tone:S.guar===2?"ok":"sun"}),under(out[out.length-1],S.guar===0?"잃을 수 있음":S.guar===1?"중복 가능":"효과 딱 1번",{tone:S.guar===2?"ok":S.guar===1?"bad":"mute"})],W:[{...link(a,b),flow:go2(1.2,S.guar===0?"sun":"green",S.guar?2:1)},...out.map(o=>link(b,o,{at:135}))]};
       }},
      {n:"한 묶음 저장",k:"개념",h:"결과와 번호표를 한 묶음으로 적어요",
       b:`<p>잔액을 먼저 빼고, 그다음 번호표를 적으려다 서버가 꺼지면 어떻게 될까요? 번호표가 안 남아서 <b>다음 재시도 때 또 빠져요.</b></p><p>그래서 잔액 변경과 번호표 기록은 <b>하나의 묶음(트랜잭션)</b>으로 같이 저장해요.</p>`,
       r:`둘 다 성공하거나 둘 다 취소되게 묶어야 진짜로 중복을 막을 수 있어요.`,
       scene:()=>{
         const sv=part("server","sv",-240,0,{m:"acc"});
         const box=part("pad","tx",115,0,{w:310,d:210,h:12,m:"sun",text:"한 묶음 처리"});
         const db=part("db","db",40,-20,{z:12,w:84,d:84,h:76,m:"violet",text:"-1만",fs:15});
         const lg=part("distsys4Ledger","lg",195,20,{z:12,w:96,d:58,h:66,rows:[["#K-42","완료","ok"]]});
         return {B:[sv,box,db,lg],L:[under(sv,"은행 서버"),above(db,"잔액 변경",{tone:"ok"}),above(lg,"번호표 저장",{tone:"ok"})],W:[{...link(sv,box),flow:go2(1.4,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 4. 서킷 브레이커 ───────── */
const BREAKER=(()=>{
  const WORK=20;
  // 문턱 값 모의실험: 100건 중 평시 5% 오류(오작동 여부) vs 진짜 장애 60% 오류(차단까지 실패 수)
  const simCB=memo((thr,minN)=>{
    const run=p=>{
      const r=rng(77+Math.round(p*100)); let fail=0, trip=-1;
      for(let i=1;i<=100;i++){
        if(r()<p) fail++;
        if(i>=minN&&fail/i*100>=thr){ trip=i; break; }
      }
      return {trip,fail};
    };
    return {calm:run(.05),real:run(.6)};
  });
  const MINS=[5,10,20,40];
  const FB=[
    ["빈 오류 화면","추천 서버가 끊기자 <b>상품 페이지 전체가 오류</b>로 바뀌었어요. 손님이 그냥 나가 버려요."],
    ["캐시된 인기 상품","맞춤 추천 대신 미리 저장해 둔 <b>인기 상품 목록</b>을 보여 줘요. 손님은 고장을 거의 못 느껴요."],
    ["추천 칸만 숨기기","추천 칸만 조용히 빼고 <b>장바구니와 결제</b>는 멀쩡히 되게 해요. 핵심 기능을 지켜요."]
  ];
  return {
    id:"breaker",title:"서킷 브레이커",sub:"한 서비스가 느려질 때, 고장이 전체로 번지지 않게 끊어요.",legend:EX,
    key:"서킷 브레이커 차단기 연쇄 고장 닫힘 열림 반열림 폴백 격벽 벌크헤드",
    init:()=>({step:0,bSlow:1,ct:0,busy:2,cb:0,fails:0,last:"",thr:50,minI:1,fb:1,bh:0,rBad:1}),
    enter:S=>{ S.ct=0; S.busy=2; S.cb=0; S.fails=0; S.last=""; },
    acts:{
      casTick:S=>{
        if(S.ct>=8) return false;
        S.ct++;
        S.busy=S.bSlow?Math.min(WORK,S.busy+4):2;
        if(S.ct>=8) return false;
      },
      casReset:S=>{ S.ct=0; S.busy=2; },
      cbOk:S=>{
        if(S.cb===1){ S.last="열려 있어서 바로 거절했어요. 식히는 시간을 기다려 주세요."; return; }
        if(S.cb===2){ S.cb=0; S.fails=0; S.last="시험 요청이 성공해 다시 <b>닫힘(정상)</b>으로 돌아왔어요!"; return; }
        S.fails=0; S.last="정상 통과했어요. 실패 횟수가 0이 됐어요.";
      },
      cbFail:S=>{
        if(S.cb===1){ S.last="열려 있어서 뒤 서버를 부르지 않고 <b>바로 거절</b>했어요."; return; }
        if(S.cb===2){ S.cb=1; S.last="시험 요청이 실패해 <b>다시 열림</b>으로 끊었어요."; return; }
        S.fails++;
        if(S.fails>=3){ S.cb=1; S.last="연속 3번 실패해 차단기가 <b>열림</b>으로 내려갔어요!"; }
        else S.last=`실패가 쌓였어요 (${S.fails} / 3번).`;
      },
      cbWait:S=>{
        if(S.cb===1){ S.cb=2; S.last="식히는 시간이 지나 <b>반열림</b>이 됐어요. 시험 요청 하나를 보내 보세요."; }
        else S.last="열림 상태일 때만 식히는 시간이 지나 반열림으로 넘어가요.";
      },
      cbReset:S=>{ S.cb=0; S.fails=0; S.last=""; }
    },
    changed:(S,k)=>{ if(k==="bSlow"){ S.ct=0; S.busy=2; } },
    goals:[["연쇄 고장 보기",0],["차단기의 역할",1],["닫힘·열림·반열림 조작",2],["문턱 값과 표본 수",3],["끊긴 동안 대신할 답",4],["격벽으로 번짐 막기",5],["천천히 다시 열기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["배송 응답",S.bSlow?"4.0초 (느림)":"0.1초 (정상)",0],["주문 일꾼 사용",`${S.busy} / ${WORK}칸`,S.busy>=WORK?1:0]];
      if(s===1) return [["차단기 상태","열림 (끊김)",1],["응답 시간","1ms (빠른 실패)",0]];
      if(s===2) return [["차단기 상태",["닫힘 (정상)","열림 (끊김)","반열림 (시험)"][S.cb],1],["연속 실패",S.fails+" / 3회",0]];
      if(s===3){ const a=simCB(S.thr,MINS[S.minI]); return [["평시 오작동",a.calm.trip>0?"발생!":"없음",a.calm.trip>0?1:0],["장애 차단 시점",a.real.trip>0?a.real.trip+"건째":"차단 못 함",1]]; }
      if(s===4) return [["추천 서버","차단됨",0],["손님 화면",["오류","인기 상품","추천만 숨김"][S.fb],1]];
      if(s===5){ const ordOk=!(S.rBad&&!S.bh); return [["배치 방식",S.bh?"격벽 3방":"한 방 공용",0],["주문 서비스",ordOk?"정상":"마비!",1]]; }
      return [["복구 단계","5% → 25% → 100%",1]];
    },
    steps:[
      {n:"연쇄 고장",k:"직접 해보기",h:"느린 곳을 계속 두드리면 모두 막혀요",legend:SIM,
       b:`<p>주문 서버에는 일꾼이 <b>20명</b>뿐이에요. 뒤쪽 배송 서버가 느려지면 주문 일꾼들이 답을 기다리다 <b>모두 묶여 버려요.</b></p>`,
       c:S=>ctl(picks("배송 서버 상태","bSlow",["정상 (0.1초)","느려짐 (4초)"],S.bSlow)+GAP+playBtn("casTick","요청 흘려보내기",360)+act("casReset","처음부터",1))+
         `<p>${S.busy>=WORK?"주문 서버 일꾼 20명이 모두 묶여 <b>주문까지 멈췄어요!</b> 이런 도미노를 <b>연쇄 고장</b>이라고 해요.":S.bSlow?`지금 일꾼 ${S.busy}명이 배송 답만 기다리고 있어요. 계속 흘려보내 보세요.`:"배송이 빨라서 일꾼 2명만으로 여유롭게 돌아요."}</p>`,
       scene:S=>{
         const u=part("crowd","u",-285,0,{w:116,d:96,n:8}), a=part("server","sa",-35,0,{m:"acc",st:S.busy>=WORK?"bad":S.busy>10?"busy":"ok",load:S.busy/WORK}), b=part("server","sb",225,0,{m:"navy",st:S.bSlow?"bad":"ok"});
         const bar=part("bar","lb",-35,-125,{w:52,d:42,h:Math.max(8,S.busy/WORK*90),m:S.busy>=WORK?"bad":S.busy>10?"sun":"green",grow:1});
         return {B:[u,bar,a,b],L:[under(u,"손님"),above(bar,`일꾼 ${S.busy}/${WORK}`,{tone:S.busy>=WORK?"bad":"ok"}),under(a,"주문 서버"),under(b,S.bSlow?"4초 지연!":"배송 정상",{tone:S.bSlow?"bad":"ok"})],W:[{...link(u,a),flow:go2(S.busy>=WORK?4:1.2,S.busy>=WORK?"bad":"sun",2)},{...link(a,b),flow:go2(S.bSlow?4.2:1.1,S.bSlow?"bad":"green",2)}]};
       }},
      {n:"차단기 원리",k:"개념",h:"집의 두꺼비집처럼 위험하면 끊어요",
       b:`<p>전기가 과하게 흐르면 두꺼비집이 먼저 전원을 끊어 집을 지켜요. 소프트웨어의 <b>서킷 브레이커</b>도 똑같아요.</p><p>고장 난 서버로 가는 길을 잠시 끊고 <b>바로 거절</b>해서, 앞쪽 서버의 일꾼들이 묶이지 않게 지켜요.</p>`,
       r:`실패를 4초 기다리는 대신 0.001초 만에 끝내니, 뒤쪽이 회복할 시간도 벌어 줘요.`,
       scene:()=>{
         const a=part("server","sa",-235,0,{m:"acc",st:"ok"}), br=part("breaker","br",0,0,{open:1}), b=part("server","sb",235,0,{m:"navy",st:"bad"});
         return {B:[a,br,b],L:[under(a,"주문 서버 (지킴)"),above(br,"차단기 열림!",{tone:"bad"}),under(b,"고장 난 배송 서버")],W:[{...link(a,br),flow:go2(1.2,"sun",1)},{...link(br,b),tone:"cut"}]};
       }},
      {n:"세 가지 상태",k:"직접 해보기",h:"닫힘, 열림, 반열림을 다뤄 봐요",
       b:`<p>차단기에는 <b>닫힘</b>(정상), <b>열림</b>(끊김), <b>반열림</b>(시험 중) 세 상태가 있어요. 실패를 3번 눌러 열고, 식힌 뒤 다시 닫아 보세요.</p>`,
       c:S=>ctl(`<div class="lb">차단기 조작</div><div class="picks"><button type="button" data-act="cbFail">실패 요청</button><button type="button" data-act="cbOk">성공 요청</button><button type="button" data-act="cbWait">식히기</button><button type="button" data-act="cbReset">초기화</button></div>`)+
         `<p>${S.last||"지금은 <b>닫힘</b> 상태예요. 실패 요청을 세 번 눌러 차단기가 내려가는 걸 보세요."}</p>`,
       scene:S=>{
         const a=part("server","sa",-235,0,{m:"acc",st:"ok"}), br=part("breaker","br",0,0,{open:S.cb}), b=part("server","sb",235,0,{m:"navy",st:S.cb===1?"bad":S.cb===2?"busy":"ok"});
         const stText=["닫힘 (통과)","열림 (바로 거절)","반열림 (1건 시험)"][S.cb];
         return {B:[a,br,b],L:[under(a,"호출 서버"),above(br,stText,{tone:["ok","bad","sun"][S.cb]}),under(b,S.cb===1?"요청 안 감":S.cb===2?"회복 확인 중":"정상 응답",{tone:["ok","mute","sun"][S.cb]})],W:[{...link(a,br),flow:go2(1.2,S.cb===1?"bad":"green",1)},S.cb===1?{...link(br,b),tone:"cut"}:{...link(br,b),flow:go2(S.cb===2?2.4:1.2,S.cb===2?"sun":"green",1)}]};
       }},
      {n:"문턱 값",k:"직접 해보기",h:"실패 몇 %에서 끊을까요?",legend:SIM,
       b:`<p>실패율 문턱이 너무 낮거나 표본이 너무 적으면, 평범한 5% 오류에도 차단기가 <b>오작동</b>해요. 두 값을 조절해 보세요.</p>`,
       c:S=>{
         const m=MINS[S.minI], a=simCB(S.thr,m);
         return ctl(range("차단 실패율 문턱","thr",S.thr,10,80,10,S.thr+"%","예민(10%)","둔감(80%)")+picks("최소 확인 건수","minI",MINS.map(v=>v+"건"),S.minI))+
           `<p>${a.calm.trip>0?`평시 5% 오류인데도 ${a.calm.trip}건째에 <b>오작동</b>했어요!`:a.real.trip<0?`진짜 60% 장애인데도 문턱이 높아 <b>끊지 못했어요.</b>`:`평시엔 안 끊기고, 진짜 장애에선 <b>${a.real.trip}건째</b>에 깔끔하게 끊었어요.`}</p>`;
       },
       r:`요청이 2건 왔는데 1건 실패했다고 50%라며 끊으면 안 되니, ‘최소 확인 건수’를 함께 둬요.`,
       scene:S=>{
         const m=MINS[S.minI], a=simCB(S.thr,m), ok=!a.calm.trip&&a.real.trip>0;
         const br=part("breaker","br",-215,0,{open:a.real.trip>0?1:0});
         const b1=part("bar","c1",20,0,{w:76,d:62,h:a.calm.trip>0?130:22,m:a.calm.trip>0?"bad":"green",grow:1});
         const b2=part("bar","c2",200,0,{w:76,d:62,h:a.real.trip>0?Math.min(160,a.real.trip*3):175,m:a.real.trip>0?"acc":"bad",grow:1});
         return {B:[br,b1,b2],L:[under(br,`문턱 ${S.thr}% · ${m}건`),above(b1,a.calm.trip>0?"평시 오작동!":"평시 통과",{tone:a.calm.trip>0?"bad":"ok"}),above(b2,a.real.trip>0?`${a.real.trip}건에 차단`:"차단 실패!",{tone:ok?"ok":"bad"})],V:[[20,0,185]]};
       }},
      {n:"대신할 답",k:"직접 해보기",h:"끊긴 동안 대신 보여 줄 답을 준비해요",
       b:`<p>별빛 장터의 추천 서버 차단기가 열렸어요. 빈 오류 화면 대신 쓸 <b>대체 답(폴백)</b>을 골라 보세요.</p>`,
       c:S=>ctl(picks("대체 답 고르기","fb",FB.map(f=>f[0]),S.fb))+`<p>${FB[S.fb][1]}</p>`,
       r:`추천, 리뷰, 배너처럼 없어도 핵심 기능(결제·주문)이 돌아가는 칸에는 꼭 대체 답을 준비해요.`,
       scene:S=>{
         const me=part("laptop","me",-265,0,{ui:S.fb?"web":"err"}), br=part("breaker","br",-45,0,{open:1});
         const bad=part("server","sb",210,-115,{w:68,d:58,h:78,m:"navy",st:"bad"});
         const alt=S.fb===1?part("chip","ca",210,105,{m:"sun",icon:"star"}):part("server","so",210,105,{w:68,d:58,h:78,m:"green",st:"ok",icon:"check"});
         return {B:[me,br,bad,alt],L:[under(me,S.fb?"쇼핑 계속 가능":"화면 전체 오류!",{tone:S.fb?"ok":"bad"}),above(bad,"추천 서버 끊김",{tone:"bad"}),under(alt,S.fb===1?"캐시 인기 상품":S.fb===2?"주문 서버 정상":"대체 답 없음",{tone:S.fb?"ok":"mute"})],W:[{...link(me,br),flow:go2(1.2,S.fb?"green":"bad",1)},{...link(br,bad,{at:65}),tone:"cut"},S.fb?{...link(br,alt,{at:65}),flow:go2(1.2,"green",2)}:{...link(br,alt,{at:65}),tone:"mute"}]};
       }},
      {n:"격벽 나누기",k:"직접 해보기",h:"작은 방으로 나눠 번짐을 막아요",
       b:`<p>배 바닥을 여러 방(<b>격벽</b>)으로 나누면 한 칸이 침수돼도 배가 떠 있어요. 일꾼 24명을 나눠 보세요.</p>`,
       c:S=>ctl(picks("일꾼 배치","bh",["한 방 공용 (24명)","8명씩 3개 격벽"],S.bh)+picks("추천 서버","rBad",["모두 정상","추천 느려짐"],S.rBad))+
         `<p>${!S.rBad?"모두 정상이라 여유로워요. 추천을 느리게 해 보세요.":S.bh?"추천 칸 8명만 찼어요. <b>주문과 알림은 멀쩡히</b> 돌아가요!":"추천이 24명을 다 써서 <b>주문과 알림까지 멈췄어요.</b>"}</p>`,
       r:`벌크헤드 패턴이에요. 기능별로 스레드·연결 풀을 따로 둬요.`,
       scene:S=>{
         const slots=S.bh
           ?[{lv:.35,st:"ok"},{lv:S.rBad?1:.3,st:S.rBad?"bad":"ok"},{lv:.28,st:"ok"}]
           :[{lv:S.rBad?1:.32,st:S.rBad?"bad":"ok"}];
         const wall=part("distsys4Wall","wl",-120,0,{slots,split:S.bh});
         const svs=[["주문",0],["추천",1],["알림",2]].map(([nm,i])=>{
           const bad=S.rBad&&(i===1||!S.bh);
           return part("server","s"+i,195,(i-1)*135,{w:64,d:56,h:70,n:2,m:"acc",st:bad?"bad":"ok"});
         });
         return {B:[wall,...svs],L:[under(wall,S.bh?"격벽 3방 (8·8·8)":"한 방 공용 (24)"),...svs.map((b,i)=>above(b,["주문","추천","알림"][i]+(S.rBad&&(i===1||!S.bh)?" 막힘":" 정상"),{tone:S.rBad&&(i===1||!S.bh)?"bad":"ok"}))],W:svs.map((b,i)=>({...link(wall,b,{at:45}),flow:go2(S.rBad&&i===1?4:1.3,S.rBad&&(i===1||!S.bh)?"bad":"green",1)}))};
       }},
      {n:"천천히 열기",k:"개념",h:"살아나도 한꺼번에 열지 않아요",
       b:`<p>고장 났던 서버가 방금 켜지면 캐시도 비어 있고 아직 약해요. 이때 요청을 100% 한꺼번에 밀어 넣으면 <b>켜지자마자 또 쓰러져요.</b></p><p>반열림에서 조금씩 성공을 확인하며 <b>5% → 25% → 100%</b>로 천천히 넓혀요.</p>`,
       r:`차단기, 격벽, 그리고 천천히 늘리기(점진적 복구)를 함께 쓰면 큰 장애에서도 안전하게 돌아와요.`,
       scene:()=>{
         const br=part("breaker","br",-245,0,{open:2});
         const B=chart([5,25,100],{x:-75,y:0,sp:80,w:48,d:54,unit:1.2,id:"rm",lag:50,tone:i=>["sun","acc","green"][i]});
         const sv=part("server","sv",245,0,{m:"acc",st:"ok",icon:"check"});
         return {B:[br,...B,sv],L:[under(br,"반열림 확인"),above(B[0],"5%"),under(B[1],"25%",{dy:56}),above(B[2],"100%",{tone:"ok"}),under(sv,"안전하게 회복")],W:[link(br,B[0]),{...link(B[2],sv),flow:go2(1.4,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 5. 여럿이 함께 바꾸기 ───────── */
const TWOPC=(()=>{
  const TP_TXT=[
    ["시작","조정자가 ‘해빛 → 별빛 50,000원 송금’ 부탁을 받았어요. 다음 걸음을 눌러 보세요."],
    ["1단계: 준비 요청","조정자가 두 은행에 “50,000원 바꿀 준비 됐나요?” 하고 물어요."],
    ["1단계: 준비 완료","두 은행 모두 계좌를 잠그고 기록을 남긴 뒤 “준비 끝!” 하고 답해요."],
    ["2단계: 확정 지시","모두 찬성했어요! 조정자가 장부에 ‘확정’을 적고 “이제 확정하세요”라고 알려요."],
    ["완료","두 은행이 잔액을 확정하고 잠금을 풀어요. 어느 쪽도 어긋나지 않았어요!"]
  ];
  const AB_TXT=[
    "1단계: 조정자가 두 은행에 준비를 물어요.",
    ["모두 찬성했어요!","해빛 은행이 잔액 부족으로 거절했어요!","별빛 은행이 오류로 거절했어요!"],
    ["2단계: 모두 ‘확정’해요.","2단계: 한 곳이라도 거절했으니 둘 다 ‘취소(되돌리기)’ 해요!","2단계: 이미 준비했던 해빛 은행도 잠금을 풀고 ‘취소’ 해요!"]
  ];
  // 참가자 수별 잠금 시간 및 모두 찬성 확률 모의실험
  const simPC=memo((n,fi)=>{
    const pf=[0,.05,.1,.2][fi], ok=(1-pf)**n, r=rng(53+n*13);
    let sum=0;
    for(let t=0;t<400;t++){
      let mx=0;
      for(let i=0;i<n;i++) mx=Math.max(mx,40+expo(r,60));
      sum+=mx;
    }
    return {ok,wait:sum/400};
  });
  const SAGA_N=["항공 예약","숙소 예약","결제"];
  return {
    id:"two-phase",title:"여럿이 함께 바꾸기",sub:"서로 다른 데이터베이스 둘을 하나처럼 같이 바꾸는 법과 그 한계예요.",legend:EX,
    key:"2단계 커밋 2PC 조정자 참가자 준비 확정 롤백 사가 보상 트랜잭션",
    init:()=>({step:0,tp:0,fWho:1,ab:0,cDead:0,pCnt:3,pFi:1,sFail:2,sAt:0}),
    enter:S=>{ S.tp=0; S.ab=0; S.cDead=0; S.sAt=0; },
    acts:{
      tpNext:S=>{ S.tp=(S.tp+1)%5; },
      tpReset:S=>{ S.tp=0; },
      abNext:S=>{ S.ab=(S.ab+1)%3; },
      killCoord:S=>{ S.cDead=S.cDead?0:1; },
      sagaNext:S=>{ const mx=S.sFail===0?3:S.sFail===1?3:5; S.sAt=(S.sAt+1)%(mx+1); },
      sagaReset:S=>{ S.sAt=0; }
    },
    changed:(S,k)=>{ if(k==="fWho") S.ab=0; if(k==="sFail") S.sAt=0; },
    goals:[["한쪽만 바뀌는 사고",0],["2단계 커밋 걸음",1],["한 곳 거절 시 되돌리기",2],["조정자가 죽으면 갇힘",3],["참가자가 늘 때의 비용",4],["대안: 보상 작업(사가)",5],["두 방법 고르는 기준",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["해빛 은행","-50,000원",0],["별빛 은행","실패 (0원)",1]];
      if(s===1) return [["진행 단계",`${S.tp} / 4`,0],["상태",TP_TXT[S.tp][0],1]];
      if(s===2) return [["최종 결정",S.ab<2?"투표 중":S.fWho?"모두 취소":"모두 확정",1]];
      if(s===3) return [["조정자",S.cDead?"고장!":"살아 있음",1],["두 은행 계좌",S.cDead?"잠긴 채 대기":"진행 가능",0]];
      if(s===4){ const a=simPC(S.pCnt,S.pFi); return [["모두 찬성 확률",pct(a.ok),1],["평균 잠금 시간",ms(a.wait),0]]; }
      if(s===5) return [["방식","보상 작업(사가)",0],["지금 단계",S.sAt?`${S.sAt}걸음`:"시작 전",1]];
      return [["2단계 커밋","짧고 강한 묶음",0],["보상 작업","길고 느슨한 묶음",1]];
    },
    steps:[
      {n:"둘의 약속",k:"개념",h:"한쪽만 바뀌면 돈이 사라져요",
       b:`<p>해빛 은행에서 50,000원을 빼서 별빛 은행에 넣어요. 그런데 해빛에서 뺀 직후 별빛 은행이 멈추면 <b>50,000원이 공중으로 사라져요.</b></p><p>데이터베이스 하나 안의 묶음 처리는 <code>sql</code> 앱에서 다뤄요. 여기선 <b>서로 다른 둘</b>을 맞추는 법을 봐요.</p>`,
       r:`두 은행은 서로 다른 컴퓨터와 디스크를 쓰기 때문에, 따로따로 바꾸면 중간에 어긋날 수 있어요.`,
       scene:()=>{
         const c=part("hub","co",-225,0,{m:"acc"}), a=part("db","da",145,-120,{m:"violet",text:"-5만",fs:16}), b=part("db","db",145,120,{m:"bad",st:"bad",text:"실패",fs:15});
         return {B:[c,a,b],L:[under(c,"송금 요청"),above(a,"해빛 은행: 빠짐",{tone:"sun"}),under(b,"별빛 은행: 멈춤!",{tone:"bad"})],W:[{...link(c,a,{at:-40}),flow:go2(1.4,"sun",1)},{...link(c,b,{at:-40}),tone:"cut"}]};
       }},
      {n:"2단계 커밋",k:"직접 해보기",h:"준비 묻고, 모두 되면 확정해요",
       b:`<p><b>조정자</b>가 1단계에 “준비됐나요?” 묻고, 모두 찬성하면 2단계에 “확정!” 해요. 이걸 <b>2단계 커밋</b>(2PC)이라고 해요.</p>`,
       c:S=>ctl(`<div class="picks"><button type="button" data-act="tpNext">${S.tp<4?"다음 걸음 →":"처음부터 다시"}</button><button type="button" data-act="tpReset">처음부터</button></div>`)+
         `<p><b>${TP_TXT[S.tp][0]}:</b> ${TP_TXT[S.tp][1]}</p>`,
       r:`주례가 “서약하십니까?”(1단계) 묻고 둘 다 “예” 해야 선언(2단계)하는 것과 같아요.`,
       scene:S=>{
         const co=part("server","co",-225,0,{m:"acc",icon:S.tp>=3?"check":"crown"});
         const a=part("db","da",155,-125,{m:S.tp>=4?"green":S.tp>=2?"sun":"violet",text:S.tp>=4?"-5만":S.tp>=2?"준비":"대기",fs:15});
         const b=part("db","db",155,125,{m:S.tp>=4?"green":S.tp>=2?"sun":"violet",text:S.tp>=4?"+5만":S.tp>=2?"준비":"대기",fs:15});
         const back=S.tp===2, go=S.tp===1||S.tp===2||S.tp===3;
         const tone=S.tp>=3?"green":"sun";
         return {B:[co,a,b],L:[under(co,"조정자"),above(a,S.tp>=4?"해빛 확정":S.tp>=2?"해빛 잠금·찬성":"해빛 은행",{tone:S.tp>=4?"ok":S.tp>=2?"sun":"mute"}),under(b,S.tp>=4?"별빛 확정":S.tp>=2?"별빛 잠금·찬성":"별빛 은행",{tone:S.tp>=4?"ok":S.tp>=2?"sun":"mute"})],W:[a,b].map(x=>({...link(co,x,{at:-35,back}),flow:go?go2(1.2,tone,1):null}))};
       }},
      {n:"한 곳 거절",k:"직접 해보기",h:"한 곳이라도 안 되면 모두 되돌려요",
       b:`<p>1단계에서 <b>단 한 곳</b>이라도 “안 돼요”라고 답하면, 이미 준비를 끝낸 은행까지 모두 원래대로 되돌려요.</p>`,
       c:S=>ctl(picks("1단계 결과","fWho",["모두 찬성","해빛 거절","별빛 거절"],S.fWho)+GAP+act("abNext",S.ab<2?"다음 걸음 →":"처음부터"))+
         `<p>${S.ab===0?AB_TXT[0]:S.ab===1?AB_TXT[1][S.fWho]:AB_TXT[2][S.fWho]}</p>`,
       scene:S=>{
         const co=part("server","co",-225,0,{m:S.ab===2&&S.fWho?"bad":"acc",icon:S.ab===2?(S.fWho?"x":"check"):undefined});
         const aNo=S.fWho===1&&S.ab>=1, bNo=S.fWho===2&&S.ab>=1, abrt=S.ab===2&&S.fWho>0, ok=S.ab===2&&!S.fWho;
         const a=part("db","da",155,-125,{m:aNo||abrt?"bad":ok?"green":"sun",text:abrt?"취소":ok?"확정":aNo?"거절":S.ab?"찬성":"대기",fs:15});
         const b=part("db","db",155,125,{m:bNo||abrt?"bad":ok?"green":"sun",text:abrt?"취소":ok?"확정":bNo?"거절":S.ab?"찬성":"대기",fs:15});
         return {B:[co,a,b],L:[under(co,abrt?"모두 취소 지시":ok?"모두 확정 지시":"조정자",{tone:abrt?"bad":ok?"ok":"mute"}),above(a,abrt?"되돌림 완료":aNo?"잔액 부족!":"해빛 은행",{tone:aNo||abrt?"bad":ok?"ok":"sun"}),under(b,abrt?"되돌림 완료":bNo?"디스크 오류!":"별빛 은행",{tone:bNo||abrt?"bad":ok?"ok":"sun"})],W:[a,b].map((x,i)=>({...link(co,x,{at:-35,back:S.ab===1}),flow:S.ab?go2(1.2,(i===0&&aNo)||(i===1&&bNo)||abrt?"bad":"green",1):null}))};
       }},
      {n:"조정자 고장",k:"직접 해보기",h:"조정자가 죽으면 참가자가 갇혀요",
       b:`<p>두 은행이 “준비 끝!”을 외치고 계좌를 <b>잠근 직후</b>, 조정자가 갑자기 꺼지면 어떻게 될까요? 조정자를 꺼 보세요.</p>`,
       c:S=>ctl(act("killCoord",S.cDead?"조정자 되살리기":"조정자 끄기"))+
         `<p>${S.cDead?"조정자가 확정했는지 취소했는지 알 수 없어요. 두 은행은 마음대로 풀지도 못하고 <b>잠근 채 끝없이 기다려요.</b> 다른 손님도 막혀요.":"조정자가 살아 있으면 바로 확정을 내려 잠금을 풀 수 있어요. 조정자를 꺼 보세요(그림을 눌러도 돼요)."}</p>`,
       r:`2단계 커밋의 가장 큰 약점인 ‘블로킹(갇힘)’이에요. 그래서 조정자 기록은 튼튼히 남기고 빨리 복구해야 해요.`,
       scene:S=>{
         const co=part("server","co",-225,0,{m:"acc",st:S.cDead?"bad":"ok",hit:["cDead",S.cDead?0:1]});
         const a=part("db","da",115,-120,{m:S.cDead?"sun":"violet",icon:"lock"}), b=part("db","db",115,120,{m:S.cDead?"sun":"violet",icon:"lock"});
         const wait=S.cDead?[part("crowd","wt",285,0,{w:105,d:96,n:6})]:[];
         return {B:[co,a,b,...wait],L:[under(co,S.cDead?"조정자 꺼짐!":"조정자 (눌러서 끄기)",{tone:S.cDead?"bad":"sun"}),above(a,S.cDead?"잠긴 채 대기":"준비 끝",{tone:S.cDead?"bad":"sun"}),under(b,S.cDead?"잠긴 채 대기":"준비 끝",{tone:S.cDead?"bad":"sun"}),...(S.cDead?[above(wait[0],"다른 손님 막힘",{tone:"bad"})]:[])],W:[a,b].map(x=>({...link(co,x,{at:-55}),tone:S.cDead?"cut":"road",flow:S.cDead?null:go2(1.4,"green",1)}))};
       }},
      {n:"기다리는 비용",k:"직접 해보기",h:"참가자가 늘수록 느리고 잘 깨져요",legend:SIM,
       b:`<p>모두가 답할 때까지 잠그고 기다려야 해요. 참가자 수와 한 곳당 실패 확률을 바꿔 보세요.</p>`,
       c:S=>{
         const a=simPC(S.pCnt,S.pFi);
         return ctl(range("참가 데이터베이스 수","pCnt",S.pCnt,2,8,1,S.pCnt+"곳","2곳","8곳")+picks("한 곳당 실패 확률","pFi",["0%","5%","10%","20%"],S.pFi))+
           `<p>모두 찬성할 확률은 <b>${pct(a.ok)}</b>, 가장 느린 곳을 기다리는 잠금 시간은 평균 <b>${ms(a.wait)}</b>예요. ${S.pCnt>=6?"참가자가 많으면 하나만 느려도 모두가 오래 묶여요.":"참가자가 적고 가까울 때만 쓸 만해요."}</p>`;
       },
       scene:S=>{
         const a=simPC(S.pCnt,S.pFi);
         const dbs=seq(S.pCnt,i=>part("db","d"+i,-235+(i%4)*88,-70+Math.floor(i/4)*115,{w:64,d:64,h:58,n:2,m:"violet"}));
         const b1=part("bar","ok",145,0,{w:68,d:58,h:Math.max(8,a.ok*160),m:a.ok>.7?"green":a.ok>.4?"sun":"bad",grow:1});
         const b2=part("bar","wt",265,0,{w:68,d:58,h:Math.min(170,Math.max(8,a.wait*.55)),m:"acc",grow:1});
         return {B:[...dbs,b1,b2],L:[{id:"dl",x:-145,y:105,z:0,dy:26,text:`참가자 ${S.pCnt}곳`,tone:"mute"},above(b1,`찬성 ${pct(a.ok)}`,{tone:a.ok>.7?"ok":"bad"}),under(b2,`잠금 ${ms(a.wait)}`,{tone:"sun"})],V:[[265,0,185]]};
       }},
      {n:"보상 작업",k:"직접 해보기",h:"잠그지 말고 틀리면 되돌려요",
       b:`<p><b>항공 → 숙소 → 결제</b>를 따로 확정하고, 실패하면 앞에서 한 일을 <b>보상 작업</b>으로 거꾸로 취소해요(<b>사가</b> 패턴).</p>`,
       c:S=>{
         const f=S.sFail, t=S.sAt;
         let msg="버튼을 눌러 한 걸음씩 진행해 보세요.";
         if(f===0) msg=[msg,"1. 항공 예약 확정!","2. 숙소 예약 확정!","3. 결제 확정! 예약 완료."][t];
         else if(f===1) msg=[msg,"1. 항공 예약 확정!","2. 숙소 만실로 <b>실패!</b>","3. 보상 작업: <b>항공 취소</b> 완료."][t];
         else msg=[msg,"1. 항공 예약 확정!","2. 숙소 예약 확정!","3. 카드 오류로 <b>결제 실패!</b>","4. 보상 작업: <b>숙소 취소</b>!","5. 보상 작업: <b>항공 취소</b> 완료!"][t];
         return ctl(picks("실패 위치","sFail",["모두 성공","숙소 실패","결제 실패"],S.sFail)+GAP+`<div class="picks"><button type="button" data-act="sagaNext">다음 걸음 →</button><button type="button" data-act="sagaReset">처음부터</button></div>`)+`<p>${msg}</p>`;
       },
       r:`오래 안 잠가서 빨라요. 대신 취소 전 잠깐 예약이 보일 수 있어요.`,
       scene:S=>{
         const f=S.sFail, t=S.sAt;
         // 각 단계 상태: 0 대기, 1 확정(ok), 2 실패(bad), 3 보상취소(sun)
         const st=[0,0,0];
         if(f===0){ for(let i=0;i<t;i++) st[i]=1; }
         else if(f===1){ if(t>=1) st[0]=t>=3?3:1; if(t>=2) st[1]=2; }
         else { if(t>=1) st[0]=t>=5?3:1; if(t>=2) st[1]=t>=4?3:1; if(t>=3) st[2]=2; }
         const svs=SAGA_N.map((nm,i)=>part("server","sg"+i,-210+i*210,0,{m:["navy","green","bad","sun"][st[i]],st:st[i]===2?"bad":"ok",icon:["", "check", "x", "loop"][st[i]]||undefined}));
         const lab=["대기","확정","실패!","보상 취소"];
         const rev=(f===1&&t>=3)||(f===2&&t>=4);
         return {B:svs,L:svs.map((b,i)=>above(b,`${SAGA_N[i]}: ${lab[st[i]]}`,{tone:["mute","ok","bad","sun"][st[i]]})),W:[{...link(svs[0],svs[1],{back:rev}),flow:t>=2?go2(1.2,rev?"sun":"green",1):null},{...link(svs[1],svs[2],{back:f===2&&t>=4}),flow:t>=3&&f!==1?go2(1.2,f===2&&t>=4?"sun":"green",1):null}]};
       }},
      {n:"고르는 기준",k:"개념",h:"2단계 커밋과 보상 작업, 언제 쓸까요?",
       b:`<table class="calc"><tr><th></th><th>2단계 커밋</th><th>보상 작업(사가)</th></tr><tr><td><b>잠금</b></td><td>끝날 때까지 잠가요</td><td>바로 끝내고 안 잠가요</td></tr><tr><td><b>중간 모습</b></td><td>밖에서 안 보여요</td><td>잠깐 보일 수 있어요</td></tr><tr><td><b>어울리는 곳</b></td><td>같은 회사 내부 짧은 일</td><td>여러 서비스·외부 결제</td></tr></table><p>한 데이터베이스로 풀 수 있다면 <b>나누지 않는 게 제일 좋아요.</b></p>`,
       scene:()=>{
         const p1=part("pad","p1",-175,0,{w:220,d:165,h:10,m:"sun",text:"2PC (잠금)"}), d1=part("db","d1",-220,0,{z:10,w:66,d:66,h:58,n:2,icon:"lock"}), d2=part("db","d2",-130,0,{z:10,w:66,d:66,h:58,n:2,icon:"lock"});
         const s1=part("server","s1",125,-75,{w:64,d:54,h:68,n:2,m:"green",icon:"check"}), s2=part("server","s2",245,75,{w:64,d:54,h:68,n:2,m:"sun",icon:"loop"});
         return {B:[p1,d1,d2,s1,s2],L:[under(p1,"같이 잠그고 확정"),above(s1,"독립 실행",{tone:"ok"}),under(s2,"틀리면 보상 취소",{tone:"sun"})],W:[{...link(s1,s2,{off:-10}),flow:go2(1.4,"green",1)},{...link(s2,s1,{off:10}),flow:go2(1.8,"sun",1)}]};
       }}
    ]
  };
})();

/* ───────── 6. 큐와 이벤트 기록 ───────── */
const QUEUE=(()=>{
  const EVS=[
    ["+50,000 입금",50000,"ok"],
    ["-12,000 결제",-12000,"sun"],
    ["-8,000 결제",-8000,"sun"],
    ["+5,000 환불",5000,"ok"],
    ["-10,000 결제",-10000,"sun"]
  ];
  const SCNS=[
    ["서버 한 대가 멈췄는데 빨리 알아채야 해요",0,"<b>하트비트</b>로 주기적 생존 신호를 확인하고 길목에서 빼요."],
    ["답장이 끊겨 재시도했더니 결제가 두 번 됐어요",1,"<b>재시도(백오프·지터) + 멱등키</b>로 안전하게 한 번만 처리해요."],
    ["배송 서버가 느려지자 주문 서버까지 멈췄어요",2,"<b>서킷 브레이커 + 격벽</b>으로 고장이 번지지 않게 끊고 가둬요."],
    ["행사로 주문이 몰려 알림 서버가 못 따라가요",3,"<b>메시지 큐</b>에 담아 두고 소비자를 늘려 천천히 소화해요."]
  ];
  const TOOLS=["하트비트","재시도 + 멱등키","차단기 + 격벽","메시지 큐"];
  const replay=n=>EVS.slice(0,n).reduce((s,e)=>s+e[1],0);
  return {
    id:"queue",title:"큐와 이벤트 기록",sub:"일을 줄에 세워 버티고, 일어난 기록을 다시 돌려 상태를 만들어요.",legend:EX,
    key:"메시지 큐 생산자 소비자 역압 데드레터 큐 DLQ 이벤트 소싱 로그 재생",
    init:()=>({step:0,q:[],nid:1,prod:60,cons:40,cNum:1,dlq:1,dStep:0,evAt:3,scn:0,pick:-1}),
    enter:S=>{ S.q=[1,2]; S.nid=3; S.dStep=0; S.pick=-1; },
    acts:{
      qPush:S=>{ if(S.q.length<8) S.q.push(S.nid++); },
      qBurst:S=>{ for(let i=0;i<3&&S.q.length<8;i++) S.q.push(S.nid++); },
      qPop:S=>{ S.q.shift(); },
      dlqNext:S=>{ S.dStep=Math.min(5,S.dStep+1); },
      dlqReset:S=>{ S.dStep=0; }
    },
    changed:(S,k)=>{ if(k==="dlq") S.dStep=0; if(k==="scn") S.pick=-1; },
    goals:[["생산자·큐·소비자",0],["줄이 쌓이는 속도 계산",1],["소비자 늘려 소화하기",2],["실패 메시지 따로 모으기",3],["이벤트 기록 재생하기",4],["4장 도구 고르기",5],["고장을 전제로 설계하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["줄에 쌓인 일",S.q.length+"개",1],["상태",S.q.length>=8?"줄이 꽉 참":"여유 있음",0]];
      if(s===1){ const net=Math.max(0,(S.prod-S.cons)*60); return [["1분 뒤 쌓인 일",num(net)+"개",1],["마지막 기다림",net?Math.round(net/S.cons)+"초":"0초",0]]; }
      if(s===2){ const cap=S.cNum*25, diff=cap-80; return [["전체 처리력",`초당 ${cap}개`,0],["밀린 200개 소화",diff>0?`${Math.ceil(200/diff)}초`:"계속 쌓임!",1]]; }
      if(s===3){ const done=S.dlq?Math.max(0,S.dStep-2):0; return [["처리 끝난 주문",done+" / 3개",1],["깨진 #3",S.dlq&&S.dStep>=2?"격리됨(DLQ)":"앞길 막는 중",0]]; }
      if(s===4) return [["재생한 기록",`${S.evAt} / 5건`,0],["만들어진 잔액",num(replay(S.evAt))+"원",1]];
      if(s===5) return [["상황",`${S.scn+1} / 4`,0],["고른 도구",S.pick<0?"아직 안 고름":S.pick===SCNS[S.scn][1]?"딱 맞아요!":"다시 생각해 봐요",1]];
      return [["4장 핵심","고장을 견디는 5겹 방어",1]];
    },
    steps:[
      {n:"줄에 넣기",k:"직접 해보기",h:"생산자가 줄에 넣고 소비자가 꺼내요",
       b:`<p>주문 서버가 알림 서버를 직접 부르면 알림이 느릴 때 주문까지 느려져요. 대신 가운데 <b>메시지 큐</b>(줄)에 넣어 두고 바로 끝내요.</p>`,
       c:S=>ctl(`<div class="lb">생산자와 소비자 조작</div><div class="picks"><button type="button" data-act="qPush">1개 넣기</button><button type="button" data-act="qBurst">3개 몰아 넣기</button><button type="button" data-act="qPop">1개 처리</button></div>`)+
         `<p>${S.q.length===0?"줄이 비었어요. 주문을 넣어 보세요.":S.q.length>=8?"줄이 꽉 찼어요! 소비자가 꺼내 주지 않으면 더 못 넣어요.":`줄에 <b>${S.q.length}개</b>가 기다려요. 소비자가 잠깐 느려져도 주문 서버는 멈추지 않아요.`}</p>`,
       r:`웹 서비스에서 메일이나 알림을 큐로 빼는 흐름은 system 앱에서도 이어져요.`,
       scene:S=>{
         const p=part("server","pr",-255,0,{m:"acc",w:68,d:58,h:84}), bl=part("belt","bl",0,0,{w:270,d:56,h:32}), c=part("server","co",255,0,{m:"green",w:68,d:58,h:84});
         const pks=S.q.map((id,i)=>part("pack","pk"+id,-100+i*30,0,{z:32,w:24,d:24,h:20,m:i===0?"sun":"card",text:String(id),fs:11}));
         return {B:[p,bl,...pks,c],L:[under(p,"생산자(주문)"),above(bl,`줄에 ${S.q.length}개`,{tone:S.q.length>=8?"bad":"sun"}),under(c,"소비자(알림)")],W:[link(p,bl),link(bl,c)]};
       }},
      {n:"쌓이는 줄",k:"직접 해보기",h:"소비자가 느리면 줄이 쌓여요",legend:SIM,
       b:`<p>넣는 속도가 꺼내는 속도보다 빠르면 줄이 계속 자라요. <b>1분 뒤</b> 줄 길이를 계산해 봐요.</p>`,
       c:S=>{
         const diff=S.prod-S.cons, net=Math.max(0,diff*60);
         return ctl(range("생산자","prod",S.prod,10,100,10,`초당 ${S.prod}개`,"10개","100개")+range("소비자","cons",S.cons,10,100,10,`초당 ${S.cons}개`,"10개","100개"))+
           `<p>${diff<=0?"소비자가 넉넉해 줄이 <b>쌓이지 않아요.</b>":`1분 뒤 <b>${num(net)}개</b>가 쌓이고, 마지막 주문은 <b>${Math.round(net/S.cons)}초</b> 기다려요.`}</p>`;
       },
       r:`줄 한도를 두고 꽉 차면 앞쪽에 천천히 보내라고 알리는 걸 역압이라고 해요.`,
       scene:S=>{
         const net=Math.max(0,(S.prod-S.cons)*60), n=Math.min(8,Math.ceil(net/450));
         const bl=part("belt","bl",-80,0,{w:260,d:56,h:32}), c=part("server","co",175,0,{m:"acc",st:net>1500?"bad":net>0?"busy":"ok"});
         const pks=seq(n,i=>part("pack","q"+i,-180+i*30,0,{z:32,w:24,d:24,h:20,m:net>1500?"bad":"sun"}));
         const bar=part("bar","wt",295,0,{w:54,d:50,h:Math.min(165,Math.max(8,net/22)),m:net>1500?"bad":net>0?"sun":"green",grow:1});
         return {B:[bl,...pks,c,bar],L:[under(bl,net?`${num(net)}개 쌓임`:"줄 비어 있음",{tone:net>1500?"bad":"ok"}),above(c,`소비 ${S.cons}/초`,{tone:"mute"}),under(bar,net?`${Math.round(net/S.cons)}초 대기`:"대기 0초",{tone:net>1500?"bad":"ok"})],W:[{...link(bl,c),flow:go2(Math.max(.6,3-S.cons/40),net>1500?"bad":"green",2)}],V:[[295,0,175]]};
       }},
      {n:"소비자 늘리기",k:"직접 해보기",h:"일꾼을 늘려 밀린 줄을 줄여요",legend:SIM,
       b:`<p>초당 <b>80개</b>가 들어오고 이미 <b>200개</b>가 밀려 있어요. 소비자 한 대는 초당 25개를 해요. 몇 대를 켜야 줄이 줄어들까요?</p>`,
       c:S=>{
         const cap=S.cNum*25, diff=cap-80;
         return ctl(range("소비자 서버 수","cNum",S.cNum,1,6,1,S.cNum+"대","1대","6대"))+
           `<p>전체 처리력은 초당 <b>${cap}개</b>예요. ${diff<=0?`들어오는 80개보다 적어 줄이 <b>초당 ${-diff}개씩 더 쌓여요.</b> 최소 4대가 필요해요.`:`들어오는 걸 다 받고도 초당 ${diff}개씩 여유가 있어 <b>${Math.ceil(200/diff)}초</b> 만에 밀린 200개를 비워요.`}</p>`;
       },
       r:`큐 길이를 보고 소비자를 자동으로 늘렸다 줄이면, 행사처럼 갑자기 몰릴 때도 안정적으로 버텨요.`,
       scene:S=>{
         const cap=S.cNum*25, ok=cap>80;
         const bl=part("belt","bl",-190,0,{w:200,d:54,h:32});
         const cs=seq(S.cNum,i=>part("server","c"+i,110+(i>=3?115:0),((i%3)-Math.min(2,S.cNum-1)/2)*115,{w:62,d:54,h:66,n:2,m:"acc",st:ok?"ok":"busy",delay:i*35}));
         return {B:[bl,...cs],L:[above(bl,"유입 80/초 · 밀림 200개",{tone:ok?"sun":"bad"}),{id:"cl",x:110,y:-150,z:70,dy:-18,text:`소비자 ${S.cNum}대 (${cap}/초)`,tone:ok?"ok":"bad"}],W:cs.slice(0,3).map(c=>({...link(bl,c,{at:-20}),flow:go2(1.2,ok?"green":"bad",1)})),V:[[225,130,0],[110,-150,0]]};
       }},
      {n:"실패 격리",k:"직접 해보기",h:"자꾸 실패하는 메시지는 따로 빼 둬요",
       b:`<p><b>#3 깨진 주문</b>이 형식이 틀려 계속 오류를 내요. 맨 앞에 두면 뒤의 #4, #5, #6까지 모두 멈춰요. 따로 모으는 통을 <b>데드레터 큐</b>(DLQ)라고 해요.</p>`,
       c:S=>ctl(picks("실패 처리 방법","dlq",["계속 재시도","실패 통(DLQ) 격리"],S.dlq)+GAP+`<div class="picks"><button type="button" data-act="dlqNext">${S.dStep<5?"처리 한 걸음 →":"진행 완료"}</button><button type="button" data-act="dlqReset">처음부터</button></div>`)+
         `<p>${!S.dStep?"처리를 눌러 #3이 뒤쪽 주문에 어떤 영향을 주는지 보세요.":S.dlq?(S.dStep===1?"#3이 실패했어요. 정해진 횟수가 차면 따로 빼 둬요.":S.dStep===2?"#3을 <b>실패 통(DLQ)</b>으로 옮겼어요! 이제 뒤쪽 주문이 흘러가요.":`뒤에 있던 정상 주문 <b>${S.dStep-2}개</b>가 무사히 끝났어요.`):`#3을 붙잡고 <b>${S.dStep}번째</b> 제자리걸음 중이에요. #4~#6은 한 개도 못 끝냈어요.`}</p>`,
       r:`실패 통에 모인 메시지는 개발자가 원인을 고친 뒤 다시 큐에 넣어 처리해요.`,
       scene:S=>{
         const moved=S.dlq&&S.dStep>=2, done=S.dlq?Math.max(0,S.dStep-2):0;
         const bl=part("belt","bl",-165,0,{w:210,d:54,h:32}), sv=part("server","sv",60,0,{m:"acc",st:moved?"ok":"bad"});
         const qItems=[...(moved?[]:[[3,"bad"]]),...[4,5,6].slice(done).map(n=>[n,"card"])];
         const pks=qItems.map(([n,m],i)=>part("pack","m"+n,-95-i*38,0,{z:32,w:28,d:26,h:22,m,text:"#"+n,fs:11}));
         const dlq=part("safe","dlq",240,125,{m:moved?"sun":"steel",icon:"mail"});
         const okBox=part("pad","okp",240,-105,{w:115,d:88,h:10,m:"green",text:`완료 ${done}개`});
         return {B:[bl,...pks,sv,okBox,dlq],L:[under(bl,"대기 줄"),above(sv,moved?"정상 처리 중":S.dStep?"#3에서 막힘!":"소비자",{tone:moved?"ok":S.dStep?"bad":"mute"}),under(dlq,moved?"#3 격리됨 (DLQ)":"실패 통 (DLQ)",{tone:moved?"sun":"mute"})],W:[link(bl,sv),{...link(sv,okBox,{at:145}),flow:done?go2(1.2,"green",1):null},{...link(sv,dlq,{at:145}),flow:moved?go2(1.6,"sun",1):null}]};
       }},
      {n:"이벤트 재생",k:"직접 해보기",h:"일어난 기록을 다시 돌려 값을 만들어요",legend:SIM,
       b:`<p>현재 잔액만 덮어쓰지 않고, “입금·결제·환불” 같은 <b>사건 기록(이벤트)</b>을 순서대로 쌓아 둬요. 기록을 처음부터 다시 돌리면 언제든 그때의 값을 만들 수 있어요.</p>`,
       c:S=>{
         const cur=replay(S.evAt);
         return ctl(range("몇 번 기록까지 재생할까요?","evAt",S.evAt,0,5,1,`${S.evAt}번까지`,"0번","5번"))+
           `<p>${!S.evAt?"기록을 재생하기 전이라 <b>0원</b>이에요.":`${S.evAt}번 <b>${EVS[S.evAt-1][0]}</b>까지 반영한 잔액은 <b>${num(cur)}원</b>이에요.`}</p>`;
       },
       r:`이 방식을 이벤트 소싱이라고 해요. 어제 오후 3시의 잔액도 기록을 거기까지만 돌려 정확히 재현할 수 있어요.`,
       scene:S=>{
         const cur=replay(S.evAt);
         const rows=EVS.map((e,i)=>[e[0].split(" ")[0],"",i<S.evAt?e[2]:"mute"]);
         const lg=part("distsys4Ledger","lg",-210,0,{w:124,d:68,h:84,rows});
         const sv=part("server","sv",5,0,{m:"acc",icon:"loop"});
         const bar=part("bar","bl",215,0,{w:82,d:66,h:Math.max(8,cur/50000*160),m:"green",grow:1});
         return {B:[lg,sv,bar],L:[under(lg,`기록 ${S.evAt}/5 재생`),above(sv,"순서대로 계산",{tone:"sun"}),above(bar,num(cur)+"원",{tone:"ok"})],W:[{...link(lg,sv),flow:S.evAt?go2(1.2,"sun",1):null},{...link(sv,bar),flow:S.evAt?go2(1.2,"green",1):null}],V:[[215,0,180]]};
       }},
      {n:"4장 되짚기",k:"직접 해보기",h:"고장 상황에 맞는 도구를 골라 봐요",
       b:`<p>상황을 읽고 가장 먼저 쓸 4장 도구를 골라 보세요.</p>`,
       c:S=>{
         const [txt,ans,why]=SCNS[S.scn];
         return ctl(picks("고장 상황","scn",["상황 1","상황 2","상황 3","상황 4"],S.scn)+GAP+`<p class="sentence">${txt}</p>`+picks("어울리는 도구","pick",TOOLS,S.pick))+
           `<p>${S.pick<0?"네 가지 도구 중 하나를 골라 보세요.":S.pick===ans?`<b>딱 맞아요!</b> ${why}`:`조금 아쉬워요. 이 상황의 핵심 원인을 다시 떠올려 보세요.`}</p>`;
       },
       scene:S=>{
         const ans=SCNS[S.scn][1], right=S.pick===ans;
         const bad=part("server","bd",-230,0,{m:"navy",st:right?"ok":"bad"});
         const parts=[
           part("monitor","t0",60,-140,{w:86,d:44,h:76,icon:"heart",st:S.pick===0?(right?"ok":"bad"):"ok"}),
           part("distsys4Ledger","t1",230,-140,{w:92,d:54,h:64,rows:[["#KEY","1회","ok"]]}),
           part("breaker","t2",60,120,{open:S.pick===2&&right?1:0}),
           part("belt","t3",225,120,{w:124,d:44,h:28})
         ];
         return {B:[bad,...parts],L:[under(bad,right?"문제 해결!":`상황 ${S.scn+1}`,{tone:right?"ok":"bad"}),...parts.map((b,i)=>above(b,TOOLS[i],{tone:S.pick===i?(right?"ok":"bad"):"mute"}))],W:S.pick>=0?[{...link(bad,parts[S.pick],{at:-80}),flow:go2(1.2,right?"green":"bad",1)}]:[]};
       }},
      {n:"고장을 전제로",k:"개념",h:"고장을 없애는 게 아니라 견디게 만들어요",
       b:`<p>컴퓨터가 많아지면 고장은 ‘가끔 나는 사고’가 아니라 <b>늘 일어나는 일상</b>이에요. 고장을 빨리 찾고, 안전하게 다시 시도하고, 번지지 않게 끊고, 줄에 담아 버텨요.</p><p>이제 분산 시스템의 네 장을 모두 마쳤어요! <b>요약표</b> 탭에서 전체 지도를 한눈에 살펴보세요.</p>`,
       r:`좋은 분산 시스템은 아무 일도 안 생기는 시스템이 아니라, 한쪽이 깨져도 사용자가 눈치채지 못하는 시스템이에요.`,
       scene:()=>{
         const m=part("monitor","m",-310,0,{w:90,d:46,h:80,icon:"heart",st:"ok"});
         const br=part("breaker","br",-155,0,{open:0});
         const sv=part("server","sv",0,0,{w:68,d:58,h:84,m:"acc",icon:"check"});
         const bl=part("belt","bl",165,0,{w:120,d:48,h:30});
         const db=part("db","db",325,0,{w:74,d:74,h:66,m:"violet"});
         return {B:[m,br,sv,bl,db],L:[under(m,"감지"),above(br,"차단"),under(sv,"멱등 처리"),above(bl,"큐 완충"),under(db,"안전 저장")],W:[{...link(m,br),flow:go2(1.4,"green",1)},{...link(br,sv),flow:go2(1.4,"green",1)},{...link(sv,bl),flow:go2(1.4,"sun",1)},{...link(bl,db),flow:go2(1.4,"green",1)}]};
       }}
    ]
  };
})();
