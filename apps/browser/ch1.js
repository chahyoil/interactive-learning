"use strict";
/* ═════════ 1장 전용 부품 (최대 3개, browser1로 시작) ═════════ */
ART.browser1Code=function(w,d,h,o){
  const kind=o.kind||"html", dm=kind==="css"?"acc":kind==="js"?"sun":"navy";
  const m=mat(o,dm), Y=d, X=w*.06, W=w*.88, Z=h*.07, H=h*.72, topZ=Z+H, topH=h*.16;
  let s=cube(0,0,0,w,d,h,m);
  s+=onF(X,Z,W,H,Y,o.st==="off"?"#6a7382":"#182238",'class="k"');
  s+=onF(X,topZ,W,topH,Y,o.st==="off"?"#9aa3b0":"#cfd9e6",'class="k"');
  for(let i=0;i<3;i++) s+=onF(X+W*(.05+i*.08),topZ+topH*.3,W*.05,topH*.4,Y,["#ef7a68","#f2bd55","#6cc287"][i]);
  const cols=kind==="css"?["#cbb9ee","#7cc4ff","#f8d493","#a8dcb6","#7cc4ff"]:kind==="js"?["#f8d493","#ff9c8a","#7cc4ff","#a8dcb6","#f8d493"]:["#7cc4ff","#a8dcb6","#f8d493","#7cc4ff","#cbb9ee"];
  const lens=[.72,.84,.58,.78,.5], inds=[.06,.14,.14,.14,.06], cut=o.cut??5;
  for(let i=0;i<5;i++){
    const lz=Z+H*(.81-i*.18), lh=H*.1;
    if(o.hi===i) s+=onF(X+W*.03,lz-H*.03,W*.94,lh+H*.06,Y,"rgba(248,212,147,.26)");
    const col=i>=cut?"rgba(255,255,255,.16)":cols[i];
    s+=onF(X+W*inds[i],lz,W*(lens[i]-inds[i]),lh,Y,col);
  }
  const head=o.text||(kind==="css"?"CSS":kind==="js"?"JS":"HTML");
  s+=word(head,"F",X+W*.64,Y,topZ+topH*.5,11,"#24304a",1);
  if(o.badge) s+=onF(X+W*.08,Z+H*.3,W*.84,H*.38,Y,"rgba(15,23,42,.88)",'class="k"')+word(o.badge,"F",w/2,Y,Z+H*.49,o.fs||14,"#fff",1);
  if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.52,38,"#ff6b57",4);
  return s;
};
SIZE.browser1Code=[104,24,114];

ART.browser1Node=function(w,d,h,o){
  const Y=d;
  if(o.ghost){
    let s=onT(2,2,w-4,d-4,2,"rgba(180,190,205,.16)",'class="dash"');
    s+=onT(2,2,w-4,d-4,h,"none",'class="dash"')+onF(2,2,w-4,h-2,Y,"none",'class="dash"');
    if(o.text) s+=word(o.text,"F",w/2,Y,h*.48,o.fs||14,"#7a7366",1);
    return s;
  }
  const m=mat(o,"white"), cap=MAT[o.cap||o.m||"acc"]||MAT.acc, bh=h*.74, ch=h-bh;
  let s=cube(0,0,0,w,d,bh,m)+cube(2,2,bh,w-4,d-4,ch,cap);
  const dark=o.m==="navy"||o.m==="acc"||o.m==="bad"||o.m==="violet"||o.m==="green"||o.m==="teal";
  if(o.text) s+=word(o.text,"F",o.swatch?w*.42:w/2,Y,bh*.5,o.fs||14,dark?"#fff":"#1c2940",1);
  if(o.sub) s+=word(o.sub,"T",w/2,d/2,h,11,cap===MAT.sun||cap===MAT.white||cap===MAT.off?"#1c2940":"#fff",1);
  if(o.swatch) s+=onF(w*.76,bh*.24,w*.16,bh*.52,Y,o.swatch,'class="k"');
  if(o.dot){ const [a,b]=P(w*.16,d*.22,h); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.2" style="fill:${LED.ok}"/>`; }
  if(o.st==="bad") s+=ico("x","S",w/2,d/2,h*.55,32,"#ff6b57",3.6);
  return s;
};
SIZE.browser1Node=[86,58,44];

ART.browser1Page=function(w,d,h,o){
  const Y=d, X=w*.06, W=w*.88, Z=h*.07, H=h*.86, barH=H*.13, bodyH=H-barH;
  let s=cube(w*.22,-3,0,w*.56,d+6,5,MAT.steel)+cube(0,0,4,w,d,h-4,MAT.navy);
  s+=onF(X,Z,W,bodyH,Y,o.bg||"#fbfdff",'class="k"')+onF(X,Z+bodyH,W,barH,Y,"#cfd9e6",'class="k"');
  for(let i=0;i<3;i++) s+=onF(X+W*(.04+i*.065),Z+bodyH+barH*.3,W*.04,barH*.4,Y,["#ef7a68","#f2bd55","#6cc287"][i]);
  s+=onF(X+W*.26,Z+bodyH+barH*.22,W*.66,barH*.56,Y,"#fff");
  if(o.wait){ s+=ico("clock","F",w/2,Y,Z+bodyH*.5,bodyH*.42,"#8a99ad",2.4); return s; }
  const shown=o.shown??5, hm=o.hideMode||0, sh=hm===1?bodyH*.13:0;
  // 1. h1 제목
  if(shown>=1){
    const tc=o.titleCol||"#2867b8", tw=o.beforeOn?W*.58:W*.66, tx=o.beforeOn?X+W*.17:X+W*.08;
    if(o.beforeOn) s+=onF(X+W*.07,Z+bodyH*.82,W*.08,bodyH*.1,Y,"#eeb04a");
    s+=onF(tx,Z+bodyH*.82,tw,bodyH*.11,Y,tc);
  }
  // 2. p.lead 첫째 문단
  if(shown>=2){
    if(hm===0) s+=onF(X+W*.08,Z+bodyH*.67,W*.78,bodyH*.075,Y,o.leadCol||"#b4412f");
    else if(hm===2) s+=onF(X+W*.08,Z+bodyH*.67,W*.78,bodyH*.075,Y,"rgba(180,65,47,.12)",'class="dash"');
  }
  // 3. p 둘째 문단
  if(shown>=3&&!o.rmP) s+=onF(X+W*.08,Z+bodyH*.54+sh,W*.68,bodyH*.065,Y,o.pCol||"#524d44");
  // 4. ul > li 목록
  if(shown>=4&&!o.hideUl){
    const nLi=o.addLi?3:2;
    for(let i=0;i<nLi;i++){
      const lz=Z+bodyH*(.42-i*.095)+sh;
      s+=onF(X+W*.1,lz+bodyH*.01,W*.045,bodyH*.045,Y,o.ulCol||"#6b7280");
      s+=onF(X+W*.18,lz,W*(.42+i*.08),bodyH*.055,Y,o.pCol||"#6b7280");
    }
  }
  // 5. button#ok 버튼
  if(shown>=5){
    const bz=Z+bodyH*.08+sh+(o.hideUl?bodyH*.2:0), bw=o.afterOn?W*.54:W*.44;
    if(o.hover) s+=onF(X+W*.06,bz-bodyH*.02,bw+W*.04,bodyH*.17,Y,"#eeb04a");
    s+=onF(X+W*.08,bz,bw,bodyH*.13,Y,o.btnBg||"#4f56c9");
    if(o.afterOn) s+=onF(X+W*.53,bz+bodyH*.03,W*.07,bodyH*.07,Y,"#f8d493");
  }
  if(o.borderOn) s+=onF(X+W*.04,Z+bodyH*.04,W*.92,bodyH*.92,Y,"none",'class="dash"');
  if(o.text) s+=word(o.text,"F",w/2,Y,Z+bodyH*.15,12,"#fff",1);
  return s;
};
SIZE.browser1Page=[126,30,134];

/* ═════════ 1장 HTML과 CSS 읽기 ═════════ */
const PARSEHTML=(()=>{
  const TOKS=[
    {t:"<h1>",k:"시작 태그",desc:"여는 꺾쇠 &lt; 를 만나면 태그를 열어요."},
    {t:'class="title"',k:"속성",desc:"태그 안의 이름과 값을 속성으로 읽어요."},
    {t:"오늘의 알림",k:"글자",desc:"태그 사이의 글자를 글자 토큰으로 잘라요."},
    {t:"</h1>",k:"끝 태그",desc:"&lt;/ 로 시작하면 열려 있던 태그를 닫아요."}
  ];
  const STK=[
    {tag:"시작 전",st:[],note:"아직 열린 태그가 없어요."},
    {tag:"<body>",st:["body"],note:"body를 열고 스택에 쌓았어요."},
    {tag:"<ul>",st:["body","ul"],note:"body 안에 ul을 쌓았어요."},
    {tag:"<li>",st:["body","ul","li"],note:"ul 안에 li를 쌓았어요."},
    {tag:"</li>",st:["body","ul"],note:"맨 위 li와 짝이 맞아 꺼냈어요."},
    {tag:"</ul>",st:["body"],note:"맨 위 ul도 짝을 맞춰 닫았어요."},
    {tag:"</body>",st:[],note:"body까지 닫혀 스택이 비었어요."}
  ];
  const FIX=[
    {name:"닫지 않은 <p>",raw:"<p>비 소식<p>우산",out:["<p>비 소식</p>","<p>우산</p>"],why:"새 <p>를 만나면 앞의 <p>를 먼저 닫아 줘요."},
    {name:"닫지 않은 <li>",raw:"<li>우산<li>장화",out:["<li>우산</li>","<li>장화</li>"],why:"목록 항목 <li>도 다음 <li> 앞에서 저절로 닫혀요."},
    {name:"엇갈린 <b><i>",raw:"<b><i>알림</b></i>",out:["<b><i>알림</i></b>","(안쪽 먼저 닫음)"],why:"안쪽 <i>를 먼저 닫아 겹치지 않게 고쳐요."}
  ];
  const SCS=[
    {name:"기본 <script>",dom:300,stop:180,note:"스크립트를 받고 실행할 때까지 HTML 읽기가 멈춰요."},
    {name:"<script defer>",dom:120,stop:0,note:"뒤에서 미리 받고, HTML을 다 읽은 뒤 실행해요."},
    {name:"</body> 바로 앞",dom:120,stop:0,note:"본문 요소를 모두 만든 뒤에 스크립트를 만나요."}
  ];
  const PROG=["<h1> 오늘의 알림","<p> 비 소식이 있어요.","<p> 우산을 챙기세요.","<ul> 우산 · 장화","<button> 확인"];
  return {id:"parse-html",title:"글자에서 요소로",sub:"서버에서 받은 HTML 글자를 하나씩 읽어 요소로 바꾸는 과정을 따라가요.",legend:EX,key:"HTML 파싱 토큰화 UTF-8 태그 스택 자동 복구 공백 script defer 스트리밍",
    init:()=>({step:0,ti:0,si:0,fx:0,sp:4,pre:0,sc:0,pg:1}),
    enter:S=>{ S.ti=0; S.si=0; },
    acts:{
      tok:S=>{ S.ti=S.ti>=4?0:S.ti+1; }, tok0:S=>{ S.ti=0; },
      stk:S=>{ S.si=S.si>=6?0:S.si+1; }, stk0:S=>{ S.si=0; }
    },
    goals:[["바이트를 글자로 바꾸기",0],["태그를 토큰으로 자르기",1],["짝 맞추고 실수 고치기",3],["스크립트가 읽기를 멈추는 때",5],["읽으면서 먼저 그리기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["받은 자료","바이트 줄",0],["해석 방식","UTF-8",1]];
      if(s===1) return [["자른 토큰",`${S.ti} / 4개`,1],["지금 조각",S.ti?TOKS[S.ti-1].k:"대기",0]];
      if(s===2) return [["열린 태그",STK[S.si].st.length+"겹",1],["가장 안쪽",STK[S.si].st.at(-1)||"없음",0]];
      if(s===3) return [["입력 상태","짝이 안 맞음",0],["파서 처리","규칙대로 복구",1]];
      if(s===4){ const raw=8+S.sp, vis=S.pre?raw:9; return [["원본 글자",raw+"자",0],["화면 글자",vis+"자",1]]; }
      if(s===5){ const a=SCS[S.sc]; return [["HTML 완료",a.dom+"ms",1],["파서 멈춤",a.stop+"ms",a.stop?1:0]]; }
      return [["받은 HTML",S.pg*20+"%",0],["나온 요소",`${S.pg} / 5개`,1]];
    },
    steps:[
      {n:"바이트→글자",k:"개념",h:"받은 0과 1을 글자로 바꿔요",
       b:`<p>주소 찾기와 HTTP 응답은 인터넷 앱에서 다뤄요. 브라우저는 서버에서 받은 <b>바이트 줄</b>을 UTF-8 표로 글자로 바꾸며 읽기 시작해요.</p><p>이제부터 작은 알림 페이지 HTML 한 장으로 1장 끝까지 따라가요.</p>`,
       r:`HTML 맨 위 &lt;meta charset="utf-8"&gt;이 글자 표를 알려 줘요. 표가 어긋나면 한글이 깨져 보여요.`,
       scene:()=>{ const sv=part("server","sv",-250,0,{m:"acc"}), ch=part("chip","dec",-10,0,{m:"sun",text:"UTF-8",fs:16}), cd=part("browser1Code","cd",230,0,{kind:"html",text:"HTML"}); return {B:[sv,ch,cd],L:[under(sv,"웹 서버"),above(ch,"바이트 → 글자",{tone:"sun"}),under(cd,"<h1>오늘의 알림</h1>")],W:[{...link(sv,ch),flow:go2(1.4,"sun",2)},{...link(ch,cd),flow:go2(1.4,"acc",2)}]}; }},
      {n:"토큰 자르기",k:"직접 해보기",h:"글자 줄을 토큰으로 잘라요",
       b:`<p>글자 하나씩 읽으며 <b>토큰</b>이라는 의미 조각으로 잘라요. 꺾쇠 <b>&lt;</b>를 만나면 태그가 시작돼요.</p>`,
       c:S=>ctl(act("tok",S.ti<4?"다음 토큰 자르기":"처음부터 다시")+act("tok0","비우기",1))+`<p>${!S.ti?"단추를 눌러 <code>&lt;h1 class=\"title\"&gt;오늘의 알림&lt;/h1&gt;</code>을 잘라 보세요.":`<b>${TOKS[S.ti-1].k}</b>: ${TOKS[S.ti-1].desc}`}</p>`,
       r:`이 단계를 토큰화(tokenization)라고 해요. 파서가 문맥을 이해할 수 있게 재료를 손질하는 과정이에요.`,
       scene:S=>{ const cd=part("browser1Code","cd",-250,0,{kind:"html",hi:0}), bl=part("belt","bl",80,25,{w:270,d:54,h:30}), ks=seq(S.ti,i=>part("pack","tk"+i,-25+i*76,25,{z:30,w:66,d:36,h:28,m:i===S.ti-1?"sun":"acc",text:["<h1>","class","알림","</h1>"][i],fs:12})); return {B:[cd,bl,...ks],L:[under(cd,"HTML 줄"),above(bl,S.ti?`토큰 ${S.ti}개 분리`:"아직 안 자름",{tone:S.ti?"sun":"mute",dy:-44})],W:[{...link(cd,bl),flow:S.ti?go2(1.3,"sun",2):null}],V:[[220,25,65]]}; }},
      {n:"열고 닫는 짝",k:"직접 해보기",h:"열린 태그를 쌓아 뒀다 닫아요",
       b:`<p>태그 안에 태그가 들어가요. 파서는 열린 태그를 <b>스택</b>에 차곡차곡 쌓고, 닫는 태그를 만나면 맨 위부터 꺼내요.</p>`,
       c:S=>ctl(act("stk",S.si<6?"다음 태그 읽기":"처음부터")+act("stk0","비우기",1))+`<p>지금 읽은 토큰: <b>${esc(STK[S.si].tag)}</b>. ${STK[S.si].note}</p>`,
       r:`가장 나중에 연 태그를 가장 먼저 닫아요. 괄호 짝을 맞추는 규칙과 같아요.`,
       scene:S=>{ const st=STK[S.si].st, cd=part("browser1Code","cd",-230,0,{kind:"html",hi:Math.min(4,Math.floor(S.si/1.5))}), pd=part("pad","pd",90,0,{w:150,d:120,h:10}), ns=st.map((t,i)=>part("browser1Node","st"+i,90,0,{z:10+i*48,m:i===st.length-1?"sun":"acc",text:"<"+t+">"})); return {B:[cd,pd,...ns],L:[under(cd,"읽는 중"),under(pd,"열린 요소 스택"),...(ns.length?[above(ns.at(-1),"맨 위: <"+st.at(-1)+">",{tone:"sun"})]:[{id:"emp",x:90,y:0,z:18,dy:-28,text:"비어 있음",tone:"mute"}])],W:[{...link(cd,pd),flow:S.si&&S.si<6?go2(1.2):null}],V:[[90,0,165]]}; }},
      {n:"자동 복구",k:"직접 해보기",h:"닫지 않은 태그를 알아서 고쳐요",
       b:`<p>HTML에 닫는 태그를 빼먹어도 브라우저는 멈추지 않아요. 정해진 규칙대로 <b>빈 짝을 채워</b> 나무를 만들어요.</p>`,
       c:S=>ctl(picks("실수 고르기","fx",FIX.map(f=>esc(f.name)),S.fx))+`<p>입력: <code>${esc(FIX[S.fx].raw)}</code><br>${esc(FIX[S.fx].why)}</p>`,
       r:`HTML5 규격에는 잘못된 태그를 고치는 절차까지 자세히 적혀 있어요. 그래서 브라우저마다 같은 결과가 나와요.`,
       scene:S=>{ const f=FIX[S.fx], cd=part("browser1Code","cd",-240,0,{kind:"html",st:"bad",badge:f.name.slice(0,6)}), ch=part("chip","fx",-20,0,{m:"sun",icon:"gear"}), n1=part("browser1Node","n1",210,-70,{m:"green",text:f.out[0].slice(0,9),fs:12}), n2=part("browser1Node","n2",210,75,{m:"acc",text:f.out[1].slice(0,9),fs:12}); return {B:[cd,ch,n1,n2],L:[under(cd,"실수 있는 HTML"),above(ch,"자동 복구",{tone:"sun"}),above(n1,"고친 조각 1",{tone:"ok"}),under(n2,"고친 조각 2")],W:[{...link(cd,ch),flow:go2(1.3,"bad",2)},link(ch,n1,{at:95,flow:go2(1.4,"green",1)}),link(ch,n2,{at:95,flow:go2(1.4,"green",1)})]}; }},
      {n:"공백과 줄바꿈",k:"직접 해보기",h:"여러 칸 띄워도 한 칸으로 합쳐요",
       b:`<p>코드를 보기 좋게 띄어 쓰거나 줄을 바꿔도, 일반 HTML 문단에서는 <b>연속된 공백을 한 칸</b>으로 줄여요.</p>`,
       c:S=>{ const raw=8+S.sp, vis=S.pre?raw:9; return ctl(range("중간 공백·줄바꿈 수","sp",S.sp,1,8,1,S.sp+"칸","1칸","8칸")+picks("태그 종류","pre",["보통 &lt;p&gt;","그대로 &lt;pre&gt;"],S.pre))+`<p>원래 ${raw}글자지만 화면에는 <b>${vis}글자</b>로 보여요. ${S.pre?"&lt;pre&gt; 태그는 공백과 줄바꿈을 그대로 지켜요.":"아무리 띄워도 한 칸만 남아요."}</p>`; },
       r:`CSS의 white-space 속성으로도 공백을 살릴지 합칠지 바꿀 수 있어요.`,
       scene:S=>{ const shown=S.pre?S.sp:1, raw=seq(S.sp,i=>part("pack","rw"+i,-190+i*44,-85,{w:36,d:32,h:24,m:"card",text:"␣",fs:14})), out=seq(shown,i=>part("pack","ot"+i,-190+i*44,85,{w:36,d:32,h:24,m:S.pre?"sun":"green",text:"␣",fs:14})), a=part("browser1Node","wd1",-270,-85,{w:68,d:46,h:34,m:"navy",text:"비"}), b=part("browser1Node","wd2",-270,85,{w:68,d:46,h:34,m:"acc",text:"비"}); return {B:[a,...raw,b,...out],L:[above(a,"원본 공백 "+S.sp+"칸",{tone:"mute"}),under(b,S.pre?"그대로 "+shown+"칸":"합쳐서 1칸",{tone:S.pre?"sun":"ok"})],V:[[160,-85,40],[160,85,40]]}; }},
      {n:"스크립트 멈춤",k:"직접 해보기",h:"스크립트를 만나면 읽기를 멈춰요",
       b:`<p>HTML을 읽다 기본 <b>&lt;script&gt;</b>를 만나면 파서가 멈춰요. 스크립트가 문서를 바꿀 수 있어서 끝날 때까지 기다려요.</p>`,
       c:S=>ctl(picks("스크립트 넣는 법","sc",SCS.map(x=>esc(x.name)),S.sc))+`<p>HTML 읽기 완료까지 <b>${SCS[S.sc].dom}ms</b>. ${SCS[S.sc].note}</p>`,
       r:`그래서 &lt;script defer&gt;를 쓰거나 &lt;/body&gt; 바로 앞에 두는 일이 많아요. 로딩 순서는 4장에서 자세히 다뤄요.`,
       scene:S=>{ const blk=S.sc===0, cd=part("browser1Code","cd",-240,0,{kind:"html"}), br=part("breaker","br",-30,0,{open:blk?1:0}), js=part("browser1Code","js",190,-95,{kind:"js",text:"JS",w:88,h:90}), pg=part("browser1Page","pg",190,85,{shown:blk?2:5}); return {B:[cd,br,js,pg],L:[under(cd,"HTML 파서"),above(br,blk?"읽기 멈춤!":"멈추지 않음",{tone:blk?"bad":"ok"}),above(js,"스크립트",{tone:"sun"}),under(pg,blk?"중간에 대기":"끝까지 읽음")],W:[{...link(cd,br),flow:go2(1.4)},{...link(br,js,{at:75}),flow:go2(1.4,"sun",1)},{...link(br,pg,{at:75}),tone:blk?"cut":"road",flow:blk?null:go2(1.4,"green",2)}]}; }},
      {n:"점점 나타남",k:"직접 해보기",h:"다 받기 전에도 먼저 그려요",
       b:`<p>브라우저는 HTML 파일이 끝까지 올 때까지 기다리지 않아요. <b>받은 조각부터</b> 요소로 만들어 화면에 점점 그려요.</p>`,
       c:S=>ctl(range("HTML 도착 진행","pg",S.pg,1,5,1,S.pg*20+"%","20%","100%"))+`<p>방금 읽은 조각: <b>${esc(PROG[S.pg-1])}</b>. ${S.pg<5?"나머지를 받는 동안 먼저 온 부분부터 보여 줘요.":"페이지 전체 5개 구역이 모두 나타났어요."}</p>`,
       r:`큰 페이지도 제목부터 빨리 뜨는 까닭이 바로 이 스트리밍 파싱 덕분이에요.`,
       scene:S=>{ const sv=part("server","sv",-250,0,{m:"acc"}), bl=part("belt","bl",-20,10,{w:190,d:50,h:28}), pg=part("browser1Page","pg",220,0,{shown:S.pg}); return {B:[sv,bl,pg],L:[under(sv,"HTML 조각 전송"),above(bl,S.pg*20+"% 도착",{tone:"sun",dy:-34}),under(pg,`${S.pg} / 5개 표시`)],W:[{...link(sv,bl),flow:go2(1.2,"sun",2)},{...link(bl,pg),flow:go2(1.2,"green",2)}]}; }}
    ]};
})();

const DOMTREE=(()=>{
  // 작은 알림 페이지 DOM 구조 (인덱스 0..7)
  const N=[
    {t:"body",p:-1,ch:[1,2,3,4,7],s:-140,d:0,sub:"뿌리"},
    {t:"h1",p:0,ch:[],s:10,d:-185,sub:".title"},
    {t:"p",p:0,ch:[],s:10,d:-92,sub:".lead"},
    {t:"p",p:0,ch:[],s:10,d:0,sub:"문단 2"},
    {t:"ul",p:0,ch:[5,6],s:10,d:92,sub:".list"},
    {t:"li",p:4,ch:[],s:140,d:45,sub:"우산"},
    {t:"li",p:4,ch:[],s:140,d:145,sub:"장화"},
    {t:"button",p:0,ch:[],s:10,d:185,sub:"#ok"}
  ];
  const xy=(s,d)=>[s+d,s-d];
  const LINE=[
    "<body> 열기",
    '<h1 class="title">오늘의 알림</h1>',
    '<p class="lead">비 소식이 있어요.</p>',
    "<p>우산을 챙기세요.</p>",
    '<ul class="list"><li>우산</li><li>장화</li></ul>',
    '<button id="ok" class="btn">확인</button>'
  ];
  const SHOW=[0,1,2,3,4,7,8]; // S.ln=0..6일 때 표시할 노드 개수(0..8)
  const TX=[
    {tag:"<h1>",leaf:['"오늘의 알림"'],note:"요소 1개 아래에 글자 잎 1개가 붙어요."},
    {tag:"<p.lead>",leaf:['"비 소식이 있어요."'],note:"문단 안의 글자도 따로 텍스트 노드가 돼요."},
    {tag:"<ul>",leaf:['<li> "우산"','<li> "장화"'],note:"목록 항목마다 각자 글자 잎을 매달아요."}
  ];
  const MUT=[
    {name:"원래대로",note:"처음 읽은 DOM 그대로 화면에 보여요.",cnt:8},
    {name:'제목 글자 바꾸기',note:'h1.textContent = "맑음"으로 제목 잎을 바꿨어요.',cnt:8},
    {name:"목록 항목 추가",note:"ul.appendChild로 &lt;li&gt;장갑&lt;/li&gt;을 붙였어요.",cnt:9},
    {name:"둘째 문단 지우기",note:"p.remove()로 나무에서 문단 하나를 뺐어요.",cnt:7}
  ];
  const NODES=[200,1000,3000,6000,12000];
  // 모형: 노드 1개당 전체 스타일 훑기 약 0.0025ms + 깊이 비용
  const scanMs=n=>n*.0025+Math.log2(n)*.2;
  const memMB=n=>n*1.5/1000;
  return {id:"dom-tree",title:"요소 나무(DOM)",sub:"잘라 낸 요소들이 부모와 자식으로 엮여 나무가 되는 모습을 살펴봐요.",legend:EX,key:"DOM 나무 노드 부모 자식 형제 텍스트 노드 순회 조작 개발자 도구",
    init:()=>({step:0,sel:4,ps:4,ln:1,tx:1,ti:0,at:0,walk:0,mut:0,sz:1}),
    enter:S=>{ S.at=0; S.walk=0; },
    changed:(S,k)=>{
      const MAP=[0,1,2,3,4,5,7];
      if(k==="ps") S.sel=MAP[S.ps];
      if(k==="sel") S.ps=MAP.indexOf(S.sel===6?5:S.sel);
    },
    acts:{
      grow:S=>{ S.ln=S.ln>=6?0:S.ln+1; }, grow0:S=>{ S.ln=0; },
      mv:(S,t)=>{
        if(t.includes("자식")){ if(N[S.at].ch.length){ S.at=N[S.at].ch[0]; S.walk++; } }
        else if(t.includes("형제")){ const p=N[S.at].p; if(p>=0){ const cs=N[p].ch, i=cs.indexOf(S.at); if(i+1<cs.length){ S.at=cs[i+1]; S.walk++; } } }
        else if(t.includes("부모")){ if(N[S.at].p>=0){ S.at=N[S.at].p; S.walk++; } }
        else { S.at=0; S.walk=0; }
      }
    },
    goals:[["부모·자식·형제 관계",0],["작은 HTML을 나무로 짓기",1],["글자도 나무의 잎",2],["나무 위를 걷고 고치기",3],["노드 수와 속도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const nd=N[S.sel], par=nd.p>=0?N[nd.p].t:"없음"; return [["고른 노드",`&lt;${nd.t}&gt;`,1],["부모 / 자식",`${par} / ${nd.ch.length}개`,0]]; }
      if(s===1) return [["읽은 줄",`${S.ln} / 6줄`,0],["나무의 요소",SHOW[S.ln]+"개",1]];
      if(s===2) return [["요소 노드","8개",0],["글자 잎 포함",S.tx?"13개":"숨김",1]];
      if(s===3) return [["지금 위치",`&lt;${N[S.at].t}&gt;`,1],["이동 횟수",S.walk+"번",0]];
      if(s===4) return [["바꾼 일",MUT[S.mut].name,1],["요소 수",MUT[S.mut].cnt+"개",0]];
      if(s===5){ const n=NODES[S.sz]; return [["노드 수",num(n)+"개",0],["훑는 시간",ms(scanMs(n)),1]]; }
      return [["도구","개발자 도구",0],["보여 주는 것","살아 있는 DOM",1]];
    },
    steps:[
      {n:"가족 관계",k:"직접 해보기",h:"요소는 부모·자식·형제로 엮여요",
       b:`<p>브라우저는 요소를 <b>DOM</b>이라는 나무로 엮어요. 감싸는 쪽이 부모, 안쪽이 자식, 같은 부모 아래가 형제예요.</p>`,
       c:S=>{ const nd=N[S.sel], par=nd.p>=0?`&lt;${N[nd.p].t}&gt;`:"없어요(뿌리)", sibs=nd.p>=0?N[nd.p].ch.length-1:0; return ctl(picks("어느 요소를 볼까요?","ps",["body","h1","p.lead","p","ul","li","button"],S.ps))+`<p><b>&lt;${nd.t}&gt;</b>의 부모는 ${par}, 자식은 ${nd.ch.length}개, 형제는 ${sibs}개예요. 그림 속 요소를 눌러도 돼요.</p>`; },
       r:`DOM은 Document Object Model의 줄임말이에요. 화면을 이루는 모든 요소가 이 나무의 마디(노드)예요.`,
       scene:S=>{
         const nd=N[S.sel], sibSet=new Set(nd.p>=0?N[nd.p].ch:[]), chSet=new Set(nd.ch);
         const B=N.map((x,i)=>{ const [cx,cy]=xy(x.s,x.d); const m=i===S.sel?"sun":i===nd.p?"violet":chSet.has(i)?"acc":sibSet.has(i)?"green":"white"; return part("browser1Node","nd"+i,cx,cy,{w:76,d:50,h:38,m,text:x.t,sub:x.sub,fs:13,hit:["sel",i]}); });
         const W=N.slice(1).map((x,i)=>({p:[[...xy(N[x.p].s,N[x.p].d),4],[...xy(x.s,x.d),4]],tone:x.p===S.sel||i+1===S.sel?"sun":"solid"}));
         const L=[above(B[S.sel],`<${nd.t}> 선택`,{tone:"sun"})];
         if(nd.p>=0) L.push(above(B[nd.p],"부모",{tone:"mute"}));
         if(nd.ch.length) L.push(under(B[nd.ch[0]],"자식"));
         return {B,W,L};
       }},
      {n:"나무 그리기",k:"직접 해보기",h:"HTML 한 줄씩 나무로 키워 봐요",
       b:`<p>작은 알림 페이지 HTML을 위에서부터 한 줄씩 읽으며 나무가 어떻게 자라는지 직접 붙여 봐요.</p>`,
       c:S=>ctl(act("grow",S.ln<6?"다음 줄 붙이기":"처음부터")+act("grow0","비우기",1))+`<p>${S.ln?`방금 붙인 줄: <code>${esc(LINE[S.ln-1])}</code>`:"단추를 눌러 &lt;body&gt; 뿌리부터 나무를 키워 보세요."}</p>`,
       r:`태그가 안쪽으로 깊이 들어갈수록 나무의 층수도 한 층씩 아래로 내려가요.`,
       scene:S=>{
         const cnt=SHOW[S.ln], cd=part("browser1Code","cd",-275,-20,{kind:"html",hi:Math.max(0,S.ln-1)});
         const B=[cd], W=[];
         for(let i=0;i<cnt;i++){
           const x=N[i], [cx,cy]=xy(x.s,x.d);
           const b=part("browser1Node","gn"+i,cx+70,cy,{w:70,d:46,h:36,m:i>=SHOW[Math.max(0,S.ln-1)]?"sun":"acc",text:x.t,fs:12,delay:i*30});
           B.push(b);
           if(x.p>=0){ const [px,py]=xy(N[x.p].s,N[x.p].d); W.push({p:[[px+70,py,4],[cx+70,cy,4]],tone:"solid"}); }
         }
         const L=[under(cd,"HTML 원문")];
         if(cnt>0) L.push(above(B[1],"뿌리 <body>",{tone:"mute"}));
         if(cnt>1) L.push(under(B[B.length-1],`<${N[cnt-1].t}> 추가`,{tone:"sun"}));
         return {B,W,L,V:[[240,140,40],[-275,-20,120]]};
       }},
      {n:"글자도 잎",k:"직접 해보기",h:"글자도 나무 끝에 달린 잎이에요",
       b:`<p>태그 안에 적힌 글자도 별도의 <b>텍스트 노드</b>로 나무 끝에 매달려요. 요소만 있는 게 아니에요.</p>`,
       c:S=>ctl(picks("살펴볼 요소","ti",TX.map(x=>esc(x.tag)),S.ti)+GAP+picks("글자 잎","tx",["숨기기","보이기"],S.tx))+`<p>${TX[S.ti].note}</p>`,
       r:`들여쓰기용 줄바꿈과 공백도 빈 텍스트 노드로 들어가요. 그래서 요소만 세는 전용 속성이 따로 있어요.`,
       scene:S=>{
         const x=TX[S.ti], top=part("browser1Node","tp",0,-100,{w:110,d:62,h:48,m:"acc",text:x.tag,fs:16});
         const B=[top], W=[], L=[above(top,"요소 노드")];
         if(S.tx){
           x.leaf.forEach((lf,i)=>{
             const cx=x.leaf.length===1?0:(i?125:-125), cy=95;
             const b=part("browser1Node","lf"+i,cx,cy,{w:126,d:54,h:38,m:"sun",cap:"sun",text:lf.slice(0,10),fs:12,delay:i*60});
             B.push(b); W.push({p:[[0,-100,4],[cx,cy,4]],tone:"sun",arrow:1});
           });
           L.push(under(B[1],"글자 잎 (텍스트 노드)",{tone:"sun"}));
         }
         return {B,W,L,V:[[0,120,40],[0,-110,70]]};
       }},
      {n:"나무 걷기",k:"직접 해보기",h:"첫째 자식과 다음 형제로 걸어요",
       b:`<p>나무 안의 노드는 <b>첫째 자식</b>과 <b>다음 형제</b>, <b>부모</b> 화살표로 이어져 있어요. 직접 걸어 보세요.</p>`,
       c:S=>{ const nd=N[S.at], p=nd.p>=0?N[nd.p]:null, hasSib=p&&p.ch.indexOf(S.at)+1<p.ch.length; return ctl(chips("나무 위 이동","mv",["↓ 첫째 자식","→ 다음 형제","↑ 부모로","뿌리로"]))+`<p>지금은 <b>&lt;${nd.t}&gt;</b>예요. ${nd.ch.length?"아래로 내려갈 자식이 있어요.":"자식이 없는 끝 잎이에요."} ${hasSib?"옆 형제로 갈 수 있어요.":"마지막 형제예요."}</p>`; },
       r:`자바스크립트의 firstElementChild, nextElementSibling, parentElement가 바로 이 길이에요.`,
       scene:S=>{
         const B=N.map((x,i)=>{ const [cx,cy]=xy(x.s,x.d); return part("browser1Node","wk"+i,cx,cy,{w:76,d:50,h:38,m:i===S.at?"sun":i===N[S.at].p?"violet":"white",text:x.t,fs:13,dot:i===S.at?1:0,hit:["at",i]}); });
         const W=N.slice(1).map((x,i)=>({p:[[...xy(N[x.p].s,N[x.p].d),4],[...xy(x.s,x.d),4]],tone:x.p===S.at||i+1===S.at?"sun":"solid"}));
         return {B,W,L:[above(B[S.at],`지금: <${N[S.at].t}>`,{tone:"sun"})]};
       }},
      {n:"나무 고치기",k:"직접 해보기",h:"자바스크립트가 나무를 바꿔요",
       b:`<p>화면을 바꿀 때 HTML 파일을 고치는 게 아니에요. 자바스크립트가 <b>메모리 속 DOM 나무</b>를 바꾸면 화면이 따라 바뀌어요.</p>`,
       c:S=>ctl(picks("DOM 고치기","mut",MUT.map(m=>m.name),S.mut))+`<p>${MUT[S.mut].note}</p>`,
       r:`나무를 고친 직후 브라우저는 바뀐 부분만 다시 계산해 화면에 그려요. 자주 흔들면 느려질 수 있어요.`,
       scene:S=>{
         const js=part("browser1Code","js",-255,0,{kind:"js",text:"JS",hi:S.mut});
         const n1=part("browser1Node","m1",-20,-105,{w:84,d:50,h:38,m:S.mut===1?"sun":"acc",text:S.mut===1?"h1:맑음":"h1:알림",fs:12});
         const n2=part("browser1Node","m2",-20,0,{w:84,d:50,h:38,m:S.mut===3?"off":"white",ghost:S.mut===3?1:0,text:"p (문단2)",fs:12});
         const n3=part("browser1Node","m3",-20,105,{w:84,d:50,h:38,m:S.mut===2?"green":"white",text:S.mut===2?"ul (3개)":"ul (2개)",fs:12});
         const pg=part("browser1Page","pg",240,0,{titleCol:S.mut===1?"#cf8a24":"#2867b8",addLi:S.mut===2?1:0,rmP:S.mut===3?1:0});
         return {B:[js,n1,n2,n3,pg],L:[under(js,"자바스크립트"),above(n1,"DOM 나무",{tone:"sun"}),under(pg,"바뀐 화면")],W:[{...link(js,n2),flow:S.mut?go2(1.2,"sun",2):null},link(n1,pg,{at:110}),link(n2,pg,{at:110}),link(n3,pg,{at:110})]};
       }},
      {n:"큰 나무의 대가",k:"직접 해보기",h:"나무가 크면 찾고 고치기 느려져요",legend:SIM,
       b:`<p>요소가 늘어날수록 메모리와 스타일 계산 시간이 함께 커져요. 노드 수를 늘려 부담이 어떻게 커지는지 보세요.</p>`,
       c:S=>{ const n=NODES[S.sz]; return ctl(range("DOM 노드 수","sz",S.sz,0,4,1,num(n)+"개","200개","12,000개"))+`<p>노드 ${num(n)}개면 훑는 데 <b>${ms(scanMs(n))}</b>, 메모리 약 <b>${memMB(n).toFixed(1)}MB</b>가 들어요. ${n>=3000?"16.7ms 프레임 예산에 부담이 커져요.":"아직 가볍게 다룰 수 있는 크기예요."}</p>`; },
       r:`긴 목록을 한꺼번에 다 만들지 않고, 화면에 보이는 몇십 개만 DOM에 두는 기법을 가상 스크롤이라고 해요.`,
       scene:S=>{ const vals=NODES.map(scanMs), B=chart(vals,{sp:108,w:62,d:62,unit:5.2,id:"dm",tone:i=>i===S.sz?"sun":NODES[i]>=6000?"bad":"acc"}); return {B,L:[above(B[S.sz],`${num(NODES[S.sz])}개 · ${ms(vals[S.sz])}`,{tone:"sun"}),under(B[0],"200개"),under(B[4],"12,000개")],V:[[0,0,190]]}; }},
      {n:"개발자 도구",k:"개념",h:"브라우저 안에서 나무를 직접 봐요",
       b:`<p>브라우저에서 <b>F12(개발자 도구)</b>의 요소 탭을 열면, 지금 살아 있는 DOM 나무를 바로 펼쳐 볼 수 있어요.</p><p>원본 HTML 파일과 달리, 파서가 자동 복구한 태그와 자바스크립트가 추가한 요소까지 그대로 보여요.</p>`,
       r:`요소 하나를 클릭하면 오른쪽 칸에서 적용된 CSS 규칙과 최종 크기까지 함께 확인할 수 있어요.`,
       scene:()=>{ const pg=part("browser1Page","pg",-185,0,{hover:1}), mn=part("monitor","mn",155,-30,{w:150,h:122,text:"<h1.title>",fs:16}), nd=part("browser1Node","nd",155,115,{w:110,d:54,h:40,m:"sun",text:"<h1>",sub:".title"}); return {B:[pg,mn,nd],L:[under(pg,"웹 화면"),above(mn,"개발자 도구 요소 탭",{tone:"sun"}),under(nd,"선택한 노드")],W:[{...link(pg,mn),flow:go2(1.5,"sun",2)},link(mn,nd)]}; }}
    ]};
})();

const SELECTORS=(()=>{
  const EL=[
    {id:"h1",tag:"h1",cls:"title",eid:"",t:"<h1>",sub:".title",x:-20,y:-125},
    {id:"p1",tag:"p",cls:"lead",eid:"",t:"<p>",sub:".lead",x:120,y:-125},
    {id:"p2",tag:"p",cls:"",eid:"",t:"<p>",sub:"문단 2",x:260,y:-125},
    {id:"ul",tag:"ul",cls:"list",eid:"",t:"<ul>",sub:".list",x:-20,y:95},
    {id:"li",tag:"li",cls:"",eid:"",t:"<li>",sub:"우산",x:120,y:95},
    {id:"bt",tag:"button",cls:"btn",eid:"ok",t:"<button>",sub:"#ok.btn",x:260,y:95}
  ];
  const S1=[
    {sel:"p",hit:[1,2],kind:"태그 선택자",note:"모든 &lt;p&gt; 문단 2개를 한꺼번에 골라요."},
    {sel:".lead",hit:[1],kind:"클래스 선택자",note:"class=\"lead\"가 붙은 첫째 문단만 골라요."},
    {sel:"#ok",hit:[5],kind:"아이디 선택자",note:"페이지에서 하나뿐인 id=\"ok\" 버튼을 골라요."}
  ];
  const S2=[
    {sel:"body li",hit:[4,5],note:"빈칸은 자손 선택자예요. &lt;body&gt; 안 깊숙이 있는 &lt;li&gt; 2개를 모두 찾아요."},
    {sel:"body > li",hit:[],note:"&gt; 는 바로 아래 자식만 찾아요. &lt;li&gt;의 부모는 &lt;ul&gt;이라 하나도 안 걸려요."},
    {sel:"ul > li",hit:[4,5],note:"&lt;ul&gt; 바로 아래 자식인 &lt;li&gt; 2개가 정확히 걸려요."},
    {sel:"body > p",hit:[1,2],note:"&lt;body&gt; 바로 아래 자식인 &lt;p&gt; 2개가 걸려요."}
  ];
  const Q3=[
    {sel:"p.lead",ans:[1],hint:"태그가 p이면서 클래스 lead도 가진 요소예요."},
    {sel:"ul li",ans:[4],hint:"ul 안에 들어 있는 목록 항목을 찾아 보세요."},
    {sel:".btn",ans:[5],hint:"클래스 이름 btn이 붙은 요소예요."}
  ];
  const HV=[
    {name:"평소",sel:".btn",bg:"#4f56c9",hv:0,note:"아무 행동도 안 할 때의 기본 버튼 모양이에요."},
    {name:"마우스 올림",sel:".btn:hover",bg:"#3b41a6",hv:1,note:"커서를 올리면 :hover 규칙이 붙어 색이 짙어져요."},
    {name:"누르는 중",sel:".btn:active",bg:"#283080",hv:1,note:"클릭을 누르고 있는 짧은 순간에만 :active가 켜져요."},
    {name:"키보드 선택",sel:".btn:focus",bg:"#2f7d46",hv:1,note:"Tab 키로 버튼에 초점이 오면 :focus 테두리가 켜져요."}
  ];
  // 200개 요소 페이지 모형: #ok(1), .lead(2), li(20), p(40), *(200)
  const RTL=[
    {sel:"body main #ok",key:"#ok",cand:1,note:"오른쪽 끝 #ok가 1개뿐이라 검사 1번 만에 끝나요."},
    {sel:"body p.lead",key:".lead",cand:2,note:"오른쪽 끝 .lead 2개만 확인하고 부모를 올려다봐요."},
    {sel:"body ul li",key:"li",cand:20,note:"모든 &lt;li&gt; 20개를 먼저 뽑은 뒤 부모가 &lt;ul&gt;인지 확인해요."},
    {sel:"body ul *",key:"*",cand:200,note:"별표(*)가 오른쪽 끝이면 페이지의 200개를 전부 훑어요!"}
  ];
  const TREE2=[
    {t:"body",s:-135,d:0,p:-1},{t:"p.lead",s:0,d:-140,p:0},{t:"p",s:0,d:-20,p:0},{t:"ul",s:0,d:110,p:0},
    {t:"li",s:130,d:55,p:3},{t:"li",s:130,d:165,p:3}
  ];
  const xy=(s,d)=>[s+d,s-d];
  const LONG=["p.lead","section p.lead","main section p.lead","body main section p.lead","html body main section p.lead"];
  return {id:"selectors",title:"꾸밀 대상 고르기",sub:"CSS 선택자가 DOM 나무에서 어느 요소를 골라내는지 살펴봐요.",legend:EX,key:"CSS 선택자 태그 클래스 아이디 자손 자식 가상 클래스 hover 오른쪽 왼쪽",
    init:()=>({step:0,s1:0,s2:0,q:0,pk:0,chk:0,hv:0,rt:2,dp:2}),
    enter:S=>{ S.pk=0; S.chk=0; },
    changed:(S,k)=>{
      if(k==="clk"){ S.pk^=(1<<S.clk); S.chk=0; }
      if(k==="q"){ S.pk=0; S.chk=0; }
    },
    acts:{
      check:S=>{ S.chk=1; },
      clear:S=>{ S.pk=0; S.chk=0; }
    },
    goals:[["태그·클래스·아이디 고르기",0],["자손과 자식 구분하기",1],["직접 걸리는 요소 짚기",2],["오른쪽에서 왼쪽으로 찾기",4],["여러 규칙이 한 요소에 닿기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["선택자",S1[S.s1].sel,1],["걸린 요소",S1[S.s1].hit.length+"개",1]];
      if(s===1) return [["선택자",S2[S.s2].sel,1],["걸린 요소",S2[S.s2].hit.length+"개",1]];
      if(s===2){ const cnt=seq(6,i=>(S.pk>>i)&1).reduce((a,b)=>a+b,0); return [["선택자",Q3[S.q].sel,1],["고른 요소",cnt+"개",0]]; }
      if(s===3) return [["상태",HV[S.hv].name,1],["적용 규칙",HV[S.hv].sel,0]];
      if(s===4) return [["오른쪽 끝 열쇠",RTL[S.rt].key,0],["먼저 검사할 수",RTL[S.rt].cand+"개 / 200",1]];
      if(s===5) return [["선택자 깊이",S.dp+"단계",0],["부모 확인(60개)",num(S.dp*60)+"번",1]];
      return [["대상","button#ok.btn",0],["닿은 규칙","3개 충돌!",1]];
    },
    steps:[
      {n:"세 가지 이름",k:"직접 해보기",h:"태그·클래스·아이디로 골라요",
       b:`<p>CSS는 <b>선택자</b>로 꾸밀 요소를 콕 집어요. 태그 이름, 점(<b>.</b>)으로 시작하는 클래스, 우물정(<b>#</b>)으로 시작하는 아이디가 기본이에요.</p>`,
       c:S=>ctl(picks("선택자 고르기","s1",S1.map(x=>x.sel),S.s1))+`<p><b>${S1[S.s1].kind}</b>예요. ${S1[S.s1].note}</p>`,
       r:`클래스는 여러 요소에 함께 붙일 수 있고, 아이디는 한 페이지에 딱 한 요소에만 쓰는 것이 원칙이에요.`,
       scene:S=>{
         const hit=new Set(S1[S.s1].hit), cd=part("browser1Code","cd",-235,0,{kind:"css",badge:S1[S.s1].sel});
         const ns=EL.map((e,i)=>part("browser1Node","e"+i,e.x,e.y,{w:82,d:54,h:40,m:hit.has(i)?"sun":"white",text:e.t,sub:e.sub,fs:12,dot:hit.has(i)?1:0}));
         const W=S1[S.s1].hit.map(i=>({...link(cd,ns[i],{at:-115}),flow:go2(1.2,"sun",1)}));
         return {B:[cd,...ns],W,L:[under(cd,"CSS 선택자"),above(ns[S1[S.s1].hit[0]],"걸렸어요!",{tone:"sun"})]};
       }},
      {n:"자손과 자식",k:"직접 해보기",h:"빈칸은 자손, > 는 바로 아래 자식",
       b:`<p>선택자 사이에 <b>빈칸</b>을 두면 몇 층 아래든 모두 찾고, <b>&gt;</b>를 쓰면 바로 아래 자식만 찾아요.</p>`,
       c:S=>ctl(picks("관계 선택자","s2",S2.map(x=>x.sel),S.s2))+`<p>${S2[S.s2].note}</p>`,
       r:`HTML 구조가 바뀌어도 깨지지 않게 하려면 꼭 필요한 곳에만 > 를 쓰는 편이 안전해요.`,
       scene:S=>{
         const hit=new Set(S2[S.s2].hit);
         const B=TREE2.map((x,i)=>{ const [cx,cy]=xy(x.s,x.d); return part("browser1Node","t2"+i,cx,cy,{w:80,d:52,h:40,m:hit.has(i)?"sun":i===0?"navy":"white",text:x.t,fs:12,dot:hit.has(i)?1:0}); });
         const W=TREE2.slice(1).map((x,i)=>({p:[[...xy(TREE2[x.p].s,TREE2[x.p].d),4],[...xy(x.s,x.d),4]],tone:hit.has(i+1)?"sun":"solid"}));
         const L=[above(B[0],S2[S.s2].sel,{tone:"sun"})];
         if(S2[S.s2].hit.length) L.push(under(B[S2[S.s2].hit[0]],`${S2[S.s2].hit.length}개 걸림`,{tone:"ok"}));
         else L.push(under(B[4],"0개 (직계 아님)",{tone:"bad"}));
         return {B,W,L};
       }},
      {n:"직접 짚기",k:"직접 해보기",h:"이 선택자에 어느 요소가 걸릴까요?",
       b:`<p>그림 속 요소를 직접 눌러 골라 보세요. 아래 선택자에 맞는 요소만 켠 뒤 <b>확인하기</b>를 눌러요.</p>`,
       c:S=>{
         const q=Q3[S.q], ansMask=q.ans.reduce((a,i)=>a|(1<<i),0), right=S.chk&&S.pk===ansMask;
         return ctl(picks("문제","q",Q3.map(x=>x.sel),S.q)+GAP+act("check","확인하기")+act("clear","선택 비우기",1))+`<p>${!S.chk?`<b>${q.sel}</b>에 걸리는 요소를 그림에서 눌러 보세요.`:right?"<b>정답이에요!</b> 딱 맞는 요소만 정확히 골랐어요.":`아쉬워요. 힌트: ${q.hint}`}</p>`;
       },
       scene:S=>{
         const q=Q3[S.q], ans=new Set(q.ans);
         const ns=EL.map((e,i)=>{
           const on=(S.pk>>i)&1;
           const m=S.chk?(on&&ans.has(i)?"green":on!==ans.has(i)?"bad":"white"):(on?"sun":"white");
           return part("browser1Node","ck"+i,e.x-90,e.y,{w:84,d:54,h:40,m,text:e.t,sub:e.sub,fs:12,dot:on,hit:["clk",i]});
         });
         return {B:ns,L:[above(ns[1],`문제: ${q.sel}`,{tone:"sun"}),under(ns[4],"요소를 직접 눌러 고르세요",{tone:"mute"})]};
       }},
      {n:"가상 클래스",k:"직접 해보기",h:"마우스를 올렸을 때만 바꿔요",
       b:`<p>HTML에 새 클래스를 적지 않아도, 마우스를 올리거나 누르는 순간에만 켜지는 <b>가상 클래스</b>가 있어요.</p>`,
       c:S=>ctl(picks("버튼 상태","hv",HV.map(x=>x.name),S.hv))+`<p>규칙 <b>${HV[S.hv].sel}</b>: ${HV[S.hv].note}</p>`,
       r:`키보드로 이동하는 사용자를 위해 :hover뿐 아니라 :focus 스타일도 꼭 함께 챙겨요.`,
       scene:S=>{
         const h=HV[S.hv], nd=part("browser1Node","bt",-200,-65,{w:104,d:58,h:44,m:S.hv?"sun":"acc",text:"<button>",sub:"#ok.btn",swatch:h.bg}), cd=part("browser1Code","cs",-200,85,{kind:"css",badge:h.sel,fs:13}), pg=part("browser1Page","pg",175,0,{btnBg:h.bg,hover:h.hv});
         return {B:[nd,cd,pg],L:[above(nd,"버튼 요소"),under(cd,h.sel,{tone:"sun"}),under(pg,h.name)],W:[link(nd,pg,{at:-10}),{...link(cd,pg,{at:-10}),flow:S.hv?go2(1.2,"sun",2):null}]};
       }},
      {n:"거꾸로 찾기",k:"직접 해보기",h:"브라우저는 오른쪽에서 왼쪽으로 맞춰요",legend:SIM,
       b:`<p>브라우저는 선택자를 <b>오른쪽 끝(열쇠)</b>부터 요소에 맞춰 봐요. 그래야 안 맞는 요소를 첫 단계에서 빨리 걸러내요.</p>`,
       c:S=>{ const r=RTL[S.rt]; return ctl(picks("선택자","rt",RTL.map(x=>x.sel),S.rt))+`<p>200개 요소 중 먼저 확인하는 건 <b>${r.cand}개</b>예요. ${r.note}</p>`; },
       r:`오른쪽 끝이 좁고 뚜렷할수록 빨라요. 그래서 불필요한 별표(*)나 넓은 태그 조합은 피하는 편이 좋아요.`,
       scene:S=>{
         const B=chart(RTL.map(x=>Math.sqrt(x.cand)*11),{sp:142,w:66,d:62,unit:1,id:"rt",tone:i=>i===S.rt?"sun":RTL[i].cand>=200?"bad":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${RTL[i].key} (${RTL[i].cand}개)`,{tone:i===S.rt?"sun":"mute"})),V:[[0,0,185]]};
       }},
      {n:"긴 선택자",k:"직접 해보기",h:"길게 쓸수록 확인하고 고치기 힘들어요",legend:SIM,
       b:`<p>선택자를 여러 단계로 길게 적으면 부모를 거슬러 올라가는 확인이 늘고, HTML을 조금만 고쳐도 스타일이 깨져요.</p>`,
       c:S=>ctl(range("선택자 단계 수","dp",S.dp,1,5,1,S.dp+"단계","1단계","5단계"))+`<p>선택자: <code>${LONG[S.dp-1]}</code><br>${S.dp<=2?`후보 60개 기준 확인 ${num(S.dp*60)}번. 짧아서 구조가 바뀌어도 잘 버텨요.`:`후보 60개 기준 부모를 최대 ${num(S.dp*60)}번 확인해요. 중간 태그를 고치면 풀려요.`}</p>`,
       r:`요즘 CSS는 긴 경로 대신 .card-title처럼 뜻이 드러나는 짧은 클래스 하나를 쓰는 방식을 선호해요.`,
       scene:S=>{
         const tags=["html","body","main","section","p.lead"].slice(5-S.dp);
         const B=tags.map((t,i)=>part("browser1Node","lg"+i,-(tags.length-1)*72+i*144,0,{w:84,d:54,h:40,m:i===tags.length-1?"sun":S.dp>=4?"bad":"acc",text:t,fs:12}));
         const W=B.slice(1).map((b,i)=>({...link(B[i],b,{back:1}),arrow:1,tone:S.dp>=4?"bad":"sun"}));
         return {B,W,L:[above(B[B.length-1],"여기서 거꾸로 확인",{tone:"sun"}),...(B.length>1?[under(B[0],"부모까지 "+S.dp+"단계")]:[])],V:[[-260,0,60],[260,0,60]]};
       }},
      {n:"겹치는 규칙",k:"개념",h:"한 요소에 규칙 여러 개가 동시에 닿아요",
       b:`<p>우리 페이지의 버튼 <code>&lt;button id="ok" class="btn"&gt;</code>에는 <b>button</b>, <b>.btn</b>, <b>#ok</b> 세 규칙이 한꺼번에 닿아요.</p><p>셋이 서로 다른 배경색을 말하면 누구 말을 들어야 할까요? 다음 레슨에서 승자를 가리는 규칙을 배워요.</p>`,
       r:`여러 규칙이 겹쳐 최종 값을 고르는 절차를 캐스케이드(cascade)라고 해요.`,
       scene:()=>{
         const r1=part("browser1Code","r1",-230,-125,{kind:"css",w:96,h:82,badge:"button",m:"navy"});
         const r2=part("browser1Code","r2",-230,0,{kind:"css",w:96,h:82,badge:".btn",m:"sun"});
         const r3=part("browser1Code","r3",-230,125,{kind:"css",w:96,h:82,badge:"#ok",m:"acc"});
         const bt=part("browser1Node","bt",145,0,{w:116,d:68,h:50,m:"sun",text:"<button>",sub:"#ok.btn",fs:15});
         return {B:[r1,r2,r3,bt],W:[r1,r2,r3].map(r=>({...link(r,bt,{at:-50}),flow:go2(1.3,"sun",1)})),L:[above(bt,"누가 이길까?",{tone:"bad"}),under(r3,"세 규칙이 충돌")]};
       }}
    ]};
})();

const CASCADE=(()=>{
  const EXS=[
    {sel:"p",s:[0,0,1],note:"태그 1개라서 (0, 0, 1)이에요."},
    {sel:"ul > li",s:[0,0,2],note:"태그 2개예요. > 기호는 점수에 넣지 않아요."},
    {sel:".lead",s:[0,1,0],note:"클래스 1개라서 (0, 1, 0)이에요."},
    {sel:"h1.title",s:[0,1,1],note:"클래스 1개 + 태그 1개 = (0, 1, 1)이에요."},
    {sel:"#ok",s:[1,0,0],note:"아이디 1개라서 (1, 0, 0)이에요."},
    {sel:"#ok.btn:hover",s:[1,2,0],note:"아이디 1개 + 클래스·가상 클래스 2개 = (1, 2, 0)이에요."}
  ];
  const DUEL=[
    {a:"p.lead",sa:[0,1,1],ca:"#b4412f",b:".lead",sb:[0,1,0],cb:"#2867b8",win:0,why:"b 자리는 1로 같지만, c 자리에서 1 > 0이라 p.lead가 이겨요."},
    {a:".a.b.c.d",sa:[0,4,0],ca:"#eeb04a",b:"#ok",sb:[1,0,0],cb:"#4f56c9",win:1,why:"클래스 4개보다 아이디 1개가 더 세요! (1,0,0) > (0,4,0)."},
    {a:"ul > li",sa:[0,0,2],ca:"#55a66d",b:".item",sb:[0,1,0],cb:"#8e72c9",win:1,why:"b 자리(클래스)가 1 > 0이라 태그 2개보다 .item이 이겨요."},
    {a:"button:hover",sa:[0,1,1],ca:"#b4412f",b:"body button",sb:[0,0,2],cb:"#2867b8",win:0,why:":hover는 클래스 자리에 1점을 더해요. (0,1,1) > (0,0,2)."}
  ];
  const fmt=s=>`(${s[0]}, ${s[1]}, ${s[2]})`;
  return {id:"cascade",title:"충돌하면 누가 이겨요",sub:"같은 요소에 CSS 규칙이 부딪힐 때 누가 이기는지 점수로 가려 봐요.",legend:EX,key:"캐스케이드 출처 명시도 우선순위 (a,b,c) 순서 !important 인라인",
    init:()=>({step:0,au:1,ex:3,du:0,pick:-1,ord:0,imp:1,inl:1}),
    enter:S=>{ S.pick=-1; },
    changed:(S,k)=>{ if(k==="du") S.pick=-1; },
    goals:[["출처의 순서",0],["점수 (a,b,c) 계산하기",1],["직접 점수 겨루기",2],["같은 점수와 !important",3],["점수 전쟁 피하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["이긴 출처",S.au?"내 CSS":"브라우저 기본",1],["제목 크기",S.au?"24px 파랑":"32px 검정",0]];
      if(s===1){ const e=EXS[S.ex]; return [["선택자",e.sel,0],["점수 (a,b,c)",fmt(e.s),1]]; }
      if(s===2){ const d=DUEL[S.du]; return [["왼쪽",fmt(d.sa),0],["오른쪽",fmt(d.sb),0],["승자",S.pick<0?"고르세요":d.win?d.b:d.a,1]]; }
      if(s===3) return [["두 규칙 점수","(0, 1, 0) 동점",0],["이긴 색",S.ord?"파랑 (나중)":"빨강 (나중)",1]];
      if(s===4) return [["승자",["#ok 파랑",".btn 노랑!","#ok 파랑!"][S.imp],1],["!important",[0,1,2][S.imp]+"개",S.imp>1?1:0]];
      if(s===5) return [["적용 방식",["외부 #ok","인라인 style","!important"][S.inl],0],["버튼 색",["파랑","초록","빨강"][S.inl],1]];
      return [["권장 점수","(0, 1, 0)",1],["핵심","짧은 클래스 위주",0]];
    },
    steps:[
      {n:"출처 순서",k:"직접 해보기",h:"브라우저 기본값보다 내 CSS가 이겨요",
       b:`<p>아무 CSS를 안 써도 <code>&lt;h1&gt;</code>은 크고 굵어요. 브라우저가 <b>기본 스타일</b>을 먼저 입히고, 그 위에 내 CSS가 덮어쓰기 때문이에요.</p>`,
       c:S=>ctl(picks("내 CSS 켜기","au",["끄기 (브라우저 기본만)","켜기 (내 CSS 적용)"],S.au))+`<p>${S.au?"내 CSS가 기본값을 덮어써 제목이 <b>파란색 24px</b>로 바뀌었어요.":"브라우저 기본 스타일만 남아서 제목이 <b>검은색 32px</b>로 보여요."}</p>`,
       r:`이 우선순위를 출처(origin)라고 해요. 브라우저 기본 → 사용자 설정 → 작성자(내 CSS) 순서로 덮어써요.`,
       scene:S=>{ const ua=part("browser1Code","ua",-235,-75,{kind:"css",m:"steel",badge:"기본 CSS",w:96,h:84}), my=part("browser1Code","my",-235,85,{kind:"css",m:S.au?"acc":"off",st:S.au?"ok":"off",badge:"내 CSS",w:96,h:84}), ch=part("chip","mg",-15,0,{m:"sun",icon:"split"}), pg=part("browser1Page","pg",220,0,{titleCol:S.au?"#2867b8":"#23211d",leadCol:S.au?"#b4412f":"#23211d",btnBg:S.au?"#4f56c9":"#8c949f"}); return {B:[ua,my,ch,pg],L:[above(ua,"1. 브라우저 기본",{tone:"mute"}),under(my,"2. 내 CSS",{tone:S.au?"sun":"mute"}),under(pg,S.au?"내 CSS 적용":"기본 모양")],W:[link(ua,ch,{at:-125}),{...link(my,ch,{at:-125}),flow:S.au?go2(1.2,"sun",2):null},{...link(ch,pg),flow:go2(1.4,"acc",2)}]}; }},
      {n:"점수 (a,b,c)",k:"직접 해보기",h:"아이디·클래스·태그 개수를 세요",
       b:`<p>같은 출처끼리 부딪히면 <b>명시도 (a, b, c)</b>로 겨뤄요. 아이디(a), 클래스(b), 태그(c) 수를 세요.</p>`,
       c:S=>{ const e=EXS[S.ex]; return ctl(picks("선택자","ex",EXS.map(x=>x.sel),S.ex))+`<p><b>${e.sel}</b> → <b>${fmt(e.s)}</b>. ${e.note}</p>`; },
       r:`왼쪽 자리가 크면 오른쪽이 아무리 커도 이겨요.`,
       scene:S=>{ const e=EXS[S.ex], cd=part("browser1Code","cd",-245,0,{kind:"css",badge:e.sel,fs:12}), B=[0,1,2].map(i=>part("bar","sc"+i,-30+i*140,0,{w:64,d:64,h:14+e.s[i]*72,m:["bad","sun","acc"][i],grow:1})); return {B:[cd,...B],L:[under(cd,"선택자"),...B.map((b,i)=>(i%2?under:above)(b,`${["a 아이디","b 클래스","c 태그"][i]} ${e.s[i]}`,{tone:e.s[i]?"sun":"mute"}))],V:[[250,0,175]]}; }},
      {n:"점수 겨루기",k:"직접 해보기",h:"어느 규칙이 이길까요? 직접 가려 봐요",
       b:`<p>두 규칙이 같은 요소에 색을 입히려 해요. 점수 <b>(a, b, c)</b>를 비교해 이기는 쪽을 골라 보세요.</p>`,
       c:S=>{ const d=DUEL[S.du], ok=S.pick===d.win; return ctl(picks("대결 고르기","du",["1번","2번","3번","4번"],S.du)+GAP+picks("어느 쪽이 이길까요?","pick",[`왼쪽 ${d.a}`,`오른쪽 ${d.b}`],S.pick))+`<p>${S.pick<0?`왼쪽 <b>${d.a}</b> vs 오른쪽 <b>${d.b}</b>. 먼저 머릿속으로 점수를 세어 보세요.`:`${ok?"<b>맞아요!</b> ":"<b>아쉬워요.</b> "}${d.why}`}</p>`; },
       scene:S=>{
         const d=DUEL[S.du], rev=S.pick>=0, wL=rev&&d.win===0, wR=rev&&d.win===1;
         const Lc=part("browser1Code","dl",-225,0,{kind:"css",m:wL?"green":"navy",badge:d.a,fs:12}), Rc=part("browser1Code","dr",225,0,{kind:"css",m:wR?"green":"acc",badge:d.b,fs:12}), nd=part("browser1Node","dn",0,0,{w:98,d:62,h:46,m:rev?"sun":"white",text:"요소",swatch:rev?(d.win?d.cb:d.ca):"#adb4bd"});
         return {B:[Lc,nd,Rc],L:[above(Lc,rev?fmt(d.sa):"왼쪽 후보",{tone:wL?"ok":"mute"}),above(Rc,rev?fmt(d.sb):"오른쪽 후보",{tone:wR?"ok":"mute"}),under(nd,rev?(d.win?d.b+" 승!":d.a+" 승!"):"누가 이길까?",{tone:rev?"sun":"mute"})],W:[{...link(Lc,nd),flow:wL?go2(1.1,"green",2):null},{...link(Rc,nd),flow:wR?go2(1.1,"green",2):null}]};
       }},
      {n:"같은 점수면",k:"직접 해보기",h:"점수가 같으면 나중 것이 이겨요",
       b:`<p><code>&lt;p class="lead notice"&gt;</code>에 둘 다 (0, 1, 0) 동점 규칙이 닿았어요. 이때는 <b>아래 줄</b>이 이겨요.</p>`,
       c:S=>ctl(picks("CSS 작성 순서","ord",[".notice → .lead",".lead → .notice"],S.ord))+`<p>나중에 적힌 <b>${S.ord?".notice (파랑)":".lead (빨강)"}</b>이 이겼어요. HTML class 순서는 상관없어요.</p>`,
       r:`CSS 파일이 여러 개여도 HTML에서 아래에 불러온 파일이 나중 것으로 쳐요.`,
       scene:S=>{
         const yRed=S.ord?-85:85, yBlue=S.ord?85:-85;
         const r=part("browser1Code","cr",-210,yRed,{kind:"css",m:"bad",w:102,h:76,badge:".lead 빨강",fs:11}), b=part("browser1Code","cb",-210,yBlue,{kind:"css",m:"acc",w:102,h:76,badge:".notice 파랑",fs:11}), nd=part("browser1Node","nd",175,0,{w:116,d:68,h:50,m:S.ord?"acc":"bad",text:"<p>",sub:".lead.notice",swatch:S.ord?"#2867b8":"#b4412f"});
         return {B:[r,b,nd],L:[above(S.ord?r:b,"1번째 줄 (덮임)",{tone:"mute"}),under(S.ord?b:r,"2번째 줄 (승자)",{tone:"sun"}),above(nd,S.ord?"파랑 적용":"빨강 적용",{tone:"sun"})],W:[link(r,nd,{at:-20,flow:S.ord?null:go2(1.1,"bad",2)}),link(b,nd,{at:-20,flow:S.ord?go2(1.1,"acc",2):null})]};
       }},
      {n:"!important",k:"직접 해보기",h:"비상 단추 !important와 그 부작용",
       b:`<p>값 뒤에 <b>!important</b>를 붙이면 점수 싸움을 건너뛰고 이겨요. 하지만 남발하면 서로 더 센 비상 단추를 붙이게 돼요.</p>`,
       c:S=>ctl(picks("상황 바꾸기","imp",["보통 상태",".btn에 !important","#ok에도 !important"],S.imp))+`<p>${["#ok (1,0,0)가 .btn (0,1,0)을 정상적으로 이겨요.","점수가 낮은 .btn이 !important 하나로 #ok를 뒤집었어요.","둘 다 !important가 붙으면 다시 점수로 겨뤄요. 고치기 아주 괴로워져요."][S.imp]}</p>`,
       r:`!important는 꼭 필요한 예외나 외부 도구를 덮어쓸 때만 아주 드물게 써요.`,
       scene:S=>{
         const c1=part("browser1Code","c1",-220,-80,{kind:"css",m:S.imp===2?"bad":"acc",w:104,h:82,badge:S.imp===2?"#ok !imp":"#ok",fs:12}), c2=part("browser1Code","c2",-220,90,{kind:"css",m:S.imp>=1?"sun":"navy",w:104,h:82,badge:S.imp>=1?".btn !imp":".btn",fs:12}), pg=part("browser1Page","pg",200,0,{btnBg:S.imp===1?"#eeb04a":"#4f56c9"});
         return {B:[c1,c2,pg],L:[above(c1,"(1,0,0)"+(S.imp===2?" + !":""),{tone:S.imp!==1?"sun":"mute"}),under(c2,"(0,1,0)"+(S.imp>=1?" + !":""),{tone:S.imp===1?"sun":"mute"}),under(pg,S.imp===1?"노랑 승 (역전)":"파랑 승")],W:[{...link(c1,pg,{at:-20}),flow:S.imp!==1?go2(1.2,"acc",2):null},{...link(c2,pg,{at:-20}),flow:S.imp===1?go2(1.2,"sun",2):null}]};
       }},
      {n:"인라인 스타일",k:"직접 해보기",h:"태그 안에 직접 적은 스타일이 아주 세요",
       b:`<p>HTML 태그에 <code>style="background:초록"</code>처럼 직접 적은 <b>인라인 스타일</b>은 어떤 아이디 선택자보다도 세요.</p>`,
       c:S=>ctl(picks("적용해 보기","inl",["외부 CSS #ok만","태그에 style 추가","외부 #ok + !important"],S.inl))+`<p>${["외부 스타일시트의 #ok가 버튼에 파랑을 입혀요.","인라인 style이 #ok (1,0,0)를 이기고 초록으로 덮어썼어요.","외부 CSS가 인라인을 덮어쓰려면 !important가 필요해요."][S.inl]}</p>`,
       r:`인라인 스타일은 재사용이 어렵고 덮어쓰기도 까다로워, 자바스크립트로 좌표를 실시간 조절할 때처럼 특별한 경우에만 써요.`,
       scene:S=>{
         const ex=part("browser1Code","ex",-230,40,{kind:"css",m:S.inl===2?"bad":"acc",badge:S.inl===2?"#ok !imp":"#ok"}), nd=part("browser1Node","nd",0,0,{w:108,d:62,h:46,m:S.inl===1?"green":S.inl===2?"bad":"acc",text:"<button>",sub:S.inl>=1?"style=초록":"#ok",swatch:["#4f56c9","#55a66d","#b4412f"][S.inl]}), pg=part("browser1Page","pg",230,0,{btnBg:["#4f56c9","#55a66d","#b4412f"][S.inl]});
         return {B:[ex,nd,pg],L:[under(ex,"외부 CSS"),above(nd,S.inl>=1?"인라인 붙음":"외부만",{tone:S.inl===1?"ok":"mute"}),under(pg,["파랑","초록(인라인)","빨강(!imp)"][S.inl])],W:[{...link(ex,nd),flow:S.inl!==1?go2(1.2,"acc",2):null},{...link(nd,pg),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"전쟁 피하기",k:"개념",h:"점수를 낮고 평평하게 유지해요",
       b:`<table class="calc"><tr><th></th><th>점수 전쟁</th><th>평평한 설계</th></tr><tr><td><b>선택자</b></td><td>#app ul li .btn</td><td>.btn / .btn-on</td></tr><tr><td><b>점수</b></td><td>(1, 1, 2) 들쭉날쭉</td><td>(0, 1, 0) 일정</td></tr><tr><td><b>고치기</b></td><td>!important가 늘어남</td><td>나중에 적기만 하면 됨</td></tr></table><p>아이디와 깊은 중첩 대신 <b>짧은 클래스 하나</b>로 맞추면 충돌을 쉽게 예측할 수 있어요.</p>`,
       scene:()=>{
         const bad=seq(3,i=>part("bar","bd"+i,-240+i*76,0,{w:46,d:54,h:70+i*56,m:"bad"})), good=seq(3,i=>part("bar","gd"+i,85+i*76,0,{w:46,d:54,h:52,m:"green"}));
         return {B:[...bad,...good],L:[above(bad[2],"점수 전쟁 (높아짐)",{tone:"bad"}),above(good[1],"평평한 클래스 (0,1,0)",{tone:"ok"})],V:[[0,0,195]]};
       }}
    ]};
})();

const INHERIT=(()=>{
  const PR=[
    {name:"color: 남색",inh:1,col:"#2867b8",note:"글자색은 부모에서 자식으로 자연스럽게 물려받아요."},
    {name:"font-size: 18px",inh:1,col:"#4f56c9",note:"글자 크기도 물려받아 문단과 목록이 함께 커져요."},
    {name:"border: 2px 선",inh:0,col:"#b4412f",note:"테두리는 물려받지 않아요. 받으면 모든 글자마다 상자가 생겨요."},
    {name:"padding: 16px",inh:0,col:"#cf8a24",note:"안쪽 여백도 상자 고유 속성이라 자식에게 내려가지 않아요."}
  ];
  const QS=[
    {prop:"font-weight (글자 굵기)",ans:1,why:"글자 모양 속성이라 부모에서 자식으로 물려받아요."},
    {prop:"padding (안쪽 여백)",ans:0,why:"상자 크기와 여백 속성은 물려받지 않아요."},
    {prop:"text-align (글자 정렬)",ans:1,why:"가운데·오른쪽 정렬 같은 글자 배치는 자식에게 내려가요."},
    {prop:"border (테두리)",ans:0,why:"테두리는 그 요소 한 상자에만 그려지고 상속되지 않아요."}
  ];
  const U_OPT=["1.5rem","1.5em","150%"];
  const TH=[
    {name:"파랑",hex:"#2867b8",m:"acc"},
    {name:"초록",hex:"#2f7d46",m:"green"},
    {name:"장미",hex:"#b83a5e",m:"bad"}
  ];
  const VP=[
    {name:"휴대폰",w:390,h:844,art:"phone"},
    {name:"태블릿",w:768,h:1024,art:"laptop"},
    {name:"노트북",w:1280,h:720,art:"monitor"}
  ];
  return {id:"inherit",title:"물려받는 값과 계산되는 값",sub:"부모의 스타일이 내려가는 규칙과 상대 단위가 px로 바뀌는 계산을 배워요.",legend:EX,key:"상속 inherit 초기값 계산된 값 em rem % px CSS 변수 var 뷰포트 vw vh",
    init:()=>({step:0,pr:0,qi:0,ans:[-1,-1,-1,-1],bc:1,pb:0,pm:20,un:0,th:0,vp:0,vw:50}),
    enter:S=>{ S.ans=[-1,-1,-1,-1]; S.qi=0; },
    changed:(S,k)=>{ if(k==="pick") S.ans[S.qi]=S.pick; },
    goals:[["글자색과 테두리의 차이",0],["초기값과 계산된 값",2],["em·rem·%를 px로 계산",3],["CSS 변수와 뷰포트 단위",4],["최종 값이 정해지는 순서",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["body 속성",PR[S.pr].name,0],["자식에 상속",PR[S.pr].inh?"물려받아요":"안 받아요",1]];
      if(s===1){ const ok=QS.filter((q,i)=>S.ans[i]===q.ans).length; return [["문제",`${S.qi+1} / 4`,0],["맞힌 수",`${ok} / 4`,1]]; }
      if(s===2) return [["p의 color",S.bc?"남색 (상속)":"검정 (초기값)",1],["p의 border",S.pb?"2px (지정)":"none (초기값)",1]];
      if(s===3){ const px=S.un===0?16*1.5:S.pm*1.5; return [["html / 부모 ul",`16px / ${S.pm}px`,0],["li 최종 크기",`${num1(px)}px`,1]]; }
      if(s===4) return [["--brand",TH[S.th].hex,1],["적용된 곳","3요소 한꺼번에",0]];
      if(s===5){ const v=VP[S.vp]; return [["창 너비",`${v.w}px`,0],[`${S.vw}vw 계산값`,`${Math.round(v.w*S.vw/100)}px`,1]]; }
      return [["확정 단계","4단계",0],["최종 단위","px",1]];
    },
    steps:[
      {n:"상속 규칙",k:"직접 해보기",h:"글자색은 내려가고 테두리는 안 내려가요",
       b:`<p><code>&lt;body&gt;</code>에 지정한 스타일 중 글자 관련 값은 자식에게 <b>상속</b>돼요. 반대로 상자 크기와 테두리는 내려가지 않아요.</p>`,
       c:S=>ctl(picks("body에 줄 속성","pr",PR.map(x=>x.name),S.pr))+`<p>${PR[S.pr].note}</p>`,
       r:`안 물려받는 속성이라도 값에 inherit이라고 직접 적으면 부모 값을 억지로 물려받게 할 수 있어요.`,
       scene:S=>{
         const p=PR[S.pr], bd=part("browser1Node","bd",-220,0,{w:102,d:62,h:48,m:p.inh?"acc":"bad",text:"<body>",swatch:p.col});
         const cs=["<h1>","<p>","<ul>"].map((t,i)=>part("browser1Node","ch"+i,120,(i-1)*125,{w:92,d:54,h:40,m:p.inh?"sun":"white",text:t,swatch:p.inh?p.col:"#cbd5e1"}));
         return {B:[bd,...cs],W:cs.map(c=>({...link(bd,c,{at:-40}),tone:p.inh?"road":"cut",flow:p.inh?go2(1.2,"sun",1):null})),L:[above(bd,p.name,{tone:"sun"}),under(cs[2],p.inh?"모두 물려받음":"자식은 그대로",{tone:p.inh?"ok":"bad"})]};
       }},
      {n:"직접 고르기",k:"직접 해보기",h:"어느 속성이 자식에게 내려갈까요?",
       b:`<p>속성 네 가지를 보고 부모에서 자식으로 <b>물려받는지</b> 직접 가려 보세요.</p>`,
       c:S=>{
         const q=QS[S.qi], a=S.ans[S.qi];
         return ctl(picks("속성","qi",["1번","2번","3번","4번"],S.qi)+picks("자식에게 내려갈까요?","pick",["안 받아요","물려받아요"],a))+`<p><b>${q.prop}</b>: ${a<0?"위에서 답을 골라 보세요.":`${a===q.ans?"<b>맞아요!</b> ":"<b>아쉬워요.</b> "}${q.why}`}</p>`;
       },
       scene:S=>{
         const q=QS[S.qi], a=S.ans[S.qi], ok=a===q.ans, rev=a>=0;
         const par=part("browser1Node","pa",-195,0,{w:96,d:60,h:46,m:"acc",text:"<body>"}), pk=part("pack","pk",0,0,{w:116,d:44,h:34,m:rev?(ok?"green":"bad"):"sun",text:q.prop.split(" ")[0],fs:11}), ch=part("browser1Node","ch",195,0,{w:96,d:60,h:46,m:rev&&q.ans?"sun":"white",text:"<p>"});
         return {B:[par,pk,ch],W:[link(par,pk),{...link(pk,ch),tone:rev?(q.ans?"road":"cut"):"road",flow:rev&&q.ans?go2(1.1,"green",2):null}],L:[under(par,"부모"),above(pk,rev?(q.ans?"상속됨":"상속 안 됨"):"내려갈까?",{tone:rev?(ok?"ok":"bad"):"sun"}),under(ch,"자식")]};
       }},
      {n:"초기값",k:"직접 해보기",h:"안 적으면 기본 초기값을 써요",
       b:`<p>내 규칙도 상속값도 없으면 CSS 규격의 <b>초기값</b>을 써요.</p>`,
       c:S=>ctl(picks("body color","bc",["안 적음","남색"],S.bc)+picks("p border","pb",["안 적음","2px 선"],S.pb))+`<p>color는 <b>${S.bc?"부모 상속":"초기값 검정"}</b>, border는 <b>${S.pb?"지정한 2px":"초기값 none"}</b>이에요.</p>`,
       r:`모든 속성에는 초기값이 있어, 하나만 적어도 나머지가 자동으로 채워져요.`,
       scene:S=>{
         const d1=part("browser1Node","d1",-225,-105,{w:96,d:52,h:40,m:S.bc?"acc":"off",text:"부모 color",fs:11}), d2=part("browser1Code","d2",-225,0,{kind:"css",w:96,h:74,m:S.pb?"sun":"off",badge:"p border",fs:11}), d3=part("drawers","d3",-225,115,{w:96,d:52,h:74,r:3,c:2,open:!S.bc||!S.pb?1:-1}), tg=part("browser1Node","tg",175,0,{w:116,d:66,h:50,m:"white",text:"<p>",swatch:S.bc?"#2867b8":"#23211d"});
         return {B:[d1,d2,d3,tg],L:[above(d1,"상속 후보",{tone:S.bc?"sun":"mute"}),under(d3,"초기값 서랍",{tone:!S.bc||!S.pb?"sun":"mute"}),above(tg,`color:${S.bc?"남색":"초기"} / border:${S.pb?"2px":"none"}`)],W:[{...link(d1,tg,{at:-25}),flow:S.bc?go2(1.3,"acc",1):null},{...link(d2,tg,{at:-25}),flow:S.pb?go2(1.3,"sun",1):null},{...link(d3,tg,{at:-25}),flow:!S.bc||!S.pb?go2(1.5,"green",1):null}]};
       }},
      {n:"단위 계산",k:"직접 해보기",h:"em·rem·%를 실제 px로 바꿔 봐요",legend:SIM,
       b:`<p><code>html</code>이 16px일 때, <b>rem</b>은 html 기준, <b>em·%</b>는 바로 위 부모 기준이에요.</p>`,
       c:S=>{
         const px=S.un===0?16*1.5:S.pm*1.5;
         return ctl(range("부모 ul 글자 크기","pm",S.pm,12,28,4,S.pm+"px","12px","28px")+picks("li에 적은 단위","un",U_OPT,S.un))+`<p>${S.un===0?`16px × 1.5 = <b>${num1(px)}px</b>. 부모가 바뀌어도 그대로예요.`:`부모 ${S.pm}px × 1.5 = <b>${num1(px)}px</b>. 중첩되면 계속 곱해져요.`}</p>`;
       },
       r:`글자 크기에는 예측하기 쉬운 rem을, 버튼 여백에는 em을 자주 써요.`,
       scene:S=>{
         const px=S.un===0?16*1.5:S.pm*1.5;
         const B=[["html",16,"navy"],["부모 ul",S.pm,"acc"],["자식 li",px,"sun"]].map(([t,v,m],i)=>({...part("bar","u"+i,-170+i*170,0,{w:72,d:64,h:Math.max(12,v*3.6),m,grow:1}),t,v}));
         return {B,L:B.map((b,i)=>above(b,`${b.t} ${num1(b.v)}px`,{tone:i===2?"sun":"mute"})),V:[[0,0,220]]};
       }},
      {n:"CSS 변수",k:"직접 해보기",h:"이름 붙인 변수 하나로 색을 통일해요",
       b:`<p><code>--brand</code>처럼 이름표를 붙인 <b>CSS 변수</b>를 <code>:root</code>에 두면, 자식 요소들이 물려받아 <code>var(--brand)</code>로 꺼내 써요.</p>`,
       c:S=>ctl(picks("--brand 색 고르기","th",TH.map(x=>x.name),S.th))+`<p>변수 값 하나를 <b>${TH[S.th].hex}</b>로 바꿨더니 제목·목록·버튼 세 곳이 한꺼번에 바뀌었어요.</p>`,
       r:`다크 모드처럼 화면 전체 색을 한 번에 바꾸는 기능은 대부분 이 CSS 변수로 만들어요.`,
       scene:S=>{
         const t=TH[S.th], rt=part("chip","rt",-235,0,{m:t.m,text:"--brand",fs:13});
         const ns=["<h1>","<ul>","<button>"].map((k,i)=>part("browser1Node","vn"+i,-15,(i-1)*105,{w:88,d:50,h:36,m:"white",text:k,swatch:t.hex}));
         const pg=part("browser1Page","pg",230,0,{titleCol:t.hex,ulCol:t.hex,btnBg:t.hex});
         return {B:[rt,...ns,pg],L:[above(rt,t.hex,{tone:"sun"}),under(pg,"테마 한 번에 변경")],W:[...ns.map(n=>({...link(rt,n,{at:-130}),flow:go2(1.2,"sun",1)})),...ns.map(n=>link(n,pg,{at:110}))]};
       }},
      {n:"화면 단위",k:"직접 해보기",h:"vw와 vh는 브라우저 창 크기를 따라가요",legend:SIM,
       b:`<p><b>1vw</b>는 브라우저 창 너비의 1%, <b>1vh</b>는 창 높이의 1%예요. 기기가 바뀌면 실제 px도 따라 계산돼요.</p>`,
       c:S=>{ const v=VP[S.vp], pxW=Math.round(v.w*S.vw/100), pxH=Math.round(v.h*.5); return ctl(picks("기기 화면","vp",VP.map(x=>x.name),S.vp)+range("상자 너비","vw",S.vw,20,90,10,S.vw+"vw","20vw","90vw"))+`<p>${v.w}px × ${S.vw}% = <b>${pxW}px</b>예요. 참고로 50vh는 창 높이의 절반인 ${pxH}px예요.</p>`; },
       r:`모바일 브라우저에서는 주소창이 접혔다 펴질 때 창 높이가 변해서, 새 단위 dvh를 쓰기도 해요.`,
       scene:S=>{
         const v=VP[S.vp], pxW=Math.round(v.w*S.vw/100);
         const dv=part(v.art,"dv"+S.vp,-205,0,{icon:"globe"});
         const bx=part("bar","bx",125,0,{w:Math.max(40,pxW/6.5),d:74,h:48,m:"sun",grow:1});
         return {B:[dv,bx],L:[under({...dv,id:"dv"},`${v.name} ${v.w}×${v.h}`),above(bx,`${S.vw}vw = ${pxW}px`,{tone:"sun"})],W:[{...link(dv,bx),flow:go2(1.3,"sun",2)}],V:[[220,0,70]]};
       }},
      {n:"확정 순서",k:"개념",h:"최종 사용값이 정해지는 네 단계",
       b:`<p>CSS 값은 한 번에 정해지지 않아요. <b>선언된 값 → 지정된 값(충돌·상속·초기값) → 계산된 값(rem·변수) → 사용된 값(%·vw)</b> 순으로 좁혀져요.</p><p>이렇게 모든 속성이 최종 px와 색으로 정리되어야 비로소 그릴 준비가 끝나요.</p>`,
       r:`자바스크립트 getComputedStyle()로 읽는 값은 대개 계산된 값이나 사용된 px 값이에요.`,
       scene:()=>{
         const s1=part("browser1Code","s1",-265,0,{kind:"css",w:84,h:88,badge:"1.5em"}), s2=part("chip","s2",-90,0,{w:76,d:76,m:"acc",icon:"split"}), s3=part("chip","s3",90,0,{w:76,d:76,m:"sun",text:"px",fs:20}), s4=part("browser1Page","s4",265,0,{w:104,h:112});
         return {B:[s1,s2,s3,s4],L:[under(s1,"1. 선언값"),above(s2,"2. 충돌·상속"),under(s3,"3. 단위 계산",{tone:"sun"}),above(s4,"4. 최종 사용값",{tone:"ok"})],W:[{...link(s1,s2),flow:go2(1.2)},{...link(s2,s3),flow:go2(1.2,"sun",2)},{...link(s3,s4),flow:go2(1.2,"green",2)}]};
       }}
    ]};
})();

const RENDERTREE=(()=>{
  const DN=[
    {name:"모두 보이기",drop:0,cnt:5,note:"화면에 보이는 5개 구역이 모두 렌더 나무에 들어가요."},
    {name:"첫째 문단 숨기기",drop:1,cnt:4,note:"p.lead에 display:none을 주면 렌더 나무에서 빠지고 아래 요소가 올라와요."},
    {name:"목록 통째 숨기기",drop:2,cnt:4,note:"부모 ul에 display:none을 주면 자식 li들까지 함께 빠져요."}
  ];
  const HM=[
    {name:"보이기",tree:"들어감",space:"자리 차지",note:"평소처럼 렌더 나무에 들어가고 화면에 그려져요."},
    {name:"display: none",tree:"아예 빠짐",space:"자리 0px",note:"렌더 나무에 없어서 자리를 안 차지해요. 아래 문단이 바로 올라와요."},
    {name:"visibility: hidden",tree:"들어감",space:"자리 유지",note:"투명하게 안 칠할 뿐 렌더 나무에 남아 빈 자리가 그대로 남아요."}
  ];
  const BLK=[
    {name:"일반 print.css",blk:1,t:320,note:"media 표시가 없어 화면용인 줄 알고 다 받을 때까지 그리기를 멈춰요."},
    {name:'media="print"',blk:0,t:120,note:"인쇄할 때만 쓰는 파일이라 뒤에서 받고, 화면 그리기를 막지 않아요."},
    {name:"큰 화면용 (모바일)",blk:0,t:120,note:"min-width:1200px는 모바일(390px)에 안 맞아 그리기를 막지 않아요."}
  ];
  return {id:"render-tree",title:"그릴 나무 만들기",sub:"DOM과 CSS 규칙을 합쳐 화면에 실제로 그릴 요소만 추려 내요.",legend:EX,key:"렌더 나무 CSSOM display:none visibility:hidden 가상 요소 before 차단 CSS",
    init:()=>({step:0,dn:1,hm:2,bf:1,af:0,ct:220,bk:1}),
    goals:[["DOM과 CSSOM 합치기",0],["display:none과 visibility:hidden",1],["가상 요소(::before) 붙이기",3],["그림을 막는 CSS",4],["1장 전체 흐름 정리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["DOM","전체 요소",0],["렌더 나무","보일 요소 + 스타일",1]];
      if(s===1) return [["DOM 구역","5개 (그대로)",0],["렌더 나무",`${DN[S.dn].cnt}개`,1]];
      if(s===2) return [["렌더 나무",HM[S.hm].tree,1],["화면 자리",HM[S.hm].space,1]];
      if(s===3){ const add=S.bf+S.af; return [["DOM 노드","변화 없음",0],["렌더 나무 추가",`+${add}개`,1]]; }
      if(s===4) return [["HTML / CSS",`120ms / ${S.ct}ms`,0],["첫 그림 시작",`${Math.max(120,S.ct)}ms`,1]];
      if(s===5) return [["그리기 차단",BLK[S.bk].blk?"막아요":"안 막아요",1],["첫 그림 시점",BLK[S.bk].t+"ms",1]];
      return [["1장 완성","렌더 나무 준비 끝",1],["다음 장","자리 잡고 칠하기",0]];
    },
    steps:[
      {n:"둘을 합쳐요",k:"개념",h:"DOM과 CSSOM을 합쳐 렌더 나무를 만들어요",
       b:`<p>CSS도 읽어서 <b>CSSOM</b>이라는 규칙 나무를 만들어요. 브라우저는 DOM에서 <code>&lt;head&gt;</code>처럼 안 보이는 것을 빼고 스타일을 합쳐 <b>렌더 나무</b>를 만들어요.</p><p>이제 각 노드는 "무엇을 어떤 색·크기로 그릴지" 모두 알고 있어요.</p>`,
       r:`&lt;meta&gt;, &lt;title&gt;, &lt;script&gt; 같은 요소는 DOM에는 있지만 화면에 그리지 않아 렌더 나무에 들어가지 않아요.`,
       scene:()=>{
         const dm=part("browser1Node","dm",-235,-85,{w:102,d:62,h:48,m:"acc",text:"DOM",sub:"요소 구조"}), cs=part("browser1Code","cs",-235,85,{kind:"css",w:96,h:84,badge:"CSSOM"}), mg=part("chip","mg",-15,0,{m:"sun",icon:"split"}), rn=part("browser1Node","rn",210,0,{w:116,d:68,h:52,m:"green",text:"렌더 나무",swatch:"#2867b8"});
         return {B:[dm,cs,mg,rn],L:[above(dm,"1. DOM 나무"),under(cs,"2. CSSOM 규칙"),above(rn,"3. 그릴 나무 완성",{tone:"ok"})],W:[{...link(dm,mg,{at:-125}),flow:go2(1.3,"acc",1)},{...link(cs,mg,{at:-125}),flow:go2(1.3,"sun",1)},{...link(mg,rn),flow:go2(1.3,"green",2)}]};
       }},
      {n:"display:none",k:"직접 해보기",h:"display:none은 나무에서 아예 빠져요",
       b:`<p><b>display: none</b>을 주면 요소는 DOM에는 남지만, 렌더 나무에서는 자식까지 통째로 빠져 버려요.</p>`,
       c:S=>ctl(picks("어디를 숨길까요?","dn",DN.map(x=>x.name),S.dn))+`<p>${DN[S.dn].note}</p>`,
       r:`DOM에는 살아 있어서 자바스크립트로 다시 꺼내거나 display 값을 바꿔 언제든 되살릴 수 있어요.`,
       scene:S=>{
         const d=S.dn, dm=part("browser1Node","dm",-240,0,{w:104,d:60,h:46,m:"acc",text:"DOM (5개)"}), items=[["<h1>",0],["<p.lead>",d===1],["<p>",0],["<ul>",d===2],["<button>",0]];
         const ns=items.filter(x=>!x[1]).map(([t],i)=>part("browser1Node","rn"+i,-10,-120+i*66,{w:84,d:44,h:30,m:"green",text:t,fs:11}));
         const pg=part("browser1Page","pg",230,0,{hideMode:d===1?1:0,hideUl:d===2?1:0});
         return {B:[dm,...ns,pg],L:[under(dm,"DOM은 그대로"),above(ns[0],`렌더 나무 ${ns.length}개`,{tone:"ok"}),under(pg,d?"아래가 위로 당겨짐":"모두 표시")],W:[link(dm,ns[1]||ns[0],{at:-130}),link(ns[1]||ns[0],pg,{at:115})],V:[[0,-140,40],[0,150,40]]};
       }},
      {n:"자리 남기기",k:"직접 해보기",h:"visibility:hidden은 자리는 남아요",
       b:`<p>화면에 안 보이게 하는 방법은 둘이에요. <b>display: none</b>과 <b>visibility: hidden</b>의 차이를 직접 비교해 봐요.</p>`,
       c:S=>ctl(picks("첫째 문단(p.lead) 설정","hm",HM.map(x=>x.name),S.hm))+`<p>${HM[S.hm].note}</p>`,
       r:`버튼이나 문구가 잠깐 사라질 때 화면이 덜컥 흔들리지 않게 하려면 visibility: hidden이나 opacity: 0을 써요.`,
       scene:S=>{
         const nd=S.hm===1?part("pack","ms",-165,0,{w:92,d:50,h:32,m:"bad",text:"제외됨",fs:13}):part("browser1Node","nd",-165,0,{w:106,d:60,h:46,m:S.hm===0?"sun":"white",ghost:S.hm===2?1:0,text:"<p.lead>",swatch:"#b4412f"});
         const pg=part("browser1Page","pg",165,0,{hideMode:S.hm});
         return {B:[nd,pg],L:[above(nd,HM[S.hm].tree,{tone:S.hm===1?"bad":S.hm===2?"sun":"ok"}),under(pg,HM[S.hm].space,{tone:S.hm===2?"sun":"mute"})],W:[{...link(nd,pg),tone:S.hm===1?"cut":"road",flow:S.hm===1?null:go2(1.3,"sun",1)}]};
       }},
      {n:"가상 요소",k:"직접 해보기",h:"HTML에 없어도 ::before로 그려요",
       b:`<p>CSS <b>::before</b>와 <b>::after</b>로 HTML에 없는 장식을 렌더 나무에 끼워 넣어요.</p>`,
       c:S=>ctl(picks("제목 앞 ★ (::before)","bf",["끄기","켜기"],S.bf)+picks("버튼 뒤 → (::after)","af",["끄기","켜기"],S.af))+`<p>${S.bf||S.af?`DOM은 그대로지만 렌더 나무에 가상 요소 <b>${S.bf+S.af}개</b>가 붙었어요.`:"가상 요소를 켜서 HTML을 안 건드리고 장식을 붙여 보세요."}</p>`,
       r:`content 속성이 있어야 만들어져요. 아이콘이나 따옴표를 붙일 때 자주 써요.`,
       scene:S=>{
         const dm=part("browser1Node","dm",-225,-70,{w:98,d:58,h:44,m:"acc",text:"<h1> + <btn>",fs:11}), cs=part("browser1Code","cs",-225,85,{kind:"css",w:96,h:80,badge:"::before",fs:12}), ex=S.bf||S.af?[part("pack","ps",0,0,{w:84,d:44,h:34,m:"sun",text:(S.bf?"★ ":"")+(S.af?"→":""),fs:16})]:[], pg=part("browser1Page","pg",225,0,{beforeOn:S.bf,afterOn:S.af});
         return {B:[dm,cs,...ex,pg],L:[above(dm,"원래 DOM"),under(cs,"CSS 가상 요소"),...(ex.length?[above(ex[0],"렌더 나무에 추가",{tone:"sun"})]:[]),under(pg,"화면 결과")],W:[link(dm,pg,{at:-20}),{...link(cs,pg,{at:-20}),flow:S.bf||S.af?go2(1.2,"sun",2):null}]};
       }},
      {n:"다 읽어야 그려요",k:"직접 해보기",h:"CSS가 올 때까지 첫 그림을 기다려요",legend:"HTML 읽기는 120ms에 끝난다고 보고 계산했어요.",
       b:`<p>HTML을 먼저 다 읽어도 <b>CSSOM이 완성될 때까지</b> 브라우저는 첫 화면을 그리지 않고 기다려요.</p>`,
       c:S=>{ const wait=Math.max(0,S.ct-120); return ctl(range("CSS 파일 도착 시간","ct",S.ct,40,400,20,S.ct+"ms","빠름 40ms","느림 400ms"))+`<p>첫 그림 시작: <b>${Math.max(120,S.ct)}ms</b>. ${wait?`HTML은 이미 끝났는데 CSS를 <b>${wait}ms</b> 더 기다렸어요.`:`CSS가 HTML보다 빨리 와서 바로 그릴 수 있어요.`}</p>`; },
       r:`CSS 없이 먼저 그리면 꾸밈 없는 글자가 잠깐 떴다 확 바뀌어요. 그래서 브라우저는 CSS를 그리기 차단 자원으로 다뤄요.`,
       scene:S=>{
         const b1=part("bar","ht",-180,-65,{w:90,d:46,h:54,m:"acc"}), b2=part("bar","cs",-180,75,{w:90,d:46,h:Math.max(18,S.ct*.45),m:S.ct>120?"bad":"green",grow:1}), ck=part("clock","ck",15,0,{t:Math.min(.95,Math.max(120,S.ct)/420),st:S.ct>240?"bad":"ok"}), pg=part("browser1Page","pg",225,0,{wait:S.ct>240?1:0});
         return {B:[b1,b2,ck,pg],L:[above(b1,"HTML 120ms"),under(b2,`CSS ${S.ct}ms`,{tone:S.ct>120?"bad":"ok"}),above(ck,`${Math.max(120,S.ct)}ms에 시작`,{tone:"sun"}),under(pg,S.ct>240?"늦게 뜸":"바로 뜸")],W:[link(b1,ck,{at:-85}),link(b2,ck,{at:-85}),{...link(ck,pg),flow:go2(1.2,"sun",1)}],V:[[-180,75,195]]};
       }},
      {n:"막는 CSS",k:"직접 해보기",h:"인쇄용 CSS는 화면 그리기를 안 막아요",
       b:`<p>CSS 파일에 <b>media</b> 조건을 붙이면, 지금 기기에 안 맞는 파일은 화면 그리기를 막지 않고 뒤에서 천천히 받아요.</p>`,
       c:S=>ctl(picks("추가 CSS 불러오기","bk",BLK.map(x=>x.name),S.bk))+`<p>첫 그림 시점: <b>${BLK[S.bk].t}ms</b>. ${BLK[S.bk].note}</p>`,
       r:`필수 CSS만 작게 먼저 보내고, 인쇄용·큰 화면용 CSS에 media 속성을 달면 첫 화면이 훨씬 빨라져요.`,
       scene:S=>{
         const blk=BLK[S.bk].blk, c1=part("browser1Code","c1",-230,-80,{kind:"css",w:96,h:80,badge:"기본 120ms"}), c2=part("browser1Code","c2",-230,85,{kind:"css",w:96,h:80,m:blk?"bad":"steel",badge:S.bk===0?"print.css":S.bk===1?"media=print":"1200px용",fs:11}), br=part("breaker","br",-15,0,{open:blk?1:0}), pg=part("browser1Page","pg",220,0,{wait:blk?1:0});
         return {B:[c1,c2,br,pg],L:[above(c1,"기본 CSS"),under(c2,"추가 CSS 320ms",{tone:blk?"bad":"mute"}),above(br,blk?"화면 그리기 차단":"차단 안 함",{tone:blk?"bad":"ok"}),under(pg,BLK[S.bk].t+"ms")],W:[link(c1,br,{at:-125}),{...link(c2,br,{at:-125}),tone:blk?"bad":"road"},{...link(br,pg),tone:blk?"cut":"road",flow:blk?null:go2(1.2,"green",2)}]};
       }},
      {n:"1장 정리",k:"개념",h:"글자가 그릴 나무가 되기까지",
       b:`<p>지금까지 1장의 흐름이에요. <b>HTML 글자 → 토큰 → DOM 나무</b>, 그리고 <b>CSS 선택자·충돌·상속 → CSSOM</b>을 합쳐 <b>렌더 나무</b>를 완성했어요.</p><p>다음 2장에서는 이 렌더 나무의 상자 크기와 자리를 계산하고 화면에 칠해요.</p>`,
       r:`렌더 나무까지는 "무엇을 어떤 스타일로 그릴지" 정하는 단계예요. 아직 화면의 정확한 x, y 좌표는 2장에서 잡아요.`,
       scene:()=>{
         const s1=part("browser1Code","s1",-280,-65,{kind:"html",w:82,h:82}), s2=part("browser1Code","s2",-280,75,{kind:"css",w:82,h:82}), s3=part("browser1Node","s3",-95,0,{w:90,d:54,h:44,m:"acc",text:"DOM+CSS"}), s4=part("browser1Node","s4",95,0,{w:94,d:56,h:46,m:"green",text:"렌더 나무",swatch:"#4f56c9"}), s5=part("browser1Page","s5",280,0,{w:102,h:112});
         return {B:[s1,s2,s3,s4,s5],L:[above(s1,"HTML · CSS"),under(s3,"파싱·규칙 계산"),above(s4,"렌더 나무",{tone:"ok"}),under(s5,"2장에서 그리기",{tone:"sun"})],W:[link(s1,s3,{at:-190}),link(s2,s3,{at:-190}),{...link(s3,s4),flow:go2(1.2,"sun",2)},{...link(s4,s5),flow:go2(1.2,"green",2)}]};
       }}
    ]};
})();
