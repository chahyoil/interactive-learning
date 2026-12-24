"use strict";
/* ═════════ 1장 글이 숫자가 되기까지: 새 부품 두 개 ═════════
   llm1Dial  둥근 판과 화살표 {hands:[[각도(라디안),길이 0~1,색],…], arc:[각도,각도]}  각도 0은 +x, +y 쪽으로 돌아요
   llm1Sieve 거르는 체 {m:"card", n 그물 칸 수} */
Object.assign(ART,{
  llm1Dial(w,d,h,o){ const x=w/2, y=d/2, r=Math.min(w,d)/2-4, at=(a,k)=>[x+Math.cos(a)*r*k,y+Math.sin(a)*r*k,h]; let s=cyl(x,y,0,r,h,MAT.steel)+disc(x,y,h,r*.93,"#fdfbf6",NOL);
    for(let i=0;i<24;i++){ const a=i*Math.PI/12; s+=line([at(a,i%6?.85:.76),at(a,.92)],"#93a3b6",i%6?1.4:2.6); }
    if(o.arc){ const [a,b]=o.arc; s+=line(Array.from({length:25},(_,i)=>at(a+(b-a)*i/24,.36)),"var(--sun-d)",3.2); }
    for(const [a,k,c] of o.hands||[]){ const L=r*.86*k, tip=at(a,.86*k), bx=x+Math.cos(a)*(L-18), by=y+Math.sin(a)*(L-18), nx=-Math.sin(a)*9, ny=Math.cos(a)*9;
      s+=line([[x,y,h],[bx,by,h]],"var(--line-art,#1d2736)",9)+line([[x,y,h],[bx,by,h]],c,5)+pg([tip,[bx+nx,by+ny,h],[bx-nx,by-ny,h]],c); }
    return s+disc(x,y,h,7,"#35445f",NOL); },
  llm1Sieve(w,d,h,o){ const x=w/2, y=d/2, r=Math.min(w,d)/2-3, Z=h, k=o.n||7; let s=cyl(x,y,0,r*.5,h*.4,MAT.steel)+cyl(x,y,h*.4,r,h*.6,MAT[o.m||"card"])+disc(x,y,Z,r*.88,"#f3ead6",NOL);
    for(let i=1;i<k;i++){ const t=-1+2*i/k, c=Math.sqrt(1-t*t)*r*.88; s+=line([[x+t*r*.88,y-c,Z],[x+t*r*.88,y+c,Z]],"#9b8a6c",1.3)+line([[x-c,y+t*r*.88,Z],[x+c,y+t*r*.88,Z]],"#9b8a6c",1.3); }
    return s; }
});
Object.assign(SIZE,{llm1Dial:[260,260,14],llm1Sieve:[150,150,60]});

/* ═════════ 기존 레슨에 이어 붙이는 단계 ═════════ */
{ // ───── 토큰 사전 만들기: 바이트, 사전 크기
  const BY=["sky","café","하늘"], enc=t=>[...t].map(c=>[...new TextEncoder().encode(c)]);
  const CORP=[["하늘이",50],["하늘은",40],["하늘을",30],["바다가",35],["바다는",25],["바다를",20],["구름이",30],["구름은",22],["구름을",12],["바람이",28],["바람은",18],["마늘이",8],["바늘은",6],["다리가",10],["나라가",9]];
  // BPE를 끝까지 돌려서 합칠 때마다 사전 크기와 글 전체 조각 수를 적어요
  const RUN=(()=>{ let ws=CORP.map(([w,c])=>[[...w],c]); const V0=new Set(CORP.flatMap(([w])=>[...w])).size, tot=()=>ws.reduce((a,[t,c])=>a+t.length*c,0), out=[{v:V0,n:tot(),add:""}];
    for(let m=0;m<40;m++){ const n=new Map(); for(const [t,c] of ws) for(let i=0;i<t.length-1;i++){ const k=t[i]+"+"+t[i+1]; n.set(k,(n.get(k)||0)+c); }
      const best=[...n].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))[0]; if(!best||best[1]<2) break; const [l,r]=best[0].split("+");
      ws=ws.map(([t,c])=>{ const a=[]; for(let i=0;i<t.length;i++){ if(t[i]===l&&t[i+1]===r){ a.push(l+r); i++; } else a.push(t[i]); } return [a,c]; }); out.push({v:V0+m+1,n:tot(),add:l+r}); }
    return out; })(), MX=RUN.length-1;
  const rowV=memo(i=>seq(4,k=>Math.sin(hash("e"+i+k)%1000)*.9));
  more(KEEP["tokenizer"],{init:{by:2,mg:6},goals:[["바이트에서 시작하는 까닭",0],["사전 크기의 맞바꿈",1]],steps:[
    {n:"바이트",k:"직접 해보기",h:"글자보다 작은 조각에서 시작해요",legend:"컴퓨터가 글자를 저장하는 방식(UTF-8)으로 실제로 바꾼 값이에요.",
     b:`<p>컴퓨터는 글자를 0~255 사이의 숫자, <b>바이트</b>로 저장해요. 바이트에서 시작하면 사전에 없던 글자도 언제나 쪼개 읽을 수 있어요.</p>`,
     c:S=>{ const e=enc(BY[S.by]), n=e.flat().length; return ctl(picks("어떤 글을 볼까요?","by",BY,S.by))+`<p>글자 ${e.length}개가 바이트 <b>${n}개</b>예요. ${["영어 글자는 한 글자에 1바이트예요.","é처럼 기호가 붙은 글자는 2바이트예요.","한글은 한 글자에 3바이트라서, 합치기 전에는 조각이 6개예요."][S.by]}</p>`; },
     r:`GPT-2는 바이트 256개에서 출발해요. 사전을 만들 때 한국어 글이 적었다면, 같은 뜻이라도 한국어 문장에 토큰이 더 많이 들어요.`,
     hud:S=>{ const e=enc(BY[S.by]); return [["글자",e.length+"개",0],["바이트",e.flat().length+"개",1]]; },
     scene:S=>{ const e=enc(BY[S.by]), tw=46, gp=8, gg=30, tot=e.flat().length*(tw+gp)-gp+(e.length-1)*gg; let x=-tot/2; const B=[], W=[], L=[];
       e.forEach((bs,i)=>{ const x0=x; bs.forEach((v,j)=>{ B.push(part("tokO",`b${S.by}_${i}_${j}`,x+tw/2,80,{w:tw,h:36,text:String(v),fs:15,m:bs.length>1?"sun":"white",delay:200+(i*3+j)*40})); x+=tw+gp; }); x+=gg-gp; const cx=(x0+x-gg)/2, c=[...BY[S.by]][i], t=part("tokO",`c${S.by}_${i}`,cx,-90,{w:tokW(c)+10,h:50,text:c,fs:24,m:bs.length>1?"sun":"white",delay:i*60}); B.push(t); W.push({p:[[cx,-72,2],[cx,52,2]],tone:"mute",arrow:1}); });
       L.push(above(B.find(b=>b.id.startsWith("c")),"글자",{tone:"mute"}),under(B[0],"바이트",{tone:"mute"}));
       return {B,W,L,V:[[-230,0,0],[230,0,0]]}; }},
    {n:"사전 크기",k:"직접 해보기",h:"사전은 얼마나 크게 만들까요?",legend:"작은 예시 글로 BPE를 실제로 돌린 값이에요.",
     b:`<p>합치기를 몇 번 할지는 사람이 정해요. 많이 합칠수록 글은 적은 조각으로 나뉘어요. 대신 사전의 토큰마다 <b>숫자 묶음 한 줄</b>이 필요해서 표가 길어져요.</p>`,
     c:S=>{ const a=RUN[S.mg], d=S.mg?RUN[S.mg-1].n-a.n:0; return ctl(range("합치기 횟수","mg",S.mg,0,MX,1,S.mg+"번","0번",MX+"번"))+`<p>사전 <b>${a.v}개</b>, 글 전체 <b>${num(a.n)}조각</b>이에요. ${!S.mg?"글자만 있어서 사전은 가장 작지만 글이 가장 길어요.":S.mg===MX?"단어마다 한 조각이 됐어요. 처음 보는 단어는 다시 글자로 쪼개야 해요.":`이번에 ‘${a.add}’를 합쳐서 ${num(d)}조각 줄었어요. ${S.mg<5?"앞쪽 합치기는 효과가 커요.":"뒤로 갈수록 한 번에 주는 양이 줄어요."}`}</p>`; },
     r:`GPT-2 사전은 50,257개, 토큰마다 숫자 768개라서 이 표에만 숫자가 약 3,860만 개예요. 여러 언어를 다루는 모델은 사전을 10만 개 넘게 잡기도 해요.`,
     hud:S=>[["사전 크기",RUN[S.mg].v+"개",1],["글 전체 조각",num(RUN[S.mg].n)+"개",1]],
     scene:S=>{ const n0=RUN[0].n, B=chart(RUN.map(a=>a.n),{x:-300,sp:Math.min(22,460/MX),w:14,d:50,unit:170/n0,id:"mg",lag:10,tone:i=>i===S.mg?"sun":i<S.mg?"acc":"steel"}), v=RUN[S.mg].v, g=part("gridO","tbl",230,0,{w:96,d:Math.max(60,v*5.2),h:20,v:seq(v,i=>rowV(i))});
       return {B:[...B,g],L:[above(B[S.mg],`${S.mg}번 · ${num(RUN[S.mg].n)}조각`,{tone:"sun"}),under(g,`표 ${v}줄`,{tone:"mute"})],V:[[230,-130,0],[230,130,0]]}; }}
  ]});
}

/* ═════════ 뜻을 담은 숫자 ═════════ */
const EMBED=(()=>{
  const W=["고양이","강아지","사자","자동차","버스","자전거","사과","바나나"];
  const E=[[.9,-.6,-.3,-.4],[.9,-.5,-.1,-.4],[.8,-.7,.6,-.5],[-.7,.9,.4,-.6],[-.7,.9,.8,-.6],[-.6,.8,-.2,-.6],[.2,-.8,-.5,.9],[.2,-.8,-.4,.9]];
  const ID=[3712,15308,220,3713,9874,41226,1835,27650], DIM=["살아 있음","탈것","크기","먹을 것"];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), len=a=>Math.sqrt(dot(a,a)), cos=(a,b)=>dot(a,b)/(len(a)*len(b));
  const f2=v=>(v<-.005?"−":"")+Math.abs(v).toFixed(2), f1=v=>(v<-.05?"−":"")+Math.abs(v).toFixed(1), vs=a=>`[${a.map(f1).join(", ")}]`;
  const PR=[[0,3],[0,1]], lx=id=>-300+id/50257*600;
  // 2칸짜리 예시: [높은 자리, 여자인지]
  const W2=["남자","왕자","왕","여자","공주","여왕"], V2=[[.02,-.6],[.48,-.58],[1,-.62],[0,.58],[.52,.62],[.95,.65]], AN=[[2,0,3,"왕 − 남자 + 여자"],[5,3,0,"여왕 − 여자 + 남자"],[4,3,0,"공주 − 여자 + 남자"]];
  const fl=v=>[-150+v[0]*300,v[1]*250];
  const solve=k=>{ const [a,b,c]=AN[k], r=[0,1].map(i=>V2[a][i]-V2[b][i]+V2[c][i]), s=W2.map((_,i)=>[i,cos(r,V2[i])]).filter(([i])=>![a,b,c].includes(i)).sort((x,y)=>y[1]-x[1]); return {r,s}; };
  // 함께 나오는 이웃으로 배우기(word2vec의 네거티브 샘플링을 2칸으로)
  const TW=["고양이","강아지","버스","자동차","사과","바나나"], TM=["sun","sun","acc","acc","green","green"], CTX=[[0,1,2],[0,1,2,3],[4,5,6],[4,5,6,7],[8,9,10],[8,9,10]], EP=40;
  const train=memo(()=>{ const r=rng(21), g=()=>r()*2-1, w=[10,140,250,75,195,320].map(k=>{ const a=(k+r()*16-8)*Math.PI/180; return [Math.cos(a),Math.sin(a)]; }), c=seq(11,()=>[g()*.3,g()*.3]), sg=x=>1/(1+Math.exp(-x)), out=[w.map(v=>[...v])];
    const upd=(i,k,lab)=>{ const a=w[i], b=c[k], gr=.15*(lab-sg(a[0]*b[0]+a[1]*b[1])), a0=[...a]; a[0]+=gr*b[0]; a[1]+=gr*b[1]; b[0]+=gr*a0[0]; b[1]+=gr*a0[1]; };
    for(let e=0;e<EP;e++){ for(let rep=0;rep<3;rep++) TW.forEach((_,i)=>CTX[i].forEach(k=>{ upd(i,k,1); for(let n=0;n<2;n++){ const j=Math.floor(r()*11); if(!CTX[i].includes(j)) upd(i,j,0); } })); out.push(w.map(v=>[...v])); }
    return out; });
  const groupCos=e=>{ const w=train()[e]; let s=0, d=0, ns=0, nd=0; for(let i=0;i<6;i++) for(let j=i+1;j<6;j++){ const c=cos(w[i],w[j]); if(Math.floor(i/2)===Math.floor(j/2)){ s+=c; ns++; } else { d+=c; nd++; } } return [s/ns,d/nd]; };
  // 칸 수에 따라 아무렇게나 고른 묶음끼리 얼마나 겹치나
  const DS=[2,4,16,64,256,1024], gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const spread=memo(d=>{ const r=rng(d*7+1), v=seq(50,()=>seq(d,()=>gauss(r))); let s=0, n=0, lo=0; for(let i=0;i<50;i++) for(let j=i+1;j<50;j++){ const c=Math.abs(cos(v[i],v[j])); s+=c; n++; if(c<.1) lo++; } return {m:s/n,lo:lo/n}; });
  // 마지막 숫자 묶음 → 같은 표와 내적 → 확률
  const CX=[["귀여운 ___가 마당에서 자요",[1,-.6,-.4,-.4]],["___를 타고 학교에 가요",[-.7,1,.2,-.6]],["아삭하고 단 ___를 먹어요",[.2,-.8,-.6,1]]];
  const outP=k=>softmax(E.map(e=>3*dot(e,CX[k][1])));
  const cols=(S,o={})=>W.map((w,i)=>part("vecO","col"+i,-280+i*80,-60,{v:E[i],delay:i*40,...(o.f?o.f(i):{})}));
  return {id:"embedding",title:"뜻을 담은 숫자",sub:"토큰 번호를 뜻이 담긴 숫자 묶음으로 바꾸고, 그 숫자로 가까운 낱말을 찾아요.",legend:EX,key:"임베딩 embedding 벡터 내적 코사인 유사도 word2vec weight tying",
    init:()=>({step:0,pr:0,w:0,q:0,an:0,ep:0,dm:0,cx:0}), enter:S=>{ S.ep=0; },
    acts:{train:S=>{ if(S.ep>=EP) return false; S.ep++; if(S.ep>=EP) return false; }, again:S=>{ S.ep=0; }},
    goals:[["번호에는 뜻이 없어요",0],["표에서 숫자 묶음 꺼내기",1],["코사인으로 가까운 낱말 찾기",2],["방향에 담긴 뜻과 한계",3],["함께 나오는 말로 배우기",4],["칸이 많은 까닭",5],["같은 표로 다시 낱말 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const [a,b]=PR[S.pr]; return [["번호 차이",num(Math.abs(ID[a]-ID[b])),1],["뜻",S.pr?"아주 비슷해요":"전혀 달라요",0]]; }
      if(s===1) return [["꺼낸 줄",num(ID[S.w])+"번",0],["숫자",DIM.length+"개",1]];
      if(s===2){ const o=W.map((_,i)=>i).filter(i=>i!==S.q).sort((a,b)=>cos(E[S.q],E[b])-cos(E[S.q],E[a])); return [["가장 가까운 낱말",W[o[0]],1],["코사인",f2(cos(E[S.q],E[o[0]])),0]]; }
      if(s===3){ const {r,s:c}=solve(S.an); return [["셈의 결과",`(${f2(r[0])}, ${f2(r[1])})`,0],["가장 가까운 낱말",W2[c[0][0]],1]]; }
      if(s===4){ const [a,b]=groupCos(S.ep); return [["읽은 횟수",S.ep+"번",0],["짝끼리 코사인",f2(a),1],["다른 무리와",f2(b),0]]; }
      if(s===5){ const a=spread(DS[S.dm]); return [["칸 수",num(DS[S.dm])+"칸",0],["평균 |코사인|",f2(a.m),1]]; }
      const p=outP(S.cx), b=argmax(p); return [["1등",W[b],1],["확률",pct(p[b]),0]]; },
    steps:[
      {n:"번호뿐",k:"직접 해보기",h:"번호에는 뜻이 없어요",
       b:`<p>토큰 번호는 사전에서 몇째 줄인지 알려 줄 뿐이에요. 번호를 그대로 계산에 쓰면 3,713번은 3,712번과 ‘거의 같은 것’이 되어 버려요.</p>`,
       c:S=>{ const [a,b]=PR[S.pr]; return ctl(picks("두 낱말의 번호를 견줘 봐요","pr",PR.map(([a,b])=>`${W[a]} · ${W[b]}`),S.pr))+`<p>${S.pr?`뜻은 아주 비슷한데 번호는 <b>${num(ID[b]-ID[a])}</b>이나 떨어져 있어요.`:`번호는 <b>바로 옆</b>인데 뜻은 전혀 달라요.`}</p>`; },
       r:`번호는 사전을 만들 때 합친 순서 같은 것으로 정해져요. 그래서 번호의 크기나 가까움은 뜻과 거의 관계가 없어요.`,
       scene:S=>{ const [a,b]=PR[S.pr], ln=part("pad","line",0,40,{w:640,d:56,h:18,text:"0 ─── 토큰 번호 ─── 50,256",fs:14}), ta=part("tokO","t"+a,lx(ID[a]),-90,{w:tokW(W[a])+10,text:W[a],no:ID[a],m:"sun"}), tb=part("tokO","t"+b,lx(ID[b]),170,{w:tokW(W[b])+10,text:W[b],no:ID[b],m:b===1?"sun":"white"});
         return {B:[ln,ta,tb],W:[{p:[[lx(ID[a]),-80,2],[lx(ID[a]),10,2]],tone:"sun",arrow:1},{p:[[lx(ID[b]),160,2],[lx(ID[b]),70,2]],tone:"sun",arrow:1}],L:[above(ta,num(ID[a])+"번",{tone:"sun"}),under(tb,num(ID[b])+"번",{tone:"sun"})],V:[[-330,0,0],[330,0,0]]}; }},
      {n:"표에서 꺼내기",k:"직접 해보기",h:"번호로 표의 한 줄을 꺼내요",
       b:`<p>모델에는 사전 크기만큼 줄이 있는 <b>표</b>가 있어요. 번호가 가리키는 줄의 숫자 묶음이 <b>임베딩</b>이에요. 처음엔 아무렇게나 채우고 배우면서 고쳐요.</p>`,
       c:S=>ctl(picks("어떤 낱말을 꺼낼까요?","w",W,S.w))+`<p><b>${W[S.w]}</b> → ${num(ID[S.w])}번 줄 → <b>${vs(E[S.w])}</b></p><p>칸마다 뜻을 붙였어요. 위부터 ${DIM.join(", ")}이에요.</p>`,
       r:`가장 작은 GPT-2도 숫자가 768개예요. 실제로는 칸 하나에 뜻 하나가 딱 붙지 않고 여러 칸이 뜻을 나눠 담아요.`,
       scene:S=>{ const B=cols(S,{f:i=>i===S.w?{m:"sun"}:{}}), k=B[S.w], cp=part("vecO","pick",k.x+k.w/2,170,{v:E[S.w],num:1,w:58,h:170});
         return {B:[...B,cp],L:[...B.map((b,i)=>above(b,W[i],{tone:i===S.w?"sun":"mute"})),under(cp,"꺼낸 숫자 묶음",{tone:"sun"})],W:[{p:[[k.x+k.w/2,-40,2],[k.x+k.w/2,128,2]],tone:"sun",arrow:1}],V:[[-300,-60,0],[300,200,0]]}; }},
      {n:"가까운 낱말",k:"직접 해보기",h:"코사인으로 가까운 낱말을 찾아요",
       b:`<p>두 묶음의 칸끼리 곱해서 더한 값이 <b>내적</b>이에요. 내적을 두 길이로 나누면 <b>코사인 유사도</b>가 돼요. 1에 가까우면 같은 쪽, 0보다 작으면 반대쪽을 가리켜요.</p>`,
       c:S=>{ const o=W.map((_,i)=>i).filter(i=>i!==S.q).sort((a,b)=>cos(E[S.q],E[b])-cos(E[S.q],E[a])), t=o[0]; return ctl(picks("기준 낱말","q",W,S.q))+`<p>${W[S.q]}·${W[t]}: 내적 ${f2(dot(E[S.q],E[t]))} ÷ (길이 ${f2(len(E[S.q]))} × ${f2(len(E[t]))}) = <b>${f2(cos(E[S.q],E[t]))}</b></p><p>가장 먼 낱말은 ${W[o.at(-1)]}(${f2(cos(E[S.q],E[o.at(-1)]))})예요.</p>`; },
       r:`글을 찾을 때도 이 계산을 써요. 글을 숫자 묶음으로 바꿔 두고 질문과 코사인이 큰 글을 꺼내요(LLM 서비스 만들기 앱의 RAG).`,
       scene:S=>{ const o=W.map((_,i)=>i).filter(i=>i!==S.q).sort((a,b)=>cos(E[S.q],E[b])-cos(E[S.q],E[a])), q=part("vecO","qv",-320,0,{v:E[S.q],num:1,w:58,h:170,m:"sun"}), B=o.map((i,k)=>{ const c=cos(E[S.q],E[i]); return part("bar","cb"+i,-170+k*78,0,{w:52,d:52,h:Math.max(5,c*170),m:c>.8?"acc":c>0?"steel":"bad",grow:1,delay:k*40}); });
         return {B:[q,...B],L:[under(q,W[S.q],{tone:"sun"}),...B.map((b,k)=>above(b,`${W[o[k]]} ${f2(cos(E[S.q],E[o[k]]))}`,{tone:k?"mute":""}))],V:[[310,0,175]]}; }},
      {n:"방향의 뜻",k:"직접 해보기",h:"빼고 더하면 뜻이 옮겨 가요",
       b:`<p>숫자 묶음의 <b>방향</b>에도 뜻이 담겨요. ‘왕’에서 ‘남자’를 빼고 ‘여자’를 더하면 ‘여왕’ 근처에 닿아요. 그림은 칸 두 개(높은 자리, 여자인지)만 쓴 예시예요.</p>`,
       c:S=>{ const {s}=solve(S.an); return ctl(picks("어떤 셈을 해 볼까요?","an",AN.map(a=>a[3]),S.an))+`<p>셈에 쓴 낱말을 빼고 견주면 <b>${W2[s[0][0]]}</b>(코사인 ${f2(s[0][1])})가 가장 가까워요. 다음은 ${W2[s[1][0]]}(${f2(s[1][1])})예요.</p>`; },
       r:`word2vec(2013)으로 유명해진 셈이에요. 실제로는 셈에 쓴 낱말을 후보에서 빼야 맞는 때가 많고, 안 맞는 짝도 많아요. 글 속 치우침도 그대로 담겨요.`,
       scene:S=>{ const [a,b,c]=AN[S.an], {r,s}=solve(S.an), best=s[0][0], o=fl([0,0]), B=W2.map((w,i)=>{ const [x,y]=fl(V2[i]); return part("tokO","w2"+i,x,y,{w:tokW(w)+10,text:w,m:i===best?"sun":[a,b,c].includes(i)?"acc":"white"}); });
         const p1=fl(V2[a]), m=fl([V2[a][0]-V2[b][0],V2[a][1]-V2[b][1]]), e=fl(r), cut=(p,q,k)=>{ const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1; return [q[0]-(q[0]-p[0])/d*k,q[1]-(q[1]-p[1])/d*k]; };
         return {B,W:[{p:[[-150,-200,1],[-150,200,1]],tone:"mute"},{p:[[-200,0,1],[200,0,1]],tone:"mute"},{p:[[...o,3],[...cut(o,p1,30),3]],tone:"solid",arrow:1},{p:[[...p1,3],[...cut(p1,m,8),3]],tone:"bad",arrow:1},{p:[[...m,3],[...cut(m,e,30),3]],tone:"acc",arrow:1}],
           L:[{id:"ax1",x:215,y:0,z:0,dy:12,text:"높은 자리 →",tone:"mute"},{id:"ax2",x:-150,y:205,z:0,dy:16,text:"↓ 여자",tone:"mute"},under(B[best],"결과와 가장 가까워요",{tone:"sun"})],V:[[-260,-200,0],[260,200,0]]}; }},
      {n:"자리 잡기",k:"직접 해보기",h:"함께 나오는 말로 자리를 잡아요",legend:"작은 모형으로 실제 학습한 값이에요. 화살표 방향이 숫자 묶음 두 칸의 방향이고, 길이는 보기 좋게 맞췄어요.",
       b:`<p>‘고양이가 마당에서 잔다’, ‘강아지가 마당에서 잔다’. 같은 이웃과 자주 나오는 낱말끼리 숫자가 닮도록 조금씩 고쳐요. 그러면 <b>뜻이 비슷한 낱말</b>이 저절로 모여요.</p>`,
       c:S=>ctl(playBtn("train","읽으며 배우기",120)+act("again","처음부터",1))+`<p>${S.ep===0?"처음에는 아무렇게나 흩어져 있어요. 눌러서 글을 읽혀 보세요.":S.ep<12?`${S.ep}번 읽었어요. 같은 이웃을 가진 낱말끼리 조금씩 같은 쪽을 가리켜요.`:`${S.ep}번 읽었어요. 짝끼리 같은 쪽을 가리켜요. 누구도 ‘둘 다 동물’이라고 알려 주지 않았어요.`}</p>`,
       r:`word2vec이 이렇게 따로 배운 방법이에요. LLM은 다음 토큰을 맞히는 공부를 하면서 이 표의 숫자도 함께 고쳐요.`,
       scene:S=>{ const w=train()[S.ep], at=(v,i)=>{ const R=i%2?215:125, L=len(v)||1; return [v[0]/L*R,v[1]/L*R]; }, B=w.map((v,i)=>{ const [x,y]=at(v,i); return part("tokO","tw"+i,x,y,{w:tokW(TW[i])+10,text:TW[i],m:TM[i]}); }), o=part("bar","org",0,0,{w:14,d:14,h:6,m:"navy"});
         return {B:[o,...B],W:w.map((v,i)=>{ const [x,y]=at(v,i), L=Math.hypot(x,y), s=(L-40)/L; return {p:[[0,0,2],[x*s,y*s,2]],tone:"mute",arrow:1}; }),V:[[-250,-250,0],[250,250,0]]}; }},
      {n:"칸이 많은 까닭",k:"직접 해보기",h:"칸이 많으면 방향이 덜 겹쳐요",legend:SIM,
       b:`<p>칸을 왜 수백 개씩 쓸까요? 칸 수를 늘리며 아무렇게나 고른 묶음 50개가 서로 얼마나 겹치는지 재 봤어요. 겹치지 않는 방향이 많을수록 여러 뜻을 섞지 않고 담아요.</p>`,
       c:S=>{ const d=DS[S.dm], a=spread(d); return ctl(range("칸 수","dm",S.dm,0,DS.length-1,1,num(d)+"칸","2칸","1,024칸"))+`<p>아무렇게나 고른 두 묶음의 |코사인| 평균이 <b>${f2(a.m)}</b>예요. ${d<=4?"칸이 적으면 방향이 서로 쉽게 겹쳐요.":d>=256?`거의 직각이에요. 0.1보다 덜 겹치는 짝이 ${pct(a.lo)}예요.`:"칸이 늘수록 방향끼리 덜 겹쳐요."}</p>`; },
       r:`가장 작은 GPT-2는 768칸, 큰 모델은 수천 칸을 써요. 칸이 늘면 계산과 메모리도 그만큼 늘어서 무작정 키우지는 않아요.`,
       scene:S=>{ const d=DS[S.dm], vv=seq(Math.min(d,32),i=>Math.sin(hash("v"+i)%997)), v=part("vecO","dv",-300,0,{v:vv,w:40,h:200,m:"navy"}), B=chart(DS.map(x=>spread(x).m),{x:-150,sp:80,w:56,d:56,unit:240,id:"ds",lag:40,tone:i=>i===S.dm?"sun":"acc"});
         return {B:[v,...B],L:[under(v,d>32?`${num(d)}칸 중 32칸`:`${d}칸`,{tone:"sun"}),...B.map((b,i)=>above(b,`${num(DS[i])}칸 ${f2(spread(DS[i]).m)}`,{tone:i===S.dm?"sun":"mute"}))],V:[[300,0,180]]}; }},
      {n:"다시 낱말로",k:"직접 해보기",h:"같은 표로 다음 낱말을 골라요",
       b:`<p>층을 모두 지난 마지막 숫자 묶음을 표의 <b>모든 줄과 내적</b>해서 점수를 내요. 점수를 확률로 바꾸면 다음 토큰이 정해져요. 들어갈 때 쓴 표를 나올 때 다시 쓰기도 해요.</p>`,
       c:S=>{ const p=outP(S.cx), b=argmax(p); return ctl(picks("문장","cx",CX.map(c=>c[0]),S.cx))+`<p>마지막 묶음 ${vs(CX[S.cx][1])}과 내적이 가장 큰 줄은 <b>${W[b]}</b>, 확률 <b>${pct(p[b])}</b>예요.</p>`; },
       r:`같은 표를 나눠 쓰면 GPT-2 크기에서 숫자 약 3,860만 개를 아껴요. 나눠 쓰지 않고 따로 두는 모델도 많아요.`,
       scene:S=>{ const p=outP(S.cx), o=W.map((_,i)=>i).sort((a,b)=>p[b]-p[a]), h=part("vecO","hv",-330,120,{v:CX[S.cx][1],num:1,w:58,h:170,m:"sun"}), B=o.map((i,k)=>part("bar","ob"+i,-190+k*72,30,{w:48,d:48,h:Math.max(5,p[i]*200),m:k?"steel":"acc",grow:1,delay:k*40})), T=o.map((i,k)=>part("tokO","on"+i,-190+k*72,95,{w:Math.min(66,tokW(W[i])),h:34,text:W[i],fs:15,m:k?"white":"sun"}));
         return {B:[h,...B,...T],L:[under(h,"마지막 묶음",{tone:"sun"}),...B.slice(0,3).map((b,k)=>above(b,pct(p[o[k]]),{tone:k?"mute":""}))],V:[[310,30,210]]}; }}
    ]};
})();

/* ═════════ 순서를 아는 법 ═════════ */
const POSITION=(()=>{
  const f2=v=>(v<-.005?"−":"")+Math.abs(v).toFixed(2), deg=a=>Math.round(((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI)*180/Math.PI);
  // 1. 순서 섞기: 자리 정보 없이 어텐션으로 모은 값
  const T=["가방","안에","지갑"], E3=[[1,.2,0],[0,1,.3],[.8,0,.6]], PERM=[[0,1,2],[2,1,0],[1,0,2],[0,2,1],[2,0,1],[1,2,0]];
  const said=p=>p.map(i=>T[i]).join(" "), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const mix=p=>{ const me=E3[2], w=softmax(p.map(i=>dot(me,E3[i]))); return [0,1,2].map(d=>p.reduce((s,i,k)=>s+w[k]*E3[i][d],0)); };
  // 2. 자리 번호 더하기
  const POS=[0,1,2,10,100,1000,1023,1024,2000], SKY=[.6,-.4,.8,.2], tab=memo(p=>{ const r=rng(p+11); return seq(4,()=>(r()*2-1)*.6); });
  const addv=S=>{ const p=POS[S.pi]; if(S.pw===0) return SKY.map(x=>x+p); return p<1024?SKY.map((x,i)=>x+tab(p)[i]):null; }, pv=S=>{ const p=POS[S.pi]; return S.pw===0?[p,p,p,p]:p<1024?tab(p):null; };
  const nm=a=>Math.sqrt(dot(a,a)), share=S=>{ const v=pv(S); return v?nm(SKY)/(nm(SKY)+nm(v)):0; };
  // 3. 물결: 사인·코사인 (8칸, 바늘 4개)
  const OM=[1,.1,.01,.001], pe=p=>OM.flatMap(w=>[Math.sin(p*w),Math.cos(p*w)]);
  // 4. RoPE: 한 짝을 자리마다 0.4라디안씩 돌려요
  const TH=.4, Q0=20*Math.PI/180, K0=70*Math.PI/180, score=S=>Math.cos(Q0+S.m*TH-(K0+S.n*TH));
  // 5. 멀리 있는 말: 64칸(32짝), 똑같은 q와 k의 점수
  const RS=[0,1,2,4,8,16,32,64,128,256,512,1024,2048,4096], th=i=>Math.pow(10000,-i/32), far=r=>seq(32,th).reduce((s,t)=>s+Math.cos(r*t),0)/32;
  // 6. 배운 것보다 긴 글
  const LT=2048, NS=[2048,4096,8192,16384,32768], unseen=S=>S.way?0:seq(32,i=>i).filter(i=>LT*th(i)<2*Math.PI&&NS[S.li]>LT).length;
  // 7. 가운데 묻힌 말 (모양만 따라 그린 예시)
  const mid=i=>{ const u=(i-9.5)/9.5; return .55+.2*u*u+.05*i/19; };
  return {id:"position",title:"순서를 아는 법",sub:"토큰에 자리 정보를 넣는 여러 방법을 직접 계산하며 견줘 봐요.",legend:SIM,key:"위치 인코딩 positional encoding 사인 코사인 RoPE 회전 위치 보간 YaRN lost in the middle",
    init:()=>({step:0,perm:0,pi:3,pw:0,pos:5,m:2,n:5,ri:3,li:0,way:0,at:10}), enter:S=>{ S.perm=0; },
    acts:{shuffle:S=>{ S.perm=(S.perm+1)%PERM.length; }},
    goals:[["자리 정보가 없으면 생기는 일",0],["번호를 더하는 두 방법",1],["사인·코사인 물결",2],["돌려서 거리 알기(RoPE)",3],["멀어질수록 줄어드는 점수",4],["배운 것보다 긴 글",5],["가운데를 놓치는 문제",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["순서",said(PERM[S.perm]),0],["‘지갑’이 모은 숫자",S.perm?"처음과 같아요":"–",1]];
      if(s===1) return [["자리 번호",num(POS[S.pi]),0],["뜻의 몫",pv(S)?pct(share(S)):"–",1]];
      if(s===2) return [["자리 번호",S.pos+"",0],["빠른 바늘",deg(S.pos*OM[0])+"°",1],["느린 바늘",(S.pos*OM[3]*180/Math.PI).toFixed(1)+"°",0]];
      if(s===3) return [["q 자리",S.m+"",0],["k 자리",S.n+"",0],["점수",f2(score(S)),1]];
      if(s===4) return [["거리",num(RS[S.ri])+"자리",0],["점수",f2(far(RS[S.ri])),1]];
      if(s===5) return S.way?[["읽는 길이",num(NS[S.li])+"토큰",0],["이웃 사이 각도",NS[S.li]>LT?`${NS[S.li]/LT}분의 1`:"그대로",1]]:[["읽는 길이",num(NS[S.li])+"토큰",0],["처음 보는 각도가 생긴 짝",unseen(S)+" / 32",1]];
      return [["찾는 글의 자리",`${S.at} / 20`,0],["맞힌 비율",pct(mid(S.at-1)),1]]; },
    steps:[
      {n:"섞어 보기",k:"직접 해보기",h:"순서를 바꾸면 무엇이 달라질까요?",legend:"작은 예시 숫자로 실제 계산한 값이에요.",
       b:`<p>어텐션은 토큰끼리 얼마나 볼지 정해 숫자를 섞어요. 그런데 이 계산에는 <b>자리</b>가 들어 있지 않아요. 순서를 바꾸며 ‘지갑’이 모은 숫자를 보세요.</p>`,
       c:S=>{ const m=mix(PERM[S.perm]); return ctl(act("shuffle","순서 바꾸기"))+`<p class="sentence">${said(PERM[S.perm])}</p><p>‘지갑’이 모은 숫자: <b>[${m.map(f2).join(", ")}]</b></p><p>${S.perm?"처음과 똑같아요. 문장의 뜻은 달라졌는데 모델은 차이를 몰라요.":"눌러서 순서를 바꿔 보세요."}</p>`; },
       r:`앞만 보게 가린 모델은 자리 정보가 없어도 순서를 조금 알아챈다는 연구(2022)도 있어요. 그래도 대부분 자리 정보를 넣어요.`,
       scene:S=>{ const p=PERM[S.perm], B=p.map((i,k)=>part("tokO","tk"+i,-170+k*170,-80,{w:tokW(T[i])+14,h:50,text:T[i],fs:22,m:i===2?"sun":"white"})), v=part("vecO","mixv",0,150,{v:mix(p),num:1,dp:2,w:62,h:150,m:"sun"}), me=B[p.indexOf(2)];
         return {B:[...B,v],A:B.filter(b=>b!==me).map(b=>({id:"a"+b.id,from:me.id,to:b.id,w:.25})),W:[{p:[[me.x+me.w/2,-60,2],[0,100,2]],tone:"sun",arrow:1}],L:[under(v,"‘지갑’이 모은 숫자",{tone:"sun"})],V:[[-260,-80,0],[260,-80,0]]}; }},
      {n:"번호 더하기",k:"직접 해보기",h:"자리 번호를 숫자에 더해요",
       b:`<p>쉬운 생각은 토큰의 숫자 묶음에 <b>자리 번호</b>를 더하는 거예요. 아니면 자리마다 숫자 묶음을 하나씩 배워 둔 <b>자리표</b>에서 꺼내 더해요.</p>`,
       c:S=>{ const p=POS[S.pi], v=pv(S); return ctl(picks("자리를 어떻게 넣을까요?","pw",["번호를 그대로","배운 자리표"],S.pw)+range("자리 번호","pi",S.pi,0,POS.length-1,1,num(p),"0","2,000"))+`<p>${!v?`자리표는 1,024줄뿐이라 <b>1,024번부터는 꺼낼 줄이 없어요.</b>`:S.pw===0?(p<=2?"작은 번호는 괜찮아 보여요. 번호를 키워 보세요.":`더한 번호가 뜻을 덮어 버려요. 뜻의 몫이 <b>${pct(share(S))}</b>뿐이에요.`):`자리마다 배운 묶음을 더해요. 크기가 뜻과 비슷해서 <b>둘 다 살아 있어요.</b>`}</p>`; },
       r:`GPT-2는 1,024줄짜리 자리표를 배워서 써요. 그래서 한 번에 1,024토큰까지만 읽어요.`,
       scene:S=>{ const v=pv(S), a=addv(S), big1=x=>Math.abs(x)>=100, e=part("vecO","ve",-240,0,{v:SKY,num:1,w:64,h:150}), pp=v?part("vecO","vp",0,0,{v:v.map(x=>Math.max(-1,Math.min(1,x))),num:0,w:64,h:150,m:"sun"}):part("tokO","vp",0,0,{w:70,h:60,text:"없음",m:"bad"}), sm=a?part("vecO","vs",240,0,{v:a,num:1,dp:a.some(big1)?0:1,w:64,h:150}):part("tokO","vs",240,0,{w:60,h:60,text:"?",fs:28});
         const op=(id,x,t)=>part("tokO",id,x,0,{w:40,h:36,text:t,fs:22,m:"white"}); return {B:[e,op("pl",-120,"+"),pp,op("eq",120,"="),sm],L:[under(e,"하늘",{tone:"mute"}),under(pp,v?`자리 ${num(POS[S.pi])}`:"표에 없음",{tone:v?"sun":"bad"}),under(sm,"더한 값",{tone:"mute"}),...(v?[above(pp,S.pw?"자리표의 한 줄":`${num(POS[S.pi])}을 네 칸에`,{tone:"mute"})]:[])],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"물결",k:"직접 해보기",h:"자리를 시곗바늘로 적어요",
       b:`<p>자리 번호를 그대로 더하지 않고 <b>시곗바늘</b>로 바꿔요. 빠르기가 다른 바늘들의 위치(사인, 코사인 값)를 적어요. 값이 늘 −1~1 사이라 뜻을 덮지 않아요.</p>`,
       c:S=>ctl(range("자리 번호","pos",S.pos,0,100,1,S.pos,"0","100"))+`<p>빠른 바늘은 6자리쯤에 한 바퀴를 돌아요. 가장 느린 바늘은 ${S.pos}자리까지 <b>${(S.pos*OM[3]*180/Math.PI).toFixed(1)}°</b>만 돌았어요. 네 바늘의 위치를 함께 보면 자리마다 조합이 달라요.</p>`,
       r:`트랜스포머를 처음 낸 논문(2017)이 이 방법을 썼어요. 바늘 빠르기는 10,000을 바탕으로 칸마다 조금씩 느려지게 정해요.`,
       scene:S=>{ const per=["6자리에 한 바퀴","63자리에 한 바퀴","628자리에 한 바퀴","6,283자리에 한 바퀴"], B=OM.map((w,i)=>{ const t=((S.pos*w/(2*Math.PI))%1+1)%1; return part("clock","ck"+i,-290+i*150,-40,{t:t||.001,w:90,d:90,h:104}); }), v=part("vecO","pev",320,0,{v:pe(S.pos),num:1,dp:2,w:62,h:220,m:"navy"});
         return {B:[...B,v],L:[...B.map((b,i)=>(i%2?under:above)(b,per[i],{tone:"mute"})),under(v,"적은 숫자 8개",{tone:"sun"})]}; }},
      {n:"돌리기",k:"직접 해보기",h:"더하지 않고 돌려요(RoPE)",legend:"짝 하나를 자리마다 0.4라디안(약 23°)씩 돌린 예시예요.",
       b:`<p>어텐션 점수는 질문(q)과 열쇠(k) 묶음의 내적이에요. <b>RoPE</b>는 q와 k를 각자 자리만큼 <b>돌려요</b>. 각도 차이에 둘 사이 거리가 담겨요.</p>`,
       c:S=>ctl(range("q의 자리","m",S.m,0,10,1,S.m,"0","10")+range("k의 자리","n",S.n,0,10,1,S.n,"0","10"))+`<p>거리 ${S.m<S.n?"−":""}${Math.abs(S.m-S.n)}자리 → 점수 <b>${f2(score(S))}</b>. 둘을 함께 옮겨도 거리가 같으면 점수는 그대로예요.</p>`,
       r:`RoFormer 논문(2021)의 방법이에요. 실제로는 숫자를 둘씩 짝지어 짝마다 다른 빠르기로 돌려요.`,
       scene:S=>{ const qa=Q0+S.m*TH, ka=K0+S.n*TH, sl=seq(11,i=>part("bar","sl"+i,-250+i*50,-210,{w:34,d:34,h:4,m:"steel"})), tq=part("tokO","tq",-250+S.m*50,-250,{w:40,h:40,text:"q",m:"sun",z:4}), tk=part("tokO","tk",-250+S.n*50,-170,{w:40,h:40,text:"k",m:"acc",z:4}), dl=part("llm1Dial","dial",0,110,{hands:[[qa,1,"var(--sun)"],[ka,.78,"var(--acc)"]],arc:[ka,qa]});
         return {B:[...sl,tq,tk,dl],L:[above(tq,"q",{tone:"sun",dy:-14}),under(tk,"k",{tone:"mute"}),under(dl,`각도 차이 ${qa<ka?"−":""}${Math.abs(Math.round((qa-ka)*180/Math.PI))}°`,{tone:"sun"})],V:[[-280,-260,0],[280,-260,0]]}; }},
      {n:"멀리 있는 말",k:"직접 해보기",h:"멀어질수록 점수가 대체로 줄어요",
       b:`<p>RoPE는 짝마다 도는 빠르기가 달라요. 똑같은 q와 k를 놓고 거리만 늘리면 짝들의 각도가 제각각 흩어져서, 점수가 <b>대체로 줄어요</b>.</p>`,
       c:S=>{ const r=RS[S.ri], v=far(r); return ctl(range("떨어진 거리","ri",S.ri,0,RS.length-1,1,num(r)+"자리","0","4,096"))+`<p>${r?`${num(r)}자리 떨어지면 점수가 <b>${f2(v)}</b>예요. ${r<=4?"가까워서 아직 높아요.":r<=128?"멀수록 낮아지는 쪽으로 기울어요.":"오르내리지만 가까울 때보다 많이 낮아요."}`:"같은 자리라 모든 짝의 각도가 같아요. 점수는 <b>1</b>이에요."}</p>`; },
       r:`가까운 말에 조금 더 눈이 가는 쪽으로 기울어요. 그래도 꼭 필요한 먼 말은 q와 k를 맞춰 배워서 볼 수 있어요.`,
       scene:S=>{ const B=chart(RS.map(far),{x:-260,sp:40,w:30,d:44,unit:190,id:"rs",lag:25,min:5,tone:i=>i===S.ri?"sun":far(RS[i])<0?"bad":"acc"});
         return {B,L:[above(B[S.ri],`${num(RS[S.ri])}자리 · ${f2(far(RS[S.ri]))}`,{tone:"sun"}),under(B[0],"가까움",{tone:"mute"}),under(B.at(-1),"멂",{tone:"mute"})],V:[[0,0,200]]}; }},
      {n:"더 긴 글",k:"직접 해보기",h:"배운 것보다 긴 글을 읽으면요?",legend:"64칸(32짝)으로 실제 계산한 값이에요.",
       b:`<p>2,048토큰까지 배운 모델에 더 긴 글을 줘요. 막대는 짝마다 글 끝에서 돈 각도(한 바퀴까지), 빨간 부분은 <b>배울 때 못 본 각도</b>예요.</p>`,
       c:S=>{ const N=NS[S.li], u=unseen(S); return ctl(range("읽는 길이","li",S.li,0,NS.length-1,1,num(N)+"토큰","2,048","32,768")+picks("어떻게 읽을까요?","way",["그대로 읽기","자리를 줄여 읽기"],S.way))+`<p>${S.way?(N>LT?`자리 번호를 ${N/LT}분의 1로 줄여 모든 각도가 배운 범위에 들어와요. 대신 이웃 사이 각도도 ${N/LT}분의 1이 돼서 구별이 조금 어려워요.`:"배운 길이라 줄일 필요가 없어요."):u?`느리게 도는 <b>${u}짝</b>은 그 너머 각도를 처음 봐요. 엉뚱하게 읽기 쉬워요.`:"배운 길이 안이라 모든 짝이 본 적 있는 각도예요."}</p>`; },
       r:`위치 보간(2023), YaRN(2023)처럼 자리를 줄이거나 늘려 맞추고, 긴 글로 조금 더 학습해요.`,
       scene:S=>{ const N=NS[S.li], k=S.way?LT/N:1, B=[]; for(let i=0;i<32;i++){ const t=th(i), seen=Math.min(1,LT*t/(2*Math.PI)), reach=Math.min(1,N*k*t/(2*Math.PI)), x=-270+i*17.4, h1=4+seen*170; B.push(part("bar","sa"+i,x,0,{w:13,d:40,h:h1,m:"acc",grow:1,delay:i*12})); B.push(part("bar","sb"+i,x,0,{w:13,d:40,z:h1-.6,h:Math.max(.5,(reach-seen)*170),m:reach-seen>.001?"bad":"acc",grow:1,delay:200+i*12})); }
         return {B,L:[above(B[0],"빠르게 도는 짝",{tone:"mute",dy:-20}),above(B[62],"느리게 도는 짝",{tone:"mute",dy:-20})],V:[[0,0,190]]}; }},
      {n:"가운데",k:"직접 해보기",h:"가운데 묻힌 글을 놓치기도 해요",legend:"모양을 설명하려고 만든 숫자예요. 실제 정도는 모델과 과제마다 달라요.",
       b:`<p>글 20개를 붙여 주고, 그중 하나에 답이 있는 문제를 내요. 답이 든 글이 <b>처음이나 끝</b>에 있으면 잘 찾는데, <b>가운데</b> 묻히면 놓치는 일이 보고됐어요.</p>`,
       c:S=>ctl(range("답이 든 글의 자리","at",S.at,1,20,1,S.at+"번째","처음","끝"))+`<p>맞힌 비율 <b>${pct(mid(S.at-1))}</b>. ${S.at<=3?"앞쪽이라 잘 찾아요.":S.at>=18?"끝쪽이라 가장 잘 찾아요.":S.at>=7&&S.at<=14?"가운데라 가장 자주 놓쳐요.":"가운데로 갈수록 떨어져요."}</p>`,
       r:`‘Lost in the Middle’(2023) 연구가 이 모양을 보였어요. 나아진 모델도 있지만, 자료를 붙일 때 중요한 글을 앞이나 끝에 두면 안전해요.`,
       scene:S=>{ const B=chart(seq(20,mid),{x:-266,sp:28,w:22,d:44,unit:220,id:"lm",lag:15,tone:i=>i===S.at-1?"sun":"acc"}), b=B[S.at-1], l=part("lensO","lens",b.x+b.w/2,-120,{w:50,d:30,h:110,text:"?"});
         return {B:[...B,l],L:[above(b,`${S.at}번째 · ${pct(mid(S.at-1))}`,{tone:"sun"}),under(B[0],"처음",{tone:"mute"}),under(B[19],"끝",{tone:"mute"})],V:[[-280,-120,120],[280,0,200]]}; }}
    ]};
})();

/* ═════════ 무엇을 읽고 배우나 ═════════ */
const DATA=(()=>{
  const f2=v=>v.toFixed(2);
  // 1. 공개된 학습 토큰 수와 사람이 읽는 속도(1분에 250단어, 하루 8시간, 단어 하나에 1.3토큰으로 어림)
  const MD=[["GPT-3 (2020)",3e11],["Llama 2 (2023)",2e12],["Llama 3 (2024)",1.5e13]], PER=250*60*8*365*1.3, yrs=k=>MD[k][1]/PER;
  // 2. 겹치는 글: 세 글자 조각의 자카드 유사도
  const DOC=[["가","서울은 오늘 맑고 20도예요"],["나","서울은 오늘 맑고 21도예요"],["다","오늘 서울은 맑아요, 20도"],["라","고양이는 하루 12시간 자요"],["마","지금 누르면 선물을 드려요"]];
  const sh=t=>{ const s=new Set(); for(let i=0;i<t.length-2;i++) s.add(t.slice(i,i+3)); return s; }, jac=(a,b)=>{ const A=sh(a), B=sh(b); let n=0; for(const x of A) if(B.has(x)) n++; return n/(A.size+B.size-n); };
  const J=DOC.map(a=>DOC.map(b=>jac(a[1],b[1]))), cut=th=>{ const out=[]; DOC.forEach((_,j)=>{ if(DOC.some((_,i)=>i<j&&!out.includes(i)&&J[i][j]>=th/100)) out.push(j); }); return out; };
  // 3. 걸러 내기: 글 3,000개 모형
  const KIND=["다듬은 글","말하듯 쓴 글","광고·엉터리"], KM=["acc","sun","bad"];
  const POOL=(()=>{ const r=rng(33), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()); return seq(3000,()=>{ const u=r(), k=u<.6?0:u<.85?1:2; return [k,Math.max(0,Math.min(1,[.68,.5,.25][k]+g()*.13))]; }); })();
  const keep=memo(t=>{ const all=[0,0,0], kept=[0,0,0]; for(const [k,s] of POOL){ all[k]++; if(s>=t/100) kept[k]++; } const tot=kept.reduce((a,b)=>a+b); return {rate:kept.map((v,i)=>v/all[i]),tot:tot/POOL.length,ad:tot?kept[2]/tot:0}; });
  // 4. 언어 비율 (예시 숫자)
  const BUD=1e12, KO=4e10, ep=S=>S.ko/100*BUD/KO;
  // 5. 오염
  const REAL=.6, MEM=.95, score=S=>S.ck?REAL:(1-S.lk/100)*REAL+S.lk/100*MEM;
  // 6. 개인 정보 가리기
  const RAW="문의는 minji.kim@example.com 또는 010-1234-5678로 주세요. 사무실은 공일공 구팔칠육 오사삼이예요.";
  const RX=[[/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,"[메일]"],[/0\d{1,2}-\d{3,4}-\d{4}/g,"[전화]"]], found=RX.reduce((a,[r])=>a+(RAW.match(r)||[]).length,0);
  const masked=()=>RX.reduce((t,[r,s])=>t.replace(r,`<mark>${s}</mark>`),RAW);
  // 7. 만든 글로 거듭 배우기: 낱말 30개, 한 세대에 글 300개
  const NV=30, Z0=(()=>{ const w=seq(NV,i=>1/(i+1)), s=w.reduce((a,b)=>a+b); return w.map(x=>x/s); })();
  const gens=memo(mx=>{ const r=rng(mx?77:7), out=[Z0]; let p=Z0; for(let g=0;g<10;g++){ const c=Array(NV).fill(0); for(let n=0;n<300;n++){ let u=r(), k=0; while(k<NV-1&&(u-=p[k])>0) k++; c[k]++; } const est=c.map(x=>x/300); p=mx?est.map((x,i)=>.5*x+.5*Z0[i]):est; out.push(p); } return out; });
  const alive=S=>gens(S.mx)[S.g].filter(x=>x>0).length, tail=S=>gens(S.mx)[S.g].slice(10).reduce((a,b)=>a+b,0);
  return {id:"data",title:"무엇을 읽고 배우나",sub:"어마어마한 글을 모으고, 겹친 글과 나쁜 글을 걸러 내고, 비율을 정하는 과정을 따라가요.",legend:SIM,key:"학습 데이터 사전 학습 중복 제거 자카드 MinHash 품질 필터 데이터 오염 개인 정보 모델 붕괴",
    init:()=>({step:0,md:0,th:60,qt:50,ko:5,lk:20,ck:0,pv:0,g:0,mx:0}),
    goals:[["얼마나 많이 읽나",0],["겹친 글 빼기",1],["걸러 내기의 맞바꿈",2],["언어와 분야의 비율",3],["시험 문제가 섞이면",4],["개인 정보와 저작권",5],["사람이 쓴 글과 만든 글",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["학습 토큰",big(MD[S.md][1])+"개",1],["사람이 읽으면",num(yrs(S.md))+"년",0]];
      if(s===1){ const c=cut(S.th); return [["뺀 글",c.length+"개",1],["남은 글",DOC.length-c.length+"개",0]]; }
      if(s===2){ const k=keep(S.qt); return [["남은 글",pct(k.tot),0],["남은 글 속 광고",pct(k.ad),1],["말하듯 쓴 글이 남은 비율",pct(k.rate[1]),1]]; }
      if(s===3) return [["한국어",big(S.ko/100*BUD)+" 토큰",0],["같은 글 되풀이",num1(ep(S))+"번",1]];
      if(s===4) return [["진짜 실력",pct(REAL),0],["잰 점수",pct(score(S)),1]];
      if(s===5) return [["찾아 가린 정보",S.pv?found+"개":"–",1],["놓친 정보",S.pv?"1개":"–",0]];
      return [["세대",S.g+"대째",0],["남은 낱말",alive(S)+" / "+NV,1],["드문 낱말 20개의 몫",pct(tail(S)),0]]; },
    steps:[
      {n:"모으기",k:"직접 해보기",h:"사람이 평생 못 읽을 만큼 읽어요",legend:"학습 토큰 수는 논문과 발표에 공개된 값이에요. 읽는 속도는 어림이에요.",
       b:`<p>웹 글, 책, 백과사전, 코드를 모아 다음 토큰 맞히기를 연습해요. 그 양이 어느 정도인지 <b>사람이 읽는 시간</b>으로 바꿔 볼게요.</p>`,
       c:S=>ctl(picks("공개된 모델","md",MD.map(m=>m[0]),S.md))+`<p>${big(MD[S.md][1])} 토큰${S.md===2?" 넘게":""}이에요. 하루 8시간, 1분에 250단어를 읽는 사람이라면 <b>${num(yrs(S.md))}년</b>쯤 걸려요.</p>`,
       r:`GPT-3 논문은 웹 글을 많이 걸러 썼고, 책과 위키백과처럼 질 좋은 글은 더 자주 읽혔다고 밝혔어요.`,
       scene:S=>{ const src=[part("globe","sw",-290,-150,{w:80,d:80,h:104}),part("booksO","sb",-290,0,{n:6,w:74,d:58,h:96}),part("monitor","sc",-290,150,{w:100,d:50,h:86,text:"{ }",fs:24})], pile=part("booksO","pile",60,0,{n:[4,7,10][S.md],w:120,d:96,h:[70,120,180][S.md],m:"acc"}), me=part("person","me",290,-20,{h:64,m:"sun"}), bk=part("bookO","bk",290,70,{w:70,d:50,h:26});
         return {B:[...src,pile,me,bk],W:src.map(b=>({...link(b,pile,{at:-130}),flow:go2(1.4,"sun",2)})),L:[above(src[0],"웹 글",{tone:"mute"}),above(src[1],"책·백과사전",{tone:"mute"}),under(src[2],"코드",{tone:"mute"}),above(pile,big(MD[S.md][1])+" 토큰",{tone:"sun"}),under(bk,`사람이면 ${num(yrs(S.md))}년`,{tone:"sun"})]}; }},
      {n:"겹친 글",k:"직접 해보기",h:"거의 같은 글은 하나만 남겨요",legend:"다섯 글로 실제 계산한 값이에요.",
       b:`<p>웹에는 같은 글이 여러 번 실려요. 세 글자 조각이 겹치는 비율(<b>자카드 유사도</b>)이 기준 이상이면 뒤의 글을 빼요.</p>`,
       c:S=>{ const c=cut(S.th); return ctl(range("빼는 기준","th",S.th,20,80,10,S.th+"%","느슨하게","빡빡하게"))+`<p>${DOC.map(([k,t],i)=>c.includes(i)?`<s>${k}. ${t}</s>`:`${k}. ${t}`).join("<br>")}</p><p>${!c.length?"기준이 높아서 숫자 하나만 다른 글도 남았어요.":c.length>1?"‘다’처럼 말만 조금 바꾼 글까지 뺐어요.":"‘나’는 숫자 하나만 달라서 뺐어요."}</p>`; },
       r:`같은 글을 여러 번 읽으면 외워서 그대로 뱉기 쉬워요. MinHash로 비슷한 글끼리 먼저 묶어요.`,
       scene:S=>{ const c=cut(S.th), g=part("gridO","jg",0,0,{w:240,d:240,h:30,v:J,num:1,dp:2}), B=[g];
         DOC.forEach(([k],i)=>{ B.push(part("tokO","rl"+i,-160,-96+i*48,{w:40,h:34,text:k,fs:17,m:c.includes(i)?"off":"white",st:c.includes(i)?"off":"ok"})); B.push(part("tokO","cl"+i,-96+i*48,-160,{w:40,h:34,text:k,fs:17,m:c.includes(i)?"off":"white",st:c.includes(i)?"off":"ok"})); });
         return {B,L:[under(g,`${S.th}% 이상 겹치면 빼요`,{tone:"sun",dy:150})],V:[[-200,-200,0],[200,200,0]]}; }},
      {n:"걸러 내기",k:"직접 해보기",h:"엄격하게 거르면 무엇을 잃을까요?",legend:"글 3,000개로 만든 모형으로 계산했어요.",
       b:`<p>글마다 점수를 매겨 기준보다 낮으면 버려요. 광고와 엉터리 글이 줄어요. 그런데 점수가 책 같은 글에 맞춰져 있으면 <b>말하듯 쓴 글</b>도 함께 빠져요.</p>`,
       c:S=>{ const k=keep(S.qt); return ctl(range("거르는 기준","qt",S.qt,0,80,5,S.qt+"점","모두 통과","엄격하게"))+`<p>${S.qt<20?"거의 다 통과해요. 광고도 그대로 남아요.":k.rate[1]<.35?`광고는 거의 사라졌지만, 말하듯 쓴 글도 <b>${pct(k.rate[1])}</b>만 남았어요. 모델이 그런 말투에 서툴러져요.`:`광고가 ${pct(k.ad)}로 줄었어요. 말하듯 쓴 글은 ${pct(k.rate[1])} 남았어요.`}</p>`; },
       r:`‘좋은 글’ 기준이 한 가지 글쓰기에 치우치면, 다른 말투와 지역의 글이 덜 남는다는 연구가 있어요. 그래서 거르는 정도를 조심해서 정해요.`,
       scene:S=>{ const k=keep(S.qt), sv=part("llm1Sieve","sv",-160,0,{n:S.qt>50?11:7}), D=[0,1,2].map(i=>part("doc","dk"+i,-340,(i-1)*110,{w:40,d:16,h:52,m:i===2?"bad":i?"sun":"white"})), B=[0,1,2].map(i=>part("bar","kb"+i,30+i*140,0,{w:66,d:66,h:Math.max(4,k.rate[i]*170),m:KM[i],grow:1}));
         return {B:[...D,sv,...B],W:[...D.map(d=>({...link(d,sv,{at:-260}),flow:go2(1.6,"sun",1)})),{...link(sv,B[0]),flow:go2(1.4,"green",2)}],L:[under(sv,`${S.qt}점 아래는 버려요`,{tone:"sun"}),...B.map((b,i)=>above(b,`${KIND[i]} ${pct(k.rate[i])}`,{tone:i===2?"bad":"mute"}))],V:[[340,0,180]]}; }},
      {n:"섞는 비율",k:"직접 해보기",h:"한국어를 얼마나 섞을까요?",legend:EX,
       b:`<p>읽을 양은 정해져 있어요(여기서는 1조 토큰). 가진 한국어 글은 400억 토큰이라고 해 봐요. 한국어를 몇 %로 섞을까요? 모자라면 <b>같은 글을 되풀이</b>해 읽어요.</p>`,
       c:S=>{ const e=ep(S); return ctl(range("한국어 비율","ko",S.ko,0,20,1,S.ko+"%","0%","20%"))+`<p>${S.ko<2?"한국어를 거의 안 읽어서 한국어 실력이 덜 자라요.":e<=4?`한국어 글을 <b>${num1(e)}번</b> 읽는 셈이에요. 그만큼 다른 언어의 글은 줄어요.`:`가진 글보다 많이 원해서 같은 글을 <b>${num1(e)}번</b>이나 되풀이해요. 효과가 점점 줄어요.`}</p>`; },
       r:`같은 글을 4번쯤까지 되풀이해 읽는 건 새 글과 큰 차이가 없지만, 그보다 많으면 효과가 빠르게 준다는 연구(2023)가 있어요. 코드와 수학 글의 비율도 이렇게 정해요.`,
       scene:S=>{ const e=ep(S), sc=part("scaleO","sc",-170,0,{l:"한",r:"그 밖",t:1-2*S.ko/100,fs:12}), R=seq(5,i=>part("booksO","rp"+i,60+i*62,0,{n:4,w:50,d:44,h:70,st:i<Math.ceil(e)?"ok":"off",delay:i*40}));
         return {B:[sc,...R],L:[under(sc,`한국어 ${S.ko}% · 그 밖 ${100-S.ko}%`,{tone:"mute"}),above(R[0],e>0?`${num1(e)}번 되풀이`:"안 읽어요",{tone:e>4?"bad":"sun"})]}; }},
      {n:"시험이 섞이면",k:"직접 해보기",h:"시험 문제를 미리 봤다면요?",legend:EX,
       b:`<p>시험 문제가 웹에 올라 있으면 학습 글에 섞여요(<b>오염</b>). 모델은 답을 외워 맞혀요. 진짜 실력은 60%, 본 문제는 95% 맞힌다고 해 봐요.</p>`,
       c:S=>ctl(range("학습 글에 섞인 문제","lk",S.lk,0,50,5,S.lk+"%","0%","50%")+picks("채점","ck",["그냥 채점","겹친 문제 빼고"],S.ck))+`<p>${S.ck?`섞인 문제를 빼고 남은 ${num(200*(1-S.lk/100))}문제로 재면 진짜 실력 <b>60%</b>가 보여요.`:S.lk?`잰 점수는 <b>${pct(score(S))}</b>. 실력보다 ${Math.round((score(S)-REAL)*100)}%p 높게 나와요.`:"섞인 문제가 없어서 점수가 곧 실력이에요."}</p>`,
       r:`GPT-3 논문은 시험 문제와 학습 글이 13단어 넘게 겹치는지 찾아봤어요. 새로 만든 시험으로 다시 재기도 해요.`,
       scene:S=>{ const n=Math.round(S.lk/10), D=seq(10,i=>part("doc","q"+i,-370+(i%5)*40,-60+Math.floor(i/5)*80,{w:34,d:14,h:46,m:i<n?(S.ck?"off":"bad"):"white"})), bot=part("botO","bot",-20,0,{mood:S.lk&&!S.ck?"think":"ok"}), a=part("bar","real",160,0,{w:64,d:64,h:REAL*200,m:"acc",grow:1}), b=part("bar","seen",280,0,{w:64,d:64,h:score(S)*200,m:score(S)>REAL+.01?"bad":"green",grow:1});
         return {B:[...D,bot,a,b],L:[under(D[7],"시험 200문제",{tone:"mute"}),under(bot,"모델",{tone:"mute"}),above(a,"진짜 실력 60%",{tone:"mute"}),under(b,`잰 점수 ${pct(score(S))}`,{tone:score(S)>REAL+.01?"bad":"ok"})]}; }},
      {n:"개인 정보",k:"직접 해보기",h:"전화번호와 메일 주소를 가려요",legend:"정해 둔 규칙으로 예시 글을 실제로 찾아 가린 결과예요.",
       b:`<p>웹 글에는 메일 주소, 전화번호 같은 <b>개인 정보</b>가 섞여 있어요. 모델이 외워 말할 수 있어서, 모을 때 규칙으로 가려요.</p>`,
       c:S=>ctl(picks("글","pv",["모은 그대로","규칙으로 가리기"],S.pv))+`<p class="sentence">${S.pv?masked():RAW}</p><p>${S.pv?`${found}개를 가렸어요. 하지만 글자로 쓴 번호는 <b>규칙이 놓쳤어요.</b>`:"이대로 배우면 모델이 번호를 외울 수도 있어요."}</p>`,
       r:`저작권 있는 글을 학습에 써도 되는지는 나라마다 법과 판결이 아직 정리되는 중이에요. robots.txt로 거절하면 따르겠다고 밝힌 곳이 많아요.`,
       scene:S=>{ const d=part("doc","pd",-250,0,{w:60,d:22,h:80}), l=part("lensO","pl",-40,0,{w:50,d:30,h:110,text:S.pv?String(found):"?"}), s=part("safe","ps",-40,140,{icon:"lock",st:S.pv?"ok":"off"}), b=part("botO","pb",220,0,{mood:S.pv?"ok":"bad"});
         return {B:[d,l,s,b],W:[{...link(d,l),flow:go2(1.4,"sun",2)},{...link(l,b),flow:go2(1.4,S.pv?"green":"bad",2)}],L:[under(d,"모은 글",{tone:"mute"}),under(s,S.pv?"가렸어요":"아직 그대로",{tone:S.pv?"ok":"bad"}),above(b,S.pv?"번호를 모름":"번호를 외울 수도",{tone:S.pv?"ok":"bad"})]}; }},
      {n:"만든 글",k:"직접 해보기",h:"모델이 쓴 글로 다시 배우면요?",legend:"낱말 30개, 한 세대에 글 300개로 실제 모의실험한 값이에요.",
       b:`<p>요즘 웹에는 AI가 쓴 글도 많아요. 모델이 쓴 글로 다음 모델을 가르치기를 되풀이해 볼게요. 막대는 낱말 30개가 나오는 비율이에요.</p>`,
       c:S=>{ const n=alive(S); return ctl(range("몇 세대째","g",S.g,0,10,1,S.g+"대","사람 글","10대")+picks("가르칠 글","mx",["만든 글만","사람 글 절반 섞기"],S.mx))+`<p>${!S.g?"사람이 쓴 글이에요. 드문 낱말도 조금씩 나와요.":S.mx?"사람 글이 받쳐 줘서 드문 낱말이 사라지지 않아요.":`낱말 <b>${NV-n}개</b>가 사라졌어요. 한 번 안 나온 낱말은 다음 모델이 다시 쓸 수 없어요.`}</p>`; },
       r:`모델이 만든 글로만 거듭 배우면 드문 내용부터 사라진다는 연구(2024)가 있어요. 그래서 사람이 쓴 글을 섞고, 만든 글인지 표시하려고 애써요.`,
       scene:S=>{ const p=gens(S.mx)[S.g], B=chart(p,{x:-260,sp:18,w:13,d:40,unit:170/Z0[0],id:"zv",lag:10,min:1,tone:i=>p[i]>0?(i<10?"acc":"sun"):"off"});
         return {B,L:[above(B[0],"흔한 낱말",{tone:"mute"}),above(B[NV-1],p[NV-1]>0?"드문 낱말":"사라졌어요",{tone:p[NV-1]>0?"mute":"bad",dy:-40})],V:[[0,0,180]]}; }}
    ]};
})();
