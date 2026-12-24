"use strict";
/* ═════════ 9장 처음부터 설계하기 ═════════ */
// 이 장에서 더한 부품: 자동차(위에서 본 작은 차)와 의자
ART.car=(w,d,h,o)=>{ const m=mat(o,"acc"), k=h*.22; let s=""; for(const x of [w*.12,w*.66]) s+=cube(x,-1,0,w*.2,d+2,k*1.6,MAT.navy); return s+cube(0,0,k,w,d,h*.42,m)+cube(w*.2,d*.1,k+h*.42,w*.5,d*.8,h*.36,MAT.white)+onF(w*.26,k+h*.48,w*.38,h*.22,d*.9,"#35445f")+onR(d*.2,k+h*.48,d*.6,h*.22,w*.7,"#35445f")+onR(d*.1,k+h*.12,d*.2,h*.14,w,"#ffe3a1")+onR(d*.7,k+h*.12,d*.2,h*.14,w,"#ffe3a1"); };
ART.seat=(w,d,h,o)=>{ const m=mat(o,"acc"); return cube(w*.1,d*.1,0,w*.8,d*.8,h*.2,MAT.navy)+cube(0,0,h*.2,w,d*.26,h*.8,m)+cube(0,d*.26,h*.2,w,d*.74,h*.26,m)+(o.icon?ico(o.icon,"T",w*.5,d*.6,h*.46,Math.min(w,d)*.6,"#fff",3):""); };
Object.assign(SIZE,{car:[58,30,32],seat:[44,44,46]});

const SHORT=(()=>{
  const AZ="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", name=(v,n)=>{ let s=""; for(let i=0;i<n;i++){ s=AZ[v%62]+s; v=Math.floor(v/62); } return s; };
  const MK=[1e4,1e5,1e6,1e7,1e8], RT=[10,100,1000], DAY=86400, REC=500, all=n=>62**n;
  const wps=S=>MK[S.mk]/DAY, rps=S=>wps(S)*RT[S.rt], sec=v=>v>=1?big(v)+"번":v.toFixed(1)+"번";
  const span=d=>d>=365?big(d/365)+"년":d>=1?num(d)+"일":d*24>=1?num(d*24)+"시간":num(Math.max(1,d*1440))+"분";
  // 두 글자 이름 3,844개에서 3,000번 무작위로 뽑아 겹친 횟수를 세요
  const clash=memo(()=>{ const r=rng(62), got=new Set(), sum=[0]; let first=0; for(let i=1;i<=3000;i++){ const v=Math.floor(r()*3844), hit=got.has(v); got.add(v); sum[i]=sum[i-1]+(hit?1:0); if(hit&&!first) first=i; } return {sum,first}; });
  // 주소 100만 개, k번째 인기 주소가 1/k만큼 눌린다고 볼 때 앞의 k개가 차지하는 몫
  const H=memo(k=>{ let s=0; for(let i=1;i<=k;i++) s+=1/i; return s; }), KEEP=[0,100,1000,1e4,1e5,1e6], hit=S=>H(KEEP[S.keep])/H(1e6), RPS=10000;
  const REQ=["긴 주소를 주면 짧은 주소를 만들어요. 짧은 주소를 누르면 <b>원래 주소로 보내</b> 줘요. 몇 번 눌렀는지도 세요.","누르면 <b>눈 깜짝할 새</b> 옮겨 가야 해요. 나눠 준 주소는 오래 살아 있고, 이름이 서로 겹치면 안 돼요.","이름 꾸미기와 자세한 통계 화면은 다음에 해요. <b>무엇을 뺄지</b> 정해야 처음 버전이 끝나요."];
  // 부품 목록 N=[id,그림,x,y,이름,값,이름표 위로?,이름표 색]과 길 목록 E=[에서,으로,link 값]을 그림으로. on은 짐이 흐르는 길의 번호
  const map=(N,E,on)=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up,tone] of N){ const b=at[id]=part(art,id,x,y,q||{}); B.push(b); if(t) L.push((up?above:under)(b,t,{tone:tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const NODE=[["cr","crowd",-310,0,"사용자",{w:110,d:100,n:6}],["lb","hub",-155,0,"로드 밸런서",{w:84,d:78,h:30},1],["mk","server",0,-155,"만드는 서버",{h:84,m:"acc"},1],["go","server",0,155,"안내하는 서버",{h:84,m:"acc"}],["id","hub",155,-310,"번호 창구",{m:"violet",icon:"hash",w:84,d:78,h:30},1],["ck","safe",155,-155,"주소 검사",{icon:"shield"}],["db","db",310,-155,"이름 장부"],["ca","chip",155,20,"캐시",{w:84,d:84},1],["q","belt",155,155,"누름 기록 줄",{w:120,d:46,h:28}],["ct","db",310,155,"누른 횟수",{m:"teal",w:80,d:80,h:66}]];
  const EDGE=[["cr","lb"],["lb","mk"],["lb","go"],["mk","id",{at:80}],["mk","ck"],["ck","db"],["go","ca",{at:70}],["ca","db",{turn:"x"}],["go","q"],["q","ct"]];
  const PLAN=[["주소 만들기",[0,1,3,4,5],"번호 창구에서 받은 번호로 이름을 짓고, 나쁜 주소인지 검사한 뒤 <b>이름 장부</b>에 적어요."],["주소 누르기",[0,2,6,7],"캐시에 있으면 바로 보내 주고, 없을 때만 이름 장부에 다녀와요. 읽기가 많아서 이 길이 가장 넓어요."],["횟수 세기",[0,2,8,9],"안내가 끝나면 ‘눌렀어요’ 쪽지만 줄에 넣어요. 뒤에서 모아 세니 <b>안내가 느려지지 않아요.</b>"]];
  const BAD=[
    ["캐시 멈춤","모든 요청이 장부로 몰려요. 장부를 여러 벌 복사해 두고, 넘치는 요청은 잠깐 거절해서 <b>장부까지 쓰러지는 일</b>을 막아요.","장부가 받는 요청","크게 늘어요",
      [["cr","crowd",-310,0,"사용자",{w:120,d:110,n:9}],["go","server",-100,0,"안내하는 서버",{m:"acc"}],["ca","chip",70,-150,"멈춤",{m:"off",icon:"x"},1,"bad"],["db","db",250,-70,"이름 장부",{st:"busy"},1],["d2","db",250,90,"복사본",{st:"busy"}]],[["cr","go"],["go","ca",{turn:"y",tone:"cut"}],["go","db",{at:120}],["go","d2",{at:120}]],[0,2,3]],
    ["번호 창구 멈춤","서버마다 번호를 1,000개씩 미리 받아 뒀어요. 창구가 멈춰도 <b>남은 번호로</b> 당분간 만들 수 있어요.","누르기","멀쩡해요",
      [["id","hub",-240,-60,"멈춤",{st:"off",icon:"hash"},1,"bad"],["mk","server",0,-60,"만드는 서버",{m:"acc"},1],["tk","doc",0,110,"남은 번호 640개",{m:"sun",w:60,d:22,h:62},0,"ok"],["db","db",240,-60,"이름 장부"]],[["id","mk",{tone:"cut"}],["tk","mk"],["mk","db"]],[1,2]],
    ["횟수 세는 곳 멈춤","쪽지가 줄에 쌓일 뿐, 안내는 그대로예요. 고친 뒤 <b>밀린 쪽지부터</b> 세면 돼요.","누르기","멀쩡해요",
      [["cr","crowd",-310,-40,"사용자",{w:120,d:110,n:9}],["go","server",-90,-40,"안내하는 서버",{m:"acc"},1],["to","tower",170,-130,"원래 주소",{h:100},1],["q","belt",50,130,"밀린 쪽지",{w:190,d:50,h:30}],["ct","db",270,130,"멈춤",{st:"bad",m:"teal"},1,"bad"],...seq(5,i=>["m"+i,"mail",-20+i*34,130,"",{z:30,w:28,d:14,h:20,m:"sun",delay:i*80}])],[["cr","go"],["go","to",{at:40}],["go","q",{turn:"y"}],["q","ct",{tone:"cut"}]],[0,1,2]],
    ["나쁜 주소 신고","짧은 주소는 어디로 가는지 안 보여서 속임수에 쓰이기도 해요. 만들 때 검사하고, 나중에 신고되면 <b>경고 화면</b>으로 바꿔요.","신고된 주소","경고를 띄워요",
      [["me","laptop",-260,0,"누른 사람",{ui:"err"}],["go","server",-30,0,"안내하는 서버",{m:"acc"}],["ck","safe",-30,-170,"주소 검사",{icon:"shield"},1],["to","tower",220,0,"나쁜 곳",{m:"bad",h:100},1,"bad"]],[["me","go"],["ck","go"],["go","to",{tone:"cut"}]],[1]]];
  return {id:"shorturl",title:"짧은 주소 만들기",sub:"긴 주소에 짧은 이름을 붙이고, 누르면 원래 자리로 보내 줘요.",legend:EX,key:"URL shortener 단축 주소 base62 301 302 리다이렉트 키 생성",
    init:()=>({step:0,req:0,mk:2,rt:1,code:0,n:0,len:5,way:0,made:500,keep:3,bad:0,plan:0}), enter:S=>{ S.n=0; }, changed:(S,k)=>{ if(k==="code") S.n=0; },
    acts:{tap:S=>{ S.n++; }},
    goals:[["요구와 크기 정하기",1],["301과 302의 차이",2],["이름 길이와 겹침",4],["읽기가 많을 때의 캐시",5],["고장과 나쁜 주소",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["만들기",`초당 ${sec(wps(S))}`,0],["누르기",`초당 ${sec(rps(S))}`,1],["5년치 장부",bytes(MK[S.mk]*365*5*REC),0]];
      if(s===2) return [["누른 횟수",S.n+"번",0],["우리 서버가 본 횟수",(S.code?S.n:Math.min(1,S.n))+"번",1]]; if(s===3) return [["만들 수 있는 이름",big(all(S.len))+"개",0],["다 쓰기까지",span(all(S.len)/MK[S.mk]),1]];
      if(s===4) return [["만든 이름",num(S.made)+"개",0],["겹친 횟수",S.way?"0번":num(clash().sum[S.made])+"번",1]]; if(s===5) return [["캐시가 답한 비율",pct(hit(S)),0],["장부로 가는 요청",`초당 ${num(RPS*(1-hit(S)))}번`,1]]; if(s===6) return [[BAD[S.bad][2],BAD[S.bad][3],1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"무엇을 만들지부터 정해요",
       b:`<p>긴 주소는 옮겨 적기도, 문자로 보내기도 힘들어요. 짧은 이름을 붙여 주는 서비스를 만들어 봐요. 먼저 <b>요구 사항</b>을 정해요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`면접이나 회의에서도 그림보다 요구를 먼저 물어요. 요구가 다르면 답도 달라지거든요.`,
       scene:S=>{ const a=part("laptop","me",-260,0,{ui:"blank",text:"아주 긴 주소",fs:15}), b=part("server","go",-20,0,{m:"acc",icon:"link"}), c=part("phone","ph",220,0,{icon:"link",w:58,h:104}), x=S.req===1?[part("clock","ck",-20,-190,{t:.12}),part("safe","sf",130,-190)]:[part("monitor","mo",40,-190,S.req?{st:"off",icon:"star",c:"#7d8896"}:{data:[.1,.25,.2,.5,.45,.8,.9]})];
         return {B:[a,b,c,...x],L:[under(a,"긴 주소"),under(b,"짧게 바꾸기",{tone:"sun"}),under(c,"짧은 주소"),...(S.req===1?[above(x[0],"빠르게"),above(x[1],"겹치지 않게")]:[above(x[0],S.req?"통계는 다음에":"누른 횟수",{tone:S.req?"mute":""})])],W:[{...link(a,b),flow:go2(1.5)},{...link(b,c),flow:go2(1.5,"green")}]}; }},
      {n:"어림하기",k:"직접 해보기",h:"만들기보다 누르기가 훨씬 많아요",legend:"막대 높이는 10배마다 한 칸씩 커져요.",
       b:`<p>짧은 주소는 한 번 만들고 <b>여러 번</b> 눌러요. 두 숫자로 크기를 짐작해요.</p>`,
       c:S=>ctl(range("하루에 새로 만드는 주소","mk",S.mk,0,4,1,big(MK[S.mk])+"개","1만","1억")+range("주소 하나를 누르는 횟수","rt",S.rt,0,2,1,num(RT[S.rt])+"번","10번","1,000번"))+`<p>${big(MK[S.mk])}개 ÷ 86,400초 = 만들기 초당 <b>${sec(wps(S))}</b>, 누르기는 그 ${num(RT[S.rt])}배예요.</p>`,
       r:`장부는 한 줄에 500바이트로 잡았어요. 장부는 작고 읽기는 많다는 점이 열쇠예요.`,
       scene:S=>{ const lg=v=>10+Math.log10(1+v*10)*24, c=part("crowd","cr",-260,0,{n:4+S.mk*4}), a=part("bar","bw",-60,0,{h:lg(wps(S)),grow:1}), b=part("bar","br",80,0,{h:lg(rps(S)),m:"sun",grow:1}), d=part("db","db",250,0,{n:2+S.mk,h:50+S.mk*22}); return {B:[c,a,b,d],L:[under(c,"사용자"),above(a,"만들기"),above(b,"누르기",{tone:"sun"}),above(d,bytes(MK[S.mk]*365*5*REC)),under(d,"이름 장부")],V:[[80,0,190]]}; }},
      {n:"단순한 그림",k:"직접 해보기",h:"말투에 따라 결과가 달라요",
       b:`<p>서버가 장부에서 원래 주소를 찾아 “저리 가세요” 해요. 이걸 <b>리다이렉트</b>라고 해요.</p>`,
       c:S=>ctl(picks("서버가 하는 말","code",["301 아주 이사","302 잠깐 저기"],S.code)+GAP+act("tap",S.n?"한 번 더 누르기":"짧은 주소 누르기"))+`<p>${!S.n?"몇 번 눌러 보고 우리 서버가 본 횟수를 견줘 보세요.":S.code?`누를 때마다 우리 서버에 들러요. 그래서 <b>${S.n}번 모두</b> 셀 수 있어요.`:S.n===1?"처음이라 서버에 들렀어요. 브라우저가 새 주소를 기억해 둬요.":"브라우저가 기억한 주소로 <b>바로 갔어요.</b> 서버는 편하지만 이번 누름은 세지 못해요."}</p>`,
       r:`301의 답은 브라우저가 기억해 둘 수 있어요. 횟수를 세거나 목적지를 바꿔야 하면 302를, 서버 짐을 덜려면 301을 골라요.`,
       scene:S=>{ const via=S.n>0&&(S.code||S.n===1), direct=S.n>1&&!S.code, a=part("laptop","me",-280,0,{ui:S.n?"web":"blank"}), b=part("server","go",-20,-60,{m:"acc"}), d=part("db","db",200,-60), t=part("tower","to",40,170); return {B:[a,b,d,t],L:[under(a,"나"),above(b,"안내하는 서버"),above(d,"이름 장부"),under(t,"원래 주소",{tone:"sun"})],W:[{...link(a,b,{at:-130}),flow:via?go2(1.2):null},{...link(b,d),flow:via?go2(1.2,"acc",1):null},{...link(a,t,{turn:"y"}),flow:S.n?go2(1.6,direct?"green":"sun",1):null}]}; }},
      {n:"이름 길이",k:"직접 해보기",h:"몇 글자면 넉넉할까요?",legend:SIM,
       b:`<p>숫자와 영어 대소문자를 쓰면 한 자리에 <b>62가지</b>가 들어가요. 글자 수만큼 62를 곱해요.</p>`,
       c:S=>ctl(range("이름 길이","len",S.len,3,8,1,S.len+"글자","3글자","8글자")+range("하루에 새로 만드는 주소","mk",S.mk,0,4,1,big(MK[S.mk])+"개","1만","1억"))+`<p>62를 ${S.len}번 곱하면 <b>${big(all(S.len))}개</b>. ${all(S.len)/MK[S.mk]<3650?`${span(all(S.len)/MK[S.mk])} 만에 동나요. 한 글자만 늘려도 62배가 돼요.`:"10년은 거뜬해요. 더 길게 하면 옮겨 적기만 힘들어져요."}</p>`,
       r:`이 방법을 base62라고 해요. 헷갈리는 0과 O를 빼고 쓰기도 해요.`,
       scene:S=>{ const v=Math.floor(all(S.len)*.7131), t=name(v,S.len), w=62, B=[...t].map((c,i)=>({id:"ch"+i,x:(i-S.len/2)*w+4,y:-30,z:0,w:w-8,d:60,h:54,face:c,fs:30,tone:i===S.len-1?"sun mono":"mono",delay:i*40})), y=all(S.len)/MK[S.mk]/365, k=part("clock","ck",-40,-190,{t:Math.max(.02,Math.min(1,y/10))*.999,st:y<10?"bad":"ok",w:100,d:100,h:120}); return {B:[k,...B],L:[{id:"t",x:0,y:30,z:0,dy:84,text:`62 × 62 × … = ${big(all(S.len))}개`,tone:"sun"},above(k,y<10?`${span(y*365)}이면 끝`:"10년 넘게",{tone:y<10?"bad":"ok"})]}; }},
      {n:"겹침",k:"직접 해보기",h:"이름이 겹치면 큰일이에요",legend:"두 글자 이름 3,844개로 실제로 뽑아 본 결과예요.",
       b:`<p>이름을 무작위로 뽑거나, <b>번호를 묶음으로</b> 받아 글자로 바꿀 수 있어요.</p>`,
       c:S=>ctl(picks("이름 고르기","way",["무작위로 뽑기","번호 나눠 받기"],S.way)+GAP+range("만든 이름","made",S.made,100,3000,100,num(S.made)+"개","100개","3,000개"))+`<p>${S.way?"서버마다 다른 묶음을 쓰니 안 겹쳐요. 다음 주소를 짐작하지 못하게 번호를 <b>한 번 뒤섞어</b> 써요.":`${num(clash().first)}번째에 벌써 처음 겹쳤고, 지금까지 <b>${num(clash().sum[S.made])}번</b>이에요. 자리가 찰수록 더 자주 겹쳐요.`}</p>`,
       r:`무작위로 뽑을 때는 장부가 같은 이름을 거절하게 하고, 거절되면 다시 뽑아요.`,
       scene:S=>{ if(S.way){ const h=part("hub","id",-250,0,{m:"violet",icon:"hash"}), v=[0,1,2].map(i=>part("server","sv"+i,-20,(i-1)*150,{h:80,m:"acc"})), p=[0,1,2].map(i=>part("doc","tk"+i,150,(i-1)*150,{w:54,d:20,h:60,m:["sun","white","violet"][i],delay:i*80})); return {B:[h,...v,...p],L:[under(h,"번호 창구"),...p.map((b,i)=>({id:"r"+i,x:b.x+90,y:b.y+10,z:20,dy:0,text:`${num(i*1000+1)}번부터 ${num(S.made/3)}개`,tone:"mute"}))],W:v.flatMap((x,i)=>[{...link(h,x,{at:-140}),flow:go2(1.8,"sun",1)},link(x,p[i])])}; }
         const s=clash().sum, v=seq(10,i=>s[(i+1)*300]-s[i*300]), at=Math.min(9,Math.ceil(S.made/300)-1), B=chart(v,{sp:52,w:42,d:62,unit:1.05,id:"cl",tone:i=>i<=at?"bad":"off"}); return {B,L:[above(B[at],`${num(s[S.made])}번 겹침`,{tone:"bad"}),{id:"a",x:-234,y:60,z:0,dy:34,text:"처음 300개",tone:"mute"},{id:"b",x:234,y:60,z:0,dy:34,text:"마지막 300개",tone:"mute"}]}; }},
      {n:"캐시",k:"직접 해보기",h:"인기 주소는 손 닿는 곳에",legend:SIM,
       b:`<p>이름과 원래 주소의 짝은 거의 바뀌지 않아요. 캐시에 두기 딱 좋죠. 주소 <b>100만 개</b>를 초당 10,000번 누를 때 몇 개를 담을까요?</p>`,
       c:S=>ctl(range("캐시에 담는 주소","keep",S.keep,0,5,1,num(KEEP[S.keep])+"개","안 담음","100만 개"))+`<p>${!S.keep?"캐시가 없으면 초당 10,000번이 고스란히 장부로 가요.":S.keep===5?"모두 담으면 장부는 거의 쉬어요. 대신 메모리가 많이 들어요.":`전체의 <b>${KEEP[S.keep]/1e4}%</b>만 담고도 ${pct(hit(S))}를 캐시가 답해요. 몇몇 주소에 누름이 몰리기 때문이에요.`}</p>`,
       r:`k번째 인기 주소가 1등의 1/k만큼 눌린다고 보고 계산했어요. 실제로도 많은 서비스에서 비슷하게 몰려요.`,
       scene:S=>{ const h=hit(S), a=part("crowd","cr",-350,0,{w:120,d:110,n:8}), b=part("server","go",-160,0,{m:"acc",h:90}), c=part("chip","ca",30,0,S.keep?{w:70+S.keep*10,d:70+S.keep*10}:{m:"off",w:76,d:76}), d=part("db","db",240,0,{st:h<.3?"busy":"ok"}); return {B:[a,b,c,d],L:[under(a,"초당 10,000번"),above(c,S.keep?`${pct(h)} 답해요`:"비어 있음",{tone:S.keep?"sun":"mute"}),above(d,`초당 ${num(RPS*(1-h))}번`,{tone:h<.3?"bad":"ok"}),under(d,"이름 장부")],W:[{...link(a,b),flow:go2(1.2,"sun",2)},{...link(b,c),flow:go2(1.2,"sun",2)},{...link(c,d),flow:S.keep===5?null:go2(h>.7?4:h>.4?2.4:1.2,"bad",h>.4?1:3)}]}; }},
      {n:"탈이 나면",k:"직접 해보기",h:"하나씩 멈춰 볼까요?",
       b:`<p>설계는 멀쩡할 때보다 <b>탈이 났을 때</b> 차이가 나요. 무엇이 멈추면 어디까지 번지는지 봐요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","bad",BAD.map(b=>b[0]),S.bad))+`<p>${BAD[S.bad][1]}</p>`,
       r:`누르기는 끝까지 지키고 만들기와 세기는 잠깐 미뤄도 돼요. 무엇을 먼저 지킬지 미리 정해 두면 덜 당황해요.`,
       scene:S=>map(...BAD[S.bad].slice(4))},
      {n:"완성 그림",k:"직접 해보기",h:"모아 보면 이런 모습이에요",
       b:`<p>정답은 하나가 아니에요. 지금까지의 고민을 모으면 <b>이런 방법</b>이 있어요. 길을 골라 따라가 보세요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`처음부터 이 그림을 다 만들 필요는 없어요. 서버 한 대와 장부로 시작해서 바빠지는 곳부터 하나씩 붙여요.`,
       scene:S=>map(NODE,EDGE,PLAN[S.plan][1])}
    ]};
})();

const FEED=(()=>{
  const DAU=[1e5,1e6,1e7,1e8], FR=[50,100,200,400], DAY=86400, OPEN=10, POST=.5, opens=S=>DAU[S.dau]*OPEN/DAY, posts=S=>DAU[S.dau]*POST/DAY, sends=S=>posts(S)*FR[S.fr];
  // 열 때 모으기: 글함을 열 곳씩 나란히 보고, 한 번에 5ms
  const FOL=[10,50,200,500,1000], look=S=>S.how?1:FOL[S.fol], wait=S=>S.how?5:Math.ceil(FOL[S.fol]/10)*5;
  // 1,000만 명 모형: r번째로 유명한 사람의 팔로워 = 1,000만 ÷ r^0.8. 배달은 1초에 10만 곳
  const FN=[100,1e3,1e4,1e5,1e6,1e7], TH=[1e4,1e5,1e6,Infinity], RATE=1e5, extra=memo(k=>{ if(TH[k]===Infinity) return 0; let s=0; for(let r=1;1e7/r**.8>=TH[k];r++) s+=1/r**.8; return s; });
  const star=S=>FN[S.fn]>=TH[S.th], took=v=>v/RATE<1?"1초 안":num(v/RATE)+"초";
  // 이어보기: 글 번호가 클수록 새 글. 한 번에 세 개씩
  const start=S=>{ S.list=[9,8,7,6,5,4,3,2,1]; S.now=[9,8,7]; S.seen=[]; S.dup=0; S.add=0; };
  const more=S=>{ const got=[...S.seen,...S.now], last=S.now.at(-1), nx=S.cur?S.list.filter(i=>i<last).slice(0,3):S.list.slice(got.length,got.length+3); return nx; };
  // 후보 글: [이름, 몇 시간 전, 나와 친한 정도, 거르는 까닭(1 지움, 2 막음)]
  const CAND=[["친구 사진",6,.95,0],["맛집 소식",3,.55,0],["새 영상",1,.3,0],["지운 글",2,.8,1],["막은 사람",.3,.6,2]], point=(c,w)=>w*c[2]+(1-w)*Math.exp(-c[1]/4), order=S=>CAND.map((c,i)=>({c,i,p:point(c,S.w/100)})).filter(o=>!o.c[3]||o.c[3]>S.cut).sort((a,b)=>b.p-a.p);
  const REQ=["글을 올리면 나를 따르는 사람들의 화면에 떠요. 앱을 열면 <b>내가 따르는 사람들의 새 글</b>이 모여 나와요.","여는 건 <b>눈 깜짝할 새</b>여야 해요. 대신 새 글이 몇 초 늦게 보이는 건 괜찮아요. 이 양보가 설계를 쉽게 해 줘요.","댓글, 광고, 검색은 이번엔 빼요. ‘소식 모으기’ 하나만으로도 고민거리가 충분해요."];
  // 부품 목록 N과 길 목록 E를 그림으로 바꿔요. on은 짐이 흐르는 길의 번호
  const map=(N,E,on)=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up,tone] of N){ const b=at[id]=part(art,id,x,y,q||{}); B.push(b); if(t) L.push((up?above:under)(b,t,{tone:tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const pile=(n,x,y,z)=>seq(n,i=>["m"+i,"mail",x+i*34,y,"",{z,w:28,d:14,h:20,m:"sun",delay:i*70}]);
  const BAD=[
    ["배달이 밀려요","글쓴이에게는 바로 “올렸어요” 하고 답해요. 배달은 줄에서 기다리니 <b>늦게 보일 뿐 사라지지 않아요.</b> 줄이 길어지면 일꾼을 늘려요.","글 올리기","바로 끝나요",
      [["me","phone",-300,-40,"글쓴이",{icon:"check",c:"#3b8152"}],["sp","server",-130,-40,"글 받는 서버",{m:"acc"},1],["q","belt",70,-40,"밀린 배달",{w:200,d:50,h:30}],["wk","server",280,-40,"배달 일꾼",{st:"busy",h:80},1],...pile(5,0,-40,30)],[["me","sp"],["sp","q"],["q","wk"]],[0,1,2]],
    ["소식함이 지워져요","소식함은 빨리 보려고 만든 <b>복사본</b>이에요. 원래 글은 글 창고에 있어서, 열 때 모으는 방법으로 다시 채우면 돼요.","잃어버린 글","없어요",
      [["rd","phone",-300,0,"보는 사람",{list:2}],["fs","server",-120,0,"소식 서버",{m:"acc"}],["in","chip",40,-170,"비었어요",{m:"off",icon:"mail"},1,"bad"],["db","db",230,0,"글 창고"]],[["rd","fs"],["db","fs"],["fs","in",{turn:"y"}]],[0,1,2]],
    ["두 번 배달해요","일꾼이 “넣었어요”라고 말하기 전에 멈추면, 다른 일꾼이 다시 배달해요. 소식함은 <b>같은 번호의 글을 한 번만</b> 받으니 괜찮아요.","화면에 보이는 글","한 개",
      [["wk","server",-230,-80,"멈춘 일꾼",{st:"bad",h:80},1,"bad"],["w2","server",-230,100,"다른 일꾼",{m:"acc",h:80}],["p1","pack",-60,-80,"",{text:"57",m:"card",w:46,h:36}],["p2","pack",-60,100,"57번 또 왔어요",{text:"57",m:"off",w:46,h:36}],["in","chip",140,10,"57번은 하나만",{icon:"mail"},1,"ok"]],[["wk","p1"],["w2","p2"],["p1","in",{at:30}],["p2","in",{at:30,tone:"cut"}]],[2]],
    ["순서 서버가 멈춰요","점수를 못 매기면 <b>시간 순서로</b> 보여 줘요. 빈 화면보다 조금 덜 똑똑한 화면이 나아요.","보이는 순서","새 글부터",
      [["rd","phone",-290,0,"보는 사람",{list:4}],["fs","server",-90,0,"소식 서버",{m:"acc"}],["rk","monitor",110,-150,"순서 매기는 곳",{st:"off",icon:"x"},1,"bad"],["ck","clock",150,60,"시간 순서로 대신",{t:.3},0,"ok"]],[["fs","rd"],["fs","rk",{turn:"y",tone:"cut"}],["ck","fs",{at:30}]],[0,2]]];
  const NODE=[["me","phone",-310,-155,"글쓴이",{icon:"photo"},1],["sp","server",-155,-155,"글 받는 서버",{h:84,m:"acc"},1],["q","belt",0,-155,"배달 줄",{w:110,d:46,h:28},1],["wk","server",155,-155,"배달 일꾼",{h:84},1],["fl","db",155,-310,"팔로워 목록",{m:"teal",w:80,d:80,h:66},1],["db","db",0,0,"글 창고"],["in","chip",155,0,"소식함",{icon:"mail"}],["st","drawers",310,0,"유명인 글함",{w:80,d:50,h:80,r:3,c:3}],["fs","server",0,155,"소식 서버",{h:84,m:"acc"},1],["rd","phone",-155,155,"보는 사람",{list:4}],["rk","monitor",155,310,"순서 매기기",{icon:"star",c:"#ffc94d",w:100,h:90}]];
  const EDGE=[["me","sp"],["sp","db",{at:-80}],["sp","q"],["q","wk"],["wk","fl"],["wk","in"],["wk","st",{turn:"x"}],["rd","fs"],["fs","in",{turn:"x"}],["fs","st",{turn:"x"}],["fs","db"],["fs","rk",{at:75}]];
  const PLAN=[["보통 사람이 글 쓰기",[0,1,2,3,4,5],"글은 창고에 한 번만 적어요. 일꾼이 팔로워 목록을 보고 소식함마다 <b>글 번호</b>를 넣어요."],["유명인이 글 쓰기",[0,1,2,3,6],"수백만 곳에 배달하는 대신 <b>유명인 글함</b>에 한 번만 적어 둬요."],["소식 열기",[7,8,9,10,11],"내 소식함에 내가 따르는 유명인의 글을 섞고, 순서를 매겨요. 글 내용은 <b>창고에서 가져와</b> 지운 글을 걸러요."]];
  return {id:"feed",title:"소식 모아 보기",sub:"내가 따르는 사람들의 새 글을 한 화면에 모아요.",legend:EX,key:"뉴스피드 타임라인 fan-out 팬아웃 커서 페이지 나누기 랭킹",
    init:()=>{ const S={step:0,req:0,dau:2,fr:2,how:0,fol:2,fn:4,th:1,cur:0,w:50,cut:0,bad:0,plan:0}; start(S); return S; }, enter:start, changed:(S,k)=>{ if(k==="cur") start(S); },
    acts:{fresh:S=>{ if(S.add<3){ S.add++; const t=S.list[0]; S.list.unshift(t+2,t+1); } }, more:S=>{ const nx=more(S); if(!nx.length) return start(S); S.seen.push(...S.now); S.now=nx; S.dup+=nx.filter(i=>S.seen.includes(i)).length; }},
    goals:[["요구와 크기 정하기",1],["모으기와 미리 배달하기",2],["유명인은 따로 다루기",3],["밀리지 않는 이어보기",4],["순서 정하기와 거르기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["글 쓰기",`초당 ${big(posts(S))}번`,0],["소식 열기",`초당 ${num(opens(S))}번`,0],["소식함 배달",`초당 ${big(sends(S))}번`,1]];
      if(s===2) return [["열 때 보는 글함",num(look(S))+"곳",0],["기다리는 시간",ms(wait(S)),1]]; if(s===3) return [["배달할 곳",star(S)?"0곳":big(FN[S.fn])+"곳",0],["다 배달하기까지",star(S)?"배달 안 함":took(FN[S.fn]),1],["열 때 더 볼 유명인",TH[S.th]===Infinity?"0명":`평균 ${num(extra(S.th))}명`,0]];
      if(s===4) return [["읽은 묶음",S.seen.length/3+1+"번째",0],["또 나온 글",S.dup+"개",1]]; if(s===5) return [["맨 위",order(S)[0].c[0],1],["보여 줄 글",order(S).length+"개",0]]; if(s===6) return [[BAD[S.bad][2],BAD[S.bad][3],1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"새 소식을 한 화면에 모아요",
       b:`<p>친구, 가수, 맛집을 따라 두면 그들의 새 글이 한 줄로 나와요. 신문 가판대에서 <b>내 신문만</b> 골라 주는 셈이에요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`‘조금 늦어도 되는 것’을 찾으면 설계가 훨씬 쉬워져요. 잔액이라면 이렇게 양보할 수 없어요.`,
       scene:S=>{ const v=[0,1,2].map(i=>part("person","a"+i,-250,(i-1)*110,{m:["acc","sun","violet"][i],w:44,d:44,h:66})), d=[0,1,2].map(i=>part("doc","d"+i,-90,(i-1)*110,{m:["white","sun","violet"][i],w:44,d:18,h:52})), p=part("phone","rd",170,0,{list:S.req===2?2:4,w:78,d:32,h:140}), x=S.req===1?[part("clock","ck",20,-190,{t:.1})]:S.req===2?[part("chip","ad",-40,-210,{m:"off",icon:"search"})]:[];
         return {B:[...v,...d,p,...x],L:[under(v[2],"내가 따르는 사람들"),under(p,"내 화면",{tone:"sun"}),...x.map(b=>above(b,S.req===1?"여는 건 빠르게":"검색은 다음에",{tone:S.req===1?"":"mute"}))],W:[...v.map((b,i)=>link(b,d[i])),...d.map(b=>({...link(b,p,{at:30}),flow:go2(1.6,"sun",1)}))]}; }},
      {n:"어림하기",k:"직접 해보기",h:"글 하나가 수백 번 배달돼요",legend:"하루에 0.5개를 쓰고 10번 연다고 보고 계산했어요.",
       b:`<p>글을 쓰는 순간 <b>팔로워 수만큼</b> 배달이 생겨요. 이걸 팬아웃이라고 해요. 부채처럼 퍼진다는 뜻이에요.</p>`,
       c:S=>ctl(range("하루에 쓰는 사람","dau",S.dau,0,3,1,big(DAU[S.dau])+"명","10만","1억")+range("평균 팔로워","fr",S.fr,0,3,1,FR[S.fr]+"명","50명","400명"))+`<p>글은 초당 ${big(posts(S))}개인데 배달은 <b>초당 ${big(sends(S))}번</b>이에요. 글쓰기의 ${FR[S.fr]}배예요.</p>`,
       r:`평균만 보면 속기 쉬워요. 팔로워가 1,000만 명인 사람이 글을 쓰면 그 순간에만 1,000만 번이에요.`,
       scene:S=>{ const n=3+S.fr*3, a=part("person","me",-270,0,{w:50,d:50,h:76}), b=part("server","sp",-110,0,{m:"acc"}), v=seq(n,i=>part("mail","ib"+i,60+(i%4)*62,-120+Math.floor(i/4)*95,{w:44,d:20,h:34,m:["white","sun","violet"][i%3],delay:i*30})); return {B:[a,b,...v],L:[under(a,"글쓴이"),above(b,`글 초당 ${big(posts(S))}개`),{id:"s",x:150,y:-120,z:34,dy:-46,text:`배달 초당 ${big(sends(S))}번`,tone:"sun"}],W:[{...link(a,b),flow:go2(1.4,"sun",1)},...seq(Math.ceil(n/4),r=>({p:[[-62,0,2],[-15,0,2],[-15,-120+r*95,2],[30,-120+r*95,2]],tone:"road",flow:go2(1.2,"sun",2)}))],V:[[250,170,0]]}; }},
      {n:"모으기",k:"직접 해보기",h:"열 때 모을까, 미리 넣어 둘까?",
       b:`<p>가장 단순한 그림은 앱을 열 때 <b>모두의 글함을 뒤지는</b> 거예요. 아니면 글이 올라올 때 내 소식함에 미리 넣어 둘 수도 있어요.</p>`,
       c:S=>ctl(picks("방법","how",["열 때 모으기","미리 배달하기"],S.how)+GAP+range("내가 따르는 사람","fol",S.fol,0,4,1,num(FOL[S.fol])+"명","10명","1,000명"))+`<p>${S.how?`몇 명을 따르든 내 소식함 <b>한 곳</b>만 보면 돼요. 대신 글을 쓸 때 할 일이 많아져요.`:`열 때마다 글함 <b>${num(FOL[S.fol])}곳</b>을 봐야 해요. ${S.fol<2?"이 정도면 이 방법으로 충분해요.":"많이 따를수록 느려져요."}`}</p>`,
       r:`열 곳씩 5ms가 걸린다고 봤어요. 여는 일이 훨씬 많으면 미리 배달하는 쪽이 유리해요.`,
       scene:S=>{ const a=part("phone","rd",-310,0,{list:4}), b=part("server","fs",-150,0,{m:"acc",st:!S.how&&S.fol>3?"busy":"ok"}); if(S.how){ const c=part("chip","in",60,0,{icon:"mail",w:110,d:110}), v=[0,1,2].map(i=>part("person","a"+i,280,(i-1)*100,{m:["acc","sun","violet"][i]})); return {B:[a,b,c,...v],L:[under(a,"나"),above(c,"내 소식함",{tone:"sun"}),under(v[2],"글쓴이들")],W:[{...link(a,b),flow:go2(1.2)},{...link(b,c),flow:go2(1.2)},...v.map(x=>({...link(x,c,{at:190}),flow:go2(2,"green",1)}))]}; }
         const n=[2,4,6,9,12][S.fol], v=seq(n,i=>part("drawers","bx"+i,30+(i%3)*112,-140+Math.floor(i/3)*92,{w:64,d:44,h:52,r:2,c:2,m:["card","sun","steel"][i%3],delay:i*30})); return {B:[a,b,...v],L:[under(a,"나"),above(v[0],`글함 ${num(FOL[S.fol])}곳`,{tone:S.fol>2?"bad":"sun"})],W:[{...link(a,b),flow:go2(1.2)},...seq(Math.ceil(n/3),r=>({p:[[-102,0,2],[-60,0,2],[-60,-140+r*92,2],[-12,-140+r*92,2]],tone:"road",flow:go2(1.2,"bad",1)}))],V:[[290,160,0]]}; }},
      {n:"유명인",k:"직접 해보기",h:"1,000만 명에게 언제 다 돌려요?",legend:SIM,
       b:`<p>배달 일꾼들이 1초에 <b>10만 곳</b>에 넣어요. 팔로워가 기준을 넘는 사람은 배달하지 않고, 읽을 때 따로 가져오게 해 봐요.</p>`,
       c:S=>ctl(range("글쓴이의 팔로워","fn",S.fn,0,5,1,big(FN[S.fn])+"명","100명","1,000만 명")+picks("유명인으로 보는 기준","th",["1만","10만","100만","없음"],S.th))+`<p>${star(S)?`글함 <b>한 곳</b>에만 적어요. 대신 이 기준이면 열 때마다 유명인 글함을 평균 ${num(extra(S.th))}곳 더 봐요.`:FN[S.fn]>=1e6?`다 넣는 데 <b>${took(FN[S.fn])}</b>. 그동안 다른 사람의 배달도 밀려요.`:`${big(FN[S.fn])}곳은 <b>${took(FN[S.fn])}</b>에 넣어요. 미리 배달해도 거뜬해요.`}</p>`,
       r:`팔로워가 몇몇에게 몰리는 1,000만 명짜리 모형이에요. 두 방법을 섞어 양쪽의 약점을 메워요.`,
       scene:S=>{ const st=star(S), a=part("person","me",-300,0,{w:44+S.fn*4,d:44+S.fn*4,h:60+S.fn*8,m:st?"sun":"acc"}), b=part("server","wk",-130,0,{m:"acc",st:!st&&S.fn>3?"busy":"ok"}); if(st){ const d=part("drawers","st",80,0,{w:110,d:64,h:110,open:1}), p=[0,1].map(i=>part("phone","r"+i,280,(i-.5)*130,{icon:"star",c:"#c98a1b"})); return {B:[a,b,d,...p],L:[under(a,`팔로워 ${big(FN[S.fn])}명`),above(d,"유명인 글함 한 곳",{tone:"sun"}),under(p[1],"열 때 가져가요")],W:[{...link(a,b),flow:go2(1.4,"sun",1)},{...link(b,d),flow:go2(1.4,"sun",1)},...p.map(x=>({...link(d,x,{at:190}),flow:go2(1.8,"green",1)}))]}; }
         const n=[2,4,8,12,16,20][S.fn], v=seq(n,i=>part("mail","ib"+i,30+(i%4)*66,-160+Math.floor(i/4)*76,{w:44,d:20,h:32,m:S.fn>3?"bad":"white",delay:i*20})); return {B:[a,b,...v],L:[under(a,`팔로워 ${big(FN[S.fn])}명`),above(v[Math.min(1,n-1)],`${took(FN[S.fn])}${S.fn>3?" 걸려요":""}`,{tone:S.fn>3?"bad":"ok"})],W:[{...link(a,b),flow:go2(1.4,"sun",1)},...seq(Math.ceil(n/4),r=>({p:[[-82,0,2],[-45,0,2],[-45,-160+r*76,2],[0,-160+r*76,2]],tone:"road",flow:go2(1,S.fn>3?"bad":"sun",1)}))],V:[[250,150,0]]}; }},
      {n:"이어보기",k:"직접 해보기",h:"내리다 보면 본 글이 또 나와요",
       b:`<p>한 번에 세 개씩 봐요. 보는 사이에 새 글이 끼어들면 <b>순서가 밀려요.</b> 새 글을 올린 뒤 더 보기를 눌러 보세요.</p>`,
       c:S=>ctl(picks("다음 묶음을 부르는 말","cur",["“4번째 글부터요”","“이 글 다음부터요”"],S.cur)+GAP+act("fresh",S.add<3?"새 글 두 개 올라오기":"새 글은 여기까지",1)+act("more",more(S).length?"더 보기":"처음부터 다시"))+`<p>${S.dup?`밀려난 글이 <b>또 나왔어요.</b> 빨간 글이에요.`:S.cur?`마지막에 본 ${S.now.at(-1)}번 글이 이어보기 표예요. 앞에 무엇이 끼어들어도 <b>그다음부터</b> 나와요.`:"노란 글이 지금 화면이에요. 앞에서 몇 번째인지로 세고 있어요."}</p>`,
       r:`이 표를 커서라고 해요. 뒤쪽으로 갈수록 앞의 글을 세느라 느려지는 문제도 함께 줄어요.`,
       scene:S=>{ const n=S.list.length, x=i=>(i-(n-1)/2)*48, B=S.list.map((id,i)=>part("pack","post"+id,x(i),S.now.includes(id)?34:0,{w:42,d:44,h:S.now.includes(id)?50:34,text:String(id),fs:18,m:S.now.includes(id)?(S.seen.includes(id)?"bad":"sun"):S.seen.includes(id)?"acc":"card"})), l=B[S.list.indexOf(S.now.at(-1))]; return {B,L:[{id:"a",x:x(0),y:0,z:34,dy:-50,text:"새 글",tone:"mute"},{id:"b",x:x(n-1),y:0,z:34,dy:-50,text:"오래된 글",tone:"mute"},{id:"c",x:l.x+l.w/2,y:l.y+l.d,z:0,dy:44,text:"여기까지 봤어요",tone:"sun"}]}; }},
      {n:"순서",k:"직접 해보기",h:"무엇을 맨 위에 둘까요?",legend:SIM,
       b:`<p>모은 글을 <b>거른 다음 점수로</b> 줄 세워요. 막대가 높을수록 위에 나와요. 새 글과 친한 사람의 글, 어느 쪽에 더 점수를 줄까요?</p>`,
       c:S=>ctl(range("친한 정도의 비중","w",S.w,0,100,10,S.w+"%","새 글이 먼저","친한 글이 먼저")+picks("거르기","cut",["안 거름","지운 글","막은 사람까지"],S.cut))+`<p>맨 위는 <b>${josa(order(S)[0].c[0],"이에요","예요")}.</b> ${["지운 글과 막은 사람의 글까지 섞여 있어요. 보여 주면 안 돼요.","지운 글은 빠졌는데 막은 사람의 글이 남았어요.","보여도 되는 글만 남았어요."][S.cut]}</p>`,
       r:`소식함에는 글 번호만 담아요. 그래서 글을 지우거나 사람을 막아도 소식함은 두고, 열 때 확인해서 걸러요.`,
       scene:S=>{ const o=order(S), B=o.map((q,k)=>part("bar","cd"+q.i,(k-(o.length-1)/2)*135,0,{w:84,d:70,h:16+q.p*170,m:q.c[3]?"bad":k?"acc":"sun",grow:1})); return {B,L:o.map((q,k)=>above(B[k],`${k+1}. ${q.c[0]}`,{tone:q.c[3]?"bad":k?"mute":"sun"})),V:[[-270,0,150]]}; }},
      {n:"탈이 나면",k:"직접 해보기",h:"늦어도 되지만 잃으면 안 돼요",
       b:`<p>소식 서비스는 조금 늦어도 괜찮다고 했죠? 그 양보 덕분에 <b>버틸 방법</b>이 많아요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","bad",BAD.map(b=>b[0]),S.bad))+`<p>${BAD[S.bad][1]}</p>`,
       r:`다시 만들 수 있는 것(소식함)과 잃으면 끝인 것(글 창고)을 나눠 생각하면, 어디에 힘을 줄지 보여요.`,
       scene:S=>map(...BAD[S.bad].slice(4))},
      {n:"완성 그림",k:"직접 해보기",h:"쓰는 길과 읽는 길이 나뉘었어요",
       b:`<p>위쪽은 <b>쓰는 길</b>, 아래쪽은 <b>읽는 길</b>이에요. 둘은 소식함에서 만나요. 이런 방법이 있다는 뜻이지, 이것만 정답은 아니에요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`오래 안 들어온 사람의 소식함은 아예 만들지 않기도 해요. 돌아오면 그때 모아서 채워요.`,
       scene:S=>map(NODE,EDGE,PLAN[S.plan][1])}
    ]};
})();

const CHAT=(()=>{
  const ON=[1e5,1e6,1e7,1e8], PER=[1e4,5e4,1e5,5e5], need=S=>Math.ceil(ON[S.on]/PER[S.per]/.8), talk=S=>ON[S.on]/60;
  const ALL=1e5, NEW=ALL/60, empty=g=>Math.exp(-g/60);
  const AT=["A","B","C"], STAGE=S=>["보내기","연결 장부 보기",S.at?`서버 ${AT[S.at]}로 넘기기`:"같은 서버네요","하늘에게 전하기","다시 해 보기"][S.go];
  // 도착하는 차례: 3번이 늦고, 5번은 두 번 와요
  const ARR=[1,2,4,5,3,5,6], recv=k=>{ const got=new Set(ARR.slice(0,k)); let n=0; while(got.has(n+1)) n++; const a=ARR[k-1]; return {got,n,a,dup:k>0&&ARR.slice(0,k-1).includes(a),held:[...got].filter(i=>i>n)}; };
  const RM=[2,10,50,200,1000], SPREAD=10, every=n=>(n-1)*n, batch=n=>Math.min(n-1,SPREAD)*n, reads=S=>(S.sum?batch:every)(RM[S.room]);
  const sync=S=>{ if(S.dev===0||S.dev===1) S.ph=S.sent; if(S.dev===0||S.dev===2) S.lap=S.sent; }, clean=S=>{ S.go=S.k=0; S.sent=S.ph=S.lap=3; S.dev=0; };
  const REQ=["한 사람에게, 또는 방에 모인 여럿에게 말을 보내요. <b>누가 읽었는지</b> 보이고, 꺼져 있던 사람도 켜면 밀린 말을 받아요.","말은 1초 안에 닿아야 하고, <b>빠지거나 순서가 뒤바뀌면 안 돼요.</b> 휴대폰과 노트북에 같은 대화가 보여야 해요.","영상 통화와 이모티콘 가게는 이번엔 빼요. 글자 한 줄을 확실하게 보내는 것부터 해요."];
  // 부품 목록 N과 길 목록 E를 그림으로 바꿔요. on은 짐이 흐르는 길, o는 부품마다 바꿀 값
  const map=(N,E,on,o={})=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up] of N){ const b=at[id]=part(art,id,x,y,{...q,...o[id]?.q}); B.push(b); L.push((up?above:under)(b,o[id]?.t||t,{tone:o[id]?.tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const NODE=[["me","phone",-350,-130,"나",{icon:"chat"}],["sa","server",-170,-130,"연결 서버 A",{h:84,m:"acc"},1],["bk","chip",-170,-330,"연결 장부",{icon:"search"},1],["ms","server",20,-130,"메시지 서버",{h:84,m:"violet"},1],["db","db",20,-330,"대화 창고",{},1],["pu","hub",210,-130,"알림 보내기",{icon:"bell",w:88,d:80,h:32,m:"sun"},1],["sb","server",210,40,"연결 서버 B",{h:84,m:"acc"},1],["sc","server",20,190,"연결 서버 C",{h:84,m:"acc"}],["ha","phone",385,40,"하늘의 휴대폰",{icon:"chat"}],["lt","laptop",330,190,"하늘의 노트북",{w:92,d:70,h:70}]];
  const EDGE=[["me","sa"],["sa","bk"],["sa","ms"],["ms","db"],["ms","sb",{at:115}],["sb","ha"],["ms","sc"],["sc","lt"],["ms","pu"],["pu","ha",{turn:"x"}],["sc","ha",{at:275}]];
  const PLAN=[["하늘이 켜 둠",[0,1,2,3,4,5,6,7],"먼저 창고에 적고, 장부에서 하늘이 이어진 서버를 찾아요. 휴대폰과 노트북이 <b>따로 연결</b>돼 있어 두 곳에 다 보내요.",{}],["하늘이 꺼 둠",[0,1,2,3,8,9],"연결이 없으니 창고에만 남겨요. 대신 휴대폰 회사의 <b>알림 서비스</b>에 부탁해 “새 말이 왔어요”를 띄워요.",{ha:{q:{icon:"bell",c:"#c98a1b"}},lt:{q:{ui:"blank"}}}],["서버 B가 멈춤",[0,2,3,6,10],"하늘의 앱이 끊긴 걸 알고 <b>서버 C에 다시 이어요.</b> 마지막으로 받은 번호를 말하면 창고에서 그다음부터 보내 줘요.",{sb:{q:{st:"bad"},t:"멈춤",tone:"bad"}}]];
  return {id:"chat",title:"채팅",sub:"말 한마디가 빠지지 않고, 순서대로, 바로 닿게 해요.",legend:EX,key:"메신저 websocket 웹소켓 푸시 알림 읽음 표시 long polling 순서 번호",
    init:()=>({step:0,req:0,on:1,per:1,way:0,gap:5,at:1,go:0,k:0,room:2,sum:0,dev:0,sent:3,ph:3,lap:3,plan:0}), enter:clean, changed:(S,k)=>{ if(k==="at") S.go=0; if(k==="dev") sync(S); },
    acts:{pass:S=>{ S.go=(S.go+1)%5; }, get:S=>{ S.k=(S.k+1)%(ARR.length+1); }, say:S=>{ S.sent++; sync(S); }},
    goals:[["요구와 크기 정하기",1],["묻지 말고 이어 두기",2],["서버가 다른 두 사람",3],["순서 번호로 빠진 말 찾기",4],["읽음 표시와 여러 기기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["오가는 말",`초당 ${big(talk(S))}통`,0],["연결 서버",num(need(S))+"대",1]];
      if(s===2) return [["서버가 받는 요청",`초당 ${num(S.way?NEW:ALL/S.gap)}번`,1],["말이 닿기까지",S.way?"거의 바로":`평균 ${num1(S.gap/2)}초`,1]]; if(s===3) return [["나","서버 A",0],["하늘","서버 "+AT[S.at],1]]; if(s===4){ const q=recv(S.k); return [["화면에 보인 말",q.n+"통",1],["기다리는 말",q.held.length+"통",0]]; }
      if(s===5) return [["새 말 배달",num(RM[S.room]-1)+"번",0],["읽음 표시 보내기",num(reads(S))+"번",1]]; if(s===6) return [["보낸 말",S.sent+"통",0],["휴대폰",`${S.ph}번까지`,1],["노트북",`${S.lap}번까지`,1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"말 한마디를 확실하게",
       b:`<p>채팅은 쪽지 돌리기와 비슷해요. 다만 쪽지가 <b>사라지지도, 뒤섞이지도</b> 않아야 하고, 받는 사람이 자리에 없을 수도 있어요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`소식 모아 보기는 조금 늦어도 괜찮았어요. 채팅은 그럴 수 없어서 전혀 다른 그림이 나와요.`,
       scene:S=>{ const a=part("phone","me",-250,0,{icon:"chat",w:66,d:28,h:120}), b=part("phone","ha",220,0,{icon:"chat",c:"#c98a1b",w:66,d:28,h:120}), m=S.req===2?[part("mail","m0",-20,0,{m:"sun",w:64,d:26,h:44})]:[0,1,2].map(i=>part("mail","m"+i,-110+i*90,0,{m:["sun","white","violet"][i],w:52,d:22,h:36})), x=S.req===0?[part("crowd","rm",10,-220,{w:120,d:100,n:6})]:S.req===1?[part("clock","ck",0,-190,{t:.16}),part("laptop","lt",220,-160,{w:92,d:70,h:70})]:[part("monitor","vd",40,-190,{icon:"play",st:"off",c:"#7d8896"})];
         return {B:[a,...m,b,...x],L:[under(a,"나"),under(b,"하늘"),...(S.req===1?[above(x[0],"1초 안에"),above(x[1],"같은 대화",{tone:"mute"}),...m.map((q,i)=>above(q,String(i+1),{tone:"sun"}))]:[above(x[0],S.req?"영상 통화는 다음에":"여럿이 있는 방",{tone:"mute"})])],W:[{...link(a,b),flow:go2(1.8,"green",1)}]}; }},
      {n:"어림하기",k:"직접 해보기",h:"말보다 연결이 더 큰 짐이에요",
       b:`<p>켜 둔 사람마다 연결이 하나씩 필요해요. 말은 한 사람이 <b>1분에 한 통</b> 보낸다고 해봐요.</p>`,
       c:S=>ctl(range("같은 순간 켜 둔 사람","on",S.on,0,3,1,big(ON[S.on])+"명","10만","1억")+range("서버 한 대가 잇는 연결","per",S.per,0,3,1,big(PER[S.per])+"개","1만","50만"))+`<p>${big(ON[S.on])} ÷ ${big(PER[S.per])} 연결, 20%는 비워 두면 서버 <b>${num(need(S))}대</b>예요.</p>`,
       r:`한 대에 많이 담으면 싸지만, 그 한 대가 멈출 때 끊기는 사람도 많아요.`,
       scene:S=>{ const c=part("crowd","cr",-270,0,{n:6+S.on*4}), n=Math.min(15,1+Math.round(Math.log10(need(S))*3.4)), v=seq(n,i=>part("server","s"+i,-40+(i%5)*76,-90+Math.floor(i/5)*110,{w:56,d:50,h:46+S.per*14,m:"acc",delay:i*25})); return {B:[c,...v],L:[under(c,big(ON[S.on])+"명"),above(v[Math.min(2,n-1)],`연결 서버 ${num(need(S))}대`,{tone:"sun"})],W:[{p:[[-190,0,2],[-95,0,2]],tone:"road",flow:go2(1.2,"sun",3)}],V:[[290,160,0]]}; }},
      {n:"이어 두기",k:"직접 해보기",h:"“새 말 있어요?”를 그만 물어요",legend:SIM,
       b:`<p>가장 단순한 방법은 서버에 <b>계속 묻는</b> 거예요. 아니면 전화를 끊지 않듯 연결을 이어 둘 수 있어요. 10만 명이 1분에 한 통씩 받아요.</p>`,
       c:S=>ctl(picks("방법","way",["가끔 물어보기","연결 이어 두기"],S.way)+(S.way?"":GAP+range("묻는 간격","gap",S.gap,1,30,1,S.gap+"초","1초","30초")))+`<p>${S.way?`새 말이 있을 때만 서버가 <b>먼저</b> 보내요. 헛걸음이 없고 바로 닿아요.`:`물어본 것의 <b>${pct(empty(S.gap))}</b>는 “없어요”예요. ${S.gap<6?"자주 물을수록 빨리 닿지만 헛걸음도 늘어요.":"가끔 물으면 편하지만 말이 늦게 닿아요."}`}</p>`,
       r:`이어 두는 연결로는 웹소켓을 많이 써요. 끊기지 않았는지 가끔 짧은 안부 신호를 주고받아요.`,
       scene:S=>{ const s=part("server","sa",150,0,{w:100,d:84,h:130,m:"acc",st:!S.way&&S.gap<3?"busy":"ok"}), v=[-1,0,1].map(i=>part("phone","p"+i,-210,i*120,{icon:S.way?"chat":"clock",c:S.way?"var(--acc)":"#8a99ad"})); return {B:[...v,s],L:[above(s,`초당 ${num(S.way?NEW:ALL/S.gap)}번`,{tone:S.way?"ok":S.gap<6?"bad":"sun"}),under(v[2],"10만 명")],W:v.map((p,i)=>({...link(p,s,{at:-60}),...(S.way?{tone:"acc",flow:i===1?{n:1,dur:1.8,tone:"green",rev:1}:null}:{flow:go2(Math.max(.9,S.gap/8),"bad",S.gap<6?3:1)})}))}; }},
      {n:"다른 서버",k:"직접 해보기",h:"하늘은 어느 서버에 있을까요?",
       b:`<p>나는 서버 A에 이어져 있어요. 하늘은 다른 서버일 수도 있죠. 그래서 누가 어디에 이어졌는지 <b>연결 장부</b>에 적어 둬요.</p>`,
       c:S=>ctl(picks("하늘이 이어진 곳","at",AT.map(a=>"서버 "+a),S.at)+GAP+act("pass",STAGE(S)))+`<p>${["눌러서 “뭐 해?”를 보내 보세요.","내 말이 서버 A에 왔어요. 하늘은 어디 있을까요?",`장부에 <b>하늘 → 서버 ${AT[S.at]}</b>라고 적혀 있어요.`,S.at?`서버 ${AT[S.at]}가 넘겨받았어요. 여기에 하늘의 연결이 있어요.`:"하늘도 서버 A에 있어서 넘길 필요가 없어요.","닿았어요! 하늘은 내가 어느 서버에 있는지 몰라요."][S.go]}</p>`,
       r:`장부 대신 모든 서버에 방송하는 방법도 있어요. 서버가 많아지면 거의 다 헛일이라 잘 안 써요.`,
       scene:S=>{ const a=part("phone","me",-240,-140,{icon:"chat"}), v=[0,1,2].map(i=>part("server","s"+AT[i].toLowerCase(),0,(i-1)*140,{h:84,m:"acc"})), k=part("chip","bk",-240,90,{icon:"search"}), h=part("phone","ha",240,(S.at-1)*140,{icon:"chat",c:"#c98a1b"}), pos=[[-240,-140,88],[0,-140,84],[-240,90,30],[0,(S.at-1)*140,84],[240,(S.at-1)*140,88]][S.go], m=part("mail","msg",pos[0],pos[1],{z:pos[2],m:"sun",w:44,d:20,h:30});
         return {B:[a,...v,k,h,m],L:[under(a,"나"),under(h,"하늘",{tone:S.go===4?"ok":"mute"}),under(k,"연결 장부",{tone:S.go===2?"sun":"mute"}),...v.map((b,i)=>({id:"n"+i,x:78,y:b.y+b.d/2+(i===S.at?46:0),z:20,dy:0,text:"서버 "+AT[i],tone:"mute"}))],W:[link(a,v[0]),{...link(v[0],k,{at:-120}),flow:S.go===2?go2(1.2,"acc",1):null},link(v[S.at],h),...(S.at?[{p:[[48,-140,2],[120,-140,2],[120,(S.at-1)*140-20,2],[48,(S.at-1)*140-20,2]],tone:"road",flow:S.go===3?go2(1.2,"sun",1):null}]:[])],V:[[240,140,0],[0,-140,130]]}; }},
      {n:"순서 번호",k:"직접 해보기",h:"3번이 안 왔어요. 어떻게 알죠?",
       b:`<p>인터넷이 흔들리면 말이 늦거나 두 번 오기도 해요. 방마다 <b>1부터 번호</b>를 붙이면 빠진 것이 바로 보여요.</p>`,
       c:S=>{ const q=recv(S.k); return ctl(act("get",S.k===ARR.length?"처음부터 다시":"다음 말 받기"))+`<p>${!S.k?"눌러서 말을 하나씩 받아 보세요.":q.dup?`${q.a}번이 또 왔어요. 이미 받은 번호라 <b>버려요.</b>`:q.held.length?`${q.a}번이 왔는데 ${q.n+1}번이 없어요. 잠깐 쥐고 있다가 서버에 <b>“${q.n+1}번 다시 주세요”</b> 해요.`:q.a===3?"3번이 왔어요! 쥐고 있던 4번과 5번까지 한꺼번에 보여 줘요.":`${q.a}번까지 빠짐없이 왔어요. 바로 보여 줘요.`}</p>`; },
       r:`번호는 보낸 사람의 시계가 아니라 서버가 매겨요. 휴대폰마다 시계가 조금씩 달라서 시각만으로는 순서를 믿기 어려워요.`,
       scene:S=>{ const q=recv(S.k), p=part("pad","shelf",0,30,{w:560,d:100,h:10}), B=[], L=[]; seq(6,i=>{ const n=i+1, x=-225+i*90; if(q.got.has(n)){ const on=n<=q.n, b=part("mail","msg"+n,x,on?30:-80,{z:on?10:0,w:58,d:24,h:40,m:on?"white":"sun"}); B.push(b); L.push(above(b,n+"번",{tone:on?"ok":"sun"})); } else if(q.held.length&&n===q.n+1){ const b={id:"gap",x:x-27,y:6,z:10,w:54,d:48,h:14,tone:"ghost"}; B.push(b); L.push({id:"g",x,y:80,z:0,dy:34,text:n+"번이 비었어요",tone:"bad"}); } }); return {B:[p,...B],L,V:[[-225,-80,70],[225,-80,70]]}; }},
      {n:"읽음 표시",k:"직접 해보기",h:"작은 숫자 하나가 큰일이에요",legend:"모두가 10초 안에 읽는다고 보고 계산했어요. 막대는 10배마다 한 칸씩 커져요.",
       b:`<p>한 사람이 읽을 때마다 방 사람 <b>모두의 화면</b>에서 숫자를 고쳐야 해요. 방이 커지면 어떻게 될까요?</p>`,
       c:S=>{ const n=RM[S.room]; return ctl(range("방에 있는 사람","room",S.room,0,4,1,num(n)+"명","2명","1,000명")+picks("알리는 방법","sum",["읽을 때마다","1초씩 모아서"],S.sum))+`<p>${S.sum?`${n>11?`10초 동안 많아야 10번씩, ${num(n)}명에게 숫자만 보내요.`:"작은 방은 모아도 별 차이가 없어요."} <b>${num(batch(n))}번</b>이에요.`:`${num(n-1)}명이 읽고, 그때마다 ${num(n)}명에게 알려요. 말 한 통에 <b>${num(every(n))}번</b>이에요.`}</p>`; },
       r:`아주 큰 방에서는 누가 읽었는지 이름을 보여 주지 않고 숫자만 어림해서 보여 주기도 해요.`,
       scene:S=>{ const n=RM[S.room], lg=v=>14+Math.log10(Math.max(1,v))*27, c=part("crowd","cr",-200,0,{n:[2,6,12,16,20][S.room],w:170,d:140}), a=part("bar","b0",50,0,{h:lg(n-1),grow:1}), b=part("bar","b1",200,0,{h:lg(reads(S)),m:S.sum||reads(S)<1e4?"sun":"bad",grow:1}); return {B:[c,a,b],L:[under(c,num(n)+"명인 방"),under(a,`새 말 ${num(n-1)}번`),above(b,`읽음 ${num(reads(S))}번`,{tone:S.sum||reads(S)<1e4?"sun":"bad"})],V:[[200,0,190]]}; }},
      {n:"꺼져 있을 때",k:"직접 해보기",h:"기기마다 책갈피를 꽂아요",
       b:`<p>모든 말은 <b>대화 창고</b>에 먼저 적어요. 그리고 기기마다 몇 번까지 받았는지 책갈피를 꽂아 둬요. 기기를 껐다 켜 보세요.</p>`,
       c:S=>ctl(picks("켜 둔 기기","dev",["둘 다","휴대폰","노트북","없음"],S.dev)+GAP+act("say",`${S.sent+1}번 말 보내기`))+`<p>${S.sent===S.ph&&S.sent===S.lap?"두 기기 모두 끝까지 받았어요. 화면이 똑같아요.":`${S.ph<S.sent?`휴대폰에는 <b>알림만</b> 띄워요. `:""}켜면 책갈피 다음 번호인 <b>${Math.min(S.ph,S.lap)+1}번부터</b> 받아요.`}</p>`,
       r:`알림은 늦거나 빠질 수 있어요. 그래서 진짜 내용은 앱을 열 때 창고에서 받아요.`,
       scene:S=>{ const pOn=S.dev<2, lOn=S.dev===0||S.dev===2, s=part("server","ms",-280,0,{m:"violet"}), d=part("db","db",-90,0,{w:100,d:100}), p=part("phone","ha",170,-90,{icon:pOn?"chat":S.ph<S.sent?"bell":"x",c:pOn?"var(--acc)":S.ph<S.sent?"#c98a1b":"#adb4bd",w:56,h:104}), l=part("laptop","lt",170,110,{ui:lOn?"web":"blank"}), h=part("hub","pu",-90,-190,{icon:"bell",m:pOn?"steel":"sun",w:88,d:80,h:32}), k=Math.min(6,S.sent-Math.min(S.ph,S.lap)), m=seq(k,i=>part("mail","m"+i,-90,24-i*12,{z:84+i*3,w:44,d:18,h:26,m:"sun"}));
         return {B:[s,d,p,l,h,...m],L:[under(s,"메시지 서버"),under(d,"대화 창고"),above(h,"알림 서비스",{tone:"mute"}),above(p,`${S.ph}번까지`,{tone:S.ph<S.sent?"sun":"ok"}),above(l,`${S.lap}번까지`,{tone:S.lap<S.sent?"sun":"ok"})],W:[{...link(s,d),flow:go2(1.6)},{...link(d,p,{at:50}),tone:pOn?"road":"cut",flow:pOn?go2(1.6,"green",1):null},{...link(d,l,{at:50}),tone:lOn?"road":"cut",flow:lOn?go2(1.6,"green",1):null},{...link(h,p,{turn:"x"}),flow:!pOn&&S.ph<S.sent?go2(1.4,"sun",1):null}]}; }},
      {n:"완성 그림",k:"직접 해보기",h:"멈춰도 이어지는 대화",
       b:`<p>연결을 쥔 서버와 말을 다루는 서버를 나눴어요. 그래서 <b>연결 서버가 멈춰도 대화는 창고에</b> 남아요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`서버가 멈추면 수만 명이 한꺼번에 다시 이으려 해요. 그래서 앱마다 조금씩 다른 시간을 기다렸다가 이어요.`,
       scene:S=>map(NODE,EDGE,PLAN[S.plan][1],PLAN[S.plan][3])}
    ]};
})();

const VIDEO=(()=>{
  const Q=[["480p",1.2],["720p",2.5],["1080p",5],["4K",16]], VIEW=[1e4,1e5,1e6,1e7], flow=S=>VIEW[S.view]*Q[S.q][1]*1e6, bits=v=>v>=1e12?num1(Math.round(v/1e11)/10)+"Tbps":num(v/1e9)+"Gbps", nic=S=>Math.ceil(flow(S)/1e10/.7);
  // 10분짜리 1080p 영상은 3,000메가비트(375MB), 4초짜리 조각 하나는 20메가비트
  const FULL=3000, PIECE=20, first=S=>(S.way?PIECE:FULL)/S.net, sec=v=>v>=100?num(Math.floor(Math.round(v)/60))+"분"+(Math.round(v)%60?` ${Math.round(v)%60}초`:""):v>=9.95?num(v)+"초":v.toFixed(1)+"초";
  // 10분 영상을 10초 조각 60개로 잘라 네 가지 화질로 바꿔요. 조각마다 5, 10, 20, 40초. 큰 일부터 가장 한가한 일꾼에게
  const WK=[1,2,4,8,16,32,64,128,240], TASK=[40,20,10,5], bake=memo(w=>{ const q=Array(w).fill(0); for(const t of TASK) for(let i=0;i<60;i++) q[q.indexOf(Math.min(...q))]+=t; return Math.max(...q)+20; });
  // 화질 바꾸기: 4초 조각 30개를 받는 동안 인터넷 빠르기가 출렁여요
  const LAD=[.7,1.2,2.5,5], LN=["360p","480p","720p","1080p"], net=(()=>{ const r=rng(14); let x=1; return seq(400,()=>{ x+=(1-x)*.12+(r()-.5)*.62; x=Math.min(1.7,Math.max(.22,x)); return x; }); })();
  const watch=memo((avg,smart)=>{ let t=0, buf=0, est=avg*.5, stop=0; const out=[]; for(let i=0;i<30;i++){ let k=3; if(smart){ k=0; LAD.forEach((v,j)=>{ if(v<=est*.8) k=j; }); if(buf<4&&i) k=Math.max(0,k-1); } if(buf>16){ t+=buf-16; buf=16; } let left=LAD[k]*4, d=0; while(left>0){ const s=avg*net[Math.min(399,Math.floor(t))], step=Math.min(.1,left/s); left-=s*step; t+=step; d+=step; } const wait=i?Math.max(0,d-buf):0; stop+=wait; buf=Math.max(0,buf-d)+4; est=est*.5+LAD[k]*4/d*.5; out.push({k,wait}); } return {out,stop,rate:mean(out.map(o=>LAD[o.k])),low:out.filter(o=>o.k<3).length}; });
  // 영상 10,000편, k번째 인기 영상을 1/k만큼 본다고 봐요. 하루 100만 시간 × 5Mbps
  const H=memo(k=>{ let s=0; for(let i=1;i<=k;i++) s+=1/i; return s; }), KEEP=[0,10,100,1000,1e4], hit=S=>H(KEEP[S.keep])/H(1e4), GB=1e6*3600*5/8/1e3, won=S=>S.keep?GB*(hit(S)*20+(1-hit(S))*120):GB*100;
  const REQ=["누구나 영상을 올리고, 누구나 바로 봐요. 휴대폰이든 텔레비전이든 <b>화면과 인터넷에 맞는 화질</b>로 나와야 해요.","누르면 1~2초 안에 시작하고, 보는 동안 <b>멈추지 않아야</b> 해요. 올린 영상이 보이기까지 몇 분 걸리는 건 괜찮아요.","실시간 방송, 댓글, 추천은 이번엔 빼요. 올려 둔 영상을 잘 틀어 주는 것부터 해요."];
  // 부품 목록 N과 길 목록 E를 그림으로 바꿔요. on은 짐이 흐르는 길의 번호
  const map=(N,E,on)=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up,tone] of N){ const b=at[id]=part(art,id,x,y,q||{}); B.push(b); if(t) L.push((up?above:under)(b,t,{tone:tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const BAD=[
    ["올리다 끊겨요","영상을 작은 조각으로 나눠 올려요. 서버가 <b>어디까지 받았는지</b> 기억해 뒀다가 7번 조각부터 이어 받아요.","다시 올릴 조각","7번부터",
      [["me","phone",-300,0,"올리는 사람",{icon:"loop"}],...seq(6,i=>["pc"+i,"pack",-10+(i%3)*50,-150+Math.floor(i/3)*52,"",{text:String(i+1),m:"sun",z:0,w:40,d:38}]),["up","server",40,60,"받는 서버",{m:"acc"}],["raw","db",250,60,"원본 창고"]],[["me","up",{at:-110}],["up","raw"]],[0,1]],
    ["일꾼이 멈춰요","바꿀 일은 줄에 남아 있어요. 정해진 시간 안에 “다 했어요”가 없으면 <b>다른 일꾼이</b> 그 조각만 다시 해요.","다시 할 일","10초 조각",
      [["q","belt",-190,0,"바꿀 조각 줄",{w:220,d:52,h:30}],...seq(4,i=>["pc"+i,"pack",-260+i*48,0,"",{z:30,w:34,d:30,h:24}]),["wk","server",80,-110,"멈춘 일꾼",{st:"bad"},1,"bad"],["w2","server",80,100,"다른 일꾼",{m:"acc"}],["out","db",270,100,"조각 창고",{m:"teal"}]],[["q","wk",{at:-30,tone:"cut"}],["q","w2",{at:-30}],["w2","out"]],[1,2]],
    ["거점이 멈춰요","앱은 목록을 보고 <b>다음으로 가까운 거점</b>에서 이어 받아요. 멀어진 만큼 조금 느려지지만 영상은 계속돼요.","영상","계속 나와요",
      [["vw","laptop",-250,40,"보는 사람",{}],["e1","edge",0,-120,"가까운 거점",{st:"bad",w:104,d:84,h:104},1,"bad"],["e2","edge",0,130,"다음 거점",{w:104,d:84,h:104}],["out","db",230,40,"조각 창고",{m:"teal"}]],[["e1","vw",{tone:"cut"}],["e2","vw"],["out","e2"]],[1]],
    ["조회 수가 몰려요","인기 영상 하나에 초당 5만 번이 오면, 숫자 한 칸을 고치려고 줄을 서요. <b>100칸에 나눠 적고</b> 가끔 더해요.","한 칸에 적는 수","초당 500번",
      [["cr","crowd",-300,0,"초당 5만 번",{w:140,d:120,n:12}],["inf","server",-110,0,"",{m:"acc"}],...seq(6,i=>["c"+i,"drawers",40+(i%2)*90,-110+Math.floor(i/2)*110,"",{w:56,d:44,h:50,r:2,c:2,m:["card","sun"][i%2]}]),["ct","monitor",290,0,"더한 조회 수",{text:"1,204만",fs:22},0]],[["cr","inf"],["inf","c2",{gap:14}],["c3","ct"]],[0,1,2]]];
  const NODE=[["me","phone",-350,-150,"올리는 사람",{icon:"play"}],["up","server",-180,-150,"받는 서버",{h:84,m:"acc"},1],["raw","db",-180,-330,"원본 창고",{},1],["q","belt",0,-150,"조각 줄",{w:120,d:46,h:28},1],["wk","server",180,-150,"바꾸는 일꾼",{h:84}],["out","db",180,50,"조각 창고",{m:"teal"}],["eg","edge",0,50,"가까운 거점",{w:100,d:80,h:100,m:"sun"}],["vw","laptop",-190,50,"보는 사람",{w:96,d:72,h:74}],["inf","server",0,210,"영상 정보 서버",{h:76,m:"acc"}],["ct","db",190,210,"조회 수",{m:"green",w:80,d:80,h:66}]];
  const EDGE=[["me","up"],["up","raw"],["up","q"],["q","wk"],["wk","out"],["out","eg"],["eg","vw"],["vw","inf",{turn:"y"}],["inf","ct"]];
  const PLAN=[["영상 올리기",[0,1,2,3,4],"원본을 안전하게 둔 다음 줄에 넣어요. 일꾼들이 나눠 바꾸고, <b>조각과 목록</b>을 창고에 쌓아요."],["인기 영상 보기",[7,6],"정보 서버에서 목록의 위치만 받고, 무거운 조각은 <b>가까운 거점</b>에서 바로 받아요."],["드문 영상 보기",[7,5,6],"거점에 없는 조각은 창고까지 다녀와요. 조금 느리지만, 드문 영상까지 <b>모든 거점에 두면</b> 낭비가 커요."],["조회 수 세기",[7,8],"보기 시작했다는 쪽지를 모아서 세요. 숫자가 <b>몇 분 늦게</b> 올라도 영상 보기에는 지장이 없어요."]];
  const BIG=[[54,46],[72,60],[92,76],[116,94]];
  return {id:"video",title:"동영상 틀어 주기",sub:"무거운 영상을 잘게 나눠, 가까운 곳에서, 인터넷에 맞춰 보내요.",legend:EX,key:"스트리밍 트랜스코딩 HLS DASH 적응형 비트레이트 ABR CDN 조회 수",
    init:()=>({step:0,req:0,view:2,q:2,way:0,net:20,wk:3,avg:5,smart:0,keep:2,bad:0,plan:0}),
    goals:[["요구와 크기 정하기",1],["짧은 조각과 목록",2],["여럿이 나눠 화질 바꾸기",3],["인터넷에 맞춰 화질 고르기",4],["거점과 통신비",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["내보내는 양",bits(flow(S)),1],["10Gbps 서버",num(nic(S))+"대",0]];
      if(s===2) return [["시작까지",sec(first(S)),1],["1분만 보고 나가면",S.way?"조금만 버려요":"거의 다 버려요",0]]; if(s===3) return [["일꾼",WK[S.wk]+"대",0],["걸린 시간",sec(bake(WK[S.wk])),1]];
      if(s===4){ const w=watch(S.avg,S.smart); return [["멈춘 시간",num1(Math.round(w.stop*10)/10)+"초",1],["평균 화질",w.rate.toFixed(1)+"Mbps",0]]; } if(s===5) return [["거점이 답한 비율",pct(hit(S)),0],["하루 통신비",big(won(S))+"원",1]]; if(s===6) return [[BAD[S.bad][2],BAD[S.bad][3],1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"올리고, 바로 보게 해요",
       b:`<p>글은 가볍지만 영상은 아주 무거워요. 10분짜리 하나가 글자만 있는 책 수백 권만 해요. 그래서 <b>어떻게 보내느냐</b>가 중요해요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`올리기는 느긋해도 되고 보기는 급해요. 이렇게 급한 일과 느긋한 일을 나누면 그림이 단순해져요.`,
       scene:S=>{ const a=part("phone","me",-280,0,{icon:"play",w:60,d:26,h:110}), b=part("server","up",-90,0,{m:"acc"}), v=S.req===2?[part("monitor","tv",150,0,{icon:"play",w:170,h:140})]:[part("monitor","tv",150,-110,{icon:"play",w:160,h:130}),part("phone","vw",150,90,{icon:"play",c:"#c98a1b"})], x=S.req===1?[part("clock","ck",-90,-180,{t:.12})]:S.req===2?[part("monitor","lv",-60,-190,{st:"off",icon:"chat",c:"#7d8896"})]:[]; return {B:[a,b,...v,...x],L:[under(a,"올리는 사람"),under(b,"우리 서비스"),above(v[0],"큰 화면"),...(v[1]?[under(v[1],"작은 화면")]:[]),...x.map(q=>above(q,S.req===1?"2초 안에 시작":"댓글은 다음에",{tone:S.req===1?"sun":"mute"}))],W:[{...link(a,b),flow:go2(2.2,"sun",1)},...v.map(q=>({...link(b,q,{at:10}),flow:go2(1.2,"acc",2)}))]}; }},
      {n:"어림하기",k:"직접 해보기",h:"보내는 양이 어마어마해요",legend:"화질마다 쓰는 통신량은 흔히 쓰는 값으로 어림했어요.",
       b:`<p>영상은 저장보다 <b>내보내는 양</b>이 문제예요. 같은 순간 보는 사람에 화질마다 쓰는 통신량을 곱해요.</p>`,
       c:S=>ctl(range("같은 순간 보는 사람","view",S.view,0,3,1,big(VIEW[S.view])+"명","1만","1,000만")+picks("화질","q",Q.map(q=>q[0]),S.q))+`<p>${big(VIEW[S.view])} × ${Q[S.q][1]}Mbps = <b>${bits(flow(S))}</b>. 10Gbps 선이 달린 서버를 70%까지 쓰면 ${num(nic(S))}대예요.</p>`,
       r:`서버 한곳에서 다 내보내기는 어려워요. 그래서 뒤에서 세계 곳곳의 거점을 빌려요.`,
       scene:S=>{ const n=Math.min(14,1+Math.round(Math.log10(nic(S))*3.3)), v=seq(n,i=>part("server","s"+i,-270+(i%5)*70,-110+Math.floor(i/5)*95,{w:54,d:48,h:60,m:"acc",delay:i*20})), c=part("crowd","cr",250,-20,{n:6+S.view*4,w:160,d:130}), k=10+Math.log10(flow(S)/1e10)*13; return {B:[...v,c],L:[above(v[Math.min(2,n-1)],`서버 ${num(nic(S))}대`,{tone:"sun"}),under(c,big(VIEW[S.view])+"명")],W:[{p:[[65,-20,2],[158,-20,2]],tone:"road",flow:go2(Math.max(.7,2.4-k/40),"sun",2+S.view)}],V:[[-270,110,0],[60,-110,60]]}; }},
      {n:"짧은 조각",k:"직접 해보기",h:"다 받고 보면 너무 늦어요",legend:SIM,
       b:`<p>가장 단순한 방법은 파일을 <b>통째로</b> 보내는 거예요. 10분짜리 1080p 영상은 375MB예요. 4초짜리 조각으로 나누면 어떨까요?</p>`,
       c:S=>ctl(picks("보내는 방법","way",["통째로 받고 보기","4초 조각으로"],S.way)+GAP+range("내 인터넷","net",S.net,2,50,1,S.net+"Mbps","느림","빠름"))+`<p>${S.way?`첫 조각만 오면 <b>${sec(first(S))}</b> 만에 시작해요. ${S.net<5?"하지만 영상이 쓰는 5Mbps보다 느려서 보다가 자꾸 멈춰요.":"다음 조각은 보는 동안 받아요."}`:`다 받을 때까지 <b>${sec(first(S))}</b> 동안 기다려요. 조금 보고 나가면 받은 것도 버려요.`}</p>`,
       r:`조각이 어디 있는지 적은 목록 파일을 먼저 받아요. 이런 방식으로 HLS와 DASH를 많이 써요.`,
       scene:S=>{ const s=part("server","up",-270,0,{m:"acc"}), l=part("laptop","vw",250,0,{ui:S.way&&S.net>=5?"web":"wait"}), b=part("belt","q",-10,0,{w:310,d:60,h:32}); const v=S.way?seq(7,i=>part("pack","pc"+i,-140+i*43,0,{z:32,w:32,d:36,h:26,m:i===6?"sun":"card",text:String(7-i),fs:15,delay:i*40})):[part("pack","pc0",-30,0,{z:32,w:200,d:52,h:60,text:"375MB",fs:26})], d=S.way?[part("doc","ls",-60,-150,{m:"sun",w:60,d:22,h:66})]:[]; return {B:[s,b,...v,l,...d],L:[under(s,"서버"),under(l,"나"),above(l,sec(first(S)),{tone:first(S)>10?"bad":"ok"}),...(S.way?[above(d[0],"조각 목록",{tone:"mute"})]:[])],W:[]}; }},
      {n:"화질 여러 벌",k:"직접 해보기",h:"일꾼이 많으면 금방 끝나요",legend:SIM,
       b:`<p>한 영상을 네 가지 화질로 바꿔 둬요. 10분 영상을 <b>10초 조각 60개</b>로 자르면 일꾼들이 나눠서 할 수 있어요.</p>`,
       c:S=>{ const t=bake(WK[S.wk]); return ctl(range("일꾼 수","wk",S.wk,0,8,1,WK[S.wk]+"대","1대","240대"))+`<p>혼자면 ${sec(bake(1))}인데 ${S.wk?`${WK[S.wk]}대가 나누면 <b>${sec(t)}</b>, ${num1(Math.round(bake(1)/t*10)/10)}배 빨라요.`:"정말 오래 걸리네요. 일꾼을 늘려 보세요."}</p><p>${S.wk>6?"더 늘려도 거의 그대로예요. 자르고 합치는 시간과 가장 큰 조각 하나는 <b>더 줄일 수 없어요.</b>":"조각끼리 서로 기다릴 일이 없어서 거의 늘린 만큼 빨라져요."}</p>`; },
       r:`조각 하나에 화질에 따라 5~40초, 자르고 합치는 데 20초로 봤어요. 이 일을 트랜스코딩이라고 해요.`,
       scene:S=>{ const n=[1,2,3,4,6,8,10,12,15][S.wk], v=seq(n,i=>part("server","w"+i,-90+(i%3)*74,-120+Math.floor(i/3)*68,{w:54,d:46,h:42,m:"navy",st:"busy",n:2,delay:i*20})), a=part("pack","raw",-290,0,{w:84,d:60,h:60,text:"원본",fs:22}), m=BIG.map(([w,h],i)=>part("monitor","m"+i,230,-160+i*105,{w,d:44,h,icon:"play",delay:i*60})); return {B:[a,...v,...m],L:[under(a,"10분 영상"),above(v[0],`일꾼 ${WK[S.wk]}대`,{tone:"sun"}),...m.map((b,i)=>({id:"q"+i,x:b.x+b.w,y:b.y+b.d/2,z:0,dy:14,text:LN[i],tone:"mute"}))],W:[{p:[[-238,0,2],[-140,0,2]],tone:"road",flow:go2(1.4)},{p:[[110,0,2],[160,0,2]],tone:"road",flow:go2(1.4,"green",1)}],V:[[-90,190,0]]}; }},
      {n:"화질 바꾸기",k:"직접 해보기",h:"끊기느니 잠깐 흐려져요",legend:"출렁이는 인터넷으로 조각 30개를 받아 본 모의실험이에요.",
       b:`<p>막대 하나가 조각 하나, <b>높이가 화질</b>이에요. 빨간 막대에서는 영상이 멈췄어요.</p>`,
       c:S=>{ const w=watch(S.avg,S.smart); return ctl(picks("고르는 방법","smart",["늘 1080p","빠르기에 맞춰"],S.smart)+GAP+range("평균 빠르기","avg",S.avg,2,14,1,S.avg+"Mbps","2Mbps","14Mbps"))+`<p>${S.smart?!w.low?"인터넷이 넉넉해서 모두 1080p로 받았어요. 굳이 낮출 일이 없었어요.":`${w.low}조각을 낮은 화질로 받은 대신 ${w.stop<.05?"<b>한 번도 멈추지 않았어요.</b>":`멈춘 시간은 <b>${num1(Math.round(w.stop*10)/10)}초</b>뿐이에요.`}`:w.stop<.05?"인터넷이 넉넉해서 늘 가장 선명하게 봐도 안 멈췄어요.":`가장 선명하지만 모두 <b>${sec(w.stop)}</b> 동안 멈춰 있었어요.`}</p>`; },
       r:`내 기기가 받는 빠르기와 미리 받아 둔 양을 보고 다음 조각의 화질을 골라요.`,
       scene:S=>{ const w=watch(S.avg,S.smart), B=chart(w.out.map(o=>LAD[o.k]),{sp:21,w:17,d:56,y:40,unit:22,id:"sg",lag:10,tone:i=>w.out[i].wait>.05?"bad":["violet","green","sun","acc"][w.out[i].k]}), m=part("monitor","mo",40,-170,{w:230,d:60,h:130,data:net.slice(0,120).filter((_,i)=>i%4===0).map(v=>v/1.8),st:"busy"}), j=w.out.reduce((a,o,i)=>o.wait>w.out[a].wait?i:a,0); return {B:[m,...B],L:[above(m,"내 인터넷 빠르기",{tone:"mute"}),...(w.stop>.05?[above(B[j],"여기서 멈춤",{tone:"bad"})]:[]),{id:"f",x:-300,y:68,z:0,dy:36,text:"첫 조각",tone:"mute"}],V:[[-300,40,130],[310,40,130]]}; }},
      {n:"거점",k:"직접 해보기",h:"인기 영상만 가까이 둬요",legend:"1GB에 거점 20원, 창고 100원으로 정한 예시 계산이에요.",
       b:`<p>하루 100만 시간을 보면 약 2,250TB가 나가요. 영상 <b>10,000편</b> 가운데 몇 편을 세계 곳곳의 거점에 둘까요?</p>`,
       c:S=>ctl(range("거점에 두는 영상","keep",S.keep,0,4,1,num(KEEP[S.keep])+"편","없음","모두"))+`<p>${!S.keep?`모두 먼 창고에서 나가요. 하루 <b>${big(won(S))}원</b>이고, 먼 나라에서는 느려요.`:S.keep===4?"다 두면 가장 빠르고 통신비도 적어요. 대신 거의 안 보는 영상까지 거점마다 자리를 차지해요.":`인기 영상 ${KEEP[S.keep]/100}%만 두고도 <b>${pct(hit(S))}</b>를 거점이 답해요. 하루 ${big(won(S))}원이에요.`}</p>`,
       r:`드문 영상은 창고에서 가져와요. 조각이 창고에서 나와 거점을 거치면 두 값을 다 내는 것으로 계산했어요.`,
       scene:S=>{ const h=hit(S), a=part("db","out",-270,0,{m:"teal",w:110,d:110,h:100,st:h<.4?"busy":"ok"}), es=[-1,0,1].map(i=>part("edge","e"+i,0,i*140,{w:98,d:78,h:98,st:S.keep?"ok":"off",m:"sun"})), v=[-1,0,1].map(i=>part("laptop","v"+i,230,i*140,{w:80,d:60,h:62,ui:"web"})); return {B:[a,...es,...v],L:[under(a,"먼 창고"),above(a,`${pct(1-h)} 나가요`,{tone:h<.4?"bad":"ok"}),above(es[0],S.keep?`거점이 ${pct(h)}`:"거점 없음",{tone:S.keep?"sun":"mute"}),under(v[2],"보는 사람들")],W:[...es.map(e=>({...link(a,e,{at:-150}),flow:S.keep===4?null:go2(h>.7?4:h>.4?2.4:1.2,"bad",1)})),...es.map((e,i)=>({...link(e,v[i]),flow:go2(1.2,"green",2)}))]}; }},
      {n:"탈이 나면",k:"직접 해보기",h:"조각이라서 버티기 쉬워요",
       b:`<p>잘게 나눠 두면 탈이 나도 <b>한 조각만</b> 다시 하면 돼요. 네 가지 일을 하나씩 겪어 봐요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","bad",BAD.map(b=>b[0]),S.bad))+`<p>${BAD[S.bad][1]}</p>`,
       r:`조회 수처럼 조금 늦게 맞아도 되는 숫자는 나눠 적어요. 돈이나 재고라면 이렇게 대충 셀 수 없어요.`,
       scene:S=>map(...BAD[S.bad].slice(4))},
      {n:"완성 그림",k:"직접 해보기",h:"올리는 길과 보는 길",
       b:`<p>위쪽은 느긋한 <b>올리는 길</b>, 아래쪽은 급한 <b>보는 길</b>이에요. 이런 방법이 있다는 뜻이고, 규모가 작으면 훨씬 단순해도 돼요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`처음에는 바꾸기와 거점을 남이 만든 서비스로 빌려 써도 충분해요.`,
       scene:S=>map(NODE,EDGE,PLAN[S.plan][1])}
    ]};
})();

const RIDE=(()=>{
  const CARS=[1e4,5e4,1e5,5e5,1e6], EVERY=[1,4,10], CALL=[10,100,1000], CORE=1e8, locs=S=>CARS[S.cars]/EVERY[S.ev], work=S=>CARS[S.cars]*CALL[S.call];
  // 가로세로 4km 동네에 차 60대. 손님은 칸 경계 바로 옆에 있어요
  const KM=112, ME=[1.94,2.07], CELL=[.5,1,2,4], far=c=>Math.hypot(c[0]-ME[0],c[1]-ME[1]), TOWN=(()=>{ const r=rng(31), a=[[2.13,1.93]]; while(a.length<60){ const c=[.12+r()*3.76,.12+r()*3.76]; if(far(c)>.42&&!(c[0]>1.45&&c[0]<2&&c[1]>2&&c[1]<2.5)&&a.every(b=>Math.hypot(b[0]-c[0],b[1]-c[1])>.24)) a.push(c); } return a; })();
  const look=memo((k,nb)=>{ const c=CELL[k], n=4/c, ix=Math.floor(ME[0]/c), iy=Math.floor(ME[1]/c), cells=[]; for(let i=ix-nb;i<=ix+nb;i++) for(let j=iy-nb;j<=iy+nb;j++) if(i>=0&&j>=0&&i<n&&j<n) cells.push([i,j]); const seen=TOWN.map(t=>cells.some(([i,j])=>Math.floor(t[0]/c)===i&&Math.floor(t[1]/c)===j)); let best=-1; TOWN.forEach((t,i)=>{ if(seen[i]&&(best<0||far(t)<far(TOWN[best]))) best=i; }); return {c,cells,seen,best,n:seen.filter(Boolean).length}; }), m=km=>num(km*1000)+"m";
  // 세 차: [이름, 직선 km, 찻길 km, 한가할 때와 막힐 때의 시속]
  const TRIO=[["강 건너 차",.75,2.45,[30,20]],["윗길 차",.95,.95,[26,8]],["큰길 차",1.45,1.45,[34,26]]], eta=(k,j)=>TRIO[k][2]/TRIO[k][3][j]*60, chosen=S=>S.by?argmax(TRIO.map((_,k)=>-eta(k,S.jam))):0;
  const RACE=["차 7은 비어 있어요. 두 손님이 거의 같은 순간에 불렀어요.","서버 A가 봤어요. “비었네요, 가온 님께 드릴게요.” 아직 적지는 않았어요.","서버 B도 봤어요. 아직 아무것도 안 적혀 있으니 <b>역시 비어 보여요.</b>","서버 A가 ‘가온’이라고 적었어요."];
  const last=S=>S.lock?"서버 B가 적으려 했지만 이미 비어 있지 않아 <b>거절</b>됐어요. 나린 님에게는 다음 차를 찾아 줘요.":"서버 B가 그 위에 ‘나린’이라고 덮어썼어요. <b>한 차에 두 손님</b>이 기다려요!";
  const REQ=["손님이 부르면 <b>가까운 차</b>를 찾아 짝지어 줘요. 손님은 차가 다가오는 모습을 지도에서 봐요.","몇 초 안에 짝을 찾고, <b>한 차에 두 손님</b>이 가면 안 돼요. 지도 위의 차는 몇 초 늦어도 괜찮아요.","합승, 예약, 요금 할인은 이번엔 빼요. ‘지금 부르기’부터 해요."];
  // 부품 목록 N과 길 목록 E를 그림으로 바꿔요. on은 짐이 흐르는 길의 번호
  const map=(N,E,on)=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up,tone] of N){ const b=at[id]=part(art,id,x,y,q||{}); B.push(b); if(t) L.push((up?above:under)(b,t,{tone:tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const tile=(id,x,y,w,m,t,up,tone)=>[id,"pad",x,y,t||"",{w,d:w,h:6,m},up,tone];
  const BAD=[
    ["한 동네에 몰려요","공연이 끝나면 칸 하나에 수천 명이 몰려요. 그 칸만 <b>더 잘게 쪼개</b> 여러 서버가 나눠 맡아요.","바쁜 칸","넷으로 쪼개요",
      [tile("t0",-210,-90,150),tile("t1",-210,80,150),tile("t2",-40,80,150),...seq(4,i=>tile("h"+i,-80+(i%2)*82,-130+Math.floor(i/2)*82,74,"sun")),...seq(7,i=>["p"+i,"person",-100+(i%4)*42,-150+Math.floor(i/4)*76,"",{z:6,w:26,d:26,h:40,m:["acc","violet","green"][i%3]}]),["c0","car",-210,-90,"",{z:6}],["c1","car",-210,80,"",{z:6}],["s0","server",230,-130,"바쁜 칸 담당",{m:"acc",h:80},1],["s1","server",230,60,"나머지 담당",{h:80}],],[["h1","s0"],["t2","s1"]],[0,1]],
    ["위치 서버가 멈춰요","마지막 위치만 메모리에 담고 있었어요. 새 서버를 켜면 차들이 다음 위치를 보내서 <b>몇 초 만에</b> 다시 채워져요.","잃는 것","몇 초 동안의 위치",
      [...seq(3,i=>["c"+i,"car",-260,(i-1)*110,i===2?"위치를 또 보내요":"",{w:70,d:36,h:38,m:["acc","sun","violet"][i]}]),["g0","chip",20,-120,"멈춘 위치 서버",{m:"off",icon:"x"},1,"bad"],["g1","chip",20,80,"새 위치 서버",{icon:"bolt"},0,"ok"],["mt","server",240,80,"짝짓기 서버",{m:"acc"}]],[["c0","g1",{at:-120}],["c1","g1",{at:-120}],["c2","g1",{at:-120}],["g1","mt"]],[0,1,2,3]],
    ["기사 앱이 끊겨요","굴다리에 들어간 차는 위치가 멈춰요. 위치에 <b>적힌 시각</b>을 보고, 30초 넘게 소식이 없으면 짝짓기에서 빼요.","마지막 소식","42초 전",
      [["c0","car",-230,-70,"지금 위치",{w:80,d:40,h:44},1,"ok"],["c1","car",-230,110,"42초 전 위치",{w:80,d:40,h:44,st:"off"},0,"bad"],["ck","clock",60,190,"",{t:.7,st:"bad"}],["geo","chip",20,-10,"차 위치 장부",{icon:"search",w:100,d:100},1],["mt","server",230,-10,"짝짓기 서버",{m:"acc"}]],[["c0","geo",{at:-110}],["c1","geo",{at:-110,tone:"cut"}],["geo","mt"]],[0,2]],
    ["차가 모자라요","가까운 칸에 빈 차가 없으면 <b>한 겹씩 넓혀</b> 찾아요. 너무 멀면 오래 걸린다고 솔직히 알려 주는 편이 나아요.","찾는 범위","한 겹 더",
      [...seq(25,i=>{ const x=i%5-2, y=Math.floor(i/5)-2, r=Math.max(Math.abs(x),Math.abs(y)); return tile("t"+i,x*82,y*82,76,r===2?"acc":r===1?"sun":"white",r===2&&x===0&&y===-2?"두 번째 겹":"",1,"sun"); }),["me","person",0,0,"",{z:6,m:"violet",h:60}],["c0","car",164,-82,"",{z:6,m:"white"}]],[],[]]];
  const NODE=[["dr","car",-370,-150,"기사 앱",{w:70,d:36,h:38},1],["gw","server",-190,-150,"위치 받는 서버",{h:84,m:"acc"},1],["ge","chip",0,-150,"지도 칸 장부",{icon:"search"},1],["q","belt",-190,-330,"위치 기록 줄",{w:120,d:46,h:28},1],["hi","db",0,-330,"지난 위치",{m:"teal"},1],["tr","monitor",190,-150,"길 상황",{w:112,h:84,data:[.7,.6,.75,.4,.3,.35,.2],st:"busy"},1],["rd","phone",-370,50,"손님 앱",{icon:"search"}],["rs","server",-190,50,"부르기 서버",{h:84,m:"acc"}],["mt","server",0,50,"짝짓기 서버",{h:84,m:"violet"}],["et","server",190,50,"도착 시간 계산",{h:76}],["tp","db",0,230,"배정 장부"]];
  const EDGE=[["dr","gw"],["gw","ge"],["gw","q"],["q","hi"],["hi","tr",{turn:"x"}],["rd","rs"],["rs","mt"],["mt","ge"],["mt","et"],["tr","et"],["mt","tp"],["mt","gw",{at:-95}]];
  const PLAN=[["차가 위치 보내기",[0,1,2,3,4],"장부에는 <b>마지막 위치만</b> 덮어써요. 지난 위치는 줄에 넣어 모았다가 길이 얼마나 막히는지 알아내요."],["손님이 부르기",[5,6,7,8,9,10],"내 칸과 이웃 칸에서 차를 고르고, 도착 시간이 짧은 차를 <b>배정 장부</b>에 한 번만 적어요."],["기사에게 알리기",[11],"위치를 보내느라 이어 둔 <b>연결을 거꾸로</b> 써요. 몇 초 안에 받지 않으면 다음 차로 넘겨요."]];
  return {id:"ride",title:"가까운 차 부르기",sub:"쉬지 않고 움직이는 차들 가운데서 곁에 있는 한 대를 골라요.",legend:EX,key:"위치 서비스 geohash 지오해시 quadtree 공간 색인 배차 ETA 조건부 쓰기",
    init:()=>({step:0,req:0,cars:2,ev:1,call:1,cell:1,nb:0,by:0,jam:0,lock:0,t:0,bad:0,plan:0}), enter:S=>{ S.t=0; }, changed:(S,k)=>{ if(k==="lock") S.t=0; },
    acts:{tick:S=>{ S.t=(S.t+1)%5; }},
    goals:[["요구와 크기 정하기",1],["지도를 칸으로 나누기",3],["경계와 이웃 칸",3],["거리보다 도착 시간",4],["한 차에 한 손님만",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["들어오는 위치",`초당 ${big(locs(S))}개`,1],["하루에 쌓이면",bytes(locs(S)*86400*100),0]];
      if(s===2) return [["거리 계산",`초당 ${big(work(S))}번`,1],["계산만 하는 코어",work(S)<=CORE?"1개면 충분":num(Math.ceil(work(S)/CORE))+"개",0]]; if(s===3){ const f=look(S.cell,S.nb); return [["살펴본 차",`${f.n} / 60대`,0],["찾은 차",f.best<0?"없어요":m(far(TOWN[f.best])),1],["진짜 가장 가까운 차",m(far(TOWN[0])),0]]; }
      if(s===4) return [["고른 차",TRIO[chosen(S)][0],0],["도착까지",eta(chosen(S),S.jam).toFixed(1)+"분",1]]; if(s===5) return [["차 7의 손님",S.t<3?"없음":S.t===3||S.lock?"가온":"가온, 나린",1]]; if(s===6) return [[BAD[S.bad][2],BAD[S.bad][3],1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"부르면 곁의 차가 와요",
       b:`<p>식당은 그 자리에 있지만 차는 <b>계속 움직여요.</b> 움직이는 것들 사이에서 가장 가까운 것을 빨리 찾는 게 이번 문제예요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`한 서비스 안에서도 엄격함이 달라요. 지도 위의 차는 느슨하게, 배정은 빈틈없이 다뤄요.`,
       scene:S=>{ const p=part("phone","rd",-250,0,{icon:"search",w:66,d:28,h:120}), me=part("person","me",-90,0,{m:"violet",h:66,w:44,d:44}), c=[[110,-110],[190,40],[60,130]].map(([x,y],i)=>part("car","c"+i,x,y,{w:84,d:42,h:46,m:["acc","sun","white"][i],...(S.req===2&&i===2?{st:"off"}:{})})), x=S.req===1?[part("clock","ck",-100,-200,{t:.1})]:[]; return {B:[p,me,...c,...x],L:[under(p,"손님 앱"),under(me,"손님"),above(c[1],"이 차가 가까워요",{tone:"sun"}),...x.map(b=>above(b,"몇 초 안에"))],W:[link(p,me),{...link(c[1],me,{at:30}),flow:go2(1.8,"green",1)}]}; }},
      {n:"어림하기",k:"직접 해보기",h:"차들이 쉬지 않고 말을 걸어요",legend:"위치 하나를 100바이트로 보고 계산했어요.",
       b:`<p>차마다 몇 초에 한 번 <b>“저 여기 있어요”</b>를 보내요. 손님이 없어도 계속 보내니 이게 가장 큰 짐이에요.</p>`,
       c:S=>ctl(range("달리는 차","cars",S.cars,0,4,1,big(CARS[S.cars])+"대","1만","100만")+picks("보내는 간격","ev",EVERY.map(v=>v+"초"),S.ev))+`<p>${big(CARS[S.cars])}대 ÷ ${EVERY[S.ev]}초 = <b>초당 ${big(locs(S))}개</b>. ${["지도가 매끄럽지만 짐이 가장 무거워요.","그사이 차는 시속 36km로 40m쯤 움직여요.","짐은 가볍지만 그사이 100m쯤 움직여서 어긋나요."][S.ev]}</p>`,
       r:`지금 위치만 있으면 되니 새 위치로 덮어써요. ${big(1e6)}대라도 100MB라서 메모리에 다 들어가요.`,
       scene:S=>{ const n=4+S.cars*3, v=seq(n,i=>part("car","c"+i,-280+Math.floor(i/4)*82,-120+(i%4)*76,{w:56,d:28,h:30,m:["acc","sun","white","violet"][i%4],delay:i*20})), s=part("server","gw",170,0,{m:"acc",w:92,d:78,h:120,st:locs(S)>1e5?"busy":"ok"}), cols=Math.ceil(n/4), x=-280+(cols-1)*82+45; return {B:[...v,s],L:[above(s,`초당 ${big(locs(S))}개`,{tone:locs(S)>1e5?"bad":"sun"}),under(s,"위치 받는 서버"),above(v[0],big(CARS[S.cars])+"대")],W:[{p:[[x,-6,2],[115,-6,2]],tone:"road",flow:go2([.8,1.6,3][S.ev],"sun",[4,2,1][S.ev])}],V:[[170,0,190]]}; }},
      {n:"모두 재 보기",k:"직접 해보기",h:"모든 차와 거리를 재면요?",
       b:`<p>가장 단순한 방법은 부를 때마다 <b>모든 차</b>와의 거리를 재는 거예요. 코어 하나가 1초에 1억 번쯤 잰다고 해봐요.</p>`,
       c:S=>ctl(range("달리는 차","cars",S.cars,0,4,1,big(CARS[S.cars])+"대","1만","100만")+picks("1초에 부르는 사람","call",CALL.map(v=>num(v)+"명"),S.call))+`<p>${big(CARS[S.cars])} × ${num(CALL[S.call])} = 초당 <b>${big(work(S))}번</b>. ${work(S)<=CORE?"아직 코어 하나로 버텨요. 이대로 시작해도 돼요.":"다른 도시의 차까지 재고 있어요. 대부분 헛일이에요."}</p>`,
       r:`단순한 방법이 버티는 크기를 먼저 알아 두면, 언제 바꿔야 하는지도 보여요.`,
       scene:S=>{ const n=8+S.cars*5, v=[]; for(let i=0;i<n;i++){ const a=i*2.4, d=95+(i/n)*165; v.push(part("car","c"+i,Math.cos(a)*d*1.05,Math.sin(a)*d*.85,{w:34,d:18,h:20,m:i%3?"white":"acc",delay:i*12})); } const me=part("person","me",0,0,{m:"violet",h:66,w:40,d:40}); return {B:[me,...v],L:[above(me,`${big(CARS[S.cars])}대를 다 재요`,{tone:work(S)>CORE?"bad":"sun"})],W:v.map(b=>({p:[[0,0,2],[b.x+17,b.y+9,2]],tone:"mute"})),V:[[-270,0,0],[270,0,0],[0,-220,0],[0,220,0]]}; }},
      {n:"칸 나누기",k:"직접 해보기",h:"지도를 네모 칸으로 잘라요",legend:SIM,
       b:`<p>차마다 <b>어느 칸에 있는지</b> 적어 두면 가까운 칸만 보면 돼요. 가로세로 4km 동네에 차가 60대 있어요.</p>`,
       c:S=>{ const f=look(S.cell,S.nb), ok=f.best===0; return ctl(range("한 칸의 크기","cell",S.cell,0,3,1,f.c<1?"500m":f.c+"km","잘게","크게")+picks("찾는 곳","nb",["내 칸만","이웃 칸까지"],S.nb))+`<p>${S.cell===3?"칸이 하나뿐이라 60대를 모두 재는 것과 같아요.":f.best<0?"내 칸에는 차가 <b>한 대도 없어요.</b> 이웃 칸도 봐야겠죠?":ok?`${S.cell===2?"칸이 커서 이웃까지 보면 결국 모든 차를 보게 돼요.":`${f.n}대만 보고 <b>가장 가까운 차</b>를 찾았어요.`}`:`${m(far(TOWN[f.best]))} 차를 골랐는데, 바로 <b>옆 칸</b>에 ${m(far(TOWN[0]))} 차가 있었어요!`}</p>`; },
       r:`칸에는 짧은 이름을 붙여요. 가까운 칸끼리 이름이 비슷한 지오해시, 육각형 칸 등을 써요.`,
       scene:S=>{ const f=look(S.cell,S.nb), n=4/f.c, O=-2*KM, u=v=>O+v*KM, own=[Math.floor(ME[0]/f.c),Math.floor(ME[1]/f.c)], T=f.cells.map(([i,j])=>{ const me=i===own[0]&&j===own[1], w=f.c*KM; return part("pad",me?"own":`nb${i-own[0]}_${j-own[1]}`,u((i+.5)*f.c),u((j+.5)*f.c),{w:w-4,d:w-4,h:5,m:me?"sun":"steel"}); }), cs=TOWN.map((c,i)=>part("car","c"+i,u(c[0]),u(c[1]),{z:5,w:26,d:14,h:15,...(i===f.best?{m:"green"}:f.seen[i]?{m:"acc"}:{st:"off"})})), me=part("person","me",u(ME[0]),u(ME[1]),{z:5,w:22,d:22,h:40,m:"violet"});
         return {B:[...T,...cs,me],L:[above(me,"나")],W:seq(n+1,i=>[{p:[[u(i*f.c),u(0),1],[u(i*f.c),u(4),1]],tone:"mute"},{p:[[u(0),u(i*f.c),1],[u(4),u(i*f.c),1]],tone:"mute"}]).flat()}; }},
      {n:"도착 시간",k:"직접 해보기",h:"가까운 차가 먼저 올까요?",legend:SIM,
       b:`<p>직선으로 가까워도 강 건너에 있으면 돌아와야 해요. <b>찻길로 걸리는 시간</b>(ETA)을 어림해서 골라야 해요.</p>`,
       c:S=>{ const k=chosen(S); return ctl(picks("고르는 기준","by",["직선거리","도착 시간"],S.by)+GAP+picks("길 상황","jam",["한가해요","윗길이 막혀요"],S.jam))+`<p>${S.by?`<b>${TRIO[k][0]}</b>가 ${eta(k,S.jam).toFixed(1)}분이면 와요. ${S.jam?"조금 멀어도 안 막히는 길이 빨라요.":"강 건너 차보다 직선으로는 멀지만 먼저 도착해요."}`:`직선 ${m(TRIO[0][1])}라서 골랐는데, 다리를 돌아 ${TRIO[0][2]}km를 달려 <b>${eta(0,S.jam).toFixed(1)}분</b> 걸려요.`}</p>`; },
       r:`모든 차의 길을 계산하면 비싸요. 칸으로 몇 대를 추린 뒤 그 차들만 길을 따져요.`,
       scene:S=>{ const k=chosen(S), rv=part("pad","rv",76,-10,{w:46,d:420,h:4,m:"acc"}), br=part("pad","br",76,170,{w:84,d:44,h:12,m:"steel"}), me=part("person","me",0,0,{m:"violet",h:60,w:36,d:36}), c=[[160,0],[0,-190],[-290,0]].map(([x,y],i)=>part("car","c"+i,x,y,{w:62,d:32,h:34,m:i===k?"sun":"white"})), jam=S.jam?[-130,-90,-50].map((y,i)=>part("car","j"+i,0,y,{w:38,d:20,h:20,st:"off"})):[], R=[[[160,24,2],[160,170,2],[0,170,2],[0,26,2]],[[0,-168,2],[0,-26,2]],[[-250,0,2],[-26,0,2]]];
         return {B:[rv,br,me,...c,...jam],L:[...c.map((b,i)=>(i===2?under:above)(b,`${TRIO[i][0]} ${eta(i,S.jam).toFixed(1)}분`,{tone:i===k?"sun":"mute"})),under(br,"다리",{tone:"mute"})],W:R.map((p,i)=>({p,tone:"road",flow:i===k?go2(i?1.4:2.6,"sun",i?1:2):null}))}; }},
      {n:"배정",k:"직접 해보기",h:"한 차에 두 손님이 붙으면?",
       b:`<p>가온과 나린이 동시에 불렀고, 둘 다 <b>차 7</b>이 가장 가까워요. 서로 다른 서버가 맡았어요. 한 걸음씩 넘겨 보세요.</p>`,
       c:S=>ctl(picks("적는 방법","lock",["그냥 적기","비었을 때만 적기"],S.lock)+GAP+act("tick",S.t<4?"다음 순간":"처음으로"))+`<p>${S.t<4?RACE[S.t]:last(S)}</p>`,
       r:`‘비었을 때만’은 확인과 쓰기를 장부가 한 번에 해 준다는 뜻이에요. 사이에 끼어들 틈이 없어요.`,
       scene:S=>{ const t=S.t, a=part("person","ra",-300,-100,{m:"violet",h:62}), b=part("person","rb",-300,100,{m:"green",h:62}), s=[-1,1].map((y,i)=>part("server",i?"sb":"sa",-130,y*100,{h:88,m:"acc"})), d=part("db","tp",80,0,{w:100,d:100}), c=part("car","c7",270,0,{w:90,d:46,h:48,m:t<3?"white":"sun"}), two=t===4&&!S.lock; const say=[t>0?(t>=3?"적었어요":"비었네!"):"",t>1?(t===4?(S.lock?"거절됐어요":"나도 적었어요"):"비었네!"):""]; return {B:[a,b,...s,d,c],L:[above(a,"가온"),under(b,"나린"),...s.flatMap((x,i)=>say[i]?[above(x,say[i],{tone:i&&t===4?(S.lock?"sun":"bad"):t>=3&&!i?"ok":"mute"})]:[]),above(d,t<3?"차 7: 비어 있음":two?"가온 → 나린?":"차 7: 가온",{tone:two?"bad":t<3?"mute":"ok"}),under(c,two?"두 손님이 기다려요":"차 7",{tone:two?"bad":"mute"})],W:[link(a,s[0]),link(b,s[1]),{...link(s[0],d,{at:-30}),flow:t===1||t===3?go2(1.1,t===3?"green":"sun",1):null},{...link(s[1],d,{at:-30}),...(t===4&&S.lock?{tone:"cut"}:{}),flow:t===2||two?go2(1.1,two?"bad":"sun",1):null},link(d,c)]}; }},
      {n:"탈이 나면",k:"직접 해보기",h:"움직이는 세상은 늘 어긋나요",
       b:`<p>차도 사람도 전파도 제멋대로예요. <b>어긋날 것을 미리 짐작하고</b> 대비해 둬요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","bad",BAD.map(b=>b[0]),S.bad))+`<p>${BAD[S.bad][1]}</p>`,
       r:`위치는 잃어도 곧 다시 와요. 하지만 배정 장부는 잃으면 안 되니 복사본을 두고 꼼꼼히 지켜요.`,
       scene:S=>map(...BAD[S.bad].slice(4))},
      {n:"완성 그림",k:"직접 해보기",h:"위치의 길과 배정의 길",
       b:`<p>쏟아지는 위치는 <b>메모리에</b>, 소중한 배정은 <b>장부에</b> 둬요. 이런 방법이 있다는 뜻이고, 작은 도시라면 서버 몇 대로도 충분해요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`도시마다 따로 나눠 두면, 한 도시에서 탈이 나도 다른 도시는 멀쩡해요.`,
       scene:S=>{ const g=map(NODE,EDGE,PLAN[S.plan][1]); if(S.plan===2) g.W[0]={...g.W[0],flow:{...go2(1.5,"green",1),rev:1}}; return g; }}
    ]};
})();

const TICKET=(()=>{
  const PPL=[1e4,1e5,5e5,1e6], SPAN=[10,60,600], SEAT=5000, rps=S=>PPL[S.ppl]*3/SPAN[S.span];
  // 앞자리일수록 좋아하는 30자리에서, 같은 순간에 n명이 하나씩 골라요
  const grab=memo(n=>{ const r=rng(6), w=seq(30,i=>1/(1+Math.floor(i/6)*.9)), sum=w.reduce((a,b)=>a+b), c=Array(30).fill(0); for(let k=0;k<n;k++){ let u=r()*sum, i=0; while(i<29&&(u-=w[i])>0) i++; c[i]++; } return {c,sold:c.filter(v=>v===1).length,two:c.filter(v=>v>1).length,again:c.reduce((a,v)=>a+Math.max(0,v-1),0)}; });
  // 대기실: 60명 가운데 10명은 시작하자마자 누르는 자동 프로그램. 표는 24장
  const LINE=[seq(60,i=>i),(()=>{ const r=rng(4), a=seq(60,i=>i); for(let i=59;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })()], bot=i=>i<10, TOTAL=24, ROOM=5, inside=S=>LINE[S.mix].slice(0,S.gone), bots=S=>inside(S).filter(bot).length;
  // 맡아 두기: 열 명 중 셋은 그냥 나가고, 나머지는 결제에 평균 2분. 300자리 가운데 95%가 팔리는 때
  const HOLD=[1,3,5,10,20], keep=memo(h=>{ const r=rng(12), end=[]; let late=0, tries=0; for(let s=0;s<300;s++){ let t=0; for(;;){ tries++; if(r()<.3){ t+=h; continue; } const p=expo(r,2); if(p<=h){ t+=p; break; } late++; t+=h; } end.push(t); } return {t:pickP(end,.95),late:late/tries}; });
  const FRESH=[0,1,5,15,60], WATCH=1e5, SELL=50, asks=S=>S.fr?1/FRESH[S.fr]:WATCH/5, off=S=>SELL*FRESH[S.fr], real=1250, seen=S=>real+off(S);
  const REQ=["공연을 고르고, 자리를 고르고, 돈을 내면 표가 와요. 자리는 <b>5,000개뿐</b>인데 사려는 사람은 훨씬 많아요.","<b>한 자리는 한 사람에게만</b> 팔아야 해요. 오래 기다리더라도 순서가 공정하고, 내가 몇 번째인지 보여야 해요.","표 되팔기, 자리 추천, 할인권은 이번엔 빼요. 문을 여는 10분을 버티는 게 먼저예요."];
  // 부품 목록 N과 길 목록 E를 그림으로 바꿔요. on은 짐이 흐르는 길의 번호
  const map=(N,E,on)=>{ const at={}, B=[], L=[], lit=new Set(on.flatMap(i=>E[i].slice(0,2))); for(const [id,art,x,y,t,q,up,tone] of N){ const b=at[id]=part(art,id,x,y,q||{}); B.push(b); if(t) L.push((up?above:under)(b,t,{tone:tone||(lit.has(id)?"sun":"mute")})); } return {B,L,W:E.map(([a,b,q],i)=>({flow:on.includes(i)?go2(1.5,"sun",1):null,...link(at[a],at[b],q)}))}; };
  const BAD=[
    ["카드가 거절돼요","표를 주지 않고 자리를 바로 풀지도 않아요. <b>남은 시간 안에</b> 다른 카드로 다시 해 볼 수 있어요. 시간이 끝나면 다음 사람 차례예요.","자리","아직 내 것",
      [["me","phone",-280,0,"나",{icon:"key",c:"#c98a1b"}],["py","server",-90,0,"결제 서버",{m:"acc"}],["bk","tower",120,-110,"카드 거절",{},1,"bad"],["st","seat",120,110,"맡아 둔 자리",{m:"sun",w:70,d:70,h:72}],["ck","clock",280,110,"3분 남음",{t:.6},1]],[["me","py"],["py","bk",{at:20,tone:"cut"}],["py","st",{at:20}]],[0,2]],
    ["두 번 눌렀어요","결제 요청마다 <b>같은 주문 번호</b>를 붙여요. 결제 서버는 이미 본 번호면 새로 빼 가지 않고 아까의 결과를 다시 알려 줘요.","빠져나간 돈","한 번만",
      [["me","phone",-290,0,"나",{icon:"loop"}],["p1","pack",-120,-80,"주문 57",{text:"57",m:"sun",w:50,h:38},1],["p2","pack",-120,90,"또 주문 57",{text:"57",m:"off",w:50,h:38}],["py","server",60,0,"결제 서버",{m:"acc"},1],["bk","tower",260,0,"결제 회사"]],[["me","p1",{at:-210}],["me","p2",{at:-210}],["p1","py",{at:-40}],["p2","py",{at:-40}],["py","bk"]],[2,3,4]],
    ["대답이 안 와요","돈이 나갔는지 <b>모르는 상태</b>예요. 성급히 다시 빼지 말고, 주문 번호로 결제 회사에 물어봐요. 자리가 없으면 돈을 돌려줘요.","상태","확인 중",
      [["me","laptop",-280,0,"나",{ui:"wait"}],["py","server",-70,0,"결제 서버",{m:"acc",icon:"search"}],["bk","tower",170,-90,"대답이 끊긴 결제 회사",{},1,"bad"],["od","db",170,110,"주문 장부: 확인 중",{},0,"sun"]],[["me","py"],["py","bk",{at:50}],["py","od",{at:50}]],[1,2]],
    ["결제가 느려져요","자리를 맡은 사람만 쌓이고 표는 안 나가요. <b>대기실 문을 좁히고</b> 맡아 두는 시간을 늘려서, 안에 있는 사람부터 끝내게 해요.","대기실 문","좁혀요",
      [["cr","crowd",-300,0,"대기실",{n:16,w:170,d:140}],["gt","breaker",-110,0,"문을 좁혀요",{open:2},1,"sun"],["py","belt",80,0,"밀린 결제",{w:200,d:54,h:30}],...seq(5,i=>["pk"+i,"pack",10+i*38,0,"",{z:30,w:28,d:26,h:22,delay:i*50}]),["bk","tower",280,0,"느린 결제 회사",{st:"off"},1,"bad"]],[["cr","gt"],["gt","py"],["py","bk"]],[0]]];
  const NODE=[["cr","crowd",-380,-120,"사람들",{n:12,w:130,d:110}],["bt","safe",-190,-120,"로봇 거르기",{icon:"shield"},1],["gt","breaker",0,-120,"대기실 문",{w:84,d:50,h:100},1],["sv","server",190,-120,"예매 서버",{h:84,m:"acc"}],["db","db",190,-310,"좌석 장부",{},1],["ho","chip",375,-120,"맡아 둔 자리",{icon:"clock"}],["ct","chip",0,-310,"남은 자리 수",{icon:"hash",m:"teal",c:"#fff",w:80,d:80},1],["ed","edge",-190,-310,"안내 화면 거점",{},1],["py","server",190,70,"결제 서버",{h:84,m:"violet"}],["bk","tower",375,70,"결제 회사",{h:100}],["q","belt",0,70,"표 보내는 줄",{w:120,d:46,h:28}],["ph","phone",-190,70,"표 받은 사람",{icon:"check",c:"#3b8152"}]];
  const EDGE=[["db","ct"],["ct","ed"],["ed","cr",{turn:"x"}],["cr","bt"],["bt","gt"],["gt","sv"],["sv","db"],["sv","ho"],["sv","py"],["py","bk"],["py","q"],["q","ph"]];
  const PLAN=[["둘러보기",[0,1,2],"구경만 하는 사람은 <b>거점의 안내 화면</b>만 봐요. 몇 초 늦은 숫자라도 장부를 건드리지 않아요."],["자리 잡기",[3,4,5,6,7],"문이 여는 만큼만 들어와요. 장부에서 자리를 <b>한 사람에게만</b> 주고, 몇 분 동안 맡아 둬요."],["결제하고 표 받기",[8,9,10,11],"주문 번호를 붙여 한 번만 결제해요. 표 보내기는 <b>줄에 넣어</b> 조금 늦게 해도 돼요."]];
  return {id:"ticket",title:"표 예매",sub:"문이 열리는 순간을 버티고, 한 자리는 한 사람에게만 팔아요.",legend:EX,key:"티켓팅 대기열 대기실 번호표 좌석 잠금 선점 멱등 매크로 결제",
    init:()=>({step:0,req:0,ppl:1,span:0,n:20,lock:0,mix:0,rate:4,gone:0,sold:0,hold:2,fr:2,bad:0,plan:0}), enter:S=>{ S.gone=0; }, changed:(S,k)=>{ if(k==="mix") S.gone=0; },
    acts:{enterRoom:S=>{ if(S.gone>=TOTAL){ S.gone=0; return; } S.gone=Math.min(TOTAL,S.gone+S.rate); if(S.gone>=TOTAL) return false; }, again:S=>{ S.gone=0; }},
    goals:[["요구와 크기 정하기",1],["같은 자리를 둘이 누를 때",2],["대기실과 자동 프로그램",3],["잠깐 맡아 두기",4],["결제가 어긋날 때",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["정하는 것",["할 일","지킬 것","뺄 것"][S.req],1]]; if(s===1) return [["몰리는 요청",`초당 ${big(rps(S))}번`,1],["표를 살 확률",pct(Math.min(1,SEAT/PPL[S.ppl])),0]];
      if(s===2){ const g=grab(S.n); return [["두 번 팔린 자리",S.lock?"0개":g.two+"개",1],["다시 고를 사람",S.lock?g.again+"명":"–",0]]; } if(s===3) return [["팔린 표",`${S.gone} / ${TOTAL}장`,0],["자동 프로그램이 산 표",bots(S)+"장",1]];
      if(s===4){ const k=keep(HOLD[S.hold]); return [["95% 팔리기까지",Math.round(k.t)+"분",1],["시간에 쫓겨 놓친 비율",pct(k.late),1]]; } if(s===5) return [["장부가 받는 질문",S.fr?(FRESH[S.fr]===1?"초당 1번":`${FRESH[S.fr]}초에 1번`):`초당 ${num(asks(S))}번`,1],["어긋나는 숫자",off(S)?`많으면 ${num(off(S))}석`:"거의 없음",1]]; if(s===6) return [[BAD[S.bad][2],BAD[S.bad][3],1]]; return [["따라가는 길",PLAN[S.plan][0],1]]; },
    steps:[
      {n:"요구",k:"개념",h:"문이 열리는 바로 그 순간",
       b:`<p>평소에는 조용하다가 <b>정해진 시각에</b> 모두가 몰려와요. 저녁마다 조금 붐비는 서비스와는 전혀 다른 문제예요.</p>`,
       c:S=>ctl(picks("무엇을 정할까요?","req",["할 일","지킬 것","이번엔 빼기"],S.req))+`<p>${REQ[S.req]}</p>`,
       r:`몰리는 시각을 미리 안다는 건 좋은 점이기도 해요. 그 전에 서버를 켜 두고 연습도 해 볼 수 있어요.`,
       scene:S=>{ const c=part("crowd","cr",-230,0,{n:S.req===2?8:20,w:190,d:160}), k=part("clock","ck",-20,-190,{t:.999,w:90,d:90,h:108}), st=seq(9,i=>part("seat","s"+i,110+(i%3)*72,-70+Math.floor(i/3)*72,{m:S.req===1&&i===4?"sun":"acc",delay:i*30})), one=S.req===1?[part("person","pe",182,2,{z:22,m:"violet",h:46})]:[]; return {B:[c,k,...st,...one],L:[under(c,"사려는 사람들"),above(k,"저녁 8시 정각",{tone:"sun"}),under(st[8],S.req===1?"한 자리에 한 사람":"5,000자리")],W:[{p:[[-125,0,2],[70,0,2]],tone:"road",flow:go2(1.1,"sun",4)}]}; }},
      {n:"어림하기",k:"직접 해보기",h:"짧게 몰릴수록 무거워요",
       b:`<p>사람마다 <b>세 번씩</b> 누른다고 해봐요. 자리는 5,000개, 한 사람이 한 장만 살 수 있어요.</p>`,
       c:S=>ctl(range("사려는 사람","ppl",S.ppl,0,3,1,big(PPL[S.ppl])+"명","1만","100만")+picks("몰리는 시간","span",["10초","1분","10분"],S.span))+`<p>${big(PPL[S.ppl])} × 3 ÷ ${num(SPAN[S.span])}초 = <b>초당 ${big(rps(S))}번</b>. ${S.span===0?"같은 사람이 와도 짧은 순간에 몰리면 훨씬 무거워요.":S.span===1?"10초에 몰릴 때의 6분의 1이에요.":"천천히 오면 훨씬 가벼워요. 대기실이 하는 일이 바로 이거예요."}</p>`,
       r:`서버를 늘려도 자리는 늘지 않아요. 그러니 모두를 한꺼번에 들일 필요가 없어요.`,
       scene:S=>{ const v=[rps(S)/6,rps(S)/3,rps(S)].map(x=>8+Math.log10(1+x)*30), c=part("crowd","cr",-230,0,{n:6+S.ppl*5,w:170,d:140}), n=seq(7,i=>part("bar","b"+i,-20+i*46,0,{w:38,d:60,h:i===3?v[2]:i===4&&S.span?v[2]*.96:i===5&&S.span===2?v[2]*.94:8,m:i>=3&&(i<4+S.span)?"bad":"acc",grow:1,delay:i*20})); return {B:[c,...n],L:[under(c,big(PPL[S.ppl])+"명"),above(n[3],`초당 ${big(rps(S))}번`,{tone:"bad"}),under(n[0],"평소",{tone:"mute"})],V:[[118,0,190]]}; },legend:"막대 높이는 10배마다 한 칸씩 커져요."},
      {n:"같은 자리",k:"직접 해보기",h:"앞자리를 둘이 눌렀어요",legend:"앞줄일수록 인기가 많다고 보고 뽑아 본 모의실험이에요.",
       b:`<p>가장 단순한 그림은 서버와 좌석 장부 하나예요. 30자리를 두고 여럿이 <b>같은 순간에</b> 누르면 어떻게 될까요?</p>`,
       c:S=>{ const g=grab(S.n); return ctl(range("같은 순간 누른 사람","n",S.n,2,60,2,S.n+"명","2명","60명")+picks("장부에 적는 방법","lock",["보고 나서 적기","비었을 때만 적기"],S.lock))+`<p>${S.lock?`장부가 확인과 쓰기를 한 번에 해요. 겹친 자리도 <b>한 명만</b> 얻고, ${g.again?`${g.again}명은 다시 골라요.`:"이번엔 겹친 사람이 없었어요."}`:g.two?`모두 “비었네” 하고 적어서 <b>${g.two}자리</b>가 여러 명에게 팔렸어요. 빨간 자리예요.`:"이번엔 운 좋게 안 겹쳤어요. 사람을 늘려 보세요."}</p>`; },
       r:`장부에 “한 자리에는 주인이 하나”라는 규칙을 걸어 두면, 프로그램이 실수해도 마지막에 막아 줘요.`,
       scene:S=>{ const g=grab(S.n), st=seq(30,i=>part("seat","s"+i,-10+(i%6)*60,-130+Math.floor(i/6)*64,{w:38,d:38,h:38,m:g.c[i]>1&&!S.lock?"bad":g.c[i]?"sun":"steel"})), c=part("crowd","cr",-280,0,{n:Math.max(2,Math.min(20,Math.round(S.n/3))),w:150,d:130}); return {B:[c,...st],L:[under(c,`${S.n}명이 동시에`),above(st[2],"무대 쪽",{tone:"mute"}),{id:"r",x:140,y:126,z:0,dy:56,text:S.lock?"한 자리에 한 명":g.two?`${g.two}자리가 겹쳤어요`:"겹치지 않았어요",tone:S.lock||!g.two?"ok":"bad"}],W:[{p:[[-195,0,2],[-50,0,2]],tone:"road",flow:go2(1,"sun",3)}],V:[[320,150,0]]}; }},
      {n:"대기실",k:"직접 해보기",h:"번호표를 주고 조금씩 들여요",legend:SIM,
       b:`<p>60명이 24장을 사려고 해요. <b>빨간 사람은 자동 프로그램</b>이라 가장 먼저 눌러요.</p>`,
       c:S=>ctl(picks("번호표 주는 법","mix",["누른 순서","섞어서 뽑기"],S.mix)+GAP+range("한 번에 들일 사람 (5명까지 거뜬)","rate",S.rate,1,8,1,S.rate+"명","1명","8명")+GAP+playBtn("enterRoom",S.gone>=TOTAL?"다시 열기":"문 열기",650))+`<p>${S.gone>=TOTAL?`24장 중 <b>${bots(S)}장</b>을 자동 프로그램이 샀어요.`:S.rate>ROOM?"한 번에 너무 많이 들이면 서버가 버거워해요.":S.gone?"나머지는 밖에서 편하게 기다려요.":"문을 열어 보세요."}</p>`,
       r:`시작 전에 온 사람끼리 번호를 섞으면 0.01초 빠른 게 소용없어져요. 계정마다 장수도 제한해요.`,
       scene:S=>{ const q=LINE[S.mix].slice(S.gone,S.gone+30), P0=q.map((id,k)=>part("person","p"+id,-60-(Math.floor(k/3))*36,-46+(k%3)*46,{w:26,d:26,h:42,m:bot(id)?"bad":["acc","sun","green"][id%3]})), g=part("breaker","gt",20,0,{w:64,d:44,h:92,open:S.gone>=TOTAL?1:0}), s=part("server","sv",150,0,{m:"acc",st:S.rate>ROOM&&S.gone&&S.gone<TOTAL?"bad":S.gone&&S.gone<TOTAL?"busy":"ok"}), t=inside(S).map((id,k)=>part("doc","t"+id,240+(k%4)*30,-60+Math.floor(k/4)*30,{w:22,d:10,h:26,m:bot(id)?"bad":"sun"}));
         return {B:[...P0,g,s,...t],L:[{id:"w",x:-220,y:46,z:0,dy:44,text:S.gone>=TOTAL?"매진을 알려 줘요":`대기실 ${60-S.gone}명`,tone:"mute"},above(g,S.gone>=TOTAL?"닫힘":"문"),above(s,"예매 서버",{tone:S.rate>ROOM?"bad":"mute"}),{id:"t",x:285,y:100,z:0,dy:34,text:`팔린 표 ${S.gone}장`,tone:"sun"}],V:[[-400,0,0],[330,90,0]]}; }},
      {n:"맡아 두기",k:"직접 해보기",h:"몇 분이나 맡아 줄까요?",legend:SIM,
       b:`<p>고른 자리는 결제하는 동안 <b>잠깐 맡아 둬요.</b> 열 명 중 셋은 그냥 나가고, 나머지는 결제에 평균 2분이 걸린다고 해봐요.</p>`,
       c:S=>{ const k=keep(HOLD[S.hold]); return ctl(range("맡아 두는 시간","hold",S.hold,0,4,1,HOLD[S.hold]+"분","1분","20분"))+`<p>${S.hold===0?`너무 짧아요. 고른 사람의 <b>${pct(k.late)}</b>가 결제하다 자리를 놓쳐요.`:S.hold<3?`시간을 넘긴 사람은 ${pct(k.late)}, 자리는 <b>${Math.round(k.t)}분</b>이면 거의 다 팔려요.`:`결제하다 놓치는 사람은 거의 없어요. 대신 떠난 사람의 자리가 오래 묶여 <b>${Math.round(k.t)}분</b>이나 걸려요.`}</p>`; },
       r:`300자리로 모의실험했어요. 시간이 끝나면 저절로 풀리게 해야, 앱이 꺼진 사람의 자리가 영영 묶이지 않아요.`,
       scene:S=>{ const a=HOLD.map(h=>keep(h)), ck=part("clock","ck",-270,0,{t:HOLD[S.hold]/60,w:100,d:100,h:124}), B=chart(a.map(k=>k.t),{x:-90,y:-60,sp:78,w:58,d:54,unit:2.6,id:"kt",tone:i=>i===S.hold?"sun":"acc"}), C=chart(a.map(k=>k.late*100),{x:-90,y:100,sp:78,w:58,d:54,unit:2.6,id:"kl",tone:i=>i===S.hold?"bad":"off"}); return {B:[ck,...B,...C],L:[above(ck,HOLD[S.hold]+"분 맡기"),above(B[S.hold],`다 팔리기까지 ${Math.round(a[S.hold].t)}분`,{tone:"sun"}),under(C[S.hold],`놓침 ${pct(a[S.hold].late)}`,{tone:"bad"})],V:[[222,-60,190]]}; }},
      {n:"남은 자리",k:"직접 해보기",h:"“1,250석 남음”은 정말일까요?",legend:"10만 명이 5초마다 새로 보고, 1초에 50석씩 팔린다고 보고 계산했어요.",
       b:`<p>모두가 남은 자리를 자꾸 새로 봐요. 그때마다 장부에 물으면 <b>정작 표를 팔 힘이</b> 없어져요. 숫자를 잠깐씩 적어 두고 보여 주면 어떨까요?</p>`,
       c:S=>ctl(range("숫자를 새로 적는 간격","fr",S.fr,0,4,1,S.fr?FRESH[S.fr]+"초":"볼 때마다","볼 때마다","1분"))+`<p>${!S.fr?`장부가 초당 <b>${num(asks(S))}번</b>을 답하느라 힘들어요.`:`장부는 ${FRESH[S.fr]===1?"1초":FRESH[S.fr]+"초"}에 한 번만 답해요. 대신 화면이 많으면 <b>${num(off(S))}석</b> 틀려요. ${S.fr===4?"이쯤이면 이미 없는 자리를 누르는 사람이 많아져요.":"누를 때 장부에서 다시 확인하면 괜찮아요."}`}</p>`,
       r:`정확한 숫자 대신 ‘넉넉해요’, ‘얼마 안 남았어요’로 보여 주면 틀렸다는 느낌이 훨씬 줄어요.`,
       scene:S=>{ const d=part("db","db",-270,0,{w:106,d:106,h:94,st:S.fr?"ok":"bad"}), c=part("chip","ct",-70,0,S.fr?{icon:"clock"}:{m:"off",icon:"clock"}), m=part("monitor","mo",110,-60,{w:170,h:140,text:num(seen(S))+"석",fs:27}), p=part("crowd","cr",230,130,{w:150,d:130,n:14}); return {B:[d,c,m,p],L:[above(d,`진짜 ${num(real)}석`,{tone:S.fr?"ok":"bad"}),under(d,"좌석 장부"),under(c,S.fr?`${FRESH[S.fr]}초마다 적기`:"안 써요",{tone:S.fr?"sun":"mute"}),above(m,"보이는 숫자",{tone:S.fr>2?"bad":"mute"}),under(p,"10만 명")],W:[{...link(d,c),flow:go2(S.fr?Math.min(6,1.5+FRESH[S.fr]/8):.8,S.fr?"green":"bad",S.fr?1:4)},{...link(c,m,{at:0}),flow:go2(1.4)},{...link(p,m,{turn:"y",back:1})}]}; }},
      {n:"결제 고장",k:"직접 해보기",h:"돈과 표가 어긋나면 안 돼요",
       b:`<p>결제는 <b>남의 회사</b>에 부탁하는 일이라 늦거나 끊길 수 있어요. 돈만 나가고 표가 없는 일은 꼭 막아야 해요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","bad",BAD.map(b=>b[0]),S.bad))+`<p>${BAD[S.bad][1]}</p>`,
       r:`같은 요청을 몇 번 보내도 결과가 한 번 한 것과 같은 성질을 멱등성이라고 해요.`,
       scene:S=>map(...BAD[S.bad].slice(4))},
      {n:"완성 그림",k:"직접 해보기",h:"문 앞에서 줄이고, 안에서 지켜요",
       b:`<p>구경하는 길, 자리를 잡는 길, 돈을 내는 길을 나눴어요. 이런 방법이 있다는 뜻이고, 작은 공연이라면 <b>장부 하나로도</b> 충분해요.</p>`,
       c:S=>ctl(picks("무엇을 따라가 볼까요?","plan",PLAN.map(p=>p[0]),S.plan))+`<p>${PLAN[S.plan][2]}</p>`,
       r:`장부로 가는 사람을 단계마다 줄이는 게 핵심이에요. 뒤로 갈수록 적은 사람을 더 꼼꼼히 다뤄요.`,
       scene:S=>map(NODE,EDGE,PLAN[S.plan][1])}
    ]};
})();
