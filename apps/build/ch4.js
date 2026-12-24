"use strict";
SIZE.build4Tower=[106,90,190];
ART.build4Tower=(w,d,h,o)=>{
  const {cut=0,solar=0,garden=false}=o;
  let s="";
  const rows=Math.max(1,Math.floor(h/24)),pitch=h/rows;
  for(let j=0;j<rows;j++){
    const z=j*pitch+5,c=j===o.lit?MAT.sun[1]:MAT.acc[2];
    for(let i=0;i<4;i++){
      s+=onF(5+i*(w-cut)/4,z,(w-cut)/4-8,pitch-10,d,c);
      s+=onR(5+i*(d-cut)/4,z,(d-cut)/4-8,pitch-10,w,c);
    }
  }
  const windows=s;
  if(cut){
    // 깎은 모서리의 세로 면과 지붕
    s=pg([[0,d,0],[w-cut,d,0],[w-cut,d,h],[0,d,h]],MAT.white[1])+
      pg([[w,0,0],[w,d-cut,0],[w,d-cut,h],[w,0,h]],MAT.white[2])+
      pg([[w-cut,d,0],[w,d-cut,0],[w,d-cut,h],[w-cut,d,h]],MAT.steel[1])+
      pg([[0,0,h],[w,0,h],[w,d-cut,h],[w-cut,d,h],[0,d,h]],MAT.white[0])+windows;
  }else s=cube(0,0,0,w,d,h,MAT.white)+windows;
  if(garden)s+=cube(4,4,h,w-8,d-8,6,MAT.green);
  else if(solar)for(let i=0;i<solar;i++)s+=cube(6+i%5*19,6+Math.floor(i/5)*20,h,17,18,4,MAT.acc);
  else s+=cube(12,12,h,28,24,10,MAT.steel);
  return s;
};
SIZE.build4Sample=[190,80,120];
ART.build4Sample=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.steel);
  if(o.depth!=null){
    s+=onF(0,0,o.depth*4,h,d,MAT.card[0]);
    for(let j of [32,87])s+=onF(96,j-4,8,8,d,o.depth>=25?MAT.bad[1]:MAT.navy[1]);
  }else{
    const paths=[[[95,0],[91,34],[99,48],[94,73]],[[22,0],[58,26],[61,40],[104,71],[112,93]],[[40,120],[32,87],[42,74],[39,38],[50,0]]];
    s+=line(paths[o.kind||0].map(([x,z])=>[x,d,z]),o.warn?MAT.bad[1]:MAT.navy[2],o.warn?5:3);
    if(o.patch)s+=cube(0,d,0,w,9,30,o.patch===1?MAT.navy:MAT.acc)+ico("shield","F",95,d+9,15,23);
  }
  return s;
};

const [WIND,TALL,ENERGY,UPKEEP]=(()=>{
  const note=KEEP.quake.legend;
  // 단계마다 독립된 입력을 두고 그림과 풀이가 같은 계산을 써요.
  function step(n,h,b,r,key,label,initial,choices,model){
    const [lo,hi,inc,u]=choices, slider=typeof lo==="number";
    const read=S=>model(S[key]);
    return {n,h,b:"<p>"+b+"</p>",r,legend:note+" "+(slider?SIM:EX),k:"직접 해보기",key,initial,
      c:S=>ctl(slider?range(label,key,S[key],lo,hi,inc,S[key]+u,lo+u,hi+u):picks(label,key,choices,S[key]))+"<p>"+read(S).why+"</p>",
      hud:S=>[read(S).hud],scene:S=>read(S).scene};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:note+" "+SIM,
      init:()=>({step:0,...Object.fromEntries(steps.map(t=>[t.key,t.initial]))}),
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  const result=(label,value,why,B,L=[],W=[],V=[])=>({hud:[label,String(value),1],why,scene:{B,L,W,V}});
  const house=(x=0,y=0,o={})=>part("build4Tower","house",x,y,o);
  const bar=(id,x,y,w,d,h,m,z=0)=>part("bar",id,x,y,{w,d,h,m,z});
  const arrow=(p,tone="acc",dur=1.5)=>({p,tone,arrow:1,flow:go2(dur,tone)});
  const gust=(v,z,y=0,end=-60)=>arrow([[-250,y,z],[end,y,z]],"acc",25/v);
  const pressure=v=>.5*1.2*v*v;
  const wind=lesson("wind","바람이 미는 힘","바람의 빠르기와 건물 모양을 바꿔 봐요.","풍압 돌풍 소용돌이 가속도 풍동",[
    step("풍압","두 배 빠르면 네 배로 밀어요","우산을 들고 뛰면 손잡이가 더 세게 밀려요. 바람이 미는 압력의 기준인 <b>동압</b>은 공기 밀도에 풍속의 제곱을 곱한 뒤 반으로 나눠요.","공기 밀도는 약 1.2 kg/m³로 잡았어요. 실제 벽의 풍압은 모양과 방향에 따라 달라요.","speed","풍속",20,[10,40,5," m/s"],v=>{
      const a=house(),q=pressure(v),b=bar("q",200,0,58,58,q/5,"sun");
      return result("동압",q+" Pa","0.5 × 1.2 × "+v+"² = <b>"+q+" Pa</b>예요. 10 m/s일 때의 "+q/60+"배예요.",[a,b],[under(a,"바람 받는 벽"),under(b,"동압")],seq(4,i=>gust(v,30+40*i)),[[200,0,220]]);
    }),
    step("높이","위로 갈수록 바람이 빨라져요","골목에서는 이웃집이 바람을 막아 줘요. 지붕 위로 올라가면 바람을 막을 물체가 줄어요.","10 m에서 초속 10 m로 놓고 높이 비율의 0.2제곱을 곱한 예예요. 주변 지형에 따라 달라요.","level","바람을 재는 높이",50,[10,100,10," m"],v=>{
      const a=house(0,0,{h:240,lit:v/10-1}),speed=10*(v/10)**.2;
      return result("풍속",num1(speed)+" m/s","노란 층의 동압은 약 "+num(pressure(speed))+" Pa예요. 10 m에서는 60 Pa예요.",[a],[under(a,"높이 "+v+" m")],[gust(speed,v*2.4-12)]);
    }),
    step("골목","좁은 틈으로 바람이 몰려요","호스 끝을 좁히면 물줄기가 빨라지죠. 건물 사이를 통과하는 공기 양이 같다면 좁은 길에서 더 빨라져요.","거리에서는 공기가 지붕 위나 양옆으로도 돌아가요.","lane","건물 간격",0,["넓게","좁게"],i=>{
      const d=i?74:140,a=house(0,d,{h:125}),b={...house(0,-d,{h:125}),id:"other"};
      return result("바람길",i?"좁아요":"넓어요",i?"가운데로 모인 바람이 보행자를 세게 밀 수 있어요.":"두 건물 사이에 바람이 지날 자리가 넉넉해요.",[a,b],[under(a,"골목 입구")],[-1,0,1].map(k=>arrow([[-230,k*78,10],[-60,k*(d-55),10],[90,k*(d-55),10],[220,k*78,10]],"acc",i?1:2)));
    }),
    step("소용돌이","바람과 나란히만 흔들릴까요?","깃발이 좌우로 펄럭이듯 건물 뒤에도 <b>소용돌이</b>가 번갈아 생겨요. 양쪽 압력이 달라져 옆힘이 생겨요.","옆힘이 반복되는 박자가 건물의 고유 주기와 가까우면 흔들림이 커질 수 있어요.","eddy","소용돌이가 생기는 쪽",0,["가까운 면","먼 면"],i=>{
      const k=i?-1:1,a=house(-60,k*10);
      return result("옆힘",i?"먼 쪽으로":"가까운 쪽으로","바람은 그대로 불어도 낮은 압력이 생기는 쪽이 바뀌면 옆힘도 뒤집혀요.",[a],[under(a,"바람을 받는 건물")],[gust(20,90,0,-125),arrow(seq(31,j=>[130+(80-j*2)*Math.cos(j*.31),k*(52+(65-j*1.7)*Math.sin(j*.31)),85])),{...arrow([[-60,0,210],[-60,k*145,210]],"sun"),over:1}]);
    }),
    step("모서리","모서리를 비스듬히 잘라 봐요","각진 모서리에서는 바람이 벽을 따라가지 못하고 떨어져 나가요. 끝을 깎으면 바람이 갈라지는 자리도 달라져요.","어느 모양이 유리한지는 바람 방향을 바꿔 가며 시험해요.","corner","모서리 모양",0,["직각","깎기"],i=>{
      const a=house(0,0,{cut:i*28});
      return result("모서리",i?"빗면":"직각",i?"빗면을 지나며 뒤쪽 소용돌이가 약해질 수 있어요.":"뾰족한 끝에서 바람길이 급하게 꺾여요.",[a],[under(a,"지붕 모양을 보세요")],[arrow([[240,0,110],[75,0,110],[65,45-i*22,110],[50-i*24,60,110],[-180,120-i*50,110]])]);
    }),
    step("몸의 느낌","같은 거리도 빠르면 더 느껴요","그네가 방향을 바꿀 때 몸이 쏠리죠. 옥상이 양쪽으로 5 cm씩 매끈한 파도처럼 움직일 때 <b>가속도</b>를 구해 봐요.","사인파의 최대 가속도는 진폭 × (2π ÷ 주기)²이에요. 사람마다 느끼는 정도가 달라요.","cycle","한 번 왕복하는 시간",4,[2,8,1,"초"],t=>{
      const acc=.05*(2*Math.PI/t)**2,a=house(0,0,{h:240}),b=part("person","visitor",24,10,{z:240});
      return result("최대 가속도",acc.toFixed(3)+" m/s²","주기가 절반이면 최대 가속도는 네 배예요. 노란 화살표 길이를 비교해요.",[a,b],[under(a,"진폭 5 cm")],[{...arrow([[24,10,300],[24+450*acc,10,300]],"sun"),over:1}],[[260,0,300]]);
    }),
    step("바람 굴","작게 지어 바람을 불어 봐요","선풍기처럼 바람을 만드는 <b>풍동</b>에 동네 모형을 넣어요. 바람이 오는 방향을 돌리며 벽의 압력을 재요.","모형에 작은 구멍을 내고 관을 이어 여러 자리의 압력을 함께 재요.","angle","바람이 오는 쪽",0,["왼쪽","앞쪽"],i=>{
      const a=house(0,0,{h:135}),b=part("pad","base",0,0,{w:340,d:300,z:-10});
      return result("측정","벽면 압력",i?"앞에서 불면 앞벽이 바람을 먼저 받아요.":"왼쪽에서 불면 왼쪽 벽부터 바람을 받아요.",[b,a,part("monitor","meter",200,0,{text:i?"앞벽":"왼쪽 벽"})],[under(b,"풍동 모형")],seq(3,j=>i?arrow([[0,220,25+j*38],[0,52,25+j*38]]):gust(20,25+j*38)));
    })
  ]);

  more(KEEP["quake"],{init:{soil:0,stories:10},goals:[["지반과 층수 비교",0]],steps:[
    step("지반","땅에 따라 흔들림이 달라져요","젤리처럼 무른 흙층은 특정 주기의 흔들림을 키울 수 있어요. 같은 흔들림이 아래에서 올라오는 두 땅을 비교해요.","2017년 포항 지진에서는 아래층이 열린 필로티의 약한 기둥과 물 찬 모래땅이 힘을 잃는 액상화가 문제로 드러났어요.","soil","표면의 흙층",0,["단단한 땅","무른 땅"],i=>{
      const B=[bar("rock",0,0,310,128,30,"navy"),bar("soil",0,0,300,120,60,i?"card":"steel",30)];
      for(let j=0;j<3;j++){
        for(let k of [-1,1])B.push(rod("post"+j+k,[k*79+j*(5+i*10),90+j*73],[k*79+(j+1)*(5+i*10),151+j*73],{y:-12,t:24}));
        B.push(bar("floor"+j,(j+1)*(5+i*10),0,220,80,12,j===2?"sun":"navy",151+j*73));
      }
      return result("지표 흔들림",i?"커진 예":"비교 기준",i?"흙층의 박자가 맞아 지표가 더 크게 움직인 예예요.":"단단한 땅에서도 흔들림은 전해져요.",B,[under(B[0],"기반암")],[{p:[[0,55,90],[0,55,345]],over:1}]);
    }),
    step("층수와 주기","높은 집의 박자를 어림해요","긴 자 끝을 튕기면 천천히 떨려요. 비슷한 뼈대의 건물도 높아질수록 대체로 천천히 흔들려요.","층마다 높이가 비슷한 건물의 어림법이에요. 실제 주기는 무게와 뼈대의 뻣뻣함에도 달려요.","stories","층수",10,[5,30,5,"층"],n=>{
      const B=seq(n,j=>bar("deck"+j,0,0,120,78,9,j===n-1?"sun":"steel",j*12));
      return result("어림 주기",(n*.1).toFixed(1)+"초",n+"층 × 0.1초 = "+(n*.1).toFixed(1)+"초예요. 지반의 박자와 비교해 보세요.",B,[under(B[0],n+"층")],[],[[0,0,370]]);
    })
  ]});

  const floorLoad=10000,pressureLimit=10000;
  const lift=n=>Math.ceil(n/5),columns=n=>n*floorLoad/pressureLimit;
  function frame(mode){
    const B=[];
    for(let j=0;j<5;j++){
      const z=j*62;
      B.push(bar("core"+j,0,0,54,50,62,mode===0?"sun":"acc",z));
      for(let k of [-1,1])for(let l of [-1,1]){
        B.push(bar("col"+j+k+l,k*85,l*52,12,12,62,mode===1?"sun":"navy",z));
        if(mode===1)B.push(bar("rim"+j+k+l,k*36,l*52,10,12,62,"sun",z));
      }
      if(mode===3&&j===3)for(let k of [-1,1]){
        B.push(rod("arm"+k,[0,z+6],[85*k,z+55],{y:38,t:14,width:12,tone:"sun"}));
        B.push(bar("tie"+k,k*43,45,86,13,9,"sun",z));
      }
      B.push(bar("slab"+j,0,0,190,118,8,mode===1?"sun":"steel",z+54));
    }
    return B;
  }
  function plan(n,full){
    const B=[bar("plan",0,0,320,240,9,"teal")],side=Math.sqrt(columns(n)/8)*8;
    for(let j=0;j<lift(n);j++)B.push(bar("shaft"+j,(j%4-1.5)*28,Math.floor(j/4)*28-28,24,24,30,"sun",9));
    if(full){
      B.push(bar("stairs",0,70,160,40,14,"steel",9));
      for(let i=0;i<8;i++)B.push(bar("post"+i,i<4?-146:146,(i%4-1.5)*65,side,side,36,"navy",9));
    }
    return B;
  }
  const tall=lesson("tall","높이 올리기","건물이 높아지면 맨 아래층은 어떻게 달라질까요?","기둥 심 코어 튜브 아웃리거 승강기 펌프",[
    step("기둥 굵기","아래로 갈수록 짐이 쌓여요","책을 포개면 맨 아래 책이 가장 세게 눌려요. 층마다 기둥 여덟 개가 10,000 kN을 똑같이 나눠 받는다고 해요.","1 m²에 10,000 kN씩 받는다고 가정해요. 기둥 무게와 옆힘은 뺐어요.","loadFloors","받치는 층수",20,[5,60,5,"층"],n=>{
      const w=Math.sqrt(columns(n)/8)*36,B=[bar("post",0,0,w,w,180,"navy"),bar("cap",0,0,160,145,15,"steel",180)];
      return result("기둥 하나",columns(n)/8+" m²","한 기둥의 짐은 "+num(n*floorLoad/8)+" kN이에요. 이 힘을 10,000으로 나누면 단면 넓이가 나와요.",B,[under(B[0],"기둥 단면")],[arrow([[0,0,225+n*2],[0,0,198]],"sun")]);
    }),
    step("가운데 심","가운데 벽을 한데 묶어요","연필심처럼 건물 가운데를 관통하는 벽 묶음을 <b>코어</b>라고 해요. 계단실 둘레의 벽을 이어 옆힘을 받아요.","바닥판이 바람의 힘을 코어로 전하고 코어는 기초로 넘겨요.","coreView","살펴볼 곳",0,["뼈대 전체","심만 보기"],i=>{
      const B=frame(0).filter(b=>!i||b.id.startsWith("core"));
      return result("옆힘의 길","심 → 기초",i?"노란 벽이 층마다 끊기지 않고 이어져요.":"각 층의 바닥이 노란 심에 붙어 있어요.",B,[under(B[0],"코어",{dy:106})],[gust(20,260,0,-110)]);
    }),
    step("바깥 관","테두리 전체가 힘을 받아요","속 빈 종이관도 잘 휘지 않죠. 바깥 기둥을 촘촘히 세우고 보로 단단히 이으면 큰 <b>튜브</b>처럼 일해요.","테두리 기둥이 촘촘하면 창을 낼 수 있는 폭도 달라져요.","tube","바깥 뼈대",0,["네 모서리","촘촘한 관"],i=>result("기둥 배치",i?"촘촘해요":"성겨요",i?"노란 기둥과 가로보가 옆힘을 나눠 받아요.":"모서리만 세우면 기둥 사이가 멀어요.",frame(i?1:2),[],[gust(25,180,0,-110)])),
    step("잇는 팔","팔을 뻗어 바깥 기둥을 잡아요","균형을 잡으려고 팔을 벌리듯 심과 바깥 기둥을 잇는 뼈대가 <b>아웃리거</b>예요.","큰 팔은 한 층 높이를 차지하기도 해서 기계실과 자리를 맞춰요.","arms","심과 기둥",0,["팔 없이","팔 잇기"],i=>result("잇는 팔",i?"연결":"없음",i?"심이 기울려 할 때 양쪽 기둥이 눌리거나 당겨지며 버텨요.":"팔을 이으면 심이 바깥 기둥의 힘을 더 빌릴 수 있어요.",frame(2+i),[],[gust(30,285,0,-112)])),
    step("승강기","승강기 길은 몇 칸일까요?","위층으로 가는 엘리베이터도 아래층을 지나가요. 다섯 층마다 한 대씩 두고 한 대가 3 m × 3 m를 쓴다고 해요.","실제로는 이용자 수와 기다리는 시간, 운행 구역을 따져 대수를 정해요.","elev","건물 층수",25,[5,60,5,"층"],n=>result("승강기 통로",lift(n)*9+" m²","노란 칸 "+lift(n)+"개 × 9 m²예요. 문 앞에서 기다릴 자리도 따로 필요해요.",plan(n,false),[under(plan(n,false)[0],"맨 아래층")])),
    step("물 보내기","물을 나눠서 끌어올려요","릴레이처럼 중간에서 물을 받아 다시 올려요. 층 높이는 3 m, 펌프 한 단이 맡을 높이는 최대 45 m로 잡아요.","실제 구역은 수도꼭지에 필요한 압력과 관에서 잃는 압력까지 따져요.","water","올라갈 층수",35,[5,60,5,"층"],n=>{
      const count=Math.ceil(n/15),a=house(0,0,{h:n*5}),B=[a],W=[];
      for(let j=0;j<count;j++){
        B.push(bar("pump"+j,115,0,32,32,14,"sun",75*j));
        W.push(arrow([[115,0,75*j+14],[115,0,Math.min(n*5,75*j+75)]]));
      }
      return result("펌프",count+"단",n*3+" m를 45 m로 나눠요. 조금이라도 남으면 한 단 더 필요해요.",B,[under(a,"급수 구역")],W);
    }),
    step("남는 넓이","높이 쌓으면 한 층은 좁아져요","맨 아래층 1,200 m²에서 계단과 복도 100 m², 기둥과 승강기 자리를 빼요. 초록색이 남는 자리예요.","앞서 쓴 기둥과 승강기 가정을 이었어요. 실제 배치에 따라 비율은 달라져요.","total","전체 층수",40,[5,60,5,"층"],n=>{
      const usable=1100-columns(n)-lift(n)*9,B=plan(n,true);
      return result("남는 비율",pct(usable/1200),"남색 기둥 "+columns(n)+" m²와 노란 통로 "+lift(n)*9+" m²까지 빼면 "+usable+" m²가 남아요.",B,[under(B[0],"아래층 평면")]);
    })
  ]);

  const pv=area=>area*.2*1200;
  const pair=(a,b,l,r)=>[under(a,l),under(b,r)];
  const energy=lesson("zero-energy","에너지를 덜 쓰는 집","열이 드나드는 길을 찾고 한 해 전기 장부를 맞춰요.","난방 열 회수 태양광 패시브 하우스 녹색 지붕",[
    step("열 장부","들어온 열과 나간 열을 적어요","용돈을 적듯 열을 기록해요. 한 시간에 햇빛과 사람에게서 3 kWh를 얻어요. 실내 온도를 유지하려면 얼마를 보태야 할까요?","벽과 가구에 저장되는 열의 변화는 뺐어요.","loss","한 시간에 잃는 열",6,[3,9,1," kWh"],v=>{
      const a=house(),b=bar("in",-200,0,55,55,60,"sun"),c=bar("out",200,0,55,55,v*20,"acc");
      return result("필요한 난방",v-3+" kWh",v+"에서 3을 빼면 난방으로 채울 양이 나와요.",[a,b,c],pair(b,c,"얻은 열","잃은 열"),[link(b,a,{flow:go2()}),link(a,c,{flow:go2(2,"acc")})]);
    }),
    step("숨은 난방","방 안에도 열원이 있어요","겨울 낮에 난방을 꺼도 방이 따뜻할 때가 있죠. 창으로 들어온 햇빛도 사람과 기계가 내는 열도 한몫해요.","여름에는 같은 열 때문에 냉방이 더 필요할 수 있어요.","source","한 시간 동안",0,["햇빛","사람","기계"],i=>{
      const b=i?part(i===1?"person":"laptop","source"+i,-180,0):bar("window",-180,0,100,10,130,"sun"),a=house(60);
      return result("얻은 열",["2 kWh","0.1 kWh","0.3 kWh"][i],["창을 통과한 빛 2 kW가 방 안에서 열로 바뀐 예예요.","한 사람이 방에 100 W의 열을 보탠 예예요.","300 W를 쓰는 기계의 에너지가 방 안에서 열로 남은 예예요."][i],[b,a],pair(b,a,["햇빛","사람","기계"][i],"방 안"),[link(b,a,{flow:go2(2,"sun",[6,1,3][i])})]);
    }),
    step("열 회수","나가는 공기의 열을 받아요","환기할 때 따뜻한 공기를 버리기 아깝죠. <b>열교환기</b>는 두 공기가 따로 지나가면서 열을 건네게 해요.","팬이 쓰는 전기와 틈새로 새는 공기는 뺐어요.","rate","열 회수율",70,[0,90,10,"%"],v=>{
      const a=bar("ex",0,0,120,120,85,"steel"),b=bar("saved",210,0,52,52,3+2*v,"sun");
      return result("되찾은 열",v/10+" kWh","환기로 잃을 10 kWh 중 "+v+"%를 받으면 "+(100-v)/10+" kWh만 보태면 돼요.",[a,b],pair(a,b,"열교환기","되찾은 열"),[arrow([[-210,32,92],[135,32,92]],"sun"),arrow([[135,-32,92],[-210,-32,92]])]);
    }),
    step("태양광","지붕에서 전기를 만들어요","한 해에 판 1 m²마다 햇빛 에너지 1,200 kWh가 닿아요. <b>태양광 발전</b>으로 20%를 전기로 바꾼다고 해요.","그늘과 온도, 전기를 바꾸는 장치에서 생기는 손실은 뺐어요.","area","판 넓이",30,[5,100,5," m²"],v=>{
      const a=house(0,0,{solar:v/5,h:110}),b=bar("electric",200,0,60,60,pv(v)/120,"sun");
      return result("한 해 발전량",num(pv(v))+" kWh",v+" × 1,200 × 0.2 = "+num(pv(v))+" kWh예요.",[a,b],pair(a,b,"한 칸 5 m²","전기"),[link(a,b,{flow:go2()})]);
    }),
    step("전기 균형","쓰는 만큼 맞춰 보세요","전기로만 생활하는 집이 한 해에 12,000 kWh를 써요. 앞에서 쓴 판으로 이만큼 만들어 볼까요?","연간 합계가 같아도 밤에는 전기를 받아 써야 할 수 있어요.","balance","판 넓이",35,[10,90,5," m²"],v=>{
      const diff=pv(v)-12000,a=bar("use",-100,0,86,80,150,"navy"),b=bar("electric",100,0,86,80,pv(v)/80,diff?"sun":"green");
      return result("발전량",num(pv(v))+" kWh",diff?num(Math.abs(diff))+" kWh가 "+(diff>0?"남아요. 판을 줄여 보세요.":"모자라요. 판을 늘려 보세요."):"딱 맞아요! 두 막대 높이가 같아요.",[a,b],pair(a,b,"사용량","발전량"),[],[[100,0,280]]);
    }),
    step("난방 기준","집 크기를 맞춰 견줘요","한 해 난방에 필요한 열을 바닥 넓이로 나눠요. <b>패시브 하우스</b> 기준의 한 예는 연간 1 m²당 15 kWh 이하예요.","난방 수요만 비교했어요. 인증에는 공기가 새는 정도 등 다른 조건도 있어요.","heat","100 m² 집의 연간 난방 수요",1800,[500,3000,100," kWh"],v=>{
      const a=bar("target",-110,0,70,70,120,"navy"),b=bar("demand",110,0,70,70,v*.08,v<=1500?"green":"sun");
      return result("난방 수요",v/100+" kWh/m²·년",num(v)+" ÷ 100 = "+v/100+"이에요. 예시 기준 "+(v<=1500?"이내예요.":"위예요."),[a,b],pair(a,b,"기준 예시","우리 집"));
    }),
    step("여름 그늘","햇빛을 바깥에서 막아요","양산처럼 나무가 햇빛을 가려요. 지붕에 심은 식물은 물을 수증기로 내보내며 주변 열도 가져가요.","옥상에 흙을 올릴 때는 젖은 흙의 무게와 방수 상태를 전문가가 확인해요.","shade","식물 자리",0,["창가","옥상"],i=>{
      const a=house(0,0,{h:95,garden:i}),B=[a];
      if(!i)B.push(bar("trunk",0,115,16,16,60,"card"),bar("leaves",0,115,86,86,46,"green",56),bar("crown",0,115,59,59,21,"green",102));
      return result("가리는 곳",i?"지붕":"창",i?"옥상 식물이 지붕 표면에 닿는 햇빛을 줄여요.":"여름 잎이 무성하면 창으로 드는 햇빛이 줄어요.",B,[under(a,i?"녹색 지붕":"그늘 나무",{dy:145})],seq(3,j=>arrow([[j*30-30,180,235],[j*30-30,i?0:115,i?108:125]],"sun")));
    })
  ]);
  const sample=o=>part("build4Sample","sample",0,0,o);
  const upkeep=lesson("upkeep","오래 쓰고 고치기","변화를 기록하고 고칠 순서와 비용을 따져 봐요.","균열 중성화 철근 보강 탄소섬유 점검 재사용",[
    step("금의 모양","금이 어디서 시작됐나요?","발자국처럼 콘크리트의 금도 단서를 남겨요. 보에 생긴 <b>균열</b>의 방향과 시작점을 비교해요.","모양만으로 원인이나 안전을 단정할 수 없어요. 멀리서 발견한 변화를 관리자에게 알려요.","crack","보의 금",0,["가운데 세로","끝 쪽 대각선"],i=>{
      const a=sample({kind:i,z:40});
      return result("살필 힘",i?"엇갈림":"휨",i?"받침 가까운 빗금은 양쪽이 어긋나는 힘과 관련될 수 있어요.":"가운데 아래에서 시작한 금은 보가 휘며 밑이 당겨진 흔적일 수 있어요.",[a,bar("left",-75,0,30,60,40,"navy",0),bar("right",75,0,30,60,40,"navy",0)],[under(a,"금이 시작된 곳",{dy:135})]);
    }),
    step("철근과 녹","겉에서부터 보호막이 약해져요","이산화탄소가 들어오면 콘크리트의 알칼리성이 줄어요. 이 <b>중성화</b>가 철근까지 닿으면 물과 산소가 있을 때 녹슬기 쉬워요.","깊이는 3 × √연수 mm로 가정해요. 재료와 습도에 따라 달라져요.","years","지난 시간",25,[1,100,1,"년"],v=>{
      const depth=3*Math.sqrt(v),a=sample({depth});
      return result("중성화 깊이",num1(depth)+" mm","왼쪽에서 "+(depth>=25?"25 mm 지점의 철근까지 닿았어요.":"25 mm 떨어진 철근까지 아직 남았어요.")+" 시간이 네 배면 깊이는 두 배예요.",[a],[under(a,"갈색은 중성화된 곳")]);
    }),
    step("보강","당겨지는 쪽에 힘을 보태요","옷에 천을 덧대듯 보에 재료를 더해요. <b>보강</b>할 때는 기존 콘크리트와 새 재료가 함께 힘을 받아야 해요.","벽을 헐거나 구조를 바꾸는 판단은 늘 전문가 몫이에요.","patch","전문가가 검토할 재료",0,["탄소섬유","철판"],i=>{
      const a=sample({patch:i+1});
      return result("보강재",i?"철판":"탄소섬유",i?"철판은 당김에 강하지만 무게와 녹을 고려해요.":"탄소섬유는 가볍고 섬유 방향으로 당기는 힘에 강해요.",[a],[under(a,"아래쪽 보강 띠")]);
    }),
    step("우선순위","점검표에서 급한 곳을 찾아요","복도 천장 조각이 들떠 있고 벽지 색도 바랬어요. 사람이 다칠 수 있는 곳부터 표시해 보세요.","위험한 곳에는 접근하지 않고 관리자에게 바로 알려 전문가가 살피게 해요.","priority","먼저 알릴 곳",0,["벽지 변색","천장 들뜸"],i=>{
      const a=bar("paper",-120,0,110,15,125,i?"steel":"sun"),b=bar("ceiling",120,0,140,100,12,i?"bad":"steel",130);
      return result("우선 확인",i?"낙하 위험":"다시 골라요",i?"맞아요. 떨어질 수 있는 조각부터 알려요.":"색이 바랜 곳보다 머리 위에서 떨어질 물체가 더 급해요.",[a,b,rod("loose",[75,130],[148,102],{width:9,t:40,y:10,tone:"bad"})],[under(a,"벽지"),under(b,"천장",{dy:140})]);
    }),
    step("비용 비교","앞으로 쓸 돈까지 더해요","고치면 처음 2억 원에 해마다 2천만 원, 새로 지으면 처음 5억 원에 해마다 5백만 원이 든다고 해요.","두 방안이 같은 기간 안전하게 쓰인다고 가정해요. 물가 변화와 이자는 뺐어요.","termYears","사용 기간",15,[5,30,5,"년"],v=>{
      const fix=20000+2000*v,fresh=50000+500*v,a=bar("fix",-115,0,80,80,fix/300,"teal"),b=bar("fresh",115,0,80,80,fresh/300,"sun");
      return result("총비용 비교",fix===fresh?"같아요":fix<fresh?"수리가 저렴":"신축이 저렴","고치면 "+num(fix)+"만 원, 새로 지으면 "+num(fresh)+"만 원이에요.",[a,b],pair(a,b,"수리","신축"));
    }),
    step("다시 쓰기","재료마다 갈 길이 달라요","헌 집의 문도 크기와 상태가 맞으면 다시 달 수 있어요. 원래 모양대로 쓰는 <b>재사용</b>과 재료로 바꾸는 재활용을 구별해요.","철거와 재료 분리는 전문가가 맡아요. 오염 여부와 품질도 확인해요.","reuse","나온 재료",0,["멀쩡한 문","콘크리트 조각"],i=>{
      const a=house(-150,0,{h:110}),B=[a];
      if(i)for(let j=0;j<9;j++)B.push(bar("stone"+j,110+j%3*32,Math.floor(j/3)*32-32,29,28,15+j%4*7,"steel"));
      else B.push(bar("door",140,0,80,10,150,"card"),bar("handle",165,9,10,8,8,"navy",70));
      return result("갈 곳",i?"재활용":"재사용",i?"잘게 부수고 골라낸 뒤 길을 깔 때 밑재료로 쓸 수 있어요.":"문짝을 그대로 쓰면 새 문을 만들 재료를 아껴요.",B,[under(a,"헌 건물")],[arrow([[-75,0,10],[75,0,10]])]);
    }),
    step("정기 점검","같은 자리의 기록을 이어요","키를 벽에 표시하듯 날짜와 위치를 남기면 변화를 찾기 쉬워요. 같은 보를 찍은 두 기록을 넘겨 보세요.","정기 점검 사이에도 갑자기 금이 커지거나 처짐이 보이면 가까이 가지 말고 즉시 알려요.","record","점검 기록",0,["지난번","이번"],i=>{
      const a=sample({warn:i}),b=part("doc","log",210,0,{h:80,w:65});
      return result("기록",i?"폭 증가":"첫 관찰",i?"같은 자리의 금이 더 벌어졌어요. 전문가에게 두 기록을 함께 전해요.":"위치와 방향, 폭을 적어 다음 점검의 기준으로 삼아요.",[a,b],pair(a,b,"같은 보","점검표"));
    })
  ]);
  return [wind,tall,energy,upkeep];
})();
