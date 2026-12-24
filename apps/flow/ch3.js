"use strict";

// 날개를 정면에서 본 단면. 펌프와 원심 팬은 위쪽에 출구가 있어요.
SIZE.flow3Rotor=[140,62,156];
ART.flow3Rotor=(w,d,h,o)=>{
  const m=MAT[o.m||"acc"], a=w/2,b=h*.48,R=w*.45,
    polar=(r,t)=>[a+r*Math.cos(t),d,b+r*Math.sin(t)],
    ring=(r,c)=>pg(seq(48,i=>polar(r,i*Math.PI/24)),c);
  let s=cube(0,0,0,w,d,10,MAT.navy);
  if(o.radial) s+=cube(w*.68,6,h*.55,w*.25,d-12,h*.45,m)+cube(w*.64,2,h-7,w*.33,d-4,7,MAT.steel);
  s+=cube(0,0,10,w,d,h*.84,MAT.steel)+ring(R,m[1])+ring(R-7,MAT.navy[1]);
  const n=o.radial?10:(o.count||5);
  for(let i=0;i<n;i++){
    const t=i*2*Math.PI/n+(o.phase||0);
    s+=pg([[.14,0],[.76,.05],[.85,.32],[.7,o.radial?.3:.78],[.19,.36]]
      .map(([r,u])=>polar(R*r,t+u)),i%2?m[0]:"#fff",NOL);
  }
  s+=ring(R*.23,m[1])+ring(R*.11,MAT.steel[0]);
  for(let i=0;i<(o.bubbles||0);i++){
    const [u,v]=P(...polar(R*(.3+.12*(i%4)),i*2.4));
    s+=`<circle cx="${u}" cy="${v}" r="${3+i%5}" style="fill:white;stroke:var(--bad)"/>`;
  }
  return s;
};
SIZE.flow3Ram=[100,100,180];
ART.flow3Ram=(w,d,h,o)=>{
  const r=w/2, tube=(z,R,H,m)=>cyl(r,r,z,R,H,MAT[m]);
  return tube(0,r,9,"navy")+tube(9,r-4,h-62,o.m||"sun")+
    tube(h-53,r,10,"navy")+tube(h-43,r*.34,35,"steel")+tube(h-8,r*.79,8,"steel")+
    seq(4,i=>line([[r,r*1.94,17+i*(h-72)/4],[r+10,r*1.94,17+i*(h-72)/4]],"#fff",2)).join("");
};

const [PUMPCURVE,CAVIT,FAN,HYDRAUL]=(()=>{
  const rotor=(x,o={})=>part("flow3Rotor","wheel",x,0,{radial:true,...o}),
    bar=(id,x,h,m="acc")=>part("bar",id,x,0,{h,w:62,d:62,m,grow:1}),
    slide=(S,label,key,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit),
    choose=(S,label,key,a)=>picks(label,key,a,S[key]),
    answer=(control,t)=>ctl(control)+"<p>"+t+"</p>",
    step=(n,h,b,c,r,scene,hud)=>({n,k:"직접 해보기",h,b:"<p>"+b+"</p>",c,r,scene,hud,legend:SIM+" 수치는 예시예요."}),
    lesson=(id,title,sub,key,defaults,steps)=>({id,title,sub,key,legend:SIM+" 수치는 예시예요.",
      init:()=>({step:0,...defaults}),goals:steps.map((s,i)=>[s.h,i]),steps,hud:S=>steps[S.step].hud(S)}),
    pair=(a,b,t,u,flow=go2())=>({B:[a,b],L:[under(a,t),above(b,u,{dy:-52})],W:[link(a,b,{flow,z:25})]}),
    watts=S=>9.81*S.lpm*18/60;
  more(KEEP["pump"],{init:{lpm:10,eta:60},goals:[["물에 주는 동력",0],["효율로 모터 동력 구하기",1]],steps:[
    step("물의 동력","물을 올리는 데 몇 W가 들까요?",
      "양동이를 자주 나를수록 더 힘들죠. 1초에 하는 일을 <b>동력</b>이라고 해요. 양정 18 m에서 필요한 물의 동력을 구해 봐요.",
      S=>answer(slide(S,"유량","lpm",5,15,1," L/min"),`1초에 물 ${(S.lpm/60).toFixed(3)} kg을 올려요. 동력은 9.81 × 18 × ${S.lpm} ÷ 60 ≈ <b>${num1(watts(S)).replace("약 ","")} W</b>예요.`),
      "물 1 L를 1 kg으로 봤어요. 원심 펌프는 날개로 밀고, 피스톤 펌프는 일정한 부피를 밀어내요.",
      S=>pair(rotor(-135),bar("water",130,watts(S)*5),"펌프","물의 동력",go2(15/S.lpm)),
      S=>[["양정","18 m",0],["물의 동력",num1(watts(S))+" W",1]]),
    step("펌프 효율","모터가 더 힘을 내야 해요",
      "모터가 축에 준 동력 중 물에 전달된 몫이 <b>펌프 효율</b>이에요. 앞에서 정한 유량으로 효율만 바꿔 봐요.",
      S=>answer(slide(S,"펌프 효율","eta",40,90,5,"%"),`모터 축에서 ${num1(watts(S))} ÷ ${S.eta/100} = <b>${num1(watts(S)*100/S.eta)} W</b>가 필요해요.`),
      "마찰 등으로 일부가 열로 바뀌어요. 전기 사용량을 구할 때는 모터 자체의 손실도 더해요.",
      S=>{const a=bar("shaft",-205,watts(S)*200/S.eta,"sun"),b=rotor(0),c=bar("water",205,watts(S)*2);
        return {B:[a,b,c],L:[above(a,"축 동력"),under(b,"펌프"),above(c,"물의 동력")],W:[link(a,b,{flow:go2()}),link(b,c,{flow:go2(1.6,"acc")})]};},
      S=>[["유량",S.lpm+" L/min",0],["손실",num1(watts(S)*(100/S.eta-1))+" W",1]])
  ]});

  // Q는 L/min, H는 m. 기본 교점은 (10,24).
  function curves(S){
    const i=S.step, mode=i===5?S.join:0, top=mode===1?64:32,
      k=i===4?[.08,.16,.32][S.valve]:.16,
      pump=q=>(mode===1?2:1)*(32-.08*(q/(mode===2?2:1))**2),
      pipe=q=>8+k*q*q, cross=Math.sqrt((pump(0)-8)/(pump(0)-pump(1)+k)),
      q=i===1?S.read:i===2?S.drawQ:i===3?S.seek:i===6?S.best:cross;
    return {pump,pipe,top,q,cross,head:pump(q),need:pipe(q),eff:80-1.25*(q-10)**2};
  }
  SIZE.flow3Plot=[10,10,290];
  ART.flow3Plot=(w,d,h,o)=>{
    const {pump,pipe,top,q,head,need,eff}=curves(o),i=o.step,
      X=v=>-180+18*v,Y=v=>-20-220*v/top,
      label=(x,y,t,c="#24304a")=>`<text x="${x}" y="${y}" style="font:bold 14px sans-serif;fill:${c};stroke:none;text-anchor:middle">${t}</text>`,
      path=(a,c,width=3)=>`<polyline points="${pts(a)}" style="fill:none;stroke:${c};stroke-width:${width}"/>`,
      dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="6" style="fill:${c};stroke:white;stroke-width:2"/>`,
      blue="#1765ba",gold="#b4610c",green="#16835a",
      trace=(f,c,end=20)=>path(seq(161,j=>end*j/160).filter(v=>f(v)>=0&&f(v)<=top).map(v=>[X(v),Y(f(v))]),c,4);
    let s='<rect x="-230" y="-290" width="460" height="320" rx="15" style="fill:white;stroke:#b7c3d1"/>';
    for(let j=0;j<=4;j++){
      const y=Y(j*top/4),x=X(5*j);
      s+=path([[-180,y],[180,y]],"#d8e1eb",1)+path([[x,-240],[x,-20]],"#d8e1eb",1)+label(-202,y+5,j*top/4)+label(x,0,j*5);
    }
    s+=label(-169,-261,"양정(m)")+label(0,21,"유량(L/min)")+
      path([[X(q),-20],[X(q),-240]],"#94a3b8",2);
    if(i!==2)s+=label(-55,-261,"펌프",blue)+trace(pump,blue)+dot(X(q),Y(head),blue);
    if(i>=2&&i<=5){
      s+=label(60,-261,"배관",gold)+trace(pipe,gold,i===2?q:20)+dot(X(q),Y(need),gold);
      if(i===2)for(let j=0;j<=q;j+=2)s+=dot(X(j),Y(pipe(j)),gold);
      if(Math.abs(need-head)<.01)s+=dot(X(q),Y(head),green);
    }
    if(i===6)s+=label(85,-261,"효율(맨 위 100%)",green)+trace(v=>(80-1.25*(v-10)**2)*top/100,green)+dot(X(q),Y(eff*top/100),green);
    return s;
  };
  const plot=S=>({B:[part("flow3Plot","plot",0,0,{step:S.step,join:S.join,valve:S.valve,read:S.read,drawQ:S.drawQ,seek:S.seek,best:S.best})],V:[[-140,140,300],[140,-140,-35]]}),
    point=S=>[["유량",num1(curves(S).q)+" L/min",0],["양정",num1(curves(S).head)+" m",1]],
    flow=(S,key,max=20,min=0)=>slide(S,"유량",key,min,max,1," L/min");
  const curve=lesson("pumpcurve","펌프와 관이 만나는 점","유량을 바꿔 두 높이가 같아지는 곳을 찾아요.","양정 저항 곡선 운전점 효율",{lift:8,read:5,drawQ:4,seek:6,valve:0,join:0,best:6},[
    step("양정","물기둥 높이로 힘을 읽어요",
      "계단을 오르듯 물도 높이 오르려면 에너지가 필요해요. 펌프가 보탠 에너지를 물기둥 높이로 나타낸 값이 <b>양정</b>이에요.",
      S=>answer(slide(S,"두 수면의 높이 차","lift",2,20,2," m"),`관에서 4 m만큼 잃는다면 필요한 양정은 ${S.lift} + 4 = <b>${S.lift+4} m</b>예요.`),
      "양쪽 수면이 공기에 열려 있고 수면의 움직임은 느리다고 봤어요.",
      S=>pair(rotor(-130),bar("rise",120,S.lift*10),"펌프","높이 차"),S=>[["필요한 양정",S.lift+4+" m",1]]),
    step("펌프 곡선","파란 선에서 높이를 읽어요",
      "가로축은 1분에 보내는 물의 양이에요. 그 자리에서 위로 올라가 파란 <b>펌프 곡선</b>과 만난 높이를 읽어요.",
      S=>answer(flow(S,"read"),`이 펌프의 양정은 32 − 0.08 × ${S.read}² = <b>${num1(curves(S).head)} m</b>예요.`),
      "회전수가 일정할 때의 예예요. 양 끝은 곡선을 읽기 위한 이론값이에요.",plot,point),
    step("관 저항","점을 이어 배관 곡선을 그려요",
      "물은 8 m를 올라가요. 여기에 관에서 잃는 높이를 더하면 <b>배관 곡선</b>이 돼요. 오른쪽으로 밀어 점을 이어 보세요.",
      S=>answer(flow(S,"drawQ",12),`필요한 높이는 8 + 0.16 × ${S.drawQ}² = <b>${num1(curves(S).need)} m</b>예요.`),
      "여기서는 유량이 두 배면 마찰로 잃는 높이가 네 배가 돼요. 수면 높이 차는 그대로예요.",plot,S=>[["필요한 양정",num1(curves(S).need)+" m",1]]),
    step("교점 찾기","두 점을 포개 보세요",
      "펌프가 주는 높이와 관이 요구하는 높이가 같아야 흐름이 일정해져요. 이때의 점을 <b>운전점</b>이라고 해요.",
      S=>{const {head,need}=curves(S);return answer(flow(S,"seek",12),head===need?"<b>찾았어요!</b> 10 L/min에서 두 높이가 24 m로 같아요.":head>need?"파란 점이 더 높아요. 유량을 늘려 보세요.":"배관에 필요한 높이가 더 커요. 유량을 줄여 보세요.");},
      "펌프가 주는 에너지가 남으면 물이 빨라지고, 모자라면 느려져요.",plot,S=>[["펌프",num1(curves(S).head)+" m",0],["배관",num1(curves(S).need)+" m",1]]),
    step("밸브","밸브를 좁히면 어디로 갈까요?",
      "출구 밸브를 좁히면 같은 양이 흐를 때 잃는 높이가 커져요. 갈색 선이 가팔라질 때 초록 점을 따라가 봐요.",
      S=>answer(choose(S,"출구 밸브","valve",["활짝","조금 좁게","더 좁게"]),`운전점은 <b>${num1(curves(S).q)} L/min</b>이에요. 좁힐수록 왼쪽 위로 옮겨 가요.`),
      "밸브가 바꾸는 건 배관의 저항이에요. 펌프의 회전수는 같아요.",plot,point),
    step("두 대","어느 쪽이 더 많이 보낼까요?",
      "같은 펌프 두 대를 직렬로 달면 같은 유량에서 높이를 더해요. 병렬로 달면 같은 높이에서 유량을 더해요.",
      S=>answer(choose(S,"연결","join",["한 대","직렬","병렬"]),`같은 관에서 한 대의 유량은 10 L/min이에요. 지금은 <b>${num1(curves(S).q/10)}배</b>예요.`),
      "직렬일 때 세로축 끝은 64 m예요. 배관 저항이 커서 여기서는 직렬이 더 많이 보내요.",plot,point),
    step("효율 찾기","초록 선의 꼭대기를 찾아요",
      "초록 선은 같은 펌프의 <b>효율</b>이에요. 아래가 0%, 맨 위가 100%예요. 유량을 바꿔 가장 높은 곳을 찾아요.",
      S=>answer(flow(S,"best",16,4),`효율은 <b>${num1(curves(S).eff)}%</b>예요. ${S.best===10?"꼭대기예요!":"꼭대기는 지금보다 "+(S.best<10?"오른쪽":"왼쪽")+"에 있어요."}`),
      "펌프를 고를 때 필요한 운전점이 효율이 가장 좋은 곳에 가까운지 살펴요.",plot,point)
  ]);
  const vap=S=>[2.3,19.9,47.4][S.temp],temp=S=>choose(S,"물 온도","temp",["20°C","60°C","80°C"]),
    limit=(atm,pv,loss)=>(atm-pv)/9.81-loss,
    danger=(S,n,text,offset=0)=>{
      const a=part("bucket","pool",-155,0,{m:"acc"}),b=rotor(125,{bubbles:n,m:n?"bad":"acc",phase:n*.15});
      b.z=offset;
      const water={id:"water",...CYL,x:-190,y:-35,z:2,w:70,d:70,h:43,tone:"acc"};
      return {B:[a,water,b],L:[under(a,"물통"),above(b,text,{dy:-50})],
        W:[{p:[[-100,0,45],[30,0,45],[30,0,offset+65],[55,0,offset+65]],tone:"road",flow:go2(1.5,"acc")}]};
    },
    inlet=S=>101-9.81*S.suction-10,
    pressureHud=S=>[["증기압",vap(S)+" kPa",1]],
    atm=S=>[101,85,70][S.air],fix=S=>[7,3,7][S.remedy],
    margin=S=>limit(101,19.9,[2,2,.5][S.remedy])-fix(S);
  const cav=lesson("cavit","거품이 생기면","물이 뜨겁지 않아도 입구에서 끓는 까닭을 알아봐요.","캐비테이션 공동 현상 증기압 흡입 높이",{temp:0,suction:4,stage:0,loss:1,sound:0,remedy:0,air:0},[
    step("끓는 조건","압력이 낮아도 물이 끓어요",
      "냄비 뚜껑을 누르듯 주변 압력이 물을 눌러요. 이 압력이 물이 수증기로 변하려는 압력인 <b>증기압</b>까지 내려가면 끓을 수 있어요.",
      S=>answer(temp(S),`증기압은 약 ${vap(S)} kPa예요. 입구가 30 kPa라면 ${vap(S)>30?"거품이 생길 수 있어요.":"아직 끓지 않아요."}`),
      "여기서 압력은 진공을 0으로 잡은 절대압이에요. 온도가 높을수록 증기압이 커져요.",
      S=>{const a=bar("press",-120,120),b=bar("vap",120,vap(S)*4,"sun");return {B:[a,b],L:[above(a,"입구 압력"),above(b,"증기압")],V:[[120,0,210]]};},pressureHud),
    step("흡입구","물이 올라가며 압력이 낮아져요",
      "수면을 누르는 공기가 물을 관으로 밀어 올려요. 펌프가 높을수록 입구에 남는 압력이 작아요. 60°C 물로 비교해요.",
      S=>answer(slide(S,"수면 위 펌프 높이","suction",1,8,1," m"),`입구 압력은 101 − 9.81 × ${S.suction} − 10 ≈ ${inlet(S).toFixed(1)} kPa예요. ${inlet(S)<19.9?"증기압보다 낮아요.":"증기압보다 높아요."}`),
      "흐름이 빨라지고 마찰이 생겨 10 kPa가 더 줄어든다고 봤어요. 끓기 전의 예상값이에요.",
      S=>danger(S,inlet(S)<19.9?12:0,"흡입구",S.suction*17),()=>[["증기압","19.9 kPa",0]]),
    step("거품의 끝","작은 거품이 벽을 때려요",
      "입구에서 생긴 수증기 방울은 압력이 높은 곳에서 급히 쪼그라들어요. 이런 현상을 <b>캐비테이션</b>이라고 해요.",
      S=>answer(choose(S,"방울을 따라가요","stage",["입구","날개 사이","압력 회복"]),["낮은 압력에서 작은 방울이 생겨요.","낮은 압력이 이어지면 방울이 커져요.","물이 빈자리를 빠르게 메우며 충격을 줘요."][S.stage]),
      "벽 가까이에서 충격이 거듭되면 금속 표면에도 작은 구멍이 패여요.",
      S=>{const b=rotor(-115,{phase:S.stage}),r=[12,34,3][S.stage],a={id:"bubble",x:130-r,y:-5,z:85-r,w:2*r,d:10,h:2*r,...WHEEL,tone:"acc"};
        return {B:[b,a,bar("wall",220,175,"steel")],L:[under(b,"날개"),above(a,S.stage===2?"붕괴":"수증기")],
          W:S.stage===2?seq(7,i=>({p:[[130,0,85],[185,0,25+20*i]],tone:"bad"})):[]};},
      S=>[["압력",S.stage===2?"높음":"낮음",0]]),
    step("높이 한계","대기압으로 몇 m까지 될까요?",
      "20°C 물에서 대기압과 증기압 차이를 물기둥으로 바꿔요. 여기서 관 마찰 등으로 잃는 높이를 빼 보세요.",
      S=>answer(slide(S,"잃는 높이","loss",0,4,.5," m"),`(101 − 2.3) ÷ 9.81 − ${S.loss} = <b>${num1(limit(101,2.3,S.loss))} m</b>예요.`),
      "증기압에 닿는 이론 한계예요. 실제 펌프에는 날개 안에서 압력이 더 떨어질 만큼의 여유도 필요해요.",
      S=>danger(S,3,"이론 한계",limit(101,2.3,S.loss)*17),()=>[["물기둥 1 m","9.81 kPa",0]]),
    step("소리와 떨림","자갈 구르는 소리가 나요",
      "거품이 잇달아 무너지면 자갈이 튀는 듯한 소리가 날 수 있어요. 기록에 남은 떨림 모양을 비교해요.",
      S=>answer(choose(S,"떨림 기록","sound",["평소","충격이 섞일 때"]),S.sound?"들쭉날쭉 큰 봉우리가 섞였어요. 거품도 원인 후보예요.":"비슷한 크기의 작은 떨림이 이어져요."),
      "축이나 베어링 문제도 소리를 내요. 소리만으로 단정하지 않고 점검은 기계를 멈춘 뒤에 해요.",
      S=>{const b=rotor(-190,{bubbles:S.sound*10});return {B:[b,...chart(seq(12,j=>10+5*(j%2)+S.sound*[0,70,9,0,5,112,11,3,50,4,94,0][j]),{x:-55,sp:25,w:18,d:28,tone:()=>S.sound?"bad":"acc"})],L:[under(b,"펌프")],V:[[200,0,155]]};},S=>[["떨림 예시",S.sound?"불규칙":"규칙적",1]]),
    step("막는 법","입구 압력을 남겨 둬요",
      "60°C 물을 쓰는 설계에서 펌프가 수면보다 7 m 높고 관 손실이 2 m예요. 어느 부분을 바꾸면 여유가 생길까요?",
      S=>answer(choose(S,"설계","remedy",["처음","4 m 낮춤","관 손실 0.5 m"]),`이론 한계까지 <b>${num1(Math.abs(margin(S)))} m</b>${margin(S)<0?" 모자라요.":" 여유가 있어요."}`),
      "입구 관을 짧고 넓게 설계하면 마찰이 줄어요. 남은 여유가 펌프에 필요한 값보다 큰지도 봐요.",
      S=>danger(S,margin(S)<0?12:0,margin(S)<0?"부족":"여유",fix(S)*20),S=>[["펌프 높이",fix(S)+" m",0]]),
    step("산 위에서","산에서는 공기가 덜 눌러요",
      "높은 산에서는 대기압이 낮아요. 물 온도는 20°C, 관 손실은 1 m로 두고 공기가 밀어 올릴 수 있는 높이를 비교해요.",
      S=>answer(choose(S,"대기압 예시","air",["101 kPa","85 kPa","70 kPa"]),`(${atm(S)} − 2.3) ÷ 9.81 − 1 = <b>${num1(limit(atm(S),2.3,1))} m</b>예요.`),
      "같은 높이의 산에서도 날씨에 따라 대기압이 달라져요.",
      S=>{const g=danger(S,0,"한계 높이",limit(atm(S),2.3,1)*18);g.W.push({p:[[-155,0,125+atm(S)],[-155,0,120]],arrow:1,tone:"acc"});return g;},S=>[["대기압",atm(S)+" kPa",0]])
  ]);

  const speed=S=>S.rpm/100, duct=S=>[1,3,7][S.bend],
    volume=S=>Math.sqrt(200/(.005+.005*duct(S))),
    capacity=S=>[80,110,160][S.size],
    fanView=(rate,label,radial=false,n=3)=>{
      const a=rotor(-145,{radial,phase:rate,m:"teal"}),b=part("pad","vent",135,0,{w:124,d:100,h:9});
      const B=[a,b,...seq(6,i=>bar("fin"+i,85+i*20,95,"steel")).map(v=>({...v,w:8,d:90}))];
      return {B,L:[under(a,radial?"원심 팬":"축류 팬"),above({...b,h:95},label,{dy:-52})],
        W:seq(n,i=>({p:[[-70,0,35+i*20],[65,0,35+i*20]],tone:"acc",flow:go2(1.6/rate,"acc")}))};
    };
  const fan=lesson("fan","팬과 송풍기","바람의 양과 압력, 필요한 동력을 함께 살펴봐요.","축류 원심 풍량 풍압 팬 법칙 덕트 환기",{kind:0,area:2,rpm:100,bend:0,blades:5,size:0,slow:80},[
    step("날개 두 가지","바람은 어디로 나갈까요?",
      "선풍기처럼 회전축을 따라 바람을 보내면 <b>축류 팬</b>이에요. 가운데로 들어온 공기를 바깥으로 꺾어 보내면 <b>원심 팬</b>이에요.",
      S=>answer(choose(S,"날개","kind",["축류","원심"]),S.kind?"촘촘한 날개 바깥쪽의 통로가 바람을 모아 위로 보내요.":"넓고 기울어진 날개가 앞쪽으로 바람을 밀어요."),
      "공기를 밀어 보내는 기계를 송풍기라고 해요. 필요한 압력과 설치 공간에 맞춰 모양을 골라요.",
      S=>{const b=rotor(0,{radial:S.kind});return {B:[b],L:[under(b,S.kind?"원심":"축류")],W:[{p:S.kind?[[45,0,160],[45,0,275]]:[[0,42,75],[0,190,75]],arrow:1,flow:go2(1,"acc")}]};},
      S=>[["출구 방향",S.kind?"축과 직각":"축과 나란히",1]]),
    step("양과 압력","얼마나 많이, 얼마나 세게?",
      "한 시간에 보낸 공기 부피가 <b>풍량</b>이에요. 팬이 높여 준 압력은 <b>풍압</b>이에요. 평균 풍속 2 m/s에서 출구를 넓혀 봐요.",
      S=>answer(slide(S,"출구 넓이","area",1,5,1," dm²"),`${S.area/100} m² × 2 m/s × 3,600초 = <b>${72*S.area} m³/h</b>예요.`),
      "풍량만으로 풍압을 알 수 없어요. 같은 양이라도 좁고 긴 통로로 보내려면 더 큰 압력이 필요해요.",
      S=>fanView(1,"출구",false,S.area),S=>[["풍량",72*S.area+" m³/h",1]]),
    step("팬 법칙","두 배 빨리 돌리면 어떻게 될까요?",
      "같은 팬과 같은 통로에서 회전수에 따라 풍량은 한 번, 풍압은 두 번, 축 동력은 세 번 비율을 곱해요. <b>팬 법칙</b>이에요.",
      S=>{const r=speed(S);return answer(slide(S,"기준 대비 회전수","rpm",50,200,10,"%"),`풍량은 ${r}배, 풍압은 ${num1(r*r)}배, 동력은 <b>${Number((r**3).toFixed(3))}배</b>예요.`);},
      "공기 밀도와 효율이 같고 통로의 압력 손실이 풍량의 제곱에 비례한다고 봤어요.",
      S=>{const r=speed(S),B=[bar("q",-200,36*r),bar("head",0,36*r*r,"sun"),bar("power",200,36*r**3,"teal")];return {B,L:B.map((b,i)=>under(b,["풍량","풍압","축 동력"][i])),V:[[200,0,300]]};},
      S=>[["풍량",num(100*speed(S))+" m³/h",0],["풍압",num(100*speed(S)**2)+" Pa",0],["축 동력",num1(20*speed(S)**3)+" W",1]]),
    step("공기 통로","굽은 통로가 바람을 줄여요",
      "공기가 다니는 관을 <b>덕트</b>라고 해요. 저항이 커지면 팬이 낼 수 있는 압력과 손실이 같아지는 풍량이 줄어요.",
      S=>answer(choose(S,"덕트 저항","bend",["기준","3배","7배"]),`풍량은 <b>${num1(volume(S))} m³/h</b>예요. 팬이 올린 압력은 ${num(200-.005*volume(S)**2)} Pa예요.`),
      "예시 팬의 압력은 200 − 0.005 × 풍량², 기준 덕트 손실은 0.005 × 풍량²으로 잡았어요.",
      S=>fanView(volume(S)/100,"저항 "+duct(S)+"배",true,4-S.bend),S=>[["풍량",num1(volume(S))+" m³/h",1]]),
    step("바람 소리","날개가 지날 때마다 소리가 나요",
      "부채를 휘두르면 휙 소리가 나죠. 팬 날개가 한 자리를 지날 때마다 압력이 흔들려 일정한 음이 날 수 있어요.",
      S=>answer(slide(S,"날개 수","blades",3,9,1,"장"),`초당 20바퀴 × ${S.blades}장 = 초당 <b>${20*S.blades}번</b> 지나가요.`),
      "지나는 횟수는 음의 높이와 관련돼요. 소리의 크기는 공기 흐름과 팬의 떨림에도 달려 있어요.",
      S=>{const b=rotor(-160,{radial:false,count:S.blades});return {B:[b],L:[under(b,"초당 20바퀴")],W:[{p:seq(181,i=>[i*1.5-50,0,80+35*Math.sin(i*S.blades*Math.PI/90)]),tone:"acc"}]};},
      S=>[["주파수",20*S.blades+" Hz",1]]),
    step("팬 고르기","방에 필요한 풍량을 맞춰요",
      "부피 50 m³인 방에서 한 시간에 방 부피의 두 배를 내보내려 해요. 이 덕트에서 목표를 채우는 가장 작은 팬을 골라요.",
      S=>answer(choose(S,"덕트 연결 뒤 풍량","size",["80","110","160"]),`목표는 100 m³/h예요. ${["20 m³/h 부족해요.","맞아요! 10 m³/h 여유가 있어요.","충분하지만 더 작은 팬도 가능해요."][S.size]}`),
      "연결 전 최대 풍량과 실제 풍량은 달라요. 여기서 정한 목표는 계산용 예시예요.",
      S=>fanView(capacity(S)/100,capacity(S)+" m³/h",false,S.size+2),S=>[["시간당 방 부피",capacity(S)/50+"배",1]]),
    step("전기 아끼기","덜 필요할 때 천천히 돌려요",
      "기준 전력이 100 W인 팬을 10시간 써요. 필요한 풍량이 줄었을 때 회전수를 낮추면 얼마나 아낄까요?",
      S=>answer(slide(S,"회전수 비율","slow",50,100,5,"%"),`전기 사용량은 1,000 × ${S.slow/100}³ ≈ <b>${num(1000*(S.slow/100)**3)} Wh</b>예요.`),
      "모터와 속도 조절 장치의 효율도 같다고 봤어요. 필요한 환기량을 먼저 채워야 해요.",
      S=>{const a=bar("old",-120,190,"steel"),b=bar("power",120,190*(S.slow/100)**3,"teal");return {B:[a,b],L:[above(a,"기준"),above(b,"사용량")]};},
      S=>[["절약",num1(100*(1-(S.slow/100)**3))+"%",1]])
  ]);
  const ram=(id,x,rise,ratio=4,m="sun")=>{
    const size=56*Math.sqrt(ratio);
    return part("flow3Ram",id,x,0,{w:size,d:size,h:95+rise,m});
  };
  const press=(stroke,ratio,travel=stroke/ratio,m="sun")=>{
    const a=ram("small",-145,96-stroke,1,m),b=ram("big",145,travel,ratio,m);
    return {...pair(a,b,"누르는 쪽","밀리는 쪽",stroke?go2(1.8,m):null),V:[[-145,0,235],[145,0,245]]};
  };
  const area=S=>slide(S,"큰 피스톤 넓이","large",4,16,2," cm²"),
    force=S=>S.large*50,oil=S=>S.rate*(1-S.leak/100);
  const hyd=lesson("hydraulic","기름으로 힘 키우기","기름이 옮긴 압력으로 무거운 팔을 들어요.","파스칼 유압 실린더 피스톤 굴착기 누유 공기압",{push:100,large:8,stroke:12,rate:4,arm:1,leak:10,fluid:0},[
    step("압력 전달","한쪽을 누르면 양쪽에 전해져요",
      "물이 든 주머니를 누르면 사방이 팽팽해져요. 갇혀 있는 액체에 더한 압력이 고루 전해지는 게 <b>파스칼 원리</b>예요.",
      S=>answer(slide(S,"누르는 힘","push",50,200,25," N"),`2 cm²에 ${S.push} N을 가해요. 양쪽 압력이 각각 <b>${S.push/2} N/cm²</b>만큼 올라요.`),
      "기름의 압력으로 힘을 전달하는 방식을 유압이라고 해요. 양쪽이 멈춰서 균형을 이룬 순간이에요.",
      S=>{const g=press(0,4);g.W.push({p:[[-145,0,210+S.push*.5],[-145,0,195]],tone:"acc",arrow:1});return g;},
      S=>[["압력 증가",S.push*5+" kPa",1]]),
    step("힘 키우기","넓이가 몇 배인지 보세요",
      "기름을 누르는 판을 <b>피스톤</b>이라고 해요. 작은 판 2 cm²를 100 N으로 눌러요. 큰 판은 1 cm²마다 50 N씩 받아요.",
      S=>answer(area(S),`50 × ${S.large} = <b>${force(S)} N</b>이에요. 힘이 ${S.large/2}배로 커졌어요.`),
      "마찰과 높이 차를 뺀 계산이에요. N은 힘을 재는 단위인 뉴턴이에요.",
      S=>press(0,S.large/2),S=>[["입력","100 N",0],["출력",force(S)+" N",1]]),
    step("움직인 거리","힘을 얻은 만큼 덜 올라가요",
      "작은 판이 밀어낸 기름 부피만큼 큰 판 아래가 차요. 앞에서 고른 넓이로 큰 판이 얼마나 오를지 계산해요.",
      S=>answer(slide(S,"작은 판 이동","stroke",0,24,2," cm"),`기름 ${2*S.stroke} cm³ ÷ ${S.large} cm² = <b>${num1(2*S.stroke/S.large)} cm</b> 올라요.`),
      "힘과 이동 거리를 곱한 값이 일이에요. 손실이 없다면 양쪽에서 한 일은 같아요.",
      S=>press(4*S.stroke,S.large/2),S=>[["넓이 비",S.large/2+"배",0],["한 일",S.stroke+" J",1]]),
    step("실린더","기름을 보내면 막대가 나와요",
      "펌프가 보낸 기름이 원통 안의 판을 밀어요. 이렇게 곧게 움직이는 장치가 <b>실린더</b>예요. 판의 넓이는 20 cm²예요.",
      S=>answer(slide(S,"펌프 유량","rate",1,8,1," L/min"),`1초에 ${num1(S.rate*1000/60)} cm³가 들어가요. 막대 속도는 <b>${num1(S.rate*1000/1200)} cm/s</b>예요.`),
      "기름이 들어가는 반대쪽에는 빠져나갈 길이 있어요. 여기서는 1초 뒤 모습을 그렸어요.",
      S=>pair(rotor(-135),ram("big",145,16*S.rate),"유압 펌프","1초 뒤",go2(3/Math.sqrt(S.rate))),S=>[["유량",S.rate+" L/min",1]]),
    step("굴착기 팔","축에서 멀리 밀면 유리해요",
      "문을 경첩에서 먼 곳에서 밀면 잘 열리죠. 굴착기 팔도 축에서 힘이 작용하는 선까지의 수직 거리가 중요해요.",
      S=>answer(choose(S,"수직 거리","arm",["0.5 m","1 m","1.5 m"]),`실린더가 2 kN으로 밀면 돌리는 힘은 2 × ${(S.arm+1)/2} = <b>${S.arm+1} kN·m</b>예요.`),
      "실제 팔은 각도가 바뀌면서 수직 거리도 달라져요. 여기서는 팔을 수평으로 놓고 비교해요.",
      S=>{const x=-170+(S.arm+1)*90,a=ram("big",x,32,1),b=rod("boom",[-170,140],[210,140],{width:24,y:-14,t:28,tone:"sun"});
        return {B:[a,b,bar("post",-170,142,"navy"),{id:"pin",x:-190,y:32,z:120,w:40,h:40,d:10,...WHEEL,tone:"acc"},
          rod("tip",[205,140],[245,65],{width:24,tone:"sun"}),prism("scoop",[[195,65],[260,75],[253,25],[225,28]],{t:45})],L:[under(a,"실린더"),above({...b,x:-180,w:20},"회전축",{dy:-42})]};},
      S=>[["돌리는 힘",S.arm+1+" kN·m",1]]),
    step("기름이 새면","보낸 양이 다 도착하지 않아요",
      "펌프가 보낸 기름 일부가 틈으로 돌아가면 판을 미는 양이 줄어요. 앞의 실린더에 닿는 양을 구해요.",
      S=>answer(slide(S,"새는 비율","leak",0,50,5,"%"),`${S.rate} × ${(100-S.leak)/100} = <b>${Number(oil(S).toFixed(2))} L/min</b>이 도착해요. 속도는 처음의 ${100-S.leak}%예요.`),
      "기름이 안에서 새면 겉으로 드러나지 않을 수도 있어요. 점검은 기계를 멈춘 뒤에 해요.",
      S=>{const g=pair(rotor(-180),ram("big",175,16*oil(S)),"펌프","1초 뒤",go2(3/Math.sqrt(oil(S))));
        if(S.leak){g.B.push(part("bucket","return",0,155));g.W.push({p:[[0,0,25],[0,100,25]],flow:go2(3-S.leak/25)});}return g;},
      S=>[["빠진 양",Number((S.rate-oil(S)).toFixed(2))+" L/min",1]]),
    step("공기와 기름","눌린 만큼 바로 움직일까요?",
      "주사기에 공기가 들면 누를 때 푹신해요. <b>공기압</b>은 이렇게 잘 눌리는 공기로 힘을 전해요. 같은 양을 밀어 봐요.",
      S=>answer(choose(S,"채운 것","fluid",["기름","공기"]),S.fluid?"공기가 줄어든 부피만큼 반대쪽 판이 덜 올라요.":"기름은 거의 줄지 않아 밀어낸 부피가 그대로 전달돼요."),
      "그림은 압축 차이를 크게 그린 예시예요. 공기압은 탄력이 있고 유압은 큰 힘을 내는 데 자주 쓰여요.",
      S=>press(90,2,S.fluid?12:45,S.fluid?"teal":"sun"),S=>[["압축",S.fluid?"잘 돼요":"아주 작아요",1]])
  ]);
  hyd.steps[6].legend=EX;
  cav.steps[4].legend=EX;
  return [curve,cav,fan,hyd];
})();
