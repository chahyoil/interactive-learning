"use strict";
// 기둥과 삼각 지붕이 있는 은행
SIZE.macro4Bank=[108,80,100];
ART.macro4Bank=(w,d,h,o)=>{
  const roof=MAT[o.m==="off"?"off":o.m||"acc"];
  let s=cube(0,0,0,w,d,8,MAT.steel)+cube(5,4,8,w-10,d-24,54,MAT.white)
    +onF(43,8,22,35,d-20,"#35445f");
  for(let i=0;i<4;i++){
    const x=13+i*27;
    s+=cyl(x,d-10,8,9,5,MAT.steel)+cyl(x,d-10,13,6,44,MAT.white)+cyl(x,d-10,57,9,5,MAT.steel);
  }
  return s+cube(0,0,62,w,d,8,roof)+pg([[0,d,70],[w/2,d,h],[w,d,70]],roof[1])
    +pg([[w/2,0,h],[w/2,d,h],[w,d,70],[w,0,70]],roof[2])+word("₩","F",w/2,d,81,16,"#fff");
};
SIZE.macro4Tulip=[76,76,132];
ART.macro4Tulip=(w,d,h,o)=>{
  const [a,b]=P(38,38,94);
  return cyl(38,38,0,27,36,MAT.card)+cyl(38,38,32,32,9,MAT.card)+disc(38,38,41,27,"#79533d")
    +cyl(38,38,41,3,56,MAT.green)
    +`<g transform="translate(${a} ${b})"><path fill="#55a66d" d="M0 44Q-34 38 -32 7Q-7 16 0 44M0 35Q32 31 31 1Q6 10 0 35"/><path fill="#f26963" d="M-23 -34L-10 -22L0 -38L10 -22L23 -34Q28 4 0 6Q-28 4 -23 -34Z"/><path fill="#ffad81" d="M-23 -34Q-17 -3 9 4Q-28 11 -23 -34Z"/></g>`;
};

const [BUBBLE,CRISIS,DEBTCRISIS,GROWTH_,MACROWRAP]=(()=>{
  const lesson=(id,title,sub,key,initial,steps,acts={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...initial}),acts,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].view(S).hud,steps
  });
  function step(n,h,b,view,control,r){
    return {n,h,k:control?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,view,
      scene:S=>view(S).scene,...(control?{c:S=>ctl(control(S))+"<p>"+view(S).note+"</p>"}:{})};
  }
  const choose=(label,key,...opts)=>S=>picks(label,key,opts,S[key]);
  const slide=(label,key,min,max,inc,unit)=>S=>range(label,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
  const obj=(art,id,label,o={},value)=>({art,id,label,o,value});
  const bank=(id,t,m="acc")=>obj("macro4Bank",id,t,{m});
  const people=(t,n=6)=>obj("crowd","people",t,{n});
  const paper=t=>obj("doc","paper",t,{w:68,h:88,d:26});
  const firm=(t,m="white")=>obj("tower","firm",t,{m});
  const globe=t=>obj("globe","world",t);
  const safe=t=>obj("safe","vault",t,{m:"teal"});
  const box=(t,m="card")=>obj("pack","goods",t,{w:85,d:72,h:62,m});
  const bar=(id,t,value,height,m="sun")=>obj("bar",id,t,{h:Math.max(3,height),grow:1,m},value);
  // 값은 막대 위에, 단위와 항목은 아래에 둬요.
  function scene(items,flows=[],bend=0){
    const B=[],L=[],W=[];
    items.forEach(({art,id,label,o,value},i)=>{
      const x=(i-(items.length-1)/2)*(items.length===2?300:214);
      const b=part(art,id,x,i===1?bend:0,o);
      B.push(b);
      L.push(under(b,label));
      if(value!=null)L.push(above(b,String(value),{tone:o.m==="bad"?"bad":"sun"}));
      if(i&&flows[i-1]){
        const f=flows[i-1];
        W.push(link(B[i-1],b,{back:f<0,flow:go2(1.6,Math.abs(f)===2?"bad":"sun"),arrow:1}));
      }
    });
    return {B,L,W,V:items.some(i=>i.art==="bar")?[[0,0,205]]:[]};
  }
  const result=(items,label,value,note,flows,bend)=>({scene:scene(items,flows,bend),hud:[[label,String(value),1]],note});
  const tulip=obj("macro4Tulip","flower","튤립");
  const building=firm("상가");
  const price=(v,m)=>bar("price","거래 가격",v+"억",v*12,m);
  const BUBBLE=lesson("bubble","거품이 부풀 때","상가에서 받는 월세는 그대로인데 값은 왜 뛸까요?","자산 가격 기대 대출 튤립 열풍",{sale:12,round:1,loan:6,drop:3,signal:0,history:0},[
    step("값과 가치","월세로 짐작한 값과 견줘요","비눗방울처럼 가격만 부풀 수 있어요. 벌어들일 돈으로 따진 가치보다 가격이 크게 높아진 상태를 <b>거품</b>이라고 해요.",
      S=>result([building,bar("worth","추정 가치","8억",96,"acc"),price(S.sale)],"가격 차이",S.sale-8+"억",`월세로 짐작한 가치는 8억 원이에요. 거래 가격과의 차이는 <b>${S.sale-8}억 원</b>이에요.`),
      slide("거래 가격","sale",8,16,1,"억 원"),"앞으로 받을 월세나 금리가 달라지면 추정 가치도 바뀌어요."),
    step("기대의 고리","값이 오르니 더 몰려요","처음 두 명이 상가를 사려 해요. 한 명당 값이 1억 원씩 오르고, 오른 액수 1억 원마다 다음 번에 한 명씩 더 온다고 해 봐요.",
      S=>{let n=2,v=2;for(let i=0;i<S.round;i++){v+=n;n*=2;}
        return result([people("이번 손님",n/2),building,price(v)],"다음 손님",n+"명",`시작 가격은 2억 원이에요. 이번에 ${n/2}명이 몰려 <b>${v}억 원</b>이 됐어요.`,[1,1],-40);},
      S=>pickN("몇 번째 거래까지 볼까요?","round",[1,2,3],S.round,"회"),"가격 상승이 다음 수요를 키우는 고리만 떼어 낸 모형이에요."),
    step("빚의 힘","같은 돈으로 더 큰값을 불러요","상가를 사려는 사람마다 가진 돈은 4억 원이에요. 은행이 빌려주는 한도가 커지면 경쟁에서 얼마까지 부를 수 있을까요?",
      S=>result([bank("a","은행"),bar("loan","대출",S.loan+"억",12*S.loan,"acc"),bar("bid","최대 금액",4+S.loan+"억",12*(4+S.loan))],"살 수 있는 한도",4+S.loan+"억",`내 돈 4억 원에 빚을 보태면 ${4+S.loan}억 원이에요. 여럿이 이렇게 경쟁하면 값이 더 뛸 수 있어요.`),
      slide("빌리는 돈","loan",0,10,1,"억 원")),
    step("값이 꺾이면","가격은 내려도 빚은 남아요","10억 원짜리 상가를 빚 8억 원을 끼고 샀어요. 거품이 꺼진 뒤 상가를 팔아서 원금을 갚을 수 있을까요?",
      S=>{const v=10-S.drop,d=v-8;return result([price(v),bar("loan","갚을 빚","8억",96,"acc"),bank("a","은행")],"값에서 빚을 빼면",d+"억",d<0?`팔아도 <b>${-d}억 원</b>이 모자라요. 이런 일이 겹치면 은행도 돈을 떼일 수 있어요.`:`원금을 갚고 ${d}억 원이 남아요. 이자와 거래 비용은 뺐어요.`);},
      slide("떨어진 금액","drop",0,6,1,"억 원")),
    step("미리 알까","같은 가격표를 다르게 읽어요","월세는 그대로인데 상가 값이 두 배가 됐어요. 이웃에 새 역이 생긴다는 소식도 들려요.",
      S=>result([building,S.signal?people("미래 손님",9):paper("월세 기록")],"판단 근거",S.signal?"앞으로의 수입":"지금 수입",S.signal?"역이 생겨 월세가 오를 수도 있어요. 미래 수입을 몰라 거품을 미리 가리기 어렵다는 시각이에요.":"월세와 가격의 차이가 빠르게 커졌어요. 이 차이로 위험을 일찍 알아챌 수 있다는 시각이에요."),
      choose("어디에 눈을 둘까요?","signal","현재 월세","새 역 소식")),
    step("튤립 열풍","꽃이 피기 전에 값이 뛰었어요","17세기 네덜란드에서 일부 희귀한 튤립 알뿌리의 거래 가격이 치솟았다가 급락했어요. 이를 <b>튤립 열풍</b>이라고 불러요.",
      S=>result([tulip,paper("거래 약속"),people(S.history?"줄어든 손님":"몰려든 손님",S.history?2:9)],"거래 분위기",S.history?"열기 식음":"과열",S.history?"높은 값에 살 사람이 줄자 앞서 약속한 거래를 두고 다툼도 생겼어요.":"나중에 알뿌리를 주고받기로 미리 약속하는 거래도 있었어요.",S.history?[]:[-1,-1]),
      choose("시기를 바꿔 보세요","history","열풍 속","값이 꺾인 뒤")),
    step("번지는 길","한 건물 밖으로 눈을 돌려요","상가 값이 떨어져 은행이 대출을 줄이면 옆 가게도 물건 살 돈을 구하기 어려워져요. <b>빚으로 이어진 관계</b>를 살피는 까닭이에요.",
      ()=>result([building,bank("a","은행"),box("가게 재고")],"살펴볼 것","대출 연결","",[2,2],-55),null,"이 모형은 경제에 충격이 퍼지는 원리를 보여 줘요. 사고팔 시점을 알려 주지 않아요.")
  ]);
  const CRISIS=lesson("financial-crisis","금융 위기는 어떻게 번져요","한 은행의 문제가 가게 문 앞까지 오는 길을 따라가요.","은행 예금 보호 최후의 대출자 대공황 금융 규제",{fail:0,deposit:6,cash:3,phase:0,capital:3,depression:0},[
    step("은행 사이","은행도 옆 은행에서 빌려요","다리로 이어진 섬처럼 은행도 돈으로 이어져요. 들은행이 숲은행에 빌려주고 숲은행은 강은행에 빌려줘요. 여러 곳에서 돈길이 막히면 <b>금융 위기</b>로 번질 수 있어요.",
      ()=>result([bank("a","들은행"),bank("b","숲은행","teal"),bank("c","강은행","violet")],"흐르는 돈","대출금","",[1,1],-50)),
    step("쓰러뜨리기","못 받은 돈이 손실이 돼요","강은행이 무너지면 숲은행은 5억 원을 잃어요. 숲은행은 3억 원까지만 버티고, 나머지는 들은행이 잃는다고 해 봐요.",
      S=>{const lost=S.fail*5;return result([bank("a","들은행",lost?"sun":"acc"),bank("b",lost?"숲은행 부실":"숲은행",lost?"bad":"teal"),bank("c",lost?"강은행 파산":"강은행",lost?"off":"violet")],"들은행 손실",Math.max(0,lost-3)+"억",lost?"숲은행이 떠안지 못한 5억 − 3억 = <b>2억 원</b>이 들은행 손실로 넘어가요.":"강은행이 갚으면 숲은행도 들은행에 약속한 돈을 돌려줘요.",lost?[-2,-2]:[-1,-1]);},
      choose("강은행 상태","fail","정상","쓰러뜨리기")),
    step("예금 보호","불안해서 줄을 서기 전에","은행이 문을 닫아도 정해진 범위에서 예금을 돌려주는 <b>예금 보호</b> 제도가 있어요. 보리나라의 보호 한도는 한 사람당 5천만 원이에요.",
      S=>result([safe("보호 기금"),bar("covered","보호 금액",Math.min(5,S.deposit)+"천만",Math.min(5,S.deposit)*24,"green"),bar("rest","한도 초과",Math.max(0,S.deposit-5)+"천만",Math.max(0,S.deposit-5)*24,"bad")],"예금",S.deposit+"천만 원",S.deposit>5?"한도를 넘은 부분은 이 제도로 보장받지 못해요.":"이 예금은 전액 보호돼요. 급히 돈을 찾으러 갈 이유가 줄어요."),
      slide("한 은행에 맡긴 돈","deposit",1,10,1,"천만 원"),"보호 대상과 한도는 나라와 상품에 따라 달라요."),
    step("급한 돈","오늘 쓸 현금만 모자라요","내일 6억 원이 들어오지만 오늘은 현금이 2억 원뿐이에요. 오늘 6억 원을 내줘야 해요. 이때 중앙은행이 <b>최후의 대출자</b>가 될 수 있어요.",
      S=>result([bank("central","중앙은행","navy"),bank("b","숲은행"),people("예금자",S.cash+2)],"오늘 부족액",4-S.cash+"억",S.cash===4?"현금 2억 원과 빌린 4억 원으로 오늘 인출을 감당해요.":"지금 내줄 수 있는 돈은 "+(2+S.cash)+"억 원이에요.",[S.cash?1:0,1],40),
      slide("긴급 대출","cash",0,4,1,"억 원"),"잠깐 현금이 부족한 문제와 가진 것을 다 팔아도 빚을 못 갚는 문제는 달라요."),
    step("2008년","주택 대출이 세계로 이어졌어요","2008년 세계 금융 위기 때 미국 주택 대출에서 난 손실이 여러 나라로 퍼졌어요. 대출을 묶어 만든 금융 상품을 곳곳에서 갖고 있었거든요.",
      S=>result([firm("주택",S.phase===0?"bad":"white"),paper("금융 상품"),S.phase===2?globe("세계 금융시장"):bank("a","금융회사",S.phase?"bad":"acc")],"충격의 순서",S.phase+1+"번째",["집값이 떨어지고 대출을 갚지 못하는 일이 늘었어요.","대출금을 받을 권리를 담은 상품의 가치도 떨어졌어요.","누가 얼마나 잃었는지 몰라 금융회사끼리 돈 빌려주기를 꺼렸어요."][S.phase],[S.phase?2:0,S.phase===2?2:0]),
      choose("어디까지 따라갈까요?","phase","주택","상품","세계")),
    step("안전판","손실에 대비할 돈을 정해요","위기 뒤 은행이 손실을 견딜 <b>자기자본</b>을 더 갖추도록 규제가 강화됐어요. 대출에서 4억 원을 잃으면 어떻게 될까요?",
      S=>result([bar("capital","자기자본",S.capital+"억",S.capital*20,"acc"),bar("loss","손실","4억",80,"bad"),bank("b","숲은행",S.capital>4?"teal":"sun")],"부족액",Math.max(0,4-S.capital)+"억",S.capital>=4?`손실을 메우고 자본이 ${S.capital-4}억 원 남아요.`:"손실이 자본보다 커요. 자본이 많을수록 충격을 잘 견뎌요."),
      slide("자기자본","capital",1,8,1,"억 원"),"규제가 연쇄 파산을 줄인다는 시각과, 자본을 빨리 늘리기 어려워 대출이 줄 수 있다는 시각이 있어요."),
    step("대공황","은행 밖에서도 불황이 깊어져요","1930년대 <b>대공황</b>에는 여러 나라에서 생산과 무역이 크게 줄고 실업이 늘었어요. 은행 파산도 불황을 키웠어요.",
      S=>result([bank("a","은행","off"),firm("공장",S.depression?"off":"steel"),people(S.depression?"일자리 감소":"소비 위축",S.depression?2:5)],"살펴볼 곳",S.depression?"일터":"가계",S.depression?"주문이 줄어 공장이 사람을 줄이면 가계 소득이 다시 줄어요.":"일자리가 불안해지면 가계가 지출을 미뤄요. 가게는 주문을 줄여요.",S.depression?[2,2]:[0,-2],-45),
      choose("고리의 양쪽","depression","가계","일터"))
  ]);

  const DEBTCRISIS=lesson("debt-crisis","나라가 빚으로 흔들릴 때","보리나라가 갚아야 할 돈과 당장 쓸 돈을 견줘요.","국가 부채 외환 위기 환율 만기 국제 지원",{income:20,rate:6,currency:1,fx:1400,reserve:5,aid:0,short:0,weak:1},[
    step("살림 여력","세금 중 이자로 얼마가 나갈까요?","물통 크기가 달라지면 같은 한 바가지의 몫도 달라져요. 나라 빚 100억 원의 연 이자가 5억 원일 때 <b>세입</b>, 곧 정부 수입을 바꿔 보세요.",
      S=>result([bar("income","한 해 수입",S.income+"억",4*S.income,"teal"),bar("bill","이자","5억",20,"bad")],"이자 몫",num1(500/S.income)+"%",`5억 ÷ ${S.income}억 × 100이에요. 이자를 내면 다른 곳에 쓸 돈은 ${S.income-5}억 원이에요.`),
      slide("한 해 수입","income",10,40,5,"억 원")),
    step("이자에 이자","이자까지 빌리면 빚이 불어요","빚 100억 원에 해마다 새 금리가 붙어요. 이자를 낼 돈도 빌린다고 해 봐요. 갚기 어렵다는 걱정에 금리까지 오르면 악순환이 돼요.",
      S=>{const v=i=>100*(1+S.rate/100)**i;return result(seq(3,i=>bar("year"+i,i?i+"년 뒤":"지금",num1(v(i))+"억",v(i)*1.3,i?"sun":"acc")),"둘째 해 이자",num1(v(2)-v(1))+"억",`첫해 이자 ${S.rate}억 원도 빚에 붙어요. 둘째 해에는 ${100+S.rate}억 원에 금리를 곱해요.`);},
      slide("매년 적용할 금리","rate",2,12,1,"%"),"이미 발행한 고정금리 국채의 이자는 시장 금리가 올라도 그대로예요."),
    step("빚의 통화","어떤 돈으로 갚기로 했나요?","처음 환율은 달러당 1,000원이에요. 1만 달러와 1천만 원은 처음엔 같은 빚이에요. 갚는 날 환율을 바꿔 보세요.",
      S=>{const v=S.currency?S.fx:1000;return result([safe("원화 수입"),bar("bill","필요한 원화",num(v)+"만",v/10),S.currency?globe("달러 빚"):paper("원화 빚")],"원화 부담",num(v)+"만 원",S.currency?"1만 달러에 환율을 곱해요. 달러가 비싸지면 원화 부담도 커져요.":"원화로 갚기로 한 원금은 환율이 바뀌어도 같아요.");},
      S=>choose("빚의 종류","currency","원화","달러")(S)+GAP+slide("달러당 원화","fx",800,1600,100,"원")(S)),
    step("갚는 날","내년에 받을 돈은 오늘 못 써요","보리나라 은행들이 이번 달에 갚을 외화 빚은 8만 달러예요. 만기를 미룰 수 없다면 지금 쓸 수 있는 외화가 중요해요.",
      S=>result([bar("reserve","보유 외화",S.reserve+"만",S.reserve*15,"teal"),bar("bill","이번 달 빚","8만",120,"bad"),globe("해외 은행")],"부족한 달러",Math.max(0,8-S.reserve)+"만",S.reserve<8?"나중에 돈이 들어와도 당장 부족한 달러를 따로 구해야 해요.":"이번 달 빚을 갚고 "+(S.reserve-8)+"만 달러가 남아요."),
      slide("지금 쓸 외화","reserve",2,12,1,"만 달러")),
    step("1997년","외국 돈을 구하기 어려워졌어요","1997년 아시아 여러 나라에서 자금이 빠져나가고 통화 가치가 크게 떨어졌어요. 은행과 기업이 외화 빚을 갚기 어려워진 <b>외환 위기</b>였어요.",
      ()=>result([bank("a","국내 은행"),firm("기업"),globe("해외로 유출")],"겹친 부담","외화 부족과 환율 상승","",[0,2],-55),null,"나라별 사정은 달랐어요. 정부 빚만 봐서는 민간의 단기 외화 빚을 놓칠 수 있어요."),
    step("긴급 지원","지원 조건을 두고 의견이 갈려요","국제통화기금(IMF) 등에서 외화를 빌릴 수 있어요. 대신 금융기관을 정비하거나 나라 지출을 조정하는 조건이 붙기도 해요.",
      S=>result([globe("국제기구"),bank("a","보리나라"),S.aid?people("가계"):paper("개혁 약속")],"관심사",S.aid?"당장 살림":"신뢰 회복",S.aid?"불황에 지출까지 빠르게 줄이면 일자리와 소득이 더 줄 수 있다는 걱정이 있어요.":"은행의 부실을 드러내고 정리하면 다시 돈을 빌리기 쉬워진다는 기대가 있어요.",[1,S.aid?2:0]),
      choose("어떤 영향을 볼까요?","aid","신뢰","일자리")),
    step("신호 점검","경고등이 몇 개 켜지나요?","외화 빚을 진 기업들이 있어요. 갚는 날이 몰렸는지, 달러를 사는 데 돈이 더 드는지 따로 점검해요.",
      S=>result([obj("clock","due",S.short?"만기 집중":"만기 분산",{m:S.short?"bad":"green"}),firm("기업"),bar("fx","달러 가격",S.weak?"상승":"유지",S.weak?145:85,S.weak?"bad":"green")],"주의 신호",S.short+S.weak+"개",["두 신호가 없어도 외화 수입과 보유액을 확인해요.","한 가지 부담이 있어요. 갚을 외화와 들어올 외화를 날짜별로 견줘요.","비싼 달러를 한꺼번에 구해야 해요. 두 부담이 겹쳐요."][S.short+S.weak]),
      S=>choose("갚는 날","short","분산","집중")(S)+GAP+choose("달러 가격","weak","유지","상승")(S),"신호 개수는 위기가 일어날 확률이 아니에요.")
  ]);
  const GROWTH_=lesson("growth","나라가 커지는 힘","보리나라 빵 공장에서 오래 이어지는 성장의 조건을 찾아요.","생산성 복리 성장 70의 법칙 저축 투자 소득 격차",{workers:4,ovens:3,tech:0,g:5,save:3,path:0,air:0},[
    step("사람과 설비","사람과 오븐을 짝지어요","노와 노 젓는 사람이 함께 있어야 배가 가요. 빵 공장도 한 사람이 오븐 한 대로 하루에 빵 10개를 구워요.",
      S=>{const q=Math.min(S.workers,S.ovens)*10;return result([people("일손",S.workers),obj("tower","firm","오븐 "+S.ovens+"대",{h:42+S.ovens*14}),bar("output","하루 생산",q+"개",q*2)],"하루 생산",q+"개",S.workers===S.ovens?"사람과 오븐이 딱 맞아요. 한쪽만 늘리면 생산량은 그대로예요.":(S.workers>S.ovens?"오븐":"일손")+" 쪽이 모자라요. 적은 쪽의 수에 10을 곱해요.");},
      S=>slide("일하는 사람","workers",1,8,1,"명")(S)+slide("오븐","ovens",1,8,1,"대")(S)),
    step("새 기술","같은 시간에 더 많이 구워요","사람 네 명과 오븐 네 대가 있어요. 같은 시간에 한 사람이 만드는 양을 <b>노동생산성</b>의 잣대로 써 봐요.",
      S=>{const q=10+5*S.tech;return result([firm("빵 공장"),bar("each","한 사람",q+"개",2*q,"acc"),bar("output","네 사람",4*q+"개",8*q)],"하루 생산",4*q+"개",`반죽 방식을 골랐어요. 한 사람당 ${q}개 × 4명 = ${4*q}개예요.`);},
      choose("반죽 방식","tech","기존 방식","새 방식"),"장기 성장에서 기술 발전의 몫이 가장 크다고 보는 시각이 있어요. 교육과 설비도 기술을 쓰는 데 필요해요."),
    step("복리 성장","올해 늘어난 양도 밑천이 돼요","실질 생산이 해마다 같은 비율로 늘면 늘어나는 양도 커져요. 이런 변화를 <b>복리 성장</b>이라고 해요. 시작을 100으로 놓아요.",
      S=>{const v=i=>100*(1+S.g/100)**i;return result([0,5,10].map(i=>bar("yr"+i,i?i+"년 뒤":"지금",num1(v(i)),v(i)*.83,i?"sun":"acc")),"10년 뒤",num1(v(10)),`해마다 전년 생산량에 ${(1+S.g/100).toFixed(2)}를 곱해요. 첫해보다 열째 해에 더 많이 늘어요.`);},
      slide("연 성장률","g",1,8,1,"%")),
    step("두 배 시간","70을 성장률로 나눠요","<b>70의 법칙</b>으로 생산량이 두 배 되기까지 걸리는 햇수를 어림해요. 성장률이 5%면 70을 5로 나눠요.",
      S=>{const a=70/S.g,b=Math.log(2)/Math.log1p(S.g/100);return result([bar("guess","어림",num1(a)+"년",a*2.6),bar("exact","복리 계산",num1(b)+"년",b*2.6,"teal")],"성장률",S.g+"%",`70 ÷ ${S.g} = ${num1(a)}년이에요. 같은 비율로 꾸준히 자란다고 본 값이에요.`);},
      slide("연 성장률","g",1,8,1,"%")),
    step("저축과 투자","오늘 덜 쓰면 무엇이 남을까요?","빵 공장이 번 10억 원을 소비와 저축으로 나눠요. 저축을 전부 한 대에 1억 원인 새 설비에 <b>투자</b>한다고 해 봐요.",
      S=>result([bar("use","오늘 소비",10-S.save+"억",(10-S.save)*17,"acc"),safe("저축"),bar("new","새 설비",S.save+"대",S.save*17)],"저축",S.save+"억 원",`오늘 ${10-S.save}억 원을 쓰고 설비 ${S.save}대를 사요. 나중에 더 많이 만들 기회가 생겨요.`,[0,S.save?1:0]),
      slide("저축할 돈","save",0,10,1,"억 원"),"설비가 낡아 바꿔야 하는 몫도 있고, 만든 물건이 팔리지 않을 수도 있어요."),
    step("따라잡기","출발이 늦어도 따라잡을까요?","한 사람당 실질 소득이 보리나라는 50, 쌀나라는 100이에요. 쌀나라는 해마다 2%씩 커져요. 10년 뒤를 견줘요.",
      S=>{const a=50*(S.path?1.01:1.06)**10,b=100*1.02**10;return result([bar("one","보리나라",num1(a),a*1.5,"teal"),bar("two","쌀나라",num1(b),b*1.5)],"소득 차이",num1(b-a),S.path?"격차가 벌어져요. 교육이나 기반 시설이 부족하면 따라잡기 어렵다는 시각이에요.":"격차가 좁아져요. 앞선 기술을 받아들이면 더 빨리 자랄 수 있다는 시각이에요.");},
      choose("보리나라 연 성장률","path","6%","1%")),
    step("성장 너머","생산이 같아도 삶은 달라요","두 공장이 똑같이 빵을 더 구웠어요. 생산 기록만으로 이웃의 생활이 얼마나 나아졌는지 알 수 있을까요?",
      S=>result([firm("같은 생산량",S.air?"teal":"steel"),S.air?globe("주변 환경"):people("일하는 사람")],"추가로 볼 것",S.air?"공기 질":"여가",S.air?"연료를 더 써서 공기가 나빠졌다면 건강에 든 비용도 살펴야 해요.":"밤늦게까지 일해서 늘린 생산이라면 쉴 시간이 얼마나 줄었는지도 봐요."),
      choose("무엇을 더 볼까요?","air","노동 시간","환경"))
  ]);

  const names=["GDP","물가","실업률","기준금리","환율"];
  const clues=["국내에서 새로 만든 가치","여러 상품과 서비스의 전반적인 가격 수준","경제활동인구 중 실업자의 비율","중앙은행이 정한 정책 금리","1달러를 사는 데 필요한 원화"];
  const icons=[firm("국내 생산"),box("장바구니"),people("구직과 취업"),bank("central","중앙은행"),globe("외환 시장")];
  const MACROWRAP=lesson("macro-wrap","뉴스 읽는 눈","보리나라 경제 기사를 읽고 다음 해 살림을 꾸려 봐요.","지표 뉴스 해석 경제 정책 모의실험",{clue:0,answer:4,infl:2,focus:0,chapter:0,policy:1,years:0,output:96,index:100,debt:40,check:0},[
    step("지표 맞추기","기사에 어울리는 이름을 찾아요","체온계와 저울의 쓰임이 다르듯 경제를 재는 <b>지표</b>도 저마다 보는 곳이 달라요. 문제 번호를 바꿔 다섯 가지를 맞혀 보세요.",
      S=>result([paper("기사 "+(S.clue+1)),icons[S.answer]],"선택",names[S.answer],S.clue===S.answer?"맞아요. 이 기사에 맞는 지표예요.":"고른 지표가 나타내는 건 ‘"+clues[S.answer]+"’예요. 다시 골라 보세요."),
      S=>picks("문제","clue",["1","2","3","4","5"],S.clue)+GAP+picks(clues[S.clue],"answer",names,S.answer)),
    step("물가 기사","상승률이 낮아지면 싸졌을까요?","‘물가 상승률이 지난해 5%에서 올해 더 낮아졌다’는 기사예요. 지난해 물가지수가 105였다면 올해 지수는 얼마일까요?",
      S=>{const v=105*(1+S.infl/100);return result([bar("prev","지난해","105",126,"acc"),bar("now","올해",v.toFixed(2),v*1.2)],"올해 상승률",S.infl+"%",S.infl>0?"오르는 속도만 느려졌어요. 지난해보다 물가는 더 높아요.":S.infl===0?"물가 수준이 지난해와 같아요.":"상승률이 음수예요. 지난해보다 물가 수준이 낮아졌어요.");},
      slide("올해 물가 상승률","infl",-2,4,1,"%")),
    step("두 해석","실업률 하락의 속을 들여다봐요","취업자 90명과 실업자 10명이 있어요. 실업자 5명에게 어떤 일이 생겼는지에 따라 ‘실업률 하락’의 뜻이 달라요.",
      S=>result([bar("jobs","취업자",S.focus?"90명":"95명",S.focus?144:152,"teal"),people("실업자",5),bar("out","구직 포기",S.focus?"5명":"0명",S.focus?8:0,"bad")],"실업률",num1(500/(S.focus?95:100))+"%",S.focus?"5명이 구직을 그만둬 분모도 95명으로 줄었어요. 취업자는 그대로예요.":"5명이 일자리를 얻었어요. 경제활동인구 100명 중 실업자는 5명이에요."),
      choose("실업자 다섯 명의 변화","focus","취업","구직 포기")),
    step("네 장 연결","한 줄 뉴스에 질문을 붙여요","‘달러가 비싸져 빵값이 뛰고 가게 대출도 늘었다’는 소식이에요. 각 장에서 배운 내용으로 확인할 질문을 골라 봐요.",
      S=>result([[box("빵"),people("소비자")],[bank("central","중앙은행"),bank("a","대출 은행")],[globe("밀 수입"),firm("빵 공장")],[firm("가게"),bank("a","은행")]][S.chapter],"다시 볼 장",S.chapter+1+"장",["빵 말고 다른 품목 가격도 올랐나요? 한 품목만으로 전체 물가를 판단하기 어려워요.","대출 금리도 올랐나요? 기준금리가 바뀌어도 대출마다 반영 시기가 달라요.","수입 밀 가격은 달러로도 올랐나요? 원화 비용에는 환율도 영향을 줘요.","갚는 날이 몰렸나요? 빚이 늘었다는 사실만으로 위기를 단정할 수 없어요."][S.chapter],[1]),
      choose("어느 장으로 볼까요?","chapter","1장","2장","3장","4장")),
    step("나라 운영","세 해 동안 지출을 정해요","보리나라의 평소 생산은 100이에요. 지출을 줄이면 생산이 1 줄고, 유지하면 1, 늘리면 3 늘어요. 빚은 각각 1 감소, 그대로, 2 증가해요.",
      S=>result([bar("prod","생산",S.output,S.output*1.4,"teal"),bar("debt","빚",S.debt,S.debt*1.4,"bad")],"지난 시간",S.years+"년",S.years===3?"세 해가 지났어요. 다음 단계에서 물가와 빚까지 견줘요.":`지출을 정하고 한 해를 보내세요. 생산이 100을 넘으면 물가가 더 빨리 올라요.`),
      S=>(S.years<3?choose("정부 지출","policy","줄이기","유지","늘리기")(S)+GAP+act("year","한 해 보내기"):"")+act("restart","처음부터",1)),
    step("결과 읽기","성적표 세 칸을 함께 봐요","생산이 100 이하면 해마다 물가가 1%, 넘으면 3% 오른다고 정했어요. 출발점은 생산 96, 물가지수 100, 빚 40이에요.",
      S=>result([bar("prod","생산",S.output,S.output*1.4,"teal"),bar("index","물가지수",num1(S.index),S.index*1.4),bar("debt","빚",S.debt,S.debt*1.4,"bad")],"지난 시간",S.years+"년",S.years?`처음과 견줘 생산은 ${S.output-96}, 빚은 ${S.debt-40}만큼 변했어요. 다른 길도 시험해 보세요.`:"이전 단계에서 한 해를 보내면 여기에 결과가 남아요."),
      S=>act("expand","3년 내내 확대")+act("hold","3년 내내 유지",1),"정책 비교용으로 정한 규칙이에요. 실제 효과는 시기와 경제 여건에 따라 달라요."),
    step("마지막 질문","제목을 읽고 원문을 확인해요","‘생산 3% 증가, 금리 인하 덕분’이라는 제목이에요. 숫자와 원인 설명을 나눠 읽어 봐요.",
      S=>result([paper("기사 원문"),[obj("clock","time","비교 기간"),box("생산량"),bank("central","금리 결정")][S.check]],"확인할 것",["기간","가격 기준","다른 원인"][S.check],["지난 분기와 견줬는지 지난해 같은 분기와 견줬는지 통계 원문을 찾아요.","명목 금액이라면 가격만 올랐을 수 있어요. 실질 생산도 늘었는지 봐요.","금리와 생산이 함께 움직인 것만으로 원인을 알 수 없어요. 수출이나 정부 지출도 확인해요."][S.check]),
      choose("무엇부터 확인할까요?","check","기간","명목·실질","원인"))
  ],{year,restart,expand:S=>run(S,2),hold:S=>run(S,1)});
  function restart(S){Object.assign(S,{years:0,output:96,index:100,debt:40});}
  function year(S){
    if(S.years>=3)return false;
    S.output+=[-1,1,3][S.policy];
    S.debt+=[-1,0,2][S.policy];
    S.index*=S.output>100?1.03:1.01;
    S.years++;
  }
  function run(S,p){restart(S);S.policy=p;while(S.years<3)year(S);}
  return [BUBBLE,CRISIS,DEBTCRISIS,GROWTH_,MACROWRAP];
})();
