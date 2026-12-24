"use strict";
/* ═════════ 5장 하나로 만들기 ═════════ */

/* 새 부품 셋 */
// 화면(앞을 보고 서 있어요): pw=너비. 셋 중 하나를 넘겨요
//   code=[[들여쓰기,글],…], now=지금 도는 줄
//   lanes=[{n:이름, v:[0~1 …], c:색, t:[칸마다 글], m:[[자리,색],…]}], cur=세로줄 자리, band=[[처음,끝,색],…]
//   gr=[{v:[0~1 …], c, n:이름, step, dots, dash, g:굵기, fill}], hl=[[높이,색,글]], vl=[[자리,색]], dot=[[자리,높이,색,크기]], xt=[왼쪽 글,오른쪽 글]
ART.circuit5Panel=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), W=o.pw||280, x0=a-W/2, y0=b-h, H=h-10, f=v=>v.toFixed(1), K={sun:"#ffd35c",acc:"#7cc4ff",ok:"#6fdd92",bad:"#ff8a78",mute:"#8fa3bd",violet:"#cbb3ff",white:"#f4f8fc"}, q=v=>Math.max(0,Math.min(1,v));
  const t=(s,x,y,c,z=14,an="start")=>`<text class="w" x="${f(x)}" y="${f(y)}" font-size="${z}" style="fill:${K[c]||c};text-anchor:${an}">${esc(s)}</text>`, ln=(p,c,g=2,x="")=>`<path class="i" d="${p}" style="fill:none;stroke:${K[c]||c};stroke-width:${g};${x}"/>`;
  let s=`<path d="M${f(a-34)} ${f(b)}l12-14h44l12 14z" style="fill:#93a3b6"/><rect x="${f(x0+4)}" y="${f(y0+4)}" width="${f(W)}" height="${f(H)}" rx="10" style="fill:#1a2438"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" rx="10" style="fill:#35445f"/><rect class="n" x="${f(x0+7)}" y="${f(y0+7)}" width="${f(W-14)}" height="${f(H-14)}" rx="5" style="fill:#101a30"/>`;
  const foot=o.cap||o.xt?24:8, top=o.ti||(o.gr||[]).some(g=>g.n)?34:16; if(o.ti) s+=t(o.ti,x0+18,y0+23,"#c5d1de",14); if(o.cap) s+=t(o.cap,a,y0+H-18,"#c5d1de",13.5,"middle"); if(o.xt) s+=t(o.xt[0],x0+16,y0+H-18,"#c5d1de",13)+t(o.xt[1],x0+W-16,y0+H-18,"#c5d1de",13,"end");
  if(o.code){ const L=(H-top-foot)/o.code.length, z=Math.min(16.5,L*.72); o.code.forEach(([k,c],i)=>{ const y=y0+top+L*(i+.5); if(i===o.now) s+=`<rect class="n" x="${f(x0+10)}" y="${f(y-L*.46)}" width="${f(W-20)}" height="${f(L*.92)}" rx="5" style="fill:#ffd35c"/>`+t("▶",x0+15,y,"#152b29",z*.7); s+=t(c,x0+31+k*17,y,i===o.now?"#152b29":k<0?"#8fa3bd":"#e8eef6",z); }); }
  if(o.lanes){ const nw=o.nw??Math.max(...o.lanes.map(l=>textW(l.n||"",14,800)))+26, X0=x0+nw+6, LW=W-nw-22, L=(H-top-foot)/o.lanes.length, X=u=>X0+LW*u;
    for(const [u,v,c] of o.band||[]) s+=`<rect class="n" x="${f(X(u))}" y="${f(y0+top)}" width="${f(LW*(v-u))}" height="${f(H-top-foot)}" style="fill:${K[c]};opacity:.2"/>`;
    o.lanes.forEach((l,j)=>{ const yb=y0+top+L*(j+.84), A=L*.6, Y=v=>yb-A*q(v), n=l.v.length; s+=t(l.n||"",x0+18,yb-A*.45,l.c,14)+ln(`M${f(X(0))} ${f(yb)}H${f(X(1))}`,"rgba(255,255,255,.13)",1.2);
      s+=ln(l.v.map((v,i)=>v===null?"":`${i&&l.v[i-1]!==null?"L":"M"}${f(X(i/n))} ${f(Y(v))}H${f(X((i+1)/n))}`).join(""),l.c,2.8);
      (l.t||[]).forEach((x,i)=>{ if(x!=="") s+=t(x,X((i+.5)/l.t.length),yb-A*.5,"white",Math.min(15,L*.4),"middle"); });
      for(const [u,c] of l.m||[]) s+=ln(`M${f(X(u))} ${f(yb+3)}V${f(yb-A-3)}`,c,1.6,"stroke-dasharray:3 3")+`<circle class="n" cx="${f(X(u))}" cy="${f(Y(l.v[Math.min(n-1,Math.max(0,Math.floor(u*n)))]))}" r="4.5" style="fill:${K[c]}"/>`; });
    if(o.cur!==undefined) s+=ln(`M${f(X(o.cur))} ${f(y0+top)}V${f(y0+H-foot)}`,"white",2); }
  if(o.gr){ const X=u=>x0+18+(W-36)*u, yb=y0+H-foot-6, A=H-top-foot-14, Y=v=>yb-A*q(v); for(const v of [0,.5,1]) s+=ln(`M${f(X(0))} ${f(Y(v))}H${f(X(1))}`,"rgba(255,255,255,.13)",1.2);
    for(const g of o.gr){ const n=g.v.length, p=g.v.map((v,i)=>g.step?`${i?"L":"M"}${f(X(i/n))} ${f(Y(v))}H${f(X((i+1)/n))}`:`${i?"L":"M"}${f(X(n<2?.5:i/(n-1)))} ${f(Y(v))}`).join(""); if(g.fill) s+=`<path class="n" d="${p}V${f(yb)}H${f(X(0))}Z" style="fill:${K[g.c]};opacity:.22"/>`; if(!g.dots) s+=ln(p,g.c,g.g||3,g.dash?"stroke-dasharray:5 6":""); else s+=g.v.map((v,i)=>`<circle class="n" cx="${f(X((i+.5)/n))}" cy="${f(Y(v))}" r="${g.g||3.4}" style="fill:${K[g.c]}"/>`).join(""); }
    for(const [v,c,x] of o.hl||[]) s+=ln(`M${f(X(0))} ${f(Y(v))}H${f(X(1))}`,c,1.8,"stroke-dasharray:6 6")+(x?t(x,X(1),Y(v)+(v>.85?12:-10),c,13,"end"):""); for(const [u,c] of o.vl||[]) s+=ln(`M${f(X(u))} ${f(Y(1))}V${f(yb)}`,c,1.8,"stroke-dasharray:5 5"); for(const [u,v,c,r] of o.dot||[]) s+=`<circle cx="${f(X(u))}" cy="${f(Y(v))}" r="${r||5.5}" style="fill:${K[c]}"/>`;
    let x=x0+18; for(const g of o.gr) if(g.n){ s+=t("● "+g.n,x,y0+21,g.c,13.5); x+=textW("● "+g.n,13.5,800)+12; } }
  return s; };
SIZE.circuit5Panel=[40,40,190];
// 기판: els=[{k:종류, x, y(0~1 자리), …},…]. 종류는 t 구리 길, o 구멍, dot 점, ic 칩, r 작은 저항, led, cap 콘덴서, box 덩어리, pins 핀 줄, txt 글, x 표시, burn 탄 자국, blob 납, heat 열
ART.circuit5Board=(w,d,h,o)=>{ const G={green:["#57ab7f","#2c7553","#1f5a3e"],bare:["#e6cf9a","#c5a668","#a3864d"],copper:["#e9ac6c","#c07f3d","#97602b"],gray:["#cfd6de","#aab4bf","#8b96a3"]}[o.col||"green"], f=v=>v.toFixed(1); let s=cube(0,0,0,w,d,h,G); if(o.screw!==0) for(const [u,v] of [[.04,.07],[.96,.07],[.04,.93],[.96,.93]]) s+=disc(w*u,d*v,h,4.5,"#e0b064",'class="k"')+disc(w*u,d*v,h,2.2,"#26332f",NOL);
  for(const e of o.els||[]){ const x=(e.x||0)*w, y=(e.y||0)*d, c=e.c, Q=(dz=0)=>P(x,y,h+dz);
    if(e.k==="t"){ const A=e.a.map(([u,v])=>[u*w,v*d,h]); s+=line(A,c||"#e9b06a",e.g||4); }
    if(e.k==="o") s+=disc(x,y,h,e.r||6,c||"#e9b06a",'class="k"')+disc(x,y,h,(e.r||6)*.48,"#1f2f2a",NOL);
    if(e.k==="dot") s+=disc(x,y,h,e.r||5,c||"#e9b06a",'class="k"');
    if(e.k==="ic"){ const W=e.w||60, D=e.d||40, H=e.h||12, n=e.n||5, m=MAT[e.m||"navy"]; for(let i=0;i<n;i++) s+=cube(x-W/2+W*(i+.3)/n,y-D/2-6,h,W*.4/n,6,3,MAT.steel); s+=cube(x-W/2,y-D/2,h,W,D,H,m); for(let i=0;i<n;i++) s+=cube(x-W/2+W*(i+.3)/n,y+D/2,h,W*.4/n,e.lift&&i===e.lift-1?0.1:6,3,e.lift&&i===e.lift-1?MAT.bad:MAT.steel); s+=disc(x-W/2+7,e.flip?y+D/2-7:y-D/2+7,h+H,3,"#cfd8e3",NOL)+(e.t?word(e.t,"T",x+2,y,h+H,e.fs||Math.min(D*.42,W*.24),e.m==="sun"||e.m==="white"?"#1c2940":"#fff"):""); }
    if(e.k==="r"){ const L=e.l||24, D=e.d||12, H=e.h||7, m=MAT[e.m||"navy"], turn=e.q; s+=turn?cube(x-D/2,y-L/2,h,D,L,H,MAT.steel)+cube(x-D/2-.3,y-L*.28,h,D+.6,L*.56,H+.6,m):cube(x-L/2,y-D/2,h,L,D,H,MAT.steel)+cube(x-L*.28,y-D/2-.3,h,L*.56,D+.6,H+.6,m); }
    if(e.k==="led"){ const M={red:["#ff9a8e","#e5432f","#b12f20"],green:["#a8f0b8","#3fb35d","#2b8443"],yellow:["#fff0a8","#f2c22e","#c4961a"],blue:["#a9c8ff","#3f77e8","#2a55b0"]}[c||"red"]; s+=cyl(x,y,h,e.r||8,9,e.b?M:["#e7ebef","#c3ccd5","#a7b2be"])+glow(x,y,h+9,(e.r||8)*1.5,M[1],e.b||0); }
    if(e.k==="cap"){ const r=e.r||14, H=e.h||34; if(e.leak) s+=disc(x+4,y+6,h,r*1.35,"rgba(120,74,30,.75)",NOL); s+=cyl(x,y,h,r,H,MAT[e.m||"navy"]); const [a,b]=Q(H); if(e.bulge) s+=`<path d="M${f(a-r*RX)} ${f(b)}Q${f(a)} ${f(b-r*1.7)} ${f(a+r*RX)} ${f(b)}A${f(r*RX)} ${f(r*RY)} 0 0 1 ${f(a-r*RX)} ${f(b)}Z" style="fill:#8f9db8"/>`; s+=line([[x-r*.5,y,h+H+(e.bulge?6:0)],[x+r*.5,y,h+H+(e.bulge?6:0)]],"rgba(20,30,50,.5)",2)+line([[x,y-r*.5,h+H+(e.bulge?6:0)],[x,y+r*.5,h+H+(e.bulge?6:0)]],"rgba(20,30,50,.5)",2); }
    if(e.k==="box"){ const W=e.w||30,D=e.d||30,H=e.h||16; s+=cube(x-W/2,y-D/2,h,W,D,H,MAT[e.m||"steel"])+(e.t?word(e.t,"T",x,y,h+H,e.fs||13,e.tc||"#1c2940"):""); }
    if(e.k==="pins"){ const n=e.n||6, g=e.g||16; s+=cube(x-n*g/2,y-7,h,n*g,14,8,MAT.navy); for(let i=0;i<n;i++) s+=cube(x-n*g/2+(i+.36)*g,y-2,h+8,g*.28,4,14,MAT.sun); }
    if(e.k==="txt") s+=word(e.t,"T",x,y,h,e.fs||13,c||"rgba(255,255,255,.92)");
    if(e.k==="burn") s+=disc(x,y,h,(e.r||16)*1.3,"rgba(60,38,20,.45)",NOL)+disc(x,y,h,(e.r||16)*.8,"rgba(28,18,12,.75)",NOL);
    if(e.k==="blob"){ const r=e.r||9, [a,b]=Q(0), H=e.h??r*1.2; s+=`<path d="M${f(a-r*RX)} ${f(b)}Q${f(a-r*.35)} ${f(b-H*.35)} ${f(a-r*.24)} ${f(b-H)}Q${f(a)} ${f(b-H-r*.3)} ${f(a+r*.24)} ${f(b-H)}Q${f(a+r*.35)} ${f(b-H*.35)} ${f(a+r*RX)} ${f(b)}A${f(r*RX)} ${f(r*RY)} 0 0 1 ${f(a-r*RX)} ${f(b)}Z" style="fill:${c||"#d3dbe4"}"/>`; }
    if(e.k==="heat") s+=[1,.72,.45].map((k,i)=>disc(x,y,h+(e.z||0),(e.r||40)*k,c||["#ffb347","#ff7a3d","#ff3b2b"][i],`class="n" opacity="${((e.b??1)*[.3,.42,.6][i]).toFixed(2)}"`)).join("");
    if(e.k==="x"){ const [a,b]=Q(e.z||0); s+=`<circle cx="${f(a)}" cy="${f(b)}" r="${e.r||13}" style="fill:${c||"none"};fill-opacity:.25;stroke:${e.s||"#ff5a45"};stroke-width:3.4"/>`; }
  } return s+(o.text?word(o.text,"F",w*.5,d,h/2,o.fs||Math.min(12,h*.9),"#fff"):""); };
SIZE.circuit5Board=[260,170,10];
// 도구: kind = iron 인두 | probe 탐침 | glass 돋보기 | cam 카메라 | scope 열화상. 끝이 바닥 가운데를 가리켜요
ART.circuit5Tool=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), f=v=>v.toFixed(1), L=(x1,y1,x2,y2,c,g,oc)=>`<path class="i" d="M${f(a+x1)} ${f(b+y1)}L${f(a+x2)} ${f(b+y2)}" style="stroke:${oc||"var(--line-art,#23211d)"};stroke-width:${g+4}"/><path class="i" d="M${f(a+x1)} ${f(b+y1)}L${f(a+x2)} ${f(b+y2)}" style="stroke:${c};stroke-width:${g}"/>`, k=o.kind, c=o.c||"#e5432f";
  if(k==="iron") return L(2,-3,16,-24,o.hot?"#ff9a5a":"#c9d2dc",4)+L(16,-24,42,-63,"#aeb9c6",9)+L(44,-66,92,-138,"#2f4c7c",18)+L(56,-84,62,-93,"#ffd35c",18)+(o.hot?[0,1,2].map(i=>`<path class="i" d="M${f(a-16-i*9)} ${f(b-20-i*3)}q-6-8 0-15t0-15" style="fill:none;stroke:#9aa7b5;stroke-width:3;opacity:.75"/>`).join(""):"");
  if(k==="probe") return L(1,-2,14,-24,"#d7dee6",2.5)+L(14,-24,48,-82,c,9)+L(48,-82,56,-96,"#2b2f38",9);
  if(k==="glass") return L(34,30,70,64,"#8a5a32",11)+`<circle cx="${f(a)}" cy="${f(b)}" r="44" style="fill:rgba(200,232,255,.22);stroke:#24304a;stroke-width:8"/><circle cx="${f(a)}" cy="${f(b)}" r="44" style="fill:none;stroke:#c3ccd6;stroke-width:3.4"/><path class="i" d="M${f(a-26)} ${f(b-8)}A28 28 0 0 1 ${f(a-4)} ${f(b-28)}" style="fill:none;stroke:rgba(255,255,255,.9);stroke-width:5"/>`;
  const q=h*.5, m=k==="scope"?MAT.sun:MAT.navy, cc=k==="scope"?"255,120,60":"255,226,120"; return `<path class="n" d="M${f(a-9)} ${f(b-q-2)}L${f(a-46)} ${f(b)}A46 24 0 0 0 ${f(a+46)} ${f(b)}L${f(a+9)} ${f(b-q-2)}Z" style="fill:rgba(${cc},.28)"/>`+cyl(w/2,d/2,q,11,12,MAT.steel)+cube(w/2-26,d/2-19,q+12,52,38,h-q-12,m)+ico("eye","T",w/2,d/2,h,32,k==="scope"?"#23211d":"#fff",2.2); };
SIZE.circuit5Tool=[40,40,110];
// 자리 도우미: 화면에서 오른쪽 sx, 아래쪽 sy가 되는 곳에 놓아요
ART.circuit5Panel.kit={ at:(sx,sy)=>[sx/(2*C)+sy,sy-sx/(2*C)],
  put(art,id,sx,sy,o={}){ const b=part(art,id,...this.at(sx,sy),o); return b; },
  pan(id,sx,sy,pw,h,o={}){ return part("circuit5Panel",id,...this.at(sx,sy),{pw,h,...o}); },
  view(b){ const x=b.x+b.w/2,y=b.y+b.d/2,k=b.pw/2/(2*C); return [[x-k,y+k,0],[x+k,y-k,0],[x-k,y+k,b.h],[x+k,y-k,b.h]]; },
  // 칩처럼 윗면에 글자가 있는 부품은 글자를 피해 뒤쪽 위에
  top(b,text,o={}){ return above(b,text,{dy:-(b.w+b.d)/4-18,...o}); },
  tag(id,sx,sy,text,tone="mute"){ const [x,y]=this.at(sx,sy); return {id,x,y,z:0,dy:0,text,tone}; } };

const ADC=(()=>{
  const K=ART.circuit5Panel.kit, REF=3.3, v2=v=>v.toFixed(2)+"V", mv=v=>v>=1?v.toFixed(2)+"V":v*1000>=10?Math.round(v*1000)+"mV":(v*1000).toFixed(1)+"mV", bin=(n,b)=>n.toString(2).padStart(b,"0"), code=(v,b,ref=REF)=>Math.min(2**b-1,Math.floor(v/ref*2**b+1e-9));
  const chip=(id,x,y,t,o={})=>part("ic",id,x,y,{text:t,n:4,...o}), F=5, SEC=2;
  const wave=t=>.5+.38*Math.sin(2*Math.PI*F*t+.6), fake=fs=>Math.abs(F-Math.round(F/fs)*fs);
  const reset=S=>{ S.lo=0; S.hi=16; S.cnt=0; };
  // PWM을 저항과 콘덴서로 고른 전압(되풀이가 자리 잡은 뒤): D 켜진 비율, tau 시간 상수(주기의 몇 배)
  const TAU=[0,2,20], smooth=(D,tau)=>{ if(!tau) return {hi:REF,lo:0,v:seq(240,i=>(i/30)%1<D?REF:0)}; const hi=REF*(1-Math.exp(-D/tau))/(1-Math.exp(-1/tau)), lo=hi*Math.exp(-(1-D)/tau); return {hi,lo,v:seq(240,i=>{ const u=(i/30)%1; return u<D?REF-(REF-lo)*Math.exp(-u/tau):hi*Math.exp(-(u-D)/tau); })}; };
  // 평균 내기: 잡음 표준편차 12mV, n번 평균한 값의 흔들림을 4,000번 해 봐요
  const AVG=[1,4,16,64], shaky=memo(n=>{ const r=rng(31), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())*12, one=()=>{ let s=0; for(let i=0;i<n;i++) s+=g(); return s/n; }, a=seq(4000,one); return {a,sd:Math.sqrt(mean(a.map(x=>x*x)))}; });
  const readRef=S=>{ const ref=S.fix?2.5:S.vb/100, as=S.fix?2.5:3.3, n=code(1,10,ref); return {n,v:n/1024*as,ref,as}; };
  return {id:"adc",title:"전압을 숫자로",sub:"매끄러운 전압을 컴퓨터가 읽는 숫자로 바꾸고, 다시 전압으로 돌려요.",legend:SIM,key:"ADC DAC 아날로그 디지털 변환 비트 분해능 샘플링 나이퀴스트 앨리어싱 축차 비교 PWM 기준 전압",
    init:()=>({step:0,v:150,bits:4,fs:7,sv:215,lo:0,hi:16,cnt:0,n:10,duty:50,cap:1,avg:0,vb:300,fix:0}),
    enter:reset, changed:(S,k)=>{ if(k==="sv") reset(S); },
    acts:{cmp:S=>{ if(S.hi-S.lo<=1) return reset(S); const m=(S.lo+S.hi)/2; if(code(S.sv/100,4)>=m) S.lo=m; else S.hi=m; S.cnt++; }},
    goals:[["전압을 계단으로 나누기",0],["비트 수와 촘촘함",1],["몇 번 재야 하나",2],["반씩 좁혀 찾기",3],["숫자를 전압으로",4],["PWM으로 흉내 내기",5],["잡음을 평균으로 줄이기",6],["기준 전압의 중요함",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전압",v2(S.v/100),0],["숫자",code(S.v/100,3)+"",1],["이진수",bin(code(S.v/100,3),3),0]];
      if(s===1) return [["칸 수",num(2**S.bits)+"칸",0],["한 칸",mv(REF/2**S.bits),1]]; if(s===2) return [["진짜 물결",`초당 ${F}번`,0],["점으로 본 물결",S.fs===2*F?"믿기 어려움":S.fs>2*F?`초당 ${F}번`:fake(S.fs)?`초당 ${fake(S.fs)}번`:"멈춤",1]];
      if(s===3) return [["견준 횟수",S.cnt+"번",0],["남은 칸",S.hi-S.lo+"칸",1]]; if(s===4) return [["숫자",S.n+"",0],["이진수",bin(S.n,4),0],["나오는 전압",v2(REF*S.n/16),1]];
      if(s===5){ const a=smooth(S.duty/100,TAU[S.cap]); return [["평균 전압",v2(REF*S.duty/100),1],["출렁임",mv(a.hi-a.lo),0]]; } if(s===6) return [["한 값에",AVG[S.avg]+"번 재기",0],["흔들림",`±${shaky(AVG[S.avg]).sd.toFixed(1)}mV`,1]];
      const q=readRef(S); return [["진짜 전압","1.00V",0],["읽은 전압",v2(q.v),1]]; },
    steps:[
      {n:"계단",k:"직접 해보기",h:"자로 재듯 몇 번째 칸인지 봐요",
       b:`<p>컴퓨터는 숫자만 알아요. 그래서 전압을 계단으로 나누고 <b>몇 번째 칸인지</b> 읽어요. 이 부품이 <b>ADC</b>(아날로그 디지털 변환기)예요.</p>`,
       c:S=>{ const n=code(S.v/100,3); return ctl(range("들어오는 전압","v",S.v,0,330,5,v2(S.v/100),"0V","3.3V"))+`<p>3.3V를 8칸으로 나누면 한 칸은 약 0.41V예요. ${v2(S.v/100)}는 <b>${n}번 칸</b>(0번부터 셈)이고, 이진수로 <b>${bin(n,3)}</b>이라고 적어요.</p>`; },
       r:`0번부터 7번까지 8칸이면 이진수 세 자리로 적을 수 있어요. 이걸 3비트 ADC라고 해요.`,
       scene:S=>{ const n=code(S.v/100,3), k=part("knob","knob",-270,0,{t:S.v/330}), a=chip("adc",-120,0,"ADC"), B=chart(seq(8,i=>14+i*17),{x:20,sp:40,w:32,d:54,id:"st",tone:i=>i===n?"sun":"steel"}); return {B:[k,a,...B],L:[above(k,v2(S.v/100)),under(k,"손잡이"),under(a,"ADC"),above(B[n],bin(n,3),{tone:"sun"}),under(B[0],"0번 칸"),under(B[7],"7번 칸")],W:[{...link(k,a),flow:go2(1.4)},{...link(a,B[0]),flow:go2(1.4,"acc",1)}],V:[[300,0,170]]}; }},
      {n:"비트 수",k:"직접 해보기",h:"칸이 촘촘할수록 닮아요",
       b:`<p>비트가 하나 늘면 칸 수가 <b>두 배</b>가 돼요. n비트면 2를 n번 곱한 만큼 나눠요. 이 촘촘함을 <b>분해능</b>이라고 해요.</p>`,
       c:S=>{ const q=REF/2**S.bits, t=q/.01; return ctl(range("비트 수","bits",S.bits,2,12,1,S.bits+"비트","2비트","12비트"))+`<p>한 칸은 <b>${mv(q)}</b>예요. 1℃에 10mV씩 바뀌는 온도 센서라면 <b>${t>=1?t.toFixed(1):t.toFixed(2)}℃</b>보다 작은 변화는 놓칠 수 있어요.</p>`; },
       r:`작은 칩에 든 ADC는 10비트나 12비트가 흔해요. 소리를 녹음할 때는 16비트나 24비트를 많이 써요.`,
       scene:S=>{ const N=2**S.bits, w=seq(97,i=>.5+.42*Math.sin(i/96*2*Math.PI*1.25)), q=w.map(v=>(Math.floor(Math.min(.9999,v)*N)+.5)/N), t=part("tr","sens",...K.at(-265,30),{text:"온도"}), a=chip("adc",...K.at(-165,88),S.bits+"비트"), s=K.pan("scr",105,120,380,240,{gr:[{v:w,c:"mute",n:"진짜 전압",g:2.4},{v:q,c:"sun",n:"읽은 값",step:1}]}); return {B:[t,a,s],L:[under(t,"센서"),under(a,"ADC")],W:[link(t,a,{turn:"x"})],V:K.view(s)}; }},
      {n:"재는 횟수",k:"직접 해보기",h:"너무 드물게 재면 가짜가 보여요",legend:"2초 동안 잰 모습이에요. 노란 점이 잰 순간이에요.",
       b:`<p>1초에 5번 출렁이는 물결을 띄엄띄엄 재 봐요. 점만 이으면 <b>없던 느린 물결</b>이 나타나기도 해요. 이게 <b>앨리어싱</b>이에요.</p>`,
       c:S=>ctl(range("1초에 재는 횟수","fs",S.fs,3,40,1,S.fs+"번","드물게","자주"))+`<p>${S.fs>2*F?`물결의 두 배(10번)를 넘겨 쟀어요. 점만 가지고도 <b>초당 5번</b>이라는 걸 알 수 있어요.`:S.fs===2*F?"딱 두 배예요. 어느 순간에 재느냐에 따라 높이가 달라져서 믿기 어려워요.":fake(S.fs)?`점만 보면 <b>초당 ${fake(S.fs)}번</b>짜리로 보여요. 가짜 물결이에요.`:"늘 같은 높이에서만 재서 <b>멈춘 것처럼</b> 보여요."}</p>`,
       r:`가장 빠른 물결의 두 배보다 자주 재야 해요. CD 음악은 1초에 44,100번 쟀어요. 재기 전에 너무 빠른 물결은 필터로 걸러 내요.`,
       scene:S=>{ const n=S.fs*SEC, smp=seq(n+1,i=>[i/S.fs,wave(i/S.fs)]).filter(p=>p[0]<=SEC), fine=seq(241,i=>wave(i/240*SEC)), join=seq(241,i=>{ const t=i/240*SEC, k=Math.min(smp.length-2,Math.floor(t*S.fs)), u=Math.min(1,t*S.fs-k); return smp[k][1]+(smp[k+1][1]-smp[k][1])*u; }), last=smp.at(-1)[0]/SEC;
         const s=K.pan("scr",0,130,560,300,{gr:[{v:fine,c:"mute",n:"진짜 물결",g:2},{v:join.slice(0,Math.floor(last*240)+1).concat(last<1?Array(240-Math.floor(last*240)).fill(join[Math.floor(last*240)]):[]),c:"sun",n:"점을 이은 물결",g:3}],dot:smp.map(p=>[p[0]/SEC,p[1],"sun",S.fs>25?4:5.5]),xt:["0초","2초"]}); return {B:[s],L:[],V:K.view(s)}; }},
      {n:"반씩 좁히기",k:"직접 해보기",h:"‘절반보다 높나요?’를 되풀이해요",
       b:`<p>스무고개처럼 물어요. 남은 칸의 <b>가운데</b>와 견줘서 절반을 버려요. 칩에 든 ADC가 흔히 쓰는 <b>축차 비교</b> 방식이에요.</p>`,
       c:S=>{ const done=S.hi-S.lo<=1, m=(S.lo+S.hi)/2; return ctl(range("들어온 전압","sv",S.sv,0,330,5,v2(S.sv/100),"0V","3.3V")+GAP+act("cmp",done?"처음부터":`${v2(REF*m/16)}보다 높나요?`))+`<p>${done?`네 번 만에 <b>${S.lo}번 칸</b>을 찾았어요. 맨 아래부터 하나씩 견주면 ${Math.min(15,S.lo+1)}번 걸려요.`:S.cnt?`${S.lo}번부터 ${S.hi-1}번까지 <b>${S.hi-S.lo}칸</b>이 남았어요.`:"빨간 선이 들어온 전압이에요. 16칸 가운데 어디일까요?"}</p>`; },
       r:`칸이 두 배가 되어도 한 번만 더 물으면 돼요. 12비트 4,096칸도 12번이면 찾아요.`,
       scene:S=>{ const H=i=>12+(i+.5)*10, done=S.hi-S.lo<=1, m=(S.lo+S.hi)/2, B=chart(seq(16,H),{sp:36,w:29,d:60,id:"s",lag:10,tone:i=>i<S.lo||i>=S.hi?"off":done?"sun":i===m?"sun":"acc"}), z=12+S.sv/330*160; return {B,L:[done?above(B[S.lo],`${S.lo}번 칸`,{tone:"sun"}):above(B[m],"여기보다 높나요?",{tone:"sun"}),{id:"lv",x:-320,y:44,z,dy:0,text:v2(S.sv/100),tone:"bad"}],W:[{p:[[-296,38,z],[296,38,z]],tone:"bad",over:1}],V:[[290,0,200]]}; }},
      {n:"다시 전압으로",k:"직접 해보기",h:"자리마다 정해진 만큼 더해요",
       b:`<p>거꾸로 숫자를 전압으로 바꾸는 부품이 <b>DAC</b>예요. 켜진 자리마다 정해진 전압을 더해요. 왼쪽 자리는 바로 옆자리의 <b>두 배</b>예요.</p>`,
       c:S=>{ const on=[8,4,2,1].filter(w=>S.n&w); return ctl(range("넣을 숫자","n",S.n,0,15,1,S.n+"","0","15"))+`<p>${on.length?`${on.map(w=>(REF*w/16).toFixed(2)).join(" + ")} ≈ <b>${v2(REF*S.n/16)}</b>`:"켜진 자리가 없어서 <b>0V</b>예요."}</p><p>그림 속 스위치를 눌러도 바뀌어요.</p>`; },
       r:`휴대폰이 음악을 들려줄 때도 숫자를 전압으로 바꾸고, 그 전압으로 스피커를 움직여요.`,
       scene:S=>{ const sw=[8,4,2,1].map((w,i)=>part("sw","b"+w,-210,-165+i*110,{on:!!(S.n&w),hit:["n",S.n^w]})), a=chip("dac",0,0,"DAC",{w:120,d:90,m:"acc"}), m=part("meter","mt",190,0,{text:v2(REF*S.n/16),dial:S.n/15}); return {B:[...sw,a,m],L:[...sw.map((b,i)=>({id:"s"+i,x:b.x-12,y:b.y+b.d/2,z:30,dy:-14,text:`${[8,4,2,1][i]}의 자리`,tone:S.n&[8,4,2,1][i]?"sun":"mute"})),under(m,"나온 전압")],W:[...sw.map((b,i)=>({...link(b,a,{at:-110}),flow:S.n&[8,4,2,1][i]?go2(1.4):null})),{...link(a,m),flow:S.n?go2(1.4,"acc"):null}]}; }},
      {n:"PWM으로",k:"직접 해보기",h:"켰다 껐다만으로 중간 전압을 내요",legend:"물결 여덟 번을 크게 본 모습이에요. 저항과 콘덴서 식으로 계산했어요.",
       b:`<p>DAC가 없는 칩은 핀을 빠르게 <b>켰다 껐다</b> 해요. 뒤에 저항과 콘덴서를 달면 출렁임이 메워져 중간 전압이 남아요.</p>`,
       c:S=>{ const a=smooth(S.duty/100,TAU[S.cap]); return ctl(range("켜 두는 시간","duty",S.duty,10,90,5,S.duty+"%","10%","90%")+picks("콘덴서","cap",["없음","작은 것","큰 것"],S.cap))+`<p>${S.cap?`3.3V의 ${S.duty}%, 곧 <b>${v2(REF*S.duty/100)}</b> 근처예요. 아직 ${mv(a.hi-a.lo)}만큼 출렁여요.`:"메워 줄 것이 없어서 0V와 3.3V를 오가기만 해요."}</p>`; },
       r:`콘덴서가 크면 잔잔하지만, 새 전압으로 바꿀 때 늦게 따라와요.`,
       scene:S=>{ const a=smooth(S.duty/100,TAU[S.cap]), pw=smooth(S.duty/100,0), c=chip("mcu",...K.at(-285,5),"칩"), r=part("resistor","r",...K.at(-215,70)), q=part("cap","cp",...K.at(-125,135),{q:S.cap?S.duty/100:0,h:S.cap===2?120:84,w:S.cap===2?74:54,d:S.cap===2?74:54}), s=K.pan("scr",125,130,370,250,{gr:[{v:pw.v.map(v=>v/REF),c:"mute",n:"핀",step:1,g:1.8},{v:a.v.map(v=>v/REF),c:"sun",n:"나온 전압",g:3.4}]}); return {B:[c,r,...(S.cap?[q]:[]),s],L:[K.top(c,"빠르게 켰다 껐다"),...(S.cap?[under(q,S.cap===2?"큰 콘덴서":"작은 콘덴서")]:[])],V:[...K.view(s),[...K.at(-125,150),0]]}; }},
      {n:"잡음과 평균",k:"직접 해보기",h:"여러 번 재서 평균을 내요",legend:"점 하나가 읽은 값 하나예요. 잡음은 무작위로 만들었어요.",
       b:`<p>전압은 그대로인데 읽은 숫자는 조금씩 흔들려요. 이 흔들림이 <b>잡음</b>이에요. 위아래로 고르게 섞인 잡음은 평균을 내면 서로 지워져요.</p>`,
       c:S=>{ const n=AVG[S.avg]; return ctl(picks("몇 번 재서 평균 낼까요?","avg",AVG.map(v=>v+"번"),S.avg))+`<p>흔들림이 <b>±${shaky(n).sd.toFixed(1)}mV</b> 안팎이에요. ${n===1?"횟수를 늘려 보세요.":`횟수는 ${n}배인데 흔들림은 약 ${Math.round(Math.sqrt(n))}분의 1이에요.`}</p>`; },
       r:`횟수의 제곱근만큼 줄어요. 대신 그만큼 오래 걸려요. 늘 한쪽으로 치우친 오차는 평균을 내도 사라지지 않아요.`,
       scene:S=>{ const a=shaky(AVG[S.avg]).a.slice(0,60), a0=chip("adc",...K.at(-230,110),"ADC"), t=part("battery","bt",...K.at(-265,5)), s=K.pan("scr",95,140,430,270,{gr:[{v:a.map(v=>.5+v/80),c:"sun",dots:1,g:4.5}],hl:[[.5,"ok"]],ti:"가운데 초록 선이 진짜 전압이에요",xt:["첫 번째 값","60번째 값"]}); return {B:[t,a0,s],L:[above(t,"1.650V"),under(a0,"ADC")],W:[link(t,a0,{turn:"x"})],V:K.view(s)}; }},
      {n:"기준 전압",k:"직접 해보기",h:"자의 길이가 변하면 다 틀려요",legend:"10비트 ADC로 계산했어요.",
       b:`<p>ADC는 <b>기준 전압</b>을 자로 삼아요. 전지를 자로 쓰면, 전지가 닳을 때 자가 줄어들어요. 프로그램은 그걸 모르고 3.3V로 계산해요.</p>`,
       c:S=>{ const q=readRef(S), e=Math.round((q.v-1)*100); return ctl(range("전지 전압","vb",S.vb,270,330,5,v2(S.vb/100),"닳음","새것")+picks("무엇을 자로 쓸까요?","fix",["전지 전압","기준 전압 부품"],S.fix))+`<p>1V ÷ ${q.ref.toFixed(2)}V × 1024 → <b>${q.n}</b>. 프로그램은 ${v2(q.v)}로 읽어요. ${S.fix?"전지가 닳아도 그대로예요.":e>0?`실제보다 <b>${e}%</b> 높아요.`:"지금은 맞아요. 전지를 닳게 해 보세요."}</p>`; },
       r:`기준 전압 부품은 전원이 조금 변해도 정해진 전압을 내요. 여기서는 2.5V짜리예요.`,
       scene:S=>{ const q=readRef(S), off=Math.abs(q.v-1)>.015, b=part("battery","bt",-290,-60,{q:Math.max(.12,(S.vb-265)/65)}), rf=chip("ref",-130,-60,"2.5V",{m:S.fix?"green":"off",n:3,w:84,d:56}), a=chip("adc",60,-60,"ADC",{w:120,d:80}), se=part("tr","sens",-130,95,{text:"센서"}), m=part("meter","mt",250,-60,{text:v2(q.v),dial:q.v/3.3}); return {B:[b,rf,a,se,m],L:[above(b,v2(S.vb/100),{tone:S.vb<330&&!S.fix?"bad":""}),under(rf,"기준 전압 부품"),under(se,"진짜 1.00V"),under(a,"ADC"),under(m,off?"틀리게 읽음":"맞게 읽음",{tone:off?"bad":"ok"})],W:[S.fix?link(b,rf):{p:[[-253,-60,2],[-215,-60,2],[-215,-140,2],[60,-140,2],[60,-108,2]],tone:"road",flow:go2(2)},...(S.fix?[{...link(rf,a),flow:go2(1.6,"green")}]:[]),{...link(se,a,{turn:"x"}),flow:go2(1.6,"acc")},link(a,m)]}; }}
    ]};
})();

const MCU=(()=>{
  const K=ART.circuit5Panel.kit, hx=f=>f.toFixed(1);
  // 작은 컴퓨터 기판: 칩, USB, 앞쪽 핀 줄. pins=[켜진 핀 0/1 …]
  const kit=(id,x,y,o={})=>{ const pins=o.pins||[0,0,0,0,0,0], n=pins.length, g=o.g||18, w=o.w||190; return part("circuit5Board",id,x,y,{w,d:o.d||124,h:9,els:[{k:"box",x:.12,y:.32,w:34,d:30,h:13},{k:"t",a:[[.2,.32],[.5,.32],[.5,.4]]},...pins.map((v,i)=>({k:"t",a:[[.5+(i-(n-1)/2)*.055,.55],[.5+(i-(n-1)/2)*.055,.7],[.5+(i-(n-1)/2)*g/w,.8]],c:v?"#ffd35c":"#e9b06a",g:v?4.5:2.6})),{k:"ic",x:.52,y:.4,w:o.cw||74,d:46,n:6,t:o.t||"칩",fs:18},{k:"pins",x:.5,y:.87,n,g},...pins.map((v,i)=>({k:"dot",x:.5+(i-(n-1)/2)*g/w,y:.72,r:4,c:v?"#fff0a8":"#1f3a30"}))]}); };
  const code=(id,sx,sy,lines,now,o={})=>K.pan(id,sx,sy,o.pw||340,o.h||(46+lines.length*30),{code:lines,now,...o});
  const BLINK=[[0,"되풀이하기:"],[1,"1번 핀 켜기"],[1,"기다리기"],[1,"1번 핀 끄기"],[1,"기다리기"]];
  const POLL=[[0,"되풀이하기:"],[1,"버튼 핀 읽기"],[1,"만약 눌렸으면:"],[2,"1번 핀 켜기"],[1,"아니면:"],[2,"1번 핀 끄기"]];
  const MAIN=[[0,"되풀이하기:"],[1,"온도 재기"],[1,"평균 내기"],[1,"화면에 그리기"],[1,"기록 남기기"]], IRQ=[[0,"버튼이 눌리면:"],[1,"불 켜짐 뒤집기"],[1,"하던 줄로 돌아가기"]];
  const FAN=[[0,"되풀이하기:"],[1,"온도 읽기"],[1,"빠르기 = (온도 − 24) × 10"],[1,"0~100 사이로 자르기"],[1,"핀을 그 비율만큼 켜 두기"]];
  // 0.25초씩 누르는 버튼을 W초마다 볼 때 알아채는 비율(3,000번 눌러 보기)
  const WAIT=[.05,.2,.5,1,2], PRESS=.25, caught=memo(W=>{ const r=rng(17); let ok=0; for(let i=0;i<3000;i++){ const t=r()*W; if(Math.ceil(t/W)*W<t+PRESS) ok++; } return ok/3000; }), PT=[.35,1.2,2.1,2.8,3.55];
  const CLK=16e6, DIV=[1,8,64,256,1024], GOAL=[.001,.1,1], GN=["0.001초","0.1초","1초"], MAX=65536, tm=S=>{ const want=GOAL[S.goal]*CLK/DIV[S.div], n=Math.round(want), fit=n<=MAX; return {want,n,fit,err:Math.abs(n-want)/want,full:MAX*DIV[S.div]/CLK}; };
  const SLEEP=[{n:"깨기",on:[1,1,1,1,1],mA:"약 10mA",w:"바로",h:80},{n:"얕게",on:[0,1,1,1,1],mA:"약 3mA",w:"거의 바로",h:44},{n:"깊게",on:[0,0,1,1,1],mA:"약 0.005mA",w:"조금 뒤",h:10},{n:"끄기",on:[0,0,0,0,1],mA:"약 0.0005mA",w:"처음부터 다시",h:5}], PART=["계산","빠른 시계","느린 시계","메모리","깨우는 핀"];
  const JOB=[["게임 화면을 쉼 없이 그리기",0],["1분마다 온도 재기",2],["버튼을 누를 때까지 몇 달",3]];
  const jobSay=S=>{ const [,b]=JOB[S.job], z=S.zz; if(z===b) return "이 일에 딱 맞아요."; if(S.job===0) return "계산하는 곳이 멈춰서 화면을 그릴 수 없어요."; if(z<b) return "일은 되지만 쉬는 동안 전기를 더 써요."; return "느린 시계까지 꺼져서 1분이 지난 줄 몰라요."; };
  const pow=T=>Math.max(0,Math.min(100,(T-24)*10));
  const btn=(on)=>`<button type="button" data-act="p${on.i}" aria-pressed="${!!on.v}">${on.i+1}번 핀 ${on.v?"켜짐":"꺼짐"}</button>`;
  const flip=i=>S=>{ S.pins^=1<<i; };
  const reset=S=>{ S.pc=0; S.t=0; S.led=0; S.n=0; S.seen=0; S.irq=-1; S.pend=0; S.rot=0; };
  return {id:"mcu",title:"작은 컴퓨터 칩",sub:"핀, 되풀이, 끼어들기로 전기 부품을 부리는 칩이에요.",legend:SIM,key:"마이크로컨트롤러 MCU 아두이노 GPIO 인터럽트 타이머 분주 저전력 슬립 PWM 선풍기",
    init:()=>({step:0,pins:5,pc:0,t:0,led:0,n:0,wt:5,dn:0,seen:0,wi:3,how:0,irq:-1,pend:0,div:2,goal:1,zz:0,job:1,tp:28,rot:0}), enter:reset,
    acts:{p0:flip(0),p1:flip(1),p2:flip(2),p3:flip(3),
      blink:S=>{ S.pc=(S.pc+1)%5; if(S.pc===0) S.n++; if(S.pc===1) S.led=1; if(S.pc===3) S.led=0; if(S.pc===2||S.pc===4) S.t+=S.wt/10; },
      poll:S=>{ S.pc=S.pc===0?1:S.pc===1?2:S.pc===2?(S.seen?3:4):S.pc===4?5:0; if(S.pc===0) S.n++; if(S.pc===1) S.seen=S.dn; if(S.pc===3) S.led=1; if(S.pc===5) S.led=0; },
      push:S=>{ S.pend=1; },
      irq:S=>{ if(S.irq>=0){ S.irq++; if(S.irq===1) S.led^=1; if(S.irq>2){ S.irq=-1; S.n++; } return; } if(S.pend){ S.pend=0; S.irq=0; return; } S.pc=(S.pc+1)%5; },
      fan:(S,dt)=>{ S.t+=dt; S.pc=Math.floor(S.t/.45)%5; S.rot=(S.rot+dt*pow(S.tp)*.16)%(2*Math.PI); }},
    goals:[["핀으로 켜고 끄기",0],["되풀이하는 프로그램",1],["버튼 읽기",2],["기다리기의 함정",3],["끼어들기",4],["시간 재기",5],["잠자기",6],["저절로 도는 선풍기",7]],
    hud:S=>{ const s=S.step; if(s===0){ const k=seq(4,i=>S.pins>>i&1); return [["1·2·3·4번 핀",k.join(" "),1],["나가는 전류",k.reduce((a,b)=>a+b)*10+"mA",0]]; }
      if(s===1) return [["지금 줄",BLINK[S.pc][1].replace(":",""),1],["되풀이",S.n+"번",0],["깜박임",`1초에 ${hx(1/(2*S.wt/10))}번`,0]]; if(s===2) return [["버튼",S.dn?"눌림":"떨어짐",0],["칩이 아는 버튼",S.seen?"눌림":"떨어짐",1],["되풀이",S.n+"번",0]];
      if(s===3) return [["버튼을 보는 간격",S.how?"0.001초":WAIT[S.wi]+"초",0],["알아챈 비율",pct(S.how?1:caught(WAIT[S.wi])),1]]; if(s===4) return [["하는 일",S.irq>=0?"끼어든 일":"하던 일",1],["끼어든 횟수",S.n+"번",0]];
      if(s===5){ const q=tm(S); return [["세야 할 수",q.want===q.n?num(q.n):num1(q.want),1],["끝까지 셀 때",q.full>=1?q.full.toFixed(2)+"초":(q.full*1000).toFixed(1)+"ms",0]]; } if(s===6) return [["쓰는 전류",SLEEP[S.zz].mA,1],["깨어나기",SLEEP[S.zz].w,0]];
      return [["온도",S.tp+"℃",0],["빠르기",pow(S.tp)+"%",1]]; },
    steps:[
      {n:"핀",k:"직접 해보기",h:"다리 하나하나가 스위치예요",legend:"5V 칩, LED 2V, 저항 300Ω으로 계산했어요.",
       b:`<p>이 칩 안에는 계산하는 곳, 기억하는 곳, 시계가 다 들어 있어요. <b>마이크로컨트롤러</b>라고 해요. 다리(<b>핀</b>)에 1을 쓰면 5V, 0을 쓰면 0V가 나와요.</p>`,
       c:S=>ctl(`<div class="lb">눌러서 켜고 꺼 보세요</div><div class="picks">${seq(4,i=>btn({i,v:S.pins>>i&1})).join("")}</div>`)+`<p>${S.pins?`켜진 불이 ${seq(4,i=>S.pins>>i&1).reduce((a,b)=>a+b)}개예요. 하나에 (5V − 2V) ÷ 300Ω = <b>10mA</b>씩 흘러요.`:"모두 0이라 불이 다 꺼졌어요."}</p>`,
       r:`핀 하나가 낼 수 있는 전류는 작아요. 흔히 수십 mA가 한계라서, 모터는 트랜지스터를 거쳐서 켜요.`,
       scene:S=>{ const v=seq(4,i=>S.pins>>i&1), C4=["red","yellow","green","blue"], b=kit("kit",0,-75,{pins:v,g:84,w:370,d:130,cw:120,t:"마이크로컨트롤러"}); b.els.find(e=>e.k==="ic").fs=13; const L=v.map((x,i)=>part("led","l"+i,(i-1.5)*84,118,{c:C4[i],b:x})); return {B:[b,...L],L:[...L.map((l,i)=>under(l,`${i+1}번: ${v[i]}`,{tone:v[i]?"sun":"mute"}))],W:v.map((x,i)=>({p:[[(i-1.5)*84,0,2],[(i-1.5)*84,86,2]],tone:"road",flow:x?go2(1.2,"sun",1):null}))}; }},
      {n:"되풀이",k:"직접 해보기",h:"프로그램은 한 줄씩, 끝없이 돌아요",
       b:`<p>칩은 프로그램을 <b>위에서부터 한 줄씩</b> 하고, 끝나면 처음으로 돌아가요. 전원이 꺼질 때까지 되풀이해요. 노란 줄을 따라가 보세요.</p>`,
       c:S=>ctl(range("한 번에 기다리는 시간","wt",S.wt,1,10,1,S.wt/10+"초","0.1초","1초")+GAP+playBtn("blink","돌려 보기",650)+act("blink","한 줄만 하기",1))+`<p>${["처음으로 돌아왔어요.","1번 핀에 1을 써서 불이 켜졌어요.",`켜진 채로 ${S.wt/10}초 기다려요.`,"1번 핀에 0을 써서 불이 꺼졌어요.",`꺼진 채로 ${S.wt/10}초 기다려요.`][S.pc]} 켜고 끄는 한 바퀴는 ${hx(S.wt/5)}초예요.</p>`,
       r:`진짜 칩은 한 줄을 100만분의 몇 초 만에 해요. 여기서는 눈으로 보게 아주 느리게 돌려요.`,
       scene:S=>{ const b=kit("kit",...K.at(-185,0),{pins:[S.led,0,0,0,0,0]}), l=part("led","l0",...K.at(-300,130),{c:"red",b:S.led}), p=code("code",140,130,BLINK,S.pc,{pw:310,h:230}), px=b.x+95-45; return {B:[b,l,p],L:[under(l,S.led?"켜짐":"꺼짐",{tone:S.led?"sun":"mute"})],W:[{p:[[px,b.y+128,2],[px,l.y+28,2],[l.x-6,l.y+28,2]],tone:"road",flow:S.led?go2(1,"sun",1):null}],V:K.view(p)}; }},
      {n:"버튼 읽기",k:"직접 해보기",h:"핀은 듣는 일도 해요",auto:["poll",480],
       b:`<p>핀을 <b>입력</b>으로 바꾸면 전압이 높은지 낮은지 읽을 수 있어요. 버튼을 눌러도, 칩이 <b>읽는 줄</b>에 와야 비로소 알아요.</p>`,
       c:S=>ctl(picks("버튼","dn",["떼기","누르고 있기"],S.dn)+GAP+playBtn("poll","프로그램 돌리기",480))+`<p>${S.dn!==S.seen?`버튼이 ${S.dn?"눌렸지만":"떨어졌지만"} 칩은 <b>아직 몰라요.</b> ‘버튼 핀 읽기’ 줄을 기다려요.`:S.seen?"눌린 걸 읽어서 불을 켜는 쪽으로 가요.":"안 눌린 걸 읽어서 불을 끄는 쪽으로 가요."}</p>`,
       r:`이렇게 되풀이하며 들여다보는 방법을 폴링이라고 해요.`,
       scene:S=>{ const b=kit("kit",...K.at(-150,10),{pins:[S.led,0,0,0,0,S.dn]}), l=part("led","l0",...K.at(-300,110),{c:"red",b:S.led}), w=part("sw","btn",...K.at(-135,150),{on:!!S.dn,hit:["dn",S.dn?0:1]}), p=code("code",165,140,POLL,S.pc,{pw:290,h:240}), px=b.x+95-45, qx=b.x+95+45; return {B:[b,l,w,p],L:[under(l,S.led?"켜짐":"꺼짐",{tone:S.led?"sun":"mute"}),under(w,"버튼")],W:[{p:[[px,b.y+128,2],[px,l.y+28,2],[l.x-6,l.y+28,2]],tone:"road",flow:S.led?go2(1,"sun",1):null},{p:[[w.x+48,w.y-6,2],[w.x+48,b.y+150,2],[qx,b.y+150,2],[qx,b.y+128,2]],tone:"road",flow:S.dn?go2(1,"acc",1):null}],V:K.view(p)}; }},
      {n:"기다림",k:"직접 해보기",h:"기다리는 동안 버튼을 놓쳐요",legend:"0.25초씩 누른다고 보고 3,000번 눌러 계산했어요.",
       b:`<p>‘1초 기다리기’를 하는 동안 칩은 <b>아무것도 못 봐요.</b> 그래서 짧게 누른 버튼을 놓쳐요. 간격을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("쉬는 방법","how",["기다리기","시계 보기"],S.how)+(S.how?"":GAP+range("한 번에 기다리는 시간","wi",S.wi,0,4,1,WAIT[S.wi]+"초","0.05초","2초")))+`<p>${S.how?"멈춰 있지 않고 ‘1초가 지났나?’만 얼른 보고 지나가요. 그사이 버튼을 계속 볼 수 있어서 <b>놓치지 않아요.</b>":caught(WAIT[S.wi])>=1?"누르는 시간보다 자주 봐서 놓치지 않아요.":`버튼 누름의 <b>${pct(1-caught(WAIT[S.wi]))}</b>를 놓쳐요.`}</p>`,
       r:`아두이노의 delay가 멈춰서 기다리기, millis가 시계 보기에 써요.`,
       scene:S=>{ const W=S.how?.05:WAIT[S.wi], T=4, N=400, hit=PT.map(t=>Math.ceil(t/W-1e-9)*W<t+PRESS), at=i=>i/N*T, press=seq(N,i=>PT.some(t=>at(i)>=t&&at(i)<t+PRESS)?1:0), seen=seq(N,i=>PT.some((t,k)=>hit[k]&&at(i)>=Math.ceil(t/W-1e-9)*W&&at(i)<Math.ceil(t/W-1e-9)*W+.3)?1:0), look=seq(N,i=>{ const u=(at(i)/W)%1; return u*W<.012||W<.06&&i%5===0?1:0; });
         const s=K.pan("scr",0,140,600,300,{lanes:[{n:"버튼",v:press,c:"sun"},{n:"칩이 보는 순간",v:look,c:"acc"},{n:"알아챔",v:seen,c:"ok",t:[]}],xt:["0초","4초"],band:PT.map((t,k)=>[t/T,(t+PRESS)/T,hit[k]?"ok":"bad"])}); return {B:[s],L:[K.tag("res",0,165,`다섯 번 가운데 ${hit.filter(Boolean).length}번 알아챘어요`,hit.every(Boolean)?"ok":"bad")],V:K.view(s)}; }},
      {n:"끼어들기",k:"직접 해보기",h:"초인종이 울리면 하던 일을 멈춰요",auto:["irq",700],
       b:`<p>계속 들여다보는 대신, 버튼이 칩을 <b>부르게</b> 할 수도 있어요. 하던 줄을 기억해 두고, 급한 일을 한 뒤 돌아와요. 이게 <b>인터럽트</b>(끼어들기)예요.</p>`,
       c:S=>ctl(act("push","버튼 누르기")+playBtn("irq","프로그램 돌리기",700,1))+`<p>${S.irq>=0?`‘${MAIN[S.pc][1].replace(":","")}’ 줄을 기억해 두고 끼어든 일을 해요.`:S.pend?"불렀어요! 다음 줄로 가기 전에 끼어들어요.":S.n?"급한 일을 끝내고 하던 줄로 돌아왔어요.":"하던 일을 차례로 하고 있어요. 버튼을 눌러 보세요."}</p>`,
       r:`끼어든 일은 짧게 끝내요. 길어지면 원래 하던 일이 자꾸 밀려요.`,
       scene:S=>{ const p=code("code",-165,35,MAIN,S.irq>=0?-1:S.pc,{pw:290,h:205,ti:"하던 일"}), q=code("code2",165,35,IRQ,S.irq,{pw:290,h:150,ti:"끼어든 일"}), b=kit("kit",...K.at(10,125),{pins:[S.led,0,0,0,0,S.pend]}), l=part("led","l0",...K.at(-165,165),{c:"red",b:S.led}), w=part("sw","btn",...K.at(205,155),{on:!!S.pend}); return {B:[p,q,b,l,w],L:[under(l,S.led?"켜짐":"꺼짐",{tone:S.led?"sun":"mute"}),under(w,"버튼")],W:[],V:[...K.view(p),...K.view(q),[...K.at(0,235),0]]}; }},
      {n:"시간 재기",k:"직접 해보기",h:"똑딱 수를 세면 시계가 돼요",legend:"16비트 타이머는 0부터 65,535까지 세요.",
       b:`<p>이 칩의 시계는 1초에 <b>1,600만 번</b> 똑딱여요. <b>타이머</b>가 그 수를 세요. 셀 수 있는 끝이 있으니, 몇 번에 한 번만 세게 늦춰요.</p>`,
       c:S=>{ const q=tm(S); return ctl(picks("재고 싶은 시간","goal",GN,S.goal)+picks("몇 번에 한 번 셀까요?","div",DIV.map(v=>v+""),S.div))+`<p>16,000,000 ÷ ${num(DIV[S.div])} × ${GN[S.goal]} = <b>${q.want===q.n?num(q.n):num1(q.want)}</b>. ${!q.fit?"65,536을 넘어서 <b>다 세기 전에 처음으로</b> 돌아가요.":q.want===q.n?"딱 떨어져서 정확해요.":`딱 떨어지지 않아 ${num(q.n)}로 맞추면 ${(q.err*100).toFixed(q.err<.001?3:1)}% 어긋나요.`}</p>`; },
       scene:S=>{ const q=tm(S), top=q.fit?q.n:MAX, per=q.fit?1:Math.min(24,q.want/MAX), v=seq(361,i=>{ const u=i/120; return q.fit?(u%1)*top/MAX:Math.min(1,(u*per)%1); }), ck=part("clock","ck",...K.at(-275,60),{t:.12}), a=part("ic","mc",...K.at(-190,125),{text:"÷"+num(DIV[S.div]),m:"acc"}), s=K.pan("scr",115,150,400,265,{gr:[{v,c:q.fit?"sun":"bad",g:3,fill:1}],hl:[[1,"mute","65,536에서 넘침"],...(q.fit&&q.n/MAX<.92?[[q.n/MAX,"ok",num(q.n)]]:[])],vl:[[1/3,"white"],[2/3,"white"]],ti:"타이머가 센 수",xt:["0",`${GN[S.goal]} × 3번`]}); return {B:[ck,a,s],L:[above(ck,"1초에 1,600만 번"),under(a,"늦추기")],W:[],V:K.view(s)}; }},
      {n:"잠자기",k:"직접 해보기",h:"할 일이 없으면 하나씩 꺼요",legend:EX,
       b:`<p>칩은 안 쓰는 곳을 꺼서 전기를 아껴요. 깊이 잘수록 덜 쓰지만, <b>깨울 방법</b>이 줄고 깨어나는 데 오래 걸려요.</p>`,
       c:S=>ctl(picks("얼마나 깊이 잘까요?","zz",SLEEP.map(z=>z.n),S.zz)+picks("하는 일","job",["게임","온도계","리모컨"],S.job))+`<p>‘${JOB[S.job][0]}’: ${S.zz===JOB[S.job][1]?`<b>${jobSay(S)}</b>`:jobSay(S)}${S.zz===3?" 깨어나면 메모리가 비어 있어 처음부터 시작해요.":""}</p>`,
       r:`이름과 꺼지는 곳, 전류는 칩마다 달라요. 설명서의 저전력 표를 보고 골라요.`,
       scene:S=>{ const z=SLEEP[S.zz], pos=[[.24,.27],[.72,.27],[.24,.73],[.55,.73],[.84,.73]], sz=[[120,62],[104,62],[92,56],[92,56],[62,56]], b=part("circuit5Board","die",-60,0,{w:330,d:200,h:16,col:"gray",screw:0,els:PART.map((t,i)=>({k:"box",x:pos[i][0],y:pos[i][1],w:sz[i][0],d:sz[i][1],h:z.on[i]?20:5,m:z.on[i]?"green":"off",t,fs:15,tc:z.on[i]?"#0f3320":"#6d7680"}))}), m=part("bar","mA",215,0,{h:z.h*1.8,w:60,d:60,m:"sun",grow:1}); return {B:[b,m],L:[above(m,z.mA,{tone:"sun"}),under(m,"쓰는 전류"),{id:"nm",x:-60,y:100,z:0,dy:36,text:["모두 켜져 있어요","계산하는 곳만 쉬어요","느린 시계는 살아 있어요","깨우는 핀만 남았어요"][S.zz],tone:"mute"}],V:[[215,0,160]]}; }},
      {n:"선풍기",k:"직접 해보기",h:"더우면 저절로 빨리 돌아요",auto:["fan",16],
       b:`<p>배운 것을 모아요. 센서를 읽고, 계산하고, 핀을 빠르게 켰다 꺼서 <b>트랜지스터</b>로 모터 힘을 조절해요. 방 온도를 바꿔 보세요.</p>`,
       c:S=>ctl(range("방 온도","tp",S.tp,18,38,1,S.tp+"℃","18℃","38℃")+GAP+playBtn("fan","프로그램 돌리기",16))+`<p>(${S.tp} − 24) × 10 = ${(S.tp-24)*10}. ${S.tp<24?"0보다 작으니 <b>0%</b>로 잘라요. 선풍기가 서요.":S.tp===24?"딱 <b>0%</b>라 아직 안 돌아요.":S.tp>34?"100을 넘으니 <b>100%</b>로 잘라요.":`핀을 <b>${pow(S.tp)}%</b>의 시간 동안 켜 둬요.`}</p>`,
       r:`진짜 모터는 힘이 너무 약하면 돌기 시작하지 못해요. 그래서 가장 낮은 값을 따로 정해 두기도 해요.`,
       scene:S=>{ const t=part("tr","sens",...K.at(-295,75),{text:S.tp+"℃",fs:14,m:S.tp>30?"bad":"navy"}), b=kit("kit",...K.at(-150,115),{pins:[S.pc===1?1:0,0,0,0,0,pow(S.tp)>0?1:0]}), q=part("tr","mos",...K.at(20,190),{text:"MOS",tab:1,on:pow(S.tp)>0}), m=part("motor","fan",...K.at(145,215),{rot:Math.round(S.rot*50)/50,off:pow(S.tp)===0,w:104,d:104,h:110}), p=code("code",150,20,FAN,S.pc,{pw:340,h:205}); return {B:[t,b,q,m,p],L:[under(t,"온도 센서"),under(q,"스위치"),{id:"sp",x:m.x+m.w/2,y:m.y+m.d/2,z:0,dy:62,text:`${pow(S.tp)}%`,tone:pow(S.tp)?"sun":"mute"}],W:[],V:K.view(p)}; }}
    ]};
})();

const BUS=(()=>{
  const K=ART.circuit5Panel.kit, bits=(v,n)=>seq(n,i=>v>>(n-1-i)&1), bin=(v,n)=>bits(v,n).join(""), hex=v=>"0x"+v.toString(16).toUpperCase().padStart(2,"0");
  const chip=(id,sx,sy,t,o={})=>part("ic",id,...K.at(sx,sy),{text:t,n:4,...o}), dur=s=>s>=1?(s<10?s.toFixed(1):num(s))+"초":s>=1e-3?(s*1e3<10?(s*1e3).toFixed(1):num(s*1e3))+"ms":(s*1e6<10?(s*1e6).toFixed(1):num(s*1e6))+"µs";
  const CH=["A","k","7","?"], frame=c=>[1,0,...bits(c.charCodeAt(0),8).reverse(),1,1];
  // 받는 쪽 시계가 e%만큼 빠를 때, 'A'를 연달아 보내면 무엇을 읽나
  const wire=(t,f)=>t<0?1:t<10?f[Math.floor(t)]:t<20?f[Math.floor(t-10)]:1, FA=[0,...bits(65,8).reverse(),1];
  const hear=e=>{ const T=1/(1+e/100), at=seq(10,i=>(i+.5)*T), v=at.map(t=>wire(t,FA)); return {at,v,ch:v.slice(1,9).reduce((a,b,i)=>a|b<<i,0),stop:v[9]}; };
  const M0=0b10110010, S0=0b01101001, ADDR=[[0x27,"화면"],[0x48,"온도 센서"],[0x68,"시계"],[0x50,"기억"],[0x33,""]], RIV=[0x48,0x23,0x50], AA=0x27;
  // 두 대장이 한 줄에 말할 때: 누구든 0으로 당기면 0. 1을 놓았는데 0이 보이면 물러나요
  const fight=memo(b=>{ const a=bits(AA,7), c=bits(b,7), ln=[]; let la=-1, lb=-1; for(let i=0;i<7;i++){ const x=la>=0?1:a[i], y=lb>=0?1:c[i], l=x&y; ln.push(l); if(la<0&&x!==l) la=i; if(lb<0&&y!==l) lb=i; } return {a,c,ln,la,lb}; });
  const SIZE_=[["온도 값",2],["작은 화면",1024],["사진",153600]], WAY=[["UART",n=>n*10/115200,"신호선 2가닥"],["I2C",n=>(n*9+11)/400000,"신호선 2가닥"],["SPI",n=>n*8/10e6,"신호선 4가닥"]];
  const noisy=memo((A,two)=>{ const r=rng(7); let bad=0; const N=5000; for(let i=0;i<N;i++){ const b=r()<.5?1:0, n=A*(r()+r()+r()-1.5)/1.5, e=A*.05*(2*r()-1), v=two?(b?3.3:-3.3)+e:(b?3.3:0)+n, got=v>(two?0:1.65)?1:0; if(got!==b) bad++; } return bad/N; });
  const MSG=[0x4F,0x4B], BITS=[...bits(MSG[0],8),...bits(MSG[1],8)], FLIPS=[[],[5],[5,11],[5,11,14]], mask=a=>a.reduce((m,i)=>m|1<<i,0), cnt=m=>seq(16,i=>m>>i&1).reduce((a,b)=>a+b), par=a=>a.reduce((x,y)=>x^y,0), crc=a=>{ let c=0; for(let k=0;k<a.length;k+=8){ c^=parseInt(a.slice(k,k+8).join(""),2); for(let i=0;i<8;i++) c=c&128?(c<<1^7)&255:c<<1&255; } return c; };
  const chk=S=>{ const got=BITS.map((b,i)=>b^(S.fl>>i&1)), f=S.way?crc:par, a=f(BITS), b=f(got); return {got,a,b,see:a!==b}; };
  const reset=S=>{ S.k=0; S.sh=0; S.bk=0; };
  return {id:"bus",title:"칩끼리 말하기",sub:"전선 한두 가닥으로 숫자를 주고받는 약속들이에요.",legend:SIM,key:"UART SPI I2C 직렬 통신 보레이트 주소 중재 차동 신호 패리티 CRC 버스",
    init:()=>({step:0,ch:0,k:0,e:0,sh:0,ad:1,rv:0,bk:0,sz:1,am:20,two:0,way:0,nf:1,fl:mask([5])}), enter:reset,
    changed:(S,k)=>{ if(k==="ch") S.k=0; if(k==="rv") S.bk=0; if(k==="nf") S.fl=mask(FLIPS[S.nf]); if(k==="fl") S.nf=cnt(S.fl); },
    acts:{uart:S=>{ S.k=S.k>=11?0:S.k+1; if(S.k===11) return false; }, spi:S=>{ S.sh=S.sh>=8?0:S.sh+1; if(S.sh===8) return false; }, bit:S=>{ S.bk=S.bk>=7?0:S.bk+1; if(S.bk===7) return false; }},
    goals:[["한 줄로 차례차례",0],["속도 맞추기",1],["박자를 같이 보내기",2],["주소로 부르기",3],["부딪혔을 때",4],["빠르기 견주기",5],["두 줄의 차이로 보내기",6],["틀렸는지 확인하기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["보낼 글자",`‘${CH[S.ch]}’ = ${CH[S.ch].charCodeAt(0)}`,0],["받은 비트",Math.max(0,Math.min(8,S.k-1))+" / 8",1]];
      if(s===1){ const h=hear(S.e); return [["받는 쪽 시계",S.e?`${Math.abs(S.e)}% ${S.e>0?"빠름":"느림"}`:"똑같음",0],["받은 글자",h.stop&&h.ch===65?"‘A’ 맞음":"깨짐",1]]; } if(s===2) return [["박자",S.sh+" / 8",1],["선","4가닥",0]];
      if(s===3) return [["부른 번호",hex(ADDR[S.ad][0]),0],["대답",ADDR[S.ad][1]||"없음",1]]; if(s===4){ const f=fight(RIV[S.rv]); return [["보낸 비트",S.bk+" / 7",0],["남은 대장",S.bk>f.la&&f.la>=0?"B":S.bk>f.lb&&f.lb>=0?"A":"A와 B",1]]; }
      if(s===5) return [["보낼 양",num(SIZE_[S.sz][1])+"바이트",0],["SPI로 1초에",(x=>x>=1e4?big(x):num(x))(1/WAY[2][1](SIZE_[S.sz][1]))+"번",1]]; if(s===6) return [["잡음",(S.am/10).toFixed(1)+"V",0],["틀린 비트",(noisy(S.am/10,S.two)*100).toFixed(1)+"%",1]];
      return [["뒤집힌 비트",cnt(S.fl)+"개",0],["받는 쪽",!S.fl?"이상 없음":chk(S).see?"알아챘어요":"몰랐어요",1]]; },
    steps:[
      {n:"한 줄로",k:"직접 해보기",h:"글자를 0과 1로 줄 세워 보내요",
       b:`<p>글자 하나는 비트 8개예요. 선 하나로 <b>하나씩 차례로</b> 보내요. 앞에 ‘시작’(0), 뒤에 ‘끝’(1)을 붙여요. 이 약속이 <b>UART</b>예요.</p>`,
       c:S=>ctl(picks("보낼 글자","ch",CH,S.ch)+GAP+playBtn("uart","보내기",420))+`<p>‘${CH[S.ch]}’는 ${CH[S.ch].charCodeAt(0)}번, 이진수로 <b>${bin(CH[S.ch].charCodeAt(0),8)}</b>이에요. 선에는 <b>맨 뒷자리부터</b> 나가서 거꾸로 보여요.</p>`,
       r:`쉬는 동안 선은 1이에요. 1에서 0으로 뚝 떨어지는 순간이 ‘이제 시작’이라는 신호예요.`,
       scene:S=>{ const f=frame(CH[S.ch]), lb=["쉼","시작",...f.slice(2,10).map(String),"끝","쉼"], a=chip("a",-160,85,"칩 A"), b=chip("b",130,253,"칩 B",{m:"acc"}), s=K.pan("scr",0,35,600,190,{lanes:[{n:"보낸 선",v:f,c:"sun",t:lb},{n:"받은 비트",v:f.map((x,i)=>i<=S.k?x:null),c:"acc",t:lb.map((t,i)=>i<=S.k&&i>1&&i<10?t:"")}],cur:(S.k+1)/12}); return {B:[s,a,b],L:[under(a,"보내는 칩"),under(b,S.k===11?`‘${CH[S.ch]}’ 받았어요!`:"받는 칩",{tone:S.k===11?"ok":"mute"})],W:[{...link(a,b),flow:S.k>0&&S.k<11?go2(1.2):null}],V:K.view(s)}; }},
      {n:"속도 맞추기",k:"직접 해보기",h:"시계가 어긋나면 글자가 깨져요",legend:"‘A’를 연달아 보내는 모습이에요. 점은 받는 쪽이 읽는 순간이에요.",
       b:`<p>UART는 박자를 따로 보내지 않아요. 그래서 둘이 <b>같은 빠르기</b>를 미리 약속해요. 받는 쪽은 시작부터 자기 시계로 세어 칸 가운데를 읽어요.</p>`,
       c:S=>{ const h=hear(S.e); return ctl(range("받는 쪽 시계","e",S.e,-10,10,1,(S.e>0?"+":"")+S.e+"%","느림","빠름"))+`<p>${h.stop&&h.ch===65?S.e?"조금 어긋났지만 끝까지 제 칸 안에서 읽었어요.":"칸 한가운데를 읽어요. 가장 안전해요.":`뒤로 갈수록 어긋남이 쌓여요. ${h.stop?"":"‘끝’ 자리가 0이라 <b>잘못 온 것</b>을 알아채요."}${h.ch!==65?` 읽은 비트도 ${h.ch.toString(2).padStart(8,"0")}으로 달라졌어요.`:""}`}</p>`; },
       r:`글자마다 시작 신호에서 다시 맞추니 어긋남이 다음 글자로 넘어가지 않아요. 그래도 두 시계를 2% 안쪽으로 맞추면 마음이 놓여요.`,
       scene:S=>{ const h=hear(S.e), N=480, sp=11.6, v=seq(N,i=>wire(i/N*sp-.6,FA)), ok=[...FA], s=K.pan("scr",0,60,620,170,{lanes:[{n:"선",v,c:"mute",m:h.at.map((t,i)=>[(t+.6)/sp,h.v[i]===ok[i]?"ok":"bad"]),t:[]}],nw:44,band:[[.6/sp,1.6/sp,"violet"],[9.6/sp,10.6/sp,"violet"]],ti:"보라색 칸: 시작과 끝"}), a=part("clock","ca",...K.at(-170,170),{t:.25}), b=part("clock","cb",...K.at(170,170),{t:.25*(1+S.e/100),st:h.stop&&h.ch===65?"ok":"bad"}); return {B:[s,a,b],L:[under(a,"보내는 시계"),under(b,"받는 시계",{tone:h.stop&&h.ch===65?"ok":"bad"})],V:K.view(s)}; }},
      {n:"박자도 함께",k:"직접 해보기",h:"똑딱 신호를 같이 보내요",
       b:`<p><b>SPI</b>는 박자 선을 따로 둬요. 똑딱 한 번에 한 칸씩 밀려서, 두 칩이 <b>동시에</b> 주고받아요. 속도를 미리 맞출 필요가 없어요.</p>`,
       c:S=>ctl(act("spi",S.sh>=8?"처음부터":"똑딱 한 번")+playBtn("spi","끝까지 돌리기",520,1))+`<p>${S.sh===0?"위는 칩 A, 아래는 칩 B의 숫자예요.":S.sh<8?`${S.sh}개씩 건너갔어요. 나간 만큼 들어와요.`:"여덟 번 만에 두 칩의 숫자가 <b>통째로 바뀌었어요.</b>"}</p>`,
       r:`박자 선, 보내는 선, 받는 선에 ‘너에게 말하는 거야’ 하고 고르는 선까지 보통 4가닥이에요. 칩이 늘면 고르는 선도 늘어요.`,
       scene:S=>{ const pos=j=>{ j=(j+16)%16; return j<8?[-196+j*56,-85]:[-196+(15-j)*56,85]; }, B=[part("circuit5Board","ra",0,-85,{w:480,d:78,h:8,screw:0}),part("circuit5Board","rb",0,85,{w:480,d:78,h:8,screw:0,col:"gray"})], m=bits(M0,8), s=bits(S0,8);
         for(let i=0;i<8;i++) for(const [t,v,j] of [["m",m[7-i],i],["s",s[7-i],8+i]]){ const [x,y]=pos(j+S.sh); B.push({id:t+i,x:x-21,y:y-21,z:8,w:42,d:42,h:22,top:String(v),ts:22,tone:t==="m"?"sun":"acc"}); }
         return {B,L:[{id:"la",x:-240,y:-85,z:8,dy:-44,text:"칩 A",tone:""},{id:"lb",x:-240,y:85,z:8,dy:-44,text:"칩 B",tone:""},{id:"w1",x:262,y:0,z:0,dy:0,text:"A가 보내는 선",tone:"mute"}],W:[{p:[[248,-85,4],[285,-85,4],[285,85,4],[248,85,4]],tone:"road",arrow:1},{p:[[-248,85,4],[-285,85,4],[-285,-85,4],[-248,-85,4]],tone:"road",arrow:1}]}; }},
      {n:"주소로 부르기",k:"직접 해보기",h:"두 가닥에 여럿이 매달려요",legend:"부품에 흔히 쓰이는 번호예요. 제품에 따라 달라요.",
       b:`<p><b>I2C</b>는 두 가닥에 칩을 여러 개 매달아요. 먼저 <b>번호(주소)</b>를 부르면, 그 번호를 가진 칩만 대답해요.</p>`,
       c:S=>{ const [a,n]=ADDR[S.ad]; return ctl(picks("누구를 부를까요?","ad",ADDR.map(x=>hex(x[0])),S.ad))+`<p>선에 <b>${bin(a,7)}</b>을 보내요. ${n?`‘${n}’만 선을 0으로 당겨서 <b>“저예요!”</b> 하고 대답해요.`:"아무도 선을 당기지 않아요. <b>없는 번호</b>이거나 선이 빠진 거예요."}</p>`; },
       r:`번호가 7비트라 128가지예요. 같은 번호의 칩 두 개를 매달면 둘이 함께 대답해서 섞여요.`,
       scene:S=>{ const m=part("ic","ms",-300,0,{text:"대장",n:4}), X=[-140,0,140,280], D=[part("monitor","d0",X[0],115,{icon:"star",w:104,h:90}),part("tr","d1",X[1],115,{text:"온도"}),part("clock","d2",X[2],115,{t:.2}),part("chip","d3",X[3],115,{icon:"save",m:"violet"})], W=[{p:[[-236,-12,2],[330,-12,2]],tone:"road",flow:go2(2.4,"sun",3)},{p:[[-236,12,2],[330,12,2]],tone:"road"}]; X.forEach((x,i)=>{ const top=D[i].y-8; W.push({p:[[x-12,-12,2],[x-12,top,2]],tone:"road"},{p:[[x+12,12,2],[x+12,top,2]],tone:"road",flow:i===S.ad?{n:2,dur:1,tone:"green",rev:1}:null}); });
         return {B:[m,...D],L:[...D.map((d,i)=>under(d,i===S.ad?"저예요!":hex(ADDR[i][0]),{tone:i===S.ad?"ok":"mute"})),K.top(m,`${hex(ADDR[S.ad][0])} 나와요`,{tone:"sun"}),...(S.ad===4?[{id:"no",x:330,y:0,z:0,dy:-28,text:"대답 없음",tone:"bad"}]:[])],W}; }},
      {n:"부딪히면",k:"직접 해보기",h:"둘이 동시에 말하면 누가 이길까요?",
       b:`<p>이 선은 가만두면 1, 누구든 당기면 0이에요. 1을 보냈는데 <b>0이 보이면</b> 다른 이가 말하는 중이니 조용히 물러나요.</p>`,
       c:S=>{ const f=fight(RIV[S.rv]), i=S.bk-1, w=f.la>=0?"B":"A", at=Math.max(f.la,f.lb); return ctl(picks("B가 부르는 번호","rv",RIV.map(hex),S.rv)+GAP+act("bit",S.bk>=7?"처음부터":"한 비트 보내기")+playBtn("bit","끝까지 보내기",600,1))+`<p>${S.bk===0?`A는 ${hex(AA)}을 불러요. 둘이 똑같이 시작해요.`:i<at?"아직 둘이 같은 비트를 보내서 서로 모르고 있어요.":i===at?`여기서 갈렸어요! ${w==="A"?"B":"A"}는 1을 놓았는데 선이 0이라 <b>물러나요.</b>`:`${w}의 말은 <b>하나도 안 깨지고</b> 끝까지 가요.`}</p>`; },
       r:`이렇게 다툼을 푸는 걸 중재라고 해요. 자동차 안의 통신 CAN도 같은 꾀를 써요.`,
       scene:S=>{ const f=fight(RIV[S.rv]), k=S.bk, i=k-1, cut=(a,l)=>a.map((x,j)=>j>=k?null:l>=0&&j>l?1:x), lab=(a,l)=>a.map((x,j)=>j>=k?"":l>=0&&j>l?"쉼":String(x)), s=K.pan("scr",115,130,420,280,{lanes:[{n:"A",v:cut(f.a,f.la),c:"sun",t:lab(f.a,f.la)},{n:"B",v:cut(f.c,f.lb),c:"violet",t:lab(f.c,f.lb)},{n:"선",v:f.ln.map((x,j)=>j<k?x:null),c:"ok",t:f.ln.map((x,j)=>j<k?String(x):"")}],nw:34,cur:k/7});
         const pull=(a,l)=>i>=0&&!(l>=0&&i>l)&&a[i]===0, A=part("sw","sa",...K.at(-235,-35),{on:pull(f.a,f.la)}), B2=part("sw","sb",...K.at(-235,95),{on:pull(f.c,f.lb)}), l=part("led","ln",...K.at(-110,215),{c:"green",b:i<0?1:f.ln[i]}), out=(l,j)=>l>=0&&i>=l; return {B:[s,A,B2,l],L:[above(A,out(f.la)?"A 물러남":pull(f.a,f.la)?"A 당김":"A 놓음",{tone:out(f.la)?"bad":"sun"}),above(B2,out(f.lb)?"B 물러남":pull(f.c,f.lb)?"B 당김":"B 놓음",{tone:out(f.lb)?"bad":"sun"}),under(l,`선: ${i<0?1:f.ln[i]}`)],V:K.view(s)}; }},
      {n:"빠르기",k:"직접 해보기",h:"같은 양을 보내면 얼마나 걸릴까요?",legend:"UART 초당 115,200비트, I2C 40만, SPI 1,000만으로 계산했어요. 기둥은 한 칸 높아질 때마다 10배예요.",
       b:`<p>1바이트를 보내는 데 UART는 10번, I2C는 대답까지 <b>9번</b>, SPI는 8번 신호가 들어요. 1초에 보내는 신호의 수도 달라요.</p>`,
       c:S=>{ const n=SIZE_[S.sz][1]; return ctl(picks("무엇을 보낼까요?","sz",SIZE_.map(x=>x[0]),S.sz))+table(["","계산","걸리는 시간"],WAY.map(([t,f],i)=>[`<b>${t}</b>`,[`${num(n)} × 10 ÷ 115,200`,`(${num(n)} × 9 + 11) ÷ 40만`,`${num(n)} × 8 ÷ 1,000만`][i],`<b>${dur(f(n))}</b>`]))+`<p>${["온도처럼 작은 값은 어느 쪽이든 순식간이에요. 선이 적은 쪽이 편해요.","움직이는 그림은 1초에 30번쯤 바꿔요. 느린 쪽은 1초에 "+Math.floor(1/WAY[0][1](1024))+"번뿐이에요.","사진처럼 큰 것은 SPI같이 빠른 길이 어울려요."][S.sz]}</p>`; },
       scene:S=>{ const n=SIZE_[S.sz][1], t=WAY.map(w=>w[1](n)), h=t.map(x=>30+Math.max(0,Math.log10(x/1e-6)*25)), B=t.map((x,i)=>part("bar","t"+i,-170+i*170,0,{w:92,d:92,h:h[i],m:["steel","sun","acc"][i],grow:1})); return {B,L:[...B.map((b,i)=>above(b,dur(t[i]),{tone:i===2?"sun":""})),...B.map((b,i)=>under(b,`${WAY[i][0]} · ${WAY[i][2]}`))],V:[[-170,0,190]]}; }},
      {n:"두 줄의 차이",k:"직접 해보기",h:"멀리 갈 땐 짝을 지어 보내요",legend:"같은 비트 5,000개를 보내 틀린 비율을 셌어요. 초록 띠는 맞은 칸, 빨간 띠는 틀린 칸이에요.",
       b:`<p>긴 선에는 잡음이 붙어요. 그래서 한 줄에는 신호를, 다른 줄에는 <b>뒤집은 신호</b>를 보내요. 잡음은 두 줄에 똑같이 붙으니, <b>빼면</b> 지워져요.</p>`,
       c:S=>ctl(range("선에 붙는 잡음","am",S.am,0,40,2,(S.am/10).toFixed(1)+"V","조용함","시끄러움")+picks("보내는 방법","two",["한 줄","두 줄의 차이"],S.two))+`<p>${S.two?"두 줄이 함께 출렁여도 <b>차이</b>는 거의 그대로예요.":noisy(S.am/10,0)?"잡음이 0과 1의 가운데(1.65V)를 넘나들어서 틀려요. 두 줄로 바꿔 보세요.":"아직은 0과 1이 잘 구별돼요. 잡음을 키워 보세요."}</p>`,
       r:`USB, 랜선, 자동차 통신이 이렇게 보내요. 두 줄을 꼬아 두면 잡음이 더 똑같이 붙어요.`,
       scene:S=>{ const A=S.am/10, d=[1,0,1,1,0,0,1,0,1,0,0,1], r=rng(3), M=d.length*24, nz=seq(M,i=>A*(.62*Math.sin(i*.093+.6)+.38*Math.sin(i*.31+2))), rr=seq(M,()=>r()-.5), sig=seq(M,i=>d[Math.floor(i/24)]*3.3), one=sig.map((v,i)=>v+nz[i]), two=sig.map((v,i)=>3.3-v+nz[i]), df=one.map((v,i)=>v-two[i]+A*.08*rr[i]), n=v=>(v+4)/11.4, got=d.map((b,k)=>{ const i=k*24+12; return (S.two?df[i]>0:one[i]>1.65)?1:0; }), band=d.map((b,k)=>[k/12,(k+1)/12,got[k]===b?"ok":"bad"]);
         const L=[{n:"보낸 비트",v:sig.map(v=>v/3.3),c:"mute",t:d.map(String)},{n:S.two?"첫째 줄":"도착한 선",v:one.map(n),c:"sun"},...(S.two?[{n:"뒤집은 줄",v:two.map(n),c:"violet"},{n:"뺀 값",v:df.map(v=>(v+4)/8),c:"acc"}]:[]),{n:"읽은 비트",v:seq(M,i=>got[Math.floor(i/24)]),c:"ok",t:got.map(String)}], s=K.pan("scr",0,165,620,S.two?350:290,{lanes:L,band}); return {B:[s],L:[],V:[...K.view(s),[...K.at(0,-185),0]]}; }},
      {n:"맞게 왔나",k:"직접 해보기",h:"확인 숫자를 덧붙여 보내요",legend:"‘OK’ 두 글자를 보내요. 확인 비트는 멀쩡히 왔다고 보고 계산했어요.",
       b:`<p>보내는 쪽이 <b>확인 숫자</b>를 붙이면, 받는 쪽도 똑같이 계산해 견줘 봐요. 1이 짝수 개인지 보는 <b>패리티</b>와, 나눗셈의 나머지를 쓰는 <b>CRC</b>가 있어요.</p>`,
       c:S=>{ const q=chk(S), w=v=>S.way?hex(v):v; return ctl(picks("확인 방법","way",["패리티","CRC-8"],S.way)+picks("오는 길에 뒤집힌 비트","nf",["없음","1개","2개","3개"],S.nf))+`<p>붙어 온 값 <b>${w(q.a)}</b>, 다시 계산한 값 <b>${w(q.b)}</b>. ${!S.fl?"똑같아요. 그대로 써요.":q.see?"달라요! 다시 보내 달라고 해요.":"똑같아서 <b>틀린 줄 몰라요.</b> 짝수 개가 뒤집히면 패리티는 속아요."}</p>`; },
       scene:S=>{ const q=chk(S), B=[], c=S.way?bits(q.a,8):[q.a]; q.got.forEach((v,i)=>{ const f=S.fl>>i&1; B.push({id:"d"+i,x:-226+(i%8)*56,y:-95+Math.floor(i/8)*74,z:0,w:46,d:46,h:f?34:20,top:String(v),ts:22,tone:f?"bad":"",hit:["fl",S.fl^(1<<i)]}); }); c.forEach((v,i)=>B.push({id:"c"+i,x:-226+i*56,y:75,z:0,w:46,d:46,h:20,top:String(v),ts:22,tone:"sun"})); return {B,L:[{id:"o",x:-262,y:-72,z:10,dy:-34,text:"‘O’",tone:"mute"},{id:"k",x:-262,y:2,z:10,dy:-34,text:"‘K’",tone:"mute"},{id:"c",x:-262,y:98,z:10,dy:-30,text:"확인",tone:"sun"},{id:"res",x:250,y:20,z:0,dy:0,text:!S.fl?"이상 없음":q.see?"다시 보내 주세요":"속았어요",tone:!S.fl||q.see?"ok":"bad"}],V:[[230,110,0]]}; }}
    ]};
})();

const PCB=(()=>{
  const K=ART.circuit5Panel.kit, B5="circuit5Board", T5="circuit5Tool";
  // 1. 빵판과 기판
  const BB=(S)=>{ const loose=S.shake&&!S.pcb; return part(B5,"pb",0,0,{w:360,d:220,h:10,col:S.pcb?"green":"gray",screw:S.pcb?1:0,els:S.pcb?[{k:"t",a:[[.12,.3],[.38,.3]],g:5},{k:"t",a:[[.62,.3],[.85,.3],[.85,.62]],g:5},{k:"t",a:[[.5,.48],[.5,.62],[.65,.62]]},{k:"t",a:[[.12,.75],[.85,.75]],g:6},{k:"o",x:.12,y:.3},{k:"o",x:.12,y:.75},{k:"ic",x:.5,y:.3,w:110,d:54,n:4,t:"칩"},{k:"r",x:.72,y:.62,l:34,d:14,m:"card"},{k:"led",x:.85,y:.62,c:"red",b:1},{k:"txt",x:.24,y:.9,t:"구리 길",fs:15}]
    :[...seq(9,i=>({k:"dot",x:.08+i*.105,y:.12,r:3,c:"#8391a3"})),...seq(9,i=>({k:"dot",x:.08+i*.105,y:.9,r:3,c:"#8391a3"})),{k:"ic",x:.5,y:.3,w:110,d:54,n:4,t:"칩"},{k:"r",x:.72,y:.62,l:34,d:14,m:"card"},{k:"led",x:.85,y:.62,c:"red",b:loose?0:1},{k:"t",a:[[.12,.12],[.12,.05],[.3,.05],[.3,.3]],c:"#d1382e",g:5},{k:"t",a:[[.62,.3],[.62,.18],[.85,.18],[.85,.5]],c:"#2f67c4",g:5},{k:"t",a:[[.5,.48],[.5,.62],[.62,.62]],c:"#3f9a55",g:5},...(loose?[{k:"t",a:[[.85,.72],[.95,.72],[1.02,.6]],c:"#f2c22e",g:5},{k:"x",x:.95,y:.72,r:14}]:[{k:"t",a:[[.85,.72],[.85,.9]],c:"#f2c22e",g:5}]),{k:"t",a:[[.12,.9],[.12,.75],[.4,.75],[.4,.9]],c:"#1f1f1f",g:5}]}); };
  // 2. 길 너비와 전류(IPC-2221 어림식, 바깥층, 구리 35µm, 길이 50mm)
  const MIL=1/0.0254, heat=(w,I)=>Math.pow(I/(.048*Math.pow(w*MIL*1.378,.725)),1/.44), ohm=w=>1.72e-8*.05/(w*1e-3*35e-6);
  // 4. 자리 정하기: 자리 6곳(3×2), 0번은 가장자리 커넥터 자리. 선마다 [ㄱ,ㄴ,무게]
  const SLOT=[[0,0],[20,0],[40,0],[0,20],[20,20],[40,20]], PN=["USB","칩","수정","콘덴서","센서","LED"], NET=[[0,1,1],[1,2,3],[1,3,3],[0,3,1],[1,4,1],[1,5,1]];
  const LAY=[[0,5,3,4,1,2],[0,2,1,4,3,5],[0,1,2,3,4,5]], LN=["아무렇게나","칩만 가운데","칩 곁에 수정·콘덴서"];
  const len=L=>{ const at=[]; L.forEach((p,s)=>at[p]=SLOT[s]); return NET.reduce((a,[u,v,k])=>a+k*(Math.abs(at[u][0]-at[v][0])+Math.abs(at[u][1]-at[v][1])),0); };
  const best=memo(()=>{ let b=1e9; const perm=(a,i)=>{ if(i===a.length){ b=Math.min(b,len([0,...a])); return; } for(let j=i;j<a.length;j++){ [a[i],a[j]]=[a[j],a[i]]; perm(a,i+1); [a[i],a[j]]=[a[j],a[i]]; } }; perm([1,2,3,4,5],0); return b; });
  // 5. 납땜: 납이 녹는 온도 217℃(무연 납), 땜 자리는 인두보다 약 50℃ 낮게 다가가요
  const MELT=217, joint=(Ti,t)=>25+(Ti-75)*(1-Math.exp(-t/1.1)), solder=S=>{ const Ti=S.ti, t=S.tt/10, top=joint(Ti,t), on=top<MELT?0:t+1.1*Math.log(1-(MELT-25)/(Ti-75)); const kind=top<MELT?0:on<.8?1:Ti>=400&&t>=4?3:2; return {top,on:Math.max(0,on),kind}; };
  const SAY=["납이 녹지 않아요. 붙지 않아요.","겉만 녹다 말았어요. <b>차가운 납땜</b>이라 잘 떨어져요.","납이 고르게 흘러 매끈한 산 모양이 됐어요. <b>좋은 납땜</b>이에요.","너무 뜨겁게 오래 댔어요. 구리 자리가 <b>들뜨고</b> 기판이 탈 수 있어요."];
  // 6. 굽는 길: 시간(초)에 따른 온도
  const prof=t=>t<90?25+125*t/90:t<180?150+30*(t-90)/90:t<225?180+65*(t-180)/45:t<240?245-15*(t-225)/15:Math.max(40,230-1.6*(t-240)), ZONE=[[0,90,"데우기"],[90,180,"고르게"],[180,240,"녹이기"],[240,300,"식히기"]];
  // 7. 열 빠지는 길(어림): 공기로 15 W/m²K, 칩 속 20 K/W, 아래 구리판 16cm²
  const AREA=[1,4,16], warm=S=>{ const top=1/(15*2*AREA[S.ar]*1e-4), fr=1.6e-3/(.3*25e-6), via=1.6e-3/(390*Math.PI*.3e-3*25e-6), thru=S.via?1/(1/fr+9/via):fr, bot=1/(15*2*16e-4), R=20+1/(1/top+1/(thru+bot)); return {R,T:25+S.pw/10*R}; };
  // 8. 검사: 6곳 가운데 2곳이 잘못됐어요
  const SPOT=["좋아요","다리 붙음","좋아요","좋아요","납 없음","좋아요"], NJ=[100,500,2000];
  return {id:"pcb",title:"기판 만들기",sub:"전선 대신 구리 길을 깔고, 부품을 얹어 굽고, 검사해요.",legend:SIM,key:"PCB 인쇄 회로 기판 패턴 비아 층 배치 납땜 리플로 열 비아 검사 수율",
    init:()=>({step:0,pcb:0,shake:0,tw:5,ti:20,lay:1,pl:0,ti2:350,tt:30,rt:200,pw:10,ar:1,via:0,cam:0,nj:1}), enter:S=>{ S.shake=0; },
    acts:{shake:S=>{ S.shake=S.shake?0:1; }},
    goals:[["전선을 구리 길로",0],["길 너비와 전류",1],["여러 층과 구멍",2],["부품 놓는 순서",3],["손으로 납땜하기",4],["한꺼번에 굽기",5],["열을 빼는 길",6],["검사하기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["이어 주는 곳",S.pcb?"구리 길 5줄":"꽂은 전선 5가닥",0],["흔들면",S.shake?S.pcb?"그대로":"빠짐":"–",1]];
      if(s===1){ const d=heat(S.tw/10,S.ti/4); return [["더 뜨거워짐",d>100?"100℃ 넘게":"+"+Math.round(d)+"℃",1],["50mm 길의 저항",(ohm(S.tw/10)*1000).toFixed(0)+"mΩ",0]]; } if(s===2) return [["층",[1,2,4][S.lay]+"층",0],["엇갈린 길",S.lay?"구멍으로 비켜 감":"부딪힘",1]];
      if(s===3) return [["길이 점수",num(len(LAY[S.pl])),1],["가장 짧은 배치",num(best()),0]]; if(s===4){ const q=solder({ti:S.ti2,tt:S.tt}); return [["땜 자리 최고 온도",Math.round(q.top)+"℃",0],["녹아 있던 시간",q.on.toFixed(1)+"초",1]]; }
      if(s===5) return [["시간",S.rt+"초",0],["기판 온도",Math.round(prof(S.rt))+"℃",1]]; if(s===6){ const q=warm(S); return [["칩 온도",Math.round(q.T)+"℃",1],["열 저항",Math.round(q.R)+"℃/W",0]]; }
      return [["본 곳",S.cam+1+" / 6",0],["좋은 기판",pct(Math.pow(.999,NJ[S.nj])),1]]; },
    steps:[
      {n:"구리 길",k:"직접 해보기",h:"꽂은 전선 대신 판에 새긴 길",
       b:`<p>빵판에 전선을 꽂으면 빨리 만들 수 있지만, 흔들리면 빠져요. <b>인쇄 회로 기판</b>(PCB)은 판에 붙은 <b>구리 길</b>이 전선 노릇을 해요.</p>`,
       c:S=>ctl(picks("무엇으로 만들까요?","pcb",["빵판","기판"],S.pcb)+GAP+act("shake",S.shake?"가만히 두기":"흔들어 보기"))+`<p>${S.shake?S.pcb?"부품이 납으로 붙어 있어서 <b>그대로</b>예요.":"전선 하나가 빠져서 <b>불이 꺼졌어요.</b>":S.pcb?"전선이 없어 깔끔하고, 똑같이 많이 찍어 낼 수 있어요.":"전선이 이리저리 지나가요. 시험해 볼 때 좋아요."}</p>`,
       r:`기판은 유리 섬유를 굳힌 판에 얇은 구리를 붙이고, 필요 없는 구리를 녹여 길만 남겨 만들어요.`,
       scene:S=>{ const b=BB(S); return {B:[b],L:[under(b,S.pcb?"인쇄 회로 기판":"빵판과 전선",{tone:S.shake&&!S.pcb?"bad":"mute"})]}; }},
      {n:"길 너비",k:"직접 해보기",h:"전류가 크면 길을 넓혀요",legend:"IPC-2221의 어림식(바깥층, 구리 35µm)으로 계산했어요.",
       b:`<p>구리 길도 저항이 조금 있어서 전류가 흐르면 <b>뜨거워져요.</b> 좁은 길에 큰 전류가 흐르면 더 뜨거워요. 그래서 전원 길은 넓게 그려요.</p>`,
       c:S=>{ const d=heat(S.tw/10,S.ti/4); return ctl(range("길 너비","tw",S.tw,2,30,1,(S.tw/10).toFixed(1)+"mm","0.2mm","3mm")+range("흐르는 전류","ti",S.ti,2,20,1,(S.ti/4).toFixed(2).replace(/\.?0+$/,"")+"A","0.5A","5A"))+`<p>${d>100?"주변보다 <b>100℃ 넘게</b> 뜨거워져요. 길이 타 버릴 수 있어요.":d>20?`주변보다 <b>${Math.round(d)}℃</b> 뜨거워져요. 길을 넓혀 보세요.`:`주변보다 ${Math.max(1,Math.round(d))}℃쯤만 올라서 괜찮아요.`}</p>`; },
       r:`흔히 10℃쯤 오르는 너비를 골라요. 길이 같아도 두꺼운 구리를 쓰면 덜 뜨거워져요.`,
       scene:S=>{ const w=S.tw/10, d=heat(w,S.ti/4), g=Math.max(2,w*12), c=d>100?"#ff6b57":d>20?"#ffb347":"#e9b06a", b=part(B5,"pb",0,0,{w:380,d:170,h:10,els:[{k:"t",a:[[.12,.5],[.88,.5]],g,c},{k:"o",x:.1,y:.5,r:Math.max(8,g*.7)},{k:"o",x:.9,y:.5,r:Math.max(8,g*.7)},...(d>20?seq(4,i=>({k:"heat",x:.25+i*.17,y:.5,r:26+Math.min(40,d/3),b:Math.min(1,d/90)})):[]),...(d>100?[{k:"burn",x:.55,y:.5,r:16}]:[])]}), m=part("bar","dt",250,-150,{w:56,d:56,h:Math.min(160,d*1.4+4),m:d>100?"bad":d>20?"sun":"acc",grow:1}); return {B:[b,m],L:[above(m,d>100?"100℃ 넘게":"+"+Math.round(d)+"℃",{tone:d>20?"bad":""}),under(m,"오른 온도"),{id:"wl",x:0,y:0,z:10,dy:-38,text:`${w.toFixed(1)}mm에 ${(S.ti/4)}A`,tone:"mute"}]}; }},
      {n:"층과 구멍",k:"직접 해보기",h:"엇갈리는 길은 다른 층으로",
       b:`<p>한 판 위에서 두 길이 엇갈리면 <b>합선</b>이에요. 그래서 판의 뒷면, 속에도 구리를 깔아 <b>층</b>을 만들고, 작은 <b>구멍</b>(비아)으로 층을 오가요.</p>`,
       c:S=>ctl(picks("기판의 층","lay",["1층","2층","4층"],S.lay))+`<p>${["빨간 길과 파란 길이 <b>부딪혀서</b> 하나로 붙어 버려요.","파란 길이 구멍으로 <b>뒷면에 내려가</b> 빨간 길 밑을 지나요.","속의 두 층은 통째로 <b>전원</b>과 <b>땅</b>으로 깔아요. 부품마다 가까운 구멍으로 바로 닿아요."][S.lay]}</p>`,
       r:`휴대폰 기판은 10층이 넘기도 해요. 층을 늘리면 작게 만들 수 있지만 값이 올라요.`,
       scene:S=>{ const n=[1,2,4][S.lay], gap=70, B=[], L=[], W=[], nm=["앞면","땅","전원","뒷면"]; for(let i=0;i<n;i++){ const z=(n-1-i)*gap, last=i===n-1&&n>1, mid=n===4&&(i===1||i===2), els=[]; if(i===0){ els.push({k:"t",a:[[.1,.3],[.9,.3]],c:"#ff8a78",g:6}); if(n===1) els.push({k:"t",a:[[.5,.08],[.5,.92]],c:"#7cc4ff",g:6},{k:"x",x:.5,y:.3,r:16}); else els.push({k:"t",a:[[.5,.08],[.5,.17]],c:"#7cc4ff",g:6},{k:"o",x:.5,y:.17,r:7},{k:"t",a:[[.5,.43],[.5,.92]],c:"#7cc4ff",g:6},{k:"o",x:.5,y:.43,r:7}); }
           if(last) els.push({k:"t",a:[[.5,.17],[.5,.43]],c:"#7cc4ff",g:6},{k:"o",x:.5,y:.17,r:7},{k:"o",x:.5,y:.43,r:7}); if(mid) els.push({k:"o",x:.5,y:.17,r:7,c:"#c07f3d"},{k:"o",x:.5,y:.43,r:7,c:"#c07f3d"}); B.push({...part(B5,"ly"+i,0,0,{w:330,d:210,h:8,col:mid?"copper":"green",screw:0,els}),z,delay:i*80}); L.push({id:"ln"+i,x:-165,y:105,z,dy:-6,text:i===0?"앞면":last?"뒷면":nm[i],tone:"mute"}); }
         if(n>1) for(const y of [-69,-14]) W.push({p:[[0,y,(n-1)*gap],[0,y,8]],tone:"sun",over:1});
         return {B,L,W,V:[[0,0,(n-1)*gap+20]]}; }},
      {n:"놓는 순서",k:"직접 해보기",h:"꼭 붙어야 할 것부터 자리를 잡아요",legend:"자리 사이를 가로세로로 잰 길이에, 수정과 콘덴서 길은 세 배로 쳐서 더했어요.",
       b:`<p>꽂는 곳(커넥터)은 가장자리에 고정해요. 그다음 가장 큰 <b>칩</b>을 놓고, 칩 바로 곁에 있어야 하는 <b>수정</b>과 <b>콘덴서</b>를 붙여요. 나머지는 그 뒤에요.</p>`,
       c:S=>ctl(picks("배치","pl",LN,S.pl))+`<p>길이 점수 <b>${num(len(LAY[S.pl]))}</b> (가장 짧게는 ${num(best())}). ${["길이 길게 엇갈려요. 박자 신호가 멀리 돌면 잡음이 붙어요.","칩이 가운데라 많이 줄었지만, 수정과 콘덴서가 멀어요.","꼭 가까워야 할 것부터 놓았더니 <b>가장 짧아요.</b>"][S.pl]}</p>`,
       r:`실제로는 열이 나는 부품을 떼어 놓고, 사람이 만질 버튼은 손 닿는 쪽에 두는 것까지 함께 따져요.`,
       scene:S=>{ const L0=LAY[S.pl], at=[]; L0.forEach((p,s)=>at[p]=s); const X=s=>.17+(s%3)*.33, Y=s=>.27+Math.floor(s/3)*.46, look=[{k:"box",w:44,d:36,h:16,t:"USB"},{k:"ic",w:76,d:50,n:5,t:"칩"},{k:"box",w:40,d:20,h:14,m:"steel",t:"수정",fs:11},{k:"cap",r:13,h:30},{k:"ic",w:44,d:30,n:3,m:"acc",t:"센서",fs:11},{k:"led",c:"green",b:1,r:10}];
         const els=[...NET.map(([u,v,k])=>({k:"t",a:[[X(at[u]),Y(at[u])],[X(at[v]),Y(at[u])],[X(at[v]),Y(at[v])]],g:k>1?5:3,c:k>1?"#ffd35c":"#e9b06a"})),...PN.map((_,i)=>({...look[i],x:X(at[i]),y:Y(at[i])}))], b=part(B5,"pb",0,0,{w:400,d:250,h:10,els}); return {B:[b],L:PN.map((t,i)=>({id:"n"+i,x:-200+X(at[i])*400,y:-125+Y(at[i])*250,z:10,dy:44,text:t,tone:i===2||i===3?"sun":"mute"}))}; }},
      {n:"납땜",k:"직접 해보기",h:"알맞은 온도로 알맞은 만큼",legend:"땜 자리가 인두보다 약 50℃ 낮게 데워진다고 보고 계산했어요.",
       b:`<p><b>납땜</b>은 녹인 납으로 부품 다리와 구리를 붙이는 일이에요. 흔히 쓰는 무연 납은 <b>217℃</b>쯤에서 녹아요. 인두로 자리를 데우고 납을 녹여 흘려요.</p>`,
       c:S=>{ const q=solder({ti:S.ti2,tt:S.tt}); return ctl(range("인두 온도","ti2",S.ti2,250,450,10,S.ti2+"℃","250℃","450℃")+range("대고 있는 시간","tt",S.tt,5,60,5,S.tt/10+"초","0.5초","6초"))+`<p>${SAY[q.kind]}</p>`; },
       r:`손으로 할 때는 인두를 330~370℃쯤에 두고 2~4초 대는 경우가 많아요. 연기는 마시지 않게 해요.`,
       scene:S=>{ const q=solder({ti:S.ti2,tt:S.tt}), b=part(B5,"pb",...K.at(-130,120),{w:260,d:170,h:10,els:[{k:"o",x:.5,y:.5,r:20},...(q.kind===3?[{k:"burn",x:.5,y:.5,r:24}]:[]),...(q.kind?[{k:"blob",x:.5,y:.5,r:q.kind===1?12:17,h:q.kind===1?26:18,c:q.kind===1?"#9aa4ad":"#dfe6ee"}]:[{k:"dot",x:.5,y:.5,r:3,c:"#c3ccd6"}]),{k:"box",x:.5,y:.5,w:5,d:5,h:40,m:"steel"}]}), ir=part(T5,"iron",b.x+b.w/2+14,b.y+b.d/2-10,{kind:"iron",hot:1,z:10}); ir.z=10;
         const T=seq(61,i=>joint(S.ti2,Math.min(i/10,S.tt/10))*(i/10>S.tt/10?Math.exp(-(i/10-S.tt/10)/2):1)), s=K.pan("scr",140,120,320,240,{gr:[{v:T.map(v=>v/460),c:"sun",n:"땜 자리 온도"}],hl:[[MELT/460,"acc","217℃"]],xt:["0초","6초"]}); return {B:[b,ir,s],L:[under(b,["안 붙음","차가운 납땜","좋은 납땜","들뜬 자리"][q.kind],{tone:q.kind===2?"ok":"bad"})],V:[...K.view(s),[b.x+b.w/2+110,b.y+b.d/2-110,150]]}; }},
      {n:"굽기",k:"직접 해보기",h:"부품 수백 개를 한 번에 붙여요",legend:"흔히 쓰는 온도 곡선을 단순하게 그렸어요.",
       b:`<p>공장에서는 구리 자리에 <b>납 반죽</b>을 찍고, 기계가 부품을 올린 뒤, 기판째 <b>오븐</b>에 지나가게 해요. 이걸 <b>리플로</b>라고 해요.</p>`,
       c:S=>{ const z=ZONE.find(q=>S.rt<q[1])||ZONE[3]; return ctl(range("오븐에 들어간 뒤","rt",S.rt,0,300,10,S.rt+"초","0초","300초"))+`<p>지금은 ‘${z[2]}’ 구간이에요. ${["천천히 데워서 갑자기 뜨거워지지 않게 해요.","기판 전체가 같은 온도가 되게 기다려요.",prof(S.rt)>=MELT?"217℃를 넘어서 납이 녹아 <b>부품이 제자리로 빨려 들어가요.</b>":"곧 납이 녹는 온도에 닿아요.","식으면서 납이 굳어 부품이 붙어요."][ZONE.indexOf(z)]}</p>`; },
       r:`작은 부품은 녹은 납이 당기는 힘으로 조금 비뚤게 놓여도 제자리를 찾아가요.`,
       scene:S=>{ const t=S.rt, x=-300+t/300*600, T=prof(t), melt=T>=MELT, bt=part("belt","belt",0,0,{w:700,d:120,h:30}), zs=ZONE.map((z,i)=>({id:"z"+i,x:-300+z[0]*2,y:-82,z:0,w:(z[1]-z[0])*2-6,d:20,h:40,tone:i===2?"bad":i===3?"":"sun"})), b=part(B5,"pb",x,0,{z:30,w:110,d:80,h:8,els:[{k:"ic",x:.42,y:.45,w:40,d:28,n:4,m:"navy"},{k:"r",x:.8,y:.3,l:16,d:9,m:"card"},{k:"r",x:.8,y:.7,l:16,d:9,m:"card"},...seq(3,i=>({k:"dot",x:.12,y:.25+i*.25,r:4,c:melt||t>240?"#dfe6ee":"#9aa4ad"}))]}); b.z=30;
         const s=K.pan("scr",...[-40,-150],520,150,{gr:[{v:seq(61,i=>prof(i*5)/260),c:"sun",n:"기판 온도"}],hl:[[MELT/260,"acc","217℃"]],vl:[[t/300,"white"]],dot:[[t/300,T/260,"bad",6]]}); return {B:[bt,...zs,b,s],L:ZONE.map((z,i)=>({id:"zl"+i,x:-300+(z[0]+z[1]),y:-72,z:40,dy:-20,text:z[2],tone:i===2?"bad":"mute"})),V:K.view(s)}; }},
      {n:"열 빼기",k:"직접 해보기",h:"구리를 넓히고 구멍으로 열을 보내요",legend:"공기로 빠지는 열과 판을 지나는 열을 어림해 계산했어요.",
       b:`<p>칩의 열은 <b>구리</b>로 퍼져 공기로 빠져요. 구리를 넓히고 칩 밑 구멍(<b>열 비아</b>)으로 뒷면에 보내요.</p>`,
       c:S=>{ const q=warm(S); return ctl(range("칩이 내는 열","pw",S.pw,2,20,1,(S.pw/10).toFixed(1)+"W","0.2W","2W")+picks("앞면 구리","ar",AREA.map(a=>a+"cm²"),S.ar)+picks("칩 밑 구멍","via",["없음","9개"],S.via))+`<p>25℃ + ${(S.pw/10).toFixed(1)}W × ${Math.round(q.R)}℃/W = <b>${Math.round(q.T)}℃</b>. ${q.T>125?"흔한 한계 125℃를 넘었어요.":q.T>85?"오래 쓰기엔 뜨거워요.":"넉넉해요."}</p>`; },
       r:`구멍 속 구리는 판보다 열을 천 배쯤 잘 날라요.`,
       scene:S=>{ const q=warm(S), a=Math.sqrt(AREA[S.ar])/4, hot=Math.min(1,(q.T-25)/120), b=part(B5,"pb",0,0,{w:360,d:240,h:10,els:[{k:"box",x:.5,y:.5,w:a*300,d:a*200,h:1,m:"sun"},...(S.via?seq(9,i=>({k:"o",x:.46+(i%3)*.04,y:.44+Math.floor(i/3)*.06,r:4})):[]),{k:"heat",x:.5,y:.5,r:50+a*60,b:hot,z:14},{k:"ic",x:.5,y:.5,w:62,d:50,n:4,t:Math.round(q.T)+"℃",fs:17,m:q.T>125?"bad":"navy"}]}), back=part(B5,"bk",0,0,{w:360,d:240,h:8,col:"copper",screw:0}); back.z=-90; return {B:[back,b],L:[{id:"bl",x:-180,y:120,z:-90,dy:0,text:"뒷면 구리판 16cm²",tone:"mute"},under(b,`앞면 구리 ${AREA[S.ar]}cm²`)],W:S.via?[{p:[[0,0,8],[0,0,-80]],tone:"sun",arrow:1}]:[]}; }},
      {n:"검사",k:"직접 해보기",h:"카메라가 모든 자리를 살펴요",legend:"좋은 기판 비율은 자리마다 0.1%씩 잘못된다고 보고 계산했어요.",
       b:`<p>다 만든 기판은 <b>카메라</b>가 납땜 자리를 하나하나 찍어 정답 사진과 견줘요. 다리가 붙었거나, 납이 없거나, 부품이 비뚤면 골라내요.</p>`,
       c:S=>ctl(range("카메라 자리","cam",S.cam,0,5,1,S.cam+1+"번","1번","6번")+picks("기판의 납땜 자리 수","nj",NJ.map(num),S.nj))+`<p>${S.cam+1}번 자리: <b>${SPOT[S.cam]}</b>. 한 자리가 틀릴 확률이 0.1%뿐이어도, ${num(NJ[S.nj])}자리 모두 멀쩡할 확률은 <b>${pct(Math.pow(.999,NJ[S.nj]))}</b>예요.</p>`,
       r:`그래서 자리가 많을수록 검사가 꼭 필요해요. 전기를 넣어 실제로 켜 보는 검사도 함께 해요.`,
       scene:S=>{ const els=[]; for(let i=0;i<6;i++){ const x=.12+i*.152, bad=SPOT[i]; els.push({k:"o",x,y:.36,r:9},{k:"o",x,y:.64,r:9}); if(bad==="다리 붙음") els.push({k:"box",x,y:.5,w:16,d:40,h:6,m:"white"}); if(bad!=="납 없음") els.push({k:"blob",x,y:.36,r:9,h:9},{k:"blob",x,y:.64,r:9,h:9}); } const b=part(B5,"pb",0,40,{w:420,d:150,h:10,els}), cx=-210+(.12+S.cam*.152)*420, cm=part(T5,"cam",cx,40,{kind:"cam",z:10}); cm.z=10; return {B:[b,cm],L:[{id:"cl",x:cx,y:40,z:120,dy:-20,text:`${S.cam+1}번 ${SPOT[S.cam]}`,tone:SPOT[S.cam]==="좋아요"?"ok":"bad"}],V:[[0,40,140]]}; }}
    ]};
})();

const FAULT=(()=>{
  const K=ART.circuit5Panel.kit, B5="circuit5Board", T5="circuit5Tool", tool=(kind,id,x,y,z,o={})=>({...part(T5,id,x,y,{kind,...o}),z});
  // 1. 눈으로 보기: 여섯 곳 가운데 넷이 고장
  const SPOT=[{x:.16,y:.3,n:"부푼 콘덴서",bad:1},{x:.5,y:.3,n:"멀쩡한 칩",bad:0},{x:.84,y:.3,n:"탄 저항",bad:1},{x:.16,y:.74,n:"들뜬 다리",bad:1},{x:.5,y:.74,n:"멀쩡한 LED",bad:0},{x:.84,y:.74,n:"금 간 납",bad:1}];
  const look=[{k:"cap",bulge:1,leak:1},{k:"ic",w:70,d:44,n:4,t:"칩"},{k:"r",l:40,d:16,m:"card"},{k:"ic",w:62,d:40,n:4,lift:3,m:"acc"},{k:"led",c:"green",b:0},{k:"blob",r:12,h:12,c:"#9aa4ad"}];
  const BURN={k:"burn",x:.84,y:.3,r:22}, CRK={k:"t",a:[[.825,.715],[.85,.735],[.835,.76]],c:"#24304a",g:2};
  // 2. 전원부터: 고장 0 칩 쪽 합선, 1 전압 지킴이 고장
  const PT=["전지","스위치 뒤","지킴이 뒤","칩 다리"], volt=S=>{ const out=S.pf===0?(S.cut?5:1.2):.3; return [S.pf===0&&!S.cut?8.6:9,S.pf===0&&!S.cut?8.6:9,out,S.cut?0:out][S.mp]; };
  // 3. 절반씩: 16칸 가운데 하나가 고장
  const N=16, bad=S=>Math.floor(rng(S.seed*7+3)()*N);
  // 4. 선풍기(30℃): 재는 곳 다섯, 고장 다섯
  const MP=["전원","센서 출력","칩 핀","모터 양끝","모터 전류"], WHO=["전원","센서","칩","트랜지스터","모터"], OK=[5,.8,3,3,.18];
  const READ=[[0,0,0,0,0],[5,0,0,0,0],[5,.8,0,0,0],[5,.8,3,0,0],[5,.8,3,3,0]], ORDER=[3,1,4,0,2], val=(f,i)=>READ[f][i], unit=i=>i===4?"A":"V", fmt=(v,i)=>i===4?v.toFixed(2)+"A":v.toFixed(i===1?2:1)+"V";
  // 5. 콘덴서 수명: 105℃에서 2,000시간, 10℃ 낮을 때마다 두 배
  const life=T=>2000*Math.pow(2,(105-T)/10);
  // 6. 열로 찾기: 8개 가운데 6번째가 합선(0.05Ω)
  const SH=5, rise=S=>Math.pow(S.amp/10,2)*.05*150;
  // 7. 가끔: 조건마다 고장 날 확률
  const COND=["가만히","두드리기","데우기","식히기"], PF=[.03,.25,.7,.03], tries=memo(c=>{ const r=rng(40+c); return seq(20,()=>r()<PF[c]?1:0); });
  // 8. 몇 번 시험해야 할까
  const PB=[.5,.1,.02], need=p=>Math.ceil(Math.log(.05)/Math.log(1-p)), sure=S=>1-Math.pow(1-PB[S.pb],S.nt);
  const reset=S=>{ S.lo=0; S.hi=N; S.cnt=0; };
  return {id:"fault",title:"고장 찾기",sub:"눈으로 보고, 재 보고, 반씩 좁혀 범인을 찾아요.",legend:SIM,key:"고장 진단 문제 해결 트러블슈팅 전원 확인 이분 탐색 열화상 콘덴서 수명 간헐 고장",
    init:()=>({step:0,spot:-1,seen:0,pf:0,mp:0,cut:0,seed:1,at:7,lo:0,hi:N,cnt:0,fc:0,mp2:-1,meas:0,acc:-1,ct:85,amp:5,cam:0,cond:0,pb:1,nt:10}),
    enter:S=>{ reset(S); }, changed:(S,k)=>{ if(k==="spot") S.seen|=1<<S.spot; if(k==="mp2") S.meas|=1<<S.mp2; if(k==="pf") S.cut=0; },
    acts:{probe:S=>{ if(S.hi-S.lo<=1) return; const b=bad(S); if(S.at<=S.lo||S.at>=S.hi) return; S.cnt++; if(S.at<=b) S.lo=S.at; else S.hi=S.at; }, again:S=>{ S.seed++; reset(S); }, next:S=>{ S.fc=(S.fc+1)%5; S.meas=0; S.mp2=-1; S.acc=-1; }},
    goals:[["눈으로 먼저 보기",0],["전원부터 재기",1],["절반씩 나누어 찾기",2],["증상으로 범인 찾기",3],["자주 고장 나는 부품",4],["열로 찾기",5],["가끔만 생기는 고장",6],["바꾸고 다시 확인",7]],
    hud:S=>{ const s=S.step; if(s===0){ const k=SPOT.filter((p,i)=>p.bad&&S.seen>>i&1).length; return [["찾은 고장",k+" / 4",1]]; } if(s===1) return [["잰 곳",PT[S.mp],0],["읽은 값",volt(S).toFixed(1)+"V",1]];
      if(s===2) return [["잰 횟수",S.cnt+"번",0],["남은 후보",S.hi-S.lo+"칸",1]]; if(s===3){ const f=ORDER[S.fc]; return [["잰 곳",seq(5,i=>S.meas>>i&1).reduce((a,b)=>a+b)+"곳",0],["판정",S.acc<0?"아직":S.acc===f?"맞혔어요":"아니에요",1]]; }
      if(s===4){ const h=life(S.ct); return [["수명",num(h)+"시간",1],["늘 켜 두면",h/8760>=1?(h/8760).toFixed(1)+"년":Math.round(h/24)+"일",0]]; } if(s===5) return [["넣은 전류",(S.amp/10).toFixed(1)+"A",0],["범인이 더 뜨거움","+"+rise(S).toFixed(1)+"℃",1]];
      if(s===6){ const t=tries(S.cond); return [["20번 가운데 고장",t.reduce((a,b)=>a+b)+"번",1]]; } return [["한 번도 안 날 확률",pct(Math.pow(1-PB[S.pb],S.nt)),0],["고쳤다고 믿을 만함",pct(sure(S)),1]]; },
    steps:[
      {n:"눈으로",k:"직접 해보기",h:"재기 전에 먼저 살펴봐요",
       b:`<p>전원을 끄고 먼저 <b>눈과 코</b>로 살펴요. 부푼 것, 탄 자국, 들뜬 다리, 금 간 납은 재지 않아도 보여요. 돋보기로 여섯 곳을 살펴보세요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","spot",SPOT.map((_,i)=>i+1+"번"),S.spot))+`<p>${S.spot<0?"번호를 눌러 돋보기를 옮겨요.":SPOT[S.spot].bad?`<b>${SPOT[S.spot].n}</b>이 보여요! 고장 난 곳이에요.`:`${SPOT[S.spot].n}예요. 겉으로는 괜찮아요.`}</p>`,
       r:`멀쩡해 보여도 속이 상했을 수 있어요. 그래서 보고 난 뒤에는 재 봐요.`,
       scene:S=>{ const els=SPOT.map((p,i)=>({...look[i],x:p.x,y:p.y})); els.splice(2,0,BURN); els.push(CRK,...SPOT.map((p,i)=>S.seen>>i&1&&p.bad?{k:"x",x:p.x,y:p.y,r:26,z:20}:null).filter(Boolean)); const b=part(B5,"pb",0,0,{w:440,d:260,h:10,els}), B=[b], L=SPOT.map((p,i)=>S.seen>>i&1?{id:"s"+i,x:-220+p.x*440,y:-130+p.y*260,z:10,dy:p.y<.5?-58:48,text:p.n,tone:p.bad?"bad":"ok"}:null).filter(Boolean);
         if(S.spot>=0){ const p=SPOT[S.spot]; B.push(tool("glass","gl",-220+p.x*440,-130+p.y*260,70)); } return {B,L,V:[[0,0,120]]}; }},
      {n:"전원부터",k:"직접 해보기",h:"전기가 어디까지 오는지 따라가요",
       b:`<p>고장은 <b>전원</b>에 많아요. 전지에서 칩까지 차례로 재고, 전압이 낮으면 칩 쪽을 <b>떼어 보세요.</b></p>`,
       c:S=>ctl(picks("어디를 잴까요?","mp",PT,S.mp)+picks("칩 쪽","cut",["잇기","떼기"],S.cut)+picks("고장","pf",["ㄱ","ㄴ"],S.pf))+`<p>${S.mp<2?"여기는 괜찮아요. 다음 곳을 재 보세요.":S.pf===0?S.cut?"떼니까 <b>5.0V</b>로 돌아와요. <b>칩 쪽 합선</b>이에요.":"5V여야 할 곳이 1.2V예요. 떼어 보세요.":S.cut?"떼어도 0.3V예요. <b>전압 지킴이 고장</b>이에요.":"5V여야 할 곳이 0.3V예요. 떼어 보세요."}</p>`,
       scene:S=>{ const x=[-270,-120,40,200], bt=part("battery","bt",x[0],0), sw=part("sw","sw",x[1],0,{on:1}), rg=part("tr","rg",x[2],0,{text:"5V",tab:1,m:S.pf===1?"bad":"navy"}), ch=part("ic","ch",x[3],0,{text:"칩",m:S.pf===0?"bad":"navy"}), v=volt(S), m=part("meter","mt",x[S.mp],150,{text:v.toFixed(1)+"V",dial:v/9}), pr=tool("probe","pr",x[S.mp]+(S.mp===3?-40:30),24,S.mp===0?96:44);
         return {B:[bt,sw,rg,ch,m,pr],L:[above(bt,"9V 전지"),above(sw,"스위치"),above(rg,"전압 지킴이"),K.top(ch,"칩"),under(m,`${PT[S.mp]}: ${v.toFixed(1)}V`,{tone:v<4.5&&S.mp>1?"bad":"ok"})],W:[link(bt,sw),link(sw,rg),S.cut?{...link(rg,ch),tone:"cut"}:link(rg,ch)]}; }},
      {n:"반씩 나누기",k:"직접 해보기",h:"가운데를 재면 절반이 사라져요",
       b:`<p>신호가 16단계를 차례로 지나요. 끝에서 신호가 안 나와요. 처음부터 하나씩 재면 오래 걸려요. <b>가운데</b>를 재서 괜찮으면 앞쪽은 지워요.</p>`,
       c:S=>{ const done=S.hi-S.lo<=1, mid=Math.floor((S.lo+S.hi)/2); return ctl(range("잴 곳(몇 번째 칸 뒤)","at",S.at,1,15,1,S.at+"번 뒤","1번","15번")+GAP+act("probe","여기를 재기")+act("again","새 고장",1))+`<p>${done?`<b>${S.hi}번 칸</b>이 범인이에요! ${S.cnt}번 쟀어요. 처음부터 하나씩이면 많게는 15번이에요.`:S.at<=S.lo||S.at>=S.hi?"이미 지운 곳이에요. 남은 칸 사이를 골라요.":`남은 칸은 ${S.lo+1}~${S.hi}번이에요. 가운데는 <b>${mid}번 뒤</b>예요.`}</p>`; },
       r:`가운데를 고르면 16칸은 4번, 1,000칸도 10번이면 돼요. 선 하나를 반씩 접어 끊긴 곳을 찾을 때도 써요.`,
       scene:S=>{ const b=bad(S), done=S.hi-S.lo<=1, B=seq(N,i=>part("bar","c"+i,-300+i*40,0,{w:32,d:56,h:i<S.lo?20:i>=S.hi?20:44,m:done&&i===b?"bad":i<S.lo?"green":i>=S.hi?"off":"acc",delay:i*20})), px=-300+S.at*40-20, pr=tool("probe","pr",px,0,52); return {B:[...B,pr],L:[{id:"in",x:-320,y:0,z:0,dy:30,text:"입력",tone:"mute"},{id:"out",x:320,y:0,z:0,dy:30,text:"출력: 없음",tone:"bad"},{id:"pl",x:px,y:0,z:150,dy:-6,text:S.at<=S.lo?"신호 있음":S.at>=S.hi&&S.cnt?"신호 없음":`${S.at}번 뒤`,tone:S.at<=S.lo?"ok":S.at>=S.hi&&S.cnt?"bad":"sun"}],V:[[px+120,-120,170]]}; }},
      {n:"증상으로",k:"직접 해보기",h:"선풍기가 안 돌아요. 범인은?",legend:"방이 30℃라 정상이면 60%로 도는 선풍기예요.",
       b:`<p>그림 위 정상값과 잰 값을 견줘 <b>처음 어긋나는 곳</b>을 찾아요. 재 보고 범인을 골라요.</p>`,
       c:S=>{ const f=ORDER[S.fc]; return ctl(picks("어디를 잴까요?","mp2",MP,S.mp2)+picks("범인은?","acc",WHO,S.acc)+GAP+act("next","다른 선풍기"))+`<p>${S.mp2<0?"재는 곳을 골라 보세요.":`${MP[S.mp2]}: <b>${fmt(val(f,S.mp2),S.mp2)}</b> (정상 ${fmt(OK[S.mp2],S.mp2)})`}${S.acc<0?"":S.acc===f?` <b>맞혔어요!</b>`:" 아니에요."}</p>`; },
       scene:S=>{ const f=ORDER[S.fc], ok=S.acc===f, X=[-300,-160,-10,140,280], ps=part("battery","ps",X[0],0), t=part("tr","sens",X[1],0,{text:"30℃",fs:14}), b=part("ic","mc",X[2],0,{text:"칩",w:96,d:58}), q=part("tr","mos",X[3],0,{text:"MOS",tab:1}), m=part("motor","fan",X[4],0,{off:!ok,rot:.4}), at=[ps,t,b,q,m][S.mp2<0?0:S.mp2], v=S.mp2<0?null:val(f,S.mp2), mt=part("meter","mt",S.mp2<0?X[2]:X[S.mp2],200,{text:v===null?"–":fmt(v,S.mp2),dial:v===null?.5:S.mp2===4?v/.3:v/5}); const B=[ps,t,b,q,m,mt]; if(S.mp2>=0){ const pr=tool("probe","pr",at.x+at.w/2+18,at.y+at.d/2+8,at.h*.5); B.push(pr); } if(ok) B[[0,1,2,3,4][f]]={...B[f],m:"bad"};
         return {B,L:[...[ps,t,b,q,m].map((p,i)=>({id:"ok"+i,x:X[i],y:0,z:p.h,dy:i===2?-58:-26,text:"정상 "+fmt(OK[i],i),tone:S.mp2===i?(val(f,i)===OK[i]?"ok":"bad"):"mute"}))],W:[link(ps,t),link(t,b),link(b,q),link(q,m)]}; }},
      {n:"잘 고장 나는",k:"직접 해보기",h:"뜨거운 곳의 콘덴서가 먼저 지쳐요",legend:"105℃에서 2,000시간 버티는 콘덴서로 계산했어요. 어림 규칙이에요.",
       b:`<p>잘 고장 나는 건 <b>움직이는 것</b>(선풍기, 스위치, 꽂는 곳)과 <b>뜨거운 곳의 콘덴서</b>예요. 속의 물기가 마르면 부풀고 제 일을 못 해요.</p>`,
       c:S=>{ const h=life(S.ct); return ctl(range("콘덴서 둘레 온도","ct",S.ct,45,105,5,S.ct+"℃","45℃","105℃"))+`<p>2,000시간 × 2<sup>(105 − ${S.ct}) ÷ 10</sup> = <b>${num(h)}시간</b>. 10℃ 낮출 때마다 수명이 <b>두 배</b>쯤 늘어요.</p>`; },
       r:`그래서 콘덴서는 뜨거운 부품에서 떨어뜨려 놓아요. 오래된 전원 장치를 고칠 때 콘덴서부터 갈기도 해요.`,
       scene:S=>{ const temps=[45,65,85,105], B=temps.map((t,i)=>part("bar","y"+i,-60+i*95,60,{w:70,d:70,h:Math.max(6,Math.min(190,life(t)/8760*20)),m:t===S.ct?"sun":"steel",grow:1})), y=life(S.ct)/8760, c=part("cap","cp",-260,-20,{w:80,d:80,h:130,m:y<1?"bad":"navy"}); return {B:[c,...B],L:[under(c,y<1?"금방 지쳐요":S.ct+"℃",{tone:y<1?"bad":"mute"}),...B.map((b,i)=>above(b,`${temps[i]}℃ ${life(temps[i])/8760>=1?(life(temps[i])/8760).toFixed(1)+"년":Math.round(life(temps[i])/24)+"일"}`,{tone:temps[i]===S.ct?"sun":"mute"}))],V:[[220,60,200]]}; }},
      {n:"열로 찾기",k:"직접 해보기",h:"합선된 부품은 혼자 따뜻해져요",legend:"합선 저항 0.05Ω, 작은 부품은 1W에 150℃ 오른다고 보고 계산했어요.",
       b:`<p>똑같은 콘덴서 8개 가운데 하나가 안에서 <b>합선</b>됐어요. 눈으로는 모두 똑같아요. 전류를 조금 넣고 <b>열화상 카메라</b>로 보면 범인만 따뜻해요.</p>`,
       c:S=>ctl(range("넣는 전류","amp",S.amp,0,10,1,(S.amp/10).toFixed(1)+"A","0A","1A")+picks("무엇으로 볼까요?","cam",["눈","열화상 카메라"],S.cam))+`<p>${!S.amp?"전류가 없으면 아무 데도 따뜻해지지 않아요.":S.cam?rise(S)>=.5?`${SH+1}번째가 주변보다 <b>${rise(S).toFixed(1)}℃</b> 따뜻해요. 범인이에요!`:`${rise(S).toFixed(2)}℃뿐이라 잘 안 보여요. 전류를 늘려 보세요.`:"눈으로는 모두 똑같아 보여요."}</p>`,
       r:`넣는 전류는 전원 장치에서 작게 제한해 둬요. 너무 많이 넣으면 멀쩡한 부품까지 상해요.`,
       scene:S=>{ const r=rise(S), th=S.cam, els=[{k:"t",a:[[.06,.3],[.94,.3]],g:6},{k:"t",a:[[.06,.7],[.94,.7]],g:6},...seq(8,i=>({k:"r",x:.12+i*.108,y:.5,l:46,d:20,q:1,m:th?(i===SH&&r>=.5?"bad":"navy"):"card"})),...(th&&r>0?[{k:"heat",x:.12+SH*.108,y:.5,r:30+r*4,b:Math.min(1,r/4),z:8}]:[])], b=part(B5,"pb",0,40,{w:440,d:200,h:10,col:th?"gray":"green",els}), cm=th?tool("scope","cam",0,40,150):null; return {B:[b,...(cm?[cm]:[])],L:[...(th&&r>=.5?[{id:"hot",x:-220+(.12+SH*.108)*440,y:40,z:30,dy:-50,text:"+"+r.toFixed(1)+"℃",tone:"bad"}]:[]),under(b,th?"열화상으로 본 기판":"눈으로 본 기판")],V:[[0,40,280]]}; }},
      {n:"가끔만",k:"직접 해보기",h:"그때그때 다른 고장은 조건을 바꿔 봐요",legend:"조건마다 20번씩 켜 본 결과예요. 고장 확률은 예시예요.",
       b:`<p>가끔만 꺼지는 고장이 가장 얄미워요. 그럴 땐 <b>조건</b>을 바꿔 보며 고장을 일부러 불러내요. 금 간 납은 데우면 늘어나 떨어지곤 해요.</p>`,
       c:S=>{ const k=tries(S.cond).reduce((a,b)=>a+b); return ctl(picks("어떻게 해 볼까요?","cond",COND,S.cond))+`<p>20번 가운데 <b>${k}번</b> 꺼졌어요. ${S.cond===2?"데울 때 자주 꺼지니 <b>열에 약한 곳</b>, 금 간 납을 의심해요.":S.cond===1?"두드릴 때 가끔 꺼져요. 헐거운 곳도 살펴봐요.":"거의 안 꺼져요. 다른 조건도 해 보세요."}</p>`; },
       r:`살살 데우는 바람이나 차갑게 하는 뿌리개로 한 곳씩만 바꿔 보면 범인 자리를 좁힐 수 있어요.`,
       scene:S=>{ const t=tries(S.cond), b=part(B5,"pb",...K.at(-170,90),{w:240,d:160,h:10,els:[{k:"ic",x:.5,y:.4,w:70,d:44,n:4,t:"칩"},{k:"blob",x:.25,y:.75,r:11,h:11,c:"#9aa4ad"},{k:"t",a:[[.235,.72],[.255,.75],[.24,.78]],c:"#24304a",g:2},...(S.cond===2?[{k:"heat",x:.25,y:.75,r:60,b:.8,z:2}]:[]),{k:"led",x:.8,y:.75,c:"green",b:t[19]?0:1}]}), s=K.pan("scr",130,100,440,170,{lanes:[{n:"켜 봄",v:t.map(x=>x?0:1),c:t.some(Boolean)?"sun":"ok",t:t.map(x=>x?"✕":"○")}],nw:58,ti:`${COND[S.cond]} · 20번`}); return {B:[b,s],L:[under(b,COND[S.cond],{tone:S.cond===2?"bad":"mute"})],V:K.view(s)}; }},
      {n:"다시 확인",k:"직접 해보기",h:"고쳤으면 충분히 다시 해 봐요",
       b:`<p>부품을 바꿨다면 <b>같은 조건</b>에서 다시 해 봐요. 가끔만 나던 고장이면 몇 번 괜찮다고 끝이 아니에요. 몇 번이면 믿을 만할까요?</p>`,
       c:S=>ctl(picks("고치기 전 고장 확률","pb",["2번에 1번","10번에 1번","50번에 1번"],S.pb)+range("고친 뒤 시험한 횟수","nt",S.nt,1,200,1,S.nt+"번","1번","200번"))+`<p>안 고쳐졌는데도 ${S.nt}번 내리 괜찮을 확률은 <b>${pct(Math.pow(1-PB[S.pb],S.nt))}</b>예요. 95% 믿으려면 <b>${need(PB[S.pb])}번</b>은 해 봐야 해요.</p>`,
       r:`고친 내용과 시험 결과를 적어 두면 같은 고장이 다시 왔을 때 빨라요.`,
       scene:S=>{ const n=need(PB[S.pb]), B=seq(20,i=>{ const k=Math.round((i+1)*200/20); return part("bar","b"+i,-285+i*30,40,{w:24,d:48,h:6+(1-Math.pow(1-PB[S.pb],k))*150,m:k<=S.nt?(k>=n?"green":"sun"):"steel",delay:i*15}); }), c=part("cap","new",-230,-110,{m:"green"}); return {B:[c,...B],L:[under(c,"새로 바꾼 부품",{tone:"ok"}),under(B[0],"10번"),under(B[19],"200번")]}; }}
    ]};
})();
