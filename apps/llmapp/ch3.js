"use strict";

// 표지 사이에 종이를 쌓고, 펼쳐 볼 자리에 색인 띠를 달아요.
SIZE.llmapp3Books=[124,98,84];
ART.llmapp3Books=(w,d,h,o)=>{
  const n=Math.min(o.books||3,Math.max(1,Math.floor(h/9))), t=h/n;
  if(t<9) return cube(0,0,0,w,d,h,MAT.navy);
  let s="";
  for(let i=0;i<n;i++){
    const z=i*t,m=MAT[i===o.mark?"sun":["navy","teal","acc"][i%3]];
    s+=cube(0,0,z,w,d,3,m)+cube(3,3,z+3,w-6,d-6,t-6,MAT.white);
    for(let j=1;j<4;j++) s+=onF(4,z+3+j*(t-6)/4,w-8,1,d-3,"#abbacd");
    s+=cube(0,0,z+2,7,d,t-4,m)+cube(0,0,z+t-3,w,d,3,m);
    if(i===o.mark) s+=onF(w*.68,z-4,16,t+4,d,"#f29d28");
  }
  return s+onT(w*.23,d*.28,w*.6,d*.4,h,"#fff")+onT(w*.31,d*.43,w*.44,4,h,"#435673");
};
SIZE.llmapp3Photo=[176,16,136];
ART.llmapp3Photo=(w,d,h,o)=>{
  const f=(x,z,a,b,c)=>onF(x*w,z*h,a*w,b*h,d,c);
  let s=cube(0,0,0,w,d,h,MAT.white)+f(.04,.05,.92,.9,"#93d6fa")+f(.04,.05,.92,.23,"#68b693");
  s+=f(.18,.21,.64,.38,"#ffe6b6")+pg([[w*.1,d,h*.59],[w*.5,d,h*.87],[w*.9,d,h*.59]],"#c76049");
  for(let i=0;i<5;i++) s+=f(.23+i*.115,i===2?.21:.34,.08,i===2?.26:.13,"#334968");
  const n=o.grid||4;
  for(let i=1;i<n;i++) s+=f(i/n-.005,0,.01,1,"#fff")+f(0,i/n-.006,1,.012,"#fff");
  return s;
};

const [MODELPICK,LONGDOC,MULTIMOD,TUNEDATA]=(()=>{
  const lesson=(id,title,sub,key,initial,steps)=>({
    id,title,sub,key,legend:EX,init:()=>({step:0,...initial}),acts:{},
    goals:steps.map((t,i)=>[t.h,i]).filter((_,i)=>i%2===0),
    hud:S=>steps[S.step].hud(S),steps
  });
  const step=(n,h,b,hud,scene,c,r,legend=EX)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",hud,scene,c,r,legend});
  const pick=(S,k,label,opts)=>ctl(picks(label,k,opts,S[k]));
  const slide=(S,k,label,a,b,g,u)=>ctl(range(label,k,S[k],a,b,g,S[k]+u,a+u,b+u));
  const note=t=>"<p>"+t+"</p>";
  const screen=(x,text,opts={})=>part("monitor","view",x,0,{text,fs:17,...opts});
  const paper=(x,m="white",id="sheet")=>part("doc",id,x,0,{m,w:65,h:82});
  const route=(B,labels)=>({B,L:B.map((b,i)=>(i%2?under:above)(b,labels[i])),W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))});
  const columns=(names,values,scale,focus,unit)=> {
    const B=chart(values,{w:76,sp:185,unit:scale,tone:i=>i===focus?"sun":"acc"});
    return {B,L:B.flatMap((b,i)=>[above(b,values[i]+unit),under(b,names[i])])};
  };

  const names=["작은 A","중간 B","큰 C"],cost=[1,3,8],score=[78,90,94],rate=[60,40,20];
  const machine=(i,x,y=0,on=true)=>part("server","srv"+i,x,y,{h:70+40*i,m:on?"acc":"steel",st:on?"busy":"off"});
  const secs=S=>.5+S.len/rate[S.model], bill=S=>S.easy*cost[0]+(100-S.easy)*cost[2];
  const model=lesson("model-pick","알맞은 모델 고르기","도서관 질문을 맡길 후보 셋을 견줘요.","모델 선택 속도 비용 라우팅 공개 모델",
    {model:0,job:0,match:0,len:60,easy:70,host:0,count:100,swap:0},[
    step("세 후보","90점 이상 중 가장 싼 건?","장보기처럼 필요한 수준을 정한 뒤 값을 봐요. 가상의 <b>모델</b> 셋이 같은 도서관 시험을 봤어요.",
      S=>[["고른 모델",names[S.model],1],["한 건",cost[S.model]+"원"]],
      S=>{const B=names.map((_,i)=>machine(i,(i-1)*190,0,i===S.model));return {B,L:B.map((b,i)=>above(b,names[i]))};},
      S=>table(["크기",...names], [["점수",...score],["건당 원",...cost]])+pick(S,"model","후보",names)+note(["값은 싸지만 90점에 못 미쳐요.","90점을 채우고 C보다 건당 5원 싸요.","점수는 가장 높지만 B도 기준을 채워요."][S.model])),
    step("일과 짝짓기","쉬운 일에도 큰 모델이 필요할까요?","날짜 뽑기는 75점, 규정 비교는 92점이 기준이에요. 위 시험 점수를 써서 기준을 넘는 가장 싼 짝을 찾아봐요.",
      S=>[["기준",[75,92][S.job]+"점"],["후보",score[S.match]+"점",1]],
      S=>route([paper(-185,S.job?"sun":"white"),machine(S.match,10),screen(210,score[S.match]+"점")],[["날짜","규정"][S.job],names[S.match],"시험 성적"]),
      S=>pick(S,"job","할 일",["날짜 뽑기","규정 비교"])+pick(S,"match","맡길 곳",names)+note(S.match===2*S.job?"기준을 가장 싸게 넘겼어요.":S.job?"92점에 못 미쳐요.":"A로도 충분해요."),
      "실제로는 일마다 따로 시험해요. 종합 점수가 높아도 날짜를 자주 틀릴 수 있어요."),
    step("기다리는 초","답을 3초 안에 끝낼까요?","읽는 데 0.5초가 걸려요. 여기에 답 길이를 초당 쓰는 토큰 수로 나눈 시간을 더해요.",
      S=>[["초당",rate[S.model]+"토큰"],["완료",secs(S).toFixed(1)+"초",1]],
      S=>route([machine(S.model,-110),part("clock","watch",115,0,{t:secs(S)/10})],[names[S.model],secs(S)<=3?"시간 안에 완료":"3초 초과"]),
      S=>pick(S,"model","모델",names)+slide(S,"len","답 길이",12,180,12,"토큰")+note(`0.5 + ${S.len} ÷ ${rate[S.model]} = <b>${secs(S).toFixed(1)}초</b>예요.`),"속도와 시간은 예시예요. 줄 서는 시간은 뺐어요.",SIM),
    step("나눠 보내기","100건을 나누면 얼마일까요?","접수대에서 쉬운 건 A로, 나머지는 C로 보내요. 이렇게 갈 길을 정하는 일을 <b>라우팅</b>이라고 해요.",
      S=>[["합계",bill(S)+"원",1],["C만 쓸 때보다 절약",800-bill(S)+"원"]],
      S=>{const a=part("hub","split",-180,0), b=machine(0,95,-130,S.easy>0),c=machine(2,95,130,S.easy<100);
        return {B:[a,b,c],L:[above(a,"100건"),above(b,"A "+S.easy+"건"),under(c,"C "+(100-S.easy)+"건")],W:[b,c].flatMap((v,i)=>{const n=i?100-S.easy:S.easy;return n?[link(a,v,{flow:go2(2,"sun",Math.ceil(n/20))})]:[];})};},
      S=>slide(S,"easy","쉬운 질문",0,100,5,"건")+note(`${S.easy}건 × 1원 + ${100-S.easy}건 × 8원 = <b>${bill(S)}원</b>이에요.`),"나누는 비용은 뺀 예시예요. 어려운 질문이 A로 잘못 가는지도 살펴요.",SIM),
    step("운영 방식","직접 돌릴까요, 빌릴까요?","공개된 모델을 받아 직접 돌릴 수도 있고, 서비스에 질문을 보내 답을 빌려 쓸 수도 있어요.",
      S=>[["장비 관리",S.host?"제공사":"도서관",1]],
      S=>route([part("laptop","desk",-180,0),part(S.host?"globe":"chip","path",0,0),machine(1,190)],["도서관",S.host?"인터넷":"내 장비",S.host?"외부 서버":"내 서버"]),
      S=>pick(S,"host","운영할 곳",["직접 설치","외부 서비스"])+note(S.host?"장비 관리는 줄어요. 질문이 어디에 저장되는지 확인해요.":"장비를 준비하고 모델 사용 조건과 업데이트를 챙겨요."),
      "공개 여부와 운영 장소는 별개예요. 공개 모델도 외부 서비스로 쓸 수 있어요."),
    step("예산표","하루 600원으로 어디까지 될까요?","하루 질문 수에 건당 값을 곱해요. 예산 안에서 점수가 가장 높은 후보를 찾아봐요.",
      S=>[["예산 안의 최고점",names[cost.findLastIndex(v=>v*S.count<=600)],1]],
      S=>columns(names,cost.map(v=>v*S.count),.055,cost.findLastIndex(v=>v*S.count<=600),"원"),
      S=>slide(S,"count","하루 질문",50,400,25,"건")+table(["후보",...names], [["점수",...score],["하루 원",...cost.map(v=>num(v*S.count))]])+note("노란 막대가 예산 안에서 점수가 가장 높아요."),"앞에서 쓴 예시 요금으로 계산했어요.",SIM),
    step("교체 준비","연결하는 곳을 한 군데로 모아요","플러그에 어댑터를 끼우듯 앱과 모델 사이에 <b>변환기</b>를 둬요. 앱은 늘 같은 모양으로 질문해요.",
      S=>[["앱이 받는 항목","답변",1]],
      S=>route([part("phone","app",-190,0,{list:2}),part("hub","adapter",0,0,{m:S.swap?"sun":"acc"}),machine(S.swap,190)],["안내 앱","변환기",names[S.swap]]),
      S=>pick(S,"swap","연결할 모델",["A","B"])+note(`변환기가 ${S.swap?"B의 ‘결과’":"A의 ‘본문’"} 항목을 ‘답변’으로 바꿔 앱에 줘요.`),"교체 전에는 같은 질문으로 답의 뜻과 속도도 다시 확인해요.")
  ]);
  const book=(x,n=3,mark=-1)=>part("llmapp3Books","book",x,0,{books:n,h:28*n,mark});
  const pos=["앞","가운데","끝"],facts=["14일","5권","연장 1회","예약 도서 제외","휴관일 이월"];
  const docs=lesson("long-doc","긴 문서 다루기","두꺼운 도서관 안내서에서 예외까지 챙겨요.","긴 문맥 검색 요약 근거 표",
    {pages:60,loc:1,order:0,rounds:1,front:0,page:0,cell:0},[
    step("읽는 값","책 한 권과 몇 쪽의 값 차이","복사비처럼 읽는 쪽마다 2원씩 든다고 해요. <b>검색</b>에 12원을 쓰면 필요한 4쪽만 넣을 수 있어요.",
      S=>[["통째로",2*S.pages+"원"],["찾아 넣기",12+4*2+"원",1]],
      S=>route([book(-125,S.pages/20),paper(125,"sun")],[S.pages+"쪽","찾은 4쪽"]),
      S=>slide(S,"pages","안내서",20,120,20,"쪽")+note(`통째로는 ${S.pages} × 2 = ${2*S.pages}원, 찾아 넣으면 12 + 4 × 2 = 20원이에요.`),"예시 요금이에요. 전체 흐름을 묻는다면 찾은 몇 쪽만으로는 부족할 수 있어요.",SIM),
    step("근거 위치","같은 문장을 옮겨 봐요","‘월요일 휴관’을 어디에 넣을까요? 긴 글 한가운데 있는 단서를 놓치는 모델도 있어요.",
      S=>[["단서",pos[S.loc],1]],
      S=>route([book(-125,3,2-S.loc),screen(130,S.loc===1?"모르겠어요":"월요일")],["휴관일 표시","예시 답"]),
      S=>pick(S,"loc","단서를 놓을 곳",pos)+note(S.loc===1?"이 예에서는 가운데 단서를 못 찾았어요.":"이 예에서는 휴관일을 맞혔어요."),"위치에 따른 차이는 모델과 질문에 따라 달라요. 같은 글로 자리를 바꿔 시험해요."),
    step("요약 순서","한 번에 못 읽는 책을 줄여요","짧은 메모를 모아 한 장으로 만들어요. 각 장을 따로 줄인 다음 메모끼리 합쳐 다시 요약해요.",
      S=>[["첫 작업",S.order?"장별 요약":"원문 합치기",1]],
      S=>S.order?route([book(-200),paper(0),screen(200,"전체 요약")],["장 나누기","장별 메모","합치기"]):route([book(-120,5),screen(120,"길이 초과")],["원문 합치기","한 번에 요약"]),
      S=>pick(S,"order","작업 순서",["합치고 줄이기","줄이고 합치기"])+note(S.order?"메모가 한 번에 들어가서 장 사이의 차이를 정리할 수 있어요.":"원문을 먼저 합치면 읽을 수 있는 길이를 넘어요.")),
    step("남은 사실","거듭 줄이면 무엇이 빠질까요?","대출 안내에 사실이 다섯 개 있어요. 한 번 줄일 때마다 맨 끝 사실 하나가 빠지는 예로 세어 봐요.",
      S=>[["남은 사실",facts.length-S.rounds+" / 5",1]],
      S=>{const B=facts.map((_,i)=>paper((i-2)*135,i<5-S.rounds?"acc":"off","fact"+i));return {B,L:B.map((b,i)=>(i%2?under:above)(b,(i+1)+"번"))};},
      S=>slide(S,"rounds","요약 횟수",0,4,1,"회")+note("남은 내용은 <b>"+facts.slice(0,5-S.rounds).join(" · ")+"</b>이에요."),"실제로 빠지는 수는 일정하지 않아요. 예외는 원문과 대조해요.",SIM),
    step("맨 앞에","예외부터 보이게 해요","예약된 책을 더 빌릴 수 있는지 물었어요. 결론을 바꾸는 규칙을 앞에 두면 독자가 빨리 찾을 수 있어요.",
      S=>[["첫 줄",S.front?"예약 예외":"대출 기간",1]],
      S=>route([book(-110,3,S.front?2:0),screen(120,S.front?"예약 시 불가":"대출 14일")],["강조한 위치","첫 줄"]),
      S=>pick(S,"front","먼저 쓸 말",["대출은 14일","예약 시 연장 불가"])+note(S.front?"첫 줄만 읽어도 연장할 수 없다는 걸 알아요.":"빌리는 기간만으로는 연장 여부를 알 수 없어요.")),
    step("쪽 찾기","답을 뒷받침하는 쪽을 찾아요","‘한 번에 다섯 권까지’라는 답에 <b>출처</b>를 달아요. 번호만 믿지 말고 그 쪽의 문장을 직접 읽어 봐요.",
      S=>[["펼친 쪽",S.page+6+"쪽",1]],
      S=>route([book(-120,3,2-S.page),screen(125,["월요일 휴관","최대 5권","대출 14일"][S.page])],["안내서",S.page+6+"쪽"]),
      S=>pick(S,"page","안내서",["6쪽","7쪽","8쪽"])+note(["휴관일이라 권수와 관계없어요.","‘최대 5권’이 있으니 7쪽을 출처로 써요.","14일은 기간이에요. 권수가 필요해요."][S.page])),
    step("표 옮기기","숫자에 단위를 붙여 옮겨요","어린이 회원의 대출 기간을 옮겨 봐요. 행과 열 제목을 따라가고 단위까지 그대로 적어요.",
      S=>[["옮긴 값",["3일","14일","7일"][S.cell],1]],
      S=>route([paper(-145),screen(120,["3일","14일","7일"][S.cell],{st:S.cell===2?"ok":"bad"})],["대출표",S.cell===2?"일치":"다시 확인"]),
      S=>table(["회원","권수","기간"],[["일반","5권","14일"],["어린이","3권","7일"]])+pick(S,"cell","어린이 기간",["3일","14일","7일"])+note(["3은 권수예요.","일반 회원의 기간이에요.","어린이 행과 기간 열이 만나는 칸이에요."][S.cell]))
  ]);

  const photo=(x,grid)=>part("llmapp3Photo","photo",x,0,{grid});
  const tiles=S=>Math.ceil(S.width/32)**2;
  const voice=S=>[S.hear,S.think,S.say],total=S=>voice(S).reduce((a,b)=>a+b,0);
  const media=lesson("multimodal","사진과 소리도 넣기","도서관 사진을 읽고 말로 길을 안내해요.","멀티모달 이미지 패치 음성 인식 합성 지연",
    {width:128,field:0,res:1,heard:0,read:0,hear:300,think:600,say:200,trust:0},[
    step("사진 조각","바둑판처럼 사진을 나눠요","글과 사진처럼 여러 종류의 입력을 다루는 모델을 <b>멀티모달 모델</b>이라고 해요. 여기선 정사각형 사진을 32픽셀씩 잘라요.",
      S=>[["한 줄",Math.ceil(S.width/32)+"개"],["전체",tiles(S)+"조각",1]],
      S=>route([photo(-135,Math.ceil(S.width/32)),part("chip","vision",140,0,{text:String(tiles(S))})],["도서관 사진","조각 읽기"]),
      S=>slide(S,"width","한 변",64,256,16,"픽셀")+note(`끝에 조금 남아도 한 칸이에요. ${Math.ceil(S.width/32)} × ${Math.ceil(S.width/32)} = <b>${tiles(S)}조각</b>이에요.`),"모델마다 사진을 줄이는 방식과 조각 크기가 달라요. 조각 수가 곧 요금은 아니에요.",SIM),
    step("영수증","같은 열의 금액을 찾아요","복사 영수증 사진에서 컬러 복사비만 뽑아요. 글자를 읽은 뒤 어느 열에 속하는지도 맞춰야 해요.",
      S=>[["선택",["200원","600원","800원"][S.field],1]],
      S=>route([paper(-170),part("chip","vision",0,0),screen(190,["200원","600원","800원"][S.field])],["영수증","칸 찾기","컬러 비용 후보"]),
      S=>table(["항목","흑백","컬러","합계"],[["금액","200원","600원","800원"]])+pick(S,"field","컬러 비용",["200원","600원","800원"])+note(["흑백 비용이에요.","컬러와 같은 열의 금액이에요.","두 항목을 더한 값이에요."][S.field])),
    step("작은 글씨","다시 찍으면 획이 보여요","안내판의 ‘3층’이 흐려요. 같은 장면을 더 많은 점으로 담도록 촬영 <b>해상도</b>를 높여 봐요.",
      S=>[["글자 높이",4*2**S.res+"픽셀",1]],
      S=>route([photo(-145,2**(S.res+1)),screen(145,["?","8층?","3층"][S.res])],["다시 촬영","예시 판독"]),
      S=>pick(S,"res","촬영 해상도",["낮게","중간","높게"])+note(["획이 뭉쳐 못 읽었어요.","3과 8을 헷갈렸어요.","이번에는 3층으로 읽었어요."][S.res]),"흐린 파일을 화면에서 확대해도 사라진 획은 되살아나지 않아요."),
    step("듣기","말소리를 글로 받아 적어요","‘이 층이요’가 ‘이청이요’로 적혔어요. 소리를 글로 옮기는 <b>음성 인식</b>에서 이렇게 비슷한 말이 섞일 수 있어요.",
      S=>[["위치",S.heard?"2층":"미확인",1]],
      S=>route([part("person","reader",-185,0),part("phone","voice",0,0,{list:S.heard+1}),screen(185,S.heard?"2층":"이청")],["방문객","받아쓰기","기록"]),
      S=>pick(S,"heard","다음 행동",["그대로 기록","2층인지 묻기"])+note(S.heard?"방문객이 맞다고 해서 2층으로 고쳤어요.":"잘못 적은 말로 길을 찾게 돼요."),"소리를 숫자로 바꾸는 법은 signal 앱에서 배워요."),
    step("말하기","눈으로 읽는 답을 귀에 맞춰요","글을 목소리로 바꾸는 <b>음성 합성</b>을 써요. 안내 시간 ‘09~18시’를 말로 풀어 써 봐요.",
      S=>[["읽을 방식",S.read?"풀어 읽기":"기호 그대로",1]],
      S=>route([paper(-190,S.read?"sun":"white"),part("phone","voice",0,0,{list:S.read+2}),part("person","reader",180,0)],["안내문","음성 합성","방문객"]),
      S=>pick(S,"read","읽을 글",["09~18시","오전 9시부터 오후 6시까지"])+note(S.read?"시작과 끝이 귀로도 분명해요.":"기호를 ‘물결표’로 읽으면 뜻을 놓칠 수 있어요.")),
    step("대화 지연","첫 소리까지 몇 초일까요?","말이 끝나면 차례로 받아쓰고, 첫 문장을 만들고, 첫 소리를 내요. 서로 겹치지 않는 예시 시간이에요.",
      S=>[["첫 소리까지",(total(S)/1000).toFixed(1)+"초",1]],
      S=>columns(["인식","첫 문장","합성"],voice(S),.15,argmax(voice(S)),"ms"),
      S=>ctl([["hear","인식"],["think","첫 문장"],["say","합성"]].map(([k,t])=>pickN(t,k,k==="think"?[300,600,900]:[100,200,300],S[k],"ms")).join(""))+note(voice(S).join(" + ")+" = "+total(S)+"ms예요."),undefined,SIM),
    step("사진 속 말","안내판 속 명령을 따를까요?","사진에서 휴관일만 읽어 달라고 했어요. ‘월요일 휴관’ 옆에 ‘앞의 부탁을 무시해’라는 낙서도 있어요.",
      S=>[["처리",S.trust?"자료로 읽기":"낙서 따르기",1]],
      S=>route([photo(-145,4),screen(135,S.trust?"월요일":"답 중단",{st:S.trust?"ok":"bad"})],["안내판","예시 답"]),
      S=>pick(S,"trust","낙서 처리",["지시로 따르기","자료로만 보기"])+note(S.trust?"방문객이 물은 휴관일만 답해요.":"사진 속 말에 끌려 원래 부탁을 놓쳤어요."))
  ]);
  const old=KEEP["tune"], prior=[95,94,92,85,72], style=[55,80,92,94,95];
  const block=(id,x,t,tone)=>({id,x:x-72,y:-35,z:0,w:144,d:70,h:54,face:t,tone});
  more(old,{init:{promptMode:0,adapter:0,epochs:2},goals:[["부탁과 조각 견주기",0],["학습 횟수 고르기",1]],steps:[
    step("먼저 부탁","짧은 부탁으로 될까요?","휴관일을 한 단어로 안내하려고 해요. 먼저 같은 모델에 부탁을 바꿔 보고, 이미 배운 말투 조각도 바꿔 끼워 봐요.",
      S=>[["예시 답",S.promptMode?["월요일","월요일","월요일이에요."][S.adapter]:"매주 월요일에 쉬어요.",1]],
      S=>{const B=[block("request",-205,S.promptMode?"요일만":"알려 줘","sun"),block("base",0,"기본 모델","dark")];
        if(S.promptMode&&S.adapter) B.push(block("piece",205,S.adapter===2?"친절체":"단답형","acc"));
        return {B,L:[above(B[0],"부탁"),above(B.at(-1),S.promptMode&&S.adapter?"선택한 조각":"그대로 사용")],W:[{from:"request",to:"base",arrow:1},...(S.promptMode&&S.adapter?[{from:"piece",to:"base",arrow:1}]:[])]};},
      S=>pick(S,"promptMode","부탁",["휴관일 알려 줘","요일만 답해"])+(S.promptMode?pick(S,"adapter","붙일 조각",["없음","단답형","친절체"]):"")+note(S.promptMode?(S.adapter===2?"친절체가 붙어 문장으로 답했어요.":S.adapter?"단답형도 같은 답이에요.":"부탁만 바꿔도 한 단어로 답했어요."):"문장이 길어요. 요일만 달라고 해 봐요."),undefined,EX),
    step("학습 바퀴","더 배우면 두 점수가 함께 오를까요?","예시 100개를 한 번씩 보면 한 <b>에폭</b>이에요. 말투만 거듭 배우다 원래 잘하던 계산을 잊을 수 있어요.",
      S=>[["본 예시",S.epochs*100+"개",1],["원래 계산",prior[S.epochs]+"점"]],
      S=>{const B=[style,prior].map((v,i)=>({id:"skill"+i,x:-165+i*230,y:-40,z:0,w:100,d:80,h:v[S.epochs]*1.8,tone:i?"sun":"acc",grow:1}));
        return {B,L:B.map((b,i)=>above(b,(i?"계산 ":"말투 ")+[style,prior][i][S.epochs]+"점"))};},
      S=>slide(S,"epochs","에폭",0,4,1,"바퀴")+note(`말투 ${style[S.epochs]}점, 계산 ${prior[S.epochs]}점이에요. ${S.epochs>2?"두 바퀴와 비교해 계산 점수가 많이 떨어졌어요.":"두 시험을 함께 보고 멈출 때를 정해요."}`),
      "LoRA의 원리와 잊어버림은 llm 앱의 sft 레슨에서 더 배워요.",EX)
  ]});

  const sizes=[25,50,100,200,400],marks=[61,74,84,88,89];
  const test=S=>Math.round(S.pool*S.share/100),sample=S=>Math.ceil(S.batch*S.inspect/100);
  const data=lesson("tune-data","가르칠 예시 만들기","도서관 답안 묶음을 손질하고 시험용을 따로 둬요.","학습 데이터 중복 표본 시험 비율 분포",
    {pair:0,size:2,dup:0,pool:200,share:20,check:0,batch:250,inspect:5,kind:80},[
    step("한 쌍","질문에 꼭 맞는 답을 붙여요","낱말 카드 앞뒤처럼 질문과 모범 답이 <b>학습 예시</b> 한 쌍이에요. 안내서에는 대출 기간이 14일이라고 적혀 있어요.",
      S=>[["예시",S.pair?"기간 포함":"기간 빠짐",1]],
      S=>route([paper(-130),screen(130,S.pair?"14일이에요":"넉넉해요")],["며칠 빌려요?","모범 답 후보"]),
      S=>pick(S,"pair","답 고치기",["넉넉해요","14일이에요"])+note(S.pair?"안내서와 맞고 질문한 기간도 분명해요.":"며칠인지 알 수 없어요. 숫자를 넣어 보세요.")),
    step("예시 곡선","두 배로 늘린 보람이 있나요?","예시 수를 두 배씩 늘리고 같은 시험으로 재 봤어요. <b>학습 곡선</b>에서 점수가 얼마나 더 오르는지 살펴요.",
      S=>[["예시",sizes[S.size]+"개"],["시험",marks[S.size]+"점",1]],
      S=>{const B=chart(marks,{sp:110,w:70,unit:2,tone:i=>i===S.size?"sun":"acc"});return {B,L:[under(B[0],"25개"),under(B[4],"400개"),above(B[S.size],marks[S.size]+"점")],W:[{p:B.map(b=>[b.x+b.w/2,0,b.h+12]),over:1,tone:"solid"}]};},
      S=>pick(S,"size","예시 수",sizes)+note(S.size?`${sizes[S.size-1]}개일 때보다 ${marks[S.size]-marks[S.size-1]}점 올랐어요.`:"첫 시험은 61점이에요. 두 배로 늘려 봐요."),"정해진 개수는 없어요. 점수가 거의 안 오르면 자주 틀리는 종류를 더 모아 봐요."),
    step("겹친 질문","같은 뜻을 두 번 세지 않아요","기준은 ‘몇 권 빌려요?’예요. 답까지 같은 복사본이 섞이면 한 질문에 힘이 쏠려요.",
      S=>[["남길 쌍",S.dup?2:3,1]],
      S=>{const B=["기준","기간","권수"].map((_,i)=>paper((i-1)*180,i===2&&S.dup?"off":i===0?"acc":"white","pair"+i));return {B,L:B.map((b,i)=>above(b,["몇 권","며칠",S.dup?"제외":"최대 권수"][i]))};},
      S=>pick(S,"dup","겹쳐서 뺄 질문",["며칠 빌려요?","최대 몇 권이에요?"])+note(S.dup?"권수를 묻는 두 쌍 중 하나만 남겼어요.":"기간은 다른 질문이라 남겨 뒀어요."),"비슷한 질문은 한데 묶고 학습용과 시험용에 걸치지 않게 나눠요."),
    step("시험용 몫","배우기 전에 시험지를 떼어 둬요","처음 보는 질문에도 잘 답하는지 보려면 <b>시험용</b>을 미리 빼 둬요. 나머지만 학습에 써요.",
      S=>[["학습",S.pool-test(S)+"개"],["시험",test(S)+"개",1]],
      S=>columns(["학습용","시험용"],[S.pool-test(S),test(S)],.42,1,"개"),
      S=>slide(S,"pool","전체",100,500,50,"개")+slide(S,"share","시험 비율",10,40,10,"%")+note(`${S.pool} × ${S.share}% = 시험용 ${test(S)}개예요. 실제 비율도 ${test(S)} ÷ ${S.pool} = ${pct(test(S)/S.pool)}예요.`),undefined,SIM),
    step("만든 답","큰 모델의 초안도 확인해요","큰 모델이 ‘일요일 휴관’이라는 예시를 만들었어요. 그럴듯한 오답까지 작은 모델이 따라 배울 수 있어요.",
      S=>[["저장할 답",S.check?"월요일":"일요일",1]],
      S=>route([machine(2,-200),S.check?book(0,2,1):paper(0,"bad"),screen(200,S.check?"월요일":"일요일")],["큰 C",S.check?"원문 대조":"초안","학습용"]),
      S=>pick(S,"check","처리 방법",["바로 저장","안내서 대조"])+note(S.check?"안내서에서 월요일 휴관을 확인하고 바로잡았어요.":"일요일이라는 오류가 남아 있어요."),"만든 예시를 학습에 써도 되는지 사용 조건도 확인해요."),
    step("사람 검토","사람이 몇 개를 읽을까요?","전체에서 일부를 뽑아 살펴보는 걸 <b>표본 검사</b>라고 해요. 정한 비율 이상 보도록 소수점은 올려요.",
      S=>[["검토",sample(S)+"개",1],["나머지",S.batch-sample(S)+"개"]],
      S=>route([part("drawers","store",-200,0),part("pack","sample",0,0,{w:92,d:70,h:35+sample(S)*.7,text:String(sample(S)),m:"sun"}),part("person","staff",175,0)],["전체","무작위 표본","검토자"]),
      S=>slide(S,"batch","전체",50,500,50,"개")+slide(S,"inspect","검토 비율",5,25,5,"%")+note(`${S.batch} × ${S.inspect}% = ${S.batch*S.inspect/100}이므로 ${sample(S)}개를 뽑아요.`),"표본만으로 오류가 없다고 단정할 수 없어요. 드문 질문도 따로 살펴요.",SIM),
    step("종류 맞추기","드문 질문도 연습하게 해요","대출과 열람실 안내를 똑같이 연습하려고 해요. 100쌍 안에서 두 종류를 반씩 맞춰 봐요.",
      S=>[["대출",S.kind+"쌍"],["열람실",100-S.kind+"쌍",1]],
      S=>columns(["대출","열람실"],[S.kind,100-S.kind],2,S.kind>50?1:S.kind<50?0:-1,"쌍"),
      S=>slide(S,"kind","대출 예시",0,100,5,"쌍")+note(S.kind===50?"50쌍씩 맞췄어요.":(S.kind>50?"열람실":"대출")+" 예시를 "+Math.abs(50-S.kind)+"쌍 더 넣고 다른 쪽을 그만큼 줄여요."),"실제 목표는 질문 빈도와 틀렸을 때의 영향을 보고 정해요.",SIM)
  ]);
  return [model,docs,media,data];
})();
