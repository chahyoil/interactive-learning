/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const demo="설명을 위해 만든 예시예요.";
const tile=(id,x,y,w,top,tone="",z=0)=>({id,x,y,z,w,d:54,h:12,top,tone});
const disk=(id,x,y,z,size,h,tone)=>({id,...CYL,x,y,z,w:size,d:size,h,tone});
function padlock(x,open,face){
  const z=open?126:90;
  return [{id:"lock",x:x-70,y:-36,z:0,w:140,d:72,h:90,face,tone:open?"sun":"acc"},
    prism("loop",[[x-48,z],[x-48,z+46],[x-28,z+70],[x+28,z+70],[x+48,z+46],[x+48,90],[x+30,90],[x+30,z+38],[x+19,z+52],[x-19,z+52],[x-30,z+38],[x-30,z]],{y:-10,t:20,tone:"dark"})];
}
const choice=(S,key,label,opts)=>ctl(picks(label,key,opts,S[key]));
const setup=defaults=>({init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),acts:{}});

const L1=(()=>{
  const base=S=>[10,26,36][S.kind], count=S=>(BigInt(base(S))**BigInt(S.len)).toLocaleString("ko-KR");
  const words=["AB","AZ","BA"], sum=word=>[...word].reduce((v,ch)=>v+ch.charCodeAt(0)-64,0);
  const hash=(word,salt)=>(sum(word)+salt)%10;
  const salts=S=>S.salt?[2,5]:[0,0];
  function machine(S){
    const B=[];
    salts(S).forEach((salt,i)=>{
      const x=i*210-105, word=i?"AB":words[S.word], n=hash(word,salt);
      B.push({id:"word"+i,x:x-75,y:-150,z:0,w:150,d:110,h:48,face:word+(salt?" + "+salt:""),tone:"dark"},
        {id:"gear"+i,axis:"z",p:gearP(10),x:x-44,y:-139,z:48,w:88,d:88,h:16,tone:"sun",rot:n*.21},
        disk("hub"+i,x-11,-106,64,22,6,"dark"),
        disk("out"+i,x-42,102,0,84,24+n*9,"acc"));
      B.at(-1).top=String(n);
    });
    return {B,W:[-105,105].map(x=>({p:[[x,-36,0],[x,68,0]],arrow:1,tone:"acc"}))};
  }
  function timer(S){
    const angle=S.cost/201*Math.PI*1.75;
    return {B:[{...disk("out0",-118,-118,0,236,36,"acc"),face:S.cost+"ms"},
      disk("dial",-106,-106,36,212,6,""),
      ...Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6;
        return disk("tick"+i,92*Math.sin(a)-4,-92*Math.cos(a)-4,42,8,3,"dark");
      }),
      {id:"hand",axis:"z",p:[[0,-.5],[.5,0],[-.5,0]],x:-7,y:-80,z:42,w:14,d:160,h:5,rot:angle,tone:"acc"},
      disk("pin",-11,-11,47,22,6,"sun") ]};
  }
  const auth=S=>({B:[...padlock(126,!!S.ok,S.ok?"열림":"잠김"),
    ...row([{t:S.step===4?"비밀번호":"기기",w:124,tone:"dark"},{t:S.step===4?"보안 키":"사이트",w:106,tone:S.ok?"sun":"ghost"}],{x:-95,y:-25})]});
  return {id:"password",title:"비밀번호 지키기",sub:"비밀번호를 고르고 저장하고 확인하는 과정을 따라가요.",legend:demo,
    ...setup({kind:0,len:4,word:0,salt:0,cost:1,ok:0}),
    goals:[["길이와 경우의 수",0],["해시와 소금의 역할",2],["계산을 늦추는 이유",3],["두 번째 확인과 패스키",5]],
    hud:S=>[
      [["한 칸",base(S)+"종"],["경우의 수",count(S),1]],
      [["글자 합",sum(words[S.word])],["해시",hash(words[S.word],0),1]],
      [["서로 다른 해시",new Set(salts(S).map(n=>hash("AB",n))).size+"개",1]],
      [["한 번",S.cost+"ms"],["천 번 연속",S.cost+"초",1]],
      [["통과",1+S.ok+" / 2",1]],[["등록한 사이트",S.ok?"맞아요":"달라요",1]]
    ][S.step],
    steps:[
      {n:"경우의 수",k:"직접 해보기",h:"한 칸 더 길면 몇 배일까요?",
       b:"<p>각 칸을 따로 무작위로 골라요. 숫자 네 칸이면 10 × 10 × 10 × 10이에요. 같은 글자도 다시 쓸 수 있어요.</p>",
       c:S=>ctl(picks("한 칸에 쓸 문자","kind",["숫자","영소문자","둘 다"],S.kind)+range("길이","len",S.len,4,12,1,S.len+"칸","4칸","12칸"))+"<p>비밀번호 관리자로 사이트마다 길고 다른 비밀번호를 만들어요.</p>",
       scene:S=>({B:Array.from({length:S.len},(_,i)=>({...disk("slot"+i,-195+i%6*66,Math.floor(i/6)*100-70,0,58,base(S),"sun"),top:String(base(S))}))})},
      {n:"해시",k:"직접 해보기",h:"글자를 짧은 값으로 바꿔요",
       b:"<p>해시는 입력을 정해진 길이의 값으로 바꿔요. 여기선 A는 1, B는 2, Z는 26으로 더해 끝자리만 남겨요.</p>",
       legend:"한 자리 해시는 연습용이에요. 실제 암호용으로 쓰면 안 돼요.",
       c:S=>choice(S,"word","왼쪽 입력을 바꿔 보세요",words)+"<p>오른쪽은 늘 AB예요. BA도 합이 같아요. 이처럼 다른 입력이 같은 값이 되는 걸 충돌이라고 해요.</p>",scene:machine},
      {n:"소금",k:"직접 해보기",h:"같은 비밀번호에 소금을 달리해요",
       b:"<p>두 사람이 모두 AB를 써요. 계정마다 무작위로 정한 수인 <b>소금</b>을 함께 넣어 해시를 계산해요.</p>",
       legend:"소금 2와 5를 더하는 연습용 해시예요. 실제 암호용이 아니에요.",
       c:S=>choice(S,"salt","소금 넣기",["없이","2와 5"])+"<p>서버는 소금과 해시를 저장해요. 로그인할 때 같은 소금으로 다시 계산해 저장한 값과 비교해요.</p>",scene:machine},
      {n:"계산 시간",k:"직접 해보기",h:"일부러 천천히 확인해요",
       b:"<p>저장한 값이 새면 누군가 비밀번호를 추측해 대조할 수 있어요. 비밀번호 전용 해시로 한 번의 계산을 늦추면 반복할 때 부담이 커져요.</p>",
       c:S=>ctl(range("한 번에 걸리는 시간","cost",S.cost,1,201,1,S.cost+"ms","1밀리초","201밀리초")),
       scene:timer},
      {n:"2단계 인증",k:"직접 해보기",h:"비밀번호 뒤에 한 번 더 확인해요",
       b:"<p>비밀번호를 알아도 내 보안 키가 있어야 문이 열려요. 이렇게 아는 것과 가진 것을 함께 확인할 수 있어요.</p><p>내가 시작하지 않은 로그인 요청은 거절해요.</p>",
       c:S=>choice(S,"ok","보안 키 확인",["아직","완료"]),scene:auth},
      {n:"패스키",k:"직접 해보기",h:"패스키는 사이트를 구별해요",
       b:"<p>패스키로 로그인할 때 기기가 등록한 사이트인지 살펴요. 맞으면 기기 잠금을 풀어 사이트가 보낸 요청에 서명해요.</p><p>닮은 가짜 사이트에는 원래 사이트의 패스키를 쓸 수 없어요.</p>",
       c:S=>choice(S,"ok","기기 잠금을 푼 곳",["가짜 사이트","등록한 곳"]),scene:auth}
    ]};
})();

const L2=(()=>{
  const plain=S=>["MEET","TEST","EEEE"][S.sample], shifted=S=>[...plain(S)].map(c=>String.fromCharCode(65+(c.charCodeAt(0)-65+S.shift)%26));
  const bits=n=>n.toString(2).padStart(4,"0"), key=S=>[3,5,12][S.mask];
  function letters(S){
    const out=shifted(S);
    const B=[...row([...plain(S)],{y:-115,id:"plain"}),...row(out,{y:32,id:"cipher"})];
    B.slice(4).forEach((b,i)=>{
      b.tone=plain(S)[i]==="E"?"sun":"acc";
      if(S.step) for(let j=0;j<out.filter(t=>t===out[i]).length;j++)
        B.push(disk("dot"+i+j,b.x+b.w/2-16,42,46+j*14,32,14,"sun"));
    });
    return {B,W:out.map((_,i)=>({from:"plain"+i,to:"cipher"+i,arrow:1}))};
  }
  function xor(S){
    const values=[10,key(S),10^key(S)];
    if(S.step===3) values.push(key(S),values[2]^key(S));
    return {B:values.flatMap((n,j)=>{
      const y=-170+j*78;
      return [tile("name"+j,-203,y,108,["원문","키","결과","같은 키","원문"][j],"dark"),
        ...[...bits(n)].map((t,i)=>({...tile("bit"+j+i,-78+68*i,y,56,t,j%2?"sun":t==="1"?"acc":""),h:t==="1"?26:9}))];
    })};
  }
  function keys(S){
    const names=[["공유 키","공유 키"],["받는 이 공개키","받는 이 개인키"],["보낸 이 개인키","보낸 이 공개키"]][S.step-4];
    const B=names.flatMap((face,i)=>{
      const x=-215+244*i;
      return [{id:"owner"+i,x,y:-30,z:0,w:188,d:70,h:56,face,tone:i?"acc":"dark"},
        disk("ring"+i,x+12,-20,56,50,20,"sun"),
        rod("stem"+i,[x+62,66],[x+164,66],{y:-5,t:20,tone:"sun"}),
        ...Array.from({length:S.step===4?2:i+1},(_,j)=>({id:"tooth"+i+j,x:x+144-26*j,y:-5,z:74,w:13,d:20,h:24,tone:"sun"}))];
    });
    B.push(tile("note",-78,132,156,S.step===6?"글과 서명":"잠긴 글","sun"));
    return {B,W:[{from:"owner0",to:"note",arrow:1},{from:"note",to:"owner1",arrow:1}]};
  }
  return {id:"cipher",title:"잠그고 여는 암호",sub:"글을 숨기는 일과 보낸 사람을 확인하는 일을 구별해요.",legend:"시저 암호와 네 칸 XOR은 연습용이에요.",
    ...setup({sample:0,shift:3,mask:1}),goals:[["글자 빈도가 남는 이유",1],["XOR로 원문 되찾기",3],["키를 나누는 방법",5],["전자 서명이 하는 일",6]],
    hud:S=>S.step<2?[["이동",S.shift+"칸"],["바뀐 글",shifted(S).join(""),1],[shifted(S)[1]+" 빈도",shifted(S).filter(t=>t===shifted(S)[1]).length+"회"]]:
      S.step<4?[["키",bits(key(S))],["결과",bits(10^key(S)),1],["뒤집힌 칸",[...bits(key(S))].filter(t=>t==="1").length+"개"]]:
      [["보내는 쪽",S.step===6?"서명":"잠그기"],["받는 쪽",S.step===6?"검증":"열기",1]],
    steps:[
      {n:"시저 암호",k:"직접 해보기",h:"모든 글자를 똑같이 밀어요",
       b:"<p>알파벳을 세 칸씩 옮기면 M은 P, E는 H가 돼요. Z를 지나면 A부터 이어 가요. 이게 시저 암호예요.</p>",
       c:S=>ctl(range("옮길 칸","shift",S.shift,1,25,1,S.shift+"칸","1","25")),scene:letters},
      {n:"빈도",k:"직접 해보기",h:"글자는 바뀌어도 횟수는 남아요",
       b:"<p>글자 하나 위에 쌓인 동전 수가 그 글자가 글 전체에 나온 횟수예요. 같은 글자에는 같은 높이로 쌓아요. 원문을 바꿔도 E가 나온 만큼 H가 나와요.</p><p>긴 글에서는 언어마다 자주 쓰는 글자의 빈도가 단서로 남아 비밀을 지키기 어려워요.</p>",
       c:S=>choice(S,"sample","원문 고르기",["MEET","TEST","EEEE"]),scene:letters},
      {n:"XOR",k:"직접 해보기",h:"서로 다른 칸만 1이 돼요",
       b:"<p>0과 1 한 칸을 비트라고 해요. XOR은 두 줄을 한 칸씩 비교해 같으면 0, 다르면 1을 써요. 노란 키에서 1인 자리만 원문이 뒤집혀요.</p>",
       c:S=>choice(S,"mask","키 고르기",["0011","0101","1100"]),scene:xor},
      {n:"다시 열기",k:"직접 해보기",h:"두 번 뒤집으면 돌아와요",
       b:"<p>결과에 같은 키로 XOR을 한 번 더 해요. 뒤집힌 칸만 다시 뒤집혀서 맨 아래에 처음 글이 나타나요.</p>",
       c:S=>choice(S,"mask","두 줄에 쓸 키",["0011","0101","1100"]),scene:xor},
      {n:"대칭키",k:"개념",h:"둘이 같은 비밀을 지켜요",legend:demo,
       b:"<p>대칭키 암호는 보내는 사람과 받는 사람이 같은 비밀 키로 잠그고 열어요. 많은 자료를 빠르게 처리할 수 있어요.</p><p>두 사람이 키를 안전하게 공유하는 일이 중요해요.</p>",scene:keys},
      {n:"공개키",k:"원리",h:"잠그는 키는 나눠 줘도 돼요",legend:demo,
       b:"<p>공개키 암호에서는 받는 사람의 공개키로 잠가요. 짝이 되는 개인키는 받는 사람이 비밀로 간직하고 열 때 써요.</p><p>먼저 공개키가 정말 그 사람 것인지 확인해야 해요.</p>",scene:keys},
      {n:"전자 서명",k:"원리",h:"보낸 사람과 글을 확인해요",legend:demo,
       b:"<p>보낸 사람이 자기 개인키로 글에 전자 서명을 만들어요. 받는 사람은 믿을 수 있는 보낸 이의 공개키로 서명을 검사해요.</p><p>글이 바뀌면 검증에 실패해요. 서명만 해도 글은 그대로 보여요.</p>",scene:keys}
    ]};
})();

const L3=(()=>{
  const lines=["구름단추 고객팀","help@quick.example","5분 뒤 계정 정지","인증 번호 보내기"];
  const tips=["보낸 사람 이름은 흉내 낼 수 있어요.","@ 뒤가 공식 주소 danchu.example과 달라요.","시간을 짧게 줘서 확인할 틈을 뺏어요.","인증 번호를 다른 사람에게 보내면 안 돼요."];
  const hosts=["mail.danchu.example","danchu.quick.example","quick.example"];
  const parts=S=>hosts[S.host].split("."), root=S=>parts(S).slice(-2).join(".");
  function mail(S){
    const B=[{id:"paper",x:-180,y:-170,z:0,w:360,d:340,h:8},
      prism("fold",[[94,-169],[179,-169],[179,-84]],{axis:"z",z:8,t:6,tone:"sun"})];
    lines.forEach((t,i)=>{
      const b=tile("line"+i,-156,-148+i*76,i?312:225,t,S.step===2&&i===2?"bad":S.found.includes(i)?"sun":"",8);
      if(S.step===0) b.hit=["pick",i];
      B.push(b);
    });
    if(S.step===2) for(let i=0;i<5;i++) B.push(disk("min"+i,-150+62*i,185,0,42,14,i<S.left?"sun":"ghost"));
    return {B};
  }
  const order=["멈추기","공식 앱","신고"];
  const route=S=>({B:order.flatMap((t,i)=>{
    const x=-220+i*156;
    return [tile("path"+i,x,20,128,t,i<S.done?"sun":""),
      {...disk("mark"+i,x+32,-70,0,64,i<S.done?64:10,i<S.done?"acc":"ghost"),top:String(i+1)}];
  })});
  return {id:"phishing",title:"가짜를 알아보는 법",sub:"구름단추에서 왔다는 메일 한 통을 함께 읽어요.",legend:"회사와 주소, 메일은 모두 지어낸 예시예요.",
    ...setup({pick:-1,found:[],host:1,left:5,done:0}),
    acts:{inspect:S=>{if(S.pick>0&&!S.found.includes(S.pick)) S.found=[...S.found,S.pick];},
      minute:S=>{S.left=S.left?S.left-1:5;},advance:S=>{S.done=(S.done+1)%4;}},
    goals:[["피싱 메일의 단서",0],["주소 읽는 순서",1],["재촉에 대처하는 법",2],["따로 확인하고 신고하기",4]],
    hud:S=>[[["찾은 위험 신호",S.found.length+" / 3",1]],[["주소 조각",parts(S).length+"개"],["기준 주소",root(S),1]],
      [["메일 속 기한",S.left+"분",1]],[["마친 일",S.done+" / 3",1]],[["확인 경로","공식 앱",1]]][S.step],
    steps:[
      {n:"단서 찾기",k:"직접 해보기",h:"메일에서 수상한 줄을 찾아요",
       b:"<p>믿는 곳을 사칭해 정보를 빼내는 걸 피싱이라고 해요. 공식 주소는 danchu.example이에요.</p>",
       c:S=>ctl(picks("한 줄 고르기","pick",["이름","주소","기한","요청"],S.pick)+(S.pick>0&&!S.found.includes(S.pick)?act("inspect","단서 표시"):""))+(S.pick<0?"":"<p>"+tips[S.pick]+"</p>"),scene:mail},
      {n:"주소",k:"직접 해보기",h:"주소를 오른쪽부터 읽어요",
       b:"<p>메일 주소의 @ 뒤를 봐요. 이 예시에서는 맨 오른쪽 example과 그 왼쪽 한 조각이 기준이에요. 앞에 붙은 이름에 속지 마세요.</p>",
       c:S=>choice(S,"host","주소 고르기",["가","나","다"])+"<p>"+hosts[S.host]+"<br>"+(root(S)==="danchu.example"?"회사 주소와 맞아도 요청은 따로 확인해요.":"공식 주소와 달라요.")+"</p>",
       scene:S=>({B:row(parts(S).map((t,i,a)=>({t:""+t,w:126,tone:i>=a.length-2?"sun":"ghost"})),{gap:12})})},
      {n:"재촉",k:"직접 해보기",h:"왜 하필 5분일까요?",
       b:"<p>계정이 정지된다고 하면 겁이 나서 서두르기 쉬워요. 노란 동전이 줄어도 메일 속 기한이 진짜라는 근거는 없어요.</p><p>링크를 누르거나 인증 번호를 보내지 않아요.</p>",
       c:S=>ctl(act("minute",S.left?"1분 보내기":"다시 5분부터")),scene:mail},
      {n:"확인 순서",k:"직접 해보기",h:"메일 밖에서 확인해요",
       b:"<p>메일에 나온 전화번호도 가짜일 수 있어요. 평소 쓰던 경로로 확인해요.</p>",
       c:S=>ctl(act("advance",order[S.done]||"처음부터"))+"<p>"+["우선 하던 일을 멈춰요.","답장하지 말고 설치해 둔 공식 앱을 직접 열어요.","앱에 정지 안내가 없어요. 공식 고객센터에 문의해요.","가짜로 확인됐어요. 메일의 피싱 신고 기능으로 알려요."][S.done]+"</p>",scene:route},
      {n:"입력했다면",k:"대응",h:"이미 알려 줬다면 바로 움직여요",
       b:"<p>믿을 수 있는 기기에서 공식 앱을 열어요. 비밀번호를 바꾸고 다른 기기의 로그인도 끊어요.</p><p>같은 비밀번호를 쓴 곳도 바꿔요. 고객센터에 알리고 낯선 활동이 있는지 확인해요.</p>",
       scene:()=>({B:[{id:"phone",x:-118,y:-182,z:0,w:236,d:364,h:18,tone:"dark"},
         {id:"speaker",x:-26,y:-169,z:18,w:52,d:6,h:2,tone:"sun"},
         ...["비밀번호 변경","다른 기기 로그아웃","고객센터 문의","활동 기록 확인"].map((t,i)=>tile("path"+i,-106,-143+i*72,212,t,i?"":"sun",18)),
         disk("home",-11,144,18,22,3,"")]})}
    ]};
})();

function monitor(i,x,face,tone){
  return [{id:"foot"+i,x:x+14,y:-14,z:0,w:70,d:48,h:7,tone:"dark"},
    {id:"stand"+i,x:x+36,y:2,z:7,w:26,d:16,h:20,tone:"dark"},
    {id:"pc"+i,x,y:0,z:27,w:98,d:20,h:72,tone:"dark"},
    {id:"screen"+i,x:x+6,y:20,z:33,w:86,d:3,h:60,face,tone,fs:19}];
}

const L4=(()=>{
  const names=["별","봄날","달's"], chars=S=>[...names[S.name]];
  function query(S){
    const separate=S.step===2||S.split;
    const B=[{id:"cmd",x:-210,y:-83,z:0,w:212,d:62,h:54,face:"이름으로 찾기",tone:"dark"}];
    if(separate) B.push({id:"slot",x:10,y:-83,z:0,w:78,d:62,h:54,face:"?",tone:"sun"});
    chars(S).forEach((c,i)=>B.push({id:"char"+i,x:8+i*60,y:separate?92:-83,z:0,w:56,d:62,h:separate?32:54,face:c,tone:separate?"sun":"bad"}));
    return {B,W:separate?[{p:[[49,88,12],[49,-10,12]],arrow:1,tone:"acc"}]:[]};
  }
  const owners=["나","봄","나","별"], allowed=S=>owners.map(t=>!S.check||t==="나");
  function files(S){
    return {B:owners.flatMap((t,i)=>{
      const x=-226+i*116, ok=allowed(S)[i];
      return [{id:"file"+i,x,y:0,z:0,w:100,d:66,h:48,face:t,tone:ok?(t==="나"?"sun":"bad"):"ghost"},
        prism("tab"+i,[[x,48],[x,74],[x+40,74],[x+52,60],[x+100,60],[x+100,48]],{y:4,t:16,tone:ok?"acc":"dark"})];
    })};
  }
  const versions=[1,2,1,3], pending=S=>versions.map((v,i)=>i<S.fixed?3:v);
  return {id:"code",title:"틈을 막는 코드",sub:"작은 주소록에서 검색어와 접근 권한을 어떻게 다룰지 정해요.",legend:"주소록과 버전은 설명을 위해 만든 예시예요.",
    ...setup({name:2,split:0,check:0,fixed:0}),
    goals:[["명령과 입력을 나누는 이유",1],["자리 표시자 쓰기",2],["서버에서 권한 확인하기",3],["업데이트 확인하기",4]],
    hud:S=>S.step<3?[["입력",chars(S).length+"자"],["명령에 붙인 글자",S.step===2||S.split?0:chars(S).length,1]]:
      S.step===3?[["보이는 파일",allowed(S).filter(Boolean).length+"개"],["남의 파일",allowed(S).filter((v,i)=>v&&owners[i]!=="나").length+"개",1]]:
      [["최신 버전","3"],["남은 서버",pending(S).filter(v=>v<3).length+"대",1]],
    steps:[
      {n:"이어 붙이기",k:"원리",h:"이름이 명령에 섞였어요",
       b:"<p>주소록에서 달's를 찾아요. 검색 명령 끝에 이름을 그대로 이어 붙였어요.</p><p>따옴표는 글의 끝을 뜻하기도 해요. 이름에 든 기호를 컴퓨터가 명령의 일부로 읽으면 뜻이 달라질 수 있어요.</p>",scene:query},
      {n:"분리",k:"직접 해보기",h:"검색어를 별도로 건네요",
       b:"<p>명령을 먼저 정하고 입력은 값으로 따로 보내요. 따옴표도 이름의 한 글자로 다뤄요.</p>",
       c:S=>choice(S,"split","검색어 보내기",["붙이기","따로 보내기"]),scene:query},
      {n:"자리 표시자",k:"직접 해보기",h:"물음표는 값이 들어갈 자리예요",
       b:"<p>데이터베이스에 보낼 명령에 <b>자리 표시자</b>를 둬요. 프로그램은 입력값을 별도 인수로 넘겨요. 이름을 바꿔도 명령 모양은 그대로예요.</p>",
       c:S=>choice(S,"name","검색할 이름",names),scene:query},
      {n:"권한",k:"직접 해보기",h:"로그인하면 다 봐도 될까요?",
       b:"<p>폴더 앞에 주인이 적혀 있어요. 내 파일만 볼 수 있어야 하는데 서버가 주인 확인을 빠뜨렸어요.</p><p>화면에서 버튼을 숨겨도 서버는 요청마다 그 파일을 볼 권한이 있는지 확인해야 해요.</p>",
       c:S=>choice(S,"check","서버의 권한 확인",["빠뜨림","매번 확인"]),scene:files},
      {n:"업데이트",k:"직접 해보기",h:"고친 버전이 모두에게 갔나요?",
       b:"<p>주소록 서비스를 돌리는 서버가 네 대예요. 버전 3에서 권한 확인을 고쳤어요. 서버를 모두 업데이트하고 새 버전이 정말 실행되는지 한 대씩 확인해요.</p>",
       c:S=>ctl(act("patch",S.fixed===3?"다시 보기":"한 대 업데이트")),
       scene:S=>({B:pending(S).flatMap((v,i)=>monitor(i,-220+i*114,"버전 "+v,v===3?"acc":"bad"))})}
    ],acts:{patch:S=>{S.fixed=(S.fixed+1)%4;}}};
})();

const L5=(()=>{
  const rights=["읽기","수정","삭제"], devices=["안내","인쇄","회계","급여"];
  const copies=["원본","외장 디스크","외부 보관"], media=["디스크","디스크","테이프"];
  const logs=[1,2,1,7,2], alerts=S=>logs.filter(n=>n>=S.limit).length;
  function network(S){
    const B=[],W=[];
    devices.forEach((t,i)=>{
      const x=-225+i*114;
      B.push(...monitor(i,x,t,i===0?"bad":i<2||!S.divide?"sun":""));
      if(i&&!(i===2&&S.divide)) W.push({p:[[x-65,0,56],[x-65,-116,56],[x+49,-116,56],[x+49,0,56]],tone:"solid"});
    });
    if(S.divide) B.push({id:"wall",x:-10,y:-133,z:0,w:10,d:140,h:104,tone:"acc"});
    return {B,W};
  }
  const incident=["신고","격리","조사","복구","관찰"];
  return {id:"resilience",title:"뚫려도 덜 다치게",sub:"안내 데스크의 컴퓨터 한 대에 문제가 생겼다고 가정해 봐요.",legend:demo,
    ...setup({extra:2,divide:0,copy:0,limit:4,phase:0}),
    goals:[["꼭 필요한 권한만 주기",0],["망을 나눠 범위 줄이기",1],["3-2-1 백업",2],["기록과 사고 대응",4]],
    hud:S=>[
      [["허용한 일",S.extra+1+"개"],["불필요한 권한",S.extra+"개",1]],
      [["안내에서 연결되는 다른 기기",devices.length-1-S.divide*2+"대",1]],
      [["전체",S.copy+1+"벌"],["매체 종류",new Set(media.slice(0,S.copy+1)).size+"종"],["다른 장소",Number(S.copy===2)+"벌",1]],
      [["살핀 시간",logs.length+"시간"],["경보",alerts(S)+"건",1]],
      [["대응 순서",S.phase+1+" / 5"],["지금 할 일",incident[S.phase],1]]
    ][S.step],
    steps:[
      {n:"최소 권한",k:"직접 해보기",h:"안내 직원은 읽기만 하면 돼요",
       b:"<p>안내 데스크에선 시간표를 읽기만 해요. 필요 없는 권한을 빼 보세요. 실수로 시간표를 지울 위험도 줄어요.</p><p>일에 꼭 필요한 만큼만 허용하는 걸 <b>최소 권한</b>이라고 해요.</p>",
       c:S=>choice(S,"extra","허용할 범위",["읽기","수정까지","삭제까지"]),
       scene:S=>({B:rights.flatMap((t,i)=>{
         const x=-210+i*148;
         return [tile("right"+i,x,35,124,t,i<=S.extra?"sun":"ghost"),
           {...disk("switch"+i,x+24,-75,0,76,i<=S.extra?72:14,i<=S.extra?"acc":"dark"),top:i<=S.extra?"켜짐":"꺼짐"}];
       })})},
      {n:"망 분리",k:"직접 해보기",h:"안내와 회계 사이에 벽을 세워요",
       b:"<p>같은 망에서는 그림의 기기끼리 모두 통신할 수 있다고 해요. 망을 나누고 두 망 사이의 통신을 막아 보세요.</p><p>안내에서 인쇄는 그대로 쓸 수 있어요. 회계와 급여로 이어진 길은 끊겨요.</p>",
       c:S=>choice(S,"divide","연결 방식",["한 망","두 망으로 분리"]),scene:network},
      {n:"백업",k:"직접 해보기",h:"같은 자료를 세 벌 남겨요",
       b:"<p>원본까지 <b>3벌</b>, 저장 매체는 <b>2종류</b> 이상, 그중 <b>1벌</b>은 다른 장소에 둬요. 외부 보관용 테이프를 더해 보세요.</p><p>한 벌은 연결을 끊어 두고 정기적으로 복원도 시험해요.</p>",
       c:S=>choice(S,"copy","자료 보관",["원본","외장 추가","외부까지"]),
       scene:S=>({B:copies.flatMap((t,i)=>{
         const x=-226+i*154, tone=i>S.copy?"ghost":i===2?"sun":"acc";
         return [{id:"pc"+i,x,y:0,z:0,w:140,d:100,h:48,face:t,tone},
           ...(i===2?[0,1].map(j=>disk("reel"+j,x+10+j*64,22,48,54,16,tone)):[disk("drive"+i,x+28,8,48,84,16,tone)])];
       })})},
      {n:"기록",k:"직접 해보기",h:"평소와 다른 시간을 찾아요",
       b:"<p>한 시간씩 로그인 실패를 세었어요. 기준 이상이면 경보를 울려요. 너무 낮으면 평소에도 울리고 너무 높으면 큰 변화도 놓쳐요.</p><p>경보가 뜨면 시간과 계정, 기기 기록을 함께 살펴요.</p>",
       c:S=>ctl(range("경보 기준","limit",S.limit,1,9,1,S.limit+"회","1회","9회")),
       scene:S=>({B:logs.map((n,i)=>({id:"log"+i,x:-224+i*92,y:-32,z:0,w:80,d:64,h:36+n*20,face:(9+i)+"시",top:n+"회",tone:n>=S.limit?"bad":"",grow:1})),
         W:[{p:[[-252,-32,36+20*S.limit],[254,-32,36+20*S.limit]],tone:"bad"}]})},
      {n:"사고 대응",k:"직접 해보기",h:"이상한 기기를 발견했어요",
       b:"<p>안내 컴퓨터에서 수상한 활동을 확인했어요. 담당자와 함께 대응하는 순서를 따라가요.</p>",
       c:S=>ctl(act("nextPhase",S.phase===4?"처음부터":"다음 조치"))+"<p>"+[
         "발견 시각과 증상을 적고 즉시 보안 담당자에게 알려요.",
         "담당자와 안내 기기의 망 연결을 끊어요. 기록을 지우거나 기기를 초기화하지 않아요.",
         "기록을 보존하고 영향받은 계정과 기기를 찾아요. 원인을 제거하고 노출된 인증 정보도 바꿔요.",
         "깨끗한 백업으로 복원하고 정상 동작을 확인한 뒤 다시 연결해요.",
         "같은 징후가 다시 나타나는지 살피고 대응 절차를 보완해요."][S.phase]+"</p>",
       scene:S=>({B:incident.map((t,i)=>({id:"log"+i,x:-224+i*92,y:-32,z:0,w:80,d:64,h:50+Math.min(i,S.phase)*24,face:t,top:String(i+1),tone:i===S.phase?"sun":i<S.phase?"acc":"ghost"}))})}
    ],acts:{nextPhase:S=>{S.phase=(S.phase+1)%incident.length;}}};
})();

startApp("sec",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
