/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 길이는 km, 시간은 초. 지구 반지름은 적도 값을 반올림했어요.
const RE=6378, MU=398600.44, LIGHT=299792.458, TAU=2*Math.PI;
const speed=r=>Math.sqrt(MU/r), period=r=>TAU*r/speed(r);
const polar=(r,a,z=90)=>[r*Math.cos(a),r*Math.sin(a),z];
const pathOf=(fn,n=96)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const ring=(r,x=0,y=0,z=90,tone="mute")=>({tone,p:pathOf(t=>[x+r*Math.cos(TAU*t),y+r*Math.sin(TAU*t),z])});
const disc=(id,x,y,z,r,h,tone,rot=0)=>({id,x:x-r,y:y-r,z,w:r*2,d:r*2,h,tone,rot,...CYL});
const frame=r=>[[-r,r,90],[r,-r,90],[-r,-r,90],[r,r,90]];
function planet(r,a=0){
  // 화면에서 북쪽이 위로 보이는 대륙 윤곽을 궤도 평면에 놓아요.
  const coast=[
    [[-.87,-.28],[-.7,-.56],[-.43,-.67],[-.18,-.52],[-.36,-.3],[-.51,-.21],[-.46,-.07],[-.33,.05],[-.55,-.02],[-.68,-.25]],
    [[-.37,.04],[-.17,.09],[-.06,.24],[-.2,.43],[-.31,.76],[-.38,.48],[-.49,.21]],
    [[-.08,-.15],[.15,-.22],[.28,-.09],[.43,-.05],[.31,.13],[.28,.35],[.13,.55],[.06,.22],[-.1,.17],[-.17,.01]],
    [[-.11,-.29],[.06,-.56],[.22,-.5],[.41,-.67],[.75,-.48],[.87,-.29],[.69,-.26],[.63,.03],[.5,-.13],[.39,.01],[.29,-.22],[.09,-.29]],
    [[.52,.32],[.71,.23],[.8,.42],[.66,.54],[.49,.46]]
  ];
  const t=a+Math.PI/4;
  return [disc("earth",0,0,82,r,6,"acc",a),...coast.map((p,i)=>prism("land"+i,
    p.map(([x,y])=>[r*(x*Math.sin(t)+y*Math.cos(t)),r*(-x*Math.cos(t)+y*Math.sin(t))]),
    {axis:"z",z:88,t:2,tone:"thin"}))];
}
// 북극에서 내려다본 지구. 가장자리가 적도이고, 동쪽은 화면에서 시계 반대 방향이에요.
const NORTH=[
  [-168,66,-156,71,-125,70,-95,72,-82,68,-95,60,-82,52,-78,60,-65,60,-56,52,-66,44,-76,35,-81,27,-90,30,-97,26,-95,18,-87,20,-83,10,-78,8,-86,11,-96,15,-106,22,-114,31,-122,37,-124,47,-134,58,-152,59,-164,55],
  [-45,60,-22,70,-18,80,-35,83,-60,81,-68,77,-53,69],
  [-6,36,10,37,20,31,33,31,43,12,51,11,42,1,31,1,20,1,10,1,8,4,-8,4,-17,14,-16,22],
  [-9,37,-9,43,-1,44,-4,48,5,52,9,57,20,55,24,60,18,63,8,58,6,62,16,69,28,71,42,67,60,69,72,73,100,78,140,73,170,70,-172,66,178,62,162,58,157,51,155,60,140,58,135,45,129,40,127,35,122,40,122,31,115,22,108,20,109,12,103,10,104,2,100,7,98,16,92,21,80,13,77,8,72,20,60,25,50,30,56,25,59,22,52,16,43,13,35,29,35,36,23,37,16,38,8,44,3,42,-2,37],
  [-77,8,-72,12,-60,8,-50,1,-60,1,-70,1,-79,1]
];
function northPlanet(r,turn=0){
  return [disc("earth",0,0,76,r,12,"acc",-turn),...NORTH.map((c,i)=>prism("land"+i,
    Array.from({length:c.length/2},(_,k)=>polar(r*.97*(90-c[2*k+1])/90,-turn-c[2*k]*TAU/360).slice(0,2)),
    {axis:"z",z:88,t:2,tone:"thin"}))];
}
function craft(x,y,z,k=1,lit=true){
  const B=[{id:"bus",x:x-13*k,y:y-12*k,z,w:26*k,d:24*k,h:22*k,tone:lit?"sun":"dark"},
    disc("cap",x,y,z+22*k,8*k,5*k,"")];
  for(const sign of [-1,1]) for(let i=0;i<3;i++)
    B.push({id:"cell"+sign+"_"+i,x:x+(sign*(19+12*i)-5.5)*k,y:y-15*k,z:z+9*k,w:11*k,d:30*k,h:4*k,tone:lit?"acc thin":"dark thin"});
  return B;
}
const tryStep="직접 해보기";

/* 1. 뉴턴의 대포 */
const L1=(()=>{
  const r0=RE+1000, vc=speed(r0);
  // 속도 베를레 적분. 지표면을 통과하는 마지막 구간은 교점까지 줄여요.
  function flight(v){
    let x=0,y=-r0,u=v,w=0,g=MU/r0**3;
    const a=1/(2/r0-v*v/MU), T=period(a), dt=T/1440, points=[[x,y]];
    for(let i=1;i<=1440;i++){
      u-=g*x*dt/2; w-=g*y*dt/2;
      const X=x+u*dt,Y=y+w*dt,r=Math.hypot(X,Y);
      if(r<=RE){
        const f=(Math.hypot(x,y)-RE)/(Math.hypot(x,y)-r);
        points.push([x+u*dt*f,y+w*dt*f]);
        return {points,time:(i-1+f)*dt,hit:true};
      }
      x=X; y=Y; g=MU/r**3;
      u-=g*x*dt/2; w-=g*y*dt/2;
      points.push([x,y]);
    }
    return {points,time:T,hit:false};
  }
  const reset=S=>{ S.f=flight(S.v); S.t=0; };
  const pos=S=>S.f.points[Math.round(S.t*(S.f.points.length-1))];
  function scene(S){
    const k=132/RE, y=-r0*k, map=([x,y])=>[x*k,y*k,92], [X,Y]=map(pos(S));
    const B=[...planet(132),prism("peak",[[-70,-108],[-49,y-9],[-15,y-9],[10,-123]],{axis:"z",z:79,t:5,tone:"dark"}),
      {...CYL,axis:"x",id:"gun",x:-62,y:y-8,z:84,w:44,d:16,h:16,tone:"dark"},
      {...CYL,axis:"x",id:"rim",x:-18,y:y-11,z:81,w:7,d:22,h:22,tone:"dark"},
      {...WHEEL,id:"axle",x:-58,y:y+8,z:79,w:26,d:6,h:26,tone:"sun"},
      {...WHEEL,id:"hub",x:-50,y:y+14,z:87,w:10,d:3,h:10,tone:"dark"},
      {...WHEEL,id:"shot",x:X-10,y:Y-2,z:82,w:20,d:4,h:20,tone:"sun"}];
    const W=[{p:S.f.points.filter((p,i,a)=>i%6===0||i===a.length-1).map(map),tone:"sun"}];
    if(S.step<2) W.push({p:[[0,y,92],[150,y,92]]});
    if(S.step===2||S.step===3) W.push({p:[[X*.89,Y*.89,92],[X*.52,Y*.52,92]],tone:"solid",arrow:1,over:1});
    if(S.step===4) W.push(ring(r0*k));
    return {B,W,V:frame(S.step===4?262:185)};
  }
  const play=S=>playBtn("fly",S.t===1?"다시 발사":"발사",16);
  return {id:"cannon",title:"떨어지면서 도는 법",sub:"뉴턴의 대포에서 쏜 공이 위성이 되는 순간을 찾아요.",
    legend:"지구를 단면으로 그렸어요. 고도 1,000 km에서 공기와 자전을 뺀 계산이에요.",
    init:()=>({step:0}),enter:S=>{ S.mode=1; S.v=[3,6,vc,vc,7.8][S.step]; reset(S); },changed:S=>{ if(S.step===4) S.v=[vc,7.8,8.2][S.mode]; reset(S); },
    acts:{fly:(S,dt)=>{ if(S.t===1) S.t=0; S.t=Math.min(1,S.t+dt/(S.f.hit?3:7)); return S.t<1; }},
    goals:[["지표면이 휘어지는 효과",1],["중력과 원운동",2],["첫 번째 우주 속도",3]],
    hud:S=>[["발사 속력",S.v.toFixed(2)+" km/s"],["경과",Math.round(S.t*S.f.time)+"초"],["경로",S.f.hit?"지표 도달":Math.abs(S.v-vc)<1e-6?"원":"타원",1]],
    steps:[
      {n:"대포",k:"개념",h:"옆으로 쏘면 어디에 닿을까요?",
       b:"<p>뉴턴처럼 아주 높은 산에 대포를 놓아 봐요. 중력이 없다면 공은 점선을 따라가요. 지구가 공을 끌어당기면 노란 길을 따라 땅에 닿아요.</p>",c:S=>ctl(play(S)),scene},
      {n:"더 멀리",k:tryStep,h:"빠를수록 땅도 멀어져요",
       b:"<p>같은 시간에 더 멀리 날아가면 둥근 지표면도 그만큼 더 아래로 휘어져요. 속력을 올리며 공이 닿는 곳을 보세요.</p>",
       c:S=>ctl(range("발사 속력","v",S.v,2,7,.1,S.v.toFixed(1)+" km/s","2","7")+play(S)),scene},
      {n:"한 바퀴",k:tryStep,h:"계속 떨어지는데 땅을 놓쳐요",
       b:"<p>화살표는 중력이 당기는 쪽이에요. 공이 떨어지는 만큼 지표면도 휘어져서 <b>높이가 그대로</b>예요. 이렇게 지구를 도는 공이 위성이에요.</p>",
       c:S=>ctl(play(S))+"<p>현재 높이 <b>"+Math.round(Math.hypot(...pos(S))-RE)+" km</b></p>",scene},
      {n:"우주 속도",k:"계산",h:"땅 가까이에서는 초속 7.9 km예요",
       b:"<p>원으로 돌 때 속력은 지구의 중력 계수 398600을 중심까지 거리(km)로 나눈 뒤 제곱근을 구해요.</p><p>지표 바로 위에서는 √(398600 ÷ 6378) ≈ <b>7.91 km/s</b>예요. 이게 첫 번째 우주 속도예요.</p>",
       c:S=>"<p>대포는 더 높아서 "+S.v.toFixed(2)+" km/s면 돼요.</p>",scene},
      {n:"타원",k:tryStep,h:"조금 더 빠르면 원이 늘어나요",
       b:"<p>가는 원은 같은 높이로 도는 길이에요. 원을 돌 때보다 빠르게 쏘면 반대편에서 얼마나 높아질까요?</p>",
       c:S=>ctl(picks("속력 (km/s)","mode",[vc.toFixed(2),"7.8","8.2"],S.mode)+play(S))+"<p>최고 높이 <b>"+Math.round(Math.max(...S.f.points.map(p=>Math.hypot(...p)))-RE)+" km</b></p>",scene}
    ]};
})();

/* 2. 원궤도와 호만 전이 */
const L2=(()=>{
  const low=RE+400, geo=RE+35786;
  function transfer(r){
    const a=(low+r)/2, v=x=>Math.sqrt(MU*(2/x-1/a));
    return {first:v(low)-speed(low),last:speed(r)-v(r),hours:period(a)/7200};
  }
  const radius=S=>RE+S.h;
  function scene(S){
    const r=radius(S), move=S.step>=3, a=S.t*TAU/period(r), b=S.t*TAU/period(geo);
    const earth=S.step===0?137:65, start=earth+52, target=start+120*Math.sqrt((r-low)/(geo-low));
    const B=northPlanet(earth,b), W=[ring(target,0,0,90,"acc")];
    let [x,y]=polar(target,-a-Math.PI/4);
    if(move){
      W.push(ring(start));
      const point=t=>{
        const u=(start-target+(start+target)*Math.cos(t*Math.PI))/2;
        const v=Math.sqrt(start*target)*Math.sin(t*Math.PI);
        return [(u-v)*Math.SQRT1_2,(-u-v)*Math.SQRT1_2,90];
      };
      W.push({p:pathOf(point),tone:"sun"});
      [x,y]=point(S.step===3?0:S.phase/2);
      if(S.step===3||S.phase===2){
        const sign=S.step===3?-1:1;
        W.push({p:[[x+sign*19,y+sign*19,90],[x+sign*78,y+sign*78,90]],tone:"solid",arrow:1});
      }
    }else{
      const town=polar(earth*.84,-b-Math.PI/4);
      B.push(disc("town",...town,8,7,"sun"));
      W.push({p:[town,polar(target+35,-b-Math.PI/4)]});
    }
    B.push(...craft(x,y,90,.68));
    return {B,W,V:frame(S.step===0?202:245)};
  }
  const menu=S=>ctl(picks("목표 높이","dest",["2천 km","2만 km","정지궤도"],S.dest));
  const run=()=>ctl(playBtn("orbit","돌려 보기",16));
  return {id:"altitude",title:"궤도의 높이",sub:"높이를 바꿔 한 바퀴 걸리는 시간과 궤도를 옮기는 비용을 구해요.",
    legend:"북극 위에서 내려다본 적도 궤도예요. 위성과 낮은 궤도의 간격을 키워 그렸어요.",
    init:()=>({step:0}),enter:S=>{ Object.assign(S,{t:0,h:[400,10000,35786,35786,35786][S.step],dest:2,phase:1}); },
    changed:(S,key)=>{ if(key==="dest") S.h=[2000,20000,35786][S.dest]; },
    acts:{orbit:(S,dt)=>{ S.t+=dt*(S.step===2?9000:700); }},
    goals:[["높이와 속력·주기의 관계",1],["정지궤도의 조건",2],["호만 전이의 두 번의 가속",4]],
    hud:S=>{ const r=radius(S), d=transfer(r);
      if(S.step===4){
        const a=(low+r)/2, at=[low,a,r][S.phase];
        const v=Math.sqrt(MU*(2/at-1/a));
        return [["타원 위 속력",v.toFixed(2)+" km/s",1],["도착 때 더할 속력",d.last.toFixed(2)+" km/s"]];
      }
      return S.step<3?[["높이",S.h+" km"],["속력",speed(r).toFixed(2)+" km/s",1],["주기",(period(r)/60).toFixed(1)+"분",1]]:
      [["첫 가속",d.first.toFixed(2)+" km/s"],["끝 가속",d.last.toFixed(2)+" km/s"],["이동",d.hours.toFixed(2)+"시간",1]]; },
    steps:[
      {n:"저궤도",k:tryStep,h:"약 93분이면 지구를 한 바퀴 돌아요",
       b:"<p>높이 400 km인 <b>저궤도</b>에서 출발해요. 점선은 지상의 노란 점에서 머리 위로 뻗은 선이에요. 위성이 금세 앞서가요.</p>",
       c:S=>run()+"<p>지난 시간 "+(S.t/60).toFixed(1)+"분</p>",scene},
      {n:"주기",k:tryStep,h:"높이 올라가면 더 오래 걸려요",
       b:"<p>높을수록 원이 커지고 속력도 줄어요. 원의 둘레를 속력으로 나누면 한 바퀴 도는 시간인 <b>주기</b>가 나와요.</p>",
       c:S=>ctl(range("높이","h",S.h,400,40000,100,S.h+" km","400","40,000"))+"<p>둘레 "+Math.round(TAU*radius(S))+" km를 달려요.</p>",scene},
      {n:"정지궤도",k:tryStep,h:"위성이 한곳에 멈춰 보여요",
       b:"<p>적도 위에서 지구 자전과 같은 방향으로 약 23시간 56분에 한 바퀴 돌아요. 지상에서 보면 늘 같은 방향에 있어요.</p>",
       c:S=>run()+"<p>지구와 위성이 함께 "+Math.round(S.t*360/period(geo))+"° 돌았어요.</p>",scene},
      {n:"첫 가속",k:tryStep,h:"한 번 밀어 반대편을 높여요",
       b:"<p>400 km 궤도에서 진행 방향으로 가속하면 노란 타원을 따라가요. 타원의 먼 끝이 목표 원에 닿게 맞춰요.</p>",
       c:menu,scene},
      {n:"두 번째 가속",k:tryStep,h:"먼 끝에서 다시 밀어 줘요",
       b:"<p>먼 끝에서는 목표 원을 돌기에 너무 느려요. 한 번 더 가속해 원에 올라타요. 두 번 밀어 옮기는 이 방법이 <b>호만 전이</b>예요.</p>",
       c:S=>ctl(picks("타원 위 위치","phase",["출발","중간","도착"],S.phase))+"<p>두 가속의 합은 <b>"+(transfer(radius(S)).first+transfer(radius(S)).last).toFixed(2)+" km/s</b>예요.</p>",scene}
    ]};
})();

/* 3. 거리로 좌표 구하기 */
const L3=(()=>{
  const stations=[[0,0],[8,0],[4,6]];
  const distances=S=>stations.map(([x,y])=>Math.hypot(x-S.x,y-3));
  // 첫 원의 식에서 나머지 원의 식을 각각 빼면 제곱항이 사라져요.
  function solve([a,b,c]){
    const x=(a*a-b*b+64)/16;
    return [x,(a*a-c*c+52-8*x)/12];
  }
  const xy=([x,y])=>[(x-4-y+2)*21*Math.SQRT1_2,(4-x-y+2)*21*Math.SQRT1_2,65];
  function map(S){
    const n=Math.min(3,S.step+1), d=distances(S), [x,y]=solve(d), B=[],W=[];
    stations.slice(0,n).forEach((p,i)=>{
      const [u,v]=xy(p);
      B.push(disc("tower"+i,u,v,65,17,9,"dark"),
        {...disc("lamp"+i,u,v,74,15,4,""),top:"ABC"[i],ts:20});
      W.push(ring(21*d[i],u,v,65,["acc","solid","sun"][i]));
    });
    if(n>=2) B.push(disc("here",...xy([x,y]),11,12,"sun"));
    if(n===2) B.push(disc("other",...xy([x,-y]),11,12,"sun"));
    if(n===3) stations.forEach(p=>W.push([xy(p),xy([x,y])]));
    return {B,W};
  }
  const spread=S=>[70,30,8][S.layout]*Math.PI/180;
  // 양 옆 거리 잔차가 ±1 m일 때 시선에 투영한 가로 오차를 역산해요.
  const slip=S=>1/Math.sin(spread(S));
  function sky(S){
    const B=[disc("here",0,0,65,12,10,"sun")],W=[];
    const n=S.step===3?3+S.extra:3;
    for(let i=0;i<n;i++){
      const a=S.step===3?[Math.PI,0,-Math.PI/2,Math.PI/2][i]:(i-1)*spread(S)-3*Math.PI/4;
      const [x,y]=polar(S.step===3?176:S.layout===2?270:220,a), z=S.step===3?[172,238,245,185][i]:65;
      B.push(...craft(x,y,z,S.step===4&&S.layout===2?.35:.58).map(b=>({...b,id:b.id+i})));
      W.push({p:[[x,y,z],[0,0,70]],tone:i===3?"sun":"solid"});
    }
    if(S.step===4){
      const x=slip(S)*30*Math.SQRT1_2;
      B.push(disc("estimate",x,-x,65,10,12,"bad"));
      W.push({p:[[0,0,66],[x,-x,66]],tone:"bad"});
    }
    return {B,W,V:frame(220)};
  }
  return {id:"locate",title:"내 위치 찾기",sub:"거리만 알고 방향을 모를 때 원을 겹쳐 내 자리를 찾아요.",
    legend:"평면에 놓인 송신기 세 곳으로 만든 예시예요.",
    init:()=>({step:0}),enter:S=>{ Object.assign(S,{x:4,extra:0,layout:0}); },acts:{},
    goals:[["거리와 원의 관계",0],["세 거리로 좌표 구하기",2],["시계와 위성 배치의 영향",4]],
    hud:S=>S.step===4?[["양끝 사이 각도",Math.round(spread(S)*360/Math.PI)+"°"],["가로 오차",slip(S).toFixed(2)+" m",1]]:
      S.step===3?[["위성",3+S.extra+"개"],["미지수","4개"],["모자란 식",1-S.extra+"개",1]]:
      distances(S).slice(0,S.step+1).map((v,i)=>[["A까지","B까지","C까지"][i],v.toFixed(2)+" km",i===S.step]),
    steps:[
      {n:"한 거리",k:"개념",h:"5 km 떨어진 곳은 어디일까요?",
       b:"<p>평평한 지도 위에서 송신기 A를 원점에 놓아요. A에서 5 km 떨어졌다는 단서 하나로는 <b>원 둘레 어디든</b> 내 자리가 될 수 있어요.</p>",scene:map},
      {n:"두 거리",k:"원리",h:"두 원은 두 곳에서 만나요",
       b:"<p>A에서 가로로 8 km 떨어진 B에서도 거리가 5 km예요. 두 노란 점 모두 가로로 4 km, 세로로는 위나 아래로 3 km 떨어져 있어요.</p><p>4² + 3² = 5²이라 두 거리 모두 맞아요.</p>",scene:map},
      {n:"세 거리",k:tryStep,h:"세 번째 원이 한 점을 골라요",
       b:"<p>C는 (4, 6)에 있어요. 세 원의 식을 서로 빼면 제곱항이 사라져 가로와 세로 좌표를 구할 수 있어요.</p>",
       c:S=>ctl(range("가로로 이동","x",S.x,2,6,.5,S.x+" km","2","6"))+"<p>세 거리로 푼 위치 <b>("+solve(distances(S)).map(v=>v.toFixed(1)).join(", ")+") km</b></p>",scene:map},
      {n:"네 번째",k:tryStep,h:"내 시계도 함께 맞춰야 해요",
       legend:"네 위성의 방향과 높이는 예시예요.",
       b:"<p>GPS는 공간 좌표 세 개와 수신기 시계가 어긋난 시간까지 구해요. 위성 하나에 거리 식이 하나라서 보통 <b>네 개 이상</b> 필요해요.</p>",
       c:S=>ctl(picks("받는 신호","extra",["세 개","네 개"],S.extra)),scene:sky},
      {n:"배치",k:tryStep,h:"위성이 몰리면 오차가 커져요",
       legend:"평면에서 작은 오차를 근사했어요. 옆으로 밀린 거리는 확대했어요.",
       b:"<p>양옆 신호의 거리 오차를 각각 +1 m와 −1 m로 고정해요. 위성이 한쪽에 몰리면 옆으로 많이 움직여도 거리가 별로 안 바뀌어요.</p>",
       c:S=>ctl(picks("위성 간격","layout",["넓게","보통","좁게"],S.layout))+"<p>노란 점이 실제 위치, 빨간 점이 계산한 위치예요.</p>",scene:sky}
    ]};
})();

/* 4. 시각과 거리 오차 */
const L4=(()=>{
  const drift=S=>[45.7,-7.2,45.7-7.2][S.effect];
  const error=S=>S.step===2?drift(S):S.us;
  function clockScene(S){
    const a=error(S)*TAU/(S.step===2?120:6);
    const B=[...craft(-135,-52,145,1.35),
      {...WHEEL,id:"clock",x:24,y:-22,z:50,w:172,d:22,h:172,tone:"dark"},
      {...WHEEL,id:"dial",x:32,y:0,z:58,w:156,d:4,h:156,tone:""}];
    for(let i=0;i<12;i++){
      const t=i*TAU/12;
      B.push(rod("tick"+i,[110+64*Math.sin(t),136+64*Math.cos(t)],[110+73*Math.sin(t),136+73*Math.cos(t)],{y:4,t:3,width:4,tone:"dark thin"}));
    }
    B.push(rod("zero",[110,136],[110,197],{width:5,y:7,t:3,tone:"dark"}),
      rod("hand",[110,136],[110+60*Math.sin(a),136+60*Math.cos(a)],{width:8,y:10,t:4,tone:"acc"}),
      {...WHEEL,id:"pin",x:102,y:14,z:128,w:16,d:5,h:16,tone:"sun"});
    return {B,W:[[[ -120,-52,142],[24,-10,136]]],L:[above(B[0],S.step===2?"GPS 위성":"송신 시각",{dy:-60})]};
  }
  const extra=S=>S.ns*LIGHT/1e6;
  function ground(S){
    const B=craft(-115,-90,245,1.1),W=[];
    for(let i=0;i<(S.step===4?2:1);i++){
      const x=i?-25:140,y=i?165:85;
      B.push(disc("foot"+i,x,y,0,33,10,"dark"),disc("post"+i,x,y,10,6,40,""),
        disc("head"+i,x,y,50,21,9,i?"acc":"sun"));
      W.push({p:[[-115,-90,245],[x,y,59]],tone:"sun",over:1});
    }
    for(let i=0;i<3;i++) B.push(disc("air"+i,0,0,100+i*19,130+S.ns,4,"ghost thin"));
    if(S.step===4&&S.fix) W.push({p:[[0,153,36],[110,100,36]],tone:"acc",arrow:1});
    return {B,W,L:S.step===4?[{id:"base",x:-25,y:165,z:0,dy:46,text:"기준국"},{id:"user",x:140,y:85,z:0,dy:46,text:"수신기"}]:[]};
  }
  return {id:"timing",title:"시계와 오차",sub:"신호가 걸린 시간을 거리로 바꾸고, 잘못 잰 거리를 고쳐요.",
    legend:"바늘의 시간 차이는 보기 쉽게 키웠어요.",
    init:()=>({step:0}),enter:S=>{ Object.assign(S,{us:S.step?1:0,effect:2,ns:30,fix:0}); },acts:{},
    goals:[["시간을 거리로 바꾸기",1],["위성 시계가 빨라지는 이유",2],["공통 오차를 줄이는 방법",4]],
    hud:S=>S.step===0?[["걸린 시간","0.07초"],["거리",Math.round(.07*LIGHT)+" km",1]]:
      S.step<3?[[S.step===2?"하루 차이":"시계 차이",error(S).toFixed(1)+" μs"],["거리로 환산",Math.round(error(S)*LIGHT/1000)+" m",1]]:
      [["대기 지연",S.ns+" ns"],["남은 거리 오차",(extra(S)*(1-S.fix)+(S.step===4?1:0)).toFixed(2)+" m",1]],
    steps:[
      {n:"전파",k:"계산",h:"신호에 출발 시각이 적혀 있어요",
       b:"<p>도착 시각에서 출발 시각을 빼면 신호가 날아온 시간이 나와요. 두 시계가 딱 맞는다고 해 봐요.</p><p>전파는 진공에서 초속 약 30만 km로 가요. 0.07초면 약 <b>21,000 km</b>를 간 셈이에요.</p>",scene:clockScene},
      {n:"백만분의 일",k:tryStep,h:"1마이크로초가 300 m예요",
       b:"<p>수신기 시계가 앞서면 신호가 더 오래 걸린 것처럼 보여요. 1마이크로초(μs)는 100만분의 1초예요.</p>",
       c:S=>ctl(range("앞선 시간","us",S.us,0,2,.1,S.us.toFixed(1)+" μs","0","2"))+"<p>299.8 m × "+S.us.toFixed(1)+" ≈ <b>"+Math.round(S.us*LIGHT/1000)+" m</b></p>",scene:clockScene},
      {n:"상대성",k:tryStep,h:"위성 시계는 하루에 얼마나 앞설까요?",
       b:"<p>지상보다 중력이 약해 시계가 빨라지고, 빠르게 움직여 느려져요. 두 상대성 효과를 합치면 GPS 시계가 하루 약 38 μs 앞서요.</p>",
       c:S=>ctl(picks("보정 전 효과","effect",["중력","운동","합계"],S.effect))+"<p>GPS는 이 차이를 미리 보정해요.</p>",scene:clockScene},
      {n:"대기",k:tryStep,h:"대기를 지나면 조금 늦어져요",legend:"대기층과 지연 시간은 설명을 위한 예시예요.",
       b:"<p>전리층의 전자와 대류권의 수증기 등으로 신호가 늦게 도착해요. 10억분의 1초인 나노초(ns) 단위로 바꿔 보세요.</p>",
       c:S=>ctl(range("늦어진 시간","ns",S.ns,0,60,1,S.ns+" ns","0","60")),scene:ground},
      {n:"기준국",k:tryStep,h:"위치를 아는 곳에서 먼저 재요",legend:"공통 지연 30 ns와 수신기 쪽 오차 1 m를 가정했어요.",
       b:"<p>기준국은 자기 위치를 알아서 잰 거리가 얼마나 긴지 알아낼 수 있어요. 가까운 수신기도 같은 위성에서 잰 거리에서 그만큼 빼요.</p>",
       c:S=>ctl(picks("공통 오차 8.99 m","fix",["그대로","빼기"],S.fix)),scene:ground}
    ]};
})();

/* 5. 전파와 전력 */
const L5=(()=>{
  const power=S=>100*S.d**2/S.factor**2;
  const delay=S=>4000*S.h/LIGHT;
  function relay(S){
    const z=S.h===600?155:305, B=craft(0,0,z,1.25),W=[],L=[];
    for(const side of [-1,1]){
      const x=60+side*100,y=60-side*100;
      B.push(disc("stand"+side,x,y,0,34,9,"dark"),disc("pole"+side,x,y,9,7,36,""),
        disc("receiver"+side,x,y,45,23,10,side<0?"acc":"sun"));
      L.push({id:"station"+side,x,y,z:0,dy:48,text:side<0?"지상국 A":"지상국 B"});
      for(const dir of [-1,1]){
        const u=dir*13, ground=[x+u,y-u,55], sat=[side*36+u,0,z+14];
        const [from,to]=dir===side?[ground,sat]:[sat,ground];
        const at=t=>from.map((v,i)=>v+(to[i]-v)*t);
        W.push({p:[from,at(.56)],tone:dir<0?"acc":"sun",arrow:1},
          {p:[at(.56),to],tone:dir<0?"acc":"sun"});
      }
    }
    return {B,W,L,V:[[0,0,358]]};
  }
  function link(S){
    const z=160+S.factor*40, zoom=S.step===2;
    const B=craft(0,0,z,1.25),W=[], r=(zoom?52:22)*S.d;
    B.push(disc("stand",0,0,0,32,9,"dark"),disc("pole",0,0,9,7,33,""));
    const f=zoom?.8*r:r/2;
    const curve=pathOf(t=>{ const x=r*(2*t-1); return [x,42+x*x/(4*f)]; },24);
    B.push(prism("dish",[...curve,...curve.slice().reverse().map(([x,y])=>[x,y-7])],{y:-7,t:14,tone:"sun"}),
      rod("feed",[0,42],[0,42+f],{y:7,t:5,width:4,tone:"dark"}),
      disc("focus",0,10,42+f,6,7,"acc"));
    if(!zoom){
      for(let j=1;j<=4;j++) W.push(ring(30*S.factor*j/4,0,0,z-(z-42)*j/4,j===4?"acc":"mute"));
      for(let j=-1;j<=1;j++) W.push({p:[[0,0,z],[j*30*S.factor,0,42]],tone:"mute"});
    }else{
      for(const u of [-.9,-.45,.45,.9]){
        const x=r*u, hit=[x,7,42+x*x/(4*f)];
        W.push({p:[[x,7,218],[x,7,170]],tone:"sun",arrow:1},
          {p:[[x,7,170],hit,[0,10,42+f]],tone:"sun",over:1});
      }
    }
    return {B,W,V:[[-145,145,0],[145,-145,0],[0,0,390]]};
  }
  const angle=S=>S.deg*TAU/360;
  const shadow=S=>Math.cos(angle(S))>0&&Math.abs(180*Math.sin(angle(S)))<90;
  function solar(S){
    const [x,y]=polar(180,-angle(S)), B=[...northPlanet(90),...craft(x,y,96,.82,!shadow(S))];
    const W=[ring(180)];
    for(const v of [-90,0,90]) W.push({p:[[-245,v,90],[-105,v,90]],tone:"sun",arrow:1});
    for(const v of [-90,90]) W.push([[0,v,90],[240,v,90]]);
    return {B,W,V:frame(232)};
  }
  return {id:"radio",title:"위성과 이야기하기",sub:"전파가 퍼지는 길을 따라가며 신호 세기와 응답 시간을 비교해요.",
    legend:"같은 송신 조건에서 1,000 km의 수신 전력을 100으로 둔 예시예요.",
    init:()=>({step:0}),enter:S=>{ Object.assign(S,{factor:[1,2,3,1,1][S.step],d:1,alt:0,h:600,deg:180}); },
    changed:(S,key)=>{ if(key==="alt") S.h=S.alt?35786:600; },
    acts:{sunlight:(S,dt)=>{ S.deg=(S.deg+dt*42)%360; }},
    goals:[["거리와 수신 전력의 관계",1],["안테나가 전파를 모으는 법",2],["왕복 시간과 전력 공급",4]],
    hud:S=>S.step<3?[["거리",S.factor*1000+" km"],["수신 전력",power(S).toFixed(2),1]]:
      S.step===3?[["총 경로",S.h*4+" km"],["왕복",delay(S).toFixed(1)+" ms",1]]:
      [["궤도 각도",Math.floor(S.deg)+"°"],["발전",shadow(S)?"0 W":"200 W",1],["전원",shadow(S)?"배터리":"태양전지"]],
    steps:[
      {n:"퍼짐",k:"개념",h:"같은 전파가 더 넓게 퍼져요",
       b:"<p>위성에서 보낸 전파가 아래로 퍼져요. 고리가 넓어질수록 같은 넓이의 안테나로 받을 수 있는 전력은 줄어요.</p>",scene:link},
      {n:"거리",k:tryStep,h:"두 배 멀면 4분의 1만 받아요",
       b:"<p>거리가 두 배면 전파가 닿는 폭도 두 배예요. 면적은 네 배가 되니 받는 전력은 <b>거리 비율의 제곱</b>으로 나눠요.</p>",
       c:S=>ctl(range("거리 비율","factor",S.factor,1,5,.5,S.factor+"배","1","5"))+"<p>100 ÷ "+S.factor+"² ≈ "+power(S).toFixed(2)+"</p>",scene:link},
      {n:"안테나",k:tryStep,h:"넓은 접시로 한곳에 모아요",
       b:"<p>접시가 평행하게 들어오는 전파를 한 점에 모아요. 효율이 같으면 지름이 두 배일 때 받는 면적도 전력도 네 배예요.</p>",
       c:S=>ctl(range("접시 지름","d",S.d,1,3,.5,S.d+" m","1","3"))+"<p>받는 전력은 1 m 접시의 "+S.d**2+"배예요.</p>",scene:link},
      {n:"왕복",k:tryStep,h:"답이 오기까지 네 구간을 가요",legend:"각 구간을 위성 높이로 잡고 처리 시간을 뺀 최솟값이에요.",
       b:"<p>지상에서 위성을 거쳐 다른 지상국까지 두 구간, 답이 올 때도 두 구간이에요. 총 거리를 빛의 속력으로 나눠요.</p>",
       c:S=>ctl(picks("중계 위성","alt",["저궤도","정지궤도"],S.alt))+"<p>1 ms는 1,000분의 1초예요.</p>",scene:relay},
      {n:"그늘",k:tryStep,h:"그늘에서도 통신을 이어 가요",legend:"평행한 햇빛과 최대 출력 200 W를 가정한 예시예요.",
       b:"<p>햇빛이 들면 태양전지로 전기를 만들고 남는 전기를 저장해요. 지구가 햇빛을 가리는 점선 사이에서는 배터리를 써요.</p>",
       c:S=>ctl(playBtn("sunlight","궤도 따라 돌기",16)),scene:solar}
    ]};
})();

startApp("sat",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
