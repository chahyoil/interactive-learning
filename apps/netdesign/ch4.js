"use strict";
const [DSCP,BUCKET,SCHED,WRED,BFD,REDUND]=(()=>{
  // 한 단계의 계산 결과를 그림과 풀이, 위쪽 숫자판에서 함께 써요.
  const lesson=(id,title,sub,key,initial,steps,acts={},legend=SIM)=>({
    id,title,sub,key,legend,init:()=>({step:0,...initial}),acts,
    enter:S=>Object.assign(S,initial),
    goals:steps.map(({n},i)=>[n,i]).filter((_,i)=>i%2===0),
    hud:S=>steps[S.step].model(S).hud,steps
  });
  const step=(n,h,b,r,model)=>({n,h,b:'<p>'+b+'</p>',r,k:"직접 해보기",model,
    c:S=>{const v=model(S);return ctl(v.ui)+'<p>'+v.note+'</p>';},scene:S=>model(S).pic});
  const result=(ui,note,pic,label,value)=>({ui,note,pic,hud:[[label,String(value),1]]});
  const pick=(S,k,l,...a)=>picks(l,k,a,S[k]);
  const slide=(S,k,l,a,b,u="",d=1)=>range(l,k,S[k],a,b,d,S[k]+u,a+u,b+u);
  const node=(art,name,o={})=>({art,name,o});
  const hub=(name,st="ok")=>node("hub",name,{st,m:st==="bad"?"bad":st==="off"?"off":"acc"});
  const packet=(name,m="sun",text="")=>node("pack",name,{m,text,w:66,d:50,h:42});
  const timer=(v,n)=>node("clock",v+"ms",{t:v/n*.94});
  const column=(name,v,max,m="acc")=>node("bar",name,{h:5+150*v/max,m,grow:1});
  const wire=(a,b,on=true,o={})=>link(a,b,{flow:on?go2():null,...o});
  function lineUp(items,connected=true){
    const B=items.map(({art,o},i)=>part(art,art+i,(i-(items.length-1)/2)*(items.length===2?300:190),0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i].name)),W:connected?B.slice(1).map((b,i)=>wire(B[i],b,items[i].o.st!=="bad"&&b.st!=="bad")):[]};
  }
  function fork(a,b,left,right,active=[true,true]){
    const u=part("hub","in",-280,0),v=part("server","out",280,0,{st:active.some(Boolean)?"ok":"off"});
    const arms=[a,b].map(({art,o},i)=>part(art,"arm"+i,0,i?140:-140,o));
    return {B:[u,v,...arms],L:[under(u,left),above(v,right),above(arms[0],a.name),under(arms[1],b.name)],
      W:arms.flatMap((p,i)=>[wire(u,p,active[i],{at:-150}),wire(p,v,active[i],{at:150})])};
  }

  const jobs=["통화","영상","파일"], codes=[46,34,0], colors=["sun","violet","acc"];
  const job=S=>pick(S,"j","보낼 일",...jobs);
  const source=j=>node(["phone","laptop","doc"][j],jobs[j],{list:3});
  const marked=(j,v)=>packet("DSCP "+v,colors[j],String(v));
  const dscp=lesson("dscp","중요한 패킷에 표시하기","통화와 파일이 같은 선을 쓰면 누가 먼저 갈까요?","QoS DSCP 등급 분류 표시 EF",{j:0,bits:46,trust:0,share:20,group:0},[
    step("같은 선","한 줄에 세 가지 일이 섞여요","계산대 앞에 큰 장바구니가 있으면 껌 하나 사기도 오래 걸려요. 같은 선에서 앞선 파일 조각이 지나가는 동안 통화 소리도 기다려요.","통화는 늦게 온 소리를 제때 틀기 어려워요. 파일은 시간이 더 걸려도 빠짐없이 받는 게 중요해요.",S=>
      result(job(S),["소리가 뚝뚝 끊길 수 있어요.","미리 받은 영상이 바닥나면 멈춰요.","파일을 다 받는 시간이 늦어져요."][S.j],lineUp([source(S.j),hub("공용 회선","busy"),node("server","도착지")]),"기다리는 일",jobs[S.j])),
    step("분류와 표시","일을 알아보고 번호를 붙여요","우편물에 빠른 우편 딱지를 붙이듯, 입구에서 일을 나눈 뒤 IP 패킷 머리에 <b>DSCP</b> 번호를 적어요.","통화에는 보통 EF(46)를 써요. 등급을 어떻게 배정하고 대우할지는 회사 설정마다 달라요.",S=>
      result(job(S),"이 예에서는 "+jobs[S.j]+" 패킷에 "+codes[S.j]+"을 적어요. 숫자 크기가 곧 순위는 아니에요.",lineUp([source(S.j),hub("분류"),marked(S.j,codes[S.j])]),"표시",codes[S.j])),
    step("여섯 자리","켜진 자리의 값을 더해요","DSCP는 <b>6비트</b>예요. 왼쪽부터 32, 16, 8, 4, 2, 1이에요. 1로 켜진 자리만 골라 더해 보세요.","IP 머리의 이 여섯 자리 옆에는 혼잡을 알리는 ECN 두 자리가 따로 있어요.",S=>{
      const bits=S.bits.toString(2).padStart(6,"0"),sum=[32,16,8,4,2,1].filter(x=>x&S.bits);
      return result(slide(S,"bits","표시 값",0,63),"<b>"+bits+"</b> → "+(sum.join(" + ")||0)+" = "+S.bits,lineUp([node("chip",bits,{text:bits,fs:15}),marked(2,S.bits)]),"십진수",S.bits);
    }),
    step("신뢰 경계","누가 붙인 표시인지 따져요","개인 기기도 급한 표시를 붙일 수 있어요. <b>신뢰 경계</b>는 들어온 표시를 받아들일지 검사하는 자리예요.","관리하는 전화기만 믿거나, 접속한 사람과 앱을 확인한 뒤 표시를 다시 붙이기도 해요.",S=>{
      const v=S.trust?0:46;
      return result(pick(S,"trust","46을 붙인 곳","사내 전화기","방문객 기기"),S.trust?"방문객 표시는 기본값으로 바꿔요.":"관리하는 전화기의 표시를 살려요.",lineUp([marked(0,46),hub("입구 검사"),marked(S.trust?2:0,v)]),"나가는 값",v);
    }),
    step("몫 나누기","붐빌 때 통화 몫을 정해요","80Mbps 회선을 두 줄이 가득 채웠어요. 통화에 정한 비율을 곱하고 나머지를 다른 일에 줘요.","표시를 읽고 줄을 나누는 규칙과, 각 줄을 얼마나 자주 비울지 정하는 규칙이 함께 필요해요.",S=>{
      const a=80*S.share/100;
      return result(slide(S,"share","통화 몫",10,90,"%",5),`80 × ${S.share}/100 = ${a}Mbps예요. 다른 일에는 ${80-a}Mbps가 남아요.`,fork(column("통화 "+a,a,80,"sun"),column("기타 "+(80-a),80-a,80),"80Mbps","합류"),"통화",a+"Mbps");
    }),
    step("다른 회사","번호가 남아도 대우가 달라져요","공항에서 받은 우선 탑승권을 버스에서도 쓸 수 있을까요? 다음 회사가 46을 그대로 넘겨도 그 번호를 읽지 않을 수 있어요.","여러 회사가 한 서비스를 이어 줄 때는 경계에서 어떤 등급으로 넘길지 미리 맞춰요.",S=>
      result(pick(S,"trust","다음 회사의 규칙","46 우대","표시 무시"),S.trust?"번호는 남지만 일반 줄에 함께 서요.":"번호를 읽고 통화 줄로 보내요.",lineUp([marked(0,46),hub("회사 경계"),node("drawers",S.trust?"공용 줄":"통화 줄")]),"처리",S.trust?"일반":"우선")),
    step("등급 짜기","일에 맞는 줄을 찾아요","소리는 급한 줄, 영상은 중간 줄, 파일은 일반 줄에 두기로 했어요. 일을 바꾸고 어울리는 줄을 찾아보세요.","급한 줄에 파일까지 넣으면 소리가 다시 밀려요. 분류 뒤에는 각 줄에 얼마나 몰리는지도 확인해요.",S=>
      result(job(S)+pick(S,"group","보낼 줄","급함","중간","일반"),S.j===S.group?"규칙과 맞아요. 이 줄의 표시를 붙여요.":jobs[S.j]+"에 맞는 줄을 다시 찾아보세요.",lineUp([source(S.j),marked(S.group,codes[S.group]),node("drawers",["급함","중간","일반"][S.group])]),"규칙",S.j===S.group?"일치":"다시 보기"))
  ],{},EX);

  const tank=(n,max)=>node("bucket",n+" / "+max+"개",{n,max,h:65+max*7});
  const burst=S=>slide(S,"batch","한꺼번에 온 양",2,12,"KB");
  const bucket=lesson("token-bucket","토큰 통으로 속도 재기","잠깐 몰리는 양과 오래 보낼 속도를 따로 정해요.","토큰 버킷 버스트 폴리싱 셰이핑",{stock:0,time:0,used:0,cap:5,batch:8,mode:1,rate:2},[
    step("통 채우기","쉬는 동안 표가 쌓여요","매초 표 두 장을 주는 매표소예요. <b>토큰 버킷</b>은 이 표를 여섯 장까지 모아요. 여기서는 한 장으로 1KB를 보내요.","실제 장비에서는 아주 짧은 시간도 따져요. 여기서는 변화가 보이도록 1초씩 끊어요.",S=>
      result(act("tick","1초 채우기")+act("clear","처음부터",1),S.stock===6?"통이 꽉 차서 더 모이지 않아요.":`${S.time}초 동안 ${S.stock}장을 모았어요.`,lineUp([node("clock",S.time+"초",{t:S.time/4}),tank(S.stock,6)],S.stock<6),"남은 표",S.stock+"장")),
    step("한 걸음씩","패킷 하나가 표 두 장을 써요","2KB 패킷을 보내려면 표 두 장이 필요해요. 먼저 채우고 보내 보세요. 표가 모자라면 이번에는 내보내지 않아요.","패킷 크기만큼 한 번에 빼는 방식이에요. 통이 패킷 하나보다 작으면 가득 차도 통과하지 못해요.",S=>{
      const pic=lineUp([node("laptop","출발"),tank(S.stock,6),node("server","도착")],false);
      pic.W=[wire(pic.B[0],pic.B[1],false),wire(pic.B[1],pic.B[2],S.used===1)];
      pic.B.push(part("pack","cargo",S.used===1?128:-145,0,{z:110,m:S.used<0?"bad":"sun",text:"2K"}));
      return result(act("tick","1초 채우기")+act("send","2KB 보내기")+act("clear","초기화",1),S.used<0?"두 장이 안 돼요. 먼저 채워요.":S.used?"표 두 장을 빼고 2KB를 보냈어요.":"표를 여섯 장까지 모을 수 있어요.",pic,"남은 표",S.stock+"장");
    }),
    step("순간 몰림","통이 크면 한 번에 더 나가요","오래 쉬어 통이 가득 찼어요. 1KB 패킷 열 개가 동시에 왔을 때 바로 허용할 양을 정해 보세요.","통을 크게 해도 표가 새로 생기는 속도는 그대로예요. 허용한 패킷도 실제 선의 속도에 맞춰 나가요.",S=>{
      const n=Math.min(10,S.cap);
      return result(slide(S,"cap","통 크기",1,12,"장"),`열 장과 통 크기 중 작은 값만큼 써요. ${S.cap-n}장이 남아요.`,lineUp([tank(S.cap,S.cap),packet(n+"KB 통과"),tank(S.cap-n,S.cap)]),"즉시 허용",n+"KB");
    }),
    step("폴리싱","한도 밖의 패킷을 걸러요","입장권이 네 장뿐이에요. <b>폴리싱</b>으로 속도를 검사하고, 한도를 넘긴 1KB 패킷은 여기서 버려요.","약속한 양을 넘었다고 표시만 바꿔서 보내고, 나중에 붐빌 때 먼저 버리기도 해요.",S=>{
      const lost=Math.max(0,S.batch-4);
      return result(burst(S),`${S.batch}개 중 ${S.batch-lost}개를 보내고 ${lost}개를 버려요.`,lineUp([packet(S.batch+"KB"),tank(4,4),column("버림 "+lost,lost,8,"bad")],false),"손실",lost+"KB");
    }),
    step("셰이핑","버릴까요, 기다리게 할까요?","표 네 장에 1KB 패킷 여덟 개가 왔어요. <b>셰이핑</b>은 모자란 네 개를 대기 줄에 넣어요. 매초 두 장을 더 줘요.","기다릴 자리가 넉넉하다고 봐요. 대기 줄까지 가득 차면 셰이핑을 해도 버릴 수 있어요.",S=>{
      const q=S.mode?4-2*S.time:0,n=S.mode?8-q:4;
      return result(pick(S,"mode","방식","폴리싱","셰이핑")+slide(S,"time","지난 시간",0,2,"초"),`보냄 ${n}개, 대기 ${q}개, 버림 ${8-n-q}개예요.`,lineUp([node("drawers","대기 "+q),tank(S.mode?0:S.time*2,4),column("보냄 "+n,n,8)],false),"버림",8-n-q+"개");
    }),
    step("속도와 양","처음 모은 표까지 더해요","시작할 때 여섯 장이 있어요. 쌓인 표와 새 표를 바로 쓰면 4초 동안 최대 몇 KB까지 허용할까요?","회선은 충분히 빠르다고 봐요. 오랫동안 계속 보내면 처음 모은 여섯 장의 영향은 작아져요.",S=>
      result(slide(S,"rate","초당 충전",1,6,"장"),`6 + ${S.rate} × 4 = ${6+4*S.rate}KB예요. 4초 평균은 ${1.5+S.rate}KB/s예요.`,lineUp([tank(6,6),column("새 표 "+4*S.rate,4*S.rate,24,"sun"),packet(6+4*S.rate+"KB")],false),"장기 한도",S.rate+"KB/s")),
    step("대기 시간","마지막 패킷은 언제 나갈까요?","통은 비었고 매초 두 장이 들어와요. 1KB씩 줄 선 패킷이 표를 받는 데 걸리는 시간을 구해요.","표를 기다리는 시간만 계산해요. 선으로 밀어내는 시간과 상대까지 가는 시간은 따로 더해요.",S=>{
      const t=Math.ceil(S.batch/2);
      return result(burst(S),`${S.batch} ÷ 2를 올림하면 ${t}초예요. 표가 1초마다 한꺼번에 와요.`,lineUp([node("drawers",S.batch+"개"),node("clock",t+"초",{t:t/7})]),"마지막 허용",t+"초");
    }),
    step("한도 정하기","짧은 몰림과 긴 전송을 맞춰요","처음에 8KB를 한꺼번에 허용하고 장기 한도는 정확히 3KB/s로 맞춰요. 통은 처음에 가득 차 있어요.","순간 몰림을 크게 허용하면 다음 장비에 줄이 생길 수 있어요. 뒤쪽 줄이 얼마나 길어지는지도 살펴요.",S=>
      result(slide(S,"cap","통 크기",1,12,"장")+slide(S,"rate","초당 충전",1,6,"장"),S.cap<8?"처음 쓸 표가 모자라요.":S.rate!==3?"매초 생기는 표 수를 조절해요.":"두 조건을 만족해요.",lineUp([column("초당 "+S.rate,S.rate,6),tank(S.cap,S.cap),packet(Math.min(8,S.cap)+"KB")]),"첫 허용",Math.min(8,S.cap)+"KB"))
  ],{tick:S=>{S.stock=Math.min(6,S.stock+2);S.time++;S.used=0;},send:S=>{S.used=S.stock>=2?1:-1;if(S.used===1)S.stock-=2;},clear:S=>{S.stock=S.time=S.used=0;}});
  const split=(a,b)=>fork(column("A "+a,a,a+b,"sun"),column("B "+b,b,a+b),"분류","출구",[a>0,b>0]);
  const weight=S=>slide(S,"w","A 가중치",1,5);
  const sched=lesson("scheduler","줄 세우기","한 출구를 여러 줄이 공평하게 쓰려면 어떻게 할까요?","큐 스케줄링 우선순위 라운드 로빈 WFQ 지연",{j:0,load:7,turn:3,w:3,v:1,size:1500,q:5},[
    step("줄 나누기","한 출구 앞에 줄을 나눠요","은행에서 업무별로 줄을 서듯 패킷이 기다리는 줄을 <b>큐</b>라고 해요. 출구에서는 다음에 어느 줄을 비울지 골라요.","줄을 나눈 뒤에는 줄마다 얼마나 기다렸는지 살펴요. 입구 표시만으로는 대기 시간을 알 수 없어요.",S=>
      result(pick(S,"j","새로 온 패킷","소리","파일"),"해당 줄 맨 뒤에 한 개를 넣어요. 먼저 온 패킷이 앞에 있어요.",fork(node("drawers","소리 "+(3-S.j)),node("drawers","파일 "+(3+S.j)),"입구","한 출구",[!S.j,!!S.j]),"선택한 큐",S.j?"파일":"소리")),
    step("급한 줄","계속 먼저 가면 누가 남을까요?","한 번에 같은 크기 열 개를 보내요. <b>우선 큐</b> A부터 꺼내고 빈자리에 B를 넣어요. B에는 열 개가 기다려요.","이런 상태가 계속되면 B가 한참 못 나갈 수 있어요. 급한 줄에 들어오는 양도 제한하는 이유예요.",S=>{
      const a=Math.min(10,S.load);
      return result(slide(S,"load","A에 온 수",0,14,"개"),`B 차례는 10 − ${a} = ${10-a}번이에요. ${a===10?"B가 한 개도 못 나가요.":"남은 자리에 B가 들어가요."}`,split(a,10-a),"B가 보낸 수",10-a+"개");
    }),
    step("번갈아","한 줄에서 하나씩 꺼내요","A부터 한 개씩 번갈아 보내는 <b>라운드 로빈</b>이에요. A는 1KB, B는 3KB씩 보내요. 같은 횟수면 양도 같을까요?","빈 줄은 건너뛰어요. 패킷 크기가 다르면 횟수만 맞춰서는 같은 전송량을 보장하기 어려워요.",S=>{
      const a=Math.ceil(S.turn/2),b=Math.floor(S.turn/2);
      return result(slide(S,"turn","보낸 순서",1,8,"번째"),`A는 ${a}회 × 1KB, B는 ${b}회 × 3KB예요.`,split(a,b*3),"이번 차례",S.turn%2?"A":"B");
    }),
    step("무게 비율","무게를 더하고 내 몫을 나눠요","<b>가중 공정 큐</b>는 줄마다 정한 무게에 맞춰 전송량을 나눠요. 120Mbps를 두 줄이 계속 쓰고 B의 무게는 1이에요.","긴 시간에 걸친 이상적인 몫이에요. 패킷 하나를 보내는 짧은 순간에는 비율이 다를 수 있어요.",S=>{
      const a=120*S.w/(S.w+1);
      return result(weight(S),`A는 120 × ${S.w}/${S.w+1} = ${a}Mbps, B는 ${120-a}Mbps예요.`,split(a,120-a),"A 대 B",S.w+" 대 1");
    }),
    step("보장 속도","두 줄의 최소 속도를 지켜요","120Mbps가 꽉 찼을 때 A는 80Mbps 이상, B는 30Mbps 이상 필요해요. 두 무게를 바꿔 맞춰 보세요.","한 줄이 한산하면 다른 줄이 남은 몫을 빌려 쓸 수도 있어요. 두 줄이 다 바쁠 때를 기준으로 잡아요.",S=>{
      const a=120*S.w/(S.w+S.v),b=120-a;
      return result(weight(S)+slide(S,"v","B 가중치",1,5),`A ${num1(a)}Mbps, B ${num1(b)}Mbps예요. ${a<80?"A 몫이 작아요.":b<30?"B 몫이 작아요.":"둘 다 충분해요."}`,split(+a.toFixed(1),+b.toFixed(1)),"두 조건",a>=80&&b>=30?"충족":"조정 필요");
    }),
    step("소리 지연","이미 나가는 패킷이 있어요","급한 소리도 이미 보내기 시작한 파일 조각을 중간에 끊지 못한다고 해요. 8Mbps 선에서 한 조각이 차지하는 시간을 재요.","앞 조각을 막 보내기 시작했을 때의 기다림이에요. 절반쯤 나갔다면 남은 시간만 기다려요.",S=>{
      const t=S.size*8/8000;
      return result(slide(S,"size","앞 조각",100,1500,"B",100),`${S.size}바이트 × 8 ÷ 8,000비트/ms = ${t}ms예요.`,lineUp([packet("소리"),node("pack",S.size+"B",{w:35+S.size/20,m:"acc"}),timer(t,2)]),"최대 기다림",t+"ms");
    }),
    step("줄 깊이","앞에 몇 개가 쌓였나요?","앞에 있는 1KB 패킷 하나마다 8Mbps 선을 1ms씩 써요. 새 패킷이 출발하기까지 얼마나 걸릴까요?","다른 줄이 끼어들면 더 오래 걸려요. 여러 줄이 한 선을 쓰면 이 줄이 실제로 받는 속도로 계산해요.",S=>
      result(slide(S,"q","앞에 선 수",0,20,"개"),`${S.q} × 1ms = ${S.q}ms 뒤에 출발해요.`,lineUp([packet("새 패킷"),column(S.q+"KB",S.q,20),timer(S.q,21)]),"대기",S.q+"ms")),
    step("보내는 쪽","출구보다 더 많이 오면 쌓여요","net 앱의 혼잡 제어는 보내는 쪽이 속도를 맞추는 방법이에요. 여기서는 매초 열 개씩 비우는 빈 큐에 3초 동안 넣어 봐요.","줄을 나누는 방법만 바꿔서는 출구 속도가 늘지 않아요. 오래 쌓이면 보내는 양이나 회선 용량을 조정해요.",S=>{
      const q=Math.max(0,S.load-10)*3;
      return result(slide(S,"load","초당 도착",6,16,"개"),`매초 ${q/3}개씩 늘어 3초 뒤 ${q}개가 남아요.`,lineUp([node("laptop","초당 "+S.load),column(q+"개",q,18,q?"sun":"acc"),hub("초당 최대 10",q?"busy":"ok")]),"남은 수",q+"개");
    })
  ]);

  // 최대 문턱부터 전부 버리는 모형. 중간 구간에서만 직선으로 올려요.
  const prob=(q,a=10,b=30)=>q>=b?100:Math.max(0,(q-a)/(b-a)*20);
  const qView=(q,p)=>lineUp([node("drawers","평균 "+q+"개"),column(num1(p)+"%",p,100,"bad"),hub("출구",p?"busy":"ok")],false);
  const wred=lesson("wred","넘치기 전에 미리 버리기","줄이 길어지는 신호를 조금 일찍 보내요.","WRED RED 꼬리 버리기 평균 문턱 확률 버퍼",{n:8,q:20,lo:10,hi:30,j:0,t:3,cap:40},[
    step("끝에서 버리기","마지막 빈자리까지 다 차면요?","주차장이 꽉 차면 뒤에 줄 선 차가 줄줄이 돌아가요. 빈칸이 세 개인 큐에 패킷이 한꺼번에 와요. 넘친 것부터 버리는 <b>꼬리 버리기</b>예요.","여러 연결에서 한꺼번에 손실이 나면 함께 속도를 줄였다가 다시 함께 몰릴 수 있어요.",S=>{
      const lost=Math.max(0,S.n-3);
      return result(slide(S,"n","새 패킷",1,10,"개"),`빈칸에 ${S.n-lost}개를 넣고 ${lost}개를 버려요.`,lineUp([packet(S.n+"개"),node("drawers","빈칸 3개"),column("손실 "+lost,lost,7,"bad")],false),"연속 손실",lost+"개");
    }),
    step("확률 읽기","평균 길이로 버릴 확률을 찾아요","<b>WRED</b>는 등급과 평균 줄 길이를 보고 미리 버릴 확률을 정해요. 표의 위아래를 짝지어 읽어 보세요.","보통 낮은 문턱부터 확률을 키워요. 문턱은 회사 설정마다 달라요. 이 예는 30개부터 전부 버려요.",S=>{
      const a=[10,15,20,25,30],p=prob(S.q);
      return result(pickN("평균 길이","q",a,S.q,"개")+table(["개수",...a],[["확률",...a.map(q=>q===S.q?"<b>"+prob(q)+"%</b>":prob(q)+"%")]]),`${S.q}개일 때 다음 패킷을 버릴 확률은 ${p}%예요.`,qView(S.q,p),"버릴 확률",p+"%");
    }),
    step("두 문턱","확률이 오르는 구간을 바꿔요","평균은 20개예요. 낮은 문턱에서 0%로 시작해 높은 문턱 직전까지 20%를 향해 고르게 올라요.","보통 두 문턱 사이에서 조금씩 늘려요. 회사 설정마다 달라요. 여기서는 높은 문턱에 닿으면 100%로 뛰어요.",S=>{
      const p=prob(20,S.lo,S.hi);
      return result(slide(S,"lo","낮은 문턱",0,20,"개")+slide(S,"hi","높은 문턱",21,40,"개"),`20% × (20 − ${S.lo}) ÷ ${S.hi-S.lo} = ${num1(p)}%예요.`,lineUp([column("낮음 "+S.lo,S.lo,40),column("평균 20",20,40,"sun"),column("높음 "+S.hi,S.hi,40,"bad")],false),"확률",num1(p)+"%");
    }),
    step("평균 길이","잠깐 몰린 양을 조금만 반영해요","지난 평균 12개에 무게 ¾을 주고 지금 길이에 ¼을 줘요. 줄이 갑자기 길어져도 평균은 천천히 따라가요.","이렇게 새 값을 조금씩 섞는 방법을 지수 가중 이동 평균이라고 해요. 새 값의 몫이 작으면 변화에 늦게 반응해요.",S=>{
      const q=9+S.q/4;
      return result(slide(S,"q","지금 길이",0,48,"개",4),`12 × ¾ + ${S.q} × ¼ = ${q}개예요.`,lineUp([column("지난 12",12,48),column("지금 "+S.q,S.q,48,"sun"),column("새 평균 "+q,q,48)],false),"새 평균",q+"개");
    }),
    step("등급별 문턱","같은 길이에서 덜 버리려면요?","평균은 20개로 같아요. 일반 등급은 10개부터, 보호할 등급은 18개부터 확률을 올려요. 높은 문턱은 각각 30개와 38개예요.","낮은 문턱을 뒤로 옮기면 미리 버리는 일이 줄어요. 보통 등급별 문턱은 회사 설정마다 달라요.",S=>{
      const a=S.j?18:10,p=prob(20,a,a+20);
      return result(pick(S,"j","등급","일반","보호"),`낮은 문턱보다 ${20-a}개 많아 버릴 확률은 ${p}%예요.`,qView(20,p),"낮은 문턱",a+"개");
    }),
    step("속도 줄이기","손실 뒤 다음 전송을 바꿔요","매번 여덟 개씩 비워요. 보낸 쪽은 손실을 알면 다음 양을 절반으로 줄이고, 손실이 없으면 하나 늘려요.","반응을 보기 위한 모형이에요. 실제 TCP는 손실을 알아차리기까지 시간이 걸리고, 반응하지 않는 앱도 있어요.",S=>{
      const rand=rng(23);let q=18,avg=18,n=12,lost,sent;
      for(let i=0;i<S.t;i++){
        sent=n;lost=0;
        for(let j=0;j<n;j++){avg=.75*avg+.25*q;if(rand()*100<prob(avg))lost++;else q++;}
        q=Math.max(0,q-8);n=lost?Math.max(1,Math.floor(n/2)):n+1;
      }
      return result(slide(S,"t","전송 차례",1,12,"회"),`손실은 ${sent}개 중 ${lost}개예요. 다음엔 ${n}개를 보내요. 지금 줄에는 ${q}개가 남아요.`,lineUp([node("laptop",sent+"개 전송"),column("남음 "+q,q,40),hub("손실 "+lost,lost?"busy":"ok")]),"다음 전송",n+"개");
    }),
    step("큰 버퍼","저장 공간이 지연으로 바뀌어요","패킷을 담는 공간인 <b>버퍼</b>를 가득 채웠어요. 1KB짜리 패킷을 4Mbps로 비우는 시간을 계산해요.","크게 잡으면 잠깐 몰린 양을 담기 좋아요. 오래 차 있으면 손실이 적어도 통화가 한 박자씩 늦어져요.",S=>
      result(slide(S,"cap","버퍼 용량",10,200,"KB",10),`${S.cap} × 8,000비트 ÷ 4,000비트/ms = ${2*S.cap}ms예요.`,lineUp([column(S.cap+"KB",S.cap,200),timer(2*S.cap,410)]),"비울 시간",2*S.cap+"ms"))
  ]);
  const interval=S=>slide(S,"gap","신호 간격",10,100,"ms",10);
  const paths=(cut,switched)=>fork(hub(cut?"주 경로 고장":"주 경로",cut?"bad":"ok"),hub(switched?"우회 중":"예비 경로",switched?"ok":"off"),"출발","도착",[!cut,switched]);
  const bfd=lesson("bfd","빠르게 고장 알아채기","인사가 끊긴 뒤 얼마나 기다릴까요?","BFD 양방향 전달 감지 타이머 오판 억제",{gap:50,k:3,broken:0,count:100,hold:0},[
    step("긴 기다림","옆 장비가 조용해졌어요","출석을 가끔 부르면 누가 자리를 비웠는지 늦게 알아요. 길 정보를 나누는 장비도 마지막 인사 뒤 정해 둔 시간만큼 기다려요.","인사를 드물게 하면 평소 부담이 작아요. 선은 살아 있지만 그 너머가 멈췄을 때는 신호로 확인해야 해요.",S=>
      result(pick(S,"broken","마지막 인사 뒤","5초 경과","40초 경과"),S.broken?"40초 제한이 끝나 이웃이 끊겼다고 봐요.":"40초 제한까지 35초 더 기다려요.",lineUp([hub("내 장비"),node("clock",S.broken?"40초":"5초",{t:S.broken ? .99 : .125}),hub("이웃","bad")],false),"판단",S.broken?"끊김":"기다림")),
    step("짧은 인사","양쪽에서 작은 신호를 보내요","<b>BFD</b>는 두 장비 사이로 신호가 통하는지 자주 확인해요. 양쪽이 같은 간격으로 신호를 보낸다고 해요.","한쪽이 빨리 보내고 싶어도 상대가 받을 수 있는 간격을 고려해요. 양방향의 간격이 다를 수도 있어요.",S=>{
      const a=part("hub","a",-160,0),b=part("hub","b",160,0);
      return result(interval(S),`한쪽에서 초당 평균 ${num1(1000/S.gap)}번 보내요.`,{B:[a,b],L:[under(a,"왼쪽"),above(b,"오른쪽")],W:[wire(a,b,true,{off:20,flow:go2(S.gap/50)}),wire(a,b,true,{off:-20,back:1,flow:go2(S.gap/50)})]},"간격",S.gap+"ms");
    }),
    step("감지 시간","간격에 허용 횟수를 곱해요","마지막 신호를 받은 순간부터 재요. 상대와 맞춘 수신 간격에 상대가 알려 준 감지 배수를 곱하면 기다릴 시간이 나와요.","비동기 방식의 예예요. 실제로 고장이 난 순간과 마지막 수신 시각은 다를 수 있어요.",S=>{
      const t=S.gap*S.k;
      return result(interval(S)+slide(S,"k","감지 배수",2,6,"배"),`${S.gap}ms × ${S.k} = ${t}ms 동안 신호가 없으면 끊김으로 봐요.`,lineUp([hub("수신"),timer(t,610),hub("무응답","bad")],false),"감지 시간",t+"ms");
    }),
    step("잘못된 경보","잠깐 밀린 신호를 기다려요","장비는 정상인데 신호가 125ms 동안 안 와요. 배수는 3이에요. 간격을 줄이면 언제 고장으로 잘못 볼까요?","혼잡하거나 장비가 바쁘면 신호가 늦을 수 있어요. 가장 바쁜 시간에 생기는 지연도 재 보세요.",S=>{
      const alarm=3*S.gap<125;
      return result(interval(S),`제한은 ${S.gap*3}ms예요. ${alarm?"신호보다 경보가 먼저 와요.":"제한 안에 신호가 와요."}`,lineUp([hub("정상"),timer(S.gap*3,310),hub(alarm?"오판":"유지",alarm?"bad":"ok")]),"판정",alarm?"오판":"유지");
    }),
    step("우회하기","끊김을 알면 예비 길로 보내요","주 경로를 끊어 보세요. BFD가 고장을 알리면 길을 고르는 장비가 미리 준비한 예비 경로로 바꿔요.","감지와 전환은 별개예요. 새 경로를 미리 준비하지 않았다면 길을 다시 계산하는 시간도 필요해요.",S=>
      result(pick(S,"broken","주 경로","연결","끊기"),S.broken?"감지 150ms와 전환 20ms를 더해 170ms 뒤에 우회해요.":"주 경로로 보내면서 예비 길을 준비해요.",paths(S.broken,S.broken),"전환까지",S.broken?150+20+"ms":"정상")),
    step("신호 부담","이웃이 늘면 인사도 늘어요","한 장비가 이웃마다 신호를 따로 보내요. 간격이 50ms라면 이웃 한 곳에 초당 평균 스무 번 보내요.","받은 신호를 처리하는 일도 있어요. 장비가 감당하는 연결 수와 가장 짧은 간격을 함께 확인해요.",S=>
      result(slide(S,"count","이웃 수",50,500,"곳",50),`${S.count} × (1,000 ÷ 50) = 초당 ${num(S.count*20)}번 보내요.`,lineUp([hub("송신","ok"),column(num(S.count*20)+"회",S.count*20,10000),node("tower",S.count+"곳")]),"초당 송신",num(S.count*20)+"회")),
    step("복귀 늦추기","잠깐 살아나도 조금 기다려요","예비 길로 옮긴 뒤 주 경로가 2초만 살아났다가 다시 끊겨요. 주 경로로 돌아가기 전 기다리는 시간을 바꿔요.","이렇게 불필요한 전환을 줄이는 걸 억제라고 해요. 너무 오래 기다리면 정상으로 돌아온 좋은 길도 늦게 써요.",S=>
      result(pick(S,"hold","복귀 전 기다림","즉시","5초"),S.hold?"2초는 5초보다 짧아 예비 길에 머물러요.":"주 경로로 갔다가 다시 예비 길로 와요.",fork(hub("다시 고장","bad"),hub(S.hold?"계속 유지":"다시 우회"),"출발","도착",[false,true]),"추가 전환",S.hold?"0번":"2번"))
  ]);

  const availability=S=>{
    const down=(100-S.a)*(100-S.b)/100;
    return result(slide(S,"a","A 가동률",90,99,"%")+slide(S,"b","B 가동률",90,99,"%"),
      `둘 다 멈출 확률은 ${100-S.a}% × ${100-S.b}% = ${down}%예요. 100%에서 빼면 ${(100-down).toFixed(2)}%예요.`,
      fork(column("A "+S.a+"%",S.a,100),column("B "+S.b+"%",S.b,100),"두 길","한 곳"),"가동률",(100-down).toFixed(2)+"%");
  };
  const redundancy=lesson("redundancy","이중화와 단일 고장점","두 길이 한꺼번에 멈추는 곳을 찾아요.","이중화 가동률 단일 고장점 공통 원인 전원 용량",{j:0,a:99,b:98,mode:0,load:140,mask:0,policy:0,route:0},[
    step("한 곳의 고장","두 길이 함께 지나는 곳을 찾아요","다리가 두 개여도 입구가 하나면 입구가 막힐 때 둘 다 못 써요. 혼자 고장 나도 전체가 멈추는 곳이 <b>단일 고장점</b>이에요.","그림에서는 입구와 두 길만 시험해요. 실제로는 맨 끝의 서버와 연결선도 따라가며 확인해요.",S=>{
      const a=S.j!==0&&S.j!==2,b=S.j!==1&&S.j!==2,pic=fork(hub("A",S.j===0?"bad":"ok"),hub("B",S.j===1?"bad":"ok"),"입구","목적지",[a,b]);
      if(S.j===2)Object.assign(pic.B[0],{m:"bad",st:"bad"});
      return result(pick(S,"j","한 곳을 멈춰 봐요","길 A","길 B","입구"),a||b?"다른 길이 남아 있어요.":"입구 하나가 멈추자 두 길이 다 막혔어요.",pic,"쓸 수 있는 길",Number(a)+Number(b)+"개");
    }),
    step("가동률 곱셈","둘 다 쉴 때만 멈춰요","<b>가동률</b>은 서비스를 쓸 수 있는 시간의 비율이에요. 두 길이 서로 독립이고 한 길로도 충분하면 멈출 확률끼리 곱해요.","전환 시간과 나머지 장비의 고장은 빼고 계산해요. 두 길을 꼭 함께 써야 한다면 가동률끼리 곱해요.",availability),
    step("같은 원인","같은 전원에 꽂으면 달라져요","각 장비는 전원이 있을 때 독립적으로 1%씩 멈춰요. 전원도 1% 멈춘다면 공유할 때와 따로 둘 때를 비교해요.","따로 둔 전원은 서로 독립이라고 봐요. 같은 건물의 정전이나 냉방 고장처럼 숨은 연결도 찾아야 해요.",S=>{
      const d=S.mode?(1-.99*.99)**2:.01+.99*.01**2;
      return result(pick(S,"mode","전원","하나 공유","독립된 두 개"),S.mode?"한 길이 멈출 확률 1.99%를 두 번 곱해요.":"정전 1%에 전원이 살아도 둘 다 고장 날 확률을 더해요.",fork(node("breaker","전원 1"),node("breaker",S.mode?"전원 2":"같은 전원 1"),"공급","장비"),"동시 중단",(d*100).toFixed(4)+"%");
    }),
    step("평소 역할","대기할까요, 같이 일할까요?","80Mbps를 두 장비로 보내요. <b>주·대기</b>는 한쪽을 쉬게 해요. 둘 다 일하면 평소부터 짐을 나눠요.","대기 장비도 준비가 됐는지 확인해야 해요. 두 장비가 함께 일해도 흐름 크기에 따라 몫은 달라질 수 있어요.",S=>
      result(pick(S,"mode","운영 방식","주·대기","둘 다 일하기"),S.mode?"반씩 나누면 각각 40Mbps를 맡아요.":"A가 80Mbps를 맡고 B는 기다려요.",split(S.mode?40:80,S.mode?40:0),"B의 평소 몫",S.mode?"40Mbps":"0Mbps")),
    step("남은 용량","한쪽이 빠져도 다 받을까요?","각각 100Mbps인 두 길 중 A가 끊겼어요. 평소 두 길이 나눠 보내던 양을 B 하나로 감당해 보세요.","평소 합계만 보면 고장 때의 부족분을 놓치기 쉬워요. 가장 바쁜 시간에 한 길을 빼고 계산해 보세요.",S=>{
      const gap=100-S.load;
      return result(slide(S,"load","전체 수요",40,200,"Mbps",10),`100 − ${S.load} = ${gap}Mbps예요. ${gap<0?"줄이 계속 늘어요.":gap?"여유가 있어요.":"딱 맞아요."}`,fork(hub("A 중단","bad"),hub("B "+Math.min(100,S.load),gap<=0?"busy":"ok"),S.load+"Mbps","도착",[false,true]),"부족분",Math.max(0,-gap)+"Mbps");
    }),
    step("층별 점검","두 길이 공유하는 곳을 없애요","두 길이 함께 쓰는 곳을 하나씩 눌러 분리해 보세요.","건물이 달라도 선이 같은 관을 지날 수 있어요. 선로 도면도 살펴요.",S=>{
      const names=["장비","선로","전원","건물"],left=names.filter((_,i)=>!(S.mask&1<<i));
      return result(names.map((t,i)=>act("layer"+i,t+(S.mask&1<<i?" ✓":""),!(S.mask&1<<i))).join(""),left.length?"아직 "+left.length+"곳을 함께 써요.":"네 항목을 분리했어요. 실제 전환도 시험해요.",lineUp(names.map((t,i)=>node(["hub","edge","breaker","tower"][i],t+(S.mask&1<<i?" 분리":" 공유"),{open:S.mask&1<<i?2:1,st:S.mask&1<<i?"ok":"bad"})),false),"공유",left.length+"곳");
    }),
    step("설계 완성","고장 중에도 통화를 지켜요","지도에서 비용이 같은 두 길을 찾고 BGP 정책도 맞췄어요. 리프 위 한 길이 끊겨도 80Mbps를 보내고 통화 줄을 따로 두세요.","같은 비용의 길로 흐름을 나누고, 고장 감지 뒤 남는 용량을 확인해요. 마지막으로 통화의 실제 지연도 재 보세요.",S=>{
      const cap=[0,50,100][S.route];
      return result(pick(S,"route","독립된 위쪽 회선","100 하나","50 두 개","100 두 개")+pick(S,"policy","통화 표시 처리","무시","전용 큐"),cap<80?"하나를 빼면 용량이 부족해요.":S.policy?"남은 길에 20Mbps 여유가 있고 통화 줄도 있어요.":"용량은 충분해요. 통화 줄도 나눠요.",fork(hub("첫 길 고장","bad"),hub(cap?cap+"Mbps":"없음",cap?"ok":"off"),"리프",S.policy?"분리 큐":"공용 큐",[false,!!cap]),"남은 용량",cap+"Mbps");
    })
  ],Object.fromEntries(seq(4,i=>["layer"+i,S=>{S.mask^=1<<i;}])));
  return [dscp,bucket,sched,wred,bfd,redundancy];
})();
