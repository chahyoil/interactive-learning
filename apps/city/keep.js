/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const example="설명을 위해 단순하게 만든 예시예요.";
const block=(id,x,y,z,w,d,h,tone="",extra={})=>({id,x,y,z,w,d,h,tone,...extra});
const drum=(id,x,y,z,d,h,tone)=>block(id,x-d/2,y-d/2,z,d,d,h,tone,CYL);
const tag=(id,x,y,z,text,dy=-32)=>({id,x,y,z,text,dy});
const slide=(S,label,key,min,max,unit,step=1)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
const run=()=>playBtn("tick","움직이기",16);
const tau=2*Math.PI;
function car(id,x,y,rot,tone){
  const p=[[-.5,-.5],[.36,-.5],[.5,-.32],[.5,.32],[.36,.5],[-.5,.5]];
  return [block(id,x-11,y-6,1,22,12,7,tone,{p,rot}),
    block(id+"r",x-6,y-5,8,12,10,5,"thin",{p,rot})];
}

// 2초마다 한 대가 출발할 수 있어요. 출발한 차는 다음 신호 전에 교차로를 벗어나요.
const L1=(()=>{
  const phase=(S,t)=>t<S.green?0:t<S.green+2?-1:t<22?1:-1;
  function traffic(S){
    const lanes=[[],[]], left=[S.a,S.b];
    for(let t=0;t<S.time;t+=2){
      const i=phase(S,t);
      if(i>=0&&left[i]){ lanes[i].push(t); left[i]--; }
    }
    return {lanes,left};
  }
  function scene(S){
    const B=[block("cross",-22,-22,-6,44,44,6,"dark")],L=[];
    const {lanes}=traffic(S);
    lanes.forEach((times,i)=>{
      const xy=(x,y)=>i?[y,x]:[x,y], tone=i?"sun":"acc";
      for(const sign of [-1,1]){
        const p=sign<0?-250:22;
        B.push(block("road"+i+sign,...xy(p,-22),-6,...xy(228,44),6,"dark"));
        for(let j=0;j<6;j++) B.push(block("edge"+i+sign+j,...xy(p+8+j*37,16),0,...xy(18,3),1,"thin"));
      }
      B.push(block("line"+i,...xy(-30,-20),0,...xy(3,40),1));
      const [x,y]=xy(-104,-48),go=phase(S,S.time)===i;
      B.push(drum("post"+i,x,y,0,7,36,"dark"),block("signal"+i,x-12,y-9,36,24,18,43,"dark"),
        ...[0,1].map(k=>block("lamp"+i+k,x-8,y+9,59-19*k,16,4,16,
          k?(go?"acc":"dark"):(go?"dark":"bad"),WHEEL)));
      L.push(tag("name"+i,...xy(-210,0),32,(i?"노랑":"파랑")+(go?" 출발":" 정지")));
      for(let j=0;j<(i?S.b:S.a);j++){
        let pos=-42-j*28;
        for(const t of times.slice(0,j)) pos+=28*Math.min(1,(S.time-t)/2);
        if(j<times.length) pos+=52*(S.time-times[j]);
        if(pos<239) B.push(...car("c"+i+j,...xy(pos,0),i*Math.PI/2,tone));
      }
    });
    return {B,L,V:[[-260,0,60],[0,-260,60],[260,0,0],[0,260,0]]};
  }
  const adjust=S=>ctl(slide(S,"파랑 길 초록불","green",2,18,"초",2))+
    `<p>노랑 길은 ${20-S.green}초예요. ${traffic(S).left.every(n=>!n)?"두 줄이 다 비었어요.":"남은 차가 있는 길에 시간을 더 줘 보세요."}</p>`;
  return {id:"lights",title:"길과 신호등",sub:"두 줄의 차가 한 교차로를 나눠 써요.",legend:"파란 등은 초록불이에요. "+example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{time:[0,8,24,24,0][S.step],green:S.step===4?14:10,a:S.step>=3?7:5,b:S.step>=3?3:5}),
    acts:{tick:(S,dt)=>{ S.time=(S.time+dt*2)%24; }},
    goals:[["교차로에서 순서를 정하는 이유",0],["초록불과 통과 대수",2],["차가 많은 쪽에 시간 나누기",4]],
    hud:S=>{const {left}=traffic(S);return [["시간",Math.floor(S.time)+"초",0],["파랑 대기",left[0]+"대",1],["노랑 대기",left[1]+"대",1]];},
    steps:[
      {n:"교차로",k:"관찰",h:"가운데 한 곳을 함께 써요",b:"<p>왼쪽의 파란 차와 오른쪽의 노란 차가 곧장 가면 가운데서 만나요. <b>신호등</b>으로 번갈아 출발시켜 봐요.</p>",c:()=>ctl(run()),scene},
      {n:"신호 바꾸기",k:"직접 해보기",h:"두 쪽 다 빨간 때가 있어요",b:"<p>10초와 22초에 멈춰 보세요. 마지막 차가 빠져나가도록 <b>2초씩</b> 두 길 모두 출발을 막아요.</p>",c:S=>ctl(slide(S,"지난 시간","time",0,24,"초")),scene},
      {n:"시간 나누기",k:"직접 해보기",h:"초록불 20초를 나눠요",b:"<p>한쪽에 5대씩 있어요. 초록불이 켜지면 2초마다 한 대씩 출발해요. 한 주기가 끝난 뒤 남은 줄을 비교해요.</p>",c:adjust,scene},
      {n:"출근길",k:"직접 해보기",h:"이번엔 파란 차가 더 많아요",b:"<p>파랑 7대, 노랑 3대예요. 시간을 반씩 주면 한쪽은 텅 비어도 다른 쪽엔 차가 남아요. 모두 보내 볼까요?</p>",c:adjust,scene},
      {n:"확인",k:"직접 해보기",h:"14초와 6초로 달려 봐요",b:"<p>14 ÷ 2는 7대, 6 ÷ 2는 3대예요. 두 줄이 다 비면 처음의 10대로 다시 시작해요.</p>",c:S=>ctl(slide(S,"지난 시간","time",0,24,"초")+run()),scene}
    ]};
})();

// 한 칸은 차 한 대 자리예요. 같은 시각의 앞차 위치로 모든 차의 다음 속도를 구해요.
const L2=(()=>{
  const size=48;
  function advance(S){
    const v=S.cars.map((c,i)=>{
      const front=S.cars[(i+1)%S.n].x+(i===S.n-1?size:0);
      return !i&&S.brake>0?0:Math.min(2,c.v+1,front-c.x-1);
    });
    S.cars.forEach((c,i)=>{c.v=v[i];c.x+=v[i];});
    if(S.brake) S.brake--;
  }
  function reset(S){
    S.f=0; S.brake=0;
    S.cars=Array.from({length:S.n},(_,i)=>({x:Math.floor(i*size/S.n),v:2}));
    for(let i=0;i<size;i++) advance(S);
  }
  const flow=S=>S.cars.reduce((a,c)=>a+c.v,0)/size;
  function scene(S){
    const B=[drum("loop",0,0,-8,412,8,"dark"),drum("park",0,0,0,322,3,"")];
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      B.push(block("stripe"+i,198*Math.cos(a)-2,198*Math.sin(a)-9,0,4,18,1,"thin",{rot:a,p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]}));
    }
    S.cars.forEach(({x,v},i)=>{
      const a=(x-v*(1-S.f))*tau/size;
      B.push(...car("car"+i,182*Math.cos(a),182*Math.sin(a),a+Math.PI/2,!v?"bad":i?"acc":"sun"));
    });
    return {B,V:[[-210,-210,25],[210,210,0],[-210,210,0],[210,-210,0]]};
  }
  const count=S=>ctl(slide(S,"도로 위 차","n",4,36,"대")+run());
  return {id:"jam",title:"막히는 이유",sub:"사고도 신호등도 없는 길에서 차가 멈춰요.",legend:"빨강은 멈춘 차예요. "+example,
    init:()=>({step:0}),enter:S=>{S.nChoice=0;S.n=[8,16,16,24,32][S.step];reset(S);if(S.step===2){S.brake=4;for(let i=0;i<5;i++)advance(S);}},
    changed:S=>{if(S.step===4) S.n=[32,16,28][S.nChoice];reset(S);},acts:{brake:S=>{S.brake=4;advance(S);S.f=0;},tick:(S,dt)=>{S.f+=dt*2;if(S.f>=1){S.f--;advance(S);}}},
    goals:[["앞차와 간격을 두는 법",0],["멈춤이 뒤로 번지는 이유",2],["차 수와 흐름의 관계",3],["길을 넓힌 뒤의 변화",4]],
    hud:S=>[["차",S.n+"대",0],["멈춤",S.cars.filter(c=>!c.v).length+"대",1],["평균 흐름",(flow(S)*60).toFixed(1)+"대/분",1]],
    steps:[
      {n:"둥근 길",k:"관찰",h:"앞차가 간 만큼 자리가 나요",b:"<p>한 바퀴가 48칸이에요. 차마다 1초에 최대 2칸 가요. 앞에 한 칸만 비었다면 한 칸만 가고, 붙었으면 멈춰요.</p>",c:()=>ctl(run()),scene},
      {n:"급정거",k:"직접 해보기",h:"노란 차를 잠깐 세워 봐요",b:"<p>움직이다가 한 대만 4초간 세워 보세요. 뒤차도 차례로 멈춰요. 다시 출발할 땐 1초마다 속도를 한 칸씩 올려요.</p>",c:()=>ctl(run()+act("brake","한 대 세우기",1)),scene},
      {n:"유령 정체",k:"관찰",h:"차는 앞으로, 멈춤은 뒤로",b:"<p>노란 차는 벌써 출발했어요. 그런데 그 뒤에서 다른 차가 멈춰요. 이렇게 눈에 띄는 장애물 없이 생긴 차 막힘을 <b>유령 정체</b>라고 해요.</p>",c:()=>ctl(run()),scene},
      {n:"흐름",k:"직접 해보기",h:"몇 대일 때 가장 잘 흐를까요?",b:"<p>모든 차가 1초에 간 칸 수를 더해 48로 나누고 60을 곱해요. 길의 한 지점을 1분에 몇 대가 지나는지 평균을 낸 값이에요.</p>",c:S=>count(S)+`<p>${S.n===16?"16대가 두 칸씩 가서 분당 40대예요.":"16대일 때와 비교해 보세요."}</p>`,scene},
      {n:"길 넓히기",k:"직접 해보기",h:"새 차로도 다시 찰 수 있어요",b:"<p>32대가 두 차로로 반씩 나뉘면 한 줄에 16대예요. 빨라진 길을 보고 차를 두고 다니던 사람들도 운전한다면요?</p>",c:S=>ctl(picks("한 차로만 확대해 봐요","nChoice",["처음","넓힌 뒤","차 증가"],S.nChoice))+`<p>한 줄에 ${S.n}대예요. 차가 몰리면 빈자리가 줄어요.</p>`,scene}
    ]};
})();

function house(x,y,z){
  return [block("home",x-32,y-26,z,64,52,46),
    prism("roof",[[x-38,z+46],[x,z+76],[x+38,z+46]],{y:y-30,t:60,tone:"sun"}),
    block("door",x-22,y+26,z,16,2,30,"dark"),block("window",x+5,y+26,z+16,18,2,16,"acc")];
}
const link=(a,b,tone="acc")=>({p:[a,b],tone:tone+" thick",arrow:1});

const L3=(()=>{
  const head=S=>S.level-S.tap, pressure=S=>+(9.8*head(S)).toFixed(1);
  function scene(S){
    const B=[],L=[],W=[],h=S.level*5,t=S.tap*5;
    function basin(id,x,y,name,tone){
      B.push(drum(id,x,y,0,86,32,""),drum(id+"water",x,y,32,74,4,tone),
        drum(id+"hub",x,y,36,10,10,"dark"),block(id+"arm",x-34,y-3,46,68,6,4,"sun"));
      L.push(tag(id,x,y,50,name));
    }
    basin("clean",-195,65,"정수장","acc");
    if(S.step>=1){
      B.push(drum("tower",-65,20,0,32,h-30,"dark"),drum("tank",-65,20,h-30,82,26,""),drum("water",-65,20,h-4,76,4,"acc"));
      L.push(tag("tank",-65,20,h,"배수지"));
      W.push({p:[[-152,65,18],[-114,65,18],[-114,20,h-16],[-101,20,h-16]],tone:"acc thick",arrow:1});
    }
    if(S.step>=2){
      if(t) B.push(block("hill",33,-51,0,74,62,t,"thin"));
      B.push(...house(70,-20,t),
        drum("foot",55,99,-30,25,6,"dark"),
        drum("pipe",55,99,-24,12,t+24,"acc"),
        block("spout",48,92,t,40,14,12,"dark"),
        drum("tap",82,99,t-10,12,10,"dark"),
        drum("valve",55,99,t+12,7,8,"dark"),
        block("handle",40,95,t+20,30,8,6,"sun"));
      L.push(tag("home",70,-20,t+76,"집"));
      W.push({p:[[-30,20,h-14],[-12,20,h-14],[-12,20,-15],[-12,99,-15],[49,99,-15]],tone:"acc thick",arrow:1});
      B.push(drum("gauge",182,145,0,32,5,"dark"),drum("pressure",182,145,5,22,head(S)*3,"acc"));
      L.push(tag("gauge",182,145,0,pressure(S)+" kPa",39));
    }
    if(S.step===4){
      basin("sewer",202,-70,"하수처리장","sun");
      W.push(link([103,-20,t+6],[163,-56,6],"sun"));
    }
    return {B,L,W};
  }
  const formula=S=>`<p>높이 차 ${S.level} − ${S.tap} = ${head(S)}m<br>수압은 약 9.8 × ${head(S)} = <b>${pressure(S)}kPa</b>예요.</p>`;
  return {id:"water",title:"수돗물과 하수",sub:"물 한 방울을 따라 동네를 한 바퀴 돌아요.",legend:""+example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{level:20,tap:S.step===3?5:0}),acts:{},
    goals:[["물을 깨끗하게 만드는 곳",0],["물을 높은 곳에 모으는 이유",1],["높이 차로 수압 구하기",3],["쓴 물이 가는 곳",4]],
    hud:S=>S.step<2?[["물의 위치",S.step?"배수지":"정수장",1]]:[["수면",S.level+"m",0],["수도꼭지",S.tap+"m",0],["높이 차",head(S)+"m",1]],
    steps:[
      {n:"정수장",k:"개념",h:"강물을 바로 마실 수 있을까요?",b:"<p>강에서 끌어온 물에는 작은 흙 알갱이와 미생물이 섞여 있어요. <b>정수장</b>에서 찌꺼기를 가라앉히고 걸러 낸 뒤 소독해요.</p>",scene},
      {n:"배수지",k:"원리",h:"높은 곳에 물을 모아 둬요",b:"<p>깨끗한 물을 펌프로 높은 곳에 올려요. 동네에 보낼 물을 모아 두는 곳이 <b>배수지</b>예요. 아침에 여러 집이 한꺼번에 물을 쓸 때도 여기서 꺼내 써요.</p>",scene},
      {n:"수압",k:"직접 해보기",h:"물의 무게가 아래를 눌러요",b:"<p>파란 기둥은 수압이에요. 수도꼭지를 잠갔을 때 수면이 1m 높아질수록 수압은 약 9.8kPa씩 커져요. kPa는 압력을 재는 단위예요.</p>",c:S=>ctl(slide(S,"배수지 수면","level",10,30,"m"))+formula(S),scene},
      {n:"높은 집",k:"직접 해보기",h:"집이 언덕 위로 올라간다면?",b:"<p>같은 배수지에서 물을 받아도 집이 높아지면 수도꼭지 위에 남는 물기둥이 짧아져요.</p>",c:S=>ctl(slide(S,"수도꼭지 높이","tap",0,16,"m"))+formula(S),scene},
      {n:"하수",k:"개념",h:"씻고 난 물은 어디로 갈까요?",b:"<p>노란 선은 쓴 물이 흐르는 하수관이에요. <b>하수처리장</b>에서는 찌꺼기를 걷어 내고 미생물로 오염 물질을 분해해요. 방류 기준에 맞게 처리한 물을 강 등으로 보내요.</p>",scene}
    ]};
})();

const L4=(()=>{
  // 보내는 쪽 전력 100 kW, 왕복 전선 저항 1 Ω
  const amps=S=>100/S.kv, loss=S=>amps(S)**2/1000;
  const fmt=n=>+n.toFixed(3);
  const net=S=>S.gen-loss(S)-S.use;
  function scene(S){
    const B=[block("plant",-232,32,0,78,66,58,""),
      block("generator",-218,45,58,54,40,25,"dark"),
      block("inlet",-258,34,0,26,65,89,"thin"),
      block("channel",-258,34,89,26,65,5,"acc"),
      block("fall",-258,99,5,26,15,89,"acc"),
      block("river",-258,99,0,96,52,5,"acc"),
      block("rotor",-232,98,6,58,14,58,"sun",{axis:"y",p:gearP(12,.11)}),
      block("axle",-210,112,28,14,5,14,"dark",WHEEL)];
    const L=[tag("plant",-193,65,134,"수력 발전소")],W=[];
    if(S.step>=1){
      for(const side of [-1,1]) B.push(rod("leg"+side,[-63+24*side,0],[-63+5*side,101],{y:14,t:10,width:8,tone:"dark"}));
      B.push(block("beam",-102,12,101,78,14,9,"sun"));
      W.push(link([-154,62,40],[-96,20,103],"sun"));
      L.push(tag("line",-63,20,110,S.kv+" kV"));
      B.push(drum("heatBase",S.step===4?-58:-35,115,0,40,6,"dark"),drum("heat",S.step===4?-58:-35,115,6,28,loss(S)*12,"bad"));
      L.push(tag("heat",S.step===4?-58:-35,115,0,"열 손실",38));
    }
    if(S.step>=2){
      B.push(block("sub",32,-52,0,76,62,38,"acc"));
      for(let i=0;i<3;i++) for(let j=0;j<3;j++) B.push(drum("coil"+i+j,47+i*23,-22,38+j*9,18,8,"sun"));
      W.push(link([-27,20,106],[42,-22,64],"sun"));
      L.push(tag("sub",70,-20,68,"변전소"));
    }
    if(S.step>=3){
      B.push(...house(200,-65,0)); W.push(link([109,-22,32],[168,-65,30]));
      L.push(tag("home",200,-65,76,"집"));
    }
    if(S.step===4){
      for(const [i,v] of [S.gen,S.use+loss(S)].entries()){
        const x=150+i*76;
        B.push(block("power"+i,x-22,200-i*76,0,44,42,v,i?"sun":"acc"));
        L.push(tag("power"+i,x,221-i*76,0,i?"필요량":"발전량",34));
      }
    }
    return {B,L,W};
  }
  const choose=S=>ctl(picks("송전 전압","voltage",["1 kV","2 kV","5 kV","10 kV"],S.voltage));
  return {id:"power",title:"전기가 오는 길",sub:"전선에서 열로 사라지는 전력을 줄여 봐요.",legend:"저항 1Ω인 전선만 고려한 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{gen:100,use:95,kv:S.step===4?5:1,voltage:S.step===4?2:0}),
    changed:S=>{S.kv=[1,2,5,10][S.voltage];},acts:{},
    goals:[["전압과 전류의 관계",1],["열로 잃는 전력 계산",2],["변전소의 역할",3],["발전량과 소비량 맞추기",4]],
    hud:S=>S.step===4?[["발전",S.gen+" kW",0],["소비",S.use+" kW",0],["차이",fmt(net(S))+" kW",1]]:
      [["발전",S.gen+" kW",0],...(S.step?[["전류",amps(S)+" A",1],["손실",fmt(loss(S))+" kW",1]]:[])],
    steps:[
      {n:"발전소",k:"개념",h:"회전으로 전기를 만들어요",b:"<p>수력 발전소에서는 떨어지는 물이 물레방아처럼 생긴 터빈을 돌려요. 터빈과 이어진 발전기가 전기를 만들어요. 여기서는 전력 100kW를 보내요.</p>",scene},
      {n:"송전",k:"직접 해보기",h:"전압을 올리면 전류가 줄어요",b:"<p>전기를 멀리 보내는 걸 송전이라고 해요. 여기서는 전압(kV)과 전류(A)를 곱하면 전력(kW)이 돼요.</p>",c:S=>choose(S)+`<p>같은 100kW를 보내려면 전류는 <b>100 ÷ ${S.kv} = ${amps(S)}A</b>예요.</p>`,scene},
      {n:"손실",k:"직접 해보기",h:"전류가 절반이면 열은 4분의 1",b:"<p>전선에서 열로 잃는 전력은 <b>전류 × 전류 × 저항</b>이에요. 빨간 기둥을 보며 1kV와 2kV를 비교해요.</p>",c:S=>choose(S)+`<p>${amps(S)} × ${amps(S)} × 1 = ${Math.round(loss(S)*1000)}W<br>변전소에는 ${fmt(100-loss(S))}kW가 닿아요.</p>`,scene},
      {n:"변전소",k:"직접 해보기",h:"집 가까이에서 전압을 낮춰요",b:"<p><b>변전소</b>에서 변압기로 전압을 바꿔요. 송전 전압을 높여도 집에 닿을 때까지 여러 번 낮춰 가전제품에 맞춰요.</p>",c:S=>choose(S)+`<p>보낸 100kW 중 ${fmt(loss(S))}%를 전선에서 잃었어요.</p>`,scene},
      {n:"균형",k:"직접 해보기",h:"지금 만든 만큼 어디서 쓸까요?",b:"<p>5kV로 보낼 때 손실은 0.4kW예요. 저장하거나 밖으로 보내는 전기가 없다면 소비와 손실을 합쳐 발전량에 맞춰야 해요.</p>",c:S=>ctl(slide(S,"동네 소비 전력","use",94,106,"kW",.2))+`<p>${Math.abs(net(S))<.001?"소비와 손실을 더하면 딱 100kW예요.":`발전량이 ${fmt(Math.abs(net(S)))}kW ${net(S)>0?"남아요.":"부족해요."}`}</p>`,scene}
    ]};
})();

const L5=(()=>{
  // 두 간격이 번갈아 반복돼요. 도착률이 일정하면 긴 간격에 더 많은 사람이 와요.
  const gaps=S=>[S.gap+S.late,S.gap-S.late];
  const wait=S=>gaps(S).reduce((sum,g)=>sum+g*g,0)/(4*S.gap);
  function scene(S){
    const B=[],L=[],W=[],connected=S.step>0&&S.join;
    const stops=[[-215,25,"집"],[15,25,"시장"],[15,-200,"학교"]];
    stops.forEach(([x,y,name],i)=>{
      B.push(drum("station"+i,x,y,0,54,14,i===2?"sun":"acc"),drum("dot"+i,x,y,14,26,5,""));
      L.push(tag("station"+i,x,y,20,name));
    });
    for(const a of [-7,7]){
      B.push(block("a"+a,-188,23+a,3,176,4,6,"acc"));
      if(connected) B.push(block("b"+a,13+a,-173,3,4,171,6,"sun"));
      else W.push([[15+a,-173,5],[15+a,-2,5]]);
    }
    if(connected) B.push(drum("transfer",15,25,19,16,8,"sun"));
    if(S.step<2){
      B.push(block("train",-148,11,10,92,28,26,"acc"),block("roof",-145,12,36,86,26,5));
      for(let i=0;i<4;i++) B.push(block("glass"+i,-141+21*i,39,20,13,2,11,"dark"));
    }else{
      gaps(S).forEach((g,i)=>{
        const x=-40+180*i,y=152;
        B.push(block("rail"+i,x-75,y-14,0,150,28,6,"dark"),block("car"+i,x-64,y-17,14,128,34,10,i?"sun":"acc"),
          block("wall"+i,x-64,y-19,14,128,2,39,i?"sun":"acc"),
          block("cab"+i,x+61,y-17,24,3,34,29,i?"sun":"acc"),
          block("sill"+i,x-64,y+17,14,128,3,15,i?"sun":"acc"));
        for(let j=0;j<4;j++){
          B.push(block("win"+i+j,x-55+j*30,y-17,31,20,2,15,"dark"),
            block("wheel"+i+j,x-52+j*30,y+10,6,14,6,8,"dark",WHEEL));
        }
        for(let j=0;j<g;j++){
          const px=x-50+j%6*20,py=y-8+Math.floor(j/6)*16;
          B.push(drum("body"+i+"_"+j,px,py,24,11,13,""),drum("head"+i+"_"+j,px,py,37,9,8,"sun"));
        }
        L.push(tag("load"+i,x,y,0,(i?"뒤 ":"앞 ")+g*10+"명",52));
      });
    }
    return {B,L,W};
  }
  const delay=S=>ctl(slide(S,"앞 열차 지연","late",0,4,"분"));
  return {id:"metro",title:"지하철 노선",sub:"집에서 학교까지 갈아타고, 열차가 오는 시간을 살펴봐요.",legend:"사람 하나는 10명이에요. "+example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{join:+(S.step>1),gap:6,late:S.step===4?3:0}),acts:{},
    goals:[["두 노선을 잇는 환승역",1],["배차 간격과 평균 대기",2],["한 열차에 사람이 몰리는 이유",3],["간격을 고르게 하는 효과",4]],
    hud:S=>S.step<2?[["집에서 학교까지",S.join?"환승 1번":"연결 안 됨",1],["연결된 구간",1+S.join+"개",0]]:
      [["앞 간격",gaps(S)[0]+"분",0],["뒤 간격",gaps(S)[1]+"분",0],["평균 대기",+wait(S).toFixed(2)+"분",1]],
    steps:[
      {n:"노선",k:"관찰",h:"집에서 시장까지만 갈 수 있어요",b:"<p>파란 열차를 타면 시장에 닿아요. 학교는 보이지만 점선 구간에는 아직 열차가 다니지 않아요.</p>",scene},
      {n:"환승",k:"직접 해보기",h:"시장에서 두 노선을 이어요",b:"<p>시장과 학교 사이에 노란 노선을 놓아 보세요. 타고 온 열차에서 다른 노선으로 갈아타는 걸 <b>환승</b>이라고 해요.</p>",c:S=>ctl(picks("노란 노선","join",["끊기","잇기"],S.join))+`<p>${S.join?"시장이 환승역이 됐어요. 학교까지 두 구간을 가요.":"지금은 시장에서 내려 걸어야 해요."}</p>`,scene},
      {n:"배차",k:"직접 해보기",h:"다음 열차까지 얼마나 기다릴까요?",b:"<p>열차가 오는 시간 차를 <b>배차 간격</b>이라고 해요. 매분 10명씩 고르게 오고 모두 탈 수 있다면 평균 대기는 간격의 절반이에요.</p>",c:S=>ctl(slide(S,"배차 간격","gap",2,10,"분"))+`<p>${S.gap} ÷ 2 = 평균 ${S.gap/2}분을 기다려요. 한 열차에 ${S.gap*10}명이 타요.</p>`,scene},
      {n:"쏠림",k:"직접 해보기",h:"늦은 열차가 더 붐벼요",b:"<p>6분마다 오던 열차 중 앞 열차만 늦춰 봐요. 앞 열차를 기다리는 동안 사람이 쌓여요. 뒤 열차가 올 때까지는 시간이 짧아요.</p>",c:S=>delay(S)+`<p>앞은 ${6+S.late}분 × 10명, 뒤는 ${6-S.late}분 × 10명이에요. 합은 늘 120명이에요.</p>`,scene},
      {n:"평균 대기",k:"직접 해보기",h:"같은 두 대인데 더 기다려요",b:"<p>두 간격이 번갈아 이어져요. 긴 틈에 온 사람이 더 많으니 각 무리의 평균 대기에 사람 수를 곱한 뒤 모두 더해 120명으로 나눠요.</p>",c:S=>{const [a,b]=gaps(S);return delay(S)+`<p>(${a*10} × ${a/2} + ${b*10} × ${b/2}) ÷ 120<br>평균 <b>${+wait(S).toFixed(2)}분</b>이에요. ${S.late?"지연을 없애 보세요.":"간격이 고르면 가장 짧아요."}</p>`;},scene}
    ]};
})();

startApp("city",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
