/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const gravity=9.8, tau=2*Math.PI;
const fmt=(v,d=2)=>String(+v.toFixed(d));
const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const line3=(p,tone="acc",arrow=0,over=0)=>({p,tone,arrow,over});
const disc=(id,x,y,z,r,tone="sun",d=10,rot=0)=>({id,x:x-r,y:y-d/2,z:z-r,w:r*2,d,h:r*2,tone,rot,...WHEEL});
const slider=(s,key,title,min,max,step,unit)=>range(title,key,s[key],min,max,step,fmt(s[key])+unit,min+unit,max+unit);
const runBtn=(label="움직이기")=>playBtn("run",label,16);
const lab=(n,h,b,scene,c,k="직접 해보기")=>({n,h,b:"<p>"+b+"</p>",scene,c,k});
function clockwork(defaults,duration,rate=1){
  return {init:()=>({step:0,t:0,...defaults}),
    enter:s=>Object.assign(s,defaults,{t:0}),changed:s=>{s.t=0;},
    acts:{run:(s,dt)=>{
      const end=duration(s);
      if(s.t>=end) s.t=0;
      s.t=Math.min(end,s.t+dt*rate);
      return s.t<end;
    }}};
}

// 공의 질량으로 나눈 저항력은 -k |v| v. 중점법으로 착지까지 적분해요.
const L1=(()=>{
  function flight(s){
    const a=s.angle*tau/360,g=s.moon?1.62:gravity,k=s.drag*.01;
    let u=20*Math.cos(a),v=20*Math.sin(a);
    if(!k){
      const T=2*v/g;
      return samples(120,q=>{const t=T*q;return {t,x:u*t,z:g*t*(T-t)/2,u,v:v-g*t};});
    }
    let x=0,z=0,t=0;
    const path=[{x,z,t,u,v}],dt=.005;
    while(z>=0){
      const c=k*Math.hypot(u,v),U=u-c*u*dt/2,V=v-(g+c*v)*dt/2,D=k*Math.hypot(U,V);
      const h=z+V*dt<0?-z/V:dt;
      x+=U*h; z+=V*h; t+=h; u-=D*U*h; v-=(g+D*V)*h;
      path.push({x,z:Math.max(0,z),t,u,v});
      if(h<dt) break;
    }
    return path;
  }
  function read(s){
    const path=flight(s),end=path.at(-1),q=s.step===1?s.phase/100:s.t/4;
    const i=q*(path.length-1),j=Math.floor(i),p=path[j],r=path[j+1]||p;
    const now=Object.fromEntries(Object.keys(p).map(k=>[k,p[k]+(r[k]-p[k])*(i-j)]));
    return {path,end,now};
  }
  function scene(s){
    const {path,end,now}=read(s),scale=s.step===3?2.25:13.5;
    const point=({x,z})=>{const a=(scale*x-275)/Math.SQRT2;return [a,-a,24+scale*z];};
    const [x,y,z]=point(now),[X,Y]=point(end);
    // 등각 투영 뒤에도 공과 반사광이 원으로 보이도록 바닥 두 축을 보정해요.
    const spot=(id,r,dx,dy,h,tone)=>prism(id,circleP().map(([u,v])=>{
      const a=(2*r*u+dx)/Math.sqrt(3),b=2*r*v+dy;
      return [x+a+b,y-a+b];
    }),{axis:"z",z:h,t:1,tone});
    const B=[spot("ball",21,0,0,z,"sun"),spot("shine",4,-7,-6,z+1,"thin"),
      {id:"target",x:X-17,y:Y-17,z:0,w:34,d:34,h:2,...CYL,tone:"acc"}];
    const W=[line3([[-205,205,0],[205,-205,0]],"solid thick"),line3(path.map(point))];
    if(s.step<2){
      for(let i=0;i<=8;i++){
        const [a,b,h]=point(path[i*15]);
        W.push(line3([[a,b,0],[a,b,h]],"mute"));
        if(Math.hypot((a-x)*Math.sqrt(3),h-z)>31) B.push(disc("dot"+i,a,b,h,4,"dark",3));
      }
      if(!s.step) W.push(line3([[x,y,z+32],[x+52,y-52,z+32]],"solid",1));
      else if(Math.abs(now.v)>1) W.push(line3([[x+22,y-22,z],[x+22,y-22,z+now.v*5]],"solid",1));
    }else if(s.step!==3||s.moon){
      const ref=flight({...s,angle:45,moon:0,drag:0});
      W.unshift(line3(ref.map(point),"mute"));
    }
    return {B,W,V:[[-240,240,260],[255,-255,-60]]};
  }
  return {id:"throw",title:"던진 공의 길",sub:"초속 20m로 던진 공이 어디에 떨어질까요?",legend:"공기저항을 뺀 예시예요. 점은 같은 시간 간격으로 찍었어요.",
    ...clockwork({phase:50,angle:45,moon:0,drag:0},()=>4),
    enter:s=>Object.assign(s,{t:0,phase:50,angle:s.step===2?30:45,moon:+(s.step===3),drag:s.step===4?2:0}),
    goals:[["가로와 세로 속도",1],["가장 멀리 가는 각도",2],["중력과 공기저항의 영향",4]],
    hud:s=>{const {now:p,end:e}=read(s);
      return s.step<2?[["시간",fmt(p.t)+"초"],["가로",fmt(p.u,1)+" m/s",!s.step],["세로",fmt(p.v,1)+" m/s",s.step]]:
        [["중력", (s.moon?1.62:9.8)+" m/s²"],["비행",fmt(e.t)+"초"],["거리",fmt(e.x,1)+" m",1]];},
    steps:[
      lab("가로","가로 간격을 눈으로 재 봐요","공이 높이 올라가도 가로로 미는 힘은 없어요. 같은 시간에 <b>가로로 같은 거리</b>를 가요. 점 아래 선을 따라 바닥의 간격을 비교해 보세요.",scene,()=>ctl(runBtn("던지기")),"관찰"),
      lab("세로","꼭대기에서도 앞으로 가요","중력은 세로 속도를 1초마다 9.8 m/s씩 아래로 바꿔요. 올라갈 때는 느려지고 내려올 때는 빨라져요. 가로 운동과 합치면 <b>포물선</b>이 돼요.",scene,
        s=>ctl(slider(s,"phase","비행 시간의 비율",0,100,1,"%"))+"<p>세로 속도가 음수면 아래로 가요.</p>"),
      {...lab("각도","30도와 60도 중 누가 멀리 갈까요?","처음 속력이 같고 출발과 착지 높이가 같을 때, 공기저항이 없으면 <b>45도</b>에서 가장 멀리 가요. 30도와 60도는 머무는 시간이 달라도 거리는 같아요.",scene,
        s=>ctl(slider(s,"angle","던지는 각도",15,75,5,"°")+runBtn("던지기"))),legend:"옅은 선은 45도로 던진 길이에요. 재생은 어느 각도든 4초로 맞췄어요."},
      {...lab("달","달에서는 왜 오래 떠 있을까요?","달의 중력은 지구의 약 6분의 1이에요. 같은 각도와 속력으로 던지면 떨어질 때까지 약 6배 멀리 가요.",scene,
        s=>ctl(picks("던지는 곳","moon",["지구","달"],s.moon)+runBtn("던지기"))),legend:"두 곳 모두 공기저항을 뺐어요. 재생은 비행 시간을 4초로 맞췄어요."},
      {...lab("저항","공기가 가로 속도도 줄여요","공기는 공이 움직이는 반대쪽으로 힘을 줘요. 저항을 키워 보세요. 공이 낮게 뜨고 더 가까운 곳에 떨어져요.",scene,
        s=>ctl(slider(s,"drag","저항의 세기",0,4,1,"")+runBtn("던지기"))),legend:"저항 가속도를 세기 × 0.01 × 속력²으로 둔 예시예요. 옅은 선은 저항이 없을 때예요."}
    ]};
})();

const track=()=>[{id:"rail",x:-260,y:-36,z:-14,w:520,d:72,h:14,tone:"dark"},
  ...samples(10,(q,i)=>({id:"tick"+i,x:-251+500*q,y:36,z:-12,w:3,d:2,h:10,tone:"sun thin"}))];
function cart(id,x,m,tone="acc"){
  const B=[{id,x:x-40,y:-24,z:28,w:80,d:48,h:32,face:fmt(m)+" kg",fs:16,tone}];
  for(const j of [-1,1]){
    const a=x+j*23;
    B.push(disc(id+"wheel"+j,a,25,14,14,"dark",12,-x/14),
      {...disc(id+"hub"+j,a,33,14,8,"sun thin",4,-x/14),p:gearP(6,.25)});
  }
  return B;
}
const arrow3=(x,z,len,tone="acc")=>line3([[x,0,z],[x+len,0,z]],tone,1,1);
const railView=[[-260,-36,155],[260,36,-24]];
const L2=(()=>{
  function calc(s){
    const pair=s.step===4,F=s.step?s.force:0,a=(F-s.brake)/s.mass,t=s.t;
    const v0=s.step?0:4;
    return {pair,F,a,t,v:v0+a*t,x:v0*t+a*t*t/2};
  }
  function scene(s){
    const {pair,F,t,v,x}=calc(s),X=pair?-40-x*9:-200+x*22;
    const B=[...track(),...cart("A",X,s.mass)],W=[];
    if(pair){
      const Y=40+F*t*t*9/4;
      B.push(...cart("B",Y,2,"sun"));
      W.push(arrow3(X,88,-F*14),arrow3(Y,88,F*14,"sun"));
    }else{
      if(F) W.push(arrow3(X,100,F*14));
      if(s.brake) W.push(arrow3(X,70,-s.brake*14,"sun"));
      if(!s.step) W.push(arrow3(X,90,v*15,"solid"));
    }
    return {B,W,V:[...railView,[335,0,0],[-310,0,140]]};
  }
  const mass=s=>slider(s,"mass","수레 질량",1,5,1," kg");
  return {id:"force",title:"밀면 왜 빨라질까",sub:"수레가 2초 동안 얼마나 빨라지는지 살펴봐요.",legend:"수평 선로 위 수레예요. 바퀴의 회전 관성은 뺀 예시예요.",
    ...clockwork({force:4,mass:2,brake:0},()=>2,.6),
    enter:s=>Object.assign(s,{t:0,force:4,mass:2,brake:s.step===3?2:0}),
    goals:[["관성과 알짜힘",0],["힘과 질량으로 가속도 구하기",2],["마찰과 작용·반작용",4]],
    hud:s=>{const {pair,F,a,v,t}=calc(s);
      return pair?[["왼쪽 힘","−"+F+" N"],["오른쪽 힘",F+" N"],["왼쪽 가속도",fmt(-a)+" m/s²",1]]:
        [["알짜힘",F-s.brake+" N"],["가속도",fmt(a)+" m/s²",1],["속도",fmt(v)+" m/s"]];},
    steps:[
      lab("관성","손을 떼도 계속 굴러가요","힘을 모두 더한 <b>알짜힘</b>이 0이면, 멈춰 있던 물체는 그대로 있고 움직이던 물체는 같은 속도로 쭉 가요. 이 성질을 관성이라고 해요.",scene,()=>ctl(runBtn("손 떼기")),"관찰"),
      lab("힘","더 세게 밀면 어떻게 될까요?","속도가 시간에 따라 얼마나 빠르게 바뀌는지를 <b>가속도</b>라고 해요. 멈춰 있던 2 kg 수레를 4 N(뉴턴)으로 밀면 매초 속도가 2 m/s씩 늘어요.",scene,
        s=>ctl(slider(s,"force","미는 힘",0,8,1," N")+runBtn("밀기"))),
      lab("질량","짐이 늘면 덜 빨라져요","<b>알짜힘 = 질량 × 가속도</b>예요. 같은 힘으로 밀 때 질량을 두 배로 늘리면 가속도는 절반이 돼요.",scene,
        s=>ctl(mass(s)+runBtn("밀기"))+`<p>4 N ÷ ${s.mass} kg ≈ ${fmt(4/s.mass)} m/s²</p>`),
      lab("마찰","두 힘이 한 수레에 걸려요","4 N으로 밀어요. 제동 장치가 주는 마찰력은 반대 방향이에요. 두 힘이 같으면 멈춰 있던 수레는 출발하지 않아요.",scene,
        s=>ctl(slider(s,"brake","반대쪽 마찰력",0,4,1," N")+runBtn("밀기"))),
      lab("반작용","서로 밀면 둘 다 움직여요","두 수레가 일정한 힘으로 서로 밀어요. 힘의 크기는 같고 방향은 반대예요. 이 <b>작용과 반작용</b>은 서로 다른 수레에 걸려서 한 수레 안에서 상쇄되지 않아요.",scene,
        s=>ctl(slider(s,"mass","왼쪽 질량",1,5,1," kg")+runBtn("서로 밀기")),"직접 해보기")
    ]};
})();

function pendulum(a,length=195,limit=tau/6){
  const x=length*Math.sin(a),z=260-length*Math.cos(a);
  return {B:[{id:"beam",x:-85,y:-40,z:250,w:170,d:28,h:22,tone:"dark"},
    rod("cord",[0,260],[x,z],{width:4,y:-12,t:4,tone:"dark"}),
    disc("pivot",0,-3,260,10,"acc"),disc("bob",x,3,z,23,"sun",22)],
    W:[line3(samples(64,q=>[length*Math.sin(limit*(2*q-1)),3,260-length*Math.cos(limit*(2*q-1))]),"mute")],
    V:[[-220,0,260],[220,0,0]]};
}

// 속도 베를레 방법으로 각도와 각속도 또는 비탈을 따른 거리와 속도를 구해요.
function integrate(x,v,acc,t){
  const n=Math.max(1,Math.ceil(t*400)),h=t/n;
  for(let i=0;i<n;i++){
    v+=acc(x)*h/2; x+=v*h; v+=acc(x)*h/2;
  }
  return [x,v];
}
const L3=(()=>{
  const finish=s=>Math.sqrt(8/(gravity/2-s.friction));
  function energy(s){
    if(s.step<2){
      const [a,w]=integrate(tau/6,0,x=>-gravity*Math.sin(x)/2,s.t);
      return {a,U:2*gravity*(1-Math.cos(a)),K:2*w*w,Q:0};
    }
    const [x,v]=integrate(0,0,()=>gravity/2-s.friction,s.t);
    return {x,U:gravity*Math.max(0,2-x/2),K:v*v/2,Q:s.friction*x};
  }
  function scene(s){
    const {a,x,U,K,Q}=energy(s);
    const sc=s.step<2?pendulum(a):{
      B:[prism("slope",[[-195,0],[-195,225],[195,0]],{y:-33,t:66,tone:"dark"}),
        {...disc("bob",-168+86.6*x,0,233.65-50*x,21,"sun",30,-tau/12),p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]}],
      W:[],V:[[-230,0,280],[240,0,-20]]};
    // 화면 아래쪽에 합이 고정된 눈금을 놓아요.
    let at=-144;
    for(const [v,color] of [[U,"sun thick"],[K,"acc thick"],[Q,"solid thick"]]){
      const next=at+288*v/(s.step<2?9.8:19.6);
      if(next-at>.01) sc.W.push(line3([[at,-at,-155],[next,-next,-155]],color));
      at=next;
    }
    return sc;
  }
  const lift=s=>{
    const z=180*s.t/s.seconds;
    const end=228-z,rot=-z/46;
    return {B:[{id:"beam",x:-100,y:-35,z:356,w:200,d:40,h:20,tone:"dark"},
      rod("hanger",[0,356],[0,295],{width:18,y:-12,t:16,tone:"dark"}),
      disc("pulley",0,15,295,44,"sun",22,rot),
      disc("axle",0,30,295,10,"dark",8),
      disc("mark",27*Math.cos(rot),28,295+27*Math.sin(rot),5,"acc",4),
      rod("cable",[-46,295],[-46,z+48],{width:4,y:13,t:4,tone:"dark"}),
      rod("pull",[46,295],[46,end],{width:4,y:13,t:4,tone:"dark"}),
      {id:"handle",x:26,y:7,z:end-10,w:40,d:16,h:10,tone:"acc"},
      {id:"load",x:-90,y:-10,z,w:88,d:50,h:48,tone:"acc",face:"2 kg"},
      {id:"floor",x:-110,y:-22,z:-14,w:128,d:74,h:14,tone:"dark"}],
      W:[line3([[88,15,end+32],[88,15,end-24]],"acc",1)],V:[[-130,0,385],[130,0,-20]]};
  };
  return {id:"energy",title:"에너지는 사라지지 않아요",sub:"추와 미끄럼 블록의 에너지를 줄(J) 단위로 세어 봐요.",legend:"1 kg 예시예요. 아래 띠는 왼쪽부터 위치에너지, 운동에너지, 열에너지예요.",
    ...clockwork({friction:0,seconds:2},s=>s.step<2?6:s.step<4?finish(s):s.seconds,.65),
    enter:s=>Object.assign(s,{friction:s.step===3?2:0,seconds:2,t:s.step===1?.76:0}),
    changed:(s,k)=>{if(k!=="t")s.t=s.step===3?finish(s):0;},
    goals:[["높이와 속력에 담긴 에너지",1],["마찰로 생긴 열",3],["일과 일률의 차이",5]],
    hud:s=>{
      if(s.step>=4) return [["높이",fmt(2*s.t/s.seconds)+" m"],["한 일",fmt(39.2*s.t/s.seconds,1)+" J"],["일률",fmt(39.2/s.seconds,1)+" W",1]];
      const {U,K,Q}=energy(s);
      return [["위치",fmt(U,1)+" J"],["운동",fmt(K,1)+" J"],...(s.step===3?[["열",fmt(Q,1)+" J"]]:[]),["합",fmt(U+K+Q,1)+" J",1]];
    },
    steps:[
      lab("높이","높이 든 추에 에너지가 있어요","진자는 줄에 매달려 흔들리는 추예요. 가장 낮은 곳보다 1 m 높이 들면 <b>위치에너지</b>가 1 kg × 9.8 m/s² × 1 m만큼 쌓여요.",scene,()=>ctl(runBtn("놓아 보기")),"관찰"),
      lab("속력","맨 아래에서 가장 빨라요","추가 내려오면 위치에너지가 줄어든 만큼 <b>운동에너지</b>가 늘어요. 운동에너지는 질량 × 속력² ÷ 2예요. 마찰이 없으면 둘의 합이 일정해요.",scene,
        s=>ctl(slider(s,"t","놓은 뒤",0,6,.01,"초")+runBtn("흔들기"))),
      lab("비탈","비탈 끝에서는 얼마가 될까요?","2 m 높이에서 블록을 놓아요. 마찰이 없으니 비탈 끝에서 위치에너지 19.6 J이 모두 운동에너지로 바뀌어요.",scene,
        s=>ctl(runBtn("미끄러뜨리기")),"관찰"),
      lab("열","마찰로 줄어든 에너지는 어디로 갈까요?","마찰로 블록과 비탈이 따뜻해져요. 끝까지 4 m를 미끄러지면 <b>마찰력 × 4 m</b>만큼 열에너지가 늘어요. 이것까지 더해 보세요.",scene,
        s=>ctl(slider(s,"friction","마찰력",0,4,.5," N")+runBtn("미끄러뜨리기"))),
      {...lab("일","힘을 써서 짐을 들어 올려요","힘을 준 방향으로 물체를 옮기면 <b>일</b>을 해요. 19.6 N으로 짐을 2 m 들어 올리면 39.2 J의 일을 해요. 짐의 위치에너지도 그만큼 늘어요.",lift,
        ()=>ctl(runBtn("들어 올리기")),"원리"),legend:"도르래의 마찰과 출발·정지 구간을 뺀 예시예요."},
      {...lab("일률","같은 일을 절반의 시간에 하면요?","1초에 하는 일이 <b>일률</b>이에요. 1초에 1 J이면 1 W(와트)예요. 같은 짐을 같은 높이까지 두 배 빨리 들면 일률도 두 배예요.",lift,
        s=>ctl(slider(s,"seconds","걸리는 시간",1,5,1,"초")+runBtn("들어 올리기"))),legend:"일률은 39.2 J을 걸리는 시간으로 나눠 구해요."}
    ]};
})();

const L4=(()=>{
  function impact(s){
    const m=s.mass,stick=s.step===2||s.mode===1;
    const u=stick?4/(2+m):2*(2-m)/(2+m),v=stick?u:8/(2+m);
    const after=s.t>=1;
    return {u,v,a:after?u:2,b:after?v:0};
  }
  function scene(s){
    const {a,b}=impact(s),t=s.t-1,x=-40+60*t*a,y=40+60*t*b;
    const W=[];
    if(a) W.push(arrow3(x,95,35*a));
    if(b) W.push(arrow3(y,95,35*b,"sun"));
    return {B:[...track(),...cart("A",x,2),...cart("B",y,s.mass,"sun")],W,V:[...railView,[320,0,0]]};
  }
  function cushion(s){
    const d=s.ms*.9,q=s.t,x=135-d*(1-q)**2;
    return {B:[...track(),...cart("A",x,2),
      {id:"wall",x:190,y:-32,z:0,w:24,d:64,h:94,tone:"dark"},
      prism("bag",samples(40,u=>{
        const round=v=>Math.sign(v)*Math.sqrt(Math.abs(v));
        return [190-(150-x)*(1-round(Math.cos(tau*u)))/2,46+(34+q*10)*round(Math.sin(tau*u))];
      }).slice(0,-1),{y:-32,t:64,tone:"sun"})],
      W:[arrow3(x,110,-4000/s.ms)],V:[...railView,[-240,0,125]]};
  }
  const trial=s=>ctl(slider(s,"mass","오른쪽 질량",1,5,1," kg")+runBtn("충돌시키기"));
  const pad=s=>ctl(slider(s,"ms","멈추는 시간",20,200,10," ms")+runBtn("천천히 보기"));
  return {id:"momentum",title:"부딪히는 순간",sub:"두 수레가 주고받은 운동량을 비교해 봐요.",legend:"외부에서 미는 힘은 없어요. 오른쪽 속도를 양수로 잡았어요.",
    ...clockwork({mass:2,mode:0,ms:100},s=>s.step>=4?1:2,.55),
    enter:s=>Object.assign(s,{mass:2,mode:0,ms:s.step===4?20:120,t:s.step>0&&s.step<4?2:0}),
    changed:s=>{s.t=s.step<4?2:0;},
    goals:[["운동량과 방향",0],["두 충돌에서 보존되는 양",3],["충격량과 평균 힘",5]],
    hud:s=>{if(s.step>=4)return [["속력",fmt(2*(1-s.t))+" m/s"],["총 충격량","4 N·s"],["평균 힘",fmt(4000/s.ms,1)+" N",1]];
      const {a,b}=impact(s);
      return [["왼쪽",fmt(a)+" m/s"],["오른쪽",fmt(b)+" m/s"],["총 운동량",fmt(2*a+s.mass*b)+" kg·m/s",1]];},
    steps:[
      lab("운동량","움직임에도 방향이 있어요","<b>운동량은 질량 × 속도</b>예요. 2 kg 수레가 오른쪽으로 2 m/s로 가면 운동량은 4 kg·m/s예요. 같은 질량의 수레와 튕기면 누가 이 운동량을 가져갈까요?",scene,()=>ctl(runBtn("부딪쳐 보기")),"관찰"),
      lab("튕기기","무거운 수레에 부딪히면요?","두 수레의 운동량 합과 운동에너지 합이 모두 유지되는 <b>탄성 충돌</b>이에요. 오른쪽을 더 무겁게 하면 왼쪽 수레가 뒤로 튕겨요.",scene,trial),
      lab("붙기","붙으면 같은 속도로 가요","붙은 뒤 속도는 <b>전체 운동량 ÷ 전체 질량</b>이에요. 오른쪽 질량을 늘리면 둘이 함께 가는 속도가 줄어요.",scene,
        s=>ctl(slider(s,"mass","오른쪽 질량",1,5,1," kg")+runBtn("붙여 보기"))+`<p>4 ÷ ${2+s.mass} ≈ ${fmt(4/(2+s.mass))} m/s</p>`),
      lab("비교","붙을 때 무엇이 달라질까요?","바깥에서 힘을 주지 않으면 두 경우 모두 <b>총 운동량</b>이 같아요. 붙을 때 줄어든 운동에너지는 변형이나 열, 소리 등으로 바뀌어요.",scene,
        s=>{const {u,v}=impact(s);return ctl(picks("충돌 방식","mode",["튕기기","붙기"],s.mode)+runBtn("비교하기"))+`<p>운동에너지 합은 4 J에서 <b>${fmt(u*u+v*v)} J</b>로 돼요.</p>`;}),
      {...lab("충격량","멈추려면 얼마나 밀어야 할까요?","<b>충격량</b>은 운동량의 변화예요. 수레를 멈추려면 왼쪽으로 4 N·s가 필요해요. 평균 힘에 힘을 받은 시간을 곱하면 충격량이 돼요.",cushion,pad),legend:"힘이 일정한 예시예요. 힘과 충격량은 크기로 표시해요. 1 ms는 0.001초예요."},
      {...lab("에어백","더 오래 밀면 힘은 작아져요","에어백은 몸이 멈추는 시간을 늘려 줘요. 수레 앞의 주머니처럼요. 같은 충격량이라면 시간을 두 배로 늘릴 때 <b>평균 힘은 절반</b>이 돼요.",cushion,pad),legend:"수레로 원리를 보여 주는 예시예요. 화살표는 평균 힘이에요."}
    ]};
})();

const L5=(()=>{
  const period=s=>tau*Math.sqrt(s.step===1?s.length/gravity:s.mass/40);
  // 질량 1 kg, 고유 진동수 1 Hz, 감쇠 계수 1 kg/s인 강제 진동의 정상 상태
  function response(s){
    const w=tau*s.freq,d=tau*tau-w*w;
    return {amp:tau/Math.hypot(d,w),lag:Math.atan2(w,d)};
  }
  function spring(s){
    const driven=s.step===5,{amp,lag}=response(s);
    const z=117+68*(driven?amp*Math.cos(tau*s.freq*s.t-lag):Math.cos(tau*s.t/period(s)));
    const B=[{id:"beam",x:-85,y:-36,z:350,w:170,d:72,h:18,tone:"dark"},
      {id:"bob",x:-38,y:-27,z:z-24,w:76,d:54,h:48,face:s.mass+" kg",fs:17,tone:"sun"}];
    const W=[line3(samples(180,q=>[22*Math.sin(9*tau*q),-14*Math.cos(9*tau*q),350-(326-z)*q]),"solid thick"),
      line3([[-112,0,117],[112,0,117]],"mute")];
    if(driven){
      const f=60*Math.cos(tau*s.freq*s.t);
      if(Math.abs(f)>5) W.push(line3([[86,0,z],[86,0,z+f]],"acc",1));
    }
    return {B,W,V:[[-125,0,380],[125,0,-35]]};
  }
  function waves(s){
    const mix=s.step>=3,phase=s.phase*tau/360;
    const B=[],W=[];
    for(const i of mix?[0,1,2]:[0]){
      const base=mix?300-132*i:120,tone=["acc","sun","solid"][i];
      const point=q=>{
        const x=200*q-100,a=tau*(q*8/s.lambda-s.freq*s.t);
        const u=Math.cos(a),v=Math.cos(a+phase);
        return [x,-x,base+(mix?27:64)*[u,v,u+v][i]];
      };
      W.push(line3([[-100,100,base],[100,-100,base]],"mute"),
        line3(samples(160,point),tone+" thick"));
      const [x,y,z]=point(.5);
      B.push(disc("bead"+i,x,y,z,9,i===2?"dark":tone,8));
    }
    return {B,W,V:[[-132,132,mix?352:230],[132,-132,-38]]};
  }
  const phaseCtl=s=>ctl(slider(s,"phase","두 번째 파동의 위상차",0,180,15,"°")+runBtn("파동 보내기"));
  return {id:"waves",title:"흔들림과 파동",sub:"한 번 왕복하는 시간부터 두 파동이 만나는 순간까지 살펴봐요.",legend:"마찰을 뺀 예시예요. 용수철은 1 m 늘릴 때 40 N이 필요해요. 주기만 비교하려고 추가 멈추는 높이는 같게 그렸어요.",
    ...clockwork({mass:1,length:1,freq:1,lambda:2,phase:0},()=>Infinity),
    enter:s=>Object.assign(s,{t:0,mass:1,length:1,freq:1,lambda:2,phase:s.step===4?180:0}),
    goals:[["용수철과 진자의 주기",1],["파장의 길이와 파동의 속력",2],["두 파동의 합",4],["공명이 일어나는 조건",5]],
    hud:s=>{
      if(s.step<2)return [["주기",fmt(period(s))+"초",1],["진동수",fmt(1/period(s))+" Hz"],["지난 시간",fmt(s.t,1)+"초"]];
      if(s.step===2)return [["진동수",s.freq+" Hz"],["파장",s.lambda+" m"],["속력",fmt(s.freq*s.lambda)+" m/s",1]];
      if(s.step===5)return [["고유 진동수","1 Hz"],["흔들림 폭",fmt(response(s).amp)+" m",1]];
      const a=tau*(4/s.lambda-s.freq*s.t),u=Math.cos(a),v=Math.cos(a+s.phase*tau/360);
      return [["위",fmt(u)+" cm"],["가운데",fmt(v)+" cm"],["합",fmt(u+v)+" cm",1]];
    },
    steps:[
      lab("용수철","한 번 돌아오는 데 얼마나 걸릴까요?","같은 자리로 같은 방향을 향해 돌아오는 시간이 <b>주기</b>예요. 용수철의 주기는 2π × √(질량 ÷ 용수철 상수)예요. 질량을 4배로 바꾸면 주기는 2배예요.",spring,
        s=>ctl(slider(s,"mass","추의 질량",1,5,1," kg")+runBtn("놓아 보기"))),
      {...lab("진자","긴 줄일수록 천천히 흔들려요","작게 흔들리는 진자의 주기는 약 <b>2π × √(줄 길이 ÷ 중력 가속도)</b>예요. 줄을 네 배로 늘려 보세요. 주기가 어떻게 바뀌나요?",
        s=>pendulum(.16*Math.cos(tau*s.t/period(s)),100*s.length,.16),
        s=>ctl(slider(s,"length","줄 길이",.5,2,.1," m")+runBtn("흔들기"))),legend:"작은 각도에서 쓰는 근삿값이에요. 중력 가속도는 9.8 m/s²예요."},
      {...lab("속력","마루가 1초에 얼마나 갈까요?","마루 사이는 파장, 초당 진동 횟수는 진동수(Hz)예요. <b>파동의 속력 = 진동수 × 파장</b>이에요.",waves,
        s=>ctl(slider(s,"lambda","파장",1,5,.5," m")+slider(s,"freq","진동수",.5,2.5,.5," Hz")+runBtn("파동 보내기"))),legend:"길이 8 m인 줄의 예시예요. 속력이 달라지면 줄의 팽팽함도 달라진다고 봐요."},
      {...lab("겹침","마루끼리 만나면 두 배가 돼요","두 파동이 만나면 같은 곳에서의 높이를 더해요. 기준선 아래는 음수예요. <b>위상차</b>는 두 파동이 한 주기에서 얼마나 어긋났는지 각도로 나타낸 거예요.",waves,phaseCtl),legend:"위 두 파동을 더한 결과가 맨 아래예요. 점 세 개의 높이를 비교해 보세요."},
      {...lab("상쇄","마루와 골이 만나면 평평해져요","같은 크기의 두 파동이 반 주기(180°) 어긋나면 모든 곳에서 합이 0이에요. 각도를 조금 줄이면 아래 선이 다시 출렁여요.",waves,phaseCtl),legend:"각 선의 가운데 점에서 기준선 위아래로 움직인 거리를 재요."},
      {...lab("공명","박자가 맞으면 크게 흔들려요","그네를 알맞은 때마다 밀어 주듯, 스스로 흔들리는 <b>고유 진동수</b> 가까이에서 반복해 힘을 주면 흔들림이 커져요. 이 현상이 공명이에요.",spring,
        s=>ctl(slider(s,"freq","미는 진동수",.5,1.5,.05," Hz")+runBtn("밀어 보기"))),legend:"저항이 있는 용수철을 오래 민 예시예요. 화살표는 미는 힘, 폭은 중심에서 가장 멀어진 거리예요."}
    ]};
})();

startApp("motion",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
