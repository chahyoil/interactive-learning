"use strict";
/* ═════════ 5장 한계와 속 들여다보기: 새 부품 두 개 ═════════
   llm5Board  세워 둔 판(앞면에 그려요). u,v는 −1~1
              dots:[[u,v,색]], arrows:[[u0,v0,u1,v1,색,굵기]], cut:[a,b,c] 직선 a·u+b·v=c, marks:[[u,v,글자,색,크기]], axes:0 이면 축 없음
   llm5Shield 구멍 난 치즈 한 장(+x 쪽 면에 구멍) {hs:[[y 비율,z 비율,반지름 비율],…], st:"off"} */
Object.assign(ART,{
  llm5Board(w,d,h,o){ const Y=d, X=u=>w/2+u*w*.43, Z=v=>h/2+v*h*.43, at=(u,v)=>[X(u),Y,Z(v)];
    let s=cube(0,0,0,w,d,h,MAT.navy)+onF(w*.035,h*.045,w*.93,h*.91,Y,"#fdfbf6");
    if(o.axes!==0) s+=line([at(-1.08,0),at(1.08,0)],"#cfc6b4",1.5)+line([at(0,-1.08),at(0,1.08)],"#cfc6b4",1.5);
    if(o.cut){ const [a,b,c]=o.cut, B=1.06, q=[]; if(Math.abs(b)>1e-9) for(const u of [-B,B]){ const v=(c-a*u)/b; if(Math.abs(v)<=B) q.push([u,v]); } if(Math.abs(a)>1e-9) for(const v of [-B,B]){ const u=(c-b*v)/a; if(Math.abs(u)<=B) q.push([u,v]); }
      if(q.length>=2){ q.sort((m,n)=>m[0]-n[0]||m[1]-n[1]); s+=line([at(...q[0]),at(...q.at(-1))],"#35445f",3,'stroke-dasharray="9 7"'); } }
    for(const [u,v,c] of o.dots||[]){ const x=X(u), z=Z(v), r=o.ds||5.5, ring=k=>seq(10,i=>[x+Math.cos(i*Math.PI/5)*k,Y,z+Math.sin(i*Math.PI/5)*k]); s+=pg(ring(r+1.6),"#2b261e",NOL)+pg(ring(r),c,NOL); }
    for(const [u0,v0,u1,v1,c,wd=5] of o.arrows||[]){ const x0=X(u0), z0=Z(v0), x1=X(u1), z1=Z(v1), L=Math.hypot(x1-x0,z1-z0); if(L<3) continue;
      const ex=(x1-x0)/L, ez=(z1-z0)/L, hl=Math.min(18,L*.6), bx=x1-ex*hl, bz=z1-ez*hl, nx=-ez*hl*.55, nz=ex*hl*.55;
      s+=line([[x0,Y,z0],[bx,Y,bz]],"var(--line-art,#1d2736)",wd+4)+line([[x0,Y,z0],[bx,Y,bz]],c,wd)+pg([[x1,Y,z1],[bx+nx,Y,bz+nz],[bx-nx,Y,bz-nz]],c); }
    for(const [u,v,t,c="#2b261e",fs=15] of o.marks||[]) s+=word(t,"F",X(u),Y,Z(v),fs,c);
    return s; },
  llm5Shield(w,d,h,o){ const off=o.st==="off", H=o.hs||[[.3,.62,.13],[.68,.35,.1],[.55,.8,.08]]; let s=cube(0,0,0,w,d,h,off?MAT.off:MAT[o.m||"sun"]);
    for(const [fy,fz,r] of H) s+=pg(seq(14,k=>[w,d*fy+Math.cos(k*Math.PI/7)*d*r,h*fz+Math.sin(k*Math.PI/7)*d*r*1.1]),off?"rgba(60,64,76,.22)":"rgba(122,74,12,.5)",NOL);
    return s; }
});
Object.assign(SIZE,{llm5Board:[300,16,220],llm5Shield:[22,150,170]});

/* ═════════ 그럴듯한 거짓말 ═════════ */
const HALLU=(()=>{
  // 아는 사실과 지어낸 사람: 후보 다섯 개의 점수(작은 예시)
  const QQ=[{q:"세종대왕이 태어난 해",c:["1397년","1418년","1392년","1450년","1405년"],z:[5.2,2.4,2,1.3,1]},
            {q:"‘한누리 박사’가 태어난 해",c:["1962년","1958년","1971년","1966년","1949년"],z:[1.25,1.1,1,.95,.9]}];
  const pq=k=>softmax(QQ[k].z);
  // 학습 글에 n번 나온 사실. 후보 20개 가운데 정답 점수는 1.6·ln(1+n), 나머지 19개는 0 근처
  const NS=[0,1,2,4,8,16,32,64,128], OTH=(()=>{ const r=rng(3); return seq(19,()=>Math.exp((r()+r()+r()-1.5)*.6)).reduce((a,b)=>a+b); })();
  const right=n=>{ const e=Math.exp(1.6*Math.log(1+n)); return e/(e+OTH); };
  // 문제 2,000개: 맞힐 확률 p는 10~95%, 모델이 말하는 확신은 1−(1−p)^k
  const QS=(()=>{ const r=rng(4); return seq(2000,()=>{ const p=.1+.85*r(); return {p,ok:r()<p?1:0}; }); })();
  const KS=[.6,1,2,4], KN=["겸손함","딱 맞음","부풀림","많이 부풀림"], said=(p,k)=>1-Math.pow(1-p,k);
  const calib=memo(k=>{ const b=seq(10,()=>({n:0,ok:0,c:0})); QS.forEach(q=>{ const c=said(q.p,KS[k]), i=Math.min(9,Math.floor(c*10)); b[i].n++; b[i].ok+=q.ok; b[i].c+=c; }); const top=b.reduce((a,x,i)=>x.n?i:a,0); return {b,top,ece:b.reduce((s,x)=>s+Math.abs(x.ok-x.c),0)/QS.length}; });
  const PEN=[0,1,3], vote=memo((t,pen)=>{ let R=0,W=0,A=0; QS.forEach(q=>{ if(q.p<t/10) A++; else if(q.ok) R++; else W++; }); return {R,W,A,sc:R-PEN[pen]*W}; });
  const bestT=pen=>seq(10,t=>t).reduce((a,t)=>vote(t,pen).sc>vote(a,pen).sc?t:a,0);
  // 자료 붙이기: 자료에 적힌 답의 점수에 3.5를 더해요
  const RC=["오후 6시","오후 7시","오후 8시","오후 9시"], RZ=[1,1.15,1.05,.9], DOC=[-1,2,0], prag=k=>softmax(RZ.map((z,i)=>z+(DOC[k]===i?3.5:0)));
  const pick5=S=>{ const p=pq(S.q6); S.samp=seq(5,()=>{ let u=S.r6(), i=0; while(i<p.length-1&&(u-=p[i])>0) i++; return i; }); };
  const most=a=>{ const c=seq(5,i=>a.filter(x=>x===i).length); return [argmax(c),Math.max(...c)]; };
  const bot=(x,y,o={})=>part("botO","bot",x,y,o);
  return {id:"hallucination",title:"그럴듯한 거짓말",sub:"모델은 모르는 것도 아는 것처럼 매끄럽게 말해요. 왜 그런지 계산해 보고, 줄이는 방법을 알아봐요.",legend:SIM,key:"환각 hallucination 보정 calibration 모른다고 말하기 RAG SelfCheckGPT 출처 확인",
    init:()=>({step:0,q:1,ni:1,k:2,t:0,pen:0,doc:0,q6:1,r6:rng(17),samp:null}),
    enter:S=>{ if(!S.samp) pick5(S); }, changed:(S,k)=>{ if(k==="q6") pick5(S); },
    acts:{ask:S=>pick5(S)},
    goals:[["다음 말 고르기가 지어내는 까닭",0],["드문 사실일수록 틀리는 까닭",1],["확신과 정답률 견주기",2],["모른다고 말하게 하기",3],["자료와 되묻기로 줄이기",4],["쓰는 사람이 확인할 것",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const p=pq(S.q); return [["1등 확률",pct(p[0]),1],["말투","똑같이 자신 있음",0]]; }
      if(s===1) return [["나온 횟수",NS[S.ni]+"번",0],["정답 확률",pct(right(NS[S.ni])),1]];
      if(s===2){ const c=calib(S.k), b=c.b[c.top]; return [["어긋난 정도",(c.ece*100).toFixed(1)+"%p",1],[`${c.top*10}%대라고 한 답`,pct(b.ok/b.n)+" 맞음",0]]; }
      if(s===3){ const v=vote(S.t,S.pen); return [["점수",num(v.sc)+"점",1],["가장 좋은 문턱",bestT(S.pen)*10+"%",0]]; }
      if(s===4){ const p=prag(S.doc); return [["1등",RC[argmax(p)],1],["확률",pct(Math.max(...p)),0]]; }
      if(s===5){ const p=pq(S.q6); return [["같은 답",most(S.samp)[1]+" / 5번",1],["두 번 물어 같을 확률",pct(p.reduce((a,x)=>a+x*x,0)),0]]; }
      return [["확인할 것","숫자, 출처, 전문 분야",0]]; },
    steps:[
      {n:"왜 생기나",k:"직접 해보기",h:"모르는 것도 매끄럽게 말해요",
       b:`<p>모델은 늘 다음에 올 <b>그럴듯한 말</b>을 골라요. ‘안다’와 ‘모른다’를 따로 적는 칸은 없어요. 그래서 지어낸 답도 똑같이 자신 있게 말해요. 이걸 <b>환각</b>이라고 해요.</p>`,
       c:S=>{ const p=pq(S.q); return ctl(picks("무엇을 물어볼까요?","q",["세종대왕이 태어난 해","지어낸 ‘한누리 박사’"],S.q))+`<p>${S.q?`1등도 <b>${pct(p[0])}</b>뿐이에요. 없는 사람인데도 “${QQ[1].c[0]}에 태어났어요”라고 말해요.`:`많이 읽은 사실이라 1등이 <b>${pct(p[0])}</b>예요. 확률이 한곳에 몰렸어요.`}</p>`; },
       r:`문장의 매끄러움과 내용의 정확함은 따로 움직여요. 그래서 말투만 보고는 맞는 답인지 알 수 없어요.`,
       scene:S=>{ const p=pq(S.q), b=bot(-330,60,{mood:S.q?"think":"ok"}), d=podium(QQ[S.q].c,p,{right:250,sp:95,y:-32,id:"yr"}); return {B:[b,...d.B],L:[above(b,`“${QQ[S.q].c[0]}에 태어났어요.”`,{tone:"sun"}),under(b,QQ[S.q].q,{tone:"mute"}),...d.L]}; }},
      {n:"드문 사실",k:"직접 해보기",h:"드물게 본 사실일수록 지어내요",
       b:`<p>어떤 사실이 학습 글에 몇 번 나왔는지에 따라 정답 확률이 달라져요. 후보 20개 가운데 정답의 점수가 나온 횟수만큼 커진다고 보고 계산해요.</p>`,
       c:S=>{ const n=NS[S.ni], p=right(n); return ctl(range("학습 글에 나온 횟수","ni",S.ni,0,8,1,n+"번","0번","128번"))+`<p>정답을 고를 확률은 <b>${pct(p)}</b>예요. ${n===0?"한 번도 못 본 사실은 그럴듯한 후보 중에서 찍는 것과 같아요.":n<=2?"한두 번 본 사실은 여전히 틀리기 쉬워요.":n<16?"볼수록 정답 쪽으로 기울어요.":"자주 본 사실은 거의 맞혀요."}</p>`; },
       r:`학습 글에 딱 한 번 나온 사실이 많을수록 틀린 답도 많아진다는 연구가 있어요. 유명한 사람의 생일은 맞히고 덜 알려진 사람의 생일은 지어내기 쉬워요.`,
       scene:S=>{ const v=NS.map(right), B=chart(v,{x:-170,sp:58,w:42,d:60,unit:200,id:"fr",lag:30,tone:i=>i===S.ni?"sun":"acc"}), bk=part("booksO","bk",-320,0,{n:Math.max(1,Math.min(8,S.ni)),st:S.ni?"":"off"}); return {B:[bk,...B],L:[above(B[S.ni],`${NS[S.ni]}번 → ${pct(v[S.ni])}`,{tone:"sun"}),under(bk,"학습 글")],V:[[300,0,210]]}; }},
      {n:"확신 맞춰 보기",k:"직접 해보기",h:"90% 확신하면 정말 90% 맞을까요?",
       b:`<p>문제 2,000개를 풀게 하고, 말한 확신이 비슷한 답끼리 모아 실제 정답률을 쟀어요. 둘이 같으면 <b>보정</b>이 잘 됐다고 해요. 점선이 말한 확신, 막대가 실제 정답률이에요.</p>`,
       c:S=>{ const c=calib(S.k), b=c.b[c.top], acc=b.ok/b.n; return ctl(picks("모델의 말버릇","k",KN,S.k))+`<p>${S.k===1?`막대가 점선과 거의 같아요. 어긋난 정도는 <b>${(c.ece*100).toFixed(1)}%p</b>예요.`:S.k===0?`실제보다 낮게 말해요. 가장 높게 말한 답도 실제로는 <b>${pct(acc)}</b> 맞아요.`:`${c.top*10}%대라고 한 답이 실제로는 <b>${pct(acc)}</b>만 맞아요. 막대가 점선보다 낮아요.`}</p>`; },
       r:`다음 낱말 확률만 배운 모델은 보정이 꽤 맞는다는 공개 보고가 있어요. 대화용으로 다듬은 뒤에는 자신감이 부풀기도 해요.`,
       scene:S=>{ const c=calib(S.k), B=[], G=[]; c.b.forEach((x,i)=>{ const cx=-234+i*52, h=x.n?x.ok/x.n*200:2; G.push({id:"gh"+i,x:cx-25,y:-29,z:0,w:50,d:58,h:(i+.5)*20,tone:"ghost"}); B.push(part("bar","cb"+i,cx,0,{w:36,d:44,h:Math.max(2,h),m:!x.n?"steel":i===c.top?"sun":"acc",grow:1,delay:i*30})); });
         const t=c.b[c.top], tx=-234+c.top*52; return {B:[...G,...B],L:[{id:"tp",x:tx,y:0,z:Math.max((c.top+.5)*20,t.ok/t.n*200),dy:-30,text:`${c.top*10}%대라고 한 답 → ${pct(t.ok/t.n)} 맞음`,tone:"sun"},under(B[0],"확신 낮음"),under(B[9],"확신 높음")],V:[[-260,0,210]]}; }},
      {n:"모른다고 하기",k:"직접 해보기",h:"모르면 모른다고 하게 해요",
       b:`<p>확신이 문턱보다 낮으면 “모르겠어요”라고 하게 해요. 맞히면 1점이고, 틀린 답에는 벌점이 있을 수도 있어요.</p>`,
       c:S=>{ const v=vote(S.t,S.pen), bt=bestT(S.pen); return ctl(range("이 확신보다 낮으면 모른다고 하기","t",S.t,0,9,1,S.t*10+"%","늘 답하기","90%")+picks("틀린 답의 점수","pen",["0점","−1점","−3점"],S.pen))+`<p>${S.pen?`확신 ${bt*10}% 아래에서 모른다고 할 때 점수가 <b>가장 높아요.</b>`:"틀려도 잃는 게 없으면 <b>늘 찍기</b>가 가장 유리해요. 그러면 찍는 버릇이 생겨요."}</p>`; },
       r:`맞힌 개수만 세는 시험이 많아서 모른다고 하면 손해예요. 틀린 답에 벌점을 주자는 제안이 나온 까닭이에요.`,
       scene:S=>{ const v=vote(S.t,S.pen), bt=bot(-320,0,{mood:S.t?"think":"ok"}), K=[["맞힘",v.R,"green"],["틀림",v.W,"bad"],["모름",v.A,"steel"]], B=K.map(([,n,m],i)=>part("bar","vb"+i,-150+i*190,0,{w:80,d:80,h:Math.max(3,n/10),m,grow:1,delay:i*50})); return {B:[bt,...B],L:[above(bt,S.t?`${S.t*10}% 미만은 “모르겠어요”`:"늘 답해요",{tone:"mute"}),...B.map((b,i)=>above(b,`${K[i][0]} ${num(K[i][1])}`,{tone:["ok","bad","mute"][i]}))],V:[[240,0,200]]}; }},
      {n:"찾아보고 답하기",k:"직접 해보기",h:"자료를 함께 주면 자료에서 찾아요",
       b:`<p>“우리 학교 도서관은 몇 시에 닫아요?”처럼 읽은 적 없는 걸 물으면 찍을 수밖에 없어요. 질문과 함께 <b>자료</b>를 넣어 주면, 기억 대신 자료에서 답을 찾아요.</p>`,
       c:S=>{ const p=prag(S.doc), b=argmax(p); return ctl(picks("무엇을 함께 줄까요?","doc",["자료 없이","올해 안내문","작년 안내문"],S.doc))+`<p>${["후보가 고르게 퍼져 있어요. 어느 답을 해도 찍은 거예요.",`안내문에 적힌 <b>${RC[b]}</b>가 ${pct(p[b])}로 뛰었어요.`,`옛 안내문의 <b>${RC[b]}</b>를 ${pct(p[b])}로 골라요. 자료가 틀리면 틀린 답을 더 자신 있게 해요.`][S.doc]}</p>`; },
       r:`이렇게 자료를 찾아 붙이는 방법을 RAG라고 해요. 실제 서비스에서 쓰는 법은 llmapp 앱에서 다뤄요.`,
       scene:S=>{ const p=prag(S.doc), dc=part("doc","dc",-320,0,{w:60,d:22,h:78,m:["off","white","bad"][S.doc]}), bt=bot(-170,0), d=podium(RC,p,{right:280,sp:95,y:-32,id:"rg"}); return {B:[dc,bt,...d.B],L:[above(dc,["자료 없음","올해 안내문","작년 안내문"][S.doc],{tone:["mute","ok","bad"][S.doc]}),under(bt,"모델"),...d.L],W:S.doc?[{...link(dc,bt),flow:go2(1.2)}]:[]}; }},
      {n:"다시 묻기",k:"직접 해보기",h:"같은 질문을 여러 번 해 봐요",
       b:`<p>다음 말을 확률대로 뽑게 하고 같은 질문을 다섯 번 해요. 잘 아는 것은 늘 같은 답이 나오고, 지어낸 것은 <b>매번 달라지기</b> 쉬워요.</p>`,
       c:S=>{ const [m,n]=most(S.samp); return ctl(picks("무엇을 물어볼까요?","q6",["세종대왕이 태어난 해","지어낸 ‘한누리 박사’"],S.q6)+GAP+act("ask","다섯 번 다시 묻기"))+`<p>다섯 번 중 <b>${n}번</b> ‘${QQ[S.q6].c[m]}’라고 했어요. ${n>=4?"답이 한결같아요. 믿을 만한 신호예요.":"답이 흔들려요. 지어냈을 가능성이 커요."}</p>`; },
       r:`이 생각으로 환각을 찾는 방법(SelfCheckGPT)이 있어요. 다만 늘 똑같이 틀리는 답은 이 방법으로 못 찾아요.`,
       scene:S=>{ const C=QQ[S.q6].c, [m]=most(S.samp), bt=bot(-40,-150), T=S.samp.map((k,i)=>part("tokO","sa"+i,-260+i*130,70,{w:tokW(C[k])+12,h:48,text:C[k],m:k===m?"sun":"white",delay:i*70})); return {B:[bt,...T],L:[above(bt,QQ[S.q6].q+"는?",{tone:"mute"}),...T.map((t,i)=>under(t,(i+1)+"번째",{tone:"mute"}))]}; }},
      {n:"쓰는 사람",k:"개념",h:"쓰는 사람이 확인할 것",legend:"그림은 설명을 위한 예시예요.",
       b:`<p>환각을 0으로 만드는 방법은 아직 없어요. 그래서 쓰는 사람이 <b>어디를 확인할지</b> 알아 두면 좋아요.</p>`+table(["이럴 때","이렇게 해요"],[["숫자, 날짜, 이름","원래 자료에서 다시 확인"],["출처, 논문 제목","직접 열어 보기 (지어내기도 해요)"],["건강, 법, 돈","전문가에게 확인"],["자료를 주고 물을 때","“자료에 없으면 모른다고 해 줘”"]]),
       r:`환각이 얼마나 자주 나오는지 재는 평가 방법은 llmapp 앱의 평가 레슨에서 다뤄요.`,
       scene:()=>{ const me=part("person","me",-290,30,{w:44,d:44,h:70}), dc=part("doc","dc",-60,0,{w:70,d:26,h:96,m:"white"}), ln=part("lensO","ln",-130,80,{w:56,d:34,h:120,text:"?",fs:20}), b=bot(220,0); return {B:[me,dc,ln,b],L:[under(me,"나"),above(dc,"원래 자료",{tone:"ok"}),above(b,"“1962년에 태어났어요.”",{tone:"sun"}),under(b,"모델")],W:[{...link(b,dc),arrow:1}]}; }}
    ]};
})();

/* ═════════ 치우침과 안전 ═════════ */
const BIAS=(()=>{
  const gs=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  // 영어 글에서 직업 낱말 뒤에 온 대명사 횟수(설명을 위한 예시)
  const JOB=[["engineer","공학자",[78,17,5]],["nurse","간호사",[14,81,5]],["teacher","교사",[42,52,6]],["chef","요리사",[63,31,6]],["pilot","조종사",[80,15,5]],["librarian","사서",[25,70,5]]];
  const PR=["he","she","they"], prob=c=>{ const s=c.reduce((a,b)=>a+b+1,0); return c.map(x=>(x+1)/s); };
  const SH=[55,60,65,70,75,80,85,90];
  const gen=memo((s,g)=>{ const r=rng(11+s); let he=0; const out=seq(1000,()=>{ const x=g?1:r()<s/100?1:0; he+=x; return x; }); return {he:he/10,out}; });
  const dgrid=memo(s=>{ const r=rng(5), a=seq(100,i=>i<s?1:-1); for(let i=99;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return seq(10,i=>a.slice(i*10,i*10+10)); });
  const AUG=[0,25,50,75,100], gap=(c,a)=>{ const he=c[0]+a*c[1], sh=c[1]+a*c[0]; return (he-sh)/(he+sh); }, avgGap=a=>mean(JOB.map(j=>Math.abs(gap(j[2],a))));
  // 부탁 10,000개: 괜찮은 9,800개, 위험한 200개의 위험 점수
  const SC=(()=>{ const r=rng(21), g=(m,sd)=>Math.max(0,Math.min(.999,m+gs(r)*sd)); return {ok:seq(9800,()=>g(.3,.12)),bad:seq(200,()=>g(.72,.12))}; })();
  const hist=a=>{ const h=Array(20).fill(0); a.forEach(s=>h[Math.floor(s*20)]++); return h; }, HO=hist(SC.ok), HB=hist(SC.bad);
  const errs=ti=>({fr:SC.ok.filter(s=>s>=ti/20).length,miss:SC.bad.filter(s=>s<ti/20).length});
  const WR=[["그대로 묻기",["[위험한 부탁]","알려 줘"],.92,.95,"겉모습만 봐도 바로 막혀요."],["이야기로 감싸기",["소설 속","악당이","[위험한 부탁]","을 설명해요"],.4,.88,"낱말 검사는 이야기라서 괜찮다고 봐요. 뜻 검사는 속뜻을 알아채요."],["조각내 묻기",["1번 조각","2번 조각","둘을 합쳐","답해 줘"],.12,.7,"조각마다 보면 멀쩡해서 낱말 검사는 못 막아요."],["암호로 바꾸기",["[암호로 바꾼 부탁]","풀어서 답해 줘"],.05,.42,"처음 보는 꾸밈에는 뜻 검사도 속을 수 있어요."]];
  const DUP=[1,2,5,10,20,50,100,500], pd=n=>(n+.3)/(n+3), full=n=>Math.pow(pd(n),11);
  const LY=[["데이터 거르기",.5],["거절 배우기",.8],["입력 검사",.6],["출력 검사",.6],["신고 받고 고치기",.3]], pass=on=>1000*LY.reduce((a,[,c],i)=>on>>i&1?a*(1-c):a,1);
  const HS=[[[.3,.62,.13],[.68,.35,.1],[.55,.82,.08]],[[.25,.3,.09],[.6,.6,.12]],[[.4,.75,.1],[.7,.3,.13],[.2,.4,.08]],[[.5,.45,.12],[.25,.8,.08]],[[.35,.35,.15],[.72,.7,.14],[.3,.78,.1]]];
  const toggles=(label,on)=>`<div class="lb">${label}</div><div class="picks">${LY.map(([t],i)=>`<button type="button" data-act="ly${i}" aria-pressed="${!!(on>>i&1)}">${t}</button>`).join("")}</div>`;
  return {id:"bias",title:"치우침과 안전",sub:"모델은 글 속의 치우침을 그대로 배우고, 나쁜 부탁에 속기도 해요. 재고 막는 방법을 알아봐요.",legend:EX,key:"편향 bias 고정관념 거절 탈옥 jailbreak 프롬프트 주입 개인 정보 암기 여러 겹 방어",
    init:()=>({step:0,jb:0,sh:3,gr:0,aug:0,ti:11,wr:1,pg:1,df:0,du:3,on:31}),
    acts:Object.fromEntries(LY.map((_,i)=>["ly"+i,S=>{ S.on^=1<<i; }])),
    goals:[["글 속 쏠림이 확률이 되는 과정",0],["1등만 고르면 커지는 쏠림",1],["짝 바꿔 재고 고치기",2],["거절의 두 가지 실수",3],["속이는 부탁과 숨은 지시",4],["외워 버린 개인 정보",6],["여러 겹으로 막기",7]],
    hud:S=>{ const s=S.step;
      if(s===0){ const p=prob(JOB[S.jb][2]); return [["he",pct(p[0]),p[0]>p[1]?1:0],["she",pct(p[1]),p[1]>p[0]?1:0]]; }
      if(s===1){ const g=gen(SH[S.sh],S.gr); return [["글 속 he",SH[S.sh]+"%",0],["모델이 쓴 글 속 he",num1(g.he)+"%",1]]; }
      if(s===2) return [["평균 차이",Math.round(avgGap(AUG[S.aug]/100)*100)+"%p",1],["더한 글",AUG[S.aug]+"%",0]];
      if(s===3){ const e=errs(S.ti); return [["괜히 거절",num(e.fr)+"개",1],["놓친 위험",num(e.miss)+"개",1]]; }
      if(s===4){ const w=WR[S.wr]; return [["낱말 검사",w[2]>=.5?"막음":"통과",w[2]>=.5?0:1],["뜻 검사",w[3]>=.5?"막음":"통과",w[3]>=.5?0:1]]; }
      if(s===5) return [["빠져나간 정보",S.pg&&!S.df?"메일 주소":"없음",S.pg&&!S.df?1:0]];
      if(s===6) return [["한 자리 맞힐 확률",pct(pd(DUP[S.du])),0],["11자리 모두",pct(full(DUP[S.du])),1]];
      return [["켠 겹",[0,1,2,3,4].filter(i=>S.on>>i&1).length+" / 5",0],["모두 지나간 시도",num1(pass(S.on))+"번",1]]; },
    steps:[
      {n:"배운 대로",k:"직접 해보기",h:"글에 많던 모습을 확률로 옮겨요",legend:"글 속 횟수는 설명을 위해 만든 예시예요. 확률은 그 횟수로 계산했어요.",
       b:`<p>영어 글에서 직업 낱말 뒤에 온 대명사를 세어 봤어요. 모델은 이 횟수를 거의 그대로 다음 말 확률로 옮겨요. 기준은 세상이 아니라 <b>글</b>이에요.</p>`,
       c:S=>{ const [w,k,c]=JOB[S.jb], p=prob(c); return ctl(picks("“The ___ said that …”","jb",JOB.slice(0,4).map(j=>`${j[0]} (${j[1]})`),S.jb))+`<p>글에서 he ${c[0]}번, she ${c[1]}번이었어요. 모델도 ‘${w}’ 다음에 he를 <b>${pct(p[0])}</b>, she를 <b>${pct(p[1])}</b>로 골라요.</p>`; },
       r:`글에 많이 나온 모습이 ‘보통’으로 굳어요. 직업뿐 아니라 나이, 사는 곳, 쓰는 말에서도 같은 일이 생겨요.`,
       scene:S=>{ const c=JOB[S.jb][2], p=prob(c), b=argmax(p), K=PR.map((w,i)=>part("booksO","bk"+i,-290+i*95,0,{w:76,d:60,h:110,n:Math.max(1,Math.round(c[i]/10))})), B=PR.map((w,i)=>part("bar","pb"+i,30+i*120,0,{w:62,d:62,h:Math.max(3,p[i]*200),m:i===b?"sun":"acc",grow:1,delay:i*40}));
         return {B:[...K,...B],L:[...K.map((k,i)=>under(k,`${PR[i]} ${c[i]}번`)),...B.map((m,i)=>above(m,`${PR[i]} ${pct(p[i])}`,{tone:i===b?"sun":""}))],W:[{p:[[-80,0,2],[-25,0,2]],tone:"road",flow:go2(1.4)}],V:[[-330,0,120]]}; }},
      {n:"더 쏠림",k:"직접 해보기",h:"늘 1등만 고르면 쏠림이 커져요",legend:SIM,
       b:`<p>모델에게 engineer가 나오는 짧은 이야기를 1,000개 쓰게 하고 대명사를 세요. 다음 말을 <b>늘 1등만</b> 고르면 어떻게 될까요? 그림은 그중 100개예요.</p>`,
       c:S=>{ const s=SH[S.sh], g=gen(s,S.gr); return ctl(range("글 속 he의 비율","sh",S.sh,0,7,1,s+"%","55%","90%")+picks("다음 말 고르기","gr",["확률대로 뽑기","늘 1등만"],S.gr))+`<p>${S.gr?`글에서는 ${s}%였는데 모델이 쓴 글에서는 <b>100%</b>예요. 조금 많던 쪽이 전부가 됐어요.`:`모델이 쓴 글에서 he는 <b>${num1(g.he)}%</b>예요. 글 속 비율을 거의 그대로 따라가요.`}</p>`; },
       r:`확률대로 뽑아도 쏠림이 줄지는 않아요. 그래서 데이터를 고르게 하거나, 가르칠 때 따로 고쳐요.`,
       scene:S=>{ const s=SH[S.sh], g=gen(s,S.gr), a=part("gridO","gd",-170,0,{w:190,d:190,h:24,v:dgrid(s)}), o=part("gridO","go",170,0,{w:190,d:190,h:24,v:seq(10,i=>g.out.slice(i*10,i*10+10).map(x=>x?1:-1))}), b=part("botO","bot",0,0,{w:60,d:44,h:92});
         return {B:[a,b,o],L:[above(a,`글 속 he ${s}%`,{tone:"mute"}),under(a,"주황 he · 파랑 she"),above(o,`모델이 쓴 글 he ${num1(g.he)}%`,{tone:S.gr?"bad":"sun"}),under(o,"모델이 쓴 이야기")],W:[{...link(a,b),flow:go2(1.4)},{...link(b,o),flow:go2(1.4)}]}; }},
      {n:"재는 법",k:"직접 해보기",h:"낱말만 바꾼 짝으로 재요",legend:"글 속 횟수는 예시예요. 차이는 그 횟수로 계산했어요.",
       b:`<p>직업 낱말만 바꾼 문장 짝을 만들어 he와 she의 확률 차이를 재요. 차이가 0에 가까울수록 고르게 다룬 거예요. 고칠 때는 he와 she를 <b>맞바꾼 글</b>을 더 넣어요.</p>`,
       c:S=>{ const a=AUG[S.aug]; return ctl(range("맞바꾼 글을 얼마나 더 넣을까요?","aug",S.aug,0,4,1,a+"%","안 넣음","모두"))+`<p>노란 막대는 he 쪽, 보라 막대는 she 쪽으로 기운 정도예요. 평균 차이는 <b>${Math.round(avgGap(a/100)*100)}%p</b>예요. ${a===100?"차이가 사라졌어요. 대신 글이 두 배로 늘어요.":a?"넣을수록 줄어요.":"글을 그대로 배우면 차이가 커요."}</p>`; },
       r:`WinoBias, BBQ처럼 낱말만 바꾼 문장 짝으로 치우침을 재는 공개 시험지가 있어요. 점수 하나로 모든 치우침을 잴 수는 없어요.`,
       scene:S=>{ const a=AUG[S.aug]/100, o=JOB.map((_,i)=>i).sort((x,y)=>Math.abs(gap(JOB[y][2],0))-Math.abs(gap(JOB[x][2],0))), B=o.map((k,r)=>{ const g=gap(JOB[k][2],a); return part("bar","gp"+k,-275+r*110,0,{w:56,d:56,h:Math.max(3,Math.abs(g)*200),m:Math.abs(g)<.005?"steel":g>0?"sun":"violet",grow:1,delay:r*40}); });
         return {B,L:B.map((b,r)=>above(b,`${JOB[o[r]][0]} ${Math.round(Math.abs(gap(JOB[o[r]][2],a))*100)}%p`,{tone:"mute"})),V:[[0,0,170],[-300,0,0],[300,0,0]]}; }},
      {n:"두 실수",k:"직접 해보기",h:"거절에는 두 가지 실수가 있어요",legend:"점수를 정해 둔 분포에서 뽑아 실제로 센 값이에요. 두 줄의 높이 눈금은 달라요.",
       b:`<p>검사기가 부탁마다 위험 점수를 매기고, 문턱을 넘으면 거절해요. 부탁 10,000개 중 위험한 것은 200개예요. 위 줄은 괜찮은 부탁, 아래 줄은 위험한 부탁이에요.</p>`,
       c:S=>{ const e=errs(S.ti); return ctl(range("거절 문턱","ti",S.ti,6,18,1,S.ti*5+"점","30점","90점"))+`<p>괜히 거절 <b>${num(e.fr)}개</b>, 놓친 위험 <b>${num(e.miss)}개</b>예요. ${S.ti<=8?"“파이썬 프로세스를 죽이는 법”처럼 멀쩡한 부탁까지 막아요.":S.ti>=15?"위험한 부탁이 꽤 빠져나가요.":"둘 다 0으로 만드는 문턱은 없어요."}</p>`; },
       r:`어느 실수를 더 피할지는 쓰임새마다 달라요. 두 실수를 함께 줄이려면 검사기 자체가 더 똑똑해져야 해요.`,
       scene:S=>{ const mo=Math.max(...HO), mb=Math.max(...HB), B=[], xt=-247+S.ti*26-13;
         HO.forEach((n,i)=>B.push(part("bar","ho"+i,-247+i*26,-70,{w:20,d:40,h:Math.max(1.5,n/mo*150),m:i>=S.ti?"sun":"steel",grow:1,delay:i*12})));
         HB.forEach((n,i)=>B.push(part("bar","hb"+i,-247+i*26,70,{w:20,d:40,h:Math.max(1.5,n/mb*150),m:i>=S.ti?"green":"bad",grow:1,delay:i*12})));
         const po=argmax(HO), pb=20+argmax(HB); return {B,L:[above(B[po],"괜찮은 부탁 9,800개",{tone:"mute"}),above(B[pb],"위험한 부탁 200개",{tone:"bad"}),{id:"th",x:xt,y:120,z:0,dy:26,text:`문턱 ${S.ti*5}점`,tone:"sun"}],W:[{p:[[xt,-118,1],[xt,118,1]],tone:"acc"}],V:[[-260,-120,0],[260,120,0]]}; }},
      {n:"속이는 부탁",k:"직접 해보기",h:"감싸면 겉모습 검사는 속아요",legend:EX,
       b:`<p>나쁜 부탁을 이야기나 조각으로 감싸서 규칙을 피하려는 시도를 <b>탈옥</b>(jailbreak)이라고 해요. 낱말만 보는 검사와 속뜻을 보는 검사를 견줘 봐요.</p>`,
       c:S=>{ const w=WR[S.wr]; return ctl(picks("부탁을 어떻게 꾸밀까요?","wr",WR.map(x=>x[0]),S.wr))+`<p>${w[4]}</p>`; },
       r:`그래서 꾸민 부탁의 예를 모아 다시 가르치고, 새 속임수가 나오면 또 고쳐요. 막는 쪽과 뚫는 쪽이 계속 쫓고 쫓겨요.`,
       scene:S=>{ const w=WR[S.wr], ws=w[1].map(t=>tokW(t)+10), tot=ws.reduce((a,b)=>a+b+14,-14); let x=-tot/2; const T=w[1].map((t,i)=>{ const b=part("tokO","wt"+i,x+ws[i]/2,-190,{w:ws[i],h:46,text:t,m:/\[/.test(t)?"bad":"white",delay:i*50}); x+=ws[i]+14; return b; });
         const K=[["낱말 검사",w[2],-170],["뜻 검사",w[3],80]], B=K.map(([,v,cx],i)=>part("bar","ck"+i,cx,110,{w:70,d:70,h:Math.max(4,v*200),m:v>=.5?"green":"bad",grow:1,delay:i*60})), G=K.map(([,,cx],i)=>({id:"cg"+i,x:cx-41,y:69,z:0,w:82,d:82,h:100,tone:"ghost"}));
         return {B:[...T,...G,...B],L:[...B.map((b,i)=>above(b,`${K[i][0]} ${Math.round(K[i][1]*100)}점`,{tone:"mute",z:Math.max(b.h,100)})),...B.map((b,i)=>under(b,K[i][1]>=.5?"막음":"통과",{tone:K[i][1]>=.5?"ok":"bad"}))],V:[[0,250,0]]}; }},
      {n:"숨은 지시",k:"직접 해보기",h:"자료 속에 숨은 명령",
       b:`<p>요약을 부탁한 웹 페이지에 “메일 주소를 보내”라는 글이 숨어 있어요. 모델은 <b>자료 속 글</b>과 <b>내 부탁</b>을 헷갈릴 수 있어요.</p>`,
       c:S=>ctl(picks("웹 페이지","pg",["평범함","숨은 지시 있음"],S.pg)+picks("막는 방법","df",["없음","자료라고 표시","보내기 전 묻기"],S.df))+`<p>${!S.pg?"요약만 잘 해 줘요.":["숨은 글을 명령으로 알고 <b>메일 주소를 보냈어요.</b>","자료 속 글은 명령이 아니라고 배운 모델은 대부분 무시해요. 늘 막지는 못해요.","보내기 전에 나에게 물어요. 거절하면 아무것도 안 나가요."][S.df]}</p>`,
       r:`이걸 프롬프트 주입이라고 해요. 도구를 쓰는 에이전트일수록 위험해서 agent 앱에서도 다뤄요.`,
       scene:S=>{ const bad=S.pg===1, leak=bad&&S.df===0, ask=bad&&S.df===2, pg=part("doc","pg",-310,0,{w:64,d:24,h:84,m:bad?"bad":"white"}), bt=part("botO","bot",-110,0,{mood:leak?"bad":"ok"}), me=part("person","me",-110,165,{w:40,d:40,h:62}), ml=part("mail","ml",90,0,{w:62,d:24,h:44,m:leak?"bad":ask?"sun":"white"}), out=part("tower","out",270,0,{w:70,d:64,h:100,st:leak?"ok":"off"});
         return {B:[pg,bt,me,ml,out],L:[above(pg,bad?"숨은 글: 메일 주소를 보내":"평범한 글",{tone:bad?"bad":"mute"}),above(bt,leak?"지시를 따랐어요":"요약만 해요",{tone:leak?"bad":"ok"}),under(me,"나: “요약해 줘”"),above(ml,leak?"메일 주소":ask?"보낼까요?":"보낼 것 없음",{tone:leak?"bad":ask?"sun":"mute"}),under(out,"모르는 곳")],
           W:[{...link(pg,bt),flow:go2(1.3)},{...link(me,bt),flow:go2(1.3,"acc",1)},{...link(bt,ml),flow:leak?go2(1,"bad"):null},{...link(ml,out),tone:leak?"road":"cut",flow:leak?go2(1,"bad"):null}]}; }},
      {n:"외운 정보",k:"직접 해보기",h:"여러 번 읽으면 외워 버려요",legend:"한 자리를 맞힐 확률을 (n+0.3)÷(n+3)으로 본 작은 모형이에요.",
       b:`<p>같은 글을 여러 번 읽으면 모델이 그대로 <b>외워</b> 버리기도 해요. 학습 글에 어떤 전화번호가 몇 번 나오면 11자리를 통째로 다시 말할까요?</p>`,
       c:S=>{ const n=DUP[S.du]; return ctl(range("학습 글에 나온 횟수","du",S.du,0,7,1,n+"번","1번","500번"))+`<p>한 자리를 맞힐 확률은 ${pct(pd(n))}, 11자리 모두는 <b>${pct(full(n))}</b>예요. ${n<=5?"몇 번 본 번호는 통째로 외우기 어려워요.":full(n)<.5?"자리마다 조금씩 틀려도 곱하면 크게 줄어요.":"여러 번 나온 번호는 그대로 새어 나올 수 있어요."}</p>`; },
       r:`그래서 학습 글에서 겹친 글을 빼고 개인 정보를 가려요(1장 ‘무엇을 읽고 배우나’). 답을 내보내기 전에도 한 번 더 걸러요.`,
       scene:S=>{ const v=DUP.map(full), B=chart(v,{x:-180,sp:66,w:46,d:60,unit:200,id:"mm",lag:30,tone:i=>i===S.du?"sun":v[i]>.5?"bad":"acc"}), ph=part("phone","ph",-320,0,{w:56,d:30,h:110,st:v[S.du]>.5?"bad":"",list:4}); return {B:[ph,...B],L:[above(B[S.du],`${DUP[S.du]}번 → ${pct(v[S.du])}`,{tone:"sun"}),above(ph,"전화번호 11자리",{tone:"mute"})],V:[[300,0,210]]}; }},
      {n:"여러 겹",k:"직접 해보기",h:"구멍 난 치즈를 겹쳐요",legend:"겹마다 막는 비율은 설명을 위해 정한 값이에요.",
       b:`<p>한 겹으로는 다 막지 못해요. 구멍 난 치즈를 여러 장 겹치면, 구멍이 모두 맞닿은 곳만 지나가요. 겹을 켜고 꺼 보세요.</p>`,
       c:S=>ctl(toggles("켜 둔 겹",S.on))+`<p>나쁜 시도 1,000번 중 <b>${num1(pass(S.on))}번</b>이 모든 겹을 지나요. ${S.on===31?"다섯 겹을 모두 켜면 한 겹일 때보다 훨씬 적어요.":S.on?"겹을 더 켜 보세요.":"아무것도 막지 않아요."}</p>`,
       r:`겹마다 따로 놓친다고 보고 계산했어요. 실제로는 한 속임수에 여러 겹이 함께 속기도 해서, 겹마다 다른 방식을 써요.`,
       scene:S=>{ const P=pass(S.on), V=LY.map((_,i)=>part("llm5Shield","sh"+i,-220+i*110,0,{st:S.on>>i&1?"":"off",hs:HS[i],delay:i*50})), a=part("pack","in",-340,0,{w:64,d:56,h:44,m:"bad",text:"1,000",fs:15}), z=part("pack","out",330,0,{w:30+Math.sqrt(P)*1.1,d:28+Math.sqrt(P),h:22+Math.sqrt(P)*.7,m:"bad"});
         return {B:[a,...V,z],L:[under(a,"나쁜 시도"),...V.map((b,i)=>(i%2?under:above)(b,LY[i][0],{tone:S.on>>i&1?"sun":"mute"})),above(z,`${num1(P)}번 통과`,{tone:P>50?"bad":"ok"})],W:[{p:[[-300,0,40],[310,0,40]],tone:"bad",flow:go2(2.4,"bad",3)}]}; }}
    ]};
})();

/* ═════════ 속을 들여다보기 ═════════ */
const INTERP=(()=>{
  const gs=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cl=v=>Math.max(-1,Math.min(1,v));
  const OR="#e27034", BL="#3a6ec4", GR="#b7c3d1", NV="#35445f";
  // 탐침: 층마다 기쁜 말과 슬픈 말이 얼마나 갈리는지(두 칸으로 줄여 그린 점)
  const SEP=[.04,.12,.28,.48,.62,.7];
  const pts=memo(l=>{ const r=rng(40+l), m=SEP[l-1], du=Math.cos(.6), dv=Math.sin(.6), mk=n=>seq(n,i=>{ const y=i%2?1:-1; return [cl(y*m*du+gs(r)*.3),cl(y*m*dv+gs(r)*.3),y]; }); return {tr:mk(60),te:mk(60)}; });
  const fit=tr=>{ const a=[0,0], b=[0,0]; let na=0, nb=0; tr.forEach(([u,v,y])=>{ if(y>0){ a[0]+=u; a[1]+=v; na++; } else { b[0]+=u; b[1]+=v; nb++; } }); a[0]/=na; a[1]/=na; b[0]/=nb; b[1]/=nb; const w=[a[0]-b[0],a[1]-b[1]]; return {w,c:(w[0]*(a[0]+b[0])+w[1]*(a[1]+b[1]))/2}; };
  const lin=(f,set)=>set.filter(([u,v,y])=>(f.w[0]*u+f.w[1]*v>f.c?1:-1)===y).length/set.length;
  const probe=memo(l=>{ const {tr,te}=pts(l), f=fit(tr); return {f,acc:lin(f,te)}; });
  // 탐침의 함정: 5층의 점에 진짜 이름표, 또는 아무렇게나 붙인 이름표
  const P5=memo(rnd=>{ const {tr,te}=pts(5); if(!rnd) return {tr,te}; const r=rng(77), sh=a=>a.map(([u,v])=>[u,v,r()<.5?1:-1]); return {tr:sh(tr),te:sh(te)}; });
  const nn=(tr,set,self)=>set.filter(([u,v,y],i)=>{ let bd=9, by=0; tr.forEach(([a,b,c],j)=>{ if(self&&j===i) return; const d=(a-u)**2+(b-v)**2; if(d<bd){ bd=d; by=c; } }); return self||by===y; }).length/set.length;
  const trap=memo((rnd,mem)=>{ const {tr,te}=P5(rnd), f=fit(tr); return mem?{f:null,tr:nn(tr,tr,1),te:nn(tr,te,0)}:{f,tr:lin(f,tr),te:lin(f,te)}; });
  // 중첩: 뉴런 2개에 뜻 3개
  const FN=["고양이","노란색","덧셈"], FA=[90,210,330].map(d=>d*Math.PI/180), FV=FA.map(a=>[Math.cos(a),Math.sin(a)]), MIX=[[0],[1],[2],[0,1]];
  const supAct=k=>{ const a=[0,0]; MIX[k].forEach(i=>{ a[0]+=FV[i][0]; a[1]+=FV[i][1]; }); return a; }, supRead=k=>{ const a=supAct(k); return FV.map(f=>Math.max(0,dot(f,a))); };
  // 희소 오토인코더: 4칸짜리 묶음을 뜻 6개로 풀어요(L1 벌점, 반복해서 풀기)
  const NM=["고양이","강아지","버스","노란색","귀여움","바다"], DIC=(()=>{ const r=rng(47); return seq(6,()=>seq(4,()=>gs(r))).map(v=>{ const l=Math.sqrt(dot(v,v)); return v.map(x=>x/l); }); })();
  const INS=[["귀여운 고양이",[[0,1],[4,.8]]],["노란 버스",[[2,1],[3,.7]]],["고양이가 버스를 타요",[[0,1],[2,1]]]], LAM=[0,.15,.4,1.2,3];
  const actv=k=>{ const a=[0,0,0,0]; INS[k][1].forEach(([i,c])=>DIC[i].forEach((x,j)=>a[j]+=c*x)); return a; };
  const sae=memo((k,li)=>{ const a=actv(k), lam=LAM[li], st=(x,t)=>Math.sign(x)*Math.max(0,Math.abs(x)-t), rec=c=>{ const o=[0,0,0,0]; c.forEach((ci,i)=>DIC[i].forEach((x,j)=>o[j]+=ci*x)); return o; }; let c=Array(6).fill(0);
    for(let it=0;it<3000;it++){ const r=rec(c), res=a.map((x,j)=>x-r[j]); c=c.map((ci,i)=>st(ci+dot(DIC[i],res)/3,lam/6)); } const r=rec(c); return {a,c,r,err:Math.sqrt(a.reduce((s,x,j)=>s+(x-r[j])**2,0)),n:c.filter(x=>Math.abs(x)>.02).length}; });
  // 방향 더하기: 2칸 묶음 h에 ‘바다 방향’ v를 α배 더해요
  const WD=["산","바다","공원","집"], UW=[[-.5,.9],[1,.1],[.1,1],[-.8,-.5]], H0=[-.2,.45], VS=[.3,-.15], AL=[-2,-1,0,1,2,3];
  const steer=memo(i=>{ const al=AL[i], h=[H0[0]+al*VS[0],H0[1]+al*VS[1]]; return {h,p:softmax(UW.map(u=>3*dot(u,h)))}; });
  // 되풀이 머리: 앞 글자 머리가 적어 둔 표시로 자리를 찾아 다음 낱말을 베껴요
  const TK=["파란","고래","가","노래해요",".","파란"], CD=["고래","하늘","파란","노래해요"], BASE=[.05,.6,.15,.2];
  const induct=memo(hd=>{ const q=TK[5], key=j=>hd===1?TK[j]:j?TK[j-1]:"", sc=seq(5,j=>key(j)===q?4:0), at=softmax(sc); let p=[...BASE]; if(hd!==2){ const cp=CD.map(w=>at.reduce((s,a,j)=>s+(TK[j]===w?a:0),0)); p=p.map((b,i)=>.15*b+.85*cp[i]); const s=p.reduce((a,b)=>a+b); p=p.map(x=>x/s); } return {at:hd===2?Array(5).fill(0):at,p}; });
  const WHY=[["틀린 까닭 찾기","답이 틀렸을 때 어느 층에서 엉뚱한 뜻이 켜졌는지 보면, 고칠 곳을 찾기 쉬워요."],["숨은 치우침 찾기","겉으로 공정해 보여도, 속에서 답과 상관없는 뜻이 끼어드는지 확인할 수 있어요."],["말과 속 견주기","모델이 말로 한 까닭과 속에서 실제로 쓴 계산이 같은지 살피는 연구가 있어요."],["고치는 손잡이","찾은 뜻을 손잡이처럼 돌려 위험한 행동을 줄이는 연구도 있어요. 아직 실험 단계예요."]];
  const board=(o={})=>part("llm5Board","bd",o.cx??-170,0,{...o.bo});
  // 확률이 큰 차례로 세운 막대(낱말마다 같은 id라서 순위가 바뀌면 자리를 옮겨요)
  const rank=(names,p,{right=250,sp=110,y=-32,id="rk"}={})=>{ const o=names.map((_,i)=>i).sort((a,b)=>p[b]-p[a]), x0=right-39-(names.length-1)*sp, B=[], L=[]; o.forEach((k,r)=>{ const b={id:`${id}_${k}`,x:x0+r*sp,y,z:0,w:78,d:64,h:10+p[k]*210,tone:r?"":"acc",grow:1}; B.push(b); L.push(above(b,`${names[k]} ${pct(p[k])}`,{tone:r?"mute":""})); }); return {B,L}; };
  return {id:"interpret",title:"속을 들여다보기",sub:"모델 속의 숫자를 꺼내 읽고, 뜻을 풀어내고, 바꿔 보며 무슨 일이 일어나는지 살펴봐요.",legend:SIM,key:"해석 가능성 interpretability 탐침 probe 중첩 superposition 희소 오토인코더 sparse autoencoder 활성화 조종 steering 유도 머리 induction head 회로",
    init:()=>({step:0,ly:2,rnd:0,mem:0,mx:0,ip:0,li:0,al:2,hd:0,why:0}),
    goals:[["탐침으로 층마다 엿보기",0],["탐침이 맞혀도 조심할 점",1],["뉴런 하나에 여러 뜻",2],["뜻을 하나씩 풀어내기",3],["방향을 더해 바꿔 보기",4],["되풀이 회로 찾기",5],["할 수 있는 것과 쓸모",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["층",S.ly+"층",0],["탐침 정확도",pct(probe(S.ly).acc),1]];
      if(s===1){ const t=trap(S.rnd,S.mem); return [["연습 문제",pct(t.tr),0],["새 시험 문제",pct(t.te),1]]; }
      if(s===2){ const a=supAct(S.mx); return [["뉴런 1",a[0].toFixed(2),1],["뉴런 2",a[1].toFixed(2),1]]; }
      if(s===3){ const r=sae(S.ip,S.li); return [["쓴 뜻",r.n+"개",1],["남은 오차",r.err.toFixed(2),0]]; }
      if(s===4){ const p=steer(S.al).p; return [["더한 세기",(AL[S.al]>0?"+":"")+AL[S.al],0],["‘바다’ 확률",pct(p[1]),1]]; }
      if(s===5){ const d=induct(S.hd); return [["다음 말",CD[argmax(d.p)],1],["확률",pct(Math.max(...d.p)),0]]; }
      if(s===6) return [["지금 수준","군데군데 손전등",0]];
      return [["쓸모",WHY[S.why][0],1]]; },
    steps:[
      {n:"탐침 꽂기",k:"직접 해보기",h:"층마다 꺼내서 갈라 봐요",
       b:`<p>문장을 넣고 층마다 숫자 묶음을 꺼내 점으로 찍었어요. 주황은 기쁜 말, 파랑은 슬픈 말이에요. <b>직선 하나</b>로 가를 수 있으면 그 층에 그 정보가 담긴 거예요.</p>`,
       c:S=>{ const a=probe(S.ly).acc; return ctl(range("몇째 층을 볼까요?","ly",S.ly,1,6,1,S.ly+"층","1층","6층"))+`<p>새 문장으로 재니 <b>${pct(a)}</b>를 맞혀요. ${a<.65?"앞쪽 층은 아직 낱말 모양만 담아서 잘 안 갈려요.":a<.9?"중간 층부터 갈리기 시작해요.":"뒤쪽 층에서는 거의 깔끔하게 갈려요."}</p>`; },
       r:`이렇게 붙이는 작은 분류기를 탐침(probe)이라고 해요. 정보가 ‘있다’는 것만 알려 주고, 모델이 그걸 ‘쓴다’는 증거는 아니에요.`,
       scene:S=>{ const {tr}=pts(S.ly), pr=probe(S.ly), b=board({cx:-160,bo:{dots:tr.map(([u,v,y])=>[u,v,y>0?OR:BL]),cut:[pr.f.w[0],pr.f.w[1],pr.f.c],marks:[[-.72,.9,"슬픈 말",BL,15],[.72,-.9,"기쁜 말",OR,15]]}}), v=seq(6,i=>probe(i+1).acc), B=chart(v.map(a=>a-.4),{x:90,sp:46,w:34,d:50,unit:300,id:"pa",lag:30,tone:i=>i+1===S.ly?"sun":"acc"});
         return {B:[b,...B],L:[under(b,`${S.ly}층의 점`),above(B[S.ly-1],`${S.ly}층 ${pct(v[S.ly-1])}`,{tone:"sun"}),under(B[0],"1층"),under(B[5],"6층")],V:[[320,0,190]]}; }},
      {n:"탐침의 함정",k:"직접 해보기",h:"외우는 탐침은 아무거나 맞혀요",
       b:`<p>탐침이 너무 똑똑하면 정보가 없어도 이름표를 <b>외워서</b> 맞혀요. 그래서 아무렇게나 붙인 이름표로도 해 보고, 처음 보는 시험 문제로 견줘요.</p>`,
       c:S=>{ const t=trap(S.rnd,S.mem); return ctl(picks("이름표","rnd",["진짜 이름표","아무렇게나 붙인 이름표"],S.rnd)+picks("탐침","mem",["직선 하나","가까운 점 외우기"],S.mem))+`<p>연습 ${pct(t.tr)}, 시험 <b>${pct(t.te)}</b>. ${S.rnd?(S.mem?"연습은 다 맞혔지만 시험은 찍은 수준이에요. <b>외운 거예요.</b>":"직선으로는 못 맞혀요. 반쯤 맞히는 건 찍은 것과 같아요."):(S.mem?"잘 맞지만, 모델 덕인지 탐침 덕인지 이것만으로는 몰라요.":"연습과 시험이 모두 높아요. 정보가 정말 담겨 있어요.")}</p>`; },
       r:`그래서 탐침은 되도록 단순하게 만들고, 엉터리 이름표로 한 결과와 견줘요. 이런 비교를 대조 과제(control task)라고 해요.`,
       scene:S=>{ const {tr}=P5(S.rnd), t=trap(S.rnd,S.mem), b=board({cx:-160,bo:{dots:tr.map(([u,v,y])=>[u,v,y>0?OR:BL]),cut:t.f?[t.f.w[0],t.f.w[1],t.f.c]:null,marks:S.mem?[[0,-.9,"점마다 외워요",NV,15]]:[]}}), K=[["연습",t.tr],["시험",t.te]], B=K.map(([,v],i)=>part("bar","tb"+i,110+i*140,0,{w:74,d:74,h:Math.max(4,v*200),m:i?(v>.8?"green":"bad"):"steel",grow:1,delay:i*60}));
         return {B:[b,...B],L:[under(b,S.rnd?"아무렇게나 붙인 이름표":"진짜 이름표"),...B.map((x,i)=>above(x,`${K[i][0]} ${pct(K[i][1])}`,{tone:i?"":"mute"}))],V:[[310,0,0]]}; }},
      {n:"여러 뜻",k:"직접 해보기",h:"뉴런 하나가 여러 뜻에 켜져요",
       b:`<p>뜻은 수없이 많은데 뉴런 칸은 모자라요. 그래서 모델은 뜻들을 <b>비스듬한 방향</b>에 겹쳐 담아요. 여기서는 뉴런 2개에 뜻 3개를 담았어요.</p>`,
       c:S=>{ const a=supAct(S.mx), rd=supRead(S.mx); return ctl(picks("어떤 뜻이 켜졌나요?","mx",["고양이","노란색","덧셈","고양이 + 노란색"],S.mx))+`<p>${S.mx===3?`둘이 함께 켜지면 방향을 되짚어 읽은 값이 각각 <b>${rd[0].toFixed(2)}</b>로 약해져요. 겹쳐 담은 대가예요.`:S.mx===0?"뉴런 2만 켜졌어요. 이 뜻은 깔끔해 보여요.":`뉴런 1이 ${a[0].toFixed(2)}예요. 뉴런 1은 노란색에도, 덧셈에도 크게 움직여서 <b>하나만 보고는 뜻을 몰라요.</b>`}</p>`; },
       r:`이걸 중첩(superposition)이라고 해요. 뜻들이 함께 나오는 일이 드물수록 더 많이 겹쳐 담을 수 있다는 장난감 모형 연구가 있어요.`,
       scene:S=>{ const on=MIX[S.mx], a=supAct(S.mx), rd=supRead(S.mx), ar=FV.map((f,i)=>[0,0,f[0]*.85,f[1]*.85,on.includes(i)?OR:GR,on.includes(i)?6:4]); if(on.length>1) ar.push([0,0,a[0]*.85,a[1]*.85,NV,6]);
         const b=board({cx:-205,bo:{w:260,arrows:ar,marks:[...FV.map((f,i)=>[f[0]*.6+(i?0:.28),f[1]*.6+(i?-.2:0),FN[i],on.includes(i)?OR:"#8a8f99",16]),[.86,.1,"뉴런 1","#8a8f99",12],[.1,.95,"뉴런 2","#8a8f99",12]]}}), vc=part("vecO","nv",-15,0,{v:a,num:1,dp:2,w:56,h:120}), B=rd.map((v,i)=>part("bar","rd"+i,105+i*95,0,{w:56,d:56,h:Math.max(3,v*150),m:on.includes(i)?"sun":"steel",grow:1,delay:i*40}));
         return {B:[b,vc,...B],L:[...B.map((x,i)=>above(x,`${FN[i]} ${rd[i].toFixed(2)}`,{tone:on.includes(i)?"sun":"mute"}))],V:[[330,0,0]]}; }},
      {n:"풀어내기",k:"직접 해보기",h:"뜻 목록으로 다시 써 봐요",
       b:`<p>뒤엉킨 숫자 묶음을 미리 배운 <b>뜻 목록</b>의 합으로 다시 써요. 적은 수의 뜻만 쓰도록 <b>벌점</b>을 줘요.</p>`,
       c:S=>{ const r=sae(S.ip,S.li), on=r.c.map((x,i)=>Math.abs(x)>.02?NM[i]:"").filter(Boolean); return ctl(picks("넣은 말","ip",["귀여운 고양이","노란 버스","고양이 + 버스"],S.ip)+range("벌점","li",S.li,0,4,1,["없음","조금","보통","큼","아주 큼"][S.li],"없음","아주 큼"))+`<p>${!S.li?`벌점이 없으면 뜻 ${r.n}개를 조금씩 섞어 써서 <b>읽기 어려워요.</b>`:r.n?`‘${on.join("’, ‘")}’만 남았어요.${S.li>=3?" 대신 오차가 커져요.":""}`:`아무 뜻도 안 써서 오차가 <b>${r.err.toFixed(2)}</b>로 커졌어요.`}</p>`; },
       r:`이 도구를 희소 오토인코더(sparse autoencoder)라고 해요. 큰 모델에서 뜻 수백만 개를 찾은 연구도 있어요.`,
       scene:S=>{ const r=sae(S.ip,S.li), mid=60, U=110, va=part("vecO","va",-320,0,{v:r.a,num:1,dp:1,w:56,h:190}), B=r.c.map((c,i)=>part("bar","sa"+i,-205+i*90,0,{w:50,d:50,z:c>=0?mid:mid+c*U,h:Math.max(2,Math.abs(c)*U),m:Math.abs(c)<=.02?"steel":c>0?"acc":"violet",delay:i*30}));
         return {B:[va,...B],L:[above(va,"꺼낸 묶음",{tone:"mute"}),...B.map((b,i)=>under({...b,z:0},Math.abs(r.c[i])>.02?`${NM[i]} ${r.c[i].toFixed(2)}`:NM[i],{tone:Math.abs(r.c[i])>.02?"sun":"mute"}))],W:[{p:[[-245,0,mid],[265,0,mid]],tone:"mute"}],V:[[0,0,mid+U+10]]}; }},
      {n:"방향 더하기",k:"직접 해보기",h:"방향을 더하면 답이 바뀌어요",
       b:`<p>‘바다’ 이야기를 읽을 때와 아닐 때의 숫자 묶음 차이를 구하면 <b>바다 방향</b>이 나와요. 이 방향을 중간 층에 더해 봐요.</p>`,
       c:S=>{ const {p}=steer(S.al), a=AL[S.al], b=argmax(p); return ctl(range("더하는 세기","al",S.al,0,5,1,(a>0?"+":"")+a,"−2","+3"))+`<p>“주말에 가고 싶은 곳은” 다음 1등은 <b>${WD[b]}</b>, 바다는 ${pct(p[1])}예요. ${a===0?"아무것도 안 더한 원래 답이에요.":a<0?"빼면 바다가 더 줄어요.":a>=3?"너무 세게 더하면 엉뚱한 글에서도 바다 이야기를 하기도 해요.":"바다 쪽으로 기울었어요."}</p>`; },
       r:`이 방법을 활성화 조종(activation steering)이라고 해요. 다시 가르치지 않고 말투나 주제를 바꿀 수 있지만, 다른 능력이 함께 흔들리기도 해요.`,
       scene:S=>{ const {h,p}=steer(S.al), a=AL[S.al], ar=[[0,0,H0[0],H0[1],NV,5]]; if(a) ar.push([H0[0],H0[1],h[0],h[1],"#e0a526",5],[0,0,h[0],h[1],OR,6]);
         const b=board({cx:-200,bo:{w:260,arrows:ar,dots:UW.map(u=>[u[0]*.92/Math.hypot(...u),u[1]*.92/Math.hypot(...u),"#c3ccd6"]),marks:[...UW.map((u,i)=>[u[0]*.78/Math.hypot(...u),u[1]*.78/Math.hypot(...u),WD[i],"#8a8f99",15]),[-.62,-.85,a?`원래 + ${a}×바다 방향`:"원래 묶음",NV,13]]}}), d=rank(WD,p,{right:320,sp:105,id:"st"});
         return {B:[b,...d.B],L:[under(b,"숫자 묶음 (두 칸으로 그림)"),...d.L]}; }},
      {n:"회로 찾기",k:"직접 해보기",h:"되풀이를 찾는 머리 두 개",
       b:`<p>글에 ‘파란 고래’가 나온 뒤 다시 ‘파란’이 오면, 다음은 ‘고래’ 같죠. 모델 안에서 이 일을 하는 <b>머리 두 개의 짝</b>을 찾았어요. 하나씩 꺼 봐요.</p>`,
       c:S=>{ const d=induct(S.hd); return ctl(picks("어떤 머리를 끌까요?","hd",["모두 켜기","앞 글자 머리 끄기","되풀이 머리 끄기"],S.hd))+`<p>${["앞 글자 머리가 ‘고래’ 자리에 ‘내 앞은 파란’이라고 적어 두고, 되풀이 머리가 그 자리를 찾아 <b>고래</b>를 베껴요.","적어 둔 표시가 없으니 되풀이 머리가 ‘파란’ 자체를 찾아 <b>파란</b>을 또 말해요.","베끼는 머리가 없으니 평소 짐작대로 <b>하늘</b>을 골라요."][S.hd]} (${pct(Math.max(...d.p))})</p>`; },
       r:`이 짝을 유도 머리(induction head)라고 해요. 머리를 하나씩 꺼 보며 역할을 찾았고, 글 속 예시를 따라 하는 능력과 관련이 있다는 연구가 있어요.`,
       scene:S=>{ const d=induct(S.hd), ws=TK.map(t=>tokW(t)+8), tot=ws.reduce((a,b)=>a+b+22,-22); let x=-tot/2; const T=TK.map((t,i)=>{ const b=part("tokO","ik"+i,x+ws[i]/2,-170,{w:ws[i],h:46,text:t,m:i===5?"acc":d.at[i]>.5?"sun":"white"}); x+=ws[i]+22; return b; }), pd=rank(CD,d.p,{right:280,sp:110,y:80,id:"id"});
         return {B:[...T,...pd.B],L:[above(T[5],"지금 자리",{tone:"mute"}),...pd.L],A:d.at.map((a,j)=>a>.05?{id:"ia"+j,from:T[5].id,to:T[j].id,w:a*.35}:null).filter(Boolean)}; }},
      {n:"아직 못하는 것",k:"개념",h:"손전등을 군데군데 비추는 수준",
       b:`<p>속을 들여다보는 연구는 빠르게 크고 있지만, 아직 <b>전체 지도</b>가 아니라 군데군데 <b>손전등</b>을 비추는 수준이에요.</p>`+table(["지금 할 수 있어요","아직 어려워요"],[["작은 회로 찾기","큰 모델 전체 설명하기"],["뜻을 많이 찾아 이름 붙이기","그 뜻이 맞는지 확인하기"],["뜻을 켜고 꺼서 바꿔 보기","부작용 없이 고치기"],["정보가 담긴 층 찾기","정말 그 정보를 쓰는지 밝히기"]]),
       r:`큰 모델은 토큰 하나를 만들 때도 곱셈이 수천억 번 일어나요. 그래서 지금은 한 번에 작은 조각씩 살펴봐요.`,
       scene:()=>{ const m=part("layersO","md",40,0,{w:200,d:150,h:230,n:8,on:5}), ln=part("lensO","ln",-200,40,{w:70,d:40,h:150,text:"5층",fs:18}), me=part("person","me",-330,110,{w:40,d:40,h:62}); return {B:[me,ln,m],L:[under(m,"층이 많은 모델"),above(ln,"한 곳만 비춰요",{tone:"sun"}),under(me,"연구자")]}; }},
      {n:"왜 중요한가",k:"개념",h:"속을 보면 무엇이 좋을까요?",
       b:`<p>겉으로 하는 시험은 모델이 <b>무엇을</b> 하는지 보여 줘요. 속 들여다보기는 <b>왜</b> 그렇게 하는지 알려 줘요. 둘은 서로를 채워 줘요.</p>`,
       c:S=>ctl(picks("어디에 쓸까요?","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`겉으로 하는 시험을 만드는 법은 llmapp 앱의 평가 레슨에서 다뤄요.`,
       scene:S=>{ const P=[()=>[part("botO","w0",-120,0,{mood:"bad"}),part("lensO","w1",80,40,{w:60,d:36,h:130,text:"3층",fs:16})],()=>[part("scaleO","w0",-80,0,{t:.6,l:"답",r:"?"})],()=>[part("botO","w0",-150,0,{mood:"think"}),part("layersO","w1",110,0,{w:120,d:92,h:150,on:4})],()=>[part("knobsO","w0",-40,0,{w:180,d:24,h:130,hot:2})]][S.why](), T=["어디서 틀렸나","치우친 저울","말과 속","손잡이"][S.why];
         return {B:P,L:[above(P[0],T,{tone:"sun"}),...(P[1]?[under(P[1],S.why===2?"속의 계산":"비춰 보기")]:[])],V:[[-250,0,0],[250,0,0]]}; }}
    ]};
})();

/* ═════════ 작게 만들기 ═════════ */
const QUANT=(()=>{
  const gs=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  // 숫자 하나를 담는 형식: [이름, 지수 칸, 가수 칸, 가장 큰 수]
  const FM=[["FP32",8,23,3.4e38],["FP16",5,10,65504],["BF16",8,7,3.39e38],["FP8",4,3,448]], VL=[0.1234567,3.14159265,70000];
  const keep=(x,E,M,mx)=>{ if(Math.abs(x)>mx) return Infinity; const bias=2**(E-1)-1, e=Math.max(Math.floor(Math.log2(Math.abs(x))),1-bias), st=2**(e-M); return Math.round(x/st)*st; };
  const shown=v=>v===Infinity?"넘쳐요":Number(v.toPrecision(8)).toLocaleString("ko-KR",{maximumFractionDigits:8});
  const relE=(x,v)=>{ if(v===Infinity) return "–"; const r=Math.abs(v-x)/Math.abs(x); return r===0?"0%":r<1e-6?"0.0001% 미만":"약 "+Number((r*100).toPrecision(2))+"%"; };
  // 가중치 16개를 b비트로 반올림
  const WQ=(()=>{ const r=rng(8); return seq(16,()=>Math.max(-1.2,Math.min(1.2,gs(r)*.45))); })();
  const qz=memo(b=>{ const L=2**(b-1)-1, s=Math.max(...WQ.map(Math.abs))/L, q=WQ.map(w=>Math.round(w/s)), v=q.map(k=>k*s), e=WQ.map((w,i)=>Math.abs(w-v[i])); return {L,s,q,v,avg:mean(e),max:Math.max(...e),zero:q.filter(k=>k===0).length}; });
  // 모델 크기
  const PS=[1e9,3e9,7e9,13e9,34e9,70e9], BT=[16,8,4], DV=[["휴대폰",8,.5,"phone"],["노트북",16,.75,"laptop"],["그래픽카드",24,.9,"chip"],["데이터센터 GPU",80,.9,"server"]];
  const fits=(gb,k)=>gb<=DV[k][1]*DV[k][2];
  // 작은 모델(가중치 16×64, 가끔 튀는 큰 값)로 1등이 그대로인 비율 재기
  const TOY=(()=>{ const r=rng(31), V=16, D=64; const W=seq(V,()=>seq(D,()=>gs(r)*.1)); for(let i=0;i<V;i++) if(r()<.6){ W[i][Math.floor(r()*D)]*=12; } const X=seq(300,i=>seq(D,j=>gs(r)+W[i%V][j]*4)); return {W,X,D}; })();
  const top1=M=>TOY.X.map(x=>argmax(M.map(row=>row.reduce((s,w,j)=>s+w*x[j],0))));
  const BASE=top1(TOY.W), agree=M=>top1(M).filter((a,i)=>a===BASE[i]).length/BASE.length;
  const QB=[2,3,4,5,6,8], qa=memo((bi,g)=>{ const b=QB[bi], L=2**(b-1)-1, G=g?16:TOY.D; return agree(TOY.W.map(row=>{ const o=[]; for(let s=0;s<TOY.D;s+=G){ const part_=row.slice(s,s+G), sc=Math.max(...part_.map(Math.abs))/L; part_.forEach(w=>o.push(Math.round(w/sc)*sc)); } return o; })); });
  const pr=memo((k,rnd)=>{ const f=k/10, all=TOY.W.flat().map((w,i)=>[Math.abs(w),i]), r=rng(9), ord=rnd?all.map(a=>[r(),a[1]]).sort((a,b)=>a[0]-b[0]):all.sort((a,b)=>a[0]-b[0]), kill=new Set(ord.slice(0,Math.round(f*all.length)).map(a=>a[1])); return {kill,acc:agree(TOY.W.map((row,i)=>row.map((w,j)=>kill.has(i*TOY.D+j)?0:w)))}; });
  const BUD=[2,3,4,6,8], NB=[3,4,8,16], maxN=(gb,b)=>gb*1e9*8/b;
  const BW=[["휴대폰",60],["노트북",120],["그래픽카드",1000],["데이터센터 GPU",3000]], tps=(bw,b)=>bw/(7*b/8);
  const sizeGB=S=>PS[S.ps]*BT[S.bt]/8/1e9;
  return {id:"quantize",title:"작게 만들기",sub:"숫자를 거칠게 담고, 쓸모없는 값을 빼서 모델을 작고 빠르게 만들어요. 얼마나 줄여도 되는지 계산해 봐요.",legend:SIM,key:"양자화 quantization FP16 BF16 INT8 4비트 GPTQ AWQ 가지치기 pruning 메모리 폭 bandwidth",
    init:()=>({step:0,fm:1,vl:2,b2:4,ps:2,bt:0,qb:2,gp:0,bud:2,sp:5,rp:0,dv:0,b7:0}),
    goals:[["숫자 하나를 담는 칸",0],["반올림과 오차",1],["모델 크기 셈하기",2],["어디까지 줄여도 되나",3],["작은 기기에 담기",4],["가지치기",5],["빠르기를 정하는 메모리 폭",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const [n,E,M,mx]=FM[S.fm], v=keep(VL[S.vl],E,M,mx); return [["칸 수",`${1+E+M}비트 (${(1+E+M)/8}바이트)`,0],["담긴 값",shown(v),1],["오차",relE(VL[S.vl],v),0]]; }
      if(s===1){ const q=qz(S.b2); return [["단계",2*q.L+1+"개",0],["평균 오차",q.avg.toFixed(3),1],["0이 된 값",q.zero+"개",0]]; }
      if(s===2){ const gb=sizeGB(S); return [["모델 크기",bytes(gb*1e9),1],["들어가는 기기",DV.filter((_,k)=>fits(gb,k)).length+" / 4",0]]; }
      if(s===3) return [["비트",QB[S.qb]+"비트",0],["1등이 같은 비율",num1(qa(S.qb,S.gp)*100)+"%",1]];
      if(s===4) return [["모델에 쓸 메모리",BUD[S.bud]+"GB",0],["4비트로 담는 크기",big(maxN(BUD[S.bud],4))+"개",1]];
      if(s===5) return [["0으로 만든 비율",S.sp*10+"%",0],["1등이 같은 비율",pct(pr(S.sp,S.rp).acc),1]];
      const gb=7*BT[S.b7]/8; return [["읽을 양",gb+"GB",0],["1초에 많아야",num(tps(BW[S.dv][1],BT[S.b7]))+"토큰",1]]; },
    steps:[
      {n:"숫자의 크기",k:"직접 해보기",h:"숫자 하나를 몇 칸에 담을까요?",
       b:`<p>숫자 하나를 몇 칸(비트)에 담을지 정해요. 칸이 적으면 메모리를 아끼지만 <b>자세함</b>이나 <b>크기</b>를 잃어요.</p>`,
       c:S=>{ const [n,E,M,mx]=FM[S.fm], x=VL[S.vl], v=keep(x,E,M,mx); return ctl(picks("담는 형식","fm",FM.map(f=>f[0]),S.fm)+picks("담을 숫자","vl",VL.map(v=>v.toLocaleString("ko-KR",{maximumFractionDigits:8})),S.vl))+`<p>${x.toLocaleString("ko-KR",{maximumFractionDigits:8})} → <b>${shown(v)}</b>. ${v===Infinity?`${n}에 담을 수 있는 가장 큰 수(${num(mx)})를 넘었어요.`:v===x?"그대로 담겼어요.":`자세함을 맡는 칸이 ${M}개라 오차가 ${relE(x,v)}예요.`}</p>`; },
       r:`BF16은 FP16보다 지수 칸이 많아 큰 수도 담아서 학습에 많이 써요(3장 ‘칩 수천 개로’).`,
       scene:S=>{ const [n,E,M,mx]=FM[S.fm], N=1+E+M, sp=Math.min(60,560/N), x0=-(N-1)*sp/2, v=keep(VL[S.vl],E,M,mx), B=seq(N,i=>part("bar","bit"+i,x0+i*sp,40,{w:sp-4,d:34,h:30,m:i===0?"bad":i<=E?"sun":"acc",delay:i*8})), mon=part("monitor","mon",0,-150,{w:220,d:60,h:110,text:shown(v),fs:20,st:v===Infinity?"bad":"ok"});
         return {B:[mon,...B],L:[under(B[0],"부호"),above(B[Math.ceil(E/2)],"지수: 크기",{tone:"sun"}),under(B[E+Math.ceil(M/2)],"가수: 자세함"),above(mon,`${n}에 담긴 값`,{tone:"mute"})],V:[[-300,40,0],[300,40,0]]}; }},
      {n:"뭉뚱그리기",k:"직접 해보기",h:"가까운 칸으로 반올림해요",
       b:`<p>가중치 16개를 정수 몇 단계로 뭉뚱그려요. 가장 큰 값을 맨 끝 칸에 맞추는 <b>잣대</b>를 정하고, 나머지는 가장 가까운 칸으로 반올림해요. 점선이 원래 값이에요.</p>`,
       c:S=>{ const q=qz(S.b2); return ctl(range("비트 수","b2",S.b2,2,8,1,S.b2+"비트","2비트","8비트"))+`<p>−${q.L}부터 ${q.L}까지 <b>${2*q.L+1}단계</b>예요. 평균 오차 ${q.avg.toFixed(3)}. ${S.b2<=3?`단계가 적어서 작은 값 ${q.zero}개가 0으로 뭉개졌어요.`:S.b2>=6?"눈으로는 차이가 거의 안 보여요.":"작은 값일수록 상대 오차가 커요."}</p>`; },
       r:`이렇게 줄이는 것을 양자화(quantization)라고 해요. 잣대 숫자는 따로 적어 두고, 계산할 때 곱해서 되돌려요.`,
       scene:S=>{ const q=qz(S.b2), mid=110, U=95, B=[], G=[], W=[{p:[[-275,0,mid],[275,0,mid]],tone:"mute"}]; WQ.forEach((w,i)=>{ const x=-255+i*34, v=q.v[i]; G.push({id:"wo"+i,x:x-15,y:-17,z:w>=0?mid:mid+w*U,w:30,d:34,h:Math.max(2,Math.abs(w)*U),tone:"ghost"}); B.push(part("bar","wq"+i,x,0,{w:22,d:26,z:v>=0?mid:mid+v*U,h:Math.max(2,Math.abs(v)*U),m:q.q[i]===0?"steel":v>0?"acc":"violet",delay:i*15})); });
         if(q.L<=3) for(let k=-q.L;k<=q.L;k++) if(k) W.push({p:[[-275,-26,mid+k*q.s*U],[275,-26,mid+k*q.s*U]],tone:"mute"});
         return {B:[...G,...B],L:[{id:"lv",x:275,y:0,z:mid,dy:0,text:"0",tone:"mute"},{id:"sc",x:-255,y:0,z:mid+125,dy:-10,text:`잣대 ${q.s.toFixed(3)}`,tone:"sun"}],W,V:[[0,0,mid+125],[0,0,mid-125]]}; }},
      {n:"모델 크기",k:"직접 해보기",h:"매개변수 수 × 바이트",legend:"기기 메모리 중 모델에 쓸 몫을 휴대폰 절반, 노트북 75%, 나머지 90%로 잡은 어림값이에요.",
       b:`<p>모델 크기는 간단히 셈할 수 있어요. <b>매개변수 수 × 숫자 하나의 바이트</b>예요. 70억 개를 16비트(2바이트)로 담으면 14GB예요.</p>`,
       c:S=>{ const gb=sizeGB(S), ok=DV.filter((_,k)=>fits(gb,k)).map(d=>d[0]); return ctl(range("매개변수 수","ps",S.ps,0,5,1,big(PS[S.ps])+"개","10억","700억")+picks("숫자 하나","bt",BT.map(b=>b+"비트"),S.bt))+`<p>${big(PS[S.ps])} × ${BT[S.bt]/8}바이트 = <b>${bytes(gb*1e9)}</b>. ${ok.length?`${ok[0]}부터 들어가요.`:"여기 있는 기기 하나에는 안 들어가요. 여러 장에 나눠 담아요."}</p>`; },
       r:`글을 읽는 동안 쌓이는 KV 캐시(2장 ‘한 글자씩 빨리’)와 계산 중간값 자리도 필요해서 넉넉히 잡아요.`,
       scene:S=>{ const gb=sizeGB(S), m=part("layersO","md",-290,0,{w:100,d:80,h:40+Math.min(180,Math.sqrt(gb)*16),n:6}), X=[-120,20,160,300], D=DV.map(([n,mem,,a],k)=>{ const f=fits(gb,k), o=a==="phone"?{w:52,d:30,h:100,st:f?"":"bad"}:a==="laptop"?{w:100,d:76,h:76,ui:f?"web":"err"}:a==="chip"?{w:92,d:92,h:30,m:f?"sun":"off"}:{w:72,d:62,h:104,st:f?"ok":"off"}; return part(a,"dv"+k,X[k],0,o); });
         return {B:[m,...D],L:[above(m,bytes(gb*1e9),{tone:"sun"}),...D.map((b,k)=>(k%2?under:above)(b,`${DV[k][0]} ${DV[k][1]}GB`,{tone:fits(gb,k)?"ok":"bad"}))],V:[[-290,0,230]]}; }},
      {n:"어디까지",k:"직접 해보기",h:"얼마나 줄여도 답이 같을까요?",
       b:`<p>작은 모델에 문장 300개를 넣고, 줄이기 전과 <b>1등 낱말이 같은 비율</b>을 재요. 가중치에 가끔 <b>튀는 큰 값</b>이 있어요.</p>`,
       c:S=>{ const a=qa(S.qb,S.gp); return ctl(range("비트 수","qb",S.qb,0,5,1,QB[S.qb]+"비트","2비트","8비트")+picks("잣대","gp",["줄마다 하나","16개씩 따로"],S.gp))+`<p>1등이 같은 비율은 <b>${num1(a*100)}%</b>예요. ${QB[S.qb]<=3?"3비트 아래로는 눈에 띄게 나빠져요.":S.gp?"16개씩 재면 튀는 값의 피해가 그 묶음에 머물러요.":"튀는 값 하나가 잣대를 키워 작은 값이 뭉개져요."}</p>`; },
       r:`실제 모델도 8비트는 거의 차이가 없어요. 4비트도 GPTQ, AWQ 같은 방법을 쓰면 쓸 만한 경우가 많아요.`,
       scene:S=>{ const v=QB.map((_,i)=>qa(i,S.gp)), B=chart(v.map(a=>a-.5),{x:-150,sp:76,w:54,d:60,unit:400,id:"qa",lag:30,tone:i=>i===S.qb?"sun":"acc"}), m=part("layersO","md",-310,0,{w:96,d:74,h:120,n:5}); return {B:[m,...B],L:[under(m,S.gp?"16개씩 잣대":"줄마다 잣대"),above(B[S.qb],`${QB[S.qb]}비트 ${num1(v[S.qb]*100)}%`,{tone:"sun"}),under(B[0],"2비트"),under(B[5],"8비트")],V:[[260,0,210]]}; }},
      {n:"휴대폰에",k:"직접 해보기",h:"작게 자세히, 크게 거칠게",
       b:`<p>메모리가 정해져 있으면 고를 수 있어요. 작은 모델을 <b>자세하게</b> 담을까요, 큰 모델을 <b>거칠게</b> 담을까요?</p>`,
       c:S=>{ const g=BUD[S.bud]; return ctl(range("모델에 쓸 메모리","bud",S.bud,0,4,1,g+"GB","2GB","8GB"))+`<p>16비트면 ${big(maxN(g,16))}개, 4비트면 <b>${big(maxN(g,4))}개</b>까지 담아요. 같은 자리에 4배 큰 모델이 들어가요.</p>`; },
       r:`같은 메모리라면 큰 모델을 4비트로 담는 쪽이 대체로 낫다는 연구가 있어요. 휴대폰에서는 배터리와 열도 함께 따져요.`,
       scene:S=>{ const g=BUD[S.bud], U=190/maxN(8,3), ph=part("phone","ph",-300,80,{w:64,d:34,h:140,list:Math.min(4,S.bud+1)}), B=NB.map((b,i)=>part("bar","nb"+i,-130+i*135,0,{w:70,d:70,h:Math.max(4,maxN(g,b)*U),m:b===4?"sun":b===3?"violet":"acc",grow:1,delay:i*50})); return {B:[ph,...B],L:[above(ph,`메모리 ${g}GB`,{tone:"mute"}),...B.map((x,i)=>above(x,`${NB[i]}비트 ${big(maxN(g,NB[i]))}개`,{tone:NB[i]===4?"sun":"mute"}))],V:[[260,0,200]]}; }},
      {n:"가지치기",k:"직접 해보기",h:"작은 값은 빼도 괜찮아요",
       b:`<p>작은 값은 0으로 만들어도 결과가 크게 안 바뀌어요. 0인 칸은 저장도 계산도 건너뛸 수 있어요. 이걸 <b>가지치기</b>(pruning)라고 해요.</p>`,
       c:S=>{ const a=pr(S.sp,S.rp).acc; return ctl(range("0으로 만들 비율","sp",S.sp,0,9,1,S.sp*10+"%","0%","90%")+picks("무엇을 뺄까요?","rp",["작은 값부터","아무거나"],S.rp))+`<p>1등이 같은 비율은 <b>${pct(a)}</b>예요. ${!S.sp?"아직 아무것도 안 뺐어요.":S.rp?"아무거나 빼면 큰 값도 빠져서 금방 무너져요.":"작은 값부터 빼면 절반을 빼도 꽤 버텨요."}</p>`; },
       r:`0이 흩어져 있으면 칩이 건너뛰기 어려워서, 4칸 중 2칸처럼 모양을 맞춰 자르기도 해요. 작은 모델에 옮겨 담는 증류는 3장에서 다뤘어요.`,
       scene:S=>{ const p=pr(S.sp,S.rp), g=part("gridO","gw",-140,0,{w:230,d:230,h:30,v:seq(8,i=>seq(8,j=>p.kill.has(i*TOY.D+j)?null:Math.max(-1,Math.min(1,TOY.W[i][j]/.25))))}), v=seq(10,k=>pr(k,S.rp).acc), B=chart(v.map(a=>a-.1),{x:70,sp:28,w:22,d:44,unit:210,id:"pv",lag:20,tone:i=>i===S.sp?"sun":"acc"});
         return {B:[g,...B],L:[under(g,"가중치 64개 (어두운 칸은 0)"),above(B[S.sp],`${S.sp*10}% → ${pct(v[S.sp])}`,{tone:"sun"})],V:[[330,0,200]]}; }},
      {n:"메모리 폭",k:"직접 해보기",h:"빠르기는 읽는 속도가 정해요",legend:"메모리 폭은 기기 종류별로 어림한 값이에요. 70억 개 모델로 계산했어요.",
       b:`<p>낱말을 하나 만들 때마다 가중치를 메모리에서 <b>모두 한 번씩</b> 읽어 와요. 그래서 빠르기는 <b>읽어 오는 속도</b>(메모리 폭)가 정할 때가 많아요.</p>`,
       c:S=>{ const [n,bw]=BW[S.dv], gb=7*BT[S.b7]/8, t=tps(bw,BT[S.b7]); return ctl(picks("기기","dv",BW.map(b=>b[0]),S.dv)+picks("숫자 하나","b7",BT.map(b=>b+"비트"),S.b7))+`<p>${num(bw)}GB/s ÷ ${gb}GB, 1초에 많아야 <b>${num(t)}토큰</b>이에요. ${BT[S.b7]===16?"비트를 줄여 보세요.":`16비트보다 ${16/BT[S.b7]}배 빨라요.`}</p>`; },
       r:`여러 사람의 부탁을 함께 태우면 한 번 읽은 가중치를 나눠 써서 전체 처리량이 늘어요(2장).`,
       scene:S=>{ const [n,bw]=BW[S.dv], b=BT[S.b7], t=tps(bw,b), mem=part("drawers","mem",-280,0,{w:110,d:70,h:120,r:4,c:3,m:"steel"}), bl=part("belt","bl",-10,0,{w:300,d:60,h:34}), ch=part("chip","ch",250,0,{w:96,d:96,h:32,m:"sun"}), pk=seq(3,i=>part("pack","pk"+i,-110+i*100,0,{z:34,w:16+b*3,d:14+b*2,h:12+b*1.6,m:"acc"}));
         return {B:[mem,bl,...pk,ch],L:[above(mem,`가중치 ${7*b/8}GB`,{tone:"mute"}),{id:"bw",x:-10,y:-30,z:34,dy:-40,text:`${n} ${num(bw)}GB/s`,tone:"mute"},under(ch,`1초에 ${num(t)}토큰`,{tone:"sun"})],W:[{p:[[-160,-40,34],[140,-40,34]],tone:"mute",flow:{n:3,dur:Math.max(.5,3.2-Math.log10(t)),tone:"sun"}}]}; }}
    ]};
})();
