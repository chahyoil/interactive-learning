"use strict";

// 달빛 양말 광고판
SIZE.ads1Sign=[142,42,128];
ART.ads1Sign=(w,d,h,o)=>{
  const m=mat(o,"violet"),Y=26;
  let s=cube(14,0,0,w-28,d,7,MAT.steel)+cube(61,15,7,20,8,23,MAT.navy)
    +cube(0,16,26,w,10,h-26,MAT.navy)+onF(5,31,w-10,92,Y,m[1]);
  if(o.star) s+=ico("star","F",71,Y,86,57,"#ffe099",2,"#fff2bd");
  else for(const a of [34,73]){
    s+=pg([[0,112],[26,112],[26,77],[19,70],[-9,70],[-15,76],[-12,84],[0,88]].map(([x,z])=>[x+a,Y,z]),"#fff")
      +onF(a,102,26,5,Y,"#ffd365")+onF(a,95,26,3,Y,m[0])
      +ico("star","F",a+14,Y,82,13,m[2]);
  }
  return s+onF(10,36,122,25,Y,"#fff")+word(o.copy||"달빛 양말","F",71,Y,48,15,"#24304a");
};

SIZE.ads1Coins=[90,80,95];
ART.ads1Coins=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,6,MAT.navy);
  if(o.empty) return s;
  for(const [a,b,k] of [[23,23,.65],[64,25,1],[44,56,.4]]){
    const n=Math.max(1,Math.round((h-6)*k/9));
    for(let j=0;j<n;j++) s+=cyl(a,b,6+9*j,17,9,MAT.sun);
    s+=word("₩","T",a,b,6+n*9,18,"#88530d");
  }
  return s;
};

// 각 띠의 폭은 작은 값도 구별하도록 제곱근으로 줄여 표시해요.
SIZE.ads1Funnel=[300,60,300];
ART.ads1Funnel=(w,d,h,o)=>{
  const [cx,cy]=P(w/2,d/2,h), gap=h/o.rows.length;
  let s="";
  o.rows.forEach(([label,v],i)=>{
    const r=22+106*Math.sqrt(v/o.rows[0][1]), top=cy+i*gap+10,bottom=top+gap-9;
    const m=MAT[i===o.focus?"sun":["navy","violet","acc","teal","green"][i]];
    s+=`<g transform="translate(${cx},${top})"><path d="M${-r} 0 Q0 16 ${r} 0 L${r-7} ${bottom-top} q${7-r} 16 ${14-2*r} 0Z" style="fill:${m[1]}"/><ellipse rx="${r}" ry="8" style="fill:${m[0]}"/><path class="n" d="M${r} 0 l-7 ${bottom-top} -9 2 6 ${top-bottom}Z" style="fill:${m[2]}"/></g>`;
  });
  return s;
};

const [FUNNEL,IMPRESS,CTR,CPC,CVR]=(()=>{
  const won=v=>num(v)+"원", clicks=t=>10000*t/100, orders=(t,v)=>clicks(t)*v/100;
  const slide=(S,label,key,min,max,unit,step=1)=>range(label,key,S[key],min,max,step,num(S[key])+unit,min+unit,max+unit);
  const choice=(S,label,key,list)=>picks(label,key,list,S[key]);
  const sign=(text="광고",copy,m,star)=>["ads1Sign",text,{copy,m,star}];
  const pack=(n,m="green")=>["pack",n,{w:82,d:68,h:60,m,text:"달빛",fs:15}];
  const cash=(n,level)=>["ads1Coins",won(n),{h:35+level*75,empty:n===0}];
  const phone=(text,icon="eye",bad=false)=>["phone",text,{icon,st:bad?"bad":"ok",c:bad?LED.bad:"var(--acc)",w:67,h:118}];
  const screen=(text,value)=>["monitor",text,{text:value}];
  const people=(text,n)=>["crowd",text,{n}];
  function path(...items){
    const B=items.map(([art,,o],i)=>part(art,art+items.slice(0,i).filter(a=>a[0]===art).length,(i-(items.length-1)/2)*(items.length===2?260:202),0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][1])),W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))};
  }
  function compare(names,vals,unit,scale,focus){
    const B=vals.map((v,i)=>part("bar","bar"+i,(i-(vals.length-1)/2)*185,0,{h:Math.max(4,v*scale),m:i===focus?"sun":"teal",grow:1}));
    return {B,L:B.flatMap((b,i)=>[above(b,num(vals[i])+unit),under(b,names[i])]),V:[[0,0,190]]};
  }
  function funnel(rows,focus,end){
    const cx=end?-115:-45, f=part("ads1Funnel","funnel",cx,0,{rows,focus}),B=[f];
    const L=rows.map(([name,v],i)=>({id:"stage"+i,x:cx+120,y:-120,z:300-(i+.5)*300/rows.length,dy:4,text:name+" "+num(v),tone:i===focus?"sun":"mute"}));
    if(end){const b=part(end[0],"result",265,-70,end[2]); B.push(b); L.push(under(b,end[1]));}
    return {B,L,V:[[cx-130,80,300],[cx+175,-145,0]]};
  }
  const rates=(t,v,end)=>funnel([["노출",10000],["클릭",clicks(t)],["구매",orders(t,v)]],end?2:1,end);
  function step(n,h,b,scene,hud,control,r){
    return {n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",scene,hud,r,
      legend:control?SIM:EX,c:control?S=>{const [ui,answer]=control(S);return ctl(ui)+"<p>"+answer+"</p>";}:undefined};
  }
  function lesson(id,title,sub,key,defaults,steps,acts={}){
    return {id,title,sub,key,legend:EX,init:()=>({step:0,...defaults}),acts,steps,
      goals:[0,2,4,6].map(i=>[steps[i].n,i]),hud:S=>steps[S.step].hud(S)};
  }
  const meter=(k,v,w,t)=>[[k,v,0],...(w?[[w,t,1]]:[])];
  const stages=["노출","클릭","방문","담기","구매"];
  const trail=S=>[1000,40,30,30*S.bag/100,1].map((v,i)=>[stages[i],v]);
  const first=lesson("funnel","광고에서 구매까지","달빛 양말 한 켤레가 팔리기까지 따라가요.","깔때기 노출 클릭 방문 장바구니 구매 목표",
    {place:0,bag:50,loss:-1,goal:0,day:0},[
    step("가게 열기","양말 광고를 어디서 만날까요?","길가에 내건 간판처럼 화면에도 광고가 떠요. 지어낸 달빛 양말 가게가 광고를 1만 번 띄웠어요.",
      S=>path(sign("달빛 양말"),S.place?["laptop","검색 결과"]:phone("소식 사이","photo"),people("손님",6)),
      S=>meter("광고 노출","1만 회","자리",S.place?"검색":"소식"),
      S=>[choice(S,"광고 자리","place",["소식 사이","검색 결과"]),S.place?"‘겨울 양말’을 찾는 사람에게 보여 줘요.":"친구 소식을 읽다가 양말 그림을 만나요."]),
    step("다섯 걸음","누르면 바로 방문일까요?","광고가 뜨면 <b>노출</b>, 누르면 <b>클릭</b>이에요. 가게 화면이 열려야 방문으로 세기로 해요. 그 뒤 장바구니에 담고 결제하면 구매예요.",
      ()=>path(phone("클릭","check"),["laptop","방문"],pack("구매")),()=>meter("클릭","40회","방문","30회"),null,
      "화면이 열리기 전에 창을 닫으면 클릭만 남을 수 있어요."),
    step("천 명의 길","입구가 넓고 끝이 좁아요","한 번씩만 광고를 본 1,000명을 따라가요. 4%가 누르고 그중 30명이 방문했어요. 이렇게 갈수록 좁아지는 모양을 <b>깔때기</b>라고 해요.",
      S=>funnel(trail(S),3),S=>meter("방문","30명","담기",trail(S)[3][1]+"명"),
      S=>[slide(S,"방문자 중 담는 비율","bag",20,80,"%",10),`30명 × ${S.bag}% = <b>${trail(S)[3][1]}명</b>이 담아요. 구매는 1명으로 고정했어요.`],
      "작은 값도 보이도록 폭 차이를 줄였어요. 정확한 수는 옆에 적었어요."),
    step("빠진 곳","몇 명이 다음으로 안 갔나요?","이번에는 40명이 클릭하고 30명이 방문해 15명이 담고 1명이 샀어요. 이 예에서 가장 많은 사람이 멈춘 구간을 골라 보세요.",
      S=>funnel(trail({bag:50}).slice(1),S.loss<0?-1:S.loss+1),()=>meter("출발","클릭 40명","끝","구매 1명"),
      S=>[choice(S,"어느 구간일까요?","loss",["클릭→방문","방문→담기","담기→구매"]),S.loss<0?"앞 단계에서 다음 단계의 수를 빼 보세요.":(S.loss===1?"맞아요. ":"다시 비교해 봐요. ")+"각각 10명, <b>15명</b>, 14명이 멈췄어요."]),
    step("목표 하나","오늘은 무엇을 늘릴까요?","새 양말을 알리는 날과 재고를 파는 날에는 볼 숫자가 달라요. 광고를 내기 전에 <b>목표</b>를 하나 정해요.",
      S=>path(sign(),S.goal?pack("구매 6건"):people("본 사람 2천 명",9)),S=>meter("살필 숫자",S.goal?"구매 건수":"본 사람 수"),
      S=>[choice(S,"오늘 할 일","goal",["가게 알리기","재고 팔기"]),S.goal?"주문 내역에서 구매 건수를 확인해요.":"같은 사람이 여러 번 봐도 한 명으로 세요."]),
    step("기준 맞추기","‘잘 팔렸어’를 숫자로 바꿔요","어제보다 손님이 많으면 같은 비율로 사도 더 많이 팔려요. 방문 100명마다 몇 명이 샀는지 맞춰 볼까요?",
      S=>path(people(S.day?"방문 300명":"방문 100명",S.day?9:3),pack(S.day?"구매 6명":"구매 2명")),S=>meter("구매",(S.day?6:2)+"명","100명당","2명"),
      S=>[choice(S,"영업일","day",["어제","오늘"]),`${S.day?"6 ÷ 300":"2 ÷ 100"} × 100 = 2예요. 구매한 사람 수는 오늘이 세 배지만 비율은 같아요.`]),
    step("만 번의 끝","가게 장부로 돌아가요","이제 사람 대신 횟수를 세요. 노출 1만 회 중 3%가 클릭으로 이어졌어요. 클릭 100회마다 두 번씩 주문이 들어왔다면요?",
      ()=>rates(3,2,pack("양말 6켤레")),()=>meter("클릭",clicks(3)+"회","구매",orders(3,2)+"건"),null,
      "1만 × 3%는 300회예요. 300 × 2%는 6건이에요. 다음부터 각 숫자를 하나씩 풀어 봐요.")
  ]);
  const reach=S=>10000/S.freq;
  const imp=lesson("impression","보였다는 것","광고가 뜬 횟수와 본 사람 수를 나눠 봐요.","노출 도달 빈도 화면 CPM 과금",
    {times:1,freq:5,sec:1,repeat:3,fee:2,bill:0,rule:0},[
    step("한 번 더","같은 손님이 다시 지나가요","가게 앞을 두 번 지나간 손님은 한 명이죠. 같은 손님 화면에 광고를 새로 띄울 때마다 여기서는 <b>노출</b>이 한 번 늘어요.",
      S=>path(sign(),["phone",S.times+"회",{list:S.times}],["person","한 사람"]),
      S=>meter("노출",S.times+"회","사람","1명"),
      S=>[act("again",S.times===4?"처음부터":"다시 띄우기"),`한 사람에게 ${S.times}번 띄웠어요. 광고를 눌러야만 세는 건 아니에요.`]),
    step("몇 명에게","만 번을 나눠 보여 줘요","한 번이라도 광고를 받은 사람 수가 <b>도달</b>이에요. 노출을 도달로 나누면 한 명당 평균 횟수인 <b>빈도</b>가 나와요.",
      S=>path(sign("1만 회"),people(num(reach(S))+"명",Math.ceil(10/S.freq))),S=>meter("도달",num(reach(S))+"명","평균 빈도",S.freq+"회"),
      S=>[pickN("한 명당 평균","freq",[1,2,5,10],S.freq,"회"),`10,000 ÷ ${S.freq} = <b>${num(reach(S))}명</b>에게 닿아요.`],
      "평균이 2회여도 어떤 사람은 한 번, 다른 사람은 세 번 봤을 수 있어요."),
    step("화면 안","눈에 들어올 틈이 있었나요?","책 아래에 가린 쪽지는 읽기 어렵죠. 여기선 광고 전체가 화면 안에 2초 이상 머물면 따로 표시해요.",
      S=>path(phone("광고","photo"),["clock",S.sec+"초",{t:S.sec/6}],screen("조건 충족",S.sec>=2?"통과":"미달")),
      S=>meter("기준","2초","통과",S.sec>=2?"예":"아니요"),
      S=>[slide(S,"화면 안에 머문 시간","sec",0,5,"초"),S.sec>=2?"볼 기회가 있었어요. 실제로 읽었는지는 몰라요.":"빠르게 넘겼다면 노출 기록이 있어도 이 기준에는 못 미쳐요."],
      "2초는 연습용 기준이에요. 광고 종류에 따라 보인 면적과 시간 조건이 달라요."),
    step("반복 횟수","같은 간판이 자꾸 보여요","하루 세 번까지만 보여 주기로 했어요. 한 손님에게 광고를 띄울 기회가 더 생기면 어떻게 할까요?",
      S=>compare(["기회","실제 노출"],[S.repeat,Math.min(3,S.repeat)],"회",28,1),
      S=>meter("노출",Math.min(3,S.repeat)+"회","건너뜀",Math.max(0,S.repeat-3)+"회"),
      S=>[slide(S,"하루 동안 생긴 기회","repeat",1,6,"회"),S.repeat>3?`한도를 넘는 ${S.repeat-3}번은 쉬어요. 같은 광고가 자꾸 뜨면 질릴 수 있어요.`:"아직 한도를 넘지 않아 매번 보여 줘요."]),
    step("천 번 값","천 번씩 묶어 값을 매겨요","달걀을 한 판씩 팔듯 노출을 천 번씩 묶어요. 광고비를 노출 수로 나누고 1,000을 곱한 값이 <b>천 회 노출당 비용(CPM)</b>이에요.",
      S=>path(sign("1만 회"),cash(S.fee*10000,S.fee/5),screen("천 번 값",won(S.fee*1000))),
      S=>meter("묶음","10개","CPM",won(S.fee*1000)),
      S=>[slide(S,"예시 광고비","fee",1,5,"만 원"),`1만 회는 열 묶음이에요. ${won(S.fee*10000)} ÷ 10 = <b>${won(S.fee*1000)}</b>이에요.`]),
    step("돈 내는 때","아무도 누르지 않았다면요?","광고가 1,000번 떴지만 클릭은 없었어요. 노출에 돈을 내는 약속과 클릭에 돈을 내는 약속을 바꿔 보세요.",
      S=>path(sign("천 번 노출"),S.bill?phone("클릭 0회","x"):cash(2000,.5)),S=>meter("청구액",won(S.bill?0:2000)),
      S=>[choice(S,"예시 약속","bill",["천 회에 2천 원","클릭에 100원"]),S.bill?"0회 × 100원이라 낼 돈이 없어요.":"한 묶음을 보여 줬으니 2천 원을 내요."]),
    step("세는 기준","같은 광고인데 장부가 달라요","광고를 100번 띄웠어요. 화면 안에 2초 이상 머문 건 70번이에요. 어떤 기록을 꺼냈는지 살펴보세요.",
      S=>compare(["띄움","2초 이상"],[100,70],"회",1.8,S.rule),S=>meter("장부에 적힌 수",S.rule?"70회":"100회"),
      S=>[choice(S,"기록 기준","rule",["띄운 횟수","2초 이상"]),S.rule?"시간 조건을 채우지 못한 30회가 빠져요.":"잠깐 스친 30회도 들어 있어요."],
      "두 보고서를 비교할 때는 같은 기간에 같은 조건으로 센 숫자인지 먼저 확인해요.")
  ],{again:S=>{S.times=S.times%4+1;}});

  const titles=["새 양말","발목이 편해요","별무늬 양말"];
  const ratio=(n,total)=>100*n/total;
  const trial=S=>[2,4,3][S.head]*100+(S.round?Math.floor(rng(S.round)()*3-1)*100:0);
  const ctr=lesson("ctr","누르는 사람의 비율","광고가 뜬 횟수에 비해 얼마나 눌렀을까요?","클릭률 CTR 문구 평균 제목",
    {count:300,design:0,aim:0,ad:0,avg:3,bait:0,head:0,round:0},[
    step("백 번당","전단 백 장에 몇 번 답할까요?","광고가 100번 뜰 때 평균 몇 번 누르는지 나타낸 값이 <b>클릭률(CTR)</b>이에요. 클릭 수를 노출 수로 나누고 100을 곱해요.",
      S=>funnel([["노출",10000],["클릭",S.count]],1),S=>meter("노출","1만 회","클릭률",ratio(S.count,10000)+"%"),
      S=>[slide(S,"클릭 수","count",100,500,"회",100),`${S.count} ÷ 10,000 × 100 = <b>${ratio(S.count,10000)}%</b>예요.`],
      "여러 번 누른 기록도 들어갈 수 있어요. 클릭률만으로 몇 명이 눌렀는지는 알 수 없어요."),
    step("첫인상","무엇이 먼저 눈에 띌까요?","별무늬를 찾는 손님에게 보여 줄 광고예요. 그림과 문구를 골라 예시 기록을 열어 보세요.",
      S=>path(sign("광고",S.design?"별무늬 양말":"신상품",S.design?"teal":"violet",!S.design),phone((S.design?400:200)+"회 클릭","heart")),
      S=>meter("노출","1만 회","클릭률",S.design?"4%":"2%"),
      S=>[choice(S,"광고 고르기","design",["별 그림과 신상품","양말과 별무늬"]),S.design?"상품이 바로 보이는 광고는 400번 눌렸어요.":"별만 보면 어떤 상품인지 짐작하기 어려워요."],
      "두 가지를 함께 바꿔서 그림과 문구 중 무엇이 더 큰 차이를 냈는지는 몰라요."),
    step("낮아도 돼요","안 눌러도 소식을 얻어요","가게가 토요일에도 문을 연다고 광고했어요. 1만 번 떠서 100번 눌렸어요. 무엇이 궁금한가요?",
      S=>path(sign("클릭률 1%","토요일 영업"),S.aim?phone("100회","check"):people("기억한 사람?",5)),
      S=>meter("목표",S.aim?"클릭":"소식 전달"),
      S=>[choice(S,"알고 싶은 것","aim",["소식을 기억할까?","몇 번 눌렀을까?"]),S.aim?"클릭 기록 100회로 답할 수 있어요.":"누르지 않아도 영업일을 읽을 수 있어요. 기억하는지는 따로 물어봐야 해요."]),
    step("높아도 살펴요","많이 눌린 쪽이 더 팔렸나요?","두 광고가 각각 1만 번 떴어요. 가는 500회, 나는 200회 눌렸어요. 이번 목표는 양말 판매예요.",
      S=>compare(["가","나"],S.ad?[5,8]:[500,200],S.ad?"건":"회",S.ad?22:.35,S.ad),
      S=>meter("가","클릭률 5%","나","클릭률 2%"),
      S=>[choice(S,"비교할 기록","ad",["클릭","구매"]),S.ad?"가는 5건, 나는 8건 팔렸어요. 판매 목표에는 나가 앞서요.":"가가 300회 더 눌렸어요. 구매 기록도 열어 보세요."]),
    step("평균과 비교","어떤 평균을 옆에 놓을까요?","지난달 같은 자리에 낸 광고는 합쳐서 1만 번 떴고 300번 눌렸어요. 이번 달도 노출은 1만 회예요.",
      S=>compare(["지난달","이번 달"],[3,S.avg],"%",38,1),S=>meter("지난달","3%","이번 달",S.avg+"%"),
      S=>[slide(S,"이번 달 클릭률","avg",1,5,"%"),S.avg===3?"두 달 모두 300회씩 눌렸어요.":`지난달보다 ${Math.abs(clicks(S.avg)-300)}회 더 ${S.avg>3?"많이":"적게"} 눌렸어요.`],
      "여러 광고를 합칠 때는 전체 클릭 수를 전체 노출 수로 나눠요. 광고마다 노출 수가 다를 수 있어요."),
    step("약속 지키기","‘무료’라고만 쓰면요?","무료인 건 포장뿐이에요. 양말이 무료인 줄 알고 누르게 만드는 <b>클릭 낚시</b>는 손님의 믿음을 잃을 수 있어요.",
      S=>path(sign("광고",S.bait?"무료 포장":"전부 무료",S.bait?"green":"bad"),phone("포장만 무료",S.bait?"check":"x",!S.bait),pack("결제 필요")),
      S=>meter("광고와 조건",S.bait?"일치":"불일치"),
      S=>[choice(S,"제목 고치기","bait",["전부 무료","무료 포장"]),S.bait?"무엇이 무료인지 누르기 전에도 알아요.":"양말값을 확인하고 바로 떠날 수 있어요."]),
    step("제목 실험","사진은 두고 제목만 바꿔요","같은 그림에 제목만 바꿔 1만 번씩 띄워 봐요. 모형에서는 제목마다 기본 클릭 수가 다르고 날마다 조금씩 달라져요.",
      S=>path(sign("제목",titles[S.head]),screen("모의 클릭",trial(S)+"회")),
      S=>meter("모의 날짜",S.round+1+"일째","클릭률",ratio(trial(S),10000)+"%"),
      S=>[choice(S,"제목","head",titles)+GAP+act("nextDay","하루 더 보기"),`${trial(S)} ÷ 10,000 × 100 = <b>${ratio(trial(S),10000)}%</b>예요.`],
      "하루 차이가 우연인지 궁금하다면 통계 앱의 ‘우연일까 아닐까’로 이어 가세요.")
  ],{nextDay:S=>{S.round++;}});
  const spend=S=>Math.min(S.hour*50*S.price,30000);
  const bills=[10*2000,300*100,6*4000];
  const cpc=lesson("cpc","클릭 한 번의 값","광고비를 클릭 수로 나눠 한 번의 값을 찾아요.","클릭당 비용 CPC 예산 광고비 결제 장부",
    {cost:30000,hits:300,rival:0,quality:0,hour:0,price:100,method:0,log:0},[
    step("나눠 내기","간식값을 나눠 내듯 계산해요","달빛 양말 광고를 300번 눌렀어요. 쓴 광고비를 클릭 수로 나눈 평균값이 <b>클릭당 비용(CPC)</b>이에요.",
      S=>path(cash(S.cost,S.cost/60000),phone("클릭 300회","check"),screen("한 번에",won(S.cost/300))),
      S=>meter("광고비",won(S.cost),"CPC",won(S.cost/300)),
      S=>[slide(S,"예시 광고비","cost",15000,60000,"원",15000),`${won(S.cost)} ÷ 300회 = <b>${won(S.cost/300)}</b>이에요.`]),
    step("같은 돈","클릭을 더 받으면요?","이번에는 쓴 돈을 3만 원으로 고정해요. 1만 번 노출한 뒤 받은 클릭 수만 바꿔 보세요.",
      S=>path(phone(S.hits+"회 클릭","heart"),cash(30000/S.hits,100/S.hits)),
      S=>meter("광고비","3만 원","CPC",won(30000/S.hits)),
      S=>[pickN("클릭 수","hits",[100,200,300,500],S.hits,"회"),`30,000 ÷ ${S.hits} = ${won(30000/S.hits)}이에요. 같은 돈으로 많이 눌릴수록 한 번의 값이 내려가요.`],
      "클릭이 0회면 나눌 수 없어요. 그때는 한 번의 값을 빈칸으로 남겨요."),
    step("값이 뛸 때","한 자리를 여럿이 원해요","겨울이 오자 따뜻한 양말을 광고하려는 가게가 늘었어요. 같은 자리를 두고 더 높은 값을 부르면 클릭 값도 오를 수 있어요.",
      S=>path(people(S.rival?"가게 6곳":"가게 2곳",S.rival?6:2),sign("광고 한 자리"),cash(100+50*S.rival,.5+.5*S.rival)),
      S=>meter("예시 클릭 값",won(100+50*S.rival)),
      S=>[choice(S,"경쟁 상황","rival",["한산한 날","붐비는 날"]),S.rival?"150원이라면 100회에 1만 5천 원이 들어요.":"100원이라면 100회에 1만 원이 들어요."],
      "가게 수만으로 값이 정해지지는 않아요. 광고가 손님이 찾는 내용과 맞는지도 영향을 줄 수 있어요."),
    step("클릭의 질","싼 쪽이 더 많이 팔릴까요?","각각 2만 원씩 썼어요. 가는 넓게 알렸고 나는 겨울 양말을 찾는 사람에게 보여 줬어요.",
      S=>path(cash(20000,.5),phone(S.quality?"200회":"400회","search"),pack(S.quality?"8건":"4건")),
      S=>meter("CPC",won(S.quality?100:50),"구매",S.quality?"8건":"4건"),
      S=>[choice(S,"광고","quality",["가 · 50원","나 · 100원"]),S.quality?"200회 중 4%가 주문했어요. 클릭은 절반이어도 주문은 두 배예요.":"400회 중 1%가 주문했어요. 클릭 값만 보면 가가 더 싸요."]),
    step("하루 예산","몇 시간 뒤에 광고가 멈출까요?","아침 9시부터 시간당 50번씩 눌려요. 예시 예산 3만 원을 다 쓰면 광고를 멈춰요.",
      S=>path(["clock",9+S.hour+"시",{t:S.hour/8}],sign(spend(S)===30000?"광고 멈춤":"광고 중","겨울 양말",spend(S)===30000?"off":"violet"),cash(spend(S),spend(S)/30000)),
      S=>meter("누적 클릭",spend(S)/S.price+"회","잔액",won(30000-spend(S))),
      S=>[pickN("클릭 한 번에","price",[100,150,200],S.price,"원")+GAP+act("hour",S.hour===8?"아침으로":"한 시간 뒤"),`${9+S.hour}시까지 ${won(spend(S))} 썼어요. ${spend(S)===30000?9+30000/(50*S.price)+"시에 멈췄어요.":"아직 광고가 떠요."}`]),
    step("결제 방식","어느 때 돈을 내기로 했나요?","노출 1만 회, 클릭 300회, 구매 6건은 같아요. 노출과 클릭 외에 구매 같은 <b>행동</b>을 기준으로도 값을 정할 수 있어요.",
      S=>compare(["노출","클릭","구매"],bills,"원",.006,S.method),S=>meter("선택한 광고비",won(bills[S.method])),
      S=>[choice(S,"예시 결제 기준","method",["천 회당","클릭당","구매당"]),["10묶음 × 2천 원","300회 × 100원","6건 × 4천 원"][S.method]+" = <b>"+won(bills[S.method])+"</b>이에요."],
      "세 가지 중 하나로 계약한 예예요. 세 금액을 더해서 내지 않아요."),
    step("하루 장부","평균을 다시 평균 내도 될까요?","오전에 100회에 2만 원, 오후에 200회에 1만 원을 썼어요. 장부에는 시간대별 클릭 수와 쓴 돈을 함께 남겨요.",
      S=>path(["doc",["오전","오후","하루"][S.log],{w:65,d:20,h:82}],screen("클릭 수",[100,200,300][S.log]+"회"),cash([20000,10000,30000][S.log],[.66,.33,1][S.log])),
      S=>meter("CPC",won([200,50,100][S.log])),
      S=>[choice(S,"장부 보기","log",["오전","오후","하루"]),["2만 원 ÷ 100회 = 200원이에요.","1만 원 ÷ 200회 = 50원이에요.","3만 원 ÷ 300회 = 100원이에요. 두 값을 단순히 평균 낸 125원과 달라요."][S.log]])
  ],{hour:S=>{S.hour=(S.hour+1)%9;}});

  const goals=["구매","가입","문의"], sale=n=>won(n*10000);
  const cvr=lesson("cvr","사는 사람의 비율","클릭에서 주문까지, 마지막 한 걸음을 따라가요.","전환율 CVR 구매 가입 문의 결제 매출",
    {buy:6,event:0,stop:0,match:0,device:0,pair:0,rate:2,through:3},[
    step("주문 비율","문을 두드린 뒤 몇 번 살까요?","원하는 행동으로 이어지는 걸 <b>전환</b>이라고 해요. 여기서는 클릭 300회 중 구매로 이어진 비율을 <b>전환율(CVR)</b>로 삼아요.",
      S=>funnel([["클릭",300],["구매",S.buy]],1),S=>meter("클릭","300회","전환율",ratio(S.buy,300)+"%"),
      S=>[slide(S,"구매 수","buy",3,12,"건",3),`${S.buy} ÷ 300 × 100 = <b>${ratio(S.buy,300)}%</b>예요.`],
      "방문 수로 나누는 곳도 있어요. 여기서는 클릭 한 번당 구매를 한 건까지만 세요."),
    step("무엇을 셀까","가게가 원하는 행동을 골라요","같은 클릭 300회에서 구매 6건, 회원 가입 12건, 단체 주문 문의 3건이 나왔어요. 이번 목표 하나만 세어 봐요.",
      S=>compare(goals,[6,12,3],"건",15,S.event),S=>meter("목표",goals[S.event],"전환율",ratio([6,12,3][S.event],300)+"%"),
      S=>[choice(S,"전환으로 셀 행동","event",goals),`${[6,12,3][S.event]} ÷ 300 × 100 = ${ratio([6,12,3][S.event],300)}%예요. 한 손님이 가입한 뒤 살 수도 있어요.`]),
    step("멈춘 화면","어느 화면부터 살필까요?","클릭한 300명이 한 번씩 방문했어요. 상품 설명을 읽고 담은 뒤 결제하는 길에서 어디에 손을 대면 좋을까요?",
      S=>funnel([["방문",300],["담기",60],["구매",6]],S.stop+1),S=>meter("이 구간에서 멈춤",S.stop?"54명":"240명"),
      S=>[choice(S,"살펴볼 구간","stop",["상품 설명→담기","담기→결제"]),S.stop?"60명 중 54명이 사지 않았어요. 결제 버튼이 잘 눌리는지 시험해 봐요.":"300명 중 240명이 담지 않았어요. 발 크기 표를 찾기 쉬운지 살펴봐요."],
      "숫자는 멈춘 곳을 알려 줘요. 이유는 손님에게 물어보거나 직접 써 봐야 알 수 있어요."),
    step("약속한 상품","별무늬를 눌렀는데 줄무늬예요","별무늬 양말 광고를 누른 손님이에요. 처음 열리는 화면을 골라 보세요.",
      S=>path(sign("광고","별무늬 양말","violet",true),screen("상품 화면",S.match?"별무늬":"줄무늬"),phone(S.match?"바로 담기":"다시 찾기",S.match?"check":"search")),
      S=>meter("상품 일치",S.match?"예":"아니요"),
      S=>[choice(S,"연결할 상품","match",["줄무늬","별무늬"]),S.match?"찾던 무늬가 바로 보여요. 이제 크기만 고르면 돼요.":"다른 무늬가 뜨면 찾던 상품이 없는 줄 알고 떠날 수 있어요."]),
    step("기기별 차이","작은 화면에서도 살 수 있나요?","휴대폰과 컴퓨터에서 각각 100번씩 눌렀어요. 구매 수를 기기별로 나눠 보면 어디서 주문을 시험할지 정하기 쉬워요.",
      S=>path(S.device?["laptop","컴퓨터"]:phone("휴대폰","search"),pack(S.device?"구매 4건":"구매 1건")),
      S=>meter("클릭","100회","전환율",S.device?"4%":"1%"),
      S=>[choice(S,"기기","device",["휴대폰","컴퓨터"]),S.device?"100회 중 4건이에요. 휴대폰에서보다 3건 많아요.":"100회 중 1건이에요. 키보드가 결제 버튼을 가리는지 살펴봐요."],
      "기기를 쓰는 사람들의 쇼핑 습관도 다를 수 있어요. 화면 탓이라고 단정하기는 일러요."),
    step("같은 클릭","한 켤레씩 팔면 얼마일까요?","가와 나 모두 클릭 300회를 받았어요. 한 주문에 1만 원짜리 한 켤레씩 팔았다고 해요. 판매 금액을 합친 게 <b>매출</b>이에요.",
      S=>compare(["가","나"],S.pair?[2,4].map(v=>orders(3,v)*10000):[300,300],S.pair?"원":"회",S.pair ? .0015 : .5,1),
      S=>meter("가","전환율 2%","나","전환율 4%"),
      S=>[choice(S,"두 광고 견주기","pair",["클릭 수","매출"]),S.pair?"가는 6건으로 6만 원, 나는 12건으로 12만 원이에요.":"같은 300회라도 나는 구매로 이어지는 비율이 두 배예요."],
      "여기서 광고비와 양말을 만드는 데 든 돈은 아직 빼지 않았어요."),
    step("한 칸의 효과","전환율을 한 칸 올려 보세요","노출 1만 회에 클릭률 3%예요. 주문 한 건에 1만 원씩 받을 때 전환율이 1%에서 2%로 오르면 얼마가 늘까요?",
      S=>rates(3,S.rate,cash(orders(3,S.rate)*10000,S.rate/4)),S=>meter("구매",orders(3,S.rate)+"건","매출",sale(orders(3,S.rate))),
      S=>[slide(S,"전환율","rate",1,4,"%"),`300회 × ${S.rate}% = ${orders(3,S.rate)}건이에요. 한 칸마다 3건씩 늘어 매출이 3만 원씩 올라요.`]),
    step("처음부터 끝","만 번의 노출을 매출까지 이어요","달빛 양말 가게로 돌아왔어요. 노출 1만 회에서 시작해 클릭률과 전환율을 바꿔 매출 10만 원을 만들어 보세요.",
      S=>rates(S.through,S.rate,cash(orders(S.through,S.rate)*10000,orders(S.through,S.rate)/20)),
      S=>meter("클릭",clicks(S.through)+"회","매출",sale(orders(S.through,S.rate))),
      S=>[slide(S,"클릭률","through",1,5,"%")+slide(S,"전환율","rate",1,4,"%"),
        `${clicks(S.through)}회 × ${S.rate}% = ${orders(S.through,S.rate)}건, 한 건에 1만 원이니 <b>${sale(orders(S.through,S.rate))}</b>이에요. ${orders(S.through,S.rate)===10?"목표에 딱 맞아요!":"구매 10건을 맞춰 봐요."}`])
  ]);
  return [first,imp,ctr,cpc,cvr];
})();
