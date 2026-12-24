"use strict";

// 바깥 화살표는 다음에 쓸 칸, 안쪽 화살표는 다음에 읽을 칸이다.
SIZE.fastpath2Ring=[220,100,240];
ART.fastpath2Ring=(w,d,h,o)=>{
  const [cx,cy]=P(w/2,d/2,h/2), n=o.count, radius=85;
  const circle=(r,color)=>'<circle class="n" r="'+r+'" fill="'+color+'"/>';
  const label=(v,y,size,color)=>'<text y="'+y+'" text-anchor="middle" style="font:bold '+size+'px sans-serif;fill:'+color+';stroke:none">'+v+'</text>';
  const turn=(i,s)=>'<g transform="rotate('+360*i/n+')">'+s+'</g>';
  let svg=circle(106,"#24304a")+circle(65,"#f2f6fc");
  for(let i=0;i<n;i++){
    const filled=(i-o.tail+n)%n<o.used;
    svg+=turn(i,'<g transform="translate(0 -'+radius+')">'+circle(15,filled?"#ffca57":"#cedaea")+turn(-i,label(i,0,15,"#152341"))+'</g>');
  }
  svg+=turn((o.tail+o.used)%n,'<path d="M-10 -119H10L0 -101Z" style="fill:#ed5537;stroke:white;stroke-width:1.5"/>');
  svg+=turn(o.tail,'<path d="M-9 -49H9L0 -69Z" style="fill:#1860ce;stroke:white;stroke-width:1"/>');
  return '<g transform="translate('+cx+' '+cy+')">'+svg+label(o.used+" / "+n,-10,17,"#24304a")+label("머리 "+(o.tail+o.used)%n,10,14,"#bc361e")+label("꼬리 "+o.tail,29,14,"#1856bf")+'</g>';
};

const [NICDMA,RINGDESC,IRQSTORM,COALESCE,NAPIPOLL,KSTACK]=(()=>{
  const slider=(s,k,name,min,max,u="",by=1)=>range(name,k,s[k],min,max,by,s[k]+u,min+u,max+u);
  const choose=(s,k,name,...opts)=>picks(name,k,opts,s[k]);
  const item=(art,id,name,opt={})=>({art,id,name,opt});
  const nic=(name="NIC",st="ok")=>item("hub","nic",name,{st,icon:"link"});
  const cpu=(name="CPU",m="sun")=>item("chip","cpu",name,{text:"CPU",m});
  const mem=(open=-1,name="메모리")=>item("drawers","ram",name,{open,c:2,r:2,m:"teal",w:106,h:96});
  const packet=(name="패킷",m="card")=>item("pack","pkt",name,{w:68,d:54,h:48,m});
  const bell=(name="알림",m="sun")=>item("chip","bell",name,{icon:"bell",m});
  const timer=(t,name="시간")=>item("clock","timer",name,{t});
  const ring=(used,tail=0,count=8,name="받는 링")=>item("fastpath2Ring","ring",name,{used,tail:tail%count,count});
  function path(nodes,active=-1,flows=2){
    const gap=nodes.some(a=>a.art==="fastpath2Ring")?275:nodes.length===2?240:nodes.length===3?205:150;
    const B=nodes.map(({art,id,opt},i)=>part(art,id,(i-(nodes.length-1)/2)*gap,0,opt));
    const L=B.map((b,i)=>(i%2||b.art==="fastpath2Ring"?under:above)(b,nodes[i].name,b.art==="fastpath2Ring"?{dy:44}:{}));
    const W=B.slice(1).map((b,i)=>{
      const a=B[i], flow=active===-1||active===i?go2(1.5,"sun",flows):null;
      if(a.art==="fastpath2Ring"||b.art==="fastpath2Ring"){
        const end=(v,sign)=>v.art==="fastpath2Ring"?[v.x+v.w/2+sign*66,-sign*66,120]:[v.x+v.w/2+sign*(v.w/2+6),0,v.h/2];
        return {p:[end(a,1),end(b,-1)],tone:"road",flow};
      }
      return link(a,b,{flow});
    });
    return {B,L,W};
  }
  function graph(names,values,unit,scale=Math.max(1,...values),focus=-1){
    const B=chart(values,{sp:180,w:82,d:76,unit:165/scale,tone:i=>i===focus?"sun":i===0?"acc":"teal"});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,num1(values[i])+unit)]),V:[[0,0,180]]};
  }
  const view=(scene,stats,controls="",note="")=>({scene,hud:stats.map(([a,b],i)=>[a,String(b),i===0?1:0]),html:controls?ctl(controls)+"<p>"+note+"</p>":""});
  const step=(n,h,b,render,r="",concept=false)=>({n,h,k:concept?"개념":"직접 해보기",b:"<p>"+b+"</p>",r,
    scene:s=>render(s).scene,hud:s=>render(s).hud,...(concept?{}:{c:s=>render(s).html})});
  const lesson=(id,title,sub,key,defaults,steps,acts={},enter=()=>{})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),enter,acts,steps,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:s=>steps[s.step].hud(s)
  });

  const dma=lesson("nic-dma","NIC가 메모리에 직접 써요","선에서 들어온 신호가 메모리에 놓이기까지 따라가요.","네트워크 카드 프레임 DMA 버퍼 주소 완료",
    {len:512,route:1,slot:1,ready:1,phase:0,order:0},[
    step("선에서 카드로","신호를 한 봉투씩 나눠요","우체국에서 편지를 봉투별로 가르듯, <b>네트워크 카드(NIC)</b>는 선으로 들어온 신호에서 프레임의 시작과 끝을 찾아요.",
      ()=>view(path([item("globe","net","회선"),nic(),packet("프레임")]),[["받는 단위","프레임"]]),"보통 NIC는 프레임 끝의 검사값으로 전송 중에 내용이 손상됐는지도 살펴요.",true),
    step("직접 복사","CPU가 한 바이트씩 옮긴다면","예를 들어 CPU가 한 바이트를 읽고 쓰는 데 2ns씩 쓴다고 해 봐요. 길이를 두 배로 늘리면 시간은 어떻게 될까요?",
      s=>view(path([nic(),cpu("복사 중"),mem(0),timer(s.len/1536)]),[["복사 시간",num(s.len*2)+"ns"]],slider(s,"len","옮길 길이",64,1536,"B",64),s.len+" × 2 = <b>"+num(s.len*2)+"ns</b> 동안 CPU가 복사에 매달려요."),"실제 CPU는 여러 바이트를 한 번에 옮길 수 있어요. 여기서는 한 바이트씩 옮기는 셈만 해요."),
    step("직접 쓰기","데이터가 가는 길을 바꿔요","배달원이 물건을 창고에 바로 넣듯 NIC가 메모리에 직접 쓰는 방식을 <b>DMA</b>라고 해요.",
      s=>view(path(s.route?[nic(),mem(0)]:[nic(),cpu(),mem(0)]),[["데이터를 옮기는 쪽",s.route?"NIC":"CPU"]],choose(s,"route","옮기는 방식","CPU 복사","DMA"),s.route?"CPU는 받을 자리를 준비하고 나중에 결과를 확인해요.":"CPU가 카드에서 읽은 내용을 메모리에 써요.")),
    step("목적지","카드에 어디를 알려 줄까요?","창고의 선반 번호처럼 버퍼마다 <b>주소</b>가 있어요. 드라이버가 NIC에 쓸 곳을 알려 줘요.",
      s=>view(path([cpu("드라이버"),item("doc","addr","주소 "+(1000+s.slot*2000)),nic()]),[["버퍼",s.slot+1+"번"]],choose(s,"slot","예시 목적지","1번","2번","3번","4번"),"카드가 볼 주소는 "+(1000+s.slot*2000)+"이에요. 이때 건네는 건 자리 정보예요."),"보통 주소와 함께 쓸 수 있는 길이도 정해요. 장치가 보는 주소와 CPU가 쓰는 주소는 다를 수 있어요."),
    step("빈자리","받기 전에 자리를 마련해요","패킷을 담아 둘 메모리 공간을 <b>버퍼</b>라고 해요. 방금 고른 자리를 NIC에 내줬는지 바꿔 보세요.",
      s=>view(path([nic("NIC",s.ready?"ok":"busy"),mem(s.ready?s.slot:-1,(s.slot+1)+"번 버퍼")],s.ready?0:9),[["쓰기",s.ready?"가능":"대기"]],choose(s,"ready","쓸 수 있는 버퍼","없음","준비됨"),s.ready?"열린 서랍에 데이터를 쓸 수 있어요.":"여기서는 다른 빈자리가 없어 패킷을 놓칠 수 있어요.")),
    step("완료 표시","언제 내용을 읽어도 될까요?","택배를 내려놓고 초인종을 누르듯, 보통 NIC는 데이터를 쓴 뒤 <b>완료 표시</b>를 남기고 CPU에 알릴 수 있어요.",
      s=>view(path([nic(),mem(0,s.phase?"기록 완료":"쓰는 중"),bell("알림",s.phase===2?"sun":"off"),cpu()],s.phase),[["완료 표시",s.phase?"있음":"없음"]],choose(s,"phase","순서","쓰기","완료","알림"),["아직 읽으면 일부가 빠질 수 있어요.","드라이버가 완료를 확인할 수 있어요.","알림을 받은 CPU가 처리할 항목을 찾아요."][s.phase]),"보통 여러 건을 한꺼번에 알리기도 해요. 알림 한 번이 꼭 패킷 하나를 뜻하지는 않아요."),
    step("다시 받기","다음 패킷을 받을 준비를 해요","사용이 끝난 버퍼를 다시 내줄 수 있어요. 앱이나 커널이 내용을 아직 읽고 있다면 어떻게 할까요?",
      s=>view(path([mem(s.order?1:0,s.order?"다른 버퍼":"기존 버퍼"),item("doc","addr","주소 등록"),nic()]),[["기존 버퍼",s.order?"사용 중":"반납됨"]],choose(s,"order","기존 버퍼 상태","다 읽음","읽는 중"),s.order?"다른 빈 버퍼를 준비해요. 덮어쓰면 읽던 내용이 바뀌어요.":"다시 쓸 수 있게 준비해서 NIC에 내줘요."),"DMA가 장치와 메모리 사이에서 작동하는 원리는 kernel·os 앱에서 더 살펴봐요.")
  ]);

  // 매 차례 먼저 처리한 뒤 새 도착분을 넣는다.
  function runRing(s){
    let used=4,tail=0,lost=0;
    for(let i=0;i<s.rounds;i++){
      const done=Math.min(used,s.drain);
      tail+=done;
      used+=s.arrive-done;
      lost+=Math.max(0,used-8);
      used=Math.min(8,used);
    }
    return {used,tail,lost};
  }
  const sizes=s=>pickN("링 크기","size",[4,8,16],s.size,"칸");
  const rings=lesson("rx-tx-ring","링 버퍼와 디스크립터","노란 칸은 처리할 일, 회색 칸은 빈자리예요.","수신 송신 RX TX 머리 꼬리 포인터 디스크립터",
    {size:8,field:0,used:2,tail:0,lost:0,tx:0,arrive:4,drain:2,rounds:3,pos:7},[
    step("한 바퀴","마지막 칸 뒤는 다시 0번이에요","회전 초밥 접시처럼 번호가 한 바퀴 도는 줄을 <b>링 버퍼</b>라고 해요. 0번부터 마지막 번호까지 세어 보세요.",
      s=>view(path([ring(2,0,s.size,"노란색은 사용 중")]),[["마지막 번호",s.size-1]],sizes(s),"칸은 "+s.size+"개예요. 두 칸을 썼으니 "+(s.size-2)+"칸이 남아요.")),
    step("칸 안쪽","패킷이 든 곳을 적어 둬요","보관증처럼 버퍼를 가리키는 기록이 <b>디스크립터</b>예요. 예를 들어 받기가 끝난 한 칸을 열어 봐요.",
      s=>view(path([item("doc","desc",["주소 3000","길이 512B","완료"][s.field]),mem(1,"받은 버퍼"),packet("512B",["teal","sun","green"][s.field])],9),[["살펴볼 칸","1번"]],choose(s,"field","기록 항목","주소","길이","상태"),["3000은 NIC가 데이터를 쓴 위치예요.","실제로 들어온 길이가 512바이트예요.","완료 표시를 보고 드라이버가 꺼낼 차례를 알아요."][s.field]),"보통 주소와 길이, 상태를 다뤄요. 칩에 따라 완료 기록을 별도 링에 두기도 해요."),
    step("받는 링","두 화살표를 한 칸씩 옮겨요","빨간 <b>머리</b>는 NIC가 채울 곳, 파란 <b>꼬리</b>는 CPU가 꺼낼 곳이에요. 둘이 만나면 가운데 개수도 보세요.",
      s=>view(path([ring(s.used,s.tail)]),[["사용",s.used+"/8"],["버림",s.lost+"개"]],act("put","NIC 채우기")+act("take","CPU 꺼내기")+act("clear","비우기",1),s.used===8?"가득 찼어요. 더 넣으면 새 패킷을 버려요.":s.used?"꺼낸 칸에는 곧바로 새 버퍼를 준비한다고 봐요.":"비었어요. 꺼내도 꼬리가 움직이지 않아요."),"그림에서는 사용 개수를 따로 세요. 실제 머리와 꼬리 이름이나 빈 링을 구별하는 방식은 장치마다 달라요."),
    step("보내는 링","보낼 때는 누가 먼저 쓸까요?","보낼 때는 CPU가 보낼 버퍼를 등록하고 NIC가 읽어 가요. 받기와 보내기를 번갈아 보세요.",
      s=>view(path(s.tx?[cpu("등록"),ring(3,1,8,"보내는 링"),nic("읽기")]:[nic("기록"),ring(3),cpu("꺼내기")]),[["채우는 쪽",s.tx?"CPU":"NIC"]],choose(s,"tx","방향","받기 RX","보내기 TX"),s.tx?"NIC가 전송을 마쳤다고 표시하면 드라이버가 자리를 회수해요.":"NIC가 받기를 마치면 CPU가 기록을 읽어요.")),
    step("밀리는 줄","속도를 바꿔 링을 채우고 비워요","네 칸에서 시작해요. 매 차례 먼저 꺼낼 만큼 꺼내고 새 패킷을 넣어요.",
      s=>{const a=runRing(s);return view(path([ring(a.used,a.tail),packet("버림 "+a.lost+"개",a.lost?"bad":"off")],9),[["남은 일",a.used+"개"],["지난 차례",s.rounds+"회"]],slider(s,"arrive","차례당 도착",0,8,"개")+slider(s,"drain","차례당 처리 한도",0,8,"개")+act("advance","한 차례 더")+act("reset","처음부터",1),"속도를 바꾸면 처음부터 다시 계산해요. 버린 패킷은 "+a.lost+"개예요.");}),
    step("큰 링","자리가 늘면 얼마나 기다릴까요?","예를 들어 빈 링에 16개가 한꺼번에 와요. 한 개에 2μs씩 걸리면 마지막으로 받아 둔 패킷은 언제 시작할까요?",
      s=>view(path([ring(s.size,0,s.size),timer((s.size-1)/16,"처리 시작")]),[["버림",16-s.size+"개"],["맨 뒤 대기",2*(s.size-1)+"μs"]],sizes(s),"앞의 "+(s.size-1)+"개 × 2μs만큼 기다려요. 칸을 늘려도 꺼내는 속도는 같아요.")),
    step("번호 계산","나머지로 다음 칸을 찾아요","보통 칸 수로 4, 8, 16처럼 2의 거듭제곱을 많이 써요. 8칸에서 0번부터 몇 칸 전진할까요?",
      s=>view(path([ring(1,(s.pos+7)%8,8,"빨간 머리 위치")]),[["머리",s.pos%8+"번"]],slider(s,"pos","전진",1,24,"칸"),s.pos+" ÷ 8의 나머지는 <b>"+s.pos%8+"</b>예요. 아래 세 비트만 읽어도 같은 번호가 나와요."))
  ],{put:s=>{if(s.used<8)s.used++;else s.lost++;},take:s=>{if(s.used){s.used--;s.tail=(s.tail+1)%8;}},clear:s=>{s.used=s.tail=s.lost=0;},advance:s=>{s.rounds++;},reset:s=>{s.rounds=0;}});

  const rate=s=>slider(s,"rate","초당 도착",1,100,"만 개");
  const cost=s=>slider(s,"cost","알림 한 번",1,5,"μs");
  const demand=s=>s.rate*s.cost/100;
  const wire=s=>s.speed*1e9/672;
  const irq=lesson("irq-storm","인터럽트가 폭주하면","초인종을 받느라 정작 문을 열 시간이 없다면요?","IRQ 인터럽트 폭주 라이브락 CPU 시간",
    {rate:40,cost:2,speed:100,work:1,elapsed:5,group:4},[
    step("초인종","한 개마다 한 번씩 불러요","배달 한 건마다 초인종이 울려요. NIC가 CPU에 일을 알리는 <b>인터럽트</b>를 패킷마다 한 번씩 보낸다고 해 봐요.",
      s=>view(path([nic(),bell(),cpu()],-1,Math.ceil(s.rate/12)),[["초당 알림",num(s.rate*10000)+"회"]],rate(s),"패킷 수와 알림 수가 같아요. 1ms 동안 평균 "+s.rate*10+"번 울리는 셈이에요.")),
    step("한 번의 값","알림만 받는 데도 시간이 들어요","예를 들어 코어 하나가 하던 일을 멈추고 알림을 다루는 데 몇 μs가 걸려요. 1초는 100만 μs예요.",
      s=>view(path([bell(),timer(s.cost/5,"한 번 "+s.cost+"μs"),cpu()]),[["1초에 최대",num(Math.floor(1e6/s.cost))+"회"]],cost(s),"100만을 "+s.cost+"로 나눠요. 이만큼 받으면 패킷을 읽을 시간도 거의 없어요."),"여기서는 알림 비용을 따로 떼어 봐요. 실제 시간은 CPU와 드라이버, 처리할 일에 따라 달라요."),
    step("회선 속도","100G를 한 코어가 따라갈까요?","1장의 최소 프레임을 써요. 간격까지 672비트마다 알림 한 번이면 1초 치 알림에 몇 초가 필요할까요?",
      s=>view(graph(["코어 시간","필요 시간"],[1,wire(s)*s.cost/1e6],"초",wire(s)*s.cost/1e6,1),[["초당 도착","약 "+big(wire(s))+"개"]],pickN("회선","speed",[1,10,25,100],s.speed,"G")+cost(s),"한 코어에 "+num1(wire(s)*s.cost/1e6)+"초 분량이에요. 알림만으로도 1초를 넘어요."),"실제 고속 NIC는 보통 알림을 묶거나 폴링과 함께 써요."),
    step("남은 시간","알림부터 처리하면 얼마나 남죠?","1초 중 알림이 먼저 시간을 가져가요. 코어 한 개가 알림을 받는 동안에는 다른 일을 못 한다고 봐요.",
      s=>view(graph(["알림","남는 시간"],[Math.min(100,s.rate*s.cost),Math.max(0,100-s.rate*s.cost)],"%",100),[["필요한 몫",s.rate*s.cost+"%"]],rate(s)+cost(s),demand(s)>=1?"알림만으로 코어를 다 써요.":"패킷 처리에 최대 "+(100-s.rate*s.cost)+"%를 쓸 수 있어요.")),
    step("받기 마비","바쁜데 한 건도 못 끝내요","예를 들어 매 10μs에 5개씩 와요. 알림 하나에 2μs면 코어가 알림만 받다 끝나요. 이런 상태를 <b>수신 라이브락</b>이라고 해요.",
      s=>view(path([bell("계속 울림","bad"),ring(Math.min(8,s.elapsed*5)),cpu("처리 0개","bad")],0),[["지난 시간",s.elapsed*10+"μs"],["넘친 수",Math.max(0,s.elapsed*5-8)+"개"]],slider(s,"elapsed","지난 구간",1,10,"회"),"도착은 "+s.elapsed*5+"개예요. CPU가 링에서 꺼낸 건 0개예요."),"알림이 계속 온다고 가정한 모형이에요. 실제로 링이 찼을 때 알림을 보내는 방식은 칩마다 달라요."),
    step("비용 비교","알리는 일과 실제 일을 견줘요","패킷 하나마다 알림과 본 처리가 차례로 이어져요. 예를 들어 두 비용을 따로 재서 더해 봐요.",
      s=>view(graph(["알림","본 처리"],[s.cost,s.work],"μs",5),[["한 개 합계",s.cost+s.work+"μs"]],cost(s)+slider(s,"work","본 처리",1,5,"μs"),"전체 시간 중 알림이 "+num1(100*s.cost/(s.cost+s.work))+"%를 차지해요.")),
    step("호출 줄이기","어느 비용을 줄일 수 있을까요?","16개의 내용은 다 읽어야 해요. 도착했다는 소식만 여러 개에 한 번씩 전하면 어떻게 될까요?",
      s=>view(graph(["알림 횟수","본 처리 횟수"],[16/s.group,16],"회",16),[["아낀 시간",(16-16/s.group)*s.cost+"μs"]],pickN("한 번에 알릴 수","group",[1,2,4,8],s.group,"개"),"알림 한 번에 "+s.cost+"μs라면 알림에만 "+16/s.group*s.cost+"μs를 써요."),"CPU가 인터럽트를 받아 하던 일을 멈추고 돌아오는 과정은 kernel·os 앱에서 살펴봐요.")
  ]);

  // 첫 도착 때 타이머 시작. 마감 시각에 도착한 패킷까지 포함한다.
  const limits=s=>slider(s,"limit","묶을 개수 N",1,16,"개")+slider(s,"timeout","시간 한도 T",1,32,"μs");
  function batch(s,gap=2){
    const count=Math.min(s.limit,1+Math.floor(s.timeout/gap));
    const wait=Math.min((s.limit-1)*gap,s.timeout);
    const reason=(s.limit-1)*gap===s.timeout?"동시에":count===s.limit?"개수":"시간";
    return {count,wait,reason};
  }
  const bundle=(a)=>path([packet(a.count+"개"),timer(a.wait/32,a.wait+"μs"),bell(a.reason)],-1,Math.min(6,a.count));
  const coal=lesson("coalesce","인터럽트 묶기","알림을 줄이면서 첫 패킷을 너무 오래 세워 두지 않는 법을 찾아요.","인터럽트 묶기 타이머 적응형 지연 coalescing",
    {limit:6,timeout:12,gap:2,load:0,adaptive:0},[
    step("출발 조건","다 차거나 시간이 되면 떠나요","셔틀버스처럼 N개가 모이거나 첫 도착부터 Tμs가 지나면 한 번 알려요. 이게 <b>인터럽트 묶기</b>예요.",
      s=>{const a=batch(s);return view(bundle(a),[["먼저 닿은 조건",a.reason]],limits(s),"2μs마다 와요. 첫 묶음은 "+a.count+"개이고 "+a.wait+"μs 뒤에 알려요.");},"예시에서는 마감 시각에 온 것까지 넣어요. 타이머 시작과 초기화 방식은 장치마다 달라요."),
    step("몇 번 울릴까","마지막 작은 묶음도 세어요","패킷 64개가 2μs 간격으로 와요. 마지막에 N개가 안 모여도 시간이 되면 한 번 알려요.",
      s=>{const a=batch(s),calls=Math.ceil(64/a.count);return view(graph(["낱개 알림","묶은 알림"],[64,calls],"회",64,1),[["알림",calls+"회"]],limits(s),"한 묶음에 최대 "+a.count+"개예요. 64를 "+a.count+"로 나누고 올림해요.");}),
    step("첫 손님","첫 패킷은 몇 번의 간격을 기다릴까요?","예를 들어 5개를 모아요. 첫 패킷은 이미 와 있으니 간격은 네 번이에요. 이번에는 시간 제한을 빼고 봐요.",
      s=>view(path([packet("첫 도착"),timer(s.gap/10,4*s.gap+"μs"),packet("다섯째","teal")]),[["첫 대기",4*s.gap+"μs"]],slider(s,"gap","도착 간격",1,10,"μs"),"첫 패킷은 4 × "+s.gap+"μs를 기다리고 다섯째는 바로 출발해요.")),
    step("한산한 때","다음 손님이 늦어도 출발해요","8개를 모으는데 다음 패킷은 10μs 뒤에 와요. 시간 한도가 첫 패킷의 대기를 어떻게 바꿀까요?",
      s=>{const a=batch({...s,limit:8},10);return view(bundle(a),[["함께 알림",a.count+"개"]],slider(s,"timeout","시간 한도",1,32,"μs"),"8개를 채우려면 70μs가 걸려요. 타이머가 "+a.wait+"μs에 먼저 울려요.");}),
    step("자리 부족","알림 전에 링이 차면 어쩌죠?","8칸 링에 1μs마다 하나씩 와요. 기록에 성공한 것만 세고 첫 알림 전까지는 꺼내지 않아요.",
      s=>{const t=s.limit<=8?Math.min(s.limit-1,s.timeout):s.timeout,lost=Math.max(0,t+1-8);return view(path([ring(Math.min(8,t+1)),bell(t+"μs",lost?"bad":"sun")]),[["버림",lost+"개"]],limits(s),s.limit>8?"8칸에는 목표 개수가 안 들어가요. 시간 한도가 필요해요.":"첫 알림까지 도착한 "+(t+1)+"개가 들어가요.");}),
    step("자동 조절","혼잡할 때만 크게 묶어요","교통량을 보고 버스 크기를 바꾸듯, <b>적응형 묶기</b>는 최근 도착량을 보고 설정을 바꿔요.",
      s=>{const lim=s.adaptive?(s.load?8:1):4,a=batch({limit:lim,timeout:12},s.load?1:20);return view(bundle(a),[["목표",lim+"개"],["64개 알림",Math.ceil(64/a.count)+"회"]],choose(s,"load","도착 간격","한산 20μs","혼잡 1μs")+choose(s,"adaptive","방식","고정 4개","자동"),"시간 한도는 12μs예요. 첫 패킷이 "+a.wait+"μs 기다려요.");},"한산하면 바로 알리고 바쁘면 8개씩 모으는 예예요. 실제 기준은 드라이버마다 달라요."),
    step("균형 찾기","두 목표를 함께 맞춰 보세요","2μs마다 오는 64개를 알림 16회 이하로 받아요. 첫 묶음의 대기도 8μs 이내로 맞춰 보세요.",
      s=>{const a=batch(s),calls=Math.ceil(64/a.count);return view(bundle(a),[["알림",calls+"회"],["첫 대기",a.wait+"μs"]],limits(s),calls>16?"한 번에 4개 이상 들어오게 두 한도를 살펴보세요.":a.wait>8?"알림은 충분히 줄었어요. 시간 한도를 줄여 보세요.":"두 조건을 만족해요. 다른 조합도 찾아보세요.");})
  ]);

  const sw=on=>item("breaker","sw",on?"알림 켬":"알림 끔",{open:on?0:1});
  const pollScene=(q,on,tail=0)=>path([sw(on),ring(q,tail),cpu(on?"대기":"폴링",on?"steel":"sun")],on?9:q?1:9);
  const budget=s=>slider(s,"budget","한 번의 예산",1,8,"개");
  const napi=lesson("napi-poll","인터럽트로 깨우고 돌아가며 확인","첫 알림 뒤에 누가 링을 살필지 정해 봐요.","리눅스 NAPI 폴링 예산 인터럽트 전력",
    {phase:0,budget:3,q:0,on:true,tail:0,calls:0,msg:"도착부터 눌러 보세요.",busy:0,idle:5,cores:4},[
    step("첫 노크","처음 한 번만 문을 두드려요","손님이 처음 오면 종을 울려요. 리눅스의 <b>NAPI</b>에서는 보통 첫 알림 뒤 드라이버가 해당 큐의 알림을 잠시 막고 확인할 일을 예약해요.",
      s=>view(path([nic(),bell(s.phase?"첫 알림":"대기",s.phase?"sun":"off"),sw(s.phase<2)],s.phase===0?9:s.phase-1),[["알림 횟수",s.phase?1:0]],choose(s,"phase","순서","한산","첫 도착","확인 예약"),["CPU가 이 큐를 계속 살필 필요가 없어요.","알림을 받고 일을 예약할 차례예요.","뒤이어 와도 이 큐에서 매번 깨우지 않아요."][s.phase])),
    step("직접 확인","이번에는 CPU가 물어봐요","CPU가 직접 링을 살피는 일을 <b>폴링</b>이라고 해요. 한 번에 끝내지 못하면 다음 차례에 다시 확인해요.",
      ()=>view(pollScene(6,false),[["큐 알림","꺼짐"],["남은 일","6개"]]),"그림의 스위치는 해당 큐의 알림만 나타내요. 다른 장치에서 오는 알림은 받을 수 있어요.",true),
    step("한 번의 몫","다른 큐에도 차례를 줘요","한 큐가 시간을 독차지하지 않도록 한 번에 받을 개수에 <b>예산</b>을 둬요. 여덟 개가 기다려요.",
      s=>view(pollScene(8-s.budget,false,s.budget),[["처리",s.budget+"개"],["남음",8-s.budget+"개"]],budget(s),"새로 오지 않으면 일을 꺼내는 데 최소 "+Math.ceil(8/s.budget)+"차례가 필요해요."),"예산을 딱 채웠다면 비었는지 한 차례 더 확인할 수 있어요. 이 모형도 그렇게 해요."),
    step("다시 켜기","직접 큐를 비워 알림을 켜요","도착을 누르면 빈칸에 최대 4개가 와요. 예산보다 적게 꺼내고 빈 것을 확인하면 폴링을 끝내요.",
      s=>view(pollScene(s.q,s.on,s.tail),[["알림",s.calls+"회"],["상태",s.on?"대기":"폴링"]],budget(s)+act("receive","도착")+act("poll","한 번 확인")+act("restart","초기화",1),s.msg)),
    step("부하 비교","헛걸음과 호출을 세어 봐요","예를 들어 10번의 구간마다 직접 확인하거나 패킷마다 알림을 받아요. 한산하면 첫 구간에 1개만, 바쁘면 매 구간 4개씩 와요.",
      s=>view(graph(["낱개 알림","정기 확인"],[s.busy?40:1,10],"회",40),[["빈 확인",s.busy?"0회":"9회"]],choose(s,"busy","부하","한산","바쁨"),s.busy?"확인 한 번에 4개씩 꺼내면 호출 수를 줄여 처리량을 높일 여지가 있어요.":"알림을 기다리면 일이 없을 때 9번의 확인을 건너뛰어요."),"두 방식의 횟수만 견줬어요. 알림 한 번과 확인 한 번이 걸리는 시간은 다를 수 있어요."),
    step("쉬는 시간","빈 링을 살피는 데도 전기가 들어요","10초 중 일이 없는 시간을 바꿔 보세요. 다른 일도 없을 때 알림을 기다리면 코어가 절전 상태에 들어갈 기회가 생겨요.",
      s=>view(graph(["계속 확인","일할 때만"],[10,10-s.idle],"초",10),[["쉴 기회",s.idle+"초"]],slider(s,"idle","일이 없는 시간",0,10,"초"),"계속 확인하면 빈 링을 보는 데도 "+s.idle+"초를 써요. 실제 전력은 CPU 상태에 따라 달라요.")),
    step("전용 코어","쉬지 않는 폴링의 값을 따져요","일부 프로그램은 응답을 앞당기려고 코어 하나를 계속 폴링에 써요. 다른 일이 쓸 수 있는 몫은 얼마나 남을까요?",
      s=>view(graph(["전용","남는 코어"],[1,s.cores-1],"개",8),[["전용 비율",num1(100/s.cores)+"%"]],pickN("전체 코어","cores",[1,2,4,8],s.cores,"개"),"다른 일을 맡을 코어가 "+(s.cores-1)+"개 남아요. NAPI는 보통 일이 끝나면 알림 대기로 돌아가요."))
  ],{
    receive(s){
      const add=Math.min(4,8-s.q);
      s.q+=add;
      if(s.on){s.calls++;s.msg="첫 알림을 받고 이 큐의 알림을 껐어요.";}
      else s.msg="폴링 중이라 새 알림 없이 "+add+"개가 들어왔어요.";
      s.on=false;
    },
    poll(s){
      if(s.on){s.msg="알림 대기 중이에요. 패킷이 와야 폴링을 시작해요.";return;}
      const done=Math.min(s.q,s.budget);
      s.q-=done;s.tail=(s.tail+done)%8;s.on=done<s.budget;
      s.msg=done+"개 처리. "+(s.on?"비어서 알림을 다시 켰어요.":"예산을 다 썼어요. 한 번 더 확인하세요.");
    },
    restart(s){Object.assign(s,{q:0,on:true,calls:0,tail:0,msg:"도착부터 눌러 보세요."});}
  });

  const stages=["링","버퍼 정보","프로토콜","소켓","앱"];
  const route=i=>{
    const nodes=[item("doc","desc","링"),mem(0,"버퍼 정보"),cpu("프로토콜"),item("bucket","socket","소켓",{n:3,max:5}),item("laptop","app","앱")];
    const a=path(nodes,i===4?3:i,1);
    a.L[i].tone="sun";
    return a;
  };
  const prices=[120,80,300], tasks=["할당","락","복사"];
  const total=s=>s.alloc*prices[0]+s.lock*prices[1]+s.copy*prices[2]+200;
  const bit=s=>s.ghz*672/100;
  const stack=lesson("kernel-path","커널을 지나는 비용","받은 데이터가 앱에 이르기까지 코어가 한 일을 세어요.","커널 경로 소켓 프로토콜 메모리 할당 락 복사 시스템 콜 사이클",
    {at:0,alloc:1,lock:1,copy:1,reads:4,ghz:3,guess:0,mode:0},[
    step("다섯 정거장","도착한 패킷을 앱까지 따라가요","환승역을 지나듯 패킷도 여러 단계를 거쳐요. 운영체제의 핵심인 <b>커널</b> 안에서 어디로 가는지 눌러 보세요.",
      s=>view(route(s.at),[["현재",stages[s.at]]],choose(s,"at","위치",...stages),["드라이버가 링의 완료 기록을 읽어요.","받은 버퍼에 길이 같은 관리 정보를 붙여요.","주소와 포트 같은 머리말을 살펴요.","앱이 읽을 차례를 기다려요.","앱이 받은 내용을 사용해요."][s.at])),
    step("버퍼 만들기","내용과 관리 정보를 구별해요","책에 대출 카드를 붙이듯 커널은 데이터가 있는 곳과 길이를 기록해요. 보통 기존 버퍼를 가리키는 관리 구조를 만들 수 있어요.",
      ()=>view(path([item("doc","meta","관리 정보"),mem(0,"받은 버퍼"),packet("데이터")],9),[["새로 만든 것","관리 정보"]]),"리눅스에서는 sk_buff라는 구조를 써요. 드라이버에 따라 작은 패킷을 새 공간으로 복사하기도 해요.",true),
    step("비용 더하기","어떤 일에 시간이 들까요?","공간을 얻는 <b>할당</b>, 함께 쓰는 곳을 잠그는 <b>락</b>, 데이터 복사를 더해요. 예를 들어 기본 처리는 200사이클이에요.",
      s=>view(graph(tasks,[120*s.alloc,80*s.lock,300*s.copy],"",300),[["합계",total(s)+"사이클"]],["alloc","lock","copy"].map((k,i)=>act(k,(s[k]?"✓ ":"")+tasks[i]+" "+prices[i],!s[k])).join(""),"기본 200에 선택한 "+(total(s)-200)+"사이클을 더했어요."),"가상의 비용표예요. 버퍼를 재사용하거나 잠금이 필요 없는 경로를 쓰면 항목이 달라져요."),
    step("앱이 읽기","소켓에서 데이터를 꺼내요","앱이 데이터를 주고받는 창구가 <b>소켓</b>이에요. 예를 들어 앱이 데이터그램 하나마다 시스템 콜 한 번으로 512B를 복사해요.",
      s=>view(path([item("bucket","socket","소켓",{n:s.reads,max:8}),item("doc","call","복사 "+s.reads+"회"),item("laptop","app","사용자 영역")],-1,s.reads),[["시스템 콜",s.reads+"회"],["복사",s.reads+"회"]],slider(s,"reads","꺼낼 데이터그램",1,8,"개"),"커널에서 앱으로 "+num(s.reads*512)+"바이트를 옮겨요. 여러 건을 한 번에 읽는 방식도 있어요.")),
    step("예산 대조","1장에서 구한 시간에 들어갈까요?","100G에서 최소 프레임 간격은 672 ÷ 100 = 6.72ns예요. 3단계에서 더한 비용을 한 코어 예산과 견줘요.",
      s=>view(graph(["예산","예시 비용"],[bit(s),total(s)],"",700),[["예산",num1(bit(s))+"사이클"],["비용",total(s)+"사이클"]],slider(s,"ghz","코어 주파수",1,5,"GHz"),"6.72 × "+s.ghz+"사이클씩 쓸 수 있어요. 비용이 예산의 "+num1(total(s)/bit(s))+"배예요."),"앞의 512B 읽기와 별도로 최소 프레임에도 선택한 예시 비용이 든다고 가정했어요."),
    step("가장 큰 몫","어디부터 줄이면 좋을까요?","세 항목을 다 쓰는 예로 돌아가요. 각각 절반으로 줄일 수 있다면 어디서 가장 많이 아낄까요?",
      s=>view(graph(tasks,prices,"",300,s.guess),[["절약",prices[s.guess]/2+"사이클"]],choose(s,"guess","절반으로 줄일 일",...tasks),s.guess===2?"복사에서 150사이클을 아껴요. 이 예에서 가장 커요.":"더 큰 막대를 골라 절약한 양을 비교해 보세요."),"실제 프로그램에서는 먼저 항목별 시간을 재요. os·kernel 앱에서 시스템 콜과 메모리 관리를 더 살펴봐요."),
    step("다른 길","앱이 링을 직접 보면 어떨까요?","중간 정거장을 줄이려고 <b>커널 우회</b>를 쓰기도 해요. 두 길에서 앱 앞에 어떤 단계가 있는지 살펴보세요.",
      s=>view(s.mode?path([ring(3),item("laptop","app","앱")]):route(3),[["앱이 읽는 곳",s.mode?"링":"소켓"]],choose(s,"mode","경로","일반 커널","직접 읽기"),s.mode?"앱 쪽에서 버퍼와 패킷 처리 규칙을 챙겨야 해요.":"커널이 프로토콜을 처리하고 소켓으로 넘겨줘요."),"3장에서는 여러 코어로 일을 나누는 방법과 커널을 건너뛰는 방법을 살펴봐요.")
  ],Object.fromEntries(["alloc","lock","copy"].map(k=>[k,s=>{s[k]=1-s[k];}])));
  return [dma,rings,irq,coal,napi,stack];
})();
