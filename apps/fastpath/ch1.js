"use strict";

const [LINERATE,BUDGET,PKTMIX,MEMLAT,CPUCYC]=(()=>{
  // Gbps는 ns당 비트 수와 숫자가 같아요.
  const bits=f=>(f+20)*8, gap=(g,f=64)=>bits(f)/g, rate=(g,f=64)=>1e9/gap(g,f);
  const dec=(v,n=2)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
  const count=v=>num(v/1e4)+"만 개", ns=v=>dec(v)+"ns";
  const slide=(s,k,t,a,b,u,d=1)=>range(t,k,s[k],a,b,d,s[k]+u,a+u,b+u);
  const speed=s=>slide(s,"g","회선 속도",10,100,"G",5), frame=s=>slide(s,"f","프레임",64,1518,"B");
  const ui=(controls,answer)=>ctl(controls)+"<p>"+answer+"</p>";
  function step(n,h,b,c,hud,scene,r){
    return {n,h,k:c?"직접 해보기":"개념",b:"<p>"+b+"</p>",c,hud,scene,r};
  }
  function lesson(id,title,sub,key,init,steps,acts={},legend=SIM){
    return {id,title,sub,key,legend,init:()=>({step:0,...init()}),acts,steps,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:s=>steps[s.step].hud(s)};
  }
  // 각 물건의 이름표를 위아래로 나눠 배치해요.
  function view(items,flow){
    const B=items.map(([art,label,o,id],i)=>part(art,id||art+i,(i-(items.length-1)/2)*210,0,o));
    return {B,L:B.map((b,i)=>i%2?above(b,items[i][1],{dy:-52}):under(b,items[i][1])),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow})):[]};
  }
  const pack=(f,m="acc")=>["pack",dec(f)+"B",{w:66+f/16,d:62,h:48,m,text:dec(f)},"frame"];
  const cpu=(t,m="sun")=>["chip",t,{text:"CPU",m},"core"];
  const clock=(t,v)=>["clock",t,{h:114,t:Math.min(1,v),st:v>1?"bad":"ok"},"watch"];
  const bar=(t,v,m="acc",id="value")=>["bar",t,{h:Math.max(3,175*v),grow:1,m},id];
  const screen=t=>["monitor","계산 결과",{text:t,w:164,fs:18},"out"];
  const port=g=>["hub",g+"G",{m:"acc"},"port"];
  const flow=(g,f)=>go2(2.6-g/55,"sun",Math.ceil(rate(g,f)/2e7));
  const line=lesson("line-rate","회선이 쏟아내는 패킷 수","회선을 꽉 채우면 1초에 몇 개가 올까요?",
    "이더넷 프리앰블 간격 Gbps pps 비트",()=>({g:100,f:64,pre:0,idle:0,units:0,div:0}),[
    step("속도 읽기","G는 초당 몇 비트일까요?",
      "컨베이어 벨트가 짐을 나르듯 회선은 0과 1을 옮겨요. <b>회선 속도</b> 1G는 초당 10억 비트(1Gbps)예요.",
      s=>ui(pickN("회선","g",[10,25,100],s.g,"G"),"초당 10억 × "+s.g+" = <b>"+num(s.g*10)+"억 비트</b>예요."),
      s=>[["초당 비트",num(s.g*10)+"억",1]],
      s=>view([port(s.g),["server","받는 쪽",{st:s.g===100?"busy":"ok"},"rx"]],flow(s.g,64))),
    step("길이 더하기","빈틈도 시간을 차지해요",
      "패킷을 싸서 보내는 단위를 <b>프레임</b>이라고 해요. 64바이트(B)에 시작 신호와 다음 프레임까지의 틈을 더해 보세요.",
      s=>ui(picks("프리앰블과 시작 표시","pre",["빼기","8B 더하기"],s.pre)+picks("프레임 사이 간격","idle",["빼기","12B 더하기"],s.idle),
        "64 + "+8*s.pre+" + "+12*s.idle+" = <b>"+(64+8*s.pre+12*s.idle)+"B</b>. "+(s.pre&&s.idle?"한 개 몫을 다 셌어요.":"두 항목을 다 넣어 보세요.")),
      s=>[["지금 합계",64+8*s.pre+12*s.idle+"B",1]],
      s=>view([["mail","시작 8B",{m:s.pre?"sun":"steel"}],pack(64),["pad","간격 12B",{w:94,d:62,m:s.idle?"green":"steel"}]]),
      "간격은 12B를 보낼 만큼 쉬는 시간이에요. 앞뒤 프레임이 한 틈을 같이 써요."),
    step("단위 맞추기","바이트를 비트로 바꿔요",
      "길이를 자로 잴 때 눈금을 맞추죠. 회선 속도를 길이로 나누려면 길이도 비트로 읽어요. <b>1바이트는 8비트</b>예요.",
      s=>ui(pickN("84B에 곱할 수","units",[1,8,10],s.units,"배"),s.units?"84 × "+s.units+" = "+84*s.units+(s.units===8?"비트예요.":"이네요. 한 바이트의 비트 수를 다시 세어 보세요."):"한 바이트에 든 칸을 세어 보세요."),
      s=>[["한 개 몫","84B",0],["고른 배수",s.units?s.units+"배":"?",1]],
      s=>({B:seq(8,i=>part("pack","bit"+i,(i-3.5)*64,0,{m:s.units===10?"bad":i<s.units?"sun":"acc",text:String(i%2)}))})),
    step("초당 개수","한 개 몫으로 나눠요",
      "100G를 가득 채우면 초당 1,000억 비트가 지나가요. 64B 프레임 하나에 필요한 비트 수로 나눠 보세요.",
      s=>ui(pickN("나눌 수","div",[84,512,672],s.div,""),s.div?"초당 약 "+count(1e11/s.div)+". "+({84:"바이트를 비트로 바꿔요.",512:"시작 신호와 틈도 넣어요.",672:"1억 4,880만 개쯤 돼요."})[s.div]:"84 × 8을 골라 보세요."),
      s=>[["초당 계산값",s.div?count(1e11/s.div):"?",1]],
      s=>view([port(100),pack(64),screen(s.div?num(1e11/s.div):"?")],go2())),
    step("속도 바꾸기","속도가 열 배가 되면요?",
      "프레임을 64B로 맞췄어요. 한 개 몫이 672비트로 같으면 속도를 올린 만큼 초당 개수가 늘어요.",
      s=>ui(speed(s),num(s.g*10)+"억 ÷ 672 ≈ 초당 <b>"+count(rate(s.g))+"</b>. 10G의 "+s.g/10+"배예요."),
      s=>[["초당 패킷",count(rate(s.g)),1]],
      s=>view([port(s.g),bar("초당 "+count(rate(s.g)),s.g/100)])),
    step("큰 프레임","큰 짐은 몇 개나 갈까요?",
      "100G에서 프레임을 늘려 보세요. 매번 더하는 20B는 그대로예요.",
      s=>ui(frame(s),"("+num(s.f)+" + 20) × 8 = "+num(bits(s.f))+"비트라 초당 약 <b>"+count(rate(100,s.f))+"</b>예요."),
      s=>[["64B 때의",pct(84/(s.f+20)),1]],
      s=>view([pack(s.f),bar("초당 개수",84/(s.f+20)),port(100)])),
    step("내 회선","두 값을 함께 바꿔 봐요",
      "같은 개수를 보내려면 큰 프레임일수록 더 빠른 회선이 필요해요. 초당 천만 개를 넘겨 보세요.",
      s=>ui(speed(s)+frame(s),"초당 약 "+num(rate(s.g,s.f))+"개로 "+(rate(s.g,s.f)>1e7?"목표를 넘었어요.":"아직 부족해요.")),
      s=>[["한 개 몫",num(bits(s.f))+"비트",0],["초당",count(rate(s.g,s.f)),1]],
      s=>view([port(s.g),pack(s.f),["server","수신",{st:rate(s.g,s.f)>1e7?"busy":"ok"},"rx"]],flow(s.g,s.f)),
      "패킷을 주고받는 규칙은 net 앱에서 더 알아봐요.")
  ]);

  const budget=gap(100), jobs=[2,3,4], names=["머리말","표 찾기","전달"];
  const work=s=>jobs.reduce((v,t,i)=>v+t*s["j"+i],0);
  // 0.01ns 단위로 완료 시각을 저장해 경계에서 반올림 오차를 피해요.
  function queue(s){
    const pending=[]; let lost=0;
    for(let i=0;i<s.total;i++){
      const now=i*672;
      while(pending.length&&pending[0]<=now) pending.shift();
      if(s.step===4&&pending.length>=s.limit+1) lost++;
      else pending.push((pending.at(-1)??now)+s.cost*100);
    }
    return {wait:pending.length-1,lost};
  }
  function queueScene(s){
    const {wait,lost}=queue(s);
    const a=part("belt","belt",-70,0,{w:420}), b=part("chip","core",245,0,{m:wait?"sun":"green"});
    const B=[a,b,...seq(Math.min(10,wait),i=>part("pack","q"+i,115-i*41,0,{z:34,w:35,m:"acc"}))];
    if(lost) B.push(part("pack","drop",-140,155,{m:"bad",text:String(lost)}));
    return {B,L:[under(a,"대기 "+wait+"개"),above(b,"처리 중",{dy:-55})],W:[link(a,b,{flow:go2()})]};
  }
  const arrivals=s=>slide(s,"total","도착한 수",1,60,"개");
  const time=lesson("time-budget","패킷 하나에 쓸 수 있는 시간","다음 짐이 오기 전에 일을 끝낼 수 있을까요?",
    "나노초 ns 대기 줄 처리 시간 코어",()=>({g:100,f:64,light:1,total:20,cost:10,limit:4,j0:1,j1:0,j2:0,job:20}),[
    step("도착 간격","다음 패킷은 언제 올까요?",
      "벨트에서 짐을 하나씩 내린다고 생각해 봐요. 쉬지 않고 오는 두 짐의 시작 시각 차이가 한 사람이 쓸 <b>시간 예산</b>이에요.",
      s=>ui(speed(s),"64B 한 개 몫은 672비트예요. 1ns에 "+s.g+"비트씩 가니 672 ÷ "+s.g+" = 약 <b>"+ns(gap(s.g))+"</b>예요."),
      s=>[["도착 간격",ns(gap(s.g)),1]],
      s=>view([pack(64),clock(ns(gap(s.g)),10/s.g)],flow(s.g,64))),
    step("시간표","크기에 따라 표를 채워요",
      "회선을 꽉 채웠을 때예요. 크기를 바꾸면 한 개 몫을 각 속도로 나눈 결과가 표에 들어가요.",
      s=>ctl(frame(s))+table(["10G","25G","100G"],[[10,25,100].map(g=>ns(gap(g,s.f)))]),
      s=>[["한 개 몫",num(bits(s.f))+"비트",1]],
      s=>view([10,25,100].map(g=>bar(g+"G",gap(g,s.f)/1230,g===100?"sun":"acc","g"+g)))),
    step("빛의 거리","1ns는 얼마나 짧을까요?",
      "1초를 10억 조각으로 나누면 한 조각이 <b>1나노초(ns)</b>예요. 진공에서 빛이 약 30cm 가는 시간이에요.",
      s=>ui(pickN("시간","light",[1,6.72,67.2],s.light,"ns"),"빛이 약 30 × "+s.light+" = "+dec(30*s.light)+"cm 가요."),
      s=>[["거리",dec(.3*s.light)+"m",1]],
      s=>view([clock(ns(s.light),s.light/67.2),["globe",dec(.3*s.light)+"m"]],go2(.8))),
    step("밀리는 줄","조금씩 늦으면 쌓여요",
      "100G에서 64B가 6.72ns마다 와요. 한 번에 하나씩 처리해요. 마지막 짐이 막 왔을 때 기다리는 수를 세어 봐요.",
      s=>ui(slide(s,"cost","처리 시간",4,20,"ns")+arrivals(s),"처리 중인 하나를 빼면 <b>"+queue(s).wait+"개</b>가 기다려요."),
      s=>[["대기",queue(s).wait+"개",1]],queueScene,"그림에는 앞쪽 열 개까지만 보여요."),
    step("가득 찬 줄","설 자리가 없으면 버려요",
      "앞에서 정한 처리 시간을 써요. 기다릴 칸이 꽉 차면 새로 온 패킷을 버려요.",
      s=>ui(slide(s,"limit","대기 한도",1,10,"칸")+arrivals(s),"하나에 "+s.cost+"ns가 걸려요. 지금까지 "+queue(s).lost+"개를 버렸어요."),
      s=>[["대기",queue(s).wait+"개",0],["버림",queue(s).lost+"개",1]],queueScene),
    step("할 일","6.72ns 안에 뭘 할까요?",
      "예를 들어 머리말 읽기 2ns, 표 찾기 3ns, 전달 4ns가 걸려요. 차례로 할 일을 골라 보세요.",
      s=>ui(names.map((t,i)=>act("toggle"+i,(s["j"+i]?"✓ ":"")+t,!s["j"+i])).join(""),
        "합계 "+work(s)+"ns로 예산을 "+(work(s)>budget?"넘었어요.":"넘지 않아요.")),
      s=>[["선택한 일",work(s)+"ns",1]],
      s=>view(names.map((t,i)=>[["doc","drawers","hub"][i],t,{m:s["j"+i]?"sun":"steel"}]))),
    step("나눠 맡기","몇 명이 번갈아 맡을까요?",
      "일꾼인 <b>코어</b>가 패킷을 한 개씩 돌아가며 맡아요. 둘이면 자기 차례까지 13.44ns가 생겨요.",
      s=>ui(slide(s,"job","한 개 처리",1,40,"ns"),s.job+" ÷ 6.72를 올리면 최소 <b>"+Math.ceil(s.job/budget)+"개</b>가 필요해요."),
      s=>[["필요한 코어",Math.ceil(s.job/budget)+"개",1]],
      s=>cores(Math.ceil(s.job/budget)),"일을 고르게 나누고 나누는 시간은 뺐어요.")
  ],Object.fromEntries(names.map((_,i)=>["toggle"+i,s=>{s["j"+i]^=1;}])));
  function cores(n){
    const cols=Math.min(n,6), rows=Math.ceil(n/cols);
    const B=seq(n,i=>part("chip","core"+i,(i%cols-(cols-1)/2)*96,(Math.floor(i/cols)-(rows-1)/2)*94,{w:74,d:74,text:String(i+1),m:i%2?"green":"sun"}));
    return {B,L:[under(B.at(-1),n+"개")]};
  }
  const avg=s=>(64*s.small+1518*(100-s.small))/100;
  const pps=s=>rate(100,avg(s)), mixCtl=s=>slide(s,"small","64B 개수 비율",0,100,"%",10);
  const copy=s=>pps(s)*avg(s)/1e9;
  function belt(s){
    const B=[part("belt","belt",0,0,{w:610})];
    for(let i=0;i<10;i++){
      const small=i<s.small/10;
      B.push(part("pack","q"+i,(i-4.5)*58,0,{z:34,w:small?28:52,h:small?22:46,m:small?"sun":"acc"}));
    }
    return {B,L:[under(B[0],"평균 "+dec(avg(s))+"B",{dy:120})]};
  }
  const mix=lesson("packet-mix","패킷 크기가 섞이면","100G를 채워도 일의 양은 달라져요.",
    "평균 프레임 크기 비율 헤더 복사",()=>({small:50,kind:0,checks:1,passes:1,test:1}),[
    step("양 끝","작은 짐이 더 바쁠 수 있어요",
      "상자마다 도장을 찍는다면 같은 트럭에 작은 상자를 가득 실을 때 가장 바빠요. 100G에서 두 크기를 견줘 봐요.",
      s=>ui(picks("한 종류만 보내기","kind",["64B","1518B"],s.kind),"초당 약 "+count(rate(100,s.kind?1518:64))+"에 도장을 찍어요."),
      s=>[["초당 개수 차이",dec(1538/84)+"배",0]],
      s=>view([pack(s.kind?1518:64),bar("초당 개수",s.kind?84/1538:1)])),
    step("섞기","열 개 중 몇 개가 작나요?",
      "노란 짐은 64B, 파란 짐은 1518B예요. <b>개수 비율</b>을 정해 보세요. 절반씩 담아도 차지하는 자리는 달라요.",
      s=>ui(mixCtl(s),"작은 짐 "+s.small/10+"개와 큰 짐 "+(10-s.small/10)+"개를 합치면 "+num(avg(s)*10)+"B예요."),
      s=>[["작은 짐",s.small/10+"개",1]],belt),
    step("평균 길이","열 개의 길이를 나눠요",
      "두 크기에 각각 개수를 곱해서 더해요. 열 개로 나누면 <b>평균 크기</b>가 나와요.",
      s=>ui(mixCtl(s),"("+64*s.small/10+" + "+1518*(10-s.small/10)+") ÷ 10 = "+dec(avg(s))+"B예요. 틈과 시작 신호까지 평균 "+dec(avg(s)+20)+"B예요."),
      s=>[["평균 한 개 몫",dec(bits(avg(s)))+"비트",1]],
      s=>view([pack(64,"sun"),bar("평균 "+dec(avg(s))+"B",avg(s)/1518),["pack","1518B",{w:150,h:54,m:"acc"}]])),
    step("두 속도","초당 비트 수도 같을까요?",
      "100G를 평균 한 개 몫으로 나눠요. 다시 프레임 비트 수만 곱하면 시작 신호와 틈을 뺀 속도가 나와요.",
      s=>ui(mixCtl(s),"초당 약 "+count(pps(s))+" × 평균 "+dec(avg(s)*8)+"비트 ≈ <b>"+dec(copy(s)*8)+"Gbps</b>예요."),
      s=>[["회선","100G",0],["프레임",dec(copy(s)*8)+"G",1]],
      s=>view([port(100),bar("프레임",copy(s)*8/100),bar("시작과 틈",1-copy(s)*8/100,"sun","extra")])),
    step("머리말","한 개마다 한 번씩 읽어요",
      "상자 겉의 주소처럼 패킷 앞에 붙은 정보가 <b>헤더</b>예요. 한 개마다 한 번 읽으면 작은 짐도 큰 짐도 한 번이에요.",
      s=>ui(mixCtl(s)+pickN("패킷당 검사","checks",[1,2,3],s.checks,"번"),"초당 약 "+num(pps(s)*s.checks)+"번 검사해요."),
      s=>[["초당 패킷",count(pps(s)),1]],
      s=>view([pack(avg(s)),["doc","헤더"],cpu(s.checks+"번 검사")],flow(100,avg(s)))),
    step("복사","복사는 바이트를 세요",
      "프레임 전체를 옮긴다면 큰 짐 하나가 더 비싸요. 초당 개수에 평균 바이트와 복사 횟수를 곱해요.",
      s=>ui(mixCtl(s)+pickN("복사","passes",[0,1,2],s.passes,"번"),"초당 "+dec(copy(s)*s.passes)+"GB를 복사해요. 헤더는 한 번씩 읽으면 초당 "+num(pps(s))+"번이에요."),
      s=>[["초당 복사",dec(copy(s)*s.passes)+"GB",1]],
      s=>view([pack(avg(s)),["drawers","복사본",{m:s.passes?"sun":"steel"}],bar("복사량",copy(s)*s.passes/25)],s.passes?go2(2,"sun",s.passes):null)),
    step("시험 조건","무엇을 시험할까요?",
      "초당 처리할 수 있는 개수의 한계를 보려면 보통 최소 크기로 시험해요. 실제 일을 가늠할 때는 평소 비율도 써 봐요.",
      s=>ui(picks("100G 시험","test",["최소 크기","반반","큰 것만"],s.test),"초당 약 "+count(rate(100,[64,791,1518][s.test]))+". "+["개수 부담이 가장 커요.","두 크기를 같은 수로 섞었어요.","프레임 복사량이 가장 커요."][s.test]),
      s=>[["작은 짐",[100,50,0][s.test]+"%",1]],
      s=>belt({small:[100,50,0][s.test]}))
  ]);

  const latency=[1/3,4/3,80], places=["레지스터","L1 캐시","메인 메모리"];
  const source=s=>picks("읽을 곳","src",places,s.src);
  const storage=(i,on)=>[["chip","drawers","server"][i],places[i],{m:on?"sun":"steel",text:i===0?"R":undefined},"mem"+i];
  const capacity=s=>s.kib*1024/s.entry;
  const memory=lesson("mem-latency","메모리는 얼마나 느릴까","가까운 서랍에서 바로 찾으면 얼마나 아낄까요?",
    "레지스터 캐시 적중 실패 메인 메모리 L1",()=>({src:1,cache:[],last:"",hit:false,hits:0,reads:0,g:100,entry:32,kib:32,miss:5}),[
    step("거리","손안과 창고는 달라요",
      "손에 쥔 값은 <b>레지스터</b>, 책상 서랍은 <b>L1 캐시</b>, 먼 창고는 메인 메모리라고 생각해 봐요. 예를 들어 이런 차이가 나요.",
      null,()=>[["비교할 예산","6.72ns",1]],
      ()=>view(places.map((_,i)=>storage(i,true))),
      "예를 들어 레지스터는 한 박자쯤, L1은 몇 박자, 메인 메모리는 수십~100ns 안팎이 걸릴 수 있어요."),
    step("시간표","한 박자를 시간으로 읽어요",
      "CPU의 한 박자를 <b>사이클</b>이라고 해요. 예를 들어 1ns에 세 박자라면 어느 곳이 예산보다 느릴까요?",
      s=>ctl(source(s))+table(places,[["1사이클","4사이클","80ns"]])+"<p>선택한 곳은 약 "+dec(latency[s.src],3)+"ns예요.</p>",
      s=>[["읽는 시간 예시",ns(latency[s.src]),1]],
      s=>view(places.map((_,i)=>storage(i,s.src===i)))),
    step("주소 읽기","같은 주소를 다시 눌러요",
      "서랍에 값이 있으면 <b>캐시 적중</b>, 없으면 <b>실패</b>예요. 두 칸이 차면 가장 오래 안 쓴 값을 빼요.",
      s=>ui('<div class="picks">'+["A","B","C","비우기"].map(t=>'<button type="button" data-act="'+(t==="비우기"?"clear":"read"+t)+'">'+t+'</button>').join("")+'</div>',
        s.last?s.last+" 읽기 "+(s.hit?"적중! 서랍에서 찾았어요.":"실패! 창고에서 가져왔어요.")+" 최근에 쓴 순서는 "+s.cache.join(", ")+"예요.":"A, B, A, C 순서로 눌러 보세요."),
      s=>[["적중",s.hits+" / "+s.reads,1]],
      s=>view([["server","창고",{st:s.last&&!s.hit?"busy":"ok"},"mem2"],["drawers",s.cache.join(" · ")||"빈 캐시",{c:2,r:1,open:s.last?0:-1,m:s.hit?"green":"sun"},"mem1"],cpu(s.last||"주소 선택")],s.last&&!s.hit?go2():null)),
    step("예산 비율","한 번 읽으면 몇 몫일까요?",
      "예를 들어 한 번 읽는 시간을 100G의 64B 예산으로 나눠요. 한 몫을 넘으면 다음 패킷이 먼저 와요.",
      s=>ui(source(s),ns(latency[s.src])+" ÷ 6.72ns ≈ "+dec(latency[s.src]/budget)+"몫이에요."),
      s=>[["예산 대비",dec(100*latency[s.src]/budget)+"%",1]],
      s=>view([storage(s.src,true),clock("예산 한 몫",latency[s.src]/budget)])),
    step("읽기 횟수","한 번씩 차례로 읽어요",
      "다른 일을 쉬고 앞의 읽기가 끝나야 다음 읽기를 시작해요. 예산을 예시 시간으로 나눈 뒤 소수점 아래를 버려요.",
      s=>ui(speed(s)+source(s),ns(gap(s.g))+" 안에 최대 "+Math.floor(gap(s.g)/latency[s.src])+"번 끝내요."),
      s=>[["64B 예산",ns(gap(s.g)),1]],
      s=>view([storage(s.src,true),screen(Math.floor(gap(s.g)/latency[s.src])+"번")])),
    step("표 넣기","서랍에 몇 칸이 들어갈까요?",
      "예를 들어 캐시 일부를 표에 써요. 1KiB는 1,024B예요. 한 칸이 작아지면 더 많은 주소를 기억해요.",
      s=>ui(pickN("쓸 공간","kib",[16,32,64],s.kib,"KiB")+pickN("한 칸","entry",[16,32,64],s.entry,"B"),num(s.kib*1024)+" ÷ "+s.entry+" = 최대 "+num(capacity(s))+"칸이에요."),
      s=>[["표 크기",num(capacity(s))+"칸",1]],
      s=>view([["doc",s.entry+"B"],["drawers",s.kib+"KiB",{r:s.kib/8,c:128/s.entry},"mem1"]]),
      "다른 자료도 자리를 써요. 캐시의 구조는 kernel·os 앱에서 이어 봐요."),
    step("평균 대기","가끔 멀리 다녀오면요?",
      "예를 들어 100번 중 몇 번을 놓칠까요? 적중은 약 1.33ns, 실패는 총 80ns로 잡아 평균을 내요.",
      s=>ui(slide(s,"miss","실패",0,100,"번"),"평균 "+ns(wait(s))+"로 6.72ns "+(wait(s)>budget?"밖이에요.":"안이에요.")),
      s=>[["평균 읽기",ns(wait(s)),1]],
      s=>view([storage(1,s.miss<100),bar("평균 대기",wait(s)/80,wait(s)>budget?"bad":"green"),storage(2,s.miss>0)]))
  ],{...Object.fromEntries(["A","B","C"].map(t=>["read"+t,s=>{
    s.last=t; s.hit=s.cache.includes(t); s.reads++; if(s.hit)s.hits++;
    s.cache=[t,...s.cache.filter(x=>x!==t)].slice(0,2);
  }])),clear:s=>{s.last="";s.cache=[];s.hit=false;s.reads=s.hits=0;}},EX);
  function wait(s){return ((100-s.miss)*latency[1]+s.miss*latency[2])/100;}
  const hz=s=>slide(s,"ghz","클럭",1,5,"GHz"), cycles=s=>gap(s.g)*s.ghz;
  const one=s=>s.ghz*1e9/s.cost, need=s=>Math.ceil(s.cost*s.g/(672*s.ghz));
  const expense=s=>slide(s,"cost","패킷당 일",20,600,"사이클",20);
  const cycle=lesson("cpu-cycles","코어의 사이클 예산","나노초를 CPU의 박자로 바꿔 봐요.",
    "GHz 클럭 명령 수 IPC 처리량 코어 수",()=>({ghz:3,g:100,ipc:2,kernel:600,cost:200,n:4,note:""}),[
    step("한 박자","1ns에 몇 박자를 칠까요?",
      "메트로놈처럼 CPU도 박자에 맞춰 일해요. 한 박자가 <b>사이클</b>이에요. 예를 들어 3GHz면 초당 30억 박자예요.",
      s=>ui(hz(s),"1ns에 "+s.ghz+"번이니 한 박자는 1 ÷ "+s.ghz+" ≈ "+dec(1/s.ghz,3)+"ns예요."),
      s=>[["한 사이클",ns(1/s.ghz),1]],
      s=>view([clock("1ns",1/s.ghz),cpu(s.ghz+"GHz")],go2(1,"sun",s.ghz))),
    step("박자 세기","한 개에 몇 박자가 있나요?",
      "64B 프레임이 연달아 와요. 도착 간격에 1ns당 박자 수를 곱하면 <b>사이클 예산</b>이 나와요.",
      s=>ui(speed(s)+hz(s),ns(gap(s.g))+" × "+s.ghz+" = "+dec(cycles(s))+"사이클이에요."),
      s=>[["패킷당",dec(cycles(s))+"사이클",1]],
      s=>view([pack(64),clock(ns(gap(s.g)),10/s.g),cpu(s.ghz+"GHz")],flow(s.g,64))),
    step("명령 수","한 박자에 둘도 끝내요",
      "CPU에 시키는 작은 일 하나가 <b>명령</b>이에요. 함께 할 일이 있으면 한 박자에 여러 명령을 끝낼 수도 있어요.",
      s=>ui(pickN("박자당 평균 명령","ipc",[0.5,1,2,4],s.ipc,"개"),dec(cycles(s))+"사이클 × "+s.ipc+" ≈ "+num(cycles(s)*s.ipc)+"개예요."),
      s=>[["회선",s.g+"G",0],["클럭",s.ghz+"GHz",1]],
      s=>view([cpu("한 박자"),bar("평균 "+s.ipc+"개",s.ipc/4)]),"메모리를 기다리는 동안은 끝내는 명령이 적을 수 있어요."),
    step("커널 경로","예산보다 얼마나 클까요?",
      "운영체제의 중심인 <b>커널</b>을 거치며 여러 검사를 해요. 예를 들어 한 개에 수백에서 수천 사이클이 들 수 있어요.",
      s=>ui(pickN("예시 비용(사이클)","kernel",[300,600,2000],s.kernel,""),s.kernel+" ÷ "+dec(cycles(s))+" ≈ 예산의 "+dec(s.kernel/cycles(s))+"배예요."),
      s=>[["예산",dec(cycles(s))+"사이클",1]],
      s=>view([cpu("코어"),bar("예산",cycles(s)/2000),bar("커널 예시",s.kernel/2000,"sun","kernel")])),
    step("한 코어","초당 처리량을 구해요",
      "한 코어가 패킷 처리에만 매달려요. 초당 박자 수를 패킷 하나에 쓰는 박자 수로 나눠 보세요.",
      s=>ui(expense(s),s.ghz*10+"억 ÷ "+s.cost+" ≈ 초당 "+num(one(s))+"개예요."),
      s=>[["클럭",s.ghz+"GHz",0],["한 코어",count(one(s))+"/초",1]],
      s=>view([cpu(s.ghz+"GHz"),screen(num(one(s)))],go2(1.5,"sun",Math.ceil(120/s.cost)))),
    step("부족한 몫","코어를 얼마나 늘릴까요?",
      "예를 들어 같은 코어에 일을 고르게 나눠요. 필요한 초당 개수를 한 코어 처리량으로 나눠 올려요.",
      s=>ui(slide(s,"n","코어 수",1,30,"개"),s.g+"G에 최소 "+need(s)+"개가 필요해요. "+(s.n>=need(s)?"목표를 채웠어요.":need(s)-s.n+"개가 더 필요해요.")),
      s=>[["초당 합계",count(one(s)*s.n),1],["목표",count(rate(s.g)),0]],
      s=>cores(s.n),"코어끼리 같은 메모리를 쓰면 계산보다 더 필요할 수도 있어요."),
    step("목표 적기","내 회선의 예산을 적어 봐요",
      "64B 기준으로 목표를 잡아요. 필요한 코어 수와 줄이고 싶은 일을 적어 보세요.",
      s=>ui(speed(s)+editor("내 계획","note",s.note,2),ns(gap(s.g))+"마다 한 개예요. "+s.ghz+"GHz에서 "+s.cost+"사이클씩 쓰면 최소 "+need(s)+"개가 필요해요."),
      s=>[["초당",count(rate(s.g)),0],["한 코어 예산",dec(cycles(s))+"사이클",1]],
      s=>view([port(s.g),clock(ns(gap(s.g)),10/s.g),cpu(need(s)+"개")],flow(s.g,64)))
  ]);
  return [line,time,mix,memory,cycle];
})();
