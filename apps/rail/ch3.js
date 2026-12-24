"use strict";

SIZE.rail3Battery=[86,60,65];
ART.rail3Battery=(w,d,h)=>{
  let s=cube(0,0,0,w,d,h-16,MAT.navy)+cube(0,0,h-16,w,d,6,MAT.steel);
  for(const x of [16,w-16])s+=cyl(x,d/2,h-10,8,10,x===16?MAT.bad:MAT.navy);
  for(let i=0;i<4;i++)s+=onF(10+17*i,13,13,23,d,MAT.green[1]);
  return s;
};

SIZE.rail3Car=[192,74,88];
ART.rail3Car=(w,d,h,o)=>{
  const a=w-(o.blunt?10:56), paint=mat(o,"acc"), glass=MAT.navy[2];
  const ring=(x,r,c)=>pg(seq(32,i=>[x+r*Math.cos(i*Math.PI/16),d-4,16+r*Math.sin(i*Math.PI/16)]),c);
  let s=cube(5,7,18,w-18,d-14,16,MAT.navy);
  for(const x of [28,w-49]){
    s+=ring(x,16,glass)+ring(x,11,MAT.steel[1])+ring(x,6,o.hot?MAT.bad[1]:o.drive?MAT.sun[1]:glass);
    if(o.hot) s+=cube(x-17,d-6,10,8,7,16,MAT.bad);
  }
  if(o.skirt) s+=cube(0,d-6,10,w-14,6,22,MAT.steel);
  s+=cube(0,0,32,a,d,h-32,paint);
  const nose=[[a,h],[w-5,54],[w,41],[w-5,32],[a,32]];
  for(let i=0;i<2;i++){
    const [x,z]=nose[i],[u,v]=nose[i+1];
    s+=pg([[x,0,z],[u,0,v],[u,d,v],[x,d,z]],i?paint[2]:paint[0]);
  }
  s+=pg(nose.map(([x,z])=>[x,d,z]),paint[1]);
  const wind=(t,y)=>[a+(w-5-a)*t,y,h+(54-h)*t];
  s+=pg([wind(.1,8),wind(.55,8),wind(.55,d-8),wind(.1,d-8)],glass);
  for(let i=0;i<5;i++) s+=onF(7+i*25,60,19,16,d,glass);
  return s+onF(0,41,w-8,6,d,MAT.sun[1])+onF(w-16,49,9,4,d,"white");
};

const {TRACTION,POWER_L,BRAKE,AERO,ENERGY}=(()=>{
  // 질량 400 t, 평지, 무풍. 힘 kN, 속도 km/h, 동력 kW, 에너지 kWh.
  const air=v=>6*(v/100)**2, resist=v=>8+air(v), kinetic=v=>.5*400000*(v/3.6)**2/3600000;
  const pull=v=>v<=108?300:9000*3.6/v;
  const trip=memo(v=>{
    let time=0,dist=0;
    for(let i=0;i<v;i++){
      const mid=i+.5, dt=400/(pull(mid)-resist(mid))/3.6;
      time+=dt; dist+=dt*mid/3.6;
    }
    return {time,dist};
  });
  const box=(id,x,y,z,w,d,h,tone="dark")=>({id,x,y,z,w,d,h,tone});
  const arrow=(p,tone="acc",flow)=>({p,tone,arrow:1,over:1,flow});
  function road(x=-94,o={},y=0,id="car"){
    const car=part("rail3Car",id,x,y,{...o,z:15});
    return {B:[...seq(15,i=>box(id+"tie"+i,-294+i*41,y-48,0,14,96,6,"thin")),
      ...[-30,23].map((t,i)=>box(id+"rail"+i,-300,y+t,6,600,7,9)),car],L:[],W:[],car};
  }
  function run(x,caption,length=0,o={}){
    const g=road(x,o);
    g.L.push(under(g.car,caption));
    if(length) g.W.push(arrow([[x+100,0,68],[x+100+length,0,68]],"sun"));
    return g;
  }
  function wind(v,o={},caption="공기 저항"){
    const g=run(-88,caption,0,o);
    for(const z of [42,72,102]) g.W.push(arrow([[27+air(v)*4,0,z],[19,0,z]]));
    return g;
  }
  function graph(names,values,max,focus=0,extra=[],col){
    const sp=Math.min(175,510/Math.max(1,values.length-1));
    const B=chart(values,{sp,w:Math.min(72,sp*.74),unit:185/max,tone:i=>col?.(i)||(i===focus?"sun":"acc")});
    return {B:[...B,...extra],L:B.flatMap((b,i)=>names[i]?[under(b,names[i])]:[]),V:[ [0,0,205] ]};
  }
  function meter(label,value,max,m="sun",o={}){
    const g=road(-142,o), b=part("bar","meter",155,0,{m,h:Math.max(3,180*value/max),grow:1});
    g.B.push(b); g.L.push(above(b,label)); g.V=[[155,0,200]];
    return g;
  }
  function wire({gap=0,off=false,back=false,split=false,x=-40,wave=0}={}){
    const g=road(x,{st:off?"off":"ok",drive:!off}), a=x-63, top=196-gap;
    if(split) g.B.push(box("left",-280,-4,196,244,8,6,"acc"),box("dead",-36,-4,196,72,8,6,"thin"),box("right",36,-4,196,244,8,6,"sun"));
    else g.B.push(box("wire",-280,-4,196+wave,560,8,6));
    g.B.push(rod("arm1",[a,103],[a+58,149-gap/2],{width:8,y:-6,t:12,tone:"acc"}),
      rod("arm2",[a+58,149-gap/2],[a,top-7],{width:8,y:-6,t:12,tone:"acc"}),
      box("shoe",a-17,-29,top-7,34,58,7,"sun"));
    if(!off){
      const path=[[a,0,196],[a+58,0,149],[a,0,103],[a,0,56]];
      g.W.push(arrow(back?path.reverse():path,"sun",go2(1.8)));
    }
    g.L.push(under(g.car,off?"전력 끊김":back?"전기 회수":"전력 공급"));
    return g;
  }
  const slide=(label,min,max,step,unit,initial=max)=>({initial,html:v=>range(label,"val",v,min,max,step,v+unit,min+unit,max+unit)});
  const choose=(label,...opts)=>({initial:0,html:v=>picks(label,"val",opts,v)});
  const speed=slide("시속",100,300,10," km");
  // 한 조작값에서 풀이, 계기판, 그림을 함께 구해요.
  function step(n,h,b,input,model,r="",legend=SIM){
    const read=S=>model(S.val);
    return {n,h,k:input?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,legend,initial:input?.initial??0,
      c:input?S=>ctl(input.html(S.val))+"<p>"+read(S)[2]+"</p>":undefined,
      hud:S=>{const [label,value]=read(S);return [[label,value,1]];},scene:S=>read(S)[3]};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,val:steps[0].initial}),enter:S=>{S.val=steps[S.step].initial;},acts:{},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),steps};
  }
  const traction=lesson("traction","열차를 끄는 힘","400 t 열차가 출발해 시속 300 km에 닿는 과정을 따라가요.","전동기 견인력 동력 가속도 동력분산식",[
    step("바퀴","레일이 열차를 밀어 줘요","발로 땅을 뒤로 밀면 몸이 앞으로 나가요. <b>전동기</b>가 바퀴를 돌리면 바퀴는 레일을 뒤로 밀어요. 레일이 바퀴를 앞으로 미는 힘을 <b>견인력</b>이라고 해요.",null,()=>{
      const g=run(-80,"노란 축에 모터 연결",150,{drive:true});
      g.W.push(arrow([[-52,44,15],[-191,44,15]]));
      return ["열차가 받는 힘","앞으로","",g];
    },"파란 화살표는 바퀴가 레일에 주는 힘이에요.",EX),
    step("힘의 곡선","빨라지면 끄는 힘이 줄어요","출발 때는 바퀴가 버티는 힘을 300 kN으로 잡아요. 시속 108 km부터는 모터가 낼 수 있는 동력에 막혀 힘이 줄어요.",slide("시속",0,300,20," km"),v=>{
      const g=graph([],seq(16,i=>pull(20*i)),300,v/20);
      g.L.push(above(g.B[v/20],v+" km/h"));
      return ["견인력",num1(pull(v))+" kN","왼쪽이 출발점이에요. 노란 막대는 "+(v<=108?"아직 높이가 같아요.":"속도가 커질수록 낮아져요."),g];
    },"1 kN은 1,000 N이에요. 막대는 시속 20 km 간격이에요."),
    step("동력","같은 힘으로 더 빨리 끌면?","매초 하는 일을 <b>동력</b>이라고 해요. 힘에 초속을 곱해요. 여기서는 108 kN으로 계속 당겨 봐요.",speed,v=>["동력",num(108*v/3.6)+" kW","108 kN × 초속 "+num1(v/3.6)+" m로 계산해요. 속도가 두 배면 동력도 두 배예요.",meter("동력",108*v/3.6,9000)]),
    step("가속도","남은 힘으로 속도를 높여요","끄는 힘에서 저항을 뺀 힘을 질량으로 나누면 매초 속도가 얼마나 늘지 알아요. 이 값이 <b>가속도</b>예요.",slide("남은 힘",40,280,40," kN"),f=>["가속도",(f/400).toFixed(1)+" m/s²",f+" kN ÷ 400 t예요. 매초 초속 "+(f/400).toFixed(1)+" m씩 빨라져요.",run(-120,"400 t",f*.85,{drive:true})]),
    step("모터 배치","어느 칸이 레일을 밀까요?","무게가 같은 세 칸이에요. 한 칸의 바퀴가 100 kN까지 버틴다면 모터를 여러 칸에 나눠 달 때 출발 힘은 어떻게 될까요?",choose("모터 위치","앞칸만","세 칸"),v=>{
      const g=road(195,{drive:true});
      for(let i=1;i<=2;i++) g.B.push(part("rail3Car","coach"+i,195-198*i,0,{z:15,drive:!!v,blunt:true,m:v?"acc":"steel"}));
      g.L.push(above(g.car,"앞칸"));
      return ["출발 힘",v?"300 kN":"100 kN",v?"세 칸의 바퀴가 힘을 보태요. 이런 배치를 동력분산식이라고 해요.":"뒤 두 칸의 바퀴는 굴러가기만 해요.",g];
    },"각 모터가 바퀴의 한계까지 힘을 낼 수 있다고 봤어요."),
    step("걸리는 시간","속도 차이를 가속도로 나눠요","일정한 가속도로 초속 30 m까지 올려 봐요. 시속으로 바꾸면 108 km예요.",{initial:5,html:v=>range("가속도","val",v,2,7,1,v/10+" m/s²","0.2 m/s²","0.7 m/s²")},v=>["걸린 시간",num1(300/v)+"초","30을 "+v/10+"로 나눠요. 가속도가 클수록 시간이 짧아요.",graph(["처음 15 m/s","다음 15 m/s"],[150/v,150/v],75,1,[part("clock","watch",-258,0,{t:2/v})])]),
    step("고속까지","마지막 구간이 오래 걸려요","앞의 힘 곡선에서 구름 저항 8 kN과 공기 저항을 빼요. 공기 저항은 시속 100 km에서 6 kN이고 속도의 제곱에 비례해요.",speed,v=>{
      const t=trip(v),prev=trip(v-100);
      return ["출발부터",num(t.time)+"초","약 "+(t.dist/1000).toFixed(1)+" km를 달려요. 마지막 시속 100 km를 더 올리는 데만 약 "+num(t.time-prev.time)+"초가 걸려요.",graph(["그전까지","마지막 구간"],[prev.time,t.time-prev.time],trip(300).time,1)];
    },"시속 1 km씩 나눠 각 구간 한가운데의 가속도로 시간을 구했어요.")
  ]);
  const power=lesson("catenary","전기를 받는 길","전선에서 바퀴까지 전기가 가는 길을 찾아봐요.","팬터그래프 전차선 변전소 전압 전류 절연 구간",[
    step("지붕 위 팔","달리면서 전선을 따라가요","종이에 연필을 대고 옆으로 긋듯 지붕 위 팔이 전차선에 닿은 채 움직여요. 이 팔을 <b>팬터그래프</b>라고 해요.",choose("팔 높이","올리기","내리기"),v=>["접촉판",v?"떨어짐":"닿음",v?"접촉판이 내려가면 전차선에서 전기를 받지 못해요.":"노란 접촉판을 거쳐 열차로 전기가 들어와요.",wire({gap:v*54,off:v})],"레일을 통해 변전소로 돌아가는 길도 있어요.",EX),
    step("전압과 전류","전압을 높이면 전류는 줄어요","전기 6,000 kW를 받아요. 손실을 빼고 전압과 전류를 곱하면 전력이 되는 경우로 계산해요.",choose("전압","3 kV","15 kV","25 kV"),i=>{
      const u=[3,15,25][i];
      return ["전류",num(6000/u)+" A","6,000 kW ÷ "+u+" kV예요. 같은 선에 전류가 적게 흐르면 열로 잃는 몫도 줄어요.",graph(["3 kV","15 kV","25 kV"],[2000,400,240],2000,i)];
    },"교류에서는 전압과 전류의 오르내림이 어긋나면 그만큼 따져야 해요."),
    step("흔들림","접촉판이 전선을 놓치면?","전차선도 팽팽한 줄처럼 흔들려요. 팔이 따라가는 범위보다 전선이 더 높이 튀는 순간을 살펴봐요.",choose("전선","제자리","위로 튐"),v=>["전기 공급",v?"잠시 끊김":"이어짐",v?"틈에 불꽃이 튀어 접촉판이 닳을 수 있어요.":"팔이 적당히 밀어 올려 접촉을 유지해요.",wire({wave:36*v,off:v})],"너무 세게 밀면 전선이 더 크게 흔들릴 수 있어요.",EX),
    step("변전소","전기가 멀리 가면 어때요?","전압을 맞춰 전기를 보내는 곳이 <b>변전소</b>예요. 한쪽에서만 공급할 때 두 변전소 중간에 있는 열차까지의 거리를 재요.",slide("변전소 간격",10,50,10," km",30),v=>{
      const g=road(0);
      for(const sign of [-1,1]){
        const b=part("breaker","station"+sign,sign*(138+2.7*v),0,{st:sign<0?"ok":"off"});
        g.B.push(b); if(sign<0)g.W.push(link(b,g.car,{flow:go2(v/15)}));
      }
      g.L.push(under(g.car,v/2+" km"));
      return ["한쪽 선로 길이",v/2+" km","간격의 절반이에요. 같은 전류라면 같은 굵기와 재질의 선이 길수록 전압이 더 떨어져요.",g];
    },"실제 간격은 열차 수와 전력 수요도 따져 정해요. 전기 공급은 power 앱에서 더 살펴봐요."),
    step("구간 경계","두 전원을 바로 잇지 않아요","서로 다른 전원이 이어지지 않게 사이에 전기가 없는 <b>절연 구간</b>을 두기도 해요.",choose("접촉판 위치","진입 전","가운데","통과 뒤"),v=>["모터 전력",v===1?"차단":"공급",["경계 앞에서 전력을 끊을 준비를 해요.","전력을 끊고 달리던 힘으로 지나가요.","경계를 벗어난 뒤 다시 전력을 받아요."][v],wire({split:true,x:63+(v-1)*114,off:v===1})],"차단과 재공급 시점은 차량과 노선에 따라 달라요.",EX),
    step("전선 없이","에너지를 싣고 가기도 해요","배터리 열차는 전기를 저장해 가요. 디젤 전기 기관차는 연료로 엔진을 돌려 전기를 만들어요.",null,()=>{
      const g=road(14);
      const b=part("rail3Battery","source",-211,0);
      g.B.push(b);g.L.push(above(b,"배터리"),under(g.car,"모터"));g.W.push(link(b,g.car,{flow:go2()}));
      return ["그림 속 방식","배터리","",g];
    },"수소 연료 전지 열차도 있어요.",EX),
    step("정전","전기가 끊겨도 바로 설까요?","전차선의 전기가 끊겨도 움직이던 열차는 관성 때문에 계속 굴러가요. 평지에서는 저항 때문에 점점 느려져요.",choose("전차선","정상","정전"),v=>["전차선",v?"공급 중단":"공급 중",v?"팔이 닿아 있어도 새로 전력을 받지 못해요. 멈추려면 제동이 필요해요.":"전력을 받아 저항만큼 힘을 내면 속도를 유지해요.",wire({off:v,x:v?80:-80})],"비상 조명 같은 일부 장치는 별도 배터리로 한동안 작동해요.",EX)
  ]);

  more(KEEP["speed"],{goals:[["속도를 유지할 동력",0]],steps:[{
    n:"필요 동력",h:"시속 300 km를 유지하려면?",k:"직접 해보기",legend:SIM,
    b:"<p>다시 바퀴 열차예요. 구름 저항은 8 kN, 공기 저항은 시속 100 km에서 6 kN으로 잡아요. 두 저항을 더한 힘에 초속을 곱해요.</p>",
    c:({v})=>ctl(range("시속","v",v,100,300,10,v+" km","100 km","300 km"))+"<p>("+air(v).toFixed(2)+" + 8) kN × 초속 "+(v/3.6).toFixed(2)+" m ≈ <b>"+num(resist(v)*v/3.6)+" kW</b>예요.</p>",
    r:"노란 화살표는 끄는 힘이에요. 파란 화살표는 공기 저항만 나타내요.",
    hud:({v})=>[["총저항",num1(resist(v))+" kN"],["바퀴 동력",num(resist(v)*v/3.6)+" kW",1]],
    scene:({v})=>{const g=wind(v,{},"400 t");g.W.push(arrow([[-104,60,48],[-104+3*resist(v),60,48]],"sun"));return g;}
  }]});

  function brakeWheel(squeeze,slip=false){
    const g={B:[box("rail",-197,0,0,394,30,14)],L:[],W:[]};
    for(const [id,r,y,tone] of [["rim",85,0,"dark"],["disc",65,27,squeeze?"sun":"thin"],["axle",22,54,"dark"]])
      g.B.push({...box(id,-r,y,99-r,r*2,27,2*r,tone),...WHEEL});
    for(const sign of [-1,1])g.B.push(box("pad"+sign,sign*(squeeze?71:124)-12,30,65,24,31,68,squeeze?"bad":"acc"));
    g.W.push(arrow([[-120,-8,218],[120,-8,218]],"sun"));
    if(!slip)g.W.push(arrow([[-36,83,133],[0,83,151],[36,83,133],[48,83,99]]));
    return g;
  }
  const brake=lesson("brake","멈추는 방법들","열차가 느려질 때 운동 에너지가 어디로 가는지 살펴봐요.","마찰 제동 회생 제동 비상 제동 활주 방지",[
    step("마찰","돌아가는 원판을 잡아요","자전거 브레이크처럼 바퀴와 함께 도는 원판에 패드를 눌러요. 마찰로 회전을 늦추는 <b>마찰 제동</b>이에요.",choose("패드","떼기","누르기"),v=>["원판",v?"열이 나요":"자유롭게 회전",v?"빨간 패드와 원판이 비벼지며 뜨거워져요.":"패드와 원판 사이에 틈이 있어요.",brakeWheel(v)],"패드의 움직임을 크게 그렸어요. 노란 화살표는 열차의 진행 방향이에요.",EX),
    step("회생","바퀴가 모터를 돌려요","페달을 밟는 대신 구르는 바퀴로 발전기를 돌린다고 생각해 봐요. <b>회생 제동</b>을 걸면 모터가 전기를 만들며 회전을 방해해요.",choose("모터","가속","회생 제동"),v=>["전력 방향",v?"전차선으로":"바퀴 쪽으로",v?"다른 열차 등이 받아 쓸 수 있을 때 전기를 돌려보내요.":"전차선에서 받은 전기로 바퀴를 돌려요.",wire({back:v})],"ev 앱의 전기차도 회생 제동으로 전기를 만들어 배터리에 저장해요.",EX),
    step("공기의 힘","빠를 때 더 세게 밀려요","모터를 끄면 공기도 열차를 늦춰요. 시속 100 km에서 6 kN인 공기 저항만 따로 살펴봐요.",speed,v=>["공기 저항",num1(air(v))+" kN","6 × "+v/100+"²을 계산해요. 속도가 떨어지면 공기가 돕는 몫도 작아져요.",wind(v)]),
    step("열","원판에 열이 얼마나 날까요?","시속 300 km로 달리는 400 t 열차를 세워요. 공기와 구름 저항을 빼고 운동 에너지를 회생과 마찰로만 나눠 봐요.",slide("전기로 회수",0,80,10,"%",60),v=>{
      const e=kinetic(300),heat=e*(1-v/100);
      return ["마찰열",num1(heat)+" kWh","운동 에너지 "+num1(e)+" kWh 중 "+(100-v)+"%가 열로 바뀌어요.",graph(["열","전기"],[heat,e-heat],e,0,[],i=>i?"green":"bad")];
    },"실제로는 모터와 전기 장치에서도 열이 나요."),
    step("비상","더 빠르게 속도를 줄이면?","급히 멈춰야 할 때는 <b>비상 제동</b>을 써요. 시속 300 km에서 감속도를 일정하게 유지한다고 보고 거리를 견줘요.",choose("감속도","0.8 m/s²","1.0 m/s²"),v=>{
      const d=(300/3.6)**2/(2*(v?1:.8));
      return ["제동 거리",num(d)+" m","감속도가 커지면 거리는 줄지만 이 예에서는 여전히 3 km가 넘어요.",run(-170,"제동 시작",d/13,{hot:true})];
    },"제동이 걸린 뒤부터 계산했어요. 실제 비상 제동 성능은 차량과 레일 상태에 따라 달라요."),
    step("함께 쓰기","회생으로 모자란 힘을 채워요","필요한 제동력이 200 kN이에요. 회생을 먼저 쓰고 부족한 만큼 마찰 제동을 보태는 열차예요.",slide("쓸 수 있는 회생력",0,200,20," kN",120),v=>["마찰 제동",200-v+" kN", "200 kN에서 "+v+" kN을 빼요. 전기를 받아 줄 곳이 없으면 마찰 제동이 더 많이 필요해요.",graph(["회생","마찰"],[v,200-v],200,1)],"멈추기 직전에는 회생력이 줄어 마찰 제동으로 마무리하기도 해요."),
    step("미끄러짐","바퀴만 먼저 멈췄다면?","열차는 가는데 바퀴가 잠기면 레일 위를 미끄러져요. <b>활주 방지 장치</b>는 축마다 바퀴가 도는 속도를 살펴요.",choose("제동 상태","바퀴 잠김","압력 낮춤"),v=>["바퀴",v?"다시 회전":"미끄러짐",v?"바퀴가 다시 구르면 제동력을 조금씩 높여요.":"한 곳만 계속 갈릴 수 있어요. 잠깐 제동 압력을 낮춰 보세요.",brakeWheel(!v,!v)],"노란 화살표는 열차의 움직임, 파란 화살표는 바퀴의 회전이에요.",EX)
  ]);
  function tunnel(near,hood){
    const g=road(near?56:-180);
    const start=hood?45:135;
    for(const side of [-1,1])g.B.push(box("wall"+side,135,side*71-8,0,157,16,143,"thin"));
    g.B.push(box("roof",135,-83,143,157,166,18,"dark"));
    if(hood){
      g.B.push(box("hood",45,-86,150,90,172,9,"acc"));
      for(let i=0;i<3;i++)for(const side of [-1,1])g.B.push(box("post"+i+side,46+i*31,side*76,0,10,9,150,"acc"));
    }
    g.W.push(arrow([[near?156:-80,0,70],[272,0,70]],"sun"));
    if(hood)for(const x of [65,98])g.W.push(arrow([[x,0,70],[x,134,86]]));
    g.L.push({id:"mouth",x:start,y:0,z:165,dy:-30,text:hood?"구멍이 난 덮개":"터널 입구"});
    return g;
  }
  function sound(count,roof){
    const g=road(0);
    if(roof)g.B.push(rod("fin",[-58,103],[-12,147],{y:-7,t:14,width:10,tone:"sun"}));
    for(let i=0;i<count;i++){
      const r=24+i*17;
      g.W.push({p:seq(16,j=>[(roof?-12:47)+r*Math.cos(j*.17),52,(roof?147:31)+r*Math.sin(j*.17)]),tone:"sun",over:1});
    }
    return g;
  }
  const aero=lesson("aero","공기와 소음","열차가 밀어낸 공기를 따라 터널과 이웃 선로로 가 봐요.","압력파 공기 저항 소음 열차풍 터널 완충공",[
    step("앞머리","공기를 조금씩 옆으로 밀어요","물속에서 손바닥을 세웠다가 비스듬히 움직여 보세요. 열차 앞머리도 공기를 얼마나 갑자기 밀어내는지에 영향을 줘요.",choose("앞모양","짧고 뭉툭하게","길고 매끈하게"),v=>{
      const g=road(-40,{blunt:!v});
      for(const side of [-1,1])g.W.push(arrow([[223,side*8,65],[72,side*13,65],[v?-9:48,side*65,65],[-170,side*71,65]]));
      return ["공기 흐름",v?"완만하게":"급하게",v?"공기가 긴 앞머리를 따라 서서히 갈라져요.":"짧은 거리에서 공기가 급히 방향을 바꿔요.",g];
    },"공기 저항과 흐름의 관계는 flow 앱에서 더 살펴봐요.",EX),
    step("터널","앞쪽 공기가 눌려요","주사기 입구를 좁히고 밀 때처럼 터널 안에서는 공기가 옆으로 빠져나가기 어려워요.",choose("열차","접근","진입"),v=>["터널 앞 공기",v?"압력 상승":"진입 전",v?"눌린 공기의 압력 변화가 터널 안으로 퍼져요. 이게 <b>압력파</b>예요.":"아직 입구 밖이라 양옆으로 공기가 퍼질 공간이 커요.",tunnel(v,false)],"압력파가 반대편 출구를 지나며 큰 소리를 낼 수도 있어요.",EX),
    step("소리의 출처","어디서 나는 소리일까요?","바퀴와 레일의 작은 요철이 떨림을 만들어요. 속도가 높아지면 지붕 위 장치 둘레에서 공기가 소용돌이치며 내는 소리도 두드러져요.",choose("소리 찾기","바퀴","지붕 위 팔"),v=>["소리의 원인",v?"공기 흐름":"접촉과 떨림",v?"공기 속으로 튀어나온 팔 주변을 살펴보세요.":"바퀴와 레일이 맞닿은 쪽을 살펴보세요.",sound(4,v)],"",EX),
    step("틈과 바닥","튀어나온 곳을 덮어요","차량 사이의 틈과 바닥 장치 주변에서도 공기가 소용돌이쳐요. 바퀴 주변에 덮개를 붙여 봐요.",choose("바닥","그대로","덮개 달기"),v=>{
      const g=road(0,{skirt:v});
      g.W.push(arrow(seq(21,i=>[145-15*i,58,v?26:31+15*Math.sin(i*1.6)])));
      return ["바닥 흐름",v?"매끈해져요":"굽이쳐요",v?"덮개가 공기의 길을 고르게 해 줘요.":"노출된 바퀴와 장치가 공기의 길을 바꿔요.",g];
    },"덮개를 설계할 때는 브레이크 열이 빠져나갈 길도 남겨요.",EX),
    step("옆 열차","스칠 때 바람이 불어요","빠른 열차가 주변 공기를 끌고 가며 만드는 바람을 <b>열차풍</b>이라고 해요. 옆 선로 열차에도 압력 변화가 전해져요.",choose("두 열차 사이","가깝게","멀게"),v=>{
      const y=64+55*v,g=road(-70,{},-y),other=road(67,{m:"steel"},y,"other");
      g.B.push(...other.B);
      g.W.push(arrow([[0,-y+40,65],[0,v?-6:20,65]]));
      return ["바람의 영향",v?"작은 편":"큰 편",v?"거리가 멀수록 바람의 영향이 대체로 줄어요.":"앞머리와 꼬리가 지날 때 옆 열차가 흔들릴 수 있어요.",g];
    },"승강장에서는 안전선 안쪽에서 기다려요.",EX),
    step("입구 고르기","압력 변화를 나눠 볼까요?","터널 앞에 옆구리가 열린 덮개를 달 수 있어요. 압력이 한꺼번에 오르지 않게 하려면 어느 입구가 좋을까요?",choose("입구","바로 터널","구멍 난 덮개"),v=>["공기가 퍼지는 쪽",v?"앞과 옆":"주로 앞",v?"옆으로도 공기가 빠져 압력이 더 서서히 올라요.":"입구에서 공기가 갑자기 눌려요.",tunnel(true,v)],"이런 덮개를 완충공이라고 해요. 길이와 구멍 크기를 터널에 맞춰요.",EX),
    step("속도와 소리","더 빨리 달리면 더 시끄러워요","같은 열차가 같은 곳을 지나가요. 공기가 내는 소리의 세기를 선 개수로만 견줘 봐요.",choose("시속","100 km","200 km","300 km"),v=>["공기 소음",["작은 편","중간","큰 편"][v],["공기 소음이 작아도 바퀴 소리는 들려요.","공기의 흐트러짐이 커져 소리가 커져요.","고속에서는 공기 소음을 줄이는 설계가 특히 중요해요."][v],sound(2+v*3,true)],"선 개수는 소리의 배수나 측정한 데시벨 값이 아니에요.",EX)
  ]);

  const work=(v,km)=>resist(v)*km/3.6;
  const total=(v,n=1,rate=.6)=>work(v,100)+n*kinetic(v)*(1-rate);
  const energy=lesson("trainenergy","한 번 달리는 데 드는 에너지","400 t 열차의 출발부터 도착까지 에너지 장부를 써 봐요.","운동 에너지 회생 제동 정차 간격 승객 kWh",[
    step("출발","속도를 내는 데 얼마가 들까요?","자전거도 처음 속도를 올릴 때 힘이 들어요. 달리는 열차의 <b>운동 에너지</b>는 질량에 초속의 제곱을 곱한 뒤 반으로 나눈 값이에요.",speed,v=>["운동 에너지",num1(kinetic(v))+" kWh","시속 100 km일 때의 "+num1((v/100)**2)+"배예요. 출발할 때 적어도 이만큼은 줘야 해요.",meter("운동 에너지",kinetic(v),kinetic(300))],"1 kWh는 1 kW로 한 시간 동안 한 일이에요. 줄로 바꾸면 360만 J이에요."),
    step("달리기","저항을 이긴 일도 더해요","시속 300 km를 유지하려면 공기 저항 54 kN과 구름 저항 8 kN을 이겨야 해요. 힘에 거리를 곱하면 일이 돼요.",slide("거리",10,100,10," km"),km=>["달리는 데",num1(work(300,km))+" kWh","62 kN × "+km+" km를 3.6으로 나누면 kWh가 돼요. 거리가 두 배면 일도 두 배예요.",graph(["공기","구름"],[54*km/3.6,8*km/3.6],1500,0)],"1 kN으로 1 km를 밀면 100만 J만큼 일해요."),
    step("돌려받기","출발 에너지에서 얼마를 뺄까요?","시속 300 km에서 멈춰요. 돌려받은 전기를 출발 때 준 운동 에너지에서 빼면 한 번 속도를 냈다가 잃는 몫이 남아요.",slide("회수율",0,80,10,"%",60),v=>{
      const e=kinetic(300);
      return ["순소비량",num1(e*(1-v/100))+" kWh",num1(e*v/100)+" kWh를 되찾아요. 달리며 공기를 민 일은 돌려받지 못해요.",graph(["회수","손실"],[e*v/100,e*(1-v/100)],e,0)];
    }),
    step("정차 간격","중간에 몇 번 설까요?","100 km를 똑같이 나눠 달려요. 매번 시속 300 km까지 올리고 멈출 때 60%를 되찾아요. 중간역에 설 때마다 출발이 한 번 늘어요.",slide("중간 정차",0,3,1,"회",1),v=>{
      const g=road(-162);
      for(let i=0;i<=v+1;i++)g.B.push(box("stop"+i,-285+560*i/(v+1),62,0,17,28,42,"sun"));
      return ["전체 에너지",num(total(300,v+1))+" kWh","약 "+(100/(v+1)).toFixed(1)+" km마다 서요. 달리는 몫에 출발 때 잃는 몫을 "+(v+1)+"번 더해요.",g];
    },"가속과 감속 거리를 따로 나누지 않고 전 구간에 최고 속도의 저항을 써서 크게 잡았어요."),
    step("한 사람당","같이 타면 몫이 작아져요","중간 정차 없이 100 km를 가요. 시속 300 km, 회수율 60%로 구한 열차 전체 에너지를 탄 사람 수로 나눠요.",slide("승객",100,500,50,"명",300),v=>{
      const g=road(-136);g.B.push(part("crowd","people",142,0,{n:v/50}));g.L.push(under(g.B.at(-1),v+"명"));
      return ["한 사람당",num1(total(300)/v)+" kWh","약 "+num(total(300))+" kWh를 "+v+"명이 나눠요. 두 배로 타면 한 사람 몫은 절반이에요.",g];
    },"승객을 포함한 총질량을 400 t으로 고정하고 냉난방은 뺐어요."),
    step("다른 탈것","같은 거리와 인원 기준으로 봐요","100 km에 자동차 한 대는 18 kWh, 비행기는 한 사람당 30 kWh로 가정해요. 열차 승객은 300명이에요.",choose("자동차 탑승","1명","2명","4명"),v=>{
      const car=18/2**v;
      return ["차 한 사람당",car+" kWh","열차 한 사람당 약 "+(total(300)/300).toFixed(1)+" kWh예요. 자동차는 "+2**v+"명이 타서 "+car+" kWh씩 나눠요.",graph(["열차","자동차","비행기"],[total(300)/300,car,30],30,1)];
    },"비교 연습용 숫자예요. 실제 순위는 탑승률과 이동 거리, 연료와 전기를 만드는 과정에 따라 달라져요.",EX),
    step("운행 선택","시간 여유를 어떻게 쓸까요?","중간 정차 없이 100 km를 달려요. 속도를 낮추면 출발에 드는 에너지와 공기를 미는 일이 함께 줄어요.",speed,v=>["전체 에너지",num(total(v))+" kWh","일정한 속도로만 달리면 "+num1(6000/v)+"분 걸려요. 시속 300 km에 비해 약 "+num(total(300)-total(v))+" kWh를 아껴요.",graph(["선택한 속도","시속 300 km"],[total(v),total(300)],total(300))],"회수율은 60%예요. 실제 운행에서는 역에 닿기 전에 모터를 끄고 관성으로 달리기도 해요.")
  ]);
  return {TRACTION:traction,POWER_L:power,BRAKE:brake,AERO:aero,ENERGY:energy};
})();
