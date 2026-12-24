"use strict";
/* ═════════ 3장: 종이돈과 어음과 환 ═════════ */

/* ───────── 3장 전용 그림 부품 (coinage3*) ───────── */
(()=>{
  // 지폐·보관증·어음: cnt장 겹침, seal(1 네모 도장, 2 둥근 밀랍 인장, 0 없음), lbl 글자
  ART.coinage3Note=(w,d,h,o)=>{
    const m=mat(o,"card"), n=Math.max(1,Math.min(5,o.cnt||1)), seal=o.seal===undefined?1:o.seal;
    const tk=n>1?Math.min(7,(d-4)/n):d*.42, y0=n>1?2:d*.28;
    let s="";
    for(let i=0;i<n;i++){
      const yy=n>1?y0+i*((d-tk-4)/(n-1)):y0;
      s+=cube(0,yy,0,w,tk,h,m);
    }
    const Y=n>1?d-2:y0+tk;
    s+=onF(w*.07,h*.09,w*.86,h*.82,Y,o.st==="bad"?"#fbe2dc":"#fffcf4",'class="k"');
    s+=onF(w*.1,h*.77,w*.8,h*.1,Y,o.st==="bad"?"var(--bad)":o.st==="off"?"#9ca3af":"var(--acc)");
    if(o.lbl){
      s+=word(o.lbl,"F",w*(seal?.41:.5),Y,h*.48,o.fs||16,"#23211d");
      s+=onF(w*.14,h*.2,w*(seal?.52:.72),h*.06,Y,"#b8ad99");
    }else{
      for(let i=0;i<3;i++) s+=onF(w*.14,h*(.58-i*.18),w*(seal?.5:.72),h*.07,Y,i?"#b8ad99":"#6b7280");
    }
    if(seal===1){
      s+=onF(w*.71,h*.2,w*.17,h*.28,Y,"#c0392b",'class="k"');
      s+=onF(w*.75,h*.27,w*.09,h*.14,Y,"rgba(255,245,235,.45)");
    }else if(seal===2){
      const [a,b]=P(w*.79,Y,h*.34);
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="7.5" style="fill:#b4412f"/><circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.8" style="fill:#f8d493"/>`;
    }
    if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.52,38,"#ff6b57",4.2);
    return s;
  };
  SIZE.coinage3Note=[88,28,60];

  // 쇠돈·금화·은화·금괴: kind("iron"|"gold"|"silver"|"bar"), cnt(1~6), lbl 글자
  ART.coinage3Coin=(w,d,h,o)=>{
    const kind=o.kind||"iron", n=Math.max(1,Math.min(6,o.cnt||3));
    const defM=kind==="gold"||kind==="bar"?"sun":kind==="silver"?"steel":"navy";
    const m=mat(o,defM);
    let s="";
    if(kind==="bar"){
      const bw=w*.42, bd=d*.74, bh=Math.min(18,h*.36);
      const pos=[[w*.06,d*.13,0],[w*.52,d*.13,0],[w*.06,d*.13,bh],[w*.52,d*.13,bh],[w*.29,d*.13,bh*2],[w*.29,d*.13,bh*3]];
      for(let i=0;i<n;i++){
        const [bx,by,bz]=pos[i];
        s+=cube(bx,by,bz,bw,bd,bh-1,m)+onT(bx+bw*.18,by+bd*.16,bw*.64,bd*.68,bz+bh-1,"rgba(255,255,255,.32)");
      }
      return s;
    }
    const r=Math.min(w,d)*.36, ch=Math.max(5.5,Math.min(9.5,(h-4)/n));
    for(let i=0;i<n;i++) s+=cyl(w/2,d/2,i*ch,r,ch-1.2,m);
    const tz=n*ch-1.2;
    s+=disc(w/2,d/2,tz,r*.74,"rgba(255,255,255,.22)",'class="k"');
    if(kind==="iron"||o.hole){
      s+=onT(w/2-r*.24,d/2-r*.24,r*.48,r*.48,tz,"#23211d");
      s+=line([[w/2,d/2,tz],[w/2,d/2,tz+9],[w/2+r*.42,d/2+r*.1,tz+12]],"#b8925b",2.4);
    }else if(o.lbl){
      s+=word(o.lbl,"T",w/2,d/2,tz,o.fs||16,kind==="gold"?"#5a3b08":"#23211d");
    }
    return s;
  };
  SIZE.coinage3Coin=[76,76,56];

  // 펼친 상인 장부: cols(2|4), hi(0없음, 1왼쪽, 2오른쪽, 3양쪽균형, 4불일치), rows(1~4), st("ok"|"bad"|"off")
  ART.coinage3Book=(w,d,h,o)=>{
    const cov=mat(o,"navy"), hi=o.hi||0, rows=Math.max(1,Math.min(4,o.rows||3)), cols=o.cols||4;
    const pz=h-2;
    let s=cube(0,0,0,w,d,7,cov);
    s+=cube(4,5,7,w*.44,d-10,pz-7,MAT.white)+cube(w*.52,5,7,w*.44,d-10,pz-7,MAT.white);
    s+=cube(w*.48,4,6,w*.04,d-8,pz-7,MAT.card);
    if(hi===1||hi===3) s+=onT(6,7,w*.4,d-14,pz,"rgba(238,176,74,.28)");
    if(hi===2||hi===3) s+=onT(w*.54,7,w*.4,d-14,pz,hi===3?"rgba(85,166,109,.25)":"rgba(74,159,155,.26)");
    if(hi===4||o.st==="bad") s+=onT(w*.54,7,w*.4,d-14,pz,"rgba(180,65,47,.26)");
    if(cols===4){
      s+=line([[w*.26,7,pz],[w*.26,d-7,pz]],"#d2695e",1.2)+line([[w*.74,7,pz],[w*.74,d-7,pz]],"#d2695e",1.2);
    }
    for(let i=0;i<rows;i++){
      const yy=14+i*((d-26)/Math.max(1,rows));
      s+=onT(10,yy,w*.12,3.5,pz,"#4b5563")+onT(w*.3,yy,w*.12,3.5,pz,"#6b7280");
      s+=onT(w*.58,yy,w*.12,3.5,pz,"#4b5563")+onT(w*.78,yy,w*.12,3.5,pz,hi===4||o.st==="bad"?"#b4412f":"#6b7280");
    }
    if(o.st==="ok") s+=ico("check","S",w*.84,d*.22,pz+6,24,"#3b8152",3.6);
    if(o.st==="bad") s+=ico("x","S",w*.84,d*.22,pz+6,24,"#b4412f",3.6);
    return s;
  };
  SIZE.coinage3Book=[118,82,30];
})();

/* ───────── 레슨 1: 송나라 교자 ───────── */
const JIAOZI=(()=>{
  const CARDS=["쇠돈 맡기기","교자 받기","물건 사기","쇠돈 바꾸기"];
  const SHOW=[2,0,3,1];
  const ERA=[
    ["북송 교자 (11세기)","사천 지방에서 상인이 시작하고, 1024년쯤 나라가 맡아 관리했어요."],
    ["남송 회자 (12세기)","강남 여러 지역으로 퍼지며 세금과 큰 거래에도 널리 쓰였어요."],
    ["원나라 교초 (13세기)","몽골이 세운 원나라에서는 나라 전체의 중심 돈으로 지폐를 썼어요."]
  ];
  return {
    id:"jiaozi",title:"송나라 교자",sub:"무거운 쇠돈 대신 종이 영수증이 돈이 된 이야기예요.",
    legend:EX,key:"송나라 교자 철전 사천 지폐 종이돈 교초",
    init:()=>({step:0,silk:3,way:1,ord:[],vaultOk:0,print:1,era:0}),
    enter:S=>{ S.ord=[]; },
    acts:{
      pickOrd:(S,v)=>{ const k=+v; if(!S.ord.includes(k)&&S.ord.length<4) S.ord.push(k); },
      ordReset:S=>{ S.ord=[]; }
    },
    goals:[["무거운 쇠돈의 불편함",0],["맡기고 영수증 받기",1],["종이돈이 도는 순서",3],["너무 많이 찍을 때의 문제",5],["원나라로 이어진 지폐",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["살 비단",S.silk+"필",0],["필요한 쇠돈",S.silk*15+"kg",1]];
      if(s===1) return [["들고 갈 무게",S.way?"종이 1장":"75kg",1]];
      if(s===2) return [["시기","11세기 북송",0],["지역","사천 지방",0]];
      if(s===3){ const ok=S.ord.length===4&&S.ord.every((k,i)=>k===i); return [["고른 순서",S.ord.length+" / 4",0],["결과",S.ord.length<4?"고르는 중":ok?"맞아요":"다시 맞춰요",1]]; }
      if(s===4) return [["금고 쇠돈",S.vaultOk?"비어 있음":"넉넉함",0],["교자 쓰임",S.vaultOk?"거절당함":"잘 쓰임",1]];
      if(s===5) return [["찍은 교자",S.print+"배",0],["교자 1관 값어치",Math.round(100/S.print)+"%",1]];
      return [["시대",ERA[S.era][0],1]];
    },
    steps:[
      {n:"무거운 돈",k:"직접 해보기",h:"비단 살 때 쇠돈이 한 수레예요",
       b:`<p>11세기 송나라 사천에서는 무거운 <b>철전(쇠돈)</b>을 썼어요. 비단 1필이 쇠돈 15kg이라고 해 봐요.</p>`,
       c:S=>ctl(range("살 비단 수","silk",S.silk,1,5,1,S.silk+"필","1필","5필"))+`<p>쇠돈 <b>${S.silk*5}관(${S.silk*15}kg)</b>이 필요해요. ${S.silk===1?"겨우 메고 갈 만하지만 벌써 무거워요.":S.silk<4?"혼자 들기 벅차 지게나 말이 필요해요.":"수레에 실어야 해서 느리고 위험해요."}</p>`,
       r:`철전은 구리 동전보다 값이 낮아 같은 물건을 살 때 훨씬 많이 챙겨야 했어요.`,
       scene:S=>{
         const m=part("person","mer",-245,15,{m:"acc"}), sk=part("pack","silk",235,10,{w:54,d:48,h:38,m:"sun",text:S.silk+"필",fs:15});
         const cs=seq(S.silk,i=>part("coinage3Coin","c"+i,-130+i*62,((i%2)-.5)*84,{kind:"iron",cnt:4,w:48,d:48,h:42,delay:i*40}));
         return {B:[m,...cs,sk],L:[under(m,"상인"),above(cs[Math.floor(S.silk/2)],`쇠돈 ${S.silk*15}kg`,{tone:S.silk>=4?"bad":"sun"}),under(sk,"비단 가게")],W:[link(m,sk,{off:95})],V:[[-245,0,0],[245,0,0]]};
       }},
      {n:"영수증",k:"직접 해보기",h:"쇠돈은 맡기고 종이 한 장을 받아요",
       b:`<p>무거운 쇠돈을 매번 끌고 다니기 힘들자, 믿을 만한 가게에 쇠돈을 맡기고 <b>보관 영수증</b>을 받아 다니기 시작했어요.</p>`,
       c:S=>ctl(picks("어떻게 가져갈까요?","way",["쇠돈 75kg 직접 들기","맡기고 영수증 받기"],S.way))+`<p>${S.way?"쇠돈은 금고에 안전하게 두고, <b>가벼운 종이 한 장</b>만 주머니에 넣어 시장으로 가요.":"75kg이나 되는 쇠돈을 직접 싣고 가느라 시간과 품이 크게 들어요."}</p>`,
       scene:S=>{
         const v=part("safe","vault",-215,-55,{m:"steel"}), c=part("coinage3Coin","iron",S.way?-215:-10,S.way?85:10,{kind:"iron",cnt:5});
         const n=part("coinage3Note","note",S.way?10:10,S.way?-30:-140,{lbl:"25관",seal:1,m:S.way?"card":"off",st:S.way?"ok":"off"});
         const m=part("tower","mkt",225,0,{w:86,d:78,h:108,m:"white"});
         return {B:[v,c,n,m],L:[above(v,"보관 가게"),under(c,S.way?"금고에 보관":"75kg 운반",{tone:S.way?"ok":"bad"}),above(n,S.way?"종이 영수증":"영수증 안 씀",{tone:S.way?"sun":"mute"}),under(m,"시장")],W:[{...link(S.way?n:c,m),flow:go2(S.way?1.2:3,S.way?"green":"bad")}]};
       }},
      {n:"교자",k:"개념",h:"11세기 사천에서 교자가 태어났어요",
       b:`<p>사천의 큰 상인 집 16곳이 모여 함께 영수증을 내주었고, 이를 <b>교자(交子)</b>라고 불렀어요. 서로 바꿔 쓴다는 뜻이에요.</p><p>나중에 일부 상인이 쇠돈을 못 돌려주는 일이 생기자, 북송 정부가 직접 관청을 세워 교자를 관리했어요.</p>`,
       r:`교자는 세계에서 널리 알려진 가장 이른 시기 종이돈 가운데 하나예요. 1024년쯤 나라가 직접 찍기 시작했어요.`,
       scene:()=>{
         const sh=part("tower","shop",-230,20,{w:84,d:76,h:96,m:"card"}), nt=part("coinage3Note","note",0,-10,{w:98,d:30,h:68,cnt:3,lbl:"교자",seal:1}), gv=part("tower","gov",230,20,{w:92,d:82,h:118,m:"acc"});
         return {B:[sh,nt,gv],L:[under(sh,"사천 상인들"),above(nt,"종이돈 교자",{tone:"sun"}),under(gv,"나라 관청 관리")],W:[{...link(sh,nt),flow:go2(1.8,"sun",1)},{...link(nt,gv),flow:go2(1.8,"acc",1)}]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"종이 한 장이 돈이 되는 순서예요",
       b:`<p>종이 영수증이 실제로 돈 구실을 하려면 네 단계가 이어져야 해요. 알맞은 차례대로 눌러 보세요.</p>`,
       c:S=>{
         const ok=S.ord.length===4&&S.ord.every((k,i)=>k===i);
         return ctl(`<div class="lb">차례대로 누르기 (${S.ord.length}/4)</div><div class="picks">${SHOW.map(k=>{ const ix=S.ord.indexOf(k); return `<button type="button" data-run="pickOrd" data-text="${k}" aria-pressed="${ix>=0}">${ix>=0?(ix+1)+". ":""}${CARDS[k]}</button>`; }).join("")}</div>`+GAP+act("ordReset","다시 고르기",1))+`<p>${S.ord.length===0?"무거운 쇠돈을 먼저 어떻게 해야 할지 골라 보세요.":S.ord.length<4?`고른 순서: ${S.ord.map(k=>CARDS[k]).join(" → ")}`:ok?"<b>딱 맞아요!</b> 맡기고, 받고, 물건을 산 뒤, 필요할 때 쇠돈으로 바꾸는 흐름이에요.":"순서가 어긋났어요. 쇠돈을 먼저 맡겨야 교자를 받을 수 있어요. 다시 해 보세요."}</p>`;
       },
       scene:S=>{
         const pos=[-270,-90,90,270], ok=S.ord.length===4&&S.ord.every((k,i)=>k===i);
         const toneOf=k=>{ const ix=S.ord.indexOf(k); if(ix<0) return "off"; if(S.ord.length<4) return "sun"; return ok?"ok":"bad"; };
         const B=[
           part("coinage3Coin","o0",pos[0],-20,{kind:"iron",cnt:4,st:toneOf(0)==="off"?"off":"ok"}),
           part("coinage3Note","o1",pos[1],20,{lbl:"교자",seal:1,m:toneOf(1)==="bad"?"bad":toneOf(1)==="off"?"off":"card"}),
           part("pack","o2",pos[2],-20,{w:52,d:46,h:38,m:toneOf(2)==="bad"?"bad":toneOf(2)==="off"?"off":"sun",text:"물건",fs:14}),
           part("safe","o3",pos[3],20,{m:toneOf(3)==="bad"?"bad":toneOf(3)==="off"?"off":"steel"})
         ];
         const L=B.map((b,i)=>{ const ix=S.ord.indexOf(i), t=ix>=0?`${ix+1}. ${CARDS[i]}`:CARDS[i], tn=ix<0?"mute":S.ord.length<4?"sun":ok?"ok":"bad"; return i%2?under(b,t,{tone:tn}):above(b,t,{tone:tn}); });
         const W=[]; for(let i=0;i<S.ord.length-1;i++) W.push({...link(B[S.ord[i]],B[S.ord[i+1]],{off:i%2?26:-26}),tone:S.ord.length===4&&!ok?"bad":"sun",arrow:1});
         return {B,L,W,V:[[-280,-30,0],[280,30,0]]};
       }},
      {n:"바꿀 약속",k:"직접 해보기",h:"언제든 쇠돈으로 바꿔 준다는 믿음",
       b:`<p>종이 자체는 값이 거의 없어요. 교자가 돈으로 통하는 까닭은 가게에 가면 <b>언제든 쇠돈으로 바꿔 준다</b>는 약속 덕분이에요.</p>`,
       c:S=>ctl(picks("가게 금고에 쇠돈이 있나요?","vaultOk",["쇠돈이 넉넉함","금고가 비어 있음"],S.vaultOk))+`<p>${S.vaultOk?"금고가 비었다는 걸 알면 상인이 교자를 받지 않아요. <b>약속이 깨지면 종이조각</b>이 돼요.":"언제든 쇠돈으로 바꿀 수 있으니, 상인도 마음 놓고 교자를 돈처럼 받아요."}</p>`,
       scene:S=>{
         const nt=part("coinage3Note","note",-210,0,{lbl:"10관",seal:1,st:S.vaultOk?"bad":"ok"}), v=part("safe","vault",10,-40,{st:S.vaultOk?"bad":"ok"}), c=part("coinage3Coin","iron",10,95,{kind:"iron",cnt:S.vaultOk?1:5,st:S.vaultOk?"off":"ok"}), p=part("person","mer",220,0,{m:S.vaultOk?"bad":"acc"});
         return {B:[nt,v,c,p],L:[above(nt,"교자 10관",{tone:"sun"}),above(v,S.vaultOk?"바꿀 돈 없음":"교환 약속",{tone:S.vaultOk?"bad":"ok"}),under(c,S.vaultOk?"빈 금고":"쇠돈 넉넉"),under(p,S.vaultOk?"안 받아요":"받아요",{tone:S.vaultOk?"bad":"ok"})],W:[{...link(nt,v),tone:S.vaultOk?"cut":"road",flow:S.vaultOk?null:go2(1.5,"green")},{...link(v,p),tone:S.vaultOk?"cut":"road",flow:S.vaultOk?null:go2(1.5,"sun")}]};
       }},
      {n:"많이 찍으면",k:"직접 해보기",h:"교자를 너무 많이 찍으면요?",legend:SIM,
       b:`<p>금고에 쇠돈이 100관 있는데 교자를 몇 배로 찍어 냈어요. 교자 한 장 값은 어떻게 변할까요?</p>`,
       c:S=>ctl(range("찍어 낸 교자 양","print",S.print,1,5,1,S.print+"배 ("+S.print*100+"관)","1배","5배"))+`<p>교자 한 장 값어치는 <b>${Math.round(100/S.print)}%</b>예요. ${S.print===1?"금고만큼만 찍어 값이 탄탄해요.":S.print<4?"종이가 흔해져 물건 값이 올라요.":"값이 크게 떨어져 교자를 꺼려요."}</p>`,
       r:`송나라 후기에 전쟁 비용 때문에 지폐를 많이 찍어 값이 떨어진 일이 있었어요.`,
       scene:S=>{
         const v=part("safe","vault",-240,-40), c=part("coinage3Coin","iron",-240,95,{kind:"iron",cnt:3});
         const n=part("coinage3Note","note",-10,0,{cnt:S.print,lbl:S.print*100+"관",seal:1,m:S.print>3?"bad":S.print>1?"sun":"card"});
         const b=part("bar","val",220,0,{h:Math.round(160/S.print),m:S.print>3?"bad":S.print>1?"sun":"green",grow:1});
         return {B:[v,c,n,b],L:[above(v,"쇠돈 100관 고정",{tone:"mute"}),above(n,`교자 ${S.print}배`,{tone:S.print>2?"bad":"sun"}),above(b,`값어치 ${Math.round(100/S.print)}%`,{tone:S.print>2?"bad":"ok"}),under(b,"교자 1관 값")],W:[link(v,n),link(n,b)],V:[[220,0,170]]};
       }},
      {n:"이어진 길",k:"직접 해보기",h:"송나라에서 원나라로 이어졌어요",
       b:`<p>사천의 종이돈은 남송을 거쳐, 몽골이 세운 <b>원나라</b>에서 전국 지폐로 커졌어요.</p>`,
       c:S=>ctl(picks("시대별 지폐","era",["북송 교자","남송 회자","원나라 교초"],S.era))+`<p><b>${ERA[S.era][0]}</b>: ${ERA[S.era][1]}</p>`,
       r:`마르코 폴로는 원나라에서 종이로 온 나라가 물건을 사는 모습에 놀라워했어요.`,
       scene:S=>{
         const B=[
           part("coinage3Note","e0",-220,30,{cnt:1,lbl:"교자",seal:1,m:S.era===0?"sun":"card"}),
           part("coinage3Note","e1",0,0,{cnt:2,lbl:"회자",seal:1,m:S.era===1?"sun":"white"}),
           part("coinage3Note","e2",220,-30,{cnt:4,lbl:"교초",seal:1,m:S.era===2?"sun":"acc"})
         ];
         const g=S.era===2?[part("globe","gl",220,120,{w:72,d:72,h:92})]:[];
         const L=[above(B[0],"11세기 사천",{tone:S.era===0?"sun":"mute"}),under(B[1],"12세기 확산",{tone:S.era===1?"sun":"mute"}),above(B[2],"13세기 전국",{tone:S.era===2?"sun":"mute"}),...(g.length?[under(g[0],"유럽에도 전해짐")]:[])];
         return {B:[...B,...g],L,W:[{...link(B[0],B[1]),arrow:1},{...link(B[1],B[2]),arrow:1}]};
       }}
    ]
  };
})();

/* ───────── 레슨 2: 유럽 은행권의 시작 ───────── */
const GOLDSMITH=(()=>{
  const SHOPS=["빵집","옷감상","향신료상","목수"];
  const resetSim=S=>{ S.tr=0; S.vis=0; S.at=0; S.r=rng(31); };
  return {
    id:"goldsmith",title:"유럽 은행권의 시작",sub:"금 세공인의 보관증이 은행권으로 바뀐 과정을 따라가요.",
    legend:EX,key:"금 세공인 보관증 은행권 런던 지폐 중앙은행",
    init:()=>({step:0,gold:3,pay:1,tr:0,vis:0,at:0,r:rng(31),vaultG:20,mult:2,issuer:0,ask:30}),
    enter:S=>{ resetSim(S); },
    acts:{
      circ:S=>{
        if(S.tr>=10) return false;
        S.tr++;
        S.at=(S.at+1+Math.floor(S.r()*3))%4;
        if(S.r()<.15) S.vis++;
        if(S.tr>=10) return false;
      },
      creset:resetSim
    },
    goals:[["금 세공인에게 금 맡기기",0],["보관증으로 바로 값 치르기",1],["보관증이 시장에 도는 모습",2],["금보다 많이 내줄 때",3],["은행권과 믿음의 한계",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["맡긴 금",S.gold+"덩이",0],["보관증","금 "+S.gold+"덩이",1]];
      if(s===1) return [["금고 이동",S.pay?"0번":"2번",1]];
      if(s===2) return [["시장 거래",S.tr+" / 10번",0],["금고 방문",S.vis+"번",1]];
      if(s===3) return [["금고의 금",S.vaultG+"냥",0],["내준 보관증",S.vaultG*S.mult+"냥",1]];
      if(s===4) return [["바뀐 이름","보관증 → 은행권",1]];
      if(s===5) return [["발행 주체",S.issuer?"중앙은행 1곳":"민간 은행 여럿",1]];
      return [["찾으러 온 금",S.ask+"냥",1],["금고 보유량","40냥",0]];
    },
    steps:[
      {n:"금 맡기기",k:"직접 해보기",h:"튼튼한 금고에 금을 맡기고 영수증을 받아요",
       b:`<p>17세기 런던 같은 도시에서 상인들은 도둑이 걱정돼, 튼튼한 금고를 가진 <b>금 세공인</b>에게 금을 맡기고 <b>보관증</b>을 받았어요.</p>`,
       c:S=>ctl(range("맡길 금괴 수","gold",S.gold,1,5,1,S.gold+"덩이","1덩이","5덩이"))+`<p>금 ${S.gold}덩이를 금고에 넣고, “<b>금 ${S.gold}덩이를 맡겼음</b>”이라고 적은 보관증을 받아 가요.</p>`,
       scene:S=>{
         const p=part("person","mer",-230,20,{m:"acc"}), v=part("safe","vault",0,-40,{m:"steel"}), g=part("coinage3Coin","gold",0,90,{kind:"bar",cnt:S.gold});
         const n=part("coinage3Note","rcpt",220,10,{seal:2,lbl:"금 "+S.gold,m:"white"});
         return {B:[p,v,g,n],L:[under(p,"상인"),above(v,"금 세공인 금고"),under(g,`금 ${S.gold}덩이`,{tone:"sun"}),above(n,"보관증",{tone:"ok"})],W:[{...link(p,v),flow:go2(1.6,"sun")},{...link(v,n),flow:go2(1.6,"acc",1)}]};
       }},
      {n:"직접 결제",k:"직접 해보기",h:"금을 안 찾고 보관증만 넘겨 값을 치러요",
       b:`<p>물건을 살 때마다 금고에서 금을 꺼내 주고, 받은 사람이 다시 맡기면 번거로워요. 아예 보관증만 넘기면 어떨까요?</p>`,
       c:S=>ctl(picks("값 치르는 방법","pay",["금을 꺼내 주고 다시 맡기기","보관증만 바로 넘기기"],S.pay))+`<p>${S.pay?"금은 금고에 그대로 두고 <b>보관증만 건네면</b> 거래가 끝나요. 훨씬 빠르고 안전해요.":"금을 꺼내 옮기고 다시 맡기는 동안 무겁고 도둑맞을 걱정도 커요."}</p>`,
       scene:S=>{
         const v=part("safe","vault",0,-120,{m:"steel"}), g=part("coinage3Coin","gold",110,-120,{kind:"bar",cnt:3});
         const a=part("person","buy",-220,70,{m:"acc"}), b=part("person","sell",220,70,{m:"green"});
         const n=part("coinage3Note","rcpt",0,70,{seal:2,lbl:"금 3",m:S.pay?"sun":"off",st:S.pay?"ok":"off"});
         const W=S.pay?[{...link(a,n),flow:go2(1.3,"green")},{...link(n,b),flow:go2(1.3,"green")}]:[{...link(v,a),flow:go2(1.8,"sun")},{...link(a,b),flow:go2(1.8,"sun")},{...link(b,v),flow:go2(1.8,"sun")}];
         return {B:[v,g,a,n,b],L:[above(v,"금고 (금은 그대로)"),under(a,"사는 상인"),above(n,S.pay?"보관증 이동":"보관증 미사용",{tone:S.pay?"ok":"mute"}),under(b,"파는 상인")],W};
       }},
      {n:"돌아다님",k:"직접 해보기",h:"보관증이 여러 손을 거치며 돈처럼 돌아요",legend:SIM,
       b:`<p>보관증이 ‘가져온 사람에게 금을 내준다’는 글로 바뀌자, 시장에서 <b>현금처럼 계속 돌았어요.</b> 10번 거래를 돌려 보세요.</p>`,
       c:S=>ctl(playBtn("circ","10번 거래 돌리기",360)+act("creset","처음부터",1))+`<p>${!S.tr?"버튼을 눌러 보관증이 가게 사이를 어떻게 오가는지 보세요.":S.tr<10?`${S.tr}번째 거래: 보관증이 <b>${SHOPS[S.at]}</b>에 있어요. 금고 방문은 ${S.vis}번이에요.`:`거래 10번 동안 금고를 찾은 건 <b>${S.vis}번</b>뿐이에요. 금은 대부분 금고에 가만히 있어요.`}</p>`,
       scene:S=>{
         const v=part("safe","vault",0,-140,{m:"steel"}), g=part("coinage3Coin","gold",110,-140,{kind:"bar",cnt:4});
         const xs=[-240,-80,80,240], sh=SHOPS.map((t,i)=>part("tower","s"+i,xs[i],65,{w:68,d:62,h:74,m:i===S.at&&S.tr?"sun":"white"}));
         const nt=part("coinage3Note","rcpt",xs[S.at],65,{z:78,w:62,d:20,h:44,seal:2,lbl:"금 1",fs:13,m:"sun"});
         return {B:[v,g,...sh,nt],L:[above(v,`금고 방문 ${S.vis}번`,{tone:"mute"}),...sh.map((b,i)=>under(b,SHOPS[i],{tone:i===S.at&&S.tr?"sun":"mute"}))],W:[link(sh[0],sh[1]),link(sh[1],sh[2]),link(sh[2],sh[3]),...(S.vis?[link(sh[S.at],v,{tone:"sun"})]:[])],V:[[-260,-140,0],[260,120,0]]};
       }},
      {n:"더 내주면",k:"직접 해보기",h:"맡긴 금보다 보관증을 더 내주기 시작했어요",
       b:`<p>금을 찾으러 오는 사람이 적다는 걸 안 세공인은, 금고의 금을 믿고 <b>보관증을 더 써서</b> 빌려주고 이자를 받았어요.</p>`,
       c:S=>{
         const iss=S.vaultG*S.mult, ex=iss-S.vaultG;
         return ctl(range("금고의 금","vaultG",S.vaultG,10,50,10,S.vaultG+"냥","10냥","50냥")+range("보관증 발행 배수","mult",S.mult,1,4,1,S.mult+"배","1배","4배"))+`<p>금고에 ${S.vaultG}냥이 있는데 보관증은 <b>${iss}냥</b>어치예요. ${ex?`실제 금 없이 약속만으로 <b>${ex}냥</b>이 더 돌고 있어요.`:"금고에 있는 금만큼만 딱 맞춰 내주었어요."}</p>`;
       },
       scene:S=>{
         const iss=S.vaultG*S.mult, v=part("safe","vault",-230,0,{m:"steel"}), g=part("bar","bg",-30,0,{h:S.vaultG*1.1,m:"sun",grow:1}), n=part("bar","bn",160,0,{h:Math.min(200,iss*1.1),m:S.mult>2?"bad":S.mult>1?"acc":"green",grow:1});
         return {B:[v,g,n],L:[under(v,"금고"),above(g,`금 ${S.vaultG}냥`,{tone:"sun"}),above(n,`보관증 ${iss}냥`,{tone:S.mult>2?"bad":"ok"}),under(n,S.mult>1?`약속 +${iss-S.vaultG}냥`:"금과 같음")],W:[link(v,g),link(g,n)],V:[[160,0,210]]};
       }},
      {n:"은행권",k:"개념",h:"세공인의 보관증이 은행권이 되었어요",
       b:`<p>처음엔 손으로 금액과 이름을 적어 주었지만, 나중에는 딱 떨어지는 금액을 인쇄해 누구나 쓰게 만들었어요.</p><p>이렇게 금 세공인이 은행가로 바뀌면서 보관증은 <b>은행권(Banknote)</b>이 되었어요.</p>`,
       r:`영어 ‘banknote’는 은행(bank)이 내준 약속 쪽지(note)라는 뜻이에요.`,
       scene:()=>{
         const n1=part("coinage3Note","n1",-230,20,{seal:2,lbl:"보관증",m:"card"}), n2=part("coinage3Note","n2",0,0,{seal:2,cnt:2,lbl:"10파운드",m:"white",fs:14}), bk=part("tower","bk",220,-20,{w:94,d:82,h:122,m:"acc"}), n3=part("coinage3Note","n3",220,95,{seal:2,cnt:3,lbl:"은행권",m:"sun",fs:14});
         return {B:[n1,n2,bk,n3],L:[above(n1,"1. 손글씨 보관증"),under(n2,"2. 정액 인쇄"),above(bk,"3. 근대 은행",{tone:"sun"}),under(n3,"은행권 발행")],W:[{...link(n1,n2),arrow:1},{...link(n2,bk),arrow:1}]};
       }},
      {n:"은행 vs 나라",k:"직접 해보기",h:"은행이 찍는 돈과 나라가 찍는 돈의 차이",
       b:`<p>초기 유럽에서는 민간 은행마다 각자 은행권을 찍었어요. 나중에 한 나라의 <b>중앙은행</b>이 도맡게 된 까닭을 비교해 봐요.</p>`,
       c:S=>ctl(picks("누가 은행권을 찍나요?","issuer",["민간 은행 여럿","중앙은행 한 곳"],S.issuer))+`<p>${S.issuer?"<b>중앙은행</b> 한 곳이 찍으면 모양과 규칙이 같아 전국 어디서나 믿고 쓸 수 있어요.":"은행마다 모양도 다르고, 그중 한 은행이 문을 닫으면 그 은행권은 <b>바꾸기 어려워져요.</b>"}</p>`,
       scene:S=>{
         if(!S.issuer){
           const b0=part("tower","b0",-210,-120,{w:74,d:66,h:90,m:"acc"}), b1=part("tower","b1",-210,10,{w:74,d:66,h:90,m:"green"}), b2=part("tower","b2",-210,140,{w:74,d:66,h:90,m:"bad",st:"bad"});
           const n0=part("coinage3Note","m0",40,-120,{w:76,d:24,h:52,seal:2,lbl:"A은행",fs:13,m:"white"}), n1=part("coinage3Note","m1",40,10,{w:76,d:24,h:52,seal:2,lbl:"B은행",fs:13,m:"card"}), n2=part("coinage3Note","m2",40,140,{w:76,d:24,h:52,seal:2,lbl:"C은행",fs:13,st:"bad"});
           return {B:[b0,b1,b2,n0,n1,n2],L:[above(n0,"A권 통용",{tone:"ok"}),above(n1,"B권 통용",{tone:"ok"}),above(n2,"C은행 파산",{tone:"bad"})],W:[link(b0,n0),link(b1,n1),link(b2,n2,{tone:"cut"})],V:[[-220,-150,0],[90,160,0]]};
         }
         const cb=part("tower","cb",-190,0,{w:102,d:90,h:132,m:"acc",icon:"crown"}), nt=part("coinage3Note","cn",30,0,{cnt:4,seal:2,lbl:"중앙은행",fs:13,m:"sun"}), cr=part("crowd","cr",230,0,{w:120,d:100,n:8});
         return {B:[cb,nt,cr],L:[above(cb,"중앙은행 한 곳"),above(nt,"통일된 은행권",{tone:"ok"}),under(cr,"전국에서 믿고 사용")],W:[{...link(cb,nt),flow:go2(1.5,"sun")},{...link(nt,cr),flow:go2(1.5,"green")}]};
       }},
      {n:"깨진 믿음",k:"직접 해보기",h:"한꺼번에 찾으러 오면 믿음이 흔들려요",
       b:`<p>금고에 금 40냥이 있는데 보관증 100냥을 내주었어요. 사람들이 금을 찾으러 오면 어떨까요?</p>`,
       c:S=>{
         const over=S.ask>40;
         return ctl(range("금을 찾으러 온 양","ask",S.ask,10,100,10,S.ask+"냥","10냥","100냥"))+`<p>${over?`금고가 40냥뿐이라 <b>${S.ask-40}냥이 모자라요.</b> 못 돌려주면 믿음이 무너져요.`:`40냥 안에서 모두 바꿔 줄 수 있어 <b>믿음이 유지돼요.</b>`}</p>`;
       },
       r:`금고 비율과 예금 인출 사태는 4장에서 자세히 다뤄요.`,
       scene:S=>{
         const over=S.ask>40, cr=part("crowd","cr",-220,0,{w:130,d:110,n:Math.max(2,Math.round(S.ask/10)),m:over?"bad":"acc"});
         const v=part("safe","vault",40,0,{st:over?"bad":"ok"}), b=part("bar","need",230,0,{h:S.ask*1.6,m:over?"bad":"green",grow:1});
         return {B:[cr,v,b],L:[under(cr,`찾는 양 ${S.ask}냥`),above(v,over?"금 부족!":"금고 40냥",{tone:over?"bad":"ok"}),above(b,over?`${S.ask-40}냥 부족`:"교환 가능",{tone:over?"bad":"ok"})],W:[{...link(cr,v),flow:go2(over?.9:2,over?"bad":"sun",over?3:1)}],V:[[230,0,175]]};
       }}
    ]
  };
})();

/* ───────── 레슨 3: 어음과 약속 ───────── */
const BILL=(()=>{
  const PARTS=[
    ["발행인 (주는 이)","돈을 갚겠다고 약속하는 사람이에요. 직접 도장이나 서명을 남겨요."],
    ["받는 이","약속한 날짜에 돈을 받을 사람이에요. 다른 사람에게 넘길 수도 있어요."],
    ["금액 (은 100냥)","정확히 얼마를 줄지 숫자와 글자로 또렷하게 적어요."],
    ["만기일 (60일 뒤)","돈을 돌려받기로 약속한 날짜예요. 이 날이 지나야 현금을 받아요."]
  ];
  const WHYS=[
    [1,"<b>맞아요!</b> 오래 약속을 지켜 온 신용과 서명이 종이 한 장에 힘을 줘요."],
    [0,"종이가 고급이라고 돈을 갚는 건 아니에요. 발행인의 약속과 신용이 핵심이에요."],
    [1,"<b>맞아요!</b> 금액·기한이 또렷하고 믿을 만한 보증인이 있으면 안심할 수 있어요."],
    [0,"누가 갚을지 적혀 있지 않으면 만기일에 돈을 받아낼 길이 없어요."]
  ];
  return {
    id:"bill",title:"어음과 약속",sub:"먼 곳으로 무거운 돈을 옮기지 않고 종이 한 장으로 갚아요.",
    legend:EX,key:"어음 환어음 만기일 어음할인 부도 수프타자 신용",
    init:()=>({step:0,ship:1,part:0,days:60,passed:30,face:200,disc:4,fail:0,why:0}),
    enter:()=>{},
    goals:[["먼 곳으로 돈 보내기",0],["어음에 적히는 네 가지",1],["만기일과 어음 할인 계산",2],["부도와 신용의 중요성",4],["어음을 믿는 까닭 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보내는 방식",S.ship?"어음 1장":"은화 100냥",1]];
      if(s===1) return [["살펴보는 칸",PARTS[S.part][0],1]];
      if(s===2){ const rem=Math.max(0,S.days-S.passed); return [["만기일까지",rem?rem+"일 남음":"만기 도착!",1]]; }
      if(s===3){ const cut=S.face*S.disc/100; return [["바로 받는 돈",S.face-cut+"냥",1],["깎인 돈",cut+"냥",0]]; }
      if(s===4) return [["만기일 결과",S.fail?"부도 (연쇄 피해)":"정상 결제",1]];
      if(s===5) return [["옛 어음","수프타자 · 환어음",0]];
      return [["판단",WHYS[S.why][0]?"믿을 만해요":"믿기 어려워요",1]];
    },
    steps:[
      {n:"먼 길 위험",k:"직접 해보기",h:"먼 도시로 은화를 싣고 가기엔 너무 위험해요",
       b:`<p>먼 도시 상인에게 은화 100냥을 보내야 해요. 무거운 은화를 마차에 싣고 산길을 넘으면 도둑과 운반비가 큰 걱정이에요.</p>`,
       c:S=>ctl(picks("어떻게 보낼까요?","ship",["은화 100냥 직접 운반","어음 종이 1장 보내기"],S.ship))+`<p>${S.ship?"종이에 <b>“저쪽 지점에서 100냥을 내주시오”</b>라고 적어 보내면, 무거운 은화를 옮기지 않아도 돼요.":"무거운 은화를 싣고 먼 길을 가다 보면 도둑을 만나거나 운반비가 크게 들어요."}</p>`,
       scene:S=>{
         const a=part("tower","c1",-245,0,{w:84,d:76,h:104,m:"card"}), b=part("tower","c2",245,0,{w:84,d:76,h:104,m:"acc"});
         const mid=S.ship?part("coinage3Note","mid",0,0,{seal:2,lbl:"100냥",m:"sun"}):part("coinage3Coin","mid",0,0,{kind:"silver",cnt:5});
         return {B:[a,mid,b],L:[above(a,"보내는 도시"),under(mid,S.ship?"가벼운 어음 1장":"무거운 은화",{tone:S.ship?"ok":"bad"}),above(b,"받는 도시")],W:[{...link(a,mid),flow:go2(S.ship?1.2:3,S.ship?"green":"bad")},{...link(mid,b),flow:go2(S.ship?1.2:3,S.ship?"green":"bad")}]};
       }},
      {n:"어음 읽기",k:"직접 해보기",h:"어음 한 장에 네 가지 약속이 적혀 있어요",
       b:`<p><b>어음</b>은 “누가, 누구에게, 언제, 얼마를 주겠다”고 적어 놓은 약속 증서예요. 각 칸을 눌러 확인해 봐요.</p>`,
       c:S=>ctl(picks("어느 칸을 볼까요?","part",["발행인","받는 이","금액","만기일"],S.part))+`<p><b>${PARTS[S.part][0]}</b>: ${PARTS[S.part][1]}</p>`,
       scene:S=>{
         const lbls=["갑 상인","을 상인","100냥","60일 뒤"];
         const nt=part("coinage3Note","bill",0,0,{w:112,d:32,h:78,seal:2,lbl:lbls[S.part],m:"white"});
         const p0=part("person","p0",-230,-70,{m:S.part===0?"sun":"navy"}), p1=part("person","p1",230,-70,{m:S.part===1?"sun":"navy"});
         const c0=part("coinage3Coin","c0",-190,115,{kind:"silver",cnt:3,m:S.part===2?"sun":"steel"}), cl=part("clock","cl",190,115,{t:.5,w:64,d:64,h:76});
         return {B:[p0,p1,nt,c0,cl],L:[above(p0,"발행인 갑",{tone:S.part===0?"sun":"mute"}),above(p1,"받는 이 을",{tone:S.part===1?"sun":"mute"}),above(nt,lbls[S.part],{tone:"sun"}),under(c0,"은 100냥",{tone:S.part===2?"sun":"mute"}),under(cl,"60일 뒤",{tone:S.part===3?"sun":"mute"})],W:[link(p0,nt),link(nt,p1),link(c0,nt),link(cl,nt)]};
       }},
      {n:"만기 날짜",k:"직접 해보기",h:"약속한 날짜가 되어야 돈을 받아요",
       b:`<p>어음에 적힌 돈을 갚는 날이 <b>만기일</b>이에요. 약속 기간과 지난 날짜를 움직여 언제 현금을 받는지 계산해 봐요.</p>`,
       c:S=>{
         const rem=Math.max(0,S.days-S.passed);
         return ctl(pickN("어음 만기 기간","days",[30,60,90],S.days,"일")+GAP+range("발행 뒤 지난 날","passed",S.passed,0,90,15,S.passed+"일째","0일","90일"))+`<p>${rem?`만기일까지 <b>${rem}일</b> 남았어요. 그때까지 기다려야 100냥을 받을 수 있어요.`:"<b>만기일이 되었어요!</b> 어음을 보여 주고 약속한 은화 100냥을 받아요."}</p>`;
       },
       scene:S=>{
         const rem=Math.max(0,S.days-S.passed), ratio=Math.min(1,S.passed/S.days);
         const nt=part("coinage3Note","bill",-210,0,{seal:2,lbl:S.days+"일",m:"white"}), cl=part("clock","cl",0,0,{t:ratio,st:rem?"ok":"ok"}), c=part("coinage3Coin","cash",210,0,{kind:"silver",cnt:4,st:rem?"off":"ok"});
         return {B:[nt,cl,c],L:[under(nt,`${S.days}일짜리 어음`),above(cl,`${S.passed}일 지남`,{tone:"sun"}),above(c,rem?`${rem}일 더 기다림`:"100냥 수령!",{tone:rem?"mute":"ok"})],W:[link(nt,cl),{...link(cl,c),flow:rem?null:go2(1.3,"green")}]};
       }},
      {n:"어음 할인",k:"직접 해보기",h:"미리 현금으로 바꾸면 조금 깎여요",
       b:`<p>만기일 전에 급히 현금이 필요하면, 이자만큼 깎아 어음을 넘기고 현금을 받아요. 이걸 <b>어음 할인</b>이라고 해요.</p>`,
       c:S=>{
         const cut=S.face*S.disc/100, cash=S.face-cut;
         return ctl(pickN("어음 금액","face",[100,200,500],S.face,"냥")+GAP+range("할인율 (예시)","disc",S.disc,2,10,2,S.disc+"%","2%","10%"))+`<p>${S.face}냥 × ${S.disc}% = <b>${cut}냥</b>을 깎고 <b>${cash}냥</b>을 바로 받아요. 어음을 산 사람은 만기일에 ${S.face}냥을 받아요.</p>`;
       },
       scene:S=>{
         const cut=S.face*S.disc/100, cash=S.face-cut;
         const nt=part("coinage3Note","bill",-220,0,{seal:2,lbl:S.face+"냥",m:"card"});
         const bc=part("bar","cash",30,-40,{h:Math.max(14,cash/3),m:"green",grow:1}), bd=part("bar","cut",210,40,{h:Math.max(10,cut*2.6),m:"sun",grow:1});
         return {B:[nt,bc,bd],L:[under(nt,`액면 ${S.face}냥`),above(bc,`현금 ${cash}냥`,{tone:"ok"}),above(bd,`할인 ${cut}냥`,{tone:"sun"})],W:[{...link(nt,bc),flow:go2(1.4,"green")},{...link(nt,bd),flow:go2(1.8,"sun",1)}],V:[[30,-40,190]]};
       }},
      {n:"못 갚으면",k:"직접 해보기",h:"만기일에 돈을 못 갚으면 연쇄 피해가 나요",
       b:`<p>어음을 쓴 사람이 만기일에 돈을 못 갚는 일을 <b>부도</b>라고 해요. 어음이 여러 상인을 거쳤다면 줄줄이 어려워져요.</p>`,
       c:S=>ctl(picks("만기일 결과","fail",["약속대로 갚음","못 갚음 (부도)"],S.fail))+`<p>${S.fail?"갑이 못 갚으면 을도 병에게 줄 돈이 막혀요. <b>신용의 고리</b>가 한꺼번에 흔들려요.":"갑이 제때 갚으면 을과 병까지 약속이 깔끔하게 마무리돼요."}</p>`,
       scene:S=>{
         const p0=part("person","p0",-230,0,{m:S.fail?"bad":"acc"}), p1=part("person","p1",0,0,{m:S.fail?"bad":"green"}), p2=part("person","p2",230,0,{m:S.fail?"bad":"sun"});
         const n1=part("coinage3Note","n1",-115,-85,{w:64,d:20,h:44,seal:2,lbl:"어음",fs:12,st:S.fail?"bad":"ok"}), n2=part("coinage3Note","n2",115,-85,{w:64,d:20,h:44,seal:2,lbl:"어음",fs:12,st:S.fail?"bad":"ok"});
         return {B:[p0,p1,p2,n1,n2],L:[under(p0,S.fail?"갑: 부도":"갑: 지급",{tone:S.fail?"bad":"ok"}),under(p1,S.fail?"을: 연쇄 피해":"을: 수령",{tone:S.fail?"bad":"ok"}),under(p2,S.fail?"병: 못 받음":"병: 수령",{tone:S.fail?"bad":"ok"})],W:[{...link(p0,p1),tone:S.fail?"cut":"road",flow:S.fail?null:go2(1.4,"green")},{...link(p1,p2),tone:S.fail?"cut":"road",flow:S.fail?null:go2(1.4,"green")}]};
       }},
      {n:"상인의 길",k:"개념",h:"이슬람과 이탈리아 상인이 길을 열었어요",
       b:`<p>중세 이슬람 상인들은 먼 교역로에서 <b>수프타자</b>라는 어음을 썼어요. 한 도시에서 돈을 맡기고 다른 도시에서 찾아 썼지요.</p><p>중세 이탈리아 도시 상인들도 <b>환어음</b>을 널리 써서, 국경을 넘나드는 무역을 키웠어요.</p>`,
       r:`여러 도시에 지점이나 믿는 짝꿍 상인이 있었기 때문에, 무거운 동전을 싣지 않고도 큰 장사를 할 수 있었어요.`,
       scene:()=>{
         const t1=part("tower","isl",-245,-10,{w:84,d:76,h:108,m:"card"}), g=part("globe","gl",0,-135,{w:72,d:72,h:90}), n=part("coinage3Note","nt",0,45,{seal:2,cnt:2,lbl:"환어음",fs:14,m:"sun"}), t2=part("tower","ita",245,-10,{w:84,d:76,h:108,m:"acc"});
         return {B:[g,t1,n,t2],L:[above(t1,"이슬람 도시"),under(n,"국경을 넘는 어음",{tone:"sun"}),above(t2,"이탈리아 도시")],W:[{...link(t1,n),flow:go2(1.8,"sun")},{...link(n,t2),flow:go2(1.8,"sun")}]};
       }},
      {n:"믿는 이유",k:"직접 해보기",h:"종이 한 장을 믿게 만드는 까닭을 골라 봐요",
       b:`<p>어음은 결국 종이 한 장이에요. 어떤 조건이 있어야 상인들이 어음을 안심하고 받을까요?</p>`,
       c:S=>ctl(picks("어떤 것이 믿음을 줄까요?","why",["오랜 신용과 서명","비싼 종이 재질","또렷한 기한과 보증","이름 없는 쪽지"],S.why))+`<p>${WHYS[S.why][1]}</p>`,
       scene:S=>{
         const ok=WHYS[S.why][0];
         const nt=part("coinage3Note","bill",-110,0,{w:102,d:30,h:72,seal:S.why===3?0:2,lbl:S.why===3?"?":"약속",m:ok?"white":"bad",st:ok?"ok":"bad"});
         const bk=part("coinage3Book","bk",150,0,{hi:ok?3:4,st:ok?"ok":"bad"});
         return {B:[nt,bk],L:[above(nt,ok?"믿을 수 있는 어음":"믿기 어려운 종이",{tone:ok?"ok":"bad"}),under(bk,ok?"신용 기록 뒷받침":"약속 확인 불가",{tone:ok?"ok":"bad"})],W:[{...link(nt,bk),tone:ok?"road":"cut",arrow:ok}]};
       }}
    ]
  };
})();

/* ───────── 레슨 4: 환전 ───────── */
const EXCHANGE=(()=>{
  const resetArb=S=>{ S.trip=0; S.bRate=13; S.profit=0; };
  return {
    id:"exchange",title:"환전",sub:"나라마다 다른 돈을 무게와 비율로 바꾸는 원리를 알아봐요.",
    legend:EX,key:"환전 환율 은화 금화 수수료 차익 외환",
    init:()=>({step:0,wa:20,na:2,ratio:12,gc:2,amt:200,fee:3,cost:1,trip:0,bRate:13,profit:0,fx:20,mod:0}),
    enter:S=>{ resetArb(S); },
    changed:(S,k)=>{ if(k==="cost") resetArb(S); },
    acts:{
      arb:S=>{
        if(S.trip>=5) return false;
        const gain=S.bRate-10-S.cost;
        if(gain<=0) return false;
        S.trip++; S.profit+=gain; S.bRate=Math.max(10,S.bRate-1);
        if(S.trip>=5||S.bRate-10-S.cost<=0) return false;
      },
      areset:resetArb
    },
    goals:[["나라마다 다른 돈과 환전",0],["은 무게로 환율 계산하기",1],["금화·은화 비율과 수수료",2],["두 도시 값 차이 모의실험",4],["환율 변화와 오늘날 환율",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["도시마다","다른 동전",0]];
      if(s===1) return [["환율",`A 1닢 = B ${S.wa/10}닢`,0],["바꾼 B은화",S.na*(S.wa/10)+"닢",1]];
      if(s===2) return [["금 : 은",`1 : ${S.ratio}`,0],["바꾼 은화",S.gc*S.ratio+"닢",1]];
      if(s===3){ const c=S.amt*S.fee/100; return [["수수료",c+"냥",0],["손에 쥐는 돈",S.amt-c+"냥",1]]; }
      if(s===4) return [["B도시 시세",`금1 = 은${S.bRate}`,0],["누적 차익",S.profit+"닢",1]];
      if(s===5) return [["향신료 현지 값","B 10은화",0],["우리 돈 값",S.fx*10+"푼",1]];
      return [["환율 기준",S.mod?"외환 시장":"금·은 무게",1]];
    },
    steps:[
      {n:"다른 돈",k:"개념",h:"국경을 넘으면 내 돈이 그대로 안 통해요",
       b:`<p>옛날에는 나라와 도시마다 모양과 무게가 다른 동전을 찍어 썼어요. 다른 나라 시장에서 물건을 사려면 그곳 돈으로 바꾸는 <b>환전</b>이 꼭 필요했어요.</p>`,
       scene:()=>{
         const c1=part("coinage3Coin","k1",-230,-30,{kind:"iron",cnt:4}), c2=part("coinage3Coin","k2",0,-30,{kind:"silver",cnt:4,lbl:"은"}), c3=part("coinage3Coin","k3",230,-30,{kind:"gold",cnt:4,lbl:"금"});
         const tr=part("person","tr",0,115,{m:"acc"});
         return {B:[c1,c2,c3,tr],L:[above(c1,"A국 쇠돈"),above(c2,"B국 은화"),above(c3,"C국 금화"),under(tr,"여행 상인")],W:[link(tr,c1),link(tr,c2),link(tr,c3)]};
       }},
      {n:"은 무게",k:"직접 해보기",h:"순은 무게로 환율을 정해요",
       b:`<p>두 나라 돈을 바꾸는 비율이 <b>환율</b>이에요. B국 은화 1닢이 <b>순은 10g</b>일 때 몇 닢 받는지 계산해 봐요.</p>`,
       c:S=>{
         const rate=S.wa/10, nb=S.na*rate;
         return ctl(pickN("A국 은화 1닢의 은 무게","wa",[10,20,30],S.wa,"g")+GAP+range("가져온 A국 은화","na",S.na,1,5,1,S.na+"닢","1닢","5닢"))+`<p>순은이 모두 <b>${S.na*S.wa}g</b>이라 A국 1닢 = B국 ${rate}닢, 모두 <b>${nb}닢</b>을 받아요.</p>`;
       },
       scene:S=>{
         const nb=S.na*(S.wa/10);
         const a=part("coinage3Coin","ca",-210,0,{kind:"silver",cnt:S.na,lbl:S.wa+"g",fs:14}), pad=part("pad","eq",0,0,{w:116,d:90,h:12,text:`은 ${S.na*S.wa}g`,fs:14}), b=part("bar","cb",210,0,{h:Math.min(180,nb*11+12),m:"acc",grow:1});
         return {B:[a,pad,b],L:[under(a,`A국 ${S.na}닢`),above(pad,"무게 같음",{tone:"sun"}),above(b,`B국 ${nb}닢`,{tone:"ok"})],W:[{...link(a,pad),flow:go2(1.5,"sun")},{...link(pad,b),flow:go2(1.5,"acc")}],V:[[210,0,190]]};
       }},
      {n:"금과 은",k:"직접 해보기",h:"금화 1닢은 은화 몇 닢으로 바꿀까요?",
       b:`<p>금은 은보다 귀해서 같은 무게라도 더 비싸요. 시대와 나라마다 달랐던 <b>금과 은의 교환 비율</b>을 움직여 봐요.</p>`,
       c:S=>ctl(range("금 : 은 비율 (예시)","ratio",S.ratio,8,16,2,"1 : "+S.ratio,"1 : 8","1 : 16")+pickN("바꿀 금화","gc",[1,2,3],S.gc,"닢"))+`<p>금화 ${S.gc}닢 × ${S.ratio} = 같은 무게의 은화 <b>${S.gc*S.ratio}닢</b>이에요. ${S.ratio>=14?"금이 아주 귀한 곳이라 은화를 많이 받아요.":"은이 귀한 곳이라 금화 1닢당 은화가 적어요."}</p>`,
       scene:S=>{
         const sv=S.gc*S.ratio;
         const g=part("coinage3Coin","gc",-220,0,{kind:"gold",cnt:S.gc*2,lbl:"금"}), s=part("bar","sv",200,0,{h:Math.min(190,sv*3.6+12),m:"steel",grow:1}), c=part("coinage3Coin","sc",-10,20,{kind:"silver",cnt:Math.min(6,Math.round(S.ratio/3)),lbl:"은"});
         return {B:[g,c,s],L:[above(g,`금화 ${S.gc}닢`),under(c,`비율 1:${S.ratio}`,{tone:"sun"}),above(s,`은화 ${sv}닢`,{tone:"ok"})],W:[link(g,c),link(c,s)],V:[[200,0,195]]};
       }},
      {n:"수수료",k:"직접 해보기",h:"환전상은 확인하는 대가로 수수료를 받아요",
       b:`<p>환전상은 동전이 진짜인지, 무게가 맞는지 살펴 주는 대신 <b>수수료</b>를 조금 떼고 바꿔 줘요.</p>`,
       c:S=>{
         const cut=S.amt*S.fee/100, got=S.amt-cut;
         return ctl(pickN("바꿀 금액 (예시)","amt",[100,200,500],S.amt,"냥")+GAP+range("수수료율","fee",S.fee,1,5,1,S.fee+"%","1%","5%"))+`<p>${S.amt}냥 × ${S.fee}% = 수수료 <b>${cut}냥</b>을 빼고, <b>${got}냥</b>을 받아 가요.</p>`;
       },
       scene:S=>{
         const cut=S.amt*S.fee/100, got=S.amt-cut;
         const tr=part("person","tr",-230,0,{m:"acc"}), bk=part("coinage3Book","ex",-30,0,{hi:3,cols:2}), bg=part("bar","got",150,-55,{h:Math.max(18,got/3),m:"green",grow:1}), bf=part("bar","fee",235,65,{h:Math.max(12,cut*4.5),m:"sun",grow:1});
         return {B:[tr,bk,bg,bf],L:[under(tr,`원금 ${S.amt}냥`),under(bk,"환전상"),above(bg,`받는 돈 ${got}냥`,{tone:"ok"}),above(bf,`수수료 ${cut}냥`,{tone:"sun"})],W:[{...link(tr,bk),flow:go2(1.4,"sun")},{...link(bk,bg),flow:go2(1.4,"green")}],V:[[150,-55,190]]};
       }},
      {n:"도시 차이",k:"직접 해보기",h:"두 도시 비율 차이로 벌어요",legend:SIM,
       b:`<p>A도시는 금1=은10, B도시는 처음 13닢이에요. 옮길수록 B에 금이 늘어 비율이 1닢씩 내려가요.</p>`,
       c:S=>{
         const nextG=S.bRate-10-S.cost;
         return ctl(range("왕복 비용","cost",S.cost,0,3,1,S.cost+"닢","0닢","3닢")+playBtn("arb","왕복 거래하기",450)+act("areset","처음부터",1))+`<p>${!S.trip?`지금은 한 번에 <b>${Math.max(0,nextG)}닢</b> 남아요.`:nextG<=0?`B 시세가 <b>1:${S.bRate}</b>로 내려와 두 도시 비율이 비슷해졌어요. 누적 <b>${S.profit}닢</b>!`:`${S.trip}번 왕복해 <b>${S.profit}닢</b>을 벌었고 B 시세는 1:${S.bRate}예요.`}</p>`;
       },
       scene:S=>{
         const a=part("tower","ca",-230,0,{w:84,d:76,h:104,m:"card"}), b=part("tower","cb",40,0,{w:84,d:76,h:104,m:"acc"}), p=part("bar","pf",235,0,{h:12+S.profit*22,m:"green",grow:1});
         const canGo=S.bRate-10-S.cost>0;
         return {B:[a,b,p],L:[above(a,"A: 금1=은10",{tone:"sun"}),under(a,"금 싸게 삼"),above(b,`B: 금1=은${S.bRate}`,{tone:canGo?"sun":"mute"}),above(p,`누적 ${S.profit}닢`,{tone:"ok"})],W:[{...link(a,b),flow:canGo?go2(1.3,"sun"):null}],V:[[235,0,175]]};
       }},
      {n:"물건 값",k:"직접 해보기",h:"환율이 달라지면 수입 물건 값이 바뀌어요",
       b:`<p>B국 시장에서 향신료 한 자루가 <b>B국 은화 10닢</b>이에요. A국 돈과의 환율이 변할 때 우리 돈 값이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>ctl(range("B국 1은화 = A국 동전","fx",S.fx,10,30,5,S.fx+"푼","10푼","30푼"))+`<p>현지 값은 10은화 그대로인데, 우리 돈으로는 <b>${S.fx*10}푼</b>을 내야 해요. ${S.fx>=25?"환율이 올라 수입 물건이 훨씬 비싸졌어요.":S.fx<=15?"환율이 낮아 수입 물건을 싸게 살 수 있어요.":"환율만 달라져도 체감 가격이 크게 변해요."}</p>`,
       scene:S=>{
         const pk=part("pack","sp",-210,0,{w:66,d:58,h:48,m:"sun",text:"향신료",fs:15}), c=part("coinage3Coin","fx",0,0,{kind:"silver",cnt:3,lbl:S.fx+"푼",fs:13}), b=part("bar","pr",210,0,{h:S.fx*5.5,m:S.fx>=25?"bad":S.fx<=15?"green":"acc",grow:1});
         return {B:[pk,c,b],L:[under(pk,"현지 10은화"),above(c,`환율 1:${S.fx}`,{tone:"sun"}),above(b,`우리 돈 ${S.fx*10}푼`,{tone:S.fx>=25?"bad":S.fx<=15?"ok":"sun"})],W:[link(pk,c),link(c,b)],V:[[210,0,180]]};
       }},
      {n:"오늘날 환율",k:"직접 해보기",h:"금속 무게에서 시장 환율로 이어졌어요",
       b:`<p>옛날엔 금·은 무게로 환율을 정했지만, 오늘날엔 외환 시장의 수요와 공급으로 매일 바뀌어요.</p>`,
       c:S=>ctl(picks("환율의 기준","mod",["옛날: 금·은 무게","오늘날: 외환 시장"],S.mod))+`<p>${S.mod?"<b>오늘날 환율</b>은 여러 나라 돈을 바꾸려는 힘과 경제 상황에 따라 움직여요.":"<b>옛날 환율</b>은 동전을 저울에 달아 순금·순은 무게로 따졌어요."}</p>`,
       r:`오늘날 환율과 여행·무역 이야기는 money 앱에서 이어서 배워요.`,
       scene:S=>{
         if(!S.mod){
           const g=part("coinage3Coin","g",-150,0,{kind:"gold",cnt:4,lbl:"금"}), s=part("coinage3Coin","s",150,0,{kind:"silver",cnt:4,lbl:"은"}), pad=part("pad","p",0,0,{w:110,d:90,h:10,text:"무게 비교",fs:14});
           return {B:[g,pad,s],L:[above(g,"금화 무게"),above(s,"은화 무게"),under(pad,"금속 기준 환전")]};
         }
         const gl=part("globe","gl",-190,0,{w:84,d:84,h:108}), mn=part("monitor","mn",10,0,{data:[.35,.52,.46,.68,.6,.78]}), bk=part("tower","bk",220,0,{w:84,d:76,h:110,m:"acc"});
         return {B:[gl,mn,bk],L:[under(gl,"세계 외환 시장"),above(mn,"매일 변하는 환율",{tone:"sun"}),under(bk,"오늘날 금융")] ,W:[{...link(gl,mn),flow:go2(1.4,"sun")},{...link(mn,bk),flow:go2(1.4,"acc")}]};
       }}
    ]
  };
})();

/* ───────── 레슨 5: 개성 상인과 사개치부법 ───────── */
const SONGDO=(()=>{
  const COLS=[
    ["들어온 돈","물건을 팔거나 빚을 돌려받아 가게 금고로 들어온 돈이에요."],
    ["나간 돈","물건을 사 오거나 운반비처럼 가게에서 써서 나간 돈이에요."],
    ["받을 돈 (외상)","물건을 먼저 넘겨주고 나중에 받기로 약속해 둔 돈이에요."],
    ["줄 돈 (빚)","물건이나 돈을 먼저 받고 나중에 갚기로 약속해 둔 돈이에요."]
  ];
  const LOPTS=["현금 +30냥","외상 +30냥","인삼 +30냥"];
  const ROPTS=["인삼 판매 30냥","현금 지출 30냥","빚 갚음 30냥"];
  return {
    id:"songdo",title:"개성 상인과 사개치부법",sub:"거래 하나를 두 번 적어 실수를 잡아내는 옛 장부 원리를 써 봐요.",
    legend:EX,key:"개성 상인 송상 사개치부법 복식부기 장부 신용",
    init:()=>({step:0,col:0,lp:1,rp:1,tin:60,tout:30,bug:-1,cmp:1,trust:1}),
    enter:S=>{ S.bug=-1; },
    goals:[["개성 상인의 전국 장사",0],["네 칸 장부 맛보기",1],["거래 하나를 두 번 적기",2],["남은 돈 맞추기와 오류 찾기",3],["서양 복식부기와 신용",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["활동 무대","전국 송방(지점)",0]];
      if(s===1) return [["선택한 칸",COLS[S.col][0],1]];
      if(s===2){ const ok=!S.lp&&!S.rp; return [["장부 상태",ok?"양쪽 일치!":"맞춰 보세요",1]]; }
      if(s===3){ const bal=50+S.tin-S.tout; return [["처음 돈","50냥",0],["남은 돈",bal+"냥",1]]; }
      if(s===4) return [["왼쪽 합계","95냥",0],["오른쪽 합계","85냥 (10냥 차이)",1]];
      if(s===5) return [["기록 방식",S.cmp?"두 번 적기 (복식)":"한 번 적기 (단식)",1]];
      return [["가게 신용",S.trust?"높음 (장부 투명)":"낮음 (장부 엉성)",1]];
    },
    steps:[
      {n:"개성 상인",k:"개념",h:"전국에 지점을 둔 개성 상인의 꼼꼼한 장사",
       b:`<p>개성(송도)을 중심으로 활동한 <b>개성 상인(송상)</b>은 전국 곳곳에 지점(송방)을 두고 인삼과 옷감 등을 크게 거래했어요.</p><p>여러 지점이 멀리 떨어져 있다 보니, 돈과 물건이 어디로 갔는지 한눈에 보는 꼼꼼한 장부가 꼭 필요했어요.</p>`,
       scene:()=>{
         const hq=part("tower","hq",-200,0,{w:94,d:84,h:118,m:"acc"}), bk=part("coinage3Book","bk",0,0,{hi:3,cols:4});
         const bs=[-1,0,1].map(i=>part("tower","b"+i,220,i*125,{w:68,d:62,h:76,m:"card"}));
         return {B:[hq,bk,...bs],L:[above(hq,"개성 본점",{tone:"sun"}),under(bk,"송방 장부"),...bs.map((b,i)=>under(b,["평양 송방","한양 송방","동래 송방"][i]))],W:[link(hq,bk),...bs.map(b=>({...link(bk,b,{at:115}),flow:go2(1.8,"sun",1)}))],V:[[220,-150,0],[220,165,0]]};
       }},
      {n:"네 칸 장부",k:"직접 해보기",h:"송도사개치부법 맛보기: 네 칸을 살펴봐요",
       b:`<p><b>송도사개치부법</b>은 거래의 네 요소(주는 이·받는 이·주는 것·받는 것)를 빠짐없이 적어요. 맛보기로 네 칸 장부를 눌러 봐요.</p>`,
       c:S=>ctl(picks("어느 칸을 볼까요?","col",["들어온 돈","나간 돈","받을 돈","줄 돈"],S.col))+`<p><b>${COLS[S.col][0]}</b>: ${COLS[S.col][1]}</p>`,
       scene:S=>{
         const bk=part("coinage3Book","bk",0,0,{cols:4,hi:S.col<2?1:2});
         const o0=part("coinage3Coin","o0",-210,-75,{kind:"silver",cnt:4,m:S.col===0?"sun":"steel"}), o1=part("coinage3Coin","o1",-210,85,{kind:"iron",cnt:3,m:S.col===1?"sun":"navy"});
         const o2=part("coinage3Note","o2",215,-75,{seal:1,lbl:"받을 돈",fs:13,m:S.col===2?"sun":"white"}), o3=part("coinage3Note","o3",215,85,{seal:1,lbl:"줄 돈",fs:13,m:S.col===3?"sun":"card"});
         return {B:[o0,o1,bk,o2,o3],L:[above(o0,"들어온 돈",{tone:S.col===0?"sun":"mute"}),under(o1,"나간 돈",{tone:S.col===1?"sun":"mute"}),above(bk,"네 칸 장부"),above(o2,"받을 돈",{tone:S.col===2?"sun":"mute"}),under(o3,"줄 돈",{tone:S.col===3?"sun":"mute"})],W:[link(o0,bk),link(o1,bk),link(bk,o2),link(bk,o3)]};
       }},
      {n:"두 번 적기",k:"직접 해보기",h:"거래 하나를 양쪽에 두 번 직접 적어 봐요",
       b:`<p><b>“인삼 30냥어치를 팔고 현금 30냥을 받았어요.”</b> 무엇이 들어오고 무엇이 나갔는지 양쪽 칸을 직접 맞춰 보세요.</p>`,
       c:S=>{
         const ok=!S.lp&&!S.rp;
         return ctl(picks("왼쪽 (들어온 쪽)","lp",LOPTS,S.lp)+GAP+picks("오른쪽 (나간 쪽)","rp",ROPTS,S.rp))+`<p>${ok?"<b>양쪽이 딱 맞아요!</b> 현금 30냥이 들어온 까닭(인삼 판매)을 함께 적어 한 거래를 두 번 기록했어요.":!S.lp?"왼쪽은 맞아요! 그 대가로 무엇이 나갔는지 오른쪽 칸도 골라 보세요.":!S.rp?"오른쪽은 맞아요! 우리 손에 무엇이 들어왔는지 왼쪽 칸도 골라 보세요.":"인삼을 팔고 현금을 받았어요. 들어온 것과 나간 것을 각각 골라 보세요."}</p>`;
       },
       scene:S=>{
         const ok=!S.lp&&!S.rp;
         const lf=part("coinage3Coin","lf",-245,10,{kind:"silver",cnt:4,m:!S.lp?"sun":"steel"}), bk=part("coinage3Book","bk",0,-10,{cols:4,hi:ok?3:4,st:ok?"ok":"bad"}), rt=part("pack","rt",245,10,{w:62,d:54,h:46,m:!S.rp?"sun":"card",text:"인삼",fs:15});
         return {B:[lf,bk,rt],L:[under(lf,LOPTS[S.lp],{tone:!S.lp?"ok":"bad"}),above(bk,ok?"30냥 = 30냥 일치":"양쪽 맞추기",{tone:ok?"ok":"bad",dy:-34}),under(rt,ROPTS[S.rp],{tone:!S.rp?"ok":"bad"})],W:[{...link(lf,bk),tone:!S.lp?"acc":"road"},{...link(bk,rt),tone:!S.rp?"acc":"road"}]};
       }},
      {n:"남은 돈",k:"직접 해보기",h:"장부 숫자로 남은 돈을 딱 맞춰 봐요",
       b:`<p>아침에 금고에 <b>50냥</b>이 있었어요. 오늘 들어온 돈과 나간 돈을 움직여 저녁에 남아야 할 돈을 계산해 봐요.</p>`,
       c:S=>{
         const bal=50+S.tin-S.tout;
         return ctl(range("오늘 들어온 돈","tin",S.tin,20,100,10,S.tin+"냥","20냥","100냥")+range("오늘 나간 돈","tout",S.tout,10,80,10,S.tout+"냥","10냥","80냥"))+`<p>50 + ${S.tin} − ${S.tout} = <b>${bal}냥</b>. ${bal<0?"가진 돈보다 더 많이 썼어요! 빌린 돈(줄 돈)을 장부에 따로 적어야 해요.":"저녁에 금고를 세어 보고 딱 "+bal+"냥이면 오늘 장부가 정확해요."}</p>`;
       },
       scene:S=>{
         const bal=50+S.tin-S.tout;
         const b0=part("bar","b0",-255,0,{w:54,d:50,h:55,m:"steel",grow:1}), b1=part("bar","b1",-95,0,{w:54,d:50,h:28+S.tin,m:"acc",grow:1}), b2=part("bar","b2",65,0,{w:54,d:50,h:24+S.tout,m:"sun",grow:1}), b3=part("bar","b3",235,0,{w:66,d:56,h:Math.max(16,Math.abs(bal)*1.1+14),m:bal<0?"bad":"green",grow:1});
         return {B:[b0,b1,b2,b3],L:[under(b0,"처음 50냥"),above(b1,`+${S.tin}냥`),under(b2,`-${S.tout}냥`),above(b3,bal<0?`${-bal}냥 부족`:`남은 ${bal}냥`,{tone:bal<0?"bad":"ok"})],W:[link(b2,b3,{arrow:1})],V:[[235,0,180]]};
       }},
      {n:"틀린 곳",k:"직접 해보기",h:"양쪽 합계가 달라요! 틀린 줄을 찾아보세요",
       b:`<table class="calc"><tr><th>줄</th><th>거래</th><th>왼쪽</th><th>오른쪽</th></tr><tr><td><b>1번</b></td><td>비단 판매</td><td>현금 40냥</td><td>비단 40냥</td></tr><tr><td><b>2번</b></td><td>소금 매입</td><td>소금 25냥</td><td>현금 15냥</td></tr><tr><td><b>3번</b></td><td>외상 회수</td><td>현금 30냥</td><td>받을돈 30냥</td></tr></table>`,
       c:S=>ctl(picks("어느 줄이 틀렸을까요?","bug",["1번 줄","2번 줄","3번 줄"],S.bug))+`<p>${S.bug<0?"왼쪽 합은 95냥, 오른쪽 합은 85냥이에요. 어긋난 줄을 골라 보세요.":S.bug===1?"<b>정답이에요!</b> 2번 줄의 소금 25냥과 현금 15냥이 10냥 어긋나요. 두 번 적으니 바로 들통나요.":"그 줄은 양쪽 금액이 똑같아요. 왼쪽과 오른쪽 숫자가 다른 줄을 찾아보세요."}</p>`,
       scene:S=>{
         const rows=[[40,40],[25,15],[30,30]], B=[], L=[];
         rows.forEach(([l,r],i)=>{
           const x=-210+i*210, err=l!==r, hit=S.bug===i;
           const bl=part("bar","l"+i,x-26,-25,{w:36,d:36,h:l*2.6,m:hit?(err?"sun":"bad"):"acc",grow:1});
           const br=part("bar","r"+i,x+26,25,{w:36,d:36,h:r*2.6,m:hit?(err?"bad":"bad"):S.bug>=0&&err?"bad":"card",grow:1});
           B.push(bl,br);
           L.push(above(bl,`${i+1}번 ${l}/${r}`,{tone:hit&&err?"ok":hit?"bad":"mute"}));
         });
         return {B,L,V:[[-230,-40,140],[240,50,140]]};
       }},
      {n:"복식부기",k:"직접 해보기",h:"서양의 복식부기와 같은 원리예요",
       b:`<p>거래를 양쪽에 두 번 적어 오류를 잡는 원리는 15세기 이탈리아의 <b>복식부기</b>와 같아요.</p>`,
       c:S=>ctl(picks("장부 방식","cmp",["한 번 적기 (단식)","두 번 적기 (복식)"],S.cmp))+`<p>${S.cmp?"<b>두 번 적기</b>는 양쪽 합계가 안 맞으면 실수나 누락을 바로 잡아요.":"<b>한 번 적기</b>는 간편하지만 숫자를 틀려도 알아채기 어려워요."}</p>`,
       r:`사개치부법은 서양 복식부기와 따로 발전하면서도 같은 검증 원리에 닿았어요.`,
       scene:S=>{
         if(!S.cmp){
           const d=part("doc","d1",-80,0,{w:72,d:22,h:90,m:"white"}), p=part("person","p1",140,0,{m:"bad"});
           return {B:[d,p],L:[above(d,"한 줄 기록",{tone:"mute"}),above(p,"실수 찾기 어려움",{tone:"bad"})],W:[link(d,p)]};
         }
         const bk=part("coinage3Book","bk",-130,0,{cols:4,hi:3,st:"ok"}), gl=part("globe","gl",150,0,{w:84,d:84,h:108});
         return {B:[bk,gl],L:[above(bk,"사개치부법 · 복식",{tone:"ok"}),under(gl,"서양 복식부기와 같은 지혜")],W:[{...link(bk,gl),flow:go2(1.6,"green")}]};
       }},
      {n:"신용의 힘",k:"직접 해보기",h:"투명한 장부가 신용을 만들어요",
       b:`<p>종이돈·어음·환전·장부 모두 <b>믿음(신용)</b>으로 움직여요. 장부 상태에 따른 차이를 보세요.</p>`,
       c:S=>ctl(picks("가게 장부 상태","trust",["기록이 엉성한 가게","장부가 투명한 가게"],S.trust))+`<p>${S.trust?"장부가 투명하면 동업자와 손님이 믿고 큰돈을 맡겨요. <b>정확한 기록이 신용</b>이에요.":"돈 흐름을 알 수 없는 가게에는 아무도 큰 거래를 맡기지 않아요."}</p>`,
       r:`오늘날 기업도 재무제표로 믿음을 얻어요. 4장에서 은행의 믿음 이야기로 이어져요.`,
       scene:S=>{
         const sh=part("tower","sh",-200,0,{w:90,d:80,h:114,m:S.trust?"acc":"off",st:S.trust?"ok":"off"});
         const bk=part("coinage3Book","bk",10,0,{cols:4,hi:S.trust?3:4,st:S.trust?"ok":"bad"});
         const cr=part("crowd","cr",220,0,{w:124,d:106,n:9,gray:S.trust?0:3});
         return {B:[sh,bk,cr],L:[above(sh,S.trust?"믿는 상점":"불안한 상점",{tone:S.trust?"ok":"bad"}),under(bk,S.trust?"투명한 장부":"엉성한 장부",{tone:S.trust?"ok":"bad"}),under(cr,S.trust?"손님·동업자 모임":"발길 끊김")],W:[link(sh,bk),{...link(bk,cr),tone:S.trust?"road":"cut",flow:S.trust?go2(1.4,"green"):null}]};
       }}
    ]
  };
})();
