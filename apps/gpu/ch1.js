"use strict";

// 번호를 새긴 칸 하나가 스레드 하나예요. 각 칸에 따로 hit를 붙여요.
ART.gpu1Cell=(w,d,h,o)=>{
  const [u,v]=P(w/2,d/2,h);
  return cube(0,0,0,w,d,h,MAT[o.m])+onT(4,4,w-8,d-8,h,"rgba(255,255,255,.16)")+
    `<text class="w mono" transform="translate(${u} ${v})" font-size="${w*.36}" style="fill:#172840">${esc(o.num)}</text>`;
};
SIZE.gpu1Cell=[48,48,12];

const [CPUGPU,FIRSTKERNEL,INDEX1D,INDEX2D,GRIDSIZE,HOSTDEV]=(()=>{
  const slide=(S,k,label,min,max,step=1)=>range(label,k,S[k],min,max,step,S[k],min,max);
  const choose=(S,k,label,opts)=>picks(label,k,opts,S[k]);
  const code=t=>`<code>${esc(t)}</code>`;
  const answer=(ui,t)=>ctl(ui)+`<p>${t}</p>`;
  const info=(k,v,k2,v2)=>[[k,String(v),0],...(k2?[[k2,String(v2),1]]:[])];
  function lesson(id,title,sub,key,defaults,goals,steps){
    return {id,title,sub,key,legend:SIM,goals,steps,
      init:()=>({step:0,part:0,...defaults}),acts:{},
      enter:S=>{S.guess=-1;},hud:S=>steps[S.step].hud(S)};
  }
  function page(n,h,b,scene,hud,c,r){
    return {n,h,b:"<p>"+b+"</p>",scene,hud,c,r,k:c?"직접 해보기":"개념"};
  }
  function grid(cols,rows,{bw=cols,bh=1,focus=-1,hit,paint,label=i=>i,size=48}={}){
    const B=[], dx=Math.ceil(cols/bw), gap=15;
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const k=j*cols+i, group=Math.floor(j/bh)*dx+Math.floor(i/bw);
      const pos=(t,n,b)=>(t-(n-1)/2)*(size+4)+(Math.floor(t/b)-(Math.ceil(n/b)-1)/2)*gap;
      const m=paint?.(k,group)??(k===focus?"sun":["teal","violet","acc","green"][group%4]);
      B.push(part("gpu1Cell","cell"+k,pos(i,cols,bw),pos(j,rows,bh),{
        w:size,d:size,h:k===focus?19:10,m,num:label(k),...(hit?{hit:[hit,k]}:{})}));
    }
    return {B};
  }
  const chip=(id,x,m)=>part("chip",id,x,0,{m,text:id,w:112,d:112});
  const pair=(active=-1,a="CPU",b="GPU",extra=[])=>{
    const cpu=chip("CPU",-150,active===1?"off":"sun"),gpu=chip("GPU",150,active===0?"off":"teal");
    return {B:[cpu,gpu,...extra],L:[under(cpu,a),under(gpu,b)]};
  };
  const bars2=(a,b,u,labels=["CPU","GPU"])=>{
    const max=Math.max(a,b),B=[a,b].map((v,i)=>part("bar","bar"+i,i?120:-120,0,{w:96,d:90,h:Math.max(5,180*v/max),m:i?"teal":"sun",grow:1}));
    return {B,L:B.flatMap((o,i)=>[above(o,num([a,b][i])+u,{dy:-66}),under(o,labels[i])])};
  };
  const workers=S=>[256,512,1024,2048,4096][S.scale];
  const rounds=S=>Math.ceil(1e6/workers(S));
  const cpuPick=(S,correct,why)=>answer(choose(S,"guess","어느 쪽이 어울릴까요?",["CPU","GPU"]),
    S.guess<0?"일을 서로 기다려야 하는지 살펴보세요.":(S.guess===correct?"맞아요. ":"다시 생각해 봐요. ")+why);
  const cpu=lesson("cpu-vs-gpu","CPU와 GPU는 뭐가 다를까","한 건을 빨리 끝낼까요, 여러 건을 함께 끝낼까요?","지연 시간 처리량 병렬 코어",
    {scale:2,metric:0,delay:4},[["두 칩의 차이",0],["시간 계산하기",3],["알맞은 일 고르기",5]],[
    page("두 일꾼","일을 나누는 방법이 달라요","복잡한 주문을 척척 푸는 몇 명과 같은 손질을 나눠 하는 수천 명을 떠올려 봐요. <b>CPU</b>와 <b>GPU</b>의 강점이 이렇게 달라요.",
      ()=>pair(-1,"복잡한 순서","많은 계산"),()=>info("CPU","순서 처리","GPU","병렬 계산"),null,"parallel 앱에서 본 병렬 처리처럼 서로 기다릴 필요가 적을수록 일을 나누기 좋아요."),
    page("일꾼 수","한 번에 몇 건을 맡길까요?","모형에서 CPU는 8명, GPU는 한 조에 256명씩 일해요. 조 수를 바꿔 막대 높이를 견줘 보세요.",
      S=>bars2(8,workers(S),"명"),S=>info("CPU","8명","GPU",num(workers(S))+"명"),
      S=>answer(choose(S,"scale","GPU 조 수",["1","2","4","8","16"]),`256 × ${2**S.scale} = <b>${num(workers(S))}명</b>이에요. 인원만으로 시간은 알 수 없어요.`),"설명용 일꾼 수예요. 두 칩의 코어는 구조가 달라서 개수만으로 성능을 견주기 어려워요."),
    page("목표 짝짓기","기다림과 처리량을 구별해요","한 건이 끝날 때까지 걸리는 시간이 <b>지연 시간</b>이에요. 1초에 끝내는 일의 양은 <b>처리량</b>이에요.",
      S=>pair(S.metric,"지연 줄이기","처리량 늘리기",[part(S.metric?"crowd":"clock","goal"+S.metric,0,-175)]),
      S=>info("관심사",S.metric?"처리량":"지연 시간"),
      S=>answer(choose(S,"metric","초당 사진 처리 수를 늘리고 싶어요",["지연 줄이기","처리량 늘리기"]),S.metric?"맞아요. GPU는 많은 일을 함께 처리하는 데 힘을 써요.":"한 장을 기다리는 시간보다 1초에 몇 장을 끝내는지가 중요해요.")),
    page("100만 번","마지막 한 조까지 세어 봐요","서로 독립인 덧셈 100만 건을 나눠요. 한 명이 한 번에 한 건씩 맡고, 한 번에 4ns가 걸린다고 해요.",
      S=>grid(8,4,{paint:i=>i<Math.ceil((1e6%workers(S)||workers(S))*32/workers(S))?"teal":"off",label:()=>""}),
      S=>info("작업 횟수",num(rounds(S))+"회","시간",num(rounds(S)*4)+"ns"),
      S=>answer(slide(S,"scale","일꾼 수가 두 배씩 늘어요",0,4),`100만 ÷ ${num(workers(S))}을 올리면 ${num(rounds(S))}회예요. 4ns씩 <b>${num(rounds(S)*4)}ns</b> 걸려요.`),"마지막 차례에 일하는 비율을 32칸에 올림해 칠했어요. 복사 시간은 뺐어요."),
    page("한 건의 값","한 명이 느려도 이길까요?","같은 덧셈 100만 건을 CPU 일꾼 8명이 건당 1ns에 해요. GPU는 1,024명이에요. 한 건의 시간을 늘려 보세요.",
      S=>bars2(125000,977*S.delay,"ns"),S=>info("CPU","125,000ns","GPU",num(977*S.delay)+"ns"),
      S=>answer(slide(S,"delay","GPU 한 건(ns)",4,160,4),`GPU는 977 × ${S.delay} = ${num(977*S.delay)}ns예요. 지금은 <b>${977*S.delay<125000?"GPU":"CPU"}</b>가 먼저 끝나요.`)),
    page("사진 손질","점마다 밝기를 더해요","사진의 각 점에 5씩 더해요. 옆 점이 얼마나 밝은지 몰라도 내 점을 바꿀 수 있어요.",
      S=>grid(6,4,{bh:4,label:i=>i+(S.guess===1?5:0),paint:i=>S.guess===1||i===0?"sun":"steel"}),
      S=>info("예시","24점","선택",["CPU","GPU"][S.guess]||"고르기"),
      S=>cpuPick(S,1,"각 점이 따로 계산할 수 있어 큰 사진을 나눠 맡기 좋아요."),"gfx 앱의 렌더링 파이프라인에서도 많은 화면 조각에 같은 계산을 해요."),
    page("다음 단서","앞 답이 나와야 다음을 알아요","보물찾기에서 단서 하나를 풀어야 다음 장소가 나와요. 한 줄로 이어진 단서를 수천 명에게 미리 나눌 수 있을까요?",
      S=>{const B=seq(4,i=>part("mail","hint"+i,(i-1.5)*140,0,{m:i?"off":S.guess===0?"green":"sun"}));return {B,W:B.slice(1).map((b,i)=>link(B[i],b,{arrow:1}))};},
      ()=>info("지금 풀 단서","1개"),S=>cpuPick(S,0,"한 줄의 단서는 차례로 풀어야 해요. 먼저 한 건을 빨리 끝내는 편이 유리해요."))
  ]);

  const launch=S=>grid(S.width,S.blocks,{focus:S.width*S.blocks-1});
  const count=S=>info("블록",S.blocks+"개","스레드",S.width*S.blocks+"개");
  const dims=S=>slide(S,"blocks","블록 수",1,5)+slide(S,"width","블록 크기",2,8);
  const vector=(i,stage)=>{const B=[i+2,2*i+1,stage===2?3*i+3:"?"].map((v,j)=>part("gpu1Cell","vec"+j,(j-1)*160,0,{w:90,d:90,num:v,m:j===stage?"sun":"teal"}));
    return {B,L:B.map((b,j)=>under(b,"abc"[j]+"["+i+"]")),W:[link(B[0],B[1]),link(B[1],B[2])]};};
  const first=lesson("first-kernel","첫 커널 읽기","한 줄의 덧셈을 여러 스레드에 맡겨요.","CUDA __global__ 벡터 호출 반복문",
    {blocks:3,width:4,many:2,i:2,stage:0},[["커널 읽기",0],["호출 채우기",3],["벡터 더하기",4]],[
    page("작업 지시서","한 명이 할 일을 적어요",`같은 조리법을 여러 명에게 줘요. CUDA에서 GPU에 맡길 함수를 <b>커널</b>이라고 해요. 선언 앞의 ${code("__global__ void add(...)")}를 찾아보세요.`,
      ()=>{const a=part("doc","recipe",-120,0),b=chip("GPU",100,"teal");return {B:[a,b],L:[above(a,"add"),under(b,"커널 실행")],W:[link(a,b,{flow:go2()})]};},()=>info("함수","add"),null,"CUDA는 GPU에 계산을 맡기는 도구예요. 여기서는 코드 일부를 읽고 결과를 모의실험해요."),
    page("한 명씩","같은 함수를 몇 번 시작할까요?","조리법을 한 번 따라가는 일꾼 하나를 <b>스레드</b>라고 해요. 그림 한 칸에 128개씩 담았어요.",
      S=>grid(4,S.many,{label:()=>128,size:66}),S=>info("스레드",num(512*S.many)+"개"),
      S=>answer(slide(S,"many","묶음 줄 수",1,6),`${4*S.many}칸 × 128 = <b>${num(512*S.many)}개</b>가 같은 함수를 실행해요. 한꺼번에 다 시작할 필요는 없어요.`)),
    page("묶음","한 블록에 몇 명이 있나요?","스레드 한 묶음을 <b>블록</b>이라고 해요. 한 번에 부른 블록 전체가 <b>그리드</b>예요. 이제 한 칸이 스레드 하나예요.",
      S=>grid(S.width,3),S=>info("블록","3개","스레드",3*S.width+"개"),
      S=>answer(slide(S,"width","한 블록의 스레드 수",2,8),`색이 다른 세 줄에 ${S.width}개씩, 총 ${3*S.width}개예요.`)),
    page("호출 채우기","두 수를 넣어 커널을 불러요","꺾쇠 안에 블록 수와 블록 크기를 차례로 넣어요. 노란 칸은 맨 끝 번호예요.",
      launch,count,S=>answer(dims(S),`${code("add<<<"+S.blocks+", "+S.width+">>>(a,b,c);")}<br>${S.blocks} × ${S.width} = <b>${S.blocks*S.width}개</b>를 불러요.`)),
    page("한 줄 읽기","같은 자리에 있는 수를 더해요",`숫자를 나란히 놓은 줄을 <b>벡터</b>라고 해요. ${code("c[i] = a[i] + b[i];")}에서 i를 2로 놓고 읽어 봐요.`,
      S=>vector(2,S.stage),S=>info("번호",2,"결과",S.stage===2?9:"?"),
      S=>answer(choose(S,"stage","노란 칸 따라가기",["a 읽기","b 읽기","c 쓰기"]),["a[2]에서 4를 읽어요.","b[2]에서 5를 읽어요.","4 + 5 = 9를 c[2]에 써요."][S.stage])),
    page("자기 몫","번호를 바꾸면 무엇이 바뀔까요?","스레드마다 다른 i를 써요. 첫 칸은 0번이에요. 여섯 칸 중 마지막 칸을 골라 보세요.",
      S=>vector(S.i,2),S=>info("i",S.i,"합",3*S.i+3),
      S=>answer(slide(S,"i","스레드 번호",0,5),`c[${S.i}]에 ${S.i+2} + ${2*S.i+1} = <b>${3*S.i+3}</b>을 써요. 다른 칸은 건드리지 않아요.`)),
    page("반복문","누가 i를 바꿀까요?","한 명이 0부터 5까지 돌며 더하던 일을 여섯 명에게 나눠 줘요. 한 명이 한 칸씩 맡는 방식과 짝을 지어 보세요.",
      S=>grid(6,1,{paint:i=>S.guess===1?"teal":i?"off":"sun"}),
      S=>info("담당",S.guess===1?"6명":"1명"),
      S=>answer(choose(S,"guess","여섯 명에게 나누려면",["한 명이 i를 늘려요","각자 번호를 써요"]),S.guess===1?"맞아요. 실행 순서가 달라도 쓰는 칸은 달라요.":"한 명이 i를 늘리면 반복문으로 여섯 칸을 차례로 맡아요."))
  ]);

  const eq=(i,w)=>`${Math.floor(i/w)} × ${w} + ${i%w} = <b>${i}</b>`;
  const at=(i,w)=>info("블록",Math.floor(i/w),"안쪽 번호",i%w);
  const index=lesson("thread-index","내 번호 계산하기","블록과 그 안의 자리로 전체 번호를 구해요.","threadIdx.x blockIdx.x blockDim.x 나머지",
    {blocks:3,width:5,t:2,block:1,i:7,n:13,rev:17},[["세 값 읽기",0],["전체 번호 구하기",3],["거꾸로 찾기",6]],[
    page("안쪽 번호","한 줄 안에서 0부터 세어요","극장 좌석처럼 줄마다 자리 번호가 다시 시작해요. 한 블록 안의 스레드 번호가 <b>threadIdx.x</b>예요.",
      S=>grid(6,2,{label:i=>i%6,paint:i=>i%6===S.t?"sun":"steel"}),
      S=>info("threadIdx.x",S.t),S=>answer(slide(S,"t","안쪽 번호",0,5),`두 블록에 ${S.t}번이 하나씩 있어요. 줄 번호도 알아야 둘을 구별해요.`)),
    page("블록 번호","몇 번째 줄에 있나요?","<b>blockIdx.x</b>는 블록 번호예요. 첫 블록은 0번이에요. 노란 줄보다 앞에 몇 줄이 있는지 세어 봐요.",
      S=>grid(4,5,{paint:(i,g)=>g===S.block?"sun":"steel",label:i=>i%4}),
      S=>info("blockIdx.x",S.block),S=>answer(slide(S,"block","블록 번호",0,4),`앞에 ${S.block}줄이 있어요. 한 줄에 4칸씩 ${4*S.block}칸을 건너뛰어요.`)),
    page("줄 길이","한 줄의 길이가 시작점을 바꿔요","<b>blockDim.x</b>는 한 블록의 가로 칸 수예요. 2번 블록의 첫 칸이 어디로 옮겨 가는지 보세요.",
      S=>grid(S.width,3,{focus:2*S.width}),S=>info("blockDim.x",S.width,"시작 번호",2*S.width),
      S=>answer(slide(S,"width","블록 크기",2,8),`2번 블록은 2 × ${S.width} = <b>${2*S.width}번</b>에서 시작해요.`)),
    page("세 값 합치기","앞줄 길이에 내 자리를 더해요","전체 번호 i는 <b>blockIdx.x × blockDim.x + threadIdx.x</b>예요. 한 줄에 6칸일 때 14번을 만들어 보세요.",
      S=>grid(6,5,{focus:6*S.block+S.t}),S=>info("목표",14,"내 번호",6*S.block+S.t),
      S=>answer(slide(S,"block","blockIdx.x",0,4)+slide(S,"t","threadIdx.x",0,5),eq(6*S.block+S.t,6)+(6*S.block+S.t===14?"로 맞았어요.":"예요. 14를 6으로 나눠 보세요."))),
    page("격자 바꾸기","마지막 번호를 예상해 보세요","한 줄이 한 블록이에요. 블록 수와 크기를 바꾸고 노란 끝 칸의 번호를 읽어 보세요.",
      launch,count,S=>answer(dims(S),`${eq(S.blocks*S.width-1,S.width)}예요. 0부터 세니 전체 개수보다 1 작아요.`)),
    page("원소 고르기","격자에서 11번을 눌러 보세요","숫자 줄의 각 칸을 <b>원소</b>라고 해요. 스레드 i가 배열 a의 i번 원소를 읽어요.",
      S=>grid(5,4,{focus:S.i,hit:"i"}),S=>at(S.i,5),
      S=>answer(slide(S,"i","전체 번호",0,19),`${eq(S.i,5)}라서 a[${S.i}]를 읽어요. ${S.i===11?"찾았어요!":"11번은 세 번째 줄에 있어요."}`)),
    page("남는 자리","원소보다 스레드가 많아요","스레드 16개를 불렀어요. 맡을 원소가 없는 칸은 회색이에요. 원소 수를 줄여 보세요.",
      S=>grid(4,4,{paint:i=>i<S.n?"teal":"off"}),S=>info("마지막 원소",S.n-1,"남는 수",16-S.n),
      S=>answer(slide(S,"n","원소 수",1,16),S.n===16?"딱 맞아요. 15번까지 일해요.":`${S.n}번부터는 맡을 게 없어요. ${16-S.n}개가 쓰기를 건너뛰어야 해요.`)),
    page("거꾸로 찾기","몫과 나머지로 자리를 찾아요","전체 번호를 한 줄 길이로 나눠요. <b>몫</b>은 앞에 있는 온전한 줄 수, <b>나머지</b>는 줄 안의 번호예요.",
      S=>grid(6,4,{focus:S.rev,hit:"rev",label:i=>i%6,paint:i=>i===S.rev?"sun":Math.floor(i/6)===Math.floor(S.rev/6)?"teal":"steel"}),
      S=>at(S.rev,6),S=>answer(slide(S,"rev","전체 번호",0,23),`${S.rev} ÷ 6의 몫은 ${Math.floor(S.rev/6)}, 나머지는 ${S.rev%6}예요. 다시 곱하고 더하면 ${eq(S.rev,6)}예요.`))
  ]);

  const xy=(i,w)=>`(${i%w}, ${Math.floor(i/w)})`;
  const plane=(S,w,h,bw,bh)=>grid(w,h,{bw,bh,focus:S.pixel,hit:"pixel"});
  const imageLesson=lesson("index-2d","2차원 번호와 이미지","가로와 세로를 따로 세어 사진 속 한 점을 찾아요.","좌표 픽셀 행 우선 3차원",
    {pixel:10,bw:3,bh:2,gx:2,gy:2,side:8,layer:1},[["좌표 읽기",0],["두 축 계산하기",3],["한 줄로 펴기",5]],[
    page("두 방향","가로와 세로에 번호를 매겨요","바둑판처럼 두 수로 한 점을 찾아요. 맨 위가 (0, 0)이에요. 그림에서 <b>x</b>는 오른쪽 아래로, <b>y</b>는 왼쪽 아래로 늘어요.",
      S=>plane(S,6,4,6,4),S=>info("x",S.pixel%6,"y",Math.floor(S.pixel/6)),
      S=>answer(slide(S,"pixel","칸 번호",0,23),`노란 칸의 좌표는 ${xy(S.pixel,6)}예요. 이웃 칸을 눌러 어느 수가 바뀌는지 보세요.`)),
    page("블록 모양","블록 한 개를 직사각형으로 만들어요","이제 블록 안에도 여러 줄이 있어요. 가로와 세로를 곱하면 한 블록에 들어가는 스레드 수가 나와요.",
      S=>grid(S.bw,S.bh,{bh:S.bh,focus:S.bw*S.bh-1}),S=>info("스레드",S.bw*S.bh+"개"),
      S=>answer(slide(S,"bw","blockDim.x",1,4)+slide(S,"bh","blockDim.y",1,3),`${S.bw} × ${S.bh} = ${S.bw*S.bh}개예요. 끝 좌표는 (${S.bw-1}, ${S.bh-1})이에요.`)),
    page("블록 배열","그리드도 두 방향으로 늘려요","한 블록을 가로 3칸, 세로 2칸으로 고정했어요. 틈으로 갈라진 블록을 가로와 세로로 더 붙여 보세요.",
      S=>grid(3*S.gx,2*S.gy,{bw:3,bh:2,focus:6*S.gx*S.gy-1}),S=>info("블록",S.gx*S.gy,"스레드",6*S.gx*S.gy),
      S=>answer(slide(S,"gx","가로 블록 수",1,3)+slide(S,"gy","세로 블록 수",1,3),`전체 가로는 ${3*S.gx}칸, 세로는 ${2*S.gy}칸이에요. ${S.gx*S.gy}블록에 6개씩 들어요.`)),
    page("축별 계산","각 방향에서 앞 블록을 건너뛰어요","블록은 3 × 2칸이에요. 점을 누르면 각 축에서 블록 번호에 블록 길이를 곱하고 안쪽 번호를 더해요.",
      S=>plane(S,6,4,3,2),S=>info("블록",xy(Math.floor(S.pixel/12)*2+Math.floor(S.pixel%6/3),2),"안쪽",xy(S.pixel%3+3*(Math.floor(S.pixel/6)%2),3)),
      S=>answer(slide(S,"pixel","점 번호",0,23),`x = ${eq(S.pixel%6,3)}<br>y = ${eq(Math.floor(S.pixel/6),2)}`)),
    page("점 칠하기","(4, 2)를 찾아 밝게 해요","이미지 한 점을 <b>픽셀</b>이라고 해요. 한 스레드가 자기 좌표의 픽셀 하나를 칠해요. 목표 위치를 눌러 보세요.",
      S=>grid(6,4,{bh:4,hit:"pixel",focus:S.pixel,label:()=>"",paint:i=>i===S.pixel?"sun":[2,3,7,10,13,16,20,21].includes(i)?"teal":"steel"}),
      S=>info("목표","(4, 2)","내 점",xy(S.pixel,6)),
      S=>answer(slide(S,"pixel","칠할 점",0,23),S.pixel===16?"찾았어요! 세 번째 줄의 다섯 번째 점이에요.":`x를 ${4-S.pixel%6}, y를 ${2-Math.floor(S.pixel/6)}만큼 바꿔 보세요.`)),
    page("한 줄 주소","앞줄의 픽셀 수를 먼저 세어요","각 줄을 차례로 이어 붙이는 <b>행 우선</b> 방식이에요. 줄 사이에 빈칸이 없으면 원소 번호는 y × 너비 + x예요.",
      S=>grid(6,4,{hit:"pixel",focus:S.pixel,paint:i=>i<S.pixel?"teal":i===S.pixel?"sun":"off"}),
      S=>info("좌표",xy(S.pixel,6),"원소 번호",S.pixel),
      S=>answer(slide(S,"pixel","너비 6인 그림",0,23),`${eq(S.pixel,6)}예요. 한 점이 4바이트라면 시작에서 ${S.pixel*4}바이트 떨어져 있어요.`)),
    page("정사각형","16 × 16은 몇 명일까요?","가로와 세로를 함께 두 배로 늘려 봐요. 그림은 가로와 세로의 묶음 수를 보여 줘요. 한 칸은 4 × 4명이에요.",
      S=>grid(S.side/4,S.side/4,{bh:4,label:()=>16,size:76}),S=>info("묶음",S.side**2/16,"스레드",S.side**2),
      S=>answer(pickN("한 변","side",[4,8,16],S.side,"칸"),`${S.side} × ${S.side} = <b>${S.side**2}개</b>예요. 한 변이 두 배면 넓이는 네 배예요.`)),
    page("깊이 더하기","사진을 여러 층 쌓아 봐요","책장에 층 번호를 붙이듯 <b>z</b>를 더해요. 한 블록의 깊이가 2라면 두 층마다 새 블록이 시작해요.",
      S=>{const B=seq(6,i=>({...part("pad","slice"+i,0,0,{w:180,d:130,h:18,m:i===S.layer?"sun":i<2?"steel":i<4?"teal":"violet"}),z:i*38+Math.floor(i/2)*18}));return {B};},
      S=>info("블록 z",Math.floor(S.layer/2),"안쪽 z",S.layer%2),
      S=>answer(slide(S,"layer","아래부터 층 번호",0,5),`z = ${eq(S.layer,2)}예요. x와 y를 구할 때와 같은 식이에요.`))
  ]);

  const need=(n,w)=>Math.ceil(n/w);
  const fit=(n,w)=>grid(w,need(n,w),{paint:i=>i<n?"teal":"off"});
  const sizes=[4,6,8];
  const sizing=lesson("grid-size","블록 몇 개가 필요할까","한 칸도 빠뜨리지 않고 필요한 만큼 불러요.","올림 범위 검사 gridDim 그리드 스트라이드",
    {n:17,width:6,check:13,bad:9,start:1,turn:0,size:1,fill:-1},[["블록 수 올림하기",0],["범위 검사하기",2],["큰 배열 나누기",5]],[
    page("마지막 묶음","한 개만 남아도 한 묶음이 필요해요","달걀을 여섯 개씩 담아요. 12개에서 하나만 더 늘려 보세요. 새 판이 필요하듯 스레드도 블록 단위로 불러요.",
      S=>fit(S.n,6),S=>info("원소",S.n,"블록",need(S.n,6)),
      S=>answer(slide(S,"n","원소 수",12,24),`가득 찬 블록은 ${Math.floor(S.n/6)}개예요. ${S.n%6?S.n%6+"개가 남아 한 블록을 더 써요.":"남는 원소가 없어요."}`)),
    page("올림 계산","나눈 값에 소수점 아래가 남나요?","한 명이 한 칸씩 맡을 때 필요한 블록 수는 <b>올림(원소 수 ÷ 블록 크기)</b>예요. 회색은 남는 자리예요.",
      S=>fit(S.n,S.width),S=>info("블록",need(S.n,S.width),"빈자리",need(S.n,S.width)*S.width-S.n),
      S=>answer(slide(S,"n","원소 수",12,24)+slide(S,"width","블록 크기",4,8),`올림(${S.n} ÷ ${S.width}) = <b>${need(S.n,S.width)}블록</b>이에요. 총 ${need(S.n,S.width)*S.width}개를 불러요.`)),
    page("쓰기 조건","13번도 써도 될까요?",`원소가 13개예요. ${code("if (i < 13) c[i] = a[i] + b[i];")}처럼 <b>범위 검사</b>를 해요. 번호를 골라 보세요.`,
      S=>grid(4,4,{hit:"check",focus:S.check,paint:i=>i===S.check?(i<13?"sun":"bad"):i<13?"teal":"off"}),
      S=>info("i",S.check,"판정",S.check<13?"쓰기":"건너뛰기"),
      S=>answer(slide(S,"check","검사할 i",0,15),`${S.check} &lt; 13은 ${S.check<13?"참이라서 써요.":"거짓이라서 쓰지 않아요."} 마지막 원소는 12번이에요.`)),
    page("오류 찾기","등호 하나가 왜 위험할까요?",`원소 10개에 ${code("if (i <= 10)")}을 썼어요. 조건을 통과하지만 쓸 곳이 없는 번호를 눌러 보세요.`,
      S=>grid(4,3,{hit:"bad",focus:S.bad,paint:i=>i===S.bad?(i===10?"bad":"sun"):i<=10?"teal":"off"}),
      S=>info("고른 번호",S.bad,"조건",S.bad<=10?"통과":"멈춤"),
      S=>answer(slide(S,"bad","의심되는 번호",0,11),S.bad===10?"찾았어요. 10번은 범위 밖이에요. 등호를 빼야 해요.":S.bad<10?"0~9번은 실제 원소예요. 다음 번호를 확인해 보세요.":"11번은 이미 걸러져요. 한 칸 앞을 보세요."),"범위 밖에 쓰면 오류가 나거나 다른 값을 망칠 수 있어요."),
    page("크기 제한","블록 한 개를 끝없이 키울 수 없어요","장치와 커널마다 한 블록에 넣을 수 있는 스레드 수에 한계가 있어요. 먼저 허용 범위를 확인해요.",
      ()=>grid(4,2,{label:()=>32,bh:2,size:68}),()=>info("한 칸","32개","예시 블록","256개"),null,"CUDA에서는 보통 32의 배수로 시작해요. 그림은 32개씩 8묶음이에요. 빠른 크기는 일에 따라 달라요."),
    page("다시 돌아오기","한 사람이 여러 칸을 맡아요","블록 2개에 3명씩, 6명이 원소 22개를 맡아요. 자기 번호에서 시작해 전체 인원만큼 뛰는 <b>그리드 스트라이드</b> 방식이에요.",
      S=>grid(6,4,{paint:i=>i>=22?"off":i%6===S.start?"sun":"steel",label:i=>i>=22?"":i}),
      S=>info("보폭",6,"맡은 수",need(22-S.start,6)),
      S=>answer(slide(S,"start","시작 번호",0,5),`${seq(need(22-S.start,6),j=>S.start+6*j).join(" → ")} 순서로 맡아요. 다음 번호는 22 이상이라 멈춰요.`)),
    page("한 걸음씩","다음 번호가 범위 안인가요?",`이번에는 4명씩 2블록이에요. ${code("i += blockDim.x * gridDim.x;")}에서 gridDim.x는 블록 수예요. 원소는 20개예요.`,
      S=>grid(8,3,{focus:3+8*S.turn,paint:i=>i===3+8*S.turn?(i<20?"sun":"bad"):i>=20?"off":"teal"}),
      S=>info("현재 i",3+8*S.turn,"다음 i",11+8*S.turn),
      S=>answer(slide(S,"turn","3번에서 뛴 횟수",0,2),`3 + 8 × ${S.turn} = ${3+8*S.turn}이에요. ${S.turn===2?"다음은 27이라 멈춰요.":"다음도 20보다 작으니 계속해요."}`)),
    page("표 채우기","23개를 담는 블록 수를 맞혀요","블록 크기가 다르면 필요한 블록 수도 달라요. 빈칸에 들어갈 수를 골라 보세요.",
      S=>fit(23,sizes[S.size]),S=>info("블록 크기",sizes[S.size],"원소",23),
      S=>answer(choose(S,"size","블록 크기",sizes)+pickN("필요한 블록 수","fill",[3,4,5,6],S.fill,"개"),
        table(["크기",...sizes],[["블록 수",...sizes.map((w,i)=>i===S.size?(S.fill<0?"?":S.fill):need(23,w))]]),
        (S.fill<0?"23을 블록 크기로 나누고 올려요.":S.fill===need(23,sizes[S.size])?"맞아요. 마지막 블록에는 빈칸이 하나 있어요.":S.fill*sizes[S.size]<23?"아직 자리가 모자라요.":"한 블록을 빼도 들어가요.")))
  ]);

  const trip=(phase,speed=1.6)=>{
    const a=part("drawers","host",-220,0,{m:"card",open:phase===2?3:0}),
      b=part("drawers","dev",15,0,{m:"teal",open:phase<0?-1:phase===2?3:0}),
      c=chip("GPU",215,phase===1?"sun":"steel");
    return {B:[a,b,c],L:[under(a,"호스트 메모리"),above(b,"장치 메모리",{dy:-55}),under(c,"GPU")],
      W:[link(a,b,{back:phase===2,flow:phase===0||phase===2?go2(speed):null}),link(b,c,{flow:phase===1?go2(1):null})]};
  };
  const transfer=S=>S.mb/S.rate;
  const work=S=>2*transfer(S)+S.compute;
  const small=S=>2+S.jobs, local=S=>2*S.jobs;
  const host=lesson("host-device","CPU와 GPU 사이 오가기","계산이 끝나도 결과가 돌아올 시간이 필요해요.","호스트 장치 복사 전송 속도 바이트",
    {mb:24,rate:8,compute:4,jobs:1,review:2},[["메모리 구별하기",0],["왕복 시간 구하기",3],["1장 되짚기",6]],[
    page("두 서랍","어느 쪽에 자료가 있나요?","주방과 창고에 서랍이 따로 있다고 생각해요. 여기서는 CPU 쪽인 <b>호스트</b>와 GPU 쪽인 <b>장치</b>가 각자 메모리를 써요.",
      ()=>trip(-1),()=>info("입력","호스트","계산","장치"),null,"메모리를 따로 둔 GPU에서 직접 복사하는 예예요. 두 쪽이 메모리를 함께 쓰는 구조도 있어요."),
    page("첫 이동","입력을 어디로 보낼까요?","사진은 호스트 서랍에만 있어요. GPU가 장치 메모리에서 사진을 읽으려면 먼저 어느 쪽으로 복사해야 할까요?",
      S=>trip(S.guess===1?2:S.guess===0?0:-1),S=>info("출발",S.guess===1?"장치":"호스트"),
      S=>answer(choose(S,"guess","복사 방향",["호스트 → 장치","장치 → 호스트"]),["맞아요. 장치 쪽에도 입력이 생겨요.","결과를 가져올 때 쓰는 방향이에요."][S.guess]||"사진이 들어 있는 서랍에서 출발해요.")),
    page("순서 맞추기","빈자리에 어떤 일이 올까요?","입력을 보내고 결과를 받아요. 두 복사 사이에 할 일을 골라 보세요.",
      S=>trip([2,1,0][S.guess]??-1),S=>info("순서","보내기 → ? → 받기"),
      S=>answer(choose(S,"guess","가운데 들어갈 일",["결과 받기","커널 실행","입력 보내기"]),S.guess===1?"맞아요. 커널이 장치에 결과를 써야 가져올 수 있어요.":"입력은 이미 도착했어요. 결과는 아직 없어요.")),
    page("편도 시간","보낼 양을 초당 속도로 나눠요","복사 시간은 <b>바이트 수 ÷ 초당 바이트 수</b>예요. 1GB는 1,000MB, 1초는 1,000ms로 계산해요.",
      S=>trip(0,16/S.rate),S=>info("보낼 양",S.mb+"MB","편도",transfer(S)+"ms"),
      S=>answer(slide(S,"mb","자료 양(MB)",8,64,8)+pickN("전송 속도","rate",[4,8,16],S.rate,"GB/s"),`${S.rate}GB/s는 1ms에 ${S.rate}MB예요. ${S.mb} ÷ ${S.rate} = <b>${transfer(S)}ms</b>예요.`)),
    page("왕복 비용","계산과 복사 중 뭐가 더 길까요?","같은 양을 같은 속도로 보내고 받아요. 세 일이 겹치지 않을 때 왕복 복사와 계산을 비교해요.",
      S=>bars2(2*transfer(S),S.compute,"ms",["왕복 복사","계산"]),S=>info("왕복",2*transfer(S)+"ms","전체",work(S)+"ms"),
      S=>answer(slide(S,"compute","계산 시간(ms)",1,32),`${transfer(S)} + ${S.compute} + ${transfer(S)} = ${work(S)}ms예요. ${2*transfer(S)===S.compute?"복사와 계산이 같아요.":(2*transfer(S)>S.compute?"복사":"계산")+" 시간이 더 길어요."}`),"앞 단계의 양과 속도를 써요. 복사를 시작할 때 드는 추가 시간은 뺐어요."),
    page("작은 일","GPU에 보낼 만한가요?","예시에서 한 건에 CPU는 2ms, GPU는 1ms가 걸려요. 자료 크기는 같고 GPU는 왕복에 2ms가 더 들어요.",
      S=>bars2(local(S),small(S),"ms"),S=>info("CPU",local(S)+"ms","GPU 포함",small(S)+"ms"),
      S=>answer(slide(S,"jobs","같은 자료로 할 일",1,8)+choose(S,"guess","더 빨리 끝나는 쪽",["CPU","같아요","GPU"]),
        `${S.guess<0?"":S.guess===Math.sign(S.jobs-2)+1?"맞아요. ":"다시 견줘 봐요. "}CPU는 ${local(S)}ms, GPU 쪽은 2 + ${S.jobs} = ${small(S)}ms예요.`)),
    page("1장 되짚기","열아홉 칸을 나눠 맡겨요","입력을 보낸 뒤 원소 19개에 한 명씩 배정해요. 블록 크기를 고르고 격자를 눌러 마지막 원소를 찾아보세요.",
      S=>{const w=sizes[S.review];return grid(w,need(19,w),{hit:"selected",focus:S.selected,paint:i=>i===S.selected?(i<19?"sun":"bad"):i<19?"teal":"off"});},
      S=>info("블록 수",need(19,sizes[S.review]),"선택",S.selected??"없음"),
      S=>answer(choose(S,"review","블록 크기",sizes),`올림(19 ÷ ${sizes[S.review]}) = ${need(19,sizes[S.review])}블록이에요. ${S.selected==null?"0번부터 세어 보세요.":eq(S.selected,sizes[S.review])+(S.selected===18?"번이 마지막이에요.":S.selected>=19?"번은 쓰지 않아요.":"번 뒤에 더 있어요.")}`),"결과를 호스트로 가져올 때는 실제 원소 19개만 복사해요.")
  ]);
  host.changed=(S,k)=>{if(k==="review") delete S.selected;};
  return [cpu,first,index,imageLesson,sizing,host];
})();
