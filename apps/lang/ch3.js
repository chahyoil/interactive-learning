"use strict";
/* ═════════ 3장 실행 중인 프로그램 ═════════
   공용 부품: lang3Frame(호출 층), lang3Code(명령판), lang3Env(환경 칸) */
{
  const darkM=o=>o.st!=="off"&&["acc","bad","violet","navy",undefined].includes(o.m);
  ART.lang3Frame=(w,d,h,o)=>{
    const m=mat(o,"acc"), st=o.st||"ok", dk=darkM(o), ink=dk?"#fff":"#1c2940";
    let s=cube(0,0,0,w,d,h,m)+onT(7,7,w-14,d-14,h,"rgba(255,255,255,.16)")+onT(10,d*.18,w*.1,d*.64,h,"rgba(15,24,42,.18)");
    s+=onF(w*.05,h*.28,w*.045,h*.44,d,LED[st],st!=="off"?'class="n led l0"':NOL);
    s+=onF(w*.12,h*.14,w*.82,h*.72,d,dk?"rgba(10,18,34,.22)":"rgba(255,255,255,.3)",'class="k"');
    if(o.label) s+=word(o.label,"F",w*.53,d,h*.5,o.fs||15,ink,o.mono);
    if(o.topTxt) s+=word(o.topTxt,"T",w*.54,d*.5,h,o.tfs||12,ink,o.mono);
    s+=onR(d*.12,h*.18,d*.76,h*.64,w,"rgba(10,18,34,.24)",'class="k"');
    if(o.tag) s+=word(o.tag,"R",w,d*.5,h*.5,11.5,"#fff",1);
    else if(o.icon) s+=ico(o.icon,"R",w,d*.5,h*.5,Math.min(d,h)*.55,"#fff",2.2);
    return s;
  };
  SIZE.lang3Frame=[156,86,42];

  ART.lang3Code=(w,d,h,o)=>{
    const rows=o.rows||[], n=Math.max(1,rows.length), Y=d*.78;
    let s=cube(w*.12,0,0,w*.76,d,8,MAT.steel)+cube(0,d*.22,8,w,d*.56,h-8,MAT.navy)+onF(w*.04,13,w*.92,h-19,Y,"#141d31");
    const rh=(h-25)/n;
    rows.forEach((txt,i)=>{
      const rz=16+(n-1-i)*rh, on=i===o.now, dm=o.dim&&o.dim.includes(i);
      const bg=on?(o.err?"#b4412f":o.hit?"#4ea066":"#eeb04a"):dm?"#1a243b":"#243250";
      const fg=on?(o.err||o.hit?"#fff":"#1c2940"):dm?"#6b7a94":"#eef4fc";
      s+=onF(w*.07,rz+1,w*.86,Math.max(4,rh-3),Y,bg,'class="k"');
      if(on) s+=onF(w*.045,rz+rh*.28,w*.02,rh*.44,Y,"#fff");
      s+=word(txt,"F",w*.5,Y,rz+rh*.5,o.fs||12,fg,1);
    });
    return s;
  };
  SIZE.lang3Code=[184,34,158];

  ART.lang3Env=(w,d,h,o)=>{
    const m=mat(o,"sun"), st=o.st||"ok", r=Math.min(w,d)*.43, cx=w/2, cy=d/2, dk=darkM(o), ink=dk?"#fff":"#1c2940";
    let s=cube(6,6,0,w-12,d-12,10,MAT.steel)+cyl(cx,cy,10,r,h-16,m)+disc(cx,cy,h-6,r*.78,"rgba(255,255,255,.26)",NOL);
    const [a,b]=P(cx,cy,10), k=r*RX;
    s+=`<circle class="n led l0" cx="${(a-k*.46).toFixed(1)}" cy="${(b-(h-16)*.45+r*RY*.9).toFixed(1)}" r="3.2" style="fill:${LED[st]}"/>`;
    if(o.icon&&!o.label) s+=ico(o.icon,"S",cx,cy,h-6,r*.72,ink,2.2);
    if(o.label) s+=word(o.label,"S",cx,cy,o.sub?h+2:h-6,o.fs||15,ink,1);
    if(o.sub) s+=word(o.sub,"S",cx,cy,h-16,11.5,ink,0);
    return s;
  };
  SIZE.lang3Env=[118,96,68];
}

/* ───────── 기존 calls 레슨에 2단계 이어 붙이기 (총 8단계) ───────── */
{
  const CODE=["1 main 시작","2 a = 두배(3)","3 출력 a","4 b = 두배(5)","5 출력 b"];
  const LINES=[{ln:2,arg:3,ans:6,next:"3줄"},{ln:4,arg:5,ans:10,next:"5줄"}];
  const chain=qty=>{
    const p=qty*1000, tx=p/10, tot=p+tx;
    return [
      {ev:"시작",run:"main",val:"개수 "+qty,fs:[["main","대기",""]]},
      {ev:"주문 호출",run:"주문",val:"넘김 "+qty,fs:[["main","대기",""],["주문("+qty+")","↩1줄",""]]},
      {ev:"가격 호출",run:"가격",val:"넘김 "+qty,fs:[["main","대기",""],["주문("+qty+")","↩1줄",""],["가격("+qty+")","↩2줄",""]]},
      {ev:"세금 호출",run:"세금",val:"넘김 "+num(p),fs:[["main","대기",""],["주문("+qty+")","↩1줄",""],["가격("+qty+")","↩2줄",""],["세금("+num(p)+")","↩3줄",""]]},
      {ev:"세금 반환",run:"가격",val:"반환 "+num(tx),fs:[["main","대기",""],["주문("+qty+")","↩1줄",""],["가격("+qty+")","+"+num(tx),""]],ret:tx},
      {ev:"가격 반환",run:"주문",val:"반환 "+num(tot),fs:[["main","대기",""],["주문("+qty+")","="+num(tot),""]],ret:tot},
      {ev:"주문 완료",run:"main",val:"합계 "+num(tot),fs:[["main","완료",""]],ret:tot}
    ];
  };
  more(KEEP["calls"],{
    init:{cLine:0,cPhase:1,cQty:2,cStep:0},
    acts:{
      cNext:S=>{ S.cStep=(S.cStep+1)%7; return S.cStep<6; },
      cRst:S=>{ S.cStep=0; }
    },
    goals:[["돌아갈 자리 적어 두기",0],["값 넘기고 돌려받기",1]],
    steps:[
      {n:"돌아갈 자리",k:"직접 해보기",h:"끝나면 어디로 돌아갈까요?",
       legend:"작은 설명용 언어예요. 한 층이 호출 한 번이에요.",
       b:`<p>같은 함수를 여러 줄에서 불러요. 끝나고 돌아갈 줄인 <b>복귀 주소</b>를 층에 적어 둬요.</p>`,
       c:S=>{ const info=LINES[S.cLine];
         return ctl(picks("어느 줄에서 부를까요?","cLine",["2줄: 두배(3)","4줄: 두배(5)"],S.cLine)+picks("진행 상태","cPhase",["부르기 전","실행 중","돌아온 뒤"],S.cPhase))+
         `<p>${[
           `${info.ln}줄에서 <b>두배(${info.arg})</b>를 부를 차례예요.`,
           `층에 <b>↩${info.next}</b>을 적어 두어 끝난 뒤 바로 돌아가요.`,
           `<b>${info.ans}</b>을 돌려주고 층이 사라져 ${info.next}을 실행해요.`
         ][S.cPhase]}</p>`; },
       r:`책에 책갈피를 꽂아 두는 것과 같아요. 그래야 부른 줄로 정확히 돌아와요.`,
       hud:S=>{ const info=LINES[S.cLine]; return [["호출한 줄",info.ln+"줄",0],["돌아갈 자리",S.cPhase===1?info.next:"-",1],["돌려받은 값",S.cPhase===2?info.ans:"대기",S.cPhase===2?1:0]]; },
       scene:S=>{
         const info=LINES[S.cLine], nowRow=S.cPhase===0?info.ln-1:S.cPhase===1?info.ln-1:info.ln;
         const cd=part("lang3Code","cd",-190,0,{rows:CODE,now:nowRow,hit:S.cPhase===2?1:0});
         const base=part("pad","sbase",60,10,{w:176,d:108,h:12,m:"navy"});
         const f0=part("lang3Frame","cf0",60,10,{z:12,m:S.cPhase===1?"acc":"sun",label:"main",tag:"실행"});
         const B=[cd,base,f0], L=[under(cd,"실행할 코드"),under(base,"호출 스택")], W=[];
         if(S.cPhase===1){
           const f1=part("lang3Frame","cf1",60,10,{z:56,m:"sun",label:`두배(x=${info.arg})`,tag:"↩"+info.next,mono:1});
           B.push(f1); L.push(above(f1,`돌아갈 곳: ${info.next}`,{tone:"sun"}));
           W.push({...link(cd,f1,{z:40}),flow:go2(1.4,"sun",2)});
         }else if(S.cPhase===2){
           const rv=part("pack","cret",250,10,{w:64,d:54,h:44,m:"green",text:String(info.ans),fs:19});
           B.push(rv); L.push(above(rv,"돌려받은 값",{tone:"ok"}));
           W.push({...link(f0,rv,{back:1,z:24}),flow:go2(1.4,"green",2)});
         }else{
           W.push({...link(cd,f0,{z:24}),arrow:1});
         }
         return {B,L,W,V:[[-260,0,170],[270,0,130]]};
       }},
      {n:"호출 깊이",k:"직접 해보기",h:"함수가 다른 함수를 잇달아 불러요",
       legend:"설명용 작은 언어의 계산이에요. 세금은 가격의 10%로 계산해요.",
       b:`<p><b>main → 주문 → 가격 → 세금</b> 순으로 불러요. 부를수록 층이 높아지고, 답을 돌려줄 때마다 한 층씩 낮아져요.</p>`,
       c:S=>{ const st=chain(S.cQty)[S.cStep], max=6;
         return ctl(range("주문 개수","cQty",S.cQty,1,4,1,S.cQty+"개","1개","4개")+GAP+'<div style="display:flex;gap:6px">'+act("cNext",S.cStep===max?"처음으로":"다음 단계")+playBtn("cNext","재생",800,1)+'</div>')+
         `<p>${st.ret!=null?`<b>${st.ev}</b>: ${num(st.ret)}원을 아래 층으로 넘겼어요.`:`<b>${st.ev}</b>: ${st.val}을 싣고 새 층을 쌓았어요.`} 지금 깊이는 <b>${st.fs.length}층</b>이에요.</p>`; },
       r:`가장 깊은 지점의 층 수가 최대 깊이예요. 여기서는 세금까지 들어갔을 때 4층이 가장 깊어요.`,
       hud:S=>{ const st=chain(S.cQty)[S.cStep]; return [["쌓인 층",st.fs.length+"층",1],["실행 중",st.run,0],["오간 값",st.val,1]]; },
       scene:S=>{
         const st=chain(S.cQty)[S.cStep], base=part("pad","sbase",-90,10,{w:180,d:112,h:12,m:"navy"});
         const fs=st.fs.map(([lb,tg],i)=>part("lang3Frame","mf"+i,-90,10,{z:12+i*44,m:i===st.fs.length-1?(st.ret!=null?"green":"sun"):"acc",label:lb,tag:tg,mono:1,fs:14}));
         const box=part("pack","cval",180,10,{w:92,d:70,h:52,m:st.ret!=null?"green":"sun",text:st.ret!=null?num(st.ret):String(S.cQty*1000>0&&S.cStep===3?num(S.cQty*1000):S.cQty),fs:17});
         const top=fs.at(-1);
         return {
           B:[base,...fs,box],
           L:[under(base,"호출 스택 (최대 4층)"),above(top,`지금: ${st.run} (${st.fs.length}층)`,{tone:st.ret!=null?"ok":"sun"}),under(box,st.ret!=null?"돌려준 값":"넘긴 값",{tone:st.ret!=null?"ok":"mute"})],
           W:[{...link(top,box,{z:24,back:st.ret!=null}),flow:go2(1.3,st.ret!=null?"green":"sun",2)}],
           V:[[-160,0,220],[230,0,100]]
         };
       }}
    ]
  });
}

/* ───────── 새 레슨 1: CTRL (고르고 되풀이하기, 7단계) ───────── */
const CTRL=(()=>{
  const S0_CODE=["1 x = 5","2 x>3 아니면 5로","3 출력 큼","4 6줄로 점프","5 출력 작음","6 끝"];
  const S1_CODE=["1 점수 입력","2 5 이상인가?","3 [참] 합격","4 6줄로 점프","5 [거짓] 다시","6 끝"];
  const S2_CODE=["1 합=0, i=1","2 i>3이면 6으로","3 합 = 합 + i","4 i = i + 1","5 2줄로 점프","6 끝 (합)"];
  const LOOP_TRACE=(()=>{
    const out=[]; let sum=0, i=1, pc=0;
    const push=(ev,jump=0)=>out.push({pc,sum,i,ev,jump});
    push("준비: 합=0, i=1");
    while(out.length<20){
      pc=1; push(i>3?`i=${i}>3 참! 6줄로`:"i="+i+"≤3 계속",i>3?1:0);
      if(i>3){ pc=5; push("반복 끝! 합="+sum); break; }
      pc=2; sum+=i; push("합에 "+i+" 더해 "+sum);
      pc=3; i+=1; push("i를 "+i+"로 올림");
      pc=4; push("2줄로 뒤로 점프!",2);
    }
    return out;
  })();
  const ARR=[4,7,2,9,5,8], TARGETS=[7,9,8,3];
  const search=(ti,brk)=>{
    const t=TARGETS[ti], idx=ARR.indexOf(t);
    const seen=brk&&idx>=0?idx+1:ARR.length;
    return {t,idx,seen,saved:ARR.length-seen};
  };
  const INF_CODE=[["1 i = 1","2 i<=4 아니면 5로","3 일하기","4 i = i + 0","5 2줄로 점프"],["1 i = 1","2 i<=4 아니면 5로","3 일하기","4 i = i - 1","5 2줄로 점프"],["1 i = 1","2 i<=4 아니면 5로","3 일하기","4 i = i + 1","5 2줄로 점프"]];
  const simInf=(fix,step)=>{
    let i=1; const hist=[1];
    for(let k=0;k<step;k++){
      if(i>4) break;
      i=fix===0?i:fix===1?i-1:i+1;
      hist.push(i);
    }
    const done=i>4, stuck=!done&&step>=8;
    return {i,rounds:hist.length-1,done,stuck};
  };
  const runProg=onlyEven=>{
    const out=[]; let sum=0, i=1;
    out.push({pc:0,i,sum,ev:"합=0, i=1 준비"});
    while(i<=4){
      out.push({pc:1,i,sum,ev:`i=${i}≤4 반복 계속`});
      if(!onlyEven||i%2===0){ sum+=i; out.push({pc:2,i,sum,ev:`합에 ${i} 더해 ${sum}`}); }
      else out.push({pc:2,i,sum,ev:`${i}는 홀수라 건너뜀`});
      i++; out.push({pc:3,i,sum,ev:`i를 ${i}로 1 증가`});
      out.push({pc:4,i,sum,ev:"2줄로 점프"});
    }
    out.push({pc:1,i,sum,ev:"i=5>4 반복 종료!"});
    out.push({pc:5,i,sum,ev:`결과 ${sum} 출력`});
    return out;
  };
  const ops=(n,b)=>2+n*(b+2);

  return {
    id:"ctrl",title:"고르고 되풀이하기",sub:"조건에 따라 길을 고르고, 뒤로 점프해 되풀이해요.",
    legend:"작은 설명용 언어로 명령 번호를 따라 실행해요.",key:"조건문 분기 점프 반복문 break 무한루프 PC",
    init:()=>({step:0,x:7,li:0,cN:5,cB:2,ti:0,brk:1,fix:0,ir:0,evMode:0,pi:0}),
    enter:S=>{ S.li=0; S.ir=0; S.pi=0; },
    changed:(S,k)=>{ if(k==="fix") S.ir=0; if(k==="evMode") S.pi=0; },
    acts:{
      lStep:S=>{ S.li=(S.li+1)%LOOP_TRACE.length; return S.li<LOOP_TRACE.length-1; },
      lRst:S=>{ S.li=0; },
      iStep:S=>{ const r=simInf(S.fix,S.ir); if(r.done||r.stuck){ S.ir=0; return false; } S.ir++; const n=simInf(S.fix,S.ir); return !n.done&&!n.stuck; },
      iRst:S=>{ S.ir=0; },
      pStep:S=>{ const tr=runProg(S.evMode===0); S.pi=(S.pi+1)%tr.length; return S.pi<tr.length-1; },
      pRst:S=>{ S.pi=0; }
    },
    goals:[["점프로 명령 건너뛰기",0],["만약-아니면 갈래",1],["뒤로 점프해 되풀이",2],["반복과 명령 수 계산",3],["중간에 빠져나오기",4],["무한 반복 고치기",5],["명령 번호 따라가기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지금 줄","2줄 → 3줄",1],["건너뛴 줄","5줄",0]];
      if(s===1) return [["점수 x",S.x+"점",0],["조건 x≥5",S.x>=5?"참 (합격)":"거짓 (다시)",1]];
      if(s===2){ const t=LOOP_TRACE[S.li]; return [["명령 줄",(t.pc+1)+"줄",1],["i",t.i,0],["합",t.sum,1]]; }
      if(s===3) return [["반복",S.cN+"바퀴",0],["총 명령 수",ops(S.cN,S.cB)+"줄",1]];
      if(s===4){ const r=search(S.ti,S.brk); return [["확인한 칸",r.seen+" / 6칸",1],["아낀 비교",r.saved+"번",0]]; }
      if(s===5){ const r=simInf(S.fix,S.ir); return [["지금 i",r.i,0],["상태",r.done?"정상 종료":r.stuck?"끝나지 않음!":"실행 중",1]]; }
      const tr=runProg(S.evMode===0), t=tr[S.pi];
      return [["명령 줄",(t.pc+1)+"줄",1],["i / 합",`${t.i} / ${t.sum}`,1]];
    },
    steps:[
      {n:"건너뛰기",k:"개념",h:"명령은 위에서 아래로, 가끔 건너뛰어요",
       b:`<p>컴퓨터는 <b>명령 번호</b>를 1씩 올리며 한 줄씩 실행해요. 그런데 <b>점프</b> 명령을 만나면 다른 줄 번호로 바로 뛰어요.</p><p>조건문과 반복문은 모두 이 점프로 만들어요.</p>`,
       r:`지금 실행할 줄 번호를 들고 있는 칸을 명령 포인터(PC)라고 불러요.`,
       scene:()=>{
         const cd=part("lang3Code","cd",-150,0,{rows:S0_CODE,now:2,dim:[4]});
         const cpu=part("chip","cpu",160,0,{text:"PC 3",fs:19,m:"sun"});
         return {B:[cd,cpu],L:[under(cd,"번호 붙은 명령"),above(cpu,"5줄은 건너뛰어요",{tone:"sun"}),under(cpu,"실행기")],W:[{...link(cd,cpu,{z:36}),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"만약-아니면",k:"직접 해보기",h:"조건이 참이냐 거짓이냐로 갈라져요",
       b:`<p>점수 x가 5 이상이면 3줄로, 아니면 5줄로 건너뛰어요. 조건에 따라 <b>두 길 중 하나만</b> 실행해요.</p>`,
       c:S=>ctl(range("점수 x","x",S.x,1,9,1,S.x+"점","1점","9점"))+`<p>${S.x>=5?`<b>${S.x} ≥ 5</b>가 참이에요. 3줄 ‘합격’을 실행하고 5줄은 건너뛰어요.`:`<b>${S.x} ≥ 5</b>가 거짓이에요. 3줄을 건너뛰고 5줄 ‘다시’로 점프해요.`}</p>`,
       r:`실제 기계어에도 ‘만약-아니면’ 문장 대신 ‘거짓이면 몇 줄로 점프’ 명령이 들어 있어요.`,
       scene:S=>{
         const ok=S.x>=5;
         const cd=part("lang3Code","cd",-230,0,{rows:S1_CODE,now:ok?2:4,hit:ok?1:0,err:ok?0:1,dim:[ok?4:2]});
         const hb=part("hub","chk",-20,0,{m:"sun",icon:"split"});
         const yes=part("lang3Frame","by",210,-115,{m:ok?"green":"off",st:ok?"ok":"off",label:"합격 (3줄)",tag:"참"});
         const no=part("lang3Frame","bn",210,115,{m:ok?"off":"bad",st:ok?"off":"bad",label:"다시 (5줄)",tag:"거짓"});
         return {
           B:[cd,hb,yes,no],
           L:[under(cd,"코드"),above(hb,`x=${S.x} ≥ 5?`,{tone:"sun"}),under(yes,ok?"실행됨":"건너뜀",{tone:ok?"ok":"mute"}),under(no,ok?"건너뜀":"실행됨",{tone:ok?"mute":"bad"})],
           W:[link(cd,hb),{...link(hb,yes,{at:70}),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",2):null},{...link(hb,no,{at:70}),tone:ok?"cut":"road",flow:ok?null:go2(1.2,"bad",2)}]
         };
       }},
      {n:"뒤로 점프",k:"직접 해보기",h:"되풀이는 앞쪽 줄로 돌아가요",
       b:`<p>1부터 3까지 더하는 반복문이에요. 5줄에서 <b>2줄로 뒤로 점프</b>하면서 i가 3을 넘을 때까지 되풀이해요.</p>`,
       c:S=>{ const t=LOOP_TRACE[S.li];
         return ctl('<div style="display:flex;gap:6px">'+act("lStep",S.li===LOOP_TRACE.length-1?"처음으로":"한 줄 실행")+playBtn("lStep","재생",650,1)+'</div>')+
         `<p><b>${t.pc+1}줄</b>: ${t.ev}. ${t.jump===2?"앞쪽 줄로 돌아가는 이 점프가 바로 반복이에요.":""}</p>`; },
       r:`for문이나 while문도 번역하고 나면 결국 ‘조건 검사 + 뒤로 점프’로 바뀌어요.`,
       scene:S=>{
         const t=LOOP_TRACE[S.li];
         const cd=part("lang3Code","cd",-155,0,{rows:S2_CODE,now:t.pc,hit:t.pc===5?1:0});
         const ei=part("lang3Env","ei",135,-95,{m:t.pc===3?"sun":"acc",label:"i = "+t.i});
         const es=part("lang3Env","es",135,95,{m:t.pc===2||t.pc===5?"green":"sun",label:"합 = "+t.sum});
         const W=[{...link(cd,ei,{at:-10,z:24}),flow:t.pc===3||t.pc===1?go2(1.1,"sun",1):null},{...link(cd,es,{at:-10,z:24}),flow:t.pc===2?go2(1.1,"green",1):null}];
         if(t.jump===2) W.push({p:[[-155,60,26],[-275,60,26],[-275,60,126],[-155,60,126]],tone:"sun",arrow:1,over:1});
         return {B:[cd,ei,es],L:[under(cd,t.jump===2?"5줄 → 2줄 뒤로 점프!":"반복 코드",{tone:t.jump===2?"sun":"mute"}),above(ei,"차례 i",{tone:"mute"}),under(es,"쌓인 합",{tone:"ok"})],W,V:[[-280,60,170],[210,120,0]]};
       }},
      {n:"명령 수 셈",k:"직접 해보기",h:"반복 횟수가 늘면 명령도 늘어요",legend:SIM,
       b:`<p>준비 1줄, 매 바퀴마다 검사·본문·점프(<b>B+2</b>줄), 마지막 검사 1줄이 돌아요. 총 명령은 <b>2 + N × (B + 2)</b>줄이에요.</p>`,
       c:S=>ctl(range("반복 횟수 N","cN",S.cN,1,10,1,S.cN+"바퀴","1바퀴","10바퀴")+range("안쪽 본문 명령 B","cB",S.cB,2,5,1,S.cB+"줄","2줄","5줄"))+
         `<p>2 + ${S.cN} × (${S.cB} + 2) = <b>${ops(S.cN,S.cB)}줄</b>을 실행해요. 반복이 2배가 되면 실행하는 줄 수도 거의 2배예요.</p>`,
       r:`코드 길이는 몇 줄뿐이어도 반복 횟수가 크면 수백만 줄을 실행할 수 있어요.`,
       scene:S=>{
         const vals=seq(10,k=>ops(k+1,S.cB)), mx=ops(10,5);
         const B=chart(vals,{sp:54,w:40,d:58,unit:175/mx,id:"op",tone:i=>i+1===S.cN?"sun":"acc"});
         return {B,L:[above(B[S.cN-1],`${S.cN}바퀴 → ${ops(S.cN,S.cB)}줄`,{tone:"sun"})],V:[[0,0,210]]};
       }},
      {n:"빠져나오기",k:"직접 해보기",h:"찾았으면 끝까지 돌지 않아요",
       b:`<p>숫자 6개에서 원하는 수를 찾아요. 찾자마자 <b>빠져나오기(break)</b>로 반복 바깥으로 점프하면 남은 칸을 보지 않아요.</p>`,
       c:S=>{ const r=search(S.ti,S.brk);
         return ctl(picks("찾을 수","ti",TARGETS.map(String),S.ti)+picks("찾은 뒤","brk",["끝까지 확인","바로 빠져나오기"],S.brk))+
         `<p>${r.idx<0?`<b>${r.t}</b>은 목록에 없어서 6칸을 모두 봐야 해요.`:S.brk?`${r.idx+1}번째에서 찾고 바로 멈췄어요. <b>${r.saved}번</b> 덜 비교했어요.`:`${r.idx+1}번째에서 찾았지만 끝까지 돌아 6칸을 다 봤어요.`}</p>`; },
       r:`break는 반복의 끝 다음 줄로 곧장 점프하는 명령이에요. 반면 continue는 다음 바퀴 검사 줄로 점프해요.`,
       scene:S=>{
         const r=search(S.ti,S.brk);
         const boxes=ARR.map((v,i)=>{
           const hit=i===r.idx, skip=i>=r.seen;
           return part("pack","a"+i,-210+i*84,20,{w:64,d:58,h:48,m:hit?"green":skip?"off":"acc",text:String(v),fs:20});
         });
         const L=r.idx>=0?[above(boxes[r.idx],`${r.t} 발견!`,{tone:"ok"})]:[above(boxes[2],`${r.t} 없음`,{tone:"bad"})];
         if(r.saved>0) L.push(under(boxes[5],`${r.saved}칸 건너뜀`,{tone:"sun"}));
         return {B:boxes,L,V:[[-260,0,110],[260,0,0]]};
       }},
      {n:"무한 반복",k:"직접 해보기",h:"끝 조건이 안 바뀌면 못 빠져나와요",
       b:`<p>i가 4보다 커져야 멈추는데, 4줄이 잘못되어 있어요. <b>멈추는 조건에 가까워지도록</b> 고쳐 보세요.</p>`,
       c:S=>{ const r=simInf(S.fix,S.ir);
         return ctl(picks("4줄 고르기","fix",["i = i + 0","i = i - 1","i = i + 1 (고침)"],S.fix)+GAP+'<div style="display:flex;gap:6px">'+act("iStep",r.done||r.stuck?"처음부터":"한 바퀴 돌리기")+playBtn("iStep","재생",550,1)+'</div>')+
         `<p>${r.done?`i가 5가 되어 <b>4바퀴 만에 끝났어요!</b>`:r.stuck?`8바퀴째 i=${r.i}예요. 조건이 영원히 참이라 <b>무한 반복</b>이에요.`:`지금 i=${r.i}예요. 한 바퀴씩 돌려 끝나는지 보세요.`}</p>`; },
       r:`무한 반복에 빠지면 프로그램이 멈춘 것처럼 보여요. 끝 조건에 다가가는지 꼭 확인해요.`,
       scene:S=>{
         const r=simInf(S.fix,S.ir);
         const cd=part("lang3Code","cd",-190,0,{rows:INF_CODE[S.fix],now:r.done?1:3,err:r.stuck?1:0,hit:r.done?1:0});
         const ei=part("lang3Env","ei",40,0,{m:r.done?"green":r.stuck?"bad":"sun",st:r.stuck?"bad":"ok",label:"i = "+r.i,sub:"목표 > 4"});
         const ck=part("clock","ck",230,0,{t:(S.ir%8)/8,st:r.stuck?"bad":"ok"});
         return {B:[cd,ei,ck],L:[under(cd,"4줄을 확인해요"),above(ei,r.done?"조건 달성!":`${r.rounds}바퀴째`,{tone:r.done?"ok":r.stuck?"bad":"sun"}),under(ck,r.stuck?"멈추지 않음!":r.done?"종료":"진행 중",{tone:r.stuck?"bad":"mute"})],W:[link(cd,ei),link(ei,ck)]};
       }},
      {n:"명령 따라가기",k:"직접 해보기",h:"작은 프로그램을 끝까지 돌려 봐요",
       b:`<p>조건문과 반복문이 함께 들어 있어요. 1부터 4까지 돌며 <b>짝수만 더할 때</b>와 <b>모두 더할 때</b> 명령 흐름을 따라가 보세요.</p>`,
       c:S=>{ const tr=runProg(S.evMode===0), t=tr[S.pi];
         return ctl(picks("3줄 조건","evMode",["짝수만 더하기","모두 더하기"],S.evMode)+GAP+'<div style="display:flex;gap:6px">'+act("pStep",S.pi===tr.length-1?"처음으로":"한 줄 실행")+playBtn("pStep","재생",550,1)+'</div>')+
         `<p><b>${t.pc+1}줄</b>: ${t.ev}. ${S.pi===tr.length-1?`최종 합은 <b>${t.sum}</b>이에요.`:""}</p>`; },
       scene:S=>{
         const tr=runProg(S.evMode===0), t=tr[S.pi];
         const rows=["1 합=0, i=1","2 i>4이면 6으로",S.evMode===0?"3 짝수면 합+=i":"3 합 = 합 + i","4 i = i + 1","5 2줄로 점프","6 출력 합"];
         const cd=part("lang3Code","cd",-185,0,{rows,now:t.pc,hit:t.pc===5?1:0});
         const ei=part("lang3Env","pi",55,-95,{m:t.pc===3?"sun":"acc",label:"i = "+t.i});
         const es=part("lang3Env","ps",55,95,{m:t.pc===2?"sun":"green",label:"합 = "+t.sum});
         const mon=part("monitor","mon",245,0,{text:t.pc===5?String(t.sum):"...",fs:26,st:t.pc===5?"ok":"busy"});
         return {B:[cd,ei,es,mon],L:[under(cd,"실행 흐름"),above(ei,"차례 i",{tone:"mute"}),under(es,"지금 합",{tone:"ok"}),under(mon,"출력 화면")],W:[link(cd,ei,{at:-60}),link(cd,es,{at:-60}),{...link(es,mon,{turn:"x"}),flow:t.pc===5?go2(1.2,"green",2):null}]};
       }}
    ]
  };
})();

/* ───────── 새 레슨 2: RECUR (스스로를 부르는 함수, 7단계) ───────── */
const RECUR=(()=>{
  const factTrace=n=>{
    const log=[], fs=[]; let val=null;
    const rec=ev=>log.push({ev,val,fs:[...fs]});
    const go=k=>{
      fs.push(k); rec(`fact(${k}) 호출`);
      if(k>1) go(k-1);
      val=k===1?1:k*val;
      const ex=k===1?"1":`${k}×${val/k}=${val}`;
      fs.pop(); rec(`${ex} 반환`);
    };
    rec("시작"); go(n); return log;
  };
  const fact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
  const fibCnt=memo((n,useMemo)=>{
    const cache={}; let calls=0;
    const f=k=>{
      calls++;
      if(k<=2) return 1;
      if(useMemo&&cache[k]!=null) return cache[k];
      const v=f(k-1)+f(k-2);
      if(useMemo) cache[k]=v;
      return v;
    };
    const val=f(n);
    return {val,calls};
  });
  const baseSim=(rule,arg)=>{
    const fs=[]; let k=arg, ok=false;
    for(let s=0;s<6;s++){
      fs.push(k);
      if(rule===1&&k===0){ ok=true; break; }
      if(rule===2&&k<=1){ ok=true; break; }
      k--;
    }
    return {fs,ok,over:!ok};
  };
  const TAIL_STEPS=[
    {n:5,acc:1,ev:"시작: fact(5, 답=1)"},
    {n:4,acc:5,ev:"5×1=5 계산 후 fact(4, 5)로"},
    {n:3,acc:20,ev:"4×5=20 계산 후 fact(3, 20)로"},
    {n:2,acc:60,ev:"3×20=60 계산 후 fact(2, 60)로"},
    {n:1,acc:120,ev:"n=1 끝! 답 120 반환"}
  ];
  const MEM_KBS=[256,512,1024,2048], FRM_BS=[64,128,256,512];

  return {
    id:"recur",title:"스스로를 부르는 함수",sub:"호출이 층층이 쌓이고 풀리는 과정을 숫자로 확인해요.",
    legend:"호출 한 번이 한 층이에요. 손으로 검산할 수 있는 작은 수로 계산해요.",key:"재귀 팩토리얼 끝조건 스택넘침 꼬리호출 피보나치 메모이제이션",
    init:()=>({step:0,rn:5,ri:5,rule:0,arg:0,mk:2,fb:1,inN:4,tm:0,ti:0,fn:5,fmemo:0}),
    enter:S=>{ S.ri=S.step===0?S.rn:0; S.ti=0; },
    changed:(S,k)=>{ if(k==="rn") S.ri=0; if(k==="tm") S.ti=0; },
    acts:{
      rNext:S=>{ const tr=factTrace(S.rn); S.ri=(S.ri+1)%tr.length; return S.ri<tr.length-1; },
      tNext:S=>{ S.ti=(S.ti+1)%TAIL_STEPS.length; return S.ti<TAIL_STEPS.length-1; }
    },
    goals:[["팩토리얼 층 쌓기",0],["끝 조건의 중요성",1],["스택 크기와 최대 깊이",2],["재귀와 반복 비교",3],["꼬리 호출 층 재활용",4],["피보나치 중복 호출",5],["알고리즘으로 잇기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const t=factTrace(S.rn)[S.ri]; return [["목표",S.rn+"!",0],["쌓인 층",t.fs.length+"층",1],["상태",t.ev,1]]; }
      if(s===1){ const r=baseSim(S.rule,S.arg?-1:3); return [["입력",S.arg?"-1":"3",0],["결과",r.ok?"안전하게 끝":"스택 넘침!",1]]; }
      if(s===2){ const dep=Math.floor(MEM_KBS[S.mk]*1024/FRM_BS[S.fb]); return [["한 층 크기",FRM_BS[S.fb]+"B",0],["최대 깊이",num(dep)+"층",1]]; }
      if(s===3) return [["답 "+S.inN+"!",num(fact(S.inN)),0],["재귀 층 / 반복 층",`${S.inN}층 / 1층`,1]];
      if(s===4){ const t=TAIL_STEPS[S.ti]; return [["방식",S.tm?"꼬리 재활용":"일반 재귀",0],["쌓인 층",(S.tm?1:S.ti+1)+"층",1],["중간 답",t.acc,1]]; }
      if(s===5){ const r=fibCnt(S.fn,S.fmemo); return [["fib("+S.fn+") 값",r.val,0],["호출 횟수",r.calls+"번",1]]; }
      return [["재귀 강점","나무·나누기",1],["반복 강점","단순 되풀이",0]];
    },
    steps:[
      {n:"팩토리얼",k:"직접 해보기",h:"5!는 다섯 층이 쌓였다 풀려요",
       b:`<p>5!는 <b>5 × 4 × 3 × 2 × 1 = 120</b>이에요. 스스로를 부를 때마다 층이 쌓이고, 1에서 돌아오며 곱해져요.</p>`,
       c:S=>{ const tr=factTrace(S.rn), t=tr[S.ri];
         return ctl(pickN("n 고르기","rn",[3,4,5],S.rn,"!")+GAP+'<div style="display:flex;gap:6px">'+act("rNext",S.ri===tr.length-1?"처음으로":"한 걸음")+playBtn("rNext","재생",750,1)+'</div>')+
         `<p><b>${t.ev}</b>. 지금 스택에 <b>${t.fs.length}층</b>이 쌓여 있어요.${t.val!=null?` 돌려준 값은 <b>${t.val}</b>예요.`:""}</p>`; },
       r:`n이 1씩 줄어드니 n!을 구할 때 가장 높이 쌓이는 층 수는 정확히 n층이에요.`,
       scene:S=>{
         const t=factTrace(S.rn)[S.ri], base=part("pad","sbase",-105,10,{w:180,d:112,h:12,m:"navy"});
         const fs=t.fs.map((k,i)=>part("lang3Frame","rf"+i,-105,10,{z:12+i*44,m:i===t.fs.length-1?"sun":"acc",label:`fact(${k})`,tag:k===1?"끝":"×"+k,mono:1}));
         const rv=part("pack","rval",175,10,{w:92,d:70,h:52,m:t.val!=null?"green":"off",text:t.val!=null?String(t.val):"?",fs:22});
         return {B:[base,...fs,rv],L:[under(base,"호출 스택"),...(fs.length?[above(fs.at(-1),`${fs.length}층`,{tone:"sun"})]:[]),under(rv,"돌려준 값",{tone:t.val!=null?"ok":"mute"})],W:fs.length?[{...link(fs.at(-1),rv,{z:24,back:t.val!=null}),flow:t.val!=null?go2(1.2,"green",2):null}]:[],V:[[-170,0,260],[220,0,100]]};
       }},
      {n:"끝 조건",k:"직접 해보기",h:"멈추는 조건이 없으면 계속 쌓여요",
       b:`<p>재귀에는 더 부르지 않고 멈추는 <b>끝 조건</b>이 꼭 필요해요. 조건이 빠지거나 빗나가면 스택이 넘쳐요.</p>`,
       c:S=>{ const r=baseSim(S.rule,S.arg?-1:3);
         return ctl(picks("끝 조건","rule",["없음 (고장)","n == 0","n <= 1 (안전)"],S.rule)+picks("넣을 값","arg",["n = 3","n = -1"],S.arg))+
         `<p>${r.ok?`<b>${r.fs.length}층</b>에서 끝 조건에 걸려 안전하게 멈췄어요.`:S.rule===1&&S.arg?"-1에서 1씩 빼면 0을 지나쳐서 영원히 끝나지 않아요!":"끝 조건이 없어 층이 한도까지 차고 <b>스택 넘침</b>이 나요."}</p>`; },
       r:`입력이 예상 밖일 때도 끝 조건에 닿도록 <= 처럼 넉넉히 막아 두는 습관이 안전해요.`,
       scene:S=>{
         const r=baseSim(S.rule,S.arg?-1:3), base=part("pad","sbase",-60,10,{w:180,d:112,h:12,m:"navy"});
         const fs=r.fs.map((k,i)=>part("lang3Frame","bf"+i,-60,10,{z:12+i*42,m:r.over?"bad":i===r.fs.length-1?"green":"acc",st:r.over?"bad":"ok",label:`fact(${k})`,tag:r.ok&&i===r.fs.length-1?"멈춤":"호출",mono:1}));
         const B=[base,...fs], L=[under(base,"호출 스택 (예시 한도 6층)")];
         if(r.over) L.push(above(fs.at(-1),"스택 넘침!",{tone:"bad"}));
         else L.push(above(fs.at(-1),"끝 조건 도달!",{tone:"ok"}));
         return {B,L,V:[[-140,0,290],[140,0,0]]};
       }},
      {n:"층의 한계",k:"직접 해보기",h:"스택 크기 ÷ 층 한 장 = 최대 깊이",legend:SIM,
       b:`<p>호출 스택에 주어진 메모리는 정해져 있어요. <b>스택 크기</b>를 <b>층 한 장의 크기</b>로 나누면 쌓을 수 있는 깊이가 나와요.</p>`,
       c:S=>{ const kb=MEM_KBS[S.mk], fb=FRM_BS[S.fb], dep=Math.floor(kb*1024/fb);
         return ctl(picks("스택 크기","mk",MEM_KBS.map(v=>v>=1024?(v/1024)+"MB":v+"KB"),S.mk)+picks("층 한 장 크기","fb",FRM_BS.map(v=>v+"B"),S.fb))+
         `<p>${num(kb*1024)}B ÷ ${fb}B = 최대 <b>${num(dep)}층</b>이에요. 지역 변수가 많으면 한 층이 두꺼워져 덜 쌓여요.</p>`; },
       r:`실제 스택 한도와 한 층의 크기는 언어, 운영체제, 실행 설정에 따라 크게 달라져요.`,
       scene:S=>{
         const fb=FRM_BS[S.fb], dep=Math.floor(MEM_KBS[S.mk]*1024/fb), fh=22+S.fb*11, cnt=Math.min(5,Math.floor(210/fh));
         const base=part("pad","sbase",-135,10,{w:176,d:106,h:12,m:"navy"});
         const fs=seq(cnt,i=>part("lang3Frame","hf"+i,-135,10,{w:152,d:84,h:fh,z:12+i*(fh+2),m:i===cnt-1?"sun":"acc",label:`층 ${i+1} (${fb}B)`,fs:13,mono:1}));
         const bar=part("bar","dep",165,10,{w:84,d:76,h:Math.max(18,Math.min(200,dep/160)),m:"green",grow:1});
         return {B:[base,...fs,bar],L:[under(base,`한 층 ${fb}B`),above(bar,`최대 ${num(dep)}층`,{tone:"ok"}),under(bar,"쌓을 수 있는 깊이")],V:[[-210,0,260],[220,0,230]]};
       }},
      {n:"반복으로",k:"직접 해보기",h:"같은 팩토리얼을 한 층으로 풀어요",legend:SIM,
       b:`<p>재귀로 푼 일은 반복문으로도 풀 수 있어요. 반복문은 새 층을 쌓지 않고 <b>한 층 안에서 값만 덮어써요</b>.</p>`,
       c:S=>ctl(range("계산할 n!","inN",S.inN,1,6,1,S.inN+"!","1!","6!"))+
         `<p>둘 다 답은 <b>${num(fact(S.inN))}</b>으로 같아요. 하지만 재귀는 <b>${S.inN}층</b>을 쓰고, 반복은 늘 <b>1층</b>만 써요.</p>`,
       r:`깊이가 수만 번 넘게 깊어질 수 있는 계산은 반복문으로 바꾸면 스택 넘침을 피할 수 있어요.`,
       scene:S=>{
         const bL=part("pad","bL",-155,10,{w:172,d:104,h:12,m:"navy"});
         const fs=seq(S.inN,i=>part("lang3Frame","cf"+i,-155,10,{w:148,d:80,h:34,z:12+i*36,m:i===S.inN-1?"sun":"acc",label:`fact(${S.inN-i})`,fs:13,mono:1}));
         const bR=part("pad","bR",155,10,{w:172,d:104,h:12,m:"navy"});
         const fl=part("lang3Frame","floop",155,10,{w:152,d:82,h:48,z:12,m:"green",label:`답=${num(fact(S.inN))}`,tag:"1층",mono:1});
         return {B:[bL,...fs,bR,fl],L:[under(bL,`재귀: ${S.inN}층`),above(fs.at(-1),`${S.inN}층 쌓임`,{tone:"sun"}),under(bR,"반복: 1층 고정"),above(fl,"메모리 일정",{tone:"ok"})],V:[[-210,0,250],[220,0,120]]};
       }},
      {n:"꼬리 호출",k:"직접 해보기",h:"마지막 줄에서 부르면 층을 다시 써요",
       b:`<p>일반 재귀는 돌아온 뒤 곱할 일이 남아 층을 못 지워요. <b>마지막 줄에서 바로 부르면</b> 같은 층을 다시 쓸 수 있어요.</p>`,
       c:S=>{ const t=TAIL_STEPS[S.ti];
         return ctl(picks("방식","tm",["일반 재귀","꼬리 호출"],S.tm)+GAP+'<div style="display:flex;gap:6px">'+act("tNext",S.ti===4?"처음으로":"한 걸음")+playBtn("tNext","재생",750,1)+'</div>')+
         `<p><b>${t.ev}</b>. ${S.tm?"할 일이 남아 있지 않아 <b>1층을 덮어쓰며</b> 실행해요.":"돌아와 곱해야 해서 층이 <b>"+(S.ti+1)+"층</b>까지 쌓여요."}</p>`; },
       r:`꼬리 호출 최적화(TCO)라고 해요. 언어와 번역기마다 지원 여부가 달라요.`,
       scene:S=>{
         const t=TAIL_STEPS[S.ti], base=part("pad","sbase",-70,10,{w:184,d:112,h:12,m:"navy"});
         const fs=S.tm
           ?[part("lang3Frame","tf0",-70,10,{z:12,m:"green",label:`n=${t.n}, 답=${t.acc}`,tag:"재활용",mono:1,fs:14})]
           :seq(S.ti+1,i=>part("lang3Frame","tf"+i,-70,10,{z:12+i*42,m:i===S.ti?"sun":"acc",label:`fact(${5-i})`,tag:"대기",mono:1,fs:14}));
         return {B:[base,...fs],L:[under(base,S.tm?"1층만 재활용":"층이 계속 쌓임"),above(fs.at(-1),S.tm?`답=${t.acc} (1층)`:`${S.ti+1}층 쌓임`,{tone:S.tm?"ok":"sun"})],V:[[-150,0,250],[150,0,0]]};
       }},
      {n:"피보나치",k:"직접 해보기",h:"같은 계산을 자꾸 다시 불러요",legend:SIM,
       b:`<p><b>fib(n) = fib(n-1) + fib(n-2)</b> (fib(1)=1, fib(2)=1). 매번 둘로 갈라져서 같은 값을 여러 번 다시 계산해요.</p>`,
       c:S=>{ const r=fibCnt(S.fn,S.fmemo), raw=fibCnt(S.fn,0);
         return ctl(range("n 고르기","fn",S.fn,1,8,1,`fib(${S.fn})`,"1","8")+picks("계산 방식","fmemo",["그대로 부르기","답 적어 두기"],S.fmemo))+
         `<p>fib(${S.fn}) = <b>${r.val}</b>, 총 <b>${r.calls}번</b> 불러요.${S.fmemo&&S.fn>=4?` 그대로 부를 때(${raw.calls}번)보다 <b>${raw.calls-r.calls}번</b> 줄었어요.`:S.fn>=5?" fib(3)과 fib(2)를 몇 번이나 중복 계산해요.":""}</p>`; },
       r:`이미 구한 답을 표에 적어 두고 꺼내 쓰는 방법을 메모이제이션이라고 해요.`,
       scene:S=>{
         const vals=seq(8,i=>fibCnt(i+1,S.fmemo).calls), mx=fibCnt(8,0).calls;
         const B=chart(vals,{sp:66,w:46,d:62,unit:185/mx,id:"fb",tone:i=>i+1===S.fn?"sun":S.fmemo?"green":vals[i]>=15?"bad":"acc"});
         return {B,L:[above(B[S.fn-1],`fib(${S.fn}): ${vals[S.fn-1]}회`,{tone:"sun"})],V:[[0,0,220]]};
       }},
      {n:"알고리즘으로",k:"개념",h:"재귀는 나무와 나누어 풀기에 잘 맞아요",
       b:`<p>폴더 속 폴더를 열거나 문제를 반씩 나누어 풀 때는 재귀가 훨씬 읽기 쉬워요. 단순한 되풀이는 반복문이 가볍고요.</p><p>재귀와 정렬의 자세한 풀이는 ‘알고리즘’ 앱에서 이어서 다뤄요.</p>`,
       r:`스택이 감당할 수 있는 깊이인지, 같은 계산을 중복하지 않는지 두 가지를 먼저 살피면 안전해요.`,
       scene:()=>{
         const t0=part("lang3Frame","t0",-160,-90,{w:116,d:70,h:38,m:"sun",label:"큰 문제",fs:14});
         const t1=part("lang3Frame","t1",-230,75,{w:110,d:66,h:36,m:"acc",label:"왼쪽 반",fs:13});
         const t2=part("lang3Frame","t2",-85,75,{w:110,d:66,h:36,m:"acc",label:"오른쪽 반",fs:13});
         const lp=part("lang3Frame","lp",185,0,{w:148,d:82,h:44,m:"green",label:"반복 (1층)",tag:"가벼움",fs:14});
         return {B:[t0,t1,t2,lp],L:[above(t0,"나무·나누기 → 재귀",{tone:"sun"}),under(lp,"단순 되풀이 → 반복",{tone:"ok"})],W:[link(t0,t1,{turn:"y"}),link(t0,t2,{turn:"y"})]};
       }}
    ]
  };
})();

/* ───────── 새 레슨 3: CLOSE (변수를 기억하는 함수, 7단계) ───────── */
const CLOSE=(()=>{
  const MK_K=[2,5,10];
  return {
    id:"close",title:"변수를 기억하는 함수",sub:"층이 사라져도 따로 놓인 칸 덕분에 변수가 살아 있어요.",
    legend:"왼쪽은 호출 스택, 오른쪽은 따로 놓인 환경 칸이에요.",key:"클로저 환경 스코프 렉시컬 함수반환 캡처 메모리해제",
    init:()=>({step:0,ePhase:1,ak:1,ax:4,ca:0,cb:0,sh:0,lpFix:0,lpBtn:0,refMode:0}),
    enter:S=>{ S.ca=0; S.cb=0; S.sh=0; },
    acts:{
      incA:S=>{ if(S.ca<9) S.ca++; },
      incB:S=>{ if(S.cb<9) S.cb++; },
      cRst:S=>{ S.ca=0; S.cb=0; },
      shUp:S=>{ if(S.sh<9) S.sh++; },
      shDn:S=>{ if(S.sh>-9) S.sh--; },
      shRst:S=>{ S.sh=0; }
    },
    goals:[["안에서 바깥 변수 읽기",0],["끝나도 남는 환경 칸",1],["함수를 값으로 돌려주기",2],["따로 생기는 환경 칸",3],["같은 칸 함께 쓰기",4],["반복 안 클로저 실수",5],["환경 칸이 치워지는 때",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바깥 기준","10",0],["안쪽 결과","10 + 3 = 13",1]];
      if(s===1) return [["스택 층",S.ePhase===1?"비어 있음":"1층",0],["환경 칸 수",S.ePhase===2?"1":"0",1]];
      if(s===2) return [["기억한 k","+"+MK_K[S.ak],0],["f("+S.ax+") 결과",S.ax+MK_K[S.ak],1]];
      if(s===3) return [["A의 칸",S.ca,1],["B의 칸",S.cb,1]];
      if(s===4) return [["공유 칸 점수",S.sh,1],["바깥 직접 접근","불가",0]];
      if(s===5) return [["누른 버튼","버튼 "+S.lpBtn,0],["출력된 값",S.lpFix?S.lpBtn:3,1]];
      return [["가리키는 함수",["1개 (A)","2개 (A, B)","0개"][S.refMode],0],["환경 칸",S.refMode===2?"치울 대상":"살아 있음",1]];
    },
    steps:[
      {n:"바깥 변수",k:"개념",h:"안쪽 함수가 바깥 층의 변수를 읽어요",
       b:`<p>함수 안에 또 함수를 만들 수 있어요. 안쪽 함수에 없는 이름은 <b>자기를 감싼 바깥 함수</b>에서 찾아 읽어요.</p><p>먼저 내 층을 보고, 없으면 바깥으로 한 단계 올라가요.</p>`,
       r:`함수를 부른 곳이 아니라 ‘코드를 적은 자리’를 기준으로 바깥을 찾는 규칙을 정적 스코프라고 해요.`,
       scene:()=>{
         const base=part("pad","sbase",-115,10,{w:180,d:112,h:12,m:"navy"});
         const f0=part("lang3Frame","of0",-115,10,{z:12,m:"acc",label:"바깥: 기준=10",tag:"바깥",mono:1,fs:13.5});
         const f1=part("lang3Frame","of1",-115,10,{z:56,m:"sun",label:"안쪽: x=3",tag:"실행",mono:1,fs:13.5});
         const out=part("pack","res",165,10,{w:84,d:66,h:50,m:"green",text:"13",fs:22});
         return {B:[base,f0,f1,out],L:[under(base,"호출 스택"),above(f1,"기준은 바깥에서!",{tone:"sun"}),under(out,"10 + 3 = 13",{tone:"ok"})],W:[{...link(f1,out,{z:40}),flow:go2(1.4,"green",2)}]};
       }},
      {n:"남는 칸",k:"직접 해보기",h:"바깥 층이 사라져도 칸은 남아요",
       b:`<p>바깥 함수가 끝나면 스택 층은 사라져요. 하지만 안쪽 함수가 쓰는 변수는 <b>스택과 따로 놓인 환경 칸</b>에 남아 있어요.</p>`,
       c:S=>ctl(picks("실행 순서","ePhase",["1. 만들기 호출","2. 만들기 끝","3. f() 실행"],S.ePhase))+
         `<p>${[
           "만들기() 층이 스택에 올라가고, 변수 ‘수’가 따로 놓인 환경 칸에 생겼어요.",
           "만들기() 층은 사라졌지만, 돌려준 함수 <b>f</b>가 환경 칸을 계속 가리켜요.",
           "f()를 부르면 따로 있는 환경 칸에서 ‘수’를 꺼내 <b>1</b>로 올려요."
         ][S.ePhase]}</p>`,
       r:`함수 코드와 그 함수가 가리키는 환경 칸을 묶어 클로저(closure)라고 불러요.`,
       scene:S=>{
         const sb=part("pad","sbase",-190,10,{w:176,d:106,h:12,m:"navy"});
         const ep=part("pad","epad",155,10,{w:168,d:126,h:10,m:"pad"});
         const env=part("lang3Env","env0",155,10,{z:10,m:S.ePhase===2?"green":"sun",label:"수 = "+(S.ePhase===2?1:0),sub:"환경 칸"});
         const B=[sb,ep,env], L=[under(sb,"호출 스택"),under(ep,"스택 밖 환경 칸")], W=[];
         if(S.ePhase===0){
           const f=part("lang3Frame","cf",-190,10,{z:12,m:"sun",label:"만들기()",tag:"실행",mono:1});
           B.push(f); L.push(above(f,"층 실행 중",{tone:"sun"}));
           W.push({...link(f,env,{z:24}),flow:go2(1.4,"sun",2)});
         }else if(S.ePhase===1){
           const fn=part("chip","fn",0,-105,{w:84,d:84,text:"f",fs:22,m:"acc"});
           B.push(fn); L.push(above(fn,"돌려준 함수 f",{tone:"sun"}));
           W.push({...link(fn,env,{turn:"x",z:24}),arrow:1,tone:"acc"});
         }else{
           const f=part("lang3Frame","cf",-190,10,{z:12,m:"green",label:"f() 실행",tag:"읽고 씀",mono:1});
           B.push(f); L.push(above(f,"환경 칸 수정!",{tone:"ok"}));
           W.push({...link(f,env,{z:24}),flow:go2(1.2,"green",2)});
         }
         return {B,L,W,V:[[-250,0,140],[240,0,120]]};
       }},
      {n:"함수 돌려주기",k:"직접 해보기",h:"함수도 값처럼 만들어 돌려줘요",
       b:`<p><b>더하기만들기(k)</b>는 k를 기억하는 새 함수를 돌려줘요. k가 다른 함수를 여러 개 찍어 낼 수 있어요.</p>`,
       c:S=>{ const k=MK_K[S.ak];
         return ctl(picks("기억할 값 k","ak",MK_K.map(v=>"+"+v),S.ak)+range("넣을 값 x","ax",S.ax,1,9,1,"x = "+S.ax,"1","9"))+
         `<p>스택의 <b>x=${S.ax}</b>와 환경 칸의 <b>k=${k}</b>를 더해 <b>${S.ax+k}</b>를 돌려줘요.</p>`; },
       r:`설정을 미리 담아 둔 맞춤 함수를 만들어 버튼 클릭이나 정렬 규칙에 넘길 때 자주 써요.`,
       scene:S=>{
         const k=MK_K[S.ak];
         const sb=part("pad","sbase",-205,10,{w:170,d:102,h:12,m:"navy"});
         const fr=part("lang3Frame","fadd",-205,10,{z:12,m:"sun",label:`f(x=${S.ax})`,tag:"스택",mono:1});
         const env=part("lang3Env","ek",25,10,{m:"violet",label:"k = "+k,sub:"기억한 값"});
         const ans=part("pack","ans",235,10,{w:84,d:66,h:52,m:"green",text:String(S.ax+k),fs:22});
         return {B:[sb,fr,env,ans],L:[under(sb,"호출 스택"),above(env,"따로 둔 칸",{tone:"sun"}),under(ans,`${S.ax} + ${k} = ${S.ax+k}`,{tone:"ok"})],W:[link(fr,env,{z:24}),{...link(env,ans,{z:24}),flow:go2(1.3,"green",2)}]};
       }},
      {n:"따로 있는 칸",k:"직접 해보기",h:"부를 때마다 새 환경 칸이 생겨요",
       b:`<p>계수기 만들기 함수를 두 번 부르면 <b>A와 B마다 환경 칸이 따로</b> 생겨요. 한쪽을 올려도 다른 쪽은 그대로예요.</p>`,
       c:S=>ctl('<div style="display:flex;gap:6px;flex-wrap:wrap">'+act("incA","A() 호출")+act("incB","B() 호출")+act("cRst","초기화",1)+'</div>')+
         `<p>A의 칸은 <b>${S.ca}</b>, B의 칸은 <b>${S.cb}</b>예요. 같은 코드에서 태어났지만 기억하는 칸은 서로 달라요.</p>`,
       r:`함수를 정의할 때가 아니라, 바깥 함수를 ‘호출할 때마다’ 새 환경 칸이 하나씩 만들어져요.`,
       scene:S=>{
         const fa=part("chip","fa",-145,-105,{w:86,d:86,text:"A",fs:22,m:"acc"});
         const fb=part("chip","fb",-145,105,{w:86,d:86,text:"B",fs:22,m:"sun"});
         const ea=part("lang3Env","ea",145,-105,{m:"acc",label:"수 = "+S.ca,sub:"A의 칸"});
         const eb=part("lang3Env","eb",145,105,{m:"sun",label:"수 = "+S.cb,sub:"B의 칸"});
         return {B:[fa,fb,ea,eb],L:[above(fa,"함수 A",{tone:"mute"}),under(fb,"함수 B",{tone:"mute"}),above(ea,"A 전용 칸",{tone:"sun"}),under(eb,"B 전용 칸",{tone:"sun"})],W:[{...link(fa,ea,{z:20}),arrow:1,tone:"acc"},{...link(fb,eb,{z:20}),arrow:1,tone:"sun"}]};
       }},
      {n:"함께 쓰는 칸",k:"직접 해보기",h:"두 함수가 같은 칸을 나눠 써요",
       b:`<p>한 번의 호출 안에서 <b>올리기</b>와 <b>내리기</b> 두 함수를 만들면, 둘이 같은 환경 칸 하나를 함께 가리켜요.</p>`,
       c:S=>ctl('<div style="display:flex;gap:6px;flex-wrap:wrap">'+act("shUp","올리기 (+1)")+act("shDn","내리기 (-1)")+act("shRst","0으로",1)+'</div>')+
         `<p>지금 점수는 <b>${S.sh}</b>예요. 바깥 코드는 이 칸을 직접 만질 수 없고, 두 함수를 통해서만 바꿀 수 있어요.</p>`,
       r:`이렇게 변수 칸을 감추고 정해진 함수로만 다루게 하면 실수로 값이 망가지는 걸 막을 수 있어요.`,
       scene:S=>{
         const f1=part("chip","fu",-165,-105,{w:92,d:84,text:"+1",fs:22,m:"green"});
         const f2=part("chip","fd",-165,105,{w:92,d:84,text:"-1",fs:22,m:"sun"});
         const env=part("lang3Env","esh",95,0,{m:"acc",label:"점수 "+S.sh,sub:"함께 쓰는 칸"});
         const lk=part("safe","lk",260,0,{w:64,d:54,h:64,icon:"lock",m:"steel"});
         return {B:[f1,f2,env,lk],L:[above(f1,"올리기",{tone:"ok"}),under(f2,"내리기",{tone:"sun"}),above(env,"하나의 환경 칸",{tone:"sun"}),under(lk,"바깥 접근 잠금")],W:[{...link(f1,env,{at:-35,z:20}),arrow:1,tone:"acc"},{...link(f2,env,{at:-35,z:20}),arrow:1,tone:"sun"},link(env,lk,{z:20})]};
       }},
      {n:"반복문 실수",k:"직접 해보기",h:"반복 안에서 만든 함수가 모두 3을 말해요",
       b:`<p>반복문에서 버튼 0, 1, 2를 만들었어요. 세 함수가 <b>같은 i 칸</b>을 가리키면 반복 뒤 값 3만 나와요.</p>`,
       c:S=>ctl(picks("칸 방식","lpFix",["같은 칸 공유","바퀴마다 새 칸"],S.lpFix)+picks("눌러 볼 버튼","lpBtn",["버튼 0","버튼 1","버튼 2"],S.lpBtn))+
         `<p>버튼 ${S.lpBtn}을 누르면 <b>${S.lpFix?S.lpBtn:3}</b>이 나와요. ${S.lpFix?"바퀴마다 칸이 따로 있어 자기 번호를 기억해요.":"반복이 끝나 i가 이미 3이 됐기 때문이에요."}</p>`,
       r:`자바스크립트에서 let은 바퀴마다 새 환경 칸을 만들어 이 실수를 막아요.`,
       scene:S=>{
         const btns=seq(3,i=>part("chip","bt"+i,-175,(i-1)*115,{w:82,d:76,text:"버튼"+i,fs:15,m:i===S.lpBtn?"sun":"acc"}));
         if(!S.lpFix){
           const env=part("lang3Env","sh",155,0,{m:"bad",st:"bad",label:"i = 3",sub:"하나뿐인 칸"});
           return {B:[...btns,env],L:[above(btns[0],"세 함수가 한 칸으로",{tone:"mute"}),above(env,"모두 3을 읽음!",{tone:"bad"})],W:btns.map((b,i)=>({...link(b,env,{at:-10,z:20}),arrow:1,tone:i===S.lpBtn?"bad":"road"}))};
         }
         const envs=seq(3,i=>part("lang3Env","ev"+i,155,(i-1)*115,{w:110,d:86,h:62,m:i===S.lpBtn?"green":"acc",label:"i = "+i}));
         return {B:[...btns,...envs],L:[above(btns[0],"각자 자기 칸으로",{tone:"mute"}),above(envs[S.lpBtn],`버튼 ${S.lpBtn} → ${S.lpBtn}`,{tone:"ok"})],W:btns.map((b,i)=>({...link(b,envs[i],{z:20}),arrow:1,tone:i===S.lpBtn?"acc":"road"}))};
       }},
      {n:"치워지는 때",k:"직접 해보기",h:"가리키는 함수가 사라지면 칸도 치워요",
       b:`<p>환경 칸이 계속 남는다고 영원히 쌓이기만 하진 않아요. 그 칸을 가리키는 함수가 <b>하나도 없으면</b> 메모리에서 치워요.</p>`,
       c:S=>ctl(picks("칸을 기억하는 함수","refMode",["A만 남음","A와 B 둘 다","둘 다 버림"],S.refMode))+
         `<p>${[
           "함수 A가 가리키고 있어서 환경 칸은 계속 살아 있어요.",
           "A와 B 둘 다 가리키니, 하나를 버려도 칸은 남아 있어요.",
           "가리키는 화살표가 모두 끊겼어요. 다음 장의 <b>쓰레기 치우기</b>가 이 칸을 비워요."
         ][S.refMode]}</p>`,
       r:`큰 데이터를 클로저에 붙잡아 둔 채 함수를 오래 보관하면 메모리가 계속 차지돼요.`,
       scene:S=>{
         const hasA=S.refMode<2, hasB=S.refMode===1, alive=hasA||hasB;
         const fa=part("chip","ra",-170,-95,{w:84,d:80,text:"A",fs:20,m:hasA?"acc":"off",st:hasA?"ok":"off"});
         const fb=part("chip","rb",-170,95,{w:84,d:80,text:"B",fs:20,m:hasB?"sun":"off",st:hasB?"ok":"off"});
         const env=part("lang3Env","renv",150,0,{m:alive?"green":"off",st:alive?"ok":"off",label:alive?"수 = 5":"빈 칸",sub:alive?"유지됨":"치울 대상"});
         const W=[];
         if(hasA) W.push({...link(fa,env,{at:-10,z:20}),arrow:1,tone:"acc"});
         else W.push({...link(fa,env,{at:-10,z:20}),tone:"cut"});
         if(hasB) W.push({...link(fb,env,{at:-10,z:20}),arrow:1,tone:"sun"});
         else W.push({...link(fb,env,{at:-10,z:20}),tone:"cut"});
         return {B:[fa,fb,env],L:[above(fa,hasA?"A 사용 중":"A 버림",{tone:hasA?"":"mute"}),under(fb,hasB?"B 사용 중":"B 없음",{tone:hasB?"sun":"mute"}),above(env,alive?"계속 보관":"치워짐",{tone:alive?"ok":"bad"})],W};
       }}
    ]
  };
})();

/* ───────── 새 레슨 4: THROW (문제가 생기면 되감기, 7단계) ───────── */
const THROW=(()=>{
  const S0_CODE=["1 a = 10, b = 0","2 b == 0이면","3   오류 던지기!","4 답 = a / b","5 답 돌려주기"];
  const UNW=[
    {n:4,ev:"나누기에서 오류 발생!",caught:0,top:"오류!"},
    {n:3,ev:"나누기엔 받는 곳 없음 → 층 접힘",caught:0,top:"없음"},
    {n:2,ev:"결제에도 받는 곳 없음 → 층 접힘",caught:0,top:"없음"},
    {n:1,ev:"주문에도 받는 곳 없음 → 층 접힘",caught:0,top:"없음"},
    {n:1,ev:"main의 받는 곳(catch)에서 처리!",caught:1,top:"잡음!"}
  ];
  const NAMES=["main","주문","결제","나누기"];
  const TRACE_INFO=[
    {ln:"줄 12: 나누기(10, 0)",fn:3,desc:"0으로 나누려다 오류가 처음 터진 자리예요."},
    {ln:"줄 8: 평균(합, 0)",fn:2,desc:"나누기를 부른 함수예요. 개수가 0이었네요."},
    {ln:"줄 5: 성적표()",fn:1,desc:"평균을 불러 표를 만들려던 함수예요."},
    {ln:"줄 2: main()",fn:0,desc:"프로그램을 처음 시작한 맨 아래 층이에요."}
  ];
  const exCost=(d,rate)=>Math.round((100-rate)*1+rate*(10+3*d));

  return {
    id:"throw",title:"문제가 생기면 되감기",sub:"오류가 생기면 잡을 곳을 찾아 호출 층을 거슬러 올라가요.",
    legend:"호출 스택의 층 모양은 앞 레슨과 같아요. 빨간 층은 오류가 지나가는 자리예요.",key:"예외 throw try catch finally 스택되감기 스택트레이스 Result",
    init:()=>({step:0,ui:0,cat:1,fin:1,fail:1,dep:5,rate:10,inBad:1,way:0,trSel:0}),
    enter:S=>{ S.ui=0; },
    acts:{
      uNext:S=>{ S.ui=(S.ui+1)%UNW.length; return S.ui<UNW.length-1; },
      uRst:S=>{ S.ui=0; }
    },
    goals:[["오류 던지기",0],["호출 층 되감기",1],["가장 가까운 받는 곳",2],["끝에 꼭 정리하기",3],["되감기 비용 이해",4],["값으로 오류 알리기",5],["호출 기록 읽기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["문제","0으로 나눔",1],["흐름","4줄 건너뜀",0]];
      if(s===1){ const u=UNW[S.ui]; return [["남은 층",u.n+"층",1],["상태",u.caught?"잡아서 해결":"되감는 중",1]]; }
      if(s===2) return [["접힌 층",["4층 (종료)","3층","1층"][S.cat],1],["멈춘 곳",["없음 (멈춤)","main","결제"][S.cat],1]];
      if(s===3){ const closed=!S.fail||S.fin; return [["실행",S.fail?"중간 오류":"정상 끝",0],["파일 상태",closed?"안전하게 닫힘":"열린 채 남음!",1]]; }
      if(s===4) return [["100회 정상 반환","100단위",0],["예외 섞이면",exCost(S.dep,S.rate)+"단위",1]];
      if(s===5) return [["입력",S.inBad?"\"abc\"":"\"42\"",0],["전달 방식",S.way?"값으로 반환":"예외 던지기",1]];
      return [["고른 줄",TRACE_INFO[S.trSel].ln.split(":")[0],1],["스택 높이",(TRACE_INFO[S.trSel].fn+1)+"층",0]];
    },
    steps:[
      {n:"오류 던지기",k:"개념",h:"계속할 수 없을 때 오류를 던져요",
       b:`<p>0으로 나누기처럼 정상 답을 낼 수 없을 때, 프로그램은 보통 반환을 멈추고 <b>예외(오류)</b>를 던져요.</p><p>아래 줄은 실행하지 않고 곧장 호출 스택을 거슬러 올라가요.</p>`,
       r:`오류를 조용히 0으로 덮어 버리면 나중에 엉뚱한 계산 결과로 이어져서, 일부러 즉시 멈춰 알려요.`,
       scene:()=>{
         const cd=part("lang3Code","cd",-190,0,{rows:S0_CODE,now:2,err:1,dim:[3,4]});
         const sb=part("pad","sbase",110,10,{w:180,d:112,h:12,m:"navy"});
         const f0=part("lang3Frame","tf0",110,10,{z:12,m:"acc",label:"main",tag:"대기",mono:1});
         const f1=part("lang3Frame","tf1",110,10,{z:56,m:"acc",label:"계산(10,0)",tag:"대기",mono:1,fs:14});
         const f2=part("lang3Frame","tf2",110,10,{z:100,m:"bad",st:"bad",label:"나누기(10,0)",tag:"오류!",mono:1,fs:13.5});
         return {B:[cd,sb,f0,f1,f2],L:[under(cd,"3줄에서 멈춤"),above(f2,"예외 던짐!",{tone:"bad"}),under(sb,"호출 스택")],W:[{...link(cd,f2,{z:40}),tone:"bad",arrow:1}]};
       }},
      {n:"거슬러 찾기",k:"직접 해보기",h:"받는 곳을 찾을 때까지 층을 접어요",
       b:`<p>예외가 던져지면 <b>받는 곳(catch)</b>이 있는 층을 찾을 때까지 위에서부터 한 층씩 접어요. 이걸 <b>스택 되감기</b>라고 해요.</p>`,
       c:S=>{ const u=UNW[S.ui];
         return ctl('<div style="display:flex;gap:6px">'+act("uNext",S.ui===4?"처음부터":"한 층 되감기")+playBtn("uNext","재생",800,1)+'</div>')+
         `<p><b>${u.ev}</b> ${u.caught?"오류를 잡아 프로그램이 죽지 않았어요.":"남은 층은 "+u.n+"층이에요."}</p>`; },
       r:`되감기며 접힌 층의 지역 변수는 함께 정리돼요. 그래서 중간 함수들이 알아서 빠져나와요.`,
       scene:S=>{
         const u=UNW[S.ui], sb=part("pad","sbase",-60,10,{w:184,d:112,h:12,m:"navy"});
         const fs=seq(u.n,i=>{
           const isTop=i===u.n-1;
           const m=u.caught?"green":isTop?"bad":"acc";
           return part("lang3Frame","uf"+i,-60,10,{z:12+i*44,m,st:u.caught?"ok":isTop?"bad":"ok",label:NAMES[i],tag:i===0?"catch":isTop?u.top:"없음",mono:1});
         });
         return {B:[sb,...fs],L:[under(sb,"호출 스택"),above(fs.at(-1),u.caught?"main이 오류를 잡음!":`${NAMES[u.n-1]} 확인 중`,{tone:u.caught?"ok":"bad"})],V:[[-150,0,240],[150,0,0]]};
       }},
      {n:"받는 곳",k:"직접 해보기",h:"가장 가까운 받는 곳에서 멈춰요",
       b:`<p>받는 곳이 여러 층에 있어도 오류와 <b>가장 가까운 층</b>이 먼저 받아요. 아무 데도 없으면 프로그램이 멈춰요.</p>`,
       c:S=>ctl(picks("catch를 둔 층","cat",["아무 데도 없음","main에만","결제에도 있음"],S.cat))+
         `<p>${[
           "어느 층도 받지 못해 4층이 모두 접히고 <b>프로그램이 비정상 종료</b>해요.",
           "나누기·결제·주문 3층이 접히고 <b>main</b>에서 오류를 받아요.",
           "바로 아래 <b>결제</b>에서 잡았어요! 주문과 main은 일을 이어 갈 수 있어요."
         ][S.cat]}</p>`,
       r:`오류를 고칠 수 있는 가장 가까운 층에서 잡는 편이, 불필요하게 많은 작업을 날리지 않아요.`,
       scene:S=>{
         const stopAt=S.cat===0?-1:S.cat===1?0:2;
         const sb=part("pad","sbase",-60,10,{w:184,d:112,h:12,m:"navy"});
         const fs=NAMES.map((nm,i)=>{
           const unw=i>stopAt, hit=i===stopAt;
           return part("lang3Frame","cf"+i,-60,10,{z:12+i*44,m:hit?"green":unw?"bad":"acc",st:unw?"bad":"ok",label:nm,tag:hit?"잡음!":unw?"접힘":"유지",mono:1});
         });
         return {B:[sb,...fs],L:[under(sb,"호출 스택"),above(fs[3],stopAt<0?"모두 접혀 종료!":`${NAMES[stopAt]}에서 멈춤`,{tone:stopAt<0?"bad":"ok"})],V:[[-150,0,240],[150,0,0]]};
       }},
      {n:"끝에 꼭 하기",k:"직접 해보기",h:"오류가 나도 열어 둔 문은 닫아요",
       b:`<p>파일을 열고 계산하다 오류가 나면 닫는 줄을 건너뛸 수 있어요. <b>끝에 꼭 하기(finally)</b>에 넣으면 언제나 실행돼요.</p>`,
       c:S=>{ const closed=!S.fail||S.fin;
         return ctl(picks("중간 계산","fail",["정상 끝","중간에 오류"],S.fail)+picks("정리 구역","fin",["finally 없음","finally 있음"],S.fin))+
         `<p>${closed?(S.fail?"오류가 났지만 <b>finally</b>가 파일 닫기를 꼭 실행하고 되감아요.":"정상 종료라서 파일이 잘 닫혔어요."):"오류 때문에 닫는 줄을 건너뛰어 <b>파일이 열린 채 남았어요!</b>"}</p>`; },
       r:`파일, 네트워크 연결, 잠금처럼 빌려 쓴 자원은 finally나 with·using 문으로 꼭 돌려줘요.`,
       scene:S=>{
         const closed=!S.fail||S.fin;
         const rows=["1 파일 열기","2 계산 실행",S.fin?"3 [finally] 닫기":"3 파일 닫기"];
         const cd=part("lang3Code","cd",-155,0,{rows,now:S.fail?(S.fin?2:1):2,err:S.fail&&!S.fin?1:0,hit:closed?1:0,dim:S.fail&&!S.fin?[2]:[]});
         const sf=part("safe","sf",160,0,{w:92,d:80,h:92,m:closed?"green":"bad",icon:closed?"lock":"x"});
         return {B:[cd,sf],L:[under(cd,"실행 코드"),above(sf,closed?"안전하게 닫힘":"열린 채 방치!",{tone:closed?"ok":"bad"}),under(sf,"파일 자원")],W:[{...link(cd,sf,{z:30}),tone:closed?"road":"cut",flow:closed?go2(1.4,"green",2):null}]};
       }},
      {n:"되감기 비용",k:"직접 해보기",h:"깊은 곳에서 자주 던지면 느려져요",legend:EX,
       b:`<p>보통 반환은 빠르지만 예외는 층을 찾고 기록해 비용이 커요. 100번 중 예외 비율을 바꿔 보세요.</p>`,
       c:S=>{ const tot=exCost(S.dep,S.rate);
         return ctl(range("쌓인 깊이","dep",S.dep,1,10,1,S.dep+"층","1층","10층")+range("예외 비율","rate",S.rate,0,50,5,S.rate+"%","0%","50%"))+
         `<p>정상만 100단위, 지금은 <b>${tot}단위</b>예요. ${S.rate<=5?"드문 오류라면 부담이 거의 없어요.":"자주 던지면 비용이 크게 늘어요."}</p>`; },
       r:`실제 비용은 언어마다 달라요. 예외는 드문 오류 상황에만 쓰는 편이 좋아요.`,
       scene:S=>{
         const tot=exCost(S.dep,S.rate), mx=exCost(10,50);
         const b1=part("bar","c0",-185,0,{w:80,d:72,h:Math.max(12,100/mx*190),m:"green",grow:1});
         const b2=part("bar","c1",25,0,{w:80,d:72,h:Math.max(12,tot/mx*190),m:tot>400?"bad":"sun",grow:1});
         const dp=part("pad","dp",230,0,{w:116,d:86,h:10,m:"navy"});
         const fs=seq(Math.min(5,Math.ceil(S.dep/2)),i=>part("lang3Frame","df"+i,230,0,{w:98,d:66,h:28,z:10+i*30,m:"acc",label:`깊이 ${S.dep}`,fs:11.5}));
         return {B:[b1,b2,dp,...fs],L:[above(b1,"정상 100",{tone:"ok"}),under(b2,`지금 비용 ${tot}`,{tone:tot>400?"bad":"sun"}),under(dp,`깊이 ${S.dep}층`)],V:[[-230,0,220],[280,0,180]]};
       }},
      {n:"값으로 알리기",k:"직접 해보기",h:"오류도 보통 값처럼 돌려줄 수 있어요",
       b:`<p>예외를 던지는 대신, <b>“성공(42)”</b>이나 <b>“실패(숫자 아님)”</b>라고 적힌 상자를 그냥 돌려주는 방식도 있어요.</p>`,
       c:S=>ctl(picks("들어온 글자","inBad",["\"42\" (정상)","\"abc\" (틀림)"],S.inBad)+picks("알리는 방식","way",["예외 던지기","결과 값 반환"],S.way))+
         `<p>${!S.inBad?"정상 입력이라 둘 다 <b>42</b>를 바로 돌려줘요.":S.way?"되감기 없이 <b>실패 상자</b>를 보통 값처럼 돌려줘요. 부른 쪽이 상자를 열어 확인해요.":"예외를 던져 흐름을 끊고 catch를 찾아 되감아요."}</p>`,
       r:`Go는 (값, 오류)를 함께 돌려주고, Rust는 Result(Ok/Err) 값을 돌려줘요. 둘 다 흔한 실패를 다루기 좋아요.`,
       scene:S=>{
         const sb=part("pad","sbase",-170,10,{w:176,d:106,h:12,m:"navy"});
         const f0=part("lang3Frame","vf0",-170,10,{z:12,m:"acc",label:"main",tag:"호출자",mono:1});
         const isEx=S.inBad&&!S.way;
         const f1=part("lang3Frame","vf1",-170,10,{z:56,m:isEx?"bad":"sun",st:isEx?"bad":"ok",label:"숫자읽기",tag:isEx?"던짐!":"반환",mono:1});
         const pk=part("pack","vpk",165,10,{w:116,d:76,h:54,m:!S.inBad?"green":S.way?"sun":"bad",text:!S.inBad?"성공 42":S.way?"실패 값":"예외!",fs:17});
         return {B:[sb,f0,f1,pk],L:[under(sb,"호출 스택"),above(pk,!S.inBad?"정상 반환":S.way?"보통 값처럼 반환":"스택 되감기!",{tone:!S.inBad?"ok":S.way?"sun":"bad"})],W:[{...link(f1,pk,{z:36,back:1}),tone:isEx?"bad":"road",flow:go2(1.3,!S.inBad?"green":S.way?"sun":"bad",2)}]};
       }},
      {n:"호출 기록",k:"직접 해보기",h:"어디서 멈췄는지 쌓인 기록을 읽어요",
       b:`<p>오류가 나면 그 순간 쌓여 있던 층 목록을 출력해요. 이걸 <b>호출 기록(스택 트레이스)</b>이라고 해요. 맨 위가 터진 자리예요.</p>`,
       c:S=>{ const info=TRACE_INFO[S.trSel];
         return ctl(picks("기록의 줄을 골라 보세요","trSel",TRACE_INFO.map(x=>x.ln.split(":")[0]),S.trSel))+
         `<p><b>${info.ln}</b>: ${info.desc}</p>`; },
       r:`오류 화면이 길어도 당황하지 말고, 맨 위에서 내 코드 파일 이름이 처음 나오는 줄부터 읽으면 빨라요.`,
       scene:S=>{
         const info=TRACE_INFO[S.trSel];
         const sb=part("pad","sbase",-170,10,{w:176,d:106,h:12,m:"navy"});
         const fs=["main()","성적표()","평균(합,0)","나누기(10,0)"].map((lb,i)=>part("lang3Frame","sf"+i,-170,10,{z:12+i*42,m:i===info.fn?"sun":i===3?"bad":"acc",st:i===3?"bad":"ok",label:lb,tag:(i+1)+"층",mono:1,fs:13}));
         const cd=part("lang3Code","tr",155,10,{w:194,d:34,h:158,rows:TRACE_INFO.map(x=>x.ln),now:S.trSel,err:S.trSel===0?1:0,fs:11});
         return {B:[sb,...fs,cd],L:[under(sb,"멈춘 순간의 스택"),above(fs[info.fn],`${info.fn+1}층에 해당`,{tone:"sun"}),under(cd,"호출 기록 (위→아래)")],W:[{...link(fs[info.fn],cd,{z:24+info.fn*32}),tone:"sun",arrow:1}],V:[[-240,0,220],[260,0,170]]};
       }}
    ]
  };
})();

/* ───────── 새 레슨 5: GENER (멈췄다 이어 하는 함수, 7단계) ───────── */
const GENER=(()=>{
  const S0_CODE=["1 내보내기 10","2 내보내기 20","3 내보내기 30","4 끝"];
  const S2_CODE=["1 n = 1","2 내보내기 n","3 n = n + 2","4 내보내기 n","5 n = n + 2","6 내보내기 n"];
  const G_STEPS=[
    {n:1,pc:0,out:[],ev:"시작 전: 아직 실행하지 않았어요.",done:0},
    {n:1,pc:1,out:[1],ev:"2줄에서 1을 내보내고 멈췄어요!",done:0},
    {n:3,pc:3,out:[1,3],ev:"3줄부터 이어서 계산해 3을 내보냈어요!",done:0},
    {n:5,pc:5,out:[1,3,5],ev:"5줄부터 이어서 5를 내보냈어요!",done:0},
    {n:5,pc:-1,out:[1,3,5],ev:"더 내보낼 값이 없어 끝났어요.",done:1}
  ];
  const CO=[
    {who:-1,a:0,b:0,ev:"시작 전: 작업 A, B가 준비됐어요."},
    {who:0,a:1,b:0,ev:"작업 A가 1/3 하고 자리를 양보해요."},
    {who:1,a:1,b:1,ev:"작업 B가 1/3 하고 자리를 양보해요."},
    {who:0,a:2,b:1,ev:"작업 A가 보관했던 2/3부터 이어 해요."},
    {who:1,a:2,b:2,ev:"작업 B가 보관했던 2/3부터 이어 해요."},
    {who:0,a:3,b:2,ev:"작업 A가 3/3으로 끝났어요!"},
    {who:1,a:3,b:3,ev:"작업 B도 3/3 끝! 한 줄로 둘 다 마쳤어요."}
  ];

  return {
    id:"gener",title:"멈췄다 이어 하는 함수",sub:"중간에 값을 내보내고, 층을 보관했다가 이어서 실행해요.",
    legend:"보라색 층은 멈춘 채 보관된 제너레이터 층이에요.",key:"제너레이터 yield 코루틴 이터레이터 지연평가 async await 비동기",
    init:()=>({step:0,gState:1,gi:0,gMode:1,gNeed:3,aMode:1,aStep:1,ci:0,gCmp:0}),
    enter:S=>{ S.gi=0; S.ci=0; },
    acts:{
      gNext:S=>{ S.gi=(S.gi+1)%G_STEPS.length; return S.gi<G_STEPS.length-1; },
      gRst:S=>{ S.gi=0; },
      coNext:S=>{ S.ci=(S.ci+1)%CO.length; return S.ci<CO.length-1; },
      coRst:S=>{ S.ci=0; }
    },
    goals:[["중간에 값 내보내기",0],["층을 밖에 보관하기",1],["한 걸음씩 이어 하기",2],["필요한 만큼만 만들기",3],["기다리는 동안 자리 비우기",4],["한 줄로 번갈아 하기",5],["보통 함수와 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["내보낸 값","10",1],["다음 실행 줄","2줄 (대기)",0]];
      if(s===1) return [["층의 위치",S.gState===1?"보관함":"호출 스택",1],["멈춘 자리","2줄 기억",0]];
      if(s===2){ const g=G_STEPS[S.gi]; return [["부른 횟수",S.gi+"번",0],["꺼낸 값",g.out.length?g.out.join(", "):"없음",1]]; }
      if(s===3) return [["만든 개수",S.gMode?S.gNeed+"개":"1,000개",1],["차지한 칸",S.gMode?"1칸":"1,000칸",1]];
      if(s===4) return [["방식",S.aMode?"자리 비우기":"끝까지 막힘",0],["기다리는 동안",S.aMode&&S.aStep===1?"화면 그리기 실행!":S.aStep===1?"CPU가 놂":"통신 진행",1]];
      if(s===5){ const c=CO[S.ci]; return [["작업 A",c.a+" / 3",0],["작업 B",c.b+" / 3",1]]; }
      return [["함수 종류",S.gCmp?"제너레이터":"보통 함수",1],["값 내보내기",S.gCmp?"여러 번":"한 번",0]];
    },
    steps:[
      {n:"중간에 멈춤",k:"개념",h:"끝나지 않고 값만 하나 내보내요",
       b:`<p>보통 함수는 <b>반환(return)</b>하면 끝나고 층이 사라져요. <b>제너레이터</b>는 <b>내보내기(yield)</b>로 값만 주고 그 자리에 멈춰요.</p><p>다음에 부르면 처음이 아니라 멈췄던 다음 줄부터 이어 해요.</p>`,
       r:`파이썬과 자바스크립트 모두 yield 키워드로 이런 함수를 만들 수 있어요.`,
       scene:()=>{
         const cd=part("lang3Code","cd",-200,0,{rows:S0_CODE,now:0,hit:1});
         const fr=part("lang3Frame","gf",30,10,{m:"violet",label:"생성기",tag:"⏸1줄",mono:1});
         const pk=part("pack","gp",240,10,{w:74,d:62,h:48,m:"sun",text:"10",fs:22});
         return {B:[cd,fr,pk],L:[above(cd,"1줄에서 멈춤"),above(fr,"끝나지 않고 대기",{tone:"sun"}),under(pk,"내보낸 값 10",{tone:"ok"})],W:[link(cd,fr,{z:24}),{...link(fr,pk,{z:24}),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"층 보관하기",k:"직접 해보기",h:"멈춘 층을 스택 밖에 잠깐 보관해요",
       b:`<p>호출 스택은 위에서 차례로 비워져야 해요. 그래서 멈춘 제너레이터 층은 <b>스택 밖 보관함</b>에 그대로 옮겨 둬요.</p>`,
       c:S=>ctl(picks("층의 움직임","gState",["1. 실행 (스택 위)","2. 멈춤 (보관함)","3. 재개 (스택 복귀)"],S.gState))+
         `<p>${[
           "처음 부르면 보통 함수처럼 호출 스택 위에 층이 올라와요.",
           "내보내기를 만나면 변수와 멈춘 줄(2줄)을 적은 채 <b>보관함</b>으로 옮겨요.",
           "다시 부르면 보관했던 층을 스택 위에 그대로 올려 <b>2줄부터</b> 이어 해요."
         ][S.gState]}</p>`,
       r:`클로저처럼 스택 밖에 메모리를 두기 때문에, 호출 스택이 바뀌어도 상태를 잃지 않아요.`,
       scene:S=>{
         const sb=part("pad","sbase",-170,10,{w:180,d:112,h:12,m:"navy"});
         const m0=part("lang3Frame","m0",-170,10,{z:12,m:"acc",label:"main",tag:"대기",mono:1});
         const st=part("pad","store",170,10,{w:180,d:112,h:12,m:"pad"});
         const onStk=S.gState!==1;
         const gf=part("lang3Frame","gframe",onStk?-170:170,10,{z:onStk?56:12,m:S.gState===2?"green":S.gState===1?"violet":"sun",label:"생성기 (n=1)",tag:S.gState===1?"⏸2줄":S.gState===2?"▶2줄":"실행",mono:1,fs:13.5});
         return {B:[sb,m0,st,gf],L:[under(sb,"호출 스택"),under(st,"스택 밖 보관함"),above(gf,onStk?(S.gState===2?"보관함에서 복귀!":"스택에서 실행"):"보관함에 대기 중",{tone:S.gState===2?"ok":"sun"})],W:[{...link(sb,st,{z:24,back:S.gState===2}),tone:onStk?"road":"sun",arrow:1}],V:[[-240,0,150],[240,0,120]]};
       }},
      {n:"한 걸음씩",k:"직접 해보기",h:"부를 때마다 다음 값까지 실행해요",
       b:`<p>홀수 1, 3, 5를 하나씩 내보내는 제너레이터예요. <b>다음()</b>을 누를 때마다 다음 내보내기 줄까지만 실행해요.</p>`,
       c:S=>{ const g=G_STEPS[S.gi];
         return ctl('<div style="display:flex;gap:6px">'+act("gNext",S.gi===4?"처음부터":"다음() 부르기")+act("gRst","초기화",1)+'</div>')+
         `<p>${g.ev}</p>`; },
       r:`한 번에 끝까지 돌지 않고 요청할 때마다 한 걸음씩 나아가므로, 필요 없으면 중간에 그만 불러도 돼요.`,
       scene:S=>{
         const g=G_STEPS[S.gi];
         const cd=part("lang3Code","cd",-200,0,{rows:S2_CODE,now:g.pc,hit:!g.done&&g.out.length?1:0});
         const gf=part("lang3Frame","gstep",20,-80,{m:g.done?"off":"violet",st:g.done?"off":"ok",label:`생성기 n=${g.n}`,tag:g.done?"끝":"⏸"+(g.pc+1)+"줄",mono:1,fs:13.5});
         const pks=g.out.map((v,i)=>part("pack","o"+i,120+i*68,80,{w:52,d:48,h:42,m:"sun",text:String(v),fs:18}));
         const B=[cd,gf,...pks], L=[under(cd,"실행 줄"),above(gf,g.done?"실행 종료":`지금 n = ${g.n}`,{tone:g.done?"mute":"sun"})];
         if(pks.length) L.push(under(pks.at(-1),"꺼낸 값",{tone:"ok"}));
         return {B,L,W:[link(cd,gf,{turn:"x",z:24})],V:[[-260,0,170],[290,120,0]]};
       }},
      {n:"끝없는 목록",k:"직접 해보기",h:"1,000개를 다 만들지 않고 하나씩 꺼내요",legend:SIM,
       b:`<p>짝수 1,000개 중 앞의 몇 개만 써요. 목록은 1,000칸 들지만 제너레이터는 <b>1칸</b>이면 돼요.</p>`,
       c:S=>ctl(picks("방식","gMode",["목록 통째로","제너레이터"],S.gMode)+range("쓸 개수","gNeed",S.gNeed,1,5,1,S.gNeed+"개","1개","5개"))+
         `<p>꺼낸 값: <b>${seq(S.gNeed,i=>(i+1)*2).join(", ")}</b>. ${S.gMode?`필요한 <b>${S.gNeed}개</b>만 계산해 <b>1칸</b>만 써요.`:"앞의 "+S.gNeed+"개만 쓰려고 <b>1,000개</b>를 다 만들었어요."}</p>`,
       r:`큰 파일이나 끝없는 수열도 한 줄씩 읽어 메모리를 아낄 수 있어요.`,
       scene:S=>{
         const memBar=part("bar","mb",-185,0,{w:86,d:76,h:S.gMode?14:185,m:S.gMode?"green":"bad",grow:1});
         const pks=seq(S.gNeed,i=>part("pack","ev"+i,-20+i*74,20,{w:56,d:50,h:44,m:"sun",text:String((i+1)*2),fs:18,delay:i*40}));
         return {B:[memBar,...pks],L:[above(memBar,S.gMode?"메모리 1칸":"메모리 1,000칸!",{tone:S.gMode?"ok":"bad"}),under(memBar,"차지한 자리"),under(pks[Math.floor(pks.length/2)],`${S.gNeed}개만 사용`,{tone:"sun"})],V:[[-230,0,220],[300,0,80]]};
       }},
      {n:"기다리는 일",k:"직접 해보기",h:"파일이나 통신을 기다릴 때 자리를 비워요",
       b:`<p>서버 답을 그냥 기다리면 화면이 멈춰요. <b>층을 보관하고 자리를 비우면</b> 다른 일을 먼저 해요.</p>`,
       c:S=>ctl(picks("방식","aMode",["끝까지 막힘","자리 비우기"],S.aMode)+picks("순간","aStep",["1. 요청","2. 기다림","3. 도착"],S.aStep))+
         `<p>${S.aStep===0?"외부 서버에 자료를 부탁했어요.":S.aStep===1?(S.aMode?"통신 층을 보관함으로 빼고 CPU가 <b>화면 그리기</b>를 실행해요!":"통신 층이 자리를 붙잡고 있어 화면 그리기가 멈춰요."):"답이 도착해 통신 층이 돌아와 이어서 마쳐요."}</p>`,
       r:`많은 언어의 async/await가 바로 이 ‘기다릴 때 층을 보관하는 원리’로 움직여요.`,
       scene:S=>{
         const wait=S.aStep===1, free=S.aMode&&wait;
         const cpu=part("pad","cpu",-175,10,{w:176,d:106,h:12,m:"navy"});
         const st=part("pad","st",55,115,{w:176,d:102,h:10,m:"pad"});
         const srv=part("server","srv",225,-95,{h:94,m:"acc",st:wait?"busy":"ok"});
         const netF=part("lang3Frame","nf",free?55:-175,free?115:10,{z:free?10:12,m:free?"violet":wait?"bad":"sun",st:wait&&!free?"busy":"ok",label:"통신 작업",tag:wait?"대기":"실행",mono:1,fs:13.5});
         const uiF=part("lang3Frame","uf",free?-175:55,free?10:115,{z:free?12:10,m:free?"green":"off",st:free?"ok":"off",label:"화면 그리기",tag:free?"실행!":"대기",mono:1,fs:13.5});
         return {B:[cpu,st,srv,netF,uiF],L:[under(cpu,"실행 자리"),under(st,"보관함"),above(srv,wait?"답 준비 중":"서버",{tone:wait?"sun":"mute"}),above(free?uiF:netF,free?"기다리는 동안 화면 실행!":wait?"기다리느라 막힘":"통신 진행",{tone:free?"ok":wait?"bad":"sun"})],W:[{...link(netF,srv,{at:20,z:24}),flow:wait?go2(1.5,"sun",2):S.aStep===2?go2(1.2,"green",2):null}],V:[[-240,-100,150],[280,170,120]]};
       }},
      {n:"번갈아 하기",k:"직접 해보기",h:"한 줄에서 두 작업이 번갈아 나아가요",
       b:`<p>실행 자리가 하나뿐이어도, 작업 A와 B가 조금씩 하고 <b>층을 보관하며 번갈아</b> 들어오면 함께 진행되는 것처럼 보여요.</p>`,
       c:S=>{ const c=CO[S.ci];
         return ctl('<div style="display:flex;gap:6px">'+act("coNext",S.ci===6?"처음으로":"다음 차례")+playBtn("coNext","재생",700,1)+'</div>')+
         `<p>${c.ev}</p>`; },
       r:`이렇게 서로 자리를 양보하며 번갈아 실행하는 함수를 코루틴이라고 불러요.`,
       scene:S=>{
         const c=CO[S.ci];
         const mid=part("pad","mid",0,0,{w:176,d:106,h:12,m:"navy"});
         const pA=part("pad","pA",-220,-90,{w:168,d:96,h:10,m:"pad"});
         const pB=part("pad","pB",220,90,{w:168,d:96,h:10,m:"pad"});
         const fA=part("lang3Frame","coA",c.who===0?0:-220,c.who===0?0:-90,{z:c.who===0?12:10,m:c.a===3?"green":c.who===0?"sun":"violet",label:`작업 A (${c.a}/3)`,tag:c.who===0?"실행":c.a===3?"끝":"⏸",mono:1,fs:13.5});
         const fB=part("lang3Frame","coB",c.who===1?0:220,c.who===1?0:90,{z:c.who===1?12:10,m:c.b===3?"green":c.who===1?"sun":"violet",label:`작업 B (${c.b}/3)`,tag:c.who===1?"실행":c.b===3?"끝":"⏸",mono:1,fs:13.5});
         return {B:[mid,pA,pB,fA,fB],L:[under(mid,"실행 자리 (1칸)"),above(pA,"A 보관함",{tone:"mute"}),under(pB,"B 보관함",{tone:"mute"})],W:[link(pA,mid,{turn:"x",z:12}),link(pB,mid,{turn:"x",z:12})],V:[[-290,-130,120],[290,130,120]]};
       }},
      {n:"스택과 비교",k:"직접 해보기",h:"보통 함수와 무엇이 다를까요?",
       b:`<table class="calc"><tr><th></th><th>보통 함수</th><th>제너레이터</th></tr><tr><td><b>값 내기</b></td><td>끝에 한 번</td><td>중간에 여러 번</td></tr><tr><td><b>층의 수명</b></td><td>끝나면 사라짐</td><td>보관했다 이어 씀</td></tr><tr><td><b>어울리는 일</b></td><td>단순 계산</td><td>큰 목록·기다림</td></tr></table>`,
       c:S=>ctl(picks("모습 비교","gCmp",["보통 함수","제너레이터"],S.gCmp))+
         `<p>${S.gCmp?"제너레이터는 층을 <b>보관함</b>에 두고 필요할 때마다 스택으로 다시 불러와요.":"보통 함수는 스택 위에서 한 번 실행하고 결과를 돌려주면 층이 바로 사라져요."}</p>`,
       scene:S=>{
         const sb=part("pad","sbase",-145,10,{w:176,d:106,h:12,m:"navy"});
         const m0=part("lang3Frame","bm",-145,10,{z:12,m:"acc",label:"main",tag:"호출자",mono:1});
         const B=[sb,m0], L=[under(sb,"호출 스택")], W=[];
         if(!S.gCmp){
           const f=part("lang3Frame","bf",-145,10,{z:56,m:"sun",label:"보통 함수",tag:"1회 끝",mono:1,fs:14});
           const rv=part("pack","brv",165,10,{w:84,d:66,h:50,m:"green",text:"답 1개",fs:16});
           B.push(f,rv); L.push(above(f,"끝나면 층 삭제",{tone:"sun"}),under(rv,"한 번만 반환"));
           W.push({...link(f,rv,{z:36}),flow:go2(1.4,"green",2)});
         }else{
           const st=part("pad","bst",165,10,{w:176,d:106,h:12,m:"pad"});
           const gf=part("lang3Frame","bf",165,10,{z:12,m:"violet",label:"제너레이터",tag:"보관↔재개",mono:1,fs:13.5});
           B.push(st,gf); L.push(under(st,"보관함"),above(gf,"여러 번 이어 실행",{tone:"sun"}));
           W.push({...link(m0,gf,{z:24}),flow:go2(1.4,"sun",2)});
         }
         return {B,L,W,V:[[-220,0,150],[240,0,120]]};
       }}
    ]
  };
})();
