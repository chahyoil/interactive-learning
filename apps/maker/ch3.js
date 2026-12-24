"use strict";

// 앞면을 잘라 본 틀. 금형은 가운데에서 양쪽으로, 모래 틀은 아래에서 위로 채워요.
SIZE.maker3Mold=[300,90,174];
ART.maker3Mold=(w,d,h,o)=>{
  const {sand,fill=1,open=0,lift=0,depth=46,feed,air}=o;
  const m=sand?MAT.card:MAT.steel, resin=o.cold?MAT.acc:MAT.sun;
  if(o.tank) h-=108;
  const top=48+depth, gate=sand?62:150;
  let a=cube(0,0,0,w,d,top,m)+cube(0,0,top+open,w,d,h-top-open,m);
  if(sand){
    for(let i=0;i<94;i++) a+=onF(4+i*71%290,4+i*43%164,3,2,d,MAT.card[2]);
  }
  const slot=(x,z,b,t,c)=>onF(x,z,b,t,d,c);
  a+=slot(35,48,230,depth,MAT.navy[2]);
  if(!open){
    a+=slot(gate-10,top,20,h-top,fill?resin[1]:MAT.navy[2])+disc(gate,d-12,h,10,MAT.navy[2]);
    if(sand&&feed) a+=slot(208,top,36,h-top,MAT.sun[1])+disc(226,d-18,h,15,MAT.sun[0]);
    if(air) a+=slot(253,top,5,h-top,MAT.navy[1]);
  }
  if(fill){
    if(sand) a+=slot(52,48,20,depth,resin[1])+slot(35,48,230,depth*fill,resin[1]);
    else if(lift) a+=cube(35,0,48+lift,230,d,depth,resin);
    else a+=slot(150-115*fill,48,230*fill,depth,resin[1]);
  }
  if(o.voided) a+=pg([[195,d,72],[205,d,79],[212,d,75],[233,d,83],[227,d,67],[211,d,62]],MAT.navy[2]);
  if(o.bubbles) for(const [x,z,r] of [[242,80,8],[222,69,5],[251,63,4]])
    a+=pg(seq(24,i=>[x+r*Math.cos(i*Math.PI/12),d,z+r*Math.sin(i*Math.PI/12)]),MAT.navy[1]);
  if(o.water) for(const z of o.water) for(const x of [55,115,185,245])
    a+=pg(seq(24,i=>[x+10*Math.cos(i*Math.PI/12),d,z+10*Math.sin(i*Math.PI/12)]),"#48c4ee");
  if(lift) for(const x of [77,213]) a+=slot(x,0,10,48+lift,MAT.steel[2]);
  if(o.flash) a+=slot(0,top-4,w,5,MAT.sun[1]);
  if(o.tank){
    const z=h;
    a+=cube(110,10,z,80,80,108,MAT.navy)+slot(122,z,56,98,MAT.steel[1]);
    if(o.grain) for(let i=0;i<12;i++) a+=cyl(132+i%3*18,d,z+9+Math.floor(i/3)*22,7,10,MAT.sun);
    else a+=slot(122,z,56,84-o.push,MAT.sun[1])+slot(122,z+84-o.push,56,14,MAT.acc[1]);
  }
  return a;
};

// 단면을 따라 얇은 띠를 이어 곡면과 두께 차이를 그려요.
SIZE.maker3Sheet=[240,104,90];
ART.maker3Sheet=(w,d,h,o)=>{
  const {bend=0,dent=0,warp=0,th=16,extra=0}=o;
  const profile=i=>{
    const u=i/12-1, z=8+Math.abs(u)*bend+warp*u*u;
    return [i*w/24,z,z+th+extra*Math.max(0,1-2*Math.abs(u))-dent*Math.exp(-30*u*u)];
  };
  let a="";
  for(let i=0;i<24;i++){
    const [x,b,t]=profile(i),[X,B,T]=profile(i+1), m=mat(o,"acc");
    a+=pg([[x,0,t],[X,0,T],[X,d,T],[x,d,t]],m[0],NOL)+pg([[x,d,t],[X,d,T],[X,d,B],[x,d,b]],m[1],NOL);
    if(i===23) a+=onR(0,B,d,T-B,w,m[2],"");
  }
  for(const j of [1,2]) a+=line(seq(25,i=>{const v=profile(i);return [v[0],d,v[j]]}));
  if(o.hot) a+=onF(w/2-18,12,36,th-8+extra*.75,d,MAT.sun[1]);
  if(o.dome) for(let i=0;i<12;i++){
    const radius=45*Math.sqrt(1-((i+.5)/12)**2);
    a+=cyl(w/2,d/2,8+th+i*4,radius,4,MAT.teal,NOL);
  }
  if(o.crack) a+=line([[w/2,0,8+th],[w/2-7,d/2,10+th],[w/2,d,8+th],[w/2,d,8]],MAT.bad[1],5);
  return a;
};
SIZE.maker3Press=[260,110,292];
ART.maker3Press=(w,d,h,o)=>{
  const {stroke=0,cut,focus=0,th=8}=o;
  const die=focus===2?MAT.sun:MAT.navy, punch=focus===1?MAT.sun:MAT.steel;
  let a=cube(0,0,0,w,d,18,MAT.steel);
  const v=cut?0:56*stroke;
  for(const side of [0,1]){
    const x=side?172:0;
    a+=cube(x,0,18,88,d,64,die);
    if(!cut){
      const X=side?172:88;
      a+=pg([[X,d,82],[130,d,26],[X,d,18]],die[1])+pg([[X,d,82],[X,0,82],[130,0,26],[130,d,26]],die[0]);
    }
    a+=ico("bolt","F",x+44,d,48,24);
  }
  const z=82+th+(cut?60-90*stroke:-v);
  if(cut){
    for(const x of [10,172]) a+=cube(x,0,82,78,d,th,MAT.teal);
    a+=cube(88,0,Math.min(82,z-th),84,d,th,MAT.teal);
  }else {
    const pts=[[12+28*stroke,82],[88,82],[130,82-v],[172,82],[248-28*stroke,82]];
    for(let i=0;i<4;i++){
      const [x,b]=pts[i],[X,B]=pts[i+1];
      a+=pg([[x,0,b+th],[X,0,B+th],[X,d,B+th],[x,d,b+th]],MAT.teal[0])+pg([[x,d,b],[X,d,B],[X,d,B+th],[x,d,b+th]],MAT.teal[1]);
    }
  }
  if(!cut) a+=pg([[90,d,z+56],[130,d,z],[170,d,z+56]],punch[1])+pg([[130,d,z],[130,0,z],[170,0,z+56],[170,d,z+56]],punch[2]);
  const base=z+(cut?0:56);
  return a+cube(90,0,base,80,d,44,punch)+cyl(130,55,base+44,26,32,MAT.navy);
};

const [INJECT,MOLDCOOL,SANDCAST,PRESS_]=(()=>{
  const choice=(label,key,opts)=>S=>picks(label,key,opts,S[key]);
  const slide=(label,key,min,max,unit,step=1)=>S=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const step=(n,h,b,control,answer,scene,hud,r,legend=EX)=>({
    n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",r,legend,scene,hud,
    c:control?S=>ctl(control(S))+"<p>"+answer(S)+"</p>":undefined
  });
  function lesson(id,title,sub,key,init,steps){
    return {id,title,sub,key,legend:EX,init:()=>({step:0,...init}),acts:{},enter:()=>{},
      goals:steps.map((s,i)=>[s.n,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  const one=(b,t)=>({B:[b],L:[under(b,t)]});
  const pair=(a,b,t,u)=>({B:[a,b],L:[under(a,t),above(b,u,{dy:-(b.w+b.d)/4-26})]});
  const mold=(o,x=0)=>part("maker3Mold","tool",x,0,o);
  const sheet=(o,x=0,id="piece")=>part("maker3Sheet",id,x,0,o);
  const press=o=>part("maker3Press","press",0,0,o);
  const clock=(t,x=195)=>part("clock","time",x,0,{t,h:122});
  const metric=(k,f)=>S=>[[k,f(S),1]];
  const cost=S=>1000000+500*S.count, other=S=>1500*S.count;
  more(KEEP["mold"],{init:{count:900,shrink:1},goals:[["몇 개부터 이득일까요?",0],["식은 뒤 길이",1]],steps:[
    step("비용 역전","몇 개부터 찍는 게 쌀까요?","틀 없이 깎으면 한 개에 1,500원이에요. 찍으면 한 개마다 1,000원을 아껴요. 그 돈으로 금형값 100만 원을 메울 수 있을까요?",
      slide("만들 개수","count",800,1200,"개"),
      S=>{const equal=1000000/(1500-500),diff=Math.abs(cost(S)-other(S));return (diff?"총비용 차이는 "+num(diff)+"원이에요.":"총비용이 같아요.")+" <b>"+num(equal+1)+"개부터</b> 찍는 쪽이 더 싸요.";},
      S=>pair(...[cost(S),other(S)].map((v,i)=>part("bar","sum"+i,i?115:-115,0,{h:v/8000,m:i?"acc":"sun"})),"찍기 "+num(cost(S))+"원","깎기 "+num(other(S))+"원"),
      metric("더 싼 방법",S=>S.count===1000?"같아요":S.count>1000?"찍기":"깎기"),"금형을 한 벌만 쓰고 불량은 없다고 봤어요.",SIM),
    step("식은 길이","틀과 부품의 길이가 달라요","젖은 옷이 마르며 줄듯 플라스틱도 식으며 줄 수 있어요. 틀 길이에 비해 줄어든 비율을 <b>성형 수축률</b>이라고 해요.",
      slide("수축률","shrink",0,3,"%",.5),S=>"100 mm에서 "+S.shrink+" mm 줄어 <b>"+(100-S.shrink)+" mm</b>가 돼요.",
      S=>pair(sheet({w:200,m:"steel"},-155,"ref"),sheet({w:200-10*S.shrink},155),"틀 안 100 mm","식은 뒤 "+(100-S.shrink)+" mm"),
      metric("줄어든 길이",S=>S.shrink+" mm"),"그림은 차이를 키웠어요. 실제로는 재료가 흐른 방향에 따라 줄어드는 비율이 다를 수 있어요.",SIM)
  ]});
  const inject=lesson("inject","사출 성형 한 번","알갱이가 뚜껑이 되어 나오는 길을 따라가요.","사출 압력 충전 보압 미성형",{
    melt:0,rate:1,fill:45,out:0,cool:12,fault:0,wall:1
  },[
    step("녹여 밀기","주사기처럼 앞으로 밀어요","주사기 속 약처럼 녹은 플라스틱을 밀어 넣어요. 기계 안의 나사인 <b>스크루</b>가 돌며 알갱이를 섞고 앞으로 나가며 밀어요.",
      choice("통 안의 변화","melt",["알갱이","녹인 뒤","밀기"]),S=>["알갱이 사이에 틈이 보여요.","열과 마찰로 녹아 한 덩어리가 돼요.","좁은 입구를 지나 틀로 퍼져요."][S.melt],
      S=>one(mold({tank:1,h:282,grain:!S.melt,push:S.melt===2?50:0,fill:S.melt===2 ? .65 : 0}),"밀대를 단순하게 그렸어요"),
      metric("재료 상태",S=>["고체","녹음","흐름"][S.melt]),"뜨거운 통과 노즐에는 손대지 않아요. 보호 덮개를 닫고 전문가가 다뤄요."),
    step("밀어 넣는 힘","빠르게 밀면 힘도 더 필요해요","꿀을 가는 빨대로 빨 때처럼 좁은 길에는 저항이 있어요. 같은 길에서 같은 양을 더 빨리 보내려면 보통 더 큰 <b>압력</b>이 필요해요.",
      choice("초당 넣는 부피","rate",["10 cm³","20 cm³","40 cm³"]),S=>"80 cm³를 채우는 데 80 ÷ "+(10*2**S.rate)+" = <b>"+8/2**S.rate+"초</b>가 걸려요.",
      S=>pair(mold({fill:2**S.rate/4},-105),clock(1/2**S.rate),"2초 뒤 단면","채우는 시간"),
      metric("필요한 시간",S=>8/2**S.rate+"초"),"압력에 한계가 있으면 정한 속도에 못 미칠 수 있어요.",SIM),
    step("차오르는 길","입구에서 먼 끝을 찾아봐요","틀 속으로 들어가는 좁은 목을 <b>게이트</b>라고 해요. 가운데에서 들어온 재료가 양쪽으로 똑같이 흐른다고 볼게요.",
      slide("채운 비율","fill",0,100,"%"),S=>!S.fill?"아직 빈 틀이에요.":S.fill===100?"양 끝까지 닿았어요.":"양 끝에 합쳐서 "+(100-S.fill)+"%가 비었어요.",
      S=>one(mold({fill:S.fill/100}),"노랑은 재료, 남색은 빈 곳"),metric("채운 부피",S=>num1(.8*S.fill)+" cm³"),"빈 곳의 부피는 80 cm³예요. 끝에는 공기가 빠져나갈 가느다란 길도 필요해요.",SIM),
    step("굳혀 꺼내기","틀을 열기 전에 모양을 잡아요","가득 찬 뒤에도 잠시 압력을 유지해 줄어드는 만큼 더 넣어요. 이를 <b>보압</b>이라고 해요. 모양을 지킬 만큼 식으면 틀을 열어요.",
      choice("순서","out",["보압","열기","밀어내기"]),S=>["입구가 굳으면 더 넣기 어려워요.","윗틀과 부품 사이가 벌어졌어요.","아래 핀이 굳은 부품을 밀어 올려요."][S.out],
      S=>one(mold({cold:S.out,open:S.out?120:0,h:S.out?294:174,lift:S.out===2?88:0}),["닫힌 틀","열린 틀","올라온 핀"][S.out]),metric("순서",S=>(S.out+1)+" / 3")),
    step("한 번의 시간","한 번에 몇 초가 걸릴까요?","닫고 채우고 보압을 주는 데 6초, 열고 꺼내는 데 2초예요. 그 사이에 더 식히는 시간을 더하면 한 번의 <b>사이클</b>이 돼요.",
      slide("추가 냉각","cool",4,32,"초"),S=>"6 + "+S.cool+" + 2 = <b>"+(8+S.cool)+"초</b>예요.",
      S=>pair(clock((8+S.cool)/60,-130),part("bar","cool",115,0,{h:S.cool*6,m:"teal"}),"전체 "+(8+S.cool)+"초","추가 냉각 "+S.cool+"초"),
      metric("냉각 비중",S=>pct(S.cool/(8+S.cool))),"실제 공장에서는 다음에 쓸 재료를 녹이는 일이 냉각과 겹치기도 해요.",SIM),
    step("불량 찾기","모자란 곳과 넘친 곳을 봐요","끝까지 못 채운 상태를 <b>미성형</b>, 틈으로 새어 얇은 날개처럼 붙은 부분을 <b>플래시</b>라고 해요.",
      choice("단면 보기","fault",["끝이 빔","정상","틈으로 샘"]),S=>["끝이 비었어요. 흐르다 굳었는지 살펴봐요.","윤곽을 따라 빈 곳 없이 찼어요.","맞닿은 면 밖까지 얇은 띠가 보여요."][S.fault],
      S=>one(mold({fill:S.fault?1:.75,flash:S.fault===2}),"틀이 맞닿는 선을 봐요"),metric("판정",S=>["미성형","정상","플래시"][S.fault])),
    step("고른 벽","두꺼운 한 곳이 늦게 식어요","얇은 벽 한가운데만 두꺼우면 그 속에 열이 오래 남아요. 늦게 줄어드는 속이 먼저 굳은 겉을 끌어당길 수 있어요.",
      choice("벽 모양","wall",["고르게","가운데 두껍게"]),S=>S.wall?"노란 속이 식는 동안 양 끝은 이미 굳었어요.":"열이 빠져나갈 거리가 비슷해졌어요.",
      S=>one(sheet({th:25,extra:52*S.wall,hot:S.wall}),"벽을 자른 모습"),metric("늦게 식는 곳",S=>S.wall?"가운데":"차이 작음"))
  ]);
  const time=t=>3*t*t, thick=slide("벽 두께","mm",1,5," mm");
  const water=[23,138];
  const cool=lesson("moldcool","식히는 시간이 대부분","뚜껑의 벽을 바꿔 식는 시간과 비용을 견줘요.","냉각수 휨 싱크 마크 수축 냉각 시간",{
    mm:3,path:0,side:1,bump:1,wait:6,design:0
  },[
    step("두께의 제곱","속에서 겉까지 얼마나 멀까요?","두꺼운 이불 속처럼 부품 속에도 열이 오래 남아요. 같은 재료와 온도에서 <b>냉각 시간</b>을 두께의 제곱에 비례한다고 볼게요.",
      thick,S=>"3 × "+S.mm+"² = <b>"+time(S.mm)+"초</b>예요. 1 mm일 때의 "+S.mm**2+"배예요.",
      S=>pair(sheet({th:15*S.mm,hot:1},-105),clock(time(S.mm)/75),"두께 "+S.mm+" mm",time(S.mm)+"초"),
      metric("예상 냉각",S=>time(S.mm)+"초"),"3은 이 예에서 정한 값이에요. 틀의 온도와 꺼낼 때의 목표 온도가 바뀌면 달라져요.",SIM),
    step("물이 가는 길","열이 틀을 거쳐 물로 가요","금형 안에 물이 흐르는 구멍을 내요. <b>냉각수</b>는 플라스틱에 직접 닿지 않고 금속을 통해 열을 받아 나가요.",
      choice("물길 위치","path",["아래만","위아래"]),S=>S.path?"양면 가까이에 열을 빼낼 길이 있어요.":"윗면에서 물길까지 거리가 멀어요.",
      S=>one(mold({water:S.path?water:[23]}),"하늘색 원은 물길 단면"),metric("물길 배치",S=>S.path?"양면":"한 면")),
    step("휘는 까닭","더 짧아진 쪽이 안으로 가요","종이 두 장을 붙이고 한쪽만 줄인다고 상상해 봐요. 위아래가 다르게 식어 줄어든 길이가 달라지면 <b>휨</b>이 생겨요.",
      choice("윗면의 수축","side",["같게","더 많이"]),S=>S.side?"짧아진 윗면이 안쪽이 되어 양 끝이 들려요.":"수축 차이가 없어 이 모형은 평평해요.",
      S=>pair(sheet({m:"steel"},-155,"before"),sheet({warp:58*S.side},155),"틀 안","꺼낸 뒤"),
      metric("양 끝",S=>S.side?"들림":"평평함"),"그림은 휨을 키웠어요. 재료가 흐른 방향도 휨에 영향을 줘요."),
    step("움푹한 자국","뒷면의 두꺼운 곳을 찾아요","겉이 먼저 굳은 뒤 두꺼운 속이 줄면서 표면이 움푹 파일 수 있어요. 이 자국을 <b>싱크 마크</b>라고 해요.",
      choice("두꺼운 부분","bump",["없음","있음"]),S=>S.bump?"노란 속이 줄며 두꺼운 부분 위가 꺼졌어요.":"두께가 고르면 국소적으로 꺼질 위험이 작아져요.",
      S=>pair(sheet({th:42,extra:22*S.bump,hot:S.bump},-155,"before"),sheet({th:42,extra:22*S.bump,dent:33*S.bump},155),"식는 중","식은 뒤"),
      metric("표면",S=>S.bump?"가운데 패임":"평평함")),
    step("꺼낼 때","겉만 굳었을 때 꺼내도 될까요?","차가운 틀에 닿은 겉은 빨리 굳어도 속은 말랑할 수 있어요. 2 mm 벽이 모양을 지키려면 12초가 필요하다고 볼게요.",
      slide("기다린 시간","wait",0,18,"초"),S=>S.wait<12?"기준까지 "+(12-S.wait)+"초 남았어요. 핀에 눌릴 수 있어요.":"기준에 닿았어요. 더 기다리면 한 번에 걸리는 시간이 늘어요.",
      S=>pair(clock(S.wait/18,-165),sheet({th:40,hot:S.wait<12,dent:Math.max(0,12-S.wait)*2},110),"냉각 "+S.wait+"초","핀에 밀린 면"),
      metric("기준과 비교",S=>S.wait<12?"아직 일러요":"기준 충족"),"한쪽만 급하게 식히면 온도 차가 커질 수 있어요. 양쪽이 고르게 식는지도 봐요.",SIM),
    step("시간과 돈","기계를 쓰는 시간도 돈이에요","한 번에 한 개를 만들어요. 냉각 외에 8초가 들고 기계 사용료는 초당 10원이에요. 앞에서 고른 두께를 바꿔 보세요.",
      thick,S=>"("+time(S.mm)+" + 8) × 10 = 개당 <b>"+(time(S.mm)+8)*10+"원</b>이에요.",
      S=>pair(clock((time(S.mm)+8)/83,-130),part("bar","fee",115,0,{h:(time(S.mm)+8)*2,m:"sun"}),"전체 "+(time(S.mm)+8)+"초","기계 사용료"),
      metric("개당 사용료",S=>(time(S.mm)+8)*10+"원"),"재료비와 금형비는 뺀 계산이에요.",SIM),
    step("벽 바꾸기","20초 안에 식도록 골라 봐요","손잡이 벽은 적어도 2 mm여야 한다고 해요. 가장 두꺼운 곳이 식는 시간을 기준으로 두 조건을 만족시켜 보세요.",
      choice("벽 설계","design",["통째 4 mm","속을 파서 2 mm","얇게 1 mm"]),S=>time([4,2,1][S.design])+"초예요. "+["시간이 넘쳐요.","필요한 두께도 지켰어요.","벽이 너무 얇아요."][S.design],
      S=>{const t=[4,2,1][S.design];return pair(sheet({th:t*18},-105),clock(time(t)/48),t+" mm 벽",time(t)+"초");},
      metric("두 조건",S=>S.design===1?"성공":"다시 골라요"),"실제 손잡이는 힘을 받아도 버티는지 따로 시험해요.",SIM)
  ]);
  const sand=o=>mold({sand:1,...o});
  const cast=lesson("sandcast","모래 틀에 부어 만들기","본을 뺀 빈자리에서 금속 부품이 태어나요.","주조 주형 탕구 압탕 기포 가공 여유",{
    pattern:0,pour:40,feed:0,vent:0,heavy:1,stock:2,era:0
  },[
    step("본 뜨기","모래에 모양을 남겨요","모래성을 만들 때 컵을 빼듯 단단히 다진 모래에서 <b>본</b>을 빼요. 빈자리에 녹은 금속을 부어 굳히는 방법이 <b>주조</b>예요.",
      choice("본 위치","pattern",["모래 안","꺼낸 뒤"]),S=>S.pattern?"본이 있던 자리가 그대로 비었어요.":"본 주위의 모래가 모양을 잡아 줘요.",
      S=>one(sand({fill:!S.pattern,cold:1,open:120,h:294}),S.pattern?"남색은 빈자리":"보라색은 본"),
      metric("틀 안",S=>S.pattern?"빈자리":"본")),
    step("쇳물의 길","위를 통해 들어와 아래부터 차요","틀을 닫고 쇳물이 들어가는 <b>주입구</b>를 남겨요. 그림에서는 왼쪽 통로로 내려온 쇳물이 바닥에 퍼져 수면이 올라가요.",
      slide("빈자리 채우기","pour",0,100,"%"),S=>S.pour===100?"부품이 될 자리가 다 찼어요.":"아직 "+(100-S.pour)+"%가 비어 있어요.",
      S=>one(sand({fill:S.pour/100,air:1}),"왼쪽 주입구와 오른쪽 공기 길"),metric("채운 비율",S=>S.pour+"%")),
    step("줄어든 부피","옆에 여분의 쇳물을 남겨요","물이 줄면 물통에서 보충하듯, 금속이 굳으며 부피가 줄 때 쇳물을 더 보내는 곳이 <b>압탕</b>이에요.",
      choice("여분의 쇳물","feed",["없음","오른쪽에 둠"]),S=>S.feed?"오른쪽이 더 늦게 굳으면 부족한 만큼 흘러들어요.":"보충할 길이 없으면 속에 빈 곳이 남을 수 있어요.",
      S=>one(sand({feed:S.feed,voided:!S.feed}),S.feed?"오른쪽 압탕":"수축으로 생긴 빈 곳"),metric("보충할 곳",S=>S.feed?"압탕":"없음"),"굳은 뒤 더 식으면서 길이도 줄어요. 이 변화는 본의 크기를 정할 때 고려해요."),
    step("갇힌 공기","공기가 나갈 길도 필요해요","컵을 거꾸로 물에 넣으면 공기가 갇혀요. 모래 틀에서도 빠져나가지 못한 기체가 금속 속에 <b>기포</b>를 남길 수 있어요.",
      choice("공기 길","vent",["막힘","열림"]),S=>S.vent?"가느다란 길로 기체가 빠져나갈 수 있어요.":"끝에 갇힌 공기가 둥근 구멍을 남겼어요.",
      S=>one(sand({air:S.vent,bubbles:!S.vent}),S.vent?"오른쪽 위로 공기가 나가요":"오른쪽 끝 기포"),metric("기포 위험",S=>S.vent?"낮아져요":"높아져요")),
    step("굳는 순서","두꺼운 곳은 속까지 멀어요","얇은 날개보다 두꺼운 몸통 속이 늦게 굳어요. 얇은 길이 먼저 막히면 두꺼운 곳까지 쇳물이 못 가요.",
      choice("가운데 두께","heavy",["끝과 같게","더 두껍게"]),S=>S.heavy?"노란 곳이 마지막까지 녹아 있어요. 이 가까이에 압탕이 필요해요.":"가운데만 늦게 굳는 차이가 줄었어요.",
      S=>one(sheet({m:"steel",th:26,extra:60*S.heavy,hot:S.heavy}),"굳어 가는 주물 단면"),metric("가운데",S=>S.heavy?"늦게 굳음":"끝과 비슷함")),
    step("가공 여유","두 면을 깎을 만큼 남겨요","빵 가장자리를 잘라 낼 때처럼 거친 면을 깎을 몫을 남겨요. 이를 <b>가공 여유</b>라고 해요. 다 깎은 길이는 80 mm예요.",
      slide("한쪽 끝에서 깎을 길이","stock",0,5," mm"),S=>"80 + 2 × "+S.stock+" = <b>"+(80+2*S.stock)+" mm</b>로 식은 주물이 필요해요.",
      S=>pair(sheet({m:"card",w:200+5*S.stock,th:45},-155,"rough"),sheet({m:"steel",w:200,th:45},155),"깎기 전 "+(80+2*S.stock)+" mm","완성 80 mm"),
      metric("두 면 합계",S=>2*S.stock+" mm"),"수축으로 줄어들 몫은 이 계산에 넣지 않았어요.",SIM),
    step("옛날과 지금","빈자리를 만드는 도구가 달라요","오래전부터 나무 본을 손으로 깎아 썼어요. 지금은 설계 파일에 맞춰 모래 알갱이를 층층이 붙여 틀을 직접 만들기도 해요.",
      choice("모양을 만드는 방법","era",["나무 본","모래 인쇄"]),S=>S.era?"본을 빼기 어려운 안쪽 길도 만들 수 있어요.":"같은 본으로 새 모래 틀을 여러 번 만들 수 있어요.",
      S=>{const a=S.era?part("laptop","file",-230,0):sheet({m:"card",w:138},-230);
        return pair(a,mold({sand:1,fill:0},105),S.era?"설계 파일":"나무 본","모래 틀");},metric("본 필요",S=>S.era?"생략 가능":"필요해요")),
    step("안전한 관찰","쇳물은 전문가가 다뤄요","쇳물은 튀거나 가까이에서 강한 열을 낼 수 있어요. 전문가는 얼굴 가리개와 방열복 등 보호구를 갖추고 정해진 절차를 따라요. 관람자는 안전선 밖에서 봐요.",
      null,null,()=>({...pair(part("person","viewer",-230,0),mold({sand:1},125),"지정 관람 구역","전문가 작업 구역"),W:[{p:[[-128,-145,1],[-128,145,1]],tone:"sun thick solid"}]}),metric("관찰 위치",()=>"안전선 밖"),"화면에서만 실험해요. 실제 현장에서는 안내자의 지시를 따라요.")
  ]);
  const force=S=>100*S.gauge*250/1000;
  const pressing=lesson("pressing","눌러서 만들기","평평한 금속판이 꺾이고 잘리고 그릇이 되는 과정을 봐요.","프레스 펀치 다이 전단력 굽힘 성형 스프링백 드로잉",{
    stroke:0,tool:0,form:0,gauge:2,stretch:10,rebound:3,product:0
  },[
    step("판 누르기","종이를 접듯 판을 꺾어요","종이에 접은 자국이 남듯 금속판도 충분히 누르면 모양이 남아요. 이렇게 큰 힘으로 판을 누르는 기계가 <b>프레스</b>예요.",
      slide("누른 정도","stroke",0,100,"%",5),S=>S.stroke?"가운데가 내려가며 양 끝이 안으로 끌려와요.":"초록 판이 아래 틀에 걸쳐 있어요.",
      S=>one(press({stroke:S.stroke/100}),"판을 옆에서 본 모습"),metric("누른 정도",S=>S.stroke+"%"),"손이 들어가지 않도록 방호 장치를 써요. 실제 장비는 교육받은 전문가가 다뤄요."),
    step("두 짝의 틀","누르는 쪽과 받치는 쪽이 있어요","도장처럼 내려오는 도구를 <b>펀치</b>, 아래에서 판을 받치고 모양을 잡는 틀을 <b>다이</b>라고 해요.",
      choice("노랗게 표시할 곳","tool",["펀치","다이"]),S=>S.tool?"아래 홈으로 판이 들어갈 공간이 있어요.":"위쪽 뾰족한 끝이 판 가운데를 눌러요.",
      S=>one(press({focus:S.tool+1}),S.tool?"다이":"펀치"),metric("역할",S=>S.tool?"받치기":"누르기")),
    step("굽힘과 돌기","접을까요, 볼록하게 만들까요?","한 줄을 따라 꺾는 <b>굽힘</b>과 둘레를 잡고 가운데를 늘려 볼록하게 만드는 <b>장출</b>은 판이 변하는 곳이 달라요.",
      choice("원하는 모양","form",["꺾인 모서리","둥근 돌기"]),S=>S.form?"가운데가 여러 방향으로 늘어나 얇아질 수 있어요.":"꺾인 선 바깥쪽은 늘고 안쪽은 눌려요.",
      S=>{const a=sheet({m:"steel",w:170},-150,"blank");
        if(!S.form)return pair(a,sheet({bend:72,m:"teal"},135),"평판","굽힘");
        return pair(a,sheet({m:"teal",w:190,dome:1},135),"평판","장출");},metric("변형 위치",S=>S.form?"가운데 면":"접는 선")),
    step("자르는 힘","잘리는 면적에 힘을 곱해요","가위처럼 두 날 사이에서 판을 잘라요. 잘리는 길이 100 mm에 두께를 곱한 면적과, 1 mm²당 자르는 데 필요한 힘인 <b>전단 강도</b>를 써요.",
      slide("판 두께","gauge",1,4," mm"),S=>"100 × "+S.gauge+" × 250 = "+num(force(S)*1000)+" N, 즉 <b>"+force(S)+" kN</b>이에요.",
      S=>one(press({cut:1,stroke:1,th:S.gauge*5}),"잘려 내려간 가운데 판"),metric("예상 절단력",S=>force(S)+" kN"),"전단 강도는 250 N/mm²로 가정했어요. 굽히는 힘과는 계산이 달라요.",SIM),
    step("늘어날 한계","얼마나 늘면 찢어질까요?","판 위에 50 mm 간격으로 점 두 개를 찍었어요. 이 예에서는 두 점 사이가 20%보다 더 늘면 찢어진다고 정해요.",
      slide("늘어난 길이","stretch",0,15," mm"),S=>S.stretch+" ÷ 50 × 100 = <b>"+2*S.stretch+"%</b>예요. "+(S.stretch>10?"한계를 넘었어요.":S.stretch===10?"한계에 닿았어요.":"아직 여유가 있어요."),
      S=>pair(sheet({w:180},-150,"blank"),sheet({w:180*(1+S.stretch/50),th:16/(1+S.stretch/50),crack:S.stretch>10},145),"처음 50 mm","목표 "+(50+S.stretch)+" mm"),
      metric("한계와 비교",S=>S.stretch>10?"찢어짐":"범위 안"),"실제 한계는 재료와 늘어나는 방향에 따라 달라요.",SIM),
    step("되튐","힘을 빼면 각이 조금 벌어져요","자를 휘었다 놓으면 돌아오듯 금속판도 굽힌 뒤 조금 펴져요. 이를 <b>스프링백</b>이라고 해요. 안쪽 각이 3° 벌어진다고 볼게요.",
      slide("90°에서 더 굽힌 각","rebound",0,6,"°"),S=>(90-S.rebound)+"° + 3° = <b>"+(93-S.rebound)+"°</b>예요. "+(S.rebound===3?"목표와 같아요.":"목표는 90°예요."),
      S=>{const shape=(a,x,id)=>sheet({w:170,h:136,bend:85/Math.tan(a*Math.PI/360)},x,id);
        return pair(shape(90-S.rebound,-150,"held"),shape(93-S.rebound,150,"piece"),"누를 때 "+(90-S.rebound)+"°","놓은 뒤 "+(93-S.rebound)+"°");},
      metric("완성 각도",S=>(93-S.rebound)+"°"),"실제 되튐은 판 두께와 재료에 따라 달라서 시험한 뒤 보정해요.",SIM),
    step("차체와 캔","넓은 판에서 깊은 컵까지","자동차 바깥판은 넓은 곡면을 만들어요. 캔 몸통은 둥근 판 가장자리를 안으로 끌어들여 깊은 컵을 만드는 <b>드로잉</b>으로 시작할 수 있어요.",
      choice("제품 고르기","product",["자동차 바깥판","캔 몸통"]),S=>S.product?"바닥 주위의 판이 올라와 옆벽이 돼요.":"넓은 면에 주름이 생기거나 찢어지지 않게 해요.",
      S=>{if(!S.product)return pair(sheet({m:"steel"},-155,"blank"),sheet({warp:52,m:"teal",th:9},155),"넓은 판","차체 곡면");
        const a={...CYL,id:"blankRound",x:-238,y:-92,z:0,w:184,d:184,h:7},b={...CYL,id:"cup",x:75,y:-55,z:0,w:110,d:110,h:126,tone:"acc"};
        return {...pair(a,b,"둥근 판","컵 모양"),B:[a,b,{...CYL,id:"inside",x:80,y:-50,z:126,w:100,d:100,h:1,tone:"dark"}]};},
      metric("완성 모양",S=>S.product?"깊은 컵":"넓은 곡면"))
  ]);
  return [inject,cool,cast,pressing];
})();
