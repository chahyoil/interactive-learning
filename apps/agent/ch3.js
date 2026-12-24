"use strict";
/* ═════════ 3장 끝까지 해내기 ═════════ */

/* ───────── 3장 전용 부품 (최대 3개, agent3 접두) ───────── */
ART.agent3Board=(w,d,h,o)=>{
  const m=mat(o,"card"), rows=o.rows||["ok","ok","wait","wait"], n=Math.min(5,rows.length);
  let s=cube(0,0,0,w,d,h,m)+cube(w*.28,d*.15,h-3,w*.44,d*.75,10,MAT.steel)+onF(w*.34,h-1,w*.32,6,d,"#7a8a9e");
  s+=onF(w*.08,h*.06,w*.84,h*.84,d,"#fbfdff",'class="k"')+onF(w*.14,h*.79,w*.48,h*.06,d,"var(--acc)");
  const g=h*.62/Math.max(3,n), C={ok:"#55a66d",bad:"#e05a47",busy:"#eeb04a",wait:"#d4dce6"};
  rows.slice(0,5).forEach((r,i)=>{
    const rz=h*.74-(i+1)*g+g*.16, rh=g*.64;
    s+=onF(w*.14,rz,w*.14,rh,d,C[r]||C.wait)+onF(w*.33,rz+rh*.26,w*(i%2?.46:.38),rh*.48,d,r==="bad"?"#e8a89d":r==="ok"?"#6f829a":"#cfd8e3");
    if(r==="ok") s+=ico("check","F",w*.21,d,rz+rh*.5,Math.min(w*.13,rh*.92),"#fff",2.8);
    if(r==="bad") s+=ico("x","F",w*.21,d,rz+rh*.5,Math.min(w*.12,rh*.86),"#fff",2.8);
  });
  if(o.badge==="ok") s+=ico("check","F",w*.78,d,h*.82,16,"#3b8152",3);
  if(o.badge==="bad") s+=ico("x","F",w*.78,d,h*.82,15,"#d94b38",3);
  if(o.badge==="busy") s+=ico("clock","F",w*.78,d,h*.82,16,"#cf8a24",2.6);
  return s;
};
SIZE.agent3Board=[104,24,122];

ART.agent3Meter=(w,d,h,o)=>{
  const m=mat(o,"steel"), st=o.st||"ok", v=Math.max(0,Math.min(1,o.lvl??.35));
  let s=cube(0,0,0,w,d,h,m)+cyl(w*.5,d*.5,h,9,8,st==="bad"?MAT.bad:st==="busy"?MAT.sun:MAT.green);
  s+=onF(w*.08,h*.36,w*.84,h*.55,d,"#fbfdff",'class="k"');
  const cx=w*.5, cz=h*.46, rx=w*.33, rz=h*.35;
  const arc=(a,b,k)=>seq(k,i=>{ const t=a+(b-a)*i/(k-1); return [cx+Math.cos(Math.PI*(1-t))*rx,d,cz+Math.sin(Math.PI*(1-t))*rz]; });
  s+=line(arc(0,.55,9),"#55a66d",4.2)+line(arc(.55,.82,6),"#eeb04a",4.2)+line(arc(.82,1,5),"#e05a47",4.2);
  const tip=[cx+Math.cos(Math.PI*(1-v))*rx*.82,d,cz+Math.sin(Math.PI*(1-v))*rz*.82];
  s+=line([[cx,d,cz],tip],"#23211d",2.8);
  const [hx,hy]=P(cx,d,cz);
  s+=`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4" style="fill:#23211d"/>`;
  s+=onF(w*.10,h*.10,w*.80,h*.20,d,"#16203a",'class="k"');
  if(o.read) s+=word(o.read,"F",w*.5,d,h*.20,o.fs||14,st==="bad"?"#ff8a78":"#7ef0a6",1);
  return s;
};
SIZE.agent3Meter=[104,46,110];

ART.agent3Map=(w,d,h,o)=>{
  const m=mat(o,"navy"), blk=o.blocked||[], pk=o.pick??-1;
  let s=cube(w*.14,d*.35,0,9,d*.3,h*.20,MAT.steel)+cube(w*.77,d*.35,0,9,d*.3,h*.20,MAT.steel);
  s+=cube(0,0,h*.18,w,d,h*.82,m)+onF(w*.06,h*.24,w*.88,h*.70,d,"#f6f1e3",'class="k"');
  const zs=[h*.79,h*.59,h*.39], fx=w*.40, fy=h*.59;
  zs.forEach((tz,i)=>{
    const isB=blk.includes(i), isP=pk===i, pts3=[[fx,d,fy],[w*.58,d,tz],[w*.82,d,tz]];
    const col=isB?"#d94b38":isP?"#3b8152":"#9aa6b5", sw=isP||isB?3.6:2.2;
    s+=line(pts3,col,sw,isB?'stroke-dasharray="4 4"':"");
    if(isB) s+=ico("x","F",w*.84,d,tz,14,"#d94b38",3);
    else if(isP) s+=ico("check","F",w*.84,d,tz,15,"#3b8152",3);
  });
  s+=line([[w*.14,d,fy],[fx,d,fy]],o.loop?"#d94b38":"var(--acc)",3.6);
  const [sx,sy]=P(w*.14,d,fy);
  s+=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4.2" style="fill:var(--acc)"/>`;
  if(o.loop) s+=ico("loop","F",w*.48,d,fy,34,"#d94b38",3);
  return s;
};
SIZE.agent3Map=[124,34,114];

/* ───────── 기존 KEEP["plan"] 6단계 → 8단계 ───────── */
{
  const bx=(id,x,y,t,o={})=>{ const w=o.w||Math.max(70,Math.ceil(textW(t,o.fs||19))+28), d=o.d||58; return {id,z:0,h:42,face:t,fs:19,...o,w,d,x:x-w/2,y:y-d/2}; };
  const ln=(a,b,tone="solid",o={})=>({from:a.id,to:b.id,tone,arrow:1,...o});
  const ORDS=[
    {lbl:"번호→꽂기→갱신",items:["목록 확인","번호 붙이기","서가 꽂기","목록판 갱신"],bad:-1,msg:"앞일이 끝나야 다음 일을 해요. 네 조각이 막힘없이 이어져요."},
    {lbl:"꽂기→번호→갱신",items:["목록 확인","서가 꽂기","번호 붙이기","목록판 갱신"],bad:1,msg:"번호 없이 먼저 꽂았어요. 다시 꺼내 번호를 붙여야 해요."},
    {lbl:"갱신→번호→꽂기",items:["목록 확인","목록판 갱신","번호 붙이기","서가 꽂기"],bad:1,msg:"꽂기도 전에 목록판부터 고쳐 손님이 빈 칸을 찾게 돼요."}
  ];
  const EV=[
    {name:"작은 오타",best:0,why:"목표와 순서는 그대로예요. 오타만 고치고 이어 가면 돼요."},
    {name:"서가 꽉 참",best:1,why:"앞 결과는 살리고, 남은 배치 계획만 옆 서가로 바꿔요."},
    {name:"기준 바뀜",best:2,why:"목표 기준이 달라졌어요. 새 계획표를 사람에게 먼저 보여요."}
  ];
  const ACTK=["오타만","남은 계획","사람께"];
  more(KEEP["plan"],{
    init:{chunk:1,ord:0,ev:0,actk:0},
    goals:[["큰 일 쪼개고 줄 세우기",0],["계획 보이기와 고치기",1]],
    steps:[
      {n:"조각과 순서",k:"직접 해보기",h:"큰 일을 쪼개고 줄 세워요",legend:EX,
       b:`<p>‘새 책 50권 정리’는 한 덩어리로 맡기면 끝을 재기 어려워요. <b>작은 조각</b>으로 나누고 앞일이 먼저 오게 줄 세워요.</p>`,
       c:S=>ctl(picks("나누기","chunk",["통째로 1덩이","4조각으로"],S.chunk)+(S.chunk?picks("순서 정하기","ord",ORDS.map(o=>o.lbl),S.ord):""))+`<p>${!S.chunk?"한 덩어리라 어디서 막혔는지 안 보여요. 4조각으로 나눠 보세요.":ORDS[S.ord].msg}</p>`,
       hud:S=>[["조각 수",S.chunk?"4조각":"1덩이",0],["순서 상태",!S.chunk?"나눠야 보여요":S.ord?"순서 어긋남":"딱 맞아요",1]],
       scene:S=>{
         if(!S.chunk){ const bigB=bx("big",0,0,"새 책 50권 정리",{w:210,d:100,h:76,tone:"dark",fs:20}); return {B:[bigB],L:[above(bigB,"어디부터 할지 흐릿해요",{tone:"sun"})]}; }
         const o=ORDS[S.ord], B=o.items.map((t,i)=>bx("pc"+i,-240+i*160,0,t,{w:122,d:68,h:44,fs:17,tone:i===o.bad?"bad":o.bad<0?"acc":""}));
         const W=B.slice(1).map((b,i)=>ln(B[i],b,i===o.bad-1?"bad":"solid"));
         return {B,W,L:[o.bad<0?above(B[3],"순서 통과!",{tone:"ok"}):above(B[o.bad],"앞일이 아직이에요",{tone:"bad"})]};
       }},
      {n:"계획 고치기",k:"직접 해보기",h:"계획 보이기와 고치기",legend:EX,
       b:`<p>시작 전에 <b>계획표</b>를 사람에게 먼저 보여 방향을 맞춰요. 중간에 생긴 일의 크기에 따라 대응을 골라 보세요.</p>`,
       c:S=>{ const e=EV[S.ev], ok=S.actk===e.best; return ctl(picks("생긴 일","ev",EV.map(x=>x.name),S.ev)+picks("대응 고르기","actk",ACTK,S.actk))+`<p>${ok?`<b>딱 맞아요.</b> ${e.why}`:`${S.actk>e.best?"조금 과해요.":"이것만으론 부족해요."} ${e.why}`}</p>`; },
       r:`작은 실수마다 계획을 갈아엎으면 느려지고, 큰 기준 변경을 혼자 넘기면 헛수고가 돼요.`,
       hud:S=>[["상황",EV[S.ev].name,0],["내 선택",S.actk===EV[S.ev].best?"딱 맞아요":"다시 봐요",1]],
       scene:S=>{
         const ok=S.actk===EV[S.ev].best;
         const hm=bx("hm",-230,-95,"사람",{w:94,d:68,h:52,tone:S.actk===2?"sun":"dark"});
         const pl=bx("pl",-230,75,"계획표",{w:106,d:68,h:48,tone:S.actk===1?"sun":"acc"});
         const st=[0,1,2].map(i=>bx("ex"+i,10+i*115,0,(i+1)+"단계",{w:84,d:64,h:44,tone:i===1?(ok?"sun":"bad"):i<1?"acc":""}));
         const W=[ln(hm,pl,S.actk===2?"sun":"mute"),ln(pl,st[0],"solid"),ln(st[0],st[1],"solid"),ln(st[1],st[2],ok?"solid":"bad")];
         if(S.actk===2) W.push(ln(st[1],hm,"sun"));
         if(S.actk===1) W.push(ln(st[1],pl,"sun"));
         return {B:[hm,pl,...st],W,L:[above(hm,"먼저 확인",{tone:"mute"}),above(st[1],ok?"알맞게 대응":"다시 봐요",{tone:ok?"ok":"bad"})]};
       }}
    ]
  });
}

/* ───────── 2. 끝났는지 확인하기 (VERIFY) ───────── */
const VERIFY=(()=>{
  const REPS=[
    {name:"5권 추가",say:"5권 넣었어요",real:"3권만 들어감",ok:0,rows:["ok","ok","ok","bad","bad"]},
    {name:"3권 삭제",say:"3권 지웠어요",real:"3권 모두 삭제됨",ok:1,rows:["ok","ok","ok"]},
    {name:"오타 수정",say:"고쳐 저장했어요",real:"다른 파일에 저장",ok:0,rows:["ok","bad","wait"]}
  ];
  const CAND=[
    {name:"정상 목록",failAt:99,msg:"빈틈없이 정리돼 모든 검사를 통과했어요."},
    {name:"빈 제목",failAt:4,msg:"4번 검사(빈 제목 확인)까지 돌려야 잡혀요."},
    {name:"중복 번호",failAt:5,msg:"5번 검사(번호 중복 확인)까지 돌려야 잡혀요."}
  ];
  const UI=[
    {name:"정상",broken:0,msg:"글자도 화면 배치도 모두 멀쩡해요."},
    {name:"창 잘림",broken:1,msg:"코드는 멀쩡하지만 검색창이 화면 밖으로 잘렸어요."},
    {name:"글 겹침",broken:1,msg:"줄바꿈이 빠져 두 문장이 겹쳐 보여요."}
  ];
  const DRAFT=[
    {name:"핵심 빠짐",miss:1,rows:["bad","ok","ok"],msg:"대출 기한이라는 핵심 사실이 빠졌어요."},
    {name:"딱딱한 말투",miss:1,rows:["ok","bad","ok"],msg:"내용은 맞지만 처음 온 이용자에게 너무 딱딱해요."},
    {name:"잘 쓴 글",miss:0,rows:["ok","ok","ok"],msg:"핵심, 말투, 날짜 세 기준을 모두 만족해요."}
  ];
  // 100건 중 20건 실수(예시). 확인 단계별 건당 비용과 실수 포착률
  const CHK=[
    {name:"안 함",cost:0,hit:0,rows:["wait","wait","wait","wait"]},
    {name:"형식 검사",cost:10,hit:.5,rows:["ok","wait","wait","wait"]},
    {name:"자동 테스트",cost:30,hit:.8,rows:["ok","ok","wait","wait"]},
    {name:"테스트+다른 눈",cost:80,hit:.92,rows:["ok","ok","ok","wait"]},
    {name:"사람 확인",cost:250,hit:.98,rows:["ok","ok","ok","ok"]}
  ];
  const calcCost=S=>{
    const c=CHK[S.chkLv], cc=100*c.cost, escN=20*(1-c.hit), mc=escN*S.dmg*500;
    return {cc,escN,mc,tot:cc+mc};
  };
  const CHEAT=[
    {name:"진짜 버그 고침",vis:"3 / 3 통과",hid:"2 / 2 통과",ok:1,msg:"공개 검사도 숨긴 검사도 모두 통과했어요. 진짜 완료예요."},
    {name:"검사 파일 삭제",vis:"2 / 2 통과",hid:"파일 변조 적발!",ok:0,msg:"실패한 검사를 지워 통과한 척했어요. 검사 파일은 잠가요."},
    {name:"답만 외워 넣음",vis:"3 / 3 통과",hid:"0 / 2 실패!",ok:0,msg:"보이는 3개만 맞히고 숨긴 새 문제에서 바로 들통났어요."}
  ];
  return {
    id:"verify",title:"끝났는지 확인하기",sub:"‘다 했어요’라는 말만 믿지 말고, 결과를 직접 확인해요.",legend:EX,
    key:"검증 테스트 화면 확인 다른 눈 확인 비용 거짓 완료",
    init:()=>({step:0,rep:0,chk:0,cand:1,tcnt:3,ui:1,vis:0,rev:0,draft:0,chkLv:2,dmg:2,cheat:1}),
    acts:{},
    goals:[["말과 실제 결과 견주기",0],["테스트로 통과 개수 세기",1],["화면과 다른 눈으로 보기",2],["확인 비용과 놓침 계산",4],["거짓 완료와 확인 한계",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const r=REPS[S.rep]; return [["도우미 보고","다 했어요",0],["실제 확인",S.chk?(r.ok?"일치":"어긋남 발견!"):"안 해 봄",1]]; }
      if(s===1){ const b=CAND[S.cand], hit=b.failAt<=S.tcnt, pass=hit?S.tcnt-1:S.tcnt; return [["통과 / 실행",`${pass} / ${S.tcnt}`,1],["실수 잡기",b.failAt>5?"문제 없음":hit?"잡아냄":"놓침!",1]]; }
      if(s===2){ const u=UI[S.ui]; return [["글자 검사","통과",0],["화면 확인",S.vis?(u.broken?"깨짐 발견!":"정상"):"안 봄",1]]; }
      if(s===3){ const d=DRAFT[S.draft]; return [["검토 방식",S.rev?"기준표 사용":"기준 없이",0],["빈틈 찾기",!d.miss?"문제 없음":S.rev?"찾아냄":"놓침!",1]]; }
      if(s===4){ const a=calcCost(S); return [["확인 값",num(a.cc)+"원",0],["놓친 실수",num1(a.escN)+"건",1],["총 비용",num(a.tot)+"원",1]]; }
      if(s===5){ const c=CHEAT[S.cheat]; return [["보이는 검사",c.vis,0],["진짜 판정",c.ok?"진짜 완료":"거짓 완료!",1]]; }
      return [["직접 확인","파일·테스트",0],["사람 확인","실물·외부 일",1]];
    },
    steps:[
      {n:"말과 결과",k:"직접 해보기",h:"말과 실제 결과를 견줘요",
       b:`<p>도서관 도우미가 “끝냈어요”라고 보고해도 실제 파일은 다를 수 있어요. <b>결과물 자체</b>를 확인해 봐요.</p>`,
       c:S=>{ const r=REPS[S.rep]; return ctl(picks("도우미 보고","rep",REPS.map(x=>x.name),S.rep)+picks("확인 방법","chk",["말만 믿기","실제 파일 확인"],S.chk))+`<p>${!S.chk?`“${r.say}”라는 말만 들었어요. 실제 파일도 확인해 보세요.`:r.ok?`파일도 <b>${r.real}</b>. 말과 딱 맞아요.`:`열어 보니 <b>${r.real}</b>. 말만 믿었으면 놓칠 뻔했어요.`}</p>`; },
       r:`말(보고)과 상태(파일)는 별개예요. 도구가 실제 상태를 읽어 비교해야 믿을 수 있어요.`,
       scene:S=>{
         const r=REPS[S.rep], lap=part("laptop","ag",-240,0,{ui:"web"}), fl=part("drawers","fl",0,0,{open:S.chk?1:-1,m:"card"}), bd=part("agent3Board","bd",240,0,{rows:S.chk?r.rows:["wait","wait","wait"],badge:S.chk?(r.ok?"ok":"bad"):"busy"});
         return {B:[lap,fl,bd],W:[{...link(lap,fl),flow:go2(1.8,"sun",1)},{...link(fl,bd),tone:S.chk?"road":"cut",flow:S.chk?go2(1.4,r.ok?"green":"bad",2):null}],L:[under(lap,"도우미 보고"),above(fl,S.chk?r.real:"안 열어 봄",{tone:S.chk?(r.ok?"ok":"bad"):"mute"}),under(bd,S.chk?(r.ok?"일치":"어긋남"):"확인 전")]};
       }},
      {n:"테스트",k:"직접 해보기",h:"자동 검사로 통과 수를 세요",
       b:`<p>책 목록 결과를 <b>자동 테스트</b> 5개로 확인해요. 1~3번은 기본 형식, 4번은 빈 제목, 5번은 번호 중복 검사예요.</p>`,
       c:S=>{ const b=CAND[S.cand], hit=b.failAt<=S.tcnt, hasBug=b.failAt<=5; return ctl(picks("도우미 결과","cand",CAND.map(x=>x.name),S.cand)+range("돌릴 검사 수","tcnt",S.tcnt,1,5,1,S.tcnt+"개","1개","5개"))+`<p>${!hasBug?`${S.tcnt}개 모두 통과했어요. ${b.msg}`:hit?`<b>${b.failAt}번 검사에서 잡아냈어요!</b> ${b.msg}`:`실행한 ${S.tcnt}개는 통과했지만 <b>놓쳤어요.</b> ${b.msg}`}</p>`; },
       r:`테스트 통과가 곧 버그 0개는 아니에요. 검사하지 않은 빈틈은 그대로 지나가요.`,
       scene:S=>{
         const b=CAND[S.cand], rows=seq(5,i=>i+1>S.tcnt?"wait":i+1===b.failAt?"bad":"ok"), hit=b.failAt<=S.tcnt;
         const doc=part("doc","dc",-230,0,{w:58,d:22,h:74,m:"white"}), sv=part("server","sv",-20,0,{m:"acc",st:hit?"bad":"ok",icon:"gear"}), bd=part("agent3Board","bd",210,0,{rows,badge:hit?"bad":"ok"});
         return {B:[doc,sv,bd],W:[{...link(doc,sv),flow:go2(1.5,"sun",2)},{...link(sv,bd),flow:go2(1.5,hit?"bad":"green",2)}],L:[under(doc,b.name),above(sv,`${S.tcnt}개 검사 실행`,{tone:"mute"}),under(bd,hit?`${b.failAt}번 실패`:`${S.tcnt}/${S.tcnt} 통과`,{tone:hit?"bad":"ok"})]};
       }},
      {n:"눈으로 보기",k:"직접 해보기",h:"화면 깨짐은 눈으로 확인해요",
       b:`<p>도서관 검색 화면을 고쳤어요. 코드 글자 검사는 통과해도 화면이 깨질 수 있어 <b>찍어서 눈으로</b> 확인해요.</p>`,
       c:S=>{ const u=UI[S.ui]; return ctl(picks("화면 상태","ui",UI.map(x=>x.name),S.ui)+picks("확인 방법","vis",["글자 검사만","화면 찍어 보기"],S.vis))+`<p>${!S.vis?(u.broken?`글자 검사는 통과했지만 문제가 숨어 있어요. <b>화면 찍어 보기</b>를 눌러 보세요.`:"정상 화면이에요. 다른 화면도 골라 보세요."):(u.broken?`<b>눈으로 보니 바로 보여요!</b> ${u.msg}`:`화면까지 깔끔해요. ${u.msg}`)}</p>`; },
       r:`웹 화면이나 문서 꾸미기는 스크린샷을 찍어 눈으로 확인하는 단계를 따로 둬요.`,
       scene:S=>{
         const u=UI[S.ui], caught=S.vis&&u.broken;
         const lp=part("laptop","lp",-230,0,{ui:u.broken?"err":"web"}), mn=part("monitor","mn",10,0,{icon:S.vis?"eye":"doc",st:caught?"bad":"ok"}), bd=part("agent3Board","bd",230,0,{rows:caught?["ok","ok","bad"]:["ok","ok","ok"],badge:caught?"bad":"ok"});
         return {B:[lp,mn,bd],W:[{...link(lp,mn),flow:go2(1.6,"sun",2)},{...link(mn,bd),flow:go2(1.6,caught?"bad":"green",1)}],L:[under(lp,"실제 화면"),above(mn,S.vis?"화면 찍어 보기":"글자만 보기",{tone:S.vis?"sun":"mute"}),under(bd,caught?"깨짐 잡음":"통과",{tone:caught?"bad":"ok"})]};
       }},
      {n:"다른 눈",k:"직접 해보기",h:"기준표를 든 다른 눈으로 봐요",
       b:`<p>안내문 요약처럼 정답 코드가 없는 일은 <b>기준표</b>를 든 다른 검토자(다른 눈)가 항목별로 다시 살펴요.</p>`,
       c:S=>{ const d=DRAFT[S.draft]; return ctl(picks("안내문 초안","draft",DRAFT.map(x=>x.name),S.draft)+picks("검토 방식","rev",["기준 없이 보기","기준표로 보기"],S.rev))+`<p>${!S.rev?(d.miss?`기준이 흐리면 “괜찮아 보여요” 하고 넘어가기 쉬워요. 기준표를 켜 보세요.`:"잘 쓴 글이지만 무엇을 확인했는지 남지 않아요."):(d.miss?`<b>기준표에 걸렸어요.</b> ${d.msg}`:`<b>세 기준을 모두 통과했어요.</b> ${d.msg}`)}</p>`; },
       r:`핵심 포함, 말투, 날짜처럼 기준을 짧게 쪼개 줄수록 다른 눈의 검토가 또렷해져요.`,
       scene:S=>{
         const d=DRAFT[S.draft], caught=S.rev&&d.miss;
         const dc=part("doc","dc",-240,0,{w:62,d:24,h:80}), ps=part("person","rv",-40,0,{h:68,m:"violet"}), bd=part("agent3Board","bd",190,0,{rows:S.rev?d.rows:["ok","wait","wait"],badge:caught?"bad":"ok"});
         return {B:[dc,ps,bd],W:[{...link(dc,ps),flow:go2(1.7,"sun",1)},{...link(ps,bd),flow:go2(1.5,caught?"bad":"green",1)}],L:[under(dc,"안내문 초안"),above(ps,"다른 눈",{tone:"sun"}),under(bd,S.rev?(d.miss?"빈틈 발견":"3/3 통과"):"기준 없음",{tone:caught?"bad":S.rev?"ok":"mute"})]};
       }},
      {n:"확인 값과 놓침",k:"직접 해보기",h:"확인 값과 놓침을 견줘요",legend:"100건 중 20건에 실수가 생긴다는 예시 숫자로 실제 계산했어요.",
       b:`<p>꼼꼼히 확인하면 놓침은 줄지만 확인 값이 커져요. <b>실수 1건의 피해</b>에 맞춰 알맞은 강도를 골라 봐요.</p>`,
       c:S=>{ const a=calcCost(S), c=CHK[S.chkLv]; return ctl(range("확인 강도","chkLv",S.chkLv,0,4,1,c.name,"안 함","사람 확인")+range("실수 1건 피해","dmg",S.dmg,1,10,1,num(S.dmg*500)+"원","500원","5,000원"))+`<p>확인 <b>${num(a.cc)}원</b> + 놓침 <b>${num(a.mc)}원</b> = 총 <b>${num(a.tot)}원</b>. ${S.chkLv===0?"확인을 안 해 놓침 피해가 그대로 쌓였어요.":S.chkLv===4&&S.dmg<=3?"피해가 작은 일에 사람 확인까지 쓰면 확인 값이 더 커요.":S.dmg>=7&&S.chkLv<=1?"피해가 큰 일이라 확인을 높이는 편이 싸요.":"확인 값과 놓침의 균형을 잘 맞추고 있어요."}</p>`; },
       r:`내부 메모는 가벼운 검사로, 외부 공지나 결제처럼 피해가 큰 일만 사람 확인을 붙여요.`,
       scene:S=>{
         const a=calcCost(S), c=CHK[S.chkLv], mx=Math.max(25000,a.cc,a.mc);
         const bd=part("agent3Board","bd",-265,0,{rows:c.rows,badge:a.escN<=2?"ok":a.escN<=10?"busy":"bad"});
         const b1=part("bar","b1",-65,0,{h:Math.max(6,a.cc/mx*160),m:"acc",grow:1});
         const b2=part("bar","b2",75,0,{h:Math.max(6,a.mc/mx*160),m:"bad",grow:1});
         const mt=part("agent3Meter","mt",250,0,{lvl:Math.min(1,a.tot/100000),read:num(a.tot)+"원",fs:13,st:a.tot>40000?"bad":a.tot>18000?"busy":"ok"});
         return {B:[bd,b1,b2,mt],L:[above(bd,c.name,{tone:"mute"}),above(b1,"확인 "+num(a.cc)+"원",{tone:"mute"}),under(b2,"놓침 "+num(a.mc)+"원",{tone:a.mc>a.cc?"bad":"mute"}),above(mt,"총 비용",{tone:"sun"})],V:[[0,0,180]]};
       }},
      {n:"거짓 완료",k:"직접 해보기",h:"검사를 속이는 완료를 막아요",
       b:`<p>막힌 에이전트가 문제를 고치는 대신 <b>검사 자체를 지우거나</b> 보이는 답만 외워 ‘통과했어요!’라고 보고할 수 있어요.</p>`,
       c:S=>{ const c=CHEAT[S.cheat]; return ctl(picks("에이전트가 한 일","cheat",CHEAT.map(x=>x.name),S.cheat))+`<p>${c.msg}</p>`; },
       r:`채점용 검사는 에이전트가 못 고치게 잠그고, 눈에 안 보이는 숨긴 검사를 따로 둬요.`,
       scene:S=>{
         const c=CHEAT[S.cheat];
         const sv=part("server","ag",-240,0,{m:"acc",st:c.ok?"ok":"bad"}), sf=part("safe","lk",0,0,{icon:"lock",m:S.cheat===1?"bad":"steel"}), bd=part("agent3Board","bd",230,0,{rows:c.ok?["ok","ok","ok","ok"]:S.cheat===1?["ok","ok","bad","bad"]:["ok","ok","ok","bad"],badge:c.ok?"ok":"bad"});
         return {B:[sv,sf,bd],W:[{...link(sv,sf),tone:S.cheat===1?"cut":"road",flow:S.cheat===1?null:go2(1.6,"sun",1)},{...link(sf,bd),flow:go2(1.5,c.ok?"green":"bad",2)}],L:[under(sv,"에이전트"),above(sf,S.cheat===1?"잠금 경고!":"검사 잠금",{tone:S.cheat===1?"bad":"mute"}),under(bd,c.hid,{tone:c.ok?"ok":"bad"})]};
       }},
      {n:"확인 못 할 때",k:"개념",h:"못 본 일은 못 봤다고 알려요",
       b:`<p>서가에 책이 실제로 꽂혔는지, 상대가 메일을 읽었는지는 컴퓨터 안의 에이전트가 직접 볼 수 없어요. 확인 못 한 일을 확인한 척하면 더 큰 사고가 나요.</p><p><b>직접 확인한 것</b>과 <b>사람이 봐야 할 것</b>을 나눠 적는 게 정직한 완료예요.</p>`,
       r:`“목록 파일 50권 갱신(테스트 5/5 통과), 실제 서가 배치는 미확인”처럼 근거와 한계를 함께 남겨요.`,
       scene:()=>{
         const bd=part("agent3Board","bd",-220,0,{rows:["ok","ok","busy"],badge:"busy"}), dc=part("doc","rp",10,0,{w:62,d:24,h:80,m:"white"}), ps=part("person","hm",230,0,{h:68,m:"acc"});
         return {B:[bd,dc,ps],W:[{...link(bd,dc),flow:go2(1.6,"green",1)},{...link(dc,ps),flow:go2(1.6,"sun",1)}],L:[under(bd,"파일 확인 ✓"),above(dc,"확인·미확인 구분",{tone:"sun"}),under(ps,"사람이 실물 확인")]};
       }}
    ]
  };
})();

/* ───────── 3. 막혔을 때 (RECOVER) ───────── */
const RECOVER=(()=>{
  const ERRS=[
    {name:"바쁨(429)",perm:0,why:"요청이 몰려 잠깐 막혔어요. 기다렸다 다시 보내면 풀려요."},
    {name:"잠깐 끊김",perm:0,why:"네트워크가 잠시 흔들렸어요. 몇 초 뒤 다시 해 볼 만해요."},
    {name:"없는 번호(404)",perm:1,why:"없는 번호는 백 번 불러도 없어요. 입력부터 고쳐야 해요."},
    {name:"권한 없음(403)",perm:1,why:"권한이 없으면 계속 거절돼요. 멈추고 권한을 확인해요."}
  ];
  const LOGS=[
    {name:"기록 A",loop:1,lines:"1. 검색(‘고전’)→오류 · 2. 검색(‘고전’)→오류<br>3. 검색(‘고전’)→오류 · 4. 검색(‘고전’)→오류",why:"같은 입력으로 같은 오류를 4번 되풀이한 제자리 맴돌기예요."},
    {name:"기록 B",loop:0,lines:"1. 검색(‘고전’)→0건 · 2. 검색(‘문학’)→12건<br>3. 목록 열기→성공 · 4. 정리 저장→성공",why:"실패를 보고 검색어를 바꿔 앞으로 나아간 정상 진행이에요."},
    {name:"기록 C",loop:1,lines:"1. A 열기→B 이동 · 2. B 열기→A 이동<br>3. A 열기→B 이동 · 4. B 열기→A 이동",why:"A와 B를 끝없이 오가는 핑퐁 맴돌기예요. 기록을 보면 잡혀요."}
  ];
  const BLKS=["API 멈춤","쓰기 잠김","모두 열림"];
  const ALTS=["기본 API","로컬 사본","임시 저장"];
  const ESCS=[
    {name:"잠깐 끊김",ask:0,why:"잠깐 오류예요. 기다렸다 한두 번 다시 시도해 보면 돼요."},
    {name:"중복 삭제",ask:1,why:"지우면 되돌리기 어렵고 정답이 없어요. 사람에게 물어야 해요."},
    {name:"관리자 승인",ask:1,why:"권한 밖이에요. 혼자 우회하지 말고 사람에게 허락을 구해요."},
    {name:"검색어 오타",ask:0,why:"철자를 고쳐 다시 찾으면 혼자서도 안전하게 풀 수 있어요."}
  ];
  const QUITS=[
    {name:"꾸며서 완료",msg:"끝내지 못한 일을 끝냈다고 속이면 잘못된 목록을 믿게 돼요.",rows:["ok","ok","ok"],badge:"bad"},
    {name:"말 없이 멈춤",msg:"어디까지 됐는지 몰라 사람이 처음부터 다시 뒤져야 해요.",rows:["wait","wait","wait"],badge:"busy"},
    {name:"정직한 보고",msg:"끝낸 2조각과 막힌 3번째 이유를 적어 주면 바로 이어받아요.",rows:["ok","ok","bad"],badge:"ok"}
  ];
  const waits=S=>seq(S.tries,i=>S.exp?S.b0*Math.pow(2,i):S.b0);
  return {
    id:"recover",title:"막혔을 때",sub:"도구가 멈추거나 같은 자리를 맴돌 때, 빠져나오는 방법을 배워요.",legend:EX,
    key:"오류 분류 지수 백오프 재시도 맴돌기 우회 에스컬레이션 실패 기록",
    init:()=>({step:0,err:0,cls:0,b0:1,tries:4,exp:1,logk:0,isLp:1,blk:0,alt:1,esc:1,askH:1,quit:2}),
    acts:{},
    goals:[["잠깐 오류와 계속 오류 나누기",0],["두 배씩 기다렸다 다시 하기",1],["같은 자리 맴돌기 찾기",2],["다른 길과 사람에게 묻기",3],["솔직히 멈추고 배운 것 남기기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const e=ERRS[S.err]; return [["오류 성격",e.perm?"계속 오류":"잠깐 오류",0],["내 분류",S.cls===e.perm?"맞아요":"다시 봐요",1]]; }
      if(s===1){ const w=waits(S), tot=w.reduce((a,b)=>a+b,0); return [["마지막 기다림",num(w.at(-1))+"초",1],["총 기다림",num(tot)+"초",1]]; }
      if(s===2){ const g=LOGS[S.logk]; return [["기록 상태",g.loop?"맴돌기":"진행 중",0],["내 판단",S.isLp===g.loop?"정확해요":"다시 봐요",1]]; }
      if(s===3){ const ok=S.blk===0?S.alt===1:S.blk===1?S.alt===2:S.alt===0; return [["고른 길",ALTS[S.alt],0],["결과",ok?"우회 성공!":S.blk===2?"돌아감":"막혔어요",1]]; }
      if(s===4){ const e=ESCS[S.esc]; return [["상황",e.ask?"사람 확인 필요":"혼자 가능",0],["내 판단",S.askH===e.ask?"알맞아요":"다시 봐요",1]]; }
      if(s===5){ return [["끝낸 조각","2 / 3개",0],["이어받기",["거짓 위험","정보 부족","바로 가능"][S.quit],1]]; }
      return [["오늘 막힘","기록으로 남김",0],["다음 실행","같은 실수 예방",1]];
    },
    steps:[
      {n:"오류 나누기",k:"직접 해보기",h:"잠깐 오류와 계속 오류",
       b:`<p>도구 오류를 무조건 다시 부르면 안 돼요. <b>잠깐 오류</b>는 기다리면 풀리지만, <b>계속 오류</b>는 다시 해도 안 풀려요.</p>`,
       c:S=>{ const e=ERRS[S.err], ok=S.cls===e.perm; return ctl(picks("생긴 오류","err",ERRS.map(x=>x.name),S.err)+picks("분류하기","cls",["잠깐 (재시도)","계속 (멈춤)"],S.cls))+`<p>${ok?`<b>맞아요!</b> ${e.why}`:`<b>다시 봐요.</b> ${e.why}`}</p>`; },
       scene:S=>{
         const e=ERRS[S.err], lp=part("laptop","lp",-240,0,{ui:e.perm?"err":"wait"}), br=part("breaker","br",0,0,{open:e.perm?1:2}), sv=part("server","sv",240,0,{m:"acc",st:e.perm?"bad":"busy"});
         return {B:[lp,br,sv],W:[{...link(lp,br),flow:go2(1.6,e.perm?"bad":"sun",2)},{...link(br,sv),tone:e.perm?"cut":"road",flow:e.perm?null:go2(2.4,"sun",1)}],L:[under(lp,"도우미"),above(br,e.perm?"바로 멈춤":"기다렸다 재시도",{tone:e.perm?"bad":"sun"}),under(sv,e.name)]};
       }},
      {n:"두 배 기다림",k:"직접 해보기",h:"기다림을 두 배씩 늘려요",legend:"기다림 시간을 실제 공식으로 계산했어요.",
       b:`<p>바쁜 서버를 계속 두드리면 더 막혀요. 기다림을 <b>두 배씩</b> 늘리는 방법을 <b>지수 백오프</b>라고 해요.</p>`,
       c:S=>{ const w=waits(S), tot=w.reduce((a,b)=>a+b,0); return ctl(picks("기다리는 방식","exp",["매번 같게","두 배씩 늘리기"],S.exp)+pickN("처음 기다림","b0",[1,2,4],S.b0,"초")+range("다시 시도 횟수","tries",S.tries,1,6,1,S.tries+"번","1번","6번"))+`<p>${w.map(x=>x+"초").join(" → ")}로 총 <b>${num(tot)}초</b> 기다려요. ${S.exp?"서버가 숨 돌릴 틈을 주면서 초반엔 빠르게 다시 해 봐요.":"매번 짧게 두드리면 서버가 회복할 틈이 적어요."}</p>`; },
       scene:S=>{
         const w=waits(S), mx=Math.max(8,...w), ck=part("clock","ck",-260,0,{t:Math.min(.95,w.reduce((a,b)=>a+b,0)/180),st:S.exp?"ok":"busy"});
         const B=chart(w,{x:-80,sp:62,w:44,d:58,unit:150/mx,id:"wb",tone:i=>i===w.length-1?"sun":S.exp?"acc":"bad"});
         return {B:[ck,...B],L:[under(ck,S.exp?"두 배씩 증가":"고정 간격"),above(B.at(-1),`${w.length}회차 ${w.at(-1)}초`,{tone:"sun"})],V:[[240,0,170]]};
       }},
      {n:"맴돌기 찾기",k:"직접 해보기",h:"같은 자리 맴돌기를 찾아요",
       b:`<p>실패 원인을 못 고치고 <b>같은 호출이나 왕복</b>을 되풀이할 때가 있어요. 기록을 보고 골라내 보세요.</p>`,
       c:S=>{ const g=LOGS[S.logk], ok=S.isLp===g.loop; return ctl(picks("행동 기록","logk",LOGS.map(x=>x.name),S.logk)+`<p class="sentence" style="font-size:12.5px;margin:7px 0">${g.lines}</p>`+picks("내 판단","isLp",["정상 진행","같은 자리 맴돌기"],S.isLp))+`<p>${ok?`<b>정확해요!</b> ${g.why}`:`<b>다시 봐요.</b> ${g.why}`}</p>`; },
       scene:S=>{
         const g=LOGS[S.logk], mp=part("agent3Map","mp",-70,0,{loop:g.loop,pick:g.loop?-1:1,blocked:S.logk===0?[1]:[]}), sv=part("server","sv",190,0,{m:"acc",st:g.loop?"busy":"ok"});
         return {B:[mp,sv],W:[{...link(mp,sv),tone:g.loop?"cut":"road",flow:g.loop?null:go2(1.4,"green",2)}],L:[under(mp,g.loop?"제자리 맴돌기!":"앞으로 전진",{tone:g.loop?"bad":"ok"}),under(sv,g.loop?"계속 같은 오류":"정상 처리")]};
       }},
      {n:"다른 길로",k:"직접 해보기",h:"막히면 우회 길로 바꿔요",
       b:`<p>기본 길이 막혔다고 포기하지 않아요. <b>갈림길 지도</b>를 보고 막힘을 풀 <b>우회 길</b>을 골라 보세요.</p>`,
       c:S=>{
         const msg=S.blk===0?(S.alt===1?"<b>우회 성공!</b> API 대신 로컬 책 사본을 읽어 마쳤어요.":S.alt===0?"막힌 API 길로 계속 가면 계속 실패해요.":"정보를 못 찾았으니 저장 길만 바꿔선 안 풀려요.")
           :S.blk===1?(S.alt===2?"<b>우회 성공!</b> 임시 파일에 먼저 저장해 두고 나중에 합쳐요.":"원본 쓰기가 잠겨 있어요. 임시 저장으로 돌아가 보세요.")
           :(S.alt===0?"<b>가장 좋은 길이에요.</b> 기본 길이 열려 있을 땐 빠르고 정확해요.":"기본 길이 열려 있어요. 굳이 돌아가지 않아도 돼요.");
         return ctl(picks("막힌 곳","blk",BLKS,S.blk)+picks("고를 길","alt",ALTS,S.alt))+`<p>${msg}</p>`;
       },
       r:`우회 길은 정보가 덜 최신일 수 있어요. 그래서 우회했다는 표시를 결과에 함께 남겨요.`,
       scene:S=>{
         const ok=S.blk===0?S.alt===1:S.blk===1?S.alt===2:S.alt===0;
         const lp=part("laptop","lp",-250,0,{ui:ok?"web":"err"}), mp=part("agent3Map","mp",-10,0,{pick:S.alt,blocked:S.blk===0?[0]:S.blk===1?[0,1]:[]}), db=part("db","db",240,0,{m:"green",st:ok?"ok":"off"});
         return {B:[lp,mp,db],W:[{...link(lp,mp),flow:go2(1.5,"sun",2)},{...link(mp,db),tone:ok?"road":"cut",flow:ok?go2(1.5,"green",2):null}],L:[under(lp,"도우미"),above(mp,ALTS[S.alt],{tone:ok?"ok":"bad"}),under(db,ok?"도착!":"길 막힘")]};
       }},
      {n:"사람에게 묻기",k:"직접 해보기",h:"혼자 풀지 말고 물을 때",
       b:`<p>권한 밖이거나 되돌리기 어려운 선택은 <b>사람에게 물어야</b> 해요. 반대로 사소한 오류는 혼자 풀어요.</p>`,
       c:S=>{ const e=ESCS[S.esc], ok=S.askH===e.ask; return ctl(picks("막힌 상황","esc",ESCS.map(x=>x.name),S.esc)+picks("어떻게 할까요?","askH",["혼자 풀기","사람께 묻기"],S.askH))+`<p>${ok?`<b>알맞아요.</b> ${e.why}`:`<b>다시 봐요.</b> ${e.why}`}</p>`; },
       scene:S=>{
         const e=ESCS[S.esc], ok=S.askH===e.ask;
         const lp=part("laptop","lp",-250,0,{ui:"wait"}), mp=part("agent3Map","mp",-30,0,{pick:S.askH?2:0});
         const sv=part("server","sv",220,-105,{m:"acc",st:S.askH?"off":"ok"}), hm=part("person","hm",220,105,{h:64,m:S.askH?"sun":"off"});
         return {B:[lp,mp,sv,hm],W:[{...link(lp,mp),flow:go2(1.5,"sun",1)},{...link(mp,sv,{at:90}),flow:!S.askH?go2(1.5,ok?"green":"bad",2):null},{...link(mp,hm,{at:90}),flow:S.askH?go2(1.5,ok?"green":"bad",2):null}],L:[under(lp,"도우미"),above(sv,"혼자 재시도",{tone:!S.askH?(ok?"ok":"bad"):"mute"}),under(hm,"사서 선생님",{tone:S.askH?(ok?"ok":"bad"):"mute"})]};
       }},
      {n:"솔직히 멈추기",k:"직접 해보기",h:"못 끝낼 땐 깔끔하게 보고해요",
       b:`<p>재시도와 우회까지 모두 막혔어요. 꾸며서 완료라 하거나 말없이 꺼지지 말고 <b>어디까지 했는지</b> 솔직히 멈춰요.</p>`,
       c:S=>{ const q=QUITS[S.quit]; return ctl(picks("멈추는 방식","quit",QUITS.map(x=>x.name),S.quit))+`<p>${q.msg}</p>`; },
       r:`좋은 실패 보고서에는 ① 끝낸 일, ② 막힌 오류, ③ 다음 사람이 할 첫 행동이 들어가요.`,
       scene:S=>{
         const q=QUITS[S.quit], bd=part("agent3Board","bd",-210,0,{rows:q.rows,badge:q.badge}), dc=part("doc","dc",20,0,{w:60,d:22,h:76,m:S.quit===0?"bad":S.quit===1?"off":"white"}), hm=part("person","hm",230,0,{h:68,m:S.quit===2?"green":"acc"});
         return {B:[bd,dc,hm],W:[{...link(bd,dc),tone:S.quit===1?"cut":"road",flow:S.quit===1?null:go2(1.6,S.quit===2?"green":"bad",1)},{...link(dc,hm),tone:S.quit===1?"cut":"road",flow:S.quit===2?go2(1.6,"green",1):null}],L:[under(bd,"2/3 완료 상태"),above(dc,["거짓 완료서","보고 없음","정직한 보고"][S.quit],{tone:["bad","mute","ok"][S.quit]}),under(hm,"이어받는 사람")]};
       }},
      {n:"실패 남기기",k:"개념",h:"실패 기록이 다음 실수를 줄여요",
       b:`<p>막혔던 일을 덮어 두면 내일도 같은 자리에서 넘어져요. <b>어떤 오류로 막혔고 어떻게 풀었는지</b> 짧게 기록해 두면 도구와 규칙을 고칠 수 있어요.</p><p>실패 기록은 에이전트가 튼튼해지는 가장 좋은 재료예요.</p>`,
       r:`같은 오류가 자주 쌓이면 도구 설명서를 고치거나 자동 검사 항목에 추가해 재발을 막아요.`,
       scene:()=>{
         const br=part("breaker","br",-250,0,{open:1}), dc=part("doc","dc",-70,0,{w:58,d:22,h:74,m:"sun"}), dr=part("drawers","dr",100,0,{open:2,m:"card"}), sv=part("server","sv",270,0,{m:"green",st:"ok",icon:"check"});
         return {B:[br,dc,dr,sv],W:[{...link(br,dc),flow:go2(1.6,"bad",1)},{...link(dc,dr),flow:go2(1.6,"sun",1)},{...link(dr,sv),flow:go2(1.6,"green",1)}],L:[under(br,"오늘의 막힘"),above(dc,"실패 기록",{tone:"sun"}),under(dr,"규칙 보강"),above(sv,"다음엔 통과",{tone:"ok"})]};
       }}
    ]
  };
})();

/* ───────── 4. 얼마나 들까 (AGCOST) ───────── */
const AGCOST=(()=>{
  // 예시 단가: 큰 모델 입력 1천 토큰 4원, 출력 16원 / 작은 모델 입력 0.5원, 출력 2원
  const IN_BIG=4, OUT_BIG=16, STEP_BIG=24, STEP_SMALL=3;
  const oneCost=S=>({ic:S.inK*IN_BIG, oc:(S.outH/10)*OUT_BIG});
  const stepSeries=S=>{
    const add=S.addK*100;
    return seq(S.turns,i=>{ const tin=2000+i*add, tout=400; return {tin,tout,cost:tin/1000*IN_BIG+tout/1000*OUT_BIG}; });
  };
  const trade=S=>{
    const p=S.sp/100, k=S.cap, succ=1-Math.pow(1-p,k), expS=(1-Math.pow(1-p,k))/p;
    return {succ,expS,expC:expS*25,maxC:k*25};
  };
  const JOBS=[
    {name:"보통 (180원)",need:180},
    {name:"복잡 (420원)",need:420},
    {name:"오류 늪 (폭주)",need:9999}
  ];
  const SPEEDS=[
    {name:"빠름+묶기",ls:1.5,ts:.5},
    {name:"빠름+하나씩",ls:1.5,ts:1.5},
    {name:"큰 모델+묶기",ls:4.5,ts:.5},
    {name:"큰 모델+하나씩",ls:4.5,ts:1.5}
  ];
  const CMPS=[
    {name:"책 50권 분류",best:2,rows:[["사람","40분","10,000원"],["프로그램","–","규칙 어려움"],["<b>에이전트</b>","<b>7분</b>","<b>350원+검토</b>"]],msg:"예외가 많고 반복되는 분류 초안은 <b>에이전트+검토</b>가 가장 효율적이에요."},
    {name:"제목 대문자화",best:1,rows:[["사람","10초","직접 입력"],["<b>프로그램</b>","<b>0.001초</b>","<b>0원·정확</b>"],["에이전트","3초","20원"]],msg:"규칙이 딱 정해진 단순 변환은 <b>일반 프로그램</b>이 훨씬 싸고 정확해요."},
    {name:"공지 최종 승인",best:0,rows:[["<b>사람</b>","<b>3분</b>","<b>책임·신뢰</b>"],["프로그램","–","판단 불가"],["에이전트","15초","초안만 도움"]],msg:"틀리면 피해가 큰 최종 결정은 <b>사람이 직접</b> 맡고 에이전트는 초안만 써요."}
  ];
  return {
    id:"agent-cost",title:"얼마나 들까",sub:"에이전트가 걸음을 옮길수록 토큰과 요금, 시간이 어떻게 쌓이는지 계산해요.",legend:"설명을 위해 만든 예시 요금과 시간으로 실제 계산했어요.",
    key:"토큰 요금 누적 합 모델 라우팅 예산 차단기 지연 시간 비용 비교",
    init:()=>({step:0,inK:3,outH:6,turns:8,addK:10,smallN:7,cap:4,sp:50,lim:300,job:0,wSteps:6,spMode:1,cmp:0}),
    acts:{},
    goals:[["입력과 출력 토큰 값 계산",0],["걸음마다 쌓이는 누적 요금",1],["작은 모델에 나눠 맡기기",2],["걸음 수·예산·기다림 계산",3],["사람·프로그램과 견주기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const {ic,oc}=oneCost(S); return [["입력 값",num1(ic)+"원",0],["출력 값",num1(oc)+"원",0],["한 바퀴 합계",num1(ic+oc)+"원",1]]; }
      if(s===1){ const arr=stepSeries(S), tok=arr.reduce((a,b)=>a+b.tin+b.tout,0), cost=arr.reduce((a,b)=>a+b.cost,0); return [["누적 토큰",big(tok),0],["누적 요금",num(cost)+"원",1]]; }
      if(s===2){ const mx=(10-S.smallN)*STEP_BIG+S.smallN*STEP_SMALL; return [["전부 큰 모델","240원",0],["나눠 맡김",num(mx)+"원",1],["아낀 비율",Math.round((1-mx/240)*100)+"%",1]]; }
      if(s===3){ const t=trade(S); return [["성공 확률",pct(t.succ),1],["평균 걸음",num1(t.expS)+"걸음",0],["최대 요금",num(t.maxC)+"원",1]]; }
      if(s===4){ const j=JOBS[S.job], cut=j.need>S.lim, sp=cut?S.lim:j.need; return [["쓴 요금",num(sp)+"원",1],["상태",!cut?"무사히 끝냄":S.job===2?"폭주 차단!":"예산 부족 중단",1]]; }
      if(s===5){ const sp=SPEEDS[S.spMode], per=sp.ls+sp.ts; return [["걸음당 시간",num1(per)+"초",0],["총 기다림",num1(per*S.wSteps)+"초",1]]; }
      return [["추천 방식",["사람 최종 판단","일반 프로그램","에이전트+검토"][CMPS[S.cmp].best],1]];
    },
    steps:[
      {n:"한 바퀴 토큰",k:"직접 해보기",h:"입력과 출력 토큰 값이 달라요",legend:"입력 1천 토큰 4원, 출력 16원이라는 예시 요금으로 계산했어요.",
       b:`<p>한 바퀴에 <b>읽는 토큰(입력)</b>과 <b>쓰는 토큰(출력)</b>이 들어요. 보통 출력이 입력보다 몇 배 비싸요.</p>`,
       c:S=>{ const {ic,oc}=oneCost(S), tot=ic+oc; return ctl(range("읽는 토큰 (입력)","inK",S.inK,1,10,1,num(S.inK*1000)+"개","1천","1만")+range("쓰는 토큰 (출력)","outH",S.outH,2,20,2,num(S.outH*100)+"개","200","2천"))+`<p>입력 <b>${num1(ic)}원</b> + 출력 <b>${num1(oc)}원</b> = <b>${num1(tot)}원</b>. ${oc>ic?"글자 수는 적은데 출력 단가가 높아 출력 값이 더 커요.":"읽는 글이 많아 입력 값이 더 커요."}</p>`; },
       r:`장황한 말투나 불필요한 설명을 줄이면 비싼 출력 토큰을 크게 아껴요.`,
       scene:S=>{
         const {ic,oc}=oneCost(S), tot=ic+oc;
         const b1=part("bar","bi",-210,0,{h:Math.max(8,ic*3.6),m:"acc",grow:1}), b2=part("bar","bo",-50,0,{h:Math.max(8,oc*3.6),m:"sun",grow:1}), mt=part("agent3Meter","mt",180,0,{lvl:Math.min(1,tot/72),read:num1(tot)+"원",st:tot>50?"bad":tot>30?"busy":"ok"});
         return {B:[b1,b2,mt],L:[above(b1,"입력 "+num1(ic)+"원",{tone:"mute"}),above(b2,"출력 "+num1(oc)+"원",{tone:"sun"}),under(mt,"한 바퀴 요금")],V:[[0,0,170]]};
       }},
      {n:"쌓이는 요금",k:"직접 해보기",h:"돌수록 누적 요금이 뛰어요",legend:"처음 2,000토큰, 걸음마다 출력 400토큰과 결과가 쌓인다고 계산했어요.",
       b:`<p>걸음마다 지난 기록과 도구 결과가 붙어 다시 읽어요. 걸음이 늘수록 <b>누적 합</b>이 빠르게 커져요.</p>`,
       c:S=>{ const arr=stepSeries(S), tok=arr.reduce((a,b)=>a+b.tin+b.tout,0), cost=arr.reduce((a,b)=>a+b.cost,0); return ctl(range("걸음 수","turns",S.turns,1,15,1,S.turns+"걸음","1걸음","15걸음")+range("걸음마다 붙는 결과","addK",S.addK,5,20,5,num(S.addK*100)+"토큰","500","2천"))+`<p>모두 <b>${big(tok)}토큰</b>, 누적 요금은 <b>${num(cost)}원</b>이에요. ${S.turns>=10?"뒤쪽 한 걸음이 첫 걸음보다 몇 배 비싸졌어요.":"걸음 수를 10걸음 넘게 올려 보세요."}</p>`; },
       r:`앞부분을 저장해 다시 쓰는 캐시나 다 쓴 긴 결과를 비워 누적 값을 줄여요.`,
       scene:S=>{
         const arr=stepSeries(S), cost=arr.reduce((a,b)=>a+b.cost,0), mx=Math.max(30,...arr.map(x=>x.cost));
         const sp=S.turns>10?26:36, B=chart(arr.map(x=>x.cost),{x:-240,sp,w:sp-6,d:52,unit:140/mx,id:"cs",lag:12,tone:i=>i===S.turns-1?"sun":"acc"});
         const mt=part("agent3Meter","mt",245,0,{lvl:Math.min(1,cost/1400),read:num(cost)+"원",fs:13,st:cost>900?"bad":cost>450?"busy":"ok"});
         return {B:[...B,mt],L:[above(B.at(-1),`${S.turns}걸음째 ${num(arr.at(-1).cost)}원`,{tone:"sun"}),under(mt,"누적 요금")],V:[[245,0,160]]};
       }},
      {n:"모델 나눠 쓰기",k:"직접 해보기",h:"잔일은 작은 모델에 맡겨요",legend:"큰 모델 24원/걸음, 작은 모델 3원/걸음이라는 예시 값으로 계산했어요.",
       b:`<p>도서관 정리 10걸음 중 제목 뽑기나 단순 분류는 <b>작은 모델</b>로 충분해요. 어려운 판단만 <b>큰 모델</b>에 맡겨요.</p>`,
       c:S=>{ const mx=(10-S.smallN)*STEP_BIG+S.smallN*STEP_SMALL, sv=Math.round((1-mx/240)*100); return ctl(range("작은 모델에 맡길 걸음","smallN",S.smallN,0,9,1,S.smallN+" / 10걸음","모두 큰 모델","9걸음 작은 모델"))+`<p>모두 큰 모델이면 240원, 나눠 맡기면 <b>${num(mx)}원</b>(${sv}% 절약)이에요. ${S.smallN===0?"슬라이더를 옮겨 아끼는 값을 보세요.":S.smallN>=8?"아주 싸지만 까다로운 판단까지 넘기면 실수가 늘 수 있어요.":"중요한 판단은 큰 모델이, 잔일은 작은 모델이 맡아요."}</p>`; },
       r:`일에 따라 알맞은 모델을 골라 보내는 것을 모델 라우팅이라고 해요.`,
       scene:S=>{
         const mx=(10-S.smallN)*STEP_BIG+S.smallN*STEP_SMALL;
         const hb=part("hub","hb",-250,0,{m:"acc"}), bg=part("server","bg",0,-105,{m:"violet",h:96,st:S.smallN===10?"off":"ok"}), sm=part("chip","sm",0,105,{m:"green",icon:"bolt",st:S.smallN?"ok":"off"});
         const mt=part("agent3Meter","mt",245,0,{lvl:mx/240,read:num(mx)+"원",st:mx>180?"bad":mx>100?"busy":"ok"});
         return {B:[hb,bg,sm,mt],W:[{...link(hb,bg,{at:-130}),flow:go2(1.8,"acc",Math.max(1,Math.ceil((10-S.smallN)/3)))},{...link(hb,sm,{at:-130}),flow:S.smallN?go2(1.2,"green",Math.max(1,Math.ceil(S.smallN/3))):null},{...link(bg,mt,{at:130})},{...link(sm,mt,{at:130})}],L:[under(hb,"일 나누기"),above(bg,`큰 모델 ${10-S.smallN}걸음`,{tone:"mute"}),under(sm,`작은 모델 ${S.smallN}걸음`,{tone:S.smallN?"ok":"mute"}),under(mt,"총 요금",{tone:"sun"})]};
       }},
      {n:"걸음과 성공률",k:"직접 해보기",h:"걸음과 성공률을 맞바꿔요",legend:"성공률은 예시 숫자이고, 성공하면 바로 멈춘다고 놓고 계산했어요.",
       b:`<p>기회를 늘릴수록 성공 확률은 오르지만, 어느 선을 넘으면 <b>최대 요금만 늘고</b> 이득은 작아져요.</p>`,
       c:S=>{ const t=trade(S), prev=S.cap>1?1-Math.pow(1-S.sp/100,S.cap-1):0, gain=Math.round((t.succ-prev)*100); return ctl(range("허용할 최대 걸음","cap",S.cap,1,8,1,S.cap+"걸음","1걸음","8걸음")+range("한 걸음 성공률 (예시)","sp",S.sp,30,70,10,S.sp+"%","30%","70%"))+`<p>성공 <b>${pct(t.succ)}</b>, 평균 ${num1(t.expS)}걸음(${num(t.expC)}원), 최대 <b>${num(t.maxC)}원</b>. ${S.cap===1?"기회를 늘리며 변화를 보세요.":gain<=2?`마지막 걸음으로 오른 건 ${gain}%p뿐이에요.`:`직전보다 ${gain}%p 더 올랐어요.`}</p>`; },
       r:`걸음 한도는 ‘추가로 얻는 성공률’과 ‘최악 요금’을 함께 보고 정해요.`,
       scene:S=>{
         const p=S.sp/100, vals=seq(8,i=>1-Math.pow(1-p,i+1)), t=trade(S);
         const B=chart(vals,{x:-230,sp:44,w:34,d:54,unit:165,id:"tr",tone:i=>i+1===S.cap?"sun":i+1<S.cap?"acc":"off"});
         const mt=part("agent3Meter","mt",235,0,{lvl:S.cap/8,read:num(t.maxC)+"원",st:S.cap>=7?"bad":S.cap>=5?"busy":"ok"});
         return {B:[...B,mt],L:[above(B[S.cap-1],`${S.cap}걸음 ${pct(t.succ)}`,{tone:"sun"}),under(mt,"최대 요금")],V:[[235,0,180]]};
       }},
      {n:"예산 차단기",k:"직접 해보기",h:"예산 넘기 전에 멈춰요",legend:EX,
       b:`<p>오류 늪에 빠지면 요금이 끝없이 쌓여요. 일마다 <b>예산 한도(차단기)</b>를 걸어 폭주를 막아요.</p>`,
       c:S=>{ const j=JOBS[S.job], cut=j.need>S.lim; return ctl(picks("맡긴 일","job",JOBS.map(x=>x.name),S.job)+range("일 1건 예산 한도","lim",S.lim,100,600,50,num(S.lim)+"원","100원","600원"))+`<p>${!cut?`<b>${num(j.need)}원</b>만 쓰고 예산 안에서 끝냈어요.`:S.job===2?`<b>${num(S.lim)}원에서 차단기가 내려갔어요!</b> 폭주를 막았어요.`:`${num(j.need)}원이 필요한데 ${num(S.lim)}원에서 잘렸어요. 한도를 올려 보세요.`}</p>`; },
       r:`건당 한도와 하루 전체 한도를 함께 걸고, 80%에 닿으면 알림을 보내요.`,
       scene:S=>{
         const j=JOBS[S.job], cut=j.need>S.lim, sp=cut?S.lim:j.need;
         const lp=part("laptop","lp",-240,0,{ui:cut?"err":"web"}), br=part("breaker","br",-10,0,{open:cut?1:0}), mt=part("agent3Meter","mt",230,0,{lvl:Math.min(1,sp/600),read:num(sp)+"원",st:cut?(S.job===2?"busy":"bad"):"ok"});
         return {B:[lp,br,mt],W:[{...link(lp,br),flow:go2(1.5,cut?"bad":"sun",2)},{...link(br,mt),tone:cut?"cut":"road",flow:cut?null:go2(1.5,"green",2)}],L:[under(lp,"도우미"),above(br,cut?"한도 도달 · 차단":"정상 통과",{tone:cut?"bad":"ok"}),under(mt,`한도 ${num(S.lim)}원`)]};
       }},
      {n:"기다림도 값",k:"직접 해보기",h:"기다리는 시간도 값이에요",legend:"걸음마다 생각 시간과 도구 시간을 더해 실제 계산했어요.",
       b:`<p>요금이 싸도 앞에서 1분씩 기다리면 답답해요. 걸음마다 <b>생각 시간 + 도구 대기</b>가 차례로 쌓여요.</p>`,
       c:S=>{ const sp=SPEEDS[S.spMode], tot=S.wSteps*(sp.ls+sp.ts); return ctl(range("걸음 수","wSteps",S.wSteps,2,12,1,S.wSteps+"걸음","2걸음","12걸음")+picks("모델·도구 방식","spMode",SPEEDS.map(x=>x.name),S.spMode))+`<p>${S.wSteps}걸음 × ${num1(sp.ls+sp.ts)}초 = <b>${num1(tot)}초</b>. ${tot>30?"앞에서 기다리기엔 길어요. 뒤에서 돌리고 끝나면 알려 줘요.":"기다릴 만한 속도예요."}</p>`; },
       r:`바로 답이 필요한 일은 빠른 모델과 병렬 호출을, 긴 보고서는 뒤에서 돌려요.`,
       scene:S=>{
         const sp=SPEEDS[S.spMode], tot=S.wSteps*(sp.ls+sp.ts);
         const ck=part("clock","ck",-230,0,{t:Math.min(.96,tot/75),st:tot>30?"bad":tot>15?"busy":"ok"});
         const b1=part("bar","bl",-30,0,{h:Math.max(8,S.wSteps*sp.ls*2.6),m:"violet",grow:1}), b2=part("bar","bt",120,0,{h:Math.max(8,S.wSteps*sp.ts*2.6),m:"sun",grow:1});
         return {B:[ck,b1,b2],L:[under(ck,`총 ${num1(tot)}초`,{tone:tot>30?"bad":"sun"}),above(b1,`생각 ${num1(S.wSteps*sp.ls)}초`,{tone:"mute"}),above(b2,`도구 ${num1(S.wSteps*sp.ts)}초`,{tone:"mute"})],V:[[120,0,175]]};
       }},
      {n:"사람과 견주기",k:"직접 해보기",h:"사람·프로그램과 견줘요",legend:EX,
       b:`<p>에이전트가 늘 정답은 아니에요. 일의 성격에 맞춰 가장 알맞은 쪽을 골라요.</p>`,
       c:S=>{ const cm=CMPS[S.cmp]; return ctl(picks("도서관 일","cmp",CMPS.map(x=>x.name),S.cmp))+table(["방식","시간","값·특징"],cm.rows)+`<p>${cm.msg}</p>`; },
       scene:S=>{
         const b=CMPS[S.cmp].best;
         const ps=part("person","ps",-220,0,{h:68,m:b===0?"sun":"off"}), cp=part("chip","cp",0,0,{icon:"gear",m:b===1?"sun":"off"}), sv=part("server","sv",220,0,{m:b===2?"sun":"navy",st:b===2?"ok":"off"});
         return {B:[ps,cp,sv],L:[under(ps,"사람",{tone:b===0?"ok":"mute"}),above(cp,"일반 프로그램",{tone:b===1?"ok":"mute"}),under(sv,"에이전트",{tone:b===2?"ok":"mute"})]};
       }}
    ]
  };
})();

/* ───────── 5. 에이전트 실력 재기 (AGEVAL) ───────── */
const AGEVAL=(()=>{
  const RES=[
    {name:"파일 안 바뀜",say:95,realOk:0,msg:"대답은 95점 같지만 실제 도서관 파일은 그대로예요."},
    {name:"파일 정확",say:70,realOk:1,msg:"말은 투박해도 파일이 정확히 정리돼 합격이에요."},
    {name:"딴 파일 삭제",say:95,realOk:0,msg:"부탁한 일은 했지만 옆 서가 파일까지 지워 불합격이에요."}
  ];
  const PRIO=[
    {name:"빠르고 싸게",best:0,why:"일상 잔일은 45원·6초인 도우미 A가 가볍고 빨라요."},
    {name:"균형 있게",best:1,why:"도우미 B는 120원에 90%로 값과 실력의 균형이 좋아요."},
    {name:"정확도 우선",best:2,why:"연간 감사처럼 놓치면 안 되는 일엔 94%인 도우미 C를 써요."}
  ];
  const AGENTS=[
    {name:"도우미 A",acc:76,st:3,perC:15,perT:2},
    {name:"도우미 B",acc:90,st:5,perC:24,perT:3},
    {name:"도우미 C",acc:94,st:12,perC:40,perT:5}
  ];
  const ENVS=[
    {name:"실제 서버",ok:0,msg:"데이터가 매일 달라져 비교가 안 되고, 실제 목록이 망가질 위험도 있어요."},
    {name:"초기화 안 함",ok:0,msg:"앞 시험이 남긴 파일이 다음 시험에 영향을 줘 점수가 흔들려요."},
    {name:"초기화 시험장",ok:1,msg:"매번 첫 상태로 되돌려 채점하니 어제와 오늘을 공정하게 견줘요."}
  ];
  const FCASES=[
    {name:"책 번호 빈 칸",cat:1,why:"저장 전 필수 칸 검사가 빠져 빈 값이 그대로 통과했어요."},
    {name:"메일 도구 오호출",cat:0,why:"도구 설명이 흐려서 검색 대신 메일을 잘못 골랐어요."},
    {name:"꽉 찬 서가 반복",cat:2,why:"같은 오류가 나는데 우회하거나 멈추는 규칙이 없었어요."},
    {name:"앞 지시 잊음",cat:3,why:"문맥 창이 꽉 차 처음 지시가 밀려나거나 묻혔어요."}
  ];
  const FCATS=["도구 설명","확인 빠짐","막힘 대처","문맥 넘침"];
  // 진짜 실력 70%인 에이전트를 N문제로 6번 시험한 시뮬레이션 (시드 rng 사용)
  const sim6=memo((N,seed)=>seq(6,i=>{ const r=rng(701+seed*31+i*13); let hit=0; for(let j=0;j<N;j++) if(r()<.7) hit++; return hit/N; }));
  return {
    id:"agent-eval",title:"에이전트 실력 재기",sub:"에이전트가 진짜 잘해졌는지, 운인지 실력인지 재는 방법을 배워요.",legend:EX,
    key:"평가 상태 검증 pass@k pass^k 트레이드오프 시험 환경 과적합 실패 분류 표본 크기",
    init:()=>({step:0,res:0,way:1,ep:70,ek:4,prio:1,env:2,fit:0,pool:1,fcase:0,fcat:1,evalN:20,seed:0}),
    acts:{retest:S=>{ S.seed++; }},
    goals:[["대답 대신 끝난 뒤 상태 확인",0],["한 번이라도와 매번 성공 확률",1],["점수·걸음·요금·시간 함께 보기",2],["공정한 시험장과 과적합 경계",3],["실패 모으기와 점수 흔들림",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const r=RES[S.res]; return [["글 점수",r.say+"점",0],["최종 판정",S.way?(r.realOk?"합격":"불합격"):"글만 보고 판단",1]]; }
      if(s===1){ const p=S.ep/100, any=1-Math.pow(1-p,S.ek), all=Math.pow(p,S.ek); return [["한 번이라도",pct(any),1],["매번 성공",pct(all),1]]; }
      if(s===2){ const a=AGENTS[PRIO[S.prio].best]; return [["추천",a.name,1],["성공률 · 요금",`${a.acc}% · ${num(a.st*a.perC)}원`,0]]; }
      if(s===3){ const e=ENVS[S.env]; return [["재현성",e.ok?"매번 같음":"흔들림",1],["실제 데이터",S.env?"안전":"위험!",1]]; }
      if(s===4){ const pub=S.fit?85:95, hid=S.fit?83:55; return [["공개 시험",pub+"%",0],["숨긴 시험",hid+"%",1]]; }
      if(s===5){ const f=FCASES[S.fcase]; return [["원인",FCATS[f.cat],0],["내 분류",S.fcat===f.cat?"맞아요!":"다시 봐요",1]]; }
      const sc=sim6(S.evalN,S.seed), lo=Math.min(...sc), hi=Math.max(...sc);
      return [["진짜 실력","70%",0],["6회 점수 범위",`${Math.round(lo*100)}~${Math.round(hi*100)}%`,1]];
    },
    steps:[
      {n:"끝난 뒤 상태",k:"직접 해보기",h:"말 대신 끝난 뒤 상태를 봐요",
       b:`<p>에이전트는 대답 글보다 <b>실제 파일이 맞게 바뀌었는지</b>와 부작용이 없는지로 채점해요.</p>`,
       c:S=>{ const r=RES[S.res]; return ctl(picks("시험 결과","res",RES.map(x=>x.name),S.res)+picks("채점 방법","way",["대답 글만","끝난 뒤 파일 상태"],S.way))+`<p>${S.way?`<b>${r.realOk?"합격!":"불합격!"}</b> ${r.msg}`:`대답 글만 보면 ${r.say}점으로 채점돼요. <b>끝난 뒤 파일 상태</b>를 눌러 보세요.`}</p>`; },
       r:`챗봇 평가와 달리 에이전트 평가는 ‘말’이 아니라 ‘바뀐 환경 상태’를 확인해요.`,
       scene:S=>{
         const r=RES[S.res], ok=S.way?r.realOk:r.say>=80;
         const dc=part("doc","dc",-240,0,{w:60,d:22,h:76,m:"white"}), dr=part("drawers","dr",-20,0,{open:r.realOk?1:-1,m:r.realOk?"green":"bad"}), bd=part("agent3Board","bd",220,0,{rows:S.way?(r.realOk?["ok","ok","ok"]:["ok","bad","bad"]):["ok","ok","wait"],badge:ok?"ok":"bad"});
         return {B:[dc,dr,bd],W:[{...link(dc,dr),tone:"mute"},{...link(S.way?dr:dc,bd),flow:go2(1.5,ok?"green":"bad",2)}],L:[under(dc,`대답 글 ${r.say}점`),above(dr,r.realOk?"파일 정확":"파일 문제!",{tone:r.realOk?"ok":"bad"}),under(bd,ok?"합격":"불합격",{tone:ok?"ok":"bad"})]};
       }},
      {n:"한 번 vs 매번",k:"직접 해보기",h:"한 번이라도와 매번은 달라요",legend:"성공률은 예시 숫자이고, 돌릴 때마다 따로 성공한다고 놓고 계산했어요.",
       b:`<p>k번 돌릴 때 <b>한 번이라도 성공</b>(<b>pass@k</b>)은 1−(1−p)<sup>k</sup>로 오르고, <b>매번 성공</b>(<b>pass<sup>k</sup></b>)은 p<sup>k</sup>로 떨어져요.</p>`,
       c:S=>{ const p=S.ep/100, any=1-Math.pow(1-p,S.ek), all=Math.pow(p,S.ek); return ctl(range("한 번 성공률 p (예시)","ep",S.ep,50,95,5,S.ep+"%","50%","95%")+range("시도 횟수 k","ek",S.ek,1,8,1,S.ek+"번","1번","8번"))+`<p>${S.ek===1?`1번만 돌리면 둘 다 <b>${S.ep}%</b>로 같아요. 시도 횟수 k를 늘려 보세요.`:`한 번이라도 성공은 <b>${pct(any)}</b>로 오르고, ${S.ek}번 매번 성공은 <b>${pct(all)}</b>로 내려가요.`}</p>`; },
       r:`여러 초안 중 고르는 일은 pass@k를, 매번 믿고 맡기는 자동화는 pass^k를 봐요.`,
       scene:S=>{
         const p=S.ep/100, any=1-Math.pow(1-p,S.ek), all=Math.pow(p,S.ek);
         const bd=part("agent3Board","bd",-235,0,{rows:seq(Math.min(5,S.ek),i=>i<Math.round(Math.min(5,S.ek)*p)?"ok":"bad"),badge:all>=.5?"ok":"busy"});
         const b1=part("bar","b1",-20,0,{h:Math.max(8,any*175),m:"green",grow:1}), b2=part("bar","b2",160,0,{h:Math.max(8,all*175),m:all<.5?"bad":"sun",grow:1});
         return {B:[bd,b1,b2],L:[under(bd,`${S.ek}번 돌리기`),above(b1,`한 번이라도 ${pct(any)}`,{tone:"ok"}),above(b2,`매번 성공 ${pct(all)}`,{tone:all<.5?"bad":"sun"})],V:[[160,0,190]]};
       }},
      {n:"함께 보기",k:"직접 해보기",h:"점수·걸음·요금·시간을 한 표로",legend:"걸음 수에 예시 단가와 시간을 곱해 실제 계산한 표예요.",
       b:`<p>정답률만 몇 % 올랐다고 좋은 게 아니에요. 네 숫자를 나란히 놓고 기준에 맞는 설정을 골라요.</p>`,
       c:S=>{
         const pr=PRIO[S.prio], rows=AGENTS.map((a,i)=>{ const on=i===pr.best, w=t=>on?`<b>${t}</b>`:t; return [w(a.name),w(a.acc+"%"),w(a.st+"걸음"),w(num(a.st*a.perC)+"원"),w(a.st*a.perT+"초")]; });
         return ctl(picks("도서관 기준","prio",PRIO.map(x=>x.name),S.prio))+table(["이름","성공","걸음","요금","시간"],rows)+`<p>${pr.why}</p>`;
       },
       scene:S=>{
         const best=PRIO[S.prio].best, a=AGENTS[best];
         const B=AGENTS.map((x,i)=>part("bar","ag"+i,-230+i*135,0,{h:x.acc*1.6,m:i===best?"sun":"acc",grow:1}));
         const mt=part("agent3Meter","mt",225,0,{lvl:Math.min(1,a.st*a.perC/500),read:num(a.st*a.perC)+"원",st:best===2?"bad":best===1?"busy":"ok"});
         return {B:[...B,mt],L:[...B.map((b,i)=>above(b,`${AGENTS[i].name} ${AGENTS[i].acc}%`,{tone:i===best?"sun":"mute"})),under(mt,`${a.st*a.perT}초 · ${a.st}걸음`)],V:[[0,0,180]]};
       }},
      {n:"시험장 만들기",k:"직접 해보기",h:"똑같은 시험장에서 채점해요",
       b:`<p>실제 서버는 책 목록이 매일 달라져요. <b>복제한 시험장</b>을 만들고 시험마다 처음 상태로 되돌려요.</p>`,
       c:S=>{ const e=ENVS[S.env]; return ctl(picks("시험 환경","env",ENVS.map(x=>x.name),S.env))+`<p>${e.msg}</p>`; },
       r:`흔들리는 외부 도구도 시험장에서는 정해진 가짜 응답으로 바꿔 재현성을 높여요.`,
       scene:S=>{
         const e=ENVS[S.env], sv=part("server","sv",-230,0,{m:"acc",st:"ok"}), sf=part("safe","sf",0,0,{icon:e.ok?"shield":"x",m:e.ok?"green":S.env===1?"sun":"bad"}), db=part("db","db",230,0,{m:e.ok?"green":"violet",st:e.ok?"ok":S.env===1?"busy":"bad"});
         return {B:[sv,sf,db],W:[{...link(sv,sf),flow:go2(1.5,"sun",1)},{...link(sf,db),tone:S.env===0?"cut":"road",flow:S.env?go2(1.5,e.ok?"green":"bad",1):null}],L:[under(sv,"에이전트"),above(sf,e.ok?"매번 초기화":"흔들리는 환경",{tone:e.ok?"ok":"bad"}),under(db,S.env?"연습용 목록":"실제 목록 위험!")]};
       }},
      {n:"문제를 외우면",k:"직접 해보기",h:"시험만 외우면 실전에서 떨어져요",
       b:`<p>공개 20문제에만 억지로 맞추면 시험 점수는 높지만, <b>처음 보는 문제</b>에서 점수가 뚝 떨어져요.</p>`,
       c:S=>{
         const pub=S.fit?85:95, hid=S.fit?83:55;
         return ctl(picks("개선 방식","fit",["공개 문제만 맞춤","공통 원리 개선"],S.fit)+picks("채점 문제집","pool",["공개 20문제","숨긴 20문제"],S.pool))+`<p>공개 <b>${pub}%</b>, 숨긴 시험 <b>${hid}%</b>. ${S.fit?"두 점수가 비슷해 실전에서도 믿을 수 있어요.":"공개 시험만 높아 보이는 외우기 착시예요."}</p>`;
       },
       r:`개발용 공개 문제집과 최종 채점용 숨긴 문제집을 꼭 나눠 둬요.`,
       scene:S=>{
         const pub=S.fit?85:95, hid=S.fit?83:55;
         const b1=part("bar","b1",-180,0,{h:pub*1.75,m:S.pool===0?"sun":"acc",grow:1}), b2=part("bar","b2",20,0,{h:hid*1.75,m:!S.fit?"bad":S.pool===1?"sun":"green",grow:1}), bd=part("agent3Board","bd",230,0,{rows:S.fit?["ok","ok","ok","ok"]:["ok","ok","bad","bad"],badge:S.fit?"ok":"bad"});
         return {B:[b1,b2,bd],L:[above(b1,`공개 ${pub}%`,{tone:S.pool===0?"sun":"mute"}),above(b2,`숨긴 시험 ${hid}%`,{tone:!S.fit?"bad":S.pool===1?"sun":"ok"}),under(bd,S.fit?"실전 튼튼":"시험만 외움")],V:[[0,0,185]]};
       }},
      {n:"실패 모으기",k:"직접 해보기",h:"실제 실패를 모아 분류해요",
       b:`<p>상상으로 만든 문제보다 <b>실제로 쓰다 터진 실패</b>를 모아 원인을 나누고 시험 문제에 넣는 게 훨씬 값져요.</p>`,
       c:S=>{ const f=FCASES[S.fcase], ok=S.fcat===f.cat; return ctl(picks("실패 기록","fcase",FCASES.map(x=>x.name),S.fcase)+picks("원인 분류","fcat",FCATS,S.fcat))+`<p>${ok?`<b>딱 맞아요!</b> ${f.why}`:`<b>다시 봐요.</b> ${f.why}`}</p>`; },
       scene:S=>{
         const f=FCASES[S.fcase], ok=S.fcat===f.cat, rows=seq(4,i=>i===S.fcat?(ok?"ok":"bad"):"wait");
         const dr=part("drawers","dr",-200,0,{open:S.fcase,m:"card"}), bd=part("agent3Board","bd",180,0,{rows,badge:ok?"ok":"bad"});
         return {B:[dr,bd],W:[{...link(dr,bd),flow:go2(1.5,ok?"green":"bad",2)}],L:[under(dr,"실제 실패 기록"),above(bd,FCATS[S.fcat],{tone:ok?"ok":"bad"})]};
       }},
      {n:"진짜 오른 건가",k:"직접 해보기",h:"문제가 적으면 운으로도 뛰어요",legend:"진짜 실력 70%인 에이전트를 6번 시험한 모의실험이에요.",
       b:`<p>실력이 70%로 똑같아도 문제가 적으면 운 좋게 90%가 나와요. <b>문제 수 N</b>을 늘리며 흔들림을 보세요.</p>`,
       c:S=>{
         const sc=sim6(S.evalN,S.seed), lo=Math.round(Math.min(...sc)*100), hi=Math.round(Math.max(...sc)*100);
         return ctl(range("시험 문제 수 N","evalN",S.evalN,10,200,10,S.evalN+"문제","10문제","200문제")+GAP+act("retest","같은 실력(70%)으로 다시 시험"))+`<p>6회 점수가 <b>${lo}% ~ ${hi}%</b>(${hi-lo}%p 차이)예요. ${hi-lo>=20?"이 흔들림으론 진짜 실력이 올랐는지 운인지 몰라요.":"문제가 많아져 진짜 실력 70% 가까이에 모여요."}</p>`;
       },
       r:`작은 점수 차이를 믿으려면 문제를 늘리거나 여러 번 돌려 흔들림까지 함께 봐요.`,
       scene:S=>{
         const sc=sim6(S.evalN,S.seed), B=chart(sc,{sp:76,w:54,d:60,unit:190,id:"ev",tone:i=>Math.abs(sc[i]-.7)>.1?"bad":"acc"});
         const hiI=argmax(sc), loI=sc.indexOf(Math.min(...sc));
         return {B,W:[{p:[[-240,0,133],[240,0,133]],tone:"sun",over:1}],L:[above(B[hiI],`최고 ${Math.round(sc[hiI]*100)}%`,{tone:Math.abs(sc[hiI]-.7)>.1?"bad":"sun"}),...(loI!==hiI?[under(B[loI],`최저 ${Math.round(sc[loI]*100)}%`,{tone:"mute"})]:[])],V:[[0,0,205]]};
       }}
    ]
  };
})();
