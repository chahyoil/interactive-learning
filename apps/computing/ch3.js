"use strict";
/* ═════════ 3장 구멍으로 명령하고 암호를 풀기 ═════════ */

/* ───────── 3장 전용 부품 (computing3Card, computing3Rotor, computing3Relay) ───────── */
ART.computing3Card=(w,d,h,o)=>{
  const mode=o.mode||"card", cols=o.cols||6, rows=o.rows||1, holes=String(o.holes||"");
  const ch=mode==="card"?h:20, m=mat(o,"card"), baseH=Math.max(6,ch*.42);
  let s=cube(0,0,0,w,d,baseH,mode==="pin"?MAT.steel:MAT.navy);
  s+=cube(4,4,baseH,w-8,d-8,ch-baseH,m);
  const padX=14, padY=12, gw=(w-padX*2)/cols, gd=(d-padY*2)/rows, rad=Math.max(3,Math.min(gw,gd)*.28);
  if(mode==="loom"){
    s+=cube(2,d*.42,ch,8,d*.16,h-ch,MAT.card)+cube(w-10,d*.42,ch,8,d*.16,h-ch,MAT.card);
    s+=cube(2,d*.44,h-6,w-4,d*.12,6,MAT.card);
  }
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
    const idx=r*cols+c, cx=padX+(c+.5)*gw, cy=padY+(r+.5)*gd, open=holes[idx]==="1";
    if(o.hi===idx) s+=onT(cx-gw*.42,cy-gd*.42,gw*.84,gd*.84,ch+.4,"rgba(238,176,74,.45)");
    s+=open?disc(cx,cy,ch,rad,"#1c2434"):disc(cx,cy,ch,rad*.45,"rgba(60,45,25,.2)",NOL);
    if(mode==="loom"){
      const topZ=open?h-8:ch+12, col=open?"#d9534f":"#8c949f";
      s+=line([[cx,cy,ch],[cx,cy,topZ]],col,open?3.2:2);
      if(open) s+=disc(cx,cy,topZ,3.4,"#ffc94d");
    }
    if(mode==="pin"){
      const tipZ=open?ch:ch+12;
      if(open) s+=disc(cx,cy,ch+.8,rad*.95,"#5fe08a");
      s+=line([[cx,cy,h-10],[cx,cy,tipZ]],open?"#eeb04a":"#93a3b6",open?2.8:2.2);
    }
  }
  if(mode==="pin") s+=cube(8,d*.36,h-12,w-16,d*.28,12,MAT.steel);
  if(o.lbl) s+=word(o.lbl,"F",w/2,d,baseH*.5,12,"#fff");
  return s;
};
SIZE.computing3Card=[160,104,22];

ART.computing3Rotor=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, cx=w/2, cy=d/2, m=mat(o,o.ref?"violet":"sun"), ang=(o.pos||0)*Math.PI*2/26;
  let s=cyl(cx,cy,0,r*.74,8,MAT.navy)+cyl(cx,cy,8,r,h-16,m);
  const topZ=h-8;
  for(let i=0;i<12;i++){
    const a=ang+i*Math.PI/6, x1=cx+Math.cos(a)*r*.74, y1=cy+Math.sin(a)*r*.74, x2=cx+Math.cos(a)*r*.95, y2=cy+Math.sin(a)*r*.95;
    s+=line([[x1,y1,topZ],[x2,y2,topZ]],"rgba(35,33,29,.45)",1.5);
  }
  s+=disc(cx,cy,topZ,r*.68,o.lit?"#fff4d2":"#f7fafd");
  if(o.ref) s+=ico("loop","S",cx,cy,topZ,r*.88,"#35445f",2.5);
  else if(o.ch!==undefined) s+=word(String(o.ch),"S",cx,cy,topZ,o.fs||20,"#1c2940",1);
  if(o.lbl) s+=word(o.lbl,"F",cx,d,h*.36,13,m===MAT.sun||m===MAT.off||m===MAT.white?"#1c2940":"#fff");
  return s;
};
SIZE.computing3Rotor=[76,76,84];

ART.computing3Relay=(w,d,h,o)=>{
  const on=!!o.on, m=on?MAT.sun:MAT[o.m||"card"];
  let s=cube(0,0,0,w,d,14,MAT.navy);
  s+=cyl(w*.14,d*.76,14,4.5,8,MAT.sun)+cyl(w*.86,d*.76,14,4.5,8,on?MAT.green:MAT.steel);
  const coilX=w*.34, coilY=d*.46, coilH=Math.max(24,h-36);
  s+=cyl(coilX,coilY,14,16,coilH,m);
  for(let i=1;i<=3;i++){ const [ax,ay]=P(coilX,coilY,14+coilH*i/4), rx=(16.2*RX).toFixed(1), ry=(16.2*RY).toFixed(1); s+=`<path class="i" d="M${(ax-rx).toFixed(1)} ${ay.toFixed(1)}A${rx} ${ry} 0 0 0 ${(ax+ +rx).toFixed(1)} ${ay.toFixed(1)}" style="fill:none;stroke:rgba(60,35,10,.4);stroke-width:1.4"/>`; }
  s+=disc(coilX,coilY,14+coilH,7,"#6a7890");
  const pivX=w*.78, pivY=d*.46, pivZ=14+coilH;
  s+=cube(pivX-6,pivY-7,14,12,14,coilH-2,MAT.steel);
  const leftZ=on?pivZ+2:pivZ+16;
  s+=line([[coilX-4,coilY,leftZ],[pivX,pivY,pivZ+2]],"#23211d",5.5)+line([[coilX-4,coilY,leftZ],[pivX,pivY,pivZ+2]],on?"#ffc94d":"#dfe6ee",2.6);
  s+=disc(pivX,pivY,pivZ+10,6.5,on?"#5fe08a":"#6b7280");
  if(o.bit!==undefined) s+=word(String(o.bit),"F",w*.5,d,7,13,on?"#ffc94d":"#cbd5e1",1);
  return s;
};
SIZE.computing3Relay=[94,70,74];

/* ───────── 1. 구멍 뚫린 카드가 무늬를 짜요 ───────── */
const JACQUARD=(()=>{
  const PATS=[
    {nm:"줄무늬",cards:["111111","000000","111111","000000"],desc:"구멍이 꽉 찬 카드와 빈 카드를 번갈아 이어 가로줄이 생겨요."},
    {nm:"체크무늬",cards:["101010","010101","101010","010101"],desc:"구멍 자리를 한 칸씩 어긋나게 이어 바둑판 무늬가 나와요."},
    {nm:"계단무늬",cards:["110000","011000","001100","000110"],desc:"구멍 두 개가 한 칸씩 오른쪽으로 밀리며 대각선 계단이 돼요."},
    {nm:"뒤집어 잇기",cards:["000110","001100","011000","110000"],desc:"같은 카드 4장을 거꾸로 잇기만 해도 무늬 방향이 반대로 바뀌어요."}
  ];
  const hTime=S=>(S.cmp?8:2)+S.qty*(S.cmp?24:6);
  const jTime=S=>(S.cmp?16:4)+S.qty*(S.cmp?6:2);
  const upCnt=S=>S.bits.reduce((a,b)=>a+b,0);
  const acts={};
  seq(6,i=>{ acts["b"+i]=S=>{ S.bits[i]=S.bits[i]?0:1; }; });
  return {id:"jacquard-loom",title:"구멍 뚫린 카드가 무늬를 짜요",sub:"실이 올라갈지 말지를 카드 구멍으로 적으면, 기계가 복잡한 무늬를 그대로 짜요.",legend:SIM,key:"자카드 직기 천공카드 무늬 비단 프로그램 1804년",
    init:()=>({step:0,bits:[1,0,1,1,0,1],cols:24,rows:40,pat:1,loom:1,qty:5,cmp:1}),
    acts,
    goals:[["복잡한 무늬의 어려움",0],["구멍으로 실 올리기",1],["카드 장수와 무늬 크기",2],["카드 순서로 무늬 바꾸기",3],["자카드 직기와 변화",4],["무늬 바꾸는 시간 계산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["필요한 사람","2명 이상",0],["실수 위험","높음",1]];
      if(s===1) return [["뚫린 구멍",upCnt(S)+" / 6곳",1],["올라간 실",upCnt(S)+"가닥",0]];
      if(s===2) return [["필요한 카드",num(S.rows)+"장",1],["구멍 자리",num(S.cols*S.rows)+"곳",0]];
      if(s===3) return [["무늬",PATS[S.pat].nm,1],["카드 묶음","4장",0]];
      if(s===4) return [["직기",S.loom?"자카드 (1804년)":"옛 손 직기",0],["필요 인원",S.loom?"1명":"2명 이상",1]];
      if(s===5) return [["직조 속도","크게 향상",0],["사회 변화","직조공 반발",1]];
      return [["손 직조",num(hTime(S))+"시간",0],["카드 직기",num(jTime(S))+"시간",1]];
    },
    steps:[
      {n:"비단 무늬",k:"개념",h:"화려한 비단 무늬는 왜 비쌌을까요?",legend:EX,
       b:`<p>꽃무늬 비단을 짜려면 씨실 한 줄마다 수백 가닥의 날실 중 <b>올릴 실</b>을 골라야 해요.</p><p>예전에는 조수가 직기 위에 올라가 손으로 실을 당겼어요. 한 줄만 틀려도 무늬가 망가졌죠.</p>`,
       r:`복잡한 비단 한 필을 짜는 데 몇 주씩 걸렸고, 숙련된 사람 둘이 꼬박 매달려야 했어요.`,
       scene:()=>{
         const p1=part("person","w1",-230,30,{m:"acc"}), p2=part("person","w2",-70,-110,{m:"sun"}), lm=part("pad","lm",10,20,{w:170,d:120,h:12});
         const th=seq(5,i=>part("bar","t"+i,-45+i*28,20,{w:16,d:70,h:i%2?56:20,m:i%2?"sun":"acc",grow:1}));
         const ck=part("clock","ck",230,-10,{t:.72,st:"bad"});
         return {B:[lm,...th.map(b=>({...b,z:12})),p1,p2,ck],L:[under(p1,"직조공"),above(p2,"실을 당기는 조수",{tone:"sun"}),under(ck,"오랜 작업 시간",{tone:"bad"})],W:[link(p1,lm),link(p2,lm,{turn:"y"})]};
       }},
      {n:"구멍 뚫기",k:"직접 해보기",h:"구멍이 있으면 실이 올라와요",
       b:`<p>카드에 <b>구멍</b>을 뚫어 바늘에 대면, 구멍 자리만 바늘이 통과해 <b>실이 올라가요.</b></p>`,
       c:S=>{ const u=upCnt(S); return ctl(`<div class="lb">구멍을 눌러 뚫거나 막아 보세요</div><div class="picks">${S.bits.map((v,i)=>`<button type="button" data-act="b${i}" aria-pressed="${v===1}">${i+1}번 ${v?"●":"○"}</button>`).join("")}</div>`)+`<p>기록: <b>${S.bits.join(" ")}</b>. ${u===0?"실이 하나도 안 올라갔어요.":u===6?"모든 실이 올라가 단색 줄이 돼요.":`구멍 ${u}곳의 실만 올라가 무늬를 만들어요.`}</p>`; },
       r:`구멍 있음(1)과 없음(0)만으로 복잡한 무늬의 설계도를 적어요.`,
       scene:S=>{
         const u=upCnt(S), cd=part("computing3Card","cd",-95,0,{w:220,d:92,h:96,cols:6,rows:1,holes:S.bits.join(""),mode:"loom",lbl:"1줄 카드"});
         const fm=part("pad","fm",195,0,{w:176,d:92,h:10}), sq=S.bits.map((v,i)=>part("bar","q"+i,122+i*29,0,{w:22,d:62,h:v?38:10,m:v?"bad":"steel"}));
         return {B:[cd,fm,...sq.map(b=>({...b,z:10}))],L:[above(cd,`구멍 ${u}곳 → 실 ${u}가닥 올림`,{tone:"sun"}),under(fm,"짜인 무늬 한 줄")],W:[{...link(cd,fm),flow:u?go2(1.4,"sun",2):null}]};
       }},
      {n:"카드 장수",k:"직접 해보기",h:"카드 한 장이 무늬 한 줄이에요",
       b:`<p>씨실이 한 번 지나갈 때마다 <b>카드 한 장</b>을 읽어요. 무늬가 길수록 카드도 늘어요.</p>`,
       c:S=>ctl(range("가로 실 수","cols",S.cols,8,64,8,S.cols+"가닥","8가닥","64가닥")+range("무늬 길이(줄 수)","rows",S.rows,10,200,10,S.rows+"줄","10줄","200줄"))+`<p>카드 <b>${num(S.rows)}장</b>, 구멍 자리 <b>${num(S.cols*S.rows)}곳</b>이 필요해요.</p>`,
       r:`19세기 초상화 비단은 카드가 2만 장 넘게 이어지기도 했어요.`,
       scene:S=>{
         const n=Math.max(2,Math.min(5,Math.ceil(S.rows/40)));
         const cds=seq(n,i=>part("computing3Card","c"+i,-260+i*96,0,{w:74,d:66,h:18,cols:4,rows:2,holes:i%2?"10100101":"01011010"}));
         const cloth=part("bar","cl",250,0,{w:84,d:70,h:Math.max(16,S.rows*.85),m:"acc",grow:1});
         return {B:[...cds,cloth],L:[under(cds[1],`카드 ${S.rows}장 연결`,{tone:"sun"}),above(cloth,`구멍 자리 ${num(S.cols*S.rows)}곳`)],W:[...seq(n-1,i=>link(cds[i],cds[i+1],{gap:4})),{...link(cds[n-1],cloth),flow:go2(1.5)}],V:[[250,0,185]]};
       }},
      {n:"카드 순서",k:"직접 해보기",h:"카드를 이으면 기계의 프로그램이에요",
       b:`<p>카드를 띠처럼 이어 걸면 기계가 <b>순서대로</b> 무늬를 짜요. 기계를 고치지 않고 카드만 바꾸면 다른 천이 나와요.</p>`,
       c:S=>ctl(picks("카드 묶음 고르기","pat",PATS.map(p=>p.nm),S.pat))+`<p>${PATS[S.pat].desc}</p>`,
       r:`기계는 그대로 두고 명령(카드)만 갈아 끼우는 생각은 오늘날 프로그램의 출발점이 됐어요.`,
       scene:S=>{
         const p=PATS[S.pat], cds=p.cards.map((h,i)=>part("computing3Card","p"+i,-210,-120+i*80,{w:116,d:54,h:16,cols:6,rows:1,holes:h,m:i===0?"sun":"card"}));
         const fm=part("pad","cl",145,0,{w:210,d:196,h:10}), cells=[];
         p.cards.forEach((h,r)=>{ for(let c=0;c<6;c++){ const on=h[c]==="1"; cells.push(part("bar",`m${r}_${c}`,68+c*31,-68+r*45,{w:24,d:34,h:on?24:6,m:on?"acc":"white"})); } });
         return {B:[...cds,fm,...cells.map(b=>({...b,z:10}))],L:[under(cds[3],"카드 4장 띠"),above(fm,p.nm,{tone:"sun",dy:-42})],W:[...seq(3,i=>link(cds[i],cds[i+1],{gap:3})),{...link(cds[1],fm,{at:-20}),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"자카드 직기",k:"직접 해보기",h:"1804년, 자카드가 완성한 직기",legend:EX,
       b:`<p>프랑스의 <b>조제프 마리 자카드</b>는 <b>1804년</b>쯤 실용적인 카드 직기를 완성했어요.</p>`,
       c:S=>ctl(picks("직기 비교","loom",["옛 손 직기","자카드 직기"],S.loom))+`<p>${S.loom?"조수 없이 <b>한 사람</b>이 발판만 밟아도 똑같은 무늬를 빠르고 정확하게 반복해 짰어요.":"직조공과 조수 <b>둘 이상</b>이 손발을 맞춰야 해서 느리고 실수가 잦았어요."}</p>`,
       r:`훗날 배비지는 자카드 카드에서 힌트를 얻어 해석기관에 카드로 명령을 주려 했어요.`,
       scene:S=>{
         const cd=S.loom?[part("computing3Card","cd",-230,0,{w:130,d:84,h:20,cols:6,rows:2,holes:"101010010101",m:"sun"})]:[part("person","hp",-215,0,{m:"sun"})];
         const lm=part("computing3Card","lm",0,0,{w:150,d:86,h:84,cols:6,rows:1,holes:"101101",mode:"loom"});
         const pr=part("person","pr",0,125,{m:"acc"});
         const pk=part("pack","pk",240,0,{w:74,d:62,h:54,m:S.loom?"violet":"card",text:"비단"});
         return {B:[...cd,lm,pr,pk],L:[under(cd[0],S.loom?"구멍 카드":"실 당기는 조수"),above(lm,S.loom?"자카드 직기 (1804년)":"옛 손 직기",{tone:S.loom?"sun":"mute"}),under(pr,"직조공 1명"),above(pk,S.loom?"똑같은 무늬 반복":"실수 위험 높음",{tone:S.loom?"ok":"bad"})],W:[{...link(cd[0],lm),flow:go2(S.loom?1.5:2.8,S.loom?"sun":"bad",2)},{...link(lm,pk),flow:go2(S.loom?1.5:2.8,S.loom?"green":"sun",2)}]};
       }},
      {n:"직조공 반발",k:"개념",h:"새 기계가 가져온 걱정과 갈등",legend:EX,
       b:`<p>기계가 빠르게 무늬를 짜자 많은 숙련 직조공들은 <b>일자리를 잃을까</b> 걱정했어요. 일부에서는 직기를 부수는 반발도 일어났어요.</p><p>새 기술이 일과 삶을 어떻게 바꾸는지는 오늘날에도 이어지는 고민이에요.</p>`,
       r:`반발에도 불구하고 자카드 직기는 유럽 전역으로 퍼져 직물 산업의 모습을 크게 바꿨어요.`,
       scene:()=>{
         const cr=part("crowd","cr",-230,0,{w:140,d:110,n:8}), lm=part("computing3Card","lm",10,0,{w:140,d:86,h:82,cols:6,rows:1,holes:"110110",mode:"loom"});
         const tw=part("tower","tw",245,0,{w:92,d:84,h:126,m:"white"});
         return {B:[cr,lm,tw],L:[under(cr,"일자리를 걱정한 직조공"),above(lm,"자동 무늬 직기",{tone:"sun"}),under(tw,"대량 직조 공장")],W:[{...link(cr,lm),tone:"cut"},{...link(lm,tw),flow:go2(1.8)}]};
       }},
      {n:"시간 비교",k:"직접 해보기",h:"무늬를 반복할수록 빨라요",legend:EX,
       b:`<p>카드를 뚫는 준비는 시간이 들지만, <b>같은 무늬를 여러 필</b> 짤 때 큰 차이가 나요.</p>`,
       c:S=>{ const h=hTime(S), j=jTime(S), diff=h-j; return ctl(picks("무늬","cmp",["단순 무늬","복잡한 꽃무늬"],S.cmp)+range("주문 수량","qty",S.qty,1,20,1,S.qty+"필","1필","20필"))+`<p>손 <b>${num(h)}시간</b> vs 카드 <b>${num(j)}시간</b>. ${diff>0?`<b>${num(diff)}시간</b> 아꼈어요.`:`한 필뿐이면 차이가 적어요.`}</p>`; },
       r:`프로그램을 한 번 짜 두고 되풀이해 쓰는 원리와 같아요.`,
       scene:S=>{
         const h=hTime(S), j=jTime(S), mx=Math.max(h,j,1), sc=170/mx;
         const cd=part("computing3Card","cd",-230,0,{w:116,d:80,h:20,cols:6,rows:2,holes:S.cmp?"110101011011":"101010101010",m:"sun"});
         const b1=part("bar","b1",-20,0,{w:76,d:70,h:Math.max(10,h*sc),m:"steel",grow:1});
         const b2=part("bar","b2",165,0,{w:76,d:70,h:Math.max(10,j*sc),m:j<h?"green":"sun",grow:1});
         return {B:[cd,b1,b2],L:[under(cd,"준비한 카드 1묶음"),above(b1,`손 직조 ${num(h)}시간`,{tone:"mute"}),above(b2,`카드 직기 ${num(j)}시간`,{tone:j<h?"ok":"sun"})],V:[[165,0,185]]};
       }}
    ]
  };
})();

/* ───────── 2. 홀러리스의 인구조사 ───────── */
const CENSUS=(()=>{
  const AGES=["10대","20~30대","40대+"], JOBS=["농업","상공업","기타"], AREAS=["도시","시골"];
  const cardBits=S=>seq(8,i=>i===S.age||i===3+S.job||i===6+S.area?"1":"0").join("");
  const PIN_CARDS=[
    {nm:"1곳",holes:"1000",cnt:1},
    {nm:"없음",holes:"0000",cnt:0},
    {nm:"2곳",holes:"1010",cnt:2}
  ];
  // 6,300만 명 예시 처리 기간(일): 손 1명 하루 150장, 기계 1대 하루 7,000장
  const POP=63000000;
  const days=S=>S.way?Math.max(1,Math.round(POP/(7000*S.units))):Math.round(POP/(150*S.units));
  const span=d=>d>=365?`약 ${(d/365).toFixed(1)}년`:d>=30?`약 ${(d/30).toFixed(1)}개월`:`${num(d)}일`;
  const DECK=(()=>{ const r=rng(31); return seq(30,()=>({city:r()<.42?1:0,young:r()<.55?1:0})); })();
  const feedOne=S=>{ if(S.n>=20) return false; const d=DECK[S.n]; S.n++; S.c0+=d.city; S.c1+=1-d.city; S.last=d; if(S.n>=20) return false; };
  return {id:"hollerith",title:"홀러리스의 인구조사",sub:"종이 카드의 구멍에 바늘이 닿으면 전기가 통해요. 수천만 명의 통계를 빠르게 셌어요.",legend:SIM,key:"홀러리스 인구조사 천공카드 1890년 IBM 집계기 개인정보",
    init:()=>({step:0,age:1,job:1,area:0,pc:0,down:1,way:1,units:100,n:0,c0:0,c1:0,last:null,priv:1}),
    enter:S=>{ if(S.step===4){ S.n=S.c0=S.c1=0; S.last=null; } },
    acts:{
      press:S=>{ S.down=S.down?0:1; },
      feed:S=>{ feedOne(S); },
      autoFeed:S=>feedOne(S),
      resetFeed:S=>{ S.n=S.c0=S.c1=0; S.last=null; }
    },
    goals:[["손 집계의 한계 (1880년)",0],["사람 정보를 구멍으로 적기",1],["바늘과 전기로 구멍 읽기",2],["1890년 집계 시간 단축",3],["카운터로 합계 내기",4],["홀러리스에서 IBM까지",5],["기록과 개인정보",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["1880년 인구","약 5,000만 명",0],["손 집계 기간","7년 넘게",1]];
      if(s===1) return [["기록한 항목","3가지",0],["뚫린 구멍","3곳",1]];
      if(s===2){ const on=S.down&&PIN_CARDS[S.pc].cnt>0; return [["손잡이",S.down?"내림":"올림",0],["전기 흐름",on?"통함 ("+PIN_CARDS[S.pc].cnt+"곳)":"안 통함",1]]; }
      if(s===3) return [["대상 인구","6,300만 명",0],["예상 기간",span(days(S)),1]];
      if(s===4) return [["읽은 카드",S.n+" / 20장",0],["도시 / 시골",`${S.c0} / ${S.c1}`,1]];
      if(s===5) return [["회사 설립","1896년",0],["IBM 개명","1924년",1]];
      return [["공개 방식",S.priv?"통계만 공개":"이름 포함",1]];
    },
    steps:[
      {n:"7년의 숙제",k:"개념",h:"1880년 인구조사는 7년 넘게 걸렸어요",legend:EX,
       b:`<p>미국은 10년마다 온 나라 사람 수를 세요. 1880년 약 5,000만 명의 조사표를 손으로 세는 데 <b>7년 넘게</b> 걸렸어요.</p><p>인구가 더 늘면 1890년 조사는 다음 조사(1900년) 전에도 못 끝낼 판이었어요.</p>`,
       r:`그래서 미국 인구조사국은 빠르게 숫자를 셀 새 기계를 찾는 공모전을 열었어요.`,
       scene:()=>{
         const cr=part("crowd","cr",-245,0,{w:140,d:110,n:10}), dr=part("drawers","dr",0,0,{open:5}), ck=part("clock","ck",230,0,{t:.78,st:"bad"});
         return {B:[cr,dr,ck],L:[under(cr,"약 5,000만 명"),above(dr,"종이 조사표 산더미"),under(ck,"손 집계 7년 이상",{tone:"bad"})],W:[{...link(cr,dr),flow:go2(2,"sun",2)},link(dr,ck)]};
       }},
      {n:"구멍 적기",k:"직접 해보기",h:"카드 구멍이 사람 한 칸이에요",
       b:`<p><b>허먼 홀러리스</b>는 한 사람의 정보를 종이 카드의 <b>구멍 위치</b>로 적었어요.</p>`,
       c:S=>ctl(picks("나이","age",AGES,S.age)+picks("직업","job",JOBS,S.job)+picks("거주","area",AREAS,S.area))+`<p><b>${S.age+1}번, ${S.job+4}번, ${S.area+7}번</b>에 구멍 3곳이 뚫렸어요.</p>`,
       scene:S=>{
         const pr=part("person","pr",-205,0,{m:"acc"}), cd=part("computing3Card","cd",55,0,{w:210,d:120,h:22,cols:4,rows:2,holes:cardBits(S),lbl:"1인 카드"});
         return {B:[pr,cd],L:[under(pr,`${AGES[S.age]} · ${AREAS[S.area]}`),above(cd,`구멍 ${S.age+1}, ${S.job+4}, ${S.area+7}번`,{tone:"sun"})],W:[{...link(pr,cd),arrow:1}]};
       }},
      {n:"바늘과 전기",k:"직접 해보기",h:"구멍에 바늘이 닿으면 전기가 통해요",
       b:`<p>손잡이를 내리면 <b>스프링 바늘</b>이 내려와요. 구멍 자리만 바늘이 통과해 접점에 닿아요.</p>`,
       c:S=>{ const pc=PIN_CARDS[S.pc], on=S.down&&pc.cnt>0; return ctl(picks("카드 구멍","pc",PIN_CARDS.map(x=>x.nm),S.pc)+GAP+act("press",S.down?"손잡이 올리기":"손잡이 내리기"))+`<p>${!S.down?"손잡이를 내려 바늘이 닿게 해 보세요.":on?`구멍 ${pc.cnt}곳으로 바늘이 닿아 <b>전기가 통했어요!</b>`:"종이가 바늘을 막아 전기가 안 통했어요."}</p>`; },
       r:`1890년 기계에서는 바늘이 작은 수은 컵에 닿아 회로를 이었어요.`,
       scene:S=>{
         const pc=PIN_CARDS[S.pc], on=S.down&&pc.cnt>0;
         const cd=part("computing3Card","cd",-105,0,{w:190,d:92,h:S.down?82:22,cols:4,rows:1,holes:pc.holes,mode:S.down?"pin":"card",lbl:"집계기"});
         const ck=part("clock","ck",195,0,{t:on?pc.cnt*.22:.02,st:on?"ok":"off"});
         return {B:[cd,ck],L:[above(cd,S.down?`바늘 눌림 (${pc.cnt}곳 통과)`:"손잡이 올림",{tone:on?"ok":"mute"}),under(ck,on?"눈금판 +"+pc.cnt:"움직이지 않음",{tone:on?"sun":"mute"})],W:[{...link(cd,ck),flow:on?go2(1,"green",2):null}]};
       }},
      {n:"1890년 집계",k:"직접 해보기",h:"6,300만 명을 얼마나 빨리 셌을까?",legend:EX,
       b:`<p><b>손 집계</b>(1일 150장)와 <b>기계</b>(1일 7,000장)의 처리 기간을 견줘 봐요.</p>`,
       c:S=>{ const d=days(S); return ctl(picks("방식","way",["손 집계","홀러리스 기계"],S.way)+range("투입 수","units",S.units,50,300,50,S.units+(S.way?"대":"명"),"50","300"))+`<p>예상 기간 <b>${span(d)}</b>. ${S.way?"기계가 수십 배 빨라요.":"손으로는 몇 년씩 걸려요."}</p>`; },
       r:`실제 1890년 1차 인구는 약 6주, 세부 통계는 2~3년 안에 끝났어요.`,
       scene:S=>{
         const d=days(S), mDays=Math.max(1,Math.round(POP/(7000*S.units))), hDays=Math.round(POP/(150*S.units)), mx=Math.max(hDays,365);
         const cr=part("crowd","cr",-245,0,{w:130,d:106,n:9});
         const b1=part("bar","bh",-30,0,{w:72,d:68,h:Math.max(10,Math.min(180,hDays/mx*175)),m:S.way?"steel":"bad",grow:1});
         const b2=part("bar","bm",155,0,{w:72,d:68,h:Math.max(12,Math.min(180,mDays/mx*175)),m:S.way?"green":"steel",grow:1});
         return {B:[cr,b1,b2],L:[under(cr,"6,300만 장"),above(b1,`손 ${span(hDays)}`,{tone:S.way?"mute":"bad"}),above(b2,`기계 ${span(mDays)}`,{tone:S.way?"ok":"mute"})],V:[[155,0,190]]};
       }},
      {n:"합계 카운터",k:"직접 해보기",h:"카드를 넣을 때마다 눈금판이 올라가요",
       b:`<p>구멍에서 전기가 통할 때마다 연결된 <b>눈금판(카운터)</b> 바늘이 한 칸씩 돌아요. 20장을 넣어 합계를 내 보세요.</p>`,
       c:S=>ctl(act("feed","카드 1장 읽기")+playBtn("autoFeed","연속으로 읽기",380)+act("resetFeed","처음부터",1))+`<p>${!S.n?"아직 읽은 카드가 없어요. 단추를 눌러 보세요.":`<b>${S.n}장</b> 중 도시 ${S.c0}명, 시골 ${S.c1}명이에요. 방금 카드는 <b>${S.last.city?"도시":"시골"}</b>이었어요.`}</p>`,
       scene:S=>{
         const holes=S.last?(S.last.city?"10":"01")+(S.last.young?"10":"01"):"0000";
         const rd=part("computing3Card","rd",-210,0,{w:150,d:86,h:76,cols:4,rows:1,holes,mode:S.n?"pin":"card"});
         const b0=part("bar","b0",40,-70,{w:64,d:58,h:10+S.c0*11,m:"acc",grow:1}), b1=part("bar","b1",190,65,{w:64,d:58,h:10+S.c1*11,m:"sun",grow:1});
         return {B:[rd,b0,b1],L:[under(rd,`읽은 카드 ${S.n}장`),above(b0,`도시 ${S.c0}명`,{tone:"ok"}),above(b1,`시골 ${S.c1}명`,{tone:"sun"})],W:[{...link(rd,b0,{at:-60}),flow:S.last?.city?go2(1,"acc",1):null},{...link(rd,b1,{at:-60}),flow:S.last&&!S.last.city?go2(1,"sun",1):null}],V:[[40,-70,180],[190,65,180]]};
       }},
      {n:"IBM의 시작",k:"개념",h:"인구조사 기계가 거대한 회사가 됐어요",legend:EX,
       b:`<p>1890년 조사가 성공하자 철도·은행·보험사도 홀러리스의 카드 기계를 빌려 썼어요.</p><p>홀러리스가 1896년 세운 회사는 다른 회사들과 합쳐져 1924년 <b>IBM</b>이라는 이름을 얻었어요.</p>`,
       r:`종이 천공카드는 그 뒤로도 70년 넘게 기업 회계와 초기 컴퓨터 입력 장치로 널리 쓰였어요.`,
       scene:()=>{
         const c1=part("computing3Card","c1",-240,0,{w:124,d:82,h:20,cols:4,rows:2,holes:"10010110",m:"sun"});
         const dr=part("drawers","dr",0,0,{w:110,d:60,h:100,open:2});
         const tw=part("tower","tw",235,0,{w:92,d:84,h:132,m:"acc"});
         return {B:[c1,dr,tw],L:[under(c1,"1890 인구조사"),above(dr,"철도·은행 집계"),under(tw,"1924 IBM")],W:[{...link(c1,dr),flow:go2(1.8)},{...link(dr,tw),flow:go2(1.8,"acc")}]};
       }},
      {n:"기록과 보호",k:"직접 해보기",h:"모아 둔 기록은 안전하게 지켜야 해요",legend:EX,
       b:`<p>통계는 빨라졌지만 한 사람의 나이·직업 같은 <b>개인정보</b>가 한곳에 쌓이게 됐어요.</p>`,
       c:S=>ctl(picks("공개 방식","priv",["이름 함께 공개","통계만 공개"],S.priv))+`<p>${S.priv?"개인을 가리고 <b>합계만 공개</b>해 공공 계획에 쓰면서 개인을 지켜요.":"이름이 붙은 채 공개되면 개인의 사생활이 드러날 수 있어요."}</p>`,
       r:`오늘날 공공 통계는 개인을 식별할 수 없게 가리고 법으로 보호해요.`,
       scene:S=>{
         const dc=part("doc","dc",-220,0,{w:58,d:22,h:76,m:S.priv?"white":"bad"});
         const sf=part("safe","sf",0,0,{icon:"shield",m:S.priv?"green":"bad"});
         const ch=seq(3,i=>part("bar","g"+i,170+i*48,0,{w:34,d:54,h:44+i*32,m:"acc"}));
         return {B:[dc,sf,...ch],L:[under(dc,S.priv?"이름 가림":"이름 노출",{tone:S.priv?"mute":"bad"}),above(sf,S.priv?"개인정보 보호":"보호 없음",{tone:S.priv?"ok":"bad"}),under(ch[1],"공공 통계")],W:[link(dc,sf),{...link(sf,ch[0]),flow:go2(1.6,S.priv?"green":"bad",2)}]};
       }}
    ]
  };
})();

/* ───────── 3. 에니그마의 원리 ───────── */
const ENIGMA=(()=>{
  const ALPH="ABCDEFGHIJKLMNOPQRSTUVWXYZ", PICK=["A","B","C","E"];
  // 원리 설명용 단순 치환 표(실제 에니그마 배선이 아닌 예시)
  const DEMO="EKMFLGDQVZNTOWYHXUSPAIBRCJ";
  const rotOut=k=>DEMO[k%26];
  const FACT=[1,2,6];
  const comb=S=>Math.pow(26,S.rc+1)*(S.ord?FACT[S.rc]:1);
  const LVS=[
    {nm:"로터 3개",val:17576,eq:"26×26×26",desc:"바퀴 3개 시작 위치만으로 17,576가지예요."},
    {nm:"+ 순서 3!",val:105456,eq:"6 × 17,576",desc:"순서 6가지를 곱하면 10만 가지가 넘어요."},
    {nm:"+ 5개 중 3",val:1054560,eq:"60 × 17,576",desc:"5개 중 3개를 고르면 105만 가지가 넘어요."},
    {nm:"+ 배선 1쌍",val:342732000,eq:"325 × 1,054,560",desc:"짝 1쌍(325가지)만 더해도 3억 가지가 넘어요."}
  ];
  return {id:"enigma-principle",title:"에니그마의 원리",sub:"회전 부품이 글자를 누를 때마다 돌아가며 규칙을 바꿔요. 원리와 경우의 수를 계산해 봐요.",legend:SIM,key:"에니그마 회전 부품 로터 반사판 경우의 수 치환 암호",
    init:()=>({step:0,sh:3,ch:0,press:0,rc:2,ord:1,dir:0,lv:2}),
    enter:S=>{ if(S.step===1) S.press=0; },
    acts:{turn:S=>{ S.press=(S.press+1)%26; }, resetTurn:S=>{ S.press=0; }},
    goals:[["고정 규칙의 한계",0],["누를 때마다 도는 회전 부품",1],["회전 부품 세 개의 경우의 수",2],["반사 부품과 대칭 원리",3],["매일 설정을 바꾸는 규칙",4],["부품이 늘수록 커지는 조합",5],["역사 속 기계와 현대 암호",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const a=PICK[S.ch], b=ALPH[(ALPH.indexOf(a)+S.sh)%26]; return [["밀기 칸 수",S.sh+"칸",0],["바뀐 결과",`${a} → ${b}`,1]]; }
      if(s===1) return [["누른 횟수",S.press+"번",0],["바퀴 위치 / 결과",`${ALPH[S.press]} / ${S.press?rotOut(S.press-1):"–"}`,1]];
      if(s===2) return [["회전 부품",(S.rc+1)+"개",0],["경우의 수",num(comb(S))+"가지",1]];
      if(s===3) return [["방향",S.dir?"받을 때":"보낼 때",0],["결과",S.dir?"K → A":"A → K",1]];
      if(s===4) return [["설정 교체","매일 자정",1],["공유 대상","보내는·받는 쪽",0]];
      if(s===5) return [["조합 수",big(LVS[S.lv].val)+"가지",1]];
      return [["에니그마","역사 속 원리",0],["현대 비밀 보호","안전한 현대 암호",1]];
    },
    steps:[
      {n:"고정 바꾸기",k:"직접 해보기",h:"글자를 늘 같은 글자로 바꾸면 쉬워요",
       b:`<p>옛 암호는 정해진 칸만큼 미는 <b>고정 규칙</b>을 썼어요. 같은 글자가 늘 같이 바뀌면 금방 들켜요.</p>`,
       c:S=>{ const a=PICK[S.ch], b=ALPH[(ALPH.indexOf(a)+S.sh)%26]; return ctl(range("밀기 칸 수","sh",S.sh,1,5,1,S.sh+"칸","1칸","5칸")+picks("볼 글자","ch",PICK,S.ch))+`<p><b>${a} → ${b}</b>. ‘${a}’를 여러 번 써도 늘 ‘${b}’가 나와 빈도로 들켜요.</p>`; },
       r:`영어에서는 E나 T가 자주 나와 빈도만 세어도 규칙이 드러나요.`,
       scene:S=>{
         const a=PICK[S.ch], b=ALPH[(ALPH.indexOf(a)+S.sh)%26];
         const x1={id:"in",x:-255,y:-34,z:0,w:68,d:68,h:68,face:a,fs:28,tone:"acc"};
         const rt=part("computing3Rotor","rt",0,0,{ch:"+"+S.sh,pos:S.sh*2,m:"steel"});
         const x2={id:"out",x:185,y:-34,z:0,w:68,d:68,h:68,face:b,fs:28,tone:"sun"};
         return {B:[x1,rt,x2],L:[under(x1,"원래 글자"),above(rt,"고정 규칙 (안 돌아감)",{tone:"mute"}),under(x2,"늘 같은 결과")],W:[{...link(x1,rt),arrow:1},{...link(rt,x2),arrow:1}]};
       }},
      {n:"도는 바퀴",k:"직접 해보기",h:"회전 부품은 누를 때마다 돌아가요",
       b:`<p>에니그마의 <b>회전 부품(로터)</b>은 글자를 누를 때마다 한 칸씩 돌아 규칙을 바꿔요.</p>`,
       c:S=>ctl(act("turn","글자 A 한 번 누르기")+act("resetTurn","처음 위치로",1))+`<p>${!S.press?"A를 여러 번 눌러 바퀴가 도는 모습을 보세요.":`<b>${S.press}번째</b> A → 바퀴 ‘${ALPH[S.press]}’ → <b>${rotOut(S.press-1)}</b>로 매번 달라져요.`}</p>`,
       r:`26칸 돌면 다음 바퀴가 한 칸 도는 점은 주행계와 닮았어요.`,
       scene:S=>{
         const out=S.press?rotOut(S.press-1):"?";
         const x1={id:"in",x:-245,y:-34,z:0,w:68,d:68,h:68,face:"A",fs:28,tone:"acc"};
         const rt=part("computing3Rotor","rt",0,0,{w:92,d:92,h:92,ch:ALPH[S.press],pos:S.press,lit:S.press>0?1:0,m:"sun",lbl:"로터"});
         const x2={id:"out",x:185,y:-34,z:0,w:68,d:68,h:68,face:out,fs:28,tone:S.press?"sun":""};
         return {B:[x1,rt,x2],L:[under(x1,"늘 같은 A 입력"),above(rt,`바퀴 위치 ${ALPH[S.press]}`,{tone:"sun"}),under(x2,S.press?`${S.press}번째 결과 ${out}`:"눌러 보세요")],W:[{...link(x1,rt),flow:S.press?go2(1.2,"sun",2):null},{...link(rt,x2),flow:S.press?go2(1.2,"acc",2):null}]};
       }},
      {n:"경우의 수",k:"직접 해보기",h:"회전 부품 세 개면 조합이 몇 가지일까요?",
       b:`<p>바퀴마다 시작 위치가 26가지예요. 개수와 <b>순서</b>를 늘리면 조합이 곱셈으로 커져요.</p>`,
       c:S=>{ const n=S.rc+1, tot=comb(S), f=S.ord?FACT[S.rc]:1; return ctl(picks("회전 부품 개수","rc",["1개","2개","3개"],S.rc)+picks("끼우는 순서","ord",["순서 고정","순서 바꾸기"],S.ord))+`<p>${f>1?`${f} × `:""}${seq(n,()=>"26").join("×")} = <b>${num(tot)}가지</b>예요.</p>`; },
       r:`5개 중 3개를 골라 끼우면 순서만 60가지로 늘어나요.`,
       scene:S=>{
         const n=S.rc+1, tot=comb(S), lbls=["I","II","III"], chs=["A","K","M"];
         const rts=seq(n,i=>part("computing3Rotor","r"+i,-170+i*125,0,{ch:chs[i],pos:(i+1)*5,m:["sun","acc","green"][i],lbl:lbls[i],lit:1}));
         const br=part("bar","br",235,0,{w:72,d:66,h:Math.max(16,Math.log10(tot)*34),m:"violet",grow:1});
         return {B:[...rts,br],L:[under(rts[0],S.ord?`순서 ${FACT[S.rc]}가지`:"순서 고정"),above(br,`${num(tot)}가지`,{tone:"sun"})],W:seq(n-1,i=>link(rts[i],rts[i+1],{gap:6})),V:[[235,0,190]]};
       }},
      {n:"반사 부품",k:"직접 해보기",h:"반사 부품 덕분에 같은 설정으로 풀려요",
       b:`<p>끝의 <b>반사 부품</b>이 전기 신호를 다른 선으로 되돌려 보내 길이 양쪽으로 똑같아요.</p>`,
       c:S=>ctl(picks("신호 방향","dir",["보낼 때 A→K","받을 때 K→A"],S.dir))+`<p>${S.dir?"같은 설정에서 K를 넣으면 <b>똑같은 길</b>을 거꾸로 밟아 A로 돌아와요.":"A에서 출발한 전기가 반사 부품에서 꺾여 돌아오며 K로 나와요."}</p>`,
       r:`편리하지만, 어떤 글자도 자기 자신으로 안 바뀌는 특징이 생겼어요.`,
       scene:S=>{
         const x1={id:"io",x:-265,y:-34,z:0,w:68,d:68,h:68,face:S.dir?"K":"A",fs:28,tone:"acc"};
         const r1=part("computing3Rotor","r1",-80,0,{ch:"B",pos:3,m:"sun",lbl:"I"});
         const r2=part("computing3Rotor","r2",65,0,{ch:"G",pos:9,m:"sun",lbl:"II"});
         const rf=part("computing3Rotor","rf",220,0,{ref:1,m:"violet",lbl:"반사"});
         return {B:[x1,r1,r2,rf],L:[under(x1,S.dir?"K 입력 → A 출력":"A 입력 → K 출력",{tone:"sun"}),above(rf,"반사 부품 (대칭)",{tone:"ok"})],
           W:[{...link(x1,r1,{off:-14}),flow:go2(1.4,S.dir?"acc":"sun",1)},{...link(r1,r2,{off:-14}),flow:go2(1.4,S.dir?"acc":"sun",1)},{...link(r2,rf,{off:-14}),flow:go2(1.4,S.dir?"acc":"sun",1)},
              {...link(rf,r2,{off:14}),flow:go2(1.4,S.dir?"sun":"acc",1)},{...link(r2,r1,{off:14}),flow:go2(1.4,S.dir?"sun":"acc",1)},{...link(r1,x1,{off:14}),flow:go2(1.4,S.dir?"sun":"acc",1)}]};
       }},
      {n:"매일 바꾸기",k:"개념",h:"설정을 매일 바꾸는 규칙을 썼어요",legend:EX,
       b:`<p>아무리 조합이 많아도 같은 설정을 오래 쓰면 단서가 쌓여요. 그래서 보내는 쪽과 받는 쪽은 <b>날짜별 설정표</b>를 나눠 가졌어요.</p><p>자정이 지나면 부품 순서와 시작 위치를 그날의 값으로 다시 맞췄어요.</p>`,
       r:`한 열쇠를 오래 쓰지 않고 주기적으로 바꾸는 원칙은 오늘날 통신 보안에도 남아 있어요.`,
       scene:()=>{
         const tb=part("doc","tb",-245,0,{w:58,d:22,h:76,m:"sun"}), ck=part("clock","ck",-60,0,{t:.02});
         const r1=part("computing3Rotor","s1",145,-78,{ch:"M",pos:12,m:"acc",lbl:"송신"}), r2=part("computing3Rotor","s2",145,78,{ch:"M",pos:12,m:"green",lbl:"수신"});
         return {B:[tb,ck,r1,r2],L:[under(tb,"날짜별 설정표"),above(ck,"매일 자정 교체",{tone:"sun"}),above(r1,"같은 시작 위치"),under(r2,"받는 쪽도 동일")],W:[link(tb,ck),{...link(ck,r1,{at:45}),flow:go2(1.8,"sun",1)},{...link(ck,r2,{at:45}),flow:go2(1.8,"green",1)}]};
       }},
      {n:"조합 규모",k:"직접 해보기",h:"부품이 더해질수록 조합이 폭증해요",
       b:`<p>부품 선택과 배선 짝이 더해질수록 조합이 얼마나 커지는지 확인해 봐요.</p>`,
       c:S=>{ const lv=LVS[S.lv]; return ctl(picks("추가 요소","lv",LVS.map(x=>x.nm),S.lv))+`<p>${lv.eq} = <b>${big(lv.val)}가지</b>. ${lv.desc}</p>`; },
       r:`조합이 커도 구조에 규칙적인 약점이 있으면 후보를 크게 줄일 수 있어요.`,
       scene:S=>{
         const B=chart(LVS.map(x=>Math.log10(x.val)),{sp:125,w:72,d:68,unit:20,id:"lv",tone:i=>i===S.lv?"sun":"acc"});
         return {B,L:[above(B[S.lv],`${big(LVS[S.lv].val)}가지`,{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"현대 암호로",k:"개념",h:"오늘날에는 안전한 현대 암호를 써요",legend:EX,
       b:`<p>에니그마는 톱니와 전선으로 규칙을 바꾼 역사 속 기계예요. 오늘날 컴퓨터 속도로는 이런 기계식 규칙을 금세 계산할 수 있어요.</p><p>그래서 지금 비밀을 지킬 때는 수학적으로 검증된 <b>안전한 현대 암호</b>를 써요. 현대 통신 암호는 <b>인터넷(net)</b> 앱에서 자세히 배워요.</p>`,
       r:`역사 속 기계의 원리를 알면, 왜 현대 암호가 훨씬 엄격한 수학 규칙을 쓰는지 이해할 수 있어요.`,
       scene:()=>{
         const old=part("computing3Rotor","old",-220,0,{ch:"E",pos:4,m:"off",lbl:"옛 기계"});
         const sf=part("safe","sf",10,0,{w:84,d:70,h:84,icon:"shield",m:"green"});
         const lp=part("laptop","lp",240,0,{ui:"lock"});
         return {B:[old,sf,lp],L:[under(old,"역사 속 기계식 암호"),above(sf,"안전한 현대 암호",{tone:"ok"}),under(lp,"인터넷(net)에서 이어서")],W:[link(old,sf),{...link(sf,lp),flow:go2(1.5,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 4. 암호 해독 기계 ───────── */
const CODEBREAK=(()=>{
  const TOP=["B","A","M","E","T","W","L","T","Q","R"], WORD=["W","A","T","E","R"];
  const clashes=pos=>WORD.map((c,i)=>TOP[pos+i]===c?c:null).filter(Boolean);
  const FILTERS=[
    {nm:"전체",n:105456,desc:"순서 6가지 × 시작 위치 17,576가지에서 출발해요."},
    {nm:"① 순서",n:17576,desc:"로터 순서가 정해지면 6분의 1로 줄어요."},
    {nm:"② 글자 성질",n:5859,desc:"자기 자신과 겹치는 자리를 빼 약 1/3이 돼요."},
    {nm:"③ 모순 제거",n:59,desc:"모순되는 배선을 거르면 수십 개만 남아요."}
  ];
  const BANKS=[1,6,12,36];
  // 17,576개 위치를 1묶음 분당 100개 확인하는 예시 속도
  const bMin=k=>Math.round(17576/(100*k));
  const LENS=[1,4,8,12,16,20,26], clashP=L=>1-Math.pow(25/26,L);
  const PWS=[
    {nm:"4자리 숫자",cnt:1e4,desc:"1만 가지뿐이라 컴퓨터가 순식간에 다 확인해요."},
    {nm:"6자리 숫자",cnt:1e6,desc:"100만 가지도 오늘날 컴퓨터에게는 매우 적은 수예요."},
    {nm:"8자리 영문+숫자",cnt:Math.pow(36,8),desc:"약 2.8조 가지로 늘어나고, 현대 암호가 함께 보호해요."}
  ];
  return {id:"codebreaking",title:"암호 해독 기계",sub:"모든 경우를 다 살피지 않고, 수학적 성질과 기계의 자동 확인으로 후보를 줄였어요.",legend:SIM,key:"암호 해독 폴란드 수학자 블레츨리 파크 앨런 튜링 봄베 경우의 수",
    init:()=>({step:0,pos:0,fl:0,bi:2,li:3,pw:2}),
    goals:[["폴란드와 블레츨리 파크",0],["같은 글자로 안 바뀌는 성질",1],["후보를 줄이는 계산",2],["자동 확인 기계의 원리",3],["앨런 튜링과 함께한 사람들",4],["길이가 길수록 늘어나는 단서",5],["오늘날의 보안으로",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["시작","1930년대 폴란드",0],["발전","영국 블레츨리 파크",1]];
      if(s===1){ const cl=clashes(S.pos); return [["겹친 글자",cl.length+"곳",1],["판정",cl.length?"제외":"후보 가능",1]]; }
      if(s===2) return [["남은 후보",num(FILTERS[S.fl].n)+"가지",1],["남은 비율",(FILTERS[S.fl].n/105456*100).toFixed(2)+"%",0]];
      if(s===3){ const m=bMin(BANKS[S.bi]); return [["동시 묶음",BANKS[S.bi]+"묶음",0],["예시 소요 시간",m>=60?`약 ${(m/60).toFixed(1)}시간`:`약 ${m}분`,1]]; }
      if(s===4) return [["핵심 인물","앨런 튜링 등",0],["함께한 인원","수천 명",1]];
      if(s===5) return [["글자 길이",LENS[S.li]+"글자",0],["겹쳐서 제외될 확률",pct(clashP(LENS[S.li])),1]];
      return [["비밀번호 조합",big(PWS[S.pw].cnt)+"가지",1]];
    },
    steps:[
      {n:"수학자의 시작",k:"개념",h:"폴란드 수학자들이 첫 길을 열었어요",legend:EX,
       b:`<p>1930년대 폴란드 수학자 <b>마리안 레예프스키</b> 등은 수학으로 에니그마 회전 부품의 구조를 먼저 분석했어요.</p><p>1939년 그 성과가 영국 <b>블레츨리 파크</b>로 전해지면서 본격적인 자동 해독 연구가 이어졌어요.</p>`,
       r:`폴란드 팀은 수학적 분석을 바탕으로 초기 자동 확인 장치까지 먼저 만들어 사용했어요.`,
       scene:()=>{
         const t1=part("tower","t1",-235,0,{w:88,d:78,h:112,m:"white"}), p1=part("person","p1",-135,70,{m:"acc"});
         const t2=part("tower","t2",185,0,{w:98,d:84,h:126,m:"acc"}), cr=part("crowd","cr",250,95,{w:110,d:86,n:6});
         return {B:[t1,p1,t2,cr],L:[above(t1,"폴란드 암호국"),under(p1,"레예프스키 등"),above(t2,"영국 블레츨리 파크",{tone:"sun"})],W:[{...link(t1,t2),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"약점 찾기",k:"직접 해보기",h:"같은 글자로는 절대 바뀌지 않아요",
       b:`<p>반사 부품 때문에 에니그마에서는 <b>어떤 글자도 자기 자신으로 바뀌지 않아요.</b> 자리를 옮기며 겹치는 곳을 찾아 보세요.</p>`,
       c:S=>{ const cl=clashes(S.pos); return ctl(range("비교 자리 옮기기","pos",S.pos,0,5,1,(S.pos+1)+"번 자리","왼쪽","오른쪽"))+`<p>${cl.length?`<b>${cl.join(", ")}</b>가 자기 자신과 겹쳐요. 에니그마 규칙에 어긋나므로 이 자리는 바로 제외해요.`:"겹치는 글자가 하나도 없어요. 이 자리는 가능한 후보로 남아요."}</p>`; },
       r:`작은 구조적 성질 하나가 수만 가지 가능성 중 불가능한 쪽을 단번에 쳐내는 지렛대가 돼요.`,
       scene:S=>{
         const cl=clashes(S.pos), topB=TOP.map((t,i)=>({id:"t"+i,x:-250+i*52,y:-65,z:0,w:44,d:44,h:34,face:t,fs:18,tone:i>=S.pos&&i<S.pos+5&&TOP[i]===WORD[i-S.pos]?"bad":""}));
         const botB=WORD.map((t,i)=>({id:"b"+i,x:-250+(S.pos+i)*52,y:45,z:0,w:44,d:44,h:34,face:t,fs:18,tone:TOP[S.pos+i]===t?"bad":"sun"}));
         return {B:[...topB,...botB],L:[{id:"st",x:-250+(S.pos+2)*52+22,y:-175,z:34,dy:-26,text:cl.length?`겹침 ${cl.length}곳 → 제외`:"겹침 없음 → 후보",tone:cl.length?"bad":"ok"}]};
       }},
      {n:"후보 줄이기",k:"직접 해보기",h:"단서를 겹치면 경우의 수가 뚝 줄어요",legend:EX,
       b:`<p>105,456가지를 다 보지 않고, 수학 단서를 겹쳐 <b>후보</b>를 크게 줄여요.</p>`,
       c:S=>{ const f=FILTERS[S.fl]; return ctl(picks("단서 적용","fl",FILTERS.map(x=>x.nm),S.fl))+`<p>남은 후보 <b>${num(f.n)}가지</b> (${(f.n/105456*100).toFixed(2)}%). ${f.desc}</p>`; },
       r:`모순을 찾아 후보를 좁히는 생각은 오늘날 알고리즘에서도 핵심이에요.`,
       scene:S=>{
         const B=chart(FILTERS.map(x=>Math.log10(x.n)),{sp:130,w:72,d:68,unit:34,id:"fl",tone:i=>i===S.fl?"sun":i<S.fl?"steel":"acc"});
         return {B,L:[above(B[S.fl],`${num(FILTERS[S.fl].n)}가지`,{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"폭탄 기계",k:"직접 해보기",h:"자동으로 모순을 거르는 봄베의 원리",legend:EX,
       b:`<p><b>봄베(Bombe)</b>는 드럼 여러 묶음을 전기로 동시에 돌려, 모순이 없을 때만 멈추는 기계예요.</p>`,
       c:S=>{ const k=BANKS[S.bi], m=bMin(k); return ctl(picks("동시에 도는 묶음","bi",BANKS.map(x=>x+"묶음"),S.bi))+`<p>17,576곳 확인 예시: <b>${m>=60?`약 ${(m/60).toFixed(1)}시간`:`약 ${m}분`}</b> (분당 1개 손 확인은 약 12일).</p>`; },
       r:`반복 확인은 기계에 맡기고, 사람은 규칙을 찾는 데 집중하는 분업이었어요.`,
       scene:S=>{
         const showN=[1,3,6,9][S.bi], pd=part("pad","pd",-65,0,{w:280,d:210,h:10});
         const drs=seq(showN,i=>part("computing3Rotor","d"+i,-145+(i%3)*80,-62+Math.floor(i/3)*64,{w:54,d:54,h:56,ch:"ABC"[i%3],pos:(i*4)%26,m:"sun",lit:1}));
         const ck=part("clock","ck",220,0,{t:Math.min(.95,bMin(BANKS[S.bi])/200),st:S.bi>1?"ok":"busy"});
         return {B:[pd,...drs.map(b=>({...b,z:10})),ck],L:[under(pd,`동시 확인 ${BANKS[S.bi]}묶음`),above(ck,bMin(BANKS[S.bi])>=60?`약 ${(bMin(BANKS[S.bi])/60).toFixed(1)}시간`:`약 ${bMin(BANKS[S.bi])}분`,{tone:"sun"})],W:[{...link(pd,ck),flow:go2(1.4,"green",2)}]};
       }},
      {n:"튜링과 사람들",k:"개념",h:"앨런 튜링과 블레츨리 파크의 사람들",legend:EX,
       b:`<p>영국 수학자 <b>앨런 튜링</b>은 봄베의 논리 설계를 발전시켰고, 동료 고든 웰치먼이 확인 속도를 높이는 장치를 보탰어요.</p><p>블레츨리 파크에서는 수학자·언어학자·기계 운영자 등 <b>수천 명</b>이 팀을 이뤄 일했어요.</p>`,
       r:`앨런 튜링은 앞서 ‘계산하는 기계’의 수학 모형(튜링 기계)을 제시해 컴퓨터 과학의 토대를 세웠어요.`,
       scene:()=>{
         const pd=part("pad","bp",0,0,{w:390,d:180,h:10}), p=part("person","tu",-140,-10,{m:"acc"}), rt=part("computing3Rotor","bm",0,-10,{w:84,d:84,h:84,ch:"T",pos:6,m:"sun",lit:1}), cr=part("crowd","cr",145,10,{w:116,d:92,n:8});
         return {B:[pd,{...p,z:10},{...rt,z:10},{...cr,z:10}],L:[above(p,"수학·논리 설계"),above(rt,"봄베 설계",{tone:"sun"}),under(cr,"수천 명의 팀원")]};
       }},
      {n:"길이와 단서",k:"직접 해보기",h:"글자가 길수록 겹칠 확률이 커져요",
       b:`<p>임의의 글자가 자기 자신과 다를 확률은 25/26이에요. 비교하는 길이가 길어질수록 잘못된 자리가 <b>겹쳐서 제외될 확률</b>이 커져요.</p>`,
       c:S=>{ const L=LENS[S.li], p=clashP(L); return ctl(range("비교하는 글자 길이","li",S.li,0,6,1,L+"글자","1글자","26글자"))+`<p>1 − (25/26)<sup>${L}</sup> = <b>${pct(p)}</b>. ${L===1?"한 글자만 봐서는 거의 걸러지지 않아요.":L>=16?`잘못된 자리의 절반 이상(${pct(p)})이 바로 제외돼요.`:`글자가 늘수록 단서가 빠르게 쌓여요.`}</p>`; },
       r:`블레츨리 파크의 활동은 전쟁이 끝난 뒤에도 오랫동안 비밀로 지켜지다 1970년대에야 널리 알려졌어요.`,
       scene:S=>{
         const B=chart(LENS.map(clashP),{sp:68,w:48,d:62,unit:250,id:"cp",tone:i=>i===S.li?"sun":clashP(LENS[i])>=.5?"green":"acc"});
         return {B,L:[above(B[S.li],`${LENS[S.li]}글자 → ${pct(clashP(LENS[S.li]))}`,{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"오늘의 보안",k:"직접 해보기",h:"안전한 비밀번호는 왜 길어야 할까요?",legend:EX,
       b:`<p>경우의 수가 적거나 규칙이 단순하면 기계가 금세 찾아내요. 비밀번호 길이마다 조합이 얼마나 달라지는지 봐요.</p>`,
       c:S=>{ const pw=PWS[S.pw]; return ctl(picks("비밀번호 예시","pw",PWS.map(x=>x.nm),S.pw))+`<p>조합 수: <b>${big(pw.cnt)}가지</b>. ${pw.desc}</p><p>오늘날 비밀번호와 통신을 지키는 안전한 현대 암호는 <b>인터넷(net)</b> 앱에서 자세히 배워요.</p>`; },
       scene:S=>{
         const sf=part("safe","sf",-220,0,{w:82,d:70,h:82,icon:"lock",m:S.pw===2?"green":S.pw===1?"sun":"bad"});
         const B=chart(PWS.map(x=>Math.log10(x.cnt)),{x:-10,sp:115,w:66,d:64,unit:14,id:"pw",tone:i=>i===S.pw?"sun":"acc"});
         return {B:[sf,...B],L:[under(sf,PWS[S.pw].nm,{tone:S.pw===2?"ok":S.pw===1?"sun":"bad"}),above(B[S.pw],`${big(PWS[S.pw].cnt)}가지`,{tone:"sun"})],V:[[220,0,190]]};
       }}
    ]
  };
})();

/* ───────── 5. 릴레이로 만든 계산 기계 ───────── */
const RELAYMACH=(()=>{
  const WT=[8,4,2,1], CNT=[100,1000,10000];
  const binVal=S=>S.bits.reduce((a,b,i)=>a+b*WT[i],0);
  const acts={tog:S=>{ S.sw=S.sw?0:1; }};
  seq(4,i=>{ acts["r"+i]=S=>{ S.bits[i]=S.bits[i]?0:1; }; });
  const ERAS=[
    {nm:"톱니바퀴",hz:2,lbl:"초당 약 2번",desc:"사람 손이나 모터로 금속 톱니를 직접 돌려야 해서 느려요."},
    {nm:"릴레이",hz:40,lbl:"초당 수십 번",desc:"전기로 움직이지만 금속 철편이 물리적으로 붙었다 떨어져요."},
    {nm:"진공관",hz:5000,lbl:"초당 수천~수만 번",desc:"움직이는 금속 부품 없이 전자가 바로 흘러 훨씬 빨라요."}
  ];
  const fmtSec=sec=>sec>=60?`약 ${(sec/60).toFixed(1)}분`:`${sec.toFixed(1)}초`;
  return {id:"relay-computer",title:"릴레이로 만든 계산 기계",sub:"전기로 스위치를 켜고 끄면 0과 1이 돼요. 릴레이를 모아 덧셈하는 기계를 만들었어요.",legend:SIM,key:"릴레이 전자석 스위치 이진수 추제 Z3 반가산기 하버드 마크 1 진공관",
    init:()=>({step:0,sw:1,bits:[1,0,1,1],a:1,b:1,hz:20,ci:1,era:1}),
    acts,
    goals:[["전기로 움직이는 스위치, 릴레이",0],["켜짐과 꺼짐으로 이진수 쓰기",1],["추제의 Z3 (1941년)",2],["릴레이로 덧셈하기 (반가산기)",3],["딸깍 속도의 한계 계산",4],["거대한 하버드 마크 1",5],["움직임 없는 진공관으로",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전자석 코일",S.sw?"켜짐":"꺼짐",0],["출력 회로",S.sw?"전기가 흘러요":"끊김",1]];
      if(s===1) return [["이진수",S.bits.join(""),0],["십진수 합",binVal(S)+"",1]];
      if(s===2) return [["완성 연도","1941년",0],["릴레이 수","약 2,600개",1]];
      if(s===3){ const sum=S.a^S.b, car=S.a&S.b; return [["덧셈",`${S.a} + ${S.b}`,0],["올림 / 합",`${car} / ${sum}`,1]]; }
      if(s===4){ const sec=CNT[S.ci]/S.hz; return [["초당 전환",S.hz+"번",0],["걸리는 시간",fmtSec(sec),1]]; }
      if(s===5) return [["가동 연도","1944년",0],["기계 길이","15m 이상",1]];
      return [["부품",ERAS[S.era].nm,0],["예시 속도",ERAS[S.era].lbl,1]];
    },
    steps:[
      {n:"전기 스위치",k:"직접 해보기",h:"릴레이는 전기로 켜고 끄는 스위치예요",
       b:`<p><b>릴레이</b>는 작은 전기로 전자석을 켜 옆의 금속 스위치를 당겨 붙이는 부품이에요. 전기가 다른 전기 회로를 켜요.</p>`,
       c:S=>ctl(act("tog",S.sw?"코일 전기 끄기":"코일 전기 켜기"))+`<p>${S.sw?"전자석이 철편을 ‘딸깍’ 당겨 붙였어요. 오른쪽 회로에 <b>전기가 흘러요!</b>":"전자석이 꺼져 철편이 떨어졌어요. 오른쪽 회로는 <b>끊겨 있어요.</b>"}</p>`,
       r:`전신기 신호를 멀리까지 다시 키워 보내던(중계·relay) 부품이 그대로 계산 기계의 스위치가 됐어요.`,
       scene:S=>{
         const sw=part("breaker","sw",-230,0,{open:S.sw?0:1}), rl=part("computing3Relay","rl",0,0,{w:116,d:86,h:90,on:S.sw,bit:S.sw});
         const mn=part("monitor","mn",235,0,{st:S.sw?"ok":"off",text:S.sw?"ON":"OFF",fs:24});
         return {B:[sw,rl,mn],L:[under(sw,"작은 입력 전기"),above(rl,S.sw?"전자석 ON → 철편 붙음":"전자석 OFF → 떨어짐",{tone:S.sw?"ok":"mute"}),under(mn,S.sw?"출력 켜짐":"출력 꺼짐",{tone:S.sw?"sun":"mute"})],
           W:[{...link(sw,rl),flow:S.sw?go2(1.2,"sun",2):null},{...link(rl,mn),flow:S.sw?go2(1.1,"green",2):null}]};
       }},
      {n:"이진수 합",k:"직접 해보기",h:"릴레이 네 개로 0부터 15까지 써요",
       b:`<p>꺼지면 <b>0</b>, 켜지면 <b>1</b>이에요. 자리 값(8, 4, 2, 1) 중 켜진 릴레이를 더해 수를 나타내요.</p>`,
       c:S=>{ const v=binVal(S), parts=WT.filter((_,i)=>S.bits[i]); return ctl(`<div class="lb">릴레이 켜기·끄기</div><div class="picks">${WT.map((w,i)=>`<button type="button" data-act="r${i}" aria-pressed="${S.bits[i]===1}">${w} (${S.bits[i]})</button>`).join("")}</div>`)+`<p>${parts.length?`${parts.join(" + ")} = <b>${v}</b> (${S.bits.join("")})`:"모두 꺼짐 = <b>0</b> (0000)"}</p>`; },
       r:`톱니는 0~9 열 칸을 맞춰야 했지만, 릴레이는 켜짐·꺼짐 둘만 구분하면 돼요.`,
       scene:S=>{
         const v=binVal(S), rls=WT.map((w,i)=>part("computing3Relay","r"+i,-210+i*140,0,{on:S.bits[i],bit:S.bits[i]}));
         return {B:rls,L:[...rls.map((b,i)=>(i%2?under:above)(b,`${WT[i]}의 자리`,{tone:S.bits[i]?"sun":"mute"})),{id:"tot",x:0,y:-125,z:70,dy:-18,text:`이진수 ${S.bits.join("")} = ${v}`,tone:"ok"}]};
       }},
      {n:"추제의 Z3",k:"개념",h:"1941년, 릴레이 2,600개로 만든 Z3",legend:EX,
       b:`<p>독일의 공학자 <b>콘라트 추제</b>는 1941년 릴레이 약 2,600개로 <b>Z3</b>을 완성했어요. 이진수로 계산하고 구멍 뚫린 필름으로 명령을 읽었어요.</p><p>세계 최초의 프로그램 가능한 디지털 컴퓨터로 꼽히기도 해요.</p>`,
       r:`원본 Z3은 전쟁 중 폭격으로 사라졌지만, 설계도를 바탕으로 복원되어 박물관에 전시돼 있어요.`,
       scene:()=>{
         const cd=part("computing3Card","fl",-245,0,{w:116,d:76,h:18,cols:4,rows:2,holes:"10110100",m:"sun"});
         const pd=part("pad","z3",10,0,{w:230,d:168,h:10});
         const rls=seq(4,i=>part("computing3Relay","z"+i,-42+(i%2)*104,-38+Math.floor(i/2)*78,{w:76,d:58,h:62,on:i%3?1:0}));
         const mn=part("monitor","out",255,0,{w:110,d:54,h:96,text:"1011",fs:20});
         return {B:[cd,pd,...rls.map(b=>({...b,z:10})),mn],L:[under(cd,"명령 필름"),above(pd,"추제의 Z3 (1941년)",{tone:"sun",dy:-82}),under(mn,"이진수 계산")],W:[{...link(cd,pd),flow:go2(1.5,"sun",2)},{...link(pd,mn),flow:go2(1.5,"green",2)}]};
       }},
      {n:"릴레이 덧셈",k:"직접 해보기",h:"릴레이로 1비트를 더해 봐요",
       b:`<p><b>하나만 켜질 때</b>(합)와 <b>둘 다 켜질 때</b>(올림)를 나누면 <b>반가산기</b>가 돼요.</p>`,
       c:S=>{ const sum=S.a^S.b, car=S.a&S.b; return ctl(picks("첫째 수 A","a",["0 (꺼짐)","1 (켜짐)"],S.a)+picks("둘째 수 B","b",["0 (꺼짐)","1 (켜짐)"],S.b))+`<p>${S.a} + ${S.b} = <b>${car}${sum}</b> (${S.a+S.b}). ${car?"<b>올림 1, 합 0</b>이 돼요.":sum?"<b>합 1</b>이 켜져요.":"모두 꺼져요."}</p>`; },
       r:`이 회로를 여러 자리로 이으면 큰 수의 덧셈도 풀 수 있어요.`,
       scene:S=>{
         const sum=S.a^S.b, car=S.a&S.b;
         const ra=part("computing3Relay","ra",-225,-85,{on:S.a,bit:S.a}), rb=part("computing3Relay","rb",-225,85,{on:S.b,bit:S.b});
         const hb=part("hub","ha",0,0,{icon:"split",m:"acc"});
         const rc=part("computing3Relay","rc",225,-85,{on:car,bit:car}), rs=part("computing3Relay","rs",225,85,{on:sum,bit:sum});
         return {B:[ra,rb,hb,rc,rs],L:[above(ra,`입력 A = ${S.a}`),under(rb,`입력 B = ${S.b}`),above(rc,`올림 ${car}`,{tone:car?"sun":"mute"}),under(rs,`합 ${sum}`,{tone:sum?"ok":"mute"})],
           W:[{...link(ra,hb,{at:-115}),flow:S.a?go2(1.2,"sun",1):null},{...link(rb,hb,{at:-115}),flow:S.b?go2(1.2,"sun",1):null},
              {...link(hb,rc,{at:115}),flow:car?go2(1.2,"sun",1):null},{...link(hb,rs,{at:115}),flow:sum?go2(1.2,"green",1):null}]};
       }},
      {n:"딸깍 속도",k:"직접 해보기",h:"금속이 움직여 속도에 한계가 있어요",legend:EX,
       b:`<p>철편이 직접 움직여 ‘딸깍’ 시간이 걸려요. 보통 초당 <b>수십 번</b>이 한계예요.</p>`,
       c:S=>{ const sec=CNT[S.ci]/S.hz; return ctl(range("초당 전환 횟수","hz",S.hz,10,100,10,S.hz+"번/초","느림","빠름")+picks("덧셈 횟수","ci",["100번","1,000번","10,000번"],S.ci))+`<p>1회 ${(1000/S.hz).toFixed(0)}ms, 모두 <b>${fmtSec(sec)}</b> 걸려요.</p>`; },
       r:`철편이 수만 번 부딪히면 접점이 닳거나 먼지가 끼기도 해요.`,
       scene:S=>{
         const sec=CNT[S.ci]/S.hz;
         const rl=part("computing3Relay","rl",-215,0,{on:S.hz>=50?1:0});
         const ck=part("clock","ck",0,0,{t:Math.min(.96,sec/300),st:sec>=60?"bad":"ok"});
         const br=part("bar","br",215,0,{w:74,d:68,h:Math.max(12,Math.min(180,Math.sqrt(sec)*10)),m:sec>=60?"bad":"acc",grow:1});
         return {B:[rl,ck,br],L:[under(rl,`초당 ${S.hz}번`),above(ck,fmtSec(sec),{tone:sec>=60?"bad":"sun"}),under(br,`${num(CNT[S.ci])}번 계산`)],W:[{...link(rl,ck),flow:go2(Math.max(.6,2.2-S.hz/55),"sun",2)}],V:[[215,0,190]]};
       }},
      {n:"하버드 마크 1",k:"개념",h:"방 한쪽 벽을 채운 하버드 마크 1",legend:EX,
       b:`<p>1944년 미국에서는 하워드 에이컨의 구상으로 IBM이 만든 거대한 계산기 <b>하버드 마크 1</b>이 가동됐어요.</p><p>길이가 15m를 넘었고, 수천 개의 릴레이와 톱니 회전축이 함께 움직이며 종이테이프 명령을 실행했어요.</p>`,
       r:`1947년 후속 기계(마크 II) 릴레이 접점에서 나방이 발견돼 ‘버그(bug)’라는 말이 널리 퍼졌다는 일화가 전해져요.`,
       scene:()=>{
         const pd=part("pad","mk",25,-15,{w:370,d:120,h:10});
         const u=seq(4,i=>part("server","u"+i,-110+i*90,-15,{w:68,d:60,h:96,n:4,m:i%2?"navy":"steel"}));
         const cd=part("computing3Card","tp",-255,45,{w:104,d:66,h:16,cols:4,rows:1,holes:"1011",m:"sun"});
         const pr=part("person","pr",25,115,{m:"acc"});
         return {B:[pd,...u.map(b=>({...b,z:10})),cd,pr],L:[under(cd,"종이테이프"),above(u[1],"하버드 마크 1 (15m 이상)",{tone:"sun"}),under(pr,"사람과 크기 비교")],W:[{...link(cd,pd,{turn:"x"}),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"진공관으로",k:"직접 해보기",h:"움직이는 부품을 없애면 훨씬 빨라져요",legend:EX,
       b:`<p>릴레이보다 훨씬 빠르게 계산하려면 <b>움직이는 금속 조각</b>을 없애야 했어요. 시대별 스위치 속도를 견줘 봐요.</p>`,
       c:S=>{ const e=ERAS[S.era]; return ctl(picks("스위치 부품","era",ERAS.map(x=>x.nm),S.era))+`<p><b>${e.nm} (${e.lbl})</b>: ${e.desc}</p>`; },
       r:`움직이는 부품 없이 전자로 켜고 끄는 진공관 컴퓨터 에니악은 다음 4장에서 만나요.`,
       scene:S=>{
         const B=chart(ERAS.map(e=>Math.log10(e.hz)+.5),{x:0,sp:165,w:78,d:70,unit:40,id:"er",tone:i=>i===S.era?"sun":"acc"});
         return {B,L:[above(B[S.era],`${ERAS[S.era].nm} · ${ERAS[S.era].lbl}`,{tone:"sun"}),...B.map((b,i)=>under(b,ERAS[i].nm,{tone:i===S.era?"ok":"mute"}))],V:[[0,0,190]]};
       }}
    ]
  };
})();
