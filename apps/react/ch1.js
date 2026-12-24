"use strict";

// 알갱이는 한 접시에 최대 열두 묶음으로 나누어 놓아요.
SIZE.react1Dish=[132,112,60];
ART.react1Dish=(w,d,h,o)=>{
  const m=mat(o,"acc"), a=w/2,b=d/2;
  let svg="";
  if(o.scale){
    svg=cube(a-45,b-36,0,90,72,32,MAT.navy)+onF(a-35,7,70,19,b+36,"#d2f5e2")
      +word(o.scale,"F",a,b+36,16,14,"#153340")+cyl(a,b,32,20,9,MAT.steel);
  }
  const z=o.scale?41:0;
  svg+=cyl(a,b,z,49,9,MAT.steel)+disc(a,b,z+10,44,MAT.white[0]);
  if(o.food){
    for(let i=0;i<o.n;i++){
      const t=11+i*(o.food===3?13:6);
      svg+=cube(a-26,b-22,t,52,44,5,o.food===2?MAT.bad:MAT.card);
      if(o.food===3)svg+=cube(a-28,b-23,t+5,56,46,3,MAT.bad)+cube(a-26,b-22,t+8,52,44,5,MAT.card);
    }
  }else if(o.group){
    o.group.forEach((pair,i)=>{
      const u=a+(i-(o.group.length-1)/2)*20;
      svg+=cyl(u,2*a-u-10,z+11,13,14,MAT[pair[0]])+word(pair[1],"S",u,2*a-u-10,z+26,14,"#182336");
    });
  }else{
    for(let i=0;i<o.n;i++){
      const u=a+(i%4-1.5)*16,v=b+(Math.floor(i/4)-1)*17;
      svg+=cyl(u,v,z+11,7,10,m)+disc(u-2,v,z+22,3,"white",NOL);
    }
  }
  if(o.level>0)svg+=cube(a-52,b+29,0,16,16,o.level,m);
  return svg;
};
SIZE.react1Therm=[60,60,182];
ART.react1Therm=(w,d,h,o)=>{
  const t=30+o.temp*3;
  return cyl(30,30,0,24,9,MAT.navy)+cyl(30,30,10,10,162,MAT.white)
    +cyl(37,37,18,5,t,MAT.bad)+cyl(37,37,12,12,17,MAT.bad)
    +seq(13,i=>line([[40,29,48+i*9],[46+i%2*5,29,48+i*9]],"#34455b",2)).join("");
};

const [STOICH,LIMIT,YIELD,TYPES,HEATR]=(()=>{
  const fmt=x=>String(Math.round(x*100)/100);
  const slide=(name,min,max,unit="",inc=1)=>(v,key)=>range(name,key,v,min,max,inc,v+unit,min+unit,max+unit);
  const pick=(name,...opts)=>v=>picks(name,"v",opts,v);
  const test=(v,k)=>v===k?"맞아요! ":"다시 살펴봐요. ";
  // 같은 계산으로 풀이, 화면 수치와 그림을 함께 정해요.
  function step(n,h,b,start,input,model,r,key="v"){
    const read=S=>model(S[key]);
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,start,legend:SIM,
      c:S=>ctl(input(S[key],key))+"<p>"+read(S).answer+"</p>",
      hud:S=>read(S).hud,scene:S=>read(S).scene};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:SIM,steps,acts:{},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),
      init:()=>({step:0,v:steps[0].start}),enter:S=>{S.v=steps[S.step].start},
      hud:S=>steps[S.step].hud(S)};
  }
  const colors=["acc","sun","violet","teal"];
  function result(answer,rows,scene){
    return {answer,hud:rows.map(([label,value],i)=>[label,value,+(i===rows.length-1)]),scene};
  }
  function plates(answer,names,values,unit,max,mode="",extra){
    const B=values.map((v,i)=>{
      const x=(i-(values.length-1)/2)*125;
      const level=mode?0:145*v/max;
      return part("react1Dish","dish"+i,x,-x,{m:colors[i],level,n:mode==="food"?v:Math.ceil(12*v/max),
        food:mode==="food"?i+1:0,scale:mode==="scale"?v+" g":"",h:Math.max(55,level+12,mode?100:0)});
    });
    const L=B.map((b,i)=>under(b,names[i],{dy:78}));
    return result(answer,extra||names.map((n,i)=>[n,fmt(values[i])+unit]),{B,L,V:[[0,0,180],[0,0,-90]]});
  }
  function columns(answer,names,values,unit,max,extra){
    const B=values.map((v,i)=>{
      const x=(i-(values.length-1)/2)*120;
      return part("bar","col"+i,x,-x,{w:74,d:74,h:Math.max(2,190*v/max),m:v?colors[i]:"steel",grow:1});
    });
    return result(answer,extra||names.map((n,i)=>[n,fmt(values[i])+unit]),{B,L:B.map((b,i)=>under(b,names[i])),V:[[0,0,225]]});
  }
  const mol=" mol",g=" g",water=["수소","산소","물"];
  const add=[
    step("식 전체","앞의 수는 어디까지 곱할까요?","상자 하나에 H 두 개와 O 한 개가 들어 있어요. 물 앞의 <b>계수</b>만 바꾸며 두 원자를 세어 봐요.",2,slide("물 분자",1,6,"개"),v=>
      plates(`H는 ${v} × 2 = ${2*v}개, O는 ${v} × 1 = ${v}개예요. 아래 작은 2는 H에만 붙어요.`,["H 원자","O 원자"],[2*v,v],"개",12)),
    step("닫힌 저울","물이 되면 더 무거워질까요?","뚜껑을 닫고 기체까지 함께 달아요. 2H₂ + O₂ → 2H₂O 한 묶음에서 수소 4 g과 산소 32 g이 만나요.",2,slide("반응 묶음",1,4,"개"),v=>
      plates(`${4*v} + ${32*v} = ${36*v} g이에요. 원자의 종류와 수가 같아서 전체 질량이 그대로예요.`,["반응 전","반응 후"],[4*v+32*v,36*v],g,144,"scale"),
      "열린 그릇에서는 기체가 빠져나가 저울 눈금이 내려갈 수 있어요.","massSets"),
    step("나뭇가지","산소가 갈라지는 길을 따라가요","나뭇가지의 셀룰로스를 한 단위로 줄여 봐요. C₆H₁₀O₅ + □O₂ → 6CO₂ + 5H₂O에서 탄소와 수소를 먼저 맞췄어요.",4,slide("산소 계수",3,8),v=>
      columns(`오른쪽 O는 12 + 5 = 17개예요. 왼쪽은 5 + 2 × ${v} = ${5+2*v}개라서 ${v===6?"딱 맞아요.":v<6?"부족해요.":"넘쳐요."}`,["왼쪽 O","오른쪽 O"],[5+2*v,17],"개",22),null,"oxygen")
  ];
  more(KEEP["balance"],{init:{v:2,massSets:2,oxygen:4},goals:[["질량 보존",1],["복잡한 식 맞추기",2]],steps:add});
  const stoich=lesson("stoich","식으로 양 맞히기","반응식 한 줄로 재료와 결과를 저울에 올려 봐요.","몰비 질량 부피 계수",[
    step("몰 비","한 묶음씩 늘려 봐요","조리법을 두 배로 늘리듯 계수를 함께 늘려요. 2H₂ + O₂ → 2H₂O에서 <b>몰 비</b>는 2 대 1 대 2예요.",2,slide("산소",1,6,mol),v=>
      plates(`산소 ${v} mol에 수소 ${2*v} mol이 필요해요. 다 반응하면 물 ${2*v} mol이 생겨요.`,water,[2*v,v,2*v],mol,12),"몰과 원자량의 기초는 chem 앱의 몰 레슨에서 이어서 볼 수 있어요."),
    step("그램으로","탄소가 타면 몇 g이 될까요?","C + O₂ → CO₂에서 탄소와 이산화탄소의 몰 비는 1 대 1이에요. 산소는 충분해요.",24,slide("탄소",12,60,g,12),v=>
      plates(`${v} ÷ 12 = ${v/12} mol이에요. CO₂도 ${v/12} mol이니 44를 곱하면 ${44*v/12} g이에요.`,["탄소","쓴 산소","CO₂"],[v,32*v/12,44*v/12],g,220,"scale"),"여기서는 1 mol의 질량을 H 1 g, C 12 g, N 14 g, O 16 g으로 어림해요."),
    step("조리법","햄 한 장에 빵 두 장이에요","빵 두 장과 햄 한 장을 포개면 샌드위치 하나예요. 재료의 장수와 무게 중 어느 쪽이 조리법에 적혀 있나요?",3,slide("완성할 개수",1,5,"개"),v=>
      plates(`빵 ${2*v}장과 햄 ${v}장이 필요해요. 빵 한 장과 햄 한 장의 무게는 달라도 돼요.`,["빵","햄","완성"],[2*v,v,v],"",10,"food")),
    step("거꾸로","목표에서 출발해 봐요","N₂ + 3H₂ → 2NH₃에서 암모니아 34 g은 2 mol이에요. 목표량을 만들 최소 수소량을 찾아요.",68,slide("암모니아",34,170,g,34),v=>{
      const a=v/17,b=a*3/2;
      return columns(`NH₃ ${a} mol에 3/2를 곱하면 H₂ ${b} mol이에요. 1 mol에 2 g이니 ${2*b} g이 필요해요.`,["목표 NH₃","필요 H₂"],[a,b],mol,15);
    }),
    step("기체 부피","부피도 계수를 따라갈까요?","같은 온도와 압력에서 이상 기체의 부피는 몰 수에 비례해요. N₂ + 3H₂ → 2NH₃가 끝까지 간다고 봐요.",3,slide("질소",1,6," L"),v=>
      plates(`수소 ${3*v} L가 필요해요. 기체 총부피는 ${4*v} L에서 ${2*v} L로 줄어요.`,["질소","수소","암모니아"],[v,v*3,v*2]," L",18),"액체 물의 부피에는 기체의 부피 비를 쓸 수 없어요."),
    step("계산 순서","그램과 그램 사이에 몰을 넣어요","2H₂ + O₂ → 2H₂O에서 산소의 질량으로 물의 질량을 구해요. 수소는 넉넉해요.",64,slide("산소",32,160,g,32),v=>{
      const a=v/32;
      return columns(`${v} g을 32로 나눠요. 산소 ${a} mol을 물 ${2*a} mol로 바꾼 뒤 18을 곱해요.`,["산소","물"],[a,2*a],mol,10,[["산소",a+mol],["물",2*a+mol],["물 질량",36*a+g]]);
    }),
    step("함정 찾기","계수를 g에 바로 곱해도 될까요?","2H₂ + O₂ → 2H₂O에서 수소 4 g이 다 반응해요. 산소까지 합쳐 물이 얼마나 될지 골라요.",0,pick("물의 질량","4 g","8 g","36 g"),v=>
      columns(test(v,2)+"수소와 물은 각각 2 mol이에요. 물에는 산소 32 g도 들어 있어요.",["내 예상","실제 계산"],[[4,8,36][v],36],g,36))
  ]);

  function left(h,o,text){
    const w=Math.min(h,2*o);
    return plates(text,["남은 H₂","남은 O₂","생긴 물"],[h-w,o-w/2,w],mol,12);
  }
  function graph(v){
    const B=seq(13,i=>part("bar","point"+i,(i-6)*24,(6-i)*24,{w:21,d:21,h:Math.max(2,Math.min(i,6)*26),m:i===v?"sun":i<v?"acc":"steel"}));
    return result(`수소 ${v} mol에서 물은 ${Math.min(v,6)} mol이에요. ${v<6?"아직 산소가 남아요.":"산소를 다 써서 여기서부터 높이가 같아요."}`,[["수소",v+mol],["남은 수소",Math.max(0,v-6)+mol],["물",Math.min(v,6)+mol]],{B,L:[0,6,12].map(i=>under(B[i],"H₂ "+i+" mol",{dy:42}))});
  }
  const limit=lesson("limiting","먼저 떨어지는 쪽","어느 재료를 더 가져와야 할까요?","한계 반응물 과량 남는 양",[
    step("빵과 햄","햄이 남아도 못 만들어요","빵 두 장에 햄 한 장을 써요. 햄 네 장을 준비했어요. 빵이 몇 장일 때 마지막 햄을 쓸까요?",4,slide("빵",2,10,"장",2),v=>{
      const n=Math.min(v/2,4);
      return plates(`${n}개를 만들고 빵 ${v-2*n}장과 햄 ${4-n}장이 남아요. 재료별로 만들 수 있는 수 중 작은 쪽을 따라가요.`,["남은 빵","남은 햄","완성"],[v-2*n,4-n,n],"",10,"food");
    }),
    step("먼저 바닥","몰 수가 적으면 먼저 닳을까요?","2H₂ + O₂ → 2H₂O에서 수소 6 mol과 산소 4 mol을 넣어요. 물의 양을 정하는 <b>한계 반응물</b>을 골라요.",1,pick("먼저 떨어지는 쪽","수소","산소","동시에"),v=>
      left(6,4,test(v,0)+"수소는 6 ÷ 2 = 3묶음, 산소는 4 ÷ 1 = 4묶음이에요. 수소가 먼저 떨어져요.")),
    step("남은 양","쓴 만큼만 빼요","수소 8 mol을 준비했어요. 물 2 mol을 만들 때마다 수소 2 mol과 산소 1 mol을 써요.",2,slide("산소",0,8,mol),v=>{
      const used=Math.min(v,4);
      return left(8,v,`수소는 8 − ${2*used} = ${8-2*used} mol, 산소는 ${v} − ${used} = ${v-used} mol 남아요.`);
    }),
    step("꺾이는 곳","막대 끝을 따라가 보세요","산소를 3 mol로 고정해요. 오른쪽으로 갈수록 수소가 1 mol씩 늘어요. 노란 막대의 높이가 지금 생기는 물의 양이에요.",4,slide("수소",0,12,mol),graph),
    step("더 넣으면","남는 쪽만 늘려 봐요","수소 4 mol에 산소를 2 mol부터 넣어요. 산소를 두 배로 늘리면 물도 두 배가 될까요?",3,slide("산소",2,10,mol),v=>
      left(4,v,`물은 4 mol 그대로예요. 산소 ${v-2} mol이 남아요. ${v===2?"더 만들려면 둘 다 필요해요.":"남은 산소를 쓰려면 수소가 더 필요해요."}`)),
    step("재료비","여유분은 어느 쪽에 둘까요?","물 4 mol을 만들고 한 재료만 1 mol 더 사요. 예시 가격은 1 mol에 수소 900원, 산소 100원이에요.",0,pick("여유분","수소","산소"),v=>
      plates(`비용은 ${5-v} × 900 + ${2+v} × 100 = ${num(3800+(v?100:900))}원이에요. 산소를 더 사면 800원을 아껴요.`,["수소 구입량","산소 구입량"],[5-v,2+v],mol,6),"남은 재료를 처리하는 비용도 따져야 해요."),
    step("딱 맞게","남김없이 암모니아를 만들어요","N₂ + 3H₂ → 2NH₃예요. 남는 재료 없이 끝까지 반응한다고 보고 수소도 맞춰 넣어요.",2,slide("질소",1,4,mol),v=>
      plates(`질소 ${v} mol에 수소 ${v} × 3 = ${3*v} mol을 넣어요. 암모니아는 ${2*v} mol까지 생겨요.`,["질소","수소","암모니아"],[v,v*3,v*2],mol,12))
  ]);
  limit.steps[5].legend=EX;
  const yieldLesson=lesson("yield","생각보다 적게 나와요","계산한 양과 손에 들어온 양을 비교해요.","이론 수득량 수득률 부반응 원자 경제성",[
    step("예상과 실제","저울에 덜 올라왔어요","쿠키 열 개 분량을 반죽해도 몇 개는 팬에 붙어요. 수소 4 g과 산소 32 g으로 얻을 수 있는 물의 <b>이론 수득량</b>은 36 g이에요.",27,slide("모은 물",0,36,g,3),v=>
      plates(`모은 물이 ${v} g이니 계산보다 ${36-v} g 적어요. 차이만으로는 원인을 알 수 없어요.`,["이론","실제"],[36,v],g,36,"scale")),
    step("수득률","백 칸 중 몇 칸을 채웠나요?","실제로 모은 양을 이론값으로 나누고 100을 곱한 값이 <b>수득률</b>(%)이에요. 같은 물질끼리 비교해요.",18,slide("모은 물",0,36,g,3),v=>
      columns(`${v} ÷ 36 × 100 = ${num1(v/36*100)}%예요. 분모는 얻을 수 있는 최대량이에요.`,["이론","실제"],[36,v],g,36,[["이론","36 g"],["수득률",num1(v/36*100)+"%"]])),
    step("새는 곳","어느 구간에서 줄었나요?","이론값은 물 36 g, 병에 담긴 양은 27 g이에요. 중간에 생긴 물을 재 보니 36 g이었어요.",0,pick("잃은 구간","반응할 때","옮길 때"),v=>{
      const out=plates(test(v,1)+"반응 직후에는 36 g이 있었어요. 병으로 옮기면서 9 g을 놓쳤어요.",["반응 직후","병에 담긴 물","못 모은 물"],[36,27,9],g,36);
      out.scene.B[v].m="bad";return out;
    }),
    step("회수하기","그릇에 붙은 물도 세어 봐요","이론값 36 g 가운데 물 30 g이 생겼어요. 그릇에 붙은 양을 줄여 모을 수 있는 한계를 찾아봐요.",4,slide("그릇에 남은 물",0,10,g),v=>
      plates(`병에는 ${30-v} g이 들어가요. 한 방울도 놓치지 않아도 수득률은 ${num1(30/36*100)}%까지예요.`,["생긴 물","그릇","병"],[30,v,30-v],g,36)),
    step("다른 길","원료가 다른 물질로도 가요","탄소 10 mol 중 일부가 CO₂ 대신 일산화탄소(CO)가 되는 <b>부반응</b>을 생각해요. 탄소는 전부 반응해요.",2,slide("CO로 간 탄소",0,10,mol),v=>
      plates(`CO와 CO₂에는 탄소가 하나씩 있어요. CO₂는 ${10-v} mol이라 다 모아도 수득률은 ${100-10*v}%예요.`,["탄소","CO","CO₂"],[10,v,10-v],mol,10)),
    step("두 번 거치면","두 비율은 곱해요","이론값 100 g 중 80%가 생겨요. 그중 일부만 병에 담아요. 두 번째 비율의 기준은 80 g이에요.",90,slide("모으는 비율",0,100,"%",5),v=>
      columns(`0.8 × ${v/100} = ${fmt(.008*v)}예요. 전체 수득률은 ${fmt(.8*v)}%예요.`,["이론","생긴 양","모은 양"],[100,80,.8*v],g,100),"큰 공장에서 수득률을 높이는 방법은 chemplant 앱에서 이어서 배워요."),
    step("원자의 행선지","목표물에 얼마나 담길까요?","반응식에서 재료 질량 중 목표물에 들어가는 비율을 <b>원자 경제성</b>이라고 해요. CaCO₃ → CaO + CO₂에서 목표를 바꿔요.",0,pick("목표물","CaO","CO₂"),v=>
      plates(`탄산 칼슘 100 g에서 목표물은 ${v?44:56} g이에요. 수득률이 100%여도 원자 경제성은 ${v?44:56}%예요.`,["원료","목표물","다른 생성물"],[100,v?44:56,v?56:44],g,100),"2H₂ + O₂ → 2H₂O에서는 원자가 전부 물로 가서 원자 경제성이 100%예요.")
  ]);

  const shapes=["합성","분해","단일 치환","복분해"];
  const patterns=[[["A","B"],["AB"]],[["AB"],["A","B"]],[["A","BC"],["AC","B"]],[["AB","CD"],["AD","CB"]]];
  function pairs(i,v,answer){
    const list=patterns[i][v];
    const B=list.map((s,j)=>{
      const x=(j-(list.length-1)/2)*144;
      return part("react1Dish","pair"+j,x,-x,{group:[...s].map(c=>[colors["ABCD".indexOf(c)],c])});
    });
    return result(answer,[["모양",shapes[i]],[v?"반응 후":"반응 전",list.join(" + ")]],{B,L:B.map((b,j)=>under(b,list[j])),V:[[-146,146,100],[146,-146,0]]});
  }
  const before=pick("짝을 따라가요","반응 전","반응 후");
  const types=lesson("rxtypes","반응의 네 가지 모양","물질이 모이고 갈라지는 모양을 읽어요.","합성 분해 단일 치환 복분해 침전 연소",[
    step("합쳐지기","두 팀이 한 팀이 돼요","두 종류 이상의 재료에서 한 종류가 생기면 <b>합성</b>이에요. 접시 하나가 물질 한 종류예요. 글자는 짝만 보여 줘요.",0,before,v=>
      pairs(0,v,v?"물 분자가 둘이어도 종류는 물 하나예요.":"2H₂ + O₂ → 2H₂O에서 출발하는 기체는 두 종류예요.")),
    step("쪼개지기","한 종류에서 갈라져 나와요","한 물질이 둘 이상으로 갈라지는 반응은 <b>분해</b>예요. 물을 전기로 분해하는 식은 2H₂O → 2H₂ + O₂예요.",1,before,v=>
      pairs(1,v,v?"수소와 산소라는 두 종류의 기체가 생겨요.":"출발할 때 물에는 수소와 산소 원자가 함께 있어요.")),
    step("자리 바꾸기","혼자 있던 철이 들어가요","Fe + CuSO₄ → FeSO₄ + Cu에서 철이 구리 자리를 차지해요. 이렇게 한쪽이 자리를 대신하는 걸 <b>단일 치환</b>이라고 해요.",0,before,v=>
      pairs(2,v,v?"철(A)이 황산 이온(C)과 짝을 이루고 구리(B)가 나와요.":"철(A)은 따로 있고 구리(B)는 황산 이온(C)과 한 화합물에 있어요."),"물속에서 흩어진 이온도 화학식에서 어떤 짝으로 적는지 보여 줘요."),
    step("맞바꾸기","두 쌍이 짝을 바꿔요","두 화합물이 서로 짝을 바꾸면 <b>복분해</b>예요. CaCl₂ + Na₂CO₃ → CaCO₃ + 2NaCl에서 짝을 찾아봐요.",0,before,v=>
      pairs(3,v,v?"칼슘(A)과 탄산 이온(D)이 만나 흰 고체가 돼요.":"첫 짝은 칼슘(A)과 염화 이온(B), 다음 짝은 나트륨(C)과 탄산 이온(D)이에요.")),
    step("모양 찾기","철과 산소의 반응을 골라요","4Fe + 3O₂ → 2Fe₂O₃예요. 보기마다 반응 뒤의 짝이 보여요. 생성물의 종류를 세어 봐요.",1,pick("어떤 모양일까요?",...shapes),v=>
      pairs(v,1,test(v,0)+"출발은 두 종류이고 결과는 산화 철 한 종류라서 합성이에요.")),
    step("가라앉는 짝","흰 가루를 만들 짝은 누구죠?","물에 잘 녹지 않아 생기는 고체가 <b>침전</b>이에요. 아래에서 탄산 이온과 만나 침전을 만들 이온을 골라요.",0,v=>
      table(["탄산염","Na₂CO₃","CaCO₃"],[["물에","잘 녹음","거의 안 녹음"]])+pick("양이온","Na⁺","Ca²⁺")(v),v=>{
        const out=plates(test(v,1)+"칼슘 이온과 탄산 이온이 충분하면 탄산 칼슘이 가라앉아요.",["물속","바닥"],[1-v,v],"",1,"",[["선택",v?"Ca²⁺":"Na⁺"],["침전",v?"CaCO₃":"없음"]]);
        out.scene.B[0].z=65;out.scene.B[1].m="white";return out;
      }),
    step("연소","모양이 달라도 타는 반응이에요","산소와 빠르게 반응하며 열과 흔히 빛을 내는 일을 <b>연소</b>라고 해요. 생성물 종류만으로 붙인 이름이 아니에요.",0,pick("완전히 타는 물질","탄소","메테인"),v=>
      plates(v?"CH₄ + 2O₂ → CO₂ + 2H₂O는 생성물이 두 종류라 합성으로 볼 수 없어요.":"C + O₂ → CO₂는 한 종류로 모이니 합성이면서 연소예요.",["CO₂","물"],[1,2*v],mol,2),"각 연료 1 mol이 완전히 탈 때의 양이에요.")
  ]);
  function hill(v){
    const f=i=>40+60*(v?i:1-i)+110*Math.sin(Math.PI*i);
    const B=seq(15,i=>part("bar","path"+i,(i-7)*21,(7-i)*21,{w:20,d:20,h:f(i/14),m:i===(v?8:6)?"sun":i===14?"violet":"acc"}));
    return result(v?"끝이 더 높아 그 차이만큼 밖에서 열을 받아요.":"처음에 언덕을 넘어도 끝이 낮아 전체로는 열을 내요.",[["처음과 끝",v?"상승":"하강"],["ΔH",v?"양수":"음수"]],{B,L:[above(B[0],"출발"),above(B[v?8:6],"언덕"),above(B[14],"도착")]});
  }
  const direction=pick("반응 방향","물 생성","물 분해");
  const heat=lesson("heatflow","열이 나는 반응과 식는 반응","반응하는 물질과 주변 사이에서 열을 따라가요.","발열 흡열 엔탈피 결합 에너지 열량",[
    step("열의 방향","손이 따뜻하면 열은 어디서 왔죠?","손난로처럼 주변에 열을 주면 <b>발열</b>, 주변에서 열을 받으면 <b>흡열</b>이에요. 압력이 일정할 때 반응하는 쪽에서 봐요.",0,pick("주변의 변화","따뜻해져요","차가워져요"),v=>{
      const a=part("react1Dish","sample",-135,0,{n:8,m:v?"teal":"bad"}),b=part("react1Therm","therm",135,0,{temp:v?12:32});
      return result(v?"주변에서 열이 들어오니 반응의 ΔH는 양수예요.":"열이 빠져나가 반응의 ΔH는 음수예요.",[["열의 이동",v?"주변 → 물질":"물질 → 주변"],["반응",v?"흡열":"발열"]],{B:[a,b],W:[link(a,b,{back:v,flow:go2()})],L:[under(a,"반응 물질"),under(b,"주변")]});
    }),
    step("에너지 언덕","출발과 도착의 높이를 봐요","고갯길을 넘을 때처럼 중간에 에너지가 더 필요해요. 모형에서 세로는 에너지, 가로는 반응이 진행되는 순서예요.",0,pick("에너지 모형","발열","흡열"),hill),
    step("열의 양","물이 두 배 생기면 열도 두 배예요","25 °C 표준 상태에서 기체 수소와 산소로 액체 물 1 mol을 만들 때 약 285.8 kJ가 나와요.",2,slide("생긴 물",1,6,mol),v=>
      columns(`285.8 × ${v} = ${fmt(285.8*v)} kJ가 나와요. 반응의 ΔH는 −${fmt(285.8*v)} kJ예요.`,["1 mol일 때","지금 나온 열"],[285.8,285.8*v]," kJ",1715)),
    step("냉찜질 팩","차가운 팩이 열을 가져가요","즉석 냉찜질 팩 중에는 요소가 물에 녹으며 열을 받는 것이 있어요. 얼음이 녹을 때처럼 주변의 열이 줄어요.",0,pick("팩을 누르면","녹기 전","녹는 중"),v=>{
      const a=part("pack","pack",-120,0,{w:110,d:80,h:48,m:v?"teal":"steel"}),b=part("react1Therm","therm",120,0,{temp:v?13:24});
      return result(v?"팩으로 열이 들어가서 닿은 곳이 식어요.":"아직 물과 요소가 나뉘어 있어요.",[["팩",v?"열을 흡수해요":"누르기 전"]],{B:[a,b],L:[under(a,"냉찜질 팩"),under(b,"닿은 곳")],W:v?[link(a,b,{back:1,flow:go2()})]:[]});
    },"이 예는 물질이 녹을 때의 열 변화예요. 새 물질이 생기지 않아도 열을 주고받아요."),
    step("결합의 합","끊는 데 쓰고 만들 때 받아요","2H₂ + O₂ → 2H₂O(기체)예요. 결합 1 mol당 평균값을 H–H 436, O=O 498, O–H 463 kJ로 어림해요.",1,slide("반응 묶음",1,3,"개"),v=>{
      const a=(2*436+498)*v,b=4*463*v;
      return columns(`끊는 데 (2 × 436 + 498) × ${v}, 만들 때 4 × 463 × ${v}예요. 차이는 ${a-b} kJ예요.`,["쓴 에너지","나온 에너지"],[a,b]," kJ",5600);
    },"수증기가 액체로 바뀔 때도 열이 나와요. 액체 물의 값과 구별해요."),
    step("온도계","같은 열로 물을 얼마나 데울까요?","반응에서 나온 4,200 J가 전부 물에 전달돼요. 물 1 g을 1 °C 높이는 데 약 4.2 J가 필요해요. 시작은 20 °C예요.",100,slide("물의 질량",50,250,g,50),v=>{
      const t=4200/(4.2*v);
      const a=part("react1Therm","start",-85,85,{temp:20}),b=part("react1Therm","therm",85,-85,{temp:20+t});
      return result(`4,200 ÷ (${v} × 4.2) = ${num1(t)} °C만큼 올라요. 물이 많을수록 온도 변화가 작아요.`,[["물",v+g],["최종 온도",num1(20+t)+" °C"]],{B:[a,b],L:[under(a,"처음"),under(b,"나중")]});
    }),
    step("되돌리기","반대로 가면 부호가 바뀌어요","25 °C 표준 상태에서 액체 물 2 mol과 기체 수소 2 mol, 산소 1 mol 사이의 변화를 살펴봐요.",0,direction,v=>
      columns(v?"물 2 mol을 분해하려면 에너지 571.6 kJ가 필요해요.":"생성할 때는 285.8 × 2 = 571.6 kJ가 나와요.",["출발","도착"],v?[0,571.6]:[571.6,0]," kJ",600,[["반응",v?"분해":"생성"],["ΔH",(v?"+":"−")+"571.6 kJ"]]),"막대는 액체 물 쪽을 0으로 둔 상대적인 높이예요.")
  ]);
  for(const i of [0,1,3])heat.steps[i].legend=EX;
  return [stoich,limit,yieldLesson,types,heat];
})();
