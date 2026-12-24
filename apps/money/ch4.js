"use strict";
ART.money4Coins=(w,d,h,o)=>{
  const n=Math.ceil(h/14);
  return seq(n,i=>cyl(w/2,d/2,i*h/n,w/2,h/n,mat(o,"sun"))).join("")+
    disc(w/2,d/2,h, w*.34,"rgba(255,255,255,.32)");
};
SIZE.money4Coins=[82,82,60];
ART.money4Bank=(w,d,h,o)=>{
  const trim=mat(o,"acc");
  return cube(0,0,0,w,d,10,MAT.steel)+cube(6,4,10,w-12,d-36,h-30,MAT.white)+
    cube(43,d-32,10,34,4,49,MAT.navy)+seq(4,i=>cyl(15+i*30,d-15,10,9,h-30,MAT.steel)).join("")+
    cube(0,0,h-20,w,d,20,trim)+onF(14,h-13,w-28,5,d,"#fff");
};
SIZE.money4Bank=[120,94,106];

const [BANK,WAGE,TAX,PRICING_,PENSION]=(()=>{
  const won=v=>num(v)+"원", manWon=v=>num1(v)+"만 원";
  const slider=(label,min,max,start,unit,step=1)=>({start,html:v=>range(label,"amount",v,min,max,step,num(v)+unit,num(min)+unit,num(max)+unit)});
  const choose=(label,...opts)=>({start:0,html:v=>picks(label,"amount",opts,v)});
  const item=(art,name,options={},id=art)=>({art,name,options,id});
  const coins=(id,name,v,max,m="sun")=>item("money4Coins",name,{h:Math.max(2,162*Math.abs(v)/max),m:v<0?"bad":v===0?"off":m,grow:1},id);
  const bank=(name="은행",m="acc")=>item("money4Bank",name,{m});
  const safe=(name,m="green")=>item("safe",name,{m,w:92,d:82,h:92});
  const clock=(name,t)=>item("clock",name,{t,h:112});
  const people=(name,n)=>item("crowd",name,{n});
  const box=name=>item("pack",name,{w:85,d:74,h:60});
  const paper=name=>item("doc",name,{w:74,d:24,h:96});
  function display(items,flow=false){
    const B=[],L=[],W=[];
    items.forEach(({art,name,options,id},i)=>{
      const x=(i-(items.length-1)/2)*(flow?215:132);
      const b=part(art,id,x,flow?0:-x,options);
      B.push(b);
      L.push(i%2?under(b,name):above(b,name,{dy:-42}));
      if(flow&&i) W.push(link(B[i-1],b,{flow:go2()}));
    });
    return {B,L,W,V:flow?[]:[[-175,175,0],[175,-175,0],[0,0,222]]};
  }
  const rowOf=(...items)=>display(items), routeOf=(...items)=>display(items,true);
  const result=(label,value,text,scene)=>({hud:[[label,value,1]],text,scene});
  function lesson(id,title,sub,key,rows){
    const steps=rows.map(([n,h,b,input,calc,r])=>{
      const read=S=>calc(S.amount);
      return {n,h,b:"<p>"+b.replace("<table","</p><table")+(b.endsWith("</table>")?"":"</p>"),k:"직접 해보기",r,
        c:S=>ctl(input.html(S.amount))+"<p>"+read(S).text+"</p>",
        scene:S=>read(S).scene,hud:S=>read(S).hud};
    });
    return {id,title,sub,key,legend:EX+" "+SIM,acts:{},steps,
      goals:[0,2,4,6].map(i=>[rows[i][1],i]),
      init:()=>({step:0,amount:rows[0][3].start}),enter:S=>{ S.amount=rows[S.step][3].start; },
      hud:S=>steps[S.step].hud(S)};
  }

  // 가게에서 빌린 원금은 비용과 구분해요.
  const shop=KEEP["shop"];
  const stacks=(names,values)=>rowOf(...values.map((v,i)=>coins("tray"+i,names[i],v,30000,["acc","sun","green"][i])));
  more(shop,{init:{debt:10,repay:5},goals:[["이자까지 넣어 본전 찾기",0],["원금과 비용 구별하기",1]],steps:[
    {n:"빌린 돈",k:"직접 해보기",h:"이자까지 내려면 몇 잔일까요?",
     b:"<p>가게를 열 때 돈을 빌렸어요. 오늘 낼 이자는 빌린 1만 원마다 200원으로 정해 봐요. 자리세처럼 한 잔도 못 팔아도 나가요.</p>",
     c:S=>ctl(range("빌린 돈","debt",S.debt,0,30,1,S.debt+"만 원","0원","30만 원"))+
       `<p>자리세와 이자 합계 ${won(12000+200*S.debt)}을 잔당 2,000원으로 나눠요. 손해를 피하려면 최소 ${Math.ceil(6+S.debt/10)}잔이에요.</p>`,
     hud:S=>[["하루 이자",won(200*S.debt)],["최소 판매",Math.ceil(6+S.debt/10)+"잔",1]],
     scene:S=>stacks(["자리세","이자","고정비"],[12000,S.debt*200,12000+S.debt*200])},
    {n:"원금 갚기",k:"직접 해보기",h:"이익과 손에 남는 돈이 달라요",
     b:"<p>10만 원을 빌렸어요. 열 잔을 팔아 재료값과 자리세를 내고 이자 2천 원까지 빼니 6천 원이 남았어요. 원금도 갚아 볼까요?</p>",
     c:S=>ctl(range("갚을 원금","repay",S.repay,0,15,1,won(S.repay*1000),"0원","15,000원"))+
       `<p>빚은 ${won(100000-S.repay*1000)} 남아요. 원금을 갚으면 현금과 빚이 함께 줄고 이익은 그대로예요.</p>`,
     hud:S=>[["이익","6,000원"],["현금 증감",won(6000-S.repay*1000),1]],
     scene:S=>stacks(["이익","갚은 돈","현금 증감"],[6000,S.repay*1000,6000-S.repay*1000])}
  ]});

  const BANK=lesson("bank","은행은 무슨 일을 하나","돈을 맡긴 사람과 빌린 사람 사이를 따라가요.","예금 대출 이자 인출 예금자 보호 이체 결제",[
    ["두 약속","은행을 사이에 둔 두 약속","다리 양쪽에 한 사람씩 서 있어요. 은행은 맡긴 <b>예금</b>을 돌려줄 약속을 하고, 돈을 빌려주는 <b>대출</b>로 갚겠다는 약속을 받아요.",choose("어느 쪽을 볼까요?","맡길 때","빌릴 때"),
      v=>v?result("가게의 빚","80만 원","가게가 은행에 원금과 이자를 갚기로 해요.",routeOf(bank(),coins("loan","80만 원",80,100),box("가게"))):
        result("은행의 빚","100만 원","예금자는 은행에서 돈을 돌려받을 권리가 생겨요.",routeOf(people("예금자",3),coins("deposit","100만 원",100,100),bank()))],
    ["이자 차이","받는 이자에서 주는 이자를 빼요","1년간 예금 100만 원에 이자 2만 원을 줘요. 대출 80만 원에서 받는 이자를 바꿔 보세요.",slider("받는 이자",2,8,4,"만 원"),
      v=>result("이자 차이",manWon(v-2),v+"만 원에서 2만 원을 빼요. 이 차이에서 인건비와 못 돌려받은 돈도 감당해야 해요.",rowOf(coins("income","받아요",v,8),coins("out","줘요",2,8,"acc"),coins("net","차이",v-2,8,"green")))],
    ["남길 돈","오늘 바로 줄 돈을 남겨요","100만 원을 현금과 대출로만 나눠 볼게요. 대출은 다음 달에 돌아와요. 오늘 30만 원을 찾으러 오면 어떨까요?",slider("대출",10,100,80,"만 원",10),
      v=>result("남은 현금",manWon(100-v),v>70?"오늘 줄 돈이 "+manWon(v-70)+" 모자라요.":"남긴 현금으로 오늘 요청을 다 처리해요.",rowOf(coins("loan","대출",v,100),bank(),coins("cash","현금",100-v,100,"green"))),
      "실제 은행은 대출할 때 계좌에 예금을 만들기도 해요. 여기선 당장 쓸 수 있는 돈만 비교해요."],
    ["인출 줄","한꺼번에 몰리면 누가 기다릴까요?","창구에 20만 원이 있어요. 줄을 선 순서대로 한 사람에게 5만 원씩 주고, 현금이 떨어지면 멈춰요.",slider("찾으러 온 사람",1,10,6,"명"),
      v=>{let cash=20,paid=0; while(paid<v&&cash>=5){cash-=5;paid++;}
        return result("기다리는 사람",(v-paid)+"명",paid+"명이 돈을 받았어요. 창구에 "+manWon(cash)+" 남았어요.",rowOf(people(v+"명",v),safe("창구",paid<v?"bad":"green"),coins("cash","남은 돈",cash,20)));},
      "당장 현금이 모자라도 나중에 받을 돈이 충분할 수 있어요. 빚이 재산보다 많은 경우와 구별해요."],
    ["예금 보호","보호 한도에 선을 그어 봐요","여러 은행이 함께 비상금을 마련해요. 은행이 돈을 못 줄 때 쓰는 <b>예금 보호</b> 장치예요. 이 모형에선 한 사람당 50만 원까지 보호해요.",slider("한 은행의 보호 대상 예금",10,100,70,"만 원",10),
      v=>result("보호 범위",manWon(Math.min(50,v)),"한도를 넘는 돈은 "+manWon(Math.max(0,v-50))+"이에요. 이 부분은 나중에 일부 돌려받을 수도 있어요.",rowOf(safe("보호 기금"),coins("covered","한도 안",Math.min(v,50),50,"green"),coins("excess","한도 밖",Math.max(0,v-50),50,"bad"))),
      "50만 원은 연습용 한도예요. 보호 대상 상품과 한도는 제도마다 달라요."],
    ["이체와 결제","가게에 보낸 돈은 어떻게 갈까요?","내 계좌에 5만 원, 가게 계좌에 1만 원이 있어요. 빵값을 <b>이체</b>하면 두 계좌 기록이 함께 바뀌어요.",slider("빵값",1,5,2,"만 원"),
      v=>result("가게 잔액",manWon(1+v),"내 잔액은 "+manWon(5-v)+"이에요. 서로 다른 은행이면 은행끼리도 주고받을 돈을 맞춰요.",routeOf(coins("mine","내 계좌",5-v,6),bank("이체"),coins("store","가게 계좌",1+v,6,"green")))],
    ["안전망","은행이 문을 닫으면 어떻게 될까요?","은행을 정리할 때 예금을 다른 은행에 넘기거나 보호 기금에서 돈을 지급할 수 있어요. 두 경로를 따라가 보세요.",choose("정리 방법","계좌 이전","보호금 지급"),
      v=>v?result("돈의 출처","보호 기금","보호 대상과 한도를 확인한 뒤 지급해요.",routeOf(safe("기금"),paper("지급 확인"),people("예금자",4))):
      result("기록을 맡을 곳","다른 은행","넘겨받은 은행에서 이전된 예금을 관리해요.",routeOf(bank("기존 은행","off"),paper("예금 기록"),item("money4Bank","새 은행",{m:"green"},"next")))]
  ]);

  const payTable=table(["가상 시급표","한 시간"],[["기본","12,000원"],["야간·휴일","15,000원"]]);
  const WAGE=lesson("wage","월급과 시급","연습용 급여표로 일한 시간부터 통장에 찍힌 금액까지 계산해요.","시급 월급 휴게 수당 실수령액 연봉 계약서",[
    ["시급","한 시간짜리 칸을 모아 봐요","시간표 한 칸을 채울 때마다 <b>시급</b>을 받아요. 이번 달은 기본 시급만 적용해요."+payTable,slider("한 달 일한 시간",20,160,80,"시간",10),
      v=>result("월급",won(12000*v),v+"시간 × 12,000원 = "+won(12000*v)+"이에요.",routeOf(clock(v+"시간",v/160),paper("시급표"),coins("gross","월급",v,160)))],
    ["쉬는 시간","가게에 있던 시간이 다 일한 시간일까요?","오전 9시에 와서 오후 6시에 나가요. 자유롭게 쉬는 시간에는 돈을 주지 않는 약속이에요.",slider("쉬는 시간",30,120,60,"분",30),
      v=>result("하루 급여",won((540-v)*200),"9시간에서 쉬는 시간을 빼면 "+num1(9-v/60)+"시간이에요. 한 시간에 12,000원씩 받아요.",rowOf(clock("머문 9시간",.75),coins("rest","휴식",v,540,"violet"),coins("work","근무",540-v,540,"acc"))),
      "손님이 오면 바로 응대해야 하는 대기 시간과 자유롭게 쓸 수 있는 휴식 시간은 달라요."],
    ["수당","같은 여덟 시간도 값이 달라요","기본급에 더 받는 돈을 <b>수당</b>이라고 해요. 여덟 시간 중 일부만 특별 시급으로 바꿔 봐요."+payTable,slider("야간 또는 휴일 근무",0,8,3,"시간"),
      v=>result("하루 급여",won(96000+3000*v),"기본 96,000원에 차액 "+won(3000*v)+"을 더해요. 이 표는 연습용이에요.",rowOf(coins("base","기본급",96,120,"acc"),coins("extra","수당",3*v,120),coins("gross","합계",96+3*v,120,"green")))],
    ["실수령액","월급 봉투에서 빠진 돈을 찾아요","급여에서 세금과 보험료 등을 뺀 돈이 <b>실수령액</b>이에요. 가상 표에서 한 줄을 골라 보세요."+table(["월급","세금","보험료"],[["150만","4만","6만"],["200만","7만","9만"]]),choose("월급","150만 원","200만 원"),
      v=>{const g=150+50*v,d=10+6*v;return result("입금액",manWon(g-d),g+"만 원에서 두 항목 합계 "+d+"만 원을 빼요.",rowOf(coins("gross","월급",g,200),coins("deduct","뺀 돈",d,200,"bad"),coins("net","입금",g-d,200,"green")));}],
    ["연봉","연봉을 열두 달로 나누면 끝일까요?","가상 연봉은 2,400만 원이에요. 매달 같은 금액을 받고 세금 7만 원과 보험료 9만 원을 떼요.",choose("기간","한 달","한 해"),
      v=>{const n=v?12:1;return result("실수령액",manWon(184*n),"급여 "+manWon(200*n)+"에서 "+manWon(16*n)+"을 빼요.",rowOf(paper(v?"연봉":"월급"),coins("gross","떼기 전",200*n,2400),coins("net","받는 돈",184*n,2400,"green")));},
      "상여금을 특정 달에 주면 같은 연봉이라도 달마다 받는 돈이 달라질 수 있어요."],
    ["일정 짜기","한 달에 60만 원을 채워 봐요","딱 4주 동안 기본 시급 12,000원으로 일해요. 쉬는 시간을 뺀 하루 근무 시간과 매주 일할 날을 정해요.",choose("매주 반복할 일정","3일 × 4시간","4일 × 4시간","3일 × 5시간"),
      v=>{const hours=[48,64,60][v],pay=hours*12000;return result("세전 급여",won(pay),hours+"시간 일해요. 목표보다 "+won(Math.abs(pay-600000))+(pay<600000?" 모자라요.":" 더 벌어요."),rowOf(clock("주 "+hours/4+"시간",hours/80),coins("goal","목표",600,800,"acc"),coins("gross","급여",pay,800000)));}],
    ["계약서","첫 출근 전에 빈칸을 찾아요","시급만 써 있으면 언제 얼마를 받을지 알기 어려워요. <b>근로계약서</b>와 근무표를 나란히 놓고 확인해 봐요.",choose("확인할 항목","근무 시간","급여일","추가 수당"),
      v=>result("계약서 예시",["하루 4시간","매달 25일","시간당 3천 원 추가"][v],["출퇴근 시각과 쉬는 시간을 빼고 남은 시간이 맞는지 봐요.","어느 기간에 일한 돈을 언제 주는지 짝지어 봐요.","어떤 시간에 얼마를 더 주는지 확인해요."][v],routeOf(paper("계약서"),[clock("근무표",1/3),safe("입금일"),coins("extra","수당",3,5)][v]))]
  ]);

  // 만 원 단위의 가상 누진표
  const levy=v=>Math.min(v,100)*.04+Math.max(0,Math.min(v-100,100))*.09+Math.max(0,v-200)*.17;
  const bands=table(["가상 구간","해당 부분","비율"],[["1","첫 100만 원","4%"],["2","다음 100만 원","9%"],["3","200만 원 초과분","17%"]]);
  const TAX=lesson("tax","세금은 어디에 쓰일까","가상의 마을에서 걷는 돈과 쓰는 돈을 맞춰 봐요.","소득 소비 재산 누진 세율 공제 예산",[
    ["세금 종류","마을의 공동 지갑은 누가 채울까요?","학교와 도로처럼 함께 쓰는 곳에 필요한 돈을 <b>세금</b>으로 모아요. 어떤 일을 기준으로 걷는지 살펴봐요.",choose("세금이 붙는 예","돈을 벌 때","살 때","집을 가질 때"),
      v=>result("기준",["소득","소비","재산"][v],["벌어들인 소득을 기준으로 매겨요.","물건값에 세금이 포함될 수 있어요.","집 같은 재산을 갖고 있으면 붙을 수 있어요."][v],routeOf([paper("급여"),box("물건"),safe("재산")][v],bank("공동 지갑")))],
    ["누진 구간","계단을 오른 부분만 더 내요","<b>누진세</b>는 위 구간에 들어간 몫에만 더 높은 비율을 써요."+bands,slider("계산 기준액",0,300,250,"만 원",10),
      v=>{const a=Math.min(v,100)*.04,b=Math.min(100,Math.max(0,v-100))*.09,c=Math.max(0,v-200)*.17;
        return result("세금",manWon(levy(v)),[a,b,c].map(manWon).join(" + ")+"이에요.",rowOf(coins("first","구간 1",a,17,"green"),coins("second","구간 2",b,17),coins("third","구간 3",c,17,"acc")));}],
    ["전체 비율","번 돈 전체에서 몇 퍼센트일까요?","공제 없이 앞의 세 구간을 써요. 세금을 번 돈으로 나눈 <b>평균 세율</b>과 마지막 구간의 비율을 비교해요.",slider("번 돈",50,300,250,"만 원",10),
      v=>{const avg=levy(v)*100/v,top=v>200?17:v>100?9:4;return result("평균 세율",num1(avg)+"%",manWon(levy(v))+" ÷ "+manWon(v)+" × 100으로 구해요. 마지막 구간은 "+top+"%예요.",rowOf(coins("avg","평균",avg,17,"green"),paper("구간표"),coins("top","마지막",top,17)));}],
    ["물건값","영수증에서 세금을 찾아요","연습 가게에서는 세금 전 가격 100원마다 8원을 붙여요. 표시된 값에 이미 포함됐다면 한 번 더 더할 필요가 없어요.",slider("세금 전 가격",1000,10000,5000,"원",1000),
      v=>result("낼 돈",won(v*1.08),"세금은 "+won(v*.08)+"이에요. 합계에서 원래 값을 찾을 때는 1.08로 나눠요.",routeOf(box("물건"),coins("add","세금",v*.08,800),paper(won(v*1.08))))],
    ["예산","학교와 도로에 나눠 써요","마을에서 모은 100만 원을 어디에 쓸지 미리 정한 계획이 <b>예산</b>이에요. 도로 수리에는 최소 40만 원이 필요해요.",slider("학교에 쓸 돈",0,100,50,"만 원",10),
      v=>result("도로 예산",manWon(100-v),v>60?"수리비가 "+manWon(v-60)+" 부족해요.":"도로를 고치고 "+manWon(60-v)+" 남아요.",rowOf(coins("school","학교",v,100),bank("예산"),coins("road","도로",100-v,100,"acc")))],
    ["나라 비교","세금이 적으면 내 부담도 작을까요?","두 나라에서 같은 돌봄을 받아요. 가 나라는 세금 8만 원에 이용료 1만 원, 나 나라는 세금 4만 원에 이용료 3만 원이에요.",slider("이용 횟수",0,6,2,"회"),
      v=>result("가 / 나",(8+v)+"만 / "+(4+3*v)+"만 원",v===2?"두 나라에서 10만 원씩 내요.":"이번에는 "+(v>2?"가":"나")+" 나라에서 "+manWon(Math.abs(4-2*v))+" 덜 내요.",rowOf(coins("ga","가 나라",8+v,22),people("돌봄",3),coins("na","나 나라",4+3*v,22,"acc"))),
      "세금과 한 가지 이용료만 비교했어요. 나라별로 제공하는 서비스와 비용을 나누는 방식도 달라요."],
    ["소득 공제","세금을 매기기 전에 빼요","번 돈 250만 원에서 <b>소득 공제</b> 금액을 먼저 빼고, 남은 부분에 앞의 누진표를 적용해요.",slider("소득 공제",0,150,50,"만 원",10),
      v=>result("공제 후 세금",manWon(levy(250-v)),"계산 기준은 "+manWon(250-v)+"이에요. 공제 전보다 세금이 "+manWon(levy(250)-levy(250-v))+" 줄어요.",rowOf(coins("before","공제 전",levy(250),22),paper("공제 신청"),coins("after","공제 후",levy(250-v),22,"green"))),
      "세액 공제는 계산을 마친 세금에서 직접 빼는 방식이에요."]
  ]);

  // 쿠키 가격은 500원 간격으로 비교해요.
  const buyers=p=>24-4*(p-2000)/500;
  function curve(p,profit){
    const prices=seq(6,i=>2000+i*500);
    const vals=prices.map(k=>buyers(k)*(profit?k-1500:1));
    const B=chart(vals,{sp:80,w:60,d:78,unit:profit ? .006 : 7,tone:i=>prices[i]===p?"sun":"acc"});
    const i=prices.indexOf(p);
    return {B,L:[under(B[0],"2천 원"),under(B[5],"4천5백 원"),above(B[i],profit?won(vals[i]):vals[i]+"명",{tone:"sun"})],V:[[0,0,220]]};
  }
  const PRICING_=lesson("pricing","가격은 어떻게 정할까","쿠키 한 봉지의 가격표를 바꿔 손님 수와 이익을 비교해요.","원가 수요 가격표 할인 경쟁 이익",[
    ["원가","쿠키 한 봉지에 얼마가 들까요?","가격표 뒤에는 밀가루와 포장지 값이 숨어 있어요. 한 봉지의 <b>원가</b>는 재료 1,200원과 포장 300원이에요. 다른 비용은 잠시 빼요.",slider("판매가",1500,4500,2500,"원",500),
      v=>result("봉지당 이익",won(v-1500),won(v)+"에서 원가 1,500원을 빼요.",rowOf(coins("cost","원가",1500,3000,"acc"),box("쿠키"),coins("margin","이익",v-1500,3000)))],
    ["수요 곡선","값을 올리면 몇 명이 살까요?","가격별로 사려는 양을 이어 보면 <b>수요 곡선</b>이 돼요. 여기선 2천 원에 24명이 사고, 500원 오를 때마다 4명씩 줄어요.",slider("가격",2000,4500,3000,"원",500),
      v=>result("손님",buyers(v)+"명","노란 막대가 고른 가격이에요. 한 명이 한 봉지씩 사면 매출은 "+won(v*buyers(v))+"이에요.",curve(v,false))],
    ["민감도","가격이 올라도 계속 사는 까닭은?","2천 원일 때 두 물건을 각각 24명이 샀어요. 비슷한 물건으로 바꾸기 어려우면 가격에 덜 민감할 수 있어요.",slider("인상액",0,2000,1000,"원",500),
      v=>result("줄어든 손님",v/125+"명 / "+v/500+"명","500원 오를 때 간식은 4명, 꼭 필요한 물건은 1명씩 줄어든다고 가정했어요.",rowOf(people("간식 "+(24-v/125)+"명",24-v/125),item("crowd","필수품 "+(24-v/500)+"명",{n:24-v/500},"needs")))],
    ["첫 숫자","9,900원은 얼마나 쌀까요?","첫 숫자가 바뀌면 차이가 커 보일 수 있어요. 만 원과 비교해 실제로 얼마나 아끼는지 계산해요.",choose("가격표","9,900원","9,500원","9,000원"),
      v=>{const d=[100,500,1000][v];return result("차이",won(d),"만 원의 "+d/100+"%를 아껴요. 왼쪽 첫 숫자만 보면 이 차이를 놓치기 쉬워요.",rowOf(paper(won(10000-d)),coins("save","아끼는 돈",d,1000)));}],
    ["할인 행사","할인해도 같은 이익을 내려면?","3천 원에 열 봉지를 팔면 15,000원이 남아요. 할인 뒤에도 원가는 1,500원이에요. 필요한 판매량을 구해 봐요.",slider("할인율",0,40,20,"%",5),
      v=>{const m=1500-30*v,n=Math.ceil(15000/m);return result("최소 판매량",n+"봉지","한 봉지에 "+won(m)+" 남아요. 15,000원을 이 금액으로 나누고 소수점 아래가 있으면 올려요.",rowOf(box(won(m+1500)),coins("margin","봉지당",m,1500),coins("count",n+"봉지",n,50,"acc")));}],
    ["경쟁 가게","옆 가게가 더 싸면 어떻게 될까요?","우리 쿠키는 3천 원이에요. 단골 6명은 그대로 사고, 나머지 12명은 싼 곳으로 가요. 같으면 반씩 나눠요.",slider("옆 가게 가격",2500,3500,3000,"원",500),
      v=>{const n=v<3000?6:v===3000?12:18;return result("우리 매출",won(n*3000),"우리 가게에 "+n+"명, 옆 가게에 "+(18-n)+"명이 와요.",rowOf(people("우리 "+n+"명",n),box("쿠키"),coins("sales","우리 매출",n,18)));},
      "거리와 맛이 다르면 더 비싸도 그 가게를 찾을 수 있어요."],
    ["가격 실습","이익이 가장 큰 가격을 찾아요","앞의 수요 곡선으로 돌아가요. 한 봉지에 남는 돈과 팔리는 양을 곱해 보세요. 이번 막대 높이는 총이익이에요.",slider("판매가",2000,4500,2500,"원",500),
      v=>{const gain=(v-1500)*buyers(v);return result("총이익",won(gain),won(v-1500)+" × "+buyers(v)+"봉지예요. "+(gain===24000?"두 가격에서 이만큼 남아요. 둘 다 찾아보세요.":"더 높은 막대의 가격도 골라 보세요."),curve(v,true));}]
  ]);

  const PENSION=lesson("pension","나이 들어서 쓸 돈","일을 그만둔 뒤 매달 부족한 돈부터 세어 봐요.","은퇴 생활비 공적 연금 노후 저축 물가",[
    ["생활비","월급이 멈춰도 나가는 돈이 있어요","달력에 집세와 식비를 적어 봐요. 일을 그만두는 <b>은퇴</b> 뒤에도 매달 100만 원이 들어온다면 얼마를 더 마련해야 할까요?",slider("한 달 생활비",100,250,150,"만 원",10),
      v=>result("한 달 부족액",manWon(v-100),"한 해 동안 부족한 돈은 "+manWon((v-100)*12)+"이에요.",rowOf(coins("need","생활비",v,250),coins("income","들어올 돈",100,250,"green"),coins("gap","부족액",v-100,250,"bad")))],
    ["기간","생활비가 몇 년 더 필요할까요?","65세부터 매달 50만 원이 부족해요. 물가 상승률과 이율이 0%라면 1년이 늘 때마다 600만 원이 더 필요해요.",slider("생활비를 쓸 기간",10,35,20,"년"),
      v=>result("필요한 돈",manWon(600*v),"65세 생일부터 "+(65+v)+"세 생일 직전까지 "+v*12+"개월로 계산했어요.",routeOf(clock(v+"년",v/35),coins("target","필요액",v,35)))],
    ["연금","여럿이 모은 돈과 내 저축을 합쳐요","<b>공적 연금</b>은 여러 사람이 보험료를 내고 조건에 따라 정기적으로 받아요. 생활비 150만 원에서 연금을 빼 봐요.",slider("매달 받을 연금",50,150,100,"만 원",10),
      v=>result("내가 채울 돈",manWon(150-v),"매달 개인 저축에서 "+manWon(150-v)+"씩 꺼내면 생활비가 맞아요.",rowOf(coins("income","연금",v,150,"green"),safe("내 저축"),coins("gap","꺼낼 돈",150-v,150))),
      "공적 연금의 지급액은 가입 기간과 소득 등 제도에서 정한 기준에 따라 달라져요."],
    ["시작 나이","같은 돈을 몇 번에 나눠 모을까요?","65세에 1억 2천만 원을 마련해 봐요. 이자 없이 매달 같은 금액을 넣을 때 시작 나이를 바꿔 보세요.",slider("시작 나이",20,60,35,"세"),
      v=>result("매달 저축", "약 "+won(120000000/((65-v)*12)),(65-v)+"년 동안 "+(65-v)*12+"번에 나눠 모아요.",rowOf(clock("남은 기간",(65-v)/45),safe("목표액"),coins("save","한 달 몫",5,65-v)))],
    ["미래 물가","같은 장바구니를 20년 뒤에 사요","오늘 150만 원인 한 달 생활비가 해마다 같은 비율로 오른다고 해요. 연금이 월 100만 원에 머물면 어떨까요?",slider("매년 물가 상승률",0,5,2,"%"),
      v=>{const cost=150*(1+v/100)**20;return result("20년 뒤 생활비",manWon(cost),"오른 값에 다시 인상률을 적용해요. 연금을 빼면 매달 "+manWon(cost-100)+" 더 필요해요.",rowOf(coins("now","오늘",150,400,"acc"),box("장바구니"),coins("need","20년 뒤",cost,400)));}],
    ["쓰는 속도","모은 돈으로 몇 달을 지낼까요?","1억 2천만 원에서 매달 같은 돈을 꺼내요. 이자와 물가 변화는 빼고 한 달 치를 온전히 꺼낼 수 있는 횟수를 세요.",slider("매달 꺼낼 돈",30,150,50,"만 원",10),
      v=>{const n=Math.floor(12000/v);return result("꺼낼 횟수",n+"번",Math.floor(n/12)+"년 "+n%12+"개월 뒤 "+manWon(12000%v)+" 남아요.",routeOf(safe("모은 돈"),coins("draw","한 달 치",v,150),clock(n+"개월",n/400)));}],
    ["첫걸음","이번 달에 얼마를 남길 수 있나요?","실수령액은 200만 원, 생활비는 170만 원이에요. 갑자기 쓸 돈을 먼저 떼고 남는 만큼만 노후를 위해 모아 봐요.",slider("따로 둘 비상금",0,30,10,"만 원",5),
      v=>result("매달 남는 돈",manWon(30-v),"같은 계획을 1년 지키면 "+manWon(12*(30-v))+" 모여요. 다음 달에는 실제 지출과 비교해 보세요.",rowOf(paper("지출 기록"),coins("reserve","비상금",v,30),coins("save","노후 저축",30-v,30,"green")))]
  ]);
  return [BANK,WAGE,TAX,PRICING_,PENSION];
})();
