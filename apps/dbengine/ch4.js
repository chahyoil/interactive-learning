"use strict";
/* ═════════ 4장 전용 부품 (dbengine4*) ═════════ */
{
  // 행(레코드) 카드: ktxt(키 글자), vtxt(값 글자), lk("S"|"X"|"W"|0), dim(0|1)
  ART.dbengine4Row=(w,d,h,o)=>{
    const m=o.dim?MAT.off:mat(o,"white"), kw=w*.34, lk=o.lk;
    let s=cube(0,0,0,w,d,h,m);
    s+=onT(2,2,kw-2,d-4,h,o.dim?"rgba(120,130,145,.35)":"rgba(53,68,95,.18)");
    s+=onF(2,2,kw-3,h-4,d,o.dim?"rgba(120,130,145,.4)":"var(--acc)");
    s+=onF(kw+2,3,w-kw-5,h-6,d,o.dim?"rgba(255,255,255,.35)":"rgba(255,255,255,.72)");
    if(o.dim) s+=onT(4,4,w-8,d-8,h,"none",'class="dash"');
    if(o.ktxt) s+=word(o.ktxt,"F",kw/2,d,h/2,o.kfs||12,"#fff",1);
    if(o.vtxt) s+=word(o.vtxt,"F",kw+(w-kw)/2,d,h/2,o.fs||14,"#1c2940");
    if(lk){
      const lm=lk==="S"?MAT.green:lk==="X"?MAT.bad:MAT.sun;
      s+=cube(w-24,4,h,20,16,16,lm)+word(lk,"F",w-14,20,h+8,11,lk==="W"?"#23211d":"#fff",1);
    }
    return s;
  };
  SIZE.dbengine4Row=[118,48,34];

  // 자물쇠: sym("S"|"X"|"G"|"NK"), open(0|1), m, st
  ART.dbengine4Lock=(w,d,h,o)=>{
    const m=mat(o,"sun"), bh=h*.56, lift=o.open?10:0, sw=w*.46, sx=(w-sw)/2, sy=d/2;
    let s="";
    // 위 고리(U자 쇠)
    s+=line([[sx,sy,bh-2],[sx,sy,bh+14+lift],[sx+sw*.25,sy,bh+22+lift],[sx+sw*.75,sy,bh+22+lift],[sx+sw,sy,bh+14+lift],[sx+sw,sy,bh+(o.open?10:-2)]],"#23211d",7);
    s+=line([[sx,sy,bh-2],[sx,sy,bh+14+lift],[sx+sw*.25,sy,bh+22+lift],[sx+sw*.75,sy,bh+22+lift],[sx+sw,sy,bh+14+lift],[sx+sw,sy,bh+(o.open?10:-2)]],"#cbd5e1",3.4);
    // 몸통
    s+=cube(0,0,0,w,d,bh,m)+onF(w*.12,bh*.14,w*.76,bh*.72,d,"rgba(255,255,255,.22)",'class="k"');
    if(o.sym) s+=word(o.sym,"F",w/2,d,bh*.5,o.fs||18,m===MAT.sun||m===MAT.white||m===MAT.off?"#1c2940":"#fff",1);
    else s+=ico("key","F",w/2,d,bh*.5,bh*.58,"#1c2940",2.2);
    return s;
  };
  SIZE.dbengine4Lock=[58,44,72];

  // 갭 잠금 차단봉: active(0|1), m, sym
  ART.dbengine4Fence=(w,d,h,o)=>{
    const on=o.active!==0, m=on?mat(o,"bad"):MAT.off, bh=on?h*.58:h*.24;
    let s=cube(4,d*.3,0,10,d*.4,h*.85,MAT.steel)+cube(w-14,d*.3,0,10,d*.4,h*.85,MAT.steel);
    s+=cube(0,d*.25,bh,w,d*.5,14,m);
    for(let i=0;i<4;i++) s+=onF(8+i*20,bh+2,9,10,d*.75,on?"rgba(255,255,255,.65)":"rgba(255,255,255,.25)");
    if(on) s+=ico("lock","F",w/2,d*.75,bh+7,13,"#fff",2.4);
    return s;
  };
  SIZE.dbengine4Fence=[90,34,48];
}

/* ═════════ 1. 동시에 하면 생기는 이상한 일 ═════════ */
const ANOMALY=(()=>{
  const QUIZ_SC=[
    ["T1이 잔액을 0원으로 고치고 아직 커밋 전인데, T2가 0원을 읽고 결제를 거절했어요.",0,"커밋 전(미확정) 값을 다른 트랜잭션이 읽었으니 더티 리드예요."],
    ["T1이 상품 가격을 읽었을 땐 5천 원이었는데, 잠깐 뒤 같은 줄을 다시 읽으니 8천 원이에요.",1,"같은 행을 두 번 읽었을 때 값이 달라졌으니 반복 불가 읽기예요."],
    ["T1이 ‘재고 5개 이하’ 목록을 두 번 뽑았더니 처음엔 2줄, 다음엔 새 줄이 늘어 3줄이에요.",2,"범위 조건으로 다시 조회할 때 없던 행이 새로 생겼으니 팬텀 리드예요."],
    ["민수와 지연 의사가 각자 ‘남은 당직 2명’을 보고 둘 다 휴가를 저장해 당직이 0명이 됐어요.",3,"각자 다른 행을 고쳤지만 합치면 전체 규칙이 깨졌으니 쓰기 치우침이에요."]
  ];
  const NAMES=["더티 리드","반복 불가","팬텀 리드","쓰기 치우침"];
  const DIRTY_STEP=["처음","1. 0원 수정","2. T2 읽음","3. T1 롤백"];
  const NREP_STEP=["1. 5천 읽음","2. 8천 커밋","3. 다시 읽음"];
  const PHAN_STEP=["1. 2줄 조회","2. 새 줄 추가","3. 3줄 조회"];
  const SKEW_STEP=["1. 2명 확인","2. 민수 휴가","3. 지연 휴가"];
  const LOST_STEP=["1. 둘 다 10","2. T1이 9","3. T2가 덮음"];
  return {
    id:"anomalies",title:"동시에 하면 생기는 이상한 일",sub:"여러 트랜잭션이 한 데이터를 건드리면 뜻밖의 일이 벌어져요.",legend:EX,
    key:"이상 현상 더티 리드 반복 불가 읽기 팬텀 리드 쓰기 치우침 잃어버린 갱신 트랜잭션",
    init:()=>({step:0,ds:0,nr:0,ph:0,sk:0,lu:0,lu2:2,sc:0,ans:-1}),
    enter:S=>{ S.ds=S.nr=S.ph=S.sk=S.lu=0; S.ans=-1; },
    changed:(S,k)=>{ if(k==="sc") S.ans=-1; },
    goals:[["트랜잭션이 겹칠 때의 문제",0],["더티 리드와 반복 불가 읽기",1],["팬텀 리드와 쓰기 치우침",3],["잃어버린 갱신과 구분하기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["동시 작업","2개 (T1, T2)",0],["공유 데이터","같은 테이블",0]];
      if(s===1) return [["실제 잔액",S.ds===1||S.ds===2?"0원 (미확정)":"10만 원",S.ds===3?1:0],["T2가 본 값",S.ds>=2?"0원":"아직 안 읽음",S.ds===3?1:0]];
      if(s===2) return [["1차 읽기","5,000원",0],["2차 읽기",S.nr===2?"8,000원 (달라짐!)":"–",S.nr===2?1:0]];
      if(s===3) return [["1차 조회","2줄",0],["2차 조회",S.ph===2?"3줄 (유령 등장!)":"–",S.ph===2?1:0]];
      if(s===4) return [["남은 당직 의사",S.sk===0?"2명":S.sk===1?"1명":"0명 (규칙 위반!)",S.sk===2?1:0]];
      if(s===5) return [["맞는 재고",(10-1-S.lu2)+"개",0],["남은 재고",S.lu===0?"10개":S.lu===1?"9개":(10-S.lu2)+"개",S.lu===2?1:0]];
      return [["상황",(S.sc+1)+" / 4",0],["판정",S.ans<0?"골라 보세요":S.ans===QUIZ_SC[S.sc][1]?"맞아요!":"다시 봐요",S.ans===QUIZ_SC[S.sc][1]?1:0]];
    },
    steps:[
      {n:"동시 실행",k:"개념",h:"공책 하나를 둘이 같이 고쳐요",
       b:`<p>출석부 공책 하나를 두 사람이 동시에 펼쳐 읽고 지우면 기록이 꼬여요. 데이터베이스에서 작업 하나를 묶은 단위가 <b>트랜잭션</b>이에요.</p><p>트랜잭션이 겹치면 다섯 가지 대표 이상 현상이 생겨요. 하나씩 직접 재현해 봐요.</p>`,
       r:`한 번에 한 명씩 줄 세우면 안전하지만 너무 느려져요. 그래서 엔진은 속도와 안전 사이를 조율해요.`,
       scene:()=>{
         const t1=part("laptop","t1",-250,-80,{w:96,d:72,h:74,text:"T1",fs:18}), t2=part("laptop","t2",-250,100,{w:96,d:72,h:74,text:"T2",fs:18});
         const d=part("db","db",40,10,{m:"violet"}), r1=part("dbengine4Row","r1",230,-60,{ktxt:"id=1",vtxt:"10만",m:"white"}), r2=part("dbengine4Row","r2",230,70,{ktxt:"id=2",vtxt:"5천",m:"white"});
         return {B:[t1,t2,d,r1,r2],L:[under(t1,"트랜잭션 1"),under(t2,"트랜잭션 2"),above(d,"데이터베이스"),above(r1,"행 1",{tone:"mute"}),under(r2,"행 2")],W:[{...link(t1,d,{at:-100}),flow:go2(1.6,"acc",2)},{...link(t2,d,{at:-100}),flow:go2(1.8,"sun",2)},link(d,r1,{at:135}),link(d,r2,{at:135})]};
       }},
      {n:"더티 리드",k:"직접 해보기",h:"아직 확정 안 한 값을 봤어요",
       b:`<p>T1이 잔액을 0원으로 고쳤지만 아직 <b>커밋</b>(확정)하지 않았어요. 순서를 눌러 따라가 보세요.</p>`,
       c:S=>ctl(picks("진행 순서","ds",DIRTY_STEP,S.ds))+`<p>${["계좌에 10만 원이 있어요. T1이 출금을 시작하려 해요.","T1이 잔액을 0원으로 고쳤어요. 아직 커밋 전이라 취소될 수 있어요.","T2가 커밋 안 된 0원을 읽어 버렸어요! 이게 <b>더티 리드</b>예요.","T1이 오류로 롤백해 잔액은 10만 원인데, T2는 없는 돈으로 처리했어요."][S.ds]}</p>`,
       r:`더티(dirty)는 ‘아직 확정되지 않은 값’이라는 뜻이에요. 대부분의 실무 설정에서는 이 현상을 막아요.`,
       scene:S=>{
         const t1=part("laptop","t1",-250,-90,{w:96,d:72,h:74,ui:S.ds===3?"err":"web",text:"T1"}), t2=part("laptop","t2",-250,100,{w:96,d:72,h:74,ui:S.ds===3?"err":"web",text:S.ds>=2?"0원":"T2"});
         const r=part("dbengine4Row","r1",110,10,{w:140,d:54,h:38,ktxt:"잔액",vtxt:S.ds===1||S.ds===2?"0원?":"10만",m:S.ds===1||S.ds===2?"sun":"white",dim:S.ds===1||S.ds===2?1:0});
         return {B:[t1,t2,r],L:[above(t1,S.ds===3?"롤백(취소)":"T1 쓰기",{tone:S.ds===3?"bad":"mute"}),under(t2,S.ds>=2?"0원 읽음!":"T2 읽기",{tone:S.ds===3?"bad":S.ds===2?"sun":"mute"}),above(r,S.ds===1||S.ds===2?"커밋 전 값":"확정된 값",{tone:S.ds===1||S.ds===2?"sun":"ok"})],W:[{...link(t1,r,{at:-70}),flow:S.ds===1?go2(1.4,"sun",2):null,tone:S.ds===3?"cut":"road"},{...link(r,t2,{at:-70}),flow:S.ds===2?go2(1.4,"bad",2):null}]};
       }},
      {n:"반복 불가",k:"직접 해보기",h:"같은 줄을 두 번 읽었더니 달라요",
       b:`<p>이번엔 T2가 <b>커밋한 값</b>만 읽었어요. 그런데 한 트랜잭션 안에서 같은 행을 두 번 읽으면 어떨까요?</p>`,
       c:S=>ctl(picks("진행 순서","nr",NREP_STEP,S.nr))+`<p>${["T1이 상품 가격을 읽어 5,000원으로 영수증을 쓰기 시작해요.","그사이 T2가 가격을 8,000원으로 고치고 커밋까지 마쳤어요.","T1이 같은 줄을 다시 읽으니 8,000원! 이게 <b>반복 불가 읽기</b>예요."][S.nr]}</p>`,
       r:`영수증 앞줄은 5,000원인데 합계는 8,000원으로 계산되는 식의 어긋남이 생길 수 있어요.`,
       scene:S=>{
         const t1=part("laptop","t1",-260,-70,{w:96,d:72,h:74,text:"T1"}), t2=part("laptop","t2",-260,110,{w:96,d:72,h:74,text:"T2"});
         const r=part("dbengine4Row","r1",20,10,{w:136,d:54,h:38,ktxt:"가격",vtxt:S.nr>=1?"8,000":"5,000",m:S.nr>=1?"sun":"white"});
         const d1=part("doc","d1",230,-90,{w:50,d:20,h:62,m:"white"}), d2=part("doc","d2",230,80,{w:50,d:20,h:62,m:S.nr===2?"bad":"off"});
         return {B:[t1,t2,r,d1,d2],L:[under(t1,"T1 (진행 중)"),under(t2,S.nr>=1?"커밋 완료":"T2 대기",{tone:S.nr>=1?"ok":"mute"}),above(r,S.nr>=1?"8,000원 확정":"5,000원",{tone:S.nr>=1?"sun":"mute"}),above(d1,"1차: 5,000원",{tone:"ok"}),under(d2,S.nr===2?"2차: 8,000원!":"2차 전",{tone:S.nr===2?"bad":"mute"})],W:[{...link(t2,r,{at:-110}),flow:S.nr===1?go2(1.4,"sun",2):null},{...link(r,d1,{at:135}),flow:S.nr===0?go2(1.5,"acc",1):null},{...link(r,d2,{at:135}),flow:S.nr===2?go2(1.4,"bad",2):null}]};
       }},
      {n:"팬텀 리드",k:"직접 해보기",h:"없던 줄이 유령처럼 생겼어요",
       b:`<p>이번엔 기존 행을 고친 게 아니라 <b>새 행을 추가</b>해요. 조건으로 묶어 두 번 조회해 봐요.</p>`,
       c:S=>ctl(picks("진행 순서","ph",PHAN_STEP,S.ph))+`<p>${["T1이 ‘재고 5개 이하’ 상품을 찾았더니 우유·빵 2줄이 나와요.","그사이 T2가 계란(재고 3개)을 새로 INSERT하고 커밋했어요.","T1이 같은 조건으로 다시 찾으니 3줄! 새 행이 나타나는 <b>팬텀 리드</b>예요."][S.ph]}</p>`,
       r:`이미 있던 행만 지켜서는 막기 어려워요. 행과 행 사이 빈틈이나 스냅샷이 필요해요.`,
       scene:S=>{
         const p=part("pad","tbl",80,10,{w:350,d:240,h:10}), t1=part("laptop","t1",-260,-80,{w:96,d:72,h:74,text:S.ph===2?"3줄!":"2줄"}), t2=part("laptop","t2",-260,100,{w:96,d:72,h:74,text:"T2"});
         const r1=part("dbengine4Row","r1",-5,-55,{z:10,ktxt:"우유",vtxt:"재고 2",m:"white"}), r2=part("dbengine4Row","r2",165,-55,{z:10,ktxt:"빵",vtxt:"재고 4",m:"white"});
         const B=[p,t1,t2,r1,r2], L=[under(t1,S.ph===2?"다시 보니 3줄!":"조건 조회(2줄)",{tone:S.ph===2?"bad":"ok"}),under(t2,S.ph>=1?"계란 INSERT":"T2 대기",{tone:S.ph>=1?"sun":"mute"})];
         if(S.ph>=1){ const r3=part("dbengine4Row","r3",80,65,{z:10,ktxt:"계란",vtxt:"재고 3",m:S.ph===2?"bad":"sun",dim:S.ph===1?1:0}); B.push(r3); L.push(under(r3,"유령처럼 생긴 새 줄",{tone:S.ph===2?"bad":"sun"})); }
         return {B,L,W:[{...link(t1,p,{at:-145}),flow:S.ph!==1?go2(1.5,S.ph===2?"bad":"acc",1):null},{...link(t2,p,{at:-145}),flow:S.ph===1?go2(1.4,"sun",2):null}],V:[[80,130,0]]};
       }},
      {n:"쓰기 치우침",k:"직접 해보기",h:"둘 다 괜찮았는데 합치면 규칙 위반",
       b:`<p>규칙: <b>당직 의사는 최소 1명</b> 남아야 해요. 민수와 지연이 동시에 휴가를 신청하면요?</p>`,
       c:S=>ctl(picks("진행 순서","sk",SKEW_STEP,S.sk))+`<p>${["둘 다 ‘당직 2명’을 확인했어요. 한 명 빠져도 괜찮아 보여요.","민수가 자기 행을 ‘휴가’로 커밋했어요. 아직 1명 남아 안전해요.","지연도 아까 본 ‘2명’을 믿고 휴가로 커밋! 당직 <b>0명</b>이 되는 <b>쓰기 치우침</b>이에요."][S.sk]}</p>`,
       r:`서로 다른 행을 고쳐 충돌이 안 나므로 스냅샷 격리에서도 생길 수 있어요.`,
       scene:S=>{
         const p=part("pad","hosp",-20,10,{w:300,d:210,h:10});
         const d1=part("person","p1",-90,-25,{z:10,m:S.sk>=1?"off":"acc",h:54}), d2=part("person","p2",50,-25,{z:10,m:S.sk>=2?"off":"green",h:54});
         const r1=part("dbengine4Row","r1",-90,60,{z:10,ktxt:"민수",vtxt:S.sk>=1?"휴가":"당직",m:S.sk>=1?"sun":"white"});
         const r2=part("dbengine4Row","r2",50,60,{z:10,ktxt:"지연",vtxt:S.sk>=2?"휴가":"당직",m:S.sk>=2?"bad":"white"});
         const mon=part("monitor","mon",240,10,{text:S.sk===0?"2명":S.sk===1?"1명":"0명!",st:S.sk===2?"bad":S.sk===1?"busy":"ok",fs:24});
         return {B:[p,d1,d2,r1,r2,mon],L:[above(d1,S.sk>=1?"민수 휴가":"민수 당직",{tone:S.sk>=1?"mute":"ok"}),above(d2,S.sk>=2?"지연 휴가":"지연 당직",{tone:S.sk>=2?"bad":"ok"}),under(mon,S.sk===2?"규칙 깨짐!":"최소 1명 규칙",{tone:S.sk===2?"bad":"mute"})],W:[{...link(p,mon,{at:150}),tone:S.sk===2?"bad":"road"}]};
       }},
      {n:"갱신 유실",k:"직접 해보기",h:"내 수정이 통째로 덮어씌워졌어요",
       b:`<p>재고 10개에서 T1은 1개, T2는 여러 개를 빼요. 둘 다 <b>처음 값 10</b>을 읽고 계산해 저장하면요?</p>`,
       c:S=>{
         const want=10-1-S.lu2, got=S.lu===0?10:S.lu===1?9:10-S.lu2;
         return ctl(picks("진행 순서","lu",LOST_STEP,S.lu)+GAP+pickN("T2가 빼는 개수","lu2",[1,2,3],S.lu2,"개"))+`<p>${S.lu<2?`지금 남은 재고는 <b>${got}개</b>예요. 마지막 단계까지 눌러 보세요.`:`맞는 재고는 <b>${want}개</b>인데 <b>${got}개</b>로 남았어요. T1의 수정 1개가 사라진 <b>잃어버린 갱신</b>이에요.`}</p>`;
       },
       scene:S=>{
         const want=10-1-S.lu2, got=S.lu===0?10:S.lu===1?9:10-S.lu2;
         const t1=part("laptop","t1",-260,-85,{w:92,d:70,h:70,text:"-1"}), t2=part("laptop","t2",-260,95,{w:92,d:70,h:70,text:"-"+S.lu2});
         const r=part("dbengine4Row","r1",-10,10,{w:130,d:52,h:38,ktxt:"재고",vtxt:got+"개",m:S.lu===2?"bad":"white"});
         const b1=part("bar","b1",175,-60,{w:58,d:54,h:want*14,m:"green",grow:1}), b2=part("bar","b2",260,50,{w:58,d:54,h:got*14,m:S.lu===2?"bad":"acc",grow:1});
         return {B:[t1,t2,r,b1,b2],L:[under(t1,"T1: 10-1=9"),under(t2,`T2: 10-${S.lu2}=${10-S.lu2}`),above(b1,`맞는 값 ${want}`,{tone:"ok"}),above(b2,`실제 ${got}`,{tone:S.lu===2?"bad":"mute"})],W:[{...link(t1,r,{at:-125}),flow:S.lu===1?go2(1.4,"acc",2):null},{...link(t2,r,{at:-125}),flow:S.lu===2?go2(1.4,"bad",2):null}],V:[[260,50,155]]};
       }},
      {n:"이름 맞히기",k:"직접 해보기",h:"어떤 이상 현상일까요?",
       b:`<p>상황 네 가지를 읽고 알맞은 이상 현상 이름을 골라 보세요.</p>`,
       c:S=>{
         const [txt,right,why]=QUIZ_SC[S.sc], ok=S.ans===right;
         return ctl(picks("상황 고르기","sc",["1번","2번","3번","4번"],S.sc)+GAP+picks("어떤 현상인가요?","ans",NAMES,S.ans))+`<p>${txt}</p>${S.ans<0?"":`<p><b>${ok?"맞아요!":"아쉬워요."}</b> ${ok?why:"행이 바뀐 건지, 새 행인지, 커밋 전인지 다시 확인해 봐요."}</p>`}`;
       },
       scene:S=>{
         const right=QUIZ_SC[S.sc][1], ok=S.ans===right;
         const B=NAMES.map((t,i)=>part("dbengine4Row","c"+i,-210+i*140,0,{w:116,d:50,h:36,ktxt:String(i+1),vtxt:t.slice(0,4),m:S.ans===i?(ok?"green":"bad"):i===right&&S.ans>=0?"sun":"white",lk:S.ans===i?(ok?"S":"X"):0,hit:["ans",i]}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,NAMES[i],{tone:S.ans===i?(ok?"ok":"bad"):"mute"}))};
       }}
    ]
  };
})();

/* ═════════ 2. 격리 수준과 기본값 ═════════ */
const ISOLEVELS=(()=>{
  const LVLS=["READ UNCOMMITTED","READ COMMITTED","REPEATABLE READ","SERIALIZABLE"];
  const SHORT=["RU","RC","RR","SER"];
  // SQL 표준 기준: 1=막음, 0=생길 수 있음 [더티, 반복불가, 팬텀]
  const STD=[[0,0,0],[1,0,0],[1,1,0],[1,1,1]];
  const AN=["더티 리드","반복 불가","팬텀 리드"];
  // SSI 충돌률별 200건 모의실험
  const simSSI=memo(rate=>{
    const r=rng(42); let ok1=0, retry=0, fail=0;
    for(let i=0;i<200;i++){
      if(r()>=rate/100){ ok1++; continue; }
      retry++;
      if(r()>=rate/100) continue;
      if(r()>=rate/100) continue;
      fail++;
    }
    return {ok1,retry,fail};
  });
  return {
    id:"isolation-levels",title:"격리 수준과 기본값",sub:"어디까지 막아 줄지 네 단계로 고르고, 두 엔진의 차이도 봐요.",legend:EX,
    key:"격리 수준 READ COMMITTED REPEATABLE READ SERIALIZABLE SSI PostgreSQL InnoDB 기본값",
    init:()=>({step:0,lv:1,g:[1,0,0],eng:0,eng2:0,guess:-1,pgc:0,ssi:0,rate:20}),
    enter:S=>{ S.guess=-1; S.ssi=0; },
    changed:(S,k)=>{ if(k==="lv") S.g=[0,0,0]; if(k==="eng2") S.guess=-1; },
    acts:{t0:S=>{ S.g[0]=S.g[0]?0:1; },t1:S=>{ S.g[1]=S.g[1]?0:1; },t2:S=>{ S.g[2]=S.g[2]?0:1; },fill:S=>{ S.g=[...STD[S.lv]]; }},
    goals:[["네 가지 격리 수준과 표준 표",0],["PostgreSQL과 InnoDB 기본값",2],["엔진별 읽은 값과 팬텀 차이",3],["SSI 충돌 감지와 재시도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["격리 수준","4단계",0],["방향","안전 ↑ / 대기 ↑",1]];
      if(s===1){ const n=AN.filter((_,i)=>S.g[i]===STD[S.lv][i]).length; return [["고른 수준",SHORT[S.lv],0],["표준과 일치",n+" / 3",n===3?1:0]]; }
      if(s===2) return [["엔진",S.eng?"MySQL InnoDB":"PostgreSQL",0],["보통 기본값",S.eng?"REPEATABLE READ":"READ COMMITTED",1]];
      if(s===3){ const right=S.eng2?0:1; return [["엔진 기본",S.eng2?"InnoDB (RR)":"PG (RC)",0],["T1의 2차 읽기",S.guess<0?"골라 보세요":S.guess===right?"정답!":"다시 봐요",S.guess===right?1:0]]; }
      if(s===4) return [["PostgreSQL RR",S.pgc?"쓰기 치우침 가능":"팬텀도 차단",1]];
      if(s===5) return [["SSI 상태",["둘 다 읽음","T1 커밋","T2 충돌 실패!"][S.ssi],S.ssi===2?1:0]];
      const a=simSSI(S.rate); return [["충돌 비율",S.rate+"%",0],["첫 시도 성공",a.ok1+" / 200",0],["재시도 필요",a.retry+"건",1]];
    },
    steps:[
      {n:"네 수준",k:"개념",h:"안전함과 빠르기의 맞바꿈이에요",
       b:`<p>도서관에서 공용 열람실은 바로 앉지만 시끄럽고, 1인실은 조용하지만 줄을 서요. 데이터베이스도 <b>격리 수준</b>을 네 단계로 고를 수 있어요.</p><p>위로 갈수록 이상 현상을 더 막아 주지만, 기다림이나 재시도가 늘어요.</p>`,
       r:`SQL 표준이 정한 네 이름이지만, 실제 엔진이 구현하는 방식은 서로 조금씩 달라요.`,
       scene:()=>{
         const ms=["off","acc","sun","violet"];
         const B=SHORT.map((t,i)=>part("bar","lv"+i,-210+i*140,0,{w:78,d:68,h:42+i*42,m:ms[i],grow:1,delay:i*50}));
         const locks=SHORT.map((t,i)=>part("dbengine4Lock","lk"+i,-210+i*140,0,{z:42+i*42,w:44,d:34,h:52,m:ms[i],sym:t,fs:13,open:i===0?1:0}));
         return {B:[...B,...locks],L:B.map((b,i)=>(i%2?under:above)(b,LVLS[i].replace(" "," "),{tone:i===3?"sun":"mute",dy:i%2?42:-68})),V:[[210,0,230]]};
       }},
      {n:"표준 차단 표",k:"직접 해보기",h:"표준은 어디까지 막아 줄까요?",
       b:`<p>수준을 고른 뒤, 각 이상 현상을 <b>막는지</b> 눌러 맞혀 보세요.</p>`,
       c:S=>{
         const ok=AN.every((_,i)=>S.g[i]===STD[S.lv][i]);
         return ctl(picks("격리 수준","lv",SHORT,S.lv)+GAP+`<div class="picks">${AN.map((t,i)=>`<button type="button" data-act="t${i}" aria-pressed="${S.g[i]===1}">${t}: ${S.g[i]?"막음":"허용"}</button>`).join("")}</div>`+GAP+act("fill","정답 채우기",1))+`<p>${ok?`<b>모두 맞아요!</b> ${LVLS[S.lv]}는 ${S.lv===0?"아무것도 보장하지 않아요.":S.lv===1?"더티 리드만 막아요.":S.lv===2?"더티와 반복 불가를 막아요.":"세 현상을 모두 막아요."}`:"각 단추를 눌러 막음/허용을 바꿔 보세요."}</p>`;
       },
       scene:S=>{
         const B=AN.map((t,i)=>part("breaker","br"+i,-180+i*180,0,{open:S.g[i]?0:1}));
         return {B,L:B.map((b,i)=>above(b,`${AN[i]} ${S.g[i]?"막음":"허용"}`,{tone:S.g[i]===STD[S.lv][i]?"ok":"bad"}))};
       }},
      {n:"기본값 비교",k:"직접 해보기",h:"두 엔진은 기본값이 달라요",
       b:`<p>보통 <b>PostgreSQL은 READ COMMITTED</b>, <b>MySQL InnoDB는 REPEATABLE READ</b>가 기본이에요. 버전과 설정마다 달라요.</p>`,
       c:S=>ctl(picks("엔진 고르기","eng",["PostgreSQL","MySQL InnoDB"],S.eng))+`<p>${S.eng?"InnoDB 기본(RR)은 트랜잭션 처음에 스냅샷을 한 번 찍어 같은 줄이 안 바뀌어요. 잠그는 읽기에선 다음 키 잠금으로 팬텀도 막아요.":"PostgreSQL 기본(RC)은 문장마다 새 스냅샷을 찍어요. 커밋된 최신 값을 바로 보지만, 같은 줄을 두 번 읽으면 달라질 수 있어요."}</p>`,
       scene:S=>{
         const pgd=part("db","pg",-170,0,{m:S.eng?"steel":"acc",text:"PG",fs:20}), inn=part("db","in",170,0,{m:S.eng?"violet":"steel",text:"InnoDB",fs:15});
         const d=part("doc","sn",S.eng?170:-170,-125,{w:54,d:20,h:66,m:"sun"});
         return {B:[pgd,inn,d],L:[under(pgd,"기본: READ COMMITTED",{tone:S.eng?"mute":"ok"}),under(inn,"기본: REPEATABLE READ",{tone:S.eng?"ok":"mute"}),above(d,S.eng?"트랜잭션당 스냅샷 1번":"문장마다 새 스냅샷",{tone:"sun"})]};
       }},
      {n:"읽은 값 맞히기",k:"직접 해보기",h:"두 엔진에서 같은 일을 돌려 봐요",
       b:`<p>잔액 10,000원. T1이 읽은 뒤, T2가 <b>15,000원</b>으로 고치고 커밋했어요. T1이 다시 읽으면 얼마일까요?</p>`,
       c:S=>{
         const right=S.eng2?0:1, ok=S.guess===right;
         return ctl(picks("엔진 기본 설정","eng2",["PostgreSQL (RC)","InnoDB (RR)"],S.eng2)+GAP+picks("T1의 2차 읽기 값은?","guess",["10,000원","15,000원"],S.guess))+`<p>${S.guess<0?"값을 골라 확인해 보세요.":ok?(S.eng2?"<b>맞아요!</b> InnoDB RR은 처음 스냅샷을 유지해 10,000원을 봐요.":"<b>맞아요!</b> PG RC는 문장마다 새 스냅샷을 써서 커밋된 15,000원을 봐요."):"스냅샷을 언제 새로 찍는지 떠올려 보세요."}</p>`;
       },
       scene:S=>{
         const t1=part("laptop","t1",-260,0,{w:96,d:72,h:74,text:S.guess<0?"?":S.eng2?"1만":"1.5만"});
         const oldR=part("dbengine4Row","ro",40,-80,{ktxt:"옛 버전",vtxt:"10,000",m:S.eng2?"sun":"white"}), newR=part("dbengine4Row","rn",40,80,{ktxt:"새 버전",vtxt:"15,000",m:S.eng2?"white":"sun"});
         const t2=part("laptop","t2",260,80,{w:90,d:68,h:70,text:"T2"});
         const toOld=S.eng2===1;
         return {B:[t1,oldR,newR,t2],L:[under(t1,"T1 두 번째 읽기"),above(oldR,"트랜잭션 시작 시점",{tone:toOld?"ok":"mute"}),under(newR,"T2가 커밋한 값",{tone:toOld?"mute":"ok"}),above(t2,"T2 커밋 완료",{tone:"mute"})],W:[{...link(t1,toOld?oldR:newR,{at:-110}),flow:go2(1.4,"sun",2)},link(t2,newR)]};
       }},
      {n:"PG의 팬텀",k:"직접 해보기",h:"PostgreSQL RR은 팬텀도 막아요",
       b:`<p>PostgreSQL의 RR은 <b>스냅샷 격리</b>라 표준과 달리 팬텀까지 막아 줘요.</p>`,
       c:S=>ctl(picks("상황 고르기","pgc",["새 줄 INSERT","당직 의사(치우침)"],S.pgc))+`<p>${S.pgc?"서로 다른 행을 고치는 <b>쓰기 치우침</b>은 RR 스냅샷으로 못 막아요. 이때 SERIALIZABLE을 써요.":"T1 시작 뒤 T2가 넣은 새 줄은 T1 스냅샷에 안 보여요. 잠금 없이 팬텀이 막혀요."}</p>`,
       r:`같은 행을 둘이 고치려 하면 나중 쪽이 동시 갱신 오류로 취소돼요.`,
       scene:S=>{
         const pad=part("pad","sn",-40,10,{w:260,d:180,h:10,m:"pad"});
         const r1=part("dbengine4Row","r1",-100,10,{z:10,ktxt:S.pgc?"민수":"우유",vtxt:S.pgc?"휴가":"2개",m:S.pgc?"bad":"white"});
         const r2=part("dbengine4Row","r2",30,10,{z:10,ktxt:S.pgc?"지연":"빵",vtxt:S.pgc?"휴가":"4개",m:S.pgc?"bad":"white"});
         const ext=part("dbengine4Row","r3",230,10,{ktxt:S.pgc?"규칙":"계란",vtxt:S.pgc?"0명!":"3개",m:S.pgc?"bad":"sun",dim:S.pgc?0:1});
         return {B:[pad,r1,r2,ext],L:[above(pad,"T1 스냅샷 안",{tone:"ok",dy:-52}),above(ext,S.pgc?"둘 다 통과→위반":"스냅샷 밖(안 보임)",{tone:S.pgc?"bad":"ok"})]};
       }},
      {n:"SSI 감지",k:"직접 해보기",h:"잠그지 않고 충돌을 잡는 SSI",
       b:`<p>PostgreSQL의 <b>SERIALIZABLE</b>은 <b>SSI</b>(직렬화 가능 스냅샷 격리)를 써요. 당직 의사 예를 단계별로 돌려 봐요.</p>`,
       c:S=>ctl(picks("진행 단계","ssi",["1. 둘 다 읽기","2. T1 커밋","3. T2 커밋 시도"],S.ssi))+`<p>${["읽기끼리는 잠그지 않아요. 대신 SSI가 ‘누가 무엇을 읽고 고치는지’ 추적해요.","민수(T1)가 먼저 휴가를 커밋했어요. 아직은 위험 고리가 닫히지 않아 성공해요.","지연(T2)이 커밋할 때 SSI가 서로 어긋난 고리를 감지해 <b>T2를 실패</b>시켜 당직 규칙을 지켜요."][S.ssi]}</p>`,
       scene:S=>{
         const t1=part("laptop","t1",-230,-95,{w:94,d:70,h:72,text:"민수 T1"}), t2=part("laptop","t2",-230,105,{w:94,d:70,h:72,ui:S.ssi===2?"err":"web",text:"지연 T2"});
         const mon=part("monitor","ssi",140,5,{icon:S.ssi===2?"x":"eye",st:S.ssi===2?"bad":"ok",c:S.ssi===2?"#ff6b57":"#7cc4ff"});
         return {B:[t1,t2,mon],L:[above(t1,S.ssi>=1?"커밋 성공":"읽기 완료",{tone:S.ssi>=1?"ok":"mute"}),under(t2,S.ssi===2?"SSI 충돌→실패!":"진행 중",{tone:S.ssi===2?"bad":"mute"}),above(mon,S.ssi===2?"위험 고리 감지!":"SSI 감시 중",{tone:S.ssi===2?"bad":"sun"})],W:[{...link(t1,mon,{at:-40}),flow:go2(1.6,"acc",1)},{...link(t2,mon,{at:-40}),tone:S.ssi===2?"cut":"road",flow:S.ssi===2?null:go2(1.6,"sun",1)}]};
       }},
      {n:"재시도 필수",k:"직접 해보기",h:"실패하면 앱이 다시 시도해야 해요",legend:SIM,
       b:`<p>SSI는 충돌 시 오류를 돌려줘요. 앱에 <b>재시도</b>를 넣어야 해요. 200건을 돌려 봐요.</p>`,
       c:S=>{
         const a=simSSI(S.rate);
         return ctl(range("충돌 비율","rate",S.rate,5,50,5,S.rate+"%","한산함","충돌 많음"))+`<p>첫 시도 성공 <b>${a.ok1}건</b>, 재시도 필요 <b>${a.retry}건</b>이에요. ${S.rate>=35?"충돌이 잦으면 재시도가 몰려 느려져요.":"충돌이 드물면 잠금 없이 깔끔해요."}</p>`;
       },
       r:`재시도는 트랜잭션 처음부터 다시 해요. 외부 결제 호출은 커밋 뒤로 빼요.`,
       scene:S=>{
         const a=simSSI(S.rate), b1=part("bar","ok",-120,0,{w:76,d:64,h:Math.max(8,a.ok1*.85),m:"green",grow:1}), b2=part("bar","rt",60,0,{w:76,d:64,h:Math.max(8,(a.retry-a.fail)*1.8),m:"sun",grow:1}), b3=part("bar","fl",220,0,{w:76,d:64,h:Math.max(8,a.fail*4),m:"bad",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`첫 성공 ${a.ok1}`,{tone:"ok"}),above(b2,`재시도 ${a.retry-a.fail}`,{tone:"sun"}),under(b3,`3회 실패 ${a.fail}`,{tone:a.fail?"bad":"mute"})],V:[[220,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 3. 행 잠금 ═════════ */
const ROWLOCK=(()=>{
  const waitAvg=(n,t)=>(n-1)*t/2, waitMax=(n,t)=>n*t;
  return {
    id:"row-locks",title:"행 잠금",sub:"같은 줄을 고칠 때 줄을 세워 지키는 잠금의 규칙을 봐요.",legend:EX,
    key:"행 잠금 공유 잠금 배타 잠금 호환표 SELECT FOR UPDATE MVCC 대기 커밋 롤백",
    init:()=>({step:0,h:0,req:0,seen:[0,0,0,0],fu:0,fs:0,rd:0,n:5,t:30,ext:0,sc:0}),
    enter:S=>{ S.fs=0; },
    changed:(S,k)=>{ if(k==="h"||k==="req") S.seen[S.h*2+S.req]=1; if(k==="fu") S.fs=0; },
    goals:[["같은 행에서 줄 서는 원리",0],["공유(S)·배타(X) 잠금 호환표",1],["SELECT FOR UPDATE와 MVCC 읽기",2],["대기 줄 계산과 짧은 트랜잭션",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["잠긴 행","행 2 (X)",0],["행 3 작업","바로 통과",1]];
      if(s===1){ const ok=S.h===0&&S.req===0; return [["조합",`${S.h?"X":"S"} + ${S.req?"X":"S"}`,0],["결과",ok?"함께 가능":"기다려요",1]]; }
      if(s===2) return [["방식",S.fu?"FOR UPDATE":"일반 SELECT",0],["최종 재고",S.fs<2?"1개":S.fu?"0개 (안전)":"-1개 (초과!)",S.fs===2?1:0]];
      if(s===3) return [["T1 상태","X 잠금 보유",0],["T2 읽기",S.rd===0?"안 기다림 (MVCC)":"대기 중",1]];
      if(s===4) return [["평균 대기",ms(waitAvg(S.n,S.t)),0],["마지막 완료",ms(waitMax(S.n,S.t)),1]];
      if(s===5) return [["잠금 쥔 시간",S.ext?"20ms":"820ms",1],["막힌 요청",S.ext?"0~1개":"40개",1]];
      return [["동시 처리",S.sc?"4배 (행 잠금)":"1배 (테이블 잠금)",1]];
    },
    steps:[
      {n:"쓰기 줄 서기",k:"개념",h:"같은 줄을 고칠 땐 한 명씩 들어가요",
       b:`<p>화장실 칸에 들어가면 문고리를 잠가요. 앞사람이 나올 때까지 다음 사람은 줄을 서요. <b>행 잠금</b>도 똑같아요.</p><p>행 2를 고치는 동안 행 2만 잠그니, 행 3을 고치는 사람은 기다리지 않아요.</p>`,
       r:`보통 두 트랜잭션이 같은 행을 동시에 UPDATE하면 나중 쪽이 첫째의 커밋·롤백까지 기다려요.`,
       scene:()=>{
         const r1=part("dbengine4Row","r1",120,-130,{ktxt:"행 1",vtxt:"김밥",m:"white"}), r2=part("dbengine4Row","r2",120,0,{ktxt:"행 2",vtxt:"라면",m:"sun",lk:"X"}), r3=part("dbengine4Row","r3",120,130,{ktxt:"행 3",vtxt:"우동",m:"white",lk:"X"});
         const t1=part("person","t1",-120,-30,{m:"acc",h:52}), t2=part("person","t2",-235,-30,{m:"bad",h:52}), t3=part("person","t3",-120,130,{m:"green",h:52});
         return {B:[t1,t2,t3,r1,r2,r3],L:[above(t1,"T1 수정 중",{tone:"ok"}),under(t2,"T2 줄 서기",{tone:"bad"}),under(t3,"T3 다른 행",{tone:"ok"}),above(r2,"행 2 잠금(X)",{tone:"sun"})],W:[{...link(t1,r2),flow:go2(1.4,"acc",1)},{...link(t2,t1),tone:"cut"},{...link(t3,r3),flow:go2(1.4,"green",1)}]};
       }},
      {n:"잠금 호환표",k:"직접 해보기",h:"공유(S)와 배타(X)는 언제 겹칠까요?",
       b:`<p>같이 읽는 <b>공유(S)</b>와 혼자 고치는 <b>배타(X)</b> 잠금이에요. 네 조합을 눌러 표를 채워 봐요.</p>`,
       c:S=>{
         const ok=S.h===0&&S.req===0, cell=(a,b)=>S.seen[a*2+b]?(a===0&&b===0?"<b>가능</b>":"대기"):"?";
         return ctl(picks("이미 잡은 잠금","h",["S (공유)","X (배타)"],S.h)+GAP+picks("새 요청","req",["S (공유)","X (배타)"],S.req))+table(["보유 \\ 요청","S","X"],["S","X"].map((t,i)=>[t,cell(i,0),cell(i,1)]))+`<p>${ok?"<b>S + S만 함께 가능해요.</b>":"X가 끼면 기다려요."}</p>`;
       },
       scene:S=>{
         const ok=S.h===0&&S.req===0;
         const l1=part("dbengine4Lock","l1",-190,0,{m:S.h?"bad":"green",sym:S.h?"X":"S"}), r=part("dbengine4Row","r1",10,0,{w:130,d:54,h:38,ktxt:"행 1",vtxt:"데이터",m:ok?"white":"sun",lk:S.h?"X":"S"}), l2=part("dbengine4Lock","l2",220,0,{m:S.req?"bad":"green",sym:S.req?"X":"S",open:ok?0:1});
         return {B:[l1,r,l2],L:[under(l1,"T1 보유: "+(S.h?"X":"S")),above(r,ok?"함께 진입!":"충돌 → T2 대기",{tone:ok?"ok":"bad"}),under(l2,"T2 요청: "+(S.req?"X":"S"))],W:[{...link(l1,r),flow:go2(1.5,"acc",1)},{...link(l2,r),tone:ok?"road":"cut",flow:ok?go2(1.5,"green",1):null}]};
       }},
      {n:"잠그며 읽기",k:"직접 해보기",h:"읽고 고칠 땐 FOR UPDATE로 미리 잠가요",
       b:`<p>재고 1개에 두 주문이 동시에 왔어요. <b>SELECT FOR UPDATE</b>를 켜고 진행해 보세요.</p>`,
       c:S=>ctl(picks("읽기 방식","fu",["일반 SELECT","SELECT FOR UPDATE"],S.fu)+GAP+picks("진행 단계","fs",["1. T1 읽기","2. T2 읽기","3. 둘 다 저장"],S.fs))+`<p>${S.fu?["T1이 재고 1을 읽으며 <b>X 잠금</b>을 걸었어요.","T2는 잠금 때문에 기다려요. 아직 재고를 못 읽어요.","T1이 0개로 커밋하자 T2가 0개를 읽고 주문을 멈춰요. <b>안전해요!</b>"][S.fs]:["T1이 재고 1개를 읽었어요. 잠금은 없어요.","T2도 잠금이 없어 똑같이 재고 1개를 읽어요.","둘 다 1개씩 팔아 재고가 <b>-1개</b>! 초과 판매가 생겼어요."][S.fs]}</p>`,
       scene:S=>{
         const t1=part("laptop","t1",-250,-85,{w:92,d:70,h:70,text:"T1"}), t2=part("laptop","t2",-250,95,{w:92,d:70,h:70,ui:S.fu&&S.fs===1?"wait":!S.fu&&S.fs===2?"err":"web",text:"T2"});
         const v=S.fs<2?"1개":S.fu?"0개":"-1개!";
         const r=part("dbengine4Row","r1",80,10,{w:136,d:54,h:38,ktxt:"재고",vtxt:v,m:!S.fu&&S.fs===2?"bad":S.fu?"sun":"white",lk:S.fu&&S.fs<2?"X":0});
         return {B:[t1,t2,r],L:[above(t1,"T1 주문",{tone:"ok"}),under(t2,S.fu&&S.fs===1?"잠금 대기":S.fu&&S.fs===2?"0개 확인→중단":S.fs>=1?"1개 읽음":"대기",{tone:S.fu&&S.fs===1?"sun":!S.fu&&S.fs===2?"bad":"mute"}),above(r,"재고 "+v,{tone:!S.fu&&S.fs===2?"bad":"ok"})],W:[{...link(t1,r,{at:-95}),flow:S.fs===0?go2(1.4,"acc",2):null},{...link(t2,r,{at:-95}),tone:S.fu&&S.fs===1?"cut":"road",flow:S.fs>=1&&!(S.fu&&S.fs===1)?go2(1.4,S.fu?"green":"bad",1):null}]};
       }},
      {n:"일반 읽기",k:"직접 해보기",h:"그냥 읽는 사람은 잠그지 않아요",
       b:`<p>T1이 행 1을 고치며 <b>X 잠금</b>을 쥐고 있어요. 이때 T2가 읽기 방식에 따라 기다릴지 골라 봐요.</p>`,
       c:S=>ctl(picks("T2의 읽기 방식","rd",["일반 SELECT","FOR SHARE (S)","FOR UPDATE (X)"],S.rd))+`<p>${S.rd===0?"<b>안 기다려요!</b> MVCC 덕분에 커밋된 옛 스냅샷을 바로 읽어요. 읽기와 쓰기가 서로 안 막아요.":S.rd===1?"<b>기다려요.</b> FOR SHARE는 S 잠금을 요청하므로 T1의 X 잠금과 부딪혀요.":"<b>기다려요.</b> FOR UPDATE는 X 잠금을 요청하므로 T1이 끝날 때까지 줄 서요."}</p>`,
       r:`3장에서 본 MVCC가 바로 여기서 빛나요. 일반 조회가 많을수록 잠금 대기가 크게 줄어요.`,
       scene:S=>{
         const wait=S.rd>0;
         const r=part("dbengine4Row","r1",0,-55,{ktxt:"행 1",vtxt:"수정 중",m:"sun",lk:"X"}), sn=part("doc","sn",0,95,{w:54,d:22,h:66,m:"white"});
         const t1=part("laptop","t1",-250,-55,{w:92,d:68,h:70,text:"T1(쓰기)"}), t2=part("laptop","t2",245,25,{w:92,d:68,h:70,ui:wait?"wait":"web",text:"T2"});
         return {B:[t1,r,sn,t2],L:[under(t1,"X 잠금 보유"),above(r,"현재 행 (잠김)",{tone:"sun"}),under(sn,"MVCC 옛 스냅샷",{tone:wait?"mute":"ok"}),above(t2,wait?"X 잠금에 막힘":"옛 값 바로 읽음",{tone:wait?"bad":"ok"})],W:[{...link(t1,r),flow:go2(1.5,"sun",1)},wait?{...link(t2,r,{at:130}),tone:"cut"}:{...link(t2,sn,{at:130}),flow:go2(1.3,"green",2)}]};
       }},
      {n:"대기 줄 계산",k:"직접 해보기",h:"인기 행 하나에 몰리면 얼마나 기다릴까요?",legend:SIM,
       b:`<p>인기 상품 1개의 재고 행을 여러 요청이 동시에 <b>X 잠금</b>으로 고쳐요. 한 줄로 설 때 대기 시간을 계산해요.</p>`,
       c:S=>ctl(range("동시에 온 요청","n",S.n,1,12,1,S.n+"개","1개","12개")+range("트랜잭션 1건 시간","t",S.t,10,100,10,S.t+"ms","10ms","100ms"))+`<p>평균 <b>${ms(waitAvg(S.n,S.t))}</b> 기다리고, 마지막 요청은 <b>${ms(waitMax(S.n,S.t))}</b> 걸려요. 초당 최대 <b>${num(1000/S.t)}건</b>을 못 넘어요.</p>`,
       scene:S=>{
         const r=part("dbengine4Row","r1",-230,0,{ktxt:"인기상품",vtxt:"재고",m:"bad",lk:"X"});
         const qs=seq(Math.min(8,S.n),i=>part("person","q"+i,-80+i*46,0,{w:30,d:30,h:46,m:i===0?"acc":"sun",delay:i*25}));
         const bar=part("bar","wb",265,-90,{w:54,d:50,h:Math.max(8,Math.min(170,waitMax(S.n,S.t)/7)),m:waitMax(S.n,S.t)>500?"bad":"acc",grow:1});
         return {B:[r,...qs,bar],L:[under(r,"X 잠금 1개"),above(bar,`마지막 ${ms(waitMax(S.n,S.t))}`,{tone:waitMax(S.n,S.t)>500?"bad":"sun"})],V:[[265,-90,175]]};
       }},
      {n:"풀리는 때",k:"직접 해보기",h:"잠금은 커밋이나 롤백 때 풀려요",
       b:`<p>행 잠금은 문장이 끝나도 안 풀려요. <b>트랜잭션이 커밋되거나 롤백될 때</b> 비로소 풀려요. 외부 API 호출을 어디 둘까요?</p>`,
       c:S=>ctl(picks("외부 결제 API 위치","ext",["트랜잭션 안에 (800ms)","트랜잭션 밖에 (분리)"],S.ext))+`<p>${S.ext?"잠금은 <b>20ms</b>만 쥐고 바로 풀어요. 다른 요청이 거의 안 기다려요.":"외부 응답 800ms 동안 잠금을 계속 쥐고 있어요. 초당 50건 오면 <b>40개</b>가 줄줄이 막혀요."}</p>`,
       r:`트랜잭션 안에는 DB 일만 넣고 네트워크 호출·파일 전송은 밖으로 빼는 게 기본 원칙이에요.`,
       scene:S=>{
         const lk=part("dbengine4Lock","lk",-180,0,{m:S.ext?"green":"bad",sym:"X",open:S.ext?1:0});
         const ck=part("clock","ck",0,0,{t:S.ext?.06:.85,st:S.ext?"ok":"bad"}), api=part("server","api",210,-90,{m:"navy",st:S.ext?"ok":"busy",icon:"globe"});
         const cr=part("crowd","cr",210,95,{w:120,d:90,n:S.ext?2:9,m:S.ext?"steel":"bad"});
         return {B:[lk,ck,api,cr],L:[under(lk,S.ext?"20ms 후 해제":"820ms 잠금 유지",{tone:S.ext?"ok":"bad"}),above(ck,S.ext?"짧은 트랜잭션":"오래 막힘",{tone:S.ext?"ok":"bad"}),above(api,"외부 API (800ms)",{tone:"mute"}),under(cr,S.ext?"대기 거의 없음":"대기 줄 폭발!",{tone:S.ext?"ok":"bad"})],W:[link(lk,ck),{...link(ck,api,{at:100}),flow:S.ext?null:go2(2,"bad",2)}]};
       }},
      {n:"행 vs 테이블",k:"직접 해보기",h:"행 단위로 잠가야 여럿이 함께 일해요",
       b:`<p>네 사람이 서로 다른 행 1~4를 고쳐요. 테이블 전체를 잠글 때와 행마다 잠글 때를 비교해 보세요.</p>`,
       c:S=>ctl(picks("잠금 단위","sc",["테이블 전체 잠금","행 잠금"],S.sc))+`<p>${S.sc?"각자 자기 행만 잠그니 <b>4명이 동시에</b> 끝내요. 대신 잠금 정보를 행마다 관리하는 메모리가 조금 더 들어요.":"표 전체에 자물쇠가 하나뿐이라 3명이 빈 행을 보고도 기다려요. 처리량이 <b>4분의 1</b>로 줄어요."}</p>`,
       r:`실제 엔진은 테이블에도 ‘행 잠금이 안에 있다’는 의도 잠금(IS/IX) 표식을 살짝 남겨 테이블 잠금과 빠르게 비교해요.`,
       scene:S=>{
         const pad=part("pad","tb",0,20,{w:460,d:160,h:10});
         const rows=seq(4,i=>part("dbengine4Row","rw"+i,-175+i*116,20,{z:10,w:96,d:46,h:34,ktxt:"행"+(i+1),vtxt:S.sc?"수정":i===0?"수정":"대기",m:S.sc||i===0?"acc":"off",lk:S.sc?"X":0}));
         const B=[pad,...rows], L=[under(pad,S.sc?"행마다 따로 잠금 (동시 4건)":"테이블 통째로 잠금 (동시 1건)",{tone:S.sc?"ok":"bad"})];
         if(!S.sc){ const bigL=part("dbengine4Lock","bl",0,-115,{w:74,d:54,h:86,m:"bad",sym:"TAB",fs:15}); B.push(bigL); L.push(above(bigL,"테이블 전체 X 잠금",{tone:"bad"})); }
         return {B,L};
       }}
    ]
  };
})();

/* ═════════ 4. 갭 잠금과 다음 키 잠금 ═════════ */
const GAPLOCK=(()=>{
  const KEYS=[10,20,30];
  // PK [10,20,30]에서 InnoDB RR 잠그는 읽기(FOR UPDATE)의 잠금 범위
  // gaps: [(-∞,10), (10,20), (20,30), (30,∞)], recs: [10, 20, 30]
  const RANGE_CASES=[
    {name:"id=20",recs:[0,1,0],gaps:[0,0,0,0],txt:"기본 키에서 <b>있는 값 하나</b>만 찾으면 레코드 20만 잠가요. 빈틈은 안 잠가요."},
    {name:"id=15(없음)",recs:[0,0,0],gaps:[0,1,0,0],txt:"15가 없으니 10과 20 사이 <b>빈틈(10, 20)만 갭 잠금</b>해 15의 삽입을 막아요."},
    {name:"10<id<=20",recs:[0,1,0],gaps:[0,1,0,0],txt:"빈틈 (10, 20)과 레코드 20을 묶는 <b>다음 키 잠금</b>이에요."},
    {name:"id>=20",recs:[0,1,1],gaps:[0,0,1,1],txt:"20, (20, 30], 그리고 30 뒤 끝없는 빈틈까지 함께 잠가요."}
  ];
  const INS_VALS=[5,12,18,25,35];
  const ENG_CMP=[
    ["InnoDB RR","대기함","없음","다음 키 잠금(레코드+갭)으로 범위 INSERT를 미리 막아요."],
    ["PostgreSQL RR","안 기다림","없음(INSERT)","스냅샷으로 새 줄을 숨겨요. 갭 잠금이 없어 INSERT가 안 막혀요."],
    ["PostgreSQL SSI","안 기다림","충돌 시 실패","일단 진행하게 두고, 위험 고리가 생기면 커밋 때 한쪽을 실패시켜요."]
  ];
  return {
    id:"gap-lock",title:"갭 잠금과 다음 키 잠금",sub:"행 사이 빈틈까지 잠가 새 줄이 끼어들지 못하게 막아요.",legend:EX,
    key:"갭 잠금 다음 키 잠금 next-key lock InnoDB 팬텀 인덱스 READ COMMITTED PostgreSQL SSI",
    init:()=>({step:0,rc:2,iv:1,phm:1,idx:1,rows:1000,eg:0,iso:0}),
    goals:[["행 사이 빈틈을 잠그는 이유",0],["다음 키 잠금과 INSERT 차단",1],["인덱스 유무에 따른 잠금 범위",4],["PostgreSQL과 RC의 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["잠긴 행","10, 20, 30",0],["빈틈 (10,20)","열려 있음!",1]];
      if(s===1){ const c=RANGE_CASES[S.rc]; return [["잠긴 행",c.recs.filter(Boolean).length+"개",0],["잠긴 빈틈",c.gaps.filter(Boolean).length+"곳",1]]; }
      if(s===2){ const v=INS_VALS[S.iv], blk=v>10&&v<20; return [["넣을 id",String(v),0],["결과",blk?"대기 (갭 잠금)":"바로 통과",1]]; }
      if(s===3) return [["T1 방식",S.phm?"FOR UPDATE":"일반 SELECT",0],["T2 INSERT",S.phm?"대기 중":"바로 들어감",1]];
      if(s===4) return [["전체 행",num(S.rows)+"행",0],["잠기는 행",S.idx?"1행":num(S.rows)+"행 전체!",1]];
      if(s===5) return [["엔진",ENG_CMP[S.eg][0],0],["INSERT 대기",ENG_CMP[S.eg][1],1]];
      return [["InnoDB 수준",S.iso?"READ COMMITTED":"REPEATABLE READ",0],["id=15 INSERT",S.iso?"통과 (갭 없음)":"대기 (갭 잠금)",1]];
    },
    steps:[
      {n:"빈틈 문제",k:"개념",h:"없는 줄에는 자물쇠를 못 걸어요",
       b:`<p>책장의 10번, 20번, 30번 책에 자물쇠를 걸어도 10번과 20번 <b>사이 빈칸</b>에 15번 책을 꽂는 건 못 막아요.</p><p>행 잠금만으로는 범위에 새 줄이 끼어드는 팬텀을 막을 수 없어요.</p>`,
       r:`인덱스는 키 순서대로 정렬돼 있어서 ‘두 키 사이의 빈틈’이라는 개념이 자연스럽게 생겨요.`,
       scene:()=>{
         const ks=KEYS.map((k,i)=>part("dbengine4Row","k"+i,-190+i*190,25,{w:92,d:44,h:34,ktxt:"id",vtxt:String(k),m:"white",lk:"X"}));
         const ins=part("pack","ins",-95,-110,{w:58,d:42,h:32,m:"bad",text:"15",fs:16});
         return {B:[...ks,ins],L:[above(ins,"새 행 id=15 끼어듦!",{tone:"bad"}),under(ks[0],"10 잠김"),under(ks[1],"20 잠김"),under(ks[2],"30 잠김")],W:[{p:[[-95,-84,12],[-95,20,12]],tone:"bad",arrow:1}]};
       }},
      {n:"다음 키 잠금",k:"직접 해보기",h:"레코드와 그 앞 빈틈을 함께 잠가요",
       b:`<p>InnoDB <b>REPEATABLE READ</b>는 잠그는 읽기에서 <b>다음 키 잠금</b>(레코드+갭)을 써요.</p>`,
       c:S=>ctl(picks("WHERE 조건 (키 10, 20, 30)","rc",RANGE_CASES.map(c=>c.name),S.rc))+`<p>${RANGE_CASES[S.rc].txt}</p>`,
       r:`(10, 20]은 ‘10 초과 20 이하’예요. 10과 20 사이 빈틈과 20 행을 함께 잠가요.`,
       scene:S=>{
         const c=RANGE_CASES[S.rc], B=[], L=[];
         KEYS.forEach((k,i)=>{
           const b=part("dbengine4Row","k"+i,-160+i*160,30,{w:76,d:44,h:34,ktxt:"",vtxt:String(k),m:c.recs[i]?"bad":"white",lk:c.recs[i]?"X":0});
           B.push(b); L.push(under(b,"행 "+k,{tone:c.recs[i]?"bad":"mute"}));
         });
         const gx=[-245,-80,80,245], gn=["<10","(10,20)","(20,30)",">30"];
         gx.forEach((x,i)=>{
           const f=part("dbengine4Fence","f"+i,x,-45,{w:74,d:28,h:44,active:c.gaps[i]?1:0,m:"bad"});
           B.push(f); if(c.gaps[i]) L.push(above(f,"갭 "+gn[i],{tone:"bad"}));
         });
         return {B,L,V:[[-280,-70,0],[280,80,0]]};
       }},
      {n:"INSERT 막기",k:"직접 해보기",h:"잠긴 빈틈에 넣으려는 INSERT가 기다려요",
       b:`<p>T1이 <code>10 &lt; id &lt;= 20 FOR UPDATE</code>로 빈틈 <b>(10, 20)</b>과 행 20을 잠갔어요. T2가 새 행을 넣어 보세요.</p>`,
       c:S=>{
         const v=INS_VALS[S.iv], blk=v>10&&v<20;
         return ctl(picks("T2가 넣을 id","iv",INS_VALS.map(x=>"id="+x),S.iv))+`<p>${blk?`id=${v}는 잠긴 빈틈 (10, 20) 안이에요. <b>T2가 기다려요!</b>`:`id=${v}는 잠긴 범위 밖이에요. <b>기다리지 않고 바로 들어가요.</b>`}</p>`;
       },
       scene:S=>{
         const v=INS_VALS[S.iv], blk=v>10&&v<20;
         const ks=KEYS.map((k,i)=>part("dbengine4Row","k"+i,-160+i*160,40,{w:78,d:44,h:34,ktxt:"",vtxt:String(k),m:i===1?"bad":"white",lk:i===1?"X":0}));
         const f=part("dbengine4Fence","f1",-80,40,{w:74,d:30,h:44,active:1,m:"bad"});
         const tx=[-245,-80,-80,80,245][S.iv];
         const ins=part("pack","ins",tx,-115,{w:62,d:42,h:32,m:blk?"bad":"green",text:String(v),fs:16});
         return {B:[...ks,f,ins],L:[above(ins,blk?`id=${v} 막힘(대기)`:`id=${v} 통과!`,{tone:blk?"bad":"ok"}),under(f,"갭 잠금 (10,20)",{tone:"bad"}),under(ks[1],"행 20 잠금",{tone:"mute"})],W:[{p:[[tx,-86,12],[tx,blk?-6:18,12]],tone:blk?"cut":"road",arrow:1}],V:[[-280,-130,0],[280,90,0]]};
       }},
      {n:"팬텀 차단",k:"직접 해보기",h:"잠그는 읽기의 팬텀을 이렇게 막아요",
       b:`<p>InnoDB <b>REPEATABLE READ</b>에서도 일반 SELECT와 <b>FOR UPDATE</b>는 팬텀을 막는 방법이 달라요.</p>`,
       c:S=>ctl(picks("T1의 읽기 방식","phm",["일반 SELECT (스냅샷)","SELECT FOR UPDATE (잠금)"],S.phm))+`<p>${S.phm?"<b>다음 키 잠금</b>이 걸려 T2의 범위 INSERT가 T1 커밋까지 기다려요. 최신 데이터를 읽어도 팬텀이 안 생겨요.":"잠금이 없어 T2의 INSERT는 바로 들어가요. 대신 T1은 처음 <b>MVCC 스냅샷</b>을 봐서 새 줄이 안 보여요."}</p>`,
       scene:S=>{
         const t1=part("laptop","t1",-250,-65,{w:92,d:68,h:70,text:"T1"}), t2=part("laptop","t2",250,65,{w:92,d:68,h:70,ui:S.phm?"wait":"web",text:"T2"});
         const f=part("dbengine4Fence","f1",0,-15,{w:96,d:34,h:50,active:S.phm?1:0,m:"bad"});
         const sn=part("doc","sn",-70,95,{w:50,d:20,h:62,m:S.phm?"off":"sun"});
         return {B:[t1,f,sn,t2],L:[above(t1,S.phm?"잠그는 읽기":"스냅샷 읽기",{tone:"ok"}),above(f,S.phm?"다음 키 잠금 작동":"갭 잠금 없음",{tone:S.phm?"bad":"mute"}),under(sn,"MVCC 스냅샷",{tone:S.phm?"mute":"sun"}),under(t2,S.phm?"INSERT 대기":"INSERT 성공",{tone:S.phm?"bad":"ok"})],W:[{...link(t1,S.phm?f:sn,{at:-145}),flow:go2(1.5,"acc",1)},{...link(t2,f,{at:125}),tone:S.phm?"cut":"road",flow:S.phm?null:go2(1.5,"green",1)}]};
       }},
      {n:"인덱스 없으면",k:"직접 해보기",h:"인덱스가 없으면 표 전체를 잠가요",legend:SIM,
       b:`<p>WHERE 열에 인덱스가 없으면 InnoDB가 <b>모든 행을 훑으며</b> 행과 빈틈을 전부 잠가요.</p>`,
       c:S=>ctl(picks("WHERE 열 인덱스","idx",["없음(풀 스캔)","있음(1행)"],S.idx)+GAP+range("전체 행 수","rows",S.rows,100,5000,100,num(S.rows)+"행","100행","5,000행"))+`<p>${S.idx?"인덱스로 <b>1행</b>만 찾아 잠가요. 다른 작업이 안 막혀요.":`행 <b>${num(S.rows)}개</b>와 빈틈 <b>${num(S.rows+1)}곳</b>을 다 잠가 표 전체 INSERT가 멈춰요!`}</p>`,
       scene:S=>{
         const B=[], L=[];
         seq(5,i=>{
           const lk=!S.idx||i===2;
           const r=part("dbengine4Row","r"+i,-220+i*110,20,{w:84,d:42,h:32,ktxt:"",vtxt:"행"+(i+1),m:lk?"bad":"white",lk:lk?"X":0});
           B.push(r);
         });
         seq(4,i=>{ B.push(part("dbengine4Fence","g"+i,-165+i*110,-60,{w:64,d:26,h:40,active:S.idx?0:1,m:"bad"})); });
         L.push({id:"st",x:0,y:-60,z:48,dy:-26,text:S.idx?"1행만 잠금 (나머지 자유)":`${num(S.rows)}행 + 빈틈 전부 잠금!`,tone:S.idx?"ok":"bad"});
         return {B,L};
       }},
      {n:"엔진 비교",k:"직접 해보기",h:"PostgreSQL은 갭 잠금을 쓰지 않아요",
       b:`<p>두 엔진은 팬텀을 막는 방식이 달라요. 범위 조회 중 새 줄 INSERT를 비교해 봐요.</p>`,
       c:S=>ctl(picks("엔진·수준","eg",["InnoDB RR","PG RR","PG SSI"],S.eg))+`<p>${ENG_CMP[S.eg][3]}</p>`,
       r:`InnoDB RR은 미리 막아 대기가 늘고, PG SSI는 먼저 돌리고 충돌 시 재시도해요.`,
       scene:S=>{
         const isIn=S.eg===0, isSSI=S.eg===2;
         const d=part("db","db",-190,0,{m:isIn?"violet":"acc",text:isIn?"InnoDB":"PG",fs:16});
         const mid=isIn?part("dbengine4Fence","mid",10,0,{w:96,d:34,h:52,active:1,m:"bad"}):isSSI?part("monitor","mid",10,0,{icon:"eye",st:"busy"}):part("doc","mid",10,0,{w:58,d:22,h:70,m:"sun"});
         const ins=part("pack","ins",220,0,{w:60,d:44,h:34,m:isIn?"bad":"green",text:"INS",fs:15});
         return {B:[d,mid,ins],L:[under(d,ENG_CMP[S.eg][0]),above(mid,isIn?"갭 잠금 차단":isSSI?"SSI 충돌 감시":"MVCC 스냅샷",{tone:isIn?"bad":"sun"}),under(ins,isIn?"INSERT 대기":"INSERT 통과",{tone:isIn?"bad":"ok"})],W:[link(d,mid),{...link(ins,mid),tone:isIn?"cut":"road",flow:isIn?null:go2(1.5,"green",1)}]};
       }},
      {n:"RC에서는?",k:"직접 해보기",h:"READ COMMITTED에서는 빈틈을 거의 안 잠가요",
       b:`<p>InnoDB에서 격리 수준을 <b>READ COMMITTED</b>로 바꾸면 갭 잠금이 거의 사라져요. (외래 키·고유 키 검사 등 일부 예외, 버전·설정마다 달라요)</p>`,
       c:S=>ctl(picks("InnoDB 격리 수준","iso",["REPEATABLE READ (기본)","READ COMMITTED"],S.iso))+`<p>${S.iso?"행 20만 잠그고 (10, 20) 빈틈은 열어 둬요. id=15 INSERT가 안 막혀 동시성이 좋아지지만, 잠그는 읽기의 팬텀은 생길 수 있어요.":"(10, 20] 다음 키 잠금이 걸려 팬텀은 막지만, 범위 INSERT 대기와 교착 가능성이 높아져요."}</p>`,
       scene:S=>{
         const ks=KEYS.map((k,i)=>part("dbengine4Row","k"+i,-160+i*160,35,{w:80,d:44,h:34,ktxt:"",vtxt:String(k),m:i===1?"sun":"white",lk:i===1?"X":0}));
         const f=part("dbengine4Fence","f1",-80,35,{w:74,d:30,h:44,active:S.iso?0:1,m:"bad"});
         const ins=part("pack","ins",-80,-105,{w:60,d:42,h:32,m:S.iso?"green":"bad",text:"15",fs:16});
         return {B:[...ks,f,ins],L:[above(ins,S.iso?"빈틈 열림 → 통과!":"빈틈 잠김 → 대기!",{tone:S.iso?"ok":"bad"}),under(f,S.iso?"갭 잠금 해제":"갭 잠금 유지",{tone:S.iso?"ok":"bad"})],W:[{p:[[-80,-78,12],[-80,S.iso?12:-10,12]],tone:S.iso?"road":"cut",arrow:1}]};
       }}
    ]
  };
})();

/* ═════════ 5. 교착 탐지 ═════════ */
const DEADLK=(()=>{
  // 기다림 그래프 3가지: nodes T1..T4, edges [from, to]
  const GRAPHS=[
    {name:"상황 1",edges:[[0,1],[1,2],[2,3]],cyc:[],has:0,why:"T1→T2→T3→T4 한 줄로 기다릴 뿐이에요. T4가 끝나면 차례대로 풀려요."},
    {name:"상황 2",edges:[[0,1],[1,2],[2,0]],cyc:[0,1,2],has:1,why:"T1→T2→T3→T1로 닫힌 고리가 생겼어요! 셋 다 영영 못 움직여요."},
    {name:"상황 3",edges:[[0,1],[2,3],[3,2]],cyc:[2,3],has:1,why:"T1→T2는 괜찮지만, T3↔T4끼리 서로 기다리는 고리가 있어요!"}
  ];
  const LOG_PARTS=[
    ["1. 쥔 잠금","T1이 계좌 A 행에 X 잠금을 쥐고 있어요."],
    ["2. 기다린 잠금","T1이 계좌 B 행의 X 잠금을 요청하다 멈췄어요."],
    ["3. 충돌과 취소","T2가 B를 쥔 채 A를 요청해 고리가 닫혔고, 엔진이 T2를 취소했어요."]
  ];
  return {
    id:"deadlock-detect",title:"교착 탐지",sub:"서로 상대 잠금을 기다려 영영 멈추는 고리를 찾아 풀어요.",legend:EX,
    key:"교착 데드락 deadlock 기다림 그래프 wait-for graph 희생자 롤백 잠금 순서 재시도",
    init:()=>({step:0,ds:0,g:0,ga:-1,vic:1,ord:0,os:0,lg:0,tm:10,det:1}),
    enter:S=>{ S.ds=S.os=0; S.ga=-1; },
    changed:(S,k)=>{ if(k==="g") S.ga=-1; if(k==="ord") S.os=0; },
    goals:[["서로 기다리는 교착의 구조",0],["기다림 그래프에서 고리 찾기",2],["희생자 롤백과 잠금 순서 맞추기",3],["재시도와 교착 탐지 방식",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["T1","A 쥠 → B 대기",0],["T2","B 쥠 → A 대기",1]];
      if(s===1) return [["상태",["시작 전","T1이 A 잠금","T2가 B 잠금","T1이 B 대기","교착 발생!"][S.ds],S.ds===4?1:0]];
      if(s===2){ const ok=S.ga===GRAPHS[S.g].has; return [["그래프",GRAPHS[S.g].name,0],["판정",S.ga<0?"골라 보세요":ok?"정답!":"다시 봐요",ok?1:0]]; }
      if(s===3) return [["되돌릴 행 수",S.vic?"2행 (가벼움)":"120행 (무거움)",1]];
      if(s===4) return [["T2 순서",S.ord?"A → B (같음)":"B → A (반대)",0],["결과",S.os<3?"진행 중":S.ord?"모두 완료!":"교착 발생!",S.os===3?1:0]];
      if(s===5) return [["로그 항목",(S.lg+1)+" / 3",0],["대처","취소된 쪽 재시도",1]];
      return [["감지 시간",S.det?"약 1초 이내":S.tm+"초 대기",1]];
    },
    steps:[
      {n:"서로 기다림",k:"개념",h:"좁은 길에서 마주 본 두 사람이에요",
       b:`<p>좁은 복도에서 두 사람이 마주 보고 “먼저 비켜 주세요” 하며 둘 다 안 움직이는 상태가 <b>교착(Deadlock)</b>이에요.</p><p>sql 앱에서 본 교착의 기초를 이제 엔진 속 기다림 그래프로 들여다봐요.</p>`,
       r:`아무도 먼저 놓지 않으므로 가만두면 영원히 멈춰 있어요. 엔진이 직접 개입해 끊어 줘야 해요.`,
       scene:()=>{
         const t1=part("laptop","t1",-230,-95,{w:92,d:68,h:70,ui:"wait",text:"T1"}), t2=part("laptop","t2",-230,105,{w:92,d:68,h:70,ui:"wait",text:"T2"});
         const ra=part("dbengine4Row","ra",170,-95,{ktxt:"계좌 A",vtxt:"잠김",m:"sun",lk:"X"}), rb=part("dbengine4Row","rb",170,105,{ktxt:"계좌 B",vtxt:"잠김",m:"bad",lk:"X"});
         return {B:[t1,t2,ra,rb],L:[above(t1,"A 쥠 · B 대기",{tone:"bad"}),under(t2,"B 쥠 · A 대기",{tone:"bad"}),above(ra,"T1이 잠금",{tone:"sun"}),under(rb,"T2가 잠금",{tone:"sun"})],W:[{...link(t1,ra),flow:go2(1.6,"acc",1)},{...link(t2,rb),flow:go2(1.6,"acc",1)},{p:[[-170,-75,10],[100,85,10]],tone:"cut",arrow:1},{p:[[-170,85,10],[100,-75,10]],tone:"cut",arrow:1}]};
       }},
      {n:"교착 만들기",k:"직접 해보기",h:"서로 반대 순서로 잠가 보세요",
       b:`<p>T1은 A→B 순서, T2는 B→A 순서로 계좌를 잠가요. 한 단계씩 눌러 고리가 닫히는 순간을 보세요.</p>`,
       c:S=>ctl(picks("단계","ds",["0. 시작","1. T1: A 잠금","2. T2: B 잠금","3. T1: B 요청","4. T2: A 요청"],S.ds))+`<p>${["아직 아무도 잠그지 않았어요.","T1이 계좌 A에 X 잠금을 걸었어요.","T2가 계좌 B에 X 잠금을 걸었어요. 여기까진 문제없어요.","T1이 B를 요청했지만 T2가 쥐고 있어 기다려요.","T2마저 A를 요청했어요! <b>서로 기다리는 고리(교착)</b>가 완성됐어요."][S.ds]}</p>`,
       scene:S=>{
         const dead=S.ds===4;
         const t1=part("laptop","t1",-230,-90,{w:92,d:68,h:70,ui:dead?"err":S.ds===3?"wait":"web",text:"T1"});
         const t2=part("laptop","t2",-230,100,{w:92,d:68,h:70,ui:dead?"err":"web",text:"T2"});
         const ra=part("dbengine4Row","ra",170,-90,{ktxt:"계좌 A",vtxt:S.ds>=1?"T1 쥠":"자유",m:dead?"bad":S.ds>=1?"sun":"white",lk:S.ds>=1?"X":0});
         const rb=part("dbengine4Row","rb",170,100,{ktxt:"계좌 B",vtxt:S.ds>=2?"T2 쥠":"자유",m:dead?"bad":S.ds>=2?"sun":"white",lk:S.ds>=2?"X":0});
         const W=[];
         if(S.ds>=1) W.push({...link(t1,ra),flow:dead?null:go2(1.5,"acc",1)});
         if(S.ds>=2) W.push({...link(t2,rb),flow:dead?null:go2(1.5,"acc",1)});
         if(S.ds>=3) W.push({p:[[-170,-70,10],[100,80,10]],tone:"cut",arrow:1});
         if(S.ds>=4) W.push({p:[[-170,80,10],[100,-70,10]],tone:"cut",arrow:1});
         return {B:[t1,t2,ra,rb],L:[above(t1,dead?"교착!":S.ds===3?"B 대기 중":"T1",{tone:dead?"bad":S.ds===3?"sun":"mute"}),under(t2,dead?"교착!":"T2",{tone:dead?"bad":"mute"}),above(ra,"계좌 A",{tone:"mute"}),under(rb,"계좌 B",{tone:"mute"})],W};
       }},
      {n:"고리 찾기",k:"직접 해보기",h:"기다림 그래프에서 고리를 찾아요",
       b:`<p>엔진은 ‘누가 누구를 기다리는지’ 화살표로 그린 <b>기다림 그래프</b>를 살펴요. 고리가 있으면 교착이에요.</p>`,
       c:S=>{
         const g=GRAPHS[S.g], ok=S.ga===g.has;
         return ctl(picks("그래프 고르기","g",GRAPHS.map(x=>x.name),S.g)+GAP+picks("교착인가요?","ga",["교착 아님 (줄 서기)","교착 있음 (고리!)"],S.ga))+`<p>${S.ga<0?"화살표를 따라가며 제자리로 돌아오는 고리가 있는지 보세요.":`<b>${ok?"맞아요!":"다시 따라가 봐요."}</b> ${g.why}`}</p>`;
       },
       scene:S=>{
         const g=GRAPHS[S.g], pos=[[-190,-105],[190,-105],[190,105],[-190,105]];
         const B=pos.map(([x,y],i)=>{
           const inC=S.ga>=0&&g.cyc.includes(i);
           return part("server","n"+i,x,y,{w:68,d:58,h:66,n:2,m:inC?"bad":"acc",st:inC?"bad":"ok"});
         });
         const W=g.edges.map(([a,b])=>{
           const inC=S.ga>=0&&g.cyc.includes(a)&&g.cyc.includes(b);
           const [x1,y1]=pos[a], [x2,y2]=pos[b], dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy)||1;
           const ux=dx/len, uy=dy/len, ox=-uy*10, oy=ux*10;
           return {p:[[x1+ux*54+ox,y1+uy*46+oy,14],[x2-ux*54+ox,y2-uy*46+oy,14]],tone:inC?"bad":"sun",arrow:1,over:1};
         });
         return {B,W,L:B.map((b,i)=>(i<2?above:under)(b,"T"+(i+1),{tone:S.ga>=0&&g.cyc.includes(i)?"bad":"mute"}))};
       }},
      {n:"희생자 고르기",k:"직접 해보기",h:"엔진이 한쪽을 골라 취소해요",
       b:`<p>고리를 찾으면 한 트랜잭션을 <b>희생자</b>로 골라 롤백해요. 어느 쪽이 덜 아까울까요?</p>`,
       c:S=>ctl(picks("누구를 취소할까요?","vic",["T1 (120행)","T2 (2행)"],S.vic))+`<p>${S.vic?"<b>좋은 선택이에요!</b> 수정량이 적은 T2를 되돌리면 비용이 작고 T1도 바로 끝나요.":"T1은 120행을 되돌려야 해 오래 걸려요. 보통 작업량이 적은 쪽을 취소해요."}</p>`,
       r:`InnoDB는 주로 undo 양이 적은 쪽을, PG는 감지한 프로세스의 트랜잭션을 취소해요.`,
       scene:S=>{
         const b1=part("bar","b1",-160,0,{w:72,d:62,h:150,m:S.vic===0?"bad":"green",grow:1}), b2=part("bar","b2",160,0,{w:72,d:62,h:24,m:S.vic===1?"bad":"green",grow:1});
         const br=part("breaker","br",0,0,{open:1});
         return {B:[b1,br,b2],L:[above(b1,`T1: 120행 (${S.vic===0?"취소":"계속"})`,{tone:S.vic===0?"bad":"ok"}),under(br,"고리 끊기"),above(b2,`T2: 2행 (${S.vic===1?"취소":"계속"})`,{tone:S.vic===1?"bad":"ok"})],V:[[-160,0,185]]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"같은 순서로 잠그면 고리가 안 생겨요",
       b:`<p>교착을 막는 가장 쉬운 규칙은 <b>항상 같은 순서(작은 번호부터)</b>로 잠그는 거예요. T2의 순서를 바꿔 돌려 보세요.</p>`,
       c:S=>ctl(picks("T2의 잠금 순서","ord",["B → A (반대)","A → B (T1과 같음)"],S.ord)+GAP+picks("진행","os",["1. 시작","2. 첫 잠금","3. 다음 요청","4. 결과"],S.os))+`<p>${S.ord?["둘 다 A→B 순서로 잠가요.","T1이 A를 잡고, T2도 A 앞에서 잠깐 줄 서요.","T1이 B까지 잡고 바로 커밋해 두 잠금을 풀어요.","T2가 이어서 A→B를 차례로 처리해요. <b>교착이 절대 안 생겨요!</b>"][S.os]:["T1은 A→B, T2는 B→A로 서로 엇갈려요.","T1이 A, T2가 B를 각자 잡아요.","T1이 B를, T2가 A를 요청해 마주 서요.","<b>교착 발생!</b> 한쪽이 취소돼요."][S.os]}</p>`,
       scene:S=>{
         const dead=!S.ord&&S.os>=2;
         const t1=part("laptop","t1",-240,-85,{w:90,d:66,h:68,ui:dead?"err":"web",text:"T1:A→B"});
         const t2=part("laptop","t2",-240,95,{w:90,d:66,h:68,ui:dead?"err":S.ord&&S.os===1?"wait":"web",text:S.ord?"T2:A→B":"T2:B→A"});
         const ra=part("dbengine4Row","ra",150,-85,{ktxt:"계좌 A",vtxt:S.ord&&S.os===3?"완료":"A",m:dead?"bad":S.ord&&S.os===3?"green":"sun",lk:S.os===1||S.os===2?"X":0});
         const rb=part("dbengine4Row","rb",150,95,{ktxt:"계좌 B",vtxt:S.ord&&S.os===3?"완료":"B",m:dead?"bad":S.ord&&S.os===3?"green":"white",lk:(!S.ord&&S.os>=1)||(S.ord&&S.os===2)?"X":0});
         return {B:[t1,t2,ra,rb],L:[above(t1,S.ord&&S.os>=2?"T1 완료":"T1 진행",{tone:dead?"bad":"ok"}),under(t2,dead?"교착!":S.ord&&S.os===1?"A 앞 줄 서기":S.ord&&S.os===3?"T2도 완료!":"T2 진행",{tone:dead?"bad":S.ord&&S.os===3?"ok":"sun"}),above(ra,"작은 번호 A",{tone:"mute"}),under(rb,"큰 번호 B",{tone:"mute"})],W:[link(t1,ra),S.ord?link(t2,ra,{at:-55}):link(t2,rb)]};
       }},
      {n:"재시도와 기록",k:"직접 해보기",h:"취소된 쪽은 다시 시도하고 기록을 봐요",
       b:`<p>취소되면 앱은 잠시 뒤 <b>재시도</b>해요. 엔진이 남긴 교착 기록에서 엇갈린 순서를 찾아요.</p>`,
       c:S=>ctl(picks("교착 기록 읽기","lg",LOG_PARTS.map(x=>x[0]),S.lg))+`<p>${LOG_PARTS[S.lg][1]} 기록에서 순서를 찾아 통일하면 재발을 막아요.</p>`,
       r:`MySQL은 SHOW ENGINE INNODB STATUS, PG는 서버 로그에 두 쿼리와 잠금을 남겨요.`,
       scene:S=>{
         const mon=part("monitor","log",-210,0,{icon:"doc",st:S.lg===2?"bad":"ok"}), t1=part("laptop","t1",40,-95,{w:90,d:66,h:68,text:"T1"}), t2=part("laptop","t2",40,105,{w:90,d:66,h:68,ui:S.lg===2?"err":"web",text:"T2"});
         const lk=part("dbengine4Lock","lk",255,0,{m:S.lg===0?"sun":"bad",sym:"X"});
         return {B:[mon,t1,t2,lk],L:[under(mon,"교착 로그"),above(t1,S.lg===0?"A 보유":S.lg===1?"B 요청 대기":"계속 진행",{tone:S.lg===0?"sun":S.lg===1?"bad":"ok"}),under(t2,S.lg===2?"희생자→재시도":"B 보유·A 요청",{tone:S.lg===2?"bad":"mute"}),above(lk,S.lg===0?"계좌 A X락":"충돌 잠금",{tone:"sun"})],W:[link(mon,t1,{at:-85}),link(mon,t2,{at:-85}),{...link(S.lg===2?t2:t1,lk,{at:150}),tone:S.lg===0?"road":"cut"}]};
       }},
      {n:"탐지 vs 대기",k:"직접 해보기",h:"바로 찾을까, 시간 제한으로 끊을까?",legend:SIM,
       b:`<p><b>대기 제한</b>만 쓰면 교착이 나도 제한 시간 내내 두 연결이 멈춰요.</p>`,
       c:S=>ctl(picks("방식","det",["제한만 사용","교착 탐지"],S.det)+GAP+range("대기 제한","tm",S.tm,1,30,1,S.tm+"초","1초","30초"))+`<p>${S.det?"보통 즉시~1초 안에 고리를 찾아 바로 풀어요.":`교착이 나도 <b>${S.tm}초</b> 멈춰요. 너무 줄이면 정상 대기도 끊겨요.`}</p>`,
       r:`PostgreSQL은 보통 1초 뒤 그래프를 검사해요(버전·설정마다 달라요).`,
       scene:S=>{
         const sec=S.det?1:S.tm;
         const ck=part("clock","ck",-170,0,{t:Math.min(.98,sec/30),st:sec>5?"bad":"ok"});
         const b1=part("bar","b1",40,0,{w:72,d:62,h:Math.max(12,sec*5.5),m:sec>5?"bad":"green",grow:1});
         const b2=part("bar","b2",210,0,{w:72,d:62,h:S.det?16:Math.max(12,(31-S.tm)*4),m:S.det?"acc":"sun",grow:1});
         return {B:[ck,b1,b2],L:[under(ck,S.det?"교착 탐지":"타임아웃만"),above(b1,`멈춘 시간 ${sec}초`,{tone:sec>5?"bad":"ok"}),above(b2,S.det?"오탐 없음":"정상 대기 끊김 위험",{tone:S.det?"ok":"sun"})],V:[[40,0,190]]};
       }}
    ]
  };
})();

/* ═════════ 6. 언제 무엇을 기다리나 ═════════ */
const WAITWHAT=(()=>{
  const WAITS=[
    {ev:"Lock: tuple (행 잠금)",cause:0,txt:"다른 트랜잭션이 같은 행을 고치고 커밋할 때까지 기다려요."},
    {ev:"Lock: relation (테이블 잠금)",cause:1,txt:"ALTER TABLE 같은 구조 변경이 테이블 잠금을 쥐고 있어요."},
    {ev:"IO: DataFileRead (디스크 읽기)",cause:2,txt:"버퍼 풀에 찾는 페이지가 없어 디스크에서 읽어 오는 중이에요."},
    {ev:"IO: WALSync (로그 동기화)",cause:3,txt:"커밋을 확정하려고 로그를 디스크에 내리는 중이에요."}
  ];
  const CAUSES=["행 잠금","테이블 잠금","버퍼 미스","로그 쓰기"];
  const TIMINGS=[
    ["버퍼 풀 적중",.01,"green"],
    ["SSD 페이지 읽기",.2,"acc"],
    ["WAL 디스크 쓰기",2,"sun"],
    ["짧은 행 잠금",25,"violet"],
    ["긴 트랜잭션 대기",5000,"bad"]
  ];
  const PATH=[
    ["1. B+트리 찾기","1장: 뿌리→가지→잎을 따라 id=42 행 위치를 찾아요."],
    ["2. 버퍼 풀 확인","2장: 메모리에 있으면 적중, 없으면 디스크에서 읽어 더티로 바꿔요."],
    ["3. 행 잠금 획득","4장: id=42에 배타 잠금(X)을 걸어 다른 쓰기와 충돌을 막아요."],
    ["4. MVCC 버전 기록","3장: 새 버전(PG)이나 undo(InnoDB)를 남겨 일반 읽기를 안 막아요."],
    ["5. WAL 쓰기와 커밋","2장·4장: 로그를 디스크에 내린 뒤 커밋하고 잠금을 풀어요."]
  ];
  const DIAG=[
    ["버퍼 적중률 60%, 디스크 읽기 폭증","버퍼 풀 크기를 늘리거나 불필요한 풀 스캔을 인덱스로 줄여요. (1·2장)",0],
    ["UPDATE가 많은 표가 점점 커지고 느려짐","오래 열린 트랜잭션을 정리하고 VACUUM·purge가 돌게 해요. (3장)",1],
    ["같은 주문 행에서 대기 줄이 길게 쌓임","트랜잭션을 짧게 줄이고 외부 호출을 밖으로 빼요. (4장)",2],
    ["교착 오류가 자꾸 나고 INSERT가 멈춤","잠금 순서를 통일하고 인덱스를 확인해 갭 범위를 줄여요. (4장)",3]
  ];
  return {
    id:"what-waits",title:"언제 무엇을 기다리나",sub:"쿼리가 느릴 때 잠금 때문인지, 디스크 때문인지 가려내요.",legend:SIM,
    key:"대기 이벤트 행 잠금 테이블 잠금 디스크 읽기 WAL 커밋 연쇄 대기 총정리",
    init:()=>({step:0,wi:0,wa:-1,lt:5,rps:15,ti:4,ps:0,dg:0}),
    enter:S=>{ S.wa=-1; S.ps=0; },
    changed:(S,k)=>{ if(k==="wi") S.wa=-1; },
    goals:[["기다림의 다섯 가지 종류",0],["대기 목록에서 원인 가려내기",1],["긴 트랜잭션의 연쇄 막힘",2],["요청 한 번의 엔진 속 여정",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["기다림 종류","5가지",0],["먼저 볼 것","대기 이벤트",1]];
      if(s===1){ const ok=S.wa===WAITS[S.wi].cause; return [["대기 기록",CAUSES[WAITS[S.wi].cause].slice(0,2)+"?",0],["판정",S.wa<0?"골라 보세요":ok?"정답!":"다시 봐요",ok?1:0]]; }
      if(s===2) return [["막힌 쿼리",num(S.lt*S.rps)+"개",1],["최대 대기",S.lt+"초",1]];
      if(s===3){ const [nm,v]=TIMINGS[S.ti]; return [[nm,ms(v),1],["버퍼 적중 대비",num(v/.01)+"배",0]]; }
      if(s===4) return [["여정 단계",(S.ps+1)+" / 5",1],["현재",PATH[S.ps][0].slice(3),0]];
      if(s===5) return [["증상",(S.dg+1)+" / 4",0],["관련 장",["1·2장","3장","4장","4장"][S.dg],1]];
      return [["4장 완료!","총 24레슨",1],["다음","요약표 · 연습",0]];
    },
    steps:[
      {n:"다섯 기다림",k:"개념",h:"느린 까닭은 잠금만이 아니에요",legend:EX,
       b:`<p>식당 음식이 늦을 때 자리가 없거나, 재료가 창고에 있거나, 계산대가 밀릴 수 있어요. DB 쿼리가 멈춰 서는 까닭도 다섯 갈래예요.</p><p><b>행 잠금·테이블 잠금·디스크 읽기·로그 쓰기·커밋 대기</b>를 구분해야 맞게 고쳐요.</p>`,
       scene:()=>{
         const d=part("db","db",0,0,{m:"violet"});
         const items=[
           [part("dbengine4Lock","w0",-220,-105,{m:"bad",sym:"X"}),"행 잠금",1],
           [part("safe","w1",220,-105,{w:62,d:54,h:62,m:"sun"}),"테이블 잠금",1],
           [part("drawers","w2",-235,105,{w:84,d:48,h:76,r:3,c:3}),"디스크 읽기",0],
           [part("doc","w3",0,145,{w:46,d:20,h:58,m:"acc"}),"로그 쓰기",0],
           [part("clock","w4",225,105,{w:64,d:64,h:74,t:.35}),"커밋 대기",0]
         ];
         return {B:[d,...items.map(x=>x[0])],L:[above(d,"엔진",{tone:"mute"}),...items.map(([b,t,up])=>(up?above:under)(b,t,{tone:"mute"}))],W:items.map(([b])=>link(d,b))};
       }},
      {n:"원인 찾기",k:"직접 해보기",h:"대기 목록을 보고 범인을 찾아요",legend:EX,
       b:`<p>엔진이 보여 주는 <b>대기 이벤트</b>를 보고 원인을 골라 보세요.</p>`,
       c:S=>{
         const w=WAITS[S.wi], ok=S.wa===w.cause;
         return ctl(picks("대기 기록","wi",["1번","2번","3번","4번"],S.wi)+GAP+picks("원인","wa",CAUSES,S.wa))+`<p><code>${w.ev}</code>${S.wa<0?"":`<br><b>${ok?"맞아요!":"다시 봐요."}</b> ${ok?w.txt:"Lock과 IO 낱말을 힌트로 봐요."}`}</p>`;
       },
       scene:S=>{
         const w=WAITS[S.wi], ok=S.wa===w.cause;
         const mon=part("monitor","mon",-230,0,{icon:"search",st:S.wa<0?"ok":ok?"ok":"bad"});
         const B=[
           part("dbengine4Lock","c0",70,-125,{w:52,d:40,h:62,m:S.wa===0?(ok?"green":"bad"):"steel",sym:"X"}),
           part("safe","c1",230,-45,{w:58,d:50,h:58,m:S.wa===1?(ok?"green":"bad"):"steel"}),
           part("drawers","c2",70,55,{w:76,d:44,h:68,r:3,c:3,m:S.wa===2?(ok?"green":"bad"):"card"}),
           part("doc","c3",230,120,{w:46,d:20,h:58,m:S.wa===3?(ok?"green":"bad"):"white"})
         ];
         return {B:[mon,...B],L:[under(mon,"대기 목록"),...B.map((b,i)=>(i<2?above:under)(b,CAUSES[i],{tone:S.wa===i?(ok?"ok":"bad"):"mute"}))],W:B.map((b,i)=>({...link(mon,b,{at:-75}),tone:S.wa===i?(ok?"road":"cut"):"road",flow:S.wa===i&&ok?go2(1.4,"green",1):null}))};
       }},
      {n:"연쇄 막힘",k:"직접 해보기",h:"긴 트랜잭션 하나가 줄줄이 세워요",
       b:`<p>긴 읽기(T1) 뒤에 <b>ALTER TABLE(T2)</b>이 테이블 잠금을 기다리면, 뒤따르는 일반 조회도 전부 서요.</p>`,
       c:S=>ctl(range("T1 실행 시간","lt",S.lt,1,10,1,S.lt+"초","1초","10초")+range("초당 일반 쿼리","rps",S.rps,5,30,5,S.rps+"개","5개","30개"))+`<p><b>${num(S.lt*S.rps)}개</b>의 일반 쿼리가 줄줄이 멈춰요. 구조 변경엔 꼭 대기 시간 제한(lock timeout)을 걸어요.</p>`,
       scene:S=>{
         const t1=part("clock","t1",-260,0,{t:S.lt/10,st:"bad"}), t2=part("dbengine4Lock","t2",-85,0,{m:"bad",sym:"DDL",fs:14});
         const n=Math.min(8,Math.max(2,Math.ceil(S.lt*S.rps/30)));
         const qs=seq(n,i=>part("pack","q"+i,45+(i%4)*58,-45+Math.floor(i/4)*85,{w:44,d:36,h:28,m:"sun",delay:i*25}));
         return {B:[t1,t2,...qs],L:[under(t1,`긴 트랜잭션 (${S.lt}초)`,{tone:"bad"}),above(t2,"ALTER 대기",{tone:"bad"}),{id:"ql",x:140,y:85,z:0,dy:36,text:`막힌 쿼리 ${num(S.lt*S.rps)}개`,tone:"bad"}],W:[{...link(t1,t2),tone:"cut"},{p:[[-42,0,10],[18,0,10]],tone:"cut"}]};
       }},
      {n:"기다림 크기",k:"직접 해보기",h:"어느 기다림이 가장 오래 걸릴까요?",legend:"막대 높이는 한 칸에 10배씩 커지는 눈금이에요. 장비마다 달라 자릿수만 봐요.",
       b:`<p>디스크 읽기보다 <b>잠금 대기</b>가 수백~수천 배 더 길 수 있어요. 다섯 가지 기다림의 자릿수를 비교해 보세요.</p>`,
       c:S=>{
         const [nm,v]=TIMINGS[S.ti];
         return ctl(picks("기다림 고르기","ti",["버퍼 적중","SSD 읽기","WAL 쓰기","행 잠금","긴 대기"],S.ti))+`<p><b>${nm}</b>은 대략 <b>${ms(v)}</b>예요. 메모리 버퍼 적중(0.01ms)보다 약 <b>${num(v/.01)}배</b> 길어요.</p>`;
       },
       scene:S=>{
         const B=TIMINGS.map(([nm,v,m],i)=>part("bar","t"+i,-230+i*115,0,{w:62,d:54,h:Math.max(12,(Math.log10(v)+2.4)*30),m:i===S.ti?"sun":m,grow:1,delay:i*35}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${["버퍼","SSD","WAL","행잠금","긴대기"][i]} ${ms(TIMINGS[i][1])}`,{tone:i===S.ti?"sun":"mute"})),V:[[230,0,210]]};
       }},
      {n:"요청의 여정",k:"직접 해보기",h:"UPDATE 한 번이 엔진 속을 지나는 길",legend:EX,
       b:`<p>1장부터 4장까지 배운 부품이 <b>UPDATE 한 번</b>에 모두 함께 움직여요. 1~5단계를 눌러 따라가 보세요.</p>`,
       c:S=>ctl(picks("실행 순서","ps",["1.트리","2.버퍼","3.잠금","4.MVCC","5.WAL"],S.ps))+`<p><b>${PATH[S.ps][0]}</b><br>${PATH[S.ps][1]}</p>`,
       scene:S=>{
         const ps=[
           part("drawers","p0",-270,0,{w:76,d:44,h:76,r:3,c:2,m:S.ps===0?"sun":"card",open:S.ps===0?2:-1}),
           part("chip","p1",-135,0,{w:74,d:74,h:28,m:S.ps===1?"sun":"acc",text:"BUF",fs:15}),
           part("dbengine4Lock","p2",0,0,{w:54,d:42,h:66,m:S.ps===2?"bad":S.ps===4?"green":"steel",sym:"X",open:S.ps===4?1:0}),
           part("dbengine4Row","p3",135,0,{w:84,d:42,h:32,ktxt:"v2",vtxt:"MVCC",m:S.ps===3?"sun":"white"}),
           part("doc","p4",270,0,{w:48,d:22,h:62,m:S.ps===4?"green":"white"})
         ];
         const nm=["B+트리","버퍼 풀","행 잠금","MVCC","WAL·커밋"];
         return {B:ps,L:ps.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:i===S.ps?"sun":"mute"})),W:seq(4,i=>({...link(ps[i],ps[i+1]),flow:i===S.ps-1||i===S.ps?go2(1.2,"sun",1):null}))};
       }},
      {n:"문제 진단",k:"직접 해보기",h:"증상을 보고 엔진 속 어디를 고칠까요?",legend:EX,
       b:`<p>실무에서 자주 만나는 네 가지 증상이에요. 어느 장의 원리가 열쇠인지 확인해 보세요.</p>`,
       c:S=>ctl(picks("증상 고르기","dg",["1. 디스크 폭증","2. 표 부풀림","3. 행 대기 줄","4. 교착 반복"],S.dg))+`<p><b>${DIAG[S.dg][0]}</b><br>→ ${DIAG[S.dg][1]}</p>`,
       scene:S=>{
         const B=[
           part("chip","d0",-210,0,{w:82,d:82,m:S.dg===0?"bad":"acc",text:"BUF",fs:16}),
           part("bucket","d1",-70,0,{w:76,d:76,h:92,n:S.dg===1?9:3,max:10}),
           part("dbengine4Lock","d2",75,0,{w:58,d:44,h:70,m:S.dg===2?"bad":"sun",sym:"X"}),
           part("dbengine4Fence","d3",215,0,{w:86,d:34,h:48,active:S.dg===3?1:0,m:"bad"})
         ];
         const nm=["버퍼·인덱스","VACUUM·purge","짧은 트랜잭션","순서·갭 범위"];
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:i===S.dg?"bad":"mute"}))};
       }},
      {n:"다음 여정",k:"개념",h:"이제 쿼리 최적화와 운영으로 이어가요",legend:EX,
       b:`<p>페이지·B+트리, 버퍼 풀·WAL, MVCC·청소, 격리·잠금까지 데이터베이스 엔진 속 네 기둥을 모두 살펴봤어요.</p><p>이제 위쪽 <b>요약표</b>와 <b>연습</b>으로 다지고, 다음 앱(쿼리 최적화와 실행·데이터베이스 운영과 확장)으로 이어가 보세요.</p>`,
       r:`엔진 속 원리를 알고 나면 실행 계획(EXPLAIN)과 복제·백업 설계도 훨씬 또렷하게 보여요.`,
       scene:()=>{
         const cs=[
           part("drawers","c0",-230,45,{w:78,d:46,h:78,r:3,c:2,m:"card"}),
           part("chip","c1",-80,45,{w:78,d:78,h:30,m:"acc",text:"WAL",fs:15}),
           part("dbengine4Row","c2",80,45,{w:92,d:44,h:34,ktxt:"MVCC",vtxt:"청소",m:"green"}),
           part("dbengine4Lock","c3",230,45,{w:58,d:44,h:70,m:"sun",sym:"X"})
         ];
         const next1=part("monitor","n1",-115,-125,{w:104,d:50,h:92,icon:"search"}), next2=part("server","n2",115,-125,{w:72,d:60,h:90,m:"violet",icon:"globe"});
         return {B:[...cs,next1,next2],L:[under(cs[0],"1장 페이지·트리"),under(cs[1],"2장 버퍼·로그"),under(cs[2],"3장 MVCC·청소"),under(cs[3],"4장 격리·잠금"),above(next1,"쿼리 최적화",{tone:"sun"}),above(next2,"운영과 확장",{tone:"sun"})],W:[link(cs[1],next1,{at:-95}),link(cs[2],next2,{at:95})]};
       }}
    ]
  };
})();
