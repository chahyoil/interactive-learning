"use strict";

const [SCOPE, TYPECHK, REGS, OPTIM] = (()=>{
  const choose=(s,title,opts)=>picks(title,"v",opts,s.v);
  const slider=(s,title,max)=>range(title,"v",s.v,0,max,1,s.v,"0",String(max));
  function step(n,h,b,r,view){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
      c:s=>{const [control,note]=view(s); return ctl(control)+"<p>"+note+"</p>";},
      hud:s=>view(s)[2], scene:s=>view(s)[3]};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:"설명용 작은 언어예요. "+SIM,
      init:()=>({step:0,v:0}),enter:s=>{s.v=0;},
      goals:steps.map(({n},i)=>[n,i]).filter((_,i)=>i%2===0),hud:s=>steps[s.step].hud(s),steps};
  }
  // 나무의 가로 위치와 깊이를 등각 좌표로 바꿔요.
  function tree(nodes,edges){
    const B=[],L=[],W=[];
    for(const [id,u,level,label,text,m="steel",art="chip"] of nodes){
      const t=level*132-132;
      const b=part(art,id,t+u,t-u,{w:82,d:66,h:art==="drawers"?60:34,r:2,c:2,
        open:m==="sun"?0:-1,m,text,fs:21});
      B.push(b);
      L.push((level===0?above:under)(b,label,{dy:level===0?-52:59}));
    }
    for(const [a,b,active] of edges){
      const point=i=>[B[i].x+41,B[i].y+33,12];
      const f=point(a),t=point(b);
      const at=k=>f.map((v,i)=>v+(t[i]-v)*k);
      W.push({p:[at(.26),at(.74)],tone:active?"acc":"mute",...(active?{flow:go2(1.1),arrow:1}:{})});
    }
    return {B,L,W};
  }
  const drawer=(id,u,d,label,on)=>[id,u,d,label,"",on?"sun":"steel","drawers"];
  const read=(u,d,name,bad=false)=>["read",u,d,"읽기 "+name,name,bad?"bad":"acc"];
  const found=v=>[["읽은 값",v??"오류",1]];
  const scope=lesson("scope","이름이 가리키는 것","같은 이름을 만나면 어느 서랍을 열까요?","변수 범위 가리기 기호표 선언",[
    step("이름 붙이기","서랍에 이름표를 붙여요","서랍에 x라고 쓰고 수를 넣어요. 이 작은 언어에서 값을 담아 두는 칸을 <b>변수</b>라고 해요.",
      "이름은 그대로 두고 칸에 든 값만 바꿀 수 있어요.",s=>[
      slider(s,"x에 넣을 수",9),"서랍의 이름은 x 그대로예요. 지금 읽은 값은 <b>"+s.v+"</b>예요.",found(s.v),
      tree([drawer("outer",0,0,"x = "+s.v,true),read(-78,1,"x")],[[1,0,true]])]),
    step("두 칸","두 방에 같은 이름표가 있어요","큰 방 안에 작은 방이 있어요. 각 방에 x를 하나씩 만들어요. 이름을 쓸 수 있는 범위를 <b>스코프</b>라고 해요.",
      "중괄호로 묶은 코드가 한 방을 이루는 언어가 있어요.",s=>[
      choose(s,"읽을 곳",["바깥","안쪽"]),s.v?"안쪽 x의 값은 8이에요.":"바깥에서는 안쪽 칸이 보이지 않아요.",found(s.v?8:2),
      tree([drawer("outer",0,0,"밖 x = 2",!s.v),drawer("inner",85,1,"안 x = 8",s.v),read(s.v?25:-85,s.v?2:1,"x")],[[0,1,false],[2,s.v,true]])]),
    step("가리기","안에서 x를 읽어 보세요","바깥 x는 2예요. 안쪽에 x를 또 만들면 가까운 이름이 먼 이름을 <b>가려요</b>. 안에서 읽을 값을 짚어 보세요.",
      "가려진 바깥 칸도 남아 있어요. 방을 나오면 다시 읽을 수 있어요.",s=>[
      choose(s,"안쪽에서 읽은 x는?",["골라 보기","2","8"]),["두 서랍의 위치를 살펴보세요.","2는 바깥 값이에요. 안쪽에서 먼저 찾아요.","맞아요. 안쪽에서 8을 찾고 멈춰요."][s.v],
      [["예상",["?","2","8"][s.v]]],tree([drawer("outer",0,0,"밖 x = 2",s.v===1),drawer("inner",-80,1,"안 x = 8",s.v===2),read(0,2,"x",s.v===1)],[[1,0,false],[2,1,s.v>0]])]),
    step("찾는 순서","한 층씩 바깥으로 올라가요","안쪽에는 y만 있어요. x를 읽는 자리에서 시작해 나무를 따라 올라가 보세요.",
      "옆방에 있는 x는 더 가까워 보여도 찾는 길에 없어요.",s=>[
      choose(s,"찾는 위치",["출발","안","밖"]),["x를 쓴 곳에서 시작해요.","y만 보이니 한 층 더 올라가요.","바깥에서 x를 찾았어요. 답은 2예요."][s.v],
      [["살핀 방",s.v+"개"]],tree([drawer("outer",0,0,"밖 x = 2",s.v===2),drawer("inner",-83,1,"안 y = 8",s.v===1),drawer("side",83,1,"옆 x = 5",false),read(-15,2,"x")],[[3,1,s.v>=1],[1,0,s.v===2],[2,0,false]])]),
    step("만드는 때","만들기 전에 읽으면 어떨까요?","이 언어에서는 이름을 만드는 줄부터 쓸 수 있어요. 다른 방에는 z가 없어요. 두 줄의 순서를 바꿔 보세요.",
      "이름을 만드는 일을 <b>선언</b>이라고 해요. 선언이 효력을 내는 시점은 언어마다 달라요.",s=>[
      choose(s,"먼저 할 일",["z 읽기","z 만들기"]),s.v?"z를 만들고 5를 넣어서 읽을 수 있어요.":"아직 z가 없어요. 0으로 대신하지 않고 오류를 알려요.",found(s.v?5:null),
      tree([drawer("outer",0,0,"밖 x = 2",false),drawer("inner",70,1,s.v?"z = 5":"빈 방",s.v),read(-5,2,"z",!s.v)],[[2,1,true],[1,0,!s.v]])]),
    step("표 만들기","이름마다 칸 번호를 적어요","방에 들어갈 때마다 이름과 칸 번호를 적어요. 번역할 때 이런 정보를 모아 둔 표를 <b>기호표</b>라고 해요.",
      "방을 나가면 그 방의 표를 찾는 대상에서 빼요.",s=>{
      const rows=[["밖 x",1],["안 y",2],["안 x",3]].slice(0,s.v+1);
      return [choose(s,"어디까지 적을까요?",["밖 x","+ 안 y","+ 안 x"])+table(["이름","칸"],rows),
        "지금 x를 찾으면 "+(s.v===2?3:1)+"번 칸이에요.",[["등록",rows.length+"개"]],
        tree([drawer("outer",0,0,"x → 1",!s.v),...rows.slice(1).map(([n,k],i)=>drawer("entry"+k,i?90:-90,1,n+" → "+k,k===rows.length))],rows.slice(1).map((_,i)=>[0,i+1,true]))];}),
    step("이름 바꾸기","같은 칸을 쓰는 곳도 바꿔요","안쪽 x를 y로 바꾸려고 해요. 선언만 고칠 때와 읽는 곳까지 고칠 때를 견줘 보세요.",
      "새 이름이 이미 쓰이고 있는지도 살펴야 해요. 엉뚱한 칸을 읽어도 오류가 안 날 수 있어요.",s=>{
      const name=s.v?"y":"x",use=s.v===2?"y":"x",near=name===use;
      return [choose(s,"고칠 곳",["원래대로","선언만","둘 다"]),["안쪽 x에서 8을 읽어요.","남은 x가 바깥을 가리켜 답이 2로 바뀌어요.","이름은 달라도 같은 칸에서 8을 읽어요."][s.v],found(near?8:2),
        tree([drawer("outer",0,0,"밖 x = 2",!near),drawer("inner",-85,1,"안 "+name+" = 8",near),read(10,2,use)],[[2,1,true],[1,0,!near]])];})
  ]);

  const kinds=["수","글자","참거짓"], samples=["3","'봄'","참"];
  function plus(i,j){return i===j&&i<2?kinds[i]:"오류";}
  function expr(i,j,phase=2,op="+"){
    const result=op==="+"?plus(i,j):"참거짓";
    return tree([["op",0,0,phase===2?result:"검사 중",op,phase<2?"steel":result==="오류"?"bad":"sun"],
      ["left",-94,1,kinds[i],samples[i],"teal"],["right",94,1,kinds[j],samples[j],phase?"violet":"steel"]],
      [[1,0,phase!==1],[2,0,phase>=1]]);
  }
  const type=lesson("typechk","종류 맞춰 보기","나무 끝에서 시작해 식의 종류를 알아봐요.","타입 종류 검사 정적 동적 추론",[
    step("세 종류","값마다 다른 표를 달아요","물건을 나눠 담듯 이 작은 언어는 값을 세 갈래로 나눠요. 값의 종류를 <b>타입</b>이라고 해요.",
      "따옴표로 감싼 '3'은 숫자처럼 보여도 글자예요.",s=>[
      choose(s,"값",samples),["3은 개수를 셀 때 써요.","'봄'은 글자를 이어 쓸 수 있어요.","참과 거짓은 조건이 맞는지 나타내요."][s.v],
      [["종류",kinds[s.v],1]],tree([["op",0,0,kinds[s.v],"?", "sun"],["left",0,1,"값",samples[s.v],"teal"]],[[1,0,true]])]),
    step("덧셈 규칙","더할 두 값을 골라요","여기서 +는 수끼리 더하거나 글자끼리 이어요. 서로 다른 종류를 섞으면 어떻게 될까요?",
      "같은 기호라도 어떤 종류를 받을지는 언어가 정해요.",s=>{
      const i=s.v===1?1:0,j=s.v?1:0;
      return [choose(s,"식",["3 + 3","'봄' + '봄'","3 + '봄'"]),["두 수를 더하면 6이에요.","두 글자를 이으면 '봄봄'이에요.","수와 글자를 함께 받는 규칙이 없어요."][s.v],[["검사",plus(i,j)]],expr(i,j)];}),
    step("아래에서 위로","작은 식의 답에 종류를 붙여요","(3 + 3) &gt; 2를 검사해요. 잎에서 구한 종류를 위로 올려 다음 기호에 건네요.",
      "비교 기호는 수 두 개를 받아도 결과는 참거짓이에요.",s=>[
      choose(s,"어디까지 검사할까요?",["잎","+","&gt;"]),["3과 3, 그리고 2는 수예요.","수끼리 더한 자리에는 수라고 적어요.","두 수를 비교하니 식 전체는 참거짓이에요."][s.v],
      [["식 전체",s.v===2?"참거짓":"검사 중"]],tree([["cmp",0,0,s.v===2?"참거짓":"?",">",s.v===2?"sun":"steel"],["op",-70,1,s.v?"수":"?","+",s.v?"sun":"steel"],["r",90,1,"수","2","teal"],["left",-150,2,"수","3","teal"],["right",10,2,"수","3","teal"]],[[3,1,s.v===1],[4,1,s.v===1],[1,0,s.v===2],[2,0,s.v===2]])]),
    step("실행 전","건너뛸 줄도 미리 살펴요","실행 전에 코드를 살피는 <b>정적 검사</b>를 해요. 이번 검사기는 실행하지 않을 방의 식도 확인해요.",
      "종류가 맞아도 계산 결과가 의도한 값인지는 따로 확인해야 해요.",s=>[
      choose(s,"건너뛸 방의 식",["3 + 참","3 + 3"]),s.v?"수끼리라서 검사를 통과해요.":"참은 수가 아니어서 실행 전에 걸려요.",[["실행 전",s.v?"통과":"오류"]],expr(0,s.v?0:2)]),
    step("실행 중","그 줄에 닿을 때 검사해요","이번에는 계산하는 순간 값의 종류를 살피는 <b>동적 검사</b>만 써요. 3 + 참이 든 방에 들어가 볼까요?",
      "시험할 때 지나지 않은 길에 실수가 숨어 있을 수 있어요.",s=>[
      choose(s,"실행 경로",["건너뛰기","들어가기"]),s.v?"덧셈을 하려다 수와 참거짓이 만나 멈춰요.":"덧셈을 하지 않아 이 오류도 드러나지 않아요.",[["덧셈",s.v?"오류":"생략"]],
      s.v?expr(0,2):tree([["path",0,0,"조건","거짓","acc"],["op",-90,1,"건너뜀","+"],["end",90,1,"끝","✓","green"]],[[0,1,false],[0,2,true]])]),
    step("종류 적기","이름 옆에 종류를 써 봐요","x에 3을 넣어요. 이름 옆에 종류를 적으면 그 약속과 넣을 값을 대조할 수 있어요.",
      "종류를 생략해도 실행 전에 검사하는 언어가 있어요. 표기법만 보고 검사 시점을 알 수는 없어요.",s=>[
      choose(s,"선언",["x = 3","x 수 = 3","x 글자 = 3"]),["값을 보고 수로 알아내요.","적어 둔 수와 맞아요.","글자 칸에 수를 넣으려 해서 막혀요."][s.v],
      [["검사",s.v===2?"오류":"통과"]],tree([["op",0,0,"x에 넣기","=",s.v===2?"bad":"sun"],["decl",-88,1,["생략","수","글자"][s.v],"x","violet"],["left",88,1,"수","3","teal"]],[[1,0,true],[2,0,true]])]),
    step("자동 추론","식을 따라 종류를 알아내요","y의 종류를 비워 두고 식만 줘요. 규칙을 따라 빈 곳을 채우는 일을 <b>타입 추론</b>이라고 해요.",
      "여기서는 결과를 계산하지 않아도 기호와 두 값의 종류만으로 충분해요.",s=>{
      const i=+(s.v===1),op=s.v===2?">":"+",k=op==="+"?plus(i,i):kinds[2];
      const g=expr(i,i,2,op);g.L[0].text="y · "+k;
      return [choose(s,"y에 넣을 식",["3 + 3","'봄' + '봄'","3 &gt; 3"]),"두 입력의 종류는 ‘"+kinds[i]+"’예요. "+op+" 규칙에 따라 y에 ‘"+k+"’를 적어요.",[["y",k,1]],g];})
  ]);
  // 두 기계 모두 명령 한 개를 한 줄로 세요.
  function run(code,x){
    const stack=[];
    for(const t of code){
      if(t==="+"||t==="×"){
        const b=stack.pop(),a=stack.pop();
        stack.push(t==="+"?a+b:a*b);
      }else stack.push(t==="x"?x:Number(t));
    }
    return stack.at(-1);
  }
  function bench(items){
    const B=[],L=[],W=[];
    items.forEach(([art,id,label,o={}],i)=>{
      const u=(i-(items.length-1)/2)*105;
      const b=part(art,id,u*1.55,-u*.45,o);
      B.push(b); L.push((i%2?under:above)(b,label,{dy:i%2?72:-54}));
      if(i) W.push(link(B[i-1],b,{flow:go2(1.5),turn:"m"}));
    });
    return {B,L,W};
  }
  const reg=(id,v,m="sun")=>["chip",id,id+" = "+v,{text:String(v),m}];
  const screen=v=>["monitor","out","결과",{text:String(v),fs:28}];
  function compare(a,b,label1,label2){
    const B=[],L=[];
    [a,b].forEach((n,i)=>{
      const u=i?105:-105;
      const bar=part("bar","count"+i,u,-u,{h:n*21,w:92,d:82,m:i?"sun":"acc",grow:1});
      B.push(bar);L.push(above(bar,n+"줄",{dy:-56}),under(bar,i?label2:label1));
    });
    return {B,L};
  }
  // 오른쪽 가지부터 A에 계산해요. 각 줄은 A에 값을 쓰거나 A와 인수를 계산해요.
  const programs=[
    ["x + 3","x 3 +","x +3"],
    ["x + 3 × 4","x 3 4 × +","3 ×4 +x"],
    ["(x + 3) × 4","x 3 + 4 ×","x +3 ×4"]
  ];
  function pair(i,x){
    const [form,p,q]=programs[i],stack=p.split(" "),ops=q.split(" ");
    let a;
    const trace=ops.map(t=>{
      const arg=t.length===1?t:t.slice(1),v=arg==="x"?x:Number(arg);
      a=t.length===1?v:t[0]==="+"?a+v:a*v;
      return a;
    });
    return {form,stack,ops,trace,a,b:run(stack,x)};
  }
  const counts=(p,q)=>[["스택",p.length+"줄"],["레지스터",q.length+"줄",1]];
  const regs=lesson("regs","칸에 담아 계산하기","명령에 칸 이름을 적으면 무엇이 달라질까요?","레지스터 명령 배정 메모리",[
    step("이름 있는 칸","번호표가 붙은 작은 칸이에요","책상 위 연필꽂이처럼 바로 꺼내 쓰는 칸을 <b>레지스터</b>라고 해요. 이 작은 기계는 A와 B 중 하나를 골라 2를 더해요.",
      "여기서는 A +2가 A에 2를 더하고 같은 칸에 답을 쓰는 한 줄이에요.",s=>[
      choose(s,"실행할 명령",["A +2","B +2"]),s.v?"B만 5에서 7이 돼요.":"A만 3에서 5가 돼요.",[["A",s.v?3:5],["B",s.v?7:5]],
      tree([["unit",0,0,"더하기","+2","acc"],["A",-93,1,"A",s.v?"3":"5",s.v?"steel":"sun"],["B",93,1,"B",s.v?"7":"5",s.v?"sun":"steel"]],[[0,1,!s.v],[0,2,s.v]])]),
    step("줄 수 비교","같은 식을 몇 줄로 쓸까요?","스택에서는 x와 수, +와 ×가 각각 한 줄이에요. 칸 기계는 A에 넣을 첫 값도 한 줄로 세요.",
      "여기서 A x는 x를 A에 복사해요. 명령 수만으로 실행 시간을 알 수는 없어요.",s=>{
      const {stack:p,ops:q}=pair(s.v,2);
      return [choose(s,"식",programs.slice(0,2).map(a=>a[0])),
        "스택은 "+p.join(" ")+"예요. 칸 기계는 A "+q.join(", A ")+"예요.",counts(p,q),compare(p.length,q.length,"스택","레지스터")];}),
    step("칸 부족","잠시 맡겼다가 다시 가져와요","(2 + 3) × (4 + 5)를 계산해요. 두 합을 따로 구해야 하는데 칸이 하나뿐이면 5를 어디에 둘까요?",
      "여기서는 따로 저장하고 다시 읽어요. 계산할 때는 읽어 온 값을 바로 쓸 수 있어요.",s=>[
      choose(s,"사용할 칸",["한 칸","두 칸"]),s.v?"B에 5를 두고 A에서 9를 만들어요.":"5를 메모리에 맡겨 A를 비우고 9를 만들어요. 마지막에 5를 읽어 곱해요.",
      [["추가 명령",s.v?0:2],["답",(2+3)*(4+5),1]],bench([s.v?reg("B",5,"teal"):["drawers","mem","메모리 5",{open:0,r:2,c:2}],reg("A",9),screen(45)])]),
    step("한 번에","값 읽기와 더하기를 묶어요","A에는 12가 있고 메모리의 x는 2예요. 이 기계는 메모리 값을 바로 더하는 명령도 쓸 수 있어요.",
      "한 줄로 적어도 안에서는 메모리에서 값을 가져오는 일이 필요해요.",s=>{
      const code=s.v?["A +x"]:["B x","A +B"];
      return [choose(s,"가져오는 방법",["B에 먼저","바로 더하기"]),code.join(", ")+"를 실행하면 A는 14예요.",[["명령",code.length+"줄"],["A",12+2]],bench([["drawers","mem","x = 2",{open:1}],...s.v?[]:[reg("B",2,"teal")],reg("A",14)])];}),
    step("두 방식 실행","괄호를 옮겨 두 답을 맞춰요","x는 2예요. 스택은 맨 위 두 값을 쓰고, 칸 기계는 A에 있던 값으로 계산을 이어 가요.",
      "곱셈부터 할 때는 A에 3을 먼저 넣고, 마지막에 x를 더해요.",s=>{
      const {stack:p,ops:q,trace,a,b}=pair(s.v+1,2);
      const g=bench(trace.map((v,i)=>["chip","line"+i,"A "+q[i],{text:String(v),m:i===2?"sun":"teal"}]));
      return [choose(s,"계산할 식",programs.slice(1).map(a=>a[0])),"스택은 "+p.join(" ")+" 순서로 계산해요. 그림의 A 값은 "+trace.join(" → ")+" 순서예요.",[["스택 답",b],["A의 답",a,1]],g];}),
    step("칸 배정","마지막으로 읽은 칸을 돌려줘요","A에는 2, B에는 3이 있어요. 두 수를 더한 뒤에도 2가 필요할까요? 다음에 쓸 값을 지키며 답을 둘 칸을 골라요.",
      "값을 마지막으로 읽는 곳을 찾아 칸을 다시 쓰면 적은 칸으로도 계산할 수 있어요.",s=>[
      choose(s,"다음에 필요한 값",["2","3"]),s.v?"B에 3을 남기고 A에 합을 써요.":"A에 2를 남기고 B에 합을 써요.",[["합을 둘 칸",s.v?"A":"B",1]],
      tree([["unit",0,0,"합 5","+","acc"],["A",-100,1,"A",s.v?"5":"2",s.v?"sun":"steel"],["B",100,1,"B",s.v?"3":"5",s.v?"steel":"sun"]],[[0,1,s.v],[0,2,!s.v]])]),
    step("기계 선택","기계가 읽을 수 있는 말로 써요","x가 2일 때 작은 계산기에 x + 3을 보낼 거예요. 기계가 값을 꺼낼 곳을 어떻게 정하는지 살펴보세요.",
      "스택 명령을 받아서 실제 기계의 레지스터를 쓰는 명령으로 옮길 수도 있어요.",s=>[
      choose(s,"기계의 규칙",["맨 위에서 꺼내기","칸을 지정하기"]),s.v?"A x, A +3처럼 대상 칸을 적어요.":"x 3 +처럼 +에 칸 이름을 붙이지 않아요.",
      [["방식",s.v?"레지스터":"스택"]],bench([["doc","list","x + 3"],s.v?reg("A",5):["bucket","stack","스택",{n:1,max:3}],screen(5)])])
  ]);

  const tokens=t=>t.split(" ");
  function check(before,after,x){
    const a=run(tokens(before),x),b=run(tokens(after),x);
    return [["원래 답",a],["새 답",b],["검산",a===b?"같아요":"달라요",1]];
  }
  const long="x 0 + 3 4 × + 1 ×",short="x 12 +";
  const optim=lesson("optim","미리 계산해서 줄이기","불필요한 일을 덜어 내고 답을 대조해요.","최적화 상수 접기 중복 제거 검산",[
    step("미리 계산","바뀌지 않는 부분을 찾아요","재료를 미리 손질하듯 실행 전에 할 수 있는 계산을 찾아요. 이 작은 정수 언어에서 x는 실행할 때 받아요.",
      "정해진 수끼리 먼저 계산하는 일을 <b>상수 접기</b>라고 해요.",s=>{
      const x=s.v,a=3*4;
      return [slider(s,"x + 3 × 4의 x",9),"x가 "+x+"일 때 답은 "+(x+a)+"예요. 3 × 4는 x와 관계없이 "+a+"예요.",check("x 3 4 × +",short,x),
      tree([["sum",0,0,"답 "+(x+a),"+","sun"],["x",-92,1,"실행 때",String(x),"acc"],["fixed",92,1,"3 × 4",String(a),"green"]],[[1,0,true],[2,0,true]])];}),
    step("그대로인 값","답을 바꾸지 않는 일을 빼요","x에 0을 더하거나 1을 곱해도 같은 정수예요. 0을 곱하는 일도 지워도 될까요?",
      "여기서는 x를 읽는 동안 다른 일이 일어나지 않아요.",s=>{
      const p=["x 0 +","x 1 ×","x 0 ×"][s.v],a=run(tokens(p),7);
      return [choose(s,"x가 7일 때",["x + 0","x × 1","x × 0"]),a===7?"결과가 7이니 x만 남길 수 있어요.":"0과 7은 달라요. 곱셈만 빼면 안 돼요.",check(p,"x",7),bench([reg("x",7),["chip","op",a===7?"생략 가능":"생략 불가",{text:["+0","×1","×0"][s.v],m:a===7?"green":"bad"}],screen(a)])];}),
    step("중복 계산","같은 합을 두 번 써요","(x + 2) × (x + 2)에서 같은 합이 두 번 보여요. x가 그대로라면 합을 잠깐 보관해 두고 다시 써요.",
      "중간에 x가 달라지면 두 번째 합을 새로 구해야 해요.",s=>{
      const t=s.v+2;
      return [slider(s,"x",9),"한 번 구한 "+t+"를 양쪽에 넣으면 "+t+" × "+t+" = "+t*t+"예요.",check("x 2 + x 2 + ×",t+" "+t+" ×",s.v),
      tree([["sum",0,0,"x + 2",String(t),"sun"],["one",-95,1,"왼쪽",String(t),"teal"],["two",95,1,"오른쪽",String(t),"teal"],["mul",0,2,"답 "+t*t,"×","acc"]],[[0,1,true],[0,2,true],[1,3,true],[2,3,true]])];}),
    step("명령 세기","한 가지씩 줄여 세어 봐요","((x + 0) + 3 × 4) × 1을 스택 명령으로 펴요. 수와 이름, 기호를 하나에 한 줄씩 세요.",
      "줄어든 명령 수와 빨라진 정도가 꼭 같은 비율은 아니에요.",s=>{
      const p=["x 0 + 12 + 1 ×","x 12 + 1 ×",short][s.v],a=tokens(long).length,b=tokens(p).length;
      return [choose(s,"어디까지 줄일까요?",["3 × 4 계산","+ 0도 빼기","× 1도 빼기"]),"남은 명령은 "+p+"예요. 처음보다 "+(a-b)+"줄 줄었어요.",check(long,p,2),compare(a,b,"처음","줄인 뒤")];}),
    step("안 쓰는 값","결과를 어디서 쓰는지 따라가요","t에 3 × 4를 넣어요. 그다음 답을 만드는 줄에서 t를 쓸까요? 다른 곳은 이 칸을 보지 않아요.",
      "계산 중에 화면에 글을 쓰거나 오류가 날 수 있다면 값만 보고 지우면 안 돼요.",s=>[
      choose(s,"답을 만드는 줄",["x + 1","x + t"]),s.v?"답이 t에 달려 있어서 계산을 남겨요.":"t를 읽지 않아 곱셈과 저장을 함께 빼도 돼요.",[["t 계산",s.v?"유지":"삭제"],["답",2+(s.v?12:1)]],
      tree([["sum",0,0,"x = 2일 때",s.v?"14":"3","sun"],["x",-90,1,"x","2","teal"],["temp",90,1,s.v?"t 사용":"t 미사용","12",s.v?"acc":"off"]],[[1,0,true],[2,0,s.v]])]),
    step("직접 검산","두 명령 줄에 같은 x를 넣어요","앞에서 줄인 식 x + 12가 원래 식과 같은지 검산해요. 두 명령 줄을 따로 실행하고 답의 차이를 구해 보세요.",
      "몇 번 답이 같다고 모든 입력에서 같다는 증명이 되지는 않아요. 각 단계에서 정수 규칙도 확인해요.",s=>{
      const a=run(tokens(long),s.v),b=run(tokens(short),s.v);
      return [slider(s,"두 식에 넣을 x",20),"원래 답에서 새 답을 빼면 "+a+" − "+b+" = "+(a-b)+"이에요.",check(long,short,s.v),
        tree([["test",0,0,"차이 "+(a-b),"=","green"],["old",-100,1,"원래 식",String(a),"acc"],["new",100,1,"x + 12",String(b),"sun"]],[[1,0,true],[2,0,true]])];}),
    step("지나친 생략","같은 글이 다른 값을 읽어요","x + 2를 구한 뒤 x를 바꾸고 다시 x + 2를 구해요. 첫 답을 두 번째에도 쓰면 어떻게 될까요?",
      "답이 달라지는 입력을 하나만 찾아도 그 방법을 그대로 쓰면 안 된다는 걸 알 수 있어요.",s=>{
      const x=[2,5,9][s.v],a=x+2,b=2+2;
      return [choose(s,"처음 x는 2예요. 다음 x는?",["2","5","9"]),x===2?"이번에는 두 값이 같아요. 다음 x를 바꿔 보세요.":"다시 구하면 "+a+"인데 저장한 답은 4예요. 이때는 다시 계산해야 해요.",
        check("x 2 +","4",x),bench([reg("x",x),["chip","save","저장한 답",{text:String(b),m:a===b?"green":"bad"}],["monitor","out","다시 계산",{text:String(a)}]])];})
  ]);
  return [scope,type,regs,optim];
})();

{
  const code=["x","3","+","→x","x","2","×"];
  function trace(s){
    let x=s.x;
    const stack=[];
    const pc=s.step===6?s.writeAt:4+s.readAt;
    for(const t of code.slice(0,pc)){
      if(t==="→x") x=stack.pop();
      else if(t==="+"||t==="×"){
        const b=stack.pop(),a=stack.pop();
        stack.push(t==="+"?a+b:a*b);
      }else stack.push(t==="x"?x:+t);
    }
    return {pc,x,stack};
  }
  function scene(s){
    const {pc,x,stack}=trace(s);
    const B=code.slice(0,s.step===6?4:7).map((face,i)=>{
      const u=(i-(s.step===6?1.5:3))*55;
      return {id:"cmd"+i,x:u-32,y:-u-16,z:210,w:64,d:32,h:44,face,fs:22,tone:i===pc-1?"sun":i<pc?"acc":""};
    });
    B.push({id:"base",...CYL,x:-118,y:-18,z:0,w:136,d:136,h:14,tone:"dark"});
    stack.forEach((v,i)=>B.push({id:"val"+i,...CYL,x:-103,y:-3,z:14+i*50,w:106,d:106,h:48,face:String(v),fs:25,tone:i===stack.length-1?"sun":"acc"}));
    const box=part("drawers","var",100,-100,{w:98,h:85,r:2,c:2,open:pc===4||pc===5?0:-1});
    B.push(box);
    return {B,L:[under(B[s.step===6?4:7],"스택"),under(box,"x = "+x)],V:[[-180,180,280],[180,-180,0]]};
  }
  const hud=s=>{const {x,stack,pc}=trace(s);return [["실행",pc+"줄"],["x",x],["맨 위",stack.at(-1)??"비었어요",1]];};
  more(KEEP["stack-machine"],{init:{writeAt:0,readAt:0},goals:[["변수에 쓰기",0],["새 값 다시 읽기",1]],steps:[
    {n:"변수에 쓰기",h:"맨 위 값을 꺼내 x에 써요",k:"직접 해보기",legend:SIM,
      b:"<p>설명용 기계에 <b>→x</b> 명령을 더해요. x에 3을 더한 뒤 이 명령으로 답을 서랍에 옮겨 보세요.</p>",
      c:s=>ctl(range("실행한 명령","writeAt",s.writeAt,0,4,1,s.writeAt+"줄","준비","저장"))+"<p>"+["처음 x는 2예요.","x의 값 2를 복사해 쌓아요.","그 위에 3을 쌓아요.","합은 5예요. 아직 x는 2예요.","5를 꺼내 x에 쓰니 스택이 비어요."][s.writeAt]+"</p>",hud,scene},
    {n:"다시 읽기",h:"같은 x 명령이 새 값을 읽어요",k:"직접 해보기",legend:SIM,
      b:"<p>방금 저장한 x를 다시 읽어 두 배로 만들어요. 읽기와 쓰기 중 어느 쪽이 서랍의 값을 바꾸는지 살펴보세요.</p>",
      c:s=>ctl(picks("저장한 뒤 실행할 명령","readAt",["대기","x","x 2","x 2 ×"],s.readAt))+"<p>"+["스택은 비어도 x에 5가 남아요.","읽기는 복사라서 서랍에도 5가 있어요.","두 수가 곱셈을 기다려요.","답은 10이에요. 다시 쓰지 않아 x는 5예요."][s.readAt]+"</p>",hud,scene}
  ]});
}
