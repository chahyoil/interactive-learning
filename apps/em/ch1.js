"use strict";
/* ═════════ 1장 전하와 전기장 ═════════
   STATIC 정전기 · KEEP["charge"] 밀고 당기는 전하(단계 이어 붙임) · FIELD_ 전기장 선 · POTENT 전위와 전압 · SHIELD 도체 속 · CAPAC 전기를 담는 통 */
const [STATIC,FIELD_,POTENT,SHIELD,CAPAC]=(()=>{
const K=8.99e9, QE=1.60e-19, EPS=8.85e-12, ME=9.11e-31, MP=1.67e-27, GG=6.67e-11, ZC=30;
const PLUS=["#f4a093","#df5b49","#a93a2b"], MINUS=["#9fb2f7","#5a74e6","#3b4fb4"], NEUT=["#f2f5f8","#cfd8e3","#9fb0c4"], METAL=["#eef2f7","#b7c3d1","#7e8fa5"];
let cid=0;
const hull=a=>{ a=[...a].sort((p,q)=>p[0]-q[0]||p[1]-q[1]); const cr=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]), lo=[], up=[];
  for(const p of a){ while(lo.length>1&&cr(lo.at(-2),lo.at(-1),p)<=0) lo.pop(); lo.push(p); }
  for(const p of [...a].reverse()){ while(up.length>1&&cr(up.at(-2),up.at(-1),p)<=0) up.pop(); up.push(p); }
  return lo.slice(0,-1).concat(up.slice(0,-1)); };
const sgn=(a,b,r,s)=>{ const k=r*.42; return `<path class="i" d="M${(a-k).toFixed(1)} ${b.toFixed(1)}h${(2*k).toFixed(1)}${s>0?`M${a.toFixed(1)} ${(b-k).toFixed(1)}v${(2*k).toFixed(1)}`:""}" style="fill:none;stroke:#fff;stroke-width:${(r*.22).toFixed(1)}"/>`; };

/* ───────── 새 부품 1: 전하를 띤 공 ─────────
   sg: +1 · −1 · 0(전하 없음) / metal: 금속 공 / tx: 가운데 글자 / dots: 표면의 점 [[u,v]…](-1~1) · dg: 점의 부호 / glow: 번쩍 */
ART.em1Ball=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,h/2), r=w/2, q=v=>v.toFixed(1), s=o.sg||0, m=o.metal?METAL:s>0?PLUS:s<0?MINUS:NEUT;
  let g=o.glow?`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*2.1)}" style="fill:rgba(255,236,140,.4)"/><circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*1.5)}" style="fill:rgba(255,246,190,.6)"/>`:"";
  g+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[2]}"/><circle class="n" cx="${q(a-r*.1)}" cy="${q(b-r*.1)}" r="${q(r*.86)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.34)}" r="${q(r*.4)}" style="fill:${m[0]};opacity:.78"/>`;
  for(const [u,v] of o.dots||[]){ const c=o.dg>0?PLUS:MINUS; g+=`<circle class="k" cx="${q(a+u*r*.8)}" cy="${q(b+v*r*.8)}" r="${q(Math.max(2.6,r*.1))}" style="fill:${c[1]}"/>`; }
  if(o.tx) g+=`<text x="${q(a)}" y="${q(b)}" font-size="${o.fs||Math.max(11,r*.62)}" style="fill:${o.metal?"#24304a":"#fff"}">${esc(o.tx)}</text>`; else if(s) g+=sgn(a,b,r,s);
  return g; };
SIZE.em1Ball=[56,56,56];

/* ───────── 새 부품 2: 판·막대·상자 (윗면의 전하 점, 속이 빈 상자) ─────────
   np, nm: + 점과 − 점의 수 / row: 한 줄로 늘어놔요 / hole: 속이 빈 상자(단면) · dep 깊이 · wt 벽 두께 · man 안에 선 사람의 색 / mesh: 철망 */
ART.em1Plate=(w,d,h,o)=>{ const m=mat(o,"steel"); let s=cube(0,0,0,w,d,h,m);
  if(o.mesh){ const c="rgba(35,33,29,.5)"; for(let x=14;x<w;x+=16) s+=line([[x,d,0],[x,d,h]],c,1.1); for(let z=14;z<h;z+=16) s+=line([[0,d,z],[w,d,z]],c,1.1); for(let y=14;y<d;y+=16) s+=line([[w,y,0],[w,y,h]],c,1.1); for(let z=14;z<h;z+=16) s+=line([[w,0,z],[w,d,z]],c,1.1); }
  if(o.hole){ const t=o.wt||10, dp=o.dep||h*.55, fl=h-dp, id="em1c"+(++cid), A=[[t,t,h],[w-t,t,h],[w-t,d-t,h],[t,d-t,h]];
    const up=[...A,...A.map(([x,y])=>[x,y,h+95])].map(p=>P(...p)), inner=pg([[t,t,fl],[w-t,t,fl],[w-t,d-t,fl],[t,d-t,fl]],m[2])+pg([[t,t,h],[t,d-t,h],[t,d-t,fl],[t,t,fl]],m[2])+pg([[t,t,h],[w-t,t,h],[w-t,t,fl],[t,t,fl]],m[1]);
    s+=`<clipPath id="${id}"><polygon points="${pts(hull(up))}"/></clipPath><g clip-path="url(#${id})">${pg(A,"#6f7d92")}${inner}<polygon class="n" points="${pts(A.map(q=>P(...q)))}" style="fill:rgba(20,30,50,.16)"/>${o.man?man(w/2,d/2,fl,Math.max(46,dp*1.5),o.man):""}</g>`+pg(A,"none");
  }
  const np=o.np||0, nm=o.nm||0, n=np+nm;
  if(n&&!o.hole){ const sq=[]; for(let i=0;i<Math.max(np,nm);i++){ if(o.row){ if(i<np) sq.push(1); } else { if(i<np) sq.push(1); if(i<nm) sq.push(-1); } } if(o.row) for(let i=0;i<nm;i++) sq.push(-1);
    const mx=o.pad??8, aw=w-2*mx, ad=d-2*mx, ax=w>=d, cols=o.row?(ax?n:1):Math.max(1,Math.min(n,Math.round(Math.sqrt(n*aw/Math.max(1,ad))))), rows=o.row?(ax?1:n):Math.ceil(n/cols), r0=Math.max(2.5,Math.min(7.5,aw/cols/2.3,ad/rows/2.3)), dots=[];
    sq.forEach((sg,i)=>{ const x=mx+aw*((i%cols)+.5)/cols, y=mx+ad*(Math.floor(i/cols)+.5)/rows; dots.push([x,y,sg]); });
    dots.sort((p,q)=>p[0]+p[1]-q[0]-q[1]).forEach(([x,y,sg])=>{ s+=disc(x,y,h,r0,sg>0?PLUS[1]:MINUS[1],'class="k"')+line([[x-r0*.55,y,h],[x+r0*.55,y,h]],"#fff",1.4,'class="i"')+(sg>0?line([[x,y-r0*.55,h],[x,y+r0*.55,h]],"#fff",1.4,'class="i"'):""); }); }
  return s; };
SIZE.em1Plate=[160,100,18];

/* ───────── 새 부품 3: 구름과 번개 ───────── np, nm: 위·아래의 전하 수 / bolt: 번개 / dark: 먹구름 */
ART.em1Cloud=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,h*.8), q=v=>v.toFixed(1), body=o.dark?"#9aa7bb":"#eef2f7", sh=o.dark?"#6b7a92":"#b7c3d1", puffs=[[-54,10,30],[-24,-6,38],[18,-8,40],[52,8,31],[0,16,34]];
  let s=puffs.map(([x,y,r])=>`<circle cx="${q(a+x+3)}" cy="${q(b+y+5)}" r="${r}" style="fill:${sh}"/>`).join("")+puffs.map(([x,y,r])=>`<circle class="n" cx="${q(a+x)}" cy="${q(b+y)}" r="${r}" style="fill:${body}"/>`).join("");
  const mark=(x,y,sg)=>`<circle class="n" cx="${q(x)}" cy="${q(y)}" r="6" style="fill:${(sg>0?PLUS:MINUS)[1]}"/>`+sgn(x,y,6,sg);
  for(let i=0;i<(o.nm||0);i++) s+=mark(a-62+(i%8)*17+(Math.floor(i/8)%2)*8,b+34+Math.floor(i/8)*15,-1);
  for(let i=0;i<(o.np||0);i++) s+=mark(a-40+(i%6)*17,b-26-Math.floor(i/6)*14,1);
  if(o.bolt){ const x0=a, y0=b+52, [x1,y1]=P(w/2,d/2,0), n=7, p=[[x0,y0]]; for(let i=1;i<n;i++){ const t=i/n; p.push([x0+(x1-x0)*t+(i%2?-14:14)*(1-.4*t),y0+(y1-y0)*t]); } p.push([x1,y1]);
    const dd=p.map((v,i)=>(i?"L":"M")+q(v[0])+" "+q(v[1])).join(""); s+=`<path class="i" d="${dd}" style="fill:none;stroke:#8a6200;stroke-width:9"/><path class="i" d="${dd}" style="fill:none;stroke:#fff3a0;stroke-width:4.5"/><circle class="n" cx="${q(x1)}" cy="${q(y1)}" r="16" style="fill:rgba(255,236,140,.55)"/>`; }
  return s; };
SIZE.em1Cloud=[170,110,240];

/* ───────── 도우미 ───────── */
const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", sup=n=>String(n).replace(/-/g,"⁻").replace(/\d/g,c=>SUP[c]);
const sci=(v,d=2)=>{ if(!v||!isFinite(v)) return "0"; let e=Math.floor(Math.log10(Math.abs(v))), m=+(v/10**e).toFixed(d); if(Math.abs(m)>=10){ m=+(m/10).toFixed(d); e++; } return e===0?String(m):`${m}×10${sup(e)}`; };
const fx=(v,d=2)=>String(Number(v.toFixed(d))), net=v=>v>0?"+"+v:v<0?"−"+(-v):"0";
const ball=(id,x,y,o={})=>{ const s=o.s||52, b=part("em1Ball",id,x,y,o); return {...b,w:s,d:s,h:s,x:x-s/2,y:y-s/2,z:(o.zc??ZC)-s/2}; };
const arrow=(a,b,tone="bad")=>({p:[a,b],tone,arrow:1,over:1});
const at=(x,y,z=ZC)=>[x,y,z];
const spread=(n,k=.9)=>seq(n,i=>{ const r=Math.sqrt((i+.5)/n)*k, a=i*2.39996; return [r*Math.cos(a),r*Math.sin(a)*.95]; });
const clump=(n,u,v,k=.22)=>seq(n,i=>{ const r=Math.sqrt((i+.5)/n)*k, a=i*2.39996; return [u+r*Math.cos(a),v+r*Math.sin(a)]; });
// 점전하들이 만드는 전기장(단위 q/거리²)과 전기장 선
const fieldAt=(cs,x,y)=>cs.reduce(([ex,ey],c)=>{ const dx=x-c.x, dy=y-c.y, r=Math.hypot(dx,dy)||1e-6, k=c.q/(r*r*r); return [ex+k*dx,ey+k*dy]; },[0,0]);
const trace=(cs,x,y,sg,o={})=>{ const {n=150,ds=7,lim=220,stop=22}=o, p=[[x,y]]; for(let i=0;i<n;i++){ const [ex,ey]=fieldAt(cs,x,y), m=Math.hypot(ex,ey); if(m<1e-12) break; x+=sg*ds*ex/m; y+=sg*ds*ey/m; if(Math.abs(x)>lim||Math.abs(y)>lim*.7) break; p.push([x,y]); if(cs.some(c=>c.q*sg<0&&Math.hypot(x-c.x,y-c.y)<stop)) break; } return sg<0?p.reverse():p; };
const flines=(cs,starts,o={})=>starts.flatMap(([x,y,sg])=>{ const p=trace(cs,x,y,sg,o).map(([a,b])=>[a,b,o.z??ZC]); if(p.length<4) return []; const m=p.length>>1, tone=o.tone||"solid"; return [{p:p.slice(0,m+1),tone,arrow:1},{p:p.slice(m),tone}]; });
const around=(c,n,r=27,off=0)=>seq(n,i=>[c.x+r*Math.cos(off+i*2*Math.PI/n),c.y+r*Math.sin(off+i*2*Math.PI/n),Math.sign(c.q)]);
const hud1=(k,v,n=0)=>[k,v,n];

/* ═════════ 1. 정전기 ═════════ */
const L1=(()=>{
  const PAIRS=[{a:"플라스틱 막대",b:"털",ma:"teal",mb:"card",an:1,t:"플라스틱+털"},{a:"유리 막대",b:"비단",ma:"white",mb:"violet",an:0,t:"유리+비단"},{a:"풍선",b:"머리카락",ma:"bad",mb:"card",an:1,t:"풍선+머리카락"}];
  const rub=S=>{ const p=PAIRS[S.pair], t=Math.min(S.rub,5); return {p,t,a:p.an?-t:t}; };
  const ROD=[[8,4],[4,8]], RN=["유리 막대","플라스틱 막대"], RS=["+","−"];
  const charge=S=>S.n*1e9*QE, bodyV=S=>Math.round(Math.min(9000,S.walk*400)*[1,.45,.12][S.hum]);
  const PL=["들판","나무 밑","건물 안","물가"];
  const own=(b,text,o={})=>({id:"u_"+b.id,x:b.x+b.w/2,y:b.y+b.d/2,z:b.z+b.h,dy:40,text,tone:"mute",...o});
  return {id:"static",title:"정전기",sub:"문지르면 왜 따끔하고, 번개는 무엇일까요?",legend:EX,key:"정전기 전하 대전 마찰 전자 유도 번개 전하량 보존 방전 낙뢰",
    init:()=>({step:0,pair:0,rub:0,r1:0,r2:1,n:4,dist:4,walk:12,hum:0,qc:10,sec:8,place:0}),
    enter:S=>{ S.rub=0; }, changed:(S,k)=>{ if(k==="pair") S.rub=0; },
    acts:{rub:S=>{ S.rub=Math.min(S.rub+1,5); }},
    goals:[["문지르면 전자가 옮겨 가요",0],["같은 종류와 다른 종류",1],["전하는 옮겨 갈 뿐이에요",2],["종이가 끌려오는 까닭",3],["겨울의 따끔한 불꽃",4],["번개 한 줄기",5],["번개에서 몸 지키기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const {p,t,a}=rub(S), w=(x)=>x?`전자 ${t}개 ${x<0?"얻음":"잃음"}`:"그대로"; return [[p.a,w(a)],[p.b,w(-a)],["전체 전하","0",1]]; }
      if(s===1) return [["왼쪽",RN[S.r1]+" "+RS[S.r1]],["오른쪽",RN[S.r2]+" "+RS[S.r2]],["힘",S.r1===S.r2?"밀어요":"당겨요",1]];
      if(s===2) return [["옮긴 전자",S.n+"×10⁹개"],["한쪽 전하",sci(charge(S))+" C",1],["둘의 합","0 C"]];
      if(s===3) return [["거리",S.dist+" cm"],["종이",S.dist<=2?"끌려 와요":S.dist<=4?"살짝 당겨요":"거의 그대로",1]];
      if(s===4){ const V=bodyV(S); return [["몸의 전압",num(V)+" V",1],["불꽃이 튀는 틈",V>=3000?fx(V/3000,1)+" mm":"없음"]]; }
      if(s===5) return [["쌓인 전하",S.qc+" C"],["번개",S.qc>=20?"쳐요":"아직 안 쳐요",1]];
      return [["천둥까지",fx(S.sec*.34,1)+" km",1],["내 자리",PL[S.place]]]; },
    steps:[
      {n:"문지르기",k:"직접 해보기",h:"문지르면 전자가 옮겨 가요",
       b:`<p>물질에는 + 전하와 − 전하가 같은 수만큼 들어 있어요. 두 물체를 문지르면 <b>전자</b>(−)가 한쪽으로 건너가요.</p><p>얻은 쪽은 −, 잃은 쪽은 +가 돼요.</p>`,
       c:S=>{ const {p}=rub(S); return ctl(picks("문지를 짝","pair",PAIRS.map(x=>x.t),S.pair)+GAP+act("rub","문지르기"))+`<p>전자는 ${p.an?p.b+"에서 "+p.a:p.a+"에서 "+p.b}로 옮겨 가요. 이 짝은 <b>${p.an?p.a:p.b}</b>가 −가 돼요.</p>`; },
       r:`짝이 바뀌면 − 가 되는 쪽도 바뀔 수 있어요. 순서를 정리한 표를 대전열이라고 해요.`,
       scene:S=>{ const {p,t,a}=rub(S), odd=S.rub%2, ry=odd?30:-72, rod=part("em1Plate","rod",0,ry,{w:190,d:44,h:24,m:p.ma,np:6,nm:6+(p.an?t:-t),z:odd?14:0}), cl=part("em1Plate","cloth",0,52,{w:170,d:110,h:14,m:p.mb,np:6,nm:6+(p.an?-t:t)});
         return {B:[cl,rod],L:[above(rod,`${p.a} ${net(a)}`,{tone:a?"sun":"mute"}),{...own(cl,`${p.b} ${net(-a)}`),dy:44}],W:t?[arrow([-95,p.an?52:ry,52],[-95,p.an?ry:52,52],"acc")]:[],V:[[0,-110,0],[0,120,0]]}; }},
      {n:"밀고 당기기",k:"직접 해보기",h:"같은 종류는 밀고 다른 종류는 당겨요",
       b:`<p>비단으로 문지른 유리 막대는 <b>+</b>, 털로 문지른 플라스틱 막대는 <b>−</b>가 돼요. 전하는 이 두 종류뿐이에요.</p><p>막대 두 개를 가까이 가져가 봐요.</p>`,
       c:S=>ctl(picks("왼쪽 막대","r1",["유리 (+)","플라스틱 (−)"],S.r1)+picks("오른쪽 막대","r2",["유리 (+)","플라스틱 (−)"],S.r2))+`<p>${S.r1===S.r2?"같은 종류라서 서로 <b>밀어내요</b>.":"다른 종류라서 서로 <b>끌어당겨요</b>."}</p>`,
       r:`힘의 크기를 계산하는 법은 바로 다음 레슨에서 배워요.`,
       scene:S=>{ const A=part("em1Plate","ra",0,-78,{w:170,d:34,h:22,m:S.r1?"teal":"white",np:ROD[S.r1][0],nm:ROD[S.r1][1]}), B=part("em1Plate","rb",0,78,{w:170,d:34,h:22,m:S.r2?"teal":"white",np:ROD[S.r2][0],nm:ROD[S.r2][1]}), same=S.r1===S.r2, k=same?-64:64;
         return {B:[A,B],L:[above(A,RN[S.r1]+" "+RS[S.r1],{tone:"sun"}),above(B,RN[S.r2]+" "+RS[S.r2],{tone:"sun"})],W:[arrow([0,-78,56],[0,-78+k,56]),arrow([0,78,56],[0,78-k,56])]}; }},
      {n:"옮겨 갈 뿐",k:"직접 해보기",h:"전하는 새로 생기지 않아요",
       b:`<p>문지르기는 전자를 <b>옮길 뿐</b>이에요. 한쪽이 −를 얻은 만큼 다른 쪽에 +가 남아서 합은 그대로 0이에요.</p><p>이걸 <b>전하량 보존</b>이라고 해요.</p>`,
       c:S=>ctl(range("옮겨 간 전자","n",S.n,1,10,1,S.n+"×10⁹개","10억 개","100억 개"))+`<p>${S.n}×10⁹ × 1.60×10⁻¹⁹ C = <b>${sci(charge(S))} C</b>이에요. 둘을 더하면 0이에요.</p>`,
       r:`전자 한 개의 전하가 e = 1.60×10⁻¹⁹ C예요. 10억 개를 옮겨도 전하는 겨우 1.6×10⁻¹⁰ C예요.`,legend:"점 하나는 전자 1억 개를 뜻하는 그림이에요.",
       scene:S=>{ const Q=charge(S), A=ball("ma",-120,0,{s:84,zc:46,metal:1,dots:spread(S.n),dg:-1}), B=ball("mb",120,0,{s:84,zc:46,metal:1,dots:spread(S.n),dg:1});
         return {B:[A,B],L:[above(A,"−"+sci(Q)+" C",{tone:"sun"}),above(B,"+"+sci(Q)+" C",{tone:"sun"}),{id:"sum",x:0,y:0,z:50,dy:48,text:"합계 0 C",tone:"mute"}],W:[arrow([66,0,52],[-66,0,52],"acc")]}; }},
      {n:"종이 조각",k:"직접 해보기",h:"왜 종이가 달라붙을까요?",
       b:`<p>종이는 전하를 띠지 않아요. 그런데 − 막대가 다가오면 종이 속 전하가 살짝 움직여요. 이게 <b>정전기 유도</b>예요.</p><p>가까운 쪽에 +가 몰려서 당기는 힘이 이겨요.</p>`,
       c:S=>ctl(range("막대 끝과의 거리","dist",S.dist,1,6,1,S.dist+" cm","1 cm","6 cm"))+`<p>${S.dist<=2?"가까워서 종이가 <b>끌려 올라와요</b>.":S.dist<=4?"당기긴 하지만 종이를 들 만큼은 아니에요.":"멀어서 거의 안 움직여요."}</p>`,
       r:`가까운 +를 당기는 힘이 먼 −를 미는 힘보다 약간 세요. 거리가 멀어지면 이 차이가 빠르게 줄어요.`,
       scene:S=>{ const near=S.dist<=2, gap=near?4:10+S.dist*28, nn=near?3:S.dist<=4?2:1, bx=-170, px=bx+26+gap+35, rod=ball("rod",bx,0,{s:64,sg:-1}), pa=part("em1Plate","paper",px,0,{w:70,d:70,h:6,m:"white",np:nn,nm:nn,row:1,pad:6,z:near?22:0});
         return {B:[rod,pa],L:[above(rod,"− 막대 끝",{tone:"sun"}),above(pa,"종이 조각")],W:[arrow([px-35,0,near?30:10],[px-35-(near?46:S.dist<=4?24:8),0,near?30:10],"bad")],V:[[-230,0,0],[110,0,0]]}; }},
      {n:"문손잡이",k:"직접 해보기",h:"겨울에 따끔한 까닭",
       b:`<p>카펫 위를 걸으면 몸에 전하가 쌓여요. 마른 공기는 이 전하를 빼 가지 못해요.</p><p>공기는 1 mm 틈에 약 3,000 V를 넘으면 <b>불꽃</b>을 튀겨요.</p>`,
       c:S=>{ const V=bodyV(S); return ctl(picks("공기","hum",["건조해요","보통이에요","축축해요"],S.hum)+range("걸은 걸음","walk",S.walk,0,30,2,S.walk+"걸음","0","30"))+`<p>몸의 전압은 약 <b>${num(V)} V</b>예요. ${V>=3000?`손잡이와 ${fx(V/3000,1)} mm만 가까워도 불꽃이 튀어요. 따끔!`:"불꽃이 튈 만큼은 아니에요."}</p>`; },
       r:`축축한 날은 전하가 물기를 타고 빠져나가요. 그래서 건조한 겨울에 더 자주 따끔해요.`,
       scene:S=>{ const V=bodyV(S), sp=V>=3000, n=Math.min(8,Math.round(V/1100)), man=part("person","me",50,0,{w:46,d:46,h:96,m:sp?"bad":"acc"}), door=part("em1Plate","door",150,0,{w:16,d:130,h:160,m:"card"}), knob=ball("knob",112,0,{s:26,zc:70,metal:1}), carpet=part("pad","carpet",60,0,{w:300,d:170,h:6,m:"violet"}),
           ch=seq(n,i=>ball("ch"+i,50+(i%2?-30:30),(i<4?-1:1)*(18+(i%4)*6)-(i%2)*10,{s:15,sg:-1,zc:30+i*9}));
         return {B:[carpet,door,man,knob,...ch],L:[above(man,`몸 ${num(V)} V`,{tone:sp?"bad":"mute"}),above(knob,"금속 손잡이"),{id:"cp",x:0,y:80,z:6,dy:34,text:"카펫",tone:"mute"}],W:sp?[{p:[[73,0,70],[82,7,76],[91,-6,64],[99,0,70]],tone:"sun",over:1}]:[],V:[[-80,0,0],[190,0,0]]}; }},
      {n:"번개",k:"직접 해보기",h:"번개는 큰 불꽃 한 줄기예요",
       b:`<p>구름 아래쪽에 −전하가 쌓이면 땅에는 +전하가 모여요. 사이의 공기가 더는 버티지 못하면 <b>한 줄기 길</b>이 열려요.</p>`,
       c:S=>ctl(range("구름 아래에 쌓인 전하","qc",S.qc,5,30,5,S.qc+" C","5 C","30 C"))+`<p>${S.qc>=20?`번쩍! 쌓였던 전하 약 <b>${S.qc} C</b>가 순식간에 땅으로 내려가요.`:"아직은 공기가 버텨요. 전하를 더 모아 봐요."}</p>`,
       r:`번개마다 옮기는 전하가 크게 달라서, 보통 몇 C에서 수십 C로 어림해요. 20 C는 예시 값이에요.`,
       scene:S=>{ const bolt=S.qc>=20, cl=part("em1Cloud","cloud",-30,0,{nm:Math.round(S.qc/2.5),np:Math.round(S.qc/5),bolt:bolt?1:0,dark:bolt?1:0,z:10}), gr=part("em1Plate","ground",-30,0,{w:300,d:190,h:10,m:"green",np:Math.round(S.qc/2.5),pad:12});
         return {B:[gr,cl],L:[{id:"g",x:-30,y:95,z:10,dy:44,text:"땅 (+가 모여요)",tone:"mute"},{id:"c",x:-30,y:0,z:240,dy:-30,text:"− 전하가 쌓인 구름",tone:bolt?"sun":"mute"}],V:[[-30,0,265]]}; }},
      {n:"몸 지키기",k:"직접 해보기",h:"번쩍 뒤 쾅까지 세어 봐요",
       b:`<p>번쩍에서 쾅까지 걸린 초에 340 m를 곱하면 거리가 나와요. 30초 안이면 약 10 km 안이라 <b>바로 안전한 곳</b>으로 가요.</p>`,
       c:S=>ctl(range("번쩍에서 쾅까지","sec",S.sec,1,40,1,S.sec+"초","1초","40초")+picks("내 자리","place",PL,S.place))+`<p>번개는 약 <b>${fx(S.sec*.34,1)} km</b> 밖이에요. ${S.place===2?"단단한 건물 안이 가장 안전해요.":"여기는 위험해요. 단단한 건물 안으로 들어가요."}</p>`,
       r:`천둥이 들리면 번개가 닿을 거리예요. 마지막 천둥 뒤 30분쯤 더 기다렸다가 나가요.`,legend:"소리는 1초에 약 340 m를 간다고 보고 계산했어요.",
       scene:S=>{ const pl=S.place, near=S.sec<=30, cl=part("em1Cloud","cloud",-240,-10,{w:140,d:90,h:190,dark:1,nm:6}), B=[cl], L=[], tx=60; let tp;
         if(pl===0){ const m=part("person","me",tx,0,{w:40,d:40,h:84,m:"acc"}); B.push(part("pad","pd",tx,0,{w:220,d:150,h:5,m:"green"}),m); tp=[tx,0,92]; L.push(above(m,"들판에 선 사람",{tone:"bad"})); }
         else if(pl===1){ const tr=part("bar","trunk",tx,0,{w:18,d:18,h:76,m:"card"}), cr=part("bar","crown",tx,0,{w:76,d:76,h:56,z:76,m:"green"}), m=part("person","me",tx+70,40,{w:34,d:34,h:70,m:"acc"}); B.push(part("pad","pd",tx+20,20,{w:230,d:160,h:5,m:"green"}),tr,cr,m); tp=[tx,0,134]; L.push(above(cr,"큰 나무",{tone:"bad"}),above(m,"나무 밑 사람",{tone:"bad"})); }
         else if(pl===2){ const tw=part("tower","tw",tx,0,{w:100,d:90,h:130}); B.push(tw); tp=[tx,0,150]; L.push(above(tw,"안에 있어요",{tone:"sun"})); }
         else { const m=part("person","me",tx,0,{w:40,d:40,h:84,m:"acc"}); B.push(part("pad","pd",tx,0,{w:230,d:170,h:5,m:"teal"}),m); tp=[tx,0,92]; L.push(above(m,"물가의 사람",{tone:"bad"})); }
         return {B,L,W:[{p:[[-240,-10,120],[-150,10,140],[-90,-14,60],[tp[0]-10,tp[1],tp[2]]],tone:near?"sun":"mute",over:1,arrow:1}],V:[[-300,0,0],[160,40,0]]}; }}
    ]};
})();

/* ═════════ 2. 밀고 당기는 전하 (기존 레슨에 단계 이어 붙이기) ═════════ */
const L2=(()=>{
  const l=KEEP["charge"], Q2=3, fF=v=>v<.1?fx(v,3):fx(v,2);
  const force=S=>K*S.q1*1e-6*Q2*1e-6/(S.rc/100)**2;
  const fe=r=>K*QE*QE/r**2, fg=r=>GG*ME*MP/r**2, lg=v=>Math.max(2,(Math.log10(v)+50)*4);
  more(l,{init:{q1:2,rc:30,ne:3,rg:2},
    goals:[["쿨롱 힘을 직접 계산하기",0],["전하 한 알의 크기 e",1],["전기력과 중력 견주기",2]],
    steps:[
      {n:"계산하기",k:"직접 해보기",h:"숫자를 넣어 힘을 구해요",legend:SIM,
       b:`<p>이제 <b>F = kq₁q₂ / r²</b>를 직접 계산해요. k = 8.99×10⁹ N·m²/C²이고, μC는 10⁻⁶ C, 거리는 m로 고쳐 넣어요.</p>`,
       c:S=>ctl(range("전하 q₁","q1",S.q1,1,5,1,S.q1+" μC","1 μC","5 μC")+range("거리 r","rc",S.rc,10,50,5,S.rc+" cm","10 cm","50 cm"))+`<p>8.99×10⁹ × ${S.q1}×10⁻⁶ × 3×10⁻⁶ ÷ ${fx(S.rc/100)}² = <b>${fF(force(S))} N</b></p>`,
       r:`q₂는 3 μC로 두었어요. 전하가 같은 부호면 서로 밀어내고, 다른 부호면 힘의 방향만 반대가 돼요.`,
       hud:S=>[["힘",fF(force(S))+" N",1],["거리",S.rc+" cm"],["q₁ × q₂",S.q1*Q2+"×10⁻¹² C²"]],
       scene:S=>{ const F=force(S), px=110+S.rc*4, len=Math.min(130,16+6*F), a=ball("qa",-px/2,0,{s:56,sg:1,tx:"q₁"}), b=ball("qb",px/2,0,{s:56,sg:1,tx:"q₂"});
         return {B:[a,b],L:[above(a,S.q1+" μC",{tone:"sun"}),above(b,Q2+" μC",{tone:"sun"}),{id:"rr",x:0,y:0,z:ZC,dy:66,text:"r = "+S.rc+" cm",tone:"mute"}],W:[{p:[[-px/2+30,0,ZC],[px/2-30,0,ZC]],tone:"mute"},arrow([-px/2-30,0,ZC],[-px/2-30-len,0,ZC]),arrow([px/2+30,0,ZC],[px/2+30+len,0,ZC])],V:[[-330,0,0],[330,0,0]]}; }},
      {n:"전하 한 알",k:"직접 해보기",h:"전하에도 가장 작은 알갱이가 있어요",legend:SIM,
       b:`<p>전자 하나가 가진 전하의 크기를 <b>e</b>라고 해요. e = 1.60×10⁻¹⁹ C이고, 양성자 하나는 같은 크기의 +예요.</p><p>물체의 전하는 e의 몇 배로만 나타나요.</p>`,
       c:S=>ctl(range("남는 전자 수","ne",S.ne,1,10,1,S.ne+"개","1개","10개"))+`<p>${S.ne} × 1.60×10⁻¹⁹ = <b>${sci(S.ne*QE)} C</b>이에요. 1 μC는 전자 약 <b>6.25×10¹²개</b>의 전하예요.</p>`,
       r:`전자 한 개의 전하는 너무 작아서, 우리가 다루는 전하는 전자 수조 개가 모인 값이에요.`,
       hud:S=>[["전자",S.ne+"개"],["전하","−"+sci(S.ne*QE)+" C",1],["e","1.60×10⁻¹⁹ C"]],
       scene:S=>{ const p=ball("pr",-190,-70,{s:54,sg:1}), es=seq(S.ne,i=>ball("el"+i,-190+i*46,60,{s:34,sg:-1}));
         return {B:[p,...es],L:[above(p,"양성자 +e",{tone:"sun"}),{id:"tot",x:-190+(S.ne-1)*23,y:60,z:ZC,dy:44,text:`전자 ${S.ne}개 = −${sci(S.ne*QE)} C`,tone:"mute"}],V:[[-230,-90,0],[250,80,0]]}; }},
      {n:"중력과 견주기",k:"직접 해보기",h:"전기력은 중력보다 얼마나 셀까요?",legend:"막대는 10배마다 4칸씩 늘어나는 눈금(로그 눈금)이에요.",
       b:`<p>수소 원자에서 양성자와 전자가 당기는 <b>전기력</b>과 <b>중력</b>을 같은 거리에서 견줘 봐요.</p>`,
       c:S=>{ const r=S.rg*1e-10; return ctl(range("둘 사이의 거리","rg",S.rg,.5,5,.5,fx(S.rg,1)+"×10⁻¹⁰ m","가깝게","멀게"))+`<p>전기력 ${sci(fe(r))} N, 중력 ${sci(fg(r))} N이에요. 비율은 <b>${sci(fe(r)/fg(r))}</b>배로, 거리를 바꿔도 같아요.</p>`; },
       r:`원자 세계에서는 중력을 거의 무시해요. 큰 물체는 +와 −가 거의 같은 수라 전기력이 서로 상쇄돼요.`,
       hud:S=>{ const r=S.rg*1e-10; return [["전기력",sci(fe(r))+" N",1],["중력",sci(fg(r))+" N"],["전기력 ÷ 중력",sci(fe(r)/fg(r),1)]]; },
       scene:S=>{ const r=S.rg*1e-10, px=60+S.rg*40, p=ball("pr",-px/2,-110,{s:50,sg:1}), e=ball("el",px/2,-110,{s:32,sg:-1}), b1=part("bar","be",-95,80,{w:60,d:60,h:lg(fe(r)),m:"bad",grow:1}), b2=part("bar","bg",95,80,{w:60,d:60,h:lg(fg(r)),m:"acc",grow:1});
         return {B:[p,e,b1,b2],L:[above(p,"양성자"),above(e,"전자"),under(b1,"전기력 "+sci(fe(r),1)+" N",{tone:"sun",dy:62}),under(b2,"중력 "+sci(fg(r),1)+" N",{tone:"mute",dy:62})],W:[arrow([-px/2+30,-110,ZC],[-px/2+30+34,-110,ZC]),arrow([px/2-26,-110,ZC],[px/2-26-34,-110,ZC])],V:[[-230,0,0],[230,0,0]]}; }}
    ]});
  return l;
})();

/* ═════════ 3. 전기장 선 ═════════ */
const L3=(()=>{
  const ang=a=>a*Math.PI/4, Q0=4e-9, GX=90;
  const E1=r=>K*Q0/r**2;
  const plates=(n=8)=>[part("em1Plate","pl",-GX-7,0,{w:14,d:220,h:130,m:"steel",np:n,row:1,pad:14}),part("em1Plate","pr",GX+7,0,{w:14,d:220,h:130,m:"steel",nm:n,row:1,pad:14})];
  const unif=ys=>ys.flatMap(y=>[{p:[[-GX+4,y,ZC],[0,y,ZC]],tone:"solid",arrow:1},{p:[[0,y,ZC],[GX-4,y,ZC]],tone:"solid"}]);
  const cnt=(px,hw=40)=>seq(24,i=>i*15).filter(a=>{ const d=Math.min(a,360-a); return d<Math.atan(hw/px)*180/Math.PI; }).length;
  const dip=S=>[{x:-120,y:0,q:1},{x:120,y:0,q:-1}], pv=px=>{ const [ex,ey]=fieldAt(dip(),px,-80); const k=K*Q0/.004**2; return [ex*k,ey*k]; };
  return {id:"efield",title:"전기장 선",sub:"보이지 않는 전기장을 선과 화살표로 그려 봐요.",legend:EX,key:"전기장 전기장 선 시험 전하 전기 쌍극자 평행판 고른 전기장 F=qE 가속도",
    init:()=>({step:0,sg:0,rr:30,keep:[],kn:0,fw:80,px:-60,sg2:0,big:0,qq:0,ee:3}),
    enter:S=>{ S.keep=[]; S.kn=0; },
    acts:{keep:S=>{ if(S.keep.length>=16) S.keep.shift(); S.keep.push({r:S.rr,a:S.kn}); S.kn=(S.kn+1)%8; }, clear:S=>{ S.keep=[]; S.kn=0; }},
    goals:[["전하 둘레의 전기장 선",0],["시험 전하로 화살 그리기",1],["선이 몰린 곳은 센 곳",2],["+와 −가 한 쌍일 때",3],["같은 부호 두 전하",4],["판 사이의 고른 전기장",5],["전기장에서 받는 힘 F = qE",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["가운데 전하",S.sg?"−":"+"],["선의 방향",S.sg?"안쪽으로":"바깥쪽으로",1]];
      if(s===1) return [["거리",S.rr+" cm"],["전기장",num(E1(S.rr/100))+" N/C",1],["남긴 화살",S.keep.length+"개"]];
      if(s===2){ const n=cnt(56), f=cnt(S.fw*2); return [["가까운 창",n+"개 · "+num(E1(.28))+" N/C"],["먼 창",f+"개 · "+num(E1(S.fw/100))+" N/C",1]]; }
      if(s===3){ const [x,y]=pv(S.px); return [["위치","x = "+S.px],["전기장",num(Math.hypot(x,y))+" N/C",1]]; }
      if(s===4) return [["두 전하",S.sg2?"둘 다 −":"둘 다 +"],["빈 점","왼쪽에서 "+(S.big?"41":"50")+"%",1]];
      if(s===5){ const i=Math.abs(S.px)<GX; return [["위치",i?"판 사이":"판 바깥"],["전기장",i?"5,000 N/C":"거의 0",1]]; }
      const f=[2e-9,-2e-9,-QE][S.qq]*S.ee*1000; return [["전하",["+2 nC","−2 nC","전자"][S.qq]],["힘",sci(Math.abs(f))+" N",1],["방향",f>0?"장과 같은 쪽":"장과 반대쪽"]]; },
    steps:[
      {n:"전하 둘레",k:"직접 해보기",h:"선으로 전기장을 그려요",
       b:`<p>전하 둘레의 빈 곳에도 <b>전기장</b>이 있어요. 이걸 눈에 보이게 그린 게 <b>전기장 선</b>이에요.</p><p>선의 방향은 +전하가 받을 힘의 방향이에요.</p>`,
       c:S=>ctl(picks("가운데 전하","sg",["+ 전하","− 전하"],S.sg))+`<p>${S.sg?"− 전하는 둘레의 선을 안으로 끌어당겨요.":"+ 전하에서는 선이 사방으로 뻗어 나가요."}</p>`,
       r:`전기장 선은 +에서 나와 −로 들어가요. 서로 교차하지 않아요.`,
       scene:S=>{ const q=S.sg?-1:1, cs=[{x:0,y:0,q}], c=ball("c",0,0,{s:54,sg:q}); return {B:[c],W:flines(cs,around(cs[0],14),{lim:190}),L:[above(c,S.sg?"− 전하":"+ 전하",{tone:"sun"})],V:[[-230,-130,0],[230,130,0]]}; }},
      {n:"시험 전하",k:"직접 해보기",h:"작은 +전하를 놓고 화살을 그려요",legend:SIM,
       b:`<p>전기장은 <b>시험 전하</b>를 놓고 알아내요. 작은 +전하가 받는 힘을 전하로 나눈 값이 그 자리의 전기장이에요.</p>`,
       c:S=>ctl(range("거리","rr",S.rr,20,60,10,S.rr+" cm","20 cm","60 cm")+act("keep","화살 남기기")+act("clear","지우기",1))+`<p>8.99×10⁹ × 4×10⁻⁹ ÷ ${fx(S.rr/100,1)}² = <b>${num(E1(S.rr/100))} N/C</b>, 방향은 바깥쪽이에요.</p>`,
       r:`화살을 여러 곳에 남기면 전부 바깥을 향하고, 멀수록 짧아져요. 이 모양이 전기장이에요.`,
       scene:S=>{ const c=ball("Q",0,0,{s:54,sg:1,tx:"+4 nC",fs:12}), a=ang(S.kn), rp=S.rr*3, px=rp*Math.cos(a), py=rp*Math.sin(a), pr=ball("pr",px,py,{s:22,sg:1}), L=E1(S.rr/100)*.1;
         return {B:[c,pr],L:[above(pr,"E = "+num(E1(S.rr/100))+" N/C",{tone:"sun"})],W:[...S.keep.map(k=>{ const t=ang(k.a), rp2=k.r*3, l=E1(k.r/100)*.1; return arrow([rp2*Math.cos(t),rp2*Math.sin(t),ZC],[(rp2+l)*Math.cos(t),(rp2+l)*Math.sin(t),ZC],"acc"); }),arrow([px,py,ZC],[px+L*Math.cos(a),py+L*Math.sin(a),ZC],"sun")],V:[[-230,-190,0],[230,190,0]]}; }},
      {n:"선의 빽빽함",k:"직접 해보기",h:"선이 몰린 곳이 센 곳이에요",legend:SIM,
       b:`<p>같은 크기의 창 두 개를 놓고 지나가는 선을 세어 봐요. 선이 <b>빽빽한 곳</b>이 전기장이 센 곳이에요.</p>`,
       c:S=>ctl(range("먼 창의 거리","fw",S.fw,40,100,10,S.fw+" cm","40 cm","100 cm"))+`<p>가까운 창에 ${cnt(56)}개, 먼 창에 ${cnt(S.fw*2)}개가 지나요. 전기장은 ${num(E1(.28))} N/C와 ${num(E1(S.fw/100))} N/C예요.</p>`,
       r:`선의 수는 그림을 그리는 약속이라, 숫자보다 빽빽한 정도를 봐요. 거리가 늘수록 전기장은 거리의 제곱에 반비례해 약해져요.`,
       scene:S=>{ const cs=[{x:0,y:0,q:1}], c=ball("c",0,0,{s:54,sg:1}), fp=S.fw*2, w1={id:"w1",x:-56-4,y:-40,z:ZC-30,w:8,d:80,h:60,tone:"sun ghost"}, w2={id:"w2",x:fp-4,y:-40,z:ZC-30,w:8,d:80,h:60,tone:"sun ghost"};
         return {B:[c,w1,w2],W:flines(cs,seq(24,i=>{ const a=i*Math.PI/12; return [27*Math.cos(a),27*Math.sin(a),1]; }),{lim:fp+60}),L:[above(w1,"가까운 창 "+cnt(56)+"개",{tone:"sun"}),above(w2,"먼 창 "+cnt(S.fw*2)+"개",{tone:"mute"})],V:[[-90,-90,0],[250,90,0]]}; }},
      {n:"+와 − 한 쌍",k:"직접 해보기",h:"두 전기장을 더해요",legend:SIM,
       b:`<p>+와 −를 가까이 놓으면 선이 +에서 나와 −로 들어가요. 곳곳의 전기장은 두 전하가 만드는 화살표를 <b>더한 값</b>이에요.</p>`,
       c:S=>{ const [x,y]=pv(S.px); return ctl(range("시험 전하 위치","px",S.px,-150,150,10,"x = "+S.px,"왼쪽","오른쪽"))+`<p>두 화살표를 더하면 <b>${num(Math.hypot(x,y))} N/C</b>이고, 방향은 전기장 선과 나란해요.</p>`; },
       r:`+와 −가 짝을 이룬 모양을 전기 쌍극자라고 해요. 물 분자도 비슷한 모양이에요.`,
       scene:S=>{ const cs=dip(), a=ball("a",-120,0,{s:54,sg:1}), b=ball("b",120,0,{s:54,sg:-1}), pr=ball("pr",S.px,-80,{s:24,sg:1}), [ex,ey]=pv(S.px), m=Math.hypot(ex,ey)||1, l=Math.min(110,m*.35);
         return {B:[a,b,pr],W:[...flines(cs,around(cs[0],14),{lim:200}),arrow([S.px,-80,ZC],[S.px+ex/m*l,-80+ey/m*l,ZC],"acc")],L:[above(pr,"E = "+num(m)+" N/C",{tone:"sun"})],V:[[-230,-130,0],[230,130,0]]}; }},
      {n:"같은 부호",k:"직접 해보기",h:"전기장이 0인 점이 생겨요",legend:SIM,
       b:`<p>같은 부호 두 전하의 선은 서로 밀어내요. 둘 사이에는 두 전기장이 서로 지워서 크기가 0인 <b>빈 점</b>이 생겨요.</p>`,
       c:S=>ctl(picks("두 전하","sg2",["둘 다 +","둘 다 −"],S.sg2)+picks("오른쪽 전하","big",["왼쪽과 같아요","왼쪽의 2배"],S.big))+`<p>${S.big?"큰 전하가 더 세게 밀어서 빈 점이 작은 전하 쪽으로 가요. 왼쪽에서 거리의 <b>41%</b> 지점이에요.":"크기가 같으면 빈 점이 정확히 <b>가운데</b>예요."}</p>`,
       r:`빈 점에 +전하를 놓아도 힘이 0이지만, 조금만 벗어나면 밀려 나가요.`,
       scene:S=>{ const q=S.sg2?-1:1, q2=q*(S.big?2:1), cs=[{x:-120,y:0,q},{x:120,y:0,q:q2}], a=ball("a",-120,0,{s:54,sg:q}), b=ball("b",120,0,{s:S.big?72:54,sg:q}), x0=-120+240/(1+Math.sqrt(S.big?2:1)), z0=ball("z",x0,0,{s:16,sg:0});
         return {B:[a,b,z0],W:flines(cs,[...around(cs[0],8,27,.2),...around(cs[1],S.big?16:8,S.big?38:27,.2)],{lim:230}),L:[above(z0,"E = 0",{tone:"sun"})],V:[[-230,-130,0],[230,130,0]]}; }},
      {n:"고른 장",k:"직접 해보기",h:"판 사이의 전기장은 어디나 같아요",legend:EX,
       b:`<p>넓은 판 두 장에 +와 −를 모으면 사이의 선이 <b>나란하고 간격이 같아요</b>. 어디에 놓아도 전기장의 크기와 방향이 같아요.</p>`,
       c:S=>{ const i=Math.abs(S.px)<GX; return ctl(range("시험 전하 위치","px",S.px,-150,150,10,"x = "+S.px,"왼쪽 바깥","오른쪽 바깥"))+`<p>${i?"판 사이예요. 어디서나 전기장은 <b>5,000 N/C</b>로 같아요.":"판 바깥이에요. 두 판의 장이 서로 지워서 거의 0이에요."}</p>`; },
       r:`가장자리에서는 선이 휘어요. 판이 넓고 간격이 좁을수록 가운데가 더 고르게 돼요.`,
       scene:S=>{ const i=Math.abs(S.px)<GX, pr=ball("pr",S.px,0,{s:26,sg:1}), B=[...plates(),pr];
         return {B,W:[...unif([-90,-60,-30,0,30,60,90]),...(i?[arrow([S.px+13,0,ZC+22],[S.px+13+70,0,ZC+22],"acc")]:[])],L:[above(B[0],"+ 판",{tone:"sun"}),above(B[1],"− 판",{tone:"sun"}),above(pr,i?"5,000 N/C":"≈ 0",{tone:i?"sun":"mute",dy:40})],V:[[-170,-130,0],[170,130,0]]}; }},
      {n:"받는 힘",k:"직접 해보기",h:"F = qE로 힘을 구해요",legend:"전자의 화살표는 보이게 키워서 그렸어요.",
       b:`<p>전기장 E인 곳에 전하 q를 놓으면 <b>F = qE</b>의 힘을 받아요. +는 장의 방향으로, −는 반대 방향으로 가요.</p>`,
       c:S=>{ const q=[2e-9,-2e-9,-QE][S.qq], F=Math.abs(q)*S.ee*1000; return ctl(picks("놓는 전하","qq",["+2 nC","−2 nC","전자"],S.qq)+range("전기장","ee",S.ee,1,5,1,num(S.ee*1000)+" N/C","1,000","5,000"))+`<p>${S.qq<2?"2×10⁻⁹":"1.60×10⁻¹⁹"} × ${num(S.ee*1000)} = <b>${sci(F)} N</b>${S.qq===2?`. 질량 9.11×10⁻³¹ kg이라 가속도는 <b>${sci(F/ME)} m/s²</b>예요.`:"이에요."}</p>`; },
       r:`옛 오실로스코프는 전자를 전기장으로 휘게 해 파형을 그렸어요.`,
       scene:S=>{ const q=[1,-1,-1][S.qq], pr=ball("pr",0,0,{s:S.qq===2?22:36,sg:q}), L=(S.qq===2?18:14)+S.ee*(S.qq===2?10:12), B=[...plates(),pr];
         return {B,W:[...unif([-90,-60,60,90]),arrow([0,0,ZC+34],[q*L,0,ZC+34],"bad")],L:[above(B[0],"+ 판",{tone:"sun"}),above(B[1],"− 판",{tone:"sun"}),above(pr,"F = qE",{tone:"sun",dy:40})],V:[[-170,-130,0],[170,130,0]]}; }}
    ]};
})();

/* ═════════ 4. 전위와 전압 ═════════ */
const L4=(()=>{
  const BAT=[["1.5 V 건전지",1.5],["3.7 V 휴대폰 전지",3.7],["12 V 자동차 전지",12]], RC=[10,20,30,40], vOf=r=>K*1e-9/(r/100), CC=3e8;
  const speed=V=>Math.sqrt(2*QE*V/ME);
  const circle=(r,z=ZC)=>seq(49,i=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24),z]);
  const cloudV=S=>S.ef*1000*S.hc*1000;
  const pl=(g,n=8,fl=0)=>[part("em1Plate","pl",-g/2-7,0,{w:14,d:220,h:130,m:"steel",row:1,pad:14,...(fl?{nm:n}:{np:n})}),part("em1Plate","pr",g/2+7,0,{w:14,d:220,h:130,m:"steel",row:1,pad:14,...(fl?{np:n}:{nm:n})})];
  return {id:"potential",title:"전위와 전압",sub:"전기장 안에서 전하가 가진 에너지의 높낮이를 재 봐요.",legend:EX,key:"전위 전위차 전압 볼트 전자볼트 등전위선 V=Ed 에너지 번개 구름",
    init:()=>({step:0,sgq:0,hv:6,en:6,q2:2,vv:100,dd:2,vg:100,lev:0,mvd:0,vb:0,qb:2,hc:2,ef:100}),
    goals:[["언덕과 전위",0],["전위차 = 에너지 ÷ 전하",1],["판 사이의 E = V ÷ d",2],["전자가 얻는 속도",3],["등전위선",4],["볼트와 전자볼트",5],["번개 구름의 전위차 어림",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const q=S.sgq?-1:1; return [["전위",S.hv+" V"],["에너지",net(q*S.hv)+" J",1],["굴러가는 쪽",q>0?(S.hv?"낮은 쪽":"그대로"):(S.hv<12?"높은 쪽":"그대로")]]; }
      if(s===1) return [["에너지",S.en+" J"],["전하",S.q2+" C"],["전위차",fx(S.en/S.q2)+" V",1]];
      if(s===2) return [["전압",S.vv+" V"],["간격",S.dd+" cm"],["전기장",num(S.vv/(S.dd/100))+" V/m",1]];
      if(s===3){ const v=speed(S.vg); return [["전압",S.vg+" V"],["속도",sci(v)+" m/s",1],["빛 속도의",fx(v/CC*100,1)+"%"]]; }
      if(s===4) return [["고른 원",RC[S.lev]+" cm · "+fx(vOf(RC[S.lev]),1)+" V"],["옮기는 길",S.mvd?"바깥으로":"둘레를 따라"],["장이 한 일",S.mvd?sci(1e-9*(vOf(RC[S.lev])-vOf(RC[S.lev+1])))+" J":"0 J",1]];
      if(s===5){ const V=BAT[S.vb][1]; return [["전압",V+" V"],["1 C의 에너지",fx(V)+" J"],["전자 하나",V+" eV",1]]; }
      return [["전위차",sci(cloudV(S),1)+" V",1],["높이",S.hc+" km"],["에너지(10 C)",sci(cloudV(S)*10,1)+" J"]]; },
    steps:[
      {n:"언덕 비유",k:"직접 해보기",h:"높은 곳의 전하는 에너지가 커요",
       b:`<p>언덕 위의 공이 에너지를 품고 있듯, 전기장 안의 전하도 자리마다 에너지를 가져요. 그 높낮이가 <b>전위</b>예요.</p><p>에너지 = 전하 × 전위예요.</p>`,
       c:S=>{ const q=S.sgq?-1:1; return ctl(picks("굴러갈 전하","sgq",["+1 C","−1 C"],S.sgq)+range("있는 자리의 전위","hv",S.hv,0,12,3,S.hv+" V","0 V","12 V"))+`<p>${q} × ${S.hv} = <b>${net(q*S.hv)} J</b>. ${q>0?"+전하는 전위가 낮은 쪽으로 굴러가요.":"−전하는 반대로 전위가 높은 쪽으로 굴러가요."}</p>`; },
       r:`전위는 +전하를 기준으로 정한 약속이에요. 그래서 −전하는 거꾸로 움직여요.`,
       scene:S=>{ const k=S.hv/3, q=S.sgq?-1:1, B=seq(5,i=>part("pad","h"+i,-180+i*90,0,{w:84,d:130,h:16+i*24,m:i===k?"sun":"steel"})), b=ball("q",-180+k*90,0,{s:40,sg:q,zc:16+k*24+20}), dirn=q>0?-1:1, can=q>0?k>0:k<4;
         return {B:[...B,b],L:[under(B[0],"0 V",{tone:"mute"}),above(B[4],"12 V",{tone:"mute"}),above(b,"E = "+net(q*S.hv)+" J",{tone:"sun",dy:-34})],W:can?[arrow([-180+k*90+dirn*14,0,16+k*24+44],[-180+k*90+dirn*66,0,16+k*24+44],"bad")]:[],V:[[-240,-70,0],[280,70,0]]}; }},
      {n:"전위차",k:"직접 해보기",h:"전위차 = 에너지 ÷ 전하",legend:SIM,
       b:`<p>전하 1 C를 옮기는 데 드는 에너지가 <b>전위차</b>예요. 전위차 = 에너지 ÷ 전하이고, 단위는 <b>볼트(V)</b>예요.</p>`,
       c:S=>ctl(range("옮기는 데 든 에너지","en",S.en,2,12,2,S.en+" J","2 J","12 J")+range("옮긴 전하","q2",S.q2,1,4,1,S.q2+" C","1 C","4 C"))+`<p>${S.en} J ÷ ${S.q2} C = <b>${fx(S.en/S.q2)} V</b>이에요.</p>`,
       r:`에너지가 같아도 전하가 많으면 전하 하나당 전위차는 작아요. 전지의 전압도 이렇게 정해요.`,
       scene:S=>{ const V=S.en/S.q2, cs=seq(S.q2,i=>ball("c"+i,-200,(i-(S.q2-1)/2)*60,{s:38,sg:1})), be=part("bar","be",0,0,{w:60,d:60,h:S.en*12,m:"sun",grow:1}), bv=part("bar","bv",170,0,{w:60,d:60,h:Math.max(6,V*12),m:"acc",grow:1});
         return {B:[...cs,be,bv],L:[above(cs[0],S.q2+" C",{tone:"mute"}),above(be,S.en+" J",{tone:"sun"}),above(bv,fx(V)+" V",{tone:"sun"})],W:[arrow([-165,0,ZC],[-40,0,ZC],"mute")],V:[[-240,-100,0],[230,100,0]]}; }},
      {n:"E = V ÷ d",k:"직접 해보기",h:"판 사이의 전압과 전기장",legend:SIM,
       b:`<p>판 사이 전압을 V, 간격을 d라고 하면 전기장은 <b>E = V ÷ d</b>예요. 전압이 크고 간격이 좁을수록 전기장이 세져요.</p>`,
       c:S=>ctl(range("전압","vv",S.vv,10,100,10,S.vv+" V","10 V","100 V")+range("간격","dd",S.dd,1,5,1,S.dd+" cm","1 cm","5 cm"))+`<p>${S.vv} V ÷ ${fx(S.dd/100,2)} m = <b>${num(S.vv/(S.dd/100))} V/m</b>이에요.</p>`,
       r:`V/m는 N/C와 같은 단위예요. 전기장은 거리 1 m당 전위가 얼마나 변하는지로도 읽어요.`,
       scene:S=>{ const E=S.vv/(S.dd/100), g=40+S.dd*34, n=Math.max(2,Math.min(9,Math.round(E/1100)+2)), ys=seq(n,i=>-90+180*i/(n-1)), B=pl(g);
         return {B,W:ys.flatMap(y=>[{p:[[-g/2+4,y,ZC],[0,y,ZC]],tone:"solid",arrow:1},{p:[[0,y,ZC],[g/2-4,y,ZC]],tone:"solid"}]),L:[{id:"dl",x:0,y:0,z:150,dy:-16,text:`d = ${S.dd} cm · ${S.vv} V`,tone:"sun"},{id:"el",x:0,y:0,z:0,dy:62,text:`E = ${num(E)} V/m`,tone:"mute"}],V:[[-130,-130,0],[130,130,0]]}; }},
      {n:"전자의 속도",k:"직접 해보기",h:"전압을 올리면 전자가 빨라져요",legend:SIM,
       b:`<p>전압 V를 지나온 전자는 에너지 eV를 얻어요. 이게 운동 에너지가 되니 ½mv² = eV, 곧 <b>v = √(2eV / m)</b>예요.</p>`,
       c:S=>{ const v=speed(S.vg); return ctl(range("가속 전압","vg",S.vg,10,1000,10,S.vg+" V","10 V","1000 V"))+`<p>√(2 × 1.60×10⁻¹⁹ × ${S.vg} ÷ 9.11×10⁻³¹) = <b>${sci(v)} m/s</b>, 빛 속도의 ${fx(v/CC*100,1)}%예요.</p>`; },
       r:`전압을 4배로 올리면 속도는 2배예요. 빛보다 훨씬 느릴 때만 이 식이 잘 맞아요.`,
       scene:S=>{ const v=speed(S.vg), dur=Math.max(.25,Math.min(3,6e6/v)), B=pl(250,8,1), e=ball("e",-100,0,{s:26,sg:-1});
         return {B:[...B,e],W:[{p:[[-90,0,ZC+40],[100,0,ZC+40]],tone:"acc",arrow:1,flow:{n:3,dur,tone:"acc"}}],L:[above(B[0],"− 판",{tone:"mute"}),above(B[1],"+ 판",{tone:"mute"}),{id:"v",x:0,y:0,z:0,dy:56,text:"v = "+sci(v,2)+" m/s",tone:"sun"}],V:[[-200,-130,0],[200,130,0]]}; }},
      {n:"등전위선",k:"직접 해보기",h:"전위가 같은 점을 이어요",legend:SIM,
       b:`<p>+1 nC 둘레에서 전위가 같은 점을 이으면 원이 돼요. 지도의 등고선처럼 <b>등전위선</b>이라고 해요. V = kQ / r이에요.</p>`,
       c:S=>{ const v0=vOf(RC[S.lev]), v1=vOf(RC[S.lev+1]); return ctl(picks("고른 원","lev",["10 cm","20 cm","30 cm"],S.lev)+picks("+1 nC를 옮겨요","mvd",["둘레를 따라","바깥 원으로"],S.mvd))+`<p>${S.mvd?`전위가 ${fx(v0,1)} V에서 ${fx(v1,1)} V로 변해서 장이 한 일은 <b>${sci(1e-9*(v0-v1))} J</b>이에요.`:`전위가 ${fx(v0,1)} V 그대로라서 장이 한 일은 <b>0 J</b>이에요.`}</p>`; },
       r:`전기장 선은 등전위선과 직각으로 만나요. 선을 따라가면 전위가 가장 빠르게 변해요.`,
       scene:S=>{ const c=ball("Q",0,0,{s:54,sg:1}), cs=[{x:0,y:0,q:1}], r=RC[S.lev]*4, r2=RC[S.lev+1]*4, W=[...flines(cs,around(cs[0],12),{lim:175,tone:"mute"}),...RC.map((rc,i)=>({p:circle(rc*4),tone:i===S.lev?"sun":"mute"}))];
         if(S.mvd) W.push(arrow([r+10,0,ZC],[r2-10,0,ZC],"bad")); else W.push({p:seq(10,i=>[r*Math.cos(i*.08),r*Math.sin(i*.08),ZC]),tone:"bad",arrow:1,over:1});
         const L=[{id:"la",x:0,y:r,z:ZC,dy:-10,text:`${RC[S.lev]} cm · ${fx(vOf(RC[S.lev]),1)} V`,tone:"sun"}]; if(S.mvd) L.push({id:"lb",x:0,y:-r2,z:ZC,dy:-10,text:`${RC[S.lev+1]} cm · ${fx(vOf(RC[S.lev+1]),1)} V`,tone:"mute"});
         return {B:[c],W,L,V:[[-170,-170,0],[170,170,0]]}; }},
      {n:"볼트의 뜻",k:"직접 해보기",h:"1 V는 1 C당 1 J예요",legend:SIM,
       b:`<p><b>1 V = 1 J/C</b>예요. 전자 한 개가 1 V를 지나며 얻는 에너지는 1 <b>전자볼트(eV)</b>이고, 약 1.60×10⁻¹⁹ J이에요.</p>`,
       c:S=>{ const V=BAT[S.vb][1], E=V*S.qb; return ctl(picks("전지","vb",BAT.map(b=>b[0]),S.vb)+range("옮긴 전하","qb",S.qb,1,5,1,S.qb+" C","1 C","5 C"))+`<p>${S.qb} C × ${V} V = <b>${fx(E)} J</b>이에요. 1 C는 전자 약 6.25×10¹⁸개의 전하예요.</p>`; },
       r:`전자 한 개가 얻는 에너지는 아주 작아서, 원자 세계에서는 J보다 eV를 써요.`,
       scene:S=>{ const V=BAT[S.vb][1], m=part("monitor","vm",-150,0,{text:V+" V",fs:26,w:150,h:120}), e=ball("e",20,0,{s:36,sg:-1}), pk=part("pack","pk",170,0,{w:70,d:60,h:60,text:S.qb+" C",fs:18,m:"sun"});
         return {B:[m,e,pk],L:[above(m,"전압",{tone:"mute"}),above(e,"전자 1개: "+V+" eV",{tone:"sun"}),above(pk,fx(V*S.qb)+" J",{tone:"sun"})],W:[arrow([45,0,ZC],[110,0,ZC],"acc")],V:[[-230,-80,0],[240,80,0]]}; }},
      {n:"번개 구름",k:"직접 해보기",h:"구름과 땅의 전위차를 어림해요",legend:"숫자는 자릿수를 느끼려는 어림값이에요.",
       b:`<p>구름 아래와 땅 사이의 전위차는 <b>V = E × 높이</b>로 어림해요. 평균 전기장이 크고 구름이 높을수록 커져요.</p>`,
       c:S=>ctl(range("구름 높이","hc",S.hc,1,4,.5,fx(S.hc,1)+" km","1 km","4 km")+range("평균 전기장","ef",S.ef,50,150,25,S.ef+" kV/m","50","150"))+`<p>${S.ef}×10³ V/m × ${fx(S.hc,1)}×10³ m = <b>${sci(cloudV(S))} V</b>. 10 C이 내려가면 에너지는 약 ${sci(cloudV(S)*10,1)} J이에요.</p>`,
       r:`번개마다 전위차와 에너지는 크게 달라요. 이 값은 자릿수를 느끼려는 어림이에요.`,
       scene:S=>{ const h=80+S.hc*50, bz=h*.8-52, cl=part("em1Cloud","cloud",-30,0,{h,dark:1,nm:8,np:4,z:10}), gr=part("em1Plate","ground",-30,0,{w:260,d:170,h:10,m:"green",np:8,pad:12});
         return {B:[gr,cl],W:[arrow([70,0,14],[70,0,bz+10],"sun"),arrow([70,0,bz+10],[70,0,14],"sun")],L:[{id:"vv",x:70,y:0,z:bz/2+10,dy:0,text:`${fx(S.hc,1)} km · ${sci(cloudV(S),1)} V`,tone:"sun"}],V:[[-30,0,h+30]]}; }}
    ]};
})();

/* ═════════ 5. 도체 속은 조용해요 ═════════ */
const L5=(()=>{
  const MATS=["금속 공","플라스틱 공"], SH=["금속 상자","철망 상자","플라스틱 상자"], RODS=["피뢰침 없음","피뢰침만 (접지선 끊김)","피뢰침 + 접지선"], PM=["맨손","접지 손목띠","방지 봉지"], LIM=3e6;
  const zig=(a,b,n=6,w=12)=>seq(n+1,i=>{ const t=i/n; return [a[0]+(b[0]-a[0])*t+(i&&i<n?(i%2?-w:w):0),a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; });
  const Ein=S=>S.shell===2?S.ew*1000:0, Er=S=>S.vs*1000/(S.rs/100), contact=S=>S.pm===0?S.vb:S.pm===1?Math.round(S.vb*.001):0;
  const lines=(E,cut,x0)=>{ const ys=E>0?(cut?[-100,100,-45,-15,15,45]:[-135,-110,110,135]):[], W=[]; for(const y of ys){ if(Math.abs(y)>=60||!cut) W.push(arrow([-250,y,ZC],[250,y,ZC],"acc")); else W.push(arrow([-250,y,ZC],[-x0,y,ZC],"acc"),arrow([x0,y,ZC],[250,y,ZC],"acc")); } return W; };
  return {id:"shield",title:"도체 속은 조용해요",sub:"금속 속의 전자가 움직여서 안쪽 전기장을 지워요.",legend:EX,key:"도체 자유 전자 정전기 차폐 패러데이 새장 피뢰침 뾰족한 곳 방전 정전기 방지 ESD 접지",
    init:()=>({step:0,ex:3,pr:0,mat:0,nq:6,rs:5,vs:20,rod:2,shell:0,ew:3,pm:0,vb:2000}),
    goals:[["도체 속의 전자는 움직여요",0],["속의 전기장은 0이에요",1],["전하는 겉에만 모여요",2],["뾰족한 곳에 전하가 몰려요",3],["번개가 피뢰침에 닿는 까닭",4],["자동차 안이 안전한 까닭",5],["전자 부품을 정전기에서 막기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["바깥 전기장",num(S.ex*1000)+" N/C"],["왼쪽 끝",S.ex?"−":"중성",1],["오른쪽 끝",S.ex?"+":"중성",1]];
      if(s===1) return [["바깥 전기장",num(S.ex*1000)+" N/C"],["잰 곳",S.pr?"빈 속":"바깥"],["그곳의 전기장",S.pr?"0":num(S.ex*1000)+" N/C",1]];
      if(s===2) return [["더한 전자",S.nq+"개"],["재료",MATS[S.mat]],["전하가 있는 곳",S.mat?"놓인 자리":"겉면",1]];
      if(s===3){ const E=Er(S); return [["표면 전기장",sci(E,1)+" V/m",1],["작은 공 전하","큰 공의 "+fx(S.rs/10,1)+"배"],["공기",E>=LIM-1?"버티기 어려워요":"버텨요"]]; }
      if(s===4) return [["건물",RODS[S.rod]],["번개가 닿는 곳",S.rod?"피뢰침 끝":"건물 지붕"],["전류의 길",S.rod===2?"땅으로":S.rod?"건물 속으로":"건물 속으로",1]];
      if(s===5) return [["상자",SH[S.shell]],["바깥 전기장",num(S.ew*1000)+" N/C"],["안쪽 전기장",S.shell===0?"0":S.shell===1?"거의 0":num(Ein(S))+" N/C",1]];
      const c=contact(S); return [["몸의 전압",num(S.vb)+" V"],["칩에 닿는 전압",num(c)+" V",1],["칩",c>100?"상할 수 있어요":"안전해요"]]; },
    steps:[
      {n:"자유 전자",k:"직접 해보기",h:"금속 속의 전자는 자유로워요",
       b:`<p>금속에는 원자에서 풀려난 <b>자유 전자</b>가 많아요. 양이온은 제자리에 있고, 전자는 장의 힘을 받아 금속 안에서 움직여요.</p>`,
       c:S=>ctl(range("바깥 전기장","ex",S.ex,0,5,1,num(S.ex*1000)+" N/C","0","5,000"))+`<p>${S.ex?"전자는 장의 반대쪽(왼쪽)으로 쏠려서 왼쪽 끝은 −, 오른쪽 끝은 +가 돼요.":"장이 없으면 전자가 고르게 퍼져 있어서 어디나 중성이에요."}</p>`,
       r:`플라스틱 같은 절연체는 전자가 원자에 묶여 있어서 이렇게 크게 움직이지 못해요.`,
       scene:S=>{ const E=S.ex, bar=part("em1Plate","bar",0,0,{w:220,d:90,h:50,m:"steel",np:12,pad:14}), sh=E*8, es=seq(12,i=>ball("e"+i,Math.max(-92,-77+(i%4)*51-sh),-28+Math.floor(i/4)*28,{s:16,sg:-1,zc:78})), L=[above(bar,"금속 막대",{tone:"mute"})];
         if(E) L.push({id:"ln",x:-110,y:0,z:50,dy:-26,text:"− 쪽",tone:"sun"},{id:"lp",x:110,y:0,z:50,dy:-26,text:"+ 쪽",tone:"sun"});
         return {B:[bar,...es],W:lines(E,0,0),L,V:[[-250,-135,0],[250,135,0]]}; }},
      {n:"속은 0",k:"직접 해보기",h:"도체 속의 전기장은 0이에요",
       b:`<p>쏠린 전자가 만든 반대 방향의 장이 바깥 장을 정확히 지워요. 그래서 도체 <b>속 전기장은 0</b>이고, 빈 속도 마찬가지예요.</p>`,
       c:S=>ctl(picks("전기장을 재는 곳","pr",["바깥","상자의 빈 속"],S.pr)+range("바깥 전기장","ex",S.ex,1,5,1,num(S.ex*1000)+" N/C","1,000","5,000"))+`<p>${S.pr?"빈 속에서는 두 장이 서로 지워서 <b>0</b>이에요.":`바깥에서는 장이 <b>${num(S.ex*1000)} N/C</b>로 그대로예요.`}</p>`,
       r:`그림은 위를 잘라 속을 보여 줘요. 실제로는 닫힌 상자 안이 이렇게 조용해요.`,
       scene:S=>{ const hz=90, dp=50, box=part("em1Plate","box",0,0,{w:180,d:130,h:hz,m:"steel",hole:1,dep:dp,wt:12}), pb=S.pr?ball("pb",0,0,{s:22,sg:1,zc:hz-dp+14}):ball("pb",-170,0,{s:22,sg:1}), E=S.ex*1000;
         return {B:[box,pb],W:[...lines(1,1,92),...(S.pr?[]:[arrow([-157,0,ZC+20],[-157+10+S.ex*10,0,ZC+20],"sun")])],L:[above(pb,S.pr?"E = 0":"E = "+num(E)+" N/C",{tone:S.pr?"ok":"sun",dy:S.pr?-40:-26}),{id:"bx",x:0,y:0,z:0,dy:100,text:"금속 상자 (위를 잘랐어요)",tone:"mute"}],V:[[-250,-135,0],[250,135,0]]}; }},
      {n:"겉에만",k:"직접 해보기",h:"전하는 도체의 겉면에 모여요",
       b:`<p>금속에 전자를 더하면 서로 밀어내서 가능한 한 멀리 가요. 자유롭게 움직이니 <b>겉면</b>으로 가서 고르게 퍼져요.</p>`,
       c:S=>ctl(picks("재료","mat",MATS,S.mat)+range("더한 전자","nq",S.nq,0,12,1,S.nq+"개","0","12"))+`<p>${S.mat?"플라스틱은 전하가 움직이지 못해서 <b>놓인 자리</b>에 그대로 있어요.":"금속은 전자가 겉면 <b>어디에나</b> 고르게 퍼지고, 속은 비어 있어요."}</p>`,
       r:`그래서 금속 통을 대전시켜도 통 속에 넣은 물체에는 전하가 가지 않아요.`,
       scene:S=>{ const dots=S.mat?clump(S.nq,-.4,-.25):spread(S.nq), b=ball("sp",0,0,{s:130,zc:71,metal:S.mat?0:1,dots,dg:-1});
         return {B:[b],L:[above(b,MATS[S.mat],{tone:"sun"}),{id:"in",x:0,y:0,z:5,dy:34,text:S.mat?"전하가 놓인 자리에 머물러요":"속의 전하는 0이에요",tone:"mute"}],V:[[-100,-100,0],[100,100,0]]}; }},
      {n:"뾰족한 곳",k:"직접 해보기",h:"뾰족할수록 전하가 몰려요",legend:"그림 속 공의 크기는 반지름에 맞춰 그렸어요.",
       b:`<p>큰 공과 작은 공을 도선으로 이으면 전위가 같아져요. 이때 작은 공의 겉면에 전하가 <b>더 빽빽이</b> 모이고, 전기장도 더 세요. 끝이 뾰족한 곳은 작은 공과 같아요.</p>`,
       c:S=>{ const E=Er(S); return ctl(range("작은 공 반지름","rs",S.rs,1,10,1,S.rs+" cm","1 cm","10 cm")+range("두 공의 전위","vs",S.vs,10,30,10,S.vs+" kV","10","30"))+`<p>E = V ÷ r = ${S.vs*1000} ÷ ${fx(S.rs/100,2)} = <b>${sci(E,1)} V/m</b>. ${E>=LIM-1?"공기가 버티는 한계(약 3×10⁶ V/m)에 닿아서 방전이 시작돼요.":"아직 공기가 버텨요."}</p>`; },
       r:`뾰족한 끝에서 공기가 먼저 뚫리는 걸 코로나 방전이라고 해요. 다음 단계에서 이 성질을 써요.`,
       scene:S=>{ const E=Er(S), sm=Math.max(14,S.rs*10), big=ball("bg",-120,0,{s:100,zc:54,metal:1,dots:spread(12),dg:-1}), small=ball("sm",120,0,{s:sm,zc:sm/2+4,metal:1,dots:spread(Math.max(1,Math.round(12*S.rs/10))),dg:-1});
         return {B:[big,small],W:[{p:[[-70,0,8],[120-sm/2,0,8]],tone:"solid"}],L:[above(big,"큰 공 10 cm",{tone:"mute"}),above(small,"작은 공 "+S.rs+" cm",{tone:"mute"}),{id:"es",x:120,y:0,z:4,dy:34,text:"E = "+sci(E,1)+" V/m",tone:E>=LIM-1?"bad":"sun"}],V:[[-200,-60,0],[200,60,0]]}; }},
      {n:"피뢰침",k:"직접 해보기",h:"번개가 피뢰침에 닿는 까닭",
       b:`<p>뾰족한 끝에는 전기장이 몰려서 번개가 닿기 쉬워요. <b>피뢰침</b>은 일부러 높고 뾰족하게 세워 번개를 받고, 굵은 도선으로 땅에 흘려보내요.</p>`,
       c:S=>ctl(picks("건물","rod",RODS,S.rod))+`<p>${["번개가 건물 지붕을 직접 때려요.","번개는 피뢰침에 닿지만 전류가 건물 속으로 튀어요.","번개 전류가 접지선을 타고 땅으로 가서 건물은 비켜 가요."][S.rod]}</p>`,
       r:`피뢰침은 번개가 닿을 자리를 정해 줘요. 접지선이 끊기지 않았는지 점검해야 해요.`,legend:"그림은 원리를 보여 주는 단순한 모양이에요.",
       scene:S=>{ const cl=part("em1Cloud","cloud",-100,-10,{w:150,d:100,h:300,dark:1,nm:8,z:0}), tw=part("tower","tw",70,20,{w:110,d:100,h:70}), top=S.rod?[70,20,70+66]:[70,20,72], B=[cl,tw], W=[], L=[];
         if(S.rod) B.push(part("bar","rod",70,20,{w:6,d:6,h:62,z:70,m:"steel"}));
         W.push({p:zig([-100,-10,190],top,6,14),tone:"sun",over:1});
         if(S.rod===2) W.push({p:[[76,20,72],[132,20,72],[132,20,2],[175,20,2]],tone:"solid thick",flow:{n:3,dur:.9,tone:"sun"}});
         if(S.rod===1) W.push({p:[[70,20,72],[70,52,50],[70,62,20]],tone:"bad",over:1,arrow:1});
         if(S.rod===0) B.push(ball("hit",70,20,{s:34,zc:74,glow:1,metal:1}));
         L.push({id:"rs",x:70,y:20,z:140,dy:-34,text:["지붕을 직접 때려요","전류가 건물 속으로","전류는 땅으로"][S.rod],tone:S.rod===2?"sun":"bad"},{id:"th",x:70,y:20,z:0,dy:62,text:"건물",tone:"mute"});
         return {B,W,L,V:[[-170,-50,0],[190,60,0]]}; }},
      {n:"자동차 안",k:"직접 해보기",h:"금속 상자 안은 번개에서 안전해요",legend:"철망 상자의 안쪽 전기장은 구멍이 작을 때 거의 0이에요.",
       b:`<p>속이 빈 금속 상자 안의 전기장은 <b>0</b>이에요. 이를 <b>패러데이 새장</b>이라고 해요.</p>`,
       c:S=>ctl(picks("상자 재료","shell",SH,S.shell)+range("바깥 전기장","ew",S.ew,1,5,1,num(S.ew*1000)+" N/C","1,000","5,000"))+`<p>${["속은 <b>0</b>이에요.","구멍이 작으면 속은 <b>거의 0</b>이에요.",`막지 못해 속이 <b>${num(Ein(S))} N/C</b>예요.`][S.shell]}</p>`,
       r:`금속 자동차 안이 번개에 비교적 안전한 까닭이에요. 그래도 금속은 만지지 않아요.`,
       scene:S=>{ const sh=S.shell, bad=sh===2, box=part("em1Plate","box",0,0,{w:200,d:130,h:100,m:bad?"white":"steel",hole:1,dep:60,wt:10,man:bad?"bad":"green",mesh:sh===1?1:0}), W=[...lines(1,!bad,100)];
         if(bad) W.push(arrow([-60,0,56],[60,0,56],"bad"));
         return {B:[box],W,L:[above(box,SH[sh],{tone:"mute",dy:-70}),{id:"in",x:0,y:0,z:40,dy:34,text:bad?"속에도 전기장이 있어요":"속은 조용해요",tone:bad?"bad":"sun"}],V:[[-250,-135,0],[250,135,0]]}; }},
      {n:"정전기 막이",k:"직접 해보기",h:"전자 부품은 정전기에 약해요",legend:"칩이 상하는 전압 100 V는 예시 값이에요.",
       b:`<p>사람은 약 3,000 V를 넘어야 정전기를 느끼지만, 칩 중에는 <b>100 V 안팎</b>에도 상하는 것이 있어요. 그래서 전하를 미리 빼 주거나 막아야 해요.</p>`,
       c:S=>ctl(picks("다루는 방법","pm",PM,S.pm)+range("몸에 쌓인 전압","vb",S.vb,0,4000,500,num(S.vb)+" V","0","4,000"))+`<p>${["맨손으로 만지면 몸의 전압이 그대로 칩에 닿아요.","손목띠가 전하를 서서히 땅으로 빼서 몸이 거의 0 V예요.","봉지 속은 새장처럼 바깥 전기장이 0이라서 칩이 안전해요."][S.pm]}</p>`,
       r:`손목띠에는 큰 저항이 들어 있어서 전하가 천천히 빠져나가요. 급하게 빠지면 칩에 불꽃이 가요.`,
       scene:S=>{ const c=contact(S), bad=c>100, me=part("person","me",-120,0,{w:46,d:46,h:96,m:S.vb>2000&&S.pm===0?"bad":"acc"}), chip=part("chip","chip",110,0,{w:70,d:70,h:26,m:bad?"bad":"sun"}), B=[part("pad","bench",20,0,{w:340,d:150,h:6,m:"steel"}),me,chip], W=[], L=[above(me,"사람"),above(chip,bad?"칩이 상해요":"칩은 안전해요",{tone:bad?"bad":"sun"})];
         if(S.pm===2) B.push({id:"bag",x:60,y:-50,z:6,w:100,d:100,h:60,tone:"ghost"});
         if(S.pm===1) W.push({p:[[-100,10,70],[-60,40,20],[-60,90,8],[0,90,8]],tone:"solid thick",flow:{n:3,dur:1.6,tone:"acc"}}),L.push({id:"gd",x:-30,y:90,z:8,dy:34,text:"땅으로",tone:"mute"});
         if(bad&&S.pm===0) W.push({p:[[-80,0,60],[-62,8,66],[-46,-8,56],[-30,0,62]],tone:"sun",over:1});
         return {B,W,L,V:[[-190,-100,0],[190,100,0]]}; }}
    ]};
})();

/* ═════════ 6. 전기를 담는 통 ═════════ */
const L6=(()=>{
  const CS=[10,100,1000], CF=[100,470,1000], KP=[["공기 (κ=1)",1,null],["종이 (κ≈3)",3,"card"],["유리 (κ≈6)",6,"teal"]], RS=[["100 Ω",100],["1 kΩ",1000],["10 kΩ",10000]];
  const cap=(x0,g,n1,n2,d=200,h=110)=>[part("em1Plate","pl",x0-g/2-7,0,{w:14,d,h,m:"steel",row:1,pad:14,np:n1}),part("em1Plate","pr",x0+g/2+7,0,{w:14,d,h,m:"steel",row:1,pad:14,nm:n2})];
  const bat=(x,y,t)=>part("pack","bat",x,y,{w:60,d:46,h:46,m:"sun",text:t,fs:17});
  const Cpar=S=>EPS*(S.ar/1e4)/(S.gp/1e3), Ue=(C,V)=>.5*C*V*V, tm=t=>t>=1?fx(t,1)+" s":fx(t*1000,0)+" ms";
  return {id:"capacitor",title:"전기를 담는 통",sub:"판 두 장에 전하를 모으는 콘덴서를 계산해 봐요.",legend:EX,key:"콘덴서 축전기 전기용량 패럿 유전체 절연체 플래시 에너지 충전 방전 RC",
    init:()=>({step:0,vb:9,ci:1,ar:300,gp:2,cc:1,vf:300,fire:0,kp:1,con:0,sw:0,rs:1}),
    enter:S=>{ S.fire=0; },
    acts:{fire:S=>{ S.fire=S.fire?0:1; }},
    goals:[["판 두 장에 전하 모으기",0],["C = Q ÷ V",1],["넓고 가까우면 커요",2],["저장 에너지 ½CV²",3],["카메라 플래시",4],["절연체를 끼우면",5],["충전과 방전의 빠르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["전지",S.vb+" V"],["+ 판","+"+S.vb*100+" μC",1],["− 판","−"+S.vb*100+" μC",1]];
      if(s===1) return [["전압",S.vb+" V"],["전하 Q",num(S.vb*CS[S.ci])+" μC"],["Q ÷ V",CS[S.ci]+" μF",1]];
      if(s===2) return [["전기용량",fx(Cpar(S)*1e12,1)+" pF",1],["넓이",S.ar+" cm²"],["간격",S.gp+" mm"]];
      if(s===3){ const C=CF[S.cc]*1e-6; return [["전압",S.vb+" V"],["저장 에너지",fx(Ue(C,S.vb)*1000,2)+" mJ",1],["전압 2배면",fx(Ue(C,S.vb*2)*1000,2)+" mJ"]]; }
      if(s===4){ const U=Ue(1e-4,S.vf); return [["충전 전압",S.vf+" V"],["에너지",fx(U,2)+" J",1],["콘덴서",S.fire?"비었어요":"채워졌어요"]]; }
      if(s===5){ const k=KP[S.kp][1]; return [["전기용량",num(100*k)+" pF",1],["전하",num(600*(S.con?1:k))+" pC"],["전압",fx(S.con?6/k:6,1)+" V"]]; }
      const R=RS[S.rs][1], t=R*1e-4; return [["τ = RC",tm(t),1],["거의 다 되기까지",tm(5*t)],["스위치",S.sw?"방전":"충전"]]; },
    steps:[
      {n:"전하 모으기",k:"직접 해보기",h:"판 두 장이 전하를 담아요",legend:"점 하나는 100 μC예요. 파란 알갱이는 전자의 흐름이에요.",
       b:`<p>금속판 두 장을 전지에 이으면 전자가 한쪽 판에서 다른 쪽 판으로 옮겨 가요. 한 판에 +Q, 다른 판에 −Q가 쌓여요. 이 부품이 <b>콘덴서</b>예요.</p>`,
       c:S=>ctl(range("전지 전압","vb",S.vb,3,12,3,S.vb+" V","3 V","12 V"))+`<p>이 콘덴서에는 1 V당 100 μC가 쌓여요. ${S.vb} V이면 한 판에 <b>${S.vb*100} μC</b>예요.</p>`,
       r:`두 판 사이는 떨어져 있어서 전하가 건너가지 못해요. 전지를 떼어도 전하는 판 위에 남아요.`,
       scene:S=>{ const B=cap(0,130,S.vb,S.vb), b=bat(0,-165,S.vb+" V");
         return {B:[...B,b],W:[{p:[[-18,-165,10],[-72,-165,10],[-72,-112,10]],tone:"solid",flow:{n:2,dur:2,tone:"acc",rev:1}},{p:[[18,-165,10],[72,-165,10],[72,-112,10]],tone:"solid",flow:{n:2,dur:2,tone:"acc"}}],L:[above(B[0],"+Q",{tone:"sun"}),above(B[1],"−Q",{tone:"sun"}),under(b,"전지",{tone:"mute",dy:34})],V:[[-100,-190,0],[100,120,0]]}; }},
      {n:"C = Q ÷ V",k:"직접 해보기",h:"전압당 모이는 전하가 전기용량이에요",legend:"점 하나가 나타내는 전하는 콘덴서마다 달라요(C × 1 V).",
       b:`<p>콘덴서에 모이는 전하 Q는 전압 V에 비례해요. 그 비율 <b>C = Q ÷ V</b>가 <b>전기용량</b>이고, 단위는 패럿(F)이에요.</p>`,
       c:S=>{ const C=CS[S.ci], Q=S.vb*C; return ctl(picks("콘덴서","ci",CS.map(c=>c+" μF"),S.ci)+range("전지 전압","vb",S.vb,3,12,3,S.vb+" V","3 V","12 V"))+`<p>${num(Q)} μC ÷ ${S.vb} V = <b>${C} μF</b>이에요. 전압을 바꿔도 이 값은 그대로예요.</p>`; },
       r:`1 F은 아주 커요. 보통 콘덴서는 μF(10⁻⁶ F)나 pF(10⁻¹² F) 단위로 말해요.`,
       scene:S=>{ const C=CS[S.ci], d=[120,170,220][S.ci], B=cap(0,110,S.vb,S.vb,d,[80,100,120][S.ci]);
         return {B,L:[above(B[0],"+ 판",{tone:"mute"}),above(B[1],"− 판",{tone:"mute"}),{id:"q",x:0,y:0,z:0,dy:56,text:`Q = ${num(S.vb*C)} μC`,tone:"sun"}],V:[[-100,-120,0],[100,120,0]]}; }},
      {n:"넓이와 간격",k:"직접 해보기",h:"판이 넓고 가까울수록 커요",legend:SIM,
       b:`<p>평행판 콘덴서의 전기용량은 <b>C = ε₀A / d</b>예요. 판의 넓이 A가 넓고 간격 d가 좁을수록 커요. ε₀ = 8.85×10⁻¹² F/m예요.</p>`,
       c:S=>ctl(range("판의 넓이","ar",S.ar,100,500,100,S.ar+" cm²","100","500")+range("판 사이 간격","gp",S.gp,1,5,1,S.gp+" mm","1 mm","5 mm"))+`<p>8.85×10⁻¹² × ${fx(S.ar/1e4,2)} ÷ ${fx(S.gp/1e3,3)} = <b>${fx(Cpar(S)*1e12,1)} pF</b>이에요.</p>`,
       r:`그래서 실제 콘덴서는 얇은 호일을 길게 말아서 판을 아주 넓고 가깝게 만들어요.`,
       scene:S=>{ const side=Math.sqrt(S.ar)*9, g=34+S.gp*26, n=Math.max(2,Math.min(12,Math.round(Cpar(S)*1e12/40))), B=cap(0,g,n,n,side,side*.8);
         return {B,L:[above(B[0],"+",{tone:"mute"}),above(B[1],"−",{tone:"mute"}),{id:"c",x:0,y:0,z:0,dy:40+side*.5,text:`C = ${fx(Cpar(S)*1e12,1)} pF`,tone:"sun"}],V:[[-150,-120,0],[150,120,0]]}; }},
      {n:"저장 에너지",k:"직접 해보기",h:"전압이 2배면 에너지는 4배예요",legend:SIM,
       b:`<p>콘덴서에 저장된 에너지는 <b>U = ½CV²</b>이에요. 전압이 두 배가 되면 저장되는 에너지는 <b>네 배</b>가 돼요.</p>`,
       c:S=>{ const C=CF[S.cc]*1e-6, U=Ue(C,S.vb); return ctl(picks("전기용량","cc",CF.map(c=>c+" μF"),S.cc)+range("전압","vb",S.vb,3,12,3,S.vb+" V","3 V","12 V"))+`<p>½ × ${CF[S.cc]}×10⁻⁶ × ${S.vb}² = <b>${fx(U*1000,2)} mJ</b>. 100 g 물체를 약 ${fx(U/.98*100,1)} cm 올리는 에너지예요.</p>`; },
       r:`에너지는 두 판 사이의 전기장에 저장돼요. 전압이 두 배면 전하도 두 배라서 곱하면 네 배예요.`,
       scene:S=>{ const k=S.vb/24, b1=part("bar","b1",-100,0,{w:70,d:70,h:Math.max(3,130*k*k),m:"sun",grow:1}), b2=part("bar","b2",100,0,{w:70,d:70,h:130*(2*k)**2,m:"acc",grow:1}), C=CF[S.cc]*1e-6;
         return {B:[b1,b2],L:[above(b1,`${S.vb} V · ${fx(Ue(C,S.vb)*1000,2)} mJ`,{tone:"sun"}),above(b2,`${S.vb*2} V · ${fx(Ue(C,S.vb*2)*1000,2)} mJ`,{tone:"mute"})],V:[[-150,-60,0],[150,60,0]]}; }},
      {n:"카메라 플래시",k:"직접 해보기",h:"천천히 모아서 한꺼번에 쏟아요",legend:"방전 시간 1 ms는 예시 값이에요.",
       b:`<p>플래시는 작은 전지로 콘덴서를 <b>천천히 충전</b>했다가 한꺼번에 방전해서 번쩍해요. 100 μF를 충전하면 U = ½CV²의 에너지가 모여요.</p>`,
       c:S=>{ const U=Ue(1e-4,S.vf); return ctl(range("충전 전압","vf",S.vf,50,300,50,S.vf+" V","50 V","300 V")+act("fire",S.fire?"다시 충전하기":"찰칵! 방전하기"))+`<p>½ × 100×10⁻⁶ × ${S.vf}² = <b>${fx(U,2)} J</b>. 1 ms에 쏟으면 평균 약 <b>${num(U/.001)} W</b>예요.</p>`; },
       r:`승압 회로로 전지 전압을 수백 V까지 올려 충전해요. 충전된 콘덴서는 위험하니 열어 보지 않아요.`,
       scene:S=>{ const n=S.fire?0:Math.max(1,S.vf/50), B=cap(-30,70,n,n,150,100), b=bat(-210,0,"3 V"), lamp=ball("lamp",170,0,{s:60,sg:0,glow:S.fire?1:0,metal:S.fire?0:1,zc:50});
         return {B:[...B,b,lamp],W:[{p:[[-180,0,10],[-110,0,10]],tone:"solid",flow:S.fire?null:{n:2,dur:3,tone:"acc"}},{p:[[10,0,10],[130,0,10]],tone:"solid",flow:S.fire?{n:3,dur:.3,tone:"sun"}:null}],L:[under(b,"작은 전지",{tone:"mute",dy:34}),above(lamp,S.fire?"번쩍!":"플래시 램프",{tone:S.fire?"sun":"mute"}),above(B[0],S.fire?"비었어요":"+Q",{tone:"mute"})],V:[[-250,-80,0],[220,80,0]]}; }},
      {n:"절연체 끼우기",k:"직접 해보기",h:"판 사이에 절연체를 넣어요",legend:"κ(유전율의 비)는 어림값이에요. 기준은 100 pF, 6 V예요.",
       b:`<p>판 사이에 <b>절연체</b>(유전체)를 끼우면 전기용량이 κ배가 돼요. 절연체 속 분자들이 방향을 맞춰 전기장을 약하게 만들기 때문이에요.</p>`,
       c:S=>{ const k=KP[S.kp][1]; return ctl(picks("끼우는 물질","kp",KP.map(p=>p[0]),S.kp)+picks("전지","con",["연결한 채","떼어 낸 뒤"],S.con))+`<p>${S.con?`전하 600 pC는 그대로이고 C가 ${k}배라서 전압이 <b>${fx(6/k,1)} V</b>로 내려가요.`:`전압 6 V가 그대로라서 전하가 ${k}배인 <b>${num(600*k)} pC</b>로 늘어요.`}</p>`; },
       r:`실제 콘덴서는 종이나 필름, 세라믹 같은 절연체로 판 사이를 채워서 전기용량을 키워요.`,
       scene:S=>{ const k=KP[S.kp][1], n=S.con?3:Math.min(18,3*k), B=cap(0,130,n,n), di=KP[S.kp][2]?[part("em1Plate","di",0,0,{w:114,d:196,h:104,m:KP[S.kp][2]})]:[], b=bat(0,-165,"6 V");
         return {B:[...B,...di,...(S.con?[]:[b])],W:S.con?[]:[{p:[[-18,-165,10],[-72,-165,10],[-72,-112,10]],tone:"solid",flow:{n:2,dur:2,tone:"acc",rev:1}},{p:[[18,-165,10],[72,-165,10],[72,-112,10]],tone:"solid",flow:{n:2,dur:2,tone:"acc"}}],L:[above(B[0],"+",{tone:"mute"}),above(B[1],"−",{tone:"mute"}),{id:"c",x:0,y:0,z:0,dy:60,text:`C = ${num(100*k)} pF · ${fx(S.con?6/k:6,1)} V`,tone:"sun"}],V:[[-100,-190,0],[100,120,0]]}; }},
      {n:"충전과 방전",k:"직접 해보기",h:"저항이 크면 천천히 변해요",legend:"충전을 마친 모습과 방전을 마친 모습이에요.",
       b:`<p>스위치를 충전 쪽으로 하면 전지의 전하가 판으로 들어가고, 방전 쪽으로 하면 전구를 거쳐 빠져나가요. 걸리는 시간은 <b>τ = RC</b>로 어림해요.</p>`,
       c:S=>{ const t=RS[S.rs][1]*1e-4; return ctl(picks("스위치","sw",["충전","방전"],S.sw)+picks("저항","rs",RS.map(r=>r[0]),S.rs))+`<p>τ = ${RS[S.rs][0]} × 100 μF = <b>${tm(t)}</b>이에요. 거의 다 차거나 비는 데 약 5τ = ${tm(5*t)}가 걸려요.</p>`; },
       r:`전압이 시간에 따라 변하는 곡선은 회로 앱에서 자세히 다뤄요. 큰 저항일수록 천천히 변해요.`,
       scene:S=>{ const t=RS[S.rs][1]*1e-4, dur=Math.min(3,.4+t*1.5), n=S.sw?0:6, B=cap(-30,70,n,n,150,100), b=bat(-210,0,"3 V"), lamp=ball("lamp",170,0,{s:56,sg:0,glow:S.sw?1:0,metal:S.sw?0:1,zc:46});
         return {B:[...B,b,lamp],W:[{p:[[-180,0,10],[-110,0,10]],tone:S.sw?"mute":"solid",flow:S.sw?null:{n:2,dur,tone:"acc"}},{p:[[10,0,10],[130,0,10]],tone:S.sw?"solid":"mute",flow:S.sw?{n:2,dur,tone:"sun"}:null}],L:[under(b,"전지",{tone:"mute",dy:34}),above(lamp,S.sw?"전구가 켜졌어요":"전구",{tone:S.sw?"sun":"mute"}),{id:"tt",x:-30,y:0,z:0,dy:62,text:"τ = "+tm(t),tone:"sun"}],V:[[-250,-80,0],[220,80,0]]}; }}
    ]};
})();
return [L1,L3,L4,L5,L6];
})();
