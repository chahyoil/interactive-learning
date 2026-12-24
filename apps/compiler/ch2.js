"use strict";
const [NAMES,TYPECHECK,IR_,FOLD,DEADCODE,PASSES]=(()=>{
  // 화면을 향한 두 부품. 글자는 기울이지 않고 받침만 등각으로 그려요.
  const at=(u,v,s)=>`<g transform="translate(${u} ${v})">${s}</g>`;
  const rect=(u,v,w,h,r,c)=>`<rect x="${u}" y="${v}" width="${w}" height="${h}" rx="${r}" style="fill:${c};stroke:none"/>`;
  const ink=(t,u,v,size,c)=>at(u,v,word(t,"S",0,0,0,size,c));
  SIZE.compiler2Pin=[50,50,48];
  ART.compiler2Pin=(w,d,h,o)=>{
    const m=MAT[o.m], width=Math.max(48,textW(o.label,20)+22);
    return cyl(w/2,d/2,0,19,7,m)+at(0,w/2-h,
      rect(-width/2,0,width,42,18,m[2])+rect(-width/2,0,width,36,17,m[0])+
      ink(o.label,0,18,20,"#142342"));
  };
  SIZE.compiler2Screen=[170,150,260];
  ART.compiler2Screen=(w,d,h,o)=>{
    const rows=o.rows, top=-h+8;
    let s=rect(-144,top,288,212,16,"#35445f")+rect(-144,top-6,288,211,16,"#19273f");
    s+=ink(o.title,0,top+15,17,"#a5dad6");
    rows.forEach((t,i)=>{
      const v=top+45+i*27, active=i===o.focus;
      if(active) s+=rect(-132,v-13,264,26,6,o.error?"#ffad9c":"#ffda80");
      s+=ink(i+1,-113,v,15,active?"#35445f":"#92a7c4")+
        ink(t,10,v,Math.min(20,4200/textW(t,20)),active?"#142342":"#f2f7ff");
    });
    return cube(48,45,0,74,60,9,MAT.steel)+cube(75,65,9,20,20,65,MAT.navy)+at(...P(w/2,d/2),s);
  };
  // [꼭대기, 왼쪽, 오른쪽]을 잎 수에 따라 배치해요.
  const size=t=>Array.isArray(t)?t.slice(1).reduce((a,b)=>a+size(b),0):1;
  function picture({tree,rows,focus,error,title}){
    const screen=part("compiler2Screen","screen",104,-104,{rows,focus,error,title});
    const B=[screen],W=[],gap=Math.min(119,316/size(tree));
    function place(t,left,level,id){
      const branch=Array.isArray(t), u=-176+left+size(t)*gap/2;
      const a=u/(2*C), z=224-level*94;
      const b=part("compiler2Pin",id,a,-a,{label:String(branch?t[0]:t),
        m:level===0?(error?"bad":"sun"):branch?"teal":"white"});
      b.z=z; B.push(b);
      if(branch) t.slice(1).forEach((child,i)=>{
        const target=place(child,left,level+1,id+i);
        W.push({p:[target,[a,-a,z+18]],tone:"solid acc"});
        left+=gap*size(child);
      });
      return [a,-a,z+18];
    }
    place(tree,-size(tree)*gap/2,0,"root");
    return {B,W,V:[[-208,208,285],[209,-209,-6]]};
  }
  const frame=(tree,rows,note,status,focus=rows.length-1,error=false,title="코드")=>
    ({tree,rows,note,status,focus,error,title});
  function lesson(id,title,sub,key,items,legend=EX){
    const read=S=>items[S.step][4](S.choice);
    return {id,title,sub,key,legend,init:()=>({step:0,part:0,choice:0}),
      enter:S=>{S.choice=0;},acts:{},
      goals:[0,2,4,6].map(i=>[items[i][1],i]),
      hud:S=>{const f=read(S);return [[f.title,f.rows.length+"줄",0],["확인",esc(f.status),1]];},
      steps:items.map(([n,h,b,options,run,r])=>({
        n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,
        c:S=>ctl(typeof options==="number"
          ?range("진행","choice",S.choice,0,options,1,S.choice+" / "+options,"처음","끝")
          :picks("골라 보세요","choice",options,S.choice))+"<p>"+run(S.choice).note+"</p>",
        scene:S=>picture(run(S.choice))
      }))
    };
  }

  const names=lesson("names","이름 찾기","나무에 달린 이름의 주인을 찾아요.","기호표 선언 범위 가리기 중복 경고",[
    ["뜻 확인","이 이름은 어디서 왔을까요?","주소록에 없는 친구에게 편지를 쓸 수 있을까요? 1장에서 만든 나무의 모양이 맞아도 이름을 찾지 못하면 계산할 수 없어요.",["y + 2","x + 2"],i=>{
      const v=i?"x":"y";
      return frame(["+",v,2],["let x = 5",v+" + 2"],i?"x를 따라가면 5가 나와요. 답은 7이에요.":"y를 소개한 줄이 없어요. x로 바꿔 보세요.",i?"7":"이름 없음",1,!i);
    }],
    ["선언과 쓰임","처음 붙인 곳과 읽는 곳","물건에 이름표를 붙이는 일을 <b>선언</b>이라고 해요. let 뒤에는 새 이름이 오고, print 뒤에서는 그 이름의 값을 읽어요.",["첫 줄","둘째 줄"],i=>
      frame(i?["print","x"]:["let","x",5],["let x = 5","print x"],i?"앞에서 붙인 x를 찾아 5를 찍어요.":"x라는 이름을 만들고 5를 담아요.",i?"읽기":"선언",i)],
    ["표 채우기","한 줄씩 이름을 모아요","let x = 5와 let y = x + 2를 차례로 읽어요. 이름과 선언 위치를 적는 <b>기호표</b>에 한 칸씩 채워 보세요.",3,i=>
      frame([["let","x",5],["let","y",["+","x",2]],["y",["+","x",2]],["print","y"]][i],
        ["이름　│　선언 위치",...["x　│　1행","y　│　2행"].slice(0,i)],
        ["빈 표예요. 첫 선언부터 읽어 봐요.","x를 넣었어요. 이제 둘째 줄에서 x를 찾을 수 있어요.","y도 넣었어요. print y가 가리킬 곳을 찾아보세요.","y는 2행에 있어요. 읽을 때는 칸이 늘지 않아요."][i],Math.min(i,2)+"개",Math.min(i,2),false,"기호표")],
    ["범위","가까운 이름부터 찾아요","방마다 같은 이름의 서랍이 있다고 해 봐요. 이름이 보이는 구역을 <b>범위</b>라고 해요. 여기서는 안쪽 방도 허용해 볼게요.",["밖","안","나온 뒤"],i=>{
      const v=i===1?9:5;
      return frame(["print",["x",v]],["밖  let x = 5","안  let x = 9","print x"],i===1?"안쪽 x가 바깥 x를 가려서 9를 찍어요.":"바깥에서는 바깥 x만 보여요. 5를 찍어요.",v,i===1?1:0);
    }],
    ["선언 순서","줄을 바꾸면 찾을 수 있나요?","우리 규칙에서는 선언을 마친 다음 줄부터 그 이름을 써요. 두 줄을 바꿔 보세요.",["읽기 먼저","선언 먼저"],i=>{
      const rows=["print x","let x = 5"];
      return frame(["print",i?"x":"x ?"],i?rows.reverse():rows,i?"읽을 때 이미 x가 표에 있어요.":"아래에 선언이 있어도 첫 줄에서는 찾지 못해요.",i?"5":"표가 비었어요",i,!i);
    }],
    ["중복 선언","한 방에 같은 이름이 둘이면","같은 범위에서 같은 이름을 두 번 선언하면 어느 쪽인지 헷갈려요. 우리 언어에서는 두 번째 선언을 막아요.",["또 x","새 이름 y"],i=>{
      const v=i?"y":"x";
      return frame(["let",v,8],["let x = 5","let "+v+" = 8"],i?"x와 y가 한 칸씩 차지해요.":"x는 첫 줄에 있어요. 둘째 이름을 바꿔 보세요.",i?"2개":"중복",1,!i);
    }],
    ["남은 이름","한 번도 안 읽은 이름은?","이름마다 읽은 횟수를 적어 봐요. 0인 이름은 잘못 썼을 수도 있어서 <b>경고</b>로 알려 줘요.",["x만","y만","둘 다"],i=>{
      const vars=["x","y"].filter((v,j)=>i===2||i===j);
      return frame(["print",vars.length===2?["+","x","y"]:vars[0]],["let x = 5","let y = 2","print "+vars.join(" + ")],i===2?"두 이름을 한 번씩 읽어요.":"읽지 않은 이름은 "+(i?"x":"y")+"예요. 실행은 할 수 있어요.",(2-vars.length)+"개 경고");
    }]
  ]);


  const types=lesson("typecheck","종류 맞춰 보기","계산하기 전에 무엇끼리 만나는지 살펴봐요.","타입 정수 소수 변환 추론 실행",[
    ["숫자와 글자","같은 5도 종류가 달라요","같은 모양의 통에도 다른 내용물이 들어가요. 값의 종류를 <b>타입</b>이라고 해요. 따옴표로 감싼 글자도 잠깐 써 볼게요.",["5","“5”"],i=>{
      const v=i?'"5"':"5", t=i?"글자":"숫자";
      return frame([t,v],["let x = "+v,"x → "+t],i?"따옴표 안의 5는 글자예요.":"숫자 5는 곱셈에 바로 쓸 수 있어요.",t);
    }],
    ["아래부터","잎 두 개가 알려 주는 답","2 + 3 * 4의 잎은 숫자예요. 두 자식이 숫자면 그 위의 곱셈이나 덧셈 결과도 숫자예요. 아래부터 표시해 보세요.",3,i=>
      frame([i===3?"숫자":"+",i?"숫자":2,[i>=2?"숫자":"×",i?"숫자":3,i?"숫자":4]],
        ["2, 3, 4 → "+(i?"숫자":"?"),"3 * 4 → "+(i>=2?"숫자":"?"),"2 + 3 * 4 → "+(i===3?"숫자":"?")],
        ["먼저 숫자가 쓰인 잎을 찾아요.","3과 4를 알았으니 곱셈 차례예요.","곱의 종류를 왼쪽 2의 종류와 견줘요.","값을 계산하지 않고도 식 전체가 숫자라고 알았어요."][i],i===3?"숫자":"확인 중",Math.max(0,i-1),false,"종류 기록")],
    ["맞지 않는 쌍","곱하기가 막힌 곳을 찾아요","여기서는 곱셈 양쪽에 숫자만 허용해요. 오른쪽 잎을 바꿔 보세요.",["“3”","3"],i=>{
      const v=i?3:'"3"';
      return frame(["×",4,v],["4 * "+v,"숫자 × "+(i?"숫자":"글자")],i?"숫자끼리 곱해서 12가 돼요.":"오른쪽이 글자예요. 이 곱셈에서 멈춰요.",i?"12":"종류 오류",0,!i);
    }],
    ["자동 변환","더할까요, 이어 붙일까요?","숫자와 글자가 만나면 한쪽 종류를 바꿔 주는 언어도 있어요. <b>자동 변환</b> 규칙을 바꿔 봐요.",["숫자로","글자로"],i=>{
      const a=i?"2":2,b=i?"3":3,v=JSON.stringify(a+b);
      return frame([i?"잇기":"+",JSON.stringify(a),JSON.stringify(b)],['2 + "3"',JSON.stringify(a)+" + "+JSON.stringify(b),"결과 "+v],i?"2까지 글자가 돼요. 합을 기대했다면 뜻이 달라져요.":"글자 3을 숫자로 읽어서 더해요.",v);
    }],
    ["소수","소수점이 있으면 어떨까요?","정수는 소수 부분이 없어요. 이 화면에서 소수를 더한 값을 보고, 미리 계산할 때도 같은 값을 지켜야 한다는 점을 기억해요.",["정수","소수"],i=>{
      const a=i?0.1:1,b=i?0.2:2;
      return frame(["+",a,b],[a+" + "+b,String(a+b)],i?"실행 때 나온 값을 미리 계산할 때 마음대로 0.3으로 바꾸면 안 돼요.":"1과 2를 더하면 정수 3이에요.",i?"소수":"정수");
    }],
    ["종류 추론","빈칸을 식으로 채워요","신청서에 종류 칸을 더해 볼게요. 칸이 비면 오른쪽 식을 보고 종류를 알아내요. 이를 <b>타입 추론</b>이라고 해요.",["직접 적기","비워 두기"],i=>
      frame(["x",i?["+",2,3]:"숫자"],[i?"let x = 2 + 3":"let x:숫자 = 2 + 3","x → 숫자"],i?"덧셈 결과가 숫자라서 x도 숫자로 정해요.":"적어 둔 숫자와 식의 종류가 맞는지 살펴요.",i?"추론":"명시",0)],
    ["확인 시점","언제 오류를 만날까요?","글자와 숫자를 곱하지 못하는 두 언어를 견줘요. 하나는 실행 전에 식을 검사하고, 다른 하나는 연산을 할 때 검사해요.",["실행 전","실행 중"],i=>
      frame(["×",i?'"가"':"글자",2],["print 1",'print "가" * 2'],i?"1을 먼저 찍고 둘째 줄에서 멈춰요.":"둘째 줄의 오류 때문에 첫 줄도 실행하지 않아요.",i?"1회 출력":"출력 없음",1,true)]
  ]);

  // 자식을 먼저 방문해 임시 이름을 붙이고, 끝낸 가지는 그 이름으로 바꿔요.
  const pair=["*",["+",1,2],["+",3,4]], sum=["+",2,["*",3,4]];
  function lower(tree,limit,start=1){
    const rows=[];
    function visit(t){
      if(!Array.isArray(t)) return t;
      const [op,l,r]=t,a=visit(l),b=visit(r);
      if(rows.length>=limit) return [op,a,b];
      const name="t"+(start+rows.length);
      rows.push(name+" = "+a+" "+op+" "+b);
      return name;
    }
    return {tree:visit(tree),rows};
  }
  const ir=lesson("ir","중간 코드","나무 한 그루를 짧은 명령으로 풀어요.","세 주소 코드 임시 변수 분기 번역",[
    ["한 줄씩","한 줄에 계산 하나만 담아요","긴 요리법을 한 동작씩 나누듯이 2 + 3 * 4를 풀어요. 나무와 기계어 사이에 두는 명령을 <b>중간 코드</b>라고 해요.",2,i=>{
      const a=lower(sum,i);
      return frame(a.tree,i?a.rows:["2 + 3 * 4"],["아래쪽 곱셈부터 한 줄로 꺼내요.","곱셈 자리에 결과 이름 t1이 남아요.","그 이름을 더한 결과가 t2예요."][i],i+"개 번역");
    }],
    ["세 자리","어디에 담고 무엇을 읽나요?","<b>세 주소 코드</b>에서 주소는 값을 가리키는 자리예요. 곱셈 한 줄에는 결과 한 자리와 재료 두 자리가 있어요.",["결과","왼쪽 재료","오른쪽 재료"],i=>{
      const v=["t1","3","4"][i];
      return frame([i?"*":"t1",i===1?"③":3,i===2?"④":4],["t1 = 3 * 4",v+(i?" 읽기":"에 쓰기")],i?"등호 오른쪽에서 재료 "+v+"을 읽어요.":"t1에 곱한 값 12를 담아요.",v);
    }],
    ["임시 이름","번호는 어디서 시작할까요?","잠깐 결과를 맡는 <b>임시 변수</b>에 서로 다른 번호를 붙여요. (1+2)*(3+4)의 첫 번호를 바꿔 보세요.",["t1","t4","t7"],i=>{
      const a=lower(pair,3,1+i*3);
      return frame([a.tree,"t"+(1+i*3),"t"+(2+i*3)],a.rows,"앞의 두 결과를 마지막 줄에서 곱해요. 번호를 바꿔도 답은 21이에요.",a.tree);
    }],
    ["직접 번역","왼쪽 가지부터 떼어 봐요","(1+2)*(3+4)를 한 줄씩 옮겨요. 덧셈 두 개를 옮긴 뒤 곱셈에 어떤 이름을 쓸지 맞혀 보세요.",3,i=>{
      const a=lower(pair,i);
      return frame(a.tree,i?a.rows:["(1+2)*(3+4)"],["먼저 1과 2가 만나는 곳을 찾아요.","왼쪽은 t1이에요. 오른쪽 덧셈도 떼어 봐요.","두 재료가 t1과 t2로 준비됐어요.","t3 = t1 * t2로 마쳤어요."][i],i+"개 번역");
    }],
    ["공통 길","번역기를 몇 개 만들까요?","언어마다 기계마다 직접 잇거나, 공통 코드로 모았다가 나눠요. 기계가 3종일 때 필요한 번역 부분의 수를 세어 봐요.",["언어 1종","2종","4종"],i=>{
      const n=[1,2,4][i];
      return frame(["공통",n+"종","3종"],["직접 "+n+" × 3 = "+n*3,"공통 "+n+" + 3 = "+(n+3)],n===1?"직접 잇는 쪽이 하나 적어요.":n===2?"두 방법 모두 여섯 개예요.":"공통 코드를 쓰면 다섯 개 줄어요.",n+3+"개",1,false,"번역 부분");
    }],
    ["갈림길","조건에 따라 다음 줄을 골라요","중간 코드에 두 갈래 길을 더해 봐요. <b>분기</b>는 조건을 보고 다음에 갈 곳을 정하는 명령이에요.",["x = 0","x = 2"],i=>{
      const v=i?2:0;
      return frame(["x > 0",i?"A ✓":"A",i?"B":"B ✓"],["x = "+v,"x > 0 이면 A, 아니면 B","A  1 출력 후 끝","B  0 출력 후 끝"],i?"2는 0보다 커요. A만 실행해요.":"0은 0보다 크지 않아요. B로 가요.",i+" 출력",i?2:3);
    }],
    ["출력 읽기","마지막 줄부터 거슬러 가요","번역기가 내놓은 명령이 맞는지 보려면 출력할 이름부터 찾아요. 그 이름을 만든 줄로 거슬러 가 보세요.",["print","t2","t1"],i=>
      frame([["print","t2"],["+",2,"t1"],["*",3,4]][i],[...lower(sum,2).rows,"print t2"],["찍을 값은 t2예요.","t2는 2와 t1을 더한 값이에요.","t1은 12예요. 따라서 14를 찍어요."][i],["t2","2 + t1","12"][i],2-i)]
  ],SIM);


  const op=(sign,a,b)=>sign==="+"?a+b:a*b;
  // 왼쪽부터 정해진 횟수만큼 상수 가지를 접어요.
  function fold(t,budget){
    function visit(node){
      if(!Array.isArray(node)) return node;
      const [s,l,r]=node,a=visit(l),b=visit(r);
      if(budget>0 && typeof a==="number" && typeof b==="number"){
        budget--;
        return op(s,a,b);
      }
      return [s,a,b];
    }
    return visit(t);
  }
  function emit(t){
    const a=lower(t,Infinity);
    return [...a.rows,"print "+a.tree];
  }
  const count=(a,b)=>a.length+"줄 → "+b.length+"줄";
  const simple=["+",["*",2,3],4];
  function folded(t,i,note){
    const tree=fold(t,i), rows=emit(tree);
    return frame(tree,rows,note,count(emit(t),rows),0);
  }
  const folding=lesson("fold","미리 계산하기","실행할 때까지 기다리지 않아도 되는 가지를 찾아요.","상수 접기 대수 규칙 이동 넘침",[
    ["상수 접기","아는 답을 미리 써 둬요","소풍 전에 간식을 싸 두듯이 번역할 때 2 * 3 + 4를 미리 풀어요. 값이 정해진 식을 답으로 바꾸는 일을 <b>상수 접기</b>라고 해요.",2,i=>
      folded(simple,i,["곱셈과 덧셈이 한 줄씩 있어요.","2 * 3을 6으로 바꿨어요. 이제 4를 더할 수 있어요.","10을 찍는 줄만 남아요."][i])],
    ["모르는 값","x는 어디까지 접힐까요?","x는 실행할 때 입력받아요. x + 2 * 3에서 지금 답을 낼 수 있는 곳만 접어 보세요.",["원래 식","접기"],i=>
      folded(["+","x",["*",2,3]],i,i?"6까지는 알아도 x와 더한 값은 아직 몰라요.":"숫자만 달린 곱셈 가지를 찾아요.")],
    ["가지 고르기","어느 쪽부터 접어 볼까요?","(1+2)*(3+4)의 두 덧셈은 서로의 답이 필요 없어요. 순서를 달리해도 끝값이 같은지 확인해요.",["처음","왼쪽","오른쪽","끝까지"],i=>{
      const t=i===2?["*",pair[1],fold(pair[2],1)]:fold(pair,i===3?3:i);
      return frame(t,emit(t),["아래 덧셈 하나를 골라요.","3과 오른쪽 식을 곱해요.","왼쪽 식과 7을 곱해요.","남은 덧셈까지 풀면 3 × 7은 21이에요."][i],count(emit(pair),emit(t)),0);
    }],
    ["같은 값","답을 몰라도 줄일 수 있어요","정수 x에 1을 곱하거나 0을 더하면 그대로예요. 이런 <b>대수 규칙</b>을 써서 필요 없는 계산을 빼요.",["x * 1","x + 0","x + 1"],i=>{
      const t=[i?"+":"*","x",i===1?0:1],out=i===2?t:"x";
      return frame(t,emit(out),i===2?"1을 더하면 값이 달라져서 이 줄은 남겨요.":"x가 어떤 정수든 결과는 x예요. 바로 찍어도 돼요.",count(emit(t),emit(out)),0);
    }],
    ["자리 이동","두 배를 세 번 해 봐요","작은 양의 정수를 이진법으로 적고 왼쪽으로 한 칸 밀어 빈칸에 0을 넣으면 두 배예요. 세 칸 밀면 8을 곱한 값이에요.",["x = 2","x = 3","x = 5"],i=>{
      const x=[2,3,5][i];
      return frame(["×",x,8],[x.toString(2)+" → "+(x<<3).toString(2),x+" * 8 = "+x*8],"세 칸 밀면 "+(x<<3)+"이에요. 이때는 곱셈을 이동 명령으로 바꿔도 값이 같아요.",x<<3,0,false,"이진수와 계산");
    }],
    ["값 지키기","미리 푼 값도 같아야 해요","접기 전과 뒤에 실행 결과가 같아야 해요. 소수나 담을 수 있는 크기를 넘는 계산도 원래 규칙을 따라요.",["소수","넘침"],i=>
      i?frame(["+",255,1],["255 + 1","실행 규칙 확인"],"넘쳤을 때의 규칙을 모르면 그대로 남겨요.","보류"):
        frame(["+",0.1,0.2],["0.1 + 0.2",String(0.1+0.2)],"여기서 실행한 값을 임의로 반올림해서 접으면 안 돼요.","값 유지")],
    ["줄 수 세기","출력까지 몇 줄 남을까요?","(1+2)*(3+4)를 출력해요. 나무에서 계산 하나를 접을 때마다 세 주소 코드를 다시 만들고 줄 수를 세어 봐요.",3,i=>{
      const rows=emit(fold(pair,i));
      return folded(pair,i,"처음 "+emit(pair).length+"줄에서 "+(emit(pair).length-rows.length)+"줄 줄었어요. 출력은 21로 같아요.");
    }]
  ],SIM);

  // 다시 대입하지 않는 직선 코드예요. 각 줄은 [결과 이름, 연산, 입력들]이에요.
  const program=[["a","+",2,3],["b","*","a",4],["c","+","b",1],["d","+","x",2],["e","*","d",3],[null,"print","e"]];
  const showRows=p=>p.map(([v,s,a,b])=>v?[v,"=",a,s,b].join(" "):"print "+a);
  function sweep(p){
    const used=new Set(p.flatMap(row=>row.slice(2)));
    return p.filter(([v])=>!v||used.has(v));
  }
  function repeat(p,n){
    while(n-->0) p=sweep(p);
    return p;
  }
  function execute(p,x){
    const env={x},read=a=>env[a]??a,out=[];
    for(const [v,s,a,b] of p){
      if(v) env[v]=op(s,read(a),read(b));
      else out.push(read(a));
    }
    return out.join(", ");
  }
  const flow=p=>["출력",...p.filter(r=>!r[0]).map(r=>r[2])];
  const dead=lesson("deadcode","안 쓰는 것 지우기","결과에 영향을 주지 않는 줄을 가려내요.","죽은 코드 도달 부작용 공통 식",[
    ["안 읽는 값","계산한 값을 누가 읽나요?","받을 사람이 없는 택배처럼, 결과가 쓰이지 않는 계산이 있어요. 지워도 행동이 같은 이런 줄을 <b>죽은 코드</b>라고 해요.",["a 출력","5 출력"],i=>{
      const p=[program[0],[null,"print",i?5:"a"]];
      return frame(flow(p),showRows(p),i?"같은 값 5를 직접 찍어요. a를 만드는 줄은 필요 없어요.":"출력 줄이 a를 읽어요. 첫 줄을 남겨요.",count(p,sweep(p)),0);
    }],
    ["못 가는 줄","길이 닿지 않는 곳도 있어요","조건 없이 끝으로 가면 중간 줄에는 닿을 수 없어요. 실제로 지나가는 길을 살펴봐요.",["건너뛰기","차례대로"],i=>
      frame(i?["시작",["9","끝"]]:["시작","끝"],[i?"시작":"끝으로 이동","print 9","끝"],i?"출력 줄을 지나가니 지우면 안 돼요.":"어떤 입력에도 9가 찍히지 않아서 둘째 줄을 뺄 수 있어요.",i?"9 출력":"출력 없음",1)],
    ["직접 지우기","어느 한 줄을 뺄까요?","x에 2를 더한 값만 찍으려고 해요. 다른 줄을 고치지 않고 뺄 수 있는 줄을 골라요.",["원본","1행","2행","3행"],i=>{
      const p=[program[0],program[3],[null,"print","d"]],q=i===1?p.slice(1):p;
      return frame(i===2?["d","x",2]:i===3?["print","d"]:["계산",...q.slice(0,-1).map(r=>r[0])],showRows(q),["등호 오른쪽과 출력에서 이름을 찾아요.","맞아요. a는 아무도 안 읽어요.","d를 찍으려면 이 줄이 필요해서 남겼어요.","출력이 사라져요. 이 줄은 남겼어요."][i],count(p,q),Math.max(0,i-1),i>1);
    }],
    ["꼬리 물기","하나를 지우면 또 보여요","a를 b가 읽고 b를 c가 읽어요. 한 바퀴마다 그때 아무도 읽지 않는 값만 지워요. c부터 따라가 봐요.",3,i=>{
      const p=repeat(program,i);
      return frame(i===3?["print",["e","d"]]:["안 읽음",p[2-i][0]],showRows(p),["c를 읽는 줄이 없어요.","c를 지우니 b를 읽던 곳이 없어졌어요.","b도 지우니 이제 a가 남아요.","d와 e는 출력으로 이어져요."][i],count(program,p),Math.max(0,2-i));
    }],
    ["부작용","값 말고도 남는 일이 있어요","화면에 찍는 일처럼 밖에서 볼 수 있는 변화를 <b>부작용</b>이라고 해요. 이런 일도 지켜야 해요.",["계산만","출력도"],i=>{
      const p=[program[0],...(i?[[null,"print","a"]]:[]),[null,"print",7]],q=sweep(p);
      return frame(flow(q),showRows(q),"지운 뒤 화면에 "+execute(q,0)+"이 보여요. "+(i?"첫 출력을 위해 a도 남겨요.":"a를 쓰지 않아 뺐어요."),count(p,q),0);
    }],
    ["공통 식","같은 계산을 나눠 써요","도중에 x가 바뀌지 않아요. x + 2를 두 번 계산하는 대신 먼저 구한 값을 두 곳에 써 봐요.",["두 번 계산","한 번만"],i=>{
      const v=i?"d":"f",p=[program[3],...(i?[]:[["f","+","x",2]]),["g","*","d",v],[null,"print","g"]];
      return frame(["*","d",v],showRows(p),i?"f 대신 d를 두 번 읽어요. 곱한 값은 같아요.":"d와 f에 같은 값이 들어가요.",p.length+"줄",1);
    }],
    ["전후 비교","여섯 줄을 세 줄로 줄여요","x에 2를 넣고 남은 코드를 돌려요. 출력과 관계없는 계산 세 개를 차례로 빼면서 찍힌 수도 비교해요.",3,i=>{
      const p=repeat(program,i);
      return frame(["남은 줄",["계산",p.length-1],["출력",1]],showRows(p),"처음 출력은 "+execute(program,2)+", 지금 출력은 "+execute(p,2)+"예요. "+(program.length-p.length)+"줄 줄었어요.",count(program,p));
    }]
  ],SIM);


  const source=[program[0],["b","*","a","x"],[null,"print","b"]];
  // 첫 계산을 접어 쓰는 곳에 옮겨요. 원래 줄은 삭제 단계가 맡아요.
  function propagate(p){
    const constants=new Map();
    return p.map(([v,s,a,b])=>{
      const l=constants.get(a)??a,r=constants.get(b)??b;
      if(!v) return [null,s,l];
      if(typeof l==="number"&&typeof r==="number") constants.set(v,op(s,l,r));
      return [v,s,l,r];
    });
  }
  const runPasses=order=>order.reduce((p,f)=>f(p),source);
  const together=[propagate,sweep],optimized=runPasses(together);
  function passView(p,note,status=count(source,p)){
    const input=p.at(-2)[2];
    const tree=p.length===2?["*",input,"x"]:["코드",["a",2,3],["*",input,"x"]];
    return frame(tree,showRows(p),note,status,p.length-2);
  }
  const passes=lesson("passes","다듬기를 여러 번","다듬는 순서와 멈출 때를 정해요.","패스 최적화 고정점 디버깅 시험",[
    ["이어 하기","다음 작업의 단서를 남겨요","초고를 여러 번 읽듯 코드를 한 번 훑는 작업을 <b>패스</b>라고 해요. 여기선 접은 값을 쓰는 곳에 옮기고, 안 읽는 줄은 따로 지워요.",2,i=>
      passView(runPasses(together.slice(0,i)),["b를 구할 때 a를 읽어요.","a 대신 5를 넣었어요. 이제 a가 필요 없어요.","안 읽는 a를 지웠어요."][i])],
    ["순서 바꾸기","둘 중 무엇을 먼저 할까요?","두 작업을 딱 한 번씩만 해요. 줄 수가 달라지는 까닭을 첫 줄에서 찾아보세요.",["삭제 → 접기","접기 → 삭제"],i=>{
      const p=runPasses(i?together:[sweep,propagate]);
      return frame(["남은 줄",...p.filter(r=>r[0]).map(r=>r[0])],showRows(p),i?"5를 옮긴 뒤라 a를 지울 수 있었어요.":"지울 때는 a를 아직 읽고 있었어요. 나중에 5를 옮겨도 첫 줄이 남아요.",count(source,p),0);
    }],
    ["멈출 때","같은 결과가 또 나왔나요?","삭제한 뒤 접는 순서로 반복해요. 한 바퀴 전과 코드가 같아진 상태를 <b>고정점</b>이라고 해요.",3,i=>{
      const rounds=[source];
      for(let j=0;j<i;j++) rounds.push(propagate(sweep(rounds[j])));
      const p=rounds[i],same=JSON.stringify(p)===JSON.stringify(rounds[i-1]);
      return frame([i+"회",p.length+"줄"],showRows(p),same?"앞 바퀴와 줄 내용까지 같아요. 이제 멈춰요.":["원래 세 줄에서 시작해요.","줄 수는 같지만 b의 재료가 달라졌어요.","a가 사라졌어요. 한 번 더 비교해요."][i],same?"변화 없음":i+"바퀴",0);
    }],
    ["번역 비용","몇 번 실행하면 이득일까요?","한 줄을 살피거나 실행할 때 한 칸씩 든다고 가정해요. 두 번 훑는 비용과 실행할 때마다 아끼는 칸을 견줘요.",["1회","6회","20회"],i=>{
      const n=[1,6,20][i],cost=source.length+propagate(source).length,a=n*source.length,b=cost+n*optimized.length;
      return frame(["총비용",cost,n*optimized.length],["그대로 "+n+" × 3 = "+a,"다듬기 "+cost+" + "+n+" × 2 = "+b],a===b?"두 비용이 같아요.":(a>b?"다듬으면 ":"그대로 두면 ")+Math.abs(a-b)+"칸 아껴요.",b+"칸",1,false,"비용 모형");
    },"칸은 비교용 단위예요. 실제 시간은 명령 종류와 기계에 따라 달라요."],
    ["단계 선택","필요한 작업만 켜 봐요","다듬기를 얼마나 할지 고르는 <b>최적화 옵션</b>을 만들어 봐요. 여기서는 꺼 두거나 한두 작업을 켤 수 있어요.",["끄기","접기만","둘 다"],i=>
      passView(runPasses(together.slice(0,i)),["원래 명령을 그대로 내보내요.","5를 옮기고 첫 줄은 남겨요.","접고 지우는 데 두 번 훑어요."][i],i+"번 훑기")],
    ["오류 찾기","a의 값을 살펴볼 수 있나요?","문제를 찾으려 실행을 멈추고 값을 보는 일을 <b>디버깅</b>이라고 해요. 명령을 줄이면 원래 이름을 찾기 어려울 수 있어요.",["원본","다듬은 뒤"],i=>
      passView(i?optimized:source,i?"a를 만드는 줄은 사라지고 곱셈에 5가 남아요.":"첫 줄 다음에 멈추면 a에 든 5를 볼 수 있어요.",i?"a 없음":"a = 5")],
    ["출력 시험","다른 입력으로도 견줘요","5 대신 6을 넣은 잘못된 번역도 준비했어요. 원본과 두 번역의 출력을 견줘서 실수를 드러내는 입력을 찾아요.",["x = 0","x = 2","x = −1"],i=>{
      const x=[0,2,-1][i],bad=[["b","*",6,"x"],[null,"print","b"]];
      const values=[source,optimized,bad].map(p=>execute(p,x)),diff=values[0]!==values[2];
      return frame(["x="+x,...values],values.map((v,j)=>["원본","5 * x","6 * x"][j]+" → "+v),diff?"6을 쓴 쪽만 달라요. 이 입력을 다음 시험에도 남겨요.":"0을 곱하면 실수가 숨어요. 한 번 맞았다고 충분하지 않아요.",diff?"차이 발견":"같음",2,diff,"출력 비교");
    }]
  ],SIM);
  return [names,types,ir,folding,dead,passes];
})();
