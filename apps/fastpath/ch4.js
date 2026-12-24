"use strict";
const [LITTLE,TAILLAT,OFFLOAD,SMARTNIC,P4PIPE,BOTTLE]=(()=>{
  const slide=(s,k,t,a,b,u="",d=1)=>range(t,k,s[k],a,b,d,s[k]+u,a+u,b+u);
  const choose=(s,k,t,v)=>picks(t,k,v,s[k]);
  const answer=(controls,t)=>ctl(controls)+`<p>${t}</p>`;
  const step=(n,h,b,c,scene,hud,r)=>({n,h,b:`<p>${b}</p>`,k:c?"직접 해보기":"개념",c,scene,hud,r});
  function lesson(id,title,sub,key,init,steps,legend=SIM,acts={}){
    return {id,title,sub,key,legend,init:()=>({step:0,...init}),acts,steps,
      goals:steps.map(({n},i)=>[n,i]),hud:s=>[steps[s.step].hud(s).concat(1)]};
  }
  // 같은 기기는 단계가 바뀌어도 자리를 이어 받아요.
  const device={
    wire:["globe","회선"],nic:["hub","NIC"],cpu:["chip","코어",{text:"CPU"}],
    ring:["drawers","링",{h:74,w:90}],app:["laptop","앱"],pkt:["pack","패킷",{w:76,d:58,h:48}],
    time:["clock","시간"],rules:["drawers","규칙표",{w:104,h:92}],srv:["server","서버"],
    smart:["chip","카드 속 칩",{text:"NIC",m:"acc"}],screen:["monitor","결과"],bank:["crowd","손님"]
  };
  function path(...items){
    const L=[],B=items.map((item,i)=>{
      const [id,label,opt]=typeof item==="string"?[item]:item;
      const [art,name,base]=device[id];
      const b=part(art,id,(i-(items.length-1)/2)*Math.min(240,620/(items.length-1)),0,{...base,...opt});
      L.push((i%2?under:above)(b,label||name)); return b;
    });
    return {B,L,W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))};
  }
  const meter=(v,max,label,color="acc")=>["screen",label,{data:[0,v/max,v/max],st:color==="bad"?"bad":"ok"}];
  function compare(names,values,max,active){
    const B=chart(values,{sp:180,w:84,d:80,unit:170/max,tone:i=>i===active?"sun":"acc"});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,num1(values[i]))]),V:[[0,0,180]]};
  }
  const tick=(v,max)=>["time",num1(v)+"μs",{t:v/max}];
  const occupancy=s=>s.rate*s.wait, load=s=>s.util/(100-s.util);
  const solve=s=>[occupancy(s),s.count/s.wait,s.count/s.rate][s.find];
  const units=["개","개/μs","μs"], vars=["평균 개수","도착률","체류 시간"];
  const result=s=>num1(solve(s))+units[s.find];
  // 구할 값이 바뀌어도 두 입력 줄의 버튼은 같은 자리와 번호를 써요.
  const fields=["count","rate","wait"], values=[[10,50,100],[2,5,10],[1,5,10]];
  const inputs=s=>[0,1,2].filter(i=>i!==s.find);
  const inputRows=s=>inputs(s).map((i,row)=>
    picks(vars[i],"input"+row,values[i].map(v=>v+units[i]),values[i].indexOf(s[fields[i]]))
  ).join("");
  const little=lesson("littles-law","리틀의 법칙","얼마나 들어와서 얼마나 오래 머물까요?","도착률 이용률 큐 깊이 링 대기 시간",
    {rate:10,wait:5,count:50,find:0,burst:5,util:80,limit:30,minutes:4},[
    step("경계 긋기","들어온 뒤 나갈 때까지 세요","빵집에 줄 선 사람과 빵을 사는 사람을 함께 세 봐요. <b>리틀의 법칙</b>은 오랫동안 흐름이 안정적일 때 안에 있는 평균 개수를 알려 줘요.",null,
      ()=>path("pkt",["ring","대기 중"],["cpu","처리 중"],"app"),()=>["평균 개수","도착률 × 평균 시간"],"대기 줄만 세려면 시간도 처리 전까지 기다린 시간만 써요."),
    step("단위 맞추기","초를 마이크로초로 바꿔요","예를 들어 초당 1,000만 개가 들어와 평균 5μs 머물러요. 1초는 100만 μs라서 1μs에 10개꼴이에요.",
      s=>answer(slide(s,"wait","평균 체류 시간",1,10,"μs"),`10개/μs × ${s.wait}μs = 평균 <b>${10*s.wait}개</b>예요.`),
      s=>path(["nic","10개/μs"],tick(s.wait,10),meter(10*s.wait,100,10*s.wait+"개")),s=>["안에 있는 수",10*s.wait+"개"]),
    step("빈칸 풀기","둘을 정하면 하나가 나와요","평균 개수를 도착률로 나누면 시간이 나와요. 시간으로 나누면 도착률이 나와요.",
      s=>answer(choose(s,"find","구할 값",vars)+inputRows(s),
        `${[`${s.rate} × ${s.wait}`,`${s.count} ÷ ${s.wait}`,`${s.count} ÷ ${s.rate}`][s.find]} = <b>${result(s)}</b>`),
      s=>path(["pkt",vars[s.find],{m:"sun",text:["L","λ","W"][s.find]}],meter(solve(s),100,result(s))),s=>[vars[s.find],result(s)]),
    step("링 칸 수","비우지 못할 때를 따져요","빈 링에 1μs마다 10개씩 와요. 코어가 잠깐 멈추면 그동안 들어올 패킷을 담을 자리가 필요해요.",
      s=>answer(slide(s,"burst","멈춘 시간",1,12,"μs"),`한 칸에 하나씩 담으면 최소 <b>${10*s.burst}칸</b>이 필요해요.`),
      s=>path("nic",["ring",10*s.burst+"칸",{r:s.burst,c:10,h:40+10*s.burst}],["cpu","멈춤",{m:"steel"}]),s=>["쌓인 수",10*s.burst+"개"],"평균만으로는 넘침을 막기 어려워요. 순간적으로 몰리는 양과 이미 찬 칸도 살펴요."),
    step("이용률","끝에 갈수록 줄이 치솟아요","처리 능력 중 쓰는 비율이 <b>이용률</b>이에요. 가로는 이용률, 높이는 처리 중인 것까지 합친 평균 개수예요.",
      s=>answer(slide(s,"util","이용률",10,99,"%"),`${s.util} ÷ (100 − ${s.util}) = <b>${num1(load(s))}개</b>예요. 90%와 99%를 견줘 보세요.`),
      s=>{const B=chart(seq(90,i=>(10+i)/(90-i)),{w:5,d:26,sp:6,unit:2.6,min:1,lag:0,tone:i=>i+10===s.util?"sun":"acc"});
        B.forEach((b,i)=>{b.y-=i*5-220});return {B,L:[under(B[0],"10%"),above(B[s.util-10],s.util+"% · "+num1(load(s))+"개")]};},
      s=>["평균 개수",num1(load(s))+"개"],"처리자 하나에 줄 제한이 없고 도착 간격과 처리 시간이 서로 독립인 지수분포 모형(M/M/1)이에요."),
    step("지연 목표","줄을 얼마나 줄여야 할까요?","초당 1,000만 개를 받아요. 평균 대기 시간을 3μs 이내로 맞추려면 기다리는 패킷이 평균 몇 개여야 할까요?",
      s=>answer(slide(s,"limit","평균 대기 수",5,80,"개",5),`${s.limit} ÷ 10 = ${s.limit/10}μs예요. ${s.limit<=30?"목표 안에 들어왔어요.":"평균 30개까지 줄여 보세요."}`),
      s=>compare(["목표 μs","대기 μs"],[3,s.limit/10],8,1),s=>["평균 대기",s.limit/10+"μs"],"링을 줄이면 패킷이 버려질 수도 있어요. 일을 나눠 더 빨리 비울 방법을 찾아요."),
    step("은행 창구","사람도 같은 식으로 세요","은행에 분당 두 명이 들어와요. 줄을 서고 창구 일을 마칠 때까지 평균 몇 분이 걸리는지 정해 보세요.",
      s=>answer(slide(s,"minutes","머무는 시간",1,6,"분"),`분당 2명 × ${s.minutes}분이면 은행 안에 평균 ${2*s.minutes}명이 있어요.`),
      s=>path(["bank",2*s.minutes+"명",{n:2*s.minutes}],["srv","창구"]),s=>["평균 손님",2*s.minutes+"명"])
  ]);
  little.changed=(s,key)=>{
    if(key!=="input0"&&key!=="input1") return;
    const i=inputs(s)[key==="input0"?0:1];
    s[fields[i]]=values[i][s[key]];
  };

  const stats=s=>{const v=seq(100,i=>i<100-s.slow?2:s.delay);return [mean(v),v[49],v[98]]};
  const labels=["평균","p50","p99"], risk=n=>100*(1-.99**n), percent=n=>risk(n).toFixed(2)+"%";
  const reasons=["캐시 실패","페이지 폴트","인터럽트","다른 작업","묶음 대기"];
  const tail=lesson("tail-latency","꼬리 지연","백 번 중 몇 번이나 오래 걸릴까요?","백분위 p50 p99 캐시 페이지 폴트 전용 코어",
    {slow:2,delay:80,metric:2,cause:0,n:100,solo:0,fan:1},[
    step("줄 세우기","짧은 시간부터 줄을 세워요","달리기 기록처럼 응답 100개를 빠른 순서로 놓아요. 뒤쪽에 길게 늘어진 느린 기록을 <b>꼬리 지연</b>이라고 해요.",null,
      ()=>({B:chart(seq(100,i=>i<98?2:80),{sp:6,w:5,d:42,unit:2,lag:4,tone:i=>i<98?"acc":"bad"})}),()=>["마지막 두 건","80μs"]),
    step("백분위","99번째 기록을 찾아요","예를 들어 98건은 2μs, 두 건은 80μs예요. 여기서는 100건 중 50번째가 p50, 99번째가 p99예요.",
      s=>answer(choose(s,"metric","읽을 값",labels)+table(labels,[stats(s).map(v=>v+"μs")]),["시간을 다 더해 100으로 나눠요.","50번째는 빠른 무리에 있어요.","99번째는 느린 두 건 중 첫째예요."][s.metric]),
      s=>compare(labels,stats(s),80,s.metric),s=>[labels[s.metric],stats(s)[s.metric]+"μs"]),
    step("한 건 차이","평균이 놓치는 순간을 찾아요","100건 중 일부만 2μs 대신 오래 걸려요. 느린 기록을 한 건에서 두 건으로 늘려 보세요.",
      s=>answer(slide(s,"slow","느린 기록",1,8,"건")+slide(s,"delay","느린 시간",10,100,"μs",10),`평균은 ${stats(s)[0].toFixed(2)}μs예요. ${s.slow===1?"한 건만 느려서 p99도 2μs예요.":"99번째까지 느린 기록에 들어가요."}`),
      s=>compare(labels,stats(s),100,2),s=>["p99",stats(s)[2]+"μs"]),
    step("원인 찾기","어디에서 멈칫했을까요?","패킷 크기가 같아도 코어가 다른 일을 하거나 필요한 자료를 기다리면 늦어져요.",
      s=>answer(choose(s,"cause","기다린 까닭",reasons),["가까운 캐시에 없어 멀리서 읽어요.","필요한 메모리 쪽을 쓸 수 있게 운영체제가 준비해요.","장치 알림을 먼저 처리하느라 멈춰요.","같은 코어에서 다른 프로그램이 돌아요.","묶음을 채울 다음 패킷을 기다려요."][s.cause]),
      s=>path("pkt",[[ "rules","ring","nic","cpu","time"][s.cause],reasons[s.cause],{st:"busy",t:.7}],"app"),s=>["원인",reasons[s.cause]]),
    step("한 곳이라도","답을 전부 기다린다면요?","서버마다 독립적으로 1% 확률로 늦어요. N곳이 다 빠를 확률은 0.99를 N번 곱한 값이에요.",
      s=>answer(slide(s,"n","서버 수",1,200,"대"),`한 곳이라도 늦을 확률은 <b>1 − 0.99<sup>${s.n}</sup> ≈ ${percent(s.n)}</b>예요.`),
      s=>({B:chart(seq(40,i=>risk(5*i+5)),{sp:14,w:11,unit:2,tone:i=>i===Math.ceil(s.n/5)-1?"sun":"acc"})}),
      s=>["한 곳 이상 지연",percent(s.n)],"막대는 5대씩 늘린 값이에요. 같은 장비 문제로 함께 늦어지면 독립이라는 가정이 깨져요."),
    step("전용 코어","다른 일과 자리를 나눠요","패킷 처리를 맡은 코어에서 자료 정리도 해요. 다른 코어로 자료 정리를 옮겨 보세요.",
      s=>answer(choose(s,"solo","코어 쓰기",["같이 쓰기","따로 쓰기"]),s.solo?"다른 작업과 경쟁이 줄어요. 캐시 실패는 여전히 생길 수 있어요.":"자료 정리가 끝날 때까지 패킷이 기다릴 수 있어요."),
      s=>path("pkt",["cpu",s.solo?"패킷 전용":"두 작업",{st:s.solo?"ok":"busy",m:s.solo?"acc":"sun"}],"app"),s=>["코어 배치",s.solo?"전용":"공유"]),
    step("호출 줄이기","한 요청에 몇 곳이 필요할까요?","예를 들어 자료를 미리 모아 두면 한꺼번에 답을 기다릴 곳이 줄어요. 각 응답이 독립이고 느릴 확률은 그대로 1%라고 해요.",
      s=>answer(pickN("기다릴 곳","fan",[1,10,50,100],s.fan,"곳"),`100곳이면 ${percent(100)}, 지금은 ${percent(s.fan)}예요.`),
      s=>compare(["100곳 %","선택 %"],[risk(100),risk(s.fan)],100,1),s=>["지연 확률",percent(s.fan)],"여러 서버의 답을 모으는 서비스는 distsys 앱에서 더 살펴봐요.")
  ]);
  const hex=v=>"0x"+v.toString(16).toUpperCase().padStart(4,"0");
  function sum(s){let v=0xff00+s.word;return (v&65535)+(v>>>16)}
  const chunks=s=>Math.ceil(65536/(s.mtu-s.head)), groups=s=>Math.ceil(s.pieces/s.batch);
  const cycles=s=>80+(s.enabled?12:60)*chunks(s);
  const off=lesson("nic-offload","NIC에게 일 넘기기","누가 자르고 누가 다시 모을까요?","TSO GRO MTU 오프로드 16비트 체크섬",
    {word:512,mtu:1500,head:0,pieces:45,batch:8,enabled:1,header:0,mode:1},[
    step("일 나누기","포장 작업을 맡겨요","발송대에서 상자를 나눠 포장하듯 CPU가 하던 일 일부를 네트워크 카드(NIC)에 맡겨요. 이걸 <b>오프로드</b>라고 해요.",null,
      ()=>path(["cpu","자료 준비"],["nic","자르기"],"wire"),()=>["방향","보내기"],"받는 쪽에서 패킷을 모으는 GRO는 보통 커널에서 해요."),
    step("체크섬","넘친 1을 아래에 더해요","검사할 두 16비트 값을 더해요. 16비트를 넘은 자리도 다시 더하고 비트를 뒤집으면 <b>체크섬</b>이 돼요.",
      s=>answer(pickN("0xFF00에 더할 값(십진수)","word",[1,255,256,512],s.word,""),`${hex(0xff00+s.word)} → 접은 합 ${hex(sum(s))} → <b>${hex(65535-sum(s))}</b>예요.`),
      s=>path(["pkt",hex(s.word)],["nic","16비트 합"],["screen","체크섬",{text:hex(65535-sum(s))}]),s=>["체크섬",hex(65535-sum(s))],"계산할 때 검사 칸은 0으로 둬요. 예를 들어 CPU 계산 40사이클을 카드에 요청하는 8사이클로 줄이면 32사이클을 아껴요."),
    step("보내기 TSO","마지막 한 조각도 세요","<b>TSO</b>는 큰 TCP 데이터를 NIC가 나눠 보내요. 64KiB(65,536바이트)를 한 조각 한도에 맞춰 나누고 올림해요.",
      s=>answer(pickN("MTU(바이트)","mtu",[1500,9000],s.mtu,"")+pickN("머리말 몫","head",[0,40],s.head,"B"),`⌈65,536 ÷ ${num(s.mtu-s.head)}⌉ = <b>${chunks(s)}조각</b>이에요.`),
      s=>path(["pkt","64KiB"],"nic",meter(chunks(s),45,chunks(s)+"조각")),s=>["전송 조각",chunks(s)+"개"],"0은 단순 계산이에요. 옵션 없는 IPv4와 TCP라면 MTU에서 두 머리말 40바이트를 빼요."),
    step("받기 GRO","이어진 조각을 모아 올려요","<b>GRO</b>는 같은 흐름에서 합칠 수 있는 조각을 모아요. 남은 조각도 한 번 올려요.",
      s=>answer(slide(s,"pieces","받은 조각",1,64,"개")+pickN("한 묶음 한도","batch",[1,4,8,16],s.batch,"개"),`${s.pieces} ÷ ${s.batch}을 올림해 상위 계층에 ${groups(s)}번 넘겨요.`),
      s=>path("nic",["ring",s.pieces+"조각",{open:(s.pieces-1)%16}],meter(groups(s),64,groups(s)+"번")),s=>["넘기는 횟수",groups(s)+"번"]),
    step("사이클","카드에 부탁하는 값도 들어요","예를 들어 준비에 80사이클, 조각마다 직접 처리하면 60, 맡기면 관리에 12사이클이 들어요.",
      s=>answer(choose(s,"enabled","TSO",["끄기","켜기"]),`80 + ${chunks(s)} × ${s.enabled?12:60} = <b>${num(cycles(s))}사이클</b>이에요.`),
      s=>compare(["직접","맡김"],[0,1].map(enabled=>cycles({...s,enabled})),80+60*chunks(s),s.enabled),s=>["CPU 비용",num(cycles(s))+"사이클"]),
    step("지원 범위","카드가 읽을 수 있나요?","예시 카드는 기본 머리말만 읽어요. 터널처럼 바깥 머리말을 덧씌우면 안쪽까지 찾아야 해요.",
      s=>answer(choose(s,"header","머리말",["기본","터널","새 형식"]),s.header?"이 카드는 형식을 몰라 CPU에서 처리해요.":"이 카드는 경계를 찾아 조각을 나눌 수 있어요."),
      s=>path("pkt",s.header?"cpu":"nic","wire"),s=>["자르는 곳",s.header?"CPU":"NIC"],"지원하는 터널과 기능 조합은 카드와 드라이버마다 달라요."),
    step("전후 비교","같은 자료로 켜고 꺼 봐요","예를 들어 16조각을 보내고 16조각을 받아요. GRO는 네 개씩 모아요. CPU가 직접 자르는 조각과 위로 올리는 횟수를 구분해요.",
      s=>answer(choose(s,"mode","켠 기능",["없음","TSO","GRO","둘 다"]),`CPU가 직접 자르는 몫은 ${s.mode&1?0:16}조각, 위로 올리는 횟수는 ${s.mode&2?4:16}번이에요.`),
      s=>compare(["직접 자르기","위로 전달"],[s.mode&1?0:16,s.mode&2?4:16],16,1),()=>["회선 송신","16조각"],"회선에 나가는 조각 수는 같아요. TCP가 데이터를 이어 주는 과정은 net 앱에서 봐요.")
  ]);

  const jobs=["표 찾기","암호화","가상 스위치","주문 정산"];
  const fit=s=>s.job===3?0:1, missed=s=>Math.max(0,s.flows-s.slots);
  const smart=lesson("smartnic","똑똑한 NIC","어떤 일을 카드 안에서 끝낼 수 있을까요?","SmartNIC 가상 스위치 흐름 표 전력",
    {kind:1,job:0,where:1,packet:0,flows:12,slots:8,resource:0},[
    step("카드 속 칩","접수대에서 판단도 해요","접수 직원이 명단을 보고 바로 길을 안내해요. <b>SmartNIC</b>는 작은 코어나 프로그램 가능한 칩으로 카드 안에서 규칙을 실행할 수 있어요.",null,
      ()=>path("wire","nic","smart","cpu"),()=>["규칙 실행","카드 속 칩"],"보통 이런 구조예요. 칩과 제조사(벤더)마다 지원하는 일과 연결 방식이 달라요."),
    step("처리 위치","가상 스위치를 어디에 둘까요?","가상 스위치는 한 컴퓨터 안의 여러 가상 컴퓨터로 패킷을 나눠 줘요. 예시에서는 두 곳 중 하나가 그 일을 맡아요.",
      s=>answer(choose(s,"kind","카드",["일반 NIC","SmartNIC"]),s.kind?"카드가 목적지를 골라 보내요.":"호스트 CPU가 목적지를 골라 보내요."),
      s=>path("nic",s.kind?"smart":"cpu",["srv","가상 컴퓨터"]),s=>["스위치 위치",s.kind?"카드":"호스트"]),
    step("일 분류","반복할 규칙이 있나요?","예시 카드는 표 검색, 암호화와 가상 스위치를 지원해요. 주문 내역은 앱만 볼 수 있어요.",
      s=>answer(choose(s,"job","맡길 일",jobs)+choose(s,"where","맡길 곳",["호스트 앱","카드"]),`${fit(s)===s.where?"잘 골랐어요.":"다시 골라 보세요."} ${fit(s)?"이 카드가 대신할 수 있는 일이에요.":"주문 내역을 읽는 앱이 필요해요."}`),
      s=>path(["pkt",jobs[s.job]],s.where?"smart":"app"),s=>["카드 지원",fit(s)?"가능":"불가"]),
    step("첫 패킷","표에 없으면 물어봐요","처음 보는 흐름이에요. 카드가 처리 방법을 모르면 호스트에 묻고, 호스트는 다음에 쓸 규칙을 카드에 넣어요.",null,
      ()=>path("pkt",["rules","일치 없음"],["cpu","규칙 결정"],["smart","등록"]),()=>["표 검색","실패"]),
    step("다음 패킷","같은 흐름을 다시 보내요","방금 본 방식을 따라가 봐요. 첫 패킷을 처리한 뒤에는 같은 흐름의 규칙이 표에 남아 있어요.",
      s=>answer(choose(s,"packet","패킷 순서",["첫째","둘째","셋째"]),s.packet?"표에서 목적지를 찾아 카드가 바로 보내요.":"규칙이 없어 호스트를 거쳐요."),
      s=>path(["pkt",`${s.packet+1}번째`],["rules",s.packet?"일치":"없음",{open:s.packet?0:-1}],s.packet?"smart":"cpu","app"),s=>["호스트 판단",s.packet?"생략":"필요"]),
    step("표가 꽉 차면","몇 흐름이 남을까요?","예를 들어 흐름마다 한 칸씩 써요. 먼저 넣은 규칙을 그대로 두고 남은 흐름은 호스트가 맡아요.",
      s=>answer(slide(s,"flows","흐름",1,32,"개")+pickN("표 크기","slots",[4,8,16],s.slots,"칸"),`카드에 ${Math.min(s.flows,s.slots)}개를 넣고 호스트가 ${missed(s)}개를 맡아요.`),
      s=>compare(["카드","호스트"],[s.flows-missed(s),missed(s)],32,1),s=>["빈칸",Math.max(0,s.slots-s.flows)+"칸"]),
    step("카드 비용","무엇을 더 살펴볼까요?","호스트 일이 줄어도 카드가 쓸 자원과 비용이 있어요. 같은 일을 처리하는 시스템 전체를 견줘요.",
      s=>answer(choose(s,"resource","살펴볼 것",["메모리","전력","가격"]),["규칙과 흐름별 상태가 카드 메모리에 들어가는지 봐요.","카드가 더 쓰는 전력과 호스트가 아낀 전력을 함께 재요.","카드 구입비와 줄어든 서버 비용을 견줘요."][s.resource]),
      s=>path("smart",["rules","cpu","srv"][s.resource]),s=>["비교 기준",["표 크기","전체 전력","총비용"][s.resource]])
  ],EX);
  const blocks=["읽기","표 찾기","동작","다시 쓰기"], devices=["nic","rules","smart","pkt"];
  const pipeline=s=>path(...Array.from(s.order,i=>[devices[i],blocks[i]]),...(s.order.length?[]:[["pkt","입력"]]));
  const matches=s=>[s.keyVal===12,Math.floor(s.keyVal/10)===1,s.keyVal>=12&&s.keyVal<=15][s.match];
  const pipe=lesson("p4-pipeline","파이프라인 직접 짜기(P4 개념)","머리말을 읽고 규칙을 찾아 출구를 골라요.","파서 P4 TCAM 접두어 일치 동작",
    {order:"",match:0,keyVal:12,port:0,offset:2,len:2,work:4,lookup:0},[
    step("조립 라인","작업대마다 한 가지씩 해요","공장의 조립 라인처럼 패킷도 여러 작업대를 지나가요. <b>P4</b>로 어떤 머리말을 읽고 어떤 표와 동작을 쓸지 표현할 수 있어요.",null,
      ()=>pipeline({order:"0123"}),()=>["첫 작업","파서로 읽기"],"칩과 제조사(벤더)마다 작업대 수와 쓸 수 있는 기능이 달라요."),
    step("블록 배치","처음부터 차례로 놓아 봐요","파서가 읽은 값으로 표를 찾아 동작을 정해요. 마지막에는 바뀐 머리말을 다시 패킷으로 만들어요.",
      s=>answer([2,0,3,1].map(i=>act("add"+i,blocks[i])).join("")+act("clear","비우기",1),
        !s.order?"먼저 읽기 블록을 놓으세요.":! "0123".startsWith(s.order)?"순서가 달라요. 비우고 다시 놓아 보세요.":s.order.length===4?"출구까지 길이 이어졌어요.":`다음은 ${blocks[s.order.length]} 차례예요.`),
      pipeline,s=>["놓은 블록",s.order.length+" / 4"]),
    step("새 머리말","몇 번째 바이트를 읽을까요?","첫 바이트 번호는 0이에요. 8바이트 머리말에서 앞부분을 건너뛰고 새 칸을 읽어 보세요.",
      s=>answer(slide(s,"offset","앞에서 건너뛰기",0,4,"B")+pickN("칸 길이","len",[1,2,4],s.len,"B"),`${s.offset}번부터 ${s.offset+s.len-1}번까지 읽어요.`),
      s=>({B:seq(8,i=>part("pack","byte"+i,(i-3.5)*73,0,{text:String(i),w:66,h:50,m:i>=s.offset&&i<s.offset+s.len?"sun":"steel"}))}),s=>["마지막 번호",s.offset+s.len-1+"번"]),
    step("일치 방식","어느 값까지 받아 줄까요?","두 자리 숫자로 연습해요. <b>접두어</b>는 앞부분만 같으면 돼요. 실제 주소에서는 앞쪽 비트를 비교해요.",
      s=>answer(choose(s,"match","규칙",["정확히 12","앞자리 1","12~15"])+slide(s,"keyVal","입력",10,25),matches(s)?"규칙에 맞아서 해당 동작을 골라요.":"맞는 항목이 없어 기본 동작을 골라요."),
      s=>path(["pkt",String(s.keyVal)],["rules",matches(s)?"일치":"기본",{open:matches(s)?0:-1}]),s=>["검색 결과",matches(s)?"일치":"불일치"]),
    step("표 바꾸기","같은 입력의 출구를 바꿔요","입력 12에 대응하는 출구 값을 새로 써 보세요. 처리 순서는 그대로 두고 표 항목만 고쳐요.",
      s=>answer(choose(s,"port","12 → 출구",["A","B","C"]),`다음 12번 패킷은 출구 ${"ABC"[s.port]}로 가요.`),
      s=>path(["pkt","12"],["rules","출구 표",{open:s.port}],["nic","출구 "+"ABC"[s.port],{m:["acc","green","violet"][s.port]}]),s=>["표 항목","12 → "+"ABC"[s.port]]),
    step("단계 한도","작업대에 다 들어갈까요?","예시 칩에는 표를 찾는 자리가 네 곳이에요. 앞의 결과가 필요한 검색을 한 자리에서 하나씩만 해요.",
      s=>answer(slide(s,"work","이어지는 검색",1,7,"번"),s.work>4?`${s.work-4}번이 남아요. 표를 합칠 수 있는지 살펴요.`:`${4-s.work}자리가 남아요.`),
      s=>compare(["자리","검색"],[4,s.work],7,1),s=>["한 번에 처리",s.work<=4?"가능":"자리 부족"]),
    step("기본 동작","표에 없을 때도 정해 둬요","예시 표에는 12만 등록했어요. 12는 A로 보내고 나머지는 호스트에 넘기기로 해요.",
      s=>answer(choose(s,"lookup","입력",["12","13"]),s.lookup?"기본 동작으로 CPU가 받아요.":"일치한 항목의 출구 A를 써요."),
      s=>path(["pkt",s.lookup?"13":"12"],"rules",s.lookup?"cpu":["nic","출구 A"]),s=>["동작",s.lookup?"호스트":"A로 전송"],"파이프라인과 일부 비트를 무시하고 찾을 수 있는 메모리인 TCAM은 netgear 앱에서 살펴봐요.")
  ],EX,{clear:s=>{s.order=""},...Object.fromEntries(blocks.map((_,i)=>["add"+i,s=>{if(!s.order.includes(i))s.order+=i}]))});

  const route=["wire","nic","ring","cpu","app"], names=route.map(k=>device[k][1]);
  const capacity=s=>[15,14,12,s.speed,10], minimum=s=>Math.min(...capacity(s));
  const weak=s=>names.filter((_,i)=>capacity(s)[i]===minimum(s)).join("·");
  const tools=["RSS","묶기","바이패스","오프로드"], clues=["링 가득","한 코어만 포화","복사 많음"];
  const bottle=lesson("bottleneck","병목 찾아 마무리","가장 느린 곳을 고친 뒤 다시 재 봐요.","처리량 병목 RSS 묶기 바이패스 오프로드",
    {pos:0,speed:6,sym:0,check:0,task:0,tool:0,fix:0,chapter:0},[
    step("길 따라가기","한 패킷의 발자국을 짚어요","병의 좁은 목이 물줄기를 막듯 처리량을 제한하는 곳이 <b>병목</b>이에요. 패킷이 지나는 곳을 하나씩 짚어 보세요.",
      s=>answer(choose(s,"pos","위치",names),["회선 속도와 프레임 길이가 도착 간격을 정해요.","카드가 받은 내용을 메모리에 써요.","완료된 칸이 처리 순서를 기다려요.","코어가 머리말을 보고 처리해요.","프로그램이 받은 자료를 써요."][s.pos]),
      s=>path(...route.map((k,i)=>[k,names[i],i===s.pos?{m:"sun",w:124,h:110,st:"busy",open:0}:{}])),s=>["현재 위치",names[s.pos]]),
    step("최솟값","가장 작은 수를 찾아요","예를 들어 초당 백만 개 단위로 처리 한도를 적었어요. 링은 칸을 넘겨주는 속도예요. 손실 없이 계속 보낼 수 있는 한도를 찾아요.",
      s=>answer(slide(s,"speed","코어 처리 한도",4,16)+table(names,[capacity(s)]),`가장 작은 값은 ${minimum(s)}이에요. ${weak(s)}에서 한도가 정해져요.`),
      s=>({B:chart(capacity(s),{sp:124,w:78,unit:12,tone:i=>capacity(s)[i]===minimum(s)?"bad":"acc"}),L:capacity(s).map((v,i)=>({id:"lb"+i,x:(i-2)*124,y:0,z:0,dy:62,text:names[i]}))}),s=>["전체 한도",minimum(s)+"백만 개/초"]),
    step("증상 짝짓기","어느 수치부터 볼까요?","증상은 단서예요. 짐작한 원인이 맞는지 확인할 측정값을 골라요.",
      s=>answer(choose(s,"sym","증상",clues)+choose(s,"check","먼저 볼 값",["링 소비율","큐별 부하","복사 바이트"]),s.sym===s.check?["들어오는 속도와 비우는 속도를 견줘요.","흐름이 한 큐에 몰렸는지 봐요.","메모리를 오간 양과 걸린 시간을 재요."][s.sym]:"증상이 나타난 지점과 더 가까운 값을 찾아보세요."),
      s=>path([["ring","cpu","app"][s.sym],clues[s.sym],{st:"busy",m:"bad"}],["screen","측정",{text:["RX","RSS","Bytes"][s.check]}]),s=>["관찰",clues[s.sym]]),
    step("도구 고르기","낭비가 생긴 곳을 겨냥해요","흐름은 여럿이고 카드가 필요한 기능을 지원해요. 커널을 거치지 않아도 되는 전용 앱이에요.",
      s=>answer(choose(s,"task","줄일 것",["큐 쏠림","반복 호출","커널 경유","CPU 분할"])+choose(s,"tool","도구",tools),s.task===s.tool?"목표에 맞아요. "+["흐름을 여러 큐로 나눠요.","여럿을 한 번에 불러 처리해요.","앱이 직접 링을 읽어요.","카드가 TCP 데이터를 잘라요."][s.task]:"어떤 일을 줄이는 도구인지 다시 살펴보세요."),
      s=>path("pkt",[["nic","ring","app","smart"][s.tool],tools[s.tool]]),s=>["선택",tools[s.tool]]),
    step("다시 재기","고친 뒤 병목이 옮겨 가요","예를 들어 코어는 초당 600만 개, 앱은 1,000만 개를 처리해요. 코어 처리 능력만 두 배로 높여 봐요.",
      s=>answer(choose(s,"fix","코어",["개선 전","개선 후"]),s.fix?"코어는 1,200만 개까지 처리해도 앱이 1,000만 개에서 막혀요.":"코어가 600만 개까지만 처리해요."),
      s=>compare(["코어","앱","전체"],[s.fix?12:6,10,s.fix?10:6],12,2),s=>["병목",s.fix?"앱":"코어"]),
    step("마지막 확인","속도와 지연을 함께 재요","같은 크기의 패킷을 같은 속도로 보내며 바꾸기 전후를 견줘요. 처리량이 늘어도 묶음을 기다리느라 늦은 패킷이 생길 수 있어요.",null,
      ()=>path(["nic","입력"],["screen","처리량",{data:[.2,.6,.7,.7]}],["time","p99",{t:.85}]),()=>["함께 확인","손실과 지연"],"버린 패킷이 많으면 도착한 것만 잰 지연은 짧아 보일 수도 있어요."),
    step("네 장 복습","다음 회선에서도 순서대로 봐요","회선에서 시작해 앱까지 따라왔어요. 장을 골라 각 지점에서 던질 질문을 다시 읽어 보세요.",
      s=>answer(choose(s,"chapter","돌아볼 장",["1장","2장","3장","4장"]),["패킷 사이에 몇 사이클이 있나요? 메모리를 기다릴 틈이 있나요?","링은 제때 비나요? 알림을 묶거나 직접 확인하면 어떨까요?","큐가 고르게 바쁜가요? 복사와 커널 경유를 줄일 수 있나요?","평균과 p99가 함께 줄었나요? 카드에 맡길 일이 남았나요?"][s.chapter]),
      s=>path(...[["wire","time","cpu"],["nic","ring","cpu"],["ring","cpu","app"],["smart","app","time"]][s.chapter]),s=>["점검",["시간 예산","링과 알림","분산과 복사","지연과 위임"][s.chapter]])
  ],EX);
  return [little,tail,off,smart,pipe,bottle];
})();
