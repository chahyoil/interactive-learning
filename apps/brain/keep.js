/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const example="원리를 설명하기 위해 단순화한 예시예요.";
const warning="이 앱은 질병 진단에 쓸 수 없어요.";
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const point=(u,z)=>[u/(2*C),-u/(2*C),z];
const tag=(id,u,z,text,dy=-35)=>{const [x,y]=point(u,z);return {id,x,y,z,dy,text};};
const line=(a,tone="acc",arrow=0)=>({p:a.map(q=>point(...q)),tone,arrow,over:1});
const disc=(id,x,z,r,tone="acc",y=-6)=>({id,...WHEEL,x:x-r,y,z:z-r,w:2*r,d:12,h:2*r,tone});
// 화면에 수직으로 세운 얇은 판. 앞면 좌표를 역투영해 원과 길이를 보존해요.
function plate(id,pts,tone,y=0){
  return prism(id,pts.map(([u,h])=>[u/C+y,h+u/(2*C)+y]),{y:y-1,t:1,tone});
}
const oval=(id,u,h,rx,ry,tone,y)=>plate(id,circleP(64).map(([a,b])=>[u+2*a*rx,h+2*b*ry]),tone,y);
const rect=(id,u,h,w,d,tone,y)=>plate(id,[[u-w/2,h-d/2],[u+w/2,h-d/2],[u+w/2,h+d/2],[u-w/2,h+d/2]],tone,y);
const frame=(w,h)=>[point(-w,130-h),point(w,130+h)];
const slider=(S,key,label,max,unit,l,r,min=0)=>ctl(range(label,key,S[key],min,max,1,S[key]+unit,l,r));
const choose=(S,key,label,opts)=>ctl(picks(label,key,opts,S[key]));
const lessonState=defaults=>({init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),acts:{}});

/* 1. 막을 가로지르는 이온과 축삭을 따라가는 신호 */
const L1=(()=>{
  function membrane(S){
    const B=[],W=[],L=[tag("out",-250,235,"세포 밖",0),tag("in",-250,25,"세포 안",0)];
    // 인지질 두 층 사이에 통로를 남겨요.
    for(let j=-10;j<=10;j++){
      if(Math.abs(Math.abs(j)-5)<=1)continue;
      const x=21*j;
      for(const s of [-1,1]){
        B.push(oval("lip"+j+"_"+s,x,130+s*22,8,8,"thin",12));
        for(const dx of [-4,4])W.push(line([[x+dx,130+s*13],[x+dx,130+s*2]],"solid"));
      }
    }
    for(const i of [0,1]){
      const x=i?105:-105,active=S.step===i+1,tone=i?"sun":"acc";
      const inside=i?S.step!==2:S.step>=1,h=inside?69:191;
      for(const s of [-1,1])B.push(oval("gate"+i+s,x+s*24,130,9,34,tone,18));
      if(!active)B.push(rect("closed"+i,x,130,28,9,"dark",22));
      for(let j=-1;j<=1;j++)B.push(oval("ion"+i+"_"+j,x+j*34,h,12,12,tone,28));
      if(active)W.push(line([[x,inside?182:78],[x,inside?88:172]],tone,1));
      L.push(tag("name"+i,x,inside?25:235,i?"칼륨 +":"나트륨 +",0));
    }
    return {B,W,L,V:frame(260,130)};
  }
  // 한 칸마다 안정 전위에서 벗어난 값의 20%가 사라져요.
  function integrate(S){
    let v=-70,count=0;
    return seq(12,i=>{
      const input=i%S.gap===0?S.input:0;
      const trial=-70+(v+70)*.8+input,fire=trial>=-55;
      if(fire) count++;
      v=fire?-70:trial;
      return {input,trial,fire,v,count};
    });
  }
  function trace(S){
    const data=integrate(S),path=[[-210,60]],B=[];
    data.forEach(({input,fire,trial,v},i)=>{
      const x=-175+35*i;
      if(input) B.push(rect("in"+i,x,20,14,2*input,"dark thin",165));
      path.push([x-5,60+4*(trial+70)]);
      if(fire) path.push([x,240]);
      path.push([x+3,60+4*(v+70)]);
    });
    const W=[line([[-210,250],[-210,60],[220,60]],"mute",1),
      line([[-215,120],[220,120]],"bad"),line(path)];
    return {B,W,L:[tag("threshold",-275,120,"−55 mV",0),tag("rest",-275,60,"−70 mV",0),
      tag("time",250,16,"시간",0)],V:frame(225,132)};
  }
  const node=S=>Math.min(4,Math.floor(S.t));
  function axon(S){
    const B=[];
    for(let i=0;i<4;i++){
      const x=-180+90*i;
      B.push({id:"wrap"+i,axis:"x",p:circleP(),x:x+13,y:-30,z:70,w:64,d:60,h:60,tone:"acc"});
    }
    for(let i=0;i<5;i++) B.push({id:"node"+i,axis:"x",p:circleP(),x:-193+i*90,y:-12,z:88,w:26,d:24,h:24,tone:node(S)===i?"sun":"dark"});
    const x=-180+90*node(S);
    const spark=disc("spark",x,170,19,"sun");
    spark.p=gearP(8,.45); spark.rot=S.t*3;
    return {B:[...B,spark],W:[{p:[[x,0,146],[x,0,115]],arrow:1,tone:"sun",over:1}],
      V:[[-210,0,220],[210,0,50]],L:[{id:"coat",x:-135,y:0,z:40,dy:32,text:"말이집"}]};
  }
  function synapse(){
    const B=[plate("send",[[-232,159],[-161,159],[-120,198],[-72,204],[-54,182],[-54,78],[-72,56],[-120,62],[-161,101],[-232,101]],"acc"),
      plate("recv",[[62,42],[100,42],[132,97],[232,97],[232,163],[132,163],[100,218],[62,218]],"dark")];
    for(const h of [86,130,174]){
      B.push(plate("socket"+h,[[62,h-15],[40,h-15],[40,h-8],[53,h-8],[53,h+8],[40,h+8],[40,h+15],[62,h+15]],"sun",6));
      B.push(oval("ves"+h,-89,h,19,19,"",10));
      for(const j of [-1,1])B.push(oval("dot"+h+j,-89+j*7,h+j*4,5,5,"sun",14));
    }
    for(const [i,[x,h]] of [[-39,130],[-21,111],[-5,159],[18,92],[45,130],[34,174]].entries())
      B.push({...oval("m"+i,x,h,6,6,"sun",20),delay:i*100});
    return {B,L:[tag("a",-154,237,"보내는 쪽",0),tag("b",154,237,"받는 쪽",0),tag("m",0,14,"전달 물질",0)],
      W:[line([[-218,130],[-155,130]],"sun",1),line([[-34,204],[31,204]],"solid",1),line([[0,40],[15,79]],"solid")]};
  }
  const control=S=>S.step===3?slider(S,"input","한 번에 더할 전압",20," mV","약하게","강하게"):
    slider(S,"gap","입력 사이 간격",5,"칸","촘촘히","드물게",1);
  return {id:"nerve",title:"신경이 신호를 보내는 법",sub:"세포막 양쪽의 전압이 어떻게 다음 세포까지 소식을 전할까요?",legend:example,
    ...lessonState({input:14,gap:12,t:0}),enter:S=>Object.assign(S,{input:S.step===3?14:8,gap:S.step===3?12:1,t:0}),
    acts:{run:(S,dt)=>{S.t=(S.t+dt*1.45)%5;}},
    goals:[["안정 전위와 활동 전위",2],["문턱과 도약 전도",4],["시냅스 입력 더하기",6]],
    hud:S=>{
      if(S.step<3)return [["막전위",["약 −70 mV","상승 중","하강 중"][S.step],1],["기준","세포 밖 0 mV"]];
      if(S.step===4)return [["발화 위치",node(S)+1+"번째 틈",1]];
      if(S.step===5)return [["전달 방식","전기 → 화학 → 전기"]];
      const a=integrate(S);
      return [["빨간 문턱선","−55 mV"],["발화",a.at(-1).count+"번",1],["첫 입력 뒤",a[0].trial+" mV"]];
    },
    steps:[
      {n:"안정 전위",k:"개념",h:"쉬고 있을 때도 전압이 있어요",b:"<p>신경세포 안팎에는 전기를 띤 입자인 이온이 다르게 분포해요. 막은 칼륨을 더 잘 통과시켜요.</p><p>가만히 있을 때 안쪽이 바깥보다 약 70 mV 낮아요. 이 차이가 <b>안정 전위</b>예요.</p>",scene:membrane},
      {n:"상승",k:"원리",h:"나트륨이 안으로 들어와요",b:"<p>자극으로 막전위가 일정한 값인 <b>문턱</b>에 이르면 나트륨 통로가 잇따라 열려요. 양전하가 들어와 안쪽 전압이 빠르게 올라가요.</p>",scene:membrane},
      {n:"하강",k:"원리",h:"칼륨이 밖으로 나가요",b:"<p>나트륨 통로가 잠시 작동을 멈추고 뒤늦게 열린 칼륨 통로로 양전하가 빠져나가요. 전압이 다시 내려가요.</p><p>이렇게 짧게 솟았다 내려가는 신호가 <b>활동 전위</b>예요.</p>",scene:membrane},
      {n:"문턱",k:"직접 해보기",h:"14와 15를 비교해 봐요",b:"<p>−70 mV에서 시작해 빨간 선에 닿으면 활동 전위가 한 번 생겨요. 이를 <b>발화</b>라고 해요. 더 올려도 봉우리 크기는 같아요. <b>전부 아니면 전무</b>라고 해요.</p>",c:control,scene:trace,legend:"검은 막대는 입력, 봉우리는 발화를 표시한 예시예요."},
      {n:"건너뛰기",k:"직접 해보기",h:"틈에서만 신호를 다시 만들어요",b:"<p>긴 신경 섬유를 감싼 <b>말이집</b>은 전류가 새는 걸 줄여요. 안쪽으로 흐른 전류가 다음 틈에서 활동 전위를 일으켜 빠르게 전달돼요.</p>",c:()=>ctl(playBtn("run","틈 따라가기",16)),scene:axon},
      {n:"시냅스",k:"개념",h:"세포 사이의 틈은 어떻게 건널까요?",b:"<p>두 세포가 신호를 주고받는 자리가 <b>시냅스</b>예요. 전기 신호가 끝에 닿으면 전달 물질이 나와요.</p><p>다음 세포가 이 물질을 받으면 막전위가 오르거나 내려갈 수 있어요.</p>",
       scene:synapse},
      {n:"입력 더하기",k:"직접 해보기",h:"작은 입력도 모이면 발화해요",b:"<p>매 칸 이전 상승분의 80%만 남기고 입력 때 8 mV를 더해요. 발화하면 −70 mV로 돌아가요.</p><p>입력 간격을 늘려 보세요.</p>",c:control,scene:trace,legend:"전압이 조금씩 새는 예시예요. 아래 막대가 입력이에요."}
    ]};
})();

/* 2. 빛의 경로와 망막 */
function blind(S,strip=false){
  const u=S.space-135;
  const B=[rect("field",0,130,422,170,"paper",-12)];
  if(strip) B.push(rect("stripe",0,130,398,12,"ink",-7));
  B.push(rect("crossX",-135,130,26,4,"ink"),rect("crossY",-135,130,4,26,"ink",3),
    oval("spot",u,130,8,8,strip?"paper":"ink",6));
  return {B,V:frame(216,90)};
}
const paint=rules=>'<style>#shade{display:none}'+Object.entries(rules).map(([k,v])=>
  '.box.'+k+' path{stroke:none;transition:none;fill:rgb('+[v,v,v].join(",")+')}').join("")+'</style>';
const blindCtl=S=>paint({paper:248,ink:22})+slider(S,"space","십자와 점 사이",310,"칸","가깝게","멀게",110);
const L2=(()=>{
  const focus=S=>[150,100,200][S.eye];
  function optics(S){
    const f=focus(S),B=[oval("lens",0,130,21,87,"acc"),rect("retina",150,130,8,185,"dark",4)];
    const W=[line([[-30,37],[10,11],[63,5],[107,16],[150,38]],"solid"),
      line([[-30,223],[10,249],[63,255],[107,244],[150,222]],"solid"),
      line(seq(41,i=>[-30-31*Math.sin(i*Math.PI/40),130+93*Math.cos(i*Math.PI/40)]),"solid")];
    if(!S.step){
      for(const side of [-1,1]){
        const x=side*150,h=130-side*65;
        B.push(plate("arrow"+side,[[x-6,130],[x+6,130],[x+6,h+side*20],[x+17,h+side*20],[x,h],[x-17,h+side*20],[x-6,h+side*20]],"sun",9));
      }
      for(const a of [-40,0,40])W.push(line([[-150,195],[0,130+a],[150,65]],"sun"));
    }else{
      for(const a of [-60,0,60]){
        const end=130+a*(1-150/f);
        W.push(line([[-185,130+a],[0,130+a],[150,end]],"sun"));
        if(f>150)W.push(line([[150,end],[f,130]],""));
      }
      B.push(oval("focus",f,130,7,7,"sun",12));
    }
    return {B,W,L:[tag("cornea",-105,224,"각막"),tag("lensT",17,245,"수정체"),tag("ret",150,222,"망막")],V:frame(205,108)};
  }
  function receptors(){
    const B=[];
    for(let i=0;i<6;i++){
      const x=i*74-185;
      B.push({id:"stem"+i,...CYL,x:x-9,y:-9,z:0,w:18,d:18,h:64,tone:"dark"});
      B.push(i<3?{id:"rod"+i,...CYL,x:x-16,y:-16,z:64,w:32,d:32,h:100,tone:"acc"}:
        prism("cone"+i,[[x-25,64],[x+25,64],[x+6,150],[x-6,150]],{y:-15,t:30,tone:"sun"}));
    }
    return {B,L:[above(B[3],"막대세포",{dy:-80}),above(B[9],"원뿔세포",{dy:-80})]};
  }
  const signal=[40,40,40,80,80,80];
  const response=S=>signal.map((v,i)=>v-S.strength/100*((signal[i-1]??v)+(signal[i+1]??v))/2);
  function edge(S){
    const a=response(S);
    return {B:a.map((v,i)=>({id:"cell"+i,x:-230+i*78,y:-28,z:0,w:62,d:56,h:v*2,tone:i===2?"acc":i===3?"sun":""})),V:[[-230,0,180],[230,0,0]]};
  }
  return {id:"eye",title:"눈이 보는 법",sub:"빛이 모인 자리부터 이웃한 세포들의 반응까지 따라가요.",legend:example,
    ...lessonState({eye:0,space:235,strength:0}),enter:S=>Object.assign(S,{eye:0,space:235,strength:S.step===5?50:0}),
    goals:[["수정체와 초점",1],["빛을 받는 세포와 맹점",3],["경계를 강조하는 억제",5]],
    hud:S=>{
      if(S.step===0)return [["물체","위쪽 화살표"],["망막의 상","아래쪽 화살표",1]];
      if(S.step===1)return [["초점",focus(S)===150?"망막 위":focus(S)<150?"망막 앞":"망막 뒤",1],["수정체부터",focus(S)+"칸"]];
      if(S.step===2)return [["어두울 때","막대세포"],["색 구별","원뿔세포"]];
      if(S.step===3)return [["뜬 눈","오른눈"],["간격",S.space+"칸",1]];
      const a=response(S);
      return [["어두운 쪽",+a[1].toFixed(1)+" → "+a[2].toFixed(1)],["밝은 쪽",+a[3].toFixed(1)+" → "+a[4].toFixed(1),1]];
    },
    steps:[
      {n:"거꾸로",k:"원리",h:"화살촉에서 온 빛을 따라가요",b:"<p>눈 앞쪽의 각막과 그 뒤의 <b>수정체</b>가 빛을 굴절시켜요. 위쪽에서 온 빛은 눈 뒤의 얇은 막인 망막 아래쪽에 모여요.</p><p>그래서 망막에 맺힌 상은 거꾸로예요.</p>",scene:optics},
      {n:"초점",k:"직접 해보기",h:"빛이 한 점에 모이는 곳을 찾아요",b:"<p>먼 곳을 보며 수정체의 두께 조절을 풀었을 때예요. 근시는 망막 앞에서 빛이 모여요. 원시는 망막 뒤까지 빛을 연장해야 모여요.</p>",c:S=>choose(S,"eye","먼 곳에서 온 빛",["정시","근시","원시"]),scene:optics},
      {n:"빛 받기",k:"개념",h:"어두워지면 색이 흐려져요",b:"<p>망막의 <b>막대세포</b>는 약한 빛에도 잘 반응해요. 밝을 때는 여러 종류의 <b>원뿔세포</b>가 보내는 신호를 비교해 색을 구별해요.</p>",scene:receptors},
      {n:"맹점",k:"직접 해보기",h:"오른쪽 점이 사라지나요?",b:"<p>왼눈을 가리고 오른눈으로 십자만 보세요. 화면과의 거리나 점 간격을 천천히 바꿔요.</p><p>시신경이 나가는 곳에는 빛을 받는 세포가 없어요. 점이 이 <b>맹점</b>에 맺히면 사라져요.</p>",c:blindCtl,scene:S=>blind(S),legend:warning},
      {n:"경계",k:"개념",h:"밝기가 한 번만 바뀌어요",b:"<p>왼쪽 세 칸은 밝기가 40, 오른쪽 세 칸은 80이에요. 지금은 각 칸의 밝기를 그대로 막대 높이로 그렸어요.</p><p>가운데 두 막대의 이웃은 어떻게 다른가요?</p>",scene:edge},
      {n:"이웃 억제",k:"직접 해보기",h:"경계 양쪽이 도드라져요",b:"<p>자기 값에서 양옆 평균의 일부를 빼요. 밝은 이웃을 둔 칸은 더 많이 깎여요. 같은 쪽 막대끼리 비교해 보세요.</p>",c:S=>slider(S,"strength","빼는 비율",60,"%","그대로","강하게")+`<p>노란 칸은 80 − 60 × ${S.strength/100} = <b>${response(S)[3].toFixed(1)}</b>이에요.</p>`,scene:edge,legend:"끝에서는 바깥 이웃도 같은 밝기로 둔 예시예요."}
    ]};
})();

/* 3. 소리 */
const L3=(()=>{
  const hz=S=>250*2**S.pitch;
  const delay=S=>.18*Math.sin(S.angle*Math.PI/180)/343;
  const spiral=t=>{const r=95-5*t;return [95-r*Math.cos(t),130+r*Math.sin(t)];};
  function ear(S){
    const a=Math.sin(S.t)*10;
    const B=[oval("drum",-132+a,130,14,77,"acc")];
    const W=[line([[-246,196],[-214,183],[-166,183],[-133,201]],"solid"),
      line([[-246,64],[-214,77],[-166,77],[-133,59]],"solid"),
      line(seq(81,i=>[-245+(97+a)*i/80,130+18*Math.sin(i*Math.PI/16-S.t)]),"acc")];
    if(S.step){
      const joints=[[-127+a,150],[-81+a*.6,201],[-43,172-a]];
      for(let i=0;i<2;i++){
        const y=6+i*6;
        const joint=([u,z])=>[u/C+y,z+u/(2*C)+y];
        B.push(rod("bone"+i,joint(joints[i]),joint(joints[i+1]),{width:13,t:5,y:y-5,tone:"sun"}));
        B.push(oval("knob"+i,...joints[i+1],10,10,"sun",24+i*4));
      }
      // 등자뼈 바닥판은 창과 수직인 방향으로 밀고 당겨요.
      const h=130,dx=a*.4;
      B.push(oval("window",dx,h,7,25,"acc",3),rect("foot",-9+dx,h,7,37,"sun",9));
      for(const s of [-1,1])W.push(line([[-43,172-a],[-28+s*9,153-a*.7],[-12+dx,h+s*14]],"sun thick"));
    }
    if(S.step>=2){
      W.push(line(seq(151,i=>spiral(i*.08)),"acc thick"));
      const t=10-2*S.pitch;
      W.push(line(seq(16,i=>spiral(t+i*.08)),"sun thick"));
      B.push(oval("peak",...spiral(t+.6),9,9,"sun",45));
    }
    const L=[tag("d",-139,210,"고막"),tag("canal",-203,47,"귓구멍",32)];
    if(S.step)L.push(tag("o",-20,245,"귓속뼈"),tag("win",0,61,"작은 창",32));
    if(S.step>=2)L.push(tag("c",135,235,"달팽이관"));
    return {B,W,V:frame(255,120),L};
  }
  function direction(S){
    const a=S.angle*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
    const B=[oval("head",0,113,61,72,"thin"),
      plate("nose",[[-11,181],[0,201],[11,181]],"thin",4),
      oval("sound",181*s,113+181*c,13,13,"sun",12)];
    // 같은 파면에서 출발해 가까운 귀까지의 화살표가 더 짧아요.
    const wave=u=>[145*s+u*c,113+145*c-u*s];
    const W=[line([wave(-85),wave(85)],"solid")];
    for(const side of [-1,1]){
      const x=side*70,near=side*S.angle>0;
      B.push(oval("ear"+side,x,113,11,23,near?"sun":"acc",5));
      const offset=side*15*s*s;
      W.push(line([wave(x*c+offset),[x+offset*c,113-offset*s]],near?"sun":"acc",1));
    }
    return {B,W,V:frame(240,200),L:[tag("l",-80,39,"왼귀",34),tag("r",80,39,"오른귀",34)]};
  }
  const turn=S=>slider(S,"angle","정면에서 잰 각도",90,"°","왼쪽","오른쪽",-90);
  return {id:"ear",title:"귀가 듣는 법",sub:"공기의 떨림에서 음높이와 방향을 알아내는 단서를 찾아요.",legend:example,
    ...lessonState({t:0,pitch:2,angle:0}),enter:S=>Object.assign(S,{t:0,pitch:2,angle:S.step===4?30:0}),
    acts:{vibrate:(S,dt)=>{S.t=(S.t+dt*6)%(2*Math.PI);}},
    goals:[["고막과 귓속뼈",1],["달팽이관과 음높이",2],["두 귀의 시간 차",4]],
    hud:S=>S.step<2?[["떨림 전달",S.step?"귓속뼈 3개":"고막"],["고막 변위",Math.round(10*Math.sin(S.t))+"칸",1]]:
      S.step===2?[["진동수",hz(S)+" Hz",1],["반응 위치",S.pitch<2?"안쪽":S.pitch>2?"입구 쪽":"중간"]]:
      [["먼저 도착",S.angle===0?"동시에":S.angle>0?"오른귀":"왼귀",1],["시간 차",(Math.abs(delay(S))*1000).toFixed(3)+" ms"]],
    steps:[
      {n:"고막",k:"직접 해보기",h:"공기가 얇은 막을 흔들어요",b:"<p>소리는 공기의 압력이 오르내리며 전해지는 파동이에요. 귓구멍 끝에 있는 얇은 <b>고막</b>이 그 리듬을 따라 떨려요.</p>",c:()=>ctl(playBtn("vibrate","느리게 보기",16)),scene:ear},
      {n:"귓속뼈",k:"원리",h:"작은 뼈 셋이 떨림을 이어요",b:"<p>고막에 붙은 망치뼈가 모루뼈를 움직이고, 모루뼈가 등자뼈를 움직여요. 마지막 등자뼈가 안쪽 귀의 작은 창을 밀고 당겨요.</p>",c:()=>ctl(playBtn("vibrate","움직여 보기",16)),scene:ear},
      {n:"음높이",k:"직접 해보기",h:"높은 소리는 입구에서 잘 울려요",b:"<p>달팽이관 속 액체가 움직이면 막이 떨리고 감각세포가 떨림을 전기 신호로 바꿔요.</p><p>1초에 떨리는 횟수인 진동수를 올려 보세요. 가장 크게 떨리는 곳이 입구 쪽으로 옮겨 가요.</p>",c:S=>ctl(range("진동수","pitch",S.pitch,0,4,1,hz(S)+" Hz","낮은음","높은음")),scene:ear,legend:"노란 곳의 감각세포가 크게 반응하는 예시예요."},
      {n:"두 귀",k:"직접 해보기",h:"어느 귀에 먼저 닿을까요?",b:"<p>머리를 위에서 본 그림이에요. 먼 소리의 방향을 바꿔 보세요. 소리가 먼저 도착한 쪽이 어디인지가 방향을 알려 주는 단서예요.</p>",c:turn,scene:direction},
      {n:"시간 차",k:"직접 해보기",h:"거리 차를 소리의 속력으로 나눠요",b:"<p>두 귀가 18 cm 떨어져 있어요. 정면에서 30° 옆이면 먼 귀까지 9 cm를 더 가요. 소리의 속력은 초속 343 m로 잡았어요.</p>",c:S=>turn(S)+`<p>${Math.abs(delay(S)*343).toFixed(6)} m ÷ 343 m/s<br>≈ <b>${(Math.abs(delay(S))*1e6).toFixed(1)} 마이크로초</b>예요.</p>`,scene:direction,legend:"멀리서 오는 평행한 파동과 직선 경로를 가정했어요."}
    ]};
})();

/* 4. 기억 */
const L4=(()=>{
  const weight=S=>1-.8*.8**S.pairs;
  function link(S){
    const B=[rect("bridge",0,130,174,weight(S)*45,"dark",130),
      oval("first",-150,130,66,66,"acc",145),oval("next",150,130,66,66,"sun",145)];
    // 종의 손잡이와 추, 밥이 담긴 그릇을 각각 연결 양끝에 그려요.
    B.push(oval("handle",-150,166,7,9,"sun",150),oval("clapper",-150,102,10,10,"sun",150),
      plate("bell",[[-190,105],[-180,119],[-177,141],[-171,153],[-160,161],[-150,163],
        [-140,161],[-129,153],[-123,141],[-120,119],[-110,105]],"",156),
      rect("base",150,97,40,10,"dark",150),
      oval("rice",150,138,40,24,"",153),
      plate("bowl",[[104,137],[196,137],[190,118],[175,102],[125,102],[110,118]],"acc",159));
    const W=[line([[111,129],[189,129]],"sun")];
    for(const s of [-1,1]){
      W.push(line(seq(13,i=>[-150+s*(39+6*Math.sin(i*Math.PI/12)),153-i*2]),"sun"));
      W.push(line(seq(13,i=>[150+s*12+3*Math.sin(i*Math.PI/6),166+i*1.1]),"solid"));
    }
    return {B,W,L:[tag("bellT",-150,205,"종소리"),tag("mealT",150,205,"급식 시간")]};
  }
  // 0일에 배우고 6일에 마지막 복습. 첫 복습일만 달라져요.
  function retention(day,reviews){
    let last=0,half=2;
    for(const d of reviews){
      if(d>day) break;
      half+=Math.min(3,d-last);
      last=d;
    }
    return 2**(-(day-last)/half);
  }
  const schedule=S=>S.step===2?[]:[6-S.gap,6];
  const day=S=>S.step===2?S.day:12;
  function curveScene(S){
    const reviews=schedule(S),path=[];
    for(let i=0;i<=120;i++){
      const d=i/10,x=-204+34*d;
      if(reviews.includes(d))path.push([x,30+200*retention(d,reviews.filter(r=>r<d))]);
      path.push([x,30+200*retention(d,reviews)]);
    }
    const x=-204+34*day(S),h=30+200*retention(day(S),reviews);
    return {B:[oval("now",x,h,10,10,"sun")],W:[line([[-204,230],[-204,30],[204,30]],"solid"),line(path)],
      L:[tag("start",-204,30,"0일",36),tag("end",204,30,"12일",36),...reviews.map((d,i)=>tag("r"+i,-204+34*d,230,d+"일 복습",i?-97:-35))],V:frame(220,128)};
  }
  const digits=[7,2,9,4,1,8];
  const cards=S=>({B:row(digits.slice(0,S.size).map((v,i)=>({t:S.phase===1?"?":String(S.phase===2?digits[S.size-i-1]:v),w:61,tone:S.phase===2?"sun":S.phase?"dark":"acc"})),{gap:15,h:61}).map(b=>({...b,fs:31})),V:frame(220,86)});
  return {id:"memory",title:"기억이 남는 이유",sub:"함께 떠올린 두 가지가 이어지고, 시간이 지나 기억이 흐려지는 모습을 살펴봐요.",legend:example,
    ...lessonState({pairs:0,day:2,gap:1,size:4,phase:0}),acts:{flip:S=>{S.phase=(S.phase+1)%3;}},changed:(S,k)=>{if(k==="size")S.phase=0;},
    goals:[["경험에 따른 연결 변화",1],["망각과 간격 복습",3],["작업 기억의 역할",4]],
    hud:S=>S.step<2?[["함께 활동",S.pairs+"번"],["연결 강도",weight(S).toFixed(2),1]]:
      S.step<4?[["지난 날",day(S)+"일"],["기억한 비율",pct(retention(day(S),schedule(S))),1]]:
      [["숫자",S.size+"개"],["순서",["외우기","거꾸로 말하기","확인하기"][S.phase],1]],
    steps:[
      {n:"연결",k:"개념",h:"종이 울리니 급식이 떠올라요",b:"<p>매일 종소리에 맞춰 급식을 먹었어요. 나중에는 종소리만 들어도 급식이 떠올라요.</p><p>이런 연상에는 경험을 통해 신경세포 사이의 연결 강도가 달라지는 일이 관여해요.</p>",scene:link},
      {n:"반복",k:"직접 해보기",h:"함께 활동할수록 연결이 굵어져요",b:"<p>두 세포가 자주 함께 활동하면 시냅스가 강해질 수 있어요. 여기서는 한 번마다 최대 강도 1까지 남은 차이의 20%를 더해요.</p>",c:S=>slider(S,"pairs","함께 활동한 횟수",12,"번","처음","여러 번"),scene:link},
      {n:"망각",k:"직접 해보기",h:"처음 며칠에 많이 잊어요",b:"<p>시간에 따라 기억한 비율이 줄어드는 모습을 <b>망각 곡선</b>이라고 해요. 이 예에서는 이틀마다 남은 양이 절반이 돼요.</p>",c:S=>slider(S,"day","배운 뒤",12,"일","배운 날","12일 뒤"),scene:curveScene},
      {n:"복습 간격",k:"직접 해보기",h:"마지막 복습일을 같게 맞춰요",b:"<p>6일째에 두 번째 복습을 해요. 복습하면 100%로 돌아가고, 절반이 될 때까지 걸리는 날이 직전 간격만큼 최대 3일씩 늘어요.</p>",c:S=>slider(S,"gap","두 복습 사이",5,"일","몰아서","띄워서",1)+`<p>${6-S.gap}일째와 6일째에 복습해요. 이 예에선 고르게 나눈 3일 간격일 때 가장 많이 남아요.</p>`,scene:curveScene,legend:"복습 효과를 가정한 예시예요. 개인별 예측값은 아니에요."},
      {n:"작업 기억",k:"직접 해보기",h:"가리고 거꾸로 말해 보세요",b:"<p>숫자를 잠깐 붙잡아 두고 순서를 바꿀 때 <b>작업 기억</b>을 써요. 한꺼번에 다룰 수 있는 양에는 한계가 있어요.</p>",c:S=>slider(S,"size","숫자 개수",6,"개","짧게","길게",2)+ctl(act("flip",["숫자 가리기","거꾸로 확인","다시 보기"][S.phase])),scene:cards,legend:warning}
    ]};
})();

/* 5. 같은 화면 좌표와 색 값으로 그린 두 자극 */
const L5=(()=>{
  const gray=[128,128],radius=[30,30];
  const backgrounds=S=>[128-S.contrast,128+S.contrast];
  const palette=S=>paint({left:backgrounds(S)[0],right:backgrounds(S)[1],chip0:gray[0],chip1:gray[1],base:244,ring:70})+
    "<style>.box.centerDisk path{stroke:none}</style>";
  function brightness(S){
    const B=[];
    [-1,1].forEach((s,i)=>{
      B.push(rect("bg"+i,s*110,130,220,202,i?"right":"left",-10));
      B.push(rect("target"+i,s*(S.measure?31:110),130,62,62,"chip"+i,5));
    });
    return {B,V:frame(225,110)};
  }
  function size(S){
    const B=[rect("canvas",0,130,464,208,"base",-20)],W=[];
    [-1,1].forEach((s,i)=>{
      const x=s*115,r=radius[i],outer=i?S.outer:9;
      if(!S.measure)for(let j=0;j<6;j++){
        const a=j*Math.PI/3,d=42+outer;
        B.push(oval("ring"+i+j,x+d*Math.cos(a),130+d*Math.sin(a),outer,outer,"ring",-8));
      }
      B.push(oval("target"+i,x,130,r,r,"sun thin centerDisk",4));
      if(S.measure){
        for(const k of [-1,1])W.push(line([[x+k*r,114],[x+k*r,146]],"solid"));
        W.push(line([[x-r,130],[x+r,130]],"solid"));
      }
    });
    if(S.measure)for(const k of [-1,1])W.push(line([[-170,130+k*radius[0]],[170,130+k*radius[1]]],"bad"));
    return {B,W,V:frame(235,110)};
  }
  const check=S=>palette(S)+ctl(act("measure",S.measure?"주변 되돌리기":S.step===1?"붙여서 값 읽기":"이웃 숨기고 재기"));
  return {id:"illusion",title:"착시가 생기는 이유",sub:"먼저 눈으로 비교하고, 주변을 바꿔 처음 판단과 대조해 봐요.",legend:"느껴지는 차이는 사람과 화면에 따라 달라요.",
    ...lessonState({contrast:100,outer:32,measure:false,space:235}),acts:{measure:S=>{S.measure=!S.measure;}},
    goals:[["주변 밝기의 영향",1],["크기 비교와 측정",3],["맹점 채워 넣기",4]],
    hud:S=>{
      if(S.step===4)return [["뜬 눈","오른눈"],["간격",S.space+"칸",1]];
      const light=S.step<2,vals=S.measure?(light?gray:size(S).B.filter(b=>b.id.startsWith("target")).map(b=>Math.round(b.w*C))):
        (light?backgrounds(S):[18,S.outer*2]);
      return vals.map((v,i)=>[(i?"오른쪽 ":"왼쪽 ")+(S.measure?(light?"회색 값":"지름"):(light?"배경":"이웃 지름")),v+(light?"":"칸"),S.measure]);
    },
    steps:[
      {n:"밝기",k:"직접 해보기",h:"어느 회색이 더 밝아 보이나요?",b:"<p>가운데 작은 네모 두 개를 비교하세요. 어두운 바탕 위의 네모가 더 밝아 보일 수 있어요. 배경 차이를 줄이면 어떤가요?</p>",c:S=>palette(S)+slider(S,"contrast","배경을 바꾸는 양",120,"","같게","차이 크게"),scene:brightness},
      {n:"값 읽기",k:"직접 해보기",h:"두 네모를 맞대어 봐요",b:"<p>검정은 0, 흰색은 255예요. 네모를 붙이고 그릴 때 쓴 회색 값을 읽어 보세요. 뇌는 주변과의 차이도 이용해 밝기를 판단해요.</p>",c:check,scene:brightness,legend:"화면에 지정한 회색 값이에요. 실제 빛의 세기와는 달라요."},
      {n:"크기",k:"직접 해보기",h:"노란 원을 비교해 보세요",b:"<p>오른쪽 이웃을 작게 줄였다가 다시 크게 만들어 보세요. 큰 원들 사이의 노란 원이 작은 원들 사이의 노란 원보다 작아 보일 수 있어요.</p>",c:S=>palette(S)+slider(S,"outer","오른쪽 이웃 반지름",32,"칸","작게","크게",8),scene:size},
      {n:"지름 재기",k:"직접 해보기",h:"두 원에 같은 자를 대 봐요",b:"<p>주변 원을 치우고 중심을 가로지르는 선의 길이를 재요. 위아래 빨간 선이 양쪽 원에 똑같이 닿는지도 보세요.</p>",c:check,scene:size,legend:"도형의 지름을 그림 속 좌표로 재요."},
      {n:"채워 넣기",k:"직접 해보기",h:"끊어진 선이 이어지나요?",b:"<p>왼눈을 가리고 오른눈으로 십자만 보세요. 화면 거리나 간격을 바꿔 흰 틈을 맹점에 맞춰요.</p><p>뇌가 주변 무늬를 바탕으로 빈 곳을 채워 선이 이어져 보일 수 있어요.</p>",c:blindCtl,scene:S=>blind(S,true),legend:warning}
    ]};
})();

startApp("brain",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
