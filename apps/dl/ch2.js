"use strict";

// 사진 뭉치의 맨 위에는 산이나 바다를 그려요.
SIZE.dl2Photo=[144,116,12];
ART.dl2Photo=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.white);
  for(let i=6;i<h;i+=6) s+=line([[0,d,i],[w,d,i],[w,0,i]],"#8597ad",1);
  if(o.digit) return s+word(o.digit,"T",w/2,d/2,h,88,"#203552");
  const X=u=>8+(o.flip?1-u:u)*(o.crop?128:w-16), Y=v=>8+v*(d-16);
  const poly=(a,c)=>pg(a.map(([u,v])=>[X(u),Y(v),h]),c,NOL);
  s+=onT(8,8,w-16,d-16,h,o.light?"#d9f5ff":"#73b5df");
  if(!o.crop) s+=disc(X(.78),Y(.23),h,10,"#ffdc75",NOL);
  if(o.sea){
    s+=poly([[0,.48],[1,.48],[1,1],[0,1]],"#2479b8");
    for(let i=0;i<3;i++) s+=line([[X(.12+i*.22),Y(.62+i*.1),h],[X(.32+i*.22),Y(.62+i*.1),h]],"#fff",3);
  }else{
    const edge=o.crop?.75:1;
    s+=poly([[0,.8],[.34,.22],[.72,.82],[edge,o.crop?.791:.55],[edge,1],[0,1]],o.light?"#65bf95":"#22765e");
    s+=poly([[.14,1],[.68,.5],[edge,o.crop?.596:.94],[edge,1]],"#88ca87");
  }
  return s;
};
SIZE.dl2Node=[52,52,44];
ART.dl2Node=(w,d,h,o)=>{
  const r=w*.38,[a,b]=P(w/2,d/2,h/2),m=mat(o,"acc");
  return disc(w/2,d/2,0,r*.8,"#26385533",NOL)+
    `<circle cx="${a}" cy="${b}" r="${r}" style="fill:${m[2]}"/><circle class="n" cx="${a}" cy="${b-r*.15}" r="${r*.82}" style="fill:${m[1]}"/>`+
    (o.st==="off"?ico("x","S",w/2,d/2,h/2,28,"#43516a",3):disc(w*.4,d*.55,h*.75,r*.28,"#ffffffaa",NOL));
};
SIZE.dl2Cell=[168,136,20];
ART.dl2Cell=(w,d,h,o)=>cube(0,0,0,w,d,h,mat(o))+
  word(o.text,"T",w/2,d*.28,h,18,"#172943")+word(String(o.n),"T",w/2,d*.66,h,40,"#172943");

const [INIT,NORM,DATAPREP,REGUL,METRICS]=(()=>{
  const lesson=(id,title,sub,key,state,steps,acts={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...state}),acts,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),steps
  });
  const step=(n,h,b,c,hud,scene,r,legend)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,hud,scene,r,legend});
  const explain=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  const choose=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slide=(S,k,t,a,b,g,u="")=>range(t,k,S[k],a,b,g,S[k]+u,a+u,b+u);
  const fmt=x=>String(+x.toFixed(3));
  const columns=(v,names,scale,colors=[],labels=v.map(fmt))=>{
    const B=v.map((x,i)=>part("bar","col"+i,(i-(v.length-1)/2)*165,0,
      {h:Math.max(3,Math.abs(x)*scale),m:colors[i]||(x<0?"bad":i%2?"sun":"acc"),grow:1}));
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,labels[i])]),V:[[0,0,200]]};
  };
  const route=(a,names)=>({B:a,L:a.map((b,i)=>i%2?above(b,names[i]):under(b,names[i])),
    W:a.slice(1).map((b,i)=>link(a[i],b,{flow:go2()}))});
  const chip=(i,x,icon,m="sun")=>part("chip","chip"+i,x,0,{icon,m});
  const photo=(i,x,o={})=>part("dl2Photo","pic"+i,x,0,o);
  const initial=S=>S.diff?[.1,.4,.7]:[0,0,0];
  // 입력과 목표가 1일 때 각각 제곱 오차를 줄이는 한 걸음
  const update=S=>initial(S).map(w=>+fmt(w+.2*(1-w)));
  const signal=S=>seq(5,i=>(S.gain/10)**i);
  const seedVals=S=>{const r=rng(S.seed);return seq(6,()=>r());};
  const init=lesson("init","처음 숫자 정하기","첫 가중치에 따라 신호가 어디까지 닿는지 살펴봐요.","초기화 대칭 분산 He ReLU 시드 교차 엔트로피",
    {diff:0,gain:8,fan:8,he:0,seed:1,classes:10},[
    step("같은 출발","같은 자리에서 같은 걸음",
      "세 선수가 같은 곳에서 똑같이 걸으면 나란히 가요. 뉴런도 연결 조건과 첫 가중치가 같으면 같은 것만 배울 수 있어요.",
      S=>explain(choose(S,"diff","첫 가중치",["전부 0","서로 다르게"]),"각자 1까지 남은 거리의 20%를 가요. "+(S.diff?"한 걸음 뒤에도 차이가 남아요.":"셋 다 0.2가 돼요.")),
      S=>[["출발",initial(S).join(" · ")],["한 걸음 뒤",update(S).join(" · "),1]],
      S=>columns(update(S),["가","나","다"],230,["acc","acc","acc"])),
    step("층을 지나면","작은 차이가 층마다 쌓여요",
      "신호가 평균에서 얼마나 퍼졌는지 <b>분산</b>으로 재요. 입력 분산 1에 같은 배율을 네 번 곱해 보세요.",
      S=>explain(range("층마다 곱할 값","gain",S.gain,5,15,1,S.gain/10+"배","0.5배","1.5배"),signal(S).map(fmt).join(" → ")+" 순으로 변해요."),
      S=>[["네 층 뒤 분산",fmt(signal(S)[4]),1]],
      S=>({B:chart(signal(S),{unit:38,sp:106,w:62}),V:[[200,0,210]]}),"배율이 1보다 작으면 신호가 희미해지고 크면 지나치게 커질 수 있어요."),
    step("입력 개수","입구가 많으면 몫을 줄여요",
      "독립인 입력의 분산은 각각 1이에요. 평균이 0인 가중치를 따로따로 뽑으면 합의 분산은 입력 수 × 가중치 분산이에요.",
      S=>explain(pickN("입력 수","fan",[2,4,8,16],S.fan,"개"),S.fan+" × "+1/S.fan+" = 1이에요. 입력 수의 역수를 써요."),
      S=>[["가중치 분산",1/S.fan,1],["합의 분산",S.fan*(1/S.fan)]],
      S=>({B:chart(seq(S.fan,()=>1/S.fan),{unit:380,sp:480/S.fan,w:360/S.fan}),V:[[200,0,200]]})),
    step("절반 보충","꺼진 몫까지 생각해요",
      "ReLU는 음수를 0으로 바꿔요. 좌우 대칭인 신호라면 <b>제곱의 평균</b>이 절반으로 줄어요.",
      S=>explain(choose(S,"he","가중치 분산",["1 ÷ 입력 수","2 ÷ 입력 수"]),S.fan+"개를 더한 뒤 절반이 남아 "+(1+S.he)/2+"이 돼요."),
      S=>[["가중치 분산",(1+S.he)/S.fan,1]],
      S=>columns([1,1+S.he,(1+S.he)/2],["입력","합","ReLU 뒤"],90),
      "이렇게 두 배를 쓰는 방법을 He 초기화라고 해요. 평균이 0이 아니면 제곱의 평균과 분산은 달라요."),
    step("씨앗 값","같은 숫자를 다시 뽑아요",
      "주사위를 던진 순서를 녹화한 것처럼, 난수를 만드는 <b>씨앗 값</b>을 맞추면 같은 순서를 다시 볼 수 있어요.",
      S=>explain(pickN("씨앗 값","seed",[1,2,3],S.seed,""),"다른 값을 골랐다가 돌아와 보세요. 여섯 막대가 제자리로 돌아와요."),
      S=>[["첫 두 값",seedVals(S).slice(0,2).map(fmt).join(" · "),1]],
      S=>({B:chart(seedVals(S),{unit:190,sp:80,w:54})}),"실제 학습을 재현하려면 자료 순서와 계산 환경도 확인해요."),
    step("빌린 출발","이미 배운 숫자도 출발점이에요",
      "풍경을 그려 본 사람은 나무 그리기도 수월하겠죠. 비슷한 사진으로 <b>미리 학습한 가중치</b>를 불러와 새 과제에 맞게 다듬어요.",
      null,()=>[["첫 가중치","저장한 값"]],()=>route([photo(0,-215,{h:42}),chip(0,0,"save"),photo(1,215,{sea:1})],["풍경 사진","저장한 그물","새 사진"]),
      "배운 자료가 새 과제와 많이 다르면 도움이 적을 수 있어요."),
    step("첫 손실","첫 점수가 이상하지 않나요?",
      "정답 후보에 확률을 똑같이 나누면 정답 몫은 1 ÷ 후보 수예요. <b>교차 엔트로피</b>로 첫 손실을 예상해 봐요.",
      S=>explain(pickN("후보 수","classes",[2,5,10],S.classes,"개"),"−ln(1/"+S.classes+") = ln("+S.classes+") ≈ "+Math.log(S.classes).toFixed(2)+"예요."),
      S=>[["정답 몫",pct(1/S.classes)],["첫 손실",fmt(Math.log(S.classes)),1]],
      S=>({B:chart(seq(S.classes,()=>1/S.classes),{sp:480/S.classes,w:360/S.classes,unit:380,tone:i=>i?"steel":"sun"})}),
      "이 값과 크게 다르면 처음 예측한 확률과 정답 번호가 잘 짝지어졌는지 확인해요.")
  ]);

  const standard=a=>{
    const m=mean(a),sd=Math.sqrt(mean(a.map(v=>(v-m)**2)));
    return {m,sd,out:a.map(v=>sd?(v-m)/sd:0)};
  };
  const batch=S=>[2,4,6,S.last];
  const samples=S=>[2,4,8,6,4,6,2,8].slice(0,S.size);
  const strip=a=>({B:chart(a,{sp:480/a.length,w:340/a.length,unit:16}),
    W:[{p:[[-250,30,mean(a)*16],[250,30,mean(a)*16]],tone:"bad",over:1}],V:[[230,0,200]]});
  const rowData=S=>S.which?[12,16,20]:[1,2,3];
  const norm=lesson("normalize","크기 맞추기","서로 다른 눈금으로 잰 값을 한눈에 비교해 봐요.","표준화 평균 표준편차 배치 정규화 층 정규화",
    {height:170,weight:60,last:8,size:2,test:0,which:0},[
    step("다른 단위","키와 몸무게를 그냥 더하면?",
      "서로 다른 자로 잰 두 값에 같은 가중치를 줬어요. 키를 cm로 쓰면 m로 쓸 때보다 숫자가 100배 커져요.",
      S=>explain(slide(S,"height","키",140,190,5,"cm")+GAP+slide(S,"weight","몸무게",40,90,5,"kg"),"같은 키도 m로 쓰면 "+S.height/100+"이에요. 단위에 따라 합에 미치는 힘이 달라져요."),
      S=>[["cm로 더하면",S.height+S.weight],["m로 더하면",fmt(S.height/100+S.weight),1]],
      S=>columns([S.height,S.weight],["키(cm)","몸무게(kg)"],1)),
    step("표준화","평균에서 몇 칸 떨어졌나요?",
      "키의 평균이 165cm, 한 칸인 <b>표준편차</b>가 10cm예요. 평균을 빼고 한 칸의 길이로 나누는 게 표준화예요.",
      S=>explain(slide(S,"height","키",140,190,5,"cm"),"("+S.height+" − 165) ÷ 10 = "+(S.height-165)/10+"이에요. 평균보다 작으면 음수예요."),
      S=>[["평균과 차이",S.height-165+"cm"],["표준화 값",(S.height-165)/10,1]],
      S=>({B:seq(11,i=>part("bar","tick"+i,(i-5)*45,0,{w:30,h:S.height===140+i*5?120:12,m:S.height===140+i*5?"sun":i===5?"acc":"steel"})),
        L:[-2,0,2].map(i=>({id:"s"+i,x:i*90,y:0,z:0,dy:58,text:String(i)}))}),
      "평균과 표준편차는 공부용 자료에서 구해서 시험용에도 그대로 써요."),
    step("묶음 평균","층 사이에도 눈금을 놓아요",
      "같은 뉴런이 자료 네 개에 낸 값이에요. <b>배치 정규화</b>는 한 묶음 안에서 평균과 분산을 구해 크기를 맞춰요.",
      S=>{const a=batch(S),q=standard(a);return explain(slide(S,"last","네 번째 값",4,12,1),a.join(", ")+"의 평균은 "+q.m+"예요. 맞춘 뒤 첫 값은 약 "+fmt(q.out[0])+"예요.");},
      S=>[["묶음 평균",mean(batch(S)),1],["표준편차",fmt(standard(batch(S)).sd)]],
      S=>strip(batch(S)),"빨간 선은 평균이에요. 여기선 분모에 더하는 작은 값과 뒤에서 곱하고 더하는 값은 생략했어요."),
    step("작은 묶음","둘만 뽑아도 대표가 될까요?",
      "여덟 값의 평균은 5예요. 앞에서 몇 개만 뽑았을 때 빨간 평균선이 어디에 놓이는지 보세요.",
      S=>explain(pickN("묶음 크기","size",[2,4,8],S.size,"개"),samples(S).join(", ")+"을 썼어요. 적게 뽑으면 누가 들어오느냐에 더 민감해요."),
      S=>[["표본 평균",mean(samples(S)),1],["5와 거리",Math.abs(5-mean(samples(S)))]],
      S=>strip(samples(S))),
    step("시험 눈금","옆 사람이 달라도 같은 점수",
      "시험 때는 보통 학습 중에 저장한 평균과 분산을 써요. 저장한 평균은 5, 표준편차는 2예요.",
      S=>explain(choose(S,"test","값 7의 짝",["1","5","9"]),"지금 둘의 평균은 "+(7+[1,5,9][S.test])/2+"예요. 저장한 눈금으로는 (7 − 5) ÷ 2 = 1이에요."),
      S=>[["저장한 평균",5],["맞춘 값",(7-5)/2,1]],
      S=>columns([7,[1,5,9][S.test],5],["나","짝","저장값"],20)),
    step("한 줄씩","한 자료 안에서 맞춰요",
      "한 자료의 여러 특징을 한 줄로 놓아요. 이 줄 안에서 평균과 분산을 구하는 게 <b>층 정규화</b>예요.",
      S=>explain(choose(S,"which","특징 한 줄",["1, 2, 3","12, 16, 20"]),"맞춘 뒤에는 두 줄 모두 "+standard(rowData(S)).out.map(fmt).join(", ")+"이 돼요."),
      S=>[["줄 평균",mean(rowData(S)),1],["표준편차",fmt(standard(rowData(S)).sd)]],
      S=>columns(rowData(S),["특징 가","특징 나","특징 다"],10),
      "llm 앱의 block 레슨에서 글 조각마다 특징을 맞추는 자리를 찾아보세요."),
    step("배우는 속도","한 걸음의 크기를 고르기 쉬워요",
      "한쪽은 살짝 움직여도 값이 크게 변하고 다른 쪽은 거의 안 변하면 한 걸음의 크기를 정하기 어려워요.",
      null,()=>[["목표","안정된 걸음"]],()=>route([chip(0,-200,"split"),chip(1,0,"gear","acc"),chip(2,200,"check","green")],["다른 크기","눈금 맞추기","다음 층"]),
      "크기를 맞추면 더 큰 걸음으로도 안정되게 배울 때가 있어요. 실제 속도는 같은 조건에서 검증해요.")
  ]);

  const stacks=(counts,names,opts=[])=>{
    const B=counts.map((v,i)=>photo(i,(i-(counts.length-1)/2)*210,{h:6*Math.ceil(v/5),...opts[i]}));
    return {B,L:B.map((b,i)=>under(b,names[i])),V:[[180,0,140]]};
  };
  const data=lesson("data-prep","배울 자료 준비하기","풍경 앨범으로 사진 분류 문제를 만들어요.","라벨 이름표 불균형 데이터 증강 자료 누수 학습 곡선",
    {tag:0,wrong:15,mountain:80,aug:0,turn:0,leak:0,count:1},[
    step("이름표","사진 뒤에 답을 적어요",
      "사진은 문제, <b>이름표</b>는 정답이에요. 사진 속 풍경에 맞는 이름표를 골라 붙여 보세요.",
      S=>explain(choose(S,"tag","이름표",["미정","산","바다"]),["산봉우리를 찾아보세요.","맞아요. 이 짝을 보고 산의 모양을 배워요.","물결이 없어요. 잘못 붙이면 엉뚱한 답을 배워요."][S.tag]),
      S=>[["이름표",["미정","산","바다"][S.tag],1]],
      S=>route([photo(0,-105),chip(0,105,["search","check","x"][S.tag],["steel","green","bad"][S.tag])],["원본",["미정","산","바다"][S.tag]])),
    step("틀린 답","답안지에 오타가 섞였어요",
      "사진 100장을 이름표대로 외웠어요. 같은 사진을 사람이 고쳐 둔 정답으로 채점하면 몇 장을 맞힐까요?",
      S=>explain(slide(S,"wrong","틀린 이름표 비율",0,50,5,"%"),"정확도는 "+(100-S.wrong)+" ÷ 100 = "+pct((100-S.wrong)/100)+"예요. 새 사진의 성적은 따로 재야 해요."),
      S=>[["맞힌 사진",100-S.wrong+"장",1]],
      S=>S.wrong?stacks([100-S.wrong,S.wrong],["일치 "+(100-S.wrong),"오류 "+S.wrong],[{},{sea:1}]):stacks([100],["일치 100"])) ,
    step("쏠림","한쪽 풍경만 많다면?",
      "사진 100장을 두 종류로 나눠요. 자주 보이는 이름만 찍어도 높은 점수를 얻는지 확인해 보세요.",
      S=>explain(slide(S,"mountain","산 사진",10,90,10,"장"),"많은 쪽만 찍으면 "+Math.max(S.mountain,100-S.mountain)+"%를 맞혀요. 종류별 성적도 살펴봐요."),
      S=>[["산",S.mountain+"장"],["바다",100-S.mountain+"장",1]],
      S=>stacks([S.mountain,100-S.mountain],["산","바다"],[{},{sea:1}])),
    step("사진 늘리기","한 장으로 여러 모습 만들기",
      "같은 산도 방향이나 햇빛에 따라 달라 보여요. 정답을 지키면서 공부용 사진에 변화를 주는 게 <b>자료 증강</b>이에요.",
      S=>explain(choose(S,"aug","바꿀 부분",["좌우 반전","자르기","밝게"]),["해가 반대편에 떠도 산이에요.","봉우리가 남도록 잘라요.","밝아져도 능선이 보여요."][S.aug]),
      S=>[["원본","1장"],["연습용","2장",1]],
      S=>stacks([1,1],["원본","변형"],[{},[{flip:1},{crop:1,w:112},{light:1}][S.aug]])),
    step("바뀐 의미","숫자 카드도 돌려 볼까요?",
      "이번에는 숫자 6을 알아보는 문제예요. 카드를 반 바퀴 돌려도 원래 이름표를 쓸 수 있을까요?",
      S=>explain(choose(S,"turn","회전",["그대로","180도"]),S.turn?"9처럼 보여요. 6이라는 이름표를 유지하려면 이 변형은 빼요.":"지금은 이름표 6과 그림이 맞아요."),
      S=>[["이름표","6"],["보이는 숫자",S.turn?9:6,1]],
      S=>stacks([1,1],["원본","연습용"],[{digit:"6"},{digit:S.turn?"9":"6"}])),
    step("새는 자료","시험지에 본 사진이 있어요",
      "공부용은 산 A예요. 시험 후보 B는 다른 바다 사진이고 C는 A를 뒤집었어요. <b>자료 누수</b>를 막으려면 무엇을 뺄까요?",
      S=>explain(choose(S,"leak","시험에서 빼기",["없음","B","C"]),S.leak===2?"맞아요. 원본별로 먼저 나눈 뒤 공부용만 늘려요.":"C의 해와 능선을 좌우로 바꿔 보세요. A와 같아요."),
      S=>[["시험 후보",S.leak?1:2,1]],
      S=>stacks([1,1,1],["공부 A",S.leak===1?"제외 B":"시험 B",S.leak===2?"제외 C":"시험 C"],[{}, {sea:1},{flip:1}])),
    step("더 모을까","사진을 두 배로 늘린 보람은?",
      "같은 검증 사진으로 채점했어요. 50장부터 두 배씩 늘리며 정확도가 얼마나 오르는지 보세요.",
      S=>explain(pickN("공부용 사진","count",[1,2,4],S.count,"배"),["50장에서 72%로 출발해요.","100장에서 82%로 10%p 올랐어요.","200장에서 84%예요. 틀린 풍경부터 찾아 더 모아 봐요."][Math.log2(S.count)]),
      S=>[["공부용",50*S.count+"장",1]],
      S=>columns([72,82,84],["50장","100장","200장"],2,[1,2,4].map(n=>n===S.count?"sun":"steel"),["72%","82%","84%"]),null,EX)
  ]);

  // 반복 횟수에 따른 예시 오차. 두 선의 높이는 같은 눈금으로 그려요.
  const curves=(train,valid,i)=>{
    // 등각 화면에서도 시간축이 수평이 되도록 두 좌표를 함께 옮겨요.
    const X=j=>-152+304*j/(train.length-1);
    const W=[train,valid].map((a,k)=>({p:a.map((v,j)=>[X(j),-X(j),v*13]),tone:k?"sun":"acc",over:1}));
    const B=train.map((_,j)=>part("bar","round"+j,X(j),-X(j),{w:24,d:24,h:6,m:j===i?"sun":"steel"}));
    W.unshift({p:[[X(i),-X(i),0],[X(i),-X(i),280]],tone:"mute"});
    return {B,W,L:[under(B[0],"처음"),under(B.at(-1),"끝")]};
  };
  const train=[19,14,10,7,5,4,3,2], valid=[21,16,12,10,9,11,14,17];
  const series=S=>valid.map((v,j)=>train[j]+(v-train[j])/Math.sqrt(S.amount));
  // 같은 시간대의 손님 수를 나머지 날의 평균으로 예측해요.
  const folds=S=>{
    const visitors=[21,25,18,26,22,19,23,28,24,20,27,17];
    return seq(S.folds,k=>{
      const group=visitors.filter((_,j)=>j%S.folds===k);
      const pred=mean(visitors.filter((_,j)=>j%S.folds!==k));
      return mean(group.map(v=>Math.abs(v-pred)));
    });
  };
  more(KEEP["overfit"],{init:{amount:1,diagnosis:0,folds:3,round:0},
    goals:[["두 곡선 읽기",0],["돌아가며 검증하기",1]],steps:[
    step("두 곡선","연습할수록 더 틀리나요?",
      "오른쪽으로 갈수록 더 오래 배워요. 끝에서 공부용 오차는 줄고 검증용은 커져요. 자료를 늘리면 틈이 좁아지는 예예요.",
      S=>explain(choose(S,"diagnosis","끝부분 진단",["과소적합","과적합"])+GAP+pickN("공부용 자료","amount",[1,4,9],S.amount,"배"),
        (S.diagnosis?"맞아요.":"두 선이 벌어져요.")+" 끝의 차이는 "+fmt(series(S)[7])+" − 2 = "+fmt(series(S)[7]-2)+"명이에요."),
      S=>[["공부용 끝","2명"],["검증용 끝",fmt(series(S)[7])+"명",1]],
      S=>curves(train,series(S),7),null,"청록은 공부용, 노랑은 검증용이에요. 차이를 자료 배수의 제곱근으로 나눈 예시예요."),
    step("k겹 검증","검증할 차례를 돌려요",
      "12일을 k묶음으로 나눠요. 한 묶음을 빼고 나머지 날의 평균으로 빠진 날의 손님 수를 맞혀요. 각 묶음이 한 번씩 검증용이 돼요.",
      S=>{const a=folds(S),i=S.round%a.length;return explain(pickN("묶음 수","folds",[3,4,6],S.folds,"겹")+GAP+act("nextFold","다음 묶음 검증"),
        (i+1)+"번째 묶음 "+12/a.length+"일의 평균 절대 오차는 "+a[i].toFixed(2)+"명이에요. 전체 점수는 각 묶음 오차의 평균이에요.");},
      S=>[["매번 공부",12-12/S.folds+"일"],["전체 평균 오차",mean(folds(S)).toFixed(2)+"명",1]],
      S=>({B:chart(folds(S),{sp:480/S.folds,w:330/S.folds,unit:30,tone:i=>i===S.round%S.folds?"sun":"acc"})}),
      null,"막대 높이는 묶음별 평균 절대 오차, 노랑은 지금 보는 묶음이에요. "+SIM)
  ],acts:{nextFold:S=>{S.round=(S.round+1)%S.folds;}}});

  const mask=S=>{const r=rng(12+S.draw);return seq(8,()=>r()>=S.drop/100);};
  const network=S=>{
    const a=mask(S),B=a.map((on,i)=>part("dl2Node","unit"+i,0,(i-3.5)*58,{st:on?"ok":"off"}));
    const src=chip(0,-260,"split"),dst=chip(1,260,"bolt");
    return {B:[src,...B,dst],L:[under(src,"입력"),under(dst,"출력")],
      W:a.flatMap((on,i)=>on?[{p:[[-230,0,20],[0,(i-3.5)*58,20],[230,0,20]],tone:"acc"}]:[])};
  };
  const scale=S=>1/(1-S.rate/100);
  const smooth=S=>[1-S.soft/100,S.soft/200,S.soft/200];
  const regul=lesson("regularize","외우지 못하게 막기","연습 점수와 새 문제 점수 사이의 틈을 줄여 봐요.","규제 L2 드롭아웃 조기 종료 레이블 스무딩 앙상블",
    {strength:2,drop:50,draw:0,rate:50,stop:7,soft:10,models:4,issue:0},[
    step("벌점","큰 가중치에 무거운 추를 달아요",
      "가중치 4에 <b>L2 벌점</b>을 줘요. 벌점은 세기 × 가중치² ÷ 2예요. 벌점만 보고 한 걸음을 0.1만큼 옮겨요.",
      S=>explain(slide(S,"strength","세기",0,5,1),"벌점의 기울기는 "+4*S.strength+"예요. 4 − 0.1 × "+4*S.strength+" = "+fmt(4-.4*S.strength)+"가 남아요."),
      S=>[["벌점",S.strength*4**2/2,1]],
      S=>columns([4,4-.4*S.strength],["처음","한 걸음 뒤"],45)),
    step("잠깐 끄기","매번 다른 동료와 연습해요",
      "연습 때 뉴런의 출력을 무작위로 끄는 <b>드롭아웃</b>이에요. 특정 동료에게만 기대기 어려워져요.",
      S=>explain(slide(S,"drop","꺼질 확률",0,75,25,"%")+GAP+act("redraw","다시 뽑기"),"회색 ×는 쉬는 뉴런이에요. 매번 정확히 같은 개수가 꺼질 필요는 없어요."),
      S=>[["켜짐",mask(S).filter(Boolean).length+" / 8",1]],network),
    step("배율","시험 때는 전부 켜요",
      "평소 출력이 1인 뉴런이에요. 연습 때 켜진 출력을 <b>살아남을 확률의 역수</b>만큼 키우면 평균이 1로 맞아요.",
      S=>explain(slide(S,"rate","꺼질 확률",0,75,25,"%"),"켜질 확률 "+pct(1-S.rate/100)+"에 "+fmt(scale(S))+"배를 적용해요. 시험 때는 그대로 1배예요."),
      S=>[["연습 배율",fmt(scale(S)),1],["평균 출력",fmt((1-S.rate/100)*scale(S))]],
      S=>columns([scale(S),1],["연습 중 켜짐","시험"],48),
      "이 방식에서는 시험 때 다시 배율을 곱하지 않아요."),
    step("멈출 때","어느 때의 그물을 보관할까요?",
      "연습 도중에 그물을 저장했어요. 노란 검증 오차가 가장 낮은 곳을 찾아 그때의 그물을 골라 보세요.",
      S=>explain(slide(S,"stop","저장한 시점",1,8,1,"회"),valid[S.stop-1]===Math.min(...valid)?"맞아요. 5회 뒤에는 연습 오차만 더 줄어요.":"노란 선이 더 낮은 곳이 있어요."),
      S=>[["공부용",train[S.stop-1]],["검증용",valid[S.stop-1],1]],
      S=>curves(train,valid,S.stop-1),"검증 오차가 한동안 나아지지 않으면 멈추는 방법을 조기 종료라고 해요.","청록은 공부용, 노랑은 검증용 오차예요. "+EX),
    step("부드러운 답","정답의 몫을 살짝 나눠요",
      "세 후보 중 정답에 준 100%에서 조금 덜어 나머지 둘에 나눠요. <b>이름표 평활화</b>로 지나친 확신을 줄이려는 거예요.",
      S=>explain(slide(S,"soft","나눌 몫",0,20,4,"%"),"목표 확률은 "+smooth(S).map(pct).join(", ")+"예요. 합은 100%로 같아요."),
      S=>[["정답 몫",pct(smooth(S)[0]),1]],
      S=>columns(smooth(S),["정답","후보 나","후보 다"],200,["sun","steel","steel"],smooth(S).map(pct))),
    step("함께 예측","여럿의 평균은 덜 흔들려요",
      "예측을 모으는 <b>앙상블</b>이에요. 오차가 서로 독립이고 표준편차가 각각 6이면 평균의 표준편차는 6 ÷ √개수예요.",
      S=>explain(pickN("모델 수","models",[1,4,9,16],S.models,"개"),"흔들림이 처음의 "+pct(1/Math.sqrt(S.models))+" 남아요. 비슷하게 틀리면 효과가 작아요."),
      S=>[["평균의 표준편차",6/Math.sqrt(S.models),1]],
      S=>columns([6,6/Math.sqrt(S.models)],["하나","평균"],32)),
    step("먼저 할 일","오차의 모양부터 살펴봐요",
      "옷이 이미 작은데 더 줄이면 불편하겠죠. 규제를 더하기 전에 공부용과 검증용 오차가 어떻게 변했는지 확인해요.",
      S=>explain(choose(S,"issue","두 오차",["둘 다 큼","검증만 상승"]),S.issue?"검증이 가장 좋을 때를 저장해요. 그다음 벌점 세기를 바꿔 비교해요.":"공부용도 못 맞혀요. 자료와 학습 과정을 살피고 규제가 너무 센지 확인해요."),
      S=>[["먼저 확인",S.issue?"저장 시점":"학습 상태",1]],
      S=>S.issue?curves(train,valid,4):curves(train.map(v=>15+v/4),valid.map(v=>16+v/4),7),null,"청록은 공부용, 노랑은 검증용 오차예요. "+EX)
  ],{redraw:S=>{S.draw++;}});

  // 앞 다섯 통은 실제 스팸, 뒤 다섯 통은 일반 편지예요.
  const scores=[95,85,70,55,30,75,45,35,20,5];
  const counts=S=>{
    const a=[0,0,0,0];
    scores.forEach((v,i)=>{a[(i<5?0:2)+(v>=S.cut?0:1)]++;});
    return a;
  };
  const stats=S=>{
    const [tp,fn,fp,tn]=counts(S);
    return {tp,fn,fp,tn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn)};
  };
  const grid=(a,focus=[])=>({
    B:a.map((n,i)=>part("dl2Cell","cell"+i,i%2?92:-92,i<2?-76:76,
      {n,text:["스팸 → 스팸","스팸 → 일반","일반 → 스팸","일반 → 일반"][i],
       m:focus.length&&!focus.includes(i)?"steel":i===0||i===3?"green":"sun",h:focus.includes(i)?36:16})),
  });
  const matrixKey="실제 종류 → 예측 순서예요. 초록은 정답, 노랑은 실수예요.";
  const marked=S=>seq(4,i=>Number(i===S.actual*2+S.pred));
  const metrics=lesson("metrics","정확도만 보면 안 돼요","스팸함에 잘못 들어간 편지와 놓친 스팸을 따로 세어 봐요.","헷갈림 표 혼동 행렬 정밀도 재현율 문턱 F1",
    {actual:0,pred:1,rare:5,cut:50,cost:0},[
    step("네 칸","편지 한 통을 어디에 넣을까요?",
      "분실물 장부처럼 실제 종류와 예측을 함께 적어요. 두 가지씩 짝지으면 네 칸짜리 <b>헷갈림 표</b>가 돼요.",
      S=>explain(choose(S,"actual","실제",["스팸","일반"])+GAP+choose(S,"pred","예측",["스팸","일반"]),
        S.actual===S.pred?"맞힌 편지예요. 초록 칸에 1을 적어요.":S.actual?"일반 편지를 스팸으로 잘못 막았어요.":"스팸을 놓쳐 받은편지함으로 갔어요."),
      S=>[["결과",S.actual===S.pred?"정답":"실수",1]],
      S=>grid(marked(S)),null,matrixKey),
    step("높은 점수","스팸을 하나도 못 찾아도?",
      "편지 100통을 전부 일반으로 분류해요. <b>정확도</b>는 전체 중 맞힌 몫이에요. 스팸이 드물수록 어떻게 될까요?",
      S=>explain(slide(S,"rare","실제 스팸",1,20,1,"통"),"일반 "+(100-S.rare)+"통을 맞혀 정확도는 "+pct((100-S.rare)/100)+"예요. 스팸은 한 통도 못 잡았어요."),
      S=>[["놓친 스팸",S.rare+"통",1]],S=>grid([0,S.rare,0,100-S.rare],[1,3]),null,matrixKey),
    step("정밀도","스팸함을 믿어도 될까요?",
      "이제 스팸과 일반이 다섯 통씩이에요. 점수가 문턱 이상이면 막아요. 막은 편지 중 진짜 스팸의 몫이 <b>정밀도</b>예요.",
      S=>{const a=stats(S);return explain(slide(S,"cut","문턱",10,90,5), "진짜 스팸 "+a.tp+" ÷ 막은 편지 "+(a.tp+a.fp)+" = "+pct(a.precision)+"예요.");},
      S=>[["정밀도",pct(stats(S).precision),1]],
      S=>grid(counts(S),[0,2]),null,"색이 있는 두 칸은 스팸으로 예측한 편지예요. "+SIM),
    step("재현율","스팸을 얼마나 찾아냈나요?",
      "이번에는 실제 스팸 다섯 통만 따라가요. 그중 스팸함에 잘 들어간 몫을 <b>재현율</b>이라고 해요.",
      S=>{const a=stats(S);return explain(slide(S,"cut","문턱",10,90,5),"잡은 스팸 "+a.tp+" ÷ 실제 스팸 "+(a.tp+a.fn)+" = "+pct(a.recall)+"예요.");},
      S=>[["놓침",stats(S).fn+"통"],["재현율",pct(stats(S).recall),1]],
      S=>grid(counts(S),[0,1]),null,"색이 있는 두 칸은 실제 스팸이에요. "+SIM),
    step("문턱 이동","막는 기준을 바꿔 봐요",
      "빨간 선에 닿거나 넘는 편지를 막아요. 앞 다섯 막대는 스팸, 뒤 다섯은 일반이에요. 75에서 80으로 옮겨 보세요.",
      S=>explain(slide(S,"cut","문턱",10,90,5),"일반 "+stats(S).fp+"통을 잘못 막고 스팸 "+stats(S).fn+"통을 놓쳐요. 문턱을 높이면 막는 편지가 줄거나 그대로예요."),
      S=>[["정밀도",pct(stats(S).precision)],["재현율",pct(stats(S).recall),1]],
      S=>({B:chart(scores,{sp:52,unit:2,tone:i=>scores[i]<S.cut?"steel":i<5?"acc":"sun"}),
        W:[{p:[[-265,30,S.cut*2],[265,30,S.cut*2]],tone:"bad",over:1}]}),null,"회색은 통과, 청록은 잡은 스팸, 노랑은 잘못 막은 일반 편지예요."),
    step("F1","두 점수를 하나로 모아요",
      "<b>F1</b>은 정밀도와 재현율의 조화평균이에요. 둘을 곱해 두 배로 만들고 두 값의 합으로 나눠요.",
      S=>{const a=stats(S);return explain(slide(S,"cut","문턱",10,90,5),
        "편지 수로는 2 × "+a.tp+" ÷ (2 × "+a.tp+" + "+a.fp+" + "+a.fn+") ≈ "+fmt(a.f1)+"이에요.");},
      S=>[["F1",fmt(stats(S).f1),1]],
      S=>{const a=stats(S),v=[a.precision,a.recall,a.f1];return columns(v,["정밀도","재현율","F1"],186,["acc","sun","green"],v.map(pct));},
      "둘 중 작은 값이 점수를 끌어내려요. 표시한 백분율은 반올림했어요."),
    step("실수의 값","어떤 실수가 더 걱정되나요?",
      "잘못 막은 중요한 편지와 그냥 지나간 광고의 무게는 다를 수 있어요. 실제로 쓰일 곳부터 살펴봐요.",
      S=>explain(choose(S,"cost","쓰이는 곳",["스팸함","병 검사"]),S.cost?"검사 결과를 의사가 다시 확인해요.":"중요한 편지를 잘못 막는 게 걱정이라면 정밀도를 살피고 스팸함도 확인해요."),
      S=>[["다시 확인",S.cost?"의사":"받는 사람",1]],
      S=>route([part(S.cost?"doc":"mail","item",-175,0,{w:82,h:70}),chip(0,0,"search"),part("person","human",175,0,{h:88})],
        [S.cost?"검사 결과":"편지","확인",S.cost?"의사":"받는 사람"]))
  ]);
  return [init,norm,data,regul,metrics];
})();

