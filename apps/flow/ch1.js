"use strict";
const [PRESSURE,FLOWRATE,VISC,REYNOLDS]=(()=>{
  const water=["#a0e9fe","#44b9ed","#1886c9"], ink="#243d60", gold="#ffbc34";
  const dot=(q,r,color)=>`<circle class="n" cx="${q[0]}" cy="${q[1]}" r="${r}" style="fill:${color}"/>`;
  // 눈금이 있는 투명 수조
  SIZE.flow1Tank=[136,112,164];
  ART.flow1Tank=(w,d,h,o)=>{
    const top=6+(h-12)*o.fill;
    let s=cube(0,0,0,w,d,6,MAT.navy)+`<g opacity=".18">${cube(0,0,6,w,d,h-6,MAT.steel)}</g>`;
    if(top>6) s+=cube(2,2,6,w-4,d-4,top-6,o.m?mat(o):water);
    s+=line([[0,0,h],[w,0,h],[w,d,h],[0,d,h],[0,0,h]],ink,3)+line([[0,d,h],[0,d,6],[w,d,6],[w,d,h]],ink,2);
    for(let i=0;i<=10;i++){
      const a=6+i*(h-12)/10;
      s+=line([[8,d,a],[i%5?20:34,d,a]],ink,2);
    }
    if(o.straw!=null){
      const a=w*.65,b=d*.45;
      s+=line([[a,b,18],[a,b,h+72],[a+36,b,h+72]],ink,14)+line([[a,b,18],[a,b,h+72],[a+36,b,h+72]],"#fff",9)+line([[a,b,18],[a,b,top+o.straw]],"#147acc",7);
    }
    if(o.lid) s+=cube(0,0,top,w,d,9,MAT.steel)+cyl(w/2,d/2,top+9,12,38,MAT.navy)+cyl(w/2,d/2,top+47,32,7,MAT.sun);
    return s;
  };
  SIZE.flow1Dial=[132,60,158];
  ART.flow1Dial=(w,d,h,o)=>{
    const q=P(w/2,d/2,h-57), pt=(f,r)=>[q[0]-r*Math.cos((f*1.5-.25)*Math.PI),q[1]-r*Math.sin((f*1.5-.25)*Math.PI)];
    let s=cyl(w/2,d/2,0,19,18,MAT.steel)+cyl(w/2,d/2,18,10,45,MAT.navy)+dot(q,59,ink)+dot(q,52,"#fff");
    for(let i=0;i<=10;i++) s+=dot(pt(i/10,43),i%5?2:3,ink);
    return s+`<polyline points="${pts([q,pt(o.read,38)])}" style="stroke:#de5340;stroke-width:4"/>`+dot(q,6,ink)+word(o.unit||"kPa","S",w/2,d/2,h-82,14,ink);
  };
  // 관 단면의 두 구간을 지나는 시간에 맞춰 물방울을 움직여요.
  SIZE.flow1Pipe=[396,92,126];
  ART.flow1Pipe=(w,d,h,o)=>{
    const a=o.rad||38,b=o.end||a,y=d/2,z=56,lift=o.rise||0,m=o.m?mat(o):water;
    const nodes=[[0,z,a],[w*.4,z,a],[w*.6,z+lift,b],[w,z+lift,b]];
    const edge=(k,j=0)=>nodes.map(([u,v,r])=>[u,y,v+k*(r+j)]);
    let s=pg([...edge(1),...edge(-1).reverse()],m[1]);
    for(const k of [-1,1]){
      const e=edge(k,8);
      s+=pg([...edge(k),...e.slice().reverse()],MAT.steel[2]);
      if(k>0)s+=pg([...e,...e.map(([u,t,v])=>[u,t-28,v]).reverse()],MAT.white[1]);
    }
    for(const [u,v,r] of [nodes[0],nodes[3]]){
      const ring=f=>seq(40,i=>[u,y+f*Math.cos(i*Math.PI/20),v+f*Math.sin(i*Math.PI/20)]);
      s+=pg(ring(r+7),ink)+pg(ring(r),m[2])+pg(ring(.84*r),m[0]);
    }
    if(o.probe) s+=line([[w*.48,y,z],[w*.62,y,z],[w*.62,y,h-8]],ink,13)+line([[w*.48,y,z],[w*.62,y,z],[w*.62,y,h-8]],"#fff",7);
    const ratio=(b/a)**2, mid=(1+Math.sqrt(ratio)+ratio)/3, total=.4+.2*mid+.4*ratio;
    const times=[0,.4/total,(.4+.2*mid)/total,1].join(";");
    // 경사진 구간은 화면에 투영된 길이가 달라져요.
    const middle=Math.hypot(.2*w*C,.1*w-lift), length=.8*w+middle;
    const fractions=[0,.4*w/length,1-.4*w/length,1].join(";");
    for(const lane of o.layers?[-.64,0,.64]:[0]){
      const speed=o.speed*(lane?o.layers:1), dur=w*total/(100*speed);
      const path=seq(61,i=>{
        const t=i/60,f=Math.min(1,Math.max(0,(t-.4)*5)),r=a+(b-a)*f;
        const wobble=(o.mix||0)*r*.55*Math.sin(i*1.31+lane*8)*Math.cos(i*.51);
        return P(w*t,y,z+lift*f+Math.max(-.85*r,Math.min(.85*r,lane*r+wobble)));
      });
      const track="M"+path.map(q=>q.join(",")).join(" L");
      s+=`<path class="n" d="${track}" style="fill:none;stroke:#fff;stroke-width:2;opacity:.55"/>`;
      for(let i=0;i<7;i++) s+=`<g>${dot([0,0],lane?4:6,o.red?"#af1a36":gold)}${dot([-1,-1],1.8,"white")}<animateMotion path="${track}" dur="${dur}s" begin="${-i*dur/7}s" repeatCount="indefinite" calcMode="linear" keyPoints="${fractions}" keyTimes="${times}"/></g>`;
    }
    return s;
  };
  const tank=(fill,opts={},cx=-124,id="tank")=>part("flow1Tank",id,cx,0,{fill,...opts});
  const dial=(read,unit)=>part("flow1Dial","dial",132,0,{read,unit});
  const pipe=(speed,opts={},cx=0,id="pipe")=>part("flow1Pipe",id,cx,0,{speed,...opts});
  const pair=(a,b,t,u,W=[])=>({B:[a,b],L:[under(a,t),above(b,u,{dy:b.art==="flow1Tank"?-90:-54})],W,
    V:a.straw!=null?[[a.x+a.w/2,0,a.h+80]]:[]});
  const tube=(p,t,u)=>({B:[p],L:[above(p,t,{x:p.x+55,dy:-30}),under(p,u,{x:p.x+p.w-55,dy:60})]});
  const slide=(S,k,t,min,max,step,unit)=>range(t,k,S[k],min,max,step,S[k]+" "+unit,min+unit,max+unit);
  const choose=(S,k,t,a)=>picks(t,k,a,S[k]);
  const result=(ui,t)=>ctl(ui)+`<p>${t}</p>`;
  const fixed=(v,n=2)=>Number(v.toFixed(n)).toString();
  const lesson=(id,title,sub,key,init,steps)=>({id,title,sub,key,legend:SIM+" 물의 밀도는 1,000 kg/m³로 둔 예시예요.",
    init:()=>({step:0,...init}),goals:steps.map(({n},i)=>[n,i]),hud:S=>steps[S.step].hud(S),steps});
  const step=(n,h,b,c,hud,scene,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,hud,scene,r});
  const pressure=(()=>{
    const depth=S=>slide(S,"depth","수면 아래 깊이",0,10,1,"m"), extra=S=>9.81*S.depth;
    const air=S=>[101.3,85,70][S.place], pressureAt=S=>fixed(air(S)+extra(S));
    const places=["바닷가","산 중턱","산꼭대기"];
    const gauge=S=>pair(tank(.84),dial(extra(S)/100),"깊이 "+S.depth+" m",fixed(extra(S))+" kPa",
      [{p:[[-56,0,134-S.depth*12.4],[45,0,134-S.depth*12.4],[45,0,8],[132,0,8]],tone:"solid",over:1}]);
    return lesson("pressure","누르는 힘, 압력","눈 위에 발자국이 깊게 남는 까닭부터 살펴봐요.","압력 수압 대기압 게이지압 절대압 파스칼 빨대 압력계",
      {area:2,depth:4,place:0,push:20,suck:1,mark:6},[
      step("힘과 넓이","같은 힘을 좁은 곳에 모으면","눈신을 신으면 눈에 덜 빠져요. 누르는 힘을 닿는 넓이로 나눈 값이 <b>압력</b>이에요. 1 m²에 1 N이 고르게 작용하면 1 Pa예요.",
        S=>result(pickN("100 N을 받는 넓이","area",[1,2,4],S.area," m²"),`100 ÷ ${S.area} = <b>${100/S.area} Pa</b>예요.`),
        S=>[["힘","100 N"],["압력",100/S.area+" Pa",1]],
        S=>{const a=part("pad","snow",0,0,{w:280,d:200}),b={...part("bar","foot",0,0,{w:90*Math.sqrt(S.area),d:74*Math.sqrt(S.area),h:20,m:"sun"}),z:10};
          return {B:[a,b],L:[under(a,S.area+" m²"),above(b,"100 N",{dy:-138})],W:[{p:[[0,0,138],[0,0,34]],arrow:1,tone:"acc",over:1}]};}),
      step("물의 깊이","물속으로 내려가면 더 눌려요","머리 위에 물기둥이 쌓인다고 생각해 봐요. 잔잔한 물에서 깊이 1 m마다 물 무게로 생기는 <b>수압</b>이 9.81 kPa씩 늘어요.",
        S=>result(depth(S),`9.81 × ${S.depth} = <b>${fixed(extra(S))} kPa</b>만큼 수면보다 높아요.`),
        S=>[["깊이",S.depth+" m"],["압력 차",fixed(extra(S))+" kPa",1]],gauge,"1 kPa는 1,000 Pa예요. 물의 밀도에 중력 가속도 9.81 m/s²와 깊이를 곱했어요."),
      step("공기 무게","빈 컵에도 공기가 들어 있어요","우리를 둘러싼 공기가 누르는 압력을 <b>대기압</b>이라고 해요. 산에 올라가면 머리 위에 남은 공기가 줄어요.",
        S=>result(choose(S,"place","열린 컵을 둔 곳",places),`수면도 공기에 눌려요. 여기서는 ${air(S)} kPa로 가정해요.`),
        S=>[["대기압",air(S)+" kPa",1]],S=>pair(tank(.4),dial(air(S)/120),places[S.place],air(S)+" kPa",[-160,-115,-70].map(x=>({p:[[x,0,200+air(S)],[x,0,90]],arrow:1,tone:"acc",over:1}))),"같은 장소에서도 날씨에 따라 기압이 달라져요."),
      step("압력의 기준","영점을 어디에 둘까요?","주변 기압을 0으로 잡으면 <b>게이지압</b>, 완전한 진공을 0으로 잡으면 <b>절대압</b>이에요. 열린 물통 속 한 점을 두 기준으로 읽어요.",
        S=>result(depth(S)+choose(S,"place","장소",places),`절대압은 ${air(S)} + ${fixed(extra(S))} = <b>${pressureAt(S)} kPa</b>예요.`),
        S=>[["게이지압",fixed(extra(S))+" kPa"],["절대압",pressureAt(S)+" kPa",1]],
        S=>pair({...dial(extra(S)/100),id:"relative",x:-190},dial(+pressureAt(S)/200),"게이지압 "+fixed(extra(S)),"절대압 "+pressureAt(S))),
      step("압력 전달","뚜껑을 누르면 옆도 느껴요","밀폐된 물을 피스톤으로 누르면 더해진 압력이 곳곳에 똑같이 전달돼요. 이를 <b>파스칼의 원리</b>라고 해요.",
        S=>result(slide(S,"push","더한 압력",0,50,5,"kPa"),`처음 10 kPa였던 옆면은 ${10+S.push} kPa, 20 kPa였던 바닥은 ${20+S.push} kPa예요.`),
        S=>[["두 곳의 증가량",S.push+" kPa",1]],S=>pair(tank(.66,{lid:1}),dial((10+S.push)/60),"바닥 "+(20+S.push)+" kPa","옆면 "+(10+S.push)+" kPa",[{p:[[-124,0,206+S.push],[-124,0,166]],tone:"sun",arrow:1,over:1}])),
      step("빨대","물을 위로 미는 건 누구일까요?","빨대 안의 기압을 낮추면 컵에 남은 물을 바깥 공기가 밀어요. 물기둥의 무게가 압력 차와 균형을 이룰 때까지 올라가요.",
        S=>result(slide(S,"suck","안팎의 압력 차",0,2,.5,"kPa"),`물은 컵 수면보다 약 <b>${fixed(S.suck/9.81*100,1)} cm</b> 높이까지 올라와요.`),
        S=>[["높이 차",fixed(S.suck/9.81*100,1)+" cm",1]],S=>pair(tank(.64,{straw:S.suck*56}),dial(S.suck/2),"컵과 빨대","차이 "+S.suck+" kPa")),
      step("압력계 읽기","눈금 한 칸부터 찾아요","0부터 100 kPa까지 열 칸인 <b>압력계</b>예요. 왼쪽 아래가 0이고 위쪽이 50이에요. 시계 방향으로 칸을 세어 봐요.",
        S=>result(slide(S,"mark","0부터 센 칸 수",0,10,1,"칸"),`한 칸은 100 ÷ 10 = 10 kPa예요. 지금은 <b>${10*S.mark} kPa</b>예요.`),
        S=>[["게이지압",10*S.mark+" kPa",1]],S=>{const a={...dial(S.mark/10),x:-66};return {B:[a],L:[under(a,"0 ~ 100 kPa")]};})
    ]);
  })();

  const flow=(()=>{
    const rate=S=>slide(S,"rate","유량",1,6,1,"L/s"), diameter=S=>slide(S,"diam","안지름",4,10,1,"cm");
    const area=d=>Math.PI*(d/2)**2, v=(S,d=S.diam)=>S.rate*10/area(d);
    const speed=(S,d)=>fixed(v(S,d))+" m/s", hud=S=>[["유량",S.rate+" L/s"],["평균 속도",speed(S),1]];
    const collect=(S,vol,label)=>{
      const a=pipe(v(S,6),{w:230,rad:28},-130), b=tank(vol,{h:130},163);
      const inlet={...a,z:125};
      return {B:[inlet,b],L:[above(inlet,S.rate+" L/s",{dy:-62}),under(b,label)],
        W:[{p:[[-15,0,181],[163,0,181],[163,0,8+118*vol]],tone:"acc",flow:go2(1.8/S.rate,"acc",4),over:1}]};
    };
    const neck=S=>tube(pipe(v(S,10),{rad:45,end:S.diam*4.5}),speed(S,10),speed(S));
    return lesson("flowrate","얼마나 흐를까","관을 지나는 물과 통에 모이는 물을 함께 세어 봐요.","부피 유량 단면적 평균 속도 연속의 식 질량 유량 단위",
      {rate:3,diam:5,capacity:60,unit:0,fluid:0},[
      step("부피 유량","1초 동안 몇 리터가 지날까요?","길목을 지나는 사람을 세듯 관 한 곳을 지나는 물의 부피를 재요. 부피를 걸린 시간으로 나누면 <b>부피 유량</b>이에요.",
        S=>result(rate(S),`5초 동안 ${5*S.rate} L가 모여요. ${5*S.rate} L ÷ 5초 = <b>${S.rate} L/s</b>예요.`),
        S=>[["5초 뒤",5*S.rate+" L",1]],S=>collect(S,S.rate/6,5*S.rate+" L")),
      step("단면과 속도","물을 한 덩어리로 잘라 봐요","관을 가로로 자른 원의 넓이가 <b>단면적</b>이에요. 유량을 이 넓이로 나누면 물이 1초에 가는 평균 거리를 구할 수 있어요.",
        S=>result(diameter(S)+rate(S),`${S.rate/1000} m³/s ÷ ${fixed(area(S.diam)/10000,6)} m² ≈ <b>${speed(S)}</b>예요.`),
        hud,S=>tube(pipe(v(S),{rad:S.diam*4.5}),fixed(area(S.diam),1)+" cm²",speed(S))),
      step("연속의 식","좁아져도 지나는 양은 같아요","물이 가득 찬 관에 새는 곳이 없고 흐름이 일정하면 앞뒤의 <b>단면적 × 평균 속도</b>가 같아요. 이게 연속의 식이에요.",
        S=>result(diameter(S),`입구 지름은 10 cm예요. 출구 속도는 입구의 (10 ÷ ${S.diam})² ≈ <b>${fixed((10/S.diam)**2)}배</b>예요.`),
        S=>[["입구와 출구",S.rate+" L/s",1]],neck),
      step("호스 끝","멀리 뻗으면 양도 늘었을까요?","호스 끝을 누르면 물줄기가 가늘어져요. 유량을 그대로 둔 뒤 줄여 보세요. 누르기 전은 10 cm 관에 4 L/s가 흐르는 경우예요.",
        S=>result(diameter(S)+rate(S),`처음 ${speed({rate:4},10)}에서 지금 ${speed(S)}로, 속도가 처음의 ${fixed(25*S.rate/S.diam**2)}배예요.`),
        hud,neck,"수도 압력이 같아도 끝을 조이면 유량이 줄 수 있어요. 여기서는 출구를 원으로 보고 유량을 따로 정해요."),
      step("질량 유량","1초에 몇 kg이 지날까요?","같은 통을 채워도 기름과 물은 질량이 달라요. 부피 유량에 밀도를 곱하면 <b>질량 유량</b>이 돼요.",
        S=>result(choose(S,"fluid","액체",["물","기름"])+rate(S),`${S.fluid? .8:1} kg/L × ${S.rate} L/s = <b>${fixed(S.rate*(S.fluid? .8:1))} kg/s</b>예요.`),
        S=>[["밀도",S.fluid?"800 kg/m³":"1,000 kg/m³",1]],S=>pair(tank(S.rate/6,{m:S.fluid?"sun":undefined}),dial(S.rate*(S.fluid? .8:1)/6,"kg"),"1초 동안 "+S.rate+" L",fixed(S.rate*(S.fluid? .8:1))+" kg"),"기름 밀도는 예시예요. 공기 유량을 환기에 쓰는 방법은 환기·냉난방 앱에서 만나요."),
      step("채우는 시간","빈 통이 언제 가득 찰까요?","물이 빠져나가지 않고 일정하게 들어와요. 통의 부피를 초당 들어오는 양으로 나누면 기다릴 시간이 나와요.",
        S=>result(pickN("통 크기","capacity",[30,60,90],S.capacity," L")+rate(S),`${S.capacity} ÷ ${S.rate} = <b>${fixed(S.capacity/S.rate)}초</b>가 걸려요.`),
        S=>[["가득 찰 때",fixed(S.capacity/S.rate)+"초",1]],S=>collect(S,5*S.rate/S.capacity,"5초 뒤 "+fixed(500*S.rate/S.capacity,1)+"%")),
      step("단위 바꾸기","분과 시간으로 바꿔 읽어요","1분은 60초, 1시간은 3,600초예요. 리터를 세제곱미터로 바꿀 때는 1,000으로 나눠요.",
        S=>result(rate(S)+choose(S,"unit","바꿀 단위",["L/min","m³/h"]),S.unit?`${S.rate} × 3,600 ÷ 1,000 = <b>${fixed(S.rate*3.6)} m³/h</b>예요.`:`${S.rate} × 60 = <b>${S.rate*60} L/min</b>예요.`),
        S=>[["초당",S.rate+" L"],["분당",S.rate*60+" L"],["시간당",fixed(3.6*S.rate)+" m³",1]],
        S=>pair(part("clock","time",-130,0),tank(S.rate/6,{},132),S.unit?"1시간":"1분",S.unit?fixed(3.6*S.rate)+" m³":S.rate*60+" L"))
    ]);
  })();

  {
    const exit=S=>(10/S.nozzle)**2, out=S=>50+(1-exit(S)**2)/2-9.81*S.height;
    const measured=S=>Math.sqrt(2*S.delta);
    more(KEEP["bernoulli"],{init:{height:2,nozzle:6,delta:2},goals:[["높이와 속도를 함께 계산하기",0],["피토관으로 속도 찾기",1]],steps:[
      step("높아지는 관","물이 빨라지고 높이도 오르면","입구는 지름 10 cm, 속도 1 m/s, 게이지압 50 kPa예요. 속도가 커지는 데 쓴 만큼과 물을 올리는 데 쓴 만큼 압력이 낮아져요.",
        S=>result(slide(S,"nozzle","출구 지름",5,10,1,"cm")+slide(S,"height","오른 높이",0,4,1,"m"),`50 + (1² − ${fixed(exit(S))}²) ÷ 2 − 9.81 × ${S.height} ≈ <b>${fixed(out(S))} kPa</b>예요.`),
        S=>[["출구 속도",fixed(exit(S))+" m/s"],["출구 압력",fixed(out(S))+" kPa",1]],
        S=>tube(pipe(1,{rad:44,end:4.4*S.nozzle,rise:40*S.height,h:126+40*S.height}),"입구 50 kPa","출구 "+fixed(out(S))+" kPa"),"물의 밀도는 1,000 kg/m³예요. 펌프가 없고 마찰 손실을 무시한 예시예요."),
      step("피토관","잠깐 멈춘 물로 속도를 재요","흐름을 마주 보는 <b>피토관</b> 입구에서 물이 멈춰요. 그 압력과 같은 높이의 정압 차이가 동압이에요.",
        S=>result(slide(S,"delta","물의 동압",.5,8,.5,"kPa"),`물의 밀도가 1,000 kg/m³일 때 속도는 √(2 × ${S.delta}) ≈ <b>${fixed(measured(S))} m/s</b>예요.`),
        S=>[["동압",S.delta+" kPa"],["한 점의 속도",fixed(measured(S))+" m/s",1]],
        S=>tube(pipe(measured(S),{probe:1,h:170}),"흐르는 물","동압 "+S.delta+" kPa"),"관 안에서도 위치마다 속도가 달라요. 한 점에서 잰 값만으로 단면 전체의 평균을 알기는 어려워요.")
    ]});
  }

  const visc=(()=>{
    const oils=[22,46,68], mu=[1.79,1,.47], types=["케첩","전분물"];
    const compare=(a,b,ta,tb)=>pair(pipe(a,{w:196,m:"teal"},-146,"ref"),pipe(b,{w:196,m:"sun"},146),ta,tb);
    const model=(...args)=>({...step(...args),legend:EX+" 그림은 차이를 보기 쉽게 단순화했어요."});
    return lesson("viscosity","끈적한 정도","물과 꿀을 똑같이 밀면 어느 쪽이 먼저 나올까요?","점도 점성 전단 동점도 ISO VG 비뉴턴 유체 혈액",
      {kind:1,gap:2,temp:1,oil:1,food:0,fast:0,multiple:3,blood:0},[
      model("꿀과 물","숟가락에서 왜 늦게 떨어질까요?","꿀은 물보다 천천히 늘어져요. 액체 안에서 이웃한 층이 서로 비켜 움직일 때 버티는 정도를 <b>점도</b>라고 해요.",
        S=>result(choose(S,"kind","같은 관에 같은 압력 차로 보내요",["물","꿀"]),S.kind?"꿀의 층은 서로 비켜 가기 어려워 천천히 흘러요.":"양쪽이 다 물이라 같은 속도로 흘러요."),
        S=>[["오른쪽 액체",S.kind?"꿀":"물",1]],S=>compare(1.4,S.kind? .18:1.4,"물",S.kind?"꿀":"물"),"같은 온도에서 잔잔하게 흐르는 경우예요. 꿀은 종류와 수분에 따라 점도가 크게 달라져요."),
      step("층 미끄럼","카드를 겹쳐 밀듯 움직여요","아래 판은 고정하고 위 판을 10 mm/s로 밀어요. 판에 닿은 액체가 판을 따라가면 중간 층은 그 사이 속도로 움직여요.",
        S=>result(slide(S,"gap","판 사이 간격",1,5,1,"mm"),`높이 1 mm마다 속도가 ${fixed(10/S.gap)} mm/s씩 달라져요. 간격이 좁을수록 미는 힘이 더 필요해요.`),
        S=>[["위 판","10 mm/s"],["가운데","5 mm/s",1]],S=>{
          const B=seq(6,i=>({...part("bar","layer"+i,i*13-32,0,{w:218,d:95,h:i===5||!i?10:S.gap*6,m:i===5?"sun":i?"teal":"navy"}),z:i?10+(i-1)*S.gap*6:0}));
          return {B,L:[under(B[0],"고정"),above(B[5],"10 mm/s",{dy:-94})],W:B.slice(1).map((b,i)=>({p:[[b.x+218,0,b.z+5],[b.x+238+18*i,0,b.z+5]],tone:"acc",arrow:1,over:1}))};
        },"압력 차가 없고 점도가 일정한 액체가 안정되게 흐른다고 봐요."),
      step("온도","따뜻한 물은 더 잘 흘러요","물의 점도 단위로 <b>mPa·s</b>를 써요. 온도를 골라 같은 관에서 같은 압력 차로 보낸 물을 비교해 보세요.",
        S=>result(choose(S,"temp","물의 온도",["0 °C","20 °C","60 °C"]),`점도는 약 ${mu[S.temp]} mPa·s예요. 잔잔한 흐름에서 유량은 20 °C의 약 ${fixed(1/mu[S.temp])}배예요.`),
        S=>[["점도",mu[S.temp]+" mPa·s",1]],S=>compare(1,1/mu[S.temp],"20 °C",[0,20,60][S.temp]+" °C"),"대기압 근처에서 액체인 물의 어림값이에요. 기체는 온도가 오르면 대체로 점도가 커져요."),
      model("기름 등급","기름통의 숫자를 읽어 봐요","점도를 밀도로 나눈 값을 <b>동점도</b>라고 해요. 산업용 기름의 ISO VG 숫자는 40 °C에서 동점도의 기준값을 알려 줘요.",
        S=>result(choose(S,"oil","ISO VG",["22","46","68"]),`기준값은 ${oils[S.oil]} mm²/s예요. 숫자가 크다고 더 좋은 기름이라는 뜻은 아니에요.`),
        S=>[["등급","VG "+oils[S.oil]],["기준 온도","40 °C",1]],
        S=>pair(tank(.65,{m:"sun",lid:1}),part("bar","grade",124,0,{m:"sun",h:2.5*oils[S.oil]}),"ISO VG "+oils[S.oil],oils[S.oil]+" mm²/s")),
      model("저으면 변해요","빨리 저으면 더 묽어질까요?","반죽처럼 젓는 빠르기에 따라 점도가 달라지는 액체가 있어요. 이런 액체를 <b>비뉴턴 유체</b>라고 해요.",
        S=>result(choose(S,"food","재료",types)+choose(S,"fast","젓는 빠르기",["천천히","빠르게"]),S.food?"진한 전분물은 갑자기 세게 저으면 더 뻑뻑해질 수 있어요.":"케첩은 빠르게 저을 때 더 묽어져요."),
        S=>[["재료",types[S.food]],["점도",S.fast===S.food?"높은 편":"낮은 편",1]],
        S=>pair(tank(.68,{m:S.food?"white":"bad"}),part("bar","thick",126,0,{m:"violet",h:S.food===S.fast?155:48}),types[S.food],S.food===S.fast?"점도가 커요":"점도가 작아요")),
      step("걸리는 시간","점도가 세 배면 얼마나 기다릴까요?","같은 가는 관에서 압력 차를 고정해요. 층이 섞이지 않고 충분히 발달한 흐름에서는 점도가 두 배면 유량은 절반이에요.",
        S=>result(slide(S,"multiple","물에 견준 점도",1,8,1,"배"),`물로 12초 걸리는 양을 받으려면 12 × ${S.multiple} = <b>${12*S.multiple}초</b>가 걸려요.`),
        S=>[["필요한 시간",12*S.multiple+"초",1]],S=>compare(1.6,1.6/S.multiple,"물 12초",12*S.multiple+"초"),"각 액체의 점도가 흐르는 속도에 따라 바뀌지 않는 경우예요."),
      model("피의 흐름","피 속의 알갱이도 움직여요","피에는 말랑한 적혈구가 떠 있어요. 이웃한 층 사이의 속도 차가 작으면 적혈구가 뭉치기 쉽고, 커지면 흩어지기 쉬워요.",
        S=>result(choose(S,"blood","같은 간격에서 층 사이 속도 차",["작게","크게"]),S.blood?"뭉친 적혈구가 풀리면 겉보기 점도가 낮아져요.":"적혈구가 뭉치면 겉보기 점도가 높아져요."),
        S=>[["겉보기 점도",S.blood?"낮은 편":"높은 편",1]],S=>tube(pipe(S.blood?1.8:.45,{m:"bad",red:1,layers:S.blood? .35:.85}),"혈관","적혈구의 움직임"),"아주 가는 혈관에서는 적혈구가 모양을 바꾸며 지나가요. 피의 흐름을 물과 같은 식 하나로 설명하기 어려워요.")
    ]);
  })();

  const reynolds=(()=>{
    const re=S=>Math.round(1000*S.vel*S.mm/S.mu);
    const name=n=>n<2300?"층류 쪽":n<4000?"바뀌는 구간":"난류 쪽";
    const showRe=n=>[["레이놀즈 수",num(n),1],["경향",name(n)]];
    const sample=(v,d,n)=>tube(pipe(v,{rad:16+d*1.4,mix:n<2300?0:n<4000? .4:1}),d+" mm","Re "+num(n));
    const vel=S=>slide(S,"vel","평균 속도",.1,1,.1,"m/s");
    return lesson("reynolds","잔잔한 흐름과 거친 흐름","색소 한 줄이 퍼지는 모습을 숫자로 짐작해 봐요.","층류 난류 전이 레이놀즈 수 관성 점성 닮음",
      {factor:0,vel:.3,mm:10,mu:1,near:2300,mix:1,scale:2,match:1,size:1},[
      step("연기 줄기","곧던 줄이 흐트러져요","가느다란 연기가 오르다 이리저리 섞이는 모습을 떠올려 봐요. 관 속에서도 층을 따라 흐르면 <b>층류</b>, 불규칙하게 뒤섞이면 <b>난류</b>예요.",
        null,()=>[["왼쪽","층류"],["오른쪽","난류"]],()=>pair(pipe(.5,{w:210},-150,"calm"),pipe(1.4,{w:210,mix:1},150),"곧은 색소 줄","흔들리는 색소 줄"),"그림은 관 속 색소의 길을 단순하게 그렸어요. 연기가 퍼지는 데에는 온도 차도 영향을 줘요."),
      step("두 힘의 비","그대로 가려는 힘과 점성을 견줘요","움직임을 이어 가려는 관성의 효과를 점성의 효과와 견준 값이 <b>레이놀즈 수</b>(Re)예요. 밀도 × 평균 속도 × 안지름 ÷ 점도예요.",
        S=>result(choose(S,"factor","Re가 2,000일 때 하나만 두 배로",["속도","지름","점도"]),S.factor===2?"점도로 나누므로 1,000으로 줄어요.":"분자가 두 배가 되어 4,000으로 늘어요."),
        S=>showRe(S.factor===2?1000:4000),S=>sample(S.factor===0? .4:.2,S.factor===1?20:10,S.factor===2?1000:4000),"단위가 서로 지워져요. Re 자체에는 m나 s가 붙지 않아요."),
      step("직접 계산","세 값을 바꿔 흐름을 맞혀요","밀도는 1,000 kg/m³로 고정해요. 지름은 mm, 점도는 mPa·s로 쓰면 두 단위의 1,000분의 1이 서로 지워져요.",
        S=>result(vel(S)+pickN("안지름 (mm)","mm",[5,10,20],S.mm,"")+pickN("점도 (mPa·s)","mu",[1,2,5],S.mu,""),`1,000 × ${S.vel} × ${S.mm} ÷ ${S.mu} = <b>${num(re(S))}</b>이에요.`),
        S=>showRe(re(S)),S=>sample(S.vel,S.mm,re(S))),
      step("2,300 근처","경계는 칼로 자른 듯할까요?","곧은 원형 관에서는 대략 2,300 아래면 층류, 4,000 위면 난류가 흔해요. 사이에서는 흐름이 바뀌는 <b>전이</b>가 나타날 수 있어요.",
        S=>result(slide(S,"near","레이놀즈 수",1800,4500,100,""),S.near<2300?"색소가 줄을 유지하기 쉬워요.":S.near<4000?"입구의 작은 흔들림에 따라 결과가 달라질 수 있어요.":"색소가 넓게 섞이기 쉬워요."),
        S=>showRe(S.near),S=>sample(S.near/10000,10,S.near),"입구 모양이나 진동에 따라 달라지는 어림 기준이에요. 연기나 바다에 이 숫자를 그대로 쓰지 않아요."),
      step("와류와 섞임","앞으로 가면서 옆으로도 섞여요","난류에는 크고 작은 소용돌이가 생겨요. 평균적으로 앞으로 가도 순간순간 옆으로 움직여 색소를 퍼뜨려요.",
        S=>result(choose(S,"mix","색소가 지나는 길",["층류","난류"]),S.mix?"옆으로도 움직여 다른 층의 물과 빨리 섞여요.":"층을 가로지르는 움직임이 작아요. 색소는 천천히 번져요."),
        S=>[["옆으로 섞임",S.mix?"빠름":"느림",1]],S=>tube(pipe(1,{mix:S.mix,layers:S.mix? .86:.59,rad:46}),"색소 세 줄",S.mix?"난류":"층류")),
      step("닮은 흐름","작은 모형에서 속도를 찾아요","같은 물로 모양이 같은 두 관을 비교해요. 관성과 점성이 주로 작용할 때 Re를 맞추면 흐름의 모습도 닮아요.",
        S=>result(pickN("모형 지름은 원래 지름의","scale",[2,4],S.scale,"분의 1")+pickN("모형 속도","match",[1,2,4],S.match,"배"),S.match===S.scale?"지름이 줄어든 만큼 빨라져 두 Re가 같아요.":`속도를 원래의 ${S.scale}배로 맞춰 보세요.`),
        S=>[["원래 Re","4,000"],["모형 Re",num(4000*S.match/S.scale),1]],
        S=>pair(pipe(.2,{w:196,rad:44,mix:1},-148,"ref"),pipe(.2*S.match,{w:196,rad:44/S.scale,mix:Math.min(1,S.match/S.scale)},148),"20 mm · 0.2 m/s",20/S.scale+" mm · "+fixed(.2*S.match)+" m/s"),"두 관 모두 점도 1 mPa·s예요. 그림은 지름을 비교하기 쉽게 관 길이를 생략했어요."),
      step("크기의 효과","같은 속도라도 크기가 달라요","가는 관과 굵은 관에 같은 물이 0.5 m/s로 흘러요. 관이 작아지면 벽의 영향이 안쪽까지 잘 전해져 점성이 더 중요해져요.",
        S=>result(choose(S,"size","안지름",["1 mm","10 mm","20 mm"]),`점도가 1 mPa·s일 때 Re는 ${num([500,5000,10000][S.size])}이에요. ${S.size?"관성의 영향이 커져요.":"점성이 흐트러짐을 가라앉혀요."}`),
        S=>showRe([500,5000,10000][S.size]),S=>sample(.5,[1,10,20][S.size],[500,5000,10000][S.size]))
    ]);
  })();
  return [pressure,flow,visc,reynolds];
})();
