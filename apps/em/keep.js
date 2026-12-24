/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const example="설명을 위해 단순화한 예시예요.";
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const fmt=(v,d=2)=>Number(v.toFixed(d));
const disk=(id,x,y,z,r,h,tone,face="")=>({id,...CYL,x:x-r,y:y-r,z,w:r*2,d:r*2,h,tone,face});
const tag=(id,x,y,z,text,dy=-38)=>({id,x,y,z,text,dy});
const line=(p,tone="solid",arrow=0,over=0)=>({p,tone,arrow,over});
const arrow=(a,b,tone="acc")=>line([a,b],tone,1,1);
const slider=(label,key,v,a,b,u,step=1)=>range(label,key,v,a,b,step,v+u,a+u,b+u);
const tau=2*Math.PI;
// 화면 축은 왼손계. 위에서 본 반시계 방향은 +x에서 −y로 돈다.
const ring=(r,z,dir=1,start=0,span=tau)=>seq(65,i=>{
  const a=start+dir*span*i/64;
  return [r*Math.cos(a),-r*Math.sin(a),z];
});

const L1=(()=>{
  const charge=(id,x,y,q)=>disk(id,x,y,0,31,40,q>0?"sun":"acc",q>0?"+":"−");
  const force=S=>9e9*1e-6*2e-6/(S.r/100)**2;
  function pair(S){
    const d=S.r*5, sign=S.minus?-1:1, len=S.step===1?60*force(S):26;
    return {B:[charge("a",-d,0,1),charge("b",d,0,sign)],
      W:[-1,1].map(i=>arrow([i*(d+sign*42),0,20],[i*(d+sign*(42+len)),0,20],"bad")),
      V:[[-260,0,0],[260,0,0]]};
  }
  // 3 nC와 ±4 nC, 각각 관측점에서 30 cm. 1 N/C당 0.4칸.
  function field(S){
    const O=[0,0,20], E=[0,0,0], B=[disk("point",0,0,0,12,20,"dark")], W=[];
    const sources=[[-.3,0,3],[0,-.3,S.minus?-4:4]].slice(0,S.step===2?1:2);
    sources.forEach(([x,y,q],i)=>{
      B.push(charge(i?"b":"a",x*660,y*660,q));
      const k=-9*q/Math.hypot(x,y)**3, v=[k*x,k*y,0];
      const tail=O.map((a,j)=>a+.4*E[j]);
      v.forEach((a,j)=>E[j]+=a);
      W.push(arrow(tail,O.map((a,j)=>a+.4*E[j]),i?"acc":"sun"));
      if(i) W.push(line([O,[0,v[1]*.4,20],[120,v[1]*.4,20]],"mute"),arrow(O,[120,v[1]*.4,20],"bad"));
    });
    return {B,W,E};
  }
  return {id:"charge",title:"밀고 당기는 전하",sub:"전하 두 개가 주고받는 힘에서 한 점의 전기장까지 따라가요.",legend:example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{minus:0,r:S.step===1?10:15,near:0}),acts:{},
    goals:[["전하의 부호와 힘",0],["거리와 힘의 크기",1],["전기장 더하기",3],["금속 속 전자의 이동",4]],
    hud:S=>{
      if(S.step<2)return [["거리",S.r+" cm"],["힘",fmt(force(S),3)+" N",1],["방향",S.minus?"당김":"밀림"]];
      if(S.step===4)return [["가까운 끝",S.near?"음전하":"중성",1],["전체 전하","0"]];
      const {E}=field(S);
      return [["x 성분",fmt(E[0])],["y 성분",fmt(E[1])],["전기장",fmt(Math.hypot(...E))+" N/C",1]];
    },
    steps:[
      {n:"부호",k:"직접 해보기",h:"서로 밀까요, 당길까요?",
       b:"<p>전하에는 +와 −가 있어요. <b>같은 부호끼리는 밀고 다른 부호끼리는 당겨요.</b> 빨간 화살표는 각 전하가 받는 힘이에요.</p><p>왼쪽은 +1, 오른쪽은 크기가 2예요. 단위는 백만분의 1쿨롱(μC)이에요.</p>",
       c:S=>ctl(picks("오른쪽 전하","minus",["+2 μC","−2 μC"],S.minus)),scene:pair},
      {n:"거리",k:"직접 해보기",h:"두 배 멀어지면 힘은요?",
       b:"<p><b>쿨롱 법칙</b>에 따르면 힘은 두 전하의 크기를 곱한 값에 비례하고 거리의 제곱에 반비례해요. 10 cm를 20 cm로 늘리면 힘은 ¼이 돼요.</p>",
       c:S=>ctl(slider("거리","r",S.r,10,30," cm",5))+`<p>진공에서 9×10⁹ × 10⁻⁶ × 2×10⁻⁶<br>÷ ${S.r/100}² ≈ <b>${fmt(force(S),3)} N</b>이에요.</p>`,scene:pair},
      {n:"전기장",k:"개념",h:"검은 점에 +전하를 놓는다면?",
       b:"<p>+전하가 받을 힘을 전하량으로 나눈 게 <b>전기장</b>이에요. 화살표는 +에서 멀어지고 −를 향해요.</p><p>+3 나노쿨롱(3×10⁻⁹ C)에서 0.3 m 떨어진 점에선 9×10⁹ × 3×10⁻⁹ ÷ 0.3² = 300 N/C예요.</p>",scene:field},
      {n:"합성",k:"직접 해보기",h:"화살표 끝에 다음 화살표를 이어요",
       b:"<p>같은 거리의 전하를 하나 더 놓아요. 노란 화살표 끝에 파란 화살표를 옮겨 붙여요. 처음부터 끝까지 이은 <b>빨간 화살표</b>가 두 장의 합이에요.</p>",
       c:S=>ctl(picks("두 번째 전하","minus",["+4 nC","−4 nC"],S.minus))+`<p>서로 직각이라 √(300² + 400²) = 500 N/C예요. 부호를 바꾸면 방향만 달라져요.</p>`,scene:field},
      {n:"정전기 유도",k:"직접 해보기",h:"닿지 않아도 전자가 옮겨 가요",
       b:"<p>+전하를 금속에 가까이 대면 금속 속 전자가 당겨져요. 가까운 끝은 −, 전자가 부족해진 먼 끝은 +가 돼요. 이게 <b>정전기 유도</b>예요.</p><p>양이온은 제자리에 있고 전체 전하도 그대로예요.</p>",
       c:S=>ctl(picks("바깥 전하","near",["멀리","가까이"],S.near)),
       scene:S=>{
         const particle=(id,x,y,q)=>({...disk(id,x,y,14,24,10,q>0?"sun":"acc"),top:q>0?"+":"−",ts:30});
         return {B:[charge("a",S.near?-115:-255,0,1),{id:"metal",x:-40,y:-78,z:0,w:285,d:204,h:14,tone:"dark"},
           ...seq(4,i=>particle("ion"+i,i*68,-40,1)),
           ...seq(4,i=>particle("e"+i,S.near?-7+68*(i%2):i*68,S.near?26+65*Math.floor(i/2):35,-1))]};
       }}
    ]};
})();

const L2=(()=>{
  const R=S=>S.step===2?9:S.step===3?2:S.r;
  const amps=S=>S.v/R(S);
  const drift=S=>S.i/(8.5e28*1.6e-19*1e-6)*1000;
  function circuit(S){
    const parallel=S.step===3, series=S.step===2;
    const B=[{id:"cell",x:-79,y:105,z:0,w:158,d:52,h:52,face:`+  ${S.v} V  −`,tone:"dark"}], W=[];
    const path=(x,y)=>[x,y,24];
    W.push(line([path(0,130),path(-190,130),path(-190,-140),path(190,-140),path(190,130),path(0,130)],"solid thick"));
    if(parallel)W.push(line([path(-190,0),path(190,0)],"solid thick"));
    function resistor(id,x,y,r,i){
      B.push({id,x:x-53,y:y-25,z:0,w:106,d:50,h:46,face:r+" Ω",tone:"sun"});
      if(series){
        const side=Math.sign(x);
        W.push(arrow(path(side*190,-14-side*22*i),path(side*190,-14+side*22*i)));
      }else W.push(arrow(path(x-82-i*14,y),path(x-82,y)));
    }
    resistor("r1",series?-86:0,-140,series||parallel?3:S.r,parallel?S.v/3:amps(S));
    if(series||parallel)resistor("r2",series?86:0,parallel?0:-140,6,parallel?S.v/6:amps(S));
    if(S.step===4)B.push(disk("heat",0,-140,46,22,amps(S)*S.v*4,"bad"));
    return {B,W};
  }
  const volts=S=>ctl(slider("전압","v",S.v,6,18," V",3));
  return {id:"current",title:"전압과 전류",sub:"전지 하나와 저항 두 개로 전하와 에너지의 흐름을 계산해요.",legend:"이상적인 전지와 저항을 쓴 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{v:S.step===2?9:12,r:6,i:1}),acts:{},
    goals:[["물과 전기의 공통점과 차이",0],["옴의 법칙",1],["직렬과 병렬",3],["전력과 전자의 속도",5]],
    hud:S=>S.step===5?[["전류",S.i+" A"],["떠도는 속도",fmt(drift(S),3)+" mm/s",1]]:
      [["전체 저항",R(S)+" Ω"],["전체 전류",fmt(amps(S))+" A",1],...(S.step===4?[["전력",S.v*amps(S)+" W",1]]:[])],
    steps:[
      {n:"물의 비유",k:"개념",h:"전지는 펌프처럼 밀어 줘요",
       b:"<p><b>전압(V)</b>은 수압 차, <b>전류(A)</b>는 초당 흐르는 물의 양, <b>저항(Ω)</b>은 좁은 관이 흐름을 막는 정도와 닮았어요.</p><p>물은 관 밖으로 쏟을 수 있지만 여기선 회로를 닫아야 계속 흘러요. 저항에서 에너지를 내줘도 전하는 줄지 않아요.</p>",scene:circuit},
      {n:"옴의 법칙",k:"직접 해보기",h:"저항을 키우면 전류는 줄어요",
       b:"<p>초당 지나가는 전하량이 전류예요. <b>전압 = 전류 × 저항(V = IR)</b>을 이용해 화살표 길이를 계산해요.</p>",
       c:S=>ctl(slider("저항","r",S.r,3,15," Ω",3))+`<p>12 V ÷ ${S.r} Ω ${Math.abs(fmt(amps(S))-amps(S))<1e-9?"=":"≈"} <b>${fmt(amps(S))} A</b></p>`,scene:circuit},
      {n:"직렬",k:"직접 해보기",h:"한 길에서는 전류가 같아요",
       b:"<p>두 저항을 줄줄이 이으면 <b>직렬</b>이에요. 저항은 3 + 6 = 9 Ω이고 전압은 저항에 비례해 나뉘어요.</p>",
       c:S=>volts(S)+`<p>${S.v} ÷ 9 ≈ ${fmt(amps(S))} A가 둘 다 지나가요. 전압은 각각 ${S.v/3} V와 ${2*S.v/3} V예요.</p>`,scene:circuit},
      {n:"병렬",k:"직접 해보기",h:"갈림길에서는 전류를 더해요",
       b:"<p>두 끝을 함께 잇는 <b>병렬</b>에선 전압이 같아요. 3 Ω 쪽에 전류가 두 배로 흘러요.</p>",
       c:S=>volts(S)+`<p>${S.v}÷3 + ${S.v}÷6 = ${S.v/3} + ${S.v/6} = <b>${amps(S)} A</b><br>전체 저항은 ${S.v}÷${amps(S)} = 2 Ω이에요.</p>`,scene:circuit},
      {n:"전력",k:"직접 해보기",h:"1초에 열이 얼마나 날까요?",
       b:"<p>전압은 전하 1 C당 건네는 에너지예요. 전류를 곱하면 1초에 건네는 에너지인 <b>전력 P = VI</b>가 돼요. 빨간 기둥 높이로 비교해요.</p>",
       c:S=>volts(S)+`<p>${S.v} V × ${amps(S)} A = <b>${S.v*amps(S)} W</b><br>1초에 ${S.v*amps(S)} J이 열로 바뀌어요.</p>`,scene:circuit},
      {n:"전자 속도",k:"직접 해보기",h:"불이 바로 켜지는 까닭은요?",
       b:"<p>전선 곳곳에 이미 전자가 있어요. 신호는 초당 약 2억 m를 갈 수 있지만 전자는 전류 반대로 조금씩 밀려요.</p><p>단면 1 mm²인 구리선 1 mm에 자유 전자가 약 8.5×10¹⁹개라면 전하량의 크기는 약 13.6 C예요.</p>",
       c:S=>ctl(slider("전류","i",S.i,1,5," A"))+`<p>${S.i} ÷ 13.6 ≈ <b>${fmt(drift(S),3)} mm/s</b></p>`,
       legend:"위는 전류, 아래는 전자의 1초 평균 이동을 확대한 예시예요.",
       scene:S=>({B:[rod("wire",[-220,0],[220,0],{width:12,t:22,tone:"dark"}),...seq(5,i=>disk("e"+i,-130+i*83-drift(S)*160,10,8,21,32,"acc","−"))],
        W:[arrow([-130,0,122],[130,0,122],"sun"),arrow([140,0,-70],[140-drift(S)*640,0,-70])]})}
    ]};
})();

// 고리 뒷부분은 철심 뒤에, 앞부분은 철심 위에 그린다.
function turns(n,r,low,high,dir=0){
  const W=[];
  for(let i=0;i<n;i++){
    const z=n===1?low:low+i*(high-low)/(n-1);
    W.push(line(ring(r,z,1,Math.PI/4,Math.PI),"sun thick"),
      line(ring(r,z,1,5*Math.PI/4,Math.PI),"sun thick",0,1));
    if(dir&&i===n-1)W.push(line(ring(r,z,dir,-Math.PI/4-dir*.55,1.1),"acc",1,1));
  }
  return W;
}
const L3=(()=>{
  const sign=S=>1-2*S.rev;
  const reverse=S=>ctl(picks("전류","rev",["위로","아래로"],S.rev));
  function straight(S){
    const d=sign(S), W=[arrow([0,0,130-105*d],[0,0,130+105*d],"sun")];
    for(const r of [82,158]){
      for(let i=0;i<4;i++){
        const a=-Math.PI/4+(d>0?i:i+1)*Math.PI/2;
        W.push(line(ring(r,130,d,a,Math.PI/2),"acc",1,i===0||i===3?1:0));
      }
    }
    return {B:[disk("wire",0,0,-30,14,320,"dark")],W};
  }
  function coil(S){
    const d=sign(S), n=S.n, half=S.step===3?160:65+n*10;
    const B=S.step===3?[disk("core",0,0,0,44,190,"dark"),
      disk("upper",0,0,190,44,24,d>0?"bad":"acc"),
      disk("lower",0,0,-24,44,24,d>0?"acc":"bad")]:[];
    return {B,
      W:[...turns(n,82,n===1?95:20,170,d),arrow([0,0,95-d*half],[0,0,95+d*half])],
      V:[[0,0,-70],[0,0,260]]};
  }
  // I = +z, B = +x → F = −y. +y는 화면 왼쪽 아래.
  function push(S){
    const d=sign(S), b=1-2*S.flip;
    return {B:[disk("wire",0,0,-60,12,340,"dark"),...[-1,1].map(i=>({
      id:"pole"+i,x:i*190-37,y:-42,z:43,w:74,d:84,h:134,tone:i===b?"acc":"bad",face:i===b?"S":"N",fs:32}))],
      W:[arrow([0,0,110-145*d],[0,0,110+145*d],"sun"),
        ...[55,110,165].map(z=>arrow([-100*b,0,z],[100*b,0,z])),
        arrow([0,0,110],[0,-180*d*b,110],"bad")]};
  }
  return {id:"magnet",title:"전류가 만드는 자석",sub:"오른손으로 전류와 자기장, 힘의 방향을 짚어 봐요.",legend:"노랑은 전류, 파랑은 자기장이에요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{rev:0,flip:0,n:S.step===1?1:5}),acts:{},
    goals:[["직선 전선의 오른손 법칙",0],["코일 안의 자기장",2],["전자석의 두 극",3],["전선이 받는 힘",4]],
    hud:S=>S.step===0?[["전류",S.rev?"아래":"위"],["위에서 본 자기장",S.rev?"시계":"반시계",1]]:
      S.step===4?[["전류","2 A"],["힘","0.2 N"],["화면에서",S.rev===S.flip?"오른쪽 위":"왼쪽 아래",1]]:
      [["감은 수",S.n+"회"],["윗끝",S.rev?"S극":"N극",1],...(S.step===2?[["중심 자기장",fmt(S.n*4*Math.PI)+" μT",1]]:[])],
    steps:[
      {n:"직선 전선",k:"직접 해보기",h:"엄지손가락을 전류 쪽으로 세워요",
       b:"<p>자석의 N극이 힘을 받는 방향이 <b>자기장</b> 방향이에요. 전류가 흐르면 전선 둘레에 원을 그리며 생겨요.</p><p>오른손 엄지를 전류 쪽으로 두면 나머지 손가락이 감기는 쪽이에요. 위로 흐를 때 위에서 보면 반시계 방향이에요.</p>",c:reverse,scene:straight},
      {n:"한 바퀴",k:"원리",h:"전선을 둥글게 구부려요",
       b:"<p>고리 양쪽의 전류는 서로 반대로 흘러요. 양쪽에 오른손 법칙을 써 보면 고리 중심에서 두 자기장이 모두 위를 향해요.</p><p>이번엔 손가락을 <b>전류를 따라</b> 감아 보세요. 엄지가 중심의 자기장을 가리켜요.</p>",
       legend:"노란 고리 위의 짧은 화살표가 전류, 긴 화살표가 자기장이에요.",scene:coil},
      {n:"코일",k:"직접 해보기",h:"여러 바퀴의 자기장이 더해져요",
       b:"<p>전선을 여러 번 감으면 <b>코일</b>이 돼요. 반지름 5 cm인 고리에 1 A가 흐르면 중심 자기장은 약 12.57 마이크로테슬라(μT)예요.</p>",
       c:S=>ctl(slider("감은 수","n",S.n,2,10,"회"))+`<p>4π × ${S.n} ≈ ${fmt(4*Math.PI*S.n)} μT</p>`,
       legend:"간격을 무시한 공기 코일 예시예요. 그림은 간격을 벌렸어요.",scene:coil},
      {n:"전자석",k:"직접 해보기",h:"철심을 넣고 극을 바꿔 봐요",
       b:"<p>철심 속 작은 자석들이 한쪽으로 정렬되면 자기장이 더 강해져요. 전류로 만든 이 자석이 <b>전자석</b>이에요.</p><p>자기장이 나오는 끝이 N극이에요. 전류를 뒤집으면 두 극이 맞바뀌어요.</p>",
       c:S=>ctl(picks("위에서 본 전류","rev",["반시계","시계"],S.rev)),
       legend:"빨강은 N극, 파랑은 S극이에요. 긴 화살표는 철심 안의 자기장이에요.",scene:coil},
      {n:"전선의 힘",k:"직접 해보기",h:"전류와 자기장에 모두 직각이에요",
       b:"<p>오른손 검지를 전류, 중지를 N에서 S로 펴요. 엄지가 빨간 힘의 방향이에요. 0.5 T의 장에 직각인 전선 0.2 m가 받는 힘은 2 × 0.5 × 0.2 = 0.2 N이에요.</p>",
       c:S=>ctl(picks("전류","rev",["위로","아래로"],S.rev)+picks("왼쪽 자극","flip",["N","S"],S.flip)),scene:push}
    ]};
})();

const L4=(()=>{
  // N극이 아래를 향한다. 접근 시 아래로 향하는 선속 증가 → 유도장은 위로.
  const rate=S=>S.step===0?0:(1-S.mode)*S.speed;
  function magnet(S){
    const z=230-110*S.pos, d=Math.sign(rate(S));
    const B=[disk("north",0,0,z,39,56,"bad","N"),disk("south",0,0,z+56,39,56,"acc","S")];
    const W=turns(5,105,0,54,d);
    W.push(arrow([0,0,z-5],[0,0,56],"bad"));
    if(d)W.push(arrow([23,-23,15-d*48],[23,-23,15+d*48]),arrow([85,0,z+56],[85,0,z+56-30*rate(S)],"solid"));
    return {B,W,V:[[0,0,350],[0,0,-65]]};
  }
  const modes=["접근","정지","후퇴"];
  const motion=S=>ctl(picks("N극의 움직임","mode",modes,S.mode)+(S.mode===1?"":playBtn("move","움직이기",16)));
  function transformer(S){
    const B=[0,1].map(i=>({id:"rail"+i,x:-168,y:-30,z:i*200,w:336,d:60,h:30,tone:"dark"})),W=[];
    [-130,130].forEach((x,i)=>{
      B.push({id:"leg"+i,x:x-30,y:-30,z:30,w:60,d:60,h:170,tone:"dark"});
      for(const w of turns(i?S.n:5,60,50,180))W.push({...w,p:w.p.map(([a,b,z])=>[a+x,b,z])});
    });
    return {B,W,L:[tag("in",-130,0,230,"5회"),tag("out",130,0,230,S.n+"회")]};
  }
  return {id:"induction",title:"자석이 만드는 전기",sub:"코일을 지나는 자기장이 변할 때 생기는 일을 살펴봐요.",legend:"빨강은 자석의 장, 파랑은 유도 전류와 그 장이에요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{mode:S.step<2?1:0,speed:1,n:10,pos:0,reset:false}),
    // 고른 방향의 출발점으로는 움직이기를 누를 때 옮겨요.
    changed:(S,k)=>{if(k==="mode")S.reset=S.mode!==1;},
    acts:{move:(S,dt)=>{
      if(S.step===1&&S.mode===1){S.mode=0;S.pos=0;}
      if(S.reset){S.pos=S.mode===2?1:0;S.reset=false;}
      if(!rate(S))return false;
      S.pos=Math.min(1,Math.max(0,S.pos+rate(S)*dt/3));
      if(S.pos===0||S.pos===1){S.mode=1;return false;}
    }},
    goals:[["자기 선속의 변화",0],["패러데이와 렌츠의 법칙",2],["변압기 감은 수",3],["인덕션의 열",4]],
    hud:S=>S.step<3?[["자석",modes[S.mode]],["유도 전압",Math.abs(rate(S))*5+" mV",1],["전류 크기",Math.abs(rate(S))+" mA",1]]:
      S.step===3?[["입력","10 V"],["출력",2*S.n+" V",1]]:[["코일","교류"],["열이 나는 곳","냄비 바닥"]],
    steps:[
      {n:"정지",k:"개념",h:"자석을 가만히 두면 어떨까요?",
       b:"<p>고리를 통과하는 자기장의 양을 <b>자기 선속</b>이라고 해요. 닫힌 코일 위에 자석을 가만히 두면 선속이 일정해서 유도 전류가 흐르지 않아요.</p>",scene:magnet},
      {n:"변화 속도",k:"직접 해보기",h:"같은 길을 두 배 빨리 움직여요",
       b:"<p><b>패러데이 법칙</b>에 따르면 유도 전압의 크기는 감은 수에 선속 변화율의 크기를 곱한 값이에요. 이 코일에선 자석이 움직이는 동안만 전류가 흘러요.</p>",
       c:S=>ctl(slider("선속 변화율","speed",S.speed,1,3," mWb/s")+playBtn("move","가까이",16))+`<p>이동 중엔 5회 × ${S.speed} = ${5*S.speed} mV, 5 Ω이면 ${S.speed} mA예요.</p>`,
       legend:"선속이 일정한 비율로 변한다고 둔 예시예요. 자체 유도는 생략했어요.",scene:magnet},
      {n:"방향",k:"직접 해보기",h:"변화를 막는 쪽으로 흘러요",
       b:"<p><b>렌츠의 법칙</b>이에요. N극이 다가오면 코일 윗면도 N극이 되어 밀어요. 멀어지면 S극이 되어 당겨요.</p>",
       c:S=>motion(S)+`<p>${["위에서 보면 반시계로 흘러 아래쪽 선속의 증가를 막아요.","선속이 일정해 전류가 없어요.","위에서 보면 시계로 흘러 아래쪽 선속의 감소를 막아요."][S.mode]}</p>`,scene:magnet},
      {n:"변압기",k:"직접 해보기",h:"한 바퀴마다 같은 전압이 생겨요",
       b:"<p>방향이 주기적으로 바뀌는 <b>교류</b>를 왼쪽에 걸어요. 철심을 따라 변하는 선속을 두 코일이 공유해 전압의 비가 감은 수의 비와 같아요.</p>",
       c:S=>ctl(slider("출력 코일","n",S.n,2,10,"회"))+`<p>10 V × ${S.n} ÷ 5 = <b>${2*S.n} V</b></p>`,legend:"손실과 새는 자기장이 없는 이상적인 변압기예요.",scene:transformer},
      {n:"인덕션",k:"생활",h:"냄비 바닥이 직접 뜨거워져요",
       b:"<p>인덕션 아래 코일에 빠르게 바뀌는 전류를 흘려요. 변하는 자기장이 금속 냄비 바닥에 소용돌이처럼 도는 <b>와전류</b>를 만들어요.</p><p>바닥의 전기 저항 때문에 열이 나요. 자석을 움직이지 않아도 선속이 변하면 돼요.</p>",
       legend:"노란 코일 위로 냄비를 띄워 바닥의 와전류를 펼쳐 보였어요.",
       scene:()=>({B:[disk("pan",0,0,125,142,49,"dark"),rod("handle",[120,155],[250,175],{y:-14,t:28,width:25,tone:"dark"})],
         W:[...seq(6,i=>line(ring(42+15*i,0),"sun thick")),...[45,80,115].map(r=>line(ring(r,176,1,0,5.9),"bad",1,1))]})}
    ]};
})();

const L5=(()=>{
  const bands=[["전파","라디오 방송"],["마이크로파","전자레인지"],["적외선","열화상 카메라"],["가시광선","조명"],["자외선","형광 잉크 확인"],["X선","뼈 촬영"],["감마선","의료 기구 멸균"]];
  // 진행 +x, 전기장 +z, 자기장 +y. 왼손 좌표에서 z × y = +x.
  function wave(S){
    const W=[arrow([-250,0,0],[260,0,0],"solid")], B=[];
    const cycles=S.step===2?6/(300/S.f):S.step===3?1+S.band*.5:2;
    // 투과축을 −y 쪽으로 기울여 45°에서도 진행축과 겹치지 않게 한다.
    const polar=S.step===4, a=-S.angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
    function point(i,mag){
      const x=-240+480*i/192, u=83*Math.sin(tau*(cycles*i/192-S.t));
      if(polar&&x>=0)return [x,u*c*s,u*c*c];
      return mag?[x,u,0]:[x,0,u];
    }
    for(const mag of S.step===1||S.step===0?[false,true]:[false]){
      const tone=mag?"sun":"acc", p=seq(193,i=>point(i,mag));
      if(polar)W.push(line(p.slice(0,97),tone),line(p.slice(96),tone));
      else W.push(line(p,tone));
      for(let i=6;i<192;i+=12){
        const [x,y,z]=p[i];
        if(Math.hypot(y,z)>20)W.push(arrow([x,0,0],p[i],tone));
      }
    }
    if(polar){
      B.push({id:"filter",...WHEEL,axis:"x",x:-5,y:-108,z:-108,w:10,d:216,h:216,tone:"ghost",rot:-a});
      W.push(line([[0,-100*s,-100*c],[0,100*s,100*c]],"bad",0,1));
      W.forEach(w=>w.over=1);
    }
    return {B,W,V:[[-250,-94,100],[250,94,-100],[-250,94,0],[250,-94,0]]};
  }
  return {id:"wave",title:"빛도 전자기파예요",sub:"두 장이 함께 나아가는 모습에서 빛의 진동 방향까지 살펴봐요.",legend:"파랑은 전기장, 노랑은 자기장이에요. 크기는 각기 다른 눈금이에요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{t:0,f:200,band:3,angle:45}),
    changed:(S,k)=>{if(k==="band")S.band=Math.round(S.band);},
    acts:{run:(S,dt)=>{S.t=(S.t+dt*.35)%1;}},
    goals:[["세 방향의 관계",0],["진공에서 같은 박자",1],["진동수와 파장",2],["전자기파의 종류",3],["편광판의 역할",4]],
    hud:S=>S.step===2?[["진동수",S.f+" MHz"],["파장",fmt(300/S.f)+" m",1]]:
      S.step===3?[["종류",bands[S.band][0]],["쓰임",bands[S.band][1],1]]:
      S.step===4?[["기울기",S.angle+"°"],["통과한 세기",fmt(100*Math.cos(S.angle*Math.PI/180)**2,1)+"%",1]]:
      [["진행","오른쪽 아래"],["세 방향","서로 직각"],["한 주기",Math.floor(S.t*100)+"%",1]],
    steps:[
      {n:"세 방향",k:"개념",h:"두 장과 진행 방향이 직각이에요",
       b:"<p>변하는 전기장이 자기장과 연결되고, 변하는 자기장이 다시 전기장을 만들어요. 이 변화가 공간을 따라 퍼지는 게 <b>전자기파</b>예요.</p><p>오른손 검지를 파랑, 중지를 노랑에 맞추면 엄지가 진행 방향을 가리켜요.</p>",scene:wave},
      {n:"같은 박자",k:"직접 해보기",h:"한 자리에서 두 화살표를 보세요",
       b:"<p>진공을 나아가는 이 파동에서 두 장은 <b>같은 박자</b>로 흔들려요. 함께 가장 커지고 함께 0을 지나 방향을 바꿔요. 한쪽이 사라진 다음 다른 쪽이 생기는 건 아니에요.</p>",
       c:()=>ctl(playBtn("run","천천히 보기",16)),scene:wave},
      {n:"파장",k:"직접 해보기",h:"한 번 흔들릴 때 얼마나 갈까요?",
       b:"<p>1초에 흔들리는 횟수가 <b>진동수</b>, 마루에서 다음 마루까지 거리가 <b>파장</b>이에요. 속도 = 진동수 × 파장이에요.</p>",
       c:S=>ctl(slider("진동수","f",S.f,100,300," MHz",50))+`<p>진공에서 초당 약 3억 m를 가요. 300 ÷ ${S.f} = <b>${fmt(300/S.f)} m</b>예요.</p>`,
       legend:"6 m 구간의 전기장이에요. 1 MHz는 초당 백만 번이에요.",scene:wave},
      {n:"종류",k:"직접 해보기",h:"눈에 보이는 빛은 작은 일부예요",
       b:"<p>전파부터 감마선까지 모두 전자기파예요. 뒤로 갈수록 진동수가 높고 파장이 짧아요. 전파 중 마이크로파는 따로 나눠 봐요.</p>",
       c:S=>ctl(slider("종류 순서","band",S.band,0,6,""))+`<p>${bands.map(([name],i)=>i===S.band?"<mark>"+name+"</mark>":name).join(" · ")}</p>`,
       legend:"파장 차이를 줄여 순서만 나타낸 예시예요.",scene:wave},
      {n:"편광",k:"직접 해보기",h:"어느 방향으로 흔들리나요?",
       b:"<p>전기장이 한 방향으로만 흔들리는 빛을 <b>선편광</b>이라고 해요. 편광판은 빨간 선과 나란한 성분만 통과시켜요.</p>",
       c:S=>ctl(slider("편광판 각도","angle",S.angle,0,90,"°",15))+"<p>45°에선 빛의 세기가 절반이고 90°에선 빛이 막혀요.</p>",
       legend:"이상적인 편광판이에요. 파란 전기장의 진폭을 제곱하면 세기에 비례해요.",scene:wave}
    ]};
})();
startApp("em",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
