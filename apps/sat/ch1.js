"use strict";

SIZE.sat1Earth=[120,120,9];
ART.sat1Earth=(w,d,h,o)=>{
  const r=w/2;
  let s=cyl(r,r,0,r,h,["#99dcf3","#4593c4","#285c94"]);
  const land=[
    [[-.82,-.28],[-.52,-.68],[-.21,-.55],[-.37,-.16],[-.24,.03],[-.56,-.04]],
    [[-.33,0],[-.05,.19],[-.28,.72],[-.43,.27]],
    [[-.04,-.32],[.19,-.68],[.72,-.42],[.84,-.12],[.56,.09],[.37,-.1],[.11,-.09]],
    [[-.08,-.13],[.21,-.16],[.34,.12],[.09,.56],[-.05,.26]],
    [[.46,.39],[.65,.23],[.76,.46],[.52,.57]]
  ];
  for(const coast of land) s+=pg(coast.map(([u,v])=>[r+r*(u+v)*.707,r+r*(v-u)*.707,h]),"#489b79");
  if(o.air) s+=disc(r,r,h,r*.95,"none",'stroke="#fff" stroke-width="6" opacity=".65"');
  return s+disc(r,r,h,3,"#244661");
};
SIZE.sat1Craft=[70,24,22];
ART.sat1Craft=(w,d,h,o)=>{
  let s=cube(5,10,8,60,4,4,MAT.steel)+cube(25,2,0,20,20,17,mat(o,"sun"))+cyl(35,12,17,7,5,MAT.white);
  for(const a of [0,47]) for(let j=0;j<3;j++) for(let k=0;k<2;k++)
    s+=cube(a+j*8,k*12,10,7,11,2,MAT.navy);
  return s;
};

const [KEPLER,ORBITSHAPE,INCLIN]=(()=>{
  const R=6378, mu=398600.44, tau=2*Math.PI, day=86164, rad=tau/360;
  const {sin,cos,sqrt}=Math, speed=r=>sqrt(mu/r), period=a=>tau*a/speed(a);
  const radius=t=>Math.cbrt(mu*(t/tau)**2), km=x=>num(x)+" km", vel=v=>v.toFixed(2)+" km/s", minutes=a=>(period(a)/60).toFixed(1)+"분";
  const slider=(S,label,key,min,max,step,unit)=>range(label,key,S[key],min,max,step,num(S[key])+unit,min+unit,max+unit);
  const choose=(S,label,key,options)=>picks(label,key,options,S[key]);
  const step=(n,h,b,controls,answer,scene,hud,r)=>({n,h,k:"직접 해보기",legend:SIM,b:"<p>"+b+"</p>",
    c:S=>{const body=answer(S);return ctl(controls(S))+(body.startsWith("<table")?body:"<p>"+body+"</p>");},scene,hud,r});
  const lesson=(id,title,sub,key,init,steps,acts={})=>({id,title,sub,key,legend:SIM,
    init:()=>({step:0,...init}),enter:S=>{S.time=0;},acts,steps,
    goals:steps.map((s,i)=>[s.h,i]),hud:S=>steps[S.step].hud(S)});
  const path=(f,n=120)=>seq(n+1,i=>f(i/n));
  // 긴 축을 화면 가로로 맞춰 등각 투영해요.
  const point=(u,v,z=90)=>[(u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2,z];
  const earth=(r,u=0,air=false)=>part("sat1Earth","earth",...point(u,0).slice(0,2),{z:81,w:2*r,d:2*r,air});
  const sat=([x,y,z],m="sun",id="bus")=>part("sat1Craft",id,x,y,{z,m});
  const dot=(id,[x,y,z],tone="sun",r=6)=>({id,x:x-r,y:y-r,z,w:r*2,d:r*2,h:5,tone,...CYL});
  const wire=(p,tone="mute",over=0)=>({p,tone,over});
  const circle=(r,u=0)=>path(t=>point(u+r*cos(t*tau),r*sin(t*tau)));
  const frame=[point(-265,0),point(265,0),point(0,245),point(0,-245)];
  const circular=(r,angle=0,extra=[],air=false)=>{
    const pos=point(r*cos(angle),r*sin(angle));
    return {B:[earth(80,0,air),sat(pos)],W:[wire(circle(r),"acc"),...extra],V:frame};
  };
  const orbitHud=a=>[["원궤도 속력",vel(speed(a)),1],["주기",minutes(a)]];
  const launch=S=>R+S.height;
  const drop=S=>R-sqrt(R**2-S.span**2);
  // 기존 초기화 함수의 속력·높이 배열은 원래 단계까지만 있어요.
  for(const l of [KEEP["cannon"],KEEP["altitude"]]){
    const n=l.steps.length, enter=l.enter, changed=l.changed;
    l.enter=S=>{if(S.step<n) enter(S);};
    l.changed=(S,key)=>{if(S.step<n) changed(S,key);};
  }
  more(KEEP["cannon"],{init:{height:500,drag:1,span:100},goals:[["높이에 맞춰 쏘기",0],["공기와 지표의 영향",1]],steps:[
    step("출발 높이","대포를 더 높이 올려 봐요","빙판에서 미끄러지듯 옆으로 출발해요. 원을 그리려면 중심 거리 r에 맞춰 속력을 정해요. 지구의 중력 계수를 μ라고 써요.",
      S=>slider(S,"출발 높이","height",0,3000,100," km"),
      S=>"v = √(μ/r) = √(398600 ÷ "+launch(S)+") ≈ <b>"+vel(speed(launch(S)))+"</b>예요.",
      S=>circular(80*launch(S)/R,0,[wire([point(0,0),point(80*launch(S)/R,0)],"solid",1)]),
      S=>orbitHud(launch(S)),"공기와 자전을 뺀 계산이에요. 지구가 물체를 당기는 만유인력은 ‘중력과 운동’ 앱에서 더 살펴봐요."),
    step("공기의 힘","희박한 공기도 발목을 잡아요","자전거를 탈 때 맞바람이 불면 속력이 줄어요. 낮은 궤도에도 공기가 조금 남아 <b>대기 저항</b>이 생겨요.",
      S=>choose(S,"낮은 궤도의 공기","drag",["없다면","있다면"]),
      S=>S.drag?"저항으로 에너지를 잃으면 궤도가 점차 낮아져요.":"다른 방해가 없으면 같은 원을 돌아요.",
      S=>{const sc=circular(145-43*S.drag,1,[wire(circle(145))],S.drag);
        if(S.drag) sc.W.push({...wire([point(86,64),point(146,25)],"bad",1),arrow:1}); return sc;},
      S=>[["저항",S.drag?"있음":"없음"],["궤도 높이",S.drag?"점차 낮아짐":"유지",1]],
      "흰 띠는 공기층, 화살표는 저항 방향이에요. 높이 변화를 크게 그렸어요. 낮아진 원궤도에서는 오히려 더 빨리 돌아요."),
    step("둥근 땅","곧게 가면 땅이 얼마나 멀어질까요?","긴 자를 지구에 살짝 대 보세요. 닿은 곳에서 옆으로 갈수록 자와 땅 사이가 벌어져요.",
      S=>slider(S,"자를 따라 간 거리","span",10,500,10," km"),
      S=>"출발점의 아래 방향으로 재면 땅이 약 <b>"+num(drop(S)*1000)+" m</b> 내려가 있어요.",
      S=>{const u=S.span*.4,p=point(u,-115),q=point(u,-115+drop(S)*5);
        return {B:[dot("tip",p),dot("ground",q,"acc")],W:[wire([point(-205,-115),p],"solid"),
          wire(path(t=>{const x=1000*t-500;return point(x*.4,-115+5*(R-sqrt(R*R-x*x)));}),"acc thick"),wire([p,q],"sun thick")],V:frame};},
      S=>[["지구 반지름",km(R)],["틈",(drop(S)*1000).toFixed(1)+" m",1]],
      "단면에서 틈을 크게 그렸어요. 직각삼각형을 그리면 틈은 반지름에서 √(반지름² − 옆 거리²)을 뺀 값이에요.")
  ]});

  // 한 바퀴 중 지난 시간의 비율에서 케플러 방정식을 풀어요.
  function anomaly(e,t){
    const M=tau*(t%1);
    let E=M;
    for(let j=0;j<9;j++) E-=(E-e*sin(E)-M)/(1-e*cos(E));
    return E;
  }
  const distance=(a,e,t)=>a*(1-e*cos(anomaly(e,t)));
  const vAt=(a,e,t)=>sqrt(mu*(2/distance(a,e,t)-1/a));
  const read=(a,e,t)=>[["중심 거리",km(distance(a,e,t))],["속력",vel(vAt(a,e,t)),1]];
  function ellipse(e,t,opt={}){
    const a=opt.size||205,b=a*sqrt(1-e*e),f=a*e;
    const at=u=>{const E=anomaly(e,u);return point(a*cos(E),b*sin(E));};
    const center=point(f,0),pos=at(t);
    const B=[earth(Math.min(46,(a-f)*.53),f),sat(pos,opt.m)],W=[wire(path(at,180),"acc")];
    if(opt.focus) B.push(dot("focus",point(-f,0),"dark"));
    if(opt.ends) B.push(dot("far",at(.5),"acc"),dot("near",at(0)));
    if(opt.axis) W.push(wire([at(0),at(.5)],"solid",1));
    if(opt.area) for(const mid of [0,.5]){
      const arc=path(u=>at(mid+(u-.5)*opt.area),36);
      W.push(wire([center,...arc,center],"sun thick",1));
      for(let j=2;j<36;j+=3) W.push(wire([center,arc[j]],"sun",1));
    }
    if(opt.trail) for(let i=0;i<16;i++) B.push(dot("tick"+i,at(i/16),"dark",3));
    if(opt.moon) B.splice(1,1,dot("moon",pos,"",15));
    if(opt.ray) W.push(wire([center,pos],"solid",1));
    return {B,W,V:frame};
  }
  const run=()=>playBtn("move","한 바퀴 보기",16);
  const motion={move:(S,dt)=>{if(S.time>=1) S.time=0; S.time=Math.min(1,S.time+dt/10); return S.time<1;}};
  const ecc=S=>S.flat/100, base=18000;
  const kepler=lesson("kepler","행성과 위성의 규칙","같은 시간 동안 위성이 쓸고 간 넓이를 견줘요.","케플러 초점 타원 면적 주기 달",
    {flat:45,slice:10,mult:2,lunar:1,sample:4,mass:0},[
    step("두 초점","핀 두 개와 실로 그리는 길","두 핀에 실 양끝을 묶고 연필로 팽팽하게 당겨 한 바퀴 그리면 <b>타원</b>이에요. 핀 자리를 초점이라고 해요.",
      S=>slider(S,"중심에서 초점까지 (긴 반지름 기준)","flat",10,60,5,"%"),
      S=>"지구는 오른쪽 초점에 있어요. 두 초점 사이는 "+km(2*base*ecc(S))+"예요.",
      S=>ellipse(ecc(S),.19,{focus:true,axis:true}),S=>[["긴 반지름",km(base)],["초점 간격",km(2*base*ecc(S)),1]],
      "케플러가 찾은 첫째 법칙이에요. 행성 궤도에서는 태양이 한 초점에 있어요."),
    step("같은 넓이","짧고 넓게, 길고 좁게","시곗바늘처럼 지구와 위성을 선으로 이어요. 가장 가까운 때와 먼 때를 중심으로 같은 시간씩 움직여 보세요.",
      S=>slider(S,"각 구간의 시간 (주기 기준)","slice",5,20,5,"%"),
      S=>"두 빗금 부분은 각각 타원 넓이의 <b>"+S.slice+"%</b>예요. 짧은 바늘이 더 큰 각을 돌아요.",
      S=>ellipse(.55,S.slice/200,{area:S.slice/100}),S=>[["각 구간",num(period(base)*S.slice/6000)+"분"],["각 넓이",num(Math.PI*base**2*sqrt(1-.55**2)*S.slice/1e8)+"백만 km²",1]],
      "같은 시간 동안 같은 넓이를 쓸고 가요. 이게 케플러의 둘째 법칙이에요."),
    step("빠른 구간","어디에서 점 사이가 벌어질까요?","같은 시간 간격으로 위성 자리에 점을 찍었어요. 점이 멀리 떨어진 곳일수록 빨리 지나가요.",
      run,S=>"한 바퀴의 "+num(S.time*100)+"%가 지났어요. 오른쪽 지구 가까이에서 속력이 가장 커요.",
      S=>ellipse(.55,S.time,{trail:true,ray:true}),S=>read(base,.55,S.time),"한 바퀴를 화면에서 10초로 줄였어요. 실제 주기는 "+minutes(base)+"이에요."),
    step("거리와 주기","거리가 두 배면 시간도 두 배일까요?","작은 원의 반지름은 8,000 km예요. 바깥 원의 반지름을 바꿔 두 주기를 견줘요.",
      S=>pickN("반지름 비","mult",[2,3,4],S.mult,"배"),
      S=>"주기의 제곱은 반지름의 세제곱에 비례해요. 주기는 √("+S.mult+"³) ≈ <b>"+sqrt(S.mult**3).toFixed(2)+"배</b>예요.",
      S=>({B:[earth(29),sat(point(55,0)),sat(point(-55*S.mult,0),"green","outer")],W:[wire(circle(55)),wire(circle(55*S.mult),"acc")],V:frame}),
      S=>[["안쪽",minutes(8000)],["바깥쪽",minutes(8000*S.mult),1]],"같은 천체를 도는 물체끼리 비교하는 셋째 법칙이에요. 타원에서는 긴 반지름을 써요."),
    step("달의 한 달","달도 같은 식으로 돌아요","달 궤도의 긴 반지름은 약 384,400 km예요. 달도 지구를 당겨요. 두 천체의 중력 계수를 더해 보세요.",
      S=>choose(S,"계산에 넣을 중력","lunar",["지구만","지구와 달"]),
      S=>"주기 2π√(a³/μ)에 넣으면 약 <b>"+(period(384400)/86400/sqrt(1+S.lunar*4903/mu)).toFixed(2)+"일</b>이에요.",
      S=>ellipse(.055,.15,{moon:true,ray:!!S.lunar,axis:!S.lunar}),
      S=>[["긴 반지름",km(384400)],["중력 계수 합",num(mu+4903*S.lunar)+" km³/s²",1]],
      "달의 중력 계수는 약 4,903 km³/s²예요. 별을 기준으로 잰 실제 주기는 약 27.3일이에요. 태양의 영향도 받아요."),
    step("위성 한 대","주기를 재서 궤도를 알아내요","위성이 가장 가까운 곳에 돌아올 때마다 초시계를 눌러요. 한 바퀴 시간을 알면 긴 반지름 a를 거꾸로 구할 수 있어요.",
      S=>slider(S,"측정한 주기","sample",3,12,1,"시간"),
      S=>"a = ∛(μT²/4π²) ≈ <b>"+km(radius(S.sample*3600))+"</b>예요. T는 초로 바꿔 넣어요.",
      S=>ellipse(.2,.32,{axis:true,size:radius(S.sample*3600)/125}),
      S=>[["주기",num(S.sample*3600)+"초"],["긴 반지름",km(radius(S.sample*3600)),1]],"주기만으로는 타원이 얼마나 길쭉한지 알 수 없어요. 그림에서는 모양을 고정했어요."),
    step("짐의 무게","짐을 실으면 뒤처질까요?","똑같은 높이에서 같은 속력으로 옆으로 출발해요. 위성에 짐을 실어 질량만 바꿔 보세요.",
      S=>choose(S,"위성 질량","mass",["10 kg","1,000 kg"]),
      S=>"주기 식에 위성 질량이 없어요. 어느 쪽이든 한 바퀴에 <b>"+minutes(8000)+"</b> 걸려요.",
      S=>{const sc=circular(170); if(S.mass) sc.B.push(part("pack","cargo",...point(170,0).slice(0,2),{z:112}));return sc;},
      S=>[["질량",S.mass?"1,000 kg":"10 kg"],["주기",minutes(8000),1]],"위성의 질량이 지구에 비해 아주 작고 공기 저항을 무시할 때예요.")
  ],motion);

  const heights=[400,2000,20200,35786], selected=S=>R+heights[S.row];
  const limit=S=>radius(S.hours*3600)-R;
  more(KEEP["altitude"],{init:{row:1,days:1,hours:6},goals:[["높이별 표 읽기",0],["관측 시간에 맞추기",2]],steps:[
    step("높이별 표","네 궤도를 한눈에 비교해요","높이를 고르고 표에서 속력과 주기를 함께 읽어 보세요. 그림의 원 사이 간격은 알아보기 쉽게 조절했어요.",
      S=>choose(S,"높이 (km)","row",heights.map(num)),
      S=>table(["높이 (km)","km/s","주기 (분)"],heights.map((h,i)=>[(i===S.row?"◆ ":"")+num(h),speed(R+h).toFixed(2),(period(R+h)/60).toFixed(1)])),
      S=>circular(110+38*S.row,0,heights.flatMap((_,i)=>i===S.row?[]:[wire(circle(110+38*i))])),
      S=>orbitHud(selected(S))),
    step("우주정거장","며칠 동안 몇 바퀴 돌까요?","국제우주정거장이 높이 400 km에서 원을 그린다고 해 봐요. 하루 86,400초를 한 바퀴에 걸리는 초로 나눠요.",
      S=>slider(S,"지난 시간","days",1,7,1,"일"),
      S=>S.days+"일 동안 약 <b>"+(86400*S.days/period(R+400)).toFixed(1)+"바퀴</b> 돌아요.",
      S=>{const sc=circular(160,tau*86400*S.days/period(R+400));sc.B.push(part("clock","watch",-154,154,{z:65,t:S.days/7}));return sc;},
      S=>orbitHud(R+400),"실제 높이는 조금씩 달라져요. 대기 저항으로 낮아진 궤도를 가끔 다시 올려요."),
    step("높이의 한계","정해진 시간 안에 돌려면?","한 바퀴에 걸리는 시간을 정했어요. 이 시간 안에 한 바퀴를 마칠 수 있는 가장 높은 원궤도를 찾아봐요.",
      S=>slider(S,"허용 시간","hours",2,24,1,"시간"),
      S=>"최대 높이는 약 <b>"+km(limit(S))+"</b>예요. 더 높이면 시간 안에 한 바퀴를 못 돌아요.",
      S=>circular(102+limit(S)/300,0,[wire(circle(102))]),
      S=>[["최대 높이",km(limit(S)),1],["그때 속력",vel(speed(R+limit(S)))]],
      "정지궤도보다 높아도 지구를 돌 수 있어요. 아주 멀어지면 달과 태양이 끌어당기는 효과도 따져야 해요.")
  ]});

  const end=S=>S.side/2, shape=S=>S.roundness/100;
  const rp=R+1000, ratio=S=>1+S.boost/100, stretch=S=>ratio(S)**2-1;
  const sync=S=>S.precise?day:86400;
  const shapeLesson=lesson("orbitshape","원과 타원 궤도","속력을 바꿔 타원을 만들고 목적에 맞는 궤도를 찾아요.","근지점 원지점 이심률 몰니야 정지궤도",
    {side:0,roundness:40,boost:10,slot:1,kind:0,precise:1,job:0,orbit:0},[
    step("가까운 끝","지구에서 가장 먼 곳을 찾아요","달걀 모양처럼 길쭉한 궤도에서 지구와 가장 가까운 곳을 <b>근지점</b>, 가장 먼 곳을 <b>원지점</b>이라고 해요.",
      S=>choose(S,"위성을 놓을 자리","side",["근지점","원지점"]),
      S=>"지구 반지름을 빼면 지표에서 "+km(distance(base,.5,end(S))-R)+" 높이예요.",
      S=>ellipse(.5,end(S),{ends:true,ray:true}),S=>read(base,.5,end(S)),"원에서는 높이가 같아서 어느 한 점만 가장 가깝다고 할 수 없어요."),
    step("이심률","원을 얼마나 늘일까요?","타원의 길쭉한 정도를 <b>이심률</b> e로 나타내요. 긴 반지름 a를 고정하면 두 끝의 중심 거리는 a(1−e), a(1+e)예요.",
      S=>range("이심률","roundness",S.roundness,0,60,5,shape(S).toFixed(2),"0","0.60"),
      S=>shape(S)?"두 끝의 높이 차는 <b>"+km(2*base*shape(S))+"</b>예요. 주기는 그대로예요.":"초점이 가운데에서 겹쳐 원이 돼요.",
      S=>ellipse(shape(S),.27,{axis:true,ends:true}),S=>[["가까운 높이",km(base*(1-shape(S))-R)],["먼 높이",km(base*(1+shape(S))-R)],["주기",minutes(base),1]]),
    step("속력 바꾸기","옆으로 더 빠르게 출발해요","높이 1,000 km에서 원궤도 속력보다 얼마나 빠르게 출발할지 정해요. 출발 속력과 원궤도 속력의 비를 제곱하고 1을 빼면 이심률이에요.",
      S=>slider(S,"더할 속력 비율","boost",0,30,1,"%")+run(),
      S=>"출발 "+vel(speed(rp)*ratio(S))+", 이심률 <b>"+stretch(S).toFixed(3)+"</b>예요. "+(S.boost?"먼 쪽에서 느려져요.":"일정한 속력으로 돌아요."),
      S=>ellipse(stretch(S),S.time,{ray:true,trail:true}),S=>read(rp/(1-stretch(S)),stretch(S),S.time),
      "중심 거리 r과 긴 반지름 a를 알면 어느 자리에서든 속력 √(μ(2/r − 1/a))을 구할 수 있어요. 한 바퀴를 10초로 줄였어요."),
    step("몰니야","북쪽 하늘에 오래 머물러요","<b>몰니야 궤도</b>는 북반구 쪽에 먼 끝을 둔 기울어진 타원이에요. 반나절쯤 걸리는 한 바퀴를 네 구간으로 나눠 봐요.",
      S=>choose(S,"근지점을 지난 뒤","slot",["시작","¼바퀴 시간","½바퀴 시간","¾바퀴 시간"]),
      S=>"왼쪽 먼 끝 주변에 점이 몰려 있어요. 그만큼 오래 머물러 북쪽 높은 위도에서 통신하기 좋아요.",
      S=>ellipse(.74,S.slot/4,{trail:true,ends:true}),S=>read(radius(day/2),.74,S.slot/4),
      "궤도 면을 펼쳐 그렸어요. 대표적인 기울기는 약 63.4°이고 이심률은 약 0.74예요."),
    step("정지 조건","하루에 한 번 돌면 충분할까요?","적도 위 지상국에서 위성을 바라봐요. 원을 한 바퀴 도는 시간은 지구 자전과 같아요. 방향을 바꿔 보세요.",
      S=>choose(S,"적도 위 진행 방향","kind",["동쪽","서쪽"]),
      S=>S.kind?"서로 반대로 돌아 자전의 ¼이 지나면 지구 반대편에 있어요.":"같은 방향과 각속도로 돌아 지상국 위에 머물러요.",
      S=>{const sign=S.kind?-1:1;const sc=circular(190,-sign*tau/4,[wire([point(0,-76),point(0,-200)],"solid",1)]);
        sc.B.push(dot("town",point(0,-72)));return sc;},
      S=>[["자전 ¼ 뒤",S.kind?"반대편":"머리 위",1]],"적도면에서 동쪽으로 도는 원궤도여야 해요. 기울어지면 위성이 남북으로 움직여 보여요."),
    step("높이 계산","하루를 몇 초로 넣을까요?","시계로 잰 하루는 24시간이에요. 먼 별을 기준으로 지구가 한 바퀴 도는 <b>항성일</b>은 약 23시간 56분이에요.",
      S=>choose(S,"주기 T","precise",["24시간","항성일"]),
      S=>"∛(μT²/4π²)에서 지구 반지름을 빼면 약 <b>"+km(radius(sync(S))-R)+"</b>예요.",
      S=>circular(194,tau*(day/sync(S)-1)*30,[wire([point(0,0),point(215,0)],"solid",1)]),
      S=>[["주기",num(sync(S))+"초"],["30항성일 뒤 차이",(10800*(1-day/sync(S))).toFixed(1)+"°",1]],
      "중심에서 뻗은 기준선과 위성을 비교해요. 24시간을 쓰면 매일 조금씩 서쪽으로 밀려요."),
    step("쓰임 고르기","안테나를 어디로 향할까요?","정지 위성은 극지방에서 지평선 아래로 숨을 수 있어요. 지역과 안테나 조건을 보고 알맞은 궤도를 골라요.",
      S=>choose(S,"통신할 곳","job",["적도 고정 안테나","북극 기지"])+choose(S,"궤도","orbit",["정지","몰니야"]),
      S=>(S.job===S.orbit?"<b>잘 골랐어요.</b> ":"다른 궤도도 살펴보세요. ")+(S.job?"북극에서는 북쪽 높이 뜨는 위성이 필요해요.":"고정 안테나는 위성이 같은 방향에 있어야 해요."),
      S=>S.orbit?ellipse(.74,.5,{trail:true}):circular(195,0,[wire([point(0,0),point(195,0)],"solid",1)]),
      S=>[["궤도",S.orbit?"긴 타원":"적도 위 원"],["하늘에서",S.orbit?"이동":"정지",1]],
      "몰니야 위성 한 대가 줄곧 북쪽에 있지는 않아요. 여러 대가 번갈아 맡을 수 있어요.")
  ],motion);

  const shift=h=>360*period(R+h)/day;
  const laps=h=>86400/period(R+h);
  const reach=i=>Math.min(i,180-i);
  function tilted(i,t,axis=false){
    const a=i*rad;
    const at=u=>point(186*cos(tau*u),-186*sin(tau*u)*cos(a),90+186*sin(tau*u)*sin(a));
    const W=[wire(circle(198)),wire(path(at),"acc thick"),wire([point(0,0),at(t)],"sun",1)];
    if(axis) W.push(wire([point(0,0,-60),point(0,0,240)],"solid",1));
    return {B:[earth(85),sat(at(t))],W,V:[...frame,point(0,0,300),point(0,0,-120)]};
  }
  // 지도에서 경도 경계를 건널 때 선을 끊어요.
  function map(i,h,n,spin=true,lat=null){
    const xy=(x,y)=>point(1.43*x,0,90+y*1.6);
    const W=[], B=[];
    for(let x=-180;x<=180;x+=60) W.push(wire([xy(x,-90),xy(x,90)]));
    for(let y=-90;y<=90;y+=30) W.push(wire([xy(-180,y),xy(180,y)],y?"mute":"solid"));
    if(lat!==null) W.push(wire([xy(-180,lat),xy(180,lat)],"sun thick"));
    for(let j=0;j<n;j++){
      let p=[];
      const flush=()=>{if(p.length>1) W.push(wire(p,j===0?"acc thick":j===1?"sun thick":"solid"));p=[];};
      for(let k=0;k<=360;k++){
        const a=k*rad;
        const lon=Math.atan2(sin(a)*cos(i*rad),cos(a))/rad-(spin?shift(h)*(j+k/360):0);
        const q=xy((lon+900)%360-180,Math.asin(sin(i*rad)*sin(a))/rad);
        if(p.length&&Math.abs(p.at(-1)[0]-q[0])>165) flush();
        p.push(q);
      }
      flush();
      B.push(dot("node"+j,xy(spin?-j*shift(h):0,0),"sun",5));
    }
    const L=[[-180,90,"서경 180°"],[180,90,"동경 180°"],[0,-90,"남위 90°"]].map(([x,y,text],j)=>{
      const [u,v,z]=xy(x,y);return {id:"label"+j,x:u,y:v,z,dy:j===2?25:-25,text};
    });
    return {B,W,L};
  }
  const tilt=S=>slider(S,"기울기","inc",0,110,5,"°");
  const high=S=>slider(S,"높이","level",400,1600,100," km");
  const info=h=>[["주기",minutes(R+h)],["한 바퀴 뒤 서쪽으로",shift(h).toFixed(1)+"°",1]];
  const latitudes=[15,35,65];
  const count=S=>S.inc===latitudes[S.band]?1:reach(S.inc)>latitudes[S.band]?2:0;
  const incl=lesson("inclin","궤도 기울기와 지상 궤적","지구가 돌아가는 동안 위성 바로 아래에 선을 그려요.","경사각 극궤도 적도 궤도 지상 궤적 태양동기",
    {pole:0,inc:55,spin:1,level:700,sun:1,band:1,turns:2},[
    step("두 고리","허리띠처럼, 머리띠처럼","지구 허리에 두른 고리가 <b>적도 궤도</b>예요. 두 극을 지나는 고리는 극궤도예요. 세로선은 자전축이에요.",
      S=>choose(S,"고리를 놓을 방향","pole",["적도","두 극"]),
      S=>S.pole?"북극과 남극 위를 번갈아 지나가요.":"위성 바로 아래는 계속 적도예요.",
      S=>tilted(S.pole*90,.21,true),S=>[["기울기",S.pole?"90°":"0°",1]]),
    step("기울이기","얼마나 북쪽까지 갈까요?","적도면과 궤도면이 이루는 각을 <b>궤도 경사각</b>이라고 해요. 동쪽으로 도는 적도 궤도를 0°로 잡아요.",
      S=>tilt(S)+run(),S=>"남북으로 위도 <b>"+reach(S.inc)+"°</b>까지 가요. "+(S.inc>90?"90°를 넘으면 서쪽으로 돌아요.":"90°에서 두 극을 지나요."),
      S=>tilted(S.inc,S.time),S=>[["현재 위도",(Math.asin(sin(S.inc*rad)*sin(tau*S.time))/rad).toFixed(1)+"°",1]],
      "원궤도에서 위성 바로 아래 점을 따라가요. 카메라로 옆을 보는 범위는 빼고 생각해요."),
    step("움직이는 땅","같은 길 아래 땅이 바뀌어요","위성 바로 아래 점을 지도에 이은 선이 <b>지상 궤적</b>이에요. 두 바퀴 동안 북쪽으로 적도를 건너는 지점을 비교해요.",
      S=>choose(S,"지구 자전","spin",["멈추기","돌리기"]),
      S=>S.spin?"지구가 동쪽으로 돌아 다음 점은 서쪽으로 <b>"+shift(700).toFixed(1)+"°</b> 옮겨 가요.":"지구를 멈추면 두 선이 포개져요.",
      S=>map(55,700,2,S.spin),S=>[["높이","700 km"],["서쪽 이동",(S.spin*shift(700)).toFixed(1)+"°",1]],
      "이동 각도는 360° × 주기 ÷ 항성일이에요. 궤도면이 그대로라고 봤어요. 지도 양 끝은 이어져요."),
    step("하루 몇 번","높이로 하루 바퀴 수를 정해요","한 바퀴가 길어질수록 그동안 지구가 더 많이 돌아요. 높이를 올리며 지도 위 세 줄의 간격을 보세요.",
      high,S=>"24시간을 주기로 나누면 하루 약 <b>"+laps(S.level).toFixed(2)+"바퀴</b>예요.",
      S=>map(55,S.level,3),S=>info(S.level),"바퀴 수만큼 같은 도시 위를 지나는 건 아니에요. 다음 바퀴는 다른 경도를 지나요."),
    step("같은 햇빛","매번 비슷한 햇빛 아래 찍어요","운동장 그림자를 비교하려면 비슷한 시각에 찍어야 해요. <b>태양동기 궤도</b>는 같은 방향으로 적도를 지날 때 현지 태양시를 맞춰요.",
      S=>choose(S,"궤도면 방향","sun",["별 기준 고정","태양 따라 회전"]),
      S=>S.sun?"태양을 따라 하루 약 "+(360/365.24).toFixed(2)+"°씩 궤도면이 돌아요.":"지구가 태양을 공전하면서 햇빛을 받는 방향이 달라져요.",
      S=>{const sc=tilted(98,.35,true);const a=S.sun?tau/4:0;sc.W.push(wire([point(-220*cos(a),-220*sin(a)),point(220*cos(a),220*sin(a))],"sun thick",1));return sc;},
      S=>[["약 ¼년 뒤 면의 회전",S.sun?"90°":"0°",1]],
      "노란 지름은 약 ¼년 뒤 궤도면과 적도면이 만나는 선이에요. 지구의 적도 쪽이 불룩해서 생기는 효과를 이용해요."),
    step("위도선 통과","북위 35°를 몇 번 만날까요?","노란 가로선이 고른 위도예요. 한 바퀴 동안 북쪽으로 올라갈 때와 내려올 때 각각 만나는지 세어 보세요.",
      S=>tilt(S)+choose(S,"북위","band",["15°","35°","65°"]),
      S=>["그 위도까지 닿지 않아요.","가장 북쪽에서 한 번 닿아요.","올라가며 한 번, 내려오며 한 번 만나요."][count(S)],
      S=>map(S.inc,700,1,true,latitudes[S.band]),S=>[["최고 위도",reach(S.inc)+"°"],["한 바퀴에",count(S)+"번",1]],
      "같은 위도에서도 경도는 달라요. 특정 도시 위를 지나는지 알려면 경도도 맞아야 해요."),
    step("지도 그리기","세 바퀴의 발자국을 겹쳐 봐요","앞에서 고른 높이를 그대로 써요. 기울기로 선의 높낮이를 바꾸고 바퀴를 늘리며 출발점이 옮겨 가는 방향을 확인해요.",
      S=>tilt(S)+pickN("그릴 바퀴 수","turns",[1,2,3],S.turns,"바퀴"),
      S=>"첫 출발점에서 마지막 출발점까지 서쪽으로 <b>"+((S.turns-1)*shift(S.level)).toFixed(1)+"°</b> 옮겨 가요.",
      S=>map(S.inc,S.level,S.turns),S=>[["높이",km(S.level)],["남북 한계",reach(S.inc)+"°",1]],
      "맨 위는 북극, 가운데는 적도예요. 극에서는 경도가 하나로 정해지지 않아 지도에서 선이 갑자기 꺾여 보여요.")
  ],motion);
  return [kepler,shapeLesson,incl];
})();
