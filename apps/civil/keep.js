/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const civilLegend="설명용 예시예요. 실제 설계에 쓸 수 없어요.";
const block=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
const arrow=(p,tone="bad")=>({p,tone,over:1,arrow:1});
const pin=(id,x,y,z,text,dy=-35)=>({id,x,y,z,text,dy});
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const slide=(S,key,label,min,max,unit,step=1)=>ctl(range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit));
const trial="직접 해보기";

// 1. 수직 상류면, 단위 폭. 직사각형과 삼각형의 무게를 따로 합산해요.
const L1=(()=>{
  function loads({h,b}){
    const p=9.8*h,F=p*h/2,R=24*11*2,T=24*11*(b-2)/2;
    return {p,F,W:R+T,hold:R*(b-1)+T*2*(b-2)/3,turn:F*h/3};
  }
  function dam(S){
    const {step:s,h,b}=S,{F,W,hold}=loads(S),x=-40,w=b*17,H=h*17,spill=s===5;
    const B=[block("rock",-230,-70,-24,455,140,24,"dark"),block("lake",-230,-70,0,190,140,H,"acc"),
      prism("wall",[[x,0],[x+w,0],[x+34,187],[x,187]],{y:-70,t:140})],Wires=[],L=[];
    // 수면 위에만 짧은 잔물결을 놓아요.
    for(const [a,y] of [[-207,-15],[-148,-42],[-161,28],[-106,4]])
      Wires.push({p:seq(21,i=>[a+2*i,y+4*Math.sin(i*Math.PI/5),H]),tone:"mute",over:1});
    if(s===0){
      for(let i=1;i<=5;i++){
        const z=H*(1-i/5);
        Wires.push(arrow([[x-H*i/5,72,z],[x,72,z]]));
      }
    }else if(!spill){
      const scale=s===3?.2:.34; // 마찰과 비교할 때는 두 화살표의 축척을 맞춰요.
      Wires.push(arrow([[x-F*scale,72,H/3],[x,72,H/3]]));
      if(s===2){
        const center=x+w-17*hold/W;
        Wires.push(arrow([[center,72,198],[center,72,20]],"acc"));
        B.push({...block("toe",x+w-9,73,-9,18,7,18,"sun"),...WHEEL});
      }
      if(s===3) Wires.push(arrow([[x+w,73,-12],[x+w-.6*W*scale,73,-12]],"sun thick"));
    }else{
      B[2]=prism("wall",[[x,0],[x+w,0],[x+34,145],[x,145]],{y:-70,t:140});
      for(const y of [-70,46]) B.push(block("rim"+y,x,y,145,34,24,42,"sun"));
      B.push(prism("stream",[[x,145],[x+34,145],[x+w,0],[218,0],[218,18],[x+w+10,18],[x+45,H],[x,H]],{y:-46,t:92,tone:"acc"}));
      Wires.push(arrow([[x+12,0,H+8],[x+49,0,H+8],[x+w+15,0,30]],"solid"));
    }
    L.push(pin("name",x+18,-55,187,["수압","전체 힘","중력댐","중력댐","","물넘이"][s]));
    return {B,W:Wires,L,V:[[-230,-70,170],[225,70,-25]]};
  }
  function arch(){
    const pt=(i,r)=>[i*31,-95+r+2.6*i*i],B=[],W=[];
    for(let i=-6;i<6;i++) B.push(prism("a"+i,[pt(i,0),pt(i+1,0),pt(i+1,29),pt(i,29)],{axis:"z",t:102,tone:"sun"}));
    for(const d of [-1,1]){
      B.push(block("bank"+d,d<0?-250:186,-42,0,64,120,135,"dark"));
      W.push(arrow(seq(7,i=>[...pt(i*d,14),106]),"solid"));
    }
    for(const i of [-3,0,3]) W.push(arrow([[31*i,-182,105],[...pt(i,0),105]]));
    return {B,W,L:[pin("lake",0,-182,105,"물 쪽")]};
  }
  const width=S=>slide(S,"b","댐 밑변",3,11,"m");
  const depth=S=>slide(S,"h","물 깊이",2,10,"m");
  return {id:"dam",title:"물을 막는 댐",sub:"물이 미는 힘을 댐 1m 구간에 모아 봐요.",legend:civilLegend,
    init:()=>({step:0,h:10,b:8}),enter:S=>Object.assign(S,{h:S.step<2?6:10,b:8}),acts:{},
    goals:[["깊이와 수압",0],["벽 전체가 받는 힘",1],["넘어짐과 미끄러짐",2],["아치와 물넘이",4]],
    hud:S=>{
      const {p,F,W,hold,turn}=loads(S);
      return [
        [["수면","0 kPa"],["바닥",p.toFixed(1)+" kPa",1]],
        [["평균",(p/2).toFixed(1)+" kPa"],["전체 힘",F.toFixed(1)+" kN",1]],
        [["버팀",Math.round(hold)+" kN·m",1],["넘어뜨림",Math.round(turn)+" kN·m"]],
        [["최대 마찰",(.6*W).toFixed(1)+" kN",1],["수평 힘",F+" kN"]],
        [["힘을 받는 곳","양쪽 암반",1]],[["물길","하류로",1]]
      ][S.step];
    },
    steps:[
      {n:"수압",k:trial,h:"깊이 두 배면 수압도 두 배예요",
       b:"<p>위에 쌓인 물이 무거울수록 벽도 세게 밀려요. 잔잔한 민물은 수면 아래 1m마다 압력이 약 9.8kPa씩 늘어요.</p>",
       c:S=>depth(S)+`<p>바닥에서 9.8 × ${S.h} = <b>${loads(S).p.toFixed(1)}kPa</b>예요.</p>`,scene:dam},
      {n:"전체 힘",k:trial,h:"수압 화살표를 하나로 모아요",
       b:"<p>압력이 삼각형처럼 늘어 평균은 바닥의 절반이에요. 평균 압력에 젖은 벽의 넓이를 곱해요. 1kPa은 1m²에 1kN이 작용하는 압력이에요.</p>",
       c:S=>depth(S)+`<p>${(4.9*S.h).toFixed(1)} × ${S.h} × 1 = <b>${loads(S).F.toFixed(1)}kN</b><br>깊이 두 배면 힘은 네 배예요.</p>`,scene:dam},
      {n:"넘어짐",k:trial,h:"밑변 끝을 축으로 돌려 봐요",
       b:"<p>중력댐은 제 무게로 버텨요. 노란 점에서 힘의 작용선까지 수직 거리를 힘에 곱해요. 무게의 버팀 효과가 물의 회전 효과보다 커야 해요.</p>",
       c:S=>width(S)+`<p>물은 바닥에서 수심의 ⅓ 높이를 밀어요. <b>${loads(S).hold>loads(S).turn?"무게":"물"}</b> 쪽이 커요.</p>`,scene:dam},
      {n:"미끄럼",k:trial,h:"바닥 마찰이 밀림을 막아요",
       b:"<p>바닥을 들어 올리는 수압은 빼고 봐요. 최대 마찰을 무게의 60%로 잡으면 이 값이 물이 미는 힘보다 커야 여유가 있어요.</p>",
       c:S=>width(S)+`<p>무게 ${loads(S).W}kN × 0.6<br><b>${loads(S).W*.6>490?"마찰에 여유가 있어요.":"마찰만으로 부족해요."}</b></p>`,scene:dam},
      {n:"아치댐",k:"원리",h:"양쪽 바위로 힘을 보내요",
       b:"<p>위에서 보면 아치댐은 물 쪽으로 볼록해요. 물이 밀면 휘어진 벽이 서로 눌리며 힘을 양쪽으로 전해요.</p><p>그래서 양 끝을 받칠 단단한 바위가 중요해요.</p>",scene:arch},
      {n:"물넘이",k:"개념",h:"불어난 물이 나갈 길을 내요",
       b:"<p>비가 많이 오면 댐 위 아무 곳으로나 물이 넘칠 수 있어요. 일부를 낮춰 만든 <b>물넘이</b>로 여분의 물을 하류에 보내요.</p><p>끝에서는 빠른 물살이 강바닥을 파지 않게 물의 기세를 줄여요.</p>",scene:dam}
    ]};
})();

// 2. 같은 부채꼴 조각으로 입구와 실드 뒤의 고리를 그려요.
const L2=(()=>{
  function ring(id,y,t,r,n,half,tone){
    const point=(i,a)=>[a*Math.cos(i*Math.PI*2/n),105+a*Math.sin(i*Math.PI*2/n)];
    return seq(half?n/2:n,i=>prism(id+i,[point(i,r),point(i+1,r),point(i+1,r-18),point(i,r-18)],{y,t,tone}));
  }
  function mouth(S){
    const s=S.step,B=[block("floor",-190,-70,-15,380,140,15,"dark")],W=[];
    const roof=seq(17,i=>[105*Math.cos(i*Math.PI/16),105+105*Math.sin(i*Math.PI/16)]);
    B.push(prism("earth",[[-190,0],[-105,0],...roof.reverse(),[105,0],[190,0],[190,255],[-190,255]],{y:-70,t:140,tone:"sun"}));
    if(s){
      B.push(...ring("arch",20,50,105,32,true,"acc"));
      for(const d of [-1,1]){
        B.push(block("leg"+d,d<0?-105:87,20,0,18,50,105,"acc"));
        W.push(arrow([...seq(9,i=>[d*96*Math.sin(i*Math.PI/16),72,105+96*Math.cos(i*Math.PI/16)]),[d*96,72,10]],"solid"));
      }
    }
    for(const x of [-65,0,65]) W.push(arrow([[x,72,312],[x,72,113+Math.sqrt(105**2-x*x)]]));
    if(s===2) for(const d of [-1,1]){
      B.push(rod("bolt"+d,[d*67,172],[d*137,242],{width:6,y:70,t:3,tone:"dark"}),
        rod("washer"+d,[d*57,179],[d*74,162],{width:6,y:73,t:4,tone:"dark"}));
    }
    return {B,W};
  }
  const travel=S=>S.step===3?S.distance:S.rings;
  function shield(S){
    const y=-120+travel(S)*40,n=S.step===3?0:S.rings;
    const B=[{...block("shell",-95,y-120,10,190,120,190,"dark"),...WHEEL},
      {...block("head",-95,y,10,190,15,190,"sun"),axis:"y",p:gearP(16,.09),rot:S.angle},
      {...block("hub",-22,y+15,83,44,14,44,"acc"),...WHEEL}];
    // 굴 바닥을 잘라 보여 줘요. 원통과 벽 고리의 밑면은 모두 높이 10이에요.
    B.push(block("invert",-115,-240,-14,230,320,24,"sun"));
    for(let i=0;i<6;i++){
      const a=S.angle+i*Math.PI/3;
      B.push(rod("blade"+i,[22*Math.cos(a),105+22*Math.sin(a)],[77*Math.cos(a),105+77*Math.sin(a)],{y:y+15,t:9,width:13,tone:"dark"}));
    }
    for(let i=0;i<n;i++) B.push(...ring("row"+i+"_",-240+i*40,40,95,8,false,i%2?"acc":""));
    return {B,V:[[-100,-240,210],[100,80,0],[-100,170,210],[100,-240,0],[100,170,0],[-100,-240,210]],
      W:[arrow([[0,y+35,105],[0,y+124,105]],"acc")]};
  }
  return {id:"tunnel",title:"땅속 길 뚫기",sub:"터널 입구에서 굴착기의 꼬리까지 따라가요.",legend:civilLegend,
    init:()=>({step:0,distance:0,angle:0,rings:0}),enter:S=>Object.assign(S,{distance:0,angle:0,rings:0}),
    acts:{dig:(S,dt)=>{if(S.distance>=4) S.distance=0;
      S.distance=Math.min(4,S.distance+dt*.8); S.angle=S.distance*Math.PI*2; return S.distance<4;}},
    goals:[["굴을 누르는 흙",0],["둥근 천장과 받침",1],["실드가 전진하는 과정",3],["터널 벽 조립",4]],
    hud:S=>S.step<3?[["단면",["파낸 직후","힘의 경로","임시 받침"][S.step],1]]:
      S.step===3?[["전진",S.distance.toFixed(2)+"m",1],["판이 돈 횟수",S.distance.toFixed(2)+"바퀴"]]:
      [["조각",8*S.rings+"개"],["새 벽 길이",S.rings+"m",1]],
    steps:[
      {n:"굴착",k:"개념",h:"흙을 파면 받칠 곳이 사라져요",
       b:"<p>땅속에서는 아래 흙이 위 흙을 받치고 있어요. 길을 내려고 가운데를 비우면 위쪽 흙은 내려앉고 옆쪽 흙도 안으로 밀려들 수 있어요.</p>",scene:mouth},
      {n:"아치",k:"원리",h:"둥근 천장은 옆으로 힘을 전해요",
       b:"<p>천장의 둥근 조각을 위에서 누르면 이웃 조각을 비스듬히 밀어요. 이렇게 서로 누르는 힘이 양옆을 따라 내려가요.</p><p>양발이 벌어지지 않게 바닥과 주변 땅이 받쳐 줘야 해요.</p>",scene:mouth},
      {n:"받치기",k:"과정",h:"조금 파고 바로 받쳐요",
       b:"<p>굴을 길게 파 둔 채 기다리면 흙과 돌이 느슨해질 수 있어요. 짧게 파고 벽에 콘크리트를 뿜어 붙여요.</p><p>긴 강철 막대를 박아 떨어지려는 돌을 안쪽 바위와 묶기도 해요.</p>",scene:mouth},
      {n:"실드",k:trial,h:"원통 앞의 톱니판이 돌아요",
       b:"<p><b>실드</b>는 큰 원통으로 주변 흙을 받치는 굴착기예요. 앞판이 흙을 깎고 흙은 뒤로 실려 나가요. 밀대가 이미 만든 벽을 밀어 기계를 전진시켜요.</p>",
       c:()=>ctl(playBtn("dig","4m 파기",16))+"<p>한 바퀴에 1m씩 간다고 해 봐요.</p>",scene:shield},
      {n:"고리",k:trial,h:"꼬리에서 벽을 조립해요",
       b:"<p>전진과 조립을 번갈아 해요. 기계가 지나간 자리에 굽은 콘크리트 조각 8개로 폭 1m짜리 고리를 만들어요. 벽과 땅 사이 빈틈도 채워요.</p>",
       c:S=>slide(S,"rings","조립한 고리",0,4,"개")+`<p>8 × ${S.rings} = <b>${8*S.rings}조각</b>을 썼어요.</p>`,scene:shield}
    ]};
})();

// 3. 평면 위 흙덩이 하나에 작용하는 힘
const L3=(()=>{
  function forces(S){
    const a=S.angle*Math.PI/180,u=S.step===3?40-S.drain:S.water,
      drive=100*Math.sin(a),normal=100*Math.cos(a),resist=.7*(normal-u)+S.anchor;
    return {a,u,drive,normal,resist,f:resist/drive};
  }
  function slope(S){
    const {a,u,drive,resist,normal}=forces(S),c=Math.cos(a),s=Math.sin(a);
    const at=(l,h)=>[l*c+h*s,142-l*s+h*c],p=(l,h)=>{const [x,z]=at(l,h);return [x,59,z];};
    const B=[prism("hill",[at(-180,0),at(180,0),[180*c,0],[-180*c,0]],{y:-65,t:120}),
      prism("soil",[at(-90,0),at(90,0),at(90,66),at(-90,66)],{y:-65,t:120,tone:"sun"})];
    const W=[arrow([p(0,36),p((S.step?2:1.25)*drive,36)])];
    if(S.step===0){
      const foot=p(0,36-1.25*normal),end=p(1.25*drive,36-1.25*normal);
      W.push(arrow([p(0,36),end],"solid"),arrow([p(0,36),foot],"acc"),
        {p:[foot,end,p(1.25*drive,36)],over:1});
    }
    else W.push(arrow([p(0,36),p(-2*resist,36)],"acc"));
    if(u) for(const l of (S.step===4?[-82,46,82]:[-64,0,64])) W.push(arrow([p(l,-u*1.3),p(l,0)],"solid"));
    if(S.step===2&&u) for(let i=-2;i<=2;i++){
      const [x,z]=at(i*37,110+18*(i%2===0)),r=4+u/9;
      B.push(prism("rain"+i,[[x,z+2*r],...seq(13,j=>[x-r*Math.cos(j*Math.PI/12),z-r*Math.sin(j*Math.PI/12)])],
        {y:53,t:2,tone:"acc"}));
    }
    if(S.step===3){
      const pipe=x=>44-.12*x;
      B.push(rod("pipe",[-85,pipe(-85)],[179,pipe(179)],{width:16,y:55,t:4,tone:"dark"}));
      for(let i=0;i<9;i++){
        const x=-72+25*i;
        B.push({...block("hole"+i,x-4,59,pipe(x)-4,8,1,8),...WHEEL});
      }
      if(S.drain) W.push(arrow([[179,60,pipe(179)],[195+S.drain,60,0]],"acc"));
    }
    if(S.step===4){
      B.push(rod("socket",at(-155,-85),at(-96,-55),{width:22,y:55,t:4,tone:"dark"}),
        rod("tie",at(-96,-55),at(32,10),{width:6,y:55,t:4,tone:"dark"}),
        rod("plate",at(32,-3),at(32,23),{width:10,y:59,t:4,tone:"dark"}));
    }
    return {B,W,V:[[-180,-65,305],[195,70,0]]};
  }
  // 1에 아주 가까우면 반올림해서 1.00으로 보이지 않게 해요.
  const showF=f=>Math.abs(f-1)<.005?f.toFixed(4):f.toFixed(2);
  const result=S=>"<p>"+(forces(S).f<1?"버티는 힘이 모자라요.":"두 힘의 비가 1 이상이에요.")+"</p>";
  return {id:"slope",title:"비탈이 무너지는 이유",sub:"무게가 100kN인 흙덩이 하나를 따라가요.",legend:civilLegend,
    init:()=>({step:0,angle:30,water:0,drain:0,anchor:0}),
    enter:S=>Object.assign(S,{angle:30,water:S.step>=2?40:0,drain:0,anchor:0}),acts:{},
    goals:[["비탈을 따라 미는 힘",0],["안전율 계산",1],["빗물과 마찰",2],["배수와 앵커",3]],
    hud:S=>{const {drive,resist,f,normal}=forces(S);
      return S.step?[["미는 힘",drive.toFixed(1)+"kN"],["버팀",resist.toFixed(1)+"kN"],["안전율",showF(f),1]]:
        [["미는 힘",drive.toFixed(1)+"kN",1],["누르는 힘",normal.toFixed(1)+"kN"]];},
    steps:[
      {n:"무게",k:trial,h:"가팔라지면 더 세게 밀려요",
       b:"<p>아래로 향한 무게를 둘로 나눠 봐요. 비탈을 따라 미는 힘은 100 × sin(각도), 면을 누르는 힘은 100 × cos(각도)예요.</p>",
       c:S=>slide(S,"angle","비탈 각도",10,50,"°")+"<p>붉은 화살표가 미는 힘이에요.</p>",scene:slope},
      {n:"안전율",k:trial,h:"버티는 힘을 미는 힘으로 나눠요",
       b:"<p>이 비가 <b>안전율</b>이에요. 1이면 두 힘이 같아요. 흙끼리 달라붙는 힘은 빼고 최대 마찰만 누르는 힘의 70%로 잡아요.</p>",
       c:S=>{const q=forces(S);return slide(S,"angle","비탈 각도",10,50,"°")+`<p>${q.resist.toFixed(2)} ÷ ${q.drive.toFixed(2)} ≈ <b>${showF(q.f)}</b></p>`;},scene:slope},
      {n:"비",k:trial,h:"틈에 찬 물이 흙을 밀어 올려요",
       b:"<p>비가 스며들어 흙알 사이 수압이 커지면 알갱이끼리 덜 눌려요. 무게가 같아도 마찰이 줄어요.</p>",
       c:S=>slide(S,"water","물이 떠받치는 힘",0,40,"kN")+`<p>마찰 ≈ (86.6 − ${S.water}) × 0.7</p>`+result(S),scene:slope},
      {n:"배수",k:trial,h:"물길을 내면 마찰이 돌아와요",
       b:"<p>비탈 안에 구멍 뚫린 관을 넣어 물을 빼요. 물이 떠받치던 몫을 흙알이 다시 맡아요. 면을 밀어 올리는 화살표가 짧아져요.</p>",
       c:S=>slide(S,"drain","줄어든 물의 힘",0,40,"kN")+result(S),scene:slope},
      {n:"앵커",k:trial,h:"튼튼한 땅에 붙잡아 둬요",
       b:"<p>깊은 곳에 고정한 줄이나 막대를 <b>앵커</b>라고 해요. 물의 힘은 다시 40kN으로 놓고, 비탈 위쪽으로 당기는 힘만 마찰에 더해요.</p>",
       c:S=>slide(S,"anchor","당기는 힘",0,40,"kN")+result(S),scene:slope}
    ]};
})();

// 4. 같은 온도와 양생 조건을 가정한 예시 곡선
const L4=(()=>{
  const strength=(water,day)=>30*Math.pow(2,(50-water)/20)*day*35/(28*(day+7));
  function mix(S){
    const B=[block("paste",-155,-48,0,310,96,112,"acc")],W=[];
    const grains=[[-128,36,19],[-103,84,15],[-67,49,25],[-19,78,20],[1,26,14],
      [39,58,24],[82,88,13],[93,30,19],[131,69,16]];
    grains.forEach(([x,z,r],i)=>{
      const outline=seq(7,j=>{
        const a=i+j*2*Math.PI/7,R=r*(.9+.1*Math.sin(i+4*j));
        return [x+R*Math.cos(a),z+R*Math.sin(a)];
      });
      B.push(prism("grain"+i,outline,{y:48,t:1,tone:"sun"}));
    });
    if(!S.step){
      for(const [i,j] of [[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5],[5,6],[5,7],[6,8],[7,8]]){
        const [x,z,r]=grains[i],[X,Z,R]=grains[j],len=Math.hypot(X-x,Z-z);
        const along=d=>[x+d*(X-x)/len,z+d*(Z-z)/len];
        B.push(rod("bond"+i+j,along(.68*r),along(len-.68*R),{width:5,y:49,t:1,delay:i*100}));
      }
    }else{
      const r=3+(S.water-35)*.26;
      [[-137,83],[-97,18],[-60,91],[-32,30],[14,93],[43,17],[79,59],[124,22]].forEach(([x,z],i)=>{
        B.push({...block("hole"+i,x-r,48,z-r,2*r,1,2*r,"dark"),...WHEEL});
      });
    }
    if(S.step===0) for(const x of [-110,0,110]) W.push(arrow([[x,0,190],[x,0,118]],"acc"));
    return {B,W,L:[pin("paste",0,0,185,S.step?"검은 빈틈":"물과 시멘트")]};
  }
  function curveScene(S){
    // x, y를 반대로 움직이면 화면에서는 시간이 수평으로 흘러요.
    const point=(d,z)=>[(d-14)*7,(14-d)*7,z],f=d=>strength(50,d)*6;
    const [x,y,z]=point(S.day,f(S.day));
    const B=[{...block("dot",x-10,y-10,z-10,20,20,20,"sun"),...WHEEL}];
    const W=[arrow([point(0,0),point(31,0)],"solid"),arrow([point(0,0),point(0,220)],"solid"),
      {p:seq(57,i=>point(i/2,f(i/2))),tone:"acc thick"},[point(S.day,0),point(S.day,z)]];
    return {B,W,L:[pin("date",x,y,z,S.day+"일"),pin("axis",-98,98,262,"강도"),pin("end",98,-98,0,"28일",36)]};
  }
  function mold(S){
    const steel=S.step===4,B=[block("base",-210,-65,steel?-70:-15,420,130,15,"dark"),
      block("core",-170,-50,0,340,100,115,steel?"":"acc")],W=[];
    if(!steel){
      for(const x of [-185,170]) B.push(block("end"+x,x,-50,0,15,100,130,"sun"));
      for(const y of [-62,50]) B.push(block("panel"+y,-185,y,0,370,12,130,"sun"));
      for(const x of [-140,0,140]) B.push(rod("brace"+x,[x,0],[x,126],{width:16,y:63,t:12,tone:"dark"}));
      W.push(arrow([[0,0,225],[0,0,136]],"acc"));
    }else{
      for(const x of [-170,130]) B.push(block("support"+x,x,-50,-55,40,100,55,"sun"));
      for(const z of [22,44]) B.push(rod("bar"+z,[-158,z],[158,z],{width:10,y:51,t:9,tone:"acc"}));
      for(const d of [-1,1]){
        W.push(arrow([[0,65,32],[d*190,65,32]]),arrow([[d*155,65,96],[d*22,65,96]],"solid"));
      }
      W.push(arrow([[0,0,210],[0,0,122]]));
    }
    return {B,W,L:[pin("label",0,0,225,steel?"휨":"거푸집")]};
  }
  return {id:"concrete",title:"콘크리트가 굳는 법",sub:"물의 양과 기다린 날수가 강도에 어떤 차이를 만들까요?",legend:civilLegend,
    init:()=>({step:0,water:50,day:7}),enter:S=>Object.assign(S,{water:50,day:S.step===1?28:7}),acts:{},
    goals:[["물과 시멘트의 반응",0],["물의 비율과 빈틈",1],["강도 곡선 읽기",2],["거푸집과 철근",3]],
    hud:S=>S.step===1||S.step===2?[["물/시멘트",S.water+"%"],[S.day+"일 압축 강도",strength(S.water,S.day).toFixed(1)+" MPa",1]]:
      [["역할",["수화 반응","","","모양 유지","당김 저항"][S.step],1]],
    steps:[
      {n:"수화",k:"원리",h:"물이 있어야 단단해져요",
       b:"<p>시멘트가 물과 만나면 새 물질이 자라 모래와 자갈을 묶어요. 이 반응을 <b>수화</b>라고 해요.</p><p>물이 말라서 굳는 게 아니에요. 오히려 일찍 마르면 반응이 더뎌져 촉촉하게 돌봐 줘요.</p>",scene:mix},
      {n:"물 비율",k:trial,h:"섞는 물이 많으면 빈틈이 남아요",
       b:"<p>시멘트 100kg에 물 50kg이면 물 비율은 50%예요. 다짐과 굳는 조건이 같을 때 물이 많아지면 빈틈이 늘고 누르는 힘에 약해져요.</p>",
       c:S=>slide(S,"water","섞는 물",35,75,"kg")+"<p>검은 빈틈의 크기를 살펴보세요.</p>",scene:mix},
      {n:"강도 곡선",k:trial,h:"처음 며칠 동안 가파르게 올라요",
       b:"<p>가로는 날짜, 세로는 눌러도 견디는 압력이에요. 물 비율 50%일 때 7일과 28일을 비교해 봐요. 28일 뒤에도 수화는 이어질 수 있어요.</p>",
       c:S=>slide(S,"day","지난 날",0,28,"일")+`<p>28일 강도의 약 <b>${Math.round(strength(50,S.day)/.3)}%</b>예요.</p>`,scene:curveScene},
      {n:"거푸집",k:"과정",h:"굳기 전에는 틀이 잡아 줘요",
       b:"<p>터널 안쪽 벽을 부어 만들 때 반죽이 흘러내리지 않게 틀을 세워요. 이 틀이 <b>거푸집</b>이에요.</p><p>옆으로 밀리는 판을 받쳐 두고, 콘크리트가 충분히 힘을 낼 때 틀을 떼요.</p>",scene:mold},
      {n:"철근",k:"원리",h:"늘어나는 쪽에 철근을 넣어요",
       b:"<p>양 끝을 받친 콘크리트가 가운데서 아래로 휘면 위는 눌리고 아래는 늘어나요. 콘크리트는 당김에 약해요.</p><p>그래서 붓기 전에 아래쪽에 철근을 넣어 당기는 힘을 맡겨요. 그림은 안쪽을 잘라 본 모습이에요.</p>",scene:mold}
    ]};
})();

// 5. 규칙파의 평균 에너지와 1차원 압밀 시간
const L5=(()=>{
  const energy=h=>10*h*h/8;
  const path=S=>S.thickness/(S.both?2:1);
  const years=S=>.848*path(S)**2/2;
  function coast(S){
    const s=S.step,h=S.wave,wall=s>0,H=s<2?76:60;
    const B=[block("bed",-242,-55,-24,484,110,24,"dark")],W=[];
    const waves=(id,a,b,amp)=>{
      const top=seq(49,i=>[a+(b-a)*i/48,H+amp*Math.sin(Math.PI*i/12)]);
      const left=wall&&a===42?[[42,0],[20,48],[20,H]]:[[a,0]];
      const right=wall&&b===-42?[[-20,H],[-20,48],[-42,0]]:[[b,0]];
      B.push(prism(id,[...left,...top,...right],{y:-55,t:110,tone:"acc"}));
    };
    waves("sea",-242,wall?-42:242,h*11);
    if(wall){
      B.push(prism("mound",[[-42,0],[-20,48],[20,48],[42,0]],{y:-55,t:110,tone:"dark"}),
        block("cap",-20,-55,48,40,110,78,"sun"));
      for(let i=0;i<3;i++){
        const x=-41+i*7,z=i*16;
        B.push(prism("stone"+i,[[x,z],[x+18,z],[x+21,z+10],[x+13,z+16],[x+3,z+16],[x-3,z+7]],{y:55,t:4}));
      }
    }
    if(s===1) waves("inside",42,242,h*11*S.pass/100);
    if(s===2) B.push(prism("inside",[[42,0],[42-17*22/48,17],[242,17],[242,0]],{y:-55,t:110,tone:"acc"}));
    if(s>=3){
      B.push(prism("fill",[[42,0],[20,48],[20,91],[242,91],[242,0]],{y:-55,t:110,tone:"sun"}));
      for(const x of [80,142,204]) W.push(arrow([[x,0,169],[x,0,100]]));
    }
    if(s<2) W.push(arrow([[-206,0,158],[-65,0,158]],"solid"));
    if(!wall){
      const crest=-181.5,trough=-60.5,hi=H+h*11,lo=H-h*11;
      W.push({p:[[crest,56,hi],[trough,56,hi]],over:1},
        arrow([[trough,56,hi],[trough,56,lo]]),arrow([[trough,56,lo],[trough,56,hi]]));
    }
    if(s===2) W.push(arrow([[170,0,24],[170,0,148],[0,0,163],[-105,0,88]],"solid"));
    return {B,W,L:[pin("name",0,-45,185,["파도","방파제","방조제","매립지"][s])],V:[[-242,-55,140],[242,55,-25]]};
  }
  function clay(S){
    const h=20*S.thickness,B=[block("base",-160,-62,-21,320,124,21,S.both?"acc":"dark"),
      block("clay",-160,-62,0,320,124,h),block("drain",-160,-62,h,320,124,16,"acc"),
      block("fill",-160,-62,h+16,320,124,58,"sun")],W=[];
    for(let i=0;i<5;i++){
      const x=i*60-120;
      W.push(arrow([[x,65,h-20*path(S)],[x,65,h+8]],"acc"));
      if(S.both) W.push(arrow([[x,65,h/2],[x,65,-10]],"acc"));
    }
    return {B,W,L:[pin("path",0,0,h+88,"물길 "+path(S)+"m")],V:[[-160,-62,330],[160,62,-21]]};
  }
  return {id:"coast",title:"바다를 막고 메우기",sub:"바깥 파도부터 매립지 아래의 물까지 살펴봐요.",legend:civilLegend,
    init:()=>({step:0,wave:2,pass:50,thickness:4,both:0}),
    enter:S=>Object.assign(S,{wave:2,pass:50,thickness:4,both:0}),acts:{},
    goals:[["파도의 높이와 에너지",0],["방파제와 방조제",1],["매립과 압밀",3],["물길과 걸리는 시간",4]],
    hud:S=>{
      const inside=S.wave*S.pass/100;
      return [
        [["파고",S.wave+"m"],["평균 에너지",energy(S.wave).toFixed(2)+" kJ/m²",1]],
        [["안쪽 파고",inside.toFixed(1)+"m"],["안쪽 에너지",energy(inside).toFixed(2)+" kJ/m²",1]],
        [["물 빼기","안쪽에서 바깥으로"]],[["흙의 무게","아래로",1]],
        ...[0,1].map(()=>[["최장 물길",path(S)+"m"],["90% 압밀",years(S).toFixed(2)+"년",1]])
      ][S.step];
    },
    steps:[
      {n:"파고",k:trial,h:"높이가 두 배면 에너지는 네 배예요",
       b:"<p>파도의 골에서 마루까지 높이가 <b>파고</b>예요. 규칙적인 작은 파도에서 수면 1m²당 평균 에너지는 파고의 제곱에 비례해요.</p>",
       c:S=>slide(S,"wave","파고",1,5,"m")+`<p>바닷물 1m³의 무게를 10kN으로 보면 10 × ${S.wave}² ÷ 8 ≈ <b>${energy(S.wave).toFixed(2)}kJ/m²</b>예요.</p>`,scene:coast},
      {n:"방파제",k:trial,h:"항구 안의 파도를 낮춰요",
       b:"<p>방파제는 파도를 되돌려 보내고, 돌 틈에서 물이 뒤섞이면서 에너지를 잃게 해요. 안쪽 파고가 절반이면 에너지는 얼마나 남을까요?</p>",
       c:S=>slide(S,"pass","남은 파고 비율",10,90,"%",10)+`<p>바깥 에너지의 <b>${S.pass**2/100}%</b>가 남아요.</p>`,scene:coast},
      {n:"방조제",k:"과정",h:"바닷물이 드나드는 길을 막아요",
       b:"<p>얕은 바다를 땅으로 바꾸는 일을 <b>간척</b>이라고 해요. 이번에는 바닷물이 안으로 들어오지 않도록 둑인 방조제를 이어요.</p><p>수문이나 펌프로 안에 남은 물을 빼요.</p>",scene:coast},
      {n:"매립",k:"원리",h:"흙을 채워도 땅은 더 내려가요",
       b:"<p>안쪽에 흙을 쌓아 높이면 무른 점토가 눌려요. 처음에는 틈 속 물이 새 무게를 많이 받아요.</p><p>물이 서서히 빠지면서 흙알 사이가 좁아져 땅이 내려가요. 이 과정이 <b>압밀</b>이에요.</p>",scene:coast},
      {n:"압밀 시간",k:trial,h:"물이 빠질 거리의 제곱이 중요해요",
       b:"<p>점토 단면을 볼게요. 위로만 물이 나가면 맨 아래 물이 가장 멀리 가요. 압밀 속도를 나타내는 계수를 2m²/년으로 놓아요.</p>",
       c:S=>slide(S,"thickness","점토 두께",2,10,"m")+`<p>예상 침하량의 90%까지<br>0.848 × ${path(S)}² ÷ 2 ≈ <b>${years(S).toFixed(2)}년</b></p>`,scene:clay},
      {n:"양면 배수",k:trial,h:"아래로도 물이 나갈 수 있다면?",
       b:"<p>같은 4m 점토 아래에 물이 잘 통하는 모래층이 있으면 가운데 물이 가장 멀리 가요. 최장 거리가 절반이면 시간은 ¼로 줄어요.</p>",
       c:S=>ctl(picks("배수 방향","both",["위만","위아래"],S.both))+`<p>0.848 × ${path(S)}² ÷ 2 ≈ <b>${years(S).toFixed(2)}년</b></p>`,scene:clay}
    ]};
})();

startApp("civil",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
