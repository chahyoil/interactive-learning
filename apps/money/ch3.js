"use strict";

SIZE.money3Coins=[82,82,70];
ART.money3Coins=(w,d,h,o)=>{
  if(o.empty || h<2) return disc(w/2,d/2,0,36,MAT.pad[0],'class="k" stroke-dasharray="4 4"');
  const n=Math.ceil(h/10), t=h/n, m=mat(o,"sun");
  let s="";
  for(let i=0;i<n;i++) s+=cyl(w/2,d/2,i*t,36,t-1,m);
  return s+disc(w/2,d/2,h-1,29,m[1],NOL)+word("₩","S",w/2,d/2,h-1,26,o.m==="sun"?"#493715":"#fff");
};

const [RISK,DIVERSIFY,BOND_,FEES]=(()=>{
  const legend=SIM+" 금액과 비율은 예시이고 가격 변화는 모의 값이에요.";
  const won=x=>num(x)+"원", manWon=x=>num1(x)+"만 원";
  const slide=(key,label,min,max,inc,unit)=>S=>range(label,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
  const choose=(key,label,...opts)=>S=>picks(label,key,opts,S[key]);
  const item=(art,name,value,m="acc",opts={})=>({art,name,value,opts:{m,...opts}});
  const cash=(name,value,height,m="sun")=>item("money3Coins",name,value,m,{h:Math.max(6,height),empty:height===0});
  const bar=(name,value,height,m="acc")=>item("bar",name,value,m,{h:Math.max(3,height),grow:1});
  const paper=(name,value,m="white")=>item("doc",name,value,m,{w:82,h:108});
  const people=(name,value,n)=>item("crowd",name,value,"steel",{n});
  // 같은 이름의 물건은 장면을 옮겨도 따라가요.
  function draw(rows,flow){
    const B=rows.map(({art,name,opts},i)=>{
      const a=(i-(rows.length-1)/2)*(rows.length===2?300:218);
      return part(art,art+name,a,flow?0:-a*.22,opts);
    });
    const L=B.map((b,i)=>(i%2?above:under)(b,rows[i].name+" "+rows[i].value));
    const W=flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(),back:flow<0})):[];
    return {B,L,W};
  }
  function step(n,h,body,input,explain,rows,r,flow=0){
    return {n,h,k:"직접 해보기",legend,b:"<p>"+body+"</p>",r,
      c:S=>ctl(input(S))+"<p>"+explain(S)+"</p>",
      hud:S=>rows(S).map(({name,value},i,a)=>[name,value,+(i===a.length-1)]),
      scene:S=>draw(rows(S),flow)};
  }
  function lesson(id,title,sub,key,state,steps){
    return {id,title,sub,key,legend,init:()=>({step:0,...state}),acts:{},steps,
      goals:[0,2,4,6].map(i=>[steps[i].n,i]),hud:S=>steps[S.step].hud(S)};
  }

  const expected=S=>S.win*10-(100-S.win)*5;
  const risk=lesson("risk","위험을 숫자로","축제 뽑기에서 평균과 한 번의 결과를 견줘요.","확률 기댓값 분산 손실",
    {prize:1000,win:40,width:1,gap:300,loss:6,count:3,frame:0},[
    step("당첨과 상금","당첨표 한 장의 값은 얼마일까요?","주머니 속 표 열 장 중 두 장에 별이 있어요. 별을 뽑으면 상금을 받고 나머지는 빈손이에요. 참가비는 없어요.",
      slide("prize","별 한 장의 상금",500,3000,500,"원"),
      S=>`당첨될 <b>확률</b>은 2 ÷ 10 = 20%예요. 상금을 ${won(S.prize)}으로 바꿔도 별은 두 장이에요.`,
      S=>[paper("표","10장"),bar("당첨","20%",40),cash("상금",won(S.prize),S.prize/18)],
      "표마다 뽑힐 기회가 같다고 봐요. 상금이 커져도 뽑힐 기회까지 커지지는 않아요."),
    step("기댓값","얻는 돈과 잃는 돈을 합쳐요","이번엔 이기면 순이익 1,000원, 지면 손실 500원이에요. 결과마다 확률을 곱해 더한 값이 <b>기댓값</b>이에요.",
      slide("win","이길 확률",0,100,10,"%"),
      S=>`1,000원 × ${S.win}% − 500원 × ${100-S.win}% = <b>${won(expected(S))}</b>이에요.`,
      S=>[bar("이익 몫",won(10*S.win),1.6*S.win),bar("손실 몫",won(500-5*S.win),.8*(100-S.win),"bad"),cash("기댓값",won(expected(S)),Math.abs(expected(S))*.16,expected(S)<0?"bad":"sun")],
      "같은 조건으로 여러 번 할 때의 평균을 가늠해요. 한 번에 그만큼 받는다는 뜻은 아니에요."),
    step("같은 평균","평균만 보면 무엇을 놓칠까요?","두 봉투 중 하나를 반반의 확률로 받아요. 두 봉투에 든 돈을 합치면 2,000원이에요.",
      choose("width","봉투에 나눠 넣기","똑같이","한쪽에 전부"),
      S=>S.width?"평균은 1,000원이지만 빈 봉투를 받을 가능성이 절반이에요.":"어느 쪽을 뽑아도 평균과 같은 1,000원을 받아요.",
      S=>[cash("왼쪽",won(1000-1000*S.width),85*(1-S.width)),cash("오른쪽",won(1000+1000*S.width),85*(1+S.width),"acc")],
      "여기서 위험은 결과가 예상에서 얼마나 벗어날 수 있는지를 말해요."),
    step("흩어진 정도","평균에서 얼마나 멀까요?","평균 1,000원에서 한쪽은 빼고 다른 쪽은 더해요. 차이를 각각 제곱해 평균을 낸 값이 <b>분산</b>이에요.",
      slide("gap","평균과의 차이",0,1000,100,"원"),
      S=>`(${S.gap}² + ${S.gap}²) ÷ 2 = <b>${num(S.gap**2)}원²</b>이에요. 차이가 두 배면 분산은 네 배예요.`,
      S=>[bar("왼쪽",won(1000-S.gap),(1000-S.gap)/11),bar("평균","1,000원",1000/11,"steel"),bar("오른쪽",won(1000+S.gap),(1000+S.gap)/11,"sun")],
      "두 결과가 반반이라 둘로 나눴어요. 가능성이 다르면 제곱한 값에도 각각의 확률을 곱해요."),
    step("한 번의 손실","오늘 바로 낼 수 있을까요?","자전거가 고장 날 확률은 1%예요. 수리비로 따로 둔 돈은 3만 원이에요.",
      slide("loss","한 번의 수리비",1,10,1,"만 원"),
      S=>`평균 손해는 ${won(S.loss*100)}이에요. ${S.loss>3?"오늘 고장 나면 "+manWon(S.loss-3)+"이 모자라요.":"오늘 고장 나도 준비한 돈으로 낼 수 있어요."}`,
      S=>[item("safe","준비","3만 원"),cash("수리비",manWon(S.loss),17*S.loss,"bad")],
      "드물게 생기는 일이라도 한 번에 내야 할 돈은 평균보다 훨씬 클 수 있어요."),
    step("작게 나누기","한 상자만 젖는다면요?","축제에서 팔 12만 원어치 엽서를 같은 양씩 나눠 담아요. 물이 새서 딱 한 상자만 못 쓰게 됐어요.",
      S=>pickN("상자 수","count",[1,2,3,4,6],S.count,"개"),
      S=>`한 상자에 12만 원 ÷ ${S.count} = <b>${manWon(12/S.count)}</b>어치가 들어 있어요.`,
      S=>[item("pack","상자",S.count+"개"),cash("손실",manWon(12/S.count),168/S.count,"bad"),cash("남은 엽서",manWon(12-12/S.count),168-168/S.count,"acc")],
      "상자를 한곳에 쌓아 두고 전부 젖으면 나눈 효과가 사라져요."),
    step("말의 힘","어느 말이 더 안심되나요?","수리 기록 100건을 보고 두 사람이 다른 말을 했어요. 표현을 바꿔 보고 처음 느낌과 견줘 보세요.",
      choose("frame","강조한 결과","성공 90건","실패 10건"),
      S=>S.frame?"실패를 먼저 들으면 불안할 수 있어요. 나머지 90건은 성공했어요.":"성공이 먼저 눈에 띄지만 실패한 10건도 같은 기록에 있어요.",
      S=>[bar("성공","90건",162,S.frame?"steel":"acc"),bar("실패","10건",18,S.frame?"bad":"steel")],
      "같은 숫자도 표현에 따라 판단이 달라질 수 있어요. 전체 건수와 양쪽 결과를 함께 읽어 보세요.")
  ]);

  KEEP.market.legend=legend;
  KEEP.insurance.legend=legend;
  const bid=S=>[98,100,102][S.news];
  const cost=S=>80*S.early+120*(10-S.early);
  more(KEEP["market"],{init:{news:1,early:5},goals:[["소문과 주문",0],["평균 매입가",1]],steps:[
    step("소문과 주문","소문만으로 거래가 될까요?","팔 사람은 101원을 불렀어요. 소문을 들은 사람이 살 가격을 바꿔요. 먼저 나온 판매 주문의 값으로 거래하는 모의 시장이에요.",
      choose("news","소문을 듣고 낸 주문","98원","100원","102원"),
      S=>bid(S)>=101?"살 사람이 101원까지 받아들여 한 주가 101원에 거래돼요.":"두 값이 만나지 않아 직전 거래가 100원이 그대로 남아요.",
      S=>[bar("살 값",won(bid(S)),(bid(S)-95)*21),bar("팔 값","101원",126,"sun"),paper("거래",bid(S)>=101?"1주":"없음",bid(S)>=101?"green":"off")],
      "막대는 95원부터 그렸어요. 같은 소문에도 주문을 내거나 거두는 사람에 따라 결과가 달라져요."),
    step("산 시기","내가 산 한 주의 평균값은요?","모의 가격은 첫날 80원, 둘째 날 120원이에요. 두 날에 걸쳐 총 10주를 사요. 거래 비용은 빼고 봐요.",
      slide("early","첫날 산 수량",0,10,1,"주"),
      S=>`(80원 × ${S.early} + 120원 × ${10-S.early}) ÷ 10 = <b>${won(cost(S)/10)}</b>이에요.`,
      S=>[cash("첫날",won(80*S.early),11*S.early,"acc"),cash("둘째 날",won(120*(10-S.early)),16.5*(10-S.early)),paper("평균",won(cost(S)/10))],
      "각 날짜의 가격을 단순히 평균 내면 100원이에요. 실제 매입가는 많이 산 날의 값에 더 가까워요.")
  ]});
  more(KEEP["insurance"],{init:{event:0,care:0},goals:[["보장 범위",0],["예방과 부담",1]],steps:[
    step("보장 범위","보험금을 못 받으면 손해일까요?","1년 보험료는 6천 원이에요. 넘어져 깨지면 수리비 10만 원을 전부 주고, 닳아서 교체하면 주지 않는 계약이에요.",
      choose("event","올해 생긴 일","무사히 지냄","넘어짐","닳음"),
      S=>["받은 돈은 없어도 1년 동안 파손 위험을 나눴어요.","보장하는 사고라 수리비를 돌려받아요.","같은 비용도 원인이 달라 직접 내요."][S.event],
      S=>[paper("보험료","6,000원"),cash("보험금",won(S.event===1?100000:0),S.event===1?155:0,"acc"),cash("내 총지출",won(S.event===2?106000:6000),S.event===2?164:10)],
      "닳아서 바꾸는 비용까지 포함하면 예상 지급액이 늘어요. 어떤 때 얼마를 주는지 약관에서 정해요."),
    step("예방과 부담","가입한 뒤 덜 조심한다면요?","보장을 믿고 잠금장치를 덜 쓰는 것처럼 계약 뒤 행동이 바뀌어 위험이 커지는 현상을 <b>도덕적 해이</b>라고 해요.",
      choose("care","잠그는 습관과 가상 도난 확률","자주 2%","가끔 5%"),
      S=>`도난 때 10만 원씩 지급하면 한 사람당 평균 지급액은 ${won(S.care?5000:2000)}이에요.`,
      S=>[item("safe","도난",S.care?"5%":"2%",S.care?"bad":"steel"),cash("평균 지급",won(S.care?5000:2000),S.care?150:60)],
      "자기부담금을 두는 이유 중 하나예요. 사고가 났다는 사실만으로 누군가 덜 조심했다고 볼 수는 없어요.")
  ]});

  const mix=S=>100+(2*S.shareA-100)*.2;
  const basket=(name,n,m)=>item("bucket",name,n+"만 원",m,{n});
  const div=lesson("diversify","한 바구니에 담지 않기","나눠 담은 돈이 언제 함께 흔들리는지 실험해요.","분산 투자 상관관계 집중 위험",
    {portion:8,shareA:30,places:4,shock:10,otherMove:0,weight:60,path:0},[
    step("쏠린 돈","한 바구니만 넘어지면요?","과일 10만 원어치를 두 바구니에 담아요. 가 바구니에 든 과일만 절반이 상했어요.",
      slide("portion","가에 담은 금액",0,10,1,"만 원"),
      S=>`전체에서 잃은 몫은 ${S.portion*10}% × 50% = <b>${S.portion*5}%</b>예요.`,
      S=>[basket("가",S.portion,"acc"),basket("나",10-S.portion,"sun"),cash("손실",won(S.portion*5000),16*S.portion,"bad")],
      "한 곳에서 생긴 일이 전체에 미치는 영향을 줄이려고 여러 곳에 돈을 나누는 걸 분산 투자라고 해요."),
    step("반대 방향","두 움직임을 섞어 봐요","100원씩 따로 넣었다면 가는 120원, 나는 80원이 된 모의 장면이에요. 이번에는 총 100원을 나눠 넣어요.",
      slide("shareA","가에 넣은 비율",0,100,10,"%"),
      S=>`가 ${S.shareA}원 × 1.2 + 나 ${100-S.shareA}원 × 0.8 = <b>${won(mix(S))}</b>이에요.`,
      S=>[bar("가만","120원",180),bar("섞으면",won(mix(S)),mix(S)*1.5,"green"),bar("나만","80원",120,"sun")],
      "반씩 담으면 이 장면에서는 두 변화가 상쇄돼요. 다음에도 반대로 움직인다는 보장은 없어요."),
    step("나누는 수","같은 위험을 똑같이 나눠요","가게마다 매출이 기준보다 10% 많거나 적을 가능성이 반반이에요. 서로 영향을 주지 않는 가게에 같은 몫을 둬요.",
      S=>pickN("가게 수","places",[1,2,4,10],S.places,"곳"),
      S=>`전체 변화율의 분산은 10² ÷ ${S.places} = ${100/S.places}(%p)²이에요. 제곱근을 구하면 흔들림의 크기인 <b>표준편차</b>는 ${num1(10/Math.sqrt(S.places))}%p예요.`,
      S=>[people("주인",S.places+"명",S.places),bar("한 곳","10%p",165,"steel"),bar("전체",num1(10/Math.sqrt(S.places))+"%p",165/Math.sqrt(S.places))],
      "독립이면 각 가게의 분산에 몫의 제곱을 곱해 더해요. 네 곳이면 100 × (¼)²을 네 번 더해요."),
    step("함께 온 비","전부 같은 비를 맞으면요?","야외 가게 네 곳에 25만 원씩 뒀어요. 비가 와서 네 곳의 값이 같은 비율로 줄었다고 해요.",
      slide("shock","각 가게의 감소율",0,30,5,"%"),
      S=>`한 곳당 ${won(2500*S.shock)}씩 줄어요. 합쳐도 처음 100만 원의 ${S.shock}%가 줄었어요.`,
      S=>[cash("한 곳 손실",won(2500*S.shock),1.4*S.shock,"bad"),cash("전체 손실",manWon(S.shock),5.6*S.shock,"bad")],
      "여러 곳에 공통으로 영향을 주는 위험은 가짓수만 늘려서는 줄이기 어려워요."),
    step("같이 움직임","이름이 다르면 충분할까요?","매점과 대여점에 반씩 담았어요. 매점 매출이 10% 줄었을 때 대여점 변화에 따라 전체가 어떻게 달라지나요?",
      choose("otherMove","대여점 변화","−10%","그대로","+10%"),
      S=>`두 곳의 처음 매출이 같으면 전체 매출은 ${S.otherMove===2?"그대로예요.":(10-S.otherMove*5)+"% 줄어요."}`,
      S=>[bar("매점","90원",126),bar("대여점",won(90+10*S.otherMove),126+14*S.otherMove,"sun"),bar("평균",won(90+5*S.otherMove),126+7*S.otherMove,"green")],
      "각각 100원에서 시작해요. 같은 행사 손님에게 의존하면 서로 다른 가게도 함께 흔들릴 수 있어요."),
    step("가짓수의 함정","열 곳이라도 한 곳에 몰려요","열 곳에 나눴으니 괜찮다고 믿었어요. 가장 큰 한 곳의 값만 40% 줄어드는 경우를 살펴봐요.",
      slide("weight","가장 큰 한 곳의 몫",10,90,10,"%"),
      S=>`나머지 아홉 곳이 그대로라면 전체 손실률은 ${S.weight}% × 40% = ${S.weight*.4}%예요.`,
      S=>[bar("한 곳",S.weight+"%",S.weight*1.8),bar("나머지",100-S.weight+"%",(100-S.weight)*1.8,"steel"),bar("손실",S.weight*.4+"%",S.weight*.72,"bad")],
      "여러 묶음을 사도 그 안에 같은 회사가 거듭 들어 있을 수 있어요. 겹치는 몫을 합쳐 봐요."),
    step("분산의 한계","흔들림으로 방향을 알까요?","두 모의 기록에서 한 달 변화율을 두 개씩 골랐어요. 평균과의 거리는 어느 기록에서나 2%p예요.",
      choose("path","두 달의 변화율","−6%, −2%","+2%, +6%"),
      S=>`분산은 둘 다 4(%p)²이지만 선택한 기록의 월평균 변화율은 ${S.path?4:-4}%예요.`,
      S=>[paper("평균",S.path?"+4%":"−4%",S.path?"green":"card"),bar("표준편차","2%p",80)],
      "분산은 흩어진 크기를 알려 줘요. 과거의 분산만으로 앞으로의 수익이나 가장 큰 손실을 알 수는 없어요.")
  ]);
  const clockItem=(name,n,max)=>item("clock",name,n+"년","steel",{t:n/max});
  const price=S=>104000/(1+S.rate/100);
  const bond=lesson("bond","빌려주고 받는 약속","약속한 돈이 같아도 오늘 값은 왜 달라질까요?","채권 만기 금리 이자 신용 위험",
    {lend:10,term:3,rate:6,recover:5,sell:0,form:0,line:1},[
    step("돈과 약속","빌려준 돈에 꼬리표를 달아요","회사가 돈을 빌리고 언제 얼마를 갚을지 적은 증서를 발행해요. 이 증서가 <b>채권</b>이에요. 여기선 처음 빌려준 돈이 원금이에요.",
      slide("lend","빌려주는 돈",5,30,5,"만 원"),
      S=>`내가 ${manWon(S.lend)}을 보내면 회사는 나중에 원금과 약속한 이자를 줄 의무가 생겨요.`,
      S=>[item("person","나","빌려줌"),cash("원금",manWon(S.lend),5*S.lend),item("safe","회사","빌림")],
      "움직이는 점을 따라 처음 돈이 가는 길을 봐요. 채권을 다른 사람에게 팔면 돈을 받을 권리도 넘어가요.",1),
    step("만기와 이자","마지막 해에는 무엇을 받나요?","원금 10만 원에 매년 4%씩 이자를 받아요. 원금을 돌려받기로 한 날이 <b>만기</b>예요.",
      slide("term","만기까지",1,5,1,"년"),
      S=>`이자는 해마다 4천 원씩 총 ${won(4000*S.term)}이에요. 마지막 해에는 원금까지 104,000원을 받아요.`,
      S=>[clockItem("기간",S.term,5),cash("이자 합계",won(4000*S.term),32*S.term),paper("원금","10만 원")],
      "약속대로 지급하고 받은 이자는 따로 둔다고 봤어요. 이자를 주는 날은 계약에 따라 달라요."),
    step("금리와 값","같은 약속의 오늘 값을 구해요","1년 뒤 104,000원을 한 번 받아요. 같은 위험의 새 약속과 수익률이 같아지려면 오늘 얼마여야 할까요?",
      slide("rate","비교할 연 금리",0,10,1,"%"),
      S=>`104,000원 ÷ ${(1+S.rate/100).toFixed(2)} ≈ <b>${won(price(S))}</b>이에요. 금리가 커지면 나누는 수가 커져 오늘 값이 작아져요.`,
      S=>[bar("금리",S.rate+"%",S.rate*16),cash("오늘",won(price(S)),price(S)/600),paper("1년 뒤","104,000원")],
      "미래에 받을 돈을 고정한 모의 가격이에요. 오늘 값에 1년치 이자를 붙이면 약속한 금액이 돼요."),
    step("못 갚으면","약속한 돈이 다 들어올까요?","회사 사정이 어려워져 이자는 받지 못했어요. 처음 빌려준 10만 원 중 얼마나 돌려받을지 바꿔 봐요.",
      slide("recover","돌려받은 원금",0,10,1,"만 원"),
      S=>`원금 손실은 10만 원 − ${manWon(S.recover)} = ${manWon(10-S.recover)}이에요. 못 받은 이자는 따로 봐요.`,
      S=>[item("safe","회사","지급 곤란","bad"),cash("회수",manWon(S.recover),16*S.recover),cash("원금 손실",manWon(10-S.recover),16*(10-S.recover),"bad")],
      "약속한 돈을 제때 받지 못할 가능성을 신용 위험이라고 해요."),
    step("안전의 범위","중간에 돈이 필요하면요?","10만 원에 산 채권을 만기 전에 팔아요. 회사가 약속을 지킬 수 있어도 오늘 사려는 사람이 부르는 값은 달라요.",
      choose("sell","모의 매도 가격","9만 원","10만 원","11만 원"),
      S=>`받은 이자와 거래 비용을 빼고 보면 매매 손익은 ${won((S.sell-1)*10000)}이에요.`,
      S=>[paper("산 값","10만 원"),cash("판 값",manWon(9+S.sell),14*(9+S.sell))],
      "원금을 갚기로 한 날과 내가 돈을 쓸 날이 다르면 중간 가격도 중요해요. 살 사람이 드물 수도 있어요."),
    step("예금과 채권","누구에게 돈을 받나요?","은행 정기예금과 거래할 수 있는 회사채를 견줘요. 만기 전에 돈을 찾는 길이 어떻게 다를까요?",
      choose("form","중간에 돈을 마련하는 예","예금 해지","채권 매도"),
      S=>S.form?"다른 구매자에게 채권을 팔아요. 그때의 거래 가격에 따라 받는 돈이 달라져요.":"은행에 계약 해지를 신청해요. 약정한 중도 해지 이율로 이자가 줄 수 있어요.",
      S=>[item(S.form?"person":"safe","지급자",S.form?"구매자":"은행"),paper("기준",S.form?"거래가":"약관"),item("person","나","수령")],
      "예금도 중도 해지 조건이 다르고 채권도 거래 조건이 달라요. 돈을 돌려받는 절차를 확인해요.",1),
    step("이율 표","두 이율의 기준을 찾아요","1년 뒤 원금(액면) 10만 원과 이자 4천 원을 받아요.",
      S=>choose("line","오늘 사는 값","96,000원","100,000원","104,000원")(S)+table(["표면 이율","1년 수익률"],[["4%",num1(100*(104000/(96000+4000*S.line)-1))+"%"]]),
      S=>`표면 이율은 이자 ÷ 액면, 1년 수익률은 ${won(8000-4000*S.line)} ÷ 산 값이에요.`,
      S=>[paper("액면","10만 원"),cash("산 값",won(96000+4000*S.line),144+6*S.line),bar("남는 돈",won(8000-4000*S.line),140-70*S.line)],
      "약속대로 받고 세금과 비용은 없다고 봤어요.")
  ]);

  // 해마다 이자가 붙은 다음 그때 잔액에서 비용을 떼요. 표시는 원 단위로 반올림해요.
  const balance=(years,fee,interest=0)=>1000000*((1+interest/100)*(1-fee/100))**years;
  const diff=S=>balance(S.years,.2)-balance(S.years,1);
  const fee=lesson("fees","수수료가 쌓이면","한 번 내는 돈과 매년 빠지는 돈을 구분해요.","수수료 보수 누적 거래 비용",
    {span:5,years:15,hidden:1,trades:3,annual:1,section:0,uses:4},[
    step("작은 구멍","해마다 조금씩 새는 돈","저금통에 작은 구멍이 난 것처럼 잔액에서 돈이 빠져요. 100만 원에 이자 없이 해마다 잔액의 1%를 <b>수수료</b>로 내요.",
      slide("span","기간",1,30,1,"년"),
      S=>`해마다 99%가 남아요. 100만 원에 0.99를 ${S.span}번 곱하면 ${won(balance(S.span,1))}이 남아요.`,
      S=>[clockItem("기간",S.span,30),cash("잔액",won(balance(S.span,1)),balance(S.span,1)/6000,"acc"),cash("누적 비용",won(1e6-balance(S.span,1)),(1e6-balance(S.span,1))/6000,"bad")],
      "첫해에는 1만 원을 내지만 다음 해에는 99만 원의 1%인 9,900원을 내요."),
    step("두 비율","0.8%p 차이가 몇 원일까요?","100만 원에서 해마다 1% 또는 0.2%씩 떼요. 다른 변화가 없을 때 두 잔액을 비교해요.",
      slide("years","기간",1,40,1,"년"),
      S=>`${S.years}년 뒤 잔액 차이는 약 <b>${won(diff(S))}</b>이에요. 매년 비용을 매기는 잔액도 달라져요.`,
      S=>[cash("연 1%",won(balance(S.years,1)),balance(S.years,1)/5800,"acc"),cash("연 0.2%",won(balance(S.years,.2)),balance(S.years,.2)/5800)],
      "원 단위로 반올림하기 전의 두 잔액을 뺐어요. 화면에 표시한 금액끼리 빼면 1원 차이가 날 수 있어요."),
    step("숨은 비용","청구서에 안 보이면 무료일까요?","10만 원을 맡겼어요. 따로 청구하지 않고 잔액에서 관리 비용인 <b>보수</b>를 한 번 빼는 예예요.",
      choose("hidden","잔액에서 뗀 비율","0%","0.5%","1%"),
      S=>`별도 청구는 0원이에요. 잔액이 ${won(100000-S.hidden*500)}이면 이미 ${won(S.hidden*500)}을 뗐어요.`,
      S=>[paper("청구","0원"),cash("보수",won(S.hidden*500),70*S.hidden,"bad"),item("safe","잔액",won(100000-500*S.hidden))],
      "표시된 금액에 비용이 이미 반영됐다면 같은 돈을 다시 빼지 않아요."),
    step("사고팔기","사고 팔면 두 번 내요","한 번에 10만 원씩 사고팔아요. 살 때와 팔 때 각각 거래 금액의 0.1%를 내고 가격은 그대로라고 해요.",
      slide("trades","사고팔기를 반복한 횟수",1,20,1,"회"),
      S=>`한쪽에 100원씩, 총 ${2*S.trades}번 내요. 비용은 <b>${won(200*S.trades)}</b>이에요.`,
      S=>[bar("살 때",won(100*S.trades),4*S.trades),bar("팔 때",won(100*S.trades),4*S.trades,"sun"),cash("합계",won(200*S.trades),8*S.trades,"bad")],
      "거래할 때 내는 비용은 같은 기간이라도 횟수와 거래 금액에 따라 달라져요."),
    step("줄어든 이자","떼어 낸 돈에는 이자가 안 붙어요","100만 원에 연 3% 이자를 붙인 다음 잔액에서 비용을 떼요. 이 과정을 10년 반복해요.",
      choose("annual","매년 뗄 비율","0%","1%","2%"),
      S=>{const paid=seq(10,i=>balance(i,S.annual,3)*1.03*S.annual/100).reduce((a,b)=>a+b,0);
        return `낸 돈은 약 ${won(paid)}, 그 돈에 붙을 수 있었던 이자는 약 ${won(balance(10,0,3)-balance(10,S.annual,3)-paid)}이에요.`;},
      S=>[cash("비용 전",won(balance(10,0,3)),balance(10,0,3)/8000,"acc"),cash("비용 후",won(balance(10,S.annual,3)),balance(10,S.annual,3)/8000)],
      "두 잔액 차이에는 직접 낸 비용과 그 뒤에 받지 못한 이자가 함께 들어 있어요."),
    step("설명서 읽기","어떤 금액에 곱할까요?","모의 설명서에 가입 때 1%, 매년 말 0.5%, 해지 때 0원이라고 적혀 있어요. 각 항목의 계산 기준을 찾아봐요.",
      choose("section","확인할 항목","가입","관리","해지"),
      S=>["가입금 100만 원의 1%인 1만 원을 처음 한 번 내요.","연말 잔액이 90만 원이면 그중 0.5%인 4,500원을 내요.","해지 비용은 없지만 앞서 낸 돈까지 사라지지는 않아요."][S.section],
      S=>[paper("기준",["가입금","연말 잔액","해지 시"][S.section]),cash("비용",won([10000,4500,0][S.section]),[160,72,0][S.section])],
      "기준 금액과 떼는 시기가 달라요. 두 비율을 그냥 더해 처음 금액에 곱하면 맞지 않아요."),
    step("쓰는 만큼","같은 기능을 몇 번 쓰나요?","가계부의 기록 정리 기능에 월 3천 원을 내거나 쓸 때마다 500원을 내요. 두 방식에서 이용할 수 있는 기능은 같아요.",
      slide("uses","한 달 이용 횟수",0,12,1,"회"),
      S=>S.uses===6?"여섯 번 쓰면 두 비용이 3천 원으로 같아요.":`${S.uses}회 이용하면 ${S.uses>6?"건별 비용이":"월 이용료가"} ${won(Math.abs(S.uses*500-3000))} 더 들어요.`,
      S=>[item("phone","이용",S.uses+"회"),bar("월정액","3,000원",84),bar("건별",won(S.uses*500),14*S.uses,"sun")],
      "비용과 함께 실제로 쓰는 기능, 아끼는 시간, 이용 횟수 제한도 살펴봐요.")
  ]);
  return [risk,div,bond,fee];
})();
