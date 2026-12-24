/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 세 레슨이 같은 작은 식 언어를 읽는다. at은 원문에서 시작하는 위치다.
function lex(src){
  const tokens=[];
  for(let i=0;i<src.length;){
    const at=i, ch=src[i++];
    if(/\s/.test(ch)) continue;
    let kind;
    if(/[0-9]/.test(ch)){
      kind="정수";
      while(i<src.length && /[0-9]/.test(src[i])) i++;
    }else if(/[a-z]/.test(ch)){
      kind="이름";
      while(i<src.length && /[a-z0-9]/.test(src[i])) i++;
    }else if("+*".includes(ch)) kind="연산";
    else if("()".includes(ch)) kind="괄호";
    else return {tokens,error:at};
    tokens.push({at,t:src.slice(at,i),kind});
  }
  return {tokens};
}
const symbol=t=>t==="*"?"×":t;
const opValue=(op,a,b)=>op==="+"?a+b:a*b;
function parse(src){
  const {tokens,error}=lex(src);
  let pos=0;
  const peek=()=>tokens[pos]?.t;
  function fail(msg){ throw new SyntaxError(msg); }
  function atom(){
    if(peek()==="("){
      pos++;
      const tree=sum();
      if(peek()!==")") fail("닫는 괄호가 필요해요.");
      pos++;
      return tree;
    }
    const token=tokens[pos];
    if(!token || !["이름","정수"].includes(token.kind)) fail("수나 이름, 여는 괄호가 필요해요.");
    pos++;
    return token;
  }
  function chain(read,op){
    let left=read();
    while(peek()===op) left={...tokens[pos++],left,right:read()};
    return left;
  }
  function sum(){ return chain(()=>chain(atom,"*"),"+"); }
  try{
    if(error!=null){ pos=tokens.length; fail("모르는 글자예요."); }
    const tree=sum();
    if(pos<tokens.length) fail("여기에 연산 기호가 필요해요.");
    return {tree,tokens};
  }catch(e){
    if(!(e instanceof SyntaxError)) throw e;
    return {tokens,msg:e.message,at:error??tokens[pos]?.at??src.length};
  }
}
function interpret(n,x){
  return n.left?opValue(n.t,interpret(n.left,x),interpret(n.right,x)):n.t==="x"?x:Number(n.t);
}
const demo="설명을 위해 만든 작은 언어로 계산해요. *는 곱하기예요.";
// 같은 높이의 조각이 화면에서 나란히 보이게 놓는다.
function piece(id,u,z,face,tone="",w=64){
  return {id,x:u-w/2,y:-u-16,z,w,d:32,h:44,face,tone,fs:23};
}
const slide=(s,label,max)=>range(label,"i",s.i,0,max,1,s.i+" / "+max,"처음","끝");
const advance=(s,max)=>{ s.i=s.i>=max?0:s.i+1; return s.i<max; };
const controls=(s,max)=>ctl('<div style="display:flex;align-items:baseline;gap:6px">'+act("tick",s.i===max?"처음으로":"한 걸음")+playBtn("tick","재생",950,1)+'</div>');

const L1=(()=>{
  const samples=[["12 + x2"],["12 + x2"],["12+3","1 2+3","123"],["x2+3","2x+3","ab12"],["2@3","2*3","(2+3)"]];
  const src=s=>samples[s.step][s.pick];
  function scan(s){
    const text=src(s), cut=text.slice(0,s.i), {tokens,error}=lex(cut);
    const last=tokens.at(-1);
    const pending=last && s.i<text.length && lex(text).tokens.some(t=>t.at===last.at && t.t.length>last.t.length);
    return {text,tokens,error,pending};
  }
  function scene(s){
    const {text,tokens,error,pending}=scan(s), B=[], W=[];
    const u=i=>(i-(text.length-1)/2)*48;
    [...text].forEach((ch,i)=>{
      const tone=s.step===0?(ch===" "?"ghost":i<2?"acc":i>4?"dark":""):
        i===error?"bad":i>=(error??s.i)?"ghost":"sun";
      B.push({...piece("ch"+i,u(i),144,ch===" "?"·":ch,tone,46),hit:s.step===1?["i",i+1]:undefined});
    });
    if(s.i){
      const x=u((error??s.i-1));
      B.push(prism("cursor",[[x-14,222],[x+14,222],[x,198]],{y:-x-6,t:12,tone:error!=null?"bad":"acc"}));
    }
    tokens.forEach(({t,kind,at},j)=>{
      const x=u(at+(t.length-1)/2), open=pending&&j===tokens.length-1;
      B.push({...piece("tok"+at,x,0,t,open?"sun":kind==="정수"?"acc":kind==="이름"?"dark":"",Math.max(50,t.length*42)),d:32});
      for(let i=at;i<at+t.length;i++) W.push({p:[[u(i),-u(i),144],[x,-x,42]],tone:open?"sun":"solid"});
    });
    return {B,W,V:[[-136,136,238],[136,-136,0]]};
  }
  const choose=s=>ctl(picks("코드를 바꿔 보세요","pick",samples[s.step],s.pick));
  return {id:"lexer",title:"글자를 낱말로",sub:"글자 사이에 어디까지가 한 조각인지 선을 그어 봐요.",
    legend:"가운뎃점은 빈칸이에요. 아래 줄에 읽은 조각이 모여요.",
    init:()=>({step:0}),enter:s=>{s.pick=0;s.i=s.step===0?0:s.step===1?1:src(s).length;},
    changed:(s,k)=>{if(k==="pick") s.i=src(s).length;},
    acts:{tick:s=>advance(s,src(s).length)},
    goals:[["글자와 토큰의 차이",1],["빈칸과 이름의 규칙",3],["모르는 글자 찾기",4]],
    hud:s=>{
      const {text,tokens,error,pending}=scan(s);
      return [["글자",text.length+"개"],["완성한 토큰",tokens.length-(pending?1:0)+"개",1],["상태",error!=null?(error+1)+"번째 글자 오류":pending?"읽는 중":s.i===text.length?"끝":s.i?"계속":"시작"]];
    },
    steps:[
      {n:"원문",k:"개념",h:"12는 한 수인데 두 글자예요",b:"<p>코드 <b>12 + x2</b>에서 1과 2는 붙여서 읽어요. 뒤의 2는 어떨까요? 여기서는 x2가 통째로 변수 이름이에요.</p><p>이렇게 뜻을 가진 한 조각을 <b>토큰</b>이라고 해요.</p>",legend:"가운뎃점은 빈칸이에요. 12와 x2는 각각 두 글자가 한 토큰이 돼요.",scene},
      {n:"한 글자씩",k:"직접 해보기",h:"다음 글자도 숫자인가요?",b:"<p><b>어휘 분석기</b>는 글자를 읽어 토큰을 만들어요. 아래의 노란 조각은 아직 뒤에 글자가 더 붙어요.</p>",c:s=>controls(s,src(s).length),scene},
      {n:"빈칸",k:"직접 해보기",h:"빈칸에서 수가 끝나요",b:"<p>숫자가 이어지면 한 수로 모아요. 빈칸은 건너뛰지만 그 너머까지 이어 읽지는 않아요. 12 사이를 띄우면 토큰이 몇 개 늘까요?</p>",c:choose,scene},
      {n:"이름",k:"직접 해보기",h:"첫 글자가 규칙을 정해요",b:"<p>여기서 이름은 영문 소문자로 시작하고 뒤에 숫자도 붙어요. x2와 2x를 비교해 보세요.</p>",c:s=>choose(s)+"<p>"+scan(s).tokens.map(t=>t.t+" · "+t.kind).join("　")+"</p>",scene},
      {n:"낯선 글자",k:"직접 해보기",h:"읽을 수 없는 곳에서 멈춰요",b:"<p>이 언어는 기호 중에 +, *, (, )만 알아요. @에서 멈춘 식을 고쳐 보세요.</p><p>조각을 다 읽고 나면 이 순서가 맞는지도 살펴봐야 해요.</p>",c:choose,scene}
    ]};
})();

const L2=(()=>{
  const normal=["2+3*4","(2+3)*4","2*3+4"], broken=["2+*4","(2+3","2 3","2+4"];
  const options=s=>s.step===4?broken:normal;
  const read=s=>parse(options(s)[s.pick]);
  function scene(s){
    const {tokens,tree,at}=read(s), B=[],W=[];
    if(!tree||!s.step){
      const list=at===options(s)[s.pick].length?[...tokens,{t:"끝",at}]:tokens;
      list.forEach((n,i)=>B.push(piece("n"+n.at,(i-(list.length-1)/2)*56,0,symbol(n.t),n.at===at?"bad":n.kind==="연산"?"sun":"")));
      return {B};
    }
    return drawTree(tree,tokens,s.step===3?s.i:0);
  }
  // 잎 노드를 왼쪽부터 놓고 두 자식의 한가운데에 부모를 놓는다.
  function drawTree(tree,tokens,progress){
    const B=[], W=[];
    let leaf=0;
    function put(n,depth){
      const z=220-depth*110, id="n"+n.at;
      let u;
      if(n.left){
        const a=put(n.left,depth+1), b=put(n.right,depth+1);
        u=(a+b)/2;
        for(const v of [a,b]) W.push({p:[[u,-u,z],[v,-v,z-78]],tone:"solid thick"});
      }else u=(leaf++-(tokens.filter(t=>t.kind==="정수").length-1)/2)*104;
      const done=n.left && progress>=2-depth;
      B.push({...piece(id,u,z,done?String(interpret(n)):symbol(n.t),done?"acc":n.left?"sun":""),...WHEEL,h:62});
      return u;
    }
    put(tree,0);
    return {B,W};
  }
  const choice=s=>ctl(picks("식을 골라 보세요","pick",options(s),s.pick));
  return {id:"parser",title:"문장 구조 나무",sub:"어떤 두 수를 먼저 묶을지 가지를 따라 확인해요.",legend:demo,drawTree,
    init:()=>({step:0}),enter:s=>{s.pick=s.step===2?1:0;s.i=0;},acts:{tick:s=>advance(s,2)},
    goals:[["곱셈이 먼저 묶이는 이유",1],["괄호와 계산 순서",3],["문법 오류의 위치",4]],
    hud:s=>{
      const {tree,at}=read(s);
      return [["식",options(s)[s.pick]],...(!tree?[["오류",at+1+"번째",1]]:!s.step?[["토큰",read(s).tokens.length+"개"]]:[["마지막 연산",symbol(tree.t)],["값",s.step===3&&s.i<2?"?":interpret(tree),1]])];
    },
    steps:[
      {n:"순서",k:"개념",h:"왼쪽부터 더하면 될까요?",b:"<p>2 + 3 × 4에서 먼저 더하면 20, 먼저 곱하면 14예요. 토큰 줄에는 어느 두 수가 한 쌍인지 선이 없어요.</p>",scene},
      {n:"가지",k:"원리",h:"곱셈을 먼저 한 묶음으로 봐요",b:"<p>문법에 맞춰 조각을 묶는 도구가 <b>파서</b>예요. 여기선 + 양쪽에서 곱셈이 이어지는 만큼 먼저 묶어요.</p><p>이렇게 만든 <b>구문 나무</b>에서 +의 오른쪽 가지는 3 × 4 전체예요.</p>",scene},
      {n:"괄호",k:"직접 해보기",h:"괄호 안에 작은 나무가 자라요",b:"<p>여는 괄호를 만나면 안쪽 식을 별도로 읽어요. 닫는 괄호까지 만든 나무를 한 수처럼 붙여요. 꼭대기 기호가 어떻게 바뀌나요?</p>",c:choice,scene},
      {n:"계산",k:"직접 해보기",h:"아래 두 값이 있어야 계산해요",b:"<p>끝에 달린 수부터 올라가요. 기호가 값으로 바뀔 때마다 위쪽 가지에서 그 값을 쓸 수 있어요.</p>",c:s=>choice(s)+controls(s,2),scene},
      {n:"문법",k:"직접 해보기",h:"다 아는 글자인데 왜 틀릴까요?",b:"<p>+ 바로 뒤에 *가 오면 곱할 왼쪽 값이 없어요. 파서가 더 읽지 못한 자리를 빨갛게 표시했어요.</p>",c:s=>choice(s)+"<p>"+(read(s).msg||"두 수가 +로 이어져 나무가 완성됐어요.")+"</p>",scene}
    ]};
})();

// 왼쪽, 오른쪽, 부모 순서로 명령을 내보낸다.
function compileTree(n){
  return n.left?[...compileTree(n.left),...compileTree(n.right),n.t]:[n.t];
}
function foldTree(n){
  if(!n.left) return n;
  const left=foldTree(n.left), right=foldTree(n.right);
  if(left.kind==="정수" && right.kind==="정수")
    return {t:String(opValue(n.t,+left.t,+right.t)),kind:"정수",at:n.at};
  return {...n,left,right};
}
function execute(code,x){
  const stack=[];
  let action="준비";
  for(const t of code){
    if(t==="+"||t==="*"){
      const b=stack.pop(), a=stack.pop();
      stack.push(opValue(t,a,b));
      action=a+symbol(t)+b+"="+stack.at(-1);
    }else{
      stack.push(t==="x"?x:+t);
      action=stack.at(-1)+" 넣기";
    }
  }
  return {stack,action};
}

const L3=(()=>{
  const forms=["2+3*4","(2+3)*4"];
  const source=s=>s.step>=2?"x+3*4":forms[s.pick];
  const tree=s=>parse(source(s)).tree;
  const code=s=>compileTree(s.fold?foldTree(tree(s)):tree(s));
  function machine(s){
    const list=code(s), pc=Math.min(s.i,list.length);
    return {...execute(list.slice(0,pc),s.x),pc,list};
  }
  function scene(s){
    const {list,stack,pc}=machine(s);
    if(s.step===0&&!s.flat){
      const {tree,tokens}=parse(source(s)), diagram=L2.drawTree(tree,tokens,0);
      diagram.B.forEach((b,i)=>b.id="cmd"+i);
      return diagram;
    }
    const B=list.map((t,i)=>piece("cmd"+i,(i-(list.length-1)/2)*57,216,symbol(t),i===pc-1?"sun":i<pc?"acc":""));
    B.push({id:"base",...CYL,x:-68,y:-68,z:0,w:136,d:136,h:14,tone:"dark"});
    stack.forEach((v,i)=>B.push({id:"val"+i,...CYL,x:-53,y:-53,z:14+i*50,w:106,d:106,h:48,face:String(v),fs:25,tone:i===stack.length-1?"sun":"acc"}));
    const L=[];
    if(s.step===1) L.push({id:"stack",x:0,y:0,z:0,dy:84,text:stack.length?"스택 · "+stack.length+"개":"빈 스택"});
    if(s.step===2||s.step===3) L.push(above(B[0],"x = "+s.x,{dy:-52}));
    return {B,L,V:[[-150,150,280],[150,-150,0]]};
  }
  // 호출별로 트리를 직접 읽거나 한 번 만든 명령을 다시 쓴다.
  function runs(s){
    const root=tree(s), log=[];
    let saved=s.mode===1?compileTree(root):null;
    for(let i=1;i<=s.i;i++){
      if(s.mode===2&&i===3) saved=compileTree(root);
      log.push({compiled:!!saved,value:saved?execute(saved,i).stack[0]:interpret(root,i)});
    }
    return log;
  }
  function history(s){
    const B=[];
    runs(s).forEach(({compiled,value},i)=>{
      const x=(i-2)*(s.step===5?62:90), y=s.step===5?-x:0;
      B.push({id:"call"+i,x:x-36,y:y-36,z:0,w:72,d:72,h:compiled?120:60,face:String(value),top:"x="+(i+1),tone:compiled?"acc":"sun"});
    });
    return {B,V:s.step===5?[[-160,160,192],[160,-160,-72]]:[[-220,0,146],[220,0,0]]};
  }
  const xCtl=s=>range("x 값","x",s.x,1,9,1,s.x,"1","9");
  return {id:"stack-machine",title:"뜻을 기계 말로",sub:"나무를 한 줄로 펴서 작은 계산기에 넣어 봐요.",legend:"위는 명령 줄, 아래는 값이 쌓이는 스택이에요. 설명용 기계예요.",
    init:()=>({step:0}),enter:s=>Object.assign(s,{pick:0,i:s.step<2?0:5,x:2,fold:0,flat:0,mode:s.step===5?2:0}),
    changed:(s,k)=>{if(k==="pick") s.i=0;},acts:{tick:s=>advance(s,code(s).length)},
    goals:[["나무에서 명령 꺼내기",0],["스택으로 식 계산하기",1],["미리 계산할 부분 찾기",3],["번역하는 시점 비교하기",5]],
    hud:s=>{
      if(s.step>=4){
        const log=runs(s), m=log.filter(v=>v.compiled).length;
        return [["직접 해석",log.length-m+"회"],["명령 실행",m+"회",1],["마지막 값",log.at(-1).value]];
      }
      const {list,pc,action,stack}=machine(s);
      return [["식",source(s)],["명령",pc+" / "+list.length,1],s.step<2?["방금 한 일",action]:["결과",stack.at(-1)]];
    },
    steps:[
      {n:"명령 줄",k:"직접 해보기",h:"기호를 두 값 뒤에 적어요",b:"<p>가지마다 왼쪽, 오른쪽, 맨 위 기호 순으로 적어요. 2 + 3 × 4가 <b>2 3 4 × +</b>로 펴져요.</p><p>수는 쌓고, 기호를 만나면 맨 위 두 수를 꺼내 계산한 뒤 답을 쌓아요.</p>",c:s=>ctl(picks("같은 식을 두 모습으로 봐요","flat",["나무","명령 줄"],s.flat)),scene,legend:"가지 끝에서 시작해 그 가지의 기호를 마지막에 적어요."},
      {n:"실행",k:"직접 해보기",h:"마지막에 넣은 수부터 꺼내요",b:"<p>이렇게 위에서 넣고 빼는 곳이 <b>스택</b>이에요. ×가 실행될 때 어떤 수가 남아 있는지 보세요.</p>",c:s=>ctl(picks("식","pick",forms,s.pick))+controls(s,5),scene},
      {n:"변수",k:"직접 해보기",h:"x 자리에 지금 값을 넣어요",b:"<p>이번 식은 <b>x + 3 × 4</b>예요. x 명령은 실행할 때 값을 읽어 쌓아요. x를 바꿔도 늘 같은 답이 나오는 가지를 찾아보세요.</p>",c:s=>ctl(xCtl(s)),scene},
      {n:"최적화",k:"직접 해보기",h:"3 × 4를 미리 12로 바꿔요",b:"<p>값이 정해진 가지를 수 하나로 줄이는 일을 <b>상수 접기</b>라고 해요. x가 달라져도 두 명령 줄의 답은 같아요.</p>",c:s=>ctl(picks("상수 접기","fold",["끄기","켜기"],s.fold)+xCtl(s)),scene},
      {n:"번역 시점",k:"직접 해보기",h:"같은 식을 다섯 번 불러 봐요",b:"<p>여기서 <b>해석</b>은 매번 나무를 읽어 계산해요. <b>컴파일</b>은 코드를 다른 형태로 번역하는 일이에요. 미리 번역해 두면 같은 명령을 다시 쓸 수 있어요.</p>",c:s=>ctl(picks("x를 1부터 5까지 바꿔요","mode",["직접 해석","미리 컴파일"],s.mode)),scene:history,legend:"낮은 기둥은 직접 해석, 높은 기둥은 번역한 명령 실행이에요. 앞면이 답이에요."},
      {n:"JIT",k:"직접 해보기",h:"실행 도중에도 번역할 수 있어요",b:"<p>실행 중에 컴파일하는 방식을 <b>JIT</b>라고 해요. 여기선 세 번째 호출부터 명령을 만들어 써요. 자주 쓰는 부분이라면 번역에 든 시간을 만회할 수 있어요.</p>",c:s=>ctl(range("호출 횟수","i",s.i,1,5,1,s.i+"회","1회","5회")),scene:history,legend:"세 번째에 번역하는 건 예시예요. 높이는 실행 방식만 구분해요."}
    ]};
})();

const L4=(()=>{
  function trace(s){
    const frames=[], log=[];
    let value=null;
    const record=event=>log.push({event,value,frames:[...frames]});
    function fact(n){
      if(frames.length===5){record("스택 넘침");return false;}
      frames.push(n);
      record("호출 "+n);
      if(n>1&&!fact(n-1)) return false;
      const expr=n===1?"1":n+"×"+value;
      value=n===1?1:n*value;
      frames.pop();
      record(expr+" 반환");
      return true;
    }
    record("시작");
    fact(s.n);
    return log;
  }
  const current=s=>trace(s)[Math.round(s.i)];
  function tower(frames,value,bad=false){
    const B=[{id:"base",x:-166,y:10,z:0,w:158,d:90,h:18,tone:"dark"}];
    frames.forEach((face,i)=>B.push({id:"frame"+i,x:-156,y:18,z:18+46*i,w:138,d:74,h:44,face,tone:bad?"bad":i===frames.length-1?"sun":"acc"}));
    B.push({id:"tray",...CYL,x:52,y:-152,z:0,w:132,d:132,h:16,tone:"dark"});
    if(value!=null) B.push({id:"result",...CYL,x:60,y:-144,z:16,w:116,d:116,h:52,face:String(value),tone:"sun"});
    return {B,V:[[-90,55,300],[125,-85,0]],L:[above(B.at(-1),"돌려준 값",{z:68,dy:-72})]};
  }
  function scene(s){
    if(s.step<2) return tower(["바깥  n = 2","안쪽  n = 3"].slice(0,s.i===1?2:1),s.i===2?6:null);
    const {frames,value,event}=current(s);
    return tower(frames.map(n=>"n = "+n),value,event==="스택 넘침");
  }
  function counter(){
    let count=0;
    return ()=>++count;
  }
  function counts(s){
    const a=counter(), b=counter();
    let x=0,y=0;
    for(const key of s.calls) if(key==="A") x=a(); else y=b();
    return [x,y];
  }
  function closure(s){
    const B=[],W=[];
    counts(s).forEach((v,i)=>{
      const u=i?84:-84;
      B.push(piece("fn"+i,u,215,"AB"[i],s.calls.at(-1)==="AB"[i]?"sun":"acc",90),
        {id:"cell"+i,...CYL,x:u-58,y:-u-58,z:0,w:116,d:116,h:48+v*6,face:"값 "+v,tone:"sun"});
      W.push({p:[[u,-u,215],[u,-u,100+v*6]],arrow:1,tone:"solid thick"});
    });
    return {B,W};
  }
  const call=(s,key)=>{if(s.calls.length<9)s.calls.push(key);};
  return {id:"calls",title:"함수를 부르면",sub:"잠깐 멈춘 함수가 어디서 다시 시작하는지 따라가요.",legend:"한 층이 호출 한 번이에요. 맨 위에서 실행해요.",
    init:()=>({step:0}),enter:s=>Object.assign(s,{n:s.step===4?6:4,i:[0,1,4,4,5,0][s.step],calls:[]}),
    changed:(s,k)=>{if(k==="n")s.i=0;},
    acts:{tick:s=>advance(s,s.step===1?2:trace(s).length-1),a:s=>call(s,"A"),b:s=>call(s,"B"),reset:s=>{s.calls=[];}},
    goals:[["호출마다 따로 두는 값",1],["재귀의 시작과 끝",3],["스택이 넘치는 이유",4],["함수가 기억하는 변수",5]],
    hud:s=>{
      if(s.step===5)return counts(s).map((v,i)=>["AB"[i]+"의 값",v,1]);
      if(s.step<2)return [["쌓인 층",s.i===1?2:1],["지금 읽는 n",s.i===1?3:2,1]];
      const t=current(s);
      return [["입력",s.n+"!"],["쌓인 층",t.frames.length],["동작",t.event,1]];
    },
    steps:[
      {n:"호출",k:"개념",h:"잠시 멈출 자리를 기억해요",b:"<p>바깥 함수가 n에 2를 담고 안쪽 함수를 부르려 해요. 호출마다 쓰는 값과 돌아갈 위치 같은 정보를 한 층에 담아요.</p><p>이 층들이 쌓이는 곳이 <b>호출 스택</b>이에요.</p>",scene},
      {n:"지역 변수",k:"직접 해보기",h:"같은 이름인데 값은 달라요",b:"<p>안쪽 함수는 자기 안에서만 쓰는 <b>지역 변수</b> n에 3을 담아요. n의 두 배를 돌려주고 빠지면 바깥의 n은 얼마일까요?</p>",c:s=>controls(s,2),scene},
      {n:"재귀",k:"원리",h:"자기 자신을 부르면 재귀예요",b:"<p>4부터 1까지 곱한 값을 <b>팩토리얼</b>이라고 쓰면 4!예요. 4!는 4 × 3!이니 같은 함수를 더 작은 수로 불러요.</p><p>여기서는 1, 2, 3 같은 양의 정수만 받아요. n이 1이면 더 부르지 않고 1을 돌려줘요.</p>",scene},
      {n:"반환",k:"직접 해보기",h:"한 층씩 빠지며 곱해요",b:"<p>아래에서 기다리던 함수가 돌아온 값에 자기 n을 곱해요. 마지막 층이 빠질 때까지 따라가 보세요.</p>",c:s=>ctl(range("시작할 n","n",s.n,1,5,1,s.n,1,5))+controls(s,trace(s).length-1),scene},
      {n:"넘침",k:"직접 해보기",h:"한 층 더 쌓을 자리가 없다면?",b:"<p>6!은 1까지 내려가려면 여섯 층이 필요해요. 여기선 다섯 층까지라 다음 호출에서 <b>스택 넘침</b>이 생겨요. 멈추는 조건이 빠져도 이런 일이 생겨요.</p>",c:s=>ctl(slide(s,"호출 진행",6)),scene,legend:"다섯 층은 설명용 한도예요. 실제 한도는 실행 환경에 따라 달라요."},
      {n:"클로저",k:"직접 해보기",h:"함수가 끝나도 남는 값이 있어요",b:"<p>계수기를 두 번 만들어 함수 A와 B를 받았어요. 각각 자기를 만든 함수의 변수를 기억하고 1씩 더해요.</p><p>함수와 그 함수가 기억하는 환경을 합쳐 <b>클로저</b>라고 해요.</p>",c:s=>ctl((s.calls.length<9?act("a","A 호출")+act("b","B 호출"):"")+act("reset","새로 만들기",1)),scene:closure,legend:"화살표는 함수가 계속 쓸 수 있는 변수를 가리켜요."}
    ]};
})();

const L5=(()=>{
  // R은 프로그램에서 바로 찾을 수 있는 시작점이다.
  function heap(s){
    const nodes=s.step===0?["A"]:["A","B","C"];
    const edges=[["R","A"]];
    if(s.step===1){
      if(s.links>0) edges.push(["A","B"]);
      if(s.links>1) edges.push(["R","B"]);
      edges.push(["B","C"]);
    }else if(s.step>=2){
      edges.push(["B","C"],["C","B"]);
      if(s.link) edges.push(["A","B"]);
    }
    let live=[...nodes];
    const count=v=>edges.filter(([a,b])=>b===v&&(a==="R"||live.includes(a))).length;
    const order=[], queue=["R"];
    while(queue.length){
      const v=queue.shift();
      for(const [a,b] of edges) if(a===v&&!order.includes(b)){
        order.push(b);
        queue.push(b);
      }
    }
    const marked=order.slice(0,s.i);
    if(s.step===1||s.step===2){
      let dead;
      while((dead=live.find(v=>count(v)===0))) live=live.filter(v=>v!==dead);
    }else if(s.i>order.length) live=marked;
    return {live,edges,count,marked,order,removed:nodes.length-live.length};
  }
  function scene(s){
    const {live,edges,count,marked,order}=heap(s),B=[],W=[],L=[];
    const photos=s.step===5;
    const pos={R:[-154,212],A:[-42,212],B:[-42,0],C:[102,0]};
    for(const [v,[u,z]] of Object.entries(pos)){
      if(v==="R"){B.push(piece(v,u,z,s.step===1?"변수들":"변수","dark",90));continue;}
      const exists=live.includes(v);
      if(!exists){
        B.push({id:v,x:u-43,y:-u-43,z,w:86,d:86,h:6,top:"빈칸",tone:"ghost"});
        continue;
      }
      if(photos){
        if(v==="A"){B.push(piece(v,u,z,"목록 A","acc",96));continue;}
        const k=v==="B"?1:.72, y=-u+8;
        B.push({id:v,x:u-56*k,y:y-16,z,w:112*k,d:16,h:96*k},
          prism(v+"hill",[[-46,10],[-12,60],[8,32],[23,49],[46,10]].map(([x,h])=>[u+x*k,h*k]),{y,t:4,tone:"acc"}),
          {id:v+"sun",...WHEEL,x:u+15*k,y,z:62*k,w:20*k,d:4,h:20*k,tone:"sun"});
        L.push({id:v+"name",x:u,y:-u,z:0,dy:70,text:v==="B"?"사진 B":"미리보기 C"});
        continue;
      }
      const tone=s.step<3?!order.includes(v)?"bad":"sun":marked.includes(v)?"acc":"";
      B.push({id:v,...CYL,x:u-51,y:-u-51,z,w:102,d:102,h:62,tone,
        face:v+(s.step===1||s.step===2?" · "+count(v):""),fs:20});
    }
    for(const [a,b] of edges){
      if(!live.includes(b)||a!=="R"&&!live.includes(a))continue;
      const [x,z]=pos[a], [y,h]=pos[b], dir=Math.sign(y-x);
      let p;
      if(a==="R"&&b==="B")p=[[x,-x,z],[x,-x,30],[y-48,-y+48,30]];
      else if(x===y)p=[[x,-x,z+20],[y,-y,h+(photos?113:110)]];
      else {
        const level=z+(a==="C"?10:a==="B"?54:24);
        p=[[x,-x,level],[y-dir*46,-y+dir*46,level]];
      }
      W.push({p,tone:"solid thick",arrow:1});
    }
    return {B,W,L};
  }
  const linkCtl=s=>picks("A에서 B로","link",["끊기","잇기"],s.link);
  const phase=s=>s.i>heap(s).order.length?"쓸기 완료":s.i===heap(s).order.length?"표시 완료":s.i?"표시 중":"시작";
  return {id:"heap",title:"쓰레기 치우기",sub:"화살표를 따라가며 다시 쓸 수 있는 물건을 가려내요.",legend:"화살표 하나가 참조 하나예요. 설명을 위해 만든 작은 힙이에요.",
    init:()=>({step:0}),enter:s=>Object.assign(s,{links:2,link:+(s.step===2||s.step===5),i:s.step===5?4:0}),
    changed:s=>{s.i=s.step===5?4:0;},
    acts:{mark:s=>{s.i=s.i?0:heap(s).order.length;},tick:s=>advance(s,heap(s).order.length+1)},
    goals:[["힙과 참조",0],["참조 세기와 순환",2],["표시하고 쓸기",4],["메모리가 새는 이유",5]],
    hud:s=>{
      const g=heap(s);
      return s.step<3?[["남은 물건",g.live.length],["닿는 물건",g.order.length,1],["회수",g.removed]]:
        [["단계",phase(s)],["표시",g.marked.length,1],["회수",g.removed]];
    },
    steps:[
      {n:"힙",k:"개념",h:"변수가 물건을 가리켜요",b:"<p>새 물건 A를 <b>힙</b>이라는 메모리 공간에 만들었어요. 변수에는 A를 찾아갈 단서인 <b>참조</b>가 들어 있어요.</p><p>함수가 끝나도 프로그램이 쓰는 변수에서 화살표를 따라 A에 닿을 수 있으면 A를 계속 쓸 수 있어요.</p>",scene},
      {n:"참조 수",k:"직접 해보기",h:"들어오는 화살표를 세어 봐요",b:"<p>B를 가리키는 참조를 줄여 보세요. 0개가 되면 B를 치워요. 그러면 B에서 C로 가던 화살표도 사라져요.</p>",c:s=>ctl(picks("B를 가리키는 곳","links",["없음","A","A와 변수"],s.links)),scene,legend:"이름 옆 숫자는 들어오는 참조 수예요. 점선은 빈자리예요."},
      {n:"순환",k:"직접 해보기",h:"서로 가리키면 둘 다 남아요",b:"<p>B와 C가 서로를 가리키는 <b>순환</b>을 만들었어요. A에서 오는 길을 끊어도 둘 다 참조가 하나씩 남아요. 단순히 수만 세면 치울 수 없어요.</p>",c:s=>ctl(linkCtl(s)),scene,legend:"빨간 물건은 변수에서 닿지 않아요. 이름 옆은 참조 수예요."},
      {n:"표시",k:"직접 해보기",h:"변수에서 출발해 표시해요",b:"<p>이번엔 바로 찾을 수 있는 변수 같은 <b>시작점</b>에서 화살표를 따라가요. 처음 만난 물건에만 표시하면 순환을 만나도 끝나요.</p>",c:s=>ctl(linkCtl(s)+act("mark",s.i?"표시 지우기":"모두 표시하기")),scene,legend:"색이 바뀐 물건은 시작점에서 닿는 물건이에요."},
      {n:"쓸기",k:"직접 해보기",h:"표시 없는 물건을 쓸어 내요",b:"<p>표시를 마치면 힙 전체를 훑고 표시가 없는 자리를 비워요. B와 C가 서로 붙잡고 있어도 둘 다 치울 수 있을까요?</p>",c:s=>ctl(linkCtl(s))+controls(s,heap(s).order.length+1),scene,legend:"표시한 물건은 남고 비운 자리는 점선으로 보여요."},
      {n:"누수",k:"직접 해보기",h:"안 쓰는 사진이 왜 남았을까요?",b:"<p>목록 A에 닫은 사진 B가 남아 있으면 미리보기 C까지 붙잡혀요. 이런 식으로 필요 없는 메모리가 계속 남는 게 <b>메모리 누수</b>예요.</p><p>지우지 않은 캐시나 해제하지 않은 이벤트 처리기도 원인이 돼요.</p>",c:s=>ctl(picks("목록에서 사진을","link",["빼기","그대로 두기"],s.link)),scene,legend:"목록을 바꿀 때마다 표시하고 쓸기까지 마친 모습이에요."}
    ]};
})();

startApp("lang",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
