"use strict";

const [WHYMANY,LATENCY,LOSSY,CLOCKS,LAMPORT]=(()=>{
  // 한 상태에서 그림, 풀이, 계기판이 같은 계산을 읽어요.
  function lesson(id,title,sub,key,defaults,acts,steps,enter=()=>{}){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts,enter,
      goals:steps.map((s,i)=>[s.h,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  function step(n,h,b,view,r){
    const interactive=view.controls;
    return {n,h,b:`<p>${b}</p>`,r,k:interactive?"직접 해보기":"개념",
      scene:S=>view(S).scene,hud:S=>view(S).hud,
      ...(interactive?{c:S=>{const v=view(S);return ctl(v.ui)+"<p>"+v.note+"</p>";}}:{})};
  }
  const tryIt=f=>Object.assign(f,{controls:true});
  const showResult=(scene,label,value,ui,note)=>({scene,hud:[[label,value,1]],ui,note});
  const slider=(label,key,v,a,b,d,u)=>range(label,key,v,a,b,d,v+u,a+u,b+u);
  const server=(id,x,y,st="ok",o={})=>part("server",id,x,y,{m:"acc",st,...o});
  const wire=(a,b,dur=1.5)=>link(a,b,{flow:go2(dur)});
  // 이름표를 위아래로 번갈아 놓아요.
  function lineUp(B,names,W=[]){
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,names[i])),W};
  }
  function trio(a,b,c,names,flow=true){
    return lineUp([a,b,c],names,flow?[wire(a,b),wire(b,c)]:[]);
  }
  const parcel=(id,x,y,text,m="sun")=>part("pack",id,x,y,{text,m,w:84,d:60,h:60,fs:20});
  const clockAt=(id,x,t,st)=>part("clock",id,x,0,{t,st,h:110,w:100});
  const percent=p=>+(100*p).toFixed(4)+"%";
  function fleet(n,dead=0,busy=false){
    const a=part("crowd","users",-245,0,{n:6});
    const nodes=seq(n,i=>server("s"+i,100,(i-(n-1)/2)*130,dead>>i&1?"off":busy?"busy":"ok",{h:84}));
    return {B:[a,...nodes],L:[under(a,"손님"),...nodes.map((b,i)=>({
      id:"tag"+i,x:185,y:b.y+b.d/2-45,z:35,dy:0,text:"ABC"[i]+(b.st==="off"?" 꺼짐":" 켜짐"),tone:b.st==="off"?"mute":"ok"}))],
      W:nodes.map(b=>link(a,b,{at:-90,flow:b.st==="off"?null:go2()}))};
  }
  const why=lesson("why-many","왜 여러 대로 나눌까","별빛 장터에 손님이 몰려와요. 한 대가 쉬어도 문을 열 수 있을까요?",
    "분산 시스템 노드 처리량 메모리 비용 가동률 부분 고장",{rate:140,size:24,count:2,n:3,dead:0,peers:4},
    Object.fromEntries(seq(3,i=>["flip"+i,S=>{S.dead^=1<<i;}])),[
    step("한 대의 힘","한 초에 몇 명을 받을까요?",
      "계산대 하나에 손님이 몰렸어요. 별빛 장터 서버도 초당 주문 100건까지만 받아요. 이렇게 일정 시간에 끝내는 일의 양을 <b>처리량</b>이라고 해요.",
      tryIt(S=>{
        const q=Math.max(0,S.rate-100);
        return showResult(fleet(1,0,q>0),"초당 처리",Math.min(100,S.rate)+"건",slider("초당 주문","rate",S.rate,20,200,10,"건"),
          q?`줄이 1초마다 <b>${q}건</b>씩 길어져요.`:"들어오는 만큼 처리해요. 줄이 더 길어지지 않아요.");
      }),"여기서 쓰는 가격과 성능은 예시예요. system 앱에서는 손님을 여러 서버에 나눠 보내는 방법을 배워요."),
    step("담을 자리","계산은 빨라도 자리가 모자라요",
      "작업대가 좁으면 재료를 한 번에 못 올려요. 상품 사진을 빠르게 찾으려고 <b>메모리</b> 16GB에 전부 올려 볼게요.",
      tryIt(S=>{
        const left=Math.max(0,S.size-16),a=part("db","photos",-145,0,{h:50+S.size*3}),b=part("chip","ram",135,0,{m:left?"bad":"sun"});
        return showResult(lineUp([a,b],[S.size+"GB","메모리 16GB"],[wire(a,b)]),"부족한 자리",left+"GB",slider("사진 전체","size",S.size,4,32,4,"GB"),
          left?`${left}GB가 남아요. 메모리를 늘리거나 사진을 나눠 담아야 해요.`:"사진이 한 대의 메모리에 다 들어가요.");
      })),
    step("월세 비교","큰 한 대와 작은 여러 대를 견줘요",
      "큰 서버는 월 28만 원에 초당 300건, 작은 서버는 월 8만 원에 100건을 맡아요. 여러 대를 쓰면 관리비가 월 6만 원 더 들어요.",
      tryIt(S=>{
        const cost=S.count*8+(S.count>1?6:0),a=server("big",-210,0,"ok",{w:120,h:180}),bs=seq(S.count,i=>server("s"+i,70,(i-(S.count-1)/2)*130,"ok",{h:80}));
        return showResult({B:[a,...bs],L:[under(a,"28만 원"),above(bs[0],cost+"만 원")]},"작은 쪽 합계",S.count*100+"건/초",
          pickN("작은 서버 수","count",[1,2,3],S.count,"대"),
          `작은 쪽은 월 ${cost}만 원이에요. ${cost<28?"필요한 만큼만 빌리면 더 싸요.":"같은 처리량에서 큰 한 대가 2만 원 싸요."}`);
      }),"일을 고르게 나눌 수 있고 통신하는 데 시간이 들지 않는다고 본 계산이에요."),
    step("고장 확률","한 대라도 쉴 가능성은 얼마일까요?",
      "아무 때나 보면 한 대가 켜져 있을 확률인 <b>가동률</b>이 99%예요. 고장이 서로 독립이면 전부 켜져 있을 확률은 가동률을 곱해 구해요.",
      tryIt(S=>{
        const up=.99**S.n;
        return showResult(fleet(S.n),"한 대 이상 꺼짐",percent(1-up),pickN("서버 수","n",[1,2,3],S.n,"대"),
          `전부 켜질 확률은 ${Array(S.n).fill("0.99").join(" × ")} = ${percent(up)}예요. 나머지가 한 대라도 꺼질 확률이에요.`);
      }),"그림은 전부 켜진 순간이에요. 같은 전원에 묶이면 한꺼번에 꺼질 수 있어 이 계산이 맞지 않아요."),
    step("직접 끄기","한 대가 쉬어도 주문을 받아요",
      "함께 일하는 컴퓨터 한 대를 <b>노드</b>라고 해요. 셋 중 아무나 같은 일을 할 수 있어요. 초당 180건이 올 때 하나씩 꺼 보세요.",
      tryIt(S=>{
        const live=seq(3,i=>1-(S.dead>>i&1)).reduce((a,b)=>a+b),q=Math.max(0,180-live*100);
        return showResult(fleet(3,S.dead,q>0),"일하는 노드",live+"대",seq(3,i=>act("flip"+i,"ABC"[i]+(S.dead>>i&1?" 켜기":" 끄기"))).join(" "),
          !live?"주문 처리가 멈췄어요.":q?`초당 ${q}건이 밀려요.`:`초당 ${live*100}건까지 맡아 새 주문을 다 받아요.`);
      })),
    step("연결의 값","서로 연락할 길도 늘어나요",
      "여러 노드가 소식을 주고받으며 한 서비스를 만드는 게 <b>분산 시스템</b>이에요. 둘씩 직접 연락한다면 몇 쌍을 챙겨야 할까요?",
      tryIt(S=>{
        const B=seq(S.peers,i=>server("s"+i,i%2?130:-130,i<2?-105:105,"ok",{h:70})),W=[];
        B.forEach((b,i)=>B.slice(i+1).forEach(c=>W.push({from:b.id,to:c.id,tone:"acc"})));
        return showResult({B,W},"연락할 쌍",W.length+"쌍",pickN("노드 수","peers",[2,3,4],S.peers,"대"),
          `${S.peers}대가 각각 ${S.peers-1}대와 연락해요. 각 쌍을 한 번씩만 세려면 2로 나눠요.`);
      })),
    step("앞으로 갈 길","끊기고 어긋나도 함께 일하려면",
      "먼저 연락이 늦고 시계가 어긋나는 일을 살펴봐요. 이어서 자료를 나눠 담고, 의견이 갈릴 때 한 결론을 내리고, 고장을 견디는 법을 배워요.",
      ()=>showResult(trio(part("globe","net",-190,0),part("db","photos",0,0),part("safe","safe",190,0),["통신","자료","합의와 복구"]),"첫 실험","신호 보내기"))
  ]);

  let seed=Date.now()|0;
  const fresh=S=>{S.seed=++seed;};
  const again=()=>act("roll","다시 보내기",true);
  function samples(S){
    const r=rng(S.seed);
    return seq(30,()=>Math.round(20+expo(r,S.jitter)));
  }
  function plot(v,color){
    const peak=Math.max(...v,100),B=chart(v,{sp:19,w:14,unit:165/peak,tone:color});
    return {B,V:[[-285,0,165],[285,0,0]]};
  }
  function route(km,mid){
    const x=160+km/100,a=part("laptop","me",-x,0),b=server("dest",x,0);
    return trio(a,part(mid,"place",0,0),b,["출발",km.toLocaleString("ko-KR")+"km","도착"]);
  }
  const latency=lesson("latency","느리고 끊기는 네트워크","답이 늦을 때 어디까지 알 수 있을까요?",
    "지연 거리 왕복 유실 타임아웃 네트워크",{km:3000,site:0,jitter:20,loss:10,guess:0,limit:60,seed:++seed},
    {roll:fresh},[
    step("신호의 길","멀리 보내면 시간이 걸려요",
      "편지처럼 신호도 길을 가야 해요. 보내서 닿기까지 걸리는 시간이 <b>지연</b>이에요. 광섬유에서 1밀리초(ms)에 약 200km를 간다고 볼게요.",
      tryIt(S=>showResult(route(S.km,"globe"),"한쪽 길",S.km/200+"ms",slider("선의 길이","km",S.km,200,10000,200,"km"),
        `${num(S.km)} ÷ 200 = ${S.km/200}ms예요. 돌아오는 길까지 더하면 ${S.km/100}ms예요.`)),
      "장비에서 기다리는 시간은 뺐어요. 신호를 실어 나르는 작은 묶음인 패킷은 net 앱에서 더 살펴봐요."),
    step("왕복 거리","건물 안과 바다 건너를 견줘요",
      "답을 받으려면 신호가 갔다 와야 해요. 두 길의 길이가 같다고 보고 <b>왕복 시간</b>을 구해 봐요.",
      tryIt(S=>{
        const d=[.2,100,9000][S.site];
        return showResult(route(d,S.site===2?"globe":"tower"),"왕복",d/100+"ms",picks("서버 자리","site",["같은 건물","이웃 도시","다른 대륙"],S.site),
          `편도 ${d}km를 두 번 가요. 답을 받은 뒤 다음 질문을 보내면 열 번에 ${d/10}ms가 걸려요.`);
      }),"선의 길이는 예시예요. 실제 선은 산이나 바다를 돌아갈 수도 있어요."),
    step("들쭉날쭉","같은 길을 가도 매번 달라요",
      "계산대 줄처럼 장비 앞의 줄도 바뀌어요. 기본 20ms에 무작위로 기다린 시간을 더했어요. 막대 하나가 한 번의 왕복이에요.",
      tryIt(S=>{
        const v=samples(S),i=argmax(v);
        return showResult(plot(v,j=>i===j?"sun":"acc"),"가장 긴 왕복",v[i]+"ms",slider("추가 대기 평균 설정","jitter",S.jitter,5,50,5,"ms")+again(),
          `30번의 평균은 ${num1(mean(v))}ms예요. 노란 막대가 가장 오래 걸린 답이에요.`);
      })),
    step("사라진 소식","보낸 만큼 도착할까요?",
      "가는 길에 소식이 사라지는 걸 <b>유실</b>이라고 해요. 30통이 저마다 같은 확률로 사라져요. 빨간 자리가 사라진 편지예요.",
      tryIt(S=>{
        const r=rng(S.seed),v=seq(30,()=>r()<S.loss/100?0:1),ok=v.reduce((a,b)=>a+b);
        const B=v.map((k,i)=>part(k?"mail":"pad","letter"+i,(i%10-4.5)*56,(Math.floor(i/10)-1)*75,{m:k?"acc":"bad",w:40,d:24,h:k?32:6}));
        return showResult({B},"도착",ok+" / 30",slider("유실률","loss",S.loss,0,50,5,"%")+again(),
          `이번에는 ${30-ok}통이 사라졌어요. 같은 조건에서 여러 번 보내면 한 묶음당 평균 ${30*S.loss/100}통을 잃을 것으로 예상해요.`);
      })),
    step("침묵의 뜻","100ms 동안 답이 없어요",
      "주문을 보낸 뒤 화면에 아무것도 안 떠요. 상대편을 볼 수 없다면 지금 내릴 수 있는 결론은 무엇일까요?",
      tryIt(S=>{
        const a=part("laptop","me",-190,0),b=clockAt("wait",0,.75),c=part("globe","place",190,0);
        return showResult(trio(a,b,c,["주문","100ms",["답 없음","고장?","지연?","원인 미정"][S.guess]],false),"받은 답","0건",
          picks("판정","guess",["고르기","고장 확실","지연 확실","알 수 없음"],S.guess),
          ["보이는 단서는 기다린 시간뿐이에요.","서버가 살아 있고 답만 늦을 수도 있어요.","서버가 꺼졌거나 편지가 사라졌을 수도 있어요.","맞아요. 침묵만으로 세 경우를 가를 수 없어요."][S.guess]);
      })),
    step("기다릴 한도","몇 ms 뒤에 기다림을 끝낼까요?",
      "기다림을 끝낼 시간인 <b>타임아웃</b>을 정해요. 이번에는 답이 전부 돌아와요. 막대가 빨갛다면 한도를 넘긴 거예요.",
      tryIt(S=>{
        const v=samples(S),late=v.filter(t=>t>S.limit).length;
        return showResult(plot(v,i=>v[i]>S.limit?"bad":"acc"),"늦은 답",late+" / 30",
          slider("한도","limit",S.limit,20,200,10,"ms")+again(),`제때 받은 답은 ${30-late}개예요. 답이 사라진다면 한 번에 ${S.limit}ms를 꼬박 기다려요.`);
      })),
    step("길어진 꼬리","평균만큼 기다리면 충분할까요?",
      "짧은 답부터 줄을 세워 봐요. 30개 중 27번째까지 받는 데 필요한 한도와 평균을 비교해요.",
      tryIt(S=>{
        const v=samples(S).sort((a,b)=>a-b),avg=mean(v);
        return showResult(plot(v,i=>i===26?"sun":i>26?"violet":"acc"),"27번째",v[26]+"ms",again(),
          `평균은 ${num1(avg)}ms예요. 평균 이내에 온 답은 ${v.filter(t=>t<=avg).length}개예요. 노란 막대까지 기다리면 적어도 90%가 와요.`);
      }),"이번 표본에서 구한 한도예요. 다음 30번에도 같은 비율을 보장하지는 않아요.")
  ],fresh);

  function islands(cut,left,right,extra=[]){
    const a=server("A",-220,0),b=server("B",220,0),bridge=part("breaker","bridge",0,0,{open:Number(cut)});
    const scene=trio(a,bridge,b,[left,cut?"끊김":"연결",right],!cut);
    scene.B.push(...extra);
    return scene;
  }
  const toggle=S=>act("toggle",S.cut?"다시 잇기":"선 끊기");
  const lossy=lesson("lossy-net","네트워크가 끊기면","장터 두 지점이 서로 연락을 못 하면 어떤 일이 생길까요?",
    "네트워크 분할 중복 순서 복구",{cut:false,order:0,copies:1,seconds:4,sync:0,test:0},
    {toggle:S=>{S.cut=!S.cut;}},[
    step("두 섬","다리가 끊겨도 두 마을은 남아요",
      "두 지점을 잇는 유일한 선을 끊어 보세요. 서로 연락할 수 없는 무리로 갈라지는 일을 <b>네트워크 분할</b>이라고 해요.",
      tryIt(S=>showResult(islands(S.cut,"A 영업 중","B 영업 중"),"연락망",S.cut?"둘":"하나",toggle(S),
        S.cut?"두 서버의 불은 켜져 있지만 주문 소식이 건너가지 못해요.":"A와 B 사이로 소식이 오갈 수 있어요."))),
    step("서로의 눈","양쪽에서 보면 누가 멈췄을까요?",
      "상대가 보낸 안부가 한동안 없으면 화면에 ‘상대 고장’이라고 띄우기로 했어요. 선을 바꾼 뒤 충분히 기다려 봐요.",
      tryIt(S=>showResult(islands(S.cut,S.cut?"A가 본 B · 고장":"A가 본 B · 정상",S.cut?"B가 본 A · 고장":"B가 본 A · 정상"),
        "잘못된 판정",S.cut?"2건":"0건",toggle(S),S.cut?"둘 다 상대가 멈췄다고 잘못 판단해요. 자기 쪽에서 보이는 건 연락이 없다는 사실뿐이에요.":"서로 안부를 받아 두 화면에 정상이라고 떠요."))),
    step("앞뒤 바뀜","먼저 보낸 편지가 늦게 와요",
      "1번 ‘열기’는 0ms에 나가 90ms 걸려요. 2번 ‘닫기’는 10ms에 나가 20ms 걸려요. 보낸 순서대로 처리하도록 줄을 맞춰 보세요.",
      tryIt(S=>{
        const ids=S.order?[1,2]:[2,1],B=ids.map((i,j)=>parcel("msg"+i,j?0:-190,0,i+"번",i===1?"acc":"sun"));
        B.push(part("breaker","door",190,0,{open:1-S.order}));
        return showResult(lineUp(B,[...ids.map(i=>[0,90,30][i]+"ms 도착"),S.order?"닫힘":"열림"]),"처리 순서",ids.join(" → "),
          picks("처리 기준","order",["온 차례","보낸 번호"],S.order),S.order?"2번을 잠깐 맡아 두고 1번부터 처리해요. 마지막 지시대로 닫혔어요.":"닫고 나서 다시 열었어요. 먼저 온 2번을 바로 처리했기 때문이에요.");
      })),
    step("겹친 편지","같은 주문서가 또 왔어요",
      "답이 늦어 손님이 같은 주문서를 다시 보냈어요. 한 장에 빵 두 개씩 적혀 있어요. 오는 대로 포장하면 어떻게 될까요?",
      tryIt(S=>{
        const B=seq(S.copies,i=>parcel("copy"+i,(i-(S.copies-1)/2)*160,0,"#7"));
        return showResult(lineUp(B,B.map(()=>"주문 7번")),"포장한 빵",S.copies*2+"개",pickN("도착한 주문서","copies",[1,2,3],S.copies,"장"),
          S.copies===1?"아직은 주문한 두 개와 맞아요.":`주문은 한 건인데 ${2*(S.copies-1)}개를 더 포장했어요. 이처럼 같은 소식이 거듭 오는 게 <b>중복</b>이에요.`);
      })),
    step("쌓이는 일","끊긴 동안 보낼 일이 쌓여요",
      "A에 매초 주문 세 건이 와요. 선이 끊긴 동안 B에 보낼 사본을 A에 쌓아 둬요. 상자 하나가 1초치예요.",
      tryIt(S=>{
        const B=seq(S.seconds,i=>part("pack","q"+i,-250+i*48,145,{m:"sun"}));
        return showResult(islands(true,"A · 보관","B · 대기",B),"밀린 사본",S.seconds*3+"건",slider("끊긴 시간","seconds",S.seconds,1,10,1,"초"),
          `3건씩 ${S.seconds}초 동안 모였어요. 20건까지 담는다면 ${S.seconds*3>20?"자리가 모자라요.":"아직 들어가요."}`);
      })),
    step("다시 잇기","연결돼도 바로 같아지진 않아요",
      "선을 이은 뒤 A는 새 주문을 매초 세 건씩 받아요. B에 초당 다섯 건씩 오래된 것부터 보내요. 몇 초면 따라잡을까요?",
      tryIt(S=>{
        const backlog=S.seconds*3,total=backlog+3*S.sync,left=Math.max(0,backlog-2*S.sync);
        return showResult(islands(false,"A "+total+"건","B "+(total-left)+"건"),"남은 차이",left+"건",
          slider("이은 뒤","sync",S.sync,0,15,1,"초"),`처음 밀린 ${backlog}건이 초당 두 건씩 줄어요. ${Math.ceil(backlog/2)}초째부터 두 지점의 주문 수가 같아요.`);
      }),"A에서만 주문을 받았고, 빠뜨리거나 두 번 보낸 사본이 없다고 봤어요."),
    step("가정 깨기","어떤 약속이 깨졌을까요?",
      "시험 장치가 보낸 번호는 1, 2, 3이에요. 전송이 끝난 뒤 남은 기록을 골라 어떤 문제가 있었는지 짚어 봐요.",
      tryIt(S=>{
        const ids=[[1,3],[2,1,3],[1,2,2,3]][S.test],B=ids.map((i,j)=>parcel("log"+j,(j-(ids.length-1)/2)*150,0,i+"번",i===2?"acc":"sun"));
        return showResult({B},"받은 수",ids.length+"통",picks("도착 기록","test",["1 3","2 1 3","1 2 2 3"],S.test),
          ["2번이 없어요. 보낸 소식이 전부 닿는다고 믿을 수 없어요.","개수는 맞지만 2번이 1번을 앞질렀어요.","2번이 두 번 왔어요. 보낸 횟수와 받은 횟수가 달라요."][S.test]);
      }))
  ],S=>{S.cut=S.step===1;});

  const signed=t=>(t>0?"+":"")+t+"ms";
  function pair(t,first,last){
    const a=clockAt("ca",-150,.45),b=clockAt("cb",150,.45+t,t<0?"bad":"ok");
    return lineUp([a,b],[first,last]);
  }
  const clocks=lesson("clocks","시계가 서로 달라요","답장을 쓴 시간이 편지를 받은 시간보다 빠를 수 있을까요?",
    "시각 오차 드리프트 동기화 사건 순서",{hours:6,ppm:20,way:8,lag:30,stamp:0,reverse:0}, {},[
    step("조금씩 차이","같이 출발해도 틈이 벌어져요",
      "똑같이 맞춘 손목시계도 며칠 뒤엔 달라져요. 컴퓨터도 시계가 가는 속도가 달라 오차가 쌓여요. 이걸 <b>드리프트</b>라고 해요.",
      tryIt(S=>{
        const d=S.hours*72;
        return showResult(pair(d/4000,"기준",signed(d)),"앞선 시간",d+"ms",slider("지난 시간","hours",S.hours,0,24,1,"시간"),
          `1초에 0.02ms씩 빨라요. ${num(S.hours*3600)}초가 지나면 ${d}ms 앞서요.`);
      }),"시곗바늘 차이는 보기 쉽게 키웠어요. 속도 차이는 일정하다고 가정해요."),
    step("반대 방향","한쪽은 빠르고 한쪽은 느려요",
      "백만 초에 1초씩 벌어지는 차이가 1ppm이에요. A는 10ppm 느려요. B의 속도를 바꿔 한 시간 뒤를 살펴봐요.",
      tryIt(S=>{
        const a=-36,b=Math.round(S.ppm*3.6);
        return showResult(pair((b-a)/350,"A "+signed(a),"B "+signed(b)),"두 시계 간격",Math.abs(b-a)+"ms",
          slider("B의 속도 차이","ppm",S.ppm,-30,30,10,"ppm"),`B의 오차는 3,600 × ${S.ppm} ÷ 1,000 = ${b}ms예요. 두 오차를 빼고 크기를 봐요.`);
      })),
    step("시각 맞추기","오는 길이 더 길면 어쩌죠?",
      "기준 시계가 곧장 답해요. 왕복 20ms의 절반인 10ms가 돌아오는 데 걸렸다고 보고, 답에 적힌 시각에 10ms를 더해 맞춰요.",
      tryIt(S=>{
        const back=20-S.way,d=10-back;
        return showResult(trio(server("A",-190,0),clockAt("ref",0,back/20),server("B",190,0),["갈 때 "+S.way+"ms","기준 시계","올 때 "+back+"ms"],false),
          "남은 오차",signed(d),slider("가는 시간","way",S.way,1,19,1,"ms"),
          d?`실제로는 돌아오는 데 ${back}ms가 걸려요. 맞춘 직후에도 ${Math.abs(d)}ms ${d>0?"빨라요":"느려요"}.`:"양쪽이 10ms씩이라 이 모형에서는 딱 맞아요.");
      })),
    step("뒤집힌 답장","답장이 질문보다 먼저 찍혀요",
      "A가 100ms에 질문해요. 20ms 뒤에 B가 답장을 써요. B의 시계가 느릴 때 두 기록을 시각순으로 놓아 보세요.",
      tryIt(S=>{
        const t=120-S.lag,rev=t<100,a=parcel("ask",rev?140:-140,0,"질문","acc"),b=parcel("reply",rev?-140:140,0,"답장");
        return showResult(lineUp(rev?[b,a]:[a,b],rev?[t+"ms","100ms"]:["100ms",t+"ms"]),"답장 기록",t+"ms",
          slider("B가 느린 정도","lag",S.lag,0,50,5,"ms"),rev?"답장이 앞에 와요. 기록대로라면 묻기도 전에 대답한 셈이에요.":t===100?"찍힌 시각이 같아 순서를 가릴 수 없어요.":"질문이 앞에 와요. 아직 시계 차이가 실제 간격보다 작아요.");
      })),
    step("같은 도장","다른 값에 같은 시각이 찍혀요",
      "두 직원이 상품 가격을 고쳐요. 시계가 초까지만 적으면 같은 초 안의 변화가 한 숫자로 뭉쳐요.",
      tryIt(S=>{
        const tags=S.stamp?["8.120초","8.780초"]:["8초","8초"];
        return showResult(lineUp([parcel("v1",-140,0,"천 원"),parcel("v2",140,0,"이천 원","acc")],tags),
          "서로 다른 시각",new Set(tags).size+"개",picks("기록 단위","stamp",["초","밀리초"],S.stamp),
          S.stamp?"두 기록이 갈려요. 그래도 시계 자체가 어긋났다면 실제 순서는 더 살펴야 해요.":"가격은 다른데 도장이 같아요. 어느 가격을 남겨야 할지 도장만으로 못 정해요.");
      })),
    step("차례의 힘","순서가 바뀌면 금액도 바뀌어요",
      "장터 포인트가 100점 있어요. 두 배 행사와 50점 선물을 어떤 순서로 적용하는지 바꿔 보세요.",
      tryIt(S=>{
        const first=S.reverse?150:200,v=S.reverse?first*2:first+50;
        return showResult(trio(parcel("mul",S.reverse?0:-190,0,"×2"),parcel("add",S.reverse?-190:0,0,"+50","acc"),part("safe","final",190,0),
          ["두 배","선물",v+"점"],false),"결과",v+"점",picks("먼저 할 일","reverse",["두 배","선물"],S.reverse),
          (S.reverse?"(100 + 50) × 2":"100 × 2 + 50")+` = ${v}점이에요. 두 지점의 계산 순서가 다르면 잔액도 달라져요.`);
      })),
    step("시계 빼기","시각을 가려도 남는 단서가 있어요",
      "주문을 읽고 쓴 영수증이 있어요. 몇 시였는지 몰라도 주문이 먼저였다는 건 알 수 있어요. 다음에는 이런 관계에 번호를 붙여 봐요.",
      ()=>showResult(trio(part("laptop","buyer",-200,0),server("shop",0,0),part("doc","receipt",200,0),["주문","접수","영수증"]),"단서","주고받은 소식"))
  ]);

  const receive=(local,sent)=>Math.max(local,sent)+1;
  function events(names,edges,colors=[]){
    const B=names.map((t,i)=>parcel("e"+i,(i-(names.length-1)/2)*180,0,t,colors[i]||"acc"));
    return {B,W:edges.map(([i,j])=>link(B[i],B[j],{arrow:1,flow:go2(1.3)}))};
  }
  const lamport=lesson("lamport","시계 없이 순서 정하기","주고받은 흔적만으로 사건에 번호를 붙여 봐요.",
    "램포트 논리 시계 먼저 일어남 인과 관계 동시 벡터 시계",{local:0,sent:4,mine:2,answer:0,tie:0,path:0,choice:0,send:0},
    {next:S=>{S.local++;},reset:S=>{S.local=0;}},[
    step("사건 잇기","화살표를 따라 먼저 한 일을 찾아요",
      "한 줄로 일하는 직원의 수첩을 떠올려요. 같은 수첩의 앞 기록은 뒤 기록보다 먼저예요. 편지 보내기도 그 편지 받기보다 <b>먼저 일어나요</b>.",
      ()=>showResult(events(["작성","발송","수신"],[[0,1],[1,2]],["acc","acc","sun"]),"먼저 한 일","작성"),
      "A가 작성하고 발송한 편지를 B가 받아요. 화살표를 이어 갈 수 있으니 작성도 수신보다 먼저예요."),
    step("내 번호","사건이 생길 때마다 하나씩 올려요",
      "시간 대신 사건에 번호를 붙이는 <b>램포트 시계</b>예요. A는 0에서 시작해요. 글을 쓰거나 보낼 때마다 1을 더하고 그 번호를 기록해요.",
      tryIt(S=>{
        const n=S.local,a=server("A",-245,0),B=seq(Math.min(n,3),i=>parcel("a"+(n-i),175-i*140,0,String(n-i)));
        return showResult({B:[a,...B],L:[above(B[0]||a,n?"최신 "+n:"시작 0")]},
          "A의 번호",n,act("next","사건 기록")+" "+act("reset","처음부터",true),
          n?`방금 ${n-1}에 1을 더했어요. 최근 세 건까지 보여 줘요.`:"첫 사건에 1번을 매겨 보세요.");
      })),
    step("받을 때","두 번호 중 큰 쪽에서 출발해요",
      "A가 보낼 때 붙인 번호와 B가 가진 번호 중 <b>큰 값에 1을 더해요</b>. 그래야 B의 앞 사건과 A의 발송보다 수신 번호가 커져요.",
      tryIt(S=>{
        const n=receive(S.mine,S.sent);
        return showResult(trio(server("A",-210,0),parcel("msg",0,0,String(S.sent)),server("B",210,0),["A 발송","편지 "+S.sent,"B 수신 "+n]),
          "수신 번호",n,pickN("편지 번호","sent",[1,4,7],S.sent,"")+pickN("B의 현재 번호","mine",[2,4,8],S.mine,""),
          `${S.sent}와 ${S.mine} 중 큰 값은 ${n-1}이에요. 여기에 1을 더해 ${n}번을 적어요.`);
      })),
    step("직접 매기기","받고 곧바로 답하면 몇 번일까요?",
      "B의 시계는 3이에요. 5번 편지를 받은 뒤 바로 답장을 보내요. 받기와 보내기는 별개 사건이에요. 답장에 붙일 번호를 골라 보세요.",
      tryIt(S=>{
        const n=receive(3,5),guess=[0,4,6,7][S.answer];
        return showResult(events(["A 5","B "+(guess?n:"?"),"B "+(guess||"?")],[[0,1],[1,2]],["acc","sun",guess&&guess!==n+1?"bad":"sun"]),
          "내 답",guess||"미정",picks("답장 번호","answer",["선택","4","6","7"],S.answer),
          !guess?"먼저 받는 순간의 번호를 구해요.":guess===n+1?"맞아요. 수신은 6번, 다음 사건인 답장 발송은 7번이에요.":guess===n?"6번은 받은 순간이에요. 보낼 때 한 번 더 올려요.":"내 번호만 올리면 편지보다 작아요. 먼저 5와 3을 비교해요.");
      })),
    step("같은 번호","동점이면 이름으로 줄을 세워요",
      "A와 B가 따로 일해서 둘 다 4번을 붙였어요. 목록을 똑같이 보여 주려면 번호가 같을 때 쓸 이름 순서도 함께 정해요.",
      tryIt(S=>{
        const names=S.tie?["B","A"]:["A","B"];
        return showResult(lineUp(names.map((id,i)=>parcel(id,i?135:-135,0,id+" 4",id==="A"?"acc":"sun")),["첫째","둘째"]),
          "목록 순서",names.join(" → "),picks("동점 규칙","tie",["ABC순","역순"],S.tie),
          `${names[0]}가 앞에 보여요. 약속으로 정한 차례라 실제로 어느 쪽이 먼저였는지는 알 수 없어요.`);
      })),
    step("숫자의 한계","2번이 5번의 원인일까요?",
      "먼저 일어난 관계가 있으면 번호가 작아요. 거꾸로 번호만 보고 두 사건이 이어졌다고 해도 될까요? B의 직전 번호는 4예요.",
      tryIt(S=>showResult(events(["A 2","B 5"],S.path?[[0,1]]:[],["acc","sun"]),"B의 번호",S.path?receive(4,2):4+1,
        picks("B가 한 일","path",["혼자 기록","A의 편지 받기"],S.path),
        S.path?"A의 2번을 받아 5번이 됐어요. 화살표가 두 사건을 이어요.":"B가 혼자 1을 더해도 5예요. 두 숫자만으로 연결을 알 수 없어요."))),
    step("동시 사건","서로 닿지 않는 두 점을 찾아요",
      "A의 두 사건은 이어져요. B는 따로 일했어요. 어느 방향으로도 화살표를 따라갈 수 없는 두 사건을 <b>동시 사건</b>이라고 해요.",
      tryIt(S=>{
        const pairs=[[],[0,1],[0,2],[1,2]],p=pairs[S.choice];
        return showResult(events(["A 1","A 2","B 1"],[[0,1]],seq(3,i=>p.includes(i)?"sun":"acc")),"고른 사건",p.length+"개",
          picks("동시인 쌍","choice",["선택","A1·A2","A1·B1","A2·B1"],S.choice),
          !S.choice?"두 사건 사이에 길이 있는지 보세요.":S.choice===1?"A1에서 A2로 갈 수 있어요. 같은 노드에서 차례로 일어났어요.":"맞아요. B와 A 사이에 길이 없어요. 같은 순간이라는 뜻은 아니에요.");
      })),
    step("두 칸 시계","누구의 소식까지 봤는지 적어요",
      "<b>벡터 시계</b>는 A와 B의 횟수를 두 칸에 적어요. A의 첫 사건은 발송이에요. B가 자기 첫 사건 뒤에 편지를 받으면 칸마다 큰 값을 고르고 자기 칸을 1 올려요.",
      tryIt(S=>{
        const sent=[1,0],v=[0,1];
        if(S.send){
          sent.forEach((count,i)=>{v[i]=Math.max(count,v[i]);});
          v[1]++;
        }
        const a=server("A",-140,0),b=server("B",140,0);
        return showResult(lineUp([a,b],["A [1, 0]","B ["+v.join(", ")+"]"],S.send?[wire(a,b)]:[]),"B가 본 A",v[0]+"건",
          picks("B의 상태","send",["받기 전","받은 뒤"],S.send),S.send?"B의 두 칸이 A 이상이고 한 칸은 더 커요. A의 발송이 B의 수신보다 앞서요.":"서로 한 칸씩 더 커요. 어느 쪽도 다른 쪽을 포함하지 않아 동시 사건이에요.");
      }))
  ]);
  return [why,latency,lossy,clocks,lamport];
})();
