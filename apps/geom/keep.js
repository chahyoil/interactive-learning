/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 그래프에서는 화면의 가로와 세로를 같은 눈금으로 맞춰요.
const PI=Math.PI, tau=2*PI, rad=d=>d*PI/180, {sin,cos,tan}=Math;
const fmt=(v,n=2)=>String(+v.toFixed(n));
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const xy=(u,v)=>[u/(2*C),-u/(2*C),200+v];
const line=(points,tone="solid",over=0)=>({p:points.map(([u,v])=>xy(u,v)),tone,over});
const arcPts=(x,y,r,a=0,b=tau,n=96)=>series(n,t=>[x+r*cos(a+(b-a)*t),y+r*sin(a+(b-a)*t)]);
const dot=(id,u,v,tone="sun",r=8)=>{
  const [x,y,z]=xy(u,v);
  return {id,...WHEEL,x:x-r,y:y-3,z:z-r,w:2*r,h:2*r,d:6,tone:tone+" thin"};
};
const tag=(id,u,v,text,tone="mute")=>{
  const [x,y,z]=xy(u,v);
  return {id,x,y,z,dy:0,text,tone};
};
const slide=(S,k,label,min,max,unit="",step=1)=>range(label,k,S[k],min,max,step,fmt(S[k])+unit,min+unit,max+unit);
const hands="직접 해보기";
const unfold=(S,dt)=>{
  if(S.t>=1) S.t=0;
  S.t=Math.min(1,S.t+dt/3);
  return S.t<1;
};
const playMove=S=>ctl(playBtn("move",S.t===1?"다시 옮기기":"조각 옮기기",16));

const L1=(()=>{
  const init=()=>({step:0,a:3,b:4,t:0,h:12});
  function tiles({a,b,t,step}){
    const s=300/(a+b), A=a*s,Bb=b*s, D=150, m=A-D;
    const B=[],L=[],W=[{p:[[-D,-D,1],[D,-D,1],[D,D,1],[-D,D,1],[-D,-D,1]],tone:"solid"}];
    // 직각 꼭짓점을 회전축으로 삼아요. 한 장은 그대로 둬요.
    const piece=(i,x,y,rot,z)=>B.push({id:"tri"+i,
      x:x+(A*cos(rot)-Bb*sin(rot)-A)/2,y:y+(A*sin(rot)+Bb*cos(rot)-Bb)/2,z,w:A,d:Bb,h:6,
      axis:"z",p:[[-.5,-.5],[.5,-.5],[-.5,.5]],rot,tone:i%2?"sun thin":"acc thin"});
    piece(1,D,-D,PI/2,1);
    if(step){
      piece(3,m-A*t,m+Bb*t,-PI/2,1+130*sin(PI*t));
      const lift=sin(PI*t);
      piece(0,-D,m-A*t,0,1+48*lift);
      piece(2,m+Bb*t,D,PI,1+90*lift);
      if(t===0) for(const [id,x,text] of [["a",-D+A/2,"a²"],["b",D-Bb/2,"b²"]])
        L.push({id,x,y:x,z:1,dy:0,text});
      if(t===1) L.push({id:"c",x:0,y:0,z:1,dy:0,text:"c²"});
    }else{
      W.push({p:[[D-22,-D,7],[D-22,-D+22,7],[D,-D+22,7]],tone:"solid",over:1});
      L.push({id:"a",x:D+55,y:-D+A/2,z:2,dy:0,text:"a = 3"},
        {id:"b",x:D-Bb/2,y:-D-60,z:2,dy:0,text:"b = 4"},
        {id:"c",x:D-Bb/2-50,y:-D+A/2+50,z:2,dy:0,text:"c = 5"});
    }
    return {B,L,W,V:[[-330,0,0],[330,0,0],[0,0,310],[0,0,-180]]};
  }
  function room({h,step}){
    const H=step===4?0:h*28, p=[-56,42,0],q=[56,-42,0],r=[56,-42,H];
    const B=[{id:"floor",x:-56,y:-42,z:-8,w:112,d:84,h:8,tone:"thin"}];
    const W=[{p:[p,q],tone:"acc thick",over:1}];
    if(H){
      const top=[];
      for(const [x,y] of [[-56,42],[56,42],[56,-42],[-56,-42]]){
        top.push([x,y,H]); W.push([[x,y,0],[x,y,H]]);
      }
      W.push({p:[...top,top[0]],tone:"mute"},{p:[q,r],tone:"solid"},{p:[p,r],tone:"sun thick",over:1});
      B.push({...CYL,id:"cap",x:49,y:-49,z:H,w:14,d:14,h:6,tone:"sun"});
    }
    return {B,W,L:[{id:"base",x:0,y:0,z:0,dy:89,text:"바닥 5"}]};
  }
  return {id:"pythagoras",title:"피타고라스 정리",sub:"같은 네 조각을 두 번 맞춰 보고, 상자 속 가장 긴 선을 찾아요.",
    legend:"색칠한 삼각형은 모두 같은 크기예요.",init,enter:S=>Object.assign(S,init(),{step:S.step,t:S.step>=3?1:0}),
    acts:{move:unfold},goals:[["직각삼각형의 세 변",0],["빈자리의 넓이 비교",2],["공간 대각선 구하기",5]],
    hud:({step,a,b,h})=>step>=4?[["바닥", "4 × 3"],["높이",step===4?0:h],["대각선",step===4?5:fmt(Math.hypot(5,h)),1]]:
      step===0?[["직각을 끼는 변","3, 4"],["빗변",5]]:[["a² + b²",a*a+" + "+b*b],["빈 넓이",a*a+b*b,1],["빗변 c",fmt(Math.hypot(a,b))]],
    steps:[
      {n:"세 변",k:"개념",h:"직각 맞은편이 빗변이에요",b:"<p>직각을 끼는 두 변을 a와 b, 가장 긴 빗변을 c라고 해요. 이 삼각형은 세 변이 3, 4, 5예요.</p><p>한 변이 3 + 4인 큰 정사각형에 똑같은 삼각형을 네 장 놓아 볼게요.</p>",scene:tiles},
      {n:"두 칸",k:"원리",h:"정사각형 두 칸이 남아요",b:"<p>삼각형을 둘씩 붙여 두 귀퉁이를 채웠어요. 빈칸의 한 변은 각각 3과 4예요.</p><p>두 칸의 넓이를 더하면 <b>9 + 16 = 25</b>예요.</p>",scene:tiles},
      {n:"옮기기",k:hands,h:"빈칸을 하나로 모아 봐요",b:"<p>세 장을 들어 옮겨 보세요. 큰 틀도 네 조각의 넓이도 그대로예요.</p>",c:S=>playMove(S)+(S.t===1?"<p>네 빗변이 만났어요. 양옆의 뾰족한 두 각을 합치면 90°라서 빈칸의 네 각도 모두 90°예요.</p>":""),scene:tiles},
      {n:"일반화",k:hands,h:"길이를 바꿔도 두 빈 넓이는 같아요",b:"<p>한 변이 c인 정사각형이 남았으니 <b>a² + b² = c²</b>예요. 빗변의 길이는 이 합의 제곱근이에요.</p>",
       c:S=>ctl(slide(S,"a","변 a",2,6)+picks("빈칸 모양","t",["두 칸","한 칸"],S.t))+"<p>b는 4예요. 두 배치를 번갈아 보세요.</p>",scene:tiles},
      {n:"바닥",k:"원리",h:"상자 바닥을 가로질러요",legend:"붉은 선이 바닥의 대각선이에요.",b:"<p>가로 4, 세로 3인 바닥에서 맞은편 꼭짓점까지 선을 그어요. 직각삼각형의 빗변이 보이나요?</p><p>√(4² + 3²) = 5예요.</p>",scene:room},
      {n:"공간",k:hands,h:"한 번 더 빗변을 구해요",legend:"노란 선이 공간 대각선이에요.",b:"<p>바닥 대각선과 높이도 직각을 이뤄요. 높이가 12라면 노란 선은 √(25 + 144) = 13이에요.</p>",
       c:S=>ctl(slide(S,"h","상자 높이",2,14))+`<p>√(4² + 3² + ${S.h}²) ≈ <b>${fmt(Math.hypot(5,S.h))}</b></p>`,scene:room}
    ]};
})();


// 얇은 조각의 앞면을 그래프 좌표에 맞춰요.
const panelPiece=(id,points,tone,y=0)=>prism(id,points.map(([u,v])=>{
  const x=u/C+y;
  return [x,200+v+(x+y)/2];
}),{y:y-2,t:2,tone:tone+" thin"});

const L2=(()=>{
  const init=()=>({step:0,r:3,t:0,count:0,d:0});
  const count=S=>8*2**S.count;
  function fan(S){
    const n=count(S),a=PI/n,R=32*S.r,w=R*sin(a),h=R*cos(a),t=S.t;
    const B=Array.from({length:n},(_,i)=>{
      const up=i%2===0, start=(2*i+1)*a, end=up?PI/2:-PI/2;
      const turn=Math.atan2(sin(end-start),cos(end-start));
      const x=t*(i-(n-1)/2)*w, y=(up?-1:1)*(t*h/2+54*sin(PI*t));
      const angle=start+t*turn;
      return panelPiece("fan"+i,[[x,y],...arcPts(x,y,R,angle-a,angle+a,12)],up?"acc":"sun",i*2);
    });
    const W=t===0?[line([[0,0],[R,0]],"solid",1)]:[];
    if(t===1){
      W.push(line([[-PI*R/2,-R/2],[-PI*R/2,R/2],[PI*R/2,R/2],[PI*R/2,-R/2],[-PI*R/2,-R/2]],"",1));
    }
    return {B,W,V:[xy(-245,-185),xy(245,185)],L:t===1?[tag("width",0,-R/2-48,"πr"),tag("height",PI*R/2+55,0,"r")]:[]};
  }
  // 단위원에 내접한 육각형의 반변과 중심에서 변까지의 거리로 시작해 각을 이등분해요.
  function bounds(d){
    let s=.5,c=Math.sqrt(3)/2,n=6;
    for(let i=0;i<d;i++){
      c=Math.sqrt((1+c)/2); s/=2*c; n*=2;
    }
    return {n,lo:n*s,hi:n*s/c,c};
  }
  function polygon(S){
    const {n,c}=bounds(S.d),R=145;
    return {B:[dot("origin",0,0)],W:[line(arcPts(0,0,R,0,tau,240)),
      line(arcPts(0,0,R,0,tau,n),"acc"),line(arcPts(0,0,R/c,PI/n,tau+PI/n,n),"sun"),
      line([[R,0],[0,0],[R*cos(tau/n),R*sin(tau/n)]],"mute")]};
  }
  const example="붉은 선은 안쪽, 노란 선은 바깥쪽이에요.";
  return {id:"circle",title:"원과 파이",sub:"둥근 테두리를 두 줄로 나누고, 다각형으로 π의 범위를 좁혀요.",
    legend:"두 색의 둥근 가장자리를 따라가 보세요.",init,enter:S=>Object.assign(S,init(),{step:S.step,t:S.step>=2?1:0,count:S.step===3?3:0}),
    acts:{move:unfold},goals:[["원둘레와 지름의 비",0],["부채꼴로 넓이 구하기",3],["다각형으로 π 어림하기",5]],
    hud:S=>{
      if(S.step>=4){const {n,lo,hi}=bounds(S.d);return [["변",n],["안쪽 ÷ 지름",lo.toFixed(5)],["바깥 ÷ 지름",hi.toFixed(5),1]];}
      return [["반지름",S.r],["둘레의 절반",fmt(PI*S.r)],S.step===3?["넓이",fmt(PI*S.r**2),1]:["조각",count(S),1]];
    },steps:[
      {n:"둘레",k:"개념",h:"원의 테두리를 반씩 나눠요",b:"<p>원둘레를 지름으로 나눈 수를 <b>π(파이)</b>라고 해요. 반지름이 r이면 지름은 2r, 둘레는 2πr이에요.</p><p>똑같은 부채꼴 여덟 장으로 자르면 같은 색의 둥근 부분을 이은 길이는 πr이에요.</p>",scene:fan},
      {n:"펼치기",k:hands,h:"위아래로 번갈아 놓아요",b:"<p>한 색은 둥근 쪽이 위로, 다른 색은 아래로 가게 놓아 보세요. 넓이는 그대로인데 테두리가 두 줄이 돼요.</p>",c:playMove,scene:fan},
      {n:"잘게 자르기",k:hands,h:"울퉁불퉁한 가장자리가 펴져요",b:"<p>조각 수를 늘려 보세요. 휘어진 부분과 양 끝의 기울기가 줄면서 점선 직사각형에 가까워져요.</p>",
       c:S=>ctl(picks("조각 수","count",["8","16","32","64"],S.count)),scene:fan},
      {n:"넓이",k:hands,h:"가로 πr에 세로 r을 곱해요",b:"<p>한없이 잘게 자르면 가로는 둘레의 절반, 세로는 반지름에 가까워져요. 그래서 원의 넓이는 <b>πr²</b>이에요.</p>",
       c:S=>ctl(slide(S,"r","반지름",1,4))+`<p>π × ${S.r}² ≈ ${fmt(PI*S.r**2)}예요.</p>`,scene:fan},
      {n:"안과 밖",k:"원리",h:"두 육각형 사이에 π가 있어요",legend:example,b:"<p>원의 안팎에 정육각형을 그려요. 원둘레는 두 육각형의 둘레 사이에 있어요.</p><p>반지름이 1이면 안쪽 한 변도 1이에요. 둘레 6을 지름 2로 나누면 3이니 π는 3보다 커요.</p>",scene:polygon},
      {n:"두 배씩",k:hands,h:"변을 두 배씩 늘려 봐요",legend:example,b:"<p>아르키메데스처럼 중심각을 반씩 나눠요. 피타고라스 정리로 새 변을 구하면 안팎의 둘레가 점점 가까워져요.</p>",
       c:S=>ctl(picks("변의 수","d",["6","12","24","48","96"],S.d))+`<p>두 어림값의 차이는 <b>${fmt(bounds(S.d).hi-bounds(S.d).lo,5)}</b>예요.</p>`,scene:polygon}
    ]};
})();

const L3=(()=>{
  const init=()=>({step:0,deg:60});
  const angle=S=>ctl(slide(S,"deg","회전각",0,360,"°")+playBtn("spin","360°까지 돌기",16));
  function orbit(S){
    const a=rad(S.deg), graph=S.step>=2, both=S.step>=3;
    const x=graph?-196:0,R=graph?88:135, u=x+R*cos(a),v=R*sin(a);
    const W=[line(arcPts(x,0,R,0,tau,120)),line([[x-R-12,0],[x+R+12,0]],"mute"),
      line([[x,-R-12],[x,R+12]],"mute"),line([[x,0],[u,v]],"solid"),
      line([[u,0],[u,v]],"acc thick")];
    if(S.step===1) W.push(line(arcPts(x,0,R,0,a),"sun thick"));
    if(both) W.push(line([[x,0],[u,0]],"sun thick"));
    const B=[dot("pivot",x,0,"dark",5),dot("point",u,v)];
    const L=[];
    if(graph){
      const X=t=>-64+365*t/tau;
      W.push(line([[X(0),0],[X(tau),0]],"solid"),line([[u,v],[X(a),v]],""),
        line(series(180,t=>[X(a*t),R*sin(a*t)]),"acc"));
      for(let i=0;i<=4;i++){
        const q=X(i*PI/2);
        W.unshift(line([[q,-R],[q,R]],"mute"));
        if(i%2===0)L.push(tag("tick"+i,q,-R-40,["0","π","2π"][i/2]));
      }
      B.push(dot("trace",X(a),v,"acc"));
      if(S.step===4){
        W.push(line(series(180,t=>[X(a*t),R*cos(a*t)]),"sun"));
        B.push(dot("cos",X(a),R*cos(a),"sun",6));
      }
    }
    return {B,L,W,V:[xy(-310,-155),xy(320,155)]};
  }
  return {id:"unit-circle",title:"사인과 코사인",sub:"원 위의 한 점을 따라가며 각도를 파도로 바꿔요.",legend:"오른쪽 끝에서 시계 반대 방향으로 돌아요.",
    init,enter:S=>Object.assign(S,{deg:[60,180,0,120,360][S.step]}),
    acts:{spin:(S,dt)=>{if(S.deg>=360)S.deg=0; S.deg=Math.min(360,S.deg+dt*48);return S.deg<360;}},
    goals:[["단위원과 높이",0],["라디안 읽기",1],["사인 곡선 그리기",2],["두 곡선의 관계",4]],
    hud:S=>{const a=rad(S.deg);return [["각도",fmt(S.deg,1)+"°"],S.step>=3?["cos",fmt(cos(a)),1]:["라디안",fmt(a)],["sin",fmt(sin(a)),1]];},
    steps:[
      {n:"단위원",k:hands,h:"반지름이 1인 원을 돌아요",b:"<p>이 원을 <b>단위원</b>이라고 해요. 점의 세로 좌표가 각도의 사인(sin)이에요. 중심보다 아래에 오면 음수가 돼요.</p>",c:angle,scene:orbit},
      {n:"라디안",k:hands,h:"걸어간 길이로 각을 재요",b:"<p>호는 원둘레의 일부예요. 호의 길이를 반지름으로 나눈 값이 <b>라디안</b>이에요. 단위원에서는 노란 호의 길이와 같아요.</p>",c:S=>angle(S)+"<p>반 바퀴는 π, 한 바퀴는 2π예요.</p>",scene:orbit},
      {n:"발자국",k:hands,h:"높이를 오른쪽에 옮겨 찍어요",auto:["spin",16],b:"<p>가로로는 돌아간 각도만큼 가고, 세로로는 원 위의 점과 같은 높이에 점을 찍어요. 자취를 이은 선이 <b>사인 곡선</b>이에요.</p>",c:angle,scene:orbit},
      {n:"가로 좌표",k:hands,h:"가로 위치는 코사인이에요",b:"<p>노란 선은 가로 좌표인 코사인(cos)을 보여 줘요. 왼쪽에서는 음수예요. 빗변이 1이니 두 좌표의 제곱을 더하면 늘 1이에요.</p>",c:S=>angle(S)+"<p>cos² θ + sin² θ = 1</p>",scene:orbit},
      {n:"엇갈림",k:hands,h:"두 파도는 ¼바퀴 차이예요",legend:"붉은 곡선은 사인, 노란 곡선은 코사인이에요.",b:"<p>점을 90° 더 돌리면 지금의 가로 좌표가 세로 좌표가 돼요. 그래서 코사인은 사인보다 ¼바퀴 먼저 꼭대기에 닿아요.</p>",c:S=>angle(S)+"<p>cos θ = sin(θ + π/2)</p>",scene:orbit}
    ]};
})();

const L4=(()=>{
  const init=()=>({step:0,angle:45,length:20,A:60,D:800});
  const height=S=>S.length*tan(rad(S.angle));
  function tower(S){
    const x=-105,u=x+9*S.length,v=9*height(S),a=rad(S.angle);
    const sx=x-112*cos(a),sy=v+112*sin(a);
    const B=[panelPiece("tower",[[x-56,0],[x,0],[x,v],[x-56,v]],"acc"),
      panelPiece("sun",arcPts(sx,sy,19),"sun")];
    const W=[line([[-205,0],[220,0]]),line([[x,0],[u,0]],"acc thick"),
      line([[sx+24*cos(a),sy-24*sin(a)],[u,0]],"sun",1),
      line(arcPts(u,0,46,PI-a,PI),"solid"),line([[x,14],[x+14,14],[x+14,0]])];
    for(let i=1;i<12;i++){
      const d=i*PI/6-a;
      W.push(line([[sx+26*cos(d),sy+26*sin(d)],[sx+34*cos(d),sy+34*sin(d)]],"sun"));
    }
    W.push(line([[x-37,0],[x-37,22],[x-19,22],[x-19,0]],"solid",1));
    for(let i=32;i<v-10;i+=25)for(const j of [-45,-29,-13])
      W.push(line([[x+j,i],[x+j,i+9],[x+j+6,i+9],[x+j+6,i],[x+j,i]],"mute",1));
    return {B,W,L:[tag("shadow",(x+u)/2,-42,S.length+" m"),tag("angle",u+35,58,S.angle+"°","sun")]};
  }
  // AB = 60 m, B = 45°. AC는 B의 맞은편이에요.
  const distance=S=>60*sin(PI/4)/sin(rad(135-S.A));
  function river(S){
    const a=rad(S.A),h=5*distance(S)*sin(a),x=150-h;
    // 시선 방향으로 세 점을 당겨 화면 좌표는 그대로 두고 강둑 앞에 그려요.
    const markers=[dot("A",-150,0),dot("B",150,0),dot("C",x,h,"acc",10)];
    for(const mark of markers){mark.x+=110;mark.y+=110;mark.z+=110;}
    const B=[panelPiece("water",[[-233,0],[233,0],[233,h],[-233,h]],"dark"),...markers];
    const W=[line([[-150,0],[150,0],[x,h]],"sun",1),line([[-150,0],[x,h]],"acc thick",1),
      line(arcPts(-150,0,36,0,a),"solid",1),line(arcPts(150,0,36,3*PI/4,PI),"solid",1)];
    for(const side of [-1,1])for(let j=-1;j<=1;j++){
      const start=side*(174+12*(j+1));
      W.unshift(line(series(32,t=>[start+side*31*t,h/2+24*j+4*sin(t*tau)]),"mute",1));
    }
    if(S.step===4){
      for(let y=0;y<h;y+=14)W.push(line([[x,y],[x,Math.min(y+7,h)]],"mute",1));
      W.push(line([[x,16],[x+16,16],[x+16,0]],"mute",1));
    }
    return {B,W,L:[tag("A",-150,-42,"A "+S.A+"°"),tag("B",150,-42,"B 45°"),tag("C",x,h+45,"C "+(135-S.A)+"°","sun")]};
  }
  function earth(S){
    const a=rad(7.2),R=145*S.D/800,u=-R*sin(a),v=R*cos(a);
    const B=[panelPiece("earth",arcPts(0,0,R),"",110)];
    const W=[];
    // 경위선은 측정하는 두 반지름 뒤에 깔아요.
    for(const k of [-.8,-.45,.45,.8])
      W.push(line(series(64,t=>[R*k*sin(PI*t),R*cos(PI*t)]),"mute",1));
    for(const k of [-.75,-.4,0,.4,.75]){
      const end=R*Math.sqrt(1-k*k);
      W.push(line([[-end,k*R],[end,k*R]],"mute",1));
    }
    const tip=-(R+70)*sin(a),top=(R+70)*cos(a);
    W.push(line([[0,R+70],[0,0],[tip,top]],"solid",1),
      line(arcPts(0,0,R,PI/2,PI/2+a),"sun thick",1),
      line(arcPts(0,0,90,PI/2,PI/2+a),"acc",1),
      line([[tip,top],[tip,v]],"",1),line([[tip,v],[u,v]],"acc thick",1),
      line(arcPts(tip,top,42,-PI/2,-PI/2+a),"acc",1),
      line([[-110,188],[u,v]],"solid",1),line([[100,188],[0,R]],"solid",1),
      line([[0,0],[0,-43]],"solid",1));
    for(const x of [tip,0])W.push({...line([[x,300],[x,x===0?R+70:top]],"sun",1),arrow:1});
    if(S.step===6)for(let i=1;i<50;i++) W.push(line(arcPts(0,0,R+6,PI/2+i*a+.012,PI/2+(i+1)*a-.012,6),"solid"));
    return {B,W,L:[tag("lat",-150,188,"도시 A 7.2°"),tag("zen",140,188,"도시 B 0°"),tag("center",0,-43,"지구 중심")]};
  }
  return {id:"survey",title:"높이와 거리 재기",sub:"직접 가기 힘든 곳까지 각도와 한 변의 길이로 재 봐요.",
    legend:"평지에서 수직으로 선 건물을 가정한 예시예요.",init,enter:S=>Object.assign(S,init(),{step:S.step,angle:S.step===2?30:45}),acts:{},
    goals:[["그림자와 탄젠트",1],["사인 법칙으로 거리 재기",3],["지구 둘레 어림하기",6]],
    hud:S=>S.step<3?[["그림자",S.length+" m"],["tan",fmt(tan(rad(S.angle)),3)],["높이",fmt(height(S))+" m",1]]:
      S.step<5?[["AB","60 m"],["AC",fmt(distance(S))+" m",1],...(S.step===4?[["수직 거리",fmt(distance(S)*sin(rad(S.A)))+" m",1]]:[])]:
      [["각도 차","7.2°"],["두 도시",S.D+" km"],...(S.step===6?[["둘레",S.D*50+" km",1]]:[])],
    steps:[
      {n:"그림자",k:"개념",h:"그림자 끝에서 옥상을 봐요",b:"<p>햇빛을 따라 노란 선을 그으면 건물과 그림자가 직각삼각형을 만들어요. 끝에서 올려다본 각이 45°면 두 직각변의 길이가 같아요.</p><p>그림자가 20 m이니 높이도 20 m예요.</p>",scene:tower},
      {n:"탄젠트",k:hands,h:"각도가 높이를 알려 줘요",b:"<p>각의 맞은편 높이를 옆의 그림자 길이로 나눈 비가 <b>탄젠트(tan)</b>예요. 그림자가 같은 건물들을 비교해 봐요.</p>",c:S=>ctl(slide(S,"angle","올려다본 각",20,60,"°"))+`<p>20 × tan ${S.angle}° ≈ ${fmt(height(S))} m</p>`,scene:tower},
      {n:"길이",k:hands,h:"같은 각에서 길이를 늘려요",b:"<p>햇빛이 땅과 이루는 각이 같으면 삼각형의 모양도 같아요. 그림자가 두 배인 건물은 높이도 두 배예요.</p>",c:S=>ctl(slide(S,"length","그림자",10,30," m"))+`<p>${S.length} × tan 30° ≈ ${fmt(height(S))} m</p>`,scene:tower},
      {n:"삼각 측량",k:hands,h:"두 곳에서 강 건너를 봐요",legend:"강둑 위 두 관측점 A, B를 둔 예시예요.",b:"<p>두 각을 재면 C의 각은 180°에서 둘을 뺀 값이에요. <b>사인 법칙</b>에 따르면 각 변을 맞은편 각의 사인으로 나눈 값은 같아요.</p>",
       c:S=>ctl(slide(S,"A","A에서 잰 각",30,78,"°"))+`<p>AC = 60 × sin 45° ÷ sin ${135-S.A}°<br>≈ ${fmt(distance(S))} m</p>`,scene:river},
      {n:"수직 거리",k:hands,h:"강둑에서 곧장 얼마나 멀까요?",legend:"점선은 C에서 강둑으로 내린 수선이에요.",b:"<p>붉은 선 AC는 비스듬해요. AC를 빗변으로 삼으면 점선 길이는 AC에 A의 사인을 곱한 값이에요.</p>",
       c:S=>ctl(slide(S,"A","A에서 잰 각",30,78,"°"))+`<p>AC × sin ${S.A}° ≈ ${fmt(distance(S)*sin(rad(S.A)))} m</p>`,scene:river},
      {n:"두 도시",k:"원리",h:"햇빛으로 지구의 각을 재요",legend:"두 도시를 같은 경도에 둔 예시예요.",b:"<p>에라토스테네스는 한 곳에 해가 머리 바로 위에 올 때 다른 곳에 생긴 그림자를 이용했어요.</p><p>햇빛은 거의 평행해요. 두 곳에서 수직선과 햇빛이 이루는 각이 7.2° 차이 나면 지구 중심에서도 7.2°예요.</p>",scene:earth},
      {n:"한 바퀴",k:hands,h:"도시 사이 거리를 50번 이어요",legend:"각도와 거리는 계산을 위한 예시예요.",b:"<p>360° ÷ 7.2° = 50이에요. 지표를 따라 잰 두 도시 사이 거리가 지구 둘레의 50분의 1인 셈이에요.</p>",
       c:S=>ctl(slide(S,"D","두 도시 사이",760,840," km",10))+`<p>${S.D} × 50 = ${S.D*50} km</p>`,scene:S=>{const sc=earth(S);sc.L.push(tag("dist",0,-200,S.D+" km","sun"));return sc;}}
    ]};
})();

const L5=(()=>{
  const init=()=>({step:0,amp:1,f:2,phase:90,n:3,gap:2,time:0});
  const harmonic=(k,t)=>4/PI*sin(tau*k*t)/k;
  function value(S,t){
    if(S.step<3)return S.amp*sin(tau*S.f*t+rad(S.phase));
    if(S.step===3)return sin(tau*t)+sin(tau*t+rad(S.phase));
    if(S.step===6)return sin(tau*8*t)+sin(tau*(8+S.gap)*t);
    let v=0;
    for(let i=0;i<S.n;i++)v+=harmonic(2*i+1,t);
    return v;
  }
  function wave(S){
    const x=t=>560*t-280,y=v=>68*v, W=[],B=[],L=[];
    const plot=(fn,tone)=>W.push(line(series(720,t=>[x(t),y(fn(t))]),tone));
    for(let i=0;i<=4;i++){
      W.push(line([[x(i/4),-145],[x(i/4),145]],"mute"));
      if(i%2===0)L.push(tag("s"+i,x(i/4),-183,i/4+"초"));
    }
    W.push(line([[-280,0],[280,0]],"solid"));
    if(S.step<3)plot(t=>sin(tau*2*t),"mute");
    if(S.step===3){
      plot(t=>sin(tau*t),"solid");
      plot(t=>sin(tau*t+rad(S.phase)),"sun");
    }
    if(S.step===4||S.step===5){
      W.push(line([[-280,0],[-280,68],[0,68],[0,-68],[280,-68],[280,0]],""));
      if(S.step===4)plot(t=>harmonic(2*S.n-1,t),"sun");
    }
    if(S.step===6)for(const sign of [-1,1])plot(t=>sign*2*Math.abs(cos(PI*S.gap*t)),"sun");
    plot(t=>value(S,t),"acc");
    const t=S.time;
    W.push(line([[x(t),-145],[x(t),145]],""));
    B.push(dot("now",x(t),y(value(S,t))));
    return {B,W,L,V:[xy(-310,-210),xy(310,160)]};
  }
  const control=html=>ctl(html+playBtn("scan","천천히 따라가기",16));
  const phase=S=>control(slide(S,"phase","시작 각도",0,360,"°",15));
  return {id:"synthesis",title:"파도를 더하면",sub:"사인파를 직접 조절하고 포개서 원하는 모양을 만들어요.",legend:"옅은 기준선은 1초에 두 번 오르내려요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,phase:S.step<2?0:S.step===3?180:90,n:S.step===4?2:5,time:.125}),
    acts:{scan:(S,dt)=>{if(S.time>=1)S.time=0; S.time=Math.min(1,S.time+dt/8);return S.time<1;}},
    goals:[["진폭과 진동수, 위상",2],["같은 시각의 높이 더하기",3],["푸리에 급수로 네모파 만들기",5],["맥놀이 만들기",6]],
    hud:S=>[["시각",fmt(S.time,3)+"초"],[S.step<3?"높이":"합",fmt(value(S,S.time),3),1],
      S.step<3?["진동수",S.f+" Hz"]:S.step===3?["위상 차",S.phase+"°"]:S.step===6?["맥놀이",S.gap+" Hz"]:["마지막 항",2*S.n-1+" Hz"]],
    steps:[
      {n:"진폭",k:hands,h:"파도의 키부터 정해요",b:"<p>가운데 선에서 꼭대기까지의 높이가 <b>진폭</b>이에요. 사인 값에 진폭을 곱해요. 골짜기도 같은 만큼 깊어져요.</p>",c:S=>control(slide(S,"amp","진폭",.5,2,"",.1)),scene:wave},
      {n:"진동수",k:hands,h:"1초에 몇 번 출렁일까요?",b:"<p>한 번 출렁이면 한 주기예요. 1초 동안 반복한 횟수가 <b>진동수</b>예요. 4 Hz라면 한 번에 ¼초가 걸려요.</p>",c:S=>control(slide(S,"f","진동수",1,5," Hz"))+`<p>한 주기는 약 ${fmt(1/S.f,3)}초예요.</p>`,scene:wave},
      {n:"위상",k:hands,h:"출발하는 자리를 바꿔요",b:"<p>한 주기에서 어디쯤 왔는지 각으로 나타낸 게 <b>위상</b>이에요. 시작 각도를 90°로 두면 꼭대기에서 출발해요.</p>",c:phase,scene:wave},
      {n:"포개기",k:hands,h:"같은 시각의 높이를 더해요",legend:"붉은 선이 두 파도를 더한 결과예요.",b:"<p>두 파도의 위상이 180° 차이 나면 마루와 골이 만나 사라져요. 0°로 맞추면 높이가 두 배가 돼요.</p>",
       c:S=>phase(S)+`<p>${fmt(sin(tau*S.time))} + (${fmt(sin(tau*S.time+rad(S.phase)))}) ≈ ${fmt(value(S,S.time))}</p>`,scene:wave},
      {n:"홀수 배",k:hands,h:"작고 빠른 파도를 보태요",legend:"노란 선은 마지막에 더한 항, 점선은 목표예요.",b:"<p>높이가 ±1인 네모파를 만들어 봐요. 첫 파도의 진폭은 4/π예요. 진동수가 3배, 5배인 파도는 진폭을 ⅓, ⅕로 줄여 더해요.</p>",
       c:S=>ctl(picks("어디까지 더할까요?","last",["1배","3배","5배"],S.n-1))+`<p>마지막 파도의 진폭은 ${fmt(4/PI/(2*S.n-1),3)}이에요.</p>`,scene:wave},
      {n:"네모파",k:hands,h:"더 많이 더하면 모서리가 서요",legend:"점선이 목표, 붉은 선이 실제 합이에요.",b:"<p>반복되는 파형을 평균값과 기본 진동수의 정수배인 사인파·코사인파의 합으로 나타낸 식이 <b>푸리에 급수</b>예요. 홀수 배를 계속 더하면 평평한 곳은 매끈해져도 모서리 옆은 조금 튀어요.</p>",
       c:S=>control(slide(S,"n","더한 파도",1,25,"개")),scene:wave},
      {n:"맥놀이",k:hands,h:"비슷한 두 파도로 리듬을 만들어요",legend:"노란 선은 합이 커졌다 작아지는 폭을 보여 줘요.",b:"<p>진동수가 조금 다르면 두 파도가 맞았다 어긋나기를 반복해요. 이렇게 세기가 오르내리는 <b>맥놀이</b>는 1초에 두 진동수의 차이만큼 생겨요.</p>",
       c:S=>control(slide(S,"gap","진동수 차이",1,4," Hz"))+`<p>8 Hz와 ${8+S.gap} Hz를 더했어요.</p>`,scene:wave}
    ],changed:(S,k)=>{if(k==="last")S.n=S.last+1;}};
})();

startApp("geom",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
