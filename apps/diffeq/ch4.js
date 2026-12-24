"use strict";
const [EQUIL,PHASELINE,PREDPREY,COMPETE,PHASEPLANE,CHAOSODE]=(()=>{
  const blue="#2163c4", red="#c74725", ink="#173354", green="#087765";
  // 좌표가 뒤틀리지 않도록 계기판을 정면에 두고 받침대만 등각으로 그려요.
  SIZE.diffeq4Scope=[92,92,176];
  ART.diffeq4Scope=(w,d,h,o)=>cube(0,0,0,w,d,12,MAT.steel)+cube(34,34,12,24,24,60,MAT.steel)+
    `<g transform="translate(-286 -308)">
    <rect width="576" height="324" rx="20" fill="#102540"/>
    <rect width="572" height="316" rx="18" fill="#36567b"/>
    <rect x="9" y="9" width="554" height="296" rx="12" fill="#f9fcff"/>
    ${o.screen}</g>`;
  const label=(x,y,t,c=ink,s=16)=>`<text x="${x}" y="${y}" style="fill:${c};font-size:${s}px">${t}</text>`;
  const dot=(x,y,c=blue,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" style="stroke:white;stroke-width:1.6"/>`;
  const path=(a,c=blue,w=3)=>`<polyline points="${pts(a)}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linejoin:round;stroke-linecap:round"/>`;
  const arrow=(x,y,u,v,c=blue,l=30)=>{
    const m=Math.hypot(u,v);
    if(m<1e-9)return dot(x,y,green);
    const a=u/m,b=v/m,X=x+a*l/2,Y=y+b*l/2;
    return path([[x-a*l/2,y-b*l/2],[X,Y],[X-8*a+b*5,Y-8*b-a*5],[X,Y],[X-8*a-b*5,Y-8*b+a*5]],c,2.7);
  };
  const scope=(title,s)=>({B:[part("diffeq4Scope","scope",0,0,{screen:label(286,32,title,ink,19)+s})],V:[[-340,0,145],[340,0,485],[0,0,335],[0,0,-68]]});
  const fmt=(v,n=2)=>String(+v.toFixed(n)), list=(n,f)=>seq(n,f).join("");
  const sample=(a,b,f,n=120)=>seq(n+1,i=>{const x=a+(b-a)*i/n;return [x,f(x)];});
  // 각 그래프는 자기 눈금으로 점, 화살표, 궤적을 함께 변환해요.
  function plot([a,b,c,d],names,series=[],field=null,marks=[],box=[63,64,463,194]){
    const [l,t,w,h]=box,X=x=>l+w*(x-a)/(b-a),Y=y=>t+h*(d-y)/(d-c),xy=([x,y])=>[X(x),Y(y)];
    let s=list(5,i=>path([[l+w*i/4,t],[l+w*i/4,t+h]],"#dbe6f0",1.5)+path([[l,t+h*i/4],[l+w,t+h*i/4]],"#dbe6f0",1.5));
    const ax=X(Math.max(a,Math.min(b,0))),ay=Y(Math.max(c,Math.min(d,0)));
    s+=path([[l,ay],[l+w,ay]],"#7891af",2)+path([[ax,t],[ax,t+h]],"#7891af",2);
    s+=label(l-23,t,d)+label(l-23,t+h-6,c)+label(l,t+h+24,a)+label(l+w,t+h+24,b)+label(l+w/2,t+h+23,names);
    if(field)s+=list(9,i=>list(5,j=>{
      const x=a+(i+.5)*(b-a)/9,y=c+(j+.5)*(d-c)/5,[u,v]=field(x,y);
      return arrow(X(x),Y(y),u*w/(b-a),-v*h/(d-c),"#7196ae",Math.min(24,w/12));
    }));
    let tips="";
    series.forEach((arr,i)=>{if(arr.length){const col=[blue,red,green][i];s+=path(arr.map(xy),col,arr.length>1500?(i?1.2:1.9):(i?2.6:3.5));tips+=dot(...xy(arr.at(-1)),col,7);}});
    return s+tips+marks.map(([x,y,col])=>dot(X(x),Y(y),col||green,7)).join("");
  }
  function phase(f,roots,a,b,focus,title){
    const X=x=>60+452*(x-a)/(b-a),M=Math.max(...sample(a,b,f).map(q=>Math.abs(q[1]))),Y=y=>131-69*y/M;
    const edges=[a,...roots,b];
    let s=path([[60,131],[512,131]],"#9eb3c8",2)+path(sample(a,b,f).map(([x,y])=>[X(x),Y(y)]))+label(36,131,0)+label(36,66,"f");
    s+=path([[60,227],[512,227]],"#aec1d3",2)+label(536,226,"x");
    for(let i=1;i<edges.length;i++){
      const x=(edges[i-1]+edges[i])/2,u=f(x);
      if(edges[i]>edges[i-1])s+=arrow(X(x),227,u,0,u>0?blue:red,Math.min(60,(X(edges[i])-X(edges[i-1]))*.6));
    }
    roots.forEach(x=>s+=dot(X(x),131,green)+dot(X(x),227,green,8)+label(X(x),255,fmt(x)));
    if(focus!=null)s+=path([[X(focus),Y(f(focus))],[X(focus),211]],"#e89026",2)+dot(X(focus),Y(f(focus)),"#ee9321",8);
    return scope(title,s+label(286,284,"파랑 → 증가     ·     빨강 ← 감소"));
  }
  const barsView=(names,values,unit)=>{
    const B=values.map((v,i)=>part("bar","v"+i,(i-(values.length-1)/2)*174,0,{h:4+v*unit,m:i?"sun":"acc",grow:1}));
    return {B,L:B.flatMap((b,i)=>[above(b,fmt(values[i])),under(b,names[i])])};
  };
  function integrate(f,start,h,n,euler=false){
    const out=[start];
    for(let i=0;i<n;i++){
      const p=out[i],add=(k,r)=>p.map((x,j)=>x+h*r*k[j]),a=f(...p);
      if(euler){out.push(add(a,1));continue;}
      const b=f(...add(a,.5)),c=f(...add(b,.5)),d=f(...add(c,1));
      out.push(add(a.map((v,j)=>(v+2*b[j]+2*c[j]+d[j])/6),1));
    }
    return out;
  }
  const choose=(s,t,opts,k="v")=>picks(t,k,opts,s[k]);
  const slide=(s,t,a,b,h=1,k="v")=>range(t,k,s[k],a,b,h,s[k],a,b);
  const play=(s,end)=>slide(s,"시간",0,end,.1,"time")+playBtn("tick","시간 흘리기",95);
  const step=(n,h,b,v,controls,compute,r)=>({n,h,b:"<p>"+b+"</p>",v,k:controls?"직접 해보기":"개념",controls,compute,r});
  function lesson(id,title,sub,key,steps,end=14){
    const state=i=>({v:steps[i]?.v??0,time:0,w:0});
    let last,result;
    const get=s=>{
      const stamp=[s.step,s.v,s.w,s.time].join();
      if(stamp!==last){result=steps[s.step].compute(s.v,s.time,s.w,s);last=stamp;}
      return result;
    };
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...state(0)}),enter:s=>Object.assign(s,state(s.step)),
      acts:{tick:s=>{s.time=s.time>=end?0:+(s.time+.1).toFixed(1);return s.time<end;},walk:s=>{s.v=(s.v+1)%6;}},
      goals:[0,2,4,6].map(i=>[steps[i].n,i]),hud:s=>get(s)[2],
      steps:steps.map(({n,h,b,k,controls,r})=>({n,h,b,k,r,c:s=>(controls?ctl(controls(s)):"")+"<p>"+get(s)[1]+"</p>",scene:s=>get(s)[0]}))};
  }
  const sign=v=>Math.abs(v)<1e-9?"멈춰요":v>0?"늘어요":"줄어요";
  const eq=lesson("equilibrium","평형: 변하지 않는 값","살짝 밀어도 제자리로 돌아올까요?","평형점 로지스틱 안정",[
    step("멈추는 값","들어온 만큼 빠져나가요","물통에 분당 6만큼 들어오고 물의 양 x의 두 배만큼 빠져요. x′=6−2x가 0이 되는 <b>평형</b>을 찾아봐요.",1,s=>slide(s,"물의 양 x",0,6),x=>[
      barsView(["유입","유출"],[6,2*x],15),`6−2×${x}=${6-2*x}. ${x===3?"두 막대가 같아 물의 양이 그대로예요.":"물의 양이 "+sign(6-2*x)}`,[["분당 변화",6-2*x,1]]]),
    step("두 뿌리","곱이 0이 되는 곳을 찾아요","개체 수 x가 자원 한계 K에 가까워지면 성장이 느려져요. x′=x(1−x/K)에서 두 인수를 따로 봐요.",6,s=>slide(s,"수용 한계 K",4,10),k=>[
      phase(x=>x*(1-x/k),[0,k],-2,k+2,null,"로지스틱  ·  x(1−x/K)"),`x가 0이면 첫 인수가, ${k}이면 둘째 인수가 0이에요. 음수 쪽은 식만 연장했어요.`,[["평형","0, "+k]]]),
    step("살짝 밀기","같은 곳으로 모일까요?","물통의 평형 3에서 조금 벗어나 봐요. 시작량을 바꾸고 시간에 따라 차이가 어떻게 변하는지 읽어요.",4,s=>slide(s,"시작량",1,5),x=>[
      scope("세로 물의 양  ·  빨강 평형",plot([0,3,0,6],"시간",[sample(0,3,t=>3+(x-3)*Math.exp(-2*t)),[[0,3],[3,3]]])),
      x===3?"평형에서 시작하면 두 선이 겹쳐요.":"평형과의 차이가 처음의 e⁻²ᵗ배로 줄어요.",[["1분 뒤",fmt(3+(x-3)*Math.exp(-2),3),1]]]),
    step("공의 자리","골짜기와 꼭대기는 달라요","마찰이 있는 길에 공을 놓아요. 한가운데서 살짝 오른쪽으로 옮긴 뒤 손을 놓으면 어느 쪽으로 굴러갈까요?",0,s=>choose(s,"길 모양",["골짜기","산꼭대기"]),v=>{
      const y=x=>v?102+135*x*x:240-135*x*x;
      return [scope("살짝 옮긴 공  ·  처음 굴러갈 방향",path(sample(-1,1,y).map(([x,z])=>[286+212*x,z]),ink,8)+dot(350,y(.3)-19,"#f1a327",17)+arrow(350,y(.3)-55,v?1:-1,.4,blue,56)+label(286,280,v?"불안정":"안정")),
        v?"꼭대기에서 벗어나면 더 멀어져요.":"공이 오가다가 바닥에 멈춰요.",[["가운데",v?"불안정":"안정"]]];}),
    step("두 조건","두 속도가 함께 0이어야 해요","x′=4−x−y, y′=x−y예요. 파란 선은 x′=0, 빨간 선은 y′=0이에요. 초록 점을 교점에 놓아 봐요.",0,s=>choose(s,"후보",["(1, 3)","(2, 2)","(3, 3)"]),v=>{
      const [x,y]=[[1,3],[2,2],[3,3]][v];
      return [scope("세로 y  ·  두 조건이 만나는 곳",plot([0,4,0,4],"x",[[[0,4],[4,0]],[[0,0],[4,4]]],null,[[x,y]])),v===1?"두 식을 더하면 4−2y=0이고 x=y예요.":"한 값만 멈춰서는 점이 움직여요.",[["x′",4-x-y],["y′",x-y,1]]];}),
    step("개수 세기","닿기만 해도 하나로 세요","x′=f(x)에서 f의 그래프와 가로축이 만나는 곳을 세어 봐요. 축을 가로질러야만 할까요?",0,s=>choose(s,"f(x)",["x²+1","x²","x²−1"]),v=>[
      phase(x=>x*x+1-v,[[],[0],[-1,1]][v],-2,2,null,"가로축과 만나는 곳"),["가장 낮은 값도 1이라 만나지 않아요.","0에서 한 번 닿아요. 양쪽 모두 오른쪽을 향해요.","−1과 1에서 축을 가로질러요."][v],[["평형",v+"개"]]]),
    step("남은 양","추가로 들어오지 않으면요?","흡수가 끝난 뒤 몸속에 남은 양 A가 매시간 일정한 비율로 줄어든다고 봐요. A′=−0.5A의 평형은 0이에요.",3,s=>slide(s,"지난 시간",0,10),t=>{
      const f=x=>10*Math.exp(-x/2);
      return [scope("세로 남은 양  ·  처음 10",plot([0,10,0,10],"시간",[sample(0,t,f)])),`10×exp(−0.5t)에서 약 ${fmt(f(t),3)}만큼 남아요. 이 식에서는 유한한 시간에 0이 되지 않아요.`,[["남은 비율",fmt(f(t)*10,1)+"%"]]];},"약의 흡수와 배출은 종류마다 달라요. 여기서는 가상의 양과 속도를 썼어요.")
  ]);
  const lineLesson=lesson("phase-line","위상선: 화살표로 읽는 안정","식의 부호만 알아도 다음 방향이 보여요.","위상선 안정 불안정 임계점 수확",[
    step("방향 찍기","숫자 길에 화살표를 놓아요","길 위에서 x′가 양수면 오른쪽, 음수면 왼쪽으로 가요. 이 방향을 수직선에 모은 그림이 <b>위상선</b>이에요.",1,s=>slide(s,"x′=3−x에서 x",0,6),x=>[
      phase(u=>3-u,[3],0,6,x,"3−x  ·  주황 점의 높이를 읽어요"),`3−${x}=${3-x}. ${x===3?"평형에 멈춰요.":x<3?"오른쪽 화살표를 그려요.":"왼쪽 화살표를 그려요."}`,[["x′",3-x]]]),
    step("모이는 점","양쪽에서 돌아와요","x′=−x에서 0의 왼쪽은 양수, 오른쪽은 음수예요. 양쪽에서 평형으로 돌아오면 <b>점근 안정</b>이라고 해요.",0,null,()=>[
      phase(x=>-x,[0],-3,3,null,"→  0  ←"),"가까이서 출발한 값이 계속 가까이 머물고 끝내 0으로 다가가요.",[["평형 0","안정"]]]),
    step("갈라짐","화살표가 등을 돌리면요?","x′=x에서 원점에 정확히 놓으면 멈춰요. 조금 옮긴 뒤에도 가까이에 머무를지 판정해 봐요.",0,s=>choose(s,"원점은?",["안정","불안정"]),v=>[
      phase(x=>x,[0],-3,3,v?.3:0,"←  0  →"),(v?"맞아요. ":"다시 봐요. ")+"양쪽 모두 0에서 멀어져 불안정해요.",[["한 걸음","바깥으로"]]]),
    step("기울기","속도 그래프가 축을 지날 때","x′=f(x)에서 평형의 기울기 f′를 살펴봐요. 내리막이면 부호가 +에서 −로 바뀌고 오르막이면 반대예요.",0,s=>choose(s,"f(x)",["−2x","2x","−x³"]),v=>[
      phase([x=>-2*x,x=>2*x,x=>-(x**3)][v],[0],-2,2,null,"0에서의 기울기와 방향"),["기울기 −2라서 모여요.","기울기 2라서 갈라져요.","기울기 0만으로는 몰라요. 양쪽 화살표를 보면 모여요."][v],[["f′(0)",[-2,2,0][v]]]]),
    step("생기는 점","곡선을 위로 밀어 봐요","x′=a−x²에서 a를 키우면 그래프가 올라와요. 평형 두 개가 처음 생기는 경계를 찾아봐요.",-1,s=>slide(s,"높이 a",-3,4),a=>{
      const roots=a<0?[]:a===0?[0]:[-Math.sqrt(a),Math.sqrt(a)];
      return [phase(x=>a-x*x,roots,-3,3,null,"a−x²"),a>0?"왼쪽은 불안정하고 오른쪽은 안정해요.":a===0?"0에서 닿아요. 오른쪽에서만 다가와요.":"어디서나 감소해요.",[["평형",roots.length+"개"]]];}),
    step("수확 한계","물고기를 얼마나 잡을까요?","물고기 양 x의 자연 증가율은 x(1−x/8)이에요. 매년 H만큼 잡을 때 양의 평형이 남는 최대 H를 찾아요.",1,s=>slide(s,"수확량 H",0,3,.25),h=>{
      const r=Math.sqrt(Math.max(0,16-8*h));
      return [phase(x=>x*(1-x/8)-h,h>2?[]:h===2?[4]:[4-r,4+r],0,8,4,"자연 증가율 − 수확량"),h>2?"최대 증가율 2보다 많이 잡아 계속 줄어요.":h===2?"4에서 딱 균형을 이뤄요. 조금만 적어져도 줄어요.":"큰 쪽 평형으로 양옆 화살표가 모여요.",[["x=4에서 x′",2-h,1]]];},"물고기가 바닥나면 수확을 멈춰요. 날씨나 먹이 변화는 뺐어요."),
    step("한 줄 판정","두 평형을 각각 판정해요","x′=x²−1의 두 평형을 비교해요. 고른 점 바로 양옆의 화살표를 한 줄로 읽어 봐요.",0,s=>choose(s,"살펴볼 값",["−1","1"]),v=>[
      phase(x=>x*x-1,[-1,1],-2,2,2*v-1,"x²−1"),v?"← 1 → 양쪽에서 밀려나 불안정해요.":"→ −1 ← 양쪽에서 다가와 안정해요.",[["기울기",v?2:-2]]])
  ]);
  // 토끼와 여우의 수는 각각 기준 개체 수에 대한 비율이에요.
  const hunt=h=>(x,y)=>[x*(1-y),y*(x-1-h)];
  const orbit=memo((x,h)=>integrate(hunt(h),[x,.5],.01,1400));
  const timePlot=(a,b=14,top=4,box)=>plot([0,b,0,top],"시간",[0,1].map(j=>a.map((p,i)=>[i*.01,p[j]])),null,[],box);
  const pairHud=([x,y])=>[["토끼 x",fmt(x,3)],["여우 y",fmt(y,3),1]];
  const cycle=(x,t,h=0)=>orbit(x,h).slice(0,Math.round(t*100)+1);
  const loop=(a,box)=>plot([0,4,0,4],"토끼 → 여우 ↑",[a],null,[[1,1]],box);
  const prey=lesson("predator-prey","여우와 토끼: 포식자와 피식자","먹이와 사냥꾼의 수가 번갈아 오르내려요.","로트카 볼테라 오일러 주기 위상 고리",[
    step("만남","토끼가 여우를 만나면요?","토끼 x는 먹히는 <b>피식자</b>, 여우 y는 잡아먹는 <b>포식자</b>예요. 각각 기준 수의 몇 배인지로 나타내요.",.5,s=>slide(s,"토끼 2일 때 여우",0,2,.25),y=>[
      barsView(["토끼 증가분","잡히는 양"],[2,2*y],50),`x′=x−xy=${2-2*y}라 토끼는 ${sign(2-2*y)}. 여우는 먹이로 늘고 자연히 줄어 y′=xy−y예요.`,[["토끼 x′",2-2*y],["여우 y′",y,1]]]),
    step("다섯 걸음","옛 값 두 개를 같이 써요","x′=x(1−y), y′=y(x−1)이에요. 두 속도에 각각 0.1을 곱해 더하는 <b>오일러 방법</b>으로 걸어요.",0,s=>act("walk",s.v===5?"처음부터":"한 걸음 계산"),n=>{
      const a=integrate(hunt(0),[2,.5],.1,n,true),p=a.at(-1),[u,v]=hunt(0)(...p);
      return [scope("세로 여우  ·  점마다 0.1씩",plot([1.9,2.6,.4,1.1],"토끼",[a],null,a)),table(["걸음","x","y"],a.slice(-2).map(([x,y],i)=>[Math.max(0,n-1)+i,fmt(x,4),fmt(y,4)]))+`다음에는 x에 ${fmt(.1*u,4)}, y에 ${fmt(.1*v,4)}를 더해요.`,pairHud(p)];}),
    step("오르내림","누가 먼저 꼭대기에 갈까요?","파랑은 토끼, 빨강은 여우예요. 시간을 흘려 한 번 오른 봉우리가 다시 나타나는지 살펴봐요.",0,s=>play(s,14),(_,t)=>{
      const a=cycle(2,t);
      return [scope("토끼와 여우  ·  세로는 기준 수의 배수",timePlot(a)),"토끼가 많아지면 여우가 늘어요. 여우가 많아지면 토끼가 줄어 먹이도 부족해져요.",pairHud(a.at(-1))];},"여기부터는 걸음 0.01의 4차 룽게쿠타 방법을 써서 오일러의 오차를 줄여요."),
    step("고리 크기","처음 토끼 수를 바꿔요","가로에 토끼, 세로에 여우를 놓아요. 여우는 0.5에서 출발해요. 초록 평형 (1, 1)에서 멀리 시작해 봐요.",2,s=>slide(s,"처음 토끼",1,2.5,.25),x=>{
      const a=orbit(x,0),m=Math.max(...a.map(p=>p[0]));
      return [scope("두 수가 함께 그리는 고리",loop(a)),`토끼가 약 ${fmt(m)}배까지 늘어요. 시작량을 1에서 키울수록 이 고리도 커져요.`,[["토끼 최댓값",fmt(m)]]];}),
    step("두 그림","같은 순간을 두 번 읽어요","왼쪽에서 파란 점의 높이가 오른쪽 점의 가로 위치예요. 빨간 점의 높이는 오른쪽 점의 세로 위치예요.",0,s=>play(s,14),(_,t)=>{
      const a=cycle(2,t);
      return [scope("시간에 따른 수  ·  두 수의 고리",timePlot(a,14,4,[49,70,202,180])+loop(a,[333,70,192,180])),"시간은 계속 가도 두 수가 처음 값으로 돌아오면 오른쪽 점은 한 바퀴를 마쳐요.",pairHud(a.at(-1))];}),
    step("시차","봉우리 사이가 얼마나 될까요?","첫 봉우리 부근을 확대해요. 토끼는 여우가 1을 넘을 때, 여우는 토끼가 1 아래로 갈 때 줄기 시작해요.",0,s=>choose(s,"봉우리 찾기",["토끼","여우"]),v=>{
      const a=cycle(2,4),times=[0,1].map(j=>argmax(a.map(p=>p[j]))*.01);
      return [scope("첫 봉우리  ·  초록 점",timePlot(a,4)+dot(63+463*times[v]/4,258-194*a[Math.round(times[v]*100)][v]/4,green,8)),`토끼는 ${fmt(times[0])}, 여우는 ${fmt(times[1])} 무렵이 가장 많아요.`,[["시차",fmt(times[1]-times[0]),1]]];}),
    step("여우 사냥","토끼도 영향을 받을까요?","여우를 수에 비례해 잡으면 y′=y(x−1−H)가 돼요. 사냥 세기 H를 키울 때 토끼의 공존 평형을 예상해 봐요.",0,s=>slide(s,"사냥 세기 H",0,.5,.1),h=>[
      scope("파랑 토끼  ·  빨강 여우",timePlot(orbit(2,h))),`여우가 버티려면 토끼가 더 필요해요. 두 수가 함께 멈추는 값은 (${fmt(1+h)}, 1)이에요.`,[["토끼 평형",fmt(1+h)]]],"고리가 평형으로 모이지는 않아요. 현실의 먹이 한계나 다른 포식자는 생략했어요.")
  ]);
  const compete=(a,b)=>(x,y)=>[x*(1-x-a*y),y*(1-y-b*x)];
  const rivalry=memo((a,b,x,y)=>integrate(compete(a,b),[x,y],.05,600));
  const modes=[[.5,.5],[.5,1.5],[1.5,.5]],outcome=["함께 살아요","A가 남아요","B가 남아요"];
  function meadow(a,b,x,y,msg){
    const route=rivalry(a,b,x,y),[u,v]=route.at(-1);
    return [scope("가로 A  ·  세로 B  ·  초록 출발",plot([0,1.2,0,1.2],"A",[route],compete(a,b),[[x,y]])),msg,[["t=30의 A",fmt(u,3)],["t=30의 B",fmt(v,3),1]]];
  }
  const competition=lesson("competition","경쟁하는 두 종","먹이를 나누는 두 무리는 언제 함께 살까요?","경쟁 공존 외래종 초기값",[
    step("한정된 풀","같은 풀밭을 나눠 써요","A와 B의 양을 x, y라 해요. x′=x(1−x−ay), y′=y(1−y−bx)에서 a와 b는 상대가 주는 <b>경쟁</b>의 세기예요.",.5,s=>slide(s,"x=y=0.5일 때 a",0,2,.25),a=>[
      barsView(["A가 쓴 몫","B의 영향"],[.5,.5*a],190),`A가 더 쓸 몫은 1−0.5−${fmt(.5*a,3)}예요. A는 ${sign(1-a)}.`,[["A의 속도",fmt(.25*(1-a),4)]]]),
    step("함께 살기","상대에게 더 약한 쪽은요?","둘 다 0.3에서 시작해요. a가 크면 A가, b가 크면 B가 더 크게 눌려요. 점이 어느 축으로 향하나요?",0,s=>choose(s,"(a, b)",["0.5, 0.5","0.5, 1.5","1.5, 0.5"]),v=>meadow(...modes[v],.3,.3,outcome[v]+". 화살표는 두 속도를 합친 방향이에요.")),
    step("공존점","두 종이 멈출 자리를 찾아요","a=b=0.5이고 두 양이 같다면 x′=y′=x(1−1.5x)예요. 둘 다 살아 있는 평형을 찾아봐요.",0,s=>choose(s,"같은 양",["1/3","2/3","1"]),v=>{
      const x=(v+1)/3;
      return [scope("파랑 x′=0  ·  빨강 y′=0  (양수 구간)",plot([0,1,0,1],"A → B ↑",[[[.5,1],[1,0]],[[0,1],[1,.5]]],null,[[x,x]])),v===1?"1−1.5x=0을 풀면 x=y=2/3이에요.":"두 양이 함께 "+sign(1-1.5*x),[["두 속도",fmt(x*(1-1.5*x),3)]]];}),
    step("먼저 온 쪽","먼저 자리 잡으면 유리해요","a=b=1.5로 서로 강하게 눌러요. B는 0.5로 두고 A만 바꿔 봐요. 처음 차이가 끝까지 남을까요?",.6,s=>slide(s,"처음 A",.2,.8,.1),x=>meadow(1.5,1.5,x,.5,x===.5?"같을 때만 함께 0.4로 가요. 조금 어긋나면 갈라져요.":x>.5?"처음 많은 A가 남아요.":"처음 많은 B가 남아요.")),
    step("새 이웃","적은 수로도 자랄까요?","A가 1인 곳에 새 종 B가 0.01만큼 들어와요. B가 처음에 늘지 줄지 괄호 1−0.01−b의 부호로 알아봐요.",.5,s=>slide(s,"A가 B에 주는 영향 b",.5,1.5,.25),b=>meadow(.5,b,1,.01,`처음 y′=${fmt(.01*(.99-b),4)}라 B는 ${sign(.99-b)}.`),"외래종의 정착에는 기후, 천적, 이동도 영향을 줘요."),
    step("세력 지도","출발점을 색으로 나눠요","경쟁이 센 a=b=1.5예요. 각 자리에서 출발해 시간 30에 A가 많으면 파랑, B가 많으면 빨강으로 칠해요.",.3,s=>slide(s,"처음 B가 0.6일 때 A",.1,1,.1),x=>{
      const finish=(a,b)=>{const [u,v]=rivalry(1.5,1.5,a,b).at(-1);return u===v?green:u>v?blue:red;};
      const grid=list(10,i=>list(10,j=>dot(151+30*i,247-19*j,finish((i+1)/10,(j+1)/10),8)));
      return [scope("가로 A  ·  세로 B  ·  0.1부터 1까지",grid+label(286,281,"초록은 동점  ·  테두리는 선택한 자리")+`<circle cx="${121+300*x}" cy="152" r="10" fill="none" stroke="#132a46" stroke-width="2"/>`),x===.6?"경계 위에서는 두 양이 같아요.":x>.6?"경계 아래는 A 쪽이에요.":"경계 위쪽은 B 쪽이에요.",[["시작",fmt(x)+", 0.6"]]];}),
    step("관계 비교","상대가 늘 때 내 속도는요?","토끼와 여우, 풀밭의 두 종을 떠올려요. 내 양은 그대로 두고 상대만 늘릴 때 내 증가 속도가 어떻게 바뀌나요?",0,s=>choose(s,"두 종",["경쟁","토끼와 여우"]),v=>[
      scope("상대가 내 증가 속도에 주는 영향",label(97,145,v?"토끼":"A",blue,25)+label(475,145,v?"여우":"B",red,25)+arrow(286,120,1,0,v?green:red,226)+arrow(286,205,-1,0,red,226)+label(286,91,v?"도움":"방해")+label(286,234,"방해")),v?"토끼는 여우의 증가를 돕고 여우는 토끼의 증가를 막아요.":"두 종이 서로의 증가를 막아요.",[["영향",v?"+ / −":"− / −"]]],"생태 앱에서 보는 먹이 그물도 관계마다 이런 효과를 따져 볼 수 있어요.")
  ]);
  const fields=[(x,y)=>[-y,x],(x,y)=>[-x,-y],(x,y)=>[x,y],(x,y)=>[-.3*x-y,x-.3*y],(x,y)=>[x,-y]];
  const shapes=["회전","수렴","발산","소용돌이","안장"];
  function plane(f,start=[1.6,.6],duration=7,title="가로 x  ·  세로 y"){
    const route=integrate(f,start,.02,Math.round(duration/.02)),i=route.findIndex(p=>p.some(v=>Math.abs(v)>2));
    return scope(title,plot([-2,2,-2,2],"x",[i<0?route:route.slice(0,i)],f,[[0,0],start.concat(red)]));
  }
  const shape=i=>plane(fields[i],i===2?[.18,.12]:i===4?[.18,1]:[1.6,.6]);
  const planeLesson=lesson("phase-plane","위상 평면: 두 값을 한 장에","두 속도를 화살표 하나로 묶어 봐요.","위상 평면 선형 행렬 고윳값 안장",[
    step("좌표 찍기","두 계기판을 점 하나로 읽어요","위치 x를 가로에, 속도 y를 세로에 놓아요. 이렇게 상태를 점 하나로 나타내는 곳을 <b>위상 평면</b>이라고 해요.",1,s=>slide(s,"위치 x",-2,2)+slide(s,"속도 y",-2,2,1,"w"),(x,t,y)=>[
      scope("세로 속도 y",plot([-2,2,-2,2],"위치 x",[[[x,0],[x,y],[0,y]]],null,[[x,y]])),y===0?"지금은 멈춘 순간이에요. 가속도도 0인지 확인해야 평형이에요.":"위치가 "+(y>0?"커져요.":"작아져요."),[["상태",`(${x}, ${y})`]]]),
    step("두 속도","지금 어느 쪽으로 갈까요?","x′=−y, y′=x예요. 빨간 출발점에서 두 값을 대입해 봐요. 가로로 −y, 세로로 x만큼 향해요.",0,s=>choose(s,"출발",["(1, 0)","(0, 1)","(−1, 0)"]),v=>{
      const p=[[1,0],[0,1],[-1,0]][v];
      return [plane(fields[0],p,1.5),["위","왼쪽","아래"][v]+"로 출발해 반시계 방향으로 돌아요.",[["방향",fields[0](...p).join(", ")]]];}),
    step("세 갈래","원점과의 거리를 따라가요","빨간 점에서 출발해요. 초록 원점과의 거리가 그대로인지, 줄어드는지, 커지는지 살펴봐요.",0,s=>choose(s,"(x′, y′)",["(−y, x)","(−x, −y)","(x, y)"]),v=>[
      shape(v),["같은 거리를 유지해요. 안정하지만 원점에 모이지 않아요.","원점으로 곧장 들어가요.","원점에서 멀어져 불안정해요."][v],[["모양",shapes[v]]]]),
    step("짝짓기","도는 길과 갈라지는 길","세로축에서는 들어오고 가로축에서는 나가요. 이 설명에 맞는 그림을 골라요.",0,s=>choose(s,"모양",["소용돌이","안장"]),v=>[
      shape(3+v),v?"맞아요. 안장은 빠져나갈 방향이 있어 불안정해요.":"이 소용돌이는 돌며 가까워져요. 두 축을 따로 살펴봐요.",[["x′",v?"x":"−0.3x−y"],["y′",v?"−y":"x−0.3y"]]]),
    step("행렬 읽기","두 줄의 계수를 모아요","x′=ax+by, y′=cx+dy처럼 두 값을 배수로 더하는 <b>선형 연립방정식</b>이에요. 각 줄에서 계수를 꺼내 행렬을 만들어요.",0,s=>choose(s,"첫째 줄",["−y","x"]),v=>[
      shape(v?4:0),table(["속도","x 계수","y 계수"],v?[["x′",1,0],["y′",0,-1]]:[["x′",0,-1],["y′",1,0]])+"둘째 줄도 바뀌어 화살표가 달라져요.",[["모양",v?"안장":"회전"]]],"선형대수(linalg) 앱의 고윳값은 각 고유 방향에서 얼마나 늘거나 줄어드는지 알려 줘요."),
    step("부호 판정","대각선만 남기면 쉬워요","x′=ax, y′=by이면 두 <b>고윳값</b>은 a와 b예요. 시간이 1만큼 지나면 각 좌표는 eᵃ배, eᵇ배가 돼요.",0,s=>choose(s,"(a, b)",["−1, −1","1, 1","1, −1"]),v=>{
      const i=[1,2,4][v],p=fields[i](1,1);
      return [shape(i),`시간 1 뒤 x는 ${fmt(Math.exp(p[0]))}배, y는 ${fmt(Math.exp(p[1]))}배예요. 그래서 ${shapes[i]} 모양이에요.`,[["고윳값",p.join(", ")]]];}),
    step("그림 판독","돌면서 중심에 닿을까요?","빨간 출발점에서 한 바퀴 돌면 중심까지의 거리가 줄어드는 그림이에요. 어떤 규칙이 맞을까요?",0,s=>choose(s,"돌면서",["거리 유지","거리 감소"]),v=>[
      plane(fields[3],[1.6,.6],v?7:3),v?"맞아요. 회전에 안쪽으로 당기는 힘이 더해졌어요.":"반 바퀴만 따라가도 반지름이 줄어요. 다시 골라 봐요.",[["출발 거리",fmt(Math.hypot(1.6,.6))]]])
  ]);
  const lorenz=(x,y,z)=>[10*(y-x),x*(28-z)-y,x*y-8*z/3];
  const flight=memo(e=>integrate(lorenz,[1+e,1,1],.005,8000));
  const gap=(e,t)=>{const i=Math.round(200*t);return Math.hypot(...flight(e)[i].map((x,j)=>x-flight(0)[i][j]));};
  const distance=v=>v<.001?v.toExponential(2):fmt(v,4);
  const butterfly=(t,e)=>scope(e?"파랑 기준  ·  빨강 시작 x에 +"+e:"로렌츠 궤적  ·  세로 z",plot([-22,22,0,52],"x",(e?[0,e]:[0]).map(u=>flight(u).slice(0,Math.round(t*200)+1).filter((p,i)=>i%2===0).map(([x,y,z])=>[x,z]))));
  const gapPlot=(e,t)=>scope("세로 두 점 사이 거리  ·  초록은 선택한 때",plot([0,40,0,60],"시간",[sample(0,40,x=>gap(e,x),800)],null,[[t,gap(e,t)]]));
  const chaos=lesson("lorenz-chaos","나비효과: 예측이 어려운 식","같은 규칙으로 출발한 두 점은 얼마나 멀어질까요?","로렌츠 나비효과 혼돈 초기값 예측",[
    step("세 변수","세 톱니처럼 맞물린 변화","공기의 움직임을 단순하게 나타낸 <b>로렌츠 모형</b>이에요. x′=10(y−x), y′=x(28−z)−y, z′=xy−8z/3이에요.",1,s=>slide(s,"y=z=1일 때 x",1,3),x=>{
      const p=lorenz(x,1,1);
      return [scope("세 속도의 방향과 크기",list(3,i=>label(79,95+i*73,["x′","y′","z′"][i])+arrow(213+p[i]*1.5,95+i*73,p[i],0,i===1?red:blue,Math.abs(p[i])*3+15)+label(505,95+i*73,fmt(p[i])))),`x가 ${x}이면 y′=${x}×27−1=${p[1]}이에요. 한 값이 다른 속도에도 들어가요.`,[["z′",fmt(p[2],3)]]];}),
    step("두 날개","한쪽을 돌다가 건너가요","(1, 1, 1)에서 출발해요. 세 값 중 가로 x와 세로 z만 그려요. 시간을 20 근처까지 옮겨 날개가 바뀌는 모습을 찾아봐요.",0,s=>play(s,40),(_,t)=>{
      const [x,y,z]=flight(0)[Math.round(200*t)];
      return [butterfly(t),`화면에 숨은 y도 ${fmt(y)}로 계산돼요. 선이 겹쳐 보여도 y가 다를 수 있어요.`,[["x",fmt(x)],["z",fmt(z)]]];}),
    step("작은 차이","시작 x만 0.001 더해요","처음에는 두 선이 거의 겹쳐요. 시간을 늘려 두 끝점이 서로 다른 날개에 있는 순간을 찾아봐요. 이런 민감함을 <b>나비효과</b>라고 해요.",0,s=>play(s,40),(_,t)=>[
      butterfly(t,.001),"거리는 화면에 안 보이는 y까지 넣어 구해요. 두 점이 다시 가까워질 때도 있어요.",[["두 점 거리",distance(gap(.001,t)),1]]]),
    step("커지는 속도","시간이 2만큼 지나면 몇 배일까요?","시작 차이가 0.001인 두 점의 거리를 재요. 초록 점의 거리와 2만큼 뒤의 거리를 비교해요.",16,s=>slide(s,"측정 시작 t",0,38),t=>{
      const a=gap(.001,t),b=gap(.001,t+2);
      return [gapPlot(.001,t),`${distance(b)} ÷ ${distance(a)} ≈ ${fmt(b/a,3)}배예요. 구간마다 달라요.`,[["t",t],["t+2",t+2]]];}),
    step("예측 범위","차이가 처음 1을 넘을 때","시작 차이를 줄여 보세요. 두 점의 거리가 1을 처음 넘는 때를 예측의 한계로 정해 비교해요.",0,s=>choose(s,"시작 차이",["0.01","0.001","0.0001"]),v=>{
      const e=[.01,.001,.0001][v],i=flight(e).findIndex((p,j)=>gap(e,j/200)>1);
      return [gapPlot(e,i/200),`0.005마다 재니 ${i/200}에서 처음 넘어요. 1이라는 기준을 바꾸면 이때도 달라져요.`,[["처음 초과",i/200]]];},"4차 룽게쿠타로 구한 어림값이에요. 계산 오차도 커질 수 있어 긴 시간 뒤의 위치는 달라질 수 있어요."),
    step("날씨 예보","며칠 뒤가 더 어려운 까닭","온도와 바람을 아주 정확히 재도 작은 오차가 남아요. 시작값을 조금씩 달리해 여러 예측이 얼마나 흩어지는지 살펴봐요.",5,s=>slide(s,"모형 시간",0,40),t=>{
      const points=seq(11,i=>flight(i*.0002)[t*200]),xs=points.map(p=>p[0]);
      return [scope("11가지 출발  ·  세로 z",plot([-22,22,0,52],"x",[],null,points.map(([x,y,z],i)=>[x,z,i?red:blue]))),"점들이 흩어지면 한 위치를 콕 집어 말하기 어려워져요. 모형 시간은 실제 날짜와 다르답니다.",[["x의 폭",distance(Math.max(...xs)-Math.min(...xs))]]];},"실제 예보에서는 관측의 빈틈과 모형의 한계도 영향을 줘요."),
    step("식 고르기","변화 규칙을 다시 골라요","방 온도가 2인 곳에서 따뜻한 물이 식어요. 온도가 2일 때 멈추고 그보다 높으면 내려가는 식을 골라요.",0,s=>choose(s,"온도 x의 규칙",["x′=x","x′=2−x","x″=−x"]),v=>[
      scope("세로 x  ·  처음 값 3",plot([0,1,-1,9],"시간",[sample(0,1,[Math.exp,t=>2+Math.exp(-t),Math.cos][v]).map(([t,y])=>[t,v===1?y:3*y]),[[0,2],[1,2]]])),
      ["이건 자기 크기에 비례해 자라는 식이에요.","맞아요. 기울기 장을 그리고 오일러로 따라가면 평형 2에 다가가요.","이건 용수철의 식이에요. 처음 속도는 0으로 그렸어요."][v],[["모형",["지수 성장","냉각","진동"][v]]]])
  ],40);
  return [eq,lineLesson,prey,competition,planeLesson,chaos];
})();
