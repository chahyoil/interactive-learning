"use strict";

// 정면에서 읽는 기록계. 눈금과 점은 같은 시간·값 변환을 써요.
SIZE.robot3Scope=[20,20,16];
ART.robot3Scope=(w,d,h,o)=>{
  const {trace,refLine,marks,unit,seconds,low,high}=o;
  const X=j=>48+400*j/(trace.length-1), Y=v=>150-116*(v-low)/(high-low);
  const label=(x,y,t,color="#415571")=>`<text x="${x}" y="${y}" style="fill:${color};font-size:${x===27&&String(t).length>4?11:14}px">${t}</text>`;
  const path=(a,color,dash="")=>`<polyline class="n" points="${pts(a.map((v,j)=>[X(j),Y(v)]))}" style="fill:none;stroke:${color};stroke-width:3;stroke-dasharray:${dash||'none'}"/>`;
  return `<g transform="translate(-234 -82)">
    <rect width="468" height="184" rx="14" style="fill:#273957"/>
    <rect x="6" y="6" width="456" height="172" rx="10" style="fill:#f7fbff"/>
    ${label(59,20,unit)}${label(267,20,"목표 ···","#ae6206")}${label(391,20,"실제 ━","#235bc8")}
    ${seq(5,j=>{
      const x=48+j*100,y=34+j*29;
      return `<path d="M${x} 34V150 M48 ${y}H448" style="stroke:#d8e2ee;stroke-width:1"/>`+
        (j%2?"":label(27,y,+((high-(high-low)*j/4).toFixed(1))))+
        label(x,164,+(seconds*j/4).toFixed(2)+(j===4?"초":""));
    }).join("")}
    ${(o.bands||[]).map(([a,b])=>`<rect x="48" y="${Y(b)}" width="400" height="${Y(a)-Y(b)}" style="fill:#54ac86;opacity:.22;stroke:none"/>`).join("")}
    ${path(refLine,"#c1780a","6 4")}${path(trace,"#235bc8")}
    ${marks.map(j=>`<path d="M${X(j)} 34V150" style="stroke:#d34e3c;stroke-dasharray:3 4"/><circle cx="${X(j)}" cy="${Y(trace[j])}" r="5" style="fill:#d34e3c;stroke:white"/>`).join("")}
  </g>`;
};

const [RESPONSE,TUNING,FEEDFWD,CASCADE]=(()=>{
  const clip=(v,b)=>Math.max(-b,Math.min(b,v)), fmt=(v,n=2)=>String(+v.toFixed(n));
  const slide=(S,key,title,min,max,step=1,u="")=>range(title,key,S[key],min,max,step,S[key]+u,min+u,max+u);
  const pick=(S,key,title,...names)=>picks(title,key,names,S[key]);
  const page=(n,h,b,controls,answer,r)=>({n,h,b:"<p>"+b+"</p>",k:"직접 해보기",controls,answer,r});
  // 한 번 계산한 결과를 조작 풀이와 그림, 계기판이 함께 읽어요.
  function build(pages,calc,draw,hud){
    let key,last;
    function read(S){
      const k=JSON.stringify(S);
      if(k!==key){ last=calc(S); key=k; }
      return last;
    }
    return pages.map(({controls,answer,...p})=>({...p,
      c:S=>ctl(controls(S,read(S)))+"<p>"+answer(S,read(S))+"</p>",
      scene:S=>draw(S,read(S)),hud:S=>hud(S,read(S))}));
  }
  function lesson(id,title,sub,key,init,goals,steps){
    return {id,title,sub,key,legend:SIM,real:"실제로는",init:()=>({step:0,...init}),goals,steps,hud:S=>steps[S.step].hud(S)};
  }
  function scope(a,target,seconds,marks=[],unit="위치 (cm)",ceiling=120){
    const r=Array.isArray(target)?target:a.map(()=>target);
    const low=Math.floor(Math.min(0,...a,...r)), high=Math.ceil(Math.max(ceiling,...a,...r));
    return {B:[part("robot3Scope","scope",-115,-115,{z:90,trace:a,refLine:r,marks,unit,seconds,low,high})],
      W:[],L:[],V:[[-140,140,0],[140,-140,0],[0,0,295]]};
  }
  function cart(g,x,flag){
    const y=85;
    g.B.push(part("bar","track",36,y,{w:444,d:68,h:8,m:"navy"}),
      {id:"cart",x:x-35,y:y-22,z:19,w:70,d:44,h:27,tone:"acc"},
      ...[-26,5].map((dx,j)=>({id:"w"+j,x:x+dx,y:y+23,z:8,w:21,d:7,h:21,...WHEEL})));
    if(flag!=null)g.B.push({id:"flag",x:flag-3,y:y-31,z:8,w:6,d:6,h:78,tone:"sun"},
      {id:"cloth",x:flag+3,y:y-31,z:62,w:36,d:5,h:24,tone:"sun"});
    return g;
  }
  function track(q,j,marks=[j]){
    const map=v=>-135+345*(v-q.min)/(q.max-q.min);
    const g=cart(scope(q.a,q.goal,8,marks),map(q.a[j]),map(q.goal));
    g.L.push(under(g.B.find(b=>b.id==="track"),"수레 "+fmt(q.a[j],1)+"cm"));
    return g;
  }
  // 위치는 cm로 기록하고 운동은 m 단위로 계산해요.
  function drive({p=12,i=0,d=4,m=1,drag=.6,load=0,delay=0,dt=.01,goal=100,start=0,limit=12}={}){
    let x=0,v=0,sum=0;
    const a=[],forces=[],N=Math.round(8/dt);
    for(let j=0;j<=N;j++){
      a.push(x*100);
      const b=Math.max(0,j-delay),e=((j>=start?goal:0)-a[b])/100;
      sum=clip(sum+e*dt,5);
      const speed=delay?(a[b]-(a[b-1]||0))/(100*dt):v;
      const terms=[p*e,i*sum,-d*speed];
      const u=clip(terms[0]+terms[1]+terms[2],limit);
      forces.push([...terms,u]);
      v+=(u-drag*v-load)*dt/m;
      x+=v*dt;
    }
    const first=f=>a.findIndex((x,j)=>j>=start&&x>=goal*f);
    const ten=first(.1),ninety=first(.9),peak=a.indexOf(Math.max(...a)),over=Math.max(0,a[peak]-goal);
    let k=N;
    while(k>=start&&Math.abs(a[k]-goal)<=goal*.05)k--;
    const settle=k===N?null:(k+1-start)*dt,rise=ninety<0?null:(ninety-ten)*dt;
    const peaks=a.map((x,j)=>x>a[j-1]&&x>=a[j+1]?j:-1).filter(j=>j>=0);
    return {a,goal,forces,dt,N,ten,ninety,peak,over,settle,rise,peaks,min:Math.min(0,...a),max:Math.max(150,goal,...a),off:goal-a[N]};
  }
  const time=t=>t==null?"미도달":fmt(t)+"초";
  const report=q=>[["상승",time(q.rise),1],["넘침",fmt(q.over/q.goal*100,1)+"%",1],["정착",time(q.settle),1]];
  more(KEEP["pid"],{init:{brake:2,cursor:60},goals:[["응답 곡선과 넘침",0],["순간마다 달라지는 세 힘",1]],
    steps:build([
      page("꼭대기","가장 멀리 간 곳을 찾아요","달리기 기록처럼 수레의 위치를 왼쪽부터 시간순으로 그렸어요. 파란 선의 가장 높은 곳이 목표보다 얼마나 높은지 봐요.",
        S=>slide(S,"brake","평지에서 브레이크 D",0,10,.5),
        (S,q)=>`최고 위치는 ${fmt(q.a[q.peak],1)}cm예요. ${q.over>.05?"100cm를 빼면 <b>"+fmt(q.over,1)+"cm</b> 넘쳤어요.":"눈에 띄는 넘침은 없어요."}`),
      page("순간의 힘","같은 순간에 세 힘을 읽어요","뒤로 3N을 당겨요. 빨간 점을 옮겨 보세요. 남은 거리 P, 쌓인 오차 I, 속도에 맞선 D가 각각 얼마씩 힘을 보탤까요?",
        S=>range("기록 시각","cursor",S.cursor,0,800,5,fmt(S.cursor/100)+"초","0초","8초"),
        (S,q)=>`세 힘을 합치고 한도를 적용하면 모터 힘은 <b>${fmt(q.forces[S.cursor][3])}N</b>이에요. 음수는 뒤로 미는 힘이에요.`)
    ],S=>drive(S.step===6?{d:S.brake}:{i:6,d:5,load:3}),
    (S,q)=>track(q,S.step===6?q.peak:S.cursor),
    (S,q)=>S.step===6?[["기록 시각",time(q.peak*q.dt),1],["넘침",fmt(q.over,1)+"cm",1]]:
      ["P","I","D"].map((t,j)=>[t,fmt(q.forces[S.cursor][j])+"N",1]))});

  const response=lesson("response","얼마나 빨리 따라갈까","목표를 바꾸고 수레의 기록에서 빠르기와 정확도를 읽어요.","계단 응답 상승 시간 정착 시간 넘침 관성 마찰 지연",
    {dest:100,jump:1,measure:0,mass:2,friction:1,lag:80,trial:0},
    [["목표와 실제 위치",0],["세 가지 시간과 거리 읽기",2],["관성과 마찰",3],["늦게 온 측정값",5]],
    build([
      page("새 목표","깃발을 옮기면 바로 닿을까요","결승선을 옮겨도 달리던 선수가 순간이동할 수는 없어요. 목표는 주황색, 실제 위치는 파란색이에요. 수레는 출발 0.5초 뒤에 그렸어요.",
        S=>slide(S,"dest","깃발 위치",40,140,10,"cm"),(S,q)=>`0.5초 뒤 목표에서 실제 위치를 빼면 <b>${fmt(q.goal-q.a[50],1)}cm</b>예요.`),
      page("계단 응답","주황색 선이 껑충 뛰어요","목표가 계단 한 칸처럼 바뀐 뒤 실제 값이 따라가는 모습을 <b>계단 응답</b>이라고 해요. 가로 한 칸은 2초예요.",
        S=>slide(S,"jump","목표가 바뀌는 때",0,3,.5,"초"),(S,q)=>`시계가 ${time(q.ninety*.01)}를 가리킬 때 처음 90cm에 닿아요. 기다린 ${S.jump}초는 응답 시간에서 빼요.`),
      page("눈금 읽기","처음 닿으면 끝일까요","<b>상승 시간</b>은 10%에서 90%까지 걸린 시간이에요. <b>정착 시간</b>은 출발부터 목표의 ±5% 안에 들어가 기록 끝까지 머물 때까지예요.",
        S=>pick(S,"measure","빨간 점으로 표시할 곳","상승","넘침","정착"),
        (S,q)=>[time(q.ninety*.01)+"에서 "+time(q.ten*.01)+"를 빼요.","최고점이 100cm보다 "+fmt(q.over,1)+"cm 높아요.",time(q.settle)+"부터 초록 띠 안에 머물러요."][S.measure]),
      page("관성","짐을 더 실으면 어때요","빈 수레보다 짐을 실은 수레는 속도를 바꾸기 어려워요. 이렇게 움직임을 유지하려는 성질을 <b>관성</b>이라고 해요.",
        S=>slide(S,"mass","수레와 짐의 질량",1,5,.5,"kg"),(S,q)=>`첫 힘은 12N으로 같아요. 처음 가속도는 12를 질량으로 나눈 <b>${fmt(12/S.mass)}m/s²</b>예요.`),
      page("마찰","속도에 비례해 붙잡아요","바퀴가 빨리 돌수록 더 세게 붙잡는 마찰을 넣어요. 흔들림을 줄여 주지만 너무 크면 목표에 다가가는 시간도 길어져요.",
        S=>slide(S,"friction","초속 1m에서 마찰력",0,12,1,"N"),(S,q)=>`초속 0.5m라면 ${S.friction/2}N이에요. 상승 시간은 ${time(q.rise)}예요.`),
      page("지연","지난 사진으로 운전한다면","센서 소식이 늦으면 이미 지난 자리와 속도로 힘을 정해요. 이 <b>지연</b>을 늘리고 두 번째 봉우리가 어떻게 바뀌는지 보세요.",
        S=>slide(S,"lag","센서 지연",0,300,10,"ms"),(S,q)=>`0.01초씩 ${S.lag/10}칸 전을 봐요. ${q.settle==null?"8초 기록 안에 정착하지 못했어요.":time(q.settle)+" 만에 정착했어요."}`),
      page("성적표","빨리 가기와 덜 넘기기","같은 수레로 브레이크 세기만 바꿔요. 상승 시간만 보고 고를 때와 넘침을 5% 이하로 제한할 때 각각 어떤 결과를 고를까요?",
        S=>pick(S,"trial","브레이크 D","약하게","중간","강하게"),(S,q)=>`넘침 조건을 ${q.over<=5?"통과해요":"벗어나요"}. 정착 시간도 함께 비교해 보세요.`)
    ],S=>drive([{goal:S.dest},{start:S.jump*100},{},{m:S.mass},{drag:S.friction},{delay:S.lag/10},{d:[1,5,10][S.trial]}][S.step]),
    (S,q)=>{
      const marks=[[50],[q.ninety],[[q.ten,q.ninety],[q.peak],[Math.round(q.settle*100)]][S.measure],[q.ninety],[q.peak],[...q.peaks.slice(0,2)],[q.peak]][S.step];
      const j=marks.at(-1)??800,g=track(q,j,marks),b=g.B.find(b=>b.id==="cart");
      if(S.step===1)g.B[0].refLine=g.B[0].refLine.map((v,i,a)=>i/(a.length-1)*8<S.jump?0:v);
      if(S.step===2)g.B[0].bands=[[[10,90]],[[100,q.a[q.peak]]],[[95,105]]][S.measure];
      if(S.step===6)g.B[0].bands=[[95,105]];
      if(S.step===3)g.B.push(part("pack","cargo",b.x+35,85,{z:46,h:12*S.mass,text:S.mass+"kg"}));
      if(S.step===4&&S.friction)g.W.push({p:[[b.x+35,130,25],[b.x+35-S.friction*7,130,25]],arrow:1,tone:"bad",over:1});
      if(S.step===5)g.B.push(part("clock","delay",254,-65,{t:S.lag/310}));
      return g;
    },(S,q)=>report(q)));

  // 이전 위치로 P를 계산하면 감쇠 계수는 0.6-P·dt. 0에서 진폭이 유지돼요.
  const dt=.05,ku=.6/dt, period=2*Math.PI*dt/Math.acos(1-ku*dt*dt/2);
  const initial=[.6*ku,1.2*ku/period,.075*ku*period];
  const score=q=>Math.max(0,Math.round(100-2*q.over-3*Math.abs(q.off)-5*(q.settle??10)));
  const tuning=lesson("tuning","값을 맞추는 순서","흔들림에서 출발값을 찾고 부하가 있는 수레로 시험해요.","PID 튜닝 한계 이득 주기 지글러 니콜스",
    {gain:5,test:10,cycle:0,term:0,brake:2,sum:0,kp:8,ki:2,kd:2},
    [["P만 넣어 보기",0],["진폭과 주기",1],["경험 규칙으로 시작하기",3],["점수로 확인하기",6]],
    build([
      page("P부터","한 번에 한 손잡이만 돌려요","라디오 주파수를 찾듯 하나씩 돌려 봐요. 이번 모형은 0.05초 전의 위치를 보고 밀어요. 먼저 I와 D를 꺼 둬요.",
        S=>slide(S,"gain","P",1,10), (S,q)=>`90cm까지 ${time(q.ninety*dt)} 걸려요. P를 키우면 첫 봉우리도 달라져요.`),
      page("한계 이득","봉우리 높이가 같아질까요","흔들림이 줄지도 커지지도 않는 경계의 P를 <b>한계 이득</b>이라고 해요. 첫 봉우리와 마지막 봉우리를 비교해요.",
        S=>slide(S,"test","P",6,18), (S,q)=>`봉우리가 ${fmt(q.a[q.peaks[0]],1)}cm에서 ${fmt(q.a[q.peaks.at(-1)],1)}cm로 바뀌어요. ${S.test===12?"거의 같은 높이예요.":S.test<12?"점점 낮아져요.":"점점 높아져요."}`,
        "일부러 흔들어 보는 시험은 위험할 수 있어요. 여기서는 힘 제한이 없는 가상 수레만 써요."),
      page("주기 재기","봉우리 사이를 재요","P를 12로 맞췄어요. 같은 움직임이 한 번 되풀이되는 시간이 <b>주기</b>예요. 빨간 두 점 사이의 시간을 세어 봐요.",
        S=>pick(S,"cycle","재는 구간","한 주기","두 주기","세 주기"),(S,q)=>`${fmt((q.peaks[S.cycle+1]-q.peaks[0])*dt)}초를 ${S.cycle+1}로 나누면 약 ${fmt((q.peaks[S.cycle+1]-q.peaks[0])*dt/(S.cycle+1))}초예요.`),
      page("처음 값","흔들림으로 출발값을 잡아요","지글러와 니콜스의 경험 규칙이에요. 한계 이득의 60%를 P로 잡고, 주기 약 1.81초를 써서 I와 D를 정해요. 세 값을 함께 넣은 기록이에요.",
        S=>pick(S,"term","계산을 볼 값","P","I","D"),S=>`${["12 × 0.6","P × 2 ÷ 주기","P × 주기 ÷ 8"][S.term]} ≈ <b>${fmt(initial[S.term])}</b>예요. 이 값에서 다시 조절해요.`),
      page("D로 제동","출렁임을 줄여요","경험 규칙의 P와 I를 두고 D만 바꿔요. 수레가 빨리 다가올수록 브레이크를 세게 걸어요.",
        S=>slide(S,"brake","D",0,10,.5),(S,q)=>`넘침은 ${fmt(q.over,1)}cm예요. 너무 느려지지 않았는지 상승 시간도 보세요.`),
      page("I로 보정","당기는 힘을 이겨 내요","P는 12, D는 6으로 두고 뒤에서 2N을 당겨요. I를 0에서 올려서 시간이 지나도 남던 오차를 줄여 보세요.",
        S=>slide(S,"sum","I",0,12,.5),(S,q)=>`8초 뒤 오차는 ${fmt(q.off)}cm예요. ${S.sum?"처음에 많이 쌓이면 지나칠 수 있어요.":"멈추려면 P가 2N을 내야 해서 약 16.7cm가 남아요."}`),
      page("점수 도전","2N을 이기고 85점을 넘겨요","100점에서 넘침 1cm마다 2점, 마지막 오차 크기 1cm마다 3점, 정착 1초마다 5점을 빼요. 미정착은 50점을 빼요.",
        S=>slide(S,"kp","P",4,20)+slide(S,"ki","I",0,12)+slide(S,"kd","D",0,10),
        (S,q)=>score(q)>=85?"성공! 같은 점수로 더 빨리 갈 수 있을까요?":q.over>5?"D를 키우거나 I를 줄여 보세요.":"마지막 오차와 정착 시간을 함께 줄여 보세요.")
    ],S=>{
      const [p,i=0,d=0]=[[S.gain],[S.test],[12],initial,[initial[0],initial[1],S.brake],[12,S.sum,6],[S.kp,S.ki,S.kd]][S.step];
      return drive({p,i,d,dt,delay:1,limit:Infinity,load:S.step>=5?2:0});
    },(S,q)=>{
      const marks=S.step===2?[q.peaks[0],q.peaks[S.cycle+1]]:S.step===1?[q.peaks[0],q.peaks.at(-1)]:[S.step>=5?q.N:q.peak];
      const g=track(q,marks.at(-1),marks);
      if(S.step===2)g.B.push(part("clock","period",247,-55,{t:(S.cycle+1)/4}));
      if(S.step>=3){
        const text=S.step===6?String(score(q)):["P","I","D"][S.step===3?S.term:S.step===4?2:1];
        g.B.push(part("chip","controller",247,-55,{text,m:S.step===6?"green":"sun"}));
      }
      return g;
    },(S,q)=>S.step===6?[["점수",score(q)+"점",1],["끝 오차",fmt(q.off)+"cm"],["정착",time(q.settle)]]:report(q)));

  // 승강기. 2초 동안 반 코사인 경로로 1m를 올라가요.
  function lift(S){
    const s=S.step,m=s===1?S.kg:2, estimate=s===6?S.guess:s===4?1.5:m;
    const gravity=[1,1,S.gravity,1,1,S.mix!==0,1][s];
    const predict=[0,1,0,S.predict,1,S.mix!==0,1][s];
    const feedback=[1,1,1,1,S.correct,S.mix!==1,1][s];
    let x=0,v=0;
    const a=[],ref=[],forces=[],w=Math.PI/2;
    for(let j=0;j<=400;j++){
      const t=j/100,r=t<2?(1-Math.cos(w*t))/2:1,vr=t<2?w*Math.sin(w*t)/2:0,ar=t<2?w*w*Math.cos(w*t)/2:0;
      a.push(x*100); ref.push(r*100);
      const f=estimate*(9.8*gravity+ar*predict),fix=feedback*(60*(r-x)+18*(vr-v));
      forces.push([f,fix]);
      v+=((f+fix)/m-9.8)*.01;
      x+=v*.01;
    }
    const err=a.map((v,j)=>Math.abs(ref[j]-v)),j=[S.instant,0,400,50,150,err.indexOf(Math.max(...err)),400][s];
    return {a,ref,j,m,forces,err,estimate};
  }
  const feed=lesson("feedfwd","미리 알고 밀기","짐을 들어 올릴 때 계획한 힘과 나중에 고치는 힘을 나눠 봐요.","피드포워드 되먹임 중력 보상 가속도 모델",
    {instant:40,kg:2,gravity:0,predict:1,correct:0,mix:0,guess:1.5},
    [["오차가 생기기 전",0],["중력과 가속도",1],["되먹임과 합치기",4],["질량을 잘못 알 때",6]],
    build([
      page("늦은 출발","움직인 뒤에야 쫓아가요","친구의 발을 보고 따라 걸으면 첫발이 늦어요. 짐의 무게만 받치고, 높이나 속도가 어긋나야 힘을 더하는 <b>되먹임</b>을 살펴봐요.",
        S=>range("시각","instant",S.instant,0,200,5,time(S.instant/100),"0초","2초"),(S,q)=>`목표는 ${fmt(q.ref[q.j],1)}cm, 짐은 ${fmt(q.a[q.j],1)}cm에 있어요.`),
      page("필요한 힘","출발할 힘을 먼저 구해요","무게를 받치는 힘에 속도를 높일 힘을 더해요. 이렇게 계획을 보고 미리 힘을 주는 방식을 <b>피드포워드</b>라고 해요.",
        S=>slide(S,"kg","짐의 질량",1,4,.5,"kg"),(S,q)=>`처음 가속도는 약 1.23m/s²예요. ${q.m} × (9.8 + 1.23) ≈ <b>${fmt(q.forces[0][0],1)}N</b>이에요.`),
      page("중력 보상","멈춰 있어도 힘이 필요해요","2kg 짐을 가만히 들려면 아래로 당기는 중력만큼 위로 밀어야 해요. 이 힘을 미리 넣고 뺄 때 끝 높이를 비교해요.",
        S=>pick(S,"gravity","미리 받치는 힘","없음","19.6N"),(S,q)=>`4초 뒤 ${fmt(q.a[400],1)}cm예요. ${S.gravity?"무게를 미리 받치면 작은 오차로도 버텨요.":"높이가 처져야 되먹임이 무게를 받쳐요."}`),
      page("변화 예고","멈추기 전에는 힘을 덜 줘요","무게를 받치는 힘은 그대로 둬요. 위로 빨라질 때는 더 밀고, 위로 가면서 느려질 때는 덜 밀도록 계획을 넣어 보세요.",
        S=>pick(S,"predict","가속도 반영","끄기","켜기"),(S,q)=>`미리 주는 힘은 0.5초에 ${fmt(q.forces[50][0])}N, 1.5초에 ${fmt(q.forces[150][0])}N이에요.`),
      page("모르는 짐","예상보다 무거우면 고쳐요","1.5kg으로 알고 힘을 줬는데 실제 짐은 2kg이에요. 센서로 높이와 속도를 보고 모자란 힘을 보태 보세요.",
        S=>pick(S,"correct","되먹임","끄기","켜기"),(S,q)=>`1.5초의 오차 크기는 ${fmt(q.err[150],1)}cm예요. ${S.correct?"처짐을 줄여도 조금 남아요.":"부족한 힘을 고칠 길이 없어 계속 내려가요."}`,"바닥이나 모터 한도 없이 힘의 차이만 계산해요. 큰 오차도 보이도록 세로 눈금을 바꿔요."),
      page("세 가지","같은 짐으로 견줘요","질량을 정확히 안다고 해요. 주황색 목표와 파란 기록이 가장 멀어진 순간을 찍었어요. 선이 포개지는지도 살펴보세요.",
        S=>pick(S,"mix","쓰는 힘","되먹임만","예측만","둘 다"),(S,q)=>`가장 큰 오차는 ${fmt(q.err[q.j])}cm예요. 0.01초씩 계산해서 예측이 맞아도 작은 차이가 생겨요.`),
      page("틀린 예상","너무 세게 받치면 어떻게 될까요","실제 질량은 2kg이에요. 미리 줄 힘을 구할 때만 질량을 바꿔요. 되먹임은 켜 두고 마지막에 어느 쪽으로 벗어나는지 보세요.",
        S=>slide(S,"guess","예상 질량",1,3,.1,"kg"),(S,q)=>`무게를 ${fmt(Math.abs(S.guess-2)*9.8)}N만큼 다르게 봤어요. 끝 높이는 ${fmt(q.a[400],1)}cm예요.`)
    ],lift,(S,q)=>{
      const {a,ref,j,m,forces}=q,g=scope(a,ref,4,[j],"높이 (cm)");
      const lo=g.B[0].low,hi=g.B[0].high,Z=v=>10+125*(v-lo)/(hi-lo),z=Z(a[j]);
      g.B.push(part("bar","base",80,120,{w:170,d:86,h:10,m:"navy"}),
        part("bar","rail",80,100,{w:14,d:12,h:165,m:"steel"}),
        part("bar","tray",80,134,{w:94,d:48,h:9,m:"acc",z}),
        part("pack","cargo",80,134,{z:z+9,h:18+m*6,w:60,text:m+"kg"}),
        part("bar","target",120,100,{w:54,d:10,h:6,m:"sun",z:Z(ref[j])}));
      forces[j].forEach((f,k)=>{
        const b=part("bar","force"+k,220+k*98,40-k*98,{w:48,d:44,h:3+Math.abs(f)*3,m:k?"acc":"sun"});
        g.B.push(b);g.L.push(k?above(b,"보정 "+fmt(f,1)+"N",{dy:-52}):under(b,"예측 "+fmt(f,1)+"N",{dy:52}));
      });
      return g;
    },(S,q)=>[["시각",time(q.j/100)],["오차 크기",fmt(q.err[q.j])+"cm",1]]));

  // 위치 → 속도 → 전류. 안쪽 전류 고리는 목표에 1차 지연으로 접근해요.
  function loops(S){
    const s=S.step,goal=s===0?S.place:100,cap=s===5?S.cap:s===4?S.speed:80,
      amps=s===4?S.limit:2,inner=s===2?S.inner:5,outer=50;
    let x=0,v=0,current=0,want=0,I=0,peakI=0,peakV=0,peakA=0;
    const a=[],records=[];
    for(let j=0;j<=6000;j++){
      const e=goal-x;
      if(j%outer===0){
        const next=I+(s>=5?e*.05:0),raw=2*e+next;
        if(!(s===6&&S.guard&&Math.abs(raw)>cap&&raw*e>0))I=next;
        want=clip(2*e+I,cap);
        peakI=Math.max(peakI,Math.abs(I));
      }
      if(j%inner===0)current+=.65*(clip((want-v)*.09,amps)-current);
      peakV=Math.max(peakV,Math.abs(v));peakA=Math.max(peakA,Math.abs(current));
      if(j%10===0){a.push(x);records.push([want,v,current,I]);}
      v+=(100*current-.8*v)*.001;
      x+=v*.001;
    }
    const j=s===3?S.when:s===1?S.tick:s===0?0:Math.round(a.indexOf(Math.max(...a)));
    return {goal,a,j,rec:records[j],peakI,peakV,peakA,over:Math.max(0,Math.max(...a)-goal),inner};
  }
  const cascade=lesson("cascade","겹겹이 제어하기","수레를 세우라는 주문이 속도와 모터 전류로 바뀌는 길을 따라가요.","캐스케이드 위치 속도 전류 포화 적분 와인드업",
    {place:30,tick:20,inner:5,when:100,speed:60,limit:1,cap:30,guard:0},
    [["세 고리의 순서",0],["계산 주기와 목표 전달",2],["속도와 전류의 한도",4],["적분 쌓임 막기",6]],
    build([
      page("위치와 속도","남은 거리가 속도를 정해요","정류장에 가까워지면 천천히 가죠. 바깥 고리가 남은 거리를 보고 속도를 주문하고 안쪽 고리가 그 속도를 맞추는 <b>다단 제어</b>예요.",
        S=>slide(S,"place","목표 위치",10,100,10,"cm"),(S,q)=>`출발할 때 남은 거리의 두 배를 주문해요. 초속 80cm가 한도라서 첫 주문은 초속 ${q.rec[0]}cm예요.`),
      page("전류까지","속도를 바꾸는 힘은 어디서 올까요","원하는 속도에서 실제 속도를 빼요. 이 차이로 모터에 흘릴 <b>전류</b>를 정해요. 전류가 반대면 제동을 걸 수 있어요.",
        S=>range("출발 뒤","tick",S.tick,0,200,5,time(S.tick/100),"0초","2초"),(S,q)=>`속도 차는 초속 ${fmt(q.rec[0]-q.rec[1],1)}cm, 흐르는 전류는 ${fmt(q.rec[2])}A예요.`),
      page("계산 주기","안쪽은 몇 번이나 고칠까요","바깥에서 다음 주문을 내기 전에 안쪽이 빨리 따라가야 해요. 위치는 50ms마다 고쳐요. 전류를 고치는 간격을 늘려 보세요.",
        S=>pickN("전류 조절 간격","inner",[5,10,50,200],S.inner,"ms"),(S,q)=>`1초에 위치는 20번, 전류는 ${1000/S.inner}번 고쳐요. 넘침은 ${fmt(q.over,1)}cm예요.`,"계산을 자주 하는 것만으로는 부족해요. 실제 전류도 바뀐 주문에 빠르게 따라가야 해요."),
      page("주문 전달","바깥의 답이 안쪽의 목표예요","시계를 옮겨 위치 고리가 속도 고리에 어떤 값을 건네는지 읽어 보세요. 주문과 실제 속도가 다르면 안쪽에서 다시 고쳐요.",
        S=>range("기록 시각","when",S.when,0,300,5,time(S.when/100),"0초","3초"),(S,q)=>`남은 ${fmt(100-q.a[q.j],1)}cm로 정한 주문은 초속 ${fmt(q.rec[0],1)}cm, 실제는 초속 ${fmt(q.rec[1],1)}cm예요.`),
      page("두 한도","주문과 전류에 한도를 둬요","속도 주문을 잘라도 실제 속도는 천천히 바뀌어요. 전류까지 작게 제한하면 출발할 때와 멈출 때 낼 수 있는 힘도 줄어요.",
        S=>slide(S,"speed","속도 주문 한도",20,100,10,"cm/s")+slide(S,"limit","전류 한도",.5,3,.5,"A"),(S,q)=>`실제 속력은 최고 ${fmt(q.peakV,1)}cm/s, 전류 크기는 최고 ${fmt(q.peakA)}A예요.`),
      page("적분 쌓임","못 가는 동안 주문이 쌓여요","위치 고리에 I를 더해요. 속도 주문이 한도에 걸려도 남은 거리를 계속 쌓는 현상을 <b>와인드업</b>이라고 해요.",
        S=>slide(S,"cap","속도 주문 한도",20,80,10,"cm/s"),(S,q)=>`I가 더하는 속도의 크기가 최대 ${fmt(q.peakI,1)}cm/s예요. 도착해도 이 값이 남아 지나칠 수 있어요.`),
      page("쌓임 막기","한도 밖으로 더 밀 때만 쉬어요","속도 주문이 한도를 넘고 적분이 그쪽으로 더 쌓일 때만 덧셈을 쉬어요. 반대쪽으로 풀리는 덧셈은 그대로 둬요.",
        S=>pick(S,"guard","초속 80cm 한도에서","계속 쌓기","조건부로 쌓기"),(S,q)=>`적분이 보탠 속력은 최대 ${fmt(q.peakI,1)}cm/s예요. 목표를 ${fmt(q.over,1)}cm 지나쳤어요.`)
    ],loops,(S,q)=>{
      const g=scope(q.a,q.goal,6,[q.j]),n=S.step===0?2:3;
      const nodes=seq(n,k=>part("chip","loop"+k,100+(k-(n-1)/2)*165,90,{text:["cm","cm/s","A"][k],fs:18,m:["sun","teal","violet"][k]}));
      nodes.forEach((b,k)=>{
        g.B.push(b);g.L.push(under(b,["위치 "+fmt(q.a[q.j],1),"주문 "+fmt(q.rec[0],1),"전류 "+fmt(q.rec[2])][k]));
        if(k)g.W.push(link(nodes[k-1],b,{flow:go2(k===2?q.inner/100+.4:1.4),arrow:1}));
      });
      if(S.step===2)g.B.push(part("clock","cycle",300,-65,{t:q.inner/210}));
      if(S.step>=5)g.B.push(part("bar","integral",302,-48,{h:4+q.peakI*.55,m:S.step===6&&S.guard?"green":"bad"}));
      return g;
    },(S,q)=>[["목표",q.goal+"cm"],["넘침",fmt(q.over,1)+"cm",1],["6초 뒤",fmt(q.a.at(-1),1)+"cm"]]));

  // 기존 수레와 같은 질량과 막대 길이. 레일 끝 또는 수평에서 기록을 멈춰요.
  function pole(S){
    const timing=S.step===6,interval=timing?S.interval/5:2,lag=timing?S.latency/5:0;
    const gain=timing?45:S.angleGain,rad=Math.PI/180;
    let x=0,v=0,t=6*rad,w=0,u=0,reason="",end=6;
    const a=[],history=[];
    for(let j=0;j<=1200;j++){
      history.push([x,v,t,w]);
      if(j%4===0)a.push(t/rad);
      if(j===1200)break;
      if(j%interval===0){
        const [pos,speed,angle,rate]=history[Math.max(0,j-lag)];
        u=clip(2*pos+4*speed+gain*angle+10*rate,15);
      }
      const c=Math.cos(t),s=Math.sin(t),q=(u+.05*w*w*s)/1.1;
      const alpha=(9.8*s-c*q)/(.5*(4/3-.1*c*c/1.1));
      v+=(q-.05*alpha*c/1.1)*.005; w+=alpha*.005;
      x+=v*.005;t+=w*.005;
      if(Math.abs(t)>=Math.PI/2||Math.abs(x)>=2.2){
        reason=Math.abs(t)>=Math.PI/2?"막대가 누웠어요":"레일 끝에 닿았어요";
        end=(j+1)*.005;t=clip(t,Math.PI/2);a.push(t/rad);break;
      }
    }
    return {x,t,a,end,reason,gain,peak:Math.max(...a.map(Math.abs)),initial:gain*6*rad};
  }
  more(KEEP["balance"],{init:{interval:10,latency:50,angleGain:45},goals:[["제어 주기와 시간 지연",0],["되먹임 방향과 이득 한계",1]],
    steps:build([
      page("늦은 신호","드물게 볼 때와 늦게 볼 때","6도에서 시작해요. <b>주기</b>는 다시 미는 힘을 정할 때까지의 간격이고, <b>지연</b>은 그때 보는 사진이 찍힌 뒤 지난 시간이에요.",
        S=>slide(S,"interval","제어 주기",5,250,5,"ms")+slide(S,"latency","사진 지연",0,200,5,"ms"),
        (S,q)=>q.reason?time(q.end)+" 만에 "+q.reason+".":"6초 동안 가장 많이 기운 각도는 "+fmt(q.peak,1)+"도예요."),
      page("이득 한계","거꾸로 밀거나 너무 세게 밀면","기운 각도에 곱하는 값이 <b>이득</b>이에요. 음수면 처음에 반대로 밀어요. 주기 10ms에서 첫 힘이 모터 한도에 닿는 값도 찾아봐요.",
        S=>slide(S,"angleGain","각도 이득",-50,200,5),
        (S,q)=>`첫 주문은 ${fmt(q.initial)}N이에요. 15N을 6도에 해당하는 약 0.105라디안으로 나누면 이득 약 ${fmt(15/(Math.PI/30),1)}에서 한도에 닿아요.`,
        "첫 힘이 한도에 닿는 값과 균형이 무너지는 경계는 달라요. 다른 세 이득과 지연도 균형에 영향을 줘요.")
    ],pole,(S,q)=>{
      const g=cart(scope(q.a,0,q.end,[q.a.length-1],"각도 (도)",Math.max(10,q.peak)),35+q.x*76);
      g.B[0].low=-g.B[0].high;
      const x=35+q.x*76,tx=x+100*Math.sin(q.t),tz=51+100*Math.cos(q.t);
      g.B.push(rod("pole",[x,51],[tx,tz],{y:108,t:12,width:12,tone:"sun"}),
        {id:"pin",x:x-9,y:121,z:42,w:18,d:6,h:18,...WHEEL,tone:"dark"},
        {id:"bob",x:tx-11,y:121,z:tz-11,w:22,d:8,h:22,...WHEEL,tone:"bad"});
      g.L.push(under(g.B[1],q.reason||"6초 뒤 "+fmt(q.a.at(-1),1)+"도"));
      return g;
    },(S,q)=>[["처음 힘",fmt(clip(q.initial,15))+"N",1],["기록 길이",time(q.end)],["최대 기울기",fmt(q.peak,1)+"도",1]])});
  return [response,tuning,feed,cascade];
})();
