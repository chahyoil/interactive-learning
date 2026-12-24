"use strict";

const {RADIAN,TANG,SINLAW,ADDF}=(()=>{
  const D=Math.PI/180, sin=a=>Math.sin(a*D), cos=a=>Math.cos(a*D), tan=a=>Math.tan(a*D);
  const f=x=>String(+x.toFixed(2)), deg=x=>f(x)+"°", m=x=>f(x)+" m";
  const slider=(s,key,label,min,max,unit="°",step=1)=>range(label,key,s[key],min,max,step,f(s[key])+unit,min+unit,max+unit);
  const choose=(s,key,label,opts)=>picks(label,key,opts,s[key]);
  const answer=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  const pair=(l,v,k,w)=>[[l,v,0],[k,w,1]];
  const step=(n,h,b,c,hud,scene,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c,hud,scene,r,legend:SIM});
  function lesson(id,title,sub,key,defaults,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),enter:()=>{},acts:{},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:s=>steps[s.step].hud(s),steps};
  }

  // 기존 단위원처럼 화면 두 축을 같은 눈금으로 그려요.
  const xy=([u,v])=>[u/(2*C),-u/(2*C),200+v], O=[0,0];
  const polar=(r,a,[x,y]=O)=>[x+r*cos(a),y+r*sin(a)];
  function board(w=230,h=165){
    const B=[],L=[],W=[], V=[xy([-w,-h]),xy([w,h])];
    const path=(points,tone="solid")=>W.push({p:points.map(xy),tone,over:1});
    const arc=(r,a=360,start=0,t="mute",center=O)=>path(seq(97,i=>polar(r,start+a*i/96,center)),t);
    function dot(id,q,tone="sun",r=7){
      const [x,y,z]=xy(q);
      B.push({id,...WHEEL,x:x-r,y:y-3,z:z-r,w:r*2,d:6,h:r*2,tone:tone+" thin"});
    }
    function label(q,text,tone="mute"){
      const [x,y,z]=xy(q);
      L.push({id:"g"+L.length,x,y,z,dy:0,text,tone});
    }
    function wheel(a,r=134){
      path([[-r-15,0],[r+15,0]],"mute");
      path([[0,-r-15],[0,r+15]],"mute");
      arc(r);
      const p=polar(r,a);
      path([O,p]); dot("pivot",O,"dark",5); dot("point",p);
      return p;
    }
    return {scene:{B,L,W,V},path,arc,dot,label,wheel};
  }
  const gold="sun thick",red="acc thick";
  function unit(s){
    const g=board(),a=s.step===5?s.tableAngle:s.turn,[x,y]=g.wheel(a);
    g.path([O,[x,0]],gold); g.path([[x,0],[x,y]],red);
    if(s.step===5) for(const d of [0,30,45,60,90])g.dot("t"+d,polar(134,d),"dark",3);
    if(s.step===6) ["Ⅰ + +","Ⅱ − +","Ⅲ − −","Ⅳ + −"].forEach((t,i)=>g.label(polar(222,45+i*90),t,i===Math.floor(a/90)&&a%90?"sun":"mute"));
    if(s.step===7){
      const p=s.mirror?[x,-y]:[-x,y];
      g.path([[x,y],p],"mute"); g.path([O,p],"acc"); g.dot("other",p,"acc");
    }
    return g.scene;
  }
  const coord=s=>pair("cos",f(cos(s.turn)),"sin",f(sin(s.turn)));
  const angles=[0,30,45,60,90];
  more(KEEP["unit-circle"],{init:{tableAngle:30,turn:30,mirror:0},goals:[["좌표의 부호와 대칭",1]],steps:[
    step("값표","두 선분을 표로 읽어요","가로부터 읽으면 <b>(cos, sin)</b> 순서예요. 30°와 60°에서 두 값이 자리를 바꾸는지 살펴봐요.",
      s=>ctl(pickN("각도","tableAngle",angles,s.tableAngle,"°"))+table(["각","cos","sin"],angles.map(a=>[(a===s.tableAngle?"● ":"")+deg(a),f(cos(a)),f(sin(a))])),s=>coord({turn:s.tableAngle}),unit),
    step("네 구역","축을 건너면 부호가 바뀌어요","두 축이 나눈 네 곳을 <b>사분면</b>이라고 해요. 표시된 부호는 가로, 세로 순서예요.",
      s=>answer(slider(s,"turn","회전각",0,360),s.turn%90?"제"+(1+Math.floor(s.turn/90))+"사분면이에요.":"축 위에서는 한 좌표가 0이에요."),coord,unit),
    step("거울 각","어느 좌표가 그대로일까요?","거울에 비춘 두 점을 이어요. 좌우로 뒤집으면 높이가 같고 위아래로 뒤집으면 가로 위치가 같아요.",
      s=>{const a=s.turn,b=(s.mirror?360-a:540-a)%360;
        return answer(choose(s,"mirror","뒤집기",["좌우","위아래"])+slider(s,"turn","첫 각",0,360),
          (s.mirror?"cos":"sin")+" "+deg(a)+" = "+(s.mirror?"cos":"sin")+" "+deg(b)+(a%360===b?" (두 점이 겹쳐요.)":""));},coord,unit)
  ]});

  const major=[30,45,60,90,120,180,270,360], names=["π/6","π/4","π/3","π/2","2π/3","π","3π/2","2π"];
  const rad=s=>[s.tenth/10,s.degree*D,s.theta/10,major[s.idx]*D,s.minute*Math.PI/30,s.theta/10,s.small*D][s.step];
  const radHud=s=>pair("각도",deg(rad(s)/D),"라디안",f(rad(s)));
  function dial(s){
    const g=board(250,185),i=s.step,a=rad(s)/D,clock=i===4,r=i===2?s.radius*19:clock?s.hand*8:138;
    const start=clock?90:0,end=clock?90-a:a,p=polar(r,end);
    g.arc(r);g.path([polar(r,start),O,p]);g.arc(r,end-start,start,gold);
    g.dot("pivot",O,"dark");g.dot("point",p,"acc");
    if(i===0){g.path([O,[r,0]],red);g.arc(36,a,0,"acc");g.label([70,-36],"반지름 1");}
    if(i===1)g.arc(45,a,0,"acc");
    if(i===1||i===3)for(const d of (i===1?[0,90,180,270]:major))g.path([polar(r-8,d),polar(r+8,d)],"solid");
    if(i===2)g.label([0,-185],"호 "+m(s.radius*rad(s)),"sun");
    if(clock){
      for(let j=0;j<60;j++)g.path([polar(r+5,j*6),polar(r+(j%5?10:17),j*6)],j%5?"mute":"solid");
      g.path([O,p],red); g.label([0,r+42],"12");
    }
    if(i===5)for(let j=1;j<=Math.floor(rad(s));j++)g.path([polar(r-10,j/D),polar(r+10,j/D)],"solid");
    if(i===6){g.path([[p[0],0],p],red);g.path([[188,0],[188,r*rad(s)]],gold);g.path([[210,0],[210,p[1]]],red);}
    return g.scene;
  }
  const tenths=(s,key,label,min,max,u)=>range(label,key,s[key],min,max,1,f(s[key]/10)+u,min/10+u,max/10+u);
  const theta=s=>tenths(s,"theta","각",1,62," rad");
  const RADIAN=lesson("radian","각도를 길이로 재기","원을 따라 실을 감고 각을 길이로 읽어요.","호 반지름 라디안 시계 작은 각",
    {tenth:10,degree:180,radius:4,theta:20,idx:2,minute:15,hand:12,small:30},[
    step("실 한 줄","반지름을 둘레에 감아요","실 한 줄이 반지름만큼 길어요. 그 실을 원에 감은 호가 만드는 중심각이 <b>1라디안</b>이에요.",
      s=>answer(tenths(s,"tenth","실 길이",1,30,"배"),"반지름의 "+f(rad(s))+"배를 감으면 "+f(rad(s))+"라디안이에요."),radHud,dial),
    step("단위 바꾸기","반 바퀴를 기준으로 삼아요","반 바퀴는 180°이고 호는 반지름의 π배예요. 도에는 π/180을, 라디안에는 180/π를 곱해요.",
      s=>answer(slider(s,"degree","각도",0,360),s.degree+" × π/180 ≈ "+f(rad(s))+"라디안이에요. 반대로 바꿀 때는 반올림하기 전 값을 써요."),radHud,dial),
    step("호 길이","큰 원에서는 더 멀리 가요","각이 같으면 반지름을 두 배로 늘릴 때 호도 두 배가 돼요. <b>호 길이 = 반지름 × 라디안</b>이에요.",
      s=>answer(slider(s,"radius","반지름",2,8," m")+theta(s),s.radius+" × "+f(rad(s))+" = "+m(s.radius*rad(s))),radHud,dial),
    step("π로 읽기","한 바퀴를 나눠 읽어요","한 바퀴는 2π라디안이에요. 예를 들어 60°는 한 바퀴의 1/6이라 2π를 6으로 나눠요.",
      s=>answer(choose(s,"idx","각도",major.map(deg)),deg(major[s.idx])+" = <b>"+names[s.idx]+"</b>라디안이에요."),radHud,dial),
    step("분침","분침 끝이 얼마나 갈까요?","분침은 60분에 한 바퀴 돌아요. 12에서 출발해 시계 방향으로 움직인 호의 길이를 재 봐요.",
      s=>answer(slider(s,"minute","지난 시간",0,60,"분")+slider(s,"hand","분침 길이",8,18," cm"),s.hand+" × 2π × "+s.minute+"/60 ≈ "+f(s.hand*rad(s))+" cm"),
      s=>pair("돈 각",deg(s.minute*6),"거리",f(s.hand*rad(s))+" cm"),dial),
    step("눈금","곱셈 한 번으로 거리를 구해요","원 위에 반지름 길이마다 눈금을 찍어요. 라디안은 이 칸 수라서 도를 쓸 때 필요한 π/180을 따로 곱할 일이 없어요.",
      s=>answer(theta(s),"한 칸이 3 m라면 "+f(rad(s))+"칸은 "+m(3*rad(s))+"예요."),radHud,dial),
    step("작은 각","짧은 호는 높이와 비슷해요","단위원에서 호를 펴서 높이 옆에 세웠어요. 각을 줄이면 <b>sin θ ≈ θ</b>가 잘 맞아요. θ는 라디안이에요.",
      s=>answer(slider(s,"small","각도",1,90),"호보다 높이가 "+f(100*(1-sin(s.small)/rad(s)))+"% 짧아요."),
      s=>pair("호",f(rad(s)),"높이",f(sin(s.small))),dial)
  ]);

  const slope=s=>[s.rise/s.run,tan(s.tilt),tan(s.spin),s.near===90?null:tan(s.near),s.rate/100,1/12,tan(s.first)][s.step];
  const slopeHud=s=>pair("각도",deg(Math.atan(slope(s))/D),"기울기",f(slope(s)));
  const ramp=s=>s.cm/100/tan(Math.atan(1/12)/D+s.err/10);
  function hill(s){
    const i=s.step,g=board(260,165),k=slope(s);
    if(i===2||i===3){
      const a=i===2?s.spin:s.near,r=i===2?82:116,[x,y]=g.wheel(a,r);
      g.path([[r,-185],[r,185]],"solid");
      g.path([O,[x,0]],gold);g.path([[x,0],[x,y]],red);
      if(k!==null){
        const u=k===0?r:Math.min(r,185/Math.abs(k));
        g.path([O,[u,u*k]],"solid");
        g.path([[r,0],[r,Math.max(-185,Math.min(185,r*k))]],"bad thick");
        if(u<r)g.label([210,Math.sign(k)*170],k>0?"위로 계속":"아래로 계속");
        else g.dot("tip",[r,r*k],"bad");
      }
      return g.scene;
    }
    if(i===6){
      for(const a of [s.first,s.second])g.path([polar(-190,a),polar(190,a)],a===s.first?red:gold);
      g.arc(64,s.second-s.first,s.first,"solid");g.dot("cross",O);return g.scene;
    }
    const run=i===0?s.run*36:i===5?s.cm*4:Math.min(380,272/k);
    const rise=run*k,A=[-run/2,-rise/2],B=[run/2,-rise/2],T=[run/2,rise/2];
    g.path([A,B],gold);g.path([B,T],red);g.path([A,T],"solid thick");
    g.arc(Math.min(run*.55,75),Math.atan(k)/D,0,"acc",A);
    if(i===5){
      const q=[A[0]+ramp(s)*100/3,T[1]];
      if(s.err)g.path([A,q],"bad");g.dot("estimate",q,"bad");
      g.path([T,[T[0]+55,T[1]]],"solid thick");
      for(const u of [.28,.38])g.arc(10,360,0,"solid",[A[0]+run*u,A[1]+rise*u+11]);
      g.path([[A[0]+run*.28,A[1]+rise*.28+44],[A[0]+run*.28,A[1]+rise*.28+22],[A[0]+run*.4,A[1]+rise*.4+22]],"acc thick");
    }
    if(i===4)for(let j=1;j<10;j++)g.path([[A[0]+j*run/10,A[1]],[A[0]+j*run/10,A[1]-7]]);
    g.label([0,A[1]-40],i===0?m(s.run):i===4?"100 m":i===5?m(.12*s.cm):"수평거리");
    g.label([B[0]+57,0],i===0?m(s.rise):i===4?m(s.rate):i===5?s.cm+" cm":"높이");
    return g.scene;
  }
  const TANG=lesson("tangent","기울기와 탄젠트","비탈을 옆에서 보고 오르막의 가파른 정도를 재요.","탄젠트 기울기 경사도 경사로 교각",
    {rise:2,run:6,tilt:45,spin:35,near:89,rate:10,cm:45,err:0,first:15,second:60},[
    step("오르막","옆으로 한 걸음에 얼마나 오를까요?","계단을 옆에서 봐요. 높이를 수평거리로 나눈 <b>기울기</b>가 비탈각의 탄젠트예요. 비탈을 따라 잰 길이와 구별해요.",
      s=>answer(slider(s,"run","수평거리",3,10," m")+slider(s,"rise","높이",1,6," m"),s.rise+" ÷ "+s.run+" ≈ "+f(slope(s))),slopeHud,hill),
    step("가파르기","같은 5°도 차이가 달라요","수평으로 1 m 갈 때 오르는 높이가 <b>tan θ</b> m예요. 30°와 75°에서 각각 5°를 더해 봐요.",
      s=>answer(slider(s,"tilt","비탈각",5,80),"5° 더 기울이면 높이가 "+m(tan(s.tilt+5)-slope(s))+" 더 커져요."),slopeHud,hill),
    step("접선","가로를 1로 늘려 봐요","단위원 오른쪽 끝에 세운 <b>접선</b>까지 반지름을 연장해요. 닮은 삼각형이라 접선 위 높이는 sin θ ÷ cos θ예요.",
      s=>answer(slider(s,"spin","각도",0,65),"sin "+deg(s.spin)+" ÷ cos "+deg(s.spin)+" ≈ "+f(slope(s))),
      s=>[["sin",f(sin(s.spin))],["cos",f(cos(s.spin))],["tan",f(slope(s)),1]],hill),
    step("끊긴 곳","90°에서 만날 수 있을까요?","반지름을 양쪽으로 늘린 직선과 접선을 봐요. 90°에서는 두 선이 평행하고 cos가 0이라 나눌 수 없어요.",
      s=>answer(slider(s,"near","각도",70,110),s.near===90?"탄젠트 값이 없어요.":(s.near<90?"위쪽":"아래쪽")+" 화면 밖에서 만나요."),
      s=>pair("각도",deg(s.near),"tan",s.near===90?"정의 안 됨":f(slope(s))),hill),
    step("경사도","100%는 몇 도일까요?","<b>경사도</b>는 기울기에 100을 곱해 %로 써요. 반대로 비율을 알면 그 탄젠트 값에 맞는 각을 찾아요.",
      s=>answer(slider(s,"rate","경사도",1,100,"%"),"tan θ = "+f(slope(s))+"이므로 θ ≈ "+deg(Math.atan(slope(s))/D)),slopeHud,hill),
    step("경사로","문턱 앞에 자리가 충분할까요?","휠체어 경사로의 연습 기준을 높이 1에 수평거리 12 이상으로 잡아요. 경계 각을 잘못 읽으면 계산한 거리가 달라져요.",
      s=>answer(slider(s,"cm","문턱 높이",15,90," cm")+tenths(s,"err","각도 오차",-5,5,"°"),
        "높이 ÷ tan "+deg(Math.atan(1/12)/D+s.err/10)+" ≈ "+m(ramp(s))+"예요. 기준과 "+m(Math.abs(ramp(s)-s.cm*.12))+" 차이 나요."),
      s=>pair("최소 수평거리",m(s.cm*.12),"계산한 거리",m(ramp(s))),hill,"1∶12는 이 문제의 조건이에요. 실제 설계에는 현지 기준을 확인해요."),
    step("두 직선","기울기 대신 각을 빼요","두 길이 만나는 작은 각을 찾아요. 각 길이 수평선과 이루는 각을 구한 뒤 큰 각에서 작은 각을 빼요.",
      s=>answer(slider(s,"first","첫 길",0,35)+slider(s,"second","둘째 길",40,80),deg(s.second)+" − "+deg(s.first)+" = "+deg(s.second-s.first)),
      s=>pair("첫 기울기",f(tan(s.first)),"둘째 기울기",f(tan(s.second))),hill)
  ]);

  const treeH=(s,e=0)=>10*tan(s.look+e)+(s.mode?1.5:0);
  function survey(s){
    const g=board(),a=s.look;
    if(s.mode===2){
      const A=[-215,-85],B=[-15,-85],T=polar(200,a,A),Q=[185,75];
      g.path([A,B,T,A],red);g.path([B,Q,T],gold);g.path([B,T],"solid thick");
      [A,B,T,Q].forEach((p,i)=>g.dot("mark"+i,p));
      g.label([-115,-125],"10 m");g.label([175,115],"새 관측점");
    }else{
      const scale=Math.min(34,270/treeH(s,s.bias)),u=scale*5,y=-125,v=y+treeH(s)*scale,E=[-u,y+(s.mode?1.5*scale:0)];
      g.path([[-u-50,y],[u+65,y]],"solid");
      g.path([[u,y],[u,v-10]],"solid thick");
      for(let j=0;j<3;j++){
        const w=Math.min(16+j*6,(v-y)*.24);
        g.path([[u-w,v-(j+1)*w*.8],[u,v-j*w*.8],[u+w,v-(j+1)*w*.8],[u-w,v-(j+1)*w*.8]],"acc thick");
      }
      g.path([E,[u,E[1]]],"mute");g.path([E,[u,v]],gold);
      if(s.bias)g.path([E,[u,y+treeH(s,s.bias)*scale]],"bad");
      g.path([[-u,y],E],"solid thick");g.dot("eye",E);
      g.label([0,y-36],s.mode?"거리 10 m":"그림자 10 m");
    }
    return g.scene;
  }
  more(KEEP["survey"],{init:{mode:1,look:45,bias:1},goals:[["높이 오차와 삼각형 그물",0]],steps:[
    step("현장 실습","나무에서 다음 지점까지 재요","평지에서 나무를 재고 지도를 만들어요. 그림자 끝에서는 땅부터, 눈으로 볼 때는 눈높이 1.5 m부터 재요.",
      s=>answer(choose(s,"mode","측량 방법",["그림자","눈높이","그물"])+slider(s,"look",s.mode===2?"왼쪽 각":"올려다본 각",20,75)+(s.mode===2?"":slider(s,"bias","각도 오차",-3,3)),
        s.mode===2?"두 변이 각각 10 m인 삼각형에서 남은 변을 구해 다음 삼각형의 밑변으로 써요.":"10 × tan "+deg(s.look)+(s.mode?" + 1.5":"")+" ≈ "+m(treeH(s))+"예요. 큰 각에서 같은 오차를 줘 봐요."),
      s=>s.mode===2?pair("같은 두 변","각 10 m","공유한 변",m(20*sin(s.look/2))):pair("계산 높이",m(treeH(s,s.bias)),"오차 크기",m(Math.abs(treeH(s,s.bias)-treeH(s)))),survey)
  ]});

  // A에서 출발하는 두 변의 길이와 끼인각으로 화면 좌표를 정해요.
  const third=(b,c,a)=>Math.sqrt(b*b+c*c-2*b*c*cos(a));
  const ships=(s,e=0)=>third(8,6,s.course+e);
  const roots=s=>[1,-1].map(sign=>8*cos(30)+sign*Math.sqrt(s.side**2-16));
  const lawData=s=>[
    [7,9,s.corner],[10*sin(50)/sin(130-s.alpha),10,s.alpha],[6,8,s.included],
    s.data?[6,8,60]:[10*sin(50)/sin(70),10,60],[8,roots(s)[0],30],[8,6,s.course],
    [4,6,Math.acos(Math.max(-1,Math.min(1,(52-s.last**2)/48)))/D]
  ][s.step];
  function triangle(s){
    const g=board(255,170),i=s.step,[b,c,a]=lawData(s);
    if(i===6&&(s.last<=2||s.last>=10)){
      [4,6,s.last].forEach((n,j)=>{const y=90-j*90;g.path([[-180,y],[-180+30*n,y]],[red,gold,"solid thick"][j]);g.label([220,y],String(n));});
      return g.scene;
    }
    const scale=Math.min(i===4?30:Infinity,385/(Math.max(c,b*cos(a))-Math.min(0,b*cos(a))),245/(b*sin(a)));
    const A=[-(Math.min(0,b*cos(a))+Math.max(c,b*cos(a)))*scale/2,-b*sin(a)*scale/2],B=polar(c*scale,0,A),T=polar(b*scale,a,A);
    g.path([A,B],gold);g.path([A,T],red);g.path([B,T],"solid thick");
    g.arc(32,a,0,"solid",A);
    if(i===0||i===2)g.path([T,[T[0],A[1]],A],"mute");
    if(i===1||i===3&&!s.data)g.arc(32,-50,180,"acc",B);
    if(i===4){
      const q=polar(roots(s)[1]*scale,0,A);
      g.arc(s.side*scale,130,-155,"mute",T);g.path([T,q],"acc thick");g.dot("alt",q,"acc");
    }
    if(i===5){
      const q=polar(b*scale,a+s.miss,A);
      if(s.miss)g.path([A,q,B],"bad");
      for(const [x,y] of [T,B]){
        g.path([[x-20,y],[x+20,y],[x+12,y-10],[x-12,y-10],[x-20,y]],"solid thick");
        g.path([[x,y],[x,y+32],[x+15,y+5],[x,y+5]],gold);
        g.path([[x-26,y-16],[x-10,y-19],[x+8,y-15],[x+25,y-18]],"acc");
      }
      g.label([A[0],A[1]-42],"항구");
    }else{
      g.label([A[0],A[1]-40],"A "+deg(a));
      g.label([B[0],B[1]-40],i===1||i===3&&!s.data?"B 50°":"B");
      g.label([T[0],T[1]+40],"C");
    }
    [A,B,T].forEach((q,j)=>g.dot("v"+j,q,j?"acc":"sun",5));
    return g.scene;
  }
  const SINLAW=lesson("sinlaw","비스듬한 삼각형 풀기","재기 힘든 한 변을 다른 변과 각으로 찾아요.","사인 법칙 코사인 법칙 삼각형 조건 배 거리",
    {corner:65,alpha:60,included:90,data:0,method:0,side:5,course:60,miss:2,last:8},[
    step("높이 긋기","직각이 없어도 높이를 찾아요","텐트 꼭대기 C에서 바닥까지 줄을 내려요. AC가 7이면 높이는 7 × sin A예요. A가 둔각이면 바닥을 연장해요.",
      s=>answer(slider(s,"corner","각 A",35,125),"AB가 9이므로 넓이는 9 × 높이 ÷ 2예요."),
      s=>pair("높이",f(7*sin(s.corner)),"넓이",f(31.5*sin(s.corner))),triangle),
    step("사인 법칙","변과 맞은편 각을 짝지어요","같은 높이를 두 쪽에서 구하면 AC × sin A = BC × sin B예요. <b>사인 법칙</b>에 따라 AC/sin B = AB/sin C도 성립해요.",
      s=>answer(slider(s,"alpha","각 A",30,95),"AB가 10이면 AC = 10 × sin 50° ÷ sin "+deg(130-s.alpha)+"예요."),
      s=>pair("각 C",deg(130-s.alpha),"AC",f(lawData(s)[0])),triangle),
    step("코사인 법칙","직각에서 얼마나 벌어졌나요?","두 변 6과 8 사이의 각이 A예요. <b>코사인 법칙</b>은 BC² = 6² + 8² − 2 × 6 × 8 × cos A예요.",
      s=>answer(slider(s,"included","끼인각",30,150),s.included===90?"cos 90°가 0이라 피타고라스 식만 남아요.":s.included<90?"양수를 빼서 BC가 10보다 짧아요.":"음수를 빼서 BC가 10보다 길어요."),
      s=>pair("빼는 값",f(96*cos(s.included)),"BC",f(third(6,8,s.included))),triangle),
    step("법칙 고르기","어떤 정보부터 쓸까요?","목표는 BC예요. 맞은편 각과 길이를 한 쌍으로 알 수 있는지, 두 변 사이의 각을 아는지 살펴봐요.",
      s=>answer(choose(s,"data","아는 것",["AB 10, A 60°, B 50°","AB 8, AC 6, A 60°"])+choose(s,"method","바로 쓸 법칙",["사인","코사인"]),
        (s.method===s.data?"맞아요. ":"다시 골라 봐요. ")+(s.data?"두 변과 끼인각을 알아요.":"C가 70°라서 AB와 짝지을 수 있어요.")),
      s=>pair("각 A","60°","BC",f(s.data?third(6,8,60):10*sin(60)/sin(70))),triangle),
    step("두 답","컴퍼스가 두 곳을 찍어요","AC는 8, A는 30°로 고정해요. C에 컴퍼스를 꽂고 BC만큼 벌리면 밑줄과 두 곳에서 만날 수 있어요.",
      s=>answer(slider(s,"side","BC",4,7,""),s.side===4?"높이 4와 같아 한 점에서만 닿아요.":"높이 4보다 길고 AC보다 짧아 B가 두 곳에 생겨요."),
      s=>pair("짧은 쪽 AB",f(roots(s)[1]),"긴 쪽 AB",f(roots(s)[0])),triangle),
    step("두 배","항구를 떠난 배가 얼마나 멀어졌나요?","배 두 척이 직선으로 8 km와 6 km를 갔어요. 두 항로 사이의 각을 조금 다르게 읽으면 거리도 달라져요.",
      s=>answer(slider(s,"course","실제 각",20,145)+slider(s,"miss","읽은 각의 오차",-5,5),"√(100 − 96 × cos "+deg(s.course+s.miss)+") ≈ "+f(ships(s,s.miss))+" km예요."),
      s=>pair("실제 거리",f(ships(s))+" km","거리 오차",f(Math.abs(ships(s)-ships(s,s.miss)))+" km"),triangle),
    step("세 막대","세 끝이 맞닿을까요?","길이가 4와 6인 막대를 벌려 봐요. 세 번째 막대는 두 길이의 차보다 길고 합보다 짧아야 해요.",
      s=>answer(slider(s,"last","세 번째 길이",1,12,""),[2,10].includes(s.last)?"세 점이 일직선에 놓여요.":s.last<2?"아무리 접어도 닿지 않아요.":s.last>10?"곧게 펴도 모자라요.":"2보다 크고 10보다 작아 삼각형이 돼요."),
      s=>pair("가능한 길이","2 초과 10 미만","삼각형",s.last>2&&s.last<10?"가능":"불가능"),triangle)
  ]);

  function turns(s){
    return [[s.a,s.b],[s.a,s.b],[s.twice,s.twice],[s.phase,45],[s.whole/2,s.whole/2],[30,45],[s.base,s.plus?180:90]][s.step];
  }
  function rotation(s){
    const [a,b]=turns(s),i=s.step,g=board(245,175),r=130,p=g.wheel(a+b,r),q=polar(r,a);
    g.arc(45,a,0,gold);g.arc(66,b,a,red);
    g.path([O,q],"sun");g.dot("first",q,"sun",5);
    g.path([[p[0],0],p],red);
    if(i===4)g.path([[q[0],0],q],gold);
    if(i===1||i===5){
      const foot=polar(r*cos(b),a);
      g.path([O,foot,p],"solid thick");g.dot("foot",foot,"dark",5);
      g.path([foot,[foot[0],p[1]],p],"mute");
      g.path([foot,[foot[0],0]],gold);
    }
    if(i===2||i===4)g.path([[r,0],p],gold);
    if(i===3){
      const y=r*sin(a),z=r*cos(a);
      g.path([[188,0],[188,y]],red);g.path([[188,y],[188,y+z]],gold);
      g.path([[215,0],[215,Math.SQRT2*p[1]]],"solid thick");
    }
    if(i===6)g.path([q,[q[0],0],O],gold);
    return g.scene;
  }
  const both=s=>slider(s,"a","첫 각 A",0,90)+slider(s,"b","더 돌릴 각 B",0,90);
  const sumHud=s=>{const [a,b]=turns(s);return pair("합",deg(a+b),"sin",f(sin(a+b)));};
  const sumSin=(a,b)=>sin(a)*cos(b)+cos(a)*sin(b);
  const sumCos=(a,b)=>cos(a)*cos(b)-sin(a)*sin(b);
  const ADDF=lesson("addf","두 각을 더하면","회전 두 번을 이어서 새 각의 높이와 가로 위치를 구해요.","덧셈정리 합 공식 배각 반각 합성",
    {a:30,b:45,twice:30,phase:30,whole:120,func:0,base:30,plus:0},[
    step("이어 돌리기","시곗바늘을 거꾸로 두 번 돌려요","오른쪽에서 A만큼, 거기서 B만큼 더 돌아요. 각은 더해지지만 두 높이를 더하면 끝점의 높이와 다를 수 있어요.",
      s=>answer(both(s),"sin A + sin B ≈ "+f(sin(s.a)+sin(s.b))+"이고 sin(A+B) ≈ "+f(sin(s.a+s.b))+"예요."),sumHud,rotation),
    step("합 공식","높이를 두 조각으로 나눠요","끝점에서 첫 반지름에 수선을 내려요. <b>덧셈정리</b>로 높이는 sin A cos B + cos A sin B, 가로는 cos A cos B − sin A sin B예요.",
      s=>answer(both(s),"높이의 두 몫은 약 "+f(sin(s.a)*cos(s.b))+", "+f(cos(s.a)*sin(s.b))+"예요."),
      s=>pair("가로",f(sumCos(s.a,s.b)),"높이",f(sumSin(s.a,s.b))),rotation),
    step("두 배각","같은 각을 두 번 더해요","B에 A를 넣으면 같은 곱이 두 번 나와요. <b>배각 공식</b>은 sin 2A = 2 sin A cos A예요.",
      s=>answer(slider(s,"twice","각 A",0,90),"cos 2A = cos² A − sin² A ≈ "+f(sumCos(s.twice,s.twice))),sumHud,rotation),
    step("한 사인","두 값을 한 줄로 합쳐요","45°에서는 사인과 코사인이 같아요. 합 공식에 넣으면 sin A + cos A = √2 sin(A+45°)예요.",
      s=>answer(slider(s,"phase","각 A",0,90),"오른쪽 두 조각의 합과 검은 선을 비교해요. 45°에서 합이 가장 커져요."),
      s=>pair("두 값의 합",f(sin(s.phase)+cos(s.phase)),"한 사인에 √2배",f(Math.SQRT2*sin(s.phase+45))),rotation),
    step("반각","각을 반으로 접어요","cos A = 1 − 2 sin²(A/2)를 거꾸로 풀어요. A가 0°에서 180° 사이면 반각의 사인은 음수가 아니에요.",
      s=>answer(slider(s,"whole","원래 각 A",0,180),"sin(A/2) = √((1 − cos A)/2) ≈ "+f(Math.sqrt((1-cos(s.whole))/2))),
      s=>pair("반각",deg(s.whole/2),"반각의 사인",f(sin(s.whole/2))),rotation),
    step("75도","30°와 45°로 값을 맞춰요","단위원의 익숙한 두 각으로 75°를 만들어요. 높이를 구할 땐 더하고 가로 위치를 구할 땐 빼요.",
      s=>answer(choose(s,"func","구할 값",["sin 75°","cos 75°"]),s.func?"cos 30° cos 45° − sin 30° sin 45° = (√6 − √2)/4":"sin 30° cos 45° + cos 30° sin 45° = (√2 + √6)/4"),
      s=>pair("합 공식",f(s.func?sumCos(30,45):sumSin(30,45)),"직접 계산",f(s.func?cos(75):sin(75))),
      s=>{const g=rotation(s),[x,y]=polar(130,75);g.W.push({p:(s.func?[O,[x,0]]:[[x,0],[x,y]]).map(xy),tone:"bad thick",over:1});return g;}),
    step("식 줄이기","0이 되는 항을 찾아요","90°나 180°를 더하면 합 공식에서 한 항이 사라져요. 원에서 ¼바퀴와 반 바퀴를 돌려 확인해요.",
      s=>answer(choose(s,"plus","더할 각",["90°","180°"])+slider(s,"base","첫 각 A",0,90),s.plus?"sin(A+180°) = −sin A예요. 높이의 부호가 바뀌어요.":"sin(A+90°) = cos A예요. 가로 좌표가 높이가 돼요."),sumHud,rotation)
  ]);
  return {RADIAN,TANG,SINLAW,ADDF};
})();
