/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const fmt=(v,n=2)=>Number(v.toFixed(n)).toString();
const tag=(id,x,y,z,text,dy=-36)=>({id,x,y,z,text,dy});
const bead=(id,x,y,z,r,tone)=>({id,...WHEEL,x:x-r,y,z:z-r,w:2*r,d:5,h:2*r,tone});
const line3=(p,tone="solid",arrow=0)=>({p,tone,arrow});
// 가로 눈금을 화면과 나란히 놓아요.
const xy=(u,z)=>[u,-u,z];

const L1=(()=>{
  // 한 칸마다 머무는 양과 다음 칸으로 넘어가는 양을 따로 더해요.
  function spread(n,p){
    let a=[1];
    for(let k=0;k<n;k++) a=seq(a.length+1,i=>(a[i]||0)*(1-p)+(a[i-1]||0)*p);
    return a;
  }
  const mean=a=>a.reduce((s,v,i)=>s+i*v,0);
  const dist=S=>[S.p,.75].map(p=>spread(S.n,p));
  function paper(S){
    const B=[{id:"sheet",x:-115,y:-8,z:0,w:230,d:8,h:308},
      {id:"bath",x:-145,y:-40,z:-24,w:290,d:80,h:6,tone:"dark"},
      {id:"solvent",x:-139,y:-34,z:-18,w:278,d:68,h:18,tone:"acc"},
      {id:"lip",x:-145,y:34,z:-18,w:290,d:6,h:24},
      {id:"back",x:-145,y:-40,z:-18,w:290,d:6,h:24},
      ...[-145,139].map(x=>({id:"side"+x,x,y:-34,z:-18,w:6,d:68,h:24})),
      {id:"start",x:-110,y:0,z:31,w:220,d:1,h:2,tone:"dark"}];
    const L=[tag("base",-195,0,32,"출발선",0)];
    if(!S.step){
      B.push(bead("ink",0,1,32,10,"dark"));
      L.push(tag("inkLabel",0,0,32,"잉크",-58),tag("bathLabel",0,44,-24,"용매",56));
      return {B,L,V:[[0,0,380]]};
    }
    if(S.n){
      B.push({id:"front",x:-110,y:0,z:32+15*S.n,w:220,d:2,h:3,tone:"dark"});
      L.push(tag("edge",0,0,338,"용매 "+S.n+" cm"));
    }
    dist(S).forEach((a,j)=>{
      const x=j?45:-45;
      const edge=sign=>a.flatMap((v,i)=>v>.001?[[x+sign*38*v,32+i*15]]:[]);
      const left=edge(-1),right=edge(1);
      B.push(prism("band"+j,[[x,left[0][1]-7],...left,[x,left.at(-1)[1]+7],...right.reverse()],
        {y:2,t:1,tone:j?"sun":"acc"}));
      const z=32+15*mean(a);
      const u=x+(j?1:-1)*(5+38*Math.max(...a));
      const tail=u+(j?10:-10);
      B.push(prism("tip"+j,[[tail,z-6],[u,z],[tail,z+6]],{y:2,t:1,tone:"dark"}));
    });
    return {B,L,V:[[0,0,380]]};
  }
  const advance=S=>{S.n=S.n===16?0:S.n+1;return S.n<16;};
  return {id:"paper",title:"섞인 것 나누기",sub:"같은 잉크 속 두 색소가 종이 위에서 얼마나 멀어지는지 봐요.",
    legend:"두 성분을 나란히 펼친 예시예요. 띠의 폭은 양, 삼각형은 중심이에요.",
    init:()=>({step:0,n:0,p:.25}),enter:S=>{S.n=[0,4,0,12,12][S.step];S.p=.25;},
    acts:{advance},goals:[["종이와 용매의 역할",1],["성분이 갈라지는 까닭",2],["이동 거리 비 계산",4]],
    hud:S=>[["용매",S.n+" cm"],...dist(S).map((a,i)=>[i?"노랑":"보라",fmt(mean(a))+" cm",1])],
    steps:[
      {n:"잉크 찍기",k:"개념",h:"한 가지로 보이는 잉크예요",b:"<p>종이에 연필로 출발선을 긋고 잉크를 찍어요. 종이 끝만 액체에 닿게 해요. 잉크를 녹여 옮기는 이 액체가 <b>용매</b>예요.</p>",scene:paper,legend:"잉크 점은 용매 표면보다 높이 찍어요."},
      {n:"붙고 흐르기",k:"원리",h:"종이에 붙은 동안은 쉬어요",b:"<p>용매가 종이를 타고 올라가요. 색소는 종이에 붙었다가 다시 용매에 녹아 움직여요. 더 자주 움직인 노란색이 앞서 가요.</p><p>이렇게 속도 차이로 성분을 나누는 방법이 <b>크로마토그래피</b>예요.</p>",scene:paper},
      {n:"한 칸씩",k:"직접 해보기",h:"띠가 퍼지면서 갈라져요",b:"<p>매번 각 자리에서 보라는 ¼, 노랑은 ¾만 한 칸 올라가요. 나머지는 그 자리에 남아요.</p>",
       c:S=>ctl(act("advance",S.n===16?"처음으로":"한 칸")+playBtn("advance","이어 보기",750,1))+"<p>두 중심 사이가 <b>"+fmt(S.n*.5)+" cm</b>예요.</p>",scene:paper},
      {n:"붙는 정도",k:"직접 해보기",h:"둘이 똑같이 움직이면요?",b:"<p>보라가 용매를 따라가는 비율을 바꿔 보세요. 노랑은 매번 75%가 움직여요.</p>",
       c:S=>ctl(range("보라가 움직이는 몫","p",S.p,.15,.95,.05,pct(S.p),"잘 붙어요","잘 흘러요"))+"<p>"+(S.p===.75?"띠의 높이가 같아 분리되지 않아요.":"중심이 "+fmt(12*Math.abs(S.p-.75))+" cm 떨어져요.")+"</p>",scene:paper},
      {n:"거리 비",k:"직접 해보기",h:"출발선에서 두 번 재요",b:"<p>색소 중심까지 간 거리를 용매 맨 앞까지 간 거리로 나누면 <b>Rf</b>예요. 같은 조건에서 용매가 더 가도 이 비는 거의 같아요.</p>",
       c:S=>ctl(range("용매 거리","n",S.n,4,16,1,S.n+" cm","4","16"))+table(["색소","거리 ÷ 거리","Rf"],dist(S).map((a,i)=>[i?"노랑":"보라",fmt(mean(a))+" ÷ "+S.n,fmt(mean(a)/S.n)])),scene:paper}
    ]};
})();

const L2=(()=>{
  // 농도 단위는 mmol/L, ε는 L/(mol·cm)
  const absorb=S=>S.e*S.l*S.c/1000;
  const through=S=>100*10**(-absorb(S));
  function cell(S){
    const w=90*S.l,t=through(S);
    const B=[{id:"lamp",...CYL,x:-245,y:-34,z:0,w:68,d:68,h:110,tone:"dark"},
      {id:"bulb",...CYL,x:-239,y:-28,z:110,w:56,d:56,h:20,tone:"sun"},
      {id:"liquid",x:-w/2,y:-45,z:0,w,d:90,h:126,tone:S.c?"acc":""},
      {id:"glass",x:-w/2,y:-45,z:126,w,d:90,h:32,tone:"ghost"},
      {id:"rim",x:-w/2,y:42,z:158,w,d:3,h:4},
      {id:"rimBack",x:-w/2,y:-45,z:158,w,d:3,h:4},
      ...[-w/2,w/2-3].map((x,i)=>({id:"rimSide"+i,x,y:-42,z:158,w:3,d:84,h:4})),
      ...seq(4,i=>({id:"mark"+i,x:-w/2+6,y:45,z:34+i*24,w:i%2?12:21,d:1,h:2,tone:"dark"})),
      {id:"sensor",x:175,y:-35,z:0,w:60,d:70,h:140,tone:"dark"},
      {id:"in",x:-177,y:-10,z:60,w:177-w/2,d:20,h:40,tone:"sun"},
      {id:"out",x:w/2,y:-10,z:80-.2*t,w:175-w/2,d:20,h:.4*t,tone:"sun"}];
    return {B,L:[tag("i",-211,0,145,"100%"),tag("sample",0,0,242,(S.c?"용액 ":"용매 ")+S.l+" cm"),tag("t",205,0,190,fmt(t,1)+"%")]};
  }
  const point=(c,a)=>xy(-115+50*c,25+225*a);
  function graph(S){
    const B=[],W=[line3([point(0,1),point(0,0),point(4.6,0)])];
    const L=[tag("a",-115,115,250,"흡광도 A"),tag("c",120,-120,25,"농도",48)];
    for(let i=0;i<=4;i++){
      const [x,y,z]=point(i,i*.2);
      B.push(bead("std"+i,x,y-2,z,9,"acc"));
      W.push(line3([point(i,0),point(i,.025)]));
    }
    if(S.step>=4) W.push(line3([point(0,0),point(4,.8)],"acc"));
    if(S.step===5){
      const c=S.a/.2,[x,y,z]=point(c,S.a);
      W.push({...line3([point(0,S.a),point(c,S.a),point(c,0)],"sun",1),over:1});
      B.push(bead("unknown",x+7,y+5,z+6,7,"sun"));
      L.push(tag("read",x,y,25,fmt(c),48));
    }
    return {B,W,L};
  }
  return {id:"beer",title:"색으로 농도 재기",sub:"한 가지 파장의 빛을 비춰서 용액 속에 녹은 양을 알아봐요.",
    legend:"예시 용액이에요. 노란 빛줄기의 두께는 빛의 세기를 나타내요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{c:S.step?2:0,l:1,e:200,a:.5}),acts:{},
    goals:[["빛의 세기와 흡광도",1],["비어-람베르트 법칙",2],["검정선으로 농도 찾기",5]],
    hud:S=>S.step<3?[["농도",S.c+" mmol/L"],["흡광도",fmt(absorb(S),3),1],["통과",fmt(through(S),1)+"%"]]:S.step===5?[["흡광도",S.a],["농도",fmt(S.a/.2)+" mmol/L",1]]:[["표준 용액","5개"],["농도 범위","0~4 mmol/L"]],
    steps:[
      {n:"기준 잡기",k:"개념",h:"먼저 용매만 넣어 봐요",b:"<p>왼쪽에서 빛을 보내고 오른쪽에서 받아요. 용매만 담았을 때 받은 빛을 <b>100%</b>로 잡으면 용기와 용매의 영향을 뺄 수 있어요.</p>",scene:cell},
      {n:"흡광도",k:"직접 해보기",h:"얼마나 어두워졌나요?",b:"<p>처음 빛을 통과한 빛으로 나눈 뒤 상용로그를 취한 값이 <b>흡광도 A</b>예요. 10%만 통과하면 A는 1이에요.</p>",
       c:S=>ctl(range("농도 (mmol/L)","c",S.c,0,5,.25,S.c,"0","5"))+"<p>A ≈ log₁₀(100 ÷ "+fmt(through(S),2)+") = <b>"+fmt(absorb(S))+"</b></p>",scene:cell},
      {n:"빛의 길",k:"직접 해보기",h:"지나는 길도 중요해요",b:"<p>비어-람베르트 법칙은 <b>A = εlc</b>예요. 빛을 흡수하는 정도 ε가 200 L/(mol·cm), 농도 c가 0.002 mol/L일 때예요.</p>",
       c:S=>ctl(range("빛이 지나는 길이 l","l",S.l,.5,2,.1,S.l+" cm","짧게","길게"))+"<p>200 × "+S.l+" × 0.002 = <b>"+fmt(absorb(S))+"</b></p>",scene:cell},
      {n:"표준 용액",k:"원리",h:"농도를 아는 점부터 찍어요",b:"<p>길이를 1 cm로 고정해요. 농도를 1 mmol/L씩 높여 가며 잰 흡광도를 세로축에 표시해요.</p>",
       c:()=>table(["농도",0,1,2,3,4].map(String),[["A",0,.2,.4,.6,.8]]),scene:graph,legend:"예시 측정값이에요. 가로 한 칸은 1 mmol/L예요."},
      {n:"검정선",k:"원리",h:"점들을 잇는 선을 그려요",b:"<p>농도가 4일 때 흡광도가 0.8이에요. 원점을 지나는 이 직선의 기울기는 0.8 ÷ 4 = <b>0.2</b>예요.</p><p>농도와 측정값의 관계를 나타내는 이 선을 검정선이라고 해요.</p>",scene:graph,legend:"이상적인 예시예요. 가로축은 mmol/L 단위예요."},
      {n:"미지 시료",k:"직접 해보기",h:"선을 따라 농도를 거꾸로 읽어요",b:"<p>같은 물질을 같은 조건에서 재요. 흡광도에서 오른쪽으로 가다가 검정선을 만나면 아래로 내려가요.</p>",
       c:S=>ctl(range("측정한 A","a",S.a,.1,.7,.05,S.a,"0.1","0.7"))+"<p>"+S.a+" ÷ 0.2 = <b>"+fmt(S.a/.2)+" mmol/L</b></p>",scene:graph,legend:"노란 선은 예시 시료의 흡광도에서 농도를 찾는 길이에요."}
    ]};
})();

const L3=(()=>{
  // u → kg, km/s → m/s, m → cm
  const radius=S=>100*S.m*1.66054e-27*100000/(S.q*1.60218e-19*S.field);
  function orbit(S){
    // 화면에서 반원이 되도록 가로 투영 배율을 보정해요.
    const r=radius(S)*9, a=S.t*Math.PI;
    const at=t=>xy(-115+r*(1-Math.cos(t))/Math.sqrt(3),80+r*Math.sin(t));
    const [x,y,z]=at(a);
    const B=[{id:"source",...CYL,x:-136,y:94,z:0,w:42,d:42,h:48,tone:"dark"},
      {id:"nozzle",...CYL,x:-128,y:102,z:48,w:26,d:26,h:19},
      {...bead("ion",x,y-2.5,z,12,"sun"),face:"+",fs:16}];
    for(let i=0;i<13;i++){
      const u=-91+i*18;
      B.push(prism("plate"+i,[[u-6,-u+6],[u+11,-u-11],[u+23,-u+1],[u+6,-u+18]],
        {axis:"z",z:36,t:30,tone:"acc"}));
    }
    const W=[line3(seq(61,i=>at(Math.PI*i/60)),"acc"),[xy(-115+r/Math.sqrt(3),80),at(a)]];
    // 위로 쏜 양이온이 오른쪽으로 휘도록 화면 밖을 향하는 자기장을 표시해요.
    for(let u=-105;u<=105;u+=35){
      W.push(line3(seq(25,i=>xy(u+6*Math.cos(i*Math.PI/12),305+10*Math.sin(i*Math.PI/12)))),
        line3([xy(u-0.5,305),xy(u+0.5,305)],"solid thick"));
    }
    return {B,W,V:[xy(-140,330),xy(154,0)],L:[tag("mag",0,0,330,"자기장"),tag("recv",35,-35,36,"검출판",60),tag("entry",-115,115,0,"입구",42)]};
  }
  function peaks(S){
    const p=S.p/100, pair=S.step===5, a=pair?[p*p,2*p*(1-p),(1-p)**2]:[p,1-p];
    const B=[],L=[];
    a.forEach((v,i)=>{
      const x=160*(i-(a.length-1)/2);
      B.push({id:"peak"+i,x:x-12,y:-15,z:0,w:24,d:30,h:240*v,tone:i?"sun":"acc",grow:1},
        {id:"mass"+i,x:x-42,y:30,z:0,w:84,d:48,h:8,top:String((pair?70:35)+2*i)});
      L.push(tag("ratio"+i,x,0,240*v,fmt(v*100,2)+"%"));
    });
    return {B,L};
  }
  const run=S=>ctl(playBtn("fly","이온 보내기",16));
  return {id:"mass",title:"분자 무게 재기",sub:"자기장 속에서 이온이 그리는 반원의 크기를 재요.",
    legend:"실제 속력은 모두 100 km/s예요. 궤도 크기를 비교하려고 반원을 도는 시간은 같게 그렸어요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{t:S.step===0?0:1,m:40,q:1,field:.4,p:75}),
    acts:{fly:(S,dt)=>{S.t=S.t>=1?0:Math.min(1,S.t+dt/3);return S.t<1;}},
    goals:[["이온이 휘는 까닭",0],["궤도 반지름 계산",2],["동위원소 봉우리 읽기",4]],
    hud:S=>S.step<4?[["질량",S.m+" u"],["전하","+"+S.q+"e"],["반지름",fmt(radius(S))+" cm",1]]:[["³⁵Cl",S.p+"%"],["³⁷Cl",(100-S.p)+"%"],["봉우리",S.step===4?"2개":"3개",1]],
    steps:[
      {n:"이온 만들기",k:"개념",h:"전하를 띠면 길이 휘어요",b:"<p>분자에서 전자를 떼어 내면 양전하를 띤 입자, <b>양이온</b>이 돼요. 자기장에 수직으로 쏘면 옆으로 힘을 받아 원을 그려요.</p>",c:run,scene:orbit},
      {n:"질량",k:"직접 해보기",h:"무거울수록 멀리 닿아요",b:"<p>속도와 전하가 같으면 질량이 큰 이온일수록 덜 휘어요. u는 원자나 분자의 질량을 나타내는 단위예요.</p>",
       c:S=>ctl(range("질량 m","m",S.m,20,80,1,S.m+" u","가볍게","무겁게")+playBtn("fly","이온 보내기",16))+"<p>입구에서 검출 지점까지 "+fmt(2*radius(S))+" cm예요.</p>",scene:orbit},
      {n:"반지름",k:"직접 해보기",h:"자기장을 세게 하면요?",b:"<p><b>r = mv / (|q|B)</b>예요. 질량 m은 40 u, 속력 v는 10⁵ m/s, 전하 크기 |q|는 전자 한 개와 같아요.</p>",
       c:S=>ctl(range("자기장 B","field",S.field,.2,.6,.01,S.field+" T","약하게","세게"))+"<p>단위를 맞추면 반지름은 약<br>4.1457 ÷ "+S.field+" = <b>"+fmt(radius(S))+" cm</b>예요.</p>",scene:orbit},
      {n:"전하",k:"직접 해보기",h:"전하가 두 배면 반지름은 절반",b:"<p>전하가 클수록 더 세게 휘어요. 질량 분석기는 질량을 전하 수로 나눈 <b>m/z</b>에 따라 이온을 나눠요.</p>",
       c:S=>ctl(picks("잃은 전자 수","charge",["1개","2개","3개"],S.q-1))+"<p>m/z = 40 ÷ "+S.q+" ≈ "+fmt(40/S.q)+"</p>",scene:orbit},
      {n:"동위원소",k:"직접 해보기",h:"염소 하나에 봉우리가 둘이에요",b:"<p>같은 원소인데 중성자 수가 다른 원자를 <b>동위원소</b>라고 해요. 염소 원자 이온은 m/z 약 35와 37에 나타나요.</p>",
       c:S=>ctl(range("가벼운 염소 비율","p",S.p,20,80,1,S.p+"%","20%","80%")),scene:peaks,legend:"전하가 +1이고 검출 효율이 같은 예시예요. 높이는 상대적인 양이에요."},
      {n:"두 원자",k:"원리",h:"둘씩 짝지으면 세 봉우리예요",b:"<p>가벼운 염소와 무거운 염소가 3 대 1로 섞여 있다고 해요. 두 원자가 무작위로 짝지으면 가운데 조합은 두 가지 순서로 생겨요.</p><p>Cl₂⁺의 세 봉우리 비는 <b>3×3 대 2×3×1 대 1×1</b>, 곧 9 대 6 대 1이에요.</p>",scene:peaks,legend:"자연계 염소의 비율을 약 3 대 1로 단순화했어요."}
    ],changed:(S,k)=>{if(k==="charge") S.q=S.charge+1;}};
})();

const L4=(()=>{
  const bonds=["C=O","O–H"],freq=[1700,3300];
  function molecule(S){
    const d=90+22*Math.sin(S.phase),B=[],L=[];
    for(const j of S.step===0?[0]:[0,1]){
      const x=S.step===0?0:j?-125:125;
      B.push({...bead("left"+j,x-d/2,0,190,29,j?"acc":"dark"),face:j?"O":"C"},
        {...bead("right"+j,x+d/2,0,190,j?19:29,j?"sun":"acc"),face:j?"H":"O"});
      for(const dz of j?[0]:[-8,8]) B.push(rod("link"+j+":"+dz,[x-d/2,190+dz],[x+d/2,190+dz],{width:8,y:-9,t:7,tone:"dark"}));
      L.push(tag("bond"+j,x,0,278,bonds[j]));
    }
    return {B,L,V:[[-205,0,130],[205,0,270]]};
  }
  function scan(S){
    const sc=molecule(S),pos=n=>xy((4000-n)*.09-135,-110);
    const height=n=>freq.reduce((s,f,i)=>s+84*Math.exp(-(((n-f)/(i?260:85))**2)),0);
    const curve=n=>{const [x,y,z]=pos(n);return [x,y,z+height(n)];};
    sc.W=[line3([pos(4000),pos(1000)]),line3(seq(151,i=>curve(4000-i*20)),"acc"),line3([pos(S.nu),curve(S.nu)],"sun")];
    const [x,y,z]=curve(S.nu);
    sc.B.push(bead("probe",x,y,z,8,"sun"));
    return sc;
  }
  const elements=["수소","나트륨","리튬"],lines=[[410,434,486,656],[589],[671]];
  function spectrum(S){
    const B=[],L=[],star=S.step>=4;
    const strip=(id,z,i,abs)=>{
      B.push({id,x:-210,y:-10,z,w:420,d:10,h:65,tone:abs?"sun":"dark"});
      lines[i].forEach((n,k)=>B.push({id:id+k,x:-203+(n-400)*4/3,y:0,z,w:6,d:4,h:65,tone:abs?"dark":!star&&i===2?"bad":"sun"}));
    };
    strip("sample",130,star?S.target:S.pick,star);
    if(star) strip("ref",0,S.pick,false);
    else {
      B.push({id:"foot",...CYL,x:-260,y:18,z:0,w:64,d:64,h:12,tone:"dark"},
        {id:"burner",...CYL,x:-242,y:36,z:12,w:28,d:28,h:92},
        {id:"mouth",...CYL,x:-246,y:32,z:104,w:36,d:36,h:10,tone:"dark"},
        prism("flame",[[-228,114],[-245,124],[-252,145],[-246,169],[-240,156],[-233,181],[-236,211],[-216,182],[-205,149],[-211,126]],{y:46,t:8,tone:S.pick===2?"bad":"sun"}),
        prism("core",[[-228,119],[-238,134],[-226,164],[-218,138]],{y:55,t:2}));
    }
    L.push(tag("light",0,0,245,star?"별빛":elements[S.pick]+" 방출선"));
    if(star)L.push(tag("element",0,0,0,elements[S.pick],85));
    return {B,L};
  }
  const compare=S=>ctl(picks("비교할 원소","pick",elements,S.pick))+"<p>"+(S.target===S.pick?"선이 모두 맞아요. "+elements[S.pick]+"의 흔적이에요.":"밝은 선과 어두운 선의 자리가 달라요.")+"</p>";
  return {id:"spectra",title:"빛이 남기는 지문",sub:"결합이 흡수하는 빛과 원자가 내는 빛을 구별해 봐요.",
    legend:"결합의 진동을 느리게 그렸어요. 파수는 주변 환경에 따라 달라져요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{phase:0,nu:1700,pick:S.step===3?1:2,target:S.step===4?0:1}),
    acts:{shake:(S,dt)=>{S.phase+=dt*5;}},
    goals:[["결합과 적외선 흡수",1],["불꽃의 밝은 선",3],["별빛의 어두운 선",4]],
    hud:S=>S.step<2?[["C=O","약 1700 cm⁻¹"],...(S.step?[["O–H","약 3300 cm⁻¹"]]:[])]:S.step===2?[["파수",S.nu+" cm⁻¹"],["가까운 결합",Math.abs(S.nu-1700)<=100?"C=O":Math.abs(S.nu-3300)<=300?"O–H":"–",1]]:[["비교선 (nm)",lines[S.pick].join(" · ")],...(S.step>3?[["일치",lines[S.pick].filter(n=>lines[S.target].includes(n)).length+"개",1]]:[])],
    steps:[
      {n:"진동",k:"개념",h:"결합도 늘었다 줄어요",b:"<p>탄소와 산소를 잇는 이중 결합 C=O를 보세요. 두 원자 사이가 용수철처럼 늘었다 줄어요. 이 떨림의 박자에 맞는 적외선을 흡수할 수 있어요.</p>",c:()=>ctl(playBtn("shake","흔들어 보기",16)),scene:molecule},
      {n:"파수",k:"원리",h:"1 cm 안에 파도가 몇 개일까요?",b:"<p>빛의 파장이 1 cm에 몇 번 들어가는지를 <b>파수</b>라고 해요. 파수가 클수록 진동이 빨라요.</p><p>C=O는 약 1700, 수소 결합을 하는 O–H는 약 3300 cm⁻¹ 부근에서 빛을 흡수해요.</p>",scene:molecule},
      {n:"흡수 띠",k:"직접 해보기",h:"높이 솟은 곳을 찾아보세요",b:"<p>왼쪽부터 파수가 작아져요. 노란 점을 옮겨 좁은 봉우리와 넓은 봉우리가 어느 결합의 흔적인지 살펴봐요.</p>",
       c:S=>ctl(range("파수","nu",S.nu,1000,4000,25,S.nu+" cm⁻¹","1000","4000")),scene:scan,legend:"두 결합의 흡수를 단순화했어요. 위로 갈수록 흡수가 커요."},
      {n:"불꽃",k:"직접 해보기",h:"뜨거워진 원자가 빛을 내요",b:"<p>불꽃에서 에너지를 얻은 원자가 빛을 내놓아요. 빛을 파장별로 펼친 <b>스펙트럼</b>에서 밝은 선의 자리는 원소마다 달라요.</p>",
       c:S=>ctl(picks("불꽃에 넣은 성분","salt",["나트륨","리튬"],S.pick-1))+"<p>"+(S.pick===1?"노란빛이 약 589 nm":"붉은빛이 약 671 nm")+"에 나타나요.</p>",scene:spectrum,legend:"400~700 nm에서 대표선만 표시했어요. 가까운 선들은 합쳐 그렸어요."},
      {n:"별빛",k:"직접 해보기",h:"같은 자리에서 빛이 빠져요",b:"<p>별의 뜨거운 안쪽에서 나온 빛이 더 차가운 바깥층을 지나면 특정 파장이 약해져요. 위의 어두운 선과 아래의 밝은 선을 맞춰 보세요.</p>",c:compare,scene:spectrum,legend:"가로는 400~700 nm예요. 한 원소의 대표선만 남긴 별빛 예시예요."},
      {n:"원소 찾기",k:"직접 해보기",h:"이번 별빛에는 무엇이 있나요?",b:"<p>어두운 선이 589 nm 근처에 있어요. 불꽃에서 본 선의 자리를 떠올려 보세요.</p>",c:compare,scene:spectrum,legend:"색은 밝기 구분용이에요. 나트륨의 가까운 두 선을 하나로 그렸어요."}
    ],changed:(S,k)=>{if(k==="salt")S.pick=S.salt+1;}};
})();

const L5=(()=>{
  const rad=t=>t*Math.PI/180;
  const diff=S=>2*S.d*Math.sin(rad(S.theta));
  const angle=S=>Math.asin(S.n*S.wave/(2*S.d))*180/Math.PI;
  function planes(S){
    const B=[],W=[],L=[],gap=S.d*320;
    for(let j=0;j<(S.step?2:3);j++){
      const z=200-gap*j;
      for(let i=-3;i<=3;i++){
        const big=(i+j)%2===0;
        B.push({...CYL,id:"ion"+j+"_"+i,x:i*36-(big?21:14),y:-i*36-(big?21:14),z:z-12,w:big?42:28,d:big?42:28,h:24,tone:big?"acc":"sun"});
      }
      W.push(line3([xy(-130,z),xy(130,z)],"mute"));
      if(S.step){
        const h=120*Math.sqrt(3)*Math.tan(rad(S.theta));
        W.push({...line3([xy(-120,z+h),xy(0,z),xy(120,z+h)],j?"acc":"sun",1),over:1});
      }
    }
    if(S.step){
      W.push([xy(135,200),xy(135,200-gap)]);
      // 위쪽 산란점에서 아래 광선에 내린 두 수선 사이가 추가 경로예요.
      const t=rad(S.theta),bottom=200-gap;
      for(const sign of [-1,1]){
        const foot=xy(sign*gap*Math.sin(t)*Math.cos(t)/Math.sqrt(3),bottom+gap*Math.sin(t)**2);
        W.push({p:[xy(0,200),foot],over:1},
          {...line3([foot,xy(0,bottom)],"bad thick"),over:1});
      }
      L.push(tag("gap",158,-158,200-gap/2,"d",0),tag("theta",-100,100,200+120*Math.sqrt(3)*Math.tan(t),fmt(S.theta)+"°",-50));
    }else L.push(tag("crystal",0,0,245,"NaCl"));
    return {B,W,L};
  }
  function photo(S){
    const B=[{id:"film",x:-155,y:-10,z:0,w:310,d:10,h:310,tone:"dark"}],W=[];
    for(let i=-5;i<=5;i++) for(const sign of [-1,1]){
      if(!i||Math.abs(i)===4)continue;
      B.push(bead("spot"+i+"_"+sign,sign*25*i,1,155+22*i,Math.abs(i)===3?9:6,"sun"));
    }
    B.push(bead("stop",0,1,155,13,""));
    if(S.step===5){
      for(const sign of [-1,1]){
        const path=seq(81,i=>[215+sign*32*Math.cos(i*Math.PI/20),-55-sign*32*Math.sin(i*Math.PI/20),i*4]);
        W.push(line3(path,sign===1?"acc thick":"sun thick"));
        if(sign===1) for(let i=0;i<=80;i+=5){
          const [x,y,z]=path[i];W.push(line3([[x,y,z],[430-x,-110-y,z]],"solid"));
        }
      }
    }
    return {B,W,L:[tag("filmLabel",0,0,365,"사진 51 모식도")]};
  }
  return {id:"bragg",title:"결정 속 들여다보기",sub:"결정에 부딪혀 여러 방향으로 퍼진 X선에서 원자 배열의 단서를 찾아요.",
    legend:"빨간 두 구간을 더하면 아래층에서 더 간 거리예요.",
    init:()=>({step:0}),enter:S=>{Object.assign(S,{theta:15,d:.282,n:1,wave:.154});if(S.step===3)S.theta=angle(S);},acts:{},
    changed:(S,k)=>{if(k==="order"){S.n=S.order+1;S.theta=angle(S);}},
    goals:[["결정면 사이의 거리",0],["브래그 법칙 계산",2],["DNA 회절 무늬의 의미",5]],
    hud:S=>S.step>=4?[["시료","DNA 섬유"],["단서","X자 무늬",1]]:S.step===0?[["결정","소금"],["면 간격","약 0.282 nm"]]:[["간격 d",S.d+" nm"],["경로 차이",fmt(diff(S),4)+" nm",1],["각도 θ",fmt(S.theta,2)+"°",1]],
    steps:[
      {n:"소금 결정",k:"개념",h:"작은 이온들이 줄을 맞춰요",b:"<p>소금 결정에서는 나트륨 이온과 염화 이온이 번갈아 놓여요. 나란히 놓인 이온들을 따라 그린 평면을 <b>결정면</b>이라고 해요.</p><p>그림에서 이웃한 두 면 사이의 거리 d는 약 0.282 nm예요.</p>",scene:planes,legend:"소금 결정의 단면을 단순화했어요. 보라는 염화 이온, 노랑은 나트륨 이온이에요."},
      {n:"두 갈래",k:"원리",h:"아래쪽 길이 조금 더 길어요",b:"<p>두 층에서 흩어진 X선이 같은 방향으로 나가요. 아래층까지 간 빛은 들어갈 때와 나올 때 각각 d sinθ만큼 더 가요.</p><p>θ는 X선과 <b>결정면</b> 사이의 각도예요.</p>",scene:planes},
      {n:"파동 맞추기",k:"직접 해보기",h:"한 파장만큼 더 가게 해 봐요",b:"<p>경로 차이가 파장 λ의 정수 배면 마루끼리 겹쳐 밝아져요. 이게 <b>브래그 법칙 nλ = 2d sinθ</b>예요.</p>",
       c:S=>ctl(range("각도 θ","theta",S.theta,10,22,.1,S.theta+"°","10°","22°"))+"<p>경로 차이는 파장의 "+fmt(diff(S)/S.wave,3)+"배예요. "+(Math.abs(diff(S)-S.wave)<.0005?"거의 한 파장이에요!":"0.154 nm에 맞춰 보세요.")+"</p>",scene:planes},
      {n:"각도 찾기",k:"직접 해보기",h:"밝은 점이 생길 각도를 구해요",b:"<p>파장이 0.154 nm일 때예요. 몇 파장 차이인지 나타내는 수 n을 바꿔 보세요.</p>",
       c:S=>ctl(picks("경로 차이","order",["한 파장","두 파장"],S.n-1))+"<p>sinθ = "+S.n+" × 0.154 ÷ (2 × 0.282)<br>≈ "+fmt(Math.sin(rad(S.theta)),4)+"이므로 <b>θ ≈ "+fmt(S.theta)+"°</b>예요.</p>",scene:planes},
      {n:"사진 51",k:"역사",h:"DNA가 남긴 X자 무늬예요",b:"<p>로절린드 프랭클린과 레이먼드 고슬링이 연구한 DNA 섬유의 X선 회절 사진을 ‘사진 51’이라고 불러요.</p><p>점 하나하나는 여러 곳에서 흩어진 X선이 강하게 모인 자리예요.</p>",scene:photo,legend:"실제 사진에서 X자 무늬의 특징만 따온 모식도예요."},
      {n:"나선 구조",k:"원리",h:"무늬에서 구조를 추리해요",b:"<p>X자 무늬는 DNA가 나선처럼 감겼다는 단서였어요. 점 사이의 간격은 나선이 한 바퀴 돌 때의 높이를 알아내는 데 도움을 줬어요.</p><p>왓슨과 크릭은 1953년에 이런 자료와 화학적 단서를 모아 이중 나선 모형을 발표했어요.</p>",scene:photo,legend:"왼쪽은 회절 무늬, 오른쪽은 이중 나선을 단순화해 그린 모습이에요."}
    ]};
})();

startApp("analysis",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
