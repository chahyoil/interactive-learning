"use strict";
/* 복소수와 푸리에 · 1장 복소수와 평면 */
const [IMAGINARY,CPLXMUL,POLARFORM,POWERROOT,UNITROOTS,CONJDIV]=(()=>{

/* ───────── 계산 ───────── */
const K=Math.PI/180, K30=Math.cos(Math.PI/6);
const cl=v=>Math.abs(v)<.005?0:Math.round(v*100)/100;
const f=v=>{ const r=cl(v); return (r<0?"−":"")+Math.abs(r); };
const par=v=>cl(v)<0?`(${f(v)})`:f(v);
const Z=([a,b])=>{ a=cl(a); b=cl(b); if(!b) return f(a); const im=(Math.abs(b)===1?"":Math.abs(b))+"i"; return a?`${f(a)} ${b<0?"−":"+"} ${im}`:(b<0?"−":"")+im; };
const Zp=z=>cl(z[0])&&cl(z[1])||cl(z[0])<0||cl(z[1])<0?`(${Z(z)})`:Z(z);
const add=(p,q)=>[p[0]+q[0],p[1]+q[1]], sub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]], conj=p=>[p[0],-p[1]];
const div=(p,q)=>{ const n=mul(p,conj(q)), m=q[0]*q[0]+q[1]*q[1]; return [n[0]/m,n[1]/m]; };
const size=([a,b])=>Math.hypot(a,b), deg=([a,b])=>(Math.round(Math.atan2(b,a)/K*10)/10+360)%360;
const polar=(r,t)=>[r*Math.cos(t*K),r*Math.sin(t*K)];
const same=(p,q)=>Math.abs(p[0]-q[0])<.02&&Math.abs(p[1]-q[1])<.02;
const sup=n=>String(n).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
const root=n=>{ const s=Math.sqrt(n); return Number.isInteger(s)?String(s):`√${n} ≈ ${f(s)}`; };
const gcd=(a,b)=>b?gcd(b,a%b):a;
const LG="화면의 값은 그 자리에서 계산해요.";

/* ───────── 새 부품: 정면을 보는 복소평면 판, 누르는 점 ───────── */
const COL={acc:"var(--acc)",sun:"var(--sun-d)",bad:"var(--bad)",green:"#3b8152",teal:"#2f8f8b",mute:"var(--ink3)",ink:"var(--ink)"};
const n1=v=>v.toFixed(1);
const seg=(x1,y1,x2,y2,c,w,extra="")=>`<path class="i" d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" style="fill:none;stroke:${c};stroke-width:${w}${extra}"/>`;
const tx=(x,y,t,s=13,c="var(--ink2,var(--ink))")=>`<text x="${n1(x)}" y="${n1(y)}" font-size="${s}" style="fill:${c};stroke:none">${esc(t)}</text>`;
const head=(x1,y1,x2,y2,c)=>{ const g=Math.atan2(y2-y1,x2-x1); return `<polygon points="${[[x2,y2],[x2-11*Math.cos(g-.45),y2-11*Math.sin(g-.45)],[x2-11*Math.cos(g+.45),y2-11*Math.sin(g+.45)]].map(p=>p.map(n1).join(",")).join(" ")}" style="fill:${c};stroke:none"/>`; };
ART.complex1Board=(w,d,h,o)=>{
  const R=o.R, U=o.U, ox=o.cx||0, oy=o.cy||0, H=R*U+30, X=a=>ox+a*U, Y=b=>oy-b*U;
  const rect=(dx,fill,st)=>`<rect x="${n1(ox-H+dx)}" y="${n1(oy-H+dx)}" width="${n1(2*H)}" height="${n1(2*H)}" rx="14" style="fill:${fill};stroke:${st};stroke-width:2"/>`;
  let s=rect(8,"var(--line2)","var(--outline)")+rect(0,"var(--panel)","var(--outline)");
  const gs=R>10?4:R>6?2:1, G=R>=1?Math.floor(R):0;
  for(let i=-G;i<=G;i++){ if(i%gs) continue; s+=seg(X(i),Y(R),X(i),Y(-R),"var(--line)",1.2)+seg(X(-R),Y(i),X(R),Y(i),"var(--line)",1.2); }
  s+=seg(X(-R)-8,oy,X(R)+12,oy,"var(--ink3)",1.8)+head(ox,oy,X(R)+18,oy,"var(--ink3)")+seg(ox,Y(-R)+8,ox,Y(R)-12,"var(--ink3)",1.8)+head(ox,oy,ox,Y(R)-18,"var(--ink3)");
  for(let i=-G;i<=G;i++){ if(!i||i%gs) continue; s+=tx(X(i),oy+11,f(i),11,"var(--ink3)")+tx(ox-13,Y(i),Z([0,i]),11,"var(--ink3)"); }
  s+=tx(ox+H-20,oy-13,"실수",12,"var(--ink3)")+tx(ox+22,oy-H+10,"허수",12,"var(--ink3)");
  for(const c of o.rings||[]) s+=`<circle cx="${n1(ox)}" cy="${n1(oy)}" r="${n1(c*U)}" style="fill:none;stroke:var(--ink3);stroke-width:1.5;stroke-dasharray:4 5"/>`;
  for(const g of o.shapes||[]) s+=`<polygon points="${g.v.map(([a,b])=>n1(X(a))+","+n1(Y(b))).join(" ")}" style="fill:${COL[g.m]};fill-opacity:.14;stroke:${COL[g.m]};stroke-width:2.4"/>`;
  for(const a of o.arcs||[]){ const span=a.t1-a.t0, n=Math.max(2,Math.ceil(Math.abs(span)/6)), q=seq(n+1,i=>{ const t=(a.t0+span*i/n)*K; return [ox+a.r*Math.cos(t),oy-a.r*Math.sin(t)]; }); if(Math.abs(span)<1) continue;
    s+=`<polyline points="${q.map(p=>p.map(n1).join(",")).join(" ")}" style="fill:none;stroke:${COL[a.m]};stroke-width:2.6"/>`+head(...q.at(-2),...q.at(-1),COL[a.m]); }
  for(const a of o.arrows||[]){ const [a1,b1]=a.f||[0,0], [a2,b2]=a.t, x1=X(a1), y1=Y(b1), x2=X(a2), y2=Y(b2); if(Math.hypot(x2-x1,y2-y1)<3) continue; s+=seg(x1,y1,x2,y2,COL[a.m],a.thin?2:4,a.dash?";stroke-dasharray:5 6":"")+(a.dash?"":head(x1,y1,x2,y2,COL[a.m])); }
  // 점과 이름: 이름끼리, 점과 겹치지 않는 자리를 골라요
  const used=(o.marks||[]).map(m=>[X(m.at[0]),Y(m.at[1]),12,12]);
  let labels="";
  for(const m of o.marks||[]){ const x=X(m.at[0]), y=Y(m.at[1]);
    s+=`<circle cx="${n1(x)}" cy="${n1(y)}" r="${m.r||6}" style="fill:${COL[m.m||"acc"]};stroke:var(--panel);stroke-width:2"/>`;
    if(!m.name) continue;
    const lw=textW(m.name,13,800)+14, dx=lw/2+9, C=[[0,-20],[0,20],[dx,0],[-dx,0],[dx,-19],[-dx,-19],[dx,19],[-dx,19],[0,-42],[0,42],[dx,-40],[-dx,40]];
    const fits=([u,v])=>{ const px=x+u, py=y+v; return Math.abs(px-ox)+lw/2<H&&Math.abs(py-oy)+10<H&&!used.some(([a,b,ww,hh])=>Math.abs(px-a)<(lw+ww)/2&&Math.abs(py-b)<(20+hh)/2); };
    const [u,v]=C.find(fits)||C[0]; used.push([x+u,y+v,lw,20]);
    labels+=`<rect x="${n1(x+u-lw/2)}" y="${n1(y+v-10)}" width="${n1(lw)}" height="20" rx="10" style="fill:var(--panel);stroke:${COL[m.m||"acc"]};stroke-width:1.8"/>`+tx(x+u,y+v,m.name,13,"var(--ink)");
  }
  return s+labels;
};
ART.complex1Dot=(w,d,h,o)=>`<circle cx="0" cy="0" r="${o.rr}" style="fill:transparent;stroke:none"/><circle cx="0" cy="0" r="3.2" style="fill:var(--ink3);stroke:none"/>`;
SIZE.complex1Board=[1,1,1]; SIZE.complex1Dot=[1,1,1];

// 화면 좌표(sx,sy) → 엔진 좌표
const at3=(sx,sy)=>{ const x=sx/(2*K30); return [x,-x,-sy]; };
// 판 하나. half는 판의 반지름(픽셀)
function board(o={},id="bd"){
  const R=o.R||5, U=(o.half||175)/R, H=R*U+40, cx=o.cx||0, cy=o.cy||0;
  return {b:{id,art:"complex1Board",x:-1000,y:-1000,z:-1000,w:1,d:1,h:1,tone:"art ghost",...o,R,U}, V:[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>at3(cx+i*H,cy+j*H)), U, cx, cy};
}
const plane=(o,id)=>{ const k=board(o,id); return {B:[k.b],L:[],V:k.V}; };
// 누를 수 있는 점들이 있는 판. list는 좌표 목록
function clickPlane(o,list,key){
  const k=board(o), rr=Math.min(17,list.step*k.U*.48);
  return {B:[k.b,...list.map(([a,b],i)=>{ const [x,y,z]=at3(k.cx+a*k.U,k.cy-b*k.U); return {id:"dot"+i,art:"complex1Dot",x,y,z,w:1,d:1,h:1,rr,tone:"art ghost",hit:[key,i]}; })],L:[],V:k.V};
}
const grid=(n,step=1)=>{ const a=[]; for(let j=-n;j<=n;j++) for(let i=-n;i<=n;i++) a.push([i*step,j*step]); a.step=step; return a; };
const vec=(z,m,name,o={})=>({arrow:{t:z,m,...o},mark:{at:z,m,name}});
const vecs=list=>({arrows:list.map(v=>v.arrow),marks:list.map(v=>v.mark)});
// 면에 글자를 쓴 블록
const blk=(id,x,y,face,o={})=>{ const {w=96,d=80,h=44}=o; return {id,x:x-w/2,y:y-d/2,z:0,w,d,h,face,...o}; };
const row2=items=>items.map(([a,b,c])=>`<tr><td>${a}</td><td><b>${b}</b></td>${c===undefined?"":`<td>${c}</td>`}</tr>`).join("");
const calc=rows=>`<table class="calc">${row2(rows)}</table>`;
const read=s=>{ const t=String(s).replace(/\s/g,"").replace(/−/g,"-").toLowerCase(); if(!t) return null; const parts=t.match(/[+-]?[^+-]+/g); if(!parts||parts.join("")!==t) return null; let a=0,b=0; for(const p of parts){ const im=p.endsWith("i"); let n=im?p.slice(0,-1):p; if(im&&(n===""||n==="+")) n="1"; if(n==="-"&&im) n="-1"; if(!/^[+-]?(\d+(\.\d+)?|\.\d+)(\/\d+)?$/.test(n)) return null; const [u,v]=n.split("/"), x=v?u/v:+u; im?b+=x:a+=x; } return [a,b]; };
const lesson=(id,title,sub,key,init,goals,steps,o={})=>({id,title,sub,key,legend:LG,init:()=>({step:0,...init()}),enter:o.enter||(()=>{}),changed:o.changed,acts:o.acts||{},goals,hud:S=>steps[S.step].hud(S),steps});

/* ═════════ 1. 제곱해서 −1 ═════════ */
const IMAGINARY=(()=>{
  const CYC=["1","i","−1","−i"], CAND=[[2,0],[-2,0],[0,2],[0,-2],[0,4]];
  const PARTS=[[3,-5],[-2,7],[0,4],[6,0]], OPT=a=>[...new Set([a[0],a[1],-a[1],0])].sort((x,y)=>x-y);
  const TG=[[2,3],[-3,1],[0,-2],[4,-2]], G=grid(4);
  return lesson("imaginary","제곱해서 −1이 되는 수","실수에는 없는 답을 새 수 i로 만들고, 평면의 점으로 놓아 봐요.","허수 i 복소수 실수부 허수부",
    ()=>({x:2,n:1,a:3,b:2,c:0,q:0,ra:null,rb:null,t:0,pick:-1,see:0}),
    [["실수로는 안 되는 까닭",0],["i의 거듭제곱 규칙",2],["복소수 a + bi",3],["방정식 풀기",4],["수를 점으로 놓기",6]],
    [
    {n:"안 풀려요",k:"직접 해보기",h:"x² = −1인 수를 찾아봐요",
     b:`<p>같은 수를 두 번 곱하면 어떻게 될까요? x를 바꿔 가며 <b>x²</b>을 보세요. 목표는 −1이에요.</p>`,
     c:S=>ctl(range("x","x",S.x,-3,3,1,f(S.x),"−3","3"))+`<p>${par(S.x)} × ${par(S.x)} = <b>${S.x*S.x}</b>. ${S.x<0?"음수끼리 곱해도 양수가 돼요.":S.x?"양수끼리 곱하면 양수예요.":"0을 제곱하면 0이에요."}</p>`,
     r:`수직선 위의 수(실수)는 제곱하면 0 이상이에요. 그래서 x² = −1의 답은 실수에 없어요.`,
     hud:S=>[["x",f(S.x),0],["x²",String(S.x*S.x),1]],
     scene:S=>{ const B=seq(7,i=>{ const v=i-3; return blk("sq"+i,-270+i*80,0,f(v),{w:52,d:60,h:24+v*v*16,fs:18,tone:v===S.x?"sun":"acc",grow:1}); }); const t=blk("goal",330,0,"−1",{w:52,d:60,h:18,z:-18,tone:"ghost",fs:18}); return {B:[...B,t],L:[above(B[S.x+3],`x² = ${S.x*S.x}`,{tone:"sun"}),under(t,"목표: 땅 아래")]}; }},
    {n:"새 수 i",k:"개념",h:"답이 없으면 만들기로 약속해요",
     b:`<p>제곱하면 −1이 되는 새 수를 정하고 <b>i</b>라고 불러요. 약속은 <b>i² = −1</b> 하나예요.</p><p>빚을 적으려고 음수를 만든 것처럼, 수의 세계를 한 번 더 넓히는 거예요.</p>`,
     r:`i는 <b class="nb">허수 단위</b>라고 해요. ‘허’라는 이름이 붙었지만 전기와 신호를 계산할 때 널리 써요.`,
     hud:()=>[["약속","i² = −1",1]],
     scene:()=>{ const a=blk("p1",-200,0,"i",{h:96,w:90,d:90,fs:44,tone:"acc"}), b=blk("p2",-40,0,"i",{h:96,w:90,d:90,fs:44,tone:"acc"}), c=blk("p3",200,0,"−1",{h:96,w:100,d:90,fs:36,tone:"sun"}); return {B:[a,b,c],L:[above(a,"i"),above(b,"× i"),above(c,"= −1",{tone:"sun"})],W:[{...link(b,c),arrow:1}]}; }},
    {n:"거듭제곱",k:"직접 해보기",h:"i를 계속 곱하면 돌고 돌아요",
     b:`<p>i를 한 번 곱할 때마다 다음 칸으로 가요. <b>i³ = i² × i = −i</b>, <b>i⁴ = −i × i = 1</b>이에요.</p>`,
     c:S=>ctl(range("몇 번 곱할까요?","n",S.n,1,30,1,S.n+"번","1번","30번"))+`<p>${S.n} = 4 × ${Math.floor(S.n/4)} + ${S.n%4}. 나머지는 ${S.n%4}. 그래서 i${sup(S.n)} = <b>${CYC[S.n%4]}</b>예요.</p>`,
     r:`네 번마다 제자리라서, 지수가 아주 커도 4로 나눈 나머지만 보면 돼요.`,
     hud:S=>[["i"+sup(S.n),CYC[S.n%4],1],["4로 나눈 나머지",String(S.n%4),0]],
     scene:S=>{ const P4=[[110,0],[0,-110],[-110,0],[0,110]], B=CYC.map((t,i)=>blk("cy"+i,...P4[i],t,{w:80,d:80,h:i===S.n%4?60:34,fs:30,tone:i===S.n%4?"sun":"acc",grow:1})); return {B,L:[above(B[S.n%4],`i${sup(S.n)}`,{tone:"sun"})],W:B.map((b,i)=>({...link(b,B[(i+1)%4],{turn:i%2?"y":"x"}),arrow:1})),V:[[0,0,130]]}; }},
    {n:"a + bi",k:"직접 해보기",h:"실수와 i를 함께 담아요",
     b:`<p>실수 a개와 i를 b개 더한 <b>a + bi</b>를 <b>복소수</b>라고 해요. 1과 i는 서로 바꿀 수 없어서 따로 세요.</p>`,
     c:S=>ctl(range("a (1의 개수)","a",S.a,-4,4,1,f(S.a),"−4","4")+range("b (i의 개수)","b",S.b,-4,4,1,f(S.b),"−4","4"))+`<p>지금 수는 <b>${Z([S.a,S.b])}</b>예요. ${!S.b?"b = 0이면 우리가 알던 실수예요.":!S.a?"a = 0이면 순허수라고 불러요.":"더 줄여 쓸 수 없어요."}</p>`,
     r:`실수도 b가 0인 복소수예요. 새 수를 더해도 옛 수는 그대로 남아요.`,
     hud:S=>[["복소수",Z([S.a,S.b]),1]],
     scene:S=>{ const mk=(n,id,y,face,tone)=>seq(Math.abs(n),i=>blk(id+i,-90+i*68,y,n<0?"−"+face:face,{w:54,d:54,h:40,fs:20,tone:n<0?"bad":tone,delay:i*40})); const A=mk(S.a,"ra",-60,"1","sun"), B=mk(S.b,"im",60,"i","acc"), pa=blk("pa",-190,-60,"",{w:60,d:60,h:14}), pb=blk("pb",-190,60,"",{w:60,d:60,h:14}); return {B:[pa,pb,...A,...B],L:[under(pa,`a = ${f(S.a)}`),under(pb,`b = ${f(S.b)}`)],V:[[180,-90,50],[180,90,0],[-230,-90,50]]}; }},
    {n:"방정식",k:"직접 해보기",h:"x² + 4 = 0을 풀어 봐요",
     b:`<p>x² = −4인 수를 찾는 문제예요. 후보를 넣어 보세요. <b>(2i)² = 2² × i²</b>처럼 계산해요.</p>`,
     c:S=>{ const x=CAND[S.c], q=mul(x,x); return ctl(picks("x에 넣을 수","c",CAND.map(Z),S.c))+`<p>x² + 4 = ${f(q[0])} + 4 = <b>${f(q[0]+4)}</b>. ${q[0]+4?"0이 아니니 답이 아니에요.":"0이에요! <b>"+Z(x)+"</b>는 답이에요. 짝이 하나 더 있어요."}</p>`; },
     r:`x² + 4 = 0의 답은 2i와 −2i 두 개예요. 부호만 다른 두 수가 함께 답이 돼요.`,
     hud:S=>{ const q=mul(CAND[S.c],CAND[S.c])[0]; return [["x²",f(q),0],["x² + 4",f(q+4),1]]; },
     scene:S=>{ const q=mul(CAND[S.c],CAND[S.c])[0], v=[q,4,q+4], B=v.map((k,i)=>blk("eq"+i,-180+i*180,0,f(k),{w:80,d:70,h:Math.max(26,Math.abs(k)*9),z:k<0?-Math.abs(k)*9:0,fs:22,tone:i===2?(k?"bad":"acc"):k<0?"bad":"sun",grow:k>=0?1:0})); return {B,L:B.map((b,i)=>above(b,["x²","+ 4","= 합"][i],{tone:i===2?"":"mute"})),V:[[-180,0,-150],[180,0,120]]}; }},
    {n:"두 부분",k:"직접 해보기",h:"실수 부분과 허수 부분을 골라요",
     b:`<p>a + bi에서 a는 <b>실수 부분</b>, b는 <b>허수 부분</b>이에요. 허수 부분에는 i를 붙이지 않아요.</p>`,
     c:S=>{ const z=PARTS[S.q], o=OPT(z), ok=S.ra===z[0]&&S.rb===z[1]; return ctl(`<p class="sentence">z = ${Z(z)}</p>`+pickN("실수 부분","ra",o,S.ra,"")+GAP+pickN("허수 부분","rb",o,S.rb,"")+GAP+act("nextq","다른 수로",1))+`<p>${ok?"둘 다 맞아요.":S.ra===null||S.rb===null?"두 칸을 모두 골라 보세요.":"다시 봐요. i 앞의 수는 부호까지 가져가요."}</p>`; },
     hud:S=>[["수",Z(PARTS[S.q]),0],["맞힘",S.ra===PARTS[S.q][0]&&S.rb===PARTS[S.q][1]?"둘 다":"아직",1]],
     scene:S=>{ const z=PARTS[S.q], w=blk("zz",-190,0,Z(z),{w:150,d:80,h:60,fs:24,tone:"sun"}), mk=(id,y,v,k)=>blk(id,110,y,v===null?"?":f(v),{w:100,d:80,h:54,fs:28,tone:v===null?"":v===z[k]?"acc":"bad"}), a=mk("ga",-90,S.ra,0), b=mk("gb",90,S.rb,1); return {B:[w,a,b],L:[under(w,"z"),above(a,"실수 부분"),above(b,"허수 부분")],W:[link(w,a),link(w,b)]}; }},
    {n:"평면",k:"직접 해보기",h:"수직선을 넓혀 점을 찍어요",
     b:`<p>실수는 가로 수직선이에요. i의 개수는 <b>위아래</b>로 재요. 이 판이 <b>복소평면</b>이에요. 문제의 수를 눌러 찍어 보세요.</p>`,
     c:S=>{ const t=TG[S.t], p=G[S.pick]; return ctl(`<p class="sentence">찍을 수: ${Z(t)}</p>`+act("nextt","다음 문제",1))+`<p>${!p?"판의 작은 점을 누르면 찍혀요.":same(p,t)?"맞았어요! 가로 a, 세로 b예요.":`지금 찍은 점은 <b>${Z(p)}</b>예요. 가로부터 다시 세어 봐요.`}</p>`; },
     r:`−2i처럼 실수 부분이 0인 수는 세로축 위에 있어요.`,
     hud:S=>[["문제",Z(TG[S.t]),0],["찍은 점",G[S.pick]?Z(G[S.pick]):"–",1]],
     scene:S=>{ const p=G[S.pick]; return clickPlane({R:4,marks:p?[{at:p,m:same(p,TG[S.t])?"green":"bad",name:Z(p),r:8}]:[]},G,"pick"); }},
    {n:"이어 보기",k:"개념",h:"곱셈은 이 평면에서 어떻게 보일까",
     b:`<p>1, i, −1, −i는 원 위에 <b>90도 간격</b>으로 있어요. 앞에서 본 네 칸 돌기가 이 모양이에요.</p><p>geom 앱의 복소수 평면 레슨에서 본 그 평면이에요. 여기서는 계산으로 확인해 가요.</p>`,
     hud:()=>[["i를 곱하면","90도 돌기",1]],
     scene:()=>plane({R:2,rings:[1],...vecs([vec([1,0],"sun","1"),vec([0,1],"acc","i"),vec([-1,0],"sun","−1"),vec([0,-1],"acc","−i")]),arcs:[{t0:8,t1:82,r:52,m:"green"}]})}
    ],
    {changed:(S,k)=>{ if(k==="q") S.ra=S.rb=null; }, acts:{nextq:S=>{ S.q=(S.q+1)%PARTS.length; S.ra=S.rb=null; }, nextt:S=>{ S.t=(S.t+1)%TG.length; S.pick=-1; }}});
})();

/* ═════════ 2. 더하기는 이동, 곱하기는 회전 ═════════ */
const CPLXMUL=(()=>{
  const SUMS=[[[2,3],[1,-4]],[[-3,1],[1,2]],[[1,-2],[-4,3]]], MULS=[[[2,3],[1,2]],[[3,1],[2,-1]]];
  const START=[[3,1],[2,0],[1,2]], W=[[0,1],[2,0],[1,1],[2,1],[-1,0]], SHAPE=[[1,0],[2,0],[2,1]];
  const PRED=[[[1,1],[1,1]],[[2,1],[0,1]],[[1,2],[1,-1]],[[2,1],[1,1]],[[-1,1],[2,1]]], G=grid(5);
  const terms=([a,b],[c,d])=>[[`${f(a)} × ${f(c)}`,f(a*c)],[`${f(a)} × ${Zp([0,d])}`,Z([0,a*d])],[`${Z([0,b])} × ${f(c)}`,Z([0,b*c])],[`${Z([0,b])} × ${Zp([0,d])}`,`${f(b*d)}i² = ${f(-b*d)}`]];
  return lesson("complex-arith","더하기는 이동, 곱하기는 회전","복소수의 계산을 평면 위의 움직임으로 봐요.","복소수 덧셈 뺄셈 곱셈 분배법칙 회전",
    ()=>({c:1,d:2,e:1,g:2,q:0,pick:-1,m:0,k:0,st:0,t:0,a:2,b:1,w:3}),
    [["화살표 잇기로 더하기",0],["빼기의 뜻",2],["분배법칙으로 곱하기",3],["i를 곱하면 90도",4],["돌고 늘어나는 곱셈",6]],
    [
    {n:"더하기",k:"직접 해보기",h:"화살표를 이어 붙여요",
     b:`<p>복소수를 원점에서 점까지 가는 <b>화살표</b>로 봐요. 더하기는 z 끝에서 w만큼 <b>더 이동</b>하는 거예요.</p>`,
     c:S=>ctl(range("w의 실수 부분","c",S.c,-3,3,1,f(S.c),"왼쪽","오른쪽")+range("w의 허수 부분","d",S.d,-3,3,1,f(S.d),"아래","위"))+`<p>z = 3 + i와 더하면 <b>${Z([3+S.c,1+S.d])}</b>예요. 실수끼리, i끼리 더해요.</p>`,
     hud:S=>[["w",Z([S.c,S.d]),0],["z + w",Z([3+S.c,1+S.d]),1]],
     scene:S=>{ const z=[3,1], s=add(z,[S.c,S.d]); return plane({R:6,arrows:[{t:z,m:"acc"},{f:z,t:s,m:"sun"},{t:s,m:"green"}],marks:[{at:z,name:"z = 3 + i"},{at:s,m:"green",name:"z + w"}]}); }},
    {n:"합 찍기",k:"직접 해보기",h:"합이 어디일지 눌러 봐요",
     b:`<p>파란 화살표 z와 노란 화살표 w가 있어요. <b>z + w</b>의 점을 계산해서 눌러 보세요.</p>`,
     c:S=>{ const [z,w]=SUMS[S.q], s=add(z,w), p=G[S.pick]; return ctl(`<p class="sentence">${Zp(z)} + ${Zp(w)}</p>`+act("nextq","다음 문제",1))+`<p>${!p?"작은 점을 눌러 보세요.":same(p,s)?`맞아요. <b>${Z(s)}</b>예요.`:`누른 점은 ${Z(p)}예요. 실수끼리, i끼리 따로 더해 봐요.`}</p>`; },
     hud:S=>[["찍은 점",G[S.pick]?Z(G[S.pick]):"–",1]],
     scene:S=>{ const [z,w]=SUMS[S.q], p=G[S.pick], ok=p&&same(p,add(z,w)); return clickPlane({R:5,arrows:[{t:z,m:"acc"},{t:w,m:"sun"},...(ok?[{f:z,t:p,m:"sun",dash:1},{t:p,m:"green"}]:[])],marks:[{at:z,name:"z"},{at:w,m:"sun",name:"w"},...(p?[{at:p,m:ok?"green":"bad",name:Z(p),r:8}]:[])]},G,"pick"); }},
    {n:"빼기",k:"직접 해보기",h:"빼기는 w에서 z까지 가는 길",
     b:`<p><b>z − w</b>는 w의 끝에서 z의 끝까지 가려면 얼마나 움직일지예요. 그 화살표를 원점으로 옮겨도 봐요.</p>`,
     c:S=>{ const w=[S.e,S.g], v=sub([2,3],w); return ctl(range("w의 실수 부분","e",S.e,-3,3,1,f(S.e),"왼쪽","오른쪽")+range("w의 허수 부분","g",S.g,-3,3,1,f(S.g),"아래","위"))+`<p>(2 + 3i) − ${Zp(w)} = <b>${Z(v)}</b></p>`; },
     r:`z − w의 길이는 두 점 사이의 거리예요.`,
     hud:S=>[["w",Z([S.e,S.g]),0],["z − w",Z(sub([2,3],[S.e,S.g])),1]],
     scene:S=>{ const z=[2,3], w=[S.e,S.g], v=sub(z,w); return plane({R:6,arrows:[{t:w,m:"sun"},{t:z,m:"acc"},{f:w,t:z,m:"green"},{t:v,m:"green",dash:1}],marks:[{at:z,name:"z = 2 + 3i"},{at:w,m:"sun",name:"w"},{at:v,m:"green",name:"z − w"}]}); }},
    {n:"곱하기",k:"직접 해보기",h:"괄호를 풀어 네 번 곱해요",
     b:`<p>곱셈은 <b>분배법칙</b>으로 풀어요. 한 칸씩 채우고, 마지막에 <b>i² = −1</b>로 바꿔 모아요.</p>`,
     c:S=>{ const [z,w]=MULS[S.m], r=mul(z,w), T=terms(z,w); return ctl(picks("문제","m",MULS.map(([z,w])=>`${Zp(z)}${Zp(w)}`),S.m)+GAP+act("term",S.k<5?"한 칸 계산":"처음부터"))+`<p>${!S.k?"눌러서 첫 칸을 계산해요.":S.k<5?`${T[S.k-1][0]} = <b>${T[S.k-1][1]}</b>`:`실수끼리, i끼리 모으면 <b>${Z(r)}</b>예요.`}</p>`; },
     r:`공식으로 쓰면 (a+bi)(c+di) = (ac−bd) + (ad+bc)i예요.`,
     hud:S=>[["채운 칸",Math.min(4,S.k)+" / 4",0],["곱",S.k<5?"?":Z(mul(...MULS[S.m])),1]],
     scene:S=>{ const [z,w]=MULS[S.m], T=terms(z,w), B=T.map((t,i)=>blk("ar"+i,-90+(i%2)*170,-80+Math.floor(i/2)*150,S.k>i?t[1]:"?",{w:150,d:100,h:S.k>i?36:30,fs:24,tone:S.k>i?(i===3?"bad":i?"acc":"sun"):"ghost"})); const c1=blk("hc",-90,-200,f(w[0]),{w:150,d:50,h:30}), c2=blk("hd",80,-200,Z([0,w[1]]),{w:150,d:50,h:30}), r1=blk("ha",-220,-80,f(z[0]),{w:60,d:60,h:30}), r2=blk("hb",-220,70,Z([0,z[1]]),{w:60,d:60,h:30}); return {B:[c1,c2,r1,r2,...B],L:[]}; }},
    {n:"i 곱하기",k:"직접 해보기",h:"i를 곱하면 90도 돌아요",
     b:`<p>(a + bi) × i = ai + bi² = <b>−b + ai</b>예요. 점을 직접 돌려 보세요. 길이는 어떻게 될까요?</p>`,
     c:S=>{ let z=START[S.st]; seq(S.t,()=>z=mul(z,[0,1])); return ctl(picks("시작 점","st",START.map(Z),S.st)+GAP+act("turn","× i"))+`<p>${!S.t?"×&nbsp;i를 눌러 보세요.":`${S.t}번 곱해서 <b>${Z(z)}</b>. 길이는 그대로이고 ${S.t%4?`${S.t%4*90}도 돌았어요`:"한 바퀴 돌아 제자리예요"}.`}</p>`; },
     hud:S=>{ let z=START[S.st]; seq(S.t,()=>z=mul(z,[0,1])); return [["곱한 횟수",S.t+"번",0],["지금 점",Z(z),1]]; },
     scene:S=>{ const s=START[S.st], all=seq(4,i=>{ let z=s; seq(i,()=>z=mul(z,[0,1])); return z; }), now=S.t%4, seen=Math.min(S.t,3); return plane({R:4,rings:[size(s)],arrows:[...seq(seen+1,i=>({t:all[i],m:"mute",thin:1,dash:1})),{t:all[now],m:"acc"}],marks:[...all.slice(0,seen+1).map((z,i)=>({at:z,m:i===now?"acc":"mute",name:Z(z)}))],arcs:S.t?[{t0:deg(all[(S.t-1)%4]),t1:deg(all[(S.t-1)%4])+90,r:40,m:"green"}]:[]}); }},
    {n:"2 + i 곱",k:"직접 해보기",h:"이번에는 2 + i를 곱해요",
     b:`<p>z를 고르고 <b>z × (2 + i)</b>를 먼저 손으로 계산해 보세요. 아래 줄과 맞춰 봐요.</p>`,
     c:S=>ctl(range("z의 실수 부분","a",S.a,-3,3,1,f(S.a),"−3","3")+range("z의 허수 부분","b",S.b,-3,3,1,f(S.b),"−3","3"))+calc([["2z",Z([2*S.a,2*S.b])],["z × i",Z([-S.b,S.a])],["더하면",Z(mul([S.a,S.b],[2,1]))]]),
     hud:S=>[["z",Z([S.a,S.b]),0],["z × (2 + i)",Z(mul([S.a,S.b],[2,1])),1]],
     scene:S=>{ const z=[S.a,S.b], two=[2*S.a,2*S.b], r=mul(z,[2,1]); return plane({R:9,arrows:[{t:two,m:"mute",dash:1},{f:two,t:r,m:"mute",dash:1},{t:r,m:"green"},{t:z,m:"acc"}],marks:[{at:z,name:"z"},{at:r,m:"green",name:"곱"}]}); }},
    {n:"돌고 늘기",k:"직접 해보기",h:"곱하면 도형째 돌고 늘어나요",
     b:`<p>작은 삼각형의 세 꼭짓점에 같은 수 w를 곱해요. 모양은 어떻게 될까요?</p>`,
     c:S=>{ const w=W[S.w], r=size(w); return ctl(picks("곱할 수 w","w",W.map(Z),S.w))+`<p>모양은 그대로예요. 길이는 <b>${f(r)}배</b>, 원점을 중심으로 <b>${f(deg(w))}도</b> 돌았어요.</p>`; },
     r:`w의 길이가 늘어난 배수, w의 방향이 돌아간 각도예요. 다음 레슨에서 계산으로 확인해요.`,
     hud:S=>[["늘어난 배수",f(size(W[S.w]))+"배",0],["돌아간 각도",f(deg(W[S.w]))+"°",1]],
     scene:S=>{ const w=W[S.w], v=SHAPE.map(z=>mul(z,w)); return plane({R:5,shapes:[{v:SHAPE,m:"mute"},{v,m:"acc"}],arrows:[{t:[1,0],m:"mute",thin:1},{t:w,m:"sun"}],arcs:[{t0:0,t1:deg(w),r:30,m:"green"}],marks:[{at:w,m:"sun",name:"w = "+Z(w)},{at:v[2],name:Z(v[2])}]}); }},
    {n:"점 예측",k:"직접 해보기",h:"곱이 어디에 올지 눌러요",
     b:`<p>계산해도 좋고, <b>각도를 더하고 길이를 곱하는</b> 느낌으로 어림해도 좋아요.</p>`,
     c:S=>{ const [z,w]=PRED[S.q%PRED.length], r=mul(z,w), p=G[S.pick]; return ctl(`<p class="sentence">${Zp(z)} × ${Zp(w)}</p>`+act("nextq","다음 문제",1))+`<p>${!p?"작은 점을 눌러 보세요.":same(p,r)?`맞아요! <b>${Z(r)}</b>예요.`:`누른 점은 ${Z(p)}예요. 네 번 곱해 모으고 i²을 −1로 바꿔요.`}</p>`; },
     hud:S=>[["찍은 점",G[S.pick]?Z(G[S.pick]):"–",1]],
     scene:S=>{ const [z,w]=PRED[S.q%PRED.length], r=mul(z,w), p=G[S.pick], ok=p&&same(p,r), both=same(z,w); return clickPlane({R:5,arrows:[{t:z,m:"acc"},{t:w,m:"sun"},...(ok?[{t:r,m:"green"}]:[])],marks:[{at:z,name:both?"z = w":"z"},...(both?[]:[{at:w,m:"sun",name:"w"}]),...(p?[{at:p,m:ok?"green":"bad",name:Z(p),r:8}]:[])]},G,"pick"); }}
    ],
    {enter:S=>{ S.q=0; S.pick=-1; S.k=0; S.t=0; }, changed:(S,k)=>{ if(k==="m") S.k=0; if(k==="st") S.t=0; },
     acts:{nextq:S=>{ S.q=(S.q+1)%(S.step===1?SUMS.length:PRED.length); S.pick=-1; }, term:S=>{ S.k=(S.k+1)%6; }, turn:S=>{ S.t++; }}});
})();

/* ═════════ 3. 크기와 각도 ═════════ */
const POLARFORM=(()=>{
  const SZ=[[[3,4],[7,5,12,25],1],[[-6,8],[10,2,14,100],0],[[5,-12],[17,7,13,169],2],[[1,1],["2","1","√2"],2]];
  const AG=[[0,1],[-3,0],[2,2],[0,-2],[-1,1],[3,-3]];
  const DV=[[[6,150],[2,60],[[3,90],[3,210],[4,90]]],[[8,200],[4,50],[[4,150],[2,150],[2,250]]],[[5,30],[1,90],[[5,120],[4,300],[5,300]]]];
  const EASY=[["(3 + 4i) + (1 − 2i)",0,"더하기는 실수끼리, i끼리면 끝이에요."],["2∠50°를 5번 곱하기",1,"크기는 2⁵, 각도는 250°로 바로 나와요."],["5∠20° × 2∠40°",1,"크기는 곱해서 10, 각도는 더해서 60°예요."],["점 3 + i에서 1 − i만큼 이동",0,"이동은 덧셈이라 좌표가 편해요."]];
  const tag=([r,t])=>`${f(r)}∠${f(t)}°`;
  return lesson("polar-form","크기와 각도로 말하기","점을 ‘얼마나 멀리, 어느 방향’으로 말하면 곱셈이 쉬워져요.","절댓값 편각 극형식 크기 각도",
    ()=>({a:3,b:4,q:0,ans:-1,g:0,t:0,r:2,th:30,p:30,s:60,e:0,v:-1}),
    [["크기 구하기",0],["각도 읽기",2],["좌표와 크기·각도 바꾸기",3],["곱셈은 곱하고 더하기",4],["편한 표현 고르기",6]],
    [
    {n:"크기",k:"직접 해보기",h:"원점에서 얼마나 멀까요?",
     b:`<p>복소수의 <b>크기</b>는 화살표의 길이예요. 가로 a, 세로 b인 직각삼각형의 빗변이니 <b>√(a² + b²)</b>예요.</p>`,
     c:S=>ctl(range("a","a",S.a,-5,5,1,f(S.a),"−5","5")+range("b","b",S.b,-5,5,1,f(S.b),"−5","5"))+`<p>√(${par(S.a)}² + ${par(S.b)}²) = √${S.a*S.a+S.b*S.b} = <b>${f(Math.hypot(S.a,S.b))}</b></p>`,
     r:`크기는 |z|라고 써요. 음수를 제곱하면 양수라서 방향과 상관없이 0 이상이에요.`,
     hud:S=>[["z",Z([S.a,S.b]),0],["크기 |z|",root(S.a*S.a+S.b*S.b),1]],
     scene:S=>{ const z=[S.a,S.b]; return plane({R:7.5,rings:[size(z)],arrows:[{t:[S.a,0],m:"sun",thin:1},{f:[S.a,0],t:z,m:"green",thin:1},{t:z,m:"acc"}],marks:[{at:z,name:Z(z)}]}); }},
    {n:"크기 문제",k:"직접 해보기",h:"크기를 직접 계산해 봐요",
     b:`<p>제곱해서 더하고, 마지막에 <b>제곱근</b>을 씌워요. 7(= 3 + 4)처럼 그냥 더하면 안 돼요.</p>`,
     c:S=>{ const [z,o,k]=SZ[S.q], a=S.ans; return ctl(picks(`|${Z(z)}|은?`,"ans",o.map(String),a)+GAP+act("nextq","다음 문제",1))+`<p>${a<0?"답을 골라 보세요.":a===k?`맞아요. ${par(z[0])}² + ${par(z[1])}² = ${z[0]**2+z[1]**2}, 그 제곱근이에요.`:"다시 봐요. 두 제곱을 더한 뒤 제곱근을 씌워요."}</p>`; },
     hud:S=>[["z",Z(SZ[S.q][0]),0],["크기",S.ans===SZ[S.q][2]?String(SZ[S.q][1][S.ans]):"?",1]],
     scene:S=>{ const z=SZ[S.q][0], [a,b]=z, R=Math.max(Math.abs(a),Math.abs(b))+1; return plane({R,arrows:[{t:[a,0],m:"sun",thin:1},{f:[a,0],t:z,m:"green",thin:1},{t:z,m:"acc"}],marks:[{at:z,name:Z(z)},{at:[a/2,0],m:"sun",name:f(Math.abs(a)),r:3},{at:[a,b/2],m:"green",name:f(Math.abs(b)),r:3}]}); }},
    {n:"각도",k:"직접 해보기",h:"어느 방향인지 맞춰 봐요",
     b:`<p><b>각도</b>(편각)는 오른쪽(양의 실수축)에서 <b>시계 반대 방향</b>으로 재요. 초록 화살표를 점에 맞춰 보세요.</p>`,
     c:S=>{ const z=AG[S.q], t=deg(z); return ctl(range("각도","g",S.g,0,345,15,S.g+"°","0°","345°")+act("nextq","다음 점",1))+`<p>${S.g===t?`맞았어요! ${Z(z)}의 각도는 <b>${t}°</b>예요.`:`점 ${Z(z)} 쪽을 가리키도록 돌려 보세요.`}</p>`; },
     r:`각도는 360°를 더해도 같은 방향이에요. 270°는 −90°라고도 해요. 0에는 각도를 정하지 않아요.`,
     hud:S=>[["점",Z(AG[S.q]),0],["내 각도",S.g+"°",1]],
     scene:S=>{ const z=AG[S.q], ok=S.g===deg(z), tip=polar(3.4,S.g); return plane({R:4,arrows:[{t:tip,m:ok?"green":"sun"}],arcs:[{t0:0,t1:S.g,r:44,m:ok?"green":"sun"}],marks:[{at:z,name:Z(z),r:8}]}); }},
    {n:"바꾸기",k:"직접 해보기",h:"크기와 각도에서 좌표로",
     b:`<p>크기 r, 각도 θ를 알면 <b>a = r cos θ, b = r sin θ</b>예요. 거꾸로는 크기를 √로, 각도를 방향으로 읽어요.</p>`,
     c:S=>ctl(range("크기 r","r",S.r,1,5,1,String(S.r),"1","5")+range("각도 θ","th",S.th,0,345,15,S.th+"°","0°","345°"))+calc([["a = r cos θ",f(polar(S.r,S.th)[0])],["b = r sin θ",f(polar(S.r,S.th)[1])]]),
     r:`30°, 45°, 60°처럼 잘 아는 각이 아니면 소수로 어림해요.`,
     hud:S=>[["크기·각도",tag([S.r,S.th]),0],["좌표",Z(polar(S.r,S.th)),1]],
     scene:S=>{ const z=polar(S.r,S.th); return plane({R:6,rings:[S.r],arrows:[{t:[z[0],0],m:"sun",thin:1},{f:[z[0],0],t:z,m:"green",thin:1},{t:z,m:"acc"}],arcs:[{t0:0,t1:S.th,r:30,m:"acc"}],marks:[{at:z,name:Z(z)}]}); }},
    {n:"곱하기",k:"직접 해보기",h:"크기는 곱하고 각도는 더해요",
     b:`<p>z의 크기는 2, w는 1.5예요. 각도를 바꿔 보고 <b>zw의 크기와 각도</b>를 확인해요.</p>`,
     c:S=>{ const z=polar(2,S.p), w=polar(1.5,S.s), q=mul(z,w); return ctl(range("z의 각도","p",S.p,0,180,15,S.p+"°","0°","180°")+range("w의 각도","s",S.s,0,165,15,S.s+"°","0°","165°"))+`<p>좌표로 곱하면 ${Z(q)}. 크기 <b>${f(size(q))}</b> = 2 × 1.5, 각도 <b>${f((S.p+S.s)%360)}°</b> = ${S.p}° + ${S.s}°${S.p+S.s>=360?" − 360°":""}예요.</p>`; },
     r:`이 규칙은 삼각함수 덧셈 공식에서 나와요. 2장에서 한 줄로 정리해요.`,
     hud:S=>[["zw의 크기","3",0],["zw의 각도",f((S.p+S.s)%360)+"°",1]],
     scene:S=>{ const z=polar(2,S.p), w=polar(1.5,S.s), q=mul(z,w); return plane({R:4,rings:[3],...vecs([vec(z,"acc","z"),vec(w,"sun","w"),vec(q,"green","zw")]),arcs:[{t0:0,t1:S.p,r:26,m:"acc"},{t0:S.p,t1:S.p+S.s,r:52,m:"sun"}]}); }},
    {n:"나누기",k:"직접 해보기",h:"크기는 나누고 각도는 빼요",
     b:`<p>나눗셈은 곱셈을 되돌려요. <b>w를 곱해서 z가 되는 수</b>를 찾으면 돼요. 크기∠각도로 골라 보세요.</p>`,
     c:S=>{ const [z,w,o]=DV[S.e%3], a=S.v; return ctl(picks(`${tag(z)} ÷ ${tag(w)}`,"v",o.map(tag),a)+GAP+act("nexte","다음 문제",1))+`<p>${a<0?"골라 보세요.":o[a][0]===z[0]/w[0]&&o[a][1]===(z[1]-w[1]+360)%360?`맞아요. ${z[0]} ÷ ${w[0]} = ${z[0]/w[0]}, ${z[1]}° − ${w[1]}° = ${(z[1]-w[1]+360)%360}°`:`확인해 봐요. 고른 수에 w를 곱하면 ${tag([o[a][0]*w[0],(o[a][1]+w[1])%360])}라서 z가 아니에요.`}</p>`; },
     hud:S=>{ const [z,w,o]=DV[S.e%3], a=o[S.v], ok=a&&a[0]===z[0]/w[0]&&a[1]===(z[1]-w[1]+360)%360; return [["몫",a?tag(a):"?",ok?1:0]]; },
     scene:S=>{ const [z,w,o]=DV[S.e%3], a=o[S.v], Zz=polar(...z), Ww=polar(...w), q=a&&polar(...a); return plane({R:Math.ceil(z[0])+1,...vecs([vec(Zz,"acc","z = "+tag(z)),vec(Ww,"sun","w = "+tag(w)),...(a?[vec(q,"green","고른 몫")]:[])])}); }},
    {n:"편한 쪽",k:"직접 해보기",h:"어느 표현이 더 편할까요?",
     b:`<p>같은 수를 <b>좌표</b>(a + bi)로도, <b>크기∠각도</b>로도 쓸 수 있어요. 계산에 맞는 쪽을 골라 보세요.</p>`,
     c:S=>{ const [q,k,why]=EASY[S.t]; return ctl(`<p class="sentence">${q}</p>`+picks("편한 표현","ans",["좌표","크기·각도"],S.ans)+GAP+act("nextt","다음 문제",1))+`<p>${S.ans<0?"골라 보세요.":S.ans===k?why:"할 수는 있지만 돌아가는 길이에요. 다른 쪽을 골라 봐요."}</p>`; },
     hud:S=>[["문제",(S.t+1)+" / 4",0],["판정",S.ans<0?"–":S.ans===EASY[S.t][1]?"좋아요":"다시",1]],
     scene:S=>{ const k=EASY[S.t][1], pad=(i,face)=>blk("pd"+i,120,i?110:-110,face,{w:190,d:130,h:24,fs:24,tone:S.ans===i?(i===k?"acc":"bad"):""}), a=pad(0,"a + bi"), b=pad(1,"r∠θ"), j=part("pack","job",S.ans<0?-170:120,S.ans<0?0:S.ans?110:-110,{z:S.ans<0?0:24,w:84,d:66,h:48,m:"sun",text:"문제",fs:18}); return {B:[a,b,j],L:[under(a,"좌표"),under(b,"크기·각도")],W:[link(blk("src",-170,0,"",{w:90,d:70}),a),link(blk("src",-170,0,"",{w:90,d:70}),b)]}; }},
    {n:"삼각함수",k:"직접 해보기",h:"cos과 sin이 다시 나와요",
     b:`<p>geom 앱의 삼각함수가 여기서 좌표가 돼요. 그래서 <b>z = r(cos θ + i sin θ)</b>라고 써요. <b>극형식</b>이에요.</p>`,
     c:S=>ctl(range("각도 θ","th",S.th,0,345,15,S.th+"°","0°","345°"))+`<p>크기가 1이면 z = <b>${Z(polar(1,S.th))}</b>. cos²θ + sin²θ = 1이라 늘 원 위에 있어요.</p>`,
     hud:S=>[["cos θ",f(polar(1,S.th)[0]),0],["sin θ",f(polar(1,S.th)[1]),1]],
     scene:S=>{ const z=polar(1,S.th); return plane({R:1.3,half:175,rings:[1],arrows:[{t:[z[0],0],m:"sun"},{f:[z[0],0],t:z,m:"green"},{t:z,m:"acc"}],arcs:[{t0:0,t1:S.th,r:32,m:"acc"}],marks:[{at:z,name:"cos θ + i sin θ"}]}); }}
    ],
    {enter:S=>{ S.q=0; S.ans=-1; S.g=0; S.v=-1; S.e=0; S.t=0; },
     acts:{nextq:S=>{ S.q=(S.q+1)%(S.step===1?SZ.length:AG.length); S.ans=-1; S.g=0; }, nexte:S=>{ S.e=(S.e+1)%3; S.v=-1; }, nextt:S=>{ S.t=(S.t+1)%EASY.length; S.ans=-1; }}});
})();

/* ═════════ 4. 거듭제곱과 제곱근 ═════════ */
const POWERROOT=(()=>{
  const EIGHT=[[1,1],[0,2],[-4,0],[16,0]], EL=["1 + i","(1+i)² = 2i","(1+i)⁴ = −4","(1+i)⁸ = 16"];
  const SQ=[[4,90],[4,180],[9,0],[4,240]], CUBE=[[[8,0],0],[[-8,0],60],[[0,8],30]], RS=[.8,1,1.25];
  const pows=(z,n)=>{ const a=[z]; for(let i=1;i<n;i++) a.push(mul(a.at(-1),z)); return a; };
  return lesson("de-moivre","거듭제곱과 제곱근의 그림","여러 번 곱하면 각도가 쌓여요. 제곱근은 그 반대예요.","드무아브르 거듭제곱 제곱근 세제곱근",
    ()=>({n:1,m:3,k:0,t:0,r:1,th:0,j:0,c:0,i:0,u:1,a:40,g:4}),
    [["각도가 n배",0],["드무아브르 공식",1],["(1 + i)⁸ 빠르게",3],["제곱근이 두 개",5],["세제곱근의 정삼각형",6]],
    [
    {n:"n번 곱하기",k:"직접 해보기",h:"곱할 때마다 30°씩 돌아요",
     b:`<p>크기 1, 각도 30°인 z를 계속 곱해요. 크기는 1 × 1이라 그대로이고 <b>각도만 더해져요.</b></p>`,
     c:S=>ctl(act("more",S.n<13?"z 한 번 더 곱하기":"처음부터"))+`<p>z${sup(S.n)}의 각도는 30° × ${S.n} = <b>${30*S.n}°</b>예요.${30*S.n>360?` 한 바퀴를 빼면 ${30*S.n-360}°예요.`:30*S.n===360?" 딱 한 바퀴라 1이에요.":""}</p>`,
     hud:S=>[["곱한 횟수",S.n+"번",0],["z"+sup(S.n),Z(polar(1,30*S.n)),1]],
     scene:S=>{ const z=polar(1,30*S.n); return plane({R:1.3,rings:[1],arrows:[{t:z,m:"acc"}],arcs:[{t0:0,t1:Math.min(360,30*S.n),r:36,m:"green"}],marks:[...seq(Math.min(12,S.n-1),i=>({at:polar(1,30*(i+1)),m:"mute",r:4})),{at:z,name:`z${sup(S.n)}`,r:8}]}); }},
    {n:"드무아브르",k:"개념",h:"각도는 n배, 이것이 공식이에요",
     b:`<p><b>(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ</b></p><p>이 식을 <b>드무아브르 공식</b>이라고 해요. n번 곱하면 각도 θ가 n번 더해진다는 말이에요.</p>`,
     r:`크기가 r이면 (r∠θ)ⁿ = rⁿ∠nθ예요. 여기서 n은 자연수로 생각해요.`,
     hud:()=>[["θ","40°",0],["3θ","120°",1]],
     scene:()=>plane({R:1.3,rings:[1],...vecs([vec(polar(1,40),"acc","z"),vec(polar(1,80),"sun","z²"),vec(polar(1,120),"green","z³")]),arcs:[{t0:0,t1:40,r:30,m:"acc"},{t0:40,t1:80,r:44,m:"sun"},{t0:80,t1:120,r:58,m:"green"}]})},
    {n:"공식 쓰기",k:"직접 해보기",h:"30°의 거듭제곱을 바로 구해요",
     b:`<p>(cos 30° + i sin 30°)ⁿ을 n번 곱하지 않고, <b>30n도의 cos, sin</b>만 구하면 돼요.</p>`,
     c:S=>ctl(range("지수 n","m",S.m,1,12,1,String(S.m),"1","12"))+calc([["각도",`30° × ${S.m} = ${30*S.m}°`],["cos",f(polar(1,30*S.m)[0])],["sin",f(polar(1,30*S.m)[1])]]),
     hud:S=>[["zⁿ",Z(polar(1,30*S.m)),1]],
     scene:S=>{ const z=polar(1,30*S.m); return plane({R:1.3,rings:[1],arrows:[{t:polar(1,30),m:"mute",dash:1},{t:[z[0],0],m:"sun",thin:1},{f:[z[0],0],t:z,m:"green",thin:1},{t:z,m:"acc"}],marks:[{at:z,name:Z(z),r:8}]}); }},
    {n:"(1+i)⁸",k:"직접 해보기",h:"(1 + i)⁸을 세 번 만에",
     b:`<p>여덟 번 곱하지 말고 <b>제곱을 세 번</b> 해요. 눌러서 한 번씩 제곱해 보세요.</p>`,
     c:S=>ctl(act("sq",S.k<3?"제곱하기":"처음부터"))+`<p>${["시작은 1 + i예요. 크기 √2, 각도 45°예요.","(1+i)² = 1 + 2i + i² = <b>2i</b>. 각도 90°.","(2i)² = 4i² = <b>−4</b>. 각도 180°.","(−4)² = <b>16</b>. (√2)⁸ = 16, 45° × 8 = 360°와 같아요."][S.k]}</p>`,
     hud:S=>[["크기",S.k?String([2,4,16][S.k-1]):"√2",0],["각도",45*2**S.k+"°",1]],
     scene:S=>{ const R=[2,3,5,18][S.k], z=EIGHT[S.k]; return plane({R,arrows:[...EIGHT.slice(0,S.k).map(t=>({t,m:"mute",thin:1,dash:1})),{t:z,m:"acc"}],marks:[{at:z,name:EL[S.k],r:8}]}); }},
    {n:"제곱근",k:"직접 해보기",h:"제곱근은 각도를 반으로",
     b:`<p>z² = w인 z를 찾아요. 제곱하면 크기는 제곱, 각도는 2배예요. <b>거꾸로</b> 맞춰 보세요.</p>`,
     c:S=>{ const [R,T]=SQ[S.j], z=polar(S.r,S.th), ok=same(mul(z,z),polar(R,T)); return ctl(picks("목표 w","j",SQ.map(w=>Z(polar(...w))),S.j)+GAP+range("z의 크기","r",S.r,1,4,1,String(S.r),"1","4")+range("z의 각도","th",S.th,0,345,15,S.th+"°","0°","345°"))+`<p>${ok?`맞아요! 크기 √${R} = ${S.r}, 각도 ${S.th}° × 2.`:`z² = ${Z(mul(z,z))}`}</p>`; },
     hud:S=>[["목표 w",Z(polar(...SQ[S.j])),0],["z²",Z(mul(polar(S.r,S.th),polar(S.r,S.th))),1]],
     scene:S=>{ const w=polar(...SQ[S.j]), z=polar(S.r,S.th), q=mul(z,z), ok=same(q,w); return plane({R:Math.max(10,S.r*S.r)>10?17:10,arrows:[{t:q,m:"green",dash:1},{t:z,m:"acc"}],marks:[{at:w,m:"sun",name:"w",r:9},{at:q,m:"green",name:ok?"":"z²",r:5},{at:z,name:"z"}]}); }},
    {n:"두 개",k:"직접 해보기",h:"왜 제곱근이 두 개일까요?",
     b:`<p>각도 90°는 450°와 같은 방향이에요. 반으로 나누면 <b>45°와 225°</b>, 두 방향이 나와요.</p>`,
     c:S=>{ const z=S.i?[-1,-1]:[1,1]; return ctl(picks("확인할 근","i",["1 + i","−1 − i"],S.i))+calc([["각도",S.i?"225°":"45°"],["2배",S.i?"450° = 360° + 90°":"90°"],["직접 곱하면",`${Zp(z)}² = ${Z(mul(z,z))}`]]); },
     r:`0이 아닌 복소수의 제곱근은 두 개이고, 원점을 중심으로 마주 보고 있어요.`,
     hud:S=>[["근",S.i?"−1 − i":"1 + i",0],["제곱","2i",1]],
     scene:S=>{ const t=S.i?225:45; return plane({R:2.5,rings:[Math.SQRT2],arrows:[{t:[1,1],m:S.i?"mute":"acc"},{t:[-1,-1],m:S.i?"acc":"mute"},{t:[0,2],m:"green"}],arcs:[{t0:0,t1:t,r:30,m:"acc"},{t0:0,t1:2*t,r:S.i?54:46,m:"green"}],marks:[{at:[1,1],m:S.i?"mute":"acc",name:"1 + i"},{at:[-1,-1],m:S.i?"acc":"mute",name:"−1 − i"},{at:[0,2],m:"green",name:"2i"}]}); }},
    {n:"세제곱근",k:"직접 해보기",h:"세 개가 정삼각형을 이뤄요",
     b:`<p>z³ = w의 근은 크기가 같고 <b>120°씩</b> 벌어져요. 각도를 3으로 나누니 360°가 120°가 되거든요.</p>`,
     c:S=>{ const [w,a]=CUBE[S.c], t=a+120*S.u; return ctl(picks("w","c",CUBE.map(c=>Z(c[0])),S.c)+GAP+picks("확인할 근","u",[0,1,2].map(k=>Z(polar(2,a+120*k))),S.u))+`<p>크기 2³ = 8, 각도 ${t}° × 3 = <b>${3*t}°</b>${3*t>=360?` = ${3*t%360}°`:""}. 그래서 ${Z(w)}예요.</p>`; },
     hud:S=>[["근의 개수","3개",0],["세제곱",Z(CUBE[S.c][0]),1]],
     scene:S=>{ const a=CUBE[S.c][1], v=[0,1,2].map(k=>polar(2,a+120*k)); return plane({R:2.6,rings:[2],shapes:[{v,m:"acc"}],arrows:[{t:v[S.u],m:"sun"}],arcs:[{t0:0,t1:a+120*S.u,r:30,m:"sun"}],marks:v.map((z,k)=>({at:z,m:k===S.u?"sun":"acc",name:Z(z)}))}); }},
    {n:"슬라이더",k:"직접 해보기",h:"크기와 각도를 함께 확인해요",
     b:`<p>(r∠θ)ⁿ = <b>rⁿ∠nθ</b>예요. 크기가 1보다 작으면 안으로, 크면 밖으로 가요. 점은 z부터 zⁿ까지예요.</p>`,
     c:S=>ctl(picks("크기 r","r",RS.map(String),RS.indexOf(RS[S.r]))+GAP+range("각도 θ","a",S.a,20,60,10,S.a+"°","20°","60°")+range("지수 n","g",S.g,1,6,1,String(S.g),"1","6"))+`<p>크기 ${RS[S.r]}${sup(S.g)} = <b>${f(RS[S.r]**S.g)}</b>, 각도 ${S.a}° × ${S.g} = <b>${S.a*S.g}°</b></p>`,
     hud:S=>[["크기",f(RS[S.r]**S.g),0],["각도",S.a*S.g+"°",1]],
     scene:S=>{ const v=pows(polar(RS[S.r],S.a),S.g); return plane({R:4.2,rings:[1],arrows:v.map((z,i)=>({f:i?v[i-1]:[0,0],t:z,m:i===S.g-1?"green":"mute",thin:1,dash:i<S.g-1&&i>0?1:0})),marks:v.map((z,i)=>({at:z,m:i===S.g-1?"green":"acc",r:i===S.g-1?8:4,name:i===S.g-1?"z"+(S.g>1?sup(S.g):""):""}))}); }}
    ],
    {enter:S=>{ S.n=1; S.k=0; if(S.step===4){ S.r=1; S.th=0; } if(S.step===7) S.r=2; },
     changed:(S,k)=>{ if(k==="j"){ S.r=1; S.th=0; } },
     acts:{more:S=>{ S.n=S.n<13?S.n+1:1; }, sq:S=>{ S.k=(S.k+1)%4; }}});
})();

/* ═════════ 5. 1의 거듭제곱근 ═════════ */
const UNITROOTS=(()=>{
  const ROOT=n=>seq(n,k=>polar(1,360*k/n)), NS3=[3,4,6], NP=[2,3,4];
  const uni=o=>plane({R:1.3,rings:[1],...o});
  const names=(n,k)=>k?(k>1?"ω"+sup(k):"ω"):"1";
  return lesson("roots-of-unity","1의 거듭제곱근: 원 위의 정다각형","n번 곱해 1이 되는 수들은 원 위에 고르게 놓여요.","단위근 정다각형 오메가 나머지",
    ()=>({np:2,th:0,c:0,k:1,n:5,sn:0,add:1,t:0,h:1,a:3,b:4,e:14,j:5}),
    [["근이 n개인 까닭",0],["정n각형의 꼭짓점",2],["모두 더하면 0",3],["곱하면 한 칸",4],["지수는 나머지로",7]],
    [
    {n:"1이 되는 수",k:"직접 해보기",h:"n번 곱해 1이 되는 방향 찾기",
     b:`<p>zⁿ = 1이면 크기는 1이에요. 그러니 <b>n × θ가 360°의 배수</b>가 되는 각도를 찾으면 돼요.</p>`,
     c:S=>{ const n=NP[S.np], t=n*S.th; return ctl(picks("n","np",NP.map(String),S.np)+GAP+range("z의 각도 θ","th",S.th,0,345,15,S.th+"°","0°","345°"))+`<p>${n} × ${S.th}° = ${t}°. ${t%360?"1이 아니에요.":`<b>1이에요!</b> 이런 각도는 ${n}개예요.`}</p>`; },
     hud:S=>[["z",Z(polar(1,S.th)),0],["z"+sup(NP[S.np]),Z(polar(1,NP[S.np]*S.th)),1]],
     scene:S=>{ const n=NP[S.np], z=polar(1,S.th), q=polar(1,n*S.th), ok=same(q,[1,0]); return uni({arrows:[{t:z,m:ok?"green":"acc"},{t:q,m:"sun",dash:1}],arcs:[{t0:0,t1:S.th,r:34,m:"acc"}],marks:[{at:z,m:ok?"green":"acc",name:"z",r:8},{at:q,m:"sun",name:same(q,z)?"":"z"+sup(n),r:5}]}); }},
    {n:"3·4·6",k:"직접 해보기",h:"근을 하나씩 구해요",
     b:`<p>k번째 근의 각도는 <b>360° × k ÷ n</b>이에요. 눌러서 좌표를 하나씩 구해 보세요.</p>`,
     c:S=>{ const n=NS3[S.c], k=Math.min(S.k,n)-1, t=360*k/n; return ctl(picks("z의 몇 제곱이 1?","c",NS3.map(v=>"n = "+v),S.c)+GAP+act("root",S.k<n?"다음 근":"처음부터"))+calc([["번호 k",String(k)],["각도",t+"°"],["좌표",Z(polar(1,t))]]); },
     r:`√3 ÷ 2는 약 0.87이에요. 그래서 3개, 6개일 때 0.87이 나와요.`,
     hud:S=>[["구한 근",Math.min(S.k,NS3[S.c])+" / "+NS3[S.c],1]],
     scene:S=>{ const n=NS3[S.c], v=ROOT(n).slice(0,S.k); return uni({arrows:[{t:v.at(-1),m:"acc"}],marks:v.map((z,i)=>({at:z,m:i===v.length-1?"sun":"acc",name:Z(z)}))}); }},
    {n:"정다각형",k:"직접 해보기",h:"근을 이으면 정n각형이에요",
     b:`<p>근 n개가 원을 <b>똑같이 n등분</b>해요. n을 바꿔 보세요.</p>`,
     c:S=>ctl(range("n","n",S.n,3,12,1,String(S.n),"3","12"))+`<p>이웃한 근 사이는 360° ÷ ${S.n} = <b>${f(360/S.n)}°</b>예요. 점 ${S.n}개가 정${S.n}각형이 돼요.</p>`,
     r:`근 하나는 늘 1이에요. n이 커지면 다각형은 원에 가까워져요.`,
     hud:S=>[["꼭짓점",S.n+"개",0],["사이 각",f(360/S.n)+"°",1]],
     scene:S=>{ const v=ROOT(S.n); return uni({shapes:[{v,m:"acc"}],arcs:[{t0:0,t1:360/S.n,r:40,m:"green"}],arrows:[{t:v[1],m:"sun",thin:1}],marks:v.map((z,i)=>({at:z,m:i?"acc":"sun",name:i?"":"1"}))}); }},
    {n:"합은 0",k:"직접 해보기",h:"모두 더하면 제자리예요",
     b:`<p>더하기는 화살표 이어 붙이기였죠. 근 화살표를 <b>차례로 이어</b> 어디서 끝나는지 보세요.</p>`,
     c:S=>{ const n=NP.concat(5,6)[S.sn], k=Math.min(S.add,n), s=ROOT(n).slice(0,k).reduce(add,[0,0]); return ctl(picks("n","sn",[2,3,4,5,6].map(String),S.sn)+GAP+act("plus",S.add<n?"다음 근 더하기":"처음부터"))+`<p>${k}개의 합은 <b>${Z(s)}</b>${k===n?"이에요. 원점으로 돌아왔어요.":"예요."}</p>`; },
     r:`합을 S라 하면 ω × S = S예요. 근들이 한 칸씩 자리만 바꾸니까요. ω가 1이 아니라서 S = 0이에요.`,
     hud:S=>{ const n=NP.concat(5,6)[S.sn], k=Math.min(S.add,n); return [["더한 개수",k+" / "+n,0],["합",Z(ROOT(n).slice(0,k).reduce(add,[0,0])),1]]; },
     scene:S=>{ const n=NP.concat(5,6)[S.sn], v=ROOT(n).slice(0,Math.min(S.add,n)), path=[[0,0]]; v.forEach(z=>path.push(add(path.at(-1),z))); const e=path.at(-1); return plane({R:2.2,arrows:v.map((z,i)=>({f:path[i],t:path[i+1],m:i%2?"sun":"acc"})),marks:[{at:e,m:"green",name:"합",r:7}]}); }},
    {n:"한 칸 돌기",k:"직접 해보기",h:"ω를 곱하면 한 칸 옮겨요",
     b:`<p>n = 6에서 각도 60°인 근을 <b>ω</b>(오메가)라고 해요. 1에 ω를 계속 곱해 보세요.</p>`,
     c:S=>ctl(act("spin","× ω"))+`<p>${S.t} 번 곱해 각도 ${S.t%6*60}°, 점은 <b>${names(6,S.t%6)}</b>예요. ${S.t&&!(S.t%6)?"ω⁶ = 1이라 다시 처음이에요.":"근에 근을 곱해도 근이에요."}</p>`,
     hud:S=>[["곱한 횟수",S.t+"번",0],["지금 점",Z(polar(1,60*S.t)),1]],
     scene:S=>{ const v=ROOT(6), k=S.t%6; return uni({shapes:[{v,m:"mute"}],arrows:[{t:v[k],m:"acc"}],arcs:S.t?[{t0:60*(S.t-1),t1:60*S.t,r:42,m:"green"}]:[],marks:v.map((z,i)=>({at:z,m:i===k?"sun":"mute",name:names(6,i),r:i===k?9:5}))}); }},
    {n:"몇 칸씩",k:"직접 해보기",h:"어떤 근이 모두를 지나갈까",
     b:`<p>n = 12에서 ω<sup>j</sup>를 거듭 곱하면 <b>j칸씩</b> 뛰어요. 12개를 모두 밟는 j를 찾아보세요.</p>`,
     c:S=>{ const m=12/gcd(S.j,12); return ctl(range("한 번에 j칸","j",S.j,1,11,1,S.j+"칸","1칸","11칸"))+`<p>${m} 개의 점을 밟고 돌아와요. ${m===12?"<b>모두 지나가요.</b>":`j와 12가 ${gcd(S.j,12)}로 함께 나눠져서 일부만 밟아요.`}</p>`; },
     r:`12와 공통으로 나누는 수가 1뿐인 j(1, 5, 7, 11)가 만드는 근을 원시근이라고 해요.`,
     hud:S=>[["밟은 점",12/gcd(S.j,12)+" / 12",1]],
     scene:S=>{ const m=12/gcd(S.j,12), v=seq(m,i=>polar(1,30*S.j*i)), all=ROOT(12); return uni({shapes:[{v,m:"acc"}],marks:all.map(z=>({at:z,m:v.some(q=>same(q,z))?"acc":"mute",r:v.some(q=>same(q,z))?7:4}))}); }},
    {n:"시계",k:"직접 해보기",h:"12개의 근은 시계와 같아요",
     b:`<p>ω<sup>a</sup> × ω<sup>b</sup> = ω<sup>a+b</sup>예요. a시에서 b시간 뒤와 같아요. 다만 복소평면은 <b>반대 방향</b>으로 돌아요.</p>`,
     c:S=>{ const s=(S.a+S.b)%12; return ctl(range("a","a",S.a,0,11,1,String(S.a),"0","11")+range("b","b",S.b,0,11,1,String(S.b),"0","11"))+`<p>ω${sup(S.a)} × ω${sup(S.b)} = ω${sup(S.a+S.b)} = <b>ω${sup(s)}</b></p>`; },
     hud:S=>[["a + b",String(S.a+S.b),0],["12로 나눈 나머지",String((S.a+S.b)%12),1]],
     scene:S=>{ const k=board({R:1.3,half:140,cx:-80,rings:[1]}), s=(S.a+S.b)%12; k.b.marks=ROOT(12).map((z,i)=>({at:z,m:i===s?"sun":"acc",r:i===s?9:4,name:i===s?"ω"+sup(s):""})); k.b.arrows=[{t:polar(1,30*s),m:"sun"}]; k.b.arcs=[{t0:0,t1:30*S.a,r:30,m:"acc"},{t0:30*S.a,t1:30*(S.a+S.b),r:44,m:"green"}]; const [x,y,z]=at3(175,50), ck={...part("clock","ck",0,0,{t:s/12,w:80,d:80,h:130,tone:"ghost"}),x:x-40,y:y-40,z}; return {B:[k.b,ck],L:[{id:"ckl",x:at3(175,75)[0],y:at3(175,75)[1],z:at3(175,75)[2],dy:0,text:`시계 ${s||12}시`,tone:"sun"}],V:k.V.concat([at3(240,0)])}; }},
    {n:"나머지",k:"직접 해보기",h:"큰 지수는 나머지만 봐요",
     b:`<p>n = 12이면 ω¹² = 1이라, 지수를 <b>12로 나눈 나머지</b>만 남아요. number 앱의 나머지 계산이 원 위에 보여요.</p>`,
     c:S=>ctl(range("지수","e",S.e,0,100,1,String(S.e),"0","100"))+`<p>${S.e} = 12 × ${Math.floor(S.e/12)} + ${S.e%12}. 그래서 ω${sup(S.e)} =<b>ω${sup(S.e%12)}</b> = ${Z(polar(1,30*S.e))}</p>`,
     hud:S=>[["나머지",String(S.e%12),0],["점",Z(polar(1,30*S.e)),1]],
     scene:S=>{ const v=ROOT(12), k=S.e%12; return uni({arrows:[{t:v[k],m:"sun"}],marks:v.map((z,i)=>({at:z,m:i===k?"sun":"mute",r:i===k?9:5,name:i===k?"ω"+sup(k):i%3?"":["1","i","−1","−i"][i/3]}))}); }}
    ],
    {enter:S=>{ S.k=1; S.add=1; S.t=0; }, changed:(S,k)=>{ if(k==="c") S.k=1; if(k==="sn") S.add=1; },
     acts:{root:S=>{ S.k=S.k<NS3[S.c]?S.k+1:1; }, plus:S=>{ S.add=S.add<NP.concat(5,6)[S.sn]?S.add+1:1; }, spin:S=>{ S.t++; }}});
})();

/* ═════════ 6. 켤레와 나눗셈 ═════════ */
const CONJDIV=(()=>{
  const CJ=[[3,2],[-1,-4],[0,3],[5,0]], DQ=[[[4,2],[1,1]],[[5,5],[2,1]],[[1,3],[1,-1]]];
  const NQ=[[3,1],[1,-2]], INV=[[2,0],[0,1],[0,2],[1,1],[-2,0]], G=grid(4,.5);
  const POL=[[[0,2],[1,1]],[[-2,2],[0,2]],[[4,0],[1,1]]];
  const Q=[["(2 + i) + (1 − 3i)",[3,-2],"실수끼리, i끼리 더해요."],["(1 + 2i)(2 − i)",[4,3],"네 번 곱하고 i² = −1로 바꿔요."],["3 − 4i의 켤레",[3,4],"i 앞의 부호만 바꿔요."],["3 − 4i의 크기",[5,0],"√(3² + 4²)예요."],["(3 + i) ÷ (1 + i)",[2,-1],"위아래에 1 − i를 곱해요."],["i¹⁰",[-1,0],"10을 4로 나눈 나머지는 2예요."]];
  const frac=(top,bot,tone="")=>{ const a=blk("fu",40,-70,top,{w:250,d:80,h:54,fs:24,tone:"sun"}), m=blk("fm",40,10,"",{w:270,d:16,h:12,tone:"dark"}), b=blk("fd",40,90,bot,{w:250,d:80,h:54,fs:24,tone}); return [a,m,b]; };
  return lesson("conjugate-divide","켤레와 나눗셈","위아래를 뒤집은 짝을 곱하면 i가 사라져요. 그걸로 나눠요.","켤레 복소수 나눗셈 역수",
    ()=>({q:0,log:[],a:3,b:2,d:0,k:0,m:-1,w:0,pick:-1,r:2,th:45,no:0,ok:0}),
    [["켤레는 위아래 뒤집기",0],["z × z̄는 크기의 제곱",1],["분모에 켤레 곱하기",2],["크기·각도로 나누기",4],["1/z의 자리",5]],
    [
    {n:"켤레",k:"직접 해보기",h:"i 앞의 부호만 바꿔요",
     b:`<p>a + bi의 <b>켤레</b>는 a − bi예요. <b>z̄</b>라고 써요. 평면에서는 실수축에 비춘 모습이에요. 직접 써 보세요.</p>`,
     c:S=>ctl(`<p class="sentence">z = ${Z(CJ[S.q])}의 켤레는?</p>`+term(S.log,"conj","z̄ =")+GAP+act("nextq","다음 문제",1))+`<p>예: 2-3i 처럼 쓰고 Enter를 눌러요.</p>`,
     hud:S=>[["z",Z(CJ[S.q]),0],["z̄",S.ok?Z(conj(CJ[S.q])):"?",1]],
     scene:S=>{ const z=CJ[S.q], c=conj(z), flat=same(z,c); return plane({R:6,...vecs([vec(z,"acc",flat&&S.ok?"z = z̄":"z"),...(S.ok&&!flat?[vec(c,"green","z̄ = "+Z(c))]:[])])}); }},
    {n:"z × z̄",k:"직접 해보기",h:"켤레끼리 곱하면 i가 사라져요",
     b:`<p>(a + bi)(a − bi)를 네 칸으로 풀면 <b>abi가 더해지고 빠져서</b> 없어져요. a² + b²만 남아요.</p>`,
     c:S=>ctl(range("a","a",S.a,-4,4,1,f(S.a),"−4","4")+range("b","b",S.b,-4,4,1,f(S.b),"−4","4"))+`<p>z × z̄ = ${S.a*S.a} + ${S.b*S.b} = <b>${S.a*S.a+S.b*S.b}</b>. 크기 ${root(S.a*S.a+S.b*S.b)}의 제곱이에요.</p>`,
     r:`z × z̄ = |z|²은 0 이상인 실수예요. 나눗셈에서 이 성질을 써요.`,
     hud:S=>[["z",Z([S.a,S.b]),0],["z × z̄",String(S.a*S.a+S.b*S.b),1]],
     scene:S=>{ const {a,b}=S, v=[[`${a*a}`,"sun"],[Z([0,-a*b]),"bad"],[Z([0,a*b]),"acc"],[`${b*b}`,"sun"]], B=v.map(([t,m],i)=>blk("cc"+i,-90+(i%2)*170,-80+Math.floor(i/2)*150,t,{w:150,d:100,h:34,fs:26,tone:m})); const c1=blk("h1",-90,-200,f(a),{w:150,d:50,h:30}), c2=blk("h2",80,-200,Z([0,-b]),{w:150,d:50,h:30}), r1=blk("h3",-220,-80,f(a),{w:60,d:60,h:30}), r2=blk("h4",-220,70,Z([0,b]),{w:60,d:60,h:30}); return {B:[c1,c2,r1,r2,...B],L:[]}; }},
    {n:"나눗셈",k:"직접 해보기",h:"분모에 켤레를 곱해요",
     b:`<p>분모의 i를 없애려면 <b>위와 아래에 똑같이</b> 분모의 켤레를 곱해요. 값은 그대로예요.</p>`,
     c:S=>{ const [z,w]=DQ[S.d], c=conj(w), n=mul(z,c), m=w[0]**2+w[1]**2; return ctl(picks("문제","d",DQ.map(([z,w])=>`${Zp(z)}÷${Zp(w)}`),S.d)+GAP+act("divstep",S.k<3?"다음 줄":"처음부터"))+`<p>${[`곱할 수는 분모의 켤레 <b>${Z(c)}</b>예요.`,`아래: ${Zp(w)}${Zp(c)} = <b>${m}</b>. 실수가 됐어요.`,`위: ${Zp(z)}${Zp(c)} = <b>${Z(n)}</b>`,`${Zp(n)} ÷ ${m} = <b>${Z(div(z,w))}</b>. ${Zp(div(z,w))}${Zp(w)} = ${Z(z)}로 확인돼요.`][S.k]}</p>`; },
     hud:S=>[["몫",S.k<3?"?":Z(div(...DQ[S.d])),1]],
     scene:S=>{ const [z,w]=DQ[S.d], n=mul(z,conj(w)), m=w[0]**2+w[1]**2, B=frac(S.k>1?Z(n):Z(z),S.k>0?String(m):Z(w),S.k>0?"acc":""); return {B,L:[{id:"fl",x:-150,y:10,z:0,dy:0,text:S.k<3?(S.k?`× ${Z(conj(w))} 한 뒤`:"나누기 전"):`= ${Z(div(z,w))}`,tone:S.k<3?"mute":"sun"}],V:[[-240,10,0]]}; }},
    {n:"짝 고르기",k:"직접 해보기",h:"무엇을 곱해야 i가 없어질까",
     b:`<p>(3 + i) ÷ (1 − 2i)예요. 분모를 <b>실수</b>로 만드는 수를 골라 보세요.</p>`,
     c:S=>{ const [z,w]=NQ, o=[w,conj(w),[-w[0],-w[1]]], x=o[S.m]; return ctl(picks("위아래에 곱할 수","m",o.map(Z),S.m))+`<p>${!x?"골라 보세요.":S.m===1?`분모가 <b>${mul(w,x)[0]}</b>! 위는 ${Z(mul(z,x))}이니 몫은 <b>${Z(div(z,w))}</b>예요.`:`분모가 ${Z(mul(w,x))}라서 i가 남아요. 다른 수를 골라요.`}</p>`; },
     r:`곱하는 수는 분모의 켤레예요. 분자의 켤레가 아니에요. 0으로는 나눌 수 없어요.`,
     hud:S=>{ const [,w]=NQ, o=[w,conj(w),[-w[0],-w[1]]]; return [["새 분모",o[S.m]?Z(mul(w,o[S.m])):"?",1]]; },
     scene:S=>{ const [z,w]=NQ, o=[w,conj(w),[-w[0],-w[1]]], x=o[S.m], B=frac(x?Z(mul(z,x)):Z(z),x?Z(mul(w,x)):Z(w),x?(S.m===1?"acc":"bad"):""); return {B,L:[{id:"fl",x:-150,y:10,z:0,dy:0,text:x?(S.m===1?"i가 없어요":"i가 남아요"):"분모에 i",tone:x?(S.m===1?"ok":"bad"):"mute"}],V:[[-240,10,0]]}; }},
    {n:"그림으로",k:"직접 해보기",h:"크기는 나누고 각도는 빼기",
     b:`<p>켤레로 구한 몫을 <b>크기와 각도</b>로 확인해요. 앞 레슨의 규칙과 맞는지 보세요.</p>`,
     c:S=>{ const [z,w]=POL[S.w], q=div(z,w); return ctl(picks("문제","w",POL.map(([z,w])=>`${Zp(z)}÷${Zp(w)}`),S.w))+calc([["크기",`${f(size(z))} ÷ ${f(size(w))} = ${f(size(q))}`],["각도",`${deg(z)}° − ${deg(w)}° = ${f(deg(z)-deg(w))}°`],["몫",Z(q)]]); },
     r:`각도를 뺀 값이 음수면 360°를 더해 읽어도 같은 방향이에요.`,
     hud:S=>[["몫",Z(div(...POL[S.w])),1]],
     scene:S=>{ const [z,w]=POL[S.w], q=div(z,w); return plane({R:5,...vecs([vec(z,"acc","z"),vec(w,"sun","w"),vec(q,"green","z ÷ w")]),arcs:[{t0:0,t1:deg(z),r:56,m:"acc"},{t0:0,t1:deg(w),r:40,m:"sun"},{t0:0,t1:deg(z)-deg(w),r:24,m:"green"}]}); }},
    {n:"1/z 찍기",k:"직접 해보기",h:"역수는 어디에 있을까요?",
     b:`<p><b>1/z = z̄ ÷ |z|²</b>이에요. 계산해서 1/z의 점을 눌러 보세요. 한 칸은 0.5예요.</p>`,
     c:S=>{ const z=INV[S.q%INV.length], r=div([1,0],z), p=G[S.pick], m=cl(z[0]**2+z[1]**2); return ctl(`<p class="sentence">z = ${Z(z)}</p>`+act("nextq","다음 문제",1))+`<p>${!p?"작은 점을 눌러 보세요.":same(p,r)?`맞아요. ${Zp(conj(z))} ÷ ${m} = <b>${Z(r)}</b>`:`누른 점은 ${Z(p)}예요. z를 곱해 1이 되는지 따져 봐요.`}</p>`; },
     hud:S=>[["찍은 점",G[S.pick]?Z(G[S.pick]):"–",1]],
     scene:S=>{ const z=INV[S.q%INV.length], p=G[S.pick], ok=p&&same(p,div([1,0],z)); return clickPlane({R:2,rings:[1],arrows:[{t:z,m:"acc"},...(ok?[{t:p,m:"green"}]:[])],marks:[{at:z,name:"z"},...(p?[{at:p,m:ok?"green":"bad",name:Z(p),r:8}]:[])]},G,"pick"); }},
    {n:"뒤집기",k:"직접 해보기",h:"크기는 거꾸로, 각도는 반대로",
     b:`<p>z × (1/z) = 1이니 크기는 <b>1/r</b>, 각도는 <b>−θ</b>예요. 원 밖의 점은 안으로 가요.</p>`,
     c:S=>ctl(picks("z의 크기 r","r",["0.5","0.8","1","1.25","2"],S.r)+GAP+range("z의 각도 θ","th",S.th,0,180,15,S.th+"°","0°","180°"))+`<p>1/z의 크기는 <b>${f(1/[.5,.8,1,1.25,2][S.r])}</b>, 각도는 <b>${S.th?"−"+S.th:0}°</b>예요.${S.r===2?" 크기가 1이면 1/z = z̄예요.":""}</p>`,
     hud:S=>{ const r=[.5,.8,1,1.25,2][S.r]; return [["|z|",String(r),0],["|1/z|",f(1/r),1]]; },
     scene:S=>{ const r=[.5,.8,1,1.25,2][S.r], z=polar(r,S.th), q=polar(1/r,-S.th); return plane({R:2.3,rings:[1],arrows:[{t:z,m:"acc"},{t:q,m:"green"}],arcs:[{t0:0,t1:S.th,r:28,m:"acc"},{t0:0,t1:-S.th,r:28,m:"green"}],marks:[{at:z,name:S.th===0&&r===1?"z = 1/z":"z"},...(S.th===0&&r===1?[]:[{at:q,m:"green",name:"1/z"}])]}); }},
    {n:"되짚기",k:"직접 해보기",h:"1장 계산을 직접 써 봐요",
     b:`<p>답을 <b>3-2i</b>처럼 쓰고 Enter를 눌러요. 분수는 1/2처럼 써도 돼요.</p>`,
     c:S=>ctl(S.no<Q.length?`<p class="sentence">${S.no+1}. ${Q[S.no][0]} = ?</p>`+term(S.log,"solve","답 ="):term(S.log,"solve","답 =")+act("restart","처음부터"))+`<p>${S.no<Q.length?"틀리면 도움말이 나와요.":"여섯 문제를 모두 풀었어요. 1장 끝!"}</p>`,
     hud:S=>[["푼 문제",S.no+" / "+Q.length,1]],
     scene:S=>{ const B=Q.map((q,i)=>blk("rv"+i,-200+(i%3)*190,i<3?-70:80,i<S.no?Z(q[1]):String(i+1),{w:120,d:90,h:i<S.no?70:34,fs:26,tone:i<S.no?"acc":i===S.no?"sun":"",grow:1})); return {B,L:S.no<Q.length?[above(B[S.no],"지금",{tone:"sun"})]:[],V:[[0,0,130]]}; }}
    ],
    {enter:S=>{ S.q=0; S.log=[]; S.ok=0; S.k=0; S.m=-1; S.pick=-1; S.no=0; if(S.step===6) S.r=3; },
     changed:(S,k)=>{ if(k==="d") S.k=0; },
     acts:{
       conj:(S,t)=>{ const v=read(t); if(!t.trim()) return; const good=v&&same(v,conj(CJ[S.q])); S.ok=good?1:0; S.log=[{c:"cmd",t},{c:good?"out":"err",t:good?"맞아요!":v?"i 앞의 부호만 바꿔 봐요.":"3-2i 처럼 써 주세요."}]; },
       solve:(S,t)=>{ if(!t.trim()||S.no>=Q.length) return; const v=read(t), good=v&&same(v,Q[S.no][1]); S.log=[{c:"cmd",t},{c:good?"out":"err",t:good?"맞아요!":v?Q[S.no][2]:"3-2i 처럼 써 주세요."}]; if(good) S.no++; },
       restart:S=>{ S.no=0; S.log=[]; },
       nextq:S=>{ S.q=(S.q+1)%(S.step===0?CJ.length:INV.length); S.log=[]; S.ok=0; S.pick=-1; },
       divstep:S=>{ S.k=(S.k+1)%4; }}});
})();

return [IMAGINARY,CPLXMUL,POLARFORM,POWERROOT,UNITROOTS,CONJDIV];
})();
