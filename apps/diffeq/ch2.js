"use strict";
/* ═════════ 2장 풀어 보기와 수치로 풀기 ═════════
   다섯 레슨이 같은 문제(y′ = y, y(0) = 1)를 다시 써서 방법끼리 견줘요. */

// 그래프 판: 화면을 마주 보는 판이에요. bw×bh 크기, xr·yr 범위, curves·dots·marks는 그래프 좌표예요.
ART.diffeq2Board=(w,d,h,o)=>{
  const W=o.bw, H=o.bh, L=-W/2, T=-H/2, [x0,x1]=o.xr, [y0,y1]=o.yr, f=v=>v.toFixed(1);
  const X=u=>L+40+(u-x0)/(x1-x0)*(W-58), Y=v=>T+H-30-(v-y0)/(y1-y0)*(H-48), inside=(u,v)=>u>=x0-.15*(x1-x0)&&u<=x1+1e-9&&v>=y0-1e-9&&v<=y1+1e-9;
  const ln=(a,b,c,e,col,wd,dash)=>`<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(e)}" style="stroke:${col};stroke-width:${wd};stroke-linecap:round${dash?";stroke-dasharray:6 6":""}"/>`;
  const tx=(a,b,t,col="#5a6578",sz=13,anchor="middle")=>`<text x="${f(a)}" y="${f(b)}" style="fill:${col};font-size:${sz}px;font-weight:700;text-anchor:${anchor};stroke:none">${esc(t)}</text>`;
  let s=`<rect x="${f(L+9)}" y="${f(T+9)}" width="${W}" height="${H}" rx="12" style="fill:#93a3b6"/><rect x="${f(L)}" y="${f(T)}" width="${W}" height="${H}" rx="12" style="fill:#fdfefe;stroke:var(--outline);stroke-width:1.6"/>`;
  for(const u of o.xt||[]) s+=ln(X(u),Y(y0),X(u),Y(y1),"#e3e9f1",1)+tx(X(u),Y(y0)+15,String(u));
  for(const v of o.yt||[]) s+=ln(X(x0),Y(v),X(x1),Y(v),"#e3e9f1",1)+tx(X(x0)-7,Y(v),String(v),"#5a6578",13,"end");
  s+=ln(X(x0),Y(Math.max(y0,Math.min(y1,0))),X(x1),Y(Math.max(y0,Math.min(y1,0))),"#8a99ad",1.6)+ln(X(x0),Y(y0),X(x0),Y(y1),"#8a99ad",1.6);
  for(const [u,v,k] of o.field||[]){ const a=X(u), b=Y(v), dx=(W-58)/(x1-x0), dy=-k*(H-48)/(y1-y0), n=Math.hypot(dx,dy), r=9; s+=ln(a-dx/n*r,b-dy/n*r,a+dx/n*r,b+dy/n*r,"#a9b6c8",2); }
  for(const c of o.curves||[]) for(let i=1;i<c.v.length;i++){ const [a,b]=c.v[i-1], [u,v]=c.v[i]; if(inside(a,b)&&inside(u,v)) s+=ln(X(a),Y(b),X(u),Y(v),c.c,c.w||3,c.dash); }
  for(const q of o.dots||[]) if(inside(...q.at)) s+=`<circle cx="${f(X(q.at[0]))}" cy="${f(Y(q.at[1]))}" r="${q.r||5}" style="fill:${q.c};stroke:#fff;stroke-width:1.5"/>`;
  for(const m of o.marks||[]) s+=tx(X(m.at[0])+(m.dx||0),Y(m.at[1])+(m.dy||0),m.t,m.c,m.sz||14);
  if(o.keys) s+=`<rect x="${f(L+46)}" y="${f(T+11)}" width="${f(Math.max(...o.keys.map(k=>textW(k[0],13,700)))+42)}" height="${o.keys.length*19+4}" rx="6" style="fill:#fdfefe;opacity:.92"/>`;
  (o.keys||[]).forEach(([t,c],i)=>{ s+=ln(L+52,T+22+i*19,L+72,T+22+i*19,c,4)+tx(L+79,T+22+i*19,t,"#35445f",13,"start"); });
  return s;
};
SIZE.diffeq2Board=[2,2,2];
// 식 조각 타일: 앞면에 글자 하나
ART.diffeq2Tile=(w,d,h,o)=>{ const m=mat(o,"white"), light=o.m==="sun"||!o.m||o.m==="white"; return cube(0,0,0,w,d,h,m)+onT(6,6,w-12,d-12,h,"rgba(255,255,255,.22)")+word(o.text,"F",w/2,d,h/2,o.fs||24,light?"#1c2940":"#fff"); };
SIZE.diffeq2Tile=[80,44,64];

const [SEPARATE,EULERM,STEPERR,MIDPOINT,RK4M]=(()=>{
  const BLUE="#2867b8", ORANGE="#d9820f", GREEN="#2f8a4c", RED="#c0442f", GRAY="#8a99ad", PURPLE="#7a45b8";
  const f2=v=>v.toFixed(2), f3=v=>v.toFixed(3), f4=v=>v.toFixed(4);
  const tidy=v=>String(+v.toFixed(5));
  const err=v=>v>=.01?f3(v):v>=.00001?v.toFixed(5):v.toExponential(1);
  const F=(x,y)=>y, E=Math.E;
  const STEP={
    euler:(f,x,y,h)=>y+h*f(x,y),
    heun:(f,x,y,h)=>{ const a=f(x,y), b=f(x+h,y+h*a); return y+h*(a+b)/2; },
    mid:(f,x,y,h)=>y+h*f(x+h/2,y+h/2*f(x,y)),
    rk4:(f,x,y,h)=>{ const a=f(x,y), b=f(x+h/2,y+h/2*a), c=f(x+h/2,y+h/2*b), e=f(x+h,y+h*c); return y+h*(a+2*b+2*c+e)/6; }
  };
  const path=(how,h,n,f=F,y=1)=>{ const out=[[0,y]]; for(let i=0;i<n;i++){ y=STEP[how](f,i*h,y,h); out.push([(i+1)*h,y]); } return out; };
  const end=(how,n,f=F)=>path(how,1/n,n,f)[n][1];
  // 목표 오차에 드는 가장 적은 걸음 수 (y′ = y는 걸음이 늘수록 오차가 줄어서 이분 탐색해요)
  const need=memo((how,t)=>{ let lo=0, hi=1; while(E-end(how,hi)>t){ lo=hi; hi*=2; } while(hi-lo>1){ const m=(lo+hi)>>1; E-end(how,m)>t?lo=m:hi=m; } return hi; });
  const curve=(g,a,b,n=60)=>seq(n+1,i=>{ const u=a+(b-a)*i/n; return [u,g(u)]; });
  const exact=(b=2)=>({v:curve(Math.exp,0,b),c:GRAY,w:3});
  const field=(f,xs,ys)=>xs.flatMap(u=>ys.map(v=>[u,v,f(u,v)]));
  // 화면 좌표 (sx,sy)를 3차원 점으로
  const at=(sx,sy)=>({x:sx/(2*C),y:-sx/(2*C),z:-sy});
  const corners=(sx,sy,w,h)=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>{ const q=at(sx+i*(w/2+10),sy+j*(h/2+10)); return [q.x,q.y,q.z]; });
  const board=(o,{sx=0,sy=-110,id="bd"}={})=>{ const bw=o.bw||470, bh=o.bh||330, q=at(sx,sy); return {b:{...part("diffeq2Board",id,0,0,{...o,bw,bh}),x:q.x-1,y:q.y-1,z:q.z},V:corners(sx,sy,bw,bh)}; };
  const graph=(o,pos)=>{ const g=board(o,pos); return {B:[g.b],L:[],V:g.V}; };
  const XY={xr:[0,2],yr:[0,8],xt:[0,.5,1,1.5,2],yt:[0,2,4,6,8]};
  const tile=(id,cx,cy,text,o={})=>part("diffeq2Tile",id,cx,cy,{text,...o});
  const bar=(id,cx,cy,v,unit,o={})=>part("bar",id,cx,cy,{h:Math.max(4,v*unit),grow:1,...o});
  // 옆으로 늘어선 막대와 이름표
  const bars=(list,unit,{sp=150,id="br"}={})=>{ const B=list.map(([t,v,m],i)=>bar(id+i,(i-(list.length-1)/2)*sp,0,v,unit,{m})); return {B,L:B.map((b,i)=>above(b,list[i][0],{tone:list[i][3]||"mute"}))}; };
  const run=(name,text)=>`<button type="button" data-run="${name}" data-text="${text}">${text}</button>`;
  const answers=(label,name,list)=>`<div class="lb">${label}</div><div class="picks">${list.map(t=>run(name,t)).join("")}</div>`;
  const parse=t=>parseFloat(String(t).replace(",","."));

  /* ───── 1. 나눠서 풀기 ───── */
  const separate=(()=>{
    const EQ=[["y′ = y","y","1"],["y′ = x·y","y","x"],["y′ = x / y","y","x"]];
    const CAND=[["eˣ",Math.exp,u=>Math.exp(u)],["2eˣ",u=>2*Math.exp(u),u=>2*Math.exp(u)],["eˣ + 1",u=>Math.exp(u)+1,u=>Math.exp(u)],["x²",u=>u*u,u=>2*u]];
    const SORT=[["y′ = x·y",1,"dy / y = x dx"],["y′ = x + y",0,"x와 y가 더하기로 묶였어요"],["y′ = y²",1,"dy / y² = dx"],["y′ = x − y",0,"x와 y가 빼기로 묶였어요"],["y′ = eˣ⁺ʸ",1,"e⁻ʸ dy = eˣ dx"]];
    return {id:"separable",title:"나눠서 풀기",sub:"x는 x끼리, y는 y끼리 모아서 쌓아요.",legend:SIM,key:"변수분리 적분 적분상수 초기값 해 확인",
      init:()=>({step:0,eq:0,mv:0,x:10,y0:2,ck:0,cx:2,x2:10,ans:-1,so:0,say:-1,g0:2}),
      acts:{move:S=>{ S.mv=(S.mv+1)%3; },guess:(S,t)=>{ S.ans=["eˣ","e^(x²/2)","x²/2"].indexOf(t); },sort:(S,t)=>{ S.say=t==="나눠져요"?1:0; },nextq:S=>{ S.so=(S.so+1)%SORT.length; S.say=-1; }},
      changed:(S,k)=>{ if(k==="eq") S.mv=0; },
      goals:[["x와 y를 나눠 모으기",0],["쌓아서 푸는 뜻",1],["시작값으로 C 정하기",2],["답을 넣어 확인하기",3],["나눠지는 식 가리기",5]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["식",EQ[S.eq][0],0],["옮긴 조각",S.mv+" / 2",1]];
        if(s===1) return [["x",f2(S.x/10),0],["y = eˣ",f3(Math.exp(S.x/10)),1]];
        if(s===2){ const a=S.y0/2; return [["시작값 y(0)",tidy(a),0],["C = ln y(0)",f3(Math.log(a)),1]]; }
        if(s===3){ const c=CAND[S.ck], u=S.cx/4; return [["기울기 y′",f3(c[2](u)),0],["값 y",f3(c[1](u)),1]]; }
        if(s===4){ const u=S.x2/10; return [["x",f2(u),0],["y",f3(Math.exp(u*u/2)),1]]; }
        if(s===5) return [["식",SORT[S.so][0],0],["문제",`${S.so+1} / ${SORT.length}`,1]];
        return [["시작값",tidy(S.g0/4),0],["x = 2일 때 y",f2(S.g0/4*E*E),1]]; },
      steps:[
        {n:"나눠 담기",k:"직접 해보기",h:"y는 왼쪽, x는 오른쪽에 모아요",
         b:`<p>빨래를 색깔별로 나누듯, y가 든 것과 x가 든 것을 갈라 담아요. y′는 <b>dy/dx</b>로 적어요.</p>`,
         c:S=>{ const [n,a,b]=EQ[S.eq], done=[`dy/dx = ${S.eq===0?"y":S.eq===1?"x·y":"x/y"}`,S.eq===2?`y·dy/dx = x`:`(1/y)·dy/dx = ${b}`,S.eq===2?`y dy = x dx`:`dy / y = ${b==="1"?"":"x "}dx`]; return ctl(picks("식 고르기","eq",EQ.map(e=>e[0]),S.eq)+GAP+act("move",S.mv===2?"처음부터":S.mv===0?(S.eq===2?"양쪽에 y 곱하기":"양쪽을 y로 나누기"):"dx를 오른쪽으로"))+`<p><b>${done[S.mv]}</b><br>${["아직 섞여 있어요.","y는 왼쪽에 모였어요. dx가 남았어요.","왼쪽은 y만, 오른쪽은 x만 있어요!"][S.mv]}</p>`; },
         r:`이 방법을 <b>변수분리</b>라고 해요. y로 나눌 때는 y가 0이 아니라고 보고, y = 0인 답은 따로 살펴요.`,
         scene:S=>{ const L1=part("pad","left",-140,0,{w:190,d:130,h:8}), R1=part("pad","right",140,0,{w:190,d:130,h:8}), up=b=>({...b,z:8});
           const q=S.eq===2, yt=S.eq===2?"y":"1/y", xt=S.eq===0?"1":"x";
           const dy=up(tile("dy",-185,0,"dy",{m:"acc"})), dx=up(tile("dx",S.mv<2?-95:185,S.mv<2?-110:0,"dx",{m:"sun"}));
           const yv=up(tile("yv",S.mv<1?95:-95,0,S.mv<1?"y":yt,{m:"acc"})), B=[L1,R1,dy,dx,yv];
           if(S.eq) B.push(up(tile("xv",S.mv<1?185:95,0,"x",{m:"sun"})));
           else if(S.mv===2) B.push(up(tile("xv",95,0,"1",{m:"sun"})));
           return {B,L:[under(L1,"y 쪽"),under(R1,"x 쪽"),...(S.mv<2?[above(dx,"아직 안 옮김")]:[])],V:[[-95,-140,90],[190,80,0]]}; }},
        {n:"쌓기",k:"직접 해보기",h:"양쪽을 차곡차곡 더해요",
         b:`<p>dy / y = dx 의 작은 조각을 양쪽에서 끝까지 더해요. 이게 <b>적분</b>이에요. 결과는 <b>ln y = x</b>, 곧 y = eˣ예요.</p>`,
         c:S=>{ const u=S.x/10; return ctl(range("x를 어디까지 쌓을까요?","x",S.x,0,20,1,f2(u),"0","2"))+`<p>x = <b>${f2(u)}</b>까지 쌓으면 ln y도 <b>${f2(u)}</b>예요. 그러려면 y는 <b>${f3(Math.exp(u))}</b>여야 해요.</p>`; },
         r:`calc 앱에서 본 적분이에요. ln y는 “e를 몇 번 곱해야 y가 되나”를 말해요.`,
         scene:S=>{ const u=S.x/10, r=bars([[`ln y = ${f2(u)}`,u,"acc"],[`x = ${f2(u)}`,u,"sun"],[`y = ${f2(Math.exp(u))}`,Math.exp(u),"green","sun"]],30,{sp:160}); return {B:r.B,L:[...r.L,under(r.B[0],"왼쪽에 쌓은 것"),under(r.B[1],"오른쪽에 쌓은 것")],V:[[160,0,230]]}; }},
        {n:"C 정하기",k:"직접 해보기",h:"시작값이 C를 정해요",
         b:`<p>쌓을 때는 <b>어디서 시작했는지</b>가 빠져요. 그 몫이 상수 <b>C</b>예요. ln y = x + C, 곧 y = A·eˣ (A = eᶜ)예요.</p>`,
         c:S=>{ const a=S.y0/2; return ctl(range("시작값 y(0)","y0",S.y0,1,6,1,tidy(a),"0.5","3"))+`<p>x = 0을 넣으면 ln ${tidy(a)} = 0 + C, C = <b>${f3(Math.log(a))}</b>. 답은 <b>y = ${a===1?"":tidy(a)}eˣ</b>예요.</p>`; },
         r:`이렇게 시작값을 함께 준 문제를 <b>초깃값 문제</b>라고 해요. 앞으로 주로 y(0) = 1을 써요.`,
         scene:S=>{ const a=S.y0/2; return graph({...XY,yr:[0,24],yt:[0,6,12,18,24],curves:[.5,1,1.5,2,2.5,3].map(k=>({v:curve(u=>k*Math.exp(u),0,2),c:k===a?BLUE:"#c5d1de",w:k===a?5:2})),dots:[{at:[0,a],c:ORANGE,r:8}],keys:[["고른 시작값의 곡선",BLUE],["다른 시작값의 곡선","#c5d1de"]]}); }},
        {n:"넣어 확인",k:"직접 해보기",h:"답을 식에 도로 넣어 봐요",
         b:`<p>답은 <b>대입</b>해서 확인해요. y′ = y, y(0) = 1이니 기울기와 값이 어디서나 같아야 해요.</p>`,
         c:S=>{ const [n,g,dg]=CAND[S.ck], u=S.cx/4, same=Math.abs(dg(u)-g(u))<1e-9, all=S.ck<2; return ctl(picks("답 후보","ck",CAND.map(c=>c[0]),S.ck)+GAP+range("x 자리","cx",S.cx,0,8,1,f2(u),"0","2"))+`<p>${S.ck===0?"어디서나 y′ = y이고 y(0) = 1이에요. <b>정답!</b>":S.ck===1?"y′ = y는 맞지만 y(0) = 2예요. <b>시작값이 틀려요.</b>":all||!same?`${same?"여기서는 같지만 다른 자리에서는 달라요.":"기울기와 값이 달라요."} <b>답이 아니에요.</b>`:"이 자리만 우연히 같아요. x를 옮겨 보세요."}</p>`; },
         r:`식과 시작값을 <b>둘 다</b> 만족해야 답이에요.`,
         scene:S=>{ const [n,g,dg]=CAND[S.ck], u=S.cx/4, same=Math.abs(dg(u)-g(u))<1e-9, r=bars([["기울기 y′",dg(u),"sun"],["값 y",g(u),"acc"]],13,{sp:200}), c=tile("cand",0,-170,"y = "+n,{w:170,h:70,fs:26,m:S.ck===0?"green":"white"}); return {B:[...r.B,c],L:[...r.L,under(r.B[0],same?"두 높이가 같아요":"두 높이가 달라요",{tone:same?"ok":"bad"})],V:[[120,0,210]]}; }},
        {n:"한 번 더",k:"직접 해보기",h:"x가 남는 식도 풀어 봐요",
         b:`<p>y′ = x·y, y(0) = 1. 나누면 dy / y = x dx예요. 양쪽을 쌓으면 ln y = x²/2 + C이고, 시작값에서 C = 0이에요.</p>`,
         c:S=>ctl(answers("그럼 y는?","guess",["eˣ","e^(x²/2)","x²/2"])+GAP+range("x","x2",S.x2,0,20,1,f2(S.x2/10),"0","2"))+`<p>${S.ans<0?"ln을 벗기면 무엇이 될지 골라 보세요.":["y′ = eˣ라서 x·y와 달라요. 다시!","맞아요. 기울기 x·e^(x²/2)가 x·y와 같아요.","x²/2는 ln y예요. y가 아니에요."][S.ans]}</p>`,
         scene:S=>{ const g=u=>Math.exp(u*u/2), u=S.x2/10; return graph({...XY,field:field((a,b)=>a*b,seq(9,i=>.1+i*.22),seq(8,i=>.5+i)),curves:S.ans===1?[{v:curve(g,0,2),c:BLUE,w:4}]:[],dots:[{at:[0,1],c:ORANGE,r:7},...(S.ans===1?[{at:[u,g(u)],c:RED,r:7}]:[])],keys:[["화살표: y′ = x·y",GRAY]]}); }},
        {n:"가리기",k:"직접 해보기",h:"나눠지는 식일까요?",
         b:`<p>오른쪽이 <b>(x만의 식) × (y만의 식)</b>이면 나눌 수 있어요. 하나씩 판단해 보세요.</p>`,
         c:S=>{ const [n,ok,why]=SORT[S.so]; return ctl(`<div class="lb">${n}</div><div class="picks">${run("sort","나눠져요")}${run("sort","안 나눠져요")}</div>`+GAP+act("nextq","다음 식",1))+`<p>${S.say<0?"골라 보세요.":`${S.say===ok?"<b>맞아요.</b>":"<b>다시 봐요.</b>"} ${ok?"나눠져요":"안 나눠져요"}: ${why}.`}</p>`; },
         r:`안 나눠진다고 못 푸는 것은 아니에요. 다른 풀이법이 있거나, 다음 레슨처럼 <b>숫자로</b> 풀어요.`,
         scene:S=>{ const B=SORT.map(([n,ok],i)=>{ const open=i===S.so; return tile("s"+i,-260+i*130,open?70:0,n,{w:112,h:open?76:54,fs:17,m:open?(S.say<0?"sun":ok?"green":"violet"):"white"}); }); return {B,L:[above(B[S.so],S.say<0?"이 식은?":SORT[S.so][1]?"나눠져요":"안 나눠져요",{tone:S.say<0?"sun":SORT[S.so][1]?"ok":"bad"})],V:[[0,0,170]]}; }},
        {n:"겹쳐 보기",k:"직접 해보기",h:"풀이가 화살표를 따라가요",
         b:`<p>기울기 장은 곳곳의 y′를 짧은 선으로 그린 지도예요. 푼 답 y = y(0)·eˣ를 그 위에 겹쳐 봐요.</p>`,
         c:S=>{ const a=S.g0/4; return ctl(range("시작값 y(0)","g0",S.g0,1,4,1,tidy(a),"0.25","1"))+`<p>곡선이 지나는 곳마다 선의 방향과 <b>나란해요</b>. 시작값을 바꿔도 마찬가지예요.</p>`; },
         r:`답을 식으로 못 구해도 지도는 그릴 수 있어요. 지도를 따라 걷는 계산이 다음 레슨이에요.`,
         scene:S=>{ const a=S.g0/4; return graph({...XY,field:field(F,seq(10,i=>.1+i*.2),seq(9,i=>.4+i*.9)),curves:[{v:curve(u=>a*Math.exp(u),0,2),c:BLUE,w:4}],dots:[{at:[0,a],c:ORANGE,r:8}],keys:[["푼 답",BLUE],["기울기 장",GRAY]]}); }}
      ]};
  })();

  /* ───── 2. 오일러 방법 ───── */
  const eulerm=(()=>{
    const HS=[1,.5,.25,.125], HAND=path("euler",.5,5), NS2=[2,10,100,1000];
    const choices=k=>{ const y=HAND[k][1], good=HAND[k+1][1], u=[...new Set([good,y+.5,y*2,y+2].map(tidy))].slice(0,3); return u.sort((p,q)=>p-q); };
    return {id:"euler-method",title:"오일러 방법: 한 걸음씩 걷기",sub:"지금 기울기로 조금 직진하고, 다시 기울기를 재요.",legend:SIM,key:"오일러 방법 걸음 크기 수치해법 꺾은선 근사",
      init:()=>({step:0,h1:4,row:0,hk:0,pt:0,wrong:0,log:[],got:0,ex:2,nk:0}),
      acts:{more:S=>{ S.row=S.row>=3?0:S.row+1; },
        dot:(S,t)=>{ if(S.pt>=4) return; if(Math.abs(parse(t)-HAND[S.pt+1][1])<1e-6){ S.pt++; S.wrong=0; } else S.wrong=1; },
        again:S=>{ S.pt=0; S.wrong=0; },
        hand:(S,t)=>{ if(S.got>=5||!String(t).trim()) return; const v=parse(t), want=HAND[S.got+1][1], ok=Math.abs(v-want)<.011; S.log=[...S.log,{c:"cmd",p:`y${S.got+1} =`,t:String(t)},{c:ok?"out":"err",t:ok?`맞아요. y${S.got+1} = ${tidy(want)}`:`y + 0.5 × y를 다시 계산해요`}].slice(-4); if(ok) S.got++; },
        clear:S=>{ S.log=[]; S.got=0; }},
      goals:[["직진으로 다음 값 만들기",0],["표를 채워 계산하기",1],["걸음을 줄이면 가까워짐",2],["손으로 다섯 걸음",4],["오차를 읽고 반복하기",5]],
      hud:S=>{ const s=S.step;
        if(s===0){ const h=S.h1/4; return [["걸음 h",tidy(h),0],["새 y",tidy(1+h),1]]; }
        if(s===1) return [["x",String(S.row),0],["오일러 y",String(2**S.row),1],["정확한 y",f2(Math.exp(S.row)),0]];
        if(s===2){ const h=HS[S.hk]; return [["걸음 h",tidy(h),0],["x = 2의 오일러",f3(path("euler",h,2/h).at(-1)[1]),1],["정확한 값",f3(E*E),0]]; }
        if(s===3) return [["찍은 점",S.pt+" / 4",1],["지금 y",tidy(HAND[S.pt][1]),0]];
        if(s===4) return [["맞힌 걸음",S.got+" / 5",1]];
        if(s===5){ const u=S.ex/2; return [["x",tidy(u),0],["오차",f3(Math.exp(u)-HAND[S.ex][1]),1]]; }
        const n=NS2[S.nk]; return [["걸음 수",num(n),0],["x = 1의 y",f4(end("euler",n)),1]]; },
      steps:[
        {n:"한 걸음",k:"직접 해보기",h:"지금 기울기로 곧장 가요",
         b:`<p>안개 속에서는 발밑 경사만 보고 한 발씩 가죠. y′ = y, y(0) = 1에서도 <b>새 y = y + h × 기울기</b>예요.</p>`,
         c:S=>{ const h=S.h1/4; return ctl(range("걸음 크기 h","h1",S.h1,1,6,1,tidy(h),"짧게","길게"))+`<p>1 + ${tidy(h)} × 1 = <b>${tidy(1+h)}</b>. 정확한 값은 ${f3(Math.exp(h))}이라 <b>${f3(Math.exp(h)-1-h)}</b> 모자라요.</p>`; },
         r:`이것이 <b>오일러 방법</b>이에요. h는 걸음 크기예요. 직선으로 가는 동안 기울기가 변하는 것은 놓쳐요.`,
         scene:S=>{ const h=S.h1/4; return graph({xr:[0,1.5],yr:[0,5],xt:[0,.5,1,1.5],yt:[0,1,2,3,4,5],curves:[exact(1.5),{v:[[0,1],[h,1+h]],c:BLUE,w:4},{v:[[h,1+h],[h,Math.exp(h)]],c:RED,w:3,dash:1}],dots:[{at:[0,1],c:ORANGE,r:8},{at:[h,1+h],c:BLUE,r:7},{at:[h,Math.exp(h)],c:GRAY,r:6}],keys:[["정확한 곡선",GRAY],["직진 한 걸음",BLUE],["벌어진 틈",RED]]}); }},
        {n:"표 채우기",k:"직접 해보기",h:"h = 1로 표를 한 줄씩 써요",
         b:`<p>앞 줄의 y가 다음 줄의 출발점이에요. y′ = y라서 기울기는 <b>y 자신</b>이에요.</p>`,
         c:S=>ctl(act("more",S.row>=3?"처음부터":"다음 줄 계산"))+table(["x","y","h × 기울기","새 y"],seq(S.row+1,i=>[i,2**i,i<S.row?2**i:"?",i<S.row?2**(i+1):"?"]))+`<p>${S.row>=3?"세 걸음에 8이에요. 정확한 값 20.09와는 멀어요.":"버튼을 눌러 다음 줄을 채워요."}</p>`,
         scene:S=>{ const B=[], L=[]; seq(S.row+1,i=>{ const a=bar("o"+i,-240+i*160,-40,2**i,12,{m:"acc"}), b=bar("t"+i,-240+i*160,65,Math.exp(i),12,{m:"off"}); B.push(a,b); L.push(above(a,`${2**i}`,{tone:"ok"}),under(b,`x = ${i}`)); }); return {B,L,V:[[-240,-40,0],[240,65,250]]}; }},
        {n:"걸음 줄이기",k:"직접 해보기",h:"걸음이 작을수록 곡선에 붙어요",
         b:`<p>기울기를 <b>자주 다시 재면</b> 곡선이 휘는 것을 더 빨리 따라가요. h를 줄이며 x = 2까지 걸어 봐요.</p>`,
         c:S=>{ const h=HS[S.hk], y=path("euler",h,2/h).at(-1)[1]; return ctl(picks("걸음 크기 h","hk",HS.map(tidy),S.hk))+`<p><b>${2/h}걸음</b>에 ${f3(y)}에 닿아요. 정확한 값 ${f3(E*E)}과 <b>${f3(E*E-y)}</b> 차이예요.</p>`; },
         r:`이 식처럼 점점 가팔라지는 곡선에서는 오일러 값이 <b>아래로</b> 처져요.`,
         scene:S=>{ const h=HS[S.hk], p=path("euler",h,2/h); return graph({...XY,curves:[exact(),{v:p,c:BLUE,w:4}],dots:p.map(q=>({at:q,c:BLUE,r:S.hk>2?3.5:5})),keys:[["정확한 곡선",GRAY],["오일러 꺾은선",BLUE]]}); }},
        {n:"점 찍기",k:"직접 해보기",h:"지도 위에 다음 점을 찍어요",
         b:`<p>h = 0.5예요. 지금 점의 y로 <b>y + 0.5 × y</b>를 계산해 다음 점의 높이를 골라요.</p>`,
         c:S=>ctl((S.pt<4?answers(`x = ${tidy((S.pt+1)/2)}에서 y는?`,"dot",choices(S.pt)):`<div class="lb">네 점을 다 찍었어요!</div>`)+GAP+act("again","처음부터",1))+`<p>${S.wrong?`다시 해 봐요. ${tidy(HAND[S.pt][1])}에 ${tidy(HAND[S.pt][1])}의 <b>절반</b>을 더해요.`:S.pt>=4?"점을 이은 꺾은선이 오일러의 답이에요.":`지금 점은 (${tidy(S.pt/2)}, ${tidy(HAND[S.pt][1])})이에요.`}</p>`,
         r:`점마다 그 자리의 기울기 선을 따라 h만큼 갔다가, 다시 기울기를 읽어요.`,
         scene:S=>{ const p=HAND.slice(0,S.pt+1); return graph({...XY,field:field(F,seq(5,i=>i*.5),[.75,1.75,2.75,3.75,4.75,5.75,6.75]),curves:[{v:p,c:BLUE,w:4}],dots:p.map((q,i)=>({at:q,c:i===S.pt?ORANGE:BLUE,r:i===S.pt?8:5})),keys:[["찍은 꺾은선",BLUE]]}); }},
        {n:"손계산",k:"직접 해보기",h:"손으로 다섯 걸음 가 봐요",
         b:`<p>h = 0.5, y(0) = 1이에요. y1부터 y5까지 <b>직접 입력</b>해요. 소수 둘째 자리까지면 돼요.</p>`,
         c:S=>term(S.log.length?S.log:[{c:"note",t:"숫자를 쓰고 엔터를 눌러요"}],"hand",S.got<5?`y${S.got+1} =`:"끝")+ctl(act("clear","지우고 다시",1))+`<p>${S.got>=5?"다섯 걸음 끝! 곱하기 1.5를 다섯 번 한 값이에요.":`지금 y${S.got} = <b>${tidy(HAND[S.got][1])}</b>예요.`}</p>`,
         scene:S=>{ const B=HAND.map((q,i)=>bar("h"+i,-300+i*120,0,i<=S.got?q[1]:0,26,{m:i<=S.got?"acc":"off",w:64,d:56})); return {B,L:B.map((b,i)=>above(b,i<=S.got?tidy(+HAND[i][1].toFixed(2)):"?",{tone:i<=S.got?"ok":"mute"})),V:[[300,0,220]]}; }},
        {n:"오차 읽기",k:"직접 해보기",h:"진짜 값과 얼마나 벌어졌나요?",
         b:`<p>정확한 값에서 오일러 값을 뺀 것이 <b>오차</b>예요. h = 0.5로 걸으며 자리마다 읽어 봐요.</p>`,
         c:S=>{ const u=S.ex/2, y=HAND[S.ex][1]; return ctl(range("읽을 자리 x","ex",S.ex,0,5,1,tidy(u),"0","2.5"))+`<p>정확 ${f3(Math.exp(u))} − 오일러 ${f3(y)} = <b>${f3(Math.exp(u)-y)}</b>. ${S.ex===0?"출발점은 오차가 없어요.":"앞에서 생긴 차이를 안고 가요."}</p>`; },
         r:`이 식에서는 작은 차이도 뒤로 갈수록 함께 커져요. 그래서 멀리 갈수록 오차가 벌어져요.`,
         scene:S=>{ const u=S.ex/2, y=HAND[S.ex][1]; return graph({xr:[0,2.5],yr:[0,13],xt:[0,.5,1,1.5,2,2.5],yt:[0,3,6,9,12],curves:[exact(2.5),{v:HAND,c:BLUE,w:4},{v:[[u,y],[u,Math.exp(u)]],c:RED,w:5}],dots:[...HAND.map(q=>({at:q,c:BLUE})),{at:[u,y],c:BLUE,r:8},{at:[u,Math.exp(u)],c:GRAY,r:7}],keys:[["정확한 곡선",GRAY],["오일러",BLUE],["오차",RED]]}); }},
        {n:"반복 계산",k:"직접 해보기",h:"컴퓨터는 이 줄을 되풀이해요",
         b:`<p>컴퓨터는 <b>y = y + h*y</b> 한 줄을 여러 번 돌려요. x = 1까지 걸음 수를 늘려 봐요.</p>`,
         c:S=>{ const n=NS2[S.nk], y=end("euler",n); return ctl(picks("걸음 수","nk",NS2.map(v=>num(v)),S.nk))+`<p>(1 + 1/${n})을 ${num(n)}번 곱한 값 <b>${f4(y)}</b>. e = ${f4(E)}과 ${f4(E-y)} 차이예요.</p>`; },
         r:`calc 앱에서 e를 만들던 그 곱셈이에요. 걸음을 잘게 할수록 e에 다가가요.`,
         scene:S=>{ const r=bars(NS2.slice(0,S.nk+1).map(n=>[f3(end("euler",n)),end("euler",n),"acc"]),70,{sp:140}), t=bar("goal",350,0,E,70,{m:"green"}); return {B:[...r.B,t],L:[...r.L,above(t,"e = 2.718",{tone:"ok"}),...r.B.map((b,i)=>under(b,`${num(NS2[i])}걸음`))],V:[[-210,0,0],[350,0,240]]}; }}
      ]};
  })();

  /* ───── 3. 걸음 크기와 오차 ───── */
  const steperr=(()=>{
    const HS=[1,.5,.25,.125], NS2=[1,2,4,8,16,32], COST=[10,100,1000,10000], TOL=[.1,.01,.001], A=[.5,1,2], BIG=[.25,.5,.75,1,1.25];
    const E4=path("euler",.25,4), te=n=>E-end("euler",n);
    const rel=a=>{ const y=path("euler",.25,4,(u,v)=>a*v)[4][1]; return 1-y/Math.exp(a); };
    return {id:"step-error",title:"걸음 크기와 오차",sub:"걸음을 반으로 줄이면 오차는 얼마나 줄까요?",legend:SIM,key:"국소 오차 전역 오차 1차 방법 불안정 계산량",
      init:()=>({step:0,lh:1,k:1,dbl:1,ei:2,cost:1,a:1,bh:0,tol:0,gn:5}),
      acts:{dbl:S=>{ S.dbl=S.dbl>=NS2.length-1?0:S.dbl+1; }},
      goals:[["한 걸음 오차와 전체 오차",1],["걸음 두 배, 오차 절반",2],["계산량과 맞바꾸기",4],["큰 걸음의 위험",6],["필요한 걸음 수 어림",7]],
      hud:S=>{ const s=S.step;
        if(s===0){ const h=HS[S.lh]; return [["h",tidy(h),0],["한 걸음 오차",f4(Math.exp(h)-1-h),1]]; }
        if(s===1) return [["걸은 걸음",S.k+" / 4",0],["쌓인 오차",f3(Math.exp(S.k/4)-E4[S.k][1]),1]];
        if(s===2) return [["걸음 수",NS2[S.dbl],0],["x = 1의 오차",f3(te(NS2[S.dbl])),1]];
        if(s===3){ const h=2**S.ei/32; return [["h",f3(h),0],["오차",f3(te(1/h)),1]]; }
        if(s===4){ const n=COST[S.cost]; return [["기울기 계산",num(n)+"번",0],["오차",err(te(n)),1]]; }
        if(s===5) return [["식",`y′ = ${A[S.a]===1?"":A[S.a]}y`,0],["x = 1의 오차 비율",pct(rel(A[S.a])),1]];
        if(s===6){ const h=BIG[S.bh], r=1-2*h; return [["h",tidy(h),0],["한 걸음마다 곱",tidy(r),1]]; }
        return [["목표 오차",String(TOL[S.tol]),0],["지금 오차",err(te(gn(S))),1]]; },
      steps:[
        {n:"한 걸음",k:"직접 해보기",h:"딱 한 걸음에서 생기는 틈",
         b:`<p>정확한 점에서 <b>한 번</b> 직진할 때의 틈을 <b>국소 오차</b>라고 해요. h를 반씩 줄여 봐요.</p>`,
         c:S=>{ const h=HS[S.lh], e=Math.exp(h)-1-h; return ctl(picks("걸음 크기 h","lh",HS.map(tidy),S.lh))+`<p>e^${tidy(h)} − (1 + ${tidy(h)}) = <b>${f4(e)}</b>${S.lh?`. 앞 걸음 크기의 약 <b>${f2((Math.exp(HS[S.lh-1])-1-HS[S.lh-1])/e)}분의 1</b>이에요.`:"이에요."}</p>`; },
         r:`h를 반으로 줄이면 한 걸음 틈은 <b>약 4분의 1</b>이 돼요. 작은 h일수록 4에 가까워져요.`,
         scene:S=>{ const h=HS[S.lh]; return graph({xr:[0,1],yr:[0,3],xt:[0,.25,.5,.75,1],yt:[0,1,2,3],curves:[exact(1),{v:[[0,1],[h,1+h]],c:BLUE,w:4},{v:[[h,1+h],[h,Math.exp(h)]],c:RED,w:6}],dots:[{at:[0,1],c:ORANGE,r:7},{at:[h,1+h],c:BLUE,r:6}],keys:[["정확한 곡선",GRAY],["한 걸음",BLUE],["국소 오차",RED]]}); }},
        {n:"쌓인 오차",k:"직접 해보기",h:"틈이 쌓여 전체 오차가 돼요",
         b:`<p>실제로는 여러 걸음을 이어 가요. 목적지에서의 총 차이가 <b>전체 오차</b>예요. h = 0.25로 x = 1까지 가요.</p>`,
         c:S=>ctl(range("몇 걸음 갔나요?","k",S.k,1,4,1,S.k+"걸음","1","4"))+`<p>x = ${tidy(S.k/4)}에서 오차 <b>${f3(Math.exp(S.k/4)-E4[S.k][1])}</b>. ${S.k===1?"아직은 한 걸음 틈 그대로예요.":"새 틈에 앞의 틈이 더해지고 커졌어요."}</p>`,
         r:`걸음 수는 1/h개예요. h² 크기의 틈이 1/h번 쌓여서 전체 오차는 대략 <b>h에 비례</b>해요.`,
         scene:S=>{ const B=seq(4,i=>bar("g"+i,-240+i*160,0,i<S.k?Math.exp((i+1)/4)-E4[i+1][1]:0,620,{m:i<S.k?"bad":"off"})); return {B,L:B.map((b,i)=>above(b,i<S.k?f3(Math.exp((i+1)/4)-E4[i+1][1]):"아직",{tone:i<S.k?"bad":"mute"})).concat(B.map((b,i)=>under(b,`${i+1}걸음`))),V:[[240,0,200]]}; }},
        {n:"두 배 걸음",k:"직접 해보기",h:"걸음 수를 두 배로 해 봐요",
         b:`<p>x = 1까지의 오차를 직접 재요. 걸음을 두 배로 할 때 <b>몇 분의 1</b>이 되는지 보세요.</p>`,
         c:S=>{ const from=Math.max(0,S.dbl-2); return ctl(act("dbl",S.dbl>=NS2.length-1?"처음부터":"걸음 수 두 배"))+table(["걸음","오차","앞÷지금"],NS2.slice(from,S.dbl+1).map((n,i)=>[n,f3(te(n)),from+i?f2(te(NS2[from+i-1])/te(n)):"–"])); },
         r:`나눈 값이 점점 <b>2</b>에 가까워져요. 그래서 오일러를 <b>1차 방법</b>이라고 해요.`,
         scene:S=>{ const B=seq(S.dbl+1,i=>bar("d"+i,-260+i*104,0,te(NS2[i]),300,{m:i===S.dbl?"sun":"acc",w:56,d:56})); return {B,L:B.map((b,i)=>under(b,`${NS2[i]}`)).concat([above(B[S.dbl],`오차 ${f3(te(NS2[S.dbl]))}`,{tone:"sun",dy:-72})]),V:[[-260,0,0],[260,0,250]]}; }},
        {n:"오차 그래프",k:"직접 해보기",h:"h와 오차를 점으로 찍어요",
         b:`<p>가로는 h, 세로는 x = 1에서의 오차예요. h가 작은 쪽에서는 점들이 <b>거의 직선</b>이에요.</p>`,
         c:S=>{ const h=2**S.ei/32; return ctl(picks("h 고르기","ei",["1/32","1/16","1/8","1/4","1/2"],S.ei))+`<p>h = ${f3(h)}의 오차는 <b>${f3(te(1/h))}</b>. 오차 ÷ h = <b>${f2(te(1/h)/h)}</b>예요.</p>`; },
         r:`h가 0에 가까우면 오차 ÷ h는 이 문제에서 약 <b>1.36</b>(= e/2)으로 다가가요.`,
         scene:S=>{ const P2=[1,2,4,8,16].map(q=>[q/32,te(32/q)]); return graph({xr:[0,.5],yr:[0,.7],xt:[0,.125,.25,.375,.5],yt:[0,.2,.4,.6],curves:[{v:[[0,0],...P2],c:BLUE,w:3},{v:[[0,0],[.5,E/4]],c:GRAY,w:2,dash:1}],dots:P2.map(q=>({at:q,c:q[0]===2**S.ei/32?ORANGE:BLUE,r:q[0]===2**S.ei/32?9:5})),keys:[["실제 오차",BLUE],["1.36 × h",GRAY]]}); }},
        {n:"계산량",k:"직접 해보기",h:"정확함에는 값이 있어요",
         b:`<p>오일러는 걸음마다 기울기를 <b>한 번</b> 계산해요. 오차를 10분의 1로 줄이려면 일도 늘어요.</p>`,
         c:S=>ctl(picks("걸음 수","cost",COST.map(v=>num(v)),S.cost))+table(["걸음","오차"],COST.slice(0,S.cost+1).map(n=>[num(n),err(te(n))]))+`<p>걸음 10배면 오차는 약 10분의 1이에요.</p>`,
         scene:S=>{ const n=COST[S.cost], v=(S.cost+1)*55, a=bar("work",-120,0,v,1,{m:"sun",w:90,d:80}), b=bar("err",140,0,(4-S.cost)*55,1,{m:"bad",w:90,d:80}); return {B:[a,b],L:[above(a,`계산 ${num(n)}번`,{tone:"sun"}),above(b,`오차 ${err(te(n))}`,{tone:"bad"}),under(a,"일의 양"),under(b,"오차 (한 칸 = 10배)")],V:[[140,0,260]]}; }},
        {n:"휘는 정도",k:"직접 해보기",h:"많이 휘면 더 작게 걸어요",
         b:`<p>같은 h = 0.25인데 식마다 오차가 달라요. 곡선이 <b>빨리 휘는</b> 식을 골라 보세요.</p>`,
         c:S=>ctl(picks("식","a",["y′ = 0.5y","y′ = y","y′ = 2y"],S.a))+`<p>x = 1에서 정확한 값의 <b>${pct(rel(A[S.a]))}</b>가 모자라요. ${["완만해서 큰 걸음도 견딜 만해요.","더 작은 걸음이 있으면 좋아요.","많이 휘어서 h를 훨씬 줄여야 해요."][S.a]}</p>`,
         r:`직선은 기울기가 안 변해서 큰 걸음도 정확해요. <b>기울기가 빨리 변할수록</b> 자주 재야 해요.`,
         scene:S=>{ const a=A[S.a]; return graph({xr:[0,1],yr:[0,8],xt:[0,.25,.5,.75,1],yt:[0,2,4,6,8],curves:[{v:curve(u=>Math.exp(a*u),0,1),c:GRAY},{v:path("euler",.25,4,(u,v)=>a*v),c:BLUE,w:4}],dots:path("euler",.25,4,(u,v)=>a*v).map(q=>({at:q,c:BLUE})),keys:[["정확한 곡선",GRAY],["오일러 h = 0.25",BLUE]]}); }},
        {n:"너무 큰 걸음",k:"직접 해보기",h:"걸음이 크면 엉뚱해져요",
         b:`<p>식는 것처럼 0으로 줄어드는 y′ = −2y, y(0) = 1이에요. 오일러는 걸음마다 <b>(1 − 2h)</b>를 곱해요.</p>`,
         c:S=>ctl(range("걸음 크기 h","bh",S.bh,0,4,1,tidy(BIG[S.bh]),"0.25","1.25"))+`<p>${["0.5를 곱하며 줄어요. 모양이 맞아요.","0을 곱해 한 번에 0이 돼요. 실제로는 0이 되지 않아요.","−0.5를 곱해요. 없어야 할 <b>음수</b>를 오가요.","−1을 곱해요. 1과 −1을 끝없이 오가요.","−1.5를 곱해요. 흔들림이 <b>점점 커져요!</b>"][S.bh]}</p>`,
         r:`이 식에서는 h가 1보다 크면 답이 폭발해요. 급하게 변하는 식에서 특히 조심해요.`,
         scene:S=>{ const h=BIG[S.bh], n=Math.floor(5/h+1e-9), p=path("euler",h,n,(u,v)=>-2*v); return graph({xr:[0,5],yr:[-6,6],xt:[1,2,3,4,5],yt:[-4,-2,0,2,4],curves:[{v:curve(u=>Math.exp(-2*u),0,5,100),c:GRAY},{v:p,c:S.bh>1?RED:BLUE,w:3}],dots:p.map(q=>({at:q,c:S.bh>1?RED:BLUE})),keys:[["정확한 곡선",GRAY],["오일러",S.bh>1?RED:BLUE]]}); }},
        {n:"걸음 어림",k:"직접 해보기",h:"원하는 오차엔 몇 걸음?",
         b:`<p>오차는 약 <b>1.36 ÷ 걸음 수</b>였어요. 목표를 고르고 걸음 수를 어림해서 맞춰 보세요.</p>`,
         c:S=>{ const t=TOL[S.tol], n=gn(S), ok=te(n)<=t; return ctl(picks("목표 오차","tol",TOL.map(String),S.tol)+GAP+range("걸음 수","gn",S.gn,0,30,1,num(n)+"걸음","적게","많이"))+`<p>${ok?`<b>성공!</b> 이 눈금에서 오차 ${err(te(n))}. 가장 적게는 ${num(need("euler",t))}걸음이에요.`:`오차 ${err(te(n))}. 아직 커요. 1.36 ÷ ${t}을 계산해 봐요.`}</p>`; },
         scene:S=>{ const t=TOL[S.tol], e=te(gn(S)), h=v=>40*(Math.log10(v)+4), a=bar("now",-110,0,h(e),1,{m:e<=t?"green":"bad",w:90,d:80}), b=bar("goal",140,0,h(t),1,{m:"sun",w:90,d:80}); return {B:[a,b],L:[above(a,`지금 ${err(e)}`,{tone:e<=t?"ok":"bad"}),above(b,`목표 ${t}`,{tone:"sun"}),under(a,`${num(gn(S))}걸음`),under(b,"한 칸 = 10배")],V:[[140,0,200]]}; }}
      ]};
    function gn(S){ return [1,2,3,4,5,7,9,11,13,16,20,30,50,70,100,120,136,150,200,300,400,500,700,1000,1200,1360,1500,2000,3000,5000,10000][S.gn]; }
  })();

  /* ───── 4. 더 똑똑한 한 걸음 ───── */
  const midpoint=(()=>{
    const HS=[1,.5,.25], TOL=[.1,.01,.001,.0001], Q=[["y′ = 2",()=>2,u=>1+2*u,"곧은 선"],["y′ = 2x",u=>2*u,u=>1+u*u,"포물선"],["y′ = y",F,Math.exp,"점점 가팔라짐"]];
    const HAND=[["두 번째 걸음의 첫 기울기 k1",1.625],["중간 값 y + 0.25 × k1",2.03125],["새 y = y + 0.5 × 중간 기울기",2.640625]];
    const me=n=>E-end("mid",n), ee=n=>E-end("euler",n);
    return {id:"midpoint-heun",title:"더 똑똑한 한 걸음",sub:"기울기를 한 번 더 재면 훨씬 정확해져요.",legend:SIM,key:"호인 방법 개선된 오일러 중점 방법 2차 룽게쿠타",
      init:()=>({step:0,a:0,b:0,hk:0,dbl:1,tl:1,q:2,got:0,log:[]}),
      acts:{a:S=>{ S.a=(S.a+1)%4; },b:S=>{ S.b=(S.b+1)%4; },dbl:S=>{ S.dbl=(S.dbl+1)%6; },
        hand:(S,t)=>{ if(S.got>=3||!String(t).trim()) return; const [,want]=HAND[S.got], ok=Math.abs(parse(t)-want)<.011; S.log=[...S.log,{c:"cmd",t:String(t)},{c:ok?"out":"err",t:ok?`맞아요. ${tidy(want)}`:"다시 계산해 봐요"}].slice(-4); if(ok) S.got++; },
        clear:S=>{ S.log=[]; S.got=0; }},
      goals:[["처음과 끝 기울기의 평균",0],["중간 지점의 기울기",1],["오일러와 견주기",2],["오차가 h²로 줄어듦",3],["값어치 따져 보기",4]],
      hud:S=>{ const s=S.step;
        if(s===0||s===1){ const k=s?S.b:S.a; return [["h","1",0],["새 y",k===3?"2.5":"?",1],["정확한 값",f3(E),0]]; }
        if(s===2){ const n=1/HS[S.hk]; return [["오일러 오차",f3(ee(n)),0],["중점 오차",f3(me(n)),1]]; }
        if(s===3) return [["걸음 수",2**S.dbl,0],["중점 오차",err(me(2**S.dbl)),1]];
        if(s===4){ const t=TOL[S.tl]; return [["오일러 계산",num(need("euler",t))+"번",0],["중점 계산",num(2*need("mid",t))+"번",1]]; }
        if(s===5){ const [,f,g]=Q[S.q]; return [["오일러 오차",f3(Math.abs(g(1)-end("euler",4,f))),0],["중점 오차",f3(Math.abs(g(1)-end("mid",4,f))),1]]; }
        return [["맞힌 칸",S.got+" / 3",1]]; },
      steps:[
        {n:"끝과 평균",k:"직접 해보기",h:"처음과 끝 기울기를 섞어요",
         b:`<p>오일러는 <b>출발점 기울기</b>만 믿어요. 끝에서도 재서 둘의 평균으로 가 봐요. y′ = y, h = 1이에요.</p>`,
         c:S=>ctl(act("a",["① 처음 기울기 재기","② 끝 기울기 재기","③ 평균으로 걷기","처음부터"][S.a]))+`<p>${["버튼을 차례로 눌러요.","처음 기울기 k1 = <b>1</b>. 이대로 가면 y = 2예요.","y = 2에서 끝 기울기 k2 = <b>2</b>예요.","(1 + 2) ÷ 2 = 1.5. 새 y = 1 + 1 × 1.5 = <b>2.5</b>예요."][S.a]}</p>`,
         r:`이 방법을 <b>호인 방법</b>(개선된 오일러)이라고 해요. 2보다 2.5가 2.718에 훨씬 가까워요.`,
         scene:S=>{ const k=S.a; return graph({xr:[0,1.2],yr:[0,4],xt:[0,.5,1],yt:[0,1,2,3,4],curves:[exact(1.2),...(k>0?[{v:[[0,1],[1,2]],c:k===3?"#9fc0e8":BLUE,w:4}]:[]),...(k>1?[{v:[[.8,1.6],[1.2,2.4]],c:ORANGE,w:5}]:[]),...(k>2?[{v:[[0,1],[1,2.5]],c:GREEN,w:5}]:[])],dots:[{at:[0,1],c:ORANGE,r:8},...(k>0?[{at:[1,2],c:BLUE,r:7}]:[]),...(k>2?[{at:[1,2.5],c:GREEN,r:8}]:[])],keys:[["정확한 곡선",GRAY],["처음 기울기",BLUE],["끝 기울기",ORANGE],["평균으로 걷기",GREEN]]}); }},
        {n:"중간 지점",k:"직접 해보기",h:"가운데에서 기울기를 재요",
         b:`<p>다른 방법도 있어요. <b>반 걸음</b>만 먼저 가서 거기 기울기를 재고, 처음부터 그 기울기로 가요.</p>`,
         c:S=>ctl(act("b",["① 반 걸음 가기","② 중간 기울기 재기","③ 그 기울기로 걷기","처음부터"][S.b]))+`<p>${["버튼을 차례로 눌러요.","반 걸음: 1 + 0.5 × 1 = <b>1.5</b>","y = 1.5의 기울기는 <b>1.5</b>예요.","새 y = 1 + 1 × 1.5 = <b>2.5</b>예요."][S.b]}</p>`,
         r:`<b>중점 방법</b>이에요. y′ = y 같은 일차식에서는 앞 방법과 값이 같고, 다른 식에서는 조금 달라요.`,
         scene:S=>{ const k=S.b; return graph({xr:[0,1.2],yr:[0,4],xt:[0,.5,1],yt:[0,1,2,3,4],curves:[exact(1.2),...(k>0?[{v:[[0,1],[.5,1.5]],c:BLUE,w:4}]:[]),...(k>1?[{v:[[.3,1.2],[.7,1.8]],c:ORANGE,w:6}]:[]),...(k>2?[{v:[[0,1],[1,2.5]],c:GREEN,w:5}]:[])],dots:[{at:[0,1],c:ORANGE,r:8},...(k>0?[{at:[.5,1.5],c:ORANGE,r:7}]:[]),...(k>2?[{at:[1,2.5],c:GREEN,r:8}]:[])],keys:[["정확한 곡선",GRAY],["반 걸음",BLUE],["중간 기울기",ORANGE],["진짜 걸음",GREEN]]}); }},
        {n:"견주기",k:"직접 해보기",h:"같은 걸음으로 겨뤄 봐요",
         b:`<p>x = 1까지 같은 h로 걸어요. 오일러와 중점 방법 중 누가 2.718에 가까울까요?</p>`,
         c:S=>{ const n=1/HS[S.hk]; return ctl(picks("걸음 크기 h","hk",HS.map(tidy),S.hk))+`<p>오일러 <b>${f3(end("euler",n))}</b>, 중점 <b>${f3(end("mid",n))}</b>. 중점의 오차가 약 <b>${f2(ee(n)/me(n))}분의 1</b>이에요.</p>`; },
         scene:S=>{ const n=1/HS[S.hk], a=end("euler",n), b=end("mid",n), r=bars([[`오일러 ${f3(a)}`,a,"acc"],[`중점 ${f3(b)}`,b,"green","ok"],[`정확 ${f3(E)}`,E,"off"]],75,{sp:170}); return {B:r.B,L:r.L,V:[[170,0,250]]}; }},
        {n:"제곱 법칙",k:"직접 해보기",h:"h를 반으로, 오차는 4분의 1",
         b:`<p>걸음 수를 두 배씩 늘리며 중점 방법의 오차를 재요. 앞 오차를 지금 오차로 나눠 봐요.</p>`,
         c:S=>{ const from=Math.max(0,S.dbl-2); return ctl(act("dbl",S.dbl===5?"처음부터":"걸음 수 두 배"))+table(["걸음","오차","앞÷지금"],seq(S.dbl-from+1,i=>{ const k=from+i; return [2**k,err(me(2**k)),k?f2(me(2**(k-1))/me(2**k)):"–"]; })); },
         r:`나눈 값이 <b>4</b>에 다가가요. 오차가 h²에 비례하는 <b>2차 방법</b>이에요.`,
         scene:S=>{ const B=seq(S.dbl+1,i=>bar("m"+i,-260+i*104,0,me(2**i),900,{m:i===S.dbl?"sun":"green",w:56,d:56})); return {B,L:B.map((b,i)=>under(b,`${2**i}`)).concat([above(B[S.dbl],`오차 ${err(me(2**S.dbl))}`,{tone:"sun",dy:-72})]),V:[[-260,0,0],[260,0,230]]}; }},
        {n:"값어치",k:"직접 해보기",h:"두 번 계산해도 이득일까요?",
         b:`<p>중점 방법은 한 걸음에 기울기를 <b>두 번</b> 계산해요. 같은 목표 오차에 드는 총 횟수를 견줘요.</p>`,
         c:S=>{ const t=TOL[S.tl], a=need("euler",t), b=need("mid",t); return ctl(picks("목표 오차","tl",TOL.map(String),S.tl))+table(["방법","걸음","계산"],[["오일러",num(a),num(a)],["중점",num(b),num(2*b)]])+`<p>중점이 약 <b>${num(a/(2*b))}배</b> 적게 일해요.</p>`; },
         r:`목표가 엄격할수록 차이가 벌어져요. 아주 거친 어림이면 차이가 작아요.`,
         scene:S=>{ const t=TOL[S.tl], a=need("euler",t), b=2*need("mid",t), h=v=>50*Math.log10(v)+8, x=bar("ce",-110,0,h(a),1,{m:"acc",w:90,d:80}), y=bar("cm",140,0,h(b),1,{m:"green",w:90,d:80}); return {B:[x,y],L:[above(x,`${num(a)}번`,{tone:"mute"}),above(y,`${num(b)}번`,{tone:"ok"}),under(x,"오일러"),under(y,"중점 (한 칸 10배)")],V:[[140,0,260]]}; }},
        {n:"어떤 식?",k:"직접 해보기",h:"어떤 식에서 이득이 클까요?",
         b:`<p>y(0) = 1에서 x = 1까지 h = 0.25로 걸어요. 식을 바꾸며 두 방법의 오차를 비교해요.</p>`,
         c:S=>ctl(picks("식","q",Q.map(q=>q[0]),S.q))+`<p>${["기울기가 그대로예요. 둘 다 정확해서 <b>더 계산할 까닭이 없어요.</b>","기울기가 고르게 늘어요. 중점은 정확하고 오일러만 틀려요. <b>이득이 커요.</b>","곡선이 점점 휘어요. 중점이 훨씬 가까워 <b>이득이 커요.</b>"][S.q]}</p>`,
         r:`기울기가 <b>변하는 식</b>일수록 한 번 더 재는 값어치가 있어요.`,
         scene:S=>{ const [,f,g,t]=Q[S.q], a=path("euler",.25,4,f), b=path("mid",.25,4,f); return graph({xr:[0,1],yr:[0,4],xt:[0,.25,.5,.75,1],yt:[0,1,2,3,4],curves:[{v:curve(g,0,1),c:GRAY,w:8},{v:a,c:BLUE,w:3},{v:b,c:GREEN,w:3,dash:S.q===0}],dots:[...a.map(q=>({at:q,c:BLUE})),...b.map(q=>({at:q,c:GREEN,r:4}))],keys:[["정확: "+t,GRAY],["오일러",BLUE],["중점",GREEN]]}); }},
        {n:"손계산",k:"직접 해보기",h:"둘째 걸음을 직접 해 봐요",
         b:`<p>y′ = y, h = 0.5의 중점 방법이에요. 첫 걸음으로 <b>y = 1.625</b>가 됐어요. 이어서 입력해요.</p>`,
         c:S=>term(S.log.length?S.log:[{c:"note",t:"소수 둘째 자리까지 쓰고 엔터"}],"hand",S.got<3?"값 =":"끝")+ctl(act("clear","지우고 다시",1))+`<p>${S.got<3?`지금 구할 것: <b>${HAND[S.got][0]}</b>`:"x = 1에서 약 2.64예요. 오일러의 2.25보다 훨씬 가까워요."}</p>`,
         scene:S=>{ const names=["k1","중간 값","새 y"], B=HAND.map(([,v],i)=>tile("hc"+i,-200+i*200,0,i<S.got?tidy(+v.toFixed(3)):"?",{w:110,h:80,m:i<S.got?"green":i===S.got?"sun":"white"})); return {B,L:B.map((b,i)=>under(b,names[i])),W:[{...link(B[0],B[1]),arrow:1},{...link(B[1],B[2]),arrow:1}],V:[[0,0,170]]}; }}
      ]};
  })();

  /* ───── 5. 룽게쿠타 ───── */
  const rk=(()=>{
    const K=[1,1.5,1.75,2.75], W=[["1·2·2·1",[1,2,2,1]],["1·1·1·1",[1,1,1,1]],["처음만",[1,0,0,0]],["끝만",[0,0,0,1]]];
    const M=[["오일러","euler",1],["끝 평균","heun",2],["중점","mid",2],["RK4","rk4",4]], HS=[1,.5,.25], TOL=[.1,.01,.001,.0001];
    const re=n=>Math.abs(E-end("rk4",n)), wy=w=>1+K.reduce((s,k,i)=>s+k*w[i],0)/w.reduce((a,b)=>a+b);
    // 반 걸음 두 번과 비교해서 걸음을 스스로 정해요 (x = 0부터 3까지)
    const adapt=memo(t=>{ const out=[]; let x=0, y=1, h=1; while(x<3-1e-9&&out.length<200){ const s=Math.min(h,3-x), one=STEP.rk4(F,x,y,s), two=STEP.rk4(F,x+s/2,STEP.rk4(F,x,y,s/2),s/2); if(Math.abs(two-one)>t){ h=s/2; continue; } out.push([x,s]); x+=s; y=two; if(Math.abs(two-one)<t/32) h=s*2; else h=s; } return {out,y}; });
    // 중력처럼 가운데로 당기는 규칙: 가속도 = −위치 ÷ 거리³. 원 궤도 한 바퀴의 길이는 2π예요.
    const orbit=memo((how,n)=>{ const g=s=>{ const r=Math.hypot(s[0],s[1])**3; return [s[2],s[3],-s[0]/r,-s[1]/r]; }, add=(s,k,c)=>s.map((v,i)=>v+c*k[i]), h=2*Math.PI/n; let s=[1,0,0,1]; const out=[[1,0]]; for(let i=0;i<n;i++){ const a=g(s); if(how==="euler") s=add(s,a,h); else { const b=g(add(s,a,h/2)), c=g(add(s,b,h/2)), d=g(add(s,c,h)); s=s.map((v,j)=>v+h*(a[j]+2*b[j]+2*c[j]+d[j])/6); } out.push([s[0],s[1]]); } return {out,r:Math.hypot(s[0],s[1])}; });
    const ON=[20,50,200];
    const PICK=[["공책에서 흐름만 어림해요",["오일러 큰 걸음","걸음 100만 번","답 없음"],0,"대강 볼 때는 간단한 것이 좋아요"],["긴 궤도를 정밀하게 계산해요",["오일러 큰 걸음","걸음 조절 RK","눈대중"],1,"오차를 보며 걸음을 바꿔요"],["급히 변해서 값이 폭발해요",["걸음을 더 키우기","걸음 줄이거나 전용 방법","결과 그냥 쓰기"],1,"이런 식엔 암시적 방법도 써요"]];
    return {id:"rk4",title:"룽게쿠타: 기울기를 네 번 재서 평균",sub:"한 걸음을 꼼꼼히 살피면 걸음이 커도 정확해요.",legend:SIM,key:"룽게쿠타 RK4 4차 적응 걸음 궤도",
      init:()=>({step:0,k:0,w:0,m:3,hk:0,dbl:1,tl:1,om:0,on:0,pi:0,say:-1}),
      acts:{k:S=>{ S.k=(S.k+1)%5; },dbl:S=>{ S.dbl=(S.dbl+1)%6; },pick:(S,t)=>{ S.say=PICK[S.pi][1].indexOf(t); },nextp:S=>{ S.pi=(S.pi+1)%PICK.length; S.say=-1; }},
      goals:[["기울기 네 개 구하기",0],["1·2·2·1 평균",1],["네 방법 견주기",2],["오차 4제곱 감각",3],["알맞은 방법 고르기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["구한 기울기",S.k+" / 4",1]];
        if(s===1) return [["새 y",f4(wy(W[S.w][1])),1],["정확한 값",f4(E),0]];
        if(s===2){ const [n,how,c]=M[S.m], N=1/HS[S.hk]; return [["기울기 계산",c*N+"번",0],["오차",err(Math.abs(E-end(how,N))),1]]; }
        if(s===3) return [["걸음 수",2**S.dbl,0],["RK4 오차",err(re(2**S.dbl)),1]];
        if(s===4){ const a=adapt(TOL[S.tl]); return [["걸음 수",a.out.length,1],["x = 3의 y",f3(a.y),0]]; }
        if(s===5){ const o=orbit(S.om?"rk4":"euler",ON[S.on]); return [["한 바퀴 걸음",ON[S.on],0],["가운데까지 거리",f3(o.r),1]]; }
        return [["상황",`${S.pi+1} / ${PICK.length}`,1]]; },
      steps:[
        {n:"네 기울기",k:"직접 해보기",h:"기울기를 네 번 재요",
         b:`<p>y′ = y, h = 1의 한 걸음이에요. 처음, 가운데 두 번, 끝에서 <b>k1~k4</b>를 차례로 구해요.</p>`,
         c:S=>ctl(act("k",S.k===4?"처음부터":`k${S.k+1} 구하기`))+`<p>${["처음 값은 y = 1이에요.","k1 = 출발점 기울기 = <b>1</b>","k2: k1로 반 걸음, 1 + 0.5×1 = <b>1.5</b>","k3: k2로 다시 반 걸음, 1 + 0.5×1.5 = <b>1.75</b>","k4: k3로 한 걸음, 1 + 1×1.75 = <b>2.75</b>"][S.k]}</p>`,
         r:`뒤의 기울기는 <b>바로 앞 기울기</b>로 더듬어 간 자리에서 재요.`,
         scene:S=>{ const n=S.k, pt=[[0,1],[.5,1.5],[.5,1.75],[1,2.75]], col=[BLUE,ORANGE,PURPLE,RED]; return graph({xr:[0,1.3],yr:[0,4],xt:[0,.5,1],yt:[0,1,2,3,4],curves:[exact(1.3),...pt.slice(0,n).map(([u,v],i)=>({v:[[u-.13,v-.13*K[i]],[u+.13,v+.13*K[i]]],c:col[i],w:6})),...(n>1?[{v:[[0,1],pt[n-1]],c:col[n-2],w:2,dash:1}]:[])],dots:pt.slice(0,n).map((q,i)=>({at:q,c:col[i],r:7})),marks:pt.slice(0,n).map(([u,v],i)=>({at:[u,v],t:"k"+(i+1),c:col[i],dx:20,dy:i===1?16:-8})),keys:[["정확한 곡선",GRAY]]}); }},
        {n:"가중 평균",k:"직접 해보기",h:"가운데 둘을 두 배로 쳐요",
         b:`<p>네 기울기를 <b>1·2·2·1</b> 비율로 섞고 6으로 나눠요. 다른 비율과 견줘 보세요.</p>`,
         c:S=>{ const [,w]=W[S.w], y=wy(w); return ctl(picks("섞는 비율","w",W.map(x=>x[0]),S.w))+`<p>평균 기울기 <b>${f4(y-1)}</b>, 새 y = <b>${f4(y)}</b>. 오차는 ${f4(Math.abs(E-y))}예요.</p>`; },
         r:`1·2·2·1은 보기 좋아서가 아니라, 낮은 차수의 오차가 <b>서로 지워지게</b> 고른 비율이에요.`,
         scene:S=>{ const [,w]=W[S.w], B=K.map((k,i)=>bar("k"+i,-225+i*150,0,k,60,{m:w[i]?["acc","sun","violet","bad"][i]:"off"})); return {B,L:B.map((b,i)=>above(b,`k${i+1} = ${K[i]}`,{tone:"mute"})).concat(B.map((b,i)=>under(b,`×${w[i]}`,{tone:w[i]>1?"sun":"mute"}))),V:[[225,0,230]]}; }},
        {n:"네 방법",k:"직접 해보기",h:"같은 문제로 대결해요",
         b:`<p>y′ = y, y(0) = 1, 목표는 x = 1이에요. 방법과 걸음을 바꾸며 <b>오차와 계산 횟수</b>를 봐요.</p>`,
         c:S=>{ const [n,how,c]=M[S.m], N=1/HS[S.hk]; return ctl(picks("방법","m",M.map(x=>x[0]),S.m)+GAP+picks("걸음 크기 h","hk",HS.map(tidy),S.hk))+`<p>${n}: 답 <b>${f4(end(how,N))}</b>, 기울기 ${c*N}번으로 오차 <b>${err(Math.abs(E-end(how,N)))}</b>예요.</p>`; },
         r:`RK4의 h = 1(계산 4번)이 오일러 16걸음(오차 0.080)보다 정확해요.`,
         scene:S=>{ const N=1/HS[S.hk], h=v=>36*(Math.log10(v)+5), B=M.map(([n,how],i)=>bar("mm"+i,-225+i*150,0,h(Math.max(2e-5,Math.abs(E-end(how,N)))),1,{m:i===S.m?"sun":"acc"})); return {B,L:B.map((b,i)=>above(b,err(Math.abs(E-end(M[i][1],N))),{tone:i===S.m?"sun":"mute"})).concat(B.map((b,i)=>under(b,M[i][0]))).concat([{id:"sc",x:0,y:150,z:0,dy:30,text:"오차 막대: 한 칸 = 10배",tone:"mute"}]),V:[[225,0,230]]}; }},
        {n:"4제곱",k:"직접 해보기",h:"h를 반으로, 오차는 16분의 1",
         b:`<p>RK4의 걸음 수를 두 배씩 늘려요. 앞 오차 ÷ 지금 오차가 어디로 가는지 보세요.</p>`,
         c:S=>{ const from=Math.max(0,S.dbl-2); return ctl(act("dbl",S.dbl===5?"처음부터":"걸음 수 두 배"))+table(["걸음","오차","앞÷지금"],seq(S.dbl-from+1,i=>{ const k=from+i; return [2**k,err(re(2**k)),k?f2(re(2**(k-1))/re(2**k)):"–"]; })); },
         r:`<b>16</b>(= 2⁴)에 다가가요. 그래서 4차 방법이에요. 너무 잘게 하면 컴퓨터의 반올림 오차가 보여요.`,
         scene:S=>{ const h=v=>28*(Math.log10(v)+8), B=seq(S.dbl+1,i=>bar("r"+i,-260+i*104,0,h(re(2**i)),1,{m:i===S.dbl?"sun":"violet",w:56,d:56})); return {B,L:B.map((b,i)=>under(b,`${2**i}`)).concat([above(B[S.dbl],`오차 ${err(re(2**S.dbl))}`,{tone:"sun",dy:-72}),{id:"sc",x:0,y:150,z:0,dy:30,text:"막대 한 칸 = 10배",tone:"mute"}]),V:[[-260,0,0],[260,0,200]]}; }},
        {n:"걸음 조절",k:"직접 해보기",h:"프로그램이 걸음을 골라요",
         b:`<p>한 걸음과 반 걸음 두 번의 답이 <b>많이 다르면</b> 걸음을 반으로, 거의 같으면 두 배로 해요.</p>`,
         c:S=>{ const a=adapt(TOL[S.tl]), hs=a.out.map(q=>q[1]); return ctl(picks("허용하는 차이","tl",TOL.map(String),S.tl))+`<p>x = 3까지 <b>${a.out.length}걸음</b>. 가장 작은 걸음은 ${tidy(Math.min(...hs))}, 가장 큰 걸음은 ${tidy(Math.max(...hs))}예요.</p>`; },
         r:`<b>적응 걸음</b>이라고 해요. 널리 쓰는 도구는 4차와 5차 결과를 견주는 방식도 많이 써요.`,
         scene:S=>{ const a=adapt(TOL[S.tl]), p=a.out.map(([u])=>[u,Math.exp(u)]); p.push([3,Math.exp(3)]); return graph({xr:[0,3],yr:[0,22],xt:[0,1,2,3],yt:[0,5,10,15,20],curves:[{v:curve(Math.exp,0,3),c:GRAY},...p.slice(0,-1).map(([u,v],i)=>({v:[[u,0],[u,v]],c:i%2?"#f0c27a":"#9fc0e8",w:2}))],dots:p.map(q=>({at:q,c:BLUE,r:a.out.length>20?3:5})),keys:[["걸음이 끝난 자리",BLUE]]}); }},
        {n:"궤도",k:"직접 해보기",h:"작은 규칙으로 도는 길 그리기",
         b:`<p>“가운데로 당기고, 멀수록 약하게.” 이 규칙대로면 <b>달 같은 원 궤도</b>가 나와야 해요.</p>`,
         c:S=>{ const o=orbit(S.om?"rk4":"euler",ON[S.on]); return ctl(picks("방법","om",["오일러","RK4"],S.om)+GAP+picks("한 바퀴 걸음 수","on",ON.map(String),S.on))+`<p>${Math.abs(o.r-1)<.02?`한 바퀴 뒤 거리 <b>${f3(o.r)}</b>. 거의 제자리로 돌아와요.`:o.r>1?`거리가 1에서 <b>${f3(o.r)}</b>로 멀어졌어요. 없어야 할 소용돌이예요.`:`거리가 <b>${f3(o.r)}</b>로 줄었어요. 걸음이 거칠어요.`}</p>`; },
         r:`실제 달 계산은 태양 같은 다른 힘도 넣고, 긴 시간에는 궤도에 맞춘 전용 방법도 써요.`,
         scene:S=>{ const o=orbit(S.om?"rk4":"euler",ON[S.on]); return graph({bw:390,bh:362,xr:[-2.6,2.6],yr:[-2.6,2.6],xt:[-2,-1,0,1,2],yt:[-2,-1,1,2],curves:[{v:seq(73,i=>[Math.cos(i*Math.PI/36),Math.sin(i*Math.PI/36)]),c:GRAY,w:2,dash:1},{v:o.out,c:S.om?GREEN:RED,w:3}],dots:[{at:[0,0],c:ORANGE,r:13},{at:o.out.at(-1),c:S.om?GREEN:RED,r:8}]}); }},
        {n:"방법 고르기",k:"직접 해보기",h:"일에 맞는 방법을 골라요",
         b:`<p>가장 정교한 방법이 늘 답은 아니에요. <b>목적과 식의 성격</b>을 보고 골라요.</p>`,
         c:S=>{ const [q,o,good,why]=PICK[S.pi]; return ctl(`<div class="lb">${q}</div><div class="picks">${o.map(t=>run("pick",t)).join("")}</div>`+GAP+act("nextp","다음 상황",1))+`<p>${S.say<0?"골라 보세요.":S.say===good?`<b>좋아요.</b> ${why}.`:"<b>더 나은 선택이 있어요.</b> 목적을 다시 봐요."}</p>`; },
         r:`어떤 방법이든 걸음을 반으로 줄여 보고, 답이 <b>거의 그대로인지</b> 확인하면 좋아요.`,
         scene:S=>{ const [,o,good]=PICK[S.pi], c=part(["doc","globe","monitor"][S.pi],"sit"+S.pi,-200,0,S.pi===0?{w:90,d:30,h:110}:S.pi===2?{st:"bad",data:[.5,.6,.4,.8,.1,1,0]}:{}), B=o.map((t,i)=>tile("pk"+i,120,(i-1)*120,t,{w:200,h:56,fs:15,m:S.say===i?(i===good?"green":"bad"):"white"})); return {B:[c,...B],L:[under(c,["공책 어림","긴 궤도","값이 폭발"][S.pi])],V:[[120,-190,70],[120,190,0]]}; }}
      ]};
  })();

  return [separate,eulerm,steperr,midpoint,rk];
})();
