"use strict";

// 페이지와 로그를 위에서 아래로 읽는 장치
SIZE.dbengine2Rack=[128,54,132];
ART.dbengine2Rack=(w,d,h,o)=>{
  let svg=cube(0,0,0,w,d,h,mat(o));
  const gap=(h-12)/o.rows.length;
  o.rows.forEach(([label,color],i)=>{
    const level=h-6-gap*(i+1);
    svg+=onF(6,level+2,w-12,gap-4,d,"#223149");
    if(label) svg+=onF(9,level+4,w-18,gap-8,d,MAT[color||"white"][0])
      +onF(10,level+4,6,gap-8,d,MAT[color||"steel"][2])
      +word(label,"F",w/2+3,d,level+gap/2,Math.min(19,gap*.57),"#18263d",1);
  });
  for(let i=0;i<5;i++) svg+=onT(12+i*12,10,6,d-20,h,"#34445d");
  return svg;
};

const [BUFPOOL,EVICT,DIRTYWR,WALREDO,CKPT,CRASHREC]=(()=>{
  const rack=(id,rows,m="navy")=>["dbengine2Rack",id,{rows,m,h:14+rows.length*36}];
  const disk=["db","disk",{m:"violet"}], chip=["chip","mem",{m:"acc"}];
  const server=st=>["server","srv",{m:"acc",st}];
  const log=rows=>rack("log",rows,"teal");
  function lineUp(items,paths=[]){
    const B=[],L=[],gap=items.length===4?174:215;
    items.forEach(([[art,id,opt],name,value],i)=>{
      const x=(i-(items.length-1)/2)*gap;
      const b=part(art,id,x,-x*.32,opt);
      B.push(b);
      L.push(under(b,name));
      if(value) L.push(above(b,value,{dy:-44,tone:"sun"}));
    });
    return {B,L,W:paths.map(([a,b])=>link(B[a],B[b],{flow:go2(1.4)}))};
  }
  function graph(a,b,left,right,unit,scale){
    const B=[a,b].map((v,i)=>part("bar","bar"+i,(i-.5)*238,0,{h:Math.max(4,v*scale),m:i?"sun":"acc",grow:1}));
    return {B,L:B.flatMap((box,i)=>[under(box,i?right:left),above(box,num1(i?b:a)+unit,{tone:"sun"})])};
  }
  const slider=(label,v,min,max,unit,step=1)=>range(label,"v",v,min,max,step,v+unit,min+unit,max+unit);
  const choose=(label,v,...opts)=>picks(label,"v",opts,v);
  const next=(v,max,t)=>act("advance",v===max?"처음부터":t);
  const view=(scene,label,val,ui,msg)=>({scene,hud:[[label,String(val),1]],html:ui?ctl(ui)+"<p>"+msg+"</p>":""});
  function lesson(id,title,sub,key,entries,actions={}){
    const reset=S=>Object.assign(S,{v:entries[S.step][3]??0,answer:-1,speed:0,history:"",note:""});
    const steps=entries.map(([n,h,b,start,fn,r])=>({
      n,h,b:"<p>"+b+"</p>",r:r===EX?undefined:r,legend:r===EX||start===null?EX:SIM,k:start===null?"개념":"직접 해보기",
      scene:S=>fn(S.v,S).scene,c:start===null?undefined:S=>fn(S.v,S).html
    }));
    return {id,title,sub,key,legend:SIM,init:()=>reset({step:0}),enter:reset,
      acts:{advance:S=>{S.v=(S.v+1)%(entries[S.step][6]+1);S.answer=-1;},...actions},
      changed:(S,k)=>{if(k==="v")S.answer=-1;},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>entries[S.step][4](S.v,S).hud,steps};
  }

  function cache(requests,size,initial=""){
    const pages=[...initial];
    let hits=0,hit=false,out="",last="";
    for(const p of requests){
      last=p;
      const at=pages.indexOf(p);
      hit=at>=0;
      out="";
      if(hit){hits++;pages.splice(at,1);}
      else if(pages.length===size) out=pages.pop();
      pages.unshift(p);
    }
    const rows=seq(size,i=>[pages[i]||"",i===0&&last?(hit?"green":"sun"):"white"]);
    const state=!last?"대기":hit?"적중":out?out+" 내보냄":"읽어 옴";
    return {hits,hit,last,rows,state,reads:requests.length-hits};
  }
  function pool(a,caption="버퍼 풀"){
    return lineUp([[server(a.last?"busy":"ok"),"요청",a.last],
      [rack("pool",a.rows),caption,a.state],[disk,"디스크",a.reads+"번 읽음"]],
      !a.last?[]:a.hit?[[0,1]]:[[0,1],[2,1]]);
  }
  const rate=(a,n)=>n?a.hits+" / "+n+" · "+pct(a.hits/n):"대기";
  const buf=lesson("buffer-pool","메모리에 페이지 담아 두기","같은 페이지를 두 번 찾으면 어디서 읽을까요?","버퍼 풀 메모리 디스크 캐시 적중률 평균 시간 OS PostgreSQL InnoDB",[
    ["시간 차이","책상과 서가를 오가는 시간","책상 위 책은 바로 펼 수 있어요. 서가까지 다녀오면 더 걸려요. 한 장을 메모리에서 찾으면 1μs, 디스크까지 가면 101μs로 잡아 볼게요.",10,v=>
      view(graph(v,101*v,"메모리","디스크까지","μs",.09),"차이",100*v+"μs",slider("차례로 읽기",v,1,20,"번"),"한 번에 100μs씩, 합쳐서 <b>"+100*v+"μs</b> 차이예요."),"1μs는 100만 분의 1초예요. 이 레슨의 시간은 비교를 위한 예예요."],
    ["페이지 칸","읽은 페이지를 가까이 둬요","메모리에 책상처럼 자리를 마련해요. 이곳이 <b>버퍼 풀</b>이에요. 한 칸에 페이지 하나씩 담아요. 복사해 와도 디스크에 원본이 남아요.",null,()=>view(lineUp([[disk,"원본"],[rack("pool",[["A"],["B"],[""]]),"버퍼 풀","빈칸 1개"]]),"담은 페이지","2장")],
    ["요청 보내기","같은 글자를 두 번 눌러 봐요","찾는 페이지가 이미 있으면 <b>적중</b>이에요. 없으면 디스크에서 읽어 빈칸에 넣어요. 방금 본 페이지를 맨 위에 보여 줄게요.",0,(v,S)=>{
      const a=cache(S.history,3);
      return view(pool(a),"적중",rate(a,S.history.length),chips("페이지 요청","ask",["A","B","C"]),!a.last?"빈칸 세 개에서 시작해요.":a.hit?a.last+" 적중! 이번엔 디스크를 건너뛰었어요.":a.last+" 페이지를 읽어 왔어요. 같은 글자를 다시 눌러 보세요.");
    }],
    ["처음 읽기","두 번째 바퀴는 얼마나 쌀까요?","빈 풀에 A, B, C를 차례로 읽어요. 세 칸에 세 장이 다 들어가면 그다음 바퀴부터는 어떻게 될까요?",1,v=>{
      const a=cache("ABC".repeat(v),3);
      return view(pool(a,"ABC 세 칸"),"적중",rate(a,3*v),slider("ABC 반복",v,1,5,"바퀴"),3*v+"번 중 처음 3번만 디스크까지 가요. 총 <b>"+(303+a.hits)+"μs</b> 걸려요.");
    }],
    ["적중률","100번 중 몇 번 찾았나요?","전체 요청 중 풀에서 바로 찾은 비율이 <b>적중률</b>이에요. 디스크까지 간 횟수를 바꿔 보세요.",12,v=>view(graph(100-v,v,"적중","빗나감","번",1.9),"적중률",100-v+"%",slider("빗나간 요청",v,0,100,"번"),"(100 − "+v+") ÷ 100을 백분율로 쓰면 <b>"+(100-v)+"%</b>예요.")],
    ["평균 시간","마지막 몇 번이 왜 클까요?","100번 읽은 시간을 더해 100으로 나눠요. 적중은 1μs, 빗나가면 101μs예요. 98%와 99%를 비교해 보세요.",98,v=>{
      const avg=(v+(100-v)*101)/100;
      return view(lineUp([[chip,"적중",v+"번"],[["clock","time",{t:avg/11}],"평균",avg+"μs"],[disk,"빗나감",100-v+"번"]]),"총 시간",avg*100+"μs",slider("적중률",v,90,100,"%"),"("+v+" × 1 + "+(100-v)+" × 101) ÷ 100 = <b>"+avg+"μs</b>예요.");
    }],
    ["한 겹 더","풀에 없으면 디스크로 갈까요?","운영체제도 읽은 파일을 메모리에 보관해요. 이 <b>OS 캐시</b>에 남아 있다면 풀에서 빗나가도 디스크 읽기를 피할 수 있어요.",0,v=>view(lineUp(v?[[disk,"디스크"],[rack("pool",[["A"],["B"],["C"]]),"버퍼 풀"]]:[[disk,"디스크"],[chip,"OS 캐시","A 보관"],[rack("pool",[["A","green"],["B"]]),"공유 버퍼"]],v?[[0,1]]:[[1,2]]),"예시 경로",v?"직접 읽기":"캐시 적중",choose("엔진",v,"PostgreSQL","InnoDB"),v?"InnoDB는 버퍼 풀을 주로 써요. 여기선 OS 캐시를 거치지 않는 예예요.":"PostgreSQL은 공유 버퍼와 OS 캐시를 함께 써요."),"입출력 방식과 운영체제에 따라 경로가 달라져요."]
  ],{ask:(S,p)=>{S.history+=p;}});


  function clockFace(scores,at,found){
    const hand=part("clock","hand",0,0,{t:at/3,h:126,w:116,d:110});
    const B=[hand],L=[];
    scores.forEach((score,i)=>{
      const angle=i*2*Math.PI/3;
      const offset=200*Math.sin(angle)/(2*C),depth=-178*Math.cos(angle)-30;
      const b=part("dbengine2Rack","slot"+i,depth+offset,depth-offset,
        {rows:[["ABC"[i]+"   "+score,i===at?(found?"green":"sun"):"white"]],h:58,w:110,d:48,m:"navy"});
      B.push(b);
      L.push(above(b,i===at?(found?"선택":"검사 위치"):"ABC"[i]+" 칸",{dy:-40,tone:i===at?"sun":"mute"}));
    });
    return {B,L};
  }
  function run(v,requests,initial){
    const a=cache(requests.slice(0,v),3,initial);
    return view(pool(a,"위가 최근"),"적중",rate(a,v),next(v,requests.length,"다음 요청")+playBtn("run","재생",950,true),
      requests.slice(0,v)+" <b>│</b> "+requests.slice(v)+"<br>"+(!v?"선 오른쪽이 남은 요청이에요.":a.last+" 요청 · "+a.state));
  }
  const evict=lesson("page-evict","자리가 없으면 누구를 내보낼까","다음에도 쓸 페이지를 남기는 방법을 찾아봐요.","교체 LRU 시계 바늘 clock sweep 스캔 적중률",[
    ["최근 순서","방금 꺼낸 책을 맨 위로","책을 꺼내 볼 때마다 맨 위에 올려놔요. <b>LRU</b>도 이렇게 최근에 쓴 순서를 기억해요. 위에서부터 A, B, C가 있어요.",0,v=>run(v,"BCBA","ABC"),EX,4],
    ["내보내기","맨 아래 한 장을 골라요","꽉 찬 풀에 D가 필요해요. LRU는 가장 오래 안 쓴 페이지를 내보내요. 먼저 C를 한 번 읽으면 누가 밀릴까요?",0,v=>run(v,"CDB","ABC"),"다른 작업이 붙잡고 있지 않고, 디스크와 내용이 같은 페이지만 다뤄요.",3],
    ["한 번 훑기","다시 안 볼 책이 자리를 차지해요","자주 보는 A와 B가 있어요. 큰 표를 훑느라 C부터 F까지 한 번씩 읽고 A를 다시 찾아보세요.",0,v=>run(v,"CDEFA","AB"),"한 번 훑은 뒤에도 쓸모 있는 페이지가 얼마나 남는지가 중요해요.",5],
    ["두 구역","새 페이지는 시험 삼아 둬요","InnoDB는 LRU 목록을 두 구역으로 나눠요. 새 장은 뒤쪽에 두고, 시간이 지나 다시 찾으면 앞쪽으로 올릴 수 있어요.",0,v=>{
      const p="CDEF"[v-1];
      return view(lineUp([[rack("pool",[["A","green"],["B","green"]]),"앞쪽"],[rack("trial",[[v?p:"","sun"],[v>1?"CDEF"[v-2]:""]]),"뒤쪽",v?p+" 도착":"빈칸"],[disk,"디스크"]],v?[[2,1]]:[]),"남은 인기 페이지","2장",next(v,4,"한 장 더 훑기"),v>2?"뒤쪽에서만 자리를 바꿔 A와 B가 남았어요.":"C, D, E, F를 한 번씩만 볼 거예요.");
    },"구역 크기와 앞쪽으로 옮기는 조건은 버전과 설정에 따라 달라요.",4],
    ["시계 바늘","한 번 더 기회를 줘요","PostgreSQL은 시계 바늘처럼 칸을 돌아요. 사용 점수가 있으면 1을 빼고 넘어가요. 검사할 때 이미 0이면 멈춰요.",0,v=>{
      const scores=[v?1:2,v>=2?0:1,0],at=Math.min(v,2);
      return view(clockFace(scores,at,v===3),"살핀 칸",v+"개",next(v,3,"한 칸 검사"),["A부터 살펴봐요.","A의 점수를 낮추고 B로 가요.","B도 기회를 얻었어요. 다음은 C예요.","C는 처음부터 0이라 내보낼 수 있어요."][v]);
    },"다른 작업이 사용 중인 칸은 건너뛰어요.",3],
    ["요청 순서","같은 여섯 번도 결과가 달라요","두 칸에서 A, B, C를 두 번씩 읽어요. 같은 페이지를 붙여 읽을 때와 번갈아 읽을 때를 견줘 보세요.",0,v=>{
      const a=cache(v?"ABCABC":"AABBCC",2);
      return view(pool(a),"적중",rate(a,6),choose("빈 풀에서 시작",v,"AABBCC","ABCABC"),v?"세 번째 장이 들어올 때 다음에 쓸 장이 밀려요.":"바로 앞에서 읽은 장을 세 번 다시 써요.");
    }],
    ["칸 늘리기","몇 칸부터 효과가 날까요?","A, B, C를 네 바퀴 읽어요. 자주 쓰는 세 장을 한꺼번에 담을 수 있는지 살펴보세요.",2,v=>{
      const a=cache("ABC".repeat(4),v);
      return view(pool(a),"적중",rate(a,12),slider("풀 크기",v,1,5,"칸"),v<3?"다시 찾기 전에 밀려나서 12번 다 읽어 와요.":"처음 세 번만 읽어 와요. 네 번째 칸부터는 효과가 없어요.");
    }]
  ],{run:S=>{const end=[4,3,5][S.step];S.v=S.v%end+1;return S.v<end;}});

  const power=off=>[["breaker","switch",{open:off?1:0}],off?"전원 꺼짐":"전원 켜짐"];
  const page=value=>[disk,"데이터 페이지","A = "+value];
  const memory=value=>[value===null?server("off"):chip,"메모리",value===null?"사라짐":"A = "+value];
  const saved=(n=0)=>[log([["A = 9",n?"green":"white"],["COMMIT",n>1?"green":"white"]]),"디스크 로그"];
  function backlog(speed){
    let dirty=0,wait=0;
    const counts=seq(6,()=>{
      dirty=Math.max(0,dirty-speed);
      if(dirty+3>8) wait+=dirty+3-8;
      dirty=Math.min(8,dirty+3);
      return dirty;
    });
    return {counts,wait};
  }
  const dirty=lesson("dirty-pages","더티 페이지와 쓰기","메모리와 디스크의 숫자가 언제 같아질까요?","더티 페이지 쓰기 백그라운드 flush 전원 로그",[
    ["연필 자국","먼저 책상 위 사본을 고쳐요","원본을 그대로 두고 사본에 연필로 적어요. 메모리에서 고친 뒤 아직 디스크에 쓰지 않은 페이지를 <b>더티 페이지</b>라고 해요.",0,v=>view(lineUp([[server("ok"),"재고 변경"],memory(5+v),page(5)],v?[[0,1]]:[]),"더티",v?"1장":"0장",next(v,4,"재고 1개 추가"),v?"값이 달라도 고친 페이지는 한 장이에요.":"양쪽 재고가 5개로 같아요."),EX,4],
    ["쓰기 횟수","한 장을 여러 번 고친다면","한 장을 고칠 때마다 디스크에 쓸 수도 있고, 마지막 값만 한 번 쓸 수도 있어요. 데이터 페이지 쓰기만 세어 봐요.",6,v=>view(graph(v,1,"매번","마지막에","번",10),"줄인 쓰기",v-1+"번",slider("고친 횟수",v,1,20,"번"),v===1?"한 번 고치면 두 방법이 같아요.":"중간 값을 건너뛰어 쓰기를 "+(v-1)+"번 줄여요.")],
    ["여러 장","같은 장끼리 모아 봐요","A, B, A, C, B, A 순으로 고쳐요. 마지막에 한꺼번에 쓴다면 서로 다른 페이지 수만큼 쓰면 돼요.",3,v=>{
      const list=[..."ABACBA".slice(0,v)],unique=[...new Set(list)];
      return view(lineUp([[rack("pool",seq(3,i=>[unique[i]||"","sun"])),"더티 목록"],[disk,"마지막 쓰기",unique.length+"장"]],[[0,1]]),"고친 순서",list.join(""),slider("처리한 변경",v,1,6,"번"),v+"번 고쳐도 "+unique.join(", ")+"만 쓰면 돼요.");
    }],
    ["뒤에서 쓰기","한가할 때 미리 써 둬요","손님이 빈칸을 찾기 전에 <b>백그라운드 쓰기</b>가 더티 페이지를 디스크에 옮겨요. 노란 칸을 한 장씩 정리해 보세요.",0,v=>view(lineUp([[server("ok"),"쓰기 담당"],[rack("pool",seq(4,i=>["ABCD"[i],i<v?"green":"sun"])),"버퍼 풀"],[disk,"기록 완료",v+"장"]],v&&v<4?[[1,2]]:[]),"남은 더티",4-v+"장",next(v,4,"한 장 쓰기"),"초록색 "+v+"장은 다시 고치지 않으면 바로 내보낼 수 있어요."),"여기서는 필요한 로그가 먼저 디스크에 닿았다고 봐요.",4],
    ["밀린 일","빈칸이 없으면 손님도 기다려요","매 차례 먼저 밀린 장을 쓰고 새로 3장을 고쳐요. 8칸을 넘으면 손님이 넘친 만큼 직접 쓰고 나서야 일을 이어요.",1,v=>{
      const {counts,wait}=backlog(v),B=chart(counts,{unit:22,sp:76,w:55,tone:i=>counts[i]===8?"bad":"acc"});
      return view({B,L:[under(B[0],"첫 차례"),above(B[5],"끝 · "+counts[5]+"장")]},"손님이 쓴 양",wait+"장",slider("뒤에서 쓰기",v,0,4,"장"),"막대는 여섯 차례의 더티 수예요. "+(wait?"손님이 "+wait+"장 쓰는 동안 기다렸어요.":"손님이 직접 쓸 일은 없었어요."));
    }],
    ["전원 끄기","사본만 바꾼 순간에 꺼 봐요","재고를 5에서 9로 고쳤어요. 다른 기록을 남기지 않았다고 해 봐요. 갑자기 전원이 끊기면 무엇이 남을까요?",0,v=>view(lineUp([power(v),memory(v?null:9),page(5)]),"디스크 재고","5개",next(v,1,"전원 끄기"),v?"메모리가 비었어요. 9라는 값을 알아낼 길이 없어요.":"더티 페이지에만 9가 적혀 있어요."),EX,1],
    ["따로 적기","작은 메모로 되살릴 수 있어요","바뀐 내용과 일을 마쳤다는 표시를 <b>로그</b>에 적어 디스크에 남겼어요. 꺼진 뒤에도 이 메모를 읽을 수 있어요.",0,v=>view(lineUp([saved(v?2:0),page(v?9:5)],v?[[0,1]]:[]),"재고",v?"9개":"5개",next(v,1,"로그로 복구"),v?"기록대로 A를 9로 고쳤어요.":"COMMIT은 이 일을 마쳤다는 표시예요."),EX,1]
  ]);

  const wal=lesson("wal-redo","로그를 먼저 적어요","완료라고 답하기 전에 무엇을 남겨야 할까요?","WAL PostgreSQL redo 로그 InnoDB 커밋 순차 쓰기 binlog MySQL 복제",[
    ["기록 순서","장부를 고치기 전에 메모부터","장부를 쓰다 멈춰도 메모가 있으면 이어 쓸 수 있어요. <b>WAL</b>은 데이터 페이지보다 그 변경 로그를 먼저 디스크에 쓰는 원칙이에요.",0,v=>view(lineUp([memory(9),[log([[v?"A = 9":"","green"]]),"디스크 로그"],page(v===2?9:5)],v===1?[[0,1]]:[]),"저장한 것",["없음","로그","로그와 페이지"][v],next(v,2,v?"페이지 쓰기":"로그 쓰기"),["메모리의 A만 바뀌었어요.","이제 변경을 다시 적용할 수 있어요.","디스크의 A도 9가 됐어요."][v]),"PostgreSQL은 WAL, InnoDB는 redo 로그를 써요.",2],
    ["한 줄 읽기","어디에 무엇을 바꿨을까요?","메모에 쪽수와 바꿀 값이 있어야 같은 일을 다시 할 수 있어요. 왼쪽 줄을 골라 오른쪽 페이지의 바뀔 자리를 찾아보세요.",0,v=>{
      const rows=["A = 9","B = 3","A = 7"];
      return view(lineUp([[log(rows.map((t,i)=>[t,i===v?"sun":"white"])),"변경 로그"],[rack("target",[["A",v===1?"white":"sun"],["B",v===1?"sun":"white"]]),"대상 페이지"]]),"고른 줄",v+1+"번",choose("로그 위치",v,"첫 줄","둘째","셋째"),rows[v][0]+" 페이지의 값을 "+rows[v].at(-1)+"로 바꾸라는 뜻이에요.");
    },"실제 로그에는 페이지 안의 위치나 바뀐 부분을 재현할 정보도 들어가요."],
    ["이어 쓰기","여기저기 찾는 시간을 줄여요","흩어진 위치마다 준비에 4ms, 한 덩이 쓰기에 1ms가 든다고 해요. 이어 쓰면 처음에만 준비해요.",8,v=>view(graph(v*5,4+v,"흩어 쓰기","이어 쓰기","ms",2),"아낀 시간",4*(v-1)+"ms",slider("같은 크기 덩이",v,1,20,"개"),"흩어 쓰면 5 × "+v+"ms, 이어 쓰면 4 + "+v+"ms예요."),"로그는 끝에 이어 붙이기 좋아요. 속도 차이는 저장 장치에 따라 달라요."],
    ["완료 응답","언제 완료라고 답할까요?","주문 한 건을 확정하는 <b>커밋</b>을 해 봐요. 여기선 변경과 커밋 기록이 디스크에 닿은 뒤에 성공을 알려요.",0,(v,S)=>view(lineUp([[server(v===2?"ok":"busy"),v===2?"응답 완료":"대기 중"],v?saved(2):[log([[""],[""]]),"디스크 로그"],page(5)],v===1?[[0,1]]:v===2?[[1,0]]:[]),"진행",v+" / 2",chips("차례대로 누르세요","commit",["완료 응답","로그 저장","초기화"]),S.note||"페이지를 쓰는 일은 나중에 해도 돼요."),"변경 로그가 먼저 저장됐다면 데이터 페이지가 커밋 전에 쓰일 수도 있어요."],
    ["함께 확정","여럿이 한 번을 기다려요","한꺼번에 도착한 주문 12건의 로그를 묶어요. <b>그룹 커밋</b>은 한 묶음이 디스크에 닿으면 함께 기다리던 주문에 답해요.",3,v=>{
      const n=Math.ceil(12/v);
      return view(graph(12,n,"따로","묶어서","번",16),"저장 대기",n+"묶음",slider("한 묶음에 최대",v,1,12,"건"),"마지막 묶음이 덜 차도 저장해요. 디스크에 확실히 남기는 작업이 "+n+"번이에요.");
    }],
    ["기다릴까","응답 직후에 꺼지면요?","로그 저장까지 기다릴지 정할 수 있어요. 성공을 알린 직후 전원이 끊겼다고 해 봐요. 늦춰 쓰는 쪽은 아직 저장 전이에요.",0,v=>view(lineUp([power(1),v?[log([[""],[""]]),"디스크 로그"]:saved(),page(5)]),"복구할 재고",v?"5개":"9개",choose("성공 응답",v,"저장 뒤","저장 전"),v?"방금 성공한 주문도 사라질 수 있어요.":"저장한 로그로 재고 9개를 되살려요."),"기다리는 범위와 설정 방법은 제품과 버전에 따라 달라요."],
    ["두 기록","복제용 기록은 따로 있어요","MySQL은 InnoDB의 복구용 redo 로그 외에 다른 서버로 변경을 전할 때 <b>binlog</b>를 따로 써요.",0,v=>view(lineUp([[log([["redo",v?"white":"sun"],["binlog",v?"sun":"white"]]),"기록 종류"],v?[server("busy"),"다른 서버"]:[disk,"내 페이지"]],[[0,1]]),"쓰임",v?"복제":"장애 복구",choose("하려는 일",v,"내 장부 복구","변경 전달"),v?"다른 서버가 binlog의 변경을 받아요.":"저장된 페이지에 redo 기록을 다시 적용해요."),"system과 sql 앱에서 본 트랜잭션 기록이 여기서 복구와 복제에 쓰여요."]
  ],{commit:(S,t)=>{
    if(t==="초기화"){S.v=0;S.note="";return;}
    if(S.v===2) S.note="이미 완료했어요. 초기화하면 다시 해 볼 수 있어요.";
    else if(t==="로그 저장"){S.v=1;S.note="커밋 기록까지 남았어요. 이제 답해 보세요.";}
    else if(!S.v) S.note="아직 위험해요. 로그부터 저장하세요.";
    else {S.v=2;S.note="성공! 페이지에는 아직 5가 있어도 괜찮아요.";}
  }});

  const timeline=n=>log(seq(6,i=>["#"+(i+1),i<n?"steel":"sun"]));
  const ckpt=lesson("checkpoint","체크포인트","어디서부터 다시 읽어야 할까요?","체크포인트 checkpoint 복구 시작점 로그 재사용 쓰기 분산",[
    ["긴 기록","긴 일기를 처음부터 읽는다면","일기에 적은 일을 처음부터 따라 하면 오래 걸려요. 로그도 초당 20MB씩 다시 읽는다면 얼마나 걸릴까요?",400,v=>view(lineUp([[["bucket","bytes",{n:v/100,max:10,m:"sun"}],"로그",v+"MB"],[["clock","time",{t:v/1200}],"재생",v/20+"초"]]),"재생 시간",v/20+"초",slider("쌓인 로그",v,100,1000,"MB",100),v+" ÷ 20 = "+v/20+"초예요. 다시 볼 범위를 줄이면 더 빨리 끝나요.")],
    ["기준 찍기","여기까지 장부에 옮겼어요","<b>체크포인트</b>는 복구를 시작할 기준을 남겨요. 여기선 변경을 잠시 멈추고 더티 두 장을 다 쓴 뒤 기준을 찍어요.",0,v=>view(lineUp([[rack("pool",[["A = 9",v?"green":"sun"],["B = 3",v>=2?"green":"sun"]]),"버퍼 풀"],[rack("data",[["A = "+(v?9:5)],["B = "+(v>=2?3:1)]],"violet"),"디스크"],[["safe","mark",{m:v===3?"green":"steel"}],"기준",v===3?"완료":"이전 기준"]],v===1||v===2?[[0,1]]:[]),"남은 더티",Math.max(0,2-v)+"장",next(v,3,["A 쓰기","B 쓰기","기준 찍기"][v]),["디스크에는 옛 값이 있어요.","B가 아직 남았어요.","두 장을 썼으니 기준을 남겨 보세요.","이제 앞의 두 변경을 다시 할 필요가 없어요."][v]),"실제 엔진은 쓰는 중에도 변경을 받아요. 복구 시작점이 체크포인트 완료 시각보다 앞설 수 있어요.",3],
    ["다시 볼 줄","기준 뒤만 노랗게 남겨요","변경 여섯 줄이 있어요. 디스크에 반영한 마지막 줄을 정해 보세요. 이 모형에선 <b>체크포인트 뒤 로그만으로 복구</b>해요.",3,v=>view(lineUp([[timeline(v),"노랑 · 재생"],[disk,"반영 완료",v+"줄"]]),"재생할 줄",6-v+"줄",slider("기준까지 반영",v,0,6,"줄"),v===6?"여섯 줄을 다 반영했어요.":(v+1)+"번부터 6번까지 다시 읽어요.")],
    ["기준 간격","덜 쓰면 얼마나 더 읽을까요?","같은 장을 초마다 고쳐요. 60초 동안 기준을 찍을 때만 한 번씩 써요. 매번 기준 직전엔 몇 초치가 쌓일까요?",1,v=>{
      const gap=[5,10,20,30][v];
      return view(lineUp([[disk,"60초간 쓰기",60/gap+"번"],[["clock","time",{t:gap/60}],"직전 로그",gap+"초치"]]),"최대 재생",gap/5+"초",choose("간격",v,"5초","10초","20초","30초"),"쓰기 "+60/gap+"번이에요. 초당 5초치를 재생하면 최대 "+gap/5+"초 걸려요.");
    },"반복해서 고치는 장이 많을 때 간격을 늘리면 쓰기를 줄일 수 있어요."],
    ["칸 돌려쓰기","앞칸을 다시 써도 될까요?","네 칸짜리 로그에서 1, 2번은 복구에 더 필요 없어요. 5, 6번을 써서 오래된 칸을 다시 써 보세요.",0,v=>view(lineUp([[log(seq(4,i=>["#"+(i+1+(i<v?4:0)),i<v?"green":i<2?"steel":"sun"])),"물리 순서"],[disk,"복구에 필요","3 ~ "+(4+v)]]),"재사용한 칸",v+"개",next(v,2,"다음 기록 쓰기"),v?"새 번호가 앞에 있어도 번호순으로 읽어요.":"회색 두 칸을 쓸 수 있어요."),"복제나 백업에도 필요 없는 경우예요. 실제로는 파일 단위로 치우기도 해요.",2],
    ["쓰기 몰림","한꺼번에 쓰면 줄이 길어져요","더티 12장을 4초 안에 써야 해요. 첫 초에 몰아 쓰는 경우와 고르게 나누는 경우를 견줘 보세요.",0,v=>{
      const a=v?[3,3,3,3]:[12,0,0,0],B=chart(a,{unit:17,sp:118,w:74});
      return view({B,L:B.map((b,i)=>under(b,i+1+"초"))},"초당 최대",Math.max(...a)+"장",choose("쓰기 계획",v,"한꺼번에","나눠 쓰기"),"총 12장은 같아요. 가장 바쁜 초에 "+a[0]+"장을 써요.");
    }],
    ["간격 고르기","두 조건을 함께 맞춰요","로그가 초당 2MB 쌓여요. 재생 속도는 초당 10MB예요. 재생은 최대 4초, 기준은 1분에 3번 이하로 맞춰 보세요.",0,v=>{
      const g=[10,20,30][v];
      return view(lineUp([[["clock","time",{t:g/60}],"최대 재생",g/5+"초"],[disk,"분당 기준",60/g+"번"]]),"최대 로그",g*2+"MB",choose("기준 간격",v,"10초","20초","30초"),["재생은 짧지만 기준을 너무 자주 찍어요.","40MB ÷ 10MB/s = 4초예요. 두 조건을 맞췄어요.","기준은 적게 찍지만 재생에 6초 걸릴 수 있어요."][v]);
    }]
  ]);

  const records=["A = 7","B = 3","A = 9","COMMIT"];
  const replayRows=n=>log(records.map((t,i)=>[t,i<n?"green":i===n?"sun":"white"]));
  const crash=lesson("crash-recovery","갑자기 꺼졌다 되살리기","로그를 한 줄씩 따라가며 마지막 재고를 찾아봐요.","장애 복구 재생 redo undo 커밋 반쪽 페이지 복구 시간",[
    ["정전 순간","불이 꺼져도 남은 단서","책상 위 계산은 날아가도 장부와 메모는 남아요. A를 5에서 9로 고치고 커밋 로그까지 저장했어요. 페이지는 아직 쓰기 전이에요.",0,v=>view(lineUp([power(v),memory(v?null:9),saved(),page(5)]),"전원",v?"꺼짐":"켜짐",next(v,1,"전원 끄기"),v?"디스크에 남은 두 줄을 이용할 수 있어요.":"양쪽의 A가 다른 순간에 꺼 보세요."),EX,1],
    ["한 줄 재생","위에서부터 다시 적용해요","이번엔 두 장을 고친 한 주문이에요. 전원을 켜고 복구 시작점부터 로그를 다시 적용하는 일을 <b>리두</b>라고 해요.",0,v=>{
      const a=v>=3?9:v?7:5,b=v>=2?3:1;
      return view(lineUp([[server(!v?"off":v===4?"ok":"busy"),!v?"정전":v===4?"준비 완료":"복구 중"],[replayRows(v),"디스크 로그"],[rack("data",[["A = "+a,v===1||v===3?"green":"white"],["B = "+b,v===2?"green":"white"]],"violet"),"복구할 장"]],v&&v<3?[[1,2]]:[]),"재생",v+" / 4",next(v,4,v?"한 줄 더":"켜고 첫 줄 읽기")+playBtn("play","재생",1100,true),["노란 줄부터 시작해요.","A를 7로 바꿨어요.","B를 3으로 바꿨어요.","A를 다시 9로 바꿨어요.","커밋도 확인했어요. A는 9, B는 3이에요."][v]);
    },"실제 로그 형식을 줄여서 값과 커밋 표시만 그렸어요.",4],
    ["중복 피하기","이미 쓴 변경은 건너뛰어요","페이지에 마지막으로 반영한 로그 위치를 표시해요. 3번 기록은 A를 9로 바꿔요. 페이지의 번호와 견줘 보세요.",0,v=>{
      const pos=[1,3,5][v];
      return view(lineUp([[log([["#3 A=9"]]),"읽은 줄"],[disk,"페이지 위치","#"+pos]],v?[]:[[0,1]]),"판정",v?"건너뜀":"적용",choose("페이지의 번호",v,"1번","3번","5번"),v?"이미 3번까지 반영했어요. 더 뒤의 값도 지켜야 해요.":"1번까지만 반영해서 3번을 적용해요.");
    },"로그 위치를 가리키는 번호를 LSN이라고 해요."],
    ["커밋 판정","끝내지 못한 주문은 빼요","재고 5개를 9개로 고친 기록이 있어요. 커밋 기록도 남았는지 보고 복구 뒤 손님에게 보여 줄 값을 고르세요.",0,(v,S)=>view(lineUp([v?saved():[log([["A = 9"],[""]]),"디스크 로그"],page(5)]),"커밋",v?"있음":"없음",choose("남은 기록",v,"변경만","커밋까지")+picks("보여 줄 재고","answer",["5개","9개"],S.answer),S.answer<0?"변경만으로는 확정을 알 수 없어요.":(S.answer===v?"맞아요. ":"다시 살펴봐요. ")+(v?"커밋한 값 9가 보여요.":"끝내지 못한 변경은 빼고 5가 보여요.")),"InnoDB는 미완료 변경을 undo로 되돌려요. PostgreSQL은 미완료 행 버전이 보이지 않게 해요."],
    ["반쪽 페이지","쓰는 도중 전원이 끊기면","종이 위쪽만 새로 인쇄하고 멈춘 것처럼 한 페이지에 옛 조각과 새 조각이 섞일 수 있어요. 이를 <b>반쪽 페이지</b>라고 해요.",null,()=>view(lineUp([power(1),[rack("data",[["NEW","green"],["NEW","green"],["OLD","bad"],["OLD","bad"]]),"끊긴 페이지"]]),"상태","조각이 섞임"),"PostgreSQL의 전체 페이지 이미지나 InnoDB의 이중 쓰기가 이런 손상에 대비하는 방법이에요."],
    ["복구 시간","몇 초 뒤에 다시 열까요?","기준 뒤에 남은 로그 크기를 재생 속도로 나눠요. 속도가 일정하다고 보고 로그를 읽고 적용하는 시간만 구해 봐요.",400,(v,S)=>{
      const speed=S.speed?100:25;
      return view(lineUp([[["bucket","bytes",{n:v/100,max:10,m:"sun"}],"로그",v+"MB"],[server("busy"),"초당",speed+"MB"],[["clock","time",{t:v/speed/60}],"재생",v/speed+"초"]]),"재생 시간",v/speed+"초",slider("남은 로그",v,100,1000,"MB",100)+picks("초당 재생","speed",["25MB","100MB"],speed===25?0:1),v+" ÷ "+speed+" = "+v/speed+"초예요. 실제로는 다른 복구 작업도 시간이 걸려요.");
    }],
    ["정전 퀴즈","어느 순간에 꺼 볼까요?","A가 5에서 9로 바뀌었어요. 변경 로그, 커밋 기록, 데이터 페이지 순으로 저장해요. 전원을 끊을 때를 고르고 복구 결과를 맞혀 보세요.",0,(v,S)=>{
      const done=S.answer>=0;
      return view(lineUp([power(!done),v?saved(done?2:0):[log([["A = 9"],[""]]),"디스크 로그"],page(v===2||done&&v?9:5)]),"상태",done?"복구 완료":"정전",choose("여기까지 저장",v,"변경","커밋","페이지")+picks("복구 뒤 A","answer",["5","9"],S.answer),!done?"디스크에 남은 COMMIT 표시를 찾아보세요.":(S.answer===Number(v>0)?"맞아요. ":"다시 생각해 봐요. ")+["미완료라 5가 보여요.","커밋한 값을 로그로 살려 9가 돼요.","페이지에도 이미 9가 있어요."][v]);
    }]
  ],{play:S=>{S.v=S.v%4+1;return S.v<4;}});
  return [buf,evict,dirty,wal,ckpt,crash];
})();
