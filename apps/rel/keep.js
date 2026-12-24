/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 속도는 내부에서 c의 배수로, 질량과 거리는 계산할 때 SI 단위로 다뤄요.
const light=299792458, G=6.67430e-11, earth=5.9722e24, solar=1.9885e30;
const gamma=v=>1/Math.sqrt(1-v*v), rs=m=>2*G*m/light**2;
const fix=(v,n=2)=>Number(v.toFixed(n)).toString();
const block=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
const disk=(id,x,y,z,r,tone="sun",d=12)=>({...block(id,x-r,y,z-r,2*r,d,2*r,tone),...WHEEL});
const tag=(id,x,y,z,text,dy=-42)=>({id,x,y,z,text,dy});
const line=(p,tone="acc",arrow=0,over=0)=>({p,tone,arrow,over});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const speed=(S,name,max=.99,min=0,inc=.01)=>ctl(range(name,"v",S.v,min,max,inc,fix(S.v,4)+"c",min+"c",max+"c"));
const motion=name=>ctl(playBtn("run",name,16));
const loop={run:(S,dt)=>{S.t=(S.t+dt/5)%1;}};
const state=defaults=>({init:()=>({step:0,...defaults(0)}),enter:S=>Object.assign(S,defaults(S.step)),acts:loop});
// 화면에서 가로 u, 위로 v만큼 떨어진 점이에요.
const offset=(x,y,z,u,v)=>[x+u/C,y,z+v+u/(2*C)];
function front(id,x,y,z,points,tone,t=2){
  return prism(id,points.map(([u,v])=>{
    const [a,,b]=offset(x,y,z,u,v);
    return [a,b];
  }),{y:y-t,t,tone});
}
const roundFace=(id,x,y,z,r,tone="sun",t=2)=>front(id,x,y,z,circleP().map(([u,v])=>[2*r*u,2*r*v]),tone,t);
function train(x,w,t=0){
  const B=[block("car",x,-35,34,w,70,58,"acc"),block("roof",x,-36,92,w,72,7,"dark")];
  for(const y of [-25,25]) B.push(block("rail"+y,-255,y-4,4,510,8,6,"dark"));
  for(let i=0;i<13;i++) B.push(block("tie"+i,-248+i*40,-47,0,16,94,4));
  for(let i=0;i<5;i++) B.push(block("win"+i,x+w*(i+.15)/5,35,55,w*.14,3,26,i===2?"sun":""));
  for(const a of [.16,.84]){
    const u=x+w*a;
    B.push(disk("wheel"+a,u,20,22,12,"dark",14),
      {...block("hub"+a,u-8,34,19,16,3,6,"sun"),rot:-t});
  }
  return B;
}

const L1=(()=>{
  const add=(u,v)=>(u+v)/(1+u*v);
  const ground=S=>add(S.u/light,S.v/light)*light;
  function throwBall(S){
    const x=-220+S.v*S.t*4, p=x+36+S.u*S.t*4;
    return {B:[...train(x,250,S.v*S.t/3),roundFace("ball",p,0,152,14)],
      W:[line([[-184,0,152],[p,0,152]],"sun"),line([[-184,65,6],[x+36,65,6]],"acc")],
      L:[tag("ball",p,0,167,"공")],V:[[-255,-40,260],[255,70,0]]};
  }
  function fast(S){
    const u=S.step===4?S.u:1, v=S.v, a=add(u,v);
    return {B:[...train(-190+380*v-55/gamma(v),110/gamma(v),380*v/12),roundFace("ball",-190+380*a,0,171,S.step===4?10:6)],
      W:[line([[-190,0,171],[-190+380*a,0,171]],"sun"),line([[-190,0,139],[-190+380*v,0,139]])],
      L:[tag("end",-190+380*a,0,171,S.step===4?"입자":"빛")],V:[[-220,0,200],[240,50,0]]};
  }
  return {id:"speed",title:"빛의 속도는 늘 같아요",sub:"달리는 기차에서 공을 던지고 손전등을 켜 봐요.",
    legend:"지상에서 본 수평 운동이에요. 두 기준을 관성계로 봐요.",...state(i=>({v:i<2?30:.6,u:i<2?10:.8,t:.6})),
    goals:[["관성계와 속도",0],["진공에서 잰 빛의 속도",2],["같은 방향의 속도 합성",4]],
    hud:S=>S.step<2?[["차 안의 공",S.u+" m/s"],["지상의 공","약 "+fix(ground(S))+" m/s",1]]:
      [["차 안에서",S.step===4?S.u+"c":"1c"],["지상에서",fix(add(S.step===4?S.u:1,S.v),4)+"c",1]],
    steps:[
      {n:"관성계",k:"개념",h:"누구를 기준으로 잴까요?",
       b:"<p>지상에서 기차는 30 m/s로 곧게 달려요. 차 안에서 앞으로 초속 10 m로 던진 공은 지상에서 보면 초속 약 40 m예요.</p><p>힘을 받지 않는 물체가 멈춰 있거나 곧게 등속으로 가는 기준계를 <b>관성계</b>라고 해요.</p>",
       c:()=>motion("공 던지기"),scene:throwBall},
      {n:"공",k:"직접 해보기",h:"기차가 더 빨라지면요?",
       b:"<p>승객에게 공은 늘 10 m/s로 나아가요. 지상에서는 기차가 움직인 거리까지 더해져요.</p>",
       c:S=>ctl(range("지상 기준 기차","v",S.v,0,50,1,S.v+" m/s","정지","50 m/s"))+"<p>지상에서 1초 동안 공은 약 <b>"+(S.v+10)+" m</b> 가요.</p>",
       scene:S=>throwBall({...S,t:1})},
      {n:"빛",k:"개념",h:"빛에는 기차 속도가 안 붙어요",
       b:"<p>이제 진공에서 앞으로 빛을 쏴요. 승객도 지상 사람도 빛의 속도를 약 <b>30만 km/s</b>로 재요. 이 속도를 c라고 써요.</p><p>어느 관성계에서나 물리 법칙이 같아요. 빛을 재는 실험도 그래요.</p>",
       legend:"지상 기준이에요. 노랑은 빛, 파랑은 기차의 이동 거리예요.",scene:fast},
      {n:"속도 공식",k:"직접 해보기",h:"왜 답이 늘 c일까요?",
       b:"<p>차 안의 속도 u와 지상 기준 기차 속도 v가 같은 방향이면 지상 속도는 <b>(u+v)/(1+uv/c²)</b>예요. 빛은 u=c예요.</p>",
       c:S=>speed(S,"기차 속도 v",.9)+"<p>"+fix(1+S.v)+"c ÷ "+fix(1+S.v)+" = <b>c</b>예요.</p>",
       legend:"지상에서 같은 시간 동안 간 거리예요.",scene:fast},
      {n:"입자",k:"직접 해보기",h:"0.8c에 0.6c를 더해 봐요",
       b:"<p>차 안에서 입자를 앞으로 0.8c로 쏴요. 기차가 앞으로 움직이면 분모도 커져서 지상에서 잰 속도는 늘 c보다 작아요.</p>",
       c:S=>speed(S,"기차 속도 v",.9)+"<p>"+fix(.8+S.v)+"c ÷ "+fix(1+.8*S.v,3)+" ≈ <b>"+fix(add(.8,S.v),4)+"c</b>예요. 일상에서는 분모가 거의 1이에요.</p>",
       legend:"지상 기준이에요. 노랑은 입자, 파랑은 기차예요.",scene:fast}
    ]};
})();

const L2=(()=>{
  // 거울 사이 150 m. 한 번 올라가는 데 걸린 시간을 비교해요.
  function clock(S){
    const v=S.v, dx=150*v*gamma(v), scale=Math.min(1,195/(dx||1)), h=150*scale, a=dx*scale;
    const x=a*(2*S.t-1), z=h*(1-Math.abs(2*S.t-1));
    // 옆에서 본 빛시계. 가로 이동과 높이를 같은 축척으로 그려요.
    const pt=(u,v)=>offset(0,0,50,u,v);
    const mirror=(id,v)=>front(id,...pt(x,v),[[-40,0],[40,0],[40,9],[-40,9]],"acc",5);
    const W=[line([pt(-a,0),pt(0,h),pt(a,0)],"sun")];
    if(a) W.push([pt(-a,0),pt(0,0),pt(0,h)]);
    return {B:[mirror("base",-12),mirror("lid",3+h),roundFace("ray",...pt(x,z),6)],W,
      V:[pt(-a-50,h+20),pt(a+50,-20)],
      L:[tag("mirror",0,0,h+85,v?"지상에서":"우주선 안")]};
  }
  const distance=v=>.299792458*v*gamma(v)*2.2;
  return {id:"time",title:"느려지는 시간",sub:"거울 두 장과 빛 한 줄기로 시간의 차이를 구해요.",
    legend:"거울 간격은 150 m예요. c ≈ 300 m/μs로 계산해요.",...state(i=>({v:[0,.6,.6,.8,.998,.8][i],t:.25})),
    goals:[["빛시계의 직각삼각형",1],["시간이 늘어나는 배율 γ",3],["뮤온과 쌍둥이의 시간",5]],
    hud:S=>S.step===4?[["지상 평균 수명",fix(2.2*gamma(S.v),1)+" μs"],["평균 거리",fix(distance(S.v))+" km",1]]:
      S.step===5?[["지구","10년"],["우주선",fix(10/gamma(S.v))+"년",1]]:
      [["선내 편도","0.5 μs"],["지상 편도",fix(.5*gamma(S.v),3)+" μs",1],["γ",fix(gamma(S.v),3)]],
    steps:[
      {n:"빛시계",k:"관찰",h:"빛이 돌아오면 한 번 똑딱",
       b:"<p>우주선 안에서 빛이 거울 사이를 위아래로 오가요. 왕복 거리가 300 m라서 한 번에 약 <b>1 μs</b>가 걸려요. 마이크로초(μs)는 100만분의 1초예요.</p>",
       c:()=>motion("빛 왕복하기"),scene:clock},
      {n:"빗변",k:"원리",h:"지상에서는 빛이 비스듬히 가요",
       b:"<p>지상에서 우주선이 0.6c로 움직여요. 빛이 위로 가는 동안 거울도 옆으로 가요.</p><p>지상에서 빛이 가는 길은 더 길고 속도는 같은 c예요. 그래서 시간이 더 걸려요.</p>",
       c:()=>motion("거울 따라가기"),scene:clock},
      {n:"피타고라스",k:"계산",h:"세 변으로 시간을 구해요",
       b:"<p>편도 시간이 선내에서 τ, 지상에서 t라면 높이는 cτ, 밑변은 vt, 빗변은 ct예요.</p><p>(ct)² = (cτ)² + (vt)²이므로 양변에서 (vt)²을 빼면 t²(c²−v²) = c²τ²이에요.</p>",
       c:()=>"<p>따라서 t = τ/√(1−v²/c²)예요. 0.6c라면 150² + 112.5² = 187.5²이에요. 길이 단위는 m예요.</p>",scene:S=>clock({...S,t:.5})},
      {n:"감마",k:"직접 해보기",h:"우주선 속도를 올려 보세요",
       b:"<p>지상 시간이 선내 시간의 몇 배인지 나타내는 수가 <b>감마 γ = 1/√(1−v²/c²)</b>예요.</p>",
       c:S=>speed(S,"지상 기준 속도")+"<p>선내 1초 동안 지상에선 약 <b>"+fix(gamma(S.v),3)+"초</b>가 흘러요.</p>",scene:clock},
      {n:"뮤온",k:"직접 해보기",h:"수명이 짧아도 땅에 닿아요",
       b:"<p>대기에서 생기는 입자 뮤온의 평균 수명은 자기 시계로 약 2.2 μs예요. 지상에서는 γ배로 늘어나요.</p>",
       c:S=>speed(S,"지상 기준 속도",.999,.99,.001)+"<p>높이 10 km에서 출발하면 약 <b>"+fix(100*Math.exp(-10/distance(S.v)),1)+"%</b>가 땅까지 살아남아요.</p>",
       legend:"등속 낙하 예시예요. 노란 선은 평균 이동 거리예요.",
       scene:S=>{const z=250-25*distance(S.v);return {B:[block("ground",-110,-74,-14,220,148,14,"acc"),disk("mu",0,0,250,11),block("cloud",-85,-40,270,170,80,8,"ghost")],
         W:[line([[0,0,250],[0,0,z]],"sun",1,1)],L:[tag("h",0,0,290,"10 km")],V:[[0,0,-130]]};}},
      {n:"쌍둥이",k:"직접 해보기",h:"돌아오는 쪽이 방향을 바꿔요",
       b:"<p>지구에서 보낸 10년 중 절반은 멀어지고 절반은 돌아와요. 여행한 쌍둥이는 돌아설 때 <b>관성계를 바꿔요.</b> 지구에 남은 쪽은 그대로예요.</p>",
       c:S=>speed(S,"지구 기준 속력",.9,.1)+"<p>다시 만나면 여행한 쪽이 "+fix(10-10/gamma(S.v))+"년 덜 늙었어요.</p>",
       legend:"지구 기준 왕복 경로예요. 방향 전환 시간과 중력은 무시했어요.",
       scene:S=>{const x=-120+340*S.v;
         const hull=front("ship",x,0,55,[[-33,-12],[-11,-12],[0,-22],[10,-22],[8,-12],[23,-10],[40,0],[23,10],[8,12],[10,22],[0,22],[-11,12],[-33,12],[-25,0]],"sun",9);
         return {B:[roundFace("home",-180,0,55,36,"acc"),hull,roundFace("port",...offset(x,3,55,13,0),7,"acc",3)],
         W:[line([[-120,0,105],[x,0,105]],"acc",1),line([[x,0,4],[-120,0,4]],"sun",1)],L:[tag("turn",x,0,120,fix(5*S.v)+"광년"),tag("home",-180,0,55,"지구",74)],V:[[230,0,0],[-120,0,185]]};}}
    ]};
})();

const L3=(()=>{
  const length=v=>300/gamma(v);
  // 지상 t=0에서 양 끝의 x를 기차 시각으로 변환해요. 단위는 μs.
  const strike=(v,side)=>gamma(v)*(0-v*(side*length(v)/2)/300);
  function express(S){
    const w=length(S.v), B=train(-w/2,w), W=[];
    if(S.step<2) W.push(line([[-150,0,196],[150,0,196]],"mute"),line([[-w/2,0,160],[w/2,0,160]]));
    else for(const side of [-1,1]){
      const x=side*w/2;
      B.push(prism("flash"+side,[[x,100],[x+24,165],[x+6,162],[x+20,216],[x-21,149],[x-4,151]],{tone:"sun",t:9}));
      B.push(...dial("strike"+side,x,135,31,S.step===3?strike(S.v,side):0,27));
    }
    return {B,W,V:[[-200,0,230],[200,0,0]],L:S.step<2?[tag("rest",0,0,235,"정지 때 300 m")]:[tag("back",-151,0,235,"뒤"),tag("front",151,0,235,"앞")]};
  }
  function barn(S){
    const w=S.frame?400:400/gamma(.8), d=S.frame?300/gamma(.8):300;
    // 헛간 중앙을 원점으로 잡으면 입구 사건의 장대 좌표는 γ × (−7.5 m)예요.
    const center=S.frame?-160:0;
    const B=[block("floor",center-d/2,-65,0,d,130,10),block("wall",center-d/2,-65,10,d,10,115,"acc"),
      rod("pole",[-w/2,55],[w/2,55],{y:4,width:14,t:14,tone:"sun"})];
    for(const side of [-1,1]){
      const x=center+side*(d/2+5);
      const z=S.frame&&side===1?102:10;
      if(side<0) B.push(block("gate"+side,x-5,-55,z,10,120,108,"dark"));
      else {
        // 앞쪽 문은 테두리와 가로살만 남겨 장대 끝을 보여 줘요.
        for(const y of [-55,57]) B.push(block("post"+y,x-5,y,z,10,8,108,"dark"));
        for(const h of [0,45,100]) B.push(block("bar"+h,x-5,-47,z+h,10,104,8,"dark"));
      }
    }
    return {B,V:[[-260,0,210],[220,0,0]],L:[tag("frame",0,0,200,S.frame?"장대 기준":"헛간 기준")]};
  }
  return {id:"space",title:"짧아지는 길이와 동시",sub:"움직이는 물체의 양 끝을 언제 재야 할까요?",
    legend:"지상에서 본 기차예요. c ≈ 300 m/μs로 계산해요.",...state(i=>({v:i===0?0:.6,frame:0})),
    goals:[["운동 방향의 길이 수축",1],["로런츠 변환으로 시각 구하기",3],["헛간 문이 닫히는 순서",5]],
    hud:S=>S.step<3?[["지상 길이",fix(length(S.v),1)+" m",1],["지상 높이","4 m"]]:
      S.step===3?[["기차 뒤",fix(strike(S.v,-1),3)+" μs"],["기차 앞",fix(strike(S.v,1),3)+" μs",1]]:
      [["헛간",S.frame?"9 m":"15 m"],["장대",S.frame?"20 m":"12 m",1]],
    steps:[
      {n:"양 끝",k:"개념",h:"길이를 재려면 시계가 필요해요",
       b:"<p>멈춘 기차는 길이 300 m, 높이 4 m예요. 달릴 때 지상에서 길이를 재려면 앞과 뒤 위치를 <b>지상 시계로 동시에</b> 표시해야 해요.</p><p>뒤를 늦게 표시하면 그 사이에 기차가 더 가 버려요.</p>",scene:express},
      {n:"길이",k:"직접 해보기",h:"달리는 방향만 짧아져요",
       b:"<p>승객이 잰 길이는 여전히 300 m예요. 지상에서는 길이가 300 m ÷ γ로 줄어요. 운동 방향과 직각인 높이는 그대로예요.</p>",
       c:S=>speed(S,"지상 기준 속도",.9)+"<p>γ ≈ "+fix(gamma(S.v),3)+"이에요. 두 선의 길이를 비교해 보세요.</p>",scene:express},
      {n:"번개",k:"관찰",h:"두 번개가 동시에 쳤을까요?",
       b:"<p>두 가운데 점이 만날 때 기차 양 끝에 번개가 쳐요. 지상 양쪽 시계는 모두 0초를 가리켜요.</p><p>지상 중앙에는 빛이 함께 와요. 앞쪽으로 달리는 중앙 승객에게는 앞의 빛이 먼저 와요.</p>",scene:express},
      {n:"시각 변환",k:"직접 해보기",h:"기차 시계로 바꿔 봐요",
       b:"<p>지상 위치 x와 시각 t를 기차 시각으로 바꾸는 <b>로런츠 변환</b>은 t′ = γ(t−vx/c²)예요. 중앙에서 두 시계를 0에 맞춰요.</p>",
       c:S=>speed(S,"지상 기준 속도",.9)+"<p>앞은 x ≈ "+fix(length(S.v)/2,1)+" m, t = 0 μs예요. "+(S.v?"기차에서는 앞 번개가 뒤보다 <b>"+fix(2*strike(S.v,-1))+" μs</b> 먼저 쳐요.":"기차에서도 동시에 쳐요.")+"</p>",
       legend:"기차 기준 발생 시각이에요. 바늘 한 바퀴는 1 μs예요.",scene:express},
      {n:"헛간",k:"원리",h:"20 m 장대가 15 m 안에 들어가요",
       b:"<p>헛간에서 보면 0.8c로 달리는 장대는 길이가 12 m예요. 장대가 안에 있을 때 두 문을 동시에 잠깐 닫았다 열 수 있어요.</p><p>그런데 장대 기준에서는 헛간이 9 m밖에 안 돼요.</p>",
       legend:"지붕을 걷어 낸 헛간이에요. 노란 장대는 오른쪽으로 가요.",scene:barn},
      {n:"두 문",k:"직접 해보기",h:"출구가 먼저 열려요",
       b:"<p>장대에서 보면 출구가 먼저 닫혔다 열리고 나서 입구가 닫혀요. 두 문이 함께 닫힌 순간이 없어서 모순도 없어요.</p>",
       c:S=>ctl(picks("입구가 닫힐 때","frame",["헛간 기준","장대 기준"],S.frame))+"<p>"+(S.frame?"출구는 약 67 ns 전에 닫혔어요. ns는 10억분의 1초예요.":"두 문이 함께 닫혀 있어요.")+"</p>",
       legend:"문은 순간적으로 여닫는다고 가정해요.",scene:barn}
    ]};
})();

const L4=(()=>{
  const energy=g=>g/1000*light**2/1e12;
  const kinetic=v=>gamma(v)-1;
  function mass(S){
    const h=32*Math.cbrt(S.m);
    return {B:[block("scale",-195,-56,0,112,112,18,"dark"),
      {...block("weight",-139-h/2,-h/2,18,h,h,h,"acc"),...CYL},
      {...block("knob",-139-h/5,-h/5,18+h,.4*h,.4*h,12,"acc"),...CYL},
      ...seq(10,i=>({...block("ring"+i,60,-44,i*(3+S.m*4),88,88,2+S.m*4,"sun thin"),...CYL}))],
      L:[tag("m",-139,0,30+h,S.m+" g"),tag("e",104,0,10*(3+S.m*4),fix(energy(S.m),1)+"조 J")],V:[[104,0,240]]};
  }
  function graph(S){
    const point=v=>[-142+284*v,142-284*v,12+42*kinetic(v)], [x,y,z]=point(S.v);
    return {B:[disk("dot",x,y-6,z,10)],W:[line([[-142,142,295],[-142,142,12],[164,-164,12]],"solid",1),
      line(seq(991,i=>point(i/1000))),[[x,y,12],[x,y,z],[-142,142,z]],[[142,-142,12],[142,-142,305]],...seq(6,i=>line([[-142,142,54+42*i],[-135,135,54+42*i]],"solid"))],
      L:[tag("k",-142,142,300,"K / mc²"),tag("c",142,-142,12,"c",38),tag("mid",0,0,12,"0.5c",38),tag("zero",-142,142,12,"0",38)]};
  }
  function fusion(S){
    const B=[];
    for(let i=0;i<4;i++){
      const x=S.done?100+(i%2)*40:-185+i*64,z=58+(S.done?Math.floor(i/2)*40:0);
      B.push(disk("n"+i,x,0,z,20,S.done&&i>1?"dark":"acc",24));
    }
    return {B,W:S.done?[-1,0,1].map(i=>line([[68,0,74],[-130,0,74+i*76]],"sun",1)):[],
      L:[tag("fuel",S.done?120:-90,0,145,S.done?"헬륨핵":"수소핵 4개")]};
  }
  return {id:"energy",title:"질량은 에너지예요",sub:"저울 위 1 g에서 태양이 내는 빛까지 따라가요.",
    legend:"물체와 함께 정지한 관찰자가 잰 값이에요.",...state(i=>({m:1,v:i===2?.8:.95,done:0})),
    goals:[["질량을 줄로 환산하기",1],["빛의 속도에 닿지 못하는 까닭",3],["핵융합 전후의 질량 차이",4]],
    hud:S=>S.step<2?[["질량",S.m+" g"],["정지 에너지",fix(energy(S.m),2)+"조 J",1]]:
      S.step<4?[["실험실 속도",S.v+"c"],["운동에너지",fix(energy(1)*kinetic(S.v),2)+"조 J",1]]:
      [["연료 1 g당",S.done?"약 7 mg 감소":"반응 전"],["방출량",S.done?fix(energy(.007)*10)+"천억 J":"0 J",1]],
    steps:[
      {n:"정지",k:"개념",h:"가만히 있어도 에너지가 있어요",
       b:"<p>물체와 나란히 가서 보면 운동에너지는 0이에요. 그래도 질량 m에 해당하는 <b>정지 에너지 E = mc²</b>가 있어요.</p><p>kg에 (m/s)²을 곱하면 에너지 단위인 줄(J)이 돼요.</p>",scene:mass},
      {n:"1 g",k:"직접 해보기",h:"1 g은 약 90조 줄이에요",
       b:"<p>1 g은 0.001 kg이에요. 0.001 kg × (3억 m/s)² ≈ 90조 J예요. c를 두 번 곱하니 값이 커져요.</p>",
       c:S=>ctl(range("질량","m",S.m,.5,5,.5,S.m+" g","0.5 g","5 g"))+"<p>"+fix(S.m/1000,4)+" kg에 정확한 c²을 곱하면 약 "+fix(energy(S.m))+"조 J예요.</p>",scene:mass},
      {n:"운동",k:"계산",h:"움직이면 얼마나 더 필요할까요?",
       b:"<p>실험실에서 속도 0.8c인 1 g 물체의 전체 에너지는 γmc²이에요. 여기서 정지 에너지를 빼면 <b>운동에너지 K = (γ−1)mc²</b>예요.</p><p>γ가 5/3이니 정지 에너지의 2/3만큼 더 필요해요.</p>",
       legend:"가로는 실험실 속도, 세로는 정지 에너지에 대한 비율이에요.",scene:graph},
      {n:"한계",k:"직접 해보기",h:"곡선이 끝없이 가팔라져요",
       b:"<p>1 g 물체를 더 빠르게 밀어 보세요. 속도가 c에 다가가면 γ의 분모가 0에 가까워져요. 유한한 에너지로는 c에 닿지 못해요.</p>",
       c:S=>speed(S,"실험실 속도")+"<p>운동에너지가 정지 에너지의 약 <b>"+fix(kinetic(S.v),3)+"배</b>예요.</p>",
       legend:"가로는 속도, 세로는 K/mc²예요. 점선은 광속이에요.",scene:graph},
      {n:"핵융합",k:"직접 해보기",h:"태양은 질량 차이만큼 빛나요",
       b:"<p>태양에서 수소가 헬륨으로 합쳐지면 처음 질량의 약 0.7%가 줄어요. 그 차이 Δm에 c²을 곱한 에너지가 빛과 입자 등에 실려 나와요.</p>",
       c:S=>ctl(picks("수소 1 g의 변화","done",["반응 전","반응 후"],S.done)),
       legend:"반응계 중심 기준이에요. 전자와 중간 과정은 생략했어요.",scene:fusion}
    ]};
})();

function dial(id,x,y,z,turn,r=36){
  const a=2*Math.PI*turn;
  const [u,,v]=offset(x,y,z,Math.sin(a)*r*.72,Math.cos(a)*r*.72);
  return [roundFace(id,x,y,z,r,"",6),
    ...seq(4,i=>roundFace(id+"mark"+i,...offset(x,y+1,z,r*.86*Math.sin(i*Math.PI/2),r*.86*Math.cos(i*Math.PI/2)),1.6,"dark",1)),
    rod(id+"hand",[x,z],[u,v],{y:y+1,t:2,width:5,tone:"acc"}),
    roundFace(id+"pin",x,y+4,z,3,"dark",1)];
}
const orbit=(r,z=0)=>seq(97,i=>[r*Math.cos(i*Math.PI/48),r*Math.sin(i*Math.PI/48),z]);
const L5=(()=>{
  const R=6371000, day=86400e6;
  // 약한 중력장, 원궤도. 지구 자전은 생략해요.
  const gain=h=>day*G*earth/light**2*(1/R-1/(R+h*1000));
  const loss=h=>day*G*earth/(2*light**2*(R+h*1000));
  function lift(S){
    const fall=98*S.t**2, z=115-(S.free?fall:0);
    return {B:[block("floor",-77,-60,z,154,120,12,"dark"),block("back",-77,-60,z+12,154,8,150,"acc"),
      block("top",-77,-60,z+162,154,18,9,"dark"),
      block("post",-77,-52,z+12,9,108,150,"acc"),
      roundFace("ball",10,23,240-fall,15),
      block("guide",158,-26,0,8,8,283,"dark"),
      ...seq(6,i=>block("tick"+i,166,-26,10+i*50,26,8,5))],
      V:[[-95,-70,310],[160,70,0]],W:[[[10,23,240],[10,23,240-fall]]]};
  }
  function bend(S){
    const B=[roundFace("star",0,0,68,65)],W=[];
    if(S.step===2){
      for(let i=-5;i<=5;i++) for(const swap of [0,1]){
        W.push(line(seq(49,j=>{const x=40*i,y=(j-24)*9;return [swap?x:y,swap?y:x,65-95*Math.exp(-(x*x+y*y)/15000)];}),"mute"));
      }
    }else{
      const z=68+S.b*76;
      W.push([offset(0,0,z,-245,0),offset(0,0,z,245,0)],
        line(seq(81,i=>{const x=(i-40)*6;return offset(0,0,z,x,-(Math.hypot(x,46)+x)*.16/S.b);}),"acc",1));
    }
    return {B,W,L:[tag("star",0,0,0,S.step===2?"무거운 별":"태양",55)]};
  }
  function clocks(S){
    const z=227+155*S.h/30000;
    const ahead=gain(S.h)-(S.step===5?loss(S.h):0);
    const B=[roundFace("earth",-100,0,10,68,"acc"),...dial("low",-100,0,120,.5),...dial("high",113,0,z,.5+ahead/150)];
    if(S.step===5) for(const a of [-1,1]) B.push(block("panel"+a,113+49*a-22*(1-a),-8,z-16,44,8,32,"dark"));
    return {B,L:[tag("low",-100,0,166,"지표"),tag("high",113,0,z+45,S.step===5?"GPS 위성":S.h?"높은 시계":"지표")],
      V:[[113,0,475]],W:[line([[-100,0,78],[-100,0,84]],"solid"),line([[-48,0,42],[113,0,z]],"mute")]};
  }
  return {id:"gravity",title:"휘어진 시공간",sub:"엘리베이터 안에서 놓은 공부터 위성 시계까지 살펴봐요.",
    legend:"지상에서 본 첫 1초예요. 공기 저항은 뺐어요.",...state(i=>({free:i===1?1:0,t:.8,b:1,h:i===5?20200:10000})),
    goals:[["자유 낙하와 등가 원리",1],["별빛의 경로",3],["중력과 GPS 시계",5]],
    hud:S=>S.step<2?[["지상 기준 낙하",fix(4.9*S.t**2)+" m"],["바닥과 간격",fix(4.9*(1-(1-S.free)*S.t**2))+" m",1]]:
      S.step===2?[["자유 낙하","시공간의 경로"]]:S.step===3?[["태양 중심 거리",fix(S.b)+" 태양 반지름"],["먼 곳에서 잰 휨",fix(1.75/S.b,3)+"초각",1]]:
      [["지표 하루","86,400초"],["높은 시계","+"+fix(gain(S.h)-(S.step===5?loss(S.h):0),2)+" μs",1]],
    steps:[
      {n:"낙하",k:"관찰",h:"손에서 공을 놓아 봐요",
       b:"<p>엘리베이터가 지상에 멈춰 있어요. 바닥은 발을 밀어 올리지만 놓아 준 공은 받쳐 주지 않아요. 공은 첫 1초에 약 4.9 m 떨어져요.</p>",
       c:()=>motion("공 놓기"),scene:lift},
      {n:"등가 원리",k:"직접 해보기",h:"바닥도 함께 떨어지면요?",
       b:"<p>자유 낙하하는 승객 곁에 공이 떠 있어요. 좁은 곳에서 잠깐은 중력 없는 우주에서와 같아요. 이게 <b>등가 원리</b>예요.</p>",
       c:S=>ctl(picks("엘리베이터","free",["정지","자유 낙하"],S.free)+playBtn("run","함께 보기",16)),scene:lift},
      {n:"시공간",k:"원리",h:"자유롭게 가는 길이 휘어요",
       b:"<p>질량과 에너지는 공간과 시간을 합친 <b>시공간</b>을 휘게 해요. 떨어지는 공은 그 안에서 가장 곧은 길을 따라가요.</p><p>고무판 비유는 시간의 휨을 놓쳐요. 실제 시공간을 아래로 잡아당기는 바깥 중력도 없어요.</p>",
       legend:"격자는 휘어짐을 상상하기 위한 비유예요.",scene:bend},
      {n:"별빛",k:"직접 해보기",h:"별빛도 태양 쪽으로 꺾여요",
       b:"<p>먼 관찰자가 재면 태양 가장자리를 스친 별빛은 약 1.75초각 휘어요. 1초각은 1도의 3,600분의 1이에요.</p>",
       c:S=>ctl(range("태양 중심과의 거리","b",S.b,1,3,.1,fix(S.b)+"배","태양 반지름","3배"))+"<p>거리를 두 배로 늘리면 휨은 약 절반이 돼요.</p>",
       legend:"점선은 원래 방향이에요. 휨을 크게 그렸어요.",scene:bend},
      {n:"중력과 시간",k:"직접 해보기",h:"낮은 시계가 더 느려요",
       b:"<p>지표와 높은 곳에 시계를 고정해요. 지구 중심에 가까운 지표 시계가 더 느려요. 하루 차이는 약 <b>하루 × GM(1/R−1/r)/c²</b>예요.</p>",
       c:S=>ctl(range("지표 위 높이","h",S.h,0,30000,100,S.h+" km","0 km","3만 km"))+"<p>G는 중력 상수, M은 지구 질량이에요. R은 지구 반지름, r은 지구 중심에서 높은 시계까지의 거리예요.</p>",
       legend:"지구 자전은 뺐어요. 바늘 차이는 과장했어요.",scene:clocks},
      {n:"GPS",k:"계산",h:"위성 시계는 하루에 얼마나 앞설까요?",
       b:"<p>고도 20,200 km의 GPS 위성은 지표보다 중력 때문에 하루 약 45.7 μs 빨라요. 반대로 빠르게 움직여 약 7.2 μs 느려져요.</p><p>합치면 하루 약 38.5 μs 앞서요. GPS는 이 차이를 보정해요.</p>",
       c:S=>"<p>보정 전 시간 차이에 c를 곱하면 하루 약 "+fix((gain(S.h)-loss(S.h))*light/1e9,1)+" km의 신호 거리에 해당해요.</p>",
       legend:"원궤도 근사예요. 바늘은 보정 전 차이를 키워 그렸어요.",scene:clocks}
    ]};
})();

const L6=(()=>{
  const masses=[earth,solar,10*solar], names=["지구","태양","태양 10개"];
  const radius=m=>m<solar?fix(rs(m)*1000,2)+" mm":fix(rs(m)/1000,3)+" km";
  const rate=r=>Math.sqrt(1-1/r);
  function hole(S){
    const r=S.step<2?34+rs(masses[S.m])/380:62;
    const B=[roundFace("black",0,0,75,r,"dark")],W=[],L=[];
    if(S.step<2){
      W.push(line([[0,0,75],offset(0,0,75,r,0)],"sun",1,1));
      L.push(tag("r",0,0,75+r,radius(masses[S.m])));
    }else if(S.step===2){
      const at=(u,v)=>offset(0,0,75,u,v);
      W.push(line(seq(65,i=>at(r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32))),"acc",0,1));
      for(const side of [-1,1]){
        W.push(line([at(side*52,0),at(side*10,0)],"sun",1,1),
          line([at(side*77,0),at(side*147,0)],"sun",1));
      }
      L.push(tag("limit",0,0,185,"사건의 지평선"));
    }else if(S.step===3){
      const x=62*S.r/C;
      W.push(line([[x,0,75],[x,0,156]],"solid"));
      B.push(...dial("near",x,0,180,.75*rate(S.r),24),...dial("far",-340,0,75,.75,24));
      L.push(tag("a",-340,0,114,"먼 시계"),tag("b",x,0,220,"가까운 시계"));
    }else{
      for(const a of [114,136,158,180]) W.push(line(orbit(a,75),"sun thick"));
      for(const a of [114,136,158,180]) W.push(line(orbit(a,75).slice(0,25),"sun thick",0,1));
      W.push(line(seq(97,i=>offset(0,0,75,67*Math.cos(i*Math.PI/48),67*Math.sin(i*Math.PI/48))),"acc",0,1));
      const angle=2*Math.PI*S.t;
      B.push({...block("gas",158*Math.cos(angle)-10,158*Math.sin(angle)-10,80,20,20,9,"sun"),...CYL,rot:angle});
      L.push(tag("ring",0,0,194,"빛의 고리"));
    }
    return {B,W,L,V:S.step===3?[[-202,0,140],[285,0,0]]:S.step<3?[[-155,0,220],[155,0,-40]]:[[-205,-205,170],[205,205,-22],[-200,200,0],[200,-200,0]]};
  }
  function waves(S){
    const a=2*Math.PI*S.t, f=1+.24*Math.cos(2*a),B=[],W=[];
    for(const side of [-1,1]) B.push(roundFace("pair"+side,-112+side*51*Math.cos(a),side*51*Math.sin(a),90,25,"dark"));
    const points=seq(16,i=>[122+83*f*Math.cos(i*Math.PI/8),83*(2-f)*Math.sin(i*Math.PI/8),70]);
    points.forEach(([x,y,z],i)=>B.push(disk("bead"+i,x,y,z,7,"acc",7)));
    W.push(line([...points,points[0]],"mute"));
    return {B,W,V:[[-215,-100,150],[-215,100,0],[250,-116,160],[250,116,0]],L:[tag("det",122,0,213,"시험 입자")]};
  }
  return {id:"hole",title:"블랙홀",sub:"질량으로 빛이 빠져나올 수 없는 경계의 크기를 구해요.",
    legend:"회전과 전하가 없는 경우예요. 그림 크기는 비례하지 않아요.",...state(()=>({m:1,r:2,t:.12})),
    goals:[["슈바르츠실트 반지름",1],["지평선과 시계",3],["빛의 고리와 중력파",5]],
    hud:S=>S.step<3?[["질량",names[S.m]],["경계 반지름",radius(masses[S.m]),1]]:
      S.step===3?[["먼 곳","1초"],["가까운 곳",fix(rate(S.r),3)+"초",1]]:
      S.step===4?[["먼 곳의 관찰자","빛의 고리와 원반"]]:[["가로 변화",fix(24*Math.cos(4*Math.PI*S.t),1)+"%",1],["세로 변화",fix(-24*Math.cos(4*Math.PI*S.t),1)+"%"]],
    steps:[
      {n:"반지름",k:"계산",h:"태양을 얼마나 줄여야 할까요?",
       b:"<p>질량 M의 블랙홀 경계까지의 반지름은 <b>Rₛ = 2GM/c²</b>예요. 슈바르츠실트 반지름이라고 해요.</p><p>태양 질량 1.99×10³⁰ kg과 G ≈ 6.67×10⁻¹¹ m³/(kg·s²)을 넣으면 약 3 km예요.</p>",
       scene:hole},
      {n:"지구",k:"직접 해보기",h:"지구라면 1 cm도 안 돼요",
       b:"<p>지구 질량은 약 5.97×10²⁴ kg이에요. 같은 식에 넣으면 반지름이 약 9 mm예요. 질량을 두 배로 하면 반지름도 두 배예요.</p>",
       c:S=>ctl(picks("같은 질량의 블랙홀","m",names,S.m)),scene:hole},
      {n:"경계",k:"개념",h:"빛도 밖으로 못 나오는 경계",
       b:"<p><b>사건의 지평선</b>은 안에서 보낸 신호가 아무리 기다려도 먼 곳에 닿지 못하는 경계예요. 안에서는 바깥으로 쏜 빛조차 더 작은 반지름으로 가요.</p><p>떨어지는 사람은 자기 시계로 유한한 시간 안에 경계를 지나요.</p>",
       legend:"파란 원은 지평선이에요. 안쪽의 빛은 중심으로 향해요.",scene:hole},
      {n:"시계",k:"직접 해보기",h:"먼 곳에서 보면 시계가 느려져요",
       b:"<p>여기서 r은 원둘레를 2π로 나눈 값이에요. r에 고정한 시계는 먼 곳의 1초 동안 <b>√(1−Rₛ/r)초</b> 가요. 지평선에 가까울수록 빛 신호도 더 뜸하게 와요.</p>",
       c:S=>ctl(range("거리 r / Rₛ","r",S.r,1.01,4,.01,fix(S.r)+"배","1.01배","4배"))+"<p>시계 옆에서는 자기 시간이 평소처럼 흘러요.</p>",
       legend:"같이 시작한 두 바늘의 회전량을 비교해요.",scene:hole},
      {n:"원반",k:"관찰",h:"검은 가운데를 왜 빛이 둘러쌀까요?",
       b:"<p>주변 가스가 돌며 뜨거워져 빛나는 <b>강착 원반</b>을 만들어요. 빛의 길이 크게 휘면 뒤쪽에서 나온 빛도 먼 관찰자에게 닿아요.</p><p>블랙홀 둘레를 감아 돈 빛은 그림자 가장자리에 가느다란 고리를 만들 수 있어요.</p>",
       c:()=>motion("가스 따라가기"),legend:"노랑은 가스 원반, 파랑은 빛의 고리를 그린 예시예요.",scene:hole},
      {n:"중력파",k:"관찰",h:"두 블랙홀이 돌면 거리도 흔들려요",
       b:"<p>서로 도는 블랙홀은 시공간의 흔들림인 <b>중력파</b>를 내보내요. 이 파동은 빛의 속도로 퍼져요.</p><p>먼 관찰자 곁의 입자 고리를 보세요. 한 방향이 늘어나면 직각 방향은 줄어들어요.</p>",
       c:()=>motion("중력파 보기"),legend:"거리 변화를 크게 키운 예시예요. 전파 시간은 생략했어요.",scene:waves}
    ]};
})();

startApp("rel",[L1,L2,L3,L4,L5,L6]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
