"use strict";

SIZE.civil1Water=[160,112,70];
ART.civil1Water=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.acc);
  for(let i=0;i<Math.floor(w/42);i++){
    const a=10+i*40,b=d*(.27+.19*(i%3));
    s+=line(seq(13,j=>[a+j*2,b+2*Math.sin(j*Math.PI/3),h+1]),"#fff",2);
  }
  if(o.scale) for(let j=10;j<h;j+=10) s+=onF(w-18,j,j%20?7:14,2,d,"white");
  return s;
};
SIZE.civil1Gate=[14,112,100];
ART.civil1Gate=(w,d,h,o)=>{
  const u=o.lift||0,H=o.panel||h-16-u;
  let s=cube(0,0,0,w,9,h,MAT.steel)+cube(2,9,u,w-4,d-18,H,MAT.sun);
  for(let i=1;i<4;i++) s+=cube(w-2,9,u+H*i/4,3,d-18,4,MAT.navy);
  return s+cube(0,d-9,0,w,9,h,MAT.steel)+cube(-2,0,h-9,w+4,d,9,MAT.navy)
    +cyl(w/2,d/2,u+H,3,Math.max(1,h-u-H),MAT.steel)+disc(w/2,d/2,h+2,8,MAT.sun[1]);
};
SIZE.civil1Boat=[98,40,47];
ART.civil1Boat=(w,d,h)=>{
  const rim=[[0,0,14],[w-22,0,14],[w,d/2,14],[w-22,d,14],[0,d,14]];
  return pg(rim,MAT.steel[0])+pg([rim[4],rim[3],[w-28,d,0],[5,d,0]],MAT.navy[1])
    +pg([rim[3],rim[2],[w-14,d/2,0],[w-28,d,0]],MAT.navy[2])
    +cube(9,5,14,28,30,22,MAT.white)+onF(13,24,20,8,35,MAT.navy[1])
    +cube(6,3,36,34,34,5,MAT.bad)+cyl(18,16,41,4,6,MAT.navy)
    +cube(46,6,14,26,28,13,MAT.sun);
};

const [RESERV,SPILL,SEEP,LOCK_]=(()=>{
  const box=(id,x,w,h,tone="",z=0,d=112,y=-d/2)=>({id,x,y,z,w,d,h,tone});
  const water=(id,x,w,h,z=0,d=112)=>({...part("civil1Water",id,x+w/2,0,{w,d,h,scale:h>40}),z});
  const gate=(id,x,lift,d=112,h=164)=>part("civil1Gate",id,x,0,{lift,d,h});
  const arrow=(p,tone="solid",speed=0)=>({p,tone,over:1,arrow:1,...(speed?{flow:go2(speed)}:{})});
  const slide=(S,k,t,a,b,u,j=1)=>range(t,k,S[k],a,b,j,S[k]+u,a+u,b+u);
  const choose=(S,k,t,...opts)=>picks(t,k,opts,S[k]);
  const note=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  const stepOf=(n,h,b,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r});
  const lesson=(id,title,sub,key,defaults,goals,hud,scene,steps,acts={})=>({
    id,title,sub,key,legend:SIM+" 설명용 모형으로 실제 설계에는 쓸 수 없어요.",
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),acts,goals,hud,
    steps:steps.map(t=>({...t,scene}))
  });

  // 기존 댐과 같은 높이 11 m, 윗변 2 m, 단위 폭 1 m
  const force=h=>4.9*h*h, friction=b=>.6*24*11*(b+2)/2;
  function section({h,b,step}){
    const H=17*h,x=-40,w=17*b,scale=.24;
    const wall=prism("wall",[[x,0],[x+w,0],[x+34,187],[x,187]],{y:-70,t:140});
    const B=[box("rock",-230,455,24,"dark",-24,140),water("lake",-230,190,H,0,140),wall];
    const W=[arrow([[x-force(h)*scale,73,H/3],[x,73,H/3]],"bad")];
    if(step===6){
      for(let i=1;i<=5;i++) W.push(arrow([[x-H*i/5,72,H*(1-i/5)],[x,72,H*(1-i/5)]],"mute"));
      B.push({...box("point",x-7,14,14,"sun",H/3-7,6,74),...WHEEL});
    }else W.push(arrow([[x+w,73,-12],[x+w-friction(b)*scale,73,-12]],"sun thick"));
    return {B,W,L:[above(wall,step===6?"힘이 모이는 높이":"중력댐",{dy:-64})],V:[[-230,-70,175],[225,70,-25]]};
  }
  more(KEEP["dam"],{goals:[["힘의 위치와 밀림 비교",0]],steps:[
    {...stepOf("힘의 위치","한 번만 민다면 어디일까요?","시소를 누르는 자리처럼 힘의 위치도 중요해요. 아래로 갈수록 긴 화살표가 만드는 삼각형의 중심이 <b>수압의 작용점</b>이에요.",
      S=>note(slide(S,"h","물 깊이",3,10,"m"),`노란 점은 바닥에서 ${S.h} ÷ 3 = <b>${num1(S.h/3)}m</b> 높이에 있어요.`),
      "수직 벽 한쪽에 잔잔한 물이 수면부터 바닥까지 닿을 때예요. 이 높이에 전체 힘을 곱하면 돌리는 효과를 구해요."),
      scene:section,hud:S=>[["전체 힘",num1(force(S.h))+"kN"],["바닥에서",num1(S.h/3)+"m",1]]},
    {...stepOf("수위 실험","물이 차면 언제 밀릴까요?","밑변을 4m로 좁혀 봐요. 들어 올리는 물의 힘은 빼고, 최대 마찰을 무게의 60%로 잡아요. 두 화살표의 길이를 견줘요.",
      S=>note(slide(S,"h","물 깊이",2,10,"m"),`노란 마찰은 ${num1(friction(4))}kN이에요. ${force(S.h)>friction(4)?"빨간 힘이 더 커서 밀려요.":"마찰로 버틸 여유가 있어요."}`),
      "미끄러짐만 따로 본 계산이에요. 실제로는 넘어짐과 바닥이 받는 압력도 함께 살펴요."),
      scene:S=>section({...S,b:4}),hud:S=>[["미는 힘",num1(force(S.h))+"kN"],["최대 마찰",num1(friction(4))+"kN",1]]}
  ]});

  // 폭 1 m, 길이 100 m인 직육면체. 부피 표에서만 위로 넓어지는 그릇 사용
  const inflow=S=>[S.rain, S.daily,0,[50,150,300][S.season]][S.step]??0;
  const level=S=>[5,5+(S.daily-100)/100,S.depth,5+(inflow(S)-100)*2/100,6,S.target,10][S.step];
  const volume=h=>50*h+5*h*h;
  const uses=["생활용수","수력 발전","홍수 조절"];
  function lake(S){
    const s=S.step,H=level(S)*16,bed=s===6?S.silt*16:0;
    const dam=prism("dam",[[0,0],[85,0],[24,168],[0,168]],{y:-56,t:112});
    const B=[box("base",s===2?-300:-240,s===2?385:490,16,"dark",-16),dam],L=[],W=[];
    if(s===2){
      B.push(prism("bowl",[[-80,0],[0,0],[0,H],[-80-2*H,H]],{y:-56,t:112,tone:"acc"}),
        prism("bank",[[-300,0],[-80,0],[-280,100],[-300,100]],{y:-56,t:112,tone:"sun"}));
    }else B.push(water("pool",-240,240,H-bed,bed));
    if(bed) B.push(box("mud",-240,240,bed,"sun"));
    if(s===0||s===1||s===3){
      const q=inflow(S);
      if(q) W.push(arrow([[-315,0,H+36],[-250,0,H+36],[-185,0,H+3]],"solid",180/q));
      if(s===0?S.out:1){
        B.push(water("tail",85,165,s===0?S.out/5:20));
        W.push(arrow([[-36,58,24],[84,58,10],[218,58,10]],"solid",s===0?180/S.out:1.8));
      }
      L.push(above(B[2],"유입 "+q+"m³/일",{dy:-75}),under(B[0],"방류 "+(s===0?S.out:100)+"m³/일"));
    }else if(s===4&&S.use!==2){
      const dest=S.use?{...box("use",139,94,94,"sun",0,44),axis:"y",p:gearP(12)}:part("bucket","use",186,0);
      if(S.use) B.push({...box("shaft",175,22,22,"dark",36,58),...WHEEL});
      B.push(dest);L.push(under(dest,uses[S.use]));
      W.push(arrow([[-24,57,56],[87,57,30],[166,10,30]],"solid",1.6));
    }else{
      if(s===5||s===4) B.push(box("space",-240,240,160-H,"ghost",H));
      L.push(above(dam,s===6?"가득 찬 수위":s===2?"넓어지는 저수지":"빈자리",{dy:-62}),
        under(B[2],s===6?"흙 "+S.silt+"m":"수위 "+level(S)+"m"));
    }
    return {B,L,W,V:[[-250,-56,180],[250,56,-16]]};
  }
  const reserv=lesson("reservoir","저수지 채우고 비우기","내일 아침 물 높이를 맞혀 봐요.","유입 방류 저수량 수위 가뭄 퇴적",
    {rain:150,out:100,daily:200,depth:4,season:1,use:0,target:6,silt:2},
    [["하루 물의 변화",0],["수위와 부피",2],["쓰임에 맞춘 수위",4],["쌓인 흙",6]],
    S=>S.step===0?[["하루 증감",(S.rain-S.out)+"m³",1]]:[["수위",level(S)+"m"],["물의 양",num(S.step===2?volume(S.depth):100*(level(S)-(S.step===6?S.silt:0)))+"m³",1]],lake,[
    stepOf("물의 출입","저수지를 욕조처럼 생각해요","수도꼭지를 틀고 마개를 빼면 물이 늘까요? 들어오는 <b>유입량</b>에서 내보내는 <b>방류량</b>을 빼 봐요.",
      S=>note(slide(S,"rain","하루 유입",0,200,"m³",50)+slide(S,"out","하루 방류",0,200,"m³",50),S.rain===S.out?"두 양이 같아 수위가 그대로예요.":`하루에 ${Math.abs(S.rain-S.out)}m³ ${S.rain>S.out?"늘어요.":"줄어요."}`),
      "그림은 하루가 시작될 때예요. 수면에서 증발하거나 땅으로 스며드는 양은 뺐어요."),
    stepOf("하루 뒤","남은 물을 넓이로 나눠요","바닥이 100m × 1m인 곧은 통에 물이 5m 차 있어요. 하루에 100m³를 내보내면 어떻게 될까요?",
      S=>note(slide(S,"daily","하루 유입",0,400,"m³",100),`수위 변화는 (${S.daily} − 100) ÷ 100 = ${level(S)-5}m예요. 내일은 <b>${level(S)}m</b>예요.`),
      "수면 넓이가 일정할 때 물 100m³가 늘면 수위는 1m 올라요."),
    stepOf("부피 표","위로 넓어지면 더 들어가요","이번엔 옆면이 비스듬해요. 수면 넓이가 바닥 50m²에서 높이 1m마다 10m²씩 늘어요.",
      S=>note(pickN("수위","depth",[2,4,6],S.depth,"m")+table(["수위(m)","2","4","6"],[["부피(m³)",...([2,4,6].map(volume))]]),`평균 넓이 ${50+5*S.depth}m² × ${S.depth}m = <b>${volume(S.depth)}m³</b>예요.`),
      "실제 저수지는 지형을 재서 수위별 부피 표를 만들어요."),
    stepOf("두 날의 비","가뭄과 장마를 견줘요","다시 수면이 100m²인 통이에요. 5m에서 시작해 이틀 동안 매일 100m³씩 내보내요.",
      S=>note(choose(S,"season","날씨","가뭄","보통 비","장마"),`하루 ${inflow(S)}m³가 들어와요. 이틀 뒤 수위는 <b>${level(S)}m</b>예요.`),
      "비가 그쳐도 산에서 내려오는 물이 뒤늦게 저수지로 들어올 수 있어요."),
    stepOf("세 가지 몫","빈자리도 쓸모가 있어요","수위 6m에서 물을 쓰거나 남은 자리를 활용해 봐요. 어떤 목적으로 저수지를 쓸까요?",
      S=>note(picks("쓰임","use",uses,S.use),["물을 꺼내 깨끗이 걸러 집으로 보내요.","높은 곳에서 내려가는 물로 물레바퀴 같은 수차를 돌려요.","10m까지 빈 4m에 빗물 400m³를 더 담아요."][S.use]),
      "발전에 쓴 물도 아래에서 다시 쓸 수 있어요. 쓰임마다 물을 따로 떼어 놓을 필요는 없어요."),
    stepOf("목표 수위","비 오기 전 몇 m가 좋을까요?","물 500m³ 이상을 남기면서 비로 늘어날 400m³도 담고 싶어요. 가득 차면 10m예요.",
      S=>note(slide(S,"target","목표 수위",2,9,"m"),`빈자리는 ${100*(10-S.target)}m³예요. ${S.target<5?"남긴 물이 모자라요.":S.target>6?"비를 다 받기 어려워요.":"두 조건에 맞아요!"}`),
      "비 예보와 앞으로 쓸 물의 양이 달라지면 목표 수위도 달라져요."),
    stepOf("쌓이는 흙","같은 수위인데 물이 줄어요","강물이 나른 흙이 바닥에 쌓이는 걸 <b>퇴적</b>이라고 해요. 흙이 고르게 깔렸다고 보고 두께를 바꿔요.",
      S=>note(slide(S,"silt","흙 두께",0,5,"m"),`흙이 차지한 부피는 100 × ${S.silt} = ${100*S.silt}m³예요. 물은 ${100*(10-S.silt)}m³까지 담아요.`),
      "바닥 높이를 다시 재서 부피 표를 고치고, 필요하면 쌓인 흙을 퍼내요.")
  ]);

  // 자유 방류. 수면 아래 깊이에 따른 속도를 열린 구간에서 적분
  function flow(S){
    const s=S.step,h=s===2?S.head:4,b=s===2?S.width:1,a=s===2?h:s===0?S.route*4:s===3?4:S.open;
    return .6*b*2/3*Math.sqrt(19.6)*(h**1.5-(h-a)**1.5);
  }
  function spillScene(S){
    const s=S.step,h=s===2?S.head:4,d=s===2?50*S.width:112;
    const a=s===2?h:s===0?S.route*4:s===3?4:S.open,q=flow(S);
    const B=[box("floor",-260,530,18,"dark",-18,180),box("sill",-260,220,58,"",0,d),
      water("upper",-260,220,h*18,58,d),
      prism("chute",[[-40,0],[102,0],[-26,58],[-40,58]],{y:-d/2,t:d}),
      {...gate("gate",-33,a*18,d,206),panel:100,z:58}];
    const W=[],L=[above(B[2],s===0&&!a?"만수위":"수심 "+h+"m",{dy:-78})];
    if(s===0&&!a){
      B.push(prism("earth",[[-40,0],[184,0],[17,130],[-40,130]],{y:-60,t:120,tone:"sun"}),
        prism("over",[[0,130],[17,130],[184,0],[220,0],[190,14],[23,142],[0,142]],{y:-48,t:96,tone:"acc"}));
      B.splice(3,2);
      B[2].h+=12;
      L[0].text="둑을 넘는 물";
      W.push(arrow([[8,52,148],[181,52,12]],"bad"));
    }else{
      const pool=s===3&&S.basin,tail=pool?35:4+q*.65+(s===5?S.tributary:0);
      if(q){
        const t=4+a*3;
        B.push(prism("jet",[[-26,58],[102,0],[121,0],[110,t],[-12,58+t],[-26,58+a*18]],{y:9-d/2,t:d-18,tone:"acc"}));
        W.push(arrow([[-19,d/2,64],[110,d/2,tail+7],[pool?164:247,d/2,tail+7]],"solid",pool?2.5:1));
      }
      B.push(water("river",108,160,tail,0,d));
      if(pool) for(let i=0;i<3;i++) B.push(box("tooth"+i,175,18,42,"",0,20,-45+i*35));
      if(s===5){
        B.push({...water("branch",174,52,S.tributary),y:-168,d:112});
        W.push(arrow([[200,-159,25],[200,-10,tail+5]],"solid",1.5));
      }
      if(s===6) B.push(part("tower","alarm",207,-119,{st:S.warn?"ok":"off"}));
      L.push(under(B[0],s===6?(S.warn?"예고 전달":"예고 전"):s===3?(pool?"물받이":"평평한 바닥"):"방류 "+num1(q)+"m³/s"));
    }
    return {B,L,W,V:[[-260,-80,222],[268,90,-20]]};
  }
  const opening=S=>slide(S,"open","문을 올린 높이",0,4,"m");
  const spill=lesson("spillway","넘치는 물 흘려보내기","수문에서 하류 마을까지 물을 따라가요.","물넘이 수문 유량 방류 물받이 홍수 경보",
    {route:0,open:2,width:1,head:4,basin:0,tributary:6,warn:0},
    [["물의 출구",0],["수문과 물줄기",1],["바닥 보호",3],["홍수와 하류",4]],
    S=>S.step===0?[["물길",S.route?"물넘이":"흙둑 위",1]]:[["초당 방류",num1(flow(S))+"m³",1],
      ...(S.step===5?[["합류 뒤",num1(flow(S)+S.tributary)+"m³/s"]]:[])],spillScene,[
    stepOf("넘치는 물","흙둑 위로 물이 흐르면요?","화분에 물을 세게 부으면 흙이 패이죠. 둑을 넘은 물도 비탈을 깎아요. 따로 튼튼하게 만든 물길이 <b>물넘이</b>예요.",
      S=>note(choose(S,"route","물이 지나갈 곳","흙둑 위","물넘이"),S.route?"단단한 경사로를 따라 물이 내려가요.":"패인 곳으로 더 많은 물이 몰릴 수 있어요."),
      "물을 넘기도록 만든 콘크리트 구간과 흙으로 쌓은 둑은 견딜 수 있는 흐름이 달라요."),
    stepOf("수문 열기","문 아래로 얼마나 나갈까요?","폭 1m인 문 앞에 물이 4m 차 있어요. 문을 올리면 물이 지나는 넓이가 커져요. 1초에 지나는 부피를 <b>유량</b>이라고 해요.",
      S=>note(opening(S),`열린 넓이 ${S.open}m²로 초당 <b>${num1(flow(S))}m³</b>가 나가요.`),
      "아래쪽 물이 문에 닿지 않는 모형이에요. 깊이별 이론 속도의 60%로 흘러나온다고 봤어요."),
    stepOf("폭과 깊이","두 배로 바꿔서 견줘요","문을 수면까지 올려요. 폭을 두 배로 하면 물길 두 줄을 나란히 놓은 셈이에요. 수심을 두 배로 하면 어떨까요?",
      S=>note(slide(S,"width","폭",1,3,"m")+slide(S,"head","수심",1,5,"m"),`초당 약 1.77 × 폭 × 수심 × √수심 = <b>${num1(flow(S))}m³</b>예요.`),
      "같은 폭에서 수심이 두 배면 평균 속도도 약 1.4배가 돼 유량은 약 2.8배가 돼요."),
    stepOf("물받이","빠른 물을 어디서 늦출까요?","쏟아진 물이 강바닥을 파지 않도록 튼튼한 <b>물받이</b>를 둬요. 물이 솟고 뒤섞이며 운동 에너지가 줄어요.",
      S=>note(choose(S,"basin","바닥 모양","평평하게","턱과 물웅덩이"),S.basin?"턱 뒤로 물이 깊어지고 흐름이 느려져요.":"빠른 물줄기가 멀리 뻗어요."),
      "같은 양도 넓고 깊게 흐르면 평균 속도가 작아져요. 그림의 화살표는 흐름을 비교하기 위한 예예요."),
    stepOf("홍수 조절","들어오는 양과 맞춰 봐요","초당 12m³가 들어와요. 수심 4m인 지금, 수위가 조금씩 내려가게 하는 가장 작은 눈금을 찾아요.",
      S=>note(opening(S),`초당 ${num1(Math.abs(12-flow(S)))}m³씩 ${flow(S)>12?"줄어요. "+(S.open===3?"첫 눈금을 찾았어요!":"한 칸 내려 봐요."):"늘어요. 더 열어 봐요."}`),
      "지금 순간의 비교예요. 수위가 변하면 같은 문 높이에서도 방류량이 달라져요."),
    stepOf("강의 합류","옆에서 들어오는 물도 더해요","하류에서 작은 강이 합쳐져요. 두 물줄기가 만나는 곳까지 같은 유량이 이어진다고 봐요.",
      S=>note(slide(S,"tributary","작은 강",2,16,"m³/s",2),`합류 뒤에는 초당 ${num1(flow(S))} + ${S.tributary} = <b>${num1(flow(S)+S.tributary)}m³</b>예요.`),
      "실제 강에서는 물이 도착하는 시각도 중요해요. 두 물줄기가 가장 클 때가 겹치는지 살펴요."),
    stepOf("미리 알리기","문을 열기 전에 누가 알아야 할까요?","하류 산책로에 사람이 있어요. 방류를 늘리기 전에 예정 시각과 영향을 받을 구간을 알려야 해요.",
      S=>note(choose(S,"warn","방류 예고","아직 안 함","전달함"),S.warn?"현장에 경보가 닿았는지, 사람들이 물가를 벗어났는지 확인해요.":"하류 담당자에게 계획을 전하고 방송과 경보를 준비해요."),
      "방류량이 바뀌면 예고 내용도 갱신해요. 실제 방류는 현장 운영 기준을 따라요.")
  ]);

  function ground(S){
    const s=S.step,d=s===3?S.cut*9:0,span=s===1?S.path*16:288;
    const x=-span/2,head=s===5?S.press:6,drain=s===4&&S.pipe;
    const B=[{...part("bar","soil",0,0,{w:span+176,d:124,h:108,m:"card"}),z:-108},
      water("left",x-88,88,head*14,0,124),
      prism("dam",[[x,0],[-x,0],[x+35,132],[x,132]],{y:-62,t:124})];
    const W=[],L=[];
    if(s<=4){
      for(let i=0;i<35;i++){
        const r=(s===0&&S.pores?2:5)+(i*7)%6;
        B.push({...box("grain"+i,x+i%7*span/7,2*r,2*r,i%2?"sun":"",-20-19*Math.floor(i/7),4,63),...WHEEL});
      }
      if(d) B.push(box("cut",x+50,14,d,"dark",-d,132));
      if(drain) B.push(box("pipe",26,192,15,"dark",-29,18,64));
      const p=[[x-24,85,14],[x+8,85,-20],[x+54,85,-32-d*.88],[15,85,-32-d*.32],
        ...(drain?[[36,85,-21],[215,85,-21]]:[[-x-12,85,-20],[-x+50,85,3]])];
      W.push(arrow(p,s===2&&S.dirty?"bad":"acc",s===1?S.path/8:s===0&&!S.pores?4:2+d/40));
      if(s===2&&S.dirty) for(let i=0;i<6;i++) B.push({...box("loss"+i,166+i*10,7,7,"sun",i%3*8,7,78),...WHEEL});
      L.push(under(B[0],[S.pores?"넓은 틈":"좁은 틈",S.path+"m",S.dirty?"흙 알갱이":"맑은 물",d?"벽 아래로":"벽이 없어요",drain?"배수관":"자연스럽게 배출"][s]));
    }else if(s===5){
      for(let i=0;i<6;i++){
        const u=x+i*48;
        W.push(arrow([[u,66,-head*12*(6-i)/6],[u,66,0]],"bad"));
      }
      L.push(under(B[0],"위로 미는 힘"));
    }else{
      const v=[2,2,3,[2,4,8][S.read]];
      B.push(...chart(v,{x:166,sp:44,w:30,d:38,unit:15,tone:i=>i===3?"sun":"acc"}));
      L.push(above(B.at(-1),"오늘 "+v[3]+"L/분"));
    }
    return {B,W,L,V:[[-265,-65,140],[290,85,-110]]};
  }
  const seep=lesson("seep","스며드는 물","보이지 않는 댐 아래 물길을 따라가요.","침투 동수경사 파이핑 차수벽 배수관 양압력 계측",
    {pores:1,path:16,dirty:0,cut:4,pipe:0,press:5,read:1},
    [["틈과 경사",0],["흙의 유실",2],["막거나 빼기",3],["압력과 기록",5]],
    S=>[[ "물높이 차",(S.step===5?S.press:6)+"m"],...(S.step===5?[["압력",num1(9.8*S.press)+"kPa",1]]:[])],ground,[
    stepOf("틈새 물길","스펀지처럼 틈으로 물이 가요","흙도 알갱이 사이에 작은 틈이 있어요. 틈이 이어지면 높은 쪽 물이 댐 아래로 <b>침투</b>해 낮은 쪽으로 나와요.",
      S=>note(choose(S,"pores","이어진 틈","좁게","넓게"),S.pores?"넓은 통로로 물이 더 쉽게 지나가요.":"통로가 좁아도 물길은 남아요."),
      "점토처럼 틈이 아주 작은 흙은 자갈층보다 물이 통과하기 어려워요."),
    stepOf("길이 효과","같은 높이 차를 나눠 봐요","높이 차 6m를 물길 길이로 나누면 1m마다 물을 밀어 주는 높이 차가 나와요. 이를 <b>동수경사</b>라고 해요.",
      S=>note(slide(S,"path","물길 길이",8,24,"m",4),`6 ÷ ${S.path} = ${Number((6/S.path).toFixed(3))}예요. 같은 흙에서 길이가 두 배면 평균 경사는 절반이에요.`),
      "물이 찬 흙에서 천천히 흐를 때, 같은 단면을 지나는 물의 양은 경사에 거의 비례해요."),
    stepOf("흙이 빠질 때","출구의 물빛을 살펴요","물이 작은 알갱이를 쓸어 가면 빈 통로가 안쪽으로 자랄 수 있어요. 관처럼 길이 나는 현상이 <b>파이핑</b>이에요.",
      S=>note(choose(S,"dirty","출구 모습","맑은 물","흙이 섞인 물"),S.dirty?"흙이 빠져나오는지, 물의 양도 늘었는지 확인해요.":"물빛만으로 판단하지 않고 양도 기록해요."),
      "빗물이 섞여도 흐려질 수 있어요. 갑자기 변했다면 관리자가 원인을 조사해요."),
    stepOf("막는 벽","벽 아래로 돌아가게 해요","땅속에 물이 잘 통하지 않는 <b>차수벽</b>을 넣어요. 물이 벽을 따라 내려갔다 다시 올라온다고 생각해요.",
      S=>note(slide(S,"cut","벽 깊이",0,8,"m",2),`곧은 길 18m에 왕복 ${2*S.cut}m를 더하면 ${18+2*S.cut}m예요. 평균 경사는 약 ${(6/(18+2*S.cut)).toFixed(2)}예요.`),
      "길이를 어림한 그림이에요. 실제 물길은 휘고 벽 끝에서는 경사가 커질 수 있어요."),
    stepOf("빼내는 관","물은 보내고 흙은 남겨요","커피 거름종이처럼 흙을 붙잡는 필터로 <b>배수관</b>을 감싸요. 모인 물이 빠지면 주변 수압도 줄어요.",
      S=>note(choose(S,"pipe","배수 시설","없음","필터와 관"),S.pipe?"관을 따라 정해진 출구로 물이 나가요.":"물은 흙 속을 지나 아래쪽 지표로 나와요."),
      "필터의 틈이 너무 크면 흙도 빠지고, 너무 작으면 막히기 쉬워요."),
    stepOf("들어 올리기","바닥도 물이 밀어요","바닥 밑 물이 위로 미는 압력을 <b>양압력</b>이라고 해요. 상류 끝에서 물기둥 높이 1m마다 9.8kPa로 계산해요.",
      S=>note(slide(S,"press","물기둥",1,8,"m"),`상류 끝은 9.8 × ${S.press} = <b>${num1(9.8*S.press)}kPa</b>예요. 댐이 바닥을 누르는 힘이 줄어요.`),
      "그림은 하류 끝에서 압력이 0까지 고르게 줄어드는 예예요. 실제 분포는 배수 상태에 따라 달라져요."),
    stepOf("관측 기록","오늘 값만 보면 놓쳐요","수위가 같았던 네 날의 배수량이에요. 앞선 세 날에는 1분에 2L, 2L, 3L였어요. 오늘 값을 바꿔 봐요.",
      S=>note(choose(S,"read","오늘 배수량","2L/분","4L/분","8L/분"),`첫날의 ${[1,2,4][S.read]}배예요. 수압계 기록과 물빛도 함께 비교해요.`),
      "배수량이 줄어도 관이 막혔을 수 있어요. 비와 수위, 계측기 상태를 함께 살펴요.")
  ]);

  seep.steps[6].legend=EX+" 실제 설계에 쓸 수 없어요.";
  const moves=["들어가기","입구 닫기","물 맞추기","출구 열기","나가기"];
  const rise=S=>S.step===0?S.diff:4;
  const amount=S=>200*rise(S);
  function canal(S){
    const s=S.step,i=S.stage,rev=s===2&&S.down,high=30+rise(S)*18;
    const full=s===2?Boolean(rev)!==(i>=3):s===1?S.full:s===0?0:1;
    const lowOpen=s===2?(rev?i>=4:i<2):s===1&&!full;
    const highOpen=s===2?(rev?i<2:i>=4):s===1&&full;
    const mid=full?high:30,lift=s===6&&S.method;
    const B=[box("bed",-296,592,16,"dark",-16),water("low",-296,176,30),
      water("high",120,176,high),box("back",-120,240,134,"",0,14,-70)];
    if(lift){
      B.push(box("post",-23,46,78,"dark"),box("tray",-113,226,10,"sun",78),water("mid",-113,226,20,88));
    }else B.push(water("mid",-106,212,mid),gate("lo",-113,lowOpen?88:0,112,lowOpen?248:160),
      gate("hi",113,highOpen?156:0,112,highOpen?316:160));
    const pos=s===6&&!lift?-55:s===0?-205:s===2?(rev?-1:1)*(i===0?-205:i===5?205:0):0;
    const ship={...part("civil1Boat","ship",pos,0),z:pos<0?30:pos>0?high:mid};
    B.push(ship);
    const W=[],L=[under(B[1],"낮은 쪽"),under(B[2],"높은 쪽")];
    if(s===2&&i===2) W.push(arrow(rev?[[0,60,96],[-146,60,24]]:[[156,60,96],[0,60,24]],"acc",1.4));
    if(s===3){const clock=part("clock","time",0,-165);B.push(clock);L.push(above(clock,num1(amount(S)/S.rate)+"초"));}
    if(s===4) for(let j=0;j<S.trips;j++) B.push(water("batch"+j,-230+j*106,92,68,0,76));
    if(s===4) L.length=0;
    if(s===4) for(const b of B.filter(b=>b.id.startsWith("batch"))) b.y=104;
    if(s===5){
      B.push(box("tank",-82,164,10,"dark",20,94,103));
      if(S.save) B.push({...water("saved",-82,164,S.save,30,94),y:103});
      L.splice(0,2,under(B.at(-1),"저장 "+S.save+"%"));
    }
    if(s===6&&!lift){
      B.find(b=>b.id==="mid").w=106;
      B.find(b=>b.id==="mid").h=66;
      ship.z=66;
      B.push(gate("extra",6,0),water("upperRoom",13,93,106));
    }
    return {B,L,W,V:[[-296,-66,142],[296,66,-18]]};
  }
  const lock=lesson("lock","배를 올리는 물 계단","배를 띄운 채 두 물길을 이어요.","운하 갑문 갑실 통항 저수조 선박 승강기",
    {diff:3,full:0,down:0,stage:0,rate:10,trips:2,save:25,method:1},
    [["높이가 다른 물길",0],["갑문 조작",2],["물과 시간",3],["절약과 승강기",5]],
    S=>[["높이 차",rise(S)+"m"],...(S.step>=3&&S.step<=5?[["새로 쓸 물",num(amount(S)*(S.step===4?S.trips:S.step===5?1-S.save/100:1))+"m³",1]]:[])],canal,[
    stepOf("두 물길","물 위에도 계단이 필요해요","엘리베이터처럼 배를 위아래로 옮기는 물의 방을 떠올려요. 두 물길을 그냥 이으면 높은 쪽 물이 쏟아져요.",
      S=>note(slide(S,"diff","두 수면의 차이",1,6,"m"),`낮은 쪽에서 온 배는 수면과 함께 ${S.diff}m 올라가야 해요.`),
      "강에 댐이나 보가 있어도 옆에 배가 오르내릴 물길을 따로 만들 수 있어요."),
    stepOf("문과 방","수면이 맞는 쪽만 열어요","양쪽 문 사이의 방은 <b>갑실</b>, 배를 옮기는 이 시설은 <b>갑문</b>이에요. 양쪽 수면 차이가 크면 문이 큰 힘을 받아요.",
      S=>note(choose(S,"full","방 안 수위","낮은 쪽과 맞춤","높은 쪽과 맞춤"),`${S.full?"높은":"낮은"} 쪽 문을 열었어요. 반대쪽 문은 닫혀 있어요.`),
      "그림처럼 들어 올리는 문도 있고 두 짝이 양옆으로 열리는 문도 있어요."),
    stepOf("직접 통과","배를 반대편으로 보내 봐요","배가 들어오면 입구부터 닫아요. 두 문이 닫힌 사이 작은 물길로 물을 채우거나 빼서 출구 쪽에 맞춰요.",
      S=>note(act("advance",moves[S.stage]||"다시 하기")+act("reverse",S.down?"올라가기 연습":"내려가기 연습",1),
        [S.down?"높은 쪽에서 출발해요.":"낮은 쪽에서 출발해요.","배가 방 안에 들어왔어요.",S.down?"낮은 쪽으로 물을 빼요.":"높은 쪽에서 물을 받아요.","출구 양쪽의 수면이 같아졌어요.","출구가 열렸어요.","통과했어요! 방향을 바꿔 봐요."][S.stage]),
      "큰 문과 별도로 물이 드나드는 통로에 밸브를 달아 물살을 조절해요."),
    stepOf("채울 시간","물의 양을 유량으로 나눠요","폭 1m, 길이 200m인 단면으로 봐요. 수면을 4m 올리려면 200 × 1 × 4 = 800m³가 필요해요.",
      S=>note(slide(S,"rate","평균 유량",5,20,"m³/s",5),`800 ÷ ${S.rate} = <b>${num1(800/S.rate)}초</b> 동안 물을 채워요.`),
      "물높이가 맞아 갈수록 흐름이 약해질 수 있어요. 문을 움직이고 배가 드나드는 시간은 따로 더해요."),
    stepOf("한 방 분량","다시 낮추면 물은 어디로 갈까요?","한 번 채운 물을 낮은 쪽으로 빼요. 방 바닥까지 비우지 않아도 수면 차이만큼의 물이 아래로 옮겨 가요.",
      S=>note(slide(S,"trips","채웠다 빼는 횟수",1,5,"회"),`위에서 아래로 800 × ${S.trips} = <b>${num(800*S.trips)}m³</b>가 옮겨 가요.`),
      "앞의 물덩이 하나가 한 번에 옮긴 양이에요. 배가 밀어낸 물과 새는 물은 뺐어요."),
    stepOf("물 아끼기","뺀 물을 옆에 모아 둬요","방에서 뺀 물 일부를 옆 <b>저수조</b>에 두었다가 다음에 채울 때 먼저 돌려받아요.",
      S=>note(slide(S,"save","다시 쓰는 비율",0,50,"%",25),`800m³ 중 ${8*S.save}m³를 다시 써서 위에서는 ${800-8*S.save}m³만 받아요.`),
      "여러 높이에 저수조를 두면 물높이 차로 주고받을 수 있어요. 펌프로 퍼 올리는 방법도 있어요."),
    stepOf("다른 방법","배를 담은 통째로 들어요","큰 배에 맞춰 방을 넓히면 필요한 물도 늘어요. 높이 차가 큰 곳에서 쓸 두 방법을 견줘요.",
      S=>note(choose(S,"method","올리는 방법","여러 갑실","선박 승강기"),S.method?"배가 뜬 수조를 기계로 들어 올려요.":"방을 계단처럼 이어 한 번에 오르는 높이를 나눠요."),
      "승강기는 균형추로 수조 무게를 상쇄해 동력을 줄일 수 있어요. 배 크기와 무게에 맞춰 시설을 정해요.")
  ],{advance:S=>{S.stage=(S.stage+1)%6;},reverse:S=>{S.down=1-S.down;S.stage=0;}});
  return [reserv,spill,seep,lock];
})();
