/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const example="수치와 그림은 설명을 위해 단순화한 예시예요.";
const block=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
const disc=(id,x,y,z,r,h,tone)=>({...block(id,x-r,y-r,z,2*r,2*r,h,tone),...CYL});
const arrow=(a,b)=>({p:[a,b],tone:"acc thick",over:1,arrow:1});
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// 화면과 나란한 지름의 양 끝에서 보조선을 내려요.
function diameter(r,z,base){
  const a=r/Math.SQRT2;
  return [{p:[[-a,a,z],[a,-a,z]],tone:"solid",over:1},
    ...[-1,1].map(d=>({p:[[d*a,-d*a,z+6],[d*a,-d*a,base]],over:1}))];
}
const resetStep=defaults=>S=>Object.assign(S,defaults(),{step:S.step});
const demo=S=>ctl(playBtn("run",S.t===1?"다시 재생":"재생",16));
function advance(S,dt,duration){
  if(S.t===1) S.t=0;
  S.t=Math.min(1,S.t+dt/duration);
  if(S.t===1) return false;
}

/* 1. 층층이 쌓기 */
const L1=(()=>{
  const init=()=>({step:0,t:0,size:1,fill:2,prop:0,pull:0});
  const bed=()=>block("bed",-170,-112,-18,340,224,18,"dark");
  const count=S=>[24,12,8,6][S.size];
  function print(S){
    // 한 층에 네 줄을 왕복하고 다음 층은 반대쪽부터 시작해요.
    const B=[bed()], p=32*S.t, j=Math.min(31,Math.floor(p));
    let x,y,z;
    for(let i=0;i<=j;i++){
      const k=Math.floor(i/4), len=240*Math.min(1,p-i);
      x=i%2?120-len:-120+len;
      y=-45+30*(k%2?3-i%4:i%4);
      z=15*k;
      if(len>.01) B.push(block("line"+i,i%2?x:-120,y-15,z,len,30,15,k%2?"acc thin":"thin"));
    }
    z+=15;
    B.push(disc("tip",x,y,z,6,12,"sun"),disc("nut",x,y,z+12,16,16,"sun"),
      block("heater",x-25,y-22,z+28,50,44,35,"dark"),disc("feed",x,y,z+63,5,60,"acc"));
    return {B,V:[[-150,-80,243],[150,-80,243],[-150,80,243],[150,80,243]]};
  }
  return {id:"print",title:"층층이 쌓기",sub:"가는 플라스틱 줄이 단단한 부품이 되는 과정을 따라가요.",legend:example,
    init,enter:resetStep(init),acts:{run:(S,dt)=>advance(S,dt,12)},
    goals:[["노즐과 층",0],["시간과 표면의 관계",1],["속 채우기와 받침",3],["힘을 견디는 방향",4]],
    hud:S=>{
      const n=count(S);
      switch(S.step){
        case 0:return [["끝낸 줄",Math.floor(32*S.t)+" / 32"],["완성한 층",Math.floor(8*S.t)+" / 8",1]];
        case 1:return [["층 수",n+"층"],["예상 시간",n*5+"초",1],["단차",(2.4/n).toFixed(1)+" mm"]];
        case 2:return [["속 채움",S.fill*10+"%"],["속 재료",S.fill*2+" g",1]];
        case 3:return [["받침",S.prop*4+"개"],["끝부분",S.prop?"지지됨":"처짐",1]];
        default:return [["당기는 방향",S.pull?"층에 수직":"층과 나란히"],["가로지르는 층 경계",S.pull?7:0,1]];
      }
    },
    steps:[
      {n:"노즐",k:"관찰",h:"한 줄씩 그려서 층을 쌓아요",auto:["run",16],
       b:"<p>실처럼 긴 플라스틱을 <b>필라멘트</b>라고 해요. 열로 녹이면 노란 끝의 작은 구멍인 노즐에서 나와요.</p><p>네 줄을 채울 때마다 노즐이 한 층 올라가는 걸 보세요.</p>",c:demo,scene:print},
      {n:"층 높이",k:"직접 해보기",h:"얇게 쌓으면 계단이 작아져요",
       b:"<p>높이 2.4 mm를 한 층 높이로 나누면 층 수예요. 비탈의 턱이 낮아질수록 더 매끈해 보여요.</p>",
       c:S=>ctl(picks("한 층 높이 (mm)","size",["0.1","0.2","0.3","0.4"],S.size))+"<p>한 층에 평균 5초라면 <b>"+count(S)+"층 × 5초 = "+count(S)*5+"초</b>예요.</p>",
       scene:S=>{const n=count(S),h=144/n;return {B:[bed(),...many(n,i=>block("layer"+i,-120,-60,i*h,240-i*h,120,h,"acc thin"))],W:[[[-24,68,144],[120,68,0]]]};}},
      {n:"속 채우기",k:"직접 해보기",h:"겉은 그대로 두고 속을 바꿔요",
       b:"<p>윗면을 열어 봤어요. 노란 줄을 더 넣으면 빈 곳이 줄어요. 속을 꽉 채울 때 20 g이라면 얼마나 쓸까요?</p>",
       c:S=>ctl(range("속 채우기","fill",S.fill,0,10,1,S.fill*10+"%","비우기","가득"))+"<p>겉벽을 뺀 무게는 20 g × "+S.fill*10+"%로 구해요.</p>",
       scene:S=>({B:[bed(),block("back",-120,-80,0,240,14,70,"acc"),block("front",-120,66,0,240,14,70,"acc"),
         ...[-120,100].map(x=>block("side"+x,x,-66,0,20,132,70,"acc")),
         ...many(S.fill,i=>block("rib"+i,-110+200*(i+.5)/S.fill,-66,0,20,132,70,"sun thin"))]})},
      {n:"받침",k:"직접 해보기",h:"허공에 나온 끝을 받쳐요",
       b:"<p>아래에 붙을 곳이 없으면 뜨거운 줄이 처질 수 있어요. 노란 받침을 함께 출력하고 다 만든 뒤 떼어 내요.</p>",
       c:S=>ctl(picks("튀어나온 부분 아래","prop",["비우기","받치기"],S.prop)),
       scene:S=>{const h=S.prop?130:68;
         return {B:[bed(),...many(10,i=>block("layer"+i,-120,-48,i*13,96,96,13,"acc thin")),
           ...many(S.prop*4,i=>block("post"+i,-16+i*40,-44,0,14,88,130,"sun")),
           block("cap",-120,-48,130,96,96,16,"acc"),
           prism("lip",[[-24,130],[130,h],[130,h+16],[-24,146]],{y:-48,t:96,tone:S.prop?"acc":"bad"})]};}},
      {n:"힘 방향",k:"직접 해보기",h:"어느 쪽으로 당길까요?",
       b:"<p>층끼리 붙은 자리는 한 줄로 이어진 곳보다 약할 수 있어요. 층을 떼어 내는 쪽으로 힘이 걸리면 갈라지기 쉬워요.</p>",
       c:S=>ctl(picks("양끝을 당겨 봐요","pull",["옆으로","위아래로"],S.pull))+"<p>"+(S.pull?"벌어진 틈이 층과 층 사이예요.":"긴 줄을 따라 힘이 걸려요.")+"</p>",
       scene:S=>({B:many(8,i=>block("layer"+i,-120,-48,i*15+(S.pull&&i>=4?28:0),240,96,15,i%2?"acc":"")),
         W:[-1,1].map(d=>S.pull?arrow([0,0,74+d*78],[0,0,74+d*154]):arrow([124*d,0,60],[202*d,0,60]))})}
    ]};
})();

/* 2. 깎아서 만들기 */
const L2=(()=>{
  const init=()=>({step:0,t:0,angle:0,dia:20,rpm:1000,speed:60});
  const rpm=S=>S.step===4?1000*S.speed/(Math.PI*S.dia):S.rpm;
  const speed=S=>Math.PI*S.dia*rpm(S)/1000;
  function turn(S){
    const rot=S.angle, x=155-282*S.t;
    const shaft=(id,a,b,r,tone)=>({...block(id,a,-r,80-r,b-a,2*r,2*r,tone),axis:"x",p:circleP(),rot});
    const B=[{...shaft("chuck",-194,-146,76,"dark"),p:gearP(8,.07)},shaft("stock",-146,x,58,"")];
    if(x<155) B.push(shaft("cut",x,155,34,"acc"));
    const r=x<155?20:43;
    B.push({...shaft("dot",155,159,6,"sun"),y:r*Math.cos(rot)-6,z:74+r*Math.sin(rot)},
      prism("tool",[[x,114],[x+31,136],[x+31,206],[x,206]],{y:-9,t:18,tone:"sun"}));
    return {B,V:[[-194,-76,210],[190,-76,210],[190,76,0],[-194,76,0]]};
  }
  function mill(S){
    const x=-165+330*S.t,r=30;
    const B=[block("base",-135,-90,0,270,180,44,"acc"),
      block("rear",-135,-90,44,270,60,36),block("near",-135,30,44,270,60,36)];
    // 남은 윗면의 경계는 회전날이 훑은 반원의 바깥쪽이에요.
    const edge=many(21,i=>{const y=-30+3*i;return [Math.min(135,Math.max(-135,x+Math.sqrt(900-y*y))),y];});
    if(x<135) B.push(prism("stockTop",[...edge,[135,30],[135,-30]],{axis:"z",z:44,t:36}));
    B.push({...disc("flute",x,0,44,r,90,"sun"),p:gearP(6,.12),rot:S.angle},disc("stem",x,0,134,23,64,"dark"));
    return {B,V:[[-195,-90,198],[195,-90,198],[195,90,0],[-195,90,0]]};
  }
  function wheel(S){
    const r=S.dia*3,rot=S.angle,a=rot+.33*Math.PI/5;
    const path=many(41,i=>{const u=i*Math.PI/20-Math.PI/4;return [r*Math.cos(u),r*Math.sin(u),60];});
    return {B:[{...disc("flute",0,0,0,r,60,"sun"),p:gearP(10,.075),rot},
      disc("stem",0,0,60,16,58,"dark"),disc("dot",(r-4)*Math.cos(a),(r-4)*Math.sin(a),60,4,5,"acc")],
      W:[...diameter(r,158,60),{p:path.slice(0,21),tone:"acc",over:1},{p:path.slice(20),tone:"acc"}],
      V:[[-108,-108,60],[108,108,0],[-108,108,0],[108,-108,0]]};
  }
  return {id:"cut",title:"깎아서 만들기",sub:"무엇이 도는지 보고 날 끝이 1분 동안 가는 거리를 구해요.",legend:"회전은 느리게 보여 줘요. 수치는 계산 예시예요.",
    init,enter:resetStep(init),acts:{run:(S,dt)=>{S.angle+=dt*rpm(S)/300;if(S.step<2)return advance(S,dt,6);}},
    goals:[["선반과 밀링의 차이",1],["지름과 절삭 속도",3],["필요한 회전수",4]],
    hud:S=>S.step<2?[["도는 것",S.step?"공구":"공작물"],["공구 이동",Math.round(S.t*100)+"%",1]]:
      [["한 바퀴",(Math.PI*S.dia).toFixed(1)+" mm"],["분당 회전",Math.round(rpm(S))+"회",S.step===4],["절삭 속도",speed(S).toFixed(1)+" m/분",S.step!==4]],
    steps:[
      {n:"선반",k:"관찰",h:"선반은 깎을 재료를 돌려요",auto:["run",16],
       b:"<p>깎을 재료를 <b>공작물</b>이라고 해요. 왼쪽 장치가 둥근 봉을 잡고 돌려요. 끝면의 노란 점을 보세요.</p><p>돌지 않는 날이 왼쪽으로 가면서 봉이 가늘어져요.</p>",c:demo,scene:turn},
      {n:"밀링",k:"관찰",h:"밀링은 날이 돌며 홈을 파요",auto:["run",16],
       b:"<p>이번엔 공작물이 가만히 있어요. 노란 공구가 돌면서 지나간 자리에만 낮은 바닥이 드러나요.</p><p>중간에 멈춰 홈 끝이 왜 둥근지 살펴보세요.</p>",c:demo,scene:mill},
      {n:"한 바퀴",k:"직접 해보기",h:"큰 날은 한 바퀴가 더 길어요",auto:["run",16],
       b:"<p>바깥 날 끝은 한 바퀴에 <b>지름 × π</b>만큼 가요. π는 약 3.14예요. 분당 1,000바퀴로 두고 지름만 바꿔 봐요.</p>",
       c:S=>ctl(range("날 지름","dia",S.dia,12,36,1,S.dia+" mm","작게","크게")+playBtn("run","돌리기",16)),scene:wheel},
      {n:"절삭 속도",k:"직접 해보기",h:"1분 동안 얼마나 갈까요?",auto:["run",16],
       b:"<p>날 끝이 회전하며 가는 속도가 <b>절삭 속도</b>예요. 둘레에 분당 회전수를 곱하고 1,000으로 나눠 mm를 m로 바꿔요.</p>",
       c:S=>ctl(range("분당 회전수","rpm",S.rpm,500,2500,100,S.rpm+"회","느리게","빠르게")+playBtn("run","돌리기",16))+"<p>π × 20 × "+S.rpm+" ÷ 1,000<br>≈ <b>"+speed(S).toFixed(1)+" m/분</b></p>",scene:wheel},
      {n:"회전수",k:"직접 해보기",h:"같은 속도를 내려면 몇 바퀴일까요?",auto:["run",16],
       b:"<p>목표는 분당 60 m예요. 60,000 mm를 날 둘레로 나누면 필요한 분당 회전수가 나와요.</p>",
       c:S=>ctl(range("날 지름","dia",S.dia,12,36,1,S.dia+" mm","작게","크게")+playBtn("run","돌리기",16))+"<p>60,000 ÷ (π × "+S.dia+")<br>≈ <b>분당 "+Math.round(rpm(S))+"회</b>예요.</p>",scene:wheel}
    ]};
})();

/* 3. 녹여서 찍어 내기 */
const L3=(()=>{
  const init=()=>({step:0,t:0,thick:2,angle:1,batch:1});
  const qty=S=>[100,1000,10000][S.batch];
  const gap=S=>10*Math.tan(S.angle*Math.PI/180);
  const cooling=S=>3*S.thick**2;
  const money=n=>n.toLocaleString("ko-KR")+"원";
  function mold(S){
    const B=[],s=S.step,t=S.t,h=s===2?24*S.thick:s===4?120:48;
    const rise=s===3?125*t:s===4?60:0;
    const taper=s===4?gap(S)*48:0;
    B.push(block("floor",-120,-45,-25,240,90,25,"dark"));
    for(const d of [-1,1]){
      const a=80*d,b=120*d;
      B.push(prism("wall"+d,[[a,0],[b,0],[b,h],[a+d*taper,h]],{y:-45,t:90}));
    }
    if(s<2){
      const f=s===0?0:t;
      B.push(block("lid",-120,-45,h,108,90,20),block("lidR",12,-45,h,108,90,20),
        block("tubeL",-54,-45,h+20,18,90,138,"dark"),block("tubeR",36,-45,h+20,18,90,138,"dark"),
        block("push",-36,-45,h+116-96*f,72,90,42,"acc"));
      if(s===0){
        const n=Math.floor(4*t);
        for(let i=n;i<4;i++)for(let j=0;j<3;j++)B.push(disc("grain"+i+j,j*24-24,33,h+20+i*24,11,22,"sun"));
        if(n)B.push(block("melt",-36,-45,h+20,72,90,n*24,"sun"));
      }else if(f<1)B.push(block("melt",-36,-45,h+20,72,90,96*(1-f),"sun"));
      if(s===1)B.push(block("gate",-12,-45,h,24,90,20,"sun"));
    }
    if(s===1&&t>0)B.push(block("part",-80*t,-45,0,160*t,90,h,"sun"));
    if(s===2){
      B.push(block("lid",-120,-45,h,240,90,20));
      const skin=h*t/2;
      if(skin>0)for(const z of [0,h-skin])B.push(block(z?"top":"bottom",-80,-45,z,160,90,skin,"acc"));
      if(t<1)B.push(block("part",-80,-45,skin,160,90,h-2*skin,"sun"));
    }
    if(s>=3){
      B.push(prism("part",[[-80,rise],[80,rise],[80+taper,rise+h],[-80-taper,rise+h]],{y:-45,t:90,tone:"acc"}));
      if(rise)for(const x of [-46,46])B.push(disc("pin"+x,x,0,0,8,rise,"sun"));
    }
    return {B,V:[[-120,-45,s===2?140:225],[120,45,-25]],W:s===4?[arrow([0,0,184],[0,0,256]),...[1,-1].map(d=>({p:[[80*d,47,0],[80*d,47,180]],over:1}))]:[]};
  }
  return {id:"mold",title:"녹여서 찍어 내기",sub:"같은 틀로 여러 번 찍을 때 시간과 비용이 어떻게 달라지는지 봐요.",legend:"금형을 잘라 본 그림이에요. 시간과 비용은 예시예요.",
    init,enter:resetStep(init),acts:{run:(S,dt)=>advance(S,dt,S.step===2?cooling(S)/4:3)},
    changed:S=>{if(S.step===2)S.t=0;},
    goals:[["녹인 재료와 금형",1],["두께와 냉각 시간",2],["빼내기 쉬운 모양",4],["한 개에 드는 비용",5]],
    hud:S=>{
      switch(S.step){
        case 0:return [["남은 알갱이",12-3*Math.floor(S.t*4)+"개",1]];
        case 1:return [["채운 비율",Math.round(100*S.t)+"%",1]];
        case 2:return [["예상 냉각",cooling(S)+"초",1],["지난 시간",(cooling(S)*S.t).toFixed(1)+"초"]];
        case 3:return [["밀어 올린 거리",(S.t*25).toFixed(1)+" mm",1]];
        case 4:return [["들어 올린 거리","10 mm"],["한쪽 틈",gap(S).toFixed(2)+" mm",1]];
        default:return [["개당 금형비",money(1000000/qty(S))],["개당 합계",money(500+1000000/qty(S)),1]];
      }
    },
    steps:[
      {n:"녹이기",k:"관찰",h:"알갱이를 녹여 흐르게 해요",auto:["run",16],
       b:"<p>작은 플라스틱 알갱이를 가열하고 섞어 녹여요. 아래에 보이는 단단한 금속 틀을 <b>금형</b>이라고 해요.</p>",c:demo,scene:mold},
      {n:"밀어 넣기",k:"관찰",h:"빈 곳이 곧 부품 모양이에요",auto:["run",16],
       b:"<p>위에서 누르면 녹은 재료가 좁은 입구를 지나 양옆으로 퍼져요. 이렇게 틀 안으로 밀어 넣는 걸 <b>사출</b>이라고 해요.</p>",c:demo,scene:mold},
      {n:"식히기",k:"직접 해보기",h:"두께가 두 배면 시간은 약 네 배예요",auto:["run",16],
       b:"<p>노란 속까지 식어야 모양이 잡혀요. 같은 재료와 온도에서 냉각 시간을 두께의 제곱에 비례한다고 볼게요.</p>",
       c:S=>ctl(range("두께","thick",S.thick,1,5,1,S.thick+" mm","얇게","두껍게")+playBtn("run","식히기",16))+"<p>3 × "+S.thick+"² = <b>"+cooling(S)+"초</b>예요. 그림은 4배속이에요.</p>",scene:mold},
      {n:"빼내기",k:"관찰",h:"금형을 열고 아래에서 밀어요",auto:["run",16],
       b:"<p>윗틀을 치웠어요. 노란 핀이 굳은 부품을 밀어 올려요. 부품을 꺼내고 핀을 되돌리면 틀을 다시 닫을 수 있어요.</p>",c:demo,scene:mold},
      {n:"기울기",k:"직접 해보기",h:"입구가 넓으면 틈이 생겨요",legend:"옆면 기울기와 틈을 과장한 단면 예시예요.",
       b:"<p>옆면이 수직이면 꺼내는 동안 벽에 계속 닿아요. 입구 쪽을 넓히는 기울기를 <b>빼기 구배</b>라고 해요.</p>",
       c:S=>ctl(range("수직에서 기울인 각","angle",S.angle,0,4,1,S.angle+"°","수직","넓게"))+"<p>10 mm 들어 올리면 한쪽에 <b>"+gap(S).toFixed(2)+" mm</b>의 틈이 생겨요.</p>",scene:mold},
      {n:"개당 비용",k:"직접 해보기",h:"금형 값은 나눠서 부담해요",legend:"노랑은 금형비, 보라는 재료·가공비예요. 예시 금액이에요.",
       b:"<p>금형은 한 번 만드는 데 100만 원, 재료와 가공에는 매번 500원이 들어요.</p>",
       c:S=>ctl(picks("생산량 (개)","batch",["100","1,000","10,000"],S.batch))+"<p>100만 원 ÷ "+qty(S).toLocaleString("ko-KR")+"개 + 500원<br>= <b>개당 "+money(500+1000000/qty(S))+"</b></p>",
       scene:S=>{const B=[block("floor",-200,-40,0,150,90,30,"dark"),block("part",-175,-30,30,100,70,42,"acc"),
         block("labor",45,-20,0,110,40,12,"acc"),block("share",45,-20,12,110,40,24000/qty(S),"sun")];
         return {B,L:[above(B[1],"금형과 부품",{dy:-110}),above(B[3],"개당 비용",{dy:-84})],V:[[100,0,345]]};}}
    ]};
})();

/* 4. 오차와 끼워 맞춤 */
const L4=(()=>{
  // 길이 계산은 0.01 mm 단위의 정수로 해요.
  const init=()=>({step:0,e:2,bins:many(9,()=>0),n:0,a:3,b:3,tool:0});
  const mm=v=>(v/100).toFixed(2)+" mm";
  const signed=v=>(v>0?"+":"")+mm(v);
  const unit=S=>[100,2,1][S.tool];
  const read=S=>Math.round(1003/unit(S))*unit(S);
  function drawParts(S,n){
    for(let i=0;i<n;i++){
      let j=0;
      for(let k=0;k<8;k++)if(Math.random()<.5)j++;
      S.bins[j]++;S.n++;S.e=j-4;
    }
  }
  const shaft=(S,z=0)=>disc("pin",0,0,z,60+S.e*5,116,"acc");
  const err=S=>S.a+S.b;
  return {id:"fit",title:"오차와 끼워 맞춤",sub:"목표 지름 10 mm인 축을 만들어 보고 구멍에 맞춰 봐요.",legend:"차이를 확대해 그렸어요. 치수와 분포는 예시예요.",
    init,enter:resetStep(init),acts:{one:S=>drawParts(S,1),batch:S=>drawParts(S,100),clear:S=>Object.assign(S,{bins:many(9,()=>0),n:0,e:2})},
    goals:[["목표와 실제 치수",0],["오차의 분포",1],["틈과 죔새",2],["오차의 합",3],["도구의 눈금",4]],
    hud:S=>{
      switch(S.step){
        case 0:return [["축 지름",mm(1000+S.e)],["오차",signed(S.e),1]];
        case 1:return [["뽑은 수",S.n+"개"],["범위 밖",S.bins[0]+S.bins[1]+S.bins[7]+S.bins[8]+"개",1],["마지막",S.n?mm(1000+S.e):"–"]];
        case 2:return [["구멍","10.00 mm"],["축",mm(1000+S.e)],["지름 차",signed(-S.e),1]];
        case 3:return [["합친 길이",mm(2000+err(S))],["합친 오차",signed(err(S)),1]];
        default:return [["최소 눈금",mm(unit(S))],["반올림한 값",mm(read(S)),1]];
      }
    },
    steps:[
      {n:"치수",k:"직접 해보기",h:"목표에서 얼마나 벗어났나요?",
       b:"<p>실제 지름에서 목표 지름을 빼면 <b>오차</b>예요. 여기선 10 mm에서 양쪽으로 0.02 mm까지 허용해요.</p>",
       c:S=>ctl(range("축 지름","e",S.e,-4,4,1,mm(1000+S.e),"9.96","10.04"))+"<p>"+(Math.abs(S.e)<=2?"허용 범위 안이에요.":"허용 범위를 벗어났어요.")+"</p>",
       scene:S=>({B:[shaft(S)],W:diameter(60,192,116),L:[{id:"target",x:0,y:0,z:214,dy:-22,text:"목표 10 mm"}]})},
      {n:"분포",k:"직접 해보기",h:"같은 크기가 몇 개씩 나올까요?",
       b:"<p>축을 무작위로 뽑아 지름별로 세요. 왼쪽부터 9.96 mm에서 0.01 mm씩 커져요. 양끝 두 칸씩은 허용 범위 밖이에요.</p>",
       c:S=>ctl(act("one","1개")+act("batch","100개")+act("clear","비우기",1))+"<p>정확히 10 mm인 축은 <b>"+S.bins[4]+"개</b>예요. 많이 뽑으면 가운데가 높아지는지 보세요.</p>",
       scene:S=>{const max=Math.max(1,...S.bins);
         const B=S.bins.map((v,i)=>block("bin"+i,i*50-221,-30,0,42,60,3+200*v/max,Math.abs(i-4)>2?"bad":i===4?"sun":"acc"));
         return {B,L:[0,4,8].map(i=>({id:"tick"+i,x:i*50-200,y:86,z:0,dy:22,text:mm(996+i)})),V:[[-220,-30,208]]};}},
      {n:"끼워 맞춤",k:"직접 해보기",h:"구멍에서 축 지름을 빼 봐요",
       b:"<p>구멍을 반으로 잘라 봤어요. 지름 차가 양수면 틈이 남고 음수면 축이 더 굵어요.</p>",
       c:S=>ctl(range("축 지름","e",S.e,-4,4,1,mm(1000+S.e),"9.96","10.04"))+"<p>"+(S.e<0?"<b>헐거운 끼워 맞춤</b>이에요. 한쪽 틈은 "+(-S.e/200).toFixed(3)+" mm예요.":S.e>0?"<b>억지 끼워 맞춤</b>이에요. 그냥은 안 들어가고 조립할 때 변형이 필요해요.":"지름이 같아서 계산상 틈이 없어요.")+"</p>",
       scene:S=>{
         const arc=r=>many(25,i=>{const a=Math.PI*(i/24+.25);return [r*Math.cos(a),-r*Math.sin(a)];});
         const edge=60/Math.SQRT2;
         const lift=S.e>0?224:0;
         return {B:[prism("socket",[...arc(122),...arc(60).reverse()],{axis:"z",z:0,t:78,tone:"dark"}),shaft(S,lift)],
           V:[[0,0,340]],W:lift?[-1,1].map(d=>({p:[[edge*d,-edge*d,78],[edge*d,-edge*d,lift]],over:1})):[]};
       }},
      {n:"오차 쌓임",k:"직접 해보기",h:"두 조각의 오차도 더해져요",
       b:"<p>목표 길이가 각각 10 mm인 두 조각을 붙여요. 오차의 부호를 반대로 해 보세요.</p>",
       c:S=>ctl(range("첫째 오차","a",S.a,-3,3,1,signed(S.a),"짧게","길게")+range("둘째 오차","b",S.b,-3,3,1,signed(S.b),"짧게","길게"))+"<p>둘 다 가장 길면 0.06 mm 넘쳐요.</p>",
       scene:S=>({B:[block("first",-150,-38,0,150+10*S.a,76,66,"acc"),block("second",10*S.a,-38,0,150+10*S.b,76,66,"sun"),
         block("standard",-150,48,0,300,30,14,"dark"),
         ...many(21,i=>block("scale"+i,-150+i*14.9,48,14,2,i%5?10:24,2,"sun thin"))],
         W:[{p:[[150,-38,67],[150,38,67],[150,38,16],[150,78,16]],over:1}],V:[[210,104,0]]})},
      {n:"측정 도구",k:"직접 해보기",h:"눈금이 다르면 읽는 값도 달라요",
       b:"<p>지름 10.03 mm인 축을 재요. 가장 가까운 눈금으로 읽는다고 해 봐요. 눈금이 촘촘해도 영점이 틀리면 오차가 나요.</p>",
       c:S=>ctl(picks("도구","tool",["자","캘리퍼스","마이크로미터"],S.tool))+"<p>"+["1 mm 눈금으로는 작은 차이가 안 보여요.","두 턱으로 바깥지름을 재요. 눈금 중간은 올려 읽었어요.","나사를 돌려 두 측정면 사이에 축을 끼워 재요."][S.tool]+"</p>",
       scene:S=>{
         const B=[shaft({...S,e:3})];
         if(S.tool===2){
           B.push(prism("frame",[[-165,-30],[-165,-85],[-110,-140],[110,-140],[165,-85],[165,-30],[135,-30],[135,-72],[97,-110],[-97,-110],[-135,-72],[-135,-30]],{axis:"z",z:40,t:32,tone:"dark"}));
           for(const x of [-165,135])B.push(block("end"+x,x,-30,40,30,52,32,"dark"));
           for(const d of [-1,1])B.push({...block("jaw"+d,d<0?-135:75,-12,44,60,24,24,"sun"),axis:"x",p:circleP()});
           B.push({...block("drum",165,-26,30,78,52,52,"acc"),axis:"x",p:circleP()});
           for(let i=0;i<5;i++)B.push({...block("grip"+i,201+i*9,-28,28,4,56,56,"dark"),axis:"x",p:circleP()});
         }else{
           B.push(block("rule",-100,75,92,330,44,16,"dark"));
           for(let i=0;i<=20;i++)B.push(block("tick"+i,15*i-76,75,108,2,i%5?12:26,2,"sun thin"));
           if(S.tool){
             for(const d of [-1,1])B.push(prism("jaw"+d,[[75*d,-32],[100*d,6],[100*d,75],[75*d,75]],{axis:"z",z:84,t:32,tone:"sun"}));
             B.push(block("slider",75,119,82,54,12,32,"sun"),disc("lock",87,57,116,9,10,"dark"));
           }
         }
         return {B,W:S.tool===2?[]:[-75,75].map(x=>({p:[[x,0,116],[x,75,110]],over:1}))};
       }}
    ]};
})();
startApp("maker",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
