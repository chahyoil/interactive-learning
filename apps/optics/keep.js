/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const rad=Math.PI/180, angle=a=>(a/rad).toFixed(1)+"°";
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const beam=(points,tone="sun",arrow=1)=>({p:points.map(([x,z])=>[x,0,z]),tone,arrow,over:1});
const disk=(id,x,z,size,tone)=>({id,x:x-size/2,y:-8,z:z-size/2,w:size,d:8,h:size,...WHEEL,tone});
const slide=(S,label,key,min,max,step,unit,l,r)=>range(label,key,S[key],min,max,step,S[key]+unit,l,r);
const swatch=rgb=>`<span style="display:block;height:40px;border:1px solid var(--ink3);border-radius:7px;background:rgb(${rgb.join(",")})"></span>`;
// 엔진의 색상 클래스에 없는 색은 해당 단계가 열린 동안만 지정해요.
const paint=colors=>"<style>"+colors.map((color,i)=>`
  .scene .box.tint${i} path:not(.sil){fill:${color};stroke:${color}}
  .scene .box.tint${i} .r{filter:brightness(.68)}
  .scene .box.tint${i} .l{filter:brightness(.84)}
  .scene .wire.tint${i}{stroke:${color}}`).join("")+"</style>";

const L1=(()=>{
  const media=["공기","물","유리"], index=[1,1.33,1.5];
  const bend=S=>{
    const back=S.step===2, n=index[S.m], a=S.a*rad;
    const sine=Math.sin(a)*(back?n:1/n);
    return {a,n,b:sine>1?null:Math.asin(sine),back};
  };
  function boundary(S){
    const {a,b,back}=bend(S), sign=back?-1:1;
    const B=[{id:"glass",x:-235,y:-16,z:-174,w:470,d:16,h:174,tone:S.m?"acc":"ghost"}];
    const L=[{id:"air",x:184,y:0,z:117,dy:0,text:"공기"},
      {id:"medium",x:back?185:-185,y:0,z:-131,dy:0,text:media[S.m]}];
    const end=t=>[160*Math.sin(t),-sign*160*Math.cos(t)];
    return {B,L,W:[beam([[0,-185],[0,185]],"",0),
      beam([end(a).map(v=>-v),[0,0]],"sun",0),
      beam([[0,0],b===null?[160*Math.sin(a),-160*Math.cos(a)]:end(b)],b===null?"bad":"sun")]};
  }
  const spectrum=["#ef3840","#ff841b","#f6cb19","#20b758","#1689ff","#494bd8","#a048db"];
  const deviation=n=>2*Math.asin(n/2)-60*rad;
  return {id:"refraction",title:"빛이 꺾이는 이유",sub:"물속으로 들어간 빛과 유리 안에서 되돌아오는 빛을 따라가요.",
    legend:"점선은 경계에 수직인 법선이에요. 굴절률은 근삿값이에요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{m:S.step===2?2:1,a:[0,45,40,65,45][S.step]}),acts:{},
    goals:[["굴절률과 빛의 속도",0],["스넬의 법칙",1],["전반사와 광섬유",3],["색에 따른 굴절",4]],
    hud:S=>{
      if(S.step===4) return [["빨강 최소 편향",angle(deviation(1.51))],["보라 최소 편향",angle(deviation(1.53)),1]];
      if(S.step===3) return [["입사각","65°"],["임계각",angle(Math.asin(1.3/1.5))]];
      const {n,b,back}=bend(S);
      return back?[["임계각",angle(Math.asin(1/n))],["굴절각",b===null?"전반사":angle(b),1]]:
        [["굴절률",n.toFixed(2)],["진공 대비 속도",pct(1/n)],["굴절각",angle(b),1]];
    },
    steps:[
      {n:"속도",k:"개념",h:"물속에서는 빛이 느려져요",
       b:"<p>빛이 지나는 물질을 <b>매질</b>이라고 해요. 진공에서의 빛의 속도를 매질 속 속도로 나눈 값이 굴절률이에요.</p><p>물에 수직으로 들어가면 속도는 줄어도 방향은 그대로예요.</p>",scene:boundary},
      {n:"굴절",k:"직접 해보기",h:"비스듬히 들어가면 꺾여요",
       b:"<p>빛의 한쪽이 먼저 느려지면 법선 쪽으로 꺾여요. 공기에서 들어갈 때 <b>sin(굴절각) = sin(입사각) ÷ 굴절률</b>이에요. 이게 스넬의 법칙이에요.</p>",
       c:S=>ctl(picks("아래쪽 매질","m",media,S.m)+slide(S,"법선과 이루는 각","a",0,80,1,"°","수직","비스듬히")),scene:boundary},
      {n:"전반사",k:"직접 해보기",h:"유리 밖으로 못 나가요",
       b:"<p>유리에서 공기로 나갈 땐 법선에서 멀어져요. 굴절각이 90°가 되는 입사각을 <b>임계각</b>이라고 해요. 이보다 크면 빛이 모두 되돌아와요.</p>",
       c:S=>ctl(slide(S,"유리 안 입사각","a",0,80,1,"°","0°","80°"))+`<p>${bend(S).b===null?"1.5 × sin(입사각)이 1보다 커서 굴절각이 없어요.":"각도를 41°에서 42°로 올려 보세요."}</p>`,scene:boundary},
      {n:"광섬유",k:"원리",h:"빛을 가두고 멀리 보내요",
       legend:"심과 겉층의 굴절률을 1.5와 1.3으로 둔 예시예요.",
       b:"<p>광섬유는 굴절률이 큰 심을 굴절률이 작은 층으로 감싸요. 경계에 임계각보다 큰 각도로 닿는 빛은 <b>전반사를 거듭하며</b> 심을 따라가요.</p>",
       scene:()=>{const h=104*Math.tan(25*rad);
         return {B:[-1,0,1].map(i=>({id:i?"coat"+i:"glass",x:-230,y:-38,z:i<0?-25:i?h:0,w:460,d:38,h:i?25:h,tone:i?"dark":"acc"})),
           W:[beam(series(5,i=>[-208+i*104,i%2?h:0]),"sun thick")]};}},
      {n:"분산",k:"원리",h:"흰빛 속 색들이 갈라져요",
       legend:"색 간격은 키웠어요. 수치는 꼭짓각 60°인 프리즘의 색별 최소 편향각 예시예요.",
       b:"<p>보통 유리는 빨간빛보다 보랏빛의 굴절률이 커요. 프리즘을 지나면 보랏빛이 더 많이 꺾여 무지개색이 펼쳐져요.</p><p>빛의 방향이 바뀌는 각을 편향각이라고 해요.</p>",
       c:()=>paint([...spectrum,"#fff"]),
       scene:()=>({B:[prism("glass",[[-116,0],[0,201],[116,0]],{y:-52,t:52,tone:"ghost"})],
         W:[beam([[-116,0],[0,201],[116,0],[-116,0]],"solid",0),
           beam([[-238,27],[-58,100]],"solid thick",0),beam([[-238,27],[-58,100]],"solid tint7",0),
           ...spectrum.map((_,i)=>beam([[-58,100],[58+i,100-i*1.7],[240,56-i*18]],"solid thick tint"+i,0))]})}
    ]};
})();

const L2=(()=>{
  const image=(u,f=50)=>f*u/(u-f);
  const blur=S=>50/S.N*Math.abs(1-image(2000)/image(S.dist*1000));
  const lens=()=>prism("lens",circleP().map(([x,z])=>[x*40,z*184]),{y:-22,t:22,tone:"acc"});
  const axis=()=>beam([[-245,0],[245,0]],"",0);
  function focus(S){
    const v=image(S.u), x=-1.2*S.u, y=1.2*v, h=-48*v/S.u;
    const arrow=(id,x,h,tone)=>prism(id,[[-4,0],[4,0],[4,.68],[11,.68],[0,1],[-11,.68],[-4,.68]].map(([a,b])=>[x+a,h*b]),{y:-10,t:10,tone});
    return {B:[lens(),arrow("object",x,48,"dark"),arrow("copy",y,h,"sun")],
      W:[axis(),beam([[x,48],[0,48],[y,h]],"sun",0),beam([[x,48],[y,h]],"bad",0)]};
  }
  function stop(S){
    const radius=100/S.N, c=Math.max(3,blur(S)*300);
    // 센서의 보이는 단면에 착란원 중심과 두 광선의 끝을 맞춰요.
    return {B:[lens(),...[-1,1].map(i=>({id:"blade"+i,x:-96,y:-12,z:i<0?-95:radius,w:14,d:24,h:95-radius,tone:"dark"})),
      {id:"sensor",x:164,y:-54,z:-74,w:12,d:108,h:148,tone:"dark"},
      {id:"spot",x:176,y:-c/2,z:-c/2,w:2,d:c,h:c,axis:"x",p:circleP(),tone:"sun thin"}],
      W:[{...axis(),over:0},...[-1,1].map(i=>beam([[-220,i*radius],[0,i*radius],[178,i*(S.dist<2?1:-1)*c/2]],"sun",0))]};
  }
  return {id:"focus",title:"초점과 심도",sub:"렌즈가 빛을 모으는 곳과 사진에 담기는 범위를 찾아봐요.",legend:"초점 거리 50 mm인 얇은 볼록 렌즈의 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{u:100,ap:0,N:4,dist:3,f:50}),acts:{},
    goals:[["상이 맺히는 자리",1],["조리개와 착란원",2],["선명하게 보이는 거리",3],["초점 거리와 화각",4]],
    hud:S=>S.step===4?[["센서 폭","36 mm"],["가로 화각",angle(2*Math.atan(18/S.f)),1]]:
      S.step<2?[["상 거리",image(S.u).toFixed(1)+" mm",1],["크기 비율",(image(S.u)/S.u).toFixed(2)+"배"]]:
      [["구멍 지름",(50/S.N).toFixed(1)+" mm"],["착란원",(1000*blur(S)).toFixed(1)+" μm",1],["30 μm 기준",blur(S)<=.03?"선명":"흐림"]],
    steps:[
      {n:"빛 모으기",k:"개념",h:"화살촉이 아래에 맺혀요",
       b:"<p>화살촉에서 나온 두 빛줄기를 따라가 봐요. 렌즈 중심을 지난 빛은 그대로 가고, 축과 나란하던 빛은 꺾여 초점을 지나가요.</p><p>두 줄이 만난 자리에 거꾸로 된 화살촉의 <b>상</b>이 생겨요.</p>",scene:focus},
      {n:"상 거리",k:"직접 해보기",h:"물체를 가까이 옮겨 봐요",
       b:"<p>렌즈에서 물체까지를 u, 상까지를 v라고 해요. 초점 거리 f가 50 mm일 때 얇은 렌즈 식 <b>1/f = 1/u + 1/v</b>로 상의 자리를 찾아요.</p>",
       c:S=>ctl(slide(S,"물체 거리 u","u",75,200,1," mm","가까이","멀리"))+`<p>v = 50 × ${S.u} ÷ ${S.u-50} ≈ <b>${image(S.u).toFixed(1)} mm</b></p>`,scene:focus},
      {n:"조리개",k:"직접 해보기",h:"구멍을 줄이면 번짐도 줄어요",
       legend:"2 m에 초점을 맞추고 3 m의 점을 봐요. 번짐을 확대했어요.",
       b:"<p>조리개는 빛이 드는 구멍이에요. f값이 클수록 구멍이 작아요. 빛이 한 점에 모인 뒤 센서에 닿아 만든 원을 <b>착란원</b>이라고 해요.</p>",
       c:S=>ctl(slide(S,"조리개","N",2,16,1,"","크게 열기","조이기"))+`<p>구멍 지름은 50 mm를 f값 ${S.N}로 나눈 값이에요.</p>`,scene:stop},
      {n:"심도",k:"직접 해보기",h:"어디까지 또렷할까요?",
       legend:"초점은 2 m에 고정했어요. 착란원 지름 30 μm 이하는 선명하다고 가정해요.",
       b:"<p>선명해 보이는 거리 범위를 <b>심도</b>라고 해요. 물체를 움직이며 조리개를 조이면 이 범위가 어떻게 변하는지 보세요.</p>",
       c:S=>ctl(picks("조리개","ap",["f/4","f/8","f/16"],[4,8,16].indexOf(S.N))+slide(S,"물체 거리","dist",1.5,5.5,.1," m","가까이","멀리")),scene:stop},
      {n:"화각",k:"직접 해보기",h:"초점 거리가 길면 좁게 담겨요",
       legend:"멀리 있는 풍경을 담는 렌즈의 단면이에요. 센서 폭은 36 mm예요.",
       b:"<p>사진에 담기는 각도가 <b>화각</b>이에요. 센서 양 끝과 렌즈 중심을 이은 선을 풍경까지 늘여 봐요. 같은 센서라면 초점 거리가 짧을수록 넓게 담겨요.</p>",
       c:S=>ctl(slide(S,"초점 거리","f",20,100,1," mm","넓게","좁게")),
       scene:S=>({B:[lens(),{id:"sensor",x:2*S.f,y:-25,z:-36,w:9,d:25,h:72,tone:"dark"}],
         W:[axis(),...[-1,1].map(i=>beam([[2*S.f,36*i],[-200,-3600*i/S.f]]))]})}
    ],changed:(S,k)=>{if(k==="ap") S.N=[4,8,16][S.ap];}};
})();
const L3=(()=>{
  const filters=[2,1,2,1,0,1,2,1,2], colors=["#ff9c95","#83e89a","#99bcff"];
  const raw=S=>[40,S.g,60,120,200,160,80,180,100];
  const rgb=S=>series(3,k=>{
    const a=raw(S).filter((_,i)=>filters[i]===k);
    return a.reduce((sum,v)=>sum+v,0)/a.length;
  });
  const exposure=S=>100*4**(1-S.ap)*2**(S.time-1);
  const count=S=>[25,100,400][S.light];
  function grid(S){
    const values=raw(S);
    const B=[{id:"chip",x:-155,y:-155,z:-18,w:310,d:310,h:18,tone:"dark"}];
    filters.forEach((k,i)=>{
      const x=i%3*96-137,y=Math.floor(i/3)*96-137;
      const n=S.step<3?values[i]:S.step===3?0:Math.round(count(S)+Math.sqrt(count(S))*[-1,.4,1.6,-.8,.2,-1.4,1,-.4,.8][i]);
      const h=S.step<3?12:S.step===3?8+6*Math.sqrt(exposure(S)*2**S.iso):12;
      B.push({id:"cell"+i,x,y,z:0,w:82,d:82,h,top:S.step===0||S.step===4?String(n):"",tone:S.step===0?"":S.step<3?"dark":"sun",grow:1});
      if(S.step===1||S.step===2) B.push({id:"filter"+i,x,y,z:h+(S.step===1?38:0),w:82,d:82,h:9,top:"RGB"[k]+" "+n,ts:18,tone:"tint"+k});
    });
    return {B};
  }
  return {id:"sensor",title:"빛을 모으는 센서",sub:"빛을 센 숫자 아홉 개로 가운데 한 점의 색을 복원해요.",
    legend:"설명을 위해 만든 3 × 3 센서의 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{g:100,ap:1,time:1,iso:0,light:1}),acts:{},
    goals:[["센서 한 칸의 역할",0],["이웃으로 색 채우기",2],["노출 삼각형",3],["빛의 양과 잡음",4]],
    hud:S=>S.step===4?[["평균 전자 수",count(S)+"개"],["상대 잡음",pct(1/Math.sqrt(count(S))),1]]:
      S.step===3?[["모은 빛",exposure(S)+"%"],["출력 밝기",exposure(S)*2**S.iso+"%",1]]:
      S.step===2?rgb(S).map((v,i)=>[["빨강","초록","파랑"][i],v,i===1]):
      [["센서 칸","9개"],["가운데 값",S.step?"R 200":"200"]],
    steps:[
      {n:"빛 세기",k:"개념",h:"센서 한 칸이 빛을 모아요",
       b:"<p>렌즈가 만든 상을 작은 칸으로 나눠 받아요. 빛이 닿으면 전자가 생겨요. 셔터가 열려 있는 동안 모인 전자를 세어 밝기를 숫자로 바꿔요.</p>",scene:grid},
      {n:"색 필터",k:"원리",h:"한 칸에서 한 색을 읽어요",
       b:"<p>칸 위에 빨강(R), 초록(G), 파랑(B) 필터를 놓아요. <b>베이어 배열</b>은 두 칸씩 묶은 2 × 2 안에 초록이 두 개씩 있어요.</p><p>가운데는 빨강만 읽어서 초록과 파랑이 비어 있어요.</p>",c:()=>paint(colors),scene:grid},
      {n:"색 채우기",k:"직접 해보기",h:"이웃 네 칸의 평균을 내요",
       b:"<p>가운데 빨강은 그대로 둬요. 초록은 상하좌우, 파랑은 대각선 네 칸의 평균으로 채워요.</p>",
       c:S=>paint(colors)+ctl(slide(S,"위쪽 초록 칸","g",0,240,4,"","0","240"))+
         `<p>초록 (${S.g} + 120 + 160 + 180) ÷ 4 = <b>${rgb(S)[1]}</b></p>`+swatch(rgb(S)),scene:grid},
      {n:"노출",k:"직접 해보기",h:"세 설정으로 밝기를 바꿔요",
       legend:"높이는 출력 밝기의 제곱근이에요. f/4, 1/100초, ISO 100이 기준이에요.",
       b:"<p><b>노출 삼각형</b>에서 조리개와 셔터 시간은 모은 빛을 바꿔요. ISO를 올리면 같은 빛으로도 출력이 밝아져요.</p>",
       c:S=>ctl(picks("조리개","ap",["f/2","f/4","f/8"],S.ap)+picks("셔터 시간(초)","time",["1/200","1/100","1/50"],S.time)+picks("ISO","iso",["100","200","400"],S.iso)),
       scene:grid},
      {n:"잡음",k:"직접 해보기",h:"어두우면 왜 거칠어질까요?",
       legend:"균일한 빛에서 전자 수가 흔들리는 예시예요. 빛의 도착에 따른 잡음만 계산해요.",
       b:"<p>빛은 불규칙하게 도착해요. 평균 N개가 모이면 흔들림의 크기는 약 √N개예요. 빛을 네 배 모으면 <b>평균에 비해 흔들리는 비율</b>은 절반이 돼요.</p>",
       c:S=>ctl(picks("평균 전자 수","light",["25개","100개","400개"],S.light))+`<p>${Math.sqrt(count(S))} ÷ ${count(S)} = ${pct(1/Math.sqrt(count(S)))}</p>`,scene:grid}
    ]};
})();

const L4=(()=>{
  function atoms(S){
    const B=[],W=[], n=S.step?S.n:0;
    for(let i=0;i<4;i++){
      const x=-135+i*90, ready=i>=n;
      B.push(disk("atom"+i,x,ready?80:0,44,ready?"acc":"dark"));
      W.push(beam([[x-29,-22],[x+29,-22]],"solid",0));
      if(!S.step) W.push(beam([[x,-16],[x,52]],"sun"));
    }
    if(S.step) for(let i=0;i<=n;i++){
      const x=-192+90*n,z=80+(i-n/2)*22;
      W.push(beam(series(33,j=>[x-38+j*2,z+6*Math.sin(j*Math.PI/8)]),"sun"));
    }
    return {B,W};
  }
  function cavity(S){
    const B=[{id:"gain",x:-115,y:-34,z:17,w:230,d:34,h:72,tone:"acc"},
      {id:"mirror-1",x:-170,y:-78,z:-25,w:14,d:156,h:156,axis:"x",p:circleP(),tone:"dark"}];
    // 반투명 거울은 테두리만 그려서 통과하는 빛을 보여 줘요.
    const rim=x=>series(65,i=>[x,78*Math.cos(i*Math.PI/32),53+78*Math.sin(i*Math.PI/32)]);
    const W=[{p:rim(164),tone:"mute",over:1},{p:rim(156),tone:"solid",over:1},
      beam([[-156,53],[156,53]],"sun thick",0),beam([[156,53],[S.step===4?258:260,53]],"sun")];
    if(S.step===2){
      const x=156-Math.abs(S.t-312), dir=S.t<312?1:-1;
      W.push(beam([[x-16*dir,53],[x,53]],"solid thick"));
    }else if(S.step===3){
      const z=53+312*Math.tan(S.a*rad);
      W.push(beam([[-156,53],[156,z]],"bad"));
    }else{
      B.push({id:"paper",x:252,y:-154,z:-8,w:6,d:180,h:122,tone:"thin paper"});
      let y=12;
      [3,6,3,9,4,7,3,4,8,3,6,3,9,4,3].forEach((d,i)=>{
        y-=d;
        B.push({id:"stripe"+i,x:258,y,z:8,w:2,d,h:90,tone:"dark thin stripe"});
        y-=i%3===0?7:4;
      });
      W.push({p:[[260,0,53],[205,-82,158]],tone:"bad",arrow:1,over:1});
    }
    return {B,W,V:[[-184,30,135],[260,30,-32]]};
  }
  return {id:"laser",title:"레이저",sub:"원자가 내놓은 빛이 거울 사이를 오가며 커지는 과정을 봐요.",
    legend:"원자와 빛의 수, 크기, 이동 속도를 단순화한 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{n:0,t:0,a:18}),
    acts:{emit:S=>{S.n=(S.n+1)%5;},travel:(S,dt)=>{S.t=(S.t+dt*165)%624;}},
    goals:[["원자에 에너지 공급하기",0],["자극 방출",1],["공진기와 빛의 방향",3],["쓰임과 눈 안전",4]],
    hud:S=>S.step<2?[["들뜬 원자",4-S.n+"개"],["광자",S.step?S.n+1+"개":"0개",1]]:
      S.step===2?[["거울 사이","왕복"],["진행 방향",S.t<312?"오른쪽":"왼쪽",1]]:
      S.step===3?[["축에서 벗어난 거리",(312*Math.tan(S.a*rad)).toFixed(1)],["오른쪽 거울",312*Math.tan(S.a*rad)>78?"빗나감":"도달",1]]:
      [["쓰임","바코드 읽기"]],
    steps:[
      {n:"에너지",k:"개념",h:"원자에 에너지를 채워요",
       b:"<p>전기나 빛으로 에너지를 받은 원자는 <b>들뜬 상태</b>가 돼요. 그림에서 높이는 에너지를 뜻해요. 아래 선은 에너지를 내놓은 뒤의 자리예요.</p>",scene:atoms},
      {n:"자극 방출",k:"직접 해보기",h:"빛 하나가 둘이 돼요",
       b:"<p>빛 한 알을 광자라고 해요. 에너지가 딱 맞는 광자가 들뜬 원자를 지나며 <b>같은 색과 방향, 같은 파동 타이밍</b>의 광자를 더 내보내게 할 수 있어요.</p>",
       c:S=>ctl(act("emit",S.n===4?"다시 채우기":"다음 원자에서 방출"))+`<p>처음 한 알에 ${S.n}알이 더해져 ${S.n+1}알이 됐어요.</p>`,scene:atoms},
      {n:"공진기",k:"직접 해보기",h:"거울 사이를 왕복해요",
       b:"<p>빛을 키우는 물질 양쪽에 거울을 두면 <b>공진기</b>가 돼요. 에너지를 계속 공급하면 왕복하는 빛이 자극 방출로 커져요. 오른쪽 거울은 일부를 통과시켜요.</p>",
       c:()=>ctl(playBtn("travel","왕복 보기",16)),scene:cavity},
      {n:"방향",k:"직접 해보기",h:"곧게 가는 빛이 남아요",
       legend:"거울 사이 거리 312, 반지름 78인 평면 거울 예시예요.",
       b:"<p>비스듬한 빛은 거울을 벗어나기 쉬워요. 축을 따라 여러 번 왕복하는 빛이 주로 커져서 좁은 빔이 나와요. 멀리 가면 이 빛도 조금씩 퍼져요.</p>",
       c:S=>ctl(slide(S,"축과 이루는 각","a",0,24,1,"°","나란히","비스듬히")),scene:cavity},
      {n:"쓰임",k:"안전",h:"가는 빛으로 줄무늬를 읽어요",
       c:()=>`<style>.scene .box.paper .r{fill:white}.scene .box.stripe path{fill:#15151b;stroke:none}</style>`,
       b:"<p>레이저로 바코드를 훑으면 검은 줄과 흰 바탕에서 돌아오는 빛의 양이 달라요. 이 차이로 번호를 읽어요. 거리 측정과 금속 절단에도 레이저를 써요.</p><p><b>레이저를 눈에 직접 비추면 위험해요.</b></p>",scene:cavity}
    ]};
})();
const L5=(()=>{
  const channels=["빨강","초록","파랑"], keys=["r","g","b"];
  const rgb=S=>keys.map(k=>S[k]);
  const width=S=>600/[1920,3840][S.res];
  const arc=S=>120*Math.atan(width(S)/(20*S.cm))/rad;
  const hz=S=>[30,60,120][S.speed];
  const panel=(id,z,face,tone)=>({id,x:-160,y:-72,z,w:320,d:144,h:34,face,tone});
  function screen(S){
    const B=[panel("board",0,"구동 회로","dark")];
    if(S.step===1) B.push(panel("lamp",42,"백라이트","sun"),panel("gate",84,"편광판 · 액정 · 편광판","acc"));
    for(let i=0;i<3;i++) B.push({id:"sub"+i,x:-150+i*102,y:-68,z:[40,126,42][S.step],w:94,d:136,h:S.step?36:9+S[keys[i]]*.5,tone:"tint"+i,face:S.step===1?"RGB"[i]+" 필터":S.step===2?"RGB"[i]+" 발광":""});
    if(!S.step) B.push({id:"mix",x:-148,y:110,z:0,w:296,d:112,h:22,tone:"tint3"});
    return {B};
  }
  const lights=S=>paint(["#ff5252","#37e67a","#619cff","rgb("+rgb(S).join(",")+")"]);
  function track(S){
    const n=hz(S)/10, x=-210+420*Math.floor(S.t*n)/n;
    const B=[panel("board",0,"","dark"),...series(n+1,i=>({id:"tick"+i,x:-213+i*420/n,y:36,z:34,w:6,d:26,h:2,tone:"thin"}))];
    Object.assign(B[0],{x:-245,w:490});
    const rot=-(x+210)/34;
    B.push({...disk("wheel",x,68,68,"dark"),y:-18,d:18,rot},
      {...disk("rim",x,68,48,"sun"),y:0,d:3,rot},
      {...disk("hub",x,68,14,"dark"),y:3,d:3});
    const W=series(5,i=>{
      const a=rot+i*2*Math.PI/5;
      return {p:[7,23].map(r=>[x+r*Math.cos(a),3,68+r*Math.sin(a)]),tone:"solid",over:1};
    });
    return {B,W,V:[[-245,-72,105],[245,72,0]]};
  }
  return {id:"display",title:"화면이 색을 만드는 법",sub:"화면 한 점을 확대해서 색과 밝기, 움직임을 조절해 봐요.",
    legend:"화면 한 점을 확대한 예시예요. 층의 두께와 간격은 실제와 달라요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{r:255,g:255,b:0,res:0,cm:60,speed:1,t:0}),
    acts:{roll:(S,dt)=>{S.t=(S.t+dt/3)%1;}},
    goals:[["빛의 삼원색",0],["액정과 유기발광 화면",2],["화소가 보이는 각도",3],["주사율과 움직임",4]],
    hud:S=>S.step===0?[["RGB",rgb(S).join(" · "),1]]:
      S.step<3?[["화면",S.step===1?"LCD":"OLED"],["빛이 나는 곳",S.step===1?"뒤쪽 조명":"각 발광 소자",1]]:
      S.step===3?[["한 칸 너비",width(S).toFixed(3)+" mm"],["한 칸 시야각",arc(S).toFixed(2)+"분",1]]:
      [["갱신 간격",(1000/hz(S)).toFixed(2)+" ms"],["한 번에 이동",(1200/hz(S))+"칸",1]],
    steps:[
      {n:"색 섞기",k:"직접 해보기",h:"빨강과 초록을 켜면 노랑이에요",
       legend:"막대 높이는 RGB 설정값이에요. 앞쪽 판에 합친 색이 보여요.",
       b:"<p>세 빛을 모두 최대로 켜면 흰색이에요. 파랑을 올린 뒤 빨강을 꺼 보세요.</p>",
       c:S=>lights(S)+ctl(keys.map((k,i)=>slide(S,channels[i],k,0,255,1,"","","")).join("")),scene:screen},
      {n:"액정",k:"원리",h:"뒤에서 비춘 빛을 걸러요",
       b:"<p>액정 화면(LCD)은 뒤쪽 조명인 <b>백라이트</b>가 빛을 내요. 편광판은 특정 방향으로 진동하는 빛을 통과시켜요.</p><p>전압으로 액정을 조절하면 두 편광판을 통과해 색 필터로 가는 빛의 양이 달라져요.</p>",c:lights,scene:screen},
      {n:"유기발광",k:"원리",h:"작은 칸이 직접 빛나요",
       b:"<p>유기발광 화면(OLED)은 유기물에 전류가 흐르면 빛이 나요. 그림처럼 빨강, 초록, 파랑을 각각 내는 방식도 있어요.</p><p>뒤쪽 조명이 필요 없고 검은 부분은 아예 끌 수 있어요.</p>",c:lights,scene:screen},
      {n:"해상도",k:"직접 해보기",h:"멀리서 보면 칸이 작아 보여요",
       legend:"폭 60 cm인 화면의 중앙을 봐요. 그림은 일부 칸만 확대했어요.",
       b:"<p>가로 칸 수를 늘리거나 뒤로 물러나면 한 칸이 눈에서 차지하는 각도가 작아져요. 각도 1분은 1도의 60분의 1이에요.</p>",
       c:S=>ctl(picks("가로 해상도","res",["1920","3840"],S.res)+slide(S,"보는 거리","cm",30,150,1," cm","가까이","멀리")),
       scene:S=>{const n=S.res?15:7,w=S.res?26:52,z=110+S.cm;
         const lid=series(21,i=>{const x=i*5-50;return [x,z+12+25*(1-(x/50)**2)];});
         return {B:[{...panel("board",0,"","dark"),x:-205,w:410},...series(n,i=>({id:"px"+i,x:-n*w/2+i*w+2,y:-36,z:34,w:w-4,d:72,h:12,tone:i===Math.floor(n/2)?"sun":"acc thin"})),
           prism("eye",[...lid,...lid.slice(1,-1).reverse().map(([x,h])=>[x,2*(z+12)-h])],{y:-12,t:6}),
           {...disk("iris",0,z+8,38,"acc"),y:-6,d:3},{...disk("pupil",0,z+4,19,"dark"),y:-3,d:3}],
           W:[-1,1].map(i=>beam([[0,z],[i*(w/2-2),46]],"sun",0))};}},
      {n:"주사율",k:"직접 해보기",h:"한 번에 얼마나 움직일까요?",
       legend:"초당 1,200칸 이동하는 0.1초 구간을 30배 느리게 반복해요.",
       b:"<p><b>주사율</b>은 1초에 화면을 새로 그리는 횟수예요. 매번 새 그림이 오면 주사율이 높을수록 바퀴가 더 작은 간격으로 움직여요.</p>",
       c:S=>ctl(picks("주사율","speed",["30 Hz","60 Hz","120 Hz"],S.speed)+"<br>"+playBtn("roll","굴리기",16)),scene:track}
    ]};
})();

startApp("optics",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
