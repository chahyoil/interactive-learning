"use strict";

// 위에서 들여다본 발전기. 코일은 둘레에 고정하고 자석만 축과 함께 돌려요.
SIZE.power1Rotor=[172,172,94];
ART.power1Rotor=(w,d,h,o)=>{
  const c=w/2,r=w*.46,z=h*.42;
  let s=cyl(c,c,0,r,z,MAT.navy)+disc(c,c,z,r*.94,MAT.steel)+disc(c,c,z,r*.7,MAT.navy[2]);
  const point=(a,l,t,H)=>[c+l*Math.cos(a)-t*Math.sin(a),c+l*Math.sin(a)+t*Math.cos(a),H];
  const strip=(a,l,u,t,H,m)=>{
    const v=[point(a,l,-t,H),point(a,u,-t,H),point(a,u,t,H),point(a,l,t,H)];
    return pg(v.map(([x,y,b])=>[x,y,b-6]),m[2])+pg(v,m[1]);
  };
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, m=o.three?[MAT.acc,MAT.sun,MAT.bad][Math.floor(i/4)]:MAT.sun;
    s+=strip(a,r*.71,r*.97,r*.16,z+9,m);
    for(let j=-1;j<=1;j++) s+=line([point(a,r*.72,j*r*.08,z+10),point(a,r*.96,j*r*.08,z+10)],m[0],2);
  }
  const n=o.poles||2;
  for(let i=0;i<n;i++){
    const a=(o.deg||0)*Math.PI/180+i*2*Math.PI/n;
    s+=strip(a,n>4?r*.39:0,r*.61,Math.min(.18,1.1/n)*r,z+17,i%2?MAT.navy:o.weak?MAT.off:MAT.bad);
  }
  return s+cyl(c,c,z+17,r*.115,h-z-17,MAT.steel)+disc(c,c,h,r*.06,MAT.navy[1]);
};

SIZE.power1Wheel=[162,162,100];
ART.power1Wheel=(w,d,h,o)=>{
  const c=w/2,r=w*.46;
  let s=cyl(c,c,0,r*.5,12,MAT.navy)+cyl(c,c,12,10,45,MAT.steel);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5+(o.deg||0)*Math.PI/180;
    const pt=(l,t,z)=>[c+r*(l*Math.cos(a)-t*Math.sin(a)),c+r*(l*Math.sin(a)+t*Math.cos(a)),z];
    const b=o.bend ? .28 : 0;
    s+=pg([pt(.18,-.06,56),pt(.91,b-.14,50),pt(.91,b+.13,65),pt(.18,.06,65)],MAT[o.m||"teal"][1])
      +pg([pt(.18,.06,65),pt(.91,b+.13,65),pt(.8,b+.18,74),pt(.2,.09,73)],MAT.steel[0]);
  }
  return s+cyl(c,c,52,19,28,MAT.navy)+cyl(c,c,80,10,20,MAT.sun);
};

SIZE.power1Core=[168,72,154];
ART.power1Core=(w,d,h,o)=>{
  let s=cube(0,16,0,w,40,22,MAT.navy);
  for(const [x,n,m] of [[16,o.left,MAT.sun],[112,o.right,MAT.acc]]){
    s+=cube(x,16,22,40,40,h-44,MAT.steel);
    for(let i=0;i<n;i++) s+=cube(x-12,5,26+i*100/n,64,62,90/n,o.st==="off"?MAT.off:m);
  }
  for(let i=0;i<4;i++) s+=cube(0,16,h-24+i*6,w,40,6,MAT.navy);
  return s;
};

const [GENERATOR,TURBINE,TRANSFORMER,POWERUNIT]=(()=>{
  const sin=a=>Math.sin(a*Math.PI/180), fmt=v=>String(Math.round(v*100)/100);
  const slider=(S,key,name,min,max,step,u)=>range(name,key,S[key],min,max,step,S[key]+u,min+u,max+u);
  const choose=(S,key,name,opts)=>picks(name,key,opts,S[key]);
  const rotor=(x,deg=30,o={})=>part("power1Rotor","rotor",x,0,{deg,...o});
  const wheel=(x,o={})=>part("power1Wheel","wheel",x,0,{bend:true,...o});
  const building=(x,on=true)=>part("tower","home",x,0,{st:on?"ok":"off"});
  const bar=(x,h,m="acc",id="amount")=>part("bar",id,x,0,{h:Math.max(3,h),m,grow:1});
  const path=(B,names,rate=1)=>({B,L:B.map((b,i)=>i%2?above(b,names[i],{dy:-50}):under(b,names[i])),
    W:B.slice(1).map((b,i)=>link(B[i],b,rate?{flow:go2(1.8/rate)}:{}))});
  const page=(n,h,b,r,read,scene)=>({n,h,b:"<p>"+b+"</p>",r,k:"직접 해보기",legend:SIM,
    c:S=>{const [controls,answer]=read(S);return ctl(controls)+"<p>"+answer+"</p>";},
    hud:S=>read(S)[2],scene});
  const lesson=(id,title,sub,key,defaults,goals,steps)=>({id,title,sub,key,legend:SIM,
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
    acts:{turn:(S,dt)=>{S.deg=(S.deg+dt*90)%360;}},
    goals,steps,hud:S=>steps[S.step].hud(S)});
  // 화면에 수평인 시간축. 각 곡선과 표시점은 같은 함수로 계산해요.
  function waves(a,values,title,base={}){
    const B=base.B||[],L=base.L||[],W=base.W||[], colors=["acc","sun","bad"];
    const pt=(t,v)=>[20+t*.5,-40-t*.5,106+v];
    W.push({p:[pt(0,0),pt(360,0)],tone:"mute"});
    values.forEach((f,i)=>{
      W.push({p:seq(121,j=>pt(j*3,f(j*3))),tone:colors[i]});
      const [x,y,z]=pt(a,f(a));
      B.push({...part("bar","mark"+i,x,y,{w:9,d:9,h:10,m:colors[i]}),z:z-5});
    });
    L.push({id:"wave",x:110,y:-130,z:205,dy:-24,text:title});
    return {B,L,W,V:[pt(0,98),pt(360,-98)]};
  }
  function coil(n,iron,a,peak,external=false){
    const B=[],W=[];
    if(iron) B.push({id:"core",x:-208,y:-36,z:87,w:176,d:72,h:48,tone:"dark"});
    else if(!external) for(const sign of [-1,1]){
      const x=-120+sign*32*sin(a+90),z=110+sign*32*sin(a);
      B.push(rod("pole"+sign,[x-32,z],[x+32,z],{width:30,y:-14,t:28,rot:a*Math.PI/180,tone:sign>0?"acc":"dark"}));
    }
    for(let i=0;i<n;i++){
      const x=-180+i*120/(n-1);
      W.push({p:[[x,53,26],[x,-53,26],[x,-53,192],[x,53,192]],tone:"sun"},
        {p:[[x,53,192],[x,53,26]],tone:"sun",over:1});
    }
    return waves(a,[t=>peak*7*sin(t)],"한 바퀴",{B,W,L:[{id:"coil",x:-120,y:0,z:208,dy:-38,text:iron?"철심과 코일":"코일 "+n+"바퀴"}]});
  }
  more(KEEP["induction"],{init:{turns:4,iron:1,phase:90},goals:[["감은 수와 철심",0],["파형에서 순간 전압 읽기",2]],steps:[
    page("감은 수","고리를 더 감으면 어때요?","줄다리기처럼 각 고리에 생긴 전압이 힘을 보태요. 같은 방향으로 감고 한 바퀴마다 최대 1.5 V가 생긴다고 해 봐요.",
      "각 고리를 지나는 자기장이 똑같이 변할 때예요. 많이 감으면 전선도 길어져 저항이 커져요.",
      S=>[slider(S,"turns","감은 수",2,8,2,"바퀴"),"최대 전압은 1.5 × "+S.turns+" = <b>"+1.5*S.turns+" V</b>예요.",[["감은 수",S.turns],["최대 전압",1.5*S.turns+" V",1]]],
      S=>coil(S.turns,false,90,1.5*S.turns)),
    page("철심","자기장이 지나갈 길을 내요","코일 속에 쇠로 만든 <b>철심</b>을 넣으면 자기장이 모여요. 코일을 지나는 자기장의 변화가 두 배가 되는 예를 살펴봐요.",
      "그림은 바깥에서 변하는 자기장을 걸어 준 코일이에요. 변화가 커지는 정도는 재료와 모양에 따라 달라요.",
      S=>[choose(S,"iron","코일 안",["빈 공간","철심"]),"같은 네 바퀴라도 최대 전압이 <b>"+(3+3*S.iron)+" V</b>로 나타나요.",[["변화 크기",1+S.iron+"배"],["최대 전압",3+3*S.iron+" V",1]]],
      S=>{const v=coil(4,S.iron,90,3+3*S.iron,true);if(!S.iron) v.L[0].text="빈 코일";v.L[1].text="한 주기";return v;}),
    page("파형 읽기","꼭대기와 골의 높이를 읽어요","가운데 선이 0 V예요. 한 바퀴 동안 가장 높은 점과 낮은 점을 찾아보세요. 두 점 사이의 전압 차는 얼마나 될까요?",
      "부호는 어느 쪽 단자의 전압이 더 높은지 알려 줘요. 전압계의 두 선을 바꾸면 부호도 뒤집혀요.",
      S=>[slider(S,"phase","회전각",0,360,15,"°"),"지금은 <b>"+fmt(6*sin(S.phase))+" V</b>예요. 꼭대기와 골의 차는 6 − (−6) = 12 V예요.",[["순간 전압",fmt(6*sin(S.phase))+" V",1],["최대와 최소의 차","12 V"]]],
      S=>coil(4,false,S.phase,6))
  ]});

  const spin=S=>playBtn("turn","천천히 돌리기",16);
  const genWave=(S,count,peak=6)=>{
    const g=rotor(-152,S.deg,{three:count===3,weak:peak<6});
    return waves(S.deg,seq(count,i=>t=>7*peak*sin(t-i*120)),count===3?"세 상의 전압":"한 상의 전압",{B:[g],L:[under(g,"회전자와 고정자")]});
  };
  const force=kw=>kw*1000/(2*Math.PI*50*.5);
  const gen=lesson("generator","발전기 속","축을 돌리는 힘이 어떻게 세 갈래 전기가 될까요?","회전자 고정자 삼상 위상 전자석 토크 부하",
    {deg:30,triple:1,field:2,kw:100,mw:40,size:0},[["도는 부분과 멈춘 부분",0],["세 상의 파형",2],["부하와 돌리는 힘",4],["발전소 규모",6]],[
    page("축과 코일","가운데만 돌아요","회전목마 둘레에 서서 지나가는 말을 보듯, 바깥 코일이 자석의 변화를 받아요. 도는 자석 쪽이 <b>회전자</b>, 고정한 코일 쪽이 <b>고정자</b>예요.",
      "큰 발전기에서는 고정된 코일에서 전기를 꺼내면 굵은 전선을 회전시키지 않아도 돼요.",
      S=>[spin(S),"빨간 극을 따라가 보세요. 바깥의 노란 고리는 제자리에 있어요.",[["축의 각도",Math.floor(S.deg)+"°",1]]],
      S=>{const g=rotor(0,S.deg,{w:228,d:228,h:126});return {B:[g],L:[above(g,"중앙의 회전자",{dy:-65}),under(g,"둘레의 고정자")]};}),
    page("코일 세 묶음","세 번에 나눠 지나가요","자석 한 쌍을 둘러싼 코일을 세 묶음으로 나눠요. 각 묶음이 만드는 교류를 한 상이라 해요. 셋을 함께 쓰면 <b>삼상 교류</b>예요.",
      "그림은 묶음마다 색을 달리했어요. 실제로는 여러 홈에 코일을 나눠 감아요.",
      S=>[choose(S,"triple","출력을 볼 코일",["한 묶음","세 묶음"]),S.triple?"세 곡선의 최댓값은 같아도 꼭대기에 닿는 때가 달라요.":"전압 한 줄이 한 바퀴에 한 번 출렁여요.",[["파형 수",1+2*S.triple+"개",1]]],
      S=>genWave(S,1+2*S.triple)),
    page("120도 차이","꼭대기가 차례로 와요","한 주기 360°를 셋으로 나누면 120°예요. 파형이 이만큼씩 뒤따라와요. 이런 어긋남을 <b>위상차</b>라고 해요.",
      "세 상에 같은 저항을 하나씩 연결하면 한 상의 전력이 줄 때 다른 상이 채워 전체 전력이 일정해져요.",
      S=>[slider(S,"deg","회전각",0,360,15,"°"),"90°, 210°, 330°에서 어느 상이 6 V에 닿는지 보세요.",seq(3,i=>["ABC"[i]+"상",fmt(6*sin(S.deg-i*120))+" V",1])],
      S=>genWave(S,3)),
    page("전자석","전류로 자석의 세기를 바꿔요","회전자에 전선을 감고 직류를 흘리면 <b>전자석</b>이 돼요. 회전 속도를 그대로 두고 전류만 바꿔 보세요.",
      "부하를 연결하지 않고 철심이 자기장을 더 받아들일 여유가 있을 때, 전압은 전류에 거의 비례해요.",
      S=>[slider(S,"field","전자석 전류",1,4,1," A"),"1 A마다 최대 전압이 3 V씩 커지는 모형이에요.",[["최대 전압",S.field*3+" V",1],["회전","초당 1회"]]],
      S=>genWave(S,1,S.field*3)),
    page("부하","전기를 뽑을수록 축이 무거워요","전기를 쓰는 기기를 <b>부하</b>라고 해요. 전류가 흐르면 회전을 방해하는 힘이 생겨요. 초당 50바퀴 도는 축을 계속 밀어 봐요.",
      "손실은 무시했어요. 축에서 0.5 m 떨어진 점이 1초에 가는 거리로 전력(W)을 나누면 그 점을 미는 힘(N)이 돼요.",
      S=>[slider(S,"kw","부하 전력",0,200,25," kW"),"반지름 0.5 m인 바퀴 가장자리를 약 <b>"+num(force(S.kw))+" N</b>으로 밀어야 해요.",[["출력",S.kw+" kW"],["힘","약 "+num(force(S.kw))+" N",1]]],
      S=>path([wheel(-230),rotor(0),building(230,S.kw>0)],["약 "+num(force(S.kw))+" N","발전기",S.kw+" kW"],S.kw/100)),
    page("연료","늘어난 힘은 어디서 올까요?","연료 에너지의 40%를 전기로 바꾸는 화력 발전소예요. 한 시간 동안 더 많은 전기를 만들려면 연료도 더 들어가요.",
      "1 MW는 1,000 kW예요. 실제로는 출력에 따라 효율도 달라지고, 가동을 준비할 때도 연료를 써요.",
      S=>[slider(S,"mw","전기 출력",20,100,20," MW"),"한 시간치 연료 에너지는 "+S.mw+" ÷ 0.4 = <b>"+S.mw*2.5+" MWh</b>예요.",[["연료",S.mw*2.5+" MWh"],["전기",S.mw+" MWh",1]]],
      S=>path([bar(-220,S.mw*2,"sun","fuel"),rotor(0),bar(220,S.mw*.8)],["연료","효율 40%","전기"],S.mw/50)),
    page("규모 비교","몇 대를 모아야 같을까요?","가정용 발전기 한 대의 출력을 5 kW로 잡아 봐요. 발전소 한 곳과 같은 출력을 내려면 몇 대가 필요할까요?",
      "두 쪽 다 표시된 출력을 내는 순간을 견줘요. 작은 발전기 여러 대를 실제로 연결하는 방법은 따로 필요해요.",
      S=>{const m=[10,100,500][S.size];return [choose(S,"size","발전소 출력",["10 MW","100 MW","500 MW"]),num(m*1000)+" kW ÷ 5 kW = <b>"+num(m*200)+"대</b>예요.",[["발전소",m+" MW"],["가정용",num(m*200)+"대",1]]];},
      S=>{const a=rotor(-154,30,{w:90,d:90,h:65}),b=part("tower","plant",135,0,{w:164,d:120,h:100+S.size*52,m:"steel"});return {B:[a,b],L:[under(a,"가정용 5 kW"),above(b,"발전소 "+[10,100,500][S.size]+" MW",{dy:-65})]};})
  ]);
  const rpm=(f,p)=>120*f/p;
  const speedScene=(f,p)=>{
    const g=rotor(0,0,{poles:p}),t=wheel(-232),m=part("monitor","meter",232,0,{data:seq(81,i=>.5+.43*sin(i*f*.15))});
    return path([t,g,m],[num(rpm(f,p))+" rpm",p+"극",f+" Hz"],rpm(f,p)/2400+.4);
  };
  const turbine=lesson("turbine","돌리는 힘과 주파수","날개가 도는 속도와 전압의 박자를 맞춰 봐요.","터빈 극 수 동기 속도 rpm 주파수 Hz 위상",
    {src:0,bend:1,f:60,poles:2,slow:12,diff:1,input:1,sync:0},[["날개가 받는 힘",0],["회전수 계산",2],["박자와 속도 조절",5],["연결 조건",7]],[
    page("날개를 밀기","무엇이 축을 돌릴까요?","물레방아처럼 흐름의 힘으로 축을 돌리는 장치가 <b>터빈</b>이에요. 축의 반대쪽에는 발전기의 회전자가 달려 있어요.",
      "터빈은 흐름의 에너지를 회전으로 바꾸고, 발전기는 회전을 전기 에너지로 바꿔요.",
      S=>[choose(S,"src","날개를 지나는 것",["물","증기","바람"]),["높은 곳에서 내려온 물이 날개를 밀어요.","뜨거운 증기가 팽창하며 날개를 밀어요.","바람이 긴 날개를 스치며 돌려요."][S.src],[["발전 방식",["수력","증기 터빈","풍력"][S.src],1]]],
      S=>{const t=wheel(-75,{m:["acc","steel","teal"][S.src]}),g=rotor(160),v=path([t,g],["터빈","발전기"]);v.W.push({p:[[-310,0,60],[-150,0,60]],arrow:1,tone:"acc",flow:go2()});v.V=[[-310,0,60]];return v;}),
    page("날개 모양","흐름이 꺾이면 힘을 받아요","날개가 물의 방향을 바꾸면 물도 날개를 반대쪽으로 밀어요. 같은 양의 물이 들어올 때 나가는 방향을 바꿔 봐요.",
      "들어온 방향의 속도 성분이 얼마나 줄었는지가 중요해요. 실제 날개는 물이 튀거나 소용돌이치는 것도 줄여요.",
      S=>[choose(S,"bend","물이 나가는 방향",["그대로","직각으로"]),S.bend?"앞으로 가던 물을 옆으로 꺾어 앞으로 미는 힘을 받아요.":"속력과 방향이 그대로면 물에서 얻는 힘은 0이에요.",[["꺾인 각도",90*S.bend+"°",1]]],
      S=>({B:[wheel(0,{bend:S.bend})],W:[{p:[[-230,54,84],[0,54,84],S.bend?[0,200,84]:[230,54,84]],tone:"acc",arrow:1,over:1,flow:go2()}],V:[[-235,54,84],[235,54,84],[0,200,84]]})),
    page("분당 회전수","자석의 극을 세어 봐요","전압이 1초에 반복되는 횟수가 <b>주파수</b>예요. N극과 S극 한 쌍이 지나갈 때 한 주기가 생겨요. 60 Hz에 맞춰 봐요.",
      "rpm은 1분 동안 도는 바퀴 수예요. 초를 분으로 바꾸는 60에 한 쌍의 극 수 2를 곱해서 120이 나와요.",
      S=>[pickN("극 수","poles",[2,4,6],S.poles,"극"),"120 × 60 ÷ "+S.poles+" = <b>"+num(rpm(60,S.poles))+" rpm</b>이에요.",[["한 바퀴",S.poles/2+"주기"],["분당 회전",num(rpm(60,S.poles))+"회",1]]],
      S=>speedScene(60,S.poles)),
    page("50과 60","같은 발전기를 더 빨리 돌려요","두 극짜리 발전기예요. 전압이 한 번 오르내리는 데 걸리는 시간은 1초를 주파수로 나누면 돼요.",
      "한국 전력망은 60 Hz를 써요. 50 Hz를 쓰는 지역에서는 같은 극 수의 발전기를 더 느리게 돌려요.",
      S=>[pickN("주파수","f",[50,60],S.f," Hz"),"120 × "+S.f+" ÷ 2 = <b>"+num(rpm(S.f,2))+" rpm</b>이에요.",[["한 주기",num1(1000/S.f)+" ms"],["분당 회전",num(rpm(S.f,2))+"회",1]]],
      S=>speedScene(S.f,2)),
    page("느린 축","커다란 물레도 60 Hz를 내요","물의 흐름에 맞춰 천천히 도는 수력 발전기가 있어요. 둘레에 극을 많이 놓으면 한 바퀴에도 여러 쌍이 지나가요.",
      "터빈과 발전기를 한 축에 바로 이은 예예요. 기어를 끼우면 두 축이 다른 속도로 돌 수도 있어요.",
      S=>[pickN("큰 회전자의 극 수","slow",[8,12,24],S.slow,"극"),"초당 "+120/S.slow+"바퀴 × "+S.slow/2+"쌍 = <b>60 Hz</b>예요.",[["회전수",rpm(60,S.slow)+" rpm",1]]],
      S=>{const g=rotor(100,0,{poles:S.slow,w:252,d:252,h:130});return path([wheel(-190),g],[rpm(60,S.slow)+" rpm",S.slow+"극"],12/S.slow);}),
    page("같은 박자","처음에만 맞으면 될까요?","두 사람이 나란히 걷다가 한 사람이 조금 빨라지면 발이 어긋나요. 전압도 주파수가 다르면 처음에 맞춘 위상이 달라져요.",
      "전력망에 직접 연결한 동기 발전기는 같은 전기 박자를 따라가요. 극 수가 다르면 축의 회전수는 달라도 돼요.",
      S=>[choose(S,"diff","발전기 주파수",["60 Hz","61 Hz"]),"0.5초 뒤에는 전력망보다 "+(S.diff?"반 주기 앞서요.":"앞서거나 뒤처지지 않아요."),[["전력망","60 Hz"],["위상차",S.diff*180+"°",1]]],
      S=>waves(180,[t=>74*sin(t),t=>74*sin((t-180)*(60+S.diff)/60+180+180*S.diff)],"0.5초 뒤의 한 주기",{B:[rotor(-150)],L:[],W:[]})),
    page("속도 조절","물이 너무 많이 들어오면요?","아직 전력망과 연결하지 않은 수력 터빈이에요. 돌리는 힘과 회전을 막는 힘이 같아지도록 물길의 문을 조절해 보세요.",
      "속도를 재서 물이나 증기의 양을 바꾸는 장치를 조속기라고 해요. 힘이 같아지면 그때의 속도를 유지해요.",
      S=>[choose(S,"input","문을 여는 정도",["작게","중간","크게"]),["저항이 더 커서 느려져요.","두 힘이 같아 속도가 유지돼요.","미는 힘이 더 커서 빨라져요."][S.input],[["미는 힘",(S.input+1)*10+" N"],["저항","20 N"],["차이",(S.input-1)*10+" N",1]]],
      S=>path([bar(-220,50*(S.input+1),"acc","push"),wheel(0),bar(220,100,"sun","resist")],["미는 힘","같은 반지름","막는 힘"],0)),
    page("연결 전","두 파형을 포개 봐요","발전기와 전력망의 전압 크기와 주파수, 세 상의 순서를 맞췄어요. 마지막으로 같은 상의 꼭대기가 겹치도록 위상차를 골라 보세요.",
      "위상이 크게 어긋난 채 연결하면 큰 전류가 흐르고 축이 충격을 받아요. 실제 설비는 동기 검정 장치로 조건을 확인해요.",
      S=>[choose(S,"sync","위상차",["180°","90°","0°"]),S.sync===2?"두 곡선이 한 줄로 겹쳐 연결 조건이 맞아요.":"두 전압이 달라 차단기를 열어 둬요.",[["위상차",180-90*S.sync+"°"],["조건",S.sync===2?"일치":"불일치",1]]],
      S=>waves(90,[t=>78*sin(t),t=>78*sin(t+180-90*S.sync)],"전력망과 발전기",{B:[part("breaker","switch",-140,0,{open:S.sync===2?0:1})],L:[],W:[]}))
  ]);

  const core=(left,right,off=false)=>part("power1Core","core",0,0,{left,right,st:off?"off":"ok"});
  function circuit(a,b,v,u,off=false){
    const m=part("monitor","source",-225,0,{data:seq(61,i=>off ? .8 : .5+.4*sin(6*i))});
    return path([m,core(a,b,off),building(225,!off)],[v,"철심과 두 코일",u],off?0:1);
  }
  const transformer=lesson("transformer","전압을 바꾸는 변압기","두 코일의 감은 수로 전압과 전류를 바꿔 봐요.","변압비 승압 강압 교류 직류 철손 동손",
    {side:0,n:8,mult:2,ac:0,line:1,local:1,eff:98},[["두 코일과 감은 수",0],["전력과 전류",2],["교류가 필요한 까닭",4],["발전소에서 동네까지",5],["열 손실",7]],[
    page("두 코일","전선이 떨어져 있어도 전해져요","두 고리가 한 손잡이를 잡듯, <b>변압기</b>의 두 코일은 철심을 함께 써요. 한쪽의 교류가 철심 속 자기장을 바꾸면 다른 쪽에 전압이 생겨요.",
      "철심은 자기장이 두 코일을 함께 지나도록 길을 내요. 그림에서 노란 쪽이 입력, 파란 쪽이 출력이에요.",
      S=>[choose(S,"side","살펴볼 곳",["입력","출력"]),S.side?"출력 코일 양 끝에 전압이 생겨요.":"입력 코일에 교류 전압을 걸어요.",[["선택",S.side?"출력 코일":"입력 코일",1]]],
      S=>{const c=core(5,5),m=part("monitor","scope",S.side?225:-225,0,{data:seq(61,i=>.5+.4*sin(i*6))});return S.side?path([c,m],["변압기","출력"]):path([m,c],["입력","변압기"]);}),
    page("감은 수 비","한 바퀴에 몇 V일까요?","입력 쪽을 400번 감고 200 V를 걸어요. 손실이 없다면 한 바퀴당 0.5 V예요. 출력 쪽도 한 바퀴마다 같은 전압이 생겨요.",
      "그림의 띠 하나가 100바퀴예요. 출력 전압은 입력 전압에 출력 감은 수를 곱하고 입력 감은 수로 나눠요.",
      S=>[slider(S,"n","출력 쪽 띠",2,10,1,"개"),"200 × "+S.n*100+" ÷ 400 = <b>"+50*S.n+" V</b>예요.",[["출력 감은 수",S.n*100+"회"],["출력",50*S.n+" V",1]]],
      S=>circuit(4,S.n,"200 V",50*S.n+" V")),
    page("전력 보존","전압을 올려도 전력은 같아요","변압기는 에너지를 만들지 않아요. 손실이 없는 모형에 1 kW를 넣으면 전압을 몇 배로 바꿔도 나오는 전력은 1 kW예요.",
      "양쪽 기둥의 높이는 전력이에요. 연결한 기기가 출력에서 1 kW를 쓸 때를 가정했어요.",
      S=>[pickN("전압 배수","mult",[1,2,4],S.mult,"배"),"출력 전압은 "+100*S.mult+" V예요. 한 시간에 전달하는 에너지는 1 kWh예요.",[["입력","1 kW"],["출력","1 kW",1]]],
      S=>path([bar(-220,130,"sun","in"),core(2,S.mult*2),bar(220,130)],["1 kW",100*S.mult+" V","1 kW"])),
    page("전류","전압과 반대로 바뀌어요","전기 난로처럼 전압과 전류의 박자가 같은 기기에 1,000 W를 보내요. 전류는 전력을 전압으로 나누면 구할 수 있어요.",
      "교류의 전압과 전류는 실효값으로 계산해요. 모터처럼 두 박자가 어긋나면 역률도 따져야 해요.",
      S=>[pickN("전압 배수","mult",[1,2,4],S.mult,"배"),"1,000 W ÷ "+100*S.mult+" V = <b>"+10/S.mult+" A</b>예요.",[["입력","10 A"],["출력",10/S.mult+" A",1]]],
      S=>path([bar(-220,160,"sun","in"),core(2,S.mult*2),bar(220,160/S.mult)],["10 A",100*S.mult+" V",10/S.mult+" A"])),
    page("교류와 직류","변화가 멎으면 어떻게 될까요?","뒤집히는 교류와 한 방향으로 일정하게 흐르는 직류를 비교해요. 철심 속 자기장이 변해야 출력에 전압이 생겨요.",
      "직류도 켜고 끄는 순간에는 변화가 생겨요. 직류 전원 장치는 빠른 스위칭으로 변화를 만들어 변압기를 쓰기도 해요.",
      S=>[choose(S,"ac","입력 전류",["교류","일정한 직류"]),S.ac?"자기장이 일정해진 뒤에는 출력 전압이 0 V예요.":"자기장이 계속 바뀌어 출력에도 교류가 생겨요.",[["출력",S.ac?"0 V":"교류",1]]],
      S=>circuit(5,5,S.ac?"직류":"교류",S.ac?"0 V":"교류",S.ac)),
    page("발전소 앞","멀리 보내기 전에 올려요","발전소에서 나온 20 kV를 더 높은 전압으로 바꾸는 일을 <b>승압</b>이라고 해요. 같은 전력을 보낼 때 전류가 얼마나 줄까요?",
      "전류가 작으면 전선에서 열로 잃는 에너지가 줄어요. 높은 전압을 견디는 절연도 필요해요.",
      S=>[choose(S,"line","보낼 전압",["20 kV","100 kV","200 kV"]),"입력 전류가 500 A라면 출력은 <b>"+500/[1,5,10][S.line]+" A</b>예요.",[["전압 비",[1,5,10][S.line]+"배"],["전류",500/[1,5,10][S.line]+" A",1]]],
      S=>path([rotor(-230),core(1,[1,5,10][S.line]),bar(230,160/[1,5,10][S.line])],["20 kV",[20,100,200][S.line]+" kV",500/[1,5,10][S.line]+" A"])),
    page("집 앞","기기에 맞게 다시 낮춰요","동네에서는 전압을 낮추는 <b>강압</b>이 필요해요. 축소한 모형에서 입력 2,200 V를 가정용 220 V로 맞춰 보세요.",
      "실제 배전 전압과 변압기 연결 방식은 지역과 건물에 따라 달라요. 집에 도착하기까지 여러 번 낮추기도 해요.",
      S=>[choose(S,"local","입력 대 출력 감은 수",["10 대 1","10 대 2","10 대 5"]),220*[1,2,5][S.local]+" V예요. "+(S.local?"목표보다 높아요. 출력 쪽을 덜 감아 보세요.":"목표에 맞았어요."),[["목표","220 V"],["출력",220*[1,2,5][S.local]+" V",1]]],
      S=>circuit(10,[1,2,5][S.local],"2,200 V",220*[1,2,5][S.local]+" V")),
    page("열 손실","사라진 전력은 열이 돼요","실제 변압기에서는 전선의 저항과 철심 속 자기장의 변화 때문에 열이 나요. 들어온 전력 중 나간 전력의 비율이 <b>효율</b>이에요.",
      "큰 변압기는 기름이나 공기로 열을 옮겨 식혀요. 출력에 기기를 연결하지 않아도 철심에서 손실이 생겨요.",
      S=>[slider(S,"eff","효율",95,99,1,"%"),"100 kW를 넣으면 "+S.eff+" kW가 나오고 <b>"+(100-S.eff)+" kW</b>가 열로 바뀌어요.",[["출력",S.eff+" kW"],["열",100-S.eff+" kW",1]]],
      S=>{const c=core(4,8),a=bar(-225,S.eff*1.6,"acc","out"),b=bar(225,(100-S.eff)*1.6,"bad","heat");return {B:[a,c,b],L:[under(a,"출력"),above(c,"입력 100 kW",{dy:-55}),under(b,"열")],W:[link(c,a,{flow:go2()}),link(c,b,{flow:go2(3,"bad",1)})]};})
  ]);
  const devices=["조명","TV","난로"], watts=[10,100,1500];
  const usage=S=>watts[S.device]*S.hours/1000;
  const bill=k=>1000+Math.min(200,k)*100+Math.max(0,k-200)*200;
  function appliance(S){
    const clock=part("clock","time",0,0,{t:S.hours/12});
    const a=S.device===1?part("monitor","tv",-210,0,{data:seq(21,i=>S.hours ? .5+.35*sin(i*36):0)}):
      S.device===0?{id:"lamp",x:-247,y:-37,z:60,w:74,d:74,h:32,...CYL,tone:S.hours?"sun":"dark"}:
      {id:"heater",x:-262,y:-25,z:0,w:104,d:50,h:112,tone:"dark"};
    const v=path([a,clock,bar(210,usage(S)*10,"sun")],[devices[S.device],S.hours+"시간",fmt(usage(S))+" kWh"],S.hours?1:0);
    if(S.device===0){
      v.B.push({id:"foot",x:-238,y:-28,z:0,w:56,d:56,h:8,...CYL,tone:"dark"},
        {id:"stem",x:-215,y:-5,z:8,w:10,d:10,h:52,...CYL,tone:"dark"});
      v.L[0]=under(a,devices[0],{z:0,dy:64});
    }
    if(S.device===2) for(let i=0;i<5;i++)
      v.B.push({id:"wire"+i,x:-250,y:26,z:15+i*18,w:80,d:4,h:7,tone:S.hours?"sun":"thin"});
    v.V=[[210,0,186]];
    return v;
  }
  const unit=lesson("powerunit","W, kW, kWh 읽기","가전 한 대에서 발전소 한 곳까지 같은 단위로 견줘요.","와트 킬로와트시 전력량 설비 용량 이용률 누진 요금",
    {hours:4,device:1,days:30,daily:10,average:500,k:250},[["전력과 시간",0],["한 달 전력량",2],["발전소와 가구 수",3],["이용률",4],["요금과 가전 선택",5]],[
    page("속도와 양","수도꼭지와 물통을 떠올려요","분당 쏟아지는 물과 물통에 모인 양은 달라요. 지금 쓰는 빠르기는 <b>전력</b>(W), 시간이 지나 쌓인 양은 <b>전력량</b>(kWh)이에요.",
      "1,000 W가 1 kW예요. kWh는 kW에 시간(h)을 곱한 단위라서 시간으로 나누지 않아요.",
      S=>[slider(S,"hours","사용 시간",1,8,1,"시간"),"500 W는 0.5 kW예요. 0.5 × "+S.hours+" = <b>"+S.hours/2+" kWh</b>예요.",[["전력","500 W"],["전력량",S.hours/2+" kWh",1]]],
      S=>path([part("clock","time",-130,0,{t:S.hours/12}),part("bucket","energy",130,0,{n:S.hours,max:8,h:158,w:136,d:136})],[S.hours+"시간",S.hours/2+" kWh"])),
    page("TV 하루","W를 먼저 kW로 바꿔요","100 W짜리 TV를 하루에 몇 시간 보나요? 하루 동안 켜 둔 시간을 모아서 전력량을 구해 봐요.",
      "화면 밝기와 영상에 따라 소비 전력이 달라질 수 있어요. 여기서는 켜진 동안 100 W로 일정하다고 봐요.",
      S=>[slider(S,"hours","하루에 보는 시간",0,12,1,"시간"),"100 ÷ 1,000 × "+S.hours+" = <b>"+fmt(usage(S))+" kWh</b>예요.",[["소비 전력","0.1 kW"],["하루",fmt(usage(S))+" kWh",1]]],appliance),
    page("한 달","온 집의 사용량을 더해요","하루에 냉장고가 1 kWh, 조명과 가전이 5 kWh, 냉방이 4 kWh를 써요. 매일 같다면 검침 기간에 따라 합계가 어떻게 달라질까요?",
      "실제 사용량은 이번 검침값에서 지난 검침값을 빼서 구할 수 있어요. 매일 쓰는 양이 달라도 돼요.",
      S=>[slider(S,"days","검침 기간",28,31,1,"일"),"(1 + 5 + 4) × "+S.days+" = <b>"+10*S.days+" kWh</b>예요.",[["하루","10 kWh"],["기간 합계",10*S.days+" kWh",1]]],
      S=>{const B=[1,5,4].map((v,i)=>bar((i-1)*192,v*S.days,["teal","acc","sun"][i],"use"+i));return {B,L:B.map((b,i)=>under(b,["냉장고 ","가전 등 ","냉방 "][i]+[1,5,4][i]*S.days+" kWh"))};}),
    page("1 GW","하루에 몇 가구 몫일까요?","1 GW는 100만 kW예요. 이 출력으로 24시간 내내 발전하면 2,400만 kWh예요. 한 집의 하루 사용량으로 나눠 봐요.",
      "송전 손실을 무시하고 하루 총량만 비교했어요. 한꺼번에 많이 쓰는 시간까지 감당할 수 있는지는 따로 살펴야 해요.",
      S=>[pickN("한 집의 하루 사용량","daily",[8,10,12,16],S.daily," kWh"),"2,400만 ÷ "+S.daily+" = <b>"+2400/S.daily+"만 가구</b> 몫이에요.",[["출력","1 GW"],["하루 몫",2400/S.daily+"만 가구",1]]],
      S=>path([rotor(-210),building(0),bar(210,1440/S.daily)],["1 GW","한 집 "+S.daily+" kWh",2400/S.daily+"만 가구"])),
    page("이용률","최대로 만들 수 있는 양과 견줘요","<b>설비 용량</b>은 정해진 조건에서 낼 수 있는 출력이에요. 그 출력으로 내내 돌린 양에 비해 실제로 만든 양의 비율이 <b>이용률</b>이에요.",
      "이용률 50%는 절반의 출력으로 하루 내내 돌려도 나와요. 연료에서 전기로 바뀌는 비율인 효율과는 달라요.",
      S=>[slider(S,"average","하루 평균 출력",0,1000,100," MW"),num(S.average*24)+" MWh ÷ 24,000 MWh = <b>"+S.average/10+"%</b>예요.",[["설비 용량","1,000 MW"],["이용률",S.average/10+"%",1]]],
      S=>{const a=bar(-118,180,"steel","cap"),b=bar(118,S.average*.18);return {B:[a,b],L:[under(a,"최대 24,000 MWh"),under(b,"실제 "+num(S.average*24)+" MWh")]};}),
    page("요금표","기준을 넘은 만큼만 더 비싸요","연습용 요금표예요. 기본요금 1,000원에 200 kWh까지는 1 kWh당 100원, 넘는 부분만 200원씩 더해요. 이런 방식을 <b>누진제</b>라고 해요.",
      "실제 청구 금액은 계약과 계절, 세금 등에 따라 달라져요. 여기서는 구간별 계산 방법만 익혀요.",
      S=>[slider(S,"k","월 사용량",0,400,25," kWh"),"1,000 + "+num(Math.min(S.k,200)*100)+" + "+num(Math.max(0,S.k-200)*200)+" = <b>"+num(bill(S.k))+"원</b>이에요.",[["초과분",Math.max(0,S.k-200)+" kWh"],["합계",num(bill(S.k))+"원",1]]],
      S=>{const B=[1000,Math.min(S.k,200)*100,Math.max(0,S.k-200)*200].map((v,i)=>bar(180*(i-1),v/200,["steel","acc","sun"][i],"fee"+i));return {B,L:B.map((b,i)=>under(b,["기본요금","첫 구간","초과 구간"][i]))};}),
    page("가전 고르기","한 시간을 줄인다면요?","조명과 TV, 난로 중 하나를 골라요. 같은 시간만큼 덜 써도 전력량이 얼마나 다르게 줄어드는지 비교해 보세요.",
      "제품마다 소비 전력이 달라요. 꺼졌다 켜지기를 반복하는 기기는 실제로 전기를 쓰는 시간을 따져요.",
      S=>[choose(S,"device","기기",devices)+slider(S,"hours","사용 시간",0,12,1,"시간"),watts[S.device]+" W × "+S.hours+" h ÷ 1,000 = <b>"+fmt(usage(S))+" kWh</b>예요.",[["한 시간 줄일 때",watts[S.device]/1000+" kWh",1]]],appliance)
  ]);
  return [gen,turbine,transformer,unit];
})();
