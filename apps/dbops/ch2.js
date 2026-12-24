"use strict";
const [PARTKINDS, PARTPRUNE, PARTLIFE, SHARDKEY, RESHARD] = (()=>{
  // 각 단계의 계산을 그림과 풀이, 위쪽 숫자판에서 함께 써요.
  const lesson=(id,title,sub,key,initial,steps,acts={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...initial}),acts,steps,
    goals:steps.flatMap((s,i)=>[0,1,3,5,6].includes(i)?[[s.h,i]]:[]),
    hud:S=>steps[S.step].hud(S)
  });
  const step=(n,h,b,hud,scene,c,r,legend=SIM)=>({
    n,h,b:"<p>"+b+"</p>",hud,scene,c,r,legend,k:c?"직접 해보기":"개념"
  });
  const stat=(a,b,c,d)=>[[a,String(b),1],...(c?[[c,String(d),0]]:[])];
  const explain=(control,msg)=>ctl(control)+"<p>"+msg+"</p>";
  const slide=(S,k,label,min,max,unit,inc=1)=>range(label,k,S[k],min,max,inc,S[k]+unit,min+unit,max+unit);
  const months=seq(4,i=>(i+1)+"월"), servers=["A","B","C"];
  const fan=(src,text,labels,active,kind="db",options=()=>({}))=>{
    const a=part(src,"from"+src,-260,0,src==="doc"?{w:68,h:82}:{});
    const v=labels.map((t,i)=>part(kind,kind+i,125,(i-(labels.length-1)/2)*145,
      {w:80,d:70,h:kind==="server"?102:70,m:active(i)?"acc":"off",...options(i)}));
    return {B:[a,...v],L:[under(a,text),...v.map((b,i)=>under(b,labels[i],{tone:active(i)?"sun":"mute"}))],
      W:v.map((b,i)=>link(a,b,{at:-72,flow:active(i)?go2(1.5):null}))};
  };
  const lineUp=(items,flow=true)=>{
    const B=items.map(([art,t,o],i)=>part(art,art+i,(i-(items.length-1)/2)*(items.length===2?310:192),0,o));
    return {B,L:B.map((b,i)=>i%2?above(b,items[i][1]):under(b,items[i][1])),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  };
  const plot=(labels,values,unit,scale,color)=>{
    const B=chart(values,{sp:166,w:82,d:76,min:0.3,unit:scale,tone:color});
    return {B,L:B.flatMap((b,i)=>[under(b,labels[i]),above(b,num1(values[i])+unit)]),V:[[0,0,195]]};
  };

  // 같은 주문도 나누는 기준에 따라 다른 곳에 들어가요.
  const regions=["서울","부산","대구","인천"], zones=["수도권","영남"], bins=["0번","1번","2번"];
  const target=S=>[null,+(S.day>31),zone(S),S.no%3][S.step];
  const placed=S=>S.dest===target(S);
  const routeRow=(S,src,rowName,labels,art="db")=>fan(src,rowName,labels,
    i=>placed(S)&&i===S.dest,art,i=>({
      hit:["dest",i],m:i!==S.dest?"steel":placed(S)?"acc":"bad",
      ...(art==="drawers"?{r:2,c:2,open:i===S.dest&&placed(S)?0:-1}:{})
    }));
  const assign=(S,control,labels,hint)=>explain(control+GAP+picks("넣을 조각","dest",labels,S.dest),
    S.dest<0?"조각을 골라 주문 한 줄을 넣어 보세요.":(placed(S)?"넣었어요! ":"다시 골라 봐요. ")+hint);
  const status=S=>stat("주문 한 줄",S.dest<0?"대기":placed(S)?"배정 완료":"조건 불일치");
  const kinds=lesson("partition-kinds","파티셔닝 세 가지","주문 한 줄이 들어갈 자리를 찾아봐요.",
    "파티션 키 범위 목록 해시 PostgreSQL MySQL",{dest:-1,day:28,city:1,no:17,answer:-1,keyPick:0},[
    step("한 표","서랍은 여럿, 주문 표는 하나",
      "서랍장 하나에 주문서를 달마다 따로 넣어요. 이렇게 표를 나누는 일을 <b>파티셔닝</b>, 나눈 조각을 <b>파티션</b>이라고 해요. 앱은 주문 표 하나에 새 줄을 넣어요.",
      ()=>stat("주문 표","1개","조각","3개"),()=>fan("drawers","주문 표",months.slice(0,3),()=>true),null,null,EX),
    step("범위","자정에 서랍이 바뀌어요",
      "<b>범위</b>로 나눌 땐 시작은 넣고 다음 달 첫날은 빼기로 해요. 주문 날짜를 바꿔 한 줄씩 넣어 보세요.",
      status,S=>routeRow(S,"doc",date(S),months.slice(0,2),"drawers"),
      S=>assign(S,range("주문일","day",S.day,28,34,1,date(S),"1월 28일","2월 3일"),months.slice(0,2),
        S.day<=31?"2월 1일 전이라 1월에 속해요.":"2월 1일부터는 2월 조각에 속해요.")),
    step("목록","도시 이름을 찾아 넣어요",
      "<b>목록</b> 방식은 같은 곳에 둘 값을 미리 적어요. 서울과 인천은 수도권, 부산과 대구는 영남 조각에 넣어요.",
      status,S=>routeRow(S,"pack",regions[S.city],zones),
      S=>assign(S,picks("배송지","city",regions,S.city),zones,regions[S.city]+" 주문은 "+zones[zone(S)]+" 목록에 있어요."),
      "받을 조각이 없는 도시는 입력할 때 오류가 날 수 있어요."),
    step("해시","번호를 세 곳에 흩어 놓아요",
      "<b>해시</b>는 값을 숫자로 바꿔 흩어 놓아요. 여기서는 간단히 주문 번호를 3으로 나눈 나머지를 써요.",
      status,S=>routeRow(S,"chip",S.no+"번 주문",bins),
      S=>assign(S,slide(S,"no","주문 번호",10,25,"번"),bins,S.no+" = 3 × "+Math.floor(S.no/3)+" + <b>"+S.no%3+"</b>예요."),
      "3의 배수만 오면 한곳에 몰려요."),
    step("직접 배정","같은 주문을 다시 나눠 봐요",
      "2월 3일 서울로 보낼 19번 주문이에요. 이번에는 <b>주문 번호를 3으로 나눈 나머지</b>로 넣을 곳을 골라요.",
      S=>stat("배정",S.answer<0?"대기":S.answer===19%3?"성공":"다시 선택"),
      S=>fan("doc","19번 주문",bins,i=>i===S.answer&&i===19%3,"db",i=>i===S.answer&&i!==1?{m:"bad"}:{}),
      S=>explain(picks("넣을 조각","answer",bins,S.answer),S.answer<0?"날짜와 배송지는 잠시 가려도 돼요.":S.answer===1?"맞아요. 19 = 3 × 6 + 1이라 1번에 넣었어요.":"그곳에는 넣을 수 없어요. 19에서 18을 빼 보세요.")),
    step("키 고르기","한 달치 주문을 모으려면",
      "어느 조각에 넣을지 정하는 기준을 <b>파티션 키</b>라고 해요. 매달 주문을 한꺼번에 꺼낸다면 어떤 기준이 좋을까요?",
      S=>stat("2월 조회",S.keyPick?"1조각":"3조각"),
      S=>fan("laptop","2월 조회",S.keyPick?months.slice(0,3):bins,i=>!S.keyPick||i===1),
      S=>explain(picks("나누는 기준","keyPick",["번호 해시","주문일 범위"],S.keyPick),S.keyPick?"2월 주문을 한곳에서 꺼낼 수 있어요.":"2월 주문 번호가 세 곳에 섞여 있을 수 있어요.")),
    step("두 제품","조각을 어떻게 정할까요?",
      "PostgreSQL의 <b>선언형 파티션</b>은 부모 표에 나누는 기준을 정하고 자식 표마다 받을 범위를 붙여요. MySQL에서는 주문 표를 정의할 때 조각별 경계를 함께 적을 수 있어요.",
      ()=>stat("공통점","키로 배정"),()=>lineUp([["drawers","PostgreSQL",{r:3,c:1}],["db","MySQL",{h:120,n:3}]],false),
      null,"두 제품 모두 범위·목록·해시 방식을 쓸 수 있어요. 세부 문법과 제약은 버전마다 달라요.",EX)
  ]);
  kinds.enter=S=>{S.dest=-1;};
  kinds.changed=(S,k)=>{if(["day","city","no"].includes(k)) S.dest=-1;};
  function date(S){return S.day<=31?"1월 "+S.day+"일":"2월 "+(S.day-31)+"일";}
  function zone(S){return [0,1,1,0][S.city];}

  const read=(n,src="laptop",start=0)=>fan(src,"주문 조회",months,i=>i>=start&&i<start+n);
  const count=n=>stat("읽는 조각",n+" / 4","건너뜀",4-n+"개");
  const prune=lesson("partition-prune","가지치기","건너뛸 수 있는 달을 직접 찾아봐요.",
    "파티션 키 조건 함수 실행 계획 EXPLAIN",{end:2,guess:-1,filter:0,rows:5,span:1,fn:0,pieces:12,plan:-1},[
    step("가지치기","열기 전에 빼도 되는 서랍",
      "1월부터 4월까지 주문을 달별로 뒀어요. 3월 주문을 찾을 때 다른 달은 열 필요가 없어요. 조건을 보고 이런 조각을 미리 빼는 게 <b>가지치기</b>예요.",
      ()=>count(1),()=>read(1,"monitor",2)),
    step("직접 세기","끝 날짜에 걸친 달도 세요",
      "2월 15일부터 마지막 날까지 찾아요. 색이 든 조각을 세어 보세요. 주문이 하루만 걸쳐도 그 달을 열어요.",
      S=>stat("시작","2월 15일","끝",ends[S.end]),
      S=>fan("doc",S.guess<0?"주문 조회":"내 답 "+S.guess+"개",months,i=>i>=1&&i<=S.end+1,
        "db",i=>S.guess===S.end+1&&i>=1&&i<=S.end+1?{m:"green"}:{}),
      S=>explain(picks("마지막 날 포함","end",ends,S.end)+GAP+pickN("몇 조각일까요?","guess",[1,2,3,4],S.guess,"개"),
        S.guess<0?"1월은 건너뛰어요.":(S.guess===S.end+1?"맞아요. ":"다시 세어 봐요. ")+months.slice(1,S.end+2).join(", ")+"을 열어요.")),
    step("키 빼기","사용자 번호만 알면 어떨까요?",
      "7번 사용자의 주문을 찾아요. 주문일 조건을 붙여 보세요.",
      S=>count(S.filter?1:4),S=>read(S.filter?1:4,"laptop",S.filter?2:0),
      S=>explain(picks("조회 조건","filter",["7번","7번 + 3월"],S.filter),S.filter?"3월만 읽어요. 다른 달 주문은 결과에서도 빠져요.":"네 달을 살펴야 7번의 주문을 놓치지 않아요.")),
    step("읽는 줄","얼마나 덜 읽었을까요?",
      "각 달에 같은 수의 주문이 있어요. 선택한 조각 안에서는 처음부터 끝까지 읽는다고 해요.",
      S=>stat("읽는 줄",big(S.rows*S.span*10000),"건너뛴 줄",big(S.rows*(4-S.span)*10000)),
      S=>plot(months,seq(4,i=>i<S.span?S.rows:0),"만",16,()=>"acc"),
      S=>explain(slide(S,"rows","달마다 쌓인 주문",1,10,"만 줄")+slide(S,"span","1월부터 읽을 기간",1,4,"개월"),
        S.rows+"만 줄 × "+S.span+"개월 = <b>"+S.rows*S.span+"만 줄</b>을 읽어요."),
      "조각 안에서도 인덱스로 필요한 줄을 찾으면 실제 읽는 양은 더 줄 수 있어요."),
    step("함수","날짜를 가리면 놓칠 수 있어요",
      "같은 해 3월을 찾아요. 여기서는 날짜를 글자로 바꾸는 함수에서 원래 범위를 알아내지 못한다고 해요.",
      S=>count(S.fn?1:4),S=>read(S.fn?1:4,"chip",S.fn?2:0),
      S=>explain(picks("조건 쓰기","fn",["월 글자 비교","날짜 범위"],S.fn),S.fn?"3월 1일 이상, 4월 1일 미만이면 한 조각만 남아요.":"줄마다 월을 글자로 바꿔 비교하려고 네 조각을 열어요."),
      "함수와 제품에 따라 결과가 달라요. 실행 계획에서 확인해요."),
    step("계획 시간","조각을 늘릴 때 드는 시간",
      "책을 펴기 전에 목차를 훑듯이 읽을 계획부터 세워요. 기본 1ms에 조각 하나를 검토할 때마다 0.1ms가 든다고 해요.",
      S=>stat("계획",num1(1+S.pieces/10)+"ms"),
      S=>lineUp([["drawers",S.pieces+"조각",{r:S.pieces/12,c:12,w:205,h:35+S.pieces}],["clock","계획 시간",{t:S.pieces/132}]]),
      S=>explain(slide(S,"pieces","조각 수",12,120,"개",12),"1 + "+S.pieces+" × 0.1 = <b>"+num1(1+S.pieces/10)+"ms</b>예요. 줄을 읽는 시간은 별도예요."),null,EX),
    step("계획 읽기","계획에 남은 이름을 찾아요",
      "<b>EXPLAIN</b>으로 본 계획을 줄였어요. ‘주문 표 → 2월 스캔 + 3월 스캔’에서 스캔은 조각을 훑는 일이에요.",
      S=>stat("전체","4조각","내 답",S.plan<0?"선택 전":S.plan+"개"),
      S=>fan("monitor","실행 계획",months,i=>i===1||i===2,"drawers",i=>({c:2,r:2,open:S.plan===2&&(i===1||i===2)?0:-1})),
      S=>explain(pickN("읽을 예정인 조각","plan",[1,2,3,4],S.plan,"개"),S.plan===2?"맞아요. 1월과 4월은 계획에서 빠졌어요.":"주문 표 이름은 빼고 달 이름만 세어 보세요."),
      "실행 중에 조각을 더 뺄 수도 있어요. 계획 읽기는 dbquery 앱에서 더 다뤄요.")
  ]);
  prune.changed=(S,k)=>{if(k==="end") S.guess=-1;};
  const ends=["2월 20일","3월 1일","4월 30일"];

  const calendar=S=>months.map((t,i)=>i<3||S.m3?["db",t,{m:i===3?"green":"violet"}]:["pad",t+" 빈칸",{w:88,d:78}]);
  const life=lesson("partition-life","오래된 조각 떼어내기","지난달 주문은 보관하고 새 달을 준비해요.",
    "DELETE 분리 보관 기간 유일 키",{volume:60,cut:0,m3:0,keep:6,size:4,unique:0,safe:-1},[
    step("한 줄씩","줄을 지운 자리도 남아요",
      "장부 한 장을 비우려고 줄마다 지우개를 써요. <b>DELETE</b>로 오래된 주문을 지우면 줄마다 변경 기록이 생기고, 지운 자리가 남아 표가 부풀 수 있어요.",
      ()=>stat("처리 단위","한 줄"),()=>lineUp([["drawers","1월 주문",{open:0}],["doc","지운 줄"],["db","변경 기록"]]),
      null,"빈자리를 나중에 다시 쓰더라도 파일 크기가 바로 줄어들지는 않을 수 있어요."),
    step("시간 비교","한 달치를 지우는 데 몇 초?",
      "예시로 초당 1만 줄을 지워요. 조각을 통째로 떼는 데는 잠금 대기 없이 0.2초가 걸린다고 해요.",
      S=>stat("DELETE",S.volume+"초","떼기","0.2초"),
      S=>plot(["DELETE","떼기"],[S.volume,0.2],"초",1.6,i=>i?"green":"sun"),
      S=>explain(slide(S,"volume","1월 주문",10,120,"만 줄",10),S.volume+"만 ÷ 1만 = "+S.volume+"초예요. 두 작업의 시간 차이는 <b>"+num1(S.volume-0.2)+"초</b>예요."),null,EX),
    step("떼어 보기","주문 표에서만 빼요",
      "서랍을 꺼내도 속에 든 주문서는 남아요. 여기서 <b>분리</b>는 1월 조각을 별도 표로 남겨 두는 작업이에요.",
      S=>stat("주문 표",3-S.cut+"개월","별도 보관",S.cut+"개월"),
      S=>{const a=part("drawers","orders",-210,0,{r:3,c:1});
        const v=seq(3,i=>part("db","db"+i,i===0&&S.cut?315:80,(i-1)*145,{m:i===0&&S.cut?"sun":"acc",w:76,d:76,h:68}));
        return {B:[a,...v],L:[under(a,"주문 표"),...v.map((b,i)=>under(b,i===0&&S.cut?"1월 별도":months[i]))],W:v.slice(S.cut).map(b=>link(a,b,{at:-50}))};},
      S=>explain(act("detach",S.cut?"모형 되돌리기":"1월 떼기"),S.cut?"주문 표에서는 2월과 3월만 보여요. 1월 자료는 여전히 공간을 써요.":"세 달이 주문 표에 연결돼 있어요."),
      "분리와 삭제는 결과가 달라요. 제품별 지원 방식과 문법은 버전마다 달라요."),
    step("다음 달","4월 주문이 오기 전에",
      "지금은 3월 말이에요. 다음 달 자리를 만들어요. 이 표에는 범위 밖의 주문을 따로 받을 곳이 없어요.",
      S=>stat("준비한 달",3+S.m3+"개"),S=>lineUp(calendar(S),false),
      S=>explain(act("prepare",S.m3?"다시 연습하기":"4월 조각 만들기"),S.m3?"4월 1일부터 5월 1일 전까지 받을 수 있어요.":"이대로면 4월 첫 주문을 넣을 때 오류가 나요.")),
    step("보관 공간","몇 달까지 둘 수 있나요?",
      "주문 표에 쓸 공간은 36GB예요. 한 달에 조각 하나씩 두고, 크기가 같다고 해요.",
      S=>stat("필요",S.keep*S.size+"GB","한도","36GB"),
      S=>({B:chart(seq(S.keep,()=>S.size),{unit:22,sp:50,w:42,tone:i=>(i+1)*S.size>36?"bad":"acc"}),V:[[-300,0,180],[300,0,0]]}),
      S=>explain(slide(S,"keep","보관 기간",1,12,"개월")+slide(S,"size","한 달 크기",2,8,"GB"),
        S.keep+" × "+S.size+" = "+S.keep*S.size+"GB예요. "+(S.keep*S.size>36?S.keep*S.size-36+"GB가 부족해요.":36-S.keep*S.size+"GB가 남아요.")),null,EX),
    step("중복 검사","다른 달에도 7번이 있어요",
      "1월 5일과 2월 5일 주문 번호가 둘 다 7번이에요. <b>유일 키</b>는 같은 값이 두 번 들어오지 못하게 해요.",
      S=>stat("검사",S.unique?"날짜와 번호":"번호만"),
      S=>lineUp([["doc",S.unique?"1월 5일 · 7번":"7번"],["safe",S.unique?"서로 다름":"중복",{m:S.unique?"green":"bad"}],["doc",S.unique?"2월 5일 · 7번":"7번"]],false),
      S=>explain(picks("비교할 값","unique",["번호","주문일 + 번호"],S.unique),S.unique?"날짜가 달라 두 줄이 통과해요. 번호 자체의 중복은 못 막아요.":"번호만 보면 중복이에요. 각 조각 안에서만 검사하면 알아채지 못해요."),
      "날짜로 나눈 표는 유일 키에 날짜도 넣어야 할 수 있어요. 제약은 버전마다 달라요."),
    step("분리 전","보관 경계를 먼저 확인해요",
      "4월 말이에요. 2월부터 4월까지는 주문 표에 있어야 해요. 별도 보관본도 복원해 봤어요. 분리할 후보를 골라 보세요.",
      S=>stat("후보",S.safe<0?"미정":months[S.safe]),
      S=>lineUp(months.map((t,i)=>["db",t,{m:i===S.safe?(i?"bad":"green"):"steel"}]),false),
      S=>explain(picks("후보만 표시해요","safe",months,S.safe),S.safe<0?"가장 이른 보관 날짜는 2월 1일이에요.":S.safe?"멈춰요. 아직 주문 표에 필요한 달이에요.":"1월만 경계 밖이에요. 실제 범위와 연결된 작업도 확인해요."))
  ],{detach:S=>{S.cut=1-S.cut;},prepare:S=>{S.m3=1-S.m3;}});

  const distribution=S=>servers.map((_,i)=>seq(12,j=>S.route?(j+1)%3:0).filter(n=>n===i).length);
  const traffic=S=>[20+S.hot,20,20];
  const shard=lesson("shard-key","샤딩: 서버를 나눠 담기","한 주문은 어디로 보내고, 합계는 어디서 구할까요?",
    "샤드 키 핫스팟 조인 트랜잭션",{route:0,hot:15,n:3,all:1,pair:0,problem:0},[
    step("여러 대","서랍장도 여러 곳에 둬요",
      "한 서버에 주문을 더 담기 어렵다면 여러 서버에 나눠 저장할 수 있어요. 이게 <b>샤딩</b>이에요. 각 서버가 주문의 일부를 맡아요.",
      ()=>stat("샤드","3개"),()=>fan("hub","주문 분배",servers,()=>true,"server"),
      null,"분산의 기본은 system·distsys 앱에서 다뤄요. 여기선 한 샤드를 서버 한 대로 그려요.",EX),
    step("샤드 키","오늘 주문이 갈 곳을 정해요",
      "1번부터 12번까지 한 사람당 오늘 한 건씩 주문해요. <b>샤드 키</b>로 오늘 날짜를 쓰면 A로, 사용자 번호를 쓰면 3으로 나눈 나머지 순서로 보내요.",
      S=>stat("한 서버 최다",Math.max(...distribution(S))+"건"),
      S=>fan("hub","12건",servers.map((t,i)=>t+" "+distribution(S)[i]+"건"),i=>S.route||!i,"server",i=>({st:!S.route&&!i?"busy":"ok",h:S.route?88:i?65:142})),
      S=>explain(picks("기준","route",["날짜","사용자 번호"],S.route),S.route?"나머지 0, 1, 2가 네 번씩 나와요. 한 사람의 주문은 같은 서버에 모여요.":"날짜가 같아서 12건이 A로 몰려요.")),
    step("인기 키","한 사람만 자주 조회한다면",
      "각 샤드에 초당 20건씩 와요. A에 있는 한 사용자의 주문 조회만 더 늘려요. 이렇게 일이 몰리는 곳을 <b>핫스팟</b>이라고 해요.",
      S=>stat("A 초당",20+S.hot+"건","한도","50건"),
      S=>plot(servers,traffic(S),"건",2,i=>i===0&&S.hot>30?"bad":"acc"),
      S=>explain(slide(S,"hot","초당 추가 조회",0,70,"건",5),"A는 초당 "+(20+S.hot)+"건이에요. "+(S.hot>30?"B와 C가 한가해도 A의 대기 줄이 길어져요.":"아직 처리 한도를 넘지 않아요.")),null,EX),
    step("합계","총액을 구하려면 몇 번 물을까요?",
      "사용자별로 나눈 주문 표예요. 한 사람의 합계는 한 곳에, 전체 합계는 각 샤드의 답을 더해요.",
      S=>stat("초당 요청",100*(S.all?S.n:1)+"건"),
      S=>fan("laptop","합계 조회",servers.slice(0,S.n),i=>S.all||!i,"server"),
      S=>explain(picks("조회 범위","all",["A의 한 사람","전체"])+GAP+slide(S,"n","샤드",2,3,"개"),
        "초당 질문 100개 × "+(S.all?S.n:1)+"곳이에요. 동시에 물어도 요청 수는 그대로예요.")),
    step("함께 변경","두 주문을 함께 취소하려면",
      "한 묶음의 주문 두 건을 둘 다 취소하거나 둘 다 남겨야 해요. 하나로 묶어 처리하는 일을 <b>트랜잭션</b>이라고 해요.",
      S=>stat("참여 샤드",1+S.pair+"개"),S=>fan("doc","묶음 취소",["A","B"],i=>!i||S.pair,"server"),
      S=>explain(picks("두 주문 위치","pair",["둘 다 A","A와 B"],S.pair),S.pair?"A만 취소하고 B가 실패하면 곤란해요. 두 곳이 결과를 함께 확정할 절차가 필요해요.":"A 안에서 한 트랜잭션으로 묶을 수 있어요.")),
    step("짝 찾기","원래 주문과 재주문을 이어요",
      "주문 표의 재주문 줄에 원래 주문 번호가 적혀 있어요. 번호가 같은 원본을 찾아 두 줄을 잇는 게 <b>조인</b>이에요. 두 줄이 다른 샤드에 있으면 서버 사이로 값을 보내야 할 수 있어요.",
      ()=>stat("맞출 값","주문 번호"),()=>lineUp([["server","A · 원본"],["doc","주문 42번"],["server","B · 재주문"]]),
      null,"자주 함께 읽는 주문이 같은 곳에 모이도록 키를 고르면 통신을 줄일 수 있어요.",EX),
    step("먼저 할 일","샤딩을 결정하기 전에",
      "서버를 나누면 합계와 변경이 복잡해져요. 무엇이 느린지 재고 더 간단한 방법으로 풀리는지 먼저 살펴봐요.",
      S=>stat("먼저 검토",remedy[S.problem]),
      S=>lineUp([["laptop","주문 조회"],[["chip","server","drawers"][S.problem],remedy[S.problem],{m:"acc"}]]),
      S=>explain(picks("관찰한 문제","problem",["같은 조회","읽기 과다","옛 달 정리"],S.problem),
        ["잠깐 지난 답도 괜찮다면 캐시에 저장해 재사용해요.","조금 늦어도 되는 조회를 복제본으로 보내 봐요.","달별 파티션으로 나누면 지난달을 따로 관리하기 쉬워요."][S.problem]),
      "그래도 한 대의 저장 공간이나 쓰기 능력이 모자라면 샤딩을 검토해요.")
  ]);
  const remedy=["캐시","읽기 복제본","파티션"];

  const moved=S=>seq(12,i=>i).filter(i=>i%S.old!==i%S.nextN);
  const rate=n=>num1(n*100/12)+"%";
  const assigned=S=>seq(6,i=>S.mask&(1<<i)?2:i%2);
  const loadOf=(S,i)=>assigned(S).filter(a=>a===i).length;
  const phases=["복사","따라잡기","전환"];
  const tasks=["한 달 조회","옛 달 보관","한 대 용량 초과"];
  const methods=["가지치기","조각 분리","샤딩"];
  const reshard=lesson("reshard","다시 나누기","서버를 더 놓으면 어느 주문이 이사할까요?",
    "리샤딩 나머지 이동 비율 가상 조각 전환",{keyNo:7,old:2,nextN:3,mask:0,phase:0,gb:60,speed:100,task:0,method:-1},[
    step("새 주소","서버 수가 주소를 바꿔요",
      "우편물을 나눌 때 쓰는 칸 수가 바뀌었어요. 서버를 늘리고 데이터를 다시 배치하는 일을 <b>리샤딩</b>이라고 해요. 여기서는 주문 번호를 서버 수로 나눈 나머지가 주소예요.",
      S=>stat("2대일 때",S.keyNo%2+"번","3대일 때",S.keyNo%3+"번"),
      S=>lineUp([["server","기존 "+S.keyNo%2+"번"],["doc","주문 "+S.keyNo],["server","새 "+S.keyNo%3+"번",{m:S.keyNo%2===S.keyNo%3?"navy":"sun"}]],false),
      S=>explain(slide(S,"keyNo","주문 번호",0,11,"번"),S.keyNo%2===S.keyNo%3?"주소가 같아 그대로 둬요.":"주소가 달라져 주문 한 줄을 옮겨요.")),
    step("이사 비율","몇 개나 자리를 바꿀까요?",
      "키 0부터 11까지 하나씩 비교해요. 같은 번호의 서버는 그대로 둬요. 노란 상자가 이사하는 키예요.",
      S=>stat("이사",moved(S).length+" / 12","비율",rate(moved(S).length)),
      S=>{const ids=moved(S),B=seq(12,i=>part("pack","key"+i,(i%6-2.5)*94,(Math.floor(i/6)-.5)*150,
        {w:68,d:52,h:ids.includes(i)?64:32,m:ids.includes(i)?"sun":"steel",text:String(i)}));
        return {B,L:[above(B[0],"0~5번"),under(B[11],"6~11번")]};},
      S=>explain(pickN("기존","old",[2,3,4],S.old,"대")+GAP+pickN("변경 후","nextN",[2,3,4,5],S.nextN,"대"),
        moved(S).length+" ÷ 12 × 100 = "+rate(moved(S).length)+"예요. "+(S.old===S.nextN?"서버 수가 같아요.":"키마다 크기가 다르면 바이트 비율은 달라요."))),
    step("조각 먼저","주소를 두 번 찾아요",
      "먼저 주문 번호를 6으로 나눠 <b>고정된 조각</b>을 정해요. 그다음 배정표에서 담당 서버를 찾아요. 7번 주문은 1번 조각이고 지금은 B에 있어요.",
      ()=>stat("조각","6개","서버","2대"),()=>lineUp([["doc","7번 주문"],["drawers","1번 조각",{r:3,c:2,open:1}],["server","B"]]),
      null,"서버를 추가해도 조각 번호는 그대로예요. 담당 서버를 바꾸는 조각만 옮겨요.",EX),
    step("직접 배정","새 서버 C에 나눠 주세요",
      "짝수 조각은 A, 홀수 조각은 B에 있어요. 조각마다 키가 두 개예요. 조각을 눌러 C로 보내고 한 번 더 누르면 돌려놔요.",
      S=>stat("옮긴 키",2*loadOf(S,2)+" / 12","비율",rate(2*loadOf(S,2))),
      S=>{const B=[],L=[],used=[0,0,0];
        servers.forEach((t,i)=>{const b=part("server","server"+i,(i-1)*212,0,{h:82,m:loadOf(S,i)?"acc":"steel"});
          B.push(b); L.push(under(b,t+" · "+loadOf(S,i)+"개"));});
        assigned(S).forEach((a,i)=>B.push(part("pack","piece"+i,(a-1)*212,0,{z:82+used[a]++*31,m:a===2?"sun":"card",text:String(i),w:60,h:30})));
        return {B,L};},
      S=>explain('<div class="picks">'+seq(6,i=>'<button type="button" data-act="send'+i+'" aria-pressed="'+(assigned(S)[i]===2)+'">'+i+'번</button>').join("")+'</div>',
        servers.every((_,i)=>loadOf(S,i)===2)?"세 곳에 두 조각씩 있어요. 키 4개만 옮겼어요.":"A와 B에서 하나씩 보내 세 곳을 고르게 맞춰 보세요.")),
    step("전환 순서","복사하는 사이에도 주문이 와요",
      "A에서 C로 한 조각을 옮겨요. 복사하는 동안 읽기와 쓰기는 A가 맡고, 그사이 변경된 줄을 기록해요.",
      S=>stat("읽기와 쓰기",S.phase===2?"C":"A"),
      S=>{const a=part("server","server0",80,105),c=part("server","server2",80,-105,{m:S.phase===2?"acc":"steel"}),u=part("laptop","client",-240,0);
        return {B:[a,c,u],L:[under(a,"A"),above(c,"C"),under(u,"주문 앱")],
          W:[link(u,S.phase===2?c:a,{flow:go2()}),...(S.phase===2?[]:[link(a,c,{flow:go2(S.phase?1:2,"sun",S.phase?1:3)})])]};},
      S=>explain(picks("순서대로 살펴봐요","phase",phases,S.phase),["기준 시점의 줄을 C로 복사해요. 아직 C에서 읽으면 빠진 주문이 있을 수 있어요.","기록해 둔 변경을 C에 순서대로 적용해요. 새 변경보다 빨리 처리해야 따라잡아요.","A의 쓰기를 잠시 막고 마지막 변경까지 확인한 뒤 읽기와 쓰기를 C로 돌려요."][S.phase])),
    step("복사 시간","얼마나 기다려야 할까요?",
      "1GB는 1,000MB로 계산해요. 일정한 속도로 한 번 복사할 때 걸리는 시간을 구해 봐요.",
      S=>stat("복사 시간",num1(S.gb*1000/S.speed/60)+"분"),
      S=>{const sc=lineUp([["server","A"],["pack",S.gb+"GB",{h:24+S.gb/2,m:"sun"}],["server","C"]]);
        sc.W.forEach(w=>w.flow=go2(200/S.speed));return sc;},
      S=>explain(slide(S,"gb","옮길 양",30,150,"GB",30)+slide(S,"speed","초당 복사량",50,250,"MB",50),
        num(S.gb*1000)+"MB ÷ "+S.speed+"MB/초 = "+num(S.gb*1000/S.speed)+"초예요. 따라잡기와 검증 시간은 따로 잡아요.")),
    step("되짚기","주문 표에 맞는 방법을 골라요",
      "달별로 나눈 주문 표가 있어요. 문제를 바꿔 가며 어떤 방법이 맞을지 골라 보세요.",
      S=>stat("선택",methods[S.method]||"미정"),
      S=>S.method===2?fan("hub","주문",servers,()=>true,"server"):S.method===1?lineUp([["drawers","주문 표"],["safe","옛 달"]]):S.method===0?read(1):lineUp([["laptop","주문 앱"],["db","주문 표"]]),
      S=>explain(picks("문제","task",tasks,S.task)+GAP+picks("방법","method",methods,S.method),
        S.method<0?"읽을 양, 보관 방식, 서버 용량 중 어디가 문제일까요?":(S.method===S.task?"맞아요. ":"다시 골라 봐요. ")+["조건에 맞지 않는 달을 건너뛰어요.","옛 달을 별도 표로 남겨요.","더 키울 수 없다면 여러 서버에 주문을 나눠요."][S.task]))
  ],Object.fromEntries(seq(6,i=>["send"+i,S=>{S.mask^=1<<i;}])));
  reshard.changed=(S,k)=>{if(k==="task") S.method=-1;};
  return [kinds,prune,life,shard,reshard];
})();
