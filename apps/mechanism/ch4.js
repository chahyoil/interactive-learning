"use strict";
SIZE.mechanism4Shaft=[250,84,84];
ART.mechanism4Shaft=(w,d,h,o)=>{
  const r=d/2, a=o.twist||0;
  const point=(x,t,k=1)=>[x,r+r*k*Math.cos(t),h/2+r*k*Math.sin(t)];
  const face=k=>seq(48,i=>point(w,i*Math.PI/24,k));
  let s=pg(seq(48,i=>point(0,i*Math.PI/24)),MAT.navy[1]);
  for(let i=0;i<24;i++){
    const t=(i-6)*Math.PI/24, u=t+Math.PI/24;
    s+=pg([point(0,t),point(w,t),point(w,u),point(0,u)],MAT.steel[i<5?2:i<12?1:0],NOL);
  }
  s+=pg(face(1),mat(o)[0])+pg(face(.88),mat(o)[1],NOL);
  if(o.bore) s+=pg(face(o.bore),MAT.navy[2]);
  s+=line(seq(25,i=>point(w*i/24,1-a*i/24)),MAT.sun[1],5)
    +line([point(w,1-a,.95),point(w,1-a,o.bore||0)],MAT.sun[1],5);
  if(o.slot) s+=cube(w*.56,r-8,h-10,w*.44,16,10,MAT[o.slot]);
  return s;
};
SIZE.mechanism4Clutch=[120,120,130];
ART.mechanism4Clutch=(w,d,h,o)=>{
  const r=w/2,g=o.open?38:0,n=o.faces||2;
  let s=cyl(r,r,0,13,25,MAT.steel)+cyl(r,r,25,r,15,MAT.navy);
  for(let i=0;i<n;i++){
    const z=40+g+i*9;
    s+=cyl(r,r,z,r*.95,9,i%2?MAT.steel:mat(o));
    if(!i) s+=seq(12,j=>{const a=j*Math.PI/6;return line([.6,.92].map(k=>[r+r*k*Math.cos(a),r+r*k*Math.sin(a),z+9]),MAT.navy[2],2)}).join("");
  }
  const top=40+g+9*n;
  return s+cyl(r,r,top,r,13,mat(o))+disc(r,r,top+13,r*.72,MAT.navy[1])
    +seq(8,i=>cyl(r+r*.84*Math.cos(i*Math.PI/4),r+r*.84*Math.sin(i*Math.PI/4),top+13,3,3,MAT.white)).join("")
    +cyl(r,r,top+13,18,10,MAT.steel)+cyl(r,r,top+23,11,20,MAT.navy);
};
SIZE.mechanism4Rotor=[116,116,74];
ART.mechanism4Rotor=(w,d,h,o)=>{
  const r=w/2,z=h-24,t=o.turn||0,pt=(a,k)=>[r+r*k*Math.cos(a),r+r*k*Math.sin(a),z];
  let s=cyl(r,r,0,14,16,MAT.navy)+cyl(r,r,16,r,z-16,mat(o));
  s+=disc(r,r,z,r*.8,MAT.navy[2]);
  if(o.balls) s+=seq(10,i=>{const [x,y]=pt(i*Math.PI/5,.62);return cyl(x,y,z,r*.15,5,MAT.white)}).join("");
  else if(o.rim) s+=seq(6,i=>line([pt(t+i*Math.PI/3,0),pt(t+i*Math.PI/3,.82)],MAT.steel[1],7)).join("");
  else s+=disc(r,r,z,r*.75,MAT.steel[1]);
  return s+line([pt(t,.35),pt(t,.95)],MAT.sun[1],5)+cyl(r,r,z,r*.31,10,MAT.steel)+cyl(r,r,z+10,9,14,MAT.navy);
};

const [SHAFTTORS,CLUTCHTORQ,FLYWHEEL,SHIFTPLAN,DRIVESELECT]=(()=>{
  const pi=Math.PI, omega=n=>n*pi/30, f=x=>+x.toFixed(2), torque=x=>f(x)+" N·m";
  const slide=(s,k,l,min,max,step,u)=>range(l,k,s[k],min,max,step,s[k]+u,min+u,max+u);
  const choose=(s,k,l,...a)=>picks(l,k,a,s[k]);
  const step=(n,h,b,model,r)=>({n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,
    c:s=>{const [c,t]=model(s);return ctl(c)+"<p>"+t+"</p>"},
    scene:s=>model(s)[2],hud:s=>model(s)[3]});
  const lesson=(id,title,sub,key,init,steps)=>({id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),steps,hud:s=>steps[s.step].hud(s)});
  const rotor=(name,label,m="acc",o={})=>[part("mechanism4Rotor",name,0,0,{m,...o}),label];
  const clutch=(label,m,faces=2,open=false,size=120)=>[part("mechanism4Clutch","plates",0,0,{m,faces,open,w:size,d:size,h:83+faces*9+(open?38:0)}),label];
  const gear=(name,label,size=100,rot=0,tone="acc")=>[{id:name,x:0,y:-size/2,z:0,w:size,d:size,h:35,p:gearP(16,.09),axis:"z",rot,tone},label];
  const bar=(id,label,v,m="sun")=>[part("bar",id,0,0,{w:60,h:Math.max(4,v),m,grow:1}),label];
  function layout(items,flow=false){
    const sp=items.length===2?280:items.length===3?209:165;
    const B=items.map(([b],i)=>({...b,x:(i-(items.length-1)/2)*sp-b.w/2}));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][1])),W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(typeof flow==="number"?flow:1.6)})):[]};
  }
  const stress=(T,d)=>16000*T/(pi*d**3), angle=(T,d,L)=>32000*T*L/(80000*pi*d**4)*180/pi;
  const shaft=(label,d=30,w=240,twist=0,extra={})=>[part("mechanism4Shaft","shaft",0,0,{w,d:d*3,h:d*3,twist,m:"acc",...extra}),label];
  const shaftLesson=lesson("shaft-torsion","축이 비틀리는 힘","축을 얼마나 굵게 만들어야 할까요?","비틀림 전단 응력 중공축 키 홈",
    {T:80,d:25,bore:15,slot:0,len:500,limit:60,size:24},[
    step("비틀림","축 끝의 노란 선을 보세요","수건을 짜듯 한쪽을 잡고 다른 끝을 돌려요. 두 끝이 어긋난 각도가 <b>비틀림각</b>이에요.",s=>{
      const a=angle(s.T,30,500);
      return [slide(s,"T","돌리는 토크",0,160,10," N·m"),"지름 30 mm, 길이 500 mm인 축이 <b>"+f(a)+"°</b> 비틀려요. 그림은 각도를 30배로 키웠어요.",
        layout([shaft("왼쪽 끝 고정",30,310,a*pi/6),bar("load",torque(s.T),s.T)]),[["비틀림각",f(a)+"°",1]]]
    },"이 레슨의 둥근 축은 힘을 빼면 원래대로 돌아온다고 봐요. 전단 탄성 계수 G는 예시로 80,000 MPa를 써요."),
    step("표면의 힘","어디가 가장 세게 밀릴까요?","축 안에서 이웃한 면을 엇갈리게 미는 힘을 면적으로 나누면 <b>전단 응력</b>이에요. 꽉 찬 원형 축은 겉에서 가장 커요.",s=>{
      const v=stress(100,s.d);
      return [slide(s,"d","지름 d",20,40,5," mm"),"토크 T를 100,000 N·mm로 바꿔요. 겉의 응력은 16T ÷ (πd³) ≈ <b>"+f(v)+" MPa</b>예요.",
        layout([shaft(s.d+" mm",s.d),bar("stress","겉의 응력",v*2)]),[["최대 응력",f(v)+" MPa",1]]]
    }),
    step("세제곱","지름을 두 배로 키워 봐요","같은 재료로 같은 응력까지 견딘다고 해요. 버티는 토크는 지름을 세 번 곱한 값에 비례해요.",s=>{
      const k=s.d/20;
      return [slide(s,"d","비교할 지름",20,40,5," mm"),k+" × "+k+" × "+k+" ≈ <b>"+f(k**3)+"배</b>예요. 지름이 두 배면 토크는 여덟 배예요.",
        layout([shaft("기준 20 mm",20,170),shaft(s.d+" mm",s.d,170,0)].map(([b,l],i)=>[{...b,id:i?"shaft":"base"},l])),[["토크 비",f(k**3)+"배",1]]]
    }),
    step("속 빈 축","가운데를 덜어 내면 어때요?","빨대처럼 가운데가 빈 <b>중공축</b>을 만들어요. 바깥 지름 40 mm는 그대로 두고 속을 파 보세요.",s=>{
      const k=s.bore/40,m=100*(1-k*k),v=100*(1-k**4);
      return [slide(s,"bore","안지름",0,35,5," mm"),"원래 무게의 "+f(m)+"%가 남고, 버티는 토크는 <b>"+f(v)+"%</b> 남아요. 중심에 가까운 재료는 비틀림을 덜 받아요.",
        layout([shaft("바깥 40 mm",40,196,0,{bore:k}),bar("mass","무게",m*1.6,"steel"),bar("cap","토크",v*1.6)]),[["무게",f(m)+"%"],["토크",f(v)+"%",1]]]
    }),
    step("키 홈","금이 가기 쉬운 곳을 찾아요","축과 기어 사이에 작은 쇳조각인 <b>키</b>를 끼워 헛돌지 않게 해요. 홈을 파면 어디에 응력이 몰릴까요?",s=>[
      choose(s,"slot","약한 곳","매끈한 겉면","홈의 모서리"),s.slot?"맞아요. 모서리에 힘이 몰려 작은 금이 생기기 쉬워요.":"매끈한 곳보다 모양이 갑자기 바뀌는 홈 가장자리를 살펴보세요.",
      layout([shaft("키가 꽂힌 축",34,250,0,{slot:s.slot?"bad":"sun"}),gear("gear","맞물릴 기어",134)]),[["고른 곳",s.slot?"홈 모서리":"겉면",1]]],
      "홈 뿌리를 둥글게 가공하면 응력 집중을 줄일 수 있어요. 홈이 없는 축의 식만으로는 이 부분의 응력을 알 수 없어요."),
    step("축 길이","같은 굵기로 더 길게 이어요","지름 30 mm인 축에 100 N·m를 걸어요. 비틀림각은 토크와 길이를 곱하고 축이 비틀림에 버티는 정도로 나눠요.",s=>{
      const a=angle(100,30,s.len);
      return [slide(s,"len","길이 L",250,1000,50," mm"),"각도는 "+f(a)+"°예요. 250 mm일 때의 <b>"+s.len/250+"배</b>예요. 겉의 응력은 그대로예요.",
        layout([shaft(s.len+" mm",30,100+s.len*.25,a*.32),bar("angle","각도",a*150)]),[["비틀림각",f(a)+"°",1]]]
    },"각도(라디안) = TL ÷ (GJ)예요. 꽉 찬 원형 축의 J는 πd⁴ ÷ 32예요. 그림은 비틀림을 과장했어요."),
    step("지름 정하기","조건에 맞는 가장 가는 축은?","토크 120 N·m를 전해요. 겉의 응력이 정한 값 이하인 가장 작은 정수 지름을 찾아보세요.",s=>{
      const v=stress(120,s.size),d=Math.ceil(Math.cbrt(16*120000/(pi*s.limit)));
      return [pickN("허용 응력 예시","limit",[40,60,80],s.limit," MPa")+slide(s,"size","지름",18,30,1," mm"),
        "응력은 "+f(v)+" MPa예요. "+(s.size<d?"더 굵게 해 보세요.":s.size===d?"딱 맞아요. 1 mm 줄이면 기준을 넘어요.":"기준을 통과해요. 조금 더 줄여 보세요."),
        layout([shaft(s.size+" mm",s.size,215,0,{m:v>s.limit?"bad":"green"}),bar("actual","응력",v*1.6),bar("limit","허용값",s.limit*1.6,"steel")]),[["최소 지름",d+" mm",1]]]
    },"실제 축은 굽힘과 반복 하중, 키 홈과 비틀림각도 함께 살펴요.")
  ]);

  const capacity=(F,r=100,n=2,mu=.3)=>mu*F*r/1000*n;
  const clutchLesson=lesson("clutch-torque","클러치가 전하는 힘","두 판을 얼마나 세게 눌러야 할까요?","마찰판 유효 반지름 미끄럼 발열 용량",
    {on:0,F:1500,material:1,radius:100,faces:2,slip:300,engine:140},[
    step("판 붙이기","두 판을 붙여 회전을 이어요","손바닥을 맞대고 한 손을 돌리면 다른 손도 따라가요. 기계 앱에서 본 <b>클러치</b>도 마찰로 회전을 이어요.",s=>[
      choose(s,"on","마찰판","떼기","꾹 누르기"),s.on?"판이 붙어 같은 속도로 돌아요. 이때 부하가 요구하는 만큼 토크를 전해요.":"판 사이에 틈이 있어요. 모터만 돌고 멈춰 있던 바퀴는 그대로예요.",
      layout([rotor("motor","모터"),clutch(s.on?"붙음":"틈","sun",2,!s.on),rotor("out","바퀴",s.on?"green":"off",{rim:true})],!!s.on),[["출력",s.on?"회전":"정지",1]]]),
    step("누르는 힘","전할 수 있는 토크를 구해요","미끄러지기 직전까지 전할 수 있는 토크를 <b>용량</b>이라고 해요. 마찰 계수 × 누르는 힘 × 유효 반지름 × 마찰면 수로 구해요.",s=>{
      const v=capacity(s.F);
      return [slide(s,"F","누르는 힘",0,3000,100," N"),"0.3 × "+s.F+" × 0.1 m × 2 = <b>"+torque(v)+"</b>예요.",
        layout([bar("force","누르는 힘",s.F/18,"steel"),clutch("마찰면 2개","acc",2,!s.F),bar("cap","용량",v)]),[["용량",torque(v),1]]]
    },"마찰 계수와 치수는 예시예요. 마찰 계수는 제품과 온도, 표면 상태에 따라 달라져요."),
    step("표면 고르기","같은 힘으로 눌러도 달라요","2,000 N으로 눌러요. 반지름 0.1 m, 마찰면 두 개일 때 미끄러지기 쉬운 재료는 용량이 얼마나 작아질까요?",s=>{
      const v=capacity(2000,100,2,(.15*(s.material+1)));
      return [choose(s,"material","마찰 계수 예시","0.15","0.30","0.45"),"계수가 두 배가 되면 용량도 두 배가 돼요. 지금은 <b>"+torque(v)+"</b>예요.",
        layout([clutch("계수 "+f(.15*(s.material+1)),["steel","acc","violet"][s.material]),bar("cap","용량",v)]),[["누르는 힘","2,000 N"],["용량",torque(v),1]]]
    }),
    step("힘의 팔","바깥쪽을 잡고 돌려 봐요","문손잡이가 경첩에서 멀면 문을 열기 쉽죠. 마찰이 한곳에 모여 작용한다고 보는 거리가 <b>유효 반지름</b>이에요.",s=>{
      const v=capacity(2000,s.radius);
      return [slide(s,"radius","유효 반지름",60,140,10," mm"),"mm를 1,000으로 나눠 m로 바꿔요. 0.3 × 2,000 × "+s.radius/1000+" × 2 = "+torque(v)+"예요.",
        layout([clutch(s.radius+" mm","acc",2,false,1.4*s.radius),bar("cap","용량",v)]),[["용량",torque(v),1]]]
    },"판의 바깥 반지름보다 작은 값을 써요. 닿는 띠의 안쪽과 바깥쪽에 압력이 어떻게 퍼지는지도 중요해요."),
    step("겹치기","폭이 좁으면 판을 겹쳐요","마찰판 한 장의 양쪽을 쓰면 마찰면은 두 개예요. 같은 힘으로 여러 장을 한꺼번에 눌러 보세요.",s=>{
      const v=capacity(2000,100,s.faces);
      return [pickN("마찰면 수","faces",[2,4,6],s.faces,"개"),"한 면에 0.3 × 2,000 × 0.1 = 60 N·m예요. "+s.faces+"면이 함께 <b>"+torque(v)+"</b>까지 전해요.",
        layout([clutch("판 "+s.faces/2+"장","sun",s.faces),bar("cap","용량",v/2)]),[["용량",torque(v),1]]]
    }),
    step("미끄럼 열","두 축의 속도 차가 열을 만들어요","손바닥을 비비면 따뜻해지죠. 반쯤 붙어 미끄러지는 동안 마찰 토크 60 N·m에 두 축의 각속도 차를 곱하면 열로 바뀌는 동력이 나와요.",s=>{
      const p=60*omega(s.slip);
      return [slide(s,"slip","회전수 차이",0,600,50," rpm"),s.slip?"속도 차는 "+f(omega(s.slip))+" rad/s예요. 1초에 약 <b>"+num(p)+" J</b>가 열이 돼요.":"같은 속도로 돌아서 미끄럼으로 생기는 열은 0이에요.",
        layout([rotor("motor","900 rpm"),clutch(900-s.slip+" rpm",s.slip?"sun":"green"),bar("heat","열 손실",p/20,"bad")],true),[["열 손실",num(p)+" W",1]]]
    }),
    step("여유 두기","엔진보다 얼마나 커야 할까요?","엔진 최대 토크의 1.25배를 목표로 잡았어요. 계수 0.3, 반지름 0.1 m, 두 면으로 목표를 맞춰 보세요.",s=>{
      const v=capacity(s.F),goal=s.engine*1.25;
      return [pickN("엔진 최대 토크","engine",[80,100,140],s.engine," N·m")+slide(s,"F","누르는 힘",1000,3000,100," N"),
        v>=goal?"목표를 채웠어요. 최대 토크보다 "+torque(v-s.engine)+" 더 전할 수 있어요.":v<s.engine?"최대 토크에서 미끄러져요. 누르는 힘을 키워 보세요.":"최대 토크는 전하지만 목표 여유가 부족해요.",
        layout([bar("goal","목표",goal,"steel"),clutch("두 면",v>=goal?"green":"bad"),bar("cap","용량",v)]),[["목표",torque(goal)],["용량",torque(v),1]]]
    },"1.25배는 연습용 목표예요. 부하가 갑자기 커지는 정도와 마찰판 상태에 따라 필요한 여유가 달라요.")
  ]);
  const energy=(I,n)=>I*omega(n)**2/2;
  const wheel=(s,m="acc",o={})=>rotor("fly","플라이휠",m,{rim:true,...o});
  const flyLesson=lesson("flywheel","플라이휠: 힘을 모아 두는 바퀴","속도가 떨어질 때 꺼내 쓸 에너지를 계산해요.","관성 모멘트 회전 에너지 변동률 프레스 원심력",
    {rpm:600,shape:0,kg:10,diam:40,inertia:2,rate:5,end:500,speed:1200},[
    step("에너지","두 배 빨리 돌리면 얼마나 모일까요?","팽이가 손을 떼도 도는 것처럼 <b>플라이휠</b>은 회전 에너지를 저장해요. 회전 속도를 바꾸기 어려운 정도인 관성 모멘트 I를 1 kg·m²로 놓아요.",s=>{
      const e=energy(1,s.rpm);
      return [slide(s,"rpm","회전수",0,1200,100," rpm"),"각속도 ω는 rpm × π ÷ 30이에요. 에너지 ½Iω² ≈ <b>"+num(e)+" J</b>로, 속도가 두 배면 네 배예요.",
        layout([wheel(s,"acc",{turn:s.rpm/200}),bar("energy","저장량",e/40)]),[["각속도",f(omega(s.rpm))+" rad/s"],["에너지",num(e)+" J",1]]]
    }),
    step("무게 배치","테두리에 무게를 모아 봐요","질량 10 kg, 반지름 0.2 m인 바퀴예요. 고른 원판은 I = 질량 × 반지름² ÷ 2, 얇은 고리는 마지막에 2로 나누지 않아요.",s=>{
      const I=.2*(1+s.shape);
      return [choose(s,"shape","무게 배치","고른 원판","얇은 고리"),"600 rpm에서 약 "+num(energy(I,600))+" J예요. 고리는 같은 질량으로 원판의 두 배를 저장해요.",
        layout([wheel(s,"acc",{rim:s.shape}),bar("I","관성 모멘트",I*400,"violet")]),[["I",I+" kg·m²",1]]]
    }),
    step("고리 크기","지름과 질량 중 뭘 키울까요?","얇은 고리를 600 rpm으로 돌려요. 지름을 반으로 나눠 반지름을 구한 뒤 m로 바꿔 보세요.",s=>{
      const r=s.diam/200,I=s.kg*r*r,d=s.diam*2.6;
      return [slide(s,"diam","지름",30,70,5," cm")+slide(s,"kg","질량",5,20,1," kg"),"I = "+s.kg+" × "+r+"² ≈ "+f(I)+" kg·m²예요. 지름을 두 배로 하면 I는 네 배예요.",
        layout([wheel(s,"acc",{w:d,d,h:52+s.kg*2}),bar("energy","저장량",energy(I,600)/25)]),[["에너지",num(energy(I,600))+" J",1]]]
    }),
    step("박자 사이","엔진이 쉬는 동안 누가 밀까요?","한 번 힘을 낼 때 남는 600 J를 담고, 다음 박자까지 나눠 써요. 막대는 500 rpm에서 시작한 바퀴의 회전수예요.",s=>{
      const v=seq(7,i=>Math.sqrt(omega(500)**2+2*(i?(7-i)*100:0)/s.inertia)*30/pi);
      const B=chart(v,{unit:.34,sp:64,w:48,tone:i=>i===1?"sun":"acc"});
      return [pickN("관성 모멘트 I","inertia",[1,2,4],s.inertia," kg·m²"),"최고 "+num(v[1])+" rpm에서 다시 500 rpm으로 내려와요. I가 클수록 같은 에너지를 꺼내도 속도가 덜 떨어져요.",
        {B,L:[above(B[1],"힘을 낸 직후"),under(B[6],"다음 박자")]},[["속도 차",f(v[1]-500)+" rpm",1]]]
    }),
    step("출렁임","변동률을 정해 무게를 구해요","최고와 최저 속도의 차를 두 값의 평균으로 나눈 게 <b>변동률</b>이에요. 평균 각속도 100 rad/s에서 400 J를 주고받아요.",s=>{
      const I=400/(100**2*s.rate/100),kg=I/.2**2;
      return [slide(s,"rate","목표 변동률",2,10,1,"%"),"필요한 I = 400 ÷ (100² × "+s.rate/100+") ≈ "+f(I)+"예요. 반지름 0.2 m인 고리라면 "+f(kg)+" kg이에요.",
        layout([bar("rate","변동률",s.rate*16),wheel(s,"violet",{h:50+kg}),bar("mass","질량",kg*4,"acc")]),[["필요한 질량",f(kg)+" kg",1]]]
    }),
    step("한 번에 쓰기","프레스 한 번에 800 J가 필요해요","모터가 천천히 모은 에너지를 프레스가 한 번에 써요. I가 1 kg·m²인 바퀴가 600 rpm에서 얼마나 느려져야 할까요?",s=>{
      const e=energy(1,600)-energy(1,s.end);
      return [slide(s,"end","작업 뒤 회전수",300,600,10," rpm"),"처음 에너지에서 남은 양을 빼면 "+num(e)+" J예요. "+(e>=800?"한 번 찍을 수 있어요.":"아직 부족해요. 속도를 더 낮춰 보세요."),
        layout([wheel(s),bar("used","꺼낸 양",e/8,e>=800?"green":"bad"),bar("need","필요량",100,"steel")]),[["남은 양",num(energy(1,s.end))+" J",1]]]
    },"모터가 작업 중 보태는 에너지와 손실은 뺐어요. 다음 작업 전에는 다시 속도를 높여야 해요."),
    step("속도 한계","가장자리 속도를 확인해요","고리가 빠르게 돌수록 원심력 때문에 벌어지려 해요. 반지름 0.25 m인 연습용 고리의 둘레 속도 한계를 40 m/s로 정해 봐요.",s=>{
      const v=.25*omega(s.speed);
      return [slide(s,"speed","회전수",600,2400,100," rpm"),"둘레 속도 = 반지름 × 각속도 ≈ "+f(v)+" m/s예요. "+(v>40?"예시 한계를 넘었어요. 속도를 낮춰요.":"예시 한계 안에 있어요."),
        layout([wheel(s,v>40?"bad":"green",{turn:v/10}),bar("speed","둘레 속도",v*3),bar("max","한계",120,"steel")]),[["판정",v>40?"초과":"범위 안",1]]]
    },"너무 빠르면 바퀴가 찢어질 수 있어요. 실제 한계는 재료와 모양에 따라 달라서 제품의 허용 회전수를 확인해요.")
  ]);

  const ratios=s=>seq(5,i=>s.low*(s.high/s.low)**(i/4));
  const gears=(v,sel)=>{const B=chart(v,{unit:43,sp:105,w:64,tone:i=>i===sel?"sun":"acc"});
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,(i+1)+"단 "+f(v[i])))}};
  const shiftLesson=lesson("gear-shift-plan","변속기 단 정하기","출발할 때와 달릴 때를 다섯 단으로 이어요.","기어비 등비 수열 단 간격 토크 컨버터 무단 변속기 수동 자동",
    {from:0,low:4,high:1,gap:140,road:60,gear:2,hill:1,kind:0,driver:0},[
    step("양 끝 정하기","첫 단과 끝 단이 몇 배 차이죠?","계단의 맨 아래와 맨 위부터 정해요. 출발할 때는 기어비가 큰 1단, 빠르게 달릴 때는 작은 5단을 써요.",s=>[
      pickN("1단 기어비","low",[3,4,5],s.low,"")+GAP+pickN("5단 기어비","high",[.8,1,1.2],s.high,""),
      "전체 비는 "+s.low+" ÷ "+s.high+" ≈ <b>"+f(s.low/s.high)+"배</b>예요. 같은 엔진 회전수에서 5단 바퀴가 그만큼 빨리 돌아요.",
      layout([gear("first","1단 "+s.low,s.low*35),gear("last","5단 "+s.high,s.high*85,0,"sun")]),[["전체 비",f(s.low/s.high)+"배",1]]]),
    step("간격 맞추기","네 번 나눠서 5단에 닿아요","1단 기어비를 같은 수로 네 번 나눠요. 마지막 막대가 목표 5단에 가깝도록 <b>단 사이 비율</b>을 조절해 보세요.",s=>{
      const v=seq(5,i=>s.low/(s.gap/100)**i);
      return [range("한 번에 나눌 수","gap",s.gap,120,165,1,s.gap/100,"1.20","1.65"),"목표는 "+s.high+", 계산한 5단은 "+f(v[4])+"예요. "+(Math.abs(v[4]-s.high)<.02?"목표와 0.02 안으로 맞았어요.":v[4]>s.high?"나눌 수를 키워요.":"나눌 수를 줄여요."),
        gears(v,4),[["목표 5단",s.high],["계산한 5단",f(v[4]),1]]]
    }),
    step("다섯 단","변속 직후 회전수를 예측해요","네 번 곱해 전체 비가 되는 수로 간격을 맞췄어요. 차의 속도를 유지하면서 3,000 rpm에서 한 단 올려 보세요.",s=>{
      const v=ratios(s),q=v[0]/v[1],i=s.from;
      return [choose(s,"from","출발 단","1단","2단","3단","4단"),"3,000 × "+f(v[i+1])+" ÷ "+f(v[i])+" ≈ "+num(3000/q)+" rpm이에요. 어느 단에서 올려도 같은 비율로 떨어져요.",
        gears(v,i+1),[["단 사이 비율",f(q)],["변속 뒤",num(3000/q)+" rpm",1]]]
    },"표시는 반올림하고 계산은 원래 값으로 해요. 실제로는 기어 잇수와 자주 쓰는 속도에 맞춰 간격을 조정해요."),
    step("차의 속도","바퀴에서 엔진으로 거슬러 가요","바퀴 둘레 2 m, 마지막 감속비 4예요. 시속을 분당 거리로 바꾸고 둘레로 나누면 바퀴 회전수가 나와요.",s=>{
      const wheelRPM=s.road*1000/60/2,v=ratios(s),n=wheelRPM*4*v[s.gear];
      return [slide(s,"road","차의 속도",10,80,5," km/h")+choose(s,"gear","기어","1단","2단","3단","4단","5단"),"바퀴 "+num(wheelRPM)+" rpm에 4와 기어비 "+f(v[s.gear])+"을 곱하면 엔진은 약 "+num(n)+" rpm이에요.",
        layout([rotor("engine",num(n)+" rpm"),gear("box",s.gear+1+"단",85+v[s.gear]*12),rotor("wheel",num(wheelRPM)+" rpm","navy",{rim:true})],true),[["엔진",num(n)+" rpm",1]]]
    },"미끄럼과 엔진 회전수 제한을 빼고 계산했어요."),
    step("언덕 오르기","오르막에서 3,500 N을 내려면?","엔진 토크 100 N·m에 단 기어비와 마지막 감속비 4를 곱해요. 바퀴 토크를 반지름 0.32 m로 나누면 땅을 미는 힘이에요.",s=>{
      const v=ratios(s)[s.hill],F=400*v/.32;
      return [choose(s,"hill","기어","1단","2단","3단","4단","5단"),"바퀴 토크는 "+torque(400*v)+", 미는 힘은 "+num(F)+" N이에요. "+(F>=3500?"필요한 힘을 넘어요.":"더 낮은 단으로 내려 보세요."),
        layout([gear("box",s.hill+1+"단",100),bar("force","미는 힘",F/33,F>=3500?"green":"bad"),bar("goal","필요한 힘",3500/33,"steel")]),[["미는 힘",num(F)+" N",1]]]
    },"전달 손실을 뺐어요. 타이어가 미끄러지면 계산한 힘을 땅에 다 전하지 못해요."),
    step("부드럽게","출발과 변속을 나눠 보세요","엔진이 도는 동안 차가 멈춰 있거나, 단을 건너뛰는 느낌 없이 속도가 바뀌어요. 각각 어떤 원리일까요?",s=>[
      choose(s,"kind","장치","토크 컨버터","무단 변속기"),s.kind?"벨트식 무단 변속기는 두 풀리에서 벨트가 걸리는 지름을 바꿔 기어비를 연속으로 조절해요.":"토크 컨버터는 펌프가 보낸 기름으로 터빈을 돌려요. 출발할 때 토크를 키울 수도 있어요.",
      s.kind?layout([rotor("small","작은 풀리","sun",{w:86,d:86}),rotor("large","큰 풀리","acc",{w:160,d:160})],true):layout([rotor("pump","펌프","acc",{rim:true}),rotor("turbine","터빈","teal",{rim:true})],true),
      [["전달 매체",s.kind?"벨트":"기름",1]]]),
    step("운전 취향","막히는 길에서 손을 덜 쓰려면?","기어를 누가 바꿀까요? 정체가 잦은 길에서 클러치 페달과 기어 레버를 덜 쓰고 싶어요.",s=>[
      choose(s,"driver","변속 방식","수동","자동"),s.driver?"자동이 잘 맞아요. 속도와 가속 페달에 맞춰 단을 골라 줘요. 운전자가 원한 때와 다를 수도 있어요.":"수동은 운전자가 바꿀 때를 직접 정해요. 자주 멈추면 페달과 레버를 다룰 일이 많아요.",
      layout([s.driver?rotor("auto","자동 제어","green"):clutch("직접 조작","sun"),gear("box","변속기"),rotor("wheel","바퀴","navy",{rim:true})],true),[["단 선택",s.driver?"제어 장치":"운전자",1]]])
  ]);
  const route=(s)=>[rotor("motor","모터"),gear("box","감속비 "+s.reduction,76+5*s.reduction),rotor("wheel",1500/s.reduction+" rpm","navy",{rim:true})];
  const belt=()=>[part("belt","belt",0,0,{w:148,d:62}),"평벨트"];
  const cam=()=>[{id:"cam",x:0,y:-57,z:0,w:114,d:114,h:32,axis:"z",p:circleP().map(([a,b])=>[a*(1+b*.55),b]),tone:"sun"},"판 캠"];
  const linkage=()=>[rod("arm",[-60,10],[60,85],{width:23,t:26,y:-13,tone:"acc"}),"링크"];
  const bearing=()=>rotor("bearing","볼 베어링","steel",{balls:true});
  const driveLesson=lesson("drive-select","동력 전달 한 번 짜 보기","모터에서 작업대까지 부품을 골라 이어요.","감속비 컨베이어 수명 클러치 캠 링크 설계",
    {reduction:5,transfer:0,load:5,pressure:1000,tool:0,order:0,job:0,answer:0},[
    step("바퀴 속도","1,500 rpm을 150 rpm으로 낮춰요","수도관을 잇듯 모터에서 바퀴까지 동력이 갈 길을 만들어요. 먼저 <b>감속비</b>를 골라 목표 속도에 맞춰요.",s=>[
      pickN("감속비","reduction",[5,10,15],s.reduction,""),"1,500 ÷ "+s.reduction+" = "+1500/s.reduction+" rpm이에요. "+(s.reduction===10?"딱 맞아요.":s.reduction<10?"너무 빨라요. 감속비를 키워요.":"너무 느려요. 감속비를 줄여요."),
      layout(route(s),s.reduction/6),[["출력",1500/s.reduction+" rpm",1]]]),
    step("컨베이어","멀리 떨어진 두 축을 이어요","컨베이어의 두 축이 멀리 떨어져 있어요. 약간의 미끄럼은 괜찮고, 중간에 다른 축을 놓을 수 없어요.",s=>[
      choose(s,"transfer","전달 부품","평기어 한 쌍","평벨트"),s.transfer?"긴 벨트가 두 풀리를 이어요. 팽팽한 쪽과 느슨한 쪽의 장력 차로 힘을 전해요.":"작은 평기어 두 개는 이 거리에서 맞닿지 않아요. 간격을 건널 부품이 필요해요.",
      layout(s.transfer?[rotor("motor","구동 풀리"),belt(),rotor("roller","받는 풀리")]:[gear("first","구동 기어"),gear("second","닿지 않음",100,0,"bad")],!!s.transfer),[["연결",s.transfer?"성공":"간격이 커요",1]]]),
    step("수명 늘리기","1억 2,500만 회전을 목표로 해요","볼 베어링의 기본 동정격 하중 C는 20 kN이에요. 하중 P를 줄여 기본 정격 수명 (C ÷ P)³이 125(백만 회전 단위) 이상이 되게 해요.",s=>{
      const L=(20/s.load)**3;
      return [slide(s,"load","베어링 하중",3,8,1," kN"),"(20 ÷ "+s.load+")³ ≈ "+f(L)+"이에요. "+(L>=125?"목표를 채웠어요.":"하중을 다른 받침과 나눠 보세요."),
        layout([bearing(),bar("life","수명",L*.65,L>=125?"green":"bad"),bar("target","목표",125*.65,"steel")]),[["기본 수명",num(L*100)+"만 회",1]]]
    },"정격 하중은 제품마다 달라요. 같은 조건에서 베어링 90%가 이 수명까지 피로 손상 없이 도는 것으로 봐요."),
    step("용량 맞추기","모터 쪽에서 토크를 받아요","모터 최대 토크는 80 N·m예요. 여유를 더해 목표는 100 N·m예요. 계수 0.25, 반지름 0.1 m, 두 면으로 맞춰요.",s=>{
      const v=capacity(s.pressure,100,2,.25);
      return [slide(s,"pressure","누르는 힘",1000,3000,250," N"),"용량 = 0.25 × "+s.pressure+" × 0.1 × 2 = "+torque(v)+"예요. "+(v>=100?"목표를 채웠어요.":"목표까지 "+torque(100-v)+" 부족해요."),
        layout([rotor("motor","80 N·m"),clutch(torque(v),v>=100?"green":"sun"),bar("goal","목표 100",100)],true),[["목표 충족",v>=100?"예":"아직",1]]]
    }),
    step("작업 끝단","올린 뒤 잠깐 멈추게 하세요","축은 계속 돌아요. 포장 기계의 누름판을 올린 뒤 한동안 같은 높이로 두려면 무엇을 고를까요?",s=>[
      choose(s,"tool","끝에 달 부품","네 마디 링크","판 캠"),s.tool?"캠 중심에서 거리가 일정한 원호를 넣으면 그 구간에서 종동절이 쉬어요.":"보통의 크랭크와 로커는 끝에서 곧 방향을 바꿔요. 일정한 높이를 유지할 윤곽을 골라요.",
      layout([gear("in","회전축"),s.tool?cam():linkage(),bar("lift",s.tool?"높이 유지":"오르내림",s.tool?130:65)],true),[["선택",s.tool?"캠":"링크",1]]]),
    step("경로 완성","어느 축에 클러치를 달까요?","모터는 80 N·m, 목표는 150 rpm이에요. 손실은 빼고 클러치 위치에서 토크 여유를 25% 이상 확보해요.",s=>{
      const v=s.pressure*.05,need=100*(s.order?s.reduction:1),a=route(s),ok=v>=need&&s.reduction===10;
      a.splice(s.order?2:1,0,clutch(torque(v),v>=need?"green":"bad",2,false,95));
      return [choose(s,"order","클러치 위치","감속기 앞","감속기 뒤")+GAP+pickN("감속비","reduction",[5,10,15],s.reduction,"")+GAP+slide(s,"pressure","누르는 힘",1000,3000,250," N"),
        ok?"완성이에요. 속도와 용량이 둘 다 맞아요.":v<need?(s.order?"감속 뒤에는 토크가 커져요. 앞에 달아 보세요.":"누르는 힘을 키워요."):"용량은 충분해요. 감속비를 10으로 맞춰요.",
        layout(a,true),[["필요 용량",torque(need)],["설계",ok?"완성":"조정 중",1]]]
    }),
    step("부품 찾기","어디에 어떤 부품이 필요할까요?","세 가지 일을 차례로 골라 보세요. 알맞은 부품을 고르면 그 부품이 하는 일이 보여요.",s=>{
      const names=["링크","베어링","플라이휠"],ok=s.job===s.answer;
      return [choose(s,"job","필요한 일","흔들기","축 받치기","에너지 저장")+GAP+choose(s,"answer","부품",...names),
        (ok?"맞아요. ":"다시 골라 봐요. ")+["크랭크와 로커로 회전을 왕복 흔들림으로 바꿔요.","베어링은 축이 잘 돌도록 받쳐요.","플라이휠은 회전이 느려질 때 에너지를 내줘요."][s.answer],
        layout([rotor("motor","회전축"),[linkage(),bearing(),wheel(s)][s.answer]],ok),[["선택",names[s.answer]],["짝",ok?"맞아요":"다시 보기",1]]]
    })
  ]);
  return [shaftLesson,clutchLesson,flyLesson,shiftLesson,driveLesson];
})();

