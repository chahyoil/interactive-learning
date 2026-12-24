"use strict";
/* ═════════ 5장 서로 말 걸기 ═════════ */
const API=(()=>{
  const FORM=[["약속대로",`{메뉴:"김밥", 수량:2}`,"201","주문이 만들어졌어요","빈칸을 약속대로 채웠더니 바로 알아들었어요."],["메뉴 이름이 틀림",`{메뉴:"김빱", 수량:2}`,"400","그런 메뉴는 없어요","무엇이 틀렸는지 답에 적혀 있어서 고쳐서 다시 보내면 돼요."],["수량을 빼먹음",`{메뉴:"김밥"}`,"400","수량을 적어 주세요","꼭 적어야 하는 칸이 비면 부엌까지 가지 않고 창구에서 돌려보내요."]];
  const VERB=["GET","POST","PUT","DELETE"], MEAN=["보여 주세요","새로 만들어 주세요","통째로 바꿔 주세요","지워 주세요"], JOB=[["주문 보기","/orders","읽기만 해서 주문은 그대로예요."],["새 주문","/orders","4번 주문이 새로 생겼어요."],["2번 바꾸기","/orders/2","2번 주문을 새 내용으로 바꿨어요."],["2번 지우기","/orders/2","2번 주문이 사라졌어요."]];
  const CODE=[200,201,404,409,429,500], SIT=[["없는 주문 999번을 보여 달라고 했어요.",2,"그런 주소에는 아무것도 없다는 뜻이에요."],["새 주문이 하나 만들어졌어요.",1,"잘됐고, 새것이 생겼다는 뜻이에요."],["서버 프로그램에 오류가 나서 답을 못 만들었어요.",5,"보낸 쪽 잘못이 아니에요. 서버를 고쳐야 해요."],["주문 목록을 달라고 해서 잘 받았어요.",0,"부탁한 대로 잘됐다는 뜻이에요."],["1초에 수백 번이나 보내서 잠깐 막혔어요.",4,"너무 많이 보냈어요. 조금 쉬었다가 보내야 해요."],["방금 팔린 좌석을 또 사려고 했어요.",3,"지금 상태와 부딪힌다는 뜻이에요."]];
  const SIZE=3, feed0=()=>seq(9,i=>9-i), wipe=S=>{ S.feed=feed0(); S.off=0; S.last=99; S.page=[]; S.seen=[]; S.dup=[]; S.ndup=0; S.end=0; };
  const VER=[["새 칸 더하기","{price, coupon}","{price, coupon}","옛 앱은 모르는 칸을 그냥 지나쳐요. <b>둘 다 괜찮아요.</b>"],["칸 이름 바꾸기","{amount}","{amount}","옛 앱은 price를 찾다가 <b>빈 가격</b>을 보여 줘요. 서버만 고쳤는데 앱이 깨졌어요."],["/v2 새로 열기","{price}","{amount}","옛 앱은 /v1을, 새 앱은 /v2를 불러요. 둘 다 되지만 <b>두 벌을 돌봐야</b> 해요."]];
  // 같은 화면(이름, 사진, 최근 글 제목 셋)을 만들 때 오가는 본문을 실제로 만들어 크기를 재요
  const user={id:7,name:"새봄",photo:"/p/7.jpg",email:"bom@example.com",city:"서울",joined:"2024-03-02",bio:"떡볶이와 산책을 좋아해요",followers:128}, posts=["첫 떡볶이","비 오는 날","새 자전거"].map((t,i)=>({id:31+i,title:t,body:"오늘 있었던 일을 짧게 적어 두는 글이에요.",likes:12+i,comments:3,created:"2026-05-0"+(i+1)}));
  const len=s=>new TextEncoder().encode(s).length, js=o=>len(JSON.stringify(o)), pb=s=>2+len(s);
  const WAY=[["REST",2,js(user)+js(posts)],["GraphQL",1,js({data:{user:{name:user.name,photo:user.photo,posts:posts.map(p=>({title:p.title}))}}})],["gRPC",1,pb(user.name)+pb(user.photo)+posts.reduce((a,p)=>a+2+pb(p.title),0)]];
  const WHY=["주소마다 정해진 답을 줘요. 배우기 쉽고 캐시하기 좋아서 밖에 여는 약속으로 흔해요. 안 쓰는 칸도 함께 와요.","필요한 칸을 적어 보내면 그것만 한 번에 와요. 화면이 여러 가지일 때 편해요. 너무 큰 물음은 서버가 막아야 해요.","약속 파일을 미리 나눠 갖고 짧은 이진 글로 말해요. 서버끼리 자주 부를 때 좋아요. 브라우저에서 바로 쓰기는 어려워요."];
  return {id:"api",title:"약속 정하기(API)",sub:"서로 다른 프로그램이 말을 주고받으려면 먼저 주문서 모양을 정해야 해요.",legend:EX,key:"REST GraphQL gRPC HTTP 메서드 상태 코드 페이지네이션 커서 멱등 버전",
    init:()=>{ const S={step:0,form:0,job:0,verb:-1,sit:0,code:-1,way:0,deep:100,key:0,tries:0,ver:0,kind:0}; wipe(S); return S; },
    enter:S=>{ S.verb=S.code=-1; S.tries=0; wipe(S); },
    changed:(S,k)=>{ if(k==="job") S.verb=-1; if(k==="way") wipe(S); if(k==="key") S.tries=0; },
    acts:{sit:S=>{ S.sit=(S.sit+1)%SIT.length; S.code=-1; },
      more:S=>{ const p=S.way?S.feed.filter(x=>x<S.last).slice(0,SIZE):S.feed.slice(S.off,S.off+SIZE); if(!p.length){ S.end=1; S.page=[]; S.dup=[]; return; } S.dup=p.filter(x=>S.seen.includes(x)); S.ndup+=S.dup.length; S.page=p; S.seen.push(...p); S.off+=SIZE; S.last=p.at(-1); },
      add:S=>{ if(S.feed.length<11){ S.feed.unshift(S.feed[0]+1); S.end=0; } }, again:wipe, pay:S=>{ S.tries=S.tries>=5?0:S.tries+1; }},
    goals:[["약속이 필요한 까닭",0],["동사와 상태 번호",1],["쪽을 나누는 두 방법",3],["두 번 보내도 안전하게",5],["옛 앱을 지키며 바꾸기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["답 번호",FORM[S.form][2],1]]; if(s===1) return [["주소",JOB[S.job][1],0],["동사",S.verb<0?"?":VERB[S.verb],1]]; if(s===2) return [["내가 고른 번호",S.code<0?"?":CODE[S.code],1]];
      if(s===3) return [["본 글",new Set(S.seen).size+"개",0],["두 번 나온 글",S.ndup+"개",1]]; if(s===4) return [["건너뛰기가 읽은 줄",num(S.deep*20)+"줄",1],["이어보기가 읽은 줄","20줄",0]];
      if(s===5) return [["누른 횟수",S.tries+"번",0],["빠져나간 돈",num((S.key?Math.min(1,S.tries):S.tries)*5000)+"원",1]]; if(s===6) return [["옛 앱",S.ver===1?"깨졌어요":"잘 돼요",1],["새 앱","잘 돼요",0]];
      return [["부른 횟수",WAY[S.kind][1]+"번",0],["받은 본문",num(WAY[S.kind][2])+"바이트",1]]; },
    steps:[
      {n:"주문서",k:"직접 해보기",h:"빈칸이 정해진 주문서예요",
       b:`<p>식당 부엌이 어떻게 일하는지 몰라도, 주문서만 제대로 쓰면 음식이 나와요. 프로그램끼리 쓰는 이 주문서 약속이 <b>API</b>예요.</p>`,
       c:S=>{ const f=FORM[S.form]; return ctl(picks("주문서를 어떻게 쓸까요?","form",FORM.map(x=>x[0]),S.form))+table(["보낸 글","돌아온 답"],[[f[1],`<b>${f[2]}</b> ${f[3]}`]])+`<p>${f[4]}</p>`; },
       scene:S=>{ const ok=!S.form, a=part("phone","me",-280,0,{icon:ok?"check":"x",c:ok?"#3b8152":"var(--bad)"}), d=part("doc","form",-110,0,{w:64,d:24,h:78,m:ok?"white":"bad"}), h=part("hub","desk",80,0,{icon:"doc",w:96,d:84}), k=part("server","srv",270,0,{st:ok?"ok":"off",m:"acc",h:90}); return {B:[a,d,h,k],L:[under(a,"손님 앱"),above(d,"주문서",{tone:ok?"sun":"bad"}),above(h,"창구(API)"),under(k,ok?"부엌":"부엌은 쉬어요")],W:[link(a,d),{...link(d,h),arrow:1},{...link(h,k),tone:ok?"road":"cut",flow:ok?go2(1.4):null}]}; }},
      {n:"주소와 동사",k:"직접 해보기",h:"무엇을, 어떻게 할까요?",
       b:`<p>주소는 <b>무엇</b>을, 앞에 붙는 동사는 <b>어떻게</b>를 뜻해요. 하고 싶은 일에 맞는 동사를 골라 보세요.</p>`,
       c:S=>ctl(picks("하고 싶은 일","job",JOB.map(j=>j[0]),S.job)+GAP+picks("알맞은 동사는?","verb",VERB,S.verb))+`<p>${S.verb<0?`주소는 <b>${JOB[S.job][1]}</b>이에요. 동사를 붙여 보세요.`:S.verb===S.job?`맞아요! ${JOB[S.job][2]}`:`${VERB[S.verb]}${S.verb%2?"는":"은"} “${MEAN[S.verb]}”라는 뜻이에요. 하려는 일과 달라요.`}</p>`,
       r:`GET은 읽기만 하는 약속이라, 답을 적어 두었다 다시 쓰기 좋아요.`,
       scene:S=>{ const ok=S.verb===S.job, a=part("laptop","me",-290,0,{ui:S.verb<0?"wait":ok?"web":"err"}), v=part("pack","req",-120,0,{w:74,d:46,h:34,z:4,m:S.verb<0?"card":ok?"sun":"bad",text:S.verb<0?"?":VERB[S.verb],fs:16}), p=part("pad","shelf",140,0,{w:290,d:120}); const n=ok&&S.job===1?4:3, B=seq(n,i=>part("pack","o"+(i+1),45+i*62,0,{z:10,w:46,d:46,h:38,text:String(i+1),fs:20,m:ok&&(S.job===0||S.job===1&&i===3||S.job===2&&i===1)?"green":"card"})).filter((_,i)=>!(ok&&S.job===3&&i===1)); return {B:[a,v,p,...B],L:[under(a,"손님 앱"),above(v,JOB[S.job][1],{tone:"mute"}),under(p,"주문 목록")],W:[link(a,v),{...link(v,p),tone:S.verb<0?"mute":ok?"road":"cut",arrow:ok}]}; }},
      {n:"상태 번호",k:"직접 해보기",h:"답의 첫마디는 세 자리 숫자예요",
       b:`<p>2로 시작하면 성공, 4는 보낸 쪽 문제, 5는 서버 쪽 문제예요. 아래 일에 맞는 번호는 무엇일까요?</p>`,
       c:S=>{ const q=SIT[S.sit], ok=S.code===q[1]; return `<p class="sentence">${q[0]}</p>`+ctl(picks("번호 고르기","code",CODE,S.code)+GAP+act("sit","다른 일 보기",1))+`<p>${S.code<0?"하나를 골라 보세요.":ok?`맞아요. <b>${CODE[S.code]}</b>. ${q[2]}`:`아니에요. ${S.code<2?"2로 시작하면 잘됐다는 뜻이에요.":S.code<5?"4로 시작하면 보낸 쪽을 고쳐야 해요.":"5로 시작하면 서버 쪽이 고장 난 거예요."} 어느 쪽 일인지 생각해 보세요.`}</p>`; },
       scene:S=>{ const ok=S.code===SIT[S.sit][1], g=S.code<0?-1:S.code<2?0:S.code<5?1:2, a=part("laptop","me",-150,-150,{text:S.code<0?"?":String(CODE[S.code]),fs:30,ui:"blank"}), b=part("server","srv",110,-150,{m:"acc",h:92,st:SIT[S.sit][1]===5?"bad":"ok"}), p=["2 성공","4 보낸 쪽","5 서버 쪽"].map((t,i)=>part("pad","fam"+i,-200+i*190,70,{w:140,d:104})), B=g<0?[]:[part("pack","code",-200+g*190,70,{z:10,w:64,d:54,h:40,text:String(CODE[S.code]),fs:19,m:ok?"green":"bad"})]; return {B:[a,b,...p,...B],L:p.map((x,i)=>under(x,["2 성공","4 보낸 쪽 문제","5 서버 쪽 문제"][i],{tone:i===g?(ok?"ok":"bad"):"mute"})),W:[{...link(b,a),arrow:1,flow:go2(1.6)}],V:[[180,70,60]]}; }},
      {n:"쪽 나누기",k:"직접 해보기",h:"보는 사이에 새 글이 끼어들면?",legend:SIM,
       b:`<p>글을 세 개씩 나눠 받아요. <b>한 쪽을 본 뒤 새 글을 넣고</b> 다음 쪽을 눌러 보세요.</p>`,
       c:S=>ctl(picks("다음 쪽을 부르는 말","way",["앞의 몇 개 건너뛰기","마지막 본 글 다음부터"],S.way)+GAP+act("more",S.page.length?"다음 쪽 보기":"첫 쪽 보기")+act("add","새 글 끼워 넣기",1)+act("again","처음부터",1))+`<p>${S.end?"더 볼 글이 없어요. ‘처음부터’를 눌러 다른 방법도 해 보세요.":S.dup.length?`새 글에 밀려서 <b>${S.dup.join(", ")}번 글이 또 나왔어요.</b>`:!S.page.length?"노란 상자가 이번에 받은 쪽이에요.":S.way?`부르는 말: “${S.last}번보다 앞선 글 3개”. 새 글이 와도 자리가 밀리지 않아요.`:`부르는 말: “${S.off}개 건너뛰고 3개”. 이제 새 글을 끼워 보세요.`}</p>`,
       scene:S=>{ const x0=-290, b=part("belt","list",x0+290,0,{w:640,d:70}), B=S.feed.map((id,i)=>part("pack","f"+id,x0+i*57,0,{z:34,w:44,d:42,h:36,text:String(id),fs:18,m:S.dup.includes(id)?"bad":S.page.includes(id)?"sun":S.seen.includes(id)?"off":"card"})), f=B.find(q=>q.m==="sun"||q.m==="bad"); return {B:[b,...B],L:[{id:"new",x:x0,y:60,z:0,dy:26,text:"새 글",tone:"mute"},{id:"old",x:x0+560,y:60,z:0,dy:26,text:"옛 글",tone:"mute"},...(f?[above(f,S.dup.length?"또 나왔어요":"이번 쪽",{tone:S.dup.length?"bad":"sun",dy:-34})]:[])],V:[[0,0,110]]}; }},
      {n:"깊은 쪽",k:"직접 해보기",h:"뒤로 갈수록 느려지는 까닭",legend:"한 쪽은 20줄, 순서대로 된 색인이 있다고 보고 셌어요.",
       b:`<p>“1,980개 건너뛰고 20개”라고 하면 창고는 앞의 1,980줄을 <b>정말로 세고 버려요</b>. 이어보기는 바로 그 자리로 가요.</p>`,
       c:S=>ctl(range("몇 번째 쪽?","deep",S.deep,1,500,1,S.deep+"쪽","첫 쪽","500쪽"))+`<p>${S.deep===1?"첫 쪽은 둘 다 20줄만 읽어요. 차이가 없어요.":`건너뛰기는 <b>${num(S.deep*20)}줄</b>을 읽고 ${num((S.deep-1)*20)}줄을 버려요. 이어보기는 몇 쪽이든 20줄이에요.`}</p>`,
       r:`이어보기 표를 커서라고 해요. 대신 “37쪽으로 바로 가기”는 어려워서, 쭉 내려 보는 화면에 잘 맞아요.`,
       scene:S=>{ const d=part("db","db",-280,0,{st:S.deep>250?"busy":"ok",w:110,d:110,h:100}), k=v=>8+v/10000*400, a=part("bar","sk",-180+k(S.deep*20)/2,-80,{w:k(S.deep*20),d:60,h:40,m:S.deep>1?"bad":"acc"}), b=part("bar","cu",-180+k(20)/2,80,{w:k(20),d:60,h:40,m:"acc"}); return {B:[d,a,b],L:[above(d,"창고"),{id:"sk",x:a.x+a.w,y:-80,z:20,dy:38,text:`건너뛰기 ${num(S.deep*20)}줄`,tone:S.deep>1?"bad":"mute"},{id:"cu",x:b.x+b.w,y:80,z:20,dy:38,text:"이어보기 20줄",tone:"ok"}],V:[[240,-80,40],[-180,110,0]]}; }},
      {n:"두 번 보내도",k:"직접 해보기",h:"결제를 두 번 눌러 버렸어요",
       b:`<p>5,000원을 결제했는데, <b>첫 답이 오다가 사라졌어요.</b> 화면에는 실패라고 떠서 또 눌러요.</p>`,
       c:S=>ctl(picks("요청에 번호표를 붙일까요?","key",["안 붙이기","k-71 붙이기"],S.key)+GAP+act("pay",S.tries>=5?"처음부터":S.tries?"다시 누르기":"결제 누르기"))+`<p>${!S.tries?"결제를 눌러 보세요.":S.tries===1?"돈은 나갔는데 답을 못 받았어요. 한 번 더 눌러 보세요.":S.key?"서버가 “이 번호는 벌써 했어요” 하고 <b>아까 그 답</b>을 다시 줘요. 돈은 한 번만 나가요.":`서버는 새 결제인 줄 알아요. <b>${num(S.tries*5000)}원</b>이 나갔어요!`}</p>`,
       r:`몇 번 보내도 결과가 같은 성질을 멱등이라고 해요. 이 번호표가 멱등 키예요. 다시 보낼 때는 같은 번호를 써야 해요.`,
       scene:S=>{ const n=S.key?Math.min(1,S.tries):S.tries, a=part("phone","me",-290,0,{icon:S.tries===1?"x":S.tries?"check":"play",st:S.tries===1?"bad":"ok",c:S.tries===1?"var(--bad)":undefined}), s=part("server","srv",-50,0,{m:"acc"}), p=part("pad","bank",210,0,{w:200,d:150}), B=seq(n,i=>part("pack","won"+i,160+(i%3)*52,-28+Math.floor(i/3)*56,{z:10,w:42,d:40,h:30,text:"5천",fs:15,m:i?"bad":"sun"})); return {B:[a,s,p,...B,...(S.key?[part("pack","tag",-178,0,{z:6,w:58,d:34,h:28,text:"k-71",fs:16,m:"sun"})]:[])],L:[above(a,"손님"),above(s,S.key&&S.tries>1?"벌써 한 번호예요":"결제 서버",{tone:S.key&&S.tries>1?"ok":""}),under(p,`나간 돈 ${num(n*5000)}원`,{tone:n>1?"bad":"mute"})],W:[{...link(a,s,{off:-12}),arrow:1,flow:S.tries?go2(1.4,"sun",1):null},{...link(a,s,{off:16,back:1}),tone:S.tries===1?"cut":"road",arrow:S.tries!==1,flow:S.tries>1?go2(1.4,"green",1):null},link(s,p)]}; }},
      {n:"고치기",k:"직접 해보기",h:"옛 앱을 깨지 않고 바꿔요",
       b:`<p>서버를 고쳐도 휴대폰에는 <b>옛 앱</b>이 몇 달씩 남아요. 옛 앱은 답에서 price 칸을 찾아요.</p>`,
       c:S=>{ const v=VER[S.ver]; return ctl(picks("답을 어떻게 바꿀까요?","ver",VER.map(x=>x[0]),S.ver))+table(["옛 앱이 받는 답","새 앱이 받는 답"],[[v[1],v[2]]])+`<p>${v[3]}</p>`; },
       r:`칸을 없앨 때는 쓰는 사람이 남았는지 세고 미리 알려요.`,
       scene:S=>{ const o=part("phone","old",-250,95,{w:56,h:104,icon:S.ver===1?"x":"check",c:S.ver===1?"var(--bad)":"#3b8152",st:S.ver===1?"bad":"ok"}), n=part("phone","neu",-250,-95,{w:56,h:104,icon:"check",c:"#3b8152"}), two=S.ver===2, a=part("server","srv",110,two?95:0,{m:"navy",h:96}), b=part("server","srv2",110,-95,{m:"green",h:96}); return {B:[o,n,a,...(two?[b]:[])],L:[under(o,"옛 앱"),above(n,"새 앱"),two?under(a,"/v1"):above(a,S.ver?"amount":"price + coupon",{tone:S.ver?"bad":"ok"}),...(two?[above(b,"/v2",{tone:"ok"})]:[])],W:[{...link(a,o,{at:-60}),tone:S.ver===1?"cut":"road",flow:S.ver===1?null:go2(1.8,"green",1)},{...link(two?b:a,n,{at:-60}),flow:go2(1.8,"green",1)}]}; }},
      {n:"세 가지 말투",k:"직접 해보기",h:"REST, GraphQL, gRPC",legend:"예시 자료로 실제 본문을 만들어 잰 크기예요. 머리말은 뺐어요.",
       b:`<p>같은 화면(이름, 사진, 최근 글 제목 셋)을 세 말투로 만들어 봤어요. 상자가 클수록 많이 받은 거예요.</p>`,
       c:S=>ctl(picks("말투 고르기","kind",WAY.map(w=>w[0]),S.kind))+`<p>${WHY[S.kind]}</p>`,
       r:`한 회사에서 섞어 쓰는 일도 많아요. 밖에는 REST, 안쪽 서버끼리는 gRPC처럼요.`,
       scene:S=>{ const w=WAY[S.kind], a=S.kind===2?part("server","me2",-250,0,{m:"teal"}):part("phone","me",-250,0,{icon:"heart",w:56,h:104}), b=part("server","srv",250,0,{m:"acc"}), one=[js(user),js(posts)], z=v=>16+Math.sqrt(v)*2.6, B=S.kind?[part("pack","r0",0,0,{z:4,w:z(w[2]),d:z(w[2])*.9,h:z(w[2])*.8,m:S.kind===1?"violet":"green"})]:one.map((v,i)=>part("pack","r"+i,-70+i*140,0,{z:4,w:z(v),d:z(v)*.9,h:z(v)*.8,m:"card"})); return {B:[a,b,...B],L:[under(a,S.kind===2?"다른 서버":"손님 앱"),under(b,"서버"),...B.map((p,i)=>above(p,`${num(S.kind?w[2]:one[i])}바이트`,{tone:"sun"}))],W:[{...link(b,a),arrow:1}]}; }}
    ]};
})();

const QUEUE=(()=>{
  const TASK=[["결제",200,"acc"],["알림",300,"sun"],["메일",800,"violet"],["포인트",150,"green"]], SPOT=[1,2,0,3], PUT=5, later=(S,i)=>S.mode===1?i===2:S.mode===2?i>0:false, waitMs=m=>TASK.reduce((a,t,i)=>a+(later({mode:m},i)?PUT:t[1]),0);
  const IN=10, PER=4, START=60;
  // 하루 동안 1분마다: 들어오는 주문(초당)과 밀린 일
  const load=m=>{ const h=m/60; return 60+260*Math.exp(-((h-20)**2)/7)+110*Math.exp(-((h-12.5)**2)/6); };
  const day=memo(cap=>{ let q=0, wait=0, drop=0; const out=[]; for(let m=0;m<1440;m++){ const d=load(m)-cap; q=Math.max(0,q+d*60); drop+=Math.max(0,d)*60; wait=Math.max(wait,q/cap); if(m%60===59) out.push(q); } return {out,wait,drop}; });
  const mins=s=>s<60?Math.round(s)+"초":s<5400?Math.round(s/60)+"분":(s/3600).toFixed(1)+"시간";
  const N=8, BAD=3, dlq0=S=>{ S.list=seq(N,i=>i+1); S.fin=S.waste=S.try=S.t=0; S.dead=0; };
  const ARR=[1,2,2,3,3,4];
  // 손님 4명 × 단계 3개를 일꾼들이 처리하는 모의실험
  const run=(w,keyed,r)=>{ const free=Array(w).fill(0), lane=seq(w,()=>[]), end=seq(4,()=>[]); for(let s=0;s<3;s++) for(let c=0;c<4;c++){ const k=keyed?c%w:free.indexOf(Math.min(...free)); free[k]+=.3+expo(r,1); end[c][s]=free[k]; lane[k].push([c,s]); } return {lane,bad:end.map(e=>e[1]<e[0]||e[2]<e[1]),t:Math.max(...free)}; };
  const many=memo((w,k)=>{ const r=rng(31); let bad=0, t=0; for(let i=0;i<4000;i++){ const o=run(w,k,r); bad+=o.bad.filter(Boolean).length; t+=o.t; } return {bad:bad/16000,t:t/4000}; });
  const belt=(cx,w,o={})=>part("belt","belt",cx,0,{w,d:66,...o});
  return {id:"queue",title:"메시지 큐",sub:"지금 안 해도 되는 일은 줄에 맡기고, 손님은 먼저 보내요.",legend:SIM,key:"message queue 비동기 producer consumer visibility timeout ack DLQ 멱등 순서",
    init:()=>{ const S={step:0,mode:0,on:1,q:[],nid:0,ok:0,w:2,back:START,sec:0,r:rng(5),cap:200,st:0,tr:0,max:0,note:0,i:0,wk:3,keyed:0}; dlq0(S); return S; },
    enter:S=>{ S.q=[]; S.nid=S.ok=0; S.on=1; S.back=START; S.sec=0; S.r=rng(5); S.st=S.tr=0; S.i=0; dlq0(S); },
    changed:(S,k)=>{ if(k==="max") dlq0(S); if(k==="note") S.i=0; },
    acts:{flow:S=>{ if(S.nid>=60) return false; S.q.push(S.nid++); if(S.on){ const n=Math.min(2,S.q.length); S.q.splice(0,n); S.ok+=n; } }, sw:S=>{ S.on=S.on?0:1; },
      sec:S=>{ if(S.sec>=60||S.back>=400) return false; S.sec++; S.back=Math.max(0,S.back+poisson(S.r,IN)-PER*S.w); }, refill:S=>{ S.back=START; S.sec=0; S.r=rng(5); },
      take:S=>{ if(S.st===0){ S.st=1; S.tr++; } else if(S.st===3){ S.st=0; S.tr=0; } }, ack:S=>{ if(S.st===1) S.st=3; }, fall:S=>{ if(S.st===1) S.st=2; else if(S.st===2) S.st=0; },
      work:S=>{ if(!S.list.length||S.t>=20) return false; S.t++; if(S.list[0]!==BAD){ S.list.shift(); S.fin++; return; } S.try++; S.waste++; if(S.max&&S.try>=3){ S.list.shift(); S.dead=1; } }, redo:dlq0,
      next:S=>{ S.i=S.i>=ARR.length?0:S.i+1; }},
    goals:[["손님을 오래 세워 두지 않기",0],["밀린 일과 일꾼 수",2],["몰리는 때 버티기",3],["실패한 일 다시 하기",4],["두 번 와도, 순서가 바뀌어도",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["손님이 기다린 시간",ms(waitMs(S.mode)),1]]; if(s===1) return [["받은 주문",S.nid+"개",0],["밀린 일",S.q.length+"개",1],["끝낸 일",S.ok+"개",0]]; if(s===2) return [["지난 시간",S.sec+"초",0],["밀린 일",S.back+"개",1],["새 주문이 기다릴 시간",mins(S.back/(PER*S.w)),1]];
      if(s===3){ const d=day(S.cap); return [["가장 오래 기다림",mins(d.wait),1],["큐가 없었다면 놓칠 주문",big(Math.round(d.drop))+"개",0]]; } if(s===4) return [["꺼내 간 횟수",S.tr+"번",0],["일의 상태",["줄에 있어요","가려 뒀어요","아직 가려져 있어요","끝났어요"][S.st],1]];
      if(s===5) return [["끝낸 일",S.fin+"개",0],["헛수고",S.waste+"번",1]]; if(s===6){ const got=ARR.slice(0,S.i), n=S.note?new Set(got).size:got.length; return [["받은 일",S.i+"번",0],["준 포인트",n*100+"점",1],["맞는 값",new Set(got).size*100+"점",0]]; }
      const o=many(S.wk,S.keyed); return [["순서가 뒤바뀐 손님",pct(o.bad),1],["모두 끝나는 때",o.t.toFixed(1)+"초",0]]; },
    steps:[
      {n:"먼저 보내기",k:"직접 해보기",h:"손님이 꼭 기다려야 할까요?",legend:EX,
       b:`<p>주문 하나에 할 일이 네 가지예요. 하지만 손님이 꼭 기다려야 하는 건 <b>결제 확인</b>뿐이에요. 나머지는 쪽지로 적어 줄에 넣어요.</p>`,
       c:S=>ctl(picks("무엇을 나중에 할까요?","mode",["모두 지금","메일만 나중에","결제만 지금"],S.mode))+`<p>${S.mode===0?"네 가지를 다 마칠 때까지 손님이 서 있어요.":S.mode===1?"메일이 느려도 손님은 몰라요. 벌써 절반도 안 걸려요.":"쪽지 석 장 넣는 시간만 더하면 돼요. 처음보다 <b>7배쯤</b> 빨라요."} 합계 <b>${num(waitMs(S.mode))}ms</b>예요.</p>`,
       r:`이 줄을 메시지 큐, 이렇게 나중에 하는 방식을 비동기라고 해요. 쪽지 한 장 넣는 데 5ms로 잡았어요.`,
       scene:S=>{ const p=part("person","me",-300,-90,{w:46,d:46,h:70}), b=part("belt","belt",60,130,{w:440,d:78}), B=TASK.map(([,v,m],i)=>{ const l=later(S,i); return part("bar","t"+i,-120+SPOT[i]*118,l?130:-90,{z:l?34:0,w:58,d:50,h:v*.12,m}); }); return {B:[p,b,...B],L:[above(p,"손님"),...B.map((x,i)=>above(x,`${TASK[i][0]} ${TASK[i][1]}ms`,{tone:later(S,i)?"mute":"sun"})),under(b,"나중에 할 줄")],W:[[[-265,-90,2],[290,-90,2]]],V:[[280,-90,120]]}; }},
      {n:"서로 몰라요",k:"직접 해보기",h:"일꾼이 쉬어도 주문은 받아요",
       b:`<p>주문 서버는 줄에 넣기만 하고, 일꾼은 줄에서 꺼내기만 해요. 시간을 흘려보내며 <b>일꾼을 꺼</b> 보세요.</p>`,
       c:S=>ctl(playBtn("flow","시간 흘려보내기",380)+act("sw",S.on?"일꾼 끄기":"일꾼 켜기",1))+`<p>${!S.nid?"주문이 하나씩 들어와요. 일꾼은 한 번에 두 개까지 해요.":!S.on?`일꾼이 없어도 주문은 계속 받아요. <b>${S.q.length}개</b>가 줄에서 기다려요.`:S.q.length?"돌아온 일꾼이 밀린 일을 하나씩 따라잡아요.":"들어오는 대로 바로 끝나요."}</p>`,
       r:`넣는 쪽을 프로듀서, 꺼내는 쪽을 컨슈머라고 해요. 일꾼 프로그램을 새 버전으로 바꿀 때도 주문을 멈추지 않아도 돼요.`,
       scene:S=>{ const a=part("server","srv",-300,0,{m:"acc"}), b=belt(-10,390), w=part("server","wk",305,0,{m:"green",st:S.on?"ok":"off"}), v=S.q.slice(0,12), B=v.map((id,i)=>part("pack","q"+id,160-i*31,0,{z:34,w:25,d:36,h:26,m:"sun"})); return {B:[a,b,w,...B],L:[above(a,"주문 서버"),under(b,S.q.length>12?`줄에 ${S.q.length}개`:"메시지 큐",{tone:S.q.length>12?"bad":"mute"}),above(w,S.on?"일꾼":"쉬는 중",{tone:S.on?"ok":"bad"})],W:[{...link(a,b),arrow:1},{...link(b,w),arrow:1}]}; }},
      {n:"일꾼 수",k:"직접 해보기",h:"밀린 일은 일꾼으로 풀어요",
       b:`<p>주문이 초당 평균 10개 와요. 일꾼 하나는 초당 4개를 해요. 벌써 <b>60개</b>가 밀려 있어요.</p>`,
       c:S=>{ const net=PER*S.w-IN; return ctl(range("일꾼","w",S.w,1,6,1,S.w+"명","1명","6명")+playBtn("sec","1초씩 보내기",260)+act("refill","다시 60개로",1))+`<p>초당 ${PER*S.w}개 끝내고 10개 들어와요. ${net<0?`<b>1초에 ${-net}개씩</b> 더 밀려요. 기다려도 줄지 않아요.`:S.back<20?"거의 다 비웠어요. 이제는 일꾼이 남아요.":`1초에 ${net}개씩 줄어서 <b>${Math.ceil(S.back/net)}초쯤</b> 뒤에 비어요.`}</p>`; },
       r:`밀린 개수보다 가장 오래 기다린 시간을 보고 일꾼을 늘리는 팀이 많아요. 손님이 느끼는 건 시간이니까요.`,
       scene:S=>{ const n=Math.min(48,Math.ceil(S.back/5)), p=part("pad","pile",-150,0,{w:330,d:220}), B=seq(n,i=>part("pack","b"+i,-20-(i%8)*38,-76+Math.floor(i/8)%6*31,{z:10,w:30,d:24,h:20,m:i<PER*S.w/5?"sun":"card"})), v=seq(6,i=>part("server","w"+i,130+Math.floor(i/3)*110,(i%3-1)*92,{w:62,d:54,h:62,n:3,m:"green",st:i<S.w?"ok":"off"})); return {B:[p,...B,...v],L:[under(p,`밀린 일 ${S.back}개`,{tone:S.back>120?"bad":"sun"}),above(v[3],`일꾼 ${S.w}명`,{tone:"ok"})]}; }},
      {n:"몰리는 때",k:"직접 해보기",h:"저녁에 몰려도 버텨요",
       b:`<p>파란 막대는 시간마다 들어오는 주문, 노란 막대는 그때 <b>밀린 일</b>이에요. 처리 속도를 바꿔 보세요.</p>`,
       c:S=>{ const d=day(S.cap); return ctl(range("처리 속도","cap",S.cap,140,340,20,`초당 ${S.cap}개`,"아껴서","넉넉히"))+`<p>${d.wait<1?"가장 바쁜 때도 바로 처리해요. 대신 새벽에는 일꾼 대부분이 놀아요.":`저녁에 몰린 일을 천천히 해치워요. 길면 <b>${mins(d.wait)}</b> 기다리지만 하나도 버리지 않아요.`}</p>`; },
       r:`큐는 몰린 일을 뒤로 미뤄 줄 뿐이에요. 하루 평균보다 처리 속도가 느리면 언젠가는 끝없이 쌓여요.`,
       scene:S=>{ const d=day(S.cap), a=chart(seq(24,h=>load(h*60+30)),{sp:25,w:18,d:44,y:-75,unit:.3,id:"in",lag:8}), top=Math.max(...day(140).out), b=chart(d.out,{sp:25,w:18,d:44,y:75,unit:130/top,id:"bk",lag:8,tone:()=>"sun"}), k=argmax(d.out); return {B:[...a,...b],L:[above(a[20],"20시 주문"),...(d.wait<1?[{id:"none",x:0,y:110,z:0,dy:34,text:"밀린 일 없음",tone:"ok"}]:[above(b[k],`${k+1}시까지 ${big(d.out[k])}개 밀림`,{tone:"sun"})])],V:[[290,75,130]]}; }},
      {n:"다시 하기",k:"직접 해보기",h:"일꾼이 쓰러지면 일은 어디로?",legend:EX,
       b:`<p>일꾼이 일을 꺼내면 큐는 지우지 않고 <b>30초 동안 가려만</b> 둬요. “다 했어요” 하고 말해야 진짜로 지워요.</p>`,
       c:S=>ctl(S.st===1?act("ack","“다 했어요” 말하기")+act("fall","일꾼 쓰러뜨리기",1):S.st===2?act("fall","30초 기다리기"):act("take",S.st===3?"처음부터":"일 꺼내기"))+`<p>${[S.tr?"30초가 지나 일이 <b>다시 나타났어요.</b> 다른 일꾼이 꺼내면 돼요.":"일을 꺼내 보세요.","가려져 있어서 다른 일꾼은 못 봐요.","일꾼이 말없이 사라졌어요. 하지만 일은 큐에 그대로 있어요.","큐가 이제야 일을 지웠어요. "+(S.tr>1?`${S.tr}번 만에 끝났네요.`:"한 번에 끝났어요.")][S.st]}</p>`,
       r:`30초보다 오래 걸리는 일이면 시간을 늘려 둬야 해요. 안 그러면 두 일꾼이 같은 일을 하게 돼요.`,
       scene:S=>{ const b=belt(-90,300), a=part("pack","job",S.st===1?165:-40,0,{z:S.st===1?0:34,w:48,d:44,h:36,m:S.st===2?"off":"sun"}), h=part("pack","ghost",-40,0,{z:34,w:48,d:44,h:36,m:"off"}), w=part("server","wk",280,-80,{m:"green",st:S.st===2?"bad":"ok",h:90}), w2=part("server","wk2",280,80,{m:"teal",h:90}), c=part("clock","ck",-90,-140,{t:S.st===1?.35:S.st===2?.8:0}); return {B:[b,...(S.st===3?[]:[a]),...(S.st===1?[h]:[]),w,w2,c],L:[under(b,"메시지 큐"),above(w,S.st===2?"쓰러졌어요":"일꾼 1",{tone:S.st===2?"bad":"mute"}),under(w2,"일꾼 2"),above(c,S.st===1||S.st===2?"가려 두는 30초":"시계",{tone:S.st===1||S.st===2?"sun":"mute"})],W:[link(b,w,{at:200}),link(b,w2,{at:200})]}; }},
      {n:"골칫거리",k:"직접 해보기",h:"자꾸 실패하는 일은 따로 빼요",
       b:`<p>3번 일은 내용이 깨져서 <b>몇 번을 해도 실패</b>해요. 순서대로 하나씩 하는 줄이라면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("몇 번까지 다시 할까요?","max",["될 때까지","세 번까지"],S.max)+GAP+playBtn("work","일 시작",330)+act("redo","처음부터",1))+`<p>${!S.t?"일을 시작해 보세요.":S.max?(S.dead?`3번을 옆 칸으로 빼고 <b>나머지는 모두</b> 할 수 있어요. 지금 ${S.fin}개 끝났어요.`:"앞에서부터 차례로 하고 있어요."):S.try>2?`3번에서 막혔어요. 뒤의 다섯 개는 <b>멀쩡한데도</b> 기다려요.`:"앞에서부터 차례로 하고 있어요."}</p>`,
       r:`이 옆 칸을 DLQ(데드 레터 큐)라고 해요. 여기에 쌓이면 사람에게 알리고, 고친 뒤 다시 넣어요.`,
       scene:S=>{ const b=belt(-70,400), w=part("server","wk",250,0,{m:"green",st:S.list[0]===BAD&&S.try?"bad":"ok"}), p=part("pad","dlq",140,170,{w:130,d:100}), B=S.list.map((id,i)=>part("pack","j"+id,100-i*48,0,{z:34,w:40,d:42,h:34,text:String(id),fs:18,m:id===BAD?"bad":"card"})); return {B:[b,w,p,...B,...(S.dead?[part("pack","j3",140,170,{z:10,w:40,d:42,h:34,text:"3",fs:18,m:"bad"})]:[])],L:[above(w,S.list[0]===BAD&&S.try?`${S.try}번째 실패`:"일꾼",{tone:S.list[0]===BAD&&S.try?"bad":"ok"}),{id:"q",x:-190,y:0,z:0,dy:66,text:"메시지 큐",tone:"mute"},under(p,"실패한 일 칸",{tone:S.dead?"sun":"mute"})],W:[{...link(b,w),arrow:1},{...link(w,p,{turn:"y"}),tone:S.max?"road":"mute",arrow:S.max}]}; }},
      {n:"한 번만",k:"직접 해보기",h:"같은 일이 두 번 와도 한 번만",
       b:`<p>일을 마치고 “다 했어요”를 말하기 직전에 쓰러지면, 끝난 일이 <b>또 와요</b>. 일 하나에 100점씩 주는 일꾼이에요.</p>`,
       c:S=>{ const now=ARR[S.i-1], rep=S.i>1&&ARR.slice(0,S.i-1).includes(now); return ctl(picks("일꾼의 버릇","note",["받는 대로 하기","한 번호 적어 두기"],S.note)+GAP+act("next",S.i>=ARR.length?"처음부터":"다음 일 받기"))+`<p>${!S.i?"일을 받아 보세요.":rep?(S.note?`${now}번은 공책에 있어요. <b>건너뛰어요.</b>`:`${now}번이 또 왔는데 모르고 <b>또 100점</b>을 줬어요!`):`${now}번은 처음 온 일이에요. 100점을 줘요.`}</p>`; },
       r:`번호 적기와 점수 주기는 한 묶음으로 함께 저장해야 해요. 사이에서 쓰러지면 다시 어긋나거든요.`,
       scene:S=>{ const got=ARR.slice(0,S.i), v=S.note?[...new Set(got)]:got, w=part("server","wk",-60,0,{m:"green"}), a=S.i?[part("pack","m"+S.i,-190,0,{z:34,w:52,d:48,h:40,text:String(got.at(-1)),fs:22,m:ARR.slice(0,S.i-1).includes(got.at(-1))?"bad":"sun"})]:[], book=S.note?[part("drawers","book",-60,-150,{r:2,c:2,w:92,d:44,h:66,open:-1})]:[], c=v.map((id,i)=>part("pack","c"+i,130+(i%3)*58,-30+Math.floor(i/3)*62,{w:46,d:44,h:26,text:"100",fs:15,m:v.indexOf(id)<i?"bad":"green"})); return {B:[belt(-250,210),w,...a,...book,...c],L:[{id:"qn",x:-250,y:0,z:0,dy:88,text:"메시지 큐",tone:"mute"},under(w,"일꾼"),...(S.note?[above(book[0],v.length?`한 번호: ${v.join(", ")}`:"빈 공책",{tone:"sun"})]:[]),...(a.length?[above(a[0],`${got.at(-1)}번 일`,{tone:"mute"})]:[]),{id:"pt",x:188,y:70,z:0,dy:34,text:`준 포인트 ${v.length*100}점`,tone:v.length>new Set(got).size?"bad":"ok"}],W:[{p:[[-140,0,2],[-108,0,2]],tone:"road"},{p:[[-12,0,2],[96,0,2]],tone:"road",arrow:1}],V:[[-260,0,0],[270,60,0]]}; }},
      {n:"순서",k:"직접 해보기",h:"일꾼이 여럿이면 순서가 엇갈려요",
       b:`<p>색깔은 손님, 숫자는 1 주문, 2 결제, 3 배송이에요. 뒤의 일이 <b>먼저 끝나기도</b> 해요.</p>`,
       c:S=>{ const o=many(S.wk,S.keyed); return ctl(picks("일을 나누는 법","keyed",["빈 일꾼 아무나","같은 손님은 같은 일꾼"],S.keyed)+GAP+range("일꾼","wk",S.wk,1,4,1,S.wk+"명","1명","4명"))+`<p>${S.wk===1?"일꾼이 하나면 순서대로지만 가장 오래 걸려요.":S.keyed?"한 손님의 일은 한 줄로 서니 <b>뒤바뀔 수 없어요.</b> 대신 한 일꾼에게 몰릴 수 있어요.":`4,000번 해 보니 손님 100명 중 <b>${Math.round(o.bad*100)}명</b>이 뒤바뀌었어요.`}</p>`; },
       r:`보통은 손님마다, 주문마다 순서만 지키면 충분해요.`,
       scene:S=>{ const o=run(S.wk,S.keyed,rng(4)), M=["acc","sun","green","violet"], y=k=>(k-(S.wk-1)/2)*112, B=[], L=[]; o.lane.forEach((l,k)=>{ const w=90+l.length*46; B.push(part("belt","ln"+k,-150+w/2-30,y(k),{w,d:62})); L.push({id:"wn"+k,x:-205,y:y(k),z:20,dy:-2,text:`일꾼 ${k+1}`,tone:"mute"}); l.forEach(([c,s],i)=>B.push(part("pack",`t${c}_${s}`,-120+i*46,y(k),{z:34,w:36,d:42,h:32,text:String(s+1),fs:18,m:M[c]}))); }); return {B,L:L.map(l=>({...l,x:l.x-20})),V:[[-150,170,0],[200,-170,60]]}; }}
    ]};
})();

const PUBSUB=(()=>{
  const NAME=["재고","배송","알림","포인트","추천","통계","정산","쿠폰"], POS=[[215,0],[0,190],[-215,0],[0,-190],[215,-190],[-215,190],[215,190],[-215,-215]], ONE=60, UP=.995;
  const PART=4, RATE=100, CAPA=150, own=c=>seq(c,k=>seq(PART,p=>p).filter(p=>p%c===k)), done=c=>own(c).reduce((a,o)=>a+Math.min(CAPA,o.length*RATE),0);
  const KEEP=[1,3,7], READ=300, back=S=>Math.min(S.down,KEEP[S.keep]*24), lost=S=>Math.max(0,S.down-KEEP[S.keep]*24), hr=h=>h>=24&&h%24===0?h/24+"일":h>=24?Math.floor(h/24)+"일 "+h%24+"시간":h<1?Math.round(h*60)+"분":num1(h)+"시간";
  const N=10000, boom=memo((late,p)=>{ const r=rng(17); let miss=0, twice=0; for(let i=0;i<N;i++){ if(!late){ if(r()<p/1000) miss++; } else while(r()<p/1000) twice++; } return {miss,twice}; });
  const SIT=[["비밀번호 확인",0,"답을 들어야 다음으로 갈 수 있어요. 바로 물어봐요."],["다섯 팀에 알리기",2,"듣는 팀이 여럿이고 앞으로도 늘 수 있어요."],["영상 작게 바꾸기",1,"일꾼 하나가 한 번만 하면 되는 오래 걸리는 일이에요."],["남은 좌석 확인",0,"지금 답이 필요해요. 조금 늦은 소식을 믿으면 두 번 팔 수 있어요."]], WAY=["바로 묻기","큐에 맡기기","소식 알리기"];
  const bus=(o={})=>part("hub","bus",-60,0,{m:"sun",icon:"bell",w:104,d:96,...o}), src=(o={})=>part("server","srv",-290,0,{m:"acc",...o});
  return {id:"pubsub",title:"소식 알리기",sub:"한 번만 알리면, 궁금한 쪽이 알아서 들어요.",legend:SIM,key:"publish subscribe 이벤트 토픽 구독 로그 offset 파티션 카프카 최종 일관성",
    init:()=>({step:0,n:4,mode:0,i:0,got:[0,0,0],since:[0,0],sent:0,len:5,a:3,b:5,re:0,c:2,down:30,keep:1,late:0,p:5,sit:0,ans:-1}),
    enter:S=>{ S.i=0; S.got=[0,0,0]; S.since=[0,0]; S.sent=0; S.len=5; S.a=3; S.b=5; S.re=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="mode"){ S.i=0; S.got=[0,0,0]; } if(k==="sit") S.ans=-1; },
    acts:{send:S=>{ if(S.i>=9){ S.i=0; S.got=[0,0,0]; return; } if(S.mode) S.got=S.got.map(v=>v+1); else S.got[S.i%3]++; S.i++; }, news:S=>{ if(S.sent<20) S.sent++; }, join:S=>{ if(S.since.length<4) S.since.push(S.sent); else S.since=[0,0]; },
      write:S=>{ if(S.len<10) S.len++; }, read:S=>{ S.a=Math.min(S.len,S.a+1); S.b=Math.min(S.len,S.b+1); }, rewind:S=>{ S.b=0; S.re=1; }},
    goals:[["직접 부르기의 거미줄",0],["한 번 알리고 여럿이 듣기",1],["지난 소식 다시 읽기",3],["여럿이 나눠 읽기",4],["빠지거나 두 번 오거나",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["알리는 데 걸린 시간",S.n*ONE+"ms",0],["모두 성공할 확률",(UP**S.n*100).toFixed(1)+"%",1]]; if(s===1) return [["알린 소식",S.i+"개",0],["세 곳이 받은 합",S.got.reduce((a,b)=>a+b)+"개",1]]; if(s===2) return [["듣는 곳",S.since.length+"곳",1],["주문 서비스에서 고친 코드","0줄",0]];
      if(s===3) return [["적힌 소식",S.len+"개",0],["알림이 읽은 자리",S.a+"번",0],["통계가 읽은 자리",S.b+"번",1]]; if(s===4) return [["들어오는 소식",`초당 ${PART*RATE}개`,0],["읽는 소식",`초당 ${done(S.c)}개`,1]]; if(s===5) return [["못 읽고 사라진 소식",big(lost(S)*3600*RATE)+"개",1],["따라잡는 데",hr(back(S)*RATE/(READ-RATE)),0]];
      if(s===6){ const o=boom(S.late,S.p); return [["빠진 소식",o.miss+"개",S.late?0:1],["두 번 한 소식",o.twice+"개",S.late?1:0]]; } return [["내가 고른 방법",S.ans<0?"?":WAY[S.ans],1]]; },
    steps:[
      {n:"거미줄",k:"직접 해보기",h:"일일이 전화를 돌려요",legend:"한 곳에 60ms, 성공할 확률 99.5%라고 보고 계산했어요.",
       b:`<p>주문이 생기면 주문 서비스가 재고, 배송, 알림을 <b>하나하나 직접</b> 불러요. 알릴 곳이 늘면 어떻게 될까요?</p>`,
       c:S=>ctl(range("알려야 할 곳","n",S.n,1,8,1,S.n+"곳","1곳","8곳"))+`<p>차례로 부르면 <b>${S.n*ONE}ms</b>가 걸려요. ${S.n>1?`한 곳이라도 실패할 확률은 ${((1-UP**S.n)*100).toFixed(1)}%로 커져요.`:"한 곳뿐이면 직접 부르는 게 가장 쉬워요."}</p>`,
       r:`시간과 실패만 문제가 아니에요. 새 팀이 생길 때마다 주문 서비스의 코드를 고쳐야 해요.`,
       scene:S=>{ const o=part("server","srv",0,0,{m:"acc",h:76,st:S.n>5?"busy":"ok"}), v=seq(S.n,i=>part("server","t"+i,...POS[i],{w:58,d:52,h:56,n:2,m:["green","violet","teal","navy"][i%4]})); return {B:[o,...v],L:[above(o,"주문",{tone:"sun"}),...v.map((b,i)=>under(b,NAME[i]))],W:v.map((b,i)=>({...(i<4?link(o,b):{p:[[Math.sign(POS[i][0])*48,Math.sign(POS[i][1])*42,2],[POS[i][0]*.84,POS[i][1]*.84,2]],tone:"road"}),flow:go2(1.5+i*.2,"sun",1)})),V:[[-215,190,0],[215,-190,0],[215,190,0]]}; }},
      {n:"방송하기",k:"직접 해보기",h:"큐와 방송은 무엇이 다를까요?",
       b:`<p>큐에 넣은 일은 <b>한 명</b>이 가져가요. 방송(<b>토픽</b>)에 올린 소식은 듣는 곳 <b>모두</b>가 한 부씩 받아요.</p>`,
       c:S=>ctl(picks("어디에 올릴까요?","mode",["큐","토픽"],S.mode)+GAP+act("send",S.i>=9?"비우기":"소식 하나 올리기"))+`<p>${!S.i?"올려 보고 오른쪽에 쌓이는 상자를 보세요.":S.mode?`소식 ${S.i}개를 세 곳이 각자 ${S.i}개씩 받았어요. 서로 다른 일을 할 때 좋아요.`:S.i<3?`${S.i}번째 소식은 일꾼 ${S.i}이 가져갔어요. 나머지는 못 받아요.`:`소식 ${S.i}개를 셋이 <b>나눠</b> 가졌어요. 같은 일을 나눠 할 때 좋아요.`}</p>`,
       r:`소식을 올리는 것을 발행(publish), 듣겠다고 신청하는 것을 구독(subscribe)이라고 해요.`,
       scene:S=>{ const a=src(), h=bus({icon:S.mode?"bell":"split",m:S.mode?"sun":"steel"}), v=[0,1,2].map(i=>part("server","s"+i,130,(i-1)*150,{h:72,m:["green","violet","teal"][i]})), hot=S.i?(S.mode?[0,1,2]:[(S.i-1)%3]):[], B=S.got.flatMap((n,k)=>seq(n,i=>part("pack",`g${k}_${i}`,205+(i%3)*36,(k-1)*150-20+Math.floor(i/3)%2*36,{z:Math.floor(i/6)*24,w:30,d:30,h:22,m:i===n-1&&hot.includes(k)?"sun":"card"}))); return {B:[a,h,...v,...B],L:[above(a,"주문 서비스"),above(h,S.mode?"토픽":"큐",{tone:"sun"}),...(S.mode?["재고","알림","통계"]:["일꾼 1","일꾼 2","일꾼 3"]).map((t,i)=>under(v[i],t))],W:[{...link(a,h),arrow:1},...v.map((x,i)=>({...link(h,x,{at:35}),flow:hot.includes(i)?go2(1.1,"sun",1):null}))],V:[[290,-150,0],[290,150,0]]}; }},
      {n:"듣는 곳 더하기",k:"직접 해보기",h:"새 팀은 구독만 하면 돼요",
       b:`<p>추천 팀이 새로 생겼어요. 주문 서비스는 <b>누가 듣는지 모르고</b>, 고칠 것도 없어요. 소식을 보내면서 새 팀을 붙여 보세요.</p>`,
       c:S=>ctl(act("news","주문 소식 보내기")+act("join",S.since.length<4?`${["추천","쿠폰"][S.since.length-2]} 팀 붙이기`:"두 팀으로 되돌리기",1))+`<p>${S.since.length>2?(S.since.at(-1)?`늦게 온 팀은 앞선 소식 ${S.since.at(-1)}개를 <b>못 들었어요.</b> 다음 단계에서 풀어요.`:"처음부터 들었으니 놓친 게 없어요."):S.sent?"이제 새 팀을 붙이고 또 보내 보세요.":"지금은 알림 팀과 통계 팀이 들어요."}</p>`,
       r:`대신 “이 소식을 누가 쓰지?”를 알기 어려워져요. 소식의 모양과 듣는 팀을 적어 두는 목록이 필요해요.`,
       scene:S=>{ const a=src(), h=bus(), T=["알림","통계","추천","쿠폰"], n=S.since.length, v=S.since.map((_,i)=>part("tower","tw"+i,190,(i-(n-1)/2)*(n>3?122:135),{w:66,d:60,h:78,m:i>1?"green":"white"})); return {B:[a,h,...v],L:[under(a,"주문 서비스"),above(h,`소식 ${S.sent}개`,{tone:"sun"}),...v.map((b,i)=>({id:"tl"+i,x:b.x+b.w+44,y:b.y-12,z:30,dy:0,text:`${T[i]} ${S.sent-S.since[i]}개`,tone:i>1?"ok":"mute"}))],W:[{...link(a,h),flow:S.sent?go2(1.6):null},...v.map(b=>({...link(h,b,{at:60}),flow:S.sent?go2(1.6,"sun",1):null}))],V:[[300,-190,40],[200,210,0]]}; }},
      {n:"기록 남기기",k:"직접 해보기",h:"소식을 지우지 않고 적어 둬요",
       b:`<p>소식을 공책에 <b>차례대로 적어 두고</b>, 읽는 쪽은 어디까지 읽었는지 <b>자기 번호만</b> 기억해요.</p>`,
       c:S=>ctl(act("read","둘 다 한 칸 읽기")+act("write","새 소식 적기",1)+act("rewind","통계만 처음으로 되감기",1))+`<p>${S.b===0?"통계 계산이 틀렸다면 이렇게 <b>처음부터 다시</b> 읽으면 돼요. 알림은 그대로예요.":S.re&&S.b<S.len?"통계가 옛 소식을 다시 읽고 있어요. 알림에는 아무 영향이 없어요.":S.a<S.len||S.b<S.len?`아직 안 읽은 소식이 알림 ${S.len-S.a}개, 통계 ${S.len-S.b}개예요.`:"둘 다 끝까지 읽었어요. 읽어도 소식은 지워지지 않아요."}</p>`,
       r:`이 공책을 로그, 읽은 자리를 오프셋이라고 해요. 카프카가 이 방식으로 널리 쓰여요.`,
       scene:S=>{ const x=i=>-265+i*59, B=seq(S.len,i=>part("pack","l"+i,x(i),0,{w:50,d:54,h:34,text:String(i+1),fs:20,m:i<Math.min(S.a,S.b)?"white":i<Math.max(S.a,S.b)?"sun":"card"})), p=part("person","ra",x(S.a)-30,-105,{m:"acc",w:40,d:40,h:60}), q=part("person","rb",x(S.b)-30,125,{m:"violet",w:40,d:40,h:60}); return {B:[...B,p,q],L:[above(p,`알림은 ${S.a}번까지`),under(q,S.b?`통계는 ${S.b}번까지`:"통계는 처음부터",{tone:S.b===0?"sun":"mute"})],W:[[[x(S.a)-30,-80,2],[x(S.a)-30,-32,2]],[[x(S.b)-30,100,2],[x(S.b)-30,32,2]]],V:[[x(9)+30,0,0],[x(0)-60,125,0],[x(10),-105,60]]}; }},
      {n:"나눠 읽기",k:"직접 해보기",h:"공책을 네 권으로 나눠요",
       b:`<p>소식이 많으면 공책을 여러 권(<b>파티션</b>)으로 나눠요. 한 팀 안에서는 <b>한 권을 한 명만</b> 읽어요. 한 명은 초당 150개까지 읽어요.</p>`,
       c:S=>ctl(range("한 팀의 읽는 일꾼","c",S.c,1,6,1,S.c+"명","1명","6명"))+`<p>${S.c>PART?`공책이 네 권뿐이라 <b>${S.c-PART}명은 놀아요.</b> 더 늘리려면 공책부터 나눠야 해요.`:S.c===PART?"한 명이 한 권씩. 딱 맞아요.":`들어오는 속도를 못 따라가요. 초당 <b>${PART*RATE-done(S.c)}개</b>씩 밀려요.`}</p>`,
       r:`순서는 한 권 안에서만 지켜져요. 그래서 같은 손님의 소식은 같은 권에 적어요. 다른 팀은 네 권을 따로 읽어요.`,
       scene:S=>{ const y=p=>(p-1.5)*104, b=seq(PART,p=>part("belt","pt"+p,-150,y(p),{w:270,d:60})), B=b.flatMap((_,p)=>seq(5,i=>part("pack",`p${p}_${i}`,-55-i*46,y(p),{z:34,w:36,d:40,h:26,m:["acc","sun","green","violet"][p]}))), v=seq(S.c,k=>part("person","c"+k,200,(k-(S.c-1)/2)*(S.c>4?78:104),{w:44,d:44,h:66,m:k<PART?"acc":"off"})), o=own(S.c); return {B:[...b,...B,...v],L:[{id:"pn",x:-290,y:y(0),z:34,dy:-34,text:"공책 1",tone:"mute"},{id:"pn4",x:-290,y:y(3),z:0,dy:38,text:"공책 4",tone:"mute"},...(S.c>PART?[under(v[S.c-1],"할 일 없음",{tone:"bad"})]:[]),above(v[0],"일꾼 1",{tone:"sun"})],W:o.flatMap((l,k)=>l.map(p=>({...link(b[p],v[k],{at:60+k*18}),flow:go2(1.8,"sun",1)}))),V:[[230,-215,60],[230,215,0]]}; }},
      {n:"늦은 독자",k:"직접 해보기",h:"오래 쉬면 따라잡을 수 있을까요?",legend:"소식은 초당 100개, 읽는 속도는 초당 300개로 계산했어요.",
       b:`<p>공책도 영원히 두지는 않아요. <b>보관 기간</b>이 지나면 앞장부터 버려요. 읽는 쪽이 멈췄다 돌아오면 어떻게 될까요?</p>`,
       c:S=>ctl(range("멈춰 있던 시간","down",S.down,6,96,6,hr(S.down),"6시간","4일")+picks("보관 기간","keep",KEEP.map(d=>d+"일"),S.keep))+`<p>${lost(S)?`앞의 <b>${hr(lost(S))}치</b>는 벌써 버려져서 영영 못 읽어요.`:`놓친 게 없어요. 밀린 걸 다 읽는 데 <b>${hr(back(S)*RATE/(READ-RATE))}</b> 걸려요.`}</p>`,
       r:`그래서 얼마나 뒤처졌는지(랙)를 늘 지켜봐요. 주말에 멈춰도 월요일에 고칠 수 있게 보관 기간을 넉넉히 둬요.`,
       scene:S=>{ const k=4.6, L0=lost(S)*k, K0=back(S)*k, x0=190-S.down*k, B=[part("bar","kept",190-K0/2,0,{w:K0,d:74,h:34,m:"acc"}),...(L0?[part("bar","lost",x0+L0/2,0,{w:L0-4,d:74,h:16,m:"off"})]:[]),part("server","srv",280,0,{h:80,m:"sun"}),part("person","ra",x0,110,{m:"violet",w:44,d:44,h:64})]; return {B,L:[under(B.at(-2),"지금 쓰는 곳",{tone:"mute"}),under(B.at(-1),"여기서 멈췄어요"),{id:"kp",x:190-K0/2,y:0,z:34,dy:-26,text:`남아 있는 ${hr(back(S))}치`,tone:"ok"},...(L0>60?[{id:"ls",x:x0+L0/2,y:-37,z:16,dy:-40,text:"버려졌어요",tone:"bad"}]:[])],W:[],V:[[-250,0,40],[-250,110,60]]}; }},
      {n:"전달 약속",k:"직접 해보기",h:"빠뜨리기, 아니면 두 번 하기",
       b:`<p>읽는 쪽은 ‘일하기’와 ‘읽은 자리 표시’를 해요. 둘 <b>사이에서 쓰러지면</b> 순서에 따라 결과가 달라요. 소식 10,000개로 해 봤어요.</p>`,
       c:S=>{ const o=boom(S.late,S.p); return ctl(picks("무엇을 먼저 할까요?","late",["표시 먼저","일 먼저"],S.late)+GAP+range("쓰러지는 때","p",S.p,0,20,1,S.p?`1,000번에 ${S.p}번`:"없음","없음","자주"))+`<p>${!S.p?"안 쓰러지면 어느 순서든 똑같아요.":S.late?`돌아와서 다시 하니 빠지지는 않아요. 대신 <b>${o.twice}번</b>은 또 했어요.`:`읽었다고 표시했는데 일은 못 했어요. <b>${o.miss}개</b>가 사라졌어요.`}</p>`; },
       r:`앞은 많아야 한 번, 뒤는 적어도 한 번이라고 불러요. 보통 뒤를 고르고, 두 번 와도 괜찮게 만들어요.`,
       scene:S=>{ const o=boom(S.late,S.p), a=part("belt","log",-250,0,{w:140,d:70}), x=S.late?[170,-60]:[-60,170], m=part("doc","mark",x[0],0,{w:64,d:24,h:78,m:"sun"}), w=part("server","work",x[1],0,{m:"green",h:86}), z=part("safe","crash",55,120,{icon:S.p?"x":"check",m:S.p?"bad":"steel",w:52,d:46,h:52}); return {B:[a,part("pack","e0",-225,0,{z:34}),part("pack","e1",-275,0,{z:34}),m,w,z],L:[under(a,"소식 로그"),above(m,"읽었다고 표시",{tone:S.late?"mute":"sun"}),above(w,"일하기",{tone:S.late?"sun":"mute"}),under(z,S.p?"여기서 쓰러짐":"멀쩡해요",{tone:S.p?"bad":"ok"}),...(S.p?[under(S.late?m:w,S.late?`또 한 일 ${o.twice}번`:`못 한 일 ${o.miss}개`,{tone:"bad"})]:[])],W:[{p:[[-172,0,2],[S.late?-108:-102,0,2]],tone:"road",arrow:1},{p:[[S.late?-12:-20,0,2],[S.late?128:122,0,2]],tone:S.p?"cut":"road",arrow:S.p?0:1}],V:[[230,0,0]]}; }},
      {n:"언제 쓸까",k:"직접 해보기",h:"모든 말을 방송하지는 않아요",legend:EX,
       b:`<p>소식은 편하지만 <b>조금 늦게</b> 닿고, 답도 바로 못 받아요. 네 가지 일에 알맞은 방법을 골라 보세요.</p>`,
       c:S=>{ const q=SIT[S.sit]; return ctl(picks("무슨 일인가요?","sit",SIT.map(s=>s[0]),S.sit)+GAP+picks("어떻게 할까요?","ans",WAY,S.ans))+`<p>${S.ans<0?"하나를 골라 보세요.":S.ans===q[1]?`맞아요. ${q[2]}`:["답을 기다릴 필요가 없는 일이에요. 기다리면 손님만 느려져요.","답이 지금 필요한지, 듣는 곳이 여럿인지 다시 보세요.","답이 필요한지, 한 번만 하면 되는 일인지 다시 보세요."][S.ans]}</p>`; },
       scene:S=>{ const ok=S.ans===SIT[S.sit][1], a=part("server","srv",-260,0,{m:"acc"}), mid=S.ans===1?[part("belt","q",-20,0,{w:210,d:66}),part("pack","q1",-20,0,{z:34}),part("pack","q2",35,0,{z:34})]:S.ans===2?[bus()]:[], v=(S.ans===2?[-1,0,1]:[0]).map(i=>part("server","r"+i,220,i*140,{h:78,m:"green"})), t={text:S.ans<0?"어떻게 전할까요?":ok?"잘 어울려요":"안 어울려요",tone:S.ans<0?"mute":ok?"ok":"bad"}; return {B:[a,...mid,...v],L:[under(a,"부탁하는 쪽"),{id:"verdict",x:-20,y:0,z:80,dy:-20,...t},under(v.at(-1),S.ans===2?"듣는 곳들":"받는 쪽")],W:mid.length?[{...link(a,mid[0]),flow:go2(1.4)},...v.map(b=>({...link(mid[0],b,{at:110}),flow:go2(1.4,"sun",1)}))]:[{...link(a,v[0],{off:-13}),flow:S.ans<0?null:go2(1.2),arrow:1},{...link(a,v[0],{off:17,back:1}),flow:S.ans<0?null:go2(1.2,"green"),arrow:1}]}; }}
    ]};
})();

const REALTIME=(()=>{
  const USERS=100000, EVERY=300, empty=t=>Math.exp(-t/EVERY), ONE=2000;
  // 롱 폴링: g초마다 새 소식, 대답을 미루는 한도는 30초, 2분 동안
  const SPAN=120, HOLD=30, hold=memo(g=>{ const out=[]; let t=0; while(t<SPAN-1e-9){ const news=(Math.floor(t/g+1e-9)+1)*g, e=Math.min(news,t+HOLD,SPAN); out.push([t,e,news<=t+HOLD&&news<=SPAN]); t=e; } return out; });
  const GAME=["경기 시작","1회초 안타","1회말 1점","3회초 동점","4회말 홈런","7회초 역전","8회말 동점","9회말 끝내기","경기 끝"];
  const HEAD=700, FR=b=>b<126?6:8;
  const CN=[1e4,5e4,1e5,5e5,1e6,5e6,1e7], MEM=[10,20,50], ROOM=8e9, need=S=>Math.ceil(CN[S.cn]*MEM[S.mem]*1e3/ROOM);
  // 서버가 다시 켜진 뒤 20,000명이 다시 붙는 모의실험 (1초에 2,000명까지 받아요)
  const NC=20000, CAP=2000, rush=memo(way=>{ const r=rng(3), T=400, due=seq(T+70,()=>[]), hits=Array(T).fill(0); for(let i=0;i<NC;i++) due[way===2?Math.floor(r()*4):0].push(0); let left=NC, tries=0, end=-1;
    for(let t=0;t<T&&left;t++){ const q=due[t]; hits[t]=q.length; tries+=q.length; for(let i=q.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [q[i],q[j]]=[q[j],q[i]]; } left-=Math.min(CAP,q.length); if(!left) end=t; q.slice(CAP).forEach(k=>{ const w=Math.min(32,2**k), d=way===0?1:way===1?w:1+Math.floor(r()*w*2); due[Math.min(T+69,t+d)].push(k+1); }); } return {hits,tries,end}; });
  return {id:"realtime",title:"실시간 연결",sub:"새 소식을 바로 보여 주려면, 누가 먼저 말을 걸어야 할까요?",legend:SIM,key:"polling long polling SSE WebSocket 웹소켓 하트비트 재연결 jitter 채팅 알림",
    init:()=>({step:0,t:5,g:20,up:1,sent:0,got:0,miss:0,body:20,cn:2,mem:1,way:0,n:3,bus:0,late:1,talk:0}), enter:S=>{ S.up=1; S.sent=S.got=2; S.miss=0; },
    acts:{news:S=>{ if(S.sent>=GAME.length){ S.sent=S.got=S.miss=0; return; } S.sent++; if(S.up){ S.got=S.sent; S.miss=0; } }, cut:S=>{ S.up=S.up?0:1; if(S.up){ S.miss=S.sent-S.got; S.got=S.sent; } else S.miss=0; }},
    goals:[["자꾸 물어보기의 값",0],["기다렸다 답하기",1],["흘려보내기와 이어 두기",2],["연결이 차지하는 자리",4],["다시 붙기와 서버 건너 말하기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["서버가 받는 물음",`초당 ${num(USERS/S.t)}번`,1],["평균 늦는 시간",num1(S.t/2)+"초",0]]; if(s===1) return [["2분 동안 물은 횟수",hold(S.g).length+"번",1],["1초마다 물었다면",SPAN+"번",0]]; if(s===2) return [["서버가 보낼 줄",S.sent+"줄",0],["화면에 나온 줄",S.got+"줄",1]];
      if(s===3){ const a=S.body+HEAD, b=S.body+FR(S.body); return [["매번 새로 부탁",num(a)+"바이트",0],["웹소켓",num(b)+"바이트",1]]; } if(s===4) return [["연결에 쓰는 메모리",bytes(CN[S.cn]*MEM[S.mem]*1e3),1],["안부 인사",`초당 ${num(CN[S.cn]/30)}번`,0]];
      if(s===5){ const o=rush(S.way); return [["모두 다시 붙은 때",o.end+1+"초 뒤",1],["보낸 시도",num(o.tries)+"번",0]]; } if(s===6) return [["둘이 같은 서버일 확률",Math.round(100/S.n)+"%",1]]; return [["추천",["폴링","폴링","SSE","웹소켓"][S.late*2+S.talk],1]]; },
    steps:[
      {n:"자꾸 묻기",k:"직접 해보기",h:"“새 소식 있어요?” 또 물어요",legend:"10만 명이 보고, 새 소식은 평균 5분에 하나라고 보고 계산했어요.",
       b:`<p>웹은 원래 손님이 물어야 서버가 답해요. 그래서 가장 쉬운 방법은 <b>몇 초마다 묻는</b> 거예요. <b>폴링</b>이라고 해요.</p>`,
       c:S=>ctl(range("물어보는 간격","t",S.t,1,60,1,S.t+"초","자주","가끔"))+`<p>100번 물으면 <b>${Math.floor(empty(S.t)*100)}번</b>쯤은 “없어요”를 들어요. ${S.t<4?"빨리 알지만 서버는 빈 대답에 지쳐요.":S.t<20?"더 자주 물으면 서버가 힘들고, 뜸하게 물으면 늦어요.":"서버는 편하지만 소식이 꽤 늦어요."}</p>`,
       r:`날씨처럼 몇 분 늦어도 되는 화면이라면 폴링으로 충분해요. 가장 단순해서 고장도 적어요.`,
       scene:S=>{ const n=Math.max(1,Math.ceil(USERS/S.t/ONE/5)), u=part("crowd","user",-290,0,{n:12,w:160,d:130}), c=part("clock","ck",-80,-120,{t:S.t/60*.99,w:80,d:80,h:96}), v=seq(10,i=>part("server","s"+i,110+Math.floor(i/5)*100,(i%5-2)*78,{w:56,d:50,h:54,n:3,m:"acc",st:i<n?(n>4?"busy":"ok"):"off"})); return {B:[u,c,...v],L:[under(u,"10만 명"),above(c,`${S.t}초마다`,{tone:"sun"}),above(v[5],n>4?"빈 대답만 잔뜩":"한가해요",{tone:n>4?"bad":"ok"})],W:[{p:[[-200,0,2],[72,0,2]],tone:"road",flow:go2(Math.min(4,.8+S.t*.12),"sun",S.t<8?4:2)}]}; }},
      {n:"오래 기다리기",k:"직접 해보기",h:"새 소식이 생길 때까지 대답을 미뤄요",
       b:`<p>서버가 “없어요” 대신 <b>잠깐만요</b> 하고 붙잡아 둬요. 소식이 생기면 바로 답하고, 30초가 지나면 빈손으로 답해요.</p>`,
       c:S=>{ const h=hold(S.g), y=h.filter(x=>x[2]).length; return ctl(range("새 소식이 오는 간격","g",S.g,5,60,5,S.g+"초","자주","가끔"))+`<p>노란 상자가 새 소식이에요. 2분 동안 <b>${h.length}번</b>만 묻고 소식 ${y}개를 생기자마자 받았어요.${S.g>HOLD?" 회색 막대는 빈손으로 끝난 물음이에요.":""}</p>`; },
       r:`롱 폴링이라고 해요. 특별한 기술 없이 보통 요청으로 되지만, 기다리는 요청이 서버 자리를 차지해요.`,
       scene:S=>{ const k=4.3, x0=-258, a=part("laptop","me",-190,-140,{w:96,d:72,h:74}), s=part("server","srv",130,-140,{m:"acc",h:86}), h=hold(S.g), B=h.flatMap(([f,e,y],i)=>[part("bar","h"+i,x0+(f+e)/2*k,60,{w:Math.max(4,(e-f)*k-4),d:46,h:22,m:y?"acc":"off"}),...(y?[part("pack","n"+i,x0+e*k-11,60,{z:22,w:16,d:36,h:24,m:"sun"})]:[])]); return {B:[a,s,...B],L:[above(a,"나"),above(s,"대답을 미루는 서버",{tone:"sun"}),{id:"t0",x:x0,y:90,z:0,dy:26,text:"0초",tone:"mute"},{id:"t1",x:x0+SPAN*k,y:90,z:0,dy:26,text:"2분",tone:"mute"}],W:[{...link(a,s),flow:go2(3,"sun",1)}]}; }},
      {n:"흘려보내기",k:"직접 해보기",h:"서버가 계속 이어서 말해요",legend:EX,
       b:`<p>한 번 부탁하면 서버가 답을 <b>끝내지 않고</b> 새 줄을 계속 흘려보내요. 야구 문자 중계를 보내다가 연결을 끊어 보세요.</p>`,
       c:S=>ctl(act("news",S.sent>=GAME.length?"처음부터":"새 소식 보내기")+act("cut",S.up?"연결 끊기":"다시 잇기",1))+`<p>${!S.up?(S.sent>S.got?`<b>${S.sent-S.got}줄</b>이 화면에 못 왔어요. 다시 이어 보세요.`:"끊겼어요. 이때 새 소식을 보내면요?"):S.miss?`“${S.got-S.miss}번까지 받았어요” 하니 놓친 <b>${S.miss}줄</b>을 이어 보내 줬어요.`:S.got?`${S.got}번: ${GAME[S.got-1]}`:"아직 소식이 없어요."}</p>`,
       r:`SSE라고 해요. 끊기면 브라우저가 스스로 다시 잇고 마지막 번호를 알려 줘요. 놓친 줄을 다시 보내는 건 서버가 할 일이에요.`,
       scene:S=>{ const s=part("server","srv",-260,0,{m:"acc"}), l=part("laptop","me",250,0,{w:128,d:96,h:98,text:S.up&&S.got?S.got+"번":"",ui:S.up?"blank":"err",fs:26}), v=seq(S.sent-S.got,i=>part("doc","g"+(S.got+i),-160+i*34,-70,{w:30,d:14,h:38,m:"bad"})), f=S.up?seq(Math.min(4,S.got),i=>part("doc","g"+(S.got-1-i),130-i*62,0,{z:4,w:34,d:16,h:42,m:i?"white":"sun"})):[]; return {B:[s,l,...v,...f],L:[under(s,"중계 서버"),above(l,S.up?"이어져 있어요":"끊겼어요",{tone:S.up?"ok":"bad"}),...(v.length?[{id:"wt",x:-160,y:-70,z:38,dy:-26,text:`못 보낸 ${v.length}줄`,tone:"bad"}]:[])],W:[{...link(s,l),tone:S.up?"road":"cut",flow:S.up?go2(2.4,"green",2):null}],V:[[0,-70,60]]}; }},
      {n:"이어 두기",k:"직접 해보기",h:"전화처럼 서로 아무 때나 말해요",legend:"HTTP 머리말은 묻고 답하기를 합쳐 700바이트로 어림했어요.",
       b:`<p><b>웹소켓</b>은 연결 하나를 열어 두고 양쪽이 언제든 말해요. 매번 긴 머리말을 붙이지 않아도 돼요. 빨강은 머리말, 파랑은 할 말이에요.</p>`,
       c:S=>{ const a=S.body+HEAD, b=S.body+FR(S.body); return ctl(range("한 번에 할 말","body",S.body,10,2000,10,num(S.body)+"바이트","짧은 채팅","긴 글"))+`<p>웹소켓이 <b>${num1(Math.round(a/b*10)/10)}배</b> 가벼워요. ${S.body<200?"짧은 말을 자주 할수록 차이가 커요.":S.body<900?"말이 길어지면 차이가 줄어요.":"할 말이 길면 머리말은 별로 무겁지 않아요."}</p>`; },
       r:`첫인사는 보통 HTTP 요청으로 하고, “이제 웹소켓으로 바꿔요” 하며 갈아타요.`,
       scene:S=>{ const k=.062, a=part("laptop","me",-300,-80,{w:96,d:72,h:74}), b=part("server","srv",-70,-80,{m:"acc",h:88}), two=(id,x,head)=>[part("bar",id+"b",x,40,{w:72,d:62,h:Math.max(3,S.body*k),m:"acc",grow:1}),part("bar",id+"h",x,40,{z:Math.max(3,S.body*k),w:72,d:62,h:Math.max(3,head*k),m:"bad"})], p=two("p",160,HEAD), q=two("w",295,FR(S.body)); return {B:[a,b,...p,...q],L:[under(a,"나"),above(b,"서버"),above(p[1],num(S.body+HEAD)),above(q[1],num(S.body+FR(S.body)),{tone:"ok"}),under(p[0],"매번 새로",{z:0}),under(q[0],"웹소켓",{z:0})],W:[{...link(a,b,{off:-13}),flow:go2(1.3,"sun",2)},{...link(a,b,{off:17,back:1}),flow:go2(1.1,"acc",2)}],V:[[295,40,175]]}; }},
      {n:"차지한 자리",k:"직접 해보기",h:"가만히 있어도 자리를 써요",legend:"서버 한 대가 연결에 메모리 8GB를 쓴다고 보고 계산했어요.",
       b:`<p>보통 요청은 답하면 떠나지만, 이어 둔 연결은 <b>말이 없어도</b> 메모리를 차지해요. 살아 있는지 30초마다 안부도 물어요.</p>`,
       c:S=>ctl(range("동시에 이어 둔 사람","cn",S.cn,0,6,1,big(CN[S.cn])+"명","1만","1,000만")+picks("연결 하나의 메모리","mem",MEM.map(m=>m+"KB"),S.mem))+`<p>메모리만 따져도 서버 <b>${need(S)}대</b>가 필요해요. ${need(S)===1?"이 정도는 한 대에도 들어가요.":"말 한마디 없어도 이만큼은 켜 둬야 해요."}</p>`,
       r:`연결마다 드는 메모리는 프로그램과 설정에 따라 크게 달라요. 꼭 직접 재 보고 정해요.`,
       scene:S=>{ const n=need(S), v=Math.min(20,n), u=part("crowd","user",-230,0,{w:230,d:190,h:44,n:4+S.cn*7}), B=seq(v,i=>part("server","s"+i,55+Math.floor(i/5)*78,(i%5-(Math.min(5,v)-1)/2)*76,{w:56,d:50,h:54,n:3,m:"acc",st:n>1?"busy":"ok"})); return {B:[u,...B],L:[under(u,big(CN[S.cn])+"명"),above(B[Math.floor((v-1)/5)*5],n>20?`서버 ${n}대 (그림은 20대)`:`서버 ${n}대`,{tone:n>20?"bad":"sun"})],W:[{p:[[-106,0,2],[16,0,2]],tone:"road",flow:go2(2,"green",2)}],V:[[290,-150,60],[290,150,0]]}; }},
      {n:"우르르 다시",k:"직접 해보기",h:"서버가 켜지자 2만 명이 몰려요",
       b:`<p>서버가 다시 켜지면 끊긴 사람이 <b>한꺼번에</b> 달려와요. 1초에 2,000명만 받을 수 있어요. 막대는 첫 24초 동안 1초마다 온 시도예요.</p>`,
       c:S=>ctl(picks("거절당하면?","way",["1초 뒤 또","점점 늦게","점점 늦게 + 흩뜨리기"],S.way))+`<p>${["숫자로는 빨리 끝나지만 처음 몇 초는 <b>만 명 넘게</b> 두드려요. 진짜 서버라면 또 쓰러지기 쉬워요.","쉬는 시간이 똑같아서 <b>또 같은 때에</b> 몰려요. 사이사이 서버는 놀고요.","첫 시도부터 제비뽑기로 때를 정해요. <b>물결이 낮아지고</b> 시도도 절반 아래로 줄어요."][S.way]}</p>`,
       r:`이렇게 일부러 흩뜨리는 것을 지터(jitter)라고 해요. 서버를 끌 때도 조금씩 나눠 끊으면 덜 몰려요.`,
       scene:S=>{ const o=rush(S.way), h=o.hits.slice(0,24), B=chart(h,{sp:25,w:19,d:56,unit:170/NC,id:"r",lag:10,min:3,tone:i=>h[i]>CAP*2?"bad":h[i]>CAP?"sun":"acc"}), k=argmax(h); return {B,L:[above(B[k],`가장 큰 물결 ${num(h[k])}명`,{tone:"bad"}),{id:"s1",x:-288,y:40,z:0,dy:30,text:"켜진 때",tone:"mute"},{id:"s2",x:288,y:40,z:0,dy:30,text:"24초 뒤",tone:"mute"}],V:[[-288,0,170]]}; }},
      {n:"서버 건너",k:"직접 해보기",h:"친구가 다른 서버에 붙어 있어요",legend:"사람이 서버에 고르게 붙는다고 보고 계산했어요.",
       b:`<p>새봄이 보낸 말은 새봄이 붙은 서버까지만 와요. 하늘은 <b>다른 서버</b>에 붙어 있어요. 어떻게 전할까요?</p>`,
       c:S=>ctl(range("서버","n",S.n,1,5,1,S.n+"대","1대","5대")+picks("서버끼리","bus",["서로 몰라요","소식으로 이어요"],S.bus))+`<p>${S.n===1?"한 대뿐이면 바로 전해져요. 서버를 늘리는 순간 문제가 생겨요.":S.bus?"서버마다 방송을 듣다가, 자기한테 붙은 사람의 말이면 전해 줘요.":"하늘이 붙은 서버는 새봄의 말이 있었는지도 몰라요."}</p>`,
       r:`사람이 아주 많으면 “누가 어느 서버에 있는지” 적어 두고 그 서버에만 보내기도 해요.`,
       scene:S=>{ const y=i=>(i-(S.n-1)/2)*96, v=seq(S.n,i=>part("server","s"+i,0,y(i),{w:60,d:54,h:62,n:3,m:i===0||i===S.n-1?"acc":"navy"})), a=part("phone","pa",-250,Math.min(-75,y(0)),{icon:"chat"}), ok=S.n===1||S.bus, b=part("phone","pb",-250,Math.max(75,y(S.n-1)),{icon:ok?"chat":"clock",c:ok?"#3b8152":"#8a99ad"}), h=S.bus&&S.n>1?[part("hub","bus",220,0,{m:"sun",icon:"bell"})]:[]; return {B:[a,b,...v,...h],L:[above(a,"새봄"),under(b,ok?"하늘: 왔어요!":"하늘: 안 와요",{tone:ok?"ok":"bad"}),...(h.length?[above(h[0],"함께 듣는 방송",{tone:"sun"})]:[])],W:[{...link(a,v[0],{at:-120}),flow:go2(1.4)},{...link(v.at(-1),b,{at:-120}),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null},...h.flatMap(x=>v.map((q,i)=>({...link(i?x:q,i?q:x,{at:110}),flow:go2(1.6,i?"green":"sun",1)})))]}; }},
      {n:"고르기",k:"직접 해보기",h:"두 가지만 물어보면 돼요",legend:EX,
       b:`<p>얼마나 빨리 알아야 하는지, 누가 말하는지 정하면 방법이 좁혀져요.</p>`,
       c:S=>{ const k=S.late*2+S.talk; return ctl(picks("소식이 늦어도 되나요?","late",["몇 분은 괜찮아요","바로 알아야 해요"],S.late)+GAP+picks("누가 말하나요?","talk",["거의 서버만","서로 자주"],S.talk))+`<p>${["<b>폴링</b>이면 충분해요. 날씨 화면처럼요.","몇 분 늦어도 되면 <b>폴링</b>과 보통 요청으로 충분해요. 게시판 댓글처럼요.","<b>SSE</b>가 간단해요. 문자 중계, 알림, 진행률처럼요.","<b>웹소켓</b>이 어울려요. 채팅, 함께 그리는 칠판, 게임처럼요."][k]}</p>`; },
       r:`어떤 방법이든 연결은 언젠가 끊겨요. 다시 이었을 때 놓친 소식을 채우는 길을 꼭 만들어 둬요.`,
       scene:S=>{ const k=S.late*2+S.talk, a=[part("monitor","me0",-210,0,{icon:"globe"}),part("laptop","me1",-210,0),part("monitor","me2",-210,0,{data:[.2,.3,.25,.6,.5,.9]}),part("phone","me3",-210,0,{icon:"chat",w:58,h:110})][k], s=part("server","srv",210,0,{m:"acc"}), m=k<2?part("clock","md",-20,-130,{t:.6}):part("hub","mh",-20,-130,{icon:k===2?"play":"loop",m:k===2?"green":"violet",w:84,d:76,h:28}); return {B:[a,s,m],L:[under(a,["날씨 화면","게시판","문자 중계","채팅"][k]),under(s,"서버"),above(m,["폴링","폴링","SSE","웹소켓"][k],{tone:"sun"})],W:k===3?[{...link(a,s,{off:-14}),flow:go2(1.2,"sun",3)},{...link(a,s,{off:16,back:1}),flow:go2(1.2,"acc",3)}]:k===2?[{...link(s,a),flow:go2(1.3,"green",4),arrow:1}]:[{...link(a,s),flow:go2(4,"sun",1),arrow:1}]}; }}
    ]};
})();

const STREAM=(()=>{
  const ROWS=1e8, SPEED=10000, BOOT=30, EVERY=[86400,21600,3600,600,60], ENAME=["하루","6시간","1시간","10분","1분"], jobT=e=>BOOT+ROWS*e/86400/SPEED, lag=e=>e/2+jobT(e), mach=e=>86400/e*jobT(e)/3600;
  const span=s=>s<90?Math.round(s)+"초":s<5400?num(s/60)+"분":(s/3600).toFixed(1)+"시간";
  const DOC=[["사과","배","사과"],["배","포도"],["사과","포도","포도"]], WORD=["사과","배","포도"], CNT=DOC.map(d=>WORD.map(w=>d.filter(x=>x===w).length)), FRUIT=["bad","sun","violet"];
  const WORK=320, crew=memo((w,twin)=>{ const r=rng(8), t=seq(w,()=>WORK/w*(.88+r()*.24)), slow=Math.floor(w/2); t[slow]*=4; const mid=pickP(t,.5); if(twin) t[slow]=Math.min(t[slow],mid+WORK/w); return {t,slow,end:Math.max(...t)}; });
  const MENU=["김밥","라면","떡볶이"], MC=["green","sun","bad"], MW=[.45,.8,1];
  // 한 시간 동안의 결제: 5분마다 하나씩, 그리고 4분 사이에 10건이 몰려요. [시각, 몰린 것인지]
  const ALARM=11, pay=b=>[...seq(12,i=>[i*5+2.5,0]),...seq(10,i=>[b+i*.4+.2,1])], wins=S=>seq(S.over?11:6,i=>{ const f=i*(S.over?5:10); return {f,n:pay(S.b).filter(([t])=>t>=f&&t<f+10).length}; });
  // 늦게 오는 자료: 90%는 평균 20초, 10%는 평균 4분 늦어요. 5분짜리 창
  const LATE=(()=>{ const r=rng(21); return seq(20000,()=>[r()*300,r()<.9?expo(r,20):expo(r,240)]); })(), missed=memo(a=>LATE.filter(([t,d])=>t+d>300+a*60).length/LATE.length);
  const VAL=seq(20,i=>[3,1,4,1,5,9,2,6,5,3][i%10]), sumTo=n=>VAL.slice(0,n).reduce((a,b)=>a+b,0);
  const SIT=[["이번 달 월급 계산",0,"한 달치를 모두 모아 정확하게 세면 돼요. 다시 세기도 쉬워요."],["도난 카드 막기",1,"다음 날 알면 늦어요. 결제하는 순간 살펴야 해요."],["어제 매출 보고서",0,"아침에 한 번이면 충분해요. 모아서 하는 쪽이 싸고 단순해요."],["지금 뜨는 검색어",1,"몇 분만 지나도 옛 소식이에요. 오는 대로 세야 해요."]];
  return {id:"stream",title:"모아서, 흘려서",sub:"쌓인 자료를 한꺼번에 셀까요, 들어올 때마다 셀까요?",legend:SIM,key:"batch streaming MapReduce 맵리듀스 배치 스트리밍 윈도 워터마크 체크포인트",
    init:()=>({step:0,e:0,ph:0,w:8,twin:0,n:0,cnt:[0,0,0],r:rng(12),last:0,b:18,over:0,al:1,pos:0,save:0,every:5,redo:0,sit:0,ans:-1}),
    enter:S=>{ S.ph=0; S.n=0; S.cnt=[0,0,0]; S.r=rng(12); S.pos=S.save=S.redo=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="sit") S.ans=-1; if(k==="every") S.pos=S.save=S.redo=0; },
    acts:{phase:S=>{ S.ph=(S.ph+1)%4; }, tick:S=>{ if(S.n>=60) return false; const u=S.r(); S.last=MW.findIndex(x=>u<x); S.cnt[S.last]++; S.n++; }, zero:S=>{ S.n=0; S.cnt=[0,0,0]; S.r=rng(12); },
      run:S=>{ if(S.pos>=20) return false; S.pos++; if(S.pos%S.every===0) S.save=S.pos; }, crash:S=>{ if(S.pos>=20){ S.pos=S.save=S.redo=0; return; } S.redo+=S.pos-S.save; S.pos=S.save; },},
    goals:[["모아서 하기의 좋은 점과 늦음",0],["나눠서 세고 합치기",1],["오는 대로 세기",3],["시간을 창으로 자르기",4],["늦은 자료와 다시 시작하기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["숫자가 늦는 정도",span(lag(EVERY[S.e])),1],["하루에 기계가 일한 시간",mach(EVERY[S.e]).toFixed(1)+"시간",0]]; if(s===1) return [["단계",["나누기","따로 세기","낱말끼리 모으기","합치기"][S.ph],1]]; if(s===2){ const o=crew(S.w,S.twin); return [["모두 끝난 때",Math.round(o.end)+"분",1],["보통 일꾼은",Math.round(pickP(o.t,.5))+"분",0]]; }
      if(s===3) return [["들어온 주문",S.n+"개",0],["숫자가 늦는 정도","거의 없음",1]]; if(s===4){ const m=Math.max(...wins(S).map(w=>w.n)); return [["한 창에서 가장 많은 결제",m+"건",1],["경보",m>=ALARM?"울렸어요":"못 울렸어요",1]]; } if(s===5) return [["빠뜨린 자료",(missed(S.al)*100).toFixed(1)+"%",1],["결과 나오는 때",S.al?`${S.al}분 뒤`:"바로",0]];
      if(s===6) return [["지금까지 합",sumTo(S.pos),0],["저장한 자리",S.save+"번",0],["다시 한 일",S.redo+"개",1]]; return [["내가 고른 방법",S.ans<0?"?":["모아서","흘려서"][S.ans],1]]; },
    steps:[
      {n:"모아서",k:"직접 해보기",h:"하루치를 쌓아 두고 한 번에 세요",legend:"하루 1억 줄, 초당 1만 줄 처리, 켜는 데 30초로 계산했어요.",
       b:`<p>빨래를 모아서 돌리듯, 자료를 쌓았다가 한꺼번에 처리하는 게 <b>배치</b>예요. 얼마나 자주 돌릴까요?</p>`,
       c:S=>ctl(range("돌리는 간격","e",S.e,0,4,1,ENAME[S.e]+"마다","하루","1분"))+`<p>${S.e===0?"기계는 가장 적게 일해요. 대신 화면의 숫자는 평균 한나절 전 이야기예요.":S.e<3?"자주 돌릴수록 숫자가 새로워져요. 켜는 시간은 아직 티가 별로 안 나요.":S.e===3?"숫자가 꽤 새로워졌어요. 켜고 끄느라 기계가 1시간쯤 더 일해요.":"하루에 1,440번이나 켜고 꺼요. 기계가 일하는 시간이 <b>다섯 배</b>가 됐어요."}</p>`,
       r:`배치는 단순하고, 틀리면 다시 돌리면 돼요. 그래서 정산과 보고서에 여전히 많이 써요.`,
       scene:S=>{ const n=[24,14,8,4,1][S.e], p=part("pad","pile",-220,0,{w:210,d:180}), B=seq(n,i=>part("pack","b"+i,-280+(i%4)*40,-44+Math.floor(i/4)%3*44,{z:10+Math.floor(i/12)*28,w:34,d:36,h:26})), s=part("server","srv",50,0,{m:"acc",h:120,w:92,d:78}), m=part("monitor","mon",270,0,{data:[.3,.4,.35,.6,.5,.8]}), c=part("clock","ck",50,-150,{t:[1,.5,.25,.1,.03][S.e]*.99}); return {B:[p,...B,s,m,c],L:[under(p,`${ENAME[S.e]}치를 쌓아요`),above(c,ENAME[S.e]+"마다",{tone:"sun"}),under(m,`${span(lag(EVERY[S.e]))} 전 숫자`,{tone:S.e>2?"ok":"bad"})],W:[{...link(p,s),arrow:1},{...link(s,m),arrow:1}]}; }},
      {n:"나눠서 세기",k:"직접 해보기",h:"공책 세 권의 낱말을 세요",
       b:`<p>혼자 세면 오래 걸려요. 셋이 <b>각자 세고</b>, 같은 낱말끼리 모아 <b>합쳐요</b>. 이 방법이 <b>맵리듀스</b>예요.</p>`,
       c:S=>ctl(act("phase",["셋이 나눠 세기","같은 낱말끼리 모으기","합치기","처음부터"][S.ph]))+`<p>${["공책마다 낱말이 섞여 있어요.","각자 자기 공책만 봐요. 서로 물어볼 일이 없어서 <b>동시에</b> 할 수 있어요.","사과는 사과끼리, 배는 배끼리 옮겨요. 자료가 가장 많이 오가는 때예요.","낱말마다 한 명이 더하면 끝이에요. 사과 3, 배 2, 포도 3."][S.ph]}</p>`,
       r:`공책이 수만 권이어도 방법은 같아요. 나눠 세는 일을 맵, 합치는 일을 리듀스라고 해요.`,
       scene:S=>{ const y=i=>(i-1)*140, B=[], L=[]; if(S.ph===0) DOC.forEach((d,i)=>{ const q=part("doc","d"+i,-250,y(i),{w:66,d:24,h:78}); B.push(q); d.forEach((w,j)=>B.push(part("pack",`w${i}_${j}`,-120+j*96,y(i),{w:78,d:46,h:34,text:w,fs:19,m:FRUIT[WORD.indexOf(w)]}))); L.push(above(q,`공책 ${i+1}`,{tone:"mute"})); });
         else if(S.ph===1) CNT.forEach((v,i)=>{ const q=part("server","m"+i,-240,y(i),{h:72,m:"acc"}); B.push(q); let k=0; v.forEach((c,w)=>{ if(c) B.push(part("pack",`c${i}_${w}`,-100+k++*112,y(i),{w:92,d:48,h:36,text:`${WORD[w]} ${c}`,fs:19,m:FRUIT[w]})); }); L.push(above(q,`일꾼 ${i+1}`,{tone:"mute"})); });
         else WORD.forEach((t,w)=>{ const v=CNT.map((r,i)=>[r[w],i]).filter(q=>q[0]), sum=v.reduce((a,q)=>a+q[0],0); B.push(part("pad","r"+w,-10,y(w),{w:S.ph===2?330:180,d:86})); if(S.ph===2) v.forEach(([c,i],k)=>B.push(part("pack",`c${i}_${w}`,-10+(k-(v.length-1)/2)*106,y(w),{z:10,w:92,d:48,h:36,text:`${t} ${c}`,fs:19,m:FRUIT[w]}))); else B.push(part("pack",`c${v[0][1]}_${w}`,-10,y(w),{z:10,w:120,d:60,h:22+sum*16,text:`${t} ${sum}`,fs:25,m:FRUIT[w]})); }); return {B,L,V:[[-290,170,0],[160,-170,60]]}; }},
      {n:"꼴찌 기다리기",k:"직접 해보기",h:"가장 느린 한 명이 끝을 정해요",
       b:`<p>혼자 하면 320분 걸리는 일을 나눴어요. 그런데 일꾼 하나가 <b>네 배 느려요</b>. 합치려면 꼴찌까지 기다려야 해요.</p>`,
       c:S=>{ const o=crew(S.w,S.twin); return ctl(range("일꾼","w",S.w,4,20,2,S.w+"명","4명","20명")+picks("느린 일꾼이 보이면","twin",["기다려요","같은 일을 하나 더 맡겨요"],S.twin))+`<p>${S.twin?`한가한 일꾼이 같은 일을 다시 해서 <b>${Math.round(o.end)}분</b>에 끝나요. 먼저 끝난 쪽만 써요.`:`나머지는 ${Math.round(pickP(o.t,.5))}분쯤이면 끝났는데, 한 명 때문에 <b>${Math.round(o.end)}분</b>이 걸려요.`}</p>`; },
       r:`일이 한 일꾼에게 몰려도 똑같이 꼴찌가 생겨요. 아주 흔한 낱말 하나를 한 명이 다 세는 때처럼요.`,
       scene:S=>{ const o=crew(S.w,S.twin), B=chart(o.t,{sp:Math.min(66,560/S.w),w:Math.min(48,560/S.w-7),d:60,unit:.52,id:"w",lag:15,tone:i=>i===o.slow?(S.twin?"sun":"bad"):"acc"}); return {B,L:[above(B[o.slow],S.twin?`둘이 함께 ${Math.round(o.end)}분`:`꼴찌 ${Math.round(o.end)}분`,{tone:S.twin?"sun":"bad"})]}; }},
      {n:"오는 대로",k:"직접 해보기",h:"세던 숫자에 하나씩 더해요",
       b:`<p><b>스트리밍</b>은 자료가 올 때마다 바로 처리해요. 처음부터 다시 세지 않고, <b>기억해 둔 숫자</b>에 하나만 더해요.</p>`,
       c:S=>{ const m=Math.max(...S.cnt), k=S.cnt.map((v,i)=>v===m?i:-1).filter(i=>i>=0); return ctl(playBtn("tick","주문 받기",240)+act("zero","비우기",1))+`<p>${!S.n?"어제 보고서에는 없는, 지금 막 들어오는 주문이에요.":k.length>1?`${k.map(i=>MENU[i]).join(", ")}이 ${m}개로 같아요. 숫자가 바로바로 바뀌어요.`:`지금까지 가장 많이 팔린 건 <b>${MENU[k[0]]} ${m}개</b>예요. 하루 한 번 배치라면 내일에야 알아요.`}</p>`; },
       r:`이 기억해 둔 숫자를 상태라고 해요. 메모리에만 두면 멈출 때 사라져서 따로 저장해 둬요. 뒤에서 해 봐요.`,
       scene:S=>{ const b=part("belt","belt",-230,0,{w:220,d:66}), q=seq(Math.min(4,S.n),i=>part("pack","o"+(S.n-1-i),-150-i*50,0,{z:34,w:38,d:40,h:28,m:i?"card":MC[S.last]})), c=part("chip","st",-20,0,{icon:"save",w:100,d:100}), v=S.cnt.map((n,i)=>part("bar","c"+i,120+i*86,0,{w:60,d:60,h:6+n*4.6,m:MC[i],grow:1})); return {B:[b,...q,c,...v],L:[under(b,"들어오는 주문"),under(c,"세던 숫자"),...v.map((x,i)=>above(x,S.cnt[i]+"개",{tone:S.n&&i===S.last?"sun":"mute"})),...v.map((x,i)=>under(x,MENU[i]))],W:[link(b,c),{...link(c,v[0]),arrow:1}],V:[[292,0,150]]}; }},
      {n:"시간 창",k:"직접 해보기",h:"10분에 11건이면 경보를 울려요",
       b:`<p>끝없는 자료는 <b>시간 창</b>으로 잘라 세요. 평소에는 5분에 1건인데, 도둑이 4분 동안 10건을 긁어요. <b>그때를 옮겨</b> 보세요.</p>`,
       c:S=>{ const m=Math.max(...wins(S).map(w=>w.n)); return ctl(range("도둑이 시작한 때","b",S.b,10,46,1,S.b+"분","10분","46분")+picks("창의 모양","over",["10분씩 딱 잘라","5분씩 겹치게"],S.over))+`<p>${m>=ALARM?(S.over?"겹치는 창은 창과 창 사이에 걸친 일도 잡아요.":"이번에는 한 창 안에 들어와서 잡았어요. 다른 때로 옮겨 보세요."):"몰린 때가 <b>두 창에 갈라져서</b> 놓쳤어요!"}</p>`; },
       r:`고정 창, 겹치는 창이라고 불러요. 겹치면 같은 결제를 두 번 세는 만큼 일이 늘어요.`,
       scene:S=>{ const k=9.4, x0=-282, w=wins(S), mx=Math.max(...w.map(z=>z.n)), hot=w.findIndex(q=>q.n===mx), B=[part("bar","line",0,120,{w:564,d:66,h:6,m:"pad"}),...pay(S.b).map(([t,h],i)=>part("pack","e"+i,x0+t*k,120+(h?15:-15),{z:6,w:h?4:9,d:24,h:20,m:h?"bad":"sun"})),...w.map((q,i)=>part("bar","w"+i,x0+(q.f+5)*k,S.over&&i%2?-85:0,{w:84,d:56,h:6+q.n*8,m:q.n>=ALARM?"bad":"acc",grow:1}))], b=B.find(z=>z.id==="w"+hot); return {B,L:[above(b,`${w[hot].f}~${w[hot].f+10}분 ${mx}건`,{tone:mx>=ALARM?"bad":"sun"}),{id:"t0",x:x0,y:137,z:0,dy:28,text:"0분",tone:"mute"},{id:"t1",x:-x0,y:137,z:0,dy:28,text:"60분",tone:"mute"}],V:[[0,-110,120]]}; }},
      {n:"늦은 자료",k:"직접 해보기",h:"지하철에서 보낸 기록이 늦게 와요",legend:"10개 중 1개가 평균 4분 늦는다고 보고 2만 개로 계산했어요.",
       b:`<p>12시 4분에 누른 기록이 12시 7분에 도착하기도 해요. 5분짜리 창을 닫기 전에 <b>얼마나 더 기다릴까요?</b></p>`,
       c:S=>ctl(range("더 기다리는 시간","al",S.al,0,10,1,S.al?S.al+"분":"안 기다림","바로 닫기","10분"))+`<p>${S.al===0?`<b>${(missed(0)*100).toFixed(1)}%</b>를 빠뜨려요. 결과는 바로 나와요.`:S.al<5?`${(missed(S.al)*100).toFixed(1)}%를 빠뜨려요. 처음 1분을 기다리는 게 가장 효과가 커요.`:`거의 다 담았지만 결과가 ${S.al}분이나 늦어요. 더 기다려도 얻는 게 적어요.`}</p>`,
       r:`“이 시각까지는 다 왔다고 볼게요”라는 표시가 워터마크예요. 그 뒤에 온 자료는 버리거나, 결과를 고쳐서 다시 내보내요.`,
       scene:S=>{ const m=missed(S.al), a=part("phone","me",-290,30,{icon:"clock",w:56,h:104}), c=part("clock","ck",-110,-150,{t:S.al/10*.99,st:S.al>6?"bad":"ok",w:84,d:84,h:100}), bk=part("bucket","bk",70,30,{n:Math.round((1-m)*20),max:20,w:120,d:120,h:150}), n=Math.round(m*100), v=seq(n,i=>part("pack","l"+i,222+(i%3)*42,-8+Math.floor(i/3)*42,{w:32,d:32,h:22,m:"bad"})); return {B:[a,c,bk,...v],L:[under(a,"지하철 안"),above(c,S.al?`${S.al}분 더 기다림`:"바로 닫음",{tone:"sun"}),under(bk,`100개 중 ${100-n}개 담음`,{tone:"ok"}),...(n?[above(v[Math.min(2,n-1)],`${n}개 놓침`,{tone:"bad",dy:-34})]:[])],W:[{p:[[-255,30,2],[2,30,2]],tone:"road",flow:go2(2.6,"sun",3)}],V:[[322,10,40],[262,118,0]]}; }},
      {n:"중간 저장",k:"직접 해보기",h:"게임처럼 저장하고 이어서 해요",
       b:`<p>자료 20개를 차례로 더해요. 가끔 <b>읽은 자리와 합계를 함께</b> 저장해요. 돌리다가 기계를 꺼 보세요.</p>`,
       c:S=>ctl(range("저장 간격","every",S.every,2,10,1,S.every+"개마다","자주","가끔")+playBtn("run","계속 더하기",360)+act("crash",S.pos>=20?"처음부터":"기계 끄기",1))+`<p>${S.pos>=20?`합계 ${sumTo(20)}. ${S.redo?"중간에 꺼졌는데도 답이 똑같아요.":"안 꺼지고 끝났어요."}`:S.redo?`저장한 자리로 돌아가요. 지금까지 <b>${S.redo}개</b>를 다시 했어요.`:"자주 저장하면 덜 되돌아가지만 저장하느라 바빠요."}</p>`,
       r:`체크포인트라고 해요. 앞에서 본 로그처럼 지난 자료를 다시 읽을 수 있어야 이 방법이 통해요.`,
       scene:S=>{ const x=i=>-287+i*30, B=VAL.map((v,i)=>part("pack","v"+i,x(i),0,{w:25,d:40,h:12+v*5,m:i<S.save?"green":i<S.pos?"sun":"card"})), s=part("server","srv",x(S.pos)-15,-105,{w:60,d:54,h:66,n:3,m:"acc"}), k=part("safe","sv",x(S.save)-15,95,{icon:"save",w:52,d:44,h:50}); return {B:[...B,s,k],L:[above(s,S.pos?`${S.pos}번까지 더함`:"시작 전",{tone:"sun"}),under(k,S.save?`${S.save}번에 저장`:"아직 저장 없음",{tone:S.save?"ok":"mute"})],W:[[[x(S.pos)-15,-74,2],[x(S.pos)-15,-24,2]],[[x(S.save)-15,70,2],[x(S.save)-15,24,2]]],V:[[x(20),-105,70],[x(0)-30,95,0],[x(20),95,0]]}; }},
      {n:"고르기",k:"직접 해보기",h:"모아서 할까요, 흘려서 할까요?",legend:EX,
       b:`<p>“이 숫자가 하루 늦으면 무슨 일이 생길까?”를 물어보면 쉬워요. 네 가지 일을 골라 보세요.</p>`,
       c:S=>{ const q=SIT[S.sit]; return ctl(picks("무슨 일인가요?","sit",SIT.map(s=>s[0]),S.sit)+GAP+picks("어떻게 할까요?","ans",["모아서","흘려서"],S.ans))+`<p>${S.ans<0?"하나를 골라 보세요.":S.ans===q[1]?`맞아요. ${q[2]}`:S.ans?"할 수는 있지만 밤낮으로 켜 두고 늦은 자료까지 챙겨야 해요. 그만큼 급한가요?":"하루를 기다려도 괜찮은 일일까요? 다시 생각해 봐요."}</p>`; },
       r:`둘 다 쓰는 곳도 많아요. 흘려서 바로 보여 주고, 밤에 모아서 정확한 값으로 맞춰요.`,
       scene:S=>{ const ok=S.ans===SIT[S.sit][1], f=S.ans===1, s=part("server","srv",70,0,{m:f?"green":"acc",st:S.ans<0?"off":"ok",h:110}), it=[["doc",{w:70,d:24,h:84}],["safe",{icon:"shield"}],["monitor",{data:[.3,.5,.4,.7,.6,.8]}],["monitor",{icon:"search"}]][S.sit], o=part(it[0],"out"+S.sit,270,0,it[1]), src=f?[part("belt","belt",-160,0,{w:240,d:66}),...seq(4,i=>part("pack","g"+i,-75-i*56,0,{z:34,m:"sun"}))]:[part("pad","pile",-170,0,{w:180,d:150}),...seq(12,i=>part("pack","g"+i,-220+(i%3)*50,-24+Math.floor(i/3)%2*48,{z:10+Math.floor(i/6)*30}))]; return {B:[...src,s,o],L:[under(src[0],S.ans<0?"들어오는 자료":f?"오는 대로":"모았다가"),above(o,SIT[S.sit][0],{tone:"mute"}),above(s,S.ans<0?"어떻게 할까요?":ok?"잘 어울려요":"안 어울려요",{tone:S.ans<0?"":ok?"ok":"bad"})],W:[{...link(src[0],s),arrow:1,flow:f?go2(1.2):null},{...link(s,o),arrow:1}]}; }}
    ]};
})();
