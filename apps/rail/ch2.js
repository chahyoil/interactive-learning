"use strict";
// 선로를 따라 침목, 레일, 차체 순으로 그려요. 굽힘과 높이는 확대했어요.
SIZE.rail2Track=[480,200,110];
ART.rail2Track=(w,d,h,o)=>{
  const {bend=0,ramp=0,fork=0,branch=0,slope=0,crest=0,bank=0}=o;
  const ink=MAT.navy[2], gold=MAT.sun[1], blue=MAT.acc[1];
  let svg="";
  // 완화 구간에서 휘는 정도를 일정하게 늘린 작은 각도 근사
  function point(t,a=0,z=0,path=branch){
    const u=Math.max(0,t-90), l=Math.min(u,ramp), v=u-l;
    const f=ramp?l**3/(6*ramp)+l*v/2+v*v/2:u*u/2;
    const y=155-(fork?path*fork:bend)*f/760;
    return [t,y+a,10+z+slope*(crest?Math.min(t,240):t)+bank*Math.min(1,u/(ramp||1))*(a+20)/40];
  }
  const stroke=(p,c,b)=>svg+=line(p,c,b);
  function track(j){
    const start=j?90:0;
    for(let t=start;t<=480;t+=20){
      const a=j?Math.min(1,(t-90)/180):1;
      if(j&&a<.5) continue;
      stroke([point(t,-32,-6,j),point(t,32,-6,j)],MAT.steel[2],10);
      stroke([point(t,-32,-3,j),point(t,32,-3,j)],MAT.steel[0],6);
    }
  }
  track(0); if(fork) track(1);
  if(o.bridge) for(let t=40;t<480;t+=80){
    const top=point(t)[2]-10;
    svg=cube(t-9,134,-65,18,42,top+65,MAT.steel)+svg;
  }
  if(o.hill) svg=pg([[100,126,0],[220,126,126],[350,126,0]],MAT.green[1])+svg;
  function rails(j){
    for(const a of [-20,20]){
      const p=seq(49,i=>point(i*10,a,0,j)).slice(j?9:0);
      if(fork&&((j&&a===20)||(!j&&a===-20))){
        const gap=o.block?10:(j===branch?0:14);
        for(let i=0;i<11;i++) p[i][1]+=(j?-1:1)*gap*(1-i/11);
      }
      stroke(p,ink,7);
      stroke(p.map(([x,y,z])=>[x,y,z+2]),fork?(branch===j&&!o.block?gold:MAT.steel[1]):a>0?gold:blue,3);
    }
  }
  rails(0); if(fork) rails(1);
  if(o.mode){
    stroke([point(0,0,5),point(480,0,5)],ink,5);
    if(o.mode===1) for(let t=0;t<480;t+=12) stroke([point(t,-6,7),point(t,6,7)],gold,4);
    else svg+=cyl(...point(470,0,7),15,10,MAT.sun);
  }
  if(fork){
    svg+=cube(76,184,0,42,22,17,MAT.navy)+disc(96,195,18,6,o.block?MAT.bad[1]:MAT.green[1]);
    stroke([[96,184,9],point(96,branch?20:6,3)],ink,4);
    if(o.ice) for(let i=0;i<6;i++) svg+=cyl(90+i*6,138+i%2*6,12,6,7,MAT.white);
    if(o.heat) stroke([[72,126,10],[150,126,10]],MAT.bad[1],5);
  }
  for(const t of o.cars||[]){
    const p=(u,a,z)=>point(t+u,a,z);
    const face=(ps,c)=>svg+=pg(ps.map(q=>p(...q)),c);
    for(const u of [-22,22]) for(const a of [-20,20]){
      const [x,y,z]=p(u,a,9), [cx,cy]=P(x,y,z);
      svg+='<circle cx="'+cx+'" cy="'+cy+'" r="8" fill="'+ink+'"/><circle cx="'+cx+'" cy="'+cy+'" r="3" fill="#bfcede"/>';
    }
    const m=MAT[o.paint||"acc"];
    face([[-35,25,14],[35,25,14],[35,25,53],[-35,25,53]],m[1]);
    face([[35,25,14],[35,-25,14],[35,-25,53],[35,25,53]],m[2]);
    face([[-35,25,53],[35,25,53],[35,-25,53],[-35,-25,53]],MAT.white[0]);
    for(let u=-29;u<26;u+=16) face([[u,25,32],[u+11,25,32],[u+11,25,46],[u,25,46]],ink);
    face([[35,-19,30],[35,19,30],[35,19,47],[35,-19,47]],ink);
    stroke([p(-34,25,23),p(34,25,23),p(35,-24,23)],"#fff",3);
    for(const a of [-15,15]) stroke([p(35,a,19),p(35,a,22)],gold,5);
  }
  if(o.hill) svg+=pg([[100,190,0],[220,190,126],[350,190,0],[285,190,0],[245,190,87],[205,190,87],[170,190,0]],MAT.green[0]);
  if(o.trail) for(let t=60;t<=270;t+=30)
    stroke([point(t,0,6),point(t+12,0,6)],blue,5);
  if(o.mark) stroke([point(o.mark,-36,5),point(o.mark,36,5)],MAT.bad[1],5);
  return svg;
};

// 정면에서 본 객실. 가로 길이와 높이를 화면 좌표에 맞춰요.
SIZE.rail2Cab=[210,210,300];
ART.rail2Cab=(w,d,h,o)=>{
  const a=o.rise*.0018,b=a+o.lean, ink=MAT.navy[2];
  const pt=(u,v,k=a)=>{const x=105+(u*Math.cos(k)-v*Math.sin(k))/(2*C);return [x,210-x,52+v*Math.cos(k)+u*Math.sin(k)]};
  const rect=(x,y,w,h,c,k)=>pg([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(q=>pt(...q,k)),c);
  let s=rect(-148,-18,296,17,MAT.steel[1])+rect(-115,19,230,10,ink);
  for(const i of [-1,1]){
    s+=rect(i*98-9,-2,18,12,o.load===i?MAT.sun[1]:ink)+rect(i*98-13,10,26,30,MAT.navy[0]);
    if(o.press) s+=rect(i*98-30,-37,60,12+i*o.load*7,MAT.sun[1]);
  }
  s+=rect(-132,39,264,157,MAT.acc[1],b)+rect(-115,84,230,96,ink,b)+rect(-132,63,264,10,"#fff",b);
  for(const i of [-1,1]) s+=rect(i*99-10,49,20,9,MAT.sun[0],b);
  const u=o.pull*52;
  s+=line([pt(0,88,b),pt(u,137,b)],"#fff",15);
  const [x,y]=P(...pt(u,154,b));
  s+='<circle cx="'+x+'" cy="'+y+'" r="14" fill="#f7ce9e"/>';
  if(o.pull){
    const end=Math.sign(u)*(56+Math.abs(u)), n=Math.sign(u)*10;
    s+=line([pt(0,213,b),pt(end,213,b)],MAT.sun[1],6)+pg([[end,213],[end-n,222],[end-n,204]].map(q=>pt(...q,b)),MAT.sun[1]);
  }
  return s;
};

const [CANT,TRANS,SWITCH,GRADE]=(()=>{
  const slide=(S,label,key,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(S,label,key,list)=>picks(label,key,list,S[key]);
  const road=(opts,label)=>{
    const b=part("rail2Track","track",0,0,opts);
    return {B:[b],L:[under(b,label)],V:opts.bridge?[[240,100,-70]]:[]};
  };
  const lesson=(id,title,sub,key,defaults,view,items)=>({
    id,title,sub,key,legend:SIM+" 굽힘과 기울기는 키워 그렸어요.",
    init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
    goals:items.map(([n],i)=>[n,i]),hud:S=>view(S).hud,
    steps:items.map(([n,h,b,control,r])=>({n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",r,
      ...(control?{c:S=>ctl(control(S))+"<p>"+view(S).note+"</p>"}:{}),scene:S=>view(S).scene}))
  });
  {
    const old=KEEP["curve"],section=old.steps[1].scene;
    const gap=S=>150/S.rad, need=S=>6900/S.rad;
    function scene(S){
      const shift=Math.min(5,need(S)), cut=section({...S,shift});
      const B=cut.B.map(b=>({...b,x:b.x*.63-185,y:b.y*.63+65,z:b.z*.63,w:b.w*.63,d:b.d*.63,h:b.h*.63}));
      B.push(part("rail2Track","track",145,-80,{bend:250/S.rad,cars:[240+36000/S.rad]}));
      return {B,L:[{id:"ax",x:-185,y:65,z:125,dy:-25,text:"축 이동 "+shift.toFixed(1)+" mm"},
        {id:"tr",x:205,y:-80,z:0,dy:140,text:"노랑 · 바깥 레일"}]};
    }
    const control=S=>ctl(slide(S,"곡선 반지름","rad",300,2400,100," m"));
    more(old,{init:{rad:1000},goals:[["두 레일의 길이 차",0],["바퀴가 맞출 수 있는 범위",1]],steps:[
      {n:"두 길",k:"직접 해보기",h:"바깥 바퀴가 얼마나 더 갈까요?",legend:SIM,
       b:"<p>육상 트랙처럼 바깥길이 더 길어요. 두 바퀴가 닿는 곳의 간격을 1.5 m로 잡고 선로 한가운데를 따라 100 m 가 볼까요?</p>",
       c:S=>control(S)+`<p>두 길의 차는 100 × 1.5 ÷ ${S.rad} ≈ <b>${(gap(S)*100).toFixed(1)} cm</b>예요. 반지름이 작을수록 차이가 커져요.</p>`,
       hud:S=>[["가운데 길","100 m"],["두 길의 차",(gap(S)*100).toFixed(1)+" cm",1]],scene},
      {n:"급한 곡선",k:"직접 해보기",h:"둘레 차이만으로 돌 수 있을까요?",legend:SIM,
       b:"<p>두 길의 비율에 맞춰 구르려면 바퀴 반지름 차가 460 × 1.5 ÷ 곡선 반지름만큼 필요해요. 축은 5 mm까지만 옮겨 볼게요.</p>",
       c:S=>control(S)+`<p>필요한 차는 <b>${(need(S)/10).toFixed(2)} mm</b>예요. ${need(S)>5?"낼 수 있는 0.5 mm를 넘어서 조금씩 미끄러져야 해요.":"원뿔 모양만으로도 거리를 맞출 수 있어요."}</p>`,
       r:"실제 바퀴의 모양과 턱이 닿기까지의 틈은 열차마다 달라요.",
       hud:S=>[["필요한 축 이동",need(S).toFixed(1)+" mm",1],["모형 한계","5 mm"]],scene}
    ]});
  }

  const speed=S=>slide(S,"속도","km",36,108,9," km/h");
  function cab(S){
    const i=S.step,R=i===2||i===6?S.radius:1000;
    const km=i===4?108:i===5?108:S.km, v=km/3.6;
    const target=1500*v*v/(9.8*R);
    const rise=[0,S.mm,target,1500*625/9800,S.mm,80,100][i];
    const lean=i===5?S.tilt*.05:0;
    const pull=v*v/R-9.8*(rise/1500+lean);
    const load=Math.abs(pull)<.005?0:Math.sign(pull);
    const dir=load>0?"바깥쪽":load<0?"안쪽":"균형";
    const limit=3.6*Math.sqrt(R*(9.8*rise/1500+.4));
    const label=[dir,"바깥 레일 +"+rise+" mm","균형 높이 "+target.toFixed(1)+" mm",load?dir+"에 더 큰 힘":"고르게 눌려요",dir,S.tilt?"객실을 더 기울여요":"선로만 기울여요","반지름 "+R+" m"][i];
    const b=part("rail2Cab","cab",0,0,{rise,lean:lean*2,pull,load,press:i===3});
    return {scene:{B:[b],L:[above(b,label),under(b,"왼쪽은 안쪽 · 오른쪽은 바깥쪽")]},
      hud:[["속도",km+" km/h"],i===6?["모형 상한",limit.toFixed(1)+" km/h",1]:["높이 차",rise.toFixed(1)+" mm",1]],
      note:[
        "속도를 두 배로 올리면 바깥으로 쏠리는 정도는 네 배가 돼요.",
        load?"지금은 "+dir+"으로 쏠려요. 96 mm 가까이 맞춰 보세요.":"거의 균형이 맞아요.",
        `1500 × 25² ÷ 9.8 ÷ ${R} ≈ <b>${target.toFixed(1)} mm</b>예요.`,
        load?dir+" 레일이 더 세게 눌려요. 시속 90 km에서 균형이 맞아요.":"두 레일이 비슷한 힘을 받아요.",
        `몸이 느끼는 옆 가속도는 ${dir}으로 <b>${Math.abs(pull).toFixed(2)} m/s²</b>예요.`,
        `객실에서 느끼는 쏠림은 약 ${Math.abs(pull).toFixed(2)} m/s²예요. 레일 높이는 그대로예요.`,
        `상한은 약 <b>${limit.toFixed(1)} km/h</b>예요. 시속 90 km는 이 값${limit<90?"을 넘어요.":"보다 낮아요."}`
      ][i]};
  }
  const radius=S=>slide(S,"반지름","radius",700,1500,100," m");
  const cant=lesson("cant","곡선에서 기울이기","바깥 레일을 얼마나 높이면 몸이 편할까요?","캔트 균형 틸팅 제한 속도",
    {km:90,mm:60,radius:1000,tilt:0},cab,[
    ["바깥 쏠림","버스가 돌 때처럼 몸이 쏠려요","몸은 곧장 가려는데 열차는 안쪽으로 돌아요. 반지름 1000 m인 평평한 곡선에서 속도를 바꿔 보세요.",speed,"‘힘과 운동’에서 다루는 원운동처럼 안쪽으로 필요한 가속도는 초속의 제곱을 반지름으로 나눈 값이에요."],
    ["캔트","바깥 레일을 높여 보세요","자전거로 돌 때처럼 <b>안쪽으로 기울여 쏠림을 받아내요.</b> 두 레일의 높이 차를 캔트라고 해요. 시속 90 km로 돌아요.",S=>slide(S,"캔트","mm",0,120,4," mm")],
    ["속도와 짝","같은 속도라도 높이가 달라요","초속 25 m로 달려요. 레일 중심 간격 1500 mm에 초속의 제곱을 곱하고 중력 가속도와 반지름으로 나눠 균형 높이를 어림해요.",radius],
    ["레일의 짐","어느 레일이 더 눌릴까요?","시속 90 km에 맞춰 바깥을 약 96 mm 높였어요. 더 느린 열차와 빠른 열차를 보내 보세요. 아래 노란 막대는 누르는 힘을 보여 줘요.",speed,"여러 종류의 열차가 함께 다니면 빠른 열차와 느린 열차 양쪽을 생각해 높이를 정해요."],
    ["승객의 몸","손잡이에 기대는 힘이 달라요","시속 108 km에서 바깥 쏠림은 0.9 m/s²예요. 여기서 바닥 기울기가 받아 주는 몫인 9.8 × 높이 차 ÷ 1500을 빼요.",S=>slide(S,"높이 차","mm",0,120,10," mm")],
    ["기우는 차","객실만 더 기울여 봐요","카메라가 수평을 잡듯 <b>틸팅 열차</b>는 곡선에 맞춰 객실을 안쪽으로 기울여요. 캔트 80 mm인 길에서 비교해 보세요.",S=>choose(S,"객실","tilt",["그대로","약 3° 기울이기"]),"객실을 기울여도 바퀴가 곡선을 도는 데 필요한 힘은 여전히 레일이 대 줘야 해요."],
    ["속도 제한","쏠림에 한도를 정해 봐요","캔트 100 mm에 바깥 쏠림을 0.4 m/s²까지 허용하는 모형이에요. 두 몫을 더한 가속도에 반지름을 곱하고 제곱근을 구하면 초속이 나와요.",radius,"연습용 한도예요. 실제 제한 속도는 선로 상태와 차량 특성 등도 따져 정해요."]
  ]);

  function transition(S){
    const i=S.step,v=S.km/3.6, len=i===0?0:i===3?v*5:i===4?S.draw*60:S.len;
    const sec=len/v, rate=sec?v*v/1000/sec:0, u=i===1?S.pos/100:1;
    const end=90+len, t=90+len*u;
    const label=i===1?(u?"반지름 "+num(1000/u)+" m":"직선"):i===5?"높이 차 "+S.pos+" mm":len?"완화 구간 "+len+" m":"곧바로 곡선";
    return {scene:road({ramp:len,bend:.87,cars:i===4?[]:[i===5?90+len*S.pos/100:t],mark:i===4?end:0,bank:i===5?17:0},label),
      hud:[["진입 길이",len+" m"],["통과 시간",sec.toFixed(1)+"초",1]],
      note:["",u?"끝에서 휘는 정도의 "+S.pos+"%예요. 끝에 가까울수록 더 급하게 돌아요.":"출발점에서는 아직 휘지 않아요.",
        `0.625 ÷ ${sec.toFixed(1)}초 ≈ <b>${rate.toFixed(3)} m/s³</b>예요. 매초 쏠림이 이만큼 늘어요.`,
        `초속 ${v} m × 5초 = <b>${len} m</b>가 필요해요.`,
        len?"빨간 선까지 조금씩 더 휘고 그 뒤로는 같은 세기로 돌아요.":"빨간 선에서 바로 일정한 굽이로 들어가요.",
        `전체의 ${S.pos}%를 왔어요. 바깥 레일도 목표 100 mm의 ${S.pos}%만큼 올려요.`,
        `쏠림이 매초 ${rate.toFixed(3)} m/s²씩 늘어요. ${rate>.15?"변화가 빨라요. 속도를 낮춰 보세요.":"매초 늘어나는 양이 0.15 m/s² 이하예요."}`][i]};
  }
  const pos=S=>slide(S,"지난 구간","pos",0,100,10,"%");
  const length=S=>slide(S,"완화 구간","len",60,240,20," m");
  const trans=lesson("transition","직선에서 곡선으로 부드럽게","곡선 입구에서 몸이 덜 흔들리는 길을 그려요.","완화곡선 반지름 가속도 승차감",
    {len:120,km:90,pos:50,draw:2},transition,[
    ["갑작스런 진입","핸들을 한 번에 확 돌리면?","직선 끝에 둥근 선로를 바로 붙였어요. 진행 방향은 이어져도 휘는 정도가 단번에 달라져요. 승객은 갑자기 옆으로 밀리는 느낌을 받아요."],
    ["완화곡선","조금씩 더 휘게 만들어요","직선과 둥근 길 사이에 <b>완화곡선</b>을 넣어요. 여기선 반지름의 역수를 고르게 키워 끝에서 반지름이 1000 m가 되게 해요.",pos],
    ["변화 속도","쏠림을 몇 초에 나눠 받을까요?","평평한 선로에서 초속 25 m로 들어가면 옆 가속도가 0에서 0.625 m/s²까지 늘어요. 늘어난 양을 통과 시간으로 나눠 봐요.",length],
    ["길이 잡기","5초 동안 돌기 시작하려면?","음악의 소리를 서서히 키우듯 5초에 걸쳐 굽이를 키워 봐요. 빨리 달릴수록 같은 시간에 더 멀리 가요.",speed,"같은 반지름에서 속도를 높이면 마지막 쏠림도 커져요. 같은 시간이어도 느낌은 달라져요."],
    ["길 그리기","굽이의 끝점을 옮겨 봐요","직선 끝은 고정하고 빨간 선까지 휘는 정도를 키워요. 완화 구간을 길게 그리면 뒤쪽 원호의 자리도 달라져요.",S=>choose(S,"완화 구간","draw",["없음","60 m","120 m","180 m"])],
    ["레일 높이","기울임도 나눠서 올려요","문턱처럼 바깥 레일이 갑자기 높아지면 차가 덜컹하겠죠? 휘는 정도에 맞춰 높이 차도 조금씩 키워요.",pos],
    ["승차감","선 채로 가기 편한 길을 찾아요","같은 곡선이라도 입구에서 쏠림이 빨리 바뀌면 균형을 잡기 어려워요. 기울임을 빼고 속도와 길이를 함께 바꿔 보세요.",S=>speed(S)+length(S)]
  ]);

  function points(S){
    const i=S.step,n=[8,12,18][S.no],angle=Math.atan(1/n)*180/Math.PI;
    const branch=i===3?1:i===5||i===6?0:S.way;
    const block=i===5?S.gap:i===6&&S.snow!==2;
    const route=branch?"갈림길":"곧은 길";
    const label=block?"틈이 남았어요":i===3?n+"번 · 약 "+angle.toFixed(1)+"°":route;
    return {scene:road({fork:8/n,branch,block,trail:i===2,ice:i===6&&block,heat:i===6&&S.snow>0,
      cars:i===0?[]:[i===4&&S.rev?380:i===2?350:i===1?245:44]},label),
      hud:[["선택한 길",route],["밀착",block?"미확인":"확인",1]],
      note:["",branch?"노란 길이 옆 선로로 이어져요.":"노란 길이 곧게 이어져요.",
        branch?"짧은 거리에서 방향을 바꿔야 해요. 들어가기 전에 속도를 낮춰요.":"곧은 쪽은 이곳에서 방향을 틀 필요가 없어요.",
        `앞으로 ${n} m 갈 때 옆으로 1 m 벌어지는 예예요. 각도는 약 <b>${angle.toFixed(1)}°</b>예요.`,
        S.rev?"두 길이 하나로 합쳐져요. 들어오는 길에 맞춰 레일을 붙여야 해요.":"한 길에서 둘 중 한 길을 골라요. 열차가 오기 전에 방향을 맞춰요.",
        block?"표시등이 빨개요. 통과를 허용하지 않아요.":"레일이 붙었어요. 잠금과 다른 신호 조건도 확인해요.",
        ["얼음이 끼어 뾰족 레일이 끝까지 움직이지 못해요.","열선이 켜져도 얼음이 남아 있어요. 아직 기다려요.","얼음이 녹고 레일이 붙었어요. 잠금도 확인해요."][S.snow]][i]};
  }
  const way=S=>choose(S,"진로","way",["곧은 길","갈림길"]);
  const turnout=lesson("switch","선로 갈아타기","바퀴가 따라갈 길을 선로에서 골라 줘요.","분기기 뾰족 레일 크로싱 대향 배향",
    {way:0,no:0,rev:0,gap:1,snow:0},points,[
    ["분기기","길을 고르는 장치가 있어요","기차에는 자동차처럼 길을 고르는 핸들이 없어요. 갈림길의 <b>분기기</b>가 바퀴를 안내해요. 입구에는 움직이는 뾰족 레일이 있고 뒤에는 레일이 서로 교차하는 곳이 있어요."],
    ["길 바꾸기","한쪽을 붙이면 반대쪽이 열려요","가위 두 날처럼 가늘게 깎은 <b>뾰족 레일</b> 한 쌍이 함께 움직여요. 표시등 옆에서 어느 쪽 틈이 열리는지 살펴보세요.",way],
    ["갈림길 속도","옆길에선 왜 천천히 갈까요?","갈라지는 쪽은 대개 굽이가 급해요. 같은 속도로 지나면 옆으로 쏠리는 힘이 커져요. 두 길의 모양을 견줘 보세요.",way,"곧은 길도 분기기 구조에 따라 속도 제한이 있어요. 실제 운행에서는 정해진 속도를 지켜요."],
    ["분기기 번호","큰 번호일수록 얕게 갈라져요","레일이 교차하는 각을 직각삼각형으로 어림해요. 옆으로 1 m 벌어질 때 앞으로 가는 거리를 번호로 삼아 봐요.",S=>choose(S,"번호","no",["8번","12번","18번"]),"각도의 탄젠트를 1 ÷ 번호로 놓은 모형이에요. 번호를 정하는 방식은 규격에 따라 달라요."],
    ["오는 방향","같은 갈림길을 거꾸로 보면?","뾰족한 끝부터 만나면 <b>대향</b>, 그 반대편에서 오면 <b>배향</b>이라고 해요. 열차가 다가오는 쪽을 바꿔 보세요.",S=>choose(S,"접근 방향","rev",["대향","배향"])],
    ["틈 확인","움직인 뒤에도 확인해요","문이 덜 닫히면 빗장이 안 걸리듯 뾰족 레일도 제대로 붙고 잠겨야 해요. 센서가 확인한 상태를 바꿔 보세요.",S=>choose(S,"뾰족 레일","gap",["밀착","틈 남음"])],
    ["눈과 얼음","눈이 얼어붙으면 어쩌죠?","움직이는 틈에 눈이 얼면 방향을 바꾸기 어려워요. 레일 곁에 둔 <b>열선</b>으로 얼음을 녹이는 과정을 따라가 보세요.",S=>choose(S,"겨울철 점검","snow",["결빙","가열 중","녹은 뒤"])]
  ]);

  function profile(S){
    const i=S.step,g=i===3?[40,15,10][S.path]:i===6?[25,100,300][S.mode]:S.grade;
    const force=S.mass*9.8*g/1000, height=S.kilo*g;
    const cars=i===2?seq(4,j=>S.front-228+j*76):[i===4?180+S.run*70:i===5?40+S.kilo*50:300];
    const count=cars.filter(t=>t<240).length;
    const label=[g+"‰",force.toFixed(1)+" kN","오르막에 "+count+"량",["산 넘기","터널","다리"][S.path],"내리막 "+g+"‰",height+" m 상승",["쇠바퀴","톱니바퀴","강철 줄"][S.mode]][i];
    const delta=9.8*g/1000-S.run*.098;
    const scene=road({slope:i===6?[.08,.18,.32][S.mode]:g*.006,h: i===6?220:i===3?180:120,cars,crest:i===2,hill:i===3&&S.path===1,bridge:i===3&&S.path===2,
      paint:i===4?["sun","acc","green"][S.run]:i===6?["acc","sun","teal"][S.mode]:"acc",mode:i===6?S.mode:0},label);
    return {scene,hud:[["기울기",g+"‰"],["1 km당 높이 차",g+" m",1]],
      note:[`수평 1000 m에 ${g} m 올라가요. 백분율로 쓰면 <b>${g/10}%</b>예요.`,
        `${S.mass} × 9.8 × ${g} ÷ 1000 ≈ <b>${force.toFixed(1)} kN</b>이 더 필요해요.`,
        `오르막에 ${count}량이 있어요. 열차 전체로 보면 약 <b>${count*g/4}‰</b> 오르막과 같아요.`,
        ["골짜기 바닥에서 고개까지 40 m를 올라야 해요.","산 중턱을 뚫으면 올라갈 높이가 15 m로 줄어요.","다리로 30 m 높은 곳에서 시작하면 10 m만 올라요."][S.path],
        delta>0?`1초마다 초속이 약 ${delta.toFixed(2)} m씩 늘어요.`:"아래로 당기는 만큼 제동을 걸어 속도를 유지해요.",
        `${S.kilo} km × ${g} m = <b>${height} m</b>예요. 100 m를 오르려면 수평으로 ${100/g} km가 필요해요.`,
        ["바퀴와 레일 사이 마찰로 올라가요.","가운데 톱니 레일에 톱니바퀴를 맞물려 올라가요.","산 위에서 강철 줄로 차를 끌어올려요."][S.mode]][i]};
  }
  const incline=S=>slide(S,"기울기","grade",0,40,5,"‰");
  const grade=lesson("grade","오르막과 내리막","산을 넘어가는 길에서 높이와 힘을 따져 봐요.","천분율 경사 구배 톱니바퀴 강삭철도",
    {grade:20,mass:200,front:280,path:0,run:0,kilo:3,mode:0},profile,[
    ["천분율","1 km에 얼마나 오를까요?","경사로의 가파른 정도를 자로 재 볼까요? 수평으로 1000 m 갈 때 올라가는 높이를 m로 쓰면 <b>천분율(‰)</b>이 돼요.",incline],
    ["더 드는 힘","짐을 두 배로 실으면?","20‰ 오르막에서는 무게의 약 20/1000만큼 중력이 뒤로 당겨요. 질량 1톤의 무게를 9.8 kN으로 잡아요.",S=>slide(S,"열차 질량","mass",100,500,50,"톤"),"평지에서도 드는 힘은 뺐어요. 기울기가 작을 때 쓰는 어림식이에요."],
    ["긴 열차","앞칸은 벌써 평지에 닿았어요","줄다리기처럼 각 칸에 걸리는 힘을 더해요. 무게가 같은 네 칸을 옮기며 가운데가 오르막에 있는 칸을 세어 봐요.",S=>slide(S,"첫 칸 중심 위치","front",264,440,8," m"),"그림에서는 240 m에서 평지로 바뀌어요. 실제 선로는 위아래로도 부드럽게 이어요."],
    ["산길 설계","높이 차를 줄여 보세요","골짜기와 고개의 높이 차는 40 m예요. 수평 거리 1 km에서 출발 높이나 통과 높이를 바꿔 20‰ 이하인 길을 찾아보세요.",S=>choose(S,"노선","path",["산 넘기","터널","다리"]),"다리로 높은 곳을 잇거나 터널을 뚫으면 경사를 줄일 수 있어요. 공사비와 주변 지형도 살펴야 해요."],
    ["내리막","거꾸로 내려와 볼까요?","20‰ 내리막을 높은 쪽에서 낮은 쪽으로 달려요. 다른 저항을 빼면 중력이 초속을 매초 약 0.196 m씩 늘려요.",S=>choose(S,"중력이 당기는 힘에 맞춘 제동","run",["없음","절반","같은 크기"])],
    ["오를 높이","완만한 길은 얼마나 길어야 할까요?","20‰로 계속 올라가면 수평 거리 1 km마다 높이가 20 m씩 늘어요. 산허리를 따라 길을 더 길게 내 보세요.",S=>slide(S,"수평 거리","kilo",1,8,1," km")],
    ["산악 철도","가파른 산에서는 무엇을 잡을까요?","신발이 미끄러지면 사다리를 밟거나 줄을 잡듯 산악 철도도 여러 방법으로 올라요. 경사가 다른 세 예를 살펴보세요.",S=>choose(S,"방식","mode",["일반 철도","톱니 철도","강삭 철도"]),"그림의 기울기는 비교용 예시예요. 각 방식이 오를 수 있는 최대 기울기를 뜻하지 않아요."]
  ]);
  return [cant,trans,turnout,grade];
})();
