"use strict";
/* ═════════ 2장 조인을 직접 돌려 보기 ═════════ */

/* 새 부품: 표의 한 줄, 해시표의 한 칸 */
ART.dbquery2Row=(w,d,h,o)=>cube(0,0,0,w,d,h,MAT[o.m||"white"])+(o.text?word(o.text,"T",w/2,d/2,h,o.fs||17,["acc","navy","bad","violet"].includes(o.m)?"#fff":"#1c2940"):"");
SIZE.dbquery2Row=[116,40,14];
ART.dbquery2Tray=(w,d,h,o)=>cube(0,0,0,w,d,h,MAT[o.m||"steel"])+onT(7,7,w-14,d-14,h,"rgba(255,255,255,.45)")+(o.text?word(o.text,"F",w/2,d,h/2,11,"#24304a"):"");
SIZE.dbquery2Tray=[236,66,12];

const [NLJOIN,HASHJOIN,MERGEJOIN,JOINCOST,JOINORDER]=(()=>{
  /* ───── 함께 쓰는 작은 표와 도우미 ───── */
  const MEM=[[1,"민지"],[2,"준호"],[3,"서연"],[4,"도윤"]], ORD=[[101,3],[102,1],[103,3],[104,2],[105,1],[106,3]];
  const memT=i=>`${MEM[i][0]}번 ${MEM[i][1]}`, ordT=o=>`${o[0]} · 회원${o[1]}`;
  const tile=(id,cx,cy,text,m="white",o={})=>part("dbquery2Row",id,cx,cy,{text,m,...o});
  const Y=(i,n)=>(i-(n-1)/2)*52;
  const column=(id,cx,texts,tone=()=>"white",n=texts.length)=>texts.map((t,i)=>tile(id+i,cx,Y(i,n),t,tone(i)));
  const head=(id,cx,n,text,tone="mute")=>({id,x:cx,y:Y(0,n)-58,z:14,dy:-14,text,tone});
  const wire=(a,b,tone="sun")=>({from:a.id,to:b.id,tone,over:1,z:15});
  const tag=(b,text,tone="mute")=>above(b,text,{tone});
  const low=n=>Math.ceil(Math.log2(Math.max(2,n)));
  const logBars=(list,{sp=165,id="v",k=22}={})=>{ const B=list.map(([,v,m],i)=>part("bar",id+i,(i-(list.length-1)/2)*sp,0,{w:74,d:66,h:Math.max(6,Math.log10(v+1)*k),m,grow:1,delay:i*50})); return {B,L:B.map((b,i)=>above(b,`${list[i][0]} ${big(list[i][1])}`,{tone:list[i][2]==="steel"?"mute":""}))}; };
  const LOG="막대 높이는 한 칸에 10배씩 커지는 눈금이에요.";
  const mk=o=>({...o,hud:S=>o.steps[S.step].hud(S)});
  const answer=(S,key,names,right,yes,no)=>picks("가장 싼 방법은?",key,names,S[key])+`<p>${S[key]<0?"골라 보세요.":S[key]===right?`<b>맞아요.</b> ${yes}`:`<b>다시 골라요.</b> ${no}`}</p>`;

  /* ───── 1. 중첩 루프 ───── */
  const NL=MEM.flatMap((m,i)=>ORD.map((o,j)=>({i,j,hit:m[0]===o[1]})));
  const sorted=[...ORD].sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  // 정렬된 인덱스에서 이분 탐색. 비교 수 = 탐색 비교 + 찾은 줄
  const seek=k=>{ let lo=0, hi=sorted.length, c=0; while(lo<hi){ const m=(lo+hi)>>1; c++; sorted[m][1]<k?lo=m+1:hi=m; } const got=[]; for(let j=lo;j<sorted.length&&sorted[j][1]===k;j++){ got.push(j); c++; } return {c,got}; };
  const SEEK=MEM.map(m=>seek(m[0])), seekAll=SEEK.reduce((a,s)=>a+s.c,0);
  const BIGN=[10,100,1000], BIGM=[100,1000,1e4,1e5,1e6], FEW=[1,10,100,1000,1e4,1e5];
  const done=S=>NL.slice(0,S.k), found=S=>done(S).filter(e=>e.hit);
  const nested=mk({id:"nested-loop",title:"중첩 루프 조인",sub:"한 줄을 잡고 상대 표를 뒤지는 가장 단순한 조인이에요.",legend:SIM,key:"nested loop join 바깥 표 안쪽 표 인덱스 조인",
    init:()=>({step:0,k:0,idx:0,o:0,n:1,m:2,few:1,side:0,ix:1,q:0}), enter:S=>{ S.k=S.o=0; }, changed:(S,k)=>{ if(k==="idx") S.o=0; },
    acts:{one:S=>{ if(S.k<NL.length) S.k++; return S.k<NL.length; }, again:S=>{ S.k=S.o=0; }, outer:S=>{ S.o=S.o<MEM.length?S.o+1:0; }},
    goals:[["중첩 루프의 뜻",0],["비교 횟수 세기",1],["인덱스의 힘",3],["바깥 표 고르기",5],["어울리는 자리",6]],
    steps:[
      {n:"한 줄씩",k:"개념",h:"출석부와 과제 더미를 맞춰요",
       b:`<p>이름 하나를 부르고 과제 더미를 처음부터 넘겨요. 다음 이름도 똑같이 해요.</p><p>이것이 <b>중첩 루프 조인</b>이에요. 먼저 읽는 쪽이 <b>바깥 표</b>, 뒤지는 쪽이 <b>안쪽 표</b>예요.</p>`,
       hud:()=>[["바깥 표(회원)",MEM.length+"줄",0],["안쪽 표(주문)",ORD.length+"줄",0]],
       scene:()=>{ const a=column("m",-130,MEM.map((_,i)=>memT(i)),i=>i?"white":"sun"), b=column("o",130,ORD.map(ordT)); return {B:[...a,...b],L:[head("hm",-130,4,"바깥: 회원","sun"),head("ho",130,6,"안쪽: 주문")],W:b.map(x=>wire(a[0],x,"mute"))}; }},
      {n:"돌려 보기",k:"직접 해보기",h:"한 번씩 눌러 비교해요",
       b:`<p>회원 번호가 같으면 결과에 한 줄을 더해요. 끝까지 비교가 몇 번인지 세어 보세요.</p>`,
       c:S=>{ const e=NL[S.k-1]; return ctl(act("one","한 번 비교")+playBtn("one","끝까지",250)+act("again","처음부터",1))+`<p>${!e?"아직 비교하지 않았어요.":S.k===NL.length?`끝! ${MEM.length} × ${ORD.length} = <b>${NL.length}번</b> 비교해 ${found(S).length}줄을 만들었어요.`:`${MEM[e.i][1]} 와 주문 ${ORD[e.j][0]}: ${e.hit?"<b>같아요.</b>":"달라요."}`}</p>`; },
       hud:S=>[["비교",S.k+"번",1],["읽은 줄",(S.k?NL[S.k-1].i+1+S.k:0)+"줄",0],["찾은 짝",found(S).length+"개",0]],
       scene:S=>{ const e=NL[S.k-1], a=column("m",-230,MEM.map((_,i)=>memT(i)),i=>e&&e.i===i?"sun":"white"), b=column("o",0,ORD.map(ordT),j=>e&&e.j===j?(e.hit?"green":"sun"):"white"), r=found(S).map((f,n)=>tile("r"+f.i+f.j,230,Y(n,6),`${MEM[f.i][1]} · ${ORD[f.j][0]}`,"green")); return {B:[...a,...b,...r],L:[head("hm",-230,4,"회원"),head("ho",0,6,"주문"),head("hr",230,6,"결과","ok")],W:e?[wire(a[e.i],b[e.j],e.hit?"acc":"bad")]:[],V:[[290,Y(5,6),0]]}; }},
      {n:"전부 훑기",k:"직접 해보기",h:"인덱스가 없으면 곱셈이에요",
       b:`<p>안쪽에 찾는 길이 없으면 바깥 한 줄마다 안쪽을 <b>전부</b> 봐요.</p>`,
       c:S=>ctl(range("바깥 줄 수","n",S.n,0,2,1,num(BIGN[S.n])+"줄","10","1,000")+range("안쪽 줄 수","m",S.m,0,4,1,big(BIGM[S.m])+"줄","100","100만"))+`<p>${num(BIGN[S.n])} × ${big(BIGM[S.m])} = <b>${big(BIGN[S.n]*BIGM[S.m])}번</b> 비교해요.</p>`,
       legend:LOG,hud:S=>[["비교 횟수",big(BIGN[S.n]*BIGM[S.m])+"번",1]],
       scene:S=>logBars([["바깥",BIGN[S.n],"steel"],["안쪽",BIGM[S.m],"steel"],["비교",BIGN[S.n]*BIGM[S.m],"bad"]])},
      {n:"인덱스",k:"직접 해보기",h:"찾아보기가 있으면 바로 가요",
       b:`<p>주문의 회원 번호에 <b>인덱스</b>(책 뒤 찾아보기)가 있으면, 필요한 줄로 곧장 가요.</p>`,
       c:S=>{ const s=SEEK[S.o-1], used=SEEK.slice(0,S.o).reduce((a,x)=>a+(S.idx?ORD.length:x.c),0); return ctl(picks("안쪽 인덱스","idx",["있음","없음"],S.idx)+GAP+act("outer",S.o===MEM.length?"처음부터":"다음 바깥 줄"))+`<p>${!S.o?"눌러서 회원을 한 명씩 찾아보세요.":`${MEM[S.o-1][1]}: ${S.idx?ORD.length:s.c}번 비교, 짝 ${s.got.length}개.`} ${S.o===MEM.length?(S.idx?`모두 ${used}번이에요.`:`모두 <b>${seekAll}번</b>, 인덱스가 없으면 ${NL.length}번이에요.`):""}</p>`; },
       r:`큰 표일수록 차이가 커요. 100만 줄에서도 찾기는 스무 번 안팎의 비교면 돼요.`,
       hud:S=>[["지금까지 비교",SEEK.slice(0,S.o).reduce((a,x)=>a+(S.idx?ORD.length:x.c),0)+"번",1]],
       scene:S=>{ const k=S.o-1, s=SEEK[k], a=column("m",-240,MEM.map((_,i)=>memT(i)),i=>i===k?"sun":"white"), b=column("s",160,sorted.map(ordT),j=>s&&s.got.includes(j)?"green":"white"), B=[...a,...b], W=[], L=[head("hm",-240,4,"회원"),head("hs",160,6,"주문")]; if(!S.idx){ const x=part("drawers","ix",-40,0,{w:100,d:52,h:80,r:3,c:2,open:s&&s.got.length?k:-1}); B.push(x); L.push(under(x,"인덱스")); if(s){ W.push({...link(a[k],x),tone:"sun"}); s.got.forEach(j=>W.push(wire(x,b[j],"acc"))); } } else if(s) b.forEach((t,j)=>W.push(wire(a[k],t,s.got.includes(j)?"acc":"mute"))); return {B,L,W}; }},
      {n:"적을 때",k:"직접 해보기",h:"바깥 줄이 적을수록 좋아요",
       b:`<p>안쪽은 100만 줄, 인덱스가 있어요. 한 번 찾는 데 약 20번 비교해요. 두 표를 통째로 읽는 것과 견줘요.</p>`,
       c:S=>{ const n=FEW[S.few], a=n*20, b=n+1e6; return ctl(range("바깥 줄 수","few",S.few,0,5,1,big(n)+"줄","1","10만"))+`<p>${a<b?`찾아가는 쪽이 <b>더 적게</b> 일해요.`:`너무 자주 찾아가서, 통째로 한 번 읽는 쪽이 나아요.`}</p>`; },
       r:`어림셈이에요. 실제로는 띄엄띄엄 읽는 값이 더 비싸서, 갈림점이 더 일찍 오기도 해요.`,
       legend:LOG,hud:S=>[["찾아가기",big(FEW[S.few]*20),1],["통째로 읽기",big(FEW[S.few]+1e6),0]],
       scene:S=>logBars([["찾아가기",FEW[S.few]*20,FEW[S.few]*20<FEW[S.few]+1e6?"green":"bad"],["통째로 읽기",FEW[S.few]+1e6,"steel"]],{sp:220})},
      {n:"자리 바꿈",k:"직접 해보기",h:"어느 표를 바깥에 둘까요?",
       b:`<p>회원 1,000줄, 주문 10만 줄이에요. 바깥과 안쪽을 바꿔 <b>짝을 찾는 비교</b>를 견줘요.</p>`,
       c:S=>{ const n=S.side?1e5:1000, m=S.side?1000:1e5, v=S.ix?n*low(m):n*m; return ctl(picks("바깥 표","side",["회원","주문"],S.side)+GAP+picks("안쪽 인덱스","ix",["없음","있음"],S.ix))+`<p>${S.ix?`${num(n)}번 × 약 ${low(m)}번 = <b>${big(v)}번</b>. ${S.side?"찾으러 가는 횟수가 너무 많아요.":"적은 쪽이 바깥이라 훨씬 적어요."}`:`어느 쪽이 바깥이든 곱은 같아서 <b>${big(v)}번</b>이에요.`}</p>`; },
       hud:S=>{ const n=S.side?1e5:1000, m=S.side?1000:1e5; return [["바깥 줄",num(n),0],["비교",big(S.ix?n*low(m):n*m)+"번",1]]; },
       scene:S=>{ const a=tile("a",-170,0,S.side?"주문 10만":"회원 1천","sun",{w:150,d:S.side?150:60,h:20}), b=tile("b",170,0,S.side?"회원 1천":"주문 10만","white",{w:150,d:S.side?60:150,h:20}), B=[a,b], L=[tag(a,"바깥","sun"),tag(b,"안쪽")]; if(S.ix){ const x=part("drawers","ix",0,0,{w:90,d:50,h:80,r:3,c:2}); B.push(x); L.push(under(x,"인덱스")); } return {B,L,W:[{...link(a,b),flow:go2(S.side?.8:2,S.side?"bad":"sun",S.side?5:2)}]}; }},
      {n:"쓰는 곳",k:"직접 해보기",h:"몇 줄만 찾는 화면에 흔해요",
       b:`<p>주문·결제처럼 <b>짧은 요청이 많은 일</b>(OLTP)에서 자주 보여요. 질문을 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 질문인가요?","q",["내 주문 보기","1년 치 매출 합계"],S.q))+`<p>${S.q?"주문 거의 전부가 바깥이 돼요. 하나씩 찾아가기보다 <b>다른 조인</b>이 나을 수 있어요.":"회원 한 명만 바깥이에요. 인덱스로 주문 몇 줄만 찾으면 끝나 <b>잘 맞아요.</b>"}</p>`,
       r:`플래너는 통계로 줄 수를 어림해 방법을 골라요. 어림이 틀리면 선택도 틀릴 수 있어요.`,
       hud:S=>[["바깥 줄",S.q?"100만":"1",1]],
       scene:S=>{ const u=S.q?part("crowd","u",-230,0,{n:12}):part("person","u",-230,0,{w:54,d:54,h:90}), x=part("drawers","ix",0,0), t=part("db","db",220,0,{st:S.q?"busy":"ok",text:"주문"}); return {B:[u,x,t],L:[under(u,S.q?"회원 모두":"나 한 명"),above(x,"인덱스",{tone:"mute"}),under(t,"주문 표")],W:[{...link(u,x),flow:go2(S.q?.7:2.4,S.q?"bad":"sun",S.q?6:1)},{...link(x,t),flow:go2(S.q?.7:2.4,S.q?"bad":"sun",S.q?6:1)}]}; }}
    ]});

  /* ───── 2. 해시 조인 ───── */
  const NB=3, bk=k=>k%NB, inB=(b,n=MEM.length)=>MEM.slice(0,n).filter(m=>bk(m[0])===b);
  const PROBE=ORD.map(o=>({b:bk(o[1]),c:inB(bk(o[1])).length,hit:MEM.find(m=>m[0]===o[1])}));
  const probeSum=n=>PROBE.slice(0,n).reduce((a,p)=>a+p.c,0);
  const trays=(n,cur=-1,o={})=>{ const B=[], L=[]; for(let b=0;b<NB;b++){ const cy=(b-1)*120; B.push(part("dbquery2Tray","t"+b,0,cy,{m:b===cur?"sun":"steel",text:`${b}번 칸`})); inB(b,n).forEach((m,i)=>B.push(tile("h"+m[0],-55+i*112,cy,`${m[0]}번 ${m[1]}`,o.hit===m[0]?"green":"card",{z:12,w:104,d:40}))); } return {B,L}; };
  const HN=[1000,1e4,1e5,1e6], CAP=[2000,5000,1e4,2e4];
  const parts=c=>Math.ceil(1e4/CAP[c]), hread=c=>(1e4+1e5)*(parts(c)>1?3:1);
  const hashL=mk({id:"hash-join",title:"해시 조인",sub:"작은 표를 번호 칸에 담아 두고, 큰 표를 한 번만 흘려 보내요.",legend:SIM,key:"hash join 해시표 build probe 그레이스",
    init:()=>({step:0,k:0,n:1,m:2,side:0,cap:3,cond:0,v:2}), enter:S=>{ S.k=0; },
    acts:{put:S=>{ if(S.k<MEM.length) S.k++; return S.k<MEM.length; }, toss:S=>{ if(S.k<ORD.length) S.k++; return S.k<ORD.length; }, again:S=>{ S.k=0; }},
    goals:[["해시표 만들기",1],["짝 찾기",2],["일의 양 견주기",3],["메모리와 나누기",5],["같음 조건의 이유",6]],
    steps:[
      {n:"번호 칸",k:"개념",h:"우편함처럼 칸을 정해 둬요",
       b:`<p>편지를 번호별 우편함에 넣어 두면 그 칸만 보면 돼요.</p><p>값을 계산해 칸 번호를 정한 표가 <b>해시표</b>예요. 여기서는 회원 번호를 3으로 나눈 나머지예요.</p>`,
       hud:()=>[["칸 수",NB+"개",0]],
       scene:()=>{ const t=trays(0), q=tile("q",-260,0,"4번 → 1번 칸","sun",{w:130}); return {B:[q,...t.B],L:[tag(q,"4 ÷ 3의 나머지 = 1","sun")],W:[wire(q,t.B[1])]}; }},
      {n:"칸에 넣기",k:"직접 해보기",h:"작은 표로 해시표를 만들어요",
       b:`<p>줄 수가 적은 <b>회원</b> 표를 먼저 읽어 한 줄씩 칸에 넣어요.</p>`,
       c:S=>{ const m=MEM[S.k-1]; return ctl(act("put","한 줄 넣기")+act("again","처음부터",1))+`<p>${!m?"눌러서 첫 회원을 넣어 보세요.":`${m[0]}번 ${m[1]} → ${m[0]} ÷ 3의 나머지 <b>${bk(m[0])}번 칸</b>.`} ${S.k===MEM.length?"1번과 4번은 같은 칸을 함께 써요.":""}</p>`; },
       r:`이 단계를 빌드(build)라고 불러요. 실제 해시 계산은 더 골고루 흩어지게 만들어요.`,
       hud:S=>[["넣은 줄",S.k+" / "+MEM.length,1]],
       scene:S=>{ const t=trays(S.k), rest=MEM.map((m,i)=>i<S.k?null:tile("h"+m[0],-260,Y(i,4),memT(i),i===S.k?"sun":"white",{w:104})).filter(Boolean); return {B:[...rest,...t.B],L:[head("hm",-260,4,"회원")],V:[[-320,-140,0],[130,160,0]]}; }},
      {n:"던지기",k:"직접 해보기",h:"큰 표는 한 줄씩 칸에 던져요",
       b:`<p>주문의 회원 번호로 칸을 계산해요. <b>그 칸 안에서만</b> 짝을 찾아요.</p>`,
       c:S=>{ const p=PROBE[S.k-1]; return ctl(act("toss","한 줄 던지기")+playBtn("toss","끝까지",600)+act("again","처음부터",1))+`<p>${!p?"눌러서 첫 주문을 던져 보세요.":S.k===ORD.length?`끝! 비교는 <b>${probeSum(S.k)}번</b>. 중첩 루프는 ${NL.length}번이었어요.`:`${p.b}번 칸을 ${p.c}번 비교해 <b>${p.hit[1]}</b> 님을 찾았어요.`}</p>`; },
       hud:S=>[["던진 줄",S.k+" / "+ORD.length,0],["비교",probeSum(S.k)+"번",1],["찾은 짝",S.k+"개",0]],
       scene:S=>{ const p=PROBE[S.k-1], t=trays(4,p?p.b:-1,{hit:p?.hit[0]}), o=column("o",260,ORD.map(ordT),j=>j===S.k-1?"sun":j<S.k?"green":"white"); return {B:[...t.B,...o],L:[head("ho",260,6,"주문")],W:p?[wire(o[S.k-1],t.B.find(b=>b.id==="t"+p.b))]:[]}; }},
      {n:"일의 양",k:"직접 해보기",h:"곱셈이 덧셈으로 바뀌어요",
       b:`<p>해시 조인은 두 표를 한 번씩 읽어요. 일의 양은 대략 <b>두 줄 수의 합</b>이에요.</p>`,
       c:S=>ctl(range("회원 줄 수","n",S.n,0,3,1,big(HN[S.n])+"줄","1천","100만")+range("주문 줄 수","m",S.m,0,3,1,big(HN[S.m])+"줄","1천","100만"))+`<p>합 <b>${big(HN[S.n]+HN[S.m])}</b>, 곱 ${big(HN[S.n]*HN[S.m])}. 칸마다 몰림이 적을 때의 어림이에요.</p>`,
       legend:LOG,hud:S=>[["해시 조인",big(HN[S.n]+HN[S.m]),1],["전부 훑는 중첩 루프",big(HN[S.n]*HN[S.m]),0]],
       scene:S=>logBars([["해시",HN[S.n]+HN[S.m],"green"],["중첩 루프",HN[S.n]*HN[S.m],"bad"]],{sp:220})},
      {n:"작은 쪽",k:"직접 해보기",h:"왜 작은 쪽으로 만들까요?",
       b:`<p>해시표는 <b>메모리</b>에 담아요. 회원 1,000줄, 주문 10만 줄이고 한 줄은 100바이트라고 해요.</p>`,
       c:S=>ctl(picks("해시표를 만들 표","side",["회원","주문"],S.side))+`<p>${S.side?"약 <b>10MB</b>가 필요해요. 읽는 줄은 그대로인데 메모리만 100배예요.":"약 <b>100KB</b>면 돼요. 주문은 흘려 보내기만 해요."}</p>`,
       r:`플래너는 줄 수를 어림해 작은 쪽을 골라요. 실제 메모리는 덧붙는 정보 때문에 더 들어요.`,
       hud:S=>[["해시표 크기",S.side?"약 10MB":"약 100KB",1],["읽는 줄","10만 1천",0]],
       scene:S=>{ const c=part("chip","ram",0,0,{w:S.side?180:80,d:S.side?180:80,m:S.side?"bad":"sun",text:"메모리",fs:18}), a=tile("a",-250,0,S.side?"주문 10만":"회원 1천","sun",{w:130}), b=tile("b",250,0,S.side?"회원 1천":"주문 10만","white",{w:130}); return {B:[a,c,b],L:[tag(a,"만드는 쪽","sun"),tag(b,"던지는 쪽")],W:[{...link(a,c),flow:go2(2)},{...link(b,c),flow:go2(1.4,"acc",3)}]}; }},
      {n:"넘칠 때",k:"직접 해보기",h:"메모리에 안 들어가면 나눠요",
       b:`<p>회원 1만, 주문 10만 줄이에요. 넘치면 두 표를 같은 규칙으로 <b>묶음</b>으로 나눠 디스크에 두고, 한 묶음씩 조인해요.</p>`,
       c:S=>ctl(range("메모리에 담는 회원 줄","cap",S.cap,0,3,1,num(CAP[S.cap])+"줄","2천","2만"))+`<p>${parts(S.cap)>1?`<b>${parts(S.cap)}묶음</b>이에요. 읽고, 적고, 다시 읽어 일이 약 3배예요.`:"한 번에 다 들어가요. 두 표를 한 번씩만 읽어요."}</p>`,
       r:`한 번 나누면 충분하다고 본 어림이에요. 한 값에 몰리면 더 나눠야 할 수도 있어요.`,
       hud:S=>[["묶음",parts(S.cap)+"개",0],["읽고 쓰는 줄",big(hread(S.cap)),1]],
       scene:S=>{ const n=parts(S.cap), c=part("chip","ram",-200,0,{w:100,d:100,text:"메모리",fs:18}), B=[c], L=[tag(c,n>1?"한 묶음씩":"전부 담음","sun")]; seq(n,i=>B.push(part("pack","g"+i,70+(n>3?i%2*90:0),(n>3?Math.floor(i/2)-1:i-(n-1)/2)*90,{w:60,d:52,h:40,m:i?"card":"sun",text:String(i+1),delay:i*50}))); if(n>1) L.push({id:"dk",x:120,y:-170,z:40,dy:-20,text:"디스크에 나눈 묶음",tone:"mute"}); return {B,L,W:[{...link(B[1],c),flow:go2(1.8)}],V:[[180,150,0],[-260,0,0]]}; }},
      {n:"= 조건",k:"직접 해보기",h:"같은 값을 찾을 때만 통해요",
       b:`<p>해시는 값을 흩어 놓아요. 이웃한 번호도 다른 칸에 가요. 조건을 바꿔 보세요.</p>`,
       c:S=>{ const v=S.v+2, c=S.cond; return ctl(picks("조건","cond",["번호 = 값","번호 > 값"],c)+GAP+range("찾는 값","v",S.v,0,3,1,v,"2","5"))+`<p>${c?`${v}보다 큰 번호는 어느 칸에나 있을 수 있어 <b>세 칸을 다</b> 봐야 해요.`:`${v} ÷ 3의 나머지인 <b>${bk(v)}번 칸 하나</b>만 보면 돼요.`}</p>`; },
       r:`PostgreSQL에 해시 조인이 있어요. MySQL도 지원하지만 시점과 범위는 버전마다 달라요.`,
       hud:S=>[["볼 칸",S.cond?"3칸":"1칸",1]],
       scene:S=>{ const v=S.v+2, B=[], L=[]; for(let b=0;b<NB;b++){ const cy=(b-1)*120; B.push(part("dbquery2Tray","t"+b,0,cy,{m:S.cond||bk(v)===b?"sun":"steel",text:`${b}번 칸`})); [1,2,3,4,5,6].filter(k=>bk(k)===b).forEach((k,i)=>B.push(tile("h"+k,-55+i*112,cy,`${k}번`,(S.cond?k>v:k===v)?"green":"card",{z:12,w:104}))); } const q=tile("q",-260,0,`번호 ${S.cond?">":"="} ${v}`,"white"); B.push(q); return {B,L,W:[0,1,2].filter(b=>S.cond||bk(v)===b).map(b=>wire(q,B.find(x=>x.id==="t"+b)))}; }}
    ]});

  /* ───── 3. 머지 조인 ───── */
  const msort=a=>{ let c=0; const go=x=>{ if(x.length<2) return x; const h=x.length>>1, l=go(x.slice(0,h)), r=go(x.slice(h)), out=[]; while(l.length&&r.length){ c++; out.push(l[0][1]<=r[0][1]?l.shift():r.shift()); } return [...out,...l,...r]; }; return {out:go(a),c}; };
  const SORT=msort(ORD);
  // 두 손가락: 회원(번호가 하나씩)과 정렬한 주문
  const MG=(()=>{ const t=[]; let i=0,j=0; while(i<MEM.length&&j<SORT.out.length){ const a=MEM[i][0], b=SORT.out[j][1]; t.push({i,j,a,b}); a<b?i++:a>b?j++:j++; } return t; })();
  const mgHits=n=>MG.slice(0,n).filter(e=>e.a===e.b);
  const CP=[[1,"A"],[1,"B"],[2,"C"],[3,"D"]], OD=[[101,1],[102,1],[103,3],[104,3],[105,3]], KEYS=[1,2,3];
  const grp=k=>[CP.filter(c=>c[0]===k).length,OD.filter(o=>o[1]===k).length], pairs=n=>KEYS.slice(0,n).reduce((a,k)=>a+grp(k)[0]*grp(k)[1],0);
  const SN=[1000,1e4,1e5,1e6,1e7], sortC=n=>n*low(n);
  const AMT=[10,25,40,55,70,90], LV=[[0,"새싹"],[30,"단골"],[60,"으뜸"]];
  const band=(()=>{ let p=0; return AMT.map(a=>{ let c=0; while(p+1<LV.length&&(c++,LV[p+1][0]<=a)) p++; return {p,c}; }); })();
  const merge=mk({id:"merge-join",title:"머지 조인",sub:"두 쪽을 순서대로 세워 놓고 두 손가락으로 훑어요.",legend:SIM,key:"merge join sort 정렬 인덱스 순서",
    init:()=>({step:0,k:0,sorted:0,g:0,ia:0,ib:0,n:1,a:0}), enter:S=>{ S.k=S.sorted=S.g=S.a=0; },
    acts:{sort:S=>{ S.sorted^=1; }, move:S=>{ if(S.k<MG.length) S.k++; return S.k<MG.length; }, again:S=>{ S.k=0; }, group:S=>{ S.g=(S.g+1)%4; }, amt:S=>{ S.a=(S.a+1)%(AMT.length+1); }},
    goals:[["정렬해 두기",1],["두 손가락 훑기",2],["같은 값 묶음",3],["정렬 비용",4],["범위 조건",6]],
    steps:[
      {n:"두 줄",k:"개념",h:"번호순으로 선 두 줄을 맞춰요",
       b:`<p>번호순으로 쌓인 시험지와 번호순 명단은 처음부터 함께 넘기면 돼요. 되돌아갈 일이 없어요.</p><p>이것이 <b>머지 조인</b>이에요.</p>`,
       hud:()=>[["필요한 것","두 쪽 정렬",1]],
       scene:()=>{ const a=column("m",-130,MEM.map((_,i)=>memT(i))), b=column("o",130,SORT.out.map(ordT)); return {B:[...a,...b],L:[head("hm",-130,4,"회원 (번호순)"),head("ho",130,6,"주문 (회원 번호순)")],W:SORT.out.map((o,j)=>wire(a[o[1]-1],b[j],"mute"))}; }},
      {n:"정렬",k:"직접 해보기",h:"먼저 주문을 번호순으로 세워요",
       b:`<p>회원 표는 이미 번호순이에요. 주문은 들어온 순서라 섞여 있어요. 정렬해 보세요.</p>`,
       c:S=>ctl(act("sort",S.sorted?"섞인 상태로":"회원 번호순 정렬"))+`<p>${S.sorted?`합치기 정렬로 <b>${SORT.c}번</b> 비교했어요. 이제 같은 번호끼리 붙어 있어요.`:"같은 회원의 주문이 흩어져 있어요."}</p>`,
       r:`표가 크면 정렬이 메모리를 넘어 디스크를 쓰기도 해요.`,
       hud:S=>[["정렬 비교",(S.sorted?SORT.c:0)+"번",1]],
       scene:S=>{ const list=S.sorted?SORT.out:ORD, b=list.map((o,j)=>tile("o"+o[0],40,Y(j,6),ordT(o),["","acc","violet","green"][o[1]]||"white")); return {B:b,L:[head("ho",40,6,S.sorted?"정렬된 주문":"들어온 순서의 주문")]}; }},
      {n:"두 손가락",k:"직접 해보기",h:"작은 쪽 손가락을 내려요",
       b:`<p>번호가 같으면 짝이에요. 회원 번호는 하나씩이라 같으면 <b>주문 손가락</b>을, 다르면 작은 쪽을 내려요.</p>`,
       c:S=>{ const e=MG[S.k-1]; return ctl(act("move","한 번 비교")+playBtn("move","끝까지",600)+act("again","처음부터",1))+`<p>${!e?"두 손가락은 맨 윗줄에서 시작해요.":`회원 ${e.a} 와 주문의 ${e.b}: ${e.a===e.b?"<b>짝!</b> 주문 손가락을 내려요.":e.a<e.b?"회원 손가락을 내려요.":"주문 손가락을 내려요."}`} ${S.k===MG.length?`끝! 비교 ${MG.length}번이에요.`:""}</p>`; },
       hud:S=>[["비교",S.k+"번",1],["찾은 짝",mgHits(S.k).length+"개",0]],
       scene:S=>{ const e=MG[Math.max(0,S.k-1)], hit=S.k&&e.a===e.b, a=column("m",-130,MEM.map((_,i)=>memT(i)),i=>i===e.i?(hit?"green":"sun"):"white"), b=column("o",130,SORT.out.map(ordT),j=>j===e.j?(hit?"green":"sun"):j<e.j?"card":"white"); return {B:[...a,...b],L:[head("hm",-130,4,"회원"),head("ho",130,6,"정렬된 주문"),{id:"fa",x:-222,y:Y(e.i,4),z:14,dy:0,text:"손 ▶",tone:"sun"},{id:"fb",x:232,y:Y(e.j,6),z:14,dy:0,text:"◀ 손",tone:"sun"}],W:S.k?[wire(a[e.i],b[e.j],hit?"acc":"bad")]:[]}; }},
      {n:"묶음",k:"직접 해보기",h:"같은 값이 여럿이면 묶어서",
       b:`<p>쿠폰과 주문을 회원 번호로 이어요. 양쪽에 같은 번호가 여러 줄이면 <b>묶음끼리 모두</b> 짝지어요.</p>`,
       c:S=>{ const k=KEYS[S.g-1], [a,b]=k?grp(k):[0,0]; return ctl(act("group",S.g===3?"처음부터":"다음 번호"))+`<p>${!k?"번호를 하나씩 넘겨 보세요.":`${k}번: 쿠폰 ${a}줄 × 주문 ${b}줄 = <b>${a*b}쌍</b>${a*b?"":" (상대가 없어요)"}.`}</p>`; },
       r:`안쪽 묶음은 여러 번 다시 읽어요. 그래서 중복이 많으면 결과와 일이 함께 늘어요.`,
       hud:S=>[["결과",pairs(S.g)+"줄",1]],
       scene:S=>{ const k=KEYS[S.g-1], a=column("c",-130,CP.map(c=>`회원${c[0]} 쿠폰${c[1]}`),i=>CP[i][0]===k?"sun":"white"), b=column("d",130,OD.map(ordT),j=>OD[j][1]===k?"sun":"white"), W=[]; if(k) CP.forEach((c,i)=>OD.forEach((o,j)=>{ if(c[0]===k&&o[1]===k) W.push(wire(a[i],b[j],"acc")); })); return {B:[...a,...b],L:[head("hc",-130,4,"쿠폰"),head("hd",130,5,"주문")],W}; }},
      {n:"공짜 정렬",k:"직접 해보기",h:"이미 순서대로면 정렬은 0",
       b:`<p>두 표가 각각 100만 줄이에요. 번호순 <b>인덱스</b>로 읽을 수 있으면 정렬을 건너뛰어요.</p>`,
       c:S=>{ const t=(S.ia?0:sortC(1e6))+(S.ib?0:sortC(1e6))+2e6; return ctl(picks("왼쪽 표","ia",["정렬 필요","인덱스 순서"],S.ia)+GAP+picks("오른쪽 표","ib",["정렬 필요","인덱스 순서"],S.ib))+`<p>${S.ia&&S.ib?"훑기 200만만 남아요.":"정렬 한 번에 약 2,000만이 들어요."} 모두 <b>${big(t)}</b>.</p>`; },
       r:`인덱스 순서 읽기는 표를 띄엄띄엄 볼 수 있어요.`,
       hud:S=>[["정렬",big((S.ia?0:sortC(1e6))+(S.ib?0:sortC(1e6))),1],["훑기","200만",0]],
       scene:S=>{ const B=[], L=[], W=[]; [S.ia,S.ib].forEach((s,i)=>{ const cy=(i-.5)*170, t=part("db","db"+i,-180,cy,{st:s?"ok":"busy"}), e=s?part("drawers","ix"+i,70,cy,{w:100,d:52,h:80,r:3,c:2}):part("hub","so"+i,70,cy,{m:"sun",icon:"loop"}); B.push(t,e); L.push(under(e,s?"인덱스 순서":"정렬 작업")); W.push({...link(t,e),flow:go2(s?1:3,s?"green":"sun")}); }); return {B,L,W}; }},
      {n:"정렬 값",k:"직접 해보기",h:"정렬해야 하면 비싸요",
       b:`<p>두 표의 줄 수가 같다고 해요. 정렬은 줄 수에 <b>반씩 나누는 횟수</b>를 곱한 만큼 들어요.</p>`,
       c:S=>{ const n=SN[S.n]; return ctl(range("표 하나의 줄 수","n",S.n,0,4,1,big(n)+"줄","1천","1,000만"))+`<p>정렬 ${big(2*sortC(n))} 대 훑기 ${big(2*n)}. 정렬이 <b>${low(n)}배</b>예요.</p>`; },
       r:`n × log n 어림이에요. 디스크를 쓰면 실제 시간은 훨씬 늘 수 있어요.`,
       legend:LOG,hud:S=>[["두 표 정렬",big(2*sortC(SN[S.n])),1],["훑기",big(2*SN[S.n]),0]],
       scene:S=>logBars([["정렬",2*sortC(SN[S.n]),"bad"],["훑기",2*SN[S.n],"green"]],{sp:220})},
      {n:"범위",k:"직접 해보기",h:"순서는 범위 짝에도 쓸모 있어요",
       b:`<p>금액순 주문에 등급 구간을 맞춰요. 금액이 커질 뿐이라 등급 손가락도 <b>아래로만</b> 가요.</p>`,
       c:S=>{ const e=band[S.a-1]; return ctl(act("amt",S.a===AMT.length?"처음부터":"다음 금액"))+`<p>${!e?"금액을 하나씩 넘겨 보세요.":`${AMT[S.a-1]}점 → <b>${LV[e.p][1]}</b>. 되돌아가지 않았어요.`}</p>`; },
       r:`원리 이야기예요. PostgreSQL 머지 조인은 = 조건용이고, MySQL InnoDB에는 보통 없어요(버전마다 달라요).`,
       hud:S=>[["등급 비교",band.slice(0,S.a).reduce((s,e)=>s+e.c,0)+"번",1]],
       scene:S=>{ const k=S.a-1, e=band[k], a=column("q",-130,AMT.map(v=>`${v}점 주문`),i=>i===k?"sun":i<k?"card":"white"), b=column("l",130,LV.map(l=>`${l[0]}점부터 ${l[1]}`),i=>e&&e.p===i?"green":"white"); return {B:[...a,...b],L:[head("hq",-130,6,"주문 (금액순)"),head("hl",130,3,"등급 (기준순)")],W:e?[wire(a[k],b[e.p],"acc")]:[]}; }}
    ]});

  /* ───── 4. 비용 비교 ───── */
  // 비용 점수(예시): 줄 읽기·비교 1. a가 바깥, ib는 큰 표 b의 조인 열 인덱스
  const cNL=(a,b,ib)=>ib?a*(low(b)+1):Math.min(a,b)*(1+Math.max(a,b));
  const cH=(a,b,mem=Infinity)=>(2*Math.min(a,b)+Math.max(a,b))*(Math.min(a,b)>mem?3:1);
  const cM=(a,b,sa,sb)=>(sa?0:sortC(a))+(sb?0:sortC(b))+a+b;
  const NM=["중첩 루프","해시","머지"], SZ=[10,100,1000,1e4,1e5,1e6], best=v=>v.indexOf(Math.min(...v));
  const three=v=>logBars(v.map((x,i)=>[NM[i],x,i===best(v)?"green":"steel"]),{sp:190,k:18});
  const c1=S=>[cNL(SZ[S.a],SZ[S.b]),cH(SZ[S.a],SZ[S.b]),cM(SZ[S.a],SZ[S.b])];
  const c2=S=>[cNL(100,1e6,S.ix),cH(100,1e6),cM(100,1e6,0,S.ix)];
  const c3=S=>[cNL(1e6,1e6,S.so),cH(1e6,1e6),cM(1e6,1e6,S.so,S.so)];
  const c5=[cNL(1000,1e4),cH(1000,1e4),cM(1000,1e4)], FORM=[`1천 + 1천×1만 = ${big(c5[0])}`,`2×1천 + 1만 = ${big(c5[1])}`,`정렬 ${big(sortC(1000)+sortC(1e4))} + 훑기 ${big(11000)} = ${big(c5[2])}`];
  const MM=[2e4,5e4,1e5,3e5], c6=S=>[cNL(1e5,1e6),cH(1e5,1e6,MM[S.mem]),cM(1e5,1e6)];
  const plan=cNL(10,1e6,1)<cH(10,1e6)?0:1;
  const rows8=k=>1000*1000/k, DK=[1000,100,10,1];
  const cost=mk({id:"join-compare",title:"세 방법 비교하기",sub:"표 크기와 인덱스, 메모리에 따라 승자가 바뀌어요.",legend:"앱이 정한 비용 점수(예시)예요. 실제 제품의 비용과 달라요.",key:"조인 비용 플래너 cardinality 결과 폭발",
    init:()=>({step:0,a:1,b:4,ix:0,g2:-1,so:0,g3:-1,fill:0,g5:-1,mem:3,act:0,d:0}), enter:S=>{ S.g2=S.g3=S.g5=-1; S.fill=0; }, changed:(S,k)=>{ if(k==="ix") S.g2=-1; if(k==="so") S.g3=-1; },
    acts:{fill:S=>{ S.fill=(S.fill+1)%4; if(!S.fill) S.g5=-1; }},
    goals:[["크기와 비용",0],["작은×큰",1],["큰×큰",2],["메모리의 영향",4],["어림이 틀릴 때",5]],
    steps:[
      {n:"크기 바꿈",k:"직접 해보기",h:"표 크기를 바꿔 보세요",
       b:`<p>인덱스가 없을 때예요. 두 표의 크기를 움직여 세 막대를 견줘요. 초록이 가장 싸요.</p>`,
       c:S=>ctl(range("A 표","a",S.a,0,5,1,big(SZ[S.a])+"줄","10","100만")+range("B 표","b",S.b,0,5,1,big(SZ[S.b])+"줄","10","100만"))+`<p>가장 싼 것: <b>${NM[best(c1(S))]}</b> (${big(Math.min(...c1(S)))})</p>`,
       hud:S=>c1(S).map((v,i)=>[NM[i],big(v),i===best(c1(S))?1:0]),
       scene:S=>three(c1(S))},
      {n:"작은×큰",k:"직접 해보기",h:"100줄과 100만 줄을 이어요",
       b:`<p>큰 표에 인덱스가 있고 없고를 바꿔 가며 승자를 맞혀 보세요.</p>`,
       c:S=>{ const w=best(c2(S)); return ctl(picks("큰 표 인덱스","ix",["없음","있음"],S.ix)+GAP+answer(S,"g2",NM,w,S.ix?"100줄만 콕콕 찾아가요.":"큰 표를 한 번만 흘려 보내요.",S.ix?"100번만 찾으면 되는 방법이 있어요.":"큰 표를 몇 번 읽는지 생각해 봐요.")); },
       hud:S=>[["바깥","100줄",0],["안쪽","100만 줄",0],["정답 비용",S.g2===best(c2(S))?big(Math.min(...c2(S))):"?",1]],
       scene:S=>S.g2===best(c2(S))?three(c2(S)):{B:[tile("a",-150,0,"A 100줄","sun",{w:90}),tile("b",120,0,"B 100만 줄","white",{w:180,d:150,h:30}),...(S.ix?[part("drawers","ix",-20,150,{w:90,d:50,h:70,r:3,c:2})]:[])],L:[]}},
      {n:"큰×큰",k:"직접 해보기",h:"100만 줄끼리는 어떨까요?",
       b:`<p>해시표는 메모리에 들어간다고 해요. 두 표가 <b>이미 번호순</b>인지에 따라 답이 달라요.</p>`,
       c:S=>ctl(picks("번호순 인덱스","so",["둘 다 없음","둘 다 있음"],S.so)+GAP+answer(S,"g3",NM,best(c3(S)),S.so?"정렬 없이 두 줄을 한 번씩 훑어요.":"두 표를 한 번씩만 읽으면 돼요.",S.so?"정렬이 필요 없어진 방법이 있어요.":"정렬도, 백만 번 찾기도 부담이에요.")),
       hud:S=>[["두 표","각 100만 줄",0],["정답 비용",S.g3===best(c3(S))?big(Math.min(...c3(S))):"?",1]],
       scene:S=>S.g3===best(c3(S))?three(c3(S)):{B:[0,1].map(i=>part("db","db"+i,(i-.5)*260,0,{w:120,d:120,h:120,icon:S.so?"check":"split"})),L:[]}},
      {n:"표 채우기",k:"직접 해보기",h:"손으로 비용표를 채워요",
       b:`<p>A 1,000줄, B 1만 줄, 인덱스는 없어요. 한 칸씩 채운 뒤 가장 싼 것을 골라요.</p>`,
       c:S=>ctl(act("fill",S.fill===3?"다시 채우기":"한 칸 채우기"))+table(["방법","계산"],NM.map((n,i)=>[n,i<S.fill?FORM[i]:"?"]))+(S.fill===3?answer(S,"g5",NM,best(c5),"해시가 가장 싸요.","표의 숫자를 견줘 봐요."):""),
       hud:S=>[["채운 칸",S.fill+" / 3",1]],
       scene:S=>{ const B=NM.map((n,i)=>part("bar","f"+i,(i-1)*190,0,{w:74,d:66,h:i<S.fill?Math.log10(c5[i])*18:6,m:i<S.fill?(S.g5===best(c5)&&i===best(c5)?"green":"acc"):"steel"})); return {B,L:B.map((b,i)=>above(b,`${NM[i]} ${i<S.fill?big(c5[i]):"?"}`)),V:[[0,0,150]]}; }},
      {n:"메모리",k:"직접 해보기",h:"메모리가 모자라면 느려져요",
       b:`<p>A 10만 줄, B 100만 줄이에요. A가 메모리를 넘으면 해시는 나눠 읽고 써서 약 3배가 돼요.</p>`,
       c:S=>ctl(range("담을 수 있는 A 줄","mem",S.mem,0,3,1,big(MM[S.mem]),"2만","30만"))+`<p>${MM[S.mem]<1e5?`해시가 <b>${big(c6(S)[1])}</b>로 늘었어요. 둘 다 번호순이면 머지(${big(cM(1e5,1e6,1,1))})가 앞서요.`:`다 들어가서 해시는 <b>${big(c6(S)[1])}</b>이에요.`}</p>`,
       r:`PostgreSQL의 work_mem, MySQL의 join_buffer_size 같은 설정이 관련 있어요. 버전마다 달라요.`,
       hud:S=>[["해시 비용",big(c6(S)[1]),1]],
       scene:S=>three(c6(S))},
      {n:"어림 실수",k:"직접 해보기",h:"10줄인 줄 알았는데 아니라면?",
       b:`<p>플래너는 바깥을 <b>10줄</b>로 어림해 인덱스 ${NM[plan]}를 골랐어요. 실제 줄 수를 바꿔 보세요. 안쪽은 100만 줄이에요.</p>`,
       c:S=>{ const n=SZ[S.act], a=cNL(n,1e6,1), h=cH(n,1e6); return ctl(range("실제 바깥 줄","act",S.act,0,5,1,big(n)+"줄","10","100만"))+`<p>${a<=h?"아직은 고른 방법이 괜찮아요.":`해시보다 <b>${(a/h).toFixed(1)}배</b> 비싸요. 어림이 틀려 잘못 골랐어요.`}</p>`; },
       r:`통계를 새로 모으면 어림이 나아질 수 있어요. 4장에서 직접 고쳐 봐요.`,
       hud:S=>[["고른 방법",big(cNL(SZ[S.act],1e6,1)),1],["해시였다면",big(cH(SZ[S.act],1e6)),0]],
       scene:S=>{ const a=cNL(SZ[S.act],1e6,1), h=cH(SZ[S.act],1e6); return logBars([["중첩 루프",a,a<=h?"green":"bad"],["해시",h,a<=h?"steel":"green"]],{sp:220,k:18}); }},
      {n:"결과 폭발",k:"직접 해보기",h:"결과가 크면 다 비싸요",
       b:`<p>두 표 모두 1,000줄이에요. 이어 주는 값의 <b>종류가 적으면</b> 짝이 폭발해요.</p>`,
       c:S=>ctl(picks("값의 종류","d",DK.map(k=>num(k)+"가지"),S.d))+`<p>고르게 퍼졌다면 결과는 <b>${big(rows8(DK[S.d]))}줄</b>. 어떤 방법이든 이 줄을 다 만들어야 해요.</p>`,
       r:`조인 조건을 빠뜨리면 모든 줄이 서로 짝지어져요. 결과 줄 수부터 의심해 보세요.`,
       hud:S=>[["입력","1천 + 1천",0],["결과",big(rows8(DK[S.d]))+"줄",1]],
       scene:S=>{ const n=[1,4,9,16][S.d], c=Math.sqrt(n), B=seq(n,i=>part("pack","p"+i,110+(i%c-(c-1)/2)*56,(Math.floor(i/c)-(c-1)/2)*56,{w:44,d:44,h:30,m:S.d>1?"bad":"sun",delay:i*25})), a=tile("a",-200,-50,"A 1,000줄"), b=tile("b",-200,50,"B 1,000줄"); return {B:[a,b,...B],L:[{id:"rs",x:110,y:-120,z:30,dy:-30,text:`결과 ${big(rows8(DK[S.d]))}줄`,tone:S.d>1?"bad":"sun"}],V:[[220,120,0]]}; }}
    ]});

  /* ───── 5. 조인 순서 ───── */
  // 회원 100, 주문 1,000, 상품 50. 서울 회원과 신상품은 번호가 앞인 것
  const R=rng(17), ORDERS=seq(1000,()=>({m:Math.floor(R()*100),p:Math.floor(R()*50)}));
  const DATA=[{seoul:10,prod:50},{seoul:60,prod:2}];
  const count=memo(v=>{ const {seoul,prod}=DATA[v]; return {mo:ORDERS.filter(o=>o.m<seoul).length,op:ORDERS.filter(o=>o.p<prod).length,mp:seoul*prod,end:ORDERS.filter(o=>o.m<seoul&&o.p<prod).length}; });
  const T=["회원","주문","상품"], PERM=[[0,1,2],[1,0,2],[1,2,0],[2,1,0],[0,2,1],[2,0,1]];
  const mid=(p,v=0)=>{ const c=count(v), k=[p[0],p[1]].sort().join(""); return k==="01"?c.mo:k==="12"?c.op:c.mp; };
  const inSize=(t,v=0)=>[DATA[v].seoul,1000,DATA[v].prod][t];
  const NAMES=(v=0)=>[`서울 회원 ${DATA[v].seoul}`,"주문 1,000",`상품 ${DATA[v].prod}`];
  const flowScene=(p,v=0,o={})=>{ const n=mid(p,v), a=tile("t"+p[0],-260,-80,NAMES(v)[p[0]],"white",{w:130}), b=tile("t"+p[1],-260,80,NAMES(v)[p[1]],"white",{w:130}), c=tile("t"+p[2],40,130,NAMES(v)[p[2]],"white",{w:130}), j=part("hub","j1",-60,0,{m:"acc"}), j2=part("hub","j2",180,0,{m:"violet"}), k=Math.max(24,Math.min(150,n/6)), m=part("bar","mid",60,-90,{w:60,d:60,h:k,m:n>200?"bad":"sun"}); return {B:[a,b,j,c,j2,m],L:[above(m,`중간 ${num(n)}줄`,{tone:n>200?"bad":"sun"}),above(j2,`결과 ${num(count(v).end)}줄`,{tone:"ok"})],W:[{...link(a,j,{at:-150}),flow:go2(2)},{...link(b,j,{at:-150}),flow:go2(2)},{...link(j,j2),flow:go2(n>200?.8:2,n>200?"bad":"sun",n>200?5:2)},{...link(c,j2,{turn:"x"}),flow:go2(2)}],V:[[0,-90,165]]}; };
  const fact=n=>n<2?1:n*fact(n-1);
  const RECAP=[["바깥 10줄, 안쪽 큰 표에 인덱스",0,"몇 번만 콕 찾아가요."],["큰 표 둘, 인덱스 없음, = 조건",1,"한 번씩 읽고 끝나요."],["큰 표 둘이 이미 조인 열 순서",2,"정렬이 공짜예요."]];
  const order=mk({id:"join-order",title:"조인 순서",sub:"결과는 같아도 중간 결과의 크기가 달라져요.",legend:"작은 표를 만들어 실제로 센 값이에요.",key:"join order 중간 결과 힌트 STRAIGHT_JOIN",
    init:()=>({step:0,first:0,second:1,early:1,pair:1,ord:2,n:3,n2:5,day:0,force:1,q:0,ans:-1}), enter:S=>{ S.ans=-1; S.ord=2; }, changed:(S,k)=>{ if(k==="q") S.ans=-1; },
    goals:[["순서의 가짓수",0],["먼저 줄이기",1],["중간 결과 비교",3],["경우의 수 폭발",4],["힌트의 위험",6]],
    steps:[
      {n:"여섯 가지",k:"직접 해보기",h:"표 셋의 순서는 여섯 가지",
       b:`<p>조인은 두 표씩 해요. 회원·주문·상품을 어떤 차례로 이을지 골라 보세요.</p>`,
       c:S=>{ const a=S.first, rest=[0,1,2].filter(t=>t!==a), b=rest[S.second%2]; return ctl(picks("첫 번째","first",T,a)+GAP+picks("두 번째","second",rest.map(t=>T[t]),S.second%2))+`<p><b>${T[a]} → ${T[b]} → ${T[3-a-b]}</b>. 3 × 2 × 1 = 6가지예요.</p>`; },
       hud:()=>[["가능한 순서",fact(3)+"가지",1]],
       scene:S=>{ const a=S.first, b=[0,1,2].filter(t=>t!==a)[S.second%2], o=[a,b,3-a-b], B=o.map((t,i)=>part("db","t"+t,(i-1)*210,0,{text:T[t],m:["sun","acc","violet"][i]})); return {B,L:B.map((x,i)=>under(x,`${i+1}번째`)),W:[{...link(B[0],B[1]),flow:go2(2)},{...link(B[1],B[2]),flow:go2(2)}]}; }},
      {n:"먼저 줄이기",k:"직접 해보기",h:"거를 수 있으면 먼저 걸러요",
       b:`<p>회원 100명 중 서울은 10명, 주문은 1,000건이에요. 서울 조건을 언제 쓸까요?</p>`,
       c:S=>ctl(picks("서울 조건","early",["조인한 뒤","조인 전에"],S.early))+`<p>${S.early?`10명만 이어서 <b>${count(0).mo}줄</b>이 나와요.`:`1,000줄을 만든 뒤 대부분 버려 ${count(0).mo}줄이 남아요.`} 결과는 같아요.</p>`,
       r:`플래너는 보통 조건을 알아서 앞당겨요. 앞당길 수 없는 모양의 문장도 있어요.`,
       hud:S=>[["중간 결과",num(S.early?count(0).mo:1000)+"줄",1],["최종",count(0).mo+"줄",0]],
       scene:S=>{ const n=S.early?count(0).mo:1000, a=tile("m",-240,0,S.early?"서울 10명":"회원 100명",S.early?"sun":"white",{w:130}), j=part("hub","j",-60,0), m=part("bar","mid",100,0,{w:70,d:70,h:S.early?26:170,m:S.early?"sun":"bad",grow:1}), r=tile("r",270,0,`결과 ${count(0).mo}줄`,"green",{w:120}); return {B:[a,j,m,r],L:[above(m,`중간 ${num(n)}줄`,{tone:S.early?"sun":"bad"}),under(j,"주문과 조인")],W:[{...link(a,j),flow:go2(2)},{...link(j,m),flow:go2(S.early?2:.8)},{...link(m,r),flow:go2(2)}],V:[[100,0,200]]}; }},
      {n:"첫 짝",k:"직접 해보기",h:"어느 둘을 먼저 이을까요?",
       b:`<p>서울 회원 10, 주문 1,000, 상품 50이에요. 먼저 이을 짝을 골라 <b>중간 줄 수</b>를 봐요.</p>`,
       c:S=>{ const p=PERM[[0,2,4][S.pair]]; return ctl(picks("먼저 잇는 짝","pair",["회원+주문","주문+상품","회원+상품"],S.pair))+`<p>중간 결과 <b>${num(mid(p))}줄</b>. ${S.pair===2?"이어 줄 조건이 없어 모든 조합이 돼요(10 × 50).":S.pair?"주문 1,000줄이 그대로 남아요.":"서울 회원의 주문만 남아요."}</p>`; },
       hud:S=>[["중간",num(mid(PERM[[0,2,4][S.pair]]))+"줄",1],["최종",count(0).end+"줄",0]],
       scene:S=>flowScene(PERM[[0,2,4][S.pair]])},
      {n:"총 비용",k:"직접 해보기",h:"여섯 순서를 모두 견줘요",
       b:`<p>비용을 <b>읽은 줄 + 중간 줄</b>로 쳐요. 순서를 눌러 가장 적은 것을 찾아보세요.</p>`,
       c:S=>{ const sum=p=>p.reduce((a,t)=>a+inSize(t),0)+mid(p), min=Math.min(...PERM.map(sum)), p=PERM[S.ord]; return ctl(picks("순서","ord",PERM.map(q=>q.map(t=>T[t][0]).join("→")),S.ord))+`<p>${p.map(t=>T[t]).join(" → ")}: <b>${num(sum(p))}</b>. ${sum(p)===min?"가장 적어요!":"더 적은 순서가 있어요."} 회·주·상은 표 첫 글자예요.</p>`; },
       r:`실제 비용에는 조인 방법과 인덱스도 함께 들어가요.`,
       hud:S=>{ const p=PERM[S.ord]; return [["읽은 줄",num(p.reduce((a,t)=>a+inSize(t),0)),0],["중간 줄",num(mid(p)),1]]; },
       scene:S=>flowScene(PERM[S.ord])},
      {n:"폭발",k:"직접 해보기",h:"표가 늘면 순서가 폭발해요",
       b:`<p>한 줄로 잇는 순서만 세어도 표 수의 <b>계승</b>(n × … × 1)이에요.</p>`,
       c:S=>{ const n=S.n; return ctl(range("표 개수","n",n,2,12,1,n+"개","2","12"))+`<p>${n}! = <b>${num(fact(n))}가지</b>. ${n<5?"다 따져 볼 만해요.":n<8?"벌써 꽤 많아요.":"하나하나 따지기 벅차요."}</p>`; },
       r:`가지를 치는 모양(덤불형 트리)까지 세면 더 많아요.`,
       legend:LOG,hud:S=>[["순서",big(fact(S.n))+"가지",1]],
       scene:S=>{ const k=Math.min(8,Math.floor(Math.log10(fact(S.n)))+1); return {B:[...seq(S.n,i=>tile("t"+i,-150,(i-(S.n-1)/2)*34,"표 "+(i+1),"white",{w:80,d:28,h:10,fs:14})),part("bar","f",140,0,{w:90,d:90,h:Math.log10(fact(S.n)+1)*22,m:k>5?"bad":k>2?"sun":"green"})],L:[{id:"fl",x:140,y:0,z:Math.log10(fact(S.n)+1)*22,dy:-30,text:`${big(fact(S.n))}가지`,tone:"sun"}],V:[[140,0,230],[-150,-210,0],[-150,210,0]]}; }},
      {n:"다 못 따져",k:"직접 해보기",h:"플래너는 똑똑하게 줄여요",
       b:`<p>플래너는 작은 묶음의 가장 좋은 답을 적어 두고 <b>다시 써요</b>. 그래도 표가 많으면 일부만 살펴봐요.</p>`,
       c:S=>{ const n=S.n2+4; return ctl(range("표 개수","n2",S.n2,0,11,1,n+"개","4","15"))+`<p>모든 순서 ${big(fact(n))} 대, 묶음 ${big(2**n-1)}개. ${n<12?"묶음은 아직 감당할 만해요.":"이쯤부터는 어림 탐색도 써요."}</p>`; },
       r:`PostgreSQL은 표가 많으면 유전자 방식 탐색(GEQO)으로 바꿔요. 기준은 설정에 따라 달라요.`,
       legend:LOG,hud:S=>[["모든 순서",big(fact(S.n2+4)),0],["묶음 수",big(2**(S.n2+4)-1),1]],
       scene:S=>logBars([["모든 순서",fact(S.n2+4),"bad"],["묶음",2**(S.n2+4)-1,"green"]],{sp:220,k:14})},
      {n:"힌트",k:"직접 해보기",h:"순서를 못 박으면 조심해요",
       b:`<p>순서를 직접 정하는 것을 <b>힌트</b>라고 해요. ‘회원+주문 먼저’로 못 박고 데이터를 바꿔 보세요.</p>`,
       c:S=>{ const best1=Math.min(count(S.day).mo,count(S.day).op,count(S.day).mp), got=S.force?count(S.day).mo:best1; return ctl(picks("데이터","day",["평소","행사 날"],S.day)+GAP+picks("순서","force",["플래너에게","회원+주문 고정"],S.force))+`<p>${S.day?"서울 회원 60명, 상품 2개예요.":"서울 회원 10명, 상품 50개예요."} 중간 <b>${num(got)}줄</b>. ${got>best1?"고정한 순서가 이제는 손해예요.":"지금은 가장 적어요."}</p>`; },
       r:`MySQL은 STRAIGHT_JOIN, PostgreSQL은 join_collapse_limit로 순서를 묶을 수 있어요.`,
       hud:S=>{ const c=count(S.day); return [["중간 줄",num(S.force?c.mo:Math.min(c.mo,c.op,c.mp)),1],["최종",c.end+"줄",0]]; },
       scene:S=>{ const c=count(S.day), min=Math.min(c.mo,c.op,c.mp); return flowScene(S.force||c.mo===min?PERM[0]:c.op===min?PERM[2]:PERM[4],S.day); }},
      {n:"되짚기",k:"직접 해보기",h:"2장 마무리: 골라 보세요",
       b:`<p>상황을 고르고, 먼저 떠올릴 조인 방법을 맞혀 보세요.</p>`,
       c:S=>{ const r=RECAP[S.q]; return ctl(picks("상황","q",["1","2","3"],S.q)+`<p><b>${r[0]}</b></p>`+picks("어떤 조인?","ans",NM,S.ans))+`<p>${S.ans<0?"골라 보세요.":S.ans===r[1]?`<b>맞아요.</b> ${r[2]}`:"다른 방법이 더 잘 맞아요."}</p>`; },
       hud:S=>[["상황",S.q+1+" / 3",0],["판정",S.ans<0?"?":S.ans===RECAP[S.q][1]?"맞아요":"다시",1]],
       scene:S=>{ const ok=S.ans===RECAP[S.q][1], B=[part("drawers","k0",-200,0,{w:110,d:56,h:90,r:3,c:3}),part("chip","k1",0,0,{m:"sun",icon:"hash"}),part("hub","k2",200,0,{m:"violet",icon:"loop"})]; return {B,L:B.map((b,i)=>above(b,NM[i],{tone:S.ans===i?(ok?"ok":"bad"):"mute"})),V:[[0,0,150]]}; }}
    ]});

  return [nested,hashL,merge,cost,order];
})();
