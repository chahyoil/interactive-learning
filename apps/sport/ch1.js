"use strict";

// 근섬유 다발과 힘줄
ART.sport1Muscle=(w,d,h,o)=>{
  const m=mat(o,"bad"), point=(u,v)=>[u*w,d/2,h/2+v*h];
  let s=line([point(0,0),point(1,0)],"#b9c4d5",13);
  for(let i=-3;i<=3;i++){
    const path=[0,.14,.32,.68,.86,1].map((u,j)=>point(u,i*[0,.07,.13,.13,.07,0][j]));
    s+=line(path,m[2],h*.15)+line(path,i<0?m[0]:m[1],h*.11);
  }
  return s+seq(9,i=>line([point(.32+i*.045,-.4),point(.3+i*.045,.4)],"rgba(255,255,255,.42)",2)).join("");
};
SIZE.sport1Muscle=[148,44,68];

// 인산 세 알이 붙은 모습
ART.sport1Fuel=(w,d,h,o)=>{
  const bead=(i,c)=>cyl(14+i*30,d/2,5,12,20,MAT[c]);
  return line([[14,d/2,15],[104,d/2,15]],"#35445f",6)+bead(0,"violet")+bead(1,"sun")+bead(2,"sun")+bead(3,o.used?"off":"sun");
};
SIZE.sport1Fuel=[120,36,38];

ART.sport1Chest=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2);
  return `<g transform="translate(${a} ${b}) scale(${w/100} ${h/100})">`+
    (o.heart?`<path d="M-15 -14 Q-20 -48 6 -40 Q25 -37 19 -17 M6 -39V-49 M-5 -37L-10 -47" style="fill:none;stroke:#aa394a;stroke-width:9"/>
    <path d="M-32 -18 Q-8 -36 6 -16 Q39 -34 37 3 Q36 24 20 46 Q-38 35 -38 2Z" style="fill:#e55862"/>
    <path d="M-30 -15 Q2 -2 12 34 M-5 4L-23 13 M3 14L21 4" style="fill:none;stroke:#ffc0a3;stroke-width:4"/>`:
    `<path d="M-6 -27 Q-32 -42 -46 18 Q-52 54 -20 37 Q-5 34 -6 18Z M6 -27 Q32 -42 46 18 Q52 54 20 37 Q5 34 6 18Z" style="fill:#f59b94"/>
    <path d="M0 -46V-12L-28 14 M0 -12L28 14 M-18 4V24 M18 4V24" style="fill:none;stroke:#477891;stroke-width:7"/>`)+"</g>";
};
SIZE.sport1Chest=[98,54,110];

const [ATP,ENERGY3,HRZONE,VO2,FIBERS,RECOVERY]=(()=>{
  const muscle=(label="근육",v=0,m="bad")=>["sport1Muscle",label,{w:156-v*42,h:62+v*24,m}],
    fuel=(used=false)=>["sport1Fuel",used?"ADP + 인산":"ATP",{used}],
    heart=["sport1Chest","심장",{heart:true}], lungs=["sport1Chest","폐"],
    clock=(t,label)=>["clock",label,{t,h:104}],
    person=(label,m="acc")=>["person",label,{m,h:108,w:62,d:62}],
    pack=(label,text,m="sun")=>["pack",label,{text,m,w:84,d:62,h:66}],
    bar=(label,h,m="acc")=>["bar",label,{h:Math.max(3,h),m,grow:1}];
  function showParts(items,speed=0){
    const seen={}, B=items.map(([kind,label,opt],i)=>{
      const id=kind+(seen[kind]=(seen[kind]||0)+1);
      return part(kind,id,(i-(items.length-1)/2)*225,0,opt);
    });
    return {B,L:B.map((b,i)=>i%2?above(b,items[i][1],{dy:-48}):under(b,items[i][1])),
      W:speed?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(speed)})):[]};
  }
  const plot=(values,index,label,unit=1,color="teal")=>{
    const sp=510/values.length,B=chart(values,{sp,w:sp*.78,d:54,unit,tone:i=>i===index?"sun":color});
    return {B,L:[above(B[index],label,{dy:-42}),under(B[0],"처음"),under(B.at(-1),"끝")]};
  };
  const choose=(key,title,...opts)=>s=>picks(title,key,opts,s[key]);
  const slide=(key,title,min,max,step,suffix)=>s=>range(title,key,s[key],min,max,step,s[key]+suffix,min+suffix,max+suffix);
  function step(n,h,b,scene,controls,answer,r,hud){
    return {n,h,b:"<p>"+b+"</p>",scene,k:controls?"직접 해보기":"개념",r,hud,
      ...(controls?{c:s=>ctl(controls.map(f=>f(s)).join(GAP))+"<p>"+answer(s)+"</p>"}:{})};
  }
  function lesson(id,title,sub,legend,key,initial,steps){
    return {id,title,sub,legend,key,init:()=>({step:0,...initial}),enter:()=>{},acts:{},
      goals:steps.map((st,i)=>[st.n,i]).filter((_,i)=>i%2===0),
      hud:s=>steps[s.step].hud?.(s)??[["살펴볼 것",steps[s.step].n,0]],steps};
  }
  const demand=s=>[1,3,7][s.activity], remaining=s=>Math.max(0,6-2*s.sec);
  const atp=lesson("atp","근육이 쓰는 연료","출발선에서 발을 밀 때 무엇을 쓸까요?",EX,"ATP ADP 인산 당 지방 수축",
    {pull:0,sec:1,renew:0,source:0,effort:5,activity:0},[
    step("첫 발","근육 속 작은 충전지","출발 신호에 맞춰 땅을 밀어요. 이때 근육이 바로 쓰는 충전지 같은 분자가 <b>ATP</b>예요. 노란 알 세 개는 인산을 나타내요.",
      ()=>showParts([fuel(),muscle("다리 근육",1)],1.3)),
    step("힘내기","인산 하나가 떨어져요","자물쇠가 열리고 닫히듯 근육 속 작은 갈고리가 실을 잡고 놓아요. ATP가 <b>ADP</b>와 인산으로 갈라질 때 나오는 에너지를 써요.",
      s=>showParts([fuel(!!s.pull),muscle(s.pull?"짧아진 근육":"힘을 뺀 근육",s.pull)]),
      [choose("pull","발의 움직임","준비","밀기")],s=>s.pull?"회색 알은 떨어진 인산이에요. 실이 서로 미끄러져 근육이 짧아져요.":"노란 알이 세 개 붙어 있어요. 갈고리가 움직일 준비를 해요.",
      "무거운 물건을 가만히 들 때도 근육은 길이를 거의 그대로 유지하면서 ATP를 써요."),
    step("저장량","비축분만 쓰면 몇 초일까요?","전력으로 뛸 때 근육에 있던 ATP만으로는 몇 초밖에 버티기 어려워요. 다시 만들지 않고 6칸에서 매초 2칸씩 써 볼까요?",
      s=>showParts([clock(s.sec/3,s.sec+"초"),bar("남은 양 "+remaining(s)+"칸",remaining(s)*26,"sun")]),
      [slide("sec","지난 시간",0,3,1,"초")],s=>"6 − 2 × "+s.sec+" = <b>"+remaining(s)+"칸</b>. "+(remaining(s)?"남은 양이 다음 순간의 일을 맡아요.":"비축분만으로는 더 이어 갈 수 없어요."),
      "실제 근육은 ATP를 쓰는 동안에도 계속 새로 만들어요."),
    step("다시 충전","쓰고 남은 조각을 연결해요","분리된 인산을 ADP에 다시 붙이면 ATP가 돼요. 이 <b>재합성</b>에는 다른 곳에서 얻은 에너지가 필요해요.",
      s=>showParts(s.renew?[fuel(true),pack("에너지 공급","+", "teal"),fuel()]:[fuel(),muscle("수축",1),fuel(true)],1.5),
      [choose("renew","과정","사용","재합성")],s=>s.renew?"에너지를 들여 ATP를 다시 채웠어요.":"ATP를 쓴 뒤에도 다음 충전에 쓸 ADP가 남아요."),
    step("연료 창고","충전에 쓸 에너지는 어디서 올까요?","몸은 <b>당과 지방</b>을 분해해 ATP를 만들어요. 근육이 쓰기 좋은 형태로 에너지를 옮기는 셈이에요.",
      s=>showParts([pack(s.source?"지방":"당",s.source?"지방":"당",s.source?"violet":"sun"),fuel(),muscle()],1.4),
      [choose("source","창고 열기","당","지방")],s=>s.source?"지방은 많은 에너지를 저장해요. 지방을 써서 ATP를 만들려면 산소가 필요해요.":"근육은 포도당을 사슬처럼 이은 글리코겐을 저장해 두고 잘라 써요."),
    step("운동 세기","세게 달리면 당의 몫이 커져요","수도꼭지를 더 열면 물이 빨리 나와야 하죠. 운동이 거세질수록 ATP도 빨리 만들어야 해요. 두 연료의 몫을 예시로 비교해요.",
      s=>showParts([bar("당 "+(20+7*s.effort)+"%",40+14*s.effort,"sun"),bar("지방 "+(80-7*s.effort)+"%",160-14*s.effort,"violet")]),
      [slide("effort","세기",1,10,1,"단계")],s=>"두 연료 중 "+(s.effort>=5?"당":"지방")+"의 몫이 더 커요. 당은 산소를 직접 쓰지 않는 길로도 ATP를 빨리 만들 수 있어요.",
      "몫은 전체에서 차지하는 비율이에요. 지방의 몫이 작아져도 쓰는 지방의 양은 늘 수 있어요."),
    step("교체 속도","쉬어도 충전은 계속돼요","잔액이 같아도 돈이 드나드는 속도는 다를 수 있어요. ATP 양을 일정하게 유지하려면 얼마나 빨리 채워야 할까요?",
      s=>showParts([fuel(),muscle(["쉬기","걷기","달리기"][s.activity],s.activity/2),bar("초당 "+demand(s)+"칸",demand(s)*24)],2.5/demand(s)),
      [choose("activity","장면","쉬기","걷기","달리기")],s=>"매초 "+demand(s)+"칸을 쓰고 같은 양을 채워요. "+(s.activity?"사용 속도가 쉴 때의 "+demand(s)+"배예요.":"쉬는 동안에도 세포 안팎의 물질을 옮기는 데 ATP를 써요."))
  ]);
  const paths=["즉시","젖산","유산소"], colors=["sun","violet","teal"];
  // 각 시점의 예시 비율. 반올림 뒤에도 합이 100이 되게 해요.
  function mix(t,strong){
    const a=Math.round((strong?88:62)*Math.exp(-t/10));
    const c=Math.round((strong?5:20)+(strong?85:77)*(1-Math.exp(-t/(strong?65:32))));
    return [a,100-a-c,c];
  }
  const shares=v=>showParts(v.map((x,i)=>bar(paths[i]+" "+x+"%",x*2,colors[i])));
  function timeline(s){
    const B=[],L=[];
    for(let i=0;i<=18;i++){
      let z=0;
      mix(i*10,s.strong).forEach((v,j)=>{
        if(v) B.push(part("bar","seg"+i+"_"+j,(i-9)*30,0,{z,w:24,d:i*10===s.time?84:40,h:v*2,m:colors[j]}));
        z+=v*2;
      });
    }
    L.push(under(B[0],"0초"),under(B.at(-1),"180초"),{id:"time",x:(s.time/10-9)*30,y:0,z:200,dy:-42,text:s.time+"초"});
    return {B,L};
  }
  const events=["100m","800m","마라톤"], raceShares=[[52,42,6],[8,32,60],[1,2,97]];
  const energy=lesson("energy-3","에너지를 만드는 세 가지 길","출발과 결승선에서 같은 길을 쓸까요?",EX,"인산크레아틴 해당 젖산 유산소",
    {tick:0,time:30,strong:1,race:0,route:1,lact:0},[
    step("세 갈래","세 수도꼭지가 한 통을 채워요","ATP를 채우는 길은 크게 셋이에요. <b>즉시 길</b>은 노랑, <b>젖산 길</b>은 보라, <b>유산소 길</b>은 청록이에요. 출발할 때부터 함께 일해요.",
      ()=>shares(mix(0,1))),
    ...["인산을 바로 건네요","당을 빠르게 쪼개요","산소로 오래 이어요"].map((h,i)=>step(paths[i]+" 길",h,[
      "여분의 배터리처럼 <b>인산크레아틴</b>이 ADP에 인산을 건네요. 아주 짧고 강한 동작에서 빛나지만 저장량이 작아요.",
      "당을 쪼개는 <b>해당 과정</b>은 산소를 직접 쓰지 않고 ATP를 만들어요. 젖산이 많이 생길 수 있어 젖산 길이라고 불러요.",
      "근육 속 작은 발전소인 <b>미토콘드리아</b>에서 산소를 써요. 당이나 지방으로 ATP를 오래 만들 수 있어요."
    ][i],s=>plot(seq(13,j=>mix(j*[2,10,15][i],1)[i]),s.tick,s.tick*[2,10,15][i]+"초 · "+mix(s.tick*[2,10,15][i],1)[i]+"%",2,colors[i]),
      [slide("tick","시간 눈금",0,12,1,"칸")],s=>"한 칸은 "+[2,10,15][i]+"초예요. "+["출발 직후 큰 몫이 빠르게 줄어요.","수십 초에서 몇 분 사이에도 이 길이 힘을 보태요.","시간이 지나며 산소를 이용하는 몫이 커져요."][i],
      "강하게 달리는 동안 해당 시점에 이 길이 맡는 비율의 예시예요.")),
    step("시간 그래프","튀어나온 막대를 읽어 보세요","막대 하나가 그 순간의 100%예요. 아래부터 노랑은 즉시, 보라는 젖산, 청록은 유산소예요. 세기를 바꿔 같은 시점을 비교해요.",
      timeline,[choose("strong","세기","가볍게","강하게"),slide("time","시간",0,180,10,"초")],
      s=>"예시로 "+mix(s.time,s.strong).map((v,i)=>paths[i]+" "+v+"%").join(", ")+"예요.",
      "0%는 반올림한 값일 수 있어요. 세 길이 정해진 시각에 교대하는 건 아니에요.",
      s=>[["시간",s.time+"초",0],["가장 큰 몫",paths[argmax(mix(s.time,s.strong))],1]]),
    step("경기 짝짓기","어느 길에 주목할까요?","100m는 폭발적인 출발, 800m는 중간에 갑자기 속도를 높여 수십 초간 버티는 힘, 마라톤은 긴 지속 시간에 주목해요.",
      s=>showParts(raceShares[s.race].map((v,i)=>{
        const item=bar(paths[i]+" "+v+"%",v*2,colors[i]);
        item[2].d=i===s.route?100:48;
        return item;
      })),
      [choose("race","종목",...events),choose("route","주목할 길",...paths)],s=>(s.route===s.race?"맞아요. ":"단서를 다시 보세요. ")+["첫발엔 인산을 바로 건네요.","빠른 당 분해가 가속을 도와요. 경기 전체로는 유산소 몫도 커요.","오래 달릴 때는 산소를 꾸준히 써요."][s.race],
      "막대는 경기 전체의 비율 예시예요. 순간마다 중요한 길은 달라져요.",
      s=>[["경기",events[s.race],0],["선택한 길",paths[s.route],1]]),
    step("젖산의 행방","다른 근육의 연료가 돼요","택배처럼 <b>젖산</b>도 혈액을 타고 이동해요. 다른 근육이나 심장이 받아 산소를 쓰는 길에서 에너지를 얻을 수 있어요.",
      s=>showParts([pack("젖산","젖산","violet"),s.lact?heart:muscle("다른 근육"),fuel()],1.4),
      [choose("lact","받는 곳","다른 근육","심장")],s=>(s.lact?"심장도":"다른 근육도")+" 젖산을 연료로 써요. 피로에는 연료 부족과 근육 속 환경 변화 등 여러 원인이 얽혀요.")
  ]);

  const age=slide("age","나이",15,75,5,"세"), percent=slide("pc","최대 심박의 비율",50,100,5,"%"),
    max=s=>220-s.age, rate=s=>max(s)*s.pc/100,res=s=>max(s)-s.rest, reserve=s=>s.rest+res(s)*s.pc/100,
    beats=v=>num1(v)+"회", zone=["가벼움","중간","높음"], sense=["편한 대화","짧은 문장","몇 마디"];
  const hr=lesson("heart-zones","심박 구간 계산","같은 70%인데 왜 숫자가 다를까요?",SIM,"최대 심박수 안정 예비 심박수 강도",
    {age:20,pc:70,rest:60,zone:0,feel:1,diff:0},[
    step("맥박","심장은 박자를 찍어요","메트로놈처럼 심장이 뛰는 횟수를 1분 단위로 세면 <b>심박수</b>예요. 운동하는 근육으로 피를 더 보낼 때 박자가 빨라질 수 있어요.",
      ()=>showParts([heart,clock(1,"1분"),muscle()],1.2)),
    step("최대 어림","220에서 나이를 빼요","운동 중 가장 높이 올라갈 수 있는 <b>최대 심박수</b>를 간단히 짐작해요. 220 − 나이는 어림(추정)이고 사람마다 달라요.",
      s=>showParts([heart,bar("분당 "+beats(max(s)),max(s),"bad")]),[age],s=>"220 − "+s.age+" = 분당 <b>"+beats(max(s))+"</b>로 어림해요.","이 숫자는 개인의 안전 한계나 도달해야 하는 목표가 아니에요."),
    step("퍼센트","최대값을 100칸으로 나눠요","자 위에 표시하듯 최대 심박수의 몇 %인지 나타내요. 비율을 100으로 나누고 최대값에 곱해요.",
      s=>showParts([bar("최대 "+max(s),max(s),"navy"),heart,bar(s.pc+"% · "+beats(rate(s)),rate(s))]),
      [age,percent],s=>max(s)+" × "+s.pc+" ÷ 100 = 분당 <b>"+beats(rate(s))+"</b>예요.", "최대값은 나이로 어림했어요.",s=>[["최대 추정",beats(max(s)),0],["분당",beats(rate(s)),1]]),
    step("구간 경계","두 비율 사이가 한 구간이에요","예시로 50%, 60%, 70%, 80%에 선을 그어요. 이웃한 두 선을 골라 분당 횟수로 바꿔 볼까요?",
      s=>showParts([0,1].map(i=>bar((50+10*(s.zone+i))+"%",max(s)*(5+s.zone+i)/10,i?"sun":"teal"))),
      [choose("zone","예시 구간","50~60%","60~70%","70~80%")],s=>"최대 추정 "+max(s)+"회에서 분당 "+num1(max(s)*(5+s.zone)/10)+"~"+beats(max(s)*(6+s.zone)/10)+" 사이예요."),
    step("예비 심박","쉴 때의 박자를 빼 봐요","엘리베이터가 출발하는 층이 다르면 올라갈 거리도 달라요. 최대에서 쉬는 심박수를 뺀 차이가 <b>예비 심박수</b>예요.",
      s=>showParts([bar("쉴 때 "+s.rest,s.rest),bar("예비 "+res(s),res(s),"sun"),bar("최대 "+max(s),max(s),"navy")]),
      [slide("rest","쉴 때 분당",50,90,5,"회")],s=>max(s)+" − "+s.rest+" = "+res(s)+"회예요. 같은 최대값이라도 쉬는 박자가 빠르면 차이가 작아요."),
    step("기준 비교","예비에 곱한 뒤 출발점을 더해요","예비 심박수 방법은 쉬는 박자를 0%로 삼아요. 같은 비율을 두 식에 넣어 봐요.",
      s=>showParts([bar("최대 기준",rate(s)),bar("예비 기준",reserve(s),"sun")]),
      [slide("pc","비율",50,100,5,"%")],s=>"최대 기준은 "+beats(rate(s))+", 예비 기준은 "+s.rest+" + "+res(s)+" × "+s.pc+"% = "+beats(reserve(s))+"예요.",
      "100%에서는 두 계산이 같은 최대 추정값에 닿아요."),
    step("느낌 짝짓기","말할 때 숨은 어떨까요?","체육 시간에 대화가 얼마나 이어지는지 관찰해요. 세기와 흔히 나타나는 느낌을 연결해 보세요.",
      s=>showParts([person(zone[s.zone]),heart,clock(.3+s.feel*.3,sense[s.feel])],2-s.zone*.6),
      [choose("zone","세기",...zone),choose("feel","말하기",...sense)],s=>(s.zone===s.feel?"잘 이었어요. ":"다시 짝지어 봐요. ")+["가벼운 몸풀기는 대화가 편해요.","지구력을 기르는 중간 세기에서는 문장이 짧아질 수 있어요.","강한 노력을 짧게 이어 가는 동안에는 몇 마디도 힘들 수 있어요."][s.zone]),
    step("개인차","동갑도 최고 기록은 달라요","나이만 넣는 식은 타고난 차이나 측정한 운동의 종류를 담지 못해요. 가상 기록과 어림값을 견줘요.",
      s=>showParts([bar("어림 "+max(s),max(s)),bar("기록 "+(max(s)+s.diff),max(s)+s.diff,"sun")]),
      [slide("diff","기록과 어림값의 차이",-15,15,5,"회")],s=>s.diff?"기록이 어림값보다 "+Math.abs(s.diff)+"회 "+(s.diff>0?"높아요.":"낮아요."):"이 예에서는 우연히 같아요.",
      "기록은 예시예요. 몸 상태에 이상이 있으면 전문가와 상의해요.")
  ]);
  const volume=slide("vol","분당 산소",2,4,.5," L"), mass=slide("kg","몸무게",50,90,5," kg"),
    relative=s=>s.vol*1000/s.kg, stations=["심장","혈액","근육"];
  const vo=lesson("vo2max","산소를 얼마나 쓰나","들어온 산소 중 얼마를 쓸까요?",SIM,"VO2max 산소 섭취량 mL kg L",
    {vol:3,kg:60,level:2,site:0,guess:1,hill:0,gain:1},[
    step("산소 배달","산소가 릴레이를 해요","첫 주자는 폐예요. 들이마신 산소가 피로 옮겨 가면 심장이 그 피를 밀어 보내요. 근육은 받은 산소로 ATP를 만드는 일을 이어 가요.",
      ()=>showParts([lungs,heart,muscle()],1.5)),
    step("산소의 천장","세기를 높여도 더 못 쓰는 지점","수도꼭지를 끝까지 열어도 물이 나오는 양에는 한계가 있죠. 운동 중 몸이 1분에 쓸 수 있는 산소의 최대량을 <b>VO₂max</b>라고 해요.",
      s=>plot([1,1.5,2,2.5,3,3,3],s.level,Math.min(3,1+s.level*.5)+" L/분",60),
      [slide("level","세기",0,6,1,"단계")],s=>s.level<4?"예시 그래프에서 세기를 올리면 산소 사용량도 늘어요.":"이 예에서는 분당 3 L 부근에서 더 늘지 않아요.",
      "숨을 한 번 들이켠 공기의 부피와 달라요. 실제 검사에서는 이런 평평한 부분이 뚜렷하지 않을 수도 있어요."),
    step("단위 바꾸기","리터를 작은 눈금으로 읽어요","큰 물병 1 L를 1 mL씩 나누면 1,000번 따를 수 있어요. 1분에 쓴 산소도 같은 방법으로 바꿔요.",
      s=>showParts([lungs,bar(s.vol+" L",s.vol*44),bar(num(s.vol*1000)+" mL",s.vol*44,"teal")]),
      [volume],s=>s.vol+" × 1,000 = "+num(s.vol*1000)+" mL예요. 눈금만 바뀌어 두 막대 높이는 같아요."),
    step("몸무게 기준","1 kg당 얼마나 쓸까요?","분당 최대 산소량을 mL로 바꾼 뒤 몸무게로 나눠요. <b>mL/kg/분</b>은 몸무게 1 kg당 1분에 쓰는 양이에요.",
      s=>showParts([person(s.kg+" kg"),bar(num1(relative(s))+" mL/kg/분",relative(s)*2.5)]),
      [volume,mass],s=>num(s.vol*1000)+" ÷ "+s.kg+" = <b>"+num1(relative(s))+" mL/kg/분</b>이에요.",
      "전체 사용량이 같아도 나누는 몸무게가 커지면 kg당 값은 작아져요.",s=>[["전체",s.vol+" L/분",0],["1 kg당",num1(relative(s))+" mL/분",1]]),
    step("막힌 곳","릴레이가 어디서 느려졌나요?","보내는 힘, 실어 나르는 양, 받아 쓰는 능력 중 하나가 부족하다고 가정해요. 단서를 보고 해당하는 곳을 골라요.",
      s=>showParts([heart,pack("혈액","산소","bad"),muscle()].map((v,i)=>i===s.guess?[v[0],"선택 · "+stations[i],v[2]]:v),1.5),
      [choose("site","단서","적게 펌프질","운반체 부족","사용이 더딤"),choose("guess","어디일까요?",...stations)],
      s=>(s.site===s.guess?"맞아요. ":"다시 살펴봐요. ")+["심장은 피를 밀어 보내요.","혈액 속 헤모글로빈이 산소를 운반해요.","근육 속 미토콘드리아가 산소를 써요."][s.site]),
    step("속도의 한계","같은 속도에도 비용이 달라요","달리기 기록과 산소 사용량의 관계를 이용해 최대량을 어림하기도 해요. 같은 속도로 다른 길을 달리면 어떨까요?",
      s=>showParts([person("같은 속도"),bar("산소 필요량",80+s.hill*78,"teal")]),
      [choose("hill","달리는 길","평지","오르막")],s=>s.hill?"오르막에선 몸을 위로도 옮겨야 해 산소가 더 필요해요.":"평지에서도 움직임이 효율적이면 같은 속도에 산소를 덜 써요.",
      "속도만으로 최대량을 확정하기 어려워요. 직접 검사할 때는 들숨과 날숨을 분석해요."),
    step("변화 폭","같은 출발점에서 갈라져요","훈련을 거치며 심장이 한 번에 보내는 피의 양이나 근육이 산소를 쓰는 능력이 달라질 수 있어요.",
      s=>showParts([bar("처음 40",120),bar("나중 "+(42+s.gain*6),126+s.gain*18,"sun")]),
      [choose("gain","가상 기록","가 선수","나 선수")],s=>"kg당 분당 "+(2+s.gain*6)+" mL 늘어난 예예요. 출발값이 같아도 훈련 경험과 타고난 특성에 따라 변화 폭이 달라요.")
  ]);
  const types=["지근","속근"], sports=["장거리 수영","높이뛰기","역도"], fiber=i=>muscle(types[i],i,i?"sun":"bad"),
    adapt=(s,i)=>Math.round(100+(s.mode?35:18)*(1-Math.exp(-i/4)));
  const fibers=lesson("fibers","빠른 근육과 오래 가는 근육","한 근육 안에 서로 다른 실이 있어요.",EX,"지근 속근 근섬유 근력 지구력 노화",
    {kind:0,sport:1,answer:0,force:0,mode:0,round:4,ratio:45,amount:2},[
    step("실 다발","밧줄 속 가닥을 확대해요","밧줄처럼 근육도 긴 가닥이 모여 있어요. 한 가닥인 <b>근섬유</b>에는 오래 버티는 지근과 빨리 줄어드는 속근이 섞여 있어요.",
      ()=>showParts([fiber(0),fiber(1)])),
    step("반복 수축","여러 번 힘을 내면 어떨까요?","같은 동작을 되풀이할 때 피로가 쌓이는 모습을 그렸어요. 막대는 매번 낼 수 있는 힘의 예시예요.",
      s=>plot(seq(10,i=>s.kind?90-i*8:55-i*2),9,"마지막 힘",2,s.kind?"sun":"bad"),
      [choose("kind","섬유",...types)],s=>s.kind?"속근은 빠르게 큰 힘을 내지만 쉽게 지치는 종류도 있어요.":"지근은 산소를 써서 ATP를 꾸준히 만드는 데 유리해요."),
    step("종목 짝짓기","승부가 갈리는 순간을 찾아요","물살을 오래 가르기, 한순간에 뛰어오르기, 무거운 바벨을 번쩍 들기 중 어떤 능력이 중요할까요?",
      s=>showParts([person(sports[s.sport]),fiber(s.answer)]),
      [choose("sport","종목",...sports),choose("answer","특히 유리한 쪽",...types)],s=>(Number(s.sport>0)===s.answer?"잘 골랐어요. ":"다시 골라 봐요. ")+(s.sport?"짧은 순간에 큰 힘을 내야 해요.":"수없이 팔을 저어도 힘이 유지돼야 해요.")),
    step("힘 더하기","큰 힘에는 지원군이 와요","작은 힘으로 충분할 땐 대체로 지근이 먼저 일해요. 더 큰 힘이 필요하면 속근도 함께 일해요. 이를 근섬유의 <b>동원</b>이라고 해요.",
      s=>showParts([fiber(0),muscle(s.force?"속근 합류":"속근 대기",s.force,s.force?"sun":"off")]),
      [choose("force","필요한 힘","작게","크게")],s=>s.force?"먼저 일하던 지근에 속근의 힘이 더해져요.":"작은 힘을 오래 유지할 때 지근이 활약해요."),
    step("적응 그래프","어떤 능력이 달라질까요?","처음 값을 100으로 놓고 훈련이 거듭될 때의 변화를 그렸어요. 근력은 한 번에 내는 힘, 지구력은 오래 이어 가는 능력이에요.",
      s=>plot(seq(11,i=>adapt(s,i)-90),s.round,"지수 "+adapt(s,s.round),4,s.mode?"violet":"teal"),
      [choose("mode","훈련과 관찰 항목","근력","지구력"),slide("round","지난 기간",0,10,1,"주")],
      s=>(s.mode?"산소를 쓰는 능력이 좋아질 수 있어요.":"근섬유가 굵어지고 힘을 모으는 솜씨가 늘 수 있어요.")+" 처음보다 "+(adapt(s,s.round)-100)+"% 늘어난 예예요.",
      "막대 바닥은 지수 90이에요. 두 능력은 재는 방법도 달라서 높이만으로 훈련의 우열을 가릴 수 없어요."),
    step("섞인 비율","같은 종목이라도 구성이 달라요","근섬유의 구성에는 타고난 영향이 있어요. 한 사람 안에서도 자세를 지키는 근육과 빠르게 움직이는 근육의 구성이 다를 수 있어요.",
      s=>showParts([bar("지근 "+s.ratio+"%",2*s.ratio,"bad"),bar("속근 "+(100-s.ratio)+"%",200-2*s.ratio,"sun")]),
      [slide("ratio","가상 근육의 지근 몫",20,80,5,"%")],s=>"100가닥 중 속근이 "+(100-s.ratio)+"가닥이에요. 이 비율 하나로 경기 결과를 예측하기는 어려워요."),
    step("나이와 근육","가닥이 가늘어질 수 있어요","나이가 들며 근육량이 줄어드는 경향이 있어요. 특히 빠르게 힘을 내는 속근이 가늘어질 수 있어요.",
      s=>showParts([person("같은 사람"),["sport1Muscle","근육 다발",{h:40+20*s.amount}]]),
      [choose("amount","다발 굵기 예시","가늘게","중간","굵게")],s=>"굵기가 "+["가는","중간인","굵은"][s.amount]+" 다발이에요. 활동량에 따라서도 근육량이 달라져요.",
      "근육이 뼈와 이어지는 모습은 body 앱에서 더 살펴봐요.")
  ]);
  const curve=[100,74,80,91,100,106,110,107,103,100], phases=["운동 전","운동 직후","회복 중","회복 중","처음 수준","과보상","과보상","과보상","과보상","처음 수준"];
  function fatigue(load,rest,count){
    const v=[0];
    for(let i=0;i<count;i++) v.push(Math.max(0,v.at(-1)+load-rest));
    return v;
  }
  const recovery=lesson("recovery","쉬는 동안 강해져요","다음 차례에 남아 있는 피로를 찾아봐요.",EX,"과보상 수면 회복 피로 적응",
    {moment:1,rest:1,turn:4,sleep:0,load:4,plan:2,order:0,sign:0},[
    step("자극과 쉼","수리할 시간도 필요해요","연습을 마친 악기를 손보듯 몸도 운동 뒤에 쓴 연료를 채우고 근육 단백질을 새로 만들어요. 이런 변화가 쌓여 <b>적응</b>이 일어나요.",
      ()=>showParts([muscle("운동 자극",1),clock(.65,"회복"),muscle("적응",0,"teal")],1.8)),
    step("과보상","처음 높이를 넘는 때가 있어요","운동 전 능력을 100으로 놓았어요. 피로로 낮아졌다가 회복하면서 처음보다 잠시 높아지는 모습을 <b>과보상</b>이라고 해요.",
      s=>plot(curve.map(x=>x-65),s.moment,phases[s.moment]+" "+curve[s.moment],4),
      [slide("moment","지난 시간",0,9,1,"칸")],s=>"지금은 "+phases[s.moment]+"이에요. 처음과의 차이는 "+(curve[s.moment]-100)+"점이에요.",
      "막대 바닥은 65점이에요. 실제 능력마다 회복 속도가 다르고 이런 봉우리가 뚜렷하지 않을 수도 있어요."),
    step("남은 피로","다음 차례로 피로가 넘어가요","한 차례 운동에 피로 3점을 더해요. 쉼으로 덜어 내고 남은 점수를 다음 차례에 넘겨요. 0점 아래로는 내려가지 않아요.",
      s=>plot(fatigue(3,s.rest,8),s.turn,"피로 "+fatigue(3,s.rest,8)[s.turn]+"점",7,"bad"),
      [slide("rest","매번 덜어 낼 점수",0,4,1,"점"),slide("turn","반복 횟수",1,8,1,"회")],
      s=>s.turn+"회 뒤 "+fatigue(3,s.rest,8)[s.turn]+"점이 남아요. "+(s.rest<3?"매번 남는 피로가 쌓여요.":"이 모형에서는 다음 차례까지 피로가 남지 않아요.")),
    step("잠의 역할","잠든 동안에도 몸은 일해요","운동에는 근육도, 동작을 기억하는 뇌도 필요해요. <b>수면</b>은 몸의 회복과 새로 배운 동작을 기억하는 일을 도와요.",
      s=>showParts([clock(.75,"잠든 동안"),s.sleep?person("동작 기억"):muscle("근육 회복")],2),
      [choose("sleep","살펴볼 변화","근육","기억")],s=>s.sleep?"어제 연습한 공 던지기처럼 동작의 순서를 기억하는 데 도움이 돼요.":"잠은 운동 뒤 근육 단백질을 만들고 조직을 손보는 과정을 도와요."),
    step("균형 짜기","여섯 차례의 훈련을 설계해요","가상 팀의 훈련량과 쉼을 정해요. 한 차례에 더하고 빼는 점수를 조절해 마지막에 피로가 남지 않는 조합을 찾아보세요.",
      s=>plot(fatigue(s.load,s.plan,6),6,"남은 피로 "+fatigue(s.load,s.plan,6)[6],6,"violet"),
      [slide("load","훈련으로 더하기",1,5,1,"점"),slide("plan","쉼으로 빼기",0,5,1,"점")],
      s=>s.load>s.plan?"매번 "+(s.load-s.plan)+"점씩 쌓여요. 두 값을 더 가깝게 해 볼까요?":"피로가 남지 않는 조합이에요. 이 점수로 실제 훈련 효과를 알 수는 없어요.",
      "점수는 원리를 보여 주는 예시예요. 개인별 훈련량이나 쉬는 시간을 정하는 기준으로 쓰지 않아요."),
    step("순서 바꾸기","합계가 같아도 중간이 달라요","운동 두 번과 쉼 두 번을 배치해요. 운동은 3점을 더하고 쉼은 3점을 덜어요. 도중에 가장 높았던 피로를 비교해요.",
      s=>plot(s.order?[0,3,0,3,0]:[0,3,6,3,0],s.order?1:2,s.order?"최고 3점":"최고 6점",30,"bad"),
      [choose("order","순서","운동 두 번 뒤 쉼 두 번","운동과 쉼 번갈아")],s=>"끝은 0점이지만 "+(s.order?"사이에 쉬어 최고 3점이에요.":"운동을 몰아서 중간에 6점까지 올라요.")),
    step("몸의 신호","점수에 담기지 않는 것도 있어요","가상 팀의 기록지에 두 줄이 더 적혔어요. 피로 점수가 같아도 몸이 보내는 신호는 다를 수 있어요.",
      s=>showParts([person("선수"),clock(s.sign?.95:.3,s.sign?"이어지는 통증":"줄어든 피로")]),
      [choose("sign","기록 읽기","피로가 줄었어요","통증이 오래가요")],s=>s.sign?"모형의 점수가 낮아도 통증의 원인은 알 수 없어요.":"피로가 줄었다는 관찰만으로 모든 능력이 처음보다 좋아졌다고 할 수 없어요.",
      "이상하게 아프거나 증상이 오래 낫지 않으면 전문가와 상의해요.")
  ]);
  return [atp,energy,hr,vo,fibers,recovery];
})();
