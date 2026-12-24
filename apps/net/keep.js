/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
const EXAMPLE="설명을 위해 만든 예시예요.";
const sum=a=>a.reduce((s,v)=>s+v,0);
const tile=(id,x,y,w,top,tone="")=>({id,x:x-w/2,y:y-26,z:0,w,d:52,h:12,top,tone});
const plate=(id,x,y,z,w,face,tone="")=>({id,x:x-w/2,y:y-19,z,w,d:38,h:44,face,tone});
const link=(from,to,tone="acc")=>({from,to,tone,arrow:1});
const fresh=init=>S=>Object.assign(S,init(),{step:S.step});
function laptop(face){
  return [{...plate("pc",-150,130,12,138,face,"acc"),h:88,d:14},
    {...tile("keys",-150,158,138,"","dark"),y:125,d:66},
    ...[0,1,2].map(i=>({id:"key"+i,x:-204,y:135+i*16,z:12,w:108,d:9,h:3}))];
}
function rack(){
  return [0,1,2].flatMap(i=>[{id:"web"+i,x:102,y:-176,z:i*32,w:106,d:83,h:30,face:i===1?"웹":"",tone:"dark"},
    {...WHEEL,id:"led"+i,x:113,y:-93,z:i*32+9,w:11,d:4,h:11,tone:"sun"}]);
}

/* 1. 주소에서 첫 화면까지 */
const L1=(()=>{
  const init=()=>({step:0,q:0,age:30,rt:40,cache:0});
  const dns=["뿌리","최상위","권한"], replies=[".com 담당","example.com 담당","192.0.2.8"];
  const times=S=>[S.cache?0:60,2*S.rt,S.rt+10,20];
  const dirs=S=>{
    const hit=S.step===2&&S.age<60, n=hit?0:S.step===2?3:S.q+1;
    const B=dns.map((t,i)=>({...plate("dns"+i,(i-1)*166,-130,0,106,t,i<n?"acc":"ghost"),h:58}));
    const ask={...plate("ask",0,102,0,140,"조회기","dark"),y:60,d:84};
    return {B:[...B,ask,{...CYL,id:"cache",x:-36,y:66,z:44,w:72,d:72,h:hit?56:12,top:"캐시",ts:17,tone:hit?"sun":""}],
      W:B.slice(0,n).map(b=>link("ask",b.id)),L:[above(ask,hit?"저장한 답":n+"번 질문",{y:140,z:0,dy:66,tone:"sun"})]};
  };
  function trip(S){
    const i=S.step, back=i===5;
    const B=[...laptop(i===6?"달 사진":i===0?"주소 입력":"브라우저"),...rack()];
    if(i===0) return {B,L:[above(B[0],"example.com",{dy:-62})]};
    if(i<6) B.push(plate("letter",back?-20:20,back?20:-20,0,146,["TCP + TLS","GET /moon","200 OK"][i-3],"sun"));
    return {B,W:i===6?[]:i===3?[link("keys","letter"),link("letter","web0"),link("web0","letter"),link("letter","keys")]:[link(back?"web0":"keys","letter"),link("letter",back?"keys":"web0")],
      L:[above(B[5],"192.0.2.8",{dy:-65})]};
  }
  return {id:"visit",title:"주소를 치면 생기는 일",sub:"달 사진 한 장을 보러 가는 동안 무엇을 기다릴까요?",legend:EXAMPLE,
    init,enter:fresh(init),acts:{ask:S=>{S.q=(S.q+1)%3;}},
    goals:[["이름에서 IP 찾기",1],["캐시가 아끼는 시간",2],["요청과 응답의 방향",4],["첫 화면까지 걸린 시간",7]],
    hud:S=>S.step===1?[["질문",S.q+1+" / 3"],["답",replies[S.q],1]]:
      S.step===2?[["남은 유효 시간",Math.max(0,60-S.age)+"초"],["외부 질문",S.age<60?"0번":"3번",1]]:
      S.step===7?[["왕복",S.rt+" ms"],["합계",sum(times(S))+" ms",1]]:
      [["찾는 것","/moon"],["서버 IP",S.step?"192.0.2.8":"?",1]],
    steps:[
      {n:"주소",k:"개념",h:"주소에서 이름을 떼어 내요",
       b:"<p>주소창에 <b>https://example.com/moon</b>을 쳤어요. https는 안전하게 통신하는 방식, example.com은 찾아갈 이름, /moon은 거기서 볼 자료의 경로예요.</p>",scene:trip},
      {n:"DNS",k:"직접 해보기",h:"이름을 따라 IP를 찾아요",
       b:"<p>숫자 주소인 <b>IP</b>를 찾는 체계가 DNS예요. 저장된 답이 없을 때 조회기가 누구에게 묻는지 따라가 봐요.</p>",
       c:S=>ctl(act("ask",S.q===2?"처음부터":"다음 서버에 묻기"))+"<p>"+["뿌리 서버가 .com을 맡은 최상위 서버를 알려 줘요.","최상위 서버가 example.com의 기록을 맡은 권한 서버를 가리켜요.","권한 서버가 IP 192.0.2.8을 알려 줘요. 조회기가 이 답을 브라우저에 돌려줘요."][S.q]+"</p>",scene:dirs},
      {n:"캐시",k:"직접 해보기",h:"저장한 답에도 기한이 있어요",
       b:"<p>답을 잠깐 보관하는 곳을 <b>캐시</b>라고 해요. 여기서는 모든 기록을 60초 동안 기억해요.</p>",
       c:S=>ctl(range("지난 시간","age",S.age,0,120,1,S.age+"초","방금","2분 뒤"))+
         "<p>"+(S.age<60?"저장한 IP를 바로 꺼내 써요.":"기한이 지나 뿌리부터 다시 물어요.")+"</p>",scene:dirs},
      {n:"연결",k:"원리",h:"찾은 IP로 연결을 열어요",
       b:"<p>여기서는 <b>TCP</b>로 서로 보낼 준비가 됐는지 확인해요. 이어서 <b>TLS</b>로 상대를 확인하고 암호화할 준비를 해요.</p><p>이제 /moon을 요청할 수 있어요.</p>",scene:trip},
      {n:"요청",k:"원리",h:"어떤 자료를 볼지 알려 줘요",
       b:"<p>브라우저가 웹에서 쓰는 약속인 HTTP에 맞춰 <b>GET /moon</b>을 보내요. ‘/moon에 있는 자료를 주세요’라는 요청이에요.</p>",scene:trip},
      {n:"응답",k:"원리",h:"결과와 자료가 돌아와요",
       b:"<p>이번엔 반대 방향이에요. 서버가 <b>200 OK</b>로 요청이 성공했다고 알리고 응답 본문에 달 사진을 담아 보내요.</p>",scene:trip},
      {n:"화면",k:"원리",h:"받은 자료를 화면에 그려요",
       b:"<p>브라우저가 사진 파일을 읽어 각 점에 칠할 색을 알아내요. 자료가 다 온 뒤에도 화면에 그리는 시간이 들어요.</p>",
       scene:S=>{const sc=trip(S);sc.B[0].face="";
         sc.B.push({...WHEEL,id:"moon",x:-181,y:125,z:25,w:62,d:1,h:62,tone:"sun"},
           ...[[-162,64,8],[-139,48,6],[-156,39,4]].map(([x,z,r],i)=>({...WHEEL,id:"crater"+i,x:x-r,y:126,z:z-r,w:2*r,d:1,h:2*r,tone:"thin"})));
         return sc;}},
      {n:"시간",k:"직접 해보기",h:"기다린 시간을 더해 봐요",
       b:"<p>연결에 두 번, 작은 사진을 받는 데 한 번 왕복해요. 응답 준비는 10 ms예요. 1 ms는 1초의 천분의 일이에요.</p>",
       c:S=>ctl(picks("브라우저의 DNS 캐시","cache",["없음","있음"],S.cache)+range("한 번 왕복","rt",S.rt,20,100,5,S.rt+" ms","가까이","멀리"))+
         `<p>${times(S).join(" + ")} = <b>${sum(times(S))} ms</b></p>`,
       scene:S=>{const v=times(S),B=["DNS","연결","자료","화면"].map((t,i)=>({...plate("time"+i,-186+i*124,0,0,92,t,i===1?"acc":""),h:40}));
         return {B:[...B,...B.flatMap((b,i)=>v[i]?bars(b,[v[i]],{tones:["sun"]}):[])],L:B.map((b,i)=>above(b,String(v[i]),{dy:-45-v[i]}))};}}
    ]};
})();

/* 2. 머리말과 주소 변환 */
const L2=(()=>{
  const init=()=>({step:0,size:400,layer:0,host:0,reply:1});
  const chunks=S=>Array.from({length:Math.ceil(1200/S.size)},(_,i)=>Math.min(S.size,1200-i*S.size));
  const levels=["자료","TCP","IP","이더넷"], added=[0,20,20,14];
  const depth=S=>S.step===2?3-S.layer:S.layer;
  function wrap(S){
    const n=depth(S);
    const B=levels.slice(0,n+1).map((t,i)=>({...plate("layer"+i,0,-19*i,(n-i)*50,146+i*54,t,i===n?"sun":"acc"),d:38+i*38,h:50}));
    return {B,L:[above(B[0],"400 바이트",{dy:-64})]};
  }
  const map=[["192.168.1.2",41001,"노트북"],["192.168.1.3",41002,"휴대폰"]];
  const who=S=>S.step===5?S.reply:S.host;
  function home(S){
    const n=who(S),back=S.step===5;
    const B=laptop("노트북").map(b=>({...b,x:b.x-76,y:b.y-119,tone:b.id==="pc"?(n?"":"sun"):b.tone}));
    B.push({id:"phone",x:-133,y:226,z:0,w:84,d:14,h:128,tone:"dark"},
      {id:"mobile",x:-128,y:240,z:15,w:74,d:2,h:102,face:"휴대폰",fs:18,tone:n?"sun":""},
      {...WHEEL,id:"home",x:-95,y:240,z:4,w:8,d:2,h:8});
    const router={id:"nat",x:-52,y:-48,z:0,w:108,d:76,h:43,face:"NAT",tone:"acc"};
    B.push(router,...[-42,36].map((x,i)=>({id:"antenna"+i,x,y:-42,z:43,w:7,d:7,h:52,tone:"dark"})),...rack());
    const device=n?"phone":"keys";
    return {B,W:back?[link("web0","nat"),link("nat",device)]:[link(device,"nat"),link("nat","web0")],
      L:[above(router,String(map[n][1]),{dy:-125})]};
  }
  return {id:"packet",title:"작게 나눠 보내기",sub:"같은 사진을 나눠 담고, 답이 내 기기로 돌아오는 길을 살펴봐요.",legend:"옵션과 꼬리말을 뺀 예시예요.",
    init,enter:fresh(init),acts:{next:S=>{S.layer=(S.layer+1)%4;}},
    goals:[["조각마다 드는 비용",0],["머리말을 붙이고 떼는 순서",2],["주소와 포트 구별",3],["공유기의 변환표",5]],
    hud:S=>S.step===0?[["조각",chunks(S).length+"개"],["IP까지 합계",1200+40*chunks(S).length+" 바이트",1]]:
      S.step<3?[["맨 바깥",levels[depth(S)]],["전체",400+sum(added.slice(0,depth(S)+1))+" 바이트",1]]:
      S.step===3?[["목적지 IP","192.0.2.8"],["TCP 포트","443",1]]:
      [["집 안",map[who(S)][0]],["바깥 포트",map[who(S)][1],1]],
    steps:[
      {n:"조각",k:"직접 해보기",h:"작게 나누면 얼마나 늘까요?",
       b:"<p>사진 1,200바이트를 나눠요. 조각마다 TCP와 IP가 앞에 붙이는 정보인 <b>머리말</b>이 40바이트씩 들어요. 이렇게 만든 IP 꾸러미가 패킷이에요.</p>",
       c:S=>ctl(range("한 조각에 최대","size",S.size,200,600,50,S.size+" 바이트","작게","크게"))+`<p>머리말만 40 × ${chunks(S).length} = ${40*chunks(S).length}바이트예요.</p>`,
       scene:S=>({B:chunks(S).flatMap((v,i)=>{const y=i*70-175,w=62+v*.53;return [tile("head"+i,-180,y,62,"40","sun"),tile("data"+i,-145+w/2,y,w,String(v),"acc")];})})},
      {n:"포장",k:"직접 해보기",h:"층마다 봉투를 하나 더 씌워요",
       b:"<p>아래에 새 봉투를 받쳐 볼게요. 각 층은 위에 있는 것 전체를 자기 봉투에 넣어요.</p>",
       c:S=>ctl(act("next",S.layer===3?"다시 포장하기":levels[S.layer+1]+" 붙이기"))+"<p>"+["사진에서 400바이트를 떼어 냈어요.","TCP가 포트와 순서 번호 등을 20바이트에 적어요.","IPv4가 출발지와 목적지 주소 등을 20바이트에 적어요.","이더넷이 바로 다음 기기까지 쓸 주소 등을 14바이트에 적어요."][S.layer]+"</p>",scene:wrap},
      {n:"풀기",k:"직접 해보기",h:"받을 때는 바깥부터 열어요",
       b:"<p>마지막 구간도 이더넷이에요. 도착한 기기가 바깥쪽 머리말을 읽고 벗긴 뒤 안쪽을 다음 층에 넘겨요.</p>",
       c:S=>ctl(act("next",S.layer===3?"다시 받기":levels[depth(S)]+" 벗기기"))+"<p>"+["이 기기에 온 봉투인지 봐요.","IP가 안쪽을 TCP에 넘겨요.","TCP가 순서를 살피고 알맞은 앱에 보내요.","처음 담은 400바이트가 남았어요."][S.layer]+"</p>",scene:wrap},
      {n:"포트",k:"개념",h:"한 주소에도 입구가 여럿이에요",
       b:"<p>IP 주소로 기기를 찾고 <b>포트</b> 번호로 그 안의 통신 입구를 찾아요. 이번 요청은 내 TCP 5000번에서 웹의 TCP 443번으로 가요. 답은 두 번호를 바꿔 돌아와요.</p>",
       scene:()=>({B:[...laptop("5000"),...rack(),plate("port",0,0,0,100,"443","sun")],W:[link("keys","port"),link("port","web0")]})},
      {n:"공유기",k:"직접 해보기",h:"두 기기가 공인 IP를 함께 써요",
       b:"<p>집 안에서만 쓰는 <b>사설 IP</b>를 공유기가 밖으로 나갈 때 공인 IP로 바꿔요. 여기선 포트도 바꿔 기록해요. 이런 주소 변환이 NAT예요.</p>",
       c:S=>ctl(picks("보내는 기기","host",map.map(m=>m[2]),S.host))+`<p>${map[S.host][0]}:5000<br>→ 203.0.113.7:${map[S.host][1]}</p>`,scene:home},
      {n:"답장",k:"직접 해보기",h:"변환표를 거꾸로 읽어요",
       b:"<p>같은 웹에서 공인 IP 203.0.113.7로 답이 왔어요. 공유기가 목적지 포트를 보고 원래 주소와 포트를 찾아요.</p>",
       c:S=>ctl(picks("도착한 포트","reply",map.map(m=>String(m[1])),S.reply))+table(["밖","집 안"],map.map(([ip,p],i)=>[p,(i===S.reply?"→ ":"")+ip+":5000"])),scene:home}
    ]};
})();

/* 3. IPv4 경로표와 홉 */
const L3=(()=>{
  const init=()=>({step:0,last:200,cut:0,ttl:3,t:0});
  const entries=[["0.0.0.0",0,"A"],["192.0.2.0",24,"B"],["192.0.2.128",25,"C"],["192.0.2.192",26,"D"]];
  const bits=ip=>ip.split(".").map(v=>(+v).toString(2).padStart(8,"0")).join("");
  const dest=S=>"192.0.2."+S.last;
  function lookup(S){
    const addr=bits(dest(S));
    const hits=entries.map(([ip,n])=>addr.slice(0,n)===bits(ip).slice(0,n));
    return {hits,best:argmax(entries.map((e,i)=>hits[i]?e[1]:-1))};
  }
  function routes(S){
    const {hits,best}=lookup(S);
    const B=entries.flatMap(([ip,n,t],i)=>{
      const y=i*90-135,tone=i===best?"sun":hits[i]?"acc":"ghost";
      return [tile("prefix"+i,-42,y,250,ip+"/"+n,tone),{...CYL,id:"exit"+i,x:137,y:y-32,z:0,w:64,d:64,h:16,top:t,tone}];
    });
    return {B,W:entries.map((_,i)=>link("prefix"+i,"exit"+i,i===best?"sun":"mute"))};
  }
  const nodes=[[-175,145],[-94,69],[14,-50],[-138,-162],[-58,-250],[110,-186]];
  const path=S=>S.cut?[0,1,3,4,5]:[0,1,2,5];
  const hops=S=>path(S).length-2;
  const limit=S=>Math.min(S.ttl,hops(S)+1);
  function network(S){
    const route=path(S),B=nodes.map(([x,y],i)=>({...CYL,id:"r"+i,x:x-36,y:y-36,z:0,w:72,d:72,h:40,
      tone:route.includes(i)?"acc":"",face:["나","1","2","3","4","웹"][i]}));
    const W=[[0,1],[1,2],[2,5],[1,3],[3,4],[4,5]].map(([a,b])=>link("r"+a,"r"+b,route.includes(a)&&route.includes(b)?"acc":S.cut&&a===1&&b===2?"bad":"mute"));
    const t=Math.min(S.t,limit(S)),i=Math.floor(t),f=t-i;
    const [x,y]=nodes[route[i]].map((v,j)=>v+f*(nodes[route[i+1]??route[i]][j]-v));
    // 우회로 양 끝의 비탈에서는 패킷을 들어 앞면 번호를 비켜 가요.
    const z=40+(S.cut&&(i===1||i===3)?44*Math.sin(Math.PI*f):0);
    B.push({id:"parcel",x:x-17,y:y-8,z,w:34,d:16,h:28,tone:t===S.ttl&&S.ttl<=hops(S)?"bad":"sun"},
      {id:"tape",x:x-4,y:y-8,z:z+28,w:8,d:16,h:2,tone:"thin"});
    return {B,W,V:nodes.map(([x,y])=>[x-17,y-8,114])};
  }
  const road=S=>picks("1에서 2로 가는 길","cut",["열림","끊김"],S.cut);
  const move=S=>ctl(playBtn("go","패킷 보내기",16));
  const slider=S=>ctl(range("주소의 마지막 수","last",S.last,0,255,1,String(S.last),"0","255"));
  return {id:"route",title:"길을 찾아가는 패킷",sub:"라우터가 목적지 주소를 보고 다음 길 하나를 고르는 법이에요.",legend:EXAMPLE,
    init,enter:S=>{fresh(init)(S);if(S.step===4)S.cut=1;else S.ttl=5;},
    changed:S=>{S.t=0;S.last=Math.round(S.last);},
    acts:{go:(S,dt)=>{if(S.t>=limit(S))S.t=0;S.t=Math.min(limit(S),S.t+dt*1.25);return S.t<limit(S);}},
    goals:[["주소 앞부분 읽기",1],["가장 긴 일치 찾기",2],["다른 길과 패킷 수명",4]],
    hud:S=>{if(S.step<3){const {best,hits}=lookup(S);return [["목적지",dest(S)],["일치",hits.filter(Boolean).length+"개"],["출구",entries[best][2],1]];}
      const left=S.ttl-Math.min(hops(S),Math.floor(S.t));
      return [["라우터",hops(S)+"대"],["남은 TTL",left,1],["패킷",!left?"폐기":S.t>=limit(S)?"도착":S.t?"이동 중":"출발 전"]];},
    steps:[
      {n:"경로표",k:"개념",h:"주소 앞부분으로 길을 묶어요",
       b:"<p>패킷을 넘겨주는 <b>라우터</b>에는 경로표가 있어요. /24는 IPv4 주소 32자리 중 앞 24자리의 0과 1이 같으면 된다는 뜻이에요.</p><p>/0은 어떤 주소에도 맞는 기본 길이에요.</p>",scene:routes},
      {n:"비트",k:"직접 해보기",h:"마지막 여덟 자리를 펼쳐 봐요",
       b:"<p>192.0.2까지 24자리가 같아요. D의 /26은 두 자리 더 봐요. 192는 128 + 64라서 맨 앞이 <b>11</b>이에요.</p>",
       c:S=>slider(S)+`<p>${S.last} = ${[128,64,32,16,8,4,2,1].filter(v=>S.last&v).join(" + ")||0}<br>D와 ${lookup(S).hits[3]?"맞아요.":"달라요."}</p>`,
       scene:S=>({B:[bits(dest(S)).slice(-8),"11------"].flatMap((s,j)=>[...s].map((v,i)=>tile("bit"+j+i,i*58-203,j*90,50,v,i<2?(bits(dest(S))[24+i]==="1"?"sun":"bad"):"")))})},
      {n:"출구",k:"직접 해보기",h:"가장 길게 맞는 줄을 골라요",
       b:"<p>맞는 줄 가운데 / 뒤 숫자가 가장 큰 줄이 이겨요. 127과 128, 191과 192의 경계를 넘어 보세요.</p>",
       c:S=>slider(S)+`<p>맞는 길은 ${entries.filter((e,i)=>lookup(S).hits[i]).map(e=>e[2]+" /"+e[1]).join(", ")}예요. <b>${entries[lookup(S).best][2]}</b>로 보내요.</p>`,scene:routes},
      {n:"우회",k:"직접 해보기",h:"끊긴 길을 돌아가요",
       b:"<p>숫자가 붙은 원이 라우터예요. 1과 2 사이가 끊겨 경로표가 바뀌면 다음 패킷은 어디로 갈까요?</p>",
       c:S=>ctl(road(S))+move(S),scene:network},
      {n:"수명",k:"직접 해보기",h:"빙빙 도는 패킷을 멈춰요",
       b:"<p>라우터가 넘길 때마다 수명인 <b>TTL</b>을 1씩 빼요. 0이 되면 버려요. 세 대를 지나려면 얼마로 출발해야 할까요?</p>",
       c:S=>ctl(range("출발 TTL","ttl",S.ttl,1,5,1,String(S.ttl),"1","5"))+move(S),scene:network}
    ]};
})();

/* 4. 순서 번호와 혼잡 회피 */
const L4=(()=>{
  const init=()=>({step:0,hand:0,missing:1,fixed:0,cap:6,round:0,udp:0});
  const greeting=["SYN 100","SYN 700 · ACK 101","ACK 701"];
  function shake(S){
    const k=S.hand,from=k===1?"web0":"keys",to=k===1?"keys":"web0";
    const msg=plate("msg",0,0,0,154,["SYN","SYN + ACK","ACK"][k],"sun");
    return {B:[...laptop("100"),...rack(),msg],
      W:[link(from,"msg"),link("msg",to)],L:[above(msg,greeting[k],{dy:-66})]};
  }
  const ack=S=>101+100*(S.fixed?3:S.missing);
  function receive(S){
    const B=[0,1,2].flatMap(i=>{
      const x=(i-1)*142,gap=!S.fixed&&S.missing===i;
      return [tile("src"+i,x,-108,120,String(101+100*i)),tile("dst"+i,x,83,120,gap?"?":String(101+100*i),gap?"bad":i===S.missing?"sun":"acc")];
    });
    return {B,W:[0,1,2].map(i=>link("src"+i,"dst"+i,!S.fixed&&S.missing===i?"bad":"acc"))};
  }
  // 한 왕복에 한 칸 늘리고, 한도를 넘으면 다음 왕복에 절반으로 줄여요.
  function historyFor(S){
    let w=2;
    return Array.from({length:S.round+1},()=>{
      const sent=w,lost=Math.max(0,w-S.cap);
      w=lost?Math.floor(w/2):w+1;
      return {sent,lost,next:w};
    });
  }
  function graph(S){
    const a=historyFor(S);
    const B=a.map(({sent,lost},i)=>({id:"bar"+i,x:-150+i*12,y:138-i*12,z:0,w:10,d:10,h:sent*22,tone:lost?"bad":"acc",grow:1}));
    return {B,W:[{p:[[-158,156,S.cap*22],[154,-156,S.cap*22]],tone:"sun",over:1}],V:[[-150,150,210],[150,-150,0]]};
  }
  const loss=S=>ctl(picks("빠진 조각의 첫 번호","missing",["101","201","301"],S.missing));
  return {id:"tcp",title:"잃어버려도 다시 보내기",sub:"TCP가 빠진 자리를 알아내고 길이 붐빌 때 속도를 낮추는 과정을 봐요.",legend:EXAMPLE,
    init,enter:S=>{fresh(init)(S);if(S.step===1)S.fixed=1;if(S.step===4)S.round=12;},
    changed:(S,k)=>{if(k==="missing")S.fixed=0;},
    acts:{hand:S=>{S.hand=(S.hand+1)%3;},repair:S=>{S.fixed=1-S.fixed;},tick:S=>{S.round=(S.round+1)%25;return S.round<24;}},
    goals:[["세 번의 악수",0],["확인 번호와 재전송",3],["혼잡 제어의 톱니 모양",4],["UDP가 어울리는 때",5]],
    hud:S=>{
      if(!S.step)return [["악수",S.hand+1+" / 3"],["방향",S.hand===1?"웹 → 나":"나 → 웹",1]];
      if(S.step===4){const a=historyFor(S),v=a.at(-1);return [["왕복",a.length+"회"],["보냄",v.sent+"개"],["손실",v.lost+"개"],["다음",v.next+"개",1]];}
      if(S.step===5)return [["방식",S.udp?"UDP":"TCP"],["지금 앱에 전달",S.udp?"2개":"1개",1]];
      return [["연속 수신",ack(S)-101+" 바이트"],["ACK",ack(S),1]];
    },
    steps:[
      {n:"악수",k:"직접 해보기",h:"세 번에 걸쳐 출발점을 맞춰요",
       b:"<p>TCP는 <b>SYN</b>으로 시작 번호를 알리고 <b>ACK</b>로 다음에 기대하는 번호를 알려 줘요. SYN도 한 자리를 써요.</p>",
       c:S=>ctl(act("hand",S.hand===2?"다시 연결하기":"다음 인사"))+"<p>"+["내 시작 번호 100을 보내요.","웹은 100 + 1을 확인하고 자기 번호 700도 보내요.","내가 700 + 1을 확인해 보내요. 웹이 받으면 세 번의 악수가 끝나요."][S.hand]+"</p>",scene:shake},
      {n:"순서",k:"원리",h:"바이트마다 번호가 있어요",
       b:"<p>첫 자료가 101번에서 시작해요. 100바이트씩 세 조각이면 첫 번호가 101, 201, 301이에요.</p><p>400번까지 다 받았으니 다음에 받을 번호인 <b>401</b>을 알려 줘요.</p>",scene:receive},
      {n:"확인",k:"직접 해보기",h:"중간이 비면 확인이 멈춰요",
       b:"<p>뒤에 온 조각은 보관해 둬요. TCP의 누적 확인 번호는 처음부터 이어진 부분 바로 다음을 가리켜요.</p>",
       c:S=>loss(S)+`<p>101부터 ${ack(S)-101}바이트가 이어져서 <b>ACK ${ack(S)}</b>을 보내요.</p>`,scene:receive},
      {n:"재전송",k:"직접 해보기",h:"한 조각으로 빈칸을 메워요",
       b:"<p>보낸 쪽은 기다리던 확인이 오래 안 오면 빠졌다고 보고 다시 보내요. 201번 조각을 채워 보세요.</p>",
       c:S=>ctl(act("repair",S.fixed?"다시 잃어버리기":"201번 다시 보내기"))+(S.fixed?"<p>301번도 이미 와 있어서 ACK가 401로 뛰어요.</p>":""),scene:receive},
      {n:"혼잡",k:"직접 해보기",h:"조금씩 늘리고 크게 줄여요",legend:"혼잡 회피를 단순화한 예시예요.",
       b:"<p>막대 하나가 한 왕복에 보낸 양이에요. 성공하면 1개 늘리고, 한도를 넘어 잃으면 절반으로 줄여요. 소수점은 버려요.</p>",
       c:S=>ctl(range("한 번에 통과할 양","cap",S.cap,4,8,1,S.cap+"개","좁게","넓게")+playBtn("tick","왕복 이어 보기",450))+
         "<p>빨간 막대 다음을 보세요. 전송량이 톱니 모양으로 오르내려요.</p>",scene:graph},
      {n:"UDP",k:"직접 해보기",h:"늦은 소리를 기다려야 할까요?",
       b:"<p>통화 중 둘째 소리가 빠졌어요. TCP는 순서대로 넘겨요. <b>UDP</b>는 순서나 재전송을 보장하지 않아 앱이 셋째 소리를 바로 쓸 수 있어요.</p>",
       c:S=>ctl(picks("통신 방식","udp",["TCP","UDP"],S.udp))+"<p>"+(S.udp?"통화 앱은 빈 순간을 짧은 무음으로 채울 수 있어요.":"파일은 한 부분도 빠지면 안 되니 기다릴 만해요.")+"</p>",
       scene:S=>{const sc=receive(S);sc.B.forEach((b,i)=>b.top=i===3?"?":i===5&&!S.udp?"대기":"소리 "+(1+Math.floor(i/2)));sc.B[5].tone=S.udp?"acc":"sun";return sc;}}
    ]};
})();

/* 5. HTTPS 연결에서 확인하는 것 */
const L5=(()=>{
  const init=()=>({step:0,cert:0,view:1,site:0});
  const names=["example.com","other.test","example.com"];
  const checks=S=>[names[S.cert]==="example.com",S.cert!==2,true];
  function lock(face,tone){
    const arch=Array.from({length:17},(_,i)=>Math.PI*i/16);
    const edge=r=>arch.map(a=>[r*Math.cos(a),90+r*Math.sin(a)]);
    return [prism("loop",[[46,48],...edge(46),[-46,48],[-30,48],...edge(30).reverse(),[30,48]],{y:-12,t:24,tone:"dark"}),
      {...plate("lock",0,0,0,160,face,tone),h:48}];
  }
  function certificate(S){
    const ok=checks(S);
    return {B:[{...plate("paper",0,-60,0,260,names[S.cert],"dark"),h:112},
      {...WHEEL,id:"seal",x:90,y:-41,z:10,w:32,h:32,d:8,tone:"sun"},
      ...["이름","기간","서명"].map((t,i)=>tile("check"+i,(i-1)*130,100,106,t,ok[i]?"acc":"bad"))]};
  }
  function keys(S){
    const ready=S.step===3;
    const B=[...laptop("나"),...rack(),...(ready?lock("암호문","sun"):[plate("exchange",0,0,0,150,"임시 공개키","acc")])];
    const L=[];
    for(const [i,x,y,z] of [[0,-150,112,100],[1,150,-140,94]]){
      B.push({...WHEEL,id:"ring"+i,x:x-46,y,z,w:36,d:12,h:36,tone:ready?"sun":"acc"},
        rod("stem"+i,[x-10,z+18],[x+44,z+18],{y,t:12,width:10,tone:ready?"sun":"acc"}),
        {id:"tooth"+i,x:x+28,y,z,w:10,d:12,h:13,tone:ready?"sun":"acc"});
      L.push({id:"secret"+i,x,y,z:z+36,dy:-48,text:ready?"요청용 키":"공유 비밀"});
    }
    return {B,L,W:ready?[link("keys","lock"),link("lock","web0")]:
      [{p:[[-150,130,2],[75,-95,2]],arrow:1,tone:"acc"},{p:[[150,-130,2],[-75,95,2]],arrow:1,tone:"acc"}]};
  }
  const visible=S=>[true,true,S.view!==1,S.view!==1];
  return {id:"https",title:"안전하게 주고받기",sub:"달 사진을 요청할 때 길에서 엿듣는 사람과 양 끝의 화면을 비교해요.",legend:EXAMPLE,
    init,enter:fresh(init),acts:{},goals:[["인증서로 확인하는 것",1],["키 합의와 대칭키",3],["길에서 보이는 정보",4],["자물쇠의 한계",5]],
    hud:S=>S.step===1?[["통과",checks(S).filter(Boolean).length+" / 3"],["연결",checks(S).every(Boolean)?"계속":"중단",1]]:
      S.step===4?[["보이는 항목",visible(S).filter(Boolean).length+" / 4",1],["위치",S.view===2?"받는 쪽":"중간"]]:
      S.step===5?[["연결","암호화"],["주소 일치",S.site?"아니요":"예",1]]:
      [["통신","HTTPS"],["살펴볼 것",["보호 범위","","키 합의","대칭키"][S.step],1]],
    steps:[
      {n:"HTTPS",k:"개념",h:"길 한가운데서도 비밀을 지켜요",
       b:"<p>HTTP를 <b>TLS</b>로 보호하면 HTTPS예요. 브라우저는 상대를 확인하고 요청과 응답을 암호화해요. 중간에서 몰래 내용을 바꾸면 알아챌 수 있어요.</p>",
       scene:()=>({B:lock("HTTPS","sun")})},
      {n:"인증서",k:"직접 해보기",h:"인증서의 이름을 맞춰 봐요",
       b:"<p>인증서는 이름과 공개키를 묶어요. 브라우저는 example.com과 이름이 맞는지, 유효 기간 안인지, 서명이 신뢰하는 기관까지 이어지는지 살펴요.</p>",
       c:S=>ctl(picks("받은 인증서","cert",["정상","다른 이름","만료"],S.cert))+"<p>"+["서버는 짝이 되는 개인키로 이번 연결에 서명해 자기임을 보여 줘요.","서명이 맞아도 찾던 이름이 달라요.","이름이 같아도 기한이 지났어요."][S.cert]+"</p>",scene:certificate},
      {n:"키 합의",k:"원리",h:"양쪽이 같은 비밀을 만들어요",
       b:"<p>양쪽은 이번 연결에 쓸 임시 공개키를 주고받아요. 각자 <b>내 임시 개인키와 상대의 임시 공개키</b>로 같은 비밀을 계산해요.</p><p>양쪽에서 만든 공유 비밀은 길 위로 보내지 않아요.</p>",scene:keys},
      {n:"대칭키",k:"원리",h:"자료는 대칭키로 주고받아요",
       b:"<p>공유한 비밀과 연결 기록으로 방향마다 다른 키를 만들어요. 요청을 잠그는 키와 서버가 그 요청을 여는 키가 같아서 <b>대칭키</b>라고 해요.</p><p>응답에도 그 방향의 키를 써요.</p>",scene:keys},
      {n:"엿듣기",k:"직접 해보기",h:"어디서 보면 무엇이 보일까요?",
       b:"<p>길에서 보는 사람에게도 목적지 IP와 오가는 데이터 크기는 보여요. 사이트 이름도 DNS 조회 등으로 드러날 수 있어요.</p>",
       c:S=>ctl(picks("같은 요청을 보는 위치","view",["HTTP 중간","HTTPS 중간","웹 도착"],S.view))+"<p>"+["암호화하지 않아 경로와 요청 방식까지 읽혀요.","경로와 요청 방식은 암호문 속에 있어요.","웹은 암호를 풀고 내용을 읽어요."][S.view]+"</p>",
       scene:S=>({B:["IP 192.0.2.8","크기 320 B","경로 /moon","요청 방식 GET"].map((t,i)=>tile("field"+i,0,i*82-123,230,visible(S)[i]?t:"암호문",visible(S)[i]?"acc":"dark"))})},
      {n:"자물쇠",k:"직접 해보기",h:"자물쇠만 믿어도 될까요?",
       b:"<p>속이는 사이트도 자기 주소로 인증서를 받을 수 있어요. 자물쇠는 연결이 보호된다는 표시예요. 사이트의 정직함까지 보증하지 않아요.</p>",
       c:S=>ctl(picks("찾던 주소는 example.com이에요","site",["example.com","examp1e.com"],S.site))+
         (S.site?"<p>여섯째 글자가 소문자 l에서 숫자 1로 바뀌었어요.</p>":"<p>찾던 주소와 같아요.</p>"),
       scene:S=>({B:[...lock("HTTPS","sun"),...Array.from(S.site?"examp1e":"example",(v,i)=>tile("char"+i,(i-3)*56,152,46,v,i===5?(S.site?"bad":"acc"):""))]})}
    ]};
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
