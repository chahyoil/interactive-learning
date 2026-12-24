"use strict";

const [CONF,SIZE_,BIAS,BOOT,REGRESS]=(()=>{
  const f=v=>v.toFixed(1), pc=v=>f(v)+"%", margin=n=>98/Math.sqrt(n);
  const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(v=>(v-m)**2)));};
  const draw=(r,n,p)=>100*mean(seq(n,()=>+(r()<p)));
  const choose=(S,label,key,opts)=>picks(label,key,opts,S[key]);
  const slide=(S,label,key,min,max,step,unit)=>range(label,key,S[key],min,max,step,num(S[key])+unit,min+unit,num(max)+unit);
  const panel=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  const step=(n,h,b,r,run)=>({n,h,b:"<p>"+b+"</p>",r,k:"직접 해보기",
    c:S=>run(S).c,hud:S=>run(S).hud,scene:S=>run(S).scene});
  function lesson(id,title,sub,key,init,acts,steps){
    return {id,title,sub,key,legend:EX+" "+SIM,init:()=>({step:0,...init}),enter:()=>{},acts,
      goals:steps.map((v,i)=>[v.n,i]),hud:S=>steps[S.step].hud(S),steps};
  }

  // 등각 받침 위의 눈금판. 화면 좌표로 그려 가로와 세로의 단위를 보존해요.
  const ink="#263955", teal="#087e84", red="#cc403b", gold="#e69b19", grey="#cedae6";
  const stroke=(a,b,c,d,color=grey,width=1)=>`<path class="n" d="M${a} ${b}L${c} ${d}" style="fill:none;stroke:${color};stroke-width:${width};stroke-linecap:round"/>`;
  const dot=(a,b,r,color=teal)=>`<circle class="n" cx="${a}" cy="${b}" r="${r}" style="fill:${color};stroke:none"/>`;
  const txt=(a,b,t,size=15,color=ink)=>`<text x="${a}" y="${b}" text-anchor="middle" style="font:bold ${size}px ${FONT.replaceAll('"',"'")};fill:${color};stroke:none">${t}</text>`;
  SIZE.stats3Plot=[300,300,325];
  ART.stats3Plot=(w,d,h,o)=>cube(w/2-58,d/2-58,0,116,116,12,MAT.steel)+cube(w/2-17,d/2-17,12,34,34,55,MAT.navy)+
    `<g transform="translate(${(w-d)*C/2} ${(w+d)/4-330})"><rect x="-251" width="502" height="300" rx="19" style="fill:${ink}"/><rect x="-242" y="9" width="484" height="280" rx="13" style="fill:#f9fcff"/>${txt(0,35,o.caption,18)}${o.plot}</g>`;
  const screen=(caption,plot)=>({B:[part("stats3Plot","plot",0,0,{caption,plot})],V:[[-155,155,338],[155,-155,338]]});
  const ticks=(values,X,unit="")=>values.map(v=>stroke(X(v),50,X(v),245)+txt(X(v),269,v+unit)).join("");
  const columns=(vals,labels,scale,unit,art="crowd")=>{
    const src=part(art,"src",-230,0), B=[src],L=[];
    vals.forEach((v,i)=>{
      const b=part("bar","v"+i,-50+i*165,0,{h:Math.max(2,v*scale),m:["acc","sun","teal"][i],grow:1});
      B.push(b);L.push(under(b,labels[i]),above(b,f(v)+unit));
    });
    return {B,L,V:[[-50,0,200]]};
  };

  {
    const batch=memo((round,n)=>{const r=rng(71+round);return seq(100,()=>draw(r,n,.5));});
    const sim=S=>batch(S.round,S.count), far=v=>Math.abs(v-50)>=15;
    more(KEEP["sample"],{init:{round:0,count:20},acts:{again:S=>{S.round++;}},
      goals:[["뽑는 기회를 같게 주기",0],["크게 빗나간 횟수 세기",1]],steps:[
      step("같은 기회","누구든 뽑힐 수 있어요","찬반이 반반인 큰 마을이에요. 찬성은 1점, 반대는 0점으로 놓으면 <b>표본 평균</b>이 찬성 비율이에요.",
        "명단에서 매번 같은 기회로 한 명을 뽑고 다시 넣어요. 먼저 뽑힌 사람도 또 나올 수 있어요.",S=>{
          const v=sim(S)[0], n=S.count;
          return {c:panel(act("again","다시 뽑기"),`${n}명 중 찬성 ${Math.round(n*v/100)}명이라 평균은 ${(v/100).toFixed(2)}예요. 다음 표본은 어떨까요?`),
            hud:[["표본",pc(v),1],["전체","50%",0]],scene:columns([50,v],["전체","표본"],2,"%")};
        }),
      step("뜻밖의 표본","공평하게 뽑아도 빗나가요","같은 마을에서 100번 조사해요. 기둥 하나가 조사 한 번이에요. 50%와 <b>15%p 이상</b> 차이 나면 빨간색이에요.",
        "기둥 높이는 찬성 비율이에요. 한 번의 결과만으로 뽑는 과정이 공평했는지 판단하기는 어려워요.",S=>{
          const a=sim(S),k=a.filter(far).length;
          return {c:panel(pickN("한 번에","count",[20,50,100],S.count,"명")+GAP+act("again","100번 다시 조사"),`이번에는 ${k}번 크게 빗나갔어요. 표본을 키우면 이런 일이 드물어져요.`),
            hud:[["크게 빗나감",k+" / 100",1],["평균 찬성률",pc(mean(a)),0]],
            scene:{B:a.map((v,i)=>({id:"trial"+i,x:i%10*39-190,y:Math.floor(i/10)*39-190,z:0,w:28,d:28,h:2+v,tone:(far(v)?"bad":"acc")+" thin",grow:1}))}};
        })]});
  }

  const surveys=memo((seed,n)=>{const r=rng(seed);return seq(100,()=>draw(r,n,.5));});
  function intervals(a,e,truth=50){
    const X=v=>(v-truth)*5, gap=192/a.length;
    let g=ticks([-40,-20,0,20,40].map(v=>truth+v),X,"%");
    a.forEach((v,i)=>{
      const y=50+(i+.5)*gap, ok=Math.abs(v-truth)<=e;
      g+=stroke(X(v-e),y,X(v+e),y,ok?teal:red,Math.min(9,gap*.72));
      if(gap>6)g+=dot(X(v),y,Math.min(6,gap*.4),ink);
    });
    return screen("노란 선  "+truth+"%   ·   빨강은 선에 닿지 않아요",g+stroke(0,46,0,246,gold,2));
  }
  const confRows=[
    ["점과 구간","점 양쪽으로 팔을 벌려요","마을에서 100명을 무작위로 뽑았어요. 찬성률 한 점 양옆에 여유를 둔 띠가 <b>신뢰구간</b>이에요. 노란 선은 실제 찬성률 50%예요.","찬반이 반반인 큰 마을에서 독립적으로 뽑아요. 여기서는 95% 오차 한계를 약 98 ÷ √인원(%p)으로 잡아요."],
    ["움직이는 띠","표본을 바꾸면 띠가 옮겨요","같은 마을에서 100명씩 다시 뽑아요. 검은 점은 조사한 찬성률이에요. 노란 선은 그대로인데 띠는 어디로 갈까요?","한 번 뽑은 결과로는 얼마나 빗나갔는지 몰라요. 여기서는 마을의 답을 미리 정해 두어 비교할 수 있어요."],
    ["백 번 쌓기","몇 개가 참값을 덮을까요?","조사 한 번마다 띠를 한 줄씩 쌓아요. 참값을 놓친 띠는 빨갛게 보여요. <b>95%</b>는 오래 반복했을 때 기대하는 비율이에요.","사람 수는 정수라 실제로 덮는 비율은 이 근삿값과 조금 달라요. 100번마다 꼭 95개가 맞지는 않아요."],
    ["전체 폭","양쪽 여유를 더해요","같은 표본에서 신뢰 수준을 올려 보세요. 100명의 표준오차는 여기서 5%p예요. 여기에 배수를 곱하면 한쪽 길이가 나와요.","종 모양 곡선 가운데 80%, 95%, 99%를 남기는 경계는 각각 약 1.282배, 1.96배, 2.576배예요."],
    ["폭 줄이기","신뢰 수준을 유지하려면","95%를 그대로 두고 폭을 줄여 봐요. 인원을 네 배로 늘리면 제곱근은 두 배가 돼요.","표본을 늘리면 우연한 흔들림이 줄어요. 질문이 한쪽 답을 유도하는 문제는 따로 고쳐야 해요."],
    ["해석 고르기","95%는 어디에 붙을까요?","이미 그린 띠와 참값은 둘 다 정해져 있어요. 조사 방법과 이번 결과를 구분해 보세요.","참값을 모를 때도 구간을 만드는 규칙이 얼마나 자주 성공하는지는 따져 볼 수 있어요."],
    ["뉴스 읽기","과반이라고 말해도 될까요?","뉴스에 1,000명 조사, 신뢰 수준 95%, 최대 오차 약 ±3.1%p라고 나왔어요. 이번 노란 선은 과반의 기준이에요.","실제 기사에서는 누구를 언제 어떤 방식으로 뽑았는지도 확인해요. %p는 두 백분율의 차이를 나타내요."]
  ];
  const conf=lesson("conf","범위로 말하기","달라지는 구간과 고정된 참값을 비교해요.","신뢰구간 신뢰 수준 오차 한계 과반",
    {seed:8,batchSeed:8,rows:100,level:1,people:100,answer:0,news:52,band:0},
    {fresh:S=>{if(S.step===2)S.batchSeed++;else S.seed++;},stack:S=>{S.rows=S.rows===100?1:Math.min(100,S.rows+1);return S.rows<100;}},
    confRows.map((row,i)=>step(...row,S=>{
      const n=i===4?S.people:i===6?1000:100, z=i===3?[1.282,1.96,2.576][S.level]:1.96;
      const e=i===0&&!S.band?0:z*50/Math.sqrt(n);
      const a=i===6?[S.news]:surveys(i===2?S.batchSeed:S.seed,n).slice(0,i===2?S.rows:i===1?8:1);
      const v=a.at(-1), hits=a.filter(x=>Math.abs(x-50)<=e).length, span=f(v-e)+"~"+pc(v+e);
      const controls=[choose(S,"표시","band",["점만","95% 구간"]),act("fresh","여덟 번 다시 뽑기"),
        playBtn("stack",S.rows===100?"처음부터 쌓기":"이어서 쌓기",110)+act("fresh","다른 표본",1),
        choose(S,"신뢰 수준","level",["80%","95%","99%"]),pickN("표본 크기","people",[100,400,1600],S.people,"명"),
        choose(S,"95%가 말하는 것","answer",["이번 띠의 확률","방법의 성공률"]),slide(S,"보도된 찬성률","news",48,58,1,"%")][i];
      const t=[e?`양쪽에 9.8%p씩 더해 ${span}로 봐요.`:`이번에는 ${pc(v)}예요. 구간을 켜 보세요.`,
        `맨 아래 조사는 ${span}예요. 여덟 띠 중 ${8-hits}개가 참값을 놓쳤어요.`,
        `${a.length}개 중 ${hits}개가 덮고 ${a.length-hits}개가 놓쳤어요.`,
        `한쪽은 5 × ${z} ≈ ${f(e)}%p예요. 전체 폭은 약 ${f(2*e)}%p예요.`,
        `98 ÷ √${n} ≈ ${f(e)}%p예요. 양쪽을 합한 폭은 약 ${f(2*e)}%p예요.`,
        (S.answer?"맞아요. ":"다시 생각해 봐요. ")+`이번 띠는 참값을 ${hits?"덮었어요":"놓쳤어요"}. 95%는 같은 방법으로 만든 여러 띠에 붙어요.`,
        `${span}예요. ${v-e>50?"아래 끝도 50%를 넘어 과반으로 볼 근거가 있어요.":"50%도 들어가서 과반이라고 장담하기 어려워요."}`][i];
      const scene=intervals(a,e);
      if(i===0&&!e)scene.B[0].caption="검은 점은 표본 · 노란 선은 마을 전체";
      if(i===5)scene.B[0].caption=S.answer?"반복해서 만든 구간 중 약 95%":"이 띠 하나는 이미 정해졌어요";
      return {c:panel(controls,t),scene,hud:i===2?[["덮은 비율",pc(100*hits/a.length),1]]:[["찬성률",pc(v),0],["전체 폭",f(2*e)+"%p",1]]};
    })));
  const need=e=>Math.ceil((98/e)**2);
  const size=lesson("size","몇 명에게 물어야 할까","오차와 비용을 함께 보고 조사 인원을 정해요.","표본 크기 오차 한계 비용 유한 모집단",
    {people:400,pop:10000,goal:3,share:5,plan:1000},{},[
    ["한쪽 여유","조사에 붙는 여유분이에요","자에 작은 눈금이 있듯 조사에도 오차가 있어요. 큰 집단에서 무작위로 뽑을 때 95% <b>최대 오차 한계</b>는 약 98 ÷ √인원(%p)이에요.","찬반이 반반일 때 표준오차가 가장 커요. 1.96 × 50 = 98을 써요. 한쪽으로 아주 몰리면 다른 구간 계산이 필요해요."],
    ["천 명의 힘","약 3%p를 노린다면","1,000명의 제곱근은 약 31.6이에요. 98을 나눠 보면 왜 천 명 안팎을 조사하는지 알 수 있어요.","정확히 3%p 이내를 목표로 한다면 식을 거꾸로 풀어 (98 ÷ 3)²을 올림해요."],
    ["인구와 표본","큰 도시도 천 명이면 될까요?","명단에서 중복 없이 뽑을 때는 인구 중 얼마를 뽑는지도 중요해요. 인구가 아주 크면 이 차이는 작아져요.","인구 N명에서 n명을 뽑으면 원래 오차에 √((N−n) ÷ (N−1))을 곱해요. 전부 조사하면 뽑기 오차는 없어요."],
    ["오차 곡선","같은 백 명을 더해도 달라요","가로는 인원, 세로는 오차 한계예요. 점을 옮겨 곡선이 가파른 곳과 평평한 곳을 찾아보세요.","처음에 백 명을 더할 때와 이미 수천 명일 때를 비교해 보세요. 인원이 많을수록 같은 돈으로 줄일 수 있는 폭이 작아요."],
    ["조사 비용","더 좁은 폭에 얼마가 들까요?","한 명에게 묻는 데 2천 원씩 들어요. 목표 오차를 정하고 필요한 인원과 비용을 확인해요.","여기서는 기본 비용과 거절한 사람에게 다시 연락하는 비용을 뺐어요. 인원은 소수점 아래를 올려요."],
    ["작은 집단","천 명 중 몇 명이 해당할까요?","야간 버스 이용자에게만 만족도를 물어요. 전체에서 1,000명을 뽑아도 실제로 답할 이용자는 훨씬 적을 수 있어요.","해당 집단의 답이 충분히 필요하면 이용자 명단에서 따로 뽑을 수 있어요. 전체 비율을 구할 때는 집단 크기도 반영해요."],
    ["계획 세우기","두 조건을 함께 맞춰 보세요","예산은 220만 원, 한 명당 2천 원이에요. 최대 오차를 3%p 이내로 줄이면서 예산을 지킬 수 있는 인원을 고르세요.","여기서는 뽑은 사람이 다 답한다고 봐요. 실제 계획에는 예상 응답률을 넣어 연락할 인원도 정해요."]
  ].map((row,i)=>step(...row,S=>{
    const n=[S.people,1000,1000,S.people,need(S.goal),10*S.share,S.plan][i];
    const e=margin(n)*(i===2?Math.sqrt((S.pop-n)/(S.pop-1)):1), cost=n*2;
    const control=[slide(S,"조사 인원","people",100,4000,100,"명"),pickN("목표 오차","goal",[2,3,4],S.goal,"%p"),
      pickN("도시 인구","pop",[1000,10000,1000000],S.pop,"명"),slide(S,"조사 인원","people",100,4000,100,"명"),
      pickN("목표 오차","goal",[1,2,3,4],S.goal,"%p"),pickN("이용자 비율","share",[5,10,20],S.share,"%"),
      pickN("조사 인원","plan",[1000,1068,1200],S.plan,"명")][i];
    const t=[`98 ÷ √${n} ≈ ${e.toFixed(2)}예요. 인원을 네 배로 바꿔 보세요.`,
      `천 명이면 약 ±3.10%p예요. ${S.goal}%p 이내에는 최소 ${num(need(S.goal))}명이 필요해요.`,
      `인구의 ${pc(100*n/S.pop)}를 뽑아요. 보정하면 약 ±${e.toFixed(2)}%p예요.`,
      `100명을 더하면 한쪽 오차가 약 ${(e-margin(n+100)).toFixed(3)}%p 줄어요.`,
      `(98 ÷ ${S.goal})²을 올리면 ${num(n)}명, 비용은 ${num(cost)}천 원이에요.`,
      `평균 ${n}명이 해당해요. 실제로 ${n}명이 답한다면 약 ±${f(e)}%p예요.`,
      cost>2200?"오차는 작지만 예산을 넘어요.":e>3?"예산 안에 들지만 오차가 3%p보다 커요.":"두 조건을 만족해요. 최소 인원도 맞혔어요."][i];
    let scene=columns([margin(100),e],["100명","이번 조사"],18,"%p");
    if(i===1)scene=columns([n,need(S.goal)],["기준","필요 인원"],.08,"명");
    if(i===2)scene=columns([margin(n),e],["보정 전","보정 후"],50,"%p");
    if(i===3){
      const X=v=>-180+v*.095,Y=v=>240-v*18;
      let g=ticks([100,1000,2000,3000,4000],X,"명");
      for(let v=0;v<=10;v+=2)g+=stroke(-180,Y(v),205,Y(v))+txt(-207,Y(v)+5,v+"%p",13);
      for(let v=100;v<4000;v+=25)g+=stroke(X(v),Y(margin(v)),X(v+25),Y(margin(v+25)),teal,4);
      scene=screen("인원이 늘 때 오차 한계",g+dot(X(n),Y(e),7,red));
    }
    if(i===4||i===6)scene=columns([220,cost/10],["220만 원", "조사비"],i===4 ? .1 : .75,"만 원","doc");
    if(i===5)scene=columns([margin(1000),e],["전체","이용자"],13,"%p");
    return {scene,c:panel(control,t),hud:[[i===5?"예상 이용자":"표본",num(n)+"명",0],["최대 오차","±"+e.toFixed(2)+"%p",1]]};
  })));

  const bias=lesson("bias","치우친 표본","빠진 사람을 찾아 같은 마을의 결과를 다시 계산해요.","편향 자원자 생존 편향 무응답 층화 추출",
    {vol:1,survive:1,leading:1,reply:50,limit:100,mix:0,check:0},{},[
    ["자원자","말하고 싶은 사람만 모이면","목소리가 큰 쪽만 들리는 것처럼, 스스로 답한 사람만 보면 결과가 한쪽으로 기울어요. 이런 쏠림이 <b>편향</b>이에요. 마을 찬반은 500명씩이에요.","찬성하는 사람은 80%, 반대하는 사람은 20%가 신청했다고 해요. 두 쪽이 똑같이 신청할 때와 비교해요."],
    ["남은 가게","문 닫은 가게도 세었나요?","가게 100곳 중 40곳이 흑자예요. 적자 가게 50곳이 문을 닫았어요. 남은 곳으로만 처음 형편을 짐작하면 <b>생존 편향</b>이 생겨요.","성공한 가게의 공통점을 찾았다면 사라진 가게에도 그 특징이 있었는지 살펴봐요."],
    ["묻는 말","질문 속에 답을 넣었나요?","놀이터를 늘릴지 물어요. ‘아이들을 위해’라는 말을 붙였더니 반대하던 500명 중 80명이 찬성으로 답했다고 가정해요.","말의 효과를 시험하려면 무작위로 두 무리를 나눠 한쪽에만 문구를 붙여요. 다른 조건은 같게 해요."],
    ["빈 응답","뽑힌 사람과 답한 사람","찬반 500명씩에게 연락했어요. 찬성 쪽은 400명이 답했어요. 반대 쪽 응답률을 바꾸면 결과가 어떻게 될까요?","응답률이 낮아도 두 쪽이 같은 비율로 답하면 이 예에서 쏠림은 없어요. 빠진 사람의 의견이 중요해요."],
    ["더 모으기","많이 물어도 남는 차이","찬성률이 50%인 큰 도시예요. 자원자 중에는 80%가 찬성이에요. 전체와 자원자에서 같은 수만큼 무작위로 뽑아요.","사람을 늘리면 각자 뽑은 집단의 비율 근처에 모여요. 잘못 고른 집단과 도시 전체의 차이는 그대로예요."],
    ["나눠 뽑기","동네 비율에 맞춰 보세요","두 동네의 인구 비는 1 대 1, 찬성률은 80%와 20%예요. 동네별로 따로 무작위로 뽑는 방법을 <b>층화 추출</b>이라고 해요.","여기서는 동네별 찬성률로 예상 인원을 구해요. 실제 표본에서는 우연한 차이도 생겨요."],
    ["점검하기","조사표를 보내기 전에","찬반이 반반인 마을이에요. 명단에 누가 빠졌는지, 문구가 답을 유도하는지, 어느 쪽이 덜 답했는지 하나씩 살펴보세요.","한 가지 문제만 넣은 예예요. 실제로는 뽑는 과정부터 응답까지 여러 문제가 함께 생길 수 있어요."]
  ].map((row,i)=>step(...row,S=>{
    const a=[S.vol?400:250,40,S.leading?580:500,400,0,20+15*S.mix,[400,580,400,500][S.check]][i];
    const b=[S.vol?100:250,S.survive?10:60,S.leading?420:500,5*S.reply,1,80-15*S.mix,[100,420,250,500][S.check]][i];
    const v=100*a/(a+b), truth=i===1?40:50;
    const control=[choose(S,"참여","vol",["양쪽 절반씩","자원자만"]),choose(S,"조사 대상","survive",["처음 가게","남은 가게"]),
      choose(S,"놀이터를 늘릴까요?","leading",["그대로","‘아이들을 위해’ 추가"]),slide(S,"반대 쪽 응답률","reply",10,100,10,"%"),
      pickN("각각","limit",[100,1000,10000],S.limit,"명"),choose(S,"첫 동네에서 뽑을 인원","mix",["0명","25명","50명","75명","100명"]),
      choose(S,"남은 문제","check",["자원자만","유도 문구","무응답","해결"] )][i];
    if(i===4){
      const x=draw(rng(73),S.limit,.5),y=draw(rng(94),S.limit,.8);
      return {c:panel(control,`전체에서 뽑으면 ${pc(x)}, 자원자만 뽑으면 ${pc(y)}예요. 기준은 50%예요.`),
        scene:columns([50,x,y],["참값","전체 추첨","자원자"],2,"%"),hud:[["자원자 쪽 오차",f(Math.abs(y-50))+"%p",1]]};
    }
    const advice=["신청자 명단 대신 마을 명단에서 뽑아요.","유도하는 말을 빼고 다시 물어요.","덜 답한 쪽에 다시 연락해요.","이 예에서는 양쪽이 고르게 들어왔어요."];
    const result=`${a+b}${i===1?"곳":"명"} 중 ${a}${i===1?"곳이 흑자예요":"명이 찬성했어요"}. 비율은 ${pc(v)}예요.`;
    const scene=columns([truth,v],[i===1?"처음":"전체",i===5?"예상":"조사 결과"],2,"%",["crowd","drawers","doc","phone","crowd","crowd","mail"][i]);
    if(i===5)scene.B[0]=part("crowd","src",-230,0,{n:20,gray:S.mix*5||-1});
    if(i===6)scene.B[0]=part(["crowd","doc","phone","mail"][S.check],"src",-230,0);
    return {c:panel(control,i===6?advice[S.check]:i===5?`둘째 동네는 ${100-25*S.mix}명이에요. 예상 찬성률은 ${pc(v)}예요.`:result),
      hud:[[i===1?"흑자율":"찬성률",pc(v),1],["전체와 차이",f(Math.abs(v-truth))+"%p",0]],scene};
  })));
  const data=[2,3,4,5,6,7,8,10,18], resample=(r,a)=>a.map(()=>a[Math.floor(r()*a.length)]);
  const stats=[mean,a=>pickP(a,.5),a=>pickP(a,.75)-pickP(a,.25)], names=["평균","중앙값","사분위 범위"];
  const boots=memo((mode,cut,count)=>{
    const r=rng(135),a=cut?data.slice(0,7):data;
    return seq(count,()=>stats[mode](resample(r,a)));
  });
  const boot=lesson("boot","다시 뽑아 보기","기다린 시간 한 묶음으로 통계량의 흔들림을 재요.","부트스트랩 복원 추출 백분위수 중앙값",
    {seed:12,reps:2000,mode:0,cut:0,level:1,run:0},{draw:S=>{S.seed++;},next:S=>{S.run++;}},[
    ["다시 넣기","아홉 장을 모자에 넣어요","손님 아홉 명의 대기 시간은 2, 3, 4, 5, 6, 7, 8, 10, 18분이에요. 한 장씩 뽑고 도로 넣는 <b>복원 추출</b>로 아홉 장을 채워요.","처음 표본을 작은 모집단처럼 쓰는 방법이 부트스트랩이에요. 한 사람이 여러 번 뽑히거나 빠질 수 있어요."],
    ["반복하기","새 표본마다 평균을 남겨요","아홉 장씩 다시 뽑고 평균 하나를 기록해요. 가로는 평균 대기 시간, 막대 높이는 그 근처에 나온 횟수예요.","반복 횟수를 늘려도 원래 만난 손님은 아홉 명이에요. 새로 생긴 것은 다시 뽑은 표본이에요."],
    ["흔들림 재기","어떤 값이 더 흔들릴까요?","같은 2,000묶음에서 평균과 중앙값을 번갈아 구해요. 이 값들의 <b>표준편차</b>로 원래 통계량의 표준오차를 어림해요.","중앙값은 줄 세운 뒤 다섯째 값이에요. 원래 자료에 있던 값만 나와서 빈칸이 생길 수 있어요."],
    ["끝 잘라 내기","가운데 부분으로 구간을 만들어요","다시 구한 평균 2,000개를 줄 세워요. 양끝에서 같은 비율만큼 덜어 낸 경계가 <b>백분위 구간</b>이에요.","95%라면 2.5%, 97.5% 지점의 값을 써요. 작은 표본에서는 실제로 참값을 덮는 비율이 목표와 다를 수 있어요."],
    ["공식 없이","가운데 절반의 폭도 재요","작은 순서로 일곱째에서 셋째를 빼면 여기서 쓰는 <b>사분위 범위</b>예요. 새 표본마다 같은 뺄셈을 해요.","표준오차 공식을 몰라도 값을 구하는 규칙이 있으면 반복할 수 있어요. 통계량에 따라 구간의 정확도는 달라요."],
    ["빠진 손님","없는 기록을 되살릴 수 있나요?","오래 기다린 두 명이 설문을 건너뛰었다고 해 봐요. 남은 일곱 장에서 일곱 번씩 다시 뽑으면 10분이나 18분이 나올까요?","처음 표본이 치우치면 다시 뽑아도 그 문제가 남아요. 서로 영향을 주는 자료도 한 명씩 따로 뽑으면 안 될 수 있어요."],
    ["컴퓨터의 몫","몇 번을 뽑아야 할까요?","아홉 번 뽑아 평균 내는 일을 컴퓨터에 맡겨요. 반복 횟수가 늘면 같은 자료로 어림한 표준오차가 얼마나 안정되는지 비교해요.","반복 횟수와 처음 표본 크기를 구분해요. 계산을 오래 해도 아홉 명만 만난 데서 오는 불확실성은 남아요."]
  ].map((row,i)=>step(...row,S=>{
    if(i===0){
      const a=resample(rng(S.seed),data);
      return {c:panel(act("draw","아홉 장 다시 뽑기"),`앞줄은 ${a.join(", ")}분이에요. 뒤는 원래 기록이에요.`),
        hud:[["서로 다른 기록",new Set(a).size+"개",0],["새 평균",f(mean(a))+"분",1]],
        scene:{B:[...chart(data,{y:-80,unit:7,tone:()=>"navy"}),...chart(a,{y:80,unit:7,id:"copy"})]}};
    }
    const mode=i===2?S.mode:i===4?2:0,cut=i===5?S.cut:0,count=i===1||i===6?S.reps:2000;
    const a=boots(mode,cut,count),p=S.level ? .025 : .1,lo=pickP(a,p),hi=pickP(a,1-p);
    const hist=seq(19,()=>0);a.forEach(v=>hist[Math.round(v)]++);
    const X=v=>-207+23*v, Y=v=>240-175*v/Math.max(...hist);
    let g=ticks([0,3,6,9,12,15,18],X,"분");
    hist.forEach((v,j)=>{if(v)g+=stroke(X(j),240,X(j),Y(v),teal,14);});
    if(i===3)for(const v of [lo,hi])g+=stroke(X(v),48,X(v),246,red,3);
    const repeat=pickN("반복 횟수","reps",[50,500,2000,5000],S.reps,"번");
    const controls=[null,repeat,choose(S,"구할 값","mode",names.slice(0,2)),choose(S,"남길 비율","level",["80%","95%"]),
      act("next","한 묶음 살펴보기"),choose(S,"원래 기록","cut",["아홉 장","긴 두 장 제외"]),repeat][i];
    const sorted=resample(rng(311+S.run),data).sort((x,y)=>x-y);
    const t=[null,`가장 높은 칸은 ${argmax(hist)}분 근처로 ${num(Math.max(...hist))}번 나왔어요.`,
      `${names[mode]}의 표준오차는 약 ${sd(a).toFixed(2)}분이에요. 막대는 1분 단위로 모았어요.`,
      `빨간 두 선 사이가 약 ${f(lo)}~${f(hi)}분이에요. 양쪽에서 각각 ${num(p*count)}개씩 덜어 내는 셈이에요.`,
      `${sorted.join(", ")}분에서 ${sorted[6]} − ${sorted[2]} = ${stats[2](sorted)}분이에요.`,
      `가장 긴 기록은 ${cut?8:18}분이에요. 다시 구한 평균들의 평균은 ${f(mean(a))}분이에요.`,
      `총 ${num(count*9)}장 뽑았어요. 앞 절반과 뒤 절반의 표준편차는 ${sd(a.slice(0,count/2)).toFixed(2)}분과 ${sd(a.slice(count/2)).toFixed(2)}분이에요.`][i];
    if(i===4)g+=stroke(X(stats[2](sorted)),50,X(stats[2](sorted)),246,gold,3);
    if(i===6)g+=txt(0,56,num(count*9)+"장 뽑기",14);
    return {c:panel(controls,t),hud:[["다시 뽑기",num(count)+"번",0],["표준오차",sd(a).toFixed(2)+"분",1]],
      scene:screen(names[mode]+" 분포 · 최고 "+num(Math.max(...hist))+"회",g)};
  })));

  // 실력과 두 번의 운을 독립적으로 조합해 두 점수의 분포를 같게 해요.
  const pairs=luck=>seq(125,i=>{
    const skill=50+6*(Math.floor(i/25)-2);
    return [skill+luck*(Math.floor(i/5)%5-2),skill+luck*(i%5-2)];
  });
  const regress=lesson("regress","평균으로 되돌아와요","두 번 잰 점수를 나란히 놓고 우연의 몫을 살펴봐요.","평균 회귀 기울기 운 실력 산점도",
    {idx:20,line:1,side:1,height:1,luck:6,reward:1},{},[
    ["한 쌍씩","한 사람의 두 점수를 찍어요","지도에서 두 좌표로 자리를 찾듯 가로는 첫 점수, 세로는 다음 점수예요. 이런 그림을 <b>산점도</b>라고 해요. 겹친 점은 크게 표시해요.","실력은 그대로이고 두 번의 운은 서로 독립인 예예요. 점 하나가 여러 사람을 나타낼 수 있어요."],
    ["가운데 선","같은 첫 점수끼리 모아요","첫 점수가 같은 사람들의 다음 점수를 평균 내요. 운과 실력의 폭이 같을 때 그 평균들이 한 직선 위에 놓여요.","회색 대각선은 두 점수가 같은 자리예요. 색 선은 첫 점수로 다음 점수를 예상하는 회귀선이에요."],
    ["양끝 비교","높았던 사람들만 다시 보면","첫 점수가 62점 이상인 무리와 38점 이하인 무리를 골라 봐요. 다음 평균이 전체 평균 50점에 가까워지는 게 <b>평균 회귀</b>예요.","무리의 평균에서 보이는 경향이에요. 한 사람은 다음에 더 높은 점수를 받을 수도 있어요."],
    ["가족의 키","부모와 자녀를 비교해요","가상의 부모와 성인 자녀 키를 각 세대 평균에서 몇 표준편차 떨어졌는지로 나타냈어요. 가로는 부모, 세로는 자녀예요.","두 세대의 관계를 보여 주는 만든 예예요. 부모의 키만으로 한 자녀의 키가 정해지지는 않아요."],
    ["운 섞기","다시 할 때 운만 바뀐다면","실력은 38점부터 62점까지 다섯 가지예요. 매번 운으로 더하거나 뺄 점수를 바꿔 보세요. 운이 없으면 두 점수가 같아요.","각 실력에 첫 운 다섯 가지와 다음 운 다섯 가지를 고르게 짝지어 125명을 만들었어요."],
    ["칭찬과 벌","칭찬 때문에 내려갔을까요?","잘한 무리에는 칭찬을, 못한 무리에는 벌을 줬다고 해 봐요. 여기서는 둘 다 점수에 아무 효과가 없게 만들었어요.","첫 점수로 골랐기 때문에 생기는 변화를 효과로 오해할 수 있어요. 비슷한 첫 점수끼리 무작위로 나눠 비교해요."],
    ["선의 기울기","첫 차이가 얼마나 남을까요?","두 점수에 공통으로 들어간 건 실력이에요. 이 모형의 <b>기울기</b>는 실력의 분산을 첫 점수의 분산으로 나눈 값이에요.","운이 섞이면 분모만 커져 기울기가 1보다 작아져요. 직선을 맞추는 선형대수는 linalg 앱에서 이어요."]
  ].map((row,i)=>step(...row,S=>{
    const luck=i===4||i===6?S.luck:6,a=pairs(luck),slope=36/(36+luck**2),height=i===3;
    const high=i===5?S.reward:S.side, selected=a.filter(([x])=>high?x>=62:x<=38);
    const first=mean(selected.map(v=>v[0])),second=mean(selected.map(v=>v[1]));
    const X=x=>(x-50)*3.95,Y=y=>149-X(y), bins=new Map();
    for(const pair of a){const k=pair.join();bins.set(k,(bins.get(k)||0)+1);}
    let g="";
    for(let j=-2;j<=2;j++){
      const v=50+12*j,t=height?j:v;
      g+=stroke(X(v),54,X(v),244)+stroke(-95,Y(v),95,Y(v))+txt(X(v),265,t)+txt(-119,Y(v)+5,t);
    }
    g+=stroke(-95,244,95,54,"#96a5bc",2);
    for(const [k,m] of bins){
      const [x,y]=k.split(",").map(Number),on=i===0?x===a[S.idx][0]&&y===a[S.idx][1]:i===2||i===5?(high?x>=62:x<=38):height?x===(S.height?74:26):false;
      g+=dot(X(x),Y(y),2+Math.sqrt(m)*1.6,on?red:teal);
    }
    if(i!==0&&(i!==1||S.line))g+=stroke(-95,149+95*slope,95,149-95*slope,gold,4);
    const luckControl=range("운으로 오르내릴 최대 점수","luck",luck,0,6,1,2*luck+"점","0점","12점");
    const controls=[slide(S,"사람 번호 (0부터)","idx",0,124,1,"번"),choose(S,"예상선","line",["숨기기","그리기"]),
      choose(S,"첫 점수","side",["38점 이하","62점 이상"]),choose(S,"부모 키","height",["−2 표준편차","+2 표준편차"]),
      luckControl,choose(S,"살펴볼 무리","reward",["벌","칭찬"]),luckControl][i];
    const t=[`빨간 점은 첫 ${a[S.idx][0]}점, 다음 ${a[S.idx][1]}점이에요.`,S.line?"첫 62점인 사람들의 다음 평균은 56점이에요. 노란 선이 그 자리를 지나요.":"첫 62점인 세로줄에서 점들의 가운데를 찾아보세요.",
      `${selected.length}명의 평균이 ${f(first)}점에서 ${f(second)}점으로 바뀌었어요.`,
      `부모가 평균보다 2표준편차 ${S.height?"크면":"작으면"} 자녀 평균은 자기 세대 평균보다 1표준편차 ${S.height?"커요":"작아요"}.`,
      `${luck?`운은 −${2*luck}점부터 +${2*luck}점까지예요.`:"운의 영향이 없어요."} 첫 62점일 때 선이 가리키는 값은 ${f(50+12*slope)}점이에요.`,
      `${S.reward?"칭찬":"벌"} 뒤 평균은 ${f(first)}점에서 ${f(second)}점이 됐어요. 아무 조치가 없어도 같은 결과예요.`,
      `72 ÷ (72 + ${2*luck**2}) ≈ ${slope.toFixed(2)}예요. 첫 점수 10점 차이가 예상값에서는 ${f(10*slope)}점 차이가 돼요.`][i];
    return {scene:screen(height?"가로 부모 · 세로 자녀 (표준편차 단위)":"가로 첫 점수 · 세로 다음 점수",g),
      c:panel(controls,t),hud:i===0?[["첫 점수",a[S.idx][0]+"점",0],["다음",a[S.idx][1]+"점",1]]:[["기울기",slope.toFixed(2),1],["전체 평균",height?"0":"50점",0]]};
  })));
  return [conf,size,bias,boot,regress];
})();
