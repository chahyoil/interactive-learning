"use strict";
const [ASPATH,BESTPATH,BGPPOL,HIJACK,ECMP,FLOWHASH]=(()=>{
  // 계산 결과 하나로 그림과 풀이, 계기판을 함께 만들어요.
  function lesson(id,title,sub,key,defaults,steps,legend=SIM){
    return {id,title,sub,key,legend,init:()=>({step:0,...defaults}),
      goals:steps.map(({n},i)=>[n,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  function step(n,h,b,render,r="",legend=SIM){
    return {n,h,b:"<p>"+b+"</p>",r,legend,k:"직접 해보기",
      c:S=>render(S).html,scene:S=>render(S).scene,hud:S=>render(S).hud};
  }
  const view=(controls,answer,scene,label,value)=>({
    html:ctl(controls)+"<p>"+answer+"</p>",scene,hud:[[label,String(value),1]]
  });
  const choose=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const slide=(S,k,label,min,max,unit="",by=1)=>range(label,k,S[k],min,max,by,S[k]+unit,min+unit,max+unit);
  const letters="ABCDE";
  function chain(names,focus,arts=[],bad=false,hit){
    const B=names.map((name,i)=>part(arts[i]||"hub","station"+i,(i-(names.length-1)/2)*190,0,
      {m:i===focus?"sun":"acc",st:i===focus&&bad?"bad":"ok",hit:i===focus?hit:null}));
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,names[i],{tone:i===focus?(bad?"bad":"sun"):"mute"})),
      W:B.slice(1).map((b,i)=>link(B[i],b,{flow:i<focus?go2(1.4):null}))};
  }
  // 0은 빈 길, 음수는 끊어진 길이에요.
  function fan(names,loads,source="출발",art="hub",reverse=false,toggle){
    const a=part("hub","root",-265,0),B=[a],L=[under(a,source)],W=[];
    names.forEach((name,i)=>{
      const y=(i-(names.length-1)/2)*132,v=loads[i];
      const b=part(art,"lane"+i,80,y,{m:v>0?"acc":"navy",st:v<0?"off":"ok",hit:toggle});
      B.push(b);
      L.push({id:"tag"+i,x:189,y:y-74,z:26,dy:0,text:name,tone:v<0?"bad":v?"":"mute"});
      W.push(link(a,b,{at:-130,back:reverse,flow:v>0?go2(1.9-Math.min(1,v/10),"sun",Math.min(5,Math.ceil(v))):null}));
    });
    return {B,L,W};
  }
  function cards(rows,best,hit){
    const B=rows.map(([top,face],i)=>{
      const t=i-(rows.length-1)/2;
      return {id:"card"+i,x:t*136-69,y:-t*84-34,z:0,w:138,d:68,h:i===best?102:70,
        face,top,fs:18,tone:i===best?"acc":"",hit:hit?hit(i):null};
    });
    return {B,L:B.map((b,i)=>under(b,letters[i],{tone:i===best?"sun":"mute"}))};
  }
  const as=i=>String(64496+i);
  const path=n=>seq(n,i=>as(n-i-1));
  const ASPATH=lesson("as-path","경로에 도장 찍기","경로 카드의 도장을 거꾸로 읽어 봐요.","BGP AS_PATH 자치 시스템 고리 eBGP iBGP 광고",
    {owner:0,pass:0,len:3,loop:0,extra:0,out:0,accept:0},[
    step("망의 이름","한 조직에 도장 하나씩","여권에 나라별 도장이 찍히듯, net 앱 BGP 입문에서 만난 <b>자치 시스템(AS)</b>은 자기 규칙으로 길을 정하는 망이고 저마다 번호가 있어요.",S=>
      view(choose(S,"owner","어느 망의 도장일까요?","학교망","지역망","통신망"),
      "이 망의 라우터들은 AS "+as(S.owner)+"이라는 이름을 함께 써요.",
      chain(["학교 64496","지역 64497","통신 64498"],S.owner,["server","hub","tower"]),"AS 번호",as(S.owner)),"그림의 번호는 문서용이에요. 한 AS 안에도 라우터가 여럿 있을 수 있어요.",EX),
    step("카드 넘기기","새 도장은 맨 앞에 찍어요","학교가 192.0.2.0/24로 가는 길을 알려요. 바깥으로 넘길 때 자기 번호를 <b>AS_PATH</b> 앞에 붙여요. 카드를 눌러 보세요.",S=>{
      const names=["학교","지역","통신","받는 망"],n=S.pass,next=(n+1)%4,g=chain(names,n);
      g.L=g.B.map((b,i)=>under(b,names[i]));
      g.B.push({id:"route",x:g.B[n].x+52-108,y:-20,z:86,w:216,d:40,h:53,fs:18,face:path(n).join(" ")||"빈 카드",tone:"sun",hit:["pass",next]});
      return view(picks("넘긴 횟수","pass",["처음","한 번","두 번","세 번"],n),
        n?"방금 보낸 AS "+as(n-1)+"이 맨 왼쪽에 있어요.":"아직 학교 안이라 도장이 없어요.",g,"도장",n+"개");
    }),
    step("길이 재기","번호 칸을 하나씩 세요","도장이 찍힌 칸 수가 여기서 쓰는 <b>경로 길이</b>예요. 가장 오른쪽에서 처음 알린 망을 찾아보세요.",S=>
      view(slide(S,"len","도장 수",1,4),path(S.len).join(" ← ")+"<br>길이는 "+S.len+", 시작은 AS 64496이에요.",
        chain(path(S.len),0,Array(S.len).fill("doc")),"경로 길이",S.len),"한 망 안의 라우터 수나 선의 길이는 세지 않아요. 짧은 경로가 더 빠르다는 보장은 없어요."),
    step("고리 찾기","내 도장이 돌아왔나요?","AS 64497에서 받은 카드를 살펴봐요. 내 번호가 이미 있으면 같은 망으로 되돌아가는 <b>고리</b>가 생길 수 있어요.",S=>{
      const p=["64499",S.loop?"64497":"64498","64496"],bad=p.includes("64497");
      return view(choose(S,"loop","받은 카드","다른 망만","내 번호 포함"),p.join(" · ")+(bad?" 속에 내 번호가 있어 버려요.":"에는 내 번호가 없어 이 검사를 통과해요."),
        chain(["받은 카드","내 번호 검사",bad?"거절":"후보 표"],bad?1:2,["doc","breaker","drawers"],bad),"판정",bad?"고리 위험":"통과");
    }),
    step("도장 더 찍기","길어 보이면 덜 고를까요?","같은 번호를 더 붙이는 걸 <b>프리펜딩</b>이라고 해요. 다른 조건은 같고 길이가 같으면 A를 골라요.",S=>{
      const n=S.extra+2,w=n<=3?0:1;
      return view(slide(S,"extra","A에 64496 추가",0,3,"번"),"A는 64497 "+Array(n-1).fill("64496").join(" ")+"예요. B는 세 칸이라 "+letters[w]+"를 골라요.",
        cards([["A",n+"칸"],["B","3칸"]],w),"선택",letters[w]);
    },"상대가 먼저 따지는 선호도가 다르면 도장을 더 찍어도 길이 바뀌지 않을 수 있어요."),
    step("망의 경계","안에서 넘길 때도 찍을까요?","같은 망 안의 이웃과는 <b>iBGP</b>, 다른 망과는 <b>eBGP</b>로 길을 나눠요. 64497이 받은 카드에는 64496이 있어요.",S=>
      view(choose(S,"out","다음 이웃","같은 AS","다른 AS"),S.out?"바깥으로 보내서 64497을 앞에 붙여요.":"안에서 전할 때는 번호를 그대로 둬요.",
      chain(["64497",S.out?"64497 64496":"64496",S.out?"64498":"64497"],2,["hub","mail","hub"]),"대화 방식",S.out?"eBGP":"iBGP"),"바깥에서 배운 길을 전달하는 예예요. 안쪽 이웃에게 배운 길을 다른 안쪽 이웃에게 다시 주는 데는 제약이 있어요."),
    step("받는 쪽 표","알린 길이 표에 남을까요?","길이 있다고 알리는 소식이 <b>경로 광고</b>예요. 받는 쪽은 광고를 검사한 뒤 쓸 길을 정해요.",S=>
      view(choose(S,"accept","192.0.2.0/24 한 건","받기","거절"),S.accept?"광고는 왔지만 후보 표가 비었어요.":"후보 표에 ‘192.0.2.0/24 → AS 64497’이 남아요.",
        chain(["광고","필터","후보 "+(1-S.accept)+"건"],2-S.accept,["mail","breaker","drawers"],!!S.accept),"후보",1-S.accept+"건"),"후보가 여럿이면 다음 단계에서 비교해요. 실제 전송 표에는 선택한 길의 다음 목적지를 적어요.")
  ]);

  // 앞 항목이 같을 때만 다음 항목으로 내려가요.
  const criteria=["선호도","길이","출처","MED","이웃","내부 비용","장비 ID"];
  function rank(rows){
    const score=r=>[-r[0],...r.slice(1)];
    let left=rows.map((_,i)=>i),reason="";
    for(let j=0;j<criteria.length;j++){
      const best=Math.min(...left.map(i=>score(rows[i])[j]));
      left=left.filter(i=>score(rows[i])[j]===best);
      if(left.length===1){ reason=criteria[j]; break; }
    }
    return [left[0],reason];
  }
  const duel=(n,h,b,k,label,opts,col,base,r)=>step(n,h,b,S=>{
    const rows=base.map(a=>a.slice());
    rows[0][col]=S[k];
    const [w,why]=rank(rows);
    const fmt=v=>opts?opts[v]:String(v);
    return view(opts?choose(S,k,label,...opts):slide(S,k,label,...(col===0?[50,150,"",10]:col===1?[1,5]:col===3?[0,60,"",10]:[1,9])),
      "A "+fmt(S[k])+", B "+fmt(rows[1][col])+". <b>"+why+"</b>에서 "+letters[w]+"가 앞서요.",
      cards(rows.map((a,i)=>[letters[i]+" · "+criteria[col],fmt(a[col])]),w),"고른 길",letters[w]);
  },r);
  const pair=[[100,2,0,30,0,5,1],[100,2,0,30,0,5,2]];
  const BESTPATH=lesson("bgp-best","여러 길 중 하나 고르기","같은 주소로 가는 카드의 동점을 풀어요.","LOCAL_PREF AS_PATH ORIGIN MED eBGP 동점",
    {round:0,pref:80,size:4,origin:1,med:50,inside:1,cost:7,guess:-1},[
    step("비교 순서","앞에서 갈리면 거기서 끝나요","달리기 예선처럼 동점인 카드만 다음으로 가요. <b>선호도 → 경로 길이 → 출처 → MED → …</b> 보통 이 순서예요, 벤더마다 조금 달라요.",S=>{
      const n=S.round;
      return view(choose(S,"round","비교할 항목","선호도","길이","출처","MED"),
        ["큰 값부터 봐요.","선호도가 같으면 짧은 쪽이에요.","길이도 같으면 출처 표시를 봐요.","앞이 같고 같은 이웃 AS에서 왔다면 작은 값을 골라요."][n],
        chain(criteria.slice(0,4),n,Array(4).fill("doc")),"비교",n+1+"번째");
    },"같은 접두사의 쓸 수 있는 길끼리 비교해요. 여기서는 장비별 추가 조건은 같다고 봐요.",EX),
    duel("선호도","우리 망이 먼저 쓸 길을 정해요","<b>LOCAL_PREF</b>는 큰 값이 좋아요. A는 네 칸, B는 두 칸이에요. A가 길어도 이기게 해 보세요.","pref","A 선호도",null,0,[[100,4,...pair[0].slice(2)],pair[1]],"이 값은 우리 망 안에서 쓰는 선택 기준이에요."),
    duel("칸 수","도장이 몇 칸인지 겨뤄요","두 길의 선호도는 100이에요. A의 도장을 바꿔 두 칸인 B와 비교해요. 끝까지 같으면 여기선 장비 ID가 작은 A가 이겨요.","size","A 길이",null,1,pair),
    duel("출처 표시","경로가 어떻게 생겼나요?","<b>ORIGIN</b>은 처음 길을 넣은 방식을 나타내요. IGP, EGP, 불완전 순으로 앞서요. B는 EGP예요.","origin","A 출처",["IGP","EGP","불완전"],2,[pair[0],[100,2,1,30,0,5,2]],"여기서 EGP는 옛 프로토콜 표시예요. 번호 목록 끝의 출발 AS와는 다른 정보예요."),
    duel("입구 부탁","이쪽 문으로 들어와 주세요","같은 이웃 AS가 두 입구에 <b>MED</b>를 적었어요. 앞 조건이 같으면 작은 값이 앞서요. B는 30이에요.","med","A MED",null,3,pair,"상대가 이 부탁을 얼마나 따를지는 상대 정책에 달려 있어요."),
    duel("이웃 비교","누구에게 직접 들었나요?","MED까지 같아요. 여기선 안쪽 이웃에게 전해 들은 길보다 바깥 이웃에게 직접 들은 길을 먼저 써요. B는 바깥이에요.","inside","A 이웃",["바깥","안쪽"],4,pair),
    duel("동점 풀기","다음 지점까지 비용을 봐요","둘 다 안쪽에서 들었어요. 다음 지점까지 내부 비용이 작은 쪽을 써요. 비용도 같다면 여기선 장비 ID가 작은 A예요.","cost","A 내부 비용",null,5,pair.map(a=>[...a.slice(0,4),1,...a.slice(5)]),"마지막 비교에서는 경로를 배운 시각이나 이웃 주소를 보기도 해요."),
    step("다섯 후보","남을 카드를 직접 골라요","위는 선호도, 앞면은 길이와 MED예요. 출처와 이웃 AS는 같아요. 카드를 눌러 한 장을 골라 보세요.",S=>{
      const rows=[[90,1,0,5],[120,3,0,5],[120,2,0,30],[120,2,0,10],[110,2,0,0]],w=rank(rows)[0];
      return view(choose(S,"guess","내 선택",...letters),S.guess<0?"선호도가 가장 큰 세 장부터 찾아요.":S.guess===w?"맞아요. C와 D가 두 칸이고 D의 MED가 더 작아요.":"먼저 120만 남기고 짧은 길끼리 MED를 비교해요.",
      cards(rows.map(a=>["선호 "+a[0],a[1]+"칸 · "+a[3]]),S.guess,i=>["guess",i]),"내 선택",letters[S.guess]||"미정");
    })
  ]);
  const roles=["고객","동료","공급자"];
  const relation=(S,k,label)=>choose(S,k,label,...roles);
  const BGPPOL=lesson("bgp-policy","누구에게 무엇을 알릴까","이웃과 맺은 약속에 따라 광고를 골라요.","피어링 공급자 고객 필터 선호도 인바운드 접두사",
    {role:0,gb:40,from:1,to:2,local:80,split:0,half:0,mistake:1},[
    step("세 이웃","누가 통행료를 내나요?","유료 도로처럼 망 사이에도 요금을 두고 맺은 약속이 있어요. 여기선 <b>동료</b>끼리 서로 요금을 받지 않아요.",S=>
      view(relation(S,"role","이웃 관계"),["고객이 우리에게 돈을 내고 다른 망으로 가요.","서로 자기 망과 고객 망으로 가는 길을 나눠요.","우리가 돈을 내고 더 넓은 인터넷으로 가요."][S.role],
        fan(roles,roles.map((_,i)=>+(i===S.role)),"우리 망","tower"),"이웃",roles[S.role]),"같은 두 망도 지역이나 계약에 따라 다른 관계를 맺을 수 있어요.",EX),
    step("통행료","같은 양을 보내도 값이 달라요","같은 목적지에 동료와 공급자를 통해 갈 수 있어요. 예시 계약에서 공급자 요금은 1GB에 30원이에요.",S=>
      view(slide(S,"gb","보낼 양",10,100,"GB",10),"동료는 0원, 공급자는 "+S.gb+" × 30 = <b>"+num(30*S.gb)+"원</b>이에요.",
        fan(["동료 0원","공급자 "+num(30*S.gb)+"원"],[1,S.gb/10],"비용 비교","server"),"차액",num(30*S.gb)+"원"),"회선 유지비는 뺐어요. 실제 계약에서는 일정 기간의 전송 속도를 기준으로 요금을 정하기도 해요."),
    step("광고 거르기","남의 짐을 공짜로 나를까요?","우리 <b>내보내기 필터</b>는 고객에게 배운 길은 널리 알려요. 동료나 공급자에게 배운 길은 고객에게만 알려요.",S=>{
      const ok=!S.from||!S.to;
      return view(relation(S,"from","배운 곳")+GAP+relation(S,"to","보낼 다른 이웃"),ok?"약속에 맞아 광고를 보내요.":"두 이웃 사이의 짐까지 맡게 돼서 광고를 막아요.",
        chain([roles[S.from],"필터",roles[S.to]],ok?2:1,["mail","breaker","hub"],!ok),"광고",ok?"허용":"차단");
    },"서로 다른 이웃 사이에서 한 길을 전달하는 예예요. 계약이 달라지면 규칙도 달라져요."),
    step("고객 우대","나가는 길을 바꿔 봐요","고객과 동료가 같은 주소를 알려 줬어요. 고객 길은 세 칸, 동료 길은 두 칸이에요. 고객이 앞서게 해 보세요.",S=>{
      const w=+(S.local<=100);
      return view(slide(S,"local","고객 선호도",60,160,"",10),w?"동료가 앞서요. 선호도가 같아도 동료 길이 짧아요.":"고객 선호도가 100보다 커서 길어도 먼저 써요.",
        cards([["고객",String(S.local)],["동료","100"]],w),"출구",roles[w]);
    }),
    step("두 입구","들어오는 짐을 나누고 싶어요","학교는 192.0.2.0/24, 도서관은 198.51.100.0/24를 써요. 공급자 두 곳에 어느 길을 알릴지 정해요.",S=>
      view(choose(S,"split","광고 방식","둘 다 양쪽에","한 곳씩"),S.split?"가에는 학교만, 나에는 도서관만 알려요. 한 입구가 끊기면 다른 쪽 광고가 필요해요.":"두 곳 다 두 길을 알아요. 어느 입구로 올지는 밖에서 골라요.",
        fan(S.split?["가 · 학교","나 · 도서관"]:["가 · 두 길","나 · 두 길"],S.split?[1,1]:[2,2],"광고","tower"),"광고 합계",S.split?2:4),"이 그림의 점은 광고예요. 실제로 들어오는 데이터는 반대 방향으로 와요."),
    step("주소 쪼개기","더 좁은 범위부터 찾아요","192.0.2.0/24 전체는 가로, 앞 절반인 192.0.2.0/25는 나로 가요. 둘 다 표에 있다면 더 긴 <b>접두사</b>가 먼저예요.",S=>
      view(choose(S,"half","목적지","192.0.2.8","192.0.2.180"),S.half?"180은 0~127 밖이라 가로 가요.":"8은 두 범위에 들어가 더 구체적인 나로 가요.",
        fan(["가 /24","나 /25"],[S.half,1-S.half]),"일치 길이",S.half?"/24":"/25"),"망 안의 표로 보는 예예요. 인터넷에서는 IPv4 /24보다 긴 광고를 거르는 곳이 많아요."),
    step("실수 찾기","새어 나간 길을 거둬요","공급자에게 배운 길을 고객과 동료에게 보내고 있어요. 고객 광고는 살리고 약속을 어긴 광고만 끄세요.",S=>
      view(choose(S,"mistake","광고를 남길 곳","고객만","둘 다","동료만"),["고쳤어요. 고객에게만 전달해요.","동료에게도 길이 새고 있어요.","고객 길이 사라졌고 동료에게 계속 새요."][S.mistake],
        fan(["고객","동료"],[+(S.mistake!==2),+!!S.mistake],"광고","mail"),"위반",+!!S.mistake+"건"))
  ]);

  const HIJACK=lesson("route-leak","잘못된 광고와 막는 법","받은 광고를 검사해 엉뚱한 길을 걸러요.","하이재킹 경로 누출 RPKI ROA 최대 길이 필터",
    {sample:0,specific:0,kind:0,proof:0,bits:24,count:3,guard:0},[
    step("잘못된 길","표지판을 잘못 믿으면요?","택배가 엉뚱한 창고에 도착했어요. 권한 없는 망이 주소의 출발지로 알려져 짐이 그쪽으로 쏠리는 일을 <b>하이재킹</b>이라고 해요.",S=>
      view(choose(S,"sample","수신 기록 재생","정상만","오류 사례 추가"),S.sample?"이 기록에선 잘못된 길이 뽑혀 짐이 사라졌어요.":"원래 목적지로 짐이 도착해요.",
        fan(["원래 망","잘못된 망"],[1-S.sample,S.sample],"전송","server"),"도착",S.sample?"엉뚱한 곳":"원래 망"),"잘못된 광고가 들어와도 선택되지 않을 수 있어요. 실수로 생긴 경우에도 피해가 나요.",EX),
    step("범위 비교","표에 남은 길부터 확인해요","/16 안의 /24처럼 범위가 겹치면 더 구체적인 길이 먼저예요. 연습 표에서 203.0.113.7을 찾아요.",S=>
      view(choose(S,"specific","검사 뒤 남은 범위","/24만","/24와 앞쪽 /25"),S.specific?"203.0.113.0/25에도 들어가 /25를 따라가요.":"203.0.113.0/24만 맞아요.",
        cards(S.specific?[["/24","256개"],["/25","128개"]]:[["/24","256개"]],S.specific),"일치",S.specific?"/25":"/24"),"서로 다른 범위는 따로 표에 올라갈 수 있어요. 전송할 때 주소의 앞 비트가 가장 많이 맞는 길을 써요."),
    step("두 가지 오류","출발지와 전달 약속을 나눠 봐요","원래 망 번호가 맞아도 약속을 어기고 다른 이웃에게 길을 알릴 수 있어요. 이걸 <b>경로 누출</b>이라고 해요.",S=>
      view(choose(S,"kind","사고 기록","전달 약속 위반","무단 출발지"),S.kind?"하이재킹 사례예요. 주소를 알릴 권한을 확인해요.":"누출 사례예요. 어느 이웃에게 보냈는지 살펴요.",
        chain(["출발지","전달","수신"],S.kind?0:1,["server","hub","drawers"],true),"의심 지점",S.kind?"출발지":"전달"),"두 문제가 함께 생길 수도 있어요. 출발지 확인만으로는 전달 약속까지 알 수 없어요.",EX),
    step("권한 확인","허가표에 있는 번호인가요?","<b>RPKI</b>로 확인한 허가표(ROA)에 192.0.2.0/24를 알릴 AS가 64496이라고 적혀 있어요.",S=>{
      const result=["유효","무효","정보 없음"][S.proof];
      return view(choose(S,"proof","같은 /24의 출발 AS","64496","64497","허가표 없음"),["번호가 맞아요. 경로 전체를 보증하지는 않아요.","허가한 번호와 달라요. 이 광고를 걸러요.","덮는 허가표가 없어 판단을 보류해요."][S.proof],
        chain(["광고","권한 대조",result],S.proof?1:2,["doc","safe","monitor"],S.proof===1),"검증",result);
    },"실제로는 범위를 덮는 허가 기록 중 하나라도 번호와 길이가 맞으면 유효해요."),
    step("최대 길이","번호가 맞아도 길이를 봐요","AS 64496에 192.0.2.0/24를 허가했어요. 허가표의 <b>최대 길이</b>는 25예요. 앞부분을 더 잘게 나눠도 될까요?",S=>{
      const ok=S.bits<=25;
      return view(slide(S,"bits","받은 접두사 길이",24,27,"비트"),"192.0.2.0/"+S.bits+(ok?"는 허용 범위예요.":"는 25비트를 넘어 무효예요."),
        cards([["허용 상한","/25"],["받은 길","/"+S.bits]],ok?1:0),"판정",ok?"유효":"무효");
    },"다른 허가 기록이 없는 예예요. 최대 길이를 생략하면 적힌 접두사와 같은 길이만 허용해요."),
    step("개수 제한","봉투 수도 내용도 검사해요","고객별로 받을 접두사를 세 개까지로 정했어요. 허용 목록 밖의 광고 한 건을 먼저 거른 뒤 남은 수를 세요.",S=>{
      const n=S.count-1;
      return view(slide(S,"count","받은 수",1,7,"건"),S.count+" − 1 = "+n+"건. "+(n>3?"상한을 넘어서 경보를 울려요.":"상한 안이에요."),
        chain(["수신 "+S.count,"목록 검사","남은 수 "+n],2,["mail","breaker","drawers"],n>3),"상한 초과",Math.max(0,n-3)+"건");
    },"장비 설정에 따라 거르기 전의 수를 세기도 하고, 상한을 넘으면 연결을 끊기도 해요."),
    step("방어 점검","어느 검사에서 잡힐까요?","점검표를 따라가요. 출발 권한, 고객별 허용 목록과 전달 관계, 받은 수를 차례로 확인해요.",S=>
      view(choose(S,"guard","발견한 문제","권한 무효","관계 위반","수량 초과"),["무효 광고를 거르고 허가 기록을 대조해요.","번호가 맞아도 관계 필터로 누출을 막아요.","경보를 확인하고 늘어난 목록을 이웃과 대조해요."][S.guard],
        chain(["권한","관계","수량"],S.guard,["safe","breaker","drawers"],true),"점검",S.guard+1+"번째"),"정상 경로가 사라지지 않았는지 변경 전후의 표와 도달 여부도 비교해요.",EX)
  ]);
  const lanes=(v,unit="",source="분배")=>fan(v.map((x,i)=>i+"번 · "+x+unit),v,source);
  const distribution=(v,unit)=>{
    const B=chart(v,{sp:160,w:82,d:72,unit:175/Math.max(...v,1),tone:i=>i===argmax(v)?"sun":"acc"});
    return {B,L:B.flatMap((b,i)=>[above(b,v[i]+unit),under(b,i+"번")])};
  };
  const division=(S)=>{
    const {small:h,ways:n}=S,j=h%n;
    const answered=S.rem>=0&&S.rem<n;
    const g=fan(seq(n,i=>i+"번"),seq(n,i=>+(answered&&i===j)),"해시 "+h);
    g.B.slice(1).forEach((b,i)=>b.hit=["rem",i]);
    return view(slide(S,"small","해시 값",0,99)+pickN("길 수","ways",[2,3,4],n,"개")+GAP+
      picks("나머지는 얼마일까요?","rem",seq(n,String),S.rem),
      answered?(S.rem===j?"맞아요. ":"다시 나눠 봐요. ")+h+" = "+n+" × "+Math.floor(h/n)+" + <b>"+j+"</b>. "+j+"번 길로 가요.":h+" ÷ "+n+"의 나머지를 골라 보세요.",
      g,"선택",answered?j+"번":"미정");
  };
  const ECMP=lesson("ecmp","같은 값이면 나눠 가기","비용이 같은 길을 함께 써 봐요.","ECMP 대역폭 비용 가중치 다음 홉",
    {third:12,ways:3,small:17,rem:-1,loadA:14,speed:10,down:0,metric:9,dests:30,weight:2},[
    step("같은 비용","같은 값의 문을 여러 개 열어요","계산대처럼 여러 길을 함께 써요. 같은 목적지까지 최소 비용이 같은 길을 나눠 쓰는 방법이 <b>ECMP</b>예요.",S=>{
      const costs=[10,10,S.third],v=costs.map(x=>+(x===Math.min(...costs)));
      return view(slide(S,"third","세 번째 길 비용",8,12),"가장 작은 값은 "+Math.min(...costs)+"예요. 그 값인 길만 켜져요.",
        fan(costs.map(x=>"비용 "+x),v),"사용 중",v.filter(Boolean).length+"개");
    },"여기서 비용은 라우터가 매긴 점수예요. 같은 점수라도 속도는 다를 수 있어요."),
    step("속도 더하기","동시에 얼마나 보낼까요?","다른 곳에 병목이 없고 여러 흐름이 골고루 갈 때를 봐요. 각 길의 <b>대역폭</b>을 더하면 이론상 한도가 나와요.",S=>
      view(pickN("길 수","ways",[2,3,4],S.ways,"개")+GAP+pickN("길 하나","speed",[1,5,10],S.speed,"Gbps"),
        S.ways+" × "+S.speed+" = "+S.ways*S.speed+"Gbps예요. 한 흐름은 보통 한 길의 속도까지만 써요.",
        lanes(Array(S.ways).fill(S.speed),"G"),"합계",S.ways*S.speed+"Gbps")),
    step("한 길 선택","한 흐름은 한 길로 가요","흐름의 특징을 숫자로 바꾼 <b>해시 값</b>을 여기선 0~99로 줄였어요. 길 수로 나눈 나머지가 길 번호예요. 나머지가 같으면 같은 길로 가요.",division),
    step("한쪽 몰림","빈 길이 있어도 막혀요","한도 10Gbps인 두 길에 합쳐서 16Gbps가 와요. 첫 길로 가는 양을 바꿔 두 길 다 한도 안에 들게 해 보세요.",S=>{
      const a=S.loadA,b=16-a,over=Math.max(0,a-10,b-10);
      return view(slide(S,"loadA","첫 길에 몰린 양",0,16,"Gbps"),"둘째 길은 16 − "+a+" = "+b+"Gbps예요. "+(over?over+"Gbps가 한도를 넘어요.":"두 길 다 감당해요."),
        distribution([a,b],"Gbps"),"넘친 양",over+"Gbps");
    },"다른 길에 여유가 있어도 같은 흐름의 일부가 자동으로 옮겨 가는 건 아니에요."),
    step("고장 실험","남은 두 길로 보낼 수 있나요?","길마다 한도는 10Gbps예요. 작은 흐름을 합쳐 24Gbps가 고르게 와요. 마지막 길을 끊어 보세요.",S=>{
      const n=3-S.down,v=24/n;
      return view(choose(S,"down","마지막 길","연결","끊기"),"길마다 "+v+"Gbps를 보내려 해요. "+(v>10?"전체에서 4Gbps가 한도를 넘어요.":"길마다 2Gbps씩 남아요."),
        fan(["0번 · "+v+"G","1번 · "+v+"G",S.down?"끊김":"2번 · 8G"],[v,v,S.down?-1:v]),"남은 한도",10*n+"Gbps");
    },"고장을 알아채고 길을 다시 나눈 뒤예요. 실제로는 흐름이 고르게 나뉘지 않을 수 있어요."),
    step("비용 맞추기","한 점 차이도 살펴봐요","위쪽 길은 4 + 6, 아래쪽은 2에 조절한 값을 더해요. 두 길이 함께 켜지게 맞춰 보세요.",S=>{
      const x=S.metric+2;
      return view(slide(S,"metric","아래쪽 뒷구간",5,11),"2 + "+S.metric+" = "+x+". "+(x===10?"둘 다 10이라 함께 써요.":"지금은 싼 길 하나만 써요."),
        fan(["4 + 6 = 10","2 + "+S.metric+" = "+x],[+(10<=x),+(x<=10)]),"최소 비용",Math.min(10,x));
    }),
    step("표 크기","다음 칸을 몇 개 적을까요?","목적지마다 갈 수 있는 다음 지점을 하나씩 적어요. 같은 목록도 매번 새로 적는 표라고 해 봐요.",S=>
      view(slide(S,"dests","목적지",10,100,"개",10)+pickN("목적지마다","ways",[2,3,4],S.ways,"길"),
        S.dests+" × "+S.ways+" = "+S.dests*S.ways+"칸이에요. 길 하나일 때보다 "+S.dests*(S.ways-1)+"칸 늘었어요.",
        chain([S.dests+"곳",S.ways+"갈래",S.dests*S.ways+"칸"],2,["doc","hub","drawers"]),"다음 지점",S.dests*S.ways+"칸"),"같은 다음 지점 목록을 여러 목적지가 공유하면 공간을 아낄 수 있어요."),
    step("가중치","넓은 길에 더 많이 보내요","두 길이 10Gbps와 20Gbps예요. <b>가중치</b>로 같은 크기 흐름 120개의 목표 비율을 정해요.",S=>{
      const a=120/(1+S.weight);
      return view(slide(S,"weight","첫 길은 1, 둘째는",1,4),"첫 길 "+a+"개, 둘째 "+(120-a)+"개예요. "+(S.weight===2?"속도 비율과 맞아요.":"속도 비율은 1 대 2예요."),
        distribution([a,120-a],"개"),"둘째 몫",pct(1-a/120));
    },"가중 분배를 지원하는 장비에서 쓰는 방식이에요. 실제 흐름 수와 크기는 목표와 다를 수 있어요.")
  ]);

  const tuple=(port,proto="TCP")=>["192.0.2.8","198.51.100.9",port,443,proto];
  const digest=(port,seed=0,proto)=>hash([...tuple(port,proto),seed].join("|"))%100;
  const samples=(n,seed=0)=>seq(n,i=>digest(50000+i,seed));
  const counts=(a,n)=>seq(n,i=>a.filter(x=>x%n===i).length);
  const FLOWHASH=lesson("flow-hash","흐름 해시로 길 고르기","같은 대화는 같은 길에 담아 봐요.","해시 5튜플 나머지 흐름 분산 씨앗 순서",
    {mode:0,port:50000,proto:0,small:29,ways:4,rem:-1,heavy:0,more:2,seed:0,total:8},[
    step("도착 순서","두 번째 편지가 먼저 왔어요","한 대화에 속한 패킷 묶음을 <b>흐름</b>이라 해요. 0ms와 1ms에 한 장씩 보내요. 첫 길은 8ms, 둘째 길은 2ms 걸려요.",S=>{
      const t=1+(S.mode?8:2);
      return view(choose(S,"mode","길 배정","한 장씩 번갈아","같은 흐름끼리"),"첫 장은 8ms, 둘째는 "+t+"ms에 도착해요. "+(t<8?"순서가 바뀌어요.":"순서가 지켜져요."),
        fan(["첫 길 8ms","둘째 2ms"],S.mode?[2,0]:[1,1],"편지","mail"),"먼저 도착",t<8?"둘째":"첫째");
    },"system 앱의 로드 밸런서가 받을 서버를 나눴다면 여기서는 패킷이 지날 길을 나눠요."),
    step("다섯 재료","어떤 대화인지 숫자로 만들어요","출발·도착 주소와 양쪽 포트, 통신 규칙을 묶은 <b>5튜플</b>을 섞어요. 192.0.2.8에서 198.51.100.9의 443번으로 가요.",S=>{
      const p=S.proto?"UDP":"TCP",h=digest(S.port,0,p);
      return view(slide(S,"port","출발 포트",50000,50010)+choose(S,"proto","통신 규칙","TCP","UDP"),
        p+" "+S.port+" → 443의 해시는 "+h+"예요. 같은 입력과 씨앗이면 다시 같은 값이 나와요.",
        chain([p+" "+S.port,"섞기","결과 "+h],2,["laptop","chip","monitor"]),"해시",h);
    },"이 연습에서는 공통 해시 함수의 결과를 100으로 나눈 나머지만 써요. 서로 다른 입력도 같은 값이 나올 수 있어요."),
    step("나머지","몫을 빼고 남는 수를 써요","길이 세 개라면 나머지는 0, 1, 2 중 하나예요. 해시를 0이나 99로 맞춰 보고 길 수도 바꿔 보세요.",division),
    step("큰 흐름","개수가 같아도 무게가 달라요","해시가 4, 5, 6, 7인 흐름을 두 길로 보내요. 하나만 9GB, 나머지는 1GB예요. 큰 흐름을 골라요.",S=>{
      const v=[2,2],j=(S.heavy+4)%2; v[j]+=8;
      return view(choose(S,"heavy","9GB인 흐름의 해시","4","5","6","7"),"두 길에 두 개씩 가지만 "+j+"번은 9 + 1 = 10GB를 맡아요.",
        distribution(v,"GB"),"짐 차이",Math.abs(v[0]-v[1])+"GB");
    }),
    step("길 추가","나누는 수가 바뀌면요?","같은 흐름 20개를 두 길에 보냈어요. 길을 더 연 뒤 번호가 달라지는 흐름을 세어 봐요.",S=>{
      const a=samples(20),n=S.more,m=a.filter(x=>x%2!==x%n).length;
      return view(slide(S,"more","새 길 수",2,4),"해시 "+a[0]+"의 길은 "+a[0]%2+"번 → "+a[0]%n+"번이에요. 전체에서 "+m+"개가 옮겨요.",
        lanes(counts(a,n),"개"),"이동",m+" / 20");
    },"단순 나머지 방식의 결과예요. 길이 바뀌어도 일부 흐름만 옮기도록 배정표를 두기도 해요."),
    step("씨앗 섞기","입력이 같아도 다시 섞어요","두 장비가 똑같이 나누면 같은 묶음이 또 한쪽으로 갈 수 있어요. 장비마다 섞는 값인 <b>씨앗</b>을 달리해 봐요.",S=>{
      const a=samples(12,S.seed),old=samples(12),m=a.filter((h,i)=>h%3!==old[i]%3).length;
      return view(slide(S,"seed","두 번째 장비 씨앗",0,9),"첫 흐름 해시는 "+old[0]+" → "+a[0]+"예요. 씨앗 0과 비교해 "+m+"개가 다른 길을 골라요.",
        distribution(counts(a,3),"개"),"달라진 길",m+" / 12");
    },"같은 열두 흐름을 두 장비에 각각 넣어 본 결과예요. 씨앗을 바꿔도 같은 길에 남을 수 있어요."),
    step("표본 늘리기","몇 개면 고르게 보일까요?","크기가 같은 흐름을 네 길로 보내요. 흐름을 늘리며 가장 붐비는 길과 한산한 길의 비율 차이를 봐요.",S=>{
      const v=counts(samples(S.total),4),hi=Math.max(...v),lo=Math.min(...v);
      return view(slide(S,"total","흐름 수",4,400,"개",4),"최대 "+hi+"개, 최소 "+lo+"개예요. 전체에서 차지하는 몫은 각각 "+pct(hi/S.total)+", "+pct(lo/S.total)+"예요.",
        distribution(v,"개"),"균등할 때",S.total/4+"개씩");
    },"고르게 섞인다는 가정에서 표본이 커지면 보통 비율 차이가 줄어요. 매번 줄어드는 건 아니에요.")
  ]);
  for(const l of [ECMP,FLOWHASH]){
    l.changed=(S,k)=>{ if(k==="ways"||k==="small") S.rem=-1; };
  }
  return [ASPATH,BESTPATH,BGPPOL,HIJACK,ECMP,FLOWHASH];
})();
