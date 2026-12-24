"use strict";
/* 3장 "속지 않기와 대처하기". 기존 phishing 레슨에 단계를 잇고, 새 레슨 다섯 개를 더해요.
   모든 메시지, 회사, 번호, 주소는 지어낸 예시예요. */

{ // 새 부품: 메시지 카드(sec3Card), 주소 줄(sec3Url), 파일(sec3File)
  const wrap=(t,n=13)=>{ const o=[]; let c=""; for(const w of String(t).split(" ")){ if(c&&(c+" "+w).length>n){ o.push(c); c=w; } else c=c?c+" "+w:w; } if(c) o.push(c); return o; };
  // 세워 둔 메시지 카드: head(윗줄), lines(본문), btn(아래 단추), ok/bad/hot(줄 번호 목록, 색 표시), m(윗줄 색)
  ART.sec3Card=(w,d,h,o)=>{ const L=o.lines||[], n=Math.max(1,L.length), hd=o.head?Math.min(26,h*.2):0, bt=o.btn?Math.min(24,h*.2):0, Y=d, hot=o.hot||[], bad=o.bad||[], ok=o.ok||[];
    const lh=(h-hd-bt-8)/n, base=Math.min(o.fs||15,lh*.66), fs=Math.max(8,Math.min(base,...L.map(t=>base*(w-16)/Math.max(1,textW(t,base,800))))), hs=o.head?Math.max(8,Math.min(14,hd*.6,14*(w-12)/Math.max(1,textW(o.head,14,800)))):0;
    let s=cube(0,0,0,w,d,h,MAT.white);
    if(hd) s+=onF(0,h-hd,w,hd,Y,(MAT[o.m||"acc"]||MAT.acc)[1])+word(o.head,"F",w/2,Y,h-hd/2,hs,"#fff");
    L.forEach((t,i)=>{ const z=h-hd-4-(i+1)*lh, f=ok.includes(i)?"#bfe6c8":bad.includes(i)?"var(--bad-l)":hot.includes(i)?"var(--sun-l)":null; if(f) s+=onF(5,z+1,w-10,lh-2,Y,f); s+=word(t,"F",w/2,Y,z+lh/2,fs,"#1c2940"); });
    if(bt) s+=onF(w*.18,3,w*.64,bt-2,Y,"var(--acc)")+word(o.btn,"F",w/2,Y,bt/2+1,Math.min(13,bt*.6),"#fff");
    return s; };
  ART.sec3Card.wrap=wrap;
  // 주소 줄: segs=[[글자,색],…], lock 1이면 닫힌 자물쇠, 2면 엑스 표시
  const CL={good:"#3b8152",bad:"#d0442f",mute:"#8a99ad",dark:"#1c2940",warn:"#b07a00"};
  ART.sec3Url=(w,d,h,o)=>{ const sg=o.segs||[], lk=o.lock||0, Y=d, x0=lk?h*.95:8, aw=w-x0-8, f0=Math.min(o.fs||16,h*.5), tw=sg.reduce((a,g)=>a+textW(g[0],f0,800),0), fs=tw>aw?f0*aw/tw:f0, t2=Math.min(tw,aw);
    let s=cube(0,0,0,w,d,h,MAT.steel)+onF(4,4,w-8,h-8,Y,"#fbfdff");
    if(lk) s+=ico(lk===1?"lock":"x","F",h*.55,Y,h/2,h*.5,lk===1?CL.good:CL.bad,2.6);
    let x=x0+(aw-t2)/2; for(const [t,c] of sg){ const k=textW(t,fs,800); s+=word(t,"F",x+k/2,Y,h/2,fs,CL[c]||c||CL.dark); x+=k; }
    return s; };
  // 파일: ext(끝 글자, 없으면 ?), m(띠 색)
  ART.sec3File=(w,d,h,o)=>{ const Y=d, c=MAT[o.m||"steel"], t=o.ext?"."+o.ext:"?", dark=["sun","steel","white","off"].includes(o.m||"steel"); let s=cube(0,0,0,w,d,h,MAT.white)+pg([[w-24,Y,h],[w,Y,h-24],[w-24,Y,h-24]],"#cbd5e1");
    for(let i=0;i<3;i++) s+=onF(10,h*.74-i*h*.11,w*(i===2?.4:.62),h*.05,Y,"#c5d1de");
    return s+onF(8,h*.1,w-16,h*.34,Y,c[1])+word(t,"F",w/2,Y,h*.27,Math.min(22,(w-22)/Math.max(2.2,t.length*.62)),dark?"#1c2940":"#fff"); };
  SIZE.sec3Card=[190,12,124]; SIZE.sec3Url=[380,14,40]; SIZE.sec3File=[96,14,118];
}

// ───── 기존 "가짜를 알아보는 법"에 이어 붙이는 단계
{
  const FS=["견적서","택배 확인서","계정 정지 안내","친구의 사진"], FLG=[[0,0,0],[1,1,1],[1,0,1],[1,1,0]], QN=["기다림","보낸 사람","재촉"];
  const DESC=["어제 통화한 거래처의 아는 주소에서 왔고, 기다리던 파일이에요.","‘주소가 틀려 반송돼요’라며 처음 보는 주소에서 왔어요.","‘10분 안에 열지 않으면 정지’라며 안내 파일을 붙였어요.","친구 이름이지만 처음 보는 주소에서 사진 파일이 왔어요."];
  const AK=["비밀번호를 보내요","앱에서 주문 보기","인증 번호를 알려요","카드 뒷면을 적어요","구독 해지하기"], AN=["비밀번호","주문 내역","인증 번호","카드 뒷면","구독 해지"], STOP=[1,0,1,1,0];
  const stat=S=>{ let hit=0, bad=0; STOP.forEach((v,i)=>{ if(S.ak>>i&1) v?hit++:bad++; }); return {hit,bad}; };
  const RP=[["링크로 들어가 확인","가짜 화면으로 가요. 확인은 공식 앱에서 해요."],["친구에게 전달해 물어봄","받은 친구가 링크를 누를 수 있어요. 신고 단추나 화면 사진으로 알려요."],["피싱 신고를 누르고 지우기","메일 서비스가 비슷한 메일을 가려내는 데 써요."],["그냥 둠","나중에 실수로 누를 수 있어요. 신고하고 지워요."]];
  const flags=S=>FLG[S.fs].reduce((a,b)=>a+b,0);
  more(KEEP["phishing"],{init:{fs:0,ak:0,rp:0},goals:[["첨부 파일 열기 전 질문",0],["메일이 요구하는 것",1],["신고하고 지우기",2]],
    acts:{flag:(S,t)=>{ S.ak^=1<<+t; }},
    steps:[
    {n:"첨부 파일",k:"직접 해보기",h:"열기 전에 세 가지를 물어요",legend:"메일과 파일은 지어낸 예시예요.",
     b:`<p>메일에 파일이 붙어 있어요. 열기 전에 <b>세 가지 질문</b>에 답해 봐요. 기다린 파일인지, 보낸 사람이 맞는지, 재촉하는지예요.</p>`,
     c:S=>{ const f=flags(S); return ctl(picks("어떤 메일인가요?","fs",FS,S.fs))+`<p>${DESC[S.fs]}</p><p>${f===0?"걸리는 질문이 없어요. 그래도 열기 전에 전화나 메신저로 한 번 더 물어보면 좋아요.":f===1?"걸리는 질문이 하나예요. 열지 말고 먼저 확인해요.":f===2?"걸리는 질문이 둘이에요. 열지 말고 보낸 곳에 따로 물어봐요.":"세 가지 모두 걸려요. 열지 말고 신고해요."}</p>`; },
     r:`파일 종류는 .pdf처럼 보여도 안 믿을 수 있어요. 열기 전의 질문이 파일 이름보다 먼저예요.`,
     hud:S=>[["걸린 질문",flags(S)+" / 3",1],["열어도 될까요?",flags(S)?"멈춰요":"확인 뒤에",0]],
     scene:S=>{ const f=flags(S), m=part("mail","ml",-270,0,{w:64,d:28,h:44}), fl=part("sec3File","fl",-70,0,{ext:"pdf",m:f>=2?"bad":f?"sun":"green"}), B=QN.map((t,i)=>part("bar","fq"+i,110+i*100,0,{w:56,d:50,h:FLG[S.fs][i]?96:22,m:FLG[S.fs][i]?"bad":"green",grow:1}));
       return {B:[m,fl,...B],L:[under(m,"받은 메일"),above(fl,"첨부 파일",{tone:f>=2?"bad":"mute"}),...B.map((b,i)=>under(b,QN[i],{tone:FLG[S.fs][i]?"bad":"mute"}))],W:[{...link(m,fl),flow:go2(1.4,f>=2?"bad":"sun")}]}; }},
    {n:"요구 가려내기",k:"직접 해보기",h:"메일로 묻지 않는 것이 있어요",legend:"요구하는 말은 지어낸 예시예요.",
     b:`<p>진짜 회사는 메일로 받지 않는 것이 있어요. 아래에서 <b>멈춰야 할 요구</b>를 골라 눌러 보세요.</p>`,
     c:S=>{ const a=stat(S); return ctl(`<div class="lb">멈춰야 할 요구는?</div>`+`<div class="picks">${AK.map((t,i)=>`<button type="button" data-run="flag" data-text="${i}" aria-pressed="${!!(S.ak>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>멈춰야 할 요구 3개 중 <b>${a.hit}개</b>를 골랐어요.${a.bad?` 괜찮은 요구 ${a.bad}개는 잘못 골랐어요.`:a.hit===3?" 모두 맞았어요.":""}</p>`; },
     r:`비밀번호, 인증 번호, 카드 뒷면 숫자는 어떤 사정을 대도 메일이나 문자로 보내지 않아요.`,
     hud:S=>{ const a=stat(S); return [["멈춘 요구",a.hit+" / 3",1],["잘못 멈춤",a.bad+"개",0]]; },
     scene:S=>{ const B=AN.map((t,i)=>{ const on=S.ak>>i&1; return part("doc","rq"+i,-260+i*130,0,{w:54,d:16,h:76,m:on?(STOP[i]?"green":"bad"):"white"}); }); return {B,L:B.map((b,i)=>(i%2?under:above)(b,AN[i],{tone:S.ak>>i&1?(STOP[i]?"ok":"bad"):"mute"}))}; }},
    {n:"신고하고 지우기",k:"직접 해보기",h:"받은 가짜 메일을 어떻게 할까요?",legend:"메일 서비스의 신고 단추는 서비스마다 이름이 달라요.",
     b:`<p>가짜인 줄 알았어요. 마지막 일이 남았어요. 메일을 <b>어떻게 처리할지</b> 골라 보세요.</p>`,
     c:S=>ctl(picks("처리 방법","rp",RP.map(r=>r[0]),S.rp))+`<p>${RP[S.rp][1]}</p>`,
     r:`신고한 메일이 쌓이면 서비스가 같은 메일을 더 빨리 걸러 내요. 내 한 번의 신고가 남을 지켜요.`,
     hud:S=>[["고른 방법",["위험","보통","좋아요","아쉬워요"][S.rp],S.rp===2?1:0]],
     scene:S=>{ const m=part("mail","ml",-270,0,{w:64,d:28,h:44,m:"sun"}), t=[part("monitor","tg0",110,-135,{icon:"x",c:"#ff6b57"}),part("person","tg1",110,0,{w:44,d:44,h:66,m:"violet"}),part("tower","tg2",110,135,{icon:"shield",w:84,d:76,h:100})], tone=["bad","sun","green"], nm=["가짜 화면","친구","메일 서비스"]; return {B:[m,...t],L:[under(m,"가짜 메일"),...t.map((x,i)=>under(x,nm[i],{tone:S.rp===i?"":"mute"}))],W:t.map((x,i)=>({...link(m,x,{at:-130}),tone:S.rp===i?"road":"cut",flow:S.rp===i?go2(1.3,tone[i]):null}))}; }}
  ]});
}

const SOCIAL=(()=>{
  const wrap=ART.sec3Card.wrap, LEV=["권위","급함","호의"];
  const tog=(label,name,list,mask)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-run="${name}" data-text="${i}" aria-pressed="${!!(mask>>i&1)}">${t}</button>`).join("")}</div>`;
  // 1~2 단계: 메시지 네 개
  const MS=[
    {t:"대표",h:"‘대표’ 메신저",l:["나 대표예요.","회의 중이라 전화 못 해요.","상품권 사서 번호 보내요."],a:0,why:"높은 사람이라는 말만 믿고 따르게 만들어요."},
    {t:"계정 삭제",h:"문자 알림",l:["오늘 자정에 계정 삭제!","10분 안에 확인 안 하면","복구할 수 없어요."],a:1,why:"생각할 시간을 빼앗아 서두르게 만들어요."},
    {t:"선물",h:"새로 온 이웃",l:["저번에 선물 드렸죠?","이번엔 제 부탁 하나만요.","문자 번호만 알려 줘요."],a:2,why:"받은 만큼 갚고 싶은 마음을 이용해요."},
    {t:"은행",h:"은행 직원 전화",l:["은행 보안팀입니다.","지금 바로 안전계좌로","옮기셔야 해요."],a:0,why:"직원이라는 지위를 내세웠어요. 급함도 섞였어요."}];
  // 3 단계: 아는 사람인 척
  const SG=["처음 보는 새 번호","전화가 안 된대요","상품권을 부탁해요","이모티콘을 써요","돈 얘기부터 해요"], SGL=[[0],[1],[2],[3],[2]], SGOK=[1,1,1,0,1];
  const CHAT=["엄마야, 번호 바뀌었어.","전화는 지금 안 돼.","상품권 사서 번호 줘.","빨리 부탁해 ㅠㅠ"];
  const sg=S=>{ let hit=0, bad=0; SGOK.forEach((v,i)=>{ if(S.sg>>i&1) v?hit++:bad++; }); return {hit,bad}; };
  // 4 단계: 확인 전화
  const TEL=["메시지에 적힌 번호","내 연락처의 번호","메시지가 알려 준 ‘확인용’ 번호"], TELW=["문자를 보낸 쪽이 받아요. 보낸 사람이 가짜라면 가짜가 대답해요.","진짜 가족이 받아요. 문자가 사실인지 바로 알 수 있어요.","‘확인용 번호’도 같은 쪽 번호예요. 믿을 근거가 없어요."];
  // 5 단계: 조금씩 모으기
  const INFO=["이름","학교","생일","반려동물","동네","번호 끝"], QS=[["학교",1],["생일",2],["반려동물",3],["동네",4]], open=n=>QS.filter(q=>n>q[1]).length;
  // 6 단계: 게시글 점검
  const PS=["송장","이름표","바코드","집 앞","반려동물","위치"], PO=[["송장 사진",3],["교복 이름표",2],["탑승권 바코드",3],["집 앞 풍경",2],["반려동물 이름",1],["위치 태그",2]], seen=S=>PO.map((p,i)=>S.hide>>i&1?0:p[1]), TOT=PO.reduce((a,p)=>a+p[1],0);
  // 7 단계: 거절 연습
  const SIT=[["대표 상품권","대표인데 급해요. 지금 상품권 사서 번호 보내 줘요.",["바로 사서 보낼게요.","확인하고 연락할게요.","번호만 알려 드려요."],1,"바로 따르지 않고 아는 번호로 확인해요."],
    ["비밀번호 부탁","잠깐만 네 계정 비밀번호 알려 줘.",["좋아, 금방 바꿔 줘.","미안, 비밀번호는 안 알려.","앞 세 글자만 줄게."],1,"이유를 길게 대지 않고 짧게 거절해요."],
    ["재촉하는 말","지금 안 하면 큰일 나요! 서두르세요!",["어떻게 하면 돼요?","생각해서 알려 드릴게요.","끊고 직접 확인할게요."],2,"재촉할수록 끊고 직접 확인해요."]];
  // 8 단계: 확인 절차
  const REQ=(()=>{ const r=rng(21); return seq(24,i=>{ const fake=[3,8,13,17,21].includes(i); return {fake,v:fake?Math.round(30+r()*470):Math.round(2+r()*r()*120)}; }).sort((a,b)=>a.v-b.v); })();
  const TH=[0,10,30,100,300], TN=["모두","10만 원 이상","30만 원 이상","100만 원 이상","300만 원 이상"];
  const chk=S=>{ const t=TH[S.th], f=REQ.filter(r=>r.fake), n=REQ.filter(r=>!r.fake); return {caught:f.filter(r=>r.v>=t).length,miss:f.filter(r=>r.v<t).length,slow:n.filter(r=>r.v>=t).length,tot:f.length,ntot:n.length}; };
  return {id:"social",title:"사람 마음을 노리는 속임",sub:"기계가 아니라 사람의 마음을 노리는 말을 알아보고, 한 박자 늦추는 연습을 해요.",legend:"메시지와 이름, 번호는 모두 지어낸 예시예요.",key:"사회공학 사칭 권위 급함 호의 확인 전화 개인정보 게시글 거절 확인 절차",
    init:()=>({step:0,m:0,g:-1,sg:0,tel:0,n:0,hide:0,sit:0,rp:-1,th:2}), enter:S=>{ S.g=-1; S.sg=0; S.hide=0; S.rp=-1; }, changed:(S,k)=>{ if(k==="m") S.g=-1; if(k==="sit") S.rp=-1; },
    acts:{sig:(S,t)=>{ S.sg^=1<<+t; }, hide:(S,t)=>{ S.hide^=1<<+t; }},
    goals:[["속임이 기대는 세 가지",0],["권위·급함·호의 알아보기",1],["내가 아는 번호로 확인",3],["조각 정보가 모이는 길",4],["게시글 속 단서 지우기",5],["거절하고 확인 절차 세우기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["속임이 기대는 것","권위·급함·호의",1]]; if(s===1) return [["고른 것",S.g<0?"아직":LEV[S.g]],["메시지가 쓴 것",S.g<0?"?":LEV[MS[S.m].a],1]];
      if(s===2){ const a=sg(S); return [["찾은 신호",a.hit+" / 4",1],["신호 아닌 것",a.bad+"개",0]]; }
      if(s===3) return [["건 곳",S.tel===1?"저장된 번호":"처음 보는 번호"],["받은 사람",S.tel===1?"진짜 가족":"알 수 없어요",1]];
      if(s===4) return [["모은 조각",S.n+" / 6"],["풀릴 확인 질문",open(S.n)+" / 4",1]];
      if(s===5){ const v=seen(S).reduce((a,b)=>a+b,0); return [["드러난 점수",v+" / "+TOT,1],["가린 것",PO.filter((_,i)=>S.hide>>i&1).length+"개",0]]; }
      if(s===6) return [["내 대답",S.rp<0?"아직":S.rp===SIT[S.sit][3]?"좋아요":"아쉬워요",1]];
      const a=chk(S); return [["잡은 가짜",a.caught+" / "+a.tot,1],["늦춘 보통 요청",a.slow+" / "+a.ntot,0]]; },
    steps:[
    {n:"마음의 빈틈",k:"개념",h:"속임은 기계가 아니라 마음을 노려요",
     b:`<p>자물쇠를 뚫는 대신 사람을 속이는 방법이 있어요. 이걸 <b>사회공학</b>이라고 해요.</p><p>주로 <b>권위</b>(높은 사람), <b>급함</b>(시간이 없어요), <b>호의</b>(도와줬으니 부탁해요)를 이용해요.</p>`,
     r:`세 가지는 기계의 약점이 아니라 사람이 원래 가진 마음이에요. 알고 있으면 한 박자 늦출 수 있어요.`,
     scene:()=>{ const p=part("person","me",0,-60,{w:52,d:52,h:84}), c=[part("sec3Card","c0",-240,-60,{head:"권위",lines:["경찰이에요.","시키는 대로 하세요."],m:"navy"}),part("sec3Card","c1",240,-60,{head:"급함",lines:["지금 바로!","1분 남았어요."],m:"bad"}),part("sec3Card","c2",0,150,{head:"호의",lines:["도와주셔서 고마워요.","부탁 하나만요."],m:"green"})]; return {B:[p,...c],L:[above(p,"내 마음",{tone:"sun"})],W:[{...link(c[0],p),arrow:1,flow:go2(1.8,"sun",2)},{...link(c[1],p),arrow:1,flow:go2(1.8,"bad",2)},{...link(c[2],p),flow:go2(1.8,"green",2)}]}; }},
    {n:"알아보기",k:"직접 해보기",h:"어떤 마음을 노렸을까요?",
     b:`<p>메시지 네 개를 읽고 <b>가장 크게 기댄 것</b>을 골라 보세요. 두 가지가 섞인 메시지도 있어요.</p>`,
     c:S=>{ const m=MS[S.m]; return ctl(picks("메시지","m",MS.map(x=>x.t),S.m)+picks("가장 크게 이용한 것","g",LEV,S.g))+`<p>${S.g<0?"하나를 골라 보세요.":S.g===m.a?`<b>맞아요.</b> ${m.why}`:`이 메시지는 <b>${LEV[m.a]}</b>에 더 기대요. ${m.why}`}</p>`; },
     r:`셋 중 하나만 쓰는 일은 드물어요. 마음이 급해진다 싶으면 먼저 숨을 한 번 쉬어요.`,
     scene:S=>{ const m=MS[S.m], won=S.g===m.a, card=part("sec3Card","msg",-170,0,{head:m.h,lines:m.l,m:S.g<0?"navy":won?"green":"bad",ok:S.g>=0&&won?[0,1,2]:[],bad:S.g>=0&&!won?[0,1,2]:[]}), B=LEV.map((t,i)=>part("bar","lv"+i,70+i*100,0,{w:70,d:60,h:S.g<0?40:i===m.a?150:i===S.g?60:30,m:S.g<0?"steel":i===m.a?"green":i===S.g?"bad":"steel",grow:1})); return {B:[card,...B],L:[above(card,"메시지 "+(S.m+1),{tone:"mute"}),...B.map((b,i)=>under(b,LEV[i],{tone:S.g>=0&&i===m.a?"ok":"mute"}))]}; }},
    {n:"아는 사람인 척",k:"직접 해보기",h:"새 번호로 온 가족 메시지",
     b:`<p>엄마라며 새 번호로 문자가 왔어요. 아래에서 <b>수상한 신호</b>를 눌러 보세요. 신호가 아닌 것도 하나 섞여 있어요.</p>`,
     c:S=>{ const a=sg(S); return ctl(tog("수상한 신호는?","sig",SG,S.sg))+`<p>찾은 신호 <b>${a.hit} / 4</b>.${a.bad?" 이모티콘은 진짜 가족도 써요. 신호가 아니에요.":a.hit===4?" 모두 찾았어요.":""}</p>`; },
     r:`가까운 사람의 말투를 흉내 내기는 쉬워요. 말투가 같다는 것만으로는 믿을 근거가 못 돼요.`,
     scene:S=>{ const a=sg(S), found=SGL.flatMap((ls,i)=>S.sg>>i&1&&SGOK[i]?ls:[]), dec=S.sg>>3&1?[3]:[], card=part("sec3Card","chat",-40,0,{head:"엄마 (새 번호)",lines:CHAT,m:"violet",bad:found,hot:dec}), b=part("bar","sc",190,0,{w:70,d:60,h:14+a.hit*40,m:a.hit===4?"green":a.hit?"sun":"steel",grow:1}); return {B:[card,b],L:[above(card,"받은 문자",{tone:"mute"}),above(b,`신호 ${a.hit}개`,{tone:a.hit===4?"ok":"sun"})]}; }},
    {n:"확인 전화",k:"직접 해보기",h:"어느 번호로 확인할까요?",
     b:`<p>확인할 때는 <b>내가 이미 아는 번호</b>로 걸어요. 메시지가 알려 준 번호는 보낸 사람 쪽 번호예요.</p>`,
     c:S=>ctl(picks("확인 전화를 걸 곳","tel",TEL,S.tel))+`<p>${TELW[S.tel]}</p>`,
     r:`저장해 둔 번호가 없다면 다른 가족에게 먼저 물어봐요. 보낸 사람에게 되묻지 않는 게 핵심이에요.`,
     scene:S=>{ const me=part("person","me",-290,0,{w:44,d:44,h:66}), ph=part("phone","ph",-120,0,{icon:"chat"}), bad=part("person","bd",170,-120,{w:44,d:44,h:66,m:"bad"}), ok=part("person","ok",170,120,{w:44,d:44,h:66,m:"green"}), to=S.tel===1?ok:bad; return {B:[me,ph,bad,ok],L:[under(me,"나"),above(ph,"전화 걸기",{tone:"sun"}),under(bad,"처음 보는 번호의 주인",{tone:S.tel===1?"mute":"bad"}),under(ok,"저장해 둔 가족",{tone:S.tel===1?"ok":"mute"})],W:[link(me,ph),{...link(ph,bad,{at:20}),tone:S.tel===1?"cut":"road",flow:S.tel===1?null:go2(1.3,"bad")},{...link(ph,ok,{at:20}),tone:S.tel===1?"road":"cut",flow:S.tel===1?go2(1.3,"green"):null}]}; }},
    {n:"조금씩 모으기",k:"직접 해보기",h:"작은 질문이 모이면 열쇠가 돼요",legend:"대화 횟수와 질문은 지어낸 예시예요.",
     b:`<p>이름, 학교, 생일은 하나씩 보면 별일 아니에요. 그런데 <b>조각이 모이면</b> 본인 확인 질문의 답이 돼요.</p>`,
     c:S=>ctl(range("가볍게 주고받은 대화","n",S.n,0,6,1,S.n+"번","0번","6번"))+`<p>${S.n?`조각 ${S.n}개로 본인 확인 질문 4개 중 <b>${open(S.n)}개</b>의 답을 알아요.`:"아직 아무것도 말하지 않았어요."} ${open(S.n)>=3?"이쯤에서 대화를 멈춰야 해요.":""}</p>`,
     r:`설문, 퀴즈 이벤트, 친근한 전화도 같은 방식으로 쓰일 수 있어요. 처음 묻는 사람에게는 꼭 필요한 만큼만 말해요.`,
     scene:S=>{ const T=INFO.map((t,i)=>part("pack","if"+i,-250+i*100,-80,{w:70,d:44,h:34,text:t,fs:13,m:i<S.n?"sun":"steel"})), Q=QS.map((q,i)=>part("safe","qs"+i,-195+i*130,100,{m:S.n>q[1]?"bad":"steel",icon:S.n>q[1]?"x":"lock"})); return {B:[...T,...Q],L:[...Q.map((b,i)=>under(b,QS[i][0]+" 질문",{tone:S.n>QS[i][1]?"bad":"mute"})),{id:"tl",x:0,y:-80,z:34,dy:-40,text:S.n?`아는 조각 ${S.n}개`:"조각 없음",tone:"sun"}]}; }},
    {n:"게시글 점검",k:"직접 해보기",h:"올리기 전에 사진 속 단서를 가려요",legend:"점수는 설명을 위해 만든 예시예요.",
     b:`<p>여행 사진 한 장에도 정보가 숨어 있어요. 올리기 전에 <b>가릴 것</b>을 눌러 점수를 낮춰 보세요.</p>`,
     c:S=>{ const v=seen(S), t=v.reduce((a,b)=>a+b,0), mx=v.indexOf(Math.max(...v)); return ctl(tog("가릴 것","hide",PO.map(p=>p[0]),S.hide))+`<p>드러난 점수 <b>${t} / ${TOT}</b>. ${t===0?"모두 가렸어요.":t<=3?"꽤 안전해졌어요.":`아직 <b>${PO[mx][0]}</b>이 크게 드러나요.`}</p>`; },
     r:`사진 파일에 찍은 장소가 함께 저장되기도 해요. 올리는 앱의 위치 정보 설정도 한 번 살펴봐요.`,
     scene:S=>{ const v=seen(S), B=PO.map((p,i)=>part("bar","po"+i,-200+(i%3)*200,i<3?-80:80,{w:60,d:50,h:Math.max(6,v[i]*34),m:S.hide>>i&1?"steel":v[i]>=3?"bad":"sun",grow:1})); return {B,L:B.map((b,i)=>(i<3?above:under)(b,PS[i],{tone:S.hide>>i&1?"mute":v[i]>=3?"bad":"sun"}))}; }},
    {n:"거절 연습",k:"직접 해보기",h:"짧게 거절해도 괜찮아요",
     b:`<p>거절은 무례하지 않아요. <b>가장 좋은 대답</b>을 골라요.</p>`,
     c:S=>{ const q=SIT[S.sit]; return ctl(picks("장면","sit",SIT.map(x=>x[0]),S.sit)+picks("내 대답","rp",q[2],S.rp))+`<p>${S.rp<0?"대답을 하나 골라 보세요.":S.rp===q[3]?`<b>좋아요.</b> ${q[4]}`:`아쉬워요. 상대 말에 끌려갈 틈을 줘요.`}</p>`; },
     r:`미리 정한 한 문장이 있으면 놀라도 말이 나와요.`,
     scene:S=>{ const q=SIT[S.sit], ok=S.rp===q[3], a=part("sec3Card","ask",-150,0,{head:"상대의 말",lines:wrap(q[1],12),m:"navy"}), r=part("sec3Card","rep",150,0,{head:"내 대답",lines:S.rp<0?["…"]:wrap(q[2][S.rp],12),m:S.rp<0?"steel":ok?"green":"bad"}); return {B:[a,r],L:[under(a,q[0],{tone:"mute"}),under(r,S.rp<0?"고르는 중":ok?"좋은 대답":"아쉬운 대답",{tone:S.rp<0?"mute":ok?"ok":"bad"})],W:[{...link(a,r),arrow:1,flow:go2(1.4,S.rp<0?"sun":ok?"green":"bad")}]}; }},
    {n:"확인 절차",k:"직접 해보기",h:"조직에서는 확인 규칙을 만들어요",legend:"빨강은 놓친 가짜, 초록은 잡은 가짜, 노랑은 늦춘 보통 요청이에요. 값은 만든 예시예요.",
     b:`<p>가게나 학교에서는 한 사람의 판단에만 맡기지 않아요. <b>일정 금액 이상은 두 사람이 확인</b>하는 규칙을 정해 봐요.</p>`,
     c:S=>{ const a=chk(S); return ctl(picks("두 사람이 확인할 요청","th",TN,S.th))+`<p>가짜 ${a.tot}개 중 <b>${a.caught}개</b>를 잡고 ${a.miss?`${a.miss}개를 놓쳐요.`:"모두 잡아요."} 보통 요청 ${a.ntot}개 중 <b>${a.slow}개</b>가 늦어져요.</p>`; },
     r:`기준을 낮추면 잘 잡지만 불편해져요. 그래서 은행은 큰 금액뿐 아니라 처음 보는 계좌도 따로 확인해요.`,
     scene:S=>{ const t=TH[S.th], B=chart(REQ.map(r=>r.v),{sp:25,w:19,d:50,unit:.3,id:"rq",lag:8,tone:i=>{ const r=REQ[i]; return r.fake?(r.v>=t?"green":"bad"):(r.v>=t?"sun":"acc"); }}); return {B,L:[{id:"lt",x:-300,y:-50,z:t*.3,dy:-14,text:t?`확인 기준 ${TN[S.th]}`:"모두 확인",tone:"sun"}],W:t?[{p:[[-310,-45,t*.3],[310,-45,t*.3]],tone:"bad"}]:[]}; }}
    ]};
})();

const SCAM_=(()=>{
  const wrap=ART.sec3Card.wrap;
  const CAT=["배송","결제","가족","해당 없음"];
  const MS=[
    {t:"1번",h:"[별빛택배]",x:"주소 불명으로 반송 예정. 확인: star-box.example/r1",a:0,why:"받지도 않은 택배를 내세워 링크를 누르게 해요."},
    {t:"2번",h:"[하늬페이]",x:"99,000원 결제 완료. 본인이 아니면 02-0000-1234로 연락",a:1,why:"산 적 없는 결제로 놀라게 하고 적힌 번호로 전화하게 해요."},
    {t:"3번",h:"[긴급] 문자",x:"아들 학교 사고. 연락 바람 010-0000-4321",a:2,why:"가족의 일로 놀라게 하고 서두르게 해요."},
    {t:"4번",h:"[다온은행]",x:"인증번호 482913. 타인에게 알리지 마세요.",a:3,why:"내가 방금 로그인했다면 정상이에요. 번호를 남에게 주지 않으면 돼요."}];
  const AC=["링크 누르기","적힌 번호로 전화하기","공식 앱 직접 열기"], ACW=["가짜 화면이 열릴 수 있어요. 거기에 적은 정보는 가짜 쪽으로 가요.","처음 듣는 사람이 받아요. 말에 끌려가기 쉬워요.","내 계정에서 진짜 상태를 봐요. 문제가 없다면 걱정을 덜어요."];
  const MO=["가족 상품권","안전계좌","경찰 수사"], MW=["상품권 번호는 현금과 같아요. 아는 번호로 확인해요.","‘안전계좌로 옮기라’는 전화는 사기일 가능성이 커요.","전화로 돈을 보내라는 수사 기관은 사기일 가능성이 커요."];
  const ST=["전화를 끊어요","아는 번호로 확인해요","가족·친구와 의논해요","신고해요"], SN=["끊기","확인","의논","신고"], WHY=["끊으면 더 끌려가지 않아요.","확인은 내가 아는 번호로 해요.","혼자 판단하지 않아도 돼요.","같은 일을 당할 사람을 줄여요."], PERM=[2,0,3,1];
  const CS=["링크만 눌렀어요","정보를 적었어요","돈을 보냈어요"], CK=[
    [["1 먼저","화면을 닫고 더 누르지 않아요."],["2 다음","낯선 앱이나 설정이 없는지 봐요."],["3 그다음","같은 문자를 받은 사람에게 알려요."]],
    [["1 먼저","믿을 수 있는 기기에서 비밀번호를 바꿔요."],["2 다음","같은 비밀번호를 쓴 곳도 바꿔요."],["3 그다음","서비스 고객센터에 알려요."]],
    [["1 먼저","은행 고객센터에 전화해 지급정지를 요청해요."],["2 다음","경찰에 신고해요."],["3 그다음","문자와 계좌 내용을 사진으로 남겨요."]]];
  const SIT=["돈을 보냈어요","사기 문자를 받았어요","개인정보를 입력했어요","수상한 사이트를 봤어요"], DK=["은행·카드사","경찰 112","KISA 118","해당 서비스"], DI=["lock","shield","bell","gear"];
  const FIRST=[[0],[2],[3],[2]], ALSO=[[1],[],[0,2],[3]], SW=["은행에 지급정지를 요청하고 경찰에도 신고해요.","문자 앱의 스팸 신고 단추를 누르고, 한국인터넷진흥원(KISA)에도 알릴 수 있어요.","그 서비스에서 비밀번호를 바꾸고, 금융 정보라면 카드사나 은행에도 알려요.","한국인터넷진흥원(KISA)에 알리고, 내가 쓰는 서비스라면 그 고객센터에도 알려요."];
  const TN=["또 속았어요?","같이 확인해 볼까요?"], TW=["탓하는 말은 입을 닫게 해요.","함께 확인하자는 말이 잘 전해져요."], tot=n=>(Math.pow(3,n+1)-1)/2;
  return {id:"scam",title:"사기 문자와 전화",sub:"배송, 결제, 가족을 내세운 문자와 전화를 알아보고 멈추는 연습을 해요.",legend:"회사와 번호, 주소는 모두 지어낸 예시예요.",key:"스미싱 보이스피싱 사기 문자 전화 배송 결제 가족 사칭 지급정지 신고 112 118",
    init:()=>({step:0,mi:0,cat:-1,ac:0,mo:0,dn:0,o:[],miss:0,hint:"",cs:0,ds:0,lv:0,tn:0}), enter:S=>{ S.cat=-1; S.o=[]; S.miss=0; S.hint=""; }, changed:(S,k)=>{ if(k==="mi") S.cat=-1; },
    acts:{tap:(S,t)=>{ const i=+t; if(S.o.includes(i)) return; if(i===S.o.length){ S.o=[...S.o,i]; S.hint=""; } else { S.miss++; S.hint=`아직 이르거나 순서가 달라요. 먼저 ‘${ST[S.o.length]}’.`; } }},
    goals:[["배송·결제·가족 사칭 신호",0],["링크와 번호 대신 공식 앱",1],["돈 이야기는 멈추기",2],["대응 순서",3],["이미 눌렀다면",4],["신고 창구",5],["주변에 알리기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["고른 종류",S.cat<0?"아직":CAT[S.cat]],["정답",S.cat<0?"?":CAT[MS[S.mi].a],1]]; if(s===1) return [["고른 길",AC[S.ac]],["안전한 정도",["낮음","낮음","높음"][S.ac],1]];
      if(s===2) return [["돈의 길",S.dn?"멈춤":"열림",1],["잃는 돈",S.dn?"0원":"되찾기 어려워요",0]]; if(s===3) return [["맞춘 순서",S.o.length+" / 4",1],["틀린 시도",S.miss+"번",0]];
      if(s===4) return [["급한 정도",["보통","높음","가장 높음"][S.cs],1],["먼저 할 일",["화면 닫기","비밀번호 바꾸기","지급정지 요청"][S.cs],0]]; if(s===5) return [["먼저 갈 곳",DK[FIRST[S.ds][0]],1]];
      return [["알린 사람",num(tot(S.lv))+"명",1],["단계",S.lv+"단계",0]]; },
    steps:[
    {n:"세 얼굴",k:"직접 해보기",h:"배송·결제·가족, 어떤 얼굴일까요?",
     b:`<p>사기 문자는 자주 쓰는 얼굴이 있어요. <b>배송</b>, <b>결제</b>, <b>가족</b> 사칭이에요. 문자 네 개를 나눠 보세요. 하나는 해당 없어요.</p>`,
     c:S=>{ const m=MS[S.mi]; return ctl(picks("문자","mi",MS.map(x=>x.t),S.mi)+picks("어떤 얼굴일까요?","cat",CAT,S.cat))+`<p>${S.cat<0?"하나를 골라 보세요.":S.cat===m.a?`<b>맞아요.</b> ${m.why}`:`정답은 <b>${CAT[m.a]}</b>이에요. ${m.why}`}</p>`; },
     r:`공통 신호는 놀라게 하고, 링크나 번호를 누르게 하고, 서두르게 하는 거예요.`,
     scene:S=>{ const m=MS[S.mi], ph=part("phone","ph",-300,0,{icon:"chat"}), card=part("sec3Card","sms",-110,0,{head:m.h,lines:wrap(m.x,13),m:"navy"}), P4=[[130,-70],[240,-70],[130,70],[240,70]].map(([x,y],i)=>part("pack","ct"+i,x,y,{w:90,d:60,h:34,text:CAT[i],fs:15,m:S.cat<0?"steel":i===m.a?"green":i===S.cat?"bad":"steel"})); return {B:[ph,card,...P4],L:[under(ph,"받은 문자",{tone:"mute"})]}; }},
    {n:"누르지 않기",k:"직접 해보기",h:"링크도 번호도 누르지 않아요",
     b:`<p>문자에 링크와 전화번호가 있어요. 누르기 전에, <b>내가 직접 찾아가는 길</b>이 더 안전해요.</p>`,
     c:S=>ctl(picks("어떻게 할까요?","ac",AC,S.ac))+`<p>${ACW[S.ac]}</p>`,
     r:`공식 앱이 없는 곳이라면 내가 저장해 둔 주소나 명함, 영수증에 적힌 번호를 써요.`,
     scene:S=>{ const ph=part("phone","ph",-270,0,{icon:"chat"}), t=[part("laptop","t0",120,-140,{ui:"err",w:96,d:72,h:74}),part("person","t1",120,0,{w:44,d:44,h:66,m:"bad"}),part("tower","t2",120,140,{icon:"shield",w:84,d:76,h:100})], tone=["bad","bad","green"], nm=["가짜 화면","처음 듣는 목소리","공식 앱"]; return {B:[ph,...t],L:[under(ph,"문자 속 링크와 번호",{tone:"mute"}),...t.map((x,i)=>under(x,nm[i],{tone:S.ac===i?(i===2?"ok":"bad"):"mute"}))],W:t.map((x,i)=>({...link(ph,x,{at:-90}),tone:S.ac===i?"road":"cut",flow:S.ac===i?go2(1.3,tone[i]):null}))}; }},
    {n:"돈은 멈추기",k:"직접 해보기",h:"돈 이야기가 나오면 멈춰요",
     b:`<p><b>돈을 보내라</b>는 말이 나오면 일단 멈춰요.</p>`,
     c:S=>ctl(picks("이런 말을 들었어요","mo",MO,S.mo)+picks("나는","dn",["바로 보내요","멈추고 확인해요"],S.dn))+`<p>${MW[S.mo]} ${S.dn?"멈추면 잃는 게 없어요.":"보낸 돈은 되찾기 어려워요."}</p>`,
     r:`진짜 가족은 아는 번호로 걸어도 반가워해요.`,
     scene:S=>{ const me=part("person","me",-310,0,{w:44,d:44,h:66}), br=part("breaker","br",-120,0,{open:S.dn?1:0}), pk=part("pack","pk",60,0,{w:50,d:40,h:34,m:"sun",text:"송금",fs:15}), bad=part("person","bd",250,0,{w:44,d:44,h:66,m:"bad"}); return {B:[me,br,pk,bad],L:[under(me,"나"),above(br,S.dn?"멈춤":"지나가요",{tone:S.dn?"ok":"bad"}),under(bad,"사기 쪽",{tone:"bad"})],W:[{...link(me,br),flow:go2(1.4,"sun")},{...link(br,pk),tone:S.dn?"cut":"road",flow:S.dn?null:go2(1.3,"bad")},{...link(pk,bad),tone:S.dn?"cut":"road",flow:S.dn?null:go2(1.3,"bad")}]}; }},
    {n:"대응 순서",k:"직접 해보기",h:"수상한 전화를 받았다면 순서대로",
     b:`<p>수상한 전화를 받았어요. 해야 할 일 네 가지를 <b>순서대로</b> 눌러 보세요. 틀리면 힌트가 나와요.</p>`,
     c:S=>ctl(`<div class="lb">먼저 할 일부터 눌러요</div><div class="picks">${PERM.map(i=>`<button type="button" data-run="tap" data-text="${i}" aria-pressed="${S.o.includes(i)}">${ST[i]}</button>`).join("")}</div>`)+`<p>${S.hint||(S.o.length===4?"<b>순서를 모두 맞췄어요.</b> "+WHY[3]:S.o.length?WHY[S.o.length-1]:"첫 번째로 할 일을 눌러 보세요.")}</p>`,
     r:`끊는 것이 실례처럼 느껴져도 괜찮아요. 진짜라면 다시 연락이 오고, 가짜라면 더 끌려가지 않아요.`,
     scene:S=>{ const B=SN.map((t,i)=>part("bar","sp"+i,-195+i*130,0,{w:70,d:60,h:40+i*40,m:S.o.includes(i)?"green":"steel",grow:1})), k=Math.min(S.o.length,3), p=part("person","walk",-195+k*130,0,{w:34,d:34,h:52,z:40+k*40,m:"sun"}); return {B:[...B,p],L:B.map((b,i)=>under(b,SN[i],{tone:S.o.includes(i)?"ok":"mute"}))}; }},
    {n:"이미 눌렀다면",k:"직접 해보기",h:"누른 뒤에도 늦지 않았어요",
     b:`<p>이미 눌렀거나 보냈어요. 자책보다 <b>빨리 움직이는 것</b>이 중요해요. 어떤 일인지 고르면 할 일이 나와요.</p>`,
     c:S=>ctl(picks("어떤 일이 있었나요?","cs",CS,S.cs))+`<p>${["링크만 눌렀다면 더 입력하지 않았다면 피해가 적을 수 있어요.","정보를 적었다면 그 비밀번호부터 바꿔요.","돈을 보냈다면 시간이 가장 중요해요. 바로 은행에 알려요."][S.cs]}</p>`,
     r:`돈을 보낸 뒤 지급정지를 요청하는 일은 빠를수록 도움이 돼요. 은행 고객센터 번호는 카드 뒷면이나 앱에서 찾아요.`,
     scene:S=>{ const ph=part("phone","ph",-270,0,{icon:"chat",st:S.cs?"bad":"ok"}), C=CK[S.cs].map((c,i)=>part("sec3Card","sp"+i,60,-150+i*150,{head:c[0],lines:wrap(c[1],12),m:["bad","sun","green"][i],h:104})); return {B:[ph,...C],L:[under(ph,CS[S.cs],{tone:"mute"})],W:C.map((c,i)=>({...link(ph,c,{at:-110}),flow:i===0?go2(1.4,"sun"):null}))}; }},
    {n:"신고 창구",k:"직접 해보기",h:"어디에 알릴까요?",
     b:`<p>일마다 알릴 곳이 달라요. 상황을 고르면 <b>먼저 갈 곳</b>과 함께 갈 곳이 표시돼요.</p>`,
     c:S=>ctl(picks("어떤 일인가요?","ds",SIT,S.ds))+`<p>${SW[S.ds]}</p>`,
     r:`번호와 기관 이름은 바뀔 수 있어요. 문자나 전화를 받았을 때 한국인터넷진흥원이나 경찰 누리집의 안내를 한 번 확인해 둬요.`,
     scene:S=>{ const B=DK.map((t,i)=>part("tower","dk"+i,-225+i*150,0,{icon:DI[i],w:84,d:76,h:100,m:FIRST[S.ds].includes(i)?"green":ALSO[S.ds].includes(i)?"sun":"white"})); return {B,L:B.map((b,i)=>under(b,DK[i],{tone:FIRST[S.ds].includes(i)?"ok":ALSO[S.ds].includes(i)?"sun":"mute"})).concat(B.flatMap((b,i)=>FIRST[S.ds].includes(i)||ALSO[S.ds].includes(i)?[above(b,FIRST[S.ds].includes(i)?"먼저":"함께",{tone:FIRST[S.ds].includes(i)?"ok":"sun"})]:[]))}; }},
    {n:"알리기",k:"직접 해보기",h:"어르신과 친구에게 알려요",legend:"한 사람이 단계마다 세 명에게 알린다고 가정한 예시예요.",
     b:`<p>한 사람이 세 명에게 알리면 <b>얼마나 퍼질까요?</b></p>`,
     c:S=>ctl(range("알리는 단계","lv",S.lv,0,4,1,S.lv+"단계","나만","4단계")+picks("전하는 말","tn",TN,S.tn))+`<p>${num(tot(S.lv))}명이 알게 돼요. ${TW[S.tn]}</p>`,
     r:`의심되는 전화는 끊고 가족에게 먼저 묻기로 정해 둬요.`,
     scene:S=>{ const v=seq(5,i=>Math.pow(3,i)), B=chart(v,{sp:84,w:62,d:56,unit:1.7,id:"lv",tone:i=>i<=S.lv?"sun":"steel"}); return {B,L:[above(B[S.lv],`${v[S.lv]}명에게`,{tone:"sun"}),under(B[0],"나"),under(B[4],"4단계째",{tone:"mute"})]}; }}
    ]};
})();

const SAFEWEB=(()=>{
  const H=["https://","mute"], P2=p=>[p,"mute"];
  // 1 단계: 주소 읽기 (공식 주소: daon-bank.example)
  const US=[
    {t:"1번",s:[H,["daon-bank.example","good"],P2("/login")],ok:1,v:"공식 주소와 같아요."},
    {t:"2번",s:[H,["daon-bank.example.","warn"],["login-check.example","bad"],P2("/home")],ok:0,v:"주인은 오른쪽 끝 login-check.example이에요. 앞의 daon-bank는 흉내만 낸 부분이에요."},
    {t:"3번",s:[H,["daon-bnak.example","bad"],P2("/login")],ok:0,v:"daon-bank가 아니라 daon-bnak이에요. 글자 두 개가 바뀌었어요."},
    {t:"4번",s:[H,["pay.","warn"],["daon-bank.example","good"],P2("/receipt")],ok:1,v:"앞의 pay는 공식 주소 안의 한 칸이에요. 주인은 daon-bank.example이라 맞아요."}];
  // 2 단계: 자물쇠
  const SI=[
    {t:"공식 은행",s:[H,["daon-bank.example","good"]],lock:1,trust:1,v:"연결도 보호되고 주인도 믿을 만해요."},
    {t:"가짜 은행",s:[H,["daon-bnak.example","bad"]],lock:1,trust:0,v:"자물쇠가 있어도 가짜예요. 자물쇠는 연결이 보호된다는 뜻이에요."},
    {t:"동네 소식",s:[["http://","bad"],["town-news.example","dark"]],lock:2,trust:1,v:"주인은 괜찮아도 연결이 보호되지 않아요. 로그인이나 결제는 하지 않아요."},
    {t:"가짜, 보호 없음",s:[["http://","bad"],["daon-bnak.example","bad"]],lock:2,trust:0,v:"연결도 보호되지 않고 주인도 수상해요."}];
  // 3 단계: 확장자
  const FI=[["영수증.pdf.exe","exe","bad","맨 끝 .exe는 프로그램이에요. 앞의 .pdf는 이름의 일부일 뿐이에요. 실행하지 않아요."],["사진.jpg","jpg","green","그림 파일이에요. 보낸 곳을 아는 경우에만 열어요."],["자료.zip","zip","sun","여러 파일을 묶은 압축 파일이에요. 열기 전에 안에 무엇이 있는지 먼저 봐요."],["회의록.docx","docx","green","문서 파일이에요. ‘콘텐츠 사용’ 같은 단추를 눌러야 열린다면 멈춰요."]];
  const shown=(f,ex)=>ex?f[0]:f[0].replace(/\.(exe|jpg|zip|docx)$/,"");
  // 4 단계: 검색 결과
  const SR=[["광고","다온은행 앱 받기","dn-bank-app.example","광고 표시가 있고 주소가 공식 주소(daon-bank.example)와 달라요."],["검색 결과","다온은행 공식 안내","daon-bank.example","주소가 공식 주소와 같아요. 이 길이 맞아요."],["게시글","무료 설치 파일 공유","files-zone.example","누군가 올린 파일이에요. 공식 곳이 아니에요."]];
  // 5 단계: 와이파이
  const NET=["암호 없는 와이파이","암호 있는 와이파이","내 휴대폰 데이터"], WA=["뉴스 보기","메일·SNS 로그인","은행 송금"], risk=S=>[2,1,0][S.nw]*(S.wa+1);
  // 6 단계: 팝업
  const PP=[{t:"로봇 확인",h:"‘로봇이 아님’ 확인",l:["계속하려면","‘허용’을 눌러 주세요."],g:1,w:"로봇 확인에 허용은 필요 없어요. 누르면 알림 광고가 계속 올 수 있어요."},
    {t:"지도 앱",h:"지도 앱",l:["내 위치를","사용할까요?"],g:0,w:"길 찾기에 필요해요. ‘앱 사용 중에만’으로 좁히면 더 좋아요."},
    {t:"쿠폰 사이트",h:"쿠폰 사이트",l:["매일 알림을","받아 볼까요?"],g:1,w:"꼭 필요하지 않으면 막아요. 나중에 설정에서 켤 수 있어요."},
    {t:"화상 회의",h:"화상 회의",l:["카메라를","켤까요?"],g:0,w:"내가 회의를 시작했다면 필요해요. 끝나면 꺼졌는지 확인해요."}];
  // 7 단계: 앱 설치 전
  const AP=[{t:"손전등 앱",d:["처음 보는 곳","120회","연락처·문자·위치","2년 전"],c:[0,0,0,0],a:2,w:"손전등에 연락처·문자 권한은 필요 없어요. 개발사도 낯설어요."},
    {t:"은행 앱",d:["공식 안내와 같음","천만 회 이상","알림·카메라","지난주"],c:[1,1,1,1],a:0,w:"공식 개발사이고, 필요한 권한만 요청해요."},
    {t:"무료 게임",d:["개발사 있음","10만 회","마이크·연락처","한 달 전"],c:[1,1,0,1],a:1,w:"게임에 마이크·연락처는 필요 없어 보여요. 더 알아봐요."}], CK=["개발사","내려받은 수","권한","업데이트"], DC=["설치해요","더 알아봐요","설치하지 않아요"];
  const wrap=ART.sec3Card.wrap;
  return {id:"safeweb",title:"안전한 링크와 파일",sub:"주소와 파일 이름, 팝업과 앱을 읽고 누르기 전에 멈추는 습관을 길러요.",legend:"회사와 주소는 모두 지어낸 예시예요.",key:"주소 읽기 도메인 자물쇠 https 확장자 실행 파일 공공 와이파이 팝업 알림 앱 설치 출처",
    init:()=>({step:0,u:0,jd:-1,si:0,fi:0,ex:0,sr:-1,nw:0,wa:0,pp:0,pc:-1,ap:0,dc:-1}), enter:S=>{ S.jd=-1; S.sr=-1; S.pc=-1; S.dc=-1; }, changed:(S,k)=>{ if(k==="u") S.jd=-1; if(k==="pp") S.pc=-1; if(k==="ap") S.dc=-1; },
    goals:[["주소의 주인 읽기",0],["자물쇠의 뜻과 한계",1],["확장자로 파일 종류 알기",2],["공식 출처 찾기",3],["공공 와이파이에서 지킬 점",4],["팝업과 알림 허용",5],["설치 전 확인",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["공식 주소","daon-bank.example"],["이 주소",S.jd<0?"?":US[S.u].ok?"맞아요":"달라요",1]]; if(s===1) return [["연결 보호",SI[S.si].lock===1?"있어요":"없어요"],["주인",SI[S.si].trust?"믿을 만해요":"수상해요",1]];
      if(s===2) return [["끝 글자",S.ex?"보여요":"숨겨졌어요",1],["종류",S.ex?["프로그램","그림","압축","문서"][S.fi]:"알 수 없어요",0]]; if(s===3) return [["고른 곳",S.sr<0?"아직":SR[S.sr][0]],["공식",S.sr<0?"?":S.sr===1?"맞아요":"아니에요",1]];
      if(s===4){ const r=risk(S); return [["위험 점수",r+" / 6",1],["할 일",WA[S.wa]]]; } if(s===5) return [["내 선택",S.pc<0?"아직":["허용","차단"][S.pc]],["알맞은 선택",S.pc<0?"?":["허용","차단"][PP[S.pp].g],1]];
      const a=AP[S.ap], n=a.c.reduce((x,y)=>x+y,0); return [["통과한 확인",n+" / 4",1],["권한",a.d[2]]]; },
    steps:[
    {n:"주소 읽기",k:"직접 해보기",h:"주인은 오른쪽 이름이에요",
     b:`<p>주소에서 슬래시(/) 앞을 오른쪽부터 읽어요. 맨 끝 이름이 <b>주인</b>이에요. 앞에는 얼마든지 이름을 붙일 수 있어요.</p>`,
     c:S=>{ const u=US[S.u]; return ctl(picks("확인할 주소 (공식은 daon-bank.example)","u",US.map(x=>x.t),S.u)+picks("이 주소는?","jd",["믿어도 돼요","멈춰요"],S.jd))+`<p>${S.jd<0?"주소를 오른쪽부터 읽어 보세요.":(S.jd===1-u.ok?"<b>맞아요.</b> ":"<b>다시 봐요.</b> ")+u.v}</p>`; },
     r:`비슷한 글자로 바꾼 주소도 있어요. 자주 가는 곳은 주소창에 직접 쓰거나 즐겨찾기로 가요.`,
     scene:S=>{ const u=US[S.u], of=part("sec3Url","of",0,-90,{segs:[H,["daon-bank.example","good"]],lock:1}), t=part("sec3Url","tt",0,70,{segs:u.s,lock:1}); return {B:[of,t],L:[above(of,"공식 주소",{tone:"ok"}),under(t,"확인할 주소",{tone:S.jd<0?"mute":(S.jd===1-u.ok?"ok":"bad")})],W:[{...link(of,t),tone:"road"}]}; }},
    {n:"자물쇠",k:"직접 해보기",h:"자물쇠는 연결만 보증해요",
     b:`<p>주소창의 자물쇠는 <b>연결이 보호된다</b>는 뜻이에요. 사이트 주인이 정직하다는 뜻은 아니에요. 네 곳을 눌러 봐요.</p>`,
     c:S=>ctl(picks("사이트","si",SI.map(x=>x.t),S.si))+`<p>${SI[S.si].v}</p>`,
     r:`연결이 안전해지는 원리는 net 앱의 HTTPS에서 이어져요. 여기서는 “연결”과 “주인”이 별개라는 것만 기억해요.`,
     scene:S=>{ const s=SI[S.si], u=part("sec3Url","ur",0,-100,{segs:s.s,lock:s.lock}), k=part("safe","lk",-110,90,{m:s.lock===1?"green":"bad",icon:s.lock===1?"lock":"x"}), p=part("person","ow",110,90,{w:44,d:44,h:66,m:s.trust?"green":"bad"}); return {B:[u,k,p],L:[above(u,s.t,{tone:"mute"}),under(k,s.lock===1?"연결 보호됨":"연결 보호 없음",{tone:s.lock===1?"ok":"bad"}),under(p,s.trust?"주인 믿을 만함":"주인 수상함",{tone:s.trust?"ok":"bad"})]}; }},
    {n:"끝 글자",k:"직접 해보기",h:"파일 이름 끝을 먼저 봐요",
     b:`<p>파일 이름 끝의 <b>확장자</b>가 종류를 알려 줘요. 그런데 기기 설정에 따라 끝 글자가 <b>숨겨져</b> 있기도 해요.</p>`,
     c:S=>ctl(picks("파일 확장명","ex",["숨김","보임"],S.ex)+picks("살펴볼 파일","fi",FI.map(f=>shown(f,S.ex)),S.fi))+`<p>${S.ex?FI[S.fi][3]:"끝 글자가 숨겨져 있어서 무슨 파일인지 알기 어려워요. ‘보임’으로 바꿔 보세요."}</p>`,
     r:`운영체제 설정에서 확장명 표시를 켜 둘 수 있어요. 문서처럼 보이는데 프로그램이라면 열지 않아요.`,
     scene:S=>{ const B=FI.map((f,i)=>part("sec3File","fl"+i,-225+i*150,0,{ext:S.ex?f[1]:"",m:S.ex?f[2]:"steel"})); return {B,L:[...B.map((b,i)=>under(b,shown(FI[i],S.ex),{tone:i===S.fi?"sun":"mute"})),above(B[S.fi],"고른 파일",{tone:"sun"})]}; }},
    {n:"출처 확인",k:"직접 해보기",h:"검색 결과 맨 위가 공식은 아니에요",
     b:`<p>다온은행 앱을 받으려고 검색했어요. 결과 세 개 중 <b>어디를 누를까요?</b> 공식 주소는 daon-bank.example이에요.</p>`,
     c:S=>ctl(picks("누를 곳","sr",SR.map((r,i)=>`${i+1}번 ${r[0]}`),S.sr))+`<p>${S.sr<0?"주소가 공식과 같은지 비교해 보세요.":SR[S.sr][3]}</p>`,
     r:`광고는 검색 결과 맨 위에 올 수 있어요. 앱은 공식 상점의 안내나 공식 누리집에서 찾아가요.`,
     scene:S=>{ const B=SR.map((r,i)=>part("sec3Card","sr"+i,-210+i*210,0,{head:r[0],lines:[r[1],r[2]],m:S.sr===i?(i===1?"green":"bad"):"navy",hot:S.sr<0?[1]:[],ok:S.sr===i&&i===1?[1]:[],bad:S.sr===i&&i!==1?[1]:[]})); return {B,L:B.map((b,i)=>under(b,`${i+1}번`,{tone:"mute"}))}; }},
    {n:"공공 와이파이",k:"직접 해보기",h:"누구나 쓰는 와이파이에서는",legend:"점수는 설명을 위해 만든 예시예요.",
     b:`<p>카페 와이파이는 <b>같이 쓰는 사람</b>이 많아요. 이름만 같은 가짜도 있을 수 있어요.</p>`,
     c:S=>{ const r=risk(S); return ctl(picks("연결","nw",NET,S.nw)+picks("하려는 일","wa",WA,S.wa))+`<p>${r===0?"걱정이 적은 조합이에요.":r<=2?"조심하면 돼요. 자물쇠를 확인해요.":r<=4?"중요한 일은 미뤄요. 내 데이터가 안전해요.":"피해요. 은행 일은 내 데이터나 집에서 해요."}</p>`; },
     r:`VPN은 도움이 되지만 만능은 아니에요.`,
     scene:S=>{ const r=risk(S), me=part("laptop","me",-300,0,{w:96,d:72,h:74}), hub=part("hub","wf",-90,0,{w:86,d:80,h:30,m:S.nw===2?"green":"acc"}), g=part("globe","gl",170,0,{w:90,d:90,h:120}), rk=part("bar","rk",170,-150,{w:60,d:50,h:10+r*18,m:r>=5?"bad":r>=3?"sun":"green",grow:1}), fake=S.nw===0?[part("hub","fk",-90,-150,{w:86,d:80,h:30,m:"bad",st:"bad"})]:[]; return {B:[me,hub,g,rk,...fake],L:[under(me,"나"),under(hub,NET[S.nw],{tone:"mute"}),above(rk,`위험 ${r}점`,{tone:r>=5?"bad":r>=3?"sun":"ok"}),...(S.nw===0?[above(fake[0],"이름만 같은 가짜?",{tone:"sun"})]:[])],W:[link(me,hub),{...link(hub,g),flow:go2(1.4,r>=3?"bad":"sun")}]}; }},
    {n:"팝업과 알림",k:"직접 해보기",h:"허용은 신중하게 눌러요",
     b:`<p>사이트가 알림, 위치, 카메라를 물을 때가 있어요. <b>지금 꼭 필요한지</b> 생각하고 눌러요.</p>`,
     c:S=>{ const p=PP[S.pp], ok=S.pc===p.g; return ctl(picks("팝업","pp",PP.map(x=>x.t),S.pp)+picks("내 선택","pc",["허용","차단"],S.pc))+`<p>${S.pc<0?"허용할지 차단할지 골라 보세요.":(ok?"<b>좋아요.</b> ":"<b>다시 생각해요.</b> ")+p.w}</p>`; },
     r:`잘못 허용했어도 브라우저와 기기 설정에서 언제든 되돌릴 수 있어요.`,
     scene:S=>{ const p=PP[S.pp], ok=S.pc===p.g, me=part("laptop","me",-250,0,{w:96,d:72,h:74}), c=part("sec3Card","pop",60,0,{head:p.h,lines:p.l,btn:"허용 / 차단",m:S.pc<0?"navy":ok?"green":"bad"}); return {B:[me,c],L:[under(me,"나"),under(c,S.pc<0?"선택 중":ok?"좋은 선택":"아쉬운 선택",{tone:S.pc<0?"mute":ok?"ok":"bad"})],W:[{...link(me,c),arrow:1}]}; }},
    {n:"앱 설치 전",k:"직접 해보기",h:"설치 전에 네 가지를 봐요",legend:"앱과 개발사는 지어낸 예시예요.",
     b:`<p>설치 전에 <b>개발사, 내려받은 수, 권한, 업데이트</b>를 봐요.</p>`,
     c:S=>{ const a=AP[S.ap]; return ctl(picks("앱","ap",AP.map(x=>x.t),S.ap)+picks("결정","dc",DC,S.dc))+`<p>${CK.map((t,i)=>`${t} ${a.c[i]?"✓":"✗"}`).join(" · ")}</p><p>${S.dc<0?a.d.join(" · "):(S.dc===a.a?"<b>좋아요.</b> ":"<b>다시 생각해요.</b> ")+a.w}</p>`; },
     r:`권한은 설치 뒤에도 설정에서 바꿀 수 있어요.`,
     scene:S=>{ const a=AP[S.ap], ph=part("phone","ph",-290,0,{icon:"gear"}), B=CK.map((t,i)=>part("safe","ck"+i,-100+i*130,0,{m:a.c[i]?"green":"bad",icon:a.c[i]?"check":"x"})); return {B:[ph,...B],L:[under(ph,a.t,{tone:"sun"}),...B.map((b,i)=>under(b,CK[i],{tone:a.c[i]?"ok":"bad"}))]}; }}
    ]};
})();

const UPDATE=(()=>{
  // 2 단계: 늦을수록 위험
  const PR=[.005,.02,.05], PN=["느려요 (하루 0.5%)","보통 (하루 2%)","빨라요 (하루 5%)"], nap=(p,d)=>1-Math.pow(1-p,d);
  // 3 단계: 자동 업데이트 (12대를 60일 동안 지켜본 모형)
  const sim=memo(au=>{ const r=rng(5+au); return seq(12,()=>{ for(let d=1;d<=60;d++) if(r()<(au?.85:.04)) return d; return 60; }); });
  // 4 단계: 지원 끝
  const SUP=6, holes=a=>a>SUP?(a-SUP)*8:0, PL=["그대로 써요","중요한 일은 새 기기로","새 기기로 바꾸고 지워요"], PW=["알려진 틈이 계속 쌓여요. 은행과 메일에는 쓰지 않는 게 좋아요.","당장은 위험을 줄여요. 결국은 바꿔야 해요.","가장 안전해요. 쓰던 기기는 초기화해서 정리해요."];
  // 5 단계: 가짜 알림
  const NO=[{t:"웹 팝업",h:"웹 페이지 안 알림",l:["바이러스 5개 발견!","지금 업데이트하세요"],btn:"지금 설치",ok:0,w:"웹 페이지 안의 경고예요. 닫고, 업데이트는 기기 설정에서 직접 확인해요."},
    {t:"설정 앱",h:"설정 앱 (내가 연 화면)",l:["시스템 업데이트가","준비됐어요"],btn:"설치",ok:1,w:"내가 직접 연 설정 앱의 안내예요. 믿을 만해요."},
    {t:"문자",h:"문자 메시지",l:["보안 업데이트를 위해","링크를 눌러 주세요"],btn:"링크 열기",ok:0,w:"업데이트를 문자 링크로 안내하는 곳은 드물어요. 누르지 않아요."},
    {t:"메일",h:"메일",l:["브라우저가 오래됐어요.","설치 파일 받기"],btn:"받기",ok:0,w:"설치 파일을 메일로 보내라는 안내는 믿지 않아요. 브라우저 설정에서 확인해요."}];
  // 6 단계: 공식 곳
  const SRC=["공식 앱 상점","메신저로 받은 설치 파일","모르는 사이트의 ‘무료 프리미엄’"], CHKS=[3,0,0], SW=["개발자 등록과 심사를 거치고, 문제가 알려지면 상점이 내릴 수 있어요. 그래도 완벽하지는 않아서 후기와 권한도 함께 봐요.","누가 어떻게 만들었는지 확인할 곳이 없어요. 아는 사람이 보냈어도 믿을 근거는 못 돼요.","누군가 고친 파일일 수 있어요. 무료라는 말에 끌려 설치하지 않아요."];
  // 7 단계: 회사 기기 점검 (10대)
  const IV=[7,14,30,90], U10=(()=>{ const r=rng(8); return seq(10,()=>r()); })(), wait=S=>U10.map(u=>Math.max(1,Math.round(u*IV[S.iv])));
  return {id:"update",title:"업데이트가 막아 주는 것",sub:"알려진 틈을 고치는 조각이 왜 중요한지, 얼마나 빨리 붙여야 하는지 계산해 봐요.",legend:"숫자는 설명을 위해 만든 예시예요.",key:"업데이트 패치 보안 조각 자동 업데이트 지원 종료 가짜 알림 공식 상점 점검 주기",
    init:()=>({step:0,sp:1,wk:4,au:0,dy:7,yr:3,pl:0,np:0,vd:-1,sc:0,iv:1}), enter:S=>{ S.vd=-1; }, changed:(S,k)=>{ if(k==="np") S.vd=-1; },
    goals:[["알려진 틈과 고치는 조각",0],["늦을수록 커지는 위험",1],["자동 업데이트",2],["지원이 끝난 기기",3],["가짜 업데이트 알림",4],["공식 곳에서만 받기",5],["점검 주기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["틈","알려졌어요"],["조각","나왔어요",1]]; if(s===1) return [["지난 날",7*S.wk+"일"],["노려질 확률",pct(nap(PR[S.sp],7*S.wk)),1]];
      if(s===2){ const d=sim(S.au), n=d.filter(x=>x<=S.dy).length; return [["붙인 기기",n+" / 12",1],["평균 걸린 날",num(mean(d))+"일"]]; }
      if(s===3) return [["기기 나이",S.yr+"년"],["고치지 못한 틈",S.yr>SUP?holes(S.yr)+"개":"0개",1]]; if(s===4) return [["내 판단",S.vd<0?"아직":["믿어요","의심해요"][S.vd]],["알맞은 판단",S.vd<0?"?":["믿어요","의심해요"][NO[S.np].ok?0:1],1]];
      if(s===5) return [["확인 단계",CHKS[S.sc]+"개",1],["믿을 근거",S.sc?"없어요":"있어요"]];
      const w=wait(S); return [["평균 기다림",num(mean(w))+"일",1],["가장 오래",Math.max(...w)+"일"]]; },
    steps:[
    {n:"틈과 조각",k:"개념",h:"알려진 틈을 고치는 작은 조각",
     b:`<p>프로그램에는 실수로 생긴 <b>틈</b>이 있을 수 있어요. 틈이 알려지면 만든 곳이 고친 <b>업데이트 조각</b>을 내놓아요.</p><p>조각을 붙이지 않은 기기는 틈이 그대로예요.</p>`,
     r:`틈이 알려지면 나쁜 마음을 가진 사람도 그 소식을 봐요. 조각을 빨리 붙일수록 안전해요.`,
     scene:()=>{ const a=part("laptop","a",-260,0,{ui:"err",w:96,d:72,h:74}), p=part("pack","pt",-10,0,{w:60,d:46,h:34,m:"sun",text:"조각",fs:16}), b=part("laptop","b",240,0,{ui:"lock",w:96,d:72,h:74}); return {B:[a,p,b],L:[under(a,"틈이 있어요",{tone:"bad"}),above(p,"고친 조각",{tone:"sun"}),under(b,"붙였어요",{tone:"ok"})],W:[{...link(p,a),arrow:1,tone:"cut"},{...link(p,b),arrow:1,flow:go2(1.4,"sun")}]}; }},
    {n:"늦을수록",k:"직접 해보기",h:"조각을 안 붙이고 기다리면?",legend:"확률은 만든 예시예요. 계산은 1 − (1 − 하루 확률)^날수예요.",
     b:`<p>조각이 나온 뒤에도 붙이지 않았어요. 틈을 노리는 시도를 <b>하루에 마주칠 확률</b>이 있다고 하고, 날이 갈수록 어떻게 변하는지 봐요.</p>`,
     c:S=>ctl(picks("노리는 속도","sp",PN,S.sp)+range("조각을 붙이지 않은 기간","wk",S.wk,0,12,1,S.wk+"주","붙임","12주"))+`<p>${7*S.wk}일 동안 그대로 두면 노려질 확률은 <b>${pct(nap(PR[S.sp],7*S.wk))}</b>이에요. ${S.wk>=8?"한 번 노려질 만큼 오래 두었어요.":S.wk>=3?"하루하루는 작아도 쌓여요.":"아직은 작지만 계속 올라가요."}</p>`,
     r:`그래서 급한 조각은 알림을 받은 날 바로 붙여요. 하루 이틀의 차이가 큰 경우도 있어요.`,
     scene:S=>{ const v=seq(13,w=>nap(PR[S.sp],7*w)), B=chart(v,{sp:46,w:36,d:56,unit:190,id:"wk",tone:i=>i===S.wk?"sun":v[i]>.5?"bad":"acc"}); return {B,L:[above(B[S.wk],`${S.wk}주 · ${pct(v[S.wk])}`,{tone:"sun"}),under(B[0],"바로",{tone:"mute"}),under(B[12],"12주",{tone:"mute"})]}; }},
    {n:"자동으로",k:"직접 해보기",h:"밤마다 알아서 붙이면 어떨까요?",legend:"기기 12대를 모의실험한 값이에요. 확률은 예시예요.",
     b:`<p>손으로 하면 하루에 <b>4%</b>쯤 생각이 나고, 자동이면 밤마다 <b>85%</b>쯤 설치된다고 해 봐요. 기기 12대가 언제 붙이는지 볼게요.</p>`,
     c:S=>{ const d=sim(S.au), n=d.filter(x=>x<=S.dy).length; return ctl(picks("업데이트 방식","au",["생각날 때 내가","자동으로"],S.au)+range("며칠 뒤","dy",S.dy,0,30,1,S.dy+"일","0일","30일"))+`<p>${S.dy}일째에 <b>${n}대</b>가 붙였어요. 평균은 <b>${num(mean(d))}일</b>이에요. ${S.au?"저절로 붙으니 몇 날 안에 끝나요.":"잊는 기기가 남아 오래 열려 있어요."}</p>`; },
     r:`자동 업데이트는 충전 중이고 와이파이에 연결된 밤에 주로 돌아요. 켜 두기만 하면 돼요.`,
     scene:S=>{ const d=sim(S.au), B=d.map((x,i)=>{ const on=x<=S.dy; return part("phone","ph"+i,-165+(i%4)*110,-110+Math.floor(i/4)*110,{icon:on?"check":"x",c:on?"#3b8152":"var(--bad)",st:on?"ok":"bad"}); }); return {B,L:[{id:"t",x:0,y:-175,z:0,dy:-6,text:`붙인 기기 ${d.filter(x=>x<=S.dy).length} / 12`,tone:S.au?"ok":"sun"}]}; }},
    {n:"지원이 끝나면",k:"직접 해보기",h:"조각이 더는 오지 않아요",legend:"지원 기간 6년과 틈의 수는 만든 예시예요.",
     b:`<p>기기마다 보안 조각을 주는 기간이 있어요. 이 기간이 끝나면 새 틈이 알려져도 <b>고쳐 주지 않아요</b>. 기기 나이를 바꿔 봐요.</p>`,
     c:S=>ctl(range("기기 나이","yr",S.yr,0,10,1,S.yr+"년","새것","10년")+picks("지원이 끝난 기기라면","pl",PL,S.pl))+`<p>${S.yr<=SUP?"아직 조각을 받아요. 지원이 끝나는 때를 미리 알아 둬요.":`지원이 끝난 지 ${S.yr-SUP}년이에요. ${PW[S.pl]}`}</p>`,
     r:`지원 기간은 제품마다 달라요. 기기를 살 때 보안 조각을 몇 년 주는지 확인하면 좋아요.`,
     scene:S=>{ const ph=part("phone","ph",-290,0,{icon:S.yr>SUP?"x":"check",c:S.yr>SUP?"var(--bad)":"#3b8152",st:S.yr>SUP?"bad":S.yr>=SUP-1?"busy":"ok"}), B=chart(seq(11,holes),{sp:46,w:36,d:50,x:-110,unit:3.2,id:"hl",tone:i=>i===S.yr?"sun":holes(i)?"bad":"green"}); return {B:[ph,...B],L:[under(ph,`${S.yr}년 된 기기`),above(B[S.yr],holes(S.yr)?`틈 ${holes(S.yr)}개`:"조각 받음",{tone:holes(S.yr)?"bad":"ok"}),under(B[10],"10년",{tone:"mute"})]}; }},
    {n:"가짜 알림",k:"직접 해보기",h:"누른 곳에서 업데이트하지 않아요",
     b:`<p>“업데이트하세요!” 알림이 모두 진짜는 아니에요. 어디서 왔는지 보고 <b>믿을 만한지</b> 골라 보세요.</p>`,
     c:S=>{ const n=NO[S.np], right=n.ok?0:1; return ctl(picks("알림","np",NO.map(x=>x.t),S.np)+picks("이 알림은?","vd",["믿을 만해요","의심해요"],S.vd))+`<p>${S.vd<0?"출처를 보고 골라 보세요.":(S.vd===right?"<b>좋아요.</b> ":"<b>다시 생각해요.</b> ")+n.w}</p>`; },
     r:`알림이 와도 누르지 말고, 설정 앱을 내가 직접 열어 확인하는 습관이 가장 튼튼해요.`,
     scene:S=>{ const n=NO[S.np], right=n.ok?0:1, lp=part("laptop","me",-290,0,{w:96,d:72,h:74}), c=part("sec3Card","al",-30,0,{head:n.h,lines:n.l,btn:n.btn,m:S.vd<0?"navy":S.vd===right?"green":"bad"}), t=part("tower","tw",230,0,{icon:"shield",w:80,d:72,h:100,m:"green"}); return {B:[lp,c,t],L:[under(lp,"나"),under(c,"받은 알림",{tone:"mute"}),under(t,"설정 앱에서 직접 확인",{tone:"ok"})],W:[{...link(lp,t,{z:2,off:70}),flow:go2(1.6,"green")}]}; }},
    {n:"공식 곳에서",k:"직접 해보기",h:"앱은 어디서 받을까요?",
     b:`<p>앱이 내 기기까지 오는 길을 따라가 봐요. 공식 상점은 중간에 <b>확인하는 곳</b>이 있어요. 받는 곳을 골라 보세요.</p>`,
     c:S=>ctl(picks("받는 곳","sc",SRC,S.sc))+`<p>${SW[S.sc]}</p>`,
     r:`공식 상점에도 가끔 문제 있는 앱이 올라와요. 그래서 후기와 권한 확인은 계속 필요해요.`,
     scene:S=>{ const ok=S.sc===0, d=ok?part("laptop","dv",-300,0,{w:84,d:64,h:66}):part("person","dv",-300,0,{w:44,d:44,h:66,m:"bad"}), h=part("hub","rv",-100,0,{w:80,d:72,h:30,icon:"shield",st:ok?"ok":"off"}), t=part("tower","st",100,0,{w:76,d:68,h:100,icon:"check",st:ok?"ok":"off"}), p=part("phone","me",290,0,{icon:"gear"}); return {B:[d,h,t,p],L:[under(d,ok?"개발자":"누군가",{tone:ok?"mute":"bad"}),under(h,ok?"심사":"심사 없음",{tone:ok?"ok":"mute"}),under(t,ok?"상점":"상점 없음",{tone:ok?"ok":"mute"}),under(p,"내 기기")],W:ok?[{...link(d,h),flow:go2(1.2,"green")},{...link(h,t),flow:go2(1.2,"green")},{...link(t,p),flow:go2(1.2,"green")}]:[{...link(d,p,{off:100}),tone:"bad",flow:go2(2,"bad")}]}; }},
    {n:"점검 주기",k:"직접 해보기",h:"회사 기기는 얼마마다 볼까요?",legend:"기기 10대를 모의실험한 값이에요.",
     b:`<p>가게나 회사에는 기기가 여러 대예요. 조각이 나온 뒤 <b>얼마 만에</b> 모두 붙이는지는 점검 주기에 달려 있어요.</p>`,
     c:S=>{ const w=wait(S); return ctl(picks("점검 주기","iv",["매주","2주마다","매달","석 달마다"],S.iv))+`<p>평균 <b>${num(mean(w))}일</b>, 가장 늦은 기기는 <b>${Math.max(...w)}일</b> 뒤에 붙어요. ${S.iv>=2?"급한 조각은 주기를 기다리지 말고 바로 붙여요.":"자주 보면 열려 있는 날이 줄어요."}</p>`; },
     r:`기기 목록과 마지막 점검일을 표 하나로 관리하면 빠진 기기를 바로 찾을 수 있어요.`,
     scene:S=>{ const w=wait(S), B=w.map((x,i)=>part("laptop","dv"+i,-240+(i%5)*120,-70+Math.floor(i/5)*140,{w:84,d:64,h:66,ui:x<=7?"lock":x<=30?"wait":"err"})); return {B,L:B.map((b,i)=>under(b,w[i]+"일",{tone:w[i]<=7?"ok":w[i]<=30?"sun":"bad"}))}; }}
    ]};
})();

const INCIDENT=(()=>{
  const wrap=ART.sec3Card.wrap;
  // 2 단계: 큰 순서
  const ST=["멈추고 숨 고르기","비밀번호 바꾸기","수상한 활동 살피기","도움 요청하고 알리기","적고 정리하기"], SN=["멈추기","막기","살피기","알리기","정리"], WHY=["서두르면 실수가 늘어요. 숨을 고르고 사실만 봐요.","열려 있는 문을 먼저 닫아요. 깨끗한 기기에서 해요.","어디까지 번졌는지 알아야 다음 일을 정해요.","혼자 끌어안지 않아요. 도움을 받을 수 있어요.","같은 일이 덜 생기게 습관을 고쳐요."], PERM=[3,0,4,2,1];
  // 3 단계: 계정 순서
  const ACC=[["메일",9],["은행·결제",8],["쇼핑",5],["SNS",4],["게임",1]], AP=[3,1,4,0,2], AW=["메일은 다른 계정의 비밀번호 재설정이 오는 곳이라 가장 먼저 지켜요.","돈이 오가는 곳이라 바로 다음이에요.","저장된 카드와 주소가 있어요.","내 이름으로 가짜 메시지가 퍼질 수 있어요.","피해가 가장 작은 곳이에요."], MIN=5;
  const cost=o=>o.reduce((a,i,k)=>a+ACC[i][1]*MIN*(k+1),0), BEST=cost([0,1,2,3,4]);
  // 4 단계: 기기 점검
  const DL=["보안 검사","낯선 앱 지우기","업데이트","다른 기기 로그아웃","친구에게 알리기"], DV=DL, cnt=m=>[0,1,2,3,4].filter(i=>m>>i&1).length;
  // 5 단계: 기록
  const RC=["알게 된 시각","화면 사진","입력한 정보","잃은 금액","상대 번호·주소","한 조치"], RN=["시각","화면","입력","금액","상대","조치"], QA=[["언제 알았나요?",[0]],["무엇을 눌렀나요?",[1]],["어떤 정보를 넣었나요?",[2,1]],["피해 금액은?",[3]],["상대는 누구인가요?",[4,1]],["그 뒤 무엇을 했나요?",[5]]], ans=m=>QA.filter(q=>q[1].some(i=>m>>i&1)).length;
  // 6 단계: 알릴 곳
  const CS=["학교·회사 기기","카드나 계좌","서비스 계정","개인정보"], TG=[[["담당자","shield"],["서비스 고객센터","gear"],["가까운 사람","chat"]],[["카드사·은행","lock"],["경찰","shield"],["서비스 고객센터","gear"]],[["서비스 고객센터","gear"],["가까운 사람","chat"],["카드사·은행","lock"]],[["서비스 고객센터","gear"],["KISA 118","bell"],["가까운 사람","chat"]]],
    TW=["학교나 회사 기기라면 담당 선생님이나 보안 담당자에게 먼저 알려요. 혼자 고치다 기록이 사라질 수 있어요.","카드사나 은행에 바로 알려 카드 정지나 지급정지를 요청하고, 이어서 경찰에 신고할 수 있어요.","서비스의 계정 복구 안내를 따라 해요. 결제 정보가 저장돼 있었다면 카드사에도 알려요.","해당 서비스에 알리고, 한국인터넷진흥원(KISA) 118에서 상담받을 수 있어요."];
  // 7 단계: 습관
  const HB=["두 번째 확인 켜기","계정마다 다른 비밀번호","자동 업데이트 켜기","확인 전화 습관"], HF=[.35,.5,.6,.45], chance=m=>Math.round(100*HF.reduce((a,f,i)=>a*(m>>i&1?f:1),1));
  return {id:"incident",title:"당했다면 첫 한 시간",sub:"당황하지 않고 순서대로 피해를 줄이고 기록하고 알리는 연습을 해요.",legend:"상황과 숫자는 설명을 위해 만든 예시예요.",key:"사고 대응 피해 줄이기 비밀번호 변경 두 번째 확인 기기 점검 기록 신고 지급정지 정리",
    init:()=>({step:0,o:[],miss:0,hint:"",ac:[],dv:0,rc:0,cs:0,hb:0}), enter:S=>{ S.o=[]; S.miss=0; S.hint=""; S.ac=[]; S.dv=0; S.rc=0; S.hb=0; },
    acts:{tap:(S,t)=>{ const i=+t; if(S.o.includes(i)) return; if(i===S.o.length){ S.o=[...S.o,i]; S.hint=""; } else { S.miss++; S.hint=`아직 이르거나 순서가 달라요. 먼저 ‘${ST[S.o.length]}’.`; } },
      pick:(S,t)=>{ const i=+t; if(!S.ac.includes(i)) S.ac=[...S.ac,i]; }, dev:(S,t)=>{ S.dv^=1<<+t; }, rec:(S,t)=>{ S.rc^=1<<+t; }, hab:(S,t)=>{ S.hb^=1<<+t; }},
    goals:[["첫 한 시간의 큰 그림",0],["피해를 줄이는 순서",1],["비밀번호와 두 번째 확인",2],["기기 점검과 연락처",3],["기록 남기기",4],["알려야 할 곳",5],["다시 없게 정리",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["첫 한 시간","멈추기→막기→살피기"],["그다음","알리기→정리",1]]; if(s===1) return [["맞춘 순서",S.o.length+" / 5",1],["틀린 시도",S.miss+"번"]];
      if(s===2) return [["바꾼 계정",S.ac.length+" / 5",1],["노출 점수",S.ac.length===5?String(cost(S.ac)):"–"]]; if(s===3) return [["마친 점검",cnt(S.dv)+" / 5",1]];
      if(s===4) return [["적어 둔 것",cnt(S.rc)+" / 6"],["답할 수 있는 질문",ans(S.rc)+" / 6",1]]; if(s===5) return [["먼저 알릴 곳",TG[S.cs][0][0],1]];
      return [["다시 생길 가능성",chance(S.hb)+"%",1],["켠 습관",cnt(S.hb)+"개"]]; },
    steps:[
    {n:"한 시간 지도",k:"개념",h:"첫 한 시간의 큰 그림",legend:"시간 배분은 설명을 위해 만든 예시예요.",
     b:`<p>당했다고 느끼면 머리가 하얘져요. 그래서 미리 <b>큰 그림</b>을 알아 둬요. 멈추고, 막고, 살피고, 알리고, 정리해요.</p>`,
     r:`시간 배분은 정해진 규칙이 아니라 예시예요. 중요한 건 순서예요. 막는 일이 늦을수록 피해가 커져요.`,
     scene:()=>{ const mins=[5,15,15,15,10], ck=part("clock","ck",-320,0,{t:.99}), B=mins.map((m,i)=>part("bar","mp"+i,-160+i*120,0,{w:70,d:56,h:m*6,m:["steel","bad","sun","acc","green"][i],grow:1,delay:i*60})); return {B:[ck,...B],L:[under(ck,"60분"),...B.flatMap((b,i)=>[above(b,SN[i],{tone:"mute"}),under(b,`${mins[i]}분`,{tone:"mute"})])]}; }},
    {n:"순서 맞추기",k:"직접 해보기",h:"피해를 줄이는 큰 순서",
     b:`<p>가짜 사이트에 비밀번호를 넣은 걸 알았어요. 다섯 가지를 <b>순서대로</b> 눌러 보세요. 틀리면 힌트가 나와요.</p>`,
     c:S=>ctl(`<div class="lb">먼저 할 일부터 눌러요</div><div class="picks">${PERM.map(i=>`<button type="button" data-run="tap" data-text="${i}" aria-pressed="${S.o.includes(i)}">${ST[i]}</button>`).join("")}</div>`)+`<p>${S.hint||(S.o.length===5?"<b>순서를 모두 맞췄어요.</b> "+WHY[4]:S.o.length?WHY[S.o.length-1]:"첫 번째로 할 일을 눌러 보세요.")}</p>`,
     r:`막기를 살피기보다 먼저 하는 이유는, 문이 열려 있는 동안 더 많이 잃기 때문이에요.`,
     scene:S=>{ const B=SN.map((t,i)=>part("safe","sf"+i,-260+i*130,0,{m:S.o.includes(i)?"green":"steel",icon:S.o.includes(i)?"check":"lock"})); return {B,L:B.map((b,i)=>under(b,SN[i],{tone:S.o.includes(i)?"ok":"mute"}))}; }},
    {n:"계정 순서",k:"직접 해보기",h:"같은 비밀번호를 쓴 계정부터",legend:"점수는 피해 크기 × 걸린 시간으로 만든 예시예요.",
     b:`<p>새어 나간 비밀번호를 다섯 곳에 똑같이 썼어요. 한 곳 바꾸는 데 <b>5분</b>이 걸려요. 어떤 순서로 바꿀까요? 바꾸면서 두 번째 확인도 켜요.</p>`,
     c:S=>{ const d=S.ac.length===5, my=cost(S.ac); return ctl(`<div class="lb">바꿀 계정을 순서대로 눌러요</div><div class="picks">${AP.map(i=>`<button type="button" data-run="pick" data-text="${i}" aria-pressed="${S.ac.includes(i)}">${ACC[i][0]}</button>`).join("")}</div>`)+`<p>${d?(my===BEST?`<b>가장 좋은 순서예요.</b> 점수 ${my}점이에요.`:`노출 점수 <b>${my}점</b>이에요. 가장 좋은 순서는 ${BEST}점이에요.`):S.ac.length?AW[S.ac.at(-1)]:"가장 먼저 지킬 곳을 눌러 보세요."}</p>`; },
     r:`계정마다 비밀번호를 다르게 쓰고 있었다면 이 문제가 처음부터 작아져요. 1장 ‘비밀번호 관리하기’가 이어져요.`,
     scene:S=>{ const B=ACC.map((a,i)=>part("bar","ac"+i,-260+i*130,0,{w:70,d:56,h:a[1]*14,m:S.ac.includes(i)?"green":"bad",grow:1})); return {B,L:B.flatMap((b,i)=>[above(b,ACC[i][0],{tone:S.ac.includes(i)?"ok":"mute"}),...(S.ac.includes(i)?[under(b,`${S.ac.indexOf(i)+1}번째`,{tone:"ok"})]:[])])}; }},
    {n:"기기 점검",k:"직접 해보기",h:"기기와 연락처도 살펴요",
     b:`<p>비밀번호만 바꾸면 끝이 아니에요. 기기에 <b>낯선 것</b>이 남았는지 보고, 가까운 사람에게도 알려요. 마친 일을 눌러 보세요.</p>`,
     c:S=>ctl(`<div class="lb">마친 일</div><div class="picks">${DV.map((t,i)=>`<button type="button" data-run="dev" data-text="${i}" aria-pressed="${!!(S.dv>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>${cnt(S.dv)} / 5 마쳤어요. ${S.dv>>4&1?"연락처에게 미리 알리면 내 이름의 가짜 메시지에 덜 속아요.":"가까운 사람에게도 알려 두면 좋아요."}</p>`,
     r:`기기가 이상하다고 느끼면 인터넷 연결을 끊고 보안 담당자나 서비스센터와 상의해요.`,
     scene:S=>{ const n=cnt(S.dv), lp=part("laptop","me",-250,0,{w:96,d:72,h:74,ui:n>=5?"lock":n>=2?"web":"err"}), c=part("sec3Card","dv",60,0,{head:"점검표",lines:DL,h:140,m:"acc",ok:[0,1,2,3,4].filter(i=>S.dv>>i&1)}); return {B:[lp,c],L:[under(lp,n>=5?"안심해도 돼요":"점검 중",{tone:n>=5?"ok":"sun"}),under(c,`${n} / 5`,{tone:"mute"})],W:[{...link(lp,c),arrow:1}]}; }},
    {n:"기록 남기기",k:"직접 해보기",h:"신고할 때 물을 것을 미리 적어요",
     b:`<p>알리는 곳에서는 <b>여섯 가지를 물어요</b>. 기억이 흐려지기 전에 적어 둘 것을 골라 보세요.</p>`,
     c:S=>{ const a=ans(S.rc); return ctl(`<div class="lb">적어 둘 것</div><div class="picks">${RC.map((t,i)=>`<button type="button" data-run="rec" data-text="${i}" aria-pressed="${!!(S.rc>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>질문 6개 중 <b>${a}개</b>에 바로 답할 수 있어요. ${a<6?`아직 ‘${QA.find(q=>!q[1].some(i=>S.rc>>i&1))[0]}’에 답할 기록이 없어요.`:"신고할 때 큰 도움이 돼요."}</p>`; },
     r:`화면 사진은 여러 질문에 한꺼번에 답이 돼요. 사진을 찍을 때는 시각이 함께 보이면 더 좋아요.`,
     scene:S=>{ const B=RC.map((t,i)=>part("doc","rc"+i,-190+(i%3)*190,-70+Math.floor(i/3)*150,{w:54,d:16,h:76,m:S.rc>>i&1?"green":"white"})); return {B,L:B.map((b,i)=>under(b,RN[i],{tone:S.rc>>i&1?"ok":"mute"}))}; }},
    {n:"알려야 할 곳",k:"직접 해보기",h:"일에 따라 알릴 곳이 달라요",
     b:`<p>한 군데만 알리고 끝내면 빠지는 곳이 생겨요. 상황을 고르면 <b>알릴 곳과 순서</b>가 나와요.</p>`,
     c:S=>ctl(picks("어떤 일인가요?","cs",CS,S.cs))+`<p>${TW[S.cs]}</p>`,
     r:`기관 이름과 번호는 바뀔 수 있어요. 지금 알려 줘야 할 곳은 한국인터넷진흥원과 경찰 누리집에서도 확인할 수 있어요.`,
     scene:S=>{ const me=part("person","me",-300,0,{w:44,d:44,h:66}), T=TG[S.cs].map((t,i)=>part("tower","tg"+i,-90+i*180,0,{icon:t[1],w:76,d:68,h:100,m:i===0?"green":i===1?"sun":"white"})); return {B:[me,...T],L:[under(me,"나"),...T.map((b,i)=>under(b,TG[S.cs][i][0],{tone:i===0?"ok":i===1?"sun":"mute"})),...T.map((b,i)=>above(b,["먼저","그다음","나중에"][i],{tone:i===0?"ok":i===1?"sun":"mute"}))],W:[link(me,T[0]),link(T[0],T[1]),link(T[1],T[2])].map((w,i)=>({...w,flow:go2(1.5,["green","sun","acc"][i])}))}; }},
    {n:"다시 없게",k:"직접 해보기",h:"같은 일이 덜 생기게 습관을 고쳐요",legend:"퍼센트는 설명을 위해 만든 예시예요. 습관마다 줄어드는 정도를 곱해서 계산했어요.",
     b:`<p>일이 끝나면 <b>왜 일어났는지</b> 한 줄 적고 습관을 고쳐요. 습관을 눌러 같은 일이 생길 가능성이 얼마나 줄어드는지 봐요.</p>`,
     c:S=>ctl(`<div class="lb">새로 들일 습관</div><div class="picks">${HB.map((t,i)=>`<button type="button" data-run="hab" data-text="${i}" aria-pressed="${!!(S.hb>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>같은 일이 다시 생길 가능성은 <b>${chance(S.hb)}%</b>예요. ${cnt(S.hb)===4?"겹겹이 쌓으면 한 곳이 뚫려도 덜 다쳐요.":"하나씩 더 켜 보세요."}</p>`,
     r:`완벽한 방법은 없어요. 습관을 몇 겹 쌓아 두면 사고가 나도 작게 끝나요. 이 이야기는 4장에서 이어져요.`,
     scene:S=>{ const c=chance(S.hb), b=part("bar","ch",0,-100,{w:80,d:60,h:Math.max(6,c*1.5),m:c>60?"bad":c>20?"sun":"green",grow:1}), B=HB.map((t,i)=>part("safe","hb"+i,-195+i*130,100,{m:S.hb>>i&1?"green":"steel",icon:S.hb>>i&1?"check":"lock"})); return {B:[b,...B],L:[above(b,`가능성 ${c}%`,{tone:c>60?"bad":c>20?"sun":"ok"}),...B.map((x,i)=>under(x,["두 번째 확인","다른 비밀번호","자동 업데이트","확인 전화"][i],{tone:S.hb>>i&1?"ok":"mute"}))]}; }}
    ]};
})();
