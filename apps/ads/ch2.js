"use strict";

SIZE.ads2Coins=[72,72,60];
ART.ads2Coins=(w,d,h,o)=>{
  const r=Math.min(w,d)*.46, m=mat(o,"sun"), n=Math.ceil(h/10);
  let svg="";
  for(let i=0;i<n;i++) svg+=cyl(w/2,d/2,i*h/n,r,h/n,m);
  return svg+disc(w/2,d/2,h,r*.76,m[1],NOL)+word("₩","T",w/2,d/2,h,r,"#fff");
};

const [CAC,ROAS,MARGIN,LTV,PAYBACK]=(()=>{
  const won=v=>num(v)+"원", rate=v=>num1(v)+"%", net=v=>v<0?won(-v)+" 부족":v>0?won(v)+" 남음":"본전";
  const clicks=10000*.02, spend=clicks*100, buyers=clicks*.02, cac=spend/buyers;
  const slide=(label,min,max,step,fmt=won)=>v=>range(label,"v",v,min,max,step,fmt(v),fmt(min),fmt(max));
  const choose=(label,...opts)=>v=>picks(label,"v",opts,v);
  const pctSlide=(label,max=100)=>slide(label,0,max,10,v=>v+"%");
  const item=(art,id,label,o={})=>({art,id,label,o});
  const coin=(id,label,value,unit=100,m="sun")=>item("ads2Coins",id,label,{h:Math.max(4,Math.abs(value)/unit),m:value<0?"bad":value===0?"steel":m});
  const ad=(v=spend)=>coin("ad","광고 "+won(v),v,400,"navy");
  const box=(label="한 주문",m="card")=>item("pack","box",label,{w:82,d:66,h:58,m});
  const people=(n,label=n+"명")=>item("crowd","new",label,{n,w:122,d:100});
  const time=(label,t)=>item("clock","time",label,{t});
  const phone=label=>item("phone","phone",label,{icon:"heart"});
  const money=(v,u=100)=>coin("left",net(v),v,u,"green");
  const sales=v=>coin("sales","매출 "+won(v),v,600,"acc");
  function lineup(nodes,flow=false){
    const gap=nodes.length===2?270:218;
    const B=nodes.map(({art,id,o},i)=>part(art,id,(i-(nodes.length-1)/2)*gap,0,o));
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,nodes[i].label)),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(1.5)})):[],V:[[-250,0,135],[250,0,0]]};
  }
  // 같은 눈금으로 누적 금액과 기준선을 그려요.
  function plot(values,goal,labels,limit,goalName){
    const scale=220/limit, hit=values.findIndex(v=>v>=goal);
    const sp=480/(values.length-1);
    const B=chart(values,{sp,w:Math.min(78,sp*.65),unit:scale,tone:i=>i===hit?"sun":values[i]>=goal?"green":"acc"});
    const L=[under(B[0],labels[0]),under(B.at(-1),labels.at(-1))];
    if(hit>=0) L.push(above(B[hit],labels[hit]+" 도달",{tone:"sun"}));
    else L.push(above(B.at(-1),"아직 부족"));
    const z=goal*scale;
    L.push({id:"goal",x:-260,y:42,z,dy:-65,text:goalName});
    return {B,L,W:[{p:[[-295,35,z],[295,35,z]],tone:"solid sun thick",over:1}],V:[[-290,0,200],[290,0,0]]};
  }
  function lesson(id,title,sub,key,rows){
    const init=()=>({step:0,part:0,v:rows[0].start});
    return {id,title,sub,key,legend:SIM,init,enter:S=>{S.v=rows[S.step].start;},acts:{},
      goals:rows.map((a,i)=>[a.n,i]),hud:S=>rows[S.step].run(S.v).hud,
      steps:rows.map(({n,h,b,r,control,run})=>({n,h,b:"<p>"+b+"</p>",r,k:"직접 해보기",
        c:S=>ctl(control(S.v))+"<p>"+run(S.v).text+"</p>",scene:S=>run(S.v).scene}))};
  }
  const step=(n,h,b,start,control,run,r)=>({n,h,b,start,control,run,r});
  const view=(label,value,text,nodes,flow=false)=>({hud:[[label,value,1]],text,scene:Array.isArray(nodes)?lineup(nodes,flow):nodes});

  const acquisition=lesson("cac","고객 한 명 얻는 값","첫 손님 한 명을 부르는 데 얼마를 썼을까요?","CAC 고객 획득 비용 CPC CVR",[
    step("첫 손님","광고비를 손님 수로 나눠요","전단지 값을 첫 손님끼리 나눠 본다고 생각해요. 달빛 양말 가게가 새 고객 한 명을 얻는 데 쓴 돈을 <b>고객 획득 비용(CAC)</b>이라고 해요.",
      buyers,slide("처음 산 사람",1,8,1,v=>v+"명"),v=>view("광고비만 센 CAC",won(spend/v),
      `2만 원 ÷ ${v}명으로 한 명당 <b>${won(spend/v)}</b>꼴이에요.`,[ad(),people(v),coin("cac","한 명 "+won(spend/v),spend/v,140)],false),
      "이 장은 지어낸 가게의 예시예요. 나눗셈 결과는 원 단위로 반올림해요."),
    step("클릭에서","클릭 값으로도 구해요","노출 1만 회 중 2%가 눌러 200번, 한 번에 100원이에요. 한 번씩만 누르고 구매자가 다 새 고객이라면 <b>클릭당 비용 ÷ 구매 전환율</b>로도 구해요.",
      2,slide("클릭 뒤 구매 비율",1,4,1,v=>v+"%"),v=>{
        const n=clicks*v/100;
        return view("CAC",won(100/(v/100)),`200번 중 ${n}명이 사요. 100원 ÷ ${(v/100).toFixed(2)} = <b>${won(spend/n)}</b>이에요.`,
          [phone("200클릭"),people(n),coin("cac","CAC "+won(spend/n),spend/n)],false);
      },"방문 기준 전환율을 쓰려면 클릭 뒤 방문하지 않은 사람도 따로 계산해요."),
    step("제작비","사진 찍는 데도 돈이 들어요","새 손님 네 명을 부르려고 광고비 2만 원에 사진값도 썼어요. 이번 광고에만 쓴 사진값을 더해 보세요.",
      4000,slide("사진 제작비",0,12000,2000),v=>view("제작비 포함 CAC",won((spend+v)/4),
      `총 ${won(spend+v)}을 네 명으로 나누면 광고비만 셀 때보다 한 명당 ${won(v/4)} 더 들어요.`,[ad(),item("laptop","photo","사진 "+won(v)),coin("cac","한 명 "+won((spend+v)/4),(spend+v)/4)])),
    step("단골 빼기","다시 산 사람은 따로 세요","네 명이 하나씩 주문했어요. 새 고객을 얻는 비용을 볼 때는 이미 산 적 있는 손님을 빼요. 여기서는 광고비만 세요.",
      1,slide("네 명 중 단골",0,4,1,v=>v+"명"),v=>view("CAC",v===4?"계산 불가":won(spend/(4-v)),
      v===4?"처음 산 사람이 없어서 0으로 나눌 수 없어요.":`주문당 광고비는 5천 원이지만 새 고객은 ${4-v}명이에요. 2만 원을 ${4-v}로 나눠요.`,
      [box("주문 4건"),...(v?[item("crowd","old","단골 "+v+"명",{n:v})]:[]),v===4?item("breaker","stop","신규 없음",{open:1}):people(4-v,"신규 "+(4-v)+"명")])),
    step("두 배","손님이 절반으로 줄면요?","광고비는 그대로예요. 처음 산 사람이 네 명일 때와 두 명일 때를 견줘 보세요.",
      2,slide("새 고객",1,4,1,v=>v+"명"),v=>view("기준의 몇 배",num1(4/v)+"배",
      `한 명당 ${won(spend/v)}이에요. ${v===2?"같은 돈을 두 명으로 나눠서 두 배가 됐어요.":"네 명일 때는 5천 원이에요."}`,
      [coin("base","기준 5천 원",cac,130,"steel"),people(v),coin("cac",won(spend/v),spend/v,130)])),
    step("목표 값","얼마까지 써도 될까요?","한 주문에서 원가와 배송비 등을 빼면 광고비를 내기 전 4천 원이 남아요. 첫 주문에서 천 원을 남기려면 CAC를 얼마로 잡을까요?",
      1,choose("한 명에게 쓸 돈","3천 원","4천 원","5천 원"),v=>view("광고비를 뺀 뒤",net(1000-v*1000),
      ["3천 원까지 쓰면 목표를 채워요.","본전은 찾지만 목표에 천 원 모자라요.","첫 주문부터 천 원이 부족해요."][v],
      [coin("before","광고 전 4천 원",4000,50),coin("cac","CAC "+won(3000+1000*v),3000+1000*v,50,"navy"),money(1000-1000*v,50)])),
    step("한눈에","노출부터 비용까지 이어요","노출 1만 회, 클릭당 100원, 구매 전환율 2%예요. 클릭률만 바꾸면 새 고객 수와 CAC 중 무엇이 달라질까요?",
      2,slide("클릭률",1,5,1,v=>v+"%"),v=>view("한 명당",won(v*10000/(v*2)),
      `광고비 ${won(v*10000)}과 새 고객 ${2*v}명이 같은 비율로 늘거나 줄어요. CAC는 5천 원 그대로예요.`,
      [item("monitor","screen","노출 1만",{icon:"heart"}),phone(100*v+"클릭"),people(2*v,"첫 구매 "+2*v+"명")],true))
  ]);

  const returns=lesson("roas","광고비 대비 매출","광고비의 몇 배를 팔았을까요?","ROAS 매출 반품 기간",[
    step("나눠 보기","광고비 1원에 얼마를 팔았나요?","광고비를 자처럼 써서 매출을 재요. 광고로 잡힌 매출을 광고비로 나눈 값이 <b>광고비 대비 매출(ROAS)</b>이에요. 네 명이 한 번씩 사요.",
      15000,slide("주문 한 건의 값",5000,25000,2500),v=>view("ROAS",rate(4*v/spend*100),
      `매출 ${won(4*v)} ÷ 광고비 2만 원 = ${4*v/spend}배예요. 아직 원가는 안 뺐어요.`,[ad(),box("주문 4건"),sales(v*4)],true)),
    step("세 배","배수와 퍼센트를 바꿔 읽어요","2만 원을 써서 6만 원어치를 팔았어요. 같은 결과를 두 가지로 읽어 보세요.",
      0,choose("표시 방법","배수","퍼센트"),v=>view("ROAS",v?"300%":"3배",
      v?"3에 100을 곱하면 300%예요. 이익률과는 달라요.":"광고비 1원에 매출이 3원이에요. 3원이 다 남지는 않아요.",
      [ad(),item("monitor","screen",v?"300%":"3배",{data:v?[.1,.4,.7]:[.7,.7,.7]}),sales(60000)])),
    step("남은 몫","많이 팔아도 모자랄 수 있어요","매출 6만 원에 광고비 2만 원이에요. 양말을 사 오고 보내는 데 든 돈도 빼 보세요.",
      44000,slide("네 건의 상품·배송 등 비용",30000,50000,2000),v=>view("광고비까지 빼면",net(40000-v),
      `ROAS는 300% 그대로예요. 총비용은 ${won(spend+v)}이라 ${v>40000?"매출보다 커요.":v===40000?"매출과 같아요.":"매출보다 작아요."}`,
      [sales(60000),coin("cost","비용 "+won(spend+v),spend+v,600,"navy"),money(40000-v,600)])),
    step("두 광고","어느 쪽이 1원당 더 팔았나요?","달 광고는 2만 원에 매출 6만 원, 별 광고는 1만 원에 매출 4만 원이에요. ROAS가 큰 쪽을 골라 보세요.",
      0,choose("광고 선택","달","별"),v=>view("선택한 ROAS",rate((v?40000:60000)/(v?10000:20000)*100),
      v?"맞아요. 별은 4배로 달의 3배보다 높아요.":"달은 총매출이 크지만 광고비 1원당 매출은 별이 더 커요.",
      [coin("moon","달 300%",300,3,v?"steel":"sun"),coin("star","별 400%",400,3,v?"sun":"steel")])),
    step("마감일","늦게 산 손님도 세나요?","광고를 누른 뒤 첫날 두 명, 사흘째 한 명, 이레째 한 명이 1만 5천 원씩 샀어요. 광고비는 2만 원이에요.",
      0,choose("언제까지 셀까요?","첫날","3일","7일"),v=>view("누적 ROAS",rate((v+2)*75),
      `지금까지 ${v+2}건으로 매출은 ${won((v+2)*15000)}이에요. 두 광고를 견줄 때는 같은 기간을 줘요.`,
      [time([1,3,7][v]+"일째",[1,3,7][v]/12),people(v+2),sales((v+2)*15000)])),
    step("반품","돌려준 돈은 매출에서 빼요","네 건을 합쳐 매출 6만 원으로 기록했어요. 한 건을 반품하면 1만 5천 원을 전부 돌려줘요.",
      1,slide("반품 수",0,4,1,v=>v+"건"),v=>view("반품 반영 ROAS",rate((4-v)*75),
      `환불액 ${won(v*15000)}을 빼면 매출은 ${won((4-v)*15000)}이에요. 광고비 2만 원은 그대로예요.`,
      [box("반품 "+v+"건",v?"bad":"card"),sales((4-v)*15000)])),
    step("가게 차이","300%면 충분할까요?","두 가게 다 광고비 2만 원으로 매출 6만 원을 올렸어요. 상품비 등을 빼고 광고 전에 남는 비율만 달라요.",
      0,choose("광고 전 남는 비율","25%","50%"),v=>view("광고 후",net(15000*(v+1)-spend),
      `광고 전에는 ${won(15000*(v+1))}이 남아 광고비를 ${v?"덮고도 1만 원 남아요.":"다 못 내요."}`,
      [box(v?"절반 남는 가게":"¼ 남는 가게"),coin("before","광고 전",15000*(v+1),250),money(15000*(v+1)-spend,250)]))
  ]);

  const threshold=cost=>15000/(15000-cost-3000)*100;
  const margin=lesson("margin","남는 돈 계산","양말값 중 얼마를 광고에 쓸 수 있을까요?","원가 배송비 수수료 공헌이익 손익분기 ROAS",[
    step("세 가지 값","영수증에서 하나씩 지워요","양말 한 세트를 1만 5천 원에 팔았어요. 봉투에서 돈을 꺼내듯 주문마다 드는 돈을 차례로 빼 보세요.",
      0,choose("어디까지 뺄까요?","원가","배송까지","수수료까지"),v=>{
        const cost=8000+(v>=1?2000:0)+(v===2?1000:0);
        return view("광고 전 잔액",won(15000-cost),["원가 8천 원을 뺐어요. 아직 배송비와 수수료가 남았어요.","배송비 2천 원도 뺐어요. 이제 수수료를 낼 차례예요.","수수료 천 원까지 빼면 광고비에 쓸 수 있는 돈은 4천 원이에요."][v],
          [coin("price","판매가",15000),coin("cost","비용 "+won(cost),cost,100,"navy"),money(15000-cost)]);
      }),
    step("한 건의 몫","한 건 더 팔면 얼마가 늘까요?","한 건마다 매출에서 주문에 따라 드는 돈을 뺀 4천 원을 <b>공헌이익</b>이라고 해요. 여기서는 광고비를 따로 빼요.",
      4,slide("주문 수",1,8,1,v=>v+"건"),v=>view("광고 전 합계",won(v*4000),
      `매출은 ${won(v*15000)}이에요. 한 건당 4천 원씩 모아 광고비 2만 원을 내면 <b>${net(v*4000-spend)}</b>이에요.`,
      [box(v+"건"),coin("before","광고 전",4000*v,250),money(4000*v-spend,250)]),
      "월세는 아직 빼지 않았어요. 가게 전체 계산은 돈 앱(money)의 ‘가게 하나 운영하기’에서 이어요."),
    step("본전 선","원가가 오르면 몇 배를 팔아야 할까요?","판매가 1만 5천 원, 배송비와 수수료는 합쳐 3천 원이에요. 광고비까지 딱 건지는 <b>손익분기 ROAS</b>는 판매가 ÷ 한 건의 공헌이익이에요.",
      8000,slide("한 건 원가",6000,10000,500),v=>{
        const target=threshold(v);
        return view("손익분기 ROAS",rate(target),`한 건에 ${won(12000-v)} 남고 막대는 왼쪽부터 1배, 2배 순서예요. 노란 막대가 처음 본전 선에 닿거나 넘어요.`,
          plot(seq(8,i=>100*(i+1)),target,seq(8,i=>100*(i+1)+"%"),800,"본전 "+rate(target)));
      }),
    step("할인","깎은 만큼 남는 돈도 줄어요","한 건 비용 1만 1천 원은 그대로 두고 판매가만 깎아요. 첫 주문에서 감당할 수 있는 광고비를 찾아보세요.",
      10,slide("할인율",0,30,5,v=>v+"%"),v=>{
        const price=15000-150*v, left=price-11000;
        return view("광고 전",net(left),left>0?`광고비는 한 건에 ${won(left)}까지 쓸 수 있어요. 본전 ROAS는 ${rate(price/left*100)}예요.`:"광고를 안 해도 손해라서 판매량으로 메울 수 없어요.",
          [coin("price",won(price),price),box("비용 11,000원"),money(left)]);
      }),
    step("한 상자","같이 보내면 무엇이 줄까요?","두 세트를 각 1만 5천 원에 팔아요. 원가와 수수료는 세트당 9천 원이고 배송비는 상자당 2천 원이에요.",
      0,choose("배송 방법","따로 보내기","묶어 보내기"),v=>view("광고 전",won(30000-18000-2000*(2-v)),
      `매출은 3만 원으로 같아요. 배송비가 ${won(2000*(2-v))}이라 ${v?'따로 보낼 때보다 2천 원 더 남아요.':'두 상자 값을 내요.'}`,
      [box(v?"두 세트":"한 세트"),...(v?[]:[item("pack","extra","한 세트",{w:82,d:66,h:58})]),money(8000+2000*v)])),
    step("광고 스위치","한 건 더 받을지 정해요","재구매 없이 주문마다 광고 전 4천 원이 남아요. 다음 주문에도 광고비가 5천 원 든다면 어떻게 할까요?",
      0,choose("다음 주문","계속 광고","잠깐 끄기"),v=>view("추가 손익",net(v?0:-1000),
      v?"새 주문도 없지만 추가 손해도 막았어요. 원가나 광고비를 낮출 길을 찾아요.":"더 팔 때마다 천 원씩 부족해요. 이미 쓴 돈은 다음 주문으로 돌아오지 않아요.",
      [item("breaker","switch",v?"멈춤":"광고 중",{open:v}),box(v?"주문 없음":"주문 한 건",v?"steel":"card"),money(v?0:-1000,20)])),
    step("내 가게","판매가를 내 가게에 맞춰 봐요","배송비와 수수료는 합쳐 3천 원, 고객 한 명을 부르는 값은 5천 원이에요. 한 명이 하나씩 사요.",
      15000,slide("판매가",12000,20000,1000),v=>view("광고 후",net(v-16000),
      `원가 8천 원을 포함해 한 건에 1만 6천 원이 들어요. 판매가가 ${won(v)}이면 ${net(v-16000)}이에요.`,
      [coin("price","판매가",v,150),coin("cost","총비용",16000,150,"navy"),money(v-16000,150)]))
  ]);

  // 매번 직전 구매자 중 같은 비율이 30일 뒤 한 번 더 사요.
  const counts=(v,n)=>seq(n,i=>(v/100)**i);
  const total=(v,n)=>counts(v,n).reduce((a,b)=>a+b,0);
  const value=(v,n)=>4000*total(v,n);
  const history=(v,n)=>{
    const B=chart(counts(v,n),{sp:66,w:48,unit:150,tone:i=>i?"acc":"sun"});
    return {B,L:[under(B[0],"첫 주문"),above(B.at(-1),30*(n-1)+"일 뒤")],V:[[-195,0,170],[195,0,0]]};
  };
  const lifetime=lesson("ltv","고객의 평생 가치","다시 온 손님까지 보면 얼마가 남을까요?","LTV 재구매율 평균 구매액 구독 고객 평생 가치",[
    step("다시 온 손님","한 사람이 두 번 살 수 있어요","단골 도장판에는 한 사람의 도장이 여러 개 찍혀요. 첫 손님 네 명 중 몇 명이 한 번 더 샀는지 골라 보세요.",
      2,slide("한 번 더 산 사람",0,4,1,v=>v+"명"),v=>view("재구매율",rate(v/4*100),
      `처음 산 네 명 중 ${v}명이 돌아왔어요. 손님은 네 명 그대로인데 주문은 ${4+v}건이에요.`,
      [people(4,"첫 손님 4명"),time("30일 뒤",.5),box("총 "+(v+4)+"건")])),
    step("평균 금액","한 명과 한 건을 구분해요","네 명이 처음에 1만 5천 원씩 사고 두 명이 다시 샀어요. 두 번째 주문 가격을 바꿔 보세요.",
      12000,slide("두 번째 주문 한 건",9000,18000,3000),v=>view("주문당 평균",won((60000+2*v)/6),
      `총매출을 6건으로 나누면 주문당 평균이에요. 4명으로 나눈 한 명당 매출은 ${won((60000+2*v)/4)}이에요.`,
      [people(4),box("주문 6건"),sales(60000+2*v)])),
    step("평생 가치","한 명이 남길 돈을 더해요","<b>고객 평생 가치(LTV)</b>를 여기서는 광고비를 빼기 전 공헌이익으로 봐요. 한 건에 4천 원이 남고 최대 한 번 더 산다고 해요.",
      50,pctSlide("한 번 더 살 비율"),v=>view("예상 LTV",won(value(v,2)),
      `첫 4천 원에 재구매 몫 ${won(4000*v/100)}을 더해요. 한 명당 예상 매출 ${won(15000*total(v,2))}과 구분해요.`,
      [coin("first","첫 4천 원",4000,60),coin("again","추가 "+won(v*40),v*40,60,"acc"),coin("ltv","한 명 평균",value(v,2),60,"green")])),
    step("기간 정하기","언제까지 더할까요?","이번엔 직전 구매자의 절반이 30일 뒤 한 번 더 사요. 첫날부터 정한 날까지 한 명당 얼마가 쌓일지 어림해요.",
      3,slide("첫날 포함 구매 기회",2,7,1,v=>v+"번"),v=>view("기간 내 예상 가치",won(value(50,v)),
      `${30*(v-1)}일 뒤까지 더했어요. 막대는 차례마다 사는 비율이에요. 뒤로 갈수록 더해지는 돈이 작아져요.`,history(50,v))),
    step("매달 결제","구독을 이어 가는 비율을 봐요","첫 결제부터 여섯 번까지 봐요. 매달 지난달 구독자 중 같은 비율이 남고 떠난 사람은 돌아오지 않아요.",
      80,pctSlide("다음 달에도 남는 비율"),v=>view("예상 결제 횟수",num1(total(v,6))+"회",
      `한 번에 4천 원씩 남으면 여섯 달 동안 처음 한 명당 평균 ${won(value(v,6))}이 쌓여요.`,history(v,6)),
      "평균 1.5회는 두 명이 합쳐 세 번 결제한 것처럼 여러 사람을 나눠 본 숫자예요."),
    step("비용과 비교","한 명 부른 값을 덮을까요?","처음 부를 때 5천 원이 들고 살 때마다 4천 원이 남아요. 직전 구매자 중 같은 비율이 다시 산다고 보고 첫 세 번만 더해요.",
      30,pctSlide("재구매율"),v=>view("CAC를 빼면",net(value(v,3)-cac),
      `예상 가치 ${won(value(v,3))}에서 CAC 5천 원을 한 번만 빼요. 재구매 광고비는 없다고 봐요.`,
      [coin("cac","CAC",cac),coin("ltv","세 번까지",value(v,3),100,"acc"),money(value(v,3)-cac)])),
    step("단골 광고","처음에 비싸도 나을까요?","달 광고는 CAC 3천 원에 재구매가 없어요. 별은 CAC 5천 원에 절반이 한 번 더 사요. 한 주문에 4천 원씩 남아요.",
      0,choose("어디까지 볼까요?","첫 주문","두 번째까지"),v=>view("한 명당 차이",won(2000*(1-v)),
      v?"별도 평균 6천 원에서 5천 원을 빼면 천 원이 남아요. 두 광고가 같아져요.":"달은 천 원이 남고 별은 천 원이 부족해요.",
      [coin("moon","달 +1천 원",1000,15,"green"),time(v?"재구매 포함":"첫날",v*.5),coin("star",v?"별 +1천 원":"별 −1천 원",v?1000:-1000,15,"green")]),
      "어느 광고가 더 오래 가는 손님을 데려왔는지 보려면 처음 온 시기가 비슷한 손님끼리 같은 기간을 견줘요.")
  ]);

  // 원 단위 반올림으로 본전 여부가 뒤집혀 보이지 않게 해요.
  const estimate=v=>v<cac && Math.round(v)===cac?"5천 원 미만":won(v);
  const balance=v=>v<cac && Math.round(v)===cac?"1원 미만 부족":net(v-cac);
  function calendar(v){
    const amounts=seq(7,i=>value(v,i+1));
    const i=amounts.findIndex(a=>a>=cac);
    return {day:i<0?"180일 내 미회수":30*i+"일 뒤",
      scene:plot(amounts,cac,seq(7,j=>j?j*30+"일":"첫날"),10000,"CAC 5천 원")};
  }
  const payback=lesson("payback","본전 찾는 날","쓴 돈이 언제 돌아올까요?","회수 기간 현금 예산 본전 CAC ROAS LTV",[
    step("두 날짜","쓴 날과 들어온 날을 나눠요","물통에서 물을 먼저 퍼내고 나중에 채우는 셈이에요. 첫날 광고비 2만 원을 내고 네 건을 팔았어요. 주문 비용을 뺀 돈만 한꺼번에 들어와요.",
      7,slide("첫 판매 대금이 들어오기까지",0,21,7,v=>v+"일"),v=>view("입금 후에도",net(4*4000-spend),
      `매출은 6만 원이지만 들어오는 몫은 1만 6천 원이에요. ${v?v+"일 동안은 2만 원 전부를 먼저 대야 해요.":"당일에 받아도 4천 원이 모자라요."}`,
      [ad(),time(v?v+"일 뒤":"당일",v/28),coin("cash","입금 16,000원",16000,400,"green")])),
    step("본전 달력","처음 선을 넘는 날을 찾아요","광고비를 다 건질 때까지가 <b>회수 기간</b>이에요. 첫날 이후 30일마다 직전 구매자 중 일부가 다시 사요. 한 건에 4천 원씩 바로 남아요.",
      22,slide("재구매율",15,30,1,v=>v+"%"),v=>{
        const a=calendar(v);
        return view("회수 기간",a.day,`한 명당 180일 누적액은 ${estimate(value(v,7))}이에요. ${value(v,7)>=cac?"노란 막대에서 처음 본전을 찾아요.":"아직 본전을 못 찾았어요."}`,a.scene);
      },"예상 누적액으로 비교해요. 표시할 때만 원 단위로 반올림해요."),
    step("첫날 손해","첫 주문만 보면 놓치는 게 있어요","네 명 중 두 명이 30일 뒤에 한 번 더 사요. 첫날 광고비 2만 원 외에는 광고비가 더 들지 않아요.",
      0,choose("장부를 펼칠 날","첫날","30일 뒤"),v=>view("누적 광고 후",net((4+2*v)*4000-spend),
      `매출은 ${won((4+2*v)*15000)}이에요. 주문 비용을 빼고 모인 ${won((4+2*v)*4000)}으로 광고비를 ${v?"덮었어요.":"아직 못 덮었어요."}`,
      [people(4,"첫 손님 4명"),box(4+2*v+"건"),money((4+2*v)*4000-spend)])),
    step("빈 통장","입금 전에 잔액을 살펴요","6만 원으로 시작해 매주 초 같은 광고비를 내요. 첫 입금은 4주가 끝난 뒤예요. 네 번 다 낼 수 있을까요?",
      20000,slide("매주 광고비",10000,30000,5000),v=>{
        const weeks=Math.min(4,Math.floor(60000/v));
        const B=chart(seq(5,i=>i>weeks?0:60000-i*v),{min:9,unit:.003,sp:112,w:70,tone:i=>i>weeks?"bad":"acc"});
        return view("낼 수 있는 횟수",weeks+"번",weeks===4?`네 번 내면 ${won(60000-4*v)}이 남아요.`:`${weeks+1}주째에 ${won((weeks+1)*v-60000)}이 모자라요. 빨간 칸은 돈을 못 낸 주예요.`,
          {B,L:[above(B[0],"시작 6만 원"),under(B[4],"4주째")],V:[[-240,0,190]]});
      }),
    step("한 달 한도","남겨 둘 돈부터 빼요","이번 달 통장에 10만 원이 있어요. 다음 입금 전에 꼭 남겨 둘 돈을 정해요. 광고는 2만 원씩만 살 수 있어요.",
      30000,slide("남겨 둘 돈",0,100000,10000),v=>{
        const n=Math.floor((100000-v)/spend);
        return view("광고 한도",won(n*spend),`최대 ${n}번 집행하면 통장에는 ${won(100000-n*spend)}이 남아요.`,
          [item("safe","safe","보관 "+won(v)),ad(n*spend),coin("cash","통장 잔액",100000-n*spend,800,"green")]);
      }),
    step("늘릴까","본전 전까지 버틸 수 있나요?","쓸 수 있는 돈은 3만 원이에요. 광고 한 번에 2만 원을 먼저 내고 30일 뒤에 2만 4천 원씩 돌아와요. 빚 없이 가장 많이 팔려면요?",
      2,choose("지금 할 광고","멈추기","한 번","두 번"),v=>view("입금 전",net(30000-v*spend),
      ["현금은 지켰지만 한 번은 할 수 있어요.","한 번이면 버틸 수 있어요. 입금 뒤에는 3만 4천 원이 돼요.","나중에 남아도 지금 1만 원을 댈 수 없어요."][v],
      [item("breaker","switch",["정지","한 번","두 번"][v],{open:v!==1}),ad(v*spend),money(30000-v*spend,250)])),
    step("한눈에","다섯 숫자를 같이 읽어요","광고비 2만 원, 새 고객 네 명, 첫 매출 6만 원이에요. 첫 주문마다 4천 원이 남아요. 재구매율을 바꿔 180일까지 살펴보세요.",
      25,slide("30일마다 재구매율",15,50,5,v=>v+"%"),v=>{
        const a=calendar(v);
        return {hud:[["CAC",won(cac),0],["첫 ROAS",rate(60000/spend*100),0],["회수",a.day,1]],
          text:`첫 주문은 한 명당 천 원 손해예요. 180일 예상 LTV는 ${estimate(value(v,7))}, CAC를 빼면 <b>${balance(value(v,7))}</b>이에요.`,scene:a.scene};
      })
  ]);
  return [acquisition,returns,margin,lifetime,payback];
})();
