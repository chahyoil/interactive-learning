"use strict";
const {SAIL,CANAL,BALLOON,CAPSULE}=(()=>{
  const rad=a=>a*Math.PI/180, g=9.81;
  const group=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
  const path=(d,c)=>`<path d="${d}" style="fill:${c}"/>`;
  const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" style="fill:${c}"/>`;
  SIZE.vehicle4Boat=[200,80,185];
  ART.vehicle4Boat=(w,d,h,o)=>{
    const k=w/200;
    let s=path("M-105 -26 L-56 -43 108 16 53 38Z","#fff3da")
      +path("M-105 -26 L53 38 108 16 79 49 48 61 -91 5Z","#314e72")
      +path("M-103 -19 L53 45 103 22 98 29 51 51 -100 -12Z","#ffbd49");
    if(o.sail){
      const end=-95*Math.cos(rad(o.angle))+40*Math.sin(rad(o.angle));
      s+=path("M-5 12V-130H0V12Z","#50657a")+path("M4 -111 Q65 -46 77 10 L5 -7Z","#ffb740")
        +path(`M-6 -125 Q${end*.8-20} -84 ${end} ${-35+o.angle*.35} L-6 -3Z`,"#fff")
        +path("M-4 -130 l-34 5 34 10Z","#ef6754");
      if(o.fin)s+=path("M-33 29L21 51 2 105 -24 94Z","#458ca6");
      if(o.arm!=null)s+=group(-33-o.arm*32,-28,oval(0,-12,10,10,"#ffe0af")+path("M-10 16V3Q0 -9 10 3V23Z","#ed6949"));
    }else{
      s+=cube(-62,0,2,36,32,35,MAT.white)+onF(-58,22,28,10,32,"#386285");
      s+=seq(o.load||0,i=>cube(7+i%3*24,4,4+Math.floor(i/3)*20,23,26,19,i%2?MAT.teal:MAT.sun)).join("");
      if(o.depth){ const y=31-o.depth*5; s+=`<path class="n" d="M-108 ${y-43}L65 ${y+27}L113 ${y+7}L113 72H-108Z" style="fill:#42bce877"/>`+path(`M-108 ${y-43}L65 ${y+27}L113 ${y+7}`,"none"); } if(o.spin)s+=`<g transform="translate(-101 10) rotate(${o.spin})">`+seq(3,i=>`<g transform="rotate(${120*i})">${oval(0,-14,7,16,"#e09933")}</g>`).join("")+"</g>";
    }
    return group(...P(w/2,d/2,o.sail?h-130*k:h*.55),`<g transform="scale(${k}) rotate(${o.lean||0})">${s}</g>`);
  };
  SIZE.vehicle4Air=[142,142,236];
  ART.vehicle4Air=(w,d,h,o)=>{
    const c=o.gas?"#7563c4":"#ed6947", shell="M-18 -64C-25 -95 -82 -117 -79 -167C-76 -259 76 -259 79 -167C82 -117 25 -95 18 -64Z";
    return group(...P(w/2,d/2,0),`<g transform="scale(${h/236})">`+path(shell,c)
      +path("M-12 -64C-22 -114 -53 -117 -49 -177C-41 -251 41 -251 49 -177C53 -117 22 -114 12 -64Z","#ffda72")
      +path("M-5 -64Q-38 -231 0 -235Q38 -231 5 -64Z",c)
      +path("M-18 -64H18L15 -56H-15Z","#394d69")
      +path("M-15 -56L-12 -23H12L15 -56L13 -56L10 -26H-10L-13 -56Z","#374355")
      +(o.burn?path("M-6 -38Q-10 -49 0 -61Q12 -41 4 -38Z","#ffa019"):"")
      +cube(-10,-10,0,20,20,20,MAT.card)+cube(-11,-11,18,22,22,4,MAT.navy)+"</g>");
  };
  SIZE.vehicle4Pod=[140,110,106];
  ART.vehicle4Pod=(w,d,h,o)=>{
    const r=o.canopy||0;
    return group(...P(w/2,d/2,0),(r?seq(5,i=>path(`M0 -89L${r*(i-2)/2} -216`,"none")).join("")
      +group(0,-216,`<g transform="scale(${r/100})">`+path("M-100 0C-98 -115 98 -115 100 0Q75 -18 50 0Q25 -18 0 0Q-25 -18 -50 0Q-75 -18 -100 0Z","#f06947")+path("M-50 0Q-42 -86 0 -86Q-23 -75 0 0Q-25 -18 -50 0ZM50 0Q42 -86 0 -86Q23 -75 0 0Q25 -18 50 0Z","#fff")+"</g>"):"")
      +(o.heat?path("M-88 -87Q-78 22 0 18Q78 22 88 -87Q68 -5 0 -6Q-68 -5 -88 -87Z","#ff9932"):"")
      +path("M-66 -25L-30 -91Q0 -108 30 -91L66 -25Q0 10 -66 -25Z","#edf4fa")
      +path("M30 -91L66 -25L29 -14L14 -87Z","#b0c4d7")
      +oval(0,-91,30,10,"#465978")+oval(-10,-55,18,17,"#384b62")+oval(-10,-55,12,11,"#79cdeb")
      +path("M-66 -25Q0 4 66 -25L60 -12Q0 16 -60 -12Z",o.heat?"#ed5435":"#34415a"));
  };

  const box=(id,x,y,z,w,d,h,tone="acc")=>({id,x:x-w/2,y:y-d/2,z,w,d,h,tone});
  const boat=(x,z,o={})=>({...part("vehicle4Boat","boat",x,0,{h:95,...o}),z});
  const water=(h=12)=>box("sea",0,0,0,430,160,h);
  const arrow=(a,b,tone="sun")=>({p:[a,b],tone,arrow:1,over:1,flow:go2(1.5,tone)});
  const slide=(S,k,l,a,b,t,u)=>range(l,k,S[k],a,b,t,S[k]+u,a+u,b+u);
  const pick=(S,k,l,...opts)=>picks(l,k,opts,S[k]);
  const step=(n,h,b,controls,answer,scene,r,hud)=>({
    n,h,b:"<p>"+b+"</p>",k:controls?"직접 해보기":"개념",legend:SIM,r,scene,
    c:controls?S=>ctl(controls(S))+"<p>"+answer(S)+"</p>":undefined,
    hud:hud||((S)=>[[n,scene(S).L[0].text,1]])
  });
  const lesson=(id,title,sub,key,init,steps,acts={})=>({id,title,sub,key,legend:SIM,
    init:()=>({step:0,...init}),enter:()=>{},acts,steps,
    goals:steps.map((s,i)=>[s.h,i]),hud:S=>steps[S.step].hud(S)});
  const rho=S=>[1000,1025][S.salt], draft=S=>(4000+S.cargo)*1000/(2000*rho(S));
  more(KEEP["ship"],{init:{cargo:6000,salt:1,rpm:2},goals:[["물에 따라 달라지는 흘수",0],["프로펠러의 힘",1]],steps:[
    step("흘수","강에 들어서면 더 잠겨요","배 밑바닥에서 수면까지가 <b>흘수</b>예요. 바닥이 2,000m²인 상자 배에 짐을 실어 보세요.",
      S=>slide(S,"cargo","짐",0,14000,1000,"톤")+pick(S,"salt","물","민물","바닷물"),
      S=>`물 1m³가 ${rho(S)}kg이에요. 배와 짐 ${num(4000+S.cargo)}톤을 받치려면 물 <b>${num(draft(S)*2000)}m³</b>를 밀어내요.`,
      S=>{const t=draft(S), b=boat(0,92-t*5,{depth:t,load:Math.ceil(S.cargo/1600)});
        return {B:[water(90),b],L:[above(b,"흘수 "+t.toFixed(2)+"m",{dy:-55})],V:[[0,0,220]]};},
      "밀도는 질량 ÷ 부피예요. 밀도가 낮을수록 더 잠겨요."),
    step("프로펠러","물을 뒤로 보내면 배는 앞으로","선풍기처럼 꼬인 <b>프로펠러</b> 날이 물을 뒤로 밀어요. 물은 그만큼 배를 앞으로 밀어 줘요.",
      S=>slide(S,"rpm","초당 회전 수",0,6,1,"바퀴"),
      S=>S.rpm?`1분에 ${60*S.rpm}바퀴 돌아요. 노란 화살표는 물이 나가는 쪽이에요.`:"회전을 멈추면 추진력이 사라져도 배는 잠시 더 가요.",
      S=>{const b=boat(15,29,{spin:12+S.rpm*23});return {B:[water(),b],L:[above(b,S.rpm?"앞으로 밀어요":"추진력 없음")],
        W:S.rpm?[arrow([-100,0,45],[-130-20*S.rpm,0,45]),arrow([115,0,56],[150+12*S.rpm,0,56],"acc")]:[]};},
      "기차 바퀴가 레일을 뒤로 밀 때도 비슷해요. 철도 이야기는 rail에서 이어져요.")
  ]});

  const moment=S=>600*S.reach, balance=S=>540-moment(S);
  function sailView(label,angle,W,extra={}){
    const b=boat(0,extra.fin?62:12,{h:188,sail:true,angle,...extra});
    return {B:[water(),b],L:[above(b,label,{dy:-45})],W,V:[[0,0,270],[0,0,-70]]};
  }
  const forward=()=>arrow([85,0,65],[220,0,65],"acc");
  const cross=()=>arrow([0,-180,112],[0,-55,112]);
  const SAIL=lesson("sail","돛단배","옆에서 불어오는 바람으로 어떻게 앞으로 갈까요?","돛 양력 용골 맞바람 모멘트",
    {spread:1,fin:1,angle:55,tack:1,reach:.5,fast:8},[
    step("뒷바람","돛을 활짝 펴 볼까요?","등에 큰 천을 펼친 것처럼 <b>돛</b>이 뒤에서 불어오는 바람을 받아요. 바람에 보이는 넓이를 바꿔 보세요.",
      S=>pick(S,"spread","돛","배와 나란히","가로로 활짝"),S=>S.spread?"바람을 넓게 받아 앞으로 밀려요.":"돛의 좁은 옆면만 보여서 바람을 거의 못 받아요.",
      S=>sailView(S.spread?"넓게 받아요":"바람이 스쳐요",S.spread?90:0,[arrow([-225,0,124],[-110,0,124]),...(S.spread?[forward()]:[])])),
    step("옆바람","세워 놓은 날개를 떠올려요","옆바람이 굽은 돛을 지나며 방향을 바꿔요. 바람을 가로지르는 힘인 <b>양력</b>이 생겨요. 그 힘의 일부가 배를 앞으로 끌어요.",
      null,null,()=>sailView("파란 화살표로 전진",32,[cross(),forward(),arrow([0,40,54],[0,155,54],"bad")]),
      "빨간 화살표는 옆으로 미는 힘이에요. 날개와 양력은 flight와 machine에서 더 살펴봐요."),
    step("물속 날개","옆으로 미끄러지는 걸 줄여요","물에서 손바닥을 옆으로 밀면 물이 버텨요. 배 밑에 세로로 단 <b>지느러미</b>도 물의 힘을 받아요.",
      S=>pick(S,"fin","지느러미","올리기","내리기"),S=>S.fin?"옆으로 조금 밀리면 물이 반대로 밀어 줘요.":"옆으로 버티는 면이 작아져 더 많이 떠밀려요.",
      S=>sailView(S.fin?"물의 힘":"옆으로 밀려요",30,[cross(),S.fin?arrow([0,155,12],[0,30,12],"acc"):arrow([0,30,45],[0,160,45],"bad")],{fin:S.fin})),
    step("돛 각도","돛이 펄럭이지 않게 맞춰요","배에서 느끼는 바람이 옆에서 와요. 돛을 배와 나란히 두면 0도예요. 줄을 풀어 돛을 벌려 봐요.",
      S=>slide(S,"angle","돛을 벌린 각도",0,90,5,"도"),
      S=>S.angle>75?"바람과 나란해져 돛이 펄럭이기 쉬워요.":S.angle<35?"너무 당겼어요. 돛 뒤에서 공기가 떨어져 나가요.":"돛을 따라 공기가 흐르면서 앞으로 끄는 힘을 얻어요.",
      S=>sailView(S.angle+"도",S.angle,[cross(),...(S.angle>=35&&S.angle<=75?[forward()]:[])]),
      "구간은 연습용이에요. 알맞은 각도는 돛 모양과 배에서 느끼는 바람에 따라 달라져요."),
    step("지그재그","맞바람 쪽에도 갈 수 있어요","바람이 오는 쪽으로 곧장 가기는 어려워요. 양쪽으로 번갈아 비스듬히 가는 걸 <b>태킹</b>이라고 해요.",
      S=>pick(S,"tack","뱃머리","정면","첫 사선","방향 전환"),
      S=>["돛이 펄럭여 앞으로 끌지 못해요.","목표에서 옆으로 벗어나도 바람이 오는 쪽으로 나아가요.","반대 사선으로 가면 옆으로 벗어난 만큼 돌아와요."][S.tack],
      S=>{const a=[-165,0,48],b=[0,-165,48],c=[165,0,48],v=[a,b,c][S.tack],p={...boat(v[0],10,{w:110,h:108,sail:true,angle:15,lean:[0,-29,30][S.tack]}),y:v[1]-40};
        return {B:[water(),p],L:[above(p,["맞바람","첫 구간","둘째 구간"][S.tack])],W:[arrow([200,0,162],[-140,0,162]),...[arrow(a,b,"acc"),arrow(b,c,"acc")].slice(0,S.tack)]};}),
    step("몸 기울이기","몸을 어디까지 내밀까요?","시소처럼 <b>힘 × 수직 거리</b>가 돌리는 효과예요. 돛에는 높이 3m에서 옆으로 180N이 작용해요.",
      S=>slide(S,"reach","몸무게 600N인 사람의 거리",0,1.5,.1,"m"),
      S=>`바람은 540N·m, 사람은 ${num(moment(S))}N·m예요. ${Math.abs(balance(S))<1?"두 효과가 맞섰어요.":balance(S)>0?"바람 쪽 효과가 커요.":"사람 쪽 효과가 커요."}`,
      S=>sailView("차이 "+num(Math.abs(balance(S)))+"N·m",35,[cross()],{lean:balance(S)/24,arm:S.reach}),
      "배 자체가 바로 서려는 효과는 뺐어요. 그림은 기우는 방향을 강조했어요."),
    step("바람과 경주","바람보다 빨리 갈 수 있나요?","달리면 앞에서도 바람을 느끼죠. 옆바람과 이 바람이 합쳐진 <b>겉보기 바람</b>으로 돛을 계속 당길 수 있어요.",
      S=>slide(S,"fast","배의 빠르기",0,16,1,"m/s"),
      S=>`옆바람이 초속 8m라면 배에서 느끼는 바람은 초속 <b>${Math.hypot(8,S.fast).toFixed(1)}m</b>예요.`,
      S=>sailView("겉보기 바람",20,[arrow([S.fast*11,-132,130],[0,0,130]),...(S.fast?[forward()]:[])]),
      "물의 저항이 작은 경주용 배는 옆바람보다 빨리 달리기도 해요. 여기서는 배의 속도를 정해 놓고 바람만 구했어요.")
  ]);

  function lock(level,label,low=false,high=false){
    const z=32+level*20;
    const gate=(id,x,open)=>box(id,x,open?-146:0,0,14,138,140,open?"sun":"dark");
    return {B:[box("low",-180,0,0,140,136,32),box("pool",0,0,0,220,136,z),
      box("upper",180,0,0,140,136,132),gate("in",-110,low),gate("out",110,high),
      boat(high?152:0,z+5,{w:122,h:65})],L:[{id:"level",x:0,y:0,z:245,dy:-12,text:label}],V:[[0,0,270]]};
  }
  function wheel(S){
    const a=rad(S.turn),dx=150*Math.cos(a),dz=150*Math.sin(a);
    const B=[rod("beam",[-dx,195-dz],[dx,195+dz],{width:32,y:-20,t:34,tone:"dark"}),
      {...box("axle",0,0,175,40,56,40,"sun"),...WHEEL}];
    for(const i of [-1,1]){
      const z=195+i*dz;
      B.push(box("tank"+i,i*dx,0,z,144,74,28),box("lip"+i,i*dx,39,z-5,148,6,23,"dark"));
      if(i===1&&S.tons) B.push(boat(i*dx,z+26,{w:90,h:48,load:S.tons/10}));
    }
    return {B,L:[{id:"wheel",x:0,y:0,z:430,dy:-10,text:S.step===5?S.turn+"도":"양쪽 200톤"}],V:[[-200,0,0],[200,0,430]]};
  }
  const CANAL=lesson("canal-lock","배가 오르는 물 계단","물 위에 뜬 채 언덕을 넘어요.","갑문 운하 파나마 팔커크 휠 부력",
    {level:2,rate:10,phase:0,msg:"배가 들어왔어요.",stairs:1,turn:-90,tons:20},[
    step("두 물길","물로 만든 엘리베이터예요","물길 사이에 턱이 있으면 배가 바로 오를 수 없어요. 문 두 개 사이에 물을 가두고 높이를 바꾸는 시설이 <b>갑문</b>이에요.",
      null,null,()=>lock(0,"높이 차 5m",true),"아래 물길에서 들어와 물과 함께 올라가요. 내려갈 때는 반대로 해요."),
    step("물 채우기","배 밑에 물이 얼마나 더 필요할까요?","두 문을 닫고 위쪽 물길에서 물을 받아요. 길이 50m, 폭 10m인 방의 수면을 올려 보세요.",
      S=>slide(S,"level","수면을 올린 높이",0,5,.5,"m"),
      S=>`바닥 넓이 500m² × ${S.level}m = <b>${num(500*S.level)}m³</b>예요. 배도 ${S.level}m 올라요.`,
      S=>lock(S.level,num(500*S.level)+"m³"),"배가 떠 있는 동안 밀어낸 물의 양은 같아서 따로 빼지 않아요."),
    step("채우는 시간","물길을 넓히면 빨라져요","5m 올리는 데 필요한 물은 2,500m³예요. 초마다 들어오는 물의 양인 <b>유량</b>을 바꿔 보세요. 그림은 1분 뒤예요.",
      S=>slide(S,"rate","유량",5,40,5,"m³/s"),S=>`2,500 ÷ ${S.rate} = <b>${num1(2500/S.rate)}초</b>가 걸려요.`,
      S=>lock(60*S.rate/500,"1분 뒤 "+(60*S.rate/500).toFixed(1)+"m"),"유량이 일정하다고 봤어요. 실제로는 수위 차가 줄면서 물살이 약해져요."),
    step("문 열기","위쪽으로 배를 보내세요","문 양쪽 수면이 다르면 물이 세게 밀어요. 이 모형은 <b>수위가 같아야</b> 문이 열려요.",
      ()=>act("closeLow","아래 닫기")+act("fill","채우기")+act("openHigh","위 열기")+act("again","다시",1),
      S=>S.msg,S=>lock(S.phase>=2?5:0,["아래 열림","두 문 닫힘","높이가 같아요","배가 나가요"][S.phase],!S.phase,S.phase===3)),
    step("파나마","여러 계단을 이어 호수까지","파나마 운하에서는 바다에서 높은 호수로 올라간 뒤 반대편 바다로 내려가요. 여기서는 높이 15m를 세 번에 나눠 올라요.",
      S=>slide(S,"stairs","오른 계단",0,3,1,"개"),S=>`한 번에 5m씩 올라 지금은 출발점보다 ${5*S.stairs}m 높아요.`,
      S=>({B:[...seq(4,i=>box("st"+i,-195+130*i,0,0,128,96,25+55*i)),boat(-195+130*S.stairs,29+55*S.stairs,{w:95,h:49})],
        L:[{id:"st",x:0,y:0,z:275,dy:-10,text:5*S.stairs+"m 상승"}]}),"계단 높이는 예시예요. 실제 운하에서는 호수의 물이 갑문으로 흘러 들어가요."),
    step("물레바퀴","물통째로 배를 들어요","스코틀랜드의 <b>팔커크 휠</b>은 큰 관람차 같아요. 양쪽 물통이 수평을 지키면서 한쪽은 올라가고 다른 쪽은 내려와요.",
      S=>slide(S,"turn","아래에서 위로 도는 각도",-90,90,15,"도"),S=>S.turn===90?"배가 위쪽에 도착했어요.":"각도를 -90도에서 90도까지 늘려 배를 올려 보세요.",wheel,
      "기어가 물통이 기울지 않게 해 줘요. 두 물통의 무게가 비슷해 주로 마찰 등을 이겨 내면 돼요."),
    step("같은 무게","배가 들어와도 무게가 같아요","물이 가득 찬 욕조에 들어가면 물이 넘치죠. 수위를 맞춘 물통에서 배가 밀어낸 물의 무게를 세어 봐요.",
      S=>slide(S,"tons","배의 질량",0,60,10,"톤"),S=>`배 ${S.tons}톤 + 남은 물 ${200-S.tons}톤 = <b>200톤</b>이에요. 반대편은 물만 200톤이에요.`,
      S=>wheel({...S,turn:0}),"물통 자체의 무게는 양쪽이 같아 뺐어요. 배가 바닥에 닿지 않고 떠 있어야 해요.")
  ],{
    closeLow:S=>{if(!S.phase)S.phase=1; S.msg="아래 문은 닫혀 있어요.";},
    fill:S=>{if(S.phase===1)S.phase=2; S.msg=S.phase?"위 물길과 높이가 같아요.":"아래 문부터 닫아야 물을 가둘 수 있어요.";},
    openHigh:S=>{if(S.phase===2)S.phase=3; S.msg=S.phase===3?"성공! 위 물길로 나가요.":"위 물길보다 낮아요. 두 문을 닫고 물을 채워요.";},
    again:S=>{S.phase=0; S.msg="배가 들어왔어요.";}
  });

  const air=t=>1.2*293.15/(273.15+t), lift=(t,v)=>(1.2-air(t))*v;
  function sky(label,height,opts={},W=[],x=0){
    const b={...part("vehicle4Air","air",x,0,opts),z:height+8};
    return {B:[part("pad","ground",0,0,{w:305,d:126,h:8,m:"green"}),b],
      L:[above(b,label,{dy:-35})],W,V:[[0,0,450],[0,0,0]]};
  }
  const winds=[-5,2,7], thin=[1,.9,.82,.74];
  const BALLOON=lesson("balloon","열기구","커다란 주머니 안에 공기를 데우면 누가 밀어 올릴까요?","온도 밀도 부력 헬륨 버너",
    {temp:80,vol:2000,heat:90,layer:1,gas:0,alt:1,land:0},[
    step("더운 공기","같은 부피에 덜 들어가요","사람들이 간격을 벌리면 방에 더 적게 들어가죠. 압력이 같을 때 공기를 데우면 분자 사이가 벌어져 <b>밀도</b>가 작아져요.",
      S=>slide(S,"temp","안쪽 온도",20,120,5,"℃"),
      S=>`밖은 20℃예요. 같은 1m³에 밖은 1.20kg, 안은 <b>${air(S.temp).toFixed(2)}kg</b>이 들어 있어요.`,
      S=>sky(air(S.temp).toFixed(2)+"kg/m³",0,{burn:S.temp>20},S.temp>20?[arrow([25,0,55],[45+S.temp,0,10])]:[]),
      "아래가 열려 공기가 빠져나가요. 밀도는 절대온도(섭씨 온도 + 273.15)에 반비례해요."),
    step("뜨는 힘","밀어낸 공기도 무게가 있어요","바깥 공기가 미는 <b>부력</b>에서 안쪽 공기 무게를 빼면 천과 바구니, 사람을 들 여유가 남아요. 안은 100℃예요.",
      S=>slide(S,"vol","주머니 부피",1000,4000,250,"m³"),
      S=>`부력은 ${num(1.2*S.vol*g)}N이에요. 안쪽 공기 ${num(air(100)*S.vol)}kg을 빼면 약 <b>${num(lift(100,S.vol))}kg</b>을 들어요.`,
      S=>sky(num(lift(100,S.vol))+"kg 여유",60,{h:Math.round(200*Math.cbrt(S.vol/2000))},[arrow([-122,0,60],[-122,0,80+S.vol/20])])),
    step("불 조절","버너를 켜면 바로 오를까요?","부피 2,000m³인 열기구에 천과 사람 등 450kg을 매달았어요. <b>버너</b>로 데우거나 식혀 보세요.",
      S=>slide(S,"heat","안쪽 온도",60,120,5,"℃"),
      S=>`약 ${num(lift(S.heat,2000))}kg을 들 수 있어요. ${lift(S.heat,2000)>450?"450kg을 넘어서 위로 힘이 남아요.":"450kg에 못 미쳐 아래로 힘이 남아요."}`,
      S=>sky(lift(S.heat,2000)>450?"위로":"아래로",10+(S.heat-60)*2.6,{burn:S.heat>=90}),
      "그림은 힘의 방향에 맞춰 높이를 바꾼 예예요. 실제 높이는 그동안 얼마나 빠르게 움직였는지도 중요해요."),
    step("바람 고르기","높이를 바꿔 방향을 골라요","열기구는 강물에 뜬 나뭇잎처럼 바람을 따라가요. 높이마다 다른 바람이 불 때 동쪽으로 가는 층을 골라 보세요.",
      S=>pick(S,"layer","높이","낮게","중간","높게"),
      S=>`1분 동안 ${S.layer?"동":"서"}쪽으로 ${60*Math.abs(winds[S.layer])}m 흘러가요.`,
      S=>sky((S.layer?"동":"서")+"쪽 "+Math.abs(winds[S.layer])+"m/s",20+70*S.layer,{},[arrow([0,0,50+70*S.layer],[winds[S.layer]*26,0,50+70*S.layer])],winds[S.layer]*12),
      "바람은 예시예요. 가려는 방향으로 부는 층이 없으면 그쪽으로 가기 어려워요."),
    step("헬륨","데우지 않아도 가벼워요","<b>헬륨</b> 원자는 공기 속 질소 분자보다 가벼워요. 같은 1m³에 담아 풍선 껍질을 빼고 비교해 봐요.",
      S=>pick(S,"gas","풍선 속","100℃ 공기","20℃ 헬륨"),
      S=>`밖의 1.20kg에서 안의 ${(S.gas?.166:air(100)).toFixed(3)}kg을 빼면 약 ${num(1000*(1.2-(S.gas?.166:air(100))))}g을 들어요.`,
      S=>sky(S.gas?"헬륨":"더운 공기",S.gas?155:44,{gas:S.gas,burn:!S.gas,h:175})),
    step("높은 하늘","높이 올라가면 덜 밀어 줘요","높은 산에서는 공기가 엷어요. 같은 부피라도 밀어낸 공기의 무게가 줄어들어요. 2,000m³가 받는 부력만 살펴봐요.",
      S=>slide(S,"alt","높이",0,3,1,"km"),S=>`바깥 밀도가 1m³당 ${(1.2*thin[S.alt]).toFixed(3)}kg이면 부력은 약 <b>${num(2400*g*thin[S.alt])}N</b>이에요.`,
      S=>sky("지상의 "+num(100*thin[S.alt])+"%",S.alt*50,{},[arrow([-125,0,80],[-125,0,80+170*thin[S.alt]])]),
      "높이에 따른 밀도는 어림값이에요. 안쪽 공기도 엷어져요. 실제로 들 수 있는 양은 두 밀도의 차로 정해져요."),
    step("착륙","바람을 보며 내려앉아요","조종사는 바람을 따라갈 길에서 넓고 장애물이 없는 곳을 찾아요. 내려오는 동안에도 바람에 밀려요.",
      S=>pick(S,"land","순서","자리 고르기","내려가기","착지 뒤"),
      S=>["지상 바람과 착륙할 자리를 살펴요.","공기를 식히고 버너로 내려오는 빠르기를 조절해요.","땅에 닿으면 위쪽 덮개를 열어 더운 공기를 빼요."][S.land],
      S=>sky(["접근","하강","공기 빼기"][S.land],[155,65,0][S.land],{h:S.land===2?110:236},[],(S.land-1)*82))
  ]);

  const spin=S=>2*Math.PI*6371000*Math.cos(rad(S.lat))/86164;
  const reserve=S=>20*Math.expm1(S.brake/3000);
  more(KEEP["rocket"],{init:{lat:30,hour:0,brake:600},goals:[["발사 위치와 시각",0],["돌아올 연료",1]],steps:[
    step("발사 창","어디서 언제 출발할까요?","적도에서 땅이 가장 빨리 움직여요. 동쪽으로 쏠 때 얻는 속도와 목표 궤도면을 지나는 때를 살펴봐요.",
      S=>slide(S,"lat","북위",0,60,5,"도")+pick(S,"hour","목표면 통과 기준","1시간 전","통과할 때","1시간 뒤"),
      S=>`동쪽으로 초속 ${num(spin(S))}m를 얻어요. ${["아직 목표면에 못 왔어요.","발사장이 목표면에 왔어요.","이미 목표면을 지났어요."][S.hour]}`,
      S=>{const a=rad(S.lat), x=(S.hour-1)*45,z=140+125*Math.sin(a);
        return {B:[{...box("world",0,0,15,250,32,250),...WHEEL},{...box("site",x,33,z-9,18,18,18,"sun"),...CYL}],
          W:[{p:[[0,46,10],[0,46,275]],tone:"solid",over:1},arrow([x,54,z],[x+spin(S)*.32,54,z])],
          L:[{id:"east",x:0,y:0,z:300,dy:-22,text:"동쪽 "+num(spin(S))+"m/s"}]};},
      "점은 발사장, 선은 목표면이에요. 궤도는 sat에서 이어요."),
    step("돌아올 연료","1단이 다시 내려앉으려면","빈 1단은 20톤이고 가스를 초속 3,000m로 뿜어요. 거꾸로 분사해 속도를 줄일 때 필요한 연료를 <b>로켓 식</b>으로 거슬러 구해요.",
      S=>slide(S,"brake","줄일 속도",100,1200,50,"m/s"),
      S=>`분사 전 질량은 20 × e<sup>${S.brake}/3000</sup>톤이에요. 연료를 <b>${reserve(S).toFixed(2)}톤</b> 남겨야 해요.`,
      S=>({B:[box("landing",0,0,0,180,130,12,"dark"),{...box("stage",0,0,76,62,62,165,""),...CYL},
        {...box("tank",0,0,76,64,64,15*reserve(S),"acc"),...CYL},
        prism("flame",[[-14,76],[14,76],[0,70-S.brake/23]],{tone:"sun"}),
        ...[-1,1].map(i=>rod("leg"+i,[i*24,104],[i*68,57],{t:10,width:8,tone:"dark"}))],
        L:[{id:"fuel",x:0,y:0,z:280,dy:-22,text:reserve(S).toFixed(2)+"톤"}]}),
      "e는 약 2.718이에요. 중력과 공기 저항, 방향을 돌리는 데 드는 연료는 뺀 계산이에요.")
  ]});

  // 질량 3,000kg, 공기 밀도 1.2kg/m³, 항력 계수 1.5
  const area=[12,150,900], speed=i=>Math.sqrt(2*3000*g/(1.2*1.5*area[i]));
  const stop=S=>[.4,1,2][S.soft], force=S=>3000*(g+speed(2)**2/(2*stop(S)));
  function pod(label,z,o={},W=[],ground){
    const b={...part("vehicle4Pod","pod",0,0,{...o,h:o.canopy?310:125}),z};
    return {B:[...(ground?[ground]:[]),b],L:[above(b,label,{dy:-36})],W,V:[[0,0,0],[0,0,360]]};
  }
  const CAPSULE=lesson("capsule","땅으로 돌아오기","빠르게 돌던 우주선이 땅에 사뿐히 닿기까지","재진입 열 방패 플라스마 낙하산 종단 속도 충격",
    {entry:7,shield:1,slope:1,signal:1,chute:1,soft:1,reuse:0},[
    step("공기 제동","공기가 브레이크가 돼요","달리는 차에서 손을 내밀 때처럼 공기는 움직임을 막아요. <b>공기 저항</b>은 같은 밀도와 모양에서 빠르기의 제곱에 비례해요.",
      S=>slide(S,"entry","빠르기",1,8,1,"km/s"),S=>`초속 1km일 때와 견주면 공기 저항은 <b>${S.entry**2}배</b>예요.`,
      S=>pod("저항 "+S.entry**2+"배",110,{},[arrow([110,0,80],[110,0,80+3*S.entry**2],"acc"),arrow([-110,0,225],[-110,0,225-20*S.entry])]),
      "공기 밀도와 저항 계수를 고정했어요. 실제로는 아래로 올수록 공기가 빽빽해지고 저항 계수도 변해요."),
    step("열 방패","앞면에서 열을 가져가요","빠른 우주선 앞에서 공기가 갑자기 눌려 뜨거워져요. 어떤 <b>열 방패</b>는 겉이 타고 깎이면서 열을 가져가요.",
      S=>pick(S,"shield","비행 구간","대기 진입 전","가열 중","통과 뒤"),
      S=>["넓고 둥근 방패를 진행 방향으로 향해요.","붉은 방패가 열이 안으로 전달되는 걸 줄여요.","겉이 닳아도 안쪽을 지키는 게 목적이에요."][S.shield],
      S=>pod(["진입 전","뜨거운 앞면","가열이 끝나요"][S.shield],180-70*S.shield,{heat:S.shield===1})),
    step("진입 각도","좁은 길을 찾아야 해요","연못에 던진 돌처럼 아주 얕게 들어오면 다시 위로 나갈 수 있어요. 가파르면 짧은 동안 빠르기가 크게 줄어요.",
      S=>pick(S,"slope","들어오는 길","얕게","계획대로","가파르게"),
      S=>["속도를 충분히 못 줄여 목표를 지나칠 수 있어요.","여러 층을 지나며 속도를 나눠 줄여요.","몸이 심하게 눌리고 열이 한꺼번에 몰려요."][S.slope],
      S=>pod(["얕은 길","계획한 길","급한 길"][S.slope],135,{},[{p:[[-165,0,245],[0,0,170],[160,0,[290,108,12][S.slope]]],arrow:1,tone:"sun"}],water())),
    step("통신 두절","몇 분 동안 왜 조용할까요?","뜨거운 공기에서 전자가 떨어져 나와 <b>플라스마</b>가 생겨요. 이 층이 전파를 막아 몇 분 동안 연락이 끊기기도 해요.",
      S=>pick(S,"signal","주변 공기","진입 전","뜨거울 때","식은 뒤"),
      S=>S.signal===1?"전파가 바깥까지 전달되기 어려워요. 기내 장치는 계획에 따라 움직여요.":"전파가 지상과 오갈 수 있어요.",
      S=>pod(S.signal===1?"신호 약함":"교신 가능",155-45*S.signal,{heat:S.signal===1},[arrow([58,0,160-S.signal*45],S.signal===1?[94,0,88]:[235,0,0],S.signal===1?"bad":"acc")])),
    step("낙하산","작은 것부터 차례로 펴요","먼저 작은 낙하산으로 속도를 낮춰요. 무게와 공기 저항이 같아져 더 빨라지지 않을 때의 빠르기가 <b>종단 속도</b>예요.",
      S=>pick(S,"chute","저항을 받는 면적","몸체 12m²","작은 150m²","큰 900m²"),
      S=>`3톤 우주선이 충분히 내려오면 초속 약 <b>${speed(S.chute).toFixed(1)}m</b>예요. 면적이 4배면 속도는 절반이에요.`,
      S=>pod(speed(S.chute).toFixed(1)+"m/s",64,{canopy:[0,47,108][S.chute]},[arrow([135,0,215],[135,0,215-speed(S.chute)*3])]),
      "공기 밀도는 1.2kg/m³, 저항 계수는 1.5로 봤어요."),
    step("착지 충격","멈추는 거리를 늘려요",`큰 낙하산을 타고 초속 ${speed(2).toFixed(1)}m로 닿아요. 물이나 땅 위 완충 장치가 얼마나 길게 받아 주는지 바꿔 보세요.`,
      S=>pick(S,"soft","멈추는 거리","땅 0.4m","쿠션 1m","물 2m"),
      S=>`평균 받침 힘은 약 ${num(force(S)/1000)}kN, 무게의 <b>${(force(S)/(3000*g)).toFixed(1)}배</b>예요.`,
      S=>pod((force(S)/(3000*g)).toFixed(1)+"배",20+stop(S)*28,{},[arrow([116,0,30],[116,0,30+force(S)/700],"acc")],box("base",0,0,0,320,125,20+stop(S)*28,["dark","sun","acc"][S.soft])),
      "거리는 예시예요. 일정하게 느려지고 닿은 뒤 낙하산 힘은 없다고 보면 받침 힘은 무게에 운동 에너지 ÷ 거리를 더한 값이에요."),
    step("다시 쓰기","겉이 멀쩡해도 살펴봐요","한 번 다녀온 귀환선을 다시 쓰려면 열과 충격을 받은 곳을 찾아요. 부품에 따라 바꾸거나 검사해서 다시 써요.",
      S=>pick(S,"reuse","점검할 곳","열 방패","낙하산","몸체"),
      S=>["깎여 나간 보호재는 설계에 맞게 교체해요.","천과 줄이 펼쳐질 때 받은 힘과 손상을 확인해요.","겉에서 보이지 않는 금이나 변형도 검사해요."][S.reuse],
      S=>pod(["방패 교체","천과 줄 검사","몸체 검사"][S.reuse],36,{canopy:S.reuse===1?78:0},[arrow([180,0,160],[55,0,[35,235,95][S.reuse]])],box("bench",0,0,0,235,130,32,"dark")))
  ]);
  return {SAIL,CANAL,BALLOON,CAPSULE};
})();
