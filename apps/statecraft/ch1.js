"use strict";
/* ═════════ 1장 전용 실물 부품 (이름은 statecraft1로 시작) ═════════ */
{
  const STONE=["#64626c","#45444d","#2e2d34"], SAND=["#e9d7b3","#d3ba8c","#b49866"],
        WATER_OK=["#74bce8","#3f90c7","#2c6f9e"], WATER_LOW=["#c7b07b","#a48952","#826a3b"], WATER_HI=["#d98474","#b45444","#8c3a2d"],
        HOPAE_MAT=[["#fbf6e8","#ebe1c8","#cfc1a1"],["#c7a474","#a68150","#806035"],["#e4c394","#c9a26c","#a6804d"],["#9c734c","#7a5634","#593d22"],["#e89a8c","#c96b5c","#9c4a3d"]];

  // 돌비석(함무라비 법전): lit(0~3)째 조항 줄이 빛나고 code 글자를 새겨요
  ART.statecraft1Stele=(w,d,h,o)=>{
    const m=o.st==="off"?MAT.off:STONE, lit=o.lit??-1, rows=o.rows||4;
    let s=cube(0,0,0,w,d,12,MAT.steel)+cube(w*.07,d*.12,12,w*.86,d*.76,h-36,m);
    // 둥근 아치형 윗머리
    s+=cube(w*.13,d*.14,h-24,w*.74,d*.72,13,m)+cube(w*.23,d*.18,h-11,w*.54,d*.64,11,m);
    const Y=d*.88;
    // 상단 부조(왕과 신의 상징)
    s+=onF(w*.16,h-56,w*.68,30,Y,o.glow?"#e3c178":"#56545f",'class="k"');
    s+=ico("crown","F",w*.5,Y,h-41,18,o.glow?"#3b2a0e":"#cfd4dc",2);
    // 새겨진 조항 줄
    const topZ=h-64, botZ=18, step=(topZ-botZ)/rows;
    for(let i=0;i<rows;i++){
      const z=topZ-(i+1)*step+3, bh=step-5, hi=i===lit;
      s+=onF(w*.14,z,w*.72,bh,Y,hi?"var(--sun-l)":"#323139",'class="k"');
      const lc=hi?"#3a290b":"#9da3b0";
      s+=onF(w*.2,z+bh*.62,w*.56,bh*.14,Y,lc)+onF(w*.2,z+bh*.26,w*.42,bh*.14,Y,lc);
    }
    if(o.code) s+=word(o.code,"F",w*.5,Y,lit>=0?topZ-(lit+.5)*step:h-41,o.fs||12,lit>=0?"#23211d":"#f7f3e8");
    return s;
  };
  SIZE.statecraft1Stele=[88,48,154];

  // 나일로미터(수위 측정 시설): lvl(0~1)만큼 강물이 차고 눈금 기둥이 보여요
  ART.statecraft1Nilometer=(w,d,h,o)=>{
    const lv=Math.max(.08,Math.min(.95,o.lvl??.5)), wm=o.zone==="low"?WATER_LOW:o.zone==="high"?WATER_HI:WATER_OK;
    const wh=Math.round(lv*(h-28)), wt=10;
    // 바닥과 뒤쪽 돌벽(단면이 보이도록 앞·오른쪽을 열어 둠)
    let s=cube(0,0,0,w,d,12,SAND)+cube(0,0,12,w,wt,h-12,SAND)+cube(0,wt,12,wt,d-wt,h-12,SAND);
    // 뒤쪽 돌계단
    for(let i=0;i<4;i++) s+=cube(wt+i*14,wt,12+(3-i)*16,14,14,16,MAT.steel);
    // 강물 채우기
    s+=cube(wt,wt,12,w-wt-4,d-wt-4,wh,wm);
    // 물결 무늬
    s+=line([[wt+8,d*.45,12+wh],[w*.68,d*.45,12+wh]],"rgba(255,255,255,.55)",1.4)+line([[wt+16,d*.7,12+wh],[w*.78,d*.7,12+wh]],"rgba(255,255,255,.4)",1.2);
    // 가운데 눈금 돌기둥
    const px=w*.46, py=d*.44, pw=18, pd=18;
    s+=cube(px,py,12,pw,pd,h-14,MAT.white);
    for(let i=1;i<=7;i++){
      const tz=14+i*(h-26)/8, ideal=i===5;
      s+=onF(px+2,tz,pw-4,ideal?3:1.8,py+pd,ideal?"var(--sun-d)":"#475569");
    }
    // 현재 수위 표시선
    s+=onF(px-2,12+wh-1.5,pw+4,3.5,py+pd,o.zone==="high"?"var(--bad)":"#1e3a5f");
    if(o.mark) s+=word(o.mark,"F",w*.54,d-4,Math.min(h-18,Math.max(24,12+wh)),o.fs||14,"#fff");
    return s;
  };
  SIZE.statecraft1Nilometer=[112,92,136];

  // 호패(조선 신분패): rank(0~4 재료), tag1~tag3(새긴 글씨), seal(관인 도장)
  ART.statecraft1Hopae=(w,d,h,o)=>{
    const m=o.st==="off"?MAT.off:HOPAE_MAT[o.rank??2], dark=(o.rank??2)>=3, ink=dark?"#f7efe2":"#23211d", sub=dark?"#e3d3bc":"#594b36";
    // 윗끈
    let s=line([[w*.5,d*.5,h-4],[w*.5,d*.5,h+14],[w*.66,d*.5,h+10]],"#8b3a2b",2.4);
    // 본체와 둥근 윗머리
    s+=cube(0,d*.18,0,w,d*.64,h-16,m)+cube(w*.12,d*.18,h-16,w*.76,d*.64,12,m);
    const Y=d*.82;
    // 끈 구멍과 테두리 홈
    const [hx,hy]=P(w*.5,Y,h-10);
    s+=`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.2" style="fill:#23211d"/>`;
    s+=onF(w*.1,8,w*.8,h-32,Y,"rgba(255,255,255,.16)",'class="k"');
    if(o.tag1) s+=word(o.tag1,"F",w*.5,Y,h*.62,o.fs||15,ink);
    if(o.tag2) s+=word(o.tag2,"F",w*.5,Y,h*.42,11.5,sub);
    if(o.tag3) s+=word(o.tag3,"F",w*.5,Y,h*.26,10.5,sub);
    // 관청 낙인(붉은 도장)
    if(o.seal) s+=onF(w*.62,13,w*.22,15,Y,"#c93b2b",'class="k"')+onF(w*.66,16,w*.14,9,Y,"rgba(255,240,235,.45)");
    return s;
  };
  SIZE.statecraft1Hopae=[76,26,128];
}

/* ═════════ 1. 함무라비 법전 ═════════ */
const HAMMURABI=(()=>{
  const HOPS=[
    ["왕의 첫 명령","곡식 10말 배상","원래 규칙 그대로예요."],
    ["지방 관리","곡식 10말쯤 배상","‘쯤’이 붙어 기준이 흐려졌어요."],
    ["마을 어른","곡식 15말 배상","기억이 어긋나 양이 늘었어요."],
    ["고을 재판관","곡식 20말과 벌금","벌금이 덧붙어 뜻이 달라졌어요."],
    ["백성에게 전달","관리가 정한 대로","처음 규칙은 거의 사라졌어요."]
  ];
  const CLAUSES=[
    {nm:"집 붕괴",code:"229조",txt:"건축가가 지은 집이 무너져 집주인이 다치면 건축가가 책임을 져요.",opts:["건축 안전 지키기","세금 더 걷기","전쟁 준비"],ok:0,why:"부실 공사를 막고 사람 목숨을 지키려는 규정이었어요."},
    {nm:"둑 관리",code:"53조",txt:"둑을 게을리 관리해 이웃 밭에 물이 넘치면 곡식으로 갚아요.",opts:["강물 이름 정하기","농사 피해 배상","왕궁 장식"],ok:1,why:"함께 쓰는 물길을 지키고 이웃 농사를 보호하려는 뜻이에요."},
    {nm:"흉년 빚",code:"48조",txt:"홍수나 가뭄으로 농사를 망치면 그해 빚 이자를 면제해요.",opts:["상인 세금 늘리기","흉년 농민 보호","성벽 수리"],ok:1,why:"자연재해 때 농민이 무너지지 않게 완충 장치를 둔 거예요."},
    {nm:"거짓 증언",code:"3조",txt:"재판에서 거짓 증언을 하면 그 죄에 해당하는 벌을 받아요.",opts:["재판 공정성 지키기","군사 훈련","시장 열기"],ok:0,why:"거짓말로 억울한 사람이 생기지 않게 막으려 했어요."}
  ];
  const VICTIMS=[
    ["자유민(귀족)","같은 상해","자유민이 다른 자유민의 눈을 다치게 하면 똑같이 벌한다는 조항이 있어요."],
    ["반자유민(평민)","은으로 배상","신분이 낮은 자유민에게는 몸을 다치게 하는 대신 은으로 갚게 했어요."],
    ["노예","주인에게 배상","노예가 다치면 노예가 아니라 주인에게 몸값의 일부를 갚도록 적혔어요."]
  ];
  // 재판관 5명의 판결 편차 모의(시드 고정)
  const judge=memo((written,bias)=>{
    const r=rng(18+bias*7+written*31);
    return seq(5,()=>{
      const spread=written?Math.max(0,Math.round((r()-.5)*2)):Math.round((r()-.5)*bias*4);
      return Math.max(2,10+spread);
    });
  });

  return {
    id:"hammurabi",title:"함무라비 법전",sub:"법이 말로만 전해질 때와 돌에 새겨졌을 때 무엇이 달라질까요?",legend:EX,
    key:"함무라비 법전 바빌로니아 기원전 18세기 돌비석 성문법 눈에는 눈 신분 죄형법정주의",
    init:()=>({step:0,hop:0,cl:0,g:-1,vic:0,vw:0,wr:0,bias:3}),
    enter:S=>{ S.hop=0; S.g=-1; },
    changed:(S,k)=>{ if(k==="cl") S.g=-1; },
    acts:{pass:S=>{ S.hop=Math.min(4,S.hop+1); }, resetPass:S=>{ S.hop=0; }},
    goals:[["말로 전하는 법의 한계",0],["돌비석에 법을 새긴 까닭",1],["조항 읽고 목적 고르기",2],["신분 차이와 여러 해석",3],["기록된 법과 오늘의 법",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전달 단계",`${S.hop} / 4단계`,0],["전해진 기준",HOPS[S.hop][1],1]];
      if(s===1) return [["시대","기원전 18세기",0],["새긴 조항","약 282개",1]];
      if(s===2){ const c=CLAUSES[S.cl]; return [["살피는 조항",`${c.code} (${c.nm})`,0],["목적 고르기",S.g<0?"골라 보세요":S.g===c.ok?"맞았어요":"다시 생각해요",1]]; }
      if(s===3) return [["피해자 신분",VICTIMS[S.vic][0],0],["법전의 벌",VICTIMS[S.vic][1],1]];
      if(s===4) return [["살펴보는 시각",S.vw?"가혹한 형벌":"보복 상한선",1],["학계 해석","여러 평가가 있어요",0]];
      if(s===5){ const a=judge(S.wr,S.bias), df=Math.max(...a)-Math.min(...a); return [["재판 방식",S.wr?"돌비석 기준":"말로만 정함",0],["판결 편차",`${df}세켈`,1]]; }
      return [["공통 원칙","미리 알리고 지키기",1],["달라진 점","신분 차별 폐지",0]];
    },
    steps:[
      {n:"입말의 한계",k:"직접 해보기",h:"말로만 전하면 법이 자꾸 달라져요",
       b:`<p>귓속말 놀이처럼 규칙을 말로만 전하면 몇 단계 만에 뜻이 바뀌어요. 눌러서 전해 보세요.</p>`,
       c:S=>ctl(act("pass",S.hop<4?"다음 사람에게 전하기":"전달 끝")+act("resetPass","처음부터",1))+`<p><b>${HOPS[S.hop][0]}</b>: ‘${HOPS[S.hop][1]}’. ${HOPS[S.hop][2]}</p>`,
       r:`글로 적지 않은 규칙은 기억과 이해관계에 따라 흔들리기 쉬워요.`,
       scene:S=>{
         const ms=["green","acc","sun","sun","bad"], ps=seq(5,i=>part("person","p"+i,-280+i*140,0,{m:i<=S.hop?ms[i]:"off",h:56}));
         return {B:ps,L:ps.map((b,i)=>(i%2?under:above)(b,i<=S.hop?HOPS[i][1]:HOPS[i][0],{tone:i===S.hop?(S.hop>2?"bad":"sun"):"mute"})),W:ps.slice(1).map((b,i)=>({...link(ps[i],b),flow:i<S.hop?go2(1.4,i>1?"bad":"sun",1):null}))};
       }},
      {n:"돌비석",k:"개념",h:"기원전 18세기, 법을 돌에 새겼어요",legend:"고대 바빌로니아 함무라비 왕 때의 돌비석 기록을 바탕으로 했어요.",
       b:`<p>고대 바빌로니아의 함무라비 왕은 약 282개 조항을 검은 돌비석에 새겨 세웠어요. 이렇게 글로 적은 법을 <b>성문법</b>이라고 해요.</p><p>글을 못 읽는 사람도 서기에게 읽어 달라고 해서 기준을 확인할 수 있었어요.</p>`,
       r:`함무라비 법전이 인류 최초의 법전은 아니지만, 많은 조항이 온전히 남아 고대 법을 이해하는 귀한 자료예요.`,
       scene:()=>{
         const p=part("person","sc",-220,20,{m:"sun",h:58}), st=part("statecraft1Stele","st",0,0,{glow:1,lit:0,code:"282조"}), cr=part("crowd","cr",220,10,{w:130,d:105,n:8});
         return {B:[p,st,cr],L:[under(p,"읽어 주는 서기"),above(st,"함무라비 돌비석",{tone:"sun"}),under(cr,"광장의 백성")],W:[{...link(p,st),arrow:1},{...link(st,cr),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"조항 읽기",k:"직접 해보기",h:"돌비석 조항을 읽고 목적을 골라요",
       b:`<p>비석에는 농사·집·재판 규칙이 빼곡해요. 조항을 골라 목적을 맞혀 보세요.</p>`,
       c:S=>{ const c=CLAUSES[S.cl]; return ctl(picks("비석의 조항","cl",CLAUSES.map(x=>x.nm),S.cl)+picks("무슨 목적일까요?","g",c.opts,S.g))+`<p><b>${c.code}</b>: ${c.txt} ${S.g<0?"":S.g===c.ok?`<b>맞아요!</b> ${c.why}`:"다시 읽어 보세요."}</p>`; },
       scene:S=>{
         const c=CLAUSES[S.cl], st=part("statecraft1Stele","st",-160,0,{w:102,d:54,h:168,glow:1,lit:S.cl,code:c.code,fs:13});
         const rhs=[
           part("tower","obj",160,0,{w:90,d:80,h:112,m:"card",st:"bad"}),
           part("statecraft1Nilometer","obj",160,0,{lvl:.86,zone:"high",mark:"범람"}),
           part("pack","obj",160,0,{w:76,d:68,h:58,m:"sun",text:"곡식 빚"}),
           part("doc","obj",160,0,{w:64,d:24,h:84,m:"white"})
         ][S.cl];
         return {B:[st,{...rhs,id:"obj"+S.cl}],L:[under(st,`돌비석 ${c.code}`,{tone:"sun"}),above(rhs,S.g===c.ok?c.opts[c.ok]:c.nm,{tone:S.g===c.ok?"ok":S.g>=0?"bad":"mute"})],W:[{...link(st,rhs),flow:go2(1.6,S.g===c.ok?"green":"sun",2)}]};
       }},
      {n:"신분과 벌",k:"직접 해보기",h:"같은 피해도 신분에 따라 벌이 달랐어요",
       b:`<p>함무라비 법전은 피해에 맞춰 벌을 정했지만 모두에게 같진 않았어요. 신분을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("피해자 신분","vic",VICTIMS.map(v=>v[0]),S.vic))+`<p>처벌은 <b>${VICTIMS[S.vic][1]}</b>이에요. ${VICTIMS[S.vic][2]}</p>`,
       r:`오늘 기준으로는 차별이지만, 당시 신분 질서를 법에 담은 기록이라는 평가가 있어요.`,
       scene:S=>{
         const st=part("statecraft1Stele","st",-220,0,{lit:1,code:"196조",fs:12}),
               pe=part("person","p0",0,0,{h:64,m:["violet","acc","off"][S.vic]}),
               out=S.vic===0?part("safe","out",220,0,{icon:"shield",m:"bad"}):part("pack","out",220,0,{w:70,d:60,h:50,m:S.vic===1?"sun":"card",text:S.vic===1?"은 배상":"주인 몫"});
         return {B:[st,pe,{...out,id:"out"+S.vic}],L:[under(st,"법전 조항"),above(pe,VICTIMS[S.vic][0],{tone:"sun"}),under(out,VICTIMS[S.vic][1],{tone:S.vic?"mute":"bad"})],W:[link(st,pe),{...link(pe,out),arrow:1}]};
       }},
      {n:"눈에는 눈",k:"직접 해보기",h:"‘눈에는 눈’을 어떻게 읽을까요?",
       b:`<p><b>“눈에는 눈, 이에는 이”</b>는 보는 시각에 따라 뜻이 달라져요. 두 시각을 읽어 보세요.</p>`,
       c:S=>ctl(picks("읽는 시각","vw",["보복을 막는 상한선","가혹한 신체 형벌"],S.vw))+`<p>${S.vw?"몸을 다치게 하는 벌은 오늘날 인권 기준으로 가혹하고 신분 차별도 컸다는 평가가 있어요.":"작은 피해에 목숨까지 빼앗는 과한 보복을 막고 <b>피해만큼만</b> 벌하게 선을 그었다는 평가가 있어요."}</p>`,
       r:`옛 법은 당시 배경과 오늘의 기준을 함께 봐야 치우치지 않아요.`,
       scene:S=>{
         const dmg=part("bar","dmg",-150,0,{w:72,d:64,h:84,m:"acc"}),
               pen=part("bar","pen",40,0,{w:72,d:64,h:S.vw?132:84,m:S.vw?"bad":"sun",grow:1}),
               cap=part("bar","cap",220,0,{w:72,d:64,h:S.vw?36:140,m:S.vw?"steel":"off",tone:S.vw?"":"ghost"});
         return {B:[dmg,pen,cap],L:[under(dmg,"입은 피해"),above(pen,S.vw?"가혹한 벌":"피해만큼만 (상한)",{tone:S.vw?"bad":"sun"}),under(cap,S.vw?"인권 기준":"과한 보복 금지",{tone:"mute"})],V:[[40,0,150]]};
       }},
      {n:"누구나 확인",k:"직접 해보기",h:"글로 적어 두면 판결이 덜 흔들려요",legend:SIM,
       b:`<p>같은 잘못을 재판관 5명이 판결해요. 돌비석 기준이 있을 때와 없을 때를 비교해 보세요.</p>`,
       c:S=>{ const a=judge(S.wr,S.bias), df=Math.max(...a)-Math.min(...a); return ctl(picks("기준","wr",["말로만 정함","돌비석 기준"],S.wr)+GAP+range("재판관 성향 차이","bias",S.bias,1,5,1,S.bias+"단계","비슷함","제각각"))+`<p>판결은 ${Math.min(...a)}~${Math.max(...a)}세켈(편차 <b>${df}</b>). ${S.wr?"기준이 공개되어 판결이 모여요.":"기준이 없으면 벌이 들쭉날쭉해요."}</p>`; },
       scene:S=>{
         const a=judge(S.wr,S.bias), B=chart(a,{x:-60,sp:86,w:54,d:58,unit:6.5,min:28,id:"jg",tone:i=>Math.abs(a[i]-10)<=1?"green":Math.abs(a[i]-10)<=3?"sun":"bad"});
         const st=part("statecraft1Stele","st",-250,0,{w:76,d:42,h:132,st:S.wr?"ok":"off",glow:S.wr,lit:S.wr?2:-1});
         return {B:[st,...B],L:[above(st,S.wr?"공개 기준":"기준 없음",{tone:S.wr?"sun":"mute"}),...B.map((b,i)=>(i%2?under:above)(b,`${a[i]}세켈`,{tone:Math.abs(a[i]-10)<=1?"ok":"bad"}))],V:[[120,0,165]]};
       }},
      {n:"오늘의 법",k:"개념",h:"돌비석에서 오늘날 법전과 누리집으로",
       b:`<p>미리 적어 알리지 않은 기준으로는 벌하지 않는다는 생각을 오늘날 <b>죄형법정주의</b>라고 해요. 법을 공개하는 전통은 여기서 이어졌어요.</p><p>다만 신분 차별을 없애고, 모든 시민에게 같은 법을 적용한다는 점이 크게 달라졌어요.</p>`,
       r:`오늘날에는 누구나 법령 누리집에서 법 조항을 찾아볼 수 있어요.`,
       scene:()=>{
         const a=part("statecraft1Stele","st",-230,0,{glow:1,lit:0,code:"고대"}), b=part("doc","bk",0,0,{w:68,d:28,h:96,m:"sun"}), c=part("laptop","web",230,0,{ui:"web"});
         return {B:[a,b,c],L:[under(a,"돌비석"),above(b,"종이 법전",{tone:"sun"}),under(c,"누구나 여는 법령")],W:[{...link(a,b),flow:go2(1.8,"sun",1)},{...link(b,c),flow:go2(1.8,"acc",1)}]};
       }}
    ]
  };
})();

/* ═════════ 2. 나일 수위와 세금 ═════════ */
const NILE=(()=>{
  const YIELD={11:15,12:25,13:45,14:70,15:92,16:110,17:104,18:80,19:50,20:30};
  const RATE={11:.05,12:.08,13:.14,14:.18,15:.22,16:.25,17:.24,18:.18,19:.12,20:.08};
  const zone=lv=>lv<=13?"low":lv>=18?"high":"good";
  const zName=lv=>lv<=12?"심한 가뭄":lv<=14?"물 부족":lv<=17?"알맞은 풍년":lv===18?"침수 시작":"큰 홍수";
  const YR=[12,14,16,19], YR_NM=["12큐빗(가뭄)","14큐빗(보통)","16큐빗(풍년)","19큐빗(홍수)"];
  const ISSUE=[
    {nm:"정확한 측량",got:"100자루",arr:"100자루",txt:"수위와 밭 넓이를 바르게 재면 나라와 농민 모두 기준을 믿을 수 있어요."},
    {nm:"관리의 횡령",got:"115자루",arr:"85자루",txt:"중간 관리가 더 걷거나 빼돌리면 농민 부담은 늘고 나라 창고는 비어요."},
    {nm:"밭 넓이 숨기기",got:"70자루",arr:"70자루",txt:"넓이를 줄여 신고하면 당장 덜 내지만, 그 부족분이 이웃에게 돌아갈 수 있어요."}
  ];
  const CYCLE=[16,12,17,19,15];
  const calcCycle=mode=>CYCLE.map(lv=>{
    const h=YIELD[lv], tx=mode?Math.round(h*RATE[lv]):25;
    return {lv,h,tx,left:Math.max(0,h-tx)};
  });

  return {
    id:"nilometer",title:"나일 수위와 세금",sub:"나일강의 물 높이가 그해 나라의 세금을 어떻게 정했을까요?",legend:EX,
    key:"나일강 나일로미터 수위 큐빗 범람 풍년 흉년 세금 서기 곡물 창고 이집트",
    init:()=>({step:0,lv:16,yr:2,logged:0,land:2,iss:0,mode:0}),
    enter:S=>{ S.logged=0; },
    changed:(S,k)=>{ if(k==="yr") S.logged=0; },
    acts:{log:S=>{ S.logged=1; }},
    goals:[["해마다 넘치는 나일강",0],["나일로미터 눈금 읽기",1],["수위와 풍년·흉년",2],["수위로 세금 계산하기",3],["서기와 창고, 현장 부담",4],["해마다 다른 세금의 평가",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["강 수위",S.lv+"큐빗",1],["들판 상태",zName(S.lv),0]];
      if(s===1) return [["눈금 읽기",YR[S.yr]+"큐빗",1],["서기 장부",S.logged?"기록됨":"기록 전",0]];
      if(s===2) return [["수위",S.lv+"큐빗",0],["1구획 수확(예시)",YIELD[S.lv]+"자루",1]];
      if(s===3){ const tot=YIELD[S.lv]*S.land, r=Math.round(RATE[S.lv]*100), tx=Math.round(tot*RATE[S.lv]); return [["총 수확",tot+"자루",0],[`세금(${r}%)`,tx+"자루",1],["농민 몫",(tot-tx)+"자루",0]]; }
      if(s===4) return [["기록 담당","서기",0],["세금 보관","곡물 창고",1]];
      if(s===5) return [["걷은 양",ISSUE[S.iss].got,0],["창고 도착",ISSUE[S.iss].arr,1]];
      const rows=calcCycle(S.mode), sumT=rows.reduce((a,b)=>a+b.tx,0);
      return [["5년 총 세금",sumT+"자루",0],["가뭄 해(2년차) 남은 양",rows[1].left+"자루",1]];
    },
    steps:[
      {n:"넘치는 강",k:"직접 해보기",h:"해마다 강이 넘쳐 밭을 적셔요",
       b:`<p>비가 적은 이집트에서는 여름마다 나일강이 넘쳐 <b>기름진 흙</b>을 덮어 줘요. 수위를 옮겨 보세요.</p>`,
       c:S=>ctl(range("나일강 수위","lv",S.lv,11,20,1,S.lv+"큐빗","11 (가뭄)","20 (홍수)"))+`<p>지금은 <b>${zName(S.lv)}</b>. ${S.lv<=13?"물이 모자라 밭이 말라 있어요.":S.lv<=17?"기름진 흙이 고루 퍼져 농사에 알맞아요.":"물이 넘쳐 둑과 밭이 잠겨요."}</p>`,
       r:`고대 이집트는 범람·파종·수확의 세 계절로 한 해를 나눴어요.`,
       scene:S=>{
         const nm=part("statecraft1Nilometer","nm",-160,0,{lvl:(S.lv-10)/11,zone:zone(S.lv),mark:S.lv+"큐빗"}),
               fd=part("pad","fd",150,0,{w:200,d:150,h:8,m:S.lv<=13?"card":S.lv>=18?"bad":"green"}),
               h=Math.max(10,YIELD[S.lv]*.85),
               cs=seq(3,i=>part("bar","cr"+i,95+i*55,0,{z:8,w:36,d:50,h,m:S.lv<=13?"card":S.lv>=18?"bad":"sun",grow:1}));
         return {B:[nm,fd,...cs],L:[under(nm,"나일로미터"),above(cs[1],`${zName(S.lv)} (${YIELD[S.lv]}자루)`,{tone:zone(S.lv)==="good"?"ok":"bad"}),under(fd,"강가 들판")],W:[{...link(nm,fd),flow:go2(S.lv>=18?.8:S.lv<=13?3.2:1.6,zone(S.lv)==="high"?"bad":"acc",S.lv<=13?1:3)}],V:[[150,0,120]]};
       }},
      {n:"눈금 읽기",k:"직접 해보기",h:"나일로미터 눈금을 직접 읽어 봐요",legend:"고대 이집트는 팔꿈치에서 손끝 길이를 1큐빗으로 삼아 돌기둥에 새겼어요.",
       b:`<p>수위를 미리 알면 그해 수확을 짐작할 수 있어요. 강가에 돌기둥과 계단을 세워 물 높이를 잰 시설이 <b>나일로미터</b>예요.</p>`,
       c:S=>ctl(picks("관측한 해","yr",YR_NM,S.yr)+GAP+act("log",S.logged?"장부에 적었어요 ✓":"서기 장부에 적기"))+`<p>눈금은 <b>${YR[S.yr]}큐빗</b>을 가리켜요. ${S.logged?"서기가 이 숫자를 파피루스 장부에 옮겨 세금의 근거로 썼어요.":"장부에 적어 보세요."}</p>`,
       scene:S=>{
         const lv=YR[S.yr], nm=part("statecraft1Nilometer","nm",-140,0,{w:126,d:102,h:152,lvl:(lv-10)/11,zone:zone(lv),mark:lv+"큐빗"}),
               sc=part("person","sc",60,20,{m:"acc",h:56}),
               dc=part("doc","lg",220,0,{w:58,d:22,h:76,m:S.logged?"sun":"white"});
         return {B:[nm,sc,dc],L:[above(nm,`수위 ${lv}큐빗`,{tone:zone(lv)==="good"?"ok":"bad"}),under(sc,"서기"),above(dc,S.logged?`${lv}큐빗 기록`:"빈 장부",{tone:S.logged?"sun":"mute"})],W:[link(nm,sc),{...link(sc,dc),arrow:1,flow:S.logged?go2(1.4,"sun",1):null}]};
       }},
      {n:"풍년과 흉년",k:"직접 해보기",h:"너무 낮아도, 너무 높아도 흉년이에요",
       b:`<p>막대는 수위별 1구획 수확(예시)이에요. 어느 수위가 가장 넉넉한지 옮겨 보세요.</p>`,
       c:S=>ctl(range("수위","lv",S.lv,11,20,1,S.lv+"큐빗","11큐빗","20큐빗"))+`<p>${S.lv}큐빗 수확은 <b>${YIELD[S.lv]}자루</b>예요. ${S.lv>=15&&S.lv<=17?"15~17큐빗이 알맞은 풍년 구간이에요.":S.lv<15?"물이 부족해 수확이 뚝 떨어져요.":"홍수로 밭이 잠겨 수확이 줄어요."}</p>`,
       r:`고대 기록에서도 16큐빗쯤을 풍년, 12큐빗 이하를 흉년으로 꼽았어요.`,
       scene:S=>{
         const lvs=seq(10,i=>11+i), B=chart(lvs.map(v=>YIELD[v]),{sp:56,w:42,d:60,unit:1.5,id:"yl",lag:20,tone:i=>11+i===S.lv?"sun":zone(11+i)==="good"?"green":"bad"});
         return {B,L:[above(B[S.lv-11],`${S.lv}큐빗 · ${YIELD[S.lv]}자루`,{tone:"sun"})],V:[[0,0,180]]};
       }},
      {n:"수위와 세금",k:"직접 해보기",h:"수위 눈금으로 그해 세금을 계산해요",legend:SIM,
       b:`<p>풍년 해에는 세율을 높이고 가뭄·홍수 해에는 낮추는 방식으로 계산해 봐요.</p>`,
       c:S=>{ const tot=YIELD[S.lv]*S.land, r=Math.round(RATE[S.lv]*100), tx=Math.round(tot*RATE[S.lv]); return ctl(range("올해 수위","lv",S.lv,11,20,1,S.lv+"큐빗","11큐빗","20큐빗")+range("농지 넓이","land",S.land,1,5,1,S.land+"구획","1구획","5구획"))+`<p>수확 ${tot}자루 × ${r}% = 세금 <b>${tx}자루</b>, 농민 몫 <b>${tot-tx}자루</b>예요.</p>`; },
       scene:S=>{
         const tot=YIELD[S.lv]*S.land, tx=Math.round(tot*RATE[S.lv]), lf=tot-tx;
         const nm=part("statecraft1Nilometer","nm",-230,0,{lvl:(S.lv-10)/11,zone:zone(S.lv),mark:S.lv+"큐빗"}),
               b0=part("bar","tot",0,0,{w:64,d:58,h:Math.max(10,tot*.3),m:"acc",grow:1}),
               b1=part("bar","tax",200,-85,{w:60,d:54,h:Math.max(8,tx*.3),m:"sun",grow:1}),
               b2=part("bar","lef",200,85,{w:60,d:54,h:Math.max(8,lf*.3),m:"green",grow:1});
         return {B:[nm,b0,b1,b2],L:[under(nm,"수위 측정"),above(b0,`수확 ${tot}자루`),above(b1,`세금 ${tx}자루`,{tone:"sun"}),under(b2,`농민 ${lf}자루`,{tone:"ok"})],W:[link(nm,b0),link(b0,b1,{at:100}),link(b0,b2,{at:100})],V:[[0,0,180]]};
       }},
      {n:"서기와 창고",k:"개념",h:"서기가 측량하고 곡물 창고에 쌓아요",
       b:`<p>물이 빠지면 밭 경계가 지워져서 <b>서기</b>가 줄로 넓이를 다시 쟀어요. 걷은 곡식은 나라의 <b>곡물 창고</b>에 보관했어요.</p><p>창고에 모은 곡식은 관리 급여와 큰 공사, 그리고 흉년 구제에 쓰였어요.</p>`,
       r:`해마다 밭을 다시 재는 일이 잦다 보니, 고대 이집트에서는 땅 넓이를 계산하는 기하학이 일찍 발달했어요.`,
       scene:()=>{
         const a=part("statecraft1Nilometer","nm",-270,0,{w:92,d:78,h:118,lvl:.6,zone:"good"}),
               b=part("person","sc",-90,0,{m:"acc",h:56}),
               c=part("pack","gr",90,0,{w:58,d:50,h:42,m:"sun",text:"곡식"}),
               d=part("tower","wh",260,0,{w:92,d:84,h:122,m:"card"});
         return {B:[a,b,c,d],L:[under(a,"수위 측정"),above(b,"서기 측량"),under(c,"곡식 세금",{tone:"sun"}),above(d,"나라 창고")],W:[{...link(a,b),flow:go2(1.6,"acc",1)},{...link(b,c),flow:go2(1.6,"sun",1)},{...link(c,d),flow:go2(1.6,"sun",2)}]};
       }},
      {n:"걷는 부담",k:"직접 해보기",h:"세금을 걷는 현장에도 어려움이 있어요",
       b:`<p>눈금이 정확해도 곡식을 재고 옮기는 일은 사람이 해요. 현장 상황을 골라 보세요.</p>`,
       c:S=>ctl(picks("현장 상황","iss",ISSUE.map(x=>x.nm),S.iss))+`<p>${ISSUE[S.iss].txt}</p>`,
       r:`부정을 줄이려고 서기를 여럿 두어 서로 장부를 대조하게 했어요.`,
       scene:S=>{
         const cr=part("crowd","fm",-230,0,{w:130,d:105,n:8}),
               of=part("person","of",0,0,{h:62,m:S.iss===1?"bad":"acc"}),
               wh=part("tower","wh",230,0,{w:92,d:84,h:S.iss===0?124:S.iss===1?98:84,m:S.iss?"steel":"sun"});
         return {B:[cr,of,wh],L:[under(cr,S.iss===2?"넓이 축소 신고":"농민 100자루 기준"),above(of,S.iss===1?"중간 횡령":"징수 관리",{tone:S.iss===1?"bad":"mute"}),under(wh,`창고 ${ISSUE[S.iss].arr}`,{tone:S.iss?"bad":"ok"})],W:[{...link(cr,of),flow:go2(1.6,S.iss===2?"bad":"sun",S.iss===2?1:2)},{...link(of,wh),flow:go2(1.6,S.iss?"bad":"green",S.iss?1:2)}]};
       }},
      {n:"공평했을까",k:"직접 해보기",h:"해마다 다른 세금은 공평했을까요?",legend:SIM,
       b:`<p>5년간 수위가 16·12·17·19·15큐빗으로 변해요. 농민에게 <b>남는 곡식</b>을 비교해 보세요.</p>`,
       c:S=>{ const rows=calcCycle(S.mode), sumT=rows.reduce((a,b)=>a+b.tx,0); return ctl(picks("세금 방식","mode",["해마다 같은 양(25)","수위에 맞춰 조정"],S.mode))+`<p>5년 세금은 ${sumT}자루. ${S.mode?"가뭄 해(2년차)에도 <b>23자루</b>가 남아 굶주림을 피했어요.":"가뭄 해(2년차)에 수확을 다 내고 <b>0자루</b>가 남았어요."}</p>`; },
       r:`흉년 충격을 줄였다는 평가가 있어요. 다만 마을별 실제 작황 차이는 다 담기 어려웠어요.`,
       scene:S=>{
         const rows=calcCycle(S.mode), B=chart(rows.map(r=>r.left),{sp:112,w:72,d:66,unit:1.6,id:"cy",lag:45,tone:i=>rows[i].left<15?"bad":rows[i].lv===12?"sun":"green"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${i+1}년 · ${rows[i].left}자루`,{tone:rows[i].left<15?"bad":i===1?"sun":"mute"})),V:[[0,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 3. 로마의 인구조사와 시민권 ═════════ */
const ROMANCENSUS=(()=>{
  const DIST=[["성안",120],["시장",95],["항구",140],["외곽",85]];
  const ITEMS=[["민회 투표 참여",0,"시민이 법안과 관리 선출에 뜻을 밝힐 수 있는 권리예요."],["정식 재판 보호",0,"시민은 함부로 처벌받지 않고 법의 보호를 요청할 권리가 있었어요."],["군대 복무",1,"나라가 위급할 때 군대에 나가는 것은 시민의 핵심 의무였어요."],["재산·가족 신고",1,"감찰관 앞에서 가족과 재산을 솔직히 신고할 의무가 있었어요."]];
  const CLS=[
    {nm:"1등급(부유)",u:10,eq:"중무장·기병",vt:"매우 높음"},
    {nm:"2등급",u:6,eq:"중무장 보병",vt:"높음"},
    {nm:"3등급",u:4,eq:"보통 보병",vt:"보통"},
    {nm:"4등급",u:2,eq:"창병",vt:"낮음"},
    {nm:"5등급(소농)",u:1,eq:"가벼운 무장",vt:"매우 낮음"}
  ];
  const SCOPES=[
    {nm:"로마 시내만",pop:"약 25만 명",tax:"적음",cost:"낮음",txt:"도시는 단단히 뭉치지만, 큰 전쟁을 치를 병력과 세금에 한계가 생겨요."},
    {nm:"이탈리아 반도",pop:"약 90만 명",tax:"넉넉함",cost:"보통",txt:"이웃 도시까지 시민이 되면서 군대와 세금 기반이 크게 커졌어요."},
    {nm:"제국 속주까지",pop:"약 400만 명",tax:"매우 큼",cost:"높음",txt:"서기 212년 무렵 제국 자유민 대부분으로 넓혔어요. 충성과 세수가 커졌지만 행정 부담도 늘었어요."}
  ];

  return {
    id:"roman-census",title:"로마의 인구조사와 시민권",sub:"사람 수와 재산을 파악해야 나라의 세금과 군대를 움직일 수 있어요.",legend:EX,
    key:"로마 인구조사 센수스 감찰관 시민권 재산 등급 켄투리아 속주 누락",
    init:()=>({step:0,dc:0,it:0,ps:-1,cls:0,hh:40,sc:0,hide:0}),
    enter:S=>{ S.dc=0; S.ps=-1; },
    changed:(S,k)=>{ if(k==="it") S.ps=-1; },
    acts:{cnt:S=>{ S.dc=Math.min(4,S.dc+1); }, rstCnt:S=>{ S.dc=0; }},
    goals:[["인구조사가 필요한 까닭",0],["구역별 호구 조사하기",1],["시민권의 권리와 의무",2],["재산 등급별 몫 계산",3],["시민권 확대와 속주 처지",4],["조사가 틀릴 때의 영향",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["로마 인구조사","센수스",0],["핵심 쓰임","세금 · 군대 · 투표",1]];
      if(s===1){ const hh=DIST.slice(0,S.dc).reduce((a,b)=>a+b[1],0); return [["조사 구역",`${S.dc} / 4곳`,0],["파악한 가구",num(hh)+"호",1],["군역 가능(예시)",num(hh)+"명",0]]; }
      if(s===2) return [["항목",ITEMS[S.it][0],0],["판정",S.ps<0?"골라 보세요":S.ps===ITEMS[S.it][1]?"맞았어요":"다시 생각해 봐요",1]];
      if(s===3){ const c=CLS[S.cls]; return [["등급",c.nm,0],["세금 몫(예시)",num(S.hh*c.u)+"단위",1],["투표 비중",c.vt,0]]; }
      if(s===4) return [["시민 규모(예시)",SCOPES[S.sc].pop,1],["행정 부담",SCOPES[S.sc].cost,0]];
      if(s===5) return [["속주 의무","속주세 납부",0],["시민권 경로","보조군 복무 등",1]];
      const rep=Math.round(1000*(1-S.hide/100)), per=10000/rep;
      return [["신고 가구",`${num(rep)} / 1,000호`,0],["신고 가구 부담",per.toFixed(1)+"단위",1]];
    },
    steps:[
      {n:"세는 까닭",k:"개념",h:"얼마나 사는지 모르면 나라를 못 움직여요",
       b:`<p>소풍 인원을 모르면 버스를 못 정하듯, 나라도 백성 수와 재산을 알아야 해요. 고대 로마는 정기적으로 <b>센수스</b>(인구조사)를 열었어요.</p><p>조사 결과로 세금과 군대 규모, 시민의 투표 자리를 정했어요.</p>`,
       r:`영어 단어 ‘census(인구조사)’가 바로 로마의 이 제도에서 왔어요. 주로 감찰관이 5년마다 맡았어요.`,
       scene:()=>{
         const cr=part("crowd","cr",-240,0,{w:140,d:110,n:10}), hb=part("hub","cen",0,0,{icon:"doc",m:"acc"}),
               tx=part("tower","tx",230,-95,{w:84,d:76,h:106,m:"sun"}), ml=part("safe","ml",230,95,{w:80,d:70,h:82,icon:"shield",m:"navy"});
         return {B:[cr,hb,tx,ml],L:[under(cr,"로마 주민"),above(hb,"감찰관 조사",{tone:"sun"}),above(tx,"세금·재정"),under(ml,"군대·방어")],W:[{...link(cr,hb),flow:go2(1.5,"sun",2)},{...link(hb,tx,{at:115}),flow:go2(1.6,"sun",1)},{...link(hb,ml,{at:115}),flow:go2(1.6,"acc",1)}]};
       }},
      {n:"호구 조사",k:"직접 해보기",h:"감찰관이 되어 구역마다 세어 봐요",
       b:`<p>도시의 네 구역을 차례로 돌며 가구 수와 성인 남자를 장부에 적어요. 눌러서 조사를 진행해 보세요.</p>`,
       c:S=>{ const hh=DIST.slice(0,S.dc).reduce((a,b)=>a+b[1],0); return ctl(act("cnt",S.dc<4?`${DIST[S.dc][0]} 구역 조사하기`:"조사 완료")+act("rstCnt","처음부터",1))+`<p>${!S.dc?"아직 아무 구역도 세지 않았어요.":"지금까지 <b>"+num(hh)+"가구</b>(약 "+num(hh*4)+"명)를 파악했어요. 가구당 1명씩이면 군역 대상은 <b>"+num(hh)+"명</b>이에요."}</p>`; },
       scene:S=>{
         const pos=[[-220,-90],[-40,-90],[-220,90],[-40,90]],
               ts=DIST.map(([nm,n],i)=>part("tower","d"+i,pos[i][0],pos[i][1],{w:78,d:70,h:64+n*.3,st:i<S.dc?"ok":"off",m:i===S.dc-1?"sun":"acc"})),
               dr=part("drawers","rg",220,0,{w:116,d:58,h:112,open:S.dc?S.dc-1:-1});
         return {B:[...ts,dr],L:[...ts.map((b,i)=>(i<2?above:under)(b,i<S.dc?`${DIST[i][0]} ${DIST[i][1]}호`:DIST[i][0],{tone:i===S.dc-1?"sun":i<S.dc?"ok":"mute"})),under(dr,"시민 명부")],W:ts.map((b,i)=>({...link(b,dr,{at:110}),flow:i<S.dc?go2(1.5,"sun",1):null}))};
       }},
      {n:"권리와 의무",k:"직접 해보기",h:"시민이 되면 권리와 의무가 함께 와요",
       b:`<p>로마 <b>시민권</b>은 권리와 의무가 짝을 이뤘어요. 항목마다 어느 쪽인지 골라 보세요.</p>`,
       c:S=>{ const it=ITEMS[S.it]; return ctl(picks("항목 고르기","it",ITEMS.map(x=>x[0]),S.it)+picks("권리일까, 의무일까?","ps",["권리","의무"],S.ps))+`<p>${S.ps<0?"권리와 의무 중 하나를 골라 보세요.":S.ps===it[1]?`<b>맞아요!</b> ${it[2]}`:`반대예요. ${it[2]}`}</p>`; },
       scene:S=>{
         const it=ITEMS[S.it], ok=S.ps===it[1],
               pe=part("person","ct",-210,0,{h:64,m:"acc"}),
               rt=part("safe","rt",170,-95,{icon:"check",m:S.ps===0?(ok?"green":"bad"):"steel"}),
               dt=part("pack","dt",170,95,{w:76,d:64,h:56,m:S.ps===1?(ok?"green":"bad"):"card",text:"의무"});
         return {B:[pe,rt,dt],L:[under(pe,"로마 시민"),above(rt,"권리",{tone:S.ps===0?(ok?"ok":"bad"):"mute"}),under(dt,"의무",{tone:S.ps===1?(ok?"ok":"bad"):"mute"})],W:[{...link(pe,rt,{at:-20}),flow:S.ps===0?go2(1.4,ok?"green":"bad",2):null},{...link(pe,dt,{at:-20}),flow:S.ps===1?go2(1.4,ok?"green":"bad",2):null}]};
       }},
      {n:"재산 등급",k:"직접 해보기",h:"재산 등급에 따라 몫이 달라졌어요",legend:SIM,
       b:`<p>재산이 많을수록 세금·장비와 투표 몫이 커서 귀족 중심 성격도 컸다는 평가가 있어요.</p>`,
       c:S=>{ const c=CLS[S.cls]; return ctl(range("재산 등급","cls",S.cls,0,4,1,c.nm,"1등급","5등급")+range("같은 등급 가구","hh",S.hh,10,100,10,S.hh+"호","10호","100호"))+`<p>${c.u}단위 × ${S.hh}호 = <b>${num(S.hh*c.u)}단위</b>. 장비 <b>${c.eq}</b>, 투표 비중 <b>${c.vt}</b>.</p>`; },
       scene:S=>{
         const B=chart(CLS.map(c=>c.u),{sp:118,w:68,d:64,unit:14,min:26,id:"cl",lag:40,tone:i=>i===S.cls?"sun":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${i+1}등급(${CLS[i].u})`,{tone:i===S.cls?"sun":"mute"})),V:[[0,0,175]]};
       }},
      {n:"시민권 확대",k:"직접 해보기",h:"시민권을 넓히면 나라의 모습이 바뀌어요",
       b:`<p>로마는 정복한 이웃에게도 점차 시민권을 열었어요. 범위에 따른 변화를 살펴보세요.</p>`,
       c:S=>ctl(picks("시민권 범위","sc",SCOPES.map(x=>x.nm),S.sc))+`<p>${SCOPES[S.sc].txt}</p>`,
       r:`제국 통합을 도왔다는 평가와, 관리 비용이 크게 불어났다는 시각이 함께 있어요.`,
       scene:S=>{
         const rm=part("tower","rm",-240,0,{w:92,d:84,h:122,m:"sun"}),
               it=part("crowd","it",0,0,{w:126,d:102,n:8,st:S.sc>=1?"ok":"off",m:S.sc>=1?"acc":"off"}),
               pr=part("crowd","pr",240,0,{w:136,d:108,n:12,st:S.sc>=2?"ok":"off",m:S.sc>=2?"green":"off"});
         return {B:[rm,it,pr],L:[above(rm,"로마 시내",{tone:"sun"}),under(it,S.sc>=1?"이탈리아(시민)":"이탈리아",{tone:S.sc>=1?"ok":"mute",dy:72}),above(pr,S.sc>=2?"속주(시민)":"속주",{tone:S.sc>=2?"ok":"mute",dy:-40})],W:[{...link(rm,it),flow:S.sc>=1?go2(1.6,"sun",2):null},{...link(it,pr),flow:S.sc>=2?go2(1.6,"green",2):null}]};
       }},
      {n:"속주의 처지",k:"개념",h:"시민권이 없는 속주 사람의 처지",
       b:`<p>시민권이 넓어지기 전, 정복 지역인 <b>속주</b> 사람들은 땅세와 인두세를 냈지만 로마 민회에서 투표할 수 없었어요.</p><p>일부 속주 사람은 로마 보조군으로 오래 복무하거나 공을 세워 시민권을 얻기도 했어요.</p>`,
       r:`같은 제국 안에서도 시민과 비시민의 권리 차이가 컸기 때문에, 시민권은 많은 이가 바라는 신분이었어요.`,
       scene:()=>{
         const p1=part("pad","p1",-180,0,{w:200,d:150,h:10,m:"acc"}), u1=part("person","u1",-210,0,{z:10,h:56,m:"acc"}), s1=part("safe","s1",-130,0,{z:10,w:54,d:48,h:54,icon:"check",m:"sun"}),
               p2=part("pad","p2",180,0,{w:200,d:150,h:10,m:"steel"}), u2=part("person","u2",140,0,{z:10,h:56,m:"off"}), s2=part("pack","s2",220,0,{z:10,w:54,d:48,h:42,m:"card",text:"세금"});
         return {B:[p1,u1,s1,p2,u2,s2],L:[above(s1,"투표·법 보호",{tone:"ok"}),under(p1,"로마 시민"),above(s2,"속주세 납부",{tone:"mute"}),under(p2,"속주 주민")],W:[{...link(p1,p2),tone:"cut"}]};
       }},
      {n:"숫자 속이기",k:"직접 해보기",h:"조사가 틀리면 남은 사람이 더 부담해요",legend:SIM,
       b:`<p>1,000가구에서 10,000단위를 거둬야 해요. 일부가 숨기면 남은 가구 몫이 얼마나 늘까요?</p>`,
       c:S=>{ const rep=Math.round(1000*(1-S.hide/100)), per=10000/rep; return ctl(range("누락·축소 비율","hide",S.hide,0,50,5,S.hide+"%","정직 신고","절반 숨김"))+`<p>${num(rep)}가구가 나눠 내면 부담이 10에서 <b>${per.toFixed(1)}단위</b>로 뛰어요.${S.hide>=30?" 남은 가구도 숨기려 들어요.":""}</p>`; },
       r:`로마는 허위 신고자에게 재산 몰수나 시민권 박탈 같은 무거운 벌을 두었어요.`,
       scene:S=>{
         const rep=Math.round(1000*(1-S.hide/100)), per=10000/rep;
         const b1=part("bar","rl",-210,0,{w:74,d:66,h:120,m:"steel"}),
               b2=part("bar","rp",-40,0,{w:74,d:66,h:Math.max(12,rep*.12),m:S.hide>25?"bad":"acc",grow:1}),
               b3=part("bar","bd",180,0,{w:84,d:70,h:Math.min(185,per*8.5),m:S.hide>25?"bad":"sun",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,"실제 1,000호"),under(b2,`신고 ${num(rep)}호`,{tone:S.hide>25?"bad":"mute"}),above(b3,`가구당 ${per.toFixed(1)}단위`,{tone:S.hide>25?"bad":"sun"})],W:[{...link(b2,b3),arrow:1}],V:[[180,0,190]]};
       }}
    ]
  };
})();

/* ═════════ 4. 호패법과 호적 ═════════ */
const HOPAE=(()=>{
  const WHO=[
    {nm:"2품 이상 관원",mat:"상아",t1:"이정승",t2:"갑자생·관원",t3:"한성부",txt:"높은 관원은 귀한 상아(코끼리 이빨)에 이름과 품계를 새겨 찼어요."},
    {nm:"중인·서리",mat:"뿔(각패)",t1:"박서리",t2:"병인생·서리",t3:"개성부",txt:"실무 관원이나 중인은 주로 뿔로 만든 호패를 지녔어요."},
    {nm:"일반 양인",mat:"작은 나무",t1:"김농부",t2:"무진생·양인",t3:"충주목",txt:"평민 남자는 주로 회양목 같은 작은 나무패에 이름·생년·거주지를 새겼어요."},
    {nm:"노비",mat:"큰 나무",t1:"돌쇠",t2:"임신생·사노비",t3:"전주부",txt:"노비는 큰 나무패에 주인과 사는 곳까지 함께 적어 구별했어요."}
  ];
  const SIDES=[
    ["나라(조정)","인구·군역 확보","떠도는 백성을 파악해 세금과 군역을 빠짐없이 챙기려 했어요."],
    ["일반 백성","군역 부담 걱정","신분이 드러나 군역과 노역에 불려 갈까 봐 달가워하지 않았어요."],
    ["양반·지주","일손 유출 걱정","숨겨 둔 노비나 농민이 드러나 일손을 잃을까 봐 반발하기도 했어요."]
  ];
  const FAM=[
    {yr:"기준 해",n:4,ad:1,txt:"부부와 어린 자녀 둘, 16세 이상 남자는 아버지 1명이에요."},
    {yr:"3년 뒤",n:5,ad:1,txt:"막내가 태어나 가족이 5명이 됐어요. 새 호적에 올렸어요."},
    {yr:"6년 뒤",n:5,ad:2,txt:"큰아들이 16세가 되어 호패를 받고 군역 대상에 올랐어요."},
    {yr:"9년 뒤",n:4,ad:2,txt:"딸이 혼인해 다른 집 호적으로 옮겨 가 4명이 됐어요."}
  ];
  const CLS4=[
    {nm:"양반",mil:"면제 많음",d:[0,0,0],txt:"관직과 학업을 맡으며 일반 군역과 잡역이 면제되는 경우가 많았어요."},
    {nm:"양인(평민)",mil:"직접 부담",d:[1,1,1],txt:"땅 세금, 특산물, 군역과 노역을 모두 지는 핵심 부담층이었어요."},
    {nm:"노비",mil:"주인·관청 사역",d:[0,0,1],txt:"군역 대신 주인이나 관청에서 일하거나 신공을 바쳤어요."}
  ];
  // 100가구 누락 모의실험(시드 고정)
  const simMiss=memo((burden,chk)=>{
    const r=rng(402+burden*17+chk*53), base=.04+(burden-1)*.095-(chk?.07:0);
    const p=Math.max(.02,Math.min(.62,base));
    let miss=0;
    for(let i=0;i<100;i++) if(r()<p) miss++;
    return {reg:100-miss,miss};
  });

  return {
    id:"hopae",title:"호패법과 호적",sub:"조선은 호패와 호적으로 백성을 파악하고 세금과 군역을 매겼어요.",legend:EX,
    key:"호패 호패법 호적 태종 1413년 식년 3년 군역 신분 누락 통계 stats",
    init:()=>({step:0,who:2,sd:0,yr:0,hh:60,men:2,cls:1,bd:3,chk:0}),
    goals:[["호패와 호적의 차이",0],["호패 재료와 글씨 읽기",1],["태종 때 시행과 반발",2],["3년마다 호적 정리",3],["호구 수로 군역 계산",4],["신분 차이와 누락 모의",5],["오늘날 통계로의 가치",7]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["개인 휴대","호패(16세↑ 남자)",0],["관청 보관","호적 대장",1]];
      if(s===1) return [["신분",WHO[S.who].nm,0],["호패 재료",WHO[S.who].mat,1]];
      if(s===2) return [["입장",SIDES[S.sd][0],0],["주된 관심",SIDES[S.sd][1],1]];
      if(s===3){ const f=FAM[S.yr/3]; return [["시점",f.yr,0],["가족 수",f.n+"명",1],["호패 대상",f.ad+"명",0]]; }
      if(s===4) return [["등록 가구",S.hh+"호",0],["군역 대상",`${S.hh*S.men}명`,1],["가구 세금(예시)",`${S.hh*2}말`,0]];
      if(s===5) return [["신분",CLS4[S.cls].nm,0],["군역 의무",CLS4[S.cls].mil,1]];
      if(s===6){ const m=simMiss(S.bd,S.chk); return [["장부 등록",m.reg+"호",0],["누락 가구",m.miss+"호",1]]; }
      return [["자료 한계","누락 감안 필요",0],["연구 가치","인구·가족 변화",1]];
    },
    steps:[
      {n:"두 도구",k:"개념",h:"몸에 차는 호패, 관청에 두는 호적",
       b:`<p>조선은 사람을 파악하려고 두 도구를 함께 썼어요. 16세 이상 남자가 차던 신분패가 <b>호패</b>, 관청에 둔 가구 장부가 <b>호적</b>이에요.</p><p>오늘날 지갑 속 신분증과 시청의 주민등록부 같은 짝이에요.</p>`,
       r:`호패만 있으면 길에서 신분을 확인하고, 호적과 대조해 도망이나 누락을 살폈어요.`,
       scene:()=>{
         const hp=part("statecraft1Hopae","hp",-210,0,{rank:2,tag1:"김양인",tag2:"무진생",tag3:"충주목",seal:1}),
               pe=part("person","pe",0,15,{h:58,m:"acc"}),
               dr=part("drawers","dr",210,0,{w:118,d:58,h:112,open:5});
         return {B:[hp,pe,dr],L:[above(hp,"호패(개인)",{tone:"sun"}),under(pe,"16세↑ 남자"),above(dr,"호적(관청)")],W:[link(hp,pe),{...link(pe,dr),flow:go2(1.7,"sun",1)}]};
       }},
      {n:"호패 읽기",k:"직접 해보기",h:"호패 재료와 글씨를 직접 살펴봐요",legend:"조선 시대 호패 규정의 일반적 특징을 바탕으로 그렸어요.",
       b:`<p>호패에는 이름, 생년, 신분, 사는 곳을 새기고 관청 도장을 찍었어요. 신분마다 재료도 달랐어요.</p>`,
       c:S=>ctl(picks("신분별 호패 보기","who",WHO.map(w=>w.nm),S.who))+`<p>재료는 <b>${WHO[S.who].mat}</b>이에요. ${WHO[S.who].txt}</p>`,
       scene:S=>{
         const w=WHO[S.who], hp=part("statecraft1Hopae","hp",-110,0,{w:98,d:32,h:158,rank:S.who,tag1:w.t1,tag2:w.t2,tag3:w.t3,seal:1,fs:16}),
               pe=part("person","pe",150,10,{h:68,m:["violet","acc","green","off"][S.who]});
         return {B:[hp,pe],L:[above(hp,w.mat,{tone:"sun"}),under(pe,w.nm)],W:[link(hp,pe)]};
       }},
      {n:"태종과 반발",k:"직접 해보기",h:"1413년 태종 때 시작했지만 반발이 컸어요",
       b:`<p>태종은 1413년에 호패법을 본격 시행했지만, 입장 차이가 커서 중단과 부활을 되풀이했어요.</p>`,
       c:S=>ctl(picks("입장 살펴보기","sd",SIDES.map(x=>x[0]),S.sd))+`<p><b>${SIDES[S.sd][0]}</b>: ${SIDES[S.sd][2]}</p>`,
       r:`부담을 지는 쪽 반발이 크면 제도가 현장에 자리 잡기 어렵다는 평가가 있어요.`,
       scene:S=>{
         const hp=part("statecraft1Hopae","hp",-210,0,{rank:2,tag1:"호패법",tag2:"1413년",tag3:"태종",seal:1}),
               a=part("tower","a",150,-130,{w:80,d:72,h:96,m:S.sd===0?"sun":"steel"}),
               b=part("crowd","b",150,0,{w:120,d:92,n:7,m:S.sd===1?"bad":"steel"}),
               c=part("person","c",150,130,{h:58,m:S.sd===2?"bad":"off"});
         return {B:[hp,a,b,c],L:[under(hp,"호패 시행"),above(a,"나라(조정)",{tone:S.sd===0?"ok":"mute"}),above(b,"일반 백성",{tone:S.sd===1?"bad":"mute"}),under(c,"양반·지주",{tone:S.sd===2?"bad":"mute"})],W:[{...link(hp,a,{at:-40}),flow:S.sd===0?go2(1.4,"green",1):null},{...link(hp,b,{at:-40}),tone:S.sd===1?"cut":"road"},{...link(hp,c,{at:-40}),tone:S.sd===2?"cut":"road"}]};
       }},
      {n:"3년 호적",k:"직접 해보기",h:"3년마다 호적을 새로 적어 고쳐요",
       b:`<p>사람은 태어나고 자라고 이사해요. 조선은 3년마다(<b>식년</b>) 신고를 받아 호적을 고쳤어요.</p>`,
       c:S=>{ const f=FAM[S.yr/3]; return ctl(range("지나간 시간","yr",S.yr,0,9,3,f.yr,"기준 해","9년 뒤"))+`<p>${f.txt}</p>`; },
       r:`새 호적은 3년 전 옛 호적과 대조해 빠지거나 틀린 사람을 살폈어요.`,
       scene:S=>{
         const f=FAM[S.yr/3], ck=part("clock","ck",-230,0,{t:S.yr/12}),
               fm=part("crowd","fm",0,0,{w:130,d:105,n:f.n,m:"acc"}),
               dc=part("doc","rg",230,0,{w:60,d:24,h:80,m:S.yr?"sun":"white"});
         return {B:[ck,fm,dc],L:[above(ck,f.yr),under(fm,`가족 ${f.n}명 · 호패 ${f.ad}명`,{tone:"sun"}),above(dc,"식년 호적")],W:[link(ck,fm),{...link(fm,dc),flow:go2(1.5,"sun",1)}]};
       }},
      {n:"세금과 군역",k:"직접 해보기",h:"호구 수로 세금과 군역을 계산해요",legend:SIM,
       b:`<p>호적의 가구와 장정(16~60세 남자) 수는 세금과 군역의 기준이었어요. 직접 계산해 봐요.</p>`,
       c:S=>{ const menTot=S.hh*S.men, grain=S.hh*2; return ctl(range("마을 등록 가구","hh",S.hh,20,120,10,S.hh+"호","20호","120호")+range("가구당 장정 수","men",S.men,1,3,1,S.men+"명","1명","3명"))+`<p>군역 대상 <b>${menTot}명</b>, 가구 세금(예시) <b>${grain}말</b>. 등록이 늘수록 마을 부담도 커져요.</p>`; },
       scene:S=>{
         const menTot=S.hh*S.men, grain=S.hh*2;
         const cr=part("crowd","vl",-220,0,{w:136,d:110,n:Math.min(18,Math.round(S.hh/6))}),
               b1=part("bar","tx",40,-80,{w:68,d:60,h:Math.max(12,grain*.55),m:"sun",grow:1}),
               b2=part("bar","ml",200,70,{w:68,d:60,h:Math.max(12,menTot*.42),m:"acc",grow:1});
         return {B:[cr,b1,b2],L:[under(cr,`마을 ${S.hh}호`),above(b1,`세금 ${grain}말`,{tone:"sun"}),above(b2,`군역 ${menTot}명`)],W:[link(cr,b1,{at:-90}),link(cr,b2,{at:-90})],V:[[200,70,175]]};
       }},
      {n:"신분 차이",k:"직접 해보기",h:"신분에 따라 지는 의무가 달랐어요",
       b:`<p>호적에는 가족 이름과 신분이 적혔어요. 조선은 신분마다 맡는 의무가 달랐어요.</p>`,
       c:S=>ctl(picks("신분 고르기","cls",CLS4.map(c=>c.nm),S.cls))+`<p><b>${CLS4[S.cls].nm}</b>: ${CLS4[S.cls].txt}</p>`,
       r:`조선 후기로 갈수록 양반 호적이 늘고 양인 부담이 커지는 문제가 생겼어요.`,
       scene:S=>{
         const c=CLS4[S.cls], hp=part("statecraft1Hopae","hp",-200,0,{rank:[0,2,3][S.cls],tag1:c.nm,tag2:c.mil,tag3:"조선",seal:1}),
               nm=["세금(조세)","군역","노역·사역"],
               ps=nm.map((t,i)=>part("pack","d"+i,160,(i-1)*125,{w:72,d:60,h:48,m:c.d[i]?(i===1?"acc":"sun"):"off",text:t.slice(0,2)}));
         return {B:[hp,...ps],L:[under(hp,c.nm,{tone:"sun"}),...ps.map((b,i)=>above(b,c.d[i]?nm[i]:nm[i]+" 면제",{tone:c.d[i]?"ok":"mute"}))],W:ps.map((b,i)=>({...link(hp,b,{at:-30}),tone:c.d[i]?"road":"cut",flow:c.d[i]?go2(1.5,"sun",1):null}))};
       }},
      {n:"누락 모의",k:"직접 해보기",h:"왜 장부에서 빠지는 사람이 생겼을까요?",legend:SIM,
       b:`<p>실제 100가구가 살아요. 세금·군역 부담이 무거워지면 몇 가구나 누락될까요?</p>`,
       c:S=>{ const m=simMiss(S.bd,S.chk); return ctl(range("세금·군역 부담","bd",S.bd,1,5,1,S.bd+"단계","가벼움","무거움")+picks("관청 확인","chk",["느슨함","엄격함"],S.chk))+`<p><b>${m.reg}가구</b> 등록, <b>${m.miss}가구</b> 누락. ${S.bd>=4?"부담이 크면 단속만으로 누락을 다 막기 어려워요.":"부담이 낮고 확인이 꼼꼼할수록 실제에 가까워져요."}</p>`; },
       scene:S=>{
         const m=simMiss(S.bd,S.chk), cr=part("crowd","vl",-210,0,{w:140,d:112,n:20,gray:Math.round(m.reg/5)}),
               b1=part("bar","rg",40,0,{w:76,d:66,h:Math.max(10,m.reg*1.5),m:"acc",grow:1}),
               b2=part("bar","ms",210,0,{w:76,d:66,h:Math.max(10,m.miss*1.5),m:"bad",grow:1});
         return {B:[cr,b1,b2],L:[under(cr,"실제 100가구"),above(b1,`등록 ${m.reg}호`),above(b2,`누락 ${m.miss}호`,{tone:m.miss>20?"bad":"mute"})],V:[[40,0,170]]};
       }},
      {n:"통계 자료",k:"개념",h:"옛 호적은 오늘날 귀한 통계 자료예요",
       b:`<p>조선 호적에는 빠진 사람도 있고 어린아이나 여성이 덜 적힌 경우도 있어요. 그래도 몇백 년 치 기록이 남아 있어 가족 크기와 신분 변화를 연구하는 데 큰 도움이 돼요.</p><p>기록의 빈틈과 치우침을 감안해 숫자를 읽는 방법은 <b>stats</b> 앱에서도 이어서 다뤄요.</p>`,
       r:`옛 기록을 그대로 믿기보다 “누가 어떤 목적으로 적었는가”를 함께 따지는 것이 역사 연구의 기본이에요.`,
       scene:()=>{
         const a=part("drawers","dr",-230,0,{w:110,d:56,h:104,open:2}),
               b=part("monitor","mn",0,0,{data:[.25,.4,.52,.66,.6,.82]}),
               c=part("laptop","lt",230,0,{ui:"web"});
         return {B:[a,b,c],L:[under(a,"조선 호적 대장"),above(b,"인구·가족 추이",{tone:"sun"}),under(c,"오늘의 통계 연구")],W:[{...link(a,b),flow:go2(1.7,"sun",1)},{...link(b,c),flow:go2(1.7,"acc",1)}]};
       }}
    ]
  };
})();

/* ═════════ 5. 경국대전: 나라의 법을 책으로 ═════════ */
const GYEONGGUK=(()=>{
  const CLASH=[
    ["세금 기한 다툼","옛 명령은 가을 말, 새 명령은 가을 초로 적혀 고을마다 혼란이 생겼어요."],
    ["땅 경계 분쟁","앞선 임금의 판례와 지방 관행이 달라 같은 소송도 결과가 엇갈렸어요."],
    ["관리 처벌 기준","어느 명령을 꺼내느냐에 따라 같은 잘못의 벌이 크게 달라졌어요."]
  ];
  const STG=[
    {yr:"조선 초",nm:"경제육전",txt:"태조·태종 때 나라의 기본 규칙을 모으기 시작했어요."},
    {yr:"세조 때",nm:"편찬 시작",txt:"흩어진 법령을 호전·형전부터 체계적으로 묶기 시작했어요."},
    {yr:"성종 초",nm:"수정과 보완",txt:"현장에 적용해 보며 빠진 조항을 고치고 다듬었어요."},
    {yr:"1485년",nm:"경국대전 완성",txt:"성종 16년(1485년), 조선의 최고 기본 법전이 최종 완성됐어요."}
  ];
  const JOS=[["이조","관리 인사"],["호조","세금·호구"],["예조","과거·외교"],["병조","군사·국방"],["형조","재판·형벌"],["공조","도로·공사"]];
  const TASKS=[
    {nm:"새 다리 놓기",ok:5,why:"도로·다리·건물 공사는 공조(공전)가 맡아요."},
    {nm:"세금 장부 정리",ok:1,why:"호구·토지·세금 관리는 호조(호전)의 일이에요."},
    {nm:"고을 수령 임명",ok:0,why:"관리를 뽑고 배치하는 일은 이조(이전)가 맡아요."},
    {nm:"절도 사건 재판",ok:4,why:"재판과 형벌 기준은 형조(형전)가 다뤄요."}
  ];
  const RIG=["쉽게 바꿈","자주 고침","균형 유지","신중히 고침","매우 엄격"];
  const ERAS=[
    {yr:"1485년",nm:"경국대전",sp:"기준 완성",txt:"조선 통치의 기본 틀을 한 권에 담았어요."},
    {yr:"1746년",nm:"속대전",sp:"261년 뒤",txt:"영조 때 바뀐 세금·군역 법령을 모아 보충했어요."},
    {yr:"1785년",nm:"대전통편",sp:"300년 뒤",txt:"정조 때 경국대전과 속대전을 한 책으로 통합했어요."},
    {yr:"1865년",nm:"대전회통",sp:"380년 뒤",txt:"고종 때 마지막 종합 법전을 펴낼 때까지 기본 틀이 이어졌어요."}
  ];

  return {
    id:"gyeongguk",title:"경국대전: 나라의 법을 책으로",sub:"흩어진 명령을 한 권의 법전으로 묶으면 나라가 어떻게 달라질까요?",legend:EX,
    key:"경국대전 성종 1485년 육조 이호예병형공 속대전 법전 헌법 조선",
    init:()=>({step:0,cl:0,pk:0,stg:0,tk:0,jo:-1,chg:0,how:1,rig:3,era:0}),
    enter:S=>{ S.jo=-1; },
    changed:(S,k)=>{ if(k==="tk") S.jo=-1; },
    goals:[["법이 서로 부딪히는 문제",0],["1485년 경국대전 완성",1],["육조로 일 나누기",2],["바뀐 법 보충하기",3],["법전의 장점과 한계",4],["오늘의 법체계와 오랜 힘",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["충돌 사건",CLASH[S.cl][0],0],["재판 기준",S.pk===2?"통일 법전":"충돌 남음",1]];
      if(s===1) return [["시기",STG[S.stg].yr,0],["단계",STG[S.stg].nm,1]];
      if(s===2){ const t=TASKS[S.tk]; return [["들어온 일",t.nm,0],["담당 부서",S.jo<0?"골라 보세요":S.jo===t.ok?JOS[S.jo][0]+" 맞아요":"다시 골라요",1]]; }
      if(s===3) return [["기본 법전","경국대전(유지)",0],["보충 방법",S.how?"속대전 덧붙임":"원본 수정",1]];
      if(s===4) return [["안정성",`${20+S.rig*16}%`,0],["현실 대응력",`${100-S.rig*14}%`,1]];
      if(s===5) return [["최상위 법","헌법",0],["세부 기준","법률 · 규칙",1]];
      return [["연도",ERAS[S.era].yr,0],["법전",ERAS[S.era].nm,1],["이어진 기간",ERAS[S.era].sp,0]];
    },
    steps:[
      {n:"법의 충돌",k:"직접 해보기",h:"명령이 여러 개면 서로 부딪혀요",
       b:`<p>교실 규칙이 여러 공책에 다르면 헷갈려요. 조선 초에도 임금마다 내린 명령이 충돌했어요.</p>`,
       c:S=>ctl(picks("충돌 사건","cl",CLASH.map(x=>x[0]),S.cl)+picks("해결 방법","pk",["옛 명령","새 명령","통일 법전"],S.pk))+`<p>${CLASH[S.cl][1]} ${S.pk===2?"<b>통일 법전</b>이면 전국 기준이 같아져요.":"하나만 고르면 다른 고을에서 또 충돌해요."}</p>`,
       scene:S=>{
         const d1=part("doc","d1",-220,-90,{w:54,d:20,h:70,m:S.pk===0?"sun":"white"}),
               d2=part("doc","d2",-220,90,{w:54,d:20,h:70,m:S.pk===1?"sun":"white"}),
               mg=part("person","mg",0,0,{h:60,m:S.pk===2?"green":"bad"}),
               cd=part("safe","cd",220,0,{w:76,d:62,h:84,icon:"doc",m:S.pk===2?"sun":"off",st:S.pk===2?"ok":"off"});
         return {B:[d1,d2,mg,cd],L:[above(d1,"옛 명령"),under(d2,"새 명령"),above(mg,S.pk===2?"기준 통일":"어느 쪽?",{tone:S.pk===2?"ok":"bad"}),under(cd,"통일 법전",{tone:S.pk===2?"sun":"mute"})],W:[{...link(d1,mg,{at:-100}),tone:S.pk===2?"road":"cut"},{...link(d2,mg,{at:-100}),tone:S.pk===2?"road":"cut"},{...link(mg,cd),flow:S.pk===2?go2(1.5,"green",2):null}]};
       }},
      {n:"1485년 완성",k:"직접 해보기",h:"여러 임금을 거쳐 1485년에 완성했어요",legend:"세조 때 본격 편찬을 시작해 성종 16년(1485년)에 완성·반포했어요.",
       b:`<p>나라 법을 한 권에 모으는 일은 단번에 끝나지 않았어요. <b>경국대전</b> 완성 과정을 옮겨 보세요.</p>`,
       c:S=>ctl(range("편찬 순서","stg",S.stg,0,3,1,STG[S.stg].yr,"조선 초","1485년"))+`<p><b>${STG[S.stg].nm}</b>: ${STG[S.stg].txt}</p>`,
       r:`법전은 ‘나라를 다스리는 큰 법전’이라는 뜻을 담고 있어요.`,
       scene:S=>{
         const B=STG.map((g,i)=>part("doc","s"+i,-240+i*160,0,{w:54+i*5,d:22+i*3,h:66+i*14,m:i===S.stg?"sun":i<S.stg?"acc":"off",st:i<=S.stg?"ok":"off"}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${STG[i].yr} ${STG[i].nm}`,{tone:i===S.stg?"sun":i<S.stg?"ok":"mute"})),W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:i<S.stg?go2(1.5,"sun",1):null}))};
       }},
      {n:"육조 나누기",k:"직접 해보기",h:"나라의 일을 여섯 갈래로 나눴어요",
       b:`<p>경국대전은 <b>육조</b>(이·호·예·병·형·공)에 맞춰 여섯 편으로 나뉘었어요. 일을 맡을 조를 골라 보세요.</p>`,
       c:S=>{ const t=TASKS[S.tk]; return ctl(picks("들어온 일","tk",TASKS.map(x=>x.nm),S.tk)+picks("어느 조가 맡을까요?","jo",JOS.map(x=>x[0]),S.jo))+`<p>${S.jo<0?"여섯 부서 중 알맞은 곳을 눌러 보세요.":S.jo===t.ok?`<b>맞아요!</b> ${t.why}`:`${JOS[S.jo][0]}는 ${JOS[S.jo][1]} 담당이에요. 다시 골라 보세요.`}</p>`; },
       scene:S=>{
         const t=TASKS[S.tk], ok=S.jo===t.ok,
               req=part("doc","rq",-240,0,{w:58,d:24,h:76,m:"sun"}),
               pos=[[20,-130],[20,0],[20,130],[220,-130],[220,0],[220,130]],
               bs=JOS.map((j,i)=>part("tower","j"+i,pos[i][0],pos[i][1],{w:74,d:64,h:78,m:i===S.jo?(ok?"green":"bad"):"navy"}));
         return {B:[req,...bs],L:[under(req,t.nm,{tone:"sun"}),...bs.map((b,i)=>(i%3===2?under:above)(b,`${JOS[i][0]}`,{tone:i===S.jo?(ok?"ok":"bad"):"mute"}))],W:S.jo>=0?[{...link(req,bs[S.jo],{at:-110}),flow:go2(1.3,ok?"green":"bad",2)}]:[]};
       }},
      {n:"법 보충하기",k:"직접 해보기",h:"세상이 바뀌면 보충 법전을 덧붙여요",
       b:`<p>시간이 지나 화폐와 시장이 커지면 옛 조항만으로는 부족해요. 조선은 경국대전의 큰 틀을 지키면서 새 법을 덧붙였어요.</p>`,
       c:S=>ctl(picks("달라진 현실","chg",["시장·화폐 확대","군역 제도 변화","새 형벌 기준"],S.chg)+picks("대응 방법","how",["원본 뜯어고치기","보충 법전 덧붙이기"],S.how))+`<p>${S.how?"영조 때 펴낸 <b>속대전</b>처럼 보충 법전을 덧붙여 기본 틀의 권위를 지키면서도 변화를 담았어요.":"기본 법전을 자주 뜯어고치면 나라의 큰 기준 자체가 흔들릴 수 있어요."}</p>`,
       scene:S=>{
         const og=part("doc","og",-200,0,{w:68,d:28,h:96,m:S.how?"acc":"bad"}),
               sp=part("doc","sp",20,0,{w:58,d:24,h:78,m:S.how?"sun":"off",st:S.how?"ok":"off"}),
               of=part("tower","of",230,0,{w:86,d:78,h:106,m:S.how?"green":"steel"});
         return {B:[og,sp,of],L:[above(og,S.how?"경국대전(유지)":"원본 흔들림",{tone:S.how?"ok":"bad"}),under(sp,S.how?"속대전(보충)":"보충 없음",{tone:S.how?"sun":"mute"}),above(of,"조선 관청")],W:[link(og,sp),{...link(sp,of),flow:S.how?go2(1.5,"sun",2):null}]};
       }},
      {n:"장점과 한계",k:"직접 해보기",h:"든든하지만 굳어질 수도 있어요",
       b:`<p>법전을 고치기 어렵게 할수록 안정되지만 변화 대응은 느려져요. 막대를 옮겨 보세요.</p>`,
       c:S=>{ const st=20+S.rig*16, fl=100-S.rig*14; return ctl(range("고치기 어려운 정도","rig",S.rig,1,5,1,RIG[S.rig-1],"쉽게 바꿈","매우 엄격"))+`<p>안정성 <b>${st}%</b>, 대응력 <b>${fl}%</b>. ${S.rig>=4?"기준은 탄탄하지만 낡은 조항이 오래 남아요.":S.rig<=2?"변화는 빠르지만 규칙이 자주 흔들려요.":"안정과 변화의 균형이 중요해요."}</p>`; },
       r:`왕과 관리가 법을 흔들기 어려웠다는 평가와, 개혁이 늦어졌다는 시각이 함께 있어요.`,
       scene:S=>{
         const st=20+S.rig*16, fl=100-S.rig*14;
         const b1=part("bar","st",-160,30,{w:82,d:68,h:st*1.5,m:"acc",grow:1}),
               sf=part("safe","sf",0,-105,{w:68,d:58,h:68,icon:"lock",m:"steel"}),
               b2=part("bar","fl",160,30,{w:82,d:68,h:fl*1.5,m:"sun",grow:1});
         return {B:[sf,b1,b2],L:[above(sf,"법전 기준"),under(b1,`안정성 ${st}%`),under(b2,`대응력 ${fl}%`,{tone:"sun"})],V:[[0,30,175]]};
       }},
      {n:"오늘의 법체계",k:"개념",h:"오늘날에도 법을 층층이 나눠 정리해요",
       b:`<p>경국대전이 큰 틀을 잡고 속대전과 세부 명령이 뒤를 이었듯, 오늘날에도 법을 층층이 나눠요.</p><p>가장 위에 <b>헌법</b>이 있고, 그 아래에 국회가 만드는 <b>법률</b>과 현장에서 쓰는 <b>명령·규칙</b>이 있어요.</p>`,
       r:`아래 단계 규칙이 위 단계 법과 부딪히면 위 법을 따르도록 정해 혼란을 막아요.`,
       scene:()=>{
         const a=part("safe","c1",-220,0,{w:88,d:74,h:112,icon:"shield",m:"acc"}),
               b=part("doc","c2",0,0,{w:66,d:26,h:86,m:"sun"}),
               c=part("pack","c3",220,0,{w:64,d:56,h:52,m:"green",text:"규칙"});
         return {B:[a,b,c],L:[above(a,"헌법(큰 틀)"),under(b,"법률",{tone:"sun"}),above(c,"명령·규칙",{tone:"ok"})],W:[{...link(a,b),arrow:1,flow:go2(1.7,"acc",1)},{...link(b,c),arrow:1,flow:go2(1.7,"green",1)}]};
       }},
      {n:"오랜 지탱",k:"직접 해보기",h:"법전 한 권이 나라를 얼마나 지탱했을까요?",
       b:`<p>1485년 경국대전의 육전 틀은 보충과 통합을 거쳐 조선 말기까지 이어졌어요. 시간표를 옮겨 보세요.</p>`,
       c:S=>{ const e=ERAS[S.era]; return ctl(range("법전의 흐름","era",S.era,0,3,1,e.yr,"1485년","1865년"))+`<p><b>${e.nm}</b>(${e.yr}): ${e.txt}</p>`; },
       r:`정리된 법과 기록은 왕이 바뀌어도 나라가 흔들리지 않게 버텨 주는 기둥이 돼요.`,
       scene:S=>{
         const B=ERAS.map((e,i)=>part("doc","e"+i,-240+i*160,0,{w:58,d:26,h:74+i*14,m:i===S.era?"sun":i<S.era?"acc":"off",st:i<=S.era?"ok":"off"}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${ERAS[i].yr} ${ERAS[i].nm}`,{tone:i===S.era?"sun":i<S.era?"ok":"mute"})),W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:i<S.era?go2(1.5,"sun",1):null}))};
       }}
    ]
  };
})();
