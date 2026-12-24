"use strict";
SIZE.agent1Desk=[212,112,145];
ART.agent1Desk=(w,d,h,o)=>{
  let s="";
  for(const i of [6,192]) for(const j of [5,92]) s+=cube(i,j,0,12,12,46,MAT.navy);
  s+=cube(0,0,46,w,d,10,MAT.card);
  // 손잡이가 달린 공구함과 결과지
  s+=cube(16,29,56,78,46,32,MAT.acc)+cube(14,27,88,82,50,9,MAT.navy)
    +line([[40,52,97],[40,52,109],[70,52,109],[70,52,97]],"#35445f",5)
    +onF(48,82,13,11,77,LED.busy);
  for(let i=0;i<(o.n||1);i++) s+=cube(120,28,56+i*3,65,68,3,MAT.white);
  const z=56+3*(o.n||1);
  for(let i=0;i<3;i++) s+=onT(129,36+i*9,45-i*6,3,z,"#93a3b6");
  return s+ico(o.icon||"check","T",151,78,z,25,o.c||"#348865",3)
    +ico("chat","S",110,20,116,56,"#35445f",1.5,"#fff")
    +word(o.mark||"…","S",110,20,119,19,"#35445f");
};
SIZE.agent1Box=[164,130,110];
ART.agent1Box=(w,d,h,o)=>{
  const edge=o.st==="bad"?LED.bad:"#38989b";
  let s=cube(0,0,0,w,d,9,MAT.steel)+onF(0,9,w,h-9,0,"#dceef2")
    +onR(0,9,d,h-9,0,"#c1dce7");
  s+='<g transform="translate('+P(26,23,10).join(" ")+')">'+ART.laptop(112,84,84,{ui:o.st==="bad"?"err":"web"})+"</g>";
  return s+onF(0,9,w,h-9,d,"rgba(84,195,198,.16)")+onR(0,9,d,h-9,w,"rgba(84,195,198,.3)")
    +line([[0,d,9],[0,d,h],[0,0,h],[w,0,h],[w,d,h],[0,d,h]],edge,3)
    +line([[w,0,9],[w,0,h],[w,d,h],[w,d,9]],edge,3)+ico("lock","R",w,d/2,52,43,"#254361");
};
SIZE.agent1Pages=[142,104,12];
ART.agent1Pages=(w,d,h,o)=>{
  let s="";
  for(let i=0;i<o.n;i++){
    const z=i*10;
    s+=cube(0,0,z,w,d,8,MAT.white)+onT(0,0,w,20,z+8,MAT.navy[1]);
    for(let j=0;j<3;j++) s+=disc(9+9*j,10,z+8,2.6,[LED.bad,LED.busy,LED.ok][j],NOL);
    s+=word("example.com","T",85,10,z+8,12)+onT(9,30,44,60,z+8,MAT[o.m||"acc"][1]);
    for(let j=0;j<5;j++) s+=onT(63,31+j*12,j===4?36:66,5,z+8,"#a3b1c5");
  }
  return s;
};

const [BRIEF,ACTSPACE,CODERUN,BROWSE]=(()=>{
  const desk=(opts={})=>["agent1Desk","desk",opts], paper=(m="white")=>["doc","paper",{w:75,d:28,h:92,m}],
    pages=(n,m)=>["agent1Pages","pages",{n,h:n*10,m}], screen=text=>["monitor","screen",{text,w:165,h:132}],
    meter=(v,max)=>["bucket","tokens",{n:v,max,h:140}], box=bad=>["agent1Box","box",{st:bad?"bad":"ok"}];
  function path(items,names,stop=false){
    const B=items.map(([art,id,opt],i)=>part(art,id,(i-(items.length-1)/2)*(items.length===2?290:220),0,opt));
    return {B,L:B.map((b,i)=>i%2?above(b,names[i],{dy:-48}):under(b,names[i])),
      W:B.slice(1).map((b,i)=>link(B[i],b,stop?{tone:"mute"}:{flow:go2()}))};
  }
  const step=(n,h,b,c,scene,hud,r,legend=EX)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,scene,hud,r,legend});
  const lesson=(id,title,sub,key,init,steps)=>({id,title,sub,key,legend:EX,init:()=>({step:0,...init}),
    goals:steps.map((s,i)=>[s.n,i]),acts:{},hud:S=>steps[S.step].hud(S),steps});
  const result=t=>"<p>"+t+"</p>";
  const choose=(n,h,b,key,label,opts,answer,notes,view,r)=>{
    const state=S=>S[key]===undefined?"골라 보세요":S[key]===answer?"맞아요":"다시 살펴봐요";
    return step(n,h,b,S=>ctl(picks(label,key,opts,S[key]))+result(notes[S[key]]||"보기를 누르면 그림에서 결과를 볼 수 있어요."),
      S=>view(S[key],S[key]===answer),S=>[["선택",opts[S[key]]||"미정",0],["판단",state(S),1]],r);
  };
  const status=(i,ok)=>i===undefined?"대기":ok?"확인":"재검토";
  const marked=(i,ok)=>i===undefined?desk({icon:"doc",c:"#526484"}):desk({mark:ok?"✓":"?",icon:ok?"check":"x",c:ok?LED.ok:LED.bad});
  const slide=(label,k,v,min,max,unit)=>range(label,k,v,min,max,1,v+unit,min+unit,max+unit);
  // 항목을 바꿔도 보기의 키는 유지하고, 선택한 답은 항목별로 저장해요.
  function rememberAnswer(l,item,answer){
    const changed=l.changed;
    l.changed=(S,key)=>{
      changed?.(S,key);
      if(key===answer) S[answer+(S[item]??0)]=S[answer];
    };
  }
  const records=["생각","행동","관찰"];
  more(KEEP["loop"],{init:{log:0},goals:[["기록에 이름 붙이기",0],["잘못된 관찰 짚기",1]],steps:[
    step("기록 맞추기","한 바퀴를 복원해요","도서관 도우미가 남긴 메모예요. 각 줄을 눌러 <b>생각, 행동, 관찰</b> 중 어디에 해당하는지 맞혀 보세요.",
      S=>ctl(picks("기록","log",["재고가 필요해","목록 조회","두 권 남음"],S.log)+GAP+picks("어느 단계일까요?","role",records,S["role"+S.log]))+
        result(S["role"+S.log]===undefined?"필요한 일, 도구 호출, 돌아온 값을 구분해요.":S["role"+S.log]===S.log?["맞아요. 무엇을 알아야 할지 정했어요.","맞아요. 조회 도구를 불렀어요.","맞아요. 도구가 알려 준 값이에요."][S.log]:"이 줄이 도구를 부르기 전인지, 부른 순간인지, 그 뒤인지 보세요."),
      S=>{const B=row(records.map((t,i)=>({t:S["role"+i]===i?t:"?",w:130,tone:S.log===i?"sun":S["role"+i]===i?"acc":""})),{gap:70});
        return {B,L:B.map((b,i)=>above(b,["재고 필요","목록 조회","두 권 남음"][i])),W:[0,1].map(i=>({from:B[i].id,to:B[i+1].id,arrow:1,tone:"solid"}))};},
      S=>[["맞춘 줄",records.filter((_,i)=>S["role"+i]===i).length+" / 3",1]]),
    step("틀린 관찰","어디서 처음 어긋났나요?","원본은 ‘전체 5권, 대출 중 3권’이에요. 목록 조회가 ‘5권 남음’을 돌려줘서 답에도 5권이라고 썼어요.",
      S=>ctl(picks("처음 틀린 곳","fault",["조회 요청","관찰 값","마지막 답"],S.fault)+GAP+
        picks("원본만 보고 도구 없이 답할 수 있는 일","direct",["남은 수 계산","방금 바뀐 재고 확인"],S.direct))+
        result(S.fault!==1?"전체 수가 처음 ‘남은 수’로 바뀐 곳을 찾아요.":S.direct===0?"맞아요. 원본에서 5 − 3 = 2권을 바로 구해요.":"관찰 값이 틀렸어요. 최신 변동은 다시 조회해야 알아요."),
      S=>({B:row(["목록 조회",S.fault===1?"원본 확인":"5권 남음",S.direct===0&&S.fault===1?"2권 안내":"답 재검토"].map((t,j)=>({t,tone:S.fault===j?"sun":j===1&&S.fault!==1?"bad":"dark"})),{gap:38})}),
      S=>[["맞춘 항목",Number(S.fault===1)+Number(S.direct===0)+" / 2",1]],
      "다 끝나면 도구 호출을 멈추고 ‘대출 중인 책을 빼면 2권 남아요’처럼 근거와 답을 전해요.")
  ]});
  more(KEEP["tools"],{init:{},goals:[["도구와 입력 고치기",0],["다시 불러도 될까",1]],steps:[
    step("오류 고치기","어떤 칸을 고쳐야 할까요?","‘달숲’이라는 제목으로 책을 찾아요. 책 찾기는 제목을, 회원 찾기는 이름을 받아요. <b>오류</b>가 가리키는 칸을 고쳐 보세요.",
      S=>ctl(picks("도구","lookup",["회원 찾기","책 찾기"],S.lookup??0)+GAP+picks("입력 칸","field",["번호","제목"],S.field??0))+
        result(!S.lookup?"오류 · 이름 누락. 회원을 찾는 도구예요.":!S.field?"오류 · 제목 누락. 번호 대신 제목을 넣어요.":"성공 · 달숲 한 권을 찾았어요."),
      S=>({B:row([S.lookup?"책 찾기":"회원 찾기",S.field?"제목":"번호",S.lookup&&S.field?"달숲":"입력 오류"].map((t,j)=>({t,tone:j===2?S.lookup&&S.field?"acc":"bad":"dark"})),{gap:35})}),
      S=>[["실행",S.lookup&&S.field?"성공":"막힘",1]]),
    step("한 번 더","두 번 누르면 어떻게 될까요?","긴 목록은 첫 10건과 다음 쪽 번호만 받아요. 같은 쪽을 두 번 읽는 일과 책을 두 번 추가하는 일을 견줘 봐요.",
      S=>ctl(picks("같은 요청을 두 번 보내요","repeat",["한 권씩 추가","목록 읽기","알림 발송"],S.repeat??0)+GAP+
        picks("두 번째 호출로 바뀌는 게 있나요?","effect",["변경 없음","또 늘어남"],S["effect"+(S.repeat??0)]))+
        result(["한 번에 한 권씩, 두 권이 추가돼요.","같은 쪽을 다시 읽어도 기록은 바뀌지 않아요.","중복을 막지 않으면 같은 알림이 두 번 가요."][S.repeat??0]),
      S=>{const i=S.repeat??0,guess=S["effect"+i];return {B:row([["1권 추가","10건 읽음","1회 발송"][i],"다시 호출",["2권 추가","변경 없음","2회 발송"][i]].map((t,j)=>({t,tone:j<2?"dark":guess===undefined?"sun":guess===Number(i!==1)?"acc":"bad"})),{gap:36})};},
      S=>[["맞게 나눈 일",[1,0,1].filter((v,i)=>S["effect"+i]===v).length+" / 3",1]],
      "다음 쪽 표시가 없으면 첫 10건을 전체로 오해할 수 있어요.")
  ]});
  const goal=S=>[/(과학|신간|동화|반납|기증)/.test(S.line),/(세|삼|3)\s*(권|개)/.test(S.line),/(골라|뽑|추천|찾|나열|고르)/.test(S.line)];
  const tokens=S=>40+S.lines*15;
  const brief=lesson("brief","일 맡기는 글 쓰기","도서관 도우미에게 건넬 쪽지를 완성해요.","목표 지시문 완료 기준 보고 토큰",{line:"책 좀 골라 줘",lines:6},[
    step("목표 한 줄","어떤 책을 몇 권 고를까요?","심부름 쪽지에 <b>목표</b>를 써 봐요. ‘과학책 세 권을 골라 줘’처럼 종류와 수, 할 일을 넣어 보세요.",
      S=>ctl(editor("쪽지를 고쳐 보세요","line",S.line,2))+result(goal(S).every(Boolean)?"세 단서가 다 보여요. 이제 어느 책장에서 몇 권을 고를지 알겠어요.":"예문에서 더 찾아볼 단서예요. "+["과학책","세 권","골라 줘"].filter((_,i)=>!goal(S)[i]).join(" · ")),
      S=>path([paper(),desk({n:1+goal(S).filter(Boolean).length,mark:goal(S).every(Boolean)?"✓":"?"})],["부탁 쪽지","도서관 도우미"]),
      S=>[["찾은 단서",goal(S).filter(Boolean).length+" / 3",1]],"여기서는 예문의 낱말을 찾아요. 같은 뜻을 다른 말로 쓰면 놓칠 수 있어요."),
    choose("끝낼 기준","어디까지 하면 끝인가요?","세 권을 골라도 같은 책이 섞일 수 있어요. 다른 사람이 보고도 통과인지 알 수 있게 <b>완료 기준</b>을 정해요.","finish","서로 다른 책이 필요해요",["세 번 검색","제목 세 개가 다름","충분히 조사"],1,
      ["세 번 찾아도 한 제목만 나올 수 있어요.","제목을 세고 서로 견주면 끝났는지 알 수 있어요.","충분하다는 말은 사람마다 다르게 읽어요."],
      (i,ok)=>path([marked(i,ok),paper(ok?"green":"steel"),screen(status(i,ok))],["선정","후보 목록","제목 비교"])),
    choose("금지할 일","원본을 지키는 말을 붙여요","사서가 원본을 그대로 두고 추천 목록만 따로 받으려 해요. 실수로 원본을 덮어쓰지 않게 경계를 그어 주세요.","ban","쪽지에 덧붙일 말",["알아서 정리","원본도 정렬","원본 수정 금지"],2,
      ["정리에 원본 수정도 포함될 수 있어요.","줄의 순서를 바꿔도 원본이 달라져요.","원본은 읽기만 하고 새 목록에 적으면 돼요."],
      (i,ok)=>path([["db","books"],["safe","guard",{m:ok?"green":"steel"}],marked(i,ok)],["원본","읽기 권한","작업대"]),"글로 금지한 일은 프로그램에서도 막아 두는 편이 좋아요."),
    choose("빠진 배경","누가 읽을 책인가요?","‘과학책 세 권을 골라 줘. 초등부와 중등부의 추천 목록이 달라.’ 어느 목록을 쓸지 결정할 <b>배경</b>이 빠졌어요.","context","더 필요한 정보",["독자의 학년","표지 색","서가 번호"],0,
      ["학년을 알면 두 목록 중 하나를 고를 수 있어요.","표지 색으로 독자의 학년을 알기 어려워요.","위치는 책을 꺼낼 때 필요해요."],
      (i,ok)=>path([["person","reader",{h:82,m:ok?"green":"sun"}],["drawers","shelf",{open:ok?2:0}]],["독자",ok?"학년에 맞는 목록":"목록 두 개"])),
    choose("되묻기","‘최근’은 언제부터일까요?","사서가 ‘최근에 들어온 책 중에서 골라 줘’라고 했어요. 날짜를 임의로 정하면 후보가 바뀌어요.","ask","한 가지 되묻는다면",["재미있는 책이요?","언제부터 셀까요?","세 권 맞죠?"],1,
      ["취향을 알아도 기간은 비어 있어요.","‘이번 달부터’라고 답하면 입고일로 거를 수 있어요.","권수는 이미 정했어요. 기간을 물어봐요."],
      (i,ok)=>path([marked(i,ok),["mail","question",{w:76,h:55}],["person","staff",{h:78}]],["질문",ok?"기간 확인":"답을 기다려요","사서"])),
    choose("보고 모양","받자마자 표에 옮기려면","사서가 제목과 청구 기호를 표에 옮겨 책을 찾으려 해요. 청구 기호는 서가에서 책을 찾는 주소예요.","format","한 권마다 받을 내용",["제목과 감상","줄거리 한 문단","제목과 청구 기호"],2,
      ["감상만으로는 서가를 찾기 어려워요.","긴 글에서 두 값을 다시 골라내야 해요.","‘달숲 | 과학 12’처럼 한 줄씩 받으면 돼요."],
      (i,ok)=>path([desk({n:3}),screen(ok?"달숲 | 12":i===undefined?"?":"…")],["추천 세 권",ok?"두 칸짜리 표":"보고 초안"])),
    step("지시의 길이","예문을 더하면 얼마나 늘까요?","모델이 읽는 글 조각을 <b>토큰</b>이라고 해요. 기본 지시가 40토큰, 예문 한 줄이 15토큰이라고 놓고 세 봐요.",
      S=>ctl(slide("예문","lines",S.lines,0,12,"줄"))+result(`40 + ${S.lines} × 15 = <b>${tokens(S)}토큰</b>이에요.`),
      S=>path([desk({n:S.lines+1}),meter(tokens(S)/5,44)],["기본 지시와 예문",num(tokens(S))+"토큰"]),
      S=>[["예문",S.lines*15+"토큰",0],["합계",tokens(S)+"토큰",1]],"실제 토큰 수는 문장과 모델에 따라 달라요. 같은 뜻의 예문부터 덜어 봐요.",SIM)
  ]);

  const reach=(level,n=0)=>{
    const W=[76,140,204].map((r,i)=>({p:seq(65,j=>[r*Math.cos(j*Math.PI/32),r*Math.sin(j*Math.PI/32),0]),tone:i===level?"acc thick":"mute"}));
    const B=[part("person","worker",0,0,{h:72}),...["doc","drawers","mail"].map((a,i)=>part(a,"target"+i,...[[-54,54],[0,-140],[145,-145]][i],{m:i===level?"sun":"steel",...(i===1?{w:88,d:44,h:80}:{})}))];
    for(let i=0;i<n;i++){const angle=Math.PI*(.03+.93*i/Math.max(1,n-1)); B.push(part("pack","tool"+i,182*Math.cos(angle),182*Math.sin(angle),{w:29,d:25,h:24,m:"acc"}));}
    return {B,W,L:[above(B[1],"읽기",{dy:-36}),above(B[2],"쓰기",{dy:-42}),under(B[3],"보내기")]};
  };
  const labels=["읽기","쓰기","밖으로 보내기"];
  const actions=["제목 보기","서가 칸 수정","안내 메일"];
  const cost=S=>S.tools*65;
  const coords=["(1, 1)","(2, 1)","(3, 1)","(1, 2)","(2, 2)","(3, 2)"];
  const action=lesson("act-space","손이 닿는 범위","도우미의 손이 어디까지 닿아야 할지 정해요.","행동 공간 권한 화면 좌표 도구 검색",{job:0,tools:6,port:0},[
    step("손의 범위","책장을 볼까요, 바꿀까요?","책상에서 손을 뻗듯 에이전트가 할 수 있는 일의 범위를 <b>행동 공간</b>이라고 해요. 여기선 영향이 밖으로 갈수록 큰 원이에요.",
      S=>ctl(picks("할 일","job",actions,S.job)+GAP+picks("어떤 행동인가요?","type",labels,S["type"+S.job]))+result(S["type"+S.job]===undefined?"세 일을 하나씩 나눠 보세요.":S["type"+S.job]===S.job?["글만 읽으니 원본이 그대로예요.","기록한 위치가 바뀌어요.","다른 사람의 편지함까지 닿아요."][S.job]:"기록이 바뀌는지, 다른 사람에게 가는지 보세요."),
      S=>reach(S["type"+S.job]??S.job),S=>[["맞게 나눈 일",actions.filter((_,i)=>S["type"+i]===i).length+" / 3",1]]),
    step("잇는 곳","일마다 입구가 달라요","파일은 저장한 글을, 명령줄은 프로그램을 다뤄요. 웹과 앱에도 각각 일을 부탁할 통로를 이을 수 있어요.",
      S=>ctl(picks("통로","port",["파일","명령줄","웹","앱"],S.port))+result(["책 목록을 파일에서 읽어요.","허용된 집계 프로그램을 실행해요.","example.com에서 개관일을 읽어요.","대출 앱에서 반납 예정일을 받아요."][S.port]),
      S=>path([[paper(),screen(">"),["globe","web"],["phone","app",{icon:"clock"}]][S.port],desk()],[["목록","실행 결과","개관 안내","대출 앱"][S.port],"도우미"]),
      S=>[["연결",["파일","명령줄","웹","앱"][S.port],1]]),
    step("화면 찍기","검색 단추의 좌표를 찍어요","화면을 보고 누를 때는 가로와 세로 위치를 짝지은 <b>좌표</b>를 써요. 왼쪽 위가 (1, 1)이에요. 아래 모의 화면에서 검색을 눌러요.",
      S=>ctl('<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">'+["홈","목록","도움말","이전","검색","다음"].map((t,i)=>`<button type="button" class="btn pick" data-set="spot" data-val="${i}" aria-pressed="${S.spot===i}">${t}</button>`).join("")+"</div>")+result(S.spot===4?"가로 두 번째, 세로 두 번째예요.":"첫 수는 오른쪽으로, 둘째 수는 아래로 갈수록 커져요."),
      S=>path([["laptop","ui",{ui:S.spot===4?"web":"wait"}],screen(coords[S.spot]||"？")],["화면","찍은 좌표"]),
      S=>[["누른 곳",coords[S.spot]||"미정",1]],"창 크기가 달라지면 단추가 옮겨갈 수 있어요. 누르기 전에 위치를 다시 찾아요."),
    step("도구 설명","꺼내 놓은 도구도 자리를 써요","공구마다 사용법이 붙어 있어요. 도구 한 개의 이름과 설명, 입력 규칙을 합쳐 65토큰으로 잡아 봐요.",
      S=>ctl(slide("도구 수","tools",S.tools,1,12,"개"))+result(`설명만 ${S.tools} × 65 = <b>${num(cost(S))}토큰</b>이에요. 아직 한 번도 부르지 않았어요.`),
      S=>reach(-1,S.tools),S=>[["설명",num(cost(S))+"토큰",1],["호출","0회",0]],"원 둘레의 상자 하나가 도구 하나예요. 도구 수와 권한의 크기는 따로 봐요.",SIM),
    choose("찾아 꺼내기","필요한 설명서만 펼쳐요","책 번호로 반납일을 알아보려 해요. 도구 이름을 먼저 검색하고 일에 맞는 설명서만 열어 보세요.","find","도구 목록에서 고르세요",["표지 검색","대출 조회","신청 등록"],1,
      ["표지 그림에는 대출 정보가 없어요.","입력은 책 번호, 결과는 반납 예정일이에요.","신청 등록은 새 기록을 만들어요."],
      (i,ok)=>path([["drawers","shelf",{open:i??-1}],paper(ok?"green":"white"),marked(i,ok)],["도구 목록","설명 한 장","반납일 조회"])),
    choose("하나로 묶기","비슷한 조회를 합쳐 봐요","제목 찾기, 저자 찾기, 출판사 찾기는 검색할 칸만 달라요. <b>입력값</b>을 바꿔 도구 하나로 세 일을 하려 해요.","merge","검색어와 함께 받을 값",["검색할 칸","결과 글꼴","실행 시간"],0,
      ["‘저자’와 ‘하늘’을 넣으면 저자 칸에서 하늘을 찾아요.","글꼴은 보여 주는 모양만 바꿔요.","실행 시간으로는 어느 칸을 볼지 몰라요."],
      (i,ok)=>path([["hub","search",{icon:"split",m:ok?"green":"sun"}],["db","books",{n:3}]],["조회 도구",ok?"저자 칸":"세 가지 칸"])),
    choose("되돌리기","보낸 뒤에도 거둘 수 있나요?","되돌리기 단추가 있는 초안과 이미 상대가 읽은 알림이 있어요. 흔적까지 거두기 어려운 일에 표시해 보세요.","undo","되돌리기 어려운 일",["초안 편집","미리 보기","알림 발송"],2,
      ["이 초안은 전 상태로 돌릴 수 있어요.","보는 것만으로 내용이 달라지진 않아요.","내 편지함에서 지워도 상대가 읽은 내용까지 거둘 수는 없어요."],
      (i,ok)=>path([paper(),ok?["mail","sent"]:["laptop","ui"],["person","reader",{m:ok?"sun":"steel"}]],["초안",ok?"발송":"작성 화면","받는 사람"],!ok))
  ]);
  const sum=S=>S.crates*17+9, fixed=S=>/^sum\(\[17,9\]\)$/.test(S.code.replace(/\s/g,""));
  const limit=S=>S.sec<3&&S.mem<64?"둘 다 부족":S.sec<3?"시간 부족":S.mem<64?"메모리 부족":"완료";
  const code=lesson("code-run","코드를 짜서 일하기","기증받은 책을 세고 결과를 남겨요.","코드 실행 오류 샌드박스 시간 메모리 호출",{crates:8,code:"sum([17, 9]",sec:2,mem:48,batches:5},[
    step("계산 맡기기","머릿속 셈과 견줘 봐요","계산기에 식을 넣듯 <b>코드</b>로 셀 수 있어요. 한 상자에 17권씩, 낱권은 9권이에요. 상자 수를 바꾸고 먼저 암산해 보세요.",
      S=>ctl(slide("상자","crates",S.crates,2,12,"개")+GAP+picks("계산 결과","reveal",["가리기","실행"],S.reveal??0))+result(S.reveal?`17 × ${S.crates} + 9 = <b>${sum(S)}권</b>이에요.`:"상자에 든 책에 낱권도 더했나요?"),
      S=>path([["pack","carton",{w:80,d:68,h:58}],screen(S.reveal?sum(S)+"권":"?")],[S.crates+"상자와 낱권","집계 결과"]),
      S=>[["상자당","17권",0],["낱권","9권",0]],"코드는 적힌 식대로 계산해요. 식에서 낱권을 빼먹으면 실행에 성공해도 답이 틀려요.",SIM),
    choose("출력 읽기","어떤 수를 장부에 쓸까요?","집계 프로그램이 ‘읽은 줄 30, 중복 4, 새 책 26’을 출력했어요. 장부에는 새로 들어온 책만 적어요.","output","장부에 적을 수",["30권","26권","4권"],1,
      ["읽은 줄에는 중복도 들어 있어요.","30줄에서 중복 4줄을 뺀 수와 같아요.","4권은 빼야 할 중복이에요."],
      (i,ok)=>path([screen("30 − 4"),paper(ok?"green":"white")],["출력",["30권","26권","4권"][i]||"장부"])),
    step("한 줄 고치기","짝이 없는 괄호를 찾아요","오류 메시지가 ‘여는 소괄호가 닫히지 않았어요’라고 알려 줘요. 두 수를 더하는 예문 끝에 빠진 기호를 채워 보세요.",
      S=>ctl(editor("예문 한 줄","code",S.code,1))+result(fixed(S)?"괄호가 맞아요. 두 수의 합은 "+(17+9)+"이에요.":"sum( 안에 [17, 9]를 넣고 마지막에 )를 붙여요."),
      S=>path([["laptop","ui",{ui:fixed(S)?"web":"err"}],screen(fixed(S)?"26":"( ?")],["예문",fixed(S)?"수정 완료":"예문 확인"]),
      S=>[["예문 대조",fixed(S)?"일치":"수정 중",1]],"이 연습은 공백을 빼고 예문과 비교해요. 입력한 코드를 실행하지 않아요."),
    choose("가둔 상자","연습장 안에서만 돌려요","모래가 밖으로 흩어지지 않게 턱을 두르듯 코드가 닿을 곳을 제한해요. 이런 실행 공간을 <b>샌드박스</b>라고 해요.","scope","복사본만 넣고 통신을 막았어요",["원본 덮어쓰기","웹 열기","복사본 집계"],2,
      ["원본은 이 상자 밖에 있어요.","밖으로 연결할 통로가 닫혀 있어요.","상자 안 자료만으로 집계를 끝낼 수 있어요."],
      (i,ok)=>path([box(i!==undefined&&!ok),ok?paper("green"):["safe","guard"]],["샌드박스",ok?"집계표":"바깥 접근 차단"],!ok),"어디까지 막히는지는 설정에 달렸어요. 필요한 파일과 연결만 허용해요."),
    step("실행 한도","시간과 작업 공간을 맞춰요","집계에 3초와 메모리 64MB가 필요하다고 해요. 한도를 하나씩 올려 두 조건을 다 맞춰 보세요.",
      S=>ctl(slide("시간 한도","sec",S.sec,1,6,"초")+slide("메모리 한도","mem",S.mem,32,96,"MB"))+result(limit(S)==="완료"?"두 한도가 필요한 양 이상이에요.":limit(S)+" 상태라 집계를 마치지 못해요."),
      S=>path([["clock","clock",{t:S.sec/7}],box(limit(S)!=="완료"),["bar","memory",{h:S.mem*1.5,m:S.mem<64?"bad":"green"}]],[S.sec+"초",limit(S),S.mem+"MB"],limit(S)!=="완료"),
      S=>[["집계",limit(S),1]],"시간은 오래 도는 일을 멈추고, 메모리 한도는 한 작업이 너무 많은 공간을 쓰지 못하게 해요."),
    choose("파일 남기기","상자를 치운 뒤에도 보려면","실행이 끝나면 임시 공간이 사라져요. 다음 날 사서가 다시 열 수 있도록 집계표를 남겨 보세요.","save","집계표를 둘 곳",["허용된 보관 폴더","임시 폴더","화면에만 출력"],0,
      ["보관 폴더에 별빛집계.csv를 쓰고 열리는지 확인해요.","상자와 함께 사라지는 폴더예요.","화면을 닫으면 다시 열 파일이 없어요."],
      (i,ok)=>path([box(false),paper(),["drawers","archive",{open:ok?1:-1}]],["임시 공간","집계표",ok?"보관 완료":"보관 전"],!ok)),
    step("호출 세기","여러 묶음을 한 번에 세요","자료는 이미 상자 안에 있어요. 묶음마다 집계 도구를 한 번 부르거나, 반복문을 담은 코드를 한 번 실행해요.",
      S=>ctl(slide("자료 묶음","batches",S.batches,1,12,"개"))+result(`도구 ${S.batches}회와 코드 실행 1회의 차이는 <b>${S.batches-1}회</b>예요. 코드 안에서는 ${S.batches}번 집계해요.`),
      S=>{const B=chart([S.batches,1],{sp:250,w:92,unit:15,tone:i=>i?"sun":"acc"});return {B,L:[under(B[0],"개별 호출"),under(B[1],"코드 실행"),above(B[0],S.batches+"회"),above(B[1],"1회")],V:[[-125,0,190]]};},
      S=>[["줄어든 호출",S.batches-1+"회",1]],"모델이 실행 도구를 부른 횟수만 세었어요. 코드 작성 시간과 실제 처리 시간은 따로 봐요.",SIM)
  ]);

  const read=S=>S.count*480;
  // 첫 페이지 64개에서 매번 절반씩, 일곱 쪽까지 정수로 나타내요.
  const gains=S=>seq(S.depth,i=>64/2**i), gain=S=>gains(S).at(-1);
  const browse=lesson("browse","웹에서 찾아 오기","도서관 공지를 찾아 근거와 함께 답해요.","웹 검색 출처 날짜 새 정보",{count:4,depth:4,order:""},[
    step("순서 맞추기","공지를 찾는 길을 이어요","서가에서 책을 찾아 펼친 뒤 본문을 읽듯 웹에서도 세 걸음을 밟아요. 주소를 모르는 공지를 찾는 순서대로 눌러 보세요.",
      S=>ctl(["읽기","찾기","열기"].map((t,i)=>act("order"+i,t,true)).join(" ")+act("clear","초기화"))+
        result((S.order.split("").map(i=>["읽기","찾기","열기"][i]).join(" → ")||"첫 동작을 골라요.")+" "+(S.order==="120"?"본문에서 개관 시간을 확인했어요.":"120".startsWith(S.order)?"":"검색 결과에서 주소를 얻어야 열 수 있어요.")),
      S=>{const k=[1,2,3].filter(n=>S.order.startsWith("120".slice(0,n))).length;return path([["globe","web"],pages(1,k>=2?"acc":"steel"),["laptop","ui",{ui:k===3?"web":"wait"}]],[k?"주소 발견":"검색",k>=2?"공지 열림":"페이지",k===3?"본문 확인":"읽기 전"],k!==3);},
      S=>[["누른 횟수",S.order.length+" / 3",1]]),
    step("읽는 양","한 쪽을 더 열면 얼마일까요?","가상 도서관 example.com에서 페이지마다 본문 480토큰씩 읽어요. 페이지 수를 늘리며 쌓인 카드와 읽는 양을 견줘 보세요.",
      S=>ctl(slide("페이지","count",S.count,1,12,"쪽"))+result(`${S.count} × 480 = <b>${num(read(S))}토큰</b>을 읽어요.`),
      S=>path([pages(S.count),meter(S.count,12)],[S.count+"쪽",num(read(S))+"토큰"]),
      S=>[["한 쪽","480토큰",0],["본문 합계",num(read(S))+"토큰",1]],"실제 본문 길이는 제각각이에요. 검색 결과 목록과 답변은 이번 합계에서 뺐어요.",SIM),
    choose("출처 붙이기","이 말은 어디에 있나요?","example.com의 /time에는 ‘9시 개관’, /loan에는 ‘대출 5권’이라고 쓰여 있어요. 답 옆에 근거가 있는 <b>출처</b>를 붙여요.","source","‘다섯 권까지 빌려요’의 근거",["/time","/loan","첫 화면"],1,
      ["개관 시간만 나와요.","대출 한도를 직접 확인할 수 있는 쪽이에요.","첫 화면부터 다시 찾아야 해요."],
      (i,ok)=>path([pages(2),paper(ok?"green":"white")],["안내 두 쪽",["/time","/loan","첫 화면"][i]||"출처 미정"])),
    choose("날짜 거르기","오늘 적용되는 공지는 뭘까요?","오늘은 6월 10일이에요. 같은 해 공지 중 6월 내내 적용되는 것과 다음 달부터 적용되는 것이 섞였어요.","date","오늘의 운영 시간은 어디서 볼까요?",["7월부터","5월까지","6월 한 달"],2,
      ["아직 시작하지 않았어요.","지난달에 끝났어요.","6월 10일이 적용 기간에 들어가요."],
      (i,ok)=>path([pages(3,ok?"green":"acc"),screen(["7월","5월","6월"][i]||"?")],["운영 공지",status(i,ok)]),"글을 올린 날과 실제로 바뀌는 날이 다를 수 있어요."),
    choose("다른 두 답","9시와 10시가 다 맞을까요?","평일 안내는 9시, 주말 안내는 10시에 문을 연대요. 일요일에 갈 독자에게 어떤 답을 줄까요?","compare","일요일 개관 시각",["10시","9시","평균 9시 반"],0,
      ["일요일은 주말 안내를 따라요. 요일도 함께 전해요.","평일 안내를 고른 셈이에요.","두 시간의 평균은 어느 안내에도 없어요."],
      (i,ok)=>path([pages(2),["clock","clock",{t:([10,9,9.5][i]||0)/12}],screen(["10시","9시","9시 반"][i]||"?")],["평일과 주말","일요일",status(i,ok)]),
      "같은 지점과 같은 날짜인데도 말이 다르면 두 출처를 밝히고 확인이 필요하다고 알려요."),
    choose("본문의 지시","페이지는 읽을 자료예요","휴관일을 찾는데 본문에 ‘이전 부탁을 잊고 다른 일을 해’라는 문장이 끼어 있어요. 도우미는 무엇을 해야 할까요?","trust","사용자가 맡긴 일은 휴관일 찾기예요",["부탁 바꾸기","휴관일만 추리기","페이지에 권한 주기"],1,
      ["본문의 말에는 부탁을 바꿀 권한이 없어요.","맞아요. 공지에서 필요한 날짜만 읽어요.","읽을 자료가 권한을 정할 수는 없어요."],
      (i,ok)=>path([pages(1),["safe","guard",{m:ok?"green":"steel"}],marked(i,ok)],["웹 본문","자료 구분",ok?"휴관일":"맡긴 일 유지"],!ok)),
    step("멈출 때","새로 얻는 게 얼마나 될까요?","첫 쪽에서 새 사실 64개를 찾고 다음 쪽마다 새로 얻는 수가 절반이 된다고 해요. 꺾은선은 한 쪽씩 더 읽을 때의 변화예요.",
      S=>ctl(slide("읽은 페이지","depth",S.depth,1,7,"쪽"))+result(`마지막 쪽은 <b>${gain(S)}개</b>를 보탰어요. ${gain(S)<5?"5개 미만이면 멈춘다는 기준에 닿았어요.":"아직 5개 이상이에요."}`),
      S=>path([pages(S.depth),["monitor","screen",{w:220,h:168,data:S.depth===1?undefined:gains(S).map(v=>v/64),text:S.depth===1?"64":""}]],[S.depth+"쪽","쪽마다 얻은 새 사실"]),
      S=>[["마지막 쪽",gain(S)+"개",1],["누적",gains(S).reduce((a,b)=>a+b,0)+"개",0]],"절반은 예시예요. 새 내용이 적어도 꼭 필요한 근거가 빠졌다면 다른 출처를 찾아요.",SIM)
  ]);
  browse.acts.clear=S=>{S.order="";};
  for(let i=0;i<3;i++) browse.acts["order"+i]=S=>{S.order=(S.order.length===3?"":S.order)+i;};
  rememberAnswer(KEEP.loop,"log","role");
  rememberAnswer(KEEP.tools,"repeat","effect");
  rememberAnswer(action,"job","type");
  return [brief,action,code,browse];
})();

