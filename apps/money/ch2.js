"use strict";
ART.money2Card=(w,d,h,o)=>cube(0,0,0,w,d,h,mat(o,"acc"))+onF(10,36,23,16,d,"#ffda82")
  +seq(4,i=>onF(10+i*26,20,19,4,d,"white")).join("")+onF(10,8,35,3,d,"#cee2ff")+ico("check","F",w-20,d,h-17,21,"white",3);
SIZE.money2Card=[118,9,74];
ART.money2House=(w,d,h,o)=>{
  const e=70;
  return cube(0,0,0,w,d,e,MAT.white)+onF(12,0,25,43,d,"#425671")+onF(29,18,4,4,d,"#ffd980")
    +onF(53,20,32,25,d,"#70b9db")+[12,48].map(j=>onR(j,20,22,25,w,"#6486a8")).join("")
    +pg([[0,d,e],[w/2,d,h],[w,d,e]],"#fff")
    +pg([[0,0,e],[w/2,0,h],[w/2,d,h],[0,d,e]],mat(o,"acc")[0])
    +pg([[w/2,0,h],[w,0,e],[w,d,e],[w/2,d,h]],mat(o,"acc")[2]);
};
SIZE.money2House=[100,82,106];
ART.money2Coins=(w,d,h,o)=>{
  const n=Math.ceil(h/13),r=w*.48;
  return seq(n,i=>cyl(w/2,d/2,i*h/n,r,h/n,mat(o,"sun"))).join("")
    +disc(w/2,d/2,h,r*.75,mat(o,"sun")[1],NOL)+word("₩","T",w/2,d/2,h,26,"#fff");
};
SIZE.money2Coins=[64,64,60];

const [CARD_,CREDIT,HOUSING,SCAM]=(()=>{
  const won=v=>num(v)+"원", man=v=>num(v)+"만 원", sim=SIM+" 금액과 이율은 예시예요.";
  const choose=(S,key,label,...opts)=>picks(label,key,opts,S[key]);
  const pick=(S,key,label,vals,u)=>pickN(label,key,vals,S[key],u);
  const slide=(S,key,label,min,max,inc,unit)=>range(label,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
  const answer=(controls,t)=>ctl(controls)+`<p>${t}</p>`;
  const hud=(k,v)=>[[k,v,1]];
  function display(items,paths=[]){
    const B=items.map(([art,id,t,o],i)=>{
      const x=(i-(items.length-1)/2)*(items.length===2?220:173);
      return part(art,id,x,-x*.43,o);
    });
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][2])),
      W:paths.map(([a,b])=>link(B[a],B[b],{flow:go2()})),V:[[-215,80,0],[215,-80,180]]};
  }
  const coins=(id,t,h,m="sun")=>[h?"money2Coins":"pad",id,t,h?{h:Math.max(3,h),m}:{w:66,d:66,h:3}];
  const bar=(id,t,h,m="acc")=>["bar",id,t,{h:Math.max(2,h),m,grow:1}];
  const doc=(id,t,m="white")=>["doc",id,t,{w:65,h:83,m}];
  const phone=(t,icon,bad=false)=>["phone","mobile",t,{icon,st:bad?"bad":"ok",c:bad?"var(--bad)":"var(--acc)",w:62,h:110}];
  const safe=(t,m="steel")=>["safe","account",t,{m}];
  const clock=(label,t)=>["clock","time",label,{t}];
  const person=(id,t,m)=>["person",id,t,{h:85,m}];
  const card=(t,m)=>["money2Card","plastic",t,{m}];
  const house=(t,m)=>["money2House","home",t,{m}];
  function lesson(id,title,sub,key,defaults,steps,acts={}){
    return {id,title,sub,key,legend:sim,init:()=>({step:0,...defaults}),acts,
      goals:steps.map((s,i)=>[s.h,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  function step(n,h,b,c,info,scene,r){
    return {n,h,b:`<p>${b}</p>`,k:c?"직접 해보기":"개념",c,hud:info,scene,r,legend:sim};
  }

  const pay=(n,r)=>1200000*r/(1-(1+r)**(-n));
  const monthly=pay(12,.01);
  const interest=i=>12000*1.01**(i-1)-monthly*(1.01**(i-1)-1);
  const share=i=>(interest(i)/monthly*100).toFixed(1)+"%";
  const spare=S=>S.free*10000-pay(S.shortTerm,.01);
  more(KEEP["loan"],{init:{focus:2,rate:1.5,shortTerm:12,free:12},
    goals:[["납부액 속 이자 비중",0],["이율과 월 상환액",1],["감당할 기간 찾기",2]],steps:[
    step("이자 비중","노란 부분은 몇 퍼센트일까요?",
      "12개월 원리금 균등이에요. <b>이자 ÷ 월 상환액 × 100</b>이 이자 비중이에요. 금액은 원 단위예요.",
      S=>answer(slide(S,"focus","살펴볼 회차",2,11,1,"회")+table(["회","월 상환액","이자","비중"],[1,S.focus,12].map(i=>[i,num(monthly),num(interest(i)),share(i)])),
        `${S.focus}회차에는 낸 돈의 ${share(S.focus)}가 이자예요.`),
      S=>hud("이자 비중",share(S.focus)),
      S=>{
        const B=[];
        seq(12,i=>{
          const x=(i-5.5)*24,h=interest(i+1)/600;
          B.push({id:"p"+i,x:x-10,y:-x-10,z:0,w:20,d:20,h:monthly/600-h,tone:S.focus===i+1?"acc":""},
            {id:"i"+i,x:x-10,y:-x-10,z:monthly/600-h,w:20,d:20,h,tone:"sun"});
        });
        const x=(S.focus-6.5)*24;
        return {B,L:[{id:"month",x,y:-x,z:190,dy:-40,text:S.focus+"회차"}]};
      }),
    step("이율 변화","이율이 오르면 더 내는 돈은?",
      "같은 120만 원을 12개월에 갚아요. 처음부터 다른 월 이율을 적용해 월 상환액을 견줘 봐요.",
      S=>answer(slide(S,"rate","비교할 월 이율",1,2,.25,"%")+table(["월 이율","월 상환액","첫 달 이자"],[1,S.rate].map(r=>[r+"%",won(pay(12,r/100)),won(12000*r)])),
        S.rate===1?"두 조건이 같아 월 상환액도 같아요.":`월 1%일 때보다 한 달에 ${won(pay(12,S.rate/100)-monthly)} 더 내요.`),
      S=>hud("월 상환액",won(pay(12,S.rate/100))),
      S=>display([coins("base","첫 이자 · 1%",72),coins("cost","첫 이자 · "+S.rate+"%",72*S.rate)])),
    step("갚을 여력","기간을 줄여도 감당할까요?",
      "월 1%로 돌아가요. 생활비와 비상금을 빼고 매달 쓸 수 있는 돈을 정해 보세요.",
      S=>answer(pick(S,"shortTerm","갚는 기간",[6,12,18,24],"개월")+slide(S,"free","한 달 여유",5,25,1,"만 원"),
        `매달 ${won(pay(S.shortTerm,.01))}을 내면 ${won(Math.abs(spare(S)))}${spare(S)<0?"이 모자라요":"이 남아요"}. 기간을 줄이면 총이자는 줄어요.`),
      S=>[["월 상환액",won(pay(S.shortTerm,.01)),1],["총이자",won(pay(S.shortTerm,.01)*S.shortTerm-1200000)]],
      S=>display([coins("free","여유",S.free*7,"acc"),coins("due","월 상환액",pay(S.shortTerm,.01)*.0007,spare(S)<0?"bad":"sun")]))
  ]});

  const fees=n=>seq(n,i=>{
    const left=360000*(n-i)/n;
    return [i+1,num(left),num(left*.01),num(360000/n+left*.01)];
  });
  const fee=n=>1800*(n+1);
  function carry(S,months){
    let debt=300000,cost=0;
    return seq(months,()=>{
      debt*=1-S.ratio/100;
      cost+=debt*.01;
      const row=[debt,cost];
      debt+=(S.step===4?S.add:0)*10000;
      return row;
    });
  }
  const remain=(S,n)=>carry(S,n).at(-1);
  const ratio=S=>pick(S,"ratio","갚는 원금 비율",[10,50,100],"%");
  const cardLesson=lesson("card","카드와 할부","36만 원짜리 자전거를 사면 언제 얼마가 나갈까요?","결제일 할부 수수료 리볼빙 한도 체크카드",
    {day:0,months:3,split:6,ratio:10,add:6,spent:35,kind:0},[
    step("두 날짜","오늘 샀는데 잔액은 그대로예요",
      "외상 장부에 적듯 신용카드로 사면 갚을 돈이 생겨요. 통장에 50만 원이 있고 <b>결제일</b>에 한꺼번에 낸다고 해요.",
      S=>answer(choose(S,"day","언제 볼까요?","산 날","결제일 출금 뒤"),S.day?"36만 원이 빠져 14만 원이 남아요.":"잔액 중 36만 원은 카드값으로 남겨 둬요."),
      S=>hud("통장 잔액",man(50-36*S.day)),
      S=>display([safe("내 통장"),clock(S.day?"결제일":"산 날",S.day?.95:.1),card("신용카드")],S.day?[[0,1],[1,2]]:[])),
    step("수수료","나눠 내는 값도 따로 있어요",
      "36만 원을 똑같이 나눠 갚아요. 갚기 전 잔액의 1%가 매달 <b>할부 수수료</b>예요. 표는 원 단위예요.",
      S=>answer(pick(S,"months","할부 기간",[2,3],"개월")+table(["회","잔액","수수료","낼 돈"],fees(S.months)),
        `원금은 매달 ${won(360000/S.months)}씩 내고 수수료는 줄어요.`),
      S=>hud("수수료 합계",won(fee(S.months))),
      S=>display(fees(S.months).map(([i])=>coins("fee"+i,i+"회 수수료",150*(S.months-i+1)/S.months)))),
    step("총액 비교","한 번에 낼 때와 비교해요",
      "<b>일시불</b>과 월 1% 할부로 낼 돈을 원 단위로 비교해요.",
      S=>answer(pick(S,"split","할부 기간",[3,6,12],"개월")+table(["방식","첫 납부","총액"],[["일시불",num(360000),num(360000)],["할부",fees(S.split)[0][3],num(360000+fee(S.split))]]),
        `할부로 총 ${won(fee(S.split))} 더 내요.`),
      S=>hud("추가 비용",won(fee(S.split))),
      S=>display([card("첫 납부액"),bar("once","일시불",162),bar("split","할부",(360000/S.split+3600)*.00045,"sun")]),
      "무이자 할부는 적용 기간과 조건을 확인해요."),
    step("일부만 갚기","넘긴 돈에는 이자가 붙어요",
      "<b>리볼빙</b>은 일부만 갚고 나머지를 넘겨요. 30만 원 중 매달 최소 10%를 갚고 이자는 따로 내요.",
      S=>answer(ratio(S)+table(["회","넘긴 원금","누적 이자"],carry(S,3).map(([v,c],i)=>[i+1,won(v),won(c)])),
        "넘긴 원금에 한 달마다 1%씩 붙여요. 새로 쓴 돈은 없어요."),
      S=>hud("세 달 이자",won(remain(S,3)[1])),
      S=>display(carry(S,3).map(([v],i)=>coins("debt"+i,(i+1)+"회 뒤",v/1800)))),
    step("새 카드값","갚는데도 빚이 늘 수 있어요",
      "첫 청구액은 30만 원이에요. 남긴 원금에 새 카드값을 더해 다음 달에 청구해요. 월 1% 이자는 따로 내요.",
      S=>answer(ratio(S)+slide(S,"add","매달 새로 쓰는 돈",0,10,1,"만 원"),
        `여섯 번째 납부 뒤 ${won(remain(S,6)[0])}을 넘겨요. 새로 쓰는 돈이 갚는 원금보다 크면 빚이 늘어요.`),
      S=>hud("누적 이자",won(remain(S,6)[1])),
      S=>{const B=chart(carry(S,6).map(r=>r[0]),{sp:70,w:50,unit:.0003,tone:i=>i===5?"sun":"acc"});
        return {B,L:[under(B[0],"첫 잔액"),above(B[5],"여섯째 잔액")],V:[[175,0,220]]};}),
    step("한도","얼마까지 쓸 수 있을까요?",
      "카드 <b>한도</b>는 100만 원이지만 이번 달 갚을 돈은 40만 원만 마련했어요.",
      S=>answer(slide(S,"spent","이번 달 사용액",0,100,5,"만 원"),S.spent>40?`예산보다 ${man(S.spent-40)} 더 썼어요.`:`예산 안에서 ${man(40-S.spent)} 더 쓸 수 있어요.`),
      S=>hud("남은 한도",man(100-S.spent)),
      S=>display([bar("limit","한도",170,"steel"),bar("budget","예산",68),bar("use","사용액",S.spent*1.7,S.spent>40?"bad":"green")])),
    step("카드 종류","통장에서 언제 빠질까요?",
      "50만 원이 든 통장으로 36만 원을 결제해요. <b>체크카드</b>는 보통 바로 빠지고 신용카드는 정해진 날에 내요.",
      S=>answer(choose(S,"kind","카드 바꾸기","체크카드","신용카드"),S.kind?"통장에 50만 원이 보여도 36만 원은 갚을 돈이에요.":"바로 빠지면 통장에는 14만 원이 보여요."),
      S=>hud("나중에 낼 돈",man(36*S.kind)),
      S=>display([card(S.kind?"신용":"체크",S.kind?"acc":"teal"),coins("balance","결제 직후 잔액",S.kind?150:42)]))
  ]);

  const creditLesson=lesson("credit","신용이란 무엇인가","약속한 날에 돈을 갚을 수 있을지 어떤 단서로 살펴볼까요?","상환 기록 연체 사용률 보증",
    {record:3,late:0,used:40,annual:6,balance:4,defaulted:0},[
    step("빌려줄 때","약속을 지킬 수 있을까요?",
      "도서관에서 책을 제때 돌려줬는지 보듯 돈을 빌려줄 때도 갚은 기록을 봐요. 약속대로 갚을 거라는 믿음이 <b>신용</b>이에요.</p><p>앞으로 갚을 여력도 중요해요. 소득이 같아도 이미 갚는 빚이 많으면 새로 갚을 여유가 줄어요.",
      null,()=>hud("살필 것","기록과 여력"),
      ()=>display([person("me","빌리는 사람"),doc("log","납부 기록"),safe("빌려주는 곳")],[[0,1],[1,2]])),
    step("납부 기록","달력에 표시가 쌓여요",
      "반년 동안 매달 한 번씩 갚기로 했어요. 약속한 날에 갚을 때마다 회색 칸 하나를 채워 보세요.",
      S=>answer(slide(S,"record","제때 낸 횟수",0,6,1,"회"),`앞으로 ${6-S.record}번 더 낼 차례예요. 회색은 아직 날짜가 오지 않은 달이에요.`),
      S=>hud("제때 납부",S.record+"회"),
      S=>{const B=seq(6,i=>part("doc","bill"+i,(i-2.5)*78,0,{m:i<S.record?"green":"off",h:68,w:52}));
        return {B,L:[under(B[0],"첫 달"),above(B[5],"여섯째 달")]};},
      "납부 횟수가 그대로 신용점수가 되지는 않아요. 평가 기준은 기관마다 달라요."),
    step("연체","늦게 갚으면 끝일까요?",
      "약속한 날짜를 넘겨도 돈을 내지 못한 상태가 <b>연체</b>예요. 나중에 갚아도 늦게 낸 기록이 남을 수 있어요.",
      S=>answer(choose(S,"late","납부 상황","제때 냄","기한 지남","늦게 냄"),["약속한 날에 갚았어요.","연체 이자가 붙을 수 있어요. 납부처에 바로 문의해요.","밀린 돈을 갚았어요. 기록에 미치는 영향은 금액과 기간에 따라 달라요."][S.late]),
      S=>hud("미납금",S.late===1?"있음":"없음"),
      S=>display([clock("납부일",S.late?.9:.5),doc("log",["제때 납부","미납","늦게 납부"][S.late],["green","bad","sun"][S.late])])),
    step("사용률","한도 중 얼마를 썼나요?",
      "100만 원까지 빌릴 수 있는 계좌예요. <b>한도 사용률</b>은 빌린 금액을 한도로 나눈 비율이에요.",
      S=>answer(slide(S,"used","빌린 금액",0,100,5,"만 원"),`${S.used}만 ÷ 100만 × 100 = ${S.used}%예요. 더 빌릴 수 있는 몫은 ${man(100-S.used)}이에요.`),
      S=>hud("사용률",S.used+"%"),
      S=>display([safe("한도 100만 원"),bar("used","빌린 몫",S.used*1.6),bar("unused","남은 몫",(100-S.used)*1.6,"steel")]),
      "이 비율만으로 신용점수를 계산할 수는 없어요."),
    step("이율 차이","신용이 좋으면 왜 이율이 낮아질까요?",
      "빌려준 돈을 돌려받을 가능성이 높다고 보면 낮은 이율을 제시할 수 있어요. 100만 원을 1년 뒤 한 번에 갚아 봐요.",
      S=>answer(pick(S,"annual","비교할 연 이율",[4,6,8],"%"),`1년 이자는 ${man(S.annual)}이에요. 연 4%와의 차이는 ${man(S.annual-4)}이에요.`),
      S=>hud("원금과 이자",man(100+S.annual)),
      S=>display([coins("base","연 4% 이자",80),coins("cost",`연 ${S.annual}% 이자`,S.annual*20)]),
      "담보나 갚는 기간도 이율에 영향을 줘요."),
    step("잔액 점검","자동이체도 잔액이 필요해요",
      "내일 8만 원이 빠져나가요. 전날 알림을 보고 통장에 필요한 돈이 있는지 확인해 보세요.",
      S=>answer(slide(S,"balance","통장 잔액",0,12,1,"만 원"),S.balance<8?`${man(8-S.balance)}이 부족해요. 채우기 어렵다면 납부처에 미리 문의해요.`:"낼 돈이 준비됐어요. 내일 실제로 빠져나갔는지도 확인해요."),
      S=>hud("준비",S.balance<8?"부족":"충분"),
      S=>display([phone("전날 알림","bell"),coins("cash","잔액",S.balance*14,S.balance<8?"bad":"green"),doc("bill","8만 원")])),
    step("보증","다른 사람의 빚도 내 부담이 될까요?",
      "친구가 빌린 돈에 <b>보증</b>을 서면 친구가 못 갚을 때 약정에 따라 내가 대신 갚아야 할 수 있어요.",
      S=>answer(choose(S,"defaulted","친구의 상황","다 갚음","갚지 못함"),S.defaulted?"보증인에게도 청구가 올 수 있어요. 서명 전에 책임질 금액과 기간을 살펴요.":"친구가 빚을 다 갚아 대신 낼 돈이 없어요."),
      S=>hud("대신 갚을 부담",S.defaulted?"생길 수 있어요":"없어요"),
      S=>display([person("friend","친구",S.defaulted?"off":"green"),safe("빌려준 곳"),person("me","보증인",S.defaulted?"bad":"steel")],S.defaulted?[]:[[0,1]]))
  ]);

  // 단위는 만 원. 자기 돈의 기회비용과 대출 이자를 분리해요.
  const modes=["월세","전세","매매"];
  const costs=(years,rent,rate)=>[12*rent+1000*rate/100,10000*rate/100,10000*rate/100+10000*.04].map(v=>v*years);
  const compare=values=>display(values.map((v,i)=>bar("mode"+i,modes[i]+" "+num(v)+"만",v/Math.max(...values)*170,["acc","sun","teal"][i])));
  const extra=S=>S.moveFee+S.repair;
  const finalCosts=S=>costs(2,S.rent,S.yieldRate);
  const housingLesson=lesson("housing","집에 드는 돈","집에 묶이는 돈과 살면서 드는 비용을 나눠 봐요.","월세 전세 매매 보증금 기회비용 등기",
    {mode:0,years:2,deposit:5000,price:20000,moveFee:60,repair:30,clause:0,rent:40,yieldRate:3},[
    step("세 방식","처음 내는 돈은 어디로 갈까요?",
      "물건을 빌릴 때 맡기는 돈처럼 <b>보증금</b>은 계약이 끝나면 돌려받기로 한 돈이에요. 집을 사면 소유권을 얻어요.",
      S=>answer(choose(S,"mode","사는 방식",...modes),["보증금 1천만 원을 맡기고 매달 40만 원씩 내요.","전세는 여기서 보증금 1억 원을 맡기고 월세는 안 내요.","2억 원짜리 집을 내 돈 1억 원과 대출 1억 원으로 사요."][S.mode]),
      S=>hud("처음 필요한 내 돈",S.mode?"1억 원":"1천만 원"),
      S=>display([coins("mine","내 돈",S.mode?150:15),house(modes[S.mode],["acc","sun","teal"][S.mode]),S.mode===2?safe("대출"):doc("contract","임대차 계약")],S.mode===2?[[0,1],[2,1]]:[[0,1]])),
    step("기간 맞추기","같은 기간에 얼마가 나갈까요?",
      "월세는 월 40만 원, 전세는 월세가 없어요. 매매는 대출 1억 원에 연 4% 이자만 내요. 우선 월세와 이자만 세요.",
      S=>answer(pick(S,"years","거주 기간",[1,2,3],"년")+table(["기간","월세","전세","매매"],[[S.years+"년",man(480*S.years),"0원",man(400*S.years)]]),"전세도 돈을 맡겨 두는 동안 포기한 이자가 있어요."),
      S=>hud("거주 기간",12*S.years+"개월"),
      S=>display([bar("mode0","월세",60*S.years),bar("mode1","전세",0),bar("mode2","매매 이자",50*S.years,"teal")])),
    step("맡긴 돈","보증금을 저축했다면요?",
      "내 돈을 연 3%로 1년 저축했다면 받을 이자를 생각해 봐요. 이렇게 다른 선택을 포기한 값이 <b>기회비용</b>이에요.",
      S=>answer(slide(S,"deposit","보증금",1000,10000,1000,"만 원"),`${man(S.deposit)} × 3% = ${man(S.deposit*.03)}이에요. 집주인에게 더 내는 돈은 없어요.`),
      S=>hud("한 해 포기한 이자",man(S.deposit*.03)),
      S=>display([house("보증금"),clock("1년",1),coins("lost","포기한 이자",S.deposit*.017)])),
    step("집값과 빚","집값이 바뀌면 내 몫은요?",
      "2억 원에 산 집에 대출 1억 원이 남았어요. 지금 집값에서 남은 빚을 빼면 내 몫인 <b>순자산</b>을 구할 수 있어요.",
      S=>answer(slide(S,"price","지금 집값",15000,25000,1000,"만 원"),`${man(S.price)}에서 대출을 빼면 ${man(S.price-10000)}이에요. 집값이 내려가도 빚은 그대로예요.`),
      S=>hud("내 몫",man(S.price-10000)),
      S=>display([house("내 집"),bar("debt","대출",110,"navy"),bar("net","내 몫",(S.price-10000)*.011)])),
    step("숨은 비용","한 번 내는 돈도 나눠 봐요",
      "이사할 때 한 번 낸 돈과 내가 맡기로 한 수리비를 24개월에 고르게 나눠 보세요.",
      S=>answer(pick(S,"moveFee","이사비",[30,60,90],"만 원")+pick(S,"repair","수리비",[0,30,60],"만 원"),`${man(extra(S))} ÷ 24개월 = 한 달에 ${won(extra(S)*10000/24)}꼴이에요.`),
      S=>hud("합계",man(extra(S))),
      S=>display([["pack","box","이삿짐",{w:80,d:70,h:60}],coins("move","이사비",S.moveFee*1.8),coins("fix","수리비",S.repair*1.8,"teal")])),
    step("계약서","말로 들은 조건이 적혀 있나요?",
      "집 주소와 계약 상대가 맞는지 먼저 확인해요. 계약서에서 나중에 돈이 오갈 조건도 찾아보세요.",
      S=>answer(choose(S,"clause","확인할 항목","보증금","수리","관리비"),["보증금 액수와 돌려받을 날짜, 반환 조건을 확인해요.","고장 난 곳을 기록하고 누가 언제 비용을 낼지 적어요.","포함된 항목과 별도로 낼 요금을 구분해요."][S.clause]),
      S=>hud("확인할 곳",["반환 조건","비용 부담","포함 항목"][S.clause]),
      S=>display([house("집 주소"),doc("contract","계약서"),[safe("보증금"),doc("fixList","수리 목록"),coins("bill","관리비",55)][S.clause]]),
      "등기사항증명서에서 소유자와 담보로 잡힌 내역을 확인해요. 보증금을 돌려받지 못할 위험도 살펴요."),
    step("직접 비교","내 돈이 묶이는 값도 더해요",
      "월세는 1천만 원, 전세와 매매는 각 1억 원을 넣어요. 2년간 월세나 대출 이자에 놓친 저축 이자도 더해요.",
      S=>answer(slide(S,"rent","한 달 월세",20,80,5,"만 원")+pick(S,"yieldRate","저축 연 이율",[1,3,5],"%"),
        `매매는 1억 원을 연 4%로 빌려 전세보다 ${man(finalCosts(S)[2]-finalCosts(S)[1])} 더 들어요.`),
      S=>hud("월세 방식 합계",man(finalCosts(S)[0])),
      S=>compare(finalCosts(S)),
      "단리로 계산해요. 집값 변동, 보증금 손실, 세금과 이사·수리비는 뺐어요.")
  ]);

  const checks=["상대 신원","받는 계좌","송금 이유"];
  const done=S=>checks.filter((_,i)=>S["check"+i]).length;
  const claim=S=>100000*1.2**S.elapsed;
  const scamLesson=lesson("scam","돈을 노리는 말","돈을 보내기 전에 멈춰서 어떤 말과 숫자를 확인할까요?","고수익 보장 다단계 폰지 사칭 지급정지 신고",
    {elapsed:6,rush:0,stop:0,channel:0,sent:0,check0:0,check1:0,check2:0},[
    step("달콤한 말","큰 수익을 보장한다고요?",
      "경고등이 켜지듯 ‘원금은 안전하고 큰 수익도 확실하다’는 말을 들으면 멈춰요. <b>고수익 보장</b>은 의심할 신호예요.</p><p>어디서 수익이 나는지, 손실은 누가 부담하는지 설명을 피하면 돈을 보내지 마세요.",
      null,()=>hud("먼저 할 일","송금 보류"),
      ()=>display([phone("수익 보장","chat",true),["breaker","cut","멈춤",{open:1}],safe("내 돈")])),
    step("속도 계산","매달 20%씩 불어난다면요?",
      "10만 원에 매달 20%씩 붙고 그 수익까지 다시 넣는다는 말이에요. 약속대로라면 매달 1.2를 곱해요.",
      S=>answer(slide(S,"elapsed","지난 기간",1,12,1,"개월"),`약속대로라면 ${won(claim(S))}, 처음의 ${num1(claim(S)/100000)}배예요. 계산이 맞아도 실제로 받을 수 있다는 증거는 없어요.`),
      S=>hud("약속한 금액",won(claim(S))),
      S=>display([coins("initial","처음",20),clock(S.elapsed+"개월",S.elapsed/12),coins("promise","약속한 돈",claim(S)/5000,"bad")])),
    step("시간 압박","지금만 된다는 말에 멈춰요",
      "‘지금 보내야 해요. 다른 사람에게 말하지 마세요.’ 서두르게 하거나 주변과 상의하지 못하게 하면 확인할 시간이 사라져요.",
      S=>answer(choose(S,"rush","어떻게 할까요?","계속 듣기","끊고 상의하기"),S.rush?"믿을 만한 사람과 함께 사실을 확인해요.":"통화가 길어져도 상대의 신원은 확인되지 않아요. 일단 끊어요."),
      S=>hud("통화",S.rush?"종료":"진행 중"),
      S=>display([phone(S.rush?"통화 종료":"재촉","clock",!S.rush),S.rush?person("helper","함께 확인","green"):clock("시간 압박",.94)])),
    step("돈의 출처","새 돈이 끊기면 어떻게 될까요?",
      "판매보다 사람을 데려온 대가를 앞세우는 다단계는 주의해요. <b>폰지 사기</b>는 새로 받은 돈을 수익인 것처럼 앞사람에게 줘요.",
      S=>answer(choose(S,"stop","폰지 구조에서 새 돈이","들어옴","끊김"),S.stop?"다른 수익이 없다면 지급이 막혀요.":"처음에 돈을 받았어도 실제 수익이라는 증거가 되지 않아요."),
      S=>hud("지급",S.stop?"막힘":"새 돈에 의존"),
      S=>display([["crowd","new","새 참여자",{n:5,w:104,d:88}],["breaker","cut",S.stop?"막힘":"새 돈",{open:S.stop?1:2}],person("old","앞 참여자",S.stop?"off":"sun")],S.stop?[]:[[0,1],[1,2]])),
    step("가짜 연락","화면에 뜬 이름만 믿어도 될까요?",
      "가족이나 기관 이름이 떠도 다른 사람이 흉내 낸 <b>사칭</b>일 수 있어요. 상대가 보낸 연락처로는 확인하기 어려워요.",
      S=>answer(choose(S,"channel","돈을 요구한 연락","가족 문자","기관 전화"),S.channel?"전화를 끊고 직접 찾은 공식 대표번호로 문의해요. 인증번호는 알려 주지 않아요.":"문자 속 링크를 열지 말고 평소 저장한 가족 번호로 직접 전화해요."),
      S=>hud("다시 걸 곳",S.channel?"공식 대표번호":"저장한 번호"),
      S=>display([phone(S.channel?"기관 사칭":"가족 사칭",S.channel?"bell":"mail",true),S.channel?doc("official","공식 안내"):person("family","가족","teal")])),
    step("확인과 신고","이미 보냈다면 바로 알려요",
      "의심스러운 송금 요구를 받았어요. 한국에서 전화 금융사기가 의심되면 경찰 <b>112</b>에 신고할 수 있어요.",
      S=>answer(choose(S,"sent","지금 상황","보내기 전","이미 보냄"),S.sent?"즉시 112에 신고하고 금융회사에 지급정지를 요청해요. 이체 내역과 대화도 보관해요.":"송금을 멈추고 직접 찾은 공식 연락처로 확인해요. 의심스러운 연락은 112에 신고해요."),
      S=>hud("우선 행동",S.sent?"즉시 신고":"송금 중단"),
      S=>display([phone("112","shield"),S.sent?safe("지급정지 요청","sun"):["breaker","cut","송금 중단",{open:1}],doc("proof","대화 기록")])),
    step("보내기 전","세 가지를 따로 확인했나요?",
      "지인이 낯선 계좌로 돈을 부탁했어요. 원래 알던 번호로 직접 통화했다고 가정하고 확인한 항목을 하나씩 눌러 보세요.",
      S=>answer(checks.map((t,i)=>act("toggle"+i,(S["check"+i]?"✓ ":"○ ")+t,!S["check"+i])).join(""),
        done(S)===3?"다 확인해도 재촉하거나 의심이 남으면 보내지 마세요.":"확인하지 못한 항목이 있어요. 송금을 미뤄요."),
      S=>hud("확인한 항목",done(S)+" / 3"),
      S=>display(checks.map((t,i)=>doc("check"+i,(S["check"+i]?"✓ ":"")+t,S["check"+i]?"green":"off"))))
  ],Object.fromEntries(checks.map((_,i)=>["toggle"+i,S=>{S["check"+i]^=1;}])));
  return [cardLesson,creditLesson,housingLesson,scamLesson];
})();
