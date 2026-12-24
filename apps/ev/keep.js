/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const example="설명을 위해 단순화한 예시예요.";
const turn=2*Math.PI;
const box=(id,x,y,z,w,d,h,tone="",extra={})=>({id,x,y,z,w,d,h,tone,...extra});
const slide=(S,key,label,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
const stateFor=defaults=>({
  init:()=>({step:0,...defaults(0)}),
  enter:S=>Object.assign(S,defaults(S.step))
});

const L1=(()=>{
  function cell(S){
    const B=[box("tray",-224,-64,0,448,128,16,"dark"),
      box("neg",-210,-50,16,82,100,126,"dark",{face:"음극 −"}),
      box("pos",128,-50,16,82,100,126,"acc",{face:"양극 +"})], W=[], L=[];
    if(S.step){
      B.push(box("liquid",-128,-50,16,256,100,36,"",{face:"전해질"}),
        box("film",-7,-50,52,14,100,94,"sun"),
        box("leftBath",-128,-50,52,121,100,70),
        box("rightBath",7,-50,52,121,100,70));
      for(let j=0;j<4;j++) B.push(box("pore"+j,-5,50,61+j*22,10,2,9,"dark",WHEEL));
      if(S.step===1) L.push(above(B[4],"분리막",{dy:-55}));
    }
    if(S.step>=2){
      const dir=S.step===3?-1:1;
      B.push(box("load",-60,-24,247,120,48,54,"",{face:dir>0?"모터":"충전기"}));
      for(const d of [-1,1]){
        const x=169*d;
        B.push(box("terminal"+d,x-13,-13,142,26,26,8,"",CYL));
        B.push(box("post"+d,x-3,-11,150,6,6,121),
          box("lead"+d,d<0?x-3:60,-11,271,112,6,6));
      }
      // 단면 앞쪽에 두 경로를 투영해 분리막 안에서도 입자가 보이게 해요.
      W.push({p:[[-119*dir,56,87],[119*dir,56,87]],tone:"acc",arrow:1,over:1});
      for(let i=0;i<4;i++){
        const u=(S.t+i/4)%1, x=(u*208-104)*dir;
        B.push(box("ion"+i,x-10,53,77,20,6,20,"acc",WHEEL));
        // 전자는 기기 안을 지나는 동안 보이지 않아요.
        const a=u*586, ex=dir*Math.max(-169,Math.min(169,a-293)), z=150+Math.min(124,a,586-a);
        if(Math.abs(ex)>70) B.push(box("electron"+i,ex-8,-5,z-8,16,8,16,"sun",WHEEL));
      }
    }
    return {B,W,L,V:S.step<2?[]:[[-224,64,0],[224,-64,0],[-60,-24,301],[224,64,0]]};
  }
  const flow=S=>ctl(playBtn("run",S.step===2?"방전하기":"충전하기",16));
  const energy=S=>S.v*S.q;
  function pack(S){
    const B=[box("base",-190,-90,0,380,180,34,"dark",{face:energy(S)+" Wh"})];
    for(let i=0;i<S.v/100;i++) for(let j=0;j<3;j++){
      const x=-174+i*90,y=-81+j*54,h=S.q*.9;
      B.push(box("can"+i+j,x,y,34,48,48,h,"acc",CYL),box("cap"+i+j,x+13,y+13,34+h,22,22,7,"sun",CYL));
    }
    return {B,V:[[-190,-90,225],[190,90,0]]};
  }
  return {id:"ions",title:"배터리 속 이온",sub:"전지 한 칸을 열어 두 갈래 길을 따라가요.",legend:example,
    ...stateFor(()=>({t:0,v:400,q:150})),acts:{run:(S,dt)=>{S.t=(S.t+dt/4)%1;}},
    goals:[["전지를 이루는 네 부분",1],["이온과 전자의 길",2],["충전 때 바뀌는 방향",3],["에너지를 구하는 법",5]],
    hud:S=>S.step<2?[["음극","−"],["양극","+"]]:S.step<4?[["이동 방향",S.step===2?"음극 → 양극":"양극 → 음극",1],["한 주기",Math.floor(S.t*100)+"%"]]:
      [["전압",S.v+" V"],["용량",S.q+" Ah"],["에너지",energy(S)/1000+" kWh",1]],
    steps:[
      {n:"두 전극",k:"개념",h:"리튬이 머물 자리가 둘이에요",b:"<p>전기차 배터리에는 작은 전지가 많이 들어 있어요. 하나를 잘라 보면 <b>음극과 양극</b>이 마주 보고 있어요. 두 전극은 리튬을 받아들이거나 내보낼 수 있어요.</p>",scene:cell},
      {n:"사잇길",k:"원리",h:"가운데 막에는 작은 구멍이 있어요",b:"<p>노란 <b>분리막</b>이 두 전극의 접촉을 막아요. 막의 구멍까지 액체인 <b>전해질</b>이 스며들어요.</p><p>전하를 띤 리튬 입자, 곧 리튬 이온은 이 액체를 따라 막을 건너요.</p>",scene:cell},
      {n:"방전",k:"직접 해보기",h:"전자는 밖으로 돌아가요",legend:"초록은 이온, 노랑은 전자예요. 이동 속도는 예시예요.",
       b:"<p>달릴 때 음극에서 나온 리튬 이온은 전해질을 지나 양극으로 가요. 전자는 바깥 회로를 지나며 모터에 에너지를 전해요.</p>",c:flow,scene:cell},
      {n:"충전",k:"직접 해보기",h:"충전기를 연결하면 길이 뒤집혀요",legend:"초록은 이온, 노랑은 전자예요. 이동 속도는 예시예요.",
       b:"<p>충전기가 양극에서 전자를 빼내 음극으로 보내요. 리튬 이온도 음극으로 돌아가요. 이때 공급한 에너지가 화학 에너지로 저장돼요.</p>",c:flow,scene:cell},
      {n:"용량",k:"직접 해보기",h:"얼마나 오래 보낼 수 있을까요",b:"<p>전류와 시간을 곱한 값이 전하량이에요. 용량이 150 Ah라면 이상적으로 50 A를 3시간 보낼 수 있어요.</p>",
       c:S=>ctl(slide(S,"q","용량",50,200,10," Ah"))+"<p>50 A로 쓰면 <b>"+S.q/50+"시간</b>이에요.</p>",scene:pack},
      {n:"에너지",k:"직접 해보기",h:"전압까지 곱하면 에너지예요",b:"<p>평균 전압(V)에 용량(Ah)을 곱해요. 1,000 Wh가 1 kWh예요.</p>",
       c:S=>ctl(slide(S,"v","평균 전압",100,400,100," V")+slide(S,"q","용량",50,200,10," Ah"))+"<p>"+S.v+" × "+S.q+" = <b>"+energy(S)+" Wh</b></p>",scene:pack}
    ]};
})();

const L2=(()=>{
  // 100 Ah, 개방 전압 3.2 + 잔량 비율, 내부 저항 0.002 Ω.
  // 4.2 V를 유지하면 남은 용량이 12분마다 1/e로 줄어요.
  function point(t,I){
    const cut=6000/I-12, i=I*Math.exp(-Math.max(0,t-cut)/12);
    const q=t<cut?t*I/60:100-i/5;
    return {i,q,v:3.2+q/100+.002*i,cut};
  }
  const current=S=>[50,100,75][S.temp];
  const read=S=>point(S.t,current(S));
  function curveScene(S){
    const I=current(S), end=6000/I-12+12*Math.log(I/5);
    const at=(t,z)=>{const x=250*(t/end-.5);return [x,-x,z];};
    const W=[],B=[];
    for(const k of [0,1]){
      const line=t=>{const a=point(t,I);return at(t,k?175+120*(a.v-3.2):1.25*a.i);};
      W.push({p:[at(0,k*175),at(end,k*175)],tone:"mute",arrow:1},
        {p:Array.from({length:101},(_,j)=>line(end*j/100)),tone:(k?"sun":"acc")+" thick"});
      const [x,y,z]=line(S.t);
      B.push(box("dot"+k,x-9,y-9,z-9,18,18,18,k?"sun":"acc",WHEEL));
    }
    const cut=read(S).cut;
    if(S.t!==cut) W.push({p:[at(S.t,0),at(S.t,300)],tone:"mute"});
    W.push({p:[at(cut,0),at(cut,300)]});
    return {B,W,L:["전류","전압"].map((text,k)=>({id:"axis"+k,x:-165,y:165,z:65+k*175,dy:0,text})),V:[at(end,315),at(0,-18)]};
  }
  const time=(S,a,b)=>ctl(slide(S,"t","지난 시간",a,b,1,"분"));
  return {id:"charge",title:"빨리 채우기",sub:"전지 한 칸에 100 Ah를 채우는 과정을 살펴봐요.",legend:"시간은 오른쪽으로 흘러요. 전압과 전류의 눈금은 다른 예시예요.",
    ...stateFor(s=>({t:[0,24,60,72,48,80][s],temp:1})),acts:{},
    hud:S=>{const a=read(S);return [["잔량",a.q.toFixed(1)+"%",1],["전류",a.i.toFixed(1)+" A"],["전압",a.v.toFixed(2)+" V"]];},
    goals:[["전류를 유지하는 구간",1],["전압을 유지하는 구간",2],["마지막이 느린 이유",3],["온도와 수명",5]],
    steps:[
      {n:"두 곡선",k:"개념",h:"위아래 두 점을 따라가요",b:"<p>위쪽 노란 선은 전지 양 끝의 <b>전압</b>, 아래 초록 선은 전하가 들어가는 빠르기인 <b>전류</b>예요.</p><p>세로 점선에서 두 곡선이 함께 꺾여요. 어느 쪽이 먼저 평평한가요?</p>",scene:curveScene},
      {n:"정전류",k:"직접 해보기",h:"처음에는 같은 양씩 채워요",b:"<p>전류를 100 A로 유지해요. 이걸 <b>정전류</b>라고 해요. 6분은 한 시간의 10분의 1이니 6분마다 10 Ah씩 들어가요.</p>",c:S=>time(S,0,48),scene:curveScene},
      {n:"정전압",k:"직접 해보기",h:"전압이 한도에 닿았어요",b:"<p>48분에 80%가 되면 이 전지는 4.2 V에 닿아요. 이제 전압을 고정하는 <b>정전압</b> 구간이에요. 전지 자체의 전압이 오를수록 전류를 밀어 넣을 전압 차가 줄어요.</p>",
       c:S=>time(S,48,83)+"<p>전압 차 "+(read(S).i*2).toFixed(1)+" mV ÷ 저항 2 mΩ ≈ "+read(S).i.toFixed(1)+" A</p>",scene:curveScene},
      {n:"마지막",k:"직접 해보기",h:"같은 10%에 몇 분이 걸릴까요",b:"<p>70%에서 80%까지는 6분이에요. 그 뒤에는 남은 빈자리의 절반을 채울 때마다 약 8.3분이 걸려요.</p>",
       c:S=>time(S,42,83)+"<p>전류가 5 A까지 줄면 약 84분, 잔량 99%에서 끝내요.</p>",scene:curveScene},
      {n:"온도",k:"직접 해보기",h:"차가운 전지는 천천히 채워요",b:"<p>추우면 이온이 음극에 들어가기 어려워요. 너무 뜨거워도 손상이 빨라져요. 여기서는 온도에 따라 전류 한도만 바꿔요.</p>",
       c:S=>ctl(picks("전지 온도","temp",["차가움","알맞음","뜨거움"],S.temp))+"<p>48분째를 비교해 보세요. 전압 한도에는 <b>"+read(S).cut+"분</b>에 닿아요.</p>",scene:curveScene},
      {n:"수명",k:"원리",h:"가득 찬 채로 보내는 시간도 중요해요",b:"<p>높은 전압에 오래 머물면 전지 안에서 원치 않는 반응이 늘 수 있어요. 특히 뜨거울 때 더 빨리 늙을 수 있어요.</p><p>그림에서 전압은 이미 한도에 닿았는데 전류는 조금씩 계속 흐르죠.</p>",r:"충전이 느려지는 잔량은 전지 종류와 온도, 충전 전류에 따라 달라요.",scene:curveScene}
    ],real:"실제로는"};
})();

const L3=(()=>{
  const phase=S=>[0,1,2].map(j=>Math.cos(S.a-j*turn/3));
  const rpm=S=>60*S.hz;
  function motor(S){
    const B=[box("ring",-187,-38,13,374,20,374,"dark",WHEEL),
      box("core",-126,-18,74,252,18,252,"",WHEEL)],W=[];
    const amps=phase(S);
    let X=0,Z=0;
    for(let j=0;j<(S.step?3:1);j++){
      const a=j*turn/3, c=Math.cos(a), s=Math.sin(a), i=amps[j];
      X+=i*c; Z+=i*s;
      for(const d of [-1,1]){
        const pos=r=>[d*c*r,200+d*s*r];
        B.push(rod("iron"+j+d,pos(116),pos(179),{y:1,t:12,width:26,tone:""}));
        for(let n=0;n<4;n++) B.push(rod("coil"+j+d+n,pos(123+n*13),pos(133+n*13),
          {y:14,t:9,width:30+26*Math.abs(i),tone:Math.abs(i)<.01?"":d*i>0?"acc":"sun"}));
      }
    }
    const rot=Math.atan2(Z,X),len=S.step?105:105*Math.abs(X);
    if(S.step>=2){
      B.push(box("disc",-92,24,108,184,12,184,"dark",{...WHEEL,rot:S.a}),
        box("magnet",-80,37,180,160,9,40,"acc",{axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:S.a-(.15+S.torque/500)}));
      B.push(box("north",57*Math.cos(S.a-(.15+S.torque/500))-12,47,188+57*Math.sin(S.a-(.15+S.torque/500)),24,7,24,"sun",WHEEL));
    }
    const base=S.step>=2?46:0, end=base+10;
    if(len>1)W.push({p:[[0,end,200],[len*Math.cos(rot),end,200+len*Math.sin(rot)]],tone:"solid thick",arrow:1,over:1});
    B.push(box("hub",-13,base,187,26,10,26,"",WHEEL));
    return {B,W,V:[[-200,-40,400],[200,70,0],[-200,70,0],[200,-40,400]]};
  }
  const spin=S=>ctl(slide(S,"hz","주파수",10,100,5," Hz")+playBtn("spin","돌리기",16));
  return {id:"motor",title:"모터가 도는 이유",sub:"세 코일이 만든 자기장을 자석이 따라가요.",legend:"노랑과 초록은 반대 극이에요. 한 쌍의 자극을 쓴 예시로, 재생은 100배 느려요.",
    ...stateFor(()=>({a:0,hz:30,torque:100,force:200})),
    acts:{flip:S=>{S.a=S.a?0:Math.PI;},spin:(S,dt)=>{S.a+=dt*turn*S.hz/100;}},
    goals:[["코일의 두 극",0],["세 전류가 만드는 회전",2],["주파수와 회전수",3],["토크와 출력",5]],
    hud:S=>S.step<3?phase(S).slice(0,S.step?3:1).map((v,j)=>["ABC"[j]+"상",Math.round(v*100)+"%",1]):
      S.step===4?[["힘",S.force+" N"],["토크",S.force*.5+" N·m",1]]:
      [["회전수",rpm(S)+" rpm",1],["토크",S.torque+" N·m"],["출력",(turn*S.hz*S.torque/1000).toFixed(1)+" kW",1]],
    steps:[
      {n:"코일",k:"직접 해보기",h:"감은 전선도 자석이 돼요",b:"<p>전선을 감은 코일에 전류를 흘리면 자석처럼 두 극이 생겨요. 전류 방향을 바꾸면 가운데 자기장 화살표는 어떻게 될까요?</p>",c:()=>ctl(act("flip","전류 뒤집기")),scene:motor},
      {n:"3상",k:"직접 해보기",h:"세 전류의 박자를 어긋나게 해요",b:"<p>코일 세 쌍을 120도씩 벌려 놓아요. 전류도 한 주기의 3분의 1씩 늦춰 흘려요. 이 세 흐름을 <b>3상</b>이라고 해요.</p>",
       c:()=>ctl(playBtn("spin","자기장 돌리기",16))+"<p>굵을수록 전류가 커요. 세 자기장을 더한 화살표를 보세요.</p>",scene:motor},
      {n:"회전자",k:"직접 해보기",h:"안쪽 자석이 화살표를 쫓아요",b:"<p>축에 자석을 달았어요. 자석의 노란 끝이 자기장과 나란해지려 할 때 축을 비트는 힘이 생겨요. 자기장이 계속 앞서 가면 축도 따라 돌아요.</p>",
       c:()=>ctl(playBtn("spin","축 돌리기",16)),scene:motor},
      {n:"회전수",k:"직접 해보기",h:"한 초에 몇 바퀴 돌까요",b:"<p>1초에 전류가 한 주기를 마치면 1 Hz예요. 여기선 한 주기에 한 바퀴 돌아요. 60을 곱하면 분당 회전수인 rpm이 돼요.</p>",c:spin,scene:motor},
      {n:"토크",k:"직접 해보기",h:"축에서 멀리 잡으면 유리해요",legend:"화살표가 길수록 손잡이를 세게 밀어요.",b:"<p>축을 돌리는 효과가 <b>토크</b>예요. 축에서 0.5 m 떨어진 손잡이를 직각으로 밀면 힘에 0.5 m를 곱해요.</p>",
       c:S=>ctl(slide(S,"force","미는 힘",50,400,10," N"))+"<p>같은 힘으로 1 m에서 밀면 "+S.force+" N·m예요.</p>",
       scene:S=>({B:[box("hub",-40,0,150,80,55,80,"dark",WHEEL),rod("lever",[0,190],[185,190],{y:56,t:20,width:28,tone:"acc"}),box("grip",170,77,175,30,44,30,"sun",WHEEL)],
         W:[{p:[[185,120,190+S.force*.5],[185,120,190]],arrow:1,tone:"solid thick",over:1}],L:[{id:"arm",x:62,y:76,z:144,dy:20,text:"0.5 m"}],V:[[185,120,400]]})},
      {n:"출력",k:"직접 해보기",h:"같은 토크로 더 빨리 돌리면",b:"<p>출력은 1초에 하는 일이에요. 토크에 초당 회전 각도(2π × Hz)를 곱하면 와트(W)가 돼요.</p>",
       c:S=>ctl(slide(S,"torque","토크",20,200,10," N·m")+slide(S,"hz","주파수",10,100,5," Hz")+playBtn("spin","돌리기",16)),scene:motor}
    ]};
})();

// 같은 차를 제동과 정속 주행에서 함께 써요.
function car(slope=0,angle=0){
  const z=x=>25+(x+170)*slope;
  const shape=(id,a,y,t,tone)=>prism(id,a.map(([x,h])=>[x,z(x)+h]),{y,t,tone});
  const B=[shape("road",[[-235,-15],[235,-15],[235,0],[-235,0]],-95,190,"dark"),
    shape("body",[[-156,36],[155,36],[148,76],[85,88],[34,130],[-76,130],[-116,89],[-156,77]],-55,110,"acc"),
    shape("glass",[[-96,88],[-67,120],[-25,120],[-25,88]],56,3,"dark"),
    shape("front",[[-15,88],[-15,120],[29,120],[68,88]],56,3,"dark"),
    shape("windshield",[[40,126],[79,94],[79,97],[40,129]],-46,92,"dark"),
    shape("lamp",[[119,60],[146,60],[145,72],[119,72]],56,3,"sun")];
  for(const x of [-100,100]){
    const lift=36*Math.hypot(1,slope)-36;
    B.push(box("far"+x,x-36,-78,z(x)+lift,72,23,72,"dark",WHEEL),
      box("tire"+x,x-36,55,z(x)+lift,72,27,72,"dark",WHEEL),
      box("rim"+x,x-23,83,z(x)+13+lift,46,5,46,"",{axis:"y",p:gearP(8),rot:angle}),
      box("axle"+x,x-10,89,z(x)+26+lift,20,4,20,"sun",WHEEL));
  }
  return B;
}

const L4=(()=>{
  function braking(S){
    const e=S.m*(S.v/3.6)**2/7200;
    // share는 백분율, 한도는 비율이에요.
    const input=e*Math.min(S.share/100,[1,.3,0][S.limit]);
    return {e,input,stored:input*S.eff/100,heat:e-input,loss:input*(1-S.eff/100)};
  }
  function scene(S){
    const a=braking(S), B=car(0,-S.v/15), W=[];
    const parts=S.step?[a.stored,a.loss,a.heat]:[a.e];
    let x=-210;
    parts.forEach((v,j)=>{
      const w=v*2;
      if(w>.01) B.push(box("flow"+j,x,143,12,w,56,42,["acc","sun","bad"][j]));
      x+=w;
    });
    B.push(box("scale",-210,143,4,420,56,8,"dark"));
    if(S.step){
      B.push(box("battery",-60,55,59,94,12,34,"dark",{face:a.stored.toFixed(1)+" Wh",fs:16}),
        box("contact",34,57,69,7,8,14,"sun"));
      if(a.stored>0) W.push({p:[[98,94,69],[46,63,76]],tone:"solid thick",arrow:1,over:1});
    }
    return {B,W,V:[[210,199,0],[-210,199,0]]};
  }
  return {id:"regen",title:"멈추며 충전하기",sub:"한 번 멈출 때 바퀴에서 배터리로 돌아가는 양을 재요.",legend:"초록은 저장, 노랑은 변환 손실, 빨강은 마찰열이에요. 저항을 뺀 예시예요.",
    ...stateFor(s=>({v:72,m:1800,eff:70,share:s<3?100:80,limit:0})),acts:{},
    goals:[["속도와 운동에너지",0],["모터가 발전하는 원리",1],["효율과 회수량",2],["마찰 브레이크의 역할",4]],
    hud:S=>{const a=braking(S);return [["운동에너지",a.e.toFixed(1)+" Wh"],...(S.step?[["저장",a.stored.toFixed(1)+" Wh",1],["마찰열",a.heat.toFixed(1)+" Wh"]]:[])];},
    steps:[
      {n:"운동에너지",k:"직접 해보기",h:"속도가 두 배면 에너지는 네 배예요",legend:"막대는 1,800 kg인 차의 운동에너지예요.",
       b:"<p>운동에너지는 질량 × 속도² ÷ 2예요. 시속을 3.6으로 나눠 초속으로 바꾸고, 계산한 줄(J)을 3,600으로 나누면 Wh가 돼요.</p>",
       c:S=>ctl(slide(S,"v","제동 전 속도",36,100,2," km/h"))+"<p>초속 "+(S.v/3.6).toFixed(1)+" m로 달리고 있어요.</p>",scene},
      {n:"발전",k:"원리",h:"이번엔 바퀴가 모터를 돌려요",b:"<p>시속 72 km에서 멈출 때 운동에너지 100 Wh가 줄어요. 바퀴가 모터를 돌려 전기를 만들면 그만큼 차가 느려져요. 이게 <b>회생 제동</b>이에요.</p><p>일부는 모터와 배터리 등에서 열로 빠져나가요.</p>",scene},
      {n:"효율",k:"직접 해보기",h:"배터리까지 얼마나 돌아올까요",b:"<p>모터로 들어간 에너지 중 배터리에 저장되는 비율이 회수 효율이에요. 지금은 모터만으로 멈춘다고 해 봐요.</p>",
       c:S=>ctl(slide(S,"eff","회수 효율",40,90,5,"%"))+"<p>변환 중 "+braking(S).loss.toFixed(1)+" Wh만큼 열이 나요.</p>",scene},
      {n:"나눠 쓰기",k:"직접 해보기",h:"브레이크 두 가지를 섞어요",b:"<p>마찰 브레이크는 디스크를 눌러 운동에너지를 열로 바꿔요. 모터가 맡는 몫에만 회수 효율 70%를 곱해요.</p>",
       c:S=>ctl(slide(S,"share","모터가 맡는 몫",0,100,5,"%"))+"<p>"+S.share+" Wh × 0.7 = <b>"+braking(S).stored.toFixed(1)+" Wh</b></p>",scene},
      {n:"한도",k:"직접 해보기",h:"전기를 받을 자리가 부족하면",b:"<p>모터에 80%를 맡기고 싶어도 배터리가 다 받을 수 없을 때가 있어요. 같은 제동을 하려면 마찰 브레이크가 더 맡아야 해요.</p>",
       c:S=>ctl(picks("배터리 상태","limit",["여유","차가움","가득 참"],S.limit))+"<p>이 예에서 모터가 맡는 양은 "+braking(S).input.toFixed(0)+" Wh예요.</p>",scene}
    ]};
})();

const L5=(()=>{
  // 힘(N) × 1,000 m ÷ 3,600 J/Wh. 구동 효율은 90%, 냉난방은 배터리에서 직접 꺼내요.
  function trip(S){
    const angle=Math.atan(S.grade/100), weight=S.m*9.81;
    const forces=[.01*weight*Math.cos(angle),.5*1.2*.65*(S.v/3.6)**2,weight*Math.sin(angle)];
    const parts=forces.map(f=>f/3.6/.9);
    parts.push(S.kw*1000/S.v);
    const total=parts.reduce((a,b)=>a+b,0);
    return {parts,total,km:60000/total};
  }
  const names=["구름","공기","언덕","냉난방"];
  function scene(S){
    const slope=S.grade/100, B=car(slope,-S.v/20), W=[];
    const {parts}=trip(S);
    parts.forEach((v,j)=>{
      const x=-220+j*112;
      B.push(box("label"+j,x,193,0,102,54,9,"",{top:names[j],ts:18}));
      if(v>0) B.push(box("cost"+j,x+9,130,0,84,53,v*.48,["acc","sun","bad","dark"][j]));
    });
    for(let j=0;j<3;j++){
      const z=110+27*j+320*slope;
      W.push({p:[[194+S.v*.7,0,z],[194,0,z]],arrow:1,tone:"solid",over:1});
    }
    return {B,W,V:[[-230,-95,200],[260,-95,0],[230,250,0],[-230,250,0]]};
  }
  const speed=S=>slide(S,"v","속도",30,130,5," km/h");
  const mass=S=>slide(S,"m","차와 짐",1200,2400,100," kg");
  const cost=(S,j)=>"<p>"+names[j]+"에 1 km마다 <b>"+trip(S).parts[j].toFixed(1)+" Wh</b>를 써요.</p>";
  return {id:"range",title:"얼마나 멀리 갈까",sub:"60 kWh로 일정한 속도에서 갈 수 있는 거리를 구해요.",legend:"막대는 1 km당 소비량이에요. 무풍, 구동 효율 90%인 예시예요.",
    ...stateFor(s=>({m:1800,v:90,grade:s===2?3:0,kw:s>=3?2:0})),acts:{},
    goals:[["무게와 구름저항",0],["속도와 공기저항",1],["높이와 냉난방의 영향",3],["에너지로 거리 구하기",4]],
    hud:S=>{const t=trip(S);return [["1 km에",t.total.toFixed(1)+" Wh"],["주행 거리",Math.round(t.km)+" km",1]];},
    steps:[
      {n:"구름저항",k:"직접 해보기",h:"타이어가 눌렸다가 펴져요",b:"<p>타이어가 구를 때 모양이 바뀌며 열이 나요. 이때 생기는 구름저항을 평지에서 차 무게의 1%로 잡았어요. 짐을 더 실어 보세요.</p>",
       c:S=>ctl(mass(S))+cost(S,0),scene},
      {n:"공기저항",k:"직접 해보기",h:"빨리 갈수록 공기가 세게 밀어요",b:"<p>같은 거리를 달려도 속도를 두 배로 높이면 공기를 밀어내는 데 네 배의 에너지가 들어요. 시속 50 km와 100 km를 비교해 보세요.</p>",
       c:S=>ctl(speed(S))+cost(S,1),scene},
      {n:"언덕",k:"직접 해보기",h:"언덕에선 차를 들어 올려요",b:"<p>경사 3%는 수평으로 100 m 갈 때 3 m 높아진다는 뜻이에요. 같은 경사가 계속된다고 보고 계산해요.</p>",
       c:S=>ctl(slide(S,"grade","오르막 경사",0,6,.5,"%")+mass(S))+cost(S,2),scene},
      {n:"냉난방",k:"직접 해보기",h:"냉난방에도 전기가 들어요",b:"<p>다시 평지예요. 냉난방에 2 kW를 쓰면 한 시간에 2,000 Wh가 들어요. 이 값을 한 시간 동안 간 거리로 나눠요.</p>",
       c:S=>ctl(slide(S,"kw","냉난방 전력",0,6,.5," kW")+speed(S))+cost(S,3),scene},
      {n:"주행 거리",k:"직접 해보기",h:"어떤 속도로 가장 멀리 갈까요",b:"<p>평지에서 냉난방에 2 kW를 써요. 느리면 냉난방에, 빠르면 공기저항에 더 많이 써요.</p>",
       c:S=>ctl(speed(S)+mass(S))+"<p>60,000 Wh ÷ "+trip(S).total.toFixed(1)+" Wh/km<br>≈ <b>"+Math.round(trip(S).km)+" km</b></p>",scene}
    ]};
})();

startApp("ev",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
