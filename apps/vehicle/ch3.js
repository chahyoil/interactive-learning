"use strict";

const [VIKING,CAROUSEL,DROPT,WATERSLD]=(()=>{
  const g=9.81, pi=Math.PI, rad=pi/180, {sin,cos,sqrt,hypot}=Math;
  const f=v=>v.toFixed(1), speed=v=>f(v)+"m/s", legend=SIM+" 높이와 빠르기는 예시 값이에요.";
  const M=MAT, blue=M.acc[1], gold=M.sun[1], ink=M.navy[1];
  const spin=(S,label="한 바퀴")=>range(label,"phase",S.phase,0,360,1,Math.round(S.phase)+"°","0°","360°")+playBtn("run","재생",16);
  const slider=(S,k,label,a,b,u,step=1)=>range(label,k,S[k],a,b,step,S[k]+u,a+u,b+u);
  const choose=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const pair=(a,b,c,d)=>[[a,b,1],[c,d,0]];
  const step=(n,h,b,control,note,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c:S=>ctl(control(S))+"<p>"+note(S)+"</p>",r});
  function lesson(id,title,sub,key,initial,steps,model,draw,acts={},enter=()=>{}){
    return {id,title,sub,key,legend,real:"실제로는",init:()=>({step:0,phase:0,...initial}),enter,acts,
      goals:steps.map(({n},i)=>[n,i]).filter((_,i)=>i%3!==1),
      hud:S=>model(S).hud,steps:steps.map(t=>({...t,scene:S=>draw(S,model(S))}))};
  }
  function meter(B,value,x=235,y=-85,name="느끼는 무게",scale=62){
    const b=part("bar","weight",x,y,{h:Math.max(2,value*scale),w:42,d:42,m:"sun"});
    B.push(b);
    return {B,L:[above(b,value.toFixed(2)+" g"),under(b,name)],V:[[x,y,scale*2.5]],
      W:[{p:[[x-45,y+23,scale],[x+45,y+23,scale]],over:1,tone:"solid"}]};
  }

  // 배의 갑판 좌표를 축 둘레로 돌려요.
  SIZE.vehicle3Ship=[460,110,300];
  ART.vehicle3Ship=(w,d,h,o)=>{
    const a=o.angle, top=62+o.arm;
    const pt=(u,v,j=55)=>[230+u*cos(a)+(o.arm-v)*sin(a),j,top+u*sin(a)-(o.arm-v)*cos(a)];
    let s=cube(88,10,0,284,90,9,M.steel);
    for(const i of [-1,1]) s+=line([[230+i*125,15,9],[230,50,top]],ink,9);
    if(o.drive) s+=cyl(230,55,10,20,10,M.navy)+line([[230,30,31],[230,80,31]],o.drive===2?gold:ink,24);
    for(const i of [-1,1]) s+=line([[230,55,top],pt(i*85,0)],blue,6);
    const hull=[[-111,12],[-77,-19],[70,-19],[112,12],[62,-2],[-62,-2]];
    s+=pg(hull.map(([u,v])=>pt(u,v,32)),M.sun[2]);
    for(let i=-2;i<=2;i++){
      const u=i*36;
      s+=line([pt(u,-5),pt(u,10)],ink,10)+line([pt(u,10),pt(u,24)],i===o.seat?gold:blue,11)+line([pt(u,30),pt(u,31)],"#ffd6ac",10);
      if(o.guard){
        s+=line([pt(u-13,3,73),pt(u-13,15,73),pt(u+13,15,73),pt(u+13,3,73)],o.guard===1?gold:ink,4);
        for(const j of [-13,13]) s+=line([pt(u+j,4,74),pt(u+j,7,74)],o.guard===2?gold:ink,7);
      }
    }
    s+=pg(hull.map(([u,v])=>pt(u,v,78)),M.sun[1])+line([pt(-110,12,78),pt(-62,-2,78),pt(62,-2,78),pt(110,12,78)],ink,4);
    for(let i=-2;i<=2;i++) s+=line([pt(i*27,-10,79),pt(i*27+1,-10,79)],blue,6);
    return s+cyl(230,55,top-6,13,12,M.sun);
  };

  SIZE.vehicle3Round=[350,350,205];
  ART.vehicle3Round=(w,d,h,o)=>{
    const at=(r,a,z)=>[175+r*cos(a),175+r*sin(a),z];
    let s=cyl(175,175,0,o.swing?60:131,13,M.acc);
    const seats=seq(6,i=>{
      const a=o.turn+i*pi/3, r=o.swing?68+85*sin(o.tilt):i%2?110:55;
      return {a,i,r,depth:r*(sin(a)+cos(a))};
    }).sort((a,b)=>a.depth-b.depth);
    for(const t of seats){
      const {a,i,r}=t, m=i===o.focus?M.sun:M.teal;
      if(t===seats[3]) s+=cyl(175,175,13,17,139,M.navy);
      if(o.swing){
        const [x,y,z]=at(r,a,147-85*cos(o.tilt));
        for(const j of [-10,10]) s+=line([at(68,a,147),[x+j,y,z]],ink,2);
        s+=cube(x-13,y-11,z,26,22,6,m)+man(x,y,z+6,i===0?o.size:29,i?"navy":"sun");
      }else{
        const [x,y,z]=at(r,a,54+14*sin(a));
        s+=line([[x,y,14],[x,y,134],[x+12*cos(a),y,139+10*sin(a)],[x,y,151]],ink,3);
        for(const j of [-14,12]) s+=line([[x+j,y,z],[x+j-6,y,z-17]],m[2],5);
        s+=line([[x-19,y,z+3],[x-28,y,z-9]],ink,4)+cube(x-19,y-7,z,36,14,14,m)
          +line([[x+12,y,z+8],[x+18,y,z+26],[x+28,y,z+24]],m[1],10)+cube(x-6,y-8,z+13,15,16,4,M.navy);
      }
    }
    const R=o.swing?84:128;
    s+=cyl(175,175,147,R,9,M.sun);
    for(let i=0;i<16;i++) s+=pg([[175,175,191],at(R,i*pi/8+o.turn,156),at(R,(i+1)*pi/8+o.turn,156)],i%2?blue:"#fff7df");
    return s+cyl(175,175,191,7,9,M.sun);
  };

  SIZE.vehicle3Slide=[414,106,212];
  ART.vehicle3Slide=(w,d,h,o)=>{
    const up=260*Math.tan(o.slope), z=21+up, water=o.wet?"#69ccec":M.steel[0];
    let s=cube(260,0,0,150,106,18,M.acc)+onT(264,4,142,98,19,water);
    for(let i=0;i<3;i++) s+=cyl(20+i*86,52,0,8,z-up*i*86/260-8,M.navy);
    for(let i=0;i<10;i++){
      const x=i*26, a=z-up*i/10, b=a-up/10;
      s+=pg([[x,20,a+18],[x+26,20,b+18],[x+26,20,b],[x,20,a]],blue)
        +pg([[x,20,a],[x+26,20,b],[x+26,84,b],[x,84,a]],water)
        +pg([[x,84,a],[x+26,84,b],[x+26,84,b-9],[x,84,a-9]],M.acc[2]);
    }
    if(o.pump) return s+line([[390,15,20],[390,15,2],[0,15,2],[0,15,z+28],[12,48,z+28],[12,48,z+2]],ink,10)
      +cyl(190,15,0,22,26,M.sun)+line([[12,48,z+24],[12,48,z+1]],water,6);
    const x=o.pos, a=z-Math.min(x,260)*up/260+(o.tube?14:2);
    if(o.tube) s+=cyl(x,52,a-13,26,13,M.sun)+disc(x,52,a,12,ink);
    return s+line([[x+24,52,a-2],[x,52,a+5],[x-o.lean,52,a+29-o.lean*.55]],ink,11)
      +line([[x-o.lean,52,a+32-o.lean*.55],[x-o.lean,52,a+34-o.lean*.55]],"#ffc897",13);
  };

  // 기존 여섯 단계에 두 단계 추가
  const work=S=>2*g*S.lift, loss=S=>.06*S.dist;
  more(KEEP["coaster"],{init:{wheel:0,lift:30,dist:60},goals:[["레일을 감싸는 바퀴",0],["사슬이 하는 일",1]],steps:[
    {...step("바퀴 세 쌍","레일을 집게처럼 감싸요","레일 양쪽에 바퀴가 세 개씩 달려요. <b>위·옆·아래 바퀴</b>가 맡은 일을 찾아보세요.",
      S=>choose(S,"wheel","강조할 바퀴","위","옆","아래"),S=>["위 바퀴가 열차의 무게를 받쳐요.","옆 바퀴가 커브에서 방향을 잡아요.","아래 바퀴가 열차가 들릴 때 레일 밑을 받쳐요."][S.wheel]),
      hud:S=>pair("한쪽","3개","양쪽","6개"),
      scene:S=>{
        const B=[];
        for(const j of [-1,1]){
          const y=j*68;
          B.push({id:"rail"+j,x:-150,y:y-16,z:65,w:300,d:32,h:24,tone:"dark"});
          [110,77,44].forEach((z,i)=>B.push({id:"wheel"+j+i,x:-21,y:y+(i===1?j*37-21:-12),z:z-(i===1?12:21),w:42,d:i===1?42:24,h:i===1?24:42,...(i===1?CYL:WHEEL),tone:i===S.wheel?"sun":"acc"}));
        }
        return {B,L:[]};
      }},
    {...step("끌어 올리기","사슬이 채운 높이는 어디로 갈까요?","사슬이 2톤 열차를 끌어올려요. <b>일</b>은 무게에 올린 높이를 곱한 값이에요. 모터가 초당 20kJ씩 전해요.",
      S=>slider(S,"lift","올린 높이",10,40,"m",5)+slider(S,"dist","달린 가로 거리",0,100,"m",10),
      S=>`마찰로 ${f(loss(S))}m 몫을 잃어요. 다시 오를 수 있는 높이는 ${f(S.lift-loss(S))}m예요.`),
      legend:legend+" 가로 1m마다 높이 0.06m를 잃는 모형이에요.",
      hud:S=>pair("한 일",num(work(S))+"kJ","걸린 시간",f(work(S)/20)+"초"),
      scene:S=>{
        const z=S.lift*4,B=[rod("chain",[-215,10],[0,z+10],{y:-16,t:32,tone:"dark"})];
        seq(11,i=>B.push({id:"tooth"+i,x:-215+i*21.5,y:16,z:6+i*z/10,w:10,d:8,h:10,tone:"sun"}));
        B.push({id:"cart",x:-26,y:-15,z:z+19,w:52,d:35,h:24,tone:"sun"});
        const bar=part("bar","left",175,0,{h:z-4*loss(S),m:"acc"});
        B.push(bar);
        if(S.dist) B.push({...part("bar","lost",175,0,{h:4*loss(S),m:"sun"}),z:bar.h});
        return {B,L:[under(bar,"파랑은 남은 높이")],V:[[0,0,210]]};
      }}
  ]});
  // 진자 중심의 에너지로 각속도를 구하고, 좌석마다 회전 반지름을 적용해요.
  function ship(S){
    const i=S.step, L=i===0?S.len:10, A=(i===0?10:i===1?S.amp:45)*rad;
    const q=S.phase*rad, angle=i===3||i===6?0:i===5?pi:2*Math.asin(sin(A/2)*sin(q));
    const seat=i===2||i===3?2*S.end:0, dx=seat*2, R=hypot(L,dx);
    const omega=2*sqrt(g/L)*sin(A/2)*Math.abs(cos(q));
    const v=i===3?R*sqrt(2*g*(1-cos(A))/L):R*omega;
    const height=L*(1-cos(angle))+dx*sin(angle);
    const load=i===5?S.top**2/(10*g)-1:cos(angle)+L*omega**2/g;
    const feel=i===3?hypot(1+L*(v/R)**2/g,dx*(v/R)**2/g):load;
    const hud=[
      pair("왕복",f(2*pi*sqrt(L/g))+"초","길이",L+"m"),
      pair("최대 각도",S.amp+"°","최고 속력",speed(sqrt(2*g*L*(1-cos(A))))),
      pair("중앙 최저점 기준",f(height)+"m","빠르기",speed(v)),
      pair("빠르기",speed(v),"느끼는 무게",feel.toFixed(2)+" g"),
      pair("축에서 각도",f(Math.abs(angle)/rad)+"°","바퀴",Math.abs(angle)<.12?"접촉":"떨어짐"),
      pair("기준",speed(sqrt(g*10)),"꼭대기",speed(S.top)),
      pair("안전 바","잠김","강조",S.lock?"잠금쇠":"가로대")
    ][i];
    return {angle,seat,feel,hud,L};
  }
  const seatPick=S=>choose(S,"end","노란 옷 자리","가운데","오른쪽 끝");
  const viking=lesson("viking","바이킹","커다란 그네를 탄 것처럼 배가 오가요.","진자 주기 구심력 안전 바",
    {len:10,amp:20,end:1,top:10,lock:0},[
    step("왕복 시간","긴 그네가 더 느긋해요","시계추처럼 한 번 갔다 돌아오는 시간이 <b>주기</b>예요. 작게 흔들 때 길이를 네 배로 늘려 보세요.",
      S=>slider(S,"len","축에서 가운데까지",4,16,"m")+spin(S,"왕복 진행"),S=>"길이의 제곱근에 따라 주기가 늘어요. 4m에서 16m로 바꾸면 두 배예요."),
    step("밀어 주기","그네를 언제 밀까요?","가장 낮은 곳을 지날 때 진행 방향으로 밀면 <b>운동 에너지</b>가 늘어요. 한 번씩 밀고 재생해 보세요.",
      S=>act("push","가는 쪽으로 밀기")+act("slow","반대로 밀기",1)+playBtn("run","재생",16),
      S=>"바닥을 지날 때 한 번 민 효과예요. 모형은 10°부터 60°까지 바뀌어요."),
    step("자리 차이","끝자리는 더 긴 호를 그려요","문을 열 때 손잡이가 경첩보다 멀리 가듯, 같은 각도를 돌아도 <b>축에서 먼 자리</b>가 더 많이 움직여요.",
      S=>seatPick(S)+spin(S,"왕복 진행"),S=>"오른쪽 끝은 배가 왼쪽으로 기울면 가운데보다 낮아져요. 양쪽 반환점에서는 잠깐 멈춰요."),
    step("몸무게","맨 아래서 꾹 눌려요","아래로 가던 몸을 위로 돌리려면 의자가 더 세게 밀어야 해요. 평소에 받는 힘을 <b>1 g</b>로 놓고 견줘요.",
      seatPick,S=>"가운데가 맨 아래일 때예요. 끝자리에서는 옆으로 받는 힘까지 합쳐요. 가로선이 1 g예요."),
    step("고무바퀴","배 밑에서 밀어 줘요","자전거 타이어가 땅을 밀듯, 모터가 돌리는 <b>고무바퀴</b>가 배 밑판을 문질러 밀어요.",
      S=>spin(S,"왕복 진행"),S=>Math.abs(ship(S).angle)<.12?"노란 바퀴가 밑판을 밀 수 있는 구간이에요.":"배가 올라가 바퀴와 떨어졌어요."),
    step("한 바퀴","거꾸로 돌 때 얼마나 빨라야 할까요?","물통을 돌리듯 반지름 10m의 원을 그려요. 꼭대기에서 중력만으로 원을 따라갈 기준은 <b>√(중력 가속도 × 반지름)</b>이에요.",
      S=>slider(S,"top","꼭대기 빠르기",7,15,"m/s"),S=>S.top<sqrt(10*g)?"기준보다 느려요. 몸을 자리 쪽으로 잡아 줄 힘이 필요해요.":"좌석이 몸을 원 중심 쪽으로 밀어요.","한 바퀴 도는 기구를 가정했어요. 보통 바이킹은 양쪽으로 오가요."),
    step("안전 바","몸과 좌석이 함께 움직여요","책갈피를 꽂듯 몸 앞에 <b>안전 바</b>를 내려요. 배가 방향을 바꿀 때 몸이 좌석을 따라가도록 받쳐 줘요.",
      S=>choose(S,"lock","살펴볼 곳","가로대","잠금쇠"),S=>S.lock?"양 끝의 잠금쇠가 가로대가 들리지 않게 해요.":"가로대가 몸을 넓게 받쳐 힘을 나눠요.")
  ],ship,(S,m)=>{
    const i=S.step;
    if(i===5){
      const B=seq(36,j=>{const pt=k=>[112*sin(k*pi/18),120-112*cos(k*pi/18)];return rod("ring"+j,pt(j),pt(j+1),{width:6,t:9,tone:"acc"});});
      B.push({id:"seat",x:-35,y:10,z:210,w:70,d:36,h:16,tone:"sun"});
      return meter(B,Math.abs(m.feel),195,-50,m.feel<0?"잡는 힘":"미는 힘");
    }
    const B=[part("vehicle3Ship","ship",-45,0,{angle:m.angle,arm:i===0?90+S.len*8:180,seat:m.seat,drive:i===4?1+(Math.abs(m.angle)<.12):0,guard:i===6?1+S.lock:0})];
    return i===3||i===0?meter(B,m.feel):{B,L:[]};
  },{run(S,dt){
    const A=(S.step===0?10:S.step===1?S.amp:45)*rad;
    S.phase=(S.phase+dt/rad*sqrt(g/ship(S).L)*sqrt(1-(sin(A/2)*sin(S.phase*rad))**2))%360;
  },push(S){S.amp=Math.min(60,S.amp+10);S.phase=0;},slow(S){S.amp=Math.max(10,S.amp-10);S.phase=0;}},S=>{S.phase=S.step===2?50:0;});

  // 줄 고정점 반지름 4m, 줄 5m. tan θ = ω²(4+5 sin θ)/g
  function round(S){
    const i=S.step, swing=i>=3, t=i===6?S.brake:0;
    const w=i===6?1-t/8:i===4?S.rate/10:i===5?.9:2*pi/S.period;
    let lo=0,hi=pi/2;
    for(let j=0;j<44;j++){
      const a=(lo+hi)/2;
      if(g*Math.tan(a)<w*w*(4+5*sin(a))) lo=a; else hi=a;
    }
    const tilt=lo, R=swing?4+5*sin(tilt):S.outer?6:3, v=w*R;
    const turn=i===6?t-t*t/16:S.phase*rad;
    const hud=[
      pair("한 바퀴",f(2*pi*R)+"m","빠르기",speed(v)),
      pair("막대 각도",Math.round(S.phase)+"°","말 높이",f(50+14*sin(turn))+"cm"),
      pair("안쪽 가속도",f(w*v)+"m/s²","반지름",R+"m"),
      pair("기울기",f(tilt/rad)+"°","반지름",f(R)+"m"),
      pair("기울기",f(tilt/rad)+"°","빠르기",speed(v)),
      pair("기울기",f(tilt/rad)+"°","줄의 당김",num(S.mass*g/cos(tilt))+"N"),
      pair("초당 회전각",f(w/rad)+"°","남은 시간",f(8-t)+"초")
    ][i];
    return {hud,swing,tilt,turn,w,focus:i===1||swing?0:S.outer,size:i===5?18+S.mass/4:32};
  }
  const horse=S=>choose(S,"outer","노란 말","안쪽","바깥쪽");
  const carousel=lesson("carousel","회전목마와 회전 그네","같이 출발한 두 말 중 누가 더 멀리 갈까요?","원운동 구심력 관성 회전 그네",
    {outer:1,period:10,rate:9,mass:50,brake:0},[
    step("두 마리 말","같은 시간에 더 멀리 가요","트랙 바깥 줄처럼 바깥쪽 말이 그리는 원이 커요. <b>둘레</b>를 한 바퀴 시간으로 나누면 빠르기가 나와요.",
      S=>horse(S)+spin(S),S=>"반지름이 3m에서 6m로 늘면 둘레도 빠르기도 두 배예요."),
    step("위아래로","돌리면 말이 들썩여요","자전거 페달처럼 중심에서 비켜난 <b>크랭크</b>가 돌아요. 굽은 부분과 이어진 막대가 말을 들었다 내려요.",
      S=>spin(S,"막대 돌리기"),S=>"노란 말의 가장 높은 곳과 낮은 곳은 28cm 차이예요."),
    step("쏠리는 몸","몸은 곧장 가려고 해요","몸은 원래 가던 쪽으로 가려 해요. 이 성질이 <b>관성</b>이에요. 말이 안으로 꺾이니 몸이 바깥으로 쏠리는 듯해요.",
      S=>horse(S)+playBtn("run","재생",16),S=>"화살표는 원의 중심 쪽이에요. 같은 회전수라면 바깥 말에서 더 큰 가속도가 필요해요."),
    step("그네 줄","줄 하나가 두 일을 해요","비스듬한 줄은 몸을 위로 받치면서 안으로 당겨요. 원을 따라 돌게 하는 안쪽 힘을 <b>구심력</b>이라고 해요.",
      S=>slider(S,"period","한 바퀴 시간",6,14,"초")+playBtn("run","재생",16),S=>"줄이 수직에서 기운 각도예요. 안쪽 힘을 무게로 나눈 값이 각도의 탄젠트예요."),
    step("회전 속도","빨리 돌면 발이 올라가요","우산을 펼치듯 그네가 벌어져요. 빨리 돌수록 안쪽으로 더 세게 당겨야 해서 <b>줄의 기울기</b>가 커져요.",
      S=>range("1분 동안 도는 횟수","rate",S.rate,3,13,1,f(S.rate*3/pi)+"바퀴","느리게","빠르게")+playBtn("run","재생",16),S=>"줄이 기울면 도는 반지름도 커져요. 막대는 몸을 받치는 힘이고 가로선은 1 g예요."),
    step("몸무게","무거우면 덜 기울까요?","무거우면 아래로 끌리는 힘과 원을 도는 데 필요한 힘이 함께 커져요. 두 힘의 <b>비율</b>은 그대로예요.",
      S=>slider(S,"mass","노란 옷 사람의 질량",30,90,"kg",10)+playBtn("run","재생",16),S=>"줄이 당기는 힘은 달라져도 기울기는 같아요. 의자 무게와 공기 저항은 뺐어요."),
    step("멈추기","그네가 천천히 모여요","달리다 걸음으로 바꾸듯 회전 속도를 조금씩 낮춰요. 기울던 줄이 다시 <b>수직</b>에 가까워져요.",
      S=>range("지난 시간","brake",S.brake,0,8,.1,f(S.brake)+"초","시작","정지")+playBtn("run","감속 재생",16),
      S=>S.brake>=8?"회전이 끝나 줄이 아래로 늘어졌어요.":"8초 동안 고르게 늦춰요. 줄이 앞뒤로 흔들리는 효과는 뺐어요.")
  ],round,(S,m)=>{
    const B=[part("vehicle3Round","round",-60,0,m)];
    if(m.swing) return meter(B,1/cos(m.tilt));
    const a=m.turn+m.focus*pi/3, r=S.outer?110:55;
    return {B,L:[],W:S.step===2?[{p:[[-60+r*cos(a),r*sin(a),54+14*sin(a)],[-60,0,54]],tone:"sun",arrow:1,over:1}]:[]};
  },{run(S,dt){
    if(S.step===6){if(S.brake>=8) S.brake=0; S.brake=Math.min(8,S.brake+dt);return S.brake<8;}
    S.phase=(S.phase+round(S).w*dt/rad)%360;
  }},S=>{S.phase=0;S.brake=0;});
  // 자유낙하 뒤 일정한 감속으로 정지하는 두 구간
  function drop(S){
    const i=S.step, H=i===1?S.height:20, D=i===4?S.stop:12;
    const V=sqrt(2*g*H), T=V/g, end=T+2*D/V;
    const t=i===4?T+(end-T)*.5:S.elapsed*end/100;
    const braking=t>=T, done=S.elapsed>=100&&i!==4;
    const v=braking?Math.max(0,V*(end-t)/(end-T)):g*t;
    const z=braking?D*(v/V)**2:D+H-g*t*t/2;
    const load=done?1:braking?1+H/D:0;
    const hud=[
      pair("지금",done?"정지":braking?"감속":"낙하","빠르기",speed(v)),
      pair("낙하 시간",T.toFixed(2)+"초","감속 직전",speed(V)),
      pair("금속판",S.pass?"자석 사이":"진입 전","접촉","없음"),
      pair("빠르기",speed(S.velocity),"제동력",S.velocity*500+"N"),
      pair("멈추는 시간",f(end-T)+"초","느끼는 무게",load.toFixed(2)+" g"),
      pair("올린 높이",S.raise+"m","한 일",num(g*S.raise)+"kJ"),
      pair("전원",S.power?"켜짐":"꺼짐","영구 자석","작동")
    ][i];
    return {hud,z,load,end,H,D};
  }
  const fallControl=S=>range("낙하부터 정지까지","elapsed",S.elapsed,0,100,.1,f(S.elapsed*drop(S).end/100)+"초","놓기","멈춤")+playBtn("run","떨어뜨리기",16);
  const tower=lesson("droptower","자유낙하 놀이기구","발밑에 체중계를 놓으면 얼마가 찍힐까요?","자유낙하 무중력 자석 브레이크 제동 거리",
    {elapsed:0,height:20,pass:1,velocity:6,stop:12,raise:15,power:1},[
    step("붕 뜨는 몸","자리도 함께 떨어져요","점프할 때처럼 몸도 칸도 중력으로 함께 떨어져요. 이 <b>자유낙하</b> 동안 의자가 몸을 밀지 않아 가볍게 느껴져요.",
      fallControl,S=>"가로선이 평소의 1 g예요. "+(S.elapsed===100?"멈추면 다시 1 g예요.":drop(S).load?"감속할 때 의자가 더 세게 밀어요.":"떨어지는 동안은 0 g예요.")),
    step("낙하 시간","두 배 오래 떨어지려면?","멈춰 있다가 놓으면 1초마다 빠르기가 약 9.8m/s씩 늘어요. 떨어진 거리는 <b>시간의 제곱</b>에 따라 늘어요.",
      S=>slider(S,"height","자유낙하 거리",5,30,"m",5)+fallControl(S),S=>"위 숫자는 감속에 들어갈 때까지의 값이에요. 공기 저항은 뺐어요."),
    step("자석 틈","닿지 않고 속도를 줄여요","책 사이에 종이를 끼우듯 금속판이 자석 틈으로 들어가요. 판에 도는 <b>소용돌이 전류</b>가 움직임을 방해해요.",
      S=>choose(S,"pass","금속판 위치","진입 전","자석 사이"),S=>S.pass?"판이 움직이면 운동 에너지 일부가 열로 바뀌어요.":"회색 판과 양쪽 자석 사이에 틈이 있어요.","자석이 움직이는 금속판에 전류를 만드는 원리는 em에서 더 살펴봐요."),
    step("잡는 힘","더 빨리 지나가면 어떨까요?","천천히 움직일 때는 빠를수록 전류가 커져요. 여기서는 <b>제동력</b>이 빠르기에 비례한다고 봐요.",
      S=>slider(S,"velocity","판의 빠르기",0,10,"m/s"),S=>S.velocity?"1m/s마다 500N씩 커지는 예시예요.":"판이 멈추면 이 방식의 제동력도 사라져요."),
    step("멈출 거리","길게 잡으면 덜 눌려요","달리다 여러 걸음에 걸쳐 서면 더 부드럽죠. 20m 떨어진 뒤 <b>감속 거리</b>를 바꿔 보세요.",
      S=>slider(S,"stop","멈출 거리",8,20,"m",2),S=>"고르게 늦출 때 평소 무게의 1 + 20 ÷ "+S.stop+"배를 느껴요. 감속 중간 모습이에요.","부딪힘에서 멈추는 시간과 힘의 관계는 motion에서 이어 배워요."),
    step("끌어 올리기","다음 낙하를 준비해요","낚싯줄을 감듯 모터가 줄을 감아 칸을 올려요. 1톤짜리 칸을 올리는 데 든 일이 <b>위치 에너지</b>로 쌓여요.",
      S=>slider(S,"raise","들어 올린 높이",0,32,"m",2),S=>"높이 1m마다 약 9.8kJ씩 쌓여요. 줄 무게와 마찰은 뺐어요."),
    step("전원이 꺼져도","자석은 계속 잡아 줘요","냉장고 자석처럼 <b>영구 자석</b>은 전기 없이도 자기장을 만들어요. 전원을 바꿔 가며 움직이는 판을 살펴보세요.",
      S=>choose(S,"power","모터 전원","꺼짐","켜짐"),S=>"전원과 관계없이 판이 지나가면 속도를 줄여요.","낮은 속도에서는 자석의 힘이 약해져요. 별도 멈춤 장치가 마지막에 칸을 잡아 둬요.")
  ],drop,(S,m)=>{
    const i=S.step,B=[];
    if([2,3,6].includes(i)){
      const z=i===2&&!S.pass?139:28;
      for(const j of [-1,1]) B.push(part("bar","mag"+j,-60+j*53,0,{w:72,d:96,h:130,m:j<0?"acc":"bad"}));
      B.push({...part("bar","fin",-60,0,{w:9,d:140,h:170,m:"steel"}),z});
      if(i===6) B.push(part("hub","motor",145,-50,{st:S.power?"ok":"off"}));
      if(i===3){
        const b=part("bar","force",160,-50,{h:Math.max(2,S.velocity*20),m:"sun"});
        B.push(b);return {B,L:[under(b,"잡는 힘")],V:[[160,-50,215]]};
      }
      return {B,L:[above(B[2],"금속판")],W:i===6||S.pass?[{p:[[-60,82,170],[-60,82,43]],tone:"sun",arrow:1,over:1}]:[]};
    }
    const z=12+7*(i===5?S.raise:m.z), H=76+7*(i===5?32:m.H+m.D);
    B.push(part("pad","base",-55,0,{w:166,d:132,h:12}));
    for(const j of [-1,1]){
      B.push(part("bar","rail"+j,-55+j*45,-30,{w:13,d:18,h:H,m:"navy"}));
      if(i!==5) B.push({...part("bar","brake"+j,-55+j*45,-17,{w:18,d:12,h:m.D*7,m:"acc"}),z:12});
    }
    B.push({...part("bar","beam",-55,-30,{w:111,d:28,h:17,m:"steel"}),z:H},
      {...part("bar","cab",-55,7,{w:120,d:61,h:18,m:"sun"}),z});
    seq(3,j=>B.push({...part("person","guest"+j,-89+34*j,8,{h:38,m:j===1?"sun":"acc"}),z:z+18}));
    if(i===5) return {B,W:[{p:[[-55,-20,H],[-55,-20,z+18]],tone:"solid",over:1}],L:[]};
    return meter(B,m.load,125,-45,"느끼는 무게",65);
  },{run(S,dt){if(S.elapsed>=100) S.elapsed=0; S.elapsed=Math.min(100,S.elapsed+100*dt/drop(S).end);return S.elapsed<100;}},S=>{S.elapsed=0;});

  function slide(S){
    const i=S.step, slope=(i===1?S.angle:25)*rad, wet=i!==0||S.water===1;
    const mu=wet?.05:.35, H=12*sin(slope), v=sqrt(2*g*(H-mu*12*cos(slope)));
    const bank=Math.atan(8**2/(10*g))/rad, area=S.tube?1200:400;
    const hud=[
      pair("도착",speed(v),"마찰로 잃은 높이",f(mu*12*cos(slope))+"m"),
      pair("높이 차",f(H)+"m","도착",speed(v)),
      pair("맞는 각도",f(bank)+"°","고른 각도",S.bank+"°"),
      pair("정면 넓이",S.pose?"0.5m²":"0.2m²","공기 저항",f(.5*1.2*(S.pose?.5:.2)*8**2)+"N"),
      pair("멈출 거리",f(32/S.decel)+"m","걸린 시간",f(8/S.decel)+"초"),
      pair("받치는 넓이",area+"cm²","평균 압력",f(6000/area)+"kPa"),
      pair("한 일",f(S.liters*g*6/1000)+"kJ","올린 물",S.liters+"L")
    ][i];
    return {hud,slope,wet,bank,v,drag:.5*1.2*(S.pose?.5:.2)*8**2,pressure:6000/area,work:S.liters*g*6/1000};
  }
  const water=lesson("waterslide","물 미끄럼틀","얇은 물길을 따라 내려가서 다시 물을 올려 봐요.","마찰 경사 구심력 물 저항 압력 펌프",
    {water:1,angle:25,bank:30,pose:0,decel:4,tube:1,liters:500},[
    step("얇은 물막","물 한 겹이 길을 바꿔요","비누칠한 손처럼 물막이 두 면 사이의 <b>마찰</b>을 줄여 줘요. 길이 12m인 같은 길에서 출발해요.",
      S=>choose(S,"water","길 표면","마른 길","젖은 길"),S=>"마찰 계수를 "+(S.water?"0.05":"0.35")+"로 둔 예시예요. 노란 막대는 도착 빠르기예요."),
    step("비탈길","길이가 같아도 높이가 달라요","같은 자를 세워 볼까요? 길이 12m인 길을 가파르게 놓으면 <b>높이 차</b>가 커지고 바닥을 누르는 힘은 줄어요.",
      S=>slider(S,"angle","기울기",10,35,"°",5),S=>"높이에서 마찰로 잃은 몫을 빼고 빠르기로 바꿨어요. 물과 공기의 저항은 뺐어요."),
    step("굽은 벽","벽이 몸을 안쪽으로 밀어요","자전거 경주장처럼 바깥 벽을 높여요. 반지름 10m인 길을 8m/s로 돌 때 <b>옆으로 미끄러지지 않을 각도</b>를 찾아요.",
      S=>slider(S,"bank","벽 기울기",0,50,"°"),S=>Math.abs(S.bank-slide(S).bank)<.5?"거의 맞았어요. 벽이 안쪽으로 알맞게 밀어요.":S.bank<slide(S).bank?"옆 마찰이 없으면 바깥으로 밀려 올라가요.":"옆 마찰이 없으면 안쪽으로 내려와요."),
    step("타는 자세","바람을 받는 넓이가 달라요","손바닥을 펴면 바람이 더 세게 느껴지죠. 같은 8m/s에서 앞에서 보이는 넓이만 바꿔 <b>공기 저항</b>을 견줘요.",
      S=>choose(S,"pose","모형 자세","눕기","앉기"),S=>"공기 밀도는 1.2kg/m³, 저항 계수는 1로 놓았어요.","물의 저항과 바닥에 닿는 곳도 달라져요. 시설이 안내하는 자세로 타요."),
    step("물웅덩이","물을 헤치며 멈춰요","얕은 물을 달리면 발이 무겁죠. 끝에서 물을 밀어내면 몸도 반대로 힘을 받아요. 8m/s에서 <b>감속</b>을 시작해요.",
      S=>slider(S,"decel","1초마다 줄어드는 빠르기",2,8,"m/s"),S=>"고르게 늦춘다고 보면 평균 빠르기는 4m/s예요. 여기에 멈출 시간을 곱해요."),
    step("튜브","넓게 받치면 덜 눌려요","푹신한 방석처럼 튜브가 몸을 넓게 받쳐요. 600N을 받치는 넓이로 나누면 <b>평균 압력</b>이 나와요.",
      S=>choose(S,"tube","몸을 받치는 곳","바닥","튜브"),S=>"넓이를 세 배로 잡으면 압력은 3분의 1이에요. 튜브 무게는 뺐어요."),
    step("다시 위로","물도 올라갈 때 일이 필요해요","분수처럼 아래에 모인 물을 <b>펌프</b>로 6m 위까지 올려요. 물 1L를 약 1kg으로 보고 계산해요.",
      S=>slider(S,"liters","올릴 물",100,1000,"L",100),S=>"물의 질량 × 9.81 × 높이가 필요한 일(J)이에요. 실제로는 관의 마찰 때문에 더 들어요.")
  ],slide,(S,m)=>{
    const i=S.step;
    if(i===2){
      const a=S.bank*rad,pt=u=>[u*cos(a),120+u*sin(a)], [x,z]=pt(32);
      return {B:[rod("bank",pt(-140),pt(140),{y:-50,t:100,width:14,tone:"acc"}),
        {id:"tube",x:x-30*sin(a)-23,y:-19,z:z+30*cos(a)-23,w:46,d:38,h:46,...WHEEL,tone:"sun"}],
        W:[{p:[[x,55,z],[x-90*sin(a),55,z+90*cos(a)]],tone:"sun",arrow:1,over:1}],L:[]};
    }
    const pos=i===4?260+32/S.decel*8:i===3||i===5?130:245;
    const b=part("vehicle3Slide","flume",-65,0,{...m,pos,lean:i===3&&!S.pose?30:0,tube:i===5&&S.tube,pump:i===6});
    if(i===4) return {B:[b],L:[under(b,"끝의 물웅덩이")]};
    const value=[m.v*14,m.v*14,0,m.drag*8,0,m.pressure*11,m.work*3][i];
    const bar=part("bar","result",220,-55,{h:value,m:"sun"});
    return {B:[b,bar],L:[under(bar,i<2?"도착 빠르기":i===3?"공기 저항":i===5?"평균 압력":"한 일")],V:[[220,-55,185]]};
  });
  return [viking,carousel,tower,water];
})();
