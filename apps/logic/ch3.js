"use strict";
/* ═════════ 3장 기억하고 박자 맞추기 ═════════
   기존 memory에 단계를 잇고 CLOCK, COUNTER, FSM, RAM을 새로 만들어요.
   모든 값은 nand() 하나로 계산해요. 래치와 플립플롭은 keep.js의 srLatch, dLatch, flip과 똑같은 회로예요.
   계산 도우미를 함께 쓰려고 한 함수 안에 모두 넣었어요. */
const [CLOCK,COUNTER,FSM,RAM]=(()=>{
  /* ───── NAND 하나로 만든 회로 (keep.js와 같은 식) ───── */
  const nand=(a,b)=>a&b?0:1;
  const not=a=>nand(a,a), and=(a,b)=>not(nand(a,b)), or=(a,b)=>nand(not(a),not(b));
  const xor=(a,b)=>{ const n=nand(a,b); return nand(nand(a,n),nand(n,b)); };
  const mux=(a,b,s)=>nand(nand(a,not(s)),nand(s,b));
  const halfAdd=(a,b)=>[xor(a,b),and(a,b)];
  const fullAdd=(a,b,c)=>{ const [s1,c1]=halfAdd(a,b), [s,c2]=halfAdd(s1,c); return [s,or(c2,c1)]; };
  function addBits(a,b,n,cin=0){ let out=0; const carry=[cin]; for(let i=0;i<n;i++){ const [s,c]=fullAdd(a>>i&1,b>>i&1,carry[i]); out|=s<<i; carry.push(c); } return {out,carry}; }
  function srLatch(sn,rn,q,nq){ for(let i=0;i<4;i++){ q=nand(sn,nq); nq=nand(rn,q); } return [q,nq]; }
  const dLatch=(d,e,q)=>{ const n1=nand(d,e), n2=nand(n1,e); return srLatch(n1,n2,q,not(q))[0]; };
  const flip=(d,clk,st)=>{ const m=dLatch(d,not(clk),st.m), q=dLatch(m,clk,st.q); return {m,q}; };
  // 플립플롭 n개 묶음. 박자 한 번 = 시계가 0을 거쳐 1로 올라가는 순간에 D를 받아 적어요.
  const regOf=(n,v=0)=>seq(n,i=>({m:v>>i&1,q:v>>i&1}));
  const beat=(R,d)=>R.map((s,i)=>flip(d>>i&1,1,flip(d>>i&1,0,s)));
  const val=R=>R.reduce((a,s,i)=>a|s.q<<i,0);
  const inc=(v,n)=>addBits(v,1,n).out, dec=(v,n)=>addBits(v,(1<<n)-1,n).out;

  /* ───── 그림 도우미 (기존 레슨과 같은 모양) ───── */
  const bin=(n,w)=>n.toString(2).padStart(w,"0"), sun=on=>on?"sun":"solid";
  const swBox=(id,name,x,y,v,hit)=>({id:"sw_"+id,x:x-28,y:y-28,z:0,w:56,d:56,h:32,face:name,top:String(v),tone:v?"sun":"",hit});
  const gateBox=(id,name,x,y,v,w=90)=>({id:"g_"+id,x:x-w/2,y:y-30,z:0,w,d:60,h:36,face:name,top:v===undefined?"":String(v),tone:v?"acc":""});
  const lamp=(id,name,x,y,v)=>({id:"o_"+id,x:x-31,y:y-31,z:0,w:62,d:62,h:30,...CYL,face:name,fs:name.length>2?17:20,top:String(v),tone:v?"sun":"dark"});
  const path=(on,...p)=>({p:p.map(([x,y])=>[x,y,2]),tone:sun(on)});
  const lit=W=>W.sort((a,b)=>(a.tone==="sun")-(b.tone==="sun"));
  const sws=(label,list)=>`<div class="lb">${label}</div><div class="picks">${list.map(([key,name,v])=>`<button type="button" data-set="${key}" data-val="${v?0:1}" aria-pressed="${!!v}">${name} = ${v?1:0}</button>`).join("")}</div>`;
  const ffBox=(id,name,x,y,v,o={})=>({id:"ff_"+id,x:x-55,y:y-35,z:0,w:110,d:70,h:40,face:name,fs:name.length>4?17:20,top:String(v),ts:24,tone:v?"acc":"",...o});
  const cell=(id,v,x,y,o={})=>({id,x:x-(o.w||56)/2,y:y-(o.d||50)/2,z:0,w:56,d:50,h:v?34:22,top:String(v),ts:22,tone:v?"sun":"",...o});
  const pill=(id,x,y,text,o={})=>({id,x,y,z:0,dy:0,text,...o});
  // 시간 그래프: 박자를 넘길 때마다 칸이 하나씩 자라요. rows=[[이름,값들,색]]. 값 1은 높은 칸, 0은 낮은 칸, 2는 알 수 없음
  const wave=(rows,o={})=>{ const {x0=-230,y0=40,cw=28,rh=80,max=16,id="wv"}=o, B=[], L=[], W=[];
    rows.forEach(([name,v,tone],r)=>{ const y=y0+r*rh, s=Math.max(0,v.length-max), top=[]; L.push(pill(id+"n"+r,x0-56,y,name,{tone:"mute"}));
      for(let k=s;k<v.length;k++){ const x=x0+(k-s)*cw, b=v[k], h=b===1?26:b===2?14:3; B.push({id:`${id}${r}_${k}`,x,y:y-18,z:0,w:cw-2,d:36,h,tone:b===1?(tone||"sun"):b===2?"bad":"",grow:1}); top.push([x,y,h],[x+cw-2,y,h]); }
      if(top.length) W.push({p:top,tone:"solid",over:1}); });
    return {B,L,W,V:[[x0-90,y0-30,0],[x0+max*cw,y0+(rows.length-1)*rh+30,30]]}; };
  const join=(...a)=>({B:a.flatMap(s=>s.B||[]),L:a.flatMap(s=>s.L||[]),W:a.flatMap(s=>s.W||[]),V:a.flatMap(s=>s.V||[])});

  /* ───── 이 장에서 새로 그린 부품 ───── */
  const SEG=[0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F];
  // 숫자판: text의 숫자와 ':'를 7칸 막대로 켜요. masks를 주면 칸마다 켤 막대(a~g = 비트 0~6)를 직접 정해요
  ART.logic3Seg=(w,d,h,o)=>{ const t=String(o.text??""), Y=d*.62, n=Math.max(1,t.length), on=o.lit||"#ff5a4a", off="#3d2c2c"; let s=cube(0,d*.25,0,w,d*.37,h,MAT.navy)+onF(w*.04,h*.08,w*.92,h*.84,Y,"#1b1517");
    const cw=w*.92/n; [...t].forEach((ch,i)=>{ const X=w*.04+i*cw;
      if(ch===":"){ for(const z of [.34,.6]) s+=onF(X+cw*.38,h*z,cw*.24,h*.08,Y,on,NOL); return; }
      const m=o.masks?.[i]??(ch>="0"&&ch<="9"?SEG[+ch]:ch==="-"?0x40:0), a=X+cw*.2, b=X+cw*.8, T=h*.8, M=h*.5, B=h*.2, k=Math.min(cw*.11,h*.07);
      [[a,T-k,b-a,k],[b-k,M,k,T-M],[b-k,B,k,M-B],[a,B,b-a,k],[a,B,k,M-B],[a,M,k,T-M],[a,M-k/2,b-a,k]].forEach((g,j)=>s+=onF(g[0],g[1],g[2],g[3],Y,m>>j&1?on:off,NOL)); });
    return s; };
  // 신호등: on = 0 초록, 1 노랑, 2 빨강, 그 밖은 모두 꺼짐
  ART.logic3Light=(w,d,h,o)=>{ const x=w/2, y=d/2, hw=w*.62, hd=d*.5, z0=h*.4, hh=h*.6, Y=y+hd/2, r=Math.min(hw*.3,hh*.13), on=o.on??-1;
    const glass=(z,c,lt)=>{ const q=P(x,Y,z), m=`matrix(${C.toFixed(4)} .5 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)})`; return (lt?`<circle class="n" transform="${m}" r="${(r*1.75).toFixed(1)}" style="fill:${c};opacity:.32"/>`:"")+`<circle transform="${m}" r="${r.toFixed(1)}" style="fill:${lt?c:"#2b3346"}"/>`; };
    let s=cyl(x,y,0,w*.26,5,MAT.steel)+cyl(x,y,5,4.5,z0-5,MAT.steel)+cube(x-hw/2,y-hd/2,z0,hw,hd,hh,MAT.navy);
    [[2,"#ff5a4a"],[1,"#ffc94d"],[0,"#5fe08a"]].forEach(([k,c],i)=>{ const z=z0+hh*(.8-i*.3); s+=cube(x-r*1.2,Y,z+r*.55,r*2.4,r*.7,r*.22,MAT.navy)+glass(z,c,on===k); }); return s; };
  // 자판기: text는 화면 글자, out이면 꺼내는 곳에 캔이 나와요
  ART.logic3Vend=(w,d,h,o)=>{ const Y=d, cans=["#ff8a7a","#7cc4ff","#ffd36b","#a8dcb6"]; let s=cube(0,0,0,w,d,h,MAT.bad)+onR(d*.15,h*.1,d*.7,h*.8,w,"rgba(255,255,255,.1)")+onF(w*.06,h*.34,w*.6,h*.58,Y,"#d9ecf8");
    for(let r=0;r<3;r++) for(let k=0;k<4;k++) s+=onF(w*(.1+k*.14),h*(.38+r*.18),w*.08,h*.12,Y,cans[(r+k)%4],NOL)+onF(w*(.1+k*.14),h*(.36+r*.18),w*.1,h*.015,Y,"#9fb1c6",NOL);
    s+=onF(w*.71,h*.72,w*.24,h*.13,Y,"#16203a")+(o.text?word(o.text,"F",w*.83,Y,h*.785,o.fs||13,"#5fe08a"):"")+onF(w*.79,h*.5,w*.08,h*.13,Y,"#35445f")+onF(w*.815,h*.52,w*.03,h*.09,Y,"#0f1626",NOL);
    for(let i=0;i<3;i++) s+=onF(w*.72+i*w*.08,h*.38,w*.05,h*.05,Y,"#ffe3a1");
    s+=onF(w*.1,h*.07,w*.5,h*.18,Y,"#24304a"); if(o.out) s+=onF(w*.27,h*.09,w*.13,h*.13,Y,"var(--sun)",NOL)+onF(w*.27,h*.2,w*.13,h*.02,Y,"#fff",NOL); return s; };
  Object.assign(SIZE,{logic3Seg:[150,40,84],logic3Light:[60,44,170],logic3Vend:[110,70,170]});

  /* ═════════ 기존 레슨 잇기: 기억하는 회로 ═════════ */
  { const BITS=[1,8,64], PER=13;
    const wbeat=S=>{ const d=mux(S.wq,S.wd,S.we), r=flip(d,1,flip(d,0,{m:S.wm,q:S.wq})); S.wm=r.m; S.wq=r.q; S.wn++; };
    more(KEEP["memory"],{init:{wd:1,we:0,wq:0,wm:0,wn:0,wb:8},acts:{wbeat},goals:[["쓸 때만 바꾸는 스위치",0]],steps:[
      {n:"쓰기 스위치",k:"직접 해보기",h:"쓰라고 할 때만 바꿔요",legend:"회로를 실제로 계산한 값이에요.",
       b:`<p>시계는 쉬지 않고 뛰어요. 그래서 앞에 <b>MUX</b>를 달아요. <b>쓰기</b>가 0이면 자기 값을 다시 넣고, 1일 때만 D를 넣어요.</p>`,
       c:S=>ctl(sws("입력",[["wd","D",S.wd],["we","쓰기",S.we]])+GAP+act("wbeat","시계 한 번")+pickN("크기","wb",BITS,S.wb,"비트"))+`<p>${S.we?`쓰기가 1이라 시계가 뛰면 D(${S.wd})를 받아 적어요.`:`쓰기가 0이라 시계가 뛰어도 기억 ${S.wq}을 다시 넣어요.`} 1비트에 NAND <b>${PER}개</b>예요.</p>`,
       r:`MUX 4개, 래치 두 개 8개, 시계 뒤집기 1개로 셌어요. 실제 칩은 더 아껴 짜요.`,
       hud:S=>[["쓰기",S.we?"켬":"끔",0],["기억",S.wq,1],["NAND 수",num(PER*S.wb)+"개",1]],
       scene:S=>{ const d=mux(S.wq,S.wd,S.we), ff=ffBox("w","플립플롭",40,-60,S.wq,{w:130,x:-25});
         return {B:[swBox("wD","D",-330,-45,S.wd,["wd",1-S.wd]),swBox("wE","쓰기",-330,80,S.we,["we",1-S.we]),gateBox("wm","MUX",-150,-60,d),ff,lamp("wclk","시계",40,90,S.wn%2),lamp("wout","기억",230,-60,S.wq)],
           W:lit([path(S.wd,[-302,-45],[-195,-45]),path(S.we,[-302,80],[-150,80],[-150,-30]),path(S.wq,[105,-60],[150,-60],[150,-150],[-230,-150],[-230,-75],[-195,-75]),path(d,[-105,-60],[-25,-60]),path(S.wn%2,[40,59],[40,-25]),path(S.wq,[105,-60],[199,-60])]),
           L:[pill("wl0",-40,-150,"되돌아오는 기억",{tone:S.wq?"sun":"mute"}),{...pill("wl1",-150,-60,S.we?"D를 고름":"기억을 고름",{tone:S.we?"sun":""}),z:36,dy:-28}]}; }}
    ]});
  }

  /* ═════════ CLOCK 박자 맞추기 ═════════ */
  const CLOCK=(()=>{
    // 전가산기 하나 = NAND 9개. [입력1, 입력2]: a, b, c(아래 칸 올림) 또는 같은 칸의 게이트 번호. 7번이 합, 8번이 올림
    const FA=[["a","b"],["a",0],["b",0],[1,2],[3,"c"],[3,4],["c",4],[5,6],[0,4]];
    // a0+b0로 자리 잡은 뒤 0ns에 a1+b1로 바꿔요. 게이트는 모두 1ns(설명용) 늦게 바뀌어요
    const ripple=memo((n,a0,b0,a1,b1)=>{
      const bit=(x,i)=>Math.floor(x/2**i)%2;
      const run=(v,a,b)=>v.map((_,g)=>{ const i=g/9|0, r=s=>s==="a"?bit(a,i):s==="b"?bit(b,i):s==="c"?(i?v[i*9-1]:0):v[i*9+s], [x,y]=FA[g%9]; return nand(r(x),r(y)); });
      let v=Array(9*n).fill(0); for(let t=0;t<9*n+9;t++) v=run(v,a0,b0);
      const read=v=>seq(n,i=>v[i*9+7]).join("")+v[n*9-1], h=[read(v)]; let last=0;
      for(let t=1;t<=3*n+16;t++){ v=run(v,a1,b1); h.push(read(v)); if(h[t]!==h[t-1]) last=t; } return {h,last}; });
    const PAIR=[[7,1],[3,4]], T1=Math.max(...PAIR.map(([a,b])=>ripple(4,0,0,a,b).last))+3;
    const word4=s=>[...s.slice(0,4)].reduce((a,x,i)=>a+(+x<<i),0);
    const NB=[4,8,16,32], worst=n=>ripple(n,0,0,2**n-1,1).last;
    const FQ=[1,2,3,4,5];
    const SK=[0,.5,1.5], DT=[-2,-.1,.5];
    const BL=[["계산",40],["그림",30],["무선",20],["소리",10]];
    const divInit=()=>({c:0,f1:flip(1,0,{m:0,q:0}),f2:{m:1,q:0},h:[[0],[0],[0]]});
    const H=[
      S=>{ const r=ripple(4,0,0,...PAIR[S.ab]), k=Math.min(S.t,r.h.length-1), v=word4(r.h[k]); return [["시각",S.t+"ns",0],["읽은 값",v,1],["맞는 답",PAIR[S.ab][0]+PAIR[S.ab][1],0]]; },
      S=>{ const L=worst(S.bn); return [["가장 긴 길",L+"ns",1],["가장 빠른 박자",num1(1000/L)+"MHz",1]]; },
      S=>[["한 박자",num1(1/FQ[S.fq])+"ns",1],["빛이 가는 거리",num1(29.98/FQ[S.fq])+"cm",1]],
      S=>[["시계",S.dv.c,0],["÷2",S.dv.f1.q,1],["÷4",S.dv.f2.q,1]],
      S=>[["늦게 닿는 시간",SK[S.sk]+"ns",0],["A",S.sa,0],["B",S.sb,1]],
      S=>[["D가 바뀐 때",DT[S.su]<0?`박자 ${-DT[S.su]}ns 전`:`박자 ${DT[S.su]}ns 뒤`,0],["받아 적은 값",DT[S.su]<=-.3?"1":DT[S.su]>=.1?"0":"알 수 없음",1]],
      S=>{ const on=BL.reduce((a,[,p],i)=>a+(S.gt>>i&1?p:0),0); return [["박자 전기",on+"%",1],["아낀 몫",100-on+"%",1]]; }
    ];
    return {id:"clock",title:"박자 맞추기",sub:"늦게 오는 신호를 기다렸다가, 모두 같은 순간에 받아 적어요.",legend:SIM,key:"클럭 박자 주파수 GHz 나노초 임계 경로 분주 클럭 스큐 셋업 타임 메타스테이블 클럭 게이팅",
      init:()=>({step:0,t:0,ab:0,bn:4,fq:0,dv:divInit(),sk:0,sa:1,sb:0,sn:0,su:0,gt:15}),
      enter:S=>{ S.dv=divInit(); S.sa=1; S.sb=0; S.sn=0; },
      acts:{
        half:S=>{ const D=S.dv; D.c=1-D.c; D.f1=flip(not(D.f1.q),D.c,D.f1); D.f2=flip(not(D.f2.q),not(D.f1.q),D.f2); D.h[0].push(D.c); D.h[1].push(D.f1.q); D.h[2].push(D.f2.q); },
        divr:S=>{ S.dv=divInit(); },
        skb:S=>{ if(S.sn){ S.sa=1; S.sb=0; S.sn=0; return; } const d=SK[S.sk]<1?S.sa:0, b=flip(d,1,flip(d,0,{m:S.sb,q:S.sb})); S.sb=b.q; S.sa=0; S.sn=1; },
        gall:S=>{ S.gt=15; }
      },
      changed:(S,k)=>{ if(k==="g") S.gt^=1<<S.g; if(k==="sk"){ S.sa=1; S.sb=0; S.sn=0; } },
      goals:[["답이 늦게 도착하는 까닭",0],["박자 빠르기를 정하는 길",1],["한 박자의 길이",2],["박자를 반으로 나누기",3],["박자가 어긋날 때와 너무 늦게 바뀔 때",4],["안 쓰는 곳의 박자 끄기",6]],
      hud:S=>H[S.step](S),
      steps:[
        {n:"왜 박자?",k:"직접 해보기",h:"답이 한꺼번에 오지 않아요",
         b:`<p>더하기 회로에 7과 1을 넣으면 8이 바로 나올까요? 게이트마다 잠깐(설명용 1ns) 걸려서, 그 사이 <b>틀린 값</b>이 잠깐씩 지나가요.</p>`,
         c:S=>{ const r=ripple(4,0,0,...PAIR[S.ab]), k=Math.min(S.t,r.h.length-1), v=word4(r.h[k]), ok=PAIR[S.ab][0]+PAIR[S.ab][1]; return ctl(picks("넣을 덧셈","ab",PAIR.map(([a,b])=>`${a} + ${b}`),S.ab)+range("넣은 뒤 지난 시간","t",S.t,0,T1,1,S.t+"ns","0ns",T1+"ns"))+`<p>${S.t>=r.last?`${r.last}ns에 <b>${ok}</b>로 자리 잡았어요. 이제 읽어야 맞아요.`:`지금 읽으면 <b>${v}</b>예요. ${v===ok?"맞아 보여도 아직 바뀌는 중이에요.":"아직 계산 중이라 틀린 값이에요."}`}</p>`; },
         r:`그래서 모든 값이 자리 잡을 만큼 기다렸다가 같은 순간에 받아 적어요. 이 신호가 <b>박자</b>(클럭)예요.`,
         scene:S=>{ const r=ripple(4,0,0,...PAIR[S.ab]), k=Math.min(S.t,r.h.length-1), rows=[3,2,1,0].map(i=>[`합 ${i}`,r.h.slice(0,k+1).map(s=>+s[i]),"acc"]), w=wave(rows,{x0:-170,y0:-60,cw:24,max:T1+1}), v=word4(r.h[k]), x=-170+Math.min(k,T1)*24+11;
           return join(w,{B:[{id:"add",x:-300,y:-235,z:0,w:200,d:70,h:36,face:"4칸 더하기",fs:20,top:`${PAIR[S.ab][0]} + ${PAIR[S.ab][1]}`,tone:"dark"}],L:[{...pill("now",x,-60+3*80,`읽은 값 ${v}`,{tone:S.t>=r.last?"ok":"bad"}),dy:52}]}); }},
        {n:"가장 긴 길",k:"직접 해보기",h:"가장 늦는 길이 박자를 정해요",
         b:`<p>칸이 많아지면 올림이 한 칸씩 차례로 건너가요. 박자 한 번은 이 <b>가장 긴 길</b>보다 길어야 해요. 그래야 모든 답이 제때 도착해요.</p>`,
         c:S=>{ const L=worst(S.bn); return ctl(pickN("더하는 칸 수","bn",NB,S.bn,"칸"))+`<p>모든 칸에 올림이 생기는 ${S.bn}칸 덧셈을 실제로 돌려 보니 <b>${L}ns</b> 걸렸어요. 그러면 박자는 <b>${num1(1000/L)}MHz</b>가 한계예요. 1MHz는 1초에 100만 번이에요.</p>`; },
         r:`실제 칩의 게이트는 1ns보다 훨씬 빨라요. 그래도 원리는 같아서, 올림을 미리 내다보는 회로로 가장 긴 길을 줄여요.`,
         scene:S=>{ const n=S.bn, k=Math.min(n,8), per=n/k, L=worst(n), B=seq(k,i=>({id:"fa"+i,x:-300+i*76-30,y:-35,z:0,w:60,d:70,h:34,face:per>1?per+"칸":"FA",fs:18,tone:"acc",delay:i*40})), lp=lamp("clk","박자",330,0,1);
           return {B:[...B,lp],W:[path(1,...seq(k,i=>[-300+i*76,20]),[-300+(k-1)*76,60],[330,60],[330,31]),...seq(k-1,i=>({...path(1,[-270+i*76,0],[-256+i*76,0]),arrow:1}))],L:[pill("l0",-300,-35,"1의 자리부터",{z:34,dy:-30,tone:"mute"}),{...pill("lL",-300+(k-1)*76,-35,`가장 긴 길 ${L}ns`,{tone:"sun"}),z:34,dy:-30},{...pill("lc",330,0,`${num1(1000/L)}MHz까지`,{tone:"ok"}),z:30,dy:-30}],V:[[-340,-80,0],[360,80,0]]}; }},
        {n:"1ns",k:"직접 해보기",h:"1GHz면 한 박자는 1ns예요",
         b:`<p>1GHz는 박자가 1초에 <b>10억 번</b> 뛴다는 뜻이에요. 그러면 한 박자는 10억분의 1초, <b>1ns</b>예요. 이 동안 빛은 얼마나 갈까요?</p>`,
         c:S=>{ const f=FQ[S.fq]; return ctl(picks("박자 빠르기","fq",FQ.map(f=>f+"GHz"),S.fq))+`<p>한 박자 ${num1(1/f)}ns 동안 빛은 약 <b>${num1(29.98/f)}cm</b> 가요. 칩 속 선에서는 신호가 이보다 느리고 게이트도 거쳐요.</p>`; },
         r:`그래서 빠른 칩일수록 부품을 가까이 모아요. 박자를 만드는 발진 회로는 circuit 앱에서 다뤄요.`,
         scene:S=>{ const f=FQ[S.fq], cm=29.98/f, u=20, ru={id:"ruler",x:-300,y:-30,z:0,w:600,d:60,h:10,tone:"dark"}, ticks=seq(7,i=>({id:"tk"+i,x:-300+i*100-2,y:-30,z:10,w:4,d:i%2?24:40,h:3,tone:"dark"})), bar={id:"light",x:-300,y:-22,z:10,w:cm*u,d:44,h:14,tone:"sun",delay:100};
           return {B:[ru,...ticks,bar,{...part("chip","cpu",-200,150,{text:`${f}GHz`,fs:20,w:100,d:100})}],L:[pill("r0",-340,-30,"0cm",{z:10,dy:34,tone:"mute"}),pill("r30",300,-30,"30cm",{z:10,dy:34,tone:"mute"}),{...pill("lb",-300+cm*u,0,`빛 ${num1(cm)}cm`,{tone:"sun"}),z:24,dy:-34},under(part("chip","cpu",-200,150,{w:100,d:100}),`한 박자 ${num1(1/f)}ns`)]}; }},
        {n:"반으로",k:"직접 해보기",h:"박자를 반으로 나눠요",
         b:`<p>플립플롭의 뒤집은 출력을 D로 되돌리면, 박자가 올라갈 때마다 값이 뒤집혀요. 그러면 박자가 <b>반으로 느려져요</b>. 두 개를 이으면 4분의 1이에요.</p>`,
         c:S=>ctl(act("half","반 박자 넘기기")+playBtn("half","계속 넘기기",450,1)+act("divr","처음으로",1))+`<p>${S.dv.h[0].length<4?"단추를 눌러 시간 그래프를 키워 보세요.":"시계가 두 번 올라갈 때 ÷2가 한 번, ÷2가 두 번 올라갈 때 ÷4가 한 번 올라가요."}</p>`,
         scene:S=>{ const D=S.dv, x1=-110, x2=90, y=-190, w=wave([["시계",D.h[0],"acc"],["÷2",D.h[1]],["÷4",D.h[2]]],{x0:-240,y0:-30,cw:28});
           return join(w,{B:[lamp("clk","시계",-290,y,D.c),ffBox("d1","÷2",x1,y,D.f1.q),ffBox("d2","÷4",x2,y,D.f2.q),{...gateBox("n1","NOT",x1,y-110,not(D.f1.q),64),h:24,fs:18},{...gateBox("n2","NOT",x2,y-110,not(D.f2.q),64),h:24,fs:18}],
             W:lit([path(D.c,[-259,y],[x1-55,y]),path(D.f1.q,[x1+55,y],[x1+75,y],[x1+75,y-110],[x1+32,y-110]),path(not(D.f1.q),[x1-32,y-110],[x1-75,y-110],[x1-75,y-15],[x1-55,y-15]),path(not(D.f1.q),[x1-32,y-110],[x1-40,y-110],[x1-40,y-140],[x2-90,y-140],[x2-90,y],[x2-55,y]),path(D.f2.q,[x2+55,y],[x2+75,y],[x2+75,y-110],[x2+32,y-110]),path(not(D.f2.q),[x2-32,y-110],[x2-60,y-110],[x2-60,y-35])])}); }},
        {n:"어긋남",k:"직접 해보기",h:"박자가 조금 늦게 닿으면",legend:EX,
         b:`<p>박자 신호도 선을 따라 퍼져서, 먼 곳에는 조금 늦게 닿아요. 이 차이를 <b>박자 어긋남</b>이라고 해요. A의 1이 B로 한 칸 옮겨야 해요.</p>`,
         c:S=>ctl(picks("B에 박자가 늦게 닿는 시간","sk",SK.map(v=>v+"ns"),S.sk)+GAP+act("skb",S.sn?"처음으로":"박자 한 번"))+`<p>A가 바뀐 값이 B 입구에 닿기까지 1ns예요(설명용). ${!S.sn?"박자를 넣어 보세요.":S.sb?"B가 A의 옛 값 1을 제때 받았어요.":"B에 박자가 닿기 전에 A가 0으로 바뀌었어요. <b>1이 사라졌어요.</b>"}</p>`,
         r:`그래서 박자 선을 나무처럼 고르게 갈라서 곳곳에 거의 같은 때 닿게 깔아요.`,
         scene:S=>{ const sk=SK[S.sk], ts=seq(10,i=>-1+i*.5), w=wave([["A의 박자",ts.map(t=>+(t>=0)),"acc"],["B의 박자",ts.map(t=>+(t>=sk)),"acc"],["B 입구",ts.map(t=>+(t<1))]],{x0:-150,y0:0,cw:34,max:10,id:"sv"}), bx=-150+(sk+1)/.5*34+16, y=-190, dip=40+sk*60;
           return join(w,{B:[ffBox("sa","A",-150,y,S.sa),ffBox("sb","B",110,y,S.sb,{tone:S.sn&&!S.sb?"bad":S.sb?"acc":""}),lamp("sc","박자",-330,y+60,1)],W:lit([path(S.sa,[-95,y],[55,y]),path(1,[-299,y+60],[-150,y+60],[-150,y+35]),path(1,[-299,y+60],[-210,y+60],[-210,y+60+dip],[110,y+60+dip],[110,y+35])]),
             L:[{...pill("p1",-20,y,"1ns",{tone:"mute"}),dy:-26},pill("p2",-40,y+60+dip,sk?`${sk}ns 늦게`:"같은 때",{tone:sk>=1?"bad":"mute"}),{...pill("cap",bx,0+2*80,"B가 받아 적는 때",{tone:sk>=1?"bad":"ok"}),dy:52}]}); }},
        {n:"준비 시간",k:"직접 해보기",h:"박자 바로 전에 바뀌면",legend:EX,
         b:`<p>플립플롭은 박자 조금 전부터 D가 <b>가만히 있어야</b> 제대로 받아 적어요. 이 짧은 때를 <b>준비 시간</b>이라고 해요. 여기서는 0.3ns로 잡았어요.</p>`,
         c:S=>{ const t=DT[S.su]; return ctl(picks("D가 0에서 1로 바뀐 때","su",["박자 2ns 전","박자 0.1ns 전","박자 0.5ns 뒤"],S.su))+`<p>${t<=-.3?"넉넉히 미리 바뀌어서 1을 받아 적었어요.":t>=.1?"박자가 지난 뒤라 0을 받아 적었어요. 1은 다음 박자에 들어가요.":"준비 시간 안에 바뀌어서 <b>0도 1도 아닌 값</b>이 한동안 흔들려요. 언제 어느 쪽으로 정해질지 몰라요."}</p>`; },
         r:`단추처럼 박자와 상관없이 바뀌는 신호는 플립플롭 두 개를 차례로 거쳐 받아요. 흔들림이 다음 칸까지 번질 가능성이 아주 작아져요.`,
         scene:S=>{ const dt=DT[S.su], ts=seq(31,i=>Math.round((-2+i*.1)*10)/10), bad=dt>-.3&&dt<.1, q=t=>t<0?0:dt>=.1?0:bad?(t<.8?2:1):1, w=wave([["박자",ts.map(t=>+(t>=0)),"acc"],["D",ts.map(t=>+(t>=dt))],["Q",ts.map(q)]],{x0:-210,y0:-120,cw:14,max:31,id:"su"});
           return join(w,{B:[{id:"zone",x:-210+17*14,y:-160,z:-4,w:4*14-2,d:260,h:2,tone:"ghost"}],L:[{...pill("zl",-210+19*14,-160,"준비 0.3ns",{tone:bad?"bad":"mute"}),dy:-24},{...pill("ql",-210+30*14,40,bad?"흔들림":"Q = "+(dt<=-.3?1:0),{tone:bad?"bad":"ok"}),dy:40}]}); }},
        {n:"박자 끄기",k:"직접 해보기",h:"쉬는 곳은 박자를 꺼요",legend:EX,
         b:`<p>박자가 뛸 때마다 플립플롭은 값이 같아도 안을 켜고 꺼서 전기를 써요. 쓰지 않는 블록은 앞에 문을 달아 <b>박자를 막아요</b>. 값은 그대로 남아요.</p>`,
         c:S=>{ const on=BL.reduce((a,[,p],i)=>a+(S.gt>>i&1?p:0),0); return ctl(picks("눌러서 블록의 박자 켜고 끄기","g",BL.map(([t],i)=>`${t} ${S.gt>>i&1?"켬":"끔"}`),-1)+GAP+act("gall","모두 켜기",1))+`<p>${on===100?"모두 박자를 받고 있어요. 음악만 듣는다면 어디를 꺼도 될까요?":`박자 전기를 <b>${100-on}%</b> 아꼈어요.${S.gt>>3&1?"":" 소리 블록까지 끄면 음악도 멈춰요."}`}</p>`; },
         r:`박자를 막아도 조금씩 새는 전기는 남아요. 그래서 오래 쉬는 블록은 아예 전원까지 꺼요.`,
         scene:S=>{ const src=part("clock","src",-300,0,{t:.25}), B=[src], W=[], L=[under(src,"박자")];
           BL.forEach(([t,p],i)=>{ const on=S.gt>>i&1, y=-195+i*130, g={...gateBox("gt"+i,"문",-70,y,on,64),h:24,fs:18,tone:on?"sun":""}, c=part("chip","bk"+i,150,y,{text:t,fs:20,st:on?"ok":"off",m:on?"sun":"off",delay:i*50}); B.push(g,c); W.push({...link(src,g,{turn:"x",gap:6}),tone:"road"},{...link(g,c),flow:on?go2(1.2,"sun",3):null,tone:on?"sun":"road"}); L.push(pill("lp"+i,260,y,`${p}%`,{tone:on?"sun":"mute",dy:-6})); });
           return {B,W,L}; }}
      ]};
  })();

  /* ═════════ COUNTER 세고 미는 회로 ═════════ */
  const COUNTER=(()=>{
    const LET=[["A",65],["B",66],["Z",90],["a",97]];
    const Q=(R,i)=>R[i].q;
    // 고른 칸이 모두 1이면 다음 박자에 0으로 (아무것도 안 고르면 끝까지 세요)
    const det=(R,mask)=>mask?[0,1,2,3].filter(i=>mask>>i&1).reduce((a,i)=>and(a,Q(R,i)),1):0;
    const nextOf=(R,mask)=>det(R,mask)?0:inc(val(R),4);
    const loop=memo(mask=>{ let R=regOf(4), s=[0]; for(let i=0;i<20;i++){ R=beat(R,nextOf(R,mask)); const v=val(R); if(v===0) break; s.push(v); } return s; });
    // 시계: 0~9 칸(4비트)과 0~5 칸(3비트)을 이어요
    const tickClock=S=>{ const k=S.ck, o=val(k.so), t=val(k.st), mo=val(k.mo), mt=val(k.mt), w9=R=>and(Q(R,3),Q(R,0)), w5=R=>and(Q(R,2),Q(R,0));
      const c1=w9(k.so), c2=and(c1,w5(k.st)), c3=and(c2,w9(k.mo));
      k.so=beat(k.so,c1?0:inc(o,4)); k.st=beat(k.st,c1?(c2?0:inc(t,3)):t); k.mo=beat(k.mo,c2?(c3?0:inc(mo,4)):mo); k.mt=beat(k.mt,c3?(w5(k.mt)?0:inc(mt,3)):mt); };
    const clk0=()=>({so:regOf(4),st:regOf(3),mo:regOf(4),mt:regOf(3)});
    const hm=k=>`${val(k.mt)}${val(k.mo)}:${val(k.st)}${val(k.so)}`;
    const ringNext=(v,j)=>(v>>1)|((j?not(v&1):v&1)<<7);
    const period=memo((p,j)=>{ let v=p, n=0; do{ v=ringNext(v,j); n++; }while(v!==p&&n<40); return v===p?n:0; });
    const zero=R=>not(or(or(Q(R,3),Q(R,2)),or(Q(R,1),Q(R,0))));
    const bitsFor=n=>Math.ceil(Math.log2(n+1));
    const H=[
      S=>[["지금 값",val(S.up),1],["이진수",bin(val(S.up),4),0]],
      S=>{ const l=loop(S.wt); return [["지켜보는 칸",[3,2,1,0].filter(i=>S.wt>>i&1).map(i=>"Q"+i).join("·")||"없음",0],["한 바퀴",l.length+"칸",1]]; },
      S=>[["시계",hm(S.ck),1],["플립플롭","14개",0]],
      S=>[["칸 값",bin(val(S.sh),4),1],["지난 박자",S.shn+"번",0]],
      S=>[["받은 비트",S.sk+" / 8",1],["칸 값",bin(val(S.sp),8),0]],
      S=>[["무늬",bin(S.pat,8),1],["한 바퀴",period(S.pat,S.jn)?period(S.pat,S.jn)+"박자":"–",0]],
      S=>[["남은 박자",val(S.tr),1],["알림",zero(S.tr)&&S.tg0?"울림":"조용",0]]
    ];
    return {id:"counter",title:"세고 미는 회로",sub:"플립플롭을 이어서 박자를 세고, 비트를 한 칸씩 밀어요.",legend:SIM,key:"카운터 업 다운 10진 카운터 BCD 시프트 레지스터 직렬 병렬 링 카운터 존슨 카운터 타이머",
      init:()=>({step:0,up:regOf(4),dir:0,uh:[[0],[0],[0],[0]],wt:8,wc:regOf(4),ck:clk0(),sh:regOf(4),sd:1,shn:0,shh:[[],[]],lt:0,sp:regOf(8),sk:0,pat:0b10000000,jn:0,led:regOf(8,0b10000000),tn:6,tr:regOf(4),tg0:0}),
      enter:S=>{ S.up=regOf(4); S.uh=[[0],[0],[0],[0]]; S.wc=regOf(4); S.sh=regOf(4); S.shn=0; S.shh=[[],[]]; S.sp=regOf(8); S.sk=0; S.led=regOf(8,S.pat); S.tr=regOf(4); S.tg0=0; },
      acts:{
        ub:S=>{ const v=val(S.up); S.up=beat(S.up,S.dir?dec(v,4):inc(v,4)); [3,2,1,0].forEach((i,r)=>S.uh[r].push(Q(S.up,i))); },
        ur:S=>{ S.up=regOf(4); S.uh=[[0],[0],[0],[0]]; },
        wb:S=>{ S.wc=beat(S.wc,nextOf(S.wc,S.wt)); },
        sec:S=>{ tickClock(S); },
        s58:S=>{ S.ck.so=regOf(4,8); S.ck.st=regOf(3,5); },
        shb:S=>{ S.shh[0].push(S.sd); S.sh=beat(S.sh,(val(S.sh)<<1&15)|S.sd); S.shh[1].push(Q(S.sh,3)); S.shn++; },
        send:S=>{ if(S.sk>=8){ S.sp=regOf(8); S.sk=0; return false; } const b=LET[S.lt][1]>>S.sk&1; S.sp=beat(S.sp,(val(S.sp)>>1)|b<<7); S.sk++; },
        ring:S=>{ const v=val(S.led); S.led=beat(S.led,ringNext(v,S.jn)); },
        tstart:S=>{ S.tr=beat(S.tr,S.tn); S.tg0=1; },
        tick:S=>{ if(!S.tg0||zero(S.tr)){ return false; } S.tr=beat(S.tr,dec(val(S.tr),4)); if(zero(S.tr)) return false; }
      },
      changed:(S,k)=>{ if(k==="wq"){ S.wt^=1<<S.wq; S.wc=regOf(4); } if(k==="lt"){ S.sp=regOf(8); S.sk=0; } if(k==="li"){ S.pat^=1<<S.li; S.led=regOf(8,S.pat); } if(k==="jn") S.led=regOf(8,S.pat); if(k==="tn"){ S.tr=regOf(4); S.tg0=0; } },
      goals:[["위로 세기와 아래로 세기",0],["9 다음에 0으로",1],["초와 분을 세는 시계",2],["한 칸씩 미는 줄",3],["한 줄로 받아 여럿으로 펼치기",4],["흐르는 불빛",5],["정한 박자 뒤에 알리기",6]],
      hud:S=>H[S.step](S),
      steps:[
        {n:"세기",k:"직접 해보기",h:"박자마다 하나씩 세요",
         b:`<p>레지스터의 값에 1을 더해 다시 넣으면 박자마다 하나씩 커져요. 1111을 더하면(2장의 2의 보수) 하나씩 <b>작아져요</b>. 아래 그래프에서 칸마다 뒤집히는 빠르기를 보세요.</p>`,
         c:S=>ctl(picks("세는 방향","dir",["위로 +1","아래로 −1"],S.dir)+GAP+act("ub","박자 한 번")+playBtn("ub","계속",420,1)+act("ur","처음으로",1))+`<p>지금 <b>${val(S.up)}</b>, 다음은 <b>${S.dir?dec(val(S.up),4):inc(val(S.up),4)}</b>예요. 맨 오른쪽 칸 Q0은 박자마다, Q1은 두 박자마다 뒤집혀요.</p>`,
         scene:S=>{ const v=val(S.up), w=wave([3,2,1,0].map((i,r)=>["Q"+i,S.uh[r]]),{x0:-200,y0:-90,cw:26,rh:76});
           return join(w,{B:[3,2,1,0].map((i,j)=>cell("ub"+i,v>>i&1,-170+j*100,-230,{face:"Q"+i,fs:14,w:70,x:-170+j*100-35})),L:[{...pill("uv",250,-230,`${v} → ${S.dir?dec(v,4):inc(v,4)}`,{tone:"sun"}),dy:-10}]}); }},
        {n:"10진",k:"직접 해보기",h:"9 다음에 0으로 돌아가요",
         b:`<p>네 칸은 15까지 세지만, 숫자판에는 0~9만 있어요. 칸 몇 개를 <b>AND로 지켜보다가</b> 모두 1이면 다음 박자에 0을 넣어요.</p>`,
         c:S=>{ const l=loop(S.wt), ok=S.wt===9; return ctl(`<div class="lb">지켜볼 칸 고르기</div><div class="picks">${[3,2,1,0].map(i=>`<button type="button" data-set="wq" data-val="${i}" aria-pressed="${!!(S.wt>>i&1)}">Q${i}</button>`).join("")}</div>`+GAP+act("wb","박자 한 번")+playBtn("wb","계속",380,1))+`<p>${S.wt?`한 바퀴 <b>${l.length}칸</b>이에요.`:"아무 칸도 안 지켜보면 15까지 세고 0으로 넘어가요."} ${ok?"<b>9는 1001</b>이라 Q3, Q0만 봐요.":""}</p>`; },
         r:`0~9만 세는 칸을 10진 카운터라고 해요. 0~9 중 Q3과 Q0이 둘 다 1인 수는 9뿐이에요.`,
         scene:S=>{ const R=S.wc, v=val(R), d=det(R,S.wt), xs=[-250,-140,-30,80], B=[3,2,1,0].map((i,j)=>({...cell("wc"+i,Q(R,i),xs[j],-60,{face:"Q"+i,fs:14,w:78,x:xs[j]-39}),hit:["wq",i]})), sg=part("logic3Seg","seg",-90,-250,{text:String(v).padStart(2," ")}), W=[];
           [3,2,1,0].forEach((i,j)=>{ if(S.wt>>i&1) W.push(path(Q(R,i),[xs[j],-35],[xs[j],120],[125,120])); });
           W.push(path(d,[215,120],[299,120]));
           return {B:[...B,gateBox("and","AND",170,120,d),lamp("rst","0으로",330,120,d),sg],W:lit(W),L:[{...pill("sv",-90,-250,v>9?`${v}: 숫자판에 없어요`:`숫자판 ${v}`,{tone:v>9?"bad":"sun"}),dy:40}]}; }},
        {n:"초·분",k:"직접 해보기",h:"60에서 되돌리는 시계",
         b:`<p>초의 일의 자리는 0~9, 십의 자리는 0~5를 세요. 일의 자리가 9에서 넘어갈 때만 십의 자리가 하나 늘고, 59초 다음에는 <b>분</b>이 하나 늘어요.</p>`,
         c:S=>ctl(playBtn("sec","시계 돌리기",70)+act("sec","1초",1)+act("s58","58초로",1))+`<p>초를 세는 데 4비트와 3비트, <b>7비트</b>를 써요. 0~59를 이진수로 세면 6비트면 되지만, 자리마다 나누면 숫자판에 바로 보여 줄 수 있어요.</p>`,
         r:`손목시계와 전자레인지도 박자를 나눠 1초를 만든 뒤 이렇게 자리마다 세요.`,
         scene:S=>{ const k=S.ck, sg=part("logic3Seg","clk",0,-160,{text:hm(k),w:300,d:44,h:100}), G=[["분 십",k.mt,-310],["분 일",k.mo,-160],["초 십",k.st,10],["초 일",k.so,160]], B=[sg], L=[];
           G.forEach(([t,R,x0],g)=>{ const n=R.length; for(let j=0;j<n;j++){ const i=n-1-j, v=Q(R,i); B.push({id:`ck${g}_${i}`,x:x0+j*34-14,y:100,z:0,w:28,d:40,h:v?12:6,top:String(v),ts:16,tone:v?"sun":""}); } L.push(pill("cl"+g,x0+(n-1)*17,170,`${t} ${val(R)}`,{tone:"mute",dy:20,z:0})); });
           return {B,L}; }},
        {n:"밀기",k:"직접 해보기",h:"한 칸씩 미는 줄",
         b:`<p>플립플롭의 출력을 <b>옆 칸의 D</b>에 이으면, 박자마다 값이 한 칸씩 옮겨 가요. 이 줄을 <b>시프트 레지스터</b>라고 해요.</p>`,
         c:S=>ctl(sws("넣을 값",[["sd","입력",S.sd]])+GAP+act("shb","박자 한 번"))+`<p>${S.shn<4?"값을 바꿔 가며 박자를 넣어 보세요.":"끝에서 나오는 값은 넣은 값과 같고, 꼭 <b>4박자 늦게</b> 나와요."}</p>`,
         scene:S=>{ const xs=[-160,-30,100,230], y=-190, w=wave([["넣은 값",S.shh[0]],["끝에서 나옴",S.shh[1],"acc"]],{x0:-200,y0:-20,cw:28,id:"sw"});
           return join(w,{B:[swBox("in","입력",-310,y,S.sd,["sd",1-S.sd]),...[0,1,2,3].map(i=>ffBox("s"+i,i+1+"칸",xs[i],y,Q(S.sh,i),{w:96,x:xs[i]-48}))],W:lit([path(S.sd,[-282,y],[xs[0]-48,y]),...[0,1,2].map(i=>({...path(Q(S.sh,i),[xs[i]+48,y],[xs[i+1]-48,y]),arrow:1})),path(Q(S.sh,3),[xs[3]+48,y],[320,y])])}); }},
        {n:"펼치기",k:"직접 해보기",h:"한 줄로 받아 여럿으로",
         b:`<p>선 한 가닥으로 비트를 하나씩 보내고, 받는 쪽은 시프트 레지스터에 밀어 넣어요. 8박자 뒤 8칸을 <b>한꺼번에</b> 읽어요.</p>`,
         c:S=>{ const [ch,code]=LET[S.lt]; return ctl(picks("보낼 글자","lt",LET.map(l=>l[0]),S.lt)+GAP+act("send",S.sk>=8?"다시 받기":"한 비트 보내기")+playBtn("send","8비트 보내기",380,1))+`<p>${S.sk<8?`‘${ch}’는 ${code}, 이진수로 ${bin(code,8)}이에요. 받은 비트 <b>${S.sk}개</b>.`:`8칸을 읽으니 <b>${bin(val(S.sp),8)} = ${val(S.sp)} = ‘${String.fromCharCode(val(S.sp))}’</b>예요. 선 1가닥에 8박자 걸렸어요.`}</p>`; },
         r:`USB 이름 속 serial은 이렇게 한 줄로 차례차례 보낸다는 뜻이에요.`,
         scene:S=>{ const v=val(S.sp), xs=seq(8,i=>-150+i*62), y=-40, code=LET[S.lt][1], nb=S.sk<8?code>>S.sk&1:0, snd=part("laptop","snd",-330,y,{w:90,d:70,h:70,ui:"blank",text:LET[S.lt][0],fs:26}), full=S.sk>=8;
           return {B:[snd,...xs.map((x,j)=>cell("sp"+j,v>>(7-j)&1,x,y,{w:52,x:x-26})),{id:"rd",x:-176,y:130,z:0,w:486,d:56,h:30,face:full?`${v} = ‘${String.fromCharCode(v)}’`:"한꺼번에 읽기",fs:20,tone:full?"acc":"dark"}],
             W:lit([{...path(nb,[-282,y],[-178,y]),flow:S.sk<8?go2(1.4,"sun",1):null},...xs.map((x,j)=>path(full&&v>>(7-j)&1,[x,y+25],[x,130]))]),L:[{...pill("nx",-230,y,S.sk<8?`다음 비트 ${nb}`:"다 받았어요",{tone:"sun"}),dy:-34},pill("ln",-330,y,"보내는 쪽",{dy:64,tone:"mute"})]}; }},
        {n:"불빛",k:"직접 해보기",h:"흐르는 불빛 만들기",
         b:`<p>시프트 레지스터의 끝을 <b>처음으로 되돌리면</b> 무늬가 빙글빙글 돌아요. 불을 눌러 무늬를 만들고 돌려 보세요.</p>`,
         c:S=>{ const p=period(S.pat,S.jn); return ctl(picks("끝 값을","jn",["그대로 넣기","뒤집어 넣기"],S.jn)+GAP+playBtn("ring","돌리기",260)+act("ring","한 박자",1))+`<p>${p?`무늬가 <b>${p}박자</b>마다 처음으로 돌아와요.${S.jn?"":""}`:"이 무늬는 처음으로 돌아오지 않아요."}</p>`; },
         r:`앞이 그대로 넣기(링 카운터), 뒤가 뒤집어 넣기(존슨 카운터)예요.`,
         scene:S=>{ const v=val(S.led), xs=seq(8,i=>-259+i*74), y=0;
           return {B:xs.map((x,j)=>({id:"led"+j,x:x-28,y:y-28,z:0,w:56,d:56,h:v>>(7-j)&1?34:14,...CYL,tone:v>>(7-j)&1?"sun":"dark",hit:["li",7-j]})).concat(S.jn?[{...gateBox("inv","NOT",0,130,not(v&1),64),h:24,fs:18}]:[]),
             W:lit([path(v&1,[xs[7]+28,y],[xs[7]+60,y],[xs[7]+60,130],S.jn?[32,130]:[xs[0]-60,130]),...(S.jn?[path(not(v&1),[-32,130],[xs[0]-60,130],[xs[0]-60,y],[xs[0]-28,y])]:[path(v&1,[xs[0]-60,130],[xs[0]-60,y],[xs[0]-28,y])])]),L:[{...pill("lt",0,y,"불을 눌러 무늬 만들기",{tone:"mute"}),dy:-60,z:34}]}; }},
        {n:"타이머",k:"직접 해보기",h:"정한 박자 뒤에 알려요",
         b:`<p>시작할 때 수를 넣고 박자마다 <b>하나씩 빼요</b>. 네 칸이 모두 0이 되면 NOR가 1을 내서 알림이 울려요. 전자레인지의 타이머도 이렇게 세요.</p>`,
         c:S=>ctl(range("넣을 수","tn",S.tn,1,15,1,S.tn,"1","15")+act("tstart","넣고 시작")+playBtn("tick","박자 돌리기",380,1))+`<p>박자가 1초에 1,000번(1kHz)이면 ${S.tn}박자는 ${S.tn}ms예요. 1초를 재려면 1,000을 세야 해서 <b>${bitsFor(1000)}비트</b>, 1MHz라면 <b>${bitsFor(1e6)}비트</b>가 필요해요.</p>`,
         scene:S=>{ const R=S.tr, v=val(R), z=zero(R)&&S.tg0, xs=[-250,-150,-50,50], ck=part("clock","tm",250,-150,{t:S.tg0?(S.tn-v)/S.tn:0,st:z?"bad":"ok"});
           return {B:[...[3,2,1,0].map((i,j)=>cell("tr"+i,Q(R,i),xs[j],-40,{face:"Q"+i,fs:14,w:78,x:xs[j]-39})),gateBox("nor","NOR",-100,110,zero(R)),lamp("bell","알림",120,110,z?1:0),ck],
             W:lit([...xs.map((x,j)=>path(Q(R,3-j),[x,-15],[x,60],[-100,60],[-100,80])),path(zero(R),[-55,110],[89,110])]),L:[under(ck,S.tg0?`남은 박자 ${v}`:"시작 전",{tone:z?"bad":"mute"})]}; }}
      ]};
  })();

  /* ═════════ FSM 차례를 기억하는 기계 ═════════ */
  const FSM=(()=>{
    const node=(id,t,x,y,on,o={})=>({id:"st_"+id,x:x-48,y:y-48,z:0,w:96,d:96,h:on?40:20,...CYL,face:t,fs:t.length>3?15:18,tone:on?"sun":"",...o});
    const arr=(x1,y1,x2,y2,on,k=0)=>{ const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L, nx=-uy*k, ny=ux*k; return {p:[[x1+ux*56+nx,y1+uy*56+ny,2],[x2-ux*62+nx,y2-uy*62+ny,2]],tone:on?"sun":"solid",arrow:1}; };
    const self=(x,y,on,s=1)=>({p:[[x-30*s,y-38,2],[x-30*s,y-90,2],[x+30*s,y-90,2],[x+30*s,y-40,2]],tone:on?"sun":"solid",arrow:1});
    // 신호등: 초록 4박자, 노랑 1박자, 빨강 3박자
    const TL=[["초록",4],["노랑",1],["빨강",3]];
    // 2비트 상태: 초록 00, 노랑 01, 빨강 10. 다음 상태 N1 = ¬Q1·Q0, N0 = ¬Q1·¬Q0
    const nxt=(q1,q0)=>[and(not(q1),q0),and(not(q1),not(q0))], code=s=>[s>>1&1,s&1], cname=s=>["초록","노랑","빨강","없는 상태"][s];
    const COIN=[100,500], PRICE=300;
    const LK=["처음","1","12","열림"], lockNext=(s,k)=>s===3?3:k===s+1?s+1:k===1?1:0;
    const H=[
      S=>[["상태",S.ts?"열림":"잠김",1],["누른 것",["–","동전","밀기"][S.tin],0]],
      S=>[["상태",TL[S.tl][0],1],["남은 박자",TL[S.tl][1]-S.tc+"",0]],
      S=>[["상태 수",S.nst+"개",0],["필요한 비트",bitsOf(S.nst)+"개",1],["한 칸씩 쓰면",S.nst+"개",0]],
      S=>{ const [a,b]=nxt(...code(S.q)); return [["지금",bin(S.q,2)+" "+cname(S.q),0],["다음",`${a}${b} ${cname(a*2+b)}`,1]]; },
      S=>[["플립플롭",bin(S.pq,2),0],["신호등",cname(S.pq),1]],
      S=>[["넣은 돈",S.vs*100+"원",1],["거스름돈",S.vc+"원",0],["나온 음료",S.vn+"개",0]],
      S=>[["상태",LK[S.ls],1],["누른 번호",S.lh.slice(-6).join(" ")||"–",0]],
      S=>[["시각",S.mt+" / 9",0],["무어",S.mt>=3?1:0,1],["밀리",S.mt===2?1:0,1]]
    ];
    const bitsOf=n=>Math.max(1,Math.ceil(Math.log2(n)));
    const TL_POS=[[-200,-70],[110,-170],[40,140]];
    // 무어와 밀리: 반 박자씩 10칸. 3은 2~4칸 동안 눌러요. 박자는 홀수 칸에서 올라가요
    const MT=seq(10,t=>({c:t%2,k:+(t>=2&&t<=4),st:t>=3?3:2}));
    return {id:"fsm",title:"차례를 기억하는 기계",sub:"지금 어느 차례인지 기억하고, 입력에 따라 다음 차례로 넘어가요.",legend:SIM,key:"상태 기계 유한 상태 기계 FSM 상태 전이도 신호등 자판기 무어 밀리 리셋",
      init:()=>({step:0,ts:0,tin:0,tl:0,tc:0,nst:5,q:0,pq:0,pw:0,vs:0,vc:0,vn:0,vo:0,ls:0,lh:[],mt:0}),
      enter:S=>{ S.tin=0; S.tc=0; S.vo=0; S.lh=[]; S.ls=0; S.mt=0; },
      acts:{
        coin:S=>{ S.ts=1; S.tin=1; }, push:S=>{ S.ts=0; S.tin=2; },
        tlb:S=>{ S.tc++; if(S.tc>=TL[S.tl][1]){ S.tc=0; S.tl=(S.tl+1)%3; } },
        qb:S=>{ const [a,b]=nxt(...code(S.q)); S.q=a*2+b; },
        pwr:S=>{ S.pw++; S.pq=Math.floor(rng(S.pw*97+5)()*4); }, rst:S=>{ S.pq=0; }, pb:S=>{ const [a,b]=nxt(...code(S.pq)); S.pq=a*2+b; },
        c100:S=>{ coin(S,100); }, c500:S=>{ coin(S,500); },
        k1:S=>key(S,1), k2:S=>key(S,2), k3:S=>key(S,3), lclose:S=>{ S.ls=0; S.lh=[]; },
        mtb:S=>{ if(S.mt>=9) return false; S.mt++; }, mtr:S=>{ S.mt=0; }
      },
      goals:[["동그라미와 화살표로 그리기",0],["신호등 기계 돌리기",1],["상태 수와 비트 수",2],["다음 상태 표를 회로로",3],["켜자마자 처음 상태로",4],["자판기와 자물쇠",5],["출력을 정하는 두 방법",7]],
      hud:S=>H[S.step](S),
      steps:[
        {n:"그리기",k:"직접 해보기",h:"동그라미와 화살표로 그려요",
         b:`<p>지하철 개찰구는 지금 <b>잠김</b>인지 <b>열림</b>인지 기억해요. 이런 차례를 <b>상태</b>라고 해요. 동그라미가 상태, 화살표가 입력에 따라 넘어가는 길이에요.</p>`,
         c:S=>ctl(act("coin","동전 넣기")+act("push","밀고 지나가기",1))+`<p>${!S.tin?"눌러 보세요. 빛나는 동그라미가 지금 상태예요.":S.tin===1?"동전을 넣으면 열림으로 가요. 열림에서 또 넣어도 열림이에요.":"밀고 지나가면 잠김으로 돌아가요. 잠김에서 밀면 그대로 잠김이에요."}</p>`,
         r:`상태가 몇 개로 정해진 이런 기계를 유한 상태 기계(FSM)라고 해요.`,
         scene:S=>{ const a=node("L","잠김",-160,0,!S.ts), b=node("U","열림",160,0,S.ts), d=part("safe","gate",0,190,{icon:S.ts?"check":"lock",m:S.ts?"green":"steel"});
           return {B:[a,b,d],W:[arr(-160,0,160,0,S.tin===1&&S.ts,-34),arr(160,0,-160,0,S.tin===2&&!S.ts,-34),self(-160,0,S.tin===2&&!S.ts),self(160,0,S.tin===1&&S.ts)],L:[pill("t1",0,-40,"동전",{tone:S.tin===1?"sun":"mute"}),pill("t2",0,46,"밀기",{tone:S.tin===2?"sun":"mute"}),pill("t3",-160,-110,"밀기",{tone:"mute"}),pill("t4",160,-110,"동전",{tone:"mute"}),under(d,S.ts?"지나가세요":"막혀 있어요")]}; }},
        {n:"신호등",k:"직접 해보기",h:"박자마다 차례를 넘겨요",
         b:`<p>신호등은 초록 4박자, 노랑 1박자, 빨강 3박자를 돌아요. 상태마다 박자를 세다가 다 차면 <b>다음 상태</b>로 넘어가요.</p>`,
         c:S=>ctl(act("tlb","박자 한 번")+playBtn("tlb","계속",500,1))+`<p>지금 <b>${TL[S.tl][0]}</b>이에요. ${TL[S.tl][1]-S.tc}박자 뒤에 ${TL[(S.tl+1)%3][0]} 차례예요.</p>`,
         scene:S=>{ const B=TL.map(([t],i)=>node("t"+i,t,...TL_POS[i],S.tl===i)), lt=part("logic3Light","light",320,120,{on:S.tl});
           return {B:[...B,lt],W:TL.map((_,i)=>arr(...TL_POS[i],...TL_POS[(i+1)%3],S.tl===(i+1)%3&&S.tc===0)),L:[...TL.map(([,n],i)=>({...pill("tn"+i,...TL_POS[i],`${n}박자`,{tone:S.tl===i?"sun":"mute"}),dy:-64,z:20})),under(lt,"신호등")]}; }},
        {n:"비트 수",k:"직접 해보기",h:"상태가 n개면 비트는 몇 개?",
         b:`<p>상태는 플립플롭에 번호로 적어요. 비트 b개로 2<sup>b</sup>가지 번호를 만들 수 있어요. 그래서 상태 n개에는 <b>2<sup>b</sup> ≥ n</b>인 가장 작은 b가 필요해요.</p>`,
         c:S=>{ const b=bitsOf(S.nst); return ctl(range("상태 수","nst",S.nst,2,20,1,S.nst+"개","2개","20개"))+`<p>2<sup>${b}</sup> = ${2**b} ≥ ${S.nst}라서 <b>${b}비트</b>예요. 번호 ${2**b-S.nst}개는 비어요. 상태마다 한 칸씩(원 핫) 쓰면 ${S.nst}칸이지만 회로가 단순해져요.</p>`; },
         scene:S=>{ const n=S.nst, b=bitsOf(n), B=seq(n,i=>({...node("n"+i,String(i),-260+(i%5)*70,-170+Math.floor(i/5)*90,0,{w:56,d:56,h:16,x:-260+(i%5)*70-28,y:-170+Math.floor(i/5)*90-28,fs:16}),delay:i*20})), F=seq(b,i=>ffBox("b"+i,"비트",200,-160+i*80,1,{w:90,x:155,d:50,y:-160+i*80-25,h:16,fs:16,top:"",tone:"acc"}));
           return {B:[...B,...F],L:[pill("lb",200,-160,`${b}비트 = ${2**b}가지`,{tone:"sun",dy:-56,z:40})]}; }},
        {n:"표에서 회로로",k:"직접 해보기",h:"다음 상태 표를 회로로",
         b:`<p>신호등을 초록 00, 노랑 01, 빨강 10으로 적어요. 1장에서처럼 다음 상태 표의 1인 줄만 AND로 잡으면 <b>N1 = ¬Q1·Q0</b>, <b>N0 = ¬Q1·¬Q0</b>이에요.</p>`,
         c:S=>{ const [a,b]=nxt(...code(S.q)); return ctl(picks("지금 상태 Q1 Q0","q",["00 초록","01 노랑","10 빨강","11 없음"],S.q)+GAP+act("qb","박자 한 번"))+table(["지금","다음"],[0,1,2].map(s=>{ const [x,y]=nxt(...code(s)), on=s===S.q; return [on?`<b>${bin(s,2)} ${cname(s)}</b>`:`${bin(s,2)} ${cname(s)}`,on?`<b>${x}${y}</b>`:`${x}${y}`]; }))+`<p>박자가 뛰면 N1 N0 = <b>${a}${b}</b>가 새 상태가 돼요.</p>`; },
         scene:S=>{ const [q1,q0]=code(S.q), n1=not(q1), n0=not(q0), [a,b]=nxt(q1,q0);
           return {B:[swBox("q1","Q1",-330,-90,q1),swBox("q0","Q0",-330,90,q0),gateBox("i1","NOT",-170,-90,n1),gateBox("i0","NOT",-170,90,n0),gateBox("a1","AND",40,-90,a),gateBox("a0","AND",40,90,b),lamp("N1","N1",230,-90,a),lamp("N0","N0",230,90,b)],
             W:lit([path(q1,[-302,-90],[-215,-90]),path(q0,[-302,90],[-215,90]),path(n1,[-125,-90],[-60,-90],[-60,-105],[-5,-105]),path(n1,[-125,-90],[-90,-90],[-90,75],[-5,75]),path(q0,[-302,90],[-260,90],[-260,0],[-30,0],[-30,-75],[-5,-75]),path(n0,[-125,90],[-60,90],[-60,105],[-5,105]),path(a,[85,-90],[199,-90]),path(b,[85,90],[199,90])]),
             L:[{...pill("now",-330,-90,cname(S.q),{tone:"sun"}),z:32,dy:-30},{...pill("nx",230,0,`다음 ${cname(a*2+b)}`,{tone:"ok"}),dy:0}]}; }},
        {n:"처음 상태",k:"직접 해보기",h:"켜자마자 값은 아무거나",legend:EX,
         b:`<p>전원을 켠 순간 플립플롭에는 <b>아무 값</b>이나 들어 있어요. 그래서 기계마다 <b>리셋</b> 단추로 처음 상태를 넣어 줘요. 전원을 여러 번 켜 보세요.</p>`,
         c:S=>ctl(act("pwr","전원 켜기")+act("rst","리셋 누르기",1)+act("pb","박자 한 번",1))+`<p>${S.pq===3?"11은 표에 없는 상태라 불이 모두 꺼졌어요. 이 표에서는 다음 박자에 00으로 가지만, 운에 맡기면 안 돼요.":S.pq?`${cname(S.pq)}에서 시작했어요. 처음부터 하려면 리셋을 눌러요.`:"초록 00에서 시작해요."}</p>`,
         r:`실제 칩도 전원이 안정될 때까지 리셋 신호를 잠깐 걸어 두었다가 풀어요.`,
         scene:S=>{ const [q1,q0]=code(S.pq), lt=part("logic3Light","light",230,0,{on:S.pq===3?-1:[0,1,2][S.pq]});
           return {B:[ffBox("p1","Q1",-60,-90,q1),ffBox("p0","Q0",-60,90,q0),swBox("rs","리셋",-300,0,0),lt],W:lit([path(0,[-272,0],[-200,0],[-200,-90],[-115,-90]),path(0,[-200,0],[-200,90],[-115,90]),path(q1,[-5,-90],[110,-90],[110,-20],[200,-20]),path(q0,[-5,90],[110,90],[110,20],[200,20])]),L:[under(lt,cname(S.pq),{tone:S.pq===3?"bad":"sun"})]}; }},
        {n:"자판기",k:"직접 해보기",h:"넣은 돈을 기억해요",
         b:`<p>300원짜리 음료 자판기예요. 상태는 지금까지 넣은 돈 <b>0원, 100원, 200원</b>이에요. 300원 이상이 되면 음료와 거스름돈을 내고 0원으로 돌아가요.</p>`,
         c:S=>ctl(act("c100","100원 넣기")+act("c500","500원 넣기",1))+`<p>${S.vo?`음료가 나왔어요! 거스름돈은 <b>${S.vc}원</b>이에요.`:`지금 ${S.vs*100}원이에요. ${PRICE-S.vs*100}원 더 넣어야 해요.`}</p>`,
         scene:S=>{ const P3=[[-250,-130],[-50,-210],[-130,40]], B=[0,1,2].map(i=>node("v"+i,i*100+"원",...P3[i],S.vs===i&&!S.vo||S.vo&&i===0)), vm=part("logic3Vend","vend",230,40,{text:S.vs*100+"원",out:S.vo});
           return {B:[...B,vm],W:[arr(...P3[0],...P3[1],0),arr(...P3[1],...P3[2],0),{...arr(...P3[2],...P3[0],S.vo),tone:S.vo?"sun":"solid"}],L:[pill("a01",-150,-170,"+100",{tone:"mute"}),pill("a12",-90,-85,"+100",{tone:"mute"}),{...pill("a20",-190,-45,"+100: 음료",{tone:S.vo?"sun":"mute"}),dy:16},under(vm,S.vo?`거스름돈 ${S.vc}원`:"300원",{tone:S.vo?"sun":"mute"})]}; }},
        {n:"자물쇠",k:"직접 해보기",h:"1-2-3을 차례로 눌러야 열려요",
         b:`<p>자물쇠는 지금까지 <b>몇 개를 맞혔는지</b>만 기억해요. 맞는 번호면 다음 상태로, 틀리면 처음으로 돌아가요. 1이면 1을 맞힌 상태로 가요.</p>`,
         c:S=>ctl(`<div class="lb">번호 누르기</div><div class="picks">${[1,2,3].map(k=>`<button type="button" data-act="k${k}">${k}</button>`).join("")}</div>`+GAP+act("lclose","닫기",1))+`<p>${S.ls===3?"<b>열렸어요!</b> 1, 2, 3을 차례로 눌렀어요.":S.lh.length?`지금 <b>${LK[S.ls]}</b> 상태예요. ${S.ls?"다음 번호를 눌러요.":"처음부터 다시예요."}`:"번호를 눌러 보세요. 2-1-2-3은 열릴까요?"}</p>`,
         scene:S=>{ const xs=[-270,-90,90,270], B=LK.map((t,i)=>node("k"+i,t,xs[i],0,S.ls===i,i===3?{tone:S.ls===3?"acc":""}:{}));
           return {B:[...B,part("safe","lk",270,200,{icon:S.ls===3?"check":"lock",m:S.ls===3?"green":"steel",w:64,d:56,h:60})],W:[...[0,1,2].map(i=>arr(xs[i],0,xs[i+1],0,S.ls===i+1)),{p:[[90,48,2],[90,100,2],[-270,100,2],[-270,50,2]],tone:S.lh.length&&S.ls===0?"bad":"solid",arrow:1}],
             L:[...[1,2,3].map(k=>pill("kp"+k,xs[k-1]+90,0,String(k),{tone:"mute",dy:-26})),pill("back",0,100,"틀리면 처음으로",{tone:"mute"})]}; }},
        {n:"무어·밀리",k:"직접 해보기",h:"출력은 상태만 볼까, 입력도 볼까",
         b:`<p>열림 불을 <b>상태만 보고</b> 켜면(무어) 박자가 뛴 뒤에 켜져요. 상태와 <b>입력을 함께</b> 보면(밀리) 3을 누르는 순간 바로 켜져요.</p>`,
         c:S=>ctl(act("mtb","반 박자 넘기기")+playBtn("mtb","끝까지",420,1)+act("mtr","처음으로",1))+`<p>${S.mt<2?"12까지 맞힌 상태예요. 곧 3을 눌러요.":S.mt===2?"3을 누르자마자 밀리 출력이 켜졌어요. 무어는 아직 박자를 기다려요.":"박자가 뛰어 열림 상태가 됐어요. 이제 무어 출력이 켜져요."}</p>`,
         r:`밀리는 빠르지만 입력이 흔들리면 출력도 흔들려요. 무어는 한 박자 늦지만 박자에 맞춰 깔끔하게 바뀌어요.`,
         scene:S=>{ const k=S.mt+1, M=MT.slice(0,k);
           return join(wave([["박자",M.map(m=>m.c),"acc"],["3 누름",M.map(m=>m.k)],["무어",M.map(m=>+(m.st===3))],["밀리",M.map(m=>+(m.st===2&&m.k))]],{x0:-150,y0:-120,cw:34,rh:78,max:10,id:"mm"}),{B:[node("m2","12",-330,-200,S.mt<3,{w:76,d:76,h:S.mt<3?34:18,x:-368,y:-238}),node("m3","열림",-330,-50,S.mt>=3,{w:76,d:76,h:S.mt>=3?34:18,x:-368,y:-88})],W:[arr(-330,-200,-330,-50,S.mt===3)]}); }}
      ]};
    function coin(S,c){ if(S.vo){ S.vo=0; S.vc=0; } const t=S.vs*100+c; if(t>=PRICE){ S.vo=1; S.vc=t-PRICE; S.vs=0; S.vn++; } else S.vs=t/100; }
    function key(S,k){ S.lh.push(k); S.ls=lockNext(S.ls,k); }
  })();

  /* ═════════ RAM 많이 기억하는 칸 ═════════ */
  const RAM=(()=>{
    const unit=n=>n<10?2**n+"바이트":n<20?2**(n-10)+"KB":n<30?2**(n-20)+"MB":n<40?2**(n-30)+"GB":2**(n-40)+"TB";
    const W8=[1,8,16,32,64];
    // DRAM 칸 8개: 칸마다 새는 빠르기가 조금씩 달라요 (설명용)
    const LEAK=[140,230,170,290,200,150,260,185], PATN=0b10110101, TH=.5;
    // 남은 전기: LEAK ms마다 반으로 줄어요. 다시 채우면 64ms마다 가득 차요
    const charge=(i,t,ref)=>.5**((ref?t%64:t)/LEAK[i]);
    const MB=[1,8,64];
    const H=[
      S=>{ const ad=S.a1*2+S.a0; return [["주소",`${S.a1}${S.a0} = ${ad}번`,1],["켜진 줄",ad+"번 줄",0]]; },
      S=>[["주소 비트",S.ab+"개",0],["칸 수",S.ab>20?big(2**S.ab):num(2**S.ab),1],["1칸이 1바이트면",unit(S.ab),1]],
      S=>[["신호",["쉬기","읽기","쓰기"][S.op],1],["CPU 값",S.cv,0],["메모리",S.rm.join(" "),0]],
      S=>[["한 칸",S.ww+"비트",0],["칩 수",Math.max(1,S.ww/8)+"개",1],["전체",unit(10+Math.log2(S.ww)-3),1]],
      S=>{ const n=seq(8,i=>PATN>>(7-i)&1).filter((b,i)=>b&&charge(i,S.dt,S.rf)<TH).length; return [["지난 시간",S.dt+"ms",0],["잃은 1",n+"개",1]]; },
      S=>{ const bits=MB[S.mb]*8*2**20; return [["비트 수",big(bits)+"개",0],["SRAM 트랜지스터",big(bits*6)+"개",1],["DRAM",big(bits)+"개 + 그릇",1]]; },
      S=>[["주소",S.rd,0],["나온 값",bin(S.rom[S.rd],7),1]]
    ];
    const mem0=()=>[3,12,0,9];
    return {id:"ram",title:"많이 기억하는 칸",sub:"칸마다 번호를 붙이고, 번호로 골라 읽고 써요.",legend:SIM,key:"RAM 메모리 주소 디코더 워드 읽기 쓰기 DRAM SRAM 리프레시 ROM",
      init:()=>({step:0,a1:0,a0:1,ab:16,op:0,ad:1,cv:6,rm:mem0(),ww:8,dt:0,rf:0,mb:1,rd:7,rom:[...SEG],sg:0}),
      enter:S=>{ S.rm=mem0(); S.op=0; },
      acts:{
        rclk:S=>{ if(S.op===1) S.cv=S.rm[S.ad]; if(S.op===2){ const R=beat(regOf(4,S.rm[S.ad]),S.cv); S.rm=S.rm.map((x,i)=>i===S.ad?val(R):x); } },
        rreset:S=>{ S.rom=[...SEG]; }
      },
      changed:(S,k)=>{ if(k==="sg") S.rom=S.rom.map((m,i)=>i===S.rd?m^1<<S.sg:m); },
      goals:[["주소로 줄 하나 고르기",0],["주소 비트와 칸 수",1],["읽기와 쓰기 신호",2],["한 칸에 여러 비트",3],["새는 메모리 DRAM",4],["SRAM과 DRAM",5],["미리 새긴 표 ROM",6]],
      hud:S=>H[S.step](S),
      steps:[
        {n:"주소",k:"직접 해보기",h:"번호로 줄 하나만 열어요",
         b:`<p>메모리는 칸이 줄지어 있는 서랍장이에요. 줄마다 번호, 곧 <b>주소</b>가 있어요. 2장의 <b>디코더</b>가 주소를 받아 그 줄 하나만 켜요.</p>`,
         c:S=>ctl(sws("주소 비트",[["a1","A1",S.a1],["a0","A0",S.a0]]))+`<p>주소 ${S.a1}${S.a0}는 ${S.a1*2+S.a0}번이에요. 디코더 안에서 ${S.a1*2+S.a0}번 AND만 1이 돼서 그 줄만 열려요.</p>`,
         scene:S=>{ const ad=S.a1*2+S.a0, ys=[-165,-55,55,165], dec=seq(4,k=>and(k>>1?S.a1:not(S.a1),k&1?S.a0:not(S.a0))), B=[swBox("A1","A1",-330,-60,S.a1,["a1",1-S.a1]),swBox("A0","A0",-330,60,S.a0,["a0",1-S.a0]),{id:"dec",x:-215,y:-200,z:0,w:90,d:400,h:36,face:"디코더",fs:20,tone:"dark"}], W=[path(S.a1,[-302,-60],[-215,-60]),path(S.a0,[-302,60],[-215,60])];
           ys.forEach((y,r)=>{ B.push({id:"rw"+r,x:-60,y:y-24,z:0,w:60,d:48,h:dec[r]?20:10,top:r+"번",ts:18,tone:dec[r]?"sun":"dark"}); for(let i=3;i>=0;i--){ const v=S.rm[r]>>i&1; B.push({id:`m${r}_${i}`,x:20+(3-i)*68,y:y-24,z:0,w:60,d:48,h:dec[r]?20:10,top:String(v),ts:20,tone:v?(dec[r]?"sun":"acc"):""}); } W.push(path(dec[r],[-125,y],[-69,y])); });
           return {B,W:lit(W),L:[{...pill("rv",300,ys[ad],`읽은 값 ${S.rm[ad]}`,{tone:"sun"}),dy:0}]}; }},
        {n:"칸 수",k:"직접 해보기",h:"주소 비트 하나에 칸이 두 배",
         b:`<p>주소 비트가 n개면 번호는 <b>2<sup>n</sup>개</b>예요. 비트 하나만 늘어도 칸이 두 배가 돼요. 한 칸에 1바이트를 담는다고 보고 세어 봐요.</p>`,
         c:S=>ctl(range("주소 비트","ab",S.ab,1,32,1,S.ab+"개","1개","32개"))+`<p>2<sup>${S.ab}</sup> = <b>${num(2**S.ab)}칸</b>이에요. 한 칸이 1바이트면 <b>${unit(S.ab)}</b>예요.${S.ab===32?" 주소가 32비트인 컴퓨터가 메모리를 4GB까지만 쓸 수 있었던 까닭이에요.":""}</p>`,
         r:`여기서 1KB는 1,024바이트로 셌어요. 주소 비트가 64개면 쓸 수 있는 번호가 훨씬 많아져요.`,
         scene:S=>{ const n=S.ab, show=Math.min(n,6), c=2**show, cols=8, B=seq(n,i=>({id:"ab"+i,x:-300+i*19,y:-200,z:0,w:16,d:30,h:14,tone:"acc",delay:i*10})), G=seq(c,i=>({id:"cl"+i,x:-120+(i%cols)*36,y:-110+Math.floor(i/cols)*36,z:0,w:30,d:30,h:n>6?22:12,tone:n>6?"sun":"",delay:i*6}));
           return {B:[...B,...G],L:[{...pill("lab",-300+n*9.5,-200,`주소 ${n}비트`,{tone:"mute"}),dy:-28,z:14},{...pill("lc",30,180,n>6?`한 칸 = ${big(2**(n-6))}칸 묶음`:`${c}칸`,{tone:"sun"}),dy:30}],V:[[-320,-220,0],[320,200,0]]}; }},
        {n:"읽기·쓰기",k:"직접 해보기",h:"한 줄로 오가는 값",
         b:`<p>CPU와 메모리는 <b>같은 데이터 선</b>을 써요. <b>읽기</b>가 켜지면 메모리가 선에 값을 올리고, <b>쓰기</b>가 켜지면 선의 값을 메모리가 받아 적어요.</p>`,
         c:S=>ctl(picks("신호","op",["쉬기","읽기","쓰기"],S.op)+range("CPU 값","cv",S.cv,0,15,1,S.cv,"0","15")+act("rclk","박자 한 번"))+`<p>메모리 줄을 눌러 주소를 골라요. ${S.op===1?`박자가 뛰면 ${S.ad}번의 ${S.rm[S.ad]}이 CPU로 가요.`:S.op===2?`박자가 뛰면 CPU의 ${S.cv}가 ${S.ad}번에 적혀요.`:"아무 신호도 없으면 선은 비어 있어요."}</p>`,
         r:`읽기와 쓰기를 함께 켜면 양쪽이 선에 값을 올려 다퉈요. 그래서 둘 중 하나만 켜요.`,
         scene:S=>{ const cpu=part("chip","cpu",-260,0,{text:String(S.cv),fs:30,m:"sun"}), B=[cpu], L=[under(cpu,"CPU 레지스터")], ys=[-150,-50,50,150];
           ys.forEach((y,r)=>{ const on=r===S.ad; B.push({id:"ra"+r,x:60,y:y-24,z:0,w:56,d:48,h:on?18:8,top:r+"번",ts:18,tone:on?"sun":"dark",hit:["ad",r]}); for(let i=3;i>=0;i--){ const v=S.rm[r]>>i&1; B.push({id:`q${r}_${i}`,hit:["ad",r],x:130+(3-i)*52,y:y-24,z:0,w:46,d:48,h:on?18:8,top:String(v),ts:18,tone:v?(on?"sun":"acc"):""}); } });
           return {B,W:[{p:[[-205,0,2],[0,0,2],[0,ys[S.ad],2],[50,ys[S.ad],2]],tone:S.op?"sun":"road",flow:S.op?{...go2(1.4,"sun",3),rev:S.op===1?1:0}:null},{p:[[-230,60,2],[-230,230,2],[20,230,2]],tone:S.op===1?"sun":"solid"},{p:[[-290,60,2],[-290,260,2],[-80,260,2]],tone:S.op===2?"sun":"solid"}],
             L:[...L,pill("lr",20,230,"읽기",{tone:S.op===1?"sun":"mute"}),pill("lw",-80,260,"쓰기",{tone:S.op===2?"sun":"mute",dy:14}),{...pill("bus",-20,-70,S.op===1?"← 메모리 값":S.op===2?"CPU 값 →":"데이터 선",{tone:S.op?"sun":"mute"}),dy:-24}]}; }},
        {n:"워드",k:"직접 해보기",h:"한 번에 여러 비트를 꺼내요",
         b:`<p>주소 하나에 1비트만 있으면 숫자 하나 읽는 데 여러 번 걸려요. 그래서 한 칸에 여러 비트, 곧 <b>워드</b>를 담아요. 8비트짜리 칩 여러 개를 나란히 두고 같은 주소를 주면 돼요.</p>`,
         c:S=>ctl(pickN("한 칸의 비트","ww",W8,S.ww,"비트"))+`<p>주소가 10비트(1,024칸)면 전체는 1,024 × ${S.ww} = <b>${num(1024*S.ww)}비트</b>, ${num(128*S.ww)}바이트예요. ${S.ww>8?`8비트 칩 ${S.ww/8}개가 같은 주소로 함께 움직여요.`:""}</p>`,
         r:`컴퓨터의 메모리 막대도 칩 여러 개를 나란히 붙여 한 번에 64비트씩 주고받아요.`,
         scene:S=>{ const n=Math.max(1,S.ww/8), B=[part("pad","stick",0,0,{w:Math.max(200,n*96+40),d:150,h:8})], L=[];
           for(let i=0;i<n;i++){ const x=-(n-1)*48+i*96; B.push(part("chip","c"+i,x,-10,{z:8,w:80,d:80,h:24,text:S.ww<8?`×${S.ww}`:"×8",fs:18,m:"navy",delay:i*50})); }
           return {B,W:[{p:[[-(n-1)*48-60,90,10],[(n-1)*48+60,90,10]],tone:"acc"}],L:[pill("ad",0,90,"같은 주소",{tone:"mute",dy:30,z:10}),{...pill("ws",0,-60,`한 번에 ${S.ww}비트`,{tone:"sun"}),dy:-30,z:30}],V:[[-360,-100,0],[360,140,0]]}; }},
        {n:"DRAM",k:"직접 해보기",h:"새는 그릇에 담는 메모리",legend:EX,
         b:`<p><b>DRAM</b>은 한 비트를 아주 작은 그릇(축전기)에 담은 전기로 기억해요. 조금씩 새서 <b>다시 채워야</b> 해요.</p>`,
         c:S=>{ const lost=seq(8,i=>PATN>>(7-i)&1).filter((b,i)=>b&&charge(i,S.dt,S.rf)<TH).length; return ctl(range("지난 시간","dt",S.dt,0,320,16,S.dt+"ms","0","320ms")+picks("다시 채우기","rf",["안 함","64ms마다"],S.rf))+`<p>${lost?`반 넘게 새서 0으로 읽히는 1이 <b>${lost}개</b>예요.`:"아직 모든 1을 제대로 읽어요."} 줄이 8,192개면 64ms ÷ 8,192 ≈ <b>${num1(64000/8192)}µs</b>마다 한 줄씩 채워요.</p>`; },
         r:`보통 64ms 안에 모든 줄을 한 번씩 다시 채워요. 새는 빠르기는 온도에 따라 달라요.`,
         scene:S=>{ const B=[], L=[]; seq(8,i=>{ const b=PATN>>(7-i)&1, q=b?charge(i,S.dt,S.rf):0, x=-280+i*80; B.push(part("bucket","cap"+i,x,0,{w:60,d:60,h:90,n:Math.round(q*10),max:10})); L.push(pill("cv"+i,x,0,b?(q>=TH?"1":"0?"):"0",{tone:b?(q>=TH?"sun":"bad"):"mute",dy:62})); });
           return {B,L:[...L,pill("cap",0,-120,`넣은 값 ${bin(PATN,8)}`,{tone:"mute"})],V:[[-330,-150,0],[330,120,0]]}; }},
        {n:"SRAM",k:"직접 해보기",h:"빠른 SRAM, 싼 DRAM",
         b:`<p><b>SRAM</b>은 이 레슨 앞에서 만든 되먹임 고리로 기억해요. 한 비트에 트랜지스터가 보통 <b>6개</b> 들지만, 새지 않고 빨라요. DRAM은 트랜지스터 1개와 그릇 1개예요.</p>`,
         c:S=>{ const bits=MB[S.mb]*8*2**20; return ctl(picks("담을 크기","mb",MB.map(m=>m+"MB"),S.mb))+`<p>${MB[S.mb]}MB는 ${big(bits)}비트예요. SRAM이면 트랜지스터 <b>${big(bits*6)}개</b>, DRAM이면 <b>${big(bits)}개</b>와 그릇이에요. 같은 넓이에 DRAM이 훨씬 많이 담겨요.</p>`; },
         r:`그래서 CPU 가까이 두는 작고 빠른 메모리(캐시)는 SRAM, 큰 메인 메모리는 DRAM으로 만들어요. 캐시와 가상 메모리는 os 앱에서 다뤄요.`,
         scene:S=>{ const s=seq(6,i=>({id:"t"+i,x:-300+(i%3)*58,y:-60+Math.floor(i/3)*62,z:0,w:46,d:46,h:30,tone:"acc",delay:i*30})), d=[{id:"dt",x:120,y:-60,z:0,w:46,d:46,h:30,tone:"acc"}], cap=part("bucket","dc",200,-30,{w:56,d:56,h:70,n:7,max:10});
           return {B:[...s,...d,cap],L:[pill("ls",-240,30,"SRAM 1비트: 6개",{tone:"sun",dy:56}),pill("ld",170,30,"DRAM 1비트: 1개 + 그릇",{tone:"sun",dy:56})],V:[[-330,-120,0],[300,140,0]]}; }},
        {n:"ROM",k:"직접 해보기",h:"표를 미리 새겨 둔 메모리",
         b:`<p><b>ROM</b>은 만들 때 값을 새겨 두고 읽기만 해요. 주소에 0~9를 주면 숫자판 7칸을 켤 값이 나와요. 게이트 회로를 표 하나로 바꾼 셈이에요.</p>`,
         c:S=>ctl(`<div class="lb">${S.rd}번 줄의 칸 바꿔 새기기</div><div class="picks">${"abcdefg".split("").map((c,i)=>`<button type="button" data-set="sg" data-val="${i}" aria-pressed="${!!(S.rom[S.rd]>>i&1)}">${c}</button>`).join("")}</div>`+act("rreset","처음 표로",1))+`<p>왼쪽 숫자를 눌러 줄을 골라요. ${S.rom[S.rd]===SEG[S.rd]?`${S.rd}번 줄은 ${bin(SEG[S.rd],7)}이에요(g부터 a 순서).`:`${S.rd}번 줄을 바꿔 새겼어요.`}</p>`,
         r:`진짜 ROM은 공장에서 새겨요. 전기로 지우고 다시 쓰는 플래시 메모리도 같은 생각에서 나왔어요.`,
         scene:S=>{ const B=[], sg=part("logic3Seg","seg",230,-20,{text:"8",masks:[S.rom[S.rd]],w:110,d:44,h:150});
           for(let r=0;r<10;r++){ const on=r===S.rd, y=-200+r*42; B.push({id:"ra"+r,x:-330,y,z:0,w:40,d:34,h:on?16:6,top:String(r),ts:16,tone:on?"sun":"dark",hit:["rd",r]}); for(let i=6;i>=0;i--){ const v=S.rom[r]>>i&1; B.push({id:`ro${r}_${i}`,x:-280+(6-i)*38,y,z:0,w:32,d:34,h:on?16:6,tone:v?(on?"sun":"acc"):"",hit:on?["sg",i]:["rd",r]}); } }
           return {B:[...B,sg],L:[pill("hd",-280+3*38+16,-200,"g f e d c b a",{tone:"mute",dy:-34}),under(sg,`${S.rd}번 줄`,{tone:"sun"})]}; }}
      ]};
  })();

  return [CLOCK,COUNTER,FSM,RAM];
})();
