"use strict";
/* ═════════ 4장 전용 부품 (이름은 safety4로 시작) ═════════ */
ART.safety4Board=(w,d,h,o)=>{
  const m=mat(o,"steel"), Y=d*.65, bh=h*.76, bz=h*.22;
  let s=cube(w*.14,d*.32,0,8,d*.36,bz+4,MAT.navy)+cube(w*.78,d*.32,0,8,d*.36,bz+4,MAT.navy)
    +cube(w*.08,d*.18,0,20,d*.64,5,MAT.navy)+cube(w*.72,d*.18,0,20,d*.64,5,MAT.navy)
    +cube(0,d*.35,bz,w,d*.3,bh,m)+onF(w*.06,bz+bh*.08,w*.88,bh*.84,Y,"#fbfdff")
    +onF(w*.06,bz+bh*.78,w*.88,bh*.14,Y,o.st==="bad"?"var(--bad)":o.st==="ok"?"#55a66d":"var(--acc)");
  const k=o.kind||"doc";
  if(k==="fish"){
    const my=bz+bh*.44;
    s+=line([[w*.14,Y,my],[w*.82,Y,my]],"#35445f",2.2);
    const ribs=[[w*.28,bz+bh*.68,w*.38,my],[w*.54,bz+bh*.68,w*.64,my],[w*.28,bz+bh*.2,w*.38,my],[w*.54,bz+bh*.2,w*.64,my]];
    ribs.forEach(([x1,z1,x2,z2],i)=>{ s+=line([[x1,Y,z1],[x2,Y,z2]],o.sel===i?"var(--bad)":"#7f91a8",o.sel===i?3.2:1.8); });
    s+=onF(w*.8,my-bh*.1,w*.1,bh*.2,Y,"var(--bad)");
  }else if(k==="time"){
    const n=o.cnt??4;
    for(let i=0;i<4;i++){
      const z=bz+bh*(.62-i*.16);
      s+=onF(w*.13,z,w*.1,bh*.09,Y,i<n?"var(--sun)":"#d5d9de")
        +onF(w*.28,z+bh*.01,w*(i<n?.56:.36),bh*.07,Y,i<n?"var(--acc)":"#dfe6ee");
    }
  }else if(k==="check"){
    const mask=o.mask??0;
    for(let i=0;i<5;i++){
      const z=bz+bh*(.64-i*.13), on=(mask>>i)&1;
      s+=onF(w*.12,z,w*.1,bh*.08,Y,on?"#55a66d":"#d5d9de")
        +onF(w*.27,z+bh*.01,w*.56,bh*.06,Y,on?"#35445f":"#cbd5e1");
    }
  }else{
    for(let i=0;i<4;i++){
      const cx=w*(i%2?.52:.12), cz=bz+bh*(i<2?.44:.14);
      s+=onF(cx,cz,w*.34,bh*.24,Y,["#fbeccb","#e4e5fb","#dff3e4","#fbe0da"][i],'class="k"');
    }
  }
  return s;
};
SIZE.safety4Board=[112,34,114];

ART.safety4Badge=(w,d,h,o)=>{
  const m=mat(o,"acc"), Y=d*.72, bw=w*.74, bx=w*.13, bz=h*.18, bh=h*.76;
  let s=cube(w*.1,d*.1,0,w*.8,d*.8,bz,MAT.steel)
    +cube(bx,d*.28,bz,bw,d*.44,bh,m)
    +onF(bx+bw*.1,bz+bh*.12,bw*.8,bh*.76,Y,"rgba(255,255,255,.22)",'class="k"');
  const tc=o.m==="sun"||o.m==="white"||o.m==="off"?"#23211d":"#fff";
  if(o.text) s+=word(o.text,"F",w/2,Y,bz+bh*.5,o.fs||18,tc);
  else s+=ico(o.icon||"shield","F",w/2,Y,bz+bh*.52,Math.min(bw,bh)*.62,tc,2.5);
  if(o.seal) s+=disc(w*.82,d*.82,bz+bh*.18,10,o.st==="bad"?"var(--bad)":"var(--sun)");
  return s;
};
SIZE.safety4Badge=[84,52,100];

ART.safety4Cone=(w,d,h,o)=>{
  const m=o.st==="ok"?MAT.green:o.st==="off"?MAT.off:o.st==="busy"?MAT.sun:MAT[o.m||"bad"];
  const cx=w/2, cy=d/2, r0=Math.min(w,d)*.38;
  let s=cube(w*.08,d*.08,0,w*.84,d*.84,8,MAT.navy);
  s+=cyl(cx,cy,8,r0,h*.22,m)
    +cyl(cx,cy,8+h*.22,r0*.76,h*.18,MAT.white)
    +cyl(cx,cy,8+h*.4,r0*.56,h*.22,m)
    +cyl(cx,cy,8+h*.62,r0*.38,h*.14,MAT.white)
    +cyl(cx,cy,8+h*.76,r0*.24,h*.14,m);
  if(o.lamp){
    const [a,b]=P(cx,cy,8+h*.94);
    s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="7" style="fill:${LED[o.st||"bad"]}"/>`;
  }
  return s;
};
SIZE.safety4Cone=[62,62,76];

/* ═════════ 기존 레슨 확장: 실제 사고에서 배우기 (6단계 → 8단계) ═════════ */
{
  const CASES=[
    {n:"타코마 다리",ls:["막힌 판 설계","풍동 시험 없음","흔들림 속 통행"],fix:["트러스 구조로 바람 통로 확보","축소 모형 풍동 시험 의무화","강풍 때 다리 통제 기준 마련"]},
    {n:"코멧 여객기",ls:["네모 창 모서리","부분 피로 시험","반복 균열 신호 놓침"],fix:["둥근 창문으로 힘 분산","동체 전체 수조 피로 시험","기체 균열 정기 비파괴 검사"]},
    {n:"챌린저호",ls:["추위에 굳는 O-링","저온 실증 자료 부족","발사 연기 의견 미반영"],fix:["이음새 걸쇠·보조 링·히터 추가","저온 조건 시험 기준 강화","기술자 안전 우려 직접 보고 체계"]},
    {n:"타이타닉",ls:["위쪽이 트인 격벽","구명정 정원 부족","빙산 경고 속 고속 항해"],fix:["격벽 높이고 상부 밀폐 강화","승선 인원 전원 구명정 의무화","빙산 감시와 24시간 무선 당직"]}
  ];
  const PATS=[
    {n:"바람과 진동",from:"타코마 다리",to:["초고층 건물","대형 풍력 날개"],ic:["tower","edge"],note:"바람에 의한 흔들림을 미리 풍동으로 시험하고 감쇠 장치를 넣어요."},
    {n:"모서리 피로",from:"코멧 여객기",to:["압력 용기","고속열차 창문"],ic:["safe","server"],note:"압력이 반복되는 곳은 모서리를 둥글게 깎아 힘이 몰리지 않게 해요."},
    {n:"저온과 재료",from:"챌린저호",to:["겨울철 가스 배관","극지 탐사 장비"],ic:["breaker","monitor"],note:"고무와 금속의 성질은 온도에 따라 달라져, 최저 기온까지 시험해요."},
    {n:"구획과 넘침",from:"타이타닉",to:["화학 공장 방유제","서버실 격벽"],ic:["db","tower"],note:"한 구역에서 새거나 불이 나도 옆 구역으로 번지지 않게 위까지 막아요."}
  ];
  more(KEEP["real-accidents"],{
    init:{cIdx:0,blk:0,pat:0},
    goals:[["사고 사슬에서 막을 층 찾기",0],["다른 분야의 같은 구멍 찾기",1]],
    steps:[
      {n:"원인 사슬",k:"직접 해보기",h:"사고는 여러 층이 함께 뚫릴 때 나요",legend:EX,
       b:`<p>네 사고는 <b>설계·시험·운영</b> 여러 층이 함께 뚫려 일어났어요. 한 층만 보강해도 사고 사슬이 끊어져요.</p>`,
       c:S=>{ const cs=CASES[S.cIdx]; return ctl(picks("사례","cIdx",["타코마","코멧","챌린저","타이타닉"],S.cIdx)+picks("보강할 층","blk",["전부 뚫림","설계","시험","운영"],S.blk))+`<p>${S.blk?`<b>${["","설계층","시험층","운영층"][S.blk]}</b> 보강: ${cs.fix[S.blk-1]}.`:`${cs.ls.join(" → ")} 세 층이 모두 뚫렸어요.`}</p>`; },
       r:`조사 뒤에는 설계, 시험, 운영 기준을 함께 올려요.`,
       hud:S=>[["고른 사례",CASES[S.cIdx].n,0],["결과",S.blk?"사슬 차단 (안전)":"사고로 이어짐",1]],
       scene:S=>{
         const cs=CASES[S.cIdx], xs=[-240,-80,80], names=["설계층","시험층","운영층"];
         const layers=xs.map((x,i)=>{
           const fixed=S.blk===i+1, passed=S.blk===0||i+1<S.blk;
           return part("safety4Badge","ly"+i,x,0,{m:fixed?"green":passed?"bad":"steel",icon:fixed?"check":"shield",seal:fixed?1:0});
         });
         const end=part("safety4Cone","end",255,0,{st:S.blk?"ok":"bad",lamp:1});
         const W=[];
         for(let i=0;i<2;i++){
           const blocked=S.blk>0&&i+1>=S.blk;
           W.push(blocked?{...link(layers[i],layers[i+1]),tone:"cut"}:{...link(layers[i],layers[i+1]),flow:go2(1.4,"bad",2)});
         }
         const endCut=S.blk>0;
         W.push(endCut?{...link(layers[2],end),tone:"cut"}:{...link(layers[2],end),flow:go2(1.4,"bad",2)});
         return {B:[...layers,end],W,L:[
           ...layers.map((b,i)=>(i%2?under:above)(b,S.blk===i+1?names[i]+" 보강":cs.ls[i],{tone:S.blk===i+1?"ok":S.blk===0||i+1<S.blk?"bad":"mute"})),
           above(end,S.blk?"사고 막음":"사고 발생",{tone:S.blk?"ok":"bad"})
         ]};
       }},
      {n:"같은 구멍",k:"직접 해보기",h:"한 분야의 교훈이 다른 분야도 지켜요",legend:EX,
       b:`<p>겉모습은 달라도 실패의 뿌리는 닮아 있어요. 한 사고에서 찾은 <b>구멍의 모양</b>이 다른 분야도 지켜 줘요.</p>`,
       c:S=>{ const p=PATS[S.pat]; return ctl(picks("닮은 위험","pat",PATS.map(x=>x.n),S.pat))+`<p><b>${p.from}</b> → <b>${p.to.join(", ")}</b>. ${p.note}</p>`; },
       r:`피로와 구조 안전의 원리는 재료·토목 앱에서도 이어져요.`,
       hud:S=>[["원래 교훈",PATS[S.pat].from,0],["적용 분야",PATS[S.pat].to.join(" · "),1]],
       scene:S=>{
         const p=PATS[S.pat];
         const src=part("safety4Badge","src",-230,0,{m:"sun",icon:"star",seal:1});
         const hub=part("safety4Board","brd",-30,0,{m:"acc",kind:"doc",st:"ok"});
         const t0=part(p.ic[0],"t0",200,-105,{m:"green",w:82,d:74,h:96});
         const t1=part(p.ic[1],"t1",200,105,{m:"acc",w:82,d:74,h:96});
         return {B:[src,hub,t0,t1],W:[
           {...link(src,hub),flow:go2(1.5,"sun",2)},
           {...link(hub,t0,{at:90}),flow:go2(1.5,"green",2)},
           {...link(hub,t1,{at:90}),flow:go2(1.5,"green",2)}
         ],L:[
           under(src,p.from,{tone:"sun"}),
           above(hub,p.n,{tone:"ok"}),
           above(t0,p.to[0]),
           under(t1,p.to[1])
         ]};
       }}
    ]
  });
}

/* ═════════ 1. 원인을 어떻게 찾나 (LEARN_) ═════════ */
const LEARN_=(()=>{
  const WHY=[
    ["1차 왜","냉각 펌프가 멈췄어요","퓨즈가 끊어졌기 때문이에요.","퓨즈만 갈아 끼우면 며칠 뒤 또 끊어져요."],
    ["2차 왜","퓨즈가 왜 끊어졌나요?","모터에 전류가 너무 많이 흘렀어요.","전류만 키우면 모터가 타 버릴 수 있어요."],
    ["3차 왜","전류가 왜 늘었나요?","회전축 베어링이 뻑뻑해졌어요.","베어링만 바꿔도 같은 원인이 남아요."],
    ["4차 왜","베어링이 왜 뻑뻑했나요?","윤활유가 제때 공급되지 않았어요.","기름만 부어 주면 또 막힐 수 있어요."],
    ["5차 왜","윤활유가 왜 부족했나요?","점검표에 빠졌고 거름망이 막혀 있었어요.","점검표에 넣고 막힘 센서를 달면 재발을 막아요."]
  ];
  const BONES=[
    {n:"기계",ex:"센서 노후, 부품 헐거움, 윤활 부족"},
    {n:"방법",ex:"절차서 누락, 점검 순서 혼선"},
    {n:"환경",ex:"어두운 조명, 바닥 물기, 큰 소음"},
    {n:"사람",ex:"야간 피로, 새 작업자 교육 부족"}
  ];
  const EV=[
    {id:0,t:"09:00",txt:"펌프 정지",ord:0},
    {id:1,t:"09:02",txt:"온도 상승",ord:1},
    {id:2,t:"09:05",txt:"경보 울림",ord:2},
    {id:3,t:"09:08",txt:"밸브 열림",ord:3}
  ];
  const SHUFF=[2,0,3,1];
  const STRU=[
    {n:"약 봉투 혼동",blame:"직원이 덜렁대서 잘못 꺼냈어요.",fix:"비슷한 약을 다른 칸에 두고 색과 바코드로 확인해요.",next:"다음 근무자도 바쁜 날 똑같이 헷갈려요."},
    {n:"서버 명령 오타",blame:"담당자가 조심하지 않았어요.",fix:"위험한 명령은 두 번 확인하고 시험 서버에서 먼저 돌려요.",next:"사람만 바꿔도 오타 위험은 그대로 남아요."},
    {n:"밸브 반대 회전",blame:"작업자가 방향을 잊어버렸어요.",fix:"열림·닫힘 화살표와 걸림 턱을 붙여 눈으로 바로 알게 해요.",next:"주의문만 붙여서는 급할 때 또 반대로 돌려요."}
  ];
  const FIXES=[
    {n:"주의 교육",red:15,desc:"기억은 시간이 지나면 흐려져 효과가 오래가지 않아요."},
    {n:"경고 스티커",red:30,desc:"눈에 띄지만 바쁘거나 익숙해지면 지나치기 쉬워요."},
    {n:"투명 덮개",red:75,desc:"덮개를 열어야 누를 수 있어 실수를 크게 줄여요."},
    {n:"위치 분리",red:92,desc:"비슷한 버튼과 떼어 모양까지 바꾸면 오조작을 막아요."}
  ];
  const isSorted=arr=>arr.length===4&&arr.every((v,i)=>v===i);
  return {
    id:"investigate",title:"원인을 어떻게 찾나",sub:"추측 대신 증거를 모으고, 사람 탓이 아닌 구조의 뿌리를 찾아요.",legend:EX,
    key:"사고 조사 5Why 특성요인도 생선뼈 타임라인 근본 원인 재발 방지",
    init:()=>({step:0,wy:1,bn:0,tl:[],stCase:0,stMode:0,fx:0}),
    enter:S=>{ if(S.step===3) S.tl=[]; },
    acts:{
      pickEv:(S,i)=>{ if(!S.tl.includes(i)&&S.tl.length<4) S.tl=[...S.tl,i]; },
      put0:S=>{ if(!S.tl.includes(0)) S.tl=[...S.tl,0]; },
      put1:S=>{ if(!S.tl.includes(1)) S.tl=[...S.tl,1]; },
      put2:S=>{ if(!S.tl.includes(2)) S.tl=[...S.tl,2]; },
      put3:S=>{ if(!S.tl.includes(3)) S.tl=[...S.tl,3]; },
      sortTl:S=>{ S.tl=[0,1,2,3]; },
      clearTl:S=>{ S.tl=[]; }
    },
    goals:[["추측보다 사실 먼저 모으기",0],["다섯 번 ‘왜?’로 뿌리 찾기",1],["생선뼈 그림으로 갈래 펼치기",2],["시간순으로 사건 정리하기",3],["사람 탓에서 구조 고치기로",4],["사고 보고서의 네 기둥",5],["튼튼한 재발 방지책 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["증거 종류","4가지",0],["첫 단계","사실 수집",1]];
      if(s===1) return [["깊이",S.wy+" / 5단계",1],["찾은 단계",S.wy===5?"근본 원인":"중간 원인",1]];
      if(s===2) return [["살피는 갈래",BONES[S.bn].n,1],["전체 갈래","4가지",0]];
      if(s===3) return [["놓은 기록",S.tl.length+" / 4개",0],["순서",S.tl.length<4?"정리 중":isSorted(S.tl)?"시간순 일치!":"순서 엇갈림",1]];
      if(s===4) return [["관점",S.stMode?"구조 고치기":"사람 탓하기",1],["재발 위험",S.stMode?"크게 줄어듦":"그대로 남음",1]];
      if(s===5) return [["보고서 요소","4가지",0],["핵심","사실과 권고 분리",1]];
      return [["고른 대책",FIXES[S.fx].n,0],["재발 줄임(예시)",FIXES[S.fx].red+"%",1]];
    },
    steps:[
      {n:"사실 먼저",k:"개념",h:"추측보다 증거와 기록부터 모아요",
       b:`<p>탐정이 범인을 짐작하기 전에 발자국부터 찍듯, 사고 조사도 <b>사실 수집</b>으로 시작해요. 기록이 지워지기 전에 센서 로그, 부품, 사진, 면담을 모아요.</p><p>처음부터 답을 정해 두면 그에 맞지 않는 증거를 놓치기 쉬워요.</p>`,
       r:`비행기 블랙박스는 충격과 불을 견뎌 사고 직전의 기록을 남기는 장치예요.`,
       scene:()=>{
         const b=part("safety4Board","brd",190,0,{m:"acc",kind:"doc",st:"ok"});
         const m=part("monitor","mon",-230,-125,{data:[.3,.35,.4,.7,.95],st:"busy"});
         const d=part("doc","log",-240,15,{w:52,d:20,h:64,m:"white"});
         const p=part("person","wit",-210,145,{m:"sun",h:56});
         const c=part("safety4Cone","pt",15,130,{st:"bad"});
         return {B:[m,d,p,c,b],W:[
           {...link(m,b,{at:-30}),flow:go2(1.6,"sun",2)},
           {...link(d,b,{at:-30}),flow:go2(1.8,"acc",2)},
           {...link(c,b,{at:105}),flow:go2(1.7,"bad",1)}
         ],L:[
           above(m,"센서 기록"),above(d,"작업 일지"),under(p,"현장 면담"),under(c,"현장 부품",{tone:"bad"}),above(b,"증거 보드",{tone:"ok"})
         ]};
       }},
      {n:"다섯 번 왜",k:"직접 해보기",h:"‘왜?’를 따라가면 뿌리가 나와요",
       b:`<p>겉면만 고치면 같은 일이 반복돼요. ‘왜?’를 거듭 묻는 <b>5 Why</b>로 뿌리 원인을 찾아요.</p>`,
       c:S=>{ const w=WHY[S.wy-1]; return ctl(range("‘왜?’ 깊이","wy",S.wy,1,5,1,w[0],"겉면","뿌리"))+`<p><b>${w[1]}</b> ${w[2]} ${w[3]}</p>`; },
       r:`고칠 수 있는 구조의 빈틈이 나올 때까지 물어요.`,
       scene:S=>{
         const B=seq(5,i=>{
           const on=i<S.wy, cur=i===S.wy-1;
           return part("bar","w"+i,-240+i*120,0,{w:76,d:62,h:150-i*24,m:cur?(i===4?"green":"sun"):on?"acc":"off",grow:1,delay:i*40});
         });
         return {B,W:seq(S.wy-1,i=>({...link(B[i],B[i+1]),flow:go2(1.3,S.wy===5?"green":"sun",1)})),L:B.map((b,i)=>(i%2?under:above)(b,`${i+1}차 ${["퓨즈","과전류","베어링","윤활유","점검표"][i]}`,{tone:i===S.wy-1?(i===4?"ok":"sun"):"mute"}))};
       }},
      {n:"생선뼈 그림",k:"직접 해보기",h:"원인을 여러 갈래로 펼쳐 봐요",
       b:`<p>한 가지 추측에만 매달리면 다른 원인을 놓쳐요. <b>생선뼈 그림(특성요인도)</b>은 기계·방법·환경·사람 네 갈래로 후보를 고르게 살펴요.</p>`,
       c:S=>{ const b=BONES[S.bn]; return ctl(picks("살펴볼 갈래","bn",BONES.map(x=>x.n),S.bn))+`<p><b>${b.n} 갈래</b>에서 확인할 점: ${b.ex}.</p>`; },
       r:`보통 4M(사람·기계·재료·방법)에 환경까지 더해 빠짐없이 살피는 도구로 써요.`,
       scene:S=>{
         const head=part("safety4Cone","hd",255,0,{st:"bad",lamp:1});
         const brd=part("safety4Board","fb",55,0,{m:"steel",kind:"fish",sel:S.bn});
         const nodes=[
           part("server","n0",-215,-145,{w:64,d:56,h:76,m:S.bn===0?"sun":"navy",st:S.bn===0?"busy":"ok"}),
           part("doc","n1",-135,-45,{w:46,d:20,h:58,m:S.bn===1?"sun":"white"}),
           part("globe","n2",-235,60,{w:68,d:68,h:84,m:S.bn===2?"sun":"acc"}),
           part("person","n3",-135,155,{h:56,m:S.bn===3?"sun":"acc"})
         ];
         return {B:[...nodes,brd,head],W:[
           ...nodes.map((n,i)=>({...link(n,brd,{at:-50}),flow:i===S.bn?go2(1.1,"sun",2):null})),
           {...link(brd,head),flow:go2(1.3,"bad",2)}
         ],L:[
           above(nodes[0],"기계",{tone:S.bn===0?"sun":"mute"}),
           under(nodes[1],"방법",{tone:S.bn===1?"sun":"mute"}),
           above(nodes[2],"환경",{tone:S.bn===2?"sun":"mute"}),
           under(nodes[3],"사람",{tone:S.bn===3?"sun":"mute"}),
           above(head,"컨베이어 멈춤",{tone:"bad"})
         ]};
       }},
      {n:"시간순 정리",k:"직접 해보기",h:"무슨 일이 언제 일어났는지 맞춰요",
       b:`<p>기억은 순서가 뒤섞이기 쉬워요. 시각을 보고 <b>시간순(타임라인)</b>으로 놓아 보세요.</p>`,
       c:S=>{
         const btns=SHUFF.map(i=>`<button type="button" data-act="put${i}" ${S.tl.includes(i)?"disabled":""}>${EV[i].t} ${EV[i].txt}</button>`).join("");
         return ctl(`<div class="lb">이른 시각부터 눌러 보세요</div><div class="picks">${btns}</div>`+`<div class="picks" style="margin-top:6px"><button type="button" data-act="sortTl">시간순 맞추기</button><button type="button" data-act="clearTl">비우기</button></div>`)
           +`<p>${S.tl.length<4?`지금 <b>${S.tl.length}개</b> 놓았어요. 09:00부터 눌러 보세요.`:isSorted(S.tl)?"정확해요! <b>09:00 펌프 정지</b>가 시작점이고, 09:05 경보 때 막을 기회가 있었어요.":"시각이 뒤섞여 있어요. 09:00 → 09:02 → 09:05 → 09:08 순으로 맞춰 보세요."}</p>`;
       },
       scene:S=>{
         const ok=isSorted(S.tl);
         const pad=part("pad","tp",0,20,{w:520,d:120,h:10,m:"pad"});
         const slots=seq(4,i=>{
           const id=S.tl[i];
           if(id===undefined) return part("pack","sl"+i,-180+i*120,20,{z:10,w:80,d:62,h:20,m:"off",text:`${i+1}번`});
           const right=id===i;
           return part("pack","ev"+id,-180+i*120,20,{z:10,w:84,d:64,h:48,m:ok?"green":right?"sun":"bad",text:EV[id].t,fs:15});
         });
         const ck=part("clock","ck",0,-125,{t:S.tl.length/4,st:S.tl.length===4&&!ok?"bad":"ok"});
         return {B:[ck,pad,...slots],W:S.tl.length>1?seq(S.tl.length-1,i=>({...link(slots[i],slots[i+1]),flow:go2(1.4,ok?"green":"sun",1)})):[],L:[
           above(ck,S.tl.length===4?(ok?"원인 흐름 확인":"순서 다시 확인"):"시각 맞추기",{tone:S.tl.length===4?(ok?"ok":"bad"):"mute"}),
           ...slots.map((b,i)=>S.tl[i]!==undefined?(i%2?under:above)(b,EV[S.tl[i]].txt,{tone:ok?"ok":S.tl[i]===i?"sun":"bad"}):null).filter(Boolean)
         ]};
       }},
      {n:"구조 보기",k:"직접 해보기",h:"사람 탓에서 멈추면 또 생겨요",
       b:`<p>실수한 사람만 탓하면 <b>함정은 그대로</b> 남아요. 다음 사람도 안전하게 구조를 고쳐야 해요.</p>`,
       c:S=>{ const st=STRU[S.stCase]; return ctl(picks("사례","stCase",["약 혼동","명령 오타","밸브 반대"],S.stCase)+picks("조사의 끝","stMode",["사람 탓","구조 개선"],S.stMode))+`<p>${S.stMode?`<b>구조 개선:</b> ${st.fix}`:`<b>사람 탓:</b> ${st.blame} ${st.next}`}</p>`; },
       r:`“누가 실수했나”보다 “왜 가능했나”를 물어요.`,
       scene:S=>{
         const p1=part("person","p1",-230,0,{m:"acc",h:58}), p2=part("person","p2",230,0,{m:S.stMode?"green":"bad",h:58});
         const trap=S.stMode?part("safety4Badge","tr",0,0,{m:"green",icon:"check",seal:1}):part("safety4Cone","tr",0,0,{st:"bad",lamp:1});
         return {B:[p1,trap,p2],W:[
           link(p1,trap),
           {...link(trap,p2),flow:go2(1.4,S.stMode?"green":"bad",2)}
         ],L:[
           under(p1,"앞선 근무자"),
           above(trap,S.stMode?"함정 제거됨":"함정 그대로!",{tone:S.stMode?"ok":"bad"}),
           under(p2,S.stMode?"안전하게 작업":"같은 실수 반복",{tone:S.stMode?"ok":"bad"})
         ]};
       }},
      {n:"보고서 읽기",k:"개념",h:"좋은 사고 보고서에는 네 가지가 있어요",
       b:`<p>공개 사고 조사 보고서는 <b>사실·원인·기여 요인·권고</b> 네 부분으로 짜여요. 확인된 사실과 추정은 꼭 구분해서 적어요.</p><p>처벌이 아니라 같은 사고를 막는 것이 목적이라, 누구를 탓하는 말 대신 바꿀 기준을 적어요.</p>`,
       r:`항공·철도·해양 분야에는 처벌 기관과 따로 일하는 독립 사고 조사 기구가 있어요.`,
       scene:()=>{
         const items=[["1. 사실 경위","doc","acc"],["2. 근본 원인","safety4Board","sun"],["3. 기여 요인","monitor","violet"],["4. 재발 권고","safety4Badge","green"]];
         const B=items.map(([t,a,m],i)=>part(a,"rp"+i,-255+i*170,0,{m,...(a==="doc"?{w:56,d:24,h:74}:a==="safety4Board"?{w:92,d:30,h:94,kind:"time"}:a==="monitor"?{w:102,d:52,h:92,icon:"search"}:{w:78,d:48,h:92,icon:"check",seal:1})}));
         return {B,W:seq(3,i=>({...link(B[i],B[i+1]),flow:go2(1.6,"sun",1)})),L:B.map((b,i)=>(i%2?under:above)(b,items[i][0],{tone:i===3?"ok":""}))};
       }},
      {n:"대책 고르기",k:"직접 해보기",h:"가장 튼튼한 재발 방지책을 골라요",
       b:`<p>비슷한 버튼이 나란히 있어 비상 정지를 실수로 눌렀어요. 어떤 대책이 가장 강할까요?</p>`,
       c:S=>{ const f=FIXES[S.fx]; return ctl(picks("재발 방지책","fx",FIXES.map(x=>x.n),S.fx))+`<p>재발 위험 <b>${f.red}%</b> 감소(예시). ${f.desc}</p>`; },
       r:`경고나 교육보다 물리적 구조로 막는 편이 강해요.`,
       scene:S=>{
         const f=FIXES[S.fx], good=f.red>=70;
         const mch=part("breaker","mc",-190,0,{open:good?0:1});
         const shd=part("safety4Badge","sh",0,0,{m:good?"green":f.red>=30?"sun":"bad",icon:good?"shield":"bell",seal:good?1:0});
         const bar=part("bar","rd",200,0,{h:10+f.red*1.5,m:good?"green":f.red>=30?"sun":"bad",grow:1});
         return {B:[mch,shd,bar],W:[{...link(mch,shd),flow:go2(1.4,good?"green":"sun",2)},link(shd,bar)],L:[
           under(mch,"제어반 버튼"),above(shd,f.n,{tone:good?"ok":"sun"}),above(bar,`위험 ${f.red}% 줄임`,{tone:good?"ok":"bad"})
         ],V:[[200,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 2. 안전한 조직 (SAFECULT) ═════════ */
const SAFECULT=(()=>{
  const DEFECTS=20;
  // 시드 고정: 숨은 결함 20개 중 보고율(rep%)에 따라 미리 발견·수정되는 수와 사고 위험 계산
  const repSim=memo(rep=>{
    const r=rng(41+rep); let caught=0;
    for(let i=0;i<DEFECTS;i++) if(r()<rep/100) caught++;
    const left=DEFECTS-caught, risk=1-Math.pow(.94,left);
    return {caught,left,risk};
  });
  // 5개 확인 항목, 각 60% 탐지력. 건너뛴 수에 따라 놓칠 확률 0.4^(5-skip)
  const skipCnt=S=>S.lead?0:S.rush;
  const escProb=k=>Math.pow(.4,5-k);
  const EASY=[
    {n:"안전모 보관",hard:"창고 끝 잠긴 캐비닛에 있어 매번 5분 걸려요.",easy:"작업장 입구 걸이에 걸어 두어 지나가며 바로 써요.",r0:45,r1:95},
    {n:"2인 확인",hard:"다른 층 팀장에게 도장을 받으러 다녀와야 해요.",easy:"화면에서 옆 동료가 10초 만에 확인 버튼을 눌러요.",r0:40,r1:92},
    {n:"장비 점검",hard:"종이 3장 서류를 퇴근 후 따로 입력해야 해요.",easy:"장비 앞 QR을 찍어 30초 안에 체크하고 끝내요.",r0:50,r1:94}
  ];
  const JUST=[
    {n:"처음 겪은 착각",kind:"사람의 실수",act:"위로하고 헷갈린 화면과 절차를 고쳐요.",m:"green",ic:"heart"},
    {n:"바빠서 절차 생략",kind:"위험한 선택",act:"왜 서둘렀는지 일정을 살피고 방법을 함께 고쳐요.",m:"sun",ic:"chat"},
    {n:"안전장치 고의 해제",kind:"고의 위반",act:"분명한 책임을 묻고 재발을 막는 규칙을 세워요.",m:"bad",ic:"lock"}
  ];
  const ITEMS=["작업 중지권","보고 무불이익","점검 시간 보장","작은 이상 공유","개선 결과 알림"];
  const popcnt=m=>seq(5,i=>(m>>i)&1).reduce((a,b)=>a+b,0);
  return {
    id:"safeculture",title:"안전한 조직",sub:"누구나 위험을 말할 수 있고, 규칙을 지키기 쉽게 만드는 문화예요.",legend:EX,
    key:"안전 문화 심리적 안전감 보고 문화 공정 문화 일탈의 정상화 점검표",
    init:()=>({step:0,rep:50,rush:2,lead:0,ez:0,ezOn:0,jc:0,cmask:3}),
    acts:{
      t0:S=>{ S.cmask^=1; }, t1:S=>{ S.cmask^=2; }, t2:S=>{ S.cmask^=4; }, t3:S=>{ S.cmask^=8; }, t4:S=>{ S.cmask^=16; }
    },
    goals:[["이상하다고 말할 수 있는 분위기",0],["보고가 숨은 결함을 줄이는 힘",1],["일정 압박과 확인 생략의 위험",2],["규칙을 지키기 쉽게 설계하기",3],["실수와 고의를 나누는 공정 문화",4],["작은 이상에 무뎌지지 않기",5],["안전 문화 점검표 확인하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["핵심","심리적 안전감",1],["목표","멈출 권리",0]];
      if(s===1){ const a=repSim(S.rep); return [["미리 고친 결함",`${a.caught} / 20개`,1],["사고 위험",pct(a.risk),1]]; }
      if(s===2){ const k=skipCnt(S); return [["생략한 확인",k+" / 5개",0],["결함 놓칠 확률",(escProb(k)*100).toFixed(1)+"%",1]]; }
      if(s===3){ const e=EASY[S.ez]; return [["방식",S.ezOn?"지키기 쉬운 설계":"불편한 규칙",0],["실천 비율(예시)",(S.ezOn?e.r1:e.r0)+"%",1]]; }
      if(s===4) return [["구분",JUST[S.jc].kind,1],["조직의 대응",["시스템 개선","이유 파악·지원","책임 묻기"][S.jc],0]];
      if(s===5) return [["현상","일탈의 정상화",1],["위험","경계선 하락",0]];
      const c=popcnt(S.cmask); return [["갖춘 항목",`${c} / 5개`,1],["안전 문화",c>=5?"탄탄해요":c>=3?"자라는 중":"보강 필요",1]];
    },
    steps:[
      {n:"말할 용기",k:"개념",h:"이상하다고 말해도 괜찮은 분위기예요",
       b:`<p>비행기 조종실에서 부기장이 기장에게 “고도가 낮아요”라고 바로 말할 수 있어야 사고를 막아요. 직급과 상관없이 위험을 알릴 수 있는 분위기를 <b>안전 문화</b>라고 해요.</p><p>문제를 말했을 때 혼나지 않고 고마워하는 조직일수록 위험이 빨리 드러나요.</p>`,
       r:`항공 분야에서는 기장과 부기장이 서로 의견을 나누는 훈련(CRM)을 정기적으로 해요.`,
       scene:()=>{
         const h=part("hub","team",0,0,{m:"green",icon:"chat"});
         const p0=part("person","p0",-210,-90,{m:"acc",h:58});
         const p1=part("person","p1",-210,95,{m:"sun",h:58});
         const p2=part("person","p2",215,0,{m:"violet",h:58});
         const b=part("safety4Badge","bd",0,-140,{m:"green",icon:"shield",seal:1});
         return {B:[b,p0,p1,h,p2],W:[
           {...link(p0,h,{at:-105}),flow:go2(1.4,"sun",2)},
           {...link(p1,h,{at:-105}),flow:go2(1.4,"green",2)},
           {...link(h,p2),flow:go2(1.4,"acc",2)}
         ],L:[
           under(p0,"신입 팀원"),under(p1,"현장 담당"),above(h,"열린 소통",{tone:"ok"}),under(p2,"팀 리더"),above(b,"안전 우선",{tone:"ok"})
         ]};
       }},
      {n:"보고의 힘",k:"직접 해보기",h:"숨기면 위험이 쌓이고, 알리면 줄어요",legend:SIM,
       b:`<p>현장에 숨은 결함 <b>20개</b>가 있어요. 팀원들이 작은 이상을 보고하는 비율에 따라 미리 고쳐지는 수가 크게 달라져요.</p>`,
       c:S=>{ const a=repSim(S.rep); return ctl(range("이상 보고 비율","rep",S.rep,10,90,10,S.rep+"%","숨김","적극 보고"))+`<p>결함 <b>${a.caught}개</b>를 미리 고쳐 <b>${a.left}개</b>만 남았어요. 큰 사고로 이어질 위험이 <b>${pct(a.risk)}</b>예요.</p>`; },
       r:`작은 이상을 빨리 모으는 조직은 큰 고장이 나기 전에 싹을 잘라요.`,
       scene:S=>{
         const a=repSim(S.rep), brd=part("safety4Board","rb",190,0,{m:"acc",kind:"time",cnt:Math.min(4,Math.ceil(S.rep/25)),st:a.left>10?"bad":"ok"});
         const B=seq(20,i=>part("pack","d"+i,-230+(i%5)*54,-90+Math.floor(i/5)*58,{w:36,d:34,h:24,m:i<a.caught?"green":"bad",delay:i*15}));
         return {B:[...B,brd],W:[{p:[[20,0,2],[125,0,2]],tone:"road",flow:go2(1.3,"green",2)}],L:[
           {id:"cl",x:-120,y:-120,z:24,dy:-30,text:`미리 고침 ${a.caught}개 · 남음 ${a.left}개`,tone:a.left>10?"bad":"ok"},
           above(brd,`사고 위험 ${pct(a.risk)}`,{tone:a.risk>.5?"bad":"sun"})
         ],V:[[-260,-120,0],[240,120,0]]};
       }},
      {n:"일정 압박",k:"직접 해보기",h:"서두르면 안전 확인부터 빠지기 쉬워요",legend:SIM,
       b:`<p>확인 항목 <b>5개</b>가 각 60%씩 결함을 잡아요. 마감을 서둘러 확인을 빼면 어떻게 될까요?</p>`,
       c:S=>{ const k=skipCnt(S), e=escProb(k); return ctl(range("빠질 확인 수","rush",S.rush,0,4,1,S.rush+"개","여유","촉박")+picks("리더 결정","lead",["마감 우선","안전 우선"],S.lead))+`<p>${S.lead?"일정을 조정해 <b>5개 모두 확인</b>했어요. 놓칠 확률 <b>1.0%</b>.":k===0?"5개 모두 확인해 놓칠 확률 <b>1.0%</b>예요.":`${k}개를 빼서 놓칠 확률이 <b>${(e*100).toFixed(1)}%</b>로 뛰었어요.`}</p>`; },
       r:`리더가 확인 시간을 지켜 줘야 현장도 안전을 지켜요.`,
       scene:S=>{
         const k=skipCnt(S), doneN=5-k, e=escProb(k);
         const B=seq(5,i=>part("safety4Badge","ck"+i,-240+i*92,-20,{w:68,d:44,h:82,m:i<doneN?"green":"off",icon:i<doneN?"check":"x"}));
         const bar=part("bar","eb",250,0,{h:8+e*200,m:e>.15?"bad":e>.05?"sun":"green",grow:1});
         return {B:[...B,bar],L:[
           {id:"ckl",x:-60,y:-20,z:82,dy:-34,text:`확인 완료 ${doneN} / 5개`,tone:doneN===5?"ok":"bad"},
           above(bar,`놓침 ${(e*100).toFixed(1)}%`,{tone:e>.15?"bad":"ok"})
         ],V:[[250,0,170]]};
       }},
      {n:"지키기 쉽게",k:"직접 해보기",h:"불편한 규칙은 결국 우회하게 돼요",
       b:`<p>규칙이 너무 번거로우면 바쁠 때 건너뛰게 돼요. <b>지키기 쉬운 환경</b>을 먼저 만들어요.</p>`,
       c:S=>{ const e=EASY[S.ez]; return ctl(picks("현장 상황","ez",["안전모","2인 확인","장비 점검"],S.ez)+picks("설계","ezOn",["불편한 규칙","지키기 쉽게"],S.ezOn))+`<p>${S.ezOn?e.easy:e.hard} 실천 약 <b>${S.ezOn?e.r1:e.r0}%</b>.</p>`; },
       r:`안전한 길이 가장 편해야 잔소리 없이 지켜져요.`,
       scene:S=>{
         const e=EASY[S.ez], r=S.ezOn?e.r1:e.r0;
         const p=part("person","wk",-220,0,{m:"acc",h:58});
         const g=part("safe","gt",-10,0,{m:S.ezOn?"green":"bad",icon:S.ezOn?"check":"lock"});
         const b=part("bar","rt",200,0,{h:10+r*1.5,m:S.ezOn?"green":"sun",grow:1});
         return {B:[p,g,b],W:[{...link(p,g),flow:go2(S.ezOn?1.1:2.8,S.ezOn?"green":"bad",2)},link(g,b)],L:[
           under(p,"작업자"),above(g,S.ezOn?"편한 안전 절차":"번거로운 절차",{tone:S.ezOn?"ok":"bad"}),above(b,`실천 ${r}%`,{tone:S.ezOn?"ok":"sun"})
         ],V:[[200,0,175]]};
       }},
      {n:"공정 문화",k:"직접 해보기",h:"실수와 고의는 다르게 다뤄요",
       b:`<p>무조건 처벌하면 숨기고, 무조건 덮으면 규칙이 무너져요. <b>공정 문화</b>는 의도와 상황을 구분해 알맞게 대응해요.</p>`,
       c:S=>{ const j=JUST[S.jc]; return ctl(picks("어떤 상황인가요?","jc",JUST.map(x=>x.n),S.jc))+`<p>이 경우는 <b>${j.kind}</b>예요. ${j.act}</p>`; },
       r:`기준이 투명하고 공정해야 팀원들이 안심하고 실수를 보고할 수 있어요.`,
       scene:S=>{
         const j=JUST[S.jc];
         const per=part("person","u",-265,0,{m:j.m,h:60});
         const hub=part("hub","jd",-35,0,{m:"acc",icon:"split"});
         const outs=JUST.map((x,i)=>part("safety4Badge","o"+i,210,(i-1)*150,{w:74,d:46,h:84,m:i===S.jc?x.m:"off",icon:x.ic,seal:i===S.jc?1:0}));
         return {B:[per,hub,...outs],W:[
           {...link(per,hub),flow:go2(1.4,"sun",2)},
           ...outs.map((o,i)=>({...link(hub,o,{at:95}),flow:i===S.jc?go2(1.2,j.m==="bad"?"bad":j.m==="sun"?"sun":"green",2):null}))
         ],L:[
           under(per,j.n),above(hub,"상황 구분"),
           ...outs.map((o,i)=>(i===2?under:above)(o,["시스템 개선","이유 파악","책임 묻기"][i],{tone:i===S.jc?(i===2?"bad":i===1?"sun":"ok"):"mute"}))
         ]};
       }},
      {n:"작은 신호",k:"개념",h:"늘 있던 이상함에 무뎌지면 위험해요",
       b:`<p>“저번에도 괜찮았으니까” 하고 작은 경고를 넘기다 보면, 위험한 상태가 어느새 보통 일이 돼요. 이걸 <b>일탈의 정상화</b>라고 해요.</p><p>챌린저호 공개 조사에서도, 이전 발사에서 고무 링 손상이 여러 번 보였지만 큰 사고가 없어 기준이 느슨해졌다는 점이 지적됐어요.</p>`,
       r:`문제가 안 터졌다고 안전한 게 아니에요. 운 좋게 넘어간 신호를 제때 잡아야 해요.`,
       scene:()=>{
         const hs=[135,108,82,56,30], labels=["원래 기준","1회 괜찮음","3회 괜찮음","기준 하락","사고 발생"];
         const B=hs.map((h,i)=>part("bar","nd"+i,-240+i*120,0,{w:72,d:58,h,m:i<2?"acc":i<4?"sun":"bad",grow:1,delay:i*60}));
         return {B,W:[{p:[[-260,0,136],[260,0,136]],tone:"acc",over:1}],L:[
           {id:"ol",x:-200,y:0,z:144,dy:-26,text:"원래 안전 기준",tone:"ok"},
           above(B[2],"점점 무뎌짐",{tone:"sun"}),
           above(B[4],"결국 사고",{tone:"bad"})
         ],V:[[0,0,165]]};
       }},
      {n:"문화 점검표",k:"직접 해보기",h:"우리 팀의 안전 문화를 점검해 봐요",
       b:`<p>안전한 조직이 갖추어야 할 다섯 가지를 하나씩 켜 보세요. 몇 개나 갖추고 있나요?</p>`,
       c:S=>{
         const c=popcnt(S.cmask);
         const btns=ITEMS.map((t,i)=>`<button type="button" data-act="t${i}" aria-pressed="${(S.cmask>>i)&1?true:false}">${(S.cmask>>i)&1?"✓ ":""}${t}</button>`).join("");
         return ctl(`<div class="lb">눌러서 켜고 꺼 보세요</div><div class="picks">${btns}</div>`)+`<p>다섯 중 <b>${c}개</b>를 갖췄어요. ${c===5?"위험이 드러나고 바로 고쳐지는 탄탄한 문화예요.":c>=3?"기본은 잡혔어요. 빠진 항목 하나가 빈틈이 될 수 있어요.":"보고와 소통 통로부터 먼저 열어 두어야 해요."}</p>`;
       },
       scene:S=>{
         const c=popcnt(S.cmask);
         const brd=part("safety4Board","cb",0,-135,{m:"acc",kind:"check",mask:S.cmask,st:c>=4?"ok":c<=1?"bad":"busy"});
         const B=seq(5,i=>{
           const on=(S.cmask>>i)&1;
           return part("safety4Badge","sp"+i,-240+i*120,75,{w:64,d:42,h:on?94:52,m:on?"green":"off",icon:on?"check":"shield",seal:on});
         });
         return {B:[brd,...B],L:[
           above(brd,`점검 ${c} / 5`,{tone:c>=4?"ok":c<=1?"bad":"sun"}),
           ...B.map((b,i)=>(i%2?under:above)(b,["중지권","무불이익","점검시간","기록공유","결과알림"][i],{tone:(S.cmask>>i)&1?"ok":"mute"}))
         ]};
       }}
    ]
  };
})();

/* ═════════ 3. 소프트웨어는 어떻게 믿나 (SWSAFE) ═════════ */
const SWSAFE=(()=>{
  const TRAPS=[
    {n:"단위 혼동",raw:"100 파운드힘을 뉴턴으로 착각 (4.45배 차이)",safe:"단위 이름표(N, lbf)를 검사해 변환 오류 차단",ex:"화성 기후 궤도선 공개 조사에서 단위 불일치가 원인으로 밝혀졌어요."},
    {n:"숫자 넘침",raw:"큰 소수(64비트)를 작은 칸(16비트)에 담아 넘침",safe:"변환 전 최대·최소 범위를 확인하고 안전한 값으로 제한",ex:"아리안 5 로켓 첫 비행 조사에서 64→16비트 변환 오류가 보고됐어요."},
    {n:"0으로 나누기",raw:"센서가 0을 보내자 계산이 멈춰 제어 종료",safe:"입력 범위를 먼저 검사해 0이면 이전 안전 값 사용",ex:"예상 못 한 센서 값이 들어와도 계산이 멈추지 않게 막아요."}
  ];
  const PAIRS=n=>n*(n-1)/2;
  const PHYS=[
    {n:"전자레인지 문",sw:"문 열림 감지 코드가 멈춰 가열 계속",hw:"문 걸쇠의 기계 스위치가 전원을 물리적으로 끊어요."},
    {n:"전기 보일러",sw:"온도 제어 프로그램이 멈춰 계속 가열",hw:"온도 퓨즈가 정해진 온도에서 스스로 녹아 전기를 끊어요."},
    {n:"엘리베이터 과속",sw:"속도 제어 컴퓨터 오류가 나도 멈추지 않음",hw:"원심 조속기와 비상 정지 장치가 레일을 기계로 잡아요."}
  ];
  const comb=(vars,vals)=>Math.pow(vals,vars);
  const durStr=n=>{ const sec=n/1000; if(sec<1) return `${Math.round(sec*1000)}ms`; if(sec<60) return `${sec.toFixed(1)}초`; if(sec<3600) return `${(sec/60).toFixed(1)}분`; if(sec<86400) return `${(sec/3600).toFixed(1)}시간`; if(sec<86400*365) return `${num(sec/86400)}일`; return `${big(sec/(86400*365))}년`; };
  return {
    id:"swsafe",title:"소프트웨어는 어떻게 믿나",sub:"코드는 닳지 않지만 숨은 버그가 있어요. 작고 단순하게, 물리적 방벽까지 둬요.",legend:EX,
    key:"소프트웨어 안전 버그 경계 검사 조합 폭발 안전 커널 워치독 타이머 물리적 방벽",
    init:()=>({step:0,tr:0,chk:0,nv:3,vv:5,iso:0,wdLim:3,wdLeft:3,hang:0,resets:0,mod:3,ph:0,phMode:2}),
    enter:S=>{ if(S.step===4){ S.wdLeft=S.wdLim; S.hang=0; S.resets=0; } },
    changed:(S,k)=>{ if(k==="wdLim"){ S.wdLeft=S.wdLim; } },
    acts:{
      wdTick:S=>{
        if(S.hang){
          S.wdLeft--;
          if(S.wdLeft<=0){ S.resets++; S.hang=0; S.wdLeft=S.wdLim; return false; }
        }else{
          S.wdLeft=S.wdLim;
        }
        return true;
      },
      wdHang:S=>{ S.hang=1; },
      wdPet:S=>{ S.hang=0; S.wdLeft=S.wdLim; }
    },
    goals:[["소프트웨어 고장이 다른 이유",0],["설계의 틈과 경계 검사",1],["시험으로 다 찾을 수 없는 이유",2],["안전 기능을 작게 분리하기",3],["감시 타이머로 멈춤 되살리기",4],["단순할수록 안전한 이유",5],["마지막 방벽은 물리적 장치",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["기계 부품","마모·피로",0],["소프트웨어","숨은 설계 결함",1]];
      if(s===1) return [["상황",TRAPS[S.tr].n,0],["결과",S.chk?"검사에서 차단":"오류 발생!",1]];
      if(s===2){ const n=comb(S.nv,S.vv); return [["전체 경우",big(n)+"가지",1],["초당 1,000회 시험",durStr(n),1]]; }
      if(s===3) return [["검증할 안전 코드",S.iso?"2,000줄 (분리)":"100만 줄 (전체)",1],["신뢰성",S.iso?"집중 검증 가능":"빈틈 찾기 어려움",1]];
      if(s===4) return [["남은 시간",S.wdLeft+"초",1],["CPU 상태",S.hang?"응답 멈춤!":"정상 박동",1],["자동 복구",S.resets+"회",0]];
      if(s===5) return [["기능 수",S.mod+"개",0],["얽히는 연결",PAIRS(S.mod)+"쌍",1]];
      const safe=S.phMode!==1; return [["소프트웨어",S.phMode===0?"정상":"오류 발생",0],["최종 상태",safe?"안전하게 차단":"위험!",1]];
    },
    steps:[
      {n:"닳지 않는 코드",k:"개념",h:"소프트웨어는 낡지 않고, 처음부터 틀려 있어요",
       b:`<p>기어와 베어링은 쓰다 보면 닳지만, 요리법(코드)은 백만 번 실행해도 글자가 닳지 않아요. 대신 처음부터 숨어 있던 <b>설계 결함(버그)</b>이 특정 조건에서 한꺼번에 드러나요.</p><p>그래서 같은 코드를 복사해 병렬로 두 대 놓아도 똑같은 입력에 둘 다 멈출 수 있어요.</p>`,
       r:`1장에서 배운 욕조 곡선의 ‘노후기 마모’는 소프트웨어에는 그대로 적용되지 않아요.`,
       scene:()=>{
         const hw=part("server","hw",-190,0,{m:"steel",st:"busy",icon:"gear"});
         const sw=part("chip","sw",160,0,{m:"acc",text:"CODE",fs:18});
         const bug=part("safety4Cone","bg",160,-135,{st:"bad",lamp:1,w:46,d:46,h:56});
         return {B:[hw,sw,bug],W:[{...link(bug,sw),flow:go2(1.6,"bad",1)}],L:[
           above(hw,"기계: 오래 쓰면 마모",{tone:"sun"}),under(hw,"부품 교체로 대비"),
           under(sw,"코드: 닳지 않지만 조건 때 발현",{tone:"bad"}),above(bug,"숨은 조건",{tone:"bad"})
         ]};
       }},
      {n:"설계의 틈",k:"직접 해보기",h:"단위, 범위, 경계에서 버그가 튀어나와요",
       b:`<p>큰 소프트웨어 사고는 <b>단위 혼동, 숫자 넘침, 0 나누기</b> 같은 작은 틈에서 시작돼요.</p>`,
       c:S=>{ const t=TRAPS[S.tr]; return ctl(picks("자주 나는 틈","tr",["단위 혼동","숫자 넘침","0 나누기"],S.tr)+picks("방어 코드","chk",["검사 없음","경계 검사"],S.chk))+`<p>${S.chk?t.safe:t.raw}.</p>`; },
       r:`정적 분석과 강한 타입 검사로 이런 틈을 미리 막아요.`,
       scene:S=>{
         const t=TRAPS[S.tr];
         const inp=part("pack","in",-235,0,{w:74,d:58,h:44,m:"sun",text:["lbf","64bit","0"][S.tr],fs:16});
         const chk=part("safety4Badge","ck",-20,0,{m:S.chk?"green":"off",icon:S.chk?"check":"x",seal:S.chk});
         const cpu=part("chip","cp",205,0,{m:S.chk?"green":"bad",text:S.chk?"SAFE":"ERR",fs:18});
         return {B:[inp,chk,cpu],W:[
           {...link(inp,chk),flow:go2(1.4,"sun",2)},
           S.chk?{...link(chk,cpu),flow:go2(1.5,"green",2)}:{...link(chk,cpu),flow:go2(1.1,"bad",3)}
         ],L:[
           under(inp,"들어온 값"),above(chk,S.chk?"검사 통과·보정":"검사 없음",{tone:S.chk?"ok":"bad"}),under(cpu,S.chk?"안전 동작":"계산 실패!",{tone:S.chk?"ok":"bad"})
         ]};
       }},
      {n:"시험의 한계",k:"직접 해보기",h:"모든 경우를 다 시험할 수는 없어요",legend:SIM,
       b:`<p>입력 조건이 늘면 <b>조합 수</b>가 급격히 커져요. 초당 1,000회 시험 시간을 계산해 봐요.</p>`,
       c:S=>{ const n=comb(S.nv,S.vv); return ctl(range("입력 변수","nv",S.nv,2,6,1,S.nv+"개","2개","6개")+range("변수당 값","vv",S.vv,2,10,1,S.vv+"가지","2가지","10가지"))+`<p>${S.vv}<sup>${S.nv}</sup> = <b>${big(n)}가지</b>, <b>${durStr(n)}</b> 걸려요. ${n>1e5?"시험만으로 무결점을 증명할 수 없어요.":"변수를 더 늘려 보세요."}</p>`; },
       r:`경계값 검사, 코드 검토, 수학적 검증을 함께 써요.`,
       scene:S=>{
         const vals=seq(5,i=>Math.log10(comb(i+2,S.vv)));
         const mx=Math.max(1,...vals), cur=S.nv-2;
         const B=chart(vals,{sp:110,w:66,d:62,unit:165/mx,id:"cb",tone:i=>i===cur?(comb(S.nv,S.vv)>1e5?"bad":"sun"):"acc"});
         return {B,L:[
           above(B[cur],`${S.nv}개 → ${big(comb(S.nv,S.vv))}가지`,{tone:comb(S.nv,S.vv)>1e5?"bad":"sun"}),
           under(B[0],"2개"),under(B[4],"6개")
         ],V:[[0,0,185]]};
       }},
      {n:"작은 안전핵",k:"직접 해보기",h:"안전 기능은 따로 작게 떼어 내요",
       b:`<p>편의 기능까지 한 덩어리로 묶으면 <b>100만 줄</b>을 다 검증해야 해요. 꼭 필요한 안전 기능만 <b>작게 분리</b>해요.</p>`,
       c:S=>ctl(picks("구조 고르기","iso",["한 덩어리 (100만 줄)","안전핵 분리 (2,000줄)"],S.iso))+`<p>${S.iso?"화면이 멈춰도 <b>독립된 작은 안전 모듈</b>은 그대로 작동해 끝까지 검증할 수 있어요.":"편의 기능의 작은 오류가 제어 코드까지 멈추게 할 수 있어요."}</p>`,
       r:`자동차·비행기는 화면 컴퓨터와 제어 컴퓨터를 따로 둬요.`,
       scene:S=>{
         if(!S.iso){
           const bigS=part("server","all",0,0,{w:160,d:120,h:145,m:"bad",st:"busy",n:5});
           return {B:[bigS],L:[above(bigS,"화면 + 통신 + 안전 제어 (100만 줄)",{tone:"bad"}),under(bigS,"하나가 멈추면 함께 위험")]};
         }
         const app=part("server","app",-170,0,{w:110,d:90,h:120,m:"steel",st:"busy",n:4});
         const wall=part("safety4Badge","wl",0,0,{m:"sun",icon:"lock",w:66,d:44,h:84});
         const core=part("chip","cor",175,0,{w:92,d:92,h:36,m:"green",text:"SAFE",fs:18});
         return {B:[app,wall,core],W:[{...link(app,wall),tone:"cut"},link(wall,core)],L:[
           under(app,"편의 기능 (크고 복잡)"),above(wall,"격리 벽",{tone:"sun"}),above(core,"작은 안전핵 (2,000줄)",{tone:"ok"})
         ]};
       }},
      {n:"감시 타이머",k:"직접 해보기",h:"응답이 끊기면 타이머가 다시 살려요",
       b:`<p>별도 회로의 <b>감시 타이머(워치독)</b>는 주기적 신호가 끊기면 시스템을 안전하게 다시 켜요.</p>`,
       c:S=>ctl(range("기다리는 시간","wdLim",S.wdLim,2,5,1,S.wdLim+"초","2초","5초")
         +`<div class="picks" style="margin-top:6px">${S.hang?`<button type="button" data-play="wdTick" data-ms="650">${playing?.name==="wdTick"?"❚❚ 멈추기":"▶ 1초씩 흐르기"}</button><button type="button" data-act="wdPet">박동 보내기</button>`:`<button type="button" data-act="wdHang">멈춤 일으키기</button><button type="button" data-play="wdTick" data-ms="650">${playing?.name==="wdTick"?"❚❚ 멈추기":"▶ 정상 박동"}</button>`}</div>`)
         +`<p>${S.hang?`응답 끊김! <b>${S.wdLeft}초</b> 뒤 타이머가 강제로 재시작해요.`:S.resets?`멈춤을 알아채고 <b>안전 복구(${S.resets}회)</b>했어요.`:"CPU가 제때 신호를 보내 타이머가 유지돼요."}</p>`,
       r:`인공위성, 공유기, 자동차 제어기에 꼭 들어가요.`,
       scene:S=>{
         const cpu=part("chip","cpu",-195,0,{m:S.hang?"bad":"acc",text:S.hang?"HANG":"CPU",fs:18});
         const clk=part("clock","wd",20,0,{t:1-S.wdLeft/S.wdLim,st:S.hang?"bad":"ok",w:88,d:88,h:100});
         const rst=part("breaker","rs",225,0,{open:S.hang?2:0});
         return {B:[cpu,clk,rst],W:[
           S.hang?{...link(cpu,clk),tone:"cut"}:{...link(cpu,clk),flow:go2(1.1,"green",2)},
           {...link(clk,rst),flow:S.hang?go2(1.2,"bad",2):null}
         ],L:[
           under(cpu,S.hang?"무한 루프 멈춤":"정상 박동",{tone:S.hang?"bad":"ok"}),
           above(clk,`남은 시간 ${S.wdLeft}초`,{tone:S.hang?"bad":"sun"}),
           under(rst,S.resets?`복구 ${S.resets}회 완료`:"안전 재시작 장치")
         ]};
       }},
      {n:"단순하게",k:"직접 해보기",h:"기능이 늘면 얽히는 길도 급격히 늘어요",legend:SIM,
       b:`<p>기능이 하나 늘 때마다 기존 기능 모두와 부딪힐 틈이 생겨요. 안전 소프트웨어는 <b>안 써도 되는 기능을 덜어 내어</b> 단순하게 만들어요.</p>`,
       c:S=>ctl(range("기능(모듈) 개수","mod",S.mod,2,8,1,S.mod+"개","단순","복잡"))+`<p>서로 얽힐 수 있는 쌍은 <b>${PAIRS(S.mod)}개</b>예요. ${S.mod<=3?"눈으로 모든 길을 따라갈 수 있어요.":S.mod<=5?"점점 얽혀서 한 곳을 고치면 엉뚱한 곳이 흔들려요.":"연결이 거미줄처럼 얽혀 숨은 충돌을 찾기 아주 어려워요."}</p>`,
       r:`우주 탐사선 안전 코딩 규칙에는 복잡한 재귀 호출이나 실행 중 메모리 할당을 금지하는 항목이 있어요.`,
       scene:S=>{
         const n=S.mod, R=135;
         const B=seq(n,i=>{
           const a=i/n*Math.PI*2-Math.PI/2;
           return part("chip","m"+i,Math.cos(a)*R,Math.sin(a)*R*.85,{w:54,d:54,h:24,m:n>5?"bad":n>3?"sun":"green",text:String(i+1),fs:16});
         });
         const W=[];
         for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) W.push({from:"m"+i,to:"m"+j,tone:n>5?"bad":n>3?"sun":"acc"});
         return {B,W,L:[{id:"pl",x:0,y:-165,z:30,dy:-20,text:`기능 ${n}개 → 얽히는 길 ${PAIRS(n)}쌍`,tone:n>5?"bad":n>3?"sun":"ok"}],V:[[-180,-160,0],[180,160,0]]};
       }},
      {n:"물리적 방벽",k:"직접 해보기",h:"마지막 방벽은 물리적 장치로 둬요",
       b:`<p>코드의 완벽함을 장담하기 어렵기에, 마지막 선에는 <b>물리적 차단 장치</b>를 함께 둬요.</p>`,
       c:S=>{ const p=PHYS[S.ph], swErr=S.phMode>0, hasHw=S.phMode!==1; return ctl(picks("장치","ph",["전자레인지","보일러","엘리베이터"],S.ph)+picks("상황","phMode",["정상","오류(코드만)","오류+물리 방벽"],S.phMode))+`<p>${!swErr?"평소에는 소프트웨어가 매끄럽게 제어해요.":hasHw?`코드가 멈춰도 <b>${p.hw}</b>`:`<b>위험!</b> ${p.sw}.`}</p>`; },
       r:`기계 스위치와 온도 퓨즈는 코드가 멈춰도 작동해요.`,
       scene:S=>{
         const swErr=S.phMode>0, hasHw=S.phMode!==1, safe=!swErr||hasHw;
         const sw=part("chip","sw",-220,0,{m:swErr?"bad":"acc",text:swErr?"ERR":"SW",fs:18});
         const hw=part("breaker","hw",-10,0,{open:hasHw?(swErr?1:0):2});
         const dev=part("safety4Cone","dv",215,0,{st:safe?"ok":"bad",lamp:1});
         return {B:[sw,...(hasHw?[hw]:[]),dev],W:[
           ...(hasHw?[link(sw,hw),swErr?{...link(hw,dev),tone:"cut"}:{...link(hw,dev),flow:go2(1.5,"green",2)}]:[{...link(sw,dev),flow:go2(1.1,swErr?"bad":"green",2)}])
         ],L:[
           under(sw,swErr?"소프트웨어 오류":"소프트웨어 정상",{tone:swErr?"bad":"ok"}),
           ...(hasHw?[above(hw,swErr?"물리적 차단 작동!":"물리적 방벽 대기",{tone:swErr?"ok":"sun"})]:[]),
           above(dev,safe?"안전 유지":"사고 위험!",{tone:safe?"ok":"bad"})
         ]};
       }}
    ]
  };
})();

/* ═════════ 4. 표준과 규칙 (STANDARDS) ═════════ */
const STANDARDS=(()=>{
  const DOM=[
    {n:"전기·전자 일반",code:"IEC 61508",desc:"공장·설비의 전자 안전 시스템이 갖추어야 할 기본 안전 등급(SIL) 기준이에요."},
    {n:"자동차",code:"ISO 26262",desc:"자동차 전자 제어 장치의 기능 안전을 다루는 국제 표준이에요."},
    {n:"항공 소프트웨어",code:"DO-178C",desc:"비행기에 들어가는 소프트웨어의 개발·검증 절차를 정리한 지침이에요."},
    {n:"의료기기",code:"IEC 60601",desc:"병원용 전기 의료기기의 감전·오작동 방지와 기본 성능을 정해요."}
  ];
  const AUD=[
    {n:"자체 확인만",lv:1,txt:"만든 사람이 직접 검사하면 익숙한 가정을 놓치기 쉬워요."},
    {n:"제3자 시험",lv:2,txt:"독립 시험소가 표준 조건대로 제품 샘플을 직접 시험해요."},
    {n:"공장·사후 심사",lv:3,txt:"시험용 샘플뿐 아니라 실제로 파는 제품도 똑같이 만드는지 정기 점검해요."}
  ];
  const GAPS=[
    {n:"샘플만 좋게 제작",bad:"시험소에 낸 1대만 튼튼하고, 실제 판매품은 싼 부품을 써요.",fix:"시중 제품을 무작위로 사서 다시 시험하는 사후 관리가 필요해요."},
    {n:"점검표 미리 체크",bad:"실제로 보지 않고 서류 칸에 동그라미만 미리 채워 둬요.",fix:"측정값 사진과 불시 현장 확인으로 실제 상태를 살펴요."},
    {n:"변경 후 재시험 생략",bad:"인증 뒤 부품을 바꾸고도 다시 시험하지 않아요.",fix:"부품이나 코드를 바꿀 때마다 영향 평가와 재시험을 거쳐요."}
  ];
  const CHECKS=[
    {n:"KC 인증 표시",where:"충전기·가전 뒷면",tip:"국가 통합 인증 마크와 번호가 있는지 보고, 조회 사이트에서 정품인지 확인해요."},
    {n:"정격 용량",where:"멀티탭·어댑터 옆면",tip:"최대 허용 전력(W)과 전압(V)을 확인해 그보다 큰 전열기를 겹쳐 꽂지 않아요."},
    {n:"압력·유효기간",where:"소화기·감지기 앞면",tip:"소화기 압력 바늘이 초록 구간에 있는지, 제조 연도와 점검 날짜를 확인해요."},
    {n:"리콜 정보",where:"소비자24·제품안전정보",tip:"결함이 밝혀져 수거·수리 대상인 제품인지 모델명으로 찾아볼 수 있어요."}
  ];
  const READ=[
    {n:"멀티탭 2,800W",load:3500,cap:2800,ok:0,why:"에어프라이어(1,500W) + 전기히터(2,000W) = 3,500W로 정격(2,800W)을 넘어요. 과열 위험!"},
    {n:"멀티탭 2,800W",load:1400,cap:2800,ok:1,why:"컴퓨터(400W) + 선풍기(100W) + 모니터 등 합계 1,400W라 정격의 절반으로 여유 있어요."},
    {n:"소화기 압력계",load:0,cap:100,ok:0,why:"바늘이 초록 구역을 벗어나 빨간 쪽(압력 부족)에 있어요. 바로 교체하거나 정비해야 해요."}
  ];
  return {
    id:"standards",title:"표준과 규칙",sub:"모두가 믿고 쓸 수 있게 안전 약속을 정하고, 서류 너머 실제까지 확인해요.",legend:EX,
    key:"표준 IEC 61508 ISO 26262 DO-178C IEC 60601 제3자 인증 법규 KC 정격 용량",
    init:()=>({step:0,dm:0,au:0,gp:0,gpFix:0,ck:0,rd:0,rdAct:0}),
    goals:[["표준이 필요한 까닭",0],["분야별 대표 안전 기준 이름",1],["제3자 인증이 하는 일",2],["서류 통과와 실제 안전의 차이",3],["법과 표준의 관계",4],["일상에서 확인하는 안전 표시",5],["안전 표시 직접 읽어 보기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["표준의 뜻","공통 안전 약속",1],["효과","호환과 최소 안전",0]];
      if(s===1) return [["분야",DOM[S.dm].n,0],["대표 기준",DOM[S.dm].code,1]];
      if(s===2) return [["확인 수준",AUD[S.au].n,1],["사각지대",["큼","줄어듦","아주 작음"][S.au],1]];
      if(s===3) return [["빈틈",GAPS[S.gp].n,0],["상태",S.gpFix?"현장 검증 보강":"서류만 통과",1]];
      if(s===4) return [["법규","반드시 지킬 선",1],["표준","모범 기술 기준",0]];
      if(s===5) return [["확인 항목",CHECKS[S.ck].n,1],["보는 곳",CHECKS[S.ck].where,0]];
      const r=READ[S.rd]; return [["상황",r.n,0],["판정",r.ok?"안전 범위":"위험! 조치 필요",1]];
    },
    steps:[
      {n:"공통 약속",k:"개념",h:"표준은 모두가 함께 쓰는 안전 약속이에요",
       b:`<p>도시마다 신호등 색깔이나 플러그 모양이 다르면 위험하고 불편해요. 설계·시험·표시의 최소 기준을 함께 맞춘 약속을 <b>표준</b>이라고 해요.</p><p>표준 덕분에 여러 회사가 만든 부품도 서로 안전하게 이어져요.</p>`,
       r:`국제 표준은 여러 나라 전문가들이 사고 교훈과 시험 결과를 모아 주기적으로 고쳐 써요.`,
       scene:()=>{
         const c=part("safety4Badge","std",0,0,{m:"sun",icon:"star",seal:1});
         const a=part("tower","f0",-225,-95,{w:76,d:68,h:96,m:"acc"});
         const b=part("tower","f1",-225,100,{w:76,d:68,h:96,m:"teal"});
         const u=part("crowd","us",225,0,{w:130,d:110,n:8});
         return {B:[a,b,c,u],W:[
           {...link(a,c,{at:-110}),flow:go2(1.6,"sun",2)},
           {...link(b,c,{at:-110}),flow:go2(1.6,"sun",2)},
           {...link(c,u),flow:go2(1.4,"green",2)}
         ],L:[
           above(a,"제조사 A"),under(b,"제조사 B"),above(c,"공통 안전 표준",{tone:"sun"}),under(u,"안심하고 쓰는 사용자")
         ]};
       }},
      {n:"분야별 이름",k:"직접 해보기",h:"분야마다 지키는 안전 기준이 달라요",
       b:`<p>분야마다 위험이 달라 널리 쓰이는 <b>대표 표준 이름</b>을 가볍게 살펴봐요.</p>`,
       c:S=>{ const d=DOM[S.dm]; return ctl(picks("분야","dm",["전기·전자","자동차","항공 SW","의료기기"],S.dm))+`<p><b>${d.code}</b>: ${d.desc}</p>`; },
       r:`철도·자동차의 세부 기준은 해당 앱에서도 이어져요.`,
       scene:S=>{
         const B=DOM.map((d,i)=>part("safety4Badge","dm"+i,-235+i*156,0,{w:84,d:50,h:i===S.dm?112:80,m:i===S.dm?"acc":"steel",text:d.code.split(" ")[0],fs:16,seal:i===S.dm?1:0}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,DOM[i].n,{tone:i===S.dm?"sun":"mute"}))};
       }},
      {n:"인증의 역할",k:"직접 해보기",h:"만든 사람 말고 제3자가 확인해요",
       b:`<p>내 글의 오타를 내가 잘 못 찾듯, 만든 팀만 검사하면 빈틈을 놓쳐요. 독립된 기관이 시험하고 증명하는 절차가 <b>제3자 인증</b>이에요.</p>`,
       c:S=>{ const a=AUD[S.au]; return ctl(picks("확인 범위","au",AUD.map(x=>x.n),S.au))+`<p>${a.txt}</p>`; },
       r:`인증 마크는 “정해진 시험을 통과했다”는 뜻이지, 아무렇게나 써도 안전하다는 뜻은 아니에요.`,
       scene:S=>{
         const mk=part("tower","mk",-240,0,{w:82,d:74,h:104,m:"navy"});
         const lb=part("monitor","lb",-20,0,{m:"acc",icon:S.au>=1?"search":"eye",st:S.au>=1?"ok":"off"});
         const sg=part("safety4Badge","sg",215,0,{m:S.au===2?"green":S.au===1?"sun":"off",icon:S.au>=1?"check":"shield",seal:S.au===2?1:0});
         return {B:[mk,lb,sg],W:[
           {...link(mk,lb),flow:S.au>=1?go2(1.4,"sun",2):null},
           {...link(lb,sg),flow:S.au>=1?go2(1.4,"green",2):null}
         ],L:[
           under(mk,"제조사"),above(lb,S.au>=1?"독립 시험소 검증":"제3자 시험 없음",{tone:S.au>=1?"ok":"mute"}),above(sg,S.au===2?"인증 + 사후 심사":S.au===1?"샘플 인증 완료":"자체 선언만",{tone:S.au===2?"ok":S.au===1?"sun":"bad"})
         ]};
       }},
      {n:"서류와 실제",k:"직접 해보기",h:"서류만 통과하면 현장에 빈틈이 생겨요",
       b:`<p>문서를 채워도 현장이 다르면 소용없어요. <b>흔한 빈틈</b>과 보완을 비교해 봐요.</p>`,
       c:S=>{ const g=GAPS[S.gp]; return ctl(picks("사례","gp",["샘플 제작","미리 체크","재시험 생략"],S.gp)+picks("관리","gpFix",["서류만","현장 검증"],S.gpFix))+`<p>${S.gpFix?`<b>보완:</b> ${g.fix}`:`<b>빈틈:</b> ${g.bad}`}</p>`; },
       r:`진짜 안전은 서류가 아니라 실제 현장에 있어요.`,
       scene:S=>{
         const dc=part("doc","dc",-200,0,{w:58,d:24,h:76,m:"white"});
         const fc=part("server","fc",20,0,{m:S.gpFix?"green":"bad",st:S.gpFix?"ok":"bad",icon:S.gpFix?"check":"x"});
         const bd=part("safety4Board","bd",220,0,{m:S.gpFix?"green":"sun",kind:"check",mask:S.gpFix?31:3,st:S.gpFix?"ok":"bad"});
         return {B:[dc,fc,bd],W:[
           {...link(dc,fc),flow:go2(1.5,S.gpFix?"green":"bad",2)},
           {...link(fc,bd),flow:go2(1.5,S.gpFix?"green":"sun",2)}
         ],L:[
           under(dc,"완벽한 서류"),above(fc,S.gpFix?"현장도 일치":"현장은 다름!",{tone:S.gpFix?"ok":"bad"}),under(bd,S.gpFix?"불시 점검 통과":"서류만 통과")
         ]};
       }},
      {n:"법과 표준",k:"개념",h:"법은 꼭 지켜야 하고, 표준은 길을 알려 줘요",
       b:`<p><b>법규</b>는 나라가 정해 반드시 지켜야 하는 최소 기준이에요. <b>표준</b>은 전문가들이 모은 기술 약속으로, 원래는 자발적으로 따르지만 법이 인용하면 의무가 되기도 해요.</p><p>기술은 빨리 바뀌므로, 법은 큰 원칙을 정하고 자세한 수치는 표준에 맡기는 경우가 많아요.</p>`,
       r:`한국에서는 전기용품·생활용품 안전관리법 등이 필수 안전 인증(KC) 대상을 정해요.`,
       scene:()=>{
         const law=part("safe","lw",-180,0,{w:92,d:76,h:96,m:"navy",icon:"lock"});
         const std=part("safety4Badge","st",180,0,{w:92,d:58,h:106,m:"acc",icon:"doc",seal:1});
         const brd=part("safety4Board","ln",0,0,{w:96,d:30,h:96,m:"sun",kind:"doc"});
         return {B:[law,brd,std],W:[link(law,brd),link(brd,std)],L:[
           above(law,"법규: 필수 최소선"),under(law,"어기면 제재"),above(brd,"법이 표준을 인용",{tone:"sun"}),above(std,"표준: 기술 기준",{tone:"ok"}),under(std,"주기적 갱신")
         ]};
       }},
      {n:"우리가 볼 것",k:"직접 해보기",h:"일상 제품에서도 안전 표시를 찾을 수 있어요",
       b:`<p>집의 충전기, 멀티탭, 소화기에도 <b>바로 확인할 안전 정보</b>가 적혀 있어요.</p>`,
       c:S=>{ const c=CHECKS[S.ck]; return ctl(picks("확인 항목","ck",["KC 표시","정격 용량","압력·기한","리콜 정보"],S.ck))+`<p><b>${c.where}:</b> ${c.tip}</p>`; },
       r:`KC 번호와 정격 용량만 봐도 불량 위험을 크게 줄여요.`,
       scene:S=>{
         const it=[
           part("phone","p0",-150,0,{icon:"bolt",c:"var(--sun)"}),
           part("breaker","p1",-150,0,{open:0}),
           part("safety4Cone","p2",-150,0,{m:"bad",st:"ok"}),
           part("laptop","p3",-150,0,{ui:"web"})
         ][S.ck];
         const bd=part("safety4Badge","mk",145,0,{m:"green",text:["KC","2800W","OK","조회"][S.ck],fs:17,seal:1});
         return {B:[it,bd],W:[{...link(it,bd),flow:go2(1.4,"sun",2)}],L:[
           under(it,CHECKS[S.ck].where),above(bd,CHECKS[S.ck].n,{tone:"ok"})
         ]};
       }},
      {n:"표시 읽기",k:"직접 해보기",h:"안전 표시를 직접 보고 골라 봐요",
       b:`<p>숫자와 눈금을 읽고 <b>계속 써도 되는지</b> 직접 판단해 봐요.</p>`,
       c:S=>{
         const r=READ[S.rd], ratio=r.cap?Math.round(r.load/r.cap*100):0;
         return ctl(picks("상황","rd",["전열기 2개","컴퓨터·선풍기","압력 부족 소화기"],S.rd)+picks("판단","rdAct",["그냥 사용","중단·조치"],S.rdAct))
           +`<p>${(S.rdAct===0)===Boolean(r.ok)?"<b>맞아요!</b> ":"<b>다시 봐요!</b> "}${r.why}${S.rd<2?` (${ratio}%)`:""}</p>`;
       },
       scene:S=>{
         const r=READ[S.rd], right=(S.rdAct===0)===Boolean(r.ok);
         const capB=part("bar","cp",-155,0,{h:112,m:"acc",grow:1});
         const ldB=part("bar","ld",15,0,{h:S.rd===2?16:Math.min(175,Math.max(10,r.load/r.cap*112)),m:r.ok?"green":"bad",grow:1});
         const res=part("safety4Badge","rs",205,0,{m:right?"green":"bad",icon:right?"check":"x",seal:right?1:0});
         return {B:[capB,ldB,res],L:[
           above(capB,S.rd===2?"정상 압력선":"정격 2,800W"),
           under(ldB,S.rd===2?"압력 부족!":`사용 ${num(r.load)}W`,{tone:r.ok?"ok":"bad"}),
           above(res,right?"바른 판단":"판단 다시 확인",{tone:right?"ok":"bad"})
         ],V:[[15,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 5. 아슬아슬했던 일 (NEARMISS) ═════════ */
const NEARMISS=(()=>{
  const ZONES=["계단","창고","실험실","복도"];
  // 월별 아차사고 평균 발생률(창고·계단이 높음), 시드 고정으로 1~12개월 누적 계산
  const RATES=[2.4,3.1,.7,.9];
  const simMonths=memo(mo=>{
    const r=rng(77), cnt=[0,0,0,0];
    for(let m=0;m<mo;m++) for(let z=0;z<4;z++) cnt[z]+=poisson(r,RATES[z]);
    return cnt;
  });
  // 보고 소요 시간(분)에 따른 참여율 예시 모형
  const partRate=min=>Math.round(92*Math.exp(-(min-1)/7));
  const GROUPS=[
    {n:"시간대별",lbl:["오전","점심","교대 직후","야간"],vals:[2,1,7,2],clue:"교대 직후 1시간에 7건이 몰려요. 인수인계 절차를 점검해요."},
    {n:"장소별",lbl:["복도","계단","어두운 코너","창고"],vals:[1,2,6,3],clue:"어두운 코너에 6건이 몰려요. 조명과 반사경이 필요해요."},
    {n:"원인별",lbl:["바닥 물기","선 걸림","적재 불량","기타"],vals:[6,3,2,1],clue:"바닥 물기가 절반(6건)이에요. 배수와 미끄럼 방지 패드를 넣어요."}
  ];
  // 대책 적용 뒤 6개월 추적 모의실험(기존 월 평균 4건)
  const FIX_AFTER=[
    {n:"주의 표지만 붙임",rate:3.4,desc:"처음 한 달만 조금 줄고 다시 예전 수준으로 돌아왔어요."},
    {n:"조명·반사경 추가",rate:1.5,desc:"시야가 트여 절반 이상 줄었지만 물기 미끄럼은 조금 남았어요."},
    {n:"미끄럼 방지+배수",rate:.4,desc:"원인을 구조로 없애자 6개월 내내 거의 사라졌어요."}
  ];
  const simAfter=memo(idx=>{
    const r=rng(108+idx*13);
    const bef=seq(6,()=>poisson(r,4)), aft=seq(6,()=>poisson(r,FIX_AFTER[idx].rate));
    return {bef,aft,sb:bef.reduce((a,b)=>a+b,0),sa:aft.reduce((a,b)=>a+b,0)};
  });
  const HOME=["멀티탭 정리","욕실 미끄럼","가스·감지기","현관 짐 정리","소화기·비상구"];
  const hcnt=m=>seq(5,i=>(m>>i)&1).reduce((a,b)=>a+b,0);
  return {
    id:"nearmiss",title:"아슬아슬했던 일",sub:"다치지 않고 지나간 아차사고를 모아 고치면 큰 사고를 미리 막아요.",legend:EX,
    key:"아차사고 니어미스 안전 피라미드 보고 분석 효과 확인 숨김 안전 점검",
    init:()=>({step:0,mo:2,bmin:10,grp:0,af:0,hid:0,hmask:2}),
    acts:{
      h0:S=>{ S.hmask^=1; }, h1:S=>{ S.hmask^=2; }, h2:S=>{ S.hmask^=4; }, h3:S=>{ S.hmask^=8; }, h4:S=>{ S.hmask^=16; }
    },
    goals:[["큰 사고 뒤의 아차사고 피라미드",0],["모아서 세면 위험한 곳이 보여요",1],["보고하기 쉽게 만드는 효과",2],["비슷한 보고를 묶어 분석하기",3],["고친 뒤 실제로 줄었는지 확인",4],["보고 0건의 함정 알기",5],["우리 집 아차사고 점검하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["뜻","다치기 직전 일",1],["주의","비율은 현장마다 다름",0]];
      if(s===1){ const c=simMonths(S.mo), tot=c.reduce((a,b)=>a+b,0), top=argmax(c); return [["모은 기간",S.mo+"달",0],["총 보고",tot+"건",0],["가장 많은 곳",`${ZONES[top]} (${c[top]}건)`,1]]; }
      if(s===2){ const p=partRate(S.bmin); return [["보고 시간",S.bmin+"분",0],["참여율(예시)",p+"%",1]]; }
      if(s===3){ const g=GROUPS[S.grp], k=argmax(g.vals); return [["묶은 기준",g.n,0],["가장 몰린 곳",`${g.lbl[k]} (${g.vals[k]}건)`,1]]; }
      if(s===4){ const a=simAfter(S.af); return [["고치기 전 6달",a.sb+"건",0],["고친 뒤 6달",a.sa+"건",1]]; }
      if(s===5) return [["겉으로 본 보고",S.hid?"30건":"0건",0],["숨은 위험",S.hid?"미리 고침":"쌓이는 중!",1]];
      const c=hcnt(S.hmask); return [["점검 완료",`${c} / 5곳`,1],["우리 집 안전",c===5?"아주 좋아요":c>=3?"좋아지는 중":"점검 필요",1]];
    },
    steps:[
      {n:"아차사고",k:"개념",h:"큰 사고 하나 뒤에는 아슬아슬한 일이 많아요",
       b:`<p>발이 살짝 걸려 넘어질 뻔했거나, 물건이 발 옆에 떨어진 일을 <b>아차사고(니어미스)</b>라고 해요. 다치지 않았을 뿐, 큰 사고와 뿌리가 같아요.</p><p>아래층의 작은 신호를 먼저 줄이면 꼭대기의 큰 사고도 줄어든다는 것이 <b>안전 피라미드</b> 생각이에요.</p>`,
       r:`옛 연구에서 1:29:300 같은 비율이 널리 알려졌지만, 실제 비율은 업종과 현장마다 달라서 경향으로 이해해요.`,
       scene:()=>{
         const tiers=[["위험 행동·상태",340,34,"acc"],["아차사고 (많음)",250,36,"sun"],["가벼운 부상",160,38,"sun"],["큰 사고 (1)",84,42,"bad"]];
         let z=0;
         const B=tiers.map(([t,w,h,m],i)=>{ const b={id:"py"+i,x:-w/2,y:-w/4,z,w,d:w/2,h,tone:m==="acc"?"acc":m==="sun"?"sun":"bad",delay:i*80}; z+=h; return b; });
         return {B,L:[
           {id:"pl0",x:205,y:20,z:18,dy:0,text:"수많은 작은 위험",tone:"mute"},
           {id:"pl1",x:165,y:0,z:54,dy:0,text:"아차사고 (여기서 막기!)",tone:"sun"},
           {id:"pl3",x:0,y:0,z:158,dy:-24,text:"큰 사고",tone:"bad"}
         ]};
       }},
      {n:"모아서 세기",k:"직접 해보기",h:"아차사고가 몰리는 곳이 다음 사고 자리예요",legend:SIM,
       b:`<p>한 달만 보면 우연처럼 보이지만, 몇 달치 아차사고를 <b>모아서 세어 보면</b> 위험이 몰린 구역이 뚜렷하게 드러나요.</p>`,
       c:S=>{ const c=simMonths(S.mo), top=argmax(c); return ctl(range("보고를 모은 기간","mo",S.mo,1,12,1,S.mo+"달","1달","12달"))+`<p>${S.mo}달 동안 모두 <b>${c.reduce((a,b)=>a+b,0)}건</b> 모였어요. ${S.mo<=2?"아직 수가 적어 우연과 구분하기 어려워요.":`<b>${ZONES[top]}</b>(${c[top]}건)에 가장 많이 몰려 우선 고칠 곳으로 보여요.`}</p>`; },
       r:`포아송 분포로 모의실험한 예시예요. 꾸준히 모아야 진짜 위험 지점이 보여요.`,
       scene:S=>{
         const c=simMonths(S.mo), mx=Math.max(4,...c), top=argmax(c);
         const B=chart(c,{sp:155,w:78,d:70,unit:165/mx,id:"zn",tone:i=>i===top?"bad":c[i]>mx*.6?"sun":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${ZONES[i]} ${c[i]}건`,{tone:i===top?"bad":"mute"})),V:[[0,0,185]]};
       }},
      {n:"쉽게 보고",k:"직접 해보기",h:"보고가 번거로우면 아무도 안 적어요",
       b:`<p>아차사고는 바쁜 중에 일어나요. 서류 5장을 써야 한다면 대부분 그냥 지나쳐요. <b>1분 안에 사진 한 장</b>으로 보낼 수 있어야 데이터가 모여요.</p>`,
       c:S=>{ const p=partRate(S.bmin); return ctl(range("보고 한 건에 걸리는 시간","bmin",S.bmin,1,15,1,S.bmin+"분","1분 (QR)","15분 (서류)"))+`<p>참여율이 약 <b>${p}%</b>예요. ${S.bmin<=3?"휴대폰으로 바로 찍어 보내니 작은 신호가 금방 모여요.":S.bmin<=8?"바쁜 날에는 귀찮아서 넘기는 사람이 늘어나요.":"너무 번거로워 대부분 보고하지 않고 지나가요."}</p>`; },
       r:`익명 보고를 허용하고 “누가 적었는지”보다 “어디를 고칠지”에 집중하면 더 잘 모여요.`,
       scene:S=>{
         const p=partRate(S.bmin), n=Math.max(1,Math.round(p/15));
         const dev=S.bmin<=4?part("phone","dv",-220,0,{icon:"photo",c:"var(--acc)"}):part("doc","dv",-220,0,{w:60,d:26,h:76,m:"white"});
         const brd=part("safety4Board","bd",210,0,{m:"acc",kind:"time",cnt:Math.min(4,Math.ceil(p/25)),st:p>=60?"ok":"bad"});
         const B=seq(n,i=>part("mail","m"+i,-65+(i%3)*52,-35+Math.floor(i/3)*56,{m:p>=60?"sun":"off",delay:i*30}));
         return {B:[dev,...B,brd],W:[{...link(dev,brd),flow:go2(0.8+S.bmin*0.2,p>=60?"green":"bad",Math.max(1,Math.round(p/30)))}],L:[
           under(dev,S.bmin<=4?"1분 QR·사진 보고":"긴 종이 서류"),above(brd,`참여 ${p}%`,{tone:p>=60?"ok":"bad"})
         ]};
       }},
      {n:"묶어 분석",k:"직접 해보기",h:"비슷한 보고를 묶으면 원인이 보여요",
       b:`<p>모은 아차사고 <b>12건</b>을 그냥 쌓아 두면 메모일 뿐이에요. 시간대·장소·원인별로 <b>묶어서 보면</b> 고칠 지점이 또렷해져요.</p>`,
       c:S=>{ const g=GROUPS[S.grp]; return ctl(picks("어떤 기준으로 묶을까요?","grp",GROUPS.map(x=>x.n),S.grp))+`<p>${g.clue}</p>`; },
       r:`보고서에 시간·장소·유형 선택 칸을 미리 넣어 두면 나중에 묶어 분석하기 쉬워요.`,
       scene:S=>{
         const g=GROUPS[S.grp], top=argmax(g.vals);
         const B=chart(g.vals,{sp:155,w:78,d:70,unit:22,id:"gr",tone:i=>i===top?"bad":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${g.lbl[i]} ${g.vals[i]}건`,{tone:i===top?"bad":"mute"})),V:[[0,0,175]]};
       }},
      {n:"고친 뒤 확인",k:"직접 해보기",h:"고쳤다고 끝이 아니라 줄었는지 확인해요",legend:SIM,
       b:`<p>대책을 세웠다면 <b>고치기 전과 뒤의 보고 수</b>를 비교해 실제로 효과가 있었는지 확인해야 해요.</p>`,
       c:S=>{ const a=simAfter(S.af), f=FIX_AFTER[S.af]; return ctl(picks("적용한 대책","af",FIX_AFTER.map(x=>x.n),S.af))+`<p>6달 합계가 <b>${a.sb}건 → ${a.sa}건</b>으로 바뀌었어요. ${f.desc}</p>`; },
       r:`효과가 작으면 다른 방법을 다시 찾고, 잘 고쳐졌으면 보고한 사람에게도 결과를 알려 줘요.`,
       scene:S=>{
         const a=simAfter(S.af);
         const B1=a.bef.map((v,i)=>part("bar","bf"+i,-265+i*42,0,{w:30,d:50,h:Math.max(6,v*24),m:"sun",grow:1}));
         const B2=a.aft.map((v,i)=>part("bar","af"+i,55+i*42,0,{w:30,d:50,h:Math.max(6,v*24),m:a.sa<=5?"green":a.sa<=12?"acc":"bad",grow:1}));
         return {B:[...B1,...B2],L:[
           {id:"lb1",x:-160,y:0,z:135,dy:-20,text:`고치기 전 ${a.sb}건`,tone:"sun"},
           {id:"lb2",x:160,y:0,z:135,dy:-20,text:`고친 뒤 ${a.sa}건`,tone:a.sa<=5?"ok":a.sa<=12?"":"bad"}
         ],V:[[0,0,170]]};
       }},
      {n:"숨길 때",k:"직접 해보기",h:"보고 수가 0건이면 안전할까요?",
       b:`<p>보고가 0건이라고 꼭 안전한 건 아니에요. <b>불이익이 두려워 숨기고</b> 있을 수도 있어요.</p>`,
       c:S=>ctl(picks("팀 고르기","hid",["보고 0건 팀","보고 30건 팀"],S.hid))+`<p>${S.hid?"작은 위험 30건을 미리 고쳐 <b>큰 사고 가능성을 크게 줄였어요.</b>":"겉은 조용하지만 숨은 위험이 쌓여 큰 사고로 터질 수 있어요."}</p>`,
       r:`목표를 “보고 0건”이 아니라 “빨리 찾아 고친 비율”로 잡아요.`,
       scene:S=>{
         const t=part("tower","tm",-220,0,{w:92,d:82,h:112,m:S.hid?"green":"navy"});
         const hidB=part("bar","hb",10,0,{h:S.hid?24:150,m:S.hid?"green":"bad",grow:1});
         const repB=part("bar","rb",225,0,{h:S.hid?145:10,m:S.hid?"acc":"off",grow:1});
         return {B:[t,hidB,repB],L:[
           above(t,S.hid?"공유하는 팀":"숨기는 팀"),
           under(hidB,S.hid?"남은 위험 적음":"숨은 위험 쌓임!",{tone:S.hid?"ok":"bad"}),
           above(repB,S.hid?"보고·개선 30건":"보고 0건",{tone:S.hid?"ok":"mute"})
         ],V:[[10,0,175]]};
       }},
      {n:"우리 집 점검",k:"직접 해보기",h:"주변의 아슬아슬한 곳을 점검해 봐요",
       b:`<p>집이나 학교에도 아차사고가 숨어 있어요. 아래 다섯 곳을 눌러 <b>지금 바로 고칠 수 있는 점</b>을 확인해 봐요.</p>`,
       c:S=>{
         const c=hcnt(S.hmask);
         const btns=HOME.map((t,i)=>`<button type="button" data-act="h${i}" aria-pressed="${(S.hmask>>i)&1?true:false}">${(S.hmask>>i)&1?"✓ ":""}${t}</button>`).join("");
         return ctl(`<div class="lb">고친 곳을 눌러 보세요</div><div class="picks">${btns}</div>`)+`<p>다섯 곳 중 <b>${c}곳</b>을 점검했어요. ${c===5?"일상의 작은 위험을 모두 줄였어요! 계절이 바뀔 때마다 한 번씩 다시 살펴요.":"아직 남은 곳은 작은 부주의가 큰 사고로 번지기 쉬운 자리예요."}</p>`;
       },
       scene:S=>{
         const c=hcnt(S.hmask);
         const pad=part("pad","hm",0,0,{w:460,d:220,h:10,m:"pad"});
         const spots=[
           ["breaker",-155,-45,"멀티탭"],
           ["safety4Cone",-155,55,"욕실 바닥"],
           ["monitor",0,-45,"가스·감지기"],
           ["pack",155,-45,"현관 짐"],
           ["safety4Badge",155,55,"소화기·비상구"]
         ];
         const B=spots.map(([a,x,y],i)=>{
           const on=(S.hmask>>i)&1;
           return part(a,"hs"+i,x,y,{z:10,...(a==="breaker"?{open:on?0:1}:a==="safety4Cone"?{st:on?"ok":"bad",lamp:on?0:1}:a==="monitor"?{w:94,d:46,h:82,icon:on?"check":"bell",st:on?"ok":"bad"}:a==="pack"?{w:56,d:48,h:40,m:on?"green":"bad"}:{w:70,d:44,h:82,m:on?"green":"off",icon:on?"check":"shield",seal:on})});
         });
         return {B:[pad,...B],L:B.map((b,i)=>(i%2?under:above)(b,spots[i][3]+((S.hmask>>i)&1?" ✓":""),{tone:(S.hmask>>i)&1?"ok":"bad"}))};
       }}
    ]
  };
})();
