"use strict";
/* ═════════ 3장 데이터센터와 덮어씌운 길 ═════════ */

// 새 부품 1: 포트가 줄지어 있는 스위치. n칸 중 lit칸에 불이 켜져요.
ART.netdesign3Switch=(w,d,h,o)=>{ const m=mat(o,"acc"), n=o.n||8, lit=o.lit??n, st=o.st||"ok", g=w*.84/n; let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.14,w*.84,d*.5,h,"rgba(255,255,255,.2)");
  for(let i=0;i<n;i++){ const on=st!=="off"&&i<lit; s+=onF(w*.08+i*g,h*.22,g*.76,h*.44,d,on?"#16203a":"#46536c",'class="k"')+onF(w*.08+i*g+g*.12,h*.7,g*.4,h*.14,d,on?LED[st]:"#46536c",on?`class="n led l${i%3}"`:NOL); }
  if(o.icon) s+=ico(o.icon,"T",w/2,d*.8,h,Math.min(w,d)*.32,"#fff",2.2);
  return s+(st==="bad"?ico("x","S",w*.5,d*.5,h*.62,40,"#ff6b57",4.5):""); };
SIZE.netdesign3Switch=[110,70,34];
// 새 부품 2: 패킷의 한 겹(머리글, 라벨 같은 얇은 판). 앞면에 글자가 써져요.
ART.netdesign3Layer=(w,d,h,o)=>{ const m=MAT[o.m||"white"]||MAT.white, dark=/^(acc|bad|violet|green|navy|teal)$/.test(o.m||""); let s=cube(0,0,0,w,d,h,m)+onT(w*.04,d*.12,w*.92,d*.76,h,"rgba(255,255,255,.22)");
  if(o.text) s+=word(o.text,"F",w/2,d,h*.5,o.fs||Math.min(13,h*.62),dark?"#fff":"#23211d"); return s; };
SIZE.netdesign3Layer=[150,64,24];

const [CLOS,OVERSUB,VXLAN,MPLS,SRTE]=(()=>{
  const sw=(id,x,y,o={})=>part("netdesign3Switch",id,x,y,o);
  const slab=(id,x,y,text,m,o={})=>part("netdesign3Layer",id,x,y,{text,m,...o});
  const wr=(a,b,{z=2,...o}={})=>({p:[[a.x+a.w/2,a.y+a.d/2,z],[b.x+b.w/2,b.y+b.d/2,z]],tone:"road",...o});
  const tg=(id,x,y,z,text,tone="mute",dy=-26)=>({id,x,y,z,dy,text,tone});
  const rt=v=>String(Math.round(v*10)/10)+":1";
  const sv=(id,x,y,o={})=>part("server",id,x,y,{w:56,d:50,h:64,m:"navy",...o});
  const leaves=(n,x,sp,o={})=>seq(n,j=>sw("lf"+j,x,(j-(n-1)/2)*sp,{m:"acc",...o}));
  const spines=(n,x,sp,o={})=>seq(n,i=>sw("sp"+i,x,(i-(n-1)/2)*sp,{m:"violet",...o}));
  const pc1=v=>String(Math.round(v*10)/10)+"%";

  /* ───────────────── 1. 스파인과 리프 ───────────────── */
  const CLOS=(()=>{
    const KS=[8,16,32,64,128], K3=[16,32,64];
    const spineOf=S=>{ let n=0; for(let i=0;i<3;i++) if(i<S.w&&9+i<S.w) n++; return n; };
    return {id:"clos",title:"스파인과 리프",sub:"모든 리프가 모든 스파인에 이어져서, 어느 서버든 스위치 세 개만 건너면 만나요.",legend:EX,key:"스파인 리프 clos 데이터센터 패브릭 포트 포드 슈퍼스파인",
      init:()=>({step:0,w:0,dst:1,n:3,kp:3,t:0,kk:1}), enter:S=>{ S.w=0; },
      acts:{wire:S=>{ S.w=Math.min(12,S.w+1); }, wireAll:S=>{ S.w=12; }, wire0:S=>{ S.w=0; }},
      goals:[["리프: 서버 다음 칸 스위치",0],["스파인: 리프를 잇는 큰길",1],["모든 리프를 모든 스파인에",2],["서버 사이 길 수 세기",3],["스파인을 늘리면",4],["포트 수로 정해지는 크기",5],["층을 더 쌓으면",6],["옛 3층 구조와 비교",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["스위치 거침","1개",1],["꽂힌 서버","4대",0]]; if(s===1) return [["서버 A→B","스위치 3개",1],["스파인","1대",0]];
        if(s===2) return [["이은 줄",S.w+" / 12줄",1],["리프1→리프4 길",spineOf(S)+"개",0]];
        if(s===3) return [["길 수",(S.dst?4:1)+"개",1],["거치는 스위치",(S.dst?3:1)+"개",0]];
        if(s===4) return [["길 수",S.n+"개",1],["리프 사이 속도",S.n*100+"G",0],["한 대 고장 때",pct((S.n-1)/S.n),0]];
        if(s===5){ const k=KS[S.kp]; return [["리프",k+"대",0],["스파인",k/2+"대",0],["서버",num(k*k/2)+"대",1]]; }
        if(s===6){ const k=K3[S.kk]; return [["서버",num(S.t?k*k*k/4:k*k/2)+"대",1],["가장 먼 서버 사이",(S.t?5:3)+"칸",0]]; }
        return [["옛 구조","길 일부 막힘",0],["스파인·리프","모든 길 사용",1]]; },
      steps:[
        {n:"리프",k:"개념",h:"서버는 먼저 가까운 스위치에 꽂아요",
         b:`<p>서버 몇 대가 같은 칸의 스위치 하나에 꽂혀요. 아파트 층마다 있는 공용 현관 같아요. 이 스위치를 <b>리프</b>(잎)라고 해요.</p><p>같은 리프 아래 서버끼리는 스위치 한 대만 거쳐요.</p>`,
         r:`보통 서버 선반(랙) 맨 위에 두어서 ToR(랙 위 스위치)이라고도 불러요.`,
         scene:()=>{ const lf=sw("lf0",60,0,{m:"acc",n:8,lit:4}), v=seq(4,i=>sv("sv"+i,-190,(i-1.5)*95,{delay:i*60}));
           return {B:[lf,...v],L:[above(lf,"리프 스위치"),under(v[3],"같은 칸의 서버")],W:v.map(s=>({...wr(s,lf),flow:go2(1.6,"sun",1)})),V:[[-190,-170,0],[60,0,60]]}; }},
        {n:"스파인",k:"개념",h:"리프끼리는 큰길로 이어요",
         b:`<p>다른 리프의 서버와 만나려면 리프 위에 큰길이 필요해요. 이 스위치를 <b>스파인</b>(등뼈)이라고 해요.</p><p>서버는 스파인에 직접 꽂지 않아요. 리프만 스파인에 이어요.</p>`,
         r:`다른 리프의 서버에 갈 때만 스파인까지 올라가요. 서버 → 리프 → 스파인 → 리프 → 서버 순서예요.`,
         scene:()=>{ const sp=sw("sp0",-180,0,{m:"violet",n:6,lit:3}), lf=seq(3,j=>sw("lf"+j,40,(j-1)*140,{m:"acc",n:8,lit:3})), v=seq(3,j=>sv("sv"+j,230,(j-1)*140));
           return {B:[sp,...lf,...v],L:[above(sp,"스파인 스위치"),...lf.map((l,j)=>above(l,"리프 "+(j+1))),under(v[0],"서버 A"),under(v[2],"서버 B")],
             W:[wr(v[0],lf[0],{flow:go2(1.4,"sun",1)}),wr(lf[1],v[1]),wr(lf[2],v[2],{flow:go2(1.4,"sun",1)}),wr(lf[0],sp,{flow:go2(1.8,"sun",1)}),wr(lf[1],sp),wr(sp,lf[2],{flow:go2(1.8,"sun",1)})]}; }},
        {n:"이어 보기",k:"직접 해보기",h:"모든 리프를 모든 스파인에 이어요",
         b:`<p>규칙은 하나예요. <b>리프 하나하나가 스파인 하나하나에 다 연결</b>돼요. 스파인 3대, 리프 4대면 줄이 몇 개일까요? 눌러서 이어 보세요.</p>`,
         c:S=>ctl(act("wire","줄 하나 잇기")+act("wireAll","모두 잇기",1)+act("wire0","지우기",1))+`<p>${S.w} / 12줄을 이었어요. 리프 1에서 리프 4로 가는 길은 <b>${spineOf(S)}개</b>예요.${S.w===12?" 스파인 수만큼 길이 생겨요.":""}</p>`,
         r:`줄 수는 스파인 수 × 리프 수예요. 리프끼리, 스파인끼리는 직접 잇지 않아도 돼요.`,
         scene:S=>{ const sp=spines(3,-210,130,{n:6,lit:4}), lf=leaves(4,70,105,{n:8,lit:3}); const W=[]; lf.forEach((l,j)=>sp.forEach((s,i)=>{ const k=j*3+i; W.push(wr(l,s,{tone:k<S.w?(k===S.w-1?"sun":"acc"):"",flow:k===S.w-1?go2(1.3,"sun",1):null})); }));
           return {B:[...sp,...lf],L:[...sp.map((s,i)=>above(s,"스파인 "+(i+1))),...lf.map((l,j)=>under(l,"리프 "+(j+1)))],W,V:[[-210,-190,0],[70,190,0]]}; }},
        {n:"길 세기",k:"직접 해보기",h:"서버 사이 길이 몇 개일까요?",
         b:`<p>서버 A는 리프 1에 있어요. 서버 B가 어느 리프에 꽂혔는지 바꿔 보세요. 스파인은 4대예요.</p>`,
         c:S=>ctl(picks("서버 B가 꽂힌 리프","dst",["1 (같은 리프)","2","3","4"],S.dst))+`<p>${S.dst?`스파인 4대를 하나씩 지나는 길이 <b>4개</b>예요. 어느 길이든 스위치 3개(리프 → 스파인 → 리프)만 거쳐요.`:`리프 1 안에서 끝나요. 스파인까지 올라가지 않고 스위치 <b>1개</b>만 거쳐요.`}</p>`,
         r:`길이 여러 개라서 한 길이 막히거나 고장 나도 다른 길로 가요. 흐름을 길마다 나누는 건 2장에서 봤어요.`,
         scene:S=>{ const sp=spines(4,-210,100,{n:6,lit:4}), lf=leaves(4,60,100,{n:8,lit:3}), y=j=>(j-1.5)*100, a=sv("sa",250,y(0)+(S.dst?0:-32)), b=sv("sb",250,y(S.dst)+(S.dst?0:32),{m:"acc"});
           const W=[wr(a,lf[0],{flow:go2(1.2,"sun",1)}),wr(lf[S.dst],b,{flow:go2(1.2,"sun",1)})];
           lf.forEach((l,j)=>sp.forEach(s=>W.push(wr(l,s,{tone:"mute"}))));
           if(S.dst) sp.forEach(s=>{ W.push(wr(lf[0],s,{tone:"sun",flow:go2(1.4,"sun",1)})); W.push(wr(s,lf[S.dst],{tone:"sun",flow:go2(1.4,"sun",1)})); });
           return {B:[...sp,...lf,a,b],L:[above(sp[0],"스파인 4대"),under(a,"서버 A"),S.dst?under(b,"서버 B"):above(b,"서버 B")],W,V:[[-210,-170,0],[250,170,0]]}; }},
        {n:"늘리기",k:"직접 해보기",h:"스파인을 늘리면 길도 늘어요",
         b:`<p>리프마다 스파인으로 올라가는 100G 링크가 하나씩 있다고 해요. 스파인을 더하면 어떻게 달라질까요?</p>`,
         c:S=>ctl(range("스파인 수","n",S.n,1,6,1,S.n+"대","1대","6대"))+`<p>${S.n===1?"스파인이 1대뿐이라 길도 1개예요. 그 스파인이 멈추면 리프끼리 길이 모두 끊겨요.":`리프 1에서 리프 4까지 길이 <b>${S.n}개</b>, 속도는 ${S.n} × 100G = <b>${S.n*100}G</b>예요. 한 대가 고장 나도 ${S.n-1}개가 남아요.`}</p>`,
         r:`리프에 남는 포트가 있으면 장비를 바꾸지 않고 스파인만 더해 길을 늘릴 수 있어요.`,
         scene:S=>{ const n=S.n, gap=n>1?Math.min(120,300/(n-1)):0, sp=seq(n,i=>sw("sp"+i,-210,(i-(n-1)/2)*gap,{m:"violet",w:96,d:52,n:6,lit:4,delay:i*50})), lf=leaves(4,60,105,{n:8,lit:3}), cap=part("bar","cap",250,0,{w:50,d:50,h:n*24,m:"sun",grow:1});
           const W=[]; lf.forEach((l,j)=>sp.forEach((s,i)=>W.push(j===0?wr(l,s,{tone:"sun",flow:go2(1.5,"sun",1)}):j===3?wr(s,l,{tone:"sun",flow:go2(1.5,"sun",1)}):wr(l,s,{tone:"mute"}))));
           return {B:[...sp,...lf,cap],L:[above(sp[0],`스파인 ${n}대`),above(cap,`${n*100}G`,{tone:"sun"}),above(lf[0],"리프 1"),above(lf[3],"리프 4")],W,V:[[-210,-190,0],[-210,190,0],[250,0,170]]}; }},
        {n:"크기",k:"직접 해보기",h:"스위치 포트 수로 크기가 정해져요",
         b:`<p>스위치 포트 수가 곧 한계예요. 리프는 포트 절반을 서버에, 절반을 스파인에 써요. 스파인은 포트마다 리프를 하나씩 받아요.</p>`,
         c:S=>{ const k=KS[S.kp]; return ctl(range("스위치 한 대의 포트 수","kp",S.kp,0,4,1,k+"개","8개","128개"))+`<p>리프 <b>${k}대</b>, 스파인 <b>${k/2}대</b>면 서버를 <b>${num(k*k/2)}대</b>까지 꽂아요. (${k/2} × ${k})</p>`; },
         r:`리프가 위쪽 포트를 줄이고 서버를 더 꽂기도 해요. 그 이야기는 다음 레슨(과구독)에서 해요.`,
         scene:S=>{ const v=KS.map(k=>(Math.log2(k*k/2)-3)*18), B=chart(v,{sp:84,w:50,d:60,id:"k",tone:i=>i===S.kp?"sun":"acc"});
           return {B,L:[...B.map((b,i)=>under(b,KS[i]+"포트")),above(B[S.kp],num(KS[S.kp]**2/2)+"대",{tone:"sun"})]}; }},
        {n:"층 더하기",k:"직접 해보기",h:"모자라면 층을 하나 더 쌓아요",
         b:`<p>스파인 위에 <b>슈퍼스파인</b>을 얹으면, 리프와 스파인을 묶은 덩어리(포드)를 여러 개 이을 수 있어요. 층을 바꿔 보세요.</p>`,
         c:S=>{ const k=K3[S.kk], h2=k*k/2, h3=k*k*k/4; return ctl(picks("층 수","t",["2층","3층"],S.t)+GAP+picks("스위치 포트 수","kk",K3.map(v=>v+"포트"),S.kk))+`<p>${S.t?`3층이면 서버 <b>${num(h3)}대</b>예요. 2층보다 ${k/2}배 많지만, 가장 먼 서버 사이에 스위치가 5개 끼어요.`:`2층이면 서버 <b>${num(h2)}대</b>예요. 서버 사이에는 스위치가 3개뿐이에요.`}</p>`; },
         r:`3층에서는 보통 포드를 여러 개 만들고, 맨 위에 슈퍼스파인을 둬요. 서버 수는 포트 수의 세제곱에 비례해요.`,
         scene:S=>{ const k=K3[S.kk], hosts=S.t?k*k*k/4:k*k/2, col=(id,x,m)=>seq(3,j=>sw(id+j,x,(j-1)*125,{m,n:6,lit:4,w:90,d:56})), a=col("t0",170,"acc"), b=col("t1",-10,"violet"), c=S.t?col("t2",-190,"sun"):[], bar=part("bar","hs",330,0,{w:46,d:46,h:(Math.log2(hosts)-3)*9,m:"sun",grow:1});
           const W=[]; for(const [u,v] of [[a,b],[b,c]]) u.forEach(p=>v.forEach(q=>W.push(wr(p,q,{tone:"mute"}))));
           return {B:[...a,...b,...c,bar],L:[above(a[0],"리프"),above(b[0],"스파인"),...(S.t?[above(c[0],"슈퍼스파인")]:[]),above(bar,`서버 ${num(hosts)}대`,{tone:"sun"})],W,V:[[-190,-190,0],[330,0,150]]}; }},
        {n:"왜 이 모양",k:"개념",h:"옛 3층 나무와 견줘 봐요",
         b:`<p>서버끼리 주고받는 일이 늘자, 위로만 오르는 옛 3층 나무가 좁아졌어요.</p><table class="calc"><tr><th></th><th>옛 나무</th><th>스파인·리프</th></tr><tr><td><b>위로 가는 길</b></td><td>일부는 막아 둬요</td><td>모두 써요</td></tr><tr><td><b>서버 사이</b></td><td>위치마다 달라요</td><td>리프가 다르면 늘 3칸</td></tr><tr><td><b>키울 때</b></td><td>윗장비를 키워요</td><td>장비를 더해요</td></tr></table>`,
         r:`옛 구조에서는 고리를 막는 STP가 길 하나를 막아 두는 일이 흔했어요. 지금은 이를 피하는 방법이 여럿이에요.`,
         scene:()=>{ const sm={w:62,d:42,h:26,n:4}, core=sw("oc",-250,-110,{...sm,m:"navy"}), ag=seq(2,i=>sw("oa"+i,-130,-160+i*100,{...sm,m:"navy"})), ac=seq(4,j=>sw("ox"+j,-10,-215+j*62,{...sm,m:"navy"}));
           const sp=seq(2,i=>sw("ns"+i,-210,95+i*110,{...sm,m:"violet"})), lf=seq(4,j=>sw("nl"+j,-10,40+j*62,{...sm,m:"acc"}));
           const W=[...ag.map(a=>wr(core,a,{tone:"mute"})),...ac.map((x,j)=>wr(ag[j>>1],x,{tone:"mute"})),wr(ac[1],ag[1],{tone:"cut"}),...lf.flatMap(l=>sp.map(s=>wr(l,s,{tone:"acc"})))];
           return {B:[core,...ag,...ac,...sp,...lf],L:[above(core,"코어"),under(ac[3],"옛 나무"),tg("blk",-70,-120,10,"막아 둔 길","bad",0),above(sp[0],"스파인"),under(lf[3],"스파인·리프")],W,V:[[-250,-230,0],[-10,230,0]]}; }}
      ]};
  })();

  /* ───────────────── 2. 과구독과 대역폭 ───────────────── */
  const OVERSUB=(()=>{
    const DOWN=48*25, SC=[["웹 서비스",.15,.7],["데이터 분석",.5,.9],["AI 학습",.6,.9],["백업·보관",.05,.8]], RT=[1,2,3,4], U6=[3,4,5,6,7,8,9,10,11,12];
    const PAT=[{n:"흩어져 보내요",up:480,port:10,t:"서버 48대가 각자 10G를 여러 리프로 흩어 보내요. 위쪽은 80%지만 받는 서버 포트는 여유로워요."},
      {n:"한 서버로 몰려요",up:400,port:400,t:"서버 40대가 10G씩 서버 한 대에게 보내요. 위쪽은 괜찮지만 받는 서버의 25G 포트에 400G가 몰려서 <b>그 포트가 막혀요</b>."},
      {n:"같은 리프끼리",up:0,port:10,t:"같은 리프 안 서버끼리만 보내요. 위쪽 링크는 쓰지 않아서 과구독과 상관없어요."}];
    const sim=memo((p,u)=>{ const r=rng(21+p), cap=u*100; let over=0,lost=0,tot=0; const first=[]; for(let t=0;t<2000;t++){ let k=0; for(let i=0;i<48;i++) if(r()<p/100) k++; const off=k*25; tot+=off; if(off>cap){ over++; lost+=off-cap; } if(t<16) first.push(off); } return {over:over/2000,lost:tot?lost/tot:0,first,cap}; });
    const need=i=>DOWN*SC[i][1]*SC[i][2];
    const rack=(load=1)=>part("server","rk",-270,-20,{w:70,d:60,h:100,m:"navy",n:6,load}), leaf=(o={})=>sw("lf",-80,-20,{n:8,lit:8,...o}), spine=()=>sw("sp",120,-20,{m:"violet"});
    const loads=[38,92,55,100,41,60];
    return {id:"oversub",title:"과구독과 대역폭",sub:"서버 쪽 속도 합과 위쪽 속도 합을 견주면, 한꺼번에 몰릴 때 얼마나 막힐지 알 수 있어요.",legend:EX,key:"과구독 oversubscription 대역폭 업링크 인캐스트 1:1 비율",
      init:()=>({step:0,sv:48,u:6,r:1,p:50,um:1,pt:0,u6:6,sc:0,u8:6}),
      goals:[["서버 쪽과 위쪽 속도 합",0],["과구독 비율 구하기",1],["1:1과 3:1의 차이",2],["모두 동시에 쓰면",3],["서버가 몰리는 패턴",4],["링크를 늘리는 값",5],["평균만 보면 안 되는 까닭",6],["필요한 비율 직접 정하기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["아래 합",num(S.sv*25)+"G",1],["위쪽 합","600G",0]];
        if(s===1) return [["과구독 비율",rt(DOWN/(S.u*100)),1],["위쪽 합",S.u*100+"G",0]];
        if(s===2) return [["비율",RT[S.r]+":1",1],["한 대 몫",num1(25/RT[S.r])+"G",1]];
        if(s===3){ const a=sim(S.p,[3,6,12][S.um]); return [["위쪽 모자란 순간",pct(a.over),1],["못 올라간 몫",pct(a.lost),0]]; }
        if(s===4){ const a=PAT[S.pt]; return [["위쪽 사용",pct(a.up/600),0],["받는 포트 사용",pct(a.port/25),1]]; }
        if(s===5) return [["링크",20*S.u6+"개",0],["스파인",S.u6+"대",0],["비용",num(80*S.u6),1]];
        if(s===6) return [["평균 사용률",Math.round(mean(loads))+"%",0],["가장 바쁜 링크","100%",1]];
        const n=need(S.sc), u=n/(S.u8*100); return [["필요한 속도",num(n)+"G",0],["위쪽 사용률",pct(u),1],["비율",rt(DOWN/(S.u8*100)),0]]; },
      steps:[
        {n:"위와 아래",k:"직접 해보기",h:"아래 속도 합과 위쪽 속도 합",
         b:`<p>리프 아래에는 서버가, 위에는 스파인으로 가는 링크가 있어요. 서버 한 대는 25G, 위쪽은 100G 링크 6개예요. 서버 수를 바꿔 보세요.</p>`,
         c:S=>{ const d=S.sv*25; return ctl(range("서버 수","sv",S.sv,8,48,8,S.sv+"대","8대","48대"))+`<p>아래 ${S.sv} × 25G = <b>${num(d)}G</b>, 위 6 × 100G = <b>600G</b>이에요. ${d>600?`아래가 ${num(d-600)}G 더 커서 다 같이 올려 보내면 못 올라가요.`:d===600?"딱 같아요.":"위가 더 커서 넉넉해요."}</p>`; },
         r:`25G 서버와 100G 위쪽 링크는 흔한 조합 중 하나일 뿐이에요. 숫자는 예시예요.`,
         scene:S=>{ const d=S.sv*25, rk=rack(S.sv/48), lf=leaf(), sp=spine(), bd=part("bar","bd",-175,-150,{w:50,d:50,h:Math.max(6,d*.11),m:"acc",grow:1}), bu=part("bar","bu",20,-150,{w:50,d:50,h:66,m:"sun",grow:1});
           return {B:[rk,lf,sp,bd,bu],L:[above(bd,`아래 ${num(d)}G`),above(bu,"위 600G",{tone:"sun"}),under(lf,"리프")],W:[wr(rk,lf,{flow:go2(1.4,"sun",3)}),wr(lf,sp,{tone:"acc",flow:go2(1.8,"sun",2)})],V:[[-270,-20,110],[120,-20,40],[20,-150,140]]}; }},
        {n:"비율",k:"직접 해보기",h:"과구독 비율을 구해요",
         b:`<p>아래 합을 위쪽 합으로 나눈 값이 <b>과구독 비율</b>이에요. 서버가 모두 한꺼번에 보내면 위쪽이 이 비율만큼 모자라요. 위쪽 링크 수를 바꿔 보세요.</p>`,
         c:S=>{ const q=DOWN/(S.u*100); return ctl(pickN("위쪽 100G 링크","u",[2,3,4,6,8,12],S.u,"개"))+`<p>1,200G ÷ ${S.u*100}G = <b>${rt(q)}</b>. ${q>1?`다 같이 보내면 위쪽이 ${Math.round(q*10)/10}배 모자라요.`:"위쪽이 아래와 같아서 모자라지 않아요."}</p>`; },
         r:`1:1은 위쪽과 아래가 같다는 뜻이에요. 비율이 클수록 싸지만, 몰릴 때 더 막혀요.`,
         scene:S=>{ const rk=rack(), lf=leaf(), sp=spine(), q=DOWN/(S.u*100), W=[wr(rk,lf,{flow:go2(1.4,"sun",3)})];
           seq(S.u,i=>{ const off=(i-(S.u-1)/2)*6; W.push({p:[[lf.x+lf.w/2,lf.y+lf.d/2+off,2],[sp.x+sp.w/2,sp.y+sp.d/2+off,2]],tone:"acc",flow:go2(1.6,"sun",1)}); });
           return {B:[rk,lf,sp],L:[above(rk,"서버 48대"),above(lf,rt(q),{tone:"sun"}),above(sp,`${S.u} × 100G`)],W,V:[[-270,-20,110],[120,-20,40]]}; }},
        {n:"1:1과 3:1",k:"직접 해보기",h:"비율마다 한 대 몫이 달라요",
         b:`<p>1:1은 모두 한꺼번에 보내도 막히지 않아요. 3:1이면 서버 한 대 몫이 3분의 1로 줄어요. 비율을 골라 보세요.</p>`,
         c:S=>{ const r=RT[S.r], links=Math.ceil(DOWN/r/100); return ctl(picks("과구독 비율","r",RT.map(v=>v+":1"),S.r))+`<p>서버 48대가 한꺼번에 보내면 한 대 몫은 25G ÷ ${r} = <b>${num1(25/r)}G</b>예요. 위쪽은 100G 링크 ${links}개가 필요해요.</p>`; },
         r:`다 같이 보내는 일은 드물어서 2:1에서 4:1쯤을 쓰는 곳이 많아요. 일에 따라 달라요.`,
         scene:S=>{ const B=chart(RT.map(r=>25/r*5),{sp:90,w:56,d:60,id:"g",tone:i=>i===S.r?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,RT[i]+":1")),above(B[S.r],num1(25/RT[S.r])+"G",{tone:"sun"})]}; }},
        {n:"모두 동시에",k:"직접 해보기",h:"몰리는 순간을 모의실험해요",legend:SIM,
         b:`<p>서버가 늘 다 같이 보내지는 않아요. 서버마다 어느 순간 보낼 확률을 정하고 2,000번 뽑아서, 위쪽이 모자란 때를 세어 봐요.</p>`,
         c:S=>{ const u=[3,6,12][S.um], a=sim(S.p,u); return ctl(range("한 순간에 보낼 확률","p",S.p,10,100,10,S.p+"%","10%","100%")+GAP+picks("위쪽 100G 링크","um",["3개","6개","12개"],S.um))+`<p>위쪽(${a.cap}G)이 모자란 순간은 <b>${pct(a.over)}</b>, 못 올라간 몫은 ${pct(a.lost)}예요.</p>`; },
         r:`확률이 같아도 서버들이 같은 일을 같은 시각에 시작하면 더 자주 몰려요. 그래서 평균만 믿지 않아요.`,
         scene:S=>{ const u=[3,6,12][S.um], a=sim(S.p,u), B=chart(a.first,{sp:32,w:22,d:56,unit:.11,id:"t",lag:8,tone:i=>a.first[i]>a.cap?"bad":"acc"}), x0=B[0].x-6, x1=B.at(-1).x+B.at(-1).w+6, z=a.cap*.11;
           return {B,L:[tg("cap",x1,30,z,`위쪽 용량 ${a.cap}G`,"bad",-14)],W:[{p:[[x0,32,z],[x1,32,z]],tone:"bad",over:1}],V:[[x0,0,0],[x1,0,140]]}; }},
        {n:"몰림 패턴",k:"직접 해보기",h:"누가 누구에게 보내는지 봐요",
         b:`<p>평균이 같아도 몰리는 모양에 따라 막히는 곳이 달라요. 서버는 평소 10G씩 보낸다고 해요. 패턴을 골라 보세요.</p>`,
         c:S=>ctl(picks("보내는 모양","pt",PAT.map(x=>x.n),S.pt))+`<p>${PAT[S.pt].t}</p>`,
         r:`이렇게 한 곳으로 몰리는 일을 인캐스트라고 해요. 위쪽을 늘려도 받는 서버 포트는 그대로예요.`,
         scene:S=>{ const a=PAT[S.pt], u=a.up/600, p=a.port/25, B=[part("bar","bu",-80,0,{w:70,d:70,h:Math.max(4,Math.min(2,u)*80),m:u>1?"bad":"acc",grow:1}),part("bar","bp",80,0,{w:70,d:70,h:Math.max(4,Math.min(2,p)*80),m:p>1?"bad":"acc",grow:1})];
           return {B,L:[above(B[0],`${num(a.up)}G / 600G`,{tone:u>1?"bad":"mute"}),above(B[1],`${num(a.port)}G / 25G`,{tone:p>1?"bad":"mute"}),under(B[0],"위쪽 링크"),under(B[1],"받는 서버 포트")],W:[{p:[[-130,45,80],[130,45,80]],tone:"bad",over:1}],V:[[-100,0,170],[100,0,0]]}; }},
        {n:"링크 값",k:"직접 해보기",h:"링크를 늘리는 값을 따져요",
         b:`<p>리프가 20대인 곳을 생각해요. 위쪽 링크를 늘리면 스파인도 그만큼 늘어요. 링크 하나(양쪽 포트, 광모듈, 선)를 비용 4로 칠게요.</p>`,
         c:S=>ctl(range("리프 하나의 위쪽 링크","u6",S.u6,3,12,1,S.u6+"개","3개","12개"))+`<p>링크 ${20*S.u6}개, 스파인 ${S.u6}대, 비용 <b>${num(80*S.u6)}</b>이에요. 비율은 <b>${rt(DOWN/(S.u6*100))}</b>이고, 6개에서 12개로 가면 비용이 480에서 960으로 2배가 돼요.</p>`,
         r:`케이블과 광모듈 값은 시기와 제품마다 크게 달라요. 비용 4는 설명용 숫자예요.`,
         scene:S=>{ const B=chart(U6.map(u=>80*u*.13),{sp:52,w:36,d:56,id:"c",tone:i=>U6[i]===S.u6?"sun":"acc"}), i=U6.indexOf(S.u6); return {B,L:[above(B[i],`비용 ${num(80*S.u6)}`,{tone:"sun"}),under(B[0],"링크 3개"),under(B[9],"링크 12개")]}; }},
        {n:"한쪽만 막혀도",k:"개념",h:"평균이 낮아도 한 링크는 꽉 차요",
         b:`<p>위쪽 링크가 여러 개여도 흐름 하나는 보통 한 링크에만 실려요. 몇 흐름이 한 링크에 몰리면, 전체 평균이 낮아도 그 링크는 꽉 차요.</p>`,
         r:`과구독 비율은 평균 이야기예요. 가장 바쁜 링크의 사용률도 같이 지켜봐요.`,
         scene:()=>{ const B=chart(loads,{sp:62,w:44,d:60,unit:1.3,id:"l",tone:i=>loads[i]>=90?"bad":"acc"}), x0=B[0].x-6, x1=B[5].x+B[5].w+6; return {B,L:[above(B[1],"92%",{tone:"bad"}),above(B[3],"꽉 찼어요",{tone:"bad"}),under(B[2],`평균 ${Math.round(mean(loads))}%`,{tone:"sun"})],W:[{p:[[x0,32,130],[x1,32,130],],tone:"bad",over:1}]}; }},
        {n:"비율 정하기",k:"직접 해보기",h:"일에 맞춰 위쪽 링크를 정해요",
         b:`<p>일마다 몰리는 정도가 달라요(예시 값). 사용률이 70% 안쪽이 되게 링크 수를 정해 봐요.</p>`,
         c:S=>{ const n=need(S.sc), u=n/(S.u8*100), rec=Math.max(2,Math.ceil(n/70)); return ctl(picks("하는 일","sc",SC.map(x=>x[0]),S.sc)+GAP+range("위쪽 100G 링크","u8",S.u8,2,12,1,S.u8+"개","2개","12개"))+`<p>필요 ${num(n)}G, 용량 ${S.u8*100}G, 사용률 <b>${pct(u)}</b>. ${u>1?"모자라요.":u>.8?"빠듯해요.":u>.7?"조금 높아요.":u>.3?"알맞아요.":"링크가 놀아요."} 70% 안쪽은 ${rec}개부터예요.</p>`; },
         r:`실제 값은 측정해서 정해요. 여기 숫자는 예시예요.`,
         scene:S=>{ const n=need(S.sc), cap=S.u8*100, u=n/cap, B=[part("bar","nd",-80,0,{w:70,d:70,h:Math.max(4,n*.1),m:"sun",grow:1}),part("bar","cp",80,0,{w:70,d:70,h:cap*.1,m:u>1?"bad":u>.8?"sun":"acc",grow:1})];
           return {B,L:[above(B[0],`필요 ${num(n)}G`,{tone:"sun"}),above(B[1],`용량 ${cap}G`),under(B[0],SC[S.sc][0]),under(B[1],rt(DOWN/cap))],V:[[0,0,150]]}; }}
      ]};
  })();

  /* ───────────────── 3. 네트워크 위에 네트워크 덮기 ───────────────── */
  const VXLAN=(()=>{
    const INNER=[64,512,1514], LAY=[["VXLAN 머리글",8,"teal"],["UDP",8,"violet"],["겉 IP",20,"sun"],["겉 이더넷",14,"acc"]], MT=[1500,1600,9000], NEED=[3000,10000,100000,1000000], NEEDT=["3천","1만","10만","100만"];
    const tower=(cnt,inner,bytesOn)=>{ const B=[slab("ly0",0,0,inner,"white",{w:190,d:70,h:24,z:0,fs:14})]; LAY.slice(0,cnt).forEach(([t,by,m],i)=>B.push(slab("ly"+(i+1),0,0,bytesOn?`${t} ${by}B`:t,m,{w:190,d:70,h:24,z:(i+1)*30,fs:14,delay:i*80}))); return B; };
    const addBytes=n=>LAY.slice(0,n).reduce((a,x)=>a+x[1],0);
    const frag=(ip,M)=>{ const outer=ip+50, per=Math.floor((M-20)/8)*8, data=outer-20, n=outer<=M?1:Math.ceil(data/per); return {outer,n,sizes:n===1?[outer]:seq(n,i=>i<n-1?per+20:data-per*(n-1)+20)}; };
    const linked=v=>{ const out=[]; for(let i=0;i<4;i++) for(let j=i+1;j<4;j++) if(v[i]===v[j]) out.push([i,j]); return out; };
    const VMY=[-168,-92,92,168], STX=[-260,-130,0,130,260];
    const POS=["VM1이 VM3에게 평범한 프레임을 보내요. 겉포장은 아직 없어요.","VTEP 1이 VM3이 VTEP 2 뒤에 있다는 걸 알고 겉포장을 씌워요.","스파인은 <b>겉 주소만</b> 읽어요. 속 주소는 열어 보지 않아요.","VTEP 2에 도착했어요. 곧 겉포장을 벗겨요.","VM3이 원래 프레임을 그대로 받아요. 중간에 포장이 있었는지 몰라요."];
    return {id:"vxlan",title:"네트워크 위에 네트워크 덮기",sub:"원래 프레임을 UDP 안에 싸서 보내면, 서버를 옮겨도 주소를 그대로 둘 수 있어요.",legend:"주소는 문서용 예시예요. 헤더 크기는 보통 값이고 구현마다 달라요.",key:"vxlan vtep vni 오버레이 언더레이 캡슐화 mtu evpn",
      init:()=>({step:0,ov:0,mv:0,ly:0,fs:2,ip:1500,mt:0,v:[0,1,0,1],k:0,pos:0,nd:0}), enter:S=>{ S.k=0; },
      acts:{move:S=>{ S.mv=S.mv?0:1; },...Object.fromEntries(seq(4,i=>["t"+i,S=>{ S.v[i]^=1; }])),send:S=>{ S.k++; },reset:S=>{ S.k=0; }},
      goals:[["서버를 옮겨도 같은 주소",0],["겉포장 구조",1],["바이트 더하기",2],["한계 크기를 넘으면",3],["VNI로 네트워크 가르기",4],["끝점이 주소표를 배워요",5],["겉 주소와 속 주소",6],["VLAN보다 많은 번호",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["VM 주소",S.mv&&!S.ov?"198.51.100.7":"192.0.2.10",1],["친구 연결",S.mv&&!S.ov?"안 닿아요":"닿아요",0]];
        if(s===1) return [["겉 층","4겹",0],["속 층","1겹",1]];
        if(s===2){ const oh=addBytes(S.ly), t=INNER[S.fs]+oh; return [["늘어난 바이트",oh+"B",1],["합계",num(t)+"B",0]]; }
        if(s===3){ const f=frag(S.ip,MT[S.mt]); return [["겉포장 후",f.outer+"B",1],["조각",f.n+"개",0]]; }
        if(s===4) return [["통하는 짝",linked(S.v).length+" / 6",1],["VNI 5001",S.v.filter(x=>!x).length+"대",0]];
        if(s===5) return [["보낸 프레임",S.k+"번",0],["배운 자리",Math.min(2,S.k)+"개",1]];
        if(s===6) return [["지금 위치",["VM1","VTEP 1","스파인","VTEP 2","VM3"][S.pos],0],["겉포장",S.pos>=1&&S.pos<=3?"있어요":"없어요",1]];
        const n=NEED[S.nd]; return [["필요한 수",num(n)+"개",1],["VLAN 최대","4,094개",0],["VNI 최대","16,777,216개",0]]; },
      steps:[
        {n:"옮겨도 그대로",k:"직접 해보기",h:"서버를 옮겨도 주소는 그대로",
         b:`<p>스파인·리프 망은 칸(랙)마다 주소 대역이 달라요. 그래도 VM(가상 서버)을 다른 칸으로 옮길 때 친구가 부르던 주소가 그대로면 좋겠어요. 방식을 골라 옮겨 보세요.</p>`,
         c:S=>ctl(picks("방식","ov",["그냥 이어요","덮어서 이어요"],S.ov)+GAP+act("move",S.mv?"VM 되돌리기":"VM을 서버 B로 옮기기",1))+`<p>${!S.mv?"VM이 서버 A에 있어요. 친구가 192.0.2.10으로 부르면 잘 닿아요.":S.ov?"VM이 옮겨 가도 192.0.2.10 그대로예요. 겉에 새 포장을 씌워 서버 B로 보내 줘요.":"서버 B 칸의 주소 198.51.100.7을 새로 받았어요. 친구가 부르던 192.0.2.10은 <b>아무도 받지 않아요</b>."}</p>`,
         r:`이렇게 실제 망(언더레이) 위에 가상의 망을 덮는 걸 오버레이라고 해요.`,
         scene:S=>{ const bad=S.mv&&!S.ov, hA=part("server","hA",-120,-130,{m:"navy",h:96}), hB=part("server","hB",-120,130,{m:"navy",h:96}), sp=sw("sp",110,0,{m:"violet"}), fr=part("laptop","fr",270,0,{w:90,d:66,h:66}), vm=part("pack","vm",-120,S.mv?130:-130,{z:96,w:44,d:40,h:32,m:"sun",text:"VM",fs:13}), to=S.mv&&S.ov?hB:S.mv?hA:hA, tone=bad?"bad":"sun";
           return {B:[hA,hB,sp,fr,vm],L:[above(vm,bad?"198.51.100.7":"192.0.2.10",{tone:bad?"bad":"ok"}),under(hA,"서버 A"),under(hB,"서버 B"),above(fr,"친구: 192.0.2.10으로 접속",{tone:"sun"})],W:[wr(hA,sp),wr(hB,sp),wr(sp,fr,{tone:"road"}),wr(fr,sp,{tone:"acc",flow:go2(1.6,tone,1)}),wr(sp,S.mv&&S.ov?hB:hA,{tone:bad?"bad":"acc",flow:go2(1.6,tone,1)})],V:[[-120,-190,100],[-120,190,0],[270,0,70]]}; }},
        {n:"겉포장",k:"개념",h:"원래 프레임을 통째로 싸요",
         b:`<p>상자 안에 원래 상자를 통째로 넣어요. 원래 이더넷 프레임을 <b>UDP</b> 안에 넣고, 겉에 새 IP와 이더넷을 붙여요. 이 방식이 <b>VXLAN</b>이에요.</p><p>중간 라우터는 겉 주소만 보고 옮겨요.</p>`,
         r:`UDP 도착 포트는 보통 4789예요. 출발 포트는 속 흐름에서 계산해 길 나누기에도 쓰여요.`,
         scene:()=>{ const B=tower(4,"원래 프레임"); return {B,L:[above(B[4],"겉: 라우터가 읽어요",{tone:"sun"}),under(B[0],"속: 그대로 들어 있어요")],V:[[0,0,160],[0,0,0]]}; }},
        {n:"바이트",k:"직접 해보기",h:"겉포장으로 늘어나는 바이트",
         b:`<p>겉포장 층마다 바이트가 더해져요. 층을 하나씩 쌓아 보고, 속 프레임이 작을 때와 클 때를 견줘 보세요.</p>`,
         c:S=>{ const oh=addBytes(S.ly), t=INNER[S.fs]+oh; return ctl(range("겉포장 층","ly",S.ly,0,4,1,S.ly+"층","없음","4층")+GAP+picks("속 프레임 크기","fs",INNER.map(v=>num(v)+"B"),S.fs))+`<p>${S.ly?`<b>${oh}바이트</b>가 늘어서 합계 ${num(t)}B예요. 전체의 ${pc1(oh/t*100)}가 포장이에요.`:"아직 포장이 없어요. 원래 프레임 그대로예요."}</p>`; },
         r:`겉 IP가 IPv6이면 20바이트가 더 늘어요. 겉에 VLAN 표를 달면 4바이트가 더해지기도 해요.`,
         scene:S=>{ const oh=addBytes(S.ly), B=tower(S.ly,`원래 프레임 ${num(INNER[S.fs])}B`,1), top=B.at(-1); return {B,L:[{...above(top,`합계 ${num(INNER[S.fs]+oh)}B`,{tone:"sun"}),id:"tot"}],V:[[0,0,160],[0,0,0]]}; }},
        {n:"크기 한계",k:"직접 해보기",h:"한계 크기를 넘으면 쪼개져요",
         b:`<p>겉포장하면 패킷이 50바이트쯤 커져요. 길의 한계 크기(<b>MTU</b>)를 넘는 패킷은 못 지나가요.</p>`,
         c:S=>{ const M=MT[S.mt], f=frag(S.ip,M); return ctl(range("속 패킷 크기","ip",S.ip,600,1500,50,S.ip+"B","600B","1,500B")+GAP+picks("길의 한계 크기","mt",MT.map(v=>num(v)+"B"),S.mt))+`<p>${f.n===1?`겉포장까지 <b>${f.outer}B</b>라서 한계 ${num(M)}B 안에 들어가요.`:`겉포장까지 <b>${f.outer}B</b>로 한계 ${num(M)}B를 넘어요. <b>${f.n}조각</b>으로 쪼개요. 쪼개면 안 되는 패킷은 버려져요.`}</p>`; },
         r:`보통 길의 MTU를 늘려 풀어요. 데이터센터는 9000바이트 안팎 점보 프레임을 자주 써요.`,
         scene:S=>{ const M=MT[S.mt], f=frag(S.ip,M), ok=f.n===1, a=slab("pk0",-270,0,`속 ${S.ip}B`,"white",{w:110,d:50,h:20,fs:13}), vt=part("hub","vt",-130,0,{w:80,d:70,h:34,icon:"link"}), pk=slab("pk1",10,0,`겉포장 ${f.outer}B`,ok?"acc":"bad",{w:120,d:50,h:20,fs:13}), um=sw("um",150,0,{m:"violet",w:90}),
             res=f.sizes.map((z,i)=>slab("rs"+i,290,f.n===1?0:(i-.5)*84,`${z}B`,ok?"green":"sun",{w:90,d:50,h:20,fs:13}));
           return {B:[a,vt,pk,um,...res],L:[above(vt,"VTEP"),above(um,`한계 ${num(M)}B`,{tone:ok?"mute":"bad"}),above(res[0],ok?"통과":`${f.n}조각`,{tone:ok?"ok":"bad"})],W:[wr(a,vt),wr(vt,pk),wr(pk,um,{flow:go2(1.5,ok?"sun":"bad",1)}),...res.map(r=>wr(um,r))],V:[[-270,0,60],[290,-60,60],[290,60,60]]}; }},
        {n:"VNI",k:"직접 해보기",h:"VNI 번호로 네트워크를 갈라요",
         b:`<p>겉포장 안의 <b>VNI</b> 번호표가 같은 VM끼리만 한 가상 망으로 묶어요. VM을 눌러 VNI를 바꿔 봐요.</p>`,
         c:S=>ctl(`<div class="lb">눌러서 VNI 바꾸기</div><div class="picks">${seq(4,i=>act("t"+i,`VM${i+1} · ${S.v[i]?5002:5001}`,1)).join("")}</div>`)+`<p>통하는 짝은 <b>${linked(S.v).length}쌍</b>이에요.${linked(S.v).length===6?" 모두 한 망이에요.":linked(S.v).length===0?" 모두 갈라졌어요.":""}</p>`,
         r:`VNI는 24비트 숫자예요. 주소가 같아도 VNI가 다르면 섞이지 않아요.`,
         scene:S=>{ const pa=[part("pad","pa",-60,-130,{w:170,d:150,h:10}),part("pad","pb",-60,130,{w:170,d:150,h:10})], vm=seq(4,i=>part("pack","vm"+i,-60,VMY[i],{z:10,w:50,d:44,h:36,m:S.v[i]?"sun":"acc",text:"VM"+(i+1),fs:14})), ul=sw("ul",170,0,{m:"violet"});
           return {B:[...pa,...vm,ul],L:[...vm.map((m,i)=>above(m,"VNI "+(S.v[i]?5002:5001),{tone:S.v[i]?"sun":"mute"})),under(pa[0],"서버 A"),under(pa[1],"서버 B")],W:[wr(pa[0],ul),wr(pa[1],ul),...linked(S.v).map(([i,j])=>({p:[[-60,VMY[i],56],[-60,VMY[j],56]],tone:S.v[i]?"sun":"acc",over:1,flow:go2(1.8,S.v[i]?"sun":"acc",1)}))],V:[[-60,-210,60],[-60,210,0],[170,0,40]]}; }},
        {n:"주소표",k:"직접 해보기",h:"끝점이 주소표를 배워요",
         b:`<p>겉포장을 씌우고 벗기는 끝점을 <b>VTEP</b>이라고 해요. VM이 어느 VTEP 뒤에 있는지 처음엔 몰라서, 주고받으며 배워요.</p>`,
         c:S=>ctl(act("send","프레임 보내기")+act("reset","처음으로",1))+(S.k?`<p>${S.k===1?"VTEP 1이 VM3의 자리를 몰라서 모든 VTEP에 <b>뿌려요</b>. VTEP 2는 VM1이 VTEP 1 뒤에 있다는 걸 <b>배워요</b>.":S.k===2?"VM3이 답해요. VTEP 2는 자리를 알아서 곧장 보내고, VTEP 1은 VM3의 자리를 배워요.":"이제 양쪽이 서로의 자리를 알아서 뿌리지 않고 곧장 보내요."}</p>`:`<p>VTEP들의 표가 비었어요. 눌러서 VM1이 VM3에게 보내게 해 보세요.</p>`),
         r:`배우는 대신 BGP EVPN 같은 약속으로 주소를 미리 나눠 주면 뿌리는 일이 줄어요. 큰 곳에서 많이 써요.`,
         scene:S=>{ const hs=seq(3,i=>part("server","h"+i,-190,(i-1)*150,{h:90,m:"acc"})), vms=seq(3,i=>part("pack","m"+i,-190,(i-1)*150,{z:90,w:40,d:36,h:28,m:"sun",text:["VM1","VM3","VM5"][i],fs:12})), ul=sw("ul",60,0,{m:"violet"}), src=S.k%2===1?0:1, dst=1-src, W=hs.map(h=>wr(h,ul));
           if(S.k===1) W.push(wr(hs[0],ul,{tone:"acc",flow:go2(1.4,"sun",1)}),wr(ul,hs[1],{tone:"acc",flow:go2(1.4,"sun",1)}),wr(ul,hs[2],{tone:"bad",flow:go2(1.4,"bad",1)})); else if(S.k>1) W.push(wr(hs[src],ul,{tone:"acc",flow:go2(1.4,"sun",1)}),wr(ul,hs[dst],{tone:"acc",flow:go2(1.4,"sun",1)}));
           return {B:[...hs,...vms,ul],L:[...hs.map((h,i)=>above(vms[i],"VTEP "+(i+1))),under(hs[0],S.k>=2?"VM3은 VTEP 2":"표가 비었어요",{tone:S.k>=2?"sun":"mute"}),under(hs[1],S.k>=1?"VM1은 VTEP 1":"표가 비었어요",{tone:S.k>=1?"sun":"mute"}),under(hs[2],"표가 비었어요")],W,V:[[-190,-190,130],[-190,190,0],[60,0,40]]}; }},
        {n:"따라가기",k:"직접 해보기",h:"겉 주소와 속 주소를 따라가요",
         b:`<p>프레임이 VM1에서 VM3까지 가요. 슬라이더를 밀어 어디서 포장하고 벗기는지, 그때 겉과 속 주소가 어떻게 다른지 봐요.</p>`,
         c:S=>{ const w=S.pos>=1&&S.pos<=3; return ctl(range("프레임의 위치","pos",S.pos,0,4,1,["VM1","VTEP 1","스파인","VTEP 2","VM3"][S.pos],"출발","도착"))+table(["","보내는 곳","받는 곳"],[["속","192.0.2.10","192.0.2.20"],[`<b>겉</b>`,w?"198.51.100.1":"–",w?"198.51.100.2":"–"]])+`<p>${POS[S.pos]}</p>`; },
         r:`스파인과 리프는 겉 주소만 보고 길을 골라요. 그래서 속 주소가 겹쳐도 상관없어요.`,
         scene:S=>{ const w=S.pos>=1&&S.pos<=3, st=[part("pack","s0",-260,0,{w:56,d:50,h:36,m:"sun",text:"VM1",fs:14}),part("hub","s1",-130,0,{w:80,d:70,h:34,icon:"link"}),sw("s2",0,0,{m:"violet",w:90}),part("hub","s3",130,0,{w:80,d:70,h:34,icon:"link"}),part("pack","s4",260,0,{w:56,d:50,h:36,m:"acc",text:"VM3",fs:14})], x=STX[S.pos], B=[...st,slab("pi",x,0,"속 프레임","white",{w:96,d:40,h:18,z:46,fs:12})]; if(w) B.push(slab("po",x,0,"겉포장","acc",{w:96,d:40,h:18,z:66,fs:12}));
           return {B,L:[...st.map((s,i)=>under(s,["VM1","VTEP 1","스파인","VTEP 2","VM3"][i]))],W:seq(4,i=>wr(st[i],st[i+1],{tone:i+1<=S.pos?"acc":"road"})),V:[[-260,0,100],[260,0,100]]}; }},
        {n:"번호 수",k:"직접 해보기",h:"VLAN은 4천 개뿐이에요",legend:"막대는 자릿수(로그)로 그렸어요. 실제 차이는 훨씬 커요.",
         b:`<p>옛 VLAN 번호는 12비트라 쓸 수 있는 게 4,094개예요. VNI는 24비트라 1,600만 개가 넘어요. 필요한 네트워크 수를 골라 보세요.</p>`,
         c:S=>{ const n=NEED[S.nd]; return ctl(picks("필요한 네트워크 수","nd",NEEDT.map(t=>t+"개"),S.nd))+`<p>${n<=4094?"VLAN으로도 되지만":"VLAN은 모자라요."} VXLAN 번호는 ${pct(n/16777216)}만 써요.</p>`; },
         r:`큰 클라우드는 고객마다 가상 망이 여럿이라 4천 개로는 모자랄 수 있어요.`,
         scene:S=>{ const n=NEED[S.nd], h=v=>Math.log10(v)*20, B=[part("bar","vl",-130,0,{w:60,d:60,h:h(4094),m:4094>=n?"green":"bad",grow:1}),part("bar","vn",0,0,{w:60,d:60,h:h(16777216),m:"green",grow:1}),part("bar","nd",130,0,{w:60,d:60,h:h(n),m:"sun",grow:1})];
           return {B,L:[above(B[0],"4,094"),above(B[1],"16,777,216"),above(B[2],num(n),{tone:"sun"}),under(B[0],"VLAN 12비트"),under(B[1],"VNI 24비트"),under(B[2],"필요한 수")],V:[[0,0,160]]}; }}
      ]};
  })();

  /* ───────────────── 4. 라벨만 보고 넘기기 ───────────────── */
  const MPLS=(()=>{
    const ST={A:[-260,0],r1:[-130,0],r2:[0,0],r3:[130,-90],r4:[130,90],B:[260,-90],C:[260,90]}, TOP={A:66,B:66,C:66,r1:40,r2:40,r3:40,r4:40}, NAME={r1:"R1",r2:"R2",r3:"R3",r4:"R4"};
    const LINKS=[["A","r1"],["r1","r2"],["r2","r3"],["r2","r4"],["r3","B"],["r4","C"]];
    const net=(o={})=>{ const h=(id,m)=>part("server",id,ST[id][0],ST[id][1],{w:60,d:54,h:60,m,...(o[id]||{})}), r=id=>part("hub",id,ST[id][0],ST[id][1],{w:80,d:70,h:34,icon:"split",m:"acc",...(o[id]||{})}); return {A:h("A","navy"),r1:r("r1"),r2:r("r2"),r3:r("r3"),r4:r("r4"),B:h("B","navy"),C:h("C","navy")}; };
    const route=d=>d?["A","r1","r2","r4","C"]:["A","r1","r2","r3","B"], edges=p=>p.slice(1).map((n,i)=>[p[i],n]);
    const roads=(N,on=[],flow=null)=>LINKS.map(([a,b])=>{ const hot=on.some(([x,y])=>x===a&&y===b); return wr(N[a],N[b],{tone:hot?"acc":"road",flow:hot&&flow?flow:null}); });
    const mk=(id,x,y,z,labels)=>[slab(id+"i",x,y,"IP 패킷","white",{w:70,d:40,h:18,z,fs:12}),...labels.map((t,i)=>slab(id+"l"+i,x,y,t,"sun",{w:70,d:40,h:18,z:z+20*(i+1),fs:12}))];
    const OUT=[[100,205],[101,310]], WHO=[["r1","입구 라우터","붙이기(push)",[],["라벨 100"],"입구 R1이 평범한 패킷에 <b>라벨 100</b>을 붙여요. 이제부터는 이 번호표만 봐요."],["r2","가운데 라우터","바꾸기(swap)",["라벨 100"],["라벨 205"],"가운데 R2는 라벨 100만 읽고 표에서 찾아 <b>205로 바꿔</b> 내보내요. 목적지 주소는 읽지 않아요."],["r3","출구 라우터","떼기(pop)",["라벨 205"],[],"출구 R3가 라벨을 <b>떼고</b> 평범한 패킷으로 돌려줘요."]];
    const pass=(S,pos)=>{ const d=S.dest, [a,b]=OUT[d]; return pos===1?[`라벨 ${a}`]:pos===2?[`라벨 ${b}`]:[]; };
    return {id:"mpls",title:"라벨만 보고 넘기기",sub:"주소를 읽는 대신 짧은 번호표(라벨)를 보고, 라우터마다 번호를 바꿔 달리는 방식이에요.",legend:EX,key:"mpls 라벨 ler lsr ldp push pop swap vpn 트래픽 엔지니어링",
      init:()=>({step:0,who:0,dest:0,pos:0,n:0,cu:0,ln:2}), enter:S=>{ S.n=0; },
      acts:{adv:S=>{ S.n=Math.min(3,S.n+1); },rst:S=>{ S.n=0; }},
      goals:[["주소 대신 라벨",0],["들어올 때 붙이고 나갈 때 떼기",1],["라벨을 바꾸며 달리기",2],["라벨 표 만들기",3],["길 지정과 서비스 가르기",4],["라벨 한 겹의 크기",5],["지금도 쓰이는 곳",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["찾는 방법","표를 훑기 / 칸 열기",0],["라벨 길이","20비트",1]];
        if(s===1) return [["하는 일",WHO[S.who][2],1],["라벨 수",["0 → 1","1 → 1","1 → 0"][S.who],0]];
        if(s===2) return [["지금 위치",["A","R1","R2",S.dest?"R4":"R3",S.dest?"C":"B"][S.pos],0],["붙은 라벨",pass(S,S.pos)[0]?.slice(3)||"없음",1]];
        if(s===3) return [["정한 라벨",S.n+" / 3개",1],["약속 방향","도착점 → 출발점",0]];
        if(s===4) return [["바깥 라벨","205",0],["속 라벨",S.cu?"50":"40",1]];
        if(s===5) return [["라벨",S.ln+"겹",0],["늘어난 크기",S.ln*4+"바이트",1]];
        return [["주 쓰임","통신사 백본",1],["데이터센터 안","VXLAN이 많아요",0]]; },
      steps:[
        {n:"라벨",k:"개념",h:"주소 대신 짧은 번호표",
         b:`<p>우편물마다 긴 주소를 읽는 대신, 분류 번호표를 붙여 두면 번호만 보고 옮겨요. 이 번호표가 <b>라벨</b>이고, 이 방식이 <b>MPLS</b>예요.</p><p>라우터는 라벨로 표의 칸을 바로 열어요.</p>`,
         r:`처음에는 주소 찾기를 빠르게 하려고 나왔어요. 지금은 길 지정과 고객 가르기에 더 많이 써요.`,
         scene:()=>{ const rt=part("hub","rt",0,0,{icon:"split",w:80,d:70,h:34}), a=part("drawers","dr1",-170,0,{r:4,c:4,open:9,m:"card"}), b=part("drawers","dr2",170,0,{r:2,c:2,open:1,m:"card"});
           return {B:[rt,a,b],L:[under(a,"주소: 긴 표를 비교해요"),under(b,"라벨: 칸을 바로 열어요"),above(rt,"라우터")],W:[wr(rt,a,{tone:"mute"}),wr(rt,b,{tone:"acc",flow:go2(1.4,"sun",1)})],V:[[-170,0,130],[170,0,100]]}; }},
        {n:"붙이고 떼기",k:"직접 해보기",h:"들어올 때 붙이고 나갈 때 떼요",
         b:`<p>라우터를 하나 골라, 패킷이 들어올 때와 나갈 때 어떻게 달라지는지 봐요. 처음 라우터는 붙이고, 끝 라우터는 떼요.</p>`,
         c:S=>ctl(picks("살펴볼 라우터","who",WHO.map(w=>w[1]),S.who))+`<p>${WHO[S.who][5]}</p>`,
         r:`끝에서 한 칸 앞 라우터가 미리 떼는 방법(PHP)도 흔해요. 여기서는 끝 라우터가 떼는 걸로 그렸어요.`,
         scene:S=>{ const [id,,, bf, af]=WHO[S.who], N=net({}), [x,y]=ST[id], B=[...Object.values(N),...mk("bf",x-50,y+75,0,bf),...mk("af",x+50,y+75,0,af)];
           return {B,L:[above(N[id],NAME[id],{tone:"sun"}),tg("lbf",x-50,y+75,0,"들어올 때","mute",30),tg("laf",x+50,y+75,0,"나갈 때","sun",30)],W:roads(N,edges(route(0))),V:[[-260,0,70],[260,90,0]]}; }},
        {n:"라벨 바꾸기",k:"직접 해보기",h:"라벨을 바꾸며 달려요",
         b:`<p>패킷을 따라가 봐요. 입구에서 붙은 라벨은 라우터를 지날 때마다 표에 따라 <b>다른 번호로 바뀌어요</b>. 가는 곳을 바꿔도 번호가 길을 이끌어요.</p>`,
         c:S=>{ const p=route(S.dest), [a,b]=OUT[S.dest], row=[["A","–","IP 패킷을 보내요","–"],["R1","없음(IP)","붙이기",a],["R2",a,"바꾸기",b],[S.dest?"R4":"R3",b,"떼기","없음"],[S.dest?"C":"B","–","받았어요","–"]][S.pos]; return ctl(picks("가는 곳","dest",["B로","C로"],S.dest)+GAP+range("패킷의 위치","pos",S.pos,0,4,1,["A","R1","R2",S.dest?"R4":"R3",S.dest?"C":"B"][S.pos],"출발","도착"))+table(["라우터","들어온 라벨","하는 일","나간 라벨"],[row]); },
         r:`R2는 목적지 IP를 읽지 않아요. 라벨만 보고 표에서 칸을 찾아서 아주 단순하게 넘길 수 있어요.`,
         scene:S=>{ const N=net({}), p=route(S.dest), id=p[S.pos], [x,y]=ST[id], B=[...Object.values(N),...mk("mk",x,y,TOP[id]+6,pass(S,S.pos))];
           return {B,L:[...["r1","r2","r3","r4"].map(k=>under(N[k],NAME[k])),under(N.A,"A"),under(N.B,"B"),under(N.C,"C")],W:roads(N,edges(p)),V:[[-260,0,70],[260,90,0],[260,-90,0]]}; }},
        {n:"표 만들기",k:"직접 해보기",h:"이웃끼리 번호를 약속해요",
         b:`<p>도착점에 가까운 라우터부터 이웃에게 "이 번호를 붙여 보내"라고 알려 줘요. 한 칸씩 해 봐요.</p>`,
         c:S=>ctl(act("adv",S.n<3?"다음 약속":"완성했어요")+act("rst","처음으로",1))+table(["라우터","들어온 라벨","하는 일"],S.n?[["R3","205","떼기"],["R2","100","205로 바꾸기"],["R1","IP → B","100 붙이기"]].slice(0,S.n):[["–","–","아직 없어요"]])+`<p>${["R3은 B 쪽 출구예요. 여기서 시작해요.","R3이 R2에게 \"205를 붙여 보내\"라고 해요.","R2가 R1에게 \"100을 붙여 보내\"라고 해요.","R1은 100만 붙이면 돼요. 길이 완성!"][S.n]}</p>`,
         r:`이 약속에는 LDP를 많이 써요. BGP나 RSVP-TE도 써요.`,
         scene:S=>{ const N=net({r4:{st:"off"},C:{st:"off"}}), B=[...Object.values(N)];
           if(S.n>=1) B.push(slab("t3",ST.r3[0],ST.r3[1],"받을 때 205","sun",{w:96,d:40,h:18,z:46,fs:12})); if(S.n>=2) B.push(slab("t2",ST.r2[0],ST.r2[1],"받을 때 100","sun",{w:96,d:40,h:18,z:46,fs:12})); if(S.n>=3) B.push(slab("t1",ST.r1[0],ST.r1[1],"붙일 라벨 100","acc",{w:104,d:40,h:18,z:46,fs:12}));
           const W=roads(N,[]); if(S.n>=1) W.push(wr(N.r3,N.r2,{tone:"acc",flow:go2(1.3,"sun",1)})); if(S.n>=2) W.push(wr(N.r2,N.r1,{tone:"acc",flow:go2(1.3,"sun",1)}));
           return {B,L:[under(N.r1,"R1"),under(N.r2,"R2"),under(N.r3,"R3"),under(N.A,"A"),under(N.B,"B")],W,V:[[-260,0,70],[260,90,0],[260,-90,70]]}; }},
        {n:"서비스 가르기",k:"직접 해보기",h:"라벨 두 겹으로 고객을 가려요",
         b:`<p>라벨을 두 겹 달 수 있어요. 바깥 라벨은 길을 이끌고, 속 라벨은 어느 고객 것인지 알려요. 고객을 골라 보세요.</p>`,
         c:S=>ctl(picks("보내는 고객","cu",["고객 A","고객 B"],S.cu))+`<p>가운데 R2는 바깥 라벨 205만 읽어요. 출구 R3가 속 라벨 ${S.cu?50:40}을 보고 <b>고객 ${S.cu?"B":"A"}</b>의 지점으로 내보내요.</p>`,
         r:`한 망에서 고객마다 가른 전용망을 MPLS VPN이라고 해요. 길을 직접 지정하는 데도 라벨을 써요.`,
         scene:S=>{ const P={a1:[-260,-80],b1:[-260,80],r1:[-130,0],r2:[0,0],r3:[130,0],a2:[260,-80],b2:[260,80]}, hs=(id,m)=>part("server",id,...P[id],{w:60,d:54,h:60,m}), rr=id=>part("hub",id,...P[id],{w:80,d:70,h:34,icon:"split",m:"acc"}),
             N={a1:hs("a1","navy"),b1:hs("b1","navy"),r1:rr("r1"),r2:rr("r2"),r3:rr("r3"),a2:hs("a2","navy"),b2:hs("b2","navy")}, me=S.cu?"b":"a", E=[["a1","r1"],["b1","r1"],["r1","r2"],["r2","r3"],["r3","a2"],["r3","b2"]], on=([x,y])=>(x===me+"1"&&y==="r1")||(x==="r1"&&y==="r2")||(x==="r2"&&y==="r3")||(y===me+"2");
           const B=[...Object.values(N),slab("mi",0,0,"IP 패킷","white",{w:90,d:40,h:18,z:42,fs:12}),slab("ms",0,0,`속 라벨 ${S.cu?50:40}`,"violet",{w:90,d:40,h:18,z:62,fs:12}),slab("mt",0,0,"바깥 라벨 205","sun",{w:90,d:40,h:18,z:82,fs:12})];
           return {B,L:[under(N.a1,"고객 A 본사"),under(N.b1,"고객 B 본사"),under(N.a2,"고객 A 지점"),under(N.b2,"고객 B 지점"),under(N.r2,"R2는 바깥 라벨만")],W:E.map(e=>wr(N[e[0]],N[e[1]],{tone:on(e)?"acc":"road",flow:on(e)?go2(1.6,"sun",1):null})),V:[[-260,-80,70],[260,80,70],[0,0,110]]}; }},
        {n:"라벨 크기",k:"직접 해보기",h:"라벨 한 겹은 4바이트",
         b:`<p>라벨 한 겹은 32비트, 곧 <b>4바이트</b>예요. 이더넷 머리글과 IP 머리글 사이에 끼워 넣어요. 겹 수를 바꿔 보세요.</p>`,
         c:S=>ctl(range("라벨 겹 수","ln",S.ln,0,4,1,S.ln+"겹","없음","4겹"))+`<p>${S.ln?`라벨 ${S.ln}겹이면 <b>${S.ln*4}바이트</b>가 늘어요. 1,500바이트 패킷의 ${(S.ln*4/1500*100).toFixed(2)}%예요. VXLAN의 50바이트보다 훨씬 작아요.`:"라벨이 없으면 늘어나는 바이트도 없어요."}</p>`,
         r:`한 라벨은 번호 20비트, 등급 3비트, 바닥 표시 1비트, 수명(TTL) 8비트로 이뤄져요.`,
         scene:S=>{ const B=[slab("ip",0,0,"IP 패킷 1,500B","white",{w:170,d:64,h:24,z:0,fs:14}),...seq(S.ln,i=>slab("lb"+i,0,0,`라벨 ${i+1} · 4B`,"sun",{w:170,d:64,h:16,z:24+i*18,fs:13,delay:i*70}))], top=B.at(-1); return {B,L:[{...above(top,S.ln?`+${S.ln*4}바이트`:"라벨 없음",{tone:"sun"}),id:"tot"}],V:[[0,0,130],[0,0,0]]}; }},
        {n:"쓰이는 곳",k:"개념",h:"지금도 쓰이는 곳",
         b:`<p>통신사 백본에서는 길을 지정하고 고객 전용망을 가르는 데 지금도 널리 써요.</p><p>데이터센터 안에서는 스파인·리프 위에 VXLAN을 얹는 곳이 많아요. 둘을 함께 쓰기도 해요.</p>`,
         r:`회사 전용선 서비스가 MPLS망 위에서 도는 일이 많아요. 요즘은 인터넷 기반 SD-WAN으로 옮기는 곳도 많아요.`,
         scene:()=>{ const g=part("globe","g",-200,0), t=part("tower","t",0,0,{icon:"lock"}), dc=sw("dc",200,0,{m:"violet"}); return {B:[g,t,dc],L:[under(g,"통신사 백본망"),under(t,"고객 전용망(VPN)"),under(dc,"데이터센터는 VXLAN이 많아요")],W:[wr(g,t,{tone:"acc",flow:go2(1.8,"sun",2)}),wr(t,dc,{tone:"mute"})],V:[[-200,0,130],[200,0,40]]}; }}
      ]};
  })();

  /* ───────────────── 5. 길을 목록으로 적기 ───────────────── */
  const SRTE=(()=>{
    const NODE={A:[-270,0],B:[-60,-130],C:[-140,130],D:[70,130],E:[260,0]}, EDGES=[["A","B",10,5],["B","E",10,30],["A","C",10,4],["C","D",10,4],["D","E",10,4]], SID={A:16001,B:16002,C:16003,D:16004,E:16005};
    const ND=Object.fromEntries(Object.entries(NODE).map(([k,[x,y]])=>[k,part("hub","n"+k,x,y,{w:70,d:62,h:30,m:k==="A"?"sun":k==="E"?"green":"acc",icon:"split"})]));
    const key=(a,b)=>[a,b].sort().join(""), nb=n=>EDGES.flatMap(([a,b,c,d])=>a===n?[[b,c,d]]:b===n?[[a,c,d]]:[]);
    const allPaths=(from,to,ban)=>{ const out=[], go=(p,c,d)=>{ const n=p.at(-1); if(n===to){ out.push({p,c,d}); return; } for(const [m,cc,dd] of nb(n)) if(!p.includes(m)&&key(n,m)!==ban) go([...p,m],c+cc,d+dd); }; go([from],0,0); return out; };
    const sp=(a,b,ban)=>allPaths(a,b,ban).sort((x,y)=>x.c-y.c)[0];
    const segs=p=>{ const out=[]; let i=0; while(i<p.length-1){ let j=p.length-1; while(j>i+1&&sp(p[i],p[j]).p.join()!==p.slice(i,j+1).join()) j--; out.push(p[j]); i=j; } return out; };
    const base=()=>EDGES.map(([a,b])=>wr(ND[a],ND[b])), over=(p,o)=>p.slice(1).map((n,i)=>wr(ND[p[i]],ND[n],o)), names=()=>Object.entries(ND).map(([k,n])=>k==="A"?above(n,"A",{tone:"mute"}):under(n,k));
    const stack=(list,at,id="sg")=>[slab(id+"ip",...NODE[at],"IP 패킷","white",{w:84,d:40,h:18,z:36,fs:12}),...list.map((n,i)=>slab(id+n,...NODE[at],`${SID[n]} ${n}`,"sun",{w:84,d:40,h:18,z:36+(list.length-i)*20,fs:12}))];
    const PRI=["A","C","D","E"], TT=[10,50,100,500,1000], FAIL=[null,["A","C",0],["C","D",1],["D","E",2]];
    const SCN=["서버 3천 대","링크 꽉 참","서버 이동","고객 가르기","경유지 정하기"], TOOL=["스파인·리프","과구독","VXLAN","MPLS","SR-TE"];
    const WHY=["모든 줄로 이으면 스위치 3칸이에요.","아래 합 ÷ 위 합으로 링크 수를 정해요.","겉포장하면 주소가 그대로예요.","라벨 두 겹으로 고객을 갈라요.","출발점이 경유지 목록을 적어요."];
    const pick=c=>{ const a=allPaths("A","E"); return a.sort((x,y)=>c?x.d-y.d:x.c-y.c)[0]; };
    const fail=f=>{ if(!f) return null; const [a,b,i]=f, plr=PRI[i], alt=sp(plr,"E",key(a,b)); return {plr,alt,list:segs(alt.p),name:`${a}–${b}`}; };
    return {id:"segment-routing",title:"길을 목록으로 적기",sub:"출발점이 거쳐 갈 곳을 목록으로 적으면, 중간 장비는 목록 맨 앞 칸만 보고 넘겨요.",legend:EX,key:"세그먼트 라우팅 sr-te sid 라벨 스택 srv6 ti-lfa",
      init:()=>({step:0,pos:0,c:0,ti:2,k:3,f:0,q:0,tl:0}),
      goals:[["경유지를 목록으로 적기",0],["목록 맨 앞 칸 따라가기",1],["길을 고르는 기준",2],["중간 장비가 기억할 것",3],["목록이 길면 머리글이 커져요",4],["고장 때 미리 짜 둔 우회",5],["3장 되짚기",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["목록","D, E",1],["칸 수","2칸",0]];
        if(s===1){ const l=S.pos<2?2:S.pos===2?1:0; return [["지금 위치",PRI[S.pos],0],["남은 목록",l+"칸",1]]; }
        if(s===2){ const a=pick(S.c); return [["비용 합",a.c+"",0],["지연 합",a.d+"ms",1],["목록",segs(a.p).length+"칸",0]]; }
        if(s===3){ const t=TT[S.ti]; return [["터널",t+"개",0],["옛 방식 기억",num(t*4)+"칸",1],["새 방식 기억","0칸",1]]; }
        if(s===4) return [["MPLS",S.k*4+"B",0],["SRv6",8+S.k*16+"B",1]];
        if(s===5){ const f=fail(FAIL[S.f]); return [["고장 링크",f?f.name:"없음",0],["우회 목록",f?f.list.length+"칸":"–",1]]; }
        return [["상황",S.q+1+" / 5",0],["고른 도구",TOOL[S.tl],1]]; },
      steps:[
        {n:"목록",k:"개념",h:"출발점이 경유지를 적어요",
         b:`<p>택배 기사에게 맡기지 않고, 보내는 사람이 상자에 "D를 거쳐 E로"라고 <b>경유지 목록</b>을 적어요. 목록의 한 칸이 <b>세그먼트</b>예요.</p><p>중간 라우터는 맨 앞 칸까지 가장 짧은 길로 보내요.</p>`,
         r:`칸에는 라우터마다 정해진 번호(SID)를 써요. MPLS에서는 이 번호가 라벨이 돼요.`,
         scene:()=>({B:[...Object.values(ND),...stack(["D","E"],"A")],L:[above(ND.A,"출발점 A",{tone:"sun"}),above(ND.E,"도착점 E"),under(ND.D,"경유지 D")],W:[...base(),...over(PRI,{tone:"acc",flow:go2(2,"sun",2)})],V:[[-270,0,100],[260,0,40]]})},
        {n:"한 걸음씩",k:"직접 해보기",h:"목록 맨 앞 칸을 떼며 가요",
         b:`<p>패킷이 A에서 E로 가요. 슬라이더를 밀며 목록이 어떻게 줄어드는지 봐요.</p>`,
         c:S=>ctl(range("패킷의 위치","pos",S.pos,0,3,1,PRI[S.pos],"출발","도착"))+`<p>${["A가 목록 [D, E]를 적어 보내요. 맨 앞 칸은 D예요.","C는 맨 앞 칸 D를 보고 D로 가는 가장 짧은 길로 넘겨요. 목록은 그대로예요.","D에 도착하면 맨 앞 칸을 떼요. 이제 맨 앞은 E예요.","E에 도착해서 마지막 칸도 떼요. 목록을 다 썼어요."][S.pos]}</p>`,
         r:`중간 C는 이 패킷만을 위한 표가 없어도 돼요. 번호마다 가는 길은 이미 모든 라우터가 알고 있어요.`,
         scene:S=>{ const list=S.pos<2?["D","E"]:S.pos===2?["E"]:[]; return {B:[...Object.values(ND),...stack(list,PRI[S.pos],"mv")],L:names(),W:[...base(),...over(PRI.slice(0,S.pos+1),{tone:"acc"})],V:[[-270,0,100],[260,0,40]]}; }},
        {n:"기준",k:"직접 해보기",h:"길을 고르는 기준을 바꿔요",
         b:`<p>링크마다 비용(IGP 값)과 지연(ms)이 달라요. 무엇을 기준으로 삼느냐에 따라 길과 목록이 달라져요(예시 값).</p>`,
         c:S=>{ const a=pick(S.c), l=segs(a.p); return ctl(picks("기준","c",["비용이 가장 적게","지연이 가장 짧게"],S.c))+`<p>길은 ${a.p.join(" → ")}, 비용 ${a.c}, 지연 ${a.d}ms예요. ${l.length===1?"그냥 보내도 이 길이라 목록은 E 한 칸이면 돼요.":`이 길로 보내려면 목록 <b>${l.length}칸</b>(${l.join(", ")})이 필요해요.`}</p>`; },
         r:`지연을 기준으로 삼는 길은 보통 링크 지연을 재서 알려 주는 기능과 함께 써요.`,
         scene:S=>{ const a=pick(S.c), l=segs(a.p), E=EDGES.map(([x,y,c,d])=>tg("e"+x+y,(NODE[x][0]+NODE[y][0])/2,(NODE[x][1]+NODE[y][1])/2,6,`${c} · ${d}ms`,"mute",0));
           return {B:[...Object.values(ND),...stack(l,"A")],L:[...names(),...E],W:[...base(),...over(a.p,{tone:"acc",flow:go2(1.8,"sun",2)})],V:[[-270,0,100],[260,0,40]]}; }},
        {n:"기억",k:"직접 해보기",h:"중간 라우터가 기억할 게 줄어요",
         b:`<p>길을 지정하는 옛 방법(RSVP-TE)은 길 위 라우터가 터널마다 기억해야 했어요. 세그먼트 라우팅은 목록을 패킷이 들고 다녀서 중간 라우터는 터널을 몰라도 돼요.</p>`,
         c:S=>{ const t=TT[S.ti]; return ctl(range("터널 수","ti",S.ti,0,4,1,t+"개","10개","1,000개"))+`<p>터널마다 중간 라우터 4대를 지난다고 하면, 옛 방식은 기억할 칸이 <b>${num(t*4)}개</b>, 새 방식은 터널 몫이 <b>0개</b>예요.</p>`; },
         r:`새 방식에서도 모든 라우터는 노드마다 번호 한 칸씩(공통 표)은 가져요. 터널 수와는 상관없어요.`,
         scene:S=>{ const t=TT[S.ti], B=[part("bar","old",-90,0,{w:70,d:70,h:Math.max(4,t*4*.04),m:"bad",grow:1}),part("bar","new",90,0,{w:70,d:70,h:4,m:"green",grow:1})]; return {B,L:[above(B[0],`${num(t*4)}칸`,{tone:"bad"}),above(B[1],"0칸",{tone:"ok"}),under(B[0],"옛 방식(터널마다)"),under(B[1],"세그먼트 라우팅")],V:[[0,0,170]]}; }},
        {n:"머리글",k:"직접 해보기",h:"목록이 길면 머리글이 커져요",
         b:`<p>목록이 길수록 패킷의 머리글이 커져요. MPLS 방식은 칸마다 4바이트예요. IPv6 주소를 칸으로 쓰는 SRv6는 칸마다 16바이트예요.</p>`,
         c:S=>{ const m=S.k*4, v=8+S.k*16; return ctl(range("목록 칸 수","k",S.k,1,10,1,S.k+"칸","1칸","10칸"))+`<p>MPLS는 <b>${m}바이트</b>, SRv6는 약 <b>${v}바이트</b>(8 + 16 × ${S.k})예요. 1,500바이트 패킷의 ${pc1(m/15)}와 ${pc1(v/15)}예요.</p>`; },
         r:`장비마다 한 번에 읽을 수 있는 칸 수에 한계가 있어서, 긴 길은 칸 수를 줄이는 요령을 써요. 방법은 구현마다 달라요.`,
         scene:S=>{ const m=S.k*4, v=8+S.k*16, B=[part("bar","mp",-90,0,{w:70,d:70,h:m*.8,m:"sun",grow:1}),part("bar","s6",90,0,{w:70,d:70,h:v*.8,m:"violet",grow:1})]; return {B,L:[above(B[0],m+"B",{tone:"sun"}),above(B[1],v+"B"),under(B[0],"MPLS 라벨"),under(B[1],"SRv6")],V:[[0,0,150]]}; }},
        {n:"우회",k:"직접 해보기",h:"고장 때 미리 짜 둔 우회",
         b:`<p>목록으로 가던 중에 링크가 끊겨도, 끊긴 곳 바로 앞 라우터가 <b>미리 계산해 둔 우회 목록</b>을 붙여 돌려요. 끊을 링크를 골라 보세요.</p>`,
         c:S=>{ const f=fail(FAIL[S.f]); return ctl(picks("끊을 링크","f",["없음","A–C","C–D","D–E"],S.f))+`<p>${f?`${f.name} 링크가 끊겼어요. ${f.plr}가 ${f.alt.p.join(" → ")}로 돌려요. 우회 목록은 <b>${f.list.length}칸</b>(${f.list.join(", ")})이에요. 왔던 길로 되돌아가기도 해요.`:"고장이 없어요. 목록대로 A → C → D → E로 가요."}</p>`; },
         r:`이렇게 미리 짜 둔 우회를 TI-LFA라고 불러요. 고장을 알아채면 곧바로 바꿔서, 보통 50ms 안쪽을 목표로 해요.`,
         scene:S=>{ const f=fail(FAIL[S.f]), W=[...base()]; if(!f) W.push(...over(PRI,{tone:"acc",flow:go2(1.8,"sun",2)})); else { const i=PRI.indexOf(f.plr); W.push(...over(PRI.slice(0,i+1),{tone:"acc"}),wr(ND[FAIL[S.f][0]],ND[FAIL[S.f][1]],{tone:"cut"}),...over(f.alt.p,{tone:"sun",flow:go2(1.8,"sun",2)})); }
           const m=f&&[(NODE[f.name[0]][0]+NODE[f.name[2]][0])/2,(NODE[f.name[0]][1]+NODE[f.name[2]][1])/2];
           return {B:[...Object.values(ND),...(f?stack(f.list,f.plr,"fx"):[])],L:[...names(),...(f?[tg("brk",m[0],m[1],6,"끊김","bad",0)]:[])],W,V:[[-270,0,100],[260,0,40]]}; }},
        {n:"되짚기",k:"직접 해보기",h:"3장 도구를 상황에 맞게 골라요",
         b:`<p>상황을 고르고 알맞은 도구를 맞춰 봐요.</p>`,
         c:S=>{ const ok=S.tl===S.q; return ctl(picks("상황","q",SCN,S.q)+GAP+picks("도구","tl",TOOL,S.tl))+`<p>${ok?`<b>맞아요.</b> ${WHY[S.q]}`:`<b>다시 골라 봐요.</b> ${TOOL[S.tl]}은(는) 이 상황의 답이 아니에요.`}</p>`; },
         r:`데이터센터는 스파인·리프에 VXLAN, 백본은 라벨이나 목록을 써요.`,
         scene:S=>{ const ok=S.tl===S.q, m=i=>i===S.tl?(ok?"green":"bad"):i===S.q&&ok?"green":undefined, I=[sw("t0",-300,0,{m:m(0)||"acc"}),part("bar","t1",-150,0,{w:50,d:50,h:50,m:m(1)||"sun"}),slab("t2",0,0,"VXLAN",m(2)||"teal",{w:100,d:50,h:22,fs:13}),slab("t3",150,0,"라벨 100",m(3)||"sun",{w:100,d:50,h:22,fs:13}),part("hub","t4",300,0,{icon:"link",w:80,d:70,h:34,m:m(4)||"violet"})];
           return {B:I,L:I.map((b,i)=>under(b,TOOL[i],{tone:i===S.tl?(ok?"ok":"bad"):"mute"})),V:[[-300,0,60],[300,0,60]]}; }}
      ]};
  })();

  return [CLOS,OVERSUB,VXLAN,MPLS,SRTE];
})();
