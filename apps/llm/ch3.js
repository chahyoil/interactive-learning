"use strict";
/* ═════════ 3장 배우기 ═════════ */

/* 3장에서 새로 쓰는 부품 */
Object.assign(ART,{
  // 그래프 판: s=[{v:[0~1,…],c:색,wd:굵기,n:전체 칸 수}], mk=[[계열,번째],…] 점, cur=0~1 세로 점선, lo=0~1 가로 점선
  llm3Plot(w,d,h,o){ const Y=d*.62, X0=w*.08, X1=w*.94, Z0=h*.22, Z1=h*.94, cl=v=>Number.isFinite(v)?Math.max(-.02,Math.min(1.04,v)):1.04, px=t=>X0+(X1-X0)*t, pz=v=>Z0+(Z1-Z0)*cl(v);
    let s=cube(w*.1,d*.3,0,w*.05,d*.4,h*.2,MAT.steel)+cube(w*.85,d*.3,0,w*.05,d*.4,h*.2,MAT.steel)+cube(0,d*.38,h*.14,w,d*.24,h*.86,MAT.white);
    for(let i=1;i<=4;i++) s+=line([[X0,Y,Z0+(Z1-Z0)*i/4],[X1,Y,Z0+(Z1-Z0)*i/4]],"rgba(40,50,70,.13)",1);
    if(o.lo!==undefined) s+=line([[X0,Y,pz(o.lo)],[X1,Y,pz(o.lo)]],"#7d858f",1.8,'stroke-dasharray="6 5"');
    if(o.cur!==undefined) s+=line([[px(o.cur),Y,Z0],[px(o.cur),Y,Z1]],"var(--sun-d)",2,'stroke-dasharray="4 4"');
    s+=line([[X0,Y,Z1],[X0,Y,Z0],[X1,Y,Z0]],"#35445f",2.2);
    const S=o.s||[]; S.forEach(q=>{ const n=q.n||q.v.length; if(q.v.length>1) s+=line(q.v.map((v,i)=>[px(i/(n-1)),Y,pz(v)]),q.c||"var(--acc)",q.wd||3); });
    (o.mk||[]).forEach(([k,i])=>{ const q=S[k]; if(!q||!q.v.length) return; const n=q.n||q.v.length, j=Math.max(0,Math.min(i,q.v.length-1)), [a,b]=P(px(j/Math.max(1,n-1)),Y,pz(q.v[j])); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="6.5" style="fill:${q.c||"var(--acc)"};stroke:#fff;stroke-width:2.4"/>`; });
    return s; },
  // 손실 언덕(그릇): k=[가로,세로] 가파른 정도, path=[[u,v],…](−1~1), at 공의 자리, arrows=[[u,v,du,dv,색],…]
  llm3Hill(w,d,h,o){ const [a,b]=o.k||[1,1], N=16, cl=t=>Math.max(-1,Math.min(1,t)), f=(u,v)=>h*(a*u*u+b*v*v)/(a+b), X=u=>(u+1)/2*w, Yv=v=>(v+1)/2*d, q=v=>v.toFixed(1);
    const col=t=>{ const A=[150,205,170], B=[242,201,120], C=[226,120,92], [m0,m1,k]=t<.5?[A,B,t*2]:[B,C,t*2-1]; return `rgb(${m0.map((x,i)=>Math.round(x+(m1[i]-x)*k)).join(",")})`; };
    const R=[], F=[]; for(let i=0;i<=N;i++){ const t=-1+2*i/N; R.push([w,Yv(t),f(1,t)]); F.push([X(t),d,f(t,1)]); }
    let s=pg([...R,[w,d,0],[w,0,0]],"#c9b48f")+pg([...F,[w,d,0],[0,d,0]],"#dcc9a5");
    const cells=[]; for(let i=0;i<N;i++) for(let j=0;j<N;j++) cells.push([i,j]); cells.sort((m,n)=>m[0]+m[1]-n[0]-n[1]);
    for(const [i,j] of cells){ const u0=-1+2*i/N, u1=u0+2/N, v0=-1+2*j/N, v1=v0+2/N; s+=`<polygon points="${pts([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>P(X(u),Yv(v),f(u,v))))}" style="fill:${col(f((u0+u1)/2,(v0+v1)/2)/h)};stroke:rgba(60,50,30,.18);stroke-width:.7"/>`; }
    s+=disc(w/2,d/2,1,7,"#3b8152");
    const pt=([u,v],dz=3)=>[X(cl(u)),Yv(cl(v)),f(cl(u),cl(v))+dz];
    if(o.path&&o.path.length>1) s+=line(o.path.map(m=>pt(m)),"#2a251d",4.4)+line(o.path.map(m=>pt(m)),"var(--sun)",2.4);
    (o.arrows||[]).forEach(([u,v,du,dv,c])=>{ const A=P(...pt([u,v],6)), B=P(...pt([u+du,v+dv],6)), L=Math.hypot(B[0]-A[0],B[1]-A[1])||1, e=[(B[0]-A[0])/L,(B[1]-A[1])/L]; s+=`<path class="i" d="M${q(A[0])} ${q(A[1])}L${q(B[0])} ${q(B[1])}M${q(B[0]-e[0]*10+e[1]*6)} ${q(B[1]-e[1]*10-e[0]*6)}L${q(B[0])} ${q(B[1])}L${q(B[0]-e[0]*10-e[1]*6)} ${q(B[1]-e[1]*10+e[0]*6)}" style="fill:none;stroke:${c||"var(--bad)"};stroke-width:3.2"/>`; });
    if(o.at){ const [x,y,z]=pt(o.at,0), [cx,cy]=P(x,y,z+9); s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="9.5" style="fill:var(--sun)"/><circle class="n" cx="${q(cx-3)}" cy="${q(cy-3)}" r="3" style="fill:#fff;opacity:.85"/>`; }
    return s; },
  // GPU 카드: 팬 두 개, 아래에 금색 단자. mem(0~1, 넘치면 1보다 커요)이면 윗면에 메모리 막대
  llm3Gpu(w,d,h,o){ const m=o.st==="off"?MAT.off:MAT[o.m||"navy"]; let s=cube(w*.06,d*.3,0,w*.7,d*.4,h*.13,MAT.green);
    for(let i=0;i<8;i++) s+=onF(w*.1+i*w*.075,h*.02,w*.045,h*.08,d*.7,"#e8c25a");
    s+=cube(0,0,h*.11,w,d,h*.89,m)+onF(w*.04,h*.88,w*.92,h*.05,d,LED[o.st||"ok"]);
    [.27,.73].forEach(k=>{ const X=w*k, Z=h*.5, r=Math.min(w*.2,h*.3); s+=pg(seq(24,i=>[X+Math.cos(i*Math.PI/12)*r,d,Z+Math.sin(i*Math.PI/12)*r]),"#16203a"); for(let i=0;i<5;i++){ const t=i*Math.PI*2/5+.3; s+=line([[X,d,Z],[X+Math.cos(t)*r*.86,d,Z+Math.sin(t)*r*.86]],"#5b6c8a",3); } s+=pg(seq(12,i=>[X+Math.cos(i*Math.PI/6)*r*.3,d,Z+Math.sin(i*Math.PI/6)*r*.3]),"#93a3b6"); });
    if(o.mem!==undefined){ const f=Math.max(0,Math.min(1,o.mem)); s+=onT(w*.05,d*.22,w*.9,d*.56,h,"#16203a"); if(f>0) s+=onT(w*.05,d*.22,w*.9*f,d*.56,h,o.mem>1?"var(--bad)":o.mem>.85?"var(--sun)":"#5fd08a"); }
    return s; }
});
Object.assign(SIZE,{llm3Plot:[300,40,200],llm3Hill:[280,280,66],llm3Gpu:[130,34,80]});

/* ───── 모델은 어떻게 배우나: 뒤에서 앞으로 (역전파) ───── */
{
  const X=1, WT=[.5,2,1.5], WANT=.8, H=[X,X*WT[0],X*WT[0]*WT[1],X*WT[0]*WT[1]*WT[2]];
  // 점수를 0.8 올리고 싶을 때, 뒤에서부터 층마다 ‘올릴 몫’을 나눠요
  const NEED=[WANT*WT[2]*WT[1]*WT[0],WANT*WT[2]*WT[1],WANT*WT[2],WANT], SHARE=[NEED[1]*H[0],NEED[2]*H[1],NEED[3]*H[2]];
  const NM=["입력","1층","2층","점수"], f1=v=>String(+v.toFixed(2)), wn=i=>"w"+"₁₂₃"[i];
  const SAY=["버튼을 눌러 앞으로 계산해 보세요. 입력 1에 층마다 숫자를 곱해요.",`1층: 1 × ${WT[0]} = <b>${f1(H[1])}</b>`,`2층: ${f1(H[1])} × ${WT[1]} = <b>${f1(H[2])}</b>`,`점수: ${f1(H[2])} × ${WT[2]} = <b>${f1(H[3])}</b>. 정답 점수를 0.8만큼 올리고 싶어요(4단계).`,
    `${wn(2)}는 2층 값 ${f1(H[2])}에 곱해졌으니 몫이 0.8 × ${f1(H[2])} = <b>${f1(SHARE[2])}</b>. 2층은 0.8 × ${WT[2]} = ${f1(NEED[2])}만큼 올라야 해요.`,
    `${wn(1)}의 몫은 ${f1(NEED[2])} × ${f1(H[1])} = <b>${f1(SHARE[1])}</b>. 1층은 ${f1(NEED[2])} × ${WT[1]} = ${f1(NEED[1])}만큼 올라야 해요.`,
    `${wn(0)}의 몫은 ${f1(NEED[1])} × 1 = <b>${f1(SHARE[0])}</b>. 한 번 뒤로 가며 모든 숫자의 몫이 나왔어요.`];
  more(KEEP["training"],{init:{bp:0},acts:{bpgo:S=>{ S.bp=Math.min(6,S.bp+1); },bpre:S=>{ S.bp=0; }},goals:[["층을 거꾸로 거슬러 고치기",0]],steps:[
    {n:"뒤에서 앞으로",k:"직접 해보기",h:"몫을 뒤에서부터 나눠 줘요",legend:"작은 예시로 실제 계산한 값이에요.",
     b:`<p>층이 여러 겹이면 어느 숫자를 얼마나 고칠까요? 먼저 앞으로 계산하고, 점수에서 시작해 <b>뒤로</b> 한 층씩 몫을 나눠요. 이게 <b>역전파</b>예요.</p>`,
     c:S=>ctl(act("bpgo",S.bp<3?"앞으로 한 층":S.bp<6?"뒤로 한 층":"다 했어요")+act("bpre","처음부터",1))+`<p>${SAY[S.bp]}</p>`,
     r:`뒤로 계산은 앞으로 계산보다 두 배쯤 일이 많아요. 이 셈은 뒤에 나올 ‘크면 왜 잘할까’ 레슨에서 다시 써요.`,
     hud:S=>[["계산",S.bp===0?"시작 전":S.bp<=3?"앞으로 "+S.bp+"층":"뒤로 "+(S.bp-3)+"층",1],["w₁의 몫",S.bp>=6?"+"+f1(SHARE[0]):"–",S.bp>=6?1:0]],
     scene:S=>{ const B=NM.map((t,i)=>part("tokO","bp"+i,-255+i*170,0,{w:96,d:34,h:64,text:i<=S.bp||i===0?f1(H[i]):"?",fs:24,m:i===3&&S.bp>=3?"sun":i<=S.bp?"acc":"white"})), back=k=>S.bp>=6-k;
       const W=[0,1,2].map(i=>({...link(B[i],B[i+1]),flow:S.bp>=1&&S.bp<=3&&i===S.bp-1?go2(1.1,"acc"):S.bp>=4&&i===6-S.bp?{...go2(1.1,"sun"),rev:1}:null}));
       const L=[...B.map((b,i)=>under(b,NM[i]+(i&&S.bp>=6-i?` · +${f1(NEED[i])} 필요`:""),{tone:i&&S.bp>=6-i?"sun":"mute"})),...[0,1,2].map(i=>({id:"wt"+i,x:-170+i*170,y:0,z:0,dy:-40,text:back(i)?`${wn(i)} 몫 +${f1(SHARE[i])}`:`× ${WT[i]}`,tone:back(i)?"sun":"mute"}))];
       return {B,W,L}; }}
  ]});
}

/* ═════════ 얼마나 틀렸나 ═════════ */
const LOSS=(()=>{
  const TR=["오늘 하늘 이 정말 맑다 .","오늘 하늘 이 정말 파랗다 .","오늘 날씨 가 정말 맑다 .","내일 하늘 이 조금 흐리다 .","내일 날씨 가 조금 춥다 .","오늘 바람 이 정말 차다 .","어제 하늘 이 정말 맑다 .","어제 날씨 가 조금 흐리다 ."], VA=["내일 바람 이 조금 차다 .","어제 하늘 이 조금 맑다 ."];
  const sp=s=>["^",...s.split(" ")], W=[...new Set([...TR,...VA].flatMap(s=>s.split(" ")))], V=W.length, PV=["^",...W], ln=Math.log, r2=v=>v.toFixed(2);
  const pairs=ss=>ss.flatMap(s=>{ const t=sp(s); return t.slice(1).map((w,i)=>[PV.indexOf(t[i]),W.indexOf(w)]); }), PT=pairs(TR), PQ=pairs(VA);
  // 글을 세어 만든 모델: 바로 앞 말만 보기(2-gram), 자주 나오는 말(1-gram). 0이 없게 0.1씩 보태요
  const C2=PV.map(()=>W.map(()=>0)), C1=W.map(()=>0); PT.forEach(([i,j])=>{ C2[i][j]++; C1[j]++; });
  const p2=(i,j)=>(C2[i][j]+.1)/(C2[i].reduce((a,b)=>a+b)+.1*V), p1=j=>(C1[j]+.1)/(PT.length+.1*V);
  const avg=f=>PT.reduce((a,[i,j])=>a-ln(f(i,j)),0)/PT.length;
  const BASE=[["모두 똑같이",avg(()=>1/V)],["자주 나오는 말",avg((i,j)=>p1(j))],["바로 앞 말 보기",avg(p2)]];
  const sentP=s=>{ const t=sp(s); return t.slice(1).map((w,i)=>p2(PV.indexOf(t[i]),W.indexOf(w))); };
  const T1="오늘 하늘 이 정말 맑다 .".split(" "), P1=sentP(T1.join(" ")), A1=P1.reduce((a,p)=>a-ln(p),0)/P1.length;
  const SN=["오늘 하늘 이 정말 맑다 .","내일 바람 이 조금 맑다 ."];
  // 진짜로 배워 보기: 점수표(앞 말 × 다음 말)를 기울기로 고쳐요
  const grad=(Z,ps)=>{ const G=PV.map(()=>W.map(()=>0)); for(const [i,j] of ps){ softmax(Z[i]).forEach((x,k)=>G[i][k]+=x-(k===j?1:0)); } return G; };
  const lossOf=(Z,ps)=>ps.reduce((a,[i,j])=>a-ln(softmax(Z[i])[j]),0)/ps.length, zero=()=>PV.map(()=>W.map(()=>0));
  const CURVE=(()=>{ const r=rng(7); let Z=zero(), e=null; const raw=[], sm=[]; for(let s=0;s<200;s++){ const b=seq(4,()=>PT[Math.floor(r()*PT.length)]), l=lossOf(Z,b); raw.push(l); e=e===null?l:e*.9+l*.1; sm.push(e); const G=grad(Z,b); Z=Z.map((row,i)=>row.map((v,k)=>v-1.5*G[i][k]/4)); } return {raw,sm}; })();
  const FIT=(()=>{ let Z=zero(); const tr=[], va=[]; for(let e=0;e<=400;e++){ tr.push(lossOf(Z,PT)); va.push(lossOf(Z,PQ)); const G=grad(Z,PT); Z=Z.map((row,i)=>row.map((v,k)=>v-12*G[i][k]/PT.length)); } return {tr,va,best:va.indexOf(Math.min(...va))}; })();
  const toks=(list,y,o={})=>list.map((t,i)=>part("tokO",(o.id||"t")+i,(i-(list.length-1)/2)*(o.sp||100),y,{w:o.w||tokW(t)+16,d:26,h:o.h||52,text:t,fs:o.fs||20,...(o.m?.(i)||{})}));
  const plot=(s,o={})=>part("llm3Plot","pl",o.x??0,o.y??-20,{w:o.w||430,d:40,h:o.h||230,s,...o.o});
  const WORD="오늘 하늘 이 정말 맑다 .".split(" "), CHAR=["오","늘","하","늘","이","정","말","맑","다","."], TOT=6.4;
  const POOL=[...W,"구름","비","눈","해"];
  return {id:"loss",title:"얼마나 틀렸나",sub:"손실이라는 숫자 하나로 모델이 얼마나 잘 맞히는지 재요.",legend:SIM,key:"손실 loss 교차 엔트로피 cross-entropy 퍼플렉시티 perplexity 검증 손실 손실 곡선",
    init:()=>({step:0,k:6,L:14,bk:2,sn:0,pos:5,sm:1,t:40,ep:20,tk:0}),
    goals:[["벌점을 더하는 까닭",0],["헷갈린 정도로 바꿔 읽기",1],["찍기와 견주기",2],["손실 곡선 읽기",4],["시험용 글로 확인하기",5],["같은 잣대로 견주기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const q=P1.slice(0,S.k), sum=q.reduce((a,p)=>a-ln(p),0); return [["곱한 확률",q.reduce((a,b)=>a*b,1).toFixed(4),0],["벌점 합",r2(sum),0],["토큰마다 평균",r2(sum/S.k),1]]; }
      if(s===1) return [["평균 손실",(S.L/10).toFixed(1),0],["퍼플렉시티",num1(Math.exp(S.L/10)),1]];
      if(s===2) return [["손실",r2(BASE[S.bk][1]),1],["퍼플렉시티",num1(Math.exp(BASE[S.bk][1])),0]];
      if(s===3){ const p=sentP(SN[S.sn]); return [["이 토큰의 벌점",r2(-ln(p[S.pos-1])),1],["문장 평균",r2(p.reduce((a,x)=>a-ln(x),0)/p.length),0]]; }
      if(s===4) return [["이번 묶음 손실",r2(CURVE.raw[S.t]),S.sm?0:1],["평균 낸 손실",r2(CURVE.sm[S.t]),S.sm?1:0]];
      if(s===5) return [["배운 글",r2(FIT.tr[S.ep]),0],["시험용 글",r2(FIT.va[S.ep]),1]];
      const n=S.tk?CHAR.length:WORD.length; return [["토큰당 손실",r2(TOT/n),1],["글자당 손실",r2(TOT/CHAR.length),0]]; },
    steps:[
      {n:"벌점 더하기",k:"직접 해보기",h:"확률은 곱하고, 벌점은 더해요",
       b:`<p>문장 전체의 확률은 토큰마다의 확률을 <b>곱한 값</b>이에요. 길수록 0에 가까워져 다루기 어려워요. 그래서 −log를 씌워 <b>벌점을 더해요</b>.</p>`,
       c:S=>{ const q=P1.slice(0,S.k), sum=q.reduce((a,p)=>a-ln(p),0); return ctl(range("몇 번째 토큰까지","k",S.k,1,6,1,S.k+"개","1개","6개"))+`<p>${q.map(r2).join(" × ")} = <b>${q.reduce((a,b)=>a*b,1).toFixed(4)}</b><br>벌점 합 ${r2(sum)}, 토큰마다 평균 <b>${r2(sum/S.k)}</b></p><p>${S.k<6?"토큰을 늘려 보세요. 곱은 작아지고 벌점은 쌓여요.":"책 한 권이면 토큰이 수만 개라, 평균 벌점을 손실로 써요."}</p>`; },
       r:`여기서 log는 자연로그(ln)예요. 이 평균 벌점을 교차 엔트로피 손실이라고 불러요.`,
       scene:S=>{ const B=toks(T1,-120,{m:i=>({m:i<S.k?"acc":"white"})}), q=P1.slice(0,S.k), sum=q.reduce((a,p)=>a-ln(p),0), pr=q.reduce((a,b)=>a*b,1), a=part("bar","prod",-90,130,{w:80,d:70,h:6+pr*300,m:"violet",grow:1}), b=part("bar","sum",90,130,{w:80,d:70,h:6+sum*40,m:"sun",grow:1});
         return {B:[...B,a,b],L:[...B.slice(0,S.k).map((t,i)=>above(t,r2(P1[i]),{tone:i===S.k-1?"sun":"mute"})),above(a,`곱 ${pr.toFixed(4)}`),under(a,"곱한 확률"),above(b,`벌점 합 ${r2(sum)}`,{tone:"sun"}),under(b,"−log를 더한 값")],V:[[90,130,180]]}; }},
      {n:"퍼플렉시티",k:"직접 해보기",h:"몇 개 중에서 헷갈리나요?",
       b:`<p>평균 손실을 e의 거듭제곱으로 되돌리면 <b>퍼플렉시티</b>예요. ‘매번 몇 개 중에서 찍는 만큼 헷갈리나’로 읽어요.</p>`,
       c:S=>{ const L=S.L/10, p=Math.exp(L); return ctl(range("평균 손실","L",S.L,0,30,1,L.toFixed(1),"0","3"))+`<p>e<sup>${L.toFixed(1)}</sup> = <b>${num1(p)}</b>. ${p<1.05?"늘 확실하게 맞혀서 헷갈릴 게 없어요.":`똑같이 그럴듯한 후보 ${Math.round(p)}개 중 하나를 찍는 만큼이에요.`}</p>`; },
       r:`1단계 문장의 평균 손실 ${r2(A1)}은 퍼플렉시티 ${num1(Math.exp(A1))}예요. 낮을수록 덜 헷갈려요.`,
       scene:S=>{ const n=Math.min(20,Math.round(Math.exp(S.L/10))), B=POOL.map((t,i)=>part("tokO","c"+i,-210+(i%5)*105,-150+Math.floor(i/5)*95,{w:84,d:26,h:50,text:t,fs:18,...(i<n?{m:"sun"}:{st:"off"}),delay:i*15}));
         return {B,L:[{id:"cnt",x:0,y:-150,z:50,dy:-50,text:n>=20&&Math.exp(S.L/10)>=20.5?"후보 20개가 넘어요":`똑같이 그럴듯한 후보 ${Math.max(1,n)}개`,tone:"sun"}]}; }},
      {n:"찍기와 견주기",k:"직접 해보기",h:"아무것도 모르면 손실은 얼마일까요?",
       b:`<p>이 레슨의 작은 글 모음에는 낱말이 ${V}개예요. 모두 똑같이 찍으면 손실은 <b>ln ${V} = ${r2(ln(V))}</b>이에요. 조금만 알아도 얼마나 내려가는지 세어 봐요.</p>`,
       c:S=>ctl(picks("어떻게 맞힐까요?","bk",BASE.map(b=>b[0]),S.bk))+`<p>${[`후보 ${V}개에 1/${V}씩 똑같이 줘요. 갓 만든 모델은 이 근처에서 출발해요.`,`‘이’, ‘정말’처럼 자주 나오는 말에 더 줘요. 손실이 <b>${r2(BASE[1][1])}</b>로 내려가요.`,`‘하늘’ 뒤에 ‘이’가 온다는 걸 알아요. 손실이 <b>${r2(BASE[2][1])}</b>까지 내려가요.`][S.bk]}</p>`,
       r:`GPT-2는 토큰 종류가 50,257개라, 똑같이 찍으면 손실이 약 10.8이에요. 배우면서 여기서부터 내려가요.`,
       scene:S=>{ const B=chart(BASE.map(b=>b[1]),{sp:160,w:96,d:84,unit:62,id:"bs",lag:60,tone:i=>i===S.bk?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${BASE[i][0]} ${r2(BASE[i][1])}`,{tone:i===S.bk?"":"mute"}))}; }},
      {n:"토큰마다",k:"직접 해보기",h:"한 문장이 문제 여러 개예요",
       b:`<p>문장 하나로 문제를 토큰 수만큼 풀어요. 앞부분만 보고 다음을 맞히는 문제가 <b>한꺼번에</b> 나와요. 바로 앞 말만 보는 모델로 벌점을 재 봤어요.</p>`,
       c:S=>{ const t=SN[S.sn].split(" "), pr=sp(SN[S.sn])[S.pos-1], p=sentP(SN[S.sn])[S.pos-1], l=-ln(p); return ctl(picks("문장","sn",["자주 본 문장","처음 보는 짝"],S.sn)+range("살펴볼 토큰","pos",S.pos,1,6,1,t[S.pos-1],"첫째","여섯째"))+`<p>${pr==="^"?"문장 처음":`‘${pr}’`} 다음 ‘${t[S.pos-1]}’: 확률 ${pct(p)}, 벌점 <b>${r2(l)}</b>. ${l>2.5?"글에서 본 적 없는 짝이라 크게 혼나요.":l<.5?"거의 늘 이렇게 이어져서 쉬워요.":"뒤에 올 후보가 여럿이라 조금 헷갈려요."}</p>`; },
       r:`트랜스포머는 앞만 보는 가리개 덕분에 모든 자리의 문제를 한 번에 계산해요. 그래서 글을 빨리 배워요.`,
       scene:S=>{ const t=SN[S.sn].split(" "), p=sentP(SN[S.sn]), B=toks(t,90,{id:"s",m:i=>({m:i===S.pos-1?"sun":"white"})}), C=p.map((x,i)=>part("bar","lb"+i,B[i].x+B[i].w/2,35,{w:56,d:50,h:6+(-ln(x))*44,m:i===S.pos-1?"sun":-ln(x)>2.5?"bad":"acc",grow:1,delay:i*40}));
         return {B:[...C,...B],L:[above(C[S.pos-1],`벌점 ${r2(-ln(p[S.pos-1]))}`,{tone:"sun"})],V:[[0,35,200]]}; }},
      {n:"곡선 읽기",k:"직접 해보기",h:"손실 곡선은 이렇게 읽어요",
       b:`<p>배우는 동안 손실을 적어 그린 게 <b>손실 곡선</b>이에요. 한 걸음마다 문제 4개씩 묶어 배웠어요. 묶음마다 문제가 달라 곡선이 들쭉날쭉해요.</p>`,
       c:S=>ctl(picks("보는 법","sm",["그대로","평균 내서"],S.sm)+range("걸음","t",S.t,0,199,1,S.t+"번째","처음","200번째"))+`<p>${S.t<25?"처음에는 쉽게 배울 게 많아서 <b>빠르게</b> 내려가요.":S.t<100?"내려가는 속도가 점점 느려져요.":"거의 평평해요. 더 내리려면 시간이 아주 많이 들어요."} ${S.sm?"평균을 내면 흐름이 잘 보여요.":"한 묶음만 보면 오르락내리락해요."}</p>`,
       r:`그래서 손실 곡선은 보통 평균을 내서 봐요. 평균 곡선이 오래 오르기 시작하면 그때 문제를 찾아요.`,
       scene:S=>{ const nm=v=>v/3, s=[{v:CURVE.raw.map(nm),c:S.sm?"#cdbfa4":"var(--acc)",wd:S.sm?2:2.6}]; if(S.sm) s.push({v:CURVE.sm.map(nm),c:"var(--acc)",wd:3.6}); const pl=plot(s,{o:{mk:[[S.sm,S.t]],cur:S.t/199}});
         return {B:[pl],L:[above(pl,`${S.t}번째 걸음 · 손실 ${r2((S.sm?CURVE.sm:CURVE.raw)[S.t])}`,{tone:"sun",dy:-20}),under(pl,"걸음 → (200번)")]}; }},
      {n:"시험용 글",k:"직접 해보기",h:"배운 글과 처음 보는 글",
       b:`<p>배울 글과 따로 <b>시험용 글</b>을 떼어 둬요. 시험용 글로는 배우지 않고 손실만 재요. 8문장을 몇 번이고 되풀이해 배워 봤어요.</p>`,
       c:S=>ctl(range("되풀이한 횟수","ep",S.ep,0,400,10,S.ep+"번","0번","400번"))+`<p>${S.ep<=FIT.best?"둘 다 내려가요. 글에 흔한 짝을 배우는 중이에요.":"배운 글은 계속 내려가는데 시험용 글은 <b>올라가요</b>. 처음 보는 짝을 거의 0%로 믿게 됐어요."} 시험용 손실은 ${FIT.best}번째에 가장 낮았어요.</p>`,
       r:`큰 언어 모델은 보통 같은 글을 한두 번만 봐서 두 곡선이 붙어 가요. 외워 버리는 문제는 ‘딥러닝’ 앱에서 더 다뤄요.`,
       scene:S=>{ const nm=v=>v/3, pl=plot([{v:FIT.tr.slice(0,S.ep+1).map(nm),n:401,c:"var(--acc)"},{v:FIT.va.slice(0,S.ep+1).map(nm),n:401,c:"var(--bad)"}],{o:{mk:[[0,S.ep],[1,S.ep]],cur:FIT.best/400}});
         return {B:[pl],L:[above(pl,`배운 글 ${r2(FIT.tr[S.ep])} · 시험용 글 ${r2(FIT.va[S.ep])}`,{tone:S.ep>FIT.best?"bad":"sun",dy:-20}),under(pl,"점선: 시험용 손실이 가장 낮았던 때")]}; }},
      {n:"같은 잣대",k:"직접 해보기",h:"토큰을 나누는 법이 다르면요?",legend:EX,
       b:`<p>두 모델이 같은 문장을 똑같이 잘 맞혀서 벌점 합이 <b>6.4</b>예요. 그런데 한 모델은 낱말 조각으로, 다른 모델은 글자 하나씩 토큰을 나눠요.</p>`,
       c:S=>{ const n=S.tk?CHAR.length:WORD.length; return ctl(picks("토큰 나누는 법","tk",["낱말 조각","글자 하나씩"],S.tk))+`<p>토큰 ${n}개라 토큰당 손실은 <b>${r2(TOT/n)}</b>예요. ${S.tk?"더 잘하는 것처럼 보이지만":"더 못하는 것처럼 보이지만"}, 글자당으로 바꾸면 둘 다 <b>${r2(TOT/CHAR.length)}</b>예요.</p>`; },
       r:`손실은 같은 토큰 나누기끼리만 견줘요. 손실이 낮아도 틀린 말을 할 수 있어서, 쓸모는 따로 시험해요.`,
       scene:S=>{ const A=toks(WORD,-140,{id:"wa",sp:96,m:()=>({m:S.tk?"white":"acc"})}), C=toks(CHAR,140,{id:"ca",sp:58,w:46,fs:19,m:()=>({m:S.tk?"acc":"white"})});
         return {B:[...A,...C],L:[above(A[0],`토큰 ${WORD.length}개 · 토큰당 ${r2(TOT/WORD.length)}`,{tone:S.tk?"mute":"sun",dy:-30}),under(C[9],`토큰 ${CHAR.length}개 · 토큰당 ${r2(TOT/CHAR.length)}`,{tone:S.tk?"sun":"mute"})]}; }}
    ]};
})();

/* ═════════ 내려가는 법 ═════════ */
const OPTIM=(()=>{
  // 가로는 완만하고 세로는 10배 가파른 언덕: 손실 = (가로² + 10 × 세로²) ÷ 2
  const K=10, ST=[-.9,.55], f=([u,v])=>.5*(u*u+K*v*v), g=([u,v])=>[u,K*v], gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const walk=memo((kind,lr,beta,n)=>{ let x=[...ST], m=[0,0], s=[0,0]; const out=[[...x]]; for(let t=1;t<=n;t++){ const G=g(x);
      if(kind==="gd") x=x.map((v,i)=>v-lr*G[i]); else if(kind==="mom"){ m=m.map((v,i)=>beta*v+G[i]); x=x.map((v,i)=>v-lr*m[i]); }
      else { m=m.map((v,i)=>.9*v+.1*G[i]); s=s.map((v,i)=>.999*v+.001*G[i]*G[i]); x=x.map((v,i)=>v-lr*(m[i]/(1-.9**t))/(Math.sqrt(s[i]/(1-.999**t))+1e-8)); }
      if(Math.abs(x[0])+Math.abs(x[1])>50){ out.push(x.map(v=>Math.sign(v)*25)); break; } out.push([...x]); } return out; });
  const hit=p=>p.findIndex(q=>f(q)<.01), nl=v=>Number.isFinite(v)?(Math.log10(Math.max(v,1e-4))+4)/4.6:1.1, nf=v=>!Number.isFinite(v)||v>1e3?"끝없이 커짐":v>=.01?v.toFixed(2):v>=1e-4?v.toFixed(4):"0.0001 미만";
  const HOW=[["그냥 걷기","gd",.05],["관성","mom",.05],["Adam","adam",.1]];
  // 학습률 계획: 처음엔 가파른 언덕(손실 = x²/2 + x⁴/8), 기울기에는 잡음이 섞여요
  const SCH=memo(k=>{ const r=rng(21), T=200, pk=.6, wu=20; let x=3; const L=[], R=[]; for(let t=0;t<T;t++){ const lr=k===0?pk:t<wu?pk*(t+1)/wu:k===1?pk:pk*.5*(1+Math.cos(Math.PI*(t-wu)/(T-wu))); R.push(lr); x-=lr*(x+x*x*x/2+.8*gauss(r)); if(!(Math.abs(x)<1e3)){ L.push(Infinity); break; } L.push(x*x/2+x**4/8); } const tail=L.slice(-20); let m=null; const Em=L.map(v=>m=m===null||!Number.isFinite(v)?v:m*.8+v*.2); return {L,E:Em,R,tail:mean(tail),blow:!Number.isFinite(L.at(-1))}; });
  const BS=[1,4,16,64,256], P0=[-.5,.25];
  const fan=memo(B=>{ const r=rng(11+B), T=g(P0), out=[]; let s=0; for(let k=0;k<8;k++){ const G=T.map(v=>v+4/Math.sqrt(B)*gauss(r)), a=Math.atan2(G[1],G[0])-Math.atan2(T[1],T[0]); s+=Math.abs(Math.atan2(Math.sin(a),Math.cos(a))); out.push(G); } return {G:out,ang:s/8*180/Math.PI}; });
  const CLIP=[0,10,1,.1];
  const clip=memo(c=>{ const r=rng(5); let x=[...ST]; const L=[f(x)], Pp=[[...x]]; for(let t=1;t<=80;t++){ let G=g(x).map(v=>v+.6*gauss(r)); if(t===30) G=[G[0]+40,G[1]-60]; const n=Math.hypot(...G); if(c&&n>c) G=G.map(v=>v*c/n); x=x.map((v,i)=>v-.08*G[i]); L.push(f(x)); Pp.push([...x]); } return {L,P:Pp,peak:Math.max(...L.slice(30))}; });
  const r3=v=>+v.toFixed(3), hill=(o={})=>{ const pa=(o.path||[]).map(q=>q.map(r3)); return part("llm3Hill","hill",o.x??-70,o.y??60,{k:[1,K],path:pa,at:o.at?o.at.map(r3):pa.at(-1),arrows:o.arrows||[]}); };
  const plot=(s,o={})=>part("llm3Plot","pl",o.x??190,o.y??-190,{w:o.w||250,d:36,h:o.h||180,s,lo:nl(.01),...o.o});
  const dirA=(at,G,len,c)=>{ const n=Math.hypot(...G)||1; return [at[0],at[1],-G[0]/n*len,-G[1]/n*len,c]; };
  return {id:"optimizer",title:"내려가는 법",sub:"기울기를 따라 걷는 방법을 바꾸면 더 빨리, 더 안전하게 내려가요.",legend:SIM,key:"경사 하강 gradient descent 학습률 모멘텀 Adam AdamW 웜업 코사인 배치 크기 그래디언트 클리핑",
    init:()=>({step:0,w1:0,lr2:8,bt:80,how:2,sch:2,bsv:4,clip:0}), enter:S=>{ S.w1=0; },
    acts:{st1:S=>{ if(S.w1<60) S.w1++; }, rs1:S=>{ S.w1=0; }},
    goals:[["기울기 반대로 걷기",0],["걸음 크기의 한계",1],["관성으로 빨라지기",2],["숫자마다 걸음 맞추기",3],["학습률 계획",4],["묶음 크기와 흔들림",5],["튀는 걸음 막기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const x=walk("gd",.05,0,S.w1).at(-1); return [["손실",f(x).toFixed(3),1],["걸음",S.w1+"번",0]]; }
      if(s===1){ const p=walk("gd",S.lr2/100,0,40); return [["학습률",(S.lr2/100).toFixed(2),0],["40걸음 뒤 손실",nf(f(p.at(-1))),1]]; }
      if(s===2){ const h=hit(walk("mom",.02,S.bt/100,60)); return [["관성",(S.bt/100).toFixed(2),0],["바닥 근처까지",h<0?"60걸음 넘게":h+"걸음",1]]; }
      if(s===3){ const [,k,lr]=HOW[S.how], h=hit(walk(k,lr,.9,60)); return [["걷는 법",HOW[S.how][0],0],["바닥 근처까지",h<0?"60걸음 넘게":h+"걸음",1]]; }
      if(s===4){ const a=SCH(S.sch); return [["가장 큰 학습률","0.6",0],["마지막 손실",a.blow?"끝없이 커짐":nf(a.tail),1]]; }
      if(s===5) return [["묶음",S.bsv+"개",0],["방향 어긋남",num1(fan(S.bsv).ang)+"°",1]];
      const a=clip(CLIP[S.clip]); return [["튄 뒤 가장 큰 손실",nf(a.peak),1],["마지막 손실",nf(a.L.at(-1)),0]]; },
    steps:[
      {n:"비탈 따라",k:"직접 해보기",h:"가장 가파른 쪽으로 한 걸음",
       b:`<p>손실을 언덕이라고 봐요. 공이 있는 곳에서 <b>가장 가파르게 내려가는 쪽</b>이 기울기의 반대 방향이에요. 숫자 두 개(가로, 세로)를 함께 고쳐요.</p>`,
       c:S=>{ const x=walk("gd",.05,0,S.w1).at(-1), G=g(x); return ctl(act("st1","한 걸음 내려가기")+act("rs1","처음 자리로",1))+`<p>${S.w1===0?"빨간 화살표가 가장 가파르게 내려가는 쪽이에요. 눌러 보세요.":`기울기는 가로 ${G[0].toFixed(2)}, 세로 ${G[1].toFixed(2)}예요. 여기에 학습률 0.05를 곱한 만큼 반대로 걸었어요.`}${f(x)<.01?" 바닥에 거의 다 왔어요.":""}</p>`; },
       r:`실제 모델에서는 이런 방향이 수십억 개라 그림으로 그릴 수 없어요. 그래도 계산하는 방법은 똑같아요.`,
       scene:S=>{ const p=walk("gd",.05,0,S.w1), x=p.at(-1), h=hill({path:p,arrows:f(x)>.002?[dirA(x,g(x),.32)]:[]}); return {B:[h],L:[above(h,`손실 ${f(x).toFixed(3)}`,{tone:"sun",dy:-10}),under(h,"가운데 초록 점: 손실이 가장 낮은 곳")]}; }},
      {n:"걸음 크기",k:"직접 해보기",h:"가파른 쪽이 걸음의 한계를 정해요",
       b:`<p>공을 40걸음 굴려 봐요. 세로는 가로보다 10배 가팔라요. 학습률을 바꾸며 길과 손실 곡선을 함께 보세요.</p>`,
       c:S=>{ const L=S.lr2/100, p=walk("gd",L,0,40), h=hit(p), last=f(p.at(-1)); return ctl(range("학습률","lr2",S.lr2,1,21,1,L.toFixed(2),"0.01","0.21"))+`<p>${last>f(ST)?"세로로 튈 때마다 더 멀어져요. 공이 언덕 밖으로 날아가요.":L>=.2?"세로로 같은 높이를 오가며 제자리에서 튀어요. 손실이 줄지 않아요.":h<0?"가로로 아주 느리게 가요. 40걸음으로는 바닥 근처에 못 가요.":L>.1?`세로로 지그재그 하면서 ${h}걸음 만에 바닥 근처에 와요.`:`부드럽게 ${h}걸음 만에 바닥 근처에 와요.`}</p>`; },
       r:`가장 가파른 방향이 버틸 수 있는 만큼만 걸음을 키울 수 있어요. 그래서 완만한 방향은 느려져요.`,
       scene:S=>{ const p=walk("gd",S.lr2/100,0,40), pl=plot([{v:p.map(q=>nl(f(q))),n:41}],{o:{mk:[[0,40]]}}), h=hill({path:p}); return {B:[h,pl],L:[above(pl,"손실 (점선: 0.01)",{dy:-14}),under(h,`학습률 ${(S.lr2/100).toFixed(2)}`,{tone:"sun"})]}; }},
      {n:"관성",k:"직접 해보기",h:"굴러온 힘을 이어 받아요",
       b:`<p>공이 굴러온 방향을 기억해 다음 걸음에 더해요. 이걸 <b>관성</b>(모멘텀)이라고 해요. 같은 쪽으로 가면 빨라지고, 지그재그는 서로 지워져요.</p>`,
       c:S=>{ const b=S.bt/100, h=hit(walk("mom",.02,b,60)); return ctl(range("관성","bt",S.bt,0,95,5,b.toFixed(2),"없음","0.95"))+`<p>학습률은 조심스러운 0.02예요. ${h<0?"60걸음으로도 바닥 근처에 못 가요.":b>=.9?`${h}걸음 걸렸어요. 너무 세면 바닥을 지나쳐 빙글빙글 돌아요.`:`<b>${h}걸음</b> 만에 바닥 근처에 와요. 같은 학습률인데 훨씬 빨라요.`}</p>`; },
       r:`기울기를 그대로 쓰지 않고, 지난 걸음들과 섞은 방향으로 가요. 관성 값은 0.9를 많이 써요.`,
       scene:S=>{ const p=walk("mom",.02,S.bt/100,60), pl=plot([{v:p.map(q=>nl(f(q))),n:61}],{o:{mk:[[0,60]]}}), h=hill({path:p}); return {B:[h,pl],L:[above(pl,"손실 (점선: 0.01)",{dy:-14}),under(h,`관성 ${(S.bt/100).toFixed(2)}`,{tone:"sun"})]}; }},
      {n:"Adam",k:"직접 해보기",h:"숫자마다 걸음을 따로 맞춰요",
       b:`<p><b>Adam</b>은 숫자마다 기울기가 평소 얼마나 큰지 기억해 두고, 그 크기로 나눠서 걸어요. 가파른 쪽은 걸음을 줄이고, 완만한 쪽은 키워요.</p>`,
       c:S=>{ const [,k,lr]=HOW[S.how], p=walk(k,lr,.9,60), d=[0,1].map(i=>Math.abs(p[1][i]-p[0][i])), h=hit(p); return ctl(picks("걷는 법","how",HOW.map(x=>x[0]),S.how))+`<p>첫 걸음은 가로 ${d[0].toFixed(3)}, 세로 ${d[1].toFixed(3)}. ${["세로가 6배쯤 커요. 가파른 쪽만 많이 움직여요.","첫 걸음은 그냥 걷기와 같고, 갈수록 빨라져요.","가로와 세로가 <b>똑같이</b> 움직였어요. 평소 기울기 크기로 나눴기 때문이에요."][S.how]} 바닥 근처까지 ${h}걸음.</p>`; },
       r:`많은 공개 논문이 Adam이나, 이를 조금 고친 AdamW로 배워요. 대신 숫자마다 기억할 값이 두 개씩 더 들어요.`,
       scene:S=>{ const all=HOW.map(([,k,lr])=>walk(k,lr,.9,40)), C=["#8c949f","#8e72c9","var(--acc)"], pl=plot(all.map((p,i)=>({v:p.map(q=>nl(f(q))),n:41,c:C[i],wd:i===S.how?4:1.6})),{o:{mk:[[S.how,40]]}}), h=hill({path:all[S.how]});
         return {B:[h,pl],L:[above(pl,"손실: 회색 그냥, 보라 관성, 파랑 Adam",{dy:-14}),under(h,HOW[S.how][0],{tone:"sun"})]}; }},
      {n:"데우고 식히기",k:"직접 해보기",h:"학습률도 때에 따라 바꿔요",
       b:`<p>처음에는 땅이 가팔라서 큰 걸음이 위험해요. 그래서 학습률을 <b>천천히 올렸다가</b>(데우기) 끝으로 갈수록 <b>낮춰요</b>(식히기). 기울기에는 잡음이 섞여 있어요.</p>`,
       c:S=>{ const a=SCH(S.sch); return ctl(picks("학습률 계획","sch",["처음부터 크게","데우기만","데우고 식히기"],S.sch))+`<p>${a.blow?"첫 걸음부터 너무 커서 공이 튕겨 나갔어요. 손실이 끝없이 커져요.":S.sch===1?`잘 내려가지만 끝에서 바닥 근처를 계속 출렁여요. 마지막 손실 평균 <b>${nf(a.tail)}</b>.`:`끝으로 갈수록 걸음이 작아져 바닥에 조용히 내려앉아요. 마지막 손실 평균 <b>${nf(a.tail)}</b>.`}</p>`; },
       r:`식히기는 코사인 곡선처럼 부드럽게 줄이는 방법을 많이 써요. 데우는 구간은 전체에 비하면 아주 짧아요.`,
       scene:S=>{ const a=SCH(S.sch), pl=plot([{v:a.R.map(v=>v/.6*.8),n:200,c:"var(--sun)",wd:3},{v:a.E.map(v=>Number.isFinite(v)?(Math.log10(Math.max(v,1e-4))+4)/5.4:1.1),n:200,c:"var(--acc)",wd:2.8}],{x:0,y:-10,w:440,h:230,o:{lo:undefined,mk:[[1,a.E.length-1]]}});
         return {B:[pl],L:[above(pl,"노랑: 학습률 · 파랑: 손실",{dy:-20}),under(pl,a.blow?`${a.L.length}걸음 만에 튕겨 나갔어요`:"걸음 → (200번)",{tone:a.blow?"bad":"mute"})]}; }},
      {n:"묶음 크기",k:"직접 해보기",h:"문제를 몇 개 보고 방향을 정할까요?",
       b:`<p>한 걸음마다 글 전부를 보지 않고, 몇 개만 묶어 기울기를 어림해요. 묶음이 작으면 방향이 <b>흔들려요</b>. 같은 자리에서 8번 어림해 봤어요.</p>`,
       c:S=>{ const B=S.bsv, a=fan(B); return ctl(pickN("묶음 크기","bsv",BS,B,"개"))+`<p>8번 어림한 방향이 평균 <b>${num1(a.ang)}°</b> 어긋나요. ${B<16?"방향이 들쭉날쭉해서 갈지자로 걸어요.":B<256?"꽤 믿을 만해요.":"거의 정확하지만 한 걸음에 문제 256개를 풀어요."}</p>`; },
       r:`묶음을 키우면 GPU 여러 장에 나눠 계산하기 좋아요. 다만 어느 크기를 넘으면 키운 만큼 이득이 줄어요.`,
       scene:S=>{ const a=fan(S.bsv), h=hill({at:P0,arrows:[...a.G.map(G=>dirA(P0,G,.34,"var(--bad)")),dirA(P0,g(P0),.42,"#3b8152")]}); return {B:[h],L:[above(h,`묶음 ${S.bsv}개 · 빨강: 어림한 방향, 초록: 진짜 방향`,{tone:"sun",dy:-10})]}; }},
      {n:"튀면 자르기",k:"직접 해보기",h:"너무 큰 기울기는 잘라 써요",
       b:`<p>가끔 이상한 묶음이 엄청 큰 기울기를 만들어요. 그대로 걸으면 공이 멀리 날아가요. 그래서 기울기의 길이가 <b>정한 값</b>을 넘으면 그 길이로 줄여요.</p>`,
       c:S=>{ const a=clip(CLIP[S.clip]); return ctl(picks("자르는 기준","clip",["자르지 않기","길이 10","길이 1","길이 0.1"],S.clip))+`<p>${[`30번째 걸음에서 기울기가 튀어 손실이 <b>${nf(a.peak)}</b>까지 올랐어요. 되돌아오느라 걸음을 버렸어요.`,`튄 걸음을 10으로 줄여서 손실이 ${nf(a.peak)}까지만 올랐어요.`,`튄 걸음이 거의 티가 안 나요. 평소 걸음은 조금 줄지만 잘 내려가요.`,`모든 걸음이 너무 작아져서 80걸음 뒤에도 손실이 <b>${nf(a.L.at(-1))}</b>예요.`][S.clip]}</p>`; },
       r:`공개된 여러 논문이 길이 1.0을 기준으로 잘라요. 큰 모델을 배울 때 손실이 갑자기 튀는 일은 흔히 보고돼요.`,
       scene:S=>{ const a=clip(CLIP[S.clip]), pl=plot([{v:a.L.map(nl),n:81,c:"var(--acc)"}],{o:{mk:[[0,30]]}}), h=hill({path:a.P}); return {B:[h,pl],L:[above(pl,"손실 (점선: 0.01)",{dy:-14}),under(h,S.clip?`기준 길이 ${CLIP[S.clip]}`:"자르지 않음",{tone:"sun"})]}; }}
    ]};
})();

/* ═════════ 크면 왜 잘할까 ═════════ */
const SCALE=(()=>{
  // Chinchilla 논문(Hoffmann 등, 2022)이 맞춘 식: 손실 = 1.69 + 406.4 ÷ N^0.34 + 410.7 ÷ D^0.28
  const E=1.69, A=406.4, B=410.7, al=.34, be=.28, Lf=(N,D)=>E+A/N**al+B/D**be, LN=N=>E+A/N**al;
  const sup=n=>String(n).replace(/\d/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]), sci=v=>{ let e=Math.floor(Math.log10(v)), m=+(v/10**e).toFixed(1); if(m>=10){ m=1; e++; } return `${m}×10${sup(e)}`; };
  const r2=v=>v.toFixed(2), nl=L=>(L-1.5)/2;
  const CS=[1e21,1e23,1e25], opt=memo(k=>{ let b=null; for(let e=7;e<=13;e+=.01){ const N=10**e, l=Lf(N,CS[k]/6/N); if(!b||l<b.l) b={e,N,D:CS[k]/6/N,l}; } return b; });
  const MD=[["GPT-3 Small",1.25e8,3e11],["GPT-3",1.75e11,3e11],["Chinchilla",7e10,1.4e12]], FL=S=>6*MD[S.md][1]*MD[S.md][2];
  const EFF=4e14, gpuH=S=>FL(S)/EFF/3600, GN=[64,256,1024,4096,16384], mwh=v=>v<10?num1(v):num(v), tf=h=>h<1?Math.max(1,Math.round(h*60))+"분":h<24?num1(h)+"시간":num1(h/24)+"일";
  const pTok=e=>.02+.96/(1+Math.exp(-1.5*(e-9))), AK=[1,5,10,20];
  const DS=[["1조 토큰",1e12],["10조 토큰",1e13],["끝없이",Infinity]], LD=(N,D)=>D===Infinity?LN(N):Lf(N,D);
  const TZ=[2.2,1.7,1.3,.4,.2], TN=["맑다","파랗다","예쁘다","흐리다","높다"];
  const plot=(s,o={})=>part("llm3Plot","pl",o.x??70,o.y??-50,{w:o.w||330,d:40,h:o.h||220,s,...o.o});
  const curve=(fn,a=7,b=12,n=51)=>seq(n,i=>fn(10**(a+(b-a)*i/(n-1))));
  const model=(e,o={})=>part("layersO","md",o.x??-250,o.y??130,{w:60+(e-7)*12,d:50+(e-7)*8,h:50+(e-7)*22,n:Math.round(2+(e-7)*1.2),...o.o});
  return {id:"scaling",title:"크면 왜 잘할까",sub:"모델과 글을 키울수록 손실이 내려가는 모양을 직접 계산해요.",legend:"Chinchilla 논문(2022)이 맞춘 식으로 계산한 값이에요.",key:"스케일링 법칙 scaling law 거듭제곱 Chinchilla 계산량 FLOPs 6ND 창발 증류 distillation",
    init:()=>({step:0,ne:18,cs:1,e2:40,md:1,gn:3,ak:10,e5:20,ds:0,e6:22,dsl:1,tT:2}),
    goals:[["거듭제곱 곡선",0],["크기와 글의 균형",1],["계산량 어림하기",2],["시간과 전기 어림",3],["갑자기 생기는 능력 논쟁",4],["끝없이 커지지 않는 까닭",5],["작은 모델에 옮겨 담기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const N=10**(S.ne/2); return [["매개변수",big(N)+"개",0],["손실",r2(LN(N)),1]]; }
      if(s===1){ const N=10**(S.e2/4), D=CS[S.cs]/6/N; return [["매개변수",big(N)+"개",0],["토큰",big(D)+"개",0],["손실",r2(Lf(N,D)),1]]; }
      if(s===2) return [["매개변수",big(MD[S.md][1])+"개",0],["토큰",big(MD[S.md][2])+"개",0],["계산량",sci(FL(S))+"번",1]];
      if(s===3) return [["걸리는 시간",tf(gpuH(S)/GN[S.gn]),1],["전기",mwh(gpuH(S)/1000)+"MWh",1]];
      if(s===4){ const p=pTok(S.e5/2); return [["토큰 하나",pct(p),0],[`${S.ak}개 모두`,pct(p**S.ak),1]]; }
      if(s===5){ const N=10**(S.e6/2), D=DS[S.ds][1]; return [["손실",r2(LD(N,D)),1],["바닥",r2(D===Infinity?E:E+B/D**be),0]]; }
      const p=S.dsl?softmax(TZ,S.tT/2):TN.map((_,i)=>i?0:1); return [["맑다",pct(p[0]),1],["파랗다",pct(p[1]),0]]; },
    steps:[
      {n:"거듭제곱",k:"직접 해보기",h:"10배마다 같은 비율로 줄어요",
       b:`<p>모델을 키우면 손실이 내려가요. 직선이 아니라 <b>거듭제곱 곡선</b>이에요. 10배 키울 때마다 바닥 위로 남은 몫이 같은 비율로 줄어요.</p>`,
       c:S=>{ const N=10**(S.ne/2), L=LN(N); return ctl(range("매개변수 수","ne",S.ne,14,24,1,big(N)+"개","1,000만","1조"))+`<p>손실 <b>${r2(L)}</b>, 바닥 1.69 위로 ${r2(L-E)} 남았어요. 10배 키우면 남은 몫이 10<sup>−0.34</sup> ≈ <b>0.46배</b>가 돼요.</p>`; },
       r:`글이 아주 많다고 보고 셈했어요. 여러 크기의 모델을 실제로 배워 보고 맞춘 식이라, 아주 큰 쪽은 어림이에요.`,
       scene:S=>{ const e=S.ne/2, i=Math.round((e-7)*10), pl=plot([{v:curve(N=>nl(LN(N)))}],{o:{mk:[[0,i]],lo:nl(E)}}), m=model(e); return {B:[m,pl],L:[above(pl,"손실 (가로: 10배마다 한 칸)",{dy:-14}),{id:"fl",x:240,y:-50,z:40,dy:-8,text:"바닥 1.69",tone:"mute"},under(m,big(10**e)+"개",{tone:"sun"})]}; }},
      {n:"균형",k:"직접 해보기",h:"모델을 키울까, 글을 늘릴까?",
       b:`<p>계산량이 정해져 있으면, 모델을 키울수록 읽을 수 있는 글이 줄어요. 어디서 손실이 <b>가장 낮을까요</b>?</p>`,
       c:S=>{ const N=10**(S.e2/4), D=CS[S.cs]/6/N, o=opt(S.cs), L=Lf(N,D); return ctl(picks("계산량","cs",CS.map(sci),S.cs)+range("모델 크기","e2",S.e2,32,50,1,big(N)+"개","1억","3,000억"))+`<p>토큰 ${big(D)}개를 읽어요. ${L-o.l<.01?"<b>거의 가장 낮은 곳</b>이에요.":N>o.N?"모델이 너무 커서 글을 조금밖에 못 봐요.":"글은 많은데 모델이 작아서 다 담지 못해요."} 이 식으로는 매개변수 ${big(o.N)}개, 토큰 ${big(o.D)}개가 가장 좋아요.</p>`; },
       r:`Chinchilla 논문은 여러 방법으로 어림해 ‘매개변수 1개에 토큰 20개쯤’을 권했어요. 이 식 하나로 셈하면 토큰 쪽이 더 많게 나와요.`,
       scene:S=>{ const N=10**(S.e2/4), o=opt(S.cs), C=CS[S.cs], fn=n=>nl(Lf(n,C/6/n)), v=curve(fn,8,12.5,46), i=Math.round((S.e2/4-8)*10), j=Math.round((o.e-8)*10), pl=plot([{v}],{o:{mk:[[0,Math.max(0,Math.min(45,j))],[0,i]],cur:i/45}}), ok=Lf(N,C/6/N)-o.l<.01, t=ok?0:Math.max(-1,Math.min(1,(o.e-S.e2/4)/1.2)), sc=part("scaleO","sc",-250,140,{l:"모델",r:"글",t,fs:11});
         return {B:[sc,pl],L:[above(pl,"손실 (가로: 모델 크기)",{dy:-14}),under(sc,ok?"균형이 맞아요":t<0?"글이 모자라요":"모델이 작아요",{tone:"sun"})]}; }},
      {n:"6ND",k:"직접 해보기",h:"계산량 = 6 × 매개변수 × 토큰",
       b:`<p>토큰 하나를 배울 때 매개변수 하나마다 앞으로 계산에 곱셈·덧셈 <b>2번</b>, 뒤로 계산에 <b>4번</b>쯤 들어요. 그래서 계산량은 <b>6 × 매개변수 × 토큰</b>이에요.</p>`,
       c:S=>{ const [nm,N,D]=MD[S.md]; return ctl(picks("어떤 모델?","md",MD.map(m=>m[0]),S.md))+`<p>6 × ${big(N)} × ${big(D)} = <b>${sci(FL(S))}</b>번. ${["가장 작은 GPT-3도 같은 양의 글을 읽었어요.","GPT-3 논문에 적힌 3.14×10²³번과 거의 같아요.","논문에 적힌 5.76×10²³번과 비슷해요."][S.md]}</p>`; },
       r:`어텐션 계산처럼 글 길이에 따라 늘어나는 몫은 뺀 어림식이에요. 글이 아주 길면 그 몫이 커져요.`,
       scene:S=>{ const e=Math.log10(MD[S.md][1]), bk=part("booksO","bk",-270,0,{n:Math.round(Math.log10(MD[S.md][2])-6)}), m=model(e,{x:-20,y:0}), b=part("bar","fl",220,0,{w:80,d:70,h:(Math.log10(FL(S))-19)*40,m:"sun",grow:1});
         return {B:[bk,m,b],W:[{...link(bk,m),flow:go2(1.2,"acc")}],L:[under(bk,big(MD[S.md][2])+" 토큰"),above(m,"앞으로 2번 + 뒤로 4번",{tone:"mute"}),under(m,big(MD[S.md][1])+"개"),above(b,sci(FL(S))+"번",{tone:"sun"})]}; }},
      {n:"시간과 전기",k:"직접 해보기",h:"GPU가 몇 장이면 며칠 걸릴까요?",legend:"GPU 빠르기, 쓰는 비율, 전력은 어림한 값이에요.",
       b:`<p>GPU 한 장은 1초에 1,000조 번쯤 계산하지만 실제로는 <b>40%</b>쯤만 써요. 서버와 냉방까지 한 장에 <b>1kW</b>로 어림해요.</p>`,
       c:S=>{ const n=GN[S.gn], kwh=gpuH(S); return ctl(range("GPU","gn",S.gn,0,4,1,num(n)+"장","64장","16,384장"))+`<p>3단계의 ${MD[S.md][0]}: <b>${tf(kwh/n)}</b>, 전기 <b>${mwh(kwh/1000)}MWh</b>. 한 집이 한 달 300kWh를 쓰면 ${kwh<300?`한 집 한 달 치의 ${pct(kwh/300)}`:`${big(kwh/300)}집의 한 달 치`}예요. GPU를 늘려도 전기는 같아요.</p>`; },
       r:`칩마다 빠르기와 전력이 달라요. 통신 때문에 쓰는 비율이 더 떨어지기도 해요.`,
       scene:S=>{ const n=GN[S.gn], d=gpuH(S)/n/24, k=Math.min(8,2+S.gn*1.5), tw=part("tower","dc",-240,90,{w:70+S.gn*14,d:64+S.gn*12,h:80+S.gn*22}), ck=part("clock","ck",-40,-170,{t:Math.max(.02,Math.min(.98,d/120)),w:90,d:90,h:104,st:d>120?"bad":"ok"}), b=part("bar","en",230,-20,{w:76,d:66,h:8+Math.log10(gpuH(S)+1)*26,m:"sun",grow:1});
         return {B:[tw,ck,b],L:[under(tw,`GPU ${num(n)}장`),above(ck,tf(gpuH(S)/n),{tone:d>120?"bad":"sun"}),above(b,mwh(gpuH(S)/1000)+"MWh",{tone:"sun"}),under(b,"전기")]}; }},
      {n:"갑자기?",k:"직접 해보기",h:"능력이 갑자기 생길까요?",legend:"토큰 하나를 맞힐 확률은 설명을 위해 만든 곡선이에요.",
       b:`<p>어떤 능력은 모델이 어느 크기를 넘자 <b>갑자기</b> 생긴 듯 보여요. 그런데 답이 토큰 여러 개면 <b>모두 맞아야</b> 정답이에요.</p>`,
       c:S=>{ const p=pTok(S.e5/2); return ctl(pickN("답의 길이","ak",AK,S.ak,"토큰")+range("모델 크기","e5",S.e5,14,24,1,big(10**(S.e5/2))+"개","1,000만","1조"))+`<p>토큰 하나 ${pct(p)}, ${S.ak}개 모두 <b>${pct(p**S.ak)}</b>. ${S.ak>=10?"한 토큰 실력은 천천히 늘어도 점수는 확 뛰어요.":"답이 짧으면 점수도 천천히 올라요."}</p>`; },
       r:`‘갑자기 생긴다’는 연구(2022)와 ‘재는 방법 탓’이라는 연구(2023)가 지금도 맞서 있어요.`,
       scene:S=>{ const v=seq(51,i=>pTok(7+i/10)), i=Math.round((S.e5/2-7)*10), pl=plot([{v,c:"var(--acc)"},{v:v.map(p=>p**S.ak),c:"var(--bad)",wd:3.6}],{o:{mk:[[0,i],[1,i]],cur:i/50}}), bt=part("botO","bot",-250,120,{mood:pTok(S.e5/2)**S.ak>.5?"ok":"think"});
         return {B:[bt,pl],L:[above(pl,"파랑: 토큰 하나 · 빨강: 모두 맞힘",{dy:-14}),under(bt,big(10**(S.e5/2))+"개",{tone:"sun"})]}; }},
      {n:"바닥",k:"직접 해보기",h:"끝없이 커지지는 않아요",
       b:`<p>곡선에는 <b>바닥</b>이 있어요. 글에는 원래 맞힐 수 없는 부분이 있기 때문이에요. 게다가 좋은 글의 양에도 끝이 있어요.</p>`,
       c:S=>{ const N=10**(S.e6/2), D=DS[S.ds][1], fl=D===Infinity?E:E+B/D**be; return ctl(picks("읽을 수 있는 글","ds",DS.map(d=>d[0]),S.ds)+range("모델 크기","e6",S.e6,14,24,1,big(N)+"개","1,000만","1조"))+`<p>모델을 아무리 키워도 <b>${r2(fl)}</b> 아래로는 못 가요. ${D===Infinity?"1.69는 글 자체가 가진 맞힐 수 없는 몫이에요.":"글이 모자라면 바닥이 더 높아져요."}</p>`; },
       r:`같은 글을 되풀이해 읽어도 네 번쯤까지는 새 글과 비슷하게 도움이 된다는 연구(2023)가 있어요. 그 뒤로는 효과가 빠르게 줄어요.`,
       scene:S=>{ const D=DS[S.ds][1], fl=D===Infinity?E:E+B/D**be, i=Math.round((S.e6/2-7)*10), pl=plot([{v:curve(N=>nl(LD(N,D)))}],{o:{mk:[[0,i]],lo:nl(fl)}}), bk=part("booksO","bk",-250,130,{n:[3,6,9][S.ds]});
         return {B:[bk,pl],L:[above(pl,`손실 (점선: 바닥 ${r2(fl)})`,{dy:-14}),under(bk,DS[S.ds][0],{tone:"sun"})]}; }},
      {n:"증류",k:"직접 해보기",h:"큰 모델의 답을 작은 모델이 따라 배워요",legend:EX,
       b:`<p>큰 모델(선생)의 답을 작은 모델(학생)이 따라 배워요. 이걸 <b>증류</b>라고 해요. 정답 하나 대신 선생의 <b>확률 전체</b>를 보여 줘요.</p>`,
       c:S=>{ const p=softmax(TZ,S.tT/2); return ctl(picks("학생에게 보여 줄 것","dsl",["정답만","선생의 확률"],S.dsl)+(S.dsl?range("온도 (올리면 작은 확률도 잘 보여요)","tT",S.tT,1,8,1,(S.tT/2).toFixed(1),"0.5","4"):""))+`<p>${S.dsl?`‘파랗다’ ${pct(p[1])}, ‘예쁘다’ ${pct(p[2])}. 비슷한 말이 무엇인지도 함께 배워요.`:"‘맑다’만 100%이고 나머지는 모두 0이에요. 비슷한 말이 무엇인지는 알려 주지 않아요."}</p>`; },
       r:`DistilBERT는 BERT보다 40% 작고 60% 빠르면서, 성능은 97%쯤 지켰다고 보고했어요.`,
       scene:S=>{ const p=S.dsl?softmax(TZ,S.tT/2):TN.map((_,i)=>i?0:1), t=part("botO","tch",-280,-40,{w:110,d:72,h:156,m:"violet"}), st=part("botO","stu",280,60,{w:64,d:44,h:92}), B=chart(p,{x:-110,y:10,sp:58,w:44,d:50,unit:190,id:"pp",lag:40,tone:i=>i?"acc":"sun"});
         return {B:[t,...B,st],L:[above(t,"선생 (큰 모델)"),under(st,"학생 (작은 모델)"),...B.map((b,i)=>(i%2?under:above)(b,`${TN[i]} ${pct(p[i])}`,{tone:i?"mute":"sun"}))]}; }}
    ]};
})();

/* ═════════ 칩 수천 개로 ═════════ */
const PARALLEL=(()=>{
  const NS=[1e9,7e9,1.3e10,7e10,1.75e11], GB=80e9, need=N=>Math.ceil(16*N/GB);
  const gpu=(id,x,y,o={})=>part("llm3Gpu",id,x,y,{w:o.w||110,d:o.d||30,h:o.h||64,...o.o});
  // 파이프라인: 4단계, 앞으로 한 칸·뒤로 한 칸
  const MB=[1,2,4,8], PS=4;
  const W4=[[.5,-.2,.1,.8],[.3,.4,-.6,.2],[-.1,.7,.2,-.3],[.6,-.5,.4,.1]], XV=[1,.5,-.5,1], YV=[0,1,2,3].map(j=>XV.reduce((a,x,i)=>a+x*W4[i][j],0)), TP=[1,2,4];
  const f1=v=>String(+v.toFixed(2)).replace("-","−");
  // 통신: 70억 개 모델, 기울기 16비트 14GB, GPU 8장, 한 장이 한 걸음에 토큰 8,192개
  const GR=14e9, BW=[400e9,50e9], COMP=6*7e9*8192/4e14, comm=k=>2*7/8*GR/BW[k];
  // 고장: GPU 한 장이 5만 시간에 한 번. 저장 2분, 다시 켜기 10분, 30일 모의실험
  const GK=[1000,4000,16000], IV=[10,60,360];
  const fail=memo((gk,iv)=>{ const r=rng(31), mtbf=5e4*60/GK[gk], I=IV[iv], SAVE=2, RE=10, T=30*24*60; let t=0, good=0, since=0, fails=0, save=0, nf=expo(r,mtbf);
    while(t<T){ const a=I-since; if(nf<Math.min(t+a,T)){ fails++; t=nf+RE; since=0; nf=t+expo(r,mtbf); continue; } if(t+a>=T){ good+=T-t; break; } t+=a; since=I;
      if(nf<t+SAVE){ fails++; t=nf+RE; since=0; nf=t+expo(r,mtbf); continue; } t+=SAVE; save+=SAVE; good+=I; since=0; }
    return {fails,good:Math.min(1,good/T),save:save/T}; });
  const FM=[["32비트",23,4],["16비트",7,2],["8비트",3,1]], US=[.01,.001,1e-4];
  const rnd=(x,m)=>{ if(m>=23) return Math.fround(x); if(x===0) return 0; const q=2**(Math.floor(Math.log2(Math.abs(x)))-m); return Math.round(x/q)*q; };
  const add=memo((fm,us)=>{ let w=1; for(let i=0;i<100;i++) w=rnd(w+US[us],FM[fm][1]); return w; });
  const BITS=[[1,8,23],[1,8,7],[1,4,3]];
  return {id:"parallel",title:"칩 수천 개로",sub:"모델이 한 장에 안 들어가면, 데이터와 층과 행렬을 나눠 맡겨요.",legend:SIM,key:"병렬 학습 데이터 병렬 파이프라인 병렬 텐서 병렬 ZeRO all-reduce 체크포인트 혼합 정밀도 bf16 fp8",
    init:()=>({step:0,pm:1,dn:4,zr:0,mbv:4,tp:2,ln:1,ov:0,gk:2,iv:1,fm:1,us:1}),
    goals:[["배울 때 드는 메모리",0],["데이터를 나눠 맡기기",1],["층을 나눠 맡기기",2],["행렬을 나눠 맡기기",3],["주고받는 시간",4],["고장 나도 이어 하기",5],["낮은 정밀도로 계산하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const N=NS[S.pm]; return [["배울 때",bytes(16*N),1],["80GB GPU",need(N)+"장",1]]; }
      if(s===1){ const per=S.zr?16e9/S.dn:16e9; return [["한 장의 메모리",bytes(per),1],["한 장이 보내는 양",S.dn>1?bytes(2*(S.dn-1)/S.dn*2e9*(S.zr?1.5:1)):"없음",0]]; }
      if(s===2){ const m=S.mbv; return [["노는 시간",pct((PS-1)/(m+PS-1)),1],["시간 칸",2*(m+PS-1)+"칸",0]]; }
      if(s===3) return [["GPU",S.tp+"장",0],["한 장의 무게 몫",pct(1/S.tp),1]];
      if(s===4){ const c=comm(S.ln), tot=S.ov?Math.max(COMP,c):COMP+c; return [["한 걸음",tot.toFixed(2)+"초",1],["GPU가 일하는 시간",pct(COMP/tot),0]]; }
      if(s===5){ const a=fail(S.gk,S.iv); return [["30일 동안 멈춤",a.fails+"번",0],["쓸모 있게 일함",pct(a.good),1]]; }
      return [["한 숫자",FM[S.fm][2]+"바이트",0],["100번 더한 뒤",String(+add(S.fm,S.us).toFixed(4)),1]]; },
    steps:[
      {n:"안 들어가요",k:"직접 해보기",h:"모델이 GPU 한 장에 안 들어가요",
       b:`<p>배울 때는 매개변수마다 숫자를 여럿 들고 있어요. 16비트 무게와 기울기에 2바이트씩, Adam이 쓰는 32비트 값 셋에 12바이트. 모두 <b>16바이트</b>예요.</p>`,
       c:S=>{ const N=NS[S.pm]; return ctl(picks("모델 크기","pm",["10억","70억","130억","700억","1,750억"],S.pm))+`<p>${big(N)} × 16바이트 = <b>${bytes(16*N)}</b>. 80GB GPU가 적어도 <b>${need(N)}장</b> 필요해요. 답만 할 때는 무게 2바이트씩, ${bytes(2*N)}이면 돼요.</p>`; },
       r:`32비트 값 셋은 무게의 원본과 Adam이 기억하는 두 값이에요. 중간 계산 결과도 메모리를 차지해서 실제로는 더 들어요.`,
       scene:S=>{ const N=NS[S.pm], k=need(N), n=Math.min(12,k), last=16*N/GB-(k-1), sc=16, a=part("bar","mw",-280,60,{w:70,d:64,h:2*sc,m:"acc"}), b=part("bar","mg",-280,60,{w:70,d:64,h:2*sc,z:2*sc,m:"violet"}), c=part("bar","mo",-280,60,{w:70,d:64,h:12*sc,z:4*sc,m:"sun"}), G=seq(n,i=>gpu("g"+i,-30+(i%3)*135,-150+Math.floor(i/3)*85,{o:{mem:i===k-1?last:1,st:i===k-1&&last<.9?"ok":"busy",delay:i*30}}));
         return {B:[a,b,c,...G],L:[{id:"lw",x:-345,y:115,z:16,dy:0,text:"무게 2",tone:"mute"},{id:"lg",x:-225,y:15,z:48,dy:0,text:"기울기 2",tone:"mute"},{id:"lo",x:-225,y:15,z:150,dy:0,text:"Adam 값 12",tone:"sun"},above(G[0],k>12?`GPU ${k}장 (12장만 그렸어요)`:`GPU ${k}장`,{tone:"sun",dy:-20})],V:[[-280,60,260]]}; }},
      {n:"데이터 나누기",k:"직접 해보기",h:"모델은 같게, 글 묶음은 나눠서",
       b:`<p>GPU마다 같은 모델을 두고 글 묶음만 <b>나눠</b> 줘요. 각자 구한 기울기의 <b>평균을 맞춰</b> 같은 걸음을 걸어요. 매개변수 10억 개 모델이에요.</p>`,
       c:S=>{ const per=S.zr?16e9/S.dn:16e9, cm=2*(S.dn-1)/S.dn*2e9*(S.zr?1.5:1); return ctl(pickN("GPU","dn",[1,2,4,8],S.dn,"장")+picks("담는 법","zr",["모두 복사","나눠 담기"],S.zr))+`<p>한 장에 <b>${bytes(per)}</b>를 담아요. ${S.dn>1?`한 걸음마다 한 장이 ${bytes(cm)}를 주고받아요.`:"혼자라 주고받을 게 없어요."} ${S.zr&&S.dn>1?"주고받는 양은 1.5배가 돼요.":""}</p>`; },
       r:`무게, 기울기, Adam 값을 GPU마다 나눠 두는 방법을 ZeRO라고 해요. 필요할 때마다 서로 빌려 써요.`,
       scene:S=>{ const n=S.dn, rows=n>2?2:1, cols=n/rows, per=S.zr?16e9/n:16e9, G=seq(n,i=>{ const r=Math.floor(i/cols), c=r?cols-1-i%cols:i%cols; return gpu("g"+i,(c-(cols-1)/2)*175,(r-(rows-1)/2)*170,{o:{mem:per/GB,delay:i*30}}); });
         const W=n<2?[]:n===2?[{...link(G[0],G[1],{off:-8}),flow:go2(1.4)},{...link(G[0],G[1],{off:8}),flow:{...go2(1.4),rev:1}}]:G.map((g,i)=>({...link(g,G[(i+1)%n]),flow:go2(1.4)}));
         return {B:G,W,L:[above(G[0],`한 장에 ${bytes(per)} · 글 1/${n}씩`,{tone:"sun",dy:-18})]}; }},
      {n:"층 나누기",k:"직접 해보기",h:"층을 GPU에 차례로 나눠 담아요",
       b:`<p>모델의 층을 GPU 4장에 차례로 나눠 담아요. 앞 GPU가 끝나야 뒤 GPU가 일할 수 있어서 <b>노는 시간</b>(거품)이 생겨요. 묶음을 잘게 쪼개면 줄어요.</p>`,
       c:S=>{ const m=S.mbv; return ctl(pickN("잘게 쪼갠 묶음","mbv",MB,m,"개"))+`<p>노는 시간은 (4 − 1) ÷ (${m} + 4 − 1) = <b>${pct((PS-1)/(m+PS-1))}</b>예요. ${m===1?"한 번에 한 GPU만 일해요.":m<8?"쪼갤수록 GPU가 함께 일하는 칸이 늘어요.":"대부분의 칸에서 GPU가 일해요."}</p>`; },
       r:`이렇게 층을 나누는 방법을 파이프라인 병렬이라고 해요. 앞뒤 계산 순서를 섞어 거품을 더 줄이는 방법도 있어요.`,
       scene:S=>{ const m=S.mbv, cols=2*(m+PS-1), cw=Math.min(40,450/cols), x0=-200, B=[], L=[], C=["acc","violet","green","sun"];
         for(let s=0;s<PS;s++){ const y=(s-1.5)*90, g=gpu("g"+s,-310,y,{w:84,d:26,h:52}); B.push(g,part("pad","rw"+s,x0+cols*cw/2,y,{w:cols*cw+8,d:60,h:4})); L.push((s%2?under:above)(g,`${s*8+1}~${s*8+8}층`,{tone:"mute"}));
           for(let j=0;j<m;j++){ const tf=s+j, tb=m+PS-1+(PS-1-s)+j; [[tf,"f"],[tb,"b"]].forEach(([t,k])=>B.push(part("pack",`c${s}_${j}${k}`,x0+(t+.5)*cw,y,{w:cw-4,d:46,h:k==="f"?14:22,m:k==="f"?C[j%4]:"card",z:4,delay:(t)*20}))); } }
         return {B,L:[...L,{id:"tm",x:x0+cols*cw,y:-180,z:0,dy:-10,text:"시간 →",tone:"mute"},{id:"lg",x:x0,y:205,z:0,dy:14,text:"낮은 칸: 앞으로 · 높은 칸: 뒤로",tone:"mute"}],V:[[-330,-200,0],[260,200,0]]}; }},
      {n:"행렬 나누기",k:"직접 해보기",h:"큰 행렬을 열로 쪼개 맡겨요",
       b:`<p>층 하나의 행렬이 너무 크면 <b>열을 나눠</b> GPU마다 맡겨요. 각자 자기 몫의 출력만 계산해서 이어 붙여요. 결과는 한 장에서 한 것과 똑같아요.</p>`,
       c:S=>{ const t=S.tp, k=4/t; return ctl(pickN("나눌 GPU","tp",TP,t,"장"))+`<p>GPU 1은 출력 ${k}개를 맡아요. 첫째 출력은 ${XV.map((x,i)=>`${f1(x)}×${f1(W4[i][0])}`).join(" + ")} = <b>${f1(YV[0])}</b>. 한 장이 맡는 무게는 <b>${pct(1/t)}</b>예요.</p>`; },
       r:`층마다 결과를 모아야 해서 주고받는 일이 아주 잦아요. 그래서 보통 빠른 선으로 이어진 한 서버 안에서만 나눠요.`,
       scene:S=>{ const t=S.tp, k=4/t, gap=t===1?0:t===2?50:36, tw=k*40, tot=t*tw+(t-1)*gap, x=part("vecO","xv",-300,0,{v:XV,num:1,dp:1,w:40,h:150}), y=part("vecO","yv",300,0,{v:YV.map(v=>v/1.5),num:0,w:40,h:150}), G=seq(t,g=>part("gridO","w"+g,-tot/2+g*(tw+gap)+tw/2,0,{w:tw,d:160,h:40,v:W4.map(r=>r.slice(g*k,g*k+k)),num:1,dp:1}));
         return {B:[x,...G,y],L:[under(x,"입력"),above(y,"출력 "+YV.map(f1).join(", "),{tone:"sun",dy:-20}),...G.map((g,i)=>(i%2?under:above)(g,`GPU ${i+1}`,{tone:"sun"}))],W:[{...link(x,G[0]),arrow:1},{...link(G[t-1],y),arrow:1}]}; }},
      {n:"주고받기",k:"직접 해보기",h:"소식을 주고받는 시간도 걸려요",legend:"선의 빠르기(초당 400GB와 50GB)와 계산 속도는 어림한 값이에요.",
       b:`<p>GPU 8장이 한 걸음마다 기울기 <b>14GB</b>의 평균을 맞춰요. 한 서버 안은 빠른 선으로, 서버끼리는 그보다 느린 네트워크로 이어져 있어요.</p>`,
       c:S=>{ const c=comm(S.ln), tot=S.ov?Math.max(COMP,c):COMP+c; return ctl(picks("어디에 있나요?","ln",["한 서버 안","서버 두 대"],S.ln)+picks("언제 보내나요?","ov",["계산 끝나고","계산하면서"],S.ov))+`<p>계산 ${COMP.toFixed(2)}초, 주고받기 ${c.toFixed(2)}초 → 한 걸음 <b>${tot.toFixed(2)}초</b>. GPU가 일하는 시간은 <b>${pct(COMP/tot)}</b>예요.</p>`; },
       r:`뒤쪽 층의 기울기가 나오는 대로 먼저 보내면 계산과 겹칠 수 있어요. 큰 학습은 이런 겹치기에 공을 많이 들여요.`,
       scene:S=>{ const two=S.ln===1, B=[], W=[], c=comm(S.ln), sc=240/1.4, pads=two?[part("pad","pa",-170,-40,{w:260,d:220,h:8}),part("pad","pb",170,-40,{w:260,d:220,h:8})]:[part("pad","pa",0,-40,{w:520,d:220,h:8})];
         const pos=i=>two?[(i<4?-170:170)+(i%2?60:-60),-40+(i%4<2?-55:55)]:[-195+(i%4)*130,-40+(i<4?-55:55)], G=seq(8,i=>{ const [x,y]=pos(i); return gpu("g"+i,x,y,{w:96,d:28,h:54}); });
         const ring=two?[0,1,3,2]:[0,1,2,3]; [0,4].forEach(o=>ring.forEach((a,i)=>{ if(two||i<3) W.push({...link(G[o+a],G[o+ring[(i+1)%4]]),flow:go2(.8,"green",1)}); })); if(!two) [0,3].forEach(i=>W.push({...link(G[i],G[i+4]),flow:go2(.8,"green",1)})); else W.push({...link(G[1],G[4]),tone:"sun",flow:go2(2.6,"bad",1)});
         const tc=part("bar","tc",-250+COMP*sc/2,190,{w:COMP*sc,d:26,h:16,m:"acc"}), tm=part("bar","tm",-250+(S.ov?0:COMP*sc)+c*sc/2,230,{w:Math.max(4,c*sc),d:26,h:16,m:"sun"});
         return {B:[...pads,...G,tc,tm],W,L:[...pads.map((p,i)=>above(p,two?`서버 ${i+1}`:"서버 한 대",{tone:"mute",dy:-6})),above(tc,`계산 ${COMP.toFixed(2)}초`,{tone:"mute",dy:-16}),under(tm,`주고받기 ${c.toFixed(2)}초`,{tone:"sun",dy:30})],V:[[-300,190,0],[300,230,0]]}; }},
      {n:"이어 하기",k:"직접 해보기",h:"고장 나면 저장한 곳부터 다시",legend:"GPU 한 장이 5만 시간에 한 번 고장 난다고 보고 30일을 모의실험했어요.",
       b:`<p>GPU가 수천 장이면 자주 고장 나요. 그래서 <b>정기적으로 저장</b>하고, 멈추면 마지막 저장부터 다시 해요. 저장 2분, 다시 켜기 10분이에요.</p>`,
       c:S=>{ const a=fail(S.gk,S.iv); return ctl(picks("GPU","gk",GK.map(v=>num(v)+"장"),S.gk)+picks("저장 간격","iv",["10분","1시간","6시간"],S.iv))+`<p>30일 동안 ${a.fails}번 멈췄고, 쓸모 있게 일한 시간은 <b>${pct(a.good)}</b>예요. ${a.good<.3?"고장이 저장보다 잦아 거의 못 나아가요.":S.iv===0?"자주 저장하니 저장 시간이 커요.":"드물게 저장하면 되돌아갈 게 많아요."}</p>`; },
       r:`Llama 3 논문은 GPU 1만 6천여 장으로 54일 동안 400번 넘게 뜻밖에 멈췄다고 적었어요.`,
       scene:S=>{ const a=fail(S.gk,S.iv), G=seq(6,i=>gpu("g"+i,-310+(i%3)*115,-190+Math.floor(i/3)*85,{w:100,d:28,h:56,o:{st:a.fails&&i===4?"bad":"ok"}})), d=part("db","db",150,-170,{w:90,d:90,h:84}), v=[a.good,a.save,Math.max(0,1-a.good-a.save)], B=chart(v,{x:20,y:140,sp:110,w:70,d:60,unit:170,id:"fr",lag:50,tone:i=>["green","sun","bad"][i]});
         return {B:[...G,d,...B],W:[{...link(G[2],d,{turn:"x"}),flow:go2(1.6,"acc",2)}],L:[under(d,"저장소"),...B.map((b,i)=>(i?under:above)(b,`${["일함","저장","잃음"][i]} ${pct(v[i])}`,{tone:["ok","sun","bad"][i]})),above(G[0],`GPU ${num(GK[S.gk])}장`,{tone:"mute",dy:-16})]}; }},
      {n:"낮은 정밀도",k:"직접 해보기",h:"16비트와 8비트로 계산하면",
       b:`<p>칸이 적은 숫자 형식은 메모리와 시간을 아끼지만 <b>작은 차이</b>를 못 적어요. 무게 1에 작은 고침을 100번 더해 봐요. 16비트는 bf16, 8비트는 fp8 형식이에요.</p>`,
       c:S=>{ const w=add(S.fm,S.us), ex=1+100*US[S.us], k=(w-1)/(ex-1); return ctl(picks("숫자 형식","fm",FM.map(f=>f[0]),S.fm)+picks("한 번 고치는 양","us",US.map(String),S.us))+`<p>${String(+ex.toFixed(4))}이 돼야 하는데 <b>${String(+w.toFixed(4))}</b>예요. ${w===1?"고침이 너무 작아서 한 번도 반영되지 않았어요.":Math.abs(k-1)<.01?"거의 정확해요.":`반올림 때문에 ${pct(k)}만 반영됐어요.`}</p>`; },
       r:`그래서 계산은 16비트나 8비트로 하고, 무게 원본은 32비트로 지켜요. 1단계의 ‘32비트 값’이 이거예요.`,
       scene:S=>{ const [sg,ex,mn]=BITS[S.fm], n=sg+ex+mn, cw=448/n, B=seq(n,i=>part("bar","bt"+i,-224+(i+.5)*cw,-130,{w:Math.max(4,cw-3),d:40,h:18,m:i<sg?"bad":i<sg+ex?"sun":"acc",delay:i*8}));
         const w=add(S.fm,S.us), exv=1+100*US[S.us], k=Math.max(0,(w-1)/(exv-1)), e1=part("bar","ex",-90,110,{w:80,d:70,h:10+150,m:"green"}), e2=part("bar","got",90,110,{w:80,d:70,h:10+150*k,m:"acc",grow:1});
         return {B:[...B,e1,e2],L:[above(B[0],"부호",{tone:"bad",dy:-30}),above(B[sg+Math.floor(ex/2)],"크기",{tone:"sun"}),above(B[sg+ex+Math.floor(mn/2)],`자릿수 ${mn}칸`,{tone:"mute"}),above(e1,"정확히 "+String(+exv.toFixed(4))),above(e2,FM[S.fm][0]+" "+String(+w.toFixed(4)),{tone:"sun"})],V:[[-224,-130,0],[224,-130,0]]}; }}
    ]};
})();
