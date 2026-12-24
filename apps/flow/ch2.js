"use strict";
const [PIPENET,VALVE,SIPHON,HAMMER,METER]=(()=>{
  const f=(v,n=1)=>v.toFixed(n), pressure=v=>f(v)+" kPa", rate=v=>f(v)+" L/min";
  const tank=(id,x,y,fill=70)=>part("flow2Tank",id,x,y,{fill});
  SIZE.flow2Tank=[96,96,116];
  ART.flow2Tank=(w,d,h,o)=>{
    const r=w/2,t=o.fill;
    let a=cyl(r,r,0,r,7,MAT.navy)+cyl(r,r,7,r-4,t,MAT.acc)
      +disc(r,r,t+7,r-9,"#83dbed")+disc(r,r,t+7,r-17,"#48bade",NOL)
      +'<g opacity=".24">'+cyl(r,r,7,r,h-7,MAT.steel)+'</g>'
      +disc(r,r,h,r,"none")+line([[r,d,7],[r,d,h]],MAT.navy[1],3);
    for(let i=16;i<h;i+=12)a+=line([[r,d,i],[r+(i%24===4?13:7),d,i]],MAT.navy[1],2);
    return a;
  };
  SIZE.flow2Unit=[114,66,100];
  ART.flow2Unit=(w,d,h,o)=>{
    const x=w/2,y=d/2,z=24,M=MAT,ink=M.navy[2],blue=o.st==="off"?M.off:M.acc;
    const tube=(a,b,r,c)=>line([a,b],ink,r+4)+line([a,b],c,r);
    let a=tube([0,y,z],[w,y,z],32,M.steel[1])+line([[0,y,z+7],[w,y,z+7]],blue[0],8);
    for(const j of [14,w-14])a+=cube(j-4,y-21,3,8,42,42,M.navy);
    a+=cyl(x,y,2,24,43,blue);
    const dial=(u,v,r,angle)=>{
      const [l,t]=P(u,y,v);
      return `<g transform="translate(${l} ${t})"><circle r="${r}" style="fill:white;stroke:${ink};stroke-width:4"/>${seq(9,i=>`<path transform="rotate(${i*30-120})" d="M0 -${r-4}v4" style="stroke:${ink};stroke-width:2"/>`).join("")}<path transform="rotate(${angle})" d="M0 4V-${r-6}" style="stroke:${M.bad[1]};stroke-width:4"/></g>`;
    };
    const k=o.kind,u=o.level??1;
    if(k==="fork")return a+tube([x,y,z],[x,d,z],22,blue[1])+disc(x,y,46,13,M.sun[1]);
    if(k==="sound"){
      const lift=o.loose?14:0;
      return a+cube(14,y-14,45+lift,25,28,19,M.sun)+cube(w-39,y-14,45,25,28,19,M.sun)
        +line([[26,y,64+lift],[26,y,84],[w-26,y,84],[w-26,y,64]],ink,4)
        +line([[26,d,49+lift],[x,d,10],[w-26,d,49]],lift?M.off[1]:M.sun[1],4,lift?'stroke-dasharray="3 6"':"");
    }
    if(k==="wheel"){
      const [l,t]=P(x,d,36);
      return a+`<g transform="translate(${l} ${t})"><circle r="31" style="fill:${ink}"/><g>${seq(6,i=>`<path transform="rotate(${60*i})" d="M0 0Q-17 -10 -6 -26L5 -23Z" style="fill:${M.sun[0]}"/>`).join("")}${u?`<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${1/u}s" repeatCount="indefinite"/>`:""}</g><circle r="6" style="fill:white"/></g>`;
    }
    if(k==="air")return a+cyl(x,y,44,21,53,M.steel)+cyl(x,y,44,22,12+22*u,M.acc)+disc(x,y,57+22*u,22,ink);
    if(k==="plate")a+=cube(x-4,0,0,8,d,61,M.sun);
    if(k==="meter"||k==="plate")return a+cyl(x,y,45,6,28,M.steel)+dial(x,77,23,u*220-110);
    if(k==="check")return a+cube(x-22,y-19,45,44,38,7,M.steel)
      +line([[x-16,d,20],[x+15,d,20],[x+4,d,30],[x+15,d,20],[x+4,d,10]],"white",4);
    a+=cyl(x,y,45,8,30,M.steel);
    if(k==="reduce")return a+cyl(x,y,47,26,18,M.navy)+dial(x,79,22,u*210-105);
    if(k==="lever")return a+cube(x-8-32*u,y-40+32*u,75,16+64*u,80-64*u,10,u?M.sun:M.off);
    return a+cyl(x,y,64+15*u,26,8,u?M.sun:M.off)+disc(x,y,73+15*u,8,ink)
      +onF(x-14,13,28,16,d,ink)+onF(x-14,13,28*u,16,d,M.sun[0]);
  };
  const unit=(id,x,y,kind,level=1,hit)=>part("flow2Unit",id,x,y,{kind,level,hit,st:level?"ok":"off"});
  const wire=(a,b,q=1,opts={})=>link(a,b,{gap:0,z:24,flow:q?go2(2.2/(.55+q),"sun",2):null,...opts});
  function bench(kind,label,u=1,q=u,left="입구",right="출구",hit,extra="tank",span=215){
    const a=tank("in",-span,0),b=unit("device",0,0,kind,u,hit),
      c=extra==="tank"?tank("out",span,0,Math.min(98,10+65*q)):unit("end",span,0,extra,q);
    return {B:[a,b,c],L:[under(a,left),above(b,label),under(c,right)],W:[wire(a,b,q),wire(b,c,q)]};
  }
  const slide=(name,min,max,step,suffix)=>u=>range(name,"u",u,min,max,step,u+suffix,min+suffix,max+suffix);
  const choose=(name,...opts)=>u=>picks(name,"u",opts,u);
  const flip=u=>["u",1-u];
  function step(n,h,b,start,control,answer,scene,r,stats){
    const val=S=>S.u??start;
    return {n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",start,r,
      c:control?S=>ctl(control(val(S)))+"<p>"+answer(val(S))+"</p>":undefined,
      scene:S=>scene(val(S)),hud:S=>stats?stats(val(S)):[["살펴볼 것",n,1]]};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,steps,legend:SIM+" 물의 밀도는 1,000 kg/m³로 둔 예시예요.",
      init:()=>({step:0,u:steps[0].start}),enter:S=>{S.u=steps[S.step]?.start},acts:{},
      goals:steps.map((s,i)=>[s.n,i]),hud:S=>steps[S.step].hud(S)};
  }

  // 20 m 관, 분당 12 L. 난류 마찰 계수는 Swamee-Jain 근사식.
  const speed=d=>.0002/(Math.PI*(d/2000)**2);
  function loss(d,e=0){
    const v=speed(d),re=v*d*1000,F=.25/Math.log10(e/(3.7*d)+5.74/re**.9)**2;
    return F*20000/d*v*v/2;
  }
  function pipes(d,e,drop,label,rise=null){
    const t=d*1.8,H=rise*12;
    const route=rise===null?[[-185,0],[185,0]]:[[-185,0],[-56,0],[56,H],[185,H]];
    const B=route.slice(1).map((end,i)=>rod("main"+i,route[i],end,{width:t,y:-t/2,t,tone:"dark thin"}));
    for(const [x,z] of route.slice(1,-1))B.push({...CYL,id:"joint"+x,x:x-21,y:-21,z:z-18,w:42,d:42,h:36,tone:"sun thin"});
    for(let i=0;i<e*50;i++)B.push({...CYL,id:"rough"+i,x:-160+i*21,y:-4,z:t/2-3,w:9,d:9,h:7,tone:"sun"});
    const L=[];
    for(const i of [0,1]){
      const p=200-drop*i,x=i?185:-185;
      B.push({...CYL,id:"gauge"+i,x:x-14,y:-14,z:t/2+i*H,w:28,d:28,h:p*.76,tone:i?"sun":"acc"});
      L.push({id:"lp"+i,x,y:0,z:t/2+i*H+p*.76,dy:-28,text:pressure(p)});
    }
    L.push({id:"desc",x:0,y:0,z:H/2,dy:62,text:label});
    return {B,L,W:[{p:route.map(([x,z])=>[x,0,z]),over:1,flow:go2(2/speed(d))}]};
  }
  const extra=u=>2*speed(16)**2/2+9.81*u+loss(16);
  const rough=S=>[0,.1,.3][S.roughness];
  const moreSteps=[
    {n:"거칠기와 지름",k:"직접 해보기",h:"지름을 줄이면 손실은 몇 배일까요?",start:16,legend:SIM,
      b:"<p>자갈길처럼 관 벽에도 작은 턱이 있어요. 턱의 높이인 <b>거칠기</b>와 지름을 바꿔 보세요. 분당 12 L를 보내요.</p>",
      c:S=>ctl(slide("안지름",12,24,2," mm")(S.u)+picks("거칠기","roughness",["매끈함","0.1 mm","0.3 mm"],S.roughness))
        +`<p>같은 거칠기에서 손실은 지름 24 mm일 때의 <b>${f(loss(S.u,rough(S))/loss(24,rough(S)))}배</b>예요.</p>`,
      scene:S=>pipes(S.u,rough(S),loss(S.u,rough(S)),S.u+" mm"),
      r:"길이 20 m인 관에 난류가 흘러요. 벽이 거칠수록 손실이 커져요. 턱은 확대했어요.",
      hud:S=>[["속도",f(speed(S.u),2)+" m/s",0],["손실",pressure(loss(S.u,rough(S))),1]]},
    step("굽이와 높이","올라갈 몫도 더해요","굽이와 이음새에서 물이 뒤섞여 생기는 <b>국부 손실</b>도 있어요. 위로 보낼 때는 높이 1 m마다 약 9.81 kPa이 더 필요해요.",4,
      slide("높이 차",0,10,1," m"),u=>`관 마찰 ${f(loss(16))} + 이음부 ${f(speed(16)**2)} + 높이 ${f(9.81*u)} ≈ <b>${pressure(extra(u))}</b>예요.`,
      u=>pipes(16,0,extra(u),"높이 차 "+u+" m",u),"지름 16 mm, 길이 20 m에 손실 계수 합을 2로 뒀어요. 높이에 쓴 에너지는 내려오며 되찾을 수 있어요.",u=>[["필요한 압력 차",pressure(extra(u)),1]])
  ];
  // 기존 단계의 상태와 분리해 두어요.
  more(KEEP["friction"],{init:{roughness:0,u:16},goals:moreSteps.map((s,i)=>[s.n,i]),steps:moreSteps});
  const oldEnter=KEEP["friction"].enter;
  KEEP["friction"].enter=S=>{oldEnter(S);S.u=KEEP["friction"].steps[S.step]?.start};

  function branches(a,b,ha,hb,join=false,names=["가","나"],lift=0){
    const src=unit("supply",-260,0,"fork",a+b),A=unit("a",0,-145,"gate",a/12,ha),
      B=unit("b",0,145,"gate",b/12,hb),end=tank("out",260,0,15+5*(a+b));
    A.z=lift;
    const W=[wire(src,A,a/6,{at:-140}),wire(src,B,b/6,{at:-140})];
    if(lift)W[0].p.splice(2,2,[-140,-145,24],[-140,-145,24+lift],[-57,-145,24+lift]);
    if(join)W.push(wire(A,end,a/6,{at:140}),wire(B,end,b/6,{at:140}));
    return {B:join?[src,A,B,end]:[src,A,B],W,L:[under(src,rate(a+b)),above(A,names[0]+" "+f(a)),under(B,names[1]+" "+f(b)),...(join?[under(end,"합류")]:[])]};
  }
  const split=u=>12/(1+Math.sqrt(u)),total=u=>6*((u&1)+(u>>1));
  const net=lesson("pipenet","관이 여럿이면","갈림길을 눌러 물이 어디로 가는지 따라가요.","직렬 병렬 분기 유량 고리 수압",[
    step("두 가지 길","줄을 설까요, 나눠 갈까요?","계산대 두 곳을 차례로 거치는 게 <b>직렬</b>, 둘 중 하나로 가는 게 <b>병렬</b>이에요. 물도 길을 나눌 수 있어요.",0,
      choose("같은 관 두 개","직렬","병렬"),u=>u?"두 갈래 양 끝의 압력 차는 같아요. 각 갈래에 6 L/min씩 흘러요.":"분당 12 L가 두 곳을 차례로 지나가요. 각각의 압력 손실을 더해요.",
      u=>u?branches(6,6,null,null,true):bench("gate","첫째 관",1,1,"분당 12 L","둘째 관",null,"gate"),"두 경우 모두 전체 유량을 같게 맞췄어요."),
    step("유량 나누기","쉬운 길로 더 많이 가요","분당 12 L가 갈라져요. 각 길의 압력 손실은 저항 값에 유량의 제곱을 곱한 값이에요. 두 길의 손실이 같도록 나눠 봐요.",4,
      slide("나에 비한 가의 저항",1,9,1,"배"),u=>`가 ${f(split(u))} + 나 ${f(12-split(u))} = <b>12 L/min</b>이에요. 가의 저항이 4배면 유량은 나의 절반이에요.`,
      u=>branches(split(u),12-split(u),null,null,true),"같은 높이에서 갈라졌다 만나는 난류의 예시예요.",u=>[["가",rate(split(u)),1],["나",rate(12-split(u)),1]]),
    step("막힌 갈래","한쪽을 막으면 어떻게 될까요?","이번엔 양 끝의 압력 차를 고정해요. 그림의 가 밸브를 눌러 막혔을 때와 비교해 보세요.",0,
      choose("가 갈래","열림","막힘"),u=>`나는 그대로 분당 6 L예요. 전체는 <b>${12-6*u} L/min</b>이에요.`,
      u=>branches(6-6*u,6,flip(u),null,true),"공통 관에서 생기는 손실은 뺐어요. 실제로는 다른 갈래의 유량도 달라질 수 있어요."),
    step("집 안 갈래","어디까지 물이 끊길까요?","나무의 몸통과 가지처럼 큰 관에서 부엌과 욕실로 갈라져요. 그림에서 각 밸브를 눌러 보세요.",0,
      choose("잠근 곳","없음","부엌","욕실","공통 관"),u=>["두 곳에 물이 가요.","욕실에는 물이 가요.","부엌에는 물이 가요.","갈라지기 전을 막아 두 곳 다 멈춰요."][u],
      u=>{const s=branches(u&1?0:6,u&2?0:6,["u",u^1],["u",u^2],false,["부엌","욕실"]);s.B[0].hit=["u",u===3?0:3];return s},
      "집 안 수도관을 어디에 놓는지는 build 앱에서 더 살펴봐요."),
    step("위층 수압","위로 가는 데도 힘이 들어요","아래층 압력이 200 kPa일 때 위층 압력을 구해요. 물이 멈춰 있어도 높이 때문에 차이가 나요.",6,
      slide("층 사이 높이 차",3,15,3," m"),u=>`위층은 200 − ${f(9.81*u)} ≈ <b>${pressure(200-9.81*u)}</b>예요.`,
      u=>{const s=branches(0,0,null,null,false,["위층","아래층"],u*10);s.L[0].text="공급";s.L[1].text=pressure(200-9.81*u);s.L[2].text="200 kPa";return s},
      "물을 쓰기 시작하면 관의 마찰로 압력이 더 낮아질 수 있어요."),
    step("고리 모양","반대편으로 돌아갈 수 있어요","두 길이 끝에서 다시 만나면 <b>고리 배관</b>이 돼요. 한 구간을 고치는 동안 어느 길로 갈까요?",1,
      choose("점검 중인 길","없음","가","나"),u=>["양쪽에서 도착해요.","나를 따라 돌아가요.","가를 따라 돌아가요."][u],
      u=>branches(u===1?0:6,u===2?0:6,["u",u===1?0:1],["u",u===2?0:2],true),"남은 길로 물이 가도 필요한 양을 다 보낼 수 있는지는 따로 따져요."),
    step("배관 짜기","분당 10 L 이상을 보내 봐요","길 하나가 분당 6 L를 보내요. 그림에서 가와 나를 하나씩 눌러 목표를 채우세요.",1,
      choose("열어 둔 길","없음","가","나","둘 다"),u=>total(u)>=10?"두 길로 분당 12 L를 보내 목표를 넘었어요.":`분당 ${10-total(u)} L가 더 필요해요. 닫힌 길을 열어 보세요.`,
      u=>branches(u&1?6:0,u&2?6:0,["u",u^1],["u",u^2],true),"공급 압력이 유지되고 두 길의 저항이 같은 경우예요.",u=>[["전체",rate(total(u)),1],["목표","10 L/min",0]])
  ]);

  const valve=lesson("valve","밸브로 조절하기","길을 막거나 조금씩 줄이는 부품을 골라요.","볼 밸브 차단 조절 체크 감압 역류",[
    step("손잡이","문처럼 돌리거나 들어 올려요","관 속의 문을 <b>밸브</b>라고 해요. 구멍 뚫린 공을 돌리거나 마개를 위아래로 움직여요.",0,
      choose("모양","공과 레버","마개와 나사"),u=>u?"나사를 돌려 마개와 받침 사이 틈을 바꿔요.":"공의 구멍을 관과 나란히 두면 물길이 열려요.",
      u=>bench(u?"gate":"lever",u?"마개식":"볼 밸브",1)),
    step("열린 정도","절반 열면 유량도 절반일까요?","밸브 앞뒤 압력 차를 고정해요. 열린 비율에 따라 유량이 고르게 늘어나는 <b>선형 밸브</b>예요.",50,
      slide("열림",0,100,5,"%"),u=>`활짝 열 때 분당 20 L라면 20 × ${u/100} = <b>${rate(u*.2)}</b>예요.`,
      u=>bench("gate",u+"% 열림",u/100,u/100,"일정한 압력",rate(u*.2)),"관과 함께 쓰면 밸브에 걸리는 압력 차도 달라져요. 절반 열어도 유량은 절반과 다를 수 있어요.",u=>[["유량",rate(u*.2),1]]),
    step("막기와 줄이기","목적에 맞게 문을 골라요","<b>차단용</b>은 길을 끊거나 열어 둬요. 조절용은 중간에서도 원하는 만큼 흐르게 해요.",0,
      choose("목적","흐름 끊기","조금 보내기"),u=>u?"마개 위치를 조금씩 바꾸는 조절용이에요.":"차단용 볼 밸브가 닫혀 있어요.",
      u=>bench(u?"gate":"lever",u?"조절":"차단",u*.35)),
    step("한쪽으로","뒤로 밀면 저절로 닫혀요","한쪽으로만 열리는 문처럼 <b>체크 밸브</b>가 물이 거꾸로 가는 걸 막아요. 그림의 밸브를 눌러 보세요.",0,
      choose("더 세게 미는 쪽","입구","출구"),u=>u?"출구 쪽 압력이 마개를 받침에 밀어 붙여요.":"입구 압력이 충분해 마개가 들려요.",
      u=>bench("check",u?"역류 차단":"통과",1-u,1-u,"입구","출구",flip(u))),
    step("압력 낮추기","출구 압력을 보고 틈을 바꿔요","<b>감압 밸브</b>는 뒤쪽 압력이 목표보다 높아지면 틈을 줄여요. 목표를 150 kPa로 둬요.",250,
      slide("입구 압력",100,350,50," kPa"),u=>u<=150?"입구 압력보다 높여 주지는 못해요.":`이상적인 경우 ${u-150} kPa만큼 낮춰요.`,
      u=>bench("reduce","목표 150",Math.min(u,150)/200,.7,pressure(u),pressure(Math.min(u,150))),"흐를 때 필요한 최소 압력 차와 밸브의 한계는 생략했어요."),
    step("소리와 떨림","좁은 틈에 흐름이 몰려요","같은 양이 작은 틈을 지나면 빨라져요. 뒤쪽에서 물이 거세게 섞여 소리와 떨림이 생길 수 있어요.",2,
      slide("틈 넓이",1,5,1," cm²"),u=>`초당 0.5 L를 보내면 틈에서 평균 속도는 <b>${f(5/u)} m/s</b>예요.`,
      u=>bench("gate","틈 "+u+" cm²",u/5,.6,"초당 0.5 L",f(5/u)+" m/s"),"평소와 다른 떨림이 이어지면 직접 분해하지 말고 관리 담당자에게 알려요."),
    step("밸브 고르기","물이 되돌아오지 않게 해요","물을 밀어 주던 힘이 사라져도 저절로 반대 방향을 막아야 해요. 어떤 밸브가 좋을까요?",0,
      choose("밸브","수동 차단","체크","감압"),u=>["사람이 닫아야 해요.","맞아요. 뒤에서 밀면 스스로 닫혀요.","주된 역할은 출구 압력을 낮추는 거예요."][u],
      u=>bench(["lever","check","reduce"][u],["수동","역류 차단","감압"][u],u===1?0:1,0,"공급 멈춤","뒤쪽 압력"))
  ]);

  // 수면을 기준으로 꼭대기와 출구를 각각 표시해요.
  function arch(drop=2,peak=3,gap=false,label="물기둥",depth=76,stop=false){
    const a=tank("in",-170,0,depth),water=depth+7,top=water+35+peak*14,end=water-drop*36;
    const b=tank("out",170,0,38);b.z=end-135;
    const runs=drop>0&&!gap&&!stop;
    const path=[[-170,0,stop?water+8:water-23],[-170,0,top-18],[-152,0,top],[152,0,top],[170,0,top-18],[170,0,end]];
    const W=[{p:path,tone:"road",over:1,flow:runs?go2(4/Math.sqrt(drop),"sun",6):null}];
    if(gap)W.push({p:[[-22,0,top],[22,0,top]],tone:"bad",over:1});
    return {B:[a,b],L:[under(a,"원래 수면"),{id:"peak",x:0,y:0,z:top,dy:-30,text:label},under(b,runs?"받는 통":"흐름 없음")],W};
  }
  const limit=p=>(p-2.34)/9.81,vFall=h=>Math.sqrt(2*9.81*h);
  const siphon=lesson("siphon","사이펀과 물 높이","물기둥을 이어 주는 압력과 높이 차를 살펴봐요.","사이펀 대기압 수면 높이 수조",[
    step("언덕 넘기","먼저 올라가도 흘러요","줄 한쪽이 길게 늘어진 모습이에요. 물로 찬 관을 넘어 낮은 곳으로 물이 흘러가는 장치를 <b>사이펀</b>이라고 해요.",0,null,null,
      ()=>arch(),"내려가는 쪽 물의 무게로 꼭대기 압력이 낮아져요. 수면을 누르는 공기와 관 속의 압력 차가 물을 밀어 올려요."),
    step("출구 위치","통 바닥 대신 수면과 견줘요","두 곳 다 공기에 열려 있어요. 관 끝이 물에 잠기지 않았을 때는 처음 수면에서 출구까지 내려간 높이가 중요해요.",2,
      slide("수면 아래 거리",0,3,1," m"),u=>u?`출구가 ${u} m 낮아 물이 흘러요.`:"높이가 같아 계속 흐를 힘이 없어요.",
      u=>arch(u,3,false,"낙차 "+u+" m"),"출구가 받는 통의 물에 잠기면 두 수면의 높이 차를 봐요."),
    step("꼭대기 한계","얼마나 높이 넘을 수 있을까요?","올라갈수록 압력이 낮아져요. 20 °C 물이 수증기로 바뀌기 쉬운 압력 약 2.34 kPa을 빼고 계산해요.",101,
      slide("대기압",71,101,5," kPa"),p=>`(${p} − 2.34) ÷ 9.81 ≈ <b>${f(limit(p),2)} m</b>가 수면 위 이론 한계예요.`,
      p=>arch(2,limit(p),true,"한계 "+f(limit(p),2)+" m"),"속도와 마찰을 뺀 한계예요. 실제로 물이 흐를 때는 이보다 낮아야 해요.",p=>[["이론 한계",f(limit(p),2)+" m",1]]),
    step("공기 틈","물기둥이 끊기면 멈춰요","꼭대기에 공기가 많이 모이면 양쪽 물이 떨어져요. 내려가는 쪽이 반대편 물을 계속 끌어오지 못해요.",1,
      choose("관 안","물로 가득","큰 공기 틈"),u=>u?"출구가 낮아도 물기둥이 끊겼어요.":"물기둥이 이어져 낮은 쪽으로 흘러요.",
      u=>arch(2,3,u,u?"공기 틈":"이어진 물"),"작은 기포 하나가 들어갔다고 바로 멈추는 건 아니에요."),
    step("변기 물","한꺼번에 빠지다 멈춰요","사이펀식 변기의 굽은 배수로가 물로 차면 물이 빠르게 빠져요. 수위가 내려가 공기가 들어오면 흐름이 끊겨요.",0,
      choose("순서","배수 중","공기 유입","다시 채움"),u=>["물이 굽이를 넘어가요.","물과 함께 공기가 들어와 사이펀이 풀려요.","굽이에 남은 물이 냄새가 올라오는 길을 막아요."][u],
      u=>arch(1,1,u>0,["굽은 배수로","공기 유입","남은 물"][u],[90,32,56][u],u===1),"그림은 굽은 물길을 단순하게 펼친 모습이에요."),
    step("멈출 수위","입구가 드러나면 물이 남아요","수조 바닥에서 30 cm 위에 관 입구를 둬요. 물이 빠지는 동안 입구가 언제 공기를 만나나요?",50,
      slide("수심",30,60,5," cm"),u=>u===30?"입구가 드러나 공기가 들어와요.":`입구 위에 물이 ${u-30} cm 더 있어요.`,
      u=>{const s=arch(1,2,u===30,"입구 30 cm",u*1.5,u===30);s.W[0].p[0][2]=52;return s},
      "입구가 드러나 멈춘 뒤에는 수위가 올라가도 관에 공기가 남을 수 있어요."),
    step("속도 구하기","낙차가 네 배면 속도는요?","큰 통의 수면은 거의 멈춰 있다고 봐요. 마찰이 없으면 <b>2 × 9.81 × 낙차</b>의 제곱근이 출구 속도예요.",1,
      slide("낙차",.5,4,.5," m"),h=>`출구에서 약 <b>${f(vFall(h),2)} m/s</b>예요. 1 m와 4 m를 견줘 보세요.`,
      h=>arch(h,2,false,f(vFall(h),2)+" m/s"),"같은 낙차라도 관이 길거나 굽이가 많으면 손실 때문에 더 느려져요.",h=>[["이상 속도",f(vFall(h),2)+" m/s",1]])
  ]);

  const travel=L=>2*L/1000;
  const hammer=lesson("hammer","갑자기 막으면","압력 변화가 되돌아오는 시간을 보고 천천히 닫는 까닭을 알아봐요.","수격 작용 압력 파동 완충 공기실",[
    step("쿵 하는 소리","뒤따르던 물은 더 가려 해요","버스가 멈추면 몸이 앞으로 쏠리죠. 물도 갑자기 멈출 때 압력이 크게 변해요. 이게 <b>수격 현상</b>이에요.",0,null,null,
      ()=>bench("lever","닫힌 밸브",0,0,"압력 변화","흐름 멈춤",null,"meter"),"실제 수도꼭지로 재현하지 마세요. 평소에는 손잡이를 끝까지 부드럽게 닫아요."),
    step("파동의 길","물 한 덩이가 왕복할까요?","관 벽이 조금 늘고 물은 살짝 눌려요. 그 변화가 옆으로 전해지는 게 <b>압력 파동</b>이에요.",0,
      choose("파동","수조 쪽으로","반사된 뒤"),u=>u?"큰 수조에서 반사된 변화가 밸브로 돌아와요.":"닫힌 밸브에서 수조 쪽으로 변화가 퍼져요.",
      u=>{const a=tank("in",-210,0),b=unit("device",210,0,"gate",0);return {B:[a,b],L:[under(a,"수조"),above(b,"밸브")],W:[wire(a,b,.6,{back:!u,flow:go2(2,"sun",1)})]}},
      "노란 점은 물방울이 아니라 압력 변화가 가는 방향을 보여 줘요."),
    step("압력 어림","작은 속도 변화도 크게 전해져요","짧은 순간의 압력 오름은 물의 밀도 × 파동 속도 × 줄어든 물 속도로 어림해요. 속도 감소는 0.1 m/s로 둬요.",1000,
      slide("관 속 파동 속도",800,1200,100," m/s"),u=>`1,000 × ${u} × 0.1 Pa = <b>${pressure(u*.1)}</b>예요.`,
      u=>bench("meter","압력 오름",u/1400,0,"물",pressure(u*.1),null,"gate"),"파동이 왕복하기 전에 속도가 변한 모형이에요. 관 재질에 따라 파동 속도가 달라져요.",u=>[["어림값",pressure(.1*u),1]]),
    step("천천히 닫기","끝까지 부드럽게 줄여요","같은 속도 변화도 시간을 길게 나누면 한순간에 줄어드는 양이 작아져요. 모형에서 1 m/s를 고르게 줄여 봐요.",5,
      slide("줄이는 시간",3,9,1,"초"),u=>`1초마다 평균 <b>${f(1/u,2)} m/s</b>씩 줄어요. 마지막에 몰아서 닫지 않아요.`,
      u=>bench("gate","1초 뒤",1-1/u,1-1/u,"처음 1 m/s",f(1-1/u,2)+" m/s"),"예시 시간은 안전 기준이 아니에요. 손잡이를 같은 빠르기로 돌려도 유량은 다르게 줄 수 있어요."),
    step("공기실","쿠션처럼 눌려 충격을 줄여요","완충기 안의 공기는 물보다 쉽게 눌려요. 막을 사이에 두고 물이 밀면 공기가 차지하는 공간이 줄어요.",0,
      choose("완충기 안","평소","압력이 오를 때"),u=>u?"물이 막을 밀어 올려 위쪽 공기가 눌려요.":"공기가 다시 늘어날 여유가 있어요.",
      u=>bench("air",u?"눌린 공기":"공기실",u ? .95 : .15,0,"물","밸브",null,"gate"),"완충기는 압력 변화를 줄이는 데 도움을 줘요. 설치와 점검은 전문가에게 맡겨요."),
    step("긴 관","파동이 돌아오는 데 더 걸려요","파동 속도가 초당 1,000 m라면 수조와 밸브 사이를 왕복하는 시간은 관 길이의 두 배를 1,000으로 나눈 값이에요.",100,
      slide("관 길이",50,300,50," m"),u=>`왕복에 <b>${f(travel(u),2)}초</b> 걸려요. 긴 관일수록 같은 닫힘 시간도 왕복 시간에 비해 짧아져요.`,
      u=>{const a=tank("in",-120-u/2,0),b=unit("device",120+u/2,0,"gate",0);return {B:[a,b],L:[under(a,u+" m"),above(b,"밸브")],W:[wire(a,b,0)],V:[[-320,0,0],[320,0,0]]}},
      "왕복 시간만으로 안전한 닫힘 시간을 정할 수는 없어요.",u=>[["왕복",f(travel(u),2)+"초",1]]),
    step("점검 요청","반복되는 소리는 기록해요","천천히 닫아도 쿵 소리가 반복돼요. 배관에 손대지 않고 어떤 정보를 관리 담당자에게 전하면 좋을까요?",0,
      choose("기록","소리 난 때","관의 색"),u=>u?"색만으로는 소리와 물 사용의 관계를 알기 어려워요.":"언제 어디서 어떤 소리가 났는지 전해요.",
      u=>bench("gate",u?"관의 겉모습":"소리 난 위치",0,0,"공급","점검 요청",null,"meter"),
      "관이 흔들리거나 물이 새면 가까이 가지 말고 관리 담당자에게 바로 알려요.")
  ]);

  // 관 40 mm, 구멍 20 mm, 유출 계수 0.61. kPa → Pa, m³/s → L/min.
  const orifice=p=>.61*Math.PI*.01**2*Math.sqrt(2*p/(1-.5**4))*60000;
  const time=(v,sign)=>1e6*.3/(1500+sign*v);
  const meter=lesson("meter","유량 재기","압력과 회전수, 소리의 시간을 유량으로 바꿔 봐요.","오리피스 차압 날개바퀴 초음파 직선관 오차",[
    step("구멍 판","좁은 문 앞뒤를 비교해요","관에 구멍 뚫린 판인 <b>오리피스</b>를 넣어요. 구멍에서 물이 빨라져 압력이 내려가요. 유량은 압력 차의 제곱근에 비례해요.",4,
      slide("앞뒤 압력 차",0,16,1," kPa"),u=>`유량은 약 <b>${rate(orifice(u))}</b>예요. 압력 차 1 kPa과 4 kPa을 견줘 봐요.`,
      u=>bench("plate","구멍 판",u/16,Math.sqrt(u)/4,"100 kPa",pressure(100-u)),
      "관 지름 40 mm, 구멍 지름 20 mm, 흐름이 줄어드는 정도를 나타내는 유출 계수는 0.61로 둔 예시예요.",u=>[["계산 유량",rate(orifice(u)),1]]),
    step("날개바퀴","물레방아가 몇 바퀴 돌까요?","물이 날개를 돌리면 감지기가 회전을 세요. 물 1 L가 지날 때 20바퀴 돈다고 미리 재 두었어요.",60,
      slide("10초 동안 회전 수",20,120,10,"바퀴"),u=>`10초에 ${u/20} L이니 분당 <b>${u*6/20} L</b>예요.`,
      u=>bench("wheel","회전 감지",u/60,u/120,"10초",u+"바퀴"),"날개에 찌꺼기가 끼면 실제보다 느리게 돌 수 있어요. 그림은 회전을 느리게 보여 줘요."),
    step("소리의 시간","흐름을 타면 먼저 도착해요","사람 귀에 들리지 않는 <b>초음파</b>를 양쪽에서 보내요. 물을 따라갈 때와 거슬러 갈 때 걸리는 시간을 비교해요.",2,
      slide("소리가 가는 방향의 물 속도",0,4,1," m/s"),u=>`따라가면 ${f(time(u,1),2)} μs, 거슬러 가면 ${f(time(u,-1),2)} μs예요. 1 μs는 백만분의 1초예요.`,
      u=>bench("sound","초음파",1,u/4,"보내기","받기"),"소리 길은 30 cm, 물속 소리 속도는 1,500 m/s로 봤어요. 두 시간의 차이로 속도를 알아내요.",u=>[["시간 차",f(time(u,-1)-time(u,1),2)+" μs",1]]),
    step("관 바깥","관을 자르지 않고 재요","집게처럼 센서를 겉에 붙이면 소리가 관 벽을 통과해요. 물이 찬 관에서 소리가 잘 전달돼야 해요.",0,
      choose("센서와 관 사이","잘 밀착","공기 틈"),u=>u?"공기 틈에서 소리가 많이 반사돼 신호가 약해져요.":"소리가 벽을 지나 물속으로 들어가요.",
      u=>{const s=bench("sound",u?"약한 신호":"밀착",1,.6,"센서","수신부");s.B[1].loose=u;return s},
      "관 재질과 벽 두께에 따라 소리가 지나가는 길이 달라서 기기에 맞게 값을 입력해요."),
    step("방식 고르기","흐름을 방해하지 않으려면?","깨끗한 물이 가득 찬 관이에요. 관을 열거나 안에 부품을 넣지 않고 잠시 유량을 재고 싶어요.",1,
      choose("유량계","구멍 판","날개바퀴","외부 초음파"),u=>["관 속에 판을 넣어야 하고 압력도 일부 잃어요.","관 안에 회전하는 날개가 필요해요.","맞아요. 관 밖에서 소리를 주고받을 수 있어요."][u],
      u=>bench(["plate","wheel","sound"][u],["구멍 판","회전 날개","외부 센서"][u],.7)),
    step("곧은 구간","굽이 바로 뒤는 피하는 까닭","굽이를 돌면 물이 한쪽으로 쏠려요. 이 기기의 예시 설명서는 앞에 지름의 10배, 뒤에 5배만큼 곧은 관을 요구해요.",40,
      slide("관 지름",20,60,10," mm"),u=>`앞에 <b>${u} cm</b>, 뒤에 <b>${u/2} cm</b>가 필요해요.`,
      u=>{const s=bench("meter","재는 곳",.5,.6,"앞 "+u+" cm","뒤 "+u/2+" cm");s.B[0].x-=u;s.B[2].x-=60-u/2;s.W=s.B.slice(1).map((b,i)=>wire(s.B[i],b));return s},
      "필요한 길이는 유량계 종류와 앞쪽 부품에 따라 달라요. 실제 기기의 설명서를 확인해요."),
    step("오차 읽기","무엇의 2%인지 살펴봐요","표시값의 ±2%와 최대 눈금의 ±2%는 달라요. 최대 눈금이 100 L/min인 기기 두 대를 견줘요.",30,
      slide("표시 유량",10,100,10," L/min"),u=>`표시값 기준은 ±${f(u*.02)} L/min, 최대 눈금 기준은 ±2 L/min이에요. ${u===100?"지금은 두 폭이 같아요.":"작은 값을 잴수록 차이가 커져요."}`,
      u=>bench("meter","표시 "+u,u/100,u/100,"±"+f(u*.02),"±2",null,"meter"),
      "측정 조건이 설명서와 맞을 때의 오차 한도예요. 화면에 보이는 자릿수만으로 정확도를 알 수 없어요.",u=>[["표시값 기준","±"+rate(u*.02),1]])
  ]);
  return [net,valve,siphon,hammer,meter];
})();
