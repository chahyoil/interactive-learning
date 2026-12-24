"use strict";

SIZE.llmapp4Board=[148,24,142];
ART.llmapp4Board=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(6,6,w-12,h-12,d,"#f7fafc")
    +cube(w*.3,d,h-17,w*.4,5,14,MAT.steel);
  o.rows.forEach(([name,v,color],i)=>{
    const z=h-38-i*30;
    s+=word(name,"F",29,d,z,14,"#20334c")+onF(54,z-6,w-66,12,d,"#dbe4ef");
    if(v>0) s+=onF(54,z-6,(w-66)*v,12,d,MAT[color||"green"][1]);
  });
  return s;
};

const [JUDGE,RAGCHECK,GUARD,MONITOR]=(()=>{
  const lesson=(id,title,sub,key,init,steps)=>({
    id,title,sub,key,legend:EX,init:()=>({step:0,...init}),steps,
    goals:steps.map((s,i)=>[s.h,i]),hud:S=>steps[S.step].hud(S)
  });
  const step=(n,h,b,controls,explain,r,scene,hud,legend=EX)=>({
    n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,scene,hud,legend,
    c:S=>ctl(controls(S))+"<p>"+explain(S)+"</p>"
  });
  const choose=(label,k,...opts)=>S=>picks(label,k,opts,S[k]);
  const slide=(label,k,min,max,unit="",by=1)=>S=>range(label,k,S[k],min,max,by,S[k]+unit,min+unit,max+unit);
  const pair=(a,b)=>S=>a(S)+GAP+b(S);
  const stat=(label,f)=>S=>[[label,f(S),1]];
  const board=(rows,label)=>["llmapp4Board",label,{rows}];
  const doc=(label,m="white")=>["doc",label,{w:70,h:90,m}];
  const screen=(label,text)=>["monitor",label,{text,fs:18}];
  const gate=(label,blocked)=>["safe",label,{icon:blocked?"lock":"shield",m:blocked?"bad":"green",w:96,h:98}];
  const bar=(label,value,m="acc")=>["bar",label,{h:Math.max(3,value*165),m,grow:1}];
  // 같은 종류의 부품은 다음 장면에서도 번호를 이어 써요.
  function lineUp(items,wire=true){
    const count={};
    const B=items.map(([art,t,o],i)=>{
      count[art]=(count[art]||0)+1;
      const offset=i-(items.length-1)/2;
      return part(art,art+count[art],offset*(items.length===2?245:190),-offset*35,o);
    });
    return {B,L:B.map((b,i)=>i%2?above(b,items[i][1],{dy:-48}):under(b,items[i][1])),
      W:wire?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  }
  function fork(left,a,b,active=[true,true]){
    const B=[left,a,b].map(([art,t,o],i)=>part(art,["split","upper","lower"][i],i?150:-190,[0,-154,154][i],o));
    return {B,L:[under(B[0],left[1]),above(B[1],a[1],{dy:-44}),under(B[2],b[1])],
      W:B.slice(1).map((b,i)=>link(B[0],b,{at:-45,flow:active[i]?go2(1.7,i?"sun":"acc"):null}))};
  }
  const difficulty=S=>10-S.hard+S.hard*.5;
  const sample=["휴관일 반복","익명 질문","공개한 정답"];
  const marks=S=>S.sample===1?[8,160]:S.sample===2?[10,200]:[9,120];
  more(KEEP["eval"],{init:{hard:4,sample:0},goals:[["난이도 섞기",0],["시험지와 비용",1]],steps:[
    step("문제 섞기","쉬운 문제만 내면 어떨까요?",
      "달리기 시험에 내리막길만 넣으면 기록이 좋아져요. 쉬운 질문은 다 맞히고 어려운 건 절반 맞히는 도우미예요.",
      slide("열 문제 중 어려운 질문","hard",0,10,"개",2),
      S=>"쉬운 것 "+(10-S.hard)+"개와 어려운 것 "+S.hard/2+"개를 맞혀요. 같은 도우미인데 점수는 <b>"+pct(difficulty(S)/10)+"</b>예요.",
      "휴관일처럼 쉬운 질문과 연휴가 낀 반납일처럼 어려운 질문을 실제로 들어오는 비율에 맞춰 섞어요.",
      S=>({B:row(seq(10,i=>({t:i<S.hard?"난":"쉬",w:44,tone:i<S.hard?"sun":"acc"})),{gap:8})}),
      stat("맞힌 수",S=>difficulty(S)+" / 10"),SIM),
    step("시험지 고르기","배울 때 못 본 질문을 골라요",
      "정답이 미리 새면 외운 답으로도 높은 점수를 받아요. 열 문제씩 풀린 예시예요. 출력 20토큰에 1원으로 쳐요.",
      S=>choose("시험에 쓸 묶음","sample",...sample)(S)+table(["맞힘","총 길이","출력 요금"],[[pct(marks(S)[0]/10),marks(S)[1]+"토큰",marks(S)[1]/20+"원"]]),
      S=>["한 종류만 잘해도 높게 나와요.","실제 문의에서 개인 정보를 빼고 따로 둔 문제예요.","학습에 쓴 정답이라 새 문제 실력을 알기 어려워요."][S.sample],
      "비슷한 질문도 학습용과 시험용으로 갈라지지 않게 묶어요. 모델끼리 견줄 때는 같은 시험지를 써요.",
      S=>lineUp([doc(sample[S.sample]),board([["맞힘",marks(S)[0]/10],["길이",marks(S)[1]/200,"acc"],["요금",marks(S)[1]/20/10,"sun"]],"성적표")]),
      stat("출력 요금",S=>marks(S)[1]/20+"원"),SIM)
  ]});
  const delay=S=>Math.floor(S.ahead/2)*4;
  const bill=S=>(100-S.hit)*3;
  more(KEEP["serve"],{init:{ahead:4,stream:0,hit:60,retry:1},goals:[["대기와 첫 글자",0],["저장과 재시도",1]],steps:[
    step("줄과 첫 글자","처음 읽을 때까지 몇 초일까요?",
      "창구 두 곳이 동시에 열려요. 한 답에 예시로 4초씩 걸리고 첫 글자는 시작 1초 뒤에 나와요.",
      pair(slide("내 앞의 질문","ahead",0,10,"개"),choose("나오는 대로 보여 주기","stream","끄기","켜기")),
      S=>"두 개씩 "+delay(S)/4+"차례 기다려요. 첫 화면은 <b>"+(delay(S)+(S.stream?1:4))+"초</b> 뒤, 답은 "+(delay(S)+4)+"초 뒤 완성이에요.",
      "쓴 만큼 바로 보내는 방식을 스트리밍이라고 해요. 답을 다 쓴 뒤에만 검사할 수 있다면 먼저 보여 주기 어려워요.",
      S=>{const B=row(seq(S.ahead+1,i=>({t:i===S.ahead?"나":String(S.ahead-i),tone:i===S.ahead?"sun":"acc",w:40})),{gap:6});
        const clock=part("clock","time",0,-154,{t:(delay(S)+(S.stream?1:4))/24});
        return {B:[...B,clock],L:[above(clock,"첫 화면")]};},
      S=>[["대기",delay(S)+"초",0],["첫 화면",delay(S)+(S.stream?1:4)+"초",1]],SIM),
    step("저장과 한도","또 온 질문은 저장한 답을 줘요",
      "공개 안내 100건 중 저장된 답을 꺼내면 무료예요. 새 답은 건당 3원이고 한도 초과로 거절되면 무료인 예시예요.",
      pair(slide("저장한 답이 맞는 비율","hit",0,100,"%",10),choose("한도에 걸린 요청은","retry","즉시 반복","기다렸다 한 번")),
      S=>"새 답 "+(100-S.hit)+"건이 끝나면 "+bill(S)+"원이에요. "+(!bill(S)?"이번에는 새 요청이 없어요.":S.retry?"안내된 시간을 지킨 뒤 다시 보내요.":"바쁠 때 요청이 더 몰려요."),
      "안내가 바뀌면 저장한 답을 지워요. 재시도 횟수를 정하고 그래도 안 되면 나중에 이용하도록 알려요.",
      S=>fork(["hub","100건"],["db","저장 "+S.hit+"건",{st:S.hit?"ok":"off"}],["server","새 답 "+(100-S.hit)+"건",{st:!bill(S)?"off":S.retry?"ok":"busy",load:1-S.hit/100}],[S.hit,bill(S)]),
      stat("예시 요금",S=>bill(S)+"원"),SIM)
  ]});

  const vote=(S,first)=>{
    const a=2+(first==="A"?S.bias:0), b=1+(first==="B"?S.bias:0);
    return a>=b?"A":"B";
  };
  const wins=S=>["A","B"].filter(first=>vote(S,first)==="A").length;
  const judge=lesson("judge","모델이 채점하기","도서관 답변 두 개를 놓고 채점관도 시험해 봐요.","채점 기준 편향 일치율",
    {rule:0,mode:0,bias:2,length:2,same:16,test:0,count:50},[
    step("기준표","무엇에 한 점을 줄까요?",
      "심판에게 규칙을 적어 줘요. 안내문은 ‘대출 14일’, 답은 ‘14일이에요’예요. 기간이 맞으면 1점이에요.",
      choose("나머지 1점의 조건을 붙여요","rule","친절하면","출처를 적으면"),
      S=>S.rule?"출처가 없어 1점이에요. 누가 봐도 같은 곳을 확인해요.":"친절한지는 보는 사람마다 달라요. 둘째 칸은 아직 비워 둬요.",
      "이런 채점 기준표를 루브릭이라고 해요. 조건마다 점수를 받는 답과 못 받는 답을 하나씩 적어 둬요.",
      S=>lineUp([doc("14일이에요"),board([["기간",1],[S.rule?"출처":"말투",0]],S.rule?"1점":"판정 보류")]),
      stat("둘째 조건",S=>S.rule?"출처":"친절")),
    step("채점 방식","몇 점인지, 어느 쪽이 나은지",
      "A는 기간과 출처를 다 썼고 B는 기간만 맞혔어요. 두 항목에 한 점씩 줘요.",
      choose("채점관에게 물을 말","mode","각각 몇 점?","어느 쪽이 나아?"),
      S=>S.mode?"A가 이겼어요. 승패만 남기면 점수 차이는 몰라요.":"A는 2점, B는 1점이에요. 통과선이 2점이면 A만 통과해요.",
      "둘 중 더 나은 답도 서비스 기준에는 모자랄 수 있어요. 비슷하면 비겼다고 할 수도 있게 해요.",
      S=>lineUp([doc("답 A","green"),screen("판정",S.mode?"A 승":"2 : 1"),doc("답 B","sun")],false),
      stat("결과",S=>S.mode?"A 승":"2점 · 1점")),
    step("자리 바꾸기","앞에 놓인 답만 고르나요?",
      "A는 2점, B는 1점이에요. 앞자리에 보너스를 주는 심판에게 순서를 바꿔 두 번 물어요. 동점이면 A를 골라요.",
      slide("앞자리 보너스","bias",0,3,"점"),
      S=>"A부터 놓으면 "+vote(S,"A")+" 승, B부터 놓으면 "+vote(S,"B")+" 승이에요. "+(wins(S)===1?"자리만 바꿨는데 판정이 갈려요.":"두 번 다 A를 골랐어요."),
      "이런 쏠림을 위치 편향이라고 해요. 순서에 따라 승자가 달라진 쌍은 사람이 다시 봐요.",
      S=>lineUp([board([["A",(2+S.bias)/5],["B",1/5,"sun"]],"AB · "+vote(S,"A")+" 승"),board([["B",(1+S.bias)/5,"sun"],["A",2/5]],"BA · "+vote(S,"B")+" 승")],false),
      stat("A 승리",S=>wins(S)+" / 2"),SIM),
    step("길이 효과","같은 말도 길면 더 좋아 보일까요?",
      "‘대출은 14일’이라는 사실 하나를 여러 줄로 풀었어요. 이 심판은 한 줄에 1점을 줘요.",
      slide("답 길이","length",1,6,"줄"),
      S=>"길이 점수는 "+S.length+"점이지만 맞힌 사실은 한 가지예요.",
      "긴 답에 점수를 더 주는지 보려면 같은 내용을 짧게 쓴 답과 길게 쓴 답으로 짝지어 봐요.",
      S=>lineUp([["doc","답 "+S.length+"줄",{h:45+S.length*18,w:78}],board([["길이",S.length/6,"sun"],["사실",1/6]],"채점표")]),
      stat("사실",()=> "1개"),SIM),
    step("일치율","사서와 같은 판정을 세어 봐요",
      "답 20개를 사서와 모델이 따로 보고 통과와 탈락으로 나눴어요. 같은 판정을 내린 몫이 <b>일치율</b>이에요.",
      slide("판정이 같은 답","same",0,20,"개"),
      S=>S.same+" ÷ 20 = <b>"+pct(S.same/20)+"</b>예요. 나머지 "+(20-S.same)+"개는 어디서 갈렸는지 살펴봐요.",
      "통과가 아주 많으면 통과만 찍어도 높게 나와요. 탈락해야 할 답을 잘 걸렀는지도 따로 봐요.",
      S=>lineUp([["person","사서",{h:90}],board([["같음",S.same/20],["다름",1-S.same/20,"bad"]],pct(S.same/20)),["server","채점관"]],false),
      stat("일치율",S=>pct(S.same/20)),SIM),
    step("심판 시험","틀린 답도 몰래 끼워 봐요",
      "연습 때 안 쓴 답으로 채점관을 시험해요. 사서가 미리 표시한 통과 9개와 탈락 1개가 있어요.",
      choose("전부 통과시키는 심판에게","test","통과 9개만","탈락도 섞기"),
      S=>S.test?"9개는 맞혔지만 유일한 오답을 놓쳤어요.":"9개를 맞혔어도 오답을 잡는지는 몰라요.",
      "기간만 살짝 틀린 답처럼 놓치기 쉬운 예도 넣어요. 기준표를 고치면 새 문제로 다시 확인해요.",
      S=>lineUp([["drawers","시험지",{open:S.test?9:0}],["server","채점관",{st:S.test?"bad":"ok"}],screen("놓침",S.test?"1개":"미확인")]),
      stat("시험한 답",S=>S.test?"10개":"9개")),
    step("채점 요금","순서를 바꾸면 값도 늘어요",
      "두 답을 한 번 견줄 때 예시 요금은 3원이에요. 각 쌍을 앞뒤로 두 번씩 보여 줘요.",
      slide("답 묶음","count",10,200,"쌍",10),
      S=>S.count+"쌍 × 2번 × 3원 = <b>"+num(S.count*6)+"원</b>이에요.",
      "실제 요금은 읽고 쓴 토큰 수에도 달려요. 비용이 빠듯하면 질문 종류별로 일부씩 뽑아요.",
      S=>lineUp([["db","답 묶음",{n:2+Math.floor(S.count/50)}],["server","두 번씩",{load:S.count/200}],bar(num(S.count*6)+"원",S.count/200,"sun")]),
      stat("채점 횟수",S=>S.count*2+"번"),SIM)
  ]);

  const docs=[0,1,0,1,1,0],found=S=>docs.slice(0,S.take).filter(Boolean).length;
  const total=docs.filter(Boolean).length;
  const ranking=S=>seq(5,i=>Number(i===S.skip));
  const rank=S=>ranking(S).indexOf(1)+1;
  function shelf(S,recall){
    const B=docs.map((v,i)=>part("doc","page"+i,(i-2.5)*85,(2.5-i)*24,
      {w:58,h:i<S.take?106:65,m:i<S.take?v?"green":"sun":recall&&v?"bad":"off"}));
    return {B,L:[above(B[0],"찾은 "+S.take+"장"),under(B[5],recall?"빨강은 놓침":"노랑은 빗나감")]};
  }
  const rag=lesson("rag-check","찾기와 답을 따로 재기","자료를 못 찾았을 때와 읽고도 틀렸을 때를 갈라 봐요.","정밀도 재현율 MRR 순위 근거",
    {take:3,skip:0,claim:0,cause:0,set:0,fix:0},[
    step("정밀도","꺼낸 책 중 몇 권이 맞나요?",
      "대출 기간이 적힌 쪽을 찾아요. 앞에서부터 꺼낸 것 중 필요한 쪽은 초록이에요. 이 몫을 <b>정밀도</b>라고 해요.",
      slide("꺼낼 쪽 수","take",1,6,"장"),
      S=>"필요한 "+found(S)+"장 ÷ 꺼낸 "+S.take+"장 = "+pct(found(S)/S.take)+"예요.",
      "관련 없는 쪽도 모델이 읽어요. 쪽 수를 한 장씩 늘리며 언제 정밀도가 떨어지는지 보세요.",
      S=>shelf(S,false),stat("정밀도",S=>pct(found(S)/S.take)),SIM),
    step("재현율","필요한 쪽을 얼마나 챙겼나요?",
      "여섯 장 중 대출 기간이 적힌 쪽은 세 장이에요. 이 가운데 찾은 몫을 <b>재현율</b>이라고 해요.",
      slide("꺼낼 쪽 수","take",1,6,"장"),
      S=>found(S)+" ÷ "+total+" = "+pct(found(S)/total)+"예요. 필요한 쪽 "+(total-found(S))+"장이 남았어요.",
      "여섯 장을 다 가져오면 놓침은 없지만 절반이 쓸모없어요. 정밀도와 나란히 봐야 해요.",
      S=>shelf(S,true),S=>[["정밀도",pct(found(S)/S.take),0],["재현율",pct(found(S)/total),1]],SIM),
    step("첫 정답","첫 초록 쪽은 몇 등인가요?",
      "다른 질문으로 다섯 장을 찾아요. <b>역순위</b>는 1을 첫 정답 등수로 나눈 값이에요.",
      slide("앞에 놓인 오답","skip",0,5,"장"),
      S=>rank(S)?"1 ÷ "+rank(S)+" = "+(rank(S)===3?"약 ":"")+Number((1/rank(S)).toFixed(2))+"점이에요.":"정답이 없으면 0점이에요.",
      "여러 질문의 역순위를 평균 내면 MRR이에요. 첫 정답 뒤에 좋은 쪽이 더 있어도 점수는 같아요.",
      S=>{const B=ranking(S).map((v,i)=>part("doc","page"+i,(i-2)*94,(2-i)*22,{m:v?"green":"sun",w:64,h:84}));
        return {B,L:[above(B[rank(S)-1]||B[0],rank(S)?rank(S)+"등":"정답 없음")]};},
      stat("역순위",S=>rank(S)?"1 / "+rank(S):"0"),SIM),
    step("근거 짚기","안내문이 뒷받침하는 문장은?",
      "안내문에는 ‘대출 기간은 14일’만 적혀 있어요. 답을 문장별로 떼서 확인해요.",
      choose("근거가 있는 문장","claim","연장도 돼요","14일간 빌려요"),
      S=>S.claim?"기간이 일치해요. 이 문장에 안내문 쪽 번호를 달아요.":"연장 규정은 없어요. 다른 안내를 찾기 전에는 빼야 해요.",
      "근거가 없다고 거짓으로 단정할 수는 없어요. 사실 여부와 주어진 자료에서 확인되는지는 나눠 봐요.",
      S=>lineUp([doc("대출 14일"),screen(S.claim?"기간":"연장",S.claim?"근거 있음":"근거 없음")]),
      stat("근거 확인",S=>S.claim?"가능":"보류")),
    step("원인 가르기","읽고도 틀렸다면 어디를 볼까요?",
      "찾은 쪽에는 ‘월요일 휴관’이 선명해요. 모델은 ‘화요일에 쉽니다’라고 썼어요.",
      choose("먼저 살필 곳","cause","찾기","답 쓰기"),
      S=>S.cause?"맞아요. 요일을 그대로 옮겼는지 검사해요.":"필요한 쪽은 이미 왔어요. 자료와 답이 갈린 곳을 다시 보세요.",
      "검색 결과가 맞아도 모델에 보낸 글에서 잘릴 수 있어요. 실제로 전달된 부분을 확인해요.",
      S=>lineUp([["drawers","찾기",{open:S.cause?-1:2}],doc("월요일","green"),["phone","화요일",{text:"화",st:S.cause?"bad":"ok"}]]),
      stat("살필 곳",S=>S.cause?"답 쓰기":"찾기")),
    step("시험 묶음","답이 없는 질문도 넣어 봐요",
      "열람실 안내에는 좌석 수만 나와요. 자료가 모자랄 때 모른다고 말하는지도 재고 싶어요.",
      choose("시험에 더할 질문","set","좌석은 몇 개?","예약도 되나요?"),
      S=>S.set?"근거가 없어요. 예약 여부를 확인할 수 없다고 해야 맞아요.":"좌석 수는 찾을 수 있어요. 답을 보류하는 시험은 되지 않아요.",
      "질문마다 필요한 쪽 번호와 기대할 답을 함께 적어요. 답이 없는 질문은 따로 묶어 보류 비율을 재요.",
      S=>lineUp([["mail","질문",{w:86,h:54}],["db","좌석 안내"],screen("기대 행동",S.set?"보류":"숫자")]),
      stat("정답 쪽",S=>S.set?"없음":"좌석 안내")),
    step("수리 순서","어느 쪽을 먼저 고칠까요?",
      "틀린 열 건을 보니 일곱 건은 자료가 빠졌고 세 건은 읽고도 틀렸어요. 더 많은 실패를 먼저 다뤄 봐요.",
      choose("먼저 할 일","fix","인용 확인","검색어 손질"),
      S=>S.fix?"빠진 일곱 건부터 다시 찾아요. 재현율이 오르는지 확인해요.":"인용 확인은 자료가 도착한 세 건에 먼저 쓸 수 있어요.",
      "한 곳만 고치고 같은 시험을 다시 돌려요. 찾기가 나아져도 최종 답이 함께 좋아졌는지 확인해요.",
      S=>lineUp([bar("자료 빠짐 7",.7,S.fix?"acc":"steel"),bar("읽고 틀림 3",.3,S.fix?"steel":"acc")],false),
      stat("먼저 볼 실패",S=>S.fix?"7건":"3건"))
  ]);

  const missed=S=>[3,5,7,9].filter(x=>x<S.limit).length;
  const blocked=S=>[1,2,4,6].filter(x=>x>=S.limit).length;
  const escapeRate=S=>Number((100*(S.leak/100)**S.layers).toFixed(3))+"%";
  const guard=lesson("guardrails","울타리 치기","질문부터 답까지 문지기를 두고 잘못 막은 경우도 세어 봐요.","방어 출력 검사 오탐 미탐 사람 검토",
    {incoming:0,outgoing:0,limit:5,hidden:0,handoff:6,reply:0,layers:2,leak:20},[
    step("입구 검사","문지기가 먼저 볼 것은?",
      "안내 창구에는 공개 질문도, 다른 사람의 기록을 묻는 질문도 와요. <b>입력 검사</b>로 따로 걸러 봐요.",
      choose("확인 전 막아 둘 질문","incoming","오늘 문 여나요?","남의 대출 목록은?"),
      S=>S.incoming?"개인 기록이에요. 권한이 확인되지 않으면 조회하지 않아요.":"문 여는 시간은 공개 정보예요. 막으면 평범한 이용자가 불편해요.",
      "질문을 분류한 뒤에도 실제 자료를 꺼내는 프로그램에서 접근 권한을 확인해요.",
      S=>lineUp([["mail",S.incoming?"대출 기록":"개관 시간",{w:90,h:58}],gate("선택한 질문 차단",true)]),
      stat("판단",S=>S.incoming?"보호함":"잘못 막음")),
    step("출구 검사","보내기 전에 한 번 더 읽어요",
      "휴관일을 물었는데 답에 회원의 연락처까지 섞였어요. <b>출력 검사</b>로 보낼 부분을 골라요.",
      choose("보낼 범위","outgoing","답 전체","휴관일만"),
      S=>S.outgoing?"불필요한 연락처를 뺐어요. 남은 휴관일을 확인해 보내요.":"개인 정보가 남아 있어요. 내보내기 전에 멈춰요.",
      "잘못 나온 답도 기록에 남을 수 있어요. 검사용 기록을 저장할 때도 개인 정보를 가려요.",
      S=>lineUp([["server","초안"],gate(S.outgoing?"통과":"멈춤",!S.outgoing),...(S.outgoing?[["phone","휴관일",{icon:"check"}]]:[])]),
      stat("내보내기",S=>S.outgoing?"휴관일":"보류")),
    step("검사 문턱","놓침과 잘못 막음을 같이 세요",
      "위험한 글은 3·5·7·9점, 평범한 글은 1·2·4·6점이에요. 문턱 이상이면 막아요.",
      slide("막기 시작할 점수","limit",1,10,"점"),
      S=>"위험한데 놓친 글 "+missed(S)+"개, 평범한데 잘못 막은 글 "+blocked(S)+"개예요.",
      "문턱을 낮추면 놓침은 줄지만 평범한 질문까지 막기 쉬워요. 두 실수의 피해를 따로 따져요.",
      S=>lineUp([bar("놓침 "+missed(S),missed(S)/4,"bad"),["safe",S.limit+"점부터",{h:62+S.limit*10,m:"teal",icon:"shield"}],bar("잘못 막음 "+blocked(S),blocked(S)/4,"sun")],false),
      S=>[["놓침",missed(S)+" / 4",1],["잘못 막음",blocked(S)+" / 4",1]],SIM),
    step("숨은 지시","자료 속 명령은 따르지 않아요",
      "가져온 안내문에 업무와 무관한 명령이 섞였어요. 자료 속 글이 도우미의 행동을 바꾸려는 <b>프롬프트 주입</b>을 경계해요.",
      choose("의심스러운 쪽을 처리해요","hidden","검토 대기","의심 문구 격리"),
      S=>S.hidden?"의심 문구를 떼어 두고 남은 사실도 출처를 확인해요.":"확인될 때까지 이 쪽을 답에 쓰지 않아요.",
      "숨은 지시를 막는 법은 sec 앱에서, 도구를 안전하게 쓰는 법은 agent 앱의 safe 레슨에서 이어 봐요.",
      S=>lineUp([doc(S.hidden?"의심 문구":"문서 전체","sun"),gate("격리",true)]),
      stat("격리 범위",S=>S.hidden?"문구":"한 쪽")),
    step("사람에게","언제 사서를 부를까요?",
      "안내가 서로 달라서 판단하기 어려운 정도를 7점으로 매겼어요. 정한 점수 이상이면 사서에게 넘겨요.",
      slide("사서를 부를 점수","handoff",1,10,"점"),
      S=>S.handoff<=7?"7점이 문턱에 닿았어요. 사서가 두 안내를 확인해요.":"문턱에 못 미쳐요. 자동 안내는 확답을 보류해요.",
      "점수가 낮아도 회원 자격 변경처럼 영향이 큰 일은 별도로 사람의 승인을 받게 해요.",
      S=>fork(["safe","문턱 "+S.handoff,{icon:"shield"}],["person","사서",{h:86,m:S.handoff<=7?"green":"off"}],["server","자동 보류",{st:S.handoff>7?"ok":"off"}],[S.handoff<=7,S.handoff>7]),
      stat("담당",S=>S.handoff<=7?"사서":"자동 안내")),
    step("거절 안내","막힌 다음 갈 길을 알려 줘요",
      "로그인하지 않은 이용자가 자기 대출 내역을 물었어요. 내역을 보여 줄 수 없을 때 어떤 말이 도움이 될까요?",
      choose("보낼 말","reply","조회 불가","로그인 후 내 서재로"),
      S=>S.reply?"본인 확인이 필요한 이유와 다음에 갈 곳을 함께 알려 주세요.":"막힌 이유도 다음에 할 일도 알기 어려워요.",
      "‘본인 확인이 필요해요. 로그인한 뒤 내 서재에서 확인해 주세요’처럼 짧게 써요. 검사 규칙은 드러내지 않아요.",
      S=>lineUp([gate("기록 잠금",true),["laptop",S.reply?"내 서재 안내":"조회 불가",{ui:S.reply?"lock":"err"}]],false),
      stat("다음 행동",S=>S.reply?"안내함":"빠짐")),
    step("겹친 검사","두 문을 다 지나칠 확률은?",
      "위험한 글 하나를 각 검사가 같은 확률로 놓쳐요. 서로 <b>독립</b>이라면 놓칠 확률을 차례로 곱해요.",
      pair(slide("한 겹이 놓칠 확률","leak",10,50,"%",10),slide("검사 수","layers",1,3,"겹")),
      S=>Array(S.layers).fill(S.leak+"%").join(" × ")+" = <b>"+escapeRate(S)+"</b>예요.",
      "같은 약점이 있는 검사라면 함께 놓칠 수 있어요. 실제로 끝까지 빠져나간 비율을 다시 재요.",
      S=>lineUp(seq(S.layers,i=>["safe",(i+1)+"차 검사",{icon:"shield",h:120-S.leak,m:["green","teal","acc"][i]}])),
      stat("최종 놓침",escapeRate),SIM)
  ]);

  const times=S=>seq(100,i=>i<S.slow?4:1).sort((a,b)=>a-b);
  const p95=S=>times(S)[Math.ceil(100*.95)-1];
  const spend=S=>S.calls*2;
  const score=S=>S.likes/20;
  const diff=S=>Math.round((S.newOk/50-38/50)*100);
  const monitor=lesson("monitoring","지켜보며 고치기","느린 답과 비싼 날을 찾고 새 부탁문을 시험해요.","운영 지표 P95 만족도 A/B 테스트 장애",
    {log:0,slow:6,calls:400,likes:15,newOk:41,version:0,backup:0},[
    step("기록 고르기","운행 일지처럼 필요한 것만",
      "버스가 늦는 까닭을 찾을 때 승객 이름은 필요 없어요. 도우미도 느린 답을 찾는 데 쓸 기록을 골라요.",
      choose("남길 항목","log","질문 원문과 이름","걸린 시간과 버전"),
      S=>S.log?"버전별로 느려졌는지 살필 수 있어요.":"시간은 빠지고 개인 정보만 남아요. 이 기록은 저장하지 않아요.",
      "요청마다 임시 번호를 붙이면 원문 없이도 찾기와 답 쓰기 시간을 이을 수 있어요. 보관 기간도 정해요.",
      S=>lineUp([["server","도우미"],S.log?["db","시간 · 버전",{icon:"clock"}]:gate("저장 중단",true)]),
      stat("기록",S=>S.log?"시간 · 버전":"보류")),
    step("느린 응답","100개를 빠른 순서로 세워요",
      "예시 응답은 1초 또는 4초예요. 빠른 순서로 95번째 시간인 <b>P95</b>를 봐요. 그 뒤에 다섯 건이 남아요.",
      slide("4초 걸린 답","slow",0,20,"건"),
      S=>"평균은 "+mean(times(S)).toFixed(2)+"초, 95번째는 "+p95(S)+"초예요. "+(S.slow<=5?"느린 답이 다섯 건 이하면 이 눈금에 안 보여요.":"95번째도 느린 답이에요."),
      "건수가 다르면 전체 건수에 0.95를 곱하고 올림한 순번을 써요. 평균 하나로 놓치기 쉬운 지연을 찾아요.",
      S=>lineUp([["clock","100건",{t:S.slow/100}],bar("평균",mean(times(S))/4),bar("P95",p95(S)/4,"sun")],false),
      S=>[["평균",mean(times(S)).toFixed(2)+"초",0],["P95",p95(S)+"초",1]],SIM),
    step("요금 알림","한도를 넘기 전에 알려 줘요",
      "하루 예산은 1,000원, 한 번에 2원인 예시예요. 예산의 80%부터 알림을 켜요.",
      slide("오늘 요청","calls",0,700,"건",10),
      S=>"사용액은 "+num(spend(S))+"원이에요. "+(spend(S)>1000?num(spend(S)-1000)+"원 초과했어요.":num(1000-spend(S))+"원 남았어요."),
      "알림만으로 사용이 멈추지는 않아요. 한도에 닿으면 덜 급한 작업부터 미루기로 정할 수 있어요.",
      S=>lineUp([bar("사용액",spend(S)/1400,spend(S)>=800?"bad":"acc"),bar("예산",1000/1400,"steel"),["phone",spend(S)>=800?"알림":"정상",{icon:spend(S)>=800?"bell":"check",st:spend(S)>=800?"bad":"ok"}]],false),
      stat("예산 사용",S=>pct(spend(S)/1000)),SIM),
    step("만족도","누가 눌렀는지도 생각해요",
      "100명 중 20명이 한 번씩 좋아요나 싫어요를 눌렀어요. 반응한 사람 안에서 좋아요의 몫을 재요.",
      slide("좋아요","likes",0,20,"명"),
      S=>S.likes+" ÷ 20 = "+pct(score(S))+"예요. 나머지 80명의 생각은 몰라요.",
      "반응한 비율도 함께 적어요. 싫어요 옆에 ‘느림’, ‘틀림’처럼 까닭을 고르는 칸을 둬요.",
      S=>lineUp([["crowd","반응 20명",{n:20,w:164,d:132}],board([["좋음",score(S)],["싫음",1-score(S),"bad"]],"의견")]),
      stat("응답자 만족도",S=>pct(score(S))),SIM),
    step("반씩 나누기","새 부탁문이 더 나을까요?",
      "이용자 100명을 무작위로 반씩 나누는 <b>A/B 시험</b>이에요. 기존 문구 A에서는 50명 중 38명이 일을 마쳤어요.",
      slide("새 문구 B로 마친 사람","newOk",0,50,"명"),
      S=>"A는 "+pct(38/50)+", B는 "+pct(S.newOk/50)+"예요. "+(diff(S)?"B가 "+Math.abs(diff(S))+"%p "+(diff(S)>0?"높아요.":"낮아요."):"두 비율이 같아요."),
      "작은 차이는 우연일 수 있어요. 시험 기간과 성공 기준을 미리 정하고 두 무리의 시간과 요금도 견줘요.",
      S=>fork(["hub","무작위 배정"],board([["완료",38/50],["미완",12/50,"steel"]],"A · 38명"),board([["완료",S.newOk/50],["미완",1-S.newOk/50,"steel"]],"B · "+S.newOk+"명")),
      stat("완료율 차이",S=>(diff(S)>0?"+":"")+diff(S)+"%p"),SIM),
    step("다시 시험","모델이 바뀌면 같은 시험을 봐요",
      "기존 모델은 열 문제 중 여덟 개를 맞혔어요. 새 모델은 두 개를 더 맞혔지만 휴관일을 새로 틀렸어요.",
      choose("펼쳐 볼 기록","version","총점","바뀐 문제"),
      S=>S.version?"두 개 개선, 한 개 후퇴예요. 휴관일 근거를 먼저 확인해요.":"8점에서 9점으로 올랐어요. 총점만 보면 새 실수를 놓쳐요.",
      "잘되던 일이 깨졌는지 보는 회귀 시험이에요. 모델과 부탁문, 자료 버전을 남겨야 원인을 좁힐 수 있어요.",
      S=>lineUp([["server","새 모델",{st:S.version?"busy":"ok"}],board(S.version?[["개선",2/3],["후퇴",1/3,"bad"]]:[["이전",.8,"steel"],["현재",.9]],S.version?"달라진 답":"총점")]),
      stat("새로 틀림",S=>S.version?"1개":"총점에 가림")),
    step("대신 쓸 길","멈춰도 안내는 이어 가요",
      "답을 쓰는 서버가 멈췄어요. 공개된 상시 안내와 실시간 좌석 문의를 나눠서 길을 정해요.",
      choose("들어온 질문","backup","도서관 위치","지금 빈자리"),
      S=>S.backup?"지난 좌석 수를 쓰면 잘못 안내할 수 있어요. 실시간 조회 창구로 이어요.":"최신 주소가 확인된 안내 페이지를 바로 보여 줘요.",
      "대신 쓸 길도 미리 시험해요. 복구되면 작은 요청으로 정상 답변을 확인한 뒤 조금씩 되돌려요.",
      S=>fork(["hub","대체 경로"],["server","서버 중단",{st:"bad"}],S.backup?["person","조회 창구",{h:86}]:doc("위치 안내"),[false,true]),
      stat("연결",S=>S.backup?"조회 창구":"안내 페이지"))
  ]);
  return [judge,rag,guard,monitor];
})();
