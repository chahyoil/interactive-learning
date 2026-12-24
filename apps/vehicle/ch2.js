"use strict";
const [ESCAL,FERRIS,CABLECAR,ZIPLINE]=(()=>{
  const tau=Math.PI*2, g=9.81, ink="#304461", gold="#ffb72d", blue="#2689bc";
  const many=(n,f)=>seq(n,f).join("");
  const ring=(x,y,z,r,a=0)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  const wheel=(x,y,z,r,a,color=ink)=>pg(seq(32,i=>ring(x,y,z,r,i*tau/32)),color)
    +many(4,i=>line([[x,y,z],ring(x,y,z,r*.83,a+i*tau/4)],i?"#c5d8ec":gold,Math.max(2,r*.13)));
  const cabin=(x,y,z,m,k=1)=>line([[x,y,z],[x,y,z-14*k]],ink,4)
    +cube(x-16*k,y-11*k,z-42*k,32*k,22*k,28*k,MAT[m])
    +onF(x-13*k,z-32*k,26*k,14*k,y+11*k,"#d9f5ff")
    +onR(y-8*k,z-32*k,16*k,14*k,x+16*k,"#8ecce3")
    +onF(x-k,z-32*k,2*k,14*k,y+11*k,ink);
  const limit=v=>Math.min(1,Math.max(0,v));
  // 계단은 위쪽 길과 아래쪽 길을 양 끝의 반원으로 이어요.
  SIZE.vehicle2Steps=[432,100,280];
  ART.vehicle2Steps=(w,d,h,o)=>{
    const {phase:t,mode:s,rise:H}=o, floor=x=>65+H*limit((360-x)/288);
    const rail=(y,z)=>[[24,y,65+H+z],[72,y,65+H+z],[360,y,65+z],[408,y,65+z]];
    let a=line(rail(10,55),ink,9)+line(rail(10,0),blue,6);
    for(const x of [26,72,168,264,360,406]) a+=line([[x,10,floor(x)],[x,10,floor(x)+55]],ink,4);
    const n=s===2?o.amount:12, pitch=288/n, half=n+6;
    for(const x of [24,408]) a+=wheel(x,56,floor(x)-27,24,t*2*half*pitch/24,s===5&&o.lock?"#c44543":ink);
    for(const back of [1,0]){
      for(let i=0;i<2*half;i++){
        const u=(i+2*half*t)%(2*half), j=u%half, turn=j>n+4, f=(j-n-4)*Math.PI/2;
        if(+(u>=half)!==back) continue;
        const dist=j<=2?j*24:j<=n+2?48+(j-2)*pitch:336+24*Math.min(2,j-n-2);
        const x=back?24+dist:408-dist,
          X=x+(turn?(back?1:-1)*24*Math.sin(f):0),
          z=floor(x)-24+(back?-1:1)*24*(turn?Math.cos(f):1);
        const width=j>=2&&j<n+2?pitch:24;
        a+=cube(X-width/2+1,14,z-10,width-2,69,10,MAT[i===0?"sun":back?"steel":"acc"]);
        if(!back) a+=onT(X-width/2+1,14,3,69,z+.3,gold);
        if(s===1&&!turn&&!back) a+=wheel(X-7,85,z-5,4,t*36,ink)+wheel(X+7,85,z-11,4,t*36,blue);
      }
    }
    if(s===1) a+=line(rail(86,-5+7*H/288),ink,2)+line(rail(86,-11-7*H/288),blue,2);
    if(s===3||s===4){
      const x=408-384*((t*36/16*(o.walk?2:1))%1);
      const hand=408-384*((t*36/16)%1);
      a+=man(x,48,floor(x),65,"violet")+cube(hand-7,4,floor(hand)+49,14,14,12,MAT.sun);
    }
    if(s===5&&o.lock) a+=pg([[386,87,56],[408,87,48],[385,87,30]],"#ef604c");
    if(s===6) a+=many(49,i=>line([[72+i*6,86,floor(72+i*6)+7],[72+i*6,76,floor(72+i*6)+1]],ink,3));
    return a;
  };
  SIZE.vehicle2Wheel=[424,86,474];
  ART.vehicle2Wheel=(w,d,h,o)=>{
    const {phase:t,count:n,mode:s,radius:r}=o, z=r+66, at=(u,R=r)=>ring(212,40,z,R,tau*(t+u)-Math.PI/2);
    let a=cube(85,5,0,254,76,12,MAT.steel);
    for(const x of [110,314]) a+=line([[x,22,12],[212,22,z]],ink,13);
    a+=line(seq(81,i=>at(i/80)),ink,10)+line(seq(81,i=>at(i/80,r-12)),blue,4);
    for(let i=0;i<n;i++){
      const u=i/n, p=at(u);
      a+=line([[212,40,z],p,at(u+1/(2*n),r-12),at(u+1/n)],s===0?blue:"#879db9",3);
    }
    a+=wheel(212,48,z,23,t*tau);
    for(const x of [110,314]) a+=line([[x,66,12],[212,66,z]],"#50789f",10);
    if(s===4) a+=cube(180,25,12,64,34,19,MAT.acc)+wheel(212,42,43,23,-t*tau*r/23);
    for(let i=0;i<n;i++){
      const loaded=s===3&&(i===0||i===o.second);
      a+=cabin(...at(i/n),loaded?"bad":i===0?"sun":i%2?"teal":"acc",loaded?1.25:n>12?.73:1);
    }
    return a;
  };
  SIZE.vehicle2Rope=[486,136,245];
  ART.vehicle2Rope=(w,d,h,o)=>{
    const {phase:t,mode:s}=o;
    let a="";
    if(o.zip){
      const height=u=>s===4?108+100*Math.max(0,.6-u):108+o.drop*(1-u)-4*o.sag*u*(1-u);
      for(const u of [0,1]) {
        const x=43+400*u, b=height(u);
        a+=cube(x-6,52,0,12,16,b+18,MAT.navy)+cube(x-36,25,b-75,72,82,9,MAT.teal);
      }
      for(const y of s===5?[38,66]:[66]) a+=line(seq(61,i=>[43+400*i/60,y,height(i/60)]),ink,4);
      const x=43+400*t,z=height(t), r=s===1?15:9;
      if(s===4) a+=line(seq(25,i=>[443-(126-o.spring*o.progress)*(1-i/24),66,108+(i%2?9:-9)]),gold,4);
      if(s===5) a+=line([[x,66,z-32],[x,38,z+6],[x+9,38,z+6],[x+9,38,z-6],[x,38,z-6]],o.clip?gold:ink,o.clip?7:4);
      for(const j of [-1,1]) a+=wheel(x+j*r,68,height(t+j*r/400)+r,r,-400*t/r,s===5&&!o.clip?blue:ink);
      a+=line([[x-r,70,z+r],[x+r,70,z+r],[x,70,z-26],[x-r,70,z+r]],blue,4)
        +man(x,70,z-66,o.size,"violet")+line([[x-8,76,z-43],[x+8,76,z-43],[x,76,z-26]],gold,4);
      if(o.force) a+=line([[x+12,80,z-27],[x+12+o.force,80,z-27]],"#e76048",5);
      return a;
    }
    for(const x of [63,423]){
      const z=s===1?170:x===63?220:120;
      a+=cube(x-16,51,0,32,34,z-10,MAT.steel)+cube(x-50,6,z-84,100,124,10,MAT.teal)
        +cyl(x,68,z-8,44,8,MAT.navy)+line([[x,68,z+1],[x+41*Math.cos(t*tau*3),68+41*Math.sin(t*tau*3),z+1]],gold,5);
    }
    const track=u=>{
      const j=u%2, back=u>=2;
      if(j<=1){
        const k=back?1-j:j;
        return [63+360*k,back?112:24,(s===1?170:220-100*k)-o.sag*(1-Math.abs(2*k-1))];
      }
      const f=(j-1)*Math.PI, sign=back?-1:1;
      return [(back?63:423)+sign*44*Math.sin(f),68-sign*44*Math.cos(f),s===1?170:back?220:120];
    };
    a+=line(seq(101,i=>track(i/25)),ink,4);
    if(s===4) a+=line([[423,68,120],[466,68,120],[466,68,70]],ink,4)+cube(450,52,70-o.mass,32,32,o.mass,MAT.sun);
    // 같은 시간에 정류장의 짧은 반원을 지나면 직선 구간보다 느려져요.
    const turnTime=s===2?.5:Math.PI*44/(Math.hypot(360,100)+Math.PI*44);
    const position=u=>{
      const f=u%2/2;
      return (u>=2?2:0)+(f<1-turnTime?f/(1-turnTime):2-(1-f)/turnTime);
    };
    const cars=s===1?[[243,112,170-o.sag]]:o.shuttle?[track(t),track(t+2)]:seq(o.count,i=>track(position((4*t+4*i/o.count)%4)));
    cars.forEach((p,i)=>p.push(i));
    for(const [x,y,z,i] of cars.sort((a,b)=>a[1]-b[1])){
      const free=s===2&&((i*4/o.count+4*t)%2>=1), dx=o.wind*(i%2?1:-1);
      a+=line([[x,y,z-(free?9:0)],[x+dx,y,z-18]],ink,4)+cabin(x+dx,y,z-17,i?"acc":"sun",s===1?o.scale:1)
        +cube(x-6,y-5,z-(free?14:4),12,10,8,free?MAT.bad:MAT.green);
    }
    return a;
  };

  const legend=SIM+" 높이와 빠르기 등은 예시 값이에요.";
  const slide=(S,key,label,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(S,key,label,...opts)=>picks(label,key,opts,S[key]);
  const run=()=>playBtn("spin","움직이기",16);
  const item=(n,h,b,control,note,hud,r)=>({n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",
    c:S=>(control?ctl(control(S)):"")+"<p>"+note(S)+"</p>",hud,r,legend});
  const lesson=(id,title,sub,key,init,steps,scene,rate)=>({
    id,title,sub,key,legend,init:()=>({step:0,phase:0,...init}),enter:S=>{S.phase=0;},
    acts:{spin:(S,dt)=>{S.phase=(S.phase+dt*rate(S))%1;}},
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),
    steps:steps.map(st=>({...st,scene}))
  });
  const view=(art,S,opts,label,extra=[])=>{
    const b=part("vehicle2"+art,"model",0,0,{phase:S.phase,mode:S.step,...opts});
    return {B:[b,...extra],L:[under(b,label,{dy:b.w/4+18})]};
  };
  const ropeMass=S=>S.height*6;
  const high=item("하늘 로비","긴 줄도 짐이 돼요",
    "긴 목도리처럼 줄도 길수록 무거워요. 줄 여섯 가닥을 합쳐 1m에 6kg이에요. 중간의 <b>하늘 로비</b>에서 갈아타면 어떨까요?",
    S=>slide(S,"height","건물 높이",100,500,50,"m")+GAP+choose(S,"split","운행","한 번에","중간 환승"),
    S=>"한 차에 매달린 줄이 가장 길 때 "+S.height/(1+S.split)+"m예요. 줄만 <b>"+num(ropeMass(S)/(1+S.split))+"kg</b>이에요.",
    S=>[["한 차의 줄",num(ropeMass(S)/(1+S.split))+"kg",1],["환승",S.split+"번"]],
    "줄이 바퀴를 감싸는 부분은 뺐어요. 급행으로 로비까지 간 뒤 위층 전용 차로 갈아타기도 해요.");
  const ears=item("귀와 기압","귀가 왜 먹먹해질까요?",
    "산을 오를 때처럼 높이 갈수록 바깥 공기가 누르는 힘인 <b>기압</b>이 낮아져요. 귀 안팎의 압력이 잠깐 달라질 수 있어요.",
    S=>slide(S,"speed","오르는 빠르기",2,12,2,"m/s"),
    S=>"300m를 오르는 데 "+num1(300/S.speed)+"초 걸려요. 빨리 갈수록 귀가 압력을 맞출 시간이 짧아요.",
    S=>[["이동 시간",num1(300/S.speed)+"초",1],["10초 동안",10*S.speed+"m"]],
    "출발과 정지 시간은 뺐어요. 일부 고속 엘리베이터는 차 안의 기압이 서서히 바뀌도록 조절해요.");
  high.scene=ears.scene=S=>{
    const lobby=S.step===6, split=lobby&&S.split, H=lobby?S.height*.55:240, B=[],L=[];
    for(let i=0;i<1+split;i++){
      const x=split?i*154-77:0, top=H*(i+1)/(1+split)+48,z=lobby?i*H/(1+split):S.speed*8;
      B.push({id:"cab"+i,x:x-35,y:-28,z,w:70,d:56,h:42,tone:"acc",face:i?"환승":"승객",fs:16},
        {id:"pul"+i,x:x-17,y:-9,z:top,w:34,d:18,h:34,...WHEEL,tone:"dark"});
      for(let j=0;j<6;j++) B.push({id:"rope"+i+j,x:x-17+j*6,y:0,z:z+42,w:3,d:4,h:top-z-40,tone:"sun"});
    }
    if(split) B.push({id:"hall",x:-133,y:-40,z:H/2-6,w:266,d:80,h:6,tone:"sun"});
    L.push({id:"name",x:0,y:0,z:0,dy:56,text:lobby?split?"중간에서 갈아타요":"한 차로 끝까지":"출발 10초 뒤"});
    return {B,L,V:[[0,0,335]]};
  };
  more(KEEP["elevator"],{init:{height:400,split:0,speed:6},goals:[["높은 건물에서 갈아타기",0]],steps:[high,ears]});
  const escal=lesson("escalator","에스컬레이터","계단 한 칸이 돌아오는 길을 따라가요.","발판 레일 역주행 비상 정지",
    {stepsN:20,walk:0,lock:0,found:0,belt:0},[
    item("돌아오는 계단","사라진 발판은 어디로 갈까요?",
      "목걸이 구슬처럼 <b>발판</b>이 두 줄의 사슬에 이어져 있어요. 노란 발판을 따라 끝까지 가 보세요.",
      run,()=>"위에서 바닥 밑으로 말려 들어가 아래층으로 돌아와요.",
      S=>[["한 바퀴",Math.floor(S.phase*100)+"%",1]],"타고 내리는 곳에서는 옆 발판과 높이가 같아져 평평한 길이 돼요."),
    item("두 갈래 길","비탈에서도 발이 수평이에요",
      "서랍이 홈을 따라가듯 앞뒤 바퀴 두 쌍이 서로 다른 <b>레일</b>을 따라가요.",
      run,()=>"검은 길과 파란 길이 바퀴 높이를 맞춰 줘요. 발판 윗면을 살펴보세요.",
      ()=>[["바퀴","두 쌍"],["레일","두 종류",1]],"경사가 끝나는 곳에서 두 길의 간격이 달라져 발판들이 나란해져요."),
    item("계단과 높이","몇 층 높이까지 오를까요?",
      "30도 비탈을 따라 40cm 가면 높이는 절반인 20cm만큼 올라가요. <b>경사 구간</b>의 칸 수를 바꿔 보세요.",
      S=>slide(S,"stepsN","비탈의 발판",10,30,5,"칸"),
      S=>S.stepsN+"칸 × 0.2m로 높이는 <b>"+S.stepsN/5+"m</b>예요.",
      S=>[["비탈 길이",S.stepsN*2/5+"m"],["높이",S.stepsN/5+"m",1]],"그림은 높이 차이를 강조했어요. 양 끝의 평평한 부분은 계산에서 뺐어요."),
    item("손잡이 띠","손과 발이 함께 움직여요",
      "움직이는 보도 옆에 나란히 달리는 길을 하나 더 놓은 셈이에요. <b>손잡이 띠</b>와 발판의 빠르기를 맞춰요.",
      S=>choose(S,"belt","두 길의 빠르기","초속 0.4m","초속 0.6m")+GAP+run,
      S=>"10초 동안 손과 발이 각각 "+(4+2*S.belt)+"m 가요. 한쪽만 빠르면 몸이 기울겠죠?",
      S=>[["손잡이",S.belt?"0.6m/s":"0.4m/s"],["발판",S.belt?"0.6m/s":"0.4m/s",1]]),
    item("이동 시간","서서 가면 얼마나 걸릴까요?",
      "길이 12m인 비탈을 발판이 초속 0.5m로 올라가요. 걷는 경우는 <b>계산으로만</b> 견줘 봐요.",
      S=>choose(S,"walk","모형 속 사람","서 있기","초속 0.5m로 걷기")+GAP+run,
      S=>"12m를 초속 "+(S.walk?1:.5)+"m로 나누면 <b>"+(S.walk?12:24)+"초</b>예요.",
      S=>[["걸리는 시간",(S.walk?12:24)+"초",1]],"걸으면 균형을 잃기 쉬워요. 손잡이를 잡고 한 발판에 서서 가요."),
    item("거꾸로 돌면","뒤로 밀리면 잡아 줘요",
      "자전거 톱니에 걸쇠가 걸리듯 <b>역주행 방지 장치</b>가 위로 가던 계단이 뒤로 밀리는 걸 막아요.",
      S=>choose(S,"lock","모형 시험","정상 운행","뒤로 밀림 감지")+GAP+run,
      S=>S.lock?"빨간 걸쇠가 바퀴를 붙잡아 발판이 멈춰요.":"바퀴가 발판을 위로 끌어요.",
      S=>[["장치",S.lock?"제동 중":"대기 중",1]],"사람이 많이 탄 오름 계단은 모터 힘이 사라지면 무게 때문에 아래로 밀릴 수 있어요."),
    item("솔과 단추","그림에서 멈춤 단추를 찾아요",
      "발판 가장자리의 <b>솔</b>은 신발을 옆 틈에서 멀리 두도록 도와요. 모형에 물건이 끼었어요. 빨간 단추를 눌러 보세요.",
      S=>S.found?act("reset","다시 찾기"):run,
      S=>S.found?"멈췄어요. 주변에 알리고 관리자를 불러요.":"아래쪽 입구를 살펴보세요.",
      S=>[["발판",S.found?"정지":"운행 가능",1]],"비상 정지 단추는 위험할 때 써요. 끼인 물건을 손으로 빼려 하지 않아요.")
  ],S=>view("Steps",S,{amount:S.stepsN,rise:S.step===2?S.stepsN*5:135,walk:S.step===4&&S.walk,lock:S.lock},
    ["노란 발판의 여행","앞뒤 바퀴의 길","높이 "+S.stepsN/5+"m","함께 가는 손과 발","모형 속 이동","역주행 방지 장치","입구 옆 비상 단추"][S.step],
    S.step===6?[{id:"stop",x:171,y:53,z:64,w:44,d:24,h:44,tone:S.found?"dark":"bad",face:"■",fs:23,hit:["found",1]}]:[]),
    S=>S.step===5&&S.lock||S.step===6&&S.found?0:S.step===3?.08+.04*S.belt:.1);
  escal.acts.reset=S=>{S.found=0;};

  const circumference=S=>tau*S.rad, horizon=S=>3.57*Math.sqrt(S.eye);
  const ferris=lesson("ferris","대관람차","천천히 도는 바퀴에서 멀리 내다봐요.","바퀴살 균형 둘레 지평선 수송",
    {rad:40,mins:15,opposite:0,eye:100,cars:12,drive:0},[
    item("바퀴살","가는 줄도 바퀴를 받쳐요",
      "자전거 바퀴처럼 가운데 축과 테두리를 팽팽한 <b>바퀴살</b>로 이은 대관람차가 있어요.",
      null,()=>"한쪽이 눌려 모양이 변하려 하면 여러 방향으로 뻗은 줄의 당김이 달라져 버텨요.",
      ()=>[["바퀴살","당기는 힘",1]],"굵은 강철 뼈대로 테두리를 받치는 방식도 있어요."),
    item("매달린 칸","꼭대기에서도 바닥이 아래예요",
      "그네 의자처럼 칸이 매달린 곳에서 자유롭게 돌아요. <b>무게중심</b>이 매단 곳보다 아래에 있어요.",
      run,()=>"노란 칸을 보세요. 바퀴가 천천히 돌아도 무거운 아래쪽이 밑을 향해요.",
      S=>[["회전 각도",Math.floor(360*S.phase)+"도",1]],"바람이 불거나 갑자기 멈추면 칸이 잠시 흔들릴 수 있어요."),
    item("둘레와 시간","한 바퀴를 몇 m나 갈까요?",
      "동그란 테두리를 잘라 펴면 길이가 지름의 약 3.14배예요. 이 <b>둘레</b>를 한 바퀴 걸린 시간으로 나눠요.",
      S=>slide(S,"rad","반지름",20,60,10,"m")+GAP+pickN("한 바퀴","mins",[10,15,20],S.mins,"분"),
      S=>num1(circumference(S))+"m를 "+S.mins*60+"초에 가요.",
      S=>[["칸의 빠르기",(circumference(S)/(60*S.mins)).toFixed(2)+"m/s",1],["둘레",num1(circumference(S))+"m"]]),
    item("타는 순서","다음 손님은 어디에 탈까요?",
      "시소처럼 양쪽 무게가 맞으면 모터가 돌리기 쉬워요. 두 빨간 칸에 같은 무게의 손님을 태워요.",
      S=>choose(S,"opposite","두 번째 칸","바로 옆","정반대")+GAP+run,
      S=>S.opposite?"두 칸이 축을 반대 방향으로 돌리려는 힘이 서로 지워져요.":"손님이 한쪽에 몰려요. 바퀴가 돌며 모터의 부담이 달라져요.",
      S=>[["두 칸 사이",S.opposite?"180도":"30도",1]],"빈 칸 무게가 같다고 봤어요. 실제 탑승 순서는 운행 방식과 승객 수에 따라 달라요."),
    item("작은 타이어","작은 바퀴로 큰 바퀴를 돌려요",
      "지우개로 종이를 밀듯 모터가 돌리는 고무 타이어가 <b>마찰력</b>으로 테두리를 밀어요.",
      run,()=>"아래 타이어의 노란 표시를 보세요. 맞닿은 두 바퀴가 서로 반대로 돌아요.",
      S=>[["큰 바퀴",Math.floor(S.phase*360)+"도"],["타이어",(S.phase*180/23).toFixed(1)+"바퀴",1]],"미끄러지지 않으면 맞닿은 곳에서 두 테두리가 움직인 거리가 같아요."),
    item("보이는 거리","바다 끝은 얼마나 멀까요?",
      "공 위의 개미처럼 지구 위에 서면 둥근 표면 너머가 가려져요. 눈이 높아지면 <b>수평선</b>이 멀어져요.",
      S=>slide(S,"eye","꼭대기 눈높이",25,200,25,"m"),
      S=>"거리(km)는 약 3.57 × √"+S.eye+"예요. 높이가 네 배면 거리는 두 배예요.",
      S=>[["수평선까지","약 "+horizon(S).toFixed(1)+"km",1]],"바다 위로 시야가 트였다고 봤어요. 공기가 빛을 굽히는 효과는 뺐어요."),
    item("한 바퀴 정원","한 번 돌면 몇 명이 탈까요?",
      "버스 좌석을 세듯 칸 수에 한 칸에 타는 사람 수를 곱해요. 한 칸에 6명씩 타고 15분마다 한 바퀴 돌아요.",
      S=>pickN("칸 수","cars",[8,12,16],S.cars,"칸")+GAP+run,
      S=>"한 바퀴에 "+S.cars+" × 6 = "+S.cars*6+"명이에요. 한 시간에 네 바퀴 돌아요.",
      S=>[["한 바퀴",S.cars*6+"명"],["한 시간",S.cars*24+"명",1]],"한 바퀴마다 손님이 바뀌고 빈자리가 없을 때예요. 승하차로 멈추면 줄어들어요.")
  ],S=>view("Wheel",S,{count:S.step===6?S.cars:12,second:S.opposite?6:1,
    radius:S.step===2?90+S.rad*1.5:S.step===5?95+S.eye*.48:180,phase:S.step===5?.5:S.phase},
    ["축과 테두리","노란 칸","반지름 "+S.rad+"m","빨간 두 칸","아래쪽 구동 타이어","눈높이 "+S.eye+"m",S.cars+"칸"][S.step]),()=>.055);
  // 중앙 한 점에 실린 무게를 양쪽 줄의 수직 성분이 나눠 받아요.
  const weight=S=>g*(300+S.people*60), sag=S=>weight(S)*20/(2*S.pull*1000);
  const tension=S=>Math.hypot(S.pull,weight(S)/2000);
  const cable=lesson("cablecar","케이블카와 곤돌라","산을 오가는 칸과 줄을 살펴봐요.","고리 줄 장력 집게 균형추 왕복식 순환식 강풍",
    {people:4,pull:30,gap:20,mass:2,shuttle:0,wind:0},[
    item("고리 줄","가는 줄과 오는 줄이 하나예요",
      "목걸이처럼 끝을 이은 <b>순환식</b> 줄이 양쪽 정류장의 큰 바퀴를 감고 돌아요.",
      run,()=>"노란 칸이 정류장을 돌면 반대편 줄을 따라 돌아와요.",
      S=>[["한 바퀴",Math.floor(100*S.phase)+"%",1]],"도르래의 원리는 기계(machine)의 도르래 수업과 앞의 엘리베이터 수업에서 배웠어요."),
    item("처지는 줄","손님이 더 타면 줄은 어떻게 될까요?",
      "빨랫줄 가운데에 옷을 건 모습이에요. 칸 300kg에 한 명당 60kg을 더해요. 양쪽 줄이 위로 당겨 무게를 나눠 받아요.",
      S=>pickN("손님","people",[0,4,8],S.people,"명")+GAP+pickN("가로 당김","pull",[20,30,40],S.pull,"kN"),
      S=>"가운데가 "+sag(S).toFixed(2)+"m 처져요. 같은 무게라면 가로로 더 세게 당길수록 덜 처져요.",
      S=>[["무게",(weight(S)/1000).toFixed(2)+"kN"],["한쪽 당김",tension(S).toFixed(2)+"kN",1]],
      "받침 높이가 같은 40m 구간에서 줄 자체의 무게는 뺐어요. 1kN은 1,000N이에요."),
    item("풀리는 집게","줄은 빠른데 칸만 느려져요",
      "빨래집게처럼 줄을 물고 가던 <b>집게</b>가 정류장에서 열려요. 작은 바퀴들이 칸을 천천히 옮겨요.",
      run,()=>"빨간 집게는 풀린 상태예요. 나갈 때는 줄과 빠르기를 맞춘 뒤 다시 물어요.",
      S=>[["노란 칸",S.phase%0.5<.25?"줄에 연결":"집게 열림",1]],"이렇게 줄에서 칸을 떼는 방식은 손님이 타고 내릴 시간을 벌어 줘요."),
    item("칸 간격","한 시간에 몇 명이 올라갈까요?",
      "버스 배차처럼 <b>출발 간격</b>을 정해요. 올라가는 칸마다 여덟 명씩 타요.",
      S=>pickN("출발 간격","gap",[10,20,30],S.gap,"초"),
      S=>"3,600초 ÷ "+S.gap+"초 = "+3600/S.gap+"칸이에요. 여기에 8명을 곱해요.",
      S=>[["한 시간",num(28800/S.gap)+"명",1]],"쉬지 않고 운행할 때 한 방향 기준이에요. 그림은 간격에 따라 칸 수가 달라지는 모습이에요."),
    item("매달린 추","줄이 늘어나도 팽팽해요",
      "빨랫줄 끝에 추를 달면 늘어난 만큼 추가 내려가요. 이처럼 <b>긴장추</b>가 움직이는 바퀴를 당겨요.",
      S=>slide(S,"mass","추의 질량",1,5,1,"톤"),
      S=>"나란한 두 줄이 추의 힘을 반씩 받아요. 한쪽은 "+(S.mass*g/2).toFixed(2)+"kN이에요.",
      S=>[["추의 무게",(S.mass*g).toFixed(2)+"kN"],["줄 하나",(S.mass*g/2).toFixed(2)+"kN",1]],
      "추와 바퀴를 잇는 줄이 힘의 방향만 바꾸고 마찰은 없다고 봤어요."),
    item("두 운행 방식","되돌아갈까요, 돌아 나갈까요?",
      "두 칸이 서로 자리를 바꾸면 <b>왕복식</b>, 여러 칸이 고리를 따라 계속 돌면 순환식이에요.",
      S=>choose(S,"shuttle","운행 방식","순환식","왕복식")+GAP+run,
      S=>S.shuttle?"끝에 닿으면 줄이 움직이는 방향이 바뀌어요.":"줄이 같은 방향으로 돌아도 양쪽으로 갈 수 있어요.",
      S=>[["모형 속 칸",S.shuttle?"2칸":"6칸",1]],"칸을 받치는 줄과 칸을 끄는 줄을 따로 두는 방식도 있어요."),
    item("옆바람","바람이 세질 때는 쉬어 가요",
      "바람에 흔들리는 그네처럼 칸도 옆으로 밀려요. <b>풍속계</b>로 바람을 살펴요.",
      S=>choose(S,"wind","바람","잔잔함","바람","강한 바람")+GAP+run,
      S=>S.wind===2?"모형은 운행을 멈췄어요. 멈춘 뒤에도 칸은 흔들릴 수 있어요.":"칸이 기울면 기둥과의 간격도 달라져요.",
      S=>[["모형 운행",["보통","감속","중지"][S.wind],1]],"시설마다 바람을 살펴 속도를 줄이거나 운행을 멈추는 기준이 있어요.")
  ],S=>view("Rope",S,{phase:S.step===5&&S.shuttle?1-Math.abs(2*S.phase-1):S.step===6?S.phase*(S.wind===2?0:1):S.phase,
    sag:S.step===1?sag(S)*9:S.step===4?32/S.mass:5,scale:1+S.people*.055,
    count:S.step===3?120/S.gap:6,mass:S.mass*9,shuttle:S.step===5&&S.shuttle,
    wind:S.step===6?S.wind*13*Math.cos(S.phase*tau*6):0},
    ["돌아오는 노란 칸","가운데 처짐 "+sag(S).toFixed(2)+"m","초록은 연결, 빨강은 분리","출발 간격 "+S.gap+"초","노란 긴장추","두 정류장","바람에 밀리는 칸"][S.step]),S=>S.step===6&&S.wind===1?.035:.07);

  // 경로를 잘게 나눠 중력이 한 일에서 공기 저항이 한 일을 빼요.
  const ideal=h=>Math.sqrt(2*g*h);
  const travel=memo((mass,wind)=>{
    let v=0;
    for(let i=0;i<400;i++){
      const drag=.35*(v+wind)**2;
      v=Math.sqrt(Math.max(0,v*v+2*.25*(g*.1-drag/mass)));
    }
    return v;
  });
  const speed=v=>v.toFixed(1)+"m/s", brake=S=>60*S.entry**2/1200;
  const zip=lesson("zipline","짚라인","높이가 빠르기로 바뀌는 길을 따라가요.","중력 공기 저항 스프링 안전 고리 맞바람",
    {drop:10,kg:60,dip:5,entry:6,wind:0,clip:0},[
    item("높이 차","낮아진 만큼 빨라져요",
      "미끄럼틀처럼 높은 곳에서 가만히 출발해요. 높이 때문에 가진 <b>위치 에너지</b>가 운동 에너지로 바뀌어요.",
      S=>slide(S,"drop","높이 차",5,25,5,"m"),
      S=>"도착 빠르기는 √(2 × 9.81 × "+S.drop+")로 약 "+speed(ideal(S.drop))+"예요.",
      S=>[["도착 빠르기",speed(ideal(S.drop)),1]],"공기 저항과 마찰, 바퀴를 돌리는 데 쓰는 에너지는 뺐어요. 실제 빠르기와 달라요."),
    item("구르는 바퀴","줄은 그대로, 바퀴는 빙글빙글",
      "빨랫줄에 매달린 작은 수레 같아요. 홈이 파인 바퀴가 달린 <b>트롤리</b>가 줄 위를 굴러요.",
      run,()=>"노란 바퀴살을 따라가 보세요. 바퀴가 한 번 돌면 둘레만큼 나아가요.",
      S=>[["그림 속 회전",(400*S.phase/(15*tau)).toFixed(1)+"바퀴",1]],"바퀴가 구르면 줄에 대고 미끄러질 때보다 마찰로 잃는 에너지를 줄일 수 있어요."),
    item("몸무게","같은 바람도 다르게 느껴져요",
      "가벼운 공일수록 같은 힘에 빠르기가 더 많이 달라져요. 같은 자세로 100m를 가며 10m 낮아지는 길을 견줘요.",
      S=>pickN("사람과 장비","kg",[40,60,80],S.kg,"kg"),
      S=>"저항이 없다면 "+speed(ideal(10))+"예요. 공기 저항으로 약 "+speed(ideal(10)-travel(S.kg,0))+"만큼 줄어요.",
      S=>[["도착 빠르기",speed(travel(S.kg,0)),1]],"공기 저항(N)을 0.35 × 빠르기(m/s)의 제곱으로 놓고 짧은 구간마다 계산했어요."),
    item("끝의 오르막","줄이 처지면 끝이 오르막이에요",
      "그릇 안쪽처럼 줄이 휘면 가장 낮은 곳을 지난 뒤 다시 올라가요. 오르면서 운동 에너지가 줄어요.",
      S=>slide(S,"dip","낮은 곳에서 오른 높이",1,8,1,"m"),
      S=>"낮은 곳에서 초속 14m라면 끝에서는 약 "+speed(Math.sqrt(196-2*g*S.dip))+"예요.",
      S=>[["끝 빠르기",speed(Math.sqrt(196-2*g*S.dip)),1]],"저항을 뺀 모형이에요. 줄이 처져 생긴 오르막만으로 완전히 멈춘다는 보장은 없어요."),
    item("멈추는 거리","스프링은 얼마나 눌릴까요?",
      "쿠션처럼 <b>스프링</b>이 눌리며 에너지를 받아요. 60kg이 수평으로 들어오고 평균 600N으로 제동해요.",
      S=>slide(S,"entry","진입 빠르기",4,10,2,"m/s")+GAP+run,
      S=>"운동 에너지 "+num(30*S.entry**2)+"J을 평균 힘으로 나누면 "+num1(brake(S))+"m가 필요해요.",
      S=>[["멈추는 거리",num1(brake(S))+"m",1]],"평균 힘을 같게 맞춘 비교예요. 스프링은 되튈 수 있어 에너지를 흡수하는 장치도 함께 써요."),
    item("두 번째 줄","한 곳이 풀려도 붙잡아 줘요",
      "안전망을 한 겹 더 치듯 별도의 줄에 <b>안전 고리</b>를 연결하는 방식이 있어요.",
      S=>choose(S,"clip","강조할 부분","주 바퀴","보조 고리"),
      S=>S.clip?"보조 줄에 걸린 고리가 몸을 받치는 띠와 이어져요.":"앞줄 위의 바퀴가 평소 무게를 받아요.",
      S=>[["살펴보는 곳",S.clip?"보조 줄":"주행 줄",1]],"설비마다 연결 방식이 달라요. 출발 전에는 담당자가 고리 잠금과 몸을 받치는 띠를 확인해요."),
    item("맞바람","맞바람이 불면 얼마나 느려질까요?",
      "달릴 때 얼굴에 닿는 바람을 떠올려요. <b>맞바람</b>이 불면 몸과 공기 사이의 빠르기가 커져요.",
      S=>slide(S,"wind","맞바람",0,10,2,"m/s"),
      S=>"바람이 없을 때보다 도착 빠르기가 "+speed(travel(60,0)-travel(60,S.wind))+"만큼 줄어요.",
      S=>[["바람 없을 때",speed(travel(60,0))],["지금",speed(travel(60,S.wind)),1]],
      "60kg이 100m를 가며 10m 내려가는 모형이에요. 실제 시설은 바람을 살펴 운행 여부를 정해요.")
  ],S=>view("Rope",S,{zip:true,progress:S.phase,phase:S.step===1?S.phase:S.step===4?(256+brake(S)*20*S.phase)/400:S.step===3?.76:.48,
    drop:S.step===0?S.drop*4:S.step===3?20:60,sag:S.step===3?12+S.dip*6:0,
    spring:brake(S)*20,size:S.step===2?35+S.kg*.33:54,clip:S.clip,
    force:S.step===6?S.wind*7:S.step===2?2000/S.kg:0},
    ["높이 차 "+S.drop+"m","줄 위의 트롤리",S.kg+"kg일 때 감속 효과","낮은 곳 뒤의 오르막","제동 구간 "+num1(brake(S))+"m",S.clip?"보조 고리":"주행 바퀴","맞바람 "+S.wind+"m/s"][S.step]),()=>.13);
  zip.acts.spin=(S,dt)=>{
    if(S.step===4){
      if(S.phase>=1) S.phase=0;
      const elapsed=Math.asin(S.phase)+dt*Math.PI/4;
      S.phase=Math.sin(Math.min(Math.PI/2,elapsed));
      if(S.phase>=1) return false;
    }else S.phase=(S.phase+dt*.13)%1;
  };
  return [escal,ferris,cable,zip];
})();
