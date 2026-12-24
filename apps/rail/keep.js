/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 선로는 x 방향, 바퀴의 축은 y 방향이에요.
const block=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
const tag=(id,x,y,z,text,dy=-38,tone="")=>({id,x,y,z,text,dy,tone});
const arrow=(p,tone="acc")=>({p,tone,arrow:1,over:1});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function track(y=0){
  return [...seq(13,i=>block("tie"+i,-242+i*39,y-48,0,16,96,7,"thin")),
    ...[-32,22].map((v,i)=>block("rail"+i,-250,y+v,7,500,10,10,"dark"))];
}
function wheel(id,x,y,z,r,rot=0){
  return [{...block(id,x-r,y,z,2*r,10,2*r,"dark"),...WHEEL,rot},
    {...block(id+"hub",x-r*.55,y+10,z+r*.45,r*1.1,3,r*1.1,"sun thin"),...WHEEL,rot},
    {...block(id+"pin",x-r*.09,y+13,z+r*.56,r*.18,2,r*.88,"acc thin"),...WHEEL,rot}];
}
function train(x,y=0,id="car",tone="acc",u=1,rot=0,lift=null){
  const z=lift===null?17+32*u:17+lift;
  const body=prism(id,[[0,0],[178,0],[182,8],[172,22],[136,50],[122,54],[0,54]].map(([a,b])=>[x+a*u,z+b*u]),{y:y-38*u,t:76*u,tone});
  return [body,...seq(5,i=>block(id+"win"+i,x+(8+i*24)*u,y+38*u,z+27*u,18*u,2,16*u,"dark thin")),
    block(id+"band",x,y+38*u,z+8*u,167*u,2,6*u,"sun thin"),
    ...(lift===null?[0,1].flatMap(i=>{
      const axle=x+(29+i*110)*u;
      return [...(u===.5?[block(id+"bogie"+i,axle-11,y-22,22,22,44,11,"dark")]:[]),
        ...[-32,22].flatMap((v,j)=>wheel(id+i+j,axle,y+v,17,16*u,rot))];
    }):[])];
}
const speed=S=>range("시속","v",S.v,100,300,10,S.v+" km","100 km","300 km");
const brake=(v,a)=>(v/3.6)**2/(2*a);

/* 1. 같은 무게를 옮기는 힘 */
const L1=(()=>{
  const init=()=>({step:0,m:20,wet:0,g:2,t:0});
  const weight=S=>S.m*9800, roll=S=>weight(S)*.0015;
  const limit=S=>weight(S)*.25*(S.wet ? .08 : .20);
  const need=S=>roll(S)+weight(S)*S.g/100;
  const force=n=>Math.round(n)+" N";
  function compare(S){
    const B=[...track(98),...train(-152,98),block("road",-250,-155,0,500,110,17,"thin"),
      block("cargo",-152,-140,49,124,80,72,"sun"),block("cab",-24,-140,49,53,80,55),
      block("glass",-15,-60,77,37,2,21,"dark"),
      block("windshield",29,-133,77,2,66,21,"dark"),
      ...[-133,-79,9].flatMap((x,i)=>{
        const parts=wheel("tyre"+i,x,-70,17,16);
        // 고무가 노면과 만나는 부분만 납작하게 그려요.
        if(!S.step) parts[0].p=circleP().map(([a,b])=>[a*1.12,Math.max(-.5,b*1.1-.05)]);
        return parts;
      })];
    const L=[tag("truck",-92,-100,140,"트럭"),tag("train",-92,98,120,"열차")];
    if(S.step) [4,1].forEach((n,i)=>B.push(block("drag"+i,49,i?88:-110,i?7:17,roll(S)*n/13,20,18,i?"acc":"sun")));
    return {B,L,V:[[250,150,0]]};
  }
  function grip(S){
    const x=-116+S.t*(S.wet?20:56);
    return {B:[...track(),...wheel("drive",x,22,17,70,-S.t*.8)],
      W:[arrow([[x,55,88],[x+limit(S)/90,55,88]],"sun")],
      V:[[-200,0,190],[255,60,170]]};
  }
  function hill(S){
    const rise=S.g*22, h=rise/2+25;
    return {B:[prism("slope",[[-230,0],[230,0],[230,15+rise],[-230,15]],{y:-50,t:100}),
      ...[-32,22].map((y,i)=>prism("rail"+i,[[-230,15],[230,15+rise],[230,25+rise],[-230,25]],{y,t:10,tone:"dark"})),
      ...wheel("drive",0,22,h+60*(Math.hypot(1,rise/460)-1),60),
      block("pull",-200,124,0,limit(S)/40,24,18,"sun"),
      block("load",-200,176,0,need(S)/40,24,18,need(S)>limit(S)?"bad":"acc")],
      L:[tag("grade",201,0,50+rise,S.g+"%")],V:[[230,0,155]]};
  }
  return {id:"rolling",title:"쇠바퀴가 잘 구르는 이유",sub:"같은 무게를 싣고 평지에서 언덕까지 가 봐요.",legend:"공기 저항을 뺀 예시예요. N은 힘의 단위예요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{run:(S,dt)=>{if(S.t>=4) S.t=0; S.t=Math.min(4,S.t+dt);return S.t<4;}},
    goals:[["바퀴가 눌리며 잃는 에너지",0],["구름 저항 비교",1],["헛도는 까닭",2],["오르막에서 필요한 힘",4]],
    hud:S=>S.step<2?[["총질량",S.m+" t"],["트럭 저항",force(4*roll(S)),1],["열차 저항",force(roll(S)),1]]:
      [["끌 수 있는 힘",force(limit(S)),1],[S.step===2?"요청한 힘":"필요한 힘",force(S.step===2?6000:need(S)),1]],
    steps:[
      {n:"두 바퀴",k:"개념",h:"굴러도 힘이 드는 까닭",
       b:"<p>트럭 타이어가 땅에 닿는 곳을 보세요. 고무가 눌렸다 펴질 때 에너지 일부가 열로 빠져나가요. 이렇게 구르는 걸 방해하는 힘이 <b>구름 저항</b>이에요.</p><p>단단한 쇠바퀴와 쇠 레일은 훨씬 덜 눌려요.</p>",scene:compare},
      {n:"힘 비교",k:"직접 해보기",h:"같은 무게를 끌어 볼까요?",
       b:"<p>1톤의 무게는 약 9800 N이에요. 무게에 트럭은 0.006, 열차는 0.0015를 곱해 봐요. 평지에서 속도를 유지할 때 이만큼 밀어야 해요.</p>",
       c:S=>ctl(range("차량과 짐을 합쳐","m",S.m,10,40,1,S.m+" t","10 t","40 t"))+
        `<p>열차는 ${weight(S)} × 0.0015 ≈ <b>${force(roll(S))}</b>이에요. 막대 길이가 트럭의 ¼이에요.</p>`,scene:compare},
      {n:"헛돌기",k:"직접 해보기",h:"바퀴만 돌면 어떻게 될까요?",
       b:"<p>쇠끼리는 고무 타이어보다 쉽게 미끄러져요. 구동 바퀴가 레일을 6000 N으로 뒤로 밀도록 모터에 시켜 볼게요.</p>",
       c:S=>ctl(picks("레일 상태","wet",["마름","젖음"],S.wet)+playBtn("run","바퀴 굴리기",16))+
        `<p>${S.wet?"한계를 넘어 헛돌아요. 같은 횟수로 돌아도 덜 나아가요.":"한계 안이라 바퀴가 구른 만큼 나아가요."}</p>`,
       legend:"구동축에 5 t이 실린 예시예요. 헛도는 정도는 과장했어요.",scene:grip},
      {n:"언덕",k:"원리",h:"오르막에선 무게도 끌어당겨요",
       b:"<p>가로로 100 m 갈 때 2 m 높아지면 2% 오르막이에요. 중력이 뒤로 당기는 힘은 무게의 약 2%예요.</p><p>20톤이면 3920 N이에요. 여기에 구름 저항 294 N도 더해야 해요.</p>",
       legend:"경사를 키워 그렸어요. 노란 막대는 끌 수 있는 힘이에요.",scene:hill},
      {n:"한계",k:"직접 해보기",h:"어디까지 속도를 지킬까요?",
       b:"<p>노란 막대는 마른 레일에서 끌 수 있는 힘이에요. 앞쪽 막대가 더 길어지는 지점을 찾아보세요.</p>",
       c:S=>ctl(range("오르막","g",S.g,0,6,.5,S.g+"%","평지","6%"))+
        `<p>294 + ${Math.round(weight(S)*S.g/100)} = <b>${force(need(S))}</b><br>${need(S)>limit(S)?"힘이 모자라 속도가 줄어요.":"이 속도를 유지할 수 있어요."}</p>`,
       legend:"완만한 경사로 가정한 예시예요. 높이는 과장했어요.",scene:hill}
    ]};
})();

/* 2. 바퀴를 정면에서 자른 단면 */
const L2=(()=>{
  const init=()=>({step:0,shift:0,v:90});
  const radius=(S,i)=>460+i*S.shift/20;
  const diff=S=>2*Math.PI*(radius(S,1)-radius(S,-1));
  const cant=S=>1500*(S.v/3.6)**2/(9.8*1000);
  function section(S){
    const x=S.shift*4, B=[], L=[], W=[];
    // 오른쪽으로 밀리면 오른쪽 레일이 바퀴의 더 굵은 부분에 닿아요.
    const cut=(id,points,tone)=>prism(id,points.map(([a,b])=>[a+x,b+(a+x)*x/600]),{y:0,t:8,tone});
    // 절단면 뒤에는 바퀴의 둥근 뒷절반을 남겨요.
    const half=seq(25,j=>{
      const angle=Math.PI*j/24;
      return [.5-Math.sin(angle),Math.cos(angle)/2];
    });
    const flange=S.step===3, end=flange?78:90;
    B.push(cut("shaft",[[-end,84],[end,84],[end,104],[-end,104]],"dark"));
    for(const i of [-1,1]){
      const a=120*i;
      const center=94+(a+x)*x/600;
      B.push(block("base"+i,a-25,-90,0,50,180,8),
        block("stem"+i,a-6,-90,8,12,180,24,"dark"),
        prism("head"+i,[[a-10,32],[a+10,32],[a+10,38],[a,42],[a-10,38]],{y:-90,t:180,tone:"dark"}),
        {...block("back"+i,a+x-30,-46,center-46,60,46,92,"acc"),axis:"x",p:half},
        cut("rim"+i,[[90*i,36],[150*i,48],[150*i,140],[90*i,152]],"acc"));
      if(flange) B.push(cut("lip"+i,[[78*i,20],[90*i,20],[90*i,168],[78*i,168]],"sun"),
        {...block("flange"+i,x+84*i-6,-73,21+(x+84*i)*x/600,12,73,146,"sun"),axis:"x",p:half});
      else W.push(arrow([[a,8,94+a*x/600],[a,8,42]],"sun"));
      L.push(tag("r"+i,(flange?84*i:a)+x,0,191,flange?"안쪽 턱":radius(S,i).toFixed(2)+" mm"));
    }
    if(S.step===2 && x) W.push(arrow([[0,100,0],[-x,150,0],[-4*x,195,0]],"sun"));
    return {B,L,W,V:[[-190,0,210],[190,0,0]]};
  }
  function bank(S){
    const h=cant(S)*.55;
    const low=14+h*56/240;
    // 낮은 레일 아래의 받침을 분리해 높은 쪽이 레일을 가리지 않게 해요.
    return {B:[...[-125,-12,101].flatMap((y,j)=>[
      block("seat"+j,-176,y,0,76,24,low),
      prism("tie"+j,[[-100,0],[176,0],[176,low+h],[100,low+h],[-100,low]],{y,t:24})]),
      ...[-1,1].flatMap(i=>{
        const x=120*i, z=14+h*(x+176)/240;
        return [block("stem"+i,x-6,-150,z,12,300,24,"dark"),block("head"+i,x-15,-150,z+24,30,300,10,i>0?"sun":"dark")];
      })],L:[tag("inner",-120,0,low+66,"안쪽"),tag("outer",120,-64,low+92+h,"바깥쪽")],
      V:[[120,0,205]],W:[{p:[[120,150,low+34+h],[120,194,low+34+h],[120,194,low+34],[-120,194,low+34],[-120,150,low+34]],over:1,tone:"mute"}]};
  }
  const move=S=>ctl(range("바퀴 축 이동","shift",S.shift,-5,5,1,S.shift+" mm","왼쪽","오른쪽"));
  return {id:"curve",title:"곡선을 도는 법",sub:"한 축에 묶인 바퀴 둘이 서로 다른 거리를 굴러가요.",legend:"원뿔 바퀴를 자른 예시예요. 기울기와 이동을 키웠어요.",real:"실제로는",
    init,enter:S=>Object.assign(S,init(),{step:S.step,shift:[0,5,5,5,0,0][S.step]}),acts:{},
    goals:[["한 축과 두 바퀴",0],["한 바퀴 거리 차이",2],["안쪽 턱의 역할",3],["곡선의 높이 차",5]],
    hud:S=>S.step<4?[["축 이동",S.shift+" mm"],["한 바퀴 거리 차",Math.abs(diff(S)).toFixed(2)+" mm",1]]:
      [["곡선 반지름","1000 m"],["높이 차",cant(S).toFixed(1)+" mm",1]],
    steps:[
      {n:"단면",k:"개념",h:"바퀴 바깥쪽이 더 작아요",
       b:"<p>두 바퀴는 한 축에 고정돼 같은 횟수만큼 돌아요. 그런데 레일에 닿는 면은 <b>바깥으로 갈수록 가늘어지는 원뿔</b> 모양에 가까워요.</p><p>지금은 양쪽 모두 반지름 460 mm인 곳이 닿아요.</p>",scene:section},
      {n:"치우침",k:"직접 해보기",h:"오른쪽으로 밀어 볼까요?",
       b:"<p>바깥으로 20 mm 갈 때 반지름이 1 mm 줄어요. 축을 오른쪽으로 밀면 오른쪽 레일은 더 굵은 곳에 닿아요.</p>",
       c:S=>move(S)+`<p>한쪽 반지름의 변화는 ${Math.abs(S.shift)} ÷ 20 = <b>${(Math.abs(S.shift)/20).toFixed(2)} mm</b>예요.</p>`,scene:section},
      {n:"방향",k:"직접 해보기",h:"더 멀리 구르는 쪽을 찾아요",
       b:"<p>한 바퀴 거리는 반지름의 약 6.28배예요. 오른쪽이 더 멀리 구르면 축은 왼쪽으로 방향을 틀어 가운데로 향해요.</p>",
       c:S=>move(S)+`<p>${S.shift?`반지름 차 ${(Math.abs(S.shift)/10).toFixed(1)} mm × 6.28<br><b>${S.shift>0?"오른쪽":"왼쪽"}이 약 ${Math.abs(diff(S)).toFixed(2)} mm</b> 더 가요.`:"둘레가 같아 똑바로 굴러가요."}</p>`,
       legend:"미끄럼을 뺀 예시예요. 가운데를 지나 좌우로 흔들릴 수도 있어요.",scene:section},
      {n:"바퀴 턱",k:"원리",h:"레일 안쪽에 턱이 있어요",
       b:"<p>급한 곡선에서는 둘레 차이만으로 돌기 어려워요. 바퀴가 더 밀리면 노란 턱이 레일 안쪽 옆면에 닿아 옆으로 벗어나는 걸 막아 줘요.</p><p>이 턱을 <b>플랜지</b>라고 해요.</p>",scene:section},
      {n:"기울이기",k:"원리",h:"굽은 길에선 바깥을 높여요",
       b:"<p>곡선을 돌 때 몸이 바깥으로 쏠린 적 있나요? 바깥 레일을 높이면 바닥이 몸을 받치는 힘도 안쪽으로 기울어요.</p><p>두 레일의 높이 차를 <b>캔트</b>라고 해요.</p>",
       r:"여러 속도의 열차가 다니는 길에서는 느린 열차가 안쪽으로 쏠리는 정도도 살펴요.",legend:"곡선 한 부분이에요. 높이 차를 키워 그렸어요.",scene:bank},
      {n:"높이 계산",k:"직접 해보기",h:"얼마나 높이면 균형이 맞을까요?",
       b:"<p>레일 중심 간격은 1500 mm예요. 초속을 두 번 곱하고 중력 가속도 9.8과 곡선 반지름으로 나눠요.</p>",
       c:S=>ctl(range("시속","v",S.v,36,108,9,S.v+" km","36 km","108 km"))+
        `<p>초속 ${S.v/3.6} m일 때<br>1500 × ${S.v/3.6}² ÷ 9.8 ÷ 1000<br>≈ <b>${cant(S).toFixed(1)} mm</b></p>`,
       legend:"작은 기울기로 계산한 예시예요. 높이 차는 키웠어요.",scene:bank}
    ]};
})();

/* 3. 고속열차 */
const L3=(()=>{
  const init=()=>({step:0,v:300,a:.8,rate:60,lift:1});
  const drag=S=>(S.v/100)**2;
  const distance=S=>brake(S.v,S.a);
  const energy=S=>.5*400000*(S.v/3.6)**2/3600000;
  function express(S){
    const B=[...track(),...train(-136)], W=[], L=[];
    if(S.step<2){
      for(const z of [48,82,116]) W.push(arrow([[66+drag(S)*20,0,z],[66,0,z]],"acc"));
      L.push(tag("drag",150,0,137,drag(S).toFixed(2)+"배"));
    }
    if(S.step===2 || S.step===5){
      B.push(block("wire",-245,-5,211,490,10,5,"dark"),
        block("shoe",-114,-27,204,56,54,7,"sun"),
        rod("lower",[-109,108],[-39,156],{width:9,y:-10,t:10,tone:"acc"}),
        rod("upper",[-39,156],[-86,204],{width:8,y:0,t:10,tone:"acc"}),
        block("foot",-123,-18,103,36,36,5,"dark"));
      const path=[[-85,12,211],[-39,12,156],[-109,12,108],[-109,12,63]];
      W.push(arrow(S.step===5?path.reverse():path,"sun"));
      L.push(tag("line",30,0,222,S.step===5?"전력 회수":"전차선"));
      if(S.step===5){
        const w=energy(S)*.54;
        B.push(block("back",-100,110,0,w*S.rate/100,32,16,"sun"),
          block("loss",-100+w*S.rate/100,110,0,w*(1-S.rate/100),32,16,"dark"));
      }
    }
    return {B,W,L,V:[[250,0,145]]};
  }
  function stopping(S){
    const w=distance(S)*.06;
    return {B:[...track(),...train(-246),block("length",-64,-9,17,w,18,7,"sun"),
      block("stop",-64+w,-42,17,6,84,3,"bad")],
      L:[tag("end",-61+w,-50,72,Math.round(distance(S))+" m")],V:[[250,0,140]]};
  }
  function maglev(S){
    const h=14+S.lift*36;
    return {B:[block("guide",-244,-43,0,488,86,17,"dark"),...train(-136,0,"car","acc",1,0,h),
      ...seq(6,i=>block("mag"+i,-132+29*i,-32,17,24,64,7,"sun")),
      ...seq(6,i=>block("coil"+i,-132+29*i,-32,10+h,24,64,7,"acc"))],
      W:S.lift?[-101,-12].map(x=>arrow([[x,38,24],[x,38,h+9]],"sun")):[],V:[[0,0,165]]};
  }
  return {id:"speed",title:"빠르게 달리고 멈추기",sub:"시속 300 km로 달릴 때 힘과 에너지가 어디로 가는지 살펴봐요.",legend:"같은 열차가 바람 없는 평지를 달리는 예시예요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,v:S.step===0?100:300}),acts:{},
    goals:[["속도와 공기 저항",1],["달리며 전기 받기",2],["제동 거리 구하기",4],["회생 제동과 자기부상",6]],
    hud:S=>S.step===6?[["차체",S.lift?"떠 있음":"내려앉음"],["자석 사이",S.lift?"10 mm":"0 mm",1]]:
      S.step===5?[["운동 에너지",energy(S).toFixed(1)+" kWh"],["회수", (energy(S)*S.rate/100).toFixed(1)+" kWh",1]]:
      S.step<3?[["시속",S.v+" km"],["공기 저항",drag(S).toFixed(2)+"배",1]]:
      [["멈출 때까지",(S.v/3.6/S.a).toFixed(1)+"초"],["제동 거리",Math.round(distance(S))+" m",1]],
    steps:[
      {n:"공기",k:"개념",h:"앞에 있는 공기도 밀어야 해요",
       b:"<p>맞바람 속에서 우산을 펴고 걸어 봤나요? 공기가 우산을 뒤로 밀어서 걷기가 힘들어요.</p><p>열차도 공기를 밀며 달려요. 앞머리를 매끈하게 다듬으면 <b>공기 저항</b>을 줄일 수 있어요.</p>",scene:express},
      {n:"속도",k:"직접 해보기",h:"세 배 빠르면 저항은 아홉 배",
       b:"<p>두 배 빨라지면 매초 만나는 공기도 두 배, 공기에 주는 속도 변화도 약 두 배예요. 저항은 속도의 <b>제곱</b>에 비례해요.</p>",
       c:S=>ctl(speed(S))+`<p>시속 100 km를 기준으로<br>${S.v/100} × ${S.v/100} = <b>${drag(S).toFixed(2)}배</b>예요.</p>`,scene:express},
      {n:"전기",k:"원리",h:"지붕 위 팔이 전선을 따라가요",
       b:"<p>지붕 위 접히는 팔이 <b>팬터그래프</b>예요. 맨 위의 접촉판이 머리 위 전선인 전차선을 살짝 밀어 올리며 미끄러져요.</p><p>이렇게 받은 전기로 모터를 돌려 바퀴를 굴려요.</p>",scene:express},
      {n:"제동 시간",k:"원리",h:"브레이크를 걸어도 계속 가요",
       b:"<p>시속 300 km는 300 ÷ 3.6 ≈ 초속 83.3 m예요. 매초 속도가 초속 0.8 m씩 줄면 멈출 때까지 약 104초가 걸려요.</p><p>고르게 느려지니 평균 속도는 처음의 절반이에요.</p>",
       legend:"제동이 시작된 순간부터 계산한 예시예요.",scene:stopping},
      {n:"제동 거리",k:"직접 해보기",h:"멈추기까지 몇 m를 갈까요?",
       b:"<p>평균 속도에 시간을 곱해요. 매초 줄어드는 속도가 같을 때 처음 속도를 절반으로 낮춰 보세요.</p>",
       c:S=>ctl(speed(S))+`<p>초속 ${(S.v/7.2).toFixed(3)} m × ${(S.v/3.6/S.a).toFixed(3)}초<br>≈ <b>${Math.round(distance(S))} m</b></p>`,
       legend:"감속도 0.8 m/s²인 예시예요. 노란 선이 제동 거리예요.",scene:stopping},
      {n:"회생 제동",k:"직접 해보기",h:"모터가 발전기로 바뀌어요",
       b:"<p>바퀴가 모터를 돌려 전기를 만들면 열차가 느려져요. 이 <b>회생 제동</b>으로 전차선에 돌려보낼 에너지를 구해 봐요.</p>",
       c:S=>ctl(range("회수 비율","rate",S.rate,20,80,5,S.rate+"%","20%","80%"))+
        `<p>약 ${energy(S).toFixed(1)} kWh의 ${S.rate}%인 <b>${(energy(S)*S.rate/100).toFixed(1)} kWh</b>를 되찾아요.</p>`,
       legend:"400 t 열차의 예시예요. 노란 부분이 회수한 에너지예요.",scene:express},
      {n:"자기부상",k:"개념",h:"바퀴가 땅에서 떨어진다면?",
       b:"<p><b>자기부상열차</b>는 자석의 힘으로 차체를 띄워요. 여기서는 자석끼리 미는 힘을 써요.</p><p>떠서 달리면 바퀴의 구름 저항은 사라져요. 그래도 공기는 계속 밀어야 해요.</p>",
       c:S=>ctl(picks("자석의 힘","lift",["내리기","띄우기"],S.lift)),legend:"밀어 올리는 방식의 예시예요. 틈을 키워 그렸어요.",scene:maglev}
    ]};
})();

/* 4. 네 구간과 두 열차 */
const L4=(()=>{
  const init=()=>({step:0,gap:0,v:108,t:0});
  const signal=["빨강","노랑","초록"], meaning=["정지","주의","진행"];
  const required=S=>S.v/3.6*2+brake(S.v,.8)+100;
  // 뒤 열차의 앞머리에서 정지 신호까지 1000 m. 100 m를 남기고 세워요.
  const coast=(900-brake(108,.8))/30, end=coast+30/.8;
  function motion(S){
    const t=Math.max(0,S.t-coast);
    return {v:Math.max(0,30-.8*t),x:30*S.t-.4*t*t};
  }
  function line(S){
    const demo=S.step===4, p=motion(S);
    const front=-125+p.x*.25;
    const B=[...track(),...train(front-91,0,"rear","sun",.5,-p.x*.25/8),
      ...train(-233+125*(S.gap+1),0,"lead","acc",.5)];
    const L=[];
    for(let i=0;i<4;i++){
      const x=-250+125*i;
      const busy=i===S.gap+1 || (x<front && x+125>front-91);
      B.push(block("zone"+i,x+3,65,0,119,30,10,busy?"acc":""));
      if(S.step===0) L.push(tag("zone"+i,x+62,95,0,(i+1)+"구간",40));
    }
    if(S.step){
      const x=S.step<3?-125:125, n=S.step<3?S.gap:0;
      B.push({...block("post",x-5,-80,0,10,10,66,"dark"),...CYL},
        block("case",x-18,-84,66,36,18,92,"dark"));
      for(let i=0;i<3;i++) B.push({...block("lamp"+i,x-10,-66,74+i*27,20,6,20,i===n?["bad","sun","railGreen"][i]:"thin"),...WHEEL});
      L.push(tag("aspect",x,-75,163,signal[n]+" · "+meaning[n]));
    }
    if(S.step===3){
      const w=required(S)*.25;
      B.push(block("need",-125,114,0,w,18,10,w>250?"bad":"sun"));
      B.push(block("mark",123,134,0,4,20,18,"dark"));
    }
    if(demo) B.push(block("margin",100,-14,8,25,28,5,"sun"));
    return {B,L,V:[[-250,-90,160],[250,145,0]]};
  }
  const lampStyle="<style>#boxes .railGreen path.l,#boxes .railGreen path.t,#boxes .railGreen path.r{fill:#24b86b;stroke:#24b86b}</style>";
  return {id:"signals",title:"부딪히지 않는 신호",sub:"뒤 열차가 멈출 자리를 어떻게 미리 비워 둘까요?",legend:"한 방향으로 달리는 예시예요. 색칠한 바닥에 열차가 있어요. 신호등은 잘 보이게 옆으로 돌렸어요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,gap:S.step>=3?2:S.step===2?1:0}),
    acts:{drive:(S,dt)=>{if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt*6);return S.t<end;}},
    goals:[["한 구간에 한 열차",0],["신호가 바뀌는 조건",2],["제동 거리와 여유",3],["자동으로 멈추는 원리",4]],
    hud:S=>S.step<3?[["앞 열차",S.gap+2+"구간"],["사이의 빈 구간",S.gap+"개",1]]:
      S.step===3?[["신호까지","1000 m"],["필요한 거리",Math.ceil(required(S))+" m",1]]:
      [["시속",Math.round(motion(S).v*3.6)+" km"],["신호까지",Math.round(1000-motion(S).x)+" m",1],["상태",S.t>=end?"정지":S.t>=coast?"자동 제동":"주행",1]],
    steps:[
      {n:"폐색",k:"개념",h:"한 구간에 한 열차만 들여보내요",
       b:"<p>열차는 앞차를 보고 브레이크를 걸면 이미 늦을 수 있어요. 그래서 선로를 여러 구간으로 나누고 열차가 있는지 확인해요.</p><p>한 열차가 구간을 완전히 빠져나갈 때까지 다음 열차의 진입을 막아요. 이 방식이 <b>폐색</b>이에요.</p>",scene:line},
      {n:"정지",k:"원리",h:"빨간불 앞에서 기다려요",
       b:"<p>앞 열차가 2구간에 있어요. 2구간 입구 신호가 빨강이라 노란 열차는 이 신호를 지나갈 수 없어요.</p><p>앞 열차의 머리가 3구간에 들어가도 꼬리가 2구간에 남아 있으면 계속 빨강이에요.</p>",scene:line},
      {n:"세 색",k:"직접 해보기",h:"앞 열차를 한 구간씩 옮겨 봐요",
       b:"<p>2구간 입구를 보세요. 노랑이면 속도를 줄여 다음 신호에서 멈출 준비를 해요. 초록이면 허용 속도 안에서 진행해요.</p>",
       c:S=>lampStyle+ctl(picks("앞 열차가 있는 곳","gap",["2구간","3구간","4구간"],S.gap))+
         `<p>${["바로 앞 구간이 막혀 있어요.","한 구간이 비었지만 그다음은 막혔어요.","앞으로 두 구간이 비었어요."][S.gap]}</p>`,
       legend:"세 가지 색을 쓰는 예시예요. 실제 신호등은 다가오는 열차를 향해요.",scene:line},
      {n:"안전거리",k:"직접 해보기",h:"빈 두 구간이면 충분할까요?",
       b:"<p>한 구간은 500 m예요. 2초 동안 간 거리와 제동 거리, 여유 100 m를 더해 정지 신호까지의 거리와 비교해요.</p>",
       c:S=>ctl(range("뒤 열차 시속","v",S.v,72,144,9,S.v+" km","72 km","144 km"))+
        `<p>${+(S.v/1.8).toFixed(1)} + ${brake(S.v,.8).toFixed(1)} + 100 m<br><b>${required(S)>1000?"거리가 부족해요. 더 일찍 감속해야 해요.":"신호 앞에 여유를 두고 멈출 수 있어요."}</b></p>`,
       legend:"감속도 0.8 m/s²인 예시예요. 필요한 거리는 올림했어요.",scene:line},
      {n:"자동 제동",k:"직접 해보기",h:"기관사가 감속을 잊었다면?",
       b:"<p><b>열차자동방호장치(ATP)</b>는 남은 거리에서 허용되는 속도를 감시해요. 기관사가 제때 속도를 줄이지 않으면 장치가 브레이크를 걸어요.</p>",
       c:S=>ctl(playBtn("drive",S.t>=end?"다시 달리기":"그대로 달리기",16))+
        `<p>${S.t>=end?"신호 100 m 앞에 멈췄어요.":S.t>=coast?"자동 제동 중이에요. 매초 초속 0.8 m씩 줄어요.":"신호까지 662.5 m가 남으면 바로 제동해요."}</p>`,
       legend:"6배속 예시예요. 장치의 작동 지연은 뺐어요.",scene:line}
    ]};
})();

startApp("rail",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
