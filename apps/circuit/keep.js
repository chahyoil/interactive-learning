/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
const EXAMPLE="부품과 수치는 설명을 위해 단순화한 예시예요.";
const block=(id,x,y,z,w,d,h,tone="",face="")=>({id,x,y,z,w,d,h,tone,face});
const disc=(id,x,y,z,d,h,tone)=>({...block(id,x-d/2,y-d/2,z,d,d,h,tone),...CYL});
const wire=(p,tone="solid")=>({p,tone});
const axial=(id,x,y,z,w,d,tone)=>({...block(id,x,y-d/2,z-d/2,w,d,d,tone),axis:"x",p:circleP()});
const resistor=(x,y,z,tone)=>[axial("res",x,y,z,92,30,tone),
  ...[0,104].map(dx=>axial("collar"+dx,x+dx-12,y,z,12,38,tone))];
const ground=(x,y,z)=>[wire([[x,y,z],[x,y,z-18]]),
  ...[18,12,6].map((r,i)=>wire([[x-r,y+r,z-18-i*7],[x+r,y-r,z-18-i*7]]))];
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// 심을 감은 선 사이로 드러나는 구간마다 나눠 그려요.
function coil(x,y,z,n){
  const parts=[axial("core",x-16,y,z,16,z*1.2,"dark")];
  for(let i=0;i<n;i++){
    const at=x+24*i;
    parts.push(axial("turn"+i,at,y,z,16,2*z,"sun"),
      axial("gap"+i,at+16,y,z,i===n-1?16:8,z*1.2,"dark"));
  }
  return parts;
}
const slide=(S,key,label,min,max,step,unit)=>ctl(range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit));
const choosePart=(S,key,label,opts)=>ctl(picks(label,key,opts,S[key]));
const fmt=x=>+x.toFixed(2);
const lamp=(x,y,a,color="sun")=>[
  ...[-1,1].map(i=>disc("pin"+i,x+i*13,y,0,6,37,"dark")),
  disc("rim",x,y,37,70,10,"dark"),disc("led",x,y,47,56,44,a?color:""),
  ...seq(3,i=>disc("cap"+i,x,y,91+i*7,52-i*12,7,a?color:"")),
  ...a?[-1,0,1].map(i=>rod("ray"+i,[x+i*39,145-Math.abs(i)*17],[x+i*(44+36*a),162+45*a-Math.abs(i)*22],{y:y-4,t:8,width:8,tone:color})):[]
];
// x와 y를 반대로 움직여 화면에서 시간축을 수평으로 놓아요.
const point=(u,z)=>[300*u-150,150-300*u,z];
function trace(f,base,scale,tone="acc",n=96){
  return {...wire(seq(n+1,i=>point(i/n,base+scale*f(i/n))),tone+" thick"),over:1};
}
function scope(f,base,scale,id="out",tone="acc"){
  const B=seq(25,i=>{
    const u=i/24,v=f(u)*scale,[x,y]=point(u,0);
    return disc(id+i,x,y,base+Math.min(v,0),10,Math.max(1,Math.abs(v)),tone+" thin");
  });
  return {B,W:[wire([point(0,base),point(1,base)],"mute"),trace(f,base,scale,tone)]};
}

const L1=(()=>{
  const current=v=>1e-9*Math.expm1(v/.026); // mA
  const R=[150,300,330,470], ledI=S=>3000/R[S.r];
  function junction(S){
    const joined=S.step>0, gap=joined?0:38, edge=joined?[45,15,78][S.bias]:0;
    const B=[],L=[];
    for(const i of [-1,1]){
      const x=i*(100+gap),tone=i<0?"sun":"acc";
      B.push(block("si"+i,x-100,-70,0,200,140,42,tone,i<0?"p형":"n형"));
      L.push({id:"kind"+i,x,y:0,z:110,dy:-24,text:i<0?"정공":"전자"});
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const a=S.bias===1?28+j*36:26+j*46;
        if(a>edge) B.push(disc("q"+i+j+k,i*(gap+a),k*42-42,42,24,13,i<0?"ghost":"dark"));
      }
    }
    if(joined){
      B.push(block("zone",-edge,-70,42,2*edge,140,5,"dark"));
      for(const i of [-1,1]) for(const y of [-42,0,42])
        B.push({...block("fixed"+i+y,i*edge/2-7,y-10,47,14,20,2,"dark"),top:i<0?"−":"+",ts:13});
    }
    if(S.bias===1) return {B,L,W:[{p:[[-80,100,6],[80,100,6]],arrow:1,tone:"acc thick"}]};
    return {B,L};
  }
  function curveIV(S){
    const u=(S.mv-480)/160,f=t=>current(.48+.16*t),g=scope(f,0,4);
    const [x,y,z]=point(u,4*f(u));
    g.W.push({p:[[x,y,z+36],[x,y,z+4]],arrow:1,tone:"sun thick",over:1});
    g.V=[[0,0,215]];
    return g;
  }
  function led(S){
    const i=ledI(S);
    return {B:[disc("cell",-174,0,0,76,90,"dark"),disc("plus",-174,0,90,32,10,"sun"),
      ...resistor(-46,0,38,i>10?"bad":"acc"),
      ...lamp(170,0,i/20,"bad")],
      W:[wire([[-174,0,100],[-105,0,100],[-105,0,38],[-58,0,38]]),wire([[58,0,38],[100,0,38],[100,0,0],[157,0,0]]),wire([[183,0,0],[183,130,0],[-174,130,0],[-174,0,0]])],
      L:[{id:"v",x:-174,y:0,z:110,dy:-32,text:"5 V"},{id:"r",x:0,y:0,z:90,dy:-32,text:R[S.r]+" Ω"}]};
  }
  const defaults={bias:0,mv:600,r:2};
  return {id:"diode",title:"한쪽으로만 흐르는 전기",sub:"실리콘 속 빈자리에서 출발해 LED에 알맞은 저항을 찾아요.",legend:EXAMPLE,
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
    goals:[["전자와 정공",0],["접합부가 하는 일",2],["전압으로 전류 구하기",3],["LED 전류 제한하기",5]],
    hud:S=>S.step<3?[["p형","붕소"],["n형","인"],["장벽",S.step?["있음","낮아짐","높아짐"][S.bias]:"접합 전",1]]:
      S.step===3?[["전압",S.mv+" mV"],["전류",fmt(current(S.mv/1000))+" mA",1]]:
      [["저항 양끝","3 V"],["LED 전류",fmt(ledI(S))+" mA",1]],
    steps:[
      {n:"불순물",k:"개념",h:"전자 하나가 남거나 모자라요",
       b:"<p>실리콘에 인 원자를 조금 섞으면 움직일 전자가 남는 <b>n형</b>이 돼요. 붕소를 섞으면 전자가 모자란 <b>p형</b>이 돼요.</p><p>점선은 전자가 빈 자리인 정공이에요. 옆 전자가 채우면 빈자리가 옮겨 가요.</p>",scene:junction},
      {n:"접합부",k:"원리",h:"맞닿은 곳에 장벽이 생겨요",
       b:"<p>두 영역의 경계가 <b>접합부</b>예요. 전자가 건너가 정공을 채우면 경계 근처엔 움직일 전자와 정공이 드물어져요.</p><p>어두운 띠에 남은 고정 전하가 더 넘어오려는 전자를 밀어내요.</p>",scene:junction},
      {n:"방향",k:"직접 해보기",h:"어느 쪽에 플러스를 걸까요?",
       b:"<p>이 접합을 이용한 부품이 <b>다이오드</b>예요. p형 쪽 전압을 높이면 장벽이 낮아져요.</p>",
       c:S=>choosePart(S,"bias","높은 전압을 걸 쪽",["연결 전","p형","n형"])+"<p>"+["양쪽으로 오가는 양이 같아요.","화살표는 전류 방향이에요. 전자는 반대로 움직여요.","띠가 넓어져 아주 작은 전류만 새요."][S.bias]+"</p>",scene:junction},
      {n:"전류 곡선",k:"직접 해보기",h:"60 mV 차이가 얼마나 클까요?",
       b:"<p>전압 V를 볼트로 넣으면 이 다이오드의 전류는 <b>10⁻⁹ × (e<sup>V/0.026</sup> − 1) mA</b>예요. e는 약 2.718이에요.</p>",
       c:S=>slide(S,"mv","순방향 전압",480,640,5," mV")+"<p>540 mV와 600 mV를 비교해 보세요. 전류가 약 10배가 돼요.</p>",
       legend:"가로는 전압, 높이는 전류예요. 실온의 이상적인 접합 예시예요.",scene:curveIV},
      {n:"빛",k:"개념",h:"빛을 내는 다이오드도 있어요",
       b:"<p>LED는 전자와 정공이 만날 때 빛을 내는 재료로 만들어요. 전류가 너무 커지지 않게 저항을 한 줄로 이어요.</p><p>5 V 중 빨간 LED에 약 2 V가 걸리면 저항에는 3 V가 남아요.</p>",scene:led},
      {n:"저항",k:"직접 해보기",h:"10 mA 이하로 켜 볼까요?",
       b:"<p>3 V ÷ 0.01 A = <b>300 Ω</b>이에요. 이 값보다 조금 큰 저항을 골라 여유를 둬 보세요.</p>",
       c:S=>choosePart(S,"r","저항 (Ω)",R)+"<p>3 V ÷ "+R[S.r]+" Ω ≈ "+fmt(ledI(S))+" mA<br>"+["목표를 넘어요.","딱 10 mA예요.","조금 여유가 생겨요.","전류가 더 줄어 빛도 약해져요."][S.r]+"</p>",scene:led}
    ]};
})();

const L2=(()=>{
  const gate=S=>S.step<3?S.v:S.t<S.d/100?5:0;
  function device(S){
    const v=gate(S), on=v>2, pulse=S.step>=3;
    const B=[block("body",-170,-60,0,340,120,54,"","p형 바탕"),
      block("oxide",-88,-60,78,176,120,10,"sun"),
      block("gate",-88,-60,88,176,120,35,"dark","게이트"),
      block("surface",-88,-60,54,176,120,24,on?"acc":""),
      ...[-1,1].map(i=>block("end"+i,i*129-41,-60,54,82,120,34,"acc",i<0?"소스":"드레인"))];
    for(let i=0;i<Math.max(0,v-2)*3;i++) B.push({...block("e"+i,-80+i*18,61,61,10,4,10,"dark"),...WHEEL});
    const W=[];
    if(on) W.push({p:[[130,104,8],[-130,104,8]],tone:"acc thick",arrow:1});
    if(S.step>=2){
      B.push(...lamp(200,-145,on?1:0),...resistor(-110,-214,70,"sun"));
      W.push(wire([[-170,-214,70],[-122,-214,70]]),wire([[-6,-214,70],[48,-214,70],[48,-214,0],[187,-214,0],[187,-145,0]]),
        wire([[213,-145,0],[236,-145,0],[236,0,0],[236,0,71],[170,0,71]]));
      B.push({...disc("supply",-170,-214,0,38,70,"dark"),top:"+"});
      W.push(wire([[-170,-214,0],[-216,-214,0],[-216,0,0],[-216,0,71],[-170,0,71]]));
    }
    if(pulse){
      B.push(...seq(20,i=>block("tick"+i,-200+i*20,170,0,17,44,i<S.d/5?48:6,i<S.d/5?"sun":"dark")));
      W.push(wire([[-200,239,0],[200,239,0]],"mute"));
      B.push(disc("now",-200+400*S.t,239,0,18,16,"acc"));
    }
    return {B,V:[[-255,220,0],[240,-150,210]],W};
  }
  const defaults={v:0,d:50,t:0,sw:1};
  return {id:"mosfet",title:"트랜지스터 스위치",sub:"게이트로 전류를 끊었다 이으며 LED의 밝기를 조절해요.",legend:"문턱이 2 V인 n채널 MOSFET의 단순화한 예시예요.",
    goals:[["게이트와 절연막",0],["전자가 다니는 길",1],["스위치로 쓰기",2],["PWM 평균 전류",4]],
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults,{v:S.step===1?3:S.step===2?5:0}),
    acts:{run:(S,dt)=>{S.t=(S.t+dt/3)%1;}},
    hud:S=>S.step<3?[["게이트 전압",gate(S)+" V",1],["통로",gate(S)>2?"열림":"닫힘"],...(S.step===2?[["전류",gate(S)?"10 mA":"0 mA"]]:[])]:
      [["켜진 시간",S.d*10+" µs"],["순간",gate(S)?"10 mA":"0 mA"],["평균",S.d/10+" mA",1]],
    steps:[
      {n:"세 단자",k:"개념",h:"게이트 아래에 얇은 막이 있어요",
       b:"<p><b>MOSFET</b>은 전압으로 전류를 조절하는 트랜지스터예요. 양쪽 n형 영역이 소스와 드레인이에요.</p><p>노란 절연막은 전자가 게이트에서 바탕으로 바로 넘어가지 못하게 해요.</p>",scene:device},
      {n:"통로",k:"직접 해보기",h:"막 너머로 전자를 끌어당겨요",
       b:"<p>소스보다 게이트 전압을 높이면 막 아래로 전자가 모여요. 문턱을 넘으면 두 끝을 잇는 길인 <b>채널</b>이 생겨요.</p>",
       c:S=>slide(S,"v","소스 기준 전압",0,5,1," V")+"<p>드레인 전압이 더 높을 때 화살표 방향으로 전류가 흘러요.</p>",scene:device},
      {n:"스위치",k:"직접 해보기",h:"통로를 활짝 열어 불을 켜요",
       b:"<p>LED와 저항을 드레인 쪽에 달았어요. 여기서는 5 V로 충분히 켜면 통로의 저항이 아주 작아져요.</p>",
       c:S=>ctl(picks("게이트 전압","sw",["0 V","5 V"],S.v/5))+"<p>문턱은 전류가 흐르기 시작하는 전압이에요. 충분히 켜지는 전압은 부품마다 달라요.</p>",scene:device},
      {n:"반복",k:"원리",h:"한 주기를 천천히 돌려 봐요",
       b:"<p>1초에 1,000번씩 같은 동작을 반복해요. 한 바퀴는 1,000 µs(마이크로초)예요.</p><p>앞쪽 점이 높은 칸을 지날 때만 LED가 켜져요. 실제로는 아주 빨라서 계속 켜진 듯 보여요.</p>",
       c:()=>ctl(playBtn("run","느리게 보기",16)),scene:device},
      {n:"PWM",k:"직접 해보기",h:"켜 두는 비율로 빛을 조절해요",
       b:"<p>켜진 구간의 폭을 바꾸는 방법이 <b>PWM</b>이에요. 켰을 때 전류는 그대로 두고 평균을 바꿔요.</p>",
       c:S=>slide(S,"d","켜진 비율",0,100,5,"%")+"<p>10 mA × "+S.d+"% = <b>"+S.d/10+" mA</b></p>"+ctl(playBtn("run","느리게 보기",16)),scene:device}
    ],changed:(S,k)=>{if(k==="sw") S.v=5*S.sw;}};
})();

const L3=(()=>{
  const gain=S=>1+S.rf/2, peak=S=>gain(S)*S.a;
  const sine=u=>Math.sin(4*Math.PI*u);
  function amp(S){
    const g=gain(S), noise=S.noise/1000;
    const input=u=>S.a*sine(u)+noise*Math.sin(34*Math.PI*u);
    const output=u=>S.step===0?-g*input(u):Math.max(-4,Math.min(4,g*input(u)));
    const plot=scope(output,80,21);
    plot.W.push(trace(input,80,21,"sun"));
    if(S.step===0){
      plot.B.push(block("fet",-85,-38,235,124,58,66,"dark","MOSFET"));
      for(let i=0;i<3;i++) plot.B.push(disc("leg"+i,-65+42*i,-10,195,9,40,""));
      plot.B.push(...resistor(90,-10,325,"sun"),disc("supply",224,-10,317,20,16,"sun"));
      plot.W.push(wire([[-165,-10,195],[-65,-10,195]],"sun"),
        wire([[19,-10,195],[64,-10,195],[64,-10,325],[78,-10,325]]),
        wire([[194,-10,325],[224,-10,325]]),
        wire([[64,-10,195],[150,-10,195]],"acc"),...ground(-23,-10,195));
      plot.L=[{id:"rail",x:224,y:-10,z:333,dy:-68,text:"전원"}];
    }else{
      plot.B.push(prism("amp",[[-68,202],[-68,314],[52,258]],{y:-24,t:44,tone:"acc"}));
      plot.B.push(block("rf",-65,-24,355,130,44,34,"sun",S.rf+" kΩ"),block("rg",-242,-24,241,94,44,34,"","2 kΩ"));
      plot.W.push(wire([[-148,0,258],[-106,0,258],[-106,0,282],[-68,0,282]]),
        wire([[-106,0,282],[-106,0,372],[-65,0,372]]),wire([[65,0,372],[107,0,372],[107,0,258],[52,0,258]]),
        wire([[-154,0,232],[-68,0,232]],"sun"),wire([[-276,0,258],[-242,0,258]]),
        ...ground(-276,0,258),wire([[107,0,258],[158,0,258]],"acc"));
      for(const z of [232,282]) plot.W.push({...wire([[-56,20,z],[-36,20,z]],"sun"),over:1});
      plot.W.push({...wire([[-46,20,222],[-46,20,242]],"sun"),over:1});
    }
    if(S.step===3) for(const z of [-4,4])plot.W.push(wire([point(0,80+21*z),point(1,80+21*z)],"bad"));
    return plot;
  }
  const defaults={a:.4,rf:8,noise:0};
  return {id:"amplifier",title:"작은 신호 키우기",sub:"마이크에서 나온 작은 전압의 모양을 지키며 키워 봐요.",legend:"노란 선은 입력, 푸른 선은 출력이에요. 설명용 예시예요.",
    goals:[["트랜지스터의 증폭",0],["되먹임과 배율",2],["잘림과 잡음",4]],
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults,{a:S.step===3?1:0.4,noise:S.step===4?60:0}),
    hud:S=>S.step===4?[["신호 크기","2 V"],["출력 잡음",5*S.noise+" mV",1]]:
      [["입력 최고",S.a+" V"],["배율",gain(S)+"배",1],["출력 최고",fmt(Math.min(4,peak(S)))+" V",1]],
    steps:[
      {n:"증폭",k:"개념",h:"이번엔 통로를 조금씩 바꿔요",
       b:"<p>게이트 전압을 중간에 맞추고 작은 신호를 얹어요. 전류가 늘면 저항에 걸리는 전압이 커져 드레인 전압은 내려가요.</p><p>노란 입력보다 큰 푸른 출력이 생겨요. 추가 에너지는 전원에서 와요.</p>",
       scene:amp,
       legend:"드레인에서 보면 위아래가 뒤집혀요. 신호 변화만 그린 예시예요."},
      {n:"되먹임",k:"원리",h:"출력 일부를 입력으로 돌려줘요",
       b:"<p>삼각형은 여러 트랜지스터로 만든 <b>연산 증폭기</b>예요. 두 입력의 전압 차이를 크게 키워요.</p><p>아래쪽에 신호를 넣고 위쪽에 출력 일부를 돌려주면 차이가 줄어요. 이게 음의 되먹임이에요.</p>",scene:amp},
      {n:"배율",k:"직접 해보기",h:"저항 두 개로 몇 배가 될까요?",
       b:"<p>왼쪽 저항은 0 V에 이어져요. 두 입력 전압이 거의 같아지려면 출력은 입력의 <b>1 + 위 저항 ÷ 왼쪽 저항</b>배가 돼야 해요.</p>",
       c:S=>slide(S,"rf","위 저항",2,16,2," kΩ")+"<p>1 + "+S.rf+" ÷ 2 = <b>"+gain(S)+"배</b><br>0.4 V × "+gain(S)+" = "+fmt(peak(S))+" V</p>",scene:amp},
      {n:"잘림",k:"직접 해보기",h:"꼭대기가 평평해졌어요",
       b:"<p>출력 범위가 −4 V에서 +4 V까지예요. 그 밖으로 나가려는 부분은 <b>잘려서</b> 소리도 달라져요.</p>",
       c:S=>slide(S,"a","입력 최고 전압",.2,1.4,.1," V")+"<p>"+S.a+" V × 5 = "+fmt(peak(S))+" V<br>"+(peak(S)>4?"4 V에서 막혀요.":"모양을 유지해요.")+"</p>",scene:amp},
      {n:"잡음",k:"직접 해보기",h:"작은 떨림도 함께 커져요",
       b:"<p>원하지 않는 신호를 <b>잡음</b>이라고 해요. 여기에 빠른 떨림을 섞어 볼게요. 신호와 잡음을 똑같이 키우면 둘의 비율은 그대로예요.</p>",
       c:S=>slide(S,"noise","입력 잡음 크기",0,100,5," mV")+"<p>"+S.noise+" mV × 5 = "+5*S.noise+" mV</p>",scene:amp}
    ]};
})();

const L4=(()=>{
  // kΩ × µF = ms
  const tau=S=>S.r*100, charge=t=>5*(-Math.expm1(-t));
  const ratio=S=>1/Math.hypot(1,2*Math.PI*S.f*.1);
  const half=S=>tau(S)*Math.log(2);
  function plates(S){
    const blink=S.step===5, charging=S.t<1;
    const v=blink?(charging?5-10/3*2**(-S.t):10/3*2**(1-S.t)):S.step===1?charge(S.ms/tau(S)):5;
    const B=[],W=[];
    for(const i of [-1,1]){
      const y=i<0?-125:43;
      B.push(block("plate"+i,-178,y-5,0,154,10,146,i<0?"acc":"sun"));
      for(let j=0;j<Math.round(v*3);j++){
        const x=-163+j%5*30,z=15+Math.floor(j/5)*46;
        B.push({...block("charge"+i+j,x-3,y+5,z,23,5,23,i<0?"dark":"",i<0?"−":"+"),...WHEEL,fs:17});
      }
    }
    if(blink){
      B.push(...lamp(155,-80,charging?1:0),
        block("switch",36,67,0,112,62,44,charging?"acc":"dark","스위치"),
        {...block("clock",61,75,44,46,46,8,"sun"),axis:"z",p:gearP(10),rot:Math.PI*S.t});
      W.push(wire([[-24,43,28],[8,43,28],[8,98,28],[36,98,28]]),
        wire([[115,67,22],[115,-80,22],[142,-80,22],[142,-80,0]]),
        wire([[-24,-125,0],[-24,-145,0],[168,-145,0],[168,-80,0]]));
    }
    else if(S.step===1){
      for(const b of B){ b.x+=101; b.z+=285; }
      const g=scope(u=>charge(5*u),65,20);
      B.push(...g.B);
      const [x,y]=point(S.ms/tau(S)/5,0);
      return {B,W:[...g.W,{p:[[x,y,50],[x,y,65+v*20]],tone:"sun thick",over:1}]};
    }else{
      B.push(...coil(45,-135,54,7));
      W.push(wire([[45,-135,54],[5,-135,54],[5,-65,54],[5,-65,0]]),wire([[205,-135,54],[255,-135,54],[255,-135,0]]));
      if(S.step===2){
        for(const sign of [-1,1]) W.push(wire(seq(65,i=>{
          const t=i*Math.PI/32;
          return [125+142*Math.cos(t),-135,54+sign*56*(1+Math.sin(t))];
        }),"acc"));
      }
      return {B,W,L:[S.step===0
        ?{id:"capacitor",x:-101,y:-41,z:216,dy:-40,text:"축전기"}
        :{id:"inductor",x:125,y:-135,z:185,dy:-46,text:"코일"}]};
    }
    return {B,W,V:[[-200,60,0],[180,-90,208]]};
  }
  function filter(S){
    const phase=Math.atan(2*Math.PI*S.f*.1);
    const g=scope(u=>ratio(S)*Math.sin(4*Math.PI*u-phase),0,82);
    g.W.push(trace(u=>Math.sin(4*Math.PI*u),0,82,"sun"));
    g.B.push(block("res",-164,-15,225,106,40,40,"dark","1 kΩ"),
      ...[-1,1].map(i=>block("c"+i,49,-20,225+i*14,86,50,9,"acc")));
    g.W.push(wire([[-58,5,245],[0,5,245],[0,5,300],[160,5,300]]),
      wire([[92,5,300],[92,5,248]]),wire([[92,5,211],[92,5,174]]),...ground(92,5,174),
      wire([[-230,5,245],[-164,5,245]],"sun"),wire([[160,5,300],[218,5,300]],"acc"));
    return g;
  }
  const defaults={ms:1000,r:10,f:2,t:0};
  return {id:"storage",title:"전기를 담아 두는 부품",sub:"전압이 천천히 바뀌는 성질로 잡음을 줄이고 불빛에 박자를 줘요.",legend:EXAMPLE,
    goals:[["축전기의 두 판",0],["RC 충전 시간",1],["코일과 자기장",2],["빠른 떨림 줄이기",4],["충전과 방전 반복하기",5]],
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
    acts:{blink:(S,dt)=>{S.t=(S.t+1000*dt/half(S))%2;}},
    hud:S=>S.step===1?[["RC","1초"],["충전",fmt(100*charge(S.ms/1000)/5)+"%"],["전압",fmt(charge(S.ms/1000))+" V",1]]:
      S.step===5?[["한 주기",fmt(2*half(S)/1000)+"초",1],["축전기",S.t<1?"충전":"방전"]]:
      S.step>=3?[["입력 크기","1 V"],["출력 크기",fmt(ratio(S))+" V",1]]:
      [["축전기","전기장",S.step===0],["코일","자기장",S.step===2]],
    steps:[
      {n:"두 판",k:"개념",h:"떨어진 두 판에 전하가 쌓여요",
       b:"<p>왼쪽 두 판 사이에는 전기가 통하지 않는 물질이 있어요. 한 판에 전자가 쌓이고 다른 판에서는 빠져나가요.</p><p>이렇게 두 판 사이의 전기장에 에너지를 담는 부품이 <b>축전기</b>예요.</p>",scene:plates},
      {n:"충전",k:"직접 해보기",h:"1초가 지나면 얼마나 찰까요?",
       b:"<p>저항 R과 축전기 용량 C를 곱한 시간이 충전 속도를 정해요. 10 kΩ × 100 µF = 1초예요.</p><p>전압은 5 × (1 − e<sup>−t/RC</sup>) V예요.</p>",
       c:S=>slide(S,"ms","지난 시간",0,5000,100," ms")+"<p>"+S.ms/1000+"초 뒤 "+fmt(charge(S.ms/1000))+" V예요. 갈수록 천천히 차요.</p>",
       legend:"가로는 0~5초, 높이는 전압이에요. 빈 축전기에서 시작한 예시예요.",scene:plates},
      {n:"코일",k:"원리",h:"감은 선은 전류 변화를 늦춰요",
       b:"<p>오른쪽처럼 선을 감은 <b>코일</b>은 전류가 흐르면 자기장에 에너지를 담아요.</p><p>전류가 줄 때는 같은 방향으로 계속 흐르게 하는 전압이 생겨요. 축전기는 전압이, 코일은 전류가 갑자기 바뀌기 어려워요.</p>",scene:plates},
      {n:"필터",k:"원리",h:"느린 변화만 잘 따라가요",
       b:"<p>저항을 거쳐 축전기를 충전하고 두 판 사이 전압을 읽어요. 입력이 빨리 바뀌면 다 차기도 전에 다시 빠져요.</p><p>이렇게 느린 신호는 잘 통과시키고 빠른 신호는 줄이는 회로가 <b>저역 통과 필터</b>예요.</p>",
       legend:"노란 선은 입력, 푸른 선은 출력이에요. RC가 0.1초인 예시예요.",scene:filter},
      {n:"주파수",k:"직접 해보기",h:"빠른 잡음은 얼마나 줄까요?",
       b:"<p>1초에 몇 번 떨리는지가 주파수(Hz)예요. 같은 높이로 더 빨리 흔들어 보세요. 매번 두 주기씩 펼쳐 보여 줘요.</p>",
       c:S=>slide(S,"f","주파수",.5,10,.5," Hz")+"<p>출력은 입력 크기의 "+fmt(100*ratio(S))+"%예요.</p>",
       legend:"노란 선은 입력, 푸른 선은 출력이에요. RC가 0.1초인 예시예요.",scene:filter},
      {n:"깜박임",k:"직접 해보기",h:"두 기준 사이를 오가게 해요",
       b:"<p>전압을 비교하는 스위치를 붙여요. 5 V의 ⅔에 닿으면 방전하고 ⅓까지 내려오면 다시 충전해요. 충전하는 동안만 불이 켜져요.</p>",
       c:S=>slide(S,"r","저항",5,25,1," kΩ")+ctl(playBtn("blink","깜박이기",16)),legend:"100 µF를 같은 저항으로 충전하고 방전해요. 한 주기는 약 1.39 × RC예요.",scene:plates}
    ]};
})();

const L5=(()=>{
  const ac=u=>10*Math.sin(4*Math.PI*u);
  const rect=u=>Math.max(0,Math.abs(ac(u))-1.4);
  const caps=[220,470,1000],eta=S=>S.eff/100;
  // 60 Hz(우리나라), 일정한 부하 전류 0.1 A. 두 주기 33.3 ms를 400칸으로 나눠요.
  function smooth(S){
    let v=0;
    const a=[];
    for(let i=-400;i<=400;i++){
      v=Math.max(rect(i/400),v-25/3/caps[S.cap]);
      if(i>=0)a.push(v);
    }
    return a;
  }
  function supply(S){
    const s=S.step,a=smooth(S);
    const f=u=>s===0?ac(u):s===1?rect(u):s===2?a[Math.round(u*400)]:5;
    const g=scope(f,0,11);
    if(s===2)g.W[1]=trace(f,0,11,"acc",400);
    if(s>=2)g.W.push(trace(s===2?rect:u=>a[Math.round(u*400)],0,11,"sun",400));
    if(s>=1){
      for(const y of [-50,50]){
        g.W.push(wire([[-137,0,218],[-137,y,218],[104,y,218],[104,0,218]]),
          wire([[-16,y,218],[-16,2*y,218]]));
      }
      for(let i=0;i<4;i++){
        const x=-112+i%2*114,y=-66+Math.floor(i/2)*100,on=(i===0||i===3)===!S.neg;
        g.B.push({...block("d"+i,x,y,202,70,32,32,on?"acc":"dark"),axis:"x",p:circleP()},
          {...block("stripe"+i,x+70,y,202,8,32,32,"sun"),axis:"x",p:circleP()});
      }
    }else{
      g.B.push({...block("source",-74,-30,172,148,30,148,"dark"),...WHEEL});
      g.W.push({...wire(seq(49,i=>[-48+2*i,0,246+24*Math.sin(i*Math.PI/24)]),"sun thick"),over:1});
      for(const i of [-1,1]){
        g.B.push(disc("terminal"+i,i*127,-15,240,18,12,"sun"));
        g.W.push(wire([[i*74,-15,246],[i*127,-15,246]]));
      }
    }
    if(s>=2){
      const h=55+caps[S.cap]/16;
      g.B.push(disc("can",152,-104,218,65,h,"acc"),disc("lid",152,-104,218+h,62,7,"dark"));
      g.W.push(wire([[104,0,218],[140,0,218],[140,-104,218]]),
        wire([[-137,0,218],[-165,0,218],[-165,-175,218],[164,-175,218],[164,-104,218]]));
      if(s===3){
        g.B.push(block("reg",204,-126,213,84,44,54,"dark","5 V"));
        g.W.push(wire([[140,0,218],[246,0,218],[246,-82,218]]),
          wire([[164,-175,218],[246,-175,218],[246,-126,218]]),wire([[288,-104,240],[336,-104,240]],"acc"));
      }
    }
    return g;
  }
  function power(S){
    if(S.step===4){
      const B=[block("switch",-208,-40,0,128,80,68,"dark","MOSFET"),
        ...coil(-10,0,42,6)];
      const pulses=seq(6,i=>[i/6,(i+.5)/6]).flatMap(([a,b])=>[point(a,246),point(a,310),point(b,310),point(b,246)]);
      return {B,W:[wire([[-260,0,42],[-208,0,42]]),wire([[-80,0,42],[-26,0,42]]),
        {...wire([[142,0,42],[235,0,42]],"acc thick"),arrow:1},
        wire([...pulses,point(1,246)],"sun thick")]};
    }
    const loss=5/eta(S)-5;
    const B=[block("use",-190,-45,0,120,90,150,"acc","출력"),
      block("heat",40,-45,0,120,90,30*loss,"bad"),
      ...seq(5,i=>block("fin"+i,45+i*23,-45,30*loss,14,90,24,"dark"))];
    return {B,L:[above(B[0],"5 W",{dy:-43}),above(B[1],fmt(loss)+" W 열",{dy:-68})],V:[[160,45,216]]};
  }
  const defaults={neg:0,cap:1,eff:90};
  return {id:"supply",title:"어댑터 속 들여다보기",sub:"교류의 물결을 고른 직류로 바꾸고 열로 빠지는 몫을 따져 봐요.",legend:"낮은 전압으로 원리를 보여 주는 예시예요.",
    goals:[["교류와 다리 정류",1],["전압의 출렁임 줄이기",3],["스위칭과 효율",5]],
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
    hud:S=>S.step===0?[["주파수","60 Hz"],["최고 전압","10 V"]]:
      S.step===1?[["입력 꼭짓점",S.neg?"−10 V":"+10 V"],["출력","+8.6 V",1]]:
      S.step<=3?[["평활 후 최저",fmt(Math.min(...smooth(S)))+" V",1],S.step===2?["출렁임",fmt(8.6-Math.min(...smooth(S)))+" V"]:["출력","5 V",1]]:
      [["입력",fmt(5/eta(S))+" W"],["출력","5 W"],["효율",S.eff+"%",1]],
    steps:[
      {n:"교류",k:"주의",h:"전압의 방향이 번갈아 바뀌어요",
       b:"<p><b>감전 위험이 있어요. 220V 콘센트 회로를 직접 만지지 마세요. 어댑터도 열지 마세요.</b></p><p>그림에서만 살펴봐요. 교류는 전압이 0을 지나 반대 부호로 바뀌어요. 전자 기기는 대개 한 방향의 직류가 필요해요.</p>",scene:supply},
      {n:"다리 정류",k:"원리",h:"네 개가 두 개씩 짝을 이뤄요",
       b:"<p>다이오드 네 개를 다리 모양으로 이어요. 입력이 뒤집히면 다른 두 개가 길을 열어 출력 쪽 전류 방향을 지켜요. 이게 <b>다리 정류</b>예요.</p>",
       c:S=>choosePart(S,"neg","입력 꼭짓점",["+10 V","−10 V"])+"<p>두 개를 지나며 0.7 V씩 줄어 10 − 1.4 = 8.6 V가 돼요.</p>",
       legend:"푸른 두 개가 전류를 보내요. 띠 쪽으로 흐르는 예시예요.",scene:supply},
      {n:"평활",k:"직접 해보기",h:"봉우리 사이를 채워요",
       b:"<p>봉우리에서 충전한 축전기가 다음 봉우리까지 전류를 내줘요. 이렇게 출렁임을 줄이는 게 <b>평활</b>이에요.</p>",
       c:S=>choosePart(S,"cap","축전기 용량 (µF)",caps)+"<p>용량이 클수록 같은 전류를 내줘도 전압이 덜 떨어져요.</p>",
       legend:"노란 선은 축전기가 없을 때, 푸른 선은 연결했을 때예요. 0.1 A를 쓰는 예시예요.",scene:supply},
      {n:"전압 조절",k:"원리",h:"남은 출렁임까지 줄여요",
       b:"<p>전압 조절기는 출력을 기준값과 비교해 5 V를 유지해요. 노란 선의 가장 낮은 곳도 조절에 필요한 전압보다 높아야 해요.</p><p>선형 방식은 남는 전압과 전류를 곱한 만큼 전력을 열로 내보내요.</p>",scene:supply},
      {n:"스위칭",k:"원리",h:"짧게 나눠 자주 보내요",
       b:"<p>스위칭 방식은 MOSFET을 빠르게 켜고 꺼요. 켜지면 양끝 전압이 작고 꺼지면 전류가 작아 열 손실이 적어요.</p><p>같은 전력을 더 자주 나눠 보내면 한 번에 담을 에너지가 줄어 코일이나 변압기를 작게 만들 수 있어요.</p>",
       legend:"노란 선이 높을 때 켜져요. 코일로 전력을 보내는 예시예요.",scene:power},
      {n:"효율",k:"직접 해보기",h:"5 W를 보내려면 얼마나 쓸까요?",
       b:"<p><b>효율 = 출력 ÷ 입력</b>이에요. 5 V로 1 A를 보내는 어댑터에서 효율을 높이면 열로 빠지는 몫은 어떻게 될까요?</p>",
       c:S=>slide(S,"eff","효율",50,98,1,"%")+"<p>입력은 5 ÷ "+eta(S)+" ≈ "+fmt(5/eta(S))+" W<br>열로 나가는 몫은 "+fmt(5/eta(S)-5)+" W예요.</p>",
       legend:"입력과 출력의 차이가 모두 열이 되는 예시예요.",scene:power}
    ]};
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
