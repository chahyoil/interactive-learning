"use strict";
/* ═════════ 1장 변화 규칙을 식으로 쓰기 ═════════ */
const [ODEINTRO,SLOPEFIELD,GROWTHDECAY,COOLING,MIXTANK,LOGISTIC]=(()=>{

/* ───────── 새 부품 ───────── */
// 그래프 판: 화면을 정면으로 보는 판이라 기울기가 눈에 보이는 그대로예요. gr에 그릴 것을 담아요.
ART.diffeq1Board=(w,d,h,o)=>{
  const g=o.gr||{}, W=o.cw, H=o.ch, L=-W/2, T=w/2-H/2, f=v=>v.toFixed(1);
  const rect=(x,y,ww,hh,fill,extra="")=>`<rect x="${f(x)}" y="${f(y)}" width="${f(ww)}" height="${f(hh)}" rx="12" style="fill:${fill};${extra}"/>`;
  const seg=(x1,y1,x2,y2,c,wd=1.5,dash="")=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" style="stroke:${c};stroke-width:${wd};stroke-linecap:round${dash?";stroke-dasharray:"+dash:""}"/>`;
  const txt=(t,x,y,s=16,c="#23211d",anchor="middle")=>`<text class="w" x="${f(x)}" y="${f(y)}" font-size="${s}" style="fill:${c};text-anchor:${anchor}">${esc(t)}</text>`;
  let s=rect(L+7,T+8,W,H,"rgba(36,48,74,.22)")+rect(L,T,W,H,"#fbfdff","stroke:#35445f;stroke-width:2.5");
  if(g.title) s+=txt(g.title,0,T+23,18);
  if(g.lines){ const n=g.lines.length; g.lines.forEach((l,i)=>{ s+=txt(l.t,0,T+H/2+(g.title?14:0)+(i-(n-1)/2)*(l.gap||52),l.s||28,l.c||"#23211d"); }); return s; }
  const [x0,x1]=g.xr, [y0,y1]=g.yr, px=L+66, py=T+42, pw=W-90, ph=H-92;
  const X=v=>px+(v-x0)/(x1-x0)*pw, Y=v=>py+ph-(v-y0)/(y1-y0)*ph, inY=v=>v>=y0-1e-9&&v<=y1+1e-9;
  for(const v of g.xt){ s+=seg(X(v),py,X(v),py+ph,"#e3e9f1",1)+txt(String(v),X(v),py+ph+15,14,"#5b6c8a"); }
  for(const v of g.yt){ s+=seg(px,Y(v),px+pw,Y(v),"#e3e9f1",1)+txt(String(v),px-8,Y(v),14,"#5b6c8a","end"); }
  s+=seg(px,py+ph,px+pw,py+ph,"#35445f",2)+seg(px,py,px,py+ph,"#35445f",2);
  s+=txt(g.xl||"",px+pw/2,py+ph+35,15,"#35445f")+txt(g.yl||"",L+10,T+(g.title?43:22),14,"#35445f","start");
  if(y0<0&&y1>0) s+=seg(px,Y(0),px+pw,Y(0),"#9fb1c6",1.4);
  for(const [t,v,m,hot] of g.field||[]){
    const a=Math.atan(-m*(ph/(y1-y0))/(pw/(x1-x0))), r=hot?13:10, cx=X(t), cy=Y(v), ex=cx+Math.cos(a)*r, ey=cy+Math.sin(a)*r, c=hot?"var(--bad)":"#8a99ad", wd=hot?3:1.8;
    s+=seg(cx-Math.cos(a)*r,cy-Math.sin(a)*r,ex,ey,c,wd)+seg(ex,ey,ex-Math.cos(a-.6)*6,ey-Math.sin(a-.6)*6,c,wd)+seg(ex,ey,ex-Math.cos(a+.6)*6,ey-Math.sin(a+.6)*6,c,wd);
  }
  for(const l of g.hl||[]){ if(!inY(l.v)) continue; s+=seg(px,Y(l.v),px+pw,Y(l.v),l.c||"var(--sun-d)",2,"7 6"); if(l.t) s+=txt(l.t,px+pw-4,Y(l.v)+(l.below?13:-10),14,l.c||"var(--sun-d)","end"); }
  for(const l of g.vl||[]) s+=seg(X(l.v),py,X(l.v),py+ph,l.c||"var(--sun-d)",l.w||2,"5 5");
  for(const c of g.curves||[]){
    let run=[]; const flush=()=>{ if(run.length>1) s+=`<polyline points="${run.join(" ")}" style="fill:none;stroke:${c.c||"var(--acc)"};stroke-width:${c.w||3.5};stroke-linejoin:round;stroke-linecap:round${c.dash?";stroke-dasharray:8 7":""}"/>`; run=[]; };
    for(const [t,v] of c.d){ if(inY(v)&&t>=x0-1e-9&&t<=x1+1e-9) run.push(f(X(t))+","+f(Y(v))); else flush(); } flush();
  }
  for(const p of g.dots||[]) if(inY(p[1])) s+=`<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="6" style="fill:${p[2]||"var(--sun)"};stroke:#23211d;stroke-width:1.8"/>`+(p[3]?txt(p[3],Math.min(px+pw-20,Math.max(px+24,X(p[0]))),Y(p[1])+(Y(p[1])<py+24?18:-17),15):"");
  (g.key||[]).forEach(([t,c],i)=>{ const x=px+pw-4-(g.key.length-1-i)*110; s+=seg(x-100,T+23,x-84,T+23,c,4)+txt(t,x-78,T+23,14,"#35445f","start"); });
  return s;
};
SIZE.diffeq1Board=[300,300,20];

// 물통: kind "tank"(소금물) · "dish"(세균 접시) · "pond"(연못)
ART.diffeq1Tank=(w,d,h,o)=>{
  const k=o.kind||"tank", x=w/2, y=d/2, r=w/2-4, q=v=>v.toFixed(1), n=o.n||0; let s="";
  const spot=i=>{ const a=i*2.39996, rr=Math.sqrt((i+.5)/Math.max(n,1))*r*.82; return [x+Math.cos(a)*rr,y+Math.sin(a)*rr]; };
  if(k==="dish"){ s+=cyl(x,y,0,r,12,MAT.steel)+disc(x,y,12,r*.9,"#f6e7b8"); for(let i=0;i<n;i++){ const [a,b]=spot(i); s+=disc(a,b,12,3.6,"#55a66d",NOL); } return s; }
  const level=Math.max(0,Math.min(1,o.lv??.7)), hh=Math.max(3,h*level), c=Math.max(0,Math.min(1,o.salt||0));
  const water=k==="pond"?"#8cc4ec":`rgb(${Math.round(190+40*c)},${Math.round(225-95*c)},${Math.round(248-190*c)})`, side=k==="pond"?"#5c9fd1":`rgb(${Math.round(140+60*c)},${Math.round(190-90*c)},${Math.round(225-180*c)})`;
  s+=cyl(x,y,0,r,4,MAT.steel);
  s+=cyl(x,y,4,r*.93,hh,[water,side,side]);
  if(k==="pond") for(let i=0;i<n;i++){ const [a,b]=spot(i), [u,v]=P(a,b,hh+4); s+=`<path class="n" d="M${q(u-7)} ${q(v)}q6 -6 12 0q-6 6 -12 0M${q(u+4)} ${q(v)}l6 -4v8z" style="fill:${i%3?"#e8862e":"#d9534a"}"/>`; }
  const [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, top=b-h-8;
  s+=`<path d="M${q(a-rx)} ${q(top)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(top)}" style="fill:rgba(160,195,235,.14)"/><ellipse cx="${q(a)}" cy="${q(top)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none"/>`;
  return s;
};
SIZE.diffeq1Tank=[130,130,110];

// 컵: kind "cup"(커피) · "ice"(아이스크림 컵). temp에 따라 김이나 서리가 보여요.
ART.diffeq1Cup=(w,d,h,o)=>{
  const x=w/2, y=d/2, r=w*.36, t=o.temp??20, q=v=>v.toFixed(1), ice=o.kind==="ice", hh=h*.62;
  let s=cyl(x,y,0,w*.48,5,MAT.white);
  const [hx,hy]=P(x+r*.75,y-r*.75,hh*.55);
  if(!ice) s+=`<ellipse cx="${q(hx+9)}" cy="${q(hy)}" rx="17" ry="${q(hh*.28)}" style="fill:none;stroke:#cbd5e1;stroke-width:8"/>`;
  s+=cyl(x,y,5,r,hh,ice?["#ffd9e2","#f29ab0","#d9748e"]:MAT.white)+disc(x,y,hh+5,r*.82,ice?"#fff1d6":"#7a4a2b");
  if(ice){ const [a,b]=P(x,y,hh+20); s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r*.7)}" style="fill:#fff1d6"/>`; }
  const n=t>=60?3:t>=40?2:t>=28?1:0;
  for(let i=0;i<n;i++){ const [a,b]=P(x+(i-(n-1)/2)*16,y-(i-(n-1)/2)*16,hh+16); s+=`<path class="i" d="M${q(a)} ${q(b)}q-9 -10 0 -20t0 -20" style="fill:none;stroke:#9fb1c6;stroke-width:3.2"/>`; }
  if(t<=0){ for(const i of [-1,1]){ const [a,b]=P(x+i*22,y-i*22,hh+40); s+=`<path class="i" d="M${q(a-6)} ${q(b)}h12M${q(a)} ${q(b-6)}v12M${q(a-4)} ${q(b-4)}l8 8M${q(a+4)} ${q(b-4)}l-8 8" style="fill:none;stroke:#5c9fd1;stroke-width:2"/>`; } }
  return s;
};
SIZE.diffeq1Cup=[96,96,100];

/* ───────── 함께 쓰는 도우미 ───────── */
// 화면에서의 가로 sx, 세로 sy 자리에 부품을 놓아요
const put=(art,id,sx,sy,o={})=>part(art,id,sx/(2*C)+sy,sy-sx/(2*C),o);
const board=(gr,o={})=>{ const {sx=0,sy=0,W=580,H=380,id="bd"}=o, w=W/(2*C); return put("diffeq1Board",id,sx,sy,{w,d:w,h:Math.max(4,(H-w)/2),cw:W,ch:H,gr,tone:"ghost"}); };
const side=gr=>board(gr,{sx:110,W:500,H:350});
const only=(gr,o)=>({B:[board(gr,o)]});
const r2=v=>Math.round(v*100)/100, f1=v=>String(Math.round(v*10)/10), f2=v=>String(r2(v));
const fn=(f,a,b,n=64)=>seq(n+1,i=>{ const t=a+(b-a)*i/n; return [r2(t),r2(f(t))]; });
const field=(f,[x0,x1],[y0,y1],nx,ny)=>seq(nx,i=>seq(ny,j=>{ const t=x0+(i+.5)*(x1-x0)/nx, y=y0+(j+.5)*(y1-y0)/ny; return [r2(t),r2(y),r2(f(t,y))]; })).flat();
const lesson=o=>({...o,hud:S=>o.steps[S.step].hud(S)});
const say=t=>`<p>${t}</p>`;

/* ═════════ 1. 변화 규칙 ═════════ */
const ode=(()=>{
  const money=(m0,k)=>m0*1.1**k;
  const CAND=[["y = t² + 1",t=>t*t+1,t=>2*t],["y = 2t + 1",t=>2*t+1,()=>2],["y = t² − 3",t=>t*t-3,t=>2*t]];
  const EQ=[["y′ = 0.1y",0,0,"한 번 변한 것(y′)까지만 있고, y와 y′가 그대로 한 번씩만 나와요."],["y″ = −y",1,0,"y″가 있으니 2차예요. y가 그대로라서 선형이에요."],["y′ = y²",0,1,"y를 제곱했어요. 그래서 선형이 아니에요."],["y″ = −sin y",1,1,"y″가 있고, y가 sin 속에 들어가 선형이 아니에요."]];
  const SIT=[["수도꼭지","물통에 1분마다 3L씩 일정하게 들어와요.",0],["통장 이자","돈이 많을수록 이자도 많이 붙어요.",1],["식는 국","방보다 뜨거운 만큼 빨리 식어요.",2]];
  const RULE=["y′ = 3","y′ = 0.1y","y′ = −0.1(y − 20)"];
  return lesson({id:"ode-what",title:"변화 규칙이 곧 방정식이에요",sub:"지금 얼마나 빨리 변하는지를 식으로 적어요.",legend:EX,key:"미분방정식 시작값 초기값 해 선형 계",
    init:()=>({step:0,view:0,t:4,k:0,m0:100,C:0,cand:0,eq:0,deg:-1,lin:-1,sit:0,ans:-1}),
    enter:S=>{ S.k=0; S.deg=S.lin=S.ans=-1; },
    changed:(S,k)=>{ if(k==="eq") S.deg=S.lin=-1; if(k==="sit") S.ans=-1; },
    acts:{month:S=>{ if(S.k<5) S.k++; else S.k=0; }},
    goals:[["값의 식과 변화의 식 가르기",0],["규칙으로 한 달씩 계산하기",1],["시작값이 길을 정해요",3],["풀이를 넣어서 확인하기",4],["차수와 선형 가려 보기",5]],
    steps:[
      {n:"변화의 식",k:"직접 해보기",h:"양 대신 빠르기를 알려 줘요",
       b:`<p>물통에 물이 차요. “지금 몇 L”를 적을 수도 있고, “1분에 몇 L씩 느는지”를 적을 수도 있어요.</p>`,
       c:S=>ctl(picks("어떤 식을 볼까요?","view",["양의 식","빠르기의 식"],S.view)+range("시간","t",S.t,0,8,1,S.t+"분","0분","8분"))+say(S.view?`빠르기는 늘 <b>1분에 3L</b>예요. 이렇게 변화 빠르기를 정해 주는 식이 <b>미분방정식</b>이에요.`:`${S.t}분에는 10 + 3 × ${S.t} = <b>${10+3*S.t}L</b>예요. 이 식은 양을 바로 알려 줘요.`),
       r:`자연과 생활에서는 양보다 ‘어떻게 변하는지’를 먼저 알게 될 때가 많아요.`,
       hud:S=>[["시간",S.t+"분",0],[S.view?"늘어나는 빠르기":"물의 양",S.view?"1분에 3L":10+3*S.t+"L",1]],
       scene:S=>{ const k=put("diffeq1Tank","tk",-250,50,{lv:(10+3*S.t)/40,h:150}); return {B:[k,side({title:S.view?"y′ = 3":"y = 10 + 3t",xr:[0,8],yr:[0,40],xt:[0,2,4,6,8],yt:[0,10,20,30,40],xl:"시간(분)",yl:S.view?"물(L)  ·  기울기가 늘 3":"물(L)",curves:[{d:fn(t=>10+3*t,0,8)}],dots:[[S.t,10+3*S.t,"var(--sun)",10+3*S.t+"L"]]})],L:[under(k,"물통")]}; }},
      {n:"한 달씩",k:"직접 해보기",h:"규칙 한 줄로 통장을 굴려요",
       b:`<p>규칙: <b>한 달에 느는 돈 = 0.1 × 지금 돈</b>. 처음 100만 원에서 눌러 가며 계산해 보세요.</p>`,
       c:S=>{ const rows=seq(S.k,i=>i).slice(-3).map(i=>[`${i+1}달`,`${f1(money(100,i))} × 0.1 = ${f1(money(100,i)*.1)}`,f1(money(100,i+1))]); return ctl(act("month",S.k<5?"한 달 지나기":"처음부터"))+(S.k?table(["언제","느는 돈(만 원)","지금 돈"],rows):say("첫 달에는 100의 10%가 붙어요. 눌러 보세요.")); },
       r:`돈이 커지면 느는 돈도 커져요. 이자율 10%는 설명하기 쉽게 크게 잡은 값이에요.`,
       hud:S=>[["지난 달 수",S.k+"달",0],["지금 돈",f1(money(100,S.k))+"만 원",1]],
       scene:S=>{ const k=put("bucket","bk",-290,60,{n:Math.round(money(100,S.k)/20),max:10,h:130}), B=seq(S.k+1,i=>put("bar","m"+i,-130+i*88,i*10,{w:44,d:44,h:money(100,i),m:i===S.k?"sun":"acc",grow:1})); return {B:[k,...B],L:[under(k,"통장"),above(B[S.k],`${f1(money(100,S.k))}만 원`,{tone:"sun"})],V:[[0,0,230],[300,-100,0]]}; }},
      {n:"시작값",k:"직접 해보기",h:"규칙이 같아도 길은 달라요",
       b:`<p>같은 규칙 <b>M′ = 0.1M</b>(한 달에 10%)을 써요. 이번에는 처음 돈을 바꿔 보세요. M′는 M이 변하는 빠르기예요.</p>`,
       c:S=>ctl(range("처음 돈 (시작값)","m0",S.m0,50,150,10,S.m0+"만 원","50","150"))+say(`처음 빠르기는 0.1 × ${S.m0} = <b>${f1(.1*S.m0)}</b>만 원이에요. 시작이 다르면 내내 다른 길을 가요.`),
       r:`쉬지 않고 붙는다고 보면 매끈한 곡선이에요. 한 달씩 끊어 센 값보다 조금 커요.`,
       hud:S=>[["시작값",S.m0+"만 원",0],["10달 뒤",f1(S.m0*Math.E)+"만 원",1]],
       scene:S=>only({title:"M′ = 0.1M",xr:[0,10],yr:[0,450],xt:[0,2,4,6,8,10],yt:[0,100,200,300,400],xl:"시간(달)",yl:"돈(만 원)",curves:[...[50,100,150].map(m=>({d:fn(t=>m*Math.exp(.1*t),0,10),c:"#c2cddb",w:2.5,dash:1})),{d:fn(t=>S.m0*Math.exp(.1*t),0,10)}],dots:[[0,S.m0,"var(--sun)",String(S.m0)]]})},
      {n:"곡선 묶음",k:"직접 해보기",h:"점을 지나는 곡선 찾기",
       b:`<p><b>y′ = t</b>의 답은 y = t²÷2 + C예요. C가 다른 곡선이 잔뜩 있어요. 노란 점을 지나게 맞춰 보세요.</p>`,
       c:S=>ctl(range("C (시작값)","C",S.C,-2,6,.5,f1(S.C),"−2","6"))+say(`t = 2에서 y = 2 + ${S.C<0?`(${f1(S.C)})`:f1(S.C)} = <b>${f1(2+S.C)}</b>예요. ${S.C===3?"점 (2, 5)를 지나요. <b>맞았어요!</b>":2+S.C<5?"점보다 아래예요. C를 키워요.":"점보다 위예요. C를 줄여요."}`),
       r:`식 하나에는 답이 여러 개예요. 지나는 점 하나를 정하면 곡선 하나가 골라져요.`,
       hud:S=>[["목표 점","(2, 5)",0],["곡선의 값",f1(2+S.C),1]],
       scene:S=>only({title:"y′ = t",xr:[0,4],yr:[-2,14],xt:[0,1,2,3,4],yt:[0,4,8,12],xl:"t",yl:"y",curves:[...[-2,0,2,4,6].map(c=>({d:fn(t=>t*t/2+c,0,4),c:"#c2cddb",w:2})),{d:fn(t=>t*t/2+S.C,0,4),c:S.C===3?"#3b8152":"var(--acc)"}],dots:[[0,S.C,"var(--acc)","C"],[2,5,"var(--sun)","(2, 5)"]]})},
      {n:"넣어 보기",k:"직접 해보기",h:"이 곡선이 답일까요?",
       b:`<p>규칙은 <b>y′ = 2t</b>예요. 후보 곡선의 기울기가 2t와 같으면 답이에요. 기울기 구하기(미분)는 calc 앱에서 다뤄요.</p>`,
       c:S=>{ const [,,df]=CAND[S.cand], ok=S.cand!==1; return ctl(picks("후보 곡선","cand",CAND.map(c=>c[0]),S.cand))+table(["t","곡선 기울기","규칙 2t"],[0,1,2].map(t=>[t,df(t),2*t]))+say(ok?"어느 t에서나 같아요. <b>답이 맞아요.</b>":"t = 1에서만 우연히 같아요. <b>답이 아니에요.</b>"); },
       hud:S=>[["규칙","y′ = 2t",0],["판정",S.cand===1?"답이 아니에요":"답이에요",1]],
       scene:S=>{ const [name,f,df]=CAND[S.cand]; return only({title:name,xr:[0,3],yr:[-4,12],xt:[0,1,2,3],yt:[-4,0,4,8,12],xl:"t",yl:"y  ·  빨간 선은 규칙 2t",field:[0.5,1,1.5,2,2.5].map(t=>[t,r2(f(t)),2*t,1]),curves:[{d:fn(f,0,3),c:S.cand===1?"var(--sun-d)":"var(--acc)"}]}); }},
      {n:"차수·선형",k:"직접 해보기",h:"식의 모양에 이름 붙이기",
       b:`<p>가장 여러 번 변한 것이 y′면 <b>1차</b>, y″면 <b>2차</b>예요(교과서는 1계, 2계). y와 y′가 제곱·sin 없이 따로 있으면 <b>선형</b>이에요.</p>`,
       c:S=>{ const e=EQ[S.eq], done=S.deg===e[1]&&S.lin===e[2]; return ctl(picks("식","eq",EQ.map(x=>x[0]),S.eq)+picks("차수","deg",["1차","2차"],S.deg)+picks("모양","lin",["선형","선형 아님"],S.lin))+say(S.deg<0||S.lin<0?"두 가지를 모두 골라 보세요.":done?`<b>맞아요.</b> ${e[3]}`:S.deg!==e[1]?"′가 몇 개 붙었는지 다시 세어 보세요.":"y가 제곱되거나 sin 속에 있는지 보세요."); },
       hud:S=>{ const e=EQ[S.eq]; return [["고른 식",e[0],0],["분류",S.deg===e[1]&&S.lin===e[2]?"맞았어요":"고르는 중",1]]; },
       scene:S=>{ const e=EQ[S.eq]; return {B:EQ.map((x,i)=>board({lines:[{t:x[0],s:i===S.eq?30:24}]},{id:"eq"+i,sx:(i%2?1:-1)*140,sy:i<2?-75:75,W:250,H:120})),L:[{id:"pick",x:((S.eq%2?1:-1)*140)/(2*C)+(S.eq<2?-75:75),y:(S.eq<2?-75:75)-((S.eq%2?1:-1)*140)/(2*C),z:0,dy:-36,text:S.deg===e[1]&&S.lin===e[2]?"맞아요":"이 식",tone:S.deg===e[1]&&S.lin===e[2]?"ok":"sun"}]}; }},
      {n:"상황 잇기",k:"직접 해보기",h:"상황에 맞는 규칙을 골라요",
       b:`<p>미분방정식은 말로 된 규칙을 식으로 옮긴 거예요. 상황을 읽고 알맞은 식을 고르세요.</p>`,
       c:S=>ctl(picks("상황","sit",SIT.map(x=>x[0]),S.sit))+say(SIT[S.sit][1])+ctl(picks("알맞은 규칙","ans",RULE,S.ans))+say(S.ans<0?"‘빠르기가 무엇에 달렸나’를 살펴요.":S.ans===SIT[S.sit][2]?"<b>맞아요.</b> "+["빠르기가 늘 같아요.","빠르기가 지금 양에 비례해요.","빠르기가 온도 차이에 비례해요."][S.ans]:"아니에요. 빠르기가 무엇에 따라 커지는지 다시 보세요."),
       hud:S=>[["상황",SIT[S.sit][0],0],["고른 규칙",S.ans<0?"–":S.ans===SIT[S.sit][2]?"맞아요":"다시",1]],
       scene:S=>{ const a=[()=>put("diffeq1Tank","tk",-240,40,{lv:.5}),()=>put("bucket","bk",-240,40,{n:6,max:10,h:120}),()=>put("diffeq1Cup","cup",-240,40,{temp:80})][S.sit](), ok=S.ans===SIT[S.sit][2]; return {B:[a,board({title:"규칙",lines:[{t:S.ans<0?"y′ = ?":RULE[S.ans],s:34,c:S.ans<0?"#5b6c8a":ok?"#3b8152":"var(--bad)"}]},{sx:110,W:400,H:200})],L:[under(a,SIT[S.sit][0])]}; }}
    ]});
})();

/* ═════════ 2. 기울기 장 ═════════ */
const slope=(()=>{
  const F=(t,y)=>t-y, XR=[0,4], YR=[-1,4], base={xr:XR,yr:YR,xt:[0,1,2,3,4],yt:[-1,0,1,2,3,4],xl:"t",yl:"y"};
  const PT=[[0,1],[1,1],[2,0],[0,2]], VAL=[-2,-1,0,1,2];
  const walk=k=>{ const d=[[0,2]]; for(let i=0;i<k;i++){ const [t,y]=d[i]; d.push([t+.5,y+.5*(t-y)]); } return d; };
  const EQ=[["y′ = t − y",F,"t가 클수록 올라가고, y가 클수록 내려가요."],["y′ = y",(t,y)=>y,"y = 0에서는 평평하고, 위는 오르막, 아래는 내리막이에요."],["y′ = t ÷ 2",t=>t/2,"같은 t에서는 높이가 달라도 화살표가 똑같아요."],["y′ = 1 − y",(t,y)=>1-y,"y = 1에서 평평하고, 위아래에서 1 쪽으로 향해요."]];
  const MAP=[["y′ = t − 2",t=>t-2],["y′ = y − 1",(t,y)=>y-1],["y′ = 1 − y",(t,y)=>1-y]], ORD=[1,2,0];
  const two=(kind,y0)=>t=>1+(y0-1)*Math.exp(kind?t:-t);
  return lesson({id:"slope-field",title:"기울기 장: 식 하나로 그리는 지도",sub:"점마다 갈 방향을 적으면 곡선의 길이 보여요.",legend:SIM,key:"slope field 방향장 등경사선",
    init:()=>({step:0,pt:0,pick:-1,got:[0,0,0,0],n:6,k:0,eq:0,m:0,kind:0,a:25,b:0,map:0,guess:-1}),
    enter:S=>{ S.pick=S.guess=-1; S.got=[0,0,0,0]; S.k=0; },
    changed:(S,k)=>{ if(k==="pt") S.pick=-1; if(k==="pick"&&S.pick>=0&&VAL[S.pick]===F(...PT[S.pt])) S.got=S.got.map((v,i)=>i===S.pt?1:v); if(k==="map") S.guess=-1; },
    acts:{walk:S=>{ S.k=S.k<8?S.k+1:0; }},
    goals:[["점 하나의 기울기 구하기",0],["화살표를 따라 곡선 그리기",2],["같은 기울기를 잇는 선",4],["모이는 길과 갈라지는 길",5],["지도 보고 식 맞히기",6]],
    steps:[
      {n:"점 찍기",k:"직접 해보기",h:"점마다 기울기를 적어요",
       b:`<p>규칙 <b>y′ = t − y</b>는 “이 점을 지나면 이만큼 기울어”라고 말해요. 점을 고르고 t − y를 계산하세요.</p>`,
       c:S=>{ const [t,y]=PT[S.pt], v=t-y; return ctl(picks("점 (t, y)","pt",PT.map(p=>`(${p[0]}, ${p[1]})`),S.pt)+picks("기울기","pick",VAL.map(String),S.pick))+say(S.pick<0?"t에서 y를 빼면 돼요.":VAL[S.pick]===v?`<b>맞아요.</b> ${t} − ${y} = ${v}. 점에 화살표가 생겼어요.`:"다시 계산해 보세요. 앞의 수가 t, 뒤의 수가 y예요."); },
       r:`기울기 1은 오른쪽으로 1 갈 때 위로 1 올라간다는 뜻이에요.`,
       hud:S=>[["찾은 화살표",S.got.reduce((a,b)=>a+b)+" / 4",1]],
       scene:S=>only({...base,title:"y′ = t − y",field:PT.flatMap(([t,y],i)=>S.got[i]?[[t,y,t-y,1]]:[]),dots:PT.map(([t,y],i)=>[t,y,i===S.pt?"var(--sun)":"#cbd5e1",i===S.pt?`(${t}, ${y})`:""])})},
      {n:"화살표 격자",k:"직접 해보기",h:"점을 빽빽하게 채워 봐요",
       b:`<p>여러 점의 기울기를 짧은 화살표로 그린 지도가 <b>기울기 장</b>이에요. 칸 수를 늘려 보세요.</p>`,
       c:S=>ctl(range("가로세로 칸 수","n",S.n,3,12,1,S.n+"칸","성기게","빽빽하게"))+say(S.n<6?"화살표가 적으면 길이 잘 안 보여요.":"흐름이 보여요. 오른쪽 아래는 오르막, 왼쪽 위는 내리막이에요."),
       r:`식을 풀지 않아도 그릴 수 있어요. 점의 값을 식에 넣기만 하면 돼요.`,
       hud:S=>[["화살표 수",S.n*S.n+"개",1]],
       scene:S=>only({...base,title:"y′ = t − y",field:field(F,XR,YR,S.n,S.n)})},
      {n:"따라가기",k:"직접 해보기",h:"화살표를 따라 걸어요",
       b:`<p>(0, 2)에서 출발해요. 그 점의 기울기 방향으로 t를 <b>0.5씩</b> 걸으면 곡선이 생겨요.</p>`,
       c:S=>{ const d=walk(S.k), p=d[Math.max(0,S.k-1)], m=F(...p); return ctl(act("walk",S.k<8?"한 걸음 걷기":"처음부터"))+say(S.k?`기울기 ${f2(p[0])} − ${f2(p[1])} = ${f2(m)}<br>새 y = ${f2(p[1])} + 0.5 × (${f2(m)}) = <b>${f2(d[S.k][1])}</b>`:"첫 기울기는 0 − 2 = −2예요."); },
       r:`걸음이 작을수록 진짜 곡선에 가까워져요. 이 걷기는 2장에서 자세히 다뤄요.`,
       hud:S=>{ const [t,y]=walk(S.k)[S.k]; return [["지금 t",f1(t),0],["지금 y",f2(y),1]]; },
       scene:S=>only({...base,title:"y′ = t − y",key:S.k===8?[["내 걸음","var(--acc)"],["진짜 곡선","var(--sun-d)"]]:[],field:field(F,XR,YR,8,8),curves:[...(S.k===8?[{d:fn(t=>t-1+3*Math.exp(-t),0,4),c:"var(--sun-d)",dash:1}]:[]),{d:walk(S.k)}],dots:[[...walk(S.k)[S.k],"var(--sun)"]]})},
      {n:"식 바꾸기",k:"직접 해보기",h:"식이 바뀌면 지도도 바뀌어요",
       b:`<p>네 가지 식의 지도를 비교해 보세요. 어디가 평평한지, 어디가 오르막인지 살펴요.</p>`,
       c:S=>ctl(picks("식 고르기","eq",EQ.map(e=>e[0]),S.eq))+say(EQ[S.eq][2]),
       r:`평평한 곳은 y′ = 0인 곳이에요. 그곳부터 찾으면 지도가 빨리 읽혀요.`,
       hud:S=>[["지금 식",EQ[S.eq][0],1]],
       scene:S=>only({...base,title:EQ[S.eq][0],field:field(EQ[S.eq][1],XR,YR,9,9)})},
      {n:"같은 기울기",k:"직접 해보기",h:"기울기가 같은 곳을 이어요",
       b:`<p>t − y가 같은 값인 점들은 한 직선에 모여요. 이런 선을 <b>등경사선</b>이라고 해요.</p>`,
       c:S=>ctl(range("고를 기울기","m",S.m,-2,2,1,String(S.m),"−2","2"))+say(`t − y = ${S.m}인 선은 <b>y = ${S.m===0?"t":S.m>0?`t − ${S.m}`:`t + ${-S.m}`}</b>예요. 이 선 위의 빨간 화살표는 모두 같은 방향이에요.`),
       r:`등산 지도의 같은 높이 선과 비슷해요. 여기서는 높이 대신 기울기가 같아요.`,
       hud:S=>[["선 위의 기울기",String(S.m),1]],
       scene:S=>only({...base,title:"y′ = t − y",field:[...field(F,XR,YR,8,8),...[0,.5,1,1.5,2,2.5,3,3.5,4].filter(t=>t-S.m>=-1&&t-S.m<=4).map(t=>[t,t-S.m,S.m,1])],curves:[{d:fn(t=>t-S.m,0,4),c:"var(--sun-d)",w:2,dash:1}]})},
      {n:"두 출발점",k:"직접 해보기",h:"모이는 길, 갈라지는 길",
       b:`<p>두 출발점의 곡선을 비교해요. 식을 바꾸면 두 길 사이가 어떻게 될까요?</p>`,
       c:S=>{ const d0=Math.abs(S.a-S.b)/10, d=d0*Math.exp(S.kind?3:-3); return ctl(picks("식","kind",["y′ = 1 − y","y′ = y − 1"],S.kind)+range("파란 출발","a",S.a,0,30,1,f1(S.a/10),"0","3")+range("주황 출발","b",S.b,0,30,1,f1(S.b/10),"0","3"))+say(!d0?"출발이 같으면 길도 똑같아요. 겹쳐 보여요.":`처음 차이 ${f1(d0)}가 t = 3에서 <b>${d<10?f2(d):f1(d)}</b>${S.kind?"로 벌어졌어요.":"로 좁아졌어요."}`); },
       hud:S=>[["식",S.kind?"y′ = y − 1":"y′ = 1 − y",0],["두 길 사이",S.kind?"갈라져요":"모여요",1]],
       scene:S=>only({...base,title:S.kind?"y′ = y − 1":"y′ = 1 − y",key:[["파란 출발","var(--acc)"],["주황 출발","var(--sun-d)"]],field:field((t,y)=>S.kind?y-1:1-y,XR,YR,8,8),curves:[{d:fn(two(S.kind,S.a/10),0,4,120)},{d:fn(two(S.kind,S.b/10),0,4,120),c:"var(--sun-d)",dash:1}],dots:[[0,S.a/10,"var(--acc)"],[0,S.b/10,"var(--sun)"]]})},
      {n:"식 맞히기",k:"직접 해보기",h:"지도만 보고 식을 찾아요",
       b:`<p>세 지도의 식이 숨었어요. 평평한 곳이 어디인지, 그 위아래가 어느 쪽을 향하는지 보고 짝지으세요.</p>`,
       c:S=>ctl(picks("지도","map",["지도 1","지도 2","지도 3"],S.map)+picks("어떤 식일까요?","guess",MAP.map(m=>m[0]),S.guess))+say(S.guess<0?"가로로 평평한지, 세로로 평평한지 먼저 봐요.":S.guess===ORD[S.map]?"<b>맞아요.</b> "+["t = 2에서 세로로 평평해요.","y = 1에서 평평하고 위아래로 멀어져요.","y = 1에서 평평하고 1 쪽으로 모여요."][ORD[S.map]]:"아니에요. 고른 식이 0이 되는 곳이 지도에서 평평한지 보세요."),
       hud:S=>[["지도",`${S.map+1}번`,0],["판정",S.guess<0?"–":S.guess===ORD[S.map]?"맞아요":"다시",1]],
       scene:S=>only({...base,title:S.guess===ORD[S.map]?MAP[ORD[S.map]][0]:`지도 ${S.map+1}: y′ = ?`,field:field(MAP[ORD[S.map]][1],XR,[-1,3],7,7),yr:[-1,3],yt:[-1,0,1,2,3]})}
    ]});
})();

/* ═════════ 3. 늘고 줄기 ═════════ */
const growth=(()=>{
  const LN2=Math.LN2, germ=(r,k)=>100*(1+r/100)**k;
  const dish=(n,sx=-260)=>put("diffeq1Tank","dish",sx,40,{kind:"dish",n:Math.min(120,Math.round(n/10)),w:170,d:170,h:14});
  const gb=(r,o)=>({title:`N′ = ${f2(r)}N`,xr:[0,8],yr:[0,1200],xt:[0,2,4,6,8],yt:[0,200,400,600,800,1000,1200],xl:"시간",yl:"세균 수",...o});
  return lesson({id:"growth-decay",title:"늘고 줄기: 크기에 비례하는 변화",sub:"많을수록 빨리 늘고, 많을수록 빨리 줄어요.",legend:EX,key:"지수 성장 감소 반감기 배가 시간 로그 ln",
    init:()=>({step:0,N:200,r:50,k:0,rc:20,rd:20,t:1,half:0,s:2,g:4}),
    enter:S=>{ S.k=0; S.half=0; },
    changed:(S,k)=>{ if(k==="r") S.k=0; },
    acts:{hour:S=>{ S.k=S.k<5?S.k+1:0; },half:S=>{ S.half=S.half<4?S.half+1:0; }},
    goals:[["빠르기가 크기에 비례함을 보기",0],["두 배가 되는 시간",3],["반으로 줄어드는 시간",4],["부호로 늘기와 줄기 가르기",5],["로그로 시간 거꾸로 구하기",6]],
    steps:[
      {n:"비례",k:"직접 해보기",h:"많을수록 더 빨리 늘어요",
       b:`<p>세균은 저마다 갈라져 늘어요. 그래서 <b>늘어나는 빠르기 = 0.2 × 지금 수</b>(시간당)라고 해 봐요.</p>`,
       c:S=>ctl(range("지금 세균 수","N",S.N,100,1000,100,S.N+"마리","100","1000"))+say(`0.2 × ${S.N} = 1시간에 <b>${num(.2*S.N)}마리</b>씩 늘어나는 빠르기예요.`),
       r:`수가 2배면 빠르기도 2배예요. 이런 관계를 ‘비례’라고 해요. 그림의 점 하나는 10마리예요.`,
       hud:S=>[["세균 수",S.N+"마리",0],["빠르기",`시간당 ${num(.2*S.N)}`,1]],
       scene:S=>{ const a=dish(S.N,-220), b=put("bar","v",130,40,{h:.2*S.N,m:"sun",grow:1}); return {B:[a,b],L:[under(a,`세균 ${S.N}마리`),under(b,"늘어나는 빠르기"),above(b,`${num(.2*S.N)}`,{tone:"sun"})],V:[[60,-80,240]]}; }},
      {n:"시간마다",k:"직접 해보기",h:"한 시간씩 직접 계산해요",
       b:`<p>100마리에서 시작해요. 한 시간마다 <b>지금 수 × 비율</b>만큼 더해 주세요.</p>`,
       c:S=>{ const rows=seq(S.k,i=>i).slice(-3).map(i=>[`${i+1}시간`,`${num(germ(S.r,i))} × ${S.r/100}`,num(germ(S.r,i+1))]); return ctl(range("한 시간 비율","r",S.r,10,100,10,S.r+"%","10%","100%")+act("hour",S.k<5?"1시간 지나기":"처음부터"))+(S.k?table(["언제","더하는 수","지금"],rows):say(`첫 더하기는 100 × ${S.r/100} = ${S.r}마리예요.`)); },
       hud:S=>[["시간",S.k+"시간",0],["세균 수",num(germ(S.r,S.k))+"마리",1]],
       scene:S=>{ const a=dish(germ(S.r,S.k)); return {B:[a,side({title:"한 시간씩 센 값",xr:[0,5],yr:[0,3400],xt:[0,1,2,3,4,5],yt:[0,800,1600,2400,3200],xl:"시간",yl:"세균 수",curves:[{d:seq(S.k+1,i=>[i,germ(S.r,i)])}],dots:seq(S.k+1,i=>[i,germ(S.r,i),i===S.k?"var(--sun)":"var(--acc-l)",i===S.k?num(germ(S.r,i)):""])})],L:[under(a,"배양 접시")]}; }},
      {n:"지수 곡선",k:"직접 해보기",h:"쉬지 않고 늘면 곡선이 돼요",
       b:`<p>아주 잘게 나눠 계속 늘면 <b>N = 100·e<sup>rt</sup></b> 모양의 <b>지수 곡선</b>이 돼요. e 이야기는 calc 앱에 있어요.</p>`,
       c:S=>ctl(range("비율 r (시간당)","rc",S.rc,5,30,5,f2(S.rc/100),"느리게","빠르게"))+say(`4시간 뒤 ${num(100*Math.exp(S.rc/25))}마리, 8시간 뒤 <b>${num(100*Math.exp(S.rc*.08))}마리</b>예요.`),
       r:`화살표는 위로 갈수록 가팔라요. 수가 많은 곳일수록 빠르게 늘기 때문이에요.`,
       hud:S=>[["비율",f2(S.rc/100),0],["8시간 뒤",num(100*Math.exp(S.rc*.08))+"마리",1]],
       scene:S=>{ const r=S.rc/100; return only(gb(r,{field:field((t,y)=>r*y,[0,8],[0,1200],9,8),curves:[{d:fn(t=>100*Math.exp(r*t),0,8,100)}],dots:[[0,100,"var(--sun)","100"]]})); }},
      {n:"두 배 시간",k:"직접 해보기",h:"두 배가 될 때까지 걸리는 시간",
       b:`<p>비율이 0.2일 때 100마리가 200마리가 되는 때를 시간 막대로 찾아보세요. 그다음 400마리도요.</p>`,
       c:S=>{ const t=S.t/2, N=100*Math.exp(.2*t); return ctl(range("시간","t",S.t,0,16,1,f1(t)+"시간","0","8"))+say(`지금 <b>${num(N)}마리</b>예요. ${S.t===7?"약 200마리! 두 배가 됐어요.":S.t===14?"약 400마리! 또 비슷한 시간이 걸렸어요.":"두 배 시간은 0.693 ÷ 0.2 = 약 3.5시간이에요."}`); },
       r:`두 배 시간은 0.693 ÷ 비율이에요. 처음 수가 몇이든 같아요.`,
       hud:S=>[["두 배 시간","약 3.5시간",0],["세균 수",num(100*Math.exp(.1*S.t))+"마리",1]],
       scene:S=>only(gb(.2,{yr:[0,500],yt:[0,100,200,300,400,500],hl:[{v:200,t:"두 배 200"},{v:400,t:"네 배 400"}],vl:[{v:3.47},{v:6.93}],curves:[{d:fn(t=>100*Math.exp(.2*t),0,8)}],dots:[[S.t/2,100*Math.exp(.1*S.t),"var(--sun)",num(100*Math.exp(.1*S.t))]]}))},
      {n:"반감기",k:"직접 해보기",h:"반으로 줄 때까지도 늘 같아요",
       b:`<p>어떤 방사성 물질 100g이 <b>5일마다 절반</b>이 된다고 해 봐요. 이 5일이 <b>반감기</b>예요.</p>`,
       c:S=>{ const m=100/2**S.half; return ctl(act("half",S.half<4?"5일 지나기":"처음부터"))+say(S.half?`${f2(m*2)} ÷ 2 = <b>${f2(m)}g</b>이 남았어요. 처음의 1/${2**S.half}이에요.`:"15일 뒤에는 몇 g일지 먼저 짐작해 보세요.")+say("식으로는 M′ = −(0.693 ÷ 5)M = 약 −0.139M이에요."); },
       r:`원자 하나가 언제 바뀔지는 몰라요. 아주 많이 모이면 이렇게 고르게 줄어요.`,
       hud:S=>[["지난 날",S.half*5+"일",0],["남은 양",f2(100/2**S.half)+"g",1]],
       scene:S=>{ const k=put("drawers","box",-260,40,{r:4,c:4,w:110,d:60,h:110,m:"steel"}); return {B:[k,side({title:"M′ = −0.139M",xr:[0,20],yr:[0,100],xt:[0,5,10,15,20],yt:[0,25,50,75,100],xl:"날짜(일)",yl:"남은 양(g)",curves:[{d:fn(t=>100*.5**(t/5),0,20),c:"#c2cddb",dash:1},{d:fn(t=>100*.5**(t/5),0,S.half*5)}],dots:seq(S.half+1,i=>[i*5,100/2**i,i===S.half?"var(--sun)":"var(--acc-l)",i===S.half?f2(100/2**i)+"g":""])})],L:[under(k,"방사성 시료 보관함")]}; }},
      {n:"부호",k:"직접 해보기",h:"비율의 부호가 방향을 정해요",
       b:`<p><b>N′ = rN</b>에서 r을 골라요. 통장 이자, 세균, 몸에서 빠지는 약은 r이 +일까요 −일까요?</p>`,
       c:S=>{ const r=(S.s)/10; return ctl(range("비율 r","s",S.s,-5,5,1,(r>0?"+":"")+f1(r),"줄기","늘기"))+say(r>0?"r이 <b>+</b>면 늘어요. 통장 이자와 자라는 세균이 여기예요.":r<0?"r이 <b>−</b>면 줄어요. 방사성 물질, 몸에서 빠지는 약이 여기예요.":"r이 0이면 빠르기가 0이라 <b>그대로</b>예요."); },
       r:`줄 때도 0에 가까워질수록 천천히 줄어요. 남은 양이 적기 때문이에요.`,
       hud:S=>[["r",(S.s>0?"+":"")+f1(S.s/10),0],["모양",S.s>0?"늘어요":S.s<0?"줄어요":"그대로",1]],
       scene:S=>{ const r=S.s/10; return only({title:`N′ = ${r<0?"−":""}${f1(Math.abs(r))}N`,xr:[0,6],yr:[0,500],xt:[0,1,2,3,4,5,6],yt:[0,100,200,300,400,500],xl:"시간",yl:"N",field:field((t,y)=>r*y,[0,6],[0,500],9,8),curves:[{d:fn(t=>100*Math.exp(r*t),0,6,120),c:r<0?"var(--bad)":"var(--acc)"}],dots:[[0,100,"var(--sun)","100"]]}); }},
      {n:"거꾸로",k:"직접 해보기",h:"몇 시간 뒤에 그 수가 될까요?",
       b:`<p>이번엔 거꾸로예요. e를 몇 제곱해야 그 수가 되는지 알려 주는 것이 <b>ln</b>(자연로그)이에요.</p>`,
       c:S=>{ const N=100*2**S.g; return ctl(range("목표 세균 수","g",S.g,1,5,1,num(N)+"마리","200","3,200"))+say(`100·e<sup>0.2t</sup> = ${num(N)}<br>t = ln(${2**S.g}) ÷ 0.2 = <b>약 ${f1(Math.log(2**S.g)/.2)}시간</b>`); },
       r:`목표를 2배씩 올려도 시간은 약 3.5시간씩만 늘어요.`,
       hud:S=>[["목표",num(100*2**S.g)+"마리",0],["걸리는 시간","약 "+f1(S.g*LN2/.2)+"시간",1]],
       scene:S=>{ const N=100*2**S.g, t=S.g*LN2/.2; return only({title:"N = 100·e^(0.2t)",xr:[0,18],yr:[0,3600],xt:[0,3,6,9,12,15,18],yt:[0,800,1600,2400,3200],xl:"시간",yl:"세균 수",hl:[{v:N,t:num(N),below:S.g===5}],vl:[{v:r2(t)}],curves:[{d:fn(x=>100*Math.exp(.2*x),0,18,90)}],dots:[[r2(t),N,"var(--sun)",f1(t)+"시간"]]}); }}
    ]});
})();

/* ═════════ 4. 식는 커피 ═════════ */
const cool=(()=>{
  const T=(t,T0=80,R=20)=>R+(T0-R)*Math.exp(-.1*t), eul=(k)=>20+60*.9**k;
  const cup=(temp,sx=-260,o={})=>put("diffeq1Cup",o.id||"cup",sx,50,{temp:Math.round(temp),...o});
  const cg=o=>({xr:[0,30],yr:[0,100],xt:[0,5,10,15,20,25,30],yt:[0,20,40,60,80,100],xl:"시간(분)",yl:"온도(℃)",...o});
  const OBJ=[["뜨거운 커피",80,"cup"],["아이스크림",-10,"ice"],["실온의 물",20,"cup"]];
  return lesson({id:"newton-cooling",title:"식는 커피: 차이에 비례하는 변화",sub:"방과 차이가 클수록 빨리 식어요.",legend:EX,key:"뉴턴 냉각 법칙 온도 차이",
    init:()=>({step:0,T:80,t:5,room:20,start:80,k:0,win:0,w:10,obj:0,ans:-1}),
    enter:S=>{ S.k=0; S.ans=-1; },
    changed:(S,k)=>{ if(k==="obj") S.ans=-1; },
    acts:{min:S=>{ S.k=S.k<5?S.k+1:0; }},
    goals:[["온도 차이가 빠르기를 정해요",0],["방 온도와 시작 온도 바꾸기",2],["몇 분 뒤 온도 계산하기",3],["빨리 식다가 천천히",4],["데워지는 것에도 같은 규칙",6]],
    steps:[
      {n:"차이",k:"직접 해보기",h:"방보다 뜨거운 만큼 식어요",
       b:`<p>방은 20℃예요. <b>식는 빠르기 = 0.1 × (컵 − 방)</b>(1분당)이라고 해 봐요.</p>`,
       c:S=>ctl(range("컵 온도","T",S.T,20,90,5,S.T+"℃","20℃","90℃"))+say(S.T===20?"방과 같으면 차이가 0이라 <b>더 식지 않아요.</b>":`0.1 × (${S.T} − 20) = 1분에 <b>${f1(.1*(S.T-20))}℃</b>씩 식는 빠르기예요.`),
       r:`이 관계를 ‘뉴턴의 냉각 법칙’이라고 해요. 잘 맞는 것은 조건이 단순할 때예요.`,
       hud:S=>[["온도 차이",(S.T-20)+"℃",0],["식는 빠르기",`분당 ${f1(.1*(S.T-20))}℃`,1]],
       scene:S=>{ const a=cup(S.T,-180), b=put("bar","v",150,50,{h:Math.max(3,(S.T-20)*2),m:"sun",grow:1}); return {B:[a,b],L:[under(a,`커피 ${S.T}℃`),under(b,"방과의 차이"),above(b,`${S.T-20}℃`,{tone:"sun"})],V:[[60,-80,200]]}; }},
      {n:"온도 읽기",k:"직접 해보기",h:"차이가 줄어드는 모습",
       b:`<p>80℃ 커피를 20℃ 방에 뒀어요. 시간을 옮기며 온도와 <b>남은 차이</b>를 읽어 보세요.</p>`,
       c:S=>ctl(range("지난 시간","t",S.t,0,30,1,S.t+"분","0분","30분"))+say(`${S.t}분에는 약 <b>${f1(T(S.t))}℃</b>, 방과 차이는 ${f1(T(S.t)-20)}℃예요. 이 차이는 약 7분마다 반이 돼요.`),
       r:`온도는 20℃로 가까워질 뿐, 이 식에서는 20℃ 아래로 내려가지 않아요.`,
       hud:S=>[["커피","약 "+f1(T(S.t))+"℃",1],["차이","약 "+f1(T(S.t)-20)+"℃",0]],
       scene:S=>{ const a=cup(T(S.t)); return {B:[a,side(cg({title:"T′ = −0.1(T − 20)",hl:[{v:20,t:"방 20℃",below:1}],vl:[{v:S.t,c:"#8a99ad",w:1.5}],curves:[{d:fn(t=>T(t),0,30)}],dots:[[S.t,T(S.t),"var(--sun)",f1(T(S.t))+"℃"]]}))],L:[under(a,"커피")]}; }},
      {n:"방과 시작",k:"직접 해보기",h:"어디로 가는지는 방이 정해요",
       b:`<p>방 온도와 처음 온도를 바꿔 보세요. 화살표 지도와 곡선이 함께 움직여요.</p>`,
       c:S=>ctl(range("방 온도","room",S.room,0,35,5,S.room+"℃","0℃","35℃")+range("처음 온도","start",S.start,40,95,5,S.start+"℃","40℃","95℃"))+say(`처음 빠르기는 분당 ${f1(.1*(S.start-S.room))}℃ 식기예요. 곡선은 <b>${S.room}℃</b>를 향해 가요.`),
       r:`T′ = −0.1(T − 방)에서 − 부호는 ‘방 쪽으로 되돌아간다’는 뜻이에요.`,
       hud:S=>[["목적지",S.room+"℃",0],["10분 뒤","약 "+f1(T(10,S.start,S.room))+"℃",1]],
       scene:S=>{ const a=cup(S.start); return {B:[a,side(cg({title:`T′ = −0.1(T − ${S.room})`,field:field((t,y)=>-.1*(y-S.room),[0,30],[0,100],9,8),hl:[{v:S.room,t:`방 ${S.room}℃`}],curves:[{d:fn(t=>T(t,S.start,S.room),0,30)}],dots:[[0,S.start,"var(--sun)",S.start+"℃"]]}))],L:[under(a,"처음 커피")]}; }},
      {n:"1분씩",k:"직접 해보기",h:"몇 분 뒤 몇 도일까요?",
       b:`<p>80℃에서 1분씩 계산해요. 새 온도 = 지금 온도 − 0.1 × (지금 − 20)이에요.</p>`,
       c:S=>{ const rows=seq(S.k,i=>i).slice(-3).map(i=>[`${i+1}분`,`${f1(eul(i))} − ${f1((eul(i)-20)*.1)}`,f1(eul(i+1))+"℃"]); return ctl(act("min",S.k<5?"1분 지나기":"처음부터"))+(S.k?table(["언제","계산","온도"],rows):say("첫 1분에는 0.1 × 60 = 6℃ 식어요.")); },
       r:`1분씩 끊은 값은 매끈한 곡선보다 조금 낮아요. 5분에 약 1℃ 차이예요.`,
       hud:S=>[["시간",S.k+"분",0],["온도",f1(eul(S.k))+"℃",1]],
       scene:S=>{ const a=cup(eul(S.k),-280), B=seq(S.k+1,i=>put("bar","m"+i,-130+i*88,50+i*10,{w:44,d:44,h:eul(i)*2,m:i===S.k?"sun":"acc",grow:1})); return {B:[a,...B],L:[under(a,"커피"),above(B[S.k],f1(eul(S.k))+"℃",{tone:"sun"})],V:[[0,0,200],[300,-100,0]]}; }},
      {n:"빠름·느림",k:"직접 해보기",h:"처음 5분과 나중 5분",
       b:`<p>같은 5분이라도 언제냐에 따라 식는 양이 달라요. 구간을 골라 그래프에서 읽어 보세요.</p>`,
       c:S=>{ const a=S.win*10; return ctl(picks("어느 5분?","win",["0~5분","10~15분","20~25분"],S.win))+say(`${f1(T(a))}℃에서 ${f1(T(a+5))}℃로, <b>약 ${f1(T(a)-T(a+5))}℃</b> 식었어요. ${["차이가 커서 가장 빨라요.","차이가 줄어 느려졌어요.","거의 방 온도라 아주 천천히예요."][S.win]}`); },
       r:`그래프가 가파른 곳이 빠르게 변하는 곳, 누운 곳이 천천히 변하는 곳이에요.`,
       hud:S=>[["5분 동안 식은 양","약 "+f1(T(S.win*10)-T(S.win*10+5))+"℃",1]],
       scene:S=>{ const a=S.win*10; return only(cg({title:"T = 20 + 60·e^(−0.1t)",hl:[{v:20,t:"방 20℃",below:1}],vl:[{v:a},{v:a+5}],curves:[{d:fn(t=>T(t),0,30),c:"#c2cddb"},{d:fn(t=>T(t),a,a+5),c:"var(--bad)",w:6}],dots:[[a,T(a),"var(--sun)",f1(T(a))+"℃"],[a+5,T(a+5),"var(--sun)"]]})); }},
      {n:"두 방",k:"직접 해보기",h:"따뜻한 방과 찬 방",
       b:`<p>똑같은 80℃ 커피 두 잔이에요. 하나는 <b>5℃</b> 방, 하나는 <b>30℃</b> 방에 둬요.</p>`,
       c:S=>ctl(range("지난 시간","w",S.w,0,30,1,S.w+"분","0분","30분"))+say(S.w?`찬 방 ${f1(T(S.w,80,5))}℃, 따뜻한 방 ${f1(T(S.w,80,30))}℃예요. 찬 방은 차이가 커서 <b>더 빨리</b> 식어요.`:"처음에는 둘 다 80℃예요. 빠르기는 분당 7.5℃와 5℃로 벌써 달라요."),
       hud:S=>[["찬 방 컵","약 "+f1(T(S.w,80,5))+"℃",0],["따뜻한 방 컵","약 "+f1(T(S.w,80,30))+"℃",1]],
       scene:S=>{ const a=cup(T(S.w,80,5),-310,{id:"cup",w:82,d:82}), b=cup(T(S.w,80,30),-200,{id:"cup2",w:82,d:82}); return {B:[{...a},b,board(cg({key:[["찬 방","var(--acc)"],["따뜻한 방","var(--bad)"]],vl:[{v:S.w,c:"#8a99ad",w:1.5}],curves:[{d:fn(t=>T(t,80,5),0,30)},{d:fn(t=>T(t,80,30),0,30),c:"var(--bad)"}],dots:[[S.w,T(S.w,80,5),"var(--acc)"],[S.w,T(S.w,80,30),"var(--bad)"]]}),{sx:120,W:480,H:340})],L:[under(a,"찬 방"),above(b,"따뜻한 방")]}; }},
      {n:"데워지기",k:"직접 해보기",h:"차가운 것은 거꾸로 데워져요",
       b:`<p>20℃ 방에 놓아요. 같은 식 <b>T′ = −0.1(T − 20)</b>로 온도가 어느 쪽으로 갈지 골라 보세요.</p>`,
       c:S=>{ const [,t0]=OBJ[S.obj], right=t0>20?1:t0<20?0:2, m=-.1*(t0-20); return ctl(picks("무엇을 놓을까요?","obj",OBJ.map(o=>o[0]),S.obj)+picks("온도는?","ans",["올라가요","내려가요","그대로"],S.ans))+say(S.ans<0?`지금 ${t0}℃예요. T − 20의 부호를 보세요.`:S.ans===right?`<b>맞아요.</b> T′ = ${m>0?"+":""}${f1(m)}예요.`:`다시요. −0.1 × (${t0} − 20)을 계산해 보세요.`); },
       r:`진짜 아이스크림은 녹는 동안 온도가 한동안 거의 안 올라요. 그때는 이 식이 안 맞아요.`,
       hud:S=>[["처음 온도",OBJ[S.obj][1]+"℃",0],["10분 뒤",S.ans<0?"?":"약 "+f1(T(10,OBJ[S.obj][1]))+"℃",1]],
       scene:S=>{ const [name,t0,kind]=OBJ[S.obj], a=cup(t0,-260,{kind}); return {B:[a,side(cg({title:"방 20℃",yr:[-20,100],yt:[-20,0,20,40,60,80,100],hl:[{v:20,t:"방 20℃"}],field:field((t,y)=>-.1*(y-20),[0,30],[-20,100],9,8),curves:S.ans<0?[]:[{d:fn(t=>T(t,t0),0,30),c:t0<20?"var(--acc)":"var(--bad)"}],dots:[[0,t0,"var(--sun)",t0+"℃"]]}))],L:[under(a,name)]}; }}
    ]});
})();

/* ═════════ 5. 소금물 탱크 ═════════ */
const mix=(()=>{
  const sm=(t,q=5,V=100,c=20)=>c*V*(1-Math.exp(-q*t/V)), two=k=>{ let s=0; for(let i=0;i<k;i++) s+=2*(100-.05*s); return s; };
  const tank=(S,sx=-260,o={})=>put("diffeq1Tank","tk",sx,50,{salt:Math.min(1,S/3000),w:150,d:150,h:120,lv:.75,...o});
  const MAPQ=[["소금",0],["물의 양",1],["나가는 물",2],["맹물 넣기",3]], BODY=["약의 양","퍼지는 부피","거르는 속도","복용 중단"];
  const CASE=[["욕조","1분에 12L를 틀고, 마개로 9L씩 빠져요. 물의 양 W는?",["W′ = 12 − 9","W′ = 12 + 9","W′ = 12 − 9W"],"들어오는 12에서 나가는 9를 빼요."],["오염된 호수","물 1000톤인 호수에 맑은 물이 하루 20톤 들고, 섞인 물이 20톤 나가요. 오염 물질 M은?",["M′ = −0.02M","M′ = −20M","M′ = 20 − M"],"20톤은 전체의 0.02예요. 그만큼이 함께 나가요."]];
  return lesson({id:"mixing-tank",title:"소금물 탱크: 들어오고 나가는 양",sub:"변화는 들어오는 양에서 나가는 양을 뺀 거예요.",legend:EX,key:"혼합 문제 유입 유출 농도 평형",
    init:()=>({step:0,S:500,q:5,t:10,k:0,g:1000,v:1,mp:0,mb:-1,cs:0,ca:-1}),
    enter:S=>{ S.k=0; S.mb=S.ca=-1; },
    changed:(S,k)=>{ if(k==="mp") S.mb=-1; if(k==="cs") S.ca=-1; },
    acts:{two:S=>{ S.k=S.k<5?S.k+1:0; }},
    goals:[["들어온 양에서 나간 양 빼기",0],["2분씩 소금 계산하기",2],["마지막 농도 예측하기",3],["탱크 크기와 느림",4],["같은 틀로 식 세우기",6]],
    steps:[
      {n:"들고 남",k:"직접 해보기",h:"변화 = 들어옴 − 나감",
       b:`<p>물 100L 탱크에 1L당 20g 소금물이 분당 5L 들어오고, 잘 섞인 물이 5L씩 나가요.</p>`,
       c:S=>{ const out=.05*S.S; return ctl(range("지금 탱크 속 소금","S",S.S,0,3000,250,num(S.S)+"g","0g","3,000g"))+say(`들어옴 5 × 20 = 100g, 나감 5 × ${f1(S.S/100)} = ${f1(out)}g. 1분 빠르기는 <b>${out<100?"+":""}${f1(100-out)}g</b>이에요.`); },
       r:`나가는 소금은 지금 농도에 달렸어요. 그래서 식에 소금의 양 S가 들어가요: S′ = 100 − 0.05S`,
       hud:S=>[["농도",`1L에 ${f1(S.S/100)}g`,0],["소금 빠르기",`${.05*S.S<100?"+":""}${f1(100-.05*S.S)}g/분`,1]],
       scene:S=>{ const k=tank(S.S,0), a=put("bar","in",-230,50,{w:50,d:50,h:100,m:"green"}), b=put("bar","out",230,50,{w:50,d:50,h:Math.max(3,.05*S.S),m:"sun",grow:1}); return {B:[a,k,b],L:[under(a,"들어옴 100g"),under(k,`소금 ${num(S.S)}g`),under(b,`나감 ${f1(.05*S.S)}g`)],V:[[0,0,220]]}; }},
      {n:"유량",k:"직접 해보기",h:"물을 빨리 넣으면 빨리 변해요",
       b:`<p>처음엔 맹물이에요. 들어오고 나가는 양(<b>유량</b>)을 똑같이 바꾸고 시간을 옮겨 보세요.</p>`,
       c:S=>ctl(range("유량","q",S.q,1,10,1,`분당 ${S.q}L`,"1L","10L")+range("시간","t",S.t,0,60,2,S.t+"분","0분","60분"))+say(`${S.t}분에 소금은 약 <b>${num(sm(S.t,S.q))}g</b>이에요. 유량을 바꿔도 향하는 곳은 2,000g이에요.`),
       r:`빨리 흘리면 2,000g에 더 빨리 다가가요. 목적지는 들어오는 물의 농도가 정해요.`,
       hud:S=>[["시간",S.t+"분",0],["소금","약 "+num(sm(S.t,S.q))+"g",1]],
       scene:S=>{ const k=tank(sm(S.t,S.q)); return {B:[k,side({title:`S′ = ${S.q*20} − ${f2(S.q/100)}S`,xr:[0,60],yr:[0,2400],xt:[0,15,30,45,60],yt:[0,500,1000,1500,2000],xl:"시간(분)",yl:"소금(g)",hl:[{v:2000,t:"2,000g"}],curves:[{d:fn(t=>sm(t,S.q),0,60)}],dots:[[S.t,sm(S.t,S.q),"var(--sun)",num(sm(S.t,S.q))+"g"]]})],L:[under(k,"탱크")]}; }},
      {n:"2분씩",k:"직접 해보기",h:"소금을 한 단계씩 계산해요",
       b:`<p>맹물에서 시작해 2분씩 가요. <b>새 S = S + 2 × (100 − 0.05S)</b>예요.</p>`,
       c:S=>{ const rows=seq(S.k,i=>i).slice(-3).map(i=>[`${2*i+2}분`,`${f1(two(i))} + 2×${f1(100-.05*two(i))}`,f1(two(i+1))+"g"]); return ctl(act("two",S.k<5?"2분 지나기":"처음부터"))+(S.k?table(["언제","계산","소금"],rows):say("첫 2분에는 2 × (100 − 0) = 200g이 늘어요.")); },
       r:`소금이 많아질수록 나가는 양도 늘어서, 늘어나는 폭이 점점 작아져요.`,
       hud:S=>[["시간",S.k*2+"분",0],["소금",f1(two(S.k))+"g",1]],
       scene:S=>{ const k=tank(two(S.k),-280), B=seq(S.k+1,i=>put("bar","m"+i,-130+i*88,50+i*10,{w:44,d:44,h:Math.max(3,two(i)*.2),m:i===S.k?"sun":"acc",grow:1})); return {B:[k,...B],L:[under(k,"탱크"),above(B[S.k],f1(two(S.k))+"g",{tone:"sun"})],V:[[0,0,200],[300,-100,0]]}; }},
      {n:"끝 예측",k:"직접 해보기",h:"오래 두면 어디에 멈출까요?",
       b:`<p>이번엔 1L당 <b>30g</b> 소금물이 분당 5L 들어와요. 탱크는 100L예요. 마지막 소금 양을 맞혀 보세요.</p>`,
       c:S=>{ const net=150-.05*S.g; return ctl(range("내 예측","g",S.g,0,4000,500,num(S.g)+"g","0g","4,000g"))+say(`그때의 빠르기는 150 − 0.05 × ${num(S.g)} = <b>${net>0?"+":""}${f1(net)}</b>예요. ${net>0?"아직 늘어나니 더 커야 해요.":net<0?"줄어드니 너무 커요.":"0이에요! 여기서 멈춰요. 농도는 들어오는 물과 같은 30g/L예요."}`); },
       r:`빠르기가 0인 값을 <b>평형</b>이라고 해요. 식을 풀지 않아도 S′ = 0으로 찾아요.`,
       hud:S=>[["예측",num(S.g)+"g",0],["빠르기",`${150-.05*S.g>0?"+":""}${f1(150-.05*S.g)}g/분`,1]],
       scene:S=>only({title:"S′ = 150 − 0.05S",xr:[0,60],yr:[0,4200],xt:[0,15,30,45,60],yt:[0,1000,2000,3000,4000],xl:"시간(분)",yl:"소금(g)",field:field((t,y)=>150-.05*y,[0,60],[0,4200],9,9),hl:[{v:S.g,t:"내 예측",c:S.g===3000?"#3b8152":"var(--sun-d)"}],curves:S.g===3000?[{d:fn(t=>sm(t,5,100,30),0,60)}]:[]})},
      {n:"탱크 크기",k:"직접 해보기",h:"큰 탱크는 천천히 변해요",
       b:`<p>유량 5L, 들어오는 농도 20g/L는 같고 탱크 크기만 달라요. 모두 맹물에서 출발해요.</p>`,
       c:S=>{ const V=[50,100,200][S.v]; return ctl(picks("탱크 크기","v",["50L","100L","200L"],S.v))+say(`농도가 절반인 10g/L까지 <b>약 ${f1(Math.LN2*V/5)}분</b> 걸려요. 크기가 2배면 시간도 2배예요.`); },
       r:`큰 호수가 천천히 더러워지고, 천천히 깨끗해지는 것도 같은 까닭이에요.`,
       hud:S=>[["탱크",[50,100,200][S.v]+"L",0],["절반까지","약 "+f1(Math.LN2*[50,100,200][S.v]/5)+"분",1]],
       scene:S=>{ const V=[50,100,200][S.v], k=tank(1000,-260,{w:[110,140,170][S.v],d:[110,140,170][S.v]}); return {B:[k,side({title:`${V}L 탱크`,xr:[0,60],yr:[0,24],xt:[0,15,30,45,60],yt:[0,5,10,15,20],xl:"시간(분)",yl:"농도(g/L)",hl:[{v:10,t:"절반"}],curves:[50,100,200].map(v=>({d:fn(t=>sm(t,5,v)/v,0,60),c:v===V?"var(--acc)":"#c2cddb",w:v===V?4:2})),dots:[[r2(Math.LN2*V/5),10,"var(--sun)"]]})],L:[under(k,`${V}L`)]}; }},
      {n:"몸속 약",k:"직접 해보기",h:"몸에서 약이 빠지는 모양",
       b:`<p>맹물만 넣을 때의 S′ = −0.05S는 몸에서 약이 빠지는 모양과 닮았어요.</p>`,
       c:S=>ctl(picks("탱크에서","mp",MAPQ.map(m=>m[0]),S.mp)+picks("몸에서는","mb",BODY,S.mb))+say(S.mb<0?"짝을 골라 보세요.":S.mb===MAPQ[S.mp][1]?"<b>맞아요.</b> 같은 틀이에요.":"아니에요. 하는 일을 비교해요."),
       r:`실제 약은 더 복잡해요. 복용은 의사·약사의 안내를 따라요.`,
       hud:S=>[["탱크",MAPQ[S.mp][0],0],["몸",S.mb<0?"?":S.mb===MAPQ[S.mp][1]?"맞아요":"다시",1]],
       scene:S=>{ const k=tank(2000,-300), p=put("person","man",-160,60,{w:70,d:70,h:110,m:"violet"}); return {B:[k,p,board({title:"S′ = −0.05S",xr:[0,60],yr:[0,2400],xt:[0,15,30,45,60],yt:[0,500,1000,1500,2000],xl:"시간",yl:"남은 양",curves:[{d:fn(t=>2000*Math.exp(-.05*t),0,60)}]},{sx:150,W:440,H:330})],L:[under(k,"탱크"),above(p,"몸")]}; }},
      {n:"식 세우기",k:"직접 해보기",h:"욕조와 호수에도 써 봐요",
       b:`<p>틀은 늘 <b>변화 = 들어옴 − 나감</b>이에요. 상황을 읽고 식을 골라 보세요.</p>`,
       c:S=>{ const c=CASE[S.cs]; return ctl(picks("상황","cs",CASE.map(x=>x[0]),S.cs))+say(c[1])+ctl(picks("알맞은 식","ca",c[2],S.ca))+say(S.ca<0?"들어오는 것과 나가는 것을 따로 적어 봐요.":S.ca===0?"<b>맞아요.</b> "+c[3]:"아니에요. 단위와 ‘나가는 양’이 무엇에 달렸는지 보세요."); },
       hud:S=>[["상황",CASE[S.cs][0],0],["식",S.ca<0?"?":CASE[S.cs][2][S.ca],1]],
       scene:S=>{ const k=S.cs?tank(0,-200,{kind:"pond",w:220,d:220,h:40,n:0}):tank(0,-200,{salt:0,w:170,d:120,h:60}); return {B:[k,board({title:"변화 = 들어옴 − 나감",lines:[{t:S.ca<0?"?":CASE[S.cs][2][S.ca],s:30,c:S.ca<0?"#5b6c8a":S.ca===0?"#3b8152":"var(--bad)"}]},{sx:150,W:380,H:200})],L:[under(k,CASE[S.cs][0])]}; }}
    ]});
})();

/* ═════════ 6. 로지스틱 ═════════ */
const logi=(()=>{
  const rate=(N,K=1000)=>.5*N*(1-N/K), lg=(t,N0=50,K=1000)=>K/(1+(K/N0-1)*Math.exp(-.5*t));
  const pond=(N,sx=-260,o={})=>put("diffeq1Tank","pond",sx,50,{kind:"pond",n:Math.round(N/40),w:180,d:180,h:30,lv:.8,...o});
  const base={xr:[0,20],xt:[0,5,10,15,20],xl:"시간(년)",yl:"물고기 수"};
  // 해마다 H마리를 잡을 때: 1/20년씩 끊어 계산해요
  const harvest=memo(H=>{ let N=800, gone=0; const d=[[0,N]]; for(let i=1;i<=2000;i++){ const f=x=>rate(Math.max(0,x))-H, a=f(N); N=Math.max(0,N+.05*f(N+.025*a)); if(!N&&!gone) gone=i/20; if(i%10===0) d.push([i/20,r2(N)]); } return {d,end:N,gone}; });
  return lesson({id:"logistic",title:"한계가 있는 인구: 로지스틱",sub:"자리와 먹이가 한정되면 늘기가 점점 느려져요.",legend:SIM,key:"logistic 수용 한계 환경 수용력 수확",
    init:()=>({step:0,N:200,pick:0,t:4,K:10,m:2,s:4,H:60}),
    goals:[["붐빌수록 느려지는 까닭",0],["식에 수를 넣어 계산하기",1],["수용 한계 K 바꾸기",3],["가장 빠르게 느는 지점",4],["얼마나 잡아도 되는지",6]],
    steps:[
      {n:"자리 부족",k:"직접 해보기",h:"붐빌수록 새끼가 덜 늘어요",
       b:`<p>연못이 버틸 수 있는 물고기는 1,000마리예요. 한 마리당 늘어나는 비율이 <b>남은 자리</b>만큼 줄어요.</p>`,
       c:S=>ctl(range("지금 물고기 수","N",S.N,0,1000,100,num(S.N)+"마리","0","1,000"))+say(`남은 자리는 ${100-S.N/10}%예요. 한 마리당 비율은 0.5 × ${f1(1-S.N/1000)} = <b>${f2(.5*(1-S.N/1000))}</b>이에요.`),
       r:`이 1,000처럼 환경이 버티는 크기를 <b>수용 한계</b> K라고 해요. 그림의 한 마리는 40마리예요.`,
       hud:S=>[["남은 자리",(100-S.N/10)+"%",0],["한 마리당 비율",f2(.5*(1-S.N/1000)),1]],
       scene:S=>{ const a=pond(S.N,-170,{w:240,d:240}), b=put("bar","v",170,50,{h:Math.max(3,(1-S.N/1000)*180),m:"green",grow:1}); return {B:[a,b],L:[under(a,`물고기 ${num(S.N)}마리`),under(b,"남은 자리")],V:[[0,0,200]]}; }},
      {n:"식 대입",k:"직접 해보기",h:"식 한 줄에 수를 넣어요",
       b:`<p>빠르기는 <b>N′ = 0.5 × N × (1 − N/1000)</b>이에요. 수를 골라 차례로 계산해 보세요.</p>`,
       c:S=>{ const N=[100,500,900,1000][S.pick]; return ctl(picks("N","pick",["100","500","900","1000"],S.pick))+say(`0.5 × ${N} × (1 − ${N/1000})<br>= ${.5*N} × ${f1(1-N/1000)} = <b>${f1(rate(N))}</b>마리/년`)+say(["수가 적어서 느는 양도 적어요.","넷 중 가장 빨리 늘어요.","많지만 자리가 없어 느려요. 100일 때와 같아요.","자리가 꽉 차서 더 늘지 않아요."][S.pick]); },
       hud:S=>[["N",num([100,500,900,1000][S.pick])+"마리",0],["빠르기",`${f1(rate([100,500,900,1000][S.pick]))}/년`,1]],
       scene:S=>{ const N=[100,500,900,1000][S.pick], a=pond(N), B=[100,500,900,1000].map((v,i)=>put("bar","g"+i,-40+i*105,50+i*8,{w:46,d:46,h:Math.max(3,rate(v)),m:i===S.pick?"sun":"acc",grow:1})); return {B:[a,...B],L:[under(a,`${num(N)}마리`),...B.map((b,i)=>under(b,String([100,500,900,1000][i]))),above(B[S.pick],f1(rate(N))+"/년",{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"S자 곡선",k:"직접 해보기",h:"처음엔 지수, 나중엔 멈춤",
       b:`<p>50마리에서 시작해요. 점선은 한계가 없을 때의 지수 곡선이에요. 시간을 옮겨 비교해 보세요.</p>`,
       c:S=>ctl(range("시간","t",S.t,0,20,1,S.t+"년","0년","20년"))+say(`로지스틱은 약 <b>${num(lg(S.t))}마리</b>, 지수는 약 ${num(50*Math.exp(.5*S.t))}마리예요. ${S.t<=2?"아직은 거의 같이 가요.":S.t<10?"자리가 모자라 뒤처지기 시작해요.":"1,000 근처에서 멈춰요."}`),
       r:`S자를 닮은 이 곡선을 <b>로지스틱 곡선</b>이라고 해요.`,
       hud:S=>[["로지스틱",num(lg(S.t))+"마리",1],["한계가 없다면",num(50*Math.exp(.5*S.t))+"마리",0]],
       scene:S=>only({...base,title:"N′ = 0.5N(1 − N/1000)",yr:[0,1400],yt:[0,200,400,600,800,1000,1200],hl:[{v:1000,t:"K = 1,000",below:1}],vl:[{v:S.t,c:"#8a99ad",w:1.5}],curves:[{d:fn(t=>50*Math.exp(.5*t),0,20,200),c:"var(--sun-d)",dash:1},{d:fn(t=>lg(t),0,20)}],dots:[[S.t,lg(S.t),"var(--sun)",num(lg(S.t))]]})},
      {n:"한계 K",k:"직접 해보기",h:"연못이 커지면 어떻게 될까요?",
       b:`<p>수용 한계 <b>K</b>를 바꿔 보세요. 화살표와 곡선이 새 한계를 향해 움직여요.</p>`,
       c:S=>{ const K=S.K*100; return ctl(range("수용 한계 K","K",S.K,4,20,2,num(K)+"마리","400","2,000"))+say(`곡선은 <b>${num(K)}마리</b>에 다가가요. 선 위쪽 화살표는 아래로, 아래쪽은 위로 향해요.`); },
       r:`먹이를 더 주거나 연못을 넓히면 K가 커진다고 볼 수 있어요.`,
       hud:S=>[["K",num(S.K*100)+"마리",0],["20년 뒤","약 "+num(lg(20,50,S.K*100))+"마리",1]],
       scene:S=>{ const K=S.K*100, a=pond(K,-280,{w:100+S.K*5,d:100+S.K*5,n:Math.round(K/100)}); return {B:[a,side({...base,title:`K = ${num(K)}`,yr:[0,2400],yt:[0,500,1000,1500,2000],field:field((t,y)=>rate(y,K),[0,20],[0,2400],9,9),hl:[{v:K,t:"K"}],curves:[{d:fn(t=>lg(t,50,K),0,20)}]})],L:[under(a,"연못")]}; }},
      {n:"가장 빠름",k:"직접 해보기",h:"언제 가장 빨리 늘까요?",
       b:`<p>가로가 물고기 수, 세로가 늘어나는 빠르기예요. 막대를 움직여 <b>꼭대기</b>를 찾아보세요.</p>`,
       c:S=>{ const N=S.m*50; return ctl(range("물고기 수","m",S.m,0,20,1,num(N)+"마리","0","1,000"))+say(`빠르기는 <b>${f1(rate(N))}</b>마리/년이에요. ${N===500?"꼭대기예요! K의 절반에서 가장 빨라요.":N<500?"더 늘리면 빨라져요.":"이제는 늘릴수록 느려져요."}`); },
       r:`S자 곡선에서 가장 가파른 곳이 바로 K의 절반을 지날 때예요.`,
       hud:S=>[["N",num(S.m*50)+"마리",0],["빠르기",`${f1(rate(S.m*50))}/년`,1]],
       scene:S=>{ const N=S.m*50; return only({title:"늘어나는 빠르기",xr:[0,1000],yr:[0,150],xt:[0,250,500,750,1000],yt:[0,25,50,75,100,125,150],xl:"물고기 수",yl:"마리/년",vl:N===500?[{v:500,c:"#3b8152"}]:[],curves:[{d:fn(n=>rate(n),0,1000)}],dots:[[N,rate(N),"var(--sun)",f1(rate(N))]]}); }},
      {n:"넘치게",k:"직접 해보기",h:"한계보다 많이 넣으면요?",
       b:`<p>K는 1,000이에요. 처음 물고기를 1,000마리보다 많게도 해 보세요.</p>`,
       c:S=>{ const N=S.s*100; return ctl(range("처음 물고기 수","s",S.s,1,20,1,num(N)+"마리","100","2,000"))+say(`처음 빠르기는 <b>${rate(N)>0?"+":""}${f1(rate(N))}</b>마리/년이에요. ${N>1000?"(1 − N/K)가 음수라 줄어들어요.":N<1000?"늘어서 1,000에 다가가요.":"딱 1,000이면 그대로예요."}`); },
       r:`위에서 와도 아래에서 와도 1,000으로 모여요. 2,000 안팎까지의 이 모형 이야기예요.`,
       hud:S=>[["시작",num(S.s*100)+"마리",0],["방향",S.s>10?"줄어요":S.s<10?"늘어요":"그대로",1]],
       scene:S=>only({...base,title:"K = 1,000",yr:[0,2200],yt:[0,500,1000,1500,2000],field:field((t,y)=>rate(y),[0,20],[0,2200],9,9),hl:[{v:1000,t:"K"}],curves:[{d:fn(t=>lg(t,S.s*100),0,20),c:S.s>10?"var(--bad)":"var(--acc)"}],dots:[[0,S.s*100,"var(--sun)",num(S.s*100)]]})},
      {n:"수확",k:"직접 해보기",h:"해마다 몇 마리를 잡을까요?",
       b:`<p>양식장에 800마리가 있어요. 해마다 H마리를 고르게 잡으면 <b>N′ = 0.5N(1 − N/1000) − H</b>예요.</p>`,
       c:S=>{ const a=harvest(S.H); return ctl(range("해마다 잡는 수 H","H",S.H,0,160,5,S.H+"마리","0","160"))+say(S.H<125?`약 <b>${num(a.end)}마리</b>에서 버텨요. 잡는 만큼 다시 늘어요.`:S.H===125?"딱 125는 벼랑 끝이에요. 조금만 더 줄면 되살아나지 못해요.":`가장 빨리 늘어도 125마리예요. 약 <b>${Math.round(a.gone)}년</b> 뒤 바닥나요.`); },
       r:`진짜 바다와 양식장은 해마다 들쭉날쭉해서, 최댓값보다 여유 있게 잡아요.`,
       hud:S=>[["해마다 잡는 수",S.H+"마리",0],["100년 뒤",num(harvest(S.H).end)+"마리",1]],
       scene:S=>{ const a=harvest(S.H), k=pond(a.end,-280); return {B:[k,side({title:`H = ${S.H}`,xr:[0,100],xt:[0,25,50,75,100],yr:[0,1000],yt:[0,250,500,750,1000],xl:"시간(년)",yl:"물고기 수",hl:[{v:500,t:"K의 절반"}],curves:[{d:a.d,c:S.H>125?"var(--bad)":"var(--acc)"}]})],L:[under(k,"100년 뒤 양식장")]}; }}
    ]});
})();

return [ode,slope,growth,cool,mix,logi];
})();
