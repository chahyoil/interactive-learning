"use strict";

const [ETHFRAME, MACLEARN, UNKNOWN, VLANTAG, LOOPSTP] = (()=>{
  const step=(n,h,b,scene,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",scene,c,r});
  const explain=(controls,msg)=>ctl(controls)+"<p>"+msg+"</p>";
  const choose=(S,key,label,list)=>picks(label,key,list,S[key]);
  const slide=(S,key,label,a,b,u="",inc=1)=>range(label,key,S[key],a,b,inc,S[key]+u,a+u,b+u);
  const lesson=(id,title,sub,key,defaults,steps,stats,acts={})=>({
    id,title,sub,key,legend:SIM,steps,acts,init:()=>({step:0,...defaults}),
    enter:S=>Object.assign(S,defaults),
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),
    hud:S=>stats[S.step](S).map(([label,value])=>[label,String(value),1])
  });
  const pc=(id,x,y,text)=>part("laptop",id,x,y,{w:90,d:66,h:70,ui:"blank",text});
  const sw=(id,x,y,o={})=>part("hub",id,x,y,{w:132,d:86,h:44,n:4,...o});
  const wire=(a,b,on,o={})=>link(a,b,{gap:3,...o,flow:on?go2(1.45,"sun",1):null});
  // 포트 번호는 1부터 세요. 입력과 출력은 서로 반대 방향으로 그려요.
  const lan=(src=0,out=[],names=["A","B","C","D"],caption="스위치",state="ok")=>{
    const hub=sw("sw",0,0,{st:state}), B=[hub],L=[above(hub,caption,{dy:-36})],W=[];
    [[-215,105],[-235,-165],[215,-105],[225,165]].forEach(([x,y],i)=>{
      const j=i+1, name=names[i];
      if(!name) return;
      const b=pc("pc"+j,x,y,name);
      B.push(b);
      L.push((i===1||i===2?above:under)(b,j+"번",{tone:j===src?"sun":out.includes(j)?"ok":"mute"}));
      const path=[[x*.3,y*.3,4],[x*.79,y*.79,4]];
      W.push({p:j===src?path.reverse():path,tone:"road",flow:src===j||out.includes(j)?go2(1.45,"sun",1):null});
    });
    return {B,L,W};
  };
  const strip=(items,active,caption)=>{
    const B=row(items.map((t,i)=>({t,tone:active.includes(i)?"acc":""})),{gap:6,h:52,d:70});
    return {B,L:[above(B[Math.floor(B.length/2)],caption,{dy:-98})]};
  };
  const fields=["도착","출발","종류","내용","FCS"], sizes=[6,6,2,46,4];
  const mac=["AA","BB","CC","00","00","01"], bits=(v,n)=>v.toString(2).padStart(n,"0");
  const payload=S=>[12,40,46,500,1500][S.len], pad=S=>Math.max(0,46-payload(S));
  const size=S=>18+payload(S)+pad(S);
  const data=S=>[1,0,1,1].map((v,i)=>v^((S.mask>>i)&1)), sum=S=>data(S).reduce((a,b)=>a+b,0);
  const frame=lesson("eth-frame","이더넷 프레임 뜯어보기","봉투의 주소부터 끝의 검사값까지 읽어요.","MAC FCS CRC 이더넷 패딩 바이트",
    {field:0,oct:0,len:0,mask:0,read:0},[
    step("편지 봉투","맨 앞에는 누구 주소가 올까요?",
      "편지 봉투 앞면에 받는 사람을 적듯이 <b>이더넷 프레임</b>은 도착 주소로 시작해요. net 앱의 LAN 레슨에서 본 같은 동네 안에서 이 봉투를 주고받아요.",
      ()=>strip(fields,[0,1],"주소 두 칸"),null,"여기서는 태그가 없는 이더넷 II 프레임을 봐요. 전송 시작을 알리는 신호와 프레임 사이의 간격은 크기에서 빼요."),
    step("다섯 칸","칸을 골라 쓰임을 알아봐요",
      "앞의 두 칸에는 기기의 통신 단자를 구별하는 <b>MAC 주소</b>가 들어가요. 그 뒤를 따라가 보세요.",
      S=>strip(fields,[S.field],sizes[S.field]+"바이트"),
      S=>explain(choose(S,"field","살펴볼 칸",fields),["어느 기기로 보낼지 알려 줘요.","어느 기기에서 왔는지 알려 줘요.","받는 쪽에 내용을 어떤 규칙으로 읽을지 알려 줘요.","보낼 자료를 담아요. 여기서는 채움까지 46바이트예요.","전송 중에 비트가 바뀌었는지 검사할 때 써요."][S.field])),
    step("주소 읽기","두 자리씩 여섯 묶음이에요",
      "주소 AA:BB:CC:00:00:01에서 한 묶음을 골라 보세요. 16진수 한 자리는 4비트라서 두 자리가 1바이트예요.",
      S=>strip(bits(parseInt(mac[S.oct],16),8).split(""),[0,1,2,3],mac[S.oct]+" 한 묶음"),
      S=>explain(choose(S,"oct","왼쪽부터 몇 번째인가요?",[1,2,3,4,5,6]),mac[S.oct]+"의 비트 표현은 <b>"+bits(parseInt(mac[S.oct],16),8)+"</b>이에요. 주소 전체는 6 × 8 = 48비트예요.")),
    step("채우기","짧은 내용 뒤에 빈칸을 채워요",
      "봉투가 너무 작으면 종이를 덧대요. 앞머리 14바이트와 검사값 4바이트를 합쳐 최소 64바이트가 되도록 <b>채움</b>을 넣어요.",
      S=>strip(["앞 14","자료 "+payload(S),"채움 "+pad(S),"끝 4"],pad(S)?[2]:[1],size(S)+"바이트"),
      S=>explain(choose(S,"len","자료 크기(바이트)",[12,40,46,500,1500]),pad(S)?"46 − "+payload(S)+" = <b>"+pad(S)+"바이트</b>를 더 채워요.":"자료가 46바이트 이상이라 그대로 담아요.")),
    step("크기 한계","긴 자료도 한 봉투에 담길까요?",
      "일반 크기 프레임에 넣을 자료는 최대 1,500바이트예요. 앞뒤 18바이트까지 더한 길이를 비교해 보세요.",
      S=>{const B=chart([64,size(S),1518],{unit:.13,w:85,sp:165});return {B,L:B.map((b,i)=>under(b,["최소","지금","최대"][i]))};},
      S=>explain(choose(S,"len","자료 크기(바이트)",[12,40,46,500,1500]),"18 + "+payload(S)+" + "+pad(S)+" = <b>"+num(size(S))+"바이트</b>예요. 최대 길이까지 "+num(1518-size(S))+"바이트 남아요.")),
    step("비트 뒤집기","검사값이 다르면 버려요",
      "봉투 끝의 <b>검사값(FCS)</b>과 다시 계산한 값을 비교해요. 여기서는 실제 CRC 대신 네 비트의 합을 써요. 처음 보낸 값은 1011이에요.",
      S=>strip(data(S).map(String),data(S).map((_,i)=>i).filter(i=>S.mask>>i&1),sum(S)===3?"합 일치":"버림"),
      S=>explain(chips("뒤집을 자리","flip",["1","2","3","4"]),data(S).join(" + ")+" = "+sum(S)+(sum(S)===3?"이에요. 합이 3이라 통과해요.":"이에요. 원래 합 3과 달라 버려요.")),
      "첫째와 둘째를 함께 뒤집으면 합이 같아져요. 실제 FCS는 앞머리부터 채움까지 비트 순서도 반영하는 CRC-32를 써요."),
    step("읽는 범위","스위치는 어디까지 읽을까요?",
      "봉투를 어느 길로 보낼지 정하는 일과 봉투가 온전한지 살피는 일은 달라요. 기본 스위치에서 필요한 칸을 찾아보세요.",
      S=>strip(fields,[[0],[1],[0,1,2,3,4]][S.read],["길 찾기","주소 학습","오류 검사"][S.read]),
      S=>explain(choose(S,"read","할 일",["길 찾기","주소 학습","오류 검사"]),["같은 동네에서 출구를 찾을 때는 도착 주소를 봐요.","다음에 답을 보낼 길은 출발 주소와 입구로 배워요.","끝까지 받은 뒤 계산한 값과 FCS를 비교해요."][S.read]),
      "일부 스위치는 끝까지 받기 전에 전달을 시작해요. 이때는 검사 결과가 나오기 전에 앞부분이 이미 나갔을 수 있어요.")
  ],[()=>[["주소 두 칸",2*6+"바이트"]],S=>[["선택",fields[S.field]]],()=>[["주소 길이",mac.length*8+"비트"]],
    S=>[["채움",pad(S)+"바이트"]],S=>[["전체",num(size(S))+"바이트"]],S=>[["보낸 합",3],["받은 합",sum(S)]],S=>[["살필 칸",[1,1,5][S.read]+"개"]]],
    {flip:(S,v)=>{S.mask^=1<<(Number(v)-1);}});

  const ports=[1,2,3,4], others=p=>ports.filter(i=>i!==p);
  const names=["A","B","C","D"], order=[3,1,2], target=S=>order[S.count];
  const records=S=>order.slice(0,S.count).map(p=>[names[p-1],p+"번"]);
  const learn=(S,v)=>{S.wrong=Number(v)!==target(S); if(!S.wrong) S.count++;};
  const age=S=>Math.max(0,S.limit-S.time);
  const macLesson=lesson("mac-learn","스위치가 주소를 배워요","입구를 보고 주소록을 직접 채워요.","MAC 표 포트 학습 이동 노화",
    {count:0,wrong:false,dest:0,moved:0,time:20,limit:60,cap:2,seen:3,same:0},[
    step("빈 주소록","선만 보고는 주소를 몰라요",
      "새 교실에 들어간 선생님에게 빈 자리표가 있어요. <b>스위치</b>도 처음엔 어느 연결 구멍에 누가 있는지 몰라요. 이 구멍을 <b>포트</b>라고 해요.",
      ()=>lan(0,[],names,"빈 표"),null,"여기서는 저절로 배우는 주소만 봐요. A부터 D까지는 AA:BB:CC:00:00:01처럼 생긴 MAC 주소를 짧게 쓴 이름이에요."),
    step("표 채우기","보낸 기기의 포트를 적어 봐요",
      "C, A, B가 차례로 보내요. 움직이는 프레임이 들어오는 포트를 눌러 <b>MAC 표</b>를 채워 보세요.",
      S=>lan(target(S),[],names,S.count+"줄 학습"),
      S=>explain((target(S)?chips(names[target(S)-1]+"의 입구","learn",ports):act("clear","다시 채우기"))+table(["출발 MAC","입구"],records(S)),
        S.wrong?"선이 시작되는 노트북의 번호를 다시 보세요.":target(S)?"도착 주소는 아직 적지 않아요.":"세 줄 완성! 이제 세 기기로 가는 길을 알아요.")),
    step("표 찾기","도착 주소로 출구를 찾아요",
      "D가 한 기기에 편지를 보내요. C는 3번, A는 1번, B는 2번으로 배웠어요. 이름을 바꾸며 선을 따라가 보세요.",
      S=>lan(4,[order[S.dest]],names,"표 조회"),
      S=>explain(choose(S,"dest","D가 보낼 곳",order.map(p=>names[p-1])), "도착 주소와 맞는 줄을 찾아 <b>"+order[S.dest]+"번</b>으로만 내보내요. D는 4번으로 배워요.")),
    step("같은 입구","왔던 길로 돌려보낼까요?",
      "1번 너머에 작은 스위치가 있어 A와 E가 함께 보여요. E도 1번으로 배웠어요. A가 E에게 보내면 이 스위치가 더 보낼 필요가 있을까요?",
      S=>lan(1,S.same?[2]:[],["A·E","B","C","D"],S.same?"전달":"걸러 냄"),
      S=>explain(choose(S,"same","A가 보낼 곳",["E","B"]),S.same?"B는 2번에 있어요. 입구와 다르니 전달해요.":"입구와 출구가 1번으로 같아요. 여기서는 더 보내지 않아요.")),
    step("자리 이동","이사 소식은 언제 알까요?",
      "A가 빈 4번으로 옮겼어요. 예전 표에는 A가 1번에 있어요. 선을 옮겨도 기존 기록이 남는 경우를 살펴봐요.",
      S=>lan(S.moved?4:0,[],[null,"B","C","A"],S.moved?"A → 4":"A → 1"),
      S=>explain(choose(S,"moved","새 자리에서",["아직 조용해요","A가 보내요"]),S.moved?"출발 A를 4번에서 봤어요. 기존 한 줄을 4번으로 고쳐요.":"아직 새 입구를 배우지 못해 표에는 1번이 남았어요.")),
    step("노화 시간","오래된 기록은 언제 지울까요?",
      "마지막으로 A가 보낸 뒤 정해 둔 시간이 지나면 그 줄을 지워요. 이 기한을 <b>노화 시간</b>이라고 해요.",
      S=>{const a=part("clock","timer",-135,0),b=sw("sw",110,0,{m:age(S)?"acc":"navy"});return {B:[a,b],L:[above(a,S.time+"초 경과"),under(b,age(S)?"A → 1":"빈 표")],W:[link(a,b)]};},
      S=>explain(pickN("기한","limit",[30,60,90],S.limit,"초")+slide(S,"time","지난 시간",0,100,"초",5),age(S)?S.limit+" − "+S.time+" = "+age(S)+"초 남았어요. A가 보내면 다시 세요.":"기한이 지나 A를 지웠어요. 다음에 A가 보내면 새로 배워요.")),
    step("표의 한도","빈자리가 없으면 어떻게 될까요?",
      "주소가 A부터 D까지 차례로 나타나요. 여기서는 표가 차면 새 주소를 건너뛰어요.",
      S=>strip(ports.slice(0,S.cap).map(i=>i<=S.seen?names[i-1]:"빈칸"),seq(Math.min(S.cap,S.seen),i=>i),"MAC 표"),
      S=>explain(pickN("표 크기","cap",ports,S.cap,"칸")+pickN("본 주소","seen",ports,S.seen,"개"),S.seen>S.cap?(S.seen-S.cap)+"개를 못 적었어요. 그 주소로 보낼 때 출구를 하나로 좁힐 수 없어요.":(S.cap-S.seen)+"칸 남았어요. 본 주소를 다 적었어요."),
      "표가 찼을 때 어떤 줄을 남길지는 장비와 설정에 따라 달라요.")
  ],[()=>[["배운 주소","0개"]],S=>[["채운 줄",S.count+" / 3"]],S=>[["출구",order[S.dest]+"번"]],S=>[["출력",S.same+"개"]],
    S=>[["A의 기록",S.moved?"4번":"1번"]],S=>[["남은 시간",age(S)+"초"]],S=>[["기록",Math.min(S.cap,S.seen)+"개"]]],
    {learn,clear:S=>{S.count=0;S.wrong=false;}});

  const paths=[[1,2,3],[4],[2]],senders=[4,2,4];
  const flood=lesson("unknown-flood","모르면 모두에게 보내요","같은 편지를 몇 장 복사할지 세어 봐요.","플러딩 유니캐스트 방송 브로드캐스트 포트 보안",
    {sent:0,input:1,broadcast:0,phase:0,ports:4,frames:2,max:2,group:0},[
    step("첫 편지","받는 자리를 모르면 복사해요",
      "이름은 아는데 자리를 모르면 각 줄에 쪽지를 돌려요. D가 B에게 보내지만 표에 B가 없어요. 이렇게 여러 길로 복사해 보내는 일을 <b>플러딩</b>이라고 해요.",
      S=>lan(S.sent?4:0,S.sent?others(4):[],names,"B 없음"),
      S=>explain(act("send",S.sent?"처음으로":"D에서 보내기"),S.sent?"1·2·3번에 한 장씩 가요. 보통 A와 C는 자기 주소가 아니라서 버려요.":"네 포트가 같은 동네에 있고, 전달할 수 있는 상태예요.")),
    step("입구 빼기","어느 선으로 들어왔나요?",
      "이번에는 표에 없는 다른 주소로 보내요. 원본이 온 쪽에는 사본을 돌려보내지 않아요. 입구를 바꾸며 빠지는 길을 찾아보세요.",
      S=>lan(S.input,others(S.input),names,"복사"),
      S=>explain(pickN("입구","input",ports,S.input,"번"),others(S.input).join("·")+"번으로 나가요. 출발 주소는 "+S.input+"번으로 배워요.")),
    step("방송 주소","받는 사람이 여럿일 때도 있어요",
      "학교 방송처럼 동네 전체를 부르는 <b>브로드캐스트</b> 주소는 FF:FF:FF:FF:FF:FF예요. 표에 없는 개인 주소와 비교해 보세요.",
      S=>lan(4,others(4),names,S.broadcast?"전체 방송":"B에게"),
      S=>explain(choose(S,"broadcast","도착 주소",["표에 없는 B","방송 주소"]),S.broadcast?"세 기기 다 수신 대상이에요. B를 이미 배웠어도 방송은 퍼져요.":"사본은 세 장이지만 받을 기기는 B 하나예요.")),
    step("답장","답장이 돌아오면 길을 배워요",
      "빈 표에서 시작해요. D의 첫 편지, B의 답장, D의 두 번째 편지를 차례로 골라 보세요.",
      S=>lan(senders[S.phase],paths[S.phase],names,S.phase?"D·B 학습":"D 학습"),
      S=>explain(choose(S,"phase","보내는 순서",["첫 편지","답장","두 번째"]),["D는 4번으로 배웠어요. B를 몰라 세 장을 보내요.","B가 2번에서 답해요. B를 배우고 D가 있는 4번으로만 보내요.","이제 B의 줄이 있어요. 처음보다 두 장 적은 한 장만 보내요."][S.phase])),
    step("사본 세기","포트가 늘면 몇 장이 나갈까요?",
      "같은 동네의 열린 포트만 세어요. 받는 기기가 계속 조용해서 표에 없다고 해 봐요.",
      S=>{const a=sw("sw",-145,0,{n:S.ports}),B=seq(S.ports-1,i=>part("pack","copy"+i,100,(i-(S.ports-2)/2)*85,{m:"sun",text:String(S.frames)}));return {B:[a,...B],L:[above(a,S.ports+"포트")],W:B.map(b=>wire(a,b,true))};},
      S=>explain(pickN("포트","ports",[4,5,6],S.ports,"개")+slide(S,"frames","들어온 프레임",1,10,"장"),"("+S.ports+" − 1) × "+S.frames+" = <b>"+((S.ports-1)*S.frames)+"장</b>이 나가요. 묶음마다 한 출구의 몫이에요.")),
    step("범위 좁히기","옆 동네에도 사본이 갈까요?",
      "포트가 네 개라도 한 동네에 속한 수가 중요해요. 1번에서 방송할 때 3·4번을 다른 동네로 나눠 보세요.",
      S=>lan(1,S.group?[2]:[2,3,4],S.group?["가","가","나","나"]:["가","가","가","가"],"가 방송"),
      S=>explain(choose(S,"group","동네 구분",["한 동네","두 동네"]),S.group?"같은 가 동네의 2번에만 가요.":"가 동네의 나머지 세 포트로 퍼져요.")),
    step("포트 보안","한 입구에 몇 자리까지 줄까요?",
      "정상 기기 두 대가 쓰는 입구예요. 낯선 주소 두 개가 뒤이어 보여요. 가짜 주소로 표가 차지 않게 <b>포트 보안</b>으로 한도를 정해요.",
      S=>strip(["A","B","?1","?2"],seq(S.max,i=>i),"허용 "+S.max+"개"),
      S=>explain(pickN("허용할 출발 주소","max",ports,S.max,"개"),S.max<2?"정상 기기 B도 막혀요.":S.max===2?"정상 두 대가 쓰고 낯선 두 주소는 막혀요.":"낯선 주소도 "+(S.max-2)+"개 들어와요."),
      "여기서는 한도를 넘긴 새 주소의 프레임을 버려요. 수만 제한하면 누가 먼저 왔는지가 중요해요. 허용 주소를 미리 정하기도 해요.")
  ],[S=>[["출력",S.sent*3+"장"]],S=>[["제외",S.input+"번"]],S=>[["수신 대상",S.broadcast?3:1]],S=>[["출력",paths[S.phase].length+"장"]],
    S=>[["총 사본",(S.ports-1)*S.frames+"장"]],S=>[["출력",S.group?1:3]],S=>[["차단",4-S.max+"개"]]],{send:S=>{S.sent^=1;}});

  const groups=S=>[10,S.b?20:10,S.c?20:10,20], local=S=>others(1).filter(p=>groups(S)[p-1]===10);
  const trunk=S=>{
    const a=sw("sw",-130,0), b=sw("peer",130,0), v=S.v?20:10;
    const B=[a,b],L=[above(a,"보내는 쪽"),under(b,"받는 쪽")],W=[wire(a,b,true)];
    [10,20].forEach((g,i)=>{
      const l=pc("left"+i,-285,(i?1:-1)*125,String(g)),r=pc("right"+i,285,(i?1:-1)*125,String(g));
      B.push(l,r);W.push(wire(l,a,v===g),wire(b,r,v===g));
    });
    return {B,L,W};
  };
  const tagged=S=>S.stage===1, length=S=>S.base+(tagged(S)?4:0);
  const vlan=lesson("vlan-tag","한 선 위 여러 동네","포트에 동네 번호를 붙이고 경계를 따라가요.","VLAN 802.1Q 접근 액세스 트렁크 태그 VID",
    {b:0,c:1,v:0,stage:0,base:100,vid:10,route:0,rows:0,error:0},[
    step("동네 나누기","같은 상자 안에 울타리를 쳐요",
      "한 학교에서도 반별로 방송을 나눌 수 있어요. 스위치 한 대에서 방송이 닿는 범위를 따로 나눈 것을 <b>가상 LAN(VLAN)</b>이라고 해요.",
      S=>lan(1,local(S),groups(S).map(String),"10 방송"),null,"화면 숫자는 동네 번호예요. 1번에서 보낸 방송은 같은 10번 동네인 2번까지 가요. 20번 동네에는 가지 않아요."),
    step("포트 배정","2번과 3번의 소속을 바꿔요",
      "1번은 VLAN 10, 4번은 VLAN 20에 두고 나머지를 정해 보세요. 1번 방송을 3번에만 보내려면 어떻게 할까요?",
      S=>lan(1,local(S),groups(S).map(String),"10 방송"),
      S=>explain(choose(S,"b","2번 소속",[10,20])+choose(S,"c","3번 소속",[10,20]),local(S).length?local(S).join("·")+"번으로 나가요."+(S.b&&!S.c?" 목표에 맞았어요.":""):"같은 동네에 다른 포트가 없어 내보내지 않아요.")),
    step("접근 포트","번호 없는 편지는 어느 동네일까요?",
      "기기 쪽 <b>접근 포트</b>는 보통 한 VLAN에 속해요. 노트북이 번호표 없이 보내면 스위치가 입구 설정을 보고 소속을 정해요.",
      S=>lan(S.v?3:1,[S.v?4:2],names,"VLAN "+(S.v?20:10)),
      S=>explain(choose(S,"v","방송이 들어온 곳",["1번 · 10","3번 · 20"]),(S.v?"4":"2")+"번으로 보낼 때도 노트북에는 번호표 없이 건네요.")),
    step("트렁크","스위치 사이 한 선을 같이 써요",
      "동네마다 선을 따로 놓지 않아도 돼요. 여러 VLAN을 실어 나르는 <b>트렁크 포트</b>에서 번호표로 동네를 구별해요.",
      trunk,S=>explain(choose(S,"v","한 선에 실을 방송",["VLAN 10","VLAN 20"]),"가운데 선을 건너도 오른쪽의 "+(S.v?20:10)+"번 동네로만 이어져요."),
      "이 예에서는 두 VLAN에 다 태그를 붙여요. 설정에 따라 특정 VLAN은 트렁크에서도 태그 없이 보낼 수 있어요."),
    step("태그 길이","번호표를 넣고 다시 빼요",
      "출발 주소 다음에 <b>802.1Q 태그</b> 4바이트를 끼워요. 이미 채움이 필요 없는 프레임을 따라가 보세요.",
      S=>strip(tagged(S)?["도착","출발","태그","종류","자료","FCS"]:fields,tagged(S)?[2]:[],length(S)+"바이트"),
      S=>explain(pickN("원래 길이","base",[100,1518],S.base,"바이트")+choose(S,"stage","위치",["입구","트렁크","출구"]),[S.base+"바이트로 들어와요.",S.base+" + 4 = "+length(S)+"바이트예요.",(S.base+4)+" − 4 = "+S.base+"바이트로 돌아와요."][S.stage]),
      "태그를 넣거나 빼면 검사할 비트도 바뀌어서 FCS를 다시 계산해요."),
    step("번호의 폭","12비트로 몇 동네를 나눌까요?",
      "태그 중 VLAN 번호에 쓰는 부분은 12비트예요. 각 자리에 0과 1을 넣으면 2의 12제곱 가지가 나와요.",
      S=>strip(bits(S.vid,12).match(/.{4}/g),[0,1,2],"번호 "+S.vid),
      S=>explain(pickN("번호","vid",[0,10,20,4094,4095],S.vid,""),S.vid===0?"0은 VLAN을 지정하지 않고 우선순위만 표시할 때 써요.":S.vid===4095?"4095는 예약된 값이에요.":"일반 VLAN에 쓸 수 있는 번호예요."),
      "4,096가지에서 0과 4,095를 빼면 4,094개예요. 장비가 한꺼번에 지원하는 수는 다를 수 있어요."),
    step("동네 건너기","다른 VLAN에는 누가 전해 줄까요?",
      "서로 다른 IP 네트워크인 두 동네 사이에는 <b>라우터</b> 역할이 필요해요. 스위치에 이 기능이 들어 있기도 해요.",
      S=>{const a=pc("pc1",-235,0,"10"),b=pc("pc4",235,0,"20"),m=sw("sw",0,0,{icon:S.route?"globe":"split",m:S.route?"violet":"acc"});return {B:[a,m,b],L:[under(m,S.route?"라우터":"스위치")],W:[wire(a,m,true),wire(m,b,S.route)]};},
      S=>explain(choose(S,"route","가운데 장비",["스위치만","라우터 설정"]),S.route?"라우터가 IP 목적지를 보고 20번 동네에 맞는 새 봉투에 담아요.":"10번 동네의 방송은 20번 동네로 퍼지지 않아요.")),
    step("두 주소록","같은 MAC도 따로 적어요",
      "두 동네에 같은 주소 A가 있어요. VLAN 10부터 A의 입구를 적어 보세요.",
      S=>lan([1,3,0][S.rows],[],["10·A","10·B","20·A","20·C"],S.rows+"줄"),
      S=>explain((S.rows<2?chips("VLAN "+(S.rows?20:10)+"의 A","write",ports):act("again","다시 쓰기"))+table(["VLAN","MAC","포트"],[[10,"A",1],[20,"A",3]].slice(0,S.rows)),
        S.error?"해당 동네의 A에서 오는 선을 보세요.":S.rows===2?"VLAN과 MAC을 함께 찾으니 두 줄이 섞이지 않아요.":"A가 보낸 프레임의 입구를 고르세요."))
  ],[()=>[["동네","2개"]],S=>[["출구",local(S).length+"개"]],S=>[["소속",S.v?20:10]],S=>[["태그",S.v?20:10]],S=>[["크기",length(S)+"바이트"]],
    ()=>[["사용 가능",num(2**12-2)+"개"]],S=>[["동네 사이",S.route?"연결":"분리"]],S=>[["기록",S.rows+"줄"]]],
    {write:(S,v)=>{S.error=+v!==[1,3][S.rows];if(!S.error) S.rows++;},again:S=>{S.rows=0;S.error=0;}});

  // A에서 방송을 한 번 시작해, 직전에 들어온 선을 제외한 각 선으로 복사해요.
  const storm=S=>{
    const edges=[[0,1],[1,2],[2,0]];
    if(S.extra) edges.push([0,1]);
    let wave=[[0,-1]],total=0;
    for(let t=0;t<S.round;t++){
      const next=[];
      for(const [node,via] of wave) edges.forEach(([a,b],i)=>{
        if(i!==via&&(node===a||node===b)) next.push([node===a?b:a,i]);
      });
      wave=next;
      total+=wave.length;
    }
    return {total,last:wave.length};
  };
  const ids=S=>[S.number,20,30], root=S=>names[ids(S).indexOf(Math.min(...ids(S)))];
  // A가 뿌리인 비용 실습. AB=2, BC=3, AC는 2 또는 4 또는 6.
  const blocked=S=>S.cost>2+3?2:1;
  const triangle=({closed=true,extra=false,stop=-1,cut=false,labels=names,busy=false,rootName="",running=true,density=1}={})=>{
    const points=[[-200,110],[-145,-160],[200,-110]];
    const B=points.map(([x,y],i)=>sw("sw"+i,x,y,
      {st:busy?"busy":"ok",m:names[i]===rootName?"sun":"acc"}));
    const L=B.map((b,i)=>(i===1?above:under)(b,labels[i]));
    const W=[];
    [[0,1],[1,2],[2,0],[0,1]].forEach(([a,b],i)=>{
      if((i===2&&!closed)||(i===3&&!extra)||(i===0&&cut)) return;
      const off=i===3?24:i===0&&extra?-24:0;
      const path=shift=>{
        const [x,y]=points[a],dx=points[b][0]-x,dy=points[b][1]-y;
        const inset=Math.min(68/Math.abs(dx),45/Math.abs(dy));
        return [inset,1-inset].map(t=>[x+t*dx+(i===1?0:shift),y+t*dy+(i===1?shift:0),3]);
      };
      if(i===stop){ W.push({p:path(0),tone:"bad"});return; }
      const back=cut||(i===2&&stop===1);
      W.push({p:back?path(off).reverse():path(off),tone:"road",flow:running?go2(busy?1:2,"sun",density):null});
      if(busy) W.push({p:path(off+9).reverse(),tone:"road",flow:go2(1.3,"sun",density)});
    });
    return {B,L,W};
  };
  const loop=lesson("loop-stp","고리가 생기면 폭풍이 나요","여분의 선은 남겨 두고 도는 길만 막아요.","루프 방송 폭풍 STP 스패닝 트리 뿌리 비용 TTL",
    {closed:0,round:3,extra:0,number:10,cost:4,cut:0,protect:0},[
    step("여분의 선","한 가닥 더 이으면 든든할까요?",
      "산책로에 지름길을 내듯 A와 C를 바로 이어요. 돌아갈 길이 생기지만 방송이 한 바퀴 돌아 출발점에 올 수도 있어요.",
      S=>triangle({closed:S.closed,busy:S.closed}),
      S=>explain(act("join",S.closed?"A와 C 떼기":"A와 C 잇기"),S.closed?"A에서 양쪽으로 보낸 방송이 고리를 돌아와요.":"A에서 B를 거쳐 C로 가면 거기서 길이 끝나요.")),
    step("끝없는 순환","한 바퀴 돌았다는 표시가 없어요",
      "회전문에 들어간 쪽지처럼 방송이 돌아요. 이더넷 머리에는 지날 때마다 줄어드는 <b>수명 값(TTL)</b>이 없어요. 다른 입구로 돌아온 사본도 다시 퍼져요.",
      ()=>triangle({busy:true}),null,"안에 IP 패킷이 있어도 보통 스위치는 같은 동네 안에서 전달할 때 그 안의 TTL을 줄이지 않아요."),
    step("폭풍 세기","누적 장수와 이번 장수를 나눠 봐요",
      "A의 방송이 한 차례에 선 하나씩 건너요. A와 B를 한 선 더 이으면 사본이 갈라져 <b>방송 폭풍</b>이 커져요.",
      S=>triangle({extra:S.extra,busy:true,density:Math.min(6,Math.ceil(storm(S).last/2))}),
      S=>explain(choose(S,"extra","보호 기능이 없는 연결",["삼각형","A·B 한 선 추가"])+slide(S,"round","전달 차례",1,8,"회"),
        "이번에 "+storm(S).last+"장 늘어 누적 "+storm(S).total+"장이에요. "+(S.extra?"갈림길에서 더 복사돼요.":"삼각형만 있으면 매번 두 장씩 늘어요.")),
      "손실 없이 스위치 사이 전송만 세요. 움직임은 방향과 혼잡을 나타내요."),
    step("나무 모양","선은 두고 고리만 열어요",
      "나무는 가지가 갈라져도 다시 만나지 않아요. <b>스패닝 트리 프로토콜(STP)</b>은 여분의 포트에서 자료 전달을 막아 이런 길을 만들어요.",
      S=>triangle({busy:!S.protect,stop:S.protect?1:-1}),
      S=>explain(choose(S,"protect","STP",["끄기","계산 완료"]),S.protect?"B와 C 사이 빨간 길은 쉬어요. A에서 양쪽으로 한 번씩만 가요.":"세 길이 열려 방송이 계속 돌아요.")),
    step("뿌리 고르기","가장 작은 번호가 기준이에요",
      "나무의 시작점인 <b>뿌리 스위치</b>를 먼저 정해요. 장비끼리 비교하는 브리지 ID를 작은 숫자로 줄였어요. B는 20, C는 30이에요.",
      S=>triangle({labels:ids(S).map((v,i)=>names[i]+" · "+v),rootName:root(S),running:false}),
      S=>explain(pickN("A의 번호","number",[10,25,40],S.number,""),ids(S).join(", ")+" 중 가장 작은 값은 "+Math.min(...ids(S))+"이에요. "+root(S)+"가 뿌리예요."),
      "실제 브리지 ID는 우선순위와 주소 등을 담아요. 우선순위 조건이 같으면 더 작은 MAC 주소가 앞서요."),
    step("길 비용","C에서 뿌리까지 더 싼 길은요?",
      "A가 뿌리예요. A와 B 사이는 비용 2, B와 C 사이는 3이에요. C에서 A까지 곧장 가는 비용을 바꿔 보세요. B의 번호가 C보다 작아요.",
      S=>triangle({stop:blocked(S),rootName:"A",labels:["A · 뿌리","B · 비용 2","C · 비용 "+Math.min(S.cost,5)]}),
      S=>explain(pickN("C에서 A로 바로 가는 비용","cost",[2,4,6],S.cost,""),"B를 거치면 3 + 2 = 5예요. "+(blocked(S)===2?"그래서 C는 B로 가고 A 쪽 포트를 막아요.":"직행이 더 싸요. C는 B 쪽 포트를 막아요.")),
      "B와 C 사이에서는 뿌리까지 비용이 작은 쪽이 전달을 맡아요. 여기서 둘 다 2이면 번호가 작은 B가 맡아요."),
    step("선 끊기","쉬던 포트가 길을 이어 줘요",
      "A에서 C까지 비용은 4예요. C가 B 쪽을 막은 상태에서 A와 B 사이를 끊고, STP가 다시 계산한 결과를 보세요.",
      S=>triangle({cut:S.cut,stop:S.cut?-1:1,rootName:"A",labels:["A · 뿌리","B · 비용 "+(S.cut?7:2),"C · 비용 4"]}),
      S=>explain(act("breakLink",S.cut?"A와 B 다시 잇기":"A와 B 끊기"),S.cut?"C의 포트가 열려요. B에서 C를 거쳐 A까지 비용은 3 + 4 = 7이에요.":"B에서 A로 곧장 가면 비용은 2예요. 빨간 길은 대기해요."),
      "고장을 알아차리고 새 길을 여는 동안 통신이 잠깐 끊길 수 있어요. 여기서는 계산이 끝난 모습을 보여 줘요.")
  ],[S=>[["연결",2+S.closed+"개"]],()=>[["순환","계속"]],S=>[["이번 증가","+"+storm(S).last+"장"],["누적",storm(S).total+"장"]],
    S=>[["전달 경로",3-S.protect+"개"]],S=>[["뿌리",root(S)]],S=>[["C의 비용",Math.min(5,S.cost)]],S=>[["B의 비용",S.cut?7:2]]],
    {join:S=>{S.closed^=1;},breakLink:S=>{S.cut^=1;}});
  return [frame,macLesson,flood,vlan,loop];
})();
