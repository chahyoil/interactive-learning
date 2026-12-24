"use strict";
SIZE.orbit4Ball=[24,24,24];
ART.orbit4Ball=(w,d,h,o)=>{
  const [x,y]=P(w/2,d/2,h/2), r=w/2, m=mat(o);
  return '<g transform="translate('+x+' '+y+') scale('+r/20+')">'+
    '<circle r="20" style="fill:'+m[2]+'"/><circle class="n" cx="-3" cy="-3" r="17" style="fill:'+m[1]+'"/>'+
    '<ellipse class="n" cx="-7" cy="-9" rx="7" ry="4" style="fill:'+m[0]+'"/>'+
    (o.ring?'<path d="M-19 -2 C-56 24 49 2 19 -6" style="fill:none;stroke:#bd904c;stroke-width:4"/>':'')+'</g>';
};
SIZE.orbit4Probe=[34,24,34];
ART.orbit4Probe=(w,d,h)=>cube(11,7,8,13,12,14,MAT.sun)+
  [0,25].map(x=>cube(x,6,12,10,16,3,MAT.acc)).join("")+
  cyl(17,13,22,2,6,MAT.navy)+disc(17,13,28,10,"white")+cyl(17,13,28,1,6,MAT.steel);

const [FLYBY,TOUR,LAGRANGE,THREEBODY,DOUBLEPEND,CHAOSLIMIT]=(()=>{
  const {sin,cos,PI,hypot,sqrt,abs,log,exp}=Math, rad=PI/180;
  // 궤도와 그래프는 정면에서 읽도록 화면 좌표를 등각 좌표로 바꿔요.
  const pos=(u,v)=>[u/(2*C),-u/(2*C),240-v];
  function view(){
    const B=[],L=[],W=[],V=[pos(-300,-148),pos(300,148)];
    function ball(id,u,v,r,m="acc",extra={}){
      const [x,y,z]=pos(u,v);
      B.push({...part("orbit4Ball",id,x,y,{w:2*r,d:2*r,h:2*r,m,...extra}),z:z-r});
    }
    function probe(u,v){
      const [x,y,z]=pos(u,v);
      B.push({...part("orbit4Probe","probe",x,y),z:z-17});
    }
    function label(id,u,v,text,tone=""){
      const [x,y,z]=pos(u,v); L.push({id,x,y,z,text,dy:0,tone});
    }
    const path=(a,tone="",arrow=0)=>{if(a.length>1) W.push({p:a.map(t=>pos(...t)),tone,arrow});};
    const oval=(x,y,a,b,tone="mute")=>path(seq(81,i=>[x+a*cos(i*PI/40),y+b*sin(i*PI/40)]),tone);
    return {B,L,W,V,ball,probe,label,path,oval};
  }
  const choose=(s,k,t,a)=>picks(t,k,a,s[k]);
  const slide=(s,k,t,a,b,u="",step=1)=>range(t,k,s[k],a,b,step,s[k]+u,a+u,b+u);
  const answer=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const step=(n,h,b,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r});
  function lesson(id,title,sub,key,defaults,steps,scene,hud,extra={}){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,part:0,...defaults}),
      enter:s=>Object.assign(s,defaults),acts:{},goals:steps.map((a,i)=>[a.n,i]),
      steps:steps.map(a=>({...a,scene})),hud,...extra};
  }

  function fly(){
    // 행성 기준의 두 점근 속도를 수직선 양쪽으로 돌려 놓아요.
    function calc(s){
      const v=s.step===3?s.speed:13, u=s.step===3?40:10,
        a=(s.step===1?s.turn:s.step===3?170:90)*rad/2,
        x=u*sin(a)*(s.side?-1:1), y=u*cos(a), base=s.frame?v:0,
        before=hypot(base-x,y),after=hypot(base+x,y);
      return {v,u,x,y,base,before,after,gain:after-before};
    }
    const delta=s=>calc(s).gain.toFixed(2)+" km/s";
    return lesson("swingby","행성의 힘을 빌려 가속해요","어디서 보느냐에 따라 속력이 달라져요.","스윙바이 중력 도움 상대 속도 에너지",{frame:1,turn:90,side:0,speed:13,mass:1,cost:0},
    [
      step("창밖 보기","행성에 올라타 볼까요?","달리는 기차 안과 밖에서 공을 보듯, <b>스윙바이</b>도 보는 자리가 중요해요. 왼쪽은 접근할 때, 오른쪽은 떠날 때예요.",
        s=>answer(choose(s,"frame","어디서 볼까요?",["행성","태양"]),s.frame?"태양에서 보면 행성의 움직임까지 더해져요.":"행성에서 보면 멀리서 들어오고 나갈 때 속력이 같아요."),"엔진과 공기 저항을 빼고, 만나는 동안 태양의 영향은 작다고 봐요."),
      step("벡터 합","화살표의 끝에 이어 봐요","노란 행성 속도 끝에 파란 상대 속도를 붙여요. 처음부터 끝까지 이은 검은 <b>합성 속도</b>의 길이를 비교해요.",
        s=>answer(slide(s,"turn","꺾이는 각",20,140,"°",5),"태양에서 본 속력 차이는 "+delta(s)+"예요. 파란 두 화살표는 길이가 같아요.")),
      step("앞과 뒤","어느 쪽을 지날까요?","오른쪽으로 가는 행성을 위에서 내려다봐요. 행성이 탐사선을 당기는 쪽으로 길이 휘어요.",
        s=>answer(choose(s,"side","지나는 쪽",["행성 뒤","행성 앞"]),s.side?"뒤로 당겨져 태양 기준으로 느려져요.":"앞으로 당겨져 태양 기준으로 빨라져요.")),
      step("얻는 한도","행성이 더 빨리 움직인다면","상대 속도가 거의 뒤집히면 속력 이득은 행성 속력의 두 배에 가까워질 수 있어요. 여기선 170° 꺾어 봐요.",
        s=>answer(slide(s,"speed","행성 속력",5,20," km/s"),"상한은 "+2*s.speed+" km/s, 이 예의 이득은 "+delta(s)+"예요."),"큰 각도로 꺾기 전에 행성에 부딪칠 수도 있어요. 이론상 상한과 실제 이득은 달라요."),
      step("에너지 출처","행성도 조금 느려져요","탐사선이 얻은 에너지만큼 행성이 잃어요. 진행 방향으로 주고받는 <b>운동량</b>도 크기가 같아요.",
        s=>answer(slide(s,"mass","탐사선 질량",1,10," t"),"질량이 10²⁷ kg인 행성의 속력 감소는 약 "+(2*calc(s).x*s.mass*1e-21).toExponential(2)+" m/s예요."),"행성이 워낙 무거워 탐사선과 달리 속력이 거의 바뀌지 않아요."),
      step("엔진 대신","연료 없이 얼마나 바뀔까요?","속력 차이와 속도 화살표의 차이는 달라요. 두 파란 화살표의 시작을 맞추고 끝을 이으면 <b>Δv</b>가 돼요.",
        s=>answer(choose(s,"cost","비교할 값",["속력 증가","속도 변화량"]),s.cost===0?delta(s)+"만큼 빨라져요.":"방향까지 따지면 Δv는 약 "+(2*calc(s).x).toFixed(2)+" km/s예요."),"같은 속도 변화를 엔진으로 단번에 내려면 그만큼의 Δv가 필요해요."),
      step("임무 선택","안쪽으로 갈 길을 골라요","태양에 더 가까이 가려고 공전 방향의 속도를 줄일 거예요. 같은 각도로 휘어도 지나가는 쪽이 중요해요.",
        s=>answer(choose(s,"side","어디로 보낼까요?",["뒤쪽","앞쪽"]),s.side?"맞아요. 태양 기준 운동 에너지가 줄어요.":"이 길에선 에너지를 얻어요. 반대편도 살펴보세요."))
    ],s=>{
      const g=view(),{base,x,y,u}=calc(s), k= u===40?3.3:9;
      if([2,4,6].includes(s.step)){
        const sign=s.side?1:-1;
        g.ball("planet",0,0,34,"teal"); g.path([[43,0],[200,0]],"sun",1);
        const arc=seq(61,i=>{const t=(i-30)*6;return [sign*(44+hypot(45,t)),t];});
        g.path(arc,"acc",1);g.probe(...arc[12]);if(s.step===4)g.label("mass",-220,-136,s.mass+" t");g.label("planet",0,69,"행성");g.label("dir",172,-36,"공전 방향");
        g.label("pass",sign*216,64,s.side?"앞쪽":"뒤쪽");
      }else if(s.step===5){
        g.path([[0,90],[-x*22,90-y*22]],"acc",1);g.path([[0,90],[x*22,90-y*22]],"acc",1);
        if(s.cost)g.path([[-x*22,90-y*22],[x*22,90-y*22]],"sun",1);
        g.label("a",-157,-105,"접근");g.label("b",157,-105,"이탈");g.probe(0,90);
      }else [-1,1].forEach((sign,i)=>{
        const a=sign*164-(base+sign*x)*k/2,b=a+base*k,end=[b+sign*x*k,38-y*k];
        if(base){g.path([[a,38],[b,38]],"sun",1);g.path([[a,38],end],"solid",1);}
        g.path([[b,38],end],"acc",1);g.ball("origin"+i,a,38,6,"navy");
        g.label("l"+i,sign*164,85,i?"떠날 때":"다가올 때");
      });
      return g;
    },s=>{const a=calc(s);return [["접근",a.before.toFixed(2)+" km/s"],["이탈",a.after.toFixed(2)+" km/s",1]];});
  }

  function tour(){
    const names=["지구","목성","토성","천왕성","해왕성"],years=[1977,1979,1981,1986,1989],
      periods=[1,11.86,29.46,84,164.8], wait=i=>1/(1/periods[i]-1/periods[i+1]);
    return lesson("grand-tour","스윙바이로 짜는 먼 여행","다음 행성이 도착할 자리를 찾아요.","보이저 합성 주기 금성 발사창",
      {stop:2,route:0,pair:1,days:500,via:0,slow:0},
      [
        step("여행 기록","행성을 징검돌처럼 건너요","보이저 2호는 지구를 떠나 바깥 행성 네 곳을 지났어요. 한 행성에서 나가는 방향이 다음 만남을 정했어요.",
          s=>answer(slide(s,"stop","여행 기록",0,4),years[s.stop]+"년, "+names[s.stop]+(s.stop?" 곁을 지났어요.":"에서 출발했어요.")),"그림은 만난 순서를 보여 줘요. 거리와 행성 크기는 줄이는 비율이 달라요."),
        step("길 잇기","토성 다음은 어디였을까요?","목성과 토성까지 이었어요. 다음에 만난 행성을 골라 길을 더 그려 보세요.",
          s=>answer(choose(s,"route","다음 행성",["해왕성","천왕성"]),s.route?"맞아요. 1986년에 천왕성을 지났어요.":"해왕성은 마지막이었어요. 중간에 한 곳이 더 있어요.")),
        step("다시 만날 때","두 행성의 간격이 돌아와요","시계 두 바늘처럼 빠른 쪽이 한 바퀴 더 돌면 같은 각도 차가 돼요. 이 <b>합성 주기</b>는 한 해에 도는 바퀴 수 차이의 역수예요.",
          s=>answer(choose(s,"pair","두 행성",["지구·목성","목성·토성","토성·천왕성"]),"1 ÷ (1/"+periods[s.pair]+" − 1/"+periods[s.pair+1]+") ≈ "+wait(s.pair).toFixed(1)+"년이에요."),"두 행성의 간격이 돌아와도 나머지 행성까지 알맞은 자리에 오기는 드물어요."),
        step("시간과 연료","더 오래 갈 수 있다면","같은 거리를 곧장 간다고 해 봐요. 처음에 속도를 내고 끝에 멈춰요. 시간을 더 주면 두 번에 필요한 Δv가 어떻게 될까요?",
          s=>answer(slide(s,"days","여행 시간",200,800,"일",50),"각각 "+(1e9/86400/s.days).toFixed(1)+" km/s씩 바꿔요. 두 막대는 출발과 정지예요."),"거리 10억 km에 중력을 뺀 연습이에요. 실제 여행에선 행성 배치도 따져야 해요."),
        step("돌아가는 길","먼저 안쪽으로 가기도 해요","멀리 갈 때도 금성을 먼저 찾을 수 있어요. 금성에서 길을 꺾고 지구와 다시 만나면 한 번 더 도움을 받아요.",
          s=>answer(choose(s,"via","목성으로",["바로 가기","금성 경유"]),s.via?"금성 → 지구 → 목성으로 돌아가며 출발 때 필요한 Δv를 줄일 수 있어요.":"경유할 때보다 만남은 적지만 출발 때 더 빠른 속도가 필요할 수 있어요.")),
        step("태양 쪽으로","옆으로 가는 속도를 덜어요","태양 쪽으로 떨어져도 옆으로 빨리 움직이면 멀찍이 비켜 가요. 원 궤도에서 옆 속도를 줄여 보세요.",
          s=>answer(slide(s,"slow","줄이는 비율",0,60,"%",5),"가장 가까운 거리는 출발 거리의 약 "+(100*near(s)).toFixed(1)+"%예요."),"태양에 다가가는 동안은 중력 때문에 다시 빨라져요."),
        step("한 장의 길","네 번의 만남을 이어 봐요","연도 순으로 길을 그려 보세요. 마지막 만남에서는 다음 행성으로 갈 필요가 없어 관측할 곳에 맞춰 길을 꺾을 수 있었어요.",
          s=>answer(slide(s,"stop","만난 행성 수",0,4,"곳"),years.slice(0,s.stop+1).join(" → ")+"년까지 이었어요."))
      ],s=>{
        const g=view(),i=s.step;
        if(i===2){
          g.ball("sun",0,0,23,"sun");
          [85,156].forEach((r,j)=>{const a=2*PI/periods[s.pair+j];g.oval(0,0,r,r);
            g.path(seq(61,k=>[r*cos(a*k/60),-r*sin(a*k/60)]),"acc",1);
            g.ball("p"+j,r,0,10+j*5,j?"teal":"violet");g.label("l"+j,(j?1:-1)*230,0,names[s.pair+j]+" "+periods[s.pair+j]+"년");});
        }else if(i===3){
          const B=chart([1,-1].map(()=>1e9/86400/s.days),{unit:4,sp:190,w:75});
          return {B,L:B.map((b,j)=>under(b,j?"정지":"출발")),V:[[0,0,260]]};
        }else if(i===4){
          const a=[[-232,0],[-116,110],[40,0],[246,-70]];
          g.path(s.via?a:[a[0],a[3]],"acc",1);
          a.forEach(([x,y],j)=>{if(s.via||!j||j===3){g.ball("d"+j,x,y,j===3?33:17,["acc","sun","acc","card"][j]);g.label("dl"+j,x,y-55,["지구","금성","지구 재방문","목성"][j]);}});
        }else if(i===5){
          const r=near(s);g.oval(0,0,155,155);g.oval(77.5*(1-r),0,77.5*(1+r),155*sqrt(r),"acc");
          g.ball("sun",0,0,10,"sun");g.probe(155,0);g.path([[155,-20],[155,-135+1.15*s.slow]],"solid",1);
          g.label("near",-155*r,48,"가까운 점");
        }else{
          const a=[[-265,83],[-135,-35],[0,-84],[137,-46],[265,70]],order=i===1?[0,1,2,s.route?3:4]:seq(s.stop+1,j=>j);
          g.path(a,"");g.path(order.map(j=>a[j]),"acc",1);
          a.forEach(([x,y],j)=>{g.ball("p"+j,x,y,[13,35,27,20,19][j],["acc","card","sun","teal","violet"][j],{ring:j===2});g.label("l"+j,x,y+(j%2?65:-60),names[j]);});
          const [x,y]=a[order.at(-1)];g.probe(x,y+43*(order.at(-1)%2?-1:1));
          if(i===6)g.ball("sun",-175,136,32,"sun");
        }
        return g;
      },s=>[s.step===3?["합친 Δv",(2e9/86400/s.days).toFixed(1)+" km/s",1]:s.step===2?["한 해의 궤적","파란 선"]:s.step===5?["옆 속도",(100-s.slow)+"%",1]:["경유지",s.step===4?(s.via?"금성·지구":"없음"):s.step===1?names[s.route?3:4]:names[s.stop],1]]);
    function near(s){const f=(1-s.slow/100)**2;return f/(2-f);}
  }

  function lagrange(){
    const distance=s=>s.au*1e6*Math.cbrt(3e-6/3);
    return lesson("lagrange","라그랑주점","두 천체를 따라 같은 속도로 돌아요.","라그랑주점 트로이 원심력 제임스 웹",
      {vertex:0,point:0,au:150,reason:0,fix:0},
      [
        step("다섯 자리","회전목마에 함께 타요","태양과 지구를 잇는 선과 함께 돌아 봐요. 두 중력과 원심력이 균형을 이루는 다섯 자리가 <b>라그랑주점</b>이에요.",
          s=>answer(choose(s,"point","점을 찾아보세요",["L1","L2","L3","L4","L5"]),["지구에서 태양 쪽이에요.","지구 바깥쪽이에요.","태양 건너편에 있어요.","지구보다 60° 앞서요.","지구보다 60° 뒤져요."][s.point]),"두 천체가 원을 돌고 세 번째 물체는 아주 가볍다고 봐요. L1과 L2 간격은 크게 그렸어요."),
        step("일직선","어느 천체가 사이에 있나요?","한 줄 위 세 점은 거리가 달라요. 지구에서 출발한다고 생각하며 사이에 무엇이 있는지 보세요.",
          s=>answer(choose(s,"point","한 줄 위의 점",["L1","L2","L3"]),["태양까지 가기 전에 만나요.","태양을 등지고 가요.","태양을 지나 반대편으로 가요."][s.point])),
        step("삼각형","세 변을 맞춰 봐요","태양에서 지구까지 거리를 한 변으로 삼아요. 양쪽에 <b>정삼각형</b>을 그리면 나머지 두 점이 보여요.",
          s=>answer(choose(s,"vertex","반시계 방향 공전",["L4","L5"]),s.vertex===0?"앞선 꼭짓점이에요.":"뒤따르는 꼭짓점이에요.")),
        step("거리 계산","지구에서 얼마나 멀까요?","지구와 태양의 질량비는 약 100만분의 3예요. 이 비를 3으로 나누고 세제곱근을 구하면 약 0.01이에요.",
          s=>answer(slide(s,"au","두 천체 사이",100,200,"백만 km",10),"양쪽 거리 ≈ 두 천체 사이 × 0.01 ≈ "+num(distance(s)/1e4)+"만 km예요."),"지구는 태양에서 약 1억 5천만 km 떨어져 있어요. L1과 L2까지 실제 거리는 조금 달라요."),
        step("망원경","웹 망원경은 왜 L2로 갔을까요?","제임스 웹 우주망원경은 L2 둘레를 돌아요. 약한 적외선을 보려면 망원경을 차갑게 유지해야 해요.",
          s=>answer(choose(s,"reason","유리한 까닭",["중력이 사라져서","빛을 함께 가려서"]),s.reason?"맞아요. 태양과 지구가 비슷한 방향이라 한쪽 차양으로 막을 수 있어요.":"중력은 작용해요. 태양과 지구가 보이는 방향을 살펴보세요.")),
        step("자리 잡기","작은 어긋남을 고쳐요","연필을 세우듯 L1부터 L3까지는 균형이 불안정해요. L2 근처에서 바깥으로 밀리는 속도를 상쇄해 보세요.",
          s=>answer(slide(s,"fix","안쪽으로 보탠 속력",0,4," cm/s"),["아직 바깥쪽으로 가요.","조금 더 줄여요.","지금은 밀림을 상쇄했어요.","안쪽으로 가기 시작해요.","안쪽으로 너무 빨리 가요."][s.fix]),"한 방향만 본 연습이에요. 실제로는 궤도를 재고 가끔 엔진을 켜요."),
        step("트로이 무리","목성의 앞뒤에 모여요","태양에 비해 목성이 충분히 가벼워 L4와 L5 근처는 안정적이에요. <b>트로이 소행성</b>들이 이 근처를 오가요.",
          s=>answer(choose(s,"point","무리 찾기",["앞쪽","뒤쪽"]),s.point?"L5 근처에서 목성을 뒤따라요.":"L4 근처에서 목성을 앞서가요."))
      ],s=>{
        const g=view(),i=s.step,j=selected(s);
        if(i===3||i===5){
          const r=i===3?s.au:0;
          g.ball("earth",0,0,24,"acc");g.label("e",0,55,"지구");
          if(i===3){g.path([[-r,0],[r,0]],"solid");[-1,1].forEach(t=>{g.ball("pt"+t,t*r,0,10,"sun");g.label("n"+t,t*r,-44,t<0?"L1":"L2");});}
          else{g.oval(150,0,36,67);g.probe(150,0);g.label("n",150,105,"L2 근처");if(s.fix!==2)g.path([[150,0],[150+65*(2-s.fix),0]],"bad",1);}
        }else{
          const a=[-60,0],b=[130,0],p=[[65,0],[205,0],[-250,0],[35,-95*sqrt(3)],[35,95*sqrt(3)]];
          g.oval(...a,190,190);g.path([[-285,0],[264,0]],"mute");
          g.ball("sun",...a,29,"sun");g.ball("earth",...b,18,i===6?"card":"acc");
          g.label("a",-92,58,"태양");g.label("b",130,57,i===6?"목성":"지구");
          if(j>=3)g.path([a,p[j],b,a],"acc");
          p.forEach(([x,y],k)=>{
            if(i===1&&k>2||i>=2&&k!==j&&!(i===2&&k>=3))return;
            g.ball("p"+k,x,y,k===j?12:6,k===j?"violet":"steel",i===0?{hit:["point",k]}:{});
            g.label("l"+k,x+(k>=3?58:0),y-(k>=3?0:42),"L"+(k+1),k===j?"acc":"mute");
          });
          if(i===4){g.oval(205,0,36,76,"acc");g.probe(241,0);g.path([a,[241,0]],s.reason?"sun":"solid",1);}
          if(i===6)seq(16,k=>{const t=(j===3?-1:1)*(PI/3+.23*sin(13*k)),r=190+13*cos(k*9);g.ball("t"+k,-60+r*cos(t),r*sin(t),4,"card");});
        }
        return g;
      },s=>[s.step===5?["바깥 방향 속도",2-s.fix+" cm/s",1]:["선택한 점",s.step===3?"L1 · L2":"L"+(1+selected(s)),1]],
      {enter:s=>{s.point=0;s.vertex=0;}});
    function selected(s){return [s.point,s.point,3+s.vertex,1,1,1,3+s.point][s.step];}
  }

  // 같은 시각에 표본을 남기는 4차 룽게쿠타 적분
  function integrate(q,f,n,sub){
    const h=.05/sub, out=[q];
    const add=(v,t)=>q.map((x,i)=>x+t*v[i]);
    for(let i=1;i<=n*sub;i++){
      const a=f(q),b=f(add(a,h/2)),c=f(add(b,h/2)),d=f(add(c,h));
      q=add(a.map((v,j)=>v+2*b[j]+2*c[j]+d[j]),h/6);
      if(i%sub===0)out.push(q);
    }
    return out;
  }
  function stars(offset,eight,sub){
    const q=eight?[.97000436,-.24308753,-.97000436,.24308753,0,0,.466203685,.43236573,.466203685,.43236573,-.93240737,-.86473146]:
      [-1,0,1,0,offset,.85,0,-.42,0,.42,0,0];
    function dynamics(q,energy=false){
      const v=q.slice(6).concat([0,0,0,0,0,0]);
      let E=q.slice(6).reduce((t,x)=>t+x*x/2,0);
      for(let i=0;i<6;i+=2)for(let j=i+2;j<6;j+=2){
        const x=q[j]-q[i],y=q[j+1]-q[i+1],r=hypot(x,y,eight?0:.13);
        E-=1/r;
        v[6+i]+=x/r**3;v[7+i]+=y/r**3;v[6+j]-=x/r**3;v[7+j]-=y/r**3;
      }
      return energy?E:v;
    }
    return integrate(q,dynamics,400,sub).map(q=>({q,E:dynamics(q,true)}));
  }
  function pend(angle){
    // 질량과 길이는 각각 1 kg, 1 m. 각은 아래쪽 수직선에서 재요.
    function f([a,b,u,v]){
      const c=cos(a-b),s=sin(a-b),A=-v*v*s-19.62*sin(a),B=u*u*s-9.81*sin(b);
      return [u,v,(A-c*B)/(2-c*c),(2*B-c*A)/(2-c*c)];
    }
    return integrate([angle*rad,0,0,0],f,400,16).map(([a,b,u,v])=>({
      q:[sin(a),cos(a),sin(a)+sin(b),cos(a)+cos(b)],
      E:u*u+v*v/2+u*v*cos(a-b)-9.81*(2*cos(a)+cos(b)),a,u
    }));
  }
  const gap=(a,b)=>hypot(...a.q.slice(0,a.q.length===12?6:4).map((x,j)=>x-b.q[j]));

  const starData=memo(stars),swing=memo(pend);
  const fmt=x=>x===0?"0":abs(x)<.001?x.toExponential(2):x.toFixed(3);
  const clock=(s,c="")=>ctl(c+range("시간","tick",s.tick,0,400,1,(s.tick/20).toFixed(2)+"초","0초","20초")+playBtn("run","돌리기",50)+act("reset","처음",true));
  const motion=defaults=>({
    enter:s=>Object.assign(s,defaults),
    changed:(s,k)=>{if(k!=="tick"&&k!=="judge")s.tick=0;},
    acts:{reset:s=>{s.tick=0;},run:s=>{s.tick=s.tick%400+1;return s.tick<400;}}
  });
  function three(){
    const init={phase:45,tick:0,place:2,diff:1,res:1,judge:0};
    function data(s){
      const i=s.step,x=i===2?s.place/10:.2,sub=i===5?[1,5,20][s.res]:20;
      const a=starData(x,i===3,sub),b=i===5?starData(x,false,40):i===4&&s.diff?starData(x+.001,false,sub):a;
      return {a,b,error:abs(a[s.tick].E-a[0].E),distance:gap(a[s.tick],b[s.tick])};
    }
    return lesson("three-body","물체가 셋이면 어려워요","같은 별 셋으로 두 하늘을 만들어요.","삼체 문제 수치 계산 8자 에너지 보존",init,[
      step("둘일 때","두 별은 초점을 함께 써요","시소의 받침처럼 두 별 사이에 <b>질량 중심</b>이 있어요. 묶인 두 별은 이 점을 초점으로 타원을 그려요.",
        s=>answer(slide(s,"phase","타원 위 자리",0,360,"°",5),"질량이 같아서 두 별은 중심에서 같은 거리만큼 떨어져요.")),
      step("셋일 때","당기는 방향이 계속 바뀌어요","셋째 별을 더하면 각 별이 두 곳으로 끌려요. 이 <b>삼체 문제</b>에는 두 별의 타원처럼 일반적인 길을 바로 알려 주는 간단한 식이 없어요.",null,"화살표는 한 별이 받는 두 힘의 방향이에요. 위치가 달라질 때마다 힘도 다시 구해요."),
      step("별 놓기","노란 별을 옆으로 옮겨 봐요","질량이 같은 별 셋을 놓아요. 한 칸은 거리 단위의 0.1이에요.",
        s=>clock(s,slide(s,"place","가로 위치",1,3,"칸")),"중력 상수와 질량은 1이에요. 8자 외에는 거리 제곱에 0.13²을 더해 가까울 때 힘을 줄여요."),
      step("8자 춤","세 별이 한 길을 따라가요","특별한 위치와 속도를 고르면 세 별이 차례로 같은 8자를 그려요. 이 <b>주기 해</b>는 한 바퀴 뒤에 처음으로 돌아와요.",
        s=>clock(s)+"<p>약 6.33초 간격으로 같은 별의 자리를 비교해 보세요.</p>","원래 중력식을 써요. 처음 값을 반올림해 조금씩 어긋나요."),
      step("쌍둥이 하늘","처음 차이를 켰다 꺼 봐요","오른쪽 노란 별만 살짝 옮겨요. 10초 뒤를 비교해 보세요. 별 세 쌍의 거리 제곱을 더한 뒤 제곱근을 구해 어긋남을 재요.",
        s=>clock(s,choose(s,"diff","처음 차이",["없음","0.001"]))+"<p>지금 어긋남은 "+fmt(data(s).distance)+"이에요.</p>"),
      step("시간 나누기","한 걸음을 줄이면 어떨까요?","컴퓨터는 짧은 시간 뒤의 위치와 속도를 거듭 구해요. 오른쪽은 1초를 800번으로 나눈 비교용 계산이에요.",
        s=>clock(s,choose(s,"res","왼쪽의 초당 계산 횟수",["20","100","400"])),"오른쪽도 근삿값이에요. 스칠 때는 더 자주 계산해요."),
      step("계산 점검","에너지가 새는지 살펴봐요","운동 에너지와 위치 에너지를 합하면 일정해야 해요. 처음과 지금의 차이가 작으면 궤적도 정확하다고 할 수 있을까요?",
        s=>clock(s,choose(s,"judge","판정",["정확해요","더 살펴봐요"]))+"<p>"+(s.judge?"맞아요. 시간 간격도 바꿔 비교해요.":"같은 에너지로도 다른 길을 갈 수 있어요.")+"</p>")
    ],s=>{
      const g=view(),i=s.step;
      if(i===0){
        [-1,1].forEach((k,j)=>{g.oval(-90*k,0,190,sqrt(190**2-90**2));g.ball("b"+j,k*(190*cos(s.phase*rad)-90),k*sqrt(28000)*sin(s.phase*rad),20,j?"acc":"sun");});
        g.ball("center",0,0,6,"navy");g.label("center",0,50,"질량 중심");return g;
      }
      if(i===1){
        [[-195,85],[185,72],[22,-105]].forEach(([x,y],j)=>{g.ball("b"+j,x,y,26,["acc","violet","sun"][j]);if(j<2)g.path([[22,-105],[22+.62*(x-22),-105+.62*(y+105)]],"acc",1);});return g;
      }
      const {a,b}=data(s),scale=i===3?124:Math.min(78,125/Math.max(...[a,b].flatMap(d=>d.flatMap(t=>t.q.slice(0,6).map(abs)))));
      [a,b].forEach((d,j)=>{
        const cx=j?160:-160;
        g.label("lab"+j,cx,-157,i===6?(j?"현재 에너지 "+d[s.tick].E.toFixed(6):"처음 에너지 "+d[0].E.toFixed(6)):i===5?(j?"비교용":"시간 간격 변경"):j?"오른쪽 하늘":"왼쪽 하늘");
        for(let k=0;k<3;k++){
          const at=t=>[cx+scale*t.q[2*k],-scale*t.q[2*k+1]];
          g.path((i===3?d.slice(0,128):d.slice(Math.max(0,s.tick-58),s.tick+1)).map(at),["acc","solid","sun"][k]);
          g.ball("star"+j+k,...at(d[s.tick]),10,["acc","violet","sun"][k]);
        }
      });
      return g;
    },s=>{
      if(s.step<2)return [["별",s.step+2+"개"]];
      const t=data(s);return [["시간",(s.tick/20).toFixed(2)+"초"],s.step===6?["에너지 오차",fmt(t.error),1]:["어긋남",fmt(t.distance),1]];
    },motion({...init,phase:45}));
  }

  function double(){
    const init={angle:140,tick:0,diff:1,judge:0};
    function pair(s){
      const a=swing(s.angle),b=swing(s.angle+(s.step>=2&&s.diff ? .001 : 0));
      const dist=i=>gap(a[i],b[i]);
      return {a,b,dist};
    }
    function doubling(s){
      const {dist}=pair(s),f=dist(s.tick)/dist(0);
      return f>1?(s.tick/20*Math.LN2/log(f)).toFixed(2)+"초":"아직 증가 없음";
    }
    return lesson("double-pendulum","이중 진자","두 추의 끝길을 나란히 따라가요.","이중 진자 카오스 로그 배가 시간",init,[
      step("두 마디","그네 밑에 그네를 달아요","첫 추에 두 번째 추를 매달면 <b>이중 진자</b>가 돼요. 위 막대만 기울였다가 가만히 놓아 보세요.",
        s=>clock(s,slide(s,"angle","처음 각도",10,170,"°",10))+"<p>추는 각각 1 kg, 막대는 각각 1 m예요.</p>"),
      step("작게 크게","큰 각도에서 길이 달라져요","작게 흔들면 두 가지 규칙적인 흔들림이 섞여요. 크게 놓으면 아래 추가 뒤집히기도 해요.",
        s=>clock(s,pickN("처음 각도","angle",[10,90,140],s.angle,"°"))+"<p>아래 추가 지나간 선을 따라가 보세요.</p>"),
      step("작은 차이","0.001°가 보이나요?","왼쪽은 140°로 놓아요. 오른쪽 위 막대만 조금 더 기울여 두 쌍의 추가 얼마나 멀어지는지 비교해요.",
        s=>clock(s,choose(s,"diff","각도 차이",["없음","0.001°"]))+"<p>두 추의 위치 차이를 합친 크기는 "+fmt(pair(s).dist(s.tick))+" m예요.</p>"),
      step("로그 눈금","작은 틈도 보이게 그려요","가로는 시간, 세로는 어긋남이에요. <b>로그 눈금</b>은 한 칸 올라갈 때마다 10배예요. 파란 선이 내려가는 때도 찾아보세요.",
        s=>clock(s)+"<p>지금은 "+fmt(pair(s).dist(s.tick))+" m예요. 두 거리의 제곱을 더해 제곱근을 구했어요.</p>"),
      step("두 배 시간","몇 초마다 두 배가 됐을까요?","처음부터 지금까지의 배율을 구해요. 8배라면 두 배가 세 번이니 지난 시간을 3으로 나눠요.",
        s=>clock(s)+"<p>이 구간의 평균 두 배 시간은 <b>"+doubling(s)+"</b>로 표시돼요.</p>","커졌다 작아지므로 구간마다 달라요. 막대 길이가 정해져 있어 끝없이 커지지도 않아요."),
      step("보존과 예측","에너지만 알면 맞힐까요?","마찰이 없을 때 보존되는 에너지로 두 추의 위치를 알 수 있을까요?",
        s=>clock(s,choose(s,"judge","위치를 알 수 있나요?",["예","아니요"]))+"<p>"+(s.judge?"맞아요. 각도와 속도도 필요해요.":"높이와 속도가 같아도 왼쪽과 오른쪽일 수 있어요.")+"</p>"),
      step("한 마디와 비교","아래 추를 떼면 어떨까요?","wave 앱의 <b>단진자</b>는 작게 흔들면 주기가 약 2π√(길이/중력 가속도)예요. 오른쪽에만 추를 하나 더 달아요.",
        s=>clock(s)+"<p>1 m 단진자는 약 "+(2*PI/sqrt(9.81)).toFixed(2)+"초마다 돌아와요. 오른쪽은 두 마디가 서로 당겨요.</p>")
    ],s=>{
      const g=view(),i=s.step,{a,b,dist}=pair(s);
      if(i===3||i===4){
        const at=k=>[k*1.19-230, -86-38* Math.log10(Math.max(1e-7,dist(k)))];
        for(let k=-5;k<=1;k++){
          const y=-86-38*k;g.path([[-230,y],[246,y]],"mute");if(k%2)g.label("n"+k,-279,y,"10^"+k+" m");
        }
        g.path(seq(s.tick+1,at),"acc");g.ball("now",...at(s.tick),7,"sun");
        g.label("time",0,155,"0초에서 20초까지");if(i===4&&s.tick)g.path([at(0),at(s.tick)],"sun");
      }else [a,b].forEach((d,j)=>{
        const x=j?155:-155,y=0,single=i===6&&!j;
        function points(t,k){
          const q=single?[sin(10*rad*cos(sqrt(9.81)*k/20)),cos(10*rad*cos(sqrt(9.81)*k/20))]:t.q;
          return seq(q.length/2,n=>[x+65*q[2*n],y+65*q[2*n+1]]);
        }
        const p=points(d[s.tick],s.tick);
        g.path(d.slice(0,s.tick+1).map((t,k)=>points(t,k).at(-1)).slice(-100),j?"sun":"acc");
        g.path([[x-23,y],[x+23,y]],"solid thick");g.path([[x,y],...p],"solid thick");
        g.ball("pivot"+j,x,y,7,"steel");p.forEach((v,k)=>g.ball("bob"+j+k,...v,13,k?(j?"sun":"acc"):"navy"));
        g.label("l"+j,x,-158,i===5?(j?"오른쪽 ":"왼쪽 ")+d[s.tick].E.toFixed(5)+" J":single?"단진자":i===6?"이중 진자":(s.angle+(j&&i>=2&&s.diff ? .001 : 0))+"°");
      });
      return g;
    },s=>{const {a,dist}=pair(s);return [["시간",(s.tick/20).toFixed(2)+"초"],s.step===5?["왼쪽 에너지 오차",fmt(abs(a[s.tick].E-a[0].E))+" J",1]:s.step===6?["처음 각도","10°"]:["어긋남",fmt(dist(s.tick))+" m",1]];},
      {...motion(init),enter:s=>Object.assign(s,init,{angle:s.step===6?10:140,tick:[0,0,0,200,100,200,0][s.step]})});
  }

  function chaos(){
    const scenarios=["팔을 모은 선수","먼 궤도로 이동","행성 뒤를 통과","가까운 점에서 가속"],
      rules=["각운동량 보존","호만 전이","스윙바이","같은 시간 같은 넓이"];
    const factor=s=>exp(s.time/s.tau);
    return lesson("chaos-limit","카오스와 예측의 한계","처음 값을 더 잘 재면 얼마나 멀리 보일까요?","카오스 리아푸노프 시간 위상 공간 날씨", 
      {time:4,tau:2,prec:10,count:100,topic:0,rule:1},
      [
        step("규칙과 예측","같은 규칙도 길이 갈라져요","복사한 그림이 확대할수록 달라 보이듯 처음의 작은 차이가 커져요. 뚜렷한 규칙을 따라도 먼 앞날을 맞히기 어려운 현상을 <b>카오스</b>라고 해요.",
          s=>answer(slide(s,"time","지난 시간",0,10,"초"),"진자 두 개의 처음 각도 차이는 0.001°예요. 두 선은 아래 추가 지나온 길이에요.")),
        step("e배 시간","어긋남의 시계를 맞춰요","작은 오차가 평균적으로 약 2.72배가 되는 시간을 <b>리아푸노프 시간</b>이라고 해요. 이 배율을 e라고 써요.",
          s=>answer(slide(s,"tau","e배 시간",1,5,"초"),"4초 뒤 예상 배율은 e의 (4 ÷ "+s.tau+")제곱, 약 "+factor(s).toFixed(2)+"배예요."),"아주 작은 차이가 지수적으로 자라는 구간의 모형이에요."),
        step("날씨","비구름 위치가 달라져요","thermo와 earth 앱에서 본 공기의 온도와 흐름을 빈틈없이 재기는 어려워요. 며칠 뒤엔 작은 차이가 소나기 예보를 바꿀 수 있어요.",
          s=>answer(slide(s,"time","예보할 날",0,10,"일"),"이틀마다 e배인 예라면 오차가 약 "+factor(s).toFixed(1)+"배로 커져요."),"실제 예보에서는 처음 값을 조금씩 바꿔 여러 번 계산해요. 날씨와 지역마다 예측 범위가 달라요."),
        step("먼 미래","행성의 자리도 흐려져요","행성끼리 약하게 당기는 효과도 오래 쌓여요. 태양계의 리아푸노프 시간은 대략 수백만 년 규모로 봐요.",
          s=>answer(slide(s,"time","지난 시간",0,20,"백만 년"),"500만 년을 e배 시간으로 잡으면 처음 오차의 약 "+exp(s.time/5).toFixed(1)+"배예요."),"위치가 불확실해진다는 말이 곧 행성이 궤도를 벗어난다는 뜻은 아니에요."),
        step("점 찍기","흩어진 점에도 모양이 있어요","이중 진자의 위 막대 각도를 가로로, 각속도를 세로로 놓아요. 이렇게 상태를 점으로 나타내는 곳을 <b>위상 공간</b>이라고 해요.",
          s=>answer(slide(s,"count","찍을 점",10,400,"개",10),"0.05초마다 찍어요. 같은 각도를 지나도 움직이는 방향이 다르면 위아래로 갈라져요."),"여기서는 두 막대의 각도와 각속도 네 값 중 두 값만 봐요."),
        step("더 잘 재기","열 배 정밀하면 열 배 멀리 볼까요?","오차가 같은 한계에 닿을 때까지 얼마나 더 걸릴까요? e배 시간이 2일이면 추가 시간은 2 × ln(정밀도 배율)이에요.",
          s=>answer(pickN("정밀도","prec",[1,10,100,1000],s.prec,"배"),"약 "+(2*log(s.prec)).toFixed(2)+"일 더 볼 수 있어요. 10배씩 높일 때마다 약 4.61일씩 늘어요.")),
        step("여행 정리","장면에 맞는 규칙을 골라요","스케이트장부터 태양계까지 돌아왔어요. 그림 위 상황을 바꾸면서 알맞은 법칙이나 방법을 짝지어 보세요.",
          s=>answer(choose(s,"topic","상황",["선수","전이","행성 뒤","타원"])+choose(s,"rule","규칙",rules),s.topic===s.rule?["맞아요. 팔을 모으면 회전이 빨라져요.","맞아요. 전이 타원의 양 끝에서 속도를 바꿔요.","맞아요. 행성의 공전 에너지를 조금 얻어요.","맞아요. 가까울 때는 더 긴 길을 가요."][s.topic]:"다시 골라 보세요. "+scenarios[s.topic]+"에 주목해요."))
      ],s=>{
        const g=view(),i=s.step;
        if(!i){
          [140,140.001].forEach((a,j)=>{const p=swing(a).slice(0,s.time*20+1).map(t=>[t.q[2]*86,t.q[3]*86]);g.path(p,j?"sun":"acc");g.ball("p"+j,...p.at(-1),j?7:12,j?"sun":"acc");});
        }else if(i===4){
          g.path([[-240,0],[240,0]],"solid",1);g.path([[0,150],[0,-150]],"solid",1);
          g.label("x",267,0,"각도");g.label("y",0,-178,"각속도");
          swing(140).slice(0,s.count).forEach(({a,u},k)=>g.ball("dot"+k,210*Math.atan2(sin(a),cos(a))/PI,-13*u,3,k===s.count-1?"sun":"acc"));
        }else if(i===6){
          g.label("case",0,-155,scenarios[s.topic]);g.label("rule",0,160,rules[s.rule],s.topic===s.rule?"acc":"bad");
          if(!s.topic){g.B.push(part("person","skater",0,0,{z:165,h:135}));g.oval(0,0,125,42,"acc");g.path([[-184,0],[-44,0]],"sun",1);g.path([[184,0],[44,0]],"sun",1);}
          if(s.topic===1){g.oval(0,0,60,60);g.oval(0,0,142,142);g.oval(41,0,101,sqrt(60*142),"acc");g.ball("sun",0,0,20,"sun");g.probe(142,0);}
          if(s.topic===2){g.ball("p",0,0,40,"teal");g.path([[50,0],[193,0]],"sun",1);g.path([[-173,125],[-88,36],[-88,-36],[-173,-125]],"acc",1);g.probe(-88,0);}
          if(s.topic===3){g.oval(0,0,200,120,"acc");g.ball("sun",-160,0,18,"sun");g.probe(-200,0);g.path([[-200,-18],[-200,-120]],"solid",1);}
        }else if(i===3){
          g.ball("sun",0,0,29,"sun");g.oval(0,0,193,119);
          [1,-1].forEach((k,j)=>{const a=.01*k*exp(s.time/5);g.ball("p"+j,193*cos(a),119*sin(a),12,j?"acc":"violet");});
          g.label("l",-180,149,"두 예측 위치");
        }else if(i===5){
          [1,s.prec].forEach((p,j)=>{const v=2*log(10*p);g.path([[-220,80*j],[-220+24*v,80*j]],j?"acc thick":"sun thick",1);g.label("l"+j,-160,80*j-35,p+"배 정밀 · "+v.toFixed(1)+"일");});
        }else{
          const max=i===1?4:10,scale=250/exp(max/s.tau);
          g.path([[-230,-150],[-230,122],[230,122]],"solid",1);
          const at=t=>[t/max*450-230,122-scale*exp(t/s.tau)];
          g.path(seq(81,k=>at(max*k/80)),"acc");g.ball("now",...at(s.time),10,"sun");
          g.label("time",0,161,i===1?"0초부터 4초":"오늘부터 열흘");g.label("v",-230,-175,"오차 배율");
        }
        return g;
      },s=>[[["진자","두 궤적"],["e배 시간",s.tau+"초"],["예보",s.time+"일 뒤"],["시간",s.time+"백만 년"],["표본",s.count+"개"],["기준 한계","원래 오차의 10배"],["상황",s.topic+1+" / 4"]][s.step]]);
  }
  return [fly(),tour(),lagrange(),three(),double(),chaos()];
})();
