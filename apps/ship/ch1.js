"use strict";
/* ═════════ 1장 뜨고 기울어도 서는 배 ═════════
   예시 배: 길이 100m, 폭 24m, 깊이 12m인 상자 모양. 좌우는 배 가운데가 0, 높이는 배 바닥(K)이 0. */

/* ───────── 새 부품 셋: 단면, 옆모습, 그래프 (화면에 평평하게 그려서 각도가 그대로 보여요) ───────── */
{
  const f=v=>v.toFixed(1), path=a=>"M"+a.map(q=>f(q[0])+" "+f(q[1])).join("L")+"Z";
  const poly=(a,fill,st="")=>a.length>2?`<path d="${path(a)}" style="fill:${fill};${st}"/>`:"";
  const ln=(a,c,w=2,dash="")=>`<path class="i" d="M${a.map(q=>f(q[0])+" "+f(q[1])).join("L")}" style="fill:none;stroke:${c};stroke-width:${w}${dash?`;stroke-dasharray:${dash}`:""}"/>`;
  const tx=(t,a,b,s=15,c="var(--ink)",an="middle")=>`<text x="${f(a)}" y="${f(b)}" font-size="${s}" style="fill:${c};text-anchor:${an};stroke:var(--stage);stroke-width:4;paint-order:stroke">${t}</text>`;
  const dot=(a,c,r=6)=>`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r}" style="fill:${c}"/>`;
  const arrow=(a,b,c,w=4)=>{ const g=Math.atan2(b[1]-a[1],b[0]-a[0]), h=k=>[b[0]-11*Math.cos(g+k),b[1]-11*Math.sin(g+k)]; return ln([a,b],c,w)+poly([b,h(.5),h(-.5)],c,"stroke:none"); };
  // 높이 h 아래만 남기기, 넓이와 가운데
  const clip=(a,h)=>{ const out=[]; a.forEach((p,i)=>{ const q=a[(i+1)%a.length], pi=p[1]<=h, qi=q[1]<=h; if(pi) out.push(p); if(pi!==qi){ const t=(h-p[1])/(q[1]-p[1]); out.push([p[0]+(q[0]-p[0])*t,h]); } }); return out; };
  const cen=a=>{ let A=0,X=0,Y=0; a.forEach((p,i)=>{ const q=a[(i+1)%a.length], k=p[0]*q[1]-q[0]*p[1]; A+=k; X+=(p[0]+q[0])*k; Y+=(p[1]+q[1])*k; }); A/=2; return A?{A:Math.abs(A),x:X/(6*A),y:Y/(6*A)}:{A:0,x:0,y:0}; };
  const hullPts=(kind,bm,dp)=>{ const w=bm/2; if(kind==="vee") return [[0,0],[w,dp],[-w,dp]]; if(kind==="round"){ const R=Math.min(w,dp); return [...Array.from({length:41},(_,i)=>{ const a=Math.PI*(1+i/40); return [w*Math.cos(a),R+R*Math.sin(a)]; }),[w,dp],[-w,dp]]; } return [[-w,0],[w,0],[w,dp],[-w,dp]]; };
  // 배를 th(라디안)만큼 오른쪽으로 기울였을 때: 물 높이 h, 부심 B(세계 좌표)
  const float=(pts0,area,th)=>{ const c=Math.cos(th), s=Math.sin(th), rot=([u,v])=>[u*c+v*s,-u*s+v*c], w=pts0.map(rot); let lo=Math.min(...w.map(q=>q[1])), hi=Math.max(...w.map(q=>q[1])); for(let i=0;i<40;i++){ const m=(lo+hi)/2; cen(clip(w,m)).A<area?lo=m:hi=m; } const wet=clip(w,lo), g=cen(wet); return {w,h:lo,wet,bx:g.x,by:g.y,rot}; };
  const solve=memo((kind,bm,dp,area,deg)=>{ const r=float(hullPts(kind,+bm,+dp),+area,deg*Math.PI/180); return {h:r.h,bx:r.bx,by:r.by}; });
  ART.ship1Sec=(w,d,h,o)=>{
    const bm=o.bm||24, dp=o.dp||12, kind=o.kind||"box", area=o.area??144, deg=o.heel||0, th=deg*Math.PI/180, sc=o.sc||14, half=o.half||280;
    const r=float(hullPts(kind,bm,dp),area,th), x0=dp/2*Math.sin(th), S0=([a,b])=>[(a-x0)*sc,-(b-r.h)*sc], S1=q=>S0(r.rot(q));
    const amp=(o.wave||0)/2*sc, sea=a=>amp?-amp*Math.cos((a-bm/2*sc)/55):0, surf=Array.from({length:57},(_,i)=>{ const a=-half+i*half/28; return [a,sea(a)]; }), deep=o.bed?o.bed*sc:(r.h-Math.min(...r.w.map(q=>q[1])))*sc+24;
    let s=poly([...surf,[half,deep],[-half,deep]],"rgba(80,150,220,.16)","stroke:none");
    if(o.bed) s+=poly([[-half,deep],[half,deep],[half,deep+14],[-half,deep+14]],"#b8925b");
    s+=poly(r.w.map(S0),"#dfe6ee")+poly(r.wet.map(S0),"#c9725a")+(o.above?poly(clip(r.w.map(([a,b])=>[a,-b]),-r.h).map(([a,b])=>S0([a,-b])),"#a8dcb6"):"");
    const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
    if(o.tank){ const {n=1,fill=.5,wid=20}=o.tank, b=wid/n; for(let i=0;i<n;i++){ const q=box(-wid/2+i*b,1,-wid/2+(i+1)*b,5), wq=q.map(r.rot); s+=poly(q.map(S1),"#f7fafd"); if(fill>0){ let lo=Math.min(...wq.map(p=>p[1])), hi=Math.max(...wq.map(p=>p[1])); for(let k=0;k<36;k++){ const m=(lo+hi)/2; cen(clip(wq,m)).A<b*4*fill?lo=m:hi=m; } const wat=clip(wq,lo), g=cen(wat); s+=poly(wat.map(S0),"#4aa3e0","stroke:none")+(fill<1?dot(S0([g.x,g.y]),"#14456e",4):""); } s+=poly(q.map(S1),"none"); } }
    for(const [cx,cz,cw,ch,col,name,drag] of o.cargo||[]){ const q=box(cx-cw/2,cz-ch/2,cx+cw/2,cz+ch/2).map(S1), m=S1([cx,cz]); const g=poly(q,col||"var(--sun)")+(name?tx(name,m[0],m[1],13,"#23211d"):""); s+=drag?`<g data-s1drag="${drag}" data-f="${sc}|${th}|${x0}|${r.h}" style="cursor:grab;touch-action:none">${g}</g>`:g; }
    s+=poly([...surf,[half,deep],[-half,deep]],"rgba(60,135,215,.22)","stroke:none")+ln(surf,"#2f7fc1",2.5);
    const show=o.show||"", G=o.kg!==undefined?S1([o.gx||0,o.kg]):null, B=S0([r.bx,r.by]);
    if(o.center) s+=ln([S1([0,-.5]),S1([0,Math.max(dp+1.5,o.mast||0)])],"var(--ink3)",1.6,"6 5");
    if(show.includes("L")) s+=ln([B,[B[0],Math.min(B[1]-110,S0([0,r.h])[1]-(dp+1)*sc*.75)]],"#2867b8",2,"5 4");
    if(G&&show.includes("Z")){ const Z=[B[0],G[1]]; if(Math.abs(Z[0]-G[0])>3) s+=ln([G,Z],"var(--sun-d)",6)+dot(Z,"var(--sun-d)",4)+tx("Z",Z[0]+(Z[0]>G[0]?13:-13),Z[1]-12,15); }
    if(show.includes("F")){ s+=arrow(B,[B[0],B[1]-52],"#2867b8"); if(G) s+=arrow(G,[G[0],G[1]+52],"var(--bad)"); }
    if(show.includes("B")) s+=dot(B,"#2867b8")+tx("B",B[0]+17,B[1]+8,17);
    if(show.includes("M")&&Math.abs(deg)>.4){ const km=r.bx/Math.sin(th), M=S1([0,km]); s+=dot(M,"#8e72c9")+tx("M",M[0]+17,M[1]-4,17); }
    if(o.km!==undefined){ const M=S1([0,o.km]); s+=dot(M,"#8e72c9")+tx("M",M[0]+17,M[1]-4,17); }
    if(G&&show.includes("G")) s+=dot(G,"var(--bad)")+tx("G",G[0]-17,G[1]-2,17);
    if(show.includes("K")){ const K=S1([0,0]); s+=dot(K,"var(--ink)",4)+tx("K",K[0],K[1]+14,15); }
    if(o.dim){ const a=-bm/2*sc-18, T=r.h*sc, F=(dp-r.h)*sc; s+=arrow([a,T/2],[a,0],"var(--ink)",2)+arrow([a,T/2],[a,T],"var(--ink)",2)+tx(`흘수 ${r.h.toFixed(o.dim)}m`,a-8,T/2,15,"var(--ink)","end"); if(F>12) s+=arrow([a,-F/2],[a,-F],"var(--ink)",2)+arrow([a,-F/2],[a,0],"var(--ink)",2)+tx(`건현 ${(dp-r.h).toFixed(o.dim)}m`,a-8,-F/2,15,"var(--ink)","end"); }
    if(o.turn){ const c=[o.turnAt??half-70,-118], R=24, dir=o.turn>0?-1:1, col=o.back?"#3b8152":"var(--bad)", a0=-Math.PI/2-dir*2.2, pt=a=>[c[0]+R*Math.cos(a),c[1]+R*Math.sin(a)], arc=Array.from({length:21},(_,i)=>pt(a0+dir*i*.2)); s+=ln(arc,col,5)+arrow(arc[19],pt(a0+dir*4.35),col,5); }
    return s;
  };
  // 옆모습. mark만 주면 만재흘수선 표시를 크게 그려요
  const LINES=[["TF",6.275,-1],["F",6.15,-1],["T",6.125,1],["S",6,1],["W",5.875,1],["WNA",5.825,1]];
  ART.ship1Side=(w,d,h,o)=>{
    const T=o.draft??6, L=o.len||100;
    if(o.mark){ const k=420, base=o.base||6, Y=v=>(base-v)*k;let s=poly([[-200,-150],[200,-150],[200,120],[-200,120]],"#dfe6ee");
      if(o.draft!==undefined){ const y=Math.max(-150,Math.min(120,Y(T))); s+=poly([[-200,y],[200,y],[200,120],[-200,120]],"rgba(60,135,215,.3)","stroke:none")+ln([[-200,y],[200,y]],"#2f7fc1",3); }
      if(o.ruler){ for(let i=0;i<=10;i++){ const v=base-.2+i*.05, y=Y(v), big=i%2===0; s+=ln([[-40,y],[big?0:-20,y]],"#23211d",big?2.5:1.2); if(big) s+=tx(v.toFixed(1)+"m",-72,y,14,"#23211d"); } return s; }
      s+=`<circle cx="-90" cy="0" r="34" style="fill:none;stroke:#23211d;stroke-width:6"/>`+ln([[-140,0],[-40,0]],"#23211d",6)+ln([[40,Y(5.825)],[40,Y(6.275)]],"#23211d",4);
      for(const [n,v,side] of LINES){ const y=Y(v), on=o.sel===n, c=on?"var(--bad)":"#23211d"; s+=ln([[40,y],[40+side*46,y]],c,on?6:3.5)+tx(n,40+side*(n==="WNA"?78:66),y+(n==="F"?-4:n==="T"?-2:0),on?18:14,c); }
      return s; }
    const kx=3.6, ky=o.ky||11, D=12, X=a=>a*kx*(L/100), Y=v=>(T-v)*ky;
    const hull=[[-50,D],[-50,4],[-45,0],[40,0],[47,3],[52,D]].map(([a,v])=>[X(a),v]);
    const amp=(o.wave||0)/2*ky, surf=Array.from({length:57},(_,i)=>{ const a=-280+i*10; return [a,amp?-amp*Math.cos(a/40):0]; });
    let s=poly([...surf,[280,T*ky+26],[-280,T*ky+26]],"rgba(80,150,220,.16)","stroke:none");
    s+=poly(hull.map(([a,v])=>[a,Y(v)]),"#dfe6ee")+poly(clip(hull,T).map(([a,v])=>[a,Y(v)]),"#c9725a");
    s+=poly([[X(-45),Y(D)],[X(-32),Y(D)],[X(-32),Y(D+6)],[X(-45),Y(D+6)]],"#fff");
    for(let i=0;i<(o.cg||0);i++){ const a=X(-27)+(i%4)*X(17), v=D+Math.floor(i/4)*3.2; s+=poly([[a,Y(v)],[a+X(15),Y(v)],[a+X(15),Y(v+3)],[a,Y(v+3)]],["var(--sun)","var(--acc-l)","#a8dcb6","#cbb9ee"][i%4]); }
    if(o.disc) s+=`<circle cx="0" cy="${f(Y(6))}" r="9" style="fill:none;stroke:#23211d;stroke-width:3"/>`+ln([[-15,Y(6)],[15,Y(6)]],"#23211d",3);
    s+=poly([...surf,[280,T*ky+26],[-280,T*ky+26]],"rgba(60,135,215,.2)","stroke:none")+ln(surf,"#2f7fc1",2.5);
    if(o.dim){ const a=X(-50)-16; s+=arrow([a,Y(T/2)],[a,Y(T)],"var(--ink)",2)+arrow([a,Y(T/2)],[a,Y(0)],"var(--ink)",2)+arrow([a,Y((T+D)/2)],[a,Y(T)],"var(--bad)",2)+arrow([a,Y((T+D)/2)],[a,Y(D)],"var(--bad)",2); }
    return s;
  };
  ART.ship1Graph=(w,d,h,o)=>{
    const W=o.wid||340, H=o.hgt||220, xm=o.xm||90, lo=o.lo??-1, hi=o.hi??3, X=a=>-W/2+a/xm*W, Y=v=>H/2-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*H;
    let s=poly([[-W/2-44,-H/2-28],[W/2+16,-H/2-28],[W/2+16,H/2+40],[-W/2-44,H/2+40]],"var(--panel)","stroke:var(--line2)");
    for(let v=Math.ceil(lo);v<=hi;v++) s+=ln([[-W/2,Y(v)],[W/2,Y(v)]],v?"var(--line)":"var(--ink)",v?1:2)+tx(v,-W/2-10,Y(v),13,"var(--ink2)","end");
    for(let a=0;a<=xm;a+=xm/6) s+=tx(Math.round(a)+"°",X(a),H/2+14,13,"var(--ink2)");
    s+=tx(o.yl||"GZ(m)",-W/2-6,-H/2-14,14)+tx("기운 각",W/2-20,H/2+30,13,"var(--ink2)");
    for(const c of o.cv) s+=ln(c.f.map(([a,v])=>[X(a),Y(v)]),c.c,3.5,c.dash)+(c.name?tx(c.name,X(c.at[0]),Y(c.at[1]),14,c.c):"");
    for(const [a,v,t,dy] of o.marks||[]) s+=ln([[X(a),Y(v)],[X(a),Y(0)]],"var(--ink3)",1.5,"4 4")+dot([X(a),Y(v)],"var(--ink)",5)+tx(t,X(a),Y(v)+(dy||-15),14);
    if(o.dot) s+=dot([X(o.dot[0]),Y(o.dot[1])],"var(--bad)",7);
    return s;
  };
  Object.assign(SIZE,{ship1Sec:[1,1,2],ship1Side:[1,1,2],ship1Graph:[1,1,2]});
  ART.ship1Sec.solve=solve;

  /* 끌어 옮기기: data-s1drag="좌우키|높이키|좌우최소|좌우최대|높이최소|높이최대" */
  let drag=null;
  document.addEventListener("pointerdown",e=>{ const g=e.target.closest?.("[data-s1drag]"); if(!g) return; const art=g.closest(".art"), m=art.getScreenCTM().inverse(), [kx,kz,a,b,c,d]=g.dataset.s1drag.split("|"), [sc,th,x0,h]=g.dataset.f.split("|").map(Number);
    const at=ev=>{ const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m), u=p.x/sc+x0, v=h-p.y/sc; return [u*Math.cos(th)-v*Math.sin(th),u*Math.sin(th)+v*Math.cos(th)]; };
    const p0=at(e); drag={at,kx,kz,a:+a,b:+b,c:+c,d:+d,dx:S[kx]-p0[0],dz:kz==="-"?0:S[kz]-p0[1]}; e.preventDefault(); e.stopPropagation(); },true);
  addEventListener("pointermove",e=>{ if(!drag) return; const [u,v]=drag.at(e), fit=(n,a,b)=>Math.max(a,Math.min(b,Math.round(n))); const nx=fit(u+drag.dx,drag.a,drag.b), nz=drag.kz==="-"?0:fit(v+drag.dz,drag.c,drag.d);
    if(nx===S[drag.kx]&&(drag.kz==="-"||nz===S[drag.kz])) return; S[drag.kx]=nx; if(drag.kz!=="-") S[drag.kz]=nz; quick=0; draw(); quick=null; });
  for(const t of ["pointerup","pointercancel"]) addEventListener(t,()=>drag=null);
}

/* ───────── 장 안에서 함께 쓰는 장면 도우미와 계산 ───────── */
const DRAFTCALC=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const art=(kind,id,sx,sy,o={})=>({...part(kind,id,0,0,o),x:at(sx,sy).x,y:at(sx,sy).y,z:51});
  const sec=(o={},sx=0,sy=0,id="sec")=>art("ship1Sec",id,sx,sy,o), side=(o={},sx=0,sy=0,id="side")=>art("ship1Side",id,sx,sy,o);
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[290,-185],[-290,135],[290,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const M=12300, T=(m,rho=1.025)=>m/(rho*2400);
  const shapeT=k=>ART.ship1Sec.solve(k,24,12,120,0).h;
  return {id:"draft-calc",title:"배수량과 흘수",sub:"배가 밀어낸 물의 무게가 곧 배의 무게예요.",legend:"길이 100m, 폭 24m인 가상의 배로 계산해요. 배마다 달라요.",key:"배수량 흘수 아르키메데스 부력 TPC 바닷물 민물",
    init:()=>({step:0,t:5,rho:25,n:2,sh:0,cm:1,load:8}),
    goals:[["배수량의 뜻",0],["잠긴 부피로 무게 구하기",1],["물의 밀도와 흘수",2],["짐과 배 모양",3],["1cm에 필요한 무게",5],["수심에 맞춰 싣기",6]],
    hud:S=>{ const s=S.step; if(s===1) return [["흘수",S.t+"m",0],["배수량",num(S.t*2460)+"t",1]]; if(s===2) return [["물 1m³",(1+S.rho/1000).toFixed(3)+"t",0],["흘수",T(M,1+S.rho/1000).toFixed(3)+"m",1]]; if(s===3) return [["배수량",num(9840+S.n*1230)+"t",0],["흘수",(4+S.n*.5).toFixed(1)+"m",1]]; if(s===4) return [["배수량",num(M)+"t",0],["흘수",shapeT(["box","vee","round"][S.sh]).toFixed(1)+"m",1]]; if(s===5) return [["더 잠기는 깊이",S.cm+"cm",0],["필요한 무게",(S.cm*24.6).toFixed(1)+"t",1]]; if(s===6) return [["짐",num(S.load*615)+"t",0],["흘수",(4+S.load*.25).toFixed(2)+"m",1],["바닥까지",(6-4-S.load*.25).toFixed(2)+"m",0]]; return [["배수량",num(M)+"t",0],["흘수","5m",1]]; },
    steps:[
      {n:"밀어낸 물",k:"개념",h:"배는 물 자리를 빼앗고 떠요",
       b:`<p>배를 물에 놓으면 잠긴 만큼 물이 밀려나요. <b>밀어낸 물의 무게가 배 무게와 같아지면</b> 더 안 가라앉아요.</p><p>그래서 배의 무게를 <b>배수량</b>(밀어낸 양)이라고 불러요.</p>`,
       r:`물이 배를 위로 미는 힘이 부력이에요. 떠 있을 때는 부력과 무게가 같아요.`,
       scene:()=>view([sec({area:120,dim:1,kg:8,show:"FBG"})],[tag("a",0,-150,"무게 12,300t = 부력","sun")])},
      {n:"부피 계산",k:"직접 해보기",h:"잠긴 부피에 밀도를 곱해요",
       b:`<p>상자 모양 배는 <b>길이×폭×흘수</b>가 잠긴 부피예요. <b>흘수</b>는 물에 잠긴 깊이예요.</p>`,
       c:S=>ctl(range("흘수","t",S.t,1,9,1,S.t+"m","얕게","깊게"))+`<p>부피 100×24×${S.t} = <b>${num(2400*S.t)}m³</b><br>배수량 = 부피×1.025 = <b>${num(2460*S.t)}t</b></p>`,
       r:`바닷물 1m³는 약 1.025t이에요. 진짜 배는 옆과 앞뒤가 둥글어 부피가 더 작아요.`,
       scene:S=>view([sec({area:24*S.t,dim:1})],[tag("a",0,-175,`${num(2460*S.t)}t`,"sun")])},
      {n:"민물",k:"직접 해보기",h:"강에 들어가면 더 잠겨요",
       b:`<p>민물은 바닷물보다 가벼워요. 같은 무게를 떠받치려면 <b>더 많은 부피</b>가 잠겨야 해요.</p>`,
       c:S=>{ const rho=1+S.rho/1000, t=T(M,rho), d=(t-5)*100; return ctl(range("물 1m³의 무게","rho",S.rho,0,30,5,rho.toFixed(3)+"t","민물","짠 바다"))+`<p>${num(M)} ÷ (2,400×${rho.toFixed(3)}) = <b>${t.toFixed(3)}m</b><br>${Math.abs(d)<.1?"보통 바닷물 기준 흘수예요.":`보통 바닷물(5m)보다 <b>${Math.abs(d).toFixed(1)}cm</b> ${d>0?"더 잠겨요.":"덜 잠겨요."}`}</p>`; },
       r:`몇 cm 차이도 수심이 얕은 강 항구에서는 중요해요.`,
       scene:S=>view([side({mark:1,ruler:1,base:5,draft:T(M,1+S.rho/1000)})],[tag("a",120,-100,`흘수 ${T(M,1+S.rho/1000).toFixed(3)}m`,"sun"),tag("b",0,-175,"5m 근처를 크게 본 눈금")])},
      {n:"짐 싣기",k:"직접 해보기",h:"짐을 실은 만큼 깊어져요",
       b:`<p>빈 배는 9,840t이고 흘수는 4m예요. 짐 한 묶음은 1,230t이에요.</p>`,
       c:S=>ctl(range("짐 묶음","n",S.n,0,8,1,S.n+"묶음","빈 배","가득"))+`<p>${num(9840)} + ${num(S.n*1230)} = <b>${num(9840+S.n*1230)}t</b><br>흘수 = 배수량÷2,460 = <b>${(4+S.n*.5).toFixed(1)}m</b></p>`,
       r:`상자 모양이라 한 묶음마다 똑같이 0.5m씩 깊어져요.`,
       scene:S=>view([side({draft:4+S.n*.5,cg:S.n,dim:1},20,0)],[tag("a",80,-185,`흘수 ${(4+S.n*.5).toFixed(1)}m`,"sun")])},
      {n:"모양",k:"직접 해보기",h:"모양이 다르면 흘수도 달라요",
       b:`<p>세 배의 무게는 모두 12,300t이에요. 폭 24m와 깊이 12m도 같아요. 단면 모양을 골라 보세요.</p>`,
       c:S=>{ const k=["box","vee","round"][S.sh]; return ctl(picks("배 단면","sh",["네모","V자","둥근"],S.sh))+`<p>흘수는 <b>${shapeT(k).toFixed(1)}m</b>예요. ${["바닥이 넓어 얕게 떠요.","아래가 뾰족해 부피를 채우려면 깊이 잠겨요.","네모보다 아래가 좁아 조금 더 깊어요."][S.sh]}</p>`; },
       r:`얕은 강에는 바닥이 평평한 배가 많고, 빠른 배는 아래가 뾰족한 편이에요.`,
       scene:S=>{ const k=["box","vee","round"][S.sh]; return view([sec({kind:k,area:120,dim:1})],[tag("a",0,-150,["네모 배","V자 배","둥근 배"][S.sh],"sun")]); }},
      {n:"1cm 무게",k:"직접 해보기",h:"1cm 더 잠기려면 몇 톤?",
       b:`<p>1cm 더 잠기면 <b>얇은 판</b> 모양의 물을 더 밀어내요. 판의 넓이는 100m×24m예요.</p>`,
       c:S=>ctl(range("더 잠기는 깊이","cm",S.cm,1,50,1,S.cm+"cm","1cm","50cm"))+`<p>100×24×${(S.cm/100).toFixed(2)}×1.025<br>= <b>${(S.cm*24.6).toFixed(1)}t</b></p>`,
       r:`1cm에 드는 무게를 TPC라고 해요. 짐을 실으며 흘수를 재면 무게를 가늠할 수 있어요.`,
       scene:S=>view([sec({area:120+24*S.cm/100,dim:2})],[tag("a",0,-150,`+${(S.cm*24.6).toFixed(1)}t → +${S.cm}cm`,"sun")])},
      {n:"수심 맞추기",k:"직접 해보기",h:"얕은 항구, 얼마나 실을까요?",
       b:`<p>항구 수심은 <b>6m</b>예요. 바닥에 닿지 않게 <b>0.5m</b>는 남겨야 해요. 빈 배 흘수는 4m예요.</p>`,
       c:S=>{ const t=4+S.load*.25; return ctl(range("실을 짐","load",S.load,0,10,1,num(S.load*615)+"t","없음","6,150t"))+`<p>${t>6?"<b>바닥에 닿아요.</b> 짐을 내려야 해요.":t>5.5?"닿지는 않지만 <b>여유가 부족해요.</b>":t===5.5?"<b>딱 알맞아요.</b> 3,690t이 가장 많이 실은 양이에요.":"안전해요. 아직 더 실을 수 있어요."}</p>`; },
       r:`실제로는 조수, 파도, 달릴 때 배가 가라앉는 현상까지 더해 여유를 정해요.`,
       scene:S=>{ const t=4+S.load*.25; return view([sec({area:24*t,dim:2,bed:6})],[tag("a",220,6*14+30,"바닥 (수심 6m)",t>5.5?"bad":"mute"),tag("b",0,-175,t>5.5?"여유 부족":"통과",t>5.5?"bad":"ok")]); }},
      {n:"정리",k:"개념",h:"무게와 부피는 한 짝이에요",
       b:`<table class="calc"><tr><th>알고 싶은 것</th><th>계산 (상자 배)</th></tr><tr><td><b>배수량</b></td><td>물 밀도×잠긴 부피</td></tr><tr><td><b>흘수</b></td><td>배수량÷(밀도×길이×폭)</td></tr><tr><td><b>1cm 무게</b></td><td>밀도×길이×폭÷100</td></tr></table><p>vehicle 앱의 잠수함은 탱크에 물을 넣어 이 무게를 바꿔요.</p>`,
       scene:()=>view([side({draft:5,cg:2,dim:1},20,0)],[tag("a",80,-175,"12,300t · 흘수 5m","sun")])}
    ]};
})();

const CENTERS=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const sec=(o={},sx=0,id="sec")=>({...part("ship1Sec",id,0,0,o),x:at(sx,0).x,y:at(sx,0).y,z:51});
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[290,-185],[-290,135],[290,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const kgOf=cz=>9+(cz-9)/12, gxOf=cx=>cx/12;
  const cargo=(cx,cz,drag)=>[[cx,cz,5,3,"var(--sun)","짐",drag]];
  const gz=(heel,kg,gx=0)=>{ const th=heel*Math.PI/180, r=ART.ship1Sec.solve("box",24,12,144,heel); return r.bx-(gx*Math.cos(th)+kg*Math.sin(th)); };
  const free=(kg,gx)=>{ let lo=-45, hi=45; for(let i=0;i<30;i++){ const m=(lo+hi)/2; gz(m,kg,gx)<0?lo=m:hi=m; } return Math.round(lo*10)/10; };
  const DRAG="cx|cz|-9|9|3|15";
  const way=(v,heel)=>Math.abs(v)<.005||!heel?"돌리는 힘이 없어요":v*heel>0?"<b>되돌아오려 해요</b>":"<b>더 기울려 해요</b>";
  const sliders=S=>range("짐 좌우","cx",S.cx,-9,9,1,S.cx+"m","왼쪽","오른쪽")+range("짐 높이","cz",S.cz,3,15,1,S.cz+"m","바닥","갑판 위");
  return {id:"centers-bg",title:"무게중심과 부력중심",sub:"무게가 모인 점과 부력이 모인 점의 자리를 따라가요.",legend:"길이 100m, 흘수 6m, 14,760t인 가상의 배예요. 짐은 1,230t.",key:"무게중심 부력중심 G B 복원 짐 끌기",
    init:()=>({step:0,cx:6,cz:13,h:15,tilt:10,kg:9,cmp:0}),
    enter:S=>{ S.cx=S.step===4?0:6; S.cz=S.step===1?9:13; },
    goals:[["무게중심 G",0],["부력중심 B",2],["나란하면 가만히",3],["기울면 돌리는 힘",4],["G 높이의 영향",5],["스스로 서는 각",7]],
    hud:S=>{ const s=S.step; if(s===1) return [["G 높이 KG",kgOf(S.cz).toFixed(2)+"m",0],["G 좌우",gxOf(S.cx).toFixed(2)+"m",1]]; if(s===2) return [["기운 각",S.h+"°",0],["B 좌우",ART.ship1Sec.solve("box",24,12,144,S.h).bx.toFixed(2)+"m",1]]; if(s===4){ const v=gz(S.tilt,kgOf(S.cz),gxOf(S.cx)); return [["기운 각",S.tilt+"°",0],["팔 GZ",v.toFixed(2)+"m",0],["돌리는 힘",num(Math.abs(v)*14760)+"t·m",1]]; } if(s===5) return [["KG",S.kg+"m",0],["팔 GZ(15°)",gz(15,S.kg).toFixed(2)+"m",1]]; if(s===6) return [["KG",[8,11.5][S.cmp]+"m",0],["팔 GZ(10°)",gz(10,[8,11.5][S.cmp]).toFixed(2)+"m",1]]; if(s===7) return [["G 좌우",gxOf(S.cx).toFixed(2)+"m",0],["선 각도",free(kgOf(S.cz),gxOf(S.cx)).toFixed(1)+"°",1]]; return [["배수량","14,760t",0],["흘수","6m",0]]; },
    steps:[
      {n:"무게중심",k:"개념",h:"무게가 모인 한 점, G",
       b:`<p>배, 엔진, 짐은 곳곳이 무거워요. 그 무게가 <b>한 점에 모였다고</b> 봐도 돼요. 이 점이 <b>무게중심 G</b>예요.</p><p>G에서는 무게가 곧장 아래로 당겨요.</p>`,
       r:`G 높이는 배 바닥 K에서 재서 KG라고 불러요.`,
       scene:()=>view([sec({kg:kgOf(14),show:"GK",cargo:cargo(0,14)})],[tag("a",0,-165,"G: 무게가 모인 점","sun")])},
      {n:"짐 옮기기",k:"직접 해보기",h:"짐을 끌면 G가 따라가요",
       b:`<p>그림의 <b>짐을 끌거나</b> 슬라이더를 움직여요. 지금은 배를 똑바로 붙잡고 있어요.</p>`,
       c:S=>ctl(sliders(S))+`<p>짐은 전체의 1/12이라, G는 짐이 간 거리의 <b>1/12</b>만 따라가요.</p>`,
       scene:S=>view([sec({kg:kgOf(S.cz),gx:gxOf(S.cx),show:"GK",center:1,cargo:cargo(S.cx,S.cz,DRAG)})],[tag("a",0,-150,`KG ${kgOf(S.cz).toFixed(2)}m`,"sun")])},
      {n:"부력중심",k:"직접 해보기",h:"잠긴 모양의 가운데, B",
       b:`<p>물이 떠받치는 힘은 <b>잠긴 부분의 가운데</b>에 모여요. 이 점이 <b>부력중심 B</b>예요. 배를 기울여 보세요.</p>`,
       c:S=>ctl(range("기운 각","h",S.h,-30,30,5,S.h+"°","왼쪽","오른쪽"))+`<p>${S.h?`${S.h>0?"오른쪽":"왼쪽"}이 더 깊이 잠겨 B도 <b>${S.h>0?"오른쪽":"왼쪽"}</b>으로 갔어요.`:"좌우가 똑같이 잠겨 B는 가운데예요."}</p>`,
       r:`기울어도 무게는 그대로라 잠긴 넓이는 같고, 모양만 바뀌어요.`,
       scene:S=>view([sec({heel:S.h,show:"B",center:1})],[tag("a",0,-150,"B: 잠긴 부분의 가운데","sun")])},
      {n:"나란히",k:"개념",h:"G와 B가 위아래로 서면 조용해요",
       b:`<p>G는 아래로 당기고 B는 위로 밀어요. 두 점이 <b>한 세로줄</b>에 있으면 두 힘이 맞버텨요. 돌리는 힘이 없어 배는 가만히 있어요.</p>`,
       r:`B가 G보다 아래여도 괜찮아요. 기울 때 B가 어디로 가는지가 중요해요.`,
       scene:()=>view([sec({kg:9,show:"GBF",center:1})],[tag("a",0,-150,"위로 미는 힘 = 무게","ok")])},
      {n:"기울이기",k:"직접 해보기",h:"어긋난 두 힘이 배를 돌려요",
       b:`<p>배를 기울이면 두 힘이 옆으로 어긋나요. 그 간격이 <b>팔 GZ</b>예요. 짐도 끌어 보세요.</p>`,
       c:S=>{ const v=gz(S.tilt,kgOf(S.cz),gxOf(S.cx)); return ctl(range("기운 각","tilt",S.tilt,-25,25,5,S.tilt+"°","왼쪽","오른쪽"))+`<p>14,760t × ${Math.abs(v).toFixed(2)}m = <b>${num(Math.abs(v)*14760)}t·m</b><br>${way(v,S.tilt)}.</p>`; },
       r:`이 돌리는 힘의 크기를 복원 모멘트라고 해요.`,
       scene:S=>{ const v=gz(S.tilt,kgOf(S.cz),gxOf(S.cx)); return view([sec({heel:S.tilt,kg:kgOf(S.cz),gx:gxOf(S.cx),show:"GBFLZ",center:1,cargo:cargo(S.cx,S.cz,DRAG),turn:Math.abs(v)>.005?v:0,back:v*S.tilt>0?1:0})],[tag("a",0,-165,!S.tilt?"똑바로 붙잡음":v*S.tilt>0?"되돌리는 중":"더 넘기는 중",!S.tilt?"mute":v*S.tilt>0?"ok":"bad")]); }},
      {n:"높이 싣기",k:"직접 해보기",h:"G가 올라가면 팔이 줄어요",
       b:`<p>15° 기울인 채 붙잡았어요. 짐을 높이 실어 G가 올라가면 어떻게 될까요?</p>`,
       c:S=>{ const v=gz(15,S.kg); return ctl(range("G의 높이 KG","kg",S.kg,7,12,.5,S.kg+"m","낮게","높게"))+`<p>${v>.5?"팔이 길어 <b>힘 있게</b> 되돌아와요.":v>0?"되돌아오지만 <b>힘이 약해요.</b>":"G가 B의 세로줄 바깥이에요. <b>더 기울어요.</b>"}</p>`; },
       r:`갑판 위에 짐을 높이 쌓을 때 선장이 꼭 따져 보는 값이에요.`,
       scene:S=>{ const v=gz(15,S.kg); return view([sec({heel:15,kg:S.kg,show:"GBFLZ",center:1,turn:v,back:v>0?1:0})],[tag("a",0,-165,v>0?"되돌림":"더 기우는 쪽",v>0?"ok":"bad")]); }},
      {n:"낮게 높게",k:"직접 해보기",h:"같은 배, 다른 싣기",
       b:`<p>똑같이 10° 기울였어요. 두 배의 G 높이만 달라요. 배를 골라 견줘 보세요.</p>`,
       c:S=>ctl(picks("자세히 볼 배","cmp",["낮게 실음","높게 실음"],S.cmp))+`<p>${S.cmp?"KG 11.5m: 팔이 <b>음수</b>라 더 기울어요.":"KG 8m: 팔이 커서 <b>바로 일어서요.</b>"}</p>`,
       r:`무거운 것은 아래에, 가벼운 것은 위에 싣는 까닭이에요.`,
       scene:S=>view([0,1].map(i=>{ const kg=[8,11.5][i], v=gz(10,kg); return sec({heel:10,kg,show:"GBLF",center:1,sc:8,half:130},i?150:-150,"s"+i); }),[tag("a",-150,-120,"낮게 실음",S.cmp?"mute":"sun"),tag("b",150,-120,"높게 실음",S.cmp?"sun":"mute"),tag("c",-150,110,"되돌아와요","ok"),tag("d",150,110,"더 기울어요","bad")])},
      {n:"손 놓기",k:"직접 해보기",h:"손을 놓으면 어디서 설까요?",
       b:`<p>이번엔 배를 놓아줘요. 짐을 끌면 G와 B가 <b>한 세로줄에 서는 각</b>까지 기울어요.</p>`,
       c:S=>{ const a=free(kgOf(S.cz),gxOf(S.cx)); return ctl(sliders(S))+`<p>${a?`<b>${a>0?"오른쪽":"왼쪽"}으로 ${Math.abs(a).toFixed(1)}°</b> 기운 채 멈춰요.`:"똑바로 서 있어요."}</p>`; },
       scene:S=>{ const kg=kgOf(S.cz), gx=gxOf(S.cx), a=free(kg,gx); return view([sec({heel:a,kg,gx,show:"GBFL",center:1,cargo:cargo(S.cx,S.cz,DRAG)})],[tag("a",0,-165,`${Math.abs(a).toFixed(1)}°에서 멈춤`,"sun")]); }}
    ]};
})();

const METACENTER=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const art=(kind,id,sx,o)=>({...part(kind,id,0,0,o),x:at(sx,0).x,y:at(sx,0).y,z:51}), sec=(o={},sx=0,id="sec")=>art("ship1Sec",id,sx,o);
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[290,-185],[-290,135],[290,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const bmOf=(B,T)=>B*B/(12*T), gmOf=(B,T=6,kg=9)=>T/2+bmOf(B,T)-kg;
  const mAt=h=>ART.ship1Sec.solve("box",24,12,144,h).bx/Math.sin(h*Math.PI/180);
  const gz=(h,kg)=>ART.ship1Sec.solve("box",24,12,144,h).bx-kg*Math.sin(h*Math.PI/180);
  const period=B=>.8*B/Math.sqrt(gmOf(B));
  const signed=v=>(v>0?"+":"")+v.toFixed(2)+"m";
  return {id:"metacenter",title:"메타센터와 GM",sub:"G가 M보다 아래에 있으면 배가 되돌아와요.",legend:"길이 100m, 흘수 6m인 상자 모양 가상의 배예요. 배마다 달라요.",key:"메타센터 GM KB BM KG 관성 모멘트 흔들림 주기 안정성",
    init:()=>({step:0,h:10,t:6,len:100,kg:9,bm:24,pick:0,time:0}), enter:S=>{ S.time=0; },
    acts:{roll:(S,dt)=>{ S.time+=dt*3; }},
    goals:[["메타센터 M",0],["KB와 BM 계산",2],["GM으로 판정",4],["폭과 GM",5],["흔들림 빠르기",6]],
    hud:S=>{ const s=S.step; if(s===1) return [["기운 각",S.h+"°",0],["M 높이 KM",mAt(S.h).toFixed(2)+"m",1]]; if(s===2) return [["KB",(S.t/2).toFixed(1)+"m",0],["BM",bmOf(24,S.t).toFixed(1)+"m",0],["KM",(S.t/2+bmOf(24,S.t)).toFixed(1)+"m",1]]; if(s===3) return [["길이",S.len+"m",0],["BM","8m",1]]; if(s===4) return [["KM","11m",0],["KG",S.kg+"m",0],["GM",signed(11-S.kg),1]]; if(s===5) return [["폭",S.bm+"m",0],["KM",(3+bmOf(S.bm,6)).toFixed(2)+"m",0],["GM",signed(gmOf(S.bm)),1]]; if(s===6){ const B=[22,28][S.pick]; return [["GM",gmOf(B).toFixed(2)+"m",0],["한 번 흔들림",period(B).toFixed(1)+"초",1]]; } return [["KM","11m",0],["GM","2m",1]]; },
    steps:[
      {n:"M 점",k:"개념",h:"부력선이 가운데 선과 만나요",
       b:`<p>배를 조금 기울이고 B에서 <b>곧장 위로</b> 선을 그어요. 이 선이 배의 가운데 선과 만나는 점이 <b>메타센터 M</b>이에요.</p>`,
       r:`시계추처럼 G가 M 아래에 매달렸다고 떠올리면 쉬워요.`,
       scene:()=>view([sec({heel:12,kg:9,show:"GBLM",center:1,mast:15})],[tag("a",0,-165,"M: 부력선이 닿는 점","sun")])},
      {n:"M 찾기",k:"직접 해보기",h:"작은 각에서는 M이 거의 그대로",
       b:`<p>각도를 바꾸며 M의 높이를 보세요. 높이는 바닥 K에서 재요.</p>`,
       c:S=>ctl(range("기운 각","h",S.h,2,30,1,S.h+"°","조금","많이"))+`<p>${S.h<=10?"거의 <b>11m</b> 그대로예요. 그래서 M을 한 점으로 써요.":S.h<=20?"11m에서 조금씩 올라가요.":"각이 커지면 M이 옮겨 가요. <b>작은 각에서만</b> 고정된 점처럼 써요."}</p>`,
       r:`그래서 GM은 ‘처음 조금 기울 때’의 안정성을 말해요.`,
       scene:S=>view([sec({heel:S.h,show:"BLMK",center:1,mast:15})],[tag("a",0,-165,`KM ${mAt(S.h).toFixed(2)}m`,"sun")])},
      {n:"KB와 BM",k:"직접 해보기",h:"KM은 KB와 BM을 더한 값",
       b:`<p>상자 배의 B 높이 <b>KB</b>는 흘수의 절반이에요. B에서 M까지 <b>BM</b>은 폭²÷(12×흘수)예요.</p>`,
       c:S=>ctl(range("흘수","t",S.t,4,8,1,S.t+"m","가볍게","무겁게"))+`<p>KB = ${S.t}÷2 = <b>${(S.t/2).toFixed(1)}m</b><br>BM = 24²÷(12×${S.t}) = <b>${bmOf(24,S.t).toFixed(1)}m</b></p>`,
       r:`흘수가 얕으면 KB는 낮지만 BM은 커져요.`,
       scene:S=>view([sec({area:24*S.t,km:S.t/2+bmOf(24,S.t),show:"BK",center:1,mast:15,dim:1})],[tag("a",0,-165,`KM = ${(S.t/2+bmOf(24,S.t)).toFixed(1)}m`,"sun")])},
      {n:"수면 모양",k:"직접 해보기",h:"BM은 수면의 넓이 모양에서 와요",
       b:`<p>BM = <b>I ÷ 잠긴 부피</b>예요. I(관성 모멘트)는 수면 모양이 기울기에 버티는 정도로, 길이×폭³÷12예요.</p>`,
       c:S=>ctl(range("배 길이","len",S.len,60,140,20,S.len+"m","짧게","길게"))+`<p>I = ${S.len}×24³÷12 = ${num(S.len*1152)}<br>부피 = ${S.len}×24×6 = ${num(S.len*144)}m³<br>BM = <b>8m</b></p>`,
       r:`길이는 위아래에 똑같이 곱해져 사라져요. 폭은 세제곱이라 영향이 커요.`,
       scene:S=>view([art("ship1Side","side",20,{draft:6,len:S.len,dim:1})],[tag("a",0,-170,`길이 ${S.len}m · BM 8m`,"sun")])},
      {n:"판정",k:"직접 해보기",h:"GM이 양수면 되돌아와요",
       b:`<p><b>GM = KB + BM − KG</b>예요. 이 배는 KM이 11m예요. G의 높이를 바꿔 판정해 보세요.</p>`,
       c:S=>{ const gm=11-S.kg; return ctl(range("G의 높이 KG","kg",S.kg,8,12.5,.5,S.kg+"m","낮게","높게"))+`<p>GM = 11 − ${S.kg} = <b>${signed(gm)}</b><br>${gm>0?"G가 M 아래예요. <b>되돌아와요.</b>":gm===0?"G와 M이 겹쳐요. 조금 기울면 <b>돌아올 힘이 거의 없어요.</b>":"G가 M 위예요. <b>똑바로 서 있지 못해요.</b>"}</p>`; },
       r:`GM은 배의 안정성을 살피는 대표 숫자예요. 큰 각도는 따로 따져요.`,
       scene:S=>{ const v=gz(10,S.kg), gm=11-S.kg; return view([sec({heel:10,kg:S.kg,km:11,show:"GBLF",center:1,mast:15,turn:Math.abs(v)>.03?v:0,back:v>0?1:0})],[tag("a",0,-165,gm>0?"안정":gm===0?"아슬아슬":"불안정",gm>0?"ok":"bad")]); }},
      {n:"폭 넓히기",k:"직접 해보기",h:"폭이 넓으면 GM이 커져요",
       b:`<p>흘수 6m와 KG 9m는 그대로 두고 <b>폭만</b> 바꿔요.</p>`,
       c:S=>{ const gm=gmOf(S.bm); return ctl(range("배의 폭","bm",S.bm,20,28,2,S.bm+"m","좁게","넓게"))+`<p>BM = ${S.bm}²÷72 = ${bmOf(S.bm,6).toFixed(2)}m<br>GM = <b>${signed(gm)}</b> ${gm>0?"안정해요.":"<b>불안정</b>해요."}</p>`; },
       r:`폭이 넓어지면 배가 무거워지고 저항도 늘 수 있어, 한없이 넓히진 않아요.`,
       scene:S=>view([sec({bm:S.bm,area:S.bm*6,kg:9,km:3+bmOf(S.bm,6),show:"GBK",center:1,mast:15,sc:13,dim:1})],[tag("a",0,-165,`GM ${signed(gmOf(S.bm))}`,gmOf(S.bm)>0?"ok":"bad")])},
      {n:"흔들림",k:"직접 해보기",h:"너무 안정하면 빨리 흔들려요",
       b:`<p>GM이 크면 용수철이 센 것처럼 <b>빠르게</b> 흔들려요. 두 배를 흔들어 보세요. (3배 빠르게)</p>`,
       c:S=>ctl(picks("자세히 볼 배","pick",["폭 22m","폭 28m"],S.pick)+GAP+playBtn("roll","흔들기",16))+`<p>한 번 왕복 ≈ 0.8×폭÷√GM<br>= <b>${period([22,28][S.pick]).toFixed(1)}초</b></p>`,
       r:`빠른 흔들림은 사람과 짐에 큰 힘을 줘요. 그래서 GM은 알맞게 정해요.`,
       scene:S=>view([22,28].map((B,i)=>sec({bm:B,area:B*6,heel:Math.round(12*Math.cos(2*Math.PI*S.time/period(B))*10)/10,sc:8,half:135},i?150:-150,"s"+i)),[tag("a",-150,-120,`폭 22m · ${period(22).toFixed(0)}초`,S.pick?"mute":"sun"),tag("b",150,-120,`폭 28m · ${period(28).toFixed(0)}초`,S.pick?"sun":"mute")])},
      {n:"정리",k:"개념",h:"네 높이를 한 줄에 세워요",
       b:`<table class="calc"><tr><th>높이</th><th>이 배</th></tr><tr><td><b>KB</b> 바닥~부력중심</td><td>3m</td></tr><tr><td><b>BM</b> 부력중심~M</td><td>8m</td></tr><tr><td><b>KG</b> 바닥~무게중심</td><td>9m</td></tr><tr><td><b>GM</b> = KB+BM−KG</td><td><b>2m</b></td></tr></table><p>바닥에서 K, B, G, M 순서로 서 있어요.</p>`,
       scene:()=>view([sec({kg:9,km:11,show:"GBK",center:1,mast:15,sc:16})],[tag("a",0,-175,"GM 2m","sun")])}
    ]};
})();

const GZCURVE=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const art=(kind,id,sx,sy,o)=>({...part(kind,id,0,0,o),x:at(sx,sy).x,y:at(sx,sy).y,z:51});
  const sec=(o,sx=-165)=>art("ship1Sec","sec",sx,0,{sc:8,half:125,...o}), graph=o=>art("ship1Graph","gr",160,-25,{wid:260,...o});
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[310,-185],[-290,135],[310,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const DISP=14760, rad=h=>h*Math.PI/180;
  const gz=(h,kg=9,dp=12)=>ART.ship1Sec.solve("box",24,dp,144,h).bx-kg*Math.sin(rad(h));
  const curve=memo((kg,dp)=>seq(91,h=>[h,gz(h,+kg,+dp)]));
  const peak=memo((kg,dp)=>curve(kg,dp).reduce((a,b)=>b[1]>a[1]?b:a));
  const vanish=memo((kg,dp)=>{ const c=curve(kg,dp), i=c.findIndex(([h,v])=>h>0&&v<=0); return i<0?90:i; });
  // 바람: 옆 넓이 1,200m², 팔 9m, 항력 계수 1.2 (예시)
  const lever=v=>.5*1.225*1.2*v*v*1200*9/9810/DISP;
  const lean=(v,kg)=>{ for(let h=0;h<=60;h+=.25) if(gz(h,kg)>=lever(v)*Math.cos(rad(h))) return h; return null; };
  const line=(kg,dp=12,c="var(--acc)",extra={})=>({f:curve(kg,dp),c,...extra});
  const boat=(h,o={})=>sec({heel:h,kg:o.kg??9,show:"GBFLZ",...o});
  return {id:"gz-curve",title:"복원력 곡선",sub:"기운 각마다 되돌리는 힘이 얼마인지 곡선 하나로 봐요.",legend:"14,760t, KG 9m인 상자 모양 배. 갑판으로 물이 안 샌다고 봤어요.",key:"GZ 복원력 곡선 복원 모멘트 전복각 바람 건현",
    init:()=>({step:0,h:20,a:15,c:30,f:40,v:30,hi:0,dp:1}),
    goals:[["복원 모멘트",1],["작은 각의 어림셈",2],["곡선의 꼭대기",3],["넘어지는 각",4],["바람과 균형",5],["건현의 효과",6]],
    hud:S=>{ const s=S.step; if(s===1) return [["GZ",gz(S.a).toFixed(2)+"m",0],["복원 모멘트",num(gz(S.a)*DISP)+"t·m",1]]; if(s===2) return [["실제 GZ",gz(S.c).toFixed(2)+"m",0],["GM×sinθ",(2*Math.sin(rad(S.c))).toFixed(2)+"m",1]]; if(s===3) return [["각도",S.f+"°",0],["GZ",gz(S.f).toFixed(2)+"m",1]]; if(s===4) return [["각도",S.h+"°",0],["GZ",gz(S.h).toFixed(2)+"m",1]]; if(s===5){ const a=lean(S.v,S.hi?10.5:9); return [["바람",`초속 ${S.v}m`,0],["기운 각",a===null?"버티지 못함":a.toFixed(1)+"°",1]]; } if(s===6) return [["건현",[3,6][S.dp]+"m",0],["넘어지는 각",vanish(9,[9,12][S.dp])+"°",1]]; return [["GM","2m",0],["꼭대기",peak(9,12)[0]+"°",1]]; },
    steps:[
      {n:"돌리는 팔",k:"개념",h:"G에서 부력선까지가 GZ",
       b:`<p>기운 배에서 G와 부력 방향선 사이의 가로 거리가 <b>GZ</b>예요. 문고리가 경첩에서 멀수록 잘 열리듯, GZ가 길수록 세게 되돌려요.</p>`,
       r:`복원 모멘트 = 배수량×GZ. 단위는 t·m로 써요.`,
       scene:()=>view([sec({heel:20,kg:9,show:"GBFLZ",sc:14,half:270,turn:1,back:1},0)],[tag("a",0,-165,"GZ: 되돌리는 팔","sun")])},
      {n:"모멘트",k:"직접 해보기",h:"배수량에 GZ를 곱해요",
       b:`<p>이 배의 배수량은 14,760t이에요. 각도를 바꿔 되돌리는 힘을 구해요.</p>`,
       c:S=>ctl(range("기운 각","a",S.a,0,25,1,S.a+"°","0°","25°"))+`<p>14,760×${gz(S.a).toFixed(2)}<br>= <b>${num(gz(S.a)*DISP)}t·m</b></p>`,
       r:`같은 GZ라도 무거운 배일수록 되돌리는 모멘트가 커요.`,
       scene:S=>view([sec({heel:S.a,kg:9,show:"GBFLZ",sc:14,half:270,turn:S.a?1:0,back:1},0)],[tag("a",0,-165,`${num(gz(S.a)*DISP)}t·m`,"sun")])},
      {n:"어림셈",k:"직접 해보기",h:"작은 각에서는 GM×sinθ",
       b:`<p>작은 각에서는 <b>GZ ≈ GM×sinθ</b>예요. 점선(어림)과 실선(계산)을 견줘요. GM은 2m예요.</p>`,
       c:S=>{ const d=gz(S.c)-2*Math.sin(rad(S.c)); return ctl(range("기운 각 θ","c",S.c,1,45,1,S.c+"°","작게","크게"))+`<p>차이 <b>${Math.abs(d).toFixed(2)}m</b>. ${Math.abs(d)<.08?"거의 같아요.":d>0?"어림이 실제보다 작아져요.":"어림이 실제보다 커요. 갑판이 잠긴 뒤예요."}</p>`; },
       r:`어림셈은 대략 10°까지 편하게 써요. 배 모양에 따라 달라요.`,
       scene:S=>view([boat(S.c,{show:"GBLZ"}),graph({xm:60,lo:0,hi:3,cv:[{f:curve(9,12).slice(0,61),c:"var(--acc)",name:"계산",at:[52,.9]},{f:seq(61,h=>[h,2*Math.sin(rad(h))]),c:"var(--sun-d)",dash:"7 6",name:"어림",at:[50,2]}],dot:[S.c,gz(S.c)]})])},
      {n:"곡선 읽기",k:"직접 해보기",h:"힘은 커지다가 다시 줄어요",
       b:`<p>각도마다 GZ를 모두 그리면 <b>복원력 곡선</b>이에요. 빨간 점을 옮겨 가장 높은 곳을 찾아요.</p>`,
       c:S=>{ const p=peak(9,12)[0]; return ctl(range("기운 각","f",S.f,0,90,1,S.f+"°","0°","90°"))+`<p>${S.f<p-4?"아직 <b>커지는 중</b>이에요.":S.f<=p+4?`<b>꼭대기 근처</b>예요. ${p}°에서 가장 커요.`:gz(S.f)>0?"<b>줄어드는 중</b>이에요. 되돌릴 힘이 약해져요.":"0 아래예요. <b>넘기는 힘</b>이 됐어요."}</p>`; },
       r:`갑판 가장자리가 물에 잠기는 27° 무렵부터 늘어나는 기세가 꺾여요.`,
       scene:S=>view([boat(S.f),graph({cv:[line(9)],dot:[S.f,gz(S.f)],marks:[[peak(9,12)[0],peak(9,12)[1],"꼭대기"]]})])},
      {n:"넘어지는 각",k:"직접 해보기",h:"GZ가 0이 되는 각을 찾아요",
       b:`<p>GZ가 <b>다시 0</b>이 되는 각을 넘으면 배는 돌아오지 못해요. 슬라이더로 찾아보세요.</p>`,
       c:S=>{ const v=vanish(9,12), g=gz(S.h); return ctl(range("기운 각","h",S.h,1,90,1,S.h+"°","1°","90°"))+`<p>${Math.abs(S.h-v)<=1?`<b>찾았어요.</b> 약 ${v}°가 한계예요.`:g>0?"아직 되돌아와요. 더 기울여요.":"이미 지났어요. 뒤집히는 쪽이에요."}</p>`; },
       r:`물이 문이나 통풍구로 새면 이 각보다 훨씬 먼저 위험해져요.`,
       scene:S=>{ const g=gz(S.h); return view([boat(S.h,{turn:g,back:g>0?1:0}),graph({cv:[line(9)],dot:[S.h,g]})],[tag("a",-165,-160,g>0?"돌아옴":"못 돌아옴",g>0?"ok":"bad")]); }},
      {n:"옆바람",k:"직접 해보기",h:"바람과 복원력이 맞서는 각",
       b:`<p>옆바람은 배를 밀어 넘겨요. <b>바람의 팔</b>(점선)과 GZ가 만나는 각에서 멈춰요.</p>`,
       c:S=>{ const a=lean(S.v,S.hi?10.5:9); return ctl(range("바람 (초속)","v",S.v,0,50,5,S.v+"m","잔잔","태풍급")+picks("싣기","hi",["KG 9m","KG 10.5m"],S.hi))+`<p>${a===null?"60° 안에서는 균형점이 없어요.":`약 <b>${a.toFixed(1)}°</b> 기울어 균형이에요.`}</p>`; },
       scene:S=>{ const kg=S.hi?10.5:9, a=lean(S.v,kg)??60; return view([boat(a,{kg,show:"GBL"}),graph({xm:30,lo:0,hi:1,cv:[{f:curve(kg,12).slice(0,31),c:"var(--acc)",name:"GZ",at:[27,.93]},{f:seq(31,h=>[h,lever(S.v)*Math.cos(rad(h))]),c:"var(--bad)",dash:"7 6"}],dot:[Math.min(a,30),gz(Math.min(a,30),kg)]})],[tag("a",-190,-140,`바람 ${S.v}m/s →`,"sun")]); }},
      {n:"건현 비교",k:"직접 해보기",h:"갑판이 높으면 더 오래 버텨요",
       b:`<p>수면 위 높이인 <b>건현</b>만 3m와 6m로 달리했어요. KG는 둘 다 9m예요.</p>`,
       c:S=>ctl(picks("자세히 볼 배","dp",["건현 3m","건현 6m"],S.dp))+`<p>갑판이 잠기는 각은 약 <b>${[14,27][S.dp]}°</b>, 넘어지는 각은 <b>${vanish(9,[9,12][S.dp])}°</b>예요.</p>`,
       r:`위쪽 공간이 물이 안 새게 닫혀 있어야 이 효과가 나요.`,
       scene:S=>{ const dp=[9,12][S.dp]; return view([boat(30,{dp,show:"GBLZ"}),graph({cv:[line(9,9,"var(--sun-d)",{name:"3m",at:[20,.2]}),line(9,12,"var(--acc)",{name:"6m",at:[42,1.9]})],dot:[30,gz(30,9,dp)]})]); }},
      {n:"정리",k:"개념",h:"곡선에서 읽는 세 가지",
       b:`<p>처음 기울기는 <b>GM</b>, 꼭대기 높이는 <b>가장 센 복원력</b>, 0으로 돌아오는 각은 <b>버티는 범위</b>예요.</p><p>곡선 아래 넓이가 크면 파도와 돌풍을 더 잘 견뎌요.</p>`,
       r:`실제 배는 이 값들이 정해진 기준을 넘는지 확인하고 바다에 나가요.`,
       scene:()=>view([art("ship1Graph","gr",0,-20,{wid:460,cv:[line(9),{f:[[0,0],[57.3,2]],c:"var(--sun-d)",dash:"7 6",name:"기울기 GM",at:[68,2]}],marks:[[peak(9,12)[0],peak(9,12)[1],"가장 센 곳"],[vanish(9,12),0,"버티는 끝"]]})])}
    ]};
})();

const FREESURF=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const sec=o=>({...part("ship1Sec","sec",0,0,o),x:at(0,0).x,y:at(0,0).y,z:51});
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[290,-185],[-290,135],[290,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const DISP=14760, rad=h=>h*Math.PI/180;
  const gz=(h,kg,gx)=>ART.ship1Sec.solve("box",24,12,144,h).bx-(gx*Math.cos(rad(h))+kg*Math.sin(rad(h)));
  const free=(gx,kg=9)=>{ let lo=-45, hi=45; for(let i=0;i<30;i++){ const m=(lo+hi)/2; gz(m,kg,gx)<0?lo=m:hi=m; } return Math.round(lo*10)/10; };
  // 탱크 길이 30m, 바닷물. n칸이면 한 칸의 폭은 wid/n
  const loss=(wid,n=1)=>1.025*n*30*(wid/n)**3/12/DISP;
  const box=(cx,drag)=>[[cx,13.5,5,3,"var(--sun)","짐",drag]];
  // 고정 안 한 짐 세 덩이(합 1,230t): 마찰각(약 17°)을 넘으면 낮은 쪽 끝으로 밀려요
  const slid=(tie,h)=>!tie&&h>Math.atan(.3)*180/Math.PI;
  // 셋을 모두 실으면 14,760t. 무거운 것부터 쌓으면 KG가 9m가 되게 잡은 예시예요.
  const LOAD=[["무거움",2460,"var(--bad-l)"],["중간",1230,"var(--sun)"],["가벼움",410,"#a8dcb6"]], kgFull=o=>(71340+o.reduce((a,k,i)=>a+LOAD[k][1]*(13.5+3*i),0))/(10660+o.reduce((a,k)=>a+LOAD[k][1],0));
  return {id:"cargo-shift",title:"짐이 쏠리면",sub:"옆으로 간 짐과 출렁이는 물이 배를 기울여요.",legend:"14,760t, GM 2m인 상자 모양 가상의 배예요. 배마다 달라요.",key:"화물 이동 자유표면 효과 탱크 칸막이 컨테이너 고정 선적 순서",
    init:()=>({step:0,cx:6,dx:6,h:15,wid:20,n:0,fill:5,tie:1,r:25,order:[]}), enter:S=>{ S.cx=6; S.order=[]; },
    acts:{p0:S=>{ if(!S.order.includes(0)) S.order=[...S.order,0]; },p1:S=>{ if(!S.order.includes(1)) S.order=[...S.order,1]; },p2:S=>{ if(!S.order.includes(2)) S.order=[...S.order,2]; },clear:S=>{ S.order=[]; }},
    goals:[["G가 옆으로 가기",0],["기우는 각 계산",1],["자유표면 효과",3],["칸막이와 채움",5],["고정과 싣는 순서",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["짐 위치",S.cx+"m",0],["G 좌우",(S.cx/12).toFixed(2)+"m",1]]; if(s===1) return [["G 옮긴 거리",(S.dx/12).toFixed(2)+"m",0],["기운 각",free(S.dx/12).toFixed(1)+"°",1]]; if(s===2) return [["기운 각",S.h+"°",0],["GM 손해",loss(20).toFixed(2)+"m",1]]; if(s===3) return [["수면 폭",S.wid+"m",0],["남은 GM",(2-loss(S.wid)).toFixed(2)+"m",1]]; if(s===4) return [["칸",[1,2,4][S.n]+"칸",0],["남은 GM",(2-loss(20,[1,2,4][S.n])).toFixed(2)+"m",1]]; if(s===5) return [["채운 양",S.fill*10+"%",0],["남은 GM",(S.fill%10?2-loss(20):2).toFixed(2)+"m",1]]; if(s===6){ const m=slid(S.tie,S.r); return [["흔들린 각",S.r+"°",0],["G 옆 이동",(m?8/12:0).toFixed(2)+"m",1]]; } return S.order.length<3?[["실은 짐",S.order.length+" / 3",1]]:[["KG",kgFull(S.order).toFixed(2)+"m",0],["GM",(11-kgFull(S.order)).toFixed(2)+"m",1]]; },
    steps:[
      {n:"쏠림",k:"직접 해보기",h:"짐이 가면 G도 따라가요",
       b:`<p>갑판의 1,230t 짐을 <b>옆으로 끌어</b> 보세요. 지금은 배를 똑바로 붙잡았어요.</p>`,
       c:S=>ctl(range("짐 위치","cx",S.cx,-9,9,1,S.cx+"m","왼쪽","오른쪽"))+`<p>G 이동 = 1,230×${Math.abs(S.cx)}÷14,760 = <b>${Math.abs(S.cx/12).toFixed(2)}m</b></p>`,
       r:`파도에 짐이 미끄러져도 G가 이렇게 옆으로 가요.`,
       scene:S=>view([sec({kg:9,gx:S.cx/12,show:"GBFK",center:1,cargo:box(S.cx,"cx|-|-9|9|0|0")})],[tag("a",0,-165,"G가 옆으로","sun")])},
      {n:"기운 각",k:"직접 해보기",h:"얼마나 기울까요?",
       b:`<p>손을 놓으면 작은 각에서는 <b>tanθ = 짐×거리 ÷ (배수량×GM)</b>만큼 기울어요.</p>`,
       c:S=>{ const t=S.dx/24, a=Math.atan(t)*180/Math.PI; return ctl(range("짐을 옮긴 거리","dx",S.dx,0,9,1,S.dx+"m","0m","9m"))+`<p>1,230×${S.dx} ÷ (14,760×2) → 어림 <b>${a.toFixed(1)}°</b><br>정확한 계산은 <b>${free(S.dx/12).toFixed(1)}°</b>예요.</p>`; },
       r:`상자 배는 기울수록 복원력이 더 붙어 어림보다 조금 덜 기울어요.`,
       scene:S=>{ const a=free(S.dx/12); return view([sec({heel:a,kg:9,gx:S.dx/12,show:"GBFL",center:1,cargo:box(S.dx,"dx|-|0|9|0|0")})],[tag("a",0,-165,`${a.toFixed(1)}° 기울어 멈춤`,"sun")]); }},
      {n:"출렁임",k:"직접 해보기",h:"탱크 속 물은 낮은 쪽으로 가요",
       b:`<p>반쯤 찬 탱크의 물은 수면이 늘 수평이에요. 배를 기울여 물의 가운데 점을 보세요.</p>`,
       c:S=>ctl(range("기운 각","h",S.h,-20,20,5,S.h+"°","왼쪽","오른쪽"))+`<p>${S.h?`물이 <b>${S.h>0?"오른쪽":"왼쪽"}</b>으로 몰려 더 기울이는 데 힘을 보태요.`:"지금은 물이 고르게 퍼져 있어요."}</p>`,
       r:`이것을 자유표면 효과라고 해요. 배에는 G가 올라간 것처럼 작용해요.`,
       scene:S=>view([sec({heel:S.h,tank:{n:1,fill:.5,wid:20},center:1,show:"B"})],[tag("a",0,-165,"반쯤 찬 탱크","sun")])},
      {n:"GM 깎기",k:"직접 해보기",h:"수면이 넓을수록 크게 깎여요",
       b:`<p>GM 손해 = <b>물 밀도×(길이×폭³÷12)÷배수량</b>이에요. 탱크 길이는 30m, 원래 GM은 2m예요.</p>`,
       c:S=>ctl(range("탱크 수면 폭","wid",S.wid,4,20,2,S.wid+"m","좁게","넓게"))+`<p>손해 <b>${loss(S.wid).toFixed(2)}m</b><br>남은 GM = 2 − ${loss(S.wid).toFixed(2)} = <b>${(2-loss(S.wid)).toFixed(2)}m</b></p>`,
       r:`폭이 두 배면 손해는 여덟 배예요. 물의 양보다 수면 폭이 중요해요.`,
       scene:S=>view([sec({heel:8,tank:{n:1,fill:.5,wid:S.wid},center:1,kg:9+loss(S.wid),show:"G"})],[tag("a",0,-165,`G가 ${loss(S.wid).toFixed(2)}m 오른 셈`,"sun")])},
      {n:"칸막이",k:"직접 해보기",h:"탱크를 나누면 덜 깎여요",
       b:`<p>폭 20m 탱크에 세로 <b>칸막이</b>를 세워 보세요. 담긴 물의 양은 같아요.</p>`,
       c:S=>{ const n=[1,2,4][S.n]; return ctl(picks("칸 수","n",["1칸","2칸","4칸"],S.n))+`<p>손해 <b>${loss(20,n).toFixed(2)}m</b>, 남은 GM <b>${(2-loss(20,n)).toFixed(2)}m</b>예요.${n>1?` 칸막이 없을 때의 1/${n*n}이에요.`:""}</p>`; },
       r:`기름 배처럼 액체를 나르는 배는 화물 탱크를 여러 칸으로 나눠요.`,
       scene:S=>view([sec({heel:12,tank:{n:[1,2,4][S.n],fill:.5,wid:20},center:1})],[tag("a",0,-165,`${[1,2,4][S.n]}칸`,"sun")])},
      {n:"가득 비움",k:"직접 해보기",h:"가득 채우거나 비우면 안전해요",
       b:`<p>탱크에 담긴 양을 바꿔 보세요. 물이 <b>움직일 빈틈</b>이 있는지가 핵심이에요.</p>`,
       c:S=>ctl(range("채운 양","fill",S.fill,0,10,1,S.fill*10+"%","빈 탱크","가득"))+`<p>${S.fill===0?"움직일 물이 없어요. <b>손해 0.</b>":S.fill===10?"빈틈이 없어 물이 못 움직여요. <b>손해 0.</b>":`수면이 있어요. 작은 각에서 <b>${loss(20).toFixed(2)}m</b> 깎여요.`}</p>`,
       r:`거의 비었거나 거의 찬 탱크는 큰 각에서 수면이 좁아져 손해가 줄어요.`,
       scene:S=>view([sec({heel:10,tank:{n:1,fill:S.fill/10,wid:20},center:1})],[tag("a",0,-165,S.fill%10?"출렁여요":"안 움직여요",S.fill%10?"bad":"ok")])},
      {n:"고정하기",k:"직접 해보기",h:"묶지 않은 짐은 미끄러져요",
       b:`<p>묶지 않은 짐은 약 <b>17°</b>를 넘게 기울면 미끄러져요(예시).</p>`,
       c:S=>ctl(picks("짐 고정","tie",["안 묶음","묶음"],S.tie)+GAP+range("흔들린 각","r",S.r,0,30,5,S.r+"°","0°","30°"))+`<p>${slid(S.tie,S.r)?"짐이 낮은 쪽으로 쏠려 <b>돌아와도 기운 채</b>예요.":"짐이 제자리에 있어요."}</p>`,
       r:`컨테이너는 모서리 잠금 쇠와 막대 줄로 고정해요.`,
       scene:S=>{ const m=slid(S.tie,S.r); return view([sec({heel:S.r,kg:9,gx:m?8/12:0,show:"G",center:1,cargo:[[m?9.5:1.5,13.5,5,3,"var(--sun)",S.tie?"묶음":"짐",0]]})],[tag("a",0,-165,m?"미끄러졌어요":"제자리",m?"bad":"ok")]); }},
      {n:"싣는 순서",k:"직접 해보기",h:"아래부터 무엇을 실을까요?",
       b:`<p>누른 순서대로 <b>아래부터</b> 쌓여요. GM이 가장 크게 남는 순서를 찾아보세요.</p>`,
       c:S=>{ const o=S.order, gm=11-kgFull(o); return ctl(LOAD.map((l,i)=>act("p"+i,`${l[0]} ${num(l[1])}t`,o.includes(i))).join("")+act("clear","다시 쌓기",1))+`<p>${o.length<3?`${o.length}개 실었어요.`:o.join()==="0,1,2"?`<b>가장 좋아요.</b> GM ${gm.toFixed(2)}m.`:`GM ${gm.toFixed(2)}m. 무거운 것을 더 아래로 옮겨 봐요.`}</p>`; },
       scene:S=>{ const full=S.order.length===3, kg=kgFull(S.order); return view([sec({kg:full?kg:undefined,show:"GK",center:1,sc:12,cargo:S.order.map((k,i)=>[0,13.5+3*i,9,3,LOAD[k][2],LOAD[k][0],0])})],[tag("a",-190,-120,full?`KG ${kg.toFixed(2)}m`:`${S.order.length}개 실음`,"sun")]); }}
    ]};
})();

const LOADLINE=(()=>{
  const at=(sx,sy)=>({x:sy+51+sx/(2*C),y:sy+51-sx/(2*C),z:51});
  const art=(kind,id,sx,sy,o)=>({...part(kind,id,0,0,o),x:at(sx,sy).x,y:at(sx,sy).y,z:51});
  const sec=o=>art("ship1Sec","sec",0,0,o), side=(o,sx=20)=>art("ship1Side","side",sx,0,o), mark=o=>art("ship1Side","mark",0,0,{mark:1,...o});
  const tag=(id,sx,sy,text,tone="mute")=>({id,...at(sx,sy),dy:0,text,tone});
  const view=(B,L=[])=>({B,L,V:[[-290,-185],[290,-185],[-290,135],[290,135]].map(([a,b])=>{ const q=at(a,b); return [q.x,q.y,51]; })});
  const NAMES=["TF","F","T","S","W","WNA"], DRAFT={TF:6.275,F:6.15,T:6.125,S:6,W:5.875,WNA:5.825};
  const WHAT={TF:"열대의 민물",F:"민물",T:"열대 바다",S:"여름 바다",W:"겨울 바다",WNA:"겨울 북대서양"};
  const CASE=[["여름철 바다","S"],["겨울 바다","W"],["열대의 강 항구","TF"]];
  return {id:"freeboard",title:"건현과 만재흘수선",sub:"물 위에 남긴 높이가 배의 안전 여유예요.",legend:"여름 만재흘수 6m, 깊이 12m인 가상의 배예요. 배마다 달라요.",key:"건현 만재흘수선 플림솔 마크 예비 부력 과적 파고",
    init:()=>({step:0,t:6,u:6,sel:3,c:0,pick:1,rho:25,w:4,extra:0}), enter:S=>{ S.pick=1; },
    goals:[["건현 재기",0],["예비 부력",1],["만재흘수선 읽기",2],["계절과 물에 맞는 선",3],["파도와 갑판",5],["과적의 위험",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["흘수",S.t+"m",0],["건현",(12-S.t)+"m",1]]; if(s===1) return [["배수량",num(2460*S.u)+"t",0],["예비 부력",num(2460*(12-S.u))+"t",1]]; if(s===2){ const n=NAMES[S.sel]; return [["선",n,0],["흘수 한도",DRAFT[n].toFixed(3)+"m",1]]; } if(s===3){ const n=NAMES[S.pick]; return [["고른 선",n,0],["흘수 한도",DRAFT[n].toFixed(3)+"m",1]]; } if(s===4){ const rho=1+S.rho/1000; return [["물 1m³",rho.toFixed(3)+"t",0],["흘수",(6*1.025/rho).toFixed(3)+"m",1]]; } if(s===5) return [["파도 높이",S.w+"m",0],["갑판까지",(6-S.w/2).toFixed(1)+"m",1]]; if(s===6){ const t=6+S.extra*.5; return [["흘수",t.toFixed(1)+"m",0],["건현",(12-t).toFixed(1)+"m",S.extra?1:0]]; } return [["흘수","6m",0],["건현","6m",1]]; },
    steps:[
      {n:"건현 재기",k:"직접 해보기",h:"물 위에 남은 높이를 재요",
       b:`<p>수면에서 갑판까지의 높이가 <b>건현</b>이에요. 흘수를 바꿔 빨간 화살표를 보세요.</p>`,
       c:S=>ctl(range("흘수","t",S.t,3,10,1,S.t+"m","가볍게","무겁게"))+`<p>건현 = 깊이 − 흘수<br>= 12 − ${S.t} = <b>${12-S.t}m</b></p>`,
       r:`컵에 물을 가득 채우지 않는 것처럼 배도 윗부분을 남겨 둬요.`,
       scene:S=>view([side({draft:S.t,dim:1,ky:11})],[tag("a",0,-175,`건현 ${12-S.t}m`,"sun")])},
      {n:"예비 부력",k:"직접 해보기",h:"남은 높이는 비상용 부력이에요",
       b:`<p>초록 부분은 아직 안 잠긴 <b>물이 안 새는 공간</b>이에요. 더 잠기면 여기가 더 떠받쳐요. 이를 <b>예비 부력</b>이라고 해요.</p>`,
       c:S=>ctl(range("흘수","u",S.u,3,10,1,S.u+"m","가볍게","무겁게"))+`<p>100×24×${12-S.u}×1.025 = <b>${num(2460*(12-S.u))}t</b><br>지금 무게의 ${Math.round((12-S.u)/S.u*100)}%예요.</p>`,
       r:`물이 새어 들어와도 이 여유가 있으면 더 오래 떠 있어요.`,
       scene:S=>view([sec({area:24*S.u,above:1,dim:1})],[tag("a",0,-165,`여유 ${num(2460*(12-S.u))}t`,"ok")])},
      {n:"표시 읽기",k:"직접 해보기",h:"배 옆구리의 동그라미와 빗살",
       b:`<p>배 옆의 이 표시가 <b>만재흘수선</b>이에요. 물이 해당 선을 <b>넘게 실으면 안 돼요.</b> 선을 골라 보세요.</p>`,
       c:S=>{ const n=NAMES[S.sel]; return ctl(picks("선 고르기","sel",NAMES,S.sel))+`<p><b>${n}</b>: ${WHAT[n]}. 흘수 <b>${DRAFT[n].toFixed(3)}m</b>까지예요.</p>`; },
       r:`동그라미 가운데 선이 여름 선 S 높이예요. 플림솔 마크라고도 불러요.`,
       scene:S=>view([mark({sel:NAMES[S.sel],draft:DRAFT[NAMES[S.sel]]})],[tag("a",0,-175,"파란 면: 이 선까지 잠긴 모습")])},
      {n:"선 고르기",k:"직접 해보기",h:"오늘은 어느 선까지 실을까요?",
       b:`<p>바다가 거친 철에는 더 적게 실어요. 상황을 고르고 알맞은 선을 맞춰 보세요.</p>`,
       c:S=>{ const [,ans]=CASE[S.c], n=NAMES[S.pick]; return ctl(picks("상황","c",CASE.map(c=>c[0]),S.c)+picks("선","pick",NAMES,S.pick))+`<p>${n===ans?"<b>맞아요.</b>":`다시 골라요. ${DRAFT[n]>DRAFT[ans]?"너무 많이 싣게 돼요.":"덜 싣게 돼요."}`}</p>`; },
       scene:S=>view([mark({sel:NAMES[S.pick],draft:DRAFT[NAMES[S.pick]]})],[tag("a",0,-175,CASE[S.c][0],NAMES[S.pick]===CASE[S.c][1]?"ok":"sun")])},
      {n:"강에서 바다",k:"직접 해보기",h:"강에서 더 실어도 되는 까닭",
       b:`<p>민물에서는 F선까지 잠겨도 돼요. 바다로 나가면 어떻게 되는지 물을 바꿔 보세요. 무게는 14,760t이에요.</p>`,
       c:S=>{ const rho=1+S.rho/1000, t=6*1.025/rho; return ctl(range("물 1m³의 무게","rho",S.rho,0,25,5,rho.toFixed(3)+"t","강","바다"))+`<p>흘수 <b>${t.toFixed(3)}m</b>. ${S.rho===25?"바다에 나오니 딱 S선이에요.":S.rho===0?"강에서는 F선에 닿아요.":"S선과 F선 사이예요."}</p>`; },
       r:`두 선의 차이를 민물 여유라고 해요. 여기선 15cm예요.`,
       scene:S=>view([mark({sel:S.rho===0?"F":"S",draft:6*1.025/(1+S.rho/1000)})],[tag("a",0,-175,S.rho>12?"바닷물 쪽":"강물 쪽","sun")])},
      {n:"파도",k:"직접 해보기",h:"파도가 갑판을 넘는 높이",
       b:`<p>파도 높이의 절반만큼 물이 평소보다 올라와요. 배가 그대로라면 <b>절반이 건현보다 크면</b> 넘쳐요.</p>`,
       c:S=>ctl(range("파도 높이","w",S.w,0,14,1,S.w+"m","잔잔","큰 파도"))+`<p>${S.w/2} ${S.w/2>6?">":S.w/2===6?"=":"<"} 6<br><b>${S.w/2>6?"갑판에 물이 올라와요.":S.w/2===6?"갑판 높이에 닿아요.":"갑판은 아직 물 위예요."}</b></p>`,
       r:`실제 배는 파도를 따라 오르내려서 더 복잡해요. 여기선 단순하게 봤어요.`,
       scene:S=>view([sec({wave:S.w,dim:1})],[tag("a",0,-165,S.w/2>6?"갑판 침수":"갑판 마름",S.w/2>6?"bad":"ok")])},
      {n:"과적 판정",k:"직접 해보기",h:"조금만 더 실으면 안 될까요?",
       b:`<p>지금 여름 선까지 실었어요. 짐을 더 실으면 무엇이 줄어드는지 보세요.</p>`,
       c:S=>{ const t=6+S.extra*.5, a=Math.atan((12-t)/12)*180/Math.PI; return ctl(range("더 싣는 짐","extra",S.extra,0,6,1,num(S.extra*1230)+"t","0t","7,380t"))+`<p>갑판이 잠기는 각 <b>${a.toFixed(0)}°</b><br>${S.extra?"<b>한도 초과.</b> 실으면 안 돼요.":"한도 안이에요."}</p>`; },
       r:`과적은 예비 부력과 버티는 각을 함께 줄여서 위험해요.`,
       scene:S=>{ const t=6+S.extra*.5; return view([sec({area:24*t,above:1,dim:1})],[tag("a",0,-165,S.extra?"과적":"한도 안",S.extra?"bad":"ok")]); }},
      {n:"정리",k:"개념",h:"건현이 지켜 주는 세 가지",
       b:`<table class="calc"><tr><th>건현이 크면</th><th>까닭</th></tr><tr><td><b>더 떠받쳐요</b></td><td>예비 부력이 커요</td></tr><tr><td><b>더 버텨요</b></td><td>갑판이 늦게 잠겨요</td></tr><tr><td><b>덜 젖어요</b></td><td>파도가 닿기 어려워요</td></tr></table><p>motion 앱의 부력이 배에서는 이렇게 안전 여유가 돼요.</p>`,
       scene:()=>view([side({draft:6,cg:4,disc:1,dim:1})],[tag("a",-60,-175,"건현 6m","sun")])}
    ]};
})();
