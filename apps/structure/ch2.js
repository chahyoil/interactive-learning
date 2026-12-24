"use strict";
SIZE.structure2Section=[140,100,180];
ART.structure2Section=(w,d,h,o)=>{
  const f=h/10,m=MAT.acc;
  let s=o.flange?cube(0,0,0,w,d,f,m)+cube(0,d*.375,f,w,d/4,h-2*f,MAT.steel)+cube(0,0,h-f,w,d,f,m):cube(0,0,0,w,d,h,m);
  if(o.mark) s+=line([[w,-15,h/2],[w,d+15,h/2]],MAT.navy[2],2,'stroke-dasharray="6 4"')+onR(0,h-5,d,5,w,MAT.sun[1])+onR(0,0,d,5,w,MAT.bad[1]);
  return s;
};

SIZE.structure2Beam=[460,56,250];
ART.structure2Beam=(w,d,h,o)=>{
  const {mode,drop,thick,rise,force}=o,tip=mode===2,fixed=mode===1,split=mode===3;
  const span=w-50,m=mat(o);
  const height=t=>{
    const u=split?t*2%1:t,v=tip?t:2*Math.min(u,1-u);
    const shape=tip?v*v*(3-v)/2:fixed?v*v*(3-2*v):v*(3-v*v)/2;
    return 112+rise*4*t*(1-t)-drop*shape;
  };
  let s="";
  for(const t of (tip?[0]:split?[0,.5,1]:[0,1])){
    const x=25+t*span;
    s+=cube(x-25,-9,0,50,d+18,9,MAT.steel);
    if(fixed||tip) s+=cube(x-(t?0:24),-5,9,24,d+10,120+thick,MAT.navy);
    else s+=cube(x-16,0,9,32,d,86,MAT.steel)+cube(x-21,-3,95,42,d+6,9,MAT.navy)+cyl(x,d/2,104,13,8,MAT.sun);
  }
  const edge=(y,z)=>seq(41,i=>[25+span*i/40,y,height(i/40)+z]);
  s+=pg([...edge(0,thick),...edge(d,thick).reverse()],m[0])+pg([...edge(d,thick),...edge(d,0).reverse()],m[1]);
  s+=onR(0,height(1),d,thick,w-25,m[2],"")+line([[25,d,112],[w-25,d,112]],MAT.navy[2],2,'stroke-dasharray="6 5"');
  for(const t of (tip?[1]:split?[.25,.75]:[.5])){
    s+=pg([[0,0],[-16,22],[-6,22],[-6,44+force*3],[6,44+force*3],[6,22],[16,22]].map(([u,v])=>[25+span*t+u,d/2,height(t)+thick+3+v]),MAT.sun[1]);
  }
  return s;
};

SIZE.structure2Column=[190,88,360];
ART.structure2Column=(w,d,h,o)=>{
  const {end,bow,brace,side,depth,crush}=o,x=w*.35,y=d/2,H=h-70,m=mat(o);
  const offset=t=>bow*(brace?Math.sin(2*Math.PI*t):end===1?1-Math.cos(Math.PI*t/2):Math.sin(Math.PI*t)**(end===2?2:1));
  const edge=(u,v)=>seq(41,i=>[x+offset(i/40)+side*u/2,y+depth*v/2,26+H*i/40]);
  let s=cube(x-43,0,0,86,d,12,MAT.steel);
  const joint=(X,z,lock)=>lock?cube(X-36,5,z,72,d-10,14,MAT.navy):cyl(X,y,z,17,14,MAT.sun);
  s+=joint(x,12,end!==0);
  s+=line([[x,y,26],[x,y,h-44]],MAT.navy[1],2,'stroke-dasharray="5 5"');
  s+=pg([...edge(1,-1),...edge(1,1).reverse()],m[2])+pg([...edge(-1,1),...edge(1,1).reverse()],m[1]);
  if(crush) s+=line([[-.5,0],[0,9],[-.15,17],[.5,27]].map(([u,v])=>[x+u*side,y+depth/2,33+v]),MAT.navy[2],3);
  if(brace) s+=cube(w-25,y-14,0,25,28,h-44,MAT.navy)+cube(x,y-10,17+H/2,w-x,20,18,MAT.teal);
  const X=x+offset(1);
  return s+joint(X,h-44,end===2)+cube(X-34,6,h-30,68,d-12,10,MAT.steel);
};

const [SECTMOD,DEFLECT,STIFFTUNE,BUCKLE,SLENDER]=(()=>{
  const f=v=>Number(v.toFixed(2)).toLocaleString("ko-KR");
  const slider=(label,min,max,step,unit)=>(v)=>range(label,"v",v,min,max,step,v+unit,min+unit,max+unit);
  const pick=(label,...list)=>v=>picks(label,"v",list,v);
  function lesson(id,title,sub,key,model,draw,rows){
    const get=S=>model(S.step,S.v,S.u);
    return {id,title,sub,key,legend:SIM,acts:{},
      init:()=>({step:0,v:rows[0][3],u:0,values:rows.map(r=>[r[3],0])}),
      enter:S=>{[S.v,S.u]=S.values[S.step];},
      changed:S=>{S.values[S.step]=[S.v,S.u];},
      goals:rows.map(([n,h],i)=>[h,i]),
      steps:rows.map(([n,h,b,start,input,solve,r],i)=>({
        n,h,k:"직접 해보기",b:`<p>${b}</p>`,r,
        c:S=>ctl(input(S.v,S.u))+`<p>${solve(get(S),S.v,S.u)}</p>`,
        scene:S=>draw(get(S),i)
      })),
      hud:S=>get(S).hud};
  }
  // cm, cm⁴, cm³. 1 kN·m / cm³ = 1,000 MPa
  function section(i,v){
    let b=6,h=12,M=3,flange=false;
    if(!i&&!v) [b,h]=[12,6];
    if(i===1||i===4) h=v;
    if(i===2) b=v;
    if(i===3) M=v;
    if(i>=5){
      flange=v===2;
      [b,h]=[[16,5],[5,16],[10,20]][v];
    }
    const I=(b*h**3-(flange?7.5*16**3:0))/12,Z=2*I/h,stress=1000*M/Z;
    return {b,h,M,I,Z,stress,flange,hud:[["I",f(I)+" cm⁴",1],["S",f(Z)+" cm³",0],["최대 응력",f(stress)+" MPa",1]]};
  }
  function cut(a,i){
    const block=part("structure2Section","cut",-125,0,{w:i?120:190,d:a.b*9,h:a.h*9,flange:a.flange,mark:i>=2});
    const value=i<2?a.I:i===2?a.Z:a.stress;
    const meter=part("bar","meter",150,0,{h:8+value*(i<2?.07:i===2?.7:2.6),m:i<3?"teal":"sun"});
    return {B:[block,meter],L:[under(block,`${a.b} × ${a.h} cm`),above(meter,f(value)+(i<2?" cm⁴":i===2?" cm³":" MPa")),under(meter,i<2?"단면 이차모멘트":i===2?"단면계수":"최대 응력")],V:[[150,0,220],[-125,0,190]]};
  }
  const shapes=pick("폭 × 높이 (cm)","16 × 5","5 × 16","I형");
  const sect=lesson("section-modulus","단면 모양이 힘을 정해요","같은 양의 재료를 어디에 놓아야 휨에 유리할까요?","단면 이차모멘트 단면계수 휨응력 I형",section,cut,[
    ["돌려 보기","자를 세우면 뭐가 달라질까요?","자를 눕혔다 세우듯 보를 돌려 봐요. 위에서 누를 때 단면이 휨에 버티는 정도를 <b>단면 이차모멘트 I</b>로 비교해요.",0,pick("단면 방향","눕히기","세우기"),
      a=>`넓이는 72 cm² 그대로예요. I는 눕혔을 때의 <b>${a.I/216}배</b>예요.`],
    ["높이와 I","높이를 세 번 곱해요","직사각형은 폭 b와 높이 h로 <b>I = b × h³ ÷ 12</b>를 구해요. 폭은 6 cm예요.",12,slider("높이 h",6,18,1," cm"),
      a=>`6 × ${a.h}³ ÷ 12 = <b>${f(a.I)} cm⁴</b>예요. cm를 네 번 곱했어요.`],
    ["가장자리","가운데에서 얼마나 멀까요?","휠 때 응력은 가운데 점선에서 0이고 위아래 끝에서 가장 커요. I를 끝까지 거리로 나눈 값이 <b>단면계수 S</b>예요.",6,slider("폭 b",4,12,1," cm"),
      a=>`높이 12 cm의 절반은 6 cm예요. S = ${f(a.I)} ÷ 6 = <b>${a.Z} cm³</b>예요.`],
    ["응력 계산","모멘트를 S로 나눠요","가장자리의 <b>휨응력</b> 크기는 M ÷ S예요. 휨모멘트 M을 바꾸고 S는 144 cm³로 두세요.",3,slider("휨모멘트 M",1,8,1," kN·m"),
      a=>`단위를 맞추면 ${a.M} × 1,000 ÷ 144 ≈ <b>${f(a.stress)} MPa</b>예요.`,"1 kN·m는 1,000,000 N·mm이고 1 cm³는 1,000 mm³예요. 1 N/mm²가 1 MPa예요."],
    ["두 배 높이","I와 S는 다르게 늘어요","폭은 6 cm, M은 3 kN·m예요. 높이를 6 cm에서 12 cm까지 올려 응력이 얼마나 줄어드는지 보세요.",6,slider("높이",6,12,1," cm"),
      a=>`처음보다 I는 ${f(a.I/108)}배, S는 ${f(a.Z/36)}배예요. 응력은 처음의 <b>${f(3600/a.Z)}%</b>예요.`],
    ["I형 단면","가운데를 덜어 내면 어떨까요?","넓이가 80 cm²인 세 단면이에요. <b>I형</b>은 위아래에 두께 2 cm인 판을 놓고 가운데를 폭 2.5 cm로 이어요.",2,shapes,
      a=>`${a.flange?"바깥에서 빈 곳을 빼요. (10 × 20³ − 7.5 × 16³)":"("+a.b+" × "+a.h+"³)"} ÷ 12 ≈ <b>${f(a.I)} cm⁴</b>예요.`],
    ["같은 무게","응력이 가장 작은 단면을 찾아요","재료와 길이가 같고 M은 3 kN·m예요. 세 단면 중 가장자리 응력이 가장 작은 것을 찾아보세요.",0,shapes,
      a=>`3,000 ÷ ${f(a.Z)} ≈ <b>${f(a.stress)} MPa</b>예요. ${a.flange?"I형의 S가 가장 커서 응력이 가장 작아요.":"재료를 위아래로 더 보내 볼까요?"}`,"여기서는 위에서 누를 때의 휨만 비교해요. 얇은 판이 구겨지는지도 따로 살펴야 해요."]
  ]);
  // kN, m, GPa, cm⁴ → mm
  function beam({P=6,L=4,E=200,I=400,mode=0,rise=0,width=1,height=1,limit=400,focus=""}={}){
    const span=mode===3?L/2:L;
    const delta=1e5*P*span**3/([48,192,3,48][mode]*E*I),net=delta-rise;
    return {P,L,E,I,mode,rise,width,height,delta,net,focus,allow:L*1000/limit,
      hud:[["하중",P+" kN",0],["I",f(I)+" cm⁴",0],["처짐",f(delta)+" mm",1]]};
  }
  function beamScene(a){
    const scale=a.E===10||a.P===1?2.7:4;
    const b=part("structure2Beam","beam",0,0,{w:170+74*a.L,d:50*a.width,thick:25*a.height,mode:a.mode,force:a.P,drop:a.delta*scale,rise:a.rise*scale,m:a.E===10?"card":"acc"});
    return {B:[b],L:[above(b,a.focus||["양끝 받침","양끝 고정","한쪽 끝 고정","두 구간"][a.mode],{tone:"sun"}),under(b,`${a.L} m · ${a.rise?"중앙 높이 변화 "+f(-a.net):"처짐 "+f(a.delta)} mm`,{dy:b.w/4+44})],V:[[-260,0,215],[260,0,0]]};
  }
  const load=slider("가운데 하중 P",1,12,1," kN");
  const check=a=>`처짐 ${f(a.delta)} mm로 <b>${a.delta<=a.allow?"예시 한도 안에 들어와요":"예시 한도를 넘어요"}</b>.`;
  const def=lesson("deflection","처짐 계산","양끝을 받친 보의 가운데를 눌러요. 그림은 처짐을 확대했어요.","처짐 탄성계수 허용 처짐 PL³",
    (i,v)=>beam([
      {focus:["P = 6 kN","L = 4 m","E = 200 GPa","I = 400 cm⁴"][v]},
      {P:v},{L:v},{P:1,E:v?10:200},{I:v,height:Math.cbrt(v/400)},{limit:v},{I:v,P:7,height:Math.cbrt(v/400)},{P:v}
    ][i]),beamScene,[
    ["식 읽기","어떤 수를 곱하고 나눌까요?","빨랫줄처럼 보의 가운데가 내려간 거리가 <b>처짐</b>이에요. 양끝이 돌 수 있을 때 중앙 처짐은 <b>P × L³ ÷ (48 × E × I)</b>예요.",0,pick("기호를 짚어 보세요","P","L","E","I"),
      (a,v)=>["P는 가운데를 누르는 힘이에요.","L은 두 받침 사이 거리예요.","E는 재료의 탄성계수예요. 클수록 덜 휘어요.","I는 단면 이차모멘트예요. 클수록 덜 휘어요."][v]+` 지금은 ${a.focus}예요.`,"작게 휘고 하중을 빼면 돌아오는 보를 가정해요. 보 자체 무게는 뺐어요."],
    ["하중","힘이 두 배면 처짐도 두 배예요","길이 4 m, 강철 E = 200 GPa, I = 400 cm⁴인 예시예요. 3 kN과 6 kN을 비교해 보세요.",6,load,
      a=>`N과 mm로 맞추면 ${num(a.P*1000)} × 4,000³ ÷ (48 × 200,000 × 4,000,000) ≈ <b>${f(a.delta)} mm</b>예요.`],
    ["길이","길이를 두 배로 늘려 봐요","힘은 6 kN으로 두고 받침 사이를 벌려요. 길이 L이 식에서 세 번 곱해지는 데 주목하세요.",2,slider("받침 사이 L",2,5,.5," m"),
      a=>`2 m일 때와 비교하면 (${a.L} ÷ 2)³ = <b>${f((a.L/2)**3)}배</b>만큼 처져요.`],
    ["재료","같은 단면에 재료만 바꿔요","길이 4 m, I = 400 cm⁴에 1 kN을 걸어요. 예시 탄성계수 E는 강철 200 GPa, 목재 10 GPa예요.",0,pick("재료","강철","목재"),
      a=>`E가 ${a.E} GPa라서 강철일 때의 <b>${200/a.E}배</b>만큼 처져요.`,"목재의 탄성계수는 나무 종류와 결 방향, 습도에 따라 달라져요."],
    ["단면","I를 키워 처짐을 줄여요","강철 보에 다시 6 kN을 걸어요. 폭은 그대로 두고 높이를 바꿔 I를 400에서 800 cm⁴로 키워 보세요.",400,slider("단면 이차모멘트 I",200,800,100," cm⁴"),
      a=>`처짐은 10 × 400 ÷ ${a.I} ≈ <b>${f(a.delta)} mm</b>예요.`],
    ["한도","몇 mm까지 허용할까요?","길이의 몇 분의 일까지 처져도 되는지 정한 값을 <b>허용 처짐</b>이라고 해요. 예시 한도를 골라 보세요.",400,v=>pickN("예시 · L을 나눌 수","v",[300,400,500],v,""),
      (a,v)=>`4,000 ÷ ${v} ≈ ${f(a.allow)} mm예요. ${check(a)}`,"한도는 나라와 기준, 용도마다 달라요."],
    ["고쳐 보기","10 mm 안에 들어오게 해요","하중이 7 kN으로 늘었어요. 길이 4 m에서 예시 한도 L ÷ 400을 지키는 가장 작은 I를 찾아보세요.",400,slider("I",400,600,20," cm⁴"),
      a=>check(a)+(a.I===480?" 480 cm⁴가 보기 중 가장 작아요.":a.I>480?" 한 칸씩 줄여 봐요.":" I를 키워 봐요.")],
    ["문틈","문 위에 얼마나 남을까요?","보 아래 문틀도 보의 중앙만큼 내려간다고 해요. 처음에 문 위로 8 mm가 비어 있었다면 언제 닿을까요?",3,load,
      a=>a.delta>=8?`틈 8 mm를 다 써서 <b>문이 걸릴 수 있어요.</b>`:`틈이 8 − ${f(a.delta)} ≈ <b>${f(8-a.delta)} mm</b> 남아요.`,"처짐이 크면 문이 잘 닫히지 않거나 바닥 마감에 금이 갈 수 있어요."]
  ]);

  const fix=lesson("beam-fix","처짐을 줄이는 방법","기본 보의 처짐은 10 mm예요. 휘는 모습은 확대했어요.","보강 강성 고정 캔틸레버 솟음 비용",
    (i,v)=>beam([
      {width:v?1:2,height:v?2:1,I:v?3200:800},
      {mode:v?3:0},{mode:v},{mode:v?2:0,P:1},{mode:2,P:1,L:v},{rise:v},
      [{},{width:2,I:800},{height:2,I:3200},{mode:1}][v]
    ][i]),beamScene,[
    ["폭과 높이","같은 양을 더해도 다르게 휘어요","책을 눕히거나 세우듯 단면을 바꿔요. 길이 4 m인 직사각형 보에 6 kN을 걸고 폭이나 높이만 두 배로 키워요.",0,pick("두 배로 키울 곳","폭","높이"),
      a=>`I는 ${a.I/400}배예요. 처짐은 10 ÷ ${a.I/400} = <b>${a.delta} mm</b>예요.`],
    ["중간 받침","짧은 보 두 개로 나눠요","가운데 받침을 더하고 보를 둘로 나눠요. 각 보 한가운데에 6 kN씩 놓고 한 구간의 처짐을 비교해요.",0,pick("구간","4 m 한 개","2 m 두 개"),
      (a,v)=>`한 구간은 ${v?2:4} m예요. 처짐은 10 ÷ ${v?8:1} = <b>${a.delta} mm</b>예요.`,"원래 하중 바로 밑에 단단한 받침만 추가하면 그 자리의 처짐은 0이에요."],
    ["양끝 고정","끝이 돌아가지 않게 잡아요","4 m 보 가운데에 6 kN을 걸어요. 양끝을 단단히 고정하면 처짐 식에서 48이 192로 바뀌어요.",0,pick("양끝","회전 허용","고정"),
      (a,v)=>`10 × 48 ÷ ${v?192:48} = <b>${a.delta} mm</b>예요.`,"끝이 회전하지 않도록 연결부도 휨모멘트를 견뎌야 해요."],
    ["외팔보","한쪽 끝만 붙잡으면 어떨까요?","발코니처럼 한쪽만 고정한 보를 <b>캔틸레버</b>라고 해요. 4 m 보의 자유로운 끝에 1 kN을 걸면 처짐은 PL³ ÷ (3EI)예요.",0,pick("받침과 하중","양끝 · 중앙","외팔보 · 끝"),
      (a,v)=>`처짐은 ${f(a.delta)} mm예요. 양끝 받침과 중앙 하중 조합의 <b>${v?16:1}배</b>예요.`],
    ["돌출 길이","발코니를 짧게 줄여 봐요","외팔보 끝 하중은 1 kN이에요. 처짐을 4 mm 안으로 줄이려면 길이를 얼마까지 줄여야 할까요?",4,slider("돌출 길이",1,4,.5," m"),
      a=>`끝 처짐은 <b>${f(a.delta)} mm</b>예요. ${a.delta<=4?"목표 안에 들어왔어요.":"더 짧게 해 보세요."}`],
    ["솟음","미리 위로 올려 만들어요","양끝을 받친 보가 하중을 받으면 10 mm 처져요. 처음부터 가운데를 조금 올려 만드는 걸 <b>솟음</b>이라고 해요.",5,slider("처음 올린 높이",0,15,1," mm"),
      a=>`하중을 건 뒤 중앙은 ${a.net?`수평선보다 ${Math.abs(a.net)} mm ${a.net>0?"아래":"위"}에 있어요.`:"수평선에 닿아요."} 하중에 따른 처짐은 그대로예요.`],
    ["비용 비교","4 mm 이하로 가장 싸게 고쳐요","예시 추가 비용은 폭 두 배 20만 원, 높이 두 배 35만 원, 양끝 고정 50만 원이에요. 어느 방법이 좋을까요?",0,pick("방법","그대로","폭","높이","고정"),
      (a,v)=>`${[0,20,35,50][v]}만 원에 ${a.delta} mm예요. <b>${a.delta>4?"목표를 넘어요.":v===2?"목표를 지키는 가장 싼 방법이에요.":"더 저렴한 방법도 있어요."}</b>`]
  ]);
  // 길이는 m, 단면 치수는 cm. 좌굴 방향 하나만 계산해요.
  function column({L=4,b=6,d=6,E=200,end=0,brace=false,load=100,ratio}={}){
    const K=brace?.5:[1,2,.5][end],le=K*L,I=d*b**3/12,A=b*d,r=Math.sqrt(I/A);
    const critical=Math.PI**2*E*I*.01/le**2,limit=A*25;
    if(ratio!==undefined) load=ratio*critical/100;
    const q=load/critical,crush=load>=limit&&limit<critical;
    return {L,b,d,E,end,brace,K,le,I,A,r,critical,limit,load,q,crush,lambda:100*le/r,
      hud:[["누르는 힘",f(load)+" kN",0],["좌굴 하중",f(critical)+" kN",1],["비율",f(100*q)+"%",1]]};
  }
  function pillar(a){
    const bow=a.crush?0:Math.min(60,3*a.q/Math.max(.05,1-a.q));
    const bad=a.crush||a.q>=1;
    const col=part("structure2Column","post",-90,0,{h:130+50*a.L,side:a.b*7,depth:a.d*7,end:a.end,brace:a.brace,crush:a.crush,bow,m:bad?"bad":a.E===10?"card":"acc"});
    const bar=part("bar","ratio",155,0,{w:54,d:54,h:Math.max(3,180*Math.min(a.q,1.5)),m:bad?"bad":"sun"});
    const X=-90-.15*col.w+(a.end===1?bow:0);
    return {B:[col,bar],L:[above(col,a.brace?"중간 지지":["양끝 핀","위는 자유","양끝 고정"][a.end],{dy:-88}),under(col,`${a.L} m · ${a.b} × ${a.d} cm`,{dy:62}),above(bar,a.crush?"재료 한계":f(100*a.q)+"%",{tone:bad?"bad":"sun"}),under(bar,"좌굴 하중 대비")],
      W:[{p:[[X,0,col.h+48],[X,0,col.h-14]],tone:"bad thick",arrow:1,over:1}],V:[[-100,0,465],[200,0,0]]};
  }
  const lengths=slider("기둥 길이 L",2,6,.5," m");
  const press=slider("누르는 힘",10,150,5," kN");
  const buck=lesson("euler-buckling","기둥이 갑자기 휘는 이유","양끝을 핀으로 이은 기둥을 눌러요. 옆 휨은 확대해서 그렸어요.","오일러 좌굴 하중 압축 약축",
    (i,v,u)=>column([
      {L:u?4:1,load:v},{L:v},{E:v?10:200,load:10},{L:v,load:50},
      {b:v?8:4,d:v?4:8,load:50},{ratio:v},{load:v}
    ][i]),pillar,[
    ["눌러 보기","어느 쪽이 먼저 휠까요?","빨대를 양끝에서 누르면 옆으로 툭 휘듯, 기둥이 눌리다 옆으로 휘는 걸 <b>좌굴</b>이라 해요. 길이를 바꿔 눌러 보세요.",150,
      (v,u)=>picks("기둥","u",["짧은 1 m","긴 4 m"],u)+slider("힘",50,950,50," kN")(v),
      a=>`먼저 닿는 한계는 ${a.L===1?"재료 한계 900":"좌굴 하중 "+f(a.critical)} kN이에요. ${a.crush?"재료가 눌려 변형돼요.":a.q>=1?"좌굴 한계에 닿았어요.":"아직 그 아래예요."}`,"강철 예시로 E는 200 GPa, 눌려 영구 변형이 시작되는 응력은 250 MPa로 두었어요."],
    ["오일러 식","옆으로 휘는 한계를 구해요","곧고 가는 기둥의 <b>오일러 좌굴 하중</b>은 π² × E × I ÷ L²예요. 강철 예시 E = 200 GPa, I = 108 cm⁴예요.",4,lengths,
      a=>`단위를 맞추면 π² × 200 × 108 × 0.01 ÷ ${a.L}² ≈ <b>${f(a.critical)} kN</b>이에요.`,"1 GPa는 10⁹ N/m², 1 cm⁴는 10⁻⁸ m⁴예요. N을 kN으로 바꾸면 계수가 0.01이에요."],
    ["재료 교체","E가 작아지면 한계도 낮아져요","한 변이 6 cm인 정사각형 기둥의 길이는 4 m예요. E는 강철 200 GPa, 목재 10 GPa인 예시예요.",0,pick("재료","강철","목재"),
      a=>`좌굴 하중은 강철의 ${a.E/2}%인 <b>${f(a.critical)} kN</b>이에요. 10 kN은 이보다 ${a.q>=1?"커요":"작아요"}.`],
    ["길이 제곱","길이가 두 배면 얼마나 버틸까요?","같은 강철 기둥을 50 kN으로 눌러요. 길이를 2 m에서 4 m로 늘리면 식의 아래쪽은 몇 배가 될까요?",2,lengths,
      a=>`분모는 ${f((a.L/2)**2)}배예요. 좌굴 하중은 처음의 <b>${f(400/a.L**2)}%</b>예요.`],
    ["단면 돌리기","가는 방향으로 더 쉽게 휘어요","길이 4 m인 직사각형 기둥을 돌려요. 그림에서 휘는 방향의 두께를 세 번 곱해 I를 구해요.",0,pick("휘는 방향 두께","4 cm","8 cm"),
      a=>`I = ${a.d} × ${a.b}³ ÷ 12 ≈ ${f(a.I)} cm⁴예요. 한계는 <b>${f(a.critical)} kN</b>이에요.`,"다른 방향은 움직이지 않게 잡았어요. 두 방향이 다 열려 있으면 I가 작은 쪽으로 먼저 휘기 쉬워요."],
    ["휨 확대","조금 휜 곳이 더 휘어요","처음부터 가운데가 1 mm 벗어난 기둥을 생각해요. 힘의 작용선에서 멀어질수록 더 큰 휨모멘트가 생겨요.",80,slider("좌굴 하중 대비",50,95,5,"%"),
      (a,v)=>`처음 휨까지 합치면 1 ÷ (1 − ${v/100}) ≈ <b>${f(1/(1-a.q))} mm</b>예요.`,"처음 휨이 사인 곡선 모양이고 변형이 작을 때의 근삿값이에요."],
    ["비율 읽기","지금 힘은 한계의 몇 %일까요?","강철 기둥의 길이는 4 m예요. 누르는 힘을 좌굴 하중으로 나눈 뒤 100을 곱하세요.",100,press,
      a=>`${a.load} ÷ ${f(a.critical)} × 100 ≈ <b>${f(100*a.q)}%</b>예요. ${a.q>=1?"이론 한계를 넘었어요.":"100% 미만이어도 안전을 보장하진 않아요."}`]
  ]);

  const ends=pick("끝 조건","양끝 핀","아래만 고정","양끝 고정");
  function slenderModel(i,v){
    const a=column([{end:v},{end:v},{b:v,d:v},{L:v},{L:v,load:50},{brace:!!v,load:160},{L:6,load:120,b:v===1?7:6,d:v===1?7:6,brace:v===2}][i]);
    a.hud=[["유효 길이",a.le+" m",0],["세장비",f(a.lambda),1],["좌굴 하중",f(a.critical)+" kN",1]];
    return a;
  }
  const slim=lesson("slenderness","끝 조건과 세장비","기둥 끝을 잡는 방법으로 휘기 쉬운 정도를 바꿔요. 휨은 확대했어요.","끝 조건 유효 길이 계수 세장비 회전 반지름 압괴 가로 지지",slenderModel,pillar,[
    ["끝 잡기","어디를 붙잡아야 덜 휠까요?","낚싯대처럼 위가 자유로우면 끝도 옆으로 움직여요. 노란 핀은 회전을 허용하고 남색 고정판은 회전도 막아요.",0,ends,
      a=>`4 m 기둥의 좌굴 하중은 <b>${f(a.critical)} kN</b>이에요. 양끝 핀일 때의 ${1/a.K**2}배예요.`,"강철 E = 200 GPa, 단면 6 × 6 cm인 예시예요. 아래만 고정하면 위는 자유예요."],
    ["유효 길이","핀 기둥으로 바꿔 생각해요","같은 좌굴 하중을 내는 양끝 핀 기둥의 길이가 <b>유효 길이</b>예요. 실제 길이 L에 끝 조건에 따른 계수 K를 곱해요.",1,ends,
      a=>`K × L = ${a.K} × 4 = <b>${a.le} m</b>예요. 오일러 식에서 L 대신 이 길이를 써요.`],
    ["회전 반지름","단면의 넓이도 함께 봐요","I를 넓이 A로 나누고 제곱근을 구하면 <b>회전 반지름 r</b>이에요. 정사각형의 한 변을 바꿔 보세요.",6,slider("한 변",4,8,1," cm"),
      a=>`r = √(${f(a.I)} ÷ ${a.A}) ≈ <b>${f(a.r)} cm</b>예요. 같은 길이에선 r이 클수록 덜 가늘어요.`],
    ["세장비","길이를 반지름으로 나눠요","기둥이 얼마나 길고 가는지 나타내는 수가 <b>세장비</b>예요. 유효 길이와 r을 둘 다 cm로 맞춰요.",4,lengths,
      a=>`${a.le*100} ÷ ${f(a.r)} ≈ <b>${f(a.lambda)}</b>예요. 같은 단위끼리 나눠서 단위가 사라져요.`],
    ["먼저 올 한계","눌릴까요, 휠까요?","짧고 굵으면 눌려 부서지는 <b>압괴</b>나 재료 변형이 먼저 올 수 있어요. 강철 예시의 재료 한계 900 kN과 비교해요.",1,slider("길이",1,5,.5," m"),
      a=>`오일러 식의 값은 ${f(a.critical)} kN이에요. 두 값 중 <b>${a.critical<900?"좌굴":"재료"} 한계</b>가 낮아요.`,"250 MPa × 3,600 mm² = 900 kN이에요. 짧은 기둥에서는 오일러 식만으로 실제 강도를 구할 수 없어요."],
    ["가로 지지","중간이 밀리지 않게 잡아요","4 m 기둥을 160 kN으로 눌러요. 한가운데를 튼튼한 옆 구조물에 가로 막대로 연결해 보세요.",0,pick("가로 막대","빼기","넣기"),
      a=>`한 구간은 ${a.le} m예요. 좌굴 하중은 ${f(a.critical)} kN으로 처음의 <b>${a.brace?4:1}배</b>예요.`,"막대가 그림 속 휨 방향의 이동을 막는다고 봐요. 다른 방향에도 지지가 필요한지 확인해요."],
    ["보강 선택","길이 6 m에 120 kN을 걸어요","예시 목표는 이 방향의 좌굴 하중을 180 kN 이상으로 높이는 거예요. 단면을 키우거나 중간을 잡아 보세요.",0,pick("방법","6 cm 각재","7 cm 각재","6 cm + 지지"),
      a=>`세장비 ${f(a.lambda)}, 좌굴 하중 ${f(a.critical)} kN이에요. <b>${a.critical>=180?"예시 목표를 채웠어요.":"목표에 모자라요."}</b>`,"실제 설계에서는 초기 휨과 연결부, 다른 방향의 좌굴도 살펴요. 기준은 나라마다 달라요."]
  ]);
  return [sect,def,fix,buck,slim];
})();
