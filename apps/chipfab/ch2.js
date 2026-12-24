"use strict";
const [OXIDE,RESIST,MASK,RESOLVE,EUV,MULTIPAT]=(()=>{
  const gold="#ffb52e", purple="#9263cf", mint="#32b7ad", ink="#283c61";
  // 확대해서 본 단면과 웨이퍼
  SIZE.chipfab2Film=[180,116,56];
  ART.chipfab2Film=(w,d,h,o)=>{
    const x=w/2,y=d/2;
    if(o.round){
      let s=cyl(x,y,0,x,14,MAT.navy)+disc(x,y,14,x-4,"#9ccddd");
      if(o.pool) s+=cyl(x,y,14,o.pool,o.thick,MAT.violet);
      if(o.drop) s+=cyl(x,y,88,13,35,MAT.steel)+cyl(x,y,73,6,15,MAT.navy)+disc(x,y,52,8,purple);
      if(o.pool&&!o.drop) s+=ico("loop","T",x,y,15+o.thick,60);
      if(o.tiles) for(let j=0;j<9;j++){
        const i=Math.floor(j/3)*3+(Math.floor(j/3)%2?2-j%3:j%3);
        s+=cube(x-60+i%3*41,y-60+Math.floor(i/3)*41,14,38,38,4,MAT[j<o.tiles?"sun":"steel"]);
        if(j<o.tiles)s+=word(j+1,"T",x-41+i%3*41,y-41+Math.floor(i/3)*41,19,19,ink);
      }
      return s;
    }
    let s=cube(0,0,0,w,d,24,MAT.navy);
    const t=o.thick||0, z=24+t;
    if(t)s+=cube(0,0,24,w,d,t,MAT[o.m||"teal"]);
    if(o.layers)for(let i=1;i<o.layers;i++)s+=line([[0,d,24+i*t/o.layers],[w,d,24+i*t/o.layers],[w,0,24+i*t/o.layers]],"#fff",1);
    if(o.gas)for(let i=0;i<12;i++){
      const a=18+i%4*44,b=18+Math.floor(i/4)*36,c=z+44+12*(i%3);
      s+=line([[a,b,c],[a,b,c-25]],mint,2)+disc(a,b,c,7,o.gas===1?gold:mint);
      if(o.gas===1)s+=disc(a+9,b,c,7,gold);
    }
    if(o.wire)s+=cube(12,y-10,z,w-24,20,10,MAT.sun)+ico("bolt","F",x,d,12,20,gold);
    if(o.heat)for(let a=30;a<w;a+=55)s+=line(seq(12,i=>[a+5*Math.sin(i*.7),y,z+8+i*4]),"#ec7656",3);
    if(o.profile) o.profile.forEach((v,i)=>{
      s+=cube(i*w/3,0,24,w/3,d,v,MAT[o.sel===i?"sun":"teal"])+word(["가","나","다"][i],"T",(i+.5)*w/3,y,24+v,23,ink);
    });
    if(o.dev!=null)for(let i=0;i<7;i++){
      const lit=i%2===1;
      if(!o.dev||lit===!!o.neg)s+=cube(i*w/7,0,z,w/7,d,o.depth||18,MAT[lit&&!o.dev?"sun":"violet"]);
      if(lit&&o.beam)s+=pg([[i*w/7,y,z+18],[(i+1)*w/7,y,z+18],[(i+1)*w/7,y,z+92],[i*w/7,y,z+92]],"#ffca5377",NOL);
    }
    if(o.align!=null)for(const a of [40,w-40]){
      for(const [shift,c,b] of [[0,ink,10],[o.align,gold,4]]){
        s+=onT(a+shift-21,y-b/2,42,b,z,c)+onT(a+shift-b/2,y-21,b,42,z,c);
      }
    }
    if(o.grid)for(let i=0;i<o.grid;i++)for(let j=0;j<2;j++){
      const u=w/o.grid;
      s+=cube(i*u+2,j*y+2,z,u-4,y-4,6,MAT.teal)+ico("hash","T",(i+.5)*u,(j+.5)*y,z+6,27,ink);
    }
    return s;
  };
  // 무늬판과 빛이 닿은 자리
  SIZE.chipfab2Print=[212,140,24];
  ART.chipfab2Print=(w,d,h,o)=>{
    let s=cube(0,0,0,w,d,14,MAT[o.mask?"steel":"navy"])+onT(5,5,w-10,d-10,14,o.mask?ink:"#e1eff9");
    const n=o.count||6,g=o.gap||30;
    if(o.shape===1) return s+onT(30,29,w-60,22,14,gold)+onT(w/2-11,50,22,d-75,14,gold);
    if(o.shape===2)return s+seq(6,i=>disc(50+56*(i%3),42+56*Math.floor(i/3),14,14,gold)).join("");
    for(let i=0;i<n;i++){
      const group=o.groups?+o.groups[i]:i%2;
      if(o.only!=null&&group!==o.only)continue;
      const a=w/2+(i-(n-1)/2)*g+(group?(o.shift||0):0),u=o.width||12;
      if(o.blur)s+=onT(a-g*.64,15,g*1.28,d-30,14,"#ee725b88");
      s+=cube(a-u/2,18,14,u,d-36,6,MAT[o.blur?"bad":o.split?(group?"violet":"teal"):"sun"]);
    }
    return s;
  };
  SIZE.chipfab2Light=[240,140,160];
  ART.chipfab2Light=(w,d,h,o)=>{
    const x=w/2,y=d/2;
    if(o.slit){
      const a=o.slit/2,b=15+600/o.slit;
      let s=cube(0,0,0,w,d,8,MAT.navy)+onT(x-b,20,2*b,d-40,8,"#ffda79");
      for(let i=-3;i<=3;i++)s+=line([[x+i*a/3,y,h],[x+i*a/3,y,104],[x+i*b/3,y,9]],gold,2);
      return s+cube(0,0,94,x-a,d,10,MAT.steel)+cube(x+a,0,94,x-a,d,10,MAT.steel);
    }
    if(o.source){
      let s="";
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        s+=line([[x,y,75],[x+95*Math.cos(a),y,75+66*Math.sin(a)]],purple,3);
      }
      return s+line([[0,d,16],[x,y,75]],gold,7)+disc(x,y,75,34,"#ffb74d88",NOL)+disc(x,y,75,19,"#fff5ba");
    }
    if(o.path){
      const reflect=o.path==="거울",loss=["공기","유리"].includes(o.path);
      let s=cube(0,0,0,w,d,9,MAT.navy);
      if(o.path==="공기")for(let i=0;i<24;i++)s+=disc(12+i*73%215,10+i*37%120,20+i*31%95,5,"#a8c7da");
      if(reflect||o.path==="유리")s+=cube(x-48,y-45,40,96,90,10,MAT[reflect?"steel":"teal"]);
      for(let i=-1;i<=1;i++)s+=line([[20,y+i*15,145],[x,y+i*15,50]],purple,4)+line([[x,y+i*15,50],[reflect?220:163,y+i*15,reflect?145:9]],loss?"#9263cf33":purple,4);
      return s;
    }
    const r=o.radius||55,b=o.spot||18;
    let s=cube(0,0,0,w,d,10,MAT.navy);
    if(o.water)s+=cube(x-70,y-55,10,140,110,66,["#69c8ed55","#69c8ed66","#69c8ed88"]);
    s+=onT(x-b/2,20,b,d-40,11,gold);
    for(let i=-2;i<=2;i++)s+=line([[x+i*r*.45,y,h],[x+i*r*.45,y,83],[x+i*b*.23,y,12]],gold,3);
    return s+cyl(x,y,76,r,13,MAT.teal)+disc(x,y,90,r*.84,"#ecffff99")+disc(x-r*.38,y,91,r*.19,"white",NOL);
  };

  const film=(label,o={})=>["chipfab2Film",label,o], print=(label,o={})=>["chipfab2Print",label,o],
    light=(label,o={})=>["chipfab2Light",label,o], clock=t=>["clock",t,{}];
  function scene(items,flow=false){
    const B=items.map(([art,,o],i)=>part(art,o.uid||art+i,(i-(items.length-1)/2)*(items.length===2?310:225),0,o));
    return {B,L:B.map((b,i)=>under(b,items[i][1])),W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  }
  const slide=(S,k,t,min,max,step=1,u="")=>range(t,k,S[k],min,max,step,S[k]+u,min+u,max+u),
    pick=(S,k,t,a)=>picks(t,k,a,S[k]), live=(ui,msg)=>ctl(ui)+"<p>"+msg+"</p>";
  function step(n,h,b,draw,c,r,legend){
    return {n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r,legend,
      scene:S=>scene(...draw(S)),hud:S=>draw(S)[0].map((v,i)=>[["관찰","비교","결과"][i],v[1],1])};
  }
  function lesson(id,title,sub,key,init,steps,acts={}){
    return {id,title,sub,key,legend:EX,init:()=>({step:0,...init}),acts,
      goals:steps.map((s,i)=>[s.h,i]).filter((_,i)=>i%2===0),
      hud:S=>steps[S.step].hud(S),steps};
  }
  const ox=S=>Math.sqrt(S.minutes)*2;
  const oxide=lesson("oxide","얇은 막 입히기","실리콘 표면에 얇은 이불을 덮어요.","산화막 절연 증착 두께",
    {minutes:9,cover:1,material:0,nm:2,sel:-1},[
    step("겉면","실리콘 겉이 유리로 변해요","사과 껍질처럼 속과 다른 층이 생겨요. 뜨거운 실리콘에 산소가 닿으면 겉이 유리 같은 이산화 규소로 바뀌어요. 이게 <b>산화막</b>이에요.",
      ()=>[[film("실리콘",{gas:1,h:110}),film("산화막",{thick:20})],true],null,"실리콘 일부가 산소와 합쳐져요. 그림에서는 얇은 막을 크게 키웠어요."),
    step("시간","시간을 네 배로 늘려 봐요","산소가 이미 생긴 막을 지나야 속의 실리콘에 닿아요. 막이 자랄수록 더디게 자라는 모습을 살펴봐요.",
      S=>[[film(num1(ox(S))+"nm",{thick:ox(S)*3,gas:1,h:150}),clock(S.minutes+"분")]],
      S=>live(slide(S,"minutes","가열 시간",1,36,1,"분"),"두께는 약 "+ox(S).toFixed(1)+"nm예요. 9분에서 36분으로 늘리면 두께는 두 배예요."),
      "두께를 시간의 제곱근에 비례하게 둔 예시예요. 실제 두께는 온도와 기체에 따라서도 달라요.",SIM),
    step("절연","전기가 샐 길을 막아요","전선의 껍질처럼 전기가 잘 통하지 않는 재료를 <b>절연체</b>라고 해요. 금속선과 실리콘 사이를 살펴봐요.",
      S=>[[film(S.cover?"산화막 있음":"직접 닿음",{wire:1,thick:S.cover*25})]],
      S=>live(pick(S,"cover","금속선 아래",["막 없이","산화막"]),S.cover?"초록빛 막이 둘 사이로 전류가 흐르기 어렵게 해요.":"금속이 실리콘에 닿아 전류가 흐를 길이 생길 수 있어요.")),
    step("증착","밖에서 재료를 가져와요","창에 김이 서리듯 기체 속 재료로 표면에 새 막을 쌓는 방법도 있어요. 이렇게 얇은 막을 입히는 일을 <b>증착</b>이라고 해요.",
      S=>[[film("재료가 내려와요",{gas:2,h:115}),film(S.material?"절연막":"금속막",{thick:26,m:S.material?"teal":"steel"})],true],
      S=>live(pick(S,"material","쌓을 재료",["금속","절연체"]),S.material?"아래층과 위층을 전기적으로 떼어 놓아요.":"전기가 지날 길을 만들 재료예요.")),
    step("원자 층","몇 겹이면 이 두께일까요","공책 두께를 종이 한 장 두께로 나누면 장수가 나와요. 원자 한 층을 약 0.25nm로 잡아 봐요.",
      S=>[[film(S.nm*4+"층",{layers:S.nm*4,thick:S.nm*16,h:100})]],
      S=>live(slide(S,"nm","막 두께",1,4,1,"nm"),S.nm+" ÷ 0.25 = <b>"+S.nm*4+"층</b>에 해당해요."),
      "1nm는 10억 분의 1m예요. 유리 같은 막은 원자가 규칙적인 층으로 늘어서지 않아 크기만 견준 거예요.",SIM),
    step("얇은 곳","어디가 가장 얇을까요","같은 전압이 걸리면 절연막이 얇은 곳에 전기장이 더 세게 걸려요. 옆면을 보고 가장 조심할 곳을 찾아요.",
      S=>[[film("막 단면",{profile:[31,10,34],sel:S.sel,h:65})]],
      S=>live(pick(S,"sel","위치",["가","나","다"]),S.sel===1?"맞아요. 나는 2nm이고 가와 다는 약 6nm예요.":S.sel<0?"세 곳의 초록빛 띠를 견줘 보세요.":"고른 곳보다 띠가 더 얇은 곳이 있어요.")),
    step("고른 막","평균이 같아도 달라요","두 판의 세 지점 두께를 평균 내면 둘 다 4nm예요. 가장 얇은 곳도 같을까요?",
      ()=>[[film("4 · 4 · 4nm",{profile:[24,24,24]}),film("5 · 2 · 5nm",{profile:[30,12,30]})]],null,"가운데가 얇은 판은 평균만 보면 놓쳐요. 그래서 여러 자리에서 막 두께를 재요.")
  ]);

  const spin=(v,drop=false)=>film(drop?"감광액 한 방울":num1(4000/Math.sqrt(v))+"nm",
    {round:1,w:200,d:200,h:drop?125:48,pool:drop?28:97,drop,thick:drop?12:800/Math.sqrt(v)});
  const pattern=(neg,dev=1,depth=18)=>film(!dev?"노란 곳에 빛":neg?"빛 받은 곳만":"그늘만",{neg,dev,depth,beam:!dev,h:dev?24+depth:120});
  const order=["바르기","굽기","비추기","현상"];
  const resist=lesson("resist","빛에 반응하는 막","빛의 흔적을 입체 무늬로 바꿔요.","감광액 포토레지스트 양성 음성 현상",
    {rpm:1600,neg:0,dev:0,depth:18,progress:0,wrong:0},[
    step("한 방울","빛을 기억하는 물감을 써요","사진 필름처럼 빛을 받은 자리에 변화가 남는 재료예요. 이 액체를 <b>감광액</b>이라고 해요. 웨이퍼 가운데에 떨어뜨려요.",
      ()=>[[spin(1600,true),spin(1600)] ,true]),
    step("회전","돌려서 넓게 펴요","우산을 돌리면 물방울이 밖으로 튀어요. 웨이퍼도 돌리면 여분의 감광액이 가장자리 밖으로 날아가요.",
      S=>[[spin(S.rpm)]],S=>live(slide(S,"rpm","분당 회전 수",400,3600,100,"회"),"막 두께는 "+num1(4000/Math.sqrt(S.rpm))+"nm예요. 속도를 네 배로 올리면 두께가 반이 되는 예시예요."),
      "같은 액체를 쓴다고 가정했어요. 끈끈한 정도와 마르는 속도도 두께에 영향을 줘요.",SIM),
    step("굽기","남은 액체를 날려요","칠한 페인트가 마르듯 막 속에서 재료를 녹이던 액체가 빠져나가요. 빛을 비추기 전에 살짝 구워 막을 안정시켜요.",
      ()=>[[film("굽는 중",{heat:1,m:"violet",thick:32,h:115}),film("마른 막",{m:"violet",thick:23})],true],null,"감광액 종류에 따라 빛을 비춘 뒤에도 한 번 더 구워 반응을 진행해요."),
    step("두 종류","어느 쪽이 잘 녹을까요","<b>양성</b> 감광액은 빛을 받은 곳이 현상액에 잘 녹아요. <b>음성</b>은 빛을 받은 곳이 굳어 덜 녹아요.",
      S=>[[pattern(0,0),pattern(S.neg)],true],S=>live(pick(S,"neg","감광액",["양성","음성"]),S.neg?"노란 세 줄이 굳어 남아요.":"노란 세 줄이 녹고 그늘 네 줄이 남아요.")),
    step("현상","숨은 무늬가 홈이 돼요","사진을 뽑듯 현상액으로 잘 녹는 부분을 씻어 내요. 이 과정을 <b>현상</b>이라고 해요. 이번에는 양성이에요.",
      S=>[[pattern(0,S.dev)]],S=>live(pick(S,"dev","현상액으로",["씻기 전","씻은 뒤"]),S.dev?"홈 바닥에 아래층이 드러났어요.":"색은 빛 받은 곳을 표시해요. 아직 높이는 같아요.")),
    step("좁은 홈","폭에 비해 너무 높으면요","좁고 긴 종잇조각은 젖으면 서로 붙기 쉬워요. 감광막 벽도 씻고 말릴 때 액체가 당겨 쓰러질 수 있어요.",
      S=>[[pattern(1,1,S.depth)]],S=>live(slide(S,"depth","벽 높이",10,80,10,"nm"),"폭을 20nm로 보면 높이는 폭의 "+S.depth/20+"배예요. 낮을수록 쓰러질 걱정이 줄어요."),
      "그림은 높이 변화를 강조했어요. 너무 얇으면 다음 공정에서 아래층을 오래 보호하기 어려워요.",SIM),
    step("순서","한 장을 완성해 봐요","양성 감광액으로 네 줄을 남겨 봐요. 빛을 비추기 전에 한 번만 굽는 예시예요.",
      S=>[[[film("빈 판"),spin(1600),film("구운 막",{heat:1,thick:20,m:"violet",h:110}),pattern(0,0),pattern(0)][S.progress]]],
      S=>live(chips("순서대로 눌러요","choose",[order[2],order[0],order[3],order[1]])+act("reset","처음부터",1),
        S.progress===4?"완성! 빛을 받은 자리가 홈이 됐어요.":S.wrong?"다음은 "+order[S.progress]+"예요. 다시 눌러 보세요.":order.slice(0,S.progress).join(" → ")||"빈 판에서 시작해요."))
  ],{choose(S,t){if(S.progress<4){S.wrong=t!==order[S.progress];if(!S.wrong)S.progress++;}},reset(S){S.progress=S.wrong=0;}});
  const shapes=["줄","T자","점"],layers=["나란한 선","갈림길","접점"];
  const mask=lesson("mask","마스크와 노광","원판 한 장의 무늬를 여러 칸에 찍어요.","마스크 노광 축소 렌즈 정렬",
    {shape:0,width:80,tile:1,offset:12,cols:2,level:0},[
    step("무늬판","빛으로 도장을 찍어요","오려 낸 종이에 손전등을 비추듯 유리판에 빛을 막는 무늬를 넣어요. 이 판이 <b>마스크</b>예요. 감광막에 빛을 비추는 일을 <b>노광</b>이라고 해요.",
      ()=>[[print("마스크",{mask:1,count:3,gap:54,width:24}),pattern(0,0)],true],null,"여기서는 빛이 통과하는 유리판을 써요. 노란색은 빛이 지나는 곳이에요."),
    step("무늬 선택","빛이 닿을 자리를 골라요","검은 부분은 빛을 막아요. 투명한 창 모양을 바꾸고 감광막 위에 생긴 밝은 자리를 찾아보세요.",
      S=>[[print("창 모양",{mask:1,shape:S.shape}),print("빛의 자국",{shape:S.shape})],true],
      S=>live(pick(S,"shape","비출 무늬",shapes),["나란한 여섯 줄에 빛이 닿아요.","가로와 세로가 맞닿은 한 덩어리예요.","서로 떨어진 여섯 곳이 밝아져요."][S.shape])),
    step("축소","폭을 4로 나눠요","돋보기를 거꾸로 쓰듯 렌즈로 무늬를 줄여요. 가로와 세로를 각각 4분의 1로 줄이는 예시예요.",
      S=>[[print(S.width+"nm",{mask:1,count:1,width:S.width}),light(S.width/4+"nm",{spot:S.width/4})]],
      S=>live(slide(S,"width","마스크 선 폭",40,160,4,"nm"),S.width+" ÷ 4 = <b>"+S.width/4+"nm</b>예요. 넓이는 원래의 1/16이에요."),null,SIM),
    step("칸 이동","한 칸씩 자리를 옮겨요","같은 도장을 여러 번 찍듯 웨이퍼 위에서 다음 칸으로 옮겨요. 한 줄을 마치면 바로 아래 칸에서 되돌아가 봐요.",
      S=>[[film(S.tile+"칸 노광",{w:220,d:220,round:1,tiles:S.tile})]],
      S=>live(slide(S,"tile","찍은 칸",1,9,1,"칸"),S.tile===9?"세 줄을 다 찍었어요.":"다음은 "+(S.tile+1)+"번 칸이에요. "+(S.tile%3?"같은 줄에서 옮겨요.":"줄을 바꿔요."))),
    step("정렬","두 십자를 포개 보세요","투명 종이를 겹칠 때처럼 아래층의 기준점에 새 무늬를 맞춰요. 이때 쓰는 십자가 <b>정렬 표시</b>예요.",
      S=>[[film(S.offset?"어긋남":"일치",{align:S.offset,thick:10})]],
      S=>live(slide(S,"offset","노란 십자 이동",-16,16,2,"nm"),S.offset?"중심이 "+Math.abs(S.offset)+"nm 떨어져 있어요.":"중심이 맞았어요. 검은 선 안에 노란 선이 들어가요.")),
    step("한 번에","칩 몇 개가 들어갈까요","칩 한 개가 가로 5mm, 세로 5mm예요. 한 번에 비출 직사각형의 세로를 10mm로 두고 가로를 바꿔요.",
      S=>[[film(2*S.cols+"개",{grid:S.cols,w:60*S.cols,d:120,thick:6})]],
      S=>live(slide(S,"cols","가로 칩 수",1,4,1,"개"),"면적은 "+S.cols*5+" × 10 = "+S.cols*50+"mm²예요. 칩은 "+S.cols+"열 × 2줄이에요."),"칩 사이 여백과 가장자리 손실을 뺀 예시예요.",SIM),
    step("여러 장","층마다 필요한 길이 달라요","여러 색을 따로 찍는 판화처럼 층마다 필요한 무늬가 달라요. 서로 다른 마스크를 꺼내 보세요.",
      S=>[[print("마스크",{mask:1,shape:S.level}),print(layers[S.level],{shape:S.level})],true],
      S=>live(pick(S,"level","층별 무늬",["선","연결선","구멍"]),["나란한 길을 내요.","갈래가 있는 길을 만들어요.","위아래를 이을 자리를 표시해요."][S.level]))
  ]);

  const waves=[365,248,193],cd=(wave,na,k=.5)=>k*wave/na,
    nm=v=>num1(v)+"nm",lens=(wave,na,k=.5,water=false)=>light(nm(cd(wave,na,k)),{radius:na*55,spot:cd(wave,na,k)*.32,water}),
    eq=(wave,na,k=.5)=>k+" × "+wave+" ÷ "+na+" ≈ <b>"+cd(wave,na,k).toFixed(1)+"nm</b>",
    trial=S=>[S.wave,S.na/100,S.k/100];
  const resolve=lesson("resolve","얼마나 가늘게 그릴까","빛이 퍼져도 구별할 수 있는 가장 작은 폭을 구해요.","회절 해상도 파장 NA k1 액침",
    {slit:30,wave:193,na:90,k:50,guess:-1,wet:0,rows:[]},[
    step("회절","좁은 틈에서 빛이 퍼져요","방파제 틈을 지난 물결처럼 빛도 틈 뒤로 퍼져요. 이걸 <b>회절</b>이라고 해요. 아래판의 노란 띠를 보세요.",
      S=>[[light("틈 "+S.slit+"칸",{slit:S.slit})]],
      S=>live(slide(S,"slit","틈 폭",10,60,5,"칸"),"같은 파장이라면 틈을 좁힐수록 더 넓은 각도로 퍼져요."),"노란 띠는 멀리서 본 가운데 밝은 부분이에요. 퍼지는 경향만 그렸어요."),
    step("계산식","해상도를 직접 구해요","<b>해상도 = k1 × 파장 ÷ NA</b>예요. 여기선 구별할 수 있는 최소 폭이라 작을수록 좋아요. NA는 빛을 모으는 능력이고 k1은 공정에 따른 값이에요.",
      S=>[[lens(193,S.na/100)]],S=>live(range("NA 예시","na",S.na,50,95,5,S.na/100,"0.5","0.95"),eq(193,S.na/100)+"예요. NA가 커지면 더 가늘게 그려요."),
      "파장 약 193nm, k1과 렌즈 수치는 예시예요. NA에는 빛을 받는 각도와 주변 물질이 함께 들어가요.",SIM),
    step("손계산","먼저 곱하고 나눠요","파장 약 248nm, k1은 0.5, NA는 0.8인 예시예요. 먼저 절반인 124를 구했어요. 이제 0.8로 나눠 보세요.",
      S=>[[light("NA 0.8",{radius:44,spot:50}),...(S.guess<0?[]:[print([99.2,155,124][S.guess]+"nm",{count:1,width:[99.2,155,124][S.guess]})])]],
      S=>live(pick(S,"guess","최소 폭",["99.2nm","155nm","124nm"]),["0.8을 곱한 값이에요. 나누면 124보다 커져요.","맞아요. 124 ÷ 0.8 = 155nm예요.","NA로 나누는 단계가 남았어요."][S.guess]||"1보다 작은 수로 나누면 어떻게 될까요?"),null,SIM),
    step("파장","물결 한 칸을 줄여요","마루에서 다음 마루까지가 <b>파장</b>이에요. k1과 NA를 고정하고 파장만 바꿔요. 값은 대략적인 예시예요.",
      S=>[[lens(S.wave,.8),print("선 폭 예시",{count:1,width:cd(S.wave,.8)*.65})]],
      S=>live(pickN("파장","wave",waves,S.wave,"nm"),eq(S.wave,.8)+"예요. 짧은 파장일수록 폭도 작아요."),null,SIM),
    step("물 한 층","물속에서 빛을 더 모아요","수영장 바닥이 가까워 보이듯 물은 빛의 길을 바꿔요. 렌즈와 웨이퍼 사이에 물을 채우는 <b>액침</b> 방식으로 NA를 높일 수 있어요.",
      S=>[[lens(193,S.wet?1.35:.9,.5,!!S.wet)]],
      S=>live(pick(S,"wet","약 193nm 예시",["공기","물"]),eq(193,S.wet?1.35:.9)+"예요. 물을 쓰면 NA가 1을 넘을 수도 있어요."),null,SIM),
    step("한계","번질 만큼 미리 고쳐요","잉크가 번질 자리를 예상해 원판을 고치듯 마스크와 조명 방식을 다듬어요. 같은 렌즈로 더 작은 무늬를 찍으면 식의 k1이 낮아져요.",
      S=>[[print("원판",{mask:1,count:3,gap:60,width:S.k*.7}),lens(193,.9,S.k/100)]],
      S=>live(range("k1 예시","k",S.k,30,60,5,S.k/100,"0.3","0.6"),eq(193,.9,S.k/100)+"예요. k1을 마음대로 낮출 수는 없어요."),"약 193nm 예시예요. 무늬가 작아지면 조금만 초점이 틀어져도 선이 붙을 수 있어요.",SIM),
    step("실험표","조건을 바꿔 표를 채워요","파장과 NA를 바꿔 보세요. 최근 세 조건을 남겨요.",
      S=>[[lens(...trial(S)),...S.rows.slice(-1).map(a=>print("기록 "+nm(cd(...a)),{count:1,width:cd(...a)*.4}))]],
      S=>live(pickN("파장 예시(nm)","wave",waves,S.wave,"")+range("NA 예시","na",S.na,50,95,5,S.na/100,"","")+GAP+'<div class="picks"><button type="button" data-act="save">기록</button><button type="button" data-act="clear">지우기</button></div>',
        eq(...trial(S)))+table(["파장","NA","k1","폭(nm)"],S.rows.map(a=>[...a,cd(...a).toFixed(1)])),null,SIM)
  ],{save(S){const a=trial(S);S.rows=[...S.rows.filter(v=>v.join()!==a.join()),a].slice(-3);},clear(S){S.rows=[];}});

  const path=t=>light(t,{path:t}),power=S=>S.left/100;
  const euv=lesson("euv","아주 짧은 파장의 빛","짧은 파장을 쓰려면 빛을 어떻게 지켜야 할까요?","극자외선 EUV 진공 거울 플라스마",
    {medium:0,optic:0,air:0,short:1,left:40},[
    step("흡수","맑아 보여도 빛을 막아요","선글라스가 자외선을 가리듯 공기와 유리도 <b>극자외선(EUV)</b>을 많이 흡수해요. 여기서 쓰는 빛의 파장은 약 13.5nm예요.",
      S=>[[path(["공기","유리"][S.medium])]],S=>live(pick(S,"medium","보랏빛으로 표시한 EUV",["공기","유리"]),S.medium?"창문처럼 투명해 보여도 이 빛은 통과하기 어려워요.":"공기 분자에 흡수돼 빛이 약해져요.")),
    step("거울","통과시키지 않고 튕겨요","당구공이 벽에 맞고 돌아오듯 빛도 표면에서 방향을 바꿔요. 특별한 거울로 빛을 반사해 무늬를 옮겨요.",
      S=>[[path(S.optic?"거울":"유리")]],
      S=>live(pick(S,"optic","빛이 만나는 곳",["유리 렌즈","반사 거울"]),S.optic?"빛의 일부가 반사돼 다음 곳으로 가요.":"유리 속에서 빛을 많이 잃어요."),"마스크도 빛을 반사하는 곳과 덜 반사하는 곳으로 무늬를 만들어요."),
    step("진공","공기를 빼고 길을 터요","거울과 거울 사이에도 공기가 있어요. 빛이 다니는 길에서 기체를 거의 빼낸 상태를 <b>진공</b>이라고 해요.",
      S=>[[path(S.air?"진공":"공기"),path("거울")]],
      S=>live(pick(S,"air","빛이 갈 길",["공기 중","진공 속"]),S.air?"빛을 흡수할 분자가 줄어 더 많이 도착해요.":"거울에 닿기도 전에 빛이 약해져요.")),
    step("빛의 시작","작은 점을 뜨겁게 해요","불꽃이 빛나듯 작은 물질에 에너지를 모으면 아주 뜨거워져 빛을 내요. 전자가 원자에서 떨어져 나와 섞인 상태를 <b>플라스마</b>라고 해요.",
      ()=>[[light("뜨거운 점",{source:1}),path("거울")]],null,null,"여러 파장의 빛 중 필요한 극자외선을 골라 써요. 그림 속 보라색은 눈에 안 보이는 빛을 나타내요."),
    step("폭 비교","파장만 바꾸면 얼마나 줄까요","두 빛의 차이만 보려고 k1은 0.5, NA는 0.33으로 같게 뒀어요. 파장과 NA는 대략적인 예시예요.",
      S=>[[print("약 193nm 빛",{count:1,width:146}),print(S.short?"약 13.5nm 빛":"약 193nm 빛",{count:1,width:S.short?146*13.5/193:146})]],
      S=>live(pick(S,"short","오른쪽 파장",["193nm","13.5nm"]),eq(S.short?13.5:193,.33)+(S.short?"예요. 폭이 약 1/14로 줄어요.":"예요. 두 폭이 같아요.")),
      "실제 장비끼리는 NA와 공정 조건이 달라서 파장 비율 그대로 줄지는 않아요.",SIM),
    step("노출 시간","빛을 잃으면 더 오래 비춰요","컵에 물을 받을 때처럼 들어오는 양이 적으면 오래 걸려요. 처음 빛으로 2초면 될 양을 모아 봐요.",
      S=>[[partBar("빛",S.left),clock(num1(2/power(S))+"초")]],
      S=>live(slide(S,"left","도착 비율",10,100,10,"%"),"2 ÷ "+power(S)+" = "+num1(2/power(S))+"초예요. 절반만 오면 두 배 걸려요."),null,SIM),
    step("비용","왜 값이 비쌀까요","빛을 만들고 진공을 유지하며 정밀한 거울을 관리해야 해요. 여기에 한 장을 비추는 시간이 길어지면 같은 시간에 처리할 수 있는 장수도 줄어요.",
      ()=>[[light("빛 만들기",{source:1,w:200}),path("거울"),clock("작업 시간")]],null,"한편 한 번에 그릴 수 있는 무늬가 늘면 다른 작업을 줄일 수 있어요. 다음 레슨에서 따져 봐요.")
  ]);
  function partBar(t,v){return ["bar",t+" "+v+"%",{h:v*1.5,m:"violet",grow:1}];}
  const lines=(label,o={})=>print(label,{split:1,...o}), limits=[50,25],sets=["000111","010101","011001"];
  const multi=lesson("multipat","한 번으로 안 되면 나눠 그려요","한 줄 건너 하나씩 그려 두 그림을 합쳐요.","다중 패터닝 간격 정렬 오차 비용",
    {gap:30,half:0,add:0,shift:0,passes:2,mode:0,answer:-1},[
    step("붙는 선","한 번에 여섯 줄을 찍어요","굵은 펜으로 줄을 촘촘히 그으면 잉크가 붙어요. 여기서는 선 중심 사이 거리가 50nm보다 작으면 구별하지 못한다고 해요.",
      S=>[[print(S.gap<50?"번져 붙어요":"구별돼요",{gap:S.gap*.6,blur:S.gap<50})]],
      S=>live(slide(S,"gap","중심 사이 거리",25,60,5,"nm"),S.gap<50?"빛이 퍼져 이웃한 선 사이가 흐려져요.":"예시 한계인 50nm 이상이에요.")),
    step("반씩","홀수와 짝수로 나눠요","한 줄씩 건너뛰어 여러 번에 나눠 무늬를 만드는 방법이 <b>다중 패터닝</b>이에요. 목표 간격은 30nm예요.",
      S=>[[lines(S.half?"짝수 줄":"홀수 줄",{only:S.half})]],
      S=>live(pick(S,"half","먼저 볼 무늬",["홀수","짝수"]), (S.half?"2, 4, 6":"1, 3, 5")+"번만 찍으면 30 × 2 = 60nm라서 50nm 한계를 넘겨요."),null,SIM),
    step("합치기","빈자리에 세 줄을 더해요","첫 무늬를 아래층에 남겨 두고 그 사이에 둘째 무늬를 넣어요. 두 색은 어느 때 그린 선인지 보여 줘요.",
      S=>[[lines("둘째 무늬",{only:1}),lines(S.add?"합친 결과":"첫 무늬",{only:S.add?null:0})],!!S.add],
      S=>live(pick(S,"add","오른쪽 판",["첫 무늬만","둘째도 넣기"]),S.add?"여섯 줄이 30nm 간격으로 놓였어요.":"초록빛 선 사이가 60nm씩 벌어져 있어요."),"단순히 같은 감광막에 빛만 두 번 쏘면 무늬가 번질 수 있어요. 두 무늬를 따로 만드는 예예요."),
    step("엇갈림","보라색 줄만 움직여요","공책 줄 사이에 새 줄을 그을 때 한쪽으로 쏠리면 이웃한 두 틈의 크기가 달라져요.",
      S=>[[lines(S.shift?"간격이 달라요":"같은 간격",{shift:S.shift})]],
      S=>live(slide(S,"shift","둘째 무늬 이동",-12,12,2,"nm"),"첫 세 줄의 중심 간격은 "+(30+S.shift)+"nm와 "+(30-S.shift)+"nm예요. 가장 좁은 간격은 "+(30-Math.abs(S.shift))+"nm예요."),null,SIM),
    step("시간과 값","한 번 더 찍는 값은요","준비에 3분과 2점, 무늬 한 번에 5분과 4점이 든다고 해요. 점수는 들어간 비용을 뜻해요.",
      S=>[[clock(3+5*S.passes+"분"),["bar",2+4*S.passes+"점",{h:(2+4*S.passes)*10,m:"sun"}]]],
      S=>live(slide(S,"passes","무늬를 만드는 횟수",1,3,1,"회"),"시간은 3 + 5 × "+S.passes+"분, 비용은 2 + 4 × "+S.passes+"점이에요. 준비는 한 번만 해요."),null,SIM),
    step("짧은 빛","한 번으로 줄일 수 있을까요","목표 간격은 30nm예요. 더 짧은 파장으로 그릴 때 구별할 수 있는 간격이 50nm에서 25nm로 줄었다고 해 봐요.",
      S=>[[print(S.mode?"한 번에":"두 번에",{split:!S.mode}),clock(S.mode?"1회":"2회")]],
      S=>live(pick(S,"mode","파장 예시",["긴 빛","짧은 빛"]),"간격 한계는 "+limits[S.mode]+"nm예요. "+(S.mode?"30nm를 한 번에 찍을 수 있어요.":"60nm씩 두 묶음으로 나눠요.")),"짧은 빛을 쓰는 비용까지 따져야 어느 쪽이 싼지 알 수 있어요."),
    step("나눠 보기","이웃한 줄은 다른 색으로","간격이 30nm인 여섯 줄을 두 판으로 나눠요. 한 판 안에서 50nm보다 가까운 짝이 없도록 첫 판의 줄 번호를 골라요.",
      S=>[[lines("첫 판",{groups:sets[S.answer]||"000000",only:0}),lines("둘째 판",{groups:sets[S.answer]||"000000",only:1})]],
      S=>live(pick(S,"answer","첫 판에 넣을 줄",["1·2·3","1·3·5","1·4·5"]),["1번과 2번이 이웃해요.","맞아요. 두 판 모두 60nm씩 떨어져요.","4번과 5번이 너무 가까워요."][S.answer]||"남은 세 줄은 둘째 판으로 옮겨요."))
  ]);
  return [oxide,resist,mask,resolve,euv,multi];
})();
