/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const EX="설명을 위해 만든 예시예요.";
const CALC="작은 예시 숫자로 실제 계산한 값이에요.";
const MODEL="원리를 보여 주기 위한 모형이에요. 실제 수치가 아니에요.";

/* ═════════ 1. 고장은 언제 날까 ═════════ */
const L1=(()=>{
  const BT=[124,84,50,28,22,22,22,24,36,62,96,134];
  const ZONES=[
    {n:"초기 불량",lam:.12,cause:"조립·재료 결함",desc:"갓 만든 직후 숨어 있던 불량이 먼저 드러나요. 공장에서 미리 돌려 걸러 내요."},
    {n:"안정기",lam:.02,cause:"우연한 고장",desc:"초기 불량이 지나면 고장률이 낮고 일정해요. 이때 고장은 대부분 우연이에요."},
    {n:"노후기",lam:.16,cause:"마모·피로",desc:"오래 쓰면 부품이 닳고 약해져 고장률이 다시 가파르게 올라가요."}
  ];
  const MT_OPT=[4,6,8], TS=[2,3,4,6,12];
  const fail1m=lam=>1-Math.exp(-lam);
  const surv=(t,m)=>Math.exp(-t/m);
  const wearH=T=>{ const k=Math.floor(12/T), r=12-k*T; return k*Math.pow(T/10,3)+Math.pow(r/10,3); };
  const wearF=T=>1-Math.exp(-wearH(T));
  const fresh=()=>Array(20).fill(0);
  const btBars=(y,pick)=>BT.map((h,i)=>{
    const z=i<3?0:i<8?1:2, on=pick<0||pick===z;
    return {id:"bt"+i,x:-216+i*36,y,z:0,w:28,d:42,h,tone:on?(z===1?"acc":"bad"):"",grow:1,delay:i*22};
  });
  const stepMonth=S=>{
    const m=MT_OPT[S.mtIdx], p=1-Math.exp(-1/m);
    let alive=0;
    S.parts=S.parts.map(v=>{ if(v>0) return v; if(Math.random()<p) return S.mo+1; alive++; return 0; });
    S.mo++;
    return alive>0&&S.mo<12;
  };
  return {id:"failure-rate",title:"고장은 언제 날까",sub:"시간에 따라 고장률이 변하는 모양과 수명 확률을 직접 굴려 봐요.",legend:EX,real:"실제로는",
    init:()=>({step:0,phase:0,mtbf:6,t:6,mtIdx:1,parts:fresh(),mo:0,rep:4}),
    enter:S=>{ if(S.step===2){ S.mtbf=6; S.t=6; } if(S.step===3){ S.parts=fresh(); S.mo=0; } if(S.step===4){ S.rep=4; } },
    changed:(S,k)=>{ if(k==="mtIdx"){ S.parts=fresh(); S.mo=0; } },
    acts:{
      simStep:S=>{ if(S.mo<12&&S.parts.some(v=>v===0)) stepMonth(S); },
      simPlay:S=>stepMonth(S),
      simReset:S=>{ S.parts=fresh(); S.mo=0; }
    },
    goals:[["욕조 모양 고장 곡선",0],["평균 수명과 생존 확률",2],["무작위 고장 시뮬레이션",3],["미리 바꾸기의 효과",4],["교체 주기와 비용 균형",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["곡선 모양","욕조 곡선",1],["구간 수","3구간",0]];
      if(s===1){ const z=ZONES[S.phase]; return [["고른 구간",z.n,1],["1달 고장 확률",(fail1m(z.lam)*100).toFixed(1)+"%",1]]; }
      if(s===2){ const m=Math.round(S.mtbf), t=Math.round(S.t), r=surv(t,m); return [["평균 간격",m+"달",0],["사용 기간",t+"달",1],["생존 확률",(r*100).toFixed(1)+"%",1]]; }
      if(s===3){ const m=MT_OPT[S.mtIdx], alive=S.parts.filter(v=>v===0).length, th=surv(S.mo,m); return [["지난 시간",S.mo+"달",1],["실제 생존",`${alive}/20 (${alive*5}%)`,1],["이론 생존",Math.round(th*100)+"%",0]]; }
      if(s===4){ const T=Math.round(S.rep), sw=Math.ceil(12/T)-1, f=wearF(T); return [["교체 주기",T+"달",1],["1년 교체",sw+"번",0],["1년 고장 확률",(f*100).toFixed(1)+"%",1]]; }
      return [["가장 낮은 비용","4달 주기",1],["교체 + 고장","47만 원",0]];
    },
    steps:[
      {n:"욕조 곡선",k:"개념",h:"고장률은 욕조 모양을 그려요",
       b:`<p>부품의 고장률은 처음엔 높고, 중간엔 낮다가, 낡으면 다시 올라가요.</p><p>모양이 욕조를 닮아 <b>욕조 곡선</b>이라 불러요.</p>`,
       r:`공장에서 출고 전 미리 켜 보는 검사는 초기 불량을 걸러 내기 위한 거예요.`,
       scene:()=>{
         const B=btBars(-70,-1);
         B.push({id:"bbase",x:-224,y:-20,z:0,w:440,d:12,h:6,tone:"dark thin"});
         const line=BT.map((h,i)=>[-202+i*36,-49,h+3]);
         return {B,W:[{p:line,tone:"sun",over:1}],L:[
           {id:"z0",x:-176,y:-49,z:130,dy:-24,text:"초기 불량",tone:"bad"},
           {id:"z1",x:-10,y:-49,z:32,dy:-28,text:"안정기"},
           {id:"z2",x:164,y:-49,z:140,dy:-24,text:"노후기",tone:"bad"}
         ]};
       }},
      {n:"세 구간",k:"직접 해보기",h:"구간마다 고장 원인이 달라요",legend:CALC,
       b:`<p>세 구간을 눌러 고장 원인과 1달 고장 확률을 비교해 보세요.</p>`,
       c:S=>ctl(picks("어느 구간을 볼까요?","phase",ZONES.map(z=>z.n),S.phase))+`<p>${ZONES[S.phase].desc}</p>`,
       scene:S=>{
         const z=ZONES[S.phase], p1=fail1m(z.lam), B=btBars(-115,S.phase);
         const mot={id:"mot",...CYL,x:-125,y:35,z:0,w:72,d:72,h:44,tone:S.phase===1?"acc":"bad"};
         const gr={id:"gr",axis:"z",p:gearP(8,.18),rot:S.phase===1?.35:0,x:-107,y:53,z:44,w:36,d:36,h:12,tone:S.phase===1?"sun":"dark"};
         const pb={id:"pb",x:65,y:44,z:0,w:68,d:54,h:12+p1*560,tone:S.phase===1?"acc":"bad",grow:1};
         B.push(mot,gr,pb);
         return {B,L:[above(gr,z.cause,{tone:S.phase===1?"":"bad"}),above(pb,`1달 고장 ${(p1*100).toFixed(1)}%`,{tone:S.phase===1?"":"sun"})]};
       }},
      {n:"평균 간격",k:"직접 해보기",h:"평균 수명은 보장 기한이 아니에요",legend:CALC,
       b:`<p><b>평균 고장 간격(MTBF)</b>과 기간을 바꿔 생존 확률을 확인해요.</p>`,
       c:S=>{
         const m=Math.round(S.mtbf), t=Math.round(S.t), r=surv(t,m);
         return ctl(range("평균 고장 간격","mtbf",m,2,12,1,m+"달","짧음","김")+range("사용 기간","t",t,1,12,1,t+"달","1달","12달"))+
           `<p>${t===m?`평균(${m}달)까지 쓰면 약 <b>63%</b>가 고장 나고 37%만 남아요.`:`${t}달 뒤 생존 확률은 <b>${(r*100).toFixed(1)}%</b>예요.`}</p>`;
       },
       scene:S=>{
         const m=Math.round(S.mtbf), t=Math.round(S.t), r=surv(t,m), B=[];
         for(let i=0;i<12;i++){
           const h=8+125*surv(i+1,m), tone=i+1===t?"sun":i+1<t?"acc":"";
           B.push({id:"sv"+i,x:-216+i*36,y:-120,z:0,w:28,d:40,h,tone,grow:1});
         }
         const ok={id:"gok",...CYL,x:-130,y:58,z:0,w:68,d:68,h:10+r*100,tone:"acc",grow:1};
         const no={id:"gno",...CYL,x:65,y:58,z:0,w:68,d:68,h:10+(1-r)*100,tone:"bad",grow:1};
         B.push(ok,no);
         const line=Array.from({length:12},(_,i)=>[-202+i*36,-100,11+125*surv(i+1,m)]);
         return {B,W:[{p:line,tone:"acc",over:1}],L:[
           {id:"tmk",x:-202+(t-1)*36,y:-100,z:Math.max(105,B[t-1].h+12),dy:-24,text:`${t}달`,tone:"sun"},
           above(ok,`생존 ${Math.round(r*100)}%`),
           above(no,`고장 ${Math.round((1-r)*100)}%`,{tone:"bad"})
         ]};
       }},
      {n:"무작위 실험",k:"직접 해보기",h:"부품 20개를 무작위로 돌려 봐요",legend:"매달 확률에 따라 무작위로 고장 나는 실제 시뮬레이션이에요.",
       b:`<p>부품 20개를 매달 정해진 확률로 무작위 시험해 봐요.</p>`,
       c:S=>{
         const m=MT_OPT[S.mtIdx], alive=S.parts.filter(v=>v===0).length, done=S.mo>=12||alive===0;
         return ctl(picks("평균 고장 간격","mtIdx",MT_OPT.map(v=>v+"달"),S.mtIdx)+`<div style="height:8px"></div>`+
           (done?act("simReset","새 부품 20개 다시"):act("simStep","1달 굴리기")+playBtn("simPlay","자동 굴리기",360,1)))+
           `<p>${S.mo===0?"들쭉날쭉해도 전체는 지수 곡선을 따라가요.":`${S.mo}달째 <b>${alive}개</b> 생존 (이론 기대 ${Math.round(surv(S.mo,m)*20)}개)`}</p>`;
       },
       scene:S=>{
         const m=MT_OPT[S.mtIdx], alive=S.parts.filter(v=>v===0).length, th=surv(S.mo,m), B=[];
         S.parts.forEach((v,i)=>{
           const col=i%5, rw=Math.floor(i/5);
           B.push({id:"pt"+i,...CYL,x:-215+col*58,y:-105+rw*60,z:0,w:40,d:40,h:v?8:26,tone:v?"bad":"acc"});
         });
         const aB={id:"sact",x:135,y:-90,z:0,w:62,d:50,h:8+(alive/20)*125,tone:"sun",grow:1};
         const tB={id:"sthe",x:135,y:40,z:0,w:62,d:50,h:8+th*125,tone:"acc",grow:1};
         B.push(aB,tB);
         return {B,L:[above(aB,`실제 ${alive}/20`,{tone:"sun"}),above(tB,`이론 ${Math.round(th*100)}%`)]};
       }},
      {n:"미리 바꾸기",k:"직접 해보기",h:"낡기 전에 미리 바꾸면 안전해요",legend:CALC,
       b:`<p>낡을수록 고장률이 오르는 부품이에요. 교체 주기를 줄여 보세요.</p>`,
       c:S=>{
         const T=Math.round(S.rep), sw=Math.ceil(12/T)-1, f=wearF(T);
         return ctl(range("미리 바꾸는 주기","rep",T,2,12,1,T+"달마다","자주","안 바꿈"))+
           `<p>1년에 <b>${sw}번</b> 바꾸면 고장 확률이 <b>${(f*100).toFixed(1)}%</b>예요.</p>`;
       },
       r:`안정기 부품은 미리 바꿔도 소용없고, 노후 부품에만 효과가 있어요.`,
       scene:S=>{
         const T=Math.round(S.rep), sw=Math.ceil(12/T)-1, f=wearF(T), B=[];
         for(let i=0;i<12;i++){
           const age=(i%T)+1, h=10+Math.min(125,Math.pow(age/10,2)*105);
           B.push({id:"pm"+i,x:-216+i*36,y:-105,z:0,w:28,d:42,h,tone:age>=8?"bad":age>=5?"sun":"acc",grow:1});
           if(i>0&&i%T===0) B.push({id:"sp"+i,...CYL,x:-214+i*36,y:-36,z:0,w:24,d:24,h:18,tone:"sun"});
         }
         const swB={id:"pmsw",x:-110,y:52,z:0,w:72,d:54,h:10+sw*18,tone:"sun",grow:1};
         const rkB={id:"pmrk",x:70,y:52,z:0,w:72,d:54,h:10+f*115,tone:f>.3?"bad":"acc",grow:1};
         B.push(swB,rkB);
         return {B,L:[above(swB,`교체 ${sw}번`,{tone:"sun"}),above(rkB,`1년 고장 ${Math.round(f*100)}%`,{tone:f>.3?"bad":""})]};
       }},
      {n:"비용 균형",k:"원리",h:"교체 비용과 고장 비용 사이에서 정해요",legend:CALC,
       b:`<p>부품값 10만 원(처음 것 포함), 고장 손실 100만 원으로 다섯 주기를 비교했어요. 너무 자주 바꿔도, 안 바꿔도 총비용이 커져요.</p><p>둘의 합이 <b>가장 작은 주기</b>를 골라요.</p>`,
       scene:()=>{
         const B=[];
         TS.forEach((T,i)=>{
           const x=-195+i*88, cp=(12/T)*10, cf=wearF(T)*100, h1=cp*1.15, h2=Math.max(4,cf*1.15);
           B.push(
             {id:"cp"+i,x,y:-30,z:0,w:56,d:50,h:h1,tone:T===4?"sun":"acc",grow:1,delay:i*50},
             {id:"cf"+i,x,y:-30,z:h1,w:56,d:50,h:h2,tone:"bad",grow:1,delay:180+i*50},
             {id:"ct"+i,x,y:54,z:0,w:56,d:44,h:10,top:T+"달",ts:17,tone:T===4?"sun":""}
           );
         });
         return {B,L:[
           {id:"cl0",x:-167,y:-5,z:78,dy:-26,text:"교체비 큼",tone:"mute"},
           {id:"cl2",x:9,y:-5,z:60,dy:-28,text:"4달 최저",tone:"sun"},
           {id:"cl4",x:185,y:-5,z:112,dy:-26,text:"고장비 큼",tone:"bad"}
         ]};
       }}
    ]};
})();

/* ═════════ 2. 하나가 고장 나도 ═════════ */
const L2=(()=>{
  const fp=r=>r>=.9995&&r<1?(r*100).toFixed(2)+"%":(r*100).toFixed(1)+"%";
  const ser=(p,n)=>Math.pow(p,n);
  const par=(p,n)=>1-Math.pow(1-p,n);
  const vote=p=>3*p*p-2*p*p*p;
  const ccf=(q,b)=>{ const qc=b*q, qi=(1-b)*q, r=(1-qc)*(1-qi*qi); return {qc,qi,r,f:1-r}; };
  const ERRS=[
    {n:"모두 정상",m:[0,0,0]},
    {n:"1번 오류",m:[1,0,0]},
    {n:"2번 오류",m:[0,1,0]},
    {n:"1·2번 오류",m:[1,1,0]}
  ];
  return {id:"redundancy",title:"하나가 고장 나도",sub:"부품을 직렬·병렬로 잇고, 다수결 투표와 공통 원인까지 계산해요.",legend:CALC,real:"실제로는",
    init:()=>({step:0,n:3,p:90,err:1,vp:90,beta:0}),
    enter:S=>{
      if(S.step===0){ S.n=3; S.p=90; }
      if(S.step===1){ S.n=2; S.p=90; }
      if(S.step===3){ S.err=1; }
      if(S.step===4){ S.vp=90; }
      if(S.step===5){ S.beta=0; }
    },
    acts:{},
    goals:[["직렬 연결의 신뢰도",0],["병렬 연결의 신뢰도",1],["셋 중 둘 다수결 투표",3],["투표가 유리한 조건",4],["공통 원인 고장의 위험",5]],
    hud:S=>{
      const s=S.step, n=Math.round(S.n), p=S.p/100;
      if(s===0) return [["연결","직렬 "+n+"개",0],["하나 신뢰도",S.p+"%",0],["전체 신뢰도",fp(ser(p,n)),1]];
      if(s===1) return [["연결","병렬 "+n+"개",0],["하나 신뢰도",S.p+"%",0],["전체 신뢰도",fp(par(p,n)),1]];
      if(s===2) return [["직렬 3개",fp(ser(.9,3)),0],["병렬 3개",fp(par(.9,3)),1]];
      if(s===3){ const m=ERRS[S.err].m, ok=3-m.reduce((a,b)=>a+b); return [["정상 센서",ok+" / 3개",1],["최종 출력",ok>=2?"25° (정상)":"99° (오류)",1]]; }
      if(s===4){ const vp=S.vp/100; return [["부품 1개",fp(vp),0],["셋 중 둘",fp(vote(vp)),1],["병렬 3개",fp(par(vp,3)),0]]; }
      const c=ccf(.1,S.beta/100);
      return [["공통 원인",S.beta+"%",1],["전체 신뢰도",fp(c.r),1],["고장 확률",(c.f*100).toFixed(1)+"%",1]];
    },
    steps:[
      {n:"직렬 연결",k:"직접 해보기",h:"한 줄로 이으면 하나만 멈춰도 끝나요",
       b:`<p>차례로 이으면 <b>모두 멀쩡해야</b> 작동해요. 부품이 늘수록 신뢰도가 내려가요.</p>`,
       c:S=>{
         const n=Math.round(S.n), p=S.p/100, r=ser(p,n);
         return ctl(range("부품 개수","n",n,1,4,1,n+"개","1개","4개")+range("부품 하나 신뢰도","p",S.p,70,98,2,S.p+"%","70%","98%"))+
           `<p>${p.toFixed(2)}을 ${n}번 곱하면 전체 신뢰도는 <b>${fp(r)}</b>예요.</p>`;
       },
       scene:S=>{
         const n=Math.round(S.n), p=S.p/100, r=ser(p,n);
         const inp={id:"in0",x:-225,y:-24,z:0,w:34,d:48,h:40,tone:"dark"};
         const out={id:"out0",x:165,y:-30,z:0,w:62,d:60,h:10+r*135,tone:r>=.85?"acc":r>=.7?"sun":"bad",grow:1};
         const sp=n>1?220/(n-1):0, xs=Array.from({length:n},(_,i)=>n===1?-30:-140+i*sp);
         const U=xs.map((x,i)=>({id:"u"+i,...CYL,x:x-24,y:-24,z:0,w:48,d:48,h:42,tone:"acc"}));
         const W=[{p:[[-191,0,20],[xs[0]-24,0,20]],tone:"acc",arrow:1}];
         for(let i=0;i<n-1;i++) W.push({p:[[xs[i]+24,0,20],[xs[i+1]-24,0,20]],tone:"acc",arrow:1});
         W.push({p:[[xs[n-1]+24,0,20],[165,0,20]],tone:"acc",arrow:1});
         return {B:[inp,...U,out],W,L:[above(inp,"입력",{tone:"mute"}),above(out,`전체 ${fp(r)}`,{tone:r<.75?"bad":""})]};
       }},
      {n:"병렬 연결",k:"직접 해보기",h:"나란히 두면 하나가 멈춰도 버텨요",
       b:`<p>나란히 두면 <b>모두 동시에 멈출 때만</b> 실패해요. 여분 하나로 크게 튼튼해져요.</p>`,
       c:S=>{
         const n=Math.round(S.n), p=S.p/100, r=par(p,n);
         return ctl(range("나란히 둔 개수","n",n,1,4,1,n+"개","1개","4개")+range("부품 하나 신뢰도","p",S.p,50,95,5,S.p+"%","50%","95%"))+
           `<p>모두 멈출 확률 ${(Math.pow(1-p,n)*100).toFixed(2)}%를 빼면 <b>${fp(r)}</b>예요.</p>`;
       },
       scene:S=>{
         const n=Math.round(S.n), p=S.p/100, r=par(p,n);
         const inp={id:"in0",x:-215,y:-24,z:0,w:34,d:48,h:40,tone:"dark"};
         const out={id:"out0",x:155,y:-30,z:0,w:62,d:60,h:10+r*135,tone:"acc",grow:1};
         const U=[], W=[];
         for(let i=0;i<n;i++){
           const yc=-(n-1)*32+i*64;
           U.push({id:"u"+i,...CYL,x:-34,y:yc-22,z:0,w:44,d:44,h:38,tone:"acc"});
           W.push({p:[[-181,0,18],[-110,0,18],[-110,yc,18],[-34,yc,18]],tone:"acc",arrow:1});
           W.push({p:[[10,yc,18],[85,yc,18],[85,0,18],[155,0,18]],tone:"acc",arrow:1});
         }
         return {B:[inp,...U,out],W,L:[above(inp,"입력",{tone:"mute"}),above(out,`전체 ${fp(r)}`,{tone:"sun"})]};
       }},
      {n:"직렬 vs 병렬",k:"원리",h:"가운데 하나가 멈췄을 때의 차이예요",
       b:`<p>신뢰도 90% 부품 3개 중 <b>가운데 하나</b>가 고장 난 모습이에요. 직렬은 길이 끊기고, 병렬은 옆길로 이어져요.</p>`,
       r:`여객기 유압 계통이나 데이터센터 전원은 핵심 장치를 둘 이상 나란히 둬요.`,
       scene:()=>{
         const B=[], W=[];
         [-155,-55,45].forEach((x,i)=>{
           B.push({id:"sa"+i,...CYL,x,y:-140,z:0,w:42,d:42,h:i===1?16:38,tone:i===1?"bad":"acc"});
         });
         W.push({p:[[-113,-119,16],[-55,-119,16]],tone:"acc",arrow:1});
         W.push({p:[[-13,-119,16],[45,-119,16]],tone:"bad"});
         W.push({p:[[87,-119,16],[155,-119,16]],tone:"bad"});
         const sb={id:"sb",x:155,y:-145,z:0,w:58,d:52,h:10+ser(.9,3)*125,tone:"bad",grow:1};
         [-15,45,105].forEach((y,i)=>{
           B.push({id:"pa"+i,...CYL,x:-55,y,z:0,w:42,d:42,h:i===1?16:38,tone:i===1?"bad":"acc"});
           W.push({p:[[-155,66,16],[-105,66,16],[-105,y+21,16],[-55,y+21,16]],tone:i===1?"bad":"acc"});
           W.push({p:[[-13,y+21,16],[85,y+21,16],[85,66,16],[155,66,16]],tone:i===1?"bad":"acc",arrow:i!==1?1:0});
         });
         const pb={id:"pb",x:155,y:40,z:0,w:58,d:52,h:10+par(.9,3)*125,tone:"acc",grow:1};
         B.push(sb,pb);
         return {B,W,L:[above(sb,`직렬 ${fp(ser(.9,3))}`,{tone:"bad"}),above(pb,`병렬 ${fp(par(.9,3))}`,{tone:"sun"})]};
       }},
      {n:"셋 중 둘 투표",k:"직접 해보기",h:"틀린 신호를 다수결로 걸러 내요",
       b:`<p>센서가 틀린 값을 낼 때 셋 중 <b>둘 이상 같은 쪽</b>을 골라요.</p>`,
       c:S=>{
         const m=ERRS[S.err].m, ok=3-m.reduce((a,b)=>a+b);
         return ctl(picks("오류 상황","err",ERRS.map(e=>e.n),S.err))+
           `<p>${ok>=2?"정상 둘 이상이 같은 값을 내 잘못된 신호를 걸렀어요.":"둘 이상 동시에 틀리면 다수결도 틀린 값을 골라요."}</p>`;
       },
       r:`비행기나 우주선에는 컴퓨터 여러 대가 따로 계산한 값을 서로 비교하는 것이 많아요.`,
       scene:S=>{
         const m=ERRS[S.err].m, ok=3-m.reduce((a,b)=>a+b), B=[], W=[];
         [-115,-25,65].forEach((y,i)=>{
           const bad=m[i];
           B.push({id:"sn"+i,x:-195,y,z:0,w:72,d:50,h:34,top:bad?"99°":"25°",ts:20,tone:bad?"bad":"acc"});
           W.push({p:[[-123,y+25,16],[-55,y+25,16],[-55,0,16],[-15,0,16]],tone:bad?"bad":"acc",arrow:1});
         });
         const vot={id:"vot",x:-15,y:-40,z:0,w:92,d:80,h:48,top:"다수결",ts:20,tone:"dark"};
         const vout={id:"vout",x:155,y:-30,z:0,w:72,d:60,h:42,top:ok>=2?"25°":"99°",ts:22,tone:ok>=2?"acc":"bad"};
         W.push({p:[[77,0,16],[155,0,16]],tone:ok>=2?"acc":"bad",arrow:1});
         B.push(vot,vout);
         return {B,W,L:[
           above(vot,ok>=2?"정상 2표 이상":"오류 2표 이상",{dy:-48,tone:ok>=2?"sun":"bad"}),
           above(vout,ok>=2?"정상 출력":"오류 출력",{dy:-48,tone:ok>=2?"":"bad"})
         ]};
       }},
      {n:"투표의 조건",k:"직접 해보기",h:"부품이 믿을 만해야 투표가 이득이에요",
       b:`<p>셋 중 둘 투표의 신뢰도는 <b>3p² − 2p³</b>예요. 50% 아래로 내려 보세요.</p>`,
       c:S=>{
         const p=S.vp/100, r1=p, rv=vote(p);
         return ctl(range("부품 하나 신뢰도","vp",S.vp,20,98,2,S.vp+"%","20%","98%"))+
           `<p>${S.vp>50?`투표(<b>${fp(rv)}</b>)가 1개(${fp(r1)})보다 높아요.`:S.vp===50?"50%에서는 1개와 투표가 똑같아요.":`50% 미만이면 투표(<b>${fp(rv)}</b>)가 오히려 더 낮아요.`}</p>`;
       },
       scene:S=>{
         const p=S.vp/100, vals=[p,vote(p),par(p,3)], names=["1개","투표","병렬 3"];
         const B=[], L=[];
         vals.forEach((v,i)=>{
           const x=-170+i*135, tone=i===1?(v>p?"sun":"bad"):i===2?"acc":"";
           const b={id:"vr"+i,x,y:-40,z:0,w:72,d:60,h:10+v*155,tone,grow:1};
           B.push(b,{id:"vt"+i,x,y:54,z:0,w:72,d:44,h:10,top:names[i],ts:17});
           L.push(above(b,fp(v),{tone:i===1&&v<p?"bad":""}));
         });
         return {B,L};
       }},
      {n:"공통 원인",k:"직접 해보기",h:"같은 원인을 공유하면 함께 멈춰요",
       b:`<p>병렬 둘(각 90%)이 <b>같은 전원</b>을 쓸 때 고장 확률이에요.</p>`,
       c:S=>{
         const c=ccf(.1,S.beta/100);
         return ctl(range("공통 원인 비율","beta",S.beta,0,50,5,S.beta+"%","독립","공유 큼"))+
           `<p>${S.beta===0?"독립이면 둘 다 멈출 확률은 <b>1.0%</b>예요.":`공통 원인 ${S.beta}%면 고장 확률이 <b>${(c.f*100).toFixed(1)}%</b>로 커져요.`}</p>`;
       },
       r:`발전기를 다른 층에 두어 공통 원인을 끊어요.`,
       scene:S=>{
         const c=ccf(.1,S.beta/100), has=S.beta>0;
         const src={id:"ccf",...CYL,x:-205,y:-34,z:0,w:66,d:66,h:62,tone:has?"bad":"dark"};
         const u0={id:"cu0",...CYL,x:-45,y:-88,z:0,w:52,d:52,h:40,tone:"acc"};
         const u1={id:"cu1",...CYL,x:-45,y:36,z:0,w:52,d:52,h:40,tone:"acc"};
         const hInd=Math.max(4,c.qi*c.qi*1800), hCom=c.qc*(1-c.qi*c.qi)*1800;
         const bInd={id:"bind",x:135,y:-30,z:0,w:66,d:58,h:hInd,tone:"sun",grow:1};
         const B=[src,u0,u1,bInd];
         if(hCom>1) B.push({id:"bcom",x:135,y:-30,z:hInd,w:66,d:58,h:hCom,tone:"bad",grow:1});
         const W=[
           {p:[[-139,-1,26],[-92,-1,26],[-92,-62,26],[-45,-62,26]],tone:has?"bad":"mute",arrow:1},
           {p:[[-139,-1,26],[-92,-1,26],[-92,62,26],[-45,62,26]],tone:has?"bad":"mute",arrow:1},
           {p:[[7,-62,18],[75,-62,18],[75,-1,18],[135,-1,18]],tone:"acc"},
           {p:[[7,62,18],[75,62,18],[75,-1,18],[135,-1,18]],tone:"acc"}
         ];
         return {B,W,L:[
           above(src,"공유 전원",{tone:has?"bad":"mute"}),
           {id:"cfp",x:168,y:-1,z:hInd+hCom,dy:-26,text:`고장 ${(c.f*100).toFixed(1)}%`,tone:has?"bad":"sun"}
         ]};
       }}
    ]};
})();

/* ═════════ 3. 여러 겹으로 막기 ═════════ */
const L3=(()=>{
  const slice=(i,x,hz,hh,tone="sun")=>{
    const H=116, B=[];
    if(hz>2) B.push({id:`s${i}b`,x,y:-76,z:0,w:18,d:132,h:hz,tone});
    if(H-hz-hh>2) B.push({id:`s${i}t`,x,y:-76,z:hz+hh,w:18,d:132,h:H-hz-hh,tone});
    B.push({id:`s${i}l`,x,y:-76,z:hz,w:18,d:36,h:hh,tone});
    B.push({id:`s${i}r`,x,y:20,z:hz,w:18,d:36,h:hh,tone});
    return B;
  };
  const runTrials=(S,count)=>{
    const L=S.simL+2, p=.3;
    let last=null;
    for(let k=0;k<count;k++){
      const pass=[]; let stopped=-1;
      for(let i=0;i<L;i++){
        const ok=Math.random()<p; pass.push(ok);
        if(!ok&&stopped<0){ stopped=i; break; }
      }
      while(pass.length<L) pass.push(false);
      S.tries++;
      if(stopped<0) S.hits++; else S.stops[stopped]++;
      last={pass,stopped};
    }
    S.last=last;
  };
  return {id:"defense-in-depth",title:"여러 겹으로 막기",sub:"치즈 조각 방어막을 직접 쏘아 보고, 안전한 고장과 실수 방지 모양을 익혀요.",legend:EX,real:"실제로는",
    init:()=>({step:0,layers:3,hole:30,simL:1,tries:0,hits:0,stops:[0,0,0,0],last:null,fs:1,cut:0,ang:0,shape:0,flip:0}),
    enter:S=>{
      if(S.step===1){ S.layers=3; S.hole=30; }
      if(S.step===2){ S.simL=1; S.tries=0; S.hits=0; S.stops=[0,0,0,0]; S.last=null; }
      if(S.step===3){ S.fs=1; S.cut=0; S.ang=0; }
      if(S.step===4){ S.shape=0; S.flip=0; }
    },
    changed:(S,k)=>{ if(k==="simL"){ S.tries=0; S.hits=0; S.stops=[0,0,0,0]; S.last=null; } },
    acts:{
      shoot1:S=>runTrials(S,1),
      shoot50:S=>runTrials(S,50),
      spin:(S,dt)=>{
        if(S.cut===1&&S.fs===1) return false;
        S.ang+=dt*(S.cut?4.2:2.4);
        return true;
      }
    },
    goals:[["구멍 난 치즈 방어막",0],["겹칠수록 줄어드는 통과 확률",1],["실제 확률 시뮬레이션",2],["고장 나도 안전하게 멈추기",3],["실수를 막는 모양 설계",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방어막","4겹",0],["이번 결과","2겹에서 막힘",1]];
      if(s===1){ const L=Math.round(S.layers), p=Math.pow(S.hole/100,L); return [["방어막",L+"겹",0],["한 겹 구멍",S.hole+"%",0],["모두 뚫릴 확률",(p*100).toFixed(2)+"%",1]]; }
      if(s===2){ const L=S.simL+2, th=Math.pow(.3,L), ob=S.tries?S.hits/S.tries:0; return [["시도",S.tries+"번",0],["실제 뚫림",`${S.hits}번 (${(ob*100).toFixed(1)}%)`,1],["이론 확률",(th*100).toFixed(2)+"%",0]]; }
      if(s===3){ const stop=S.cut===1&&S.fs===1, run=S.cut===1&&S.fs===0; return [["전원",S.cut?"끊어짐":"정상",1],["브레이크",stop?"잠김 (안전)":run?"풀림 (위험)":"열림",1]]; }
      if(s===4){ const blk=S.shape===1&&S.flip===1, bad=S.shape===0&&S.flip===1; return [["모양",S.shape?"비대칭":"대칭",0],["결과",blk?"물리적으로 막힘":bad?"잘못 끼워짐!":"정상 연결",1]]; }
      return [["가장 강한 대책","위험 없애기",1],["가장 약한 대책","주의하기",0]];
    },
    steps:[
      {n:"치즈 방어막",k:"개념",h:"방어막 하나는 늘 빈틈이 있어요",
       b:`<p>안전장치를 구멍 뚫린 치즈 조각에 비유해요. 한 겹은 뚫려도 <b>다음 겹의 구멍 위치가 다르면</b> 사고를 막아요.</p>`,
       r:`구멍이 한 줄로 겹치는 드문 순간에만 사고가 일어나요. 그래서 서로 다른 방식의 방어막을 겹쳐요.`,
       scene:()=>{
         const xs=[-150,-55,40,135], hs=[52,14,70,22], B=[];
         xs.forEach((x,i)=>B.push(...slice(i,x,hs[i],34,i===1?"acc":"sun")));
         const tgt={id:"tgt",...CYL,x:192,y:-32,z:0,w:46,d:46,h:64,tone:"acc"};
         B.push(tgt);
         return {B,W:[{p:[[-225,-10,68],[-55,-10,68]],tone:"bad",arrow:1,over:1}],L:[
           {id:"hz",x:-220,y:-10,z:24,dy:24,text:"위험 진입",tone:"bad"},
           {id:"bl",x:-46,y:-10,z:124,dy:-26,text:"2겹에서 막힘",tone:"sun"},
           above(tgt,"보호 대상")
         ]};
       }},
      {n:"겹칠수록",k:"직접 해보기",h:"겹이 늘수록 뚫릴 확률이 줄어요",legend:CALC,
       b:`<p>각 방어막이 독립이면, 모두 뚫릴 확률은 <b>한 겹 확률을 거듭 곱한 값</b>이에요.</p>`,
       c:S=>{
         const L=Math.round(S.layers), p=Math.pow(S.hole/100,L);
         return ctl(range("방어막 겹 수","layers",L,1,4,1,L+"겹","1겹","4겹")+range("한 겹이 뚫릴 확률","hole",S.hole,10,50,5,S.hole+"%","작음","큼"))+
           `<p>${L}겹을 모두 뚫을 확률은 <b>${(p*100).toFixed(2)}%</b>예요.</p>`;
       },
       scene:S=>{
         const L=Math.round(S.layers), p=Math.pow(S.hole/100,L), hh=14+S.hole*1.05, B=[];
         const x0=-165, sp=L>1?260/(L-1):0;
         for(let i=0;i<L;i++){
           const hz=Math.min(112-hh,[50,12,64,24][i]);
           B.push(...slice(i,x0+i*sp,hz,hh,"sun"));
         }
         const pg={id:"pg",x:170,y:-36,z:0,w:62,d:54,h:8+p*140,tone:p>.1?"bad":"acc",grow:1};
         B.push(pg);
         return {B,L:[
           {id:"lb",x:x0+9,y:-10,z:118,dy:-24,text:`방어막 ${L}겹`,tone:"mute"},
           above(pg,`뚫림 ${(p*100).toFixed(1)}%`,{tone:p>.1?"bad":"sun"})
         ]};
       }},
      {n:"확률 실험",k:"직접 해보기",h:"위험을 실제로 쏘아 확인해요",legend:"한 겹당 30% 확률로 구멍이 맞는 실제 무작위 시뮬레이션이에요.",
       b:`<p>한 겹당 30%로 뚫려요. 앞 막대는 각 겹이 막은 수예요.</p>`,
       c:S=>{
         const L=S.simL+2, th=Math.pow(.3,L);
         return ctl(picks("방어막 개수","simL",["2겹","3겹","4겹"],S.simL)+`<div style="height:6px"></div>`+
           act("shoot1","위험 1번 보내기")+act("shoot50","50번 한꺼번에",1))+
           `<p>${S.tries?`${S.tries}번 중 <b>${S.hits}번</b> 뚫림 (이론 ${(th*100).toFixed(1)}%)`:"50번을 눌러 이론 확률과 비교해 봐요."}</p>`;
       },
       scene:S=>{
         const L=S.simL+2, B=[], W=[], x0=-165, sp=255/(L-1), xs=Array.from({length:L},(_,i)=>x0+i*sp);
         const maxS=Math.max(1,...S.stops.slice(0,L));
         const last=S.last, breached=last&&last.stopped<0;
         xs.forEach((x,i)=>{
           const passed=last&&last.pass[i], hitHere=last&&last.stopped===i;
           const hz=passed?44:(i%2?10:70);
           B.push(...slice(i,x,hz,32,hitHere?"acc":"sun"));
           B.push({id:"st"+i,x:x-10,y:82,z:0,w:38,d:34,h:4+(S.stops[i]/maxS)*56,tone:"acc",grow:1});
         });
         const tgt={id:"tgt",...CYL,x:172,y:-32,z:0,w:48,d:48,h:64,tone:breached?"bad":"acc"};
         B.push(tgt);
         if(last){
           const endX=breached?172:xs[last.stopped];
           W.push({p:[[-225,-10,60],[endX,-10,60]],tone:"bad",arrow:1,over:1});
         }
         const Lbl=[above(tgt,breached?"뚫림!":last?`${last.stopped+1}겹 차단`:"대기 중",{tone:breached?"bad":"sun"})];
         if(S.tries) Lbl.push({id:"stlbl",x:xs[0]+9,y:99,z:64,dy:-22,text:`1겹 ${S.stops[0]}번`,tone:"mute"});
         return {B,W,L:Lbl};
       }},
      {n:"페일 세이프",k:"직접 해보기",h:"고장 나도 멈추게 해요",
       b:`<p>전원이 끊길 때 브레이크를 비교해 봐요.</p>`,
       c:S=>ctl(picks("설계 방식","fs",["고장 시 풀림","고장 시 잠김"],S.fs)+picks("전원·공기압","cut",["정상","끊어짐"],S.cut)+`<div style="height:6px"></div>`+playBtn("spin","바퀴 돌려 보기",16))+
         `<p>${S.cut===0?(S.fs?"전원으로 스프링을 눌러 열고 있어요.":"전원이 있어야 브레이크를 밀 수 있어요."):S.fs?"엘리베이터 브레이크처럼 전원이 끊기면 스프링이 잠가요.":"정전되면 브레이크가 풀려 계속 돌아요."}</p>`,
       scene:S=>{
         const clamp=S.cut===1&&S.fs===1, gap=clamp?0:24, danger=S.cut===1&&S.fs===0;
         const sx0=-2+gap, sx1=70, L=sx1-sx0;
         const B=[
           {id:"fbase",x:-138,y:-36,z:0,w:236,d:72,h:10,tone:"dark thin"},
           {id:"wpost",x:-102,y:-34,z:10,w:28,d:18,h:86,tone:"dark"},
           {id:"whl",axis:"y",p:gearP(12,.11),rot:S.ang,x:-146,y:-15,z:22,w:116,d:30,h:116,tone:danger?"bad":"dark"},
           {id:"hub",...WHEEL,x:-104,y:16,z:64,w:32,d:10,h:32,tone:"sun"},
           {id:"sfoot",x:-20+gap,y:-12,z:10,w:14,d:24,h:40,tone:"dark thin"},
           {id:"spad",x:-30+gap,y:-14,z:52,w:10,d:28,h:56,tone:clamp?"acc":danger?"bad":"sun"},
           {id:"shoe",x:-20+gap,y:-15,z:50,w:14,d:30,h:60,tone:"dark"},
           {id:"fwall",x:74,y:-22,z:10,w:22,d:44,h:104,tone:"dark"},
           {id:"pwr",...CYL,x:156,y:-24,z:0,w:54,d:54,h:54,tone:S.cut?"bad":"acc"}
         ];
         if(S.fs){
           const pts=[[sx0,80],[sx0+L*.16,96],[sx0+L*.38,64],[sx0+L*.62,96],[sx0+L*.84,64],[sx1,80]];
           for(let i=0;i<5;i++) B.push(rod("spr"+i,pts[i],pts[i+1],{width:7,y:i%2?0:-8,t:7,tone:"sun thin"}));
         }else{
           B.push({id:"spr0",x:sx0,y:-5,z:75,w:L,d:10,h:10,tone:S.cut?"bad thin":"acc thin"});
         }
         const W=[{p:[[156,3,38],[96,3,38]],tone:S.cut?"bad":"acc",arrow:1,over:1}];
         return {B,W,V:[[-160,-40,0],[225,45,160]],L:[
           {id:"wl",x:-88,y:0,z:146,dy:-26,text:clamp?"안전하게 멈춤":danger?"멈추지 못함!":"회전 중",tone:clamp?"sun":danger?"bad":""},
           above(B[8],S.cut?"전원 끊어짐":"전원 정상",{tone:S.cut?"bad":""})
         ]};
       }},
      {n:"실수 막는 모양",k:"직접 해보기",h:"잘못 끼울 수 없게 만들어요",
       b:`<p><b>물건의 모양</b>으로 실수를 막는 설계(포카요케)예요.</p>`,
       c:S=>{
         const blk=S.shape===1&&S.flip===1, bad=S.shape===0&&S.flip===1;
         return ctl(picks("단자 모양","shape",["대칭","비대칭"],S.shape)+picks("끼우는 방향","flip",["바른 방향","거꾸로"],S.flip))+
           `<p>${blk?"병원 가스 연결구나 SIM 카드처럼 돌출부가 벽에 걸려 안 들어가요.":bad?"모양이 대칭이라 거꾸로도 그대로 끼워져 버려요.":"바른 방향이라 딱 맞게 연결됐어요."}</p>`;
       },
       scene:S=>{
         const blk=S.shape===1&&S.flip===1, bad=S.shape===0&&S.flip===1;
         const px=blk?-14:28, pTone=blk?"sun":bad?"bad":"acc";
         const B=[
           {id:"skb",x:30,y:-44,z:0,w:108,d:88,h:16,tone:"dark"},
           {id:"skl",x:30,y:-44,z:16,w:82,d:12,h:52,tone:"dark"},
           {id:"skk",x:112,y:-44,z:16,w:26,d:88,h:52,tone:"dark"},
           {id:"skt",x:30,y:-44,z:68,w:108,d:88,h:14,tone:"dark"},
           {id:"pcab",x:px-122,y:-9,z:32,w:50,d:18,h:18,tone:"dark thin"},
           {id:"plb",x:px-72,y:-32,z:12,w:72,d:64,h:58,tone:pTone},
           {id:"pn0",x:px,y:-14,z:35,w:38,d:9,h:12,tone:"sun"},
           {id:"pn1",x:px,y:-1,z:35,w:38,d:9,h:12,tone:"sun"},
           {id:"pol",x:px-60,y:S.flip?10:-26,z:70,w:48,d:16,h:6,tone:S.flip?"bad":"sun"}
         ];
         if(S.shape===1){
           B.push({id:"skg",x:30,y:12,z:16,w:26,d:30,h:52,tone:"sun"});
           B.push({id:"plk",x:px,y:S.flip?14:-30,z:20,w:42,d:14,h:44,tone:blk?"bad":"sun"});
         }
         return {B,L:[
           {id:"pl",x:px-52,y:0,z:82,dy:-26,text:S.flip?"거꾸로 듦":"바른 방향",tone:S.flip?"bad":"mute"},
           {id:"sk",x:96,y:0,z:94,dy:-26,text:blk?"모양이 막아 줌":bad?"잘못 연결됨!":"정상 연결",tone:blk?"sun":bad?"bad":""}
         ]};
       }},
      {n:"안전의 순서",k:"원리",h:"주의하라는 말보다 구조가 먼저예요",
       b:`<p>사람은 누구나 피곤하거나 바쁘면 실수해요. 그래서 “조심하자”보다 <b>실수해도 사고가 안 나는 구조</b>를 먼저 만들어요.</p>`,
       scene:()=>{
         const items=[
           {t:"1. 위험 없애기",w:260,h:42,y:-150,tone:"acc"},
           {t:"2. 구조로 막기",w:216,h:34,y:-60,tone:"acc"},
           {t:"3. 경고와 절차",w:176,h:26,y:30,tone:"sun"},
           {t:"4. 주의하기",w:136,h:18,y:120,tone:"bad"}
         ];
         const B=items.map((it,i)=>({id:"lv"+i,x:-it.w/2,y:it.y,z:0,w:it.w,d:58,h:it.h,top:it.t,ts:19,tone:it.tone,delay:i*90}));
         return {B,L:[
           {id:"hi",x:175,y:-121,z:42,dy:-12,text:"가장 확실함"},
           {id:"lo",x:130,y:149,z:18,dy:-12,text:"실수에 약함",tone:"bad"}
         ]};
       }}
    ]};
})();

/* ═════════ 4. 실제 사고에서 배우기 ═════════ */
const L4=(()=>{
  const H_DECK=[[-34,74],[-26,74],[-26,62],[26,62],[26,74],[34,74],[34,42],[26,42],[26,54],[-26,54],[-26,42],[-34,42]];
  const rodX=(id,[y1,z1],[y2,z2],{x=0,w=6,width=5,tone="acc thin"}={})=>{
    const L=Math.hypot(y2-y1,z2-z1)||1, n=[-(z2-z1)/L*width/2,(y2-y1)/L*width/2];
    const pt=[[y1+n[0],z1+n[1]],[y2+n[0],z2+n[1]],[y2-n[0],z2-n[1]],[y1-n[0],z1-n[1]]];
    const ys=pt.map(q=>q[0]), zs=pt.map(q=>q[1]), y0=Math.min(...ys), d=Math.max(.1,Math.max(...ys)-y0), z0=Math.min(...zs), h=Math.max(.1,Math.max(...zs)-z0);
    return {id,x,y:y0,z:z0,w,d,h,axis:"x",p:pt.map(q=>[(q[0]-y0)/d-.5,(q[1]-z0)/h-.5]),tone};
  };
  const arcPts=(cx,cz,rx,rz,a0,a1,n=10)=>Array.from({length:n+1},(_,i)=>{ const a=a0+(a1-a0)*i/n; return [cx+Math.cos(a)*rx,cz+Math.sin(a)*rz]; });
  const FW_TOP=[[-140,75],...arcPts(-30,75,38,35,Math.PI,0,10),[80,75],[80,136],[-140,136]];
  const FW_BOT=[[-140,14],[80,14],[80,75],...arcPts(-30,75,38,35,0,-Math.PI,10),[-140,75]];
  return {id:"real-accidents",title:"실제 사고에서 배우기",sub:"조사가 끝난 네 사고의 공학적 원인과 무엇을 고쳤는지 살펴봐요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,br:0,wind:7,bt:0,win:0,cyc:50,jnt:0,temp:2,ship:0,fld:5}),
    enter:S=>{
      if(S.step===1){ S.br=0; S.wind=7; S.bt=0; }
      if(S.step===2){ S.win=0; S.cyc=50; }
      if(S.step===3){ S.jnt=0; S.temp=2; }
      if(S.step===4){ S.ship=0; S.fld=5; }
    },
    acts:{
      blow:(S,dt)=>{ S.bt+=dt; return true; }
    },
    goals:[["실패에서 배우는 공학",0],["타코마 다리: 바람과 트러스",1],["코멧 여객기: 둥근 창문",2],["챌린저호: 추위와 고무 링",3],["타이타닉: 높은 격벽과 규칙",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["살펴볼 사례","4가지",0],["초점","원인과 개선",1]];
      if(s===1){ const amp=S.br?S.wind*.008:Math.max(.02,Math.max(0,S.wind-3)*.075); return [["다리 구조",S.br?"트러스":"막힌 판",1],["비틀림 흔들림",amp>.2?"매우 큼":amp>.08?"보통":"아주 작음",1]]; }
      if(s===2){ const f=Math.min(100,Math.round(S.cyc*(S.win?.22:1.05))); return [["창문 모양",S.win?"둥근 모서리":"네모 모서리",1],["모서리 피로",f+"%",1]]; }
      if(s===3){ const et=S.jnt?Math.max(S.temp,18):S.temp, el=1/(1+Math.exp(-(et-8)/3.2)), ok=S.jnt===1||el>=.45; return [["기온",S.temp+"°C",0],["고무 탄성",Math.round(el*100)+"%",1],["밀봉",ok?"유지":"가스 누출!",1]]; }
      if(s===4){ const fl=Math.round(S.fld), sp=S.ship===0&&fl>=5; return [["격벽",S.ship?"위까지 막힘":"위쪽이 트임",1],["상태",sp?"격벽 위로 넘침":"침수 막아 냄",1]]; }
      return [["핵심 교훈","원인 규명과 기준 개선",1]];
    },
    steps:[
      {n:"네 가지 사례",k:"개념",h:"공학은 실패를 고치며 안전해졌어요",
       b:`<p>큰 사고가 나면 공학자들은 원인을 끝까지 찾아내 설계와 기준을 고쳐요.</p><p>조사가 끝난 네 사례에서 <b>무엇이 문제였고 무엇을 고쳤는지</b> 봐요.</p>`,
       scene:()=>({B:[
         {id:"c0p0",x:-158,y:-154,z:0,w:12,d:24,h:48,tone:"dark thin"},
         {id:"c0p1",x:-84,y:-154,z:0,w:12,d:24,h:48,tone:"dark thin"},
         {id:"c0d0",x:-174,y:-150,z:18,w:16,d:16,h:8,tone:"acc thin"},
         {id:"c0d1",x:-146,y:-150,z:18,w:62,d:16,h:8,tone:"acc thin"},
         {id:"c0d2",x:-72,y:-150,z:18,w:16,d:16,h:8,tone:"acc thin"},
         {id:"c0t",x:-173,y:-100,z:0,w:116,d:44,h:10,top:"타코마 다리",ts:17},
         {id:"c1f",axis:"x",p:circleP(20),x:56,y:-162,z:10,w:92,d:20,h:18,tone:"sun thin"},
         prism("c1n",[[148,12],[164,18],[148,26]],{axis:"y",y:-159,t:14,tone:"dark thin"}),
         prism("c1w0",[[86,-163],[114,-163],[96,-194],[82,-194]],{axis:"z",z:15,t:5,tone:"thin"}),
         prism("c1w1",[[86,-141],[114,-141],[96,-110],[82,-110]],{axis:"z",z:15,t:5,tone:"thin"}),
         prism("c1tl",[[56,28],[74,28],[62,50],[56,50]],{axis:"y",y:-155,t:6,tone:"sun thin"}),
         {id:"c1t",x:45,y:-100,z:0,w:116,d:44,h:10,top:"코멧 여객기",ts:17},
         {id:"c2f",...CYL,x:-127,y:50,z:0,w:20,d:20,h:8,tone:"dark thin"},
         {id:"c2c",...CYL,x:-130,y:47,z:8,w:26,d:26,h:34,tone:"sun thin"},
         {id:"c2n",...CYL,x:-126,y:51,z:42,w:18,d:18,h:10,tone:"sun thin"},
         {id:"c2tp",...CYL,x:-122,y:55,z:52,w:10,d:10,h:6,tone:"dark thin"},
         {id:"c2b0",...CYL,x:-148,y:52,z:0,w:16,d:16,h:40,tone:"thin"},
         {id:"c2b1",...CYL,x:-102,y:52,z:0,w:16,d:16,h:40,tone:"thin"},
         {id:"c2t",x:-173,y:104,z:0,w:116,d:44,h:10,top:"챌린저호",ts:17},
         prism("c3h",[[42,62],[64,46],[156,46],[164,62],[156,78],[64,78]],{axis:"z",z:0,t:18,tone:"dark thin"}),
         {id:"c3u",x:72,y:50,z:18,w:74,d:24,h:14,tone:"thin"},
         {id:"c3s0",...CYL,x:80,y:56,z:32,w:12,d:12,h:18,tone:"sun thin"},
         {id:"c3s1",...CYL,x:102,y:56,z:32,w:12,d:12,h:18,tone:"sun thin"},
         {id:"c3s2",...CYL,x:124,y:56,z:32,w:12,d:12,h:18,tone:"sun thin"},
         {id:"c3t",x:45,y:104,z:0,w:116,d:44,h:10,top:"타이타닉",ts:17}
       ],W:[{p:[[-174,-142,24],[-152,-142,48],[-115,-142,28],[-78,-142,48],[-56,-142,24]],tone:"solid",over:1}]})},
      {n:"타코마 다리",k:"직접 해보기",h:"막힌 판이 비틀렸어요",
       b:`<p>옆이 막힌 판이라 바람에 비틀림 진동이 커졌어요.</p>`,
       c:S=>ctl(picks("다리 구조","br",["막힌 판","트러스 (고친 뒤)"],S.br)+range("바람 세기","wind",S.wind,1,10,1,S.wind+"단계","약함","강함")+`<div style="height:6px"></div>`+playBtn("blow","바람 불어 보기",16))+
         `<p>${S.br?"<b>트러스</b>로 바람을 빼고 바람 실험을 기준에 넣었어요.":"바람을 높이면 막힌 판이 크게 비틀려요."}</p>`,
       scene:S=>{
         const amp=S.br?S.wind*.008:Math.max(.02,Math.max(0,S.wind-3)*.075);
         const ang=amp*Math.sin(S.bt*5.2+1.2);
         const B=[
           {id:"tb0",x:-50,y:-132,z:0,w:14,d:16,h:128,tone:"dark"},
           {id:"tb1",x:36,y:-132,z:0,w:14,d:16,h:128,tone:"dark"},
           {id:"tbc",x:-36,y:-130,z:108,w:72,d:12,h:14,tone:"dark"},
           {id:"tf0",x:-50,y:116,z:0,w:14,d:16,h:128,tone:"dark"},
           {id:"tf1",x:36,y:116,z:0,w:14,d:16,h:128,tone:"dark"},
           {id:"tfc",x:-36,y:118,z:108,w:72,d:12,h:14,tone:"dark"}
         ];
         if(S.br){
           const dz=Math.sin(S.bt*5.2+1.2)*amp*16;
           B.push(
             {id:"dkt",x:-34,y:-114,z:63+dz,w:68,d:228,h:7,tone:"acc thin"},
             {id:"dkbl",x:-34,y:-114,z:42+dz,w:6,d:228,h:6,tone:"acc thin"},
             {id:"dkbr",x:28,y:-114,z:42+dz,w:6,d:228,h:6,tone:"acc thin"}
           );
           const ys=[-108,-64,-20,24,68,108];
           ys.forEach((y,i)=>{
             B.push({id:"tpl"+i,x:-34,y:y-3,z:48+dz,w:6,d:6,h:15,tone:"acc thin"});
             B.push({id:"tpr"+i,x:28,y:y-3,z:48+dz,w:6,d:6,h:15,tone:"acc thin"});
             if(i<ys.length-1){
               const y1=y+4, y2=ys[i+1]-4, z1=i%2?60.5+dz:50.5+dz, z2=i%2?50.5+dz:60.5+dz;
               B.push(rodX("tdr"+i,[y1,z1],[y2,z2],{x:28,w:6,width:5,tone:"acc thin"}));
               B.push(rodX("tdl"+i,[y1,z1],[y2,z2],{x:-34,w:6,width:5,tone:"acc thin"}));
             }
           });
         }else{
           B.push(prism("deck",H_DECK,{y:-114,t:228,rot:ang,tone:amp>.2?"bad":"sun"}));
         }
         const W=[
           {p:[[-43,-124,126],[-43,-62,92],[-43,0,78],[-43,62,92],[-43,124,126]],tone:"solid",over:1},
           {p:[[43,-124,126],[43,-62,92],[43,0,78],[43,62,92],[43,124,126]],tone:"solid",over:1},
           {p:[[-43,-62,92],[-34,-62,72]],tone:"mute"},
           {p:[[-43,62,92],[-34,62,72]],tone:"mute"},
           {p:[[43,-62,92],[34,-62,72]],tone:"mute"},
           {p:[[43,62,92],[34,62,72]],tone:"mute"}
         ];
         if(S.br){
           W.push(
             {p:[[-155,-45,58],[145,-45,58]],tone:"acc",arrow:1,over:1},
             {p:[[-155,-5,54],[145,-5,54]],tone:"acc",arrow:1,over:1}
           );
         }else{
           W.push(
             {p:[[-155,-42,66],[-46,-42,66],[-28,-42,96],[12,-42,100]],tone:"bad",arrow:1,over:1},
             {p:[[-155,-6,48],[-48,-6,48],[-62,-6,22],[-22,-6,16]],tone:"bad",arrow:1,over:1}
           );
         }
         return {B,W,V:[[-175,-140,0],[185,140,145]],L:[
           {id:"wl",x:-148,y:-42,z:86,dy:-18,text:"바람",tone:"mute"},
           {id:"brs",x:138,y:42,z:42,dy:0,text:S.br?"바람이 빠져나감":amp>.2?"비틀림 진동!":"흔들림 작음",tone:S.br?"":amp>.2?"bad":"sun"}
         ]};
       }},
      {n:"코멧 여객기",k:"직접 해보기",h:"네모 창 모서리에 힘이 몰렸어요",
       b:`<p>압력이 반복되자 <b>네모 창 모서리</b>에 힘이 몰려 금속 피로가 쌓였어요.</p>`,
       r:`조사에서는 지붕에 있는 안테나 창 모서리의 리벳 구멍 근처가 금이 시작된 곳으로 꼽혔어요.`,
       c:S=>{
         const f=Math.min(100,Math.round(S.cyc*(S.win?.22:1.05)));
         return ctl(picks("창문 모양","win",["네모 (예전)","둥근 모서리 (고친 뒤)"],S.win)+range("압력 반복 (비행 횟수)","cyc",S.cyc,0,100,5,S.cyc+"%","적음","많음"))+
           `<p>${S.win?"<b>둥근 창문</b>으로 힘을 퍼뜨리고 기체를 통째로 시험하는 피로 시험을 강화했어요.":`압력이 반복되며 모서리에 금속 피로(${f}%)가 빠르게 쌓여요.`}</p>`;
       },
       scene:S=>{
         const f=Math.min(100,Math.round(S.cyc*(S.win?.22:1.05))), len=Math.min(26,Math.max(6,f*.26));
         const fbar={id:"fbar",x:132,y:-24,z:0,w:58,d:48,h:10+f*1.2,tone:f>=70?"bad":f>=35?"sun":"acc",grow:1};
         const B=[
           {id:"fcab",x:-124,y:-24,z:22,w:188,d:8,h:106,tone:"dark thin"},
           {id:"fbel",x:-140,y:-10,z:0,w:220,d:20,h:14,tone:"dark thin"},
           {id:"froof",x:-140,y:-10,z:136,w:220,d:20,h:14,tone:"thin"},
           fbar
         ];
         const W=[];
         if(S.win){
           B.push(
             prism("fwbot",FW_BOT,{y:-14,t:28}),
             prism("fwtop",FW_TOP,{y:-14,t:28})
           );
           W.push(
             {p:[[-108,16,75],[-76,16,108],[-30,16,118],[16,16,108],[48,16,75]],tone:"acc",arrow:1,over:1},
             {p:[[-108,16,75],[-76,16,42],[-30,16,32],[16,16,42],[48,16,75]],tone:"acc",arrow:1,over:1}
           );
         }else{
           B.push(
             {id:"fwb",x:-140,y:-14,z:14,w:220,d:28,h:26},
             {id:"fwt",x:-140,y:-14,z:110,w:220,d:28,h:26},
             {id:"fwl",x:-140,y:-14,z:40,w:72,d:28,h:70},
             {id:"fwr",x:8,y:-14,z:40,w:72,d:28,h:70}
           );
           if(f>5){
             const cs=[[-68,110,-1,1],[8,110,1,1],[-68,40,-1,-1],[8,40,1,-1]];
             cs.forEach(([cx,cz,dx,dz],i)=>B.push(rod("cr"+i,[cx,cz],[cx+dx*len,cz+dz*len],{width:6,y:14,t:4,tone:"bad thin"})));
           }
         }
         return {B,W,L:[
           {id:"wl",x:-30,y:0,z:170,dy:-26,text:S.win?"힘이 고르게 퍼짐":"모서리 힘 집중",tone:S.win?"":"bad"},
           above(fbar,`피로 ${f}%`,{tone:f>=70?"bad":"sun"})
         ]};
       }},
      {n:"챌린저호",k:"직접 해보기",h:"추위에 고무 링이 굳었어요",
       b:`<p>추운 날 <b>고무 링(O-링)</b>이 굳어 로켓 이음새 틈을 못 막았어요.</p>`,
       r:`전날 기술자들이 추위를 걱정해 발사를 미루자고 했지만 받아들여지지 않았어요.`,
       c:S=>{
         const et=S.jnt?Math.max(S.temp,18):S.temp, el=1/(1+Math.exp(-(et-8)/3.2)), ok=S.jnt===1||el>=.45;
         return ctl(picks("이음새 설계","jnt",["예전 이음새","고친 이음새"],S.jnt)+range("발사 날 기온","temp",S.temp,-2,24,2,S.temp+"°C","추움","따뜻함"))+
           `<p>${S.jnt?"<b>걸쇠, 추가 링, 히터</b>를 더하고 기온 기준을 강화했어요.":ok?"따뜻하면 고무 링이 탄력을 유지해 틈을 막아요.":"추워 고무가 굳으면 이음새 틈으로 가스가 새요."}</p>`;
       },
       scene:S=>{
         const et=S.jnt?Math.max(S.temp,18):S.temp, el=1/(1+Math.exp(-(et-8)/3.2)), ok=S.jnt===1||el>=.45;
         const zHi=ok&&!S.jnt?72:74, zTop=zHi+44;
         const ebar={id:"ebar",x:118,y:-26,z:0,w:60,d:52,h:10+el*115,tone:ok?"acc":"bad",grow:1};
         const B=[
           {id:"rnoz",...CYL,x:-127,y:-52,z:0,w:104,d:104,h:16,tone:"dark"},
           {id:"rlo",...CYL,x:-119,y:-44,z:16,w:88,d:88,h:46},
           {id:"rhi",...CYL,x:-119,y:-44,z:zHi,w:88,d:88,h:44},
           {id:"rn0",...CYL,x:-111,y:-36,z:zTop,w:72,d:72,h:12,tone:"dark"},
           {id:"rn1",...CYL,x:-101,y:-26,z:zTop+12,w:52,d:52,h:12},
           {id:"rn2",...CYL,x:-89,y:-14,z:zTop+24,w:28,d:28,h:10,tone:"sun"},
           ebar
         ];
         if(S.jnt){
           B.push(
             {id:"or0",...CYL,x:-118,y:-43,z:62,w:86,d:86,h:5,tone:"acc"},
             {id:"rsep",...CYL,x:-115,y:-40,z:67,w:80,d:80,h:2,tone:"dark thin"},
             {id:"or1",...CYL,x:-118,y:-43,z:69,w:86,d:86,h:5,tone:"acc"},
             {id:"cl0",x:-135,y:-14,z:54,w:16,d:28,h:28,tone:"sun"},
             {id:"cl1",x:-31,y:-14,z:54,w:16,d:28,h:28,tone:"sun"}
           );
         }else if(ok){
           B.push({id:"or0",...CYL,x:-118,y:-43,z:62,w:86,d:86,h:10,tone:"acc"});
         }else{
           B.push(
             {id:"or0",...CYL,x:-115,y:-40,z:62,w:80,d:80,h:5,tone:"bad"},
             {id:"rcore",...CYL,x:-106,y:-31,z:67,w:62,d:62,h:7,tone:"dark"}
           );
         }
         const W=ok?[]:[
           {p:[[-44,0,70],[46,-6,76]],tone:"bad",arrow:1,over:1},
           {p:[[-44,14,69],[40,32,62]],tone:"bad",arrow:1,over:1}
         ];
         return {B,W,L:[
           {id:"jl",x:-75,y:0,z:zTop+42,dy:-24,text:ok?"이음새 밀봉됨":"뜨거운 가스 누출!",tone:ok?"":"bad"},
           above(ebar,`탄성 ${Math.round(el*100)}%`,{tone:ok?"sun":"bad"})
         ]};
       }},
      {n:"타이타닉",k:"직접 해보기",h:"칸막이 위가 트여 물이 넘쳤어요",
       b:`<p>방수 격벽 위쪽이 트여 있어, 앞칸이 잠기자 물이 격벽 위로 넘쳤어요.</p>`,
       r:`배 전체는 16칸이었고, 여기서는 앞쪽만 줄여 그렸어요.`,
       c:S=>{
         const fl=Math.round(S.fld), sp=S.ship===0&&fl>=5;
         return ctl(picks("격벽 설계","ship",["위쪽이 트임 (예전)","위까지 막음 (고친 뒤)"],S.ship)+range("물이 찬 앞칸 수","fld",fl,1,5,1,fl+"칸","1칸","5칸"))+
           `<p>${S.ship?"<b>격벽을 높여 위를 막는 설계</b>와 국제 해상 안전 규칙을 만들었어요.":sp?"앞 5칸이 차자 뱃머리가 가라앉아 격벽 위로 물이 넘쳤어요.":"앞 4칸까지는 물이 차도 떠 있도록 설계한 배였어요."}</p>`;
       },
       scene:S=>{
         const fl=Math.round(S.fld), sp=S.ship===0&&fl>=5, bh=S.ship?62:38;
         const B=[
           prism("hull",[[-228,0],[-186,-38],[172,-38],[196,-22],[196,22],[172,38],[-186,38]],{axis:"z",z:0,t:12,tone:"dark"}),
           prism("hbow",[[-228,0],[-186,-38],[-186,38]],{axis:"z",z:12,t:62,tone:"dark"}),
           {id:"hback",x:-186,y:-38,z:12,w:362,d:8,h:62,tone:"dark"},
           {id:"hstern",x:176,y:-34,z:12,w:16,d:68,h:62,tone:"dark"},
           {id:"sdeck",x:-120,y:-38,z:74,w:260,d:18,h:12,tone:S.ship?"acc thin":"thin"},
           {id:"fn0",...CYL,x:-84,y:-36,z:86,w:18,d:18,h:24,tone:"sun thin"},
           {id:"fn1",...CYL,x:-12,y:-36,z:86,w:18,d:18,h:24,tone:"sun thin"},
           {id:"fn2",...CYL,x:60,y:-36,z:86,w:18,d:18,h:24,tone:"sun thin"}
         ];
         const W=[];
         for(let i=0;i<5;i++) B.push({id:"bk"+i,x:-130+i*60,y:-30,z:12,w:6,d:66,h:bh,tone:S.ship?"acc":"dark"});
         for(let i=0;i<6;i++){
           const x=-182+i*60;
           if(i<fl){
             const wh=S.ship?34:sp?bh:20+fl*4;
             B.push({id:"wt"+i,x,y:-28,z:12,w:48,d:60,h:wh,tone:sp?"bad":"acc",grow:1});
           }else if(sp){
             const wh=Math.max(12,30-(i-fl)*10);
             B.push({id:"wt"+i,x,y:-28,z:12,w:48,d:60,h:wh,tone:"bad",grow:1});
             W.push({p:[[x-24,2,12+bh+2],[x-4,2,12+bh+15],[x+18,2,12+wh+4]],tone:"bad",arrow:1,over:1});
           }
         }
         if(S.ship) B.push({id:"deckc",x:-186,y:-20,z:74,w:362,d:56,h:6,tone:"ghost"});
         return {B,W,L:[
           {id:"flp",x:-164,y:12,z:124,dy:-22,text:`앞 ${fl}칸 침수`,tone:sp?"bad":"sun"},
           {id:"stp",x:172,y:-12,z:140,dy:-24,text:sp?"격벽 위로 넘침!":"뒷칸 안전",tone:sp?"bad":""}
         ]};
       }},
      {n:"남긴 기준",k:"원리",h:"사고의 교훈이 오늘의 안전 기준이 됐어요",
       b:`<p>네 사고는 모두 원인을 끝까지 밝혀내 <b>설계·시험·운영 기준</b>을 바꿨어요. 오늘날의 안전은 이 교훈들 위에 서 있어요.</p>`,
       scene:()=>{
         const list=[
           ["타코마","트러스",76],
           ["코멧","둥근 창",92],
           ["챌린저","새 이음새",108],
           ["타이타닉","높은 격벽",124]
         ];
         const B=[];
         list.forEach(([nm,fix,h],i)=>{
           const x=-216+i*116;
           B.push(
             {id:"fx"+i,x,y:-60,z:0,w:92,d:62,h,top:fix,ts:18,tone:"acc",grow:1,delay:i*80},
             {id:"nm"+i,x,y:44,z:0,w:92,d:46,h:10,top:nm,ts:18,tone:"sun",delay:i*80}
           );
         });
         return {B,L:[
           {id:"s1",x:-170,y:-29,z:96,dy:-44,text:"원인 규명",tone:"mute"},
           {id:"s2",x:196,y:-29,z:168,dy:-44,text:"안전 기준 강화",tone:"sun"}
         ]};
       }}
    ]};
})();

startApp("safety",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
