"use strict";
/* ═════════ 3장 메모리 계층 ═════════ */

/* ───────── GPU 전용 그림 부품 (최대 3개, gpu3 접두어) ───────── */
ART.gpu3Die=(w,d,h,o)=>{
  const m=mat(o,"navy"), st=o.st||"ok", base=Math.max(8,h*.3), rows=o.rows||2, cols=o.cols||4, lit=o.lit??(st==="off"?0:rows*cols);
  let s=cube(0,0,0,w,d,base,MAT.teal);
  for(let i=0;i<6;i++) s+=onF(w*(.08+i*.15),0,w*.09,base*.65,d,"#e8be63")+onR(d*(.08+i*.15),0,d*.09,base*.65,w,"#cfa146");
  s+=cube(w*.08,d*.08,base,w*.84,d*.84,h-base,m)+onT(w*.13,d*.13,w*.74,d*.74,h,"rgba(255,255,255,.14)");
  const cw=(w*.68)/cols, cd=(d*.68)/rows;
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
    const idx=r*cols+c, on=st!=="off"&&idx<lit;
    s+=onT(w*.16+c*cw+1.5,d*.16+r*cd+1.5,cw-3,cd-3,h,on?(st==="bad"?"#ff7a66":st==="busy"?"#ffd25e":"#6ee398"):"#2e3a52",'class="k"');
  }
  if(o.tag) s+=word(o.tag,"F",w*.5,d,base+(h-base)*.45,o.fs||15,"#fff",1);
  return s;
};
SIZE.gpu3Die=[132,112,34];

ART.gpu3Ram=(w,d,h,o)=>{
  const m=mat(o,"navy"), st=o.st||"ok", segs=o.segs||8, used=o.used||null, pinH=Math.max(7,h*.14);
  let s=cube(w*.03,d*.1,0,w*.94,d*.8,pinH,MAT.steel);
  const pn=Math.min(10,Math.max(4,Math.floor(w/14)));
  for(let i=0;i<pn;i++) s+=onF(w*(.06+i*.88/pn),0,w*.6/pn,pinH*.85,d*.9,"#e8be63");
  s+=cube(0,0,pinH,w,d,h-pinH,m)+onT(w*.06,d*.18,w*.88,d*.64,h,"rgba(255,255,255,.18)");
  const bh=h-pinH, gw=(w*.88)/segs;
  for(let i=0;i<segs;i++){
    const v=used?used[i]:(st==="off"?0:1);
    const fill=v===2?"#ff6b57":v===3?"#5fe08a":v===1?"#ffc94d":v===4?"#7cc4ff":"#19233c";
    s+=onF(w*.06+i*gw+1.2,pinH+bh*.18,gw-2.4,bh*.62,d,fill,'class="k"');
  }
  if(o.tag) s+=word(o.tag,"T",w*.5,d*.5,h,o.fs||14,"#fff");
  return s;
};
SIZE.gpu3Ram=[152,48,72];

ART.gpu3Bank=(w,d,h,o)=>{
  const m=mat(o,"navy"), st=o.st||"ok", cnt=o.cnt||0, cap=o.cap||4;
  let s=cube(0,0,0,w,d,h,m)+onT(w*.12,d*.12,w*.76,d*.76,h,"rgba(255,255,255,.16)");
  s+=onF(w*.14,h*.1,w*.72,h*.66,d,"#141e36",'class="k"');
  const step=(h*.6)/cap;
  for(let i=0;i<Math.min(cnt,cap);i++){
    const col=cnt>1?(i===0?"#ffc94d":"#ff6b57"):"#5fe08a";
    s+=onF(w*.2,h*.13+i*step,w*.6,step*.76,d,col,'class="k"');
  }
  s+=onF(w*.34,h*.82,w*.32,h*.1,d,LED[st],st==="off"?NOL:'class="n led"');
  if(o.tag!==undefined) s+=word(String(o.tag),"T",w*.5,d*.5,h,o.fs||15,"#fff",1);
  return s;
};
SIZE.gpu3Bank=[44,68,92];

/* ───────── 레슨 1: GPU의 메모리 계단 ───────── */
const MEMHIER=(()=>{
  // 대략 예시 값 (GPU마다 달라요)
  const TIERS=[
    {name:"레지스터",lat:1,size:"스레드당 수십 개",who:"스레드 혼자",analogy:"손안의 메모지",desc:"가장 빠르고 작아요. 스레드가 계산하는 동안 쓰는 지역 변수가 여기에 놓여요.",m:"sun",art:"chip"},
    {name:"공유 메모리",lat:25,size:"블록당 수십 KB",who:"같은 블록 함께",analogy:"작업실 선반",desc:"같은 블록 스레드끼리 값을 나누는 빠른 공간이에요. 칩 안에 있어 아주 가까워요.",m:"green",art:"gpu3Ram"},
    {name:"L2 캐시",lat:200,size:"칩당 수~수십 MB",who:"칩 안 모든 SM",analogy:"복도 공용 보관함",desc:"자주 쓰는 전역 메모리 값을 하드웨어가 알아서 잠깐 담아 두는 곳이에요.",m:"violet",art:"drawers"},
    {name:"전역 메모리",lat:400,size:"수~수십 GB",who:"GPU 전체 + CPU",analogy:"멀리 있는 큰 창고",desc:"가장 크지만 가장 멀어요. 입력과 출력 배열은 대부분 여기서 시작해요.",m:"navy",art:"db"}
  ];
  const CODES=[
    {label:"float sum = 0;",tier:0,code:`float sum = 0.0f;\nsum += x * 2.0f;`,why:"함수 안의 보통 지역 변수는 <b>레지스터</b>에 들어가요. 스레드마다 자기 것을 써요."},
    {label:"__shared__ float buf[64];",tier:1,code:`__shared__ float buf[64];\nbuf[threadIdx.x] = a[i];`,why:"<b>__shared__</b>를 붙이면 <b>공유 메모리</b>에 생겨요. 같은 블록 스레드가 함께 봐요."},
    {label:"float v = a[tid];",tier:3,code:`__global__ void f(float *a) {\n  float v = a[tid];\n}`,why:"커널로 넘긴 포인터 <code>a</code>는 <b>전역 메모리</b>를 가리켜요. 읽을 때 L2 캐시를 거쳐요."},
    {label:"float arr[64]; arr[k]",tier:3,code:`float arr[64];\nfloat v = arr[k]; // k는 실행 때 결정`,why:"실행 때 번호가 정해지는 큰 지역 배열은 레지스터에 못 담아 <b>전역 쪽 지역 영역</b>으로 흘러요."}
  ];
  const CASES_DATA=[
    {item:"반복문 안에서 계속 더하는 합계",short:"임시 합계",want:0,hint:"스레드 혼자 매번 고치는 작은 값이에요."},
    {item:"같은 블록 이웃과 8번 나눠 읽을 조각",short:"블록 공유 조각",want:1,hint:"블록 안 여럿이 함께 재사용할 값이에요."},
    {item:"수백만 개 숫자가 담긴 원본 입력 배열",short:"원본 입력 배열",want:3,hint:"크기가 커서 칩 안 메모리에 다 못 들어가요."},
    {item:"커널이 끝난 뒤 CPU로 돌려줄 결과",short:"결과 출력 배열",want:3,hint:"커널이 끝나도 남아 있어야 해요."}
  ];
  const SIZES=[
    {t:"256B",kb:.25,fit:[1,1,1,1],msg:"아주 작아요. 레지스터부터 전역 메모리까지 어디든 들어가요."},
    {t:"32KB",kb:32,fit:[0,1,1,1],msg:"레지스터에는 못 담아요. <b>공유 메모리</b>에 딱 맞는 크기예요."},
    {t:"8MB",kb:8192,fit:[0,0,1,1],msg:"공유 메모리보다 커요. <b>L2 캐시</b>와 전역 메모리에 담겨요."},
    {t:"4GB",kb:4e6,fit:[0,0,0,1],msg:"칩 안 메모리를 훌쩍 넘어요. <b>전역 메모리</b>에 두고 조금씩 불러와요."}
  ];
  const tierPart=(i,cx,cy,o={})=>{
    if(i===0) return part("chip","t0",cx,cy,{w:78,d:78,h:28,m:"sun",tag:"Reg",text:"Reg",fs:18,...o});
    if(i===1) return part("gpu3Ram","t1",cx,cy,{w:104,d:46,h:62,m:"green",segs:6,used:[3,3,3,3,3,3],tag:"SMEM",...o});
    if(i===2) return part("drawers","t2",cx,cy,{w:100,d:62,h:84,m:"violet",r:3,c:3,...o});
    return part("db","t3",cx,cy,{w:104,d:104,h:108,m:"navy",n:4,...o});
  };
  return {
    id:"gpu-memory",title:"GPU의 메모리 계단",sub:"빠를수록 작고, 클수록 멀어요. 자료를 알맞은 층에 둬야 빨라져요.",
    legend:"지연과 크기는 이해를 돕기 위한 대략 예시예요. GPU마다 달라요.",
    key:"레지스터 공유 메모리 L2 캐시 전역 메모리 계층 지연 __shared__ 지역 변수",
    init:()=>({step:0,tier:0,reads:4,code:0,dc:0,pick:-1,reuse:6,hold:0,sz:1}),
    enter:S=>{ S.pick=-1; },
    changed:(S,k)=>{ if(k==="dc") S.pick=-1; },
    goals:[["네 층 메모리 계단",0],["층별 크기와 지연 비교",1],["코드 속 변수의 위치",3],["자료에 맞는 메모리 고르기",4],["레지스터 재사용 효과",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["메모리 층","4단계",0],["규칙","가까울수록 빨라요",1]];
      if(s===1) return [["고른 층",TIERS[S.tier].name,1],["대략 지연",`약 ${TIERS[S.tier].lat}사이클`,0],["공유 범위",TIERS[S.tier].who,0]];
      if(s===2){ const cyc=TIERS[S.tier].lat*S.reads; return [["고른 층",TIERS[S.tier].name,0],["총 기다림",`약 ${num(cyc)}사이클`,1],["레지스터 대비",`${TIERS[S.tier].lat}배`,0]]; }
      if(s===3) return [["선언",CODES[S.code].label.split(" ")[0],0],["사는 곳",TIERS[CODES[S.code].tier].name,1]];
      if(s===4){ const ok=S.pick===CASES_DATA[S.dc].want; return [["판정",S.pick<0?"골라 보세요":ok?"딱 맞아요!":"다시 생각해 봐요",1]]; }
      if(s===5){ const raw=S.reuse*400, cached=400+(S.reuse-1); return [["매번 전역",`약 ${num(raw)}사이클`,0],["레지스터 보관",`약 ${num(cached)}사이클`,1]]; }
      return [["자료 크기",SIZES[S.sz].t,0],["들어가는 층",`${SIZES[S.sz].fit.filter(Boolean).length} / 4곳`,1]];
    },
    steps:[
      {n:"네 층 계단",k:"개념",h:"가까울수록 빠르고, 멀수록 커요",
       b:`<p>요리할 때 자주 쓰는 소금은 손 옆에, 큰 쌀 포대는 창고에 둬요. GPU도 <b>레지스터 → 공유 메모리 → L2 캐시 → 전역 메모리</b> 계단으로 나뉘어요.</p><p>위로 갈수록 작고 빠르며, 아래로 갈수록 크고 느려요.</p>`,
       r:`정확한 크기와 지연은 GPU 세대마다 달라요. 하지만 계단 순서와 큰 차이는 어느 GPU나 비슷해요.`,
       scene:()=>{
         const xs=[-270,-95,85,270], B=xs.map((x,i)=>tierPart(i,x,0));
         return {B,W:[link(B[0],B[1],{flow:go2(1,"green",2)}),link(B[1],B[2],{flow:go2(1.8,"sun",2)}),link(B[2],B[3],{flow:go2(3,"bad",1)})],
           L:[above(B[0],"레지스터",{tone:"sun"}),under(B[1],"공유 메모리",{tone:"ok"}),above(B[2],"L2 캐시"),under(B[3],"전역 메모리")]};
       }},
      {n:"층 눌러 보기",k:"직접 해보기",h:"각 층의 크기와 범위를 살펴봐요",
       b:`<p>그림 속 메모리를 직접 누르거나 아래 단추로 골라 보세요. 누가 함께 쓰는지와 대략 지연이 달라져요.</p>`,
       c:S=>{ const t=TIERS[S.tier]; return ctl(picks("어느 층을 볼까요?","tier",TIERS.map(x=>x.name),S.tier))+`<p><b>${t.analogy}</b> 같은 곳이에요. ${t.desc}</p><p>크기: <b>${t.size}</b> · 지연: <b>약 ${t.lat}사이클</b></p>`; },
       scene:S=>{
         const xs=[-270,-95,85,270], B=xs.map((x,i)=>tierPart(i,x,0,{hit:["tier",i],st:i===S.tier?"ok":"off",m:i===S.tier?TIERS[i].m:"steel"}));
         const curT=B[S.tier];
         return {B,L:[above(curT,`${TIERS[S.tier].name} · 약 ${TIERS[S.tier].lat}사이클`,{tone:"sun"}),under(curT,TIERS[S.tier].who,{tone:"ok"})],V:[[-300,0,150],[300,0,150]]};
       }},
      {n:"기다림 셈",k:"직접 해보기",h:"같은 읽기라도 기다림이 수백 배예요",
       b:`<p>레지스터는 약 <b>1사이클</b>, 전역은 약 <b>400사이클</b> 걸린다고 해 봐요(예시).</p>`,
       c:S=>{ const t=TIERS[S.tier], cyc=t.lat*S.reads; return ctl(picks("어디서 읽을까요?","tier",TIERS.map(x=>x.name),S.tier)+GAP+range("읽는 횟수","reads",S.reads,1,16,1,S.reads+"번","1번","16번"))+`<p>${S.reads}번 읽으면 약 <b>${num(cyc)}사이클</b>이에요. ${S.tier===3?"계산보다 기다림이 훨씬 길어져요.":S.tier===0?"여러 번 읽어도 눈 깜짝할 사이예요.":"전역 메모리보다 훨씬 짧아요."}</p>`; },
       r:`워프 전환으로 기다림을 숨기지만, 전역 읽기가 너무 많으면 병목이 돼요.`,
       scene:S=>{
         const cpu=part("gpu3Die","sm",-250,0,{st:S.tier===3?"busy":"ok",tag:"SM"}), mem=tierPart(S.tier,0,0), cyc=TIERS[S.tier].lat*S.reads;
         const b=part("bar","wait",235,0,{w:74,d:64,h:Math.max(8,Math.min(200,Math.sqrt(cyc)*2.5)),m:S.tier===3?"bad":S.tier===2?"violet":S.tier===1?"green":"sun",grow:1});
         return {B:[cpu,mem,b],W:[{...link(cpu,mem),flow:go2(.6+S.tier*.9,S.tier===3?"bad":"sun",S.tier===3?1:3)}],
           L:[under(cpu,"스레드"),above(mem,TIERS[S.tier].name),above(b,`약 ${num(cyc)}사이클`,{tone:S.tier===3?"bad":"sun"})],V:[[235,0,210]]};
       }},
      {n:"코드에서 찾기",k:"직접 해보기",h:"이 변수는 어느 층에 살까요?",
       b:`<p>CUDA C에서는 변수를 어떻게 적느냐에 따라 놓이는 메모리가 정해져요. 짧은 코드를 골라 확인해 봐요.</p>`,
       c:S=>{ const q=CODES[S.code]; return ctl(picks("코드 조각","code",["지역 변수","__shared__","전역 포인터","큰 지역 배열"],S.code))+`<div class="term"><div class="log">${esc(q.code)}</div></div><p>${q.why}</p>`; },
       scene:S=>{
         const q=CODES[S.code], doc=part("doc","cd",-270,0,{w:62,d:24,h:78,m:"white"});
         const ys=[-195,-65,65,195], ts=[0,1,2,3].map(i=>tierPart(i,150,ys[i],{w:i===0?66:86,d:i===1?38:54,h:i===0?26:i===3?70:52,st:i===q.tier?"ok":"off",m:i===q.tier?TIERS[i].m:"steel"}));
         return {B:[doc,...ts],W:ts.map((b,i)=>({...link(doc,b,{at:-60}),tone:i===q.tier?"sun":"mute",flow:i===q.tier?go2(1.1,"sun",2):null})),
           L:[above(doc,"CUDA 코드",{tone:"sun"}),{id:"dst",x:265,y:ys[q.tier],z:40,dy:0,text:TIERS[q.tier].name,tone:"ok"}]};
       }},
      {n:"어디에 둘까",k:"직접 해보기",h:"자료에 알맞은 메모리를 골라요",
       b:`<p>자료의 크기와 누가 함께 쓰는지를 보고 가장 알맞은 층을 골라 보세요.</p>`,
       c:S=>{
         const q=CASES_DATA[S.dc], ok=S.pick===q.want;
         return ctl(picks("자료 고르기","dc",["임시 합계","블록 조각","원본 배열","결과 저장"],S.dc)+GAP+picks("어느 층에 둘까요?","pick",["레지스터","공유 메모리","L2 캐시","전역 메모리"],S.pick))
           +`<p>${S.pick<0?`${q.item}: ${q.hint}`:ok?`<b>맞아요!</b> ${TIERS[q.want].name}에 두는 게 가장 알맞아요.`:`${TIERS[S.pick].name}보다 <b>${TIERS[q.want].name}</b> 쪽이 더 알맞아요. ${q.hint}`}</p>`;
       },
       scene:S=>{
         const q=CASES_DATA[S.dc], ok=S.pick===q.want, pkg=part("pack","pk",-240,0,{w:62,d:54,h:46,m:S.pick<0?"sun":ok?"green":"bad",text:"자료",fs:15});
         const dst=S.pick<0?tierPart(q.want,150,0,{st:"off",m:"steel"}):tierPart(S.pick,150,0,{st:ok?"ok":"bad",m:ok?TIERS[S.pick].m:"bad"});
         return {B:[pkg,dst],W:[{...link(pkg,dst),tone:S.pick<0?"road":ok?"acc":"cut",flow:S.pick>=0&&ok?go2(1.1,"green",2):null}],
           L:[above(pkg,q.short,{tone:"sun"}),above(dst,S.pick<0?"어느 층?":ok?`${TIERS[S.pick].name} 적합`:`${TIERS[S.pick].name} 안 맞음`,{tone:S.pick<0?"mute":ok?"ok":"bad"})]};
       }},
      {n:"레지스터 보관",k:"직접 해보기",h:"같은 값은 레지스터에 담아 써요",
       b:`<p><code>a[i]</code>를 반복문 안에서 여러 번 쓴다면, 매번 전역에서 읽지 말고 <b>지역 변수에 한 번 담아</b> 재사용해요.</p>`,
       c:S=>{
         const raw=S.reuse*400, cached=400+(S.reuse-1), save=raw-cached;
         return ctl(range("같은 값을 쓰는 횟수","reuse",S.reuse,1,8,1,S.reuse+"번","1번","8번")+picks("읽는 방식","hold",["매번 전역에서","레지스터에 담기"],S.hold))
           +`<p>${S.hold?`전역에서 딱 1번(400) 읽고 나머지는 레지스터(1씩)로 써서 약 <b>${num(cached)}사이클</b>이에요. ${S.reuse>1?`${num(save)}사이클 줄었어요!`:"1번만 쓸 때는 똑같아요."}`:`전역 메모리를 ${S.reuse}번 왕복해 약 <b>${num(raw)}사이클</b> 기다려요.`}</p>`;
       },
       scene:S=>{
         const sm=part("gpu3Die","sm",-250,0,{st:S.hold?"ok":"busy",tag:"스레드"}), reg=part("chip","reg",-30,0,{m:S.hold?"sun":"off",text:"v",fs:22}), gm=part("db","gm",220,0,{m:"navy",st:S.hold?"ok":"busy"});
         return {B:[sm,reg,gm],W:[{...link(sm,reg),flow:S.hold?go2(.7,"green",3):null},{...link(reg,gm,{back:1}),flow:S.hold?go2(3.6,"sun",1):go2(.9,"bad",Math.min(4,S.reuse))}],
           L:[under(sm,"계산"),above(reg,S.hold?`v 재사용 ${S.reuse}번`:"안 씀",{tone:S.hold?"sun":"mute"}),under(gm,S.hold?"1번만 읽음":`${S.reuse}번 왕복`,{tone:S.hold?"ok":"bad"})]};
       }},
      {n:"크기의 벽",k:"직접 해보기",h:"빠른 층은 작아서 다 못 담아요",
       b:`<p>자료 크기를 키워 보세요. 빠른 층일수록 금세 넘쳐서, 결국 <b>전역 메모리를 잘 읽는 기술</b>이 필요해져요.</p>`,
       c:S=>{ const z=SIZES[S.sz]; return ctl(picks("자료 크기","sz",SIZES.map(x=>x.t),S.sz))+`<p>${z.msg}</p>`; },
       r:`전역 메모리를 피할 수 없으니, 다음 레슨에서는 전역 메모리에서 한 번에 많이 가져오는 ‘메모리 합치기’를 배워요.`,
       scene:S=>{
         const z=SIZES[S.sz], xs=[-270,-95,85,270];
         const B=xs.map((x,i)=>tierPart(i,x,0,{st:z.fit[i]?"ok":"bad",m:z.fit[i]?TIERS[i].m:"bad"}));
         return {B,L:xs.map((x,i)=>i%2?under(B[i],z.fit[i]?"들어감":"넘침",{tone:z.fit[i]?"ok":"bad"}):above(B[i],z.fit[i]?"들어감":"넘침",{tone:z.fit[i]?"ok":"bad"}))};
       }}
    ]
  };
})();

/* ───────── 레슨 2: 메모리 합치기 ───────── */
const COALESCE=(()=>{
  const STRIDES=[1,2,4,8,16,32];
  // 128B 묶음(=float 32개) 기준으로 거래 수와 유효 비율 계산
  const txOf=addrs=>new Set(addrs.map(a=>Math.floor(a/32))).size;
  const effOf=tx=>1/tx;
  const initPicked=()=>seq(32,i=>0); // 각 스레드가 어느 128B 묶음(0~3)을 찍었는지
  const PATS=[
    {n:"이어짐 a[t]",fn:t=>t,msg:"주소 0~31이 <b>한 묶음(0번)</b> 안에 다 들어 있어요. 거래 <b>1번</b>으로 끝나요."},
    {n:"거꾸로 a[31-t]",fn:t=>31-t,msg:"순서가 거꾸로여도 모두 0번 묶음 안이에요! <b>순서와 상관없이 거래 1번</b>이에요."},
    {n:"한 칸 밀림 a[t+1]",fn:t=>t+1,msg:"31번 스레드가 32번 주소(1번 묶음)로 넘어가요. 경계를 걸쳐 <b>거래 2번</b>이 돼요."},
    {n:"반씩 멀어짐",fn:t=>t<16?t:64+t,msg:"앞 절반은 0번 묶음, 뒤 절반은 2번 묶음에 있어요. <b>거래 2번</b>, 쓴 비율 50%예요."}
  ];
  const ELEM=[{t:"4B (float)",b:4},{t:"8B (double)",b:8},{t:"16B (float4)",b:16}];
  const strideTx=(stride,eb)=>{ const s=new Set(); for(let t=0;t<32;t++) s.add(Math.floor(t*stride*eb/128)); return s.size; };
  const toneBlock=["acc","sun","violet","bad"];
  const matBlock=["acc","sun","violet","bad"];
  return {
    id:"coalescing",title:"메모리 합치기",sub:"워프 32명의 요청을 한 상자에 묶어 가져오면 메모리 거래가 확 줄어요.",
    legend:SIM,key:"메모리 합치기 coalescing 워프 32 거래 스트라이드 stride AoS SoA 행 우선 열 우선 효율",
    init:()=>({step:0,blk:initPicked(),pre:0,tap:-1,pat:0,si:0,eb:0,soa:0,col:0}),
    enter:S=>{ S.tap=-1; },
    changed:(S,k)=>{
      if(k==="tap"&&S.tap>=0){ S.blk=S.blk.slice(); S.blk[S.tap]=(S.blk[S.tap]+1)%4; S.tap=-1; S.pre=-1; }
      if(k==="pre"){
        S.blk=S.pre===0?seq(32,()=>0):S.pre===1?seq(32,i=>i===31?1:0):S.pre===2?seq(32,i=>i<16?0:1):seq(32,i=>i%4);
      }
    },
    goals:[["묶음으로 가져오는 원리",0],["주소 32개 찍어 거래 세기",1],["순서와 정렬 경계",2],["간격(스트라이드)과 효율",3],["AoS와 SoA, 행과 열 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["워프 스레드","32개",0],["128B 묶음","float 32개",1]];
      if(s===1){ const tx=new Set(S.blk).size; return [["메모리 거래",tx+"번",1],["읽은 바이트",`${tx*128}B`,0],["쓴 비율",pct(1/tx),1]]; }
      if(s===2){ const addrs=seq(32,PATS[S.pat].fn), tx=txOf(addrs); return [["메모리 거래",tx+"번",1],["쓴 비율",pct(effOf(tx)),1]]; }
      if(s===3){ const st=STRIDES[S.si], tx=txOf(seq(32,t=>t*st)); return [["간격(stride)",st+"칸",0],["메모리 거래",tx+"번",1],["쓴 비율",pct(effOf(tx)),1]]; }
      if(s===4){ const st=STRIDES[S.si], eb=ELEM[S.eb].b, tx=strideTx(st,eb), need=32*eb, got=tx*128; return [["필요한 양",need+"B",0],["실제 옮긴 양",got+"B",0],["쓴 비율",pct(need/got),1]]; }
      if(s===5){ const tx=S.soa?1:4; return [["배치",S.soa?"배열 구조체(SoA)":"구조체 배열(AoS)",0],["메모리 거래",tx+"번",1],["쓴 비율",pct(1/tx),1]]; }
      const tx=S.col?32:1; return [["방향",S.col?"세로(열) 읽기":"가로(행) 읽기",0],["메모리 거래",tx+"번",1],["쓴 비율",pct(1/tx),1]];
    },
    steps:[
      {n:"묶음 배송",k:"개념",h:"32명 요청을 한 상자에 묶어 와요",legend:EX,
       b:`<p>아파트 32가구가 택배를 시켰어요. 옆집끼리 이어져 있으면 트럭 한 대로 끝나요. GPU도 워프 32명의 주소를 <b>128바이트 묶음</b>으로 합쳐 가져와요.</p><p>이걸 <b>메모리 합치기</b>(coalescing)라고 해요.</p>`,
       r:`실제 GPU는 128바이트 캐시 줄이나 32바이트 조각(섹터) 단위로 묶어 와요. 어느 쪽이든 주소가 이어질수록 거래가 줄어요.`,
       scene:()=>{
         const w=part("gpu3Die","warp",-240,0,{rows:2,cols:4,tag:"워프 32",m:"acc"});
         const m0=part("gpu3Ram","m0",140,-105,{segs:8,used:[1,1,1,1,1,1,1,1],m:"acc",tag:"묶음 0"});
         const m1=part("gpu3Ram","m1",140,15,{segs:8,used:[0,0,0,0,0,0,0,0],st:"off",tag:"묶음 1"});
         const m2=part("gpu3Ram","m2",140,135,{segs:8,used:[0,0,0,0,0,0,0,0],st:"off",tag:"묶음 2"});
         return {B:[w,m0,m1,m2],W:[{...link(w,m0,{at:-50}),flow:go2(1.1,"sun",3)},link(w,m1,{at:-50,tone:"mute"}),link(w,m2,{at:-50,tone:"mute"})],
           L:[under(w,"워프 32 스레드"),above(m0,"거래 1번으로 32개 모두!",{tone:"ok"}),under(m2,"안 쓴 묶음",{tone:"mute"})]};
       }},
      {n:"주소 32개 찍기",k:"직접 해보기",h:"스레드 32명의 주소를 직접 눌러 봐요",
       b:`<p>그림의 32칸은 워프 스레드 <b>0~31번</b>이에요. 칸을 눌러 묶음(B0~B3)을 바꿔 보세요. 한 명만 다른 묶음으로 가도 거래가 늘어요.</p>`,
       c:S=>{
         const tx=new Set(S.blk).size;
         return ctl(picks("빠른 예시","pre",["이어지게","1명만 딴 곳","반씩","네 곳"],S.pre))
           +`<p>건드린 묶음이 <b>${tx}곳</b>이라 거래 <b>${tx}번</b>(${tx*128}B)이 필요해요. 실제 쓴 건 128B뿐이라 효율은 <b>${pct(1/tx)}</b>예요.</p>`;
       },
       scene:S=>{
         const B=seq(32,i=>{
           const r=Math.floor(i/8), c=i%8, bk=S.blk[i];
           return {id:"t"+i,x:-248+c*64,y:-120+r*64,z:0,w:48,d:48,h:14+bk*4,top:`${i}:B${bk}`,ts:12,tone:toneBlock[bk]+" thin mono",hit:["tap",i]};
         });
         const tx=new Set(S.blk).size;
         return {B,L:[{id:"top",x:-210,y:-210,z:0,dy:-36,text:`워프 32개 요청 → 거래 ${tx}번 (${pct(1/tx)})`,tone:tx===1?"ok":tx>2?"bad":"sun"},{id:"bot",x:184,y:184,z:0,dy:36,text:"칸을 눌러 묶음 B0~B3 바꾸기",tone:"mute"}],V:[[-250,-125,0],[250,125,30]]};
       }},
      {n:"순서와 경계",k:"직접 해보기",h:"거꾸로 읽어도 되고, 한 칸 밀리면 늘어요",
       b:`<p>합치기는 번호 순서보다 <b>같은 묶음 안에 모였는지</b>가 중요해요. 네 가지 패턴을 비교해 봐요.</p>`,
       c:S=>{ const p=PATS[S.pat]; return ctl(picks("접근 패턴","pat",PATS.map(x=>x.n),S.pat))+`<p>${p.msg}</p>`; },
       r:`메모리 묶음은 0, 32, 64처럼 32칸(128B) 경계로 잘려 있어요. 그래서 시작 주소가 딱 맞게 정렬될수록 유리해요.`,
       scene:S=>{
         const addrs=seq(32,PATS[S.pat].fn), usedBy=seq(3,b=>seq(8,g=>addrs.some(a=>a>=b*32+g*4&&a<b*32+(g+1)*4)?1:0));
         const w=part("gpu3Die","warp",-245,0,{tag:"워프 32",m:"acc"});
         const ms=seq(3,b=>{ const on=usedBy[b].some(Boolean); return part("gpu3Ram","m"+b,140,(b-1)*135,{segs:8,used:usedBy[b],m:on?"acc":"steel",st:on?"ok":"off",tag:`묶음 ${b}`}); });
         const tx=txOf(addrs);
         return {B:[w,...ms],W:ms.map((m,b)=>({...link(w,m,{at:-55}),tone:usedBy[b].some(Boolean)?"sun":"mute",flow:usedBy[b].some(Boolean)?go2(1.2,tx>1?"bad":"sun",2):null})),
           L:[under(w,PATS[S.pat].n),above(ms[0],`거래 ${tx}번 · 쓴 비율 ${pct(1/tx)}`,{tone:tx===1?"ok":"bad"})]};
       }},
      {n:"간격 늘리기",k:"직접 해보기",h:"몇 칸씩 건너뛰면 거래가 확 늘어요",
       b:`<p>스레드 <code>t</code>가 <code>a[t × 간격]</code>을 읽어요. 간격(<b>스트라이드</b>) 슬라이더를 올려 거래 수와 효율을 보세요.</p>`,
       c:S=>{
         const st=STRIDES[S.si], tx=txOf(seq(32,t=>t*st));
         return ctl(range("간격 (stride)","si",S.si,0,5,1,st+"칸","1칸 (이어짐)","32칸 (흩어짐)"))
           +`<p>거래 <b>${tx}번</b>으로 ${num(tx*128)}B를 가져와 128B만 써요. 효율은 <b>${pct(1/tx)}</b>예요. ${st===1?"가장 이상적인 합치기예요!":st>=16?"대부분 버리는 데이터를 실어 나르고 있어요.":"간격이 두 배가 될 때마다 거래도 두 배로 늘어요."}</p>`;
       },
       scene:S=>{
         const st=STRIDES[S.si], tx=txOf(seq(32,t=>t*st));
         // 앞쪽 4개 묶음의 채워짐 표시 + 오른쪽 거래 수 막대
         const ms=seq(4,b=>{
           const used=seq(8,g=>{ const lo=b*32+g*4, hi=lo+4; let hit=0; for(let t=0;t<32;t++){ const a=t*st; if(a>=lo&&a<hi) hit=1; } return hit; });
           const on=used.some(Boolean);
           return part("gpu3Ram","r"+b,-145,-120+b*82,{w:148,d:42,h:50,segs:8,used,m:on?(tx>4?"bad":"acc"):"steel",st:on?"ok":"off",tag:`묶음 ${b}`});
         });
         const barTx=part("bar","btx",125,20,{w:68,d:62,h:Math.max(12,tx*6),m:tx===1?"green":tx<=4?"sun":"bad",grow:1});
         const barEf=part("bar","bef",255,20,{w:68,d:62,h:Math.max(6,192/tx),m:"acc",grow:1});
         return {B:[...ms,barTx,barEf],L:[above(ms[0],`간격 ${st}칸`,{tone:"sun"}),above(barTx,`거래 ${tx}번`,{tone:tx===1?"ok":"bad"}),under(barEf,`쓴 비율 ${pct(1/tx)}`,{tone:"sun"})],V:[[190,20,210]]};
       }},
      {n:"쓴 비율 셈",k:"직접 해보기",h:"원소 크기와 간격으로 낭비를 계산해요",
       b:`<p>필요한 바이트는 <code>32 × 원소 크기</code>예요. 실제 옮긴 바이트는 <code>거래 수 × 128B</code>예요.</p>`,
       c:S=>{
         const st=STRIDES[S.si], eb=ELEM[S.eb].b, tx=strideTx(st,eb), need=32*eb, got=tx*128, waste=got-need;
         return ctl(picks("원소 크기","eb",ELEM.map(x=>x.t),S.eb)+GAP+range("간격 (stride)","si",S.si,0,5,1,st+"칸","1칸","32칸"))
           +`<p>필요한 건 <b>${num(need)}B</b>인데 <b>${num(got)}B</b>를 옮겨요. ${waste?`<b>${num(waste)}B</b>가 길 위에서 버려져요(효율 ${pct(need/got)}).`:"버리는 바이트가 <b>0B</b>예요(효율 100%)."}</p>`;
       },
       scene:S=>{
         const st=STRIDES[S.si], eb=ELEM[S.eb].b, tx=strideTx(st,eb), need=32*eb, got=tx*128, mx=Math.max(got,512);
         const b1=part("bar","need",-165,0,{w:92,d:80,h:Math.max(10,need/mx*190),m:"green",grow:1});
         const b2=part("bar","got",165,0,{w:92,d:80,h:Math.max(10,got/mx*190),m:got>need?"bad":"acc",grow:1});
         return {B:[b1,b2],L:[above(b1,`쓴 양 ${num(need)}B`,{tone:"ok"}),above(b2,`옮긴 양 ${num(got)}B`,{tone:got>need?"bad":"sun"}),under(b1,`쓴 비율 ${pct(need/got)}`)],V:[[0,0,210]]};
       }},
      {n:"AoS vs SoA",k:"직접 해보기",h:"같은 자료도 묶는 모양에 따라 달라요",
       b:`<p>입자마다 <code>x, y, z, w</code> 4개 값이 있는데 커널은 <b>x만</b> 읽어요. 메모리에 줄 세우는 방법을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("메모리 배치","soa",["구조체 배열 (AoS)","배열 구조체 (SoA)"],S.soa))
         +`<p>${S.soa?"<code>x</code>끼리 한 줄로 모아 둬서 간격이 <b>1칸</b>이에요. 거래 <b>1번</b>(효율 100%)으로 끝나요.":"<code>x,y,z,w</code>가 번갈아 놓여 <code>x</code>만 읽으면 간격이 <b>4칸</b>이에요. 거래 <b>4번</b>(효율 25%)이 들어요."}</p>`,
       r:`GPU에서는 구조체 배열(AoS)을 배열 구조체(SoA)로 바꾸는 것만으로 메모리 속도가 크게 오르기도 해요.`,
       scene:S=>{
         const w=part("gpu3Die","warp",-245,0,{tag:"x만 읽기",m:"acc"});
         const u0=S.soa?[1,1,1,1,1,1,1,1]:[1,0,0,0,1,0,0,0];
         const m0=part("gpu3Ram","a0",130,-130,{segs:8,used:u0,m:S.soa?"green":"bad",tag:S.soa?"x0..x31":"x,y,z,w"});
         const m1=part("gpu3Ram","a1",130,0,{segs:8,used:S.soa?[0,0,0,0,0,0,0,0]:[1,0,0,0,1,0,0,0],m:S.soa?"steel":"bad",st:S.soa?"off":"ok",tag:S.soa?"y0..y31":"x,y,z,w"});
         const m2=part("gpu3Ram","a2",130,130,{segs:8,used:S.soa?[0,0,0,0,0,0,0,0]:[1,0,0,0,1,0,0,0],m:S.soa?"steel":"bad",st:S.soa?"off":"ok",tag:S.soa?"z0..z31":"x,y,z,w"});
         return {B:[w,m0,m1,m2],W:[{...link(w,m0,{at:-55}),flow:go2(1.1,S.soa?"green":"bad",2)},{...link(w,m1,{at:-55}),tone:S.soa?"mute":"bad",flow:S.soa?null:go2(1.4,"bad",1)},{...link(w,m2,{at:-55}),tone:S.soa?"mute":"bad",flow:S.soa?null:go2(1.6,"bad",1)}],
           L:[under(w,"워프 32"),above(m0,S.soa?"SoA: 1번 거래 (100%)":"AoS: 4번 거래 (25%)",{tone:S.soa?"ok":"bad"})]};
       }},
      {n:"행과 열",k:"직접 해보기",h:"2차원 표는 가로로 읽어야 합쳐져요",
       b:`<p>2차원 배열은 메모리에 <b>가로(행) 순서</b>로 펴서 저장돼요. 워프가 가로 한 줄을 읽을 때와 세로 한 줄을 읽을 때를 비교해요.</p>`,
       c:S=>ctl(picks("읽는 방향","col",["가로(행)로 읽기","세로(열)로 읽기"],S.col))
         +`<p>${S.col?"세로(열)로 읽으면 한 칸 아래가 너비만큼 떨어져 있어요. 너비 32이면 <b>거래 32번(효율 3%)</b>이에요.":"가로(행)로 읽으면 바로 옆 칸이라 간격이 <b>1칸</b>이에요. <b>거래 1번(효율 100%)</b>이에요."}</p>`,
       r:`세로로 읽어야 할 때는 다음 레슨의 공유 메모리에 가로로 한 번에 올린 뒤 세로로 꺼내요.`,
       scene:S=>{
         const B=seq(36,i=>{
           const r=Math.floor(i/6), c=i%6, on=S.col?c===1:r===1;
           return {id:"g"+i,x:-163+c*56,y:-163+r*56,z:0,w:46,d:46,h:on?38:14,top:on?String(S.col?r:c):"",ts:16,tone:on?(S.col?"bad":"acc"):"thin"};
         });
         return {B,L:[{id:"h",x:-201,y:-201,z:0,dy:-36,text:S.col?"세로(열): 행마다 점프 → 거래 32번":"가로(행): 옆 칸 이어짐 → 거래 1번",tone:S.col?"bad":"ok"}],V:[[-170,-170,0],[170,170,50]]};
       }}
    ]
  };
})();

/* ───────── 레슨 3: 공유 메모리 ───────── */
const SHAREDMEM=(()=>{
  const BLKS=[32,64,128,256], STW=[3,5,7], SHKB=[4,8,16,32,48,64], SM_CAP=64, MAX_BLK=8;
  const ORD=[
    {t:"복사 → 기다림 → 계산",ok:1,msg:"<b>정답이에요!</b> 모두가 공유 메모리에 다 적을 때까지 기다린 뒤 이웃 칸을 읽어요."},
    {t:"복사 → 계산 → 기다림",ok:0,msg:"기다리기 전에 이웃 칸을 읽어서 <b>아직 안 적힌 빈 값</b>을 가져올 수 있어요."},
    {t:"기다림 → 복사 → 계산",ok:0,msg:"복사하기 전에 기다려서 소용이 없어요. 복사 끝난 직후에 기다려야 해요."}
  ];
  const fitBlocks=kb=>Math.min(MAX_BLK,Math.floor(SM_CAP/kb));
  return {
    id:"shared-memory",title:"공유 메모리",sub:"블록 안 스레드가 전역에서 한 번 퍼 와서 다 같이 나눠 쓰는 빠른 작업대예요.",
    legend:SIM,key:"공유 메모리 __shared__ __syncthreads 동기화 재사용 3점 평균 스텐실 점유율 경쟁",
    init:()=>({step:0,who:0,bi:2,reuse:8,ti:3,sw:0,ord:0,sync:0,late:1,kb:2}),
    enter:()=>{},
    goals:[["블록 전용 공동 작업대",0],["전역 읽기 줄이기 계산",2],["이웃 값 3점 평균",3],["__syncthreads() 순서와 오류",4],["공유 메모리 한계와 블록 수",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공유 범위","같은 블록만",1],["속도","전역보다 훨씬 빠름",0]];
      if(s===1) return [["쓰는 스레드","블록 0 · T0",0],["읽는 쪽",S.who?"블록 1 · T0":"블록 0 · T3",0],["보이나요?",S.who?"못 봐요":"볼 수 있어요",1]];
      if(s===2){ const n=BLKS[S.bi], g1=n*S.reuse, g2=n; return [["전역만 쓸 때",`${num(g1)}번 읽기`,0],["공유 메모리",`${num(g2)}번 전역 읽기`,1],["전역 읽기 감소",`${S.reuse}분의 1`,1]]; }
      if(s===3){ const w=STW[S.sw], g1=8*w, g2=8+w-1; return [["이웃 폭",w+"점 평균",0],["전역만",g1+"번 읽기",0],["공유 메모리",g2+"번 읽기",1]]; }
      if(s===4) return [["고른 순서",ORD[S.ord].ok?"안전해요":"위험해요",1]];
      if(s===5){ const bad=!S.sync&&S.late; return [["__syncthreads()",S.sync?"켬":"끔",0],["결과",bad?"오류 (옛 값 읽음)":"정상",1]]; }
      const kb=SHKB[S.kb], b=fitBlocks(kb); return [["블록당 사용",kb+"KB",0],["SM에 올라오는 블록",b+"개",1],["남는 공간",`${SM_CAP-b*kb}KB`,0]];
    },
    steps:[
      {n:"공동 작업대",k:"개념",h:"같은 블록 스레드가 같이 쓰는 책상이에요",legend:EX,
       b:`<p>블록 안 요리사들이 먼 창고(전역 메모리)에 매번 가지 않고, <b>방 가운데 조리대</b>에 재료를 꺼내 두고 나눠 써요.</p><p>이 방 전용 빠른 메모리가 <b>공유 메모리</b>예요. 다른 블록은 이 조리대를 볼 수 없어요.</p>`,
       r:`공유 메모리는 프로그래머가 직접 무엇을 담을지 정하는 ‘수동 캐시’ 역할을 해요.`,
       scene:()=>{
         const p0=part("pad","p0",-150,-95,{w:220,d:130,h:10,text:"블록 0"}), p1=part("pad","p1",-150,95,{w:220,d:130,h:10,text:"블록 1"});
         const d0=part("gpu3Die","d0",-200,-95,{z:10,w:92,d:76,h:28,m:"acc",tag:"T0.."}), s0=part("gpu3Ram","s0",-90,-95,{z:10,w:78,d:42,h:48,segs:4,used:[3,3,3,3],m:"green",tag:"SMEM"});
         const d1=part("gpu3Die","d1",-200,95,{z:10,w:92,d:76,h:28,m:"violet",tag:"T0.."}), s1=part("gpu3Ram","s1",-90,95,{z:10,w:78,d:42,h:48,segs:4,used:[1,1,1,1],m:"sun",tag:"SMEM"});
         const gm=part("db","gm",220,0,{w:104,d:104,h:100,m:"navy"});
         return {B:[p0,p1,d0,s0,d1,s1,gm],W:[{...link(s0,gm,{at:60,back:1}),flow:go2(2.2,"sun",1)},{...link(s1,gm,{at:60,back:1}),flow:go2(2.2,"sun",1)}],
           L:[above(s0,"블록 0 전용",{tone:"ok"}),under(s1,"블록 1 전용",{tone:"sun"}),under(gm,"전역 메모리")]};
       }},
      {n:"블록의 벽",k:"직접 해보기",h:"다른 블록의 공유 메모리는 못 봐요",legend:EX,
       b:`<p><code>__shared__ float buf[32];</code>라고 적으면 <b>블록마다 따로</b> 생겨요. 블록 0의 T0가 적은 값을 누가 읽을 수 있을까요?</p>`,
       c:S=>ctl(picks("누가 buf[2]를 읽을까요?","who",["같은 블록 (블록 0 · T3)","다른 블록 (블록 1 · T0)"],S.who))
         +`<p>${S.who?"블록 1에는 <b>자기만의 다른 buf</b>가 있어요. 블록 0이 적은 값은 보이지 않아요.":"같은 블록 안이라 방금 적은 값을 <b>바로 읽을 수 있어요.</b>"}</p>`,
       scene:S=>{
         const b0=part("pad","b0",-150,0,{w:220,d:160,h:10}), b1=part("pad","b1",160,0,{w:220,d:160,h:10});
         const s0=part("gpu3Ram","s0",-150,-30,{z:10,w:126,d:42,h:52,segs:4,used:[0,0,3,0],m:"green",tag:"블록 0 buf"});
         const t0=part("person","t0",-200,45,{z:10,m:"acc"}), t3=part("person","t3",-95,45,{z:10,m:S.who?"off":"sun"});
         const s1=part("gpu3Ram","s1",160,-30,{z:10,w:126,d:42,h:52,segs:4,used:[0,0,0,0],m:S.who?"bad":"steel",st:S.who?"bad":"off",tag:"블록 1 buf"});
         const tx=part("person","tx",160,45,{z:10,m:S.who?"bad":"off"});
         return {B:[b0,b1,s0,t0,t3,s1,tx],W:[S.who?{...link(s0,tx,{at:10}),tone:"cut"}:{...link(s0,t3),flow:go2(1,"green",2)}],
           L:[above(s0,"T0가 buf[2]에 씀",{tone:"ok"}),under(b0,"블록 0"),above(s1,S.who?"벽 너머라 못 봐요":"별개 공간",{tone:S.who?"bad":"mute"}),under(b1,"블록 1")]};
       }},
      {n:"재사용 셈",k:"직접 해보기",h:"한 번 퍼 와서 여러 번 나눠 써요",
       b:`<p>공유 메모리에 올려 두면 여러 번 써도 <b>전역 읽기는 처음 한 번</b>뿐이에요.</p>`,
       c:S=>{
         const n=BLKS[S.bi], g1=n*S.reuse, g2=n;
         return ctl(picks("블록 크기","bi",BLKS.map(v=>v+"개"),S.bi)+GAP+range("한 값을 쓰는 횟수","reuse",S.reuse,2,16,2,S.reuse+"번","2번","16번"))
           +`<p>전역만 <b>${num(g1)}번</b> → 공유 메모리 쓰면 전역 <b>${num(g2)}번</b>(${S.reuse}분의 1)이에요.</p>`;
       },
       r:`한 번만 읽고 버릴 자료라면 공유 메모리에 올릴 이유가 없어요.`,
       scene:S=>{
         const n=BLKS[S.bi], g1=n*S.reuse, g2=n, mx=Math.max(g1,256);
         const b1=part("bar","r1",-120,0,{w:92,d:78,h:Math.max(12,g1/mx*195),m:"bad",grow:1});
         const b2=part("bar","r2",120,0,{w:92,d:78,h:Math.max(12,g2/mx*195),m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,`전역만: ${num(g1)}번`,{tone:"bad"}),above(b2,`공유 메모리: ${num(g2)}번`,{tone:"ok"}),under(b2,`${S.reuse}배 덜 읽어요`,{tone:"sun"})],V:[[0,0,210]]};
       }},
      {n:"3점 평균",k:"직접 해보기",h:"이웃 값이 필요할 때 딱 좋아요",
       b:`<p>각 칸을 양옆 이웃과 평균 내요. 바로 옆 스레드가 <b>같은 원소</b>를 또 쓰니 공유 메모리에 한 번만 올려요.</p>`,
       c:S=>{
         const w=STW[S.sw], half=(w-1)/2, g1=8*w, g2=8+w-1;
         return ctl(picks("평균 폭","sw",["3점 평균","5점 평균","7점 평균"],S.sw)+GAP+range("살펴볼 스레드","ti",S.ti,0,7,1,"T"+S.ti,"T0","T7"))
           +`<p>T${S.ti}은 <b>${w}칸</b>(양옆 ${half}칸씩)을 읽어요. 8칸을 전역에서만 읽으면 <b>${g1}번</b>, 공유 메모리에 올리면 양끝 포함 <b>${g2}번</b>뿐이에요.</p>`;
       },
       scene:S=>{
         const w=STW[S.sw], half=(w-1)/2;
         const B=seq(8,i=>{
           const dist=Math.abs(i-S.ti), inW=dist<=half;
           return {id:"c"+i,x:-240+i*64,y:0,z:0,w:52,d:56,h:i===S.ti?64:inW?42:18,face:String(i),fs:18,tone:i===S.ti?"sun":inW?"acc":"thin",hit:["ti",i]};
         });
         return {B,L:[above(B[S.ti],`T${S.ti}이 쓰는 ${w}칸`,{tone:"sun"}),{id:"info",x:0,y:155,z:0,dy:46,text:`전역 ${8*w}번 → 공유 메모리 ${8+w-1}번`,tone:"ok"}],V:[[-250,0,100],[250,0,100]]};
       }},
      {n:"모두 기다리기",k:"직접 해보기",h:"__syncthreads()로 발맞춰요",legend:EX,
       b:`<p>같은 블록의 워프들은 속도가 조금씩 다를 수 있어요. <b>__syncthreads()</b>는 블록 안 모두가 여기 올 때까지 멈춰 세우는 문이에요.</p>`,
       c:S=>ctl(picks("실행 순서 고르기","ord",ORD.map(x=>x.t),S.ord))+`<p>${ORD[S.ord].msg}</p>`,
       r:`__syncthreads()는 같은 블록 안에서만 기다려요. 다른 블록과는 맞추지 않아요.`,
       scene:S=>{
         const ok=ORD[S.ord].ok;
         const stg=[
           part("pack","st0",-240,0,{w:72,d:62,h:48,m:"acc",text:"1.복사",fs:15}),
           part("breaker","gate",S.ord===0?0:S.ord===1?220:-240,S.ord===0?0:-110,{open:ok?0:1}),
           part("gpu3Die","st2",S.ord===1?20:220,0,{w:110,d:92,h:34,m:ok?"green":"bad",st:ok?"ok":"bad",tag:"계산"})
         ];
         return {B:stg,W:[{...link(stg[0],stg[2]),tone:ok?"acc":"cut",flow:ok?go2(1.2,"green",2):null}],
           L:[under(stg[0],"전역 → 공유"),above(stg[1],ok?"모두 대기!":"위치 틀림",{tone:ok?"ok":"bad"}),under(stg[2],ok?"안전하게 계산":"빈 값 위험",{tone:ok?"ok":"bad"})]};
       }},
      {n:"안 기다리면",k:"직접 해보기",h:"기다리지 않으면 옛 값을 읽어요",legend:EX,
       b:`<p>워프 0은 벌써 다 적고 이웃 칸 <code>buf[4]</code>를 읽으려 해요. 그런데 <code>buf[4]</code>를 적는 <b>워프 1이 늦었어요.</b></p>`,
       c:S=>{
         const bad=!S.sync&&S.late;
         return ctl(picks("__syncthreads()","sync",["안 넣음 (없음)","넣음 (기다림)"],S.sync)+GAP+picks("워프 1 상태","late",["바로 도착","조금 늦음"],S.late))
           +`<p>${bad?"워프 1이 아직 안 적어서 <b>옛 쓰레기 값</b>을 읽었어요! 가끔만 틀려서 찾기도 힘든 버그예요.":S.sync?"워프 1이 다 적을 때까지 기다려서 <b>언제나 새 값</b>을 읽어요.":"운 좋게 맞았을 뿐이에요. 워프 1이 조금만 늦어져도 바로 틀려요."}</p>`;
       },
       r:`if 조건 안에서 일부 스레드만 __syncthreads()를 만나면 나머지 스레드가 영원히 기다리며 멈출 수 있어요.`,
       scene:S=>{
         const bad=!S.sync&&S.late;
         const w0=part("gpu3Die","w0",-250,-85,{w:104,d:86,h:30,m:"acc",tag:"워프 0"}), w1=part("gpu3Die","w1",-250,95,{w:104,d:86,h:30,m:S.late?"sun":"green",st:S.late?"busy":"ok",tag:"워프 1"});
         const br=part("breaker","br",-45,0,{open:S.sync?0:1});
         const mem=part("gpu3Ram","buf",180,0,{segs:6,used:bad?[3,3,3,2,0,0]:[3,3,3,3,3,3],m:bad?"bad":"green",tag:"buf[0..5]"});
         return {B:[w0,w1,br,mem],W:[{...link(w0,mem,{at:-110}),flow:go2(.9,bad?"bad":"green",2)},{...link(w1,mem,{at:-110}),flow:go2(S.late?2.8:1,"sun",1)}],
           L:[under(w0,"빠름 (buf[4] 읽음)"),under(w1,S.late?"늦음 (buf[4] 쓰는 중)":"도착"),above(br,S.sync?"모두 멈춤":"문 열림",{tone:S.sync?"ok":"bad"}),above(mem,bad?"옛 값 읽음!":"새 값 정상",{tone:bad?"bad":"ok"})]};
       }},
      {n:"크기와 점유율",k:"직접 해보기",h:"한 블록이 많이 쓰면 올라오는 블록이 줄어요",
       b:`<p>SM 하나에 공유 메모리가 <b>64KB</b> 있다고 해 봐요(예시). 한 블록이 욕심내면 동시에 올라오는 블록 수가 줄어요.</p>`,
       c:S=>{
         const kb=SHKB[S.kb], b=fitBlocks(kb), rem=SM_CAP-b*kb;
         return ctl(range("블록당 공유 메모리","kb",S.kb,0,5,1,kb+"KB","4KB","64KB"))
           +`<p>64KB ÷ ${kb}KB = <b>최대 ${b}개 블록</b>이 함께 올라와요${rem?` (${rem}KB는 남아서 놀아요)`:""}. ${b<=2?"블록이 적어 지연 숨기기가 불리해질 수 있어요.":"여러 블록이 넉넉히 올라와요."}</p>`;
       },
       r:`2장에서 배운 점유율 한계 세 가지(레지스터·공유 메모리·블록 수) 중 하나예요. 꼭 필요한 만큼만 써요.`,
       scene:S=>{
         const kb=SHKB[S.kb], b=fitBlocks(kb), pad=part("pad","sm",0,0,{w:440,d:150,h:10,text:"SM 공유 메모리 64KB"});
         const bw=Math.floor((kb/SM_CAP)*396);
         const B=seq(b,i=>part("gpu3Ram","bk"+i,-198+i*bw+bw/2,0,{z:10,w:Math.max(36,bw-8),d:74,h:58,segs:Math.min(8,Math.max(2,Math.round(kb/8))),used:seq(8,()=>3),m:b<=2?"sun":"green",tag:`B${i}`}));
         return {B:[pad,...B],L:[{id:"top",x:0,y:-75,z:70,dy:-30,text:`블록 ${b}개 × ${kb}KB = ${b*kb}KB 사용`,tone:b<=2?"bad":"ok"},under(pad,SM_CAP-b*kb?`남는 공간 ${SM_CAP-b*kb}KB`:"빈틈없이 가득 참",{tone:"mute"})],V:[[-230,-90,0],[230,90,90]]};
       }}
    ]
  };
})();

/* ───────── 레슨 4: 뱅크 충돌 ───────── */
const BANKCONF=(()=>{
  const STRIDES=[1,2,3,4,8,16,32], PADS=[0,1,2,4];
  // 32개 워드 주소 배열로 뱅크별 서로 다른 주소 수(ways)와 브로드캐스트 수 계산
  const analyze=addrs=>{
    const sets=seq(32,()=>new Set()), counts=seq(32,()=>0);
    for(const a of addrs){ const b=((a%32)+32)%32; sets[b].add(a); counts[b]++; }
    const dist=sets.map(s=>s.size), ways=Math.max(1,...dist);
    const maxB=dist.indexOf(ways), bcast=counts.reduce((acc,c,i)=>acc+(c>dist[i]?c-dist[i]:0),0);
    return {dist,counts,ways,maxB,bcast};
  };
  const BCAST_CASES=[
    {n:"모두 같은 a[5]",addrs:seq(32,()=>5),msg:"32명 모두 <b>똑같은 5번 칸</b>을 읽어요. 한 번 읽어 32명에게 방송(브로드캐스트)해서 <b>1차례</b>에 끝나요!"},
    {n:"반씩 a[0], a[1]",addrs:seq(32,t=>t<16?0:1),msg:"0번 뱅크는 a[0] 하나, 1번 뱅크는 a[1] 하나예요. 둘 다 방송이라 <b>1차례</b>에 끝나요!"},
    {n:"모두 뱅크 0 다른 칸",addrs:seq(32,t=>t*32),msg:"뱅크는 모두 0번인데 <b>주소가 32개 다 달라요.</b> 방송을 못 해 <b>32차례</b> 줄을 서요!"},
    {n:"a[0]과 a[32] 반씩",addrs:seq(32,t=>t%2?32:0),msg:"0번 뱅크에 서로 다른 주소가 <b>2개</b>(0과 32) 몰렸어요. <b>2차례</b>로 나눠 처리해요."}
  ];
  const CMP_CASES=[
    {n:"전역 stride 32",kind:"메모리 합치기",cost:"거래 32번 (효율 3%)",why:"전역 메모리는 128B 묶음으로 가져와 흩어진 주소마다 거래가 늘어요."},
    {n:"공유 stride 32",kind:"뱅크 충돌",cost:"32-way (32차례)",why:"공유 메모리는 주소 % 32가 모두 0번 뱅크에 몰려 한 줄로 서요."},
    {n:"공유 모두 a[0]",kind:"브로드캐스트",cost:"충돌 0 (1차례)",why:"같은 칸을 함께 읽으면 공유 메모리가 한 번에 모두에게 전해 줘요."},
    {n:"전역 a[31-t]",kind:"메모리 합치기",cost:"거래 1번 (효율 100%)",why:"순서가 거꾸로여도 같은 128B 묶음 안이라 합치기가 잘 돼요."}
  ];
  return {
    id:"bank-conflict",title:"뱅크 충돌",sub:"공유 메모리는 32개 창구로 나뉘어 있어요. 같은 창구에 몰리면 줄을 서야 해요.",
    legend:SIM,key:"뱅크 충돌 bank conflict 32뱅크 나머지 %32 브로드캐스트 스트라이드 패딩 padding",
    init:()=>({step:0,addr:37,mode:seq(32,()=>0),pre:0,tap:-1,si:0,bc:0,pi:0,cmp:0}),
    enter:S=>{ S.tap=-1; },
    changed:(S,k)=>{
      if(k==="tap"&&S.tap>=0){ S.mode=S.mode.slice(); S.mode[S.tap]=(S.mode[S.tap]+1)%3; S.tap=-1; S.pre=-1; }
      if(k==="pre"){
        S.mode=S.pre===0?seq(32,()=>0):S.pre===1?seq(32,i=>i<4?1:0):S.pre===2?seq(32,()=>1):seq(32,()=>2);
      }
    },
    goals:[["32개 뱅크 창구 구조",0],["뱅크 번호 = 주소 % 32",1],["주소 32개 찍어 충돌 세기",2],["간격과 브로드캐스트",3],["한 칸 패딩으로 충돌 없애기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공유 메모리 뱅크","32개",1],["한 번에 처리","최대 32칸",0]];
      if(s===1) return [["4B 주소",S.addr+"번",0],["뱅크 번호",`${S.addr%32}번`,1],["층(줄)",`${Math.floor(S.addr/32)}층`,0]];
      if(s===2){ const addrs=S.mode.map((m,t)=>m===0?t:m===1?t*32:0), a=analyze(addrs); return [["필요한 차례",`${a.ways}번`,1],["가장 붐비는 뱅크",`뱅크 ${a.maxB}`,0],["방송(같은 칸)",a.bcast+"명",0]]; }
      if(s===3){ const st=STRIDES[S.si], a=analyze(seq(32,t=>t*st)); return [["간격(stride)",st+"칸",0],["충돌(차례)",a.ways===1?"충돌 없음 (1번)":`${a.ways}-way (${a.ways}번)`,1]]; }
      if(s===4){ const a=analyze(BCAST_CASES[S.bc].addrs); return [["필요한 차례",`${a.ways}번`,1],["판정",a.ways===1?"충돌 없음":"충돌 발생",1]]; }
      if(s===5){ const pad=PADS[S.pi], w=32+pad, a=analyze(seq(32,t=>t*w)); return [["줄 너비",`${w}칸 (+${pad})`,0],["필요한 차례",`${a.ways}번`,1],["추가 메모리",`+${(pad/32*100).toFixed(1)}%`,0]]; }
      const c=CMP_CASES[S.cmp]; return [["구분",c.kind,0],["결과",c.cost,1]];
    },
    steps:[
      {n:"32개 창구",k:"개념",h:"공유 메모리는 32개 뱅크로 나뉘어요",legend:EX,
       b:`<p>창구가 32개인 도서관에서 32명이 각자 다른 창구로 가면 <b>한꺼번에</b> 끝나요. 공유 메모리도 4바이트 칸을 <b>32개 뱅크</b>에 번갈아 꽂아 둬요.</p><p>워프 32명이 서로 다른 뱅크를 부르면 1차례 만에 다 읽어요.</p>`,
       r:`뱅크 한 칸의 폭은 보통 4바이트(32비트)예요. 32개 뱅크가 나란히 있어 워프 크기(32)와 딱 맞아요.`,
       scene:()=>{
         const w=part("gpu3Die","warp",-245,0,{tag:"워프 32",m:"acc"});
         const bs=seq(6,i=>part("gpu3Bank","bk"+i,60+(i%3)*90,-70+Math.floor(i/3)*140,{cnt:1,cap:4,st:"ok",m:"green",tag:i<5?i:31}));
         return {B:[w,...bs],W:bs.map(b=>({...link(w,b,{at:-95}),flow:go2(1.1,"green",1)})),
           L:[under(w,"워프 32 스레드"),above(bs[1],"뱅크 0 ~ 31 (각 1명씩)",{tone:"ok"})]};
       }},
      {n:"나머지 계산",k:"직접 해보기",h:"뱅크 번호는 주소 % 32예요",
       b:`<p>4바이트 단위로 번호를 매기면 0번은 뱅크 0, 31번은 뱅크 31, <b>32번은 다시 뱅크 0</b>으로 돌아와요. 32로 나눈 나머지가 뱅크 번호예요.</p>`,
       c:S=>{
         const b=S.addr%32, row=Math.floor(S.addr/32);
         return ctl(range("4바이트 주소","addr",S.addr,0,127,1,S.addr+"번","0번","127번"))
           +`<p>${S.addr} ÷ 32 = 몫 ${row}, 나머지 <b>${b}</b> → <b>뱅크 ${b}의 ${row}층</b>이에요. ${b===0?"0, 32, 64, 96은 모두 뱅크 0에 쌓여요.":"같은 뱅크 번호끼리 한 기둥에 쌓여요."}</p>`;
       },
       scene:S=>{
         const b=S.addr%32, row=Math.floor(S.addr/32), grp=Math.floor(b/4);
         const bs=seq(8,i=>part("gpu3Bank","bn"+i,-245+i*70,0,{w:42,d:62,h:88,cnt:i===grp?row+1:0,cap:4,st:i===grp?"ok":"off",m:i===grp?"sun":"navy",tag:String(i*4)}));
         const cx=-245+grp*70, card={id:"ad",x:cx-47,y:98,z:0,w:94,d:54,h:34,face:`a[${S.addr}]`,fs:17,tone:"acc mono"};
         return {B:[...bs,card],W:[{...link(card,bs[grp]),arrow:1,tone:"sun"}],
           L:[{id:"p_bk",x:cx,y:-75,z:88,dy:-42,text:`뱅크 ${b} · ${row}층`,tone:"ok"},{id:"u_ad",x:cx,y:125,z:0,dy:66,text:`${S.addr} % 32 = 뱅크 ${b}`,tone:"sun"}],V:[[-260,-80,0],[270,175,115]]};
       }},
      {n:"주소 32개 찍기",k:"직접 해보기",h:"32명 주소를 눌러 충돌을 세어 봐요",
       b:`<p>칸을 누를 때마다 스레드 <code>t</code>가 <b>자기 뱅크(t) → 뱅크 0 다른 칸(32t) → 뱅크 0 같은 칸(0)</b>으로 바뀌어요.</p>`,
       c:S=>{
         const addrs=S.mode.map((m,t)=>m===0?t:m===1?t*32:0), a=analyze(addrs);
         return ctl(picks("빠른 예시","pre",["각자 뱅크","4명 충돌","32명 충돌","모두 a[0]"],S.pre))
           +`<p>${a.ways===1?`충돌 없이 <b>1차례</b>에 끝나요!${a.bcast?` (${a.bcast}명은 같은 0번 칸을 방송으로 받아요)`:""}`:`뱅크 ${a.maxB}에 서로 다른 주소가 <b>${a.ways}개</b> 몰려 <b>${a.ways}차례</b> 줄 서요.`}</p>`;
       },
       scene:S=>{
         const addrs=S.mode.map((m,t)=>m===0?t:m===1?t*32:0), a=analyze(addrs);
         const B=seq(32,t=>{
           const m=S.mode[t], r=Math.floor(t/8), c=t%8;
           return {id:"w"+t,x:-248+c*64,y:-120+r*64,z:0,w:48,d:48,h:m===1?26:14,top:m===0?String(t):m===1?`${t*32}`:"=0",ts:13,tone:(m===1?"bad":m===2?"sun":"acc")+" thin mono",hit:["tap",t]};
         });
         return {B,L:[{id:"top",x:-210,y:-210,z:0,dy:-36,text:a.ways===1?"충돌 없음 (1차례)":`${a.ways}-way 충돌 (${a.ways}차례)`,tone:a.ways===1?"ok":"bad"},{id:"bot",x:184,y:184,z:0,dy:36,text:"파랑: 각자 · 빨강: 뱅크0 충돌 · 노랑: 같은 0번 칸",tone:"mute"}],V:[[-250,-125,0],[250,125,30]]};
       }},
      {n:"간격과 충돌",k:"직접 해보기",h:"짝수 간격은 몰리고, 홀수 간격은 안 겹쳐요",
       b:`<p>스레드 <code>t</code>가 <code>s[t × 간격]</code>을 읽어요. 간격이 2, 3, 4, 32일 때 32개 뱅크의 높이가 어떻게 바뀌는지 보세요.</p>`,
       c:S=>{
         const st=STRIDES[S.si], a=analyze(seq(32,t=>t*st));
         return ctl(range("간격 (stride)","si",S.si,0,6,1,st+"칸","1칸","32칸"))
           +`<p>${st===3?"<b>3은 홀수</b>라서 32와 공약수가 1이에요. 모든 뱅크에 1개씩 골고루 흩어져 <b>충돌이 없어요!</b>":a.ways===1?"32개 뱅크가 하나씩 맡아 <b>1차례</b>에 끝나요.":`서로 다른 주소가 한 뱅크에 <b>${a.ways}개</b>씩 몰려 <b>${a.ways}배</b> 느려져요.`}</p>`;
       },
       scene:S=>{
         const st=STRIDES[S.si], a=analyze(seq(32,t=>t*st)), unit=Math.min(24,185/Math.max(1,a.ways));
         const B=chart(a.dist,{sp:18,w:13,d:50,unit,min:3,id:"bk",lag:8,tone:i=>a.dist[i]>1?"bad":a.dist[i]===1?"green":"steel"});
         return {B,L:[above(B[a.maxB],`간격 ${st} → ${a.ways===1?"충돌 0 (1차례)":`${a.ways}-way 충돌`}`,{tone:a.ways===1?"ok":"bad"}),{id:"ax",x:0,y:65,z:0,dy:28,text:"뱅크 0 ~ 31",tone:"mute"}],V:[[0,0,205]]};
       }},
      {n:"같은 칸 방송",k:"직접 해보기",h:"같은 주소를 같이 읽으면 충돌이 아니에요",
       b:`<p>같은 뱅크의 <b>같은 칸</b>을 읽으면 한 번 읽어 <b>브로드캐스트</b>해요. 다른 칸일 때만 줄 서요.</p>`,
       c:S=>{ const q=BCAST_CASES[S.bc]; return ctl(picks("요청 모습","bc",BCAST_CASES.map(x=>x.n),S.bc))+`<p>${q.msg}</p>`; },
       r:`같은 뱅크의 서로 다른 주소 개수가 차례 수를 정해요.`,
       scene:S=>{
         const a=analyze(BCAST_CASES[S.bc].addrs), ok=a.ways===1;
         const bk=part("gpu3Bank","b0",-180,0,{w:64,d:80,h:112,cnt:Math.min(4,a.ways),cap:4,st:ok?"ok":"bad",m:ok?"green":"bad",tag:"B"+a.maxB});
         const ps=seq(4,i=>part("person","p"+i,130,-105+i*70,{m:ok?"acc":i?"bad":"sun",h:48}));
         return {B:[bk,...ps],W:ps.map((p,i)=>({...link(bk,p,{at:-20}),flow:go2(ok?.9:1.1+i*.7,ok?"green":"bad",1)})),
           L:[above(bk,ok?"한 번 읽어 방송!":`${a.ways}개 주소 줄 서기`,{tone:ok?"ok":"bad"}),under(ps[3],"워프 스레드들")]};
       }},
      {n:"패딩으로 피하기",k:"직접 해보기",h:"줄 끝에 빈 칸 하나만 넣어도 충돌이 사라져요",
       b:`<p><code>tile[32][32]</code>에서 세로 열을 읽으면 간격이 32라 모두 뱅크 0에 몰려요. <b>한 칸 더 넓혀</b> <code>tile[32][33]</code>으로 만들면 어떨까요?</p>`,
       c:S=>{
         const pad=PADS[S.pi], w=32+pad, a=analyze(seq(32,t=>t*w));
         return ctl(picks("줄 끝에 더할 여분 칸(패딩)","pi",PADS.map(p=>`+${p}칸 (너비 ${32+p})`),S.pi))
           +`<p>${pad===1?"너비가 <b>33(홀수)</b>이 되어 0, 33, 66…이 뱅크 0, 1, 2…로 어긋나요! <b>메모리 3.1%만 더 써서 32배 빨라져요.</b>":pad===0?"32칸마다 같은 뱅크 0에 꽂혀 <b>32차례</b> 줄 서요.":`너비 ${w}는 짝수라 32와 공약수가 ${a.ways}이에요. 아직 <b>${a.ways}-way 충돌</b>이 남아요.`}</p>`;
       },
       scene:S=>{
         const pad=PADS[S.pi], w=32+pad, a=analyze(seq(32,t=>t*w));
         const B=chart(a.dist,{sp:18,w:13,d:50,unit:Math.min(24,185/Math.max(1,a.ways)),min:3,id:"pd",lag:8,tone:i=>a.dist[i]>1?"bad":a.dist[i]===1?"green":"steel"});
         return {B,L:[above(B[a.maxB],`너비 ${w} → ${a.ways===1?"충돌 0 (성공!)":`${a.ways}-way 충돌`}`,{tone:a.ways===1?"ok":"bad"}),{id:"ax",x:0,y:65,z:0,dy:28,text:"세로 열 32개 읽을 때 뱅크 분포",tone:"mute"}],V:[[0,0,205]]};
       }},
      {n:"합치기 vs 뱅크",k:"직접 해보기",h:"전역 합치기와 공유 뱅크를 구분해 봐요",legend:EX,
       b:`<p>둘 다 32개 스레드의 주소 패턴 문제지만, <b>어느 메모리에서 일어나는지</b>와 규칙이 달라요. 네 경우를 비교해 봐요.</p>`,
       c:S=>{ const q=CMP_CASES[S.cmp]; return ctl(picks("상황 고르기","cmp",CMP_CASES.map(x=>x.n),S.cmp))+`<p><b>${q.kind}</b> · ${q.cost}. ${q.why}</p>`; },
       scene:S=>{
         const isSh=S.cmp===1||S.cmp===2, ok=S.cmp>=2;
         const gm=part("db","gm",-170,0,{st:isSh?"off":ok?"ok":"bad",m:isSh?"steel":ok?"acc":"bad"});
         const sm=part("gpu3Bank","sm",170,0,{w:74,d:82,h:108,cnt:isSh?(ok?1:4):0,cap:4,st:isSh?(ok?"ok":"bad"):"off",m:isSh?(ok?"green":"bad"):"steel",tag:"SMEM"});
         return {B:[gm,sm],L:[above(gm,isSh?"전역 메모리 (해당 없음)":CMP_CASES[S.cmp].cost,{tone:isSh?"mute":ok?"ok":"bad"}),under(gm,"메모리 합치기 영역"),above(sm,!isSh?"공유 메모리 (해당 없음)":CMP_CASES[S.cmp].cost,{tone:!isSh?"mute":ok?"ok":"bad"}),under(sm,"뱅크 충돌 영역")]};
       }}
    ]
  };
})();

/* ───────── 레슨 5: 읽기만 하는 자료의 길 ───────── */
const READONLY=(()=>{
  const UNIQ=[1,2,4,8,16,32];
  const PATHS=[
    {n:"모두 같은 가중치",best:0,res:["1차례 (최고)","1차례 (좋음)","느림 (전역)"],why:"워프 32명이 같은 주소를 읽을 때는 <b>상수 메모리</b>의 방송이 가장 잘 맞아요."},
    {n:"2D 사진 이웃 픽셀",best:1,res:["직렬화 (느림)","빠름 (2D 적중)","보통"],why:"스레드마다 다른 이웃 픽셀을 읽을 때는 <b>읽기 전용 캐시</b>가 2차원 이웃을 잘 챙겨요."},
    {n:"커널에서 값 고치기",best:2,res:["쓰기 불가","쓰기 불가","가능"],why:"상수 메모리와 읽기 전용 캐시는 <b>읽기만</b> 돼요. 값을 바꿔야 하면 일반 전역/공유 메모리를 써요."},
    {n:"100MB 읽기 전용 표",best:1,res:["크기 초과 (64KB)","가능 (최고)","보통"],why:"상수 메모리는 보통 수십 KB(예시 64KB)로 작아요. 큰 읽기 전용 자료는 <b>읽기 전용 캐시</b>를 써요."}
  ];
  const ITEMS=[
    {n:"스레드 임시 합계",want:0,hint:"스레드 혼자 쓰는 작은 지역 변수예요."},
    {n:"필터 계수 9개 (모두 동일)",want:4,hint:"아주 작고 워프 모두가 같은 값을 읽어요."},
    {n:"블록 이웃과 나눌 조각",want:1,hint:"블록 안 스레드가 함께 재사용해요."},
    {n:"수백만 개 출력 배열",want:2,hint:"크기가 크고 커널이 값을 써야 해요."},
    {n:"큰 2D 읽기 전용 표",want:3,hint:"크고 안 바뀌며 이웃을 자주 읽어요."}
  ];
  const PLACES=["레지스터","공유 메모리","전역 메모리","읽기 전용 캐시","상수 메모리"];
  const RECAP=[
    {sym:"전역에서 32칸씩 건너뛰며 읽어 너무 느려요",fix:"메모리 합치기 (SoA · 가로 읽기)",less:"2번째 레슨",ok:"거래 32번 → 1번으로 줄어요!",pill:"거래 32번 → 1번!"},
    {sym:"같은 입력을 이웃 스레드들이 전역에서 매번 읽어요",fix:"공유 메모리 + __syncthreads()",less:"3번째 레슨",ok:"한 번만 전역에서 퍼 와 다 같이 나눠 써요!",pill:"한 번 퍼 와 재사용!"},
    {sym:"공유 메모리 세로 열을 읽을 때 32배 느려요",fix:"배열 너비에 +1칸 패딩 넣기",less:"4번째 레슨",ok:"32-way 충돌 → 충돌 0으로 사라져요!",pill:"32-way → 충돌 0!"},
    {sym:"32명 모두가 같은 설정값 10개를 매번 전역에서 읽어요",fix:"상수 메모리(__constant__)에 두기",less:"5번째 레슨",ok:"상수 캐시 방송으로 1차례에 전해 줘요!",pill:"상수 캐시 1차례 방송!"}
  ];
  return {
    id:"constant-texture",title:"읽기만 하는 자료의 길",sub:"바뀌지 않는 자료는 전용 지름길로 보내면 전역 메모리 길을 덜 막아요.",
    legend:EX,key:"상수 메모리 __constant__ 읽기 전용 캐시 const __restrict__ 텍스처 브로드캐스트 3장 정리",
    init:()=>({step:0,ui:0,pa:0,it:0,ans:[-1,-1,-1,-1,-1],pk:-1,cf:0,rc:0,fix:0}),
    enter:S=>{ S.pk=-1; S.fix=0; },
    changed:(S,k)=>{
      if(k==="pk"){ S.ans=S.ans.slice(); S.ans[S.it]=S.pk; }
      if(k==="it"){ S.pk=S.ans[S.it]; }
      if(k==="rc"){ S.fix=0; }
    },
    goals:[["상수 메모리와 읽기 전용 캐시",0],["같은 값 vs 다른 값 비교",1],["2D 이웃과 const __restrict__",2],["자료별 메모리 분류",4],["3장 메모리 계층 되짚기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전용 길","상수 · 읽기 전용",1],["조건","커널 중 안 바뀜",0]];
      if(s===1){ const u=UNIQ[S.ui]; return [["서로 다른 주소",u+"개",0],["상수 캐시 차례",u+"번",1]]; }
      if(s===2) return [["특기","2차원 이웃 적중",1],["용도","안 바뀌는 큰 배열",0]];
      if(s===3) return [["추천 길",["상수 메모리","읽기 전용 캐시","전역 메모리"][PATHS[S.pa].best],1]];
      if(s===4){ const ok=ITEMS.filter((x,i)=>S.ans[i]===x.want).length; return [["맞힌 분류",`${ok} / ${ITEMS.length}개`,1]]; }
      if(s===5) return [["키워드",["없음","const만","const + __restrict__"][S.cf],0],["읽기 전용 길",S.cf===2?"안전하게 사용":"조심해서 우회",1]];
      return [["증상",`${S.rc+1} / 4`,0],["상태",S.fix?"병목 해결!":"병목 발생 중",1]];
    },
    steps:[
      {n:"전용 지름길",k:"개념",h:"안 바뀌는 자료는 전용 길을 써요",
       b:`<p>시험 조건이 칠판에 적혀 있으면 32명이 각자 서랍을 뒤지지 않고 칠판만 같이 봐요. 커널 동안 <b>읽기만 하는 자료</b>는 전용 캐시 길을 쓸 수 있어요.</p><p>대표로 <b>상수 메모리</b>와 <b>읽기 전용 캐시</b>가 있어요.</p>`,
       r:`값이 바뀌지 않는다고 보장되면 캐시 일관성을 맞추는 부담이 줄어 하드웨어가 더 빠르게 전해 줘요.`,
       scene:()=>{
         const w=part("gpu3Die","warp",-250,0,{tag:"워프 32",m:"acc"});
         const c1=part("chip","cn",10,-110,{m:"sun",text:"상수",fs:18}), c2=part("chip","ro",10,110,{m:"green",text:"읽기",fs:18});
         const gm=part("db","gm",250,0,{m:"navy"});
         return {B:[w,c1,c2,gm],W:[{...link(w,c1,{at:-115,back:1}),flow:go2(1,"sun",2)},{...link(w,c2,{at:-115,back:1}),flow:go2(1.2,"green",2)},link(c1,gm,{at:135}),link(c2,gm,{at:135})],
           L:[under(w,"워프"),above(c1,"상수 캐시 (방송)",{tone:"sun"}),under(c2,"읽기 전용 캐시",{tone:"ok"}),under(gm,"전역 메모리")]};
       }},
      {n:"상수 방송",k:"직접 해보기",h:"모두 같은 값을 읽을 때 가장 빨라요",legend:SIM,
       b:`<p><b>상수 메모리</b>(<code>__constant__</code>, 예시 약 64KB)는 워프 32명이 <b>똑같은 주소</b>를 읽을 때 1번에 방송해요. 주소가 제각각이면 차례대로 줄 서요.</p>`,
       c:S=>{
         const u=UNIQ[S.ui];
         return ctl(range("워프가 읽는 서로 다른 주소 수","ui",S.ui,0,5,1,u+"개","1개 (모두 같음)","32개 (모두 다름)"))
           +`<p>${u===1?"32명 모두가 같은 값을 읽어 <b>1차례 방송</b>으로 끝나요!":u<=4?`서로 다른 주소 ${u}개를 <b>${u}차례</b>로 나눠 보내요.`:`주소가 ${u}개나 달라 <b>${u}차례</b> 줄 서요. 이럴 땐 상수 메모리가 오히려 느려요.`}</p>`;
       },
       scene:S=>{
         const u=UNIQ[S.ui], ok=u===1;
         const c=part("chip","cn",-190,0,{w:98,d:98,h:34,m:ok?"sun":u<=4?"acc":"bad",text:"상수",fs:20});
         const bar=part("bar","tr",200,0,{w:84,d:74,h:Math.max(12,u*6),m:ok?"green":u<=4?"sun":"bad",grow:1});
         const ps=seq(4,i=>part("person","p"+i,0,-105+i*70,{m:ok?"acc":i<Math.min(4,u)?"bad":"sun",h:46}));
         return {B:[c,...ps,bar],W:ps.map((p,i)=>({...link(c,p,{at:-85}),flow:go2(ok?.8:1+i*.6,ok?"green":"bad",1)})),
           L:[under(c,"상수 캐시"),above(bar,ok?"1차례 (방송!)":`${u}차례 직렬화`,{tone:ok?"ok":"bad"})],V:[[200,0,210]]};
       }},
      {n:"읽기 전용 캐시",k:"개념",h:"2차원 이웃 읽기에 강한 전용 캐시예요",
       b:`<p>스레드마다 <b>서로 다른 근처 값</b>을 읽을 때는 상수 메모리 대신 <b>읽기 전용 캐시</b>가 좋아요. 사진처럼 위·아래·좌·우 이웃을 함께 읽는 패턴에 강해요.</p><p>그래픽(gfx 앱)에서 3차원 물체에 무늬(텍스처)를 입힐 때 주변 픽셀을 자주 같이 읽던 길에서 출발했어요.</p>`,
       r:`큰 읽기 전용 배열이나 규칙적이지 않은 조회 표(LUT)를 읽을 때도 전역 캐시 부담을 덜어 줘요.`,
       scene:()=>{
         const w=part("gpu3Die","warp",-245,0,{tag:"이웃 읽기",m:"acc"});
         const ro=part("chip","ro",-25,0,{m:"green",text:"RO",fs:22});
         const px=seq(9,i=>({id:"px"+i,x:135+(i%3)*46,y:-66+Math.floor(i/3)*46,z:0,w:38,d:38,h:i===4?34:20,tone:i===4?"sun":i%2?"acc":"thin"}));
         return {B:[w,ro,...px],W:[{...link(w,ro,{back:1}),flow:go2(1,"green",2)},{p:[[25,0,4],[125,0,4]],tone:"road",flow:go2(1.2,"sun",2)}],
           L:[under(w,"워프"),above(ro,"읽기 전용 캐시",{tone:"ok"}),{id:"t2",x:195,y:88,z:0,dy:26,text:"2D 이웃 픽셀",tone:"sun"}]};
       }},
      {n:"길 비교하기",k:"직접 해보기",h:"상황마다 알맞은 읽기 길이 달라요",
       b:`<p>네 가지 상황에서 <b>상수 메모리 · 읽기 전용 캐시 · 일반 전역 메모리</b>가 어떻게 다른지 비교해 봐요.</p>`,
       c:S=>{
         const q=PATHS[S.pa];
         return ctl(picks("어떤 상황인가요?","pa",PATHS.map(x=>x.n),S.pa))
           +table(["상수 메모리","읽기 전용 캐시","일반 전역"],[q.res.map((r,i)=>i===q.best?`<b>${r}</b>`:r)])
           +`<p>${q.why}</p>`;
       },
       scene:S=>{
         const q=PATHS[S.pa];
         const ps=[part("chip","c0",-210,0,{m:q.best===0?"sun":"steel",st:q.best===0?"ok":"off",text:"상수",fs:18}),
           part("chip","c1",0,0,{m:q.best===1?"green":"steel",st:q.best===1?"ok":"off",text:"읽기",fs:18}),
           part("db","c2",210,0,{w:88,d:88,h:80,m:q.best===2?"acc":"steel",st:q.best===2?"ok":"off"})];
         return {B:ps,L:[above(ps[0],q.res[0],{tone:q.best===0?"ok":"mute"}),under(ps[1],q.res[1],{tone:q.best===1?"ok":"mute"}),above(ps[2],q.res[2],{tone:q.best===2?"ok":"mute"})]};
       }},
      {n:"집 찾아주기",k:"직접 해보기",h:"자료 다섯 가지를 알맞은 곳에 놓아 봐요",
       b:`<p>3장에서 배운 다섯 메모리를 떠올리며, 자료마다 가장 잘 맞는 자리를 골라 보세요.</p>`,
       c:S=>{
         const q=ITEMS[S.it], a=S.ans[S.it], ok=a===q.want;
         return ctl(picks("자료 고르기","it",ITEMS.map((x,i)=>`${i+1}번${S.ans[i]<0?"":S.ans[i]===x.want?" ✓":" ✗"}`),S.it)+GAP+picks("알맞은 메모리","pk",PLACES,a))
           +`<p><b>${q.n}</b>: ${a<0?q.hint:ok?`<b>맞아요!</b> ${PLACES[q.want]}에 두는 게 가장 좋아요.`:`다시 생각해 봐요. 힌트: ${q.hint}`}</p>`;
       },
       scene:S=>{
         const q=ITEMS[S.it], a=S.ans[S.it], ok=a===q.want;
         const xs=[-260,-130,0,130,260];
         const B=xs.map((x,i)=>{
           const sel=i===a, st=sel?(ok?"ok":"bad"):"off", m=sel?(ok?"green":"bad"):"steel";
           return i===2?part("db","m"+i,x,0,{w:76,d:76,h:72,st,m}):i===1?part("gpu3Ram","m"+i,x,0,{w:84,d:42,h:54,segs:4,used:sel?[3,3,3,3]:[0,0,0,0],st,m}):part("chip","m"+i,x,0,{w:74,d:74,h:28,st,m,text:["Reg","","","RO","Const"][i],fs:15});
         });
         return {B,L:xs.map((_,i)=>i%2?under(B[i],PLACES[i],{tone:i===a?(ok?"ok":"bad"):"mute"}):above(B[i],PLACES[i],{tone:i===a?(ok?"ok":"bad"):"mute"}))};
       }},
      {n:"컴파일러 힌트",k:"직접 해보기",h:"const와 __restrict__로 읽기 전용을 알려 줘요",
       b:`<p>입력과 출력 포인터가 <b>같은 곳을 가리킬지</b> 모르면 컴파일러는 함부로 읽기 전용 캐시를 못 써요. 두 표시를 붙여 확인해 봐요.</p>`,
       c:S=>ctl(picks("포인터 표시","cf",["표시 없음","const만 붙임","const + __restrict__"],S.cf))
         +`<div class="term"><div class="log">${esc(["void f(float *out, float *in)","void f(float *out, const float *in)","void f(float * __restrict__ out, const float * __restrict__ in)"][S.cf])}</div></div>`
         +`<p>${["<code>in</code>이 바뀔 수도 있다고 봐서 안전하게 일반 경로로 읽어요.","<code>in</code>으로 쓰진 않지만 <code>out</code>이 같은 곳을 고칠 수 있어 아직 조심해요.","<b>안 바뀌고 겹치지도 않는다</b>고 알려 줘서 읽기 전용 캐시 지름길을 쓸 수 있어요."][S.cf]}</p>`,
       scene:S=>{
         const fast=S.cf===2;
         const cd=part("doc","cd",-245,0,{w:58,d:22,h:74,m:"white"}), hb=part("hub","cmp",-50,0,{icon:"check",m:fast?"green":"sun"});
         const ro=part("chip","ro",190,-95,{m:fast?"green":"steel",st:fast?"ok":"off",text:"읽기",fs:18});
         const gm=part("db","gm",190,105,{w:86,d:86,h:76,m:fast?"steel":"navy",st:fast?"off":"ok"});
         return {B:[cd,hb,ro,gm],W:[link(cd,hb),{...link(hb,ro,{at:70}),tone:fast?"acc":"mute",flow:fast?go2(1,"green",2):null},{...link(hb,gm,{at:70}),tone:fast?"mute":"sun",flow:fast?null:go2(2,"sun",1)}],
           L:[under(cd,"커널 인자"),above(ro,fast?"지름길 선택!":"보류",{tone:fast?"ok":"mute"}),under(gm,fast?"우회 안 함":"안전 경로",{tone:fast?"mute":"sun"})]};
       }},
      {n:"3장 되짚기",k:"직접 해보기",h:"증상을 보고 메모리 처방을 골라요",
       b:`<p>3장에서 배운 메모리 처방을 증상에 맞춰 골라 써 봐요.</p>`,
       c:S=>{
         const q=RECAP[S.rc];
         return ctl(picks("생긴 문제","rc",["1. 32칸 점프","2. 중복 전역 읽기","3. 공유 열 충돌","4. 같은 설정값"],S.rc)+GAP+picks("처방 적용","fix",["문제 상태","처방 적용"],S.fix))
           +`<p>${S.fix?`<b>${q.fix}</b> → ${q.ok}`:`증상: ${q.sym} (${q.less})`}</p>`;
       },
       r:`4장에서는 이 기술들로 행렬 곱과 리덕션을 빠르게 만들어 봐요.`,
       scene:S=>{
         const ok=!!S.fix;
         const w=part("gpu3Die","sm",-235,0,{st:ok?"ok":"bad",m:ok?"acc":"navy",tag:"워프 32"});
         const mid=S.rc===0?part("gpu3Ram","mid",0,0,{segs:8,used:ok?[3,3,3,3,3,3,3,3]:[2,0,0,0,0,0,0,0],m:ok?"green":"bad",tag:ok?"합치기":"흩어짐"})
           :S.rc===1?part("gpu3Ram","mid",0,0,{segs:6,used:ok?[3,3,3,3,3,3]:[0,0,0,0,0,0],m:ok?"green":"steel",st:ok?"ok":"off",tag:"공유 메모리"})
           :S.rc===2?part("gpu3Bank","mid",0,0,{w:64,d:76,h:102,cnt:ok?1:4,cap:4,st:ok?"ok":"bad",m:ok?"green":"bad",tag:ok?"+1패딩":"B0충돌"})
           :part("chip","mid",0,0,{w:92,d:92,h:34,m:ok?"sun":"steel",st:ok?"ok":"off",text:"상수",fs:18});
         const gm=part("db","gm",235,0,{w:90,d:90,h:84,st:ok?"ok":"busy",m:"navy"});
         return {B:[w,mid,gm],W:[{...link(w,mid,{back:1}),flow:go2(ok?.9:2.6,ok?"green":"bad",ok?3:1)},{...link(mid,gm,{back:1}),flow:go2(ok?3.2:1,ok?"sun":"bad",ok?1:3)}],
           L:[under(w,"SM"),above(mid,ok?RECAP[S.rc].pill:"병목 발생!",{dy:-52,tone:ok?"ok":"bad"}),under(gm,"전역 메모리")]};
       }}
    ]
  };
})();
