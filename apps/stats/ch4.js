"use strict";
const [TTEST,ERRORS,MULTI,ABTEST]=(()=>{
  const pc=x=>+(100*x).toFixed(x>0&&x<.0001||x<1&&x>.9999?4:2)+"%", f=x=>+x.toFixed(2);
  const choose=(label,key,options)=>S=>picks(label,key,options,S[key]);
  const slide=(label,key,min,max,unit="")=>S=>range(label,key,S[key],min,max,1,S[key]+unit,min,max);
  const step=(n,h,b,input,answer,scene,hud,r)=>({
    n,h,k:"직접 해보기",b:"<p>"+b+"</p>",legend:EX+" "+SIM,
    c:S=>{const text=answer(S);return ctl(input(S))+(text.startsWith("<table")?text:"<p>"+text+"</p>");},scene,hud,r
  });
  const lesson=(id,title,sub,key,init,steps,acts={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),acts,steps,
    goals:steps.flatMap(({h},i)=>i%2?[]:[[h,i]]),hud:S=>steps[S.step].hud(S)
  });
  function compare(a,b,unit,names=["A","B"],scale=1){
    const B=chart([a,b],{sp:258,w:86,d:78,unit:scale,tone:i=>i?"sun":"acc"});
    return {B,L:B.map((v,i)=>above(v,names[i]+" "+Number([a,b][i].toFixed(3))+unit)),V:[[130,0,160]]};
  }
  function path(items){
    const B=items.map(([art,t,o],i)=>part(art,art+items.slice(0,i).filter(a=>a[0]===art).length,(i-(items.length-1)/2)*202,0,o));
    return {B,L:B.map((v,i)=>(i%2?under:above)(v,items[i][1])),W:B.slice(1).map((v,i)=>link(B[i],v,{flow:go2()}))};
  }

  // 열 번의 앞뒤를 한 번씩 더해 가며 경우의 수를 세요.
  let counts=[1];
  for(let j=1;j<=10;j++) counts=seq(j+1,i=>(counts[i]||0)+(counts[i-1]||0));
  const tail=(cut,both)=>counts.reduce((a,v,i)=>a+(i>=cut||both&&i<=10-cut?v:0),0);
  const toss=memo(seed=>{
    const random=rng(seed), bins=Array(11).fill(0);
    for(let i=0;i<1000;i++) bins[seq(10,()=>random()<.5).filter(Boolean).length]++;
    return bins;
  });
  function coins(data,cut,both){
    const B=chart(data,{unit:160/Math.max(...data),tone:i=>i>=cut||both&&i<=10-cut?"sun":"acc"});
    return {B,L:[under(B[0],"앞면 0번"),under(B[10],"10번"),above(B[5],"5번")]};
  }
  more(KEEP.chance,{init:{cut:9,side:0,seed:1},acts:{flip:S=>S.seed++},goals:[["앞면이 몰릴 확률",0],["한쪽과 양쪽 구별하기",1]],steps:[
    step("동전 열 번","앞면 아홉 번도 우연일까요?","공정한 동전을 따로 열 번 던져요. 막대 높이는 앞면 횟수별 경우의 수예요. 노란 막대처럼 <b>기준 이상</b>인 경우를 더해요.",
      slide("앞면 기준","cut",6,10,"번"),S=>`앞면이 ${S.cut}번 이상인 경우는 1,024가지 중 <b>${tail(S.cut,0)}가지</b>예요. 이 비율이 5%보다 ${tail(S.cut,0)<51.2?"작아요":"커요"}.`,
      S=>coins(counts,S.cut,0),S=>[["한쪽 확률",pc(tail(S.cut,0)/1024),1]],"앞면이 더 잘 나오는지 묻기로 미리 정한 경우예요. 드물다는 기준도 던지기 전에 정해요."),
    step("어느 쪽","뒷면이 몰려도 셀까요?","열 번 던지기를 1,000묶음 해 봐요. 앞면이 더 잦은지 볼 때와 어느 쪽이든 치우쳤는지 볼 때는 <b>세는 범위</b>가 달라요.",
      S=>picks("처음 세운 질문","side",["앞면만","양쪽 다"],S.side)+GAP+act("flip","다시 1,000묶음"),
      S=>`${S.side?"앞면 9번 이상 또는 1번 이하":"앞면 9번 이상"}인 경우의 확률은 ${tail(9,S.side)} / 1,024예요. 모의실험 비율과 견줘 보세요.`,
      S=>coins(toss(S.seed),9,S.side),S=>[["모의실험",pc(toss(S.seed).reduce((a,v,i)=>a+(i>=9||S.side&&i<=1?v:0),0)/1000),1],["이론",pc(tail(9,S.side)/1024),0]])
  ]});

  const records=[[[9,10],[72,90]],[[27,90],[2,10]]];
  const rates=g=>records.map(rows=>{
    const selected=g?[rows[g-1]]:rows;
    return [0,1].map(i=>selected.reduce((a,row)=>a+row[i],0));
  });
  const percent=g=>rates(g).map(([a,b])=>100*a/b);
  more(KEEP.cause,{init:{order:0,level:0},goals:[["원인이 먼저인지 확인하기",0],["합치면 뒤집히는 비율",1]],steps:[
    step("시간 순서","무엇이 먼저였나요?","오답이 많은 학생일수록 풀이 영상을 오래 봤어요. 영상 때문에 틀렸다고 말하기 전에 <b>시각</b>을 확인해 보세요.",
      choose("기록 순서","order",["시험 먼저","영상 먼저"]),S=>S.order?"영상이 앞서도 원인이라고 단정할 수 없어요. 어려운 문제를 고른 학생이 영상을 오래 봤을 수도 있어요.":"시험이 끝난 뒤 본 영상이 이미 낸 답을 바꿀 수는 없어요. 틀려서 영상을 찾았을 수 있어요.",
      S=>{const a=[["doc","시험",{w:76,h:96}],["clock","한 시간 뒤"],["laptop","영상"]];return path(S.order?a.reverse():a);},S=>[["먼저",S.order?"영상":"시험",1]]),
    step("뒤집힌 비율","나눠 보면 누가 앞설까요?","두 반의 정답률을 비교해요. 쉬운 문제와 어려운 문제를 따로 볼 때와 합칠 때 순위가 바뀌는 걸 <b>심슨의 역설</b>이라고 해요.",
      choose("문제","level",["전체","쉬움","어려움"]),S=>table(["반","정답 / 전체","정답률"],rates(S.level).map((v,i)=>["AB"[i],v.join(" / "),percent(S.level)[i]+"%"]))+(S.level?"<p>이 난이도에서는 A가 앞서요.</p>":"<p>B는 100개 중 90개가 쉬워서 전체로는 앞서요.</p>"),
      S=>compare(...percent(S.level),"%",["A","B"],2),S=>[["정답률이 높은 반",S.level?"A":"B",1]])
  ]});

  // 두 집단의 크기와 표본 표준편차가 같은 예시
  const se=(n,s=2)=>s*Math.sqrt(2/n);
  const pair=[8,12,15,21], gain=[1,3,2,2];
  function samples(a,b){
    const B=[a,b].flatMap((v,i)=>chart(v,{x:-238+i*290,sp:46,unit:7,id:"group"+i,tone:()=>i?"sun":"acc"}));
    return {B,L:[under(B[1],"A 평균 "+mean(a)),under(B[a.length+1],"B 평균 "+mean(b))]};
  }
  const ttest=lesson("ttest","두 묶음이 정말 다를까","종이비행기 두 종류의 비행 거리를 비교해요.","t검정 표준오차 자유도 짝 효과 크기",
    {width:2,delta:3,size:8,gap:2,paired:0,small:0,cost:2},[
    step("퍼진 거리","평균이 2m 더 멀면 충분할까요?","두 비행기의 기록이 얼마나 들쭉날쭉한지 보세요. 줄자의 눈금처럼 <b>흩어짐</b>을 알아야 2m가 얼마나 큰 차이인지 가늠해요.",
      slide("평균에서 양끝까지","width",1,5,"m"),S=>`A는 10m, B는 12m가 중심이에요. 두 묶음의 범위가 ${S.width===1?"한 점에서 만나요":"서로 겹쳐요"}.`,
      S=>samples(...[10,12].map(m=>[m-S.width,m,m+S.width])),S=>[["평균 차이","2m",1],["각 범위의 폭",2*S.width+"m",0]]),
    step("오차로 나누기","차이가 오차의 몇 배인가요?","각각 8번 따로 날렸고 양쪽 표본 표준편차는 2m예요. 평균 차이의 <b>표준오차</b>는 √(4/8 + 4/8) = 1m예요.",
      slide("평균 차이","delta",0,5,"m"),S=>`차이 ÷ 표준오차가 <b>t값</b>이에요. 지금은 ${S.delta} ÷ ${se(8)} = ${S.delta}예요.`,
      S=>compare(S.delta,se(8),"m",["차이","오차"],40),S=>[["t값",S.delta,1]]),
    step("더 많이","같은 1m가 더 선명해져요","평균 차이 1m와 표본 표준편차 2m를 그대로 둬요. 양쪽 횟수를 네 배로 늘리면 평균 차이의 오차는 절반이 돼요.",
      S=>pickN("각각 날린 횟수","size",[4,8,16,32],S.size,"번"),S=>`표준오차는 √(8 ÷ ${S.size}) ≈ ${f(se(S.size))}m예요. 1m는 이 오차의 약 ${f(1/se(S.size))}배예요.`,
      S=>compare(1,se(S.size),"m",["차이","오차"],105),S=>[["t값",f(1/se(S.size)),1]]),
    step("판정하기","우연이라면 얼마나 드물까요?","각 8번, 표준오차 1m로 돌아가요. 실제 평균이 같을 때 양쪽으로 5%만 남기는 경계는 |t| 약 2.145예요.",
      slide("B 평균에서 A 평균 빼기","gap",-4,4,"m"),S=>`t = ${S.gap}. ${Math.abs(S.gap)>2.145?"경계 밖이에요. 평균이 같다면 이만큼 벌어지기 드물어요.":"경계 안이에요. 다르다고 말할 근거가 부족해요."}`,
      S=>compare(Math.abs(S.gap),2.145,"",["|t|","경계"],45),S=>[["양쪽 기준","5%",0],["t값",S.gap,1]],
      "독립인 두 표본을 써요. 두 모집단이 정규분포이고 분산이 같다고 보는 t검정이에요."),
    step("한 사람씩","던지는 솜씨를 맞춰 봐요","네 사람이 두 종류를 한 번씩 날렸어요. 같은 사람끼리 <b>짝</b>을 지어 B에서 A를 빼면 솜씨 차이가 덜 섞여요.",
      choose("기록","paired",["원래 거리","개인별 차이"]),S=>S.paired?"1, 3, 2, 2m예요. 이 네 차이의 평균이 0인지 검정해요.":"A는 8, 12, 15, 21m이고 B는 9, 15, 17, 23m예요.",
      S=>S.paired?{B:chart(gain,{unit:55,sp:90,w:58})}:samples(pair,pair.map((v,i)=>v+gain[i])),()=>[["평균 차이",mean(gain)+"m",1]],"한 종류부터 계속 던지면 연습 효과가 섞여요. 던지는 순서도 섞어요."),
    step("적은 기록","기록이 적으면 경계가 멀어요","흩어짐도 기록으로 짐작해요. 기록이 적을수록 이 짐작이 흔들려서 같은 5% 기준에도 더 큰 |t|가 필요해요.",
      choose("각각 날린 횟수","small",["3번","8번","16번"]),S=>`두 묶음에서 평균을 하나씩 구해 <b>자유도</b>는 전체 횟수 − 2 = ${[4,14,30][S.small]}예요. |t|가 2.2라면 ${S.small?"경계를 넘어요":"경계 안이에요"}.`,
      S=>compare(2.2,[2.776,2.145,2.042][S.small],"",["|t|","경계"],60),S=>[["양쪽 5% 경계",[2.776,2.145,2.042][S.small],1]],"표본이 작으면 튀는 기록에 민감해요. 원래 기록과 분포 가정을 함께 살펴요."),
    step("쓸모","종이를 더 쓸 만한가요?","B를 접으려면 종이가 더 들어요. 평균이 2m 늘었다는 <b>효과 크기</b>를 미리 정한 목표와 비교해요.",
      slide("필요한 최소 차이","cost",1,4,"m"),S=>`표본에서 잰 2m는 목표에 ${S.cost<=2?"도달했어요":"못 미쳐요"}. 실제 차이를 어디까지 기대할 수 있는지 신뢰구간도 살펴요.`,
      S=>compare(2,S.cost,"m",["효과","목표"],47),S=>[["목표 대비",2-S.cost+"m",1]])
  ]);

  // 공 하나마다 독립적으로 신호가 날 확률 1/4 또는 3/4
  const dist=memo((n,q)=>{
    let a=[1];
    for(let j=1;j<=n;j++) a=seq(j+1,i=>(a[i]||0)*(1-q)+(a[i-1]||0)*q);
    return a;
  });
  function risks(n,k){
    const sum=a=>a.reduce((u,v)=>u+v,0);
    return [sum(dist(n,.25).slice(k)),sum(dist(n,.75).slice(0,k))];
  }
  function detector(n,k,mode=2){
    const B=[],L=[],W=[],sp=450/(n+1);
    for(const j of [0,1]){
      if(mode!==2&&mode!==j) continue;
      const y=mode===2?(j?108:-108):0;
      const bars=chart(dist(n,j?.75:.25),{id:"row"+j,y,sp,w:sp*.84,d:42,unit:390,min:1,tone:i=>(j?i<k:i>=k)?"sun":"acc"});
      B.push(...bars);
      L.push(j?under(bars[n],"실제 있음"):above(bars[0],"실제 없음",{dy:-65}));
      const x=(k-.5-n/2)*sp;
      W.push({p:[[x,y-29,0],[x,y-29,145],[x,y+29,145],[x,y+29,0]],tone:"bad thick",over:1});
    }
    return {B,L,W};
  }
  const errHud=(n,k)=>risks(n,k).map((p,i)=>[i?"놓침":"헛경보",pc(p),1]);
  const gate=slide("경보 기준","limit",1,8,"번");
  const risk=S=>risks(8,S.limit), board=S=>detector(8,S.limit), hud=S=>errHud(8,S.limit);
  const errors=lesson("errors","두 가지 실수","경보기를 얼마나 민감하게 맞출까요?","1종 오류 2종 오류 검정력 기준선",
    {limit:5,batch:8,medical:0,loss:0},[
    step("헛경보","연기가 없는데 울려요","경보기는 매번 독립적으로 신호를 내요. 연기가 없어도 신호가 날 확률은 ¼이에요. 8번 중 빨간 선 오른쪽이면 경보가 울려요.",
      gate,S=>`0번부터 8번까지 막대 중 노란 쪽이 <b>1종 오류</b>예요. 연기가 없을 때 ${pc(risk(S)[0])}가 헛경보예요.`,
      S=>detector(8,S.limit,0),S=>hud(S).slice(0,1)),
    step("놓침","연기가 있는데 조용해요","이번에는 연기가 있어 신호가 날 확률이 ¾이에요. 선을 끌어 기준을 높이면 왼쪽 노란 막대가 늘어요.",
      gate,S=>`신호가 ${S.limit}번보다 적으면 놓쳐요. 연기가 있을 때 이런 <b>2종 오류</b>가 날 확률은 ${pc(risk(S)[1])}예요.`,
      S=>detector(8,S.limit,1),S=>hud(S).slice(1)),
    step("한 기준선","두 실수가 반대로 움직여요","두 줄에 같은 기준을 적용해요. 각 줄에서 노란 막대의 높이를 더한 값이 그 상황에서 실수할 확률이에요.",
      gate,S=>`기준이 ${S.limit}번이면 ${S.limit>=5?"헛경보보다 놓칠 확률이 커요.":"놓칠 확률보다 헛경보 확률이 커요."} 기준을 더 엄격하게 하면 놓침이 늘어요.`,board,hud),
    step("더 많이 재기","두 실수를 함께 줄여 봐요","신호가 절반을 넘을 때만 울려요. 횟수를 늘리면 신호 비율이 ¼과 ¾에 더 모여 두 줄의 봉우리가 잘 구별돼요.",
      S=>pickN("측정 횟수","batch",[4,8,16],S.batch,"번"),S=>`${S.batch}번 중 ${S.batch/2+1}번부터 울려요. 횟수를 두 배로 늘릴 때 두 확률을 비교해 보세요.`,
      S=>detector(S.batch,S.batch/2+1),S=>errHud(S.batch,S.batch/2+1)),
    step("가상 검사","양성이면 병이 있을까요?","가상의 별빛병 검사예요. 환자 10명 중 8명이 양성이고 건강한 90명 중 9명도 양성이에요. 누구를 분모로 삼을까요?",
      choose("살펴볼 사람","medical",["환자","양성인 사람"]),S=>S.medical?"양성 17명 중 환자는 8명으로 약 47%예요.":"환자 10명 중 양성은 8명으로 80%예요.",
      S=>S.medical?compare(8,9,"명",["환자","건강"],18):compare(8,2,"명",["양성","음성"],18),S=>[["분모",S.medical?"17명":"10명",1]]),
    step("실수의 비용","어느 실수가 더 부담일까요?","두 상황이 똑같이 자주 생긴다고 해요. 실수 한 번의 비용이 다르면 어느 기준이 나을지도 달라져요.",
      choose("비용이 10배인 실수","loss",["헛경보","놓침"]),S=>{const cost=k=>risks(8,k).reduce((a,p,i)=>a+p*(i===S.loss?10:1)/2,0);
        return `평균 비용은 기준 4번에서 ${f(cost(4))}, 5번에서 ${f(cost(5))}예요. 둘 중 ${S.loss?4:5}번이 나아요.`;},
      S=>detector(8,S.loss?4:5),S=>errHud(8,S.loss?4:5),"각 실수의 확률에 비용과 그 상황의 비율을 곱해 더해요. 작은 비용은 1로 잡았어요."),
    step("검정력","진짜 신호를 얼마나 잡을까요?","정해 둔 크기의 효과가 있을 때 이를 찾아낼 확률을 <b>검정력</b>이라고 해요. 연기가 있을 때 파란 쪽이에요.",
      gate,S=>`검정력은 100% − ${pc(risk(S)[1])} = <b>${pc(1-risk(S)[1])}</b>예요. 놓침이 줄면 검정력이 커져요.`,
      S=>detector(8,S.limit,1),S=>[["검정력",pc(1-risk(S)[1]),1],["헛경보",pc(risk(S)[0]),0]])
  ]);

  const any=m=>1-.95**m;
  const trials=memo(seed=>{const r=rng(seed);return seq(20,()=>r());});
  const hits=S=>trials(S.seed).filter(v=>v<.05).length;
  function dots(values,limit,focus=-1){
    const B=values.map((v,i)=>({...CYL,id:"test"+i,x:i%5*78-185,y:Math.floor(i/5)*76-140,z:0,w:54,d:54,h:v<limit?75:16,tone:focus===i?"sun":v<limit?"bad":"acc"}));
    return {B};
  }
  const multi=lesson("multi","여러 번 해 보면 하나는 나와요","스무 가지 중 눈에 띈 하나를 어디까지 믿을까요?","다중 검정 보정 본페로니 사전 등록 재현",
    {seed:8,m:20,prior:0,only:1,adjust:0,repeat:0,plan:0},[
    step("스무 항목","빈 낚싯바늘도 걸릴까요?","공부법에 효과가 없다고 정해요. 서로 독립인 20개 항목이 각각 5% 확률로 차이가 있다고 나와요. 빨간 기둥을 세어 보세요.",
      ()=>act("retry","20개 다시 시험하기"),S=>`이번엔 ${hits(S)}개가 걸렸어요. 여러 판에 걸쳐 평균을 내면 한 판에 20 × 0.05 = 1개꼴이에요.`,
      S=>dots(trials(S.seed),.05),S=>[["우연히 걸림",hits(S)+"개",1]]),
    step("하나 이상","하나도 안 걸릴 확률부터 봐요","각 항목이 무사히 지나갈 확률은 95%예요. 독립이면 이 값을 항목 수만큼 곱해요. 나머지가 하나 이상 걸릴 확률이에요.",
      slide("항목 수","m",1,30,"개"),S=>`1 − (0.95의 ${S.m}제곱) ≈ ${pc(any(S.m))}예요. 5%씩 더하면 여러 개가 함께 걸린 경우를 거듭 세요.`,
      S=>compare(100*(1-any(S.m)),100*any(S.m),"%",["없음","하나 이상"],1.8),S=>[["하나 이상",pc(any(S.m)),1]]),
    step("질문 시점","국어 점수를 언제 골랐나요?","국어에서 p값 0.03이 나왔어요. 결과를 보고서야 질문을 골랐다면 다른 과목도 후보였어요.",
      choose("국어를 고른 때","prior",["보기 전","20개 본 뒤"]),S=>S.prior?"가장 눈에 띈 과목이네요. 새 가설로 적고 다른 자료에서 확인해요.":"국어 하나만 미리 정했다면 5% 기준을 통과해요.",
      S=>path(S.prior?[["monitor","결과 20개"],["doc","국어 선택"]]:[["doc","국어 지정"],["monitor","결과 확인"]]),S=>[["선택 후보",S.prior?"20개":"1개",1]]),
    step("빠진 기록","서랍 속 결과도 꺼내요","동아리 20곳이 따로 실험했어요. 한 곳만 기준을 넘어 소식지에 실렸어요. 발표된 이야기만 보면 성공이 흔해 보여요.",
      choose("읽을 기록","only",["전체","소식지만"]),S=>`읽은 기록 중 기준을 넘은 비율은 1 / ${S.only?1:20} = ${pc(1/(S.only?1:20))}예요. 이래서 실패한 기록도 필요해요.`,
      S=>dots(seq(S.only?1:20,i=>i?.4:.03),.05),S=>[["빠진 기록",S.only?"19개":"0개",1]]),
    step("더 엄격하게","5%를 나눠 써요","스무 항목 중 한 번이라도 헛경보가 날 확률을 5% 이하로 묶어요. <b>본페로니 보정</b>은 0.05를 항목 수로 나눠요.",
      choose("항목별 기준","adjust",["0.05","0.0025"]),S=>`가장 작은 p값이 0.003이라면 ${S.adjust?"보정한 기준을 넘어서 통과하지 못해요.":"보정 전 기준을 통과해요."}`,
      S=>dots(seq(20,i=>i?.08:.003),S.adjust?.0025:.05),S=>[["기준",S.adjust?"0.0025":"0.05",1]],"항목끼리 관련이 있어도 쓸 수 있어요. 대신 실제 차이를 놓치기 쉬워질 수 있어요."),
    step("다시 확인","같은 질문을 새 자료에 물어요","처음부터 하나로 정한 질문을 독립된 두 실험에서 확인해요. 효과가 없을 때 두 번 다 5% 기준을 넘을 가능성은요?",
      choose("자료","repeat",["같은 자료 재계산","새 자료 수집"]),S=>S.repeat?"둘 다 걸릴 확률은 0.05 × 0.05 = 0.0025예요.":"같은 계산을 되풀이하면 결과도 같아요. 둘 다 걸릴 확률은 그대로 5%예요.",
      S=>path([["doc","첫 기록"],[S.repeat?"crowd":"laptop",S.repeat?"새 참가자":"다시 계산"],["doc",S.repeat?"새 기록":"같은 기록"]]),S=>[["둘 다 걸림",S.repeat?"0.25%":"5%",1]]),
    step("연구 계획","내일 읽을 기록을 남겨요","발표를 읽는 사람이 처음 계획과 나중에 찾은 단서를 구별하도록 해요. 어떤 기록을 남길까요?",
      choose("공개할 내용","plan",["최고 결과","처음 계획","계획과 전체 결과"]),S=>["다른 시도가 몇 번인지 알 수 없어요.","계획은 보이지만 빠진 결과가 있는지 확인하기 어려워요.","좋아요. 바꾼 분석은 따로 표시하고 새 자료로 확인해요."][S.plan],
      S=>path([["doc","계획",{st:S.plan?"ok":"off"}],["drawers",["한 항목","결과 미공개","전체 결과"][S.plan]],["monitor",S.plan===2?"비교 가능":"정보 부족",{st:S.plan===2?"ok":"bad"}]]),S=>[["기록",["일부","계획만","둘 다"][S.plan],1]])
  ],{retry:S=>S.seed++});

  const split=memo(seed=>{
    const r=rng(seed),a=seq(12,i=>i);
    for(let i=11;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  });
  const returning=S=>split(S.seed).slice(0,6).filter(i=>i<6).length;
  const need=d=>Math.ceil(2*.5*.5*(1.96+.84)**2/(d/100)**2-1e-9);
  const margin=b=>196*Math.sqrt((.16+b*(1-b))/100);
  const ratesB=[.2,.26,.34];
  const ab=lesson("abtest","두 안을 겨뤄 보기","버튼 모양을 바꾸면 신청도 늘까요?","A/B 테스트 무작위 배정 클릭률 표본 크기",
    {view:0,seed:1,target:10,look:0,rate:1,metric:0,ethics:0},[
    step("두 화면","누른 수로만 겨뤄도 될까요?","가게 간판을 바꾸듯 신청 화면을 바꿔 봐요. A는 100명 중 20명, B는 50명 중 15명이 눌렀어요. 한 사람은 한 번만 세요.",
      choose("비교할 값","view",["누른 사람","누른 비율"]),S=>S.view?"A는 20%, B는 30%예요. 방문자 수가 다르면 분모를 맞춰 비율로 봐요.":"20명이 15명보다 많지만 A를 본 사람도 두 배예요.",
      S=>{const B=[0,1].map(i=>part("phone","screen"+i,i*240-120,0,{list:i+1,w:104,h:192}));return {B,L:B.map((v,i)=>under(v,["A ","B "][i]+(S.view?["20%","30%"]:["20명","15명"])[i]))};},S=>[["앞선 쪽",S.view?"B":"A",1]]),
    step("제비뽑기","단골이 한쪽에 몰릴까요?","노란 단골 6명과 파란 첫 방문자 6명을 섞어 반씩 나눠요. <b>무작위 배정</b>을 해도 매번 똑같이 나뉘지는 않아요.",
      ()=>act("draw","다시 나누기"),S=>`단골이 A에 ${returning(S)}명, B에 ${6-returning(S)}명이에요. 같은 사람이 다시 오면 처음 화면을 보여 줘요.`,
      S=>{const B=split(S.seed).map((v,i)=>part("person","visitor"+v,(i<6?-140:140)+(i%3-1)*54,Math.floor(i%6/3)*58,{m:v<6?"sun":"acc"}));return {B,L:[above(B[1],"A",{dy:-55}),above(B[7],"B",{dy:-55})]};},
      S=>[["A 단골",returning(S)+"명",1],["B 단골",6-returning(S)+"명",0]]),
    step("필요한 수","몇 명을 모을까요?","클릭률이 50% 근처라고 보고 양쪽 5% 기준과 검정력 80%를 써요. 잡아낼 차이가 작을수록 사람이 더 필요해요.",
      S=>pickN("찾고 싶은 차이","target",[5,10,20],S.target,"%p"),S=>`한쪽에 약 3.92 ÷ (${S.target/100})² = ${num(need(S.target))}명이에요. 두 쪽 합쳐 ${num(2*need(S.target))}명을 계획해요.`,
      S=>compare(need(S.target),need(S.target),"명",["A","B"],.13),S=>[["한쪽",num(need(S.target))+"명",1]],"독립인 두 비율의 정규근사예요. 3.92는 2 × 0.5 × 0.5 × (1.96 + 0.84)²이에요."),
    step("중간 점검","앞설 때 멈추면 어때요?","같은 수씩 배정한 누적 기록이에요. B가 앞선 순간만 골라 끝내면 우연히 벌어진 틈을 성과로 보기 쉬워요.",
      choose("한쪽 방문자","look",["20명","50명","100명"]),S=>`두 화면의 클릭 수는 A ${[3,11,23][S.look]}명, B ${[9,13,21][S.look]}명이에요. ${S.look===2?"끝에서는 A가 앞서요.":"아직 B가 앞서요."}`,
      S=>compare([15,22,23][S.look],[45,26,21][S.look],"%",["A","B"],4),S=>[["B − A",[30,4,-2][S.look]+"%p",1]],"정한 시점에 판정해요. 중간에 여러 번 판정하려면 그에 맞는 기준을 미리 설계해요."),
    step("차이 읽기","0도 구간에 들어갈까요?","새 실험에서 각각 100명이 봤고 A는 20명이 눌렀어요. B에서 A를 뺀 차이에 표준오차의 1.96배를 더하고 빼요.",
      choose("B에서 누른 사람","rate",["20명","26명","34명"]),S=>{const b=ratesB[S.rate],d=b*100-20,e=margin(b);return `차이는 ${f(d)}%p, 약 95% 신뢰구간은 ${f(d-e)}~${f(d+e)}%p예요. ${d>e?"0보다 높아 B가 앞선다는 근거가 있어요.":"0도 들어가 승부가 불분명해요."}`;},
      S=>compare(20,ratesB[S.rate]*100,"%",["A","B"],5),S=>[["오차 한계",f(margin(ratesB[S.rate]))+"%p",1]],"두 집단이 독립일 때의 정규근사예요. 각 클릭률에 (1 − 클릭률)을 곱하고 100으로 나눈 뒤 더해 제곱근을 취하면 표준오차예요."),
    step("부작용","더 눌러도 덜 신청해요","방문자 100명씩의 기록이에요. 눈에 띄는 버튼이 실수로 누르기도 쉬웠다면 최종 신청까지 봐야 해요.",
      choose("살펴볼 지표","metric",["클릭","신청 완료","중도 이탈"]),S=>["B가 10명 더 눌렀어요. 다음 단계도 확인해요.","신청은 A가 3명 더 많아요.","클릭 뒤 떠난 사람은 A가 4명, B가 17명이에요."][S.metric],
      S=>compare([20,16,4][S.metric],[30,13,17][S.metric],"명",["A","B"],6),S=>[["목표","신청 완료",1]]),
    step("실험의 한계","나눠도 괜찮은 질문인가요?","실험이 가능한지부터 따져요. 일부러 누군가를 위험하게 만들거나 한쪽의 변화가 다른 쪽에 번지면 곤란해요.",
      choose("바꿀 것","ethics",["버튼 색","안전 경고 삭제","친구 초대"]),S=>["두 색 모두 글자가 잘 보이는지 확인하고 무작위로 나눠요.","위험한 안은 시험에서 빼요. 경고를 유지한 채 이해하기 쉬운지 물어봐요.","초대가 다른 쪽에 닿을 수 있어요. 친구 무리 단위로 나누는 방법을 검토해요."][S.ethics],
      S=>path([["crowd","참가자"],["phone",["색 비교","위험","초대"][S.ethics],{st:S.ethics===1?"bad":"ok"}],["crowd",["개인별","중단","무리별"][S.ethics]]]),S=>[["점검",["가독성","안전","서로 영향"][S.ethics],1]])
  ],{draw:S=>S.seed++});
  return [ttest,errors,multi,ab];
})();
