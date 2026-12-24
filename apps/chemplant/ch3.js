"use strict";

// 수위계와 위쪽 배관이 있는 공정 탱크
SIZE.chemplant3Tank=[98,98,136];
ART.chemplant3Tank=(w,d,h,o)=>{
  const a=w/2,b=d/2,r=a-5,t=h-28,m=mat(o,"steel");
  let s=cyl(a,b,0,r,9,MAT.navy)+cyl(a,b,9,r-3,t-9,m)
    +cyl(a,b,t-4,r,6,MAT.steel)+cyl(a,b,t+2,10,20,MAT.navy)
    +line([[a,b,t+20],[w,b,t+20]],MAT.navy[1],10);
  const g=t-32;
  s+=line([[a,d,24],[a,d,24+g]],"#24304a",14)
    +line([[a,d,24],[a,d,24+g]],"#e6ecf3",9);
  if(o.load) s+=line([[a,d,24],[a,d,24+g*o.load]],"#1587ae",7);
  for(let i=0;i<=4;i++) s+=line([[a+9,d,29+i*g/4],[a+15,d,29+i*g/4]],"#35445f",2);
  return s+ico(o.icon||"bolt","T",a,b+22,t+2,22,"#35445f");
};
// 열교환기를 잘라 본 모습
SIZE.chemplant3HX=[192,76,112];
ART.chemplant3HX=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,10,MAT.navy)+cube(8,5,10,w-16,d-10,h-24,MAT.acc);
  const n=o.n||5;
  for(let i=0;i<n;i++){
    const z=16+(h-30)*(i+.5)/n, path=[[10,d,z],[w-10,d,z]];
    if(o.dirt) s+=line(path,"#95613a",6+o.dirt);
    s+=line(path,"#ffbf36",Math.min(6,(h-30)/n*.7));
  }
  for(const a of [0,w-18]) s+=cube(a,0,9,18,d,h-9,MAT.steel)+cyl(a+9,d/2,h,8,10,MAT.navy);
  return s;
};
// 냉각탑의 물받이, 물방울, 송풍기
SIZE.chemplant3Tower=[136,110,182];
ART.chemplant3Tower=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,18,MAT.navy)+onT(5,5,w-10,d-10,18,"#57c9ee")
    +cube(0,0,18,w,10,h-52,MAT.steel);
  for(const a of [0,w-10]) s+=cube(a,10,18,10,d-10,h-52,MAT.steel);
  for(let i=0;i<o.n;i++){
    const a=16+(i*29)%(w-32),z=32+(i*37)%(h-76);
    if(o.n===4){s+=line([[a,d-8,h-35],[a,d-8,24]],"#168dc5",6);continue;}
    s+=line([[a,d-8,z],[a,d-8,z-7]],"#168dc5",3);
  }
  for(let i=0;i<4;i++) s+=cube(8,d-10,50+i*21,w-16,10,5,MAT.teal);
  s+=cube(0,0,h-34,w,d,12,MAT.white)+cyl(w/2,d/2,h-22,44,20,MAT.steel)
    +disc(w/2,d/2,h-2,39,"#24304a");
  for(let i=0;i<6;i++){
    const f=t=>[w/2+33*Math.cos(t+i*Math.PI/3),d/2+33*Math.sin(t+i*Math.PI/3),h];
    s+=pg([[w/2,d/2,h],f(0),f(.52)],"#b7c3d1");
  }
  return s+disc(w/2,d/2,h,9,"#fff");
};

const [LMTD,STEAM,PINCHL,COOLT,ENERGYBAL]=(()=>{
  // kJ/(kg·℃), kJ/kg, 절대압 bar와 포화 온도 ℃의 어림값
  const water={cp:4.18,boil:2257,evap30:2430,sat:[[1,100],[2,120],[4,144]]};
  const slide=(S,k,t,a,b,d,u)=>range(t,k,S[k],a,b,d,S[k]+u,a+u,b+u);
  const choose=(S,k,t,...opts)=>picks(t,k,opts,S[k]);
  const step=(n,h,b,model,r,legend=SIM)=>({
    n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,legend,
    c:S=>{const [control,answer]=model(S);return ctl(control)+"<p>"+answer+"</p>";},
    scene:S=>model(S)[2],hud:S=>model(S)[3]
  });
  const lesson=(id,title,sub,key,initial,steps)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...initial}),enter:()=>{},acts:{},
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),steps
  });
  const tank=(id,x,m,load=.7,o={})=>part("chemplant3Tank",id,x,0,{m,load,...o});
  const hx=(x=0,o={})=>part("chemplant3HX","hx",x,0,o);
  const bar=(id,x,m,h)=>part("bar",id,x,0,{h:Math.max(3,h),m,grow:1});
  const chain=(B,names,W=B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})))=>({
    B,L:B.map((b,i)=>(i%2?above:under)(b,names[i])),W
  });
  const pair=(a,b)=>[["입구 쪽",num1(a)+"℃"],["출구 쪽",num1(b)+"℃",1]];
  const old=KEEP["heat"].steps[0].scene;
  more(KEEP["heat"],{init:{thick:2,mark:50},goals:[["벽 두께 바꾸기",0],["그래프에서 온도 차 읽기",1]],steps:[
    step("벽 두께","벽이 두꺼워지면 덜 건너요","두꺼운 장갑을 끼면 뜨거운 컵을 잡아도 손이 천천히 데워져요. 벽만 열을 가로막고 두 물은 마주 흘러요. 두께를 바꿔 봐요.",S=>{
      const n=1/S.thick,q=100*n/(1+n),g=old({...S,n,rev:1});
      const extra=10*(S.thick-1);
      g.B.find(b=>b.id==="wall").h+=extra;
      g.B.find(b=>b.id==="tube0").z+=extra;
      g.L.filter(l=>l.id.startsWith("end0")).forEach(l=>l.z+=extra);
      g.W[0].p.forEach(p=>p[2]+=extra);
      for(const wire of g.W) if(wire.arrow && wire.tone==="sun") wire.p[0][2]+=extra;
      return [slide(S,"thick","같은 재질과 면적에서 두께",1,4,1,"배"),
        `두께가 ${S.thick}배면 면적 눈금 ${num1(n)}일 때와 같아요. 열은 <b>${num1(q)}</b>만큼 건너요.`,g,[["두께",S.thick+"배"],["옮긴 열",num1(q),1]]];
    },"실제로는 벽 양쪽에 붙어 흐르는 얇은 물층도 열이 건너는 속도에 영향을 줘요.",EX),
    step("두 선 읽기","어디서 열이 잘 건널까요?","언덕의 두 길처럼 위아래 선을 따라가 보세요. 같은 자리에서 선 사이가 멀수록 뜨거운 A에서 찬 B로 열이 빨리 건너요.",S=>{
      const u=S.mark/100,d=50*Math.exp(-2*u),a=S.rev?100-50*u:50+d,b=S.rev?50-50*u:50-d;
      return [choose(S,"rev","흐름","나란히","마주 보기")+slide(S,"mark","왼쪽부터 거리",0,100,5,"%"),
        `이 자리의 차는 ${num1(a-b)}눈금이에요. ${S.rev?"두 선이 평행해서 차가 일정해요.":"오른쪽으로 갈수록 차가 줄어요."}`,
        old({...S,n:1,at:S.mark}),[["A",num1(a)],["B",num1(b)],["차",num1(a-b),1]]];
    },"두 흐름이 한 눈금 변할 때 주고받는 열이 다르면 마주 흘러도 두 선의 간격이 달라져요.",EX)
  ]});

  // 뜨거운 줄 100→60, 찬 줄 20→50. 열 통과율 0.5 kW/(㎡·K)
  const lm=(a,b)=>a===b?a:(a-b)/Math.log(a/b);
  const counter=lm(50,40),parallel=lm(80,10),area=(q,t=counter,k=.5)=>q/(k*t);
  const pipes=(rev,a,b,o={})=>{
    const B=[tank("in",-245,"sun",a/100),hx(0,o),tank("out",245,"teal",b/100)];
    const W=B.slice(1).flatMap((v,i)=>[link(B[i],v,{off:-18,z:76,flow:go2()}),link(B[i],v,{off:18,z:36,back:rev,flow:go2(2,"acc")})]);
    return chain(B,[a+"℃ 차",rev?"마주 보기":"나란히",b+"℃ 차"],W);
  };
  const lmtd=lesson("lmtd","관 따라 변하는 온도차","관 양끝의 온도를 읽고 필요한 관 수를 골라요.","로그 평균 온도차 대향류 병류 열교환기",{end:0,gap:10,power:120,dir:1,exit:50,foul:1,tubes:5},[
    step("양끝","한쪽 끝씩 짝을 찾아요","지퍼의 양쪽 이처럼 같은 자리에 있는 두 온도를 짝지어요. 뜨거운 물은 100→60℃, 찬물은 반대로 20→50℃로 흘러요.",S=>{
      const a=S.end?60:100,b=S.end?20:50;
      return [choose(S,"end","뜨거운 물 기준","입구","출구"),`${a} − ${b} = <b>${a-b}℃</b>예요. 찬물의 ${S.end?"입구":"출구"}와 만나요.`,
        chain([tank("hot",-160,"sun",a/100),tank("cold",160,"teal",b/100)],[a+"℃",b+"℃"]),[["온도 차",a-b+"℃",1]]];
    },"온도계 네 개의 위치를 먼저 표시해요. 반대편 끝의 온도를 빼면 그 자리에서 열이 얼마나 잘 건너는지 알기 어려워요."),
    step("평균 내기","좁은 틈이 평균을 낮춰요","한쪽 차는 80℃예요. 두 차를 더해 반으로 나눈 값과, 관을 따라 차가 변하는 모습을 반영한 <b>로그 평균 온도차</b>를 견줘요.",S=>{
      const a=(80+S.gap)/2,b=lm(80,S.gap);
      return [slide(S,"gap","다른 끝의 차",10,80,10,"℃"),`단순 평균은 ${a}℃, 로그 평균은 <b>${num1(b)}℃</b>예요. ${a===b?"양끝이 같으면 두 평균도 같아요.":"작은 차 쪽으로 더 기울어요."}`,
        chain([bar("avg",-135,"steel",2*a),bar("log",135,"sun",2*b)],["단순 평균","로그 평균"],[]),[["단순",a+"℃"],["로그",num1(b)+"℃",1]]];
    },"양끝 차가 다르면 큰 차에서 작은 차를 뺀 값을 두 차의 비에 자연로그를 취한 값으로 나눠요."),
    step("벽 넓이","초당 옮길 열을 정해요","1kW는 1초에 1kJ을 옮기는 크기예요. 처음의 50℃와 40℃ 차로 돌아가요. 벽 1㎡는 평균 온도차 1℃마다 0.5kW를 옮겨요.",S=>{
      const a=area(S.power);
      return [slide(S,"power","필요한 열",40,200,20,"kW"),`${S.power} ÷ (0.5 × ${counter.toFixed(1)}) ≈ <b>${num1(a)}㎡</b>가 필요해요.`,
        chain([hx(-140,{w:90+16*a}),bar("duty",155,"sun",S.power)],["벽 "+num1(a)+"㎡",S.power+"kW"],[]),[["평균 차",num1(counter)+"℃"],["면적",num1(a)+"㎡",1]]];
    },"양끝 온도를 유지하면서 양쪽 물의 양을 같은 비율로 바꿔요. 벽의 성능은 일정하다고 봐요."),
    step("방향 바꾸기","같은 열을 더 작은 벽으로","100→60℃와 20→50℃를 그대로 맞춰요. 120kW를 옮길 때 찬물 방향만 바꾸면 벽 넓이가 얼마나 달라질까요?",S=>{
      const t=S.dir?counter:parallel;
      return [choose(S,"dir","찬물 방향","나란히","마주 보기"),`평균 차가 ${num1(t)}℃라서 <b>${num1(area(120,t))}㎡</b>가 필요해요. 마주 보면 양끝 차가 더 고르게 남아요.`,
        S.dir?pipes(1,50,40):pipes(0,80,10),[["필요 면적",num1(area(120,t))+"㎡",1]]];
    },"관을 여러 번 꺾어 물을 돌리면 일부는 나란히 흘러요. 이때는 실제 흐름에 맞게 평균 차를 고쳐 써요."),
    step("나란히","두 출구가 가까워지면","두 물이 같은 쪽에서 출발해요. 뜨거운 물이 60℃로 나올 때 찬물 출구를 60℃ 가까이 올려 보세요.",S=>{
      const b=60-S.exit,t=lm(80,b);
      return [slide(S,"exit","찬물 출구",30,59,1,"℃"),`출구 차는 ${b}℃예요. 120kW를 옮기려면 벽이 <b>${num1(area(120,t))}㎡</b> 필요해요.`,pipes(0,80,b),pair(80,b)];
    },"찬물 양을 바꿔 같은 열을 받아요. 나란히 흐를 때 두 출구 온도를 같게 하려면 모형에서 필요한 면적이 끝없이 커져요."),
    step("관에 낀 때","때가 한 겹 더 막아요","주전자 바닥의 물때처럼 관에도 때가 껴요. 평균 차를 40℃로 유지할 때 벽 6㎡가 옮기는 열을 살펴봐요.",S=>{
      const k=[.5,.4,.25][S.foul],q=k*6*40;
      return [choose(S,"foul","관 안쪽","깨끗함","얇은 때","두꺼운 때"),`벽 성능이 ${k}라서 ${k} × 6 × 40 = <b>${q}kW</b>예요.`,
        chain([hx(-130,{dirt:S.foul*3}),bar("duty",150,"sun",q)],["관 안쪽",q+"kW"],[]),[["깨끗할 때보다 감소",120-q+"kW",1]]];
    },"벽 성능은 1㎡당 1℃ 차로 옮기는 kW예요. 때가 낀 뒤의 성능은 예시로 정했어요."),
    step("관 고르기","목표를 채울 최소 관 수는?","깨끗한 관 하나의 겉넓이는 0.8㎡예요. 처음처럼 마주 흐를 때 120kW를 옮길 수 있는 가장 적은 관 수를 찾아보세요.",S=>{
      const q=.8*.5*counter*S.tubes,min=Math.ceil(area(120)/.8);
      return [slide(S,"tubes","관 수",3,10,1,"개"),`${num1(.8*S.tubes)}㎡로 ${num1(q)}kW까지 옮겨요. <b>${S.tubes<min?"더 필요해요.":S.tubes===min?"딱 필요한 수예요.":"한 개 줄여도 돼요."}</b>`,
        chain([hx(-130,{n:S.tubes,h:140}),bar("duty",160,q<120?"steel":"green",q)],["관 "+S.tubes+"개",num1(q)+"kW"],[]),[["목표","120kW"],["관 수",S.tubes+"개",1]]];
    },"관을 늘려도 평균 차와 벽 성능이 같다고 본 계산이에요. 실제로는 관마다 물이 얼마나 흐르는지도 살펴요.")
  ]);
  const sat=i=>water.sat[i][1],pressure=(S,k)=>choose(S,k,"절대압",...water.sat.map(([p])=>p+"bar"));
  const boiler=(v,o={})=>tank("boiler",-185,"sun",v,o);
  const meter=(text,good=true)=>part("monitor","meter",175,0,{text,fs:17,c:good?LED.ok:LED.bad});
  const steam=lesson("steam","증기로 열 나르기","물을 데울 때와 증기로 바꿀 때 드는 열을 견줘요.","포화 증기 잠열 응축수 보일러",{start:20,kg:2,cond:50,press:1,drain:0,source:0,select:0},[
    step("끓기까지","물의 출발 온도를 바꿔요","주전자가 끓기 전까지는 물의 온도가 올라요. 물 1kg을 1℃ 데우는 열인 <b>비열</b>은 약 4.18kJ/(kg·℃)예요. 보통 기압에서 끓여 봐요.",S=>{
      const q=water.cp*(100-S.start);
      return [slide(S,"start","물 1kg의 처음 온도",10,90,10,"℃"),`100℃까지 ${100-S.start}℃ 올려요. 4.18 × ${100-S.start} = <b>${num1(q)}kJ</b>이에요.`,
        chain([tank("feed",-165,"teal",.7),tank("boiler",165,"sun",.7)],[S.start+"℃","100℃"]),[["데우는 열",num1(q)+"kJ",1]]];
    },"물의 비열은 온도에 따라 조금 달라져요. 여기서는 주전자 자체를 데우는 열과 밖으로 새는 열을 빼고 계산해요."),
    step("증발열","끓고 나서도 열이 들어요","보통 기압에서 끓는 물이 같은 온도의 증기로 바뀔 때 드는 열을 <b>증발열</b>이라고 해요. 1kg에 약 2,257kJ이나 들어요.",S=>{
      const q=S.kg*water.boil;
      return [slide(S,"kg","증기로 바꿀 물",1,5,1,"kg"),`${S.kg} × 2,257 = <b>${num(q)}kJ</b>이에요. 물과 증기가 함께 있는 동안 온도는 약 100℃예요.`,
        chain([boiler(S.kg/5),bar("latent",140,"sun",q/60)],["끓는 물",num(q)+"kJ"],[]),[["증발열",num(q)+"kJ",1]]];
    },"온도계 눈금이 멈춰도 물 분자들이 서로 떨어져 기체가 되려면 에너지가 필요해요."),
    step("물로 돌아와","증기가 열을 건네요","차가운 뚜껑에 물방울이 맺히듯 증기가 물이 되는 일을 <b>응축</b>이라고 해요. 100℃ 증기 1kg 중 얼마를 물로 바꿀까요?",S=>{
      const f=S.cond/100,q=f*water.boil;
      const a=tank("vapor",-240,"steel",0),b=hx(),c=tank("return",240,"teal",f);
      return [slide(S,"cond","응축한 비율",0,100,10,"%"),`물 ${f}kg이 생기며 <b>${num1(q)}kJ</b>을 내놔요. 생긴 물도 아직 100℃예요.`,
        chain([a,b,c],["증기 1kg",num1(q)+"kJ","물 "+f+"kg"],f?[link(a,b,{flow:go2()}),link(b,c,{flow:go2(2,"acc")})]:[]),
        [["남은 증기",num1(1-f)+"kg"],["건넨 열",num1(q)+"kJ",1]]];
    },"처음과 같은 압력에서 응축하면 증발할 때 들어간 만큼 열이 나와요. 뜨거운 물이 더 식으면 그만큼 열이 더 나와요."),
    step("압력과 온도","누르는 힘이 커지면","압력솥처럼 물 위를 더 세게 누르면 더 높은 온도에서 끓어요. 물과 증기가 함께 있을 때의 <b>포화 온도</b>를 읽어 봐요.",S=>{
      const t=sat(S.press);
      return [pressure(S,"press"),`이 압력에서 물은 약 <b>${t}℃</b>에 끓어요. 같은 압력의 포화 증기도 이 온도에서 물이 돼요.`,
        chain([boiler(.6),meter(t+"℃")],["끓는 물","포화 온도"],[]),[["절대압",water.sat[S.press][0]+"bar"],["온도",t+"℃",1]]];
    },"절대압은 진공을 0으로 잡아요. 펌프와 압력의 관계는 flow 앱에서 살펴봐요."),
    step("배관의 물","관 바닥의 물을 어디로 보낼까요?","배관도 주변에 열을 내줘요. 그때 생긴 물이 <b>응축수</b>예요. 한 시간에 10kg씩 생길 때 물만 골라 빼는 장치의 역할을 봐요.",S=>{
      const a=boiler(.5),b=hx(),c=tank("return",225,"teal",S.drain);
      a.x-=45;
      return [choose(S,"drain","한 시간 동안","물이 고임","물만 회수"),S.drain?"응축수 10kg을 모아 따뜻한 급수로 다시 써요.":"처음 빈 관에 물 10kg이 남아 증기가 지날 자리가 줄어요.",
        chain([a,b,c],["증기","고인 물 "+(S.drain?0:10)+"kg","회수통"],[link(a,b,{flow:go2()}),link(b,c,{flow:S.drain?go2(2,"acc"):null})]),[["회수량",10*S.drain+"kg",1]]];
    },"이 장치를 스팀 트랩이라고 해요. 고인 물이 증기에 밀려 배관을 세게 때릴 수 있어 물이 잘 빠지는지 점검해요.",EX),
    step("증기의 출처","물을 끓일 열을 찾아요","보일러는 물에 열을 줘 증기를 만들어요. 뜨거운 배기가스가 있다면 그 열로도 물을 끓일 수 있어요.",S=>{
      const q=S.source*60;
      return [choose(S,"source","필요한 100kW를 얻는 방법","연료만","배기열도 사용"),`배기열 ${q}kW를 쓰면 연료로 물에 줄 열은 <b>${100-q}kW</b>예요.`,
        chain([tank("source",-210,S.source?"green":"sun",1-q/100),hx(10),tank("vapor",240,"steel",0)],[S.source?"연료와 배기열":"연료","보일러","증기"]),[["배기열",q+"kW"],["연료로 공급",100-q+"kW",1]]];
    },"증기로 터빈을 돌려 전기를 만드는 과정은 power 앱에서 이어져요."),
    step("압력 고르기","목표보다 조금 더 뜨겁게","제품을 110℃까지 데워요. 끝에서도 증기가 10℃ 이상 더 뜨거워야 한다면 보기 중 가장 낮은 압력은 얼마일까요?",S=>{
      const t=sat(S.select),d=t-110;
      return [pressure(S,"select"),`증기는 약 ${t}℃예요. <b>${d<10?"목표까지 데울 수 없어요.":S.select===1?"필요한 차를 딱 채워요.":"한 단계 낮춰도 충분해요."}</b>`,
        chain([boiler(.5),hx(20,{w:146}),tank("product",235,d<10?"steel":"green")],[t+"℃","열교환기","목표 110℃"]),[["증기 온도 − 목표",d+"℃",1]]];
    },"이 문제는 온도 차만 따져요. 실제 설계에서는 관을 지나며 떨어지는 압력과 장치가 견디는 범위도 확인해요.")
  ]);

  const hot=[90,60],cold=[70,40];
  const network=lesson("heatnet","버려지는 열을 모아 쓰기","열을 줄 곳과 받을 곳을 짝지어 연료를 아껴요.","열 회수 핀치 최소 온도차 열교환망",{side:0,match:1,supply:80,reuse:60,used:70,padGap:10,saved:80},[
    step("두 목록","열을 줄 곳과 받을 곳","남는 책과 필요한 책을 나누듯 공정의 흐름을 두 줄로 적어요. 식힐 줄은 열을 주고 데울 줄은 열을 받아요.",S=>{
      const v=S.side?[60,40]:[80,50],m=S.side?"teal":"sun";
      return [choose(S,"side","열 목록","식힐 줄","데울 줄"),`두 줄을 더하면 ${v.join(" + ")} = <b>${v[0]+v[1]}kW</b>예요. 온도도 따로 적어 둬요.`,
        chain(v.map((q,i)=>tank("list"+i,320*i-160,m,q/100)),v.map((q,i)=>(S.side?cold:hot)[i]+"℃ · "+q+"kW"),[]),[["합계",v[0]+v[1]+"kW",1]]];
    },"여기서는 열을 주고받는 동안 온도가 거의 일정한 줄을 써요. 예를 들면 증기가 물로 변하는 구간이에요."),
    step("짝짓기","낮은 온도의 열도 쓸 곳이 있어요","90℃와 60℃ 줄을 각각 한 곳에 연결해요. 주는 쪽이 받는 쪽보다 10℃ 이상 뜨거워야 해요. 두 쌍을 다 살려 보세요.",S=>{
      const B=[],L=[],W=[];let q=0;
      hot.forEach((t,i)=>{
        const j=S.match?1-i:i,ok=t-cold[j]>=10,v=ok?Math.min([80,50][i],[60,40][j]):0;
        const a=tank("give"+i,-185,"sun",.8),b=tank("take"+j,185,ok?"teal":"off",v/60);
        a.y+=i*230-115;b.y+=i*230-115;
        B.push(a,b);L.push((i?under:above)(a,t+"℃"),(i?under:above)(b,cold[j]+"℃"));
        W.push(link(a,b,ok?{flow:go2()}:{tone:"bad"}));q+=v;
      });
      return [choose(S,"match","90℃ 줄이 데울 곳","70℃ 줄","40℃ 줄"),S.match?"60℃ 줄은 70℃ 줄에 열을 줄 수 없어요. 한 쌍만 40kW를 옮겨요.":"90℃ 줄이 60kW, 60℃ 줄이 40kW를 건네요.",{B,L,W},[["회수",q+"kW",1]]];
    },"높은 온도가 필요한 곳부터 짝을 찾으면 낮은 온도의 열도 버리지 않고 쓸 기회가 생겨요."),
    step("회수 한도","작은 쪽이 한계를 정해요","이번에는 온도 차가 충분한 한 쌍이에요. 받을 곳은 100kW가 필요해요. 줄 수 있는 열을 바꾸면 얼마나 돌려쓸 수 있을까요?",S=>{
      const q=Math.min(100,S.supply);
      return [slide(S,"supply","줄 수 있는 열",40,160,10,"kW"),`두 값 중 작은 <b>${q}kW</b>까지 써요. ${S.supply>100?"받을 곳이 더 필요해요.":S.supply===100?"양이 꼭 맞아요.":"주는 열을 다 써도 모자라요."}`,
        chain([bar("give",-165,"sun",S.supply),bar("take",165,"teal",100)],[S.supply+"kW","필요 100kW"]),[["최대 회수",q+"kW",1]]];
    },"여러 줄이 얽히면 합계만으로 한도를 정하기 어려워요. 온도가 맞지 않아 건네지 못하는 열이 있기 때문이에요."),
    step("모자란 열","먼저 데우고 나머지를 채워요","데우는 데 100kW가 필요해요. 회수한 열로 먼저 데우고 부족한 몫만 증기로 채워 보세요.",S=>{
      const q=100-S.reuse;
      return [slide(S,"reuse","회수한 열",0,100,10,"kW"),`100 − ${S.reuse} = <b>${q}kW</b>를 밖에서 더 받아요.`,
        chain([bar("reuse",-205,"green",S.reuse),bar("extra",0,"sun",q),tank("take",210,"teal",1)],["회수 "+S.reuse,"증기 "+q,"합계 100kW"],[]),[["외부 가열",q+"kW",1]]];
    },"마지막에 더 높은 온도가 필요하면 낮은 온도의 회수열을 앞쪽에서 쓰고 뜨거운 증기를 뒤에 써요."),
    step("남는 열","식히는 일도 줄었어요","식힐 줄에서 130kW를 빼야 해요. 이 중 일부를 다른 공정이 가져가면 냉각수가 맡을 몫은 얼마일까요?",S=>{
      const q=130-S.used;
      return [slide(S,"used","다른 공정에 전달",0,100,10,"kW"),`130 − ${S.used} = <b>${q}kW</b>만 냉각수로 빼요. 가열과 냉각을 함께 아꼈어요.`,
        chain([tank("give",-230,"sun",1),hx(),tank("cool",230,"teal",q/130)],["130kW","회수 "+S.used,"냉각 "+q+"kW"],[]),[["남은 열",q+"kW",1]]];
    },"받을 곳이 멈춰도 식힐 수 있어야 해요. 공정마다 쉬는 시간이 다른지도 살펴봐요."),
    step("좁은 온도 차","열이 건너기 힘든 자리를 찾아요","두 줄이 가장 가까워지는 곳을 <b>핀치</b>라고 해요. 이 근처에서 차가 거의 일정한 구간만 떼어 40kW를 옮겨 봐요.",S=>{
      const a=area(40,S.padGap);
      return [slide(S,"padGap","구간의 온도 차",2,20,2,"℃"),`벽 성능이 0.5면 40 ÷ (0.5 × ${S.padGap}) = <b>${num1(a)}㎡</b>가 필요해요.`,
        chain([hx(-120,{w:100+4*a}),bar("gap",165,"sun",S.padGap*8)],["벽 "+num1(a)+"㎡",S.padGap+"℃ 차"],[]),[["면적",num1(a)+"㎡",1]]];
    },"작은 차까지 허용하면 더 많은 열을 쓸 기회가 생겨요. 대신 넓은 벽을 설치하는 비용도 견줘야 해요."),
    step("연료 절약","아낀 열을 연료로 바꿔요","보일러에 넣은 에너지의 80%가 물에 전해져요. 회수한 열로 하루 10시간 보일러 일을 덜면 연료를 얼마나 아낄까요?",S=>{
      const q=S.saved*10;
      return [slide(S,"saved","대신 공급한 열",20,100,10,"kW"),`하루 ${q}kWh를 대신해요. 연료 에너지는 ${q} ÷ 0.8 = <b>${num(q/.8)}kWh</b> 줄어요.`,
        chain([bar("use",-150,"green",q/8),bar("fuel",150,"sun",q/6.4)],["회수열","아낀 연료"],[]),[["하루 연료 절약",num(q/.8)+"kWh",1]]];
    },"1kWh는 1kW로 한 시간 동안 전달한 에너지예요. 실제 절약액을 구할 때는 열을 옮기는 데 더 쓴 전기도 빼요.")
  ]);
  const tower=(x,n=20)=>part("chemplant3Tower","tower",x,0,{n});
  const air=(b,count)=>{
    const x=b.x+b.w/2,y=b.y+b.d/2;
    return seq(count,i=>({p:[[x-100,y+20*i,34],[x,y+20*i,34],[x,y+20*i,260]],tone:"acc",over:1,arrow:1,flow:go2(2,"acc")}));
  };
  const cooling=lesson("coolingtower","물이 증발하며 식어요","물방울을 따라가며 열과 물의 행방을 찾아요.","냉각탑 증발 냉각 습도 습구 온도 보충수 백연",{wet:1,spray:1,rh:50,heat:4860,waste:2,season:1,fog:1},[
    step("젖은 피부","물이 날아갈 때 왜 시원할까요?","젖은 손에 바람을 불면 서늘해요. 물이 수증기로 변하며 주변에서 열을 가져가는 <b>증발 냉각</b>이에요.",S=>{
      const q=S.wet*water.evap30;
      return [choose(S,"wet","30℃ 물의 증발량","0kg","1kg","2kg"),`증발로 가져간 열은 ${S.wet} × 2,430 = <b>${num(q)}kJ</b>이에요.`,
        chain([tank("basin",-140,"teal",1-S.wet/4),bar("heat",140,"sun",q/30)],["남은 물",num(q)+"kJ"],[]),[["증발",S.wet+"kg"],["가져간 열",num(q)+"kJ",1]]];
    },"30℃에서도 물 표면에서 분자가 빠져나가요. 이 온도에서 물 1kg의 증발열은 약 2,430kJ이에요."),
    step("탑 안쪽","물은 내려오고 공기는 올라가요","샤워기처럼 물을 잘게 뿌리면 공기와 닿는 면이 넓어져요. <b>냉각탑</b>에서는 아래로 흐르는 물과 올라가는 공기가 만나요.",S=>{
      const b=tower(0,S.spray?42:4);
      return [choose(S,"spray","같은 양의 물","굵은 줄기","잘게 뿌림"),S.spray?"작은 방울의 겉넓이를 더하면 공기가 만나는 면이 커져요.":"물줄기 안쪽의 물은 공기와 직접 만나기 어려워요.",
        {B:[b],W:air(b,2),L:[under(b,"식은 물"),{id:"out",x:0,y:0,z:265,dy:-20,text:"젖은 공기"}]},[["접촉 면적",S.spray?"넓어요":"좁아요",1]]];
    },"탑 속 채움재를 따라 물이 얇게 퍼져요. 냉난방 설비에서 열을 밖으로 내보내는 과정은 hvac 앱에서 이어져요.",EX),
    step("습도","마른 날 빨래가 잘 말라요","공기와 물을 30℃로 맞추고 바람도 같게 해요. 공기가 같은 온도에서 포화될 때까지 남은 여유를 눈금으로 봐요.",S=>{
      const v=100-S.rh;
      return [slide(S,"rh","상대 습도",10,100,10,"%"),`100 − ${S.rh} = <b>${v}눈금</b>이 남아요. ${v?"여유가 클수록 증발해 식기 쉬워요.":"포화돼 증발과 응축이 균형을 이뤄요."}`,
        chain([tower(-140,25),bar("room",155,"teal",v*2)],["냉각탑","여유 "+v],[]),[["습도",S.rh+"%"],["남은 여유",v+"눈금",1]]];
    },"이 눈금은 증발 속도나 떨어지는 온도가 아니에요. 물이 공기보다 더 뜨거우면 포화된 공기와 만나도 증발할 수 있어요."),
    step("줄어든 물","열량에서 증발량을 거꾸로 구해요","한 시간 동안 증발만으로 가져간 열을 알아냈어요. 물이 약 30℃라면 몇 kg이 수증기로 빠져나갔을까요?",S=>{
      const v=S.heat/water.evap30;
      return [slide(S,"heat","증발로 빠진 열",2430,14580,1215,"kJ"),`${num(S.heat)} ÷ 2,430 = <b>${v}kg</b>이 날아갔어요.`,
        chain([tower(-150,14+v*4),bar("evap",150,"acc",v*30)],["냉각탑","증발 "+v+"kg"],[]),[["한 시간 증발량",v+"kg",1]]];
    },"공기 자체도 데워지며 열을 가져가요. 전체 냉각량을 증발열로 나누면 실제 증발량과 다를 수 있어요."),
    step("보충수","증발한 만큼만 채우면 될까요?","물이 날아가도 녹아 있던 소금은 남아요. 너무 진해지지 않게 일부를 빼요. 한 시간에 6kg이 증발할 때 <b>보충수</b>를 구해요.",S=>{
      const q=6+S.waste;
      return [slide(S,"waste","한 시간에 빼는 물",0,6,1,"kg"),`수위를 지키려면 6 + ${S.waste} = <b>${q}kg</b>을 넣어요. ${S.waste?"빼는 물에 소금도 함께 나가요.":"소금이 계속 쌓일 수 있어요."}`,
        chain([tank("fresh",-240,"teal",q/12),tower(0),tank("waste",240,"steel",S.waste/6)],["보충 "+q+"kg","증발 6kg","배출 "+S.waste+"kg"],[]),[["보충수",q+"kg",1]]];
    },"바람에 실려 나가는 물방울과 새는 물은 뺐어요. 이런 손실이 있으면 그만큼 더 채워요."),
    step("계절 바꾸기","젖은 온도계가 알려 주는 한계","온도계 끝을 젖은 천으로 감싸고 바람을 쐬어 잰 값이 <b>습구 온도</b>예요. 보통 냉각탑은 물을 이 온도 가까이 식혀요.",S=>{
      const t=S.season?26:6;
      return [choose(S,"season","날씨 예시","겨울","여름"),`습구 온도보다 5℃ 높게 나온다면 식은 물은 ${t} + 5 = <b>${t+5}℃</b>예요.`,
        chain([tower(-140),meter((t+5)+"℃")],["습구 "+t+"℃","식은 물"],[]),[["습구",t+"℃"],["출구",t+5+"℃",1]]];
    },"여름에 습구 온도가 높아지면 같은 탑으로도 원하는 만큼 식히기 어려워요. 겨울에는 물이 얼지 않도록 살펴요.",EX),
    step("흰 구름","입김처럼 보이는 건 뭘까요?","탑을 나온 따뜻하고 습한 공기가 찬 공기와 섞여요. 이때 수증기가 작은 물방울로 바뀌면 빛을 흩뜨려 하얗게 보여요.",S=>{
      const b=tower(0),B=[b];
      if(S.fog) for(let i=0;i<9;i++) B.push({id:"mist"+i,...CYL,x:i*13-50,y:12*(i%3)-26,z:216+10*i,w:52,d:52,h:18,tone:"ghost"});
      return [choose(S,"fog","탑 위의 물","수증기만","물방울도 생김"),S.fog?"작은 물방울이 모여 흰 안개처럼 보여요.":"기체인 수증기 자체는 눈에 보이지 않아요.",
        {B,L:[under(b,"냉각탑")],W:air(b,1),V:[[110,0,340]]},[["흰 안개",S.fog?"보여요":"안 보여요",1]]];
    },"흰 구름의 크기만으로 오염 정도를 알 수 없어요. 공기 중에 어떤 물질이 있는지는 따로 측정해요.",EX)
  ]);

  const ledger=(a,b,c,names=["공급","제품","손실"])=>chain(
    [bar("input",-205,"sun",a*1.5),bar("product",0,"teal",b*1.5),bar("loss",205,"steel",c*1.5)],
    names.map((t,i)=>t+" "+[a,b,c][i]),[]);
  const bill=(q,price)=>q/.8*price;
  const balance=lesson("energybalance","열 장부 맞추기","한 번의 작업에 들어간 에너지를 끝까지 따라가요.","열 수지 에너지 보존 비열 반응열 단열 연료비",{loss:20,mass:5,rx:20,guess:10,wrap:1,price:100,fix:0},[
    step("열 장부","들어온 열은 어디로 갔나요?","용돈 기입장처럼 들어오고 나간 에너지를 적어요. 장치에 남는 양이 변하지 않을 때 <b>에너지 수지</b>는 양쪽 합이 같아요.",S=>{
      const v=100-S.loss;
      return [slide(S,"loss","공급 100kJ 중 주변으로",0,40,5,"kJ"),`제품이 가져간 ${v}kJ에 손실 ${S.loss}kJ을 더하면 <b>100kJ</b>이 돼요.`,
        ledger(100,v,S.loss),[["공급","100kJ"],["제품과 손실",v+S.loss+"kJ",1]]];
    },"처음 장치를 데울 때는 벽에도 에너지가 쌓여요. 여기서는 일이나 움직임으로 오가는 에너지도 무시해요."),
    step("데우는 열","마지막 온도에서 처음을 빼요","물 1kg을 1℃ 데우는 데 약 4.18kJ이 들어요. 물을 20℃에서 50℃까지 데울 때는 <b>질량 × 온도 변화 × 비열</b>을 써요.",S=>{
      const q=S.mass*30*water.cp;
      return [slide(S,"mass","물의 질량",1,10,1,"kg"),`온도는 30℃ 올라요. ${S.mass} × 30 × 4.18 = <b>${num1(q)}kJ</b>이에요.`,
        chain([tank("water",-165,"teal",S.mass/10),bar("need",160,"sun",q/7)],[S.mass+"kg",num1(q)+"kJ"],[]),[["필요한 열",num1(q)+"kJ",1]]];
    },"물이 끓어서 증기로 바뀌는 동안에는 온도가 그대로여도 열이 들어요. 그 몫은 증발열로 따로 더해요."),
    step("반응열","통 안에서도 열이 나요","손난로처럼 반응하면서 열을 내는 물질도 있어요. 데우는 데 80kJ이 필요할 때 <b>반응열</b>을 공급 쪽에 더해요.",S=>{
      const v=80-S.rx;
      return [slide(S,"rx","반응에서 나온 열",0,120,10,"kJ"),v>=0?`반응열 ${S.rx}kJ과 외부에서 준 ${v}kJ을 합하면 80kJ이에요.`:`반응열만으로도 넘쳐요. 목표를 맞추려면 <b>${-v}kJ</b>을 빼야 해요.`,
        ledger(S.rx,80,Math.abs(v),["반응","필요",v>=0?"보충":"냉각"]),[[v>=0?"더할 열":"뺄 열",Math.abs(v)+"kJ",1]]];
    },"반응으로 줄어든 화학 에너지를 열로 따로 적었어요. 반응 전후 물질의 에너지에 이미 이 몫을 넣었다면 또 더하지 않아요."),
    step("빈칸 찾기","장부에서 빠진 열을 찾아요","120kJ을 넣었어요. 제품이 75kJ, 배출수가 20kJ을 가져갔어요. 쌓인 열이 없다면 벽으로 얼마가 빠져나갔을까요?",S=>{
      const out=95+S.guess;
      return [slide(S,"guess","벽으로 나간 열 추정",0,50,5,"kJ"),`75 + 20 + ${S.guess} = ${out}kJ이에요. <b>${out===120?"장부가 맞아요.":out<120?"아직 합이 작아요.":"넣은 열보다 커요."}</b>`,
        ledger(120,95,S.guess,["입력","확인","추정"]),[["입력 − 출력",120-out+"kJ",1]]];
    },"실제 장부에 차이가 나면 측정 시간과 단위부터 맞춰 봐요. 센서 오차도 손실처럼 보일 수 있어요."),
    step("단열","통에 외투를 입혀요","보온병처럼 벽으로 열이 빠져나가는 길을 막는 일이 <b>단열</b>이에요. 제품에 80kJ을 줄 때 필요한 공급량을 견줘요.",S=>{
      const v=[20,10,5][S.wrap];
      return [choose(S,"wrap","통을 감싼 상태","맨벽","한 겹","두 겹"),`제품 80kJ과 손실 ${v}kJ을 합쳐 <b>${80+v}kJ</b>을 넣어요. 맨벽보다 ${20-v}kJ 아껴요.`,
        chain([tank("water",-150,["sun","steel","white"][S.wrap],.8,{w:98+S.wrap*12,d:98+S.wrap*12}),bar("loss",150,"sun",v*8)],["제품 80kJ","손실 "+v+"kJ"],[]),[["공급",80+v+"kJ",1]]];
    },"겹마다 손실이 반으로 준다는 값은 예시예요. 단열재가 젖거나 틈이 벌어지면 기대만큼 열을 잡지 못해요.",EX),
    step("연료 값","연료로 산 에너지를 따져요","하루에 공정으로 80kWh를 보내요. 보일러 효율은 80%예요. 연료 에너지 1kWh당 가격을 바꿔 하루 비용을 구해요.",S=>{
      const cost=bill(80,S.price);
      return [slide(S,"price","연료 1kWh 가격",50,200,10,"원"),`연료는 80 ÷ 0.8 = 100kWh예요. 100 × ${S.price} = <b>${num(cost)}원</b>이에요.`,
        chain([boiler(1),meter(num(cost)+"원")],["연료 100kWh","하루 비용"],[]),[["하루 연료비",num(cost)+"원",1]]];
    },"연료를 부피로 산다면 단위 부피당 얻는 에너지로 환산해요. 여기서는 기본요금 없이 사용량만 계산해요."),
    step("절약 순서","같은 절약을 두 번 세지 않아요","하루 필요한 열은 100kWh예요. 단열로 손실 20kWh를 먼저 막고, 남은 열의 25%를 회수열로 채워요. 효율은 80%, 연료는 1kWh에 100원이에요.",S=>{
      const q=[100,80,60][S.fix],cost=bill(q,100);
      return [choose(S,"fix","개선 순서","처음","단열","단열 후 회수"),`보일러가 줄 열은 ${q}kWh예요. ${S.fix===2?"회수량은 80의 25%인 20kWh예요.":"다음 단계와 비용을 견줘요."}`,
        chain([bar("before",-165,"steel",175),bar("after",165,"green",cost*.014)],["처음 12,500원",num(cost)+"원"],[]),[["하루 비용",num(cost)+"원"],["절약",num(12500-cost)+"원",1]]];
    },"먼저 사용량을 재고 낭비를 줄인 뒤 남은 수요에 맞춰 설비를 골라요. 실제 순서는 설치비와 멈춰야 하는 시간도 따져 정해요.")
  ]);
  return [lmtd,steam,network,cooling,balance];
})();
