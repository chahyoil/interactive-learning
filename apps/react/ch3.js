"use strict";
/* ═════════ 3장 어디까지 가다 멈출까 ═════════
   KEEP["equilibrium"]에 단계를 잇고, KEQ, LECH, QK, BUFFER를 새로 써요. */

/* ───────── 새 부품 (react3로 시작) ───────── */
// 비커: ns=[입자 수…], cs=[색…], rs=[크기 배율…], lv=물 높이(0~1), lq=물 색, sol=흰 고체 덩이 수, lid=피스톤 높이(0~1)
{ const SL=Array.from({length:90},(_,i)=>{ const g=rng(i*7+11); return {u:g(),v:g(),a:g()*Math.PI*2,k:g()}; });
  ART.react3Flask=(w,d,h,o)=>{
    const q=v=>v.toFixed(1), r=Math.min(w,d)/2-3, cx=w/2, cy=d/2, gas=o.lid!==undefined, bodyH=h*(gas?.84:.9), top=gas?bodyH*o.lid:bodyH*(o.lv??.6);
    const lq=o.lq||["rgba(165,215,245,.55)","rgba(125,190,230,.55)","rgba(95,160,205,.55)"];
    let s=disc(cx,cy,0,r,"rgba(150,185,225,.35)");
    const sol=Math.min(12,o.sol||0), cs=Math.max(8,r*.27);
    s+=Array.from({length:sol},(_,i)=>{ const L=Math.floor(i/6), a=i*1.05+L*.5, k=L?.2:.5; return [cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k,1+L*cs]; }).sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]).map(([x,y,z])=>cube(x-cs/2,y-cs/2,z,cs,cs,cs,MAT.white)).join("");
    if(!gas&&top>2) s+=cyl(cx,cy,1,r-1,top,lq);
    const ns=o.ns||[], list=ns.flatMap((n,k)=>Array(Math.max(0,Math.round(n))).fill(k)).slice(0,SL.length), N=list.length;
    if(N){ const col=o.cs||["acc","sun","green","violet"], rz=o.rs||[1,1,1,1], rb=Math.max(3.6,r*.12), slots=SL.slice(0,N).map(t=>({...t})), zt=Math.max(rb*2+2,top-2);
      [...slots].sort((a,b)=>a.k-b.k).forEach((t,j)=>{ t.sp=list[j]; });
      s+=slots.map(t=>{ const br=rb*(rz[t.sp]||1), rr=(r-br-3)*Math.sqrt(t.u); return {x:cx+Math.cos(t.a)*rr,y:cy+Math.sin(t.a)*rr,z:br+1+t.v*Math.max(0,zt-br*2-2),br,sp:t.sp}; })
        .sort((a,b)=>a.x+a.y-b.x-b.y).map(t=>{ const m=MAT[col[t.sp]]||MAT.acc, [a,b]=P(t.x,t.y,t.z); return `<circle class="k" cx="${q(a)}" cy="${q(b)}" r="${q(t.br)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-t.br*.3)}" cy="${q(b-t.br*.3)}" r="${q(t.br*.4)}" style="fill:${m[0]}"/>`; }).join(""); }
    const [a,b]=P(cx,cy,0), rx=r*RX, ry=r*RY;
    s+=`<path d="M${q(a-rx)} ${q(b-bodyH)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-bodyH)}" style="fill:rgba(170,205,240,.16)"/><ellipse cx="${q(a)}" cy="${q(b-bodyH)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.14)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-bodyH*.82)}V${q(b-bodyH*.2)}" style="fill:none;stroke:rgba(255,255,255,.7);stroke-width:3.5"/>`;
    if(gas) s+=cyl(cx,cy,top,r-1,5,MAT.steel)+cube(cx-3,cy-3,top+5,6,6,Math.max(4,h-top-12),MAT.steel)+cube(cx-13,cy-13,h-7,26,26,7,MAT.navy);
    return s; };
  SIZE.react3Flask=[104,104,130]; }

// 시소: tl(-1~1) 양수면 왼쪽이 내려가요. ll, rl은 양쪽 추의 글자, lm, rm은 색
ART.react3Seesaw=(w,d,h,o)=>{
  const t=Math.max(-1,Math.min(1,o.tl||0)), th=t*.3, cx=w/2, L=w*.42, zp=h*.4, bt=6, y0=d*.15, y1=d*.85, ym=d/2, bw=w*.2, bh=h*.26;
  const lx=cx-Math.cos(th)*L, rx=cx+Math.cos(th)*L, lz=zp-Math.sin(th)*L, rz=zp+Math.sin(th)*L, [a,b]=P(cx,y1,zp);
  return cube(cx-w*.2,y0-3,0,w*.4,y1-y0+6,6,MAT.steel)+pg([[cx-18,ym,6],[cx+18,ym,6],[cx,ym,zp]],MAT.navy[1])
    +pg([[lx,y0,lz+bt],[rx,y0,rz+bt],[rx,y1,rz+bt],[lx,y1,lz+bt]],MAT.steel[0])+pg([[lx,y1,lz+bt],[rx,y1,rz+bt],[rx,y1,rz-bt],[lx,y1,lz-bt]],MAT.steel[1])+pg([[rx,y1,rz+bt],[rx,y0,rz+bt],[rx,y0,rz-bt],[rx,y1,rz-bt]],MAT.steel[2])
    +`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" style="fill:${MAT.navy[2]}"/>`
    +cube(lx-bw/2,y0+4,lz+bt,bw,y1-y0-8,bh,MAT[o.lm||"acc"])+cube(rx-bw/2,y0+4,rz+bt,bw,y1-y0-8,bh,MAT[o.rm||"sun"])
    +word(o.ll||"","F",lx,y1-4,lz+bt+bh*.5,o.fs||22,"#fff")+word(o.rl||"","F",rx,y1-4,rz+bt+bh*.5,o.fs||22,"#1c2940"); };
SIZE.react3Seesaw=[250,64,130];

const [KEQ,LECH,QK,BUFFER]=(()=>{
  /* ───────── 계산 도우미 ───────── */
  const SUP="⁻⁰¹²³⁴⁵⁶⁷⁸⁹", sup=s=>String(s).replace(/[-0-9]/g,c=>SUP["-0123456789".indexOf(c)]);
  const sci=(v,d=1)=>{ let e=Math.floor(Math.log10(v)), m=v/Math.pow(10,e); if(+m.toFixed(d)>=10){ m/=10; e++; } return `${m.toFixed(d)}×10${sup(e)}`; };
  const f1=v=>(+v.toFixed(1)?v:0).toFixed(1), f2=v=>(+v.toFixed(2)?v:0).toFixed(2), kfmt=v=>v>=1000?num(v):v>=10?String(Math.round(v*10)/10):v>=1?f1(v).replace(/\.0$/,""):String(Math.round(v*1e4)/1e4);
  const bis=(f,lo,hi)=>{ for(let i=0;i<90;i++){ const m=(lo+hi)/2; if(f(m)<0) lo=m; else hi=m; } return (lo+hi)/2; };
  // 반응 진행량 x: nu는 반응물 음수, 생성물 양수. n0는 처음 몰 수, V는 부피. 농도 곱 = K가 되는 x를 찾아요.
  const eqXi=(nu,n0,V,K)=>{ let lo=-Infinity, hi=Infinity; nu.forEach((v,i)=>{ if(v<0) hi=Math.min(hi,n0[i]/-v); else lo=Math.max(lo,-n0[i]/v); });
    if(!(hi-lo>1e-12)) return 0; const e=1e-10*(hi-lo); lo+=e; hi-=e;
    return bis(x=>nu.reduce((s,v,i)=>s+v*Math.log(Math.max(1e-300,(n0[i]+v*x)/V)),0)-Math.log(K),lo,hi); };
  const KA=Math.pow(10,-4.76), KW=1e-14;
  // 아세트산 계열 용액의 pH. tot: 아세트산 + 아세트산 이온 합(mol/L), na: 센 양이온, cl: 센 음이온
  const phOf=(tot,na,cl)=>bis(p=>{ const H=Math.pow(10,-p); return tot*KA/(KA+H)+cl+KW/H-H-na; },0,14);
  const phRGB=p=>{ const T=[[0,[225,60,50]],[3,[238,120,50]],[5,[243,196,60]],[7,[112,186,104]],[9,[70,150,205]],[11,[110,100,200]],[14,[120,60,160]]]; let i=0; while(i<T.length-2&&p>T[i+1][0]) i++; const [a,c]=T[i],[b,d]=T[i+1], u=Math.max(0,Math.min(1,(p-a)/(b-a))); return c.map((v,k)=>v+(d[k]-v)*u); };
  const phLq=p=>{ const c=phRGB(p), g=k=>c.map(v=>Math.round(Math.max(0,Math.min(255,v+k)))).join(","); return [`rgba(${g(25)},.62)`,`rgba(${g(0)},.62)`,`rgba(${g(-30)},.62)`]; };
  const phTone=p=>p<3?"bad":p<6?"sun":p<8?"green":p<11?"acc":"violet";
  // A ⇌ B 모의실험: 한 번에 A는 20%, B는 10%가 바뀌어요. 시작은 B nb개, A na개
  const sim=memo((nb,na,seed)=>{ const r=rng(seed); let s=Array.from({length:nb+na},(_,i)=>i<nb?1:0); const T=[s.slice()], B=[nb], f=[0], bk=[0];
    for(let t=1;t<=30;t++){ let ff=0, bb=0; s=s.map(v=>{ if(r()<(v?.1:.2)){ v?bb++:ff++; return 1-v; } return v; }); T.push(s.slice()); B.push(s.reduce((a,b)=>a+b,0)); f.push(ff); bk.push(bb); }
    return {T,B,f,bk,N:nb+na}; });
  const dsc=(id,cx,cy,w,h,tone)=>({id,x:cx-w/2,y:cy-w/2,z:0,w,d:w,h,tone,...CYL});
  const fl=(id,x,y,o)=>part("react3Flask",id,x,y,o), tgt=(x1,x2,z,tone="sun")=>({p:[[x1,0,z],[x2,0,z]],tone,over:1});

  /* ═════════ 기존 레슨에 이어 붙이기: 오고 가는 평형 ═════════ */
  { const START=[[0,60,41],[60,0,42],[30,30,43]], SN=["A만","B만","반반"], SPD=[.25,1,2], MF=(s,t)=>40*(1-Math.pow(1-.3*s,t));
    const t90=s=>{ let t=0; while(MF(s,t)<36) t++; return t; };
    more(KEEP["equilibrium"],{init:{eqS:0,eqT:12,eqV:1},goals:[["어느 쪽에서 출발해도 같은 곳",0],["평형에 닿는 시간",1]],steps:[
      {n:"같은 곳",k:"직접 해보기",h:"어디서 출발해도 같아요",legend:SIM,
       b:`<p>A만, B만, 반반 담은 세 병을 같은 규칙으로 흔들어요. 한 번에 A는 20%, B는 10%가 바뀌어요.</p>`,
       c:S=>{ const t=S.eqT, B=sim(...START[S.eqS]).B[t];
         return ctl(picks("어디서 출발할까요?","eqS",SN,S.eqS)+range("흔든 횟수","eqT",S.eqT,0,30,2,t+"번","처음","30번"))+`<p>${t}번 뒤 B는 <b>${B}개</b>예요. ${t>=8?"세 병 모두 40개 근처에서 오르내려요.":"아직 모이는 중이에요."}</p>`; },
       r:`평형은 출발점을 기억하지 못해요.`,
       hud:S=>{ const B=sim(...START[S.eqS]).B[S.eqT]; return [["지금 B",B+"개",1],["지금 A",60-B+"개",0]]; },
       scene:S=>{ const sm=sim(...START[S.eqS]), t=S.eqT, B=sm.B[t], f=fl("fl",-300,0,{ns:[60-B,B],lv:.7,w:112,d:112,h:130}), v=seq(16,i=>sm.B[i*2]), bars=chart(v,{x:-170,sp:28,w:22,d:40,unit:3,id:"e",lag:10,tone:i=>i===t/2?"sun":"acc"});
         return {B:[f,...bars],L:[above(f,`A ${60-B} · B ${B}`,{tone:"mute"}),above(bars[t/2],B+"개",{tone:"sun"}),{id:"tg",x:40,y:0,z:0,dy:50,text:"점선: B 40개",tone:"mute"}],W:[tgt(-185,265,120)]}; }},
      {n:"닿는 시간",k:"직접 해보기",h:"빠르기는 닿는 곳을 못 바꿔요",legend:"막대는 평균 B 개수를 계산한 값이에요.",
       b:`<p>두 방향을 똑같이 빠르게, 또는 느리게 해 봐요. 닿는 곳(K)과 닿는 시간 중 무엇이 달라질까요?</p>`,
       c:S=>ctl(picks("두 방향의 빠르기","eqV",["0.25배","보통","2배"],S.eqV))+`<p>B가 40개의 90%인 36개에 닿기까지 <b>${t90(SPD[S.eqV])}번</b> 걸려요. 닿는 곳은 B 40개로 같아요.</p>`,
       r:`촉매가 하는 일이에요. 닿는 시간만 줄이고 K는 그대로예요.`,
       hud:S=>[["90%에 닿는 시간",t90(SPD[S.eqV])+"번",1],["K","2",0]],
       scene:S=>{ const s=SPD[S.eqV], n=t90(s), v=seq(16,i=>MF(s,i*2)), bars=chart(v,{x:-170,sp:28,w:22,d:40,unit:3,id:"e",lag:10,tone:i=>v[i]>=36?"green":"acc"}), ck=part("clock","ck",-300,0,{w:110,d:110,h:130,t:Math.min(.99,n/30)}), i=Math.min(15,Math.ceil(n/2));
         return {B:[ck,...bars],L:[under(ck,`90%까지 ${n}번`,{tone:"sun"}),above(bars[i],"여기서 90%",{tone:"ok"}),{id:"tg",x:40,y:0,z:0,dy:50,text:"점선: B 40개",tone:"mute"}],W:[tgt(-185,265,120)]}; }}
    ]}); }

  /* ═════════ KEQ: 평형의 숫자 ═════════ */
  const KEQ=(()=>{
    const RX=[{eq:"N₂ + 3H₂ ⇌ 2NH₃",L:["N₂","H₂"],R:["NH₃"],ln:[2,6],rn:[4],k:"[NH₃]² ÷ ([N₂] × [H₂]³)",ex:"H₂는 계수가 3이라 세제곱이에요."},
      {eq:"H₂ + I₂ ⇌ 2HI",L:["H₂","I₂"],R:["HI"],ln:[2,2],rn:[4],k:"[HI]² ÷ ([H₂] × [I₂])",ex:"HI는 계수가 2라 제곱이에요."},
      {eq:"2NO₂ ⇌ N₂O₄",L:["NO₂"],R:["N₂O₄"],ln:[4],rn:[2],k:"[N₂O₄] ÷ [NO₂]²",ex:"NO₂는 반응물이라 아래에 가고, 계수 2가 제곱이에요."}];
    const KL=[1e-4,1e-3,1e-2,.1,1,10,100,1e3,1e4];
    const KX=50, hi=x=>4*x*x/((1-x)*(1-x));
    const EXP=[[1.0,1.0,.71],[2.0,.5,.35],[.5,2.0,1.4]], kOf=e=>e[2]*e[2]/(e[0]*e[1]*e[1]*e[1]);
    const A3=(c,K)=>eqXi([-1,-1,1],[c,c,0],1,K), C0=[.5,1,1.5,2,2.5,3,3.5,4], K5=[1,4,10];
    const FM=[["H₂ + I₂ ⇌ 2HI",1,"처음 식이에요. K는 50(예시 값)이에요."],["2HI ⇌ H₂ + I₂",-1,"거꾸로 쓰면 K는 1 ÷ 50이에요."],["2H₂ + 2I₂ ⇌ 4HI",2,"계수를 두 배로 하면 K는 제곱이에요."],["½H₂ + ½I₂ ⇌ HI",.5,"계수를 반으로 하면 K는 제곱근이에요."]];
    const kv=e=>Math.pow(KX,e), logh=v=>Math.max(4,(Math.log10(v)+2)*34);
    return {id:"keq",title:"평형의 숫자",sub:"농도를 곱하고 나눈 숫자 하나로, 평형이 어디쯤인지 말해요.",legend:EX,key:"평형 상수 K 농도 곱 처음 변화 평형 표 고체 물",
      init:()=>({step:0,kr:0,kl:6,kx:50,ke:0,kc:3,kk:1,kv:0,ks:5}),acts:{},
      goals:[["농도 곱으로 K 쓰기",0],["K가 크면 작으면",1],["처음-변화-평형 표",2],["식을 바꾸면 K도 바뀜",5],["고체와 물은 빠져요",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["반응",RX[S.kr].eq,0],["식","K = 생성물 ÷ 반응물",1]];
        if(s===1){ const f=KL[S.kl]/(1+KL[S.kl]); return [["K",kfmt(KL[S.kl]),1],["B 비율",pct(f),0]]; }
        if(s===2){ const x=S.kx/100; return [["x",f2(x)+" mol/L",0],["식의 값",kfmt(hi(x)),1]]; }
        if(s===3){ const e=EXP[S.ke]; return [["K",f2(kOf(e)),1]]; }
        if(s===4){ const c=C0[S.kc], x=A3(c,K5[S.kk]); return [["C",f2(x)+" mol/L",1],["A와 B",f2(c-x)+" mol/L",0]]; }
        if(s===5) return [["이 식의 K",kfmt(kv(FM[S.kv][1])),1]];
        return [["K 식","[CO₂]",1],["고체 덩이",S.ks+"개",0]]; },
      steps:[
        {n:"K 식",k:"직접 해보기",h:"농도를 곱해서 K를 써요",
         b:`<p>평형에서 <b>생성물 농도의 곱 ÷ 반응물 농도의 곱</b>은 온도가 같으면 일정해요. 이 수가 <b>평형 상수 K</b>예요.</p>`,
         c:S=>ctl(picks("반응","kr",RX.map(r=>r.eq),S.kr))+`<p><b>K = ${RX[S.kr].k}</b></p><p>대괄호는 mol/L 농도예요. ${RX[S.kr].ex}</p>`,
         hud:S=>[["반응",RX[S.kr].eq,0],["식","K = 생성물 ÷ 반응물",1]],legend:"계수의 2배만큼 입자를 그렸어요.",
         scene:S=>{ const x=RX[S.kr], a=fl("rl",-190,0,{ns:x.ln,cs:["acc","sun"],lv:.6,w:112,d:112,h:130}), b=fl("rr",190,0,{ns:x.rn,cs:["green"],lv:.6,w:112,d:112,h:130});
           return {B:[a,b],L:[above(a,"반응물",{tone:"mute"}),under(a,x.L.join(" + ")),above(b,"생성물",{tone:"mute"}),under(b,x.R.join(" + ")),{id:"kf",x:0,y:0,z:50,dy:-44,text:"K = 생성물 ÷ 반응물",tone:"sun"}],
             W:[{...link(a,b,{off:-14}),flow:go2(1.6,"sun",2)},{...link(a,b,{off:14}),flow:{...go2(1.9,"green",2),rev:1}}]}; }},
        {n:"K의 크기",k:"직접 해보기",h:"K가 크면 작으면 어떨까요?",
         b:`<p>A ⇌ B에서 K = [B] ÷ [A]예요. K가 크면 평형에서 B가 많고, 작으면 A가 많아요.</p>`,
         c:S=>{ const K=KL[S.kl], f=K/(1+K); return ctl(range("K의 크기","kl",S.kl,0,8,1,kfmt(K),"0.0001","10,000"))+`<p>K = <b>${kfmt(K)}</b>이면 B는 ${pct(f)}, A는 ${pct(1-f)}예요. ${K<=.01?"거의 안 변하고 멈춘 듯 보여요.":K>=100?"거의 끝까지 변해요.":"둘 다 눈에 띄게 남아요."}</p>`; },
         r:`K는 속도를 알려 주지 않아요.`,
         hud:S=>{ const f=KL[S.kl]/(1+KL[S.kl]); return [["K",kfmt(KL[S.kl]),1],["B 비율",pct(f),0]]; },
         scene:S=>{ const K=KL[S.kl], f=K/(1+K), nb=Math.round(40*f), a=fl("fl",-220,0,{ns:[40-nb,nb],lv:.7,w:112,d:112,h:130}), v=chart([1-f,f],{x:30,sp:120,w:64,d:64,unit:150,id:"k",tone:i=>i?"sun":"acc"});
           return {B:[a,...v],L:[above(a,`A ${40-nb} · B ${nb}`,{tone:"mute"}),under(a,"K = "+kfmt(K),{tone:"sun"}),above(v[0],"A "+pct(1-f),{tone:"mute"}),above(v[1],"B "+pct(f),{tone:"sun"})]}; }},
        {n:"표 채우기",k:"직접 해보기",h:"처음-변화-평형 표로 풀어요",legend:"K = 50은 설명을 위해 만든 예시 값이에요.",
         b:`<p>H₂ + I₂ ⇌ 2HI에 H₂, I₂를 1 mol/L씩 넣어요. H₂가 x만큼 줄면 HI는 2x만큼 늘어요. K는 50이에요.</p>`,
         c:S=>{ const x=S.kx/100, v=hi(x), ok=Math.abs(v-KX)<KX*.06; return ctl(range("줄어든 양 x","kx",S.kx,0,99,1,f2(x)+" mol/L","0","0.99"))+table(["","H₂","I₂","HI"],[["처음","1.00","1.00","0"],["변화","−"+f2(x),"−"+f2(x),"+"+f2(2*x)],["평형",f2(1-x),f2(1-x),f2(2*x)]])+`<p>(2x)² ÷ (1−x)² = <b>${kfmt(v)}</b>. ${ok?"50에 맞아요!":v<KX?"50보다 작아요. x를 키워요.":"50보다 커요. x를 줄여요."}</p>`; },
         hud:S=>{ const x=S.kx/100; return [["x",f2(x)+" mol/L",0],["식의 값",kfmt(hi(x)),1]]; },
         scene:S=>{ const x=S.kx/100, ini=[1,1,0], cur=[1-x,1-x,2*x], nm=["H₂","I₂","HI"], B=[], L=[]; nm.forEach((t,j)=>{ const cx=-170+j*170; B.push(part("bar","i"+j,cx-24,0,{w:36,d:44,h:Math.max(4,ini[j]*80),m:"steel"}),part("bar","c"+j,cx+24,0,{w:36,d:44,h:Math.max(4,cur[j]*80),m:j<2?"acc":"green"})); L.push({id:"n"+j,x:cx,y:0,z:0,dy:36,text:t,tone:"mute"},above(B.at(-1),f2(cur[j]),{tone:"sun"})); }); return {B,L}; }},
        {n:"K 구하기",k:"직접 해보기",h:"측정값을 넣어 K를 구해요",legend:"N₂ + 3H₂ ⇌ 2NH₃의 평형 농도(mol/L)예요. 숫자는 예시예요.",
         b:`<p>같은 온도에서 세 번 실험해 평형 농도를 쟀어요. 값은 달라도 K 식에 넣으면 어떻게 될까요?</p>`,
         c:S=>{ const [n,h,a]=EXP[S.ke]; return ctl(picks("실험","ke",["실험 1","실험 2","실험 3"],S.ke))+`<p>K = ${a}² ÷ (${n} × ${h}³) = <b>${f2(kOf(EXP[S.ke]))}</b></p><p>세 실험의 K는 ${EXP.map(e=>f2(kOf(e))).join(", ")}로 거의 같아요.</p>`; },
         r:`농도는 달라도 같은 온도에서는 K가 같아요. 온도가 바뀌면 K도 바뀌어요.`,
         hud:S=>[["K",f2(kOf(EXP[S.ke])),1],["실험",S.ke+1,0]],
         scene:S=>{ const e=EXP[S.ke], nm=["N₂","H₂","NH₃"], B=e.map((c,j)=>part("bar","c"+j,-230+j*130,0,{w:64,d:56,h:Math.max(4,c*70),m:["acc","sun","green"][j]})), m=part("monitor","mon",230,0,{w:130,d:60,h:112,text:"K = "+f2(kOf(e)),fs:24});
           return {B:[...B,m],L:[...B.map((b,j)=>above(b,`${nm[j]} ${e[j]}`,{tone:"mute"})),under(m,"계산한 K",{tone:"sun"})]}; }},
        {n:"평형 농도",k:"직접 해보기",h:"K를 알면 평형 농도가 나와요",
         b:`<p>A + B ⇌ C에서 A와 B를 같은 농도로 시작해요. C가 x만큼 생기면 K = x ÷ (처음 − x)²이에요. 이 식을 풀어요.</p>`,
         c:S=>{ const c=C0[S.kc], K=K5[S.kk], x=A3(c,K); return ctl(picks("K","kk",K5.map(k=>"K = "+k),S.kk)+range("처음 A와 B 농도","kc",S.kc,0,7,1,c+" mol/L","0.5","4"))+`<p>C는 x = <b>${f2(x)}</b>이 생기고 A와 B는 ${f2(c-x)}씩 남아요. 처음의 ${pct(x/c)}가 변했어요.</p>`; },
         hud:S=>{ const c=C0[S.kc], x=A3(c,K5[S.kk]); return [["C",f2(x)+" mol/L",1],["A와 B",f2(c-x)+" mol/L",0]]; },
         scene:S=>{ const c=C0[S.kc], x=A3(c,K5[S.kk]), a=fl("fl",-240,0,{ns:[(c-x)*6,(c-x)*6,x*6],lv:.7,w:112,d:112,h:130}), v=chart([c-x,c-x,x],{x:-20,sp:120,w:56,d:56,unit:45,id:"q",tone:i=>["acc","sun","green"][i]});
           return {B:[a,...v],L:[above(a,"점 6개 = 1 mol/L",{tone:"mute"}),under(a,"평형"),above(v[0],"A "+f2(c-x)),above(v[1],"B "+f2(c-x)),above(v[2],"C "+f2(x),{tone:"sun"})]}; }},
        {n:"식 뒤집기",k:"직접 해보기",h:"식을 바꾸면 K도 바뀌어요",legend:"막대는 10배마다 한 칸씩 높아지는 눈금이에요. K = 50은 예시예요.",
         b:`<p>같은 반응도 식을 어떻게 쓰느냐에 따라 K가 달라져요. H₂ + I₂ ⇌ 2HI의 K는 50이라고 해요.</p>`,
         c:S=>{ const [eq,e,why]=FM[S.kv]; return ctl(picks("식을 이렇게 써요","kv",["그대로","거꾸로","두 배","반으로"],S.kv))+`<p>${eq} → K = <b>${kfmt(kv(e))}</b></p><p>${why}</p>`; },
         hud:S=>[["식",FM[S.kv][0],0],["K",kfmt(kv(FM[S.kv][1])),1]],
         scene:S=>{ const B=FM.map((f,i)=>part("bar","b"+i,-195+i*130,0,{h:logh(kv(f[1])),m:i===S.kv?"sun":"steel",grow:1})); return {B,L:[...B.map((b,i)=>above(b,kfmt(kv(FM[i][1])),{tone:i===S.kv?"sun":"mute"})),...B.map((b,i)=>under(b,["그대로","거꾸로","두 배","반으로"][i]))]}; }},
        {n:"빠지는 것",k:"직접 해보기",h:"고체와 물은 식에서 빠져요",legend:"흰 덩이는 고체 CaCO₃, 초록 점은 기체 CO₂예요.",
         b:`<p>CaCO₃(고체)가 CaO(고체)와 CO₂(기체)로 나뉘어요. 순수한 고체는 농도가 변하지 않아서 K 식에 안 넣어요.</p>`,
         c:S=>ctl(range("남은 CaCO₃ 고체","ks",S.ks,0,8,1,S.ks+"덩이","없음","8덩이"))+`<p>K = <b>[CO₂]</b>만 남아요. ${S.ks?`고체가 ${S.ks}덩이든 CO₂ 농도는 같아요.`:"고체가 다 없어지면 평형이 아니에요."}</p>`,
         r:`묽은 용액에서 물도 양이 아주 많아 농도가 거의 안 변해서 K 식에서 빠져요.`,
         hud:S=>[["K 식","[CO₂]",1],["고체 덩이",S.ks+"개",0]],
         scene:S=>{ const f=fl("fl",-70,0,{ns:[S.ks?6:2],cs:["green"],sol:S.ks,lv:.55,lq:["rgba(255,255,255,.08)","rgba(255,255,255,.08)","rgba(255,255,255,.08)"],w:120,d:120,h:130}), m=part("monitor","mon",190,0,{w:130,d:60,h:112,text:S.ks?"K = [CO₂]":"평형 아님",fs:21,st:S.ks?"ok":"bad"});
           return {B:[f,m],L:[above(f,S.ks?"CO₂ 6개":"CO₂ 2개",{tone:S.ks?"ok":"bad"}),under(f,"닫힌 용기"),under(m,S.ks?"고체는 안 들어가요":"식이 안 맞아요",{tone:"sun"})],W:[{...link(f,m),flow:S.ks?go2(1.4,"green",2):null}]}; }}
      ]};
  })();

  /* ═════════ LECH: 밀면 되밀려요 ═════════ */
  const LECH=(()=>{
    const K1=4, c0=1, X0=eqXi([-1,-1,1],[c0,c0,0],1,K1), E0=[c0-X0,c0-X0,X0], WH=["A를 더 넣어요","C를 빼내요","C를 더 넣어요"], WP=["A를 더 넣으면","C를 빼내면","C를 더 넣으면"];
    const kick=S=>{ const a=.5*S.lq, n=[...E0]; let amt=a; if(S.lc===0) n[0]+=a; else if(S.lc===1){ amt=E0[2]*S.lq/7; n[2]-=amt; } else n[2]+=a; const x=eqXi([-1,-1,1],n,1,K1); return {n,x,amt,e:[n[0]-x,n[1]-x,n[2]+x]}; };
    const RXP=[{eq:"N₂ + 3H₂ ⇌ 2NH₃",nu:[-1,-3,2],n0:[1,3,0],K:.056,nm:["N₂","H₂","NH₃"],pi:2,nl:4,nr:2},{eq:"H₂ + I₂ ⇌ 2HI",nu:[-1,-1,2],n0:[1,1,0],K:50,nm:["H₂","I₂","HI"],pi:2,nl:2,nr:2},{eq:"N₂O₄ ⇌ 2NO₂",nu:[-1,2],n0:[1,0],K:.5,nm:["N₂O₄","NO₂"],pi:1,nl:1,nr:2}];
    const VO=[2,1,.5], amts=(rx,V)=>{ const x=eqXi(rx.nu,rx.n0,V,rx.K); return rx.n0.map((n,i)=>Math.max(0,n+rx.nu[i]*x)); };
    const KT=(S,T)=>Math.exp((S.lh?-1:1)*4811*(1/T-1/300)), fB=K=>K/(1+K);
    const bt=(S)=>{ const s=S.lk?3:1, tau=S.lu, B=40*(1-Math.exp(-.357*s*tau)); return {B,rf:.2*s*(60-B),rb:.1*s*B}; };
    const QS=[{r:0,t:"NH₃를 계속 빼내요",a:1,w:"줄어든 NH₃를 채우려고 정반응이 일어나요."},{r:0,t:"부피를 반으로 줄여요",a:1,w:"기체 분자 수가 4에서 2로 적은 쪽이 유리해요."},{r:0,t:"온도를 올려요",a:0,w:"정반응은 열을 내요. 열을 먹는 역반응 쪽이 유리해요."},{r:0,t:"촉매를 넣어요",a:2,w:"촉매는 두 방향을 똑같이 빠르게 해서 방향은 그대로예요."},{r:0,t:"N₂를 더 넣어요",a:1,w:"늘어난 N₂를 줄이려고 정반응이 일어나요."},{r:0,t:"부피는 그대로 두고 헬륨을 넣어요",a:2,w:"반응하는 기체의 농도가 안 바뀌어서 평형도 그대로예요."},{r:1,t:"온도를 낮춰요",a:0,w:"정반응은 열을 먹어요. 식으면 열을 내는 역반응이 유리해요."},{r:1,t:"부피를 두 배로 늘려요",a:1,w:"기체 분자 수가 1에서 2로 많은 쪽이 유리해요."}];
    const GR=[{eq:"N₂ + 3H₂ ⇌ 2NH₃ (열을 내요)",L:["N₂","H₂"],ln:[2,6],R:["NH₃"],rn:[4]},{eq:"N₂O₄ ⇌ 2NO₂ (열을 먹어요)",L:["N₂O₄"],ln:[4],R:["NO₂"],rn:[4]}];
    const DR=["왼쪽 ←","오른쪽 →","그대로"];
    const KT7=T=>.056*Math.exp(11066*(1/T-1/500)), yld=(K,V)=>2*eqXi(RXP[0].nu,RXP[0].n0,V,K);
    const KN=[["압력을 높여요",yld(.056,.5),"압력↑"],["온도를 높여요",yld(KT7(600),1),"온도↑"],["촉매를 넣어요",yld(.056,1),"촉매"]], Y0=yld(.056,1);
    const dirC=["평형이 왼쪽(←)으로 밀려요","평형이 오른쪽(→)으로 밀려요","평형이 안 밀려요"];
    const score=S=>S.gans.filter((a,i)=>a===QS[i].a).length;
    return {id:"lechatelier",title:"밀면 되밀려요",sub:"평형을 흔들면 그 흔들림을 줄이는 쪽으로 다시 맞춰져요.",legend:EX,key:"르샤틀리에 원리 농도 압력 온도 촉매 평형 이동",
      init:()=>({step:0,lc:0,lq:3,lr:0,lv:1,lh:0,lt:300,lk:0,lu:3,ld:1,ltm:10,gq:0,ga:-1,gans:Array(8).fill(-1),ly:0}),acts:{gnext:S=>{ S.gq=(S.gq+1)%8; }},
      changed:(S,k)=>{ if(k==="ga") S.gans[S.gq]=S.ga; },
      goals:[["농도를 바꾸면",0],["압력과 분자 수",1],["온도는 K를 바꿔요",2],["촉매는 방향을 못 바꿔요",3],["어느 쪽인지 고르기",5]],
      hud:S=>{ const s=S.step;
        if(s===0){ const k=kick(S); return [["C 처음",f2(E0[2]),0],["C 새 평형",f2(k.e[2]),1]]; }
        if(s===1){ const rx=RXP[S.lr], a=amts(rx,VO[S.lv]); return [["기체 분자",f1(a.reduce((x,y)=>x+y,0))+" mol",0],[rx.nm.at(-1)+" 양",f2(a.at(-1))+" mol",1]]; }
        if(s===2){ const K=KT(S,S.lt); return [["온도",S.lt+" K",0],["K",kfmt(K),1]]; }
        if(s===3){ const b=bt(S); return [["정반응 속도",f1(b.rf),1],["역반응 속도",f1(b.rb),0]]; }
        if(s===4){ const m=sim(40,20+10*S.ld,51+S.ld); return [["B ÷ A",f2(m.B[S.ltm]/(m.N-m.B[S.ltm])),1],["K","2",0]]; }
        if(s===5) return [["문제",S.gq+1+" / 8",0],["맞힌 수",score(S)+"개",1]];
        return [["처음 NH₃",f2(Y0)+" mol",0],["고른 뒤",f2(KN[S.ly][1])+" mol",1]]; },
      steps:[
        {n:"농도",k:"직접 해보기",h:"더 넣거나 빼면?",legend:"왼쪽부터 처음 평형, 흔든 직후, 새 평형이에요. 새 평형에서도 K = 4예요.",
         b:`<p>A + B ⇌ C가 평형일 때 한 물질을 갑자기 바꿔요. 평형은 그 변화를 줄이는 쪽으로 밀려요.</p>`,
         c:S=>{ const k=kick(S), up=k.x>0; return ctl(picks("무엇을 바꿀까요?","lc",WH,S.lc)+range("얼마나","lq",S.lq,1,6,1,f2(k.amt)+" mol/L","조금","많이"))+`<p>${WP[S.lc]} 평형이 <b>${up?"오른쪽 →":"왼쪽 ←"}</b>으로 밀려요. C는 ${f2(E0[2])}에서 <b>${f2(k.e[2])}</b>가 돼요.</p>`; },
         hud:S=>{ const k=kick(S); return [["C 처음",f2(E0[2]),0],["C 새 평형",f2(k.e[2]),1]]; },
         scene:S=>{ const k=kick(S), B=[], L=[]; ["A","B","C"].forEach((t,j)=>{ const cx=-170+j*170, v=[E0[j],k.n[j],k.e[j]]; v.forEach((c,m)=>B.push(part("bar",`b${j}${m}`,cx+(m-1)*40,0,{w:30,d:40,h:Math.max(4,c*55),m:["steel","sun","acc"][m]}))); L.push({id:"n"+j,x:cx,y:0,z:0,dy:36,text:t,tone:"mute"},above(B.at(-1),f2(v[2]),{tone:"sun"})); }); return {B,L}; }},
        {n:"압력",k:"직접 해보기",h:"분자 수를 세요",legend:"점 8개 = 1 mol이에요. K는 설명을 위해 만든 예시 값이에요.",
         b:`<p>부피를 줄이면 압력이 올라요. 압력이 올라가면 평형은 기체 분자 수가 <b>적은 쪽</b>으로 밀려요.</p>`,
         c:S=>{ const rx=RXP[S.lr], a=amts(rx,VO[S.lv]), b=amts(rx,1), p=a.at(-1), p1=b.at(-1), nm=rx.nm.at(-1); return ctl(picks("반응","lr",RXP.map(r=>r.eq),S.lr)+picks("부피","lv",["부피 ×2","그대로","부피 ×½"],S.lv))+`<p>기체 분자 수는 ${rx.nl}개 → ${rx.nr}개예요. ${rx.nl===rx.nr?`분자 수가 같아서 ${nm}는 ${f2(p)} mol 그대로예요.`:S.lv===1?`지금이 기준이에요. ${nm}는 ${f2(p)} mol이에요.`:`${nm}가 ${f2(p1)} → <b>${f2(p)} mol</b>로 ${p>p1?"늘어요":"줄어요"}.`}</p>`; },
         hud:S=>{ const rx=RXP[S.lr], a=amts(rx,VO[S.lv]); return [["기체 분자",f2(a.reduce((x,y)=>x+y,0))+" mol",0],[rx.nm.at(-1)+" 양",f2(a.at(-1))+" mol",1]]; },
         scene:S=>{ const rx=RXP[S.lr], a=amts(rx,VO[S.lv]), V=VO[S.lv], f=fl("fl",-110,0,{ns:a.map(v=>v*8),cs:a.length===2?["acc","green"]:["acc","sun","green"],lid:.2+.35*V,w:112,d:112,h:150}), m=part("monitor","mon",170,0,{w:130,d:60,h:112,text:"압력 ×"+f1(1/V).replace(/\.0$/,""),fs:22,st:V<1?"bad":"ok"});
           return {B:[f,m],L:[above(f,`기체 ${f1(a.reduce((x,y)=>x+y,0))} mol`,{tone:"mute",dy:-56}),under(f,rx.nm.at(-1)+" "+f2(a.at(-1))+" mol",{tone:"sun"}),under(m,"기준의 몇 배",{tone:"mute"})],V:[[-110,0,170]]}; }},
        {n:"온도",k:"직접 해보기",h:"온도는 K 자체를 바꿔요",legend:"A ⇌ B의 반응열은 ±40 kJ, 300 K에서 K = 1로 잡은 예시예요.",
         b:`<p>온도를 바꾸면 평형이 밀리는 게 아니라 <b>K 값이 바뀌어요</b>. 열을 내는 반응은 뜨거워지면 K가 작아져요.</p>`,
         c:S=>{ const K=KT(S,S.lt); return ctl(picks("반응","lh",["열을 내요","열을 먹어요"],S.lh)+range("온도","lt",S.lt,280,360,10,S.lt+" K","차갑게","뜨겁게"))+`<p>${S.lt} K에서 K = <b>${kfmt(+K.toPrecision(2))}</b>, B는 <b>${pct(fB(K))}</b>예요. 300 K에서는 K = 1, B는 50%예요.</p>`; },
         hud:S=>{ const K=KT(S,S.lt); return [["온도",S.lt+" K",0],["K",kfmt(+K.toPrecision(2)),1]]; },
         scene:S=>{ const K=KT(S,S.lt), f=fB(K), nb=Math.round(40*f), a=fl("fl",-190,0,{ns:[40-nb,nb],lv:.7,lq:phLq(S.lt>=330?3:S.lt<=290?9:6),w:112,d:112,h:130}), t=part("bar","th",20,0,{w:36,d:36,h:(S.lt-240)*1.5,m:S.lt>320?"bad":S.lt<300?"acc":"sun"}), b=part("bar","by",150,0,{w:36,d:36,h:Math.max(4,f*180),m:"green"});
           return {B:[a,t,b],L:[above(a,`A ${40-nb} · B ${nb}`,{tone:"mute"}),under(a,S.lh?"열을 먹는 반응":"열을 내는 반응"),above(t,S.lt+" K",{tone:"sun"}),above(b,"B "+pct(f),{tone:"ok"}),under(t,"온도"),under(b,"B 비율")]}; }},
        {n:"촉매",k:"직접 해보기",h:"촉매는 방향을 못 바꿔요",legend:"계산한 평균값이에요. 숫자는 예시예요.",
         b:`<p>촉매는 정반응과 역반응을 똑같이 빠르게 해요. 평형에서 B의 양이 바뀔까요?</p>`,
         c:S=>{ const o=bt(S), eq=Math.abs(o.rf-o.rb)<=.25; return ctl(picks("촉매","lk",["없이","넣어서"],S.lk)+range("지난 시간","lu",S.lu,0,8,.5,S.lu+"","처음","8"))+`<p>B는 <b>${f1(o.B)}개</b>, 정반응 ${f1(o.rf)}, 역반응 ${f1(o.rb)}이에요. ${eq?"두 속도가 같아졌고 B는 40개쯤이에요.":"아직 B가 40개에 못 닿았어요."}</p>`; },
         r:`촉매는 닿는 시간만 줄여요. 얻는 양은 그대로예요.`,
         hud:S=>{ const o=bt(S); return [["정반응 속도",f1(o.rf),1],["역반응 속도",f1(o.rb),0]]; },
         scene:S=>{ const o=bt(S), nb=Math.round(o.B), a=fl("fl",-190,0,{ns:[60-nb,nb],lv:.7,w:112,d:112,h:130}), v=chart([o.rf,o.rb],{x:20,sp:130,w:60,d:60,unit:5,id:"r",tone:i=>i?"acc":"sun"});
           return {B:[a,...v],L:[above(a,`A ${60-nb} · B ${nb}`,{tone:"mute"}),under(a,S.lk?"촉매 있음":"촉매 없음",{tone:S.lk?"sun":"mute"}),above(v[0],"정반응 "+f1(o.rf),{tone:"sun"}),above(v[1],"역반응 "+f1(o.rb),{tone:"mute"})]}; }},
        {n:"상자 속",k:"직접 해보기",h:"입자로 직접 확인해요",legend:"키 큰 노란 입자가 B, 낮은 입자가 A예요. "+SIM,
         b:`<p>평형인 상자(A 20개, B 40개)에 A를 더 넣고 흔들어요. 한 번에 A는 20%, B는 10%가 바뀌어요.</p>`,
         c:S=>{ const m=sim(40,20+10*S.ld,51+S.ld), t=S.ltm, B=m.B[t], A=m.N-B; return ctl(picks("더 넣는 A","ld",["0개","10개","20개","30개"],S.ld)+range("흔든 횟수","ltm",S.ltm,0,30,2,t+"번","처음","30번"))+`<p>A ${A}개, B ${B}개, B ÷ A = <b>${f2(B/A)}</b>. ${t>=14?"K = 2 근처로 돌아왔어요.":"아직 흔들리는 중이에요."}</p>`; },
         r:`A를 넣어도 B ÷ A는 K = 2 근처로 돌아와요.`,
         hud:S=>{ const m=sim(40,20+10*S.ld,51+S.ld), B=m.B[S.ltm]; return [["B ÷ A",f2(B/(m.N-B)),1],["K","2",0]]; },
         scene:S=>{ const m=sim(40,20+10*S.ld,51+S.ld), st=m.T[S.ltm], B=m.B[S.ltm], A=m.N-B, ps=st.map((v,i)=>dsc("m"+i,-80+(i%10-4.5)*34,(Math.floor(i/10)-4)*34,26,v?17:9,v?"sun":"acc")), bars=[part("bar","ba",260,-60,{w:44,d:44,h:Math.max(4,A*1.6),m:"acc"}),part("bar","bb",260,60,{w:44,d:44,h:Math.max(4,B*1.6),m:"sun"})];
           return {B:[...ps,...bars],L:[above(bars[0],"A "+A,{tone:"mute"}),above(bars[1],"B "+B,{tone:"sun"})]}; }},
        {n:"고르기",k:"직접 해보기",h:"어느 쪽으로 밀릴까요?",
         b:`<p>상황이 바뀔 때 평형이 어느 쪽으로 밀릴지 맞혀 봐요. 문제는 8개예요.</p>`,
         c:S=>{ const q=QS[S.gq], a=S.gans[S.gq], done=a>=0; return `<p><b>${GR[q.r].eq}</b><br>${q.t}</p>`+ctl(picks("어느 쪽으로 갈까요?","ga",DR,a)+GAP+act("gnext","다음 문제 →"))+(done?`<p>${a===q.a?"맞아요!":`아쉬워요. 정답은 <b>${DR[q.a]}</b>.`} ${q.w}</p>`:`<p>고르면 해설이 나와요.</p>`); },
         hud:S=>[["문제",S.gq+1+" / 8",0],["맞힌 수",score(S)+"개",1]],
         scene:S=>{ const q=QS[S.gq], g=GR[q.r], a=S.gans[S.gq], done=a>=0, ok=a===q.a, l=fl("gl",-190,0,{ns:g.ln,cs:["acc","sun"],lv:.6,w:112,d:112,h:130}), r=fl("gr",190,0,{ns:g.rn,cs:["green"],lv:.6,w:112,d:112,h:130}), tn=ok?"green":"bad";
           return {B:[l,r],L:[above(l,"반응물 쪽",{tone:"mute"}),under(l,g.L.join(" + ")),above(r,"생성물 쪽",{tone:"mute"}),under(r,g.R.join(" + ")),...(done&&q.a===2?[{id:"nc",x:0,y:0,z:30,dy:-10,text:"변화 없음",tone:"sun"}]:[])],
             W:[done&&q.a<2?{...link(l,r),flow:{...go2(1.3,tn,3),rev:q.a?0:1}}:{...link(l,r),tone:"mute"}]}; }},
        {n:"공장",k:"직접 해보기",h:"큰 공장도 같아요",legend:"K와 온도 값은 설명을 위해 만든 예시예요.",
         b:`<p>암모니아 공장은 압력, 온도, 촉매를 함께 골라요. 큰 공장 이야기는 chemplant 앱에서 이어져요.</p>`,
         c:S=>{ const k=KN[S.ly]; return ctl(picks("공장의 선택","ly",KN.map(x=>x[0]),S.ly))+`<p>평형에서 NH₃가 <b>${f2(Y0)} → ${f2(k[1])} mol</b>이에요. ${k[1]>Y0+.005?"더 얻어요":k[1]<Y0-.005?"덜 얻어요":"얻는 양은 같아요"}. 반응 속도는 <b>빨라져요</b>.</p>`; },
         r:`그래서 압력은 높게 하고, 만든 NH₃는 식혀서 액체로 빼내요.`,
         hud:S=>[["처음 NH₃",f2(Y0)+" mol",0],["고른 뒤",f2(KN[S.ly][1])+" mol",1]],
         scene:S=>{ const k=KN[S.ly], t=part("tower","fa",-260,0,{w:100,d:90,h:140,icon:"gear"}), a=part("bar","b0",-60,0,{w:64,d:56,h:Math.max(4,Y0*200),m:"steel"}), b=part("bar","b1",150,0,{w:64,d:56,h:Math.max(4,k[1]*200),m:k[1]>Y0+.005?"green":k[1]<Y0-.005?"bad":"sun"});
           return {B:[t,a,b],L:[above(t,"큰 공장",{tone:"mute"}),above(a,"처음 "+f2(Y0),{tone:"mute"}),above(b,k[2]+" "+f2(k[1]),{tone:"sun",dy:-52}),under(a,"NH₃ mol"),under(b,"고른 뒤")]}; }}
      ]};
  })();

  /* ═════════ QK: 지금 어디쯤인가 ═════════ */
  const QK=(()=>{
    const K0=4, BO=[[1,1,2],[.5,1,2],[.5,.5,2],[2,1,.5]], QL=[.25,.5,1,2,4,8,16,32];
    const qv=([a,b,c])=>c/(a*b), cmp=(q,k)=>Math.abs(q-k)<1e-9?0:q<k?1:-1;
    const GQ=[{k:4,n:[1,1,2]},{k:4,n:[.5,.5,2]},{k:4,n:[.5,1,2]},{k:1,n:[1,2,1]},{k:10,n:[.5,.5,3]},{k:10,n:[1,1,10]}], GA=["정반응 →","역반응 ←","이미 평형"];
    const ans=q=>{ const c=cmp(qv(q.n),q.k); return c===1?0:c===-1?1:2; };
    const KSP=1.8e-10, CI=[1e-6,1e-5,1e-4,1e-3,1e-2], CC=[0,1e-4,1e-3,1e-2,.1], solu=c=>(-c+Math.sqrt(c*c+4*KSP))/2;
    const CF=["10⁻⁶","10⁻⁵","10⁻⁴","10⁻³","10⁻²"];
    const MIX=S=>{ const a=S.qa*.25, c=S.qc*.25; if(a===0&&c===0) return {a,c,q:null,x:0,e:[0,0,0]}; const x=eqXi([-1,-1,1],[a,a,c],1,K0); return {a,c,q:a?c/(a*a):Infinity,x,e:[a-x,a-x,c+x]}; };
    const qt=()=>sim(40,20,31);
    return {id:"qvsk",title:"지금 어디쯤인가",sub:"Q를 재서 K와 견주면, 반응이 어느 쪽으로 갈지 미리 알 수 있어요.",legend:EX,key:"반응 지수 Q K 견주기 용해도곱 Ksp 침전 공통 이온 효과",
      init:()=>({step:0,qs:0,qi:4,gq:0,gans:Array(6).fill(-1),ga:-1,qa:4,qc:2,qg:2,ql:3,qm:0,qt:9}),acts:{gnext:S=>{ S.gq=(S.gq+1)%6; }},
      changed:(S,k)=>{ if(k==="ga") S.gans[S.gq]=S.ga; },
      goals:[["지금 비율 Q 구하기",0],["Q와 K 견주기",1],["어느 쪽으로 흐를까",2],["침전이 생길까",4],["같은 이온이 있으면",5],["평형은 멈춘 게 아니에요",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const q=qv(BO[S.qs]); return [["Q",f2(q),1],["K",K0,0]]; }
        if(s===1) return [["Q",QL[S.qi],1],["K",K0,0]];
        if(s===2) return [["문제",S.gq+1+" / 6",0],["맞힌 수",S.gans.filter((a,i)=>a===ans(GQ[i])).length+"개",1]];
        if(s===3){ const m=MIX(S); return [["섞은 직후 Q",m.q===null?"-":m.q===Infinity?"아주 커요":f2(m.q),1],["K",K0,0]]; }
        if(s===4){ const q=CI[S.qg]/2*CI[S.ql]/2; return [["Q",sci(q),1],["Ksp","1.8×10⁻¹⁰",0]]; }
        if(s===5) return [["녹는 양",sci(solu(CC[S.qm]))+" mol/L",1]];
        const m=qt(S), B=m.B[S.qt]; return [["Q",f2(B/(m.N-B)),1],["K","2",0]]; },
      steps:[
        {n:"Q 구하기",k:"직접 해보기",h:"지금 비율을 재요",
         b:`<p>평형이 아닐 때도 같은 식에 지금 농도를 넣어요. 이 값이 <b>반응 지수 Q</b>예요. A + B ⇌ C의 K는 4예요.</p>`,
         c:S=>{ const [a,b,c]=BO[S.qs], q=qv(BO[S.qs]); return ctl(picks("병 고르기","qs",["병 1","병 2","병 3","병 4"],S.qs))+`<p>Q = ${c} ÷ (${a} × ${b}) = <b>${f2(q)}</b></p><p>K는 4예요. Q가 ${q<K0?"더 작아요":q>K0?"더 커요":"같아요"}.</p>`; },
         r:`Q는 아무 때나 잴 수 있고, 평형일 때만 K와 같아요.`,
         hud:S=>[["Q",f2(qv(BO[S.qs])),1],["K",K0,0]],
         scene:S=>{ const [a,b,c]=BO[S.qs], f=fl("fl",-140,0,{ns:[a*8,b*8,c*8],lv:.7,w:112,d:112,h:130}), m=part("monitor","mon",150,0,{w:130,d:60,h:112,text:"Q = "+f2(qv(BO[S.qs])),fs:24});
           return {B:[f,m],L:[above(f,`A ${a} · B ${b} · C ${c}`,{tone:"mute"}),under(f,"점 8개 = 1 mol/L"),under(m,"K = 4와 견줘요",{tone:"sun"})]}; }},
        {n:"Q와 K",k:"직접 해보기",h:"Q와 K를 견줘요",
         b:`<p>Q가 K보다 작으면 생성물이 모자라 정반응이, 크면 넘쳐서 역반응이 일어나요.</p>`,
         c:S=>{ const q=QL[S.qi], c=cmp(q,K0); return ctl(range("Q 값","qi",S.qi,0,7,1,String(q),"0.25","32"))+`<p>Q = ${q}, K = 4. ${c===1?"Q가 작아요. 정반응 →이 일어나요.":c===-1?"Q가 커요. 역반응 ←이 일어나요.":"Q가 K와 같아요. 평형이에요."}</p>`; },
         r:`Q가 K와 같아지면 멈춘 것처럼 보여요.`,
         hud:S=>[["Q",QL[S.qi],1],["K",K0,0]],
         scene:S=>{ const q=QL[S.qi], c=cmp(q,K0), s=part("react3Seesaw","ss",0,0,{tl:Math.max(-1,Math.min(1,Math.log2(q/K0)/3)),ll:"Q",rl:"K",lm:"acc",rm:"sun"});
           return {B:[s],L:[above(s,`Q ${q} · K 4`,{tone:"mute",dy:-40}),under(s,c===1?"정반응 →":c===-1?"역반응 ←":"평형",{tone:c?"sun":"ok"})],W:c?[{p:c===1?[[-80,110,2],[80,110,2]]:[[80,110,2],[-80,110,2]],tone:"sun thick",arrow:1}]:[]}; }},
        {n:"맞히기",k:"직접 해보기",h:"어느 쪽으로 흐를까요?",
         b:`<p>농도를 보고 Q를 구해서 K와 견줘 봐요. 정반응, 역반응, 평형 중 하나를 골라요.</p>`,
         c:S=>{ const q=GQ[S.gq], a=S.gans[S.gq], [x,y,z]=q.n, Q=qv(q.n); return `<p>K = ${q.k} · A ${x} · B ${y} · C ${z}</p>`+ctl(picks("어느 쪽일까요?","ga",GA,a)+GAP+act("gnext","다음 문제 →"))+(a>=0?`<p>Q = ${z} ÷ (${x} × ${y}) = <b>${f2(Q)}</b>. ${a===ans(q)?"맞아요!":`정답은 <b>${GA[ans(q)]}</b>.`}</p>`:`<p>Q를 먼저 계산해 봐요.</p>`); },
         hud:S=>[["문제",S.gq+1+" / 6",0],["맞힌 수",S.gans.filter((a,i)=>a===ans(GQ[i])).length+"개",1]],
         scene:S=>{ const q=GQ[S.gq], a=S.gans[S.gq], [x,y,z]=q.n, c=cmp(qv(q.n),q.k), f=fl("fl",-170,0,{ns:[x*8,y*8,z*8],lv:.7,w:112,d:112,h:130}), s=part("react3Seesaw","ss",150,0,{tl:a>=0?Math.max(-1,Math.min(1,Math.log2(qv(q.n)/q.k)/3)):0,ll:"Q",rl:"K"});
           return {B:[f,s],L:[above(f,`K = ${q.k}`,{tone:"sun"}),under(f,"점 8개 = 1 mol/L"),under(s,a>=0?GA[ans(q)]:"?",{tone:a>=0?"ok":"mute"})]}; }},
        {n:"섞기",k:"직접 해보기",h:"섞고 나서 어디로 갈까요?",legend:"점 6개 = 1 mol/L예요. K = 4예요.",
         b:`<p>A, B가 든 용액과 C가 든 용액을 같은 부피로 섞어요. 농도는 반이 돼요. K는 4예요.</p>`,
         c:S=>{ const m=MIX(S); return ctl(range("용액 1의 A, B 농도","qa",S.qa,0,8,1,f1(S.qa*.5)+" mol/L","없음","4")+range("용액 2의 C 농도","qc",S.qc,0,8,1,f1(S.qc*.5)+" mol/L","없음","4"))+(m.q===null?`<p>아무것도 없어서 일어나는 일이 없어요.</p>`:`<p>섞은 직후 Q는 <b>${m.q===Infinity?"아주 커요":f2(m.q)}</b>. ${m.x>1e-9?"정반응 →":m.x<-1e-9?"역반응 ←":"평형"}으로 가서 C는 <b>${f2(m.e[2])}</b>가 돼요.</p>`); },
         hud:S=>{ const m=MIX(S); return [["섞은 직후 Q",m.q===null?"-":m.q===Infinity?"아주 커요":f2(m.q),1],["새 평형 C",f2(m.e[2])+" mol/L",0]]; },
         scene:S=>{ const m=MIX(S), s1=fl("s1",-250,-100,{ns:[S.qa*3,S.qa*3],cs:["acc","sun"],lv:.6,w:84,d:84,h:100}), s2=fl("s2",-250,100,{ns:[S.qc*3],cs:["green"],lv:.6,w:84,d:84,h:100}), big=fl("bg",60,0,{ns:[m.e[0]*6,m.e[1]*6,m.e[2]*6],lv:.7,w:112,d:112,h:130});
           return {B:[s1,s2,big],L:[above(s1,"용액 1 (A, B)",{tone:"mute"}),above(s2,"용액 2 (C)",{tone:"mute"}),above(big,"섞은 뒤 평형",{tone:"sun"}),under(big,`C ${f2(m.e[2])} mol/L`)],W:[{...link(s1,big),flow:S.qa?go2(1.5,"sun",2):null},{...link(s2,big),flow:S.qc?go2(1.5,"green",2):null}]}; }},
        {n:"침전",k:"직접 해보기",h:"고체가 생길까요?",legend:"염화은의 Ksp는 25 °C에서 약 1.8×10⁻¹⁰로 잡았어요. 점의 수는 농도 눈금이에요.",
         b:`<p>AgNO₃와 NaCl 용액을 같은 부피로 섞어요. Ag⁺와 Cl⁻ 농도의 곱 Q가 Ksp보다 크면 AgCl이 가라앉아요.</p>`,
         c:S=>{ const q=CI[S.qg]/2*CI[S.ql]/2, p=q>KSP; return ctl(range("Ag⁺ 농도(섞기 전)","qg",S.qg,0,4,1,CF[S.qg]+" mol/L","묽게","진하게")+range("Cl⁻ 농도(섞기 전)","ql",S.ql,0,4,1,CF[S.ql]+" mol/L","묽게","진하게"))+`<p>섞은 뒤 Q = ${sci(q)}, Ksp = 1.8×10⁻¹⁰. <b>${p?"침전이 생겨요":"녹은 채로 있어요"}</b>.</p>`; },
         r:`Ksp는 녹는 정도를 나타내는 K예요.`,
         hud:S=>{ const q=CI[S.qg]/2*CI[S.ql]/2; return [["Q",sci(q),1],["Ksp","1.8×10⁻¹⁰",0]]; },
         scene:S=>{ const q=CI[S.qg]/2*CI[S.ql]/2, p=q>KSP, a=fl("a",-270,-100,{ns:[S.qg+1],cs:["acc"],lv:.6,w:84,d:84,h:100}), c=fl("c",-270,100,{ns:[S.ql+1],cs:["green"],lv:.6,w:84,d:84,h:100}), m=fl("m",-60,0,{ns:[Math.max(1,S.qg),Math.max(1,S.ql)],cs:["acc","green"],sol:p?Math.min(8,Math.ceil(Math.log10(q/KSP)*3)):0,lv:.65,w:112,d:112,h:130}),
             qb=part("bar","qb",150,0,{w:50,d:50,h:Math.max(4,(Math.log10(q)+14)*14),m:p?"bad":"acc"}), kb=part("bar","kb",250,0,{w:50,d:50,h:(Math.log10(KSP)+14)*14,m:"steel"});
           return {B:[a,c,m,qb,kb],L:[above(a,"Ag⁺",{tone:"mute"}),above(c,"Cl⁻",{tone:"mute"}),under(m,p?"AgCl 침전":"맑은 용액",{tone:p?"bad":"ok"}),above(qb,"Q",{tone:"mute"}),under(kb,"Ksp",{tone:"mute"})],W:[{...link(a,m),flow:go2(1.6,"sun",2)},{...link(c,m),flow:go2(1.6,"green",2)}]}; }},
        {n:"같은 이온",k:"직접 해보기",h:"같은 이온이 있으면?",legend:"AgCl이 녹는 양을 계산한 값이에요. 막대는 10배마다 한 칸씩 높아지는 눈금이에요.",
         b:`<p>AgCl이 녹은 물에 소금을 넣으면 Cl⁻가 늘어요. 곱이 Ksp에 맞도록 Ag⁺는 줄어요.</p>`,
         c:S=>{ const c=CC[S.qm]; return ctl(range("더한 Cl⁻ 농도","qm",S.qm,0,4,1,c?sci(c,0)+" mol/L":"없음","없음","0.1"))+`<p>AgCl이 녹는 양은 <b>${sci(solu(c))} mol/L</b>예요. 물에서는 ${sci(solu(0))}예요.</p>`; },
         r:`침전을 씻을 때 같은 이온이 든 묽은 용액을 쓰기도 해요.`,
         hud:S=>[["녹는 양",sci(solu(CC[S.qm]))+" mol/L",1],["물에서",sci(solu(0))+" mol/L",0]],
         scene:S=>{ const c=CC[S.qm], s=solu(c), ag=Math.max(1,Math.round(6*s/solu(0))), f=fl("fl",-170,0,{ns:[ag,ag+S.qm*3],cs:["acc","green"],sol:5,lv:.65,w:112,d:112,h:130}), b0=part("bar","b0",60,0,{w:50,d:50,h:(Math.log10(solu(0))+10)*20,m:"steel"}), b1=part("bar","b1",170,0,{w:50,d:50,h:(Math.log10(s)+10)*20,m:"sun"});
           return {B:[f,b0,b1],L:[above(f,"Ag⁺ "+ag+"개",{tone:"mute"}),under(f,"AgCl 고체 + 소금물"),above(b0,"물에서",{tone:"mute"}),above(b1,"소금물에서",{tone:"sun"})]}; }},
        {n:"멈춘 걸까",k:"직접 해보기",h:"평형에서도 오고 가요",legend:SIM,
         b:`<p>평형인 병에서 Q를 매번 재 봐요. A 20개, B 40개에서 시작해 30번 흔들어요. K는 2예요.</p>`,
         c:S=>{ const m=qt(S), t=S.qt, B=m.B[t], A=m.N-B; return ctl(range("몇 번째","qt",S.qt,0,29,1,t+"번째","처음","30번째"))+`<p>${t}번째 A ${A}개, B ${B}개, Q = <b>${f2(B/A)}</b>. 이번에 ${m.f[t]}개가 가고 ${m.bk[t]}개가 돌아왔어요.</p>`; },
         r:`Q는 K 둘레에서 오르내려요. 많이 모이면 흔들림이 작아져요.`,
         hud:S=>{ const m=qt(S), B=m.B[S.qt]; return [["Q",f2(B/(m.N-B)),1],["K","2",0]]; },
         scene:S=>{ const m=qt(S), v=seq(30,t=>m.B[t]/(m.N-m.B[t])), bars=chart(v,{x:-210,sp:15,w:11,d:30,unit:45,id:"q",lag:6,tone:i=>i===S.qt?"sun":"acc"});
           return {B:bars,L:[above(bars[S.qt],"Q "+f2(v[S.qt]),{tone:"sun"}),{id:"tg",x:15,y:0,z:0,dy:50,text:"점선: K = 2",tone:"mute"}],W:[tgt(-225,245,90)]}; }}
      ]};
  })();

  /* ═════════ BUFFER: 산성이 쉽게 안 변하는 물 ═════════ */
  const BUFFER=(()=>{
    const PH1=[phOf(.1,0,0),phOf(.2,.1,0),phOf(.1,.1,0)], M1=[["아세트산만","산만 있으면 들어온 산을 막아 줄 짝이 없어요."],["아세트산 + 짝 염기","둘이 넉넉해서 산도 염기도 막아 줘요."],["아세트산 나트륨만","짝 염기만 있으면 들어온 염기를 막을 산이 없어요."]], DN=[[12,0],[6,6],[0,12]];
    const pw=n=>phOf(0,0,n/1000), pb=n=>phOf(.2,.1,n/1000), qw=n=>phOf(0,n/1000,0), qb=n=>phOf(.2,.1+n/1000,0);
    const ph4=(h,a)=>4.76+Math.log10(a/h), CAP=seq(21,i=>pb(i*10)), SIT=[["진하고 균형 잡힘",100,100],["짝 염기가 거의 없음",195,5],["너무 묽음",1,1],["그냥 물",0,0]];
    const dsit=s=>{ const [,h,a]=SIT[s], tot=(h+a)/1000, na=a/1000, b=phOf(tot,na,0), c=phOf(tot,na,.005); return {b,c,d:b-c}; };
    const hco=(c,h)=>6.1+Math.log10(h/c);
    return {id:"buffer",title:"산성이 쉽게 안 변하는 물",sub:"산이나 염기가 들어와도 pH가 덜 변하는 물의 비밀을 알아봐요.",legend:SIM,key:"완충 용액 짝염기 헨더슨 하셀바흐 완충 용량 혈액 중탄산",
      init:()=>({step:0,bm:1,bn:30,bk:30,bh:4,ba:6,bc:60,bo:12,bz:12,bs:0}),acts:{},
      goals:[["약한 산과 그 짝",0],["산과 염기를 막아 줘요",1],["비율로 pH 어림하기",3],["완충 용량의 한계",4],["피 속의 완충",5],["완충이 안 되는 때",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["pH",f2(PH1[S.bm]),1],["농도","0.1 mol/L",0]];
        if(s===1) return [["물 pH",f2(pw(S.bn)),0],["완충액 pH",f2(pb(S.bn)),1]];
        if(s===2) return [["물 pH",f2(qw(S.bk)),0],["완충액 pH",f2(qb(S.bk)),1]];
        if(s===3) return [["pH",f2(ph4(S.bh*10,S.ba*10)),1],["A⁻ ÷ HA",f2(S.ba/S.bh),0]];
        if(s===4) return [["넣은 산",S.bc+" mmol",0],["pH",f2(pb(S.bc)),1]];
        if(s===5) return [["pH",f2(hco(S.bo/10,S.bz*2)),1],["정상 범위","7.35~7.45",0]];
        const d=dsit(S.bs); return [["처음 pH",f2(d.b),0],["산 5 mmol 뒤",f2(d.c),1]]; },
      steps:[
        {n:"짝 만나기",k:"직접 해보기",h:"약한 산과 그 짝이 함께 있어요",legend:"노란 점은 산 HA, 초록 점은 짝 염기 A⁻예요.",
         b:`<p><b>완충 용액</b>은 약한 산(HA)과 그 짝 염기(A⁻)가 함께 든 물이에요. 아세트산과 아세트산 나트륨이 대표예요.</p>`,
         c:S=>ctl(picks("무엇을 녹일까요?","bm",M1.map(m=>m[0]),S.bm))+`<p>0.1 mol/L에서 pH는 <b>${f2(PH1[S.bm])}</b>예요. ${M1[S.bm][1]}</p>`,
         hud:S=>[["pH",f2(PH1[S.bm]),1],["농도","0.1 mol/L",0]],
         scene:S=>{ const [h,a]=DN[S.bm], f=fl("fl",-60,0,{ns:[h,a],cs:["sun","green"],lv:.7,lq:phLq(PH1[S.bm]),w:120,d:120,h:140}), m=part("monitor","mon",190,0,{w:130,d:60,h:112,text:"pH "+f1(PH1[S.bm]),fs:24,st:S.bm===1?"ok":"busy"});
           return {B:[f,m],L:[above(f,`HA ${h} · A⁻ ${a}`,{tone:"mute"}),under(f,M1[S.bm][0]),under(m,S.bm===1?"산도 염기도 막아요":"한쪽만 막아요",{tone:S.bm===1?"ok":"sun"})]}; }},
        {n:"산 넣기",k:"직접 해보기",h:"산을 넣어도 버텨요",legend:"각각 1 L에 강산을 넣었어요. 부피 변화는 무시했어요.",
         b:`<p>물 1 L와 완충액 1 L에 강산(HCl)을 넣어요. 완충액에는 HA와 A⁻가 100 mmol씩 있어요.</p>`,
         c:S=>{ const a=pw(S.bn), b=pb(S.bn); return ctl(range("넣은 강산","bn",S.bn,0,90,5,S.bn+" mmol","0","90"))+`<p>물은 pH <b>${f2(a)}</b>, 완충액은 <b>${f2(b)}</b>예요. 물은 ${f2(7-a)}, 완충액은 ${f2(4.76-b)}만큼 내려갔어요.</p>`; },
         r:`들어온 H⁺는 A⁻가 받아 HA로 바뀌어요. H⁺가 남지 않으니 pH가 덜 내려가요.`,
         hud:S=>[["물 pH",f2(pw(S.bn)),0],["완충액 pH",f2(pb(S.bn)),1]],
         scene:S=>{ const a=pw(S.bn), b=pb(S.bn), w=fl("w",-150,0,{ns:[Math.min(30,Math.round(S.bn/3))],cs:["bad"],lv:.7,lq:phLq(a),w:112,d:112,h:130}), c=fl("c",150,0,{ns:[(100+S.bn)/10,(100-S.bn)/10],cs:["sun","green"],lv:.7,lq:phLq(b),w:112,d:112,h:130});
           return {B:[w,c],L:[above(w,"물 pH "+f2(a),{tone:"bad"}),under(w,"빨간 점 = H⁺"),above(c,"완충액 pH "+f2(b),{tone:"ok"}),under(c,"HA와 A⁻")]}; }},
        {n:"염기 넣기",k:"직접 해보기",h:"염기를 넣어도 버텨요",legend:"각각 1 L에 강염기를 넣었어요. 아래 줄은 pH 0에서 14까지의 눈금이에요.",
         b:`<p>이번에는 강염기(NaOH)를 넣어요. 들어온 OH⁻는 HA가 받아서 물과 A⁻로 바뀌어요.</p>`,
         c:S=>{ const a=qw(S.bk), b=qb(S.bk); return ctl(range("넣은 강염기","bk",S.bk,0,90,5,S.bk+" mmol","0","90"))+`<p>물은 pH <b>${f2(a)}</b>, 완충액은 <b>${f2(b)}</b>예요. 물은 ${f2(a-7)}, 완충액은 ${f2(b-4.76)}만큼 올라갔어요.</p>`; },
         r:`산도 염기도 막아 줘서 완충 용액이에요.`,
         hud:S=>[["물 pH",f2(qw(S.bk)),0],["완충액 pH",f2(qb(S.bk)),1]],
         scene:S=>{ const a=qw(S.bk), b=qb(S.bk), X=p=>-210+p*30, rl=seq(15,i=>part("bar","r"+i,X(i),70,{w:26,d:36,h:8,m:phTone(i)})), pa=part("bar","pa",X(a),-40,{w:16,d:16,h:70,m:"sun"}), pc=part("bar","pb",X(b),0,{w:16,d:16,h:125,m:"green"});
           return {B:[...rl,pa,pc],L:[above(pa,"물 "+f2(a),{tone:"sun"}),above(pc,"완충액 "+f2(b),{tone:"ok"}),{id:"r0",x:X(0),y:70,z:0,dy:32,text:"0 산성",tone:"mute"},{id:"r14",x:X(14),y:70,z:0,dy:32,text:"14 염기성",tone:"mute"}]}; }},
        {n:"비율 pH",k:"직접 해보기",h:"비율로 pH를 어림해요",
         b:`<p>pH는 <b>pKa + log(A⁻ ÷ HA)</b>로 어림해요. 아세트산의 pKa는 4.76이에요. HA와 A⁻의 양을 바꿔 봐요.</p>`,
         c:S=>{ const h=S.bh*10, a=S.ba*10, p=ph4(h,a), r=a/h; return ctl(range("HA 양","bh",S.bh,1,10,1,h+" mmol","10","100")+range("A⁻ 양","ba",S.ba,1,10,1,a+" mmol","10","100"))+`<p>pH = 4.76 + log(${a} ÷ ${h}) = <b>${f2(p)}</b>. ${r>=.5&&r<=2?"둘이 비슷해서 산도 염기도 잘 막아요.":"한쪽이 적어서 그쪽을 막는 힘이 약해요."}</p>`; },
         r:`A⁻와 HA가 같으면 pH가 pKa와 같아요.`,
         hud:S=>[["pH",f2(ph4(S.bh*10,S.ba*10)),1],["A⁻ ÷ HA",f2(S.ba/S.bh),0]],
         scene:S=>{ const h=S.bh*10, a=S.ba*10, p=ph4(h,a), s=part("react3Seesaw","ss",-60,0,{tl:Math.max(-1,Math.min(1,Math.log10(h/a))),ll:"HA",rl:"A⁻",lm:"sun",rm:"green",fs:20}), m=part("monitor","mon",220,0,{w:130,d:60,h:112,text:"pH "+f2(p),fs:22});
           return {B:[s,m],L:[above(s,`HA ${h} · A⁻ ${a}`,{tone:"mute",dy:-40}),under(m,"pKa 4.76 기준",{tone:"sun"})]}; }},
        {n:"용량",k:"직접 해보기",h:"완충에도 한계가 있어요",legend:"1 L의 아세트산 계열 용액을 계산한 값이에요. 막대는 pH예요.",
         b:`<p>HA와 A⁻가 100 mmol씩 든 1 L에 강산을 계속 넣어요. 짝 염기가 떨어지면 어떨까요?</p>`,
         c:S=>{ const p=pb(S.bc); return ctl(range("넣은 강산","bc",S.bc,0,200,10,S.bc+" mmol","0","200"))+`<p>pH는 <b>${f2(p)}</b>예요. ${S.bc<=60?"짝 염기가 넉넉해서 천천히 내려가요.":S.bc<100?"짝 염기가 거의 다 쓰여서 점점 빨리 내려가요.":"짝 염기가 다 떨어졌어요. 이제 완충이 안 돼요."}</p>`; },
         r:`막아 줄 수 있는 양을 완충 용량이라고 해요.`,
         hud:S=>[["넣은 산",S.bc+" mmol",0],["pH",f2(pb(S.bc)),1]],
         scene:S=>{ const i=S.bc/10, B=chart(CAP,{x:-250,sp:25,w:20,d:50,unit:30,id:"c",lag:8,tone:k=>k===i?"sun":k*10<=60?"acc":k*10<100?"green":"bad"}); return {B,L:[above(B[i],"pH "+f2(CAP[i]),{tone:"sun"}),{id:"hd",x:B[10].x+B[10].w/2,y:0,z:0,dy:90,text:"A⁻ 100 mmol",tone:"mute"}]}; }},
        {n:"피 속",k:"직접 해보기",h:"피도 완충액이에요",legend:"숫자는 사람의 피를 단순하게 본 예시예요.",
         b:`<p>피는 CO₂와 HCO₃⁻로 pH를 7.4 근처에 둬요. 숨으로 CO₂를, 콩팥으로 HCO₃⁻를 조절해요.</p>`,
         c:S=>{ const c=S.bo/10, h=S.bz*2, p=hco(c,h), ok=p>=7.35&&p<=7.45; return ctl(range("CO₂ (숨)","bo",S.bo,6,24,1,f1(c)+" mmol/L","적게","많게")+range("HCO₃⁻ (콩팥)","bz",S.bz,6,18,1,h+" mmol/L","적게","많게"))+`<p>pH = 6.1 + log(${h} ÷ ${f1(c)}) = <b>${f2(p)}</b>. ${ok?"정상 범위예요.":p<7.35?"산 쪽으로 기울었어요.":"염기 쪽으로 기울었어요."}</p>`; },
         r:`몸속 이야기는 body 앱에서 이어져요.`,
         hud:S=>[["피 pH",f2(hco(S.bo/10,S.bz*2)),1],["정상 범위","7.35~7.45",0]],
         scene:S=>{ const c=S.bo/10, h=S.bz*2, p=hco(c,h), ok=p>=7.35&&p<=7.45, me=part("person","me",-250,0,{w:50,d:50,h:90}), a=part("bar","co",-90,0,{w:50,d:50,h:Math.max(4,c*5),m:"sun"}), b=part("bar","hc",70,0,{w:50,d:50,h:Math.max(4,h*5),m:"green"}), m=part("monitor","mon",230,0,{w:130,d:60,h:112,text:"pH "+f2(p),fs:22,st:ok?"ok":"bad"});
           return {B:[me,a,b,m],L:[above(me,"몸",{tone:"mute"}),above(a,"CO₂ "+f1(c),{tone:"sun"}),under(b,"HCO₃⁻ "+h,{tone:"ok"}),under(m,ok?"정상 범위":"벗어났어요",{tone:ok?"ok":"bad"})]}; }},
        {n:"안 될 때",k:"직접 해보기",h:"완충이 약해지는 때",legend:"네 용액 1 L에 강산 5 mmol을 넣었어요. 막대는 pH가 내려간 크기예요.",
         b:`<p>네 가지 용액에 강산 5 mmol을 넣고 pH가 얼마나 변하는지 봐요. 어떤 용액이 가장 크게 흔들릴까요?</p>`,
         c:S=>{ const d=dsit(S.bs); return ctl(picks("어떤 용액일까요?","bs",SIT.map(s=>s[0]),S.bs))+`<p>pH가 ${f2(d.b)}에서 ${f2(d.c)}로 <b>${f2(d.d)}</b>만큼 내려가요. ${d.d<.2?"잘 버텨요.":"크게 흔들려요."}</p>`; },
         r:`한쪽이 거의 없으면 그쪽을 막지 못해요.`,
         hud:S=>{ const d=dsit(S.bs); return [["처음 pH",f2(d.b),0],["산 5 mmol 뒤",f2(d.c),1]]; },
         scene:S=>{ const ds=SIT.map((_,i)=>dsit(i)), [,h,a]=SIT[S.bs], f=fl("fl",-230,0,{ns:[h/10,a/10],cs:["sun","green"],lv:.7,lq:phLq(ds[S.bs].b),w:104,d:104,h:120}), v=chart(ds.map(d=>d.d),{x:-60,sp:110,w:56,d:56,unit:40,id:"d",tone:i=>i===S.bs?"sun":"steel"});
           return {B:[f,...v],L:[above(f,`HA ${h} · A⁻ ${a} mmol`,{tone:"mute"}),...v.map((b,i)=>above(b,f2(ds[i].d),{tone:i===S.bs?"sun":"mute"})),...v.map((b,i)=>under(b,["균형","한쪽만","묽음","물"][i]))]}; }}
      ]};
  })();

  return [KEQ,LECH,QK,BUFFER];
})();
