"use strict";

// 공의 앞쪽 반구를 정면에서 본 모습. 한 줄씩 같은 색의 칸을 묶어요.
const [SPECULAR,SHADOW,BOUNCE,GPU]=(()=>{
  const rad=a=>a*Math.PI/180, sin=a=>Math.sin(rad(a)), cos=a=>Math.cos(rad(a));
  const f=x=>+x.toFixed(3), positive=x=>Math.max(0,x), shine=(a,p)=>positive(cos(a))**p;
  SIZE.gfx4Ball=[252,8,230];
  ART.gfx4Ball=(w,d,h,{lamp,power,paint,vertex})=>{
    const [cx,cy]=P(w/2,d/2,h/2), R=108;
    let svg=`<ellipse cx="${cx}" cy="${cy+121}" rx="86" ry="12" style="fill:#253351;opacity:.16"/>`;
    const tint=[[64,121,220],[205,78,51],[160,163,174]][paint];
    // 정면 조명에서 세 꼭짓점의 중심 거리가 같아 보간값도 같아요.
    const radius=81, corner=positive(1-2*(radius/R)**2)**power;
    for(let j=-R;j<R;j+=3){
      let prev="",start=-R;
      for(let i=-R;i<=R;i+=3){
        const u=(i+1.5)/R,v=(j+1.5)/R,q=1-u*u-v*v;
        let color="";
        if(q>=0){
          const z=Math.sqrt(q), l=positive(u*sin(lamp)+z*cos(lamp));
          const spot=vertex?corner:positive(2*z*l-cos(lamp))**power;
          color="rgb("+tint.map(t=>Math.min(255,Math.round(t*(.18+.82*l)+255*spot))).join(",")+")";
        }
        if(color!==prev){
          if(prev) svg+=`<rect class="n" x="${cx+start}" y="${cy+j}" width="${i-start+.2}" height="3.2" style="fill:${prev}"/>`;
          start=i; prev=color;
        }
      }
    }
    if(vertex!==undefined) svg+=`<polygon points="${pts(seq(3,i=>[cx+radius*sin(120*i),cy-radius*cos(120*i)]))}" style="fill:none;stroke:white;stroke-width:2"/>`;
    return svg;
  };
  const ball=(lamp,power,paint=0,vertex)=>({B:[part("gfx4Ball","orb",0,0,{lamp,power,paint,vertex})]});
  const flat=(x,z)=>[x/C,0,220+z+x/(2*C)];
  const wire=(a,b,tone="sun",arrow=1)=>({p:[flat(...a),flat(...b)],tone,arrow,over:1});
  const shape=(id,points,tone)=>prism(id,points.map(p=>{const [x,,z]=flat(...p);return [x,z]}),{t:5,y:-6,tone});
  const rect=(id,x,z,w,h,t)=>shape(id,[[x,z],[x+w,z],[x+w,z+h],[x,z+h]],t);
  const dot=(id,x,z,r,t)=>shape(id,circleP().map(([a,b])=>[x+2*r*a,z+2*r*b]),t);
  const aim=(a,r=166)=>[r*sin(a),r*cos(a)];
  function mirror(a,v,glass){
    const O=[0,0],A=aim(-a),D=aim(glass===undefined?a:180-glass);
    const B=[rect("surface",-192,glass===undefined?-13:-177,384,glass===undefined?13:177,glass===undefined?"dark":"ghost"),dot("lamp",...A,12,"sun")];
    const W=[wire([0,-10], [0,193],"",0),wire(A,O),wire(O,D,"acc")];
    if(v!==undefined){
      const [x,z]=aim(v,211);
      B.push(dot("eye",x,z,14,""),dot("pupil",x,z,6,"dark"));
      W.push(wire(O,[x,z],"mute",0));
    }
    if(glass!==undefined) W.push(wire(O,[0,-175],"mute",0));
    return {B,W,V:[flat(-215,220),flat(215,-45)]};
  }
  const slide=(S,k,label,lo,hi,step=1,u="")=>range(label,k,S[k],lo,hi,step,S[k]+u,lo+u,hi+u);
  const choose=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const step=(n,h,b,control,answer,r,scene,label,value,legend=SIM)=>({
    n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c:S=>ctl(control(S))+"<p>"+answer(S)+"</p>",r,scene,legend,hud:S=>[[label,String(value(S)),1]]
  });
  const lesson=(id,title,sub,key,init,steps)=>({id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),enter:()=>{},acts:{},
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),steps});
  const lam=S=>positive(cos(S.angle)), sum=S=>S.fill/100+.5*lam(S)+S.side/200;
  function lights(S,two){
    const a=S.angle,B=[part("pad","floor",0,0,{w:240,d:154}),...chart([two?S.fill/100:0,(two ? .5:1)*lam(S),two?S.side/200:0],{x:164,unit:160,tone:i=>["steel","sun","acc"][i]})];
    const W=[{p:[[0,0,10],[0,0,192]],tone:"solid",arrow:1,over:1}];
    for(const [i,t] of (two?[a,-60]:[a]).entries()){
      const x=-168*sin(t),z=10+168*cos(t);
      B.push(part("bar","light"+i,x,0,{z,w:24,d:24,h:16,m:i?(S.side?"acc":"off"):"sun"}));
      W.push({p:[[0,0,10],[x,0,z]],tone:i?(S.side?"acc":"mute"):"sun",arrow:1,over:1});
    }
    return {B,W};
  }
  more(KEEP.lighting,{init:{angle:60,fill:10,side:60},goals:[["뒷빛 걸러 내기",0],["조명 더하기",1]],steps:[
    step("뒷면의 빛","빛이 면 뒤로 가면요?","종이 앞면에 손전등을 비춰요. 길이 1인 법선 (0, 1)과 광원 방향 (가로, 높이)의 같은 자리끼리 곱해 더하면 <b>내적</b>이에요.",
      S=>slide(S,"angle","법선과 이룬 각",0,150,5,"°"),
      S=>`0 × (${f(-sin(S.angle))}) + 1 × (${f(cos(S.angle))}) ≈ ${f(cos(S.angle))}. 음수를 잘라 밝기는 ${pct(lam(S))}예요.`,
      "빛을 통과시키지 않는 면이에요. 뒤에서 온 빛은 앞면을 직접 밝히지 못해요.",S=>lights(S,false),"앞면 밝기",S=>pct(lam(S))),
    step("빛 더하기","그늘에도 빛을 남겨요","앞 단계의 노란 등을 절반 세기로 낮춰요. 옆등은 법선에서 60° 기울였어요. 주변에서 돌아온 빛은 일정한 <b>환경광</b>으로 어림해요.",
      S=>slide(S,"side","옆등 세기",0,100,10,"%")+slide(S,"fill","최소 밝기",0,30,5,"%"),
      S=>`기본 ${f(S.fill/100)} + 노랑 ${f(.5*lam(S))} + 옆등 ${f(S.side/200)} ≈ ${f(sum(S))}. 여기선 1까지만 표시해요.`,
      "빛은 밝기에 비례하는 값으로 더해요. 밝은 곳의 차이를 살리려면 화면에 옮길 때 범위를 눌러 담기도 해요.",S=>lights(S,true),"표시 밝기",S=>pct(Math.min(1,sum(S))))
  ]});
  function hit(S){
    const s=S.pitch/100,a=1+s*s,D=25-21*a,t=(5-Math.sqrt(D))/a;
    return {D,t,x:-180+48*t,z:48*s*t};
  }
  more(KEEP.rays,{init:{pitch:20,block:0},goals:[["빛까지 길 확인하기",0]],steps:[
    step("그림자 광선","맞은 점에서 등까지 가요","반지름 2, 중심 깊이 5인 공이에요. 첫 점에서 등으로 <b>그림자 광선</b>을 보내요. 등보다 가까운 곳에 판이 있으면 직접 빛이 막혀요.",
      S=>slide(S,"pitch","기울기 × 100",0,40,5)+choose(S,"block","판 위치","없음","등 앞","등 너머"),
      S=>{const {D,t}=hit(S);return `D = 25 − 21(1 + ${S.pitch/100}²) ≈ ${f(D)}. 첫 깊이 ≈ ${f(t)}. ${S.block===1?"판에서 멈춰요.":"등까지 닿아요."}`},
      "출발한 공을 바로 다시 만났다고 잘못 세지 않도록 시작점을 표면에서 살짝 띄워요.",
      S=>{const {x,z}=hit(S),A=[x,z],lamp=[-130,172],B=[dot("sphere",60,0,96,"acc"),dot("lamp",...lamp,13,"sun"),dot("eye",-180,0,8,"dark")];
        const t=S.block===1 ? .55:1.23,Q=[x+t*(lamp[0]-x),z+t*(lamp[1]-z)];
        if(S.block) B.push(rect("blind",Q[0]-34,Q[1],68,8,"dark"));
        return {B,W:[wire([-180,0],A,"solid"),wire(A,S.block===1?Q:lamp)]}},
      "직접 빛",S=>S.block===1?"가림":"도착")
  ]});
  const power=S=>S.smooth?64:5, gloss=S=>shine(S.eye-40,20);
  const spec=lesson("specular","반짝이는 점","공에 비친 전등을 눈으로 따라가요.","정반사 거칠기 지수 하이라이트",{smooth:1,inc:35,eye:45,exp:20,color:1,mode:0,turn:30},[
    step("표면 비교","전등이 얼마나 퍼져 보일까요?","닦은 구두에는 전등이 작게 맺혀요. 가죽이 거칠면 작은 면들이 제각각 기울어 빛이 여러 방향으로 튕겨요.",
      S=>choose(S,"smooth","공 표면","거칠게","매끈하게"),S=>S.smooth?"가운데에 흰 점이 모여요.":"흰빛이 넓게 번져요.",
      "빛이 거울 방향 근처에 모이는 성질을 정반사라고 해요. 여기서는 가장 밝은 값은 그대로 두고 폭만 바꿔요.",S=>ball(0,power(S)),"중심에서 15° 벗어난 반사",S=>pct(shine(15,power(S)))),
    step("거울 방향","법선을 사이에 두고 튕겨요","탁구공이 바닥을 튀어 오르듯 빛도 높이 방향만 뒤집혀요. 점선인 <b>법선</b>을 기준으로 양쪽 각도가 같아요.",
      S=>slide(S,"inc","입사각",5,80,5,"°"),S=>`들어올 때 (${f(sin(S.inc))}, ${f(-cos(S.inc))}) → 나갈 때 (${f(sin(S.inc))}, ${f(cos(S.inc))})예요.`,
      "기울어진 거울에서는 들어오는 방향에서 법선에 나란한 성분을 두 번 빼요.",S=>mirror(S.inc),"반사각",S=>S.inc+"°"),
    step("눈의 위치","반사된 빛을 눈으로 받아요","오른쪽 눈을 보라 화살표에 맞춰 보세요. 두 방향의 각도 차가 작으면 <b>코사인</b>이 1에 가까워져요.",
      S=>slide(S,"eye","눈과 법선",0,85,5,"°"),S=>`차이 ${Math.abs(S.eye-40)}°의 코사인을 20제곱하면 약 ${f(gloss(S))}예요.`,
      "매끈한 찻잔을 돌리지 않고 고개만 옮겨도 반짝이는 자리가 달라져요.",S=>mirror(40,S.eye),"반짝임",S=>pct(gloss(S))),
    step("빛의 폭","몇 번 곱할까요?","1보다 작은 양수는 거듭 곱할수록 작아져요. 곱하는 횟수인 <b>지수</b>를 키워 흰 점의 가장자리를 좁혀 보세요.",
      S=>slide(S,"exp","지수",2,100,2),S=>`20°의 코사인(약 0.94)을 ${S.exp}번 곱하면 밝기는 ${pct(shine(20,S.exp))}예요.`,
      "각도 차가 0°인 곳은 1을 몇 번 곱해도 1이에요.",S=>ball(0,S.exp),"20° 옆",S=>pct(shine(20,S.exp))),
    step("바탕색","빨간 공에도 흰 점이 보여요","흰 등을 플라스틱 공에 비춰요. 안쪽에서 퍼져 나온 빛은 물감 색을 띠고 표면에서 바로 튕긴 빛은 거의 흰색이에요.",
      S=>choose(S,"color","바탕","파랑","빨강","회색"),S=>`${["파란","빨간","회색"][S.color]} 바탕 위에 같은 흰빛을 더했어요.`,
      "금이나 구리 같은 금속은 표면에서 반사된 빛 자체에도 색이 돌아요.",S=>ball(-35,36,S.color),"광원",()=>"흰색"),
    step("계산 위치","점 셋만 보면 놓칠 수 있어요","삼각형 한가운데에 작은 빛이 맺혔어요. 꼭짓점 셋에서 반짝임이 0이면 그 값을 섞어도 0이에요.",
      S=>choose(S,"mode","반짝임 계산","꼭짓점 셋","칸마다"),S=>S.mode?"가운데 칸에서 법선과 눈 방향을 다시 따져 흰 점을 찾았어요.":"세 꼭짓점에는 흰 점이 닿지 않아요.",
      "이 예는 반짝임만 비교해요. 실제로는 꼭짓점의 법선을 칸마다 섞고 길이를 1로 맞춰 쓰기도 해요.",S=>ball(0,80,0,!S.mode),"중앙 반짝임",S=>S.mode?"100%":"0%"),
    step("공 칠하기","등을 옮겨 점을 찾아요","앞에서 정면으로 보는 공이에요. 공의 각 칸에서 법선을 구하고 퍼지는 빛에 반짝임을 더해요.",
      S=>slide(S,"turn","등 방향",-80,80,5,"°")+choose(S,"smooth","표면","거칠게","매끈하게"),S=>`가장 잘 튕기는 법선은 눈과 등 사이인 ${S.turn/2}° 쪽이에요.`,
      "멀리 있는 등과 눈을 가정했어요. 공의 가장자리로 갈수록 같은 각도만큼 움직여도 화면에서 덜 옮겨 가요.",S=>ball(S.turn,power(S),S.color),"지수",power)
  ]);

  function board(n,shade,mark=-1){
    const w=320/n;
    return {B:seq(n*n,k=>{
      const i=k%n,j=Math.floor(k/n);
      return part("bar","tile"+k,(i+.5)*w-160,(j+.5)*w-160,{w:w-1,d:w-1,h:k===mark?22:7,m:shade(i,j)});
    })};
  }
  const depth=(i,j,left)=>i>=left&&i<left+3&&j>=2&&j<6?3:5;
  const lit=S=>S.col<3||S.col>5, samples=S=>[1,3,5][S.filter];
  const edge=(i,j,n)=>i+.5<(j+.5)*.6+.2*n;
  const coverage=(i,j,n,m)=>mean(seq(m,k=>+edge(i+k-(m-1)/2,j,n)));
  const gray=v=>["white","steel","teal","navy"][Math.round(v*3)];
  function area(S){
    const B=[rect("ground",-194,0,388,9,"dark"),rect("blind",-49,92,98,8,"acc")],W=[];
    const a=S.width;
    B.push(rect("source",-a-6,186,2*a+12,12,"sun"));
    for(const x of new Set([-a,a])) for(const e of [-49,49]) W.push(wire([x,192],[2*e-x,0],"sun",0));
    B.push(rect("shade",-98+a,-14,196-2*a,14,"dark"));
    if(a) for(const s of [-1,1]) B.push(rect("soft"+s,s*98-a,-14,2*a,14,"acc"));
    return {B,W};
  }
  const length=S=>2/Math.tan(rad(S.sun));
  const shadow=lesson("shadow","그림자 만들기","등의 자리에서 내려다보며 그늘을 찾아요.","그림자 지도 깊이 편향 면 광원 해상도",{left:2,col:4,filter:0,width:30,bias:0,sun:45,res:1},[
    step("등의 시선","등이 먼저 만난 곳을 적어요","손전등에 카메라를 달았다고 생각해요. 위에서 본 8×8칸에 가장 가까운 깊이를 적은 표가 <b>그림자 지도</b>예요.",
      S=>slide(S,"left","가림판 왼쪽 칸 번호",0,5),S=>`0번부터 세면 ${S.left}~${S.left+2}열의 짙은 12칸은 깊이 3, 나머지는 바닥 깊이 5예요.`,
      "여기서는 빛이 나란히 내려와요. 눈에 보이지 않는 가림판도 빛 쪽에서는 보일 수 있어요.",S=>board(8,(i,j)=>depth(i,j,S.left)===3?"navy":"white"),"바닥까지 도달",()=>64-3*4+"칸"),
    step("한 칸 비교","바닥까지 길이 열렸나요?","가림판을 3~5열에 고정했어요. 솟은 칸은 지금 살펴보는 바닥이에요. 지도 값과 그 바닥의 깊이를 견줘 보세요.",
      S=>slide(S,"col","4행에서 고른 열",0,7),S=>lit(S)?"5 = 5라서 바닥이 빛을 받아요.":"3 < 5라서 가림판 뒤에 바닥이 숨어요.",
      "지도와 비교할 깊이는 둘 다 빛을 기준으로 재야 해요.",S=>board(8,(i,j)=>j===4&&i===S.col?(lit(S)?"sun":"bad"):depth(i,j,3)===3?"navy":"white",32+S.col),"판정",S=>lit(S)?"빛":"그늘"),
    step("경계 섞기","계단을 잘게 흐려 봐요","비스듬한 그늘을 칸마다 밝음과 어둠으로만 나누면 계단이 보여요. 이웃까지 각각 비교하고 가려진 비율로 칠해요.",
      S=>choose(S,"filter","가로로 비교할 범위","한 칸","세 칸","다섯 칸"),S=>`5행 5열은 ${samples(S)}곳 중 ${Math.round(coverage(5,5,10,samples(S))*samples(S))}곳이 가려져요. 번호는 0부터 세요.`,
      "깊이부터 평균을 내면 가까운 판과 먼 바닥 사이에 없는 면이 생길 수 있어요.",S=>board(10,(i,j)=>gray(coverage(i,j,10,samples(S)))),"가린 비율",S=>pct(coverage(5,5,10,samples(S)))),
    step("등의 넓이","등의 일부만 보인다면요?","작은 점 하나에서 나오는 빛과 넓은 <b>면 광원</b>을 비교해요. 가운데 판이 등의 일부만 가리는 곳이 반그림자예요.",
      S=>slide(S,"width","등의 반쪽 폭",0,70,10),S=>S.width?`판을 중간에 놓아서 바닥 아래 보라색 띠 하나의 폭은 등 너비와 같은 ${2*S.width}예요.`:"점 하나에서 비추면 반그림자 폭은 0이에요.",
      "벽에 손 그림자를 만들 때 손을 벽 가까이 옮기면 흐린 테두리가 좁아져요.",area,"완전히 가린 폭",S=>196-2*S.width),
    step("얼룩 없애기","같은 바닥인데 그늘일까요?","바닥 깊이 5가 반올림 오차로 지도에 4.99로 남은 칸이 있어요. 비교할 때 바닥 깊이에서 작은 값인 <b>편향</b>을 빼요.",
      S=>slide(S,"bias","뺄 값",0,.04,.01),S=>`5 − ${S.bias} = ${f(5-S.bias)}. ${S.bias<.01?"4.99보다 커서 얼룩이 보여요.":S.bias>=.03?"4.97인 진짜 가림판도 놓쳐요.":"4.97인 가림판의 그늘만 남아요."}`,
      "너무 많이 띄우면 발밑 그림자가 떨어져 보여요. 표면 기울기에 따라 값을 달리하기도 해요.",S=>board(8,(i,j)=>5-S.bias>(depth(i,j,2)===3?4.97:(i+j)%2?4.99:5)?"navy":"white"),"오차 보정",S=>S.bias,EX),
    step("해와 막대","해가 낮으면 길어져요","높이 2인 막대를 평지에 세워요. 해가 지면과 이루는 각인 <b>고도</b>로 그림자 길이를 구해요.",
      S=>slide(S,"sun","해의 고도",20,80,5,"°"),S=>`높이 ÷ 길이가 고도의 탄젠트예요. 길이 = 2 ÷ tan(${S.sun}°) ≈ ${f(length(S))}예요.`,
      "45°에 맞춰 보세요. 직각삼각형의 두 변 길이가 같아져요.",S=>{const x=-90+48*length(S);return {B:[rect("pole",-96,0,6,96,"acc"),rect("floor",-180,-10,398,10,""),rect("shadow",-90,-10,x+90,10,"dark")],W:[wire([-90-82*cos(S.sun),96+82*sin(S.sun)],[x,0])]}},"길이",S=>f(length(S))),
    step("판 크기","같은 땅을 더 잘게 나눠요","같은 넓이를 담는 지도의 한 변을 두 배로 늘려 보세요. 한 칸이 맡는 땅의 폭은 반으로 줄어요.",
      S=>choose(S,"res","한 변","4칸","8칸","16칸"),S=>`한 변 16m를 ${4<<S.res}칸에 담으면 칸 너비는 ${16/(4<<S.res)}m예요.`,
      "한 변을 두 배로 늘릴 때 깊이를 기억할 자리는 네 배가 필요해요.",S=>{const n=4<<S.res;return board(n,(i,j)=>edge(i,j,n)?"navy":"white")},"깊이 값",S=>(4<<S.res)**2+"개")
  ]);
  function room(n,gap=260,ratio=1){
    const B=[-1,1].map(s=>rect("wall"+s,s*gap/2-5,-140,10,280,"acc")),W=[];
    let a=[0,-118];
    for(let i=0;i<=n;i++){
      const b=[(i%2?-1:1)*gap/2,-118+(i+.5)*236/(n+.5)];
      W.push(wire(a,b,i&&ratio**i<.5?"mute":"sun"));a=b;
    }
    return {B,W};
  }
  const bend=S=>Math.asin(sin(S.inc)/1.5)*180/Math.PI, refl=S=>.04+.96*(1-cos(S.look))**5;
  const bounce=lesson("bounce","거울과 유리","한 줄의 빛을 다음 표면까지 따라가요.","반사 굴절 프레넬 광선 재귀",{inc:40,limit:3,look:60,rate:80,count:2,gap:260},[
    step("거울 한 번","바닥에서 어디로 갈까요?","거울에 비친 물체를 찾으려면 눈에서 보낸 선을 한 번 꺾어요. 거울까지 높이 1을 내려오며 오른쪽으로 간 만큼 다시 나아가요.",
      S=>slide(S,"inc","법선에서 잰 각",5,75,5,"°"),S=>`높이 1까지 돌아오면 가로 이동은 2 × tan(${S.inc}°) ≈ ${f(2*sin(S.inc)/cos(S.inc))}예요.`,
      "거울 뒤에 물체가 있는 듯 보이는 까닭은 눈이 받은 빛을 곧게 연장해 보기 때문이에요.",S=>mirror(S.inc),"나가는 각",S=>S.inc+"°"),
    step("멈출 때","마주 보는 거울 사이에서","미용실 거울 속에 거울이 이어져요. 다음 거울을 찾아갈 때마다 일이 늘어서 <b>반사 횟수</b>에 한도를 둬요.",
      S=>slide(S,"limit","허용할 반사",0,7),S=>`처음 한 줄에 ${S.limit}줄을 더해 ${S.limit+1}구간을 살펴봐요.`,
      "한도에 닿았을 때 남은 빛을 검게 처리하면 먼 반사가 어둡게 끊겨요.",S=>room(S.limit),"구간",S=>1+S.limit),
    step("유리 속","유리 쪽으로 들어가면요?","물컵 속 빨대가 꺾여 보이듯 빛이 경계에서 방향을 바꿔요. 이 <b>굴절</b>을 공기 1, 유리 1.5라는 굴절률로 계산해요.",
      S=>slide(S,"inc","공기 쪽 각",5,75,5,"°"),S=>`유리 쪽 각의 사인 = sin(${S.inc}°) ÷ 1.5 ≈ ${f(sin(S.inc)/1.5)}. 각은 약 ${f(bend(S))}°예요.`,
      "각은 법선에서 재요. 유리 종류와 빛의 색에 따라 굴절률도 조금씩 달라요.",S=>mirror(S.inc,undefined,bend(S)),"굴절각",S=>f(bend(S))+"°"),
    step("창의 반사","옆에서 보면 창이 거울 같아요","창을 비스듬히 보면 바깥 풍경 위에 내 얼굴이 진하게 겹쳐요. 각도에 따라 되돌아오는 빛의 비율이 달라지는 <b>프레넬 효과</b>예요.",
      S=>slide(S,"look","시선과 법선",0,89,1,"°"),S=>`반사율을 0.04 + 0.96 × (1 − cos ${S.look}°)⁵으로 어림하면 ${pct(refl(S))}예요.`,
      "공기에서 유리로 가는 한 경계만 봐요. 두 막대는 반사와 통과 몫이에요.",S=>{const B=chart([refl(S),1-refl(S)],{sp:180,w:85,unit:200,tone:i=>i?"teal":"sun"});return {B,L:[under(B[0],"반사"),under(B[1],"통과")]}},"반사율",S=>pct(refl(S))),
    step("남는 빛","거울을 지날 때마다 줄어요","한 번 튕길 때마다 일정한 비율만 남겨요. 처음부터 다섯 번 반사할 때까지 막대 높이를 따라가세요.",
      S=>slide(S,"rate","한 번에 남는 몫",10,100,5,"%"),S=>`다섯 번 뒤에는 (${S.rate/100})⁵ ≈ ${f((S.rate/100)**5)}만 남아요.`,
      "빛이 거의 남지 않은 길은 일찍 멈춰 계산을 아낄 수 있어요.",S=>({B:chart(seq(6,i=>(S.rate/100)**i),{unit:190,sp:64,tone:i=>i?"acc":"sun"})}),"다섯 번 뒤",S=>pct((S.rate/100)**5)),
    step("갈라지는 길","두 갈래를 다 따라가면요?","16×12칸에서 한 줄씩 출발해요. 유리를 만날 때마다 반사와 굴절을 둘 다 따라간다고 가정해요.",
      S=>slide(S,"count","갈라지는 횟수",0,4),S=>`한 칸에 ${2**(S.count+1)-1}줄, 전체는 192 × ${2**(S.count+1)-1} = ${num(192*(2**(S.count+1)-1))}줄이에요.`,
      "그림은 한 칸의 갈래예요. 다음 물체를 만나지 못하면 그 길은 더 갈라지지 않아요.",
      S=>{const W=[wire([-220,0],[-148,0])];for(let i=0;i<S.count;i++)for(let j=0;j<2**i;j++)for(let k=0;k<2;k++) W.push(wire([i*90-148,300*((j+.5)/2**i-.5)],[i*90-58,300*((2*j+k+.5)/2**(i+1)-.5)],k?"acc":"sun",0));return {B:[dot("origin",-220,0,9,"sun")],W,V:[flat(-230,-160),flat(230,160)]}},"마지막 갈래",S=>2**S.count+"개"),
    step("거울 방","거울 두 장을 배치해요","두 거울 사이 한가운데서 출발해요. 같은 높이까지 같은 횟수로 튕기도록 방향을 조절해요. 간격을 넓히면 길은 얼마나 늘까요?",
      S=>slide(S,"gap","거울 간격",100,360,20)+slide(S,"limit","반사 횟수",0,7),S=>`가로로 합쳐 ${(S.limit+.5)*S.gap}, 위로 236만큼 가요. 전체 길이는 약 ${f(Math.hypot(236,(S.limit+.5)*S.gap))}이에요.`,
      "그림의 흐린 선은 앞에서 고른 반사율로 계산했을 때 빛이 절반 미만으로 남은 구간이에요.",S=>room(S.limit,S.gap,S.rate/100),"남은 빛",S=>pct((S.rate/100)**S.limit))
  ]);

  const phases=["점","삼각형","칸","색"];
  function pipeline(S){
    const B=[],W=[],a=[[-100,-80],[100,-80],[0,100]];
    if(S.phase===1) B.push(shape("face",a,"acc"));
    if(S.phase<2) a.forEach(([x,z],i)=>B.push(dot("pt"+i,x,z,9,"sun")));
    else for(let j=0;j<10;j++)for(let i=0;i<10;i++){
      const x=i*20-90,z=j*20-70;
      B.push(rect("cell"+(10*j+i),x-9,z-9,18,18,Math.abs(x)*1.8+z<=100?(S.phase===2?"acc":i<4?"sun":j<3?"dark":"acc"):"ghost"));
    }
    return {B,W,V:[flat(-170,-125),flat(170,135)]};
  }
  const times=S=>[4,S.cost,6], tasks=S=>[1,4,16][S.lanes];
  const gpu=lesson("gpu","그림 한 장이 만들어지는 길","한 장을 그리는 일을 나누고 시간을 재요.","GPU 병렬 처리 셰이더 병목 FPS",{phase:0,lanes:1,unit:0,tris:12,fps:60,cost:10,mix:1},[
    step("한 장의 순서","점 셋이 그림으로 바뀌어요","색칠 공부처럼 윤곽을 잡고 안을 채워요. 그림 계산을 맡는 <b>그래픽 처리 장치(GPU)</b>가 할 일을 순서대로 살펴봐요.",
      S=>choose(S,"phase","과정",...phases),S=>["세 점을 화면에 옮겼어요.","순서대로 이어 면을 만들었어요.","중심이 안에 든 칸을 골랐어요.","살아남은 칸에 무늬와 빛을 입혔어요."][S.phase],
      "한 장을 만드는 여러 단계가 이어지는 구성을 그래픽 파이프라인이라고 해요.",pipeline,"단계",S=>S.phase+1+" / 4"),
    step("일 나누기","같은 계산을 나란히 해요","색칠할 곳이 4,096개예요. 서로의 답을 기다릴 필요가 없다면 여러 곳을 한 번에 계산하는 <b>병렬 처리</b>가 가능해요.",
      S=>choose(S,"lanes","한 번에","1개","4개","16개"),S=>`4,096 ÷ ${tasks(S)} = ${num(4096/tasks(S))}차례예요. 노란 칸이 첫 묶음이에요.`,
      "일마다 걸리는 시간이 같다고 봤어요. 자료를 가져오느라 기다리면 계산 자리가 비기도 해요.",S=>board(8,(i,j)=>8*j+i<tasks(S)?"sun":"steel"),"처음 64개 중 동시 처리",tasks),
    step("두 계산","어디에서 무엇을 구할까요?","점을 옮기는 프로그램과 칸에 들어갈 색을 구하는 프로그램을 나눠요. 이렇게 그리는 중에 실행하는 작은 프로그램을 <b>셰이더</b>라고 해요.",
      S=>choose(S,"unit","계산하는 자리","꼭짓점","덮인 칸"),S=>S.unit?"무늬를 읽고 빛을 반영해 색을 구해요.":"좌표에 표를 곱해 점의 위치를 구해요.",
      "같은 화면 칸을 여러 삼각형이 덮으면 색을 구할 후보도 여럿 생길 수 있어요.",S=>pipeline({phase:S.unit?3:0}),"구할 값",S=>S.unit?"색":"위치"),
    step("검사 횟수","칸마다 모든 면을 볼까요?","16×12칸을 삼각형마다 처음부터 끝까지 검사한다고 쳐요. 막대 하나는 한 면을 맡고 높이는 검사할 칸 수예요.",
      S=>slide(S,"tris","삼각형 수",2,20,2),S=>`192칸 × ${S.tris}개 = ${num(192*S.tris)}번이에요.`,
      "삼각형이 들어가는 작은 사각형 안에서만 칸을 찾으면 멀리 떨어진 칸은 건너뛰어요.",S=>({B:chart(seq(S.tris,()=>192),{w:17,sp:23,unit:.75})}),"검사",S=>num(192*S.tris)+"번"),
    step("한 장의 시간","1초를 몇 조각으로 나눌까요?","넘김책의 한 장을 <b>프레임</b>이라고 해요. 1초에 보여 줄 장수(FPS)를 정하면 한 장에 쓸 평균 시간이 나와요.",
      S=>slide(S,"fps","초당 장수",20,120,10),S=>`1,000밀리초 ÷ ${S.fps} ≈ ${f(1000/S.fps)}밀리초예요.`,
      "평균이 같아도 한 장씩 나오는 간격이 들쭉날쭉하면 움직임이 끊겨 보여요.",S=>{const a=part("clock","clock",-110,0),b=part("monitor","screen",110,0,{text:S.fps+" FPS"});return {B:[a,b],W:[link(a,b,{flow:go2(60/S.fps)})]}},
      "한 장",S=>f(1000/S.fps)+"ms"),
    step("병목 찾기","어디부터 줄일까요?","점, 색, 마무리 작업을 차례로 해요. 시간이 가장 많이 드는 <b>병목</b>부터 줄여 초당 60장에 맞춰 보세요.",
      S=>slide(S,"cost","색 계산 시간",2,14,1,"ms"),S=>`4 + ${S.cost} + 6 = ${10+S.cost}ms. ${10+S.cost<=1000/60?"한 장 예산 안에 들어와요.":"약 16.7ms를 넘어요."}`,
      "세 작업이 겹치지 않는 예예요. 실제로는 앞 장을 마무리하면서 다음 장을 시작할 수도 있어요.",
      S=>{const B=chart(times(S),{sp:155,w:80,unit:15,tone:i=>times(S)[i]===Math.max(...times(S))?"sun":"acc"});return {B,L:B.map((b,i)=>under(b,["점","색","마무리"][i]))}},"가장 긴 작업",S=>S.cost===6?"색과 마무리":S.cost>6?"색":"마무리",EX),
    step("섞어 그리기","반사만 광선에 맡겨요","삼각형으로 눈에 보이는 면을 먼저 구해요. 그중 거울인 칸에서만 광선을 한 줄씩 더 보내면 화면 밖 물체도 비출 수 있어요.",
      S=>choose(S,"mix","64칸 중 거울","없음","가운데 16칸","전체"),S=>`노란 칸에서만 반사를 찾아요. 전부 쏠 때보다 ${64-[0,16,64][S.mix]}줄을 아껴요.`,
      "그림자나 반사가 필요한 곳을 골라 두 방식을 함께 쓸 수 있어요.",S=>board(8,(i,j)=>S.mix===2||S.mix===1&&i>=2&&i<6&&j>=2&&j<6?"sun":i+j<7?"teal":"navy"),"추가 광선",S=>[0,16,64][S.mix]+"줄")
  ]);
  return [spec,shadow,bounce,gpu];
})();
