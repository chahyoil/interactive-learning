"use strict";
/* ═════════ 2장 전용 부품 (agent2…) ═════════ */
ART.agent2Strip=(w,d,h,o)=>{
  const cap=o.cap||100, segs=o.segs||[], uw=w-16, bh=h-18, darkT="#24304a";
  let s=cube(0,0,0,w,d,14,MAT.steel)+onT(8,8,uw,d-16,14,darkT);
  for(let k=1;k<4;k++) s+=onF(8+uw*k/4-1,3,2,8,d,"rgba(35,33,29,.45)");
  let at=0, ov=0;
  segs.forEach((q,idx)=>{
    if(!q.v||q.v<=0) return;
    const fit=Math.max(0,Math.min(q.v,cap-at));
    if(fit>0){
      const sx=8+at/cap*uw, sw=Math.min(w-8-sx,Math.max(4,fit/cap*uw-2.5)), m=MAT[q.m||"acc"];
      s+=cube(sx,12,14,sw,d-24,bh,m);
      if(o.lock&&idx<o.lock) s+=onF(sx+2,17,Math.max(2,sw-4),5,d-12,"#fff");
      if(q.tag&&sw>=q.tag.length*14+12){
        const lite=q.m==="sun"||q.m==="white"||q.m==="steel"||q.m==="off"||q.m==="card";
        s+=word(q.tag,"F",sx+sw/2,d-12,14+bh*.54,Math.min(14,sw/Math.max(2,q.tag.length)*.95),lite?"#23211d":"#fff");
      }
    }
    if(fit<q.v) ov+=q.v-fit;
    at+=q.v;
  });
  if(o.mark){ const mx=8+o.mark*uw; s+=line([[mx,6,h-2],[mx,d-6,h-2]],"var(--bad)",2.6); }
  if(ov>0){
    const ow=Math.min(uw*.32,Math.max(46,ov/cap*uw));
    s+=cube(w-8-ow,14,h-4,ow,d-28,20,MAT.bad)+word("넘침","F",w-8-ow/2,d-14,h+6,13,"#fff");
  }
  return s;
};
SIZE.agent2Strip=[420,96,56];

ART.agent2Desk=(w,d,h,o)=>{
  const pages=o.pages||2, topZ=10+pages*4, rows=o.rows||[];
  let s=cube(0,0,0,w,d,10,MAT[o.m||"card"]);
  for(let i=0;i<pages;i++) s+=cube(w*.12+i*2,d*.1+i*1.5,10+i*4,w*.7,d*.8,4,MAT.white);
  s+=cube(w*.34,d*.08,topZ,w*.26,d*.1,5,MAT.steel);
  s+=onT(w*.17,d*.21,w*.6,d*.12,topZ,o.st==="bad"?"var(--bad)":"var(--acc)");
  if(o.head) s+=word(o.head,"T",w*.47,d*.27,topZ,12,"#fff");
  const n=Math.min(rows.length,6), sp=n?(d*.52)/Math.max(4,n):10;
  rows.slice(0,6).forEach((r,i)=>{
    const ry=d*.38+i*sp, c=r.st==="done"?"#3b8152":r.st==="now"?"var(--sun)":r.st==="bad"?"var(--bad)":"#cbd5e1";
    const lc=r.st==="bad"?"var(--bad)":r.st==="now"?"#23211d":r.st==="done"?"#7f91a8":"#b7c3d1";
    s+=onT(w*.18,ry,9,Math.max(4,sp*.55),topZ,c)+onT(w*.28,ry+1,w*.46*(r.len||.75),Math.max(3,sp*.42),topZ,lc);
  });
  s+=cube(w*.87,d*.24,10,7,d*.5,6,MAT.sun)+cube(w*.87,d*.74,10,7,7,6,MAT.navy);
  return s;
};
SIZE.agent2Desk=[156,124,24];

ART.agent2Folder=(w,d,h,o)=>{
  const m=mat(o,"sun"), op=o.open?1:0, sh=o.sheets??3, fy=op?d-10:d-18, lift=op?12:3;
  let s=cube(0,2,0,w,10,h-10,m)+cube(4,2,h-10,w*.42,10,10,m);
  for(let i=0;i<sh;i++) s+=cube(6,13+i*4,5,w-12,3,Math.max(12,h-18+lift-i*2),MAT.white);
  if(op&&sh) for(let i=0;i<3;i++) s+=onF(12,h-14-i*10,w*(i===2?.4:.64),3,13+(sh-1)*4+3,"#9fb1c6");
  s+=cube(0,fy,0,w,10,h-14,m)+onF(w*.12,h*.28,w*.76,h*.36,fy+10,"rgba(255,255,255,.32)");
  const lite=o.m==="sun"||o.m==="white"||o.m==="off"||o.m==="card"||!o.m;
  if(o.tag) s+=word(o.tag,"F",w/2,fy+10,h*.46,o.fs||15,lite?"#23211d":"#fff");
  else if(o.icon) s+=ico(o.icon,"F",w/2,fy+10,h*.46,Math.min(w,h)*.44,lite?"#23211d":"#fff",2.3);
  if(o.badge){ const [a,b]=P(w*.84,fy+10,h*.74); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="6" style="fill:${LED[o.badge]||LED.ok}"/>`; }
  return s;
};
SIZE.agent2Folder=[86,46,76];

/* ═════════ 기존 레슨 KEEP["memory"] 이어 붙이기 (6 → 8단계) ═════════ */
{
  const bx=(id,x,y,t,o={})=>{ const w=o.w||Math.max(64,Math.ceil(textW(t,o.fs||21))+30), d=o.d||60; return {id,z:0,h:42,face:t,...o,w,d,x:x-w/2,y:y-d/2}; };
  const ln=(a,b,tone="solid",o={})=>({from:a.id,to:b.id,tone,arrow:1,...o});
  const POL=[["모두 12개",12,"잡담까지 다 적어 매 바퀴 불필요한 글도 꺼내요."],["핵심 4개",4,"선호와 주의점만 남겨 적은 값으로 꼭 챙겨요."],["안 적기",0,"토큰은 0이지만 새 대화마다 다시 말해야 해요."]];
  const TOK=120;
  more(KEEP["memory"],{
    init:{msep:0,mdel:0,mpol:1,mturn:6},
    acts:{mErase:S=>{ S.mdel=S.mdel?0:1; }},
    goals:[["사람마다 나누고 지우기",0],["남길 기억과 꺼내는 값",1]],
    steps:[
      {n:"나누고 지우기",k:"직접 해보기",h:"사람마다 칸을 나누고, 원하면 지워요",legend:EX,
       b:`<p>도서관 도우미가 민수와 지연의 기록을 함께 맡아요. 저장소를 <b>사람마다 따로</b> 두지 않으면 남의 기억이 섞일 수 있어요.</p>`,
       c:S=>ctl(picks("저장소 나누기","msep",["한 통에 섞기","사람마다 따로"],S.msep)+GAP+act("mErase",S.mdel?"민수 기억 되살리기":"민수: ‘내 기억 지워 줘’"))
         +`<p>${S.msep?(S.mdel?"민수 칸만 깔끔히 비웠어요. 지연의 기억은 그대로 안전해요.":"각자 칸이 나뉘어 서로 섞이지 않아요. 지워 달라는 요청도 누르고 확인해 보세요."):(S.mdel?"한 통에 섞여 있어서 민수 것만 골라 지우다 지연 기록까지 흔들려요.":"지연이 물었을 때 민수의 대출 취향이 같이 나올 수 있어요.")}</p>`,
       r:`개인정보는 꼭 필요한 것만 적고, 사용자가 삭제를 요청하면 저장소에서 깔끔히 지울 수 있어야 해요.`,
       hud:S=>[["저장 방식",S.msep?"사람마다 따로":"한 통에 섞음",1],["민수 기억",S.mdel?"지워짐":"남아 있음",1]],
       scene:S=>{
         const u1=bx("u1",-245,-85,"민수",{w:86,d:62,tone:"sun"}), u2=bx("u2",-245,85,"지연",{w:86,d:62,tone:"acc"});
         const m=bx("llm",-45,0,"LLM",{w:106,d:96,h:80,tone:"dark",fs:26});
         if(!S.msep){
           const st=bx("st0",195,0,S.mdel?"일부 손상":"공용 저장소",{w:136,d:126,h:70,tone:S.mdel?"bad":"sun",...CYL,fs:17});
           return {B:[u1,u2,m,st],W:[ln(u1,m),ln(u2,m),ln(m,st,S.mdel?"bad":"sun")],L:[above(st,S.mdel?"누구 것인지 섞여 있어요":"둘의 기억이 한 통에",{tone:"bad"})]};
         }
         const s1=bx("st1",195,-85,S.mdel?"비었음":"민수 칸",{w:116,d:104,h:S.mdel?24:64,tone:S.mdel?"ghost":"sun",...CYL,fs:17});
         const s2=bx("st2",195,85,"지연 칸",{w:116,d:104,h:64,tone:"acc",...CYL,fs:17});
         return {B:[u1,u2,m,s1,s2],W:[ln(u1,m),ln(u2,m),...(S.mdel?[]:[ln(m,s1,"sun")]),ln(m,s2,"acc")],L:[above(s1,S.mdel?"요청대로 삭제함":"민수만 접근",{tone:S.mdel?"ok":"sun"}),above(s2,"지연 기억 유지",{tone:"ok"})]};
       }},
      {n:"기억의 값",k:"직접 해보기",h:"남길 기억이 토큰 값을 정해요",legend:"기억 하나를 꺼낼 때 120토큰이 든다고 보고 계산했어요.",
       b:`<p>꺼내 온 기억은 매 바퀴 문맥 창에 다시 들어가요. <b>오래 쓸 사실만</b> 골라 적어야 가벼워요.</p>`,
       c:S=>{ const [,cnt,msg]=POL[S.mpol], per=cnt*TOK, tot=per*S.mturn;
         return ctl(picks("기억 기준","mpol",POL.map(x=>x[0]),S.mpol)+GAP+range("대화 바퀴 수","mturn",S.mturn,2,10,1,S.mturn+"바퀴","짧게","길게"))
           +`<p>바퀴마다 ${num(per)}토큰, ${S.mturn}바퀴면 모두 <b>${num(tot)}토큰</b>이에요. ${msg}</p>`; },
       r:`선호나 규칙처럼 다시 쓸 사실만 남기고, ‘고마워요’ 같은 일회성 말은 빼요.`,
       hud:S=>{ const per=POL[S.mpol][1]*TOK; return [["바퀴마다 꺼내는 양",num(per)+"토큰",0],[`${S.mturn}바퀴 합계`,num(per*S.mturn)+"토큰",1]]; },
       scene:S=>{
         const cnt=POL[S.mpol][1], tot=cnt*TOK*S.mturn;
         const keep=bx("mk",-210,-70,"오래 쓸 사실 4개",{w:152,d:62,h:42,tone:cnt>=4?"sun":"ghost",fs:16});
         const tmp=bx("mt",-210,70,"임시 잡담 8개",{w:152,d:62,h:42,tone:cnt===12?"bad":"ghost",fs:16});
         const m=bx("llm",10,0,"창",{w:94,d:86,h:64,tone:"dark",fs:24});
         const bar={id:"mb",x:165,y:-36,z:0,w:80,d:72,h:Math.max(10,tot/95),tone:cnt===12?"bad":cnt?"acc":"ghost",grow:1};
         return {B:[keep,tmp,m,bar],W:[...(cnt>=4?[ln(keep,m,"sun")]:[]),...(cnt===12?[ln(tmp,m,"bad")]:[]),ln(m,bar)],L:[above(bar,`${num(tot)}토큰`,{tone:cnt===12?"bad":cnt?"sun":"mute"})],V:[[245,0,175]]};
       }}
    ]
  });
}

/* ═════════ 1. 문맥 예산 짜기 ═════════ */
const CTXBUDGET=(()=>{
  const CAP=16000, SYS=1500, CHAT=2000;
  const used1=S=>SYS+S.ntool*400+CHAT+S.resk*1000;
  const CUT=[["통째로 넣기",12000,"원본 표를 그대로 넣어 창이 넘쳤어요. 앞 대화나 지시가 밀려날 수 있어요."],["앞 50줄만",2200,"자리는 넉넉해졌지만, 51번째 줄 뒤에 있는 책은 보지 못해요."],["조건으로 거르기",900,"‘대출 가능 · 2024년 이후’로 먼저 걸러서 꼭 필요한 책만 깔끔히 실었어요."]];
  const PFX=4000, ADD=600, TURNS=6;
  const cacheCalc=(fix,disc)=>{
    let full=0, pay=0;
    for(let i=1;i<=TURNS;i++){
      const pre=PFX+(i-1)*ADD, tot=pre+ADD;
      full+=tot;
      pay+=fix&&i>1?pre*(1-disc/100)+ADD:tot;
    }
    return {full,pay,save:1-pay/full};
  };
  const LANG=[["한국어 글",1.0,"한국어는 어림잡아 1글자에 1토큰 안팎으로 잡아요."],["영어 글",.25,"영어는 보통 4글자쯤이 1토큰이 돼요."],["코드·표",.35,"기호와 줄바꿈이 섞인 코드는 약 3글자에 1토큰쯤이에요."]];
  const estTok=S=>Math.round(S.chars*LANG[S.lang][1]);
  const PRN=[["그대로 두기",3500,4000,1200,"다 쓴 결과 둘이 창을 7,500토큰이나 차지하고 있어요."],["다 쓴 결과 2개 비우기",100,100,1200,"끝난 결과는 ‘확인 완료’ 한 줄로 줄여 <b>7,300토큰</b>을 아꼈어요. 필요한 서고 위치는 그대로예요."],["지금 쓰는 결과까지 비우기",100,100,0,"자리는 제일 넓지만, 지금 답에 꼭 필요한 서고 위치까지 사라졌어요."]];
  return {id:"context-budget",title:"문맥 예산 짜기",sub:"한정된 문맥 창을 어디에 얼마나 쓸지 미리 나누고 아껴요.",legend:SIM,key:"문맥 창 토큰 예산 캐시 프롬프트 절약 잘라내기",
    init:()=>({step:0,ntool:4,resk:3,cut:0,fix:1,disc:75,lang:0,chars:4000,fill:75,act6:1,prn:1}),
    acts:{},
    goals:[["문맥 창의 네 몫",0],["큰 도구 결과 줄이기",1],["원본은 파일로 빼기",2],["앞부분 고정 캐시 효과",3],["글자로 토큰 어림하기",4],["넘치기 전에 비우고 정리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const u=used1(S), left=CAP-u; return [["쓴 양",`${num(u)} / ${num(CAP)}`,1],["남은 자리",left<0?`${num(-left)} 넘침`:num(left)+"토큰",left<0?1:0]]; }
      if(s===1){ const u=SYS+1600+CHAT+CUT[S.cut][1]; return [["도구 결과",num(CUT[S.cut][1])+"토큰",1],["창 전체",u>CAP?"넘침":`${num(u)} / ${num(CAP)}`,1]]; }
      if(s===2) return [["원본 크기","12,000토큰",0],["창에 실은 양","300토큰",1]];
      if(s===3){ const c=cacheCalc(S.fix,S.disc); return [["예시 환산량",num(c.pay)+"토큰",1],["아낀 비율",pct(c.save),1]]; }
      if(s===4){ const e=estTok(S); return [["어림 토큰",num(e)+"토큰",1],["16,000창의 몫",pct(Math.min(1,e/CAP)),0]]; }
      if(s===5) return [["창 사용률",S.fill+"%",1],["남은 자리",100-S.fill+"%",0]];
      const p=PRN[S.prn], tot=2500+p[1]+p[2]+p[3]; return [["쓴 자리",`${num(tot)} / ${num(CAP)}`,1],["서고 위치",p[3]?"남아 있음":"사라짐",p[3]?0:1]];
    },
    steps:[
      {n:"몫 나누기",k:"직접 해보기",h:"문맥 창을 네 몫으로 나눠요",
       b:`<p>도서관 도우미의 문맥 창이 <b>16,000토큰</b>이에요. 지시(1,500)와 대화(2,000)에 도구 설명과 결과가 함께 들어가요.</p>`,
       c:S=>{ const u=used1(S), left=CAP-u;
         return ctl(range("실어 둔 도구 수 (개당 400)","ntool",S.ntool,2,12,2,S.ntool+"개","적게","많이")+range("도구 결과 크기","resk",S.resk,1,10,1,num(S.resk*1000)+"토큰","작게","크게"))
           +`<p>모두 <b>${num(u)}토큰</b>(${pct(Math.min(1,u/CAP))})을 썼어요. ${left<0?`<b>${num(-left)}토큰</b>이 넘쳤어요. 도구 수나 결과를 줄여야 해요.`:left<3000?"남은 자리가 빠듯해요. 다음 답과 결과가 들어갈 여유가 필요해요.":"답할 여유 자리가 아직 넉넉해요."}</p>`; },
       r:`창이 꽉 차기 전에 답을 쓸 자리와 다음 도구 결과가 들어올 여유를 미리 비워 둬요.`,
       scene:S=>{
         const t=S.ntool*400, r=S.resk*1000, u=used1(S);
         const bar=part("agent2Strip","cb0",0,20,{cap:CAP,segs:[{v:SYS,m:"navy",tag:"지시"},{v:t,m:"acc",tag:"도구"},{v:CHAT,m:"green",tag:"대화"},{v:r,m:"sun",tag:"결과"}]});
         return {B:[bar],L:[above(bar,u>CAP?`${num(u-CAP)}토큰 넘침!`:`남은 자리 ${num(CAP-u)}토큰`,{tone:u>CAP?"bad":"ok",dy:-34}),under(bar,"문맥 창 16,000토큰")],V:[[0,20,90]]};
       }},
      {n:"결과 자르기",k:"직접 해보기",h:"도구 결과가 크면 줄여서 넣어요",
       b:`<p>장서 목록을 검색했더니 <b>12,000토큰</b>짜리 표가 나왔어요. 창에 어떻게 실을까요?</p>`,
       c:S=>ctl(picks("실어 넣는 방법","cut",CUT.map(x=>x[0]),S.cut))+`<p>도구 결과가 <b>${num(CUT[S.cut][1])}토큰</b>이에요. ${CUT[S.cut][2]}</p>`,
       r:`앞부분만 무작정 자르기보다, 검색 도구에 조건과 개수 제한을 넘겨 처음부터 작게 받는 편이 좋아요.`,
       scene:S=>{
         const db=part("db","db",-270,0,{m:"violet",text:"표"}), fl=part("hub","fl",-100,0,{w:84,d:76,h:34,icon:"search",m:S.cut===2?"green":S.cut?"sun":"off"});
         const bar=part("agent2Strip","cb1",165,0,{w:320,d:86,h:52,cap:CAP,segs:[{v:5100,m:"navy",tag:"기본"},{v:CUT[S.cut][1],m:S.cut===2?"green":"sun",tag:"결과"}]});
         return {B:[db,fl,bar],W:[{...link(db,fl),flow:go2(1.4,"sun",2)},{...link(fl,bar),flow:go2(1.4,S.cut?"green":"bad",S.cut?1:3)}],L:[above(db,"원본 12,000"),under(fl,["거르지 않음","50줄 자름","조건 걸기"][S.cut],{tone:S.cut===2?"ok":S.cut?"sun":"bad"}),above(bar,`결과 ${num(CUT[S.cut][1])}토큰`,{dy:-34})],V:[[165,0,86]]};
       }},
      {n:"파일로 빼기",k:"개념",h:"원본은 파일로, 줄인 것만 창으로",legend:EX,
       b:`<p>큰 결과를 버리지 않고 <b>파일에 원본을 저장</b>해요. 문맥 창에는 파일 경로와 짧은 요약(300토큰)만 올려 둬요.</p><p>정확한 줄이 필요해지면 그때 그 파일만 부분적으로 열어 보면 돼요.</p>`,
       r:`긴 로그나 검색 표를 파일로 빼 두면 창은 가볍게 유지하고, 원본 정보도 잃지 않아요.`,
       scene:()=>{
         const db=part("db","db",-275,0,{m:"violet",icon:"doc"});
         const fl=part("agent2Folder","raw",30,115,{m:"card",open:1,sheets:4,tag:"books"});
         const bar=part("agent2Strip","cb2",125,-95,{w:300,d:84,h:50,cap:CAP,segs:[{v:5100,m:"navy",tag:"기본"},{v:300,m:"green"}]});
         return {B:[db,fl,bar],W:[{...link(db,fl,{turn:"y"}),flow:go2(1.8,"sun",2)},{...link(db,bar,{turn:"y"}),flow:go2(1.5,"green",1)}],L:[under(db,"검색 결과 12,000"),under(fl,"원본 파일 저장",{tone:"sun"}),above(bar,"창에는 요약 + 경로 300토큰",{tone:"ok"})]};
       }},
      {n:"앞부분 고정",k:"직접 해보기",h:"앞부분을 고정하면 아껴요",legend:"캐시 할인율은 설명을 위해 만든 예시 할인율이에요.",
       b:`<p>6바퀴 동안 앞부분(4,000토큰)은 같아요. <b>앞부분을 고정</b>하면 앞 계산을 다시 써서 아껴요.</p>`,
       c:S=>{ const c=cacheCalc(S.fix,S.disc);
         return ctl(picks("바뀌는 정보(현재 시각) 위치","fix",["맨 앞에 넣기","맨 뒤에 넣기"],S.fix)+GAP+pickN("예시 캐시 할인율","disc",[50,75,90],S.disc,"%"))
           +`<p>환산 <b>${num(c.pay)}</b> / ${num(c.full)}토큰. ${S.fix?`앞부분을 다시 써서 <b>${pct(c.save)}</b> 아꼈어요.`:"앞이 매번 바뀌어 캐시가 깨졌어요(<b>0%</b>)."}</p>`; },
       r:`할인율과 조건은 서비스마다 달라요. 안 바뀌는 지시와 도구는 맨 앞에 둬요.`,
       scene:S=>{
         const c=cacheCalc(S.fix,S.disc);
         const bar=part("agent2Strip","cb3",-130,-70,{w:310,d:80,h:48,cap:8000,lock:S.fix?2:0,segs:[{v:1600,m:"navy",tag:"지시"},{v:2400,m:"acc",tag:"도구"},{v:2400,m:"sun",tag:"대화"}]});
         const ch=part("chip","ca",-130,95,{m:S.fix?"sun":"off",st:S.fix?"ok":"off",icon:"bolt"});
         const b0=part("bar","f0",135,20,{w:62,d:58,h:150,m:"steel",grow:1}), b1=part("bar","f1",245,20,{w:62,d:58,h:Math.max(12,150*c.pay/c.full),m:S.fix?"green":"bad",grow:1});
         return {B:[bar,ch,b0,b1],W:[{...link(bar,ch),flow:S.fix?go2(1.2,"green",2):null}],L:[above(bar,S.fix?"앞부분 고정됨":"앞이 매번 바뀜",{tone:S.fix?"ok":"bad"}),under(ch,S.fix?"캐시 적중":"캐시 깨짐",{tone:S.fix?"sun":"mute"}),above(b0,"그대로",{tone:"mute"}),above(b1,S.fix?`${pct(c.save)} 절약`:"절약 없음",{tone:S.fix?"ok":"bad"})],V:[[245,20,175]]};
       }},
      {n:"토큰 어림",k:"직접 해보기",h:"글자 수로 토큰을 미리 어림해요",legend:"모델의 쪼개기 방식마다 달라요. 어림셈 기준 예시예요.",
       b:`<p>창에 넣기 전에 <b>글자 수로 토큰을 어림</b>하면 넘칠지 미리 알 수 있어요. 글의 종류마다 토큰 수가 달라요.</p>`,
       c:S=>{ const e=estTok(S);
         return ctl(picks("글의 종류","lang",LANG.map(x=>x[0]),S.lang)+GAP+range("글자 수","chars",S.chars,1000,14000,1000,num(S.chars)+"자","1,000자","14,000자"))
           +`<p>약 <b>${num(e)}토큰</b>으로 어림돼요. ${3500+e>CAP?"기본 글과 합쳐 16,000토큰 창을 넘겼어요. ":""}${LANG[S.lang][2]}</p>`; },
       r:`같은 뜻이라도 한국어는 영어보다 토큰이 더 나오는 경우가 많아요. 정확한 수는 쓰는 모델의 토큰 계산기로 재 봐요.`,
       scene:S=>{
         const e=estTok(S);
         const dc=part("doc","tx",-260,0,{w:60,d:24,h:76,m:"white"});
         const hb=part("hub","tk",-90,0,{w:84,d:76,h:34,icon:"hash",m:"acc"});
         const bar=part("agent2Strip","cb4",160,0,{w:320,d:86,h:52,cap:CAP,segs:[{v:3500,m:"navy",tag:"기본"},{v:e,m:3500+e>CAP?"bad":"sun",tag:"입력"}]});
         return {B:[dc,hb,bar],W:[{...link(dc,hb),flow:go2(1.3,"sun",2)},{...link(hb,bar),flow:go2(1.3,"acc",2)}],L:[under(dc,`${num(S.chars)}자`),above(hb,LANG[S.lang][0]),under(bar,`약 ${num(e)}토큰`,{tone:3500+e>CAP?"bad":"sun"})]};
       }},
      {n:"미리 정리",k:"직접 해보기",h:"넘치기 전에 남은 몫을 보고 판단해요",legend:EX,
       b:`<p>창이 100% 찰 때까지 기다리면 다음 도구 결과가 들어오는 순간 넘쳐요. <b>사용률을 보고</b> 미리 움직여요.</p>`,
       c:S=>{
         const best=S.fill<=60?0:S.fill<=80?1:2, ok=S.act6===best;
         const fb=ok?["여유가 충분해요. 지금은 그대로 진행해도 좋아요.","70~80%쯤에서 중간 정리를 하면 안전하게 이어 갈 수 있어요.","거의 찼어요. 핵심 메모만 들고 새 창으로 넘기는 게 안전해요."][best]
           :best===0?"아직 여유가 넉넉해요. 벌써 정리할 필요는 없어요."
           :best===1?"남은 자리가 20~35%뿐이에요. <b>중간 정리</b>를 할 때예요."
           :"창이 거의 찼어요. 다음 큰 결과가 오면 넘치니 <b>새 창으로 넘기기</b>가 좋아요.";
         return ctl(range("지금 창 사용률","fill",S.fill,30,95,5,S.fill+"%","여유","거의 꽉 참")+GAP+picks("지금 할 행동","act6",["그대로 계속","중간 정리","새 창으로 넘기기"],S.act6))
           +`<p>${ok?"<b>알맞은 판단이에요!</b> ":""}${fb}</p>`;
       },
       scene:S=>{
         const best=S.fill<=60?0:S.fill<=80?1:2, ok=S.act6===best;
         const bar=part("agent2Strip","cb5",-65,0,{w:360,d:88,h:52,cap:100,mark:.75,segs:[{v:20,m:"navy",tag:"기본"},{v:S.fill-20,m:S.fill>80?"bad":S.fill>60?"sun":"acc",tag:"대화·결과"}]});
         const nx=part("pack","nx",230,0,{w:72,d:62,h:46,m:ok?"green":"sun",text:"+20%"});
         return {B:[bar,nx],W:[{...link(nx,bar),arrow:1,tone:S.fill>80?"bad":"road"}],L:[above(bar,`사용 ${S.fill}% (경고선 75%)`,{tone:S.fill>80?"bad":S.fill>60?"sun":"ok"}),under(nx,"다음 답·결과 여유",{tone:"mute"})]};
       }},
      {n:"쓴 결과 비우기",k:"직접 해보기",h:"다 쓴 도구 결과만 골라 비워요",
       b:`<p>대화를 통째로 버리지 않고, 이미 읽고 결론을 낸 <b>오래된 도구 결과만</b> 짧은 흔적으로 바꿔요.</p>`,
       c:S=>{ const p=PRN[S.prn], tot=2500+p[1]+p[2]+p[3];
         return ctl(picks("비우기 선택","prn",PRN.map(x=>x[0]),S.prn))+`<p>창 사용량이 <b>${num(tot)}토큰</b>이에요. ${p[4]}</p>`; },
       r:`지시와 결론은 남기고 무거운 도구 출력만 비우는 정리 방식이라, 기억이 덜 흐려지면서 자리를 크게 되찾아요.`,
       scene:S=>{
         const p=PRN[S.prn];
         const bar=part("agent2Strip","cb6",0,-85,{w:410,d:82,h:48,cap:CAP,segs:[{v:2500,m:"navy",tag:"지시·대화"},{v:p[1],m:p[1]>500?"bad":"steel"},{v:p[2],m:p[2]>500?"bad":"steel"},{v:p[3],m:"green",tag:p[3]?"서고":""}]});
         const d1=part("doc","r1",-190,115,{w:50,d:20,h:62,m:p[1]>500?"bad":"off"});
         const d2=part("doc","r2",0,115,{w:50,d:20,h:62,m:p[2]>500?"bad":"off"});
         const d3=part("doc","r3",190,115,{w:50,d:20,h:62,m:p[3]?"green":"off"});
         return {B:[bar,d1,d2,d3],L:[above(bar,`쓴 자리 ${num(2500+p[1]+p[2]+p[3])} / ${num(CAP)}`,{tone:S.prn===1?"ok":S.prn===2?"bad":"sun"}),under(d1,p[1]>500?"결과1 (다 씀)":"결과1 비움"),under(d2,p[2]>500?"결과2 (다 씀)":"결과2 비움"),under(d3,p[3]?"서고 위치 (유지)":"필요한 것까지 비움!",{tone:p[3]?"ok":"bad"})]};
       }}
    ]};
})();

/* ═════════ 2. 처음 보는 곳 살펴보기 ═════════ */
const EXPLORE=(()=>{
  const DIRS=[["docs","안내서","README.txt, 이용법.txt","규정 파일은 없고 안내 글만 있어요."],["books","도서 목록","신간.csv, 전체장서.csv","책 목록만 있어요. 규정은 다른 폴더예요."],["rules","규정","연체_규정.txt, 대출_규칙.txt","찾았어요! 이름만 훑어 60토큰 만에 위치를 알아냈어요."],["logs","기록","2026_01.log, 2026_02.log","과거 기록만 모여 있어요."]];
  const srchCnt=(m,n)=>m===0?Math.round(n/2):m===1?1+Math.round(n*.35):1+Math.max(1,Math.round(n/32));
  const SPAN=[["1~600줄 전부",600,"9,000토큰을 다 읽었어요. 필요 없는 조항까지 창을 채웠어요."],["220~270줄만 (50줄)",50,"<b>750토큰</b>만 읽고도 240줄과 바로 아래 예외 조항까지 정확히 확인했어요."],["240줄 한 줄만",1,"15토큰뿐이지만, 바로 아래 245줄의 ‘어린이 도서 면제’ 예외를 놓쳤어요."]];
  const pickTok=S=>S.nfile*15+200+Math.round(S.fsize*.7);
  return {id:"explore",title:"처음 보는 곳 살펴보기",sub:"처음 맡은 폴더와 자료를 한꺼번에 읽지 않고 차근차근 살피는 방법이에요.",legend:SIM,key:"탐색 폴더 검색 grep 필요한 줄 확인 지도 서브에이전트",
    init:()=>({step:0,dir:0,srch:2,fnum:64,span:1,chk:1,sub:1,nfile:20,fsize:1200}),
    acts:{},
    goals:[["폴더 겉모습부터 훑기",0],["검색으로 후보 좁히기",1],["필요한 줄만 읽기",2],["짐작 대신 파일 확인",3],["탐색을 따로 맡기기",5],["다 읽기와 골라 읽기 차이",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["열어 본 폴더",DIRS[S.dir][1],1],["연체 규정",S.dir===2?"찾았어요":"아직 없음",S.dir===2?1:0]];
      if(s===1) return [["전체 파일",S.fnum+"개",0],["평균 확인 횟수",srchCnt(S.srch,S.fnum)+"번",1]];
      if(s===2) return [["읽은 양",num(SPAN[S.span][1]*15)+"토큰",1],["예외 조항",S.span===2?"놓침":"확인함",1]];
      if(s===3) return [["고른 방법",S.chk?"안내 확인":"이름 짐작",0],["답한 연체료",S.chk?"200원 (맞음)":"100원 (옛 초안)",1]];
      if(s===4) return [["구조 지도","1장 저장",1]];
      if(s===5) return [["본 창에 쌓인 양",S.sub?"400토큰":"8,400토큰",1]];
      const a=S.nfile*S.fsize, p=pickTok(S); return [["다 읽기",num(a)+"토큰",0],["골라 읽기",num(p)+"토큰",1]];
    },
    steps:[
      {n:"폴더 훑기",k:"직접 해보기",h:"먼저 폴더 겉모습부터 훑어봐요",legend:EX,
       b:`<p>도서관 도우미가 처음 보는 폴더에서 <b>‘연체료 규정’</b>을 찾아요. 파일을 다 열기 전에 폴더 목록부터 훑어요.</p>`,
       c:S=>ctl(picks("어느 폴더를 열어 볼까요?","dir",DIRS.map(d=>`${d[1]} (${d[0]})`),S.dir))+`<p>안의 파일: <b>${DIRS[S.dir][2]}</b><br>${DIRS[S.dir][3]}</p>`,
       r:`폴더 이름과 파일 목록만 보면 적은 토큰으로 전체 그림을 먼저 잡을 수 있어요.`,
       scene:S=>{
         const xs=[-240,-80,80,240];
         const B=DIRS.map((d,i)=>part("agent2Folder","fd"+i,xs[i],i%2?25:-25,{tag:d[0],open:i===S.dir?1:0,m:i===S.dir?(i===2?"green":"sun"):"card",badge:i===S.dir?(i===2?"ok":"busy"):undefined,hit:["dir",i]}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,i===S.dir?DIRS[i][2]:DIRS[i][1],{tone:i===S.dir?(i===2?"ok":"sun"):"mute"}))};
       }},
      {n:"검색으로 좁히기",k:"직접 해보기",h:"검색어로 후보를 좁혀요",
       b:`<p>찾는 문장은 1개 파일에만 있어요. 하나씩 열어 볼까요, 검색으로 좁힐까요?</p>`,
       c:S=>{ const cnt=srchCnt(S.srch,S.fnum);
         return ctl(picks("찾는 방법","srch",["하나씩","‘책’ 검색","‘연체료’ 검색"],S.srch)+GAP+range("전체 파일 수","fnum",S.fnum,16,128,16,S.fnum+"개","16개","128개"))
           +`<p>파일 ${S.fnum}개 중 평균 <b>${cnt}번</b> 확인해요. ${S.srch===2?"후보를 확 줄여서 아주 빨라요.":S.srch===1?"흔한 말이라 후보가 여전히 많아요.":"파일이 늘수록 횟수도 함께 늘어요."}</p>`; },
       r:`구체적인 키워드나 파일 이름으로 먼저 검색(grep 등)하면 필요한 후보만 열 수 있어요.`,
       scene:S=>{
         const cnt=srchCnt(S.srch,S.fnum);
         const dr=part("drawers","dr",-250,0,{r:4,c:3,open:S.srch===2?4:-1,m:"card"});
         const hb=part("hub","sr",-45,0,{w:88,d:80,h:34,icon:"search",m:S.srch===2?"green":S.srch?"sun":"off"});
         const bar=part("bar","sc",195,0,{w:84,d:76,h:Math.max(12,cnt*2.6),m:S.srch===2?"green":S.srch?"sun":"bad",grow:1});
         return {B:[dr,hb,bar],W:[{...link(dr,hb),flow:go2(1.4,"sun",2)},{...link(hb,bar),flow:go2(1.4,S.srch===2?"green":"bad",1)}],L:[under(dr,`파일 ${S.fnum}개`),above(hb,["검색 안 함","‘책’ 검색","‘연체료’ 검색"][S.srch],{tone:S.srch===2?"ok":"sun"}),above(bar,`${cnt}번 확인`,{tone:S.srch===2?"ok":"bad"})],V:[[195,0,180]]};
       }},
      {n:"필요한 줄만",k:"직접 해보기",h:"긴 파일은 필요한 줄만 읽어요",legend:"1줄을 15토큰으로 놓고 계산했어요.",
       b:`<p>연체 규정 파일은 600줄(9,000토큰)이에요. 검색으로 ‘연체료’가 <b>240번째 줄</b>에 있다는 걸 알았어요.</p>`,
       c:S=>ctl(picks("읽을 범위","span",SPAN.map(x=>x[0]),S.span))+`<p>${SPAN[S.span][2]}</p>`,
       r:`찾은 줄의 앞뒤 몇십 줄을 함께 읽으면 토큰을 아끼면서도 예외 조항이나 조건을 놓치지 않아요.`,
       scene:S=>{
         const tok=SPAN[S.span][1]*15;
         const b1=part("bar","ln0",-220,0,{w:74,d:60,h:48,m:S.span===0?"bad":"steel"});
         const b2=part("bar","ln1",-220,0,{z:52,w:74,d:60,h:36,m:S.span===2?"sun":"green"});
         const b3=part("bar","ln2",-220,0,{z:92,w:74,d:60,h:48,m:S.span===0?"bad":"steel"});
         const st=part("agent2Strip","ex2",105,0,{w:330,d:86,h:52,cap:12000,segs:[{v:2400,m:"navy",tag:"기본"},{v:tok,m:S.span===0?"bad":S.span===1?"green":"sun",tag:S.span===0?"600줄":""}]});
         return {B:[b1,b2,b3,st],W:[{...link(b1,st),flow:go2(1.4,S.span===0?"bad":"green",1)}],L:[above(b3,"600줄 파일",{tone:"mute"}),under(b1,["전체 선택","220~270줄","240줄만"][S.span],{tone:S.span===1?"ok":"sun"}),above(st,`읽은 양 ${num(tok)}토큰`,{tone:S.span===0?"bad":S.span===1?"ok":"sun"})]};
       }},
      {n:"짐작 대신 확인",k:"직접 해보기",h:"이름만 보고 짐작하지 않아요",legend:EX,
       b:`<p><code>fee_2026.txt</code>가 최신 같아 보이지만, 사실 안내 파일에는 ‘실제 규정은 <code>active.txt</code>’라고 적혀 있어요.</p>`,
       c:S=>ctl(picks("어떻게 할까요?","chk",["이름만 보고 짐작","안내 파일 먼저 확인"],S.chk))
         +`<p>${S.chk?"안내 파일을 열어 <code>active.txt</code>의 <b>하루 200원</b>을 정확히 찾았어요.":"이름만 믿고 <code>fee_2026.txt</code> 초안을 읽어 <b>하루 100원</b>이라고 틀리게 답했어요."}</p>`,
       r:`파일 이름이나 옛 기억으로 추측하지 말고, 근거가 되는 파일을 직접 열어 확인하는 버릇이 중요해요.`,
       scene:S=>{
         const me=part("laptop","me",-265,0,{w:104,d:76,h:78,ui:S.chk?"web":"err"});
         const f1=part("agent2Folder","f1",5,-115,{tag:"2026",m:S.chk?"off":"bad",open:S.chk?0:1,badge:S.chk?undefined:"bad"});
         const f2=part("agent2Folder","f2",5,115,{tag:"안내",m:S.chk?"sun":"card",open:S.chk?1:0});
         const f3=part("agent2Folder","f3",245,115,{tag:"active",m:S.chk?"green":"off",open:S.chk?1:0,badge:S.chk?"ok":undefined});
         return {B:[me,f1,f2,f3],W:S.chk?[{...link(me,f2,{turn:"y"}),flow:go2(1.3,"sun",1)},{...link(f2,f3),flow:go2(1.3,"green",2)}]:[{...link(me,f1,{turn:"y"}),flow:go2(1.3,"bad",2)}],L:[under(me,"에이전트"),above(f1,"옛 초안 (100원)",{tone:S.chk?"mute":"bad"}),under(f2,"안내 파일"),above(f3,"실제 규정 (200원)",{tone:S.chk?"ok":"mute"})]};
       }},
      {n:"지도 적어 두기",k:"개념",h:"한 번 살핀 구조는 지도로 남겨요",legend:EX,
       b:`<p>매번 처음부터 폴더를 뒤지면 검색과 토큰을 되풀이해요. 핵심 폴더가 무엇을 담는지 <b>짧은 지도 한 장</b>을 적어 둬요.</p><p>다음 일부터는 지도를 보고 곧장 맞는 파일로 갈 수 있어요.</p>`,
       r:`작업 공간에 간단한 안내 메모(예: README)를 두면 에이전트가 처음 들어와도 헤매지 않아요.`,
       scene:()=>{
         const f1=part("agent2Folder","m1",-250,-95,{tag:"docs",m:"card"}), f2=part("agent2Folder","m2",-250,95,{tag:"rules",m:"sun"});
         const dk=part("agent2Desk","map",10,0,{head:"구조 지도",pages:2,rows:[{st:"done",len:.7},{st:"done",len:.85},{st:"now",len:.65},{st:"done",len:.75}]});
         const lp=part("laptop","go",255,0,{w:104,d:76,h:78,ui:"web"});
         return {B:[f1,f2,dk,lp],W:[{...link(f1,dk,{at:-135}),flow:go2(2,"sun",1)},{...link(f2,dk,{at:-135}),flow:go2(2,"sun",1)},{...link(dk,lp),flow:go2(1.3,"green",2)}],L:[above(f1,"폴더들",{tone:"mute"}),under(dk,"짧은 구조 지도",{tone:"sun"}),above(lp,"바로 찾아가기",{tone:"ok"})]};
       }},
      {n:"따로 맡기기",k:"직접 해보기",h:"살펴보기만 다른 창에 맡겨요",
       b:`<p>파일 15개를 뒤지며 본 창에 내용을 다 쌓으면 정작 일할 자리가 줄어요. <b>탐색 전담 도우미</b>에게 찾아오게 할 수 있어요.</p>`,
       c:S=>ctl(picks("살펴보는 방법","sub",["본 에이전트가 직접 찾기","탐색 도우미에게 맡기기"],S.sub))
         +`<p>${S.sub?"탐색 도우미가 자기 창에서 8,400토큰을 읽고, 본 창에는 <b>핵심 요약 400토큰</b>만 돌려줬어요.":"파일 15개 내용 <b>8,400토큰</b>이 본 창에 그대로 쌓여 뒤 작업이 무거워졌어요."}</p>`,
       r:`본 창을 깨끗하게 유지하는 좋은 방법이에요. 대신 도우미가 돌아온 뒤에는 원문을 직접 보지 않으니 근거 경로를 꼭 받아 와요.`,
       scene:S=>{
         const main=part("agent2Strip","mn",-105,-90,{w:300,d:80,h:48,cap:12000,segs:[{v:2400,m:"navy",tag:"본 일"},{v:S.sub?400:8400,m:S.sub?"green":"bad",tag:S.sub?"":"파일 15개"}]});
         const f=part("agent2Folder","fds",245,95,{tag:"15개",m:"card",open:1,sheets:4});
         const sub=part("laptop","sub",-105,95,{w:104,d:76,h:78,ui:S.sub?"web":"blank",st:S.sub?"ok":"off"});
         return {B:[main,sub,f],W:S.sub?[{...link(sub,f),flow:go2(1.4,"sun",2)},{...link(sub,main),flow:go2(1.4,"green",1)}]:[{...link(f,main,{turn:"y"}),flow:go2(1.3,"bad",3)}],L:[above(main,S.sub?"본 창: 요약 400토큰만":"본 창: 8,400토큰 쌓임",{tone:S.sub?"ok":"bad"}),under(sub,S.sub?"탐색 도우미":"사용 안 함",{tone:S.sub?"sun":"mute"}),under(f,"자료 폴더")]};
       }},
      {n:"다 읽기 vs 골라",k:"직접 해보기",h:"다 읽기와 골라 읽기의 토큰 차이",legend:"목록(개당 15) + 검색(200) + 핵심 2파일의 35%만 읽는다고 계산했어요.",
       b:`<p>폴더의 모든 파일을 한 번에 넣는 것과, 목록·검색으로 <b>꼭 필요한 부분만 골라 읽는 것</b>을 견줘 봐요.</p>`,
       c:S=>{ const a=S.nfile*S.fsize, p=pickTok(S);
         return ctl(range("폴더 안 파일 수","nfile",S.nfile,5,40,5,S.nfile+"개","5개","40개")+range("파일 하나 크기","fsize",S.fsize,400,2000,400,num(S.fsize)+"토큰","짧음","김"))
           +`<p>다 읽기 <b>${num(a)}토큰</b>, 골라 읽기 <b>${num(p)}토큰</b>. 약 <b>${(a/p).toFixed(1)}배</b> 차이예요.</p>`; },
       scene:S=>{
         const a=S.nfile*S.fsize, p=pickTok(S), sc=165/Math.max(10000,a);
         const fd=part("agent2Folder","al",-235,0,{tag:`${S.nfile}개`,m:"card",sheets:4});
         const b0=part("bar","ba",0,0,{w:84,d:76,h:Math.max(14,a*sc),m:"bad",grow:1});
         const b1=part("bar","bp",195,0,{w:84,d:76,h:Math.max(12,p*sc),m:"green",grow:1});
         return {B:[fd,b0,b1],L:[under(fd,`모두 ${num(a)}`),above(b0,`다 읽기 ${num(a)}`,{tone:"bad"}),above(b1,`골라 읽기 ${num(p)}`,{tone:"ok"})],V:[[0,0,190]]};
       }}
    ]};
})();

/* ═════════ 3. 할 일 목록과 진행 기록 ═════════ */
const NOTES=(()=>{
  const JOBS=["목록 확인","분류 번호 붙이기","서고 배정","안내문 작성"];
  const LOGS=[["‘완료’","너무 짧아서 나중에 무엇을 했는지 파일을 다시 열어 봐야 해요."],["‘분류 끝냄’","몇 권을 했는지, 빠진 책이 있는지 알 수 없어요."],["‘과학 12·문학 8권, 미분류 0’","한 줄만 봐도 결과를 믿고 바로 다음 단계로 이어 갈 수 있어요."]];
  const HAND=[["안 넘김",0,"새 창이 비어 있지만 앞 일을 몰라서 처음부터 다시 조사해요."],["대화 통째로",11500,"새 창을 열었는데도 벌써 72%가 찼어요. 쓸모없는 시행착오까지 따라왔어요."],["요약 + 할 일 + 경로",650,"새 창의 4%만 쓰고 바로 3단계부터 이어 가요. 꼭 필요한 맥락만 담았어요."]];
  return {id:"notes",title:"할 일 목록과 진행 기록",sub:"긴 일을 빠뜨리지 않고 이어 가려면 종이에 적고 체크하며 움직여요.",legend:EX,key:"할 일 목록 투두 진행 기록 메모 인수인계 체크리스트",
    init:()=>({step:0,td:1,logOpt:2,hand:2,nitem:6,errLog:1}),
    acts:{doNext:S=>{ S.td=S.td>=4?0:S.td+1; }},
    goals:[["할 일 쓰고 지우기",0],["한 줄 진행 기록 남기기",1],["새 창으로 메모 넘기기",2],["적을 것과 뺄 것 나누기",3],["목록 크기와 실수 기록",5],["사람이 보는 진행판",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["끝낸 일",`${S.td} / 4개`,1],["지금 차례",S.td<4?JOBS[S.td]:"모두 완료",1]];
      if(s===1) return [["기록 길이",["아주 짧음","보통","핵심 포함"][S.logOpt],0],["다시 확인할 일",S.logOpt===2?"없음":"다시 열어 봐야 함",1]];
      if(s===2) return [["넘긴 양",num(HAND[S.hand][1])+"토큰",1],["바로 이어 하기",S.hand===2?"가능":S.hand===1?"무거움":"처음부터",1]];
      if(s===3) return [["메모 원칙","짧고 정확하게",0]];
      if(s===4) return [["할 일 항목",S.nitem+"개",0],["목록 관리 토큰",num(S.nitem*250)+"토큰",1]];
      if(s===5) return [["A 서고 재시도",S.errLog?"0번 (우회)":"또 실패",1]];
      return [["사람 확인","실시간 진행판",1]];
    },
    steps:[
      {n:"할 일 지우기",k:"직접 해보기",h:"할 일을 적어 두고 하나씩 지워요",
       b:`<p>새 책 정리는 4단계예요. 책상 위 종이에 <b>할 일 목록</b>을 적어 두고 끝낼 때마다 지우면 빠뜨리지 않아요.</p>`,
       c:S=>ctl(act("doNext",S.td>=4?"목록 처음부터":`끝내기: ${JOBS[S.td]}`))
         +`<p>${S.td===0?"아직 시작 전이에요. 눌러서 한 단계씩 끝내 보세요.":S.td<4?`<b>${S.td}개 완료!</b> 지금 할 일은 ‘${JOBS[S.td]}’예요.`:"네 단계를 하나도 빠뜨리지 않고 모두 끝냈어요."}</p>`,
       r:`중간에 다른 검색을 오래 해도, 할 일 목록을 보면 원래 무엇을 하던 중인지 바로 돌아올 수 있어요.`,
       scene:S=>{
         const rows=JOBS.map((_,i)=>({st:i<S.td?"done":i===S.td?"now":"todo",len:.75-.05*(i%2)}));
         const dk=part("agent2Desk","td0",-95,0,{head:"할 일",pages:2,rows});
         const ps=JOBS.map((t,i)=>part("pack","pk"+i,120+(i%2)*96,-55+Math.floor(i/2)*110,{w:64,d:54,h:38,m:i<S.td?"green":i===S.td?"sun":"card",text:String(i+1)}));
         return {B:[dk,...ps],W:[{...link(dk,ps[Math.min(3,S.td)]),flow:S.td<4?go2(1.4,"sun",1):null}],L:[above(dk,S.td<4?`진행 중: ${JOBS[S.td]}`:"모두 완료!",{tone:S.td<4?"sun":"ok"}),under(dk,"책상 위 할 일 목록")]};
       }},
      {n:"한 줄 기록",k:"직접 해보기",h:"끝낸 일 옆에 짧은 결과를 적어요",
       b:`<p>2단계 분류가 끝났어요. 다음 걸음이나 나중에 이어 받을 때를 위해 <b>진행 기록 한 줄</b>을 어떻게 남길까요?</p>`,
       c:S=>ctl(picks("남길 한 줄","logOpt",LOGS.map(x=>x[0]),S.logOpt))+`<p>${LOGS[S.logOpt][1]}</p>`,
       r:`‘끝냄’ 대신 개수·바뀐 파일·남은 예외를 한 줄로 적어 두면, 검증할 때도 훨씬 쉬워요.`,
       scene:S=>{
         const st=S.logOpt===2?"done":S.logOpt===1?"now":"bad";
         const dk=part("agent2Desk","lg0",-145,0,{head:"진행 기록",pages:2,st:S.logOpt===0?"bad":"ok",rows:[{st:"done",len:.8},{st,len:S.logOpt===2?.88:S.logOpt?.48:.24},{st:"todo",len:.7}]});
         const lp=part("laptop","nx",175,0,{w:112,d:84,h:84,ui:S.logOpt===2?"web":"wait"});
         return {B:[dk,lp],W:[{...link(dk,lp),flow:go2(1.4,S.logOpt===2?"green":"sun",2)}],L:[above(dk,LOGS[S.logOpt][0],{tone:S.logOpt===2?"ok":S.logOpt?"sun":"bad"}),under(lp,S.logOpt===2?"바로 3단계 시작":"다시 열어 확인 중",{tone:S.logOpt===2?"ok":"mute"})]};
       }},
      {n:"새 창 넘기기",k:"직접 해보기",h:"새 창으로 넘길 메모를 골라요",legend:SIM,
       b:`<p>창이 거의 차서 새 창에서 3단계를 이어 가려 해요. <b>인수인계 메모</b>에 무엇을 담아 넘길까요?</p>`,
       c:S=>ctl(picks("새 창에 넘길 것","hand",HAND.map(x=>x[0]),S.hand))+`<p>새 창 시작 크기 <b>${num(HAND[S.hand][1])}토큰</b>. ${HAND[S.hand][2]}</p>`,
       r:`긴 작업은 창이 꽉 차기 전에 짧은 인수인계 메모를 파일로 적고, 새 창에서 그 메모만 읽고 이어 가는 방법이 잘 통해요.`,
       scene:S=>{
         const old=part("agent2Strip","ho",-245,-95,{w:210,d:70,h:44,cap:16000,segs:[{v:14400,m:"bad",tag:"헌 창"}]});
         const dk=part("agent2Desk","hm",-15,85,{head:"넘길 메모",pages:S.hand===1?4:S.hand===2?2:1,rows:S.hand===0?[]:[{st:"done",len:.8},{st:"now",len:.7},{st:"done",len:.6}]});
         const nw=part("agent2Strip","hn",210,-95,{w:210,d:70,h:44,cap:16000,segs:HAND[S.hand][1]?[{v:HAND[S.hand][1],m:S.hand===2?"green":"bad",tag:S.hand===1?"72%":""}]:[]});
         return {B:[old,dk,nw],W:[{...link(old,dk,{turn:"y"}),flow:S.hand?go2(1.5,"sun",1):null},{...link(dk,nw,{turn:"y"}),flow:S.hand?go2(1.5,S.hand===2?"green":"bad",1):null}],L:[above(old,"헌 창 90%",{tone:"bad"}),under(dk,HAND[S.hand][0],{tone:S.hand===2?"ok":"sun"}),above(nw,`새 창 ${num(HAND[S.hand][1])}토큰`,{tone:S.hand===2?"ok":S.hand?"bad":"mute"})]};
       }},
      {n:"적기 vs 빼기",k:"개념",h:"무엇을 적고 무엇을 뺄까요?",
       b:`<table class="calc"><tr><th>꼭 적을 것</th><th>빼도 되는 것</th></tr><tr><td><b>내린 결정과 까닭</b></td><td>인사말과 잡담</td></tr><tr><td><b>바뀐 파일 경로</b></td><td>파일 전체 복사본</td></tr><tr><td><b>남은 일 · 막힌 오류</b></td><td>이미 고친 시행착오</td></tr></table><p>메모가 너무 길어지면 읽는 것만으로 창이 다시 차요. 원본이 남아 있으면 <b>경로만</b> 적어요.</p>`,
       scene:()=>{
         const keep=part("agent2Desk","kp",-155,0,{head:"남길 메모",m:"green",pages:2,rows:[{st:"done",len:.8},{st:"now",len:.75},{st:"done",len:.7}]});
         const skip=part("pack","sk",175,0,{w:110,d:90,h:64,m:"off",text:"생략"});
         return {B:[keep,skip],L:[above(keep,"결정 · 경로 · 남은 일",{tone:"ok"}),under(keep,"짧은 진행 메모"),above(skip,"잡담 · 긴 원문",{tone:"mute"}),under(skip,"메모에서 뺌")]};
       }},
      {n:"적당한 크기",k:"직접 해보기",h:"목록이 너무 잘게 쪼개지면 무거워요",legend:"항목 하나를 고쳐 쓰고 확인하는 데 250토큰이 든다고 보고 계산했어요.",
       b:`<p>할 일을 너무 잘게 쪼개면 정작 일보다 <b>목록을 고쳐 쓰는 데</b> 토큰과 걸음을 써요.</p>`,
       c:S=>{ const tok=S.nitem*250;
         return ctl(range("할 일 항목 수","nitem",S.nitem,3,24,3,S.nitem+"개","굵직하게","아주 잘게"))
           +`<p>목록 관리에만 <b>${num(tok)}토큰</b>이 들어요. ${S.nitem<=6?"굵직한 묶음이라 한눈에 보이고 가벼워요.":S.nitem<=12?"조금 길어졌어요. 묶을 수 있는 일은 합쳐 보세요.":"‘파일 열기’, ‘1줄 읽기’처럼 너무 잘게 쪼개서 관리가 더 커졌어요."}</p>`; },
       r:`보통 한눈에 들어오는 3~7개 안팎의 의미 있는 묶음이 적당해요.`,
       scene:S=>{
         const tok=S.nitem*250, n=Math.min(6,Math.ceil(S.nitem/3));
         const dk=part("agent2Desk","gn",-140,0,{head:`항목 ${S.nitem}개`,pages:Math.min(4,Math.ceil(S.nitem/6)),rows:seq(n,i=>({st:i<2?"done":i===2?"now":"todo",len:.8}))});
         const bar=part("bar","gb",175,0,{w:84,d:76,h:Math.max(18,tok/36),m:S.nitem<=6?"green":S.nitem<=12?"sun":"bad",grow:1});
         return {B:[dk,bar],W:[{...link(dk,bar),flow:go2(1.4,S.nitem<=6?"green":"bad",1)}],L:[under(dk,`할 일 ${S.nitem}개`),above(bar,`관리 ${num(tok)}토큰`,{tone:S.nitem<=6?"ok":S.nitem<=12?"sun":"bad"})],V:[[175,0,185]]};
       }},
      {n:"실수 막기",k:"직접 해보기",h:"막힌 기록이 같은 실수를 막아요",
       b:`<p>‘A 서고 조회’가 점검 중이라 실패했어요. 나중에 이어 할 때 <b>같은 곳을 또 두드리지</b> 않으려면요?</p>`,
       c:S=>ctl(picks("실패했을 때 기록","errLog",["성공한 것만 적기","실패와 까닭도 한 줄 적기"],S.errLog))
         +`<p>${S.errLog?"‘A 서고 점검 중 → B 목록 사용’이 남아 있어 곧장 B 목록으로 가요.":"실패 기록이 없어서 몇 바퀴 뒤 A 서고를 또 불러 시간과 토큰을 낭비해요."}</p>`,
       r:`‘무엇을 해 봤는데 왜 안 됐는지’를 한 줄 남겨 두면 에이전트가 같은 자리를 맴도는 일을 크게 줄여요.`,
       scene:S=>{
         const dk=part("agent2Desk","er",-225,0,{head:"시도 기록",pages:2,rows:[{st:"done",len:.7},{st:S.errLog?"bad":"todo",len:S.errLog?.85:.3},{st:S.errLog?"done":"todo",len:.75}]});
         const sa=part("server","sa",155,-105,{w:74,d:62,h:90,st:"bad",m:"navy"});
         const fb=part("agent2Folder","fb",155,105,{tag:"B 목록",m:"green",open:S.errLog?1:0,badge:"ok"});
         return {B:[dk,sa,fb],W:S.errLog?[{...link(dk,fb,{at:-40}),flow:go2(1.3,"green",2)},{...link(dk,sa,{at:-40}),tone:"cut"}]:[{...link(dk,sa,{at:-40}),flow:go2(1.1,"bad",3)}],L:[under(dk,S.errLog?"‘A 점검 중’ 기록함":"실패 기록 없음",{tone:S.errLog?"ok":"bad"}),above(sa,"A 서고 (점검 중)",{tone:"bad"}),under(fb,"우회: B 목록",{tone:S.errLog?"ok":"mute"})]};
       }},
      {n:"보이는 진행판",k:"개념",h:"사람도 진행판을 함께 봐요",
       b:`<p>할 일과 진행 기록은 에이전트만의 메모가 아니에요. 화면의 <b>진행판</b>으로 보여 주면 사람도 어디까지 왔는지 바로 알아요.</p><p>방향이 어긋났을 때 끝까지 기다리지 않고 중간에 멈춰 바로잡을 수 있어요.</p>`,
       r:`오래 걸리는 일일수록 중간 진행을 보여 주는 편이 안심이 돼요. 4장 ‘사람과 함께 일하기’에서 중간에 방향을 바꾸는 법도 배워요.`,
       scene:()=>{
         const dk=part("agent2Desk","bd",-255,0,{head:"진행 기록",pages:2,rows:[{st:"done",len:.8},{st:"done",len:.7},{st:"now",len:.75},{st:"todo",len:.6}]});
         const mn=part("monitor","mn",10,0,{icon:"check",st:"ok"});
         const hm=part("person","hm",255,0,{w:44,d:44,h:66,m:"acc"});
         return {B:[dk,mn,hm],W:[{...link(dk,mn),flow:go2(1.4,"green",2)},{...link(mn,hm),flow:go2(1.4,"sun",2)}],L:[under(dk,"에이전트 메모"),above(mn,"4개 중 2개 완료 · 3번 진행 중",{tone:"ok"}),under(hm,"확인하는 사람")]};
       }}
    ]};
})();

/* ═════════ 4. 잘된 방법 다시 쓰기 ═════════ */
const SKILLS=(()=>{
  const FULL=800, META=40;
  const REQ=[["새 책 입고표 만들어 줘",0,"입고 보고서"],["찢어진 책 처리해 줘",2,"훼손 책 수리"],["이달의 추천 도서 정리해 줘",3,"전시 목록"]];
  return {id:"skills",title:"잘된 방법 다시 쓰기",sub:"한 번 잘 풀어낸 절차를 요령 파일로 모아 두고, 필요할 때만 꺼내 써요.",legend:SIM,key:"요령 스킬 skill 설명서 재사용 서랍 검증",
    init:()=>({step:0,sv:1,meta:1,skn:12,req:0,mrg:1,stale:1}),
    acts:{},
    goals:[["잘된 방법 적어 두기",0],["설명만 먼저 싣기",1],["필요할 때만 펼치기",2],["요령 파일의 네 부분",3],["합치고 틀린 요령 빼기",5],["외부 요령 확인하고 쓰기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방식",S.sv?"요령 서랍 사용":"매번 새로 설명",1],["결과 일관성",S.sv?"일정함":"매번 달라짐",1]];
      if(s===1){ const t=S.skn*(S.meta?META:FULL); return [["요령 파일",S.skn+"개",0],["창에 실은 양",num(t)+"토큰",1]]; }
      if(s===2) return [["펼친 요령",REQ[S.req][2],1],["쓴 토큰","960토큰 (1개만)",1]];
      if(s===3) return [["요령 파일","4가지 요소",0]];
      if(s===4) return [["입고 요령",S.mrg?"1개로 통합":"비슷한 3개",1],["설명 토큰",S.mrg?"40토큰":"120토큰",1]];
      if(s===5) return [["옛 요령",S.stale?"고치거나 뺌":"그대로 남음",1]];
      return [["외부 요령","읽고 확인 후 사용",1]];
    },
    steps:[
      {n:"요령 적기",k:"직접 해보기",h:"자주 쓰는 잘된 방법을 적어 둬요",legend:EX,
       b:`<p>도서관 도우미가 매주 ‘새 책 입고 보고서’를 만들어요. 잘된 순서를 <b>요령 파일(스킬)</b>로 서랍에 넣어 둘까요?</p>`,
       c:S=>ctl(picks("매주 같은 일을 맡길 때","sv",["매번 새로 길게 설명","요령 서랍에 적어 두고 쓰기"],S.sv))
         +`<p>${S.sv?"한 번 적어 둔 순서를 그대로 꺼내 쓰니 빠뜨리는 칸 없이 매주 같은 모양으로 나와요.":"매번 길게 설명해야 하고, 한 줄만 빠져도 보고서 모양이 달라져요."}</p>`,
       r:`반복하는 업무 절차나 출력 형식을 파일로 모아 두면, 사람이 설명을 다시 쓰는 수고와 실수가 함께 줄어요.`,
       scene:S=>{
         const p=part("person","pr",-255,0,{w:44,d:44,h:66,m:"acc"});
         const dr=part("drawers","dr",0,0,{r:3,c:3,open:S.sv?1:-1,m:S.sv?"card":"off"});
         const dc=part("doc","rp",250,0,{w:58,d:22,h:76,m:S.sv?"green":"sun"});
         return {B:[p,dr,dc],W:[{...link(p,dr),flow:go2(1.4,"sun",S.sv?1:3)},{...link(dr,dc),flow:go2(1.4,S.sv?"green":"sun",2)}],L:[under(p,"사서"),above(dr,S.sv?"요령 서랍에서 꺼냄":"서랍 안 씀",{tone:S.sv?"ok":"mute"}),under(dc,S.sv?"일정한 보고서":"매번 조금씩 다름",{tone:S.sv?"ok":"sun"})]};
       }},
      {n:"설명만 싣기",k:"직접 해보기",h:"평소에는 짧은 설명만 실어 둬요",legend:"요령 하나가 본문 800토큰, 짧은 설명 40토큰이라고 놓고 계산했어요.",
       b:`<p>서랍에 요령이 많아지면 본문을 다 실어 둘 수 없어요. 평소엔 <b>이름과 한 줄 설명</b>만 창에 올려요.</p>`,
       c:S=>{ const t=S.skn*(S.meta?META:FULL);
         return ctl(picks("창에 싣는 방식","meta",["본문까지 모두 싣기","이름과 한 줄 설명만"],S.meta)+GAP+range("서랍의 요령 수","skn",S.skn,4,20,2,S.skn+"개","4개","20개"))
           +`<p>모두 <b>${num(t)}토큰</b>이에요. ${S.meta?"20개가 쌓여도 800토큰뿐이라 문맥 창이 아주 가벼워요.":t>=12000?"요령 본문만으로 창이 거의 꽉 차서 정작 일을 못 해요.":"파일이 늘수록 창이 빠르게 차올라요."}</p>`; },
       r:`이렇게 겉목록만 먼저 보여 주고 필요할 때 본문을 읽는 방식을 점진적 불러오기라고 해요.`,
       scene:S=>{
         const t=S.skn*(S.meta?META:FULL);
         const dr=part("drawers","dr1",-230,0,{r:4,c:3,open:S.meta?-1:2,m:"card"});
         const bar=part("agent2Strip","sk1",115,0,{w:340,d:88,h:52,cap:16000,segs:[{v:2400,m:"navy",tag:"기본"},{v:t,m:S.meta?"green":2400+t>16000?"bad":"sun",tag:S.meta?"":"요령 본문"}]});
         return {B:[dr,bar],W:[{...link(dr,bar),flow:go2(1.4,S.meta?"green":"bad",S.meta?1:3)}],L:[under(dr,`요령 ${S.skn}개`),above(bar,S.meta?`설명만 ${num(t)}토큰`:`본문 전부 ${num(t)}토큰`,{tone:S.meta?"ok":2400+t>16000?"bad":"sun"})]};
       }},
      {n:"필요할 때 펼치기",k:"직접 해보기",h:"지금 일에 맞는 요령만 꺼내 펼쳐요",legend:"설명 4개(160) + 펼친 본문 1개(800) = 960토큰으로 계산했어요.",
       b:`<p>서랍에 요령 4개가 있어요. 평소에는 설명 4줄(160토큰)만 보다가, 부탁이 오면 <b>맞는 칸 하나만</b> 열어 본문을 읽어요.</p>`,
       c:S=>ctl(picks("들어온 부탁","req",REQ.map(r=>r[0]),S.req))
         +`<p><b>‘${REQ[S.req][2]}’</b> 칸만 열었어요. 4개를 다 실으면 3,200토큰이지만, 지금은 <b>960토큰</b>만 써요.</p>`,
       scene:S=>{
         const dr=part("drawers","dr2",-245,0,{r:2,c:2,open:REQ[S.req][1],m:"card"});
         const fd=part("agent2Folder","op",-40,0,{tag:REQ[S.req][2].slice(0,2),open:1,m:"sun",badge:"ok"});
         const bar=part("agent2Strip","sk2",190,0,{w:260,d:84,h:50,cap:8000,segs:[{v:1600,m:"navy",tag:"기본"},{v:160,m:"acc"},{v:800,m:"green",tag:"1개"}]});
         return {B:[dr,fd,bar],W:[{...link(dr,fd),flow:go2(1.2,"sun",1)},{...link(fd,bar),flow:go2(1.2,"green",2)}],L:[under(dr,"요령 4칸 서랍"),above(fd,REQ[S.req][2],{tone:"sun"}),under(bar,"960토큰만 사용",{tone:"ok"})]};
       }},
      {n:"요령의 모양",k:"개념",h:"요령 파일 안에는 네 가지가 들어가요",legend:EX,
       b:`<p>잘 만든 요령 파일은 <b>언제 쓰는지</b>(겉 설명), <b>차례</b>, <b>지킬 규칙</b>, <b>짧은 예시</b> 네 부분으로 깔끔하게 나눠 적어요.</p>`,
       r:`‘언제 쓰는지’가 흐릿하면 필요할 때 못 꺼내고, 너무 넓으면 상관없는 일에도 자꾸 펼쳐져요.`,
       scene:()=>{
         const fd=part("agent2Folder","sh",-230,0,{tag:"요령",open:1,sheets:4,m:"sun"});
         const items=[["언제 쓰나","acc"],["차례 1·2·3","green"],["지킬 규칙","navy"],["짧은 예시","card"]];
         const cs=items.map(([t,m],i)=>part("pack","pt"+i,50+(i%2)*150,-85+Math.floor(i/2)*170,{w:104,d:64,h:38,m,text:t,fs:14}));
         return {B:[fd,...cs],W:cs.map(c=>link(fd,c,{at:-95})),L:[under(fd,"요령 파일 1개"),above(cs[0],"서랍 겉면 이름표",{tone:"sun"})]};
       }},
      {n:"합치고 정리",k:"직접 해보기",h:"비슷한 요령이 쌓이면 합쳐요",
       b:`<p>‘주간 입고’, ‘월간 입고’, ‘특별 입고’처럼 비슷한 요령이 늘면 어느 걸 꺼낼지 헷갈리고 규칙도 어긋나요.</p>`,
       c:S=>ctl(picks("서랍 정리","mrg",["비슷한 3개 그대로","‘입고 보고서’ 1개로 합치기"],S.mrg))
         +`<p>${S.mrg?"기간만 골라 쓰는 <b>1개 요령</b>으로 합쳤어요. 설명은 40토큰으로 줄고 형식도 하나로 통일돼요.":"비슷한 설명 3개(120토큰)가 겹쳐서 에이전트가 엉뚱한 서랍을 열 수 있어요."}</p>`,
       r:`새 요령을 자꾸 늘리기보다, 기존 요령에 조건 한 줄을 더해 다듬는 편이 관리하기 쉬워요.`,
       scene:S=>{
         const dr=part("drawers","dr4",-225,0,{r:3,c:3,open:S.mrg?0:-1,m:"card"});
         if(!S.mrg){
           const fs=["주간","월간","특별"].map((t,i)=>part("agent2Folder","mf"+i,110,(i-1)*115,{tag:t,m:i===1?"bad":"sun",sheets:3}));
           return {B:[dr,...fs],W:fs.map(f=>link(dr,f,{at:-70})),L:[under(dr,"겹치는 요령 3개"),above(fs[0],"어느 걸 꺼낼까?",{tone:"bad"})]};
         }
         const one=part("agent2Folder","mf0",110,0,{tag:"입고",m:"green",open:1,sheets:4,badge:"ok"});
         return {B:[dr,one],W:[{...link(dr,one),flow:go2(1.3,"green",2)}],L:[under(dr,"깔끔한 서랍"),above(one,"입고 보고서 (기간 선택)",{tone:"ok"})]};
       }},
      {n:"틀린 요령 빼기",k:"직접 해보기",h:"낡거나 틀린 요령은 바로 고쳐요",legend:EX,
       b:`<p>도서관 분류 규칙이 바뀌었는데 작년 요령 파일이 그대로 있어요. 에이전트는 서랍 속 옛 요령을 믿고 따를 수 있어요.</p>`,
       c:S=>ctl(picks("낡은 요령 처리","stale",["그대로 두기","고치거나 서랍에서 빼기"],S.stale))
         +`<p>${S.stale?"옛 요령을 바로 고쳐서 다음 작업부터 새 분류 번호를 정확히 써요.":"새 부탁을 받아도 옛 요령을 꺼내 작년 번호로 잘못 분류해요."}</p>`,
       r:`요령 파일에 마지막으로 고친 날짜를 적어 두고, 규칙이 바뀌거나 실수가 반복될 때 함께 점검해요.`,
       scene:S=>{
         const dr=part("drawers","dr5",-255,0,{r:3,c:3,open:0,m:"card"});
         const fd=part("agent2Folder","stf",-10,0,{tag:S.stale?"2026":"2025",m:S.stale?"green":"bad",open:1,badge:S.stale?"ok":"bad"});
         const lp=part("laptop","res",235,0,{w:104,d:76,h:78,ui:S.stale?"web":"err"});
         return {B:[dr,fd,lp],W:[{...link(dr,fd),flow:go2(1.4,S.stale?"green":"bad",1)},{...link(fd,lp),flow:go2(1.4,S.stale?"green":"bad",2)}],L:[under(dr,"요령 서랍"),above(fd,S.stale?"새 규칙 반영":"낡은 요령",{tone:S.stale?"ok":"bad"}),under(lp,S.stale?"정확한 분류":"옛 번호로 실수",{tone:S.stale?"ok":"bad"})]};
       }},
      {n:"확인하고 쓰기",k:"개념",h:"남이 만든 요령은 읽고 나서 써요",legend:EX,
       b:`<p>요령 파일은 에이전트가 그대로 따르는 <b>지시문</b>이에요. 남이 공유한 요령 안에 숨은 명령이 섞여 있으면 위험해요.</p><p>서랍에 넣기 전에 내용을 직접 읽어 보고, 믿을 수 있을 때만 최소 권한으로 써요.</p>`,
       r:`외부 요령은 출처와 본문을 먼저 확인해요. 위험한 행동은 4장 ‘안전하게 맡기기’의 울타리로 함께 막아요.`,
       scene:()=>{
         const ext=part("agent2Folder","ext",-255,0,{tag:"외부",m:"sun",open:1,sheets:3});
         const sf=part("safe","chk",0,0,{w:84,d:70,h:84,m:"acc",icon:"shield"});
         const dr=part("drawers","dr6",245,0,{r:3,c:3,open:2,m:"card"});
         return {B:[ext,sf,dr],W:[{...link(ext,sf),flow:go2(1.5,"sun",2)},{...link(sf,dr),flow:go2(1.5,"green",1)}],L:[under(ext,"남이 만든 요령"),above(sf,"내용·권한 확인",{tone:"ok"}),under(dr,"내 요령 서랍")]};
       }}
    ]};
})();
