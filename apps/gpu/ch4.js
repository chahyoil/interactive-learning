"use strict";
/* ═════════ 4장 전용 부품 (gpu4로 시작, 최대 3개) ═════════ */
(()=>{
  // 1. 행렬·배열 격자판: rows×cols 칸, 강조 배열(hiA/hiS/hiG/hiB/hiV/dim), 칸 글자(vals), 타일 테두리(frame)
  ART.gpu4Mat=(w,d,h,o)=>{
    const r=o.rows||4, c=o.cols||4, mx=w*.06, my=d*.06, iw=w-mx*2, id=d-my*2, cw=iw/c, cd=id/r, gp=Math.min(3,Math.min(cw,cd)*.14);
    const sets=[["hiB","var(--bad)"],["hiS","var(--sun)"],["hiG","#55a66d"],["hiA","var(--acc)"],["hiV","#8e72c9"],["dim","#64748b"]];
    const lut={}; sets.forEach(([k,col])=>{ (o[k]||[]).forEach(i=>{ lut[i]=col; }); });
    let s=cube(0,0,0,w,d,h,mat(o,"navy"));
    for(let i=0;i<r;i++) for(let j=0;j<c;j++){
      const idx=i*c+j, cx=mx+j*cw+gp/2, cy=my+i*cd+gp/2, fill=lut[idx]||"#e2e8f0";
      s+=onT(cx,cy,cw-gp,cd-gp,h,fill,'class="k"');
      if(o.vals&&o.vals[idx]!==undefined&&o.vals[idx]!==""){
        const dark=fill==="#e2e8f0"||fill==="var(--sun)";
        s+=word(String(o.vals[idx]),"T",cx+(cw-gp)/2,cy+(cd-gp)/2,h,o.fs||Math.min(18,Math.min(cw,cd)*.54),dark?"#1c2940":"#fff",1);
      }
    }
    if(o.frame){
      const [r0,c0,rh,cw2,col]=o.frame, fx=mx+c0*cw, fy=my+r0*cd, fw=cw2*cw, fd=rh*cd;
      s+=line([[fx,fy,h+1],[fx+fw,fy,h+1],[fx+fw,fy+fd,h+1],[fx,fy+fd,h+1],[fx,fy,h+1]],col||"var(--sun)",3.2);
    }
    if(o.cap) s+=word(o.cap,"F",w/2,d,h/2,Math.min(13,h*.75),"#fff");
    return s;
  };
  SIZE.gpu4Mat=[148,148,14];

  // 2. GPU 카드·SM 블록: PCB+금색 단자+상단 SM 코어 격자(cores, lit, cm)
  ART.gpu4Gpu=(w,d,h,o)=>{
    const bh=Math.max(5,h*.3), st=o.st||"ok", n=o.cores||8, cols=n<=4?2:4, rows=Math.ceil(n/cols), lit=o.lit===undefined?(st==="off"?0:n):o.lit;
    const cm=o.cm?MAT[o.cm][1]:st==="bad"?"var(--bad)":st==="busy"?"var(--sun)":"var(--acc)";
    let s=cube(0,0,0,w,d,bh,MAT.green)+onF(w*.14,1,w*.54,bh*.62,d,"#eab308");
    for(let i=0;i<7;i++) s+=onF(w*(.17+i*.07),1,w*.035,bh*.45,d,"#a16207");
    s+=cube(w*.04,d*.05,bh,w*.92,d*.88,h-bh,mat(o,"navy"));
    const mx=w*.11, my=d*.13, iw=w*.78, id=d*.72, cw=iw/cols, cd=id/rows, gp=3;
    for(let i=0;i<n;i++){
      const r=Math.floor(i/cols), c=i%cols, on=st!=="off"&&i<lit;
      s+=onT(mx+c*cw+gp/2,my+r*cd+gp/2,cw-gp,cd-gp,h,on?cm:"#475569",'class="k"');
    }
    s+=onF(w*.1,bh+(h-bh)*.35,w*.08,(h-bh)*.3,d*.93,LED[st],st==="off"?NOL:`class="n led"`);
    if(o.cap) s+=word(o.cap,"F",w*.56,d*.93,bh+(h-bh)*.5,Math.min(14,(h-bh)*.68),"#fff");
    if(st==="bad") s+=ico("x","S",w/2,d/2,h*.8,34,"#ff6b57",4);
    return s;
  };
  SIZE.gpu4Gpu=[144,108,30];

  // 3. 스트림 타임라인 레일: segs=[[시작0~1, 끝0~1, 재질, 글자]], mark=시각 눈금(0~1)
  ART.gpu4Track=(w,d,h,o)=>{
    const bh=h*.42, pad=8, sp=w-pad*2;
    let s=cube(0,0,0,w,d,bh,mat(o,"steel"));
    for(let i=1;i<4;i++) s+=line([[pad+sp*i/4,d*.1,bh],[pad+sp*i/4,d*.9,bh]],"rgba(30,41,59,.22)",1.2);
    (o.segs||[]).forEach(([a,b,mk,txt])=>{
      const sw=Math.max(4,(b-a)*sp-1.5), sx=pad+a*sp;
      s+=cube(sx,d*.14,bh,sw,d*.72,h-bh,MAT[mk]||MAT.acc);
      if(txt&&sw>=22) s+=word(txt,"T",sx+sw/2,d*.5,h,Math.min(13,sw*.38),mk==="sun"||mk==="white"||mk==="steel"?"#1c2940":"#fff");
    });
    if(o.mark!==undefined&&o.mark>=0&&o.mark<=1){
      const mx=pad+o.mark*sp;
      s+=line([[mx,0,h+4],[mx,d,h+4]],"var(--bad)",3.2);
    }
    return s;
  };
  SIZE.gpu4Track=[310,48,22];
})();

/* ═════════ 4장 1. 행렬 곱 첫 버전 ═════════ */
const MMNAIVE=(()=>{
  const MA=[[1,2,1,3],[2,0,3,1],[1,3,2,0],[3,1,0,2]], MB=[[2,1,0,3],[1,3,2,1],[0,2,1,2],[3,0,2,1]];
  const flat=m=>m.flat(), dot=(r,c)=>MA[r].reduce((s,v,k)=>s+v*MB[k][c],0);
  const KS=[16,32,64,128,256,512,1024], NS=[64,128,256,512,1024,2048];
  const CO=[
    ["B[k*N+c] 가로 읽기",1,100,"워프 32명이 옆 칸을 나란히 읽어요. 메모리 거래 <b>1번</b>으로 끝나요."],
    ["A[r*K+k] 같은 값 읽기",1,100,"같은 행 스레드 32명이 <b>똑같은 칸</b>을 요청해요. 캐시가 한 번에 나눠 줘요."],
    ["행·열 반대로 세로 읽기",32,3,"스레드 배치를 뒤집으면 주소가 크게 떨어져요. 거래가 <b>32번</b>으로 늘어요."]
  ];
  // 예시 GPU: 10 TFLOPS, 400 GB/s (균형점 25 FLOP/B, GPU마다 달라요)
  const GF=1e13, BW=4e11, compMs=n=>2*n*n*n/GF*1000, memMs=n=>8*n*n*n/BW*1000;
  return {
    id:"matmul-naive",title:"행렬 곱 첫 버전",sub:"스레드마다 결과 한 칸을 맡으면, 같은 값을 몇 번이나 다시 읽을까요?",legend:SIM,key:"행렬 곱 matmul 전역 메모리 읽기 합치기 산술 강도",
    init:()=>({step:0,r:1,c:2,ki:3,ni:4,ov:0,co:0,cn:4}),
    goals:[["결과 한 칸을 스레드 하나가 맡기",0],["한 칸과 전체의 메모리 읽기 계산",2],["같은 값을 반복해 읽는 이유",4],["합치기 차이와 메모리 병목",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["담당","C 한 칸 = 스레드 1개",0]];
      if(s===1) return [["스레드",`(${S.r}, ${S.c})`,0],["계산 결과",`C[${S.r}][${S.c}] = ${dot(S.r,S.c)}`,1]];
      if(s===2){ const k=KS[S.ki]; return [["한 칸 읽기",num(2*k)+"번",1],["읽는 양",bytes(8*k),0]]; }
      if(s===3){ const n=NS[S.ni]; return [["행렬 크기",`${n}×${n}`,0],["전체 읽기",big(2*n*n*n)+"번",1],["전송량",bytes(8*n*n*n),0]]; }
      if(s===4) return [["4×4 겹침","4번 중복 읽기",0],["1024×1024이면","1,024번 중복",1]];
      if(s===5) return [["워프 거래 수",CO[S.co][1]+"번",1],["합치기 효율",CO[S.co][2]+"%",0]];
      const n=NS[S.cn]; return [["계산 시간",ms(compMs(n)),0],["메모리 시간",ms(memMs(n)),1],["차이","약 100배",1]];
    },
    steps:[
      {n:"한 칸 맡기",k:"개념",h:"결과 한 칸을 스레드 하나가 맡아요",legend:EX,
       b:`<p>행렬 곱 C = A × B에서 C의 한 칸을 구하려면 A의 <b>한 행</b>과 B의 <b>한 열</b>을 짝지어 곱하고 더해요. GPU에서는 C의 칸마다 스레드 하나를 배정해요.</p><p><code>for(k=0;k&lt;K;k++) sum += A[r*K+k] * B[k*N+c];</code></p>`,
       r:`결과 칸끼리 서로 영향을 주지 않아서, 수만 개 스레드가 동시에 자기 칸을 계산할 수 있어요.`,
       scene:()=>{
         const a=part("gpu4Mat","ma",-220,0,{w:128,d:128,rows:4,cols:4,hiS:[4,5,6,7],cap:"A"});
         const b=part("gpu4Mat","mb",0,-110,{w:128,d:128,rows:4,cols:4,hiA:[2,6,10,14],cap:"B"});
         const c=part("gpu4Mat","mc",200,40,{w:128,d:128,rows:4,cols:4,hiG:[6],cap:"C"});
         return {B:[a,b,c],L:[under(a,"A의 1행"),above(b,"B의 2열"),under(c,"C(1,2) 스레드 1명",{tone:"ok"})],W:[{...link(a,c),flow:go2(1.6,"sun",2)},{...link(b,c),flow:go2(1.6,"acc",2)}]};
       }},
      {n:"칸 고르기",k:"직접 해보기",h:"스레드 (r, c)가 읽는 칸을 확인해요",
       b:`<p>행 번호 r과 열 번호 c를 골라 보세요. 그 스레드가 A와 B의 어느 칸을 읽어 곱하는지 바로 나와요.</p>`,
       c:S=>{
         const terms=MA[S.r].map((v,k)=>`${v}×${MB[k][S.c]}`).join(" + ");
         return ctl(pickN("행 r","r",[0,1,2,3],S.r,"")+GAP+pickN("열 c","c",[0,1,2,3],S.c,""))+`<p>${terms} = <b>${dot(S.r,S.c)}</b></p>`;
       },
       scene:S=>{
         const rHi=seq(4,k=>S.r*4+k), cHi=seq(4,k=>k*4+S.c), cIdx=S.r*4+S.c;
         const cv=Array(16).fill(""); cv[cIdx]=dot(S.r,S.c);
         const a=part("gpu4Mat","ma",-220,20,{w:136,d:136,rows:4,cols:4,hiS:rHi,vals:flat(MA),fs:13});
         const b=part("gpu4Mat","mb",0,-110,{w:136,d:136,rows:4,cols:4,hiA:cHi,vals:flat(MB),fs:13});
         const c=part("gpu4Mat","mc",210,40,{w:136,d:136,rows:4,cols:4,hiG:[cIdx],vals:cv,fs:14});
         return {B:[a,b,c],L:[under(a,`A의 ${S.r}행`),above(b,`B의 ${S.c}열`),under(c,`C[${S.r}][${S.c}] = ${dot(S.r,S.c)}`,{tone:"ok"})],W:[link(a,c),link(b,c)]};
       }},
      {n:"한 칸 읽기",k:"직접 해보기",h:"한 칸마다 2K번 읽어요",
       b:`<p>길이가 K면 스레드 하나가 A에서 K개, B에서 K개, 모두 <b>2K번</b>(8K바이트) 읽어요.</p>`,
       c:S=>{ const k=KS[S.ki]; return ctl(range("안쪽 길이 K","ki",S.ki,0,6,1,num(k),"16","1,024"))+`<p>스레드 1명이 전역 메모리에 <b>${num(2*k)}번</b> 다녀와요. ${k>=256?"왕복이 아주 많아요.":"스레드가 수만 명이면 크게 불어나요."}</p>`; },
       r:`전역 메모리는 GPU에서 가장 크지만 가장 느려, 한 번 읽는 데 수백 사이클이 걸려요.`,
       scene:S=>{
         const k=KS[S.ki], db=part("db","gmem",-210,0,{m:"violet"}), g=part("gpu4Gpu","gpu",10,0,{cores:8,lit:1,st:k>=256?"busy":"ok",cap:"1 스레드"});
         const br=part("bar","rd",210,0,{h:10+Math.log2(k)*17,m:k>=256?"bad":"sun",grow:1});
         return {B:[db,g,br],L:[under(db,"전역 메모리"),under(g,"스레드 1개"),above(br,`${num(2*k)}번 읽기`,{tone:k>=256?"bad":"sun"})],W:[{...link(db,g),flow:go2(Math.max(.5,2-S.ki*.22),"sun",3)}],V:[[210,0,195]]};
       }},
      {n:"전체 읽기",k:"직접 해보기",h:"전체 읽기는 2×N³으로 치솟아요",
       b:`<p>N×N 행렬이면 스레드가 N²명이고, 각자 2N번 읽어요. 전체 전역 읽기는 <b>2×N³번</b>이에요. N이 2배 되면 읽기는 8배가 돼요.</p>`,
       c:S=>{ const n=NS[S.ni]; return ctl(range("행렬 크기 N","ni",S.ni,0,5,1,`${n}×${n}`,"64","2,048"))+`<p>전역 메모리에서 <b>${big(2*n*n*n)}번</b>(${bytes(8*n*n*n)})을 읽어요. ${n>=1024?"행렬 두 개 크기는 겨우 수 MB인데, 수십 GB를 퍼 올리는 셈이에요.":"행렬 자체는 작은데 읽는 양이 빠르게 불어나요."}</p>`; },
       scene:S=>{
         const B=chart(NS.map(n=>Math.log10(2*n*n*n)-4.5),{sp:82,w:56,d:62,unit:32,id:"nr",tone:i=>i===S.ni?"sun":i>=4?"bad":"acc"});
         const n=NS[S.ni];
         return {B,L:[above(B[S.ni],`${n}×${n} · ${bytes(8*n*n*n)}`,{tone:"sun"}),under(B[0],"64"),under(B[5],"2048")],V:[[0,0,200]]};
       }},
      {n:"겹치는 읽기",k:"직접 해보기",h:"같은 값을 여러 명이 또 읽어요",legend:EX,
       b:`<p>A의 한 칸은 같은 행의 <b>N명</b>이, B의 한 칸은 같은 열의 <b>N명</b>이 각자 다시 읽어요.</p>`,
       c:S=>ctl(picks("지켜볼 칸","ov",["A의 한 칸 (1,2)","B의 한 칸 (2,1)"],S.ov))+`<p>${S.ov?"B[2][1] 하나를 1열 스레드 <b>4명 모두</b> 다시 읽어요. N=1,024면 1,024번이에요.":"A[1][2] 하나를 1행 스레드 <b>4명 모두</b> 다시 읽어요. N=1,024면 1,024번이에요."}</p>`,
       r:`L2 캐시가 일부 막아 주지만 행렬이 커지면 캐시에서 밀려나 다시 전역에서 읽어요.`,
       scene:S=>{
         const isB=S.ov===1;
         const a=part("gpu4Mat","ma",-210,0,{w:132,d:132,rows:4,cols:4,hiS:isB?[]:[6],cap:"A"});
         const b=part("gpu4Mat","mb",0,-115,{w:132,d:132,rows:4,cols:4,hiA:isB?[9]:[],cap:"B"});
         const c=part("gpu4Mat","mc",205,35,{w:132,d:132,rows:4,cols:4,hiB:isB?[1,5,9,13]:[4,5,6,7],cap:"C 스레드"});
         return {B:[a,b,c],L:[under(a,isB?"A":"A(1,2) 1칸",{tone:isB?"mute":"sun"}),above(b,isB?"B(2,1) 1칸":"B",{tone:isB?"":"mute"}),under(c,"4명이 같은 값 중복 읽기",{tone:"bad"})],W:[{...link(isB?b:a,c),flow:go2(1.1,"bad",3)}]};
       }},
      {n:"합치기 비교",k:"직접 해보기",h:"가로는 합쳐지고 세로는 흩어져요",legend:EX,
       b:`<p>워프 스레드가 열(c)로 나란히 놓이면 옆 주소가 이어져 <b>메모리 합치기</b>가 잘 돼요.</p>`,
       c:S=>ctl(picks("읽기 모양","co",["B 가로 읽기","A 같은 값","세로 건너뛰기"],S.co))+`<p>${CO[S.co][3]}</p>`,
       r:`threadIdx.x를 열(c) 쪽에 두는 까닭이 바로 가로 합치기 때문이에요.`,
       scene:S=>{
         const hi=S.co===0?[4,5,6,7]:S.co===1?[5]:[1,5,9,13];
         const m=part("gpu4Mat","cm",-190,0,{w:152,d:152,rows:4,cols:4,hiG:S.co<2?hi:[],hiB:S.co===2?hi:[],cap:"전역 메모리"});
         const g=part("gpu4Gpu","cg",25,0,{cores:8,lit:8,st:S.co===2?"bad":"ok",cap:"워프 32명"});
         const br=part("bar","ct",225,0,{h:14+CO[S.co][1]*4.5,m:S.co===2?"bad":"green",grow:1});
         return {B:[m,g,br],L:[under(m,S.co===2?"세로 건너뛰기":"이어진/같은 주소"),under(g,"워프 요청",{tone:"mute"}),above(br,`거래 ${CO[S.co][1]}번`,{tone:S.co===2?"bad":"ok"})],W:[{...link(m,g),flow:go2(S.co===2?2.4:1.1,S.co===2?"bad":"green",S.co===2?4:1)}],V:[[225,0,170]]};
       }},
      {n:"계산 vs 메모리",k:"직접 해보기",h:"계산기는 놀고 메모리만 바빠요",legend:"예시 GPU(10 TFLOPS, 400 GB/s)로 계산했어요. GPU마다 달라요.",
       b:`<p>연산 2번마다 8바이트를 읽어 바이트당 연산이 <b>0.25</b>뿐이에요. 두 시간을 비교해 봐요.</p>`,
       c:S=>{ const n=NS[S.cn]; return ctl(range("행렬 크기 N","cn",S.cn,1,5,1,`${n}×${n}`,"128","2,048"))+`<p>계산은 <b>${ms(compMs(n))}</b>인데 메모리 읽기가 <b>${ms(memMs(n))}</b>예요. 계산기가 거의 내내 기다려요.</p>`; },
       r:`전역 읽기를 줄여야 빨라져요. 다음 레슨에서 타일링으로 해결해 봐요.`,
       scene:S=>{
         const n=NS[S.cn], cm=compMs(n), mm=memMs(n), sc=160/Math.max(1,memMs(2048));
         const b1=part("bar","bc",-120,0,{w:84,d:74,h:Math.max(8,cm*sc),m:"green",grow:1});
         const b2=part("bar","bm",120,0,{w:84,d:74,h:Math.max(14,mm*sc),m:"bad",grow:1});
         return {B:[b1,b2],L:[above(b1,`계산 ${ms(cm)}`,{tone:"ok"}),under(b1,"GPU 계산기"),above(b2,`메모리 ${ms(mm)}`,{tone:"bad"}),under(b2,"전역 메모리 읽기")],V:[[120,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 4장 2. 타일로 쪼개 읽기 ═════════ */
const MMTILE=(()=>{
  // 6×6 행렬의 0~1행(A)과 2~3열(B)을 2×2 타일 3단계로 곱하는 예시
  const TA=[[[1,2],[2,1]],[[2,0],[1,3]],[[1,1],[0,2]]], TB=[[[2,1],[1,0]],[[1,2],[3,1]],[[2,1],[1,2]]];
  const mul2=(a,b)=>[[a[0][0]*b[0][0]+a[0][1]*b[1][0],a[0][0]*b[0][1]+a[0][1]*b[1][1]],[a[1][0]*b[0][0]+a[1][1]*b[1][0],a[1][0]*b[0][1]+a[1][1]*b[1][1]]];
  const accC=p=>{ const r=[[0,0],[0,0]]; for(let k=0;k<=p;k++){ const m=mul2(TA[k],TB[k]); for(let i=0;i<2;i++) for(let j=0;j<2;j++) r[i][j]+=m[i][j]; } return r; };
  const TS=[1,2,4,8,16,32], T2=[4,8,16,32], TN=[256,512,1024];
  // 예시 SM: 최대 2048 스레드, 최대 16 블록, 48KB 공유 메모리 (GPU마다 달라요)
  const occ=T=>{ const thr=T*T, shm=2*T*T*4, bT=Math.floor(2048/thr), bS=Math.floor(49152/shm), blks=Math.min(16,bT,bS), lim=blks===bT?"스레드 수":blks===16?"블록 수 한도":"공유 메모리"; return {thr,shm,blks,occ:Math.round(blks*thr/2048*100),lim}; };
  const SYNC=[
    ["1. 타일 올리기","블록의 스레드들이 자기 칸 하나씩을 전역에서 공유 메모리로 복사해요."],
    ["2. 첫 기다림","__syncthreads()로 모두가 복사를 마칠 때까지 잠깐 멈춰요."],
    ["3. 곱하고 더하기","공유 메모리의 타일 값만 읽어 내적을 누적해요. 전역 읽기가 0번이에요."],
    ["4. 둘째 기다림","다음 타일을 덮어쓰기 전에, 모두가 이번 계산을 끝내길 기다려요."]
  ];
  return {
    id:"matmul-tile",title:"타일로 쪼개 읽기",sub:"작은 네모 타일을 공유 메모리에 올려 여러 스레드가 나눠 써요.",legend:SIM,key:"타일링 tiling 공유 메모리 __syncthreads 점유율 경계 처리",
    init:()=>({step:0,ph:0,ti:4,cy:0,omit:0,t2:16,edge:1,guard:1,tn:2}),
    goals:[["타일을 공유 메모리에 올려 재사용",0],["타일 크기 T로 전역 읽기 T분의 1",2],["두 번의 기다림이 필요한 이유",3],["타일 크기·점유율 맞바꾸기와 경계",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["핵심","전역 1번 읽기 → 공유에서 T번 재사용",1]];
      if(s===1){ const c=accC(S.ph); return [["진행 타일",`${S.ph+1} / 3단계`,0],["C 타일 합계",`[${c[0][0]},${c[0][1]} / ${c[1][0]},${c[1][1]}]`,1]]; }
      if(s===2){ const t=TS[S.ti], n=1024; return [["타일 크기 T",`${t}×${t}`,0],["전역 읽기",big(2*n*n*n/t)+"번",1],["줄어든 배수",t+"분의 1",1]]; }
      if(s===3) return [["현재 단계",SYNC[S.cy][0],0],["결과 안전",S.omit?"오류 위험!":"정확해요",1]];
      if(s===4){ const o=occ(S.t2); return [["블록당 공유 메모리",bytes(o.shm),0],["올라간 블록",o.blks+"개",0],["점유율",o.occ+"%",1]]; }
      if(s===5) return [["행렬 크기","10×10 (T=4)",0],["경계 밖 칸",S.edge?(S.guard?"0으로 채움":"쓰레기값!"):"없음",1]];
      const n=TN[S.tn]; return [["행렬 크기",`${n}×${n}`,0],["T=16 읽기",big(2*n*n*n/16)+"번",1]];
    },
    steps:[
      {n:"타일 아이디어",k:"개념",h:"가까운 책상에 작은 조각을 올려 둬요",legend:EX,
       b:`<p>요리할 때마다 창고에 가면 느려요. 쓸 만큼만 <b>쟁반(공유 메모리)</b>에 한 번에 담아 오면 옆 사람과 같이 나눠 써요.</p><p>행렬 A·B를 T×T <b>타일</b>로 쪼개 공유 메모리에 올리면, 스레드 T명이 그 값을 재사용해요.</p>`,
       r:`공유 메모리는 같은 블록 안 스레드끼리만 함께 써요. 그래서 블록 크기도 보통 타일 크기(T×T)에 맞춰요.`,
       scene:()=>{
         const d=part("db","gm",-240,0,{m:"violet"}), sh=part("chip","sh",0,0,{m:"sun",text:"공유",fs:16}), g=part("gpu4Gpu","bl",220,0,{cores:8,lit:8,cap:"T×T 블록"});
         return {B:[d,sh,g],L:[under(d,"전역 메모리"),above(sh,"T×T 타일 1번 적재",{tone:"sun"}),under(g,"블록 안 스레드 재사용")],W:[{...link(d,sh),flow:go2(2.2,"violet",1)},{...link(sh,g),flow:go2(.8,"green",3)}]};
       }},
      {n:"타일 옮기기",k:"직접 해보기",h:"타일을 옆으로 옮기며 합을 쌓아요",
       b:`<p>6×6 행렬을 2×2 타일 <b>3단계</b>로 나눠 곱해요. 단계를 넘기며 A·B의 어느 타일이 공유 메모리로 올라오는지 보세요.</p>`,
       c:S=>{
         const c=accC(S.ph);
         return ctl(picks("타일 단계","ph",["1단계 (k=0~1)","2단계 (k=2~3)","3단계 (k=4~5)"],S.ph))+`<p>지금까지 누적된 C 타일: <b>[${c[0][0]}, ${c[0][1]}] / [${c[1][0]}, ${c[1][1]}]</b>. ${S.ph===2?"3단계를 모두 마쳐 최종 값이 완성됐어요!":"다음 타일을 올려 부분합을 더해요."}</p>`;
       },
       scene:S=>{
         const p=S.ph, c=accC(p);
         const a=part("gpu4Mat","ma",-240,10,{w:144,d:144,rows:6,cols:6,hiS:[p*2,p*2+1,6+p*2,7+p*2],frame:[0,p*2,2,2,"var(--sun)"],cap:"A (6×6)"});
         const b=part("gpu4Mat","mb",-20,-130,{w:144,d:144,rows:6,cols:6,hiA:[p*12+2,p*12+3,p*12+8,p*12+9],frame:[p*2,2,2,2,"var(--acc)"],cap:"B (6×6)"});
         const sh=part("chip","sh",30,75,{w:84,d:84,m:"sun",text:`As·Bs`,fs:14});
         const mc=part("gpu4Mat","mc",235,20,{w:122,d:122,rows:2,cols:2,hiG:[0,1,2,3],vals:c.flat(),fs:16,cap:"C 타일"});
         return {B:[a,b,sh,mc],L:[under(a,`A 타일 ${p+1}`),above(b,`B 타일 ${p+1}`),under(sh,"공유 메모리",{tone:"sun"}),above(mc,"누적 결과",{tone:"ok"})],W:[{...link(a,sh),flow:go2(1.4,"sun",1)},{...link(b,sh),flow:go2(1.4,"acc",1)},{...link(sh,mc),flow:go2(1,"green",2)}]};
       }},
      {n:"T분의 1",k:"직접 해보기",h:"전역 읽기가 T분의 1로 줄어요",
       b:`<p>1,024×1,024 행렬 곱이에요. 타일 크기 T를 키우면 T명이 나눠 써 읽기가 <b>T분의 1</b>이 돼요.</p>`,
       c:S=>{ const t=TS[S.ti], n=1024, rd=2*n*n*n/t; return ctl(range("타일 크기 T","ti",S.ti,0,5,1,`${t}×${t}`,"1 (없음)","32"))+`<p>전역 읽기 <b>${big(rd)}번</b>(${bytes(rd*4)}). ${t===1?"타일 없이 매번 전역에서 읽어요.":`<b>${t}배</b> 덜 읽고 바이트당 연산도 ${(0.25*t).toFixed(1)}로 늘었어요.`}</p>`; },
       r:`T=16이나 32만 써도 전역 메모리 전송량이 16~32분의 1로 줄어요.`,
       scene:S=>{
         const t=TS[S.ti], b1=part("bar","b0",-120,0,{w:86,d:72,h:170,m:"bad"}), b2=part("bar","b1",120,0,{w:86,d:72,h:Math.max(8,170/t),m:t>=16?"green":"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,"첫 버전 8.6GB",{tone:"bad"}),under(b1,"타일 없음 (T=1)"),above(b2,`${bytes(8*1024**3/t)} (${t}분의 1)`,{tone:t>=16?"ok":"sun"}),under(b2,`타일 T=${t}`)],V:[[-120,0,195]]};
       }},
      {n:"네 박자 순서",k:"직접 해보기",h:"기다림을 두 번 넣어야 안전해요",legend:EX,
       b:`<p>타일마다 <b>올리기 → 대기1 → 곱하기 → 대기2</b>를 반복해요. 하나라도 빠지면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("박자","cy",["1. 올리기","2. 대기1","3. 곱하기","4. 대기2"],S.cy)+GAP+picks("기다림 검사","omit",["둘 다 있음","대기1 뺌","대기2 뺌"],S.omit))+`<p>${S.omit===1?"복사가 덜 끝난 <b>빈 칸</b>을 먼저 읽어 답이 틀려요.":S.omit===2?"아직 곱하는 중인데 다음 타일로 <b>덮어써요.</b>":SYNC[S.cy][1]}</p>`,
       scene:S=>{
         const bad1=S.omit===1, bad2=S.omit===2;
         const d=part("db","d",-260,0,{w:80,d:80,h:76,m:"violet"});
         const br1=part("breaker","k1",-105,0,{open:bad1?1:S.cy===1?2:0});
         const sh=part("chip","sh",55,0,{m:S.omit?"bad":S.cy===2?"green":"sun",text:"타일",fs:16});
         const br2=part("breaker","k2",215,0,{open:bad2?1:S.cy===3?2:0});
         return {B:[d,br1,sh,br2],L:[under(d,"1. 올리기"),above(br1,bad1?"생략 → 빈 값!":"2. 기다림1",{tone:bad1?"bad":S.cy===1?"sun":"mute"}),under(sh,"3. 공유 곱하기"),above(br2,bad2?"생략 → 덮어씀!":"4. 기다림2",{tone:bad2?"bad":S.cy===3?"sun":"mute"})],W:[{...link(d,br1),flow:S.cy===0?go2(1,"sun",2):null},{...link(br1,sh),tone:bad1?"cut":"road"},{...link(sh,br2),tone:bad2?"cut":"road"}]};
       }},
      {n:"크기 맞바꾸기",k:"직접 해보기",h:"타일이 너무 작아도, 커도 고민이에요",legend:"예시 SM(최대 2048 스레드, 16블록, 공유 48KB) 기준이에요. GPU마다 달라요.",
       b:`<p>타일 T가 커지면 전역 읽기는 줄지만, 블록당 <b>스레드 수(T²)</b>와 <b>공유 메모리(2×T²×4B)</b>도 같이 커져요.</p>`,
       c:S=>{ const o=occ(S.t2); return ctl(pickN("타일 크기 T","t2",T2,S.t2,""))+`<p>블록당 스레드 <b>${num(o.thr)}명</b>, 공유 메모리 <b>${bytes(o.shm)}</b>. 한계는 <b>${o.lim}</b>라 ${o.blks}블록(점유율 ${o.occ}%)이 올라가요.${S.t2===32?" 블록당 스레드 상한(1,024명)에 꽉 차서 레지스터가 늘면 50%로 떨어져요.":""}</p>`; },
       scene:S=>{
         const o=occ(S.t2), g=part("gpu4Gpu","sm",-130,0,{w:160,d:120,cores:16,lit:Math.round(o.occ/100*16),st:o.occ>=75?"ok":"busy",cap:`${o.blks}블록`});
         const b1=part("bar","oc",110,-40,{w:72,d:62,h:10+o.occ*1.4,m:o.occ>=75?"green":"sun",grow:1});
         const b2=part("bar","sh",230,40,{w:72,d:62,h:10+o.shm/8192*120,m:"violet",grow:1});
         return {B:[g,b1,b2],L:[under(g,`T=${S.t2} (${o.thr}스레드/블록)`),above(b1,`점유율 ${o.occ}%`,{tone:o.occ>=75?"ok":"sun"}),above(b2,`공유 ${bytes(o.shm)}`,{tone:"mute"})],V:[[110,-40,180]]};
       }},
      {n:"경계 처리",k:"직접 해보기",h:"남는 경계 칸은 0을 채워요",legend:EX,
       b:`<p>10×10 행렬을 4×4 타일로 나누면 끝 타일이 밖으로 나가요. 범위 밖은 <b>0</b>을 채워 지켜요.</p>`,
       c:S=>ctl(picks("타일 위치","edge",["안쪽 (0~3)","끝 (8~11)"],S.edge)+GAP+picks("경계 검사","guard",["검사 없음","밖이면 0 채움"],S.guard))+`<p>${!S.edge?"안쪽 타일은 16칸 모두 행렬 안이에요.":S.guard?"<code>if(r&lt;N && c&lt;N)</code>로 밖을 <b>0</b>으로 채웠어요. 0을 곱해도 합이 안 바뀌어요.":"검사 없으면 행렬 밖 <b>엉뚱한 값</b>을 읽어 오류가 나요."}</p>`,
       scene:S=>{
         const out=[2,3,6,7,8,9,10,11,12,13,14,15];
         const vals=seq(16,i=>!S.edge?"v":out.includes(i)?(S.guard?"0":"?"):"v");
         const m=part("gpu4Mat","bd",0,0,{w:190,d:190,rows:4,cols:4,hiA:S.edge?[0,1,4,5]:seq(16,i=>i),hiG:S.edge&&S.guard?out:[],hiB:S.edge&&!S.guard?out:[],vals,fs:15,cap:"4×4 공유 타일"});
         return {B:[m],L:[above(m,S.edge?(S.guard?"밖 12칸에 0 채움":"밖 12칸 오류 위험!"):`16칸 모두 유효`,{tone:!S.edge||S.guard?"ok":"bad"}),under(m,"N=10, T=4")]};
       }},
      {n:"읽기 횟수 표",k:"직접 해보기",h:"크기별 전역 읽기를 비교해요",
       b:`<p>행렬 크기 N마다 타일별 전역 읽기 횟수가 바로 계산돼요.</p>`,
       c:S=>{
         const n=TN[S.tn], rows=[1,8,16,32].map(t=>[`T=${t}${t===1?"(기본)":""}`,big(2*n*n*n/t),bytes(8*n*n*n/t),t+"배↓"]);
         return ctl(picks("행렬 크기 N","tn",TN.map(v=>`${v}×${v}`),S.tn))+table(["타일","전역 읽기","전송량","절감"],rows);
       },
       scene:S=>{
         const n=TN[S.tn], ts=[1,8,16,32], B=chart(ts.map(t=>160/t),{sp:115,w:72,d:64,unit:1,id:"tb",min:8,tone:i=>i===0?"bad":i>=2?"green":"sun"});
         return {B,L:B.map((b,i)=>above(b,`T=${ts[i]} · ${bytes(8*n*n*n/ts[i])}`,{tone:i===0?"bad":i>=2?"ok":"sun"})),V:[[0,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 4장 3. GPU에서 합 구하기 ═════════ */
const REDUCEGPU=(()=>{
  const A0=[3,1,4,2,5,2,1,6], A1=[4,6,7,7], A2=[10,14], A3=[24];
  const SH=[
    [3,1,4,2,5,2,1,6],
    [8,3,5,8,5,2,1,6],
    [13,11,5,8,5,2,1,6],
    [24,11,5,8,5,2,1,6],
    [24,11,5,8,5,2,1,6]
  ];
  const P4=[240,310,195,275], RN=[8,64,1024,65536,1048576];
  return {
    id:"gpu-reduction",title:"GPU에서 합 구하기",sub:"수천 개의 숫자를 GPU 스레드들이 나무처럼 둘씩 묶어 더해요.",legend:SIM,key:"리덕션 reduction 병렬 합 나무 분기 갈라짐 뱅크 충돌 다단계",
    init:()=>({step:0,lv:0,ph:0,alg:1,ws:1,bc:1,mb:0,ni:2}),
    goals:[["둘씩 묶는 병렬 나무 합",0],["공유 메모리로 블록 안 합치기",2],["워프 갈라짐과 뱅크 충돌 피하기",3],["여러 블록 합치기와 단계 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["혼자 더하기","N-1 단계",0],["나무로 더하기","log₂N 단계",1]];
      if(s===1){ const ns=[8,4,2,1]; return [["현재 단계",`${S.lv} / 3단계`,0],["남은 숫자",ns[S.lv]+"개",1]]; }
      if(s===2) return [["공유 메모리 단계",["올리기","간격 4","간격 2","간격 1","쓰기"][S.ph],0],["sdata[0]",SH[S.ph][0],1]];
      if(s===3){ const actN=64/(1<<S.ws), warps=S.alg?1:2; return [["일하는 스레드",actN+"명",0],["켜진 워프",warps+" / 2개",1],["갈라짐",S.alg&&S.ws===1?"없음":"있음",1]]; }
      if(s===4) return [["방식",S.bc?"간격 절반(연속)":"2배 건너뛰기",0],["뱅크 충돌",S.bc?"없음 (1-way)":"발생 (2~8-way)",1]];
      if(s===5) return [["원소 수","1,024개 (4블록)",0],["현재 결과",S.mb===2?"최종 합 1,020":S.mb===1?"부분합 4개":"블록별 계산 중",1]];
      const n=RN[S.ni]; return [["혼자 단계",big(n-1)+"단계",0],["나무 단계",Math.log2(n)+"단계",1],["덧셈 총횟수",big(n-1)+"번",0]];
    },
    steps:[
      {n:"혼자 vs 여럿",k:"개념",h:"둘씩 짝지어 동시에 더해요",legend:EX,
       b:`<p>숫자 여러 개를 더해 값 하나로 줄이는 일을 <b>리덕션</b>이라고 해요. 스레드 하나가 차례로 더하면 N−1번 기다려야 해요.</p><p>parallel 앱에서 배운 분할 정복 나무를 GPU 스레드 수천 개에 그대로 펼쳐 놓은 거예요.</p>`,
       r:`덧셈뿐 아니라 최댓값, 최솟값, 곱셈처럼 묶는 순서가 바뀌어도 같은 연산이면 모두 리덕션으로 빨라져요.`,
       scene:()=>{
         const p=part("person","one",-250,0,{m:"bad"}), g=part("gpu4Gpu","par",140,0,{w:160,d:120,cores:8,lit:8,cap:"동시 합산"});
         const xs=seq(4,i=>part("pack","pk"+i,-40,-120+i*80,{w:36,d:32,h:24,m:"sun",text:String(i+1),fs:13}));
         return {B:[p,...xs,g],L:[under(p,"혼자 차례대로",{tone:"bad"}),under(g,"쌍으로 동시에!",{tone:"ok"})],W:xs.map(x=>({...link(x,g,{at:45}),flow:go2(1.2,"green",1)}))};
       }},
      {n:"나무 단계",k:"직접 해보기",h:"한 단계마다 숫자가 절반으로 줄어요",
       b:`<p>숫자 8개를 둘씩 묶어 더해 봐요. 한 단계에 절반씩 줄어들어 <b>3단계</b> 만에 최종 합이 나와요.</p>`,
       c:S=>ctl(picks("단계 고르기","lv",["시작 (8개)","1단계 (4쌍)","2단계 (2쌍)","3단계 (완성)"],S.lv))+`<p>${["8개 숫자가 준비됐어요. 1단계를 눌러 4쌍을 동시에 더해 보세요.","(3+1), (4+2), (5+2), (1+6) 네 쌍을 <b>동시에</b> 더해 4개가 됐어요.","(4+6)=10, (7+7)=14 두 쌍을 동시에 더해 2개가 됐어요.","마지막 (10+14)=<b>24</b>! 7번 걸릴 일을 3박자 만에 끝냈어요."][S.lv]}</p>`,
       scene:S=>{
         const vals=[A0,A1,A2,A3][S.lv], n=vals.length, sp=Math.min(92,380/n);
         const B=vals.map((v,i)=>part("pack","r"+S.lv+"_"+i,-(n-1)*sp/2+i*sp,0,{w:54,d:48,h:34+S.lv*12,m:S.lv===3?"green":i%2?"acc":"sun",text:String(v),fs:17}));
         return {B,L:[{id:"st",x:0,y:-80,z:70,dy:-10,text:S.lv===3?"최종 합 = 24":`${n}개 남음 (${n/2}쌍 준비)`,tone:S.lv===3?"ok":"sun"}],V:[[-200,0,0],[200,0,100]]};
       }},
      {n:"공유 메모리",k:"직접 해보기",h:"블록 안에서 공유 메모리로 합쳐요",
       b:`<p>블록 스레드들이 전역에서 자기 칸을 공유 메모리 <code>sdata</code>에 올린 뒤, 간격을 4 → 2 → 1로 줄이며 앞쪽 칸에 합을 모아요.</p>`,
       c:S=>ctl(picks("실행 단계","ph",["올리기","간격 4","간격 2","간격 1","쓰기"],S.ph))+`<p>${["전역 메모리의 8개 값을 공유 메모리 sdata[0..7]에 한 번에 올려요.","tid 0~3이 4칸 뒤 값을 더해요: sdata[0..3] = [8, 3, 5, 8].","tid 0~1이 2칸 뒤 값을 더해요: sdata[0..1] = [13, 11].","tid 0이 1칸 뒤 값을 더해요: sdata[0] = <b>24</b>!","0번 스레드만 최종 블록 합 24를 전역 메모리에 딱 한 번 써요."][S.ph]}</p>`,
       scene:S=>{
         const hi=S.ph===0?seq(8,i=>i):S.ph===1?[0,1,2,3]:S.ph===2?[0,1]:[0];
         const src=S.ph===1?[4,5,6,7]:S.ph===2?[2,3]:S.ph===3?[1]:[];
         const db=part("db","gm",-240,0,{w:82,d:82,h:76,m:"violet"});
         const sh=part("gpu4Mat","sd",65,0,{w:288,d:74,h:18,rows:1,cols:8,hiG:S.ph===4?[0]:[],hiA:S.ph<4?hi:[],hiS:src,vals:SH[S.ph],fs:15,cap:"공유 메모리 sdata[0..7]"});
         return {B:[db,sh],L:[under(db,"전역 메모리"),above(sh,S.ph===4?"sdata[0]=24 전역에 쓰기":"sdata[tid] += sdata[tid+stride]",{tone:S.ph===4?"ok":"sun"})],W:[{...link(db,sh,{back:S.ph===4}),flow:S.ph===0?go2(1.2,"violet",2):S.ph===4?go2(1.2,"green",1):null}]};
       }},
      {n:"워프 갈라짐",k:"직접 해보기",h:"일하는 스레드를 앞쪽으로 모아요",
       b:`<p>64스레드(2워프) 블록이에요. <b>앞쪽 번호</b>에 모으면 뒤 워프가 통째로 쉬어요.</p>`,
       c:S=>ctl(picks("조건 방식","alg",["나머지 tid%(2*s)","앞 모으기 tid<stride"],S.alg)+GAP+picks("활성 스레드","ws",["32명","16명","8명"],S.ws-1))+`<p>${S.alg?(S.ws===1?"워프 0은 32명 모두 일하고 워프 1은 쉬어요. <b>갈라짐 0%!</b>":"워프 1이 통째로 쉬어 활성 워프가 절반으로 줄었어요."):"두 워프 모두 드문드문 일해 <b>2워프 끝까지</b> 시간을 써요."}</p>`,
       scene:S=>{
         const step=1<<S.ws, actN=64/step;
         const w0=[], w1=[];
         for(let i=0;i<32;i++){
           const on0=S.alg?i<actN:i%step===0, on1=S.alg?(i+32)<actN:(i+32)%step===0;
           if(on0) w0.push(i); if(on1) w1.push(i);
         }
         const m0=part("gpu4Mat","w0",-140,0,{w:210,d:116,rows:4,cols:8,hiG:S.alg?w0:[],hiS:S.alg?[]:w0,cap:"워프 0 (0~31)"});
         const m1=part("gpu4Mat","w1",145,0,{w:210,d:116,rows:4,cols:8,hiS:w1,dim:w1.length?[]:seq(32,i=>i),cap:"워프 1 (32~63)"});
         return {B:[m0,m1],L:[above(m0,`워프 0: ${w0.length}명 활성`,{tone:w0.length===32?"ok":"sun"}),above(m1,w1.length?`워프 1: ${w1.length}명 활성`:"워프 1: 통째로 쉼",{tone:w1.length?"bad":"ok"})]};
       }},
      {n:"뱅크 충돌 피하기",k:"직접 해보기",h:"간격을 줄이면 충돌도 없어요",legend:EX,
       b:`<p><code>2*s*tid</code>로 뛰면 짝수 뱅크에 몰려요. <code>tid+stride</code>는 연속이라 충돌이 없어요.</p>`,
       c:S=>ctl(picks("주소 방식","bc",["2배 뛰기","간격 줄이기"],S.bc))+`<p>${S.bc?"뱅크 0~15를 나란히 읽어 <b>뱅크 충돌 0회</b>예요.":"짝수 뱅크만 골라 읽어 같은 뱅크에 줄을 서요."}</p>`,
       r:`앞 모으기와 간격 절반 줄이기를 같이 쓰면 갈라짐과 뱅크 충돌을 동시에 잡아요.`,
       scene:S=>{
         const m=part("gpu4Mat","bk",-90,0,{w:240,d:86,rows:2,cols:8,hiG:S.bc?seq(16,i=>i):[],hiB:S.bc?[]:[0,2,4,6,8,10,12,14],cap:"공유 메모리 뱅크"});
         const br=part("bar","cf",195,0,{w:76,d:66,h:S.bc?24:140,m:S.bc?"green":"bad",grow:1});
         return {B:[m,br],L:[under(m,S.bc?"모든 뱅크 골고루 접근":"짝수 뱅크에만 몰림"),above(br,S.bc?"충돌 없음":"뱅크 충돌 줄서기",{tone:S.bc?"ok":"bad"})],V:[[195,0,170]]};
       }},
      {n:"블록 합치기",k:"직접 해보기",h:"블록이 여럿이면 두 번 나눠 합쳐요",
       b:`<p><code>__syncthreads()</code>는 블록 안에서만 통해요. 1,024개를 256명 블록 4개로 나누면, 먼저 <b>부분합 4개</b>를 구하고 다시 한 블록이 합쳐요.</p>`,
       c:S=>ctl(picks("다단계 진행","mb",["1차 커널: 4블록 합산","전역에 부분합 4개 저장","2차 커널: 최종 합 1개"],S.mb))+`<p>${["블록 0~3이 각자 256개 숫자를 공유 메모리에서 동시에 더해요.",`각 블록이 구한 부분합 [${P4.join(", ")}] 네 개를 전역 메모리에 써요.`,"2차 커널의 블록 1개가 부분합 4개를 마저 더해 <b>1,020</b>을 완성해요."][S.mb]}</p>`,
       scene:S=>{
         const blks=seq(4,i=>part("gpu4Gpu","b"+i,-230,-150+i*100,{w:106,d:74,h:24,cores:4,lit:S.mb===0?4:1,st:S.mb===0?"ok":"off",cap:`블록 ${i}`}));
         const ps=seq(4,i=>part("pack","p"+i,0,-150+i*100,{w:54,d:44,h:28,m:S.mb>=1?"sun":"steel",text:S.mb>=1?String(P4[i]):"…",fs:14}));
         const fin=part("gpu4Gpu","fin",230,0,{w:122,d:92,cores:4,lit:S.mb===2?4:0,st:S.mb===2?"ok":"off",cap:S.mb===2?"1,020":"대기"});
         return {B:[...blks,...ps,fin],L:[{id:"l1",x:-230,y:-150,z:24,dy:-30,text:"1차: 블록 4개",tone:S.mb===0?"sun":"mute"},above(ps[0],"부분합 4개",{tone:S.mb===1?"sun":"mute"}),above(fin,S.mb===2?"최종 합 1,020":"2차 커널",{tone:S.mb===2?"ok":"mute"})],W:[...blks.map((b,i)=>({...link(b,ps[i]),flow:S.mb===0?go2(1.3,"sun",1):null})),...ps.map(p=>({...link(p,fin,{at:115}),flow:S.mb===2?go2(1.1,"green",1):null}))]};
       }},
      {n:"단계와 일 총량",k:"직접 해보기",h:"단계는 log₂N, 총량은 같아요",
       b:`<p>백만 개도 나무 리덕션은 <b>20단계</b>예요. 덧셈 총량도 <b>N−1번</b>으로 혼자 할 때와 같아요.</p>`,
       c:S=>{ const n=RN[S.ni], lg=Math.log2(n); return ctl(range("원소 개수 N","ni",S.ni,0,4,1,big(n)+"개","8개","100만 개"))+`<p>순차 <b>${big(n-1)}단계</b> → 나무 <b>${lg}단계</b>. 총 덧셈은 <b>${big(n-1)}번</b>으로 헛일이 없어요.</p>`; },
       r:`총 일의 양이 순차와 같은 병렬 방식을 ‘일 효율이 좋다’고 해요.`,
       scene:S=>{
         const n=RN[S.ni], lg=Math.log2(n);
         const b1=part("bar","sr",-120,0,{w:86,d:70,h:12+Math.log2(n)*8.2,m:"bad",grow:1});
         const b2=part("bar","tr",120,0,{w:86,d:70,h:Math.max(8,lg*3.2),m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,`순차 ${big(n-1)}단계`,{tone:"bad"}),under(b1,"로그 눈금 높이"),above(b2,`나무 ${lg}단계`,{tone:"ok"}),under(b2,"덧셈 총량 N-1 동일")],V:[[-120,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 4장 4. 누적 합 스캔 ═════════ */
const SCANGPU=(()=>{
  const IN=[2,1,3,2,4,1,2,3];
  const INC=IN.reduce((a,v)=>{ a.push((a.at(-1)||0)+v); return a; },[]);
  const EXC=[0,...INC.slice(0,-1)];
  // 힐리스-스틸 3단계 실제 계산
  const HS=[IN];
  for(let d=1;d<8;d*=2){ const prev=HS.at(-1); HS.push(prev.map((v,i)=>i>=d?v+prev[i-d]:v)); }
  const HS_ADD=[0,7,13,17];
  // 블레로크 4칸 [2,1,3,2] 실제 단계
  const BL=[
    {a:[2,1,3,2],hi:[],t:"시작 배열 [2, 1, 3, 2]"},
    {a:[2,3,3,5],hi:[1,3],t:"위로 1단계: 이웃 쌍 합치기"},
    {a:[2,3,3,8],hi:[3],t:"위로 2단계: 전체 합 8을 끝 칸에"},
    {a:[2,3,3,0],hi:[3],t:"끝 칸을 0으로 바꿔 배타 스캔 준비"},
    {a:[2,0,3,3],hi:[1,3],t:"아래로 1단계: 왼쪽에 0, 오른쪽에 0+3"},
    {a:[0,2,3,6],hi:[0,1,2,3],t:"아래로 2단계: 배타 스캔 완성!"}
  ];
  const SN=[8,64,1024,65536];
  const FIL=[7,2,9,1,5,3,8,4];
  const filt=cut=>{ const fl=FIL.map(v=>v>=cut?1:0), sc=[0]; for(let i=0;i<7;i++) sc.push(sc[i]+fl[i]); const out=FIL.filter(v=>v>=cut); return {fl,sc,out}; };
  return {
    id:"gpu-scan",title:"누적 합 스캔",sub:"앞에서부터 쌓아 가는 합도 거리를 두 배씩 늘리면 병렬로 구해요.",legend:SIM,key:"스캔 scan 누적 합 prefix sum 힐리스-스틸 블레로크 스트림 압축",
    init:()=>({step:0,inc:0,hs:0,sn:2,bl:0,cut:5,sb:0}),
    goals:[["포함·배타 누적 합 이해하기",0],["거리 2배씩 늘려 병렬 스캔",2],["단계 수와 일 총량 맞바꾸기",3],["걸러내기 활용과 블록 이어 붙이기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["종류",S.inc?"배타 스캔":"포함 스캔",0],["끝 칸 값",S.inc?EXC[7]:INC[7],1]];
      if(s===1) return [["순차 의존","앞 칸 끝나야 다음 칸",1],["동시 일꾼","1명뿐",0]];
      if(s===2) return [["거리 d",S.hs?`d = ${1<<(S.hs-1)}`:"시작",0],["누적 덧셈",HS_ADD[S.hs]+"번",1]];
      if(s===3){ const n=SN[S.sn], lg=Math.log2(n); return [["힐리스-스틸",`${lg}단계 · ${big(n*lg-n+1)}번`,1],["블레로크",`${2*lg}단계 · ${big(2*(n-1))}번`,0]]; }
      if(s===4) return [["단계",`${S.bl} / 5`,0],["현재 배열",`[${BL[S.bl].a.join(", ")}]`,1]];
      if(s===5){ const f=filt(S.cut); return [["기준",`${S.cut} 이상`,0],["살아남은 수",f.out.length+"개",1]]; }
      return [["블록 0 끝","8",0],["블록 1 오프셋",S.sb>=1?"+8":"아직 없음",1]];
    },
    steps:[
      {n:"누적 합이란",k:"직접 해보기",h:"앞에서부터 차례로 합을 쌓아요",
       b:`<p>배열의 각 자리에 앞 원소들의 합을 채우는 연산이 <b>스캔(누적 합)</b>이에요. 자기 자신을 넣으면 포함 스캔, 빼면 배타 스캔이에요.</p>`,
       c:S=>ctl(picks("스캔 종류","inc",["포함 스캔 (내 값 포함)","배타 스캔 (내 앞까지만)"],S.inc))+`<p>입력 [2,1,3,2,4,1,2,3] → <b>[${(S.inc?EXC:INC).join(", ")}]</b>. ${S.inc?"첫 칸은 0이고, 자리 번호를 매길 때 아주 자주 써요.":"마지막 칸이 전체 합 18이에요."}</p>`,
       scene:S=>{
         const out=S.inc?EXC:INC;
         const a=part("gpu4Mat","in",0,-95,{w:310,d:62,rows:1,cols:8,vals:IN,fs:15,cap:"입력"});
         const b=part("gpu4Mat","out",0,95,{w:310,d:62,rows:1,cols:8,hiA:S.inc?[]:seq(8,i=>i),hiG:S.inc?seq(8,i=>i):[],vals:out,fs:15,cap:S.inc?"배타 스캔":"포함 스캔"});
         return {B:[a,b],L:[above(a,"입력 배열 8칸"),under(b,S.inc?"0부터 시작 (내 앞까지 합)":"내 값까지 누적 합",{tone:"sun"})],W:[{...link(a,b),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"순서의 벽",k:"개념",h:"차례대로는 병렬이 안 돼 보여요",legend:EX,
       b:`<p><code>out[i] = out[i-1] + in[i]</code>는 앞 칸이 끝나야 다음 칸을 구할 수 있어요. 스레드가 수천 명 있어도 <b>한 줄로 서서</b> 한 명씩 일해요.</p><p>그래서 더하는 짝을 바꿔, 여러 칸이 동시에 중간 합을 만들도록 쪼개요.</p>`,
       r:`리덕션이 합 1개만 남기는 것과 달리, 스캔은 중간 자리의 합을 모두 남겨야 해서 한 수 더 필요해요.`,
       scene:()=>{
         const ps=seq(5,i=>part("pack","sq"+i,-230+i*115,0,{w:54,d:48,h:34,m:i===0?"sun":"steel",text:String(INC[i]),fs:15}));
         return {B:ps,L:[above(ps[0],"1명씩 차례대로",{tone:"bad"}),under(ps[2],"앞 칸이 끝나야 다음 칸")],W:seq(4,i=>({...link(ps[i],ps[i+1]),arrow:1,flow:go2(1.8,"bad",1)}))};
       }},
      {n:"거리 2배씩",k:"직접 해보기",h:"거리를 1 → 2 → 4로 늘려 동시에 더해요",
       b:`<p><b>힐리스-스틸</b> 방법이에요. 거리 d를 두 배씩 늘리며, 모든 칸이 동시에 <b>d칸 앞 값</b>을 자기 값에 더해요.</p>`,
       c:S=>ctl(picks("단계 따라가기","hs",["시작","d = 1","d = 2","d = 4 (완성)"],S.hs))+`<p>${["아직 더하기 전이에요. d=1부터 눌러 보세요.","1칸 앞 값을 동시에 더해 2칸씩의 합이 됐어요 (덧셈 7번).","2칸 앞 값을 더해 4칸씩의 합이 됐어요 (누적 13번).","4칸 앞 값을 더해 <b>3단계 만에 누적 합 완성!</b> (누적 17번)."][S.hs]}</p>`,
       scene:S=>{
         const d=S.hs?1<<(S.hs-1):0, act=S.hs?seq(8-d,i=>i+d):[];
         const m=part("gpu4Mat","hs",0,0,{w:330,d:74,h:18,rows:1,cols:8,hiG:S.hs===3?act:[],hiS:S.hs&&S.hs<3?act:[],vals:HS[S.hs],fs:15,cap:S.hs?`d=${d} 더한 결과`:"시작 배열"});
         return {B:[m],L:[above(m,S.hs?`모든 i ≥ ${d}가 동시에 a[i] + a[i-${d}]`:"8칸 배열 시작",{tone:S.hs===3?"ok":"sun"}),under(m,`누적 덧셈 ${HS_ADD[S.hs]}번`)]};
       }},
      {n:"일의 대가",k:"직접 해보기",h:"단계는 줄지만 일이 늘어요",
       b:`<p>힐리스-스틸은 <b>N log₂N번</b>, <b>블레로크</b>는 단계가 2배지만 <b>약 2N번</b>만 더해요.</p>`,
       c:S=>{ const n=SN[S.sn], lg=Math.log2(n), hsW=n*lg-n+1, blW=2*(n-1); return ctl(range("원소 개수 N","sn",S.sn,0,3,1,big(n)+"개","8개","6.6만 개"))+`<p>힐리스-스틸 <b>${big(hsW)}번</b> vs 블레로크 <b>${big(blW)}번</b>. N이 클수록 차이가 커져요.</p>`; },
       r:`작은 배열은 힐리스-스틸이, 큰 배열은 일이 적은 블레로크가 유리해요.`,
       scene:S=>{
         const n=SN[S.sn], lg=Math.log2(n), hsW=n*lg-n+1, blW=2*(n-1), mx=Math.max(hsW,blW);
         const b1=part("bar","w0",-170,0,{w:76,d:66,h:Math.max(10,(n-1)/mx*160),m:"steel",grow:1});
         const b2=part("bar","w1",0,0,{w:76,d:66,h:Math.max(14,blW/mx*160),m:"green",grow:1});
         const b3=part("bar","w2",170,0,{w:76,d:66,h:160,m:"bad",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`순차 ${big(n-1)}`),under(b1,"N-1번"),above(b2,`블레로크 ${big(blW)}`,{tone:"ok"}),under(b2,"약 2N번"),above(b3,`힐리스-스틸 ${big(hsW)}`,{tone:"bad"}),under(b3,"N log₂N번")],V:[[170,0,190]]};
       }},
      {n:"오르내리기",k:"직접 해보기",h:"나무를 올라갔다 내려오면 일을 아껴요",
       b:`<p>블레로크 스캔은 ① 리덕션 나무로 올라간 뒤 ② 끝 칸을 0으로 두고 ③ 내려오며 값을 나눠 줘요. 4칸으로 따라가 봐요.</p>`,
       c:S=>ctl(picks("진행 단계","bl",["시작","위로1","위로2","0 넣기","아래1","완성"],S.bl))+`<p>${BL[S.bl].t}</p>`,
       r:`내려올 때 각 마디는 왼쪽 자식에게 자기 값을 주고, 오른쪽 자식에게는 자기 값 + 원래 왼쪽 값을 줘요.`,
       scene:S=>{
         const st=BL[S.bl];
         const m=part("gpu4Mat","bl",0,0,{w:250,d:86,h:20,rows:1,cols:4,hiG:S.bl===5?st.hi:[],hiS:S.bl<3?st.hi:[],hiA:S.bl>=3&&S.bl<5?st.hi:[],vals:st.a,fs:18,cap:"블레로크 4칸"});
         return {B:[m],L:[above(m,S.bl<3?"위로 합치기 (Up-sweep)":S.bl===3?"끝 칸에 0 넣기":"아래로 퍼뜨리기 (Down-sweep)",{tone:S.bl===5?"ok":"sun"}),under(m,`[${st.a.join(", ")}]`)]};
       }},
      {n:"걸러내기 활용",k:"직접 해보기",h:"스캔으로 새 자리를 정해요",
       b:`<p>조건에 맞으면 1, 아니면 0을 적고 <b>배타 스캔</b>을 하면 새 자리 번호가 한 번에 나와요.</p>`,
       c:S=>{ const f=filt(S.cut); return ctl(range("고를 기준 (이상)","cut",S.cut,3,8,1,S.cut+" 이상","3 이상","8 이상"))+`<p>스캔 자리 [${f.sc.join(",")}] → 결과 <b>[${f.out.join(", ")}]</b> (${f.out.length}개).</p>`; },
       r:`GPU 기수 정렬도 0과 1의 새 주소를 스캔으로 한꺼번에 구해 옮겨요.`,
       scene:S=>{
         const f=filt(S.cut), keep=FIL.map((v,i)=>v>=S.cut?i:-1).filter(i=>i>=0);
         const m1=part("gpu4Mat","f1",0,-125,{w:310,d:54,rows:1,cols:8,hiS:keep,vals:FIL,fs:14});
         const m2=part("gpu4Mat","f2",0,0,{w:310,d:54,rows:1,cols:8,hiA:keep,vals:f.sc,fs:14});
         const outV=Array(8).fill(""); f.out.forEach((v,i)=>{ outV[i]=v; });
         const m3=part("gpu4Mat","f3",0,125,{w:310,d:54,rows:1,cols:8,hiG:seq(f.out.length,i=>i),vals:outV,fs:14});
         return {B:[m1,m2,m3],L:[above(m1,`원본 (${S.cut} 이상 노랑)`),{id:"mid",x:-205,y:0,z:14,dy:0,text:"배타 스캔 자리",tone:"sun"},under(m3,`빈칸 없이 ${f.out.length}개 모임`,{tone:"ok"})]};
       }},
      {n:"블록 잇기",k:"직접 해보기",h:"블록별 스캔에 앞 블록 합을 더해요",
       b:`<p>배열이 블록 하나보다 크면 블록마다 먼저 스캔해요. 그다음 각 블록의 끝 합을 모아 스캔해, 다음 블록 모든 칸에 더해 이어 붙여요.</p>`,
       c:S=>ctl(picks("이어 붙이기","sb",["1. 블록별 스캔","2. 블록 합 스캔","3. 오프셋 더하기"],S.sb))+`<p>${["블록 0은 [2,3,6,8], 블록 1은 자기 안에서만 [4,5,7,10]을 구해요.","블록 끝 값 [8, 10]을 배타 스캔하면 오프셋 <b>[0, 8]</b>이 나와요.","블록 1의 모든 칸에 +8을 동시에 더해 <b>[12, 13, 15, 18]</b>로 이어졌어요!"][S.sb]}</p>`,
       scene:S=>{
         const b0=[2,3,6,8], b1=S.sb===2?[12,13,15,18]:[4,5,7,10];
         const m0=part("gpu4Mat","sb0",-165,-40,{w:190,d:62,rows:1,cols:4,hiA:[0,1,2,3],vals:b0,fs:15,cap:"블록 0"});
         const m1=part("gpu4Mat","sb1",165,-40,{w:190,d:62,rows:1,cols:4,hiG:S.sb===2?[0,1,2,3]:[],hiS:S.sb<2?[0,1,2,3]:[],vals:b1,fs:15,cap:"블록 1"});
         const ch=part("chip","off",0,115,{w:92,d:76,m:S.sb>=1?"sun":"steel",text:S.sb>=1?"+8":"합",fs:18});
         return {B:[m0,m1,ch],L:[above(m0,"블록 0 (끝 합 8)"),above(m1,S.sb===2?"+8 더해 이어짐!":"블록 1 (독립 스캔)",{tone:S.sb===2?"ok":"sun"}),under(ch,"블록 합 오프셋")],W:[{...link(m0,ch),flow:S.sb===1?go2(1.2,"sun",1):null},{...link(ch,m1),flow:S.sb===2?go2(1.2,"green",2):null}]};
       }}
    ]
  };
})();

/* ═════════ 4장 5. 히스토그램과 원자 연산 ═════════ */
const ATOMGPU=(()=>{
  const SKEW=[[32,"골고루 분산 (칸당 32명)"],[64,"조금 쏠림 (최대 64명)"],[128,"반이 한 칸에 (128명)"],[192,"심하게 쏠림 (192명)"],[256,"모두 한 칸에 (256명)"]];
  const BINS=[16,64,256], DIST=[["골고루",1],["보통 쏠림",4],["한 칸 집중",12]];
  // 예시 상대 시간 모형 (100만 픽셀, 64블록): 전역 원자 20단위, 공유 원자 1단위
  const gTime=d=>1000*20*DIST[d][1]/1000; // ms 어림
  const sTime=(b,d)=>(1000*1*Math.sqrt(DIST[d][1])+64*b*0.02)/1000;
  return {
    id:"gpu-atomic",title:"히스토그램과 원자 연산",sub:"수천 스레드가 같은 칸을 올릴 때, 안전하고 빠르게 모으는 법이에요.",legend:SIM,key:"히스토그램 원자 연산 atomicAdd 경쟁 조건 직렬화 공유 메모리 사유화",
    init:()=>({step:0,am:0,fired:0,at:0,sk:2,priv:1,mg:0,bi:1,di:1}),
    enter:S=>{ S.fired=0; },
    acts:{fire:S=>{ S.fired=1; }, rst:S=>{ S.fired=0; }},
    goals:[["동시 쓰기 충돌과 atomicAdd",1],["한 칸에 몰릴 때 생기는 줄서기",3],["블록별 공유 메모리 사유화",4],["마지막 합치기와 시간 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["히스토그램","값마다 개수 세기",0]];
      if(s===1) return [["스레드 4명 더하기",S.fired?(S.am?"결과 = 4 (정확)":"결과 = 1 (3개 증발!)"):"실행 전",1]];
      if(s===2) return [["통과한 스레드",`${S.at} / 3명`,0],["칸의 값",String(S.at),1]];
      if(s===3) return [["가장 몰린 칸",SKEW[S.sk][0]+"명 대기",1],["상대 대기 시간",(SKEW[S.sk][0]/32).toFixed(1)+"배",1]];
      if(s===4) return [["같은 칸 경합",S.priv?"블록 안 256명":"전체 1,024명",1],["사용 메모리",S.priv?"빠른 공유 메모리":"느린 전역 메모리",0]];
      if(s===5) return [["전역 atomicAdd",S.mg===2?"1,024번 (977배↓)":"직접 쓰면 100만 번",1]];
      const b=BINS[S.bi], gt=gTime(S.di), st=sTime(b,S.di);
      return [["전역만",gt.toFixed(1)+"ms",0],["공유 사유화",st.toFixed(1)+"ms",1],["빠르기",num1(gt/st)+"배",1]];
    },
    steps:[
      {n:"히스토그램",k:"개념",h:"값마다 몇 번 나왔는지 칸별로 세요",legend:EX,
       b:`<p>사진의 밝기처럼 데이터가 어느 구간에 몇 개 있는지 세는 표가 <b>히스토그램</b>이에요. 스레드마다 픽셀 하나를 보고 해당 칸에 1을 더해요.</p><p>읽기는 각자 다른 픽셀이지만, 쓰기는 <b>같은 칸</b>에 몰릴 수 있어요.</p>`,
       r:`밝기 분석, 데이터 분포 집계, 정렬의 버킷 개수 세기 등 GPU에서 아주 흔하게 쓰이는 패턴이에요.`,
       scene:()=>{
         const px=part("gpu4Mat","px",-200,0,{w:140,d:140,rows:4,cols:4,hiS:[0,2,5,9,14],hiA:[1,4,7,11,15],hiG:[3,6,8,10,12,13],cap:"픽셀들"});
         const hs=chart([5,5,6],{x:100,y:0,sp:76,w:52,d:54,unit:20,id:"hi",tone:i=>["sun","acc","green"][i]});
         return {B:[px,...hs],L:[under(px,"스레드마다 1픽셀"),above(hs[1],"구간별 개수 +1",{tone:"sun"})],W:[{...link(px,hs[0]),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"덮어쓰기 충돌",k:"직접 해보기",h:"같이 더하면 숫자가 증발해요",legend:EX,
       b:`<p>스레드 4명이 동시에 칸 3(값 0)에 <code>hist[3]++</code>를 실행해요. 넷이 0을 읽고 1을 쓰면 3개가 사라져요.</p>`,
       c:S=>ctl(picks("더하기 방식","am",["일반 더하기","원자 연산"],S.am)+GAP+act(S.fired?"rst":"fire",S.fired?"0으로 초기화":"4명 동시 실행"))+`<p>${!S.fired?"단추를 눌러 4명이 동시에 같은 칸을 올려 보세요.":S.am?"<b>결과 = 4!</b> 쪼갤 수 없게 더해 누락이 없어요.":"<b>결과 = 1!</b> 동시에 덮어써서 3개가 증발했어요."}</p>`,
       scene:S=>{
         const ps=seq(4,i=>part("pack","t"+i,-220,-135+i*90,{w:48,d:40,h:28,m:"acc",text:"T"+i,fs:14}));
         const val=S.fired?(S.am?4:1):0;
         const bk=part("bucket","bk",155,0,{w:104,d:104,h:120,n:val,max:4});
         return {B:[...ps,bk],L:[above(ps[0],"4명이 같은 칸 +1"),above(bk,S.fired?(S.am?"정확히 4!":"1만 남음 (충돌!)"):"현재 값 0",{tone:!S.fired?"mute":S.am?"ok":"bad"}),under(bk,"칸 3")],W:ps.map(p=>({...link(p,bk,{at:-30}),flow:S.fired?go2(1.1,S.am?"green":"bad",1):null}))};
       }},
      {n:"atomicAdd",k:"직접 해보기",h:"한 명씩 안전하게 통과해요",legend:EX,
       b:`<p><b><code>atomicAdd</code></b>는 읽기·더하기·쓰기를 한 덩어리로 묶어요. parallel 앱의 원자 연산과 같아요.</p>`,
       c:S=>ctl(picks("통과 순서","at",["대기(0)","T0(1)","T1(2)","T2(3)"],S.at))+`<p>${S.at?`T${S.at-1}이 마친 뒤에야 다음 스레드가 들어가요. 현재 값 <b>${S.at}</b>.`:"세 스레드가 자물쇠 앞에서 차례를 기다려요."}</p>`,
       r:`정확하지만 같은 주소에 몰리면 하드웨어가 한 줄로 세워 처리해요.`,
       scene:S=>{
         const q=seq(3,i=>part("person","p"+i,-250+i*56,0,{m:i<S.at?"off":"sun",h:52}));
         const sf=part("safe","lk",10,0,{m:S.at?"sun":"steel",icon:"lock"});
         const br=part("bar","vl",205,0,{w:80,d:70,h:16+S.at*42,m:"green",grow:1});
         return {B:[...q,sf,br],L:[under(q[1],"대기 스레드"),above(sf,"원자 잠금",{tone:"sun"}),above(br,`hist[3] = ${S.at}`,{tone:"ok"})],W:[{...link(q[2],sf),flow:S.at<3?go2(1.4,"sun",1):null},{...link(sf,br),flow:S.at?go2(1.2,"green",1):null}],V:[[205,0,175]]};
       }},
      {n:"몰리면 줄서기",k:"직접 해보기",h:"한 칸에 몰릴수록 대기 줄이 길어져요",
       b:`<p>256명이 8칸 히스토그램에 <code>atomicAdd</code>를 해요. 사진이 단색처럼 한 밝기에 쏠리면 모두 <b>같은 칸</b> 앞에서 줄을 서요.</p>`,
       c:S=>ctl(range("데이터 쏠림 정도","sk",S.sk,0,4,1,SKEW[S.sk][0]+"명 집중","골고루","한 칸 집중"))+`<p>${SKEW[S.sk][1]}. ${S.sk===0?"8칸으로 고르게 흩어져 충돌이 가장 적어요.":S.sk>=3?"GPU의 병렬성이 무너지고 한 줄 서기처럼 느려져요.":"몰린 칸 때문에 전체 완료 시간이 늘어나요."}</p>`,
       scene:S=>{
         const top=SKEW[S.sk][0], rest=Math.round((256-top)/7), vals=[rest,rest,top,rest,rest,rest,rest,rest];
         const B=chart(vals,{sp:64,w:46,d:58,unit:.62,id:"sk",min:8,tone:i=>i===2?(top>=128?"bad":"sun"):"acc"});
         return {B,L:[above(B[2],`최대 ${top}명 줄서기`,{tone:top>=128?"bad":"sun"}),under(B[5],`나머지 칸 ${rest}명씩`)],V:[[0,0,185]]};
       }},
      {n:"블록별 모으기",k:"직접 해보기",h:"공유 메모리에 블록마다 모아요",legend:EX,
       b:`<p><b>사유화</b>는 블록마다 빠른 <b>공유 메모리</b>에 자기만의 히스토그램을 두고 먼저 세는 방법이에요.</p>`,
       c:S=>ctl(picks("집계 위치","priv",["전역 1개에 몰기","블록별 공유 메모리"],S.priv))+`<p>${S.priv?"4블록이 각자 공유 메모리에 더해 <b>경합이 4분의 1</b>로 줄고 훨씬 빨라요.":"4블록 1,024명이 느린 전역 메모리 한 곳에서 다퉈요."}</p>`,
       r:`칸이 너무 많아 공유 메모리에 안 들어가면 여러 복사본을 L2에 나누기도 해요.`,
       scene:S=>{
         const blks=seq(4,i=>part("gpu4Gpu","g"+i,-210,-150+i*100,{w:104,d:72,h:24,cores:4,lit:4,st:S.priv?"ok":"busy",cap:`블록 ${i}`}));
         if(!S.priv){
           const db=part("db","gdb",195,0,{w:110,d:110,h:96,m:"bad",st:"bad"});
           return {B:[...blks,db],L:[above(blks[0],"1,024명 동시 요청",{tone:"bad"}),under(db,"전역 메모리 병목!",{tone:"bad"})],W:blks.map(b=>({...link(b,db,{at:10}),flow:go2(1,"bad",2)}))};
         }
         const shs=seq(4,i=>part("chip","sh"+i,155,-150+i*100,{w:74,d:64,h:24,m:"sun",text:"공유",fs:14}));
         return {B:[...blks,...shs],L:[above(blks[0],"블록당 256명씩 분산",{tone:"ok"}),above(shs[0],"각자 공유 히스토그램",{tone:"sun"})],W:blks.map((b,i)=>({...link(b,shs[i]),flow:go2(.9,"green",2)}))};
       }},
      {n:"마지막 합치기",k:"직접 해보기",h:"전역에는 블록마다 딱 한 번씩만 더해요",
       b:`<p>100만 픽셀, 64블록, 16칸이에요. 블록별 집계가 끝나면 <code>__syncthreads()</code> 뒤에 각 칸을 전역에 <b>한 번씩만</b> <code>atomicAdd</code>해요.</p>`,
       c:S=>ctl(picks("실행 흐름","mg",["1. 공유 0 초기화","2. 블록 안 픽셀 집계","3. 전역에 한 번 합치기"],S.mg))+`<p>${["블록 시작 때 공유 히스토그램 16칸을 모두 0으로 비우고 기다려요.","픽셀 100만 번의 +1을 모두 빠른 공유 메모리 안에서 끝내요.","64블록 × 16칸 = 전역 <code>atomicAdd</code>가 <b>1,024번</b>뿐! 100만 번보다 약 977배 줄었어요."][S.mg]}</p>`,
       scene:S=>{
         const shs=seq(3,i=>part("chip","s"+i,-175,-120+i*120,{w:82,d:74,h:26,m:S.mg===0?"steel":S.mg===1?"sun":"green",text:S.mg===0?"0":"집계",fs:15}));
         const db=part("db","gm",195,0,{w:106,d:106,h:96,m:"violet",st:"ok"});
         return {B:[...shs,db],L:[above(shs[0],S.mg===0?"공유 0 초기화":S.mg===1?"공유에서 100만 번":"블록당 16번만 전송",{tone:"sun"}),under(db,S.mg===2?"전역 1,024번으로 끝!":"전역 히스토그램",{tone:S.mg===2?"ok":"mute"})],W:shs.map(s=>({...link(s,db,{at:20}),flow:S.mg===2?go2(1.4,"green",1):null}))};
       }},
      {n:"시간 차이 계산",k:"직접 해보기",h:"쏠릴수록 사유화 효과가 커요",legend:"100만 픽셀·64블록 기준 상대 시간 모형이에요. 실제 시간은 GPU마다 달라요.",
       b:`<p>칸 수와 쏠림 정도에 따른 전역 직접 쓰기와 공유 사유화의 시간을 비교해 봐요.</p>`,
       c:S=>{ const b=BINS[S.bi], gt=gTime(S.di), st=sTime(b,S.di); return ctl(picks("히스토그램 칸 수","bi",["16칸","64칸","256칸"],S.bi)+GAP+picks("데이터 쏠림","di",DIST.map(x=>x[0]),S.di))+`<p>전역만 <b>${gt.toFixed(1)}ms</b> vs 사유화 <b>${st.toFixed(1)}ms</b> (약 <b>${num1(gt/st)}배</b>). 전역 atomic: ${num(64*b)}번.</p>`; },
       scene:S=>{
         const b=BINS[S.bi], gt=gTime(S.di), st=sTime(b,S.di), sc=165/gTime(2);
         const b1=part("bar","gt",-120,0,{w:86,d:70,h:Math.max(14,gt*sc),m:"bad",grow:1});
         const b2=part("bar","st",120,0,{w:86,d:70,h:Math.max(8,st*sc),m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,`전역만 ${gt.toFixed(1)}ms`,{tone:"bad"}),under(b1,"100만 번 전역 atomic"),above(b2,`사유화 ${st.toFixed(1)}ms`,{tone:"ok"}),under(b2,`${num(64*b)}번 전역 atomic`)],V:[[-120,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 4장 6. 복사와 계산 겹치기 ═════════ */
const STREAMOV=(()=>{
  // 독립된 H2D, 계산, D2H 엔진으로 N조각 파이프라인 시간 정확 계산
  const sim=(tH,tK,tD,N)=>{
    const h=tH/N, k=tK/N, d=tD/N, tracks=[]; let eH=0, eK=0, eD=0;
    for(let i=0;i<N;i++){
      const sH=eH; eH=sH+h;
      const sK=Math.max(eH,eK); eK=sK+k;
      const sD=Math.max(eK,eD); eD=sD+d;
      tracks.push({sH,eH,sK,eK,sD,eD});
    }
    return {total:eD,tracks};
  };
  const CHUNKS=[1,2,4,8,16], PROFS=[["계산 짧음 (4ms)",4],["비슷함 (12ms)",12],["계산 김 (36ms)",36]];
  const DEPS=[
    ["독립된 사진 4장 필터",1,"서로 다른 메모리라 스트림 4개에서 <b>마음껏 겹쳐요.</b>"],
    ["앞 결과로 다음 계산",0,"2단계가 1단계 결과를 읽어야 해서 <b>끝날 때까지 기다려요.</b>"],
    ["같은 배열에 덮어쓰기",0,"두 커널이 같은 주소를 쓰면 순서가 꼬여 <b>겹치면 안 돼요.</b>"],
    ["손님 4명 AI 추론",1,"요청마다 입력·출력 버퍼가 따로라 <b>겹쳐 처리할 수 있어요.</b>"]
  ];
  return {
    id:"streams",title:"복사와 계산 겹치기",sub:"데이터를 옮기는 동안 GPU가 놀지 않게, 여러 스트림으로 나눠 겹쳐요.",legend:SIM,key:"스트림 stream 비동기 복사 H2D D2H DMA 파이프라인 고정 메모리 pinned",
    init:()=>({step:0,tk1:10,tm:8,ci:2,pr:1,dp:0,pin:1}),
    goals:[["한 줄 실행의 대기 시간",0],["복사·계산 엔진 따로 일하기",1],["스트림 타임라인과 조각 수 계산",2],["의존 관계 판정과 고정 메모리",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const tot=8+S.tk1+8; return [["전체 시간",tot+"ms",1],["GPU 계산 비중",Math.round(S.tk1/tot*100)+"%",0]]; }
      if(s===1) return [["복사 엔진","DMA 담당",0],["계산 엔진","SM 담당",1]];
      if(s===2){
        const r=sim(16,16,16,4), t=S.tm, act=a=>r.tracks.findIndex(x=>t>=x["s"+a]&&t<x["e"+a]);
        const h=act("H"), k=act("K"), d=act("D");
        return [["시각",t+"ms / 24ms",0],["복사 H2D",h>=0?`S${h}`:"쉼",h>=0?1:0],["계산",k>=0?`S${k}`:"쉼",k>=0?1:0],["복사 D2H",d>=0?`S${d}`:"쉼",d>=0?1:0]];
      }
      if(s===3){ const n=CHUNKS[S.ci], r=sim(12,12,12,n); return [["조각 수",n+"개",0],["전체 시간",r.total.toFixed(1)+"ms",1],["빠르기",(36/r.total).toFixed(2)+"배",1]]; }
      if(s===4){ const tk=PROFS[S.pr][1], r=sim(12,tk,12,4), seqT=24+tk; return [["1스트림",seqT+"ms",0],["4스트림",r.total.toFixed(1)+"ms",1],["빠르기",(seqT/r.total).toFixed(2)+"배",0]]; }
      if(s===5) return [["겹치기 가능",DEPS[S.dp][1]?"가능해요":"못 겹쳐요",1]];
      return [["호스트 메모리",S.pin?"고정 (Pinned)":"일반 (Pageable)",0],["비동기 겹치기",S.pin?"바로 동작":"임시 복사 대기",1]];
    },
    steps:[
      {n:"한 줄로 실행",k:"직접 해보기",h:"복사할 때 계산기가 놀아요",
       b:`<p>기본 스트림은 <b>H2D(8ms) → 계산 → D2H(8ms)</b>가 한 줄로 이어져요.</p>`,
       c:S=>{ const tot=8+S.tk1+8; return ctl(range("커널 계산 시간","tk1",S.tk1,4,24,2,S.tk1+"ms","4ms","24ms"))+`<p>총 <b>${tot}ms</b> 중 16ms는 복사예요. 계산기는 <b>${Math.round(S.tk1/tot*100)}%</b>만 일해요.</p>`; },
       r:`작업을 통째로 보내면 복사가 끝날 때까지 코어가 모두 쉬어요.`,
       scene:S=>{
         const tot=16+S.tk1, a=8/tot, b=(8+S.tk1)/tot;
         const tr=part("gpu4Track","t0",0,0,{w:360,d:62,h:26,segs:[[0,a,"sun","H2D"],[a,b,"acc","계산"],[b,1,"green","D2H"]]});
         return {B:[tr],L:[above(tr,`한 줄 실행: 총 ${tot}ms`,{tone:"sun"}),under(tr,`H2D 8ms → 계산 ${S.tk1}ms → D2H 8ms`)]};
       }},
      {n:"따로 일하는 엔진",k:"개념",h:"복사 엔진과 계산 엔진은 따로 있어요",legend:EX,
       b:`<p>GPU 안에는 데이터를 실어 나르는 <b>복사 엔진(DMA)</b>과 연산하는 <b>계산 엔진(SM)</b>이 따로 있어요.</p><p>주방에서 요리하는 동안 배달부가 다음 재료를 옮길 수 있듯, 둘은 <b>동시에</b> 움직일 수 있어요.</p>`,
       r:`데이터센터용 GPU는 들어오는 복사(H2D)와 나가는 복사(D2H) 엔진을 따로 두어 양방향도 겹쳐요.`,
       scene:()=>{
         const pc=part("laptop","cpu",-240,0,{w:104,d:78,h:78});
         const dma=part("hub","dma",10,-85,{w:98,d:86,m:"sun",icon:"save"});
         const sm=part("gpu4Gpu","sm",215,55,{cores:8,lit:8,cap:"계산 SM"});
         return {B:[pc,dma,sm],L:[under(pc,"호스트 CPU"),above(dma,"복사 엔진 (DMA)",{tone:"sun"}),under(sm,"계산 엔진 (SM)",{tone:"ok"})],W:[{...link(pc,dma),flow:go2(1.3,"sun",2)},{...link(dma,sm),flow:go2(1.1,"green",2)}]};
       }},
      {n:"타임라인 끌기",k:"직접 해보기",h:"스트림 4개로 나눠 겹치는 순간을 봐요",
       b:`<p>전체 48ms짜리 일을 <b>4조각</b>으로 나눠 스트림 4개에 넣었어요. 시각 슬라이더를 끌어 세 엔진이 <b>동시에</b> 일하는 순간을 찾아보세요.</p>`,
       c:S=>{
         const r=sim(16,16,16,4), t=S.tm, act=a=>r.tracks.findIndex(x=>t>=x["s"+a]&&t<x["e"+a]);
         const cnt=[act("H"),act("K"),act("D")].filter(x=>x>=0).length;
         return ctl(range("타임라인 시각","tm",S.tm,0,23,1,S.tm+"ms","0ms","23ms"))+`<p>${S.tm}ms 순간에 <b>${cnt}개 엔진</b>이 함께 움직여요. ${cnt===3?"H2D·계산·D2H가 모두 겹치는 최고 효율 구간이에요!":cnt===2?"복사와 계산이 겹쳐서 시간을 아끼고 있어요.":"처음과 끝 구간이라 아직 일부 엔진만 켜졌어요."}</p>`;
       },
       scene:S=>{
         const r=sim(16,16,16,4), tot=r.total, mk=S.tm/tot;
         const B=r.tracks.map((tr,i)=>part("gpu4Track","s"+i,0,-135+i*90,{w:330,d:44,h:20,mark:mk,segs:[[tr.sH/tot,tr.eH/tot,"sun","H"],[tr.sK/tot,tr.eK/tot,"acc","계산"],[tr.sD/tot,tr.eD/tot,"green","D"]]}));
         return {B,L:[above(B[0],`시각 ${S.tm}ms (전체 48ms → 24ms)`,{tone:"sun"}),...B.map((b,i)=>({id:"st"+i,x:-205,y:-135+i*90,z:12,dy:0,text:`S${i}`,tone:"mute"}))]};
       }},
      {n:"조각 수 계산",k:"직접 해보기",h:"조각이 늘수록 시간이 줄어요",
       b:`<p>H2D·계산·D2H 각 12ms(한 줄 36ms)를 N조각으로 나눠 전체 시간을 계산해 봐요.</p>`,
       c:S=>{ const n=CHUNKS[S.ci], r=sim(12,12,12,n); return ctl(range("스트림 조각 수 N","ci",S.ci,0,4,1,n+"조각","1조각","16조각"))+`<p>전체 <b>${r.total.toFixed(1)}ms</b> (<b>${(36/r.total).toFixed(2)}배</b>). ${n===1?"겹치지 않아 36ms 그대로예요.":n>=8?"한계 12ms에 가까워지지만 호출 비용이 늘어요.":"가운데 구간이 겹쳐 시간이 뚝 줄어요."}</p>`; },
       r:`엔진이 3개라 최대 3배가 한계예요. 보통 4~8조각 선에서 균형을 잡아요.`,
       scene:S=>{
         const n=CHUNKS[S.ci], r=sim(12,12,12,n), show=Math.min(4,n);
         const B=seq(show,i=>{ const tr=r.tracks[i]; return part("gpu4Track","c"+i,-55,-110+i*74,{w:280,d:38,h:18,segs:[[tr.sH/36,tr.eH/36,"sun","H"],[tr.sK/36,tr.eK/36,"acc","K"],[tr.sD/36,tr.eD/36,"green","D"]]}); });
         const br=part("bar","tm",225,0,{w:74,d:64,h:Math.max(16,r.total*4.4),m:n>=4?"green":"sun",grow:1});
         return {B:[...B,br],L:[above(B[0],n>4?`앞 4조각 표시 (총 ${n}조각)`:`${n}조각 타임라인`),above(br,`${r.total.toFixed(1)}ms`,{tone:n>=4?"ok":"sun"})],V:[[225,0,185]]};
       }},
      {n:"비율이 다르면",k:"직접 해보기",h:"가장 긴 단계 아래로는 못 내려가요",
       b:`<p>H2D 12ms, D2H 12ms는 그대로 두고 <b>계산 시간</b>만 바꿔 봐요. 어느 엔진이 꽉 차는지 타임라인에 그대로 드러나요.</p>`,
       c:S=>{ const tk=PROFS[S.pr][1], r=sim(12,tk,12,4), seqT=24+tk; return ctl(picks("계산 시간 비율","pr",PROFS.map(p=>p[0]),S.pr))+`<p>1스트림 ${seqT}ms → 4스트림 <b>${r.total.toFixed(1)}ms</b>. ${S.pr===0?"계산이 금방 끝나서 <b>복사 엔진</b>이 전체를 잡아요.":S.pr===1?"세 단계 길이가 같아 겹치기 효율(2배)이 가장 좋아요.":"계산이 길어서 복사는 거의 다 숨겨지고 <b>계산 시간 36ms</b>가 바닥이에요."}</p>`; },
       scene:S=>{
         const tk=PROFS[S.pr][1], r=sim(12,tk,12,4), mx=60;
         const B=r.tracks.map((tr,i)=>part("gpu4Track","p"+i,0,-125+i*84,{w:340,d:42,h:18,segs:[[tr.sH/mx,tr.eH/mx,"sun","H"],[tr.sK/mx,tr.eK/mx,"acc","계산"],[tr.sD/mx,tr.eD/mx,"green","D"]]}));
         return {B,L:[above(B[0],`4스트림 총 ${r.total.toFixed(1)}ms (60ms 눈금)`,{tone:"sun"}),under(B[3],S.pr===2?"계산 엔진 꽉 참":S.pr===0?"복사 엔진 꽉 참":"균형 잡힘")]};
       }},
      {n:"의존 관계",k:"직접 해보기",h:"순서가 걸리면 못 겹쳐요",legend:EX,
       b:`<p>다른 스트림끼리는 겹치지만, 앞 결과가 필요하면 <b>기다려야</b> 해요.</p>`,
       c:S=>ctl(picks("상황","dp",["사진 4장","앞 결과 사용","같은 배열 쓰기","손님 4명 추론"],S.dp))+`<p>${DEPS[S.dp][2]}</p>`,
       r:`스트림 사이 순서가 필요하면 이벤트(cudaStreamWaitEvent)로 그 지점만 맞춰요.`,
       scene:S=>{
         const ok=DEPS[S.dp][1];
         const t0=part("gpu4Track","d0",0,-75,{w:320,d:48,h:22,segs:[[0,.25,"sun","H0"],[.25,.5,"acc","K0"],[.5,.75,"green","D0"]]});
         const t1=part("gpu4Track","d1",0,75,{w:320,d:48,h:22,segs:ok?[[.25,.5,"sun","H1"],[.5,.75,"acc","K1"],[.75,1,"green","D1"]]:[[.5,.75,"bad","대기"],[.75,1,"acc","K1"]]});
         return {B:[t0,t1],L:[above(t0,"스트림 0"),under(t1,ok?"스트림 1: 바로 겹쳐 실행!":"스트림 1: 앞 결과 기다림",{tone:ok?"ok":"bad"})],W:ok?[]:[{...link(t0,t1),tone:"cut",arrow:1}]};
       }},
      {n:"고정 메모리",k:"직접 해보기",h:"고정 메모리가 필요해요",legend:EX,
       b:`<p>일반 CPU 메모리는 자리가 바뀔 수 있어 GPU가 바로 못 읽어요. <b>고정 메모리</b>가 필요해요.</p>`,
       c:S=>ctl(picks("호스트 메모리","pin",["일반 (malloc)","고정 (cudaMallocHost)"],S.pin))+`<p>${S.pin?"자리가 고정돼 GPU가 <b>중간 복사 없이</b> 바로 비동기로 옮겨요.":"임시 버퍼에 한 번 더 복사하느라 비동기 겹치기가 깨져요."}</p>`,
       r:`운영체제 메모리가 줄어드니 꼭 비동기 복사에 쓸 버퍼만 고정해요.`,
       scene:S=>{
         const pc=part("laptop","cpu",-250,0,{w:102,d:76,h:76});
         const tmp=part("pack","tmp",-10,0,{w:84,d:62,h:40,m:S.pin?"off":"bad",text:S.pin?"생략":"임시복사",fs:13});
         const gpu=part("gpu4Gpu","gpu",235,0,{cores:8,lit:8,st:S.pin?"ok":"busy",cap:"GPU DMA"});
         return {B:[pc,tmp,gpu],L:[under(pc,S.pin?"고정 메모리":"일반 메모리"),above(tmp,S.pin?"거치지 않고 직행!":"임시 버퍼 1번 더 복사",{tone:S.pin?"ok":"bad"}),under(gpu,"GPU")],W:S.pin?[{...link(pc,gpu),flow:go2(1.1,"green",3)}]:[{...link(pc,tmp),flow:go2(1.8,"bad",2)},{...link(tmp,gpu),flow:go2(1.8,"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 4장 7. 프로파일링으로 병목 찾기 ═════════ */
const PROFBOTTLE=(()=>{
  const KER=[["전처리",2],["행렬 곱",28],["정규화",6],["복사",4]];
  const AIS=[0.25,1,4,8,16,32,64]; // 예시 GPU: 16 TFLOPS, 1000 GB/s (균형점 16 FLOP/B)
  const MET=[
    ["합치기 효율 25%","메모리 주소가 흩어져 있어요","3장 메모리 합치기: 스레드가 옆 칸을 나란히 읽게 바꿔요.","db"],
    ["점유율 12.5%","SM에 올라간 워프가 너무 적어요","2장 점유율: 블록 크기·레지스터·공유 메모리 사용량을 줄여요.","gpu"],
    ["분기 효율 50%","워프 안에서 if 길이 갈라졌어요","2장 분기 갈라짐: 조건을 워프 단위로 묶거나 데이터를 정렬해요.","brk"],
    ["복사 비중 70%","계산보다 CPU↔GPU 이동이 길어요","1·4장 스트림: 데이터를 GPU에 오래 두고 스트림으로 겹쳐요.","cpu"]
  ];
  const OPTS=[
    ["0. 기본 버전",20,80,"커널(80ms)이 전체 100ms의 80%를 차지해요. 먼저 커널부터 고쳐요."],
    ["1. 메모리 합치기",20,28,"커널이 80ms → 28ms로 줄어 전체 48ms(2.1배)! 아직 커널이 제일 커요."],
    ["2. 공유 타일링",20,8,"커널이 8ms로 뚝! 이제 <b>복사(20ms)</b>가 전체의 71%로 새 병목이에요."],
    ["3. 스트림 겹치기",16,0,"복사와 계산을 겹쳐 전체 <b>16ms(6.3배)</b>! 병목을 차례로 잡았어요."]
  ];
  const DIAGS=[
    ["점유율 낮음 + 대역폭 90%","메모리 길이 이미 꽉 찼어요","점유율을 올려도 거의 안 빨라져요. 타일링으로 <b>읽는 양 자체</b>를 줄여요."],
    ["점유율 낮음 + 대역폭 20%","지연 숨길 워프가 부족해요","레지스터·공유 메모리를 아껴 SM에 더 많은 워프를 올려요."],
    ["점유율 높음 + 대역폭 90%","전형적인 메모리 한계예요","전역 읽기를 줄이고 공유 메모리나 캐시 재사용을 늘려요."],
    ["점유율 높음 + 대역폭 20%","계산 한계 또는 대기 병목이에요","연산량을 줄이거나 동기화·원자 충돌이 없는지 확인해요."]
  ];
  const SYMS=[
    ["작은 배열인데 CPU보다 느려요","1장 · 복사 비용이 계산보다 큼","일을 크게 묶어 보내거나 작은 일은 CPU에 둬요."],
    ["if문 하나 넣었더니 2배 느려요","2장 · 워프 안 분기 갈라짐","워프 단위로 같은 길을 가게 조건·데이터를 정리해요."],
    ["변수를 늘렸더니 갑자기 느려요","2장 · 레지스터 부족·spill","지역 변수를 줄이거나 블록 크기를 조절해 봐요."],
    ["대역폭 효율이 유난히 낮아요","3장 · 메모리 합치기 실패","스레드가 연속 주소를 읽게 배열 구조체(SoA)로 바꿔요."],
    ["공유 메모리인데 기대보다 느려요","3장 · 32뱅크 충돌","배열 가로 크기에 1칸 패딩(예: [32][33])을 넣어요."],
    ["전역 값을 끝없이 다시 읽어요","4장 · 데이터 재사용 부족","작은 타일로 쪼개 공유 메모리에 올려 나눠 써요."]
  ];
  return {
    id:"profiling",title:"프로파일링으로 병목 찾기",sub:"짐작으로 고치지 말고, 먼저 재서 가장 느린 병목부터 잡아요.",legend:SIM,key:"프로파일링 병목 암달 루프라인 계산 한계 메모리 한계 점유율 되짚기",
    init:()=>({step:0,pk:1,ai:1,mt:0,op:0,dg:0,sy:0}),
    goals:[["재고 고치는 순서와 가장 큰 막대",0],["계산 한계 vs 메모리 한계 판정",2],["프로파일러 지표 읽기와 반복 개선",3],["GPU 성능 문제 전체 되짚기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["최적화 원칙","먼저 재고 나서 고쳐요",1]];
      if(s===1){ const t=KER[S.pk][1], nt=40-t+t/4; return [["고친 커널",KER[S.pk][0],0],["전체 시간",`40ms → ${nt.toFixed(1)}ms`,1],["빠르기",(40/nt).toFixed(2)+"배",1]]; }
      if(s===2){ const a=AIS[S.ai], perf=Math.min(16,a); return [["산술 강도",a+" FLOP/B",0],["도달 성능",perf+" TFLOPS",1],["한계",a<16?"메모리 한계":"계산 한계",1]]; }
      if(s===3) return [["지표",MET[S.mt][0],1],["의심 원인",MET[S.mt][1],0]];
      if(s===4){ const o=OPTS[S.op], tot=o[1]+o[2]; return [["전체 시간",tot+"ms",1],["처음 대비",(100/tot).toFixed(1)+"배",1]]; }
      if(s===5) return [["조합",DIAGS[S.dg][0],0],["진단",DIAGS[S.dg][1],1]];
      return [["관련 장",SYMS[S.sy][1].split(" · ")[0],0],["원인",SYMS[S.sy][1].split(" · ")[1],1]];
    },
    steps:[
      {n:"먼저 재기",k:"개념",h:"짐작하지 말고 프로파일러로 재요",legend:EX,
       b:`<p>느린 코드를 감으로 고치면 시간만 쓰고 거의 안 빨라져요. 먼저 <b>프로파일러</b>로 어느 커널이 시간을 먹는지 재고, 가장 큰 병목 하나만 고쳐요.</p><p>고친 뒤에는 반드시 <b>다시 재서</b> 실제로 빨라졌는지 확인해요.</p>`,
       r:`NVIDIA Nsight Systems로 전체 타임라인(복사·스트림)을 보고, Nsight Compute로 느린 커널 안을 들여다봐요.`,
       scene:()=>{
         const g=part("gpu4Gpu","g",-210,0,{cores:8,lit:8,st:"busy",cap:"실행"}), m=part("monitor","m",15,0,{data:[.2,.8,.3,.9,.4,.85],st:"busy"}), k=part("safe","fix",230,0,{m:"green",icon:"gear"});
         return {B:[g,m,k],L:[under(g,"1. 실행하고 재기"),above(m,"2. 병목 찾기",{tone:"sun"}),under(k,"3. 고치고 다시 재기",{tone:"ok"})],W:[{...link(g,m),flow:go2(1.4,"sun",2)},{...link(m,k),flow:go2(1.4,"green",2)}]};
       }},
      {n:"가장 큰 막대",k:"직접 해보기",h:"가장 긴 커널을 고쳐야 효과가 커요",
       b:`<p>앱 한 번 실행에 <b>40ms</b>가 걸려요. 커널 하나를 골라 4배 빠르게 고쳤을 때 전체 시간이 얼마나 줄어드는지 눌러 보세요.</p>`,
       c:S=>{ const [nm,t]=KER[S.pk], nt=40-t+t/4; return ctl(picks("4배 빠르게 고칠 커널","pk",KER.map(k=>`${k[0]} (${k[1]}ms)`),S.pk))+`<p>‘${nm}’을 4배 줄여 전체 <b>${nt.toFixed(1)}ms</b> (${(40/nt).toFixed(2)}배). ${S.pk===1?"전체의 70%를 먹던 병목이라 절반 넘게 줄었어요!":"작은 커널을 아무리 고쳐도 전체 시간은 거의 그대로예요."}</p>`; },
       scene:S=>{
         const vals=KER.map((k,i)=>i===S.pk?k[1]/4:k[1]);
         const B=chart(vals,{x:-200,sp:105,w:66,d:58,unit:5.2,id:"kr",min:8,tone:i=>i===S.pk?"green":i===1?"bad":"acc"});
         const tot=vals.reduce((a,b)=>a+b,0), bt=part("bar","tot",225,0,{w:76,d:64,h:tot*3.6,m:tot<25?"green":"sun",grow:1});
         return {B:[...B,bt],L:[...B.map((b,i)=>under(b,KER[i][0],{tone:i===S.pk?"ok":"mute"})),above(bt,`전체 ${tot.toFixed(1)}ms`,{tone:tot<25?"ok":"sun"})],V:[[225,0,175]]};
       }},
      {n:"계산 vs 메모리",k:"직접 해보기",h:"산술 강도로 한계를 가려요",legend:"예시 GPU(16 TFLOPS, 1,000 GB/s, 균형점 16) 기준이에요. GPU마다 달라요.",
       b:`<p>1바이트당 연산 수(<b>산술 강도</b>)로 한계를 판정해요. 예시 GPU 균형점은 <b>16</b>이에요.</p>`,
       c:S=>{ const a=AIS[S.ai], perf=Math.min(16,a); return ctl(range("산술 강도 (FLOP/B)","ai",S.ai,0,6,1,a+" FLOP/B","0.25","64"))+`<p>성능 <b>${perf} TFLOPS</b>. ${a<16?"<b>메모리 한계!</b> 타일링·합치기로 읽기를 줄여요.":"<b>계산 한계!</b> 연산을 줄이거나 낮은 정밀도를 써요."}</p>`; },
       r:`이 경계선을 지붕 모양으로 그린 것이 루프라인(Roofline) 모형이에요.`,
       scene:S=>{
         const a=AIS[S.ai], memC=Math.min(16,a), perf=Math.min(16,a), isM=a<16;
         const b1=part("bar","mm",-185,0,{w:76,d:64,h:Math.max(8,memC*9.5),m:isM?"bad":"steel",grow:1});
         const b2=part("bar","cp",0,0,{w:76,d:64,h:152,m:isM?"steel":"bad",grow:1});
         const b3=part("bar","pf",185,0,{w:76,d:64,h:Math.max(8,perf*9.5),m:isM?"sun":"green",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`메모리 ${a}T`,{tone:isM?"bad":"mute"}),under(b1,"대역폭"),above(b2,"계산 16T",{tone:isM?"mute":"bad"}),under(b2,"FLOPS"),above(b3,`실제 ${perf}T`,{tone:isM?"sun":"ok"}),under(b3,isM?"메모리 한계":"계산 한계")],V:[[0,0,185]]};
       }},
      {n:"지표 읽기",k:"직접 해보기",h:"프로파일러 숫자가 가리키는 문제를 읽어요",legend:EX,
       b:`<p>프로파일러가 경고 숫자를 띄웠어요. 각 숫자를 눌러 <b>무슨 문제인지</b>와 <b>고칠 방향</b>을 확인해 봐요.</p>`,
       c:S=>ctl(picks("경고 지표","mt",MET.map(m=>m[0]),S.mt))+`<p><b>${MET[S.mt][1]}.</b> ${MET[S.mt][2]}</p>`,
       scene:S=>{
         const k=MET[S.mt][3], mon=part("monitor","pm",-165,0,{st:"bad",text:MET[S.mt][0].split(" ").at(-1),fs:22});
         const tgt=k==="db"?part("db","tg",165,0,{m:"bad",st:"bad"}):k==="gpu"?part("gpu4Gpu","tg",165,0,{cores:16,lit:2,st:"bad",cap:"12.5%"}):k==="brk"?part("breaker","tg",165,0,{open:1}):part("laptop","tg",165,0,{ui:"wait"});
         return {B:[mon,tgt],L:[under(mon,"프로파일러 경고"),above(tgt,MET[S.mt][1],{tone:"bad"})],W:[{...link(mon,tgt),tone:"cut",arrow:1}]};
       }},
      {n:"고치고 다시 재기",k:"직접 해보기",h:"병목을 하나 잡으면 다음 병목이 드러나요",
       b:`<p>느린 행렬 곱 프로그램(100ms)을 단계별로 고쳐 봐요. 한 병목을 풀면 <b>다른 곳</b>이 새 병목으로 올라와요.</p>`,
       c:S=>{ const o=OPTS[S.op], tot=o[1]+o[2]; return ctl(picks("개선 단계","op",OPTS.map(x=>x[0]),S.op))+`<p>${o[3]} (총 <b>${tot}ms</b>, 처음보다 ${(100/tot).toFixed(1)}배).</p>`; },
       scene:S=>{
         const o=OPTS[S.op], tot=o[1]+o[2];
         const segs=S.op===3?[[0,.16,"green","겹침 16ms"]]:[[0,o[1]/100,"sun","복사"],[o[1]/100,tot/100,"acc","커널"]];
         const tr=part("gpu4Track","op",-50,0,{w:320,d:54,h:24,segs});
         const br=part("bar","sp",220,0,{w:74,d:64,h:tot*1.6,m:S.op===3?"green":S.op>=1?"sun":"bad",grow:1});
         return {B:[tr,br],L:[above(tr,`100ms 기준 타임라인`),above(br,`${tot}ms (${(100/tot).toFixed(1)}배)`,{tone:S.op===3?"ok":"sun"})],V:[[220,0,185]]};
       }},
      {n:"조합 진단",k:"직접 해보기",h:"숫자 하나만 보지 말고 같이 읽어요",legend:EX,
       b:`<p>점유율이 낮다고 무조건 나쁜 게 아니에요. <b>점유율</b>과 <b>메모리 대역폭 사용률</b>을 함께 봐야 진짜 병목이 보여요.</p>`,
       c:S=>ctl(picks("지표 조합","dg",DIAGS.map(d=>d[0]),S.dg))+`<p><b>${DIAGS[S.dg][1]}.</b> ${DIAGS[S.dg][2]}</p>`,
       scene:S=>{
         const hiO=S.dg>=2, hiB=S.dg%2===0;
         const g=part("gpu4Gpu","dg",-170,0,{cores:16,lit:hiO?14:3,st:hiO?"ok":"busy",cap:hiO?"점유율 높음":"점유율 낮음"});
         const d=part("db","dd",170,0,{m:hiB?"bad":"steel",st:hiB?"busy":"ok"});
         return {B:[g,d],L:[above(g,hiO?"워프 넉넉함":"워프 적음",{tone:hiO?"ok":"sun"}),above(d,hiB?"대역폭 90% 꽉 참":"대역폭 20% 여유",{tone:hiB?"bad":"mute"})],W:[{...link(g,d),flow:go2(hiB?.7:2.4,hiB?"bad":"acc",hiB?3:1)}]};
       }},
      {n:"전체 되짚기",k:"직접 해보기",h:"증상을 보고 원인과 처방을 골라요",legend:EX,
       b:`<p>1~4장의 대표 성능 문제 6가지예요. 증상을 눌러 원인과 처방을 되짚어 봐요.</p>`,
       c:S=>ctl(picks("증상 고르기","sy",["작은 배열","if 갈라짐","레지스터","합치기","뱅크 충돌","반복 읽기"],S.sy))+`<p><b>증상:</b> ${SYMS[S.sy][0]}<br><b>원인:</b> ${SYMS[S.sy][1]}<br><b>처방:</b> ${SYMS[S.sy][2]}</p>`,
       scene:S=>{
         const mon=part("monitor","sm",-230,0,{st:"bad",icon:"search"});
         const mid=S.sy===0?part("laptop","md",10,0,{ui:"wait"}):S.sy===1?part("breaker","md",10,0,{open:1}):S.sy===2?part("gpu4Gpu","md",10,0,{cores:16,lit:3,st:"busy"}):S.sy===3?part("db","md",10,0,{m:"bad",st:"bad"}):part("chip","md",10,0,{m:"sun",text:S.sy===4?"뱅크":"타일",fs:15});
         const ok=part("safe","ok",240,0,{m:"green",icon:"check"});
         return {B:[mon,mid,ok],L:[above(mon,"증상 발견"),under(mid,SYMS[S.sy][1],{tone:"sun"}),above(ok,"처방 적용",{tone:"ok"})],W:[{...link(mon,mid),flow:go2(1.4,"bad",1)},{...link(mid,ok),flow:go2(1.2,"green",2)}]};
       }}
    ]
  };
})();
