"use strict";
/* ═════════ 4장 전용 부품 (dl4로 시작, 최대 3개) ═════════ */
(()=>{
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const shade=(v,pal)=>{
    if(typeof v==="string") return v;
    const t=clamp(v,0,1);
    if(pal==="err"){ const r=Math.round(248-t*60), g=Math.round(244-t*178), b=Math.round(236-t*186); return `rgb(${r},${g},${b})`; }
    if(pal==="warm"){ const r=Math.round(248-t*18), g=Math.round(242-t*74), b=Math.round(228-t*162); return `rgb(${r},${g},${b})`; }
    if(pal==="gray"){ const c=Math.round(244-t*204); return `rgb(${c},${c},${c})`; }
    const r=Math.round(246-t*196), g=Math.round(244-t*156), b=Math.round(238-t*96); return `rgb(${r},${g},${b})`;
  };
  // 세워 둔 그림 액자: grid(배열), cols(한 변 칸 수), pal(색감), mask(가린 칸 배열)
  ART.dl4Pic=(w,d,h,o)=>{
    const m=mat(o,"navy"), n=o.cols||7, g=o.grid||[], mk=o.mask||[];
    let s=cube(0,0,0,w,d,h,m)+onF(w*.06,h*.06,w*.88,h*.88,d,"#f7f4ec");
    const cw=w*.84/n, ch=h*.84/n, x0=w*.08, z0=h*.08;
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){
      const idx=r*n+c, v=g[idx]??0, cx=x0+c*cw, cz=z0+(n-1-r)*ch;
      s+=onF(cx,cz,cw+.4,ch+.4,d,shade(v,o.pal));
      if(mk[idx]) s+=onF(cx,cz,cw+.4,ch+.4,d,"rgba(238,176,74,.72)");
    }
    if(o.st==="bad") s+=ico("x","F",w/2,d,h/2,Math.min(w,h)*.52,"#ff6b57",4);
    else if(o.st==="ok"){ const [a,b]=P(w*.9,d,h*.9); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" style="fill:${LED.ok}"/>`; }
    return s;
  };
  SIZE.dl4Pic=[98,22,98];

  // 신경망 층 판: nodes(뉴런 점 수), frozen(얼린 층 표시)
  ART.dl4Gate=(w,d,h,o)=>{
    const m=o.frozen?MAT.steel:mat(o,"acc"), cnt=clamp(o.nodes||4,1,6);
    let s=cube(0,0,0,w,d,h,m)+onR(d*.1,h*.08,d*.8,h*.84,w,o.frozen?"rgba(190,224,248,.42)":"rgba(255,255,255,.18)");
    for(let i=0;i<cnt;i++){
      const zz=h*(.18+.64*(cnt===1?.5:i/(cnt-1))), yy=d*.5, [a,b]=P(w,yy,zz);
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${Math.min(6.5,h/(cnt*2.6)).toFixed(1)}" style="fill:${o.frozen?"#dff1ff":"#fff"}"/>`;
    }
    if(o.frozen) s+=ico("lock","R",w,d*.5,h*.5,Math.min(d,h)*.42,"#24304a",2.6);
    else if(o.icon) s+=ico(o.icon,"R",w,d*.5,h*.5,Math.min(d,h)*.4,"#fff",2.4);
    return s;
  };
  SIZE.dl4Gate=[40,94,108];

  // 2차원 숫자 공간 판: clouds([[u,v,r,색]]), track([[u,v],...]), dots([[u,v,색,r]]), cur([u,v,색])
  ART.dl4Map=(w,d,h,o)=>{
    let s=cube(0,0,0,w,d,h,mat(o,"white"))+onT(8,8,w-16,d-16,h,"#f8fafc");
    const mx=u=>14+clamp(u,0,1)*(w-28), my=v=>14+clamp(v,0,1)*(d-28);
    for(let i=1;i<4;i++){
      const u=i/4;
      s+=line([[mx(u),my(0),h],[mx(u),my(1),h]],"rgba(120,136,160,.2)",1);
      s+=line([[mx(0),my(u),h],[mx(1),my(u),h]],"rgba(120,136,160,.2)",1);
    }
    for(const [u,v,r,c] of o.clouds||[]) s+=disc(mx(u),my(v),h,r,c,NOL);
    for(const seg of o.segs||[]) s+=line(seg.map(([u,v])=>[mx(u),my(v),h+.5]),"#4f56c9",2);
    if(o.track?.length>1) s+=line(o.track.map(([u,v])=>[mx(u),my(v),h+.5]),"#cf8a24",2.4);
    for(const [u,v,c,r] of o.dots||[]) s+=disc(mx(u),my(v),h+.8,r||6,c||"var(--acc)");
    if(o.cur){
      const [u,v,c]=o.cur, x=mx(u), y=my(v);
      s+=cyl(x,y,h,6,18,c==="bad"?MAT.bad:c==="green"?MAT.green:MAT.sun);
    }
    return s;
  };
  SIZE.dl4Map=[190,176,14];
})();

/* ═════════ 1. 줄였다가 되살리기 (AUTOENC) ═════════ */
const AUTOENC=(()=>{
  const N=7, NN=49;
  const PAT={
    하트:[".......",".##.##.","#######","#######",".#####.","..###..","...#..."],
    집:["...#...","..###..",".#####.","#######",".#####.",".#...#.",".#####."],
    별:["...#...","...#...",".#####.","..###..",".##.##.",".#...#.","......."],
    동그라미:["..###..",".#####.","##...##","##...##","##...##",".#####.","..###.."],
    네모:[".......",".#####.",".#...#.",".#...#.",".#...#.",".#####.","......."],
    번개:["....##.","...##..","..###..",".#####.","...##..","..##...",".###..."]
  };
  const img=nm=>PAT[nm].flatMap(r=>[...r].map(c=>c==="#"?1:0));
  const NAMES=["하트","집","별"], ALL=["하트","집","별","동그라미"];
  // 실제 2차원 DCT 압축과 복원 (지그재그 순서로 k개 계수만 남겨요)
  const COS=seq(N,u=>seq(N,x=>Math.cos((2*x+1)*u*Math.PI/(2*N))));
  const AU=u=>u?Math.sqrt(2/N):Math.sqrt(1/N);
  const ORDER=(()=>{ const a=[]; for(let u=0;u<N;u++) for(let v=0;v<N;v++) a.push([u,v]); return a.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1])||p[0]-q[0]); })();
  const dctRaw=a=>ORDER.map(([u,v])=>{
    let s=0; for(let r=0;r<N;r++) for(let c=0;c<N;c++) s+=a[r*N+c]*COS[u][r]*COS[v][c];
    return AU(u)*AU(v)*s;
  });
  const idct2=(coef,k)=>seq(NN,idx=>{
    const r=Math.floor(idx/N), c=idx%N; let s=0;
    for(let i=0;i<k;i++){ const [u,v]=ORDER[i]; s+=AU(u)*AU(v)*coef[i]*COS[u][r]*COS[v][c]; }
    return Math.max(0,Math.min(1,s));
  });
  const mse=(a,b)=>mean(a.map((v,i)=>(v-b[i])**2));
  const KS=[2,4,8,12,16,25,49];
  const IMGS=Object.fromEntries(Object.keys(PAT).map(k=>[k,img(k)]));
  const COEFS=Object.fromEntries(Object.keys(PAT).map(k=>[k,dctRaw(IMGS[k])]));
  const recon=(nm,k)=>idct2(COEFS[nm],k);

  // 정상 그림 직교 기저 (잡음 제거·이상 탐지 공통 계산)
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const makeBasis=names=>{
    const out=[];
    for(const nm of names){
      let w=[...IMGS[nm]];
      for(const u of out){ const d=dot(w,u); w=w.map((x,i)=>x-d*u[i]); }
      const n=Math.sqrt(dot(w,w))||1; out.push(w.map(x=>x/n));
    }
    return out;
  };
  const projB=(x,B)=>{
    const r=Array(NN).fill(0);
    for(const u of B){ const d=dot(x,u); for(let i=0;i<NN;i++) r[i]+=d*u[i]; }
    return r.map(v=>Math.max(0,Math.min(1,v)));
  };
  const BASIS4=makeBasis(ALL), BASIS3=makeBasis(["동그라미","네모","하트"]);
  // 잡음 섞기와 지우기 (4개 기저 좁은 길목에 투영해 무작위 잡음을 걸러요)
  const NOISE=(()=>{ const r=rng(41); return seq(NN,()=>r()*2-1); })();
  const noisy=lvl=>IMGS["하트"].map((v,i)=>Math.max(0,Math.min(1,v+NOISE[i]*(lvl/100)*.95)));
  const denoise=lvl=>projB(noisy(lvl),BASIS4);
  const proj=x=>projB(x,BASIS3);
  const ITEMS=[
    ["정상 동그라미",IMGS["동그라미"]],
    ["정상 네모",IMGS["네모"]],
    ["살짝 찌그러짐",IMGS["동그라미"].map((v,i)=>i===15||i===22?0:i===16?1:v)],
    ["완전히 다른 모양",IMGS["번개"]]
  ];
  const THR=0.08;

  // 잠재 공간 좌표와 VAE 샘플
  const POS={하트:[.2,.25],집:[.82,.22],별:[.24,.8],동그라미:[.78,.78]};
  const TO_LIST=["집","별","동그라미"];
  const mixImg=(toNm,t)=>idct2(COEFS["하트"].map((v,i)=>v*(1-t)+COEFS[toNm][i]*t),20);
  const SAMPLES=[[.5,.52],[.46,.32],[.62,.58],[.34,.66],[.54,.26]];
  const vaeImg=(u,v,isVae)=>{
    if(!isVae){
      const d=Math.min(...ALL.map(n=>Math.hypot(u-POS[n][0],v-POS[n][1])));
      if(d>.22){ const r=rng(Math.round(u*99+v*71)); return seq(NN,()=>r()*.9); }
    }
    const w=ALL.map(n=>Math.exp(-((u-POS[n][0])**2+(v-POS[n][1])**2)/.14)), s=w.reduce((a,b)=>a+b);
    const coef=seq(NN,i=>ALL.reduce((acc,n,j)=>acc+COEFS[n][i]*w[j]/s,0));
    return idct2(coef,20);
  };

  return {
    id:"autoencoder",title:"줄였다가 되살리기",sub:"그림을 작은 숫자 묶음으로 압축했다가 다시 복원하며 핵심을 배워요.",legend:SIM,
    key:"오토인코더 인코더 디코더 병목 잠재 공간 복원 오차 이상 탐지 VAE",
    init:()=>({step:0,ki:2,pic:0,ns:50,to:0,mix:50,item:0,vae:0,sp:0}),
    acts:{sample:S=>{ S.sp=(S.sp+1)%SAMPLES.length; }},
    goals:[["좁은 길목으로 줄여 되살리기",0],["복원 오차로 스스로 배우기",1],["잡음 지우는 연습",2],["숫자 공간 걸어 보기",3],["배운 적 없는 이상 찾기",4],["빈틈없이 채우는 VAE",5]],
    hud:S=>{
      const s=S.step, k=KS[S.ki];
      if(s===0) return [["원래 칸 수","49개",0],["중간 숫자",k+"개",1],["줄인 비율",num1(NN/k)+"배",1]];
      if(s===1){ const nm=NAMES[S.pic], e=mse(IMGS[nm],recon(nm,k)); return [["중간 숫자",k+"개",0],["복원 오차",e.toFixed(3),1]]; }
      if(s===2){ const e1=mse(IMGS["하트"],noisy(S.ns)), e2=mse(IMGS["하트"],denoise(S.ns)); return [["넣은 오차",e1.toFixed(3),0],["지운 뒤 오차",e2.toFixed(3),1]]; }
      if(s===3) return [["하트 비중",(100-S.mix)+"%",0],[TO_LIST[S.to]+" 비중",S.mix+"%",1]];
      if(s===4){ const x=ITEMS[S.item][1], e=mse(x,proj(x)); return [["복원 오차",e.toFixed(3),1],["판정",e>THR?"이상 발견!":"정상",1]]; }
      if(s===5) return [["공간 방식",S.vae?"VAE (구름)":"일반 AE",1],["뽑은 결과",S.vae?"자연스러움":"빈틈이라 깨짐",1]];
      return [["쓰임새","압축 · 생성 준비",1]];
    },
    steps:[
      {n:"좁은 길목",k:"직접 해보기",h:"좁은 구멍을 지나 되살려요",
       b:`<p>7×7 그림(49개 숫자)을 <b>좁은 길목</b>으로 줄였다가 다시 49개로 되살려요. 앞을 <b>인코더</b>, 뒤를 <b>디코더</b>, 둘을 합쳐 <b>오토인코더</b>라고 해요.</p>`,
       c:S=>{ const k=KS[S.ki], r=NN/k; return ctl(range("중간 숫자 수","ki",S.ki,0,6,1,k+"개","2개 (아주 좁음)","49개 (그대로)"))+`<p>49개를 <b>${k}개</b>로 줄여 ${num1(r)}배 압축했어요. ${k<=4?"너무 좁아서 윤곽만 흐릿하게 남아요.":k<=12?"핵심 모양이 살아나기 시작해요.":"거의 원본처럼 또렷하게 되살아나요."}</p>`; },
       r:`가운데를 좁히지 않으면 그림을 그대로 베껴 버려요. 좁혀야 꼭 필요한 특징만 추려 내요.`,
       scene:S=>{
         const k=KS[S.ki], ratio=Math.sqrt(k/NN);
         const p1=part("dl4Pic","orig",-275,0,{grid:IMGS["하트"]}), e1=part("dl4Gate","enc",-135,0,{nodes:5,h:112,d:96,m:"acc"});
         const mid=part("dl4Gate","mid",0,0,{nodes:Math.max(2,Math.round(2+ratio*3)),h:38+ratio*72,d:36+ratio*58,m:"sun"});
         const d1=part("dl4Gate","dec",135,0,{nodes:5,h:112,d:96,m:"acc"}), p2=part("dl4Pic","rec",275,0,{grid:recon("하트",k)});
         return {B:[p1,e1,mid,d1,p2],W:[{...link(p1,e1),flow:go2(1.5,"acc",1)},{...link(e1,mid),flow:go2(1.3,"sun",1)},{...link(mid,d1),flow:go2(1.3,"sun",1)},{...link(d1,p2),flow:go2(1.5,"acc",1)}],
           L:[under(p1,"원본 49칸"),above(e1,"인코더",{tone:"mute"}),above(mid,`중간 ${k}개`,{tone:"sun"}),under(d1,"디코더"),above(p2,"되살린 그림")]};
       }},
      {n:"오차 재기",k:"직접 해보기",h:"원본과 되살린 그림을 견줘요",
       b:`<p>정답표 없이 <b>원본과 되살린 그림의 차이</b>(복원 오차)가 줄어들도록 스스로 배워요.</p>`,
       c:S=>{ const nm=NAMES[S.pic], k=KS[S.ki], rec=recon(nm,k), e=mse(IMGS[nm],rec); return ctl(picks("그림","pic",NAMES,S.pic)+range("중간 숫자 수","ki",S.ki,0,6,1,k+"개","2개","49개"))+`<p>평균 제곱 오차 <b>${e.toFixed(3)}</b>. ${e<.02?"거의 빈틈없이 되살렸어요.":e<.08?"모서리가 조금 뭉개졌어요.":"빨간 칸이 많아 숫자가 더 필요해요."}</p>`; },
       r:`오른쪽이 빨갈수록 원본과 다른 칸이에요.`,
       scene:S=>{
         const nm=NAMES[S.pic], k=KS[S.ki], orig=IMGS[nm], rec=recon(nm,k), diff=orig.map((v,i)=>Math.abs(v-rec[i]));
         const p1=part("dl4Pic","o",-235,0,{grid:orig}), p2=part("dl4Pic","r",0,0,{grid:rec}), p3=part("dl4Pic","df",235,0,{grid:diff,pal:"err",m:mse(orig,rec)>.08?"bad":"navy"});
         return {B:[p1,p2,p3],W:[{...link(p1,p2),flow:go2(1.4,"sun",1)},{...link(p2,p3),arrow:1}],L:[under(p1,"원본"),above(p2,`복원 (${k}개)`),under(p3,`오차 ${mse(orig,rec).toFixed(3)}`,{tone:mse(orig,rec)>.08?"bad":"ok"})]};
       }},
      {n:"잡음 지우기",k:"직접 해보기",h:"지저분한 그림을 깨끗이 고쳐요",
       b:`<p>일부러 잡음을 섞어 넣고 깨끗한 원본을 되살리게 훈련해요. 좁은 길목을 지나며 <b>제멋대로 튄 잡음은 걸러져요.</b></p>`,
       c:S=>{ const e1=mse(IMGS["하트"],noisy(S.ns)), e2=mse(IMGS["하트"],denoise(S.ns)); return ctl(range("섞은 잡음 세기","ns",S.ns,0,100,10,S.ns+"%","깨끗함","거칠게"))+`<p>${S.ns===0?"잡음이 없어 원본과 거의 같아요.":`넣은 그림 오차 ${e1.toFixed(3)}가 <b>${e2.toFixed(3)}</b>로 줄었어요. 핵심 윤곽만 살아남았어요.`}</p>`; },
       r:`이런 방식을 잡음 제거 오토인코더라고 해요. 오래된 사진 복원이나 말소리 잡음 제거에 써요.`,
       scene:S=>{
         const p1=part("dl4Pic","ns",-240,0,{grid:noisy(S.ns)}), mid=part("dl4Gate","mid",0,0,{nodes:3,h:66,d:58,m:"sun"}), p2=part("dl4Pic","dn",240,0,{grid:denoise(S.ns),st:"ok"});
         return {B:[p1,mid,p2],W:[{...link(p1,mid),flow:go2(1.3,"bad",2)},{...link(mid,p2),flow:go2(1.3,"green",2)}],L:[under(p1,"잡음 섞인 그림"),above(mid,"좁은 길목 (4개)",{tone:"sun"}),under(p2,"잡음 지운 그림",{tone:"ok"})]};
       }},
      {n:"숫자 공간",k:"직접 해보기",h:"두 그림 사이를 걸어가 봐요",
       b:`<p>중간에 모인 숫자 묶음이 놓인 곳을 <b>잠재 공간</b>이라고 해요. 두 그림의 숫자 사이를 조금씩 섞어 디코더에 넣으면 모양이 부드럽게 바뀌어요.</p>`,
       c:S=>ctl(picks("목표 그림","to",TO_LIST,S.to)+GAP+range("섞는 위치","mix",S.mix,0,100,10,S.mix+"%","하트",TO_LIST[S.to]))+`<p>${S.mix===0?"출발점인 하트예요.":S.mix===100?`도착점인 ${TO_LIST[S.to]}이에요.`:"중간 숫자를 풀었더니 두 모양이 자연스럽게 섞였어요."}</p>`,
       scene:S=>{
         const tn=TO_LIST[S.to], t=S.mix/100, a=POS["하트"], b=POS[tn], cur=[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
         const dots=ALL.map(n=>[...POS[n],n==="하트"||n===tn?"var(--acc)":"#93a3b6",7]);
         const mp=part("dl4Map","mp",-150,0,{dots,track:[a,b],cur:[...cur,"sun"]}), pic=part("dl4Pic","mx",185,0,{grid:mixImg(tn,t),m:"sun"});
         return {B:[mp,pic],W:[{...link(mp,pic),flow:go2(1.4,"sun",2)}],L:[under(mp,"잠재 공간"),above(pic,S.mix===0?"하트":S.mix===100?tn:"중간 모양",{tone:"sun"})]};
       }},
      {n:"이상 찾기",k:"직접 해보기",h:"배운 적 없는 그림은 못 되살려요",
       b:`<p>정상 모양(동그라미·네모·하트)만 배운 오토인코더예요. <b>처음 보는 불량 모양</b>이 들어오면 잘 되살리지 못해 오차가 확 커져요.</p>`,
       c:S=>{ const [nm,x]=ITEMS[S.item], e=mse(x,proj(x)); return ctl(picks("검사할 물건","item",ITEMS.map(v=>v[0]),S.item))+`<p>복원 오차 <b>${e.toFixed(3)}</b> (기준 ${THR}). ${e>THR?"기준을 훌쩍 넘었어요. <b>이상 신호</b>를 울려요.":"정상 범위라 무사히 통과해요."}</p>`; },
       r:`공장 불량 검사나 카드 이상 거래 탐지처럼 ‘정상 자료는 많고 불량 자료는 드문’ 곳에 자주 써요.`,
       scene:S=>{
         const [,x]=ITEMS[S.item], r=proj(x), e=mse(x,r), bad=e>THR;
         const p1=part("dl4Pic","in",-260,0,{grid:x}), g=part("dl4Gate","ae",-80,0,{nodes:3,h:76,d:64,m:"acc"}), p2=part("dl4Pic","out",100,0,{grid:r,st:bad?"bad":"ok"}), b=part("bar","er",265,0,{w:54,d:54,h:8+Math.min(1,e/.3)*130,m:bad?"bad":"green",grow:1});
         return {B:[p1,g,p2,b],W:[{...link(p1,g),flow:go2(1.4,"acc",1)},{...link(g,p2),flow:go2(1.4,bad?"bad":"green",1)}],L:[under(p1,"입력"),above(g,"정상만 배움",{tone:"mute"}),under(p2,"되살린 결과"),above(b,bad?"이상!":"정상",{tone:bad?"bad":"ok"})],V:[[265,0,165]]};
       }},
      {n:"확률로 펴기",k:"직접 해보기",h:"빈틈없이 채워 두는 VAE",
       b:`<p>일반 공간엔 <b>빈틈</b>이 많아 아무 점을 뽑으면 깨져요. <b>VAE</b>는 확률 구름으로 퍼뜨려 빈틈을 줄여요.</p>`,
       c:S=>ctl(picks("잠재 공간 방식","vae",["일반 AE","확률로 펴기 (VAE)"],S.vae)+GAP+act("sample","다른 점 뽑기"))+`<p>${S.vae?"구름이 이어져 <b>어디를 뽑아도</b> 그럴듯한 모양이 나와요.":"점 사이 빈 곳에 걸려 깨진 그림이 나와요."}</p>`,
       r:`VAE는 복원 오차와 함께 구름을 가운데로 모으는 벌점을 줘요.`,
       scene:S=>{
         const [u,v]=SAMPLES[S.sp], clouds=S.vae?ALL.map(n=>[...POS[n],36,"rgba(79,86,201,.2)"]):[];
         const dots=ALL.map(n=>[...POS[n],"var(--acc)",6]);
         const mp=part("dl4Map","mp",-150,0,{clouds,dots,cur:[u,v,S.vae?"green":"bad"]}), pic=part("dl4Pic","sp",185,0,{grid:vaeImg(u,v,S.vae),st:S.vae?"ok":"bad"});
         return {B:[mp,pic],W:[{...link(mp,pic),flow:go2(1.4,S.vae?"green":"bad",2)}],L:[under(mp,S.vae?"부드럽게 이어진 공간":"빈틈이 큰 공간"),above(pic,S.vae?"새로 만든 모양":"깨진 그림",{tone:S.vae?"ok":"bad"})]};
       }},
      {n:"만드는 길",k:"개념",h:"줄이기에서 만들기로 이어져요",legend:EX,
       b:`<p>오토인코더로 그림을 작은 숫자 묶음으로 바꿀 줄 알게 되면, <b>디코더만 떼어 내</b> 새 그림을 만들거나 큰 그림을 작게 줄인 뒤 작업할 수 있어요.</p><p>다음 레슨에서 만날 GAN과 확산 모델도 이 아이디어를 발판 삼아 더 또렷한 그림을 그려요.</p>`,
       r:`요즘 널리 쓰이는 확산 모델도 먼저 오토인코더로 사진을 작게 줄인 뒤, 그 작은 공간에서 그림을 그려요.`,
       scene:()=>{
         const p1=part("dl4Pic","a",-270,0,{grid:IMGS["집"]}), e=part("dl4Gate","e",-135,0,{nodes:5,h:106,d:92,m:"acc"}), c=part("chip","z",0,0,{w:76,d:76,m:"sun",text:"숫자",fs:18}), d=part("dl4Gate","d",135,0,{nodes:5,h:106,d:92,m:"green"}), p2=part("dl4Pic","b",270,0,{grid:IMGS["별"],st:"ok"});
         return {B:[p1,e,c,d,p2],W:[{...link(p1,e),flow:go2(1.5,"acc",1)},{...link(e,c),flow:go2(1.4,"sun",1)},{...link(c,d),flow:go2(1.4,"green",1)},{...link(d,p2),flow:go2(1.5,"green",1)}],
           L:[under(p1,"큰 사진"),above(e,"줄이기",{tone:"mute"}),above(c,"작은 숫자 공간",{tone:"sun"}),under(d,"되살리기"),above(p2,"새 그림",{tone:"ok"})]};
       }}
    ]
  };
})();

/* ═════════ 2. 기존 KEEP["generate"]에 4단계 이어 붙이기 ═════════ */
{
  const sig=x=>1/(1+Math.exp(-x));
  const PATS={
    하트:[".......",".##.##.","#######","#######",".#####.","..###..","...#..."],
    십자:["..###..","..###..","#######","#######","#######","..###..","..###.."],
    액자:["#######","#.....#","#.....#","#.....#","#.....#","#.....#","#######"],
    세모:[".......","...#...","..###..","..###..",".#####.",".#####.","#######"]
  };
  const NM=Object.keys(PATS), X0=NM.map(n=>PATS[n].flatMap(r=>[...r].map(c=>c==="#"?1:-1)));
  const tiles=(id,n,m,fn,{x=0,y=0,p=24,delay=6}={})=>seq(n*m,k=>{ const r=Math.floor(k/m), c=k%m, t=fn(r,c); return {id:`${id}${r}_${c}`,x:x+c*p,y:y+r*p,z:0,w:p-2,d:p-2,grow:1,delay:(r+c)*delay,...t,tone:(t.tone||"")+" thin"}; });
  const sheet=(id,arr,x,y,p=24)=>tiles(id,7,7,(r,c)=>{ const v=arr[r*7+c]; return {h:4+Math.max(0,Math.min(1.4,(v+1)/2))*20,tone:v>0?"acc":""}; },{x,y,p});
  const LB=(x,y,text,id,tone="mute")=>({id,x,y,z:0,dy:26,text,tone});

  // 8단계: 만든 그림 고르는 기준 (또렷함 vs 다양함)
  const BLUR=k=>{ const r=rng(k*13+7); return X0[k].map(v=>v*.35+(r()*2-1)*.85); };
  const EV_SETS=[
    {name:"흐리지만 다양함",pics:[BLUR(0),BLUR(1),BLUR(2)],fid:42,div:92,msg:"모양은 여러 가지지만 모두 흐릿해서 진짜 같지 않아요."},
    {name:"선명하지만 똑같음",pics:[X0[0],X0[0],X0[0]],fid:96,div:18,msg:"하트 하나는 아주 또렷하지만, 매번 똑같은 그림만 내요."},
    {name:"선명하고 다양함",pics:[X0[0],X0[1],X0[3]],fid:94,div:95,msg:"하나하나 또렷하고 모양도 골고루 나와요. <b>둘 다 높아야</b> 좋은 모델이에요."}
  ];

  // 9단계: 감정사가 너무 강하면 (기울기 소실 계산)
  const D_SLOPE=[.5,.8,1.2,1.8,2.6,3.6,4.8,6.2,8,10];
  const dProb=(x,k)=>sig(D_SLOPE[k]*(x-5.5));
  const dHint=k=>{ const p=dProb(3,k); return D_SLOPE[k]*p*(1-p); };

  // 10단계: 모드 붕괴 (진짜 동전은 4g과 9g 두 봉우리)
  const REAL_H=[0,0,1,4,10,4,1,1,4,10,4,1,0];
  const MC_H=[
    {name:"모델 A",h:[0,0,1,4,9,4,2,1,4,9,4,2,0],ok:1,msg:"4g과 9g 두 봉우리를 모두 골고루 따라 했어요."},
    {name:"모델 B",h:[0,0,0,0,0,0,0,0,6,26,8,0,0],ok:0,msg:"<b>모드 붕괴!</b> 9g 하나만 찍어 내고 4g은 아예 잊어버렸어요."},
    {name:"모델 C",h:[3,3,3,3,4,3,4,3,3,4,3,2,2],ok:2,msg:"아직 덜 배워서 무게가 아무 데나 흩어져 있어요."}
  ];
  const cov=(h,lo,hi)=>h.slice(lo,hi+1).reduce((a,b)=>a+b,0)/40;

  // 11단계: 워터마크 표시 남기기와 상관 점수
  const WM_PAT=seq(49,i=>((Math.floor(i/7)+i%7)%2?1:-1));
  const wmImg=(on,blur)=>{
    const k=blur/100;
    return X0[0].map((v,i)=>{
      const base=v+(on?WM_PAT[i]*.18:0);
      const r=Math.floor(i/7), c=i%7;
      let nb=base, cnt=1;
      for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){ const nr=r+dr, nc=c+dc; if(nr>=0&&nr<7&&nc>=0&&nc<7){ nb+=X0[0][nr*7+nc]+(on?WM_PAT[nr*7+nc]*.18:0); cnt++; } }
      return base*(1-k)+(nb/cnt)*k;
    });
  };
  const wmScore=(on,blur)=>{
    const img=wmImg(on,blur), clean=wmImg(0,blur);
    const diff=img.map((v,i)=>v-clean[i]);
    const raw=diff.reduce((s,v,i)=>s+v*WM_PAT[i],0)/49;
    return Math.max(0,Math.min(1,Math.round(raw/.18*100)/100));
  };

  more(KEEP["generate"],{
    init:{ev:0,str:1,mc:0,wm:1,blur:0},
    goals:[["또렷함과 다양함 함께 보기",0],["감정사가 너무 강할 때",1],["같은 것만 만드는 모드 붕괴",2],["만든 그림에 표시 남기기",3]],
    steps:[
      {n:"고르는 기준",k:"직접 해보기",h:"잘 만든 그림은 두 가지가 필요해요",legend:EX,
       b:`<p>생성 모델은 정답이 하나가 아니에요. 그래서 <b>얼마나 진짜 같은지(또렷함)</b>와 <b>얼마나 골고루 나오는지(다양함)</b>를 함께 봐요.</p>`,
       c:S=>{ const e=EV_SETS[S.ev]; return ctl(picks("만든 결과 묶음","ev",EV_SETS.map(v=>v.name),S.ev))+`<p>${e.msg}</p>`; },
       r:`실제로는 진짜 사진 묶음과 만든 사진 묶음의 분포가 얼마나 비슷한지 재는 FID 같은 점수를 써요.`,
       hud:S=>{ const e=EV_SETS[S.ev]; return [["또렷함",e.fid+"점",1],["다양함",e.div+"점",1]]; },
       scene:S=>{
         const e=EV_SETS[S.ev];
         return {B:[...sheet("ea",e.pics[0],-305,-84,23),...sheet("eb",e.pics[1],-80,-84,23),...sheet("ec",e.pics[2],145,-84,23)],
           L:[LB(-224,90,"1번 그림","la"),LB(0,90,"2번 그림","lb"),LB(224,90,"3번 그림","lc"),{id:"sc",x:0,y:-110,z:0,dy:-16,text:`또렷함 ${e.fid} · 다양함 ${e.div}`,tone:S.ev===2?"ok":"sun"}]};
       }},
      {n:"너무 센 심판",k:"직접 해보기",h:"감정사가 너무 강하면 배우지 못해요",legend:"뒤쪽은 감정사의 진짜 판정 곡선, 앞 노란 기둥은 가짜 동전(3g) 자리예요.",
       b:`<p>감정사가 100% 완벽해지면 가짜 동전(3g) 주변이 <b>완전히 평평한 0%</b>가 돼요. 위조범은 어느 쪽으로 고쳐야 할지 힌트를 잃어요.</p>`,
       c:S=>{ const h=dHint(S.str); return ctl(range("감정사의 엄격함","str",S.str,0,9,1,(S.str+1)+"단계","적당함","완벽함"))+`<p>가짜 자리(3g)의 힌트 크기는 <b>${h.toFixed(4)}</b>예요. ${h>.05?"기울기가 살아 있어 무겁게 고칠 방향이 보여요.":h>.005?"힌트가 아주 약해졌어요. 배우는 속도가 느려져요.":"거의 0이라 위조범이 제자리에서 <b>멈춰 버려요.</b>"}</p>`; },
       r:`GAN 학습이 까다로운 큰 이유예요. 감정사와 위조범이 엇비슷한 실력으로 같이 크도록 조절해요.`,
       hud:S=>[["3g 판정",(dProb(3,S.str)*100).toFixed(2)+"%",0],["위조범 힌트",dHint(S.str).toFixed(4),1]],
       scene:S=>{
         const B=[];
         for(let i=0;i<13;i++){
           const x=-234+i*39, p=dProb(i,S.str);
           B.push({id:"da"+i,x,y:-80,z:0,w:33,d:40,h:4+p*110,tone:(i===3?"sun":p>=.5?"acc":"")+" thin",grow:1,delay:i*12});
           B.push({id:"dn"+i,x,y:25,z:0,w:33,d:30,h:4,top:String(i),ts:14,tone:"thin"});
         }
         B.push({id:"fk",x:-234+3*39,y:-15,z:0,w:33,d:30,h:34,tone:"sun thin"},{id:"rl",x:-234+8*39,y:-15,z:0,w:33,d:30,h:34,tone:"dark thin"});
         return {B,L:[{id:"fkl",x:-234+3*39+16,y:-15,z:34,dy:-30,text:"가짜 3g",tone:"sun"},{id:"rll",x:-234+8*39+16,y:-15,z:34,dy:-30,text:"진짜 8g",tone:"mute"},{id:"ht",x:0,y:80,z:0,dy:26,text:`힌트 ${dHint(S.str).toFixed(4)}`,tone:dHint(S.str)<.005?"bad":"ok"}]};
       }},
      {n:"같은 것만",k:"직접 해보기",h:"늘 같은 그림만 만드는 문제",legend:"진짜 동전은 4g과 9g 두 종류예요. 어느 모델이 한쪽만 만들었는지 찾아보세요.",
       b:`<p>진짜 자료에는 <b>4g과 9g 두 종류</b>가 반반 들어 있어요. 위조범이 감정사를 속이기 쉬운 한쪽만 계속 만드는 현상을 <b>모드 붕괴</b>라고 해요.</p>`,
       c:S=>{ const m=MC_H[S.mc]; return ctl(picks("어느 모델이 모드 붕괴일까요?","mc",MC_H.map(v=>v.name),S.mc))+`<p>${m.msg}</p>`; },
       r:`같은 얼굴만 계속 나오거나 옷 색깔이 한 가지로 굳는 문제가 바로 모드 붕괴예요.`,
       hud:S=>{ const h=MC_H[S.mc].h; return [["4g 쪽 비율",pct(cov(h,2,6)),1],["9g 쪽 비율",pct(cov(h,7,11)),1]]; },
       scene:S=>{
         const h=MC_H[S.mc].h, B=[];
         for(let i=0;i<13;i++){
           const x=-234+i*39;
           B.push({id:"ma"+i,x,y:-95,z:0,w:33,d:40,h:4+REAL_H[i]*6,tone:(REAL_H[i]?"acc":"")+" thin",grow:1,delay:i*15});
           B.push({id:"mb"+i,x,y:20,z:0,w:33,d:40,h:4+h[i]*4.2,tone:(h[i]?(S.mc===1?"bad":"sun"):"")+" thin",grow:1,delay:i*15+60});
           B.push({id:"mn"+i,x,y:78,z:0,w:33,d:30,h:4,top:String(i),ts:14,tone:"thin"});
         }
         return {B,L:[{id:"k1",x:-280,y:-75,z:0,dy:0,text:"진짜 (4g·9g)"},{id:"k2",x:-280,y:40,z:0,dy:0,text:MC_H[S.mc].name,tone:S.mc===1?"bad":"sun"},{id:"k3",x:20,y:108,z:0,dy:40,text:"무게(g)",tone:"mute"}]};
       }},
      {n:"표시 남기기",k:"직접 해보기",h:"AI가 만든 그림에 표시를 남겨요",legend:"눈에 잘 띄지 않는 미세 무늬가 숨어 있는지 감지기로 점수를 재요.",
       b:`<p>사람 눈엔 안 보이는 <b>워터마크</b>를 픽셀에 숨겨 AI가 만든 그림임을 표시해요.</p>`,
       c:S=>{ const sc=wmScore(S.wm,S.blur); return ctl(picks("표시 넣기","wm",["없음","표시 넣기"],S.wm)+range("그림 흐림","blur",S.blur,0,100,20,S.blur+"%","원본","많이 흐림"))+`<p>감지 점수 <b>${pct(sc)}</b>. ${!S.wm?"표시가 없어요.":sc>=.4?"흐림이 있어도 표시를 찾았어요.":"많이 흐려지면 표시가 약해져요."}</p>`; },
       r:`파일 출처 정보(C2PA 등)와 함께 쓰는 흐름이에요.`,
       hud:S=>{ const sc=wmScore(S.wm,S.blur); return [["감지 점수",pct(sc),1],["판정",sc>=.4?"AI 표시 확인":"찾지 못함",1]]; },
       scene:S=>{
         const sc=wmScore(S.wm,S.blur), ok=sc>=.4, img=wmImg(S.wm,S.blur);
         const b=part("bar","det",230,0,{w:64,d:64,h:8+sc*128,m:ok?"green":"steel",grow:1});
         return {B:[...sheet("wi",img,-290,-84,24),...sheet("wp",S.wm?WM_PAT:Array(49).fill(-1),-50,-84,22),b],
           L:[LB(-206,90,"만든 그림","w1"),LB(27,82,S.wm?"숨긴 무늬":"무늬 없음","w2"),above(b,`감지 ${pct(sc)}`,{tone:ok?"ok":"mute"})],V:[[230,0,165]]};
       }}
    ]
  });
}

/* ═════════ 3. 잡음을 걷어 내는 그림 (DIFFUSE) ═════════ */
const DIFFUSE=(()=>{
  const N=7, NN=49, T=20;
  const PAT={
    하트:[".......",".##.##.","#######","#######",".#####.","..###..","...#..."],
    집:["...#...","..###..",".#####.","#######",".#####.",".#...#.",".#####."],
    별:["...#...","...#...",".#####.","..###..",".##.##.",".#...#.","......."]
  };
  const img=nm=>PAT[nm].flatMap(r=>[...r].map(c=>c==="#"?1:0));
  const H0=img("하트"), G0=img("집"), S0=img("별");

  // 잡음 일정표: 선형 vs 코사인 (실제 alpha_bar 계산)
  const LIN=(()=>{ let a=1; const out=[1]; for(let t=1;t<=T;t++){ const b=.015+(t/T)*.22; a*=(1-b); out.push(a); } return out; })();
  const COS=seq(T+1,t=>Math.cos((t/T+.008)/1.008*Math.PI/2)**2);
  const abar=(sch,t)=>sch?COS[t]:LIN[t];
  const mixG=(base,sd,a)=>{ const r=rng(sd*73+11); return base.map(v=>{ const e=(r()*2-1)*.9; return Math.max(0,Math.min(1,Math.sqrt(a)*v+Math.sqrt(1-a)*(e*.5+.5))); }); };

  // 2단계: 잡음 맞히기 실제 계산
  const tryNoise=(t,sd)=>{
    const a=abar(1,t), r=rng(sd*53+5), eps=seq(NN,()=>r()*2-1);
    const xt=H0.map((v,i)=>Math.sqrt(a)*(v*2-1)+Math.sqrt(1-a)*eps[i]);
    const r2=rng(sd*19+t*7), errScale=.12+.22*(t/T);
    const pred=eps.map(v=>v+(r2()*2-1)*errScale);
    const e=mean(eps.map((v,i)=>(v-pred[i])**2));
    return {xt:xt.map(v=>(v+1)/2),eps:eps.map(v=>(v+1)/2),pred:pred.map(v=>(v+1)/2),mse:e};
  };

  // 3단계: 걸음 수 줄이기
  const STPS=[5,15,30,50,200];
  const stpErr=n=>Math.min(.42,1.5/Math.pow(n,1.08));
  const stpMs=n=>n*45;
  const stpGrid=(n,frac)=>{
    const rem=1-frac, noiseLvl=rem+(1-rem)*stpErr(n)*2.2;
    return mixG(H0,17,Math.max(0,1-noiseLvl));
  };

  // 4단계: 잠재 공간 크기 (512 -> 128 -> 64)
  const FACS=[1,4,8];

  // 5단계: CFG 안내 세기 (말 없는 평균 vs 말 있는 목표 외삽)
  const UNCOND=seq(NN,i=>(H0[i]+G0[i]+S0[i])/3);
  const cfgGrid=s=>seq(NN,i=>{
    const v=UNCOND[i]+(s/7)*(S0[i]-UNCOND[i]);
    return Math.max(0,Math.min(1,v));
  });
  const cfgSat=s=>s<=7?0:Math.min(100,Math.round((s-7)*12));

  // 6단계: 씨앗에 따른 결정적 변형
  const SEEDS=[101,202,303,404];
  const shiftGrid=(base,dx,dy)=>seq(NN,i=>{
    const r=Math.floor(i/N)-dy, c=i%N-dx;
    return r>=0&&r<N&&c>=0&&c<N?base[r*N+c]:0;
  });
  const seedVariant=(sdIdx,prIdx)=>{
    const base=prIdx?G0:H0, offs=[[0,0],[1,0],[-1,0],[0,-1]][sdIdx];
    const target=shiftGrid(base,offs[0],offs[1]);
    return {noise:mixG(target,SEEDS[sdIdx],.02),mid:mixG(target,SEEDS[sdIdx],.42),done:target};
  };

  // 7단계: 인페인팅 마스크
  const maskOf=k=>seq(NN,i=>{ const r=Math.floor(i/N), c=i%N; return k===0?r<3:k===1?(r>=2&&r<=4&&c>=2&&c<=4):c>=4; });
  const FILLS=[S0,H0,G0];
  const inpaint=(mk,fi)=>{ const m=maskOf(mk), f=FILLS[fi]; return G0.map((v,i)=>m[i]?f[i]:v); };

  return {
    id:"diffusion",title:"잡음을 걷어 내는 그림",sub:"잡음 일정표부터 작은 공간과 말의 세기까지, 확산 모델의 핵심 원리를 조절해 봐요.",legend:SIM,
    key:"확산 모델 잡음 일정표 잠재 확산 CFG 안내 강도 씨앗 인페인팅",
    init:()=>({step:0,sch:0,t:8,pt:10,nsd:1,stp:2,fac:2,cfg:7,sd:0,pr:0,mk:0,fi:0}),
    acts:{tryN:S=>{ S.nsd=S.nsd%9+1; }},
    goals:[["잡음 일정표로 남은 그림 재기",0],["그림 대신 잡음을 맞히는 까닭",1],["걸음 수와 속도 맞바꿈",2],["작은 공간에서 빠르게 그리기",3],["말을 따르는 세기(CFG)",4],["씨앗과 일부 다시 그리기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const a=abar(S.sch,S.t); return [["단계",`${S.t} / ${T}`,0],["남은 그림 몫",pct(a),1],["잡음 몫",pct(1-a),0]]; }
      if(s===1){ const q=tryNoise(S.pt,S.nsd); return [["연습 단계",S.pt+"단계",0],["잡음 오차",q.mse.toFixed(3),1]]; }
      if(s===2){ const n=STPS[S.stp]; return [["걸음 수",n+"번",1],["걸리는 시간",ms(stpMs(n)),0],["남은 흐림",pct(stpErr(n)),1]]; }
      if(s===3){ const f=FACS[S.fac], side=512/f; return [["그림 크기",`${side} × ${side}`,1],["칸 수",num(side*side)+"칸",1],["줄인 몫",f===1?"그대로":`${f*f}분의 1`,1]]; }
      if(s===4) return [["안내 세기",String(S.cfg),1],["색 뭉침(과장)",cfgSat(S.cfg)+"%",S.cfg>10?1:0]];
      if(s===5) return [["씨앗 번호",String(SEEDS[S.sd]),1],["시킨 말",S.pr?"집":"하트",0]];
      const m=maskOf(S.mk), ch=m.filter(Boolean).length; return [["유지한 칸",`${NN-ch} / ${NN}`,0],["다시 그린 칸",`${ch} / ${NN}`,1]];
    },
    steps:[
      {n:"잡음 일정표",k:"직접 해보기",h:"걸음마다 그림이 얼마나 남을까요?",
       b:`<p>잡음을 섞는 속도를 정한 표가 <b>잡음 일정표</b>예요. 곧게 줄이면 중반에 그림이 너무 빨리 사라져요. 부드러운 코사인 일정표는 끝까지 천천히 지워요.</p>`,
       c:S=>{ const a=abar(S.sch,S.t); return ctl(picks("일정표 모양","sch",["곧게 줄이기 (선형)","부드럽게 줄이기 (코사인)"],S.sch)+GAP+range("단계","t",S.t,0,T,1,`${S.t} / ${T}`,"원본","완전 잡음"))+`<p>${S.t}단계에 남은 그림 몫은 <b>${pct(a)}</b>예요. ${S.sch===0&&S.t>=10?"선형 일정표는 절반쯤에 이미 그림이 거의 사라졌어요.":S.sch===1&&S.t>=10&&S.t<18?"코사인 일정표는 후반까지 윤곽이 조금씩 남아 배우기 좋아요.":"슬라이더를 움직여 두 일정표의 차이를 보세요."}</p>`; },
       scene:S=>{
         const ts=[0,5,10,15,20], curIdx=Math.round(S.t/5);
         const pics=ts.map((tt,i)=>part("dl4Pic","p"+i,-280+i*140,-40,{w:84,h:84,d:18,grid:mixG(H0,3,abar(S.sch,tt)),m:i===curIdx?"sun":"navy"}));
         const bars=seq(11,i=>part("bar","b"+i,-250+i*50,95,{w:30,d:32,h:4+abar(S.sch,i*2)*72,m:i*2===Math.round(S.t/2)*2?"sun":"acc",grow:1}));
         return {B:[...pics,...bars],L:[...pics.map((p,i)=>(i%2?under:above)(p,`${ts[i]}단계 ${pct(abar(S.sch,ts[i]))}`,{tone:i===curIdx?"sun":"mute"}))]};
       }},
      {n:"잡음 맞히기",k:"직접 해보기",h:"그림 대신 잡음을 맞혀요",
       b:`<p>완성 그림을 한 번에 그리긴 어려워요. 대신 <b>방금 섞인 잡음만</b> 맞히게 하면 문제가 훨씬 쉬워져요.</p>`,
       c:S=>{ const q=tryNoise(S.pt,S.nsd); return ctl(range("연습 단계","pt",S.pt,1,T,1,S.pt+"단계","잡음 적음","잡음 많음")+act("tryN","새 잡음 뽑기"))+`<p>진짜와 맞힌 잡음의 오차 <b>${q.mse.toFixed(3)}</b>. 단계가 높을수록 가려진 곳이 많아져요.</p>`; },
       r:`학습할 때 무작위 단계 t를 뽑아 잡음 맞히기를 수억 번 되풀이해요.`,
       scene:S=>{
         const q=tryNoise(S.pt,S.nsd);
         const p1=part("dl4Pic","xt",-260,0,{grid:q.xt}), g=part("dl4Gate","un",-90,0,{nodes:5,h:106,d:86,m:"acc"}), p2=part("dl4Pic","pr",85,0,{grid:q.pred,pal:"gray"}), p3=part("dl4Pic","tr",260,0,{grid:q.eps,pal:"gray",m:"sun"});
         return {B:[p1,g,p2,p3],W:[{...link(p1,g),flow:go2(1.4,"acc",1)},{...link(g,p2),flow:go2(1.4,"sun",1)},{...link(p2,p3),tone:"mute"}],L:[under(p1,`망가진 그림 (${S.pt}단계)`),above(g,"잡음 예측기",{tone:"mute"}),under(p2,"맞힌 잡음"),above(p3,"진짜 잡음 (정답)",{tone:"sun"})]};
       }},
      {n:"걸음 수",k:"직접 해보기",h:"천 번 걷던 걸 몇십 번으로 줄여요",
       b:`<p>초기 확산 모델은 1,000번씩 걷어내서 아주 느렸어요. 똑똑한 보폭 계산을 쓰면 <b>20~50번</b>만 걸어도 또렷한 그림이 나와요.</p>`,
       c:S=>{ const n=STPS[S.stp]; return ctl(picks("걷어내는 걸음 수","stp",STPS.map(v=>v+"번"),S.stp))+`<p>걸리는 시간 <b>${ms(stpMs(n))}</b>. ${n<=5?"너무 성큼 뛰어서 그림이 뭉개져요.":n<=50?"속도와 또렷함의 균형이 좋아요.":"시간이 많이 늘었지만 화질 차이는 이제 아주 작아요."}</p>`; },
       r:`DDIM이나 DPM-Solver 같은 빠른 계산법을 써요. 요즘은 몇 걸음 만에 끝내는 증류 확산 모델도 나와요.`,
       scene:S=>{
         const n=STPS[S.stp], fr=[0,.35,.7,1];
         const row4=fr.map((f,i)=>part("dl4Pic","s"+i,-255+i*145,0,{w:86,h:86,d:18,grid:stpGrid(n,f),m:i===3?(n<=5?"bad":"sun"):"navy"}));
         const ck=part("clock","ck",295,0,{t:Math.min(.98,n/200),w:72,d:72,h:84,st:n>=200?"bad":"ok"});
         return {B:[...row4,ck],W:[link(row4[0],row4[1]),link(row4[1],row4[2]),{...link(row4[2],row4[3]),flow:go2(1.3,"sun",1)}],
           L:[under(row4[0],"시작 잡음"),above(row4[1],"중간 1",{tone:"mute"}),under(row4[2],"중간 2"),above(row4[3],`완성 (${n}걸음)`,{tone:n<=5?"bad":"sun"}),under(ck,ms(stpMs(n)))]};
       }},
      {n:"작은 공간",k:"직접 해보기",h:"큰 그림을 줄여서 빠르게 그려요",
       b:`<p>512×512 칸을 다 계산하면 무거워요. <b>오토인코더로 줄인 작은 공간</b>에서 걷어낸 뒤 마지막에 키워요.</p>`,
       c:S=>{ const f=FACS[S.fac], side=512/f; return ctl(picks("줄이는 배율","fac",["그대로","4배 줄임","8배 줄임"],S.fac))+`<p>${side}×${side} = <b>${num(side*side)}칸</b>. ${f===1?"원본 그대로라 계산이 64배 무거워요.":`가로세로를 ${f}분의 1로 줄이면 칸 수는 <b>${f*f}분의 1</b>이에요.`}</p>`; },
       r:`잠재 확산(Latent Diffusion)이라 해요. 스테이블 디퓨전이 이 덕분에 일반 PC에서도 돌아요.`,
       scene:S=>{
         const f=FACS[S.fac], side=512/f, sz=f===1?98:f===4?68:48;
         const p1=part("dl4Pic","big1",-275,0,{grid:G0}), e=part("dl4Gate","en",-145,0,{nodes:5,h:104,d:86,m:"acc"});
         const sm=part("dl4Pic","lat",0,0,{w:sz,h:sz,d:16,grid:G0,m:"sun"}), d=part("dl4Gate","de",145,0,{nodes:5,h:104,d:86,m:"green"}), p2=part("dl4Pic","big2",275,0,{grid:G0,st:"ok"});
         return {B:[p1,e,sm,d,p2],W:[{...link(p1,e),flow:go2(1.4,"acc",1)},{...link(e,sm),flow:go2(1.3,"sun",1)},{...link(sm,d),flow:go2(1.3,"green",1)},{...link(d,p2),flow:go2(1.4,"green",1)}],
           L:[under(p1,"512×512 (26만 칸)"),above(e,"줄이기",{tone:"mute"}),above(sm,`${side}×${side} (${f===1?"그대로":f*f+"분의 1"})`,{tone:"sun"}),under(d,"되살리기"),above(p2,"완성 512×512",{tone:"ok"})]};
       }},
      {n:"말 따르기",k:"직접 해보기",h:"시킨 말을 얼마나 세게 따를까요?",
       b:`<p>말 없이 추측한 방향과 <b>말을 보고 추측한 방향의 차이</b>를 몇 배로 키울지 정해요. 이 배율이 안내 세기(<b>CFG</b>)예요.</p>`,
       c:S=>ctl(range("안내 세기 (CFG)","cfg",S.cfg,1,15,1,String(S.cfg),"1 (자유롭게)","15 (아주 세게)"))+`<p>${S.cfg<=3?"말을 약하게 따라 별 모양이 흐릿해요.":S.cfg<=9?"말을 잘 따르면서도 자연스러워요.":"너무 세게 밀어서 경계가 <b>거칠고 부자연스럽게</b> 뭉쳐요."}</p>`,
       r:`보통 안내 세기 5~9 사이를 많이 써요. 높일수록 말은 잘 듣지만 다양한 구도가 줄어요.`,
       scene:S=>{
         const p1=part("dl4Pic","u",-250,0,{grid:UNCOND}), p2=part("dl4Pic","c",-70,0,{grid:S0}), p3=part("dl4Pic","o",115,0,{grid:cfgGrid(S.cfg),pal:S.cfg>10?"warm":"ink",m:S.cfg>10?"bad":"sun"});
         const b=part("bar","st",270,0,{w:54,d:54,h:10+S.cfg*9,m:S.cfg>10?"bad":S.cfg>=5?"green":"acc",grow:1});
         return {B:[p1,p2,p3,b],W:[link(p1,p2),{...link(p2,p3),flow:go2(1.3,S.cfg>10?"bad":"sun",2)}],
           L:[under(p1,"말 없이"),above(p2,"말: 별",{tone:"mute"}),under(p3,`결과 (세기 ${S.cfg})`,{tone:S.cfg>10?"bad":"sun"}),above(b,S.cfg>10?"과장됨":S.cfg>=5?"알맞음":"약함",{tone:S.cfg>10?"bad":S.cfg>=5?"ok":"mute"})],V:[[270,0,175]]};
       }},
      {n:"씨앗 값",k:"직접 해보기",h:"같은 씨앗이면 같은 그림이 나와요",
       b:`<p>시작 잡음은 <b>씨앗(seed)</b> 번호에서 나와요. 말과 설정이 같으면 같은 씨앗은 늘 똑같은 그림을 만들어요.</p>`,
       c:S=>ctl(picks("씨앗 번호","sd",SEEDS.map(String),S.sd)+picks("시킨 말","pr",["하트","집"],S.pr))+`<p>씨앗 <b>${SEEDS[S.sd]}</b>에서 시작한 ${S.pr?"집":"하트"}이에요. 씨앗을 고정하면 말만 고쳐 비슷한 구도를 뽑을 수 있어요.</p>`,
       scene:S=>{
         const v=seedVariant(S.sd,S.pr), c=part("chip","sd",-270,0,{w:76,d:76,m:"sun",text:String(SEEDS[S.sd]),fs:18});
         const p1=part("dl4Pic","n1",-95,0,{grid:v.noise}), p2=part("dl4Pic","n2",85,0,{grid:v.mid}), p3=part("dl4Pic","n3",265,0,{grid:v.done,m:"acc",st:"ok"});
         return {B:[c,p1,p2,p3],W:[{...link(c,p1),flow:go2(1.4,"sun",1)},{...link(p1,p2),flow:go2(1.4,"acc",1)},{...link(p2,p3),flow:go2(1.4,"green",1)}],
           L:[under(c,"씨앗 번호"),above(p1,"시작 잡음",{tone:"mute"}),under(p2,"걷어내는 중"),above(p3,S.pr?"완성: 집":"완성: 하트",{tone:"ok"})]};
       }},
      {n:"일부 고치기",k:"직접 해보기",h:"가린 부분만 새로 채워 넣어요",
       b:`<p><b>노랗게 가린 칸만</b> 잡음에서 새로 꺼내는 기술이 <b>인페인팅</b>이에요. 나머지 칸은 걸음마다 원본을 지켜요.</p>`,
       c:S=>{ const m=maskOf(S.mk), ch=m.filter(Boolean).length; return ctl(picks("가릴 곳","mk",["위쪽","가운데","오른쪽"],S.mk)+picks("채울 모양","fi",["별","하트","집"],S.fi))+`<p>49칸 중 <b>${ch}칸</b>만 새로 그리고 ${NN-ch}칸은 유지했어요. 불필요한 물건을 지우거나 바꿀 때 써요.</p>`; },
       scene:S=>{
         const m=maskOf(S.mk), p1=part("dl4Pic","src",-240,0,{grid:G0,mask:m}), g=part("dl4Gate","inp",0,0,{nodes:4,h:96,d:78,m:"sun"}), p2=part("dl4Pic","res",240,0,{grid:inpaint(S.mk,S.fi),st:"ok"});
         return {B:[p1,g,p2],W:[{...link(p1,g),flow:go2(1.4,"sun",2)},{...link(g,p2),flow:go2(1.4,"green",2)}],L:[under(p1,"원본 + 가린 칸"),above(g,"가린 곳만 걷기",{tone:"sun"}),under(p2,"일부 고친 그림",{tone:"ok"})]};
       }}
    ]
  };
})();

/* ═════════ 4. 남이 배운 걸 빌려 쓰기 (TRANSFER) ═════════ */
const TRANSFER=(()=>{
  const LAYERS=[
    {name:"1층: 선",p:100000},
    {name:"2층: 무늬",p:400000},
    {name:"3층: 부분",p:1500000},
    {name:"4층: 전체",p:3000000},
    {name:"끝층: 분류",p:20000}
  ];
  const TOTAL=LAYERS.reduce((s,l)=>s+l.p,0); // 5,020,000
  const trainable=frz=>LAYERS.slice(frz).reduce((s,l)=>s+l.p,0);
  const HEADS=[
    {name:"원래 (1,000종)",out:"1,000가지",m:"acc",nodes:6,desc:"수백만 장으로 미리 배운 원래 끝층이에요."},
    {name:"꽃 5종",out:"꽃 5가지",m:"sun",nodes:4,desc:"앞 4개 층은 두고, <b>꽃 5종 끝층</b>만 갈아 끼웠어요."},
    {name:"부품 검사",out:"정상 / 불량",m:"green",nodes:2,desc:"선·흠집을 아는 앞층 뒤에 <b>정상/불량 끝층</b>만 달았어요."}
  ];

  // 2단계: 자료 수별 정확도 곡선 (실제 지수 포화 계산)
  const DATA_N=[20,50,100,500,2000,10000];
  const accScratch=n=>Math.round(50+44*(1-Math.exp(-n/1600)));
  const accTrans=n=>Math.round(77+19*(1-Math.exp(-n/160)));

  // 3단계: 얼린 층 수 × 자료 양별 검증 정확도와 학습 시간
  const valAcc=(frz,bigData)=>bigData?[94,95,93,90,85][frz]:[64,73,83,89,88][frz];
  const trMin=(frz,bigData)=>Math.max(1,Math.round((bigData?28:4)*(trainable(frz)/TOTAL)+.8));

  // 5단계: 분야 거리
  const DOMS=[
    {name:"꽃·동물 사진",ov:86,head:89,full:93,rec:"끝층 1~2개만",grid:seq(49,i=>((i%7===3||Math.floor(i/7)===3)?1:0)),msg:"일상 사진과 아주 비슷해요. 끝층만 바꿔도 높은 점수가 나와요."},
    {name:"위성 지도",ov:54,head:71,full:88,rec:"뒤쪽 3개 층",grid:seq(49,i=>((i%7+Math.floor(i/7))%3===0?1:.2)),msg:"위에서 내려다본 모양이라 다릅니다. 중간 층까지 풀어 함께 고쳐요."},
    {name:"병원 X선 사진",ov:26,head:61,full:86,rec:"거의 모든 층",grid:seq(49,i=>(Math.abs(i%7-3)<2&&i>6&&i<42?.9:.15)),msg:"흑백 촬영이라 차이가 커요. 깊게 다시 가르치고, 결과는 <b>의사가 꼭 함께 확인해요.</b>"}
  ];

  // 6단계: 증류 (선생님 vs 학생)
  const SOFT=[["고양이",82],["여우",15],["자동차",3]], HARD=[["고양이",100],["여우",0],["자동차",0]];

  // 7단계: 임베딩 비슷한 사진 찾기
  const GAL=[
    {nm:"빨간 사과",u:.18,v:.22,c:"#e05a47"},
    {nm:"초록 사과",u:.28,v:.26,c:"#55a66d"},
    {nm:"노란 버스",u:.78,v:.24,c:"#eeb04a"},
    {nm:"빨간 트럭",u:.82,v:.36,c:"#d96b43"},
    {nm:"하얀 강아지",u:.24,v:.8,c:"#4f56c9"},
    {nm:"갈색 고양이",u:.36,v:.76,c:"#8e72c9"}
  ];
  const QUERIES=[
    {nm:"빨간 사과",u:.21,v:.24,grid:seq(49,i=>Math.hypot(i%7-3,Math.floor(i/7)-3.3)<2.3?1:0)},
    {nm:"노란 버스",u:.8,v:.28,grid:seq(49,i=>Math.floor(i/7)>=2&&Math.floor(i/7)<=5&&i%7>=1&&i%7<=5?1:0)},
    {nm:"하얀 강아지",u:.28,v:.79,grid:seq(49,i=>(Math.floor(i/7)>=2&&Math.floor(i/7)<=5&&i%7>=2&&i%7<=4)||(Math.floor(i/7)===1&&(i%7===1||i%7===5))?1:0)}
  ];
  const nearest=q=>GAL.map((g,i)=>({...g,i,d:Math.hypot(g.u-q.u,g.v-q.v)})).sort((a,b)=>a.d-b.d);

  return {
    id:"transfer",title:"남이 배운 걸 빌려 쓰기",sub:"이미 수많은 사진으로 배운 모델을 가져와, 내 문제에 맞게 조금만 다시 가르쳐요.",legend:SIM,
    key:"전이 학습 파인튜닝 미세 조정 동결 파라미터 증류 임베딩 특징 추출",
    init:()=>({step:0,head:1,dn:2,frz:3,amt:0,dom:0,dst:1,qry:0}),
    goals:[["앞층은 두고 끝층만 바꾸기",0],["적은 자료로 빨리 배우기",1],["얼려 둘 층과 숫자 수 계산",3],["분야 차이와 지식 증류",5],["뽑은 특징으로 비슷한 사진 찾기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["재사용한 층","4 / 5층 (80%)",0],["바꾼 끝층",HEADS[S.head].out,1]];
      if(s===1){ const n=DATA_N[S.dn]; return [["처음부터",accScratch(n)+"%",0],["빌려 쓰기",accTrans(n)+"%",1]]; }
      if(s===2) return [["검증 정확도",valAcc(S.frz,S.amt)+"%",1],["예상 시간",trMin(S.frz,S.amt)+"분",0]];
      if(s===3){ const t=trainable(S.frz); return [["새로 배울 숫자",big(t)+"개",1],["전체 중 비율",pct(t/TOTAL),1]]; }
      if(s===4){ const d=DOMS[S.dom]; return [["특징 겹침",d.ov+"%",0],["깊이 조정 정확도",d.full+"%",1]]; }
      if(s===5) return [["학생 크기","20분의 1",0],["학생 정확도",S.dst?"92%":"86%",1]];
      const top=nearest(QUERIES[S.qry])[0]; return [["가장 비슷한 사진",top.nm,1],["거리",top.d.toFixed(2),0]];
    },
    steps:[
      {n:"끝만 바꾸기",k:"직접 해보기",h:"눈은 그대로, 마지막 판단만 바꿔요",
       b:`<p>이미 선과 모양을 배운 <b>앞층은 두고 마지막 분류 층만</b> 갈아 끼우는 게 <b>전이 학습</b>이에요.</p>`,
       c:S=>ctl(picks("마지막 층 고르기","head",HEADS.map(h=>h.name),S.head))+`<p>${HEADS[S.head].desc}</p>`,
       r:`공개된 사전 학습 모델을 가져다 쓰는 것이 요즘 딥러닝의 기본 출발점이에요.`,
       scene:S=>{
         const h=HEADS[S.head];
         const gs=seq(4,i=>part("dl4Gate","l"+i,-250+i*125,0,{nodes:5-Math.floor(i/2),h:108-i*6,d:92-i*6,frozen:1}));
         const last=part("dl4Gate","head",260,S.head===0?0:-18,{nodes:h.nodes,h:90,d:78,m:h.m,z:S.head===0?0:16});
         return {B:[...gs,last],W:[link(gs[0],gs[1]),link(gs[1],gs[2]),link(gs[2],gs[3]),{...link(gs[3],last),flow:go2(1.2,h.m==="green"?"green":"sun",2)}],
           L:[under(gs[0],"1층 선"),above(gs[1],"2층 무늬",{tone:"mute"}),under(gs[2],"3층 부분"),above(gs[3],"4층 전체",{tone:"mute"}),above(last,h.out,{tone:"sun"})]};
       }},
      {n:"적은 자료",k:"직접 해보기",h:"사진이 100장뿐이어도 잘 배워요",
       b:`<p>같은 자료로 <b>처음부터 배운 모델</b>과 <b>빌려 쓴 모델</b>을 견줘 봤어요. 사진 수를 바꿔 가며 차이를 보세요.</p>`,
       c:S=>{ const n=DATA_N[S.dn], a1=accScratch(n), a2=accTrans(n); return ctl(range("가진 사진 수","dn",S.dn,0,5,1,num(n)+"장","20장","10,000장"))+`<p>처음부터 ${a1}%, 빌려 쓰기 <b>${a2}%</b> (${a2-a1}%p 차이). ${n<=100?"자료가 적을수록 빌려 쓰기의 효과가 아주 커요.":n<=2000?"자료가 늘며 격차가 조금씩 좁혀져요.":"자료가 아주 많으면 처음부터 배워도 따라잡지만 시간은 훨씬 더 걸려요."}</p>`; },
       scene:S=>{
         const B=[], L=[];
         DATA_N.forEach((n,i)=>{
           const x=-225+i*90, on=i===S.dn;
           const b1=part("bar","sc"+i,x,-45,{w:36,d:40,h:accScratch(n)*1.5,m:on?"bad":"steel",grow:1,delay:i*25});
           const b2=part("bar","tr"+i,x,45,{w:36,d:40,h:accTrans(n)*1.5,m:on?"sun":"acc",grow:1,delay:i*25+60});
           B.push(b1,b2);
           if(on) L.push(above(b1,`처음부터 ${accScratch(n)}%`,{tone:"bad"}),under(b2,`${num(n)}장 · 빌려 쓰기 ${accTrans(n)}%`,{tone:"sun"}));
         });
         return {B,L,V:[[0,0,175]]};
       }},
      {n:"얼려 두기",k:"직접 해보기",h:"어디까지 얼리고 어디부터 고칠까요?",
       b:`<p>앞층 숫자를 못 바뀌게 잠그는 게 <b>동결(얼리기)</b>이에요. 자료가 적을 때 다 풀면 과적합이 생겨요.</p>`,
       c:S=>ctl(range("얼려 둘 층 수","frz",S.frz,0,4,1,S.frz+"개 얼림","모두 고치기","끝층만")+picks("내 자료 양","amt",["적음 (100장)","많음 (5,000장)"],S.amt))+`<p>검증 <b>${valAcc(S.frz,S.amt)}%</b>, 약 ${trMin(S.frz,S.amt)}분. ${!S.amt&&S.frz<2?"자료가 적어 과적합이 생겼어요.":S.amt&&S.frz>=3?"자료가 많으니 뒤층을 더 풀어 보세요.":"자료 양에 잘 맞아요."}</p>`,
       r:`풀어 다시 맞추는 미세 조정(파인튜닝) 때는 학습률을 작게 둬요.`,
       scene:S=>{
         const gs=LAYERS.map((l,i)=>part("dl4Gate","f"+i,-260+i*130,0,{nodes:5-Math.floor(i/2),h:104-i*5,d:86-i*4,frozen:i<S.frz?1:0,m:i<S.frz?"steel":"sun"}));
         return {B:gs,W:seq(4,i=>({...link(gs[i],gs[i+1]),flow:i+1>=S.frz?go2(1.3,"sun",1):null})),
           L:gs.map((g,i)=>(i%2?under:above)(g,`${LAYERS[i].name.split(":")[0]} ${i<S.frz?"얼림":"학습"}`,{tone:i<S.frz?"mute":"sun"}))};
       }},
      {n:"숫자 세기",k:"직접 해보기",h:"고치는 숫자가 몇 분의 1로 줄어요",
       b:`<p>전체 <b>502만 개</b> 숫자 중 얼린 층은 계산을 건너뛰어요. 슬라이더를 옮겨 새로 배울 숫자가 얼마나 줄어드는지 보세요.</p>`,
       c:S=>{ const t=trainable(S.frz), fr=TOTAL-t; return ctl(range("얼려 둘 층 수","frz",S.frz,0,4,1,S.frz+"개 층 얼림","모두 학습","끝층만 학습"))+table(["구분","숫자 수","비율"],[["얼린 숫자",big(fr)+"개",pct(fr/TOTAL)],["<b>새로 배울 숫자</b>",`<b>${big(t)}개</b>`,`<b>${pct(t/TOTAL)}</b>`]]); },
       r:`끝층만 학습하면 고치는 숫자가 0.4%뿐이라, 노트북에서도 몇 분 만에 학습이 끝나요.`,
       scene:S=>{
         const t=trainable(S.frz), fr=TOTAL-t;
         const gs=LAYERS.map((l,i)=>part("dl4Gate","p"+i,-275+i*90,0,{w:32,nodes:4,h:40+Math.log10(l.p/1e4)*36,d:70,frozen:i<S.frz?1:0,m:i<S.frz?"steel":"sun"}));
         const b1=part("bar","bf",195,-50,{w:58,d:50,h:6+(fr/TOTAL)*135,m:"steel",grow:1}), b2=part("bar","bt",290,45,{w:58,d:50,h:6+(t/TOTAL)*135,m:"sun",grow:1});
         return {B:[...gs,b1,b2],L:[above(b1,`얼림 ${big(fr)}`,{tone:"mute"}),under(b2,`학습 ${big(t)}`,{tone:"sun"})],V:[[290,45,165]]};
       }},
      {n:"분야가 멀면",k:"직접 해보기",h:"일상 사진 눈이 늘 통하진 않아요",
       b:`<p>빌려 온 모델이 배운 분야와 내 문제가 <b>가까울수록</b> 앞층이 잘 통해요. 분야가 멀어지면 더 많은 층을 풀어 다시 배워야 해요.</p>`,
       c:S=>{ const d=DOMS[S.dom]; return ctl(picks("내 분야 고르기","dom",DOMS.map(v=>v.name),S.dom))+`<p>${d.msg} 추천 조정 범위: <b>${d.rec}</b>.</p>`; },
       scene:S=>{
         const d=DOMS[S.dom], p1=part("dl4Pic","src",-255,0,{grid:QUERIES[0].grid}), p2=part("dl4Pic","dst",-40+S.dom*45,0,{grid:d.grid,pal:S.dom===2?"gray":"ink",m:S.dom===2?"violet":"acc"});
         const b1=part("bar","bh",210,-55,{w:50,d:46,h:d.head*1.4,m:"steel",grow:1}), b2=part("bar","bf",285,55,{w:50,d:46,h:d.full*1.4,m:"green",grow:1});
         return {B:[p1,p2,b1,b2],W:[{...link(p1,p2),tone:S.dom===2?"cut":"road",flow:go2(1.4+S.dom*.7,"sun",1)}],
           L:[under(p1,"일상 사진"),under(p2,d.name),above(b1,`끝층만 ${d.head}%`,{tone:"mute"}),above(b2,`깊이 조정 ${d.full}%`,{tone:"ok"})],V:[[285,55,160]]};
       }},
      {n:"학생 모델",k:"직접 해보기",h:"큰 선생님이 작은 학생을 가르쳐요",legend:EX,
       b:`<p>큰 <b>선생님</b>이 낸 부드러운 확률을 가벼운 <b>학생</b>이 따라 배우는 걸 <b>증류</b>라고 해요.</p>`,
       c:S=>ctl(picks("학생 학습 방식","dst",["정답표만","증류 (선생님 따라)"],S.dst))+`<p>${S.dst?"“고양이 82%, 여우 15%” 힌트까지 배워 92%가 됐어요. 크기는 20분의 1이에요.":"정답(100%)만 외우다 보니 작은 모델이 86%에서 멈췄어요."}</p>`,
       r:`증류의 자세한 과정은 llm 앱 ‘크기 키우기(scaling)’에서 이어서 다뤄요.`,
       scene:S=>{
         const t=part("server","tc",-260,0,{w:92,d:80,h:132,m:"acc"}), st=part("phone","st",-55,0,{icon:"star",m:"sun"});
         const vals=S.dst?SOFT:HARD, bs=vals.map(([nm,v],i)=>part("bar","pb"+i,150+i*85,0,{w:46,d:46,h:6+v*1.2,m:i===0?"green":v?"sun":"steel",grow:1}));
         return {B:[t,st,...bs],W:[{...link(t,st),flow:go2(1.3,S.dst?"green":"sun",2)}],
           L:[under(t,"선생님 (1억 개)"),above(st,S.dst?"학생 92%":"학생 86%",{tone:S.dst?"ok":"sun"}),under(st,"500만 개"),...bs.map((b,i)=>(i===2?under:above)(b,`${vals[i][0]} ${vals[i][1]}%`,{tone:i===0?"ok":"mute"}))]};
       }},
      {n:"비슷한 사진",k:"직접 해보기",h:"마지막 층을 떼면 특징 뽑는 기계예요",
       b:`<p>끝층을 떼면 앞층이 사진 특징을 <b>숫자 묶음(임베딩)</b>으로 내요. 거리가 가까운 사진을 찾으면 사진 검색이 돼요.</p>`,
       c:S=>{ const q=QUERIES[S.qry], ns=nearest(q); return ctl(picks("찾을 사진","qry",QUERIES.map(v=>v.nm),S.qry))+`<p>가장 가까운 사진은 <b>${ns[0].nm}</b>(${ns[0].d.toFixed(2)}), 다음은 <b>${ns[1].nm}</b>(${ns[1].d.toFixed(2)})예요.</p>`; },
       r:`상품 추천, 중복 사진 찾기, 얼굴 묶기에 이 거리 계산을 써요.`,
       scene:S=>{
         const q=QUERIES[S.qry], ns=nearest(q), top2=ns.slice(0,2);
         const p=part("dl4Pic","qr",-260,0,{grid:q.grid,m:"sun"}), g=part("dl4Gate","fe",-110,0,{nodes:4,h:96,d:76,frozen:1});
         const mp=part("dl4Map","em",140,0,{dots:GAL.map(v=>[v.u,v.v,v.c,7]),segs:top2.map(v=>[[q.u,q.v],[v.u,v.v]]),cur:[q.u,q.v,"sun"]});
         return {B:[p,g,mp],W:[{...link(p,g),flow:go2(1.3,"sun",1)},{...link(g,mp),flow:go2(1.3,"acc",1)}],
           L:[under(p,q.nm),above(g,"특징 뽑기",{tone:"mute"}),above(mp,`가까움: ${top2[0].nm}, ${top2[1].nm}`,{tone:"ok"}),under(mp,"특징 공간")]};
       }}
    ]
  };
})();

/* ═════════ 5. 믿고 쓰기 (TRUST) ═════════ */
const TRUST=(()=>{
  const N=7, NN=49;
  // 1단계: 낮->밤 도로 사진 & 분포 변화
  const ROAD=seq(NN,i=>{ const r=Math.floor(i/N), c=i%N; if(r<2) return .18; if(c===3&&r%2===0) return .95; return r>=2&&c>=1&&c<=5?.55:.3; });
  const darkRoad=d=>ROAD.map(v=>Math.max(.04,v*(1-d/100*.78)));
  const shiftAcc=d=>Math.round(95-34*Math.pow(d/100,1.35));

  // 2단계: 200개 예측으로 실제 보정(확신 구간별 정답률 & ECE) 계산
  const CAL_DATA=(()=>{
    const r=rng(2026), out=[];
    for(let i=0;i<200;i++){
      const z=(r()*2.4+.15), trueP=1/(1+Math.exp(-z)), ok=r()<trueP?1:0;
      out.push({z:z*2.2,ok}); // 과신 모델: 로짓이 2.2배 부풀려짐
    }
    return out;
  })();
  const calStats=memo(t10=>{
    const T=t10/10, bins=seq(5,()=>({n:0,ok:0,cf:0}));
    for(const d of CAL_DATA){
      const p=1/(1+Math.exp(-d.z/T));
      const bi=Math.min(4,Math.floor((p-.5)/.1));
      bins[bi].n++; bins[bi].ok+=d.ok; bins[bi].cf+=p;
    }
    let ece=0;
    const rows=bins.map((b,i)=>{
      const conf=b.n?b.cf/b.n:.55+i*.1, acc=b.n?b.ok/b.n:conf;
      ece+=(b.n/CAL_DATA.length)*Math.abs(acc-conf);
      return {label:`${50+i*10}~${60+i*10}%`,conf,acc,n:b.n};
    });
    return {rows,ece};
  });

  // 3단계: 배경 지름길 (눈밭 위 늑대 vs 가린 배경 vs 잔디 위 늑대)
  const ANIMAL=(bgKind)=>seq(NN,i=>{
    const r=Math.floor(i/N), c=i%N;
    const isDog=(r>=2&&r<=5&&c>=2&&c<=4)||(r===1&&(c===2||c===4));
    if(isDog) return "#4a5368";
    return bgKind===0?"#eef4fb":bgKind===1?"#9ca3af":"#55a66d";
  });
  const BG_RES=[
    {nm:"눈밭 위 늑대",wolf:94,dog:6,msg:"늑대라고 맞혔어요. 하지만 정말 동물을 보고 맞힌 걸까요?"},
    {nm:"배경 가리기",wolf:56,dog:44,msg:"배경을 가리자 <b>확신이 뚝 떨어졌어요.</b> 눈밭에 크게 기대고 있었네요."},
    {nm:"잔디 위 늑대",wolf:22,dog:78,msg:"같은 늑대인데 잔디로 옮기자 <b>강아지</b>라고 틀려요. 배경을 외운 지름길이에요."}
  ];

  // 4단계: 눈에 안 보이는 잡음 방어 (만드는 법 X, 현상과 방어만)
  const SIGN=seq(NN,i=>{ const r=Math.floor(i/N), c=i%N, d=Math.abs(r-3)+Math.abs(c-3); if(d<=3) return (r===3&&c>=2&&c<=4)?"#ffffff":"#cf4436"; return "#dfe6ee"; });
  const SIGN_P=SIGN.map((c,i)=>c==="#cf4436"&&(i%3===0)?"#d14738":c);

  // 5단계: 무리별 정확도 (A 무리 vs B 무리)
  const grpAcc=pB=>{
    const accA=Math.round(95-(pB-10)*.08);
    const accB=Math.round(64+29*(1-Math.exp(-(pB-10)/18)));
    const overall=Math.round(.85*accA+.15*accB);
    return {accA,accB,overall,gap:Math.abs(accA-accB)};
  };

  // 6단계: 확신이 낮으면 사람에게 넘기기 (200개 실제 계산)
  const DEF_DATA=(()=>{
    const r=rng(88), out=[];
    for(let i=0;i<200;i++){
      const conf=.52+r()*.47, trueP=Math.min(.99,Math.max(.45,conf-.03+(r()-.5)*.06));
      out.push({conf,ok:r()<trueP?1:0});
    }
    return out;
  })();
  const deferStats=memo(thr=>{
    const auto=DEF_DATA.filter(d=>d.conf*100>=thr);
    const autoPct=auto.length/DEF_DATA.length, humanPct=1-autoPct;
    const autoAcc=auto.length?auto.filter(d=>d.ok).length/auto.length:1;
    return {autoPct,humanPct,autoAcc,autoN:auto.length,humanN:DEF_DATA.length-auto.length};
  });

  const DAY_DOTS=seq(12,i=>{ const r=rng(i+3); return [.18+r()*.28,.2+r()*.55,"var(--acc)",6]; });

  return {
    id:"trust",title:"믿고 쓰기",sub:"시험 점수가 높아도 실제 현장에서는 흔들릴 수 있어요. 믿을 수 있게 점검해요.",legend:SIM,
    key:"분포 변화 OOD 보정 캘리브레이션 지름길 편향 공정성 사람 확인 점검표",
    init:()=>({step:0,dark:0,temp:10,bg:0,def:0,pert:1,grp:10,thr:75}),
    goals:[["처음 보는 환경의 위험",0],["확신과 정답률 맞추기(보정)",1],["배경에 속는 지름길 찾기",2],["보이지 않는 잡음 막기",3],["무리별 정확도 점검",4],["자신 없을 땐 사람에게",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["어두움",S.dark+"%",0],["예상 정확도",shiftAcc(S.dark)+"%",1]];
      if(s===1){ const c=calStats(S.temp); return [["온도 T",(S.temp/10).toFixed(1),0],["보정 오차(ECE)",pct(c.ece),1]]; }
      if(s===2){ const r=BG_RES[S.bg]; return [["늑대 확률",r.wolf+"%",1],["강아지 확률",r.dog+"%",0]]; }
      if(s===3){ const ok=!S.pert||S.def; return [["판단",ok?"정지 표지판":"잘못 판단!",1],["방어",S.def?"적용됨":"없음",0]]; }
      if(s===4){ const g=grpAcc(S.grp); return [["전체 평균",g.overall+"%",0],["B 무리 정확도",g.accB+"%",1],["격차",g.gap+"%p",1]]; }
      if(s===5){ const q=deferStats(S.thr); return [["사람에게 넘김",pct(q.humanPct),1],["자동 처리 정답률",pct(q.autoAcc),1]]; }
      return [["점검 항목","5가지",1]];
    },
    steps:[
      {n:"처음 보는 것",k:"직접 해보기",h:"낮 사진만 배운 눈은 밤에 약해요",
       b:`<p>맑은 낮 도로 사진만 배운 모델은 시험 점수가 95%여도 <b>밤이나 빗길</b>에서는 흔들려요. 배울 때와 다른 환경이 오는 걸 <b>분포 변화</b>라고 해요.</p>`,
       c:S=>ctl(range("어두워진 정도","dark",S.dark,0,100,20,S.dark+"%","맑은 낮","캄캄한 밤"))+`<p>정확도가 <b>${shiftAcc(S.dark)}%</b>예요. ${S.dark<=20?"배운 범위 안이라 잘 맞혀요.":S.dark<=60?"배운 사진 무리에서 벗어나며 실수가 늘어요.":"자율 주행 같은 현장에서는 이런 상황에 대비해 <b>사람이 함께 확인</b>하고 안전장치를 둬요."}</p>`,
       scene:S=>{
         const k=S.dark/100, p=part("dl4Pic","rd",-190,0,{grid:darkRoad(S.dark),pal:"gray"});
         const mp=part("dl4Map","mp",55,0,{clouds:[[.32,.48,44,"rgba(79,86,201,.2)"]],dots:DAY_DOTS,cur:[.32+k*.54,.48+k*.22,k>.4?"bad":"green"]});
         const b=part("bar","ac",275,0,{w:54,d:54,h:shiftAcc(S.dark)*1.4,m:k>.4?"bad":"green",grow:1});
         return {B:[p,mp,b],W:[{...link(p,mp),flow:go2(1.4,k>.4?"bad":"acc",1)}],L:[under(p,S.dark>40?"밤 도로":"낮 도로"),above(mp,k>.4?"배운 범위 밖!":"배운 범위 안",{tone:k>.4?"bad":"ok"}),under(b,`정확도 ${shiftAcc(S.dark)}%`,{tone:k>.4?"bad":"ok"})],V:[[275,0,165]]};
       }},
      {n:"확신 맞추기",k:"직접 해보기",h:"90% 확신이면 열에 아홉은 맞아야 해요",legend:"뒤쪽 회색 기둥이 모델의 확신, 앞쪽 색 기둥이 실제 정답률이에요.",
       b:`<p>90% 확실하다면서 70%만 맞으면 믿기 어려워요. <b>확신과 실제 정답률을 맞추는 일</b>이 <b>보정</b>이에요.</p>`,
       c:S=>{ const c=calStats(S.temp); return ctl(range("온도 보정 (T)","temp",S.temp,10,30,2,(S.temp/10).toFixed(1),"1.0 (과신)","3.0 (겸손)"))+`<p>평균 차이(ECE) <b>${pct(c.ece)}</b>. ${c.ece<=.06?"앞뒤 기둥이 비슷해졌어요. <b>잘 보정됐어요!</b>":S.temp<20?"실제보다 지나치게 자신만만해요. 온도를 높여 보세요.":"온도가 너무 높아 지나치게 겸손해졌어요."}</p>`; },
       r:`보정은 정답 대신 확률 숫자를 정직하게 다듬어요. 위험한 결정에 꼭 필요해요.`,
       scene:S=>{
         const c=calStats(S.temp), B=[], L=[];
         c.rows.forEach((r,i)=>{
           const x=-210+i*105, gap=Math.abs(r.acc-r.conf);
           const b1=part("bar","id"+i,x,-46,{w:42,d:40,h:10+r.conf*140,m:"steel",grow:1,delay:i*25});
           const b2=part("bar","ac"+i,x,42,{w:42,d:40,h:10+r.acc*140,m:gap<.06?"green":gap<.12?"sun":"bad",grow:1,delay:i*25+50});
           B.push(b1,b2);
           L.push(under(b2,`${r.label.split("~")[0]}%→${pct(r.acc)}`,{tone:gap<.06?"ok":gap<.12?"sun":"bad"}));
         });
         return {B,L,V:[[0,0,175]]};
       }},
      {n:"엉뚱한 단서",k:"직접 해보기",h:"동물이 아니라 눈밭을 보고 맞혔어요",legend:EX,
       b:`<p>공부 사진에 늑대는 눈밭, 강아지는 잔디에만 있었어요. 모델이 동물 대신 <b>배경 색</b>으로 찍는 걸 <b>지름길 학습</b>이라고 해요.</p>`,
       c:S=>{ const r=BG_RES[S.bg]; return ctl(picks("사진 배경 바꿔 보기","bg",BG_RES.map(v=>v.nm),S.bg))+`<p>${r.msg}</p>`; },
       r:`그래서 모델이 사진의 어디를 보고 판단했는지 열지도로 살피거나, 배경을 바꿔 가며 시험해 봐요.`,
       scene:S=>{
         const r=BG_RES[S.bg], p=part("dl4Pic","an",-235,0,{grid:ANIMAL(S.bg)}), g=part("dl4Gate","cl",-55,0,{nodes:4,h:96,d:76,m:"acc"});
         const b1=part("bar","bw",115,-42,{w:54,d:48,h:8+r.wolf*1.4,m:S.bg===2?"steel":"sun",grow:1}), b2=part("bar","bd",245,42,{w:54,d:48,h:8+r.dog*1.4,m:S.bg===2?"bad":"steel",grow:1});
         return {B:[p,g,b1,b2],W:[{...link(p,g),flow:go2(1.3,"acc",1)}],L:[under(p,r.nm),above(g,"분류기",{tone:"mute"}),above(b1,`늑대 ${r.wolf}%`,{tone:S.bg===0?"ok":"mute"}),under(b2,`강아지 ${r.dog}%`,{tone:S.bg===2?"bad":"mute"})],V:[[245,42,160]]};
       }},
      {n:"보이지 않는 잡음",k:"직접 해보기",h:"아주 작은 잡음에도 헷갈릴 수 있어요",legend:EX,
       b:`<p>눈엔 안 보이는 <b>미세한 잡음</b>에도 모델이 흔들릴 수 있어요. 미리 방어를 준비해요.</p>`,
       c:S=>{ const ok=!S.pert||S.def; return ctl(picks("입력 사진","pert",["깨끗함","미세 잡음"],S.pert)+picks("방어 준비","def",["방어 없음","방어 연습"],S.def))+`<p>${!S.pert?"깨끗한 사진은 정지 표지판으로 잘 봐요.":ok?"방어 연습 덕분에 <b>정지 표지판</b>을 지켜 냈어요.":"눈엔 같아 보여도 모델이 <b>오판</b>했어요."}</p>`; },
       r:`방어 훈련, 입력 다듬기, 사람 확인으로 막아요.`,
       scene:S=>{
         const ok=!S.pert||S.def, p=part("dl4Pic","sg",-235,0,{grid:S.pert?SIGN_P:SIGN}), sh=part("safe","df",0,0,{icon:"shield",m:S.def?"green":"off",st:S.def?"ok":"off"});
         const m=part("monitor","mn",240,0,{text:ok?"정지":"오판!",fs:22,st:ok?"ok":"bad"});
         return {B:[p,sh,m],W:[{...link(p,sh),flow:go2(1.4,S.pert?"sun":"acc",1)},{...link(sh,m),flow:go2(1.4,ok?"green":"bad",1)}],
           L:[under(p,S.pert?"미세한 잡음 섞임":"깨끗한 사진"),above(sh,S.def?"방어 켜짐":"방어 없음",{tone:S.def?"ok":"mute"}),under(m,ok?"정지 표지판":"잘못 판단!",{tone:ok?"ok":"bad"})]};
       }},
      {n:"무리별 차이",k:"직접 해보기",h:"전체 평균이 높아도 한쪽이 낮을 수 있어요",
       b:`<p>자료의 85%가 A 무리, 15%가 B 무리라면 전체 평균은 높아 보여도 <b>B 무리에서 크게 틀릴 수 있어요.</b></p>`,
       c:S=>{ const g=grpAcc(S.grp); return ctl(range("B 무리 자료 비율","grp",S.grp,10,50,10,S.grp+"%","10% (치우침)","50% (고르게)"))+`<p>전체 평균은 ${g.overall}%지만 A 무리 ${g.accA}%, B 무리 <b>${g.accB}%</b>예요. ${g.gap>=15?"두 무리의 격차가 커서 한쪽 사람들이 불편을 겪어요.":"자료를 고르게 모으니 무리별 격차가 크게 줄었어요."}</p>`; },
       r:`얼굴·음성 인식이나 채용·대출 심사처럼 사람에게 영향을 주는 모델은 무리별 정확도를 꼭 따로 재요.`,
       scene:S=>{
         const g=grpAcc(S.grp), ca=part("crowd","ca",-250,-65,{w:124,d:92,n:9}), cb=part("crowd","cb",-250,80,{w:124,d:92,n:Math.round(2+S.grp/8)});
         const b0=part("bar","ov",30,0,{w:54,d:50,h:g.overall*1.4,m:"steel",grow:1}), b1=part("bar","ga",155,-45,{w:54,d:50,h:g.accA*1.4,m:"acc",grow:1}), b2=part("bar","gb",275,45,{w:54,d:50,h:g.accB*1.4,m:g.gap>=15?"bad":"green",grow:1});
         return {B:[ca,cb,b0,b1,b2],L:[above(ca,"A 무리",{tone:"mute"}),under(cb,`B 무리 (${S.grp}%)`),above(b0,`전체 ${g.overall}%`,{tone:"mute"}),above(b1,`A ${g.accA}%`),under(b2,`B ${g.accB}%`,{tone:g.gap>=15?"bad":"ok"})],V:[[275,45,160]]};
       }},
      {n:"사람에게 넘기기",k:"직접 해보기",h:"자신 없을 땐 “모르겠어요”라고 해요",
       b:`<p>200건의 판단 중 확신이 <b>문턱보다 낮으면</b> 억지로 답하지 않고 사람에게 넘겨요. 문턱을 옮겨 보세요.</p>`,
       c:S=>{ const q=deferStats(S.thr); return ctl(range("자동 처리 문턱","thr",S.thr,50,95,5,S.thr+"%","50% (다 자동)","95% (신중하게)"))+`<p>자동 처리 ${q.autoN}건의 정답률은 <b>${pct(q.autoAcc)}</b>, 사람에게 넘긴 몫은 <b>${q.humanN}건(${pct(q.humanPct)})</b>이에요.</p>`; },
       r:`병원 검사 보조나 고객 상담처럼 실수가 큰 일은 문턱을 높여 애매한 사례를 꼭 사람이 다시 확인해요.`,
       scene:S=>{
         const q=deferStats(S.thr), h=part("hub","gt",-220,0,{icon:"split",m:"sun"});
         const sv=part("server","au",20,-105,{h:86,m:"acc"}), b1=part("bar","ba",205,-105,{w:54,d:48,h:10+q.autoAcc*130,m:"green",grow:1});
         const pr=part("person","hm",20,105,{h:64,m:"sun"}), b2=part("bar","bh",205,105,{w:54,d:48,h:10+q.humanPct*130,m:"sun",grow:1});
         return {B:[h,sv,b1,pr,b2],W:[{...link(h,sv,{at:-100}),flow:go2(1.3,"green",Math.max(1,Math.round(q.autoPct*4)))},{...link(h,pr,{at:-100}),flow:go2(1.4,"sun",Math.max(1,Math.round(q.humanPct*4)))}],
           L:[under(h,`문턱 ${S.thr}%`),above(sv,"자동 처리",{tone:"mute"}),above(b1,`정답률 ${pct(q.autoAcc)}`,{tone:"ok"}),under(pr,"사람 확인"),under(b2,`넘긴 몫 ${pct(q.humanPct)}`,{tone:"sun"})],V:[[205,-105,160]]};
       }},
      {n:"점검표",k:"개념",h:"현장에 내보내기 전에 다섯 가지를 봐요",legend:EX,
       b:`<p>정확도 숫자 하나만 믿고 바로 쓰면 현장에서 사고가 나요. 내보내기 전에 <b>다섯 가지</b>를 차례로 점검해요.</p>`,
       c:()=>table(["점검 항목","확인할 질문"],[
         ["1. 낯선 환경","밤·비·새 기기에서도 버티나요?"],
         ["2. 확신 보정","확신 점수가 실제 정답률과 맞나요?"],
         ["3. 근거 확인","배경 같은 엉뚱한 단서를 보진 않나요?"],
         ["4. 무리별 격차","어느 한쪽 무리만 유독 낮지 않나요?"],
         ["5. 안전장치","자신 없을 때 사람에게 넘기나요?"]
       ]),
       scene:()=>{
         const base=part("pad","pd",0,0,{w:520,d:180,h:10});
         const items=[
           part("clock","c1",-200,-20,{t:.75,w:56,d:56,h:66,z:10}),
           part("bar","c2",-100,-20,{w:44,d:44,h:84,m:"green",z:10}),
           part("monitor","c3",0,-20,{w:76,d:42,h:76,icon:"eye",z:10}),
           part("safe","c4",105,-20,{w:58,d:50,h:60,icon:"shield",m:"acc",z:10}),
           part("person","c5",205,-20,{w:40,d:40,h:62,m:"sun",z:10})
         ];
         const nm=["낯선 환경","확신 보정","근거 확인","방어·공정","사람 확인"];
         return {B:[base,...items],L:items.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:i===4?"sun":"ok"}))};
       }}
    ]
  };
})();
