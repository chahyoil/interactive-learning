"use strict";
/* ═════════ 3장 분자의 모양과 힘 ═════════ */
const [WATER,FORCE,NETWORK,SOLID]=(()=>{
/* ───────── 3차원 도우미 (화면 기준: u 오른쪽, v 위, w 보는 사람 쪽) ───────── */
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,k)=>a.map(x=>x*k), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(a[0],a[1],a[2]), unit=a=>mul(a,1/(len(a)||1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI, r1=v=>Math.round(v*10)/10;
const E1=[Math.SQRT1_2,-Math.SQRT1_2,0], E2=[-1,-1,2].map(v=>v/Math.sqrt(6)), E3=[1,1,1].map(v=>v/Math.sqrt(3));
const toW=([u,v,w],o=[0,0,0])=>[0,1,2].map(i=>o[i]+u*E1[i]+v*E2[i]+w*E3[i]);
// 세로축으로 t만큼 돌리고, 위에서 b만큼 내려다봐요
const turn=(p,t=0,b=0)=>{ const u=p[0]*Math.cos(t)+p[2]*Math.sin(t), w=-p[0]*Math.sin(t)+p[2]*Math.cos(t), v=p[1]; return [u,v*Math.cos(b)-w*Math.sin(b),v*Math.sin(b)+w*Math.cos(b)]; };
// a 방향을 b 방향으로 돌리는 회전
function align(a,b){ a=unit(a); b=unit(b); const v=cross(a,b), s=len(v), c=dot(a,b); if(s<1e-9) return c>0?(p=>p):(p=>[-p[0],p[1],-p[2]]); const k=mul(v,1/s), t=Math.atan2(s,c);
  return p=>add(add(mul(p,Math.cos(t)),mul(cross(k,p),Math.sin(t))),mul(k,dot(k,p)*(1-Math.cos(t)))); }
const spin=(axis,t)=>{ const k=unit(axis); return p=>add(add(mul(p,Math.cos(t)),mul(cross(k,p),Math.sin(t))),mul(k,dot(k,p)*(1-Math.cos(t)))); };
// 공 원자: c 가운데(세계 좌표), r 화면 반지름
const atom=(id,c,el,r,o={})=>{ const s=(EL[el]||[0,0,0,1])[3], h=r/(.42*s); return part("atomO",id,c[0],c[1],{z:c[2]-h/2,w:r*1.3,d:r*1.3,h,el,...o}); };
// 막대 결합: 뒤 원자 쪽 반은 공 위에, 앞 원자 쪽 반은 공 아래에 그려 앞뒤가 맞게 보여요
function stick(a,b,ra,rb,{n=1,tone="solid thick",gap=9}={}){
  const u=unit(sub(b,a)), pa=add(a,mul(u,ra*.8)), pb=sub(b,mul(u,rb*.8)), m=mul(add(pa,pb),.5), da=a[0]+a[1]+a[2], db=b[0]+b[1]+b[2];
  let off=cross(u,E3); off=len(off)<1e-6?E1:unit(off); const W=[];
  for(let k=0;k<n;k++){ const o=mul(off,(k-(n-1)/2)*gap); W.push({p:[add(pa,o),add(m,o)],tone,over:da<db-1?1:0},{p:[add(m,o),add(pb,o)],tone,over:db<da-1?1:0}); }
  return W;
}
// 수소 결합 같은 약한 끌림: 움직이는 점선
const dash=(a,b,ra,rb)=>{ const u=unit(sub(b,a)); return {p:[add(a,mul(u,ra)),sub(b,mul(u,rb))],over:1}; };
const RA={H:9,C:15,N:14,O:15,F:13,Cl:18,Si:18,S:17,P:17,Na:18,B:14};
// 분자 하나: M={a:[[원소,u,v,w]…](단위 Å), b:[[i,j,겹]…]}, o={c 가운데, k Å당 화면 길이, t 돌림, tb 내려다봄, rk 반지름 배율, dim(i)}
function mol3(pre,M,o={}){ const c=o.c||[0,0,0], k=o.k||55, rk=o.rk||1, P3=M.a.map(([e,...p])=>toW(mul(turn(p,o.t||0,o.tb??rad(15)),k),c)), rr=M.a.map(([e])=>(RA[e]||15)*rk);
  return {B:M.a.map(([e],i)=>atom(pre+i,P3[i],e,rr[i],o.dim?.(i)?{dim:1}:{})),W:M.b.flatMap(([i,j,n])=>stick(P3[i],P3[j],rr[i],rr[j],{n:n||1,tone:o.bt||"solid thick",gap:o.gap||9})),P:P3,R:rr}; }
const lbl=(id,p,text,dy=-34,tone)=>({id,x:p[0],y:p[1],z:p[2],dy,text,...(tone?{tone}:{})});
const SUBS={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"}, sb=s=>s.replace(/\d/g,d=>SUBS[d]);
const deg1=v=>(v<0?"−":"")+Math.abs(Math.round(v))+"°C";
const sgn=v=>(v<0?"−":"")+Math.abs(v).toLocaleString("ko-KR",{maximumFractionDigits:1});

/* 새 부품: 전자구름과 가는 유리관 */
// 전자구름: sh(−1~1) 구름이 옆으로 쏠린 정도, n 전자 수, el 가운데 원자, c 색, q 글자
ART.chem3Cloud=(w,d,h,o)=>{ const [x,y]=mid(w,d,h), r=Math.min(w*.62,h*.46), k=o.sh||0, f=v=>v.toFixed(1), n=o.n??2, cx=x+k*r*.38;
  let s=`<ellipse class="n" cx="${f(cx)}" cy="${f(y)}" rx="${f(r*(1+Math.abs(k)*.12))}" ry="${f(r*(o.flat||1))}" style="fill:${o.c||"var(--acc-l)"};opacity:${o.op??.5}"/><ellipse class="i" cx="${f(cx)}" cy="${f(y)}" rx="${f(r*(1+Math.abs(k)*.12))}" ry="${f(r*(o.flat||1))}" style="fill:none;stroke:${o.c||"var(--acc)"};stroke-width:1.6;stroke-dasharray:4 5;opacity:.8"/>`;
  for(let i=0;i<n;i++){ const t=i*2.39996+(o.a||0), q=n>2?.35+.5*((i*.618)%1):.32; s+=`<circle cx="${f(cx+Math.cos(t)*r*q+k*r*.22)}" cy="${f(y+Math.sin(t)*r*q*(o.flat||1))}" r="3.6" style="fill:var(--sun);stroke-width:1.2"/>`; }
  if(o.el) s+=ball(x,y,Math.max(6,r*.24),o.el,{text:""});
  if(o.q) s+=`<text class="w" x="${f(cx+(k<0?-1:1)*r*.98)}" y="${f(y-r*.92)}" font-size="15" style="fill:var(--ink)">${esc(o.q)}</text>`;
  return s; };
// 가는 유리관을 세운 접시: rr 관 반지름, lv 관 속 액체가 접시 물보다 높은 정도(음수면 낮음), c 액체 색
ART.chem3Tube=(w,d,h,o)=>{ const x=w/2,y=d/2,R=w*.44,z0=h*.12,r=o.rr||8,c=o.c||["#bfe1f8","#7fbce8","#5a9acb"],g=["rgba(255,255,255,.18)","rgba(255,255,255,.1)","rgba(255,255,255,.2)"],top=Math.max(8,Math.min(h-12,z0+(o.lv||0)));
  let s=disc(x,y,0,R,"rgba(200,220,235,.5)")+cyl(x,y,1,R*.96,z0,c)+cyl(x,y,3,r*.82,top-3,c)+cyl(x,y,3,r,h-3,g);
  const [a,b]=P(x,y,top); s+=`<path class="i" d="M${(a-r*RX*.8).toFixed(1)} ${b.toFixed(1)}q${(r*RX*.8).toFixed(1)} ${o.up?-7:7} ${(r*RX*1.6).toFixed(1)} 0" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:2"/>`;
  for(let i=1;i<6;i++){ const [p,q]=P(x+r,y+r,z0+i*(h-z0)/6); s+=`<path class="i" d="M${(p+4).toFixed(1)} ${q.toFixed(1)}h10" style="stroke:var(--line-art,#1d2736);stroke-width:1.6;opacity:.55"/>`; }
  return s+cyl(x,y,0,R,z0+14,g); };
Object.assign(SIZE,{chem3Cloud:[70,70,100],chem3Tube:[220,160,280]});

/* ═════════ 기존 레슨 "분자의 모양"에 이어 붙이기 ═════════ */
{
  const CEN=[0,0,130], TL=rad(20), rotV=(p,t)=>turn(p,t,TL);
  const ballC=(id,c,r,face="",tone="")=>({id,...CYL,x:c[0]-r,y:c[1]-r,z:c[2]-r*.6,w:2*r,d:2*r,h:r*1.2,face,fs:Math.max(10,Math.min(20,Math.round(r*.85))),tone});
  const eq=a=>[Math.cos(rad(a)),0,Math.sin(rad(a))], L0=125;
  const BIG=[{n:"PCl₅",k:"삼각쌍뿔",c:"P",o:"Cl",b:[[0,1,0],[0,-1,0],eq(90),eq(210),eq(330)],lp:[],arc:[[0,2],[3,4]]},
    {n:"SF₆",k:"정팔면체",c:"S",o:"F",b:[[0,1,0],[0,-1,0],eq(0),eq(90),eq(180),eq(270)],lp:[],arc:[[0,2]]},
    {n:"XeF₄",k:"평면 사각형",c:"Xe",o:"F",b:[eq(0),eq(90),eq(180),eq(270)],lp:[[0,1,0],[0,-1,0]],arc:[[0,1]]}];
  const angs=M=>{ const s=new Set(); M.b.forEach((a,i)=>M.b.forEach((b,j)=>{ if(j>i){ const t=Math.round(deg(Math.acos(clamp(dot(a,b),-1,1)))); if(t<179) s.add(t); } })); return [...s].sort((a,b)=>a-b); };
  function big(S){ const M=BIG[S.xm], t=rad(S.xr), cw=toW([0,0,0],CEN), B=[ballC("mc",cw,M.c==="Xe"?25:22,M.c,"dark")], W=[], L=[];
    M.b.forEach((b,i)=>{ const q=toW(mul(rotV(b,t),L0),CEN); B.push(ballC("mo"+i,q,17,M.o,"sun")); W.push(...bondC(cw,q,22,17)); });
    M.lp.forEach((b,i)=>B.push(ballC("ml"+i,toW(mul(rotV(b,t),L0*.62),CEN),13,"","ghost")));
    M.arc.forEach(([i,j],k)=>{ const a0=rotV(M.b[i],t), a1=rotV(M.b[j],t), c=clamp(dot(a0,a1),-1,1), A=Math.acos(c); let e2=sub(a1,mul(a0,c)); e2=unit(e2); const dir=s=>add(mul(a0,Math.cos(s*A)),mul(e2,Math.sin(s*A))), p=[];
      for(let n=0;n<=16;n++) p.push(toW(mul(dir(n/16),L0*.4),CEN)); W.push({p,tone:"acc",over:1}); const q=toW(mul(dir(.5),L0*.66),CEN); L.push({id:"ang"+k,x:q[0],y:q[1],z:q[2],dy:0,text:Math.round(deg(A))+"°"}); });
    if(M.lp.length){ const q=toW(mul(rotV(M.lp[0],t),L0*.62),CEN); L.push({id:"lpl",x:q[0],y:q[1],z:q[2],dy:-30,text:"비공유 전자쌍",tone:"mute"}); }
    const R=L0*1.25; return {B,W,L,V:[[R,0,0],[-R,0,0],[0,R,0],[0,-R,0],[0,0,R],[0,0,-R]].map(p=>toW(p,CEN))}; }
  function bondC(a,b,ra,rb){ const u=unit(sub(b,a)), pa=add(a,mul(u,ra*1.15)), pb=sub(b,mul(u,rb*1.15)), m=mul(add(pa,pb),.5), da=a[0]+a[1]+a[2], db=b[0]+b[1]+b[2];
    return [{p:[pa,m],tone:"solid thick",over:da<db-1?1:0},{p:[m,pb],tone:"solid thick",over:db<da-1?1:0}]; }
  if(typeof KEEP!=="undefined"&&KEEP.shape) more(KEEP.shape,{init:{xm:0,xr:30},goals:[["무리가 5~6개일 때",0]],steps:[
    {n:"더 많은 무리",k:"직접 해보기",h:"무리가 5개, 6개라면요?",legend:"원자 위치는 이상적인 각도로 계산했어요. 점선 원은 비공유 전자쌍이에요.",
     b:`<p>인(P)과 황(S)처럼 큰 원자는 둘레에 전자쌍 무리를 <b>5개, 6개</b>까지 둘 수 있어요. 규칙은 같아요. 서로 가장 멀리 떨어져요.</p>`,
     c:S=>{ const M=BIG[S.xm]; return ctl(picks("분자를 골라 보세요","xm",BIG.map(m=>m.n),S.xm)+range("돌리기","xr",S.xr,0,360,5,`${S.xr}°`,"0°","360°"))+`<p>${["위아래 둘은 가운데 셋과 <b>90°</b>, 가운데 셋끼리는 <b>120°</b>예요. <b>삼각쌍뿔</b>이라고 해요.","여섯 개가 모두 이웃과 <b>90°</b>씩 떨어진 <b>정팔면체</b>예요.","무리 6개 중 2개가 비공유 전자쌍이에요. 둘이 정반대로 가서 F 넷은 <b>평면 사각형</b>이 돼요."][S.xm]}</p>`; },
     r:`SF₆는 아주 안정해서 큰 전기 설비의 절연 기체로 써요. 다만 열을 가두는 힘이 아주 커서 쓰임을 줄이려 해요.`,
     hud:S=>{ const M=BIG[S.xm]; return [["분자",M.n,0],["모양",M.k,1],["결합각",angs(M).map(a=>a+"°").join(", "),1]]; },
     scene:big}
  ]});
}

/* ═════════ WATER 이상한 물 ═════════ */
const WATERL=(()=>{
  // 물 분자 한 개(Å): O에서 H 쪽 방향 b, 비공유 전자쌍 방향 l
  const ha=rad(104.5/2), la=rad(55), HB=[[Math.sin(ha),-Math.cos(ha),0],[-Math.sin(ha),-Math.cos(ha),0]], LP=[[0,Math.cos(la),Math.sin(la)],[0,Math.cos(la),-Math.sin(la)]], OH=.96, OO=2.8;
  const wmol=(o,R=p=>p)=>({o,h:HB.map(b=>add(o,mul(R(b),OH)))});
  // 가운데 분자와 이웃 넷: 0,1번은 가운데의 H를 받고, 2,3번은 가운데의 전자쌍에 H를 줘요
  const NB=[[HB[0],LP[0],0],[HB[1],LP[0],0],[LP[0],HB[0],1],[LP[1],HB[0],1]];
  const pHB=T=>T<=0?1:T>=100?0:.9-.1*T/100, state=T=>T<=0?"얼음":T>=100?"수증기":"물";
  function cluster(S){ const T=S.wt, r=rng(1000+S.tick*7+T), c=[0,0,150], k=62, mols=[wmol([0,0,0])], on=[], gone=T>=100;
    NB.forEach(([d,face],i)=>{ const ok=!gone&&(T<=0||r()<pHB(T)), base=align(face,mul(d,-1)); let R=base, o=mul(d,OO);
      if(!ok){ const ax=len(cross(d,[0,1,0]))>.1?cross(d,[0,1,0]):[1,0,0], tw=spin(ax,gone?rad(70+r()*90):rad(45+r()*30)); R=p=>tw(base(p)); o=mul(d,OO*(gone?2.1:1.15)); }
      else if(T>0) o=add(o,[(r()-.5)*.25,(r()-.5)*.25,(r()-.5)*.25]);
      mols.push(wmol(o,R)); on.push(ok); });
    const B=[], W=[], w=p=>toW(mul(turn(p,rad(35),rad(14)),k),c);
    mols.forEach((m,i)=>{ const o=w(m.o); B.push(atom("wo"+i,o,"O",21)); m.h.forEach((h,j)=>{ const p=w(h); B.push(atom(`wh${i}${j}`,p,"H",13)); W.push(...stick(o,p,21,13)); }); });
    const pair=[[mols[0].h[0],mols[1].o],[mols[0].h[1],mols[2].o],[mols[3].h[0],mols[0].o],[mols[4].h[0],mols[0].o]];
    pair.forEach(([h,o],i)=>{ if(on[i]) W.push(dash(w(h),w(o),15,24)); });
    const m0=w(mul(add(pair[0][0],pair[0][1]),.5)), cen=w([0,0,0]);
    return {B,W,L:[lbl("wc",cen,"가운데 분자",-46),lbl("hb",m0,on[0]?"수소 결합":gone?"멀어졌어요":"끊겼어요",34,on[0]?"sun":"mute")],V:[toW([-230,-230,0],c),toW([230,200,0],c)],n:on.filter(Boolean).length}; }

  // 1기압에서 물의 밀도(g/cm³)
  const DT=[[0,.99984],[1,.9999],[2,.99994],[3,.99996],[4,.99997],[5,.99996],[6,.99994],[7,.9999],[8,.99985],[10,.9997],[12,.9995],[15,.9991]], ICE=.9167;
  const rho=T=>{ for(let i=1;i<DT.length;i++) if(T<=DT[i][0]){ const [a,p]=DT[i-1],[b,q]=DT[i]; return p+(q-p)*(T-a)/(b-a); } return DT.at(-1)[1]; };
  const lake=a=>a>=4?[a,a,a]:a>=0?[a,(a+4)/2,4]:[-1,2,4];
  const BPS=[[["H₂O",100],["H₂S",-60.3],["H₂Se",-41.3],["H₂Te",-2.2]],[["CH₄",-161.5],["SiH₄",-111.9],["GeH₄",-88.5],["SnH₄",-51.8]]];
  const pred=(()=>{ const y=BPS[0].slice(1).map(b=>b[1]), my=(y[0]+y[1]+y[2])/3, sl=(y[2]-y[0])/2; return my-2*sl; })();
  // 표면 장력(mN/m, 20°C)과 지름 1.2 mm 쇠바늘
  const LQ=[["물",72.8,["#bfe1f8","#7fbce8","#5a9acb"]],["비눗물",30,["#eef6fd","#c9e2f5","#9cc3e2"]],["에탄올",22.3,["#f6f9fc","#dde7f0","#b9c9d8"]]];
  const NW=7850*Math.PI*.0006**2*9.81, hold=g=>2*g/1000/NW;
  // 비열(J/g·°C), 100 g에 넣은 열
  const HC=[["물",4.18],["식용유",2.0],["모래",.83],["철",.45]];
  const heatT=S=>20+S.hq*1000/(100*HC[S.hs][1]);
  // 모세관: 물, 에탄올(접촉각 0°), 수은(140°)
  const CAP=[["물",72.8,998,0,["#bfe1f8","#7fbce8","#5a9acb"]],["에탄올",22.3,789,0,["#f6f9fc","#dde7f0","#b9c9d8"]],["수은",485,13534,140,["#eef2f6","#b7c3d1","#8a97a6"]]];
  const rise=S=>{ const [,g,rh,th]=CAP[S.tl], r=S.td/20/1000; return 2*g/1000*Math.cos(rad(th))/(rh*9.81*r)*1000; };
  // 이온 둘레의 물 6분자
  function shell(S){ const c=[0,0,150], k=50, kind=S.ion, B=[], W=[], L=[], R=[2.4,3.15,2.8][kind], P6=seq(6,i=>{ const a=rad(i*60+15); return [Math.cos(a)*R,Math.sin(a)*R,(i%2?.35:-.35)]; });
    const w=p=>toW(mul(turn(p,0,rad(10)),k),c), cen=w([0,0,0]);
    if(kind<2) B.push(atom("ion",cen,kind?"Cl":"Na",kind?34:25,{q:kind?"−":"+"}));
    else { const m=mol3("oil",{a:[["C",0,0,0],["H",0,1.09,0],["H",0,-.36,1.03],["H",.89,-.36,-.51],["H",-.89,-.36,-.51]],b:[[0,1],[0,2],[0,3],[0,4]]},{c,k,tb:0,bt:"solid"}); B.push(...m.B); W.push(...m.W); }
    const mols=P6.map((p,i)=>{ const R0=kind===0?align(add(HB[0],HB[1]),p):kind===1?align(HB[0],mul(p,-1)):align(HB[0],sub(P6[(i+1)%6],p)); return wmol(p,R0); });
    mols.forEach((m,i)=>{ const o=w(m.o); B.push(atom("so"+i,o,"O",14)); m.h.forEach((h,j)=>{ const q=w(h); B.push(atom(`sh${i}${j}`,q,"H",8.5)); W.push(...stick(o,q,14,8.5,{tone:"solid"})); });
      if(kind===0) W.push(dash(o,cen,16,28)); if(kind===1) W.push(dash(w(m.h[0]),cen,10,36)); if(kind===2) W.push(dash(w(m.h[0]),w(mols[(i+1)%6].o),10,17)); });
    L.push(lbl("cen",w([Math.cos(rad(45))*(R+1.9),Math.sin(rad(45))*(R+1.9),0]),["Na⁺ 이온","Cl⁻ 이온","기름 같은 분자"][kind],0,"sun"));
    return {B,W,L,V:[toW([-230,-200,0],c),toW([230,200,0],c)]}; }

  return {id:"water",title:"이상한 물",sub:"작고 가벼운 분자인데 하는 일은 남달라요. 수소 결합이 그 까닭이에요.",legend:SIM,key:"수소 결합 밀도 4도 끓는점 표면 장력 비열 수화 모세관",
    init:()=>({step:0,wt:25,tick:0,air:10,bf:0,lq:0,hs:0,hq:5,ion:0,tl:0,td:5}), enter:S=>{ S.tick=0; },
    acts:{jig:S=>{ S.tick++; return S.wt>0&&S.wt<100; }},
    goals:[["이웃 넷과 잡는 손",0],["4°C에서 가장 무거운 물",1],["유난히 높은 끓는점",2],["표면이 당기는 힘",3],["열을 많이 머금는 물",4],["이온을 감싸는 물",5],["가는 관을 오르는 물",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["상태",state(S.wt),0],["이어진 손",cluster(S).n+" / 4",1]];
      if(s===1){ const t=lake(S.air); return [["바깥 기온",S.air+"°C",0],["맨 위",t[0]<0?"얼음":t[0]+"°C",1],["바닥",t[2]+"°C",1]]; }
      if(s===2) return S.bf?[["CH₄",deg1(-161.5),1],["SnH₄",deg1(-51.8),0]]:[["H₂O 실제","100°C",1],["줄로 어림",deg1(pred),1]];
      if(s===3) return [["표면 장력",LQ[S.lq][1]+" mN/m",0],["버티는 힘",hold(LQ[S.lq][1]).toFixed(1)+"배",1]];
      if(s===4) return [["비열",HC[S.hs][1]+" J/g·°C",0],["온도",Math.round(heatT(S))+"°C",1]];
      if(s===5) return [["둘러싼 물",S.ion<2?"6분자":"붙지 않아요",0],["이온을 향한 쪽",["O (δ−)","H (δ+)","없음"][S.ion],1]];
      const h=rise(S); return [["관 지름",(S.td/10).toFixed(1)+" mm",0],[h<0?"내려간 높이":"오른 높이",Math.abs(h).toFixed(0)+" mm",1]]; },
    steps:[
      {n:"손잡기",k:"직접 해보기",h:"물 분자는 손이 넷이에요",legend:"끊기는 비율은 설명을 위해 어림한 값이에요. 움직이는 점선이 수소 결합이에요.",
       b:`<p>물의 H 둘은 이웃의 O를 잡고, O의 비공유 전자쌍 둘은 이웃의 H를 받아요. 그래서 한 분자가 <b>이웃 넷</b>과 수소 결합을 할 수 있어요.</p>`,
       c:S=>{ const n=cluster(S).n; return ctl(range("온도","wt",S.wt,-20,120,5,S.wt+"°C","−20°C","120°C")+GAP+playBtn("jig","흔들어 보기",450))+`<p>${S.wt<=0?"얼음에서는 넷 모두와 손을 잡아 틀이 단단해요.":S.wt>=100?"수증기에서는 분자가 멀리 흩어져 손을 놓았어요.":`물에서는 손을 놓았다 다시 잡기를 쉬지 않고 해요. 지금은 넷 중 <b>${n}개</b>예요.`}</p>`; },
       r:`물 속 수소 결합은 1조분의 몇 초마다 끊기고 다시 이어져요. 평균하면 한 분자가 셋 남짓과 손을 잡고 있어요.`,
       scene:S=>{ const {B,W,L,V}=cluster(S); return {B,W,L,V}; }},
      {n:"4°C",k:"직접 해보기",h:"호수는 위에서부터 얼어요",legend:"밀도는 1기압에서 잰 값이에요. 호수는 세 층으로 단순하게 그렸어요.",
       b:`<p>물은 식을수록 무거워지다가 <b>4°C</b>에서 가장 무거워요. 더 차가워지면 수소 결합 틀이 생기기 시작해 오히려 가벼워져요.</p>`,
       c:S=>{ const t=lake(S.air); return ctl(range("바깥 기온","air",S.air,-10,15,1,S.air+"°C","−10°C","15°C"))+`<p>1 L의 무게: 4°C 물 <b>${(rho(4)*1000).toFixed(2)} g</b>, ${t[0]<0?`얼음 <b>${(ICE*1000).toFixed(0)} g</b>`:`${t[0]}°C 물 ${(rho(t[0])*1000).toFixed(2)} g`}</p><p>${S.air>=4?"차가워진 윗물이 더 무거워서 아래로 내려가요. 물이 위아래로 섞여요.":S.air>=0?"4°C보다 차가운 물은 더 가벼워서 <b>위에 머물러요.</b> 바닥은 4°C로 남아요.":"맨 위만 얼어요. 가장 가벼운 얼음이 <b>뚜껑처럼</b> 덮어요."}</p>`; },
       r:`4°C 물이 바닥에 깔리고 얼음이 뚜껑처럼 덮어 줘서, 깊은 호수의 물고기는 얼지 않고 겨울을 나요.`,
       scene:S=>{ const t=lake(S.air), tone=v=>v<0?"white":v===4?"navy":v<4?"teal":"acc", B=t.map((v,i)=>part("bar","lk"+i,30,0,{w:330,d:230,h:52,z:(2-i)*54,m:tone(v)})), th=part("thermoO","th",-300,-60,{h:170,v:(S.air+10)/25,c:S.air<0?"var(--acc)":"var(--bad)"});
         return {B:[...B,th],L:[...t.map((v,i)=>({id:"lt"+i,x:195,y:115,z:(2-i)*54+26,dy:0,text:v<0?"얼음 0°C":`${r1(v)}°C`,tone:v===4?"sun":"mute"})),under(th,`바깥 ${S.air}°C`)],V:[[-150,-120,0],[200,120,170]]}; }},
      {n:"끓는점",k:"직접 해보기",h:"물은 줄을 크게 벗어나요",legend:"끓는점은 1기압 값이에요. 막대 높이는 절대 온도(K)에 맞췄어요.",
       b:`<p>같은 세로줄의 수소 화합물은 보통 분자가 작을수록 낮은 온도에서 끓어요. 그런데 물은 이 줄에서 크게 벗어나요. 손을 놓게 하는 데 <b>열이 더 들기</b> 때문이에요.</p>`,
       c:S=>ctl(picks("어느 줄을 볼까요?","bf",["산소 줄 (16족)","탄소 줄 (14족)"],S.bf))+`<p>${S.bf?"분자가 작을수록 낮게 끓어요. 수소 결합이 없어서 CH₄까지 <b>순서대로</b>예요.":`H₂S, H₂Se, H₂Te를 이으면 H₂O는 약 <b>${deg1(pred)}</b>에서 끓어야 해요. 실제로는 100°C예요.`}</p>`,
       r:`물이 줄을 따랐다면 지구의 물은 모두 수증기였을 거예요. NH₃와 HF도 수소 결합 때문에 줄보다 높게 끓어요.`,
       scene:S=>{ const D=BPS[S.bf], B=chart(D.map(d=>d[1]+273.15),{sp:140,w:66,d:66,unit:.5,id:"bp",lag:60,tone:i=>i===0?(S.bf?"acc":"bad"):"steel"}), L=[...B.map((b,i)=>above(b,deg1(D[i][1]),{tone:i?"mute":""})),...B.map((b,i)=>under(b,D[i][0],{tone:i?"mute":"sun"}))], W=[], top=b=>[b.x+b.w/2,b.y+b.d/2,b.h];
         if(!S.bf){ const g={id:"gh",x:B[0].x,y:B[0].y+140,z:0,w:66,d:66,h:(pred+273.15)*.5,tone:"ghost"}; B.push(g); L.push(above(g,`줄대로면 ${deg1(pred)}`,{tone:"sun"})); W.push({p:[top(B[3]),top(B[2]),top(B[1]),[g.x+33,g.y+33,g.h]],over:1}); }
         else W.push({p:B.map(top),over:1});
         return {B,L,W,V:[[-260,-60,0],[260,200,190]]}; }},
      {n:"표면",k:"직접 해보기",h:"물 위에 바늘이 떠요",legend:"표면 장력은 20°C 값이에요. 버티는 힘은 2 × 표면 장력 × 길이로 어림했어요. 바늘은 지름 1.2 mm 쇠바늘이에요.",
       b:`<p>속에 있는 분자는 사방에서 당겨지지만, 표면의 분자는 <b>옆과 안쪽으로만</b> 당겨져요. 그래서 표면이 팽팽한 막처럼 버텨요. 이 힘이 <b>표면 장력</b>이에요.</p>`,
       c:S=>{ const k=hold(LQ[S.lq][1]); return ctl(picks("바늘을 어디에 올릴까요?","lq",LQ.map(l=>l[0]),S.lq))+`<p>막이 버티는 힘이 바늘 무게의 <b>${k.toFixed(1)}배</b>예요. ${k>1?"그래서 바늘이 <b>떠요.</b>":"버티지 못하고 <b>가라앉아요.</b>"}</p>`; },
       r:`소금쟁이가 물 위를 걷는 것도 이 힘 덕분이에요. 비누는 표면 장력을 낮춰 물이 좁은 틈까지 스며들게 해요.`,
       scene:S=>{ const [nm,g,col]=LQ[S.lq], fl=hold(g)>1, bk=part("beakerO","bk",-60,60,{w:230,d:230,h:150,v:.7,c:col}), nd=part("bar","ndl",-60,60,{w:120,d:7,h:7,m:"steel",z:fl?89:5}), c=[250,-250,150], B=[bk,nd], W=[], g3=(u,v)=>toW([u,v,0],c);
         [[-62,0],[0,0],[62,0],[-62,-62],[0,-62],[62,-62]].forEach(([u,v],i)=>B.push(atom("mm"+i,g3(u,v),"O",15,{text:""})));
         W.push({p:[g3(-100,22),g3(100,22)],tone:"acc"}); [[-1,0],[1,0],[0,-1]].forEach(([a,b],i)=>W.push({p:[g3(a*18,b*18),g3(a*44,b*44)],tone:"bad",arrow:1,over:1})); [[-1,0],[1,0],[0,-1],[0,1]].forEach(([a,b])=>W.push({p:[g3(a*18,-62+b*18),g3(a*44,-62+b*44)],tone:"mute",arrow:1,over:1}));
         return {B,W,L:[above(nd,fl?"떠 있어요":"가라앉았어요",{tone:fl?"ok":"bad",dy:-40}),under(bk,nm),lbl("sf",g3(0,22),"표면의 분자",-36,"sun"),lbl("in",g3(0,-62),"속의 분자",64)]}; }},
      {n:"열 머금기",k:"직접 해보기",h:"물은 쉽게 데워지지 않아요",legend:"비열은 실온 무렵의 값이에요. 식용유와 모래는 종류마다 조금씩 달라요. 열이 새지 않는다고 보고 계산했어요.",
       b:`<p>물 1 g을 1°C 올리려면 <b>4.18 J</b>이 들어요. 흔한 물질 가운데 아주 큰 편이에요. 들어온 열이 수소 결합을 흔드는 데도 쓰이기 때문이에요.</p>`,
       c:S=>{ const [nm,c]=HC[S.hs], d=S.hq*1000/(100*c); return ctl(picks("100 g을 데워요","hs",HC.map(h=>h[0]),S.hs)+range("넣은 열","hq",S.hq,1,10,1,num(S.hq*1000)+" J","1,000 J","10,000 J"))+`<p>${num(S.hq*1000)} ÷ (100 × ${c}) = <b>${d.toFixed(0)}°C</b> 올라 ${Math.round(20+d)}°C가 돼요.${S.hs?` 같은 열로 물은 ${(S.hq*1000/418).toFixed(0)}°C만 올라요.`:""}</p>`; },
       r:`그래서 바다는 여름에 천천히 데워지고 겨울에 천천히 식어요. 바닷가가 내륙보다 여름과 겨울의 기온 차가 작은 까닭이에요.`,
       scene:S=>{ const T=heatT(S), bn=part("burnerO","bn",0,0,{w:90,d:90,h:120,k:.5+S.hq/14}), z=150, o=[part("beakerO","obj",0,0,{w:120,d:120,h:96,v:.6,z}),part("beakerO","obj",0,0,{w:120,d:120,h:96,v:.6,z,c:["#fff2b8","#f2d36b","#c9a63a"]}),part("powderO","obj",0,0,{w:130,d:130,h:50,z,c:"#e8cf9a"}),part("ingotO","obj",0,0,{w:130,d:80,h:44,z,el:"Fe"})][S.hs], th=part("thermoO","th",200,-90,{h:210,v:T/260});
         return {B:[bn,{...o,id:"obj"+S.hs},th],L:[above({...o,id:"obj"},`${HC[S.hs][0]} ${Math.round(T)}°C`,{tone:"sun"}),under(th,"처음 20°C")]}; }},
      {n:"감싸기",k:"직접 해보기",h:"물 분자가 돌아서 둘러싸요",legend:"물 분자의 방향은 전하에 끌리는 쪽으로 그렸어요. 점선은 서로 끌리는 힘이에요.",
       b:`<p>물은 O 쪽이 조금 −, H 쪽이 조금 +예요. 그래서 이온 둘레에 모여 <b>맞는 쪽을 돌려</b> 감싸요. 감싸인 이온은 결정에서 떨어져 나와 물에 퍼져요.</p>`,
       c:S=>ctl(picks("가운데에 무엇을 둘까요?","ion",["Na⁺ 이온","Cl⁻ 이온","기름 같은 분자"],S.ion))+`<p>${["Na⁺는 +라서 물의 <b>O 쪽(δ−)</b>이 향해요.","Cl⁻는 −라서 물의 <b>H 쪽(δ+)</b>이 향해요.","치우침이 없어서 물이 붙잡지 않아요. 물은 <b>물끼리만</b> 손을 잡아요."][S.ion]}</p>`,
       r:`그래서 소금과 설탕은 물에 잘 녹고 기름은 따로 떠요. 녹는 양과 빠르기는 ‘생활 속 화학’ 앱에서 이어져요.`,
       scene:shell},
      {n:"관 오르기",k:"직접 해보기",h:"가는 관일수록 높이 올라요",legend:"물과 에탄올은 유리를 완전히 적신다고(접촉각 0°), 수은은 140°로 보고 계산했어요. 높이는 그림에서 줄였어요.",
       b:`<p>물은 유리 벽에 끌려 벽을 타고 올라가요. 관이 가늘수록 들어 올릴 물이 적어서 <b>더 높이</b> 올라요. 이것이 <b>모세관 현상</b>이에요.</p>`,
       c:S=>{ const h=rise(S); return ctl(picks("액체","tl",CAP.map(c=>c[0]),S.tl)+range("관의 지름","td",S.td,2,20,1,(S.td/10).toFixed(1)+" mm","0.2 mm","2 mm"))+`<p>${h>0?`높이 = 2 × 표면 장력 ÷ (밀도 × 중력 × 반지름) = <b>${h.toFixed(0)} mm</b>`:`수은은 유리보다 자기끼리 더 세게 당겨서 오히려 <b>${(-h).toFixed(0)} mm</b> 내려가요.`}</p>`; },
       r:`휴지와 수건이 물을 빨아들이는 것도 섬유 사이의 가는 틈 때문이에요. 나무가 물을 올리는 데도 이 힘이 한몫해요.`,
       scene:S=>{ const h=rise(S), tb=part("chem3Tube","tb",0,0,{rr:5+S.td*.9,lv:h*1.3,c:CAP[S.tl][4],up:h<0}); return {B:[tb],L:[{id:"lv",x:30,y:-30,z:clamp(34+h*1.3,10,268),dy:0,text:`${h<0?"−":""}${Math.abs(h).toFixed(0)} mm`,tone:"sun"},under(tb,CAP[S.tl][0]+" 접시")],V:[[0,0,290]]}; }}
    ]};
})();

/* ═════════ FORCE 분자끼리 당기는 힘 ═════════ */
const FORCEL=(()=>{
  const cloud=(id,c,h,o)=>part("chem3Cloud",id,c[0],c[1],{z:c[2]-h/2,w:h*.72,d:h*.72,h,...o});
  // 원자: 전자 수, 그림 크기, 흔들리는 정도, 끓는점(°C)
  const NOB=[["헬륨","He",2,74,.25,-268.9],["아르곤","Ar",18,118,.6,-185.8],["제논","Xe",54,150,1,-108.1]];
  const wob=(S,amp)=>amp*(.62*Math.sin(S.ph*1.3)+.38*Math.sin(S.ph*3.1+1));
  // 끓는점과 녹는점(°C, 1기압), 전자 수
  const FAM=[[["F₂",18,-188.1,-219.6],["Cl₂",34,-34,-101.5],["Br₂",70,58.8,-7.2],["I₂",106,184.3,113.7]],[["CH₄",10,-161.5,-182.5],["C₂H₆",18,-88.6,-182.8],["C₃H₈",26,-42.1,-187.7],["C₄H₁₀",34,-.5,-138.3],["C₅H₁₂",42,36.1,-129.7],["C₆H₁₄",50,68.7,-95.3],["C₈H₁₈",66,125.6,-56.8]]];
  const phase=([,,b,m])=>m>25?"고체":b>25?"액체":"기체";
  // 펜테인 세 가지(탄소만, Å)와 끓는점
  const zz=n=>seq(n,i=>[(i-(n-1)/2)*1.27,i%2?.42:-.42,0]), tdir=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]];
  const PEN=[["곧은 사슬",36.1,zz(5).map(p=>[p[1],p[0],0]),[[0,1],[1,2],[2,3],[3,4]]],["가지 하나",27.8,[...zz(4).map(p=>[p[1],p[0],0]),[-1.1,-.4,1.0]],[[0,1],[1,2],[2,3],[1,4]]],["공 모양",9.5,[[0,0,0],...tdir.map(d=>mul(d,1.54))],[[0,1],[0,2],[0,3],[0,4]]]];
  const penPair=k=>{ const P=PEN[k][2], span=Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0])), gap=k===2?3.6+span:4.1+span*.15, A=P.map(p=>add(p,[-gap/2-0,0,0])), B=P.map(p=>add(p,[gap/2,0,0])); let n=0; A.forEach(a=>B.forEach(b=>{ if(len(sub(a,b))<4.6) n++; })); return {A,B,n}; };
  const pull=d=>Math.pow(.4/d,6);
  // 수소 결합이 있는 분자와 없는 분자(분자량이 비슷한 짝)
  const ETHER=(()=>{ const O=[0,.4,0], C1=[1.17,-.39,0], C2=[-1.17,-.39,0], d=[[.94,.34,0],[-.2,-.6,.77],[-.2,-.6,-.77]], H=(c,s)=>d.map(v=>add(c,mul(unit([v[0]*s,v[1],v[2]]),1.09)));
    return {a:[["O",...O],["C",...C1],["C",...C2],...H(C1,1).map(p=>["H",...p]),...H(C2,-1).map(p=>["H",...p])],b:[[0,1],[0,2],[1,3],[1,4],[1,5],[2,6],[2,7],[2,8]]}; })();
  const HFM={a:[["F",0,0,0],["H",.92,0,0]],b:[[0,1]]}, NE={a:[["Ne",0,0,0]],b:[]};
  // [이름, 분자, 산소/플루오린 번호, H 번호, 받는 쪽 돌림, 끓는점, 분자량]
  const PAIR=[[["H₂O",MOLS.H2O,0,2,90,100,18],["CH₄",MOLS.CH4,-1,-1,0,-161.5,16]],[["에탄올",MOLS.C2H5OH,2,3,-90,78.4,46],["다이메틸 에테르",ETHER,-1,-1,0,-24.8,46]],[["HF",HFM,0,1,60,19.5,20],["네온",NE,-1,-1,0,-246,20]]];
  const roll=(M,ai,deg0,at)=>{ const c=Math.cos(rad(deg0)), s=Math.sin(rad(deg0)), o=M.a[Math.max(0,ai)].slice(1); return {a:M.a.map(([e,...p])=>{ const q=sub(p,o); return [e,q[0]*c-q[1]*s+at[0],q[0]*s+q[1]*c+at[1],q[2]+at[2]]; }),b:M.b}; };
  const ang=(M,i,j)=>deg(Math.atan2(M.a[j][2]-M.a[i][2],M.a[j][1]-M.a[i][1]));
  function pairs(S){ const [hb,no]=PAIR[S.pr], c=[0,0,150], k=44, B=[], W=[], L=[], [nm,M,oi,hi,rr]=hb, r0=-ang(M,oi,hi);
    const d1=roll(M,oi,r0,[-2.4,1.9,0]), hp=d1.a[hi].slice(1), d2=roll(M,oi,rr,add(hp,[1.9,0,0])), sh=-(hp[0]+1.9-2.4)/2;
    [d1,d2].forEach((m,i)=>{ const q=mol3("hb"+i,{a:m.a.map(([e,...p])=>[e,p[0]+sh,p[1],p[2]]),b:m.b},{c,k,tb:rad(8)}); B.push(...q.B); W.push(...q.W); });
    const w=p=>toW(mul(turn(add(p,[sh,0,0]),0,rad(8)),k),c); W.push(dash(w(hp),w(d2.a[oi].slice(1)),10,17));
    const [nm2,M2]=no; [[-2.2,0],[2.2,180]].forEach(([u,r],i)=>{ const m=roll(M2,0,r,[u,-2.1,0]), q=mol3("nb"+i,m,{c,k,tb:rad(8)}); B.push(...q.B); W.push(...q.W); });
    L.push(lbl("ta",w([-sh,3.6,0]),`${nm} ${deg1(hb[5])}`,0,"sun"),lbl("tb",w([-sh,-3.9,0]),`${nm2} ${deg1(no[5])}`,0));
    return {B,W,L,V:[w([-7-sh,0,0]),w([7-sh,0,0]),w([-sh,4.5,0]),w([-sh,-4.6,0])]}; }
  // 물 4분자: 끓이기와 쪼개기
  const GRID=[[0,0],[2.9,0],[2.9,-2.9],[0,-2.9]], TO=[0,-90,180,90], VAP=40.7, OHB=463;
  function split(S){ const c=[-60,60,150], k=52, B=[], W=[], L=[], r=rng(8), w=p=>toW(mul(turn(p,0,rad(10)),k),c), mode=S.bs, wm=[];
    GRID.forEach(([u,v],i)=>{ const M=roll(MOLS.H2O,0,TO[i]+37.8,[u,v,0]), sp=mode===1?1.9:1; let a=M.a.map(([e,...p])=>[e,...mul(sub(p,[1.45,-1.45,0]),sp)]);
      if(mode===2){ a=a.map(([e,...p],j)=>j?[e,...add(p,[(p[0]-a[0][1])*1.6+(r()-.5)*.6,(p[1]-a[0][2])*1.6+(r()-.5)*.6,0])]:[e,...p]); }
      const q=mol3("w"+i,{a,b:mode===2?[]:M.b},{c,k,tb:rad(10),rk:1.35}); B.push(...q.B); W.push(...q.W); wm.push(a); });
    if(!mode) wm.forEach((a,i)=>W.push(dash(w(a[2].slice(1)),w(wm[(i+1)%4][0].slice(1)),14,22)));
    const E=[VAP,2*OHB], bars=chart(E,{x:150,y:-250,sp:120,w:60,d:60,unit:.2,id:"en",lag:80,tone:i=>i===mode-1?"sun":"steel"});
    return {B:[...B,...bars],W,L:[above(bars[0],`끓이기 ${Math.round(VAP)} kJ`,{tone:mode===1?"":"mute"}),above(bars[1],`쪼개기 ${num(2*OHB)} kJ`,{tone:mode===2?"":"mute"}),lbl("st",w([0,3.4,0]),["물 4분자","분자 그대로 흩어져요","원자로 쪼개졌어요"][mode],-40,mode?"sun":undefined)],V:[w([-4,-4,0]),w([4,4,0])]}; }
  // 마르기: 20°C 증기압(kPa)
  const DRY=[["물",2.3,"acc"],["에탄올",5.9,""],["아세톤",24.6,"sun"]], left=(S,i)=>Math.max(0,1-S.tt*DRY[i][1]/24.6);
  return {id:"force",title:"분자끼리 당기는 힘",sub:"분자 사이의 약한 끌림이 끓는점, 마르는 빠르기, 도마뱀붙이 발까지 정해요.",legend:SIM,key:"분산력 런던 힘 분자 사이 힘 수소 결합 끓는점 증기압 도마뱀붙이",
    init:()=>({step:0,ph:0,ng:1,fm:0,fi:0,pn:0,gd:4,pr:0,bs:0,tt:0}), enter:S=>{ S.ph=0; S.tt=0; }, changed:(S,k)=>{ if(k==="fm") S.fi=0; },
    acts:{wob:(S,dt=.05)=>{ S.ph+=dt*4; return true; }, dry:S=>{ S.tt=r1(S.tt+.1); return S.tt<11; }, wet:S=>{ S.tt=0; }},
    goals:[["잠깐 생기는 치우침",0],["클수록 센 끌림",1],["모양과 닿는 넓이",2],["바짝 닿아야 센 힘",3],["수소 결합의 힘",4],["끓을 때 끊는 것",5],["빨리 마르는 액체",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const g=NOB[S.ng]; return [["원자",g[0],0],["전자",g[2]+"개",0],["끓는점",deg1(g[5]),1]]; }
      if(s===1){ const f=FAM[S.fm][S.fi]; return [["분자",f[0],0],["전자",f[1]+"개",0],["끓는점",deg1(f[2]),1],["실온에서",phase(f),1]]; }
      if(s===2) return [["분자","C₅H₁₂",0],["닿는 곳",penPair(S.pn).n+"군데",1],["끓는점",deg1(PEN[S.pn][1]),1]];
      if(s===3) return [["틈",(S.gd/10).toFixed(1)+" nm",0],["끌림",pct(pull(S.gd/10)),1]];
      if(s===4){ const [a,b]=PAIR[S.pr]; return [["분자량",`${a[6]} · ${b[6]}`,0],[a[0],deg1(a[5]),1],[b[0],deg1(b[5]),1]]; }
      if(s===5) return [["끊는 것",["–","분자 사이의 손","분자 속 결합"][S.bs],1],["1몰당",["–",Math.round(VAP)+" kJ",num(2*OHB)+" kJ"][S.bs],1]];
      return [["지난 시간",S.tt.toFixed(1)+"분",0],...DRY.map((d,i)=>[d[0],pct(left(S,i)),i===0?1:0])]; },
    steps:[
      {n:"잠깐 치우침",k:"직접 해보기",h:"극성이 없어도 잠깐은 치우쳐요",legend:"전자구름이 흔들리는 모습은 설명을 위해 그린 거예요. 끓는점은 1기압 값이에요.",
       b:`<p>전자는 쉬지 않고 움직여서 아주 잠깐 한쪽으로 몰리기도 해요. 그 치우침이 옆 원자의 전자를 밀어 <b>같은 쪽으로</b> 치우치게 해요. 그러면 둘이 서로 끌려요.</p>`,
       c:S=>{ const g=NOB[S.ng]; return ctl(picks("원자","ng",NOB.map(n=>n[0]),S.ng)+GAP+playBtn("wob","흔들어 보기",40))+`<p>${["전자가 2개뿐이라 구름이 작고 단단해요. 거의 흔들리지 않아요.","전자가 18개라 구름이 커서 더 크게 흔들려요.","전자가 54개라 구름이 아주 커요. 가장 크게 흔들려요."][S.ng]} 끓는점은 <b>${deg1(g[5])}</b>예요.</p>`; },
       r:`이 끌림을 분산력(런던 힘)이라고 해요. 극성이 있든 없든, 모든 분자 사이에 있어요.`,
       scene:S=>{ const [,el,,h,amp]=NOB[S.ng], a=wob(S,amp), b=a*.75, gap=h*.72*1.05, c=[0,0,150], pA=toW([-gap/2-8,0,0],c), pB=toW([gap/2+8,0,0],c), A=cloud("ca",pA,h,{sh:a,n:Math.min(8,NOB[S.ng][2]),el,a:S.ph}), B=cloud("cb",pB,h,{sh:b,n:Math.min(8,NOB[S.ng][2]),el,a:-S.ph}), on=Math.abs(a)>.2, s=a>0, R=h*.36;
         const tag=(id,p,u,t)=>lbl(id,toW([u,0,0],p),t,-R-24,t==="δ−"?"bad":"sun");
         return {B:[A,B],L:on?[tag("a1",pA,-R*.8,s?"δ+":"δ−"),tag("a2",pA,R*.8,s?"δ−":"δ+"),tag("b1",pB,-R*.8,s?"δ+":"δ−"),tag("b2",pB,R*.8,s?"δ−":"δ+")]:[lbl("calm",toW([0,0,0],c),"고르게 퍼진 구름",R+40)],W:on?[{p:[toW([-14,0,0],c),toW([14,0,0],c)],tone:"acc",over:1}]:[],V:[toW([-gap-h*.4,0,0],c),toW([gap+h*.4,0,0],c),toW([0,h*.62,0],c),toW([0,-h*.62,0],c)]}; }},
      {n:"클수록 세짐",k:"직접 해보기",h:"큰 분자일수록 높게 끓어요",legend:"끓는점과 녹는점은 1기압 값이에요. 점선은 실온(25°C) 높이예요.",
       b:`<p>전자가 많아 구름이 큰 분자일수록 잘 흔들려서 서로 세게 끌려요. 그래서 닮은 분자끼리는 <b>클수록 높은 온도</b>에서 끓어요.</p>`,
       c:S=>{ const F=FAM[S.fm], f=F[S.fi]; return ctl(picks("무리","fm",["할로젠","탄소 사슬"],S.fm)+range("분자","fi",S.fi,0,F.length-1,1,f[0],F[0][0],F.at(-1)[0]))+`<p>${f[0]}: 전자 ${f[1]}개, 끓는점 <b>${deg1(f[2])}</b>. 실온에서 <b>${phase(f)}</b>예요.</p>`; },
       r:`가스레인지의 메테인과 양초의 파라핀은 둘 다 탄소 사슬이에요. 파라핀은 사슬이 훨씬 길어서 실온에서 굳어 있어요.`,
       scene:S=>{ const F=FAM[S.fm], n=F.length, sp=n>4?82:130, B=chart(F.map(f=>(f[2]+273.15)*.45),{sp,w:n>4?52:70,d:n>4?52:70,unit:1,id:"fb"+S.fm,lag:50,tone:i=>i===S.fi?"sun":F[i][2]>25?"acc":"steel"}), x0=B[0].x-30, x1=B.at(-1).x+B.at(-1).w+30, zr=298.15*.45;
         return {B,W:[{p:[[x0,0,zr],[x1,0,zr]],over:1}],L:[above(B[S.fi],`${F[S.fi][0]} ${deg1(F[S.fi][2])}`,{tone:"sun"}),{id:"rt",x:x1,y:0,z:zr,dy:-22,text:"실온 25°C",tone:"mute"},under(B[0],F[0][0]),under(B.at(-1),F.at(-1)[0])],V:[[-330,0,0],[330,0,215]]}; }},
      {n:"모양",k:"직접 해보기",h:"같은 C₅H₁₂, 다른 끓는점",legend:"H는 빼고 탄소만 그렸어요. 닿는 곳은 두 분자의 탄소끼리 4.6 Å보다 가까운 쌍을 센 거예요.",
       b:`<p>세 분자는 모두 C₅H₁₂예요. 원자도 전자도 똑같아요. 그런데 길쭉한 분자는 이웃과 <b>넓게 닿고</b>, 둥근 분자는 조금만 닿아요.</p>`,
       c:S=>{ const p=penPair(S.pn); return ctl(picks("모양","pn",PEN.map(p=>p[0]),S.pn))+`<p>이웃과 가까이 닿는 곳이 <b>${p.n}군데</b>, 끓는점은 <b>${deg1(PEN[S.pn][1])}</b>예요. ${S.pn===2?"공처럼 둥글어서 점으로만 닿아요.":S.pn?"가지가 나와 나란히 붙기 어려워요.":"나란히 누워 길게 닿아요."}</p>`; },
       r:`스파게티 면처럼 긴 사슬은 서로 많이 닿고 얽혀요. 그래서 긴 사슬로 된 기름은 끈적하고, 더 길면 왁스처럼 굳어요.`,
       scene:S=>{ const {A,B}=penPair(S.pn), M=PEN[S.pn], c=[0,0,150], k=50, w=p=>toW(mul(turn(p,0,rad(18)),k),c), BX=[], W=[];
         [A,B].forEach((P,m)=>{ P.forEach((p,i)=>BX.push(atom(`pc${m}_${i}`,w(p),"C",17))); M[3].forEach(([i,j])=>W.push(...stick(w(P[i]),w(P[j]),17,17))); });
         A.forEach(a=>B.forEach(b=>{ if(len(sub(a,b))<4.6) W.push(dash(w(a),w(b),18,18)); }));
         return {B:BX,W,L:[lbl("nm",w([0,3.2,0]),M[0],0,"sun")],V:[w([-5.5,0,0]),w([5.5,0,0]),w([0,3.6,0]),w([0,-3.4,0])]}; }},
      {n:"도마뱀붙이",k:"직접 해보기",h:"바짝 닿아야 세게 붙어요",legend:"끌림 에너지가 거리의 6제곱에 반비례한다고 보고, 0.4 nm일 때를 100%로 뒀어요.",
       b:`<p>도마뱀붙이 발바닥에는 아주 가는 털이 <b>수십만 개</b> 나 있고, 털 끝은 더 잘게 갈라져요. 그 끝이 벽에 바짝 닿아 분자 사이의 끌림으로 매달려요.</p>`,
       c:S=>{ const d=S.gd/10, p=pull(d); return ctl(range("털 끝과 벽 사이","gd",S.gd,4,20,1,d.toFixed(1)+" nm","바짝","멀리"))+`<p>틈이 ${d.toFixed(1)} nm면 끌림은 가장 가까울 때의 <b>${pct(p)}</b>예요. ${d<.6?"바짝 닿으면 세게 끌려요.":"조금만 멀어져도 거의 사라져요."}</p>`; },
       r:`그래서 발가락을 비스듬히 들어 올리면 쉽게 떨어져요. 이 원리를 흉내 낸 접착 테이프도 연구되고 있어요.`,
       scene:S=>{ const d=S.gd/10, p=pull(d), c=[0,0,120], gpx=d*95, B=[], W=[], w=(u,v)=>toW([u,v,0],c);
         seq(7,i=>B.push(atom("wl"+i,w(-150+i*50,-70),"Si",20,{text:""}))); seq(5,i=>B.push(atom("tp"+i,w(-100+i*50,-70+40+gpx),"C",17,{text:""}))); seq(3,i=>B.push(atom("tq"+i,w(-50+i*50,-70+40+gpx+42),"C",17,{text:""}))); B.push(atom("tr0",w(0,-70+40+gpx+84),"C",17,{text:""}));
         if(p>.005) seq(5,i=>W.push({p:[w(-100+i*50,-70+40+gpx-18),w(-100+i*50,-70+21)],tone:p>.3?"acc":"mute",arrow:1,over:1}));
         const bar=part("bar","pl",260,-60,{w:60,d:60,h:Math.max(3,p*180),m:"sun",grow:1});
         return {B:[...B,bar],W,L:[lbl("wl",w(-205,-70),"벽",0),lbl("tp",w(-140,-70+40+gpx+30),"털 끝",0,"sun"),above(bar,"끌림 "+pct(p),{tone:"sun"})],V:[w(-200,-110),w(200,200),[260,-60,190]]}; }},
      {n:"수소 결합",k:"직접 해보기",h:"무게가 같아도 끓는점이 달라요",legend:"분자 모형은 실제 결합 길이에 가깝게 그렸어요. 점선이 수소 결합이에요.",
       b:`<p>무게가 거의 같은 두 분자를 견줘 봐요. O나 F에 붙은 H가 있으면 이웃과 <b>수소 결합</b>을 해서, 분산력만 있을 때보다 훨씬 높은 온도에서 끓어요.</p>`,
       c:S=>{ const [a,b]=PAIR[S.pr]; return ctl(picks("짝","pr",PAIR.map(p=>`${p[0][0]} · ${p[1][0]}`),S.pr))+`<p>${a[0]} <b>${deg1(a[5])}</b>, ${b[0]} <b>${deg1(b[5])}</b>. 무게는 거의 같은데 <b>${Math.round(a[5]-b[5])}°C</b>나 차이 나요.</p>`; },
       r:`에탄올과 다이메틸 에테르는 원자의 종류와 개수까지 같아요(C₂H₆O). O에 붙은 H가 있느냐만 달라요.`,
       scene:pairs},
      {n:"끊는 것",k:"직접 해보기",h:"끓을 때는 무엇이 끊어질까요?",legend:"기화열은 100°C에서 40.7 kJ/mol, O–H 결합 에너지는 평균 463 kJ/mol로 계산했어요. 막대는 물 1몰(18 g)에 드는 에너지예요.",
       b:`<p>물이 끓을 때 끊어지는 것은 분자 <b>사이</b>의 손이에요. 분자 안의 O–H 결합은 그대로라서, 수증기도 여전히 H₂O예요.</p>`,
       c:S=>ctl(picks("물에 무엇을 할까요?","bs",["그대로","끓이기","원자로 쪼개기"],S.bs))+`<p>${["점선이 분자 사이의 손(수소 결합)이에요. 실선은 분자 안의 결합이에요.",`물 1몰을 끓여 떼어 놓는 데 약 <b>${Math.round(VAP)} kJ</b>이 들어요.`,`O–H 둘을 끊으려면 약 <b>${num(2*OHB)} kJ</b>, 끓일 때의 약 <b>${Math.round(2*OHB/VAP)}배</b>예요.`][S.bs]}</p>`,
       r:`얼음이 녹을 때도 분자 사이의 손만 일부 풀려요. 물을 수소와 산소로 나누려면 전기 분해처럼 훨씬 큰 에너지를 넣어야 해요.`,
       scene:split},
      {n:"마르기",k:"직접 해보기",h:"무엇이 먼저 마를까요?",legend:"마르는 빠르기가 20°C 증기압(물 2.3, 에탄올 5.9, 아세톤 24.6 kPa)에 비례한다고 보고 어림했어요.",
       b:`<p>분자끼리 당기는 힘이 약할수록 표면의 분자가 쉽게 튀어 나가요. 같은 양을 떨어뜨리고 <b>무엇이 먼저 마르는지</b> 봐요.</p>`,
       c:S=>{ const L=DRY.map((d,i)=>left(S,i)); return ctl(playBtn("dry","말려 보기",120)+act("wet","다시 떨어뜨리기",1))+`<p>${!S.tt?"아세톤, 에탄올, 물을 같은 양씩 떨어뜨렸어요.":L[2]>0?"가장 약하게 끌리는 아세톤이 가장 빨리 줄어요.":L[0]>0?`아세톤은 다 말랐는데 물은 아직 <b>${pct(L[0])}</b> 남았어요.`:"이제 모두 말랐어요. 물이 가장 오래 걸렸어요."}</p>`; },
       r:`알코올 솜으로 닦으면 시원한 까닭도 같아요. 빨리 날아가면서 피부의 열을 가져가기 때문이에요.`,
       scene:S=>{ const tr=part("pad","tray",0,0,{w:560,d:210,h:6}), B=[tr], W=[], L=[]; DRY.forEach(([nm,p,t],i)=>{ const v=left(S,i), r=8+52*Math.sqrt(v), x=-180+i*180; B.push({id:"pd"+i,...CYL,x:x-r,y:-r,z:6,w:2*r,d:2*r,h:v>0?5:.5,tone:(t?t+" ":"")+"thin",o:v>0?1:0}); if(v>0) W.push({p:[[x,0,14],[x,0,130]],flow:{n:Math.max(1,Math.round(p/6)),dur:1.8,tone:"acc"}}); L.push({id:"pl"+i,x,y:0,z:6,dy:72,text:`${nm} ${pct(v)}`,tone:v>0?(i===2?"sun":""):"mute"}); }); return {B,W,L,V:[[0,0,140]]}; }}
    ]};
})();

/* ═════════ NETWORK 다이아몬드와 흑연 ═════════ */
const NETL=(()=>{
  const SUPC={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"}, sup=s=>String(s).replace(/[-0-9]/g,c=>SUPC[c]);
  const bondsAt=(P,d,tol=.08)=>{ const b=[]; P.forEach((p,i)=>P.forEach((q,j)=>{ if(j>i&&Math.abs(len(sub(p,q))-d)<tol) b.push([i,j]); })); return b; };
  // 다이아몬드: [111]을 위로 세운 덩어리(Å)
  const DIA=(()=>{ const a=3.567, F=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]], R=align([1,1,1],[0,1,0]), P=[];
    for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++) for(let k=-2;k<=2;k++) for(const f of F) for(const s of [0,.25]){ const p=R(mul(add([i,j,k],add(f,[s,s,s])),a)), q=add(p,[0,-.26,0]); if(Math.abs(q[1])<=2.7&&Math.hypot(q[0],q[2])<=3.9) P.push(q); }
    const b=bondsAt(P,1.545); return {P,b}; })();
  // 흑연: 판 셋(Å). 판 사이 3.35, 판마다 육각형 가운데를 맞췄어요
  const sheet=(lay,rad0=3.9,y=0)=>{ const P=[], a1=[2.46,0], a2=[1.23,2.1304], bb=[1.23,.7101], sh=lay%2?bb:[0,0];
    for(let i=-5;i<=5;i++) for(let j=-5;j<=5;j++) for(const s of [[0,0],bb]){ const x=i*a1[0]+j*a2[0]+s[0]+sh[0], z=i*a1[1]+j*a2[1]+s[1]+sh[1]-1.42; if(Math.hypot(x,z)<=rad0) P.push([x,y,z]); } return P; };
  const GRA=(lay=3,shift=0)=>{ const P=[]; for(let L=0;L<lay;L++) sheet(L).forEach(p=>P.push([p[0]+(L===lay-1?shift:L===lay-2?shift/2:0),(L-(lay-1)/2)*3.35,p[2]])); return {P,b:bondsAt(P,1.42,.06)}; };
  // 풀러렌 C60: 깎은 정이십면체의 꼭짓점, 변 1.42 Å
  const C60=(()=>{ const f=(1+Math.sqrt(5))/2, base=[[0,1,3*f],[1,2+f,2*f],[f,2,2*f+1]], P=[];
    for(const v of base) for(const sx of [1,-1]) for(const sy of [1,-1]) for(const sz of [1,-1]){ const q=[v[0]*sx,v[1]*sy,v[2]*sz]; for(const p of [[q[0],q[1],q[2]],[q[1],q[2],q[0]],[q[2],q[0],q[1]]]) if(!P.some(o=>len(sub(o,p))<1e-6)) P.push(p); }
    const S=P.map(p=>mul(p,.71)); return {P:S,b:bondsAt(S,1.42,.05)}; })();
  // 탄소 나노튜브 (8,0) 한 토막: 축은 가로
  const TUBE=(()=>{ const n=8, R=n*2.46/(2*Math.PI), P=[]; let z=0; for(let r=0;r<8;r++){ if(r) z+=r%2?.71:1.42; const ph=(Math.floor((r+1)/2)%2)*Math.PI/n; for(let i=0;i<n;i++){ const t=2*Math.PI*i/n+ph; P.push([z,R*Math.cos(t),R*Math.sin(t)]); } }
    const m=z/2, S=P.map(p=>[p[0]-m,p[1],p[2]]); return {P:S,b:bondsAt(S,1.42,.06),R}; })();
  // 이산화 규소 그물(크리스토발라이트를 단순하게): Si는 다이아몬드 자리, O는 Si 사이
  const SIO=(()=>{ const a=3.1*4/Math.sqrt(3), F=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]], R=align([1,1,1],[0,1,0]), si=[];
    for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++) for(let k=-2;k<=2;k++) for(const f of F) for(const s of [0,.25]){ const p=R(mul(add([i,j,k],add(f,[s,s,s])),a)); if(len(add(p,[0,-1.2,0]))<=6.3) si.push(p); }
    const O=[], b=[]; si.forEach((p,i)=>si.forEach((q,j)=>{ if(j>i&&Math.abs(len(sub(p,q))-3.1)<.1){ O.push(mul(add(p,q),.5)); b.push([i,si.length+O.length-1],[j,si.length+O.length-1]); } }));
    return {P:[...si,...O],b,ns:si.length}; })();
  const CO2S=[[-2.6,1.6,.6],[2.4,2.2,-.8],[-1.8,-2.1,-.5],[2.8,-1.5,.9]].map((c,i)=>[c,[[1,0,0],[.5,.6,.62],[.7,-.3,.65],[0,.4,.92]][i]]);
  function draw(pre,P,b,o){ const c=o.c||[0,0,150], k=o.k||40, w=p=>toW(mul(turn(p,o.t||0,o.tb??rad(18)),k),c), Q=P.map(w), tw=P.map(p=>turn(p,o.t||0,o.tb??rad(18))[2]), dim=i=>o.back!=null&&tw[i]<o.back, el=i=>o.el?.(i)||"C", rr=i=>o.r?.(i)||10;
    const B=P.map((p,i)=>atom(pre+i,Q[i],el(i),rr(i),{text:"",...(dim(i)?{dim:1}:{})})), W=b.flatMap(([i,j])=>stick(Q[i],Q[j],rr(i),rr(j),{tone:dim(i)&&dim(j)?"mute":o.thin?"solid":"solid thick"}));
    return {B,W,w}; }
  // 에너지 언덕: 0~1 위치의 높이, 왼쪽 골짜기가 다이아몬드
  const EH=x=>28+12/(1+Math.exp((x-.5)/.03))+150*Math.exp(-(((x-.5)/.1)**2)), NH=25, EA=700e3, life=T=>1/(1e13*Math.exp(-EA/(8.314*(T+273.15))));
  const span=s=>s<1e-3?"1,000분의 1초 안":s<60?s.toFixed(s<1?3:0)+"초":s<3600*24?Math.round(s/3600*10)/10+"시간":s<3.15e7*1e3?Math.round(s/3.15e7)+"년":"10"+sup(Math.floor(Math.log10(s)))+"초";
  const peelN=S=>{ let n=2985075; for(let i=0;i<S.pl;i++) n=Math.ceil(n/2); return n; }, thick=n=>{ const nm=n*.335; return nm>=1e6?(nm/1e6).toFixed(2)+" mm":nm>=1e3?(nm/1e3).toFixed(nm>=1e4?0:1)+" μm":nm.toFixed(nm<10?2:0)+" nm"; };
  return {id:"carbon",title:"다이아몬드와 흑연",sub:"같은 탄소 원자라도 어떻게 이어지느냐에 따라 가장 단단한 보석도, 연필심도 돼요.",legend:SIM,key:"그물 구조 공유 결합 결정 다이아몬드 흑연 그래핀 풀러렌 나노튜브 석영",
    init:()=>({step:0,cn:0,ct:20,ps:0,ec:1,eph:0,pl:0,fs:0,ft:30,sc:1,ht:25,ph:0}), enter:S=>{ S.eph=0; S.ph=0; },
    acts:{flow:(S,dt=.05)=>{ S.eph+=dt; return true; }, peel:S=>{ if(peelN(S)>1) S.pl++; }, glue:S=>{ S.pl=0; }, wob:(S,dt=.05)=>{ S.ph+=dt*6; return true; }},
    goals:[["같은 탄소, 다른 이음",0],["단단함과 미끄러움",1],["전기가 통하는 흑연",2],["원자 한 겹 그래핀",3],["공과 관 모양 탄소",4],["모래의 그물",5],["바뀌지 않는 다이아몬드",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return S.cn?[["이웃","3개",1],["결합 길이","142 pm",0],["밀도","2.27 g/cm³",0]]:[["이웃","4개",1],["결합 길이","154 pm",0],["밀도","3.51 g/cm³",0]];
      if(s===1) return [["모스 굳기",S.cn?"1~2":"10",1],["밀린 거리",S.cn?(S.ps*.3).toFixed(1)+" Å":"0 Å",1]];
      if(s===2) return [["결합에 쓴 전자",S.ec?"3개":"4개",0],["떠도는 전자",S.ec?"1개":"0개",1]];
      if(s===3){ const n=peelN(S); return [["겹",big(n)+"겹",1],["두께",thick(n),0]]; }
      if(s===4) return S.fs?[["지름",`약 ${(TUBE.R*2/10+.34).toFixed(1)} nm`,0],["이웃","3개",1]]:[["탄소","60개",0],["오각형 · 육각형","12개 · 20개",1]];
      if(s===5) return S.sc?[["Si 하나에 O","4개",0],["O 하나에 Si","2개",0],["녹는점","약 1,700°C",1]]:[["상태 (실온)","기체",0],["기체가 되는 온도",deg1(-78.5),1]];
      return [["온도",num(S.ht)+"°C",0],["언덕 넘는 데",span(life(S.ht)),1]]; },
    steps:[
      {n:"다른 이음",k:"직접 해보기",h:"같은 탄소, 다른 이음",legend:"원자 위치는 실제 결합 길이(다이아몬드 154 pm, 흑연 142 pm, 판 사이 335 pm)로 계산했어요.",
       b:`<p>둘 다 탄소 원자로만 돼 있어요. 다이아몬드는 원자마다 이웃 <b>넷</b>과 입체로 이어지고, 흑연은 이웃 <b>셋</b>과 평평한 판을 이뤄 판이 겹겹이 쌓여요.</p>`,
       c:S=>ctl(picks("탄소","cn",["다이아몬드","흑연"],S.cn)+range("돌리기","ct",S.ct,0,360,5,S.ct+"°","0°","360°"))+`<p>${S.cn?"판 안은 단단히 이어졌지만, 판과 판 사이는 약한 <b>분산력</b>으로만 붙어 있어요.":"어느 쪽으로 봐도 결합이 빈틈없이 이어진 <b>그물</b>이에요. 거대한 분자 하나와 같아요."}</p>`,
       r:`흑연은 판 사이가 넓어서 다이아몬드보다 가벼워요. 밀도가 2.27 대 3.51 g/cm³예요.`,
       scene:S=>{ const M=S.cn?GRA():DIA, d=draw("cn",M.P,M.b,{t:rad(S.ct),tb:rad(S.cn?24:14),k:42}); return {B:d.B,W:d.W,L:S.cn?[lbl("gl",d.w([4.2,3.35,0]),"판",0,"sun"),lbl("gg",d.w([4.6,1.6,0]),"판 사이 335 pm",0)]:[lbl("dl",d.w([0,3.3,0]),"모든 원자가 이웃 넷과",-10,"sun")],V:[d.w([-4.6,-3.8,0]),d.w([4.6,3.9,0])]}; }},
      {n:"밀어 보기",k:"직접 해보기",h:"단단한 것과 미끄러운 것",legend:"원자 위치는 실제 결합 길이로 계산했어요. 미는 힘은 설명을 위한 그림이에요.",
       b:`<p>다이아몬드는 어느 쪽으로 밀어도 강한 결합을 끊어야 해서 <b>가장 단단한</b> 천연 물질이에요. 흑연은 약하게 붙은 판이 <b>미끄러져</b> 떨어져요.</p>`,
       c:S=>ctl(picks("탄소","cn",["다이아몬드","흑연"],S.cn)+range("윗부분을 옆으로 밀기","ps",S.ps,0,10,1,S.ps?S.ps+"만큼":"안 밀어요","0","세게"))+`<p>${!S.ps?"윗부분을 옆으로 밀어 보세요.":S.cn?`판이 <b>${(S.ps*.3).toFixed(1)} Å</b> 밀렸어요. 판 안의 결합은 하나도 안 끊겼어요.`:"꿈쩍하지 않아요. 긁으려면 결합을 <b>끊어야</b> 해요."}</p>`,
       r:`연필로 쓰면 흑연 판이 벗겨져 종이에 남아요. 다이아몬드는 돌과 유리를 자르는 공구 끝에 붙여 써요.`,
       scene:S=>{ const M=S.cn?GRA(3,S.ps*.3):DIA, d=draw("cn",M.P,M.b,{t:rad(20),tb:rad(S.cn?24:14),k:42}), a=d.w([-6.2,2.6,0]), b=d.w([-4.4,2.6,0]); return {B:d.B,W:[...d.W,...(S.ps?[{p:[a,b],tone:"bad",arrow:1,over:1}]:[])],L:[lbl("pu",a,S.ps?"밀기":"",-20,"bad"),lbl("st",d.w([0,-3.6,0]),S.cn?(S.ps?"판이 미끄러져요":"흑연"):(S.ps?"그대로예요":"다이아몬드"),20,"sun")].filter(l=>l.text),V:[d.w([-6.6,-3.8,0]),d.w([5.5,3.9,0])]}; }},
      {n:"전기",k:"직접 해보기",h:"흑연에는 떠도는 전자가 있어요",legend:"노란 점은 결합에 쓰이지 않은 전자예요. 움직임은 설명을 위해 그렸어요.",
       b:`<p>탄소의 바깥 전자는 4개예요. 다이아몬드는 넷 모두 결합에 써요. 흑연은 셋만 쓰고, 남은 하나는 판 전체를 <b>떠돌아다녀요.</b></p>`,
       c:S=>ctl(picks("탄소","ec",["다이아몬드","흑연"],S.ec)+GAP+playBtn("flow","전지 잇기",40))+`<p>${S.ec?"전지를 이으면 떠도는 전자가 판을 따라 흘러요. 그래서 흑연은 <b>전기가 통해요.</b>":"움직일 전자가 없어서 전기가 <b>거의 통하지 않아요.</b>"}</p>`,
       r:`그래서 흑연은 건전지의 전극과 전기 모터의 브러시처럼 전기가 지나는 곳에 써요.`,
       scene:S=>{ const c=[0,0,150]; if(!S.ec){ const d=draw("cn",DIA.P,DIA.b,{t:rad(20),tb:rad(14),k:42}); return {B:d.B,W:d.W,L:[lbl("st",d.w([0,-3.6,0]),"전자가 결합에 묶여 있어요",20,"sun")],V:[d.w([-5,-3.8,0]),d.w([5,3.9,0])]}; }
         const M={P:sheet(0,4.4),b:bondsAt(sheet(0,4.4),1.42,.06)}, d=draw("cn",M.P,M.b,{t:0,tb:rad(38),k:40,thin:1}), w=d.w, e=seq(10,i=>{ const u=((i*1.13+S.eph*1.4)%9)-4.5, z=((i*2.39)%7)-3.5; return atom("el"+i,w([u,.25,z*.95]),"e",5,{c:"var(--sun)",text:""}); });
         return {B:[...d.B,...e,part("bar","neg",w([-5.4,0,0])[0],w([-5.4,0,0])[1],{w:20,d:120,h:40,z:w([0,0,0])[2]-20,m:"navy"}),part("bar","pos",w([5.4,0,0])[0],w([5.4,0,0])[1],{w:20,d:120,h:40,z:w([0,0,0])[2]-20,m:"bad"})],W:d.W,L:[lbl("ng",w([-5.4,0,0]),"−",-44),lbl("ps",w([5.4,0,0]),"+",-44,"bad"),lbl("fl",w([0,0,-4.6]),S.eph?"전자가 흘러요 →":"떠도는 전자",30,"sun")],V:[w([-6,0,-5]),w([6,0,5])]}; }},
      {n:"그래핀",k:"직접 해보기",h:"딱 한 겹만 떼어 내요",legend:"흑연 1 mm를 판 사이 0.335 nm로 나눠 겹 수를 계산했어요. 한 번 뗄 때마다 절반이 남는다고 봤어요.",
       b:`<p>흑연에서 판 <b>한 겹</b>만 떼어 낸 것이 그래핀이에요. 두께가 원자 하나뿐인데도 아주 질기고 전기가 잘 통해요. 테이프로 떼어 내 봐요.</p>`,
       c:S=>{ const n=peelN(S); return ctl(act("peel",n>1?"테이프로 반씩 떼기":"다 뗐어요")+act("glue","처음부터",1))+`<p>${n===1?`${S.pl}번 만에 드디어 <b>그래핀</b> 한 겹이에요!`:`${S.pl?S.pl+"번 떼서 ":""}<b>${big(n)}겹</b>, 두께 ${thick(n)}예요.${S.pl?"":" 1 mm 흑연 조각이에요."}`}</p>`; },
       r:`2004년에 실제로 셀로판테이프로 흑연을 떼어 내 그래핀을 얻었어요. 이 연구로 2010년 노벨 물리학상을 받았어요.`,
       scene:S=>{ const n=peelN(S), m=Math.min(n,5), blk=n>5?part("bar","blk",0,0,{w:250,d:210,h:Math.max(12,Math.log10(n)*22),m:"navy"}):null, base=blk?blk.h:0, sl=seq(m-1,i=>part("bar","sl"+i,0,0,{w:250,d:210,h:5,z:base+i*16,m:"navy"})), top=base+(m-1)*16, P=sheet(0,5.3).map(p=>[p[0],0,p[2]]), b=bondsAt(P,1.42,.06), Q=P.map(p=>[p[0]*23,p[2]*20,top+12]), B=P.map((p,i)=>atom("gc"+i,Q[i],"C",7,{text:""})), W=b.flatMap(([i,j])=>stick(Q[i],Q[j],7,7,{tone:"solid thick"}));
         return {B:[...(blk?[blk]:[]),...sl,...B],W,L:[{id:"ct",x:0,y:105,z:top,dy:46,text:n===1?"그래핀 한 겹":`${big(n)}겹`,tone:n===1?"sun":"mute"}],V:[[0,0,140],[125,105,-60]]}; }},
      {n:"공과 관",k:"직접 해보기",h:"판을 말면 공과 관이 돼요",legend:"원자 위치는 실제 모양대로 계산했어요. 뒤쪽 원자는 흐리게 그렸어요. 나노튜브는 한 토막만 그렸어요.",
       b:`<p>흑연 판이 둥글게 말리면 다른 모양이 돼요. 축구공처럼 닫힌 <b>풀러렌</b>은 탄소 60개로 돼 있고, 원통으로 만 <b>나노튜브</b>는 머리카락보다 수만 배 가늘어요.</p>`,
       c:S=>ctl(picks("모양","fs",["풀러렌 C₆₀","나노튜브"],S.fs)+range("돌리기","ft",S.ft,0,360,5,S.ft+"°","0°","360°"))+`<p>${S.fs?`벌집 판을 둥글게 만 관이에요. 이 관은 지름이 약 <b>${(TUBE.R*2/10+.34).toFixed(1)} nm</b>예요.`:"<b>오각형 12개</b>와 육각형 20개가 축구공 무늬를 이뤄요. 원자마다 이웃은 셋이에요."}</p>`,
       r:`풀러렌은 1985년에 처음 찾아냈고, 이 발견으로 1996년 노벨 화학상을 받았어요.`,
       scene:S=>{ const M=S.fs?TUBE:C60, d=draw("fc",M.P,M.b,{t:rad(S.ft),tb:rad(16),k:40,back:-.8}); return {B:d.B,W:d.W,L:[lbl("nm",d.w([0,S.fs?-4.6:-4.9,0]),S.fs?"나노튜브":"풀러렌 C₆₀",16,"sun")],V:[d.w([-5,-5,0]),d.w([5,5,0])]}; }},
      {n:"모래",k:"직접 해보기",h:"CO₂는 기체, SiO₂는 돌",legend:"SiO₂ 그물은 결정 하나(크리스토발라이트)를 단순하게 그렸어요. 실제 Si–O–Si 각은 조금 굽어 있어요.",
       b:`<p>탄소(C)와 규소(Si)는 같은 14족이에요. 그런데 CO₂는 작은 분자로 흩어진 <b>기체</b>이고, SiO₂(모래, 수정)는 원자가 끝없이 이어진 <b>그물</b>이에요.</p>`,
       c:S=>ctl(picks("물질","sc",["이산화 탄소 CO₂","이산화 규소 SiO₂"],S.sc))+`<p>${S.sc?"Si 하나는 O 넷과, O 하나는 Si 둘과 이어져요. 4 × ½ = <b>2</b>라서 SiO₂예요. 약 1,700°C가 돼야 녹아요.":"분자끼리는 약한 분산력뿐이라 1기압에서 <b>−78.5°C</b>만 넘으면 기체가 돼요."}</p>`,
       r:`모래를 녹였다가 식히면 유리가 돼요. 유리는 다음 레슨에서 이어서 봐요.`,
       scene:S=>{ const c=[0,0,150]; if(S.sc){ const d=draw("sx",SIO.P,SIO.b,{t:rad(15),tb:rad(16),k:30,el:i=>i<SIO.ns?"Si":"O",r:i=>i<SIO.ns?13:8,thin:1}); return {B:d.B,W:d.W,L:[lbl("nm",d.w([0,5.9,0]),"갈색 Si, 빨간 O",-14,"sun")],V:[d.w([-6,-5.5,0]),d.w([6,6.6,0])]}; }
         const B=[], W=[]; CO2S.forEach(([p,dir],i)=>{ const u=unit(dir), M={a:[["C",...p],["O",...add(p,mul(u,1.16))],["O",...sub(p,mul(u,1.16))]],b:[[0,1,2],[0,2,2]]}, q=mol3("co"+i,M,{c,k:30,tb:rad(16),gap:7}); B.push(...q.B); W.push(...q.W); });
         return {B,W,L:[lbl("nm",toW([0,-4.6*30,0],c),"따로 흩어진 CO₂ 분자",14,"sun")],V:[toW([-180,-165,0],c),toW([180,150,0],c)]}; }},
      {n:"그대로인 까닭",k:"직접 해보기",h:"다이아몬드는 왜 흑연이 안 될까요?",legend:EX+" 언덕 높이는 실험값에 가까운 700 kJ/mol로, 원자가 1초에 10조 번 흔들린다고 보고 어림했어요.",
       b:`<p>보통 조건에서는 흑연이 아주 조금 더 안정해요. 그래도 다이아몬드가 그대로인 건, 결합을 끊고 다시 이어야 해서 <b>높은 언덕</b>을 넘어야 하기 때문이에요.</p>`,
       c:S=>ctl(range("온도 (공기 없이)","ht",S.ht,25,2000,25,num(S.ht)+"°C","25°C","2,000°C")+GAP+playBtn("wob","흔들어 보기",40))+`<p>원자 하나가 언덕을 넘기까지 약 <b>${span(life(S.ht))}</b>. ${life(S.ht)>4.3e17?"우주의 나이보다 훨씬 길어서 사실상 <b>영원히</b> 그대로예요.":life(S.ht)>86400?"아직 오래 걸리지만, 이제는 바뀔 수 있어요.":"하루도 안 걸려요. 이제는 <b>흑연으로</b> 바뀌어요."}</p>`,
       r:`압력이 아주 높은 땅속 깊은 곳에서는 다이아몬드가 더 안정해요. 반응 빠르기는 ‘화학 반응’ 앱에서 다뤄요.`,
       scene:S=>{ const B=chart(seq(NH,i=>EH(i/(NH-1))),{sp:22,w:19,d:70,unit:1,id:"hl",lag:15,tone:i=>Math.abs(i-12)<3?"sun":i<12?"acc":"steel"}), over=life(S.ht)<86400, k=over?19:5, A=2+S.ht/2000*7, x=B[k].x+B[k].w/2+(over?0:Math.sin(S.ph)*A), bl=atom("ball",[x,0,B[k].h+14],"C",13,{text:""});
         return {B:[...B,bl],L:[under(B[5],"다이아몬드",{tone:over?"mute":"sun"}),under(B[19],"흑연",{tone:over?"sun":"mute"}),above(B[12],"넘어야 할 언덕",{tone:"mute"})],V:[[0,0,200]]}; }}
    ]};
})();

/* ═════════ SOLID 줄 맞춘 고체 ═════════ */
// 눈송이: cells=[[q,r,세대]…]을 화면에 바로 세운 육각 칸으로 그려요. g 지금 세대, R 반지름
ART.chem3Flake=(w,d,h,o)=>{ const [X,Y]=mid(w,d,h), R=o.R||9, s=Math.min(w+d,h*1.4)*.84/((2*R+1)*Math.sqrt(3)), f=v=>v.toFixed(1), hex=(x,y,k)=>seq(6,i=>{ const t=rad(30+60*i); return f(x+Math.cos(t)*s*k)+","+f(y+Math.sin(t)*s*k); }).join(" ");
  let out=`<polygon points="${hex(X,Y,(R+.6)*Math.sqrt(3))}" style="fill:rgba(190,225,245,.18);stroke:var(--line2);stroke-width:1.4;stroke-dasharray:5 6"/>`;
  for(const [q,r,g] of o.cells||[]){ const x=X+s*Math.sqrt(3)*(q+r/2), y=Y+s*1.5*r; out+=`<polygon points="${hex(x,y,.98)}" style="fill:${g===o.g&&g?"var(--sun)":"#e3f4ff"};stroke:#6fa6cc;stroke-width:1"/>`; }
  return out; };
SIZE.chem3Flake=[220,220,300];
const SOLIDL=(()=>{
  const LAT=["단순 입방","체심 입방","면심 입방"];
  const pts=(kind,n)=>{ const P=[], R=m=>seq(m+1,i=>i); for(const i of R(n)) for(const j of R(n)) for(const k of R(n)) P.push([i,j,k,0]);
    if(kind===1) for(let i=0;i<n;i++) for(let j=0;j<n;j++) for(let k=0;k<n;k++) P.push([i+.5,j+.5,k+.5,1]);
    if(kind===2) for(const i of R(n)) for(const j of R(n)) for(const k of R(n)){ if(j<n&&k<n) P.push([i,j+.5,k+.5,2]); if(i<n&&k<n) P.push([i+.5,j,k+.5,2]); if(i<n&&j<n) P.push([i+.5,j+.5,k,2]); }
    return P; };
  // 격자 좌표(상자 단위)를 비스듬히 돌려 세워요: x 오른쪽, y 앞, z 위
  const cub=(x,y,z,n,a,c=[0,0,170])=>toW(turn([(x-n/2)*a,(z-n/2)*a,(y-n/2)*a],rad(28),rad(20)),c);
  const edges=(n,a,first,c)=>{ const W=[], L=(p,q,tone,over)=>W.push({p:[cub(...p,n,a,c),cub(...q,n,a,c)],tone,...(over?{over:1}:{})});
    for(let p=0;p<=n;p++) for(let q=0;q<=n;q++){ L([0,p,q],[n,p,q],"mute"); L([p,0,q],[p,n,q],"mute"); L([p,q,0],[p,q,n],"mute"); }
    if(first) for(const [p,q] of [[0,0],[1,0],[0,1],[1,1]]){ L([0,p,q],[1,p,q],"acc",1); L([p,0,q],[p,1,q],"acc",1); L([p,q,0],[p,q,1],"acc",1); }
    return W; };
  // 세포 하나 속 자리: [x,y,z,몫 글자,몫,종류]
  const ROLE=kind=>{ const C=[], add2=(p,t,v,e)=>C.push([...p,t,v,e]); for(const i of [0,1]) for(const j of [0,1]) for(const k of [0,1]) add2([i,j,k],"⅛",1/8,0);
    if(kind===1) add2([.5,.5,.5],"1",1,2); if(kind===2||kind===3) for(const p of [[.5,.5,0],[.5,.5,1],[.5,0,.5],[.5,1,.5],[0,.5,.5],[1,.5,.5]]) add2(p,"½",.5,1);
    if(kind===3){ for(const p of [[.5,0,0],[.5,1,0],[.5,0,1],[.5,1,1],[0,.5,0],[1,.5,0],[0,.5,1],[1,.5,1],[0,0,.5],[1,0,.5],[0,1,.5],[1,1,.5]]) add2(p,"¼",.25,3); add2([.5,.5,.5],"1",1,4); }
    return C; };
  const ROWS=kind=>{ const r=ROLE(kind), grp=[["꼭짓점",0],["면",1],["가운데",2],["모서리",3],["가운데",4]]; return grp.map(([nm,e])=>{ const m=r.filter(x=>x[5]===e); return m.length?[nm+(kind===3?(e<2?" (Na)":" (Cl)"):""),m.length,m[0][3],m.length*m[0][4]]:null; }).filter(Boolean); };
  // 밀도: [이름, 격자, 상자 속 개수, 1몰 질량(g), 한 변(pm), 잰 밀도]
  const DEN=[["철","Fe",1,2,55.845,286.65,7.87],["구리","Cu",2,4,63.546,361.49,8.96],["알루미늄","Al",2,4,26.982,404.95,2.70],["금","Au",2,4,196.97,407.82,19.3],["소금","NaCl",3,4,58.44,564.02,2.165]];
  const rhoOf=d=>d[3]*d[4]/(6.02214076e23*(d[5]*1e-10)**3);
  // 유리와 수정: 2차원 그물(Å). Si 사이 3.1
  const NET=(()=>{ const b=3.1, a1=[b*Math.sqrt(3),0], a2=[b*Math.sqrt(3)/2,b*1.5], si=[];
    for(let i=-5;i<=5;i++) for(let j=-5;j<=5;j++) for(const s of [[0,0],[b*Math.sqrt(3)/2,b/2]]){ const x=i*a1[0]+j*a2[0]+s[0], y=i*a1[1]+j*a2[1]+s[1]-b/2; if(Math.hypot(x,y)<=10.4) si.push([x,y]); }
    const ln=[]; si.forEach((p,i)=>si.forEach((q,j)=>{ if(j>i&&Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1])-b)<.05) ln.push([i,j]); })); return {si,ln}; })();
  const netAt=(S)=>{ const r=rng(77), glass=S.gl, h=S.gh, melt=!glass&&h>=8, amp=glass?.42+h*.05:melt?.6:h*.015, jit=NET.si.map(()=>[(r()-.5)*2,(r()-.5)*2]), oj=NET.ln.map(()=>(r()-.5)*2), ph=S.gt||0;
    const si=NET.si.map((p,i)=>[p[0]+jit[i][0]*amp+(h?Math.sin(ph*7+i)*h*.02:0),p[1]+jit[i][1]*amp]);
    const O=NET.ln.map(([i,j],k)=>{ const p=si[i], q=si[j], m=[(p[0]+q[0])/2,(p[1]+q[1])/2], d=[q[1]-p[1],p[0]-q[0]], L=Math.hypot(...d)||1; return [m[0]+d[0]/L*oj[k]*(glass||melt?.5:.0),m[1]+d[1]/L*oj[k]*(glass||melt?.5:0)]; });
    return {si,O}; };
  const ST=S=>S.gl?(S.gh<4?"단단해요":S.gh<8?"물러져요":"흘러요"):(S.gh<8?"단단해요":"녹았어요");
  // 결정 키우기: 12×12 칸, 식히는 빠르기마다 씨앗 수가 달라요
  const GN=12, SEEDS=[1,3,6,12,24], COL=["acc","sun","green","violet","teal","card","bad","navy","steel"];
  const grow=memo(cr=>{ const r=rng(40+cr*13), g=Array(GN*GN).fill(-1), t=Array(GN*GN).fill(-1); let id=0, s=0; const nb=c=>[c-GN,c+GN,c%GN?c-1:-1,(c+1)%GN?c+1:-1].filter(x=>x>=0&&x<GN*GN);
    while(g.includes(-1)&&s<300){ const add=s<4?Math.round(SEEDS[cr-1]*(s+1)/4)-Math.round(SEEDS[cr-1]*s/4):0; for(let k=0;k<add;k++){ const e=g.map((v,i)=>v<0?i:-1).filter(i=>i>=0); if(!e.length) break; const c=e[Math.floor(r()*e.length)]; g[c]=id++; t[c]=s; }
      const now=g.map((v,i)=>v>=0&&t[i]<=s?i:-1).filter(i=>i>=0); for(const c of now) for(const n of nb(c)) if(g[n]<0&&r()<.55){ g[n]=g[c]; t[n]=s+1; } s++; }
    return {g,t,end:s,n:id}; });
  const grains=S=>{ const G=grow(S.cr), on=G.t.map((v,i)=>v>=0&&v<=S.gs?G.g[i]:-1), seen=new Set(on.filter(v=>v>=0)); return {G,on,n:seen.size,f:on.filter(v=>v>=0).length}; };
  // 눈송이: 육각 칸 자동 규칙
  const FR=9, HN=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
  const flake=memo(mode=>{ const k=(q,r)=>q+","+r, gen=new Map([[k(0,0),0]]); for(let g=1;g<=FR;g++){ const add=[]; for(let q=-FR;q<=FR;q++) for(let r=-FR;r<=FR;r++){ if(Math.abs(q+r)>FR||gen.has(k(q,r))) continue; const n=HN.filter(([a,b])=>gen.has(k(q+a,r+b))).length; if(mode?n>=1:n===1) add.push(k(q,r)); } add.forEach(x=>gen.set(x,g)); } return [...gen].map(([s,g])=>[...s.split(",").map(Number),g]); });
  // 흠: 철 원자 두 층
  const slipOf=S=>S.ps*(S.df?.8:5.5);
  return {id:"crystal",title:"줄 맞춘 고체",sub:"고체 속 원자는 작은 상자를 되풀이하며 줄을 맞춰요. 그 상자로 밀도까지 계산해요.",legend:SIM,key:"결정 단위 세포 체심 면심 밀도 비결정 유리 결정 성장 결함 눈송이",
    init:()=>({step:0,lt:2,rp:2,ck:2,dk:0,gl:0,gh:0,gt:0,cr:1,gs:0,df:0,ps:0,fm:0,sg:0}), enter:S=>{ S.gs=0; S.sg=0; S.gt=0; }, changed:(S,k)=>{ if(k==="cr") S.gs=0; if(k==="fm") S.sg=0; },
    acts:{grow:S=>{ const G=grow(S.cr); if(S.gs<G.end){ S.gs++; return S.gs<G.end; } return false; }, again:S=>{ S.gs=0; }, snow:S=>{ if(S.sg<FR){ S.sg++; return S.sg<FR; } return false; }, thaw:S=>{ S.sg=0; }, heat:(S,dt=.05)=>{ S.gt+=dt; return true; }},
    goals:[["되풀이되는 상자",0],["상자 속 원자 세기",1],["상자로 밀도 계산",2],["줄이 없는 유리",3],["결정이 자라는 법",4],["흠이 바꾸는 성질",5],["여섯 갈래 눈송이",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["상자",S.rp**3+"개",0],["원자",pts(S.lt,S.rp).length+"개",1]];
      if(s===1){ const t=ROWS(S.ck).reduce((a,r)=>a+r[3],0); return [["상자 하나에",S.ck===3?"NaCl "+t/2+"쌍":t+"개",1]]; }
      if(s===2){ const d=DEN[S.dk]; return [["한 변",d[5]+" pm",0],["계산",rhoOf(d).toFixed(2)+" g/cm³",1],["잰 값",d[6]+" g/cm³",0]]; }
      if(s===3) return [["줄 맞춤",S.gl?"없어요":"있어요",0],["상태",ST(S),1]];
      if(s===4){ const g=grains(S); return [["결정",g.n+"개",1],["평균 크기",g.n?Math.round(g.f/g.n)+"칸":"–",0]]; }
      if(s===5) return [["밀린 거리",Math.round(slipOf(S))+" (그림 단위)",1],["굳기",S.df?"단단해요":"무른 편",0]];
      return [["단계",S.sg+" / "+FR,0],["언 칸",flake(S.fm).filter(c=>c[2]<=S.sg).length+"칸",1]]; },
    steps:[
      {n:"되풀이",k:"직접 해보기",h:"작은 상자를 쌓으면 결정이 돼요",legend:"진한 선이 단위 세포 하나예요. 원자 크기는 보기 좋게 줄였어요.",
       b:`<p>결정은 원자가 줄을 맞춰 끝없이 되풀이돼요. 되풀이되는 가장 작은 상자를 <b>단위 세포</b>라고 해요. 상자만 알면 결정 전체를 쌓을 수 있어요.</p>`,
       c:S=>ctl(picks("상자 모양","lt",LAT,S.lt)+range("한 변에 쌓은 상자","rp",S.rp,1,3,1,S.rp+"개","1개","3개"))+`<p>상자 <b>${S.rp**3}개</b>에 원자 <b>${pts(S.lt,S.rp).length}개</b>가 줄을 맞췄어요. ${S.rp>1?"이웃한 상자끼리 꼭짓점과 면의 원자를 함께 써요.":"상자를 더 쌓아 보세요."}</p>`,
       r:`소금 알갱이를 확대경으로 보면 네모난 것이 많아요. 안쪽 상자의 모양이 겉모양까지 드러난 거예요.`,
       scene:S=>{ const n=S.rp, a=n===3?82:n===2?104:150, P=pts(S.lt,n), r=[15,13,12][S.lt]*(n===1?1.3:1), lp=cub(.5,0,1,n,a); return {B:P.map(([i,j,k,t])=>atom(`la${t}_${i}_${j}_${k}`,cub(i,j,k,n,a),["Fe","Fe","Cu"][S.lt],r,{text:"",c:t===1?"var(--acc)":t===2?"var(--sun)":undefined})),W:edges(n,a,1),L:[{id:"one",x:lp[0],y:lp[1],z:lp[2],dy:-26,text:"단위 세포",tone:"sun"}],V:[cub(0,0,0,3,82),cub(3,3,3,3,82),cub(3,0,0,3,82),cub(0,3,3,3,82)]}; }},
      {n:"개수 세기",k:"직접 해보기",h:"상자 속 원자는 몇 개일까요?",legend:"공 위의 글자는 그 원자 가운데 이 상자에 든 몫이에요.",
       b:`<p>꼭짓점 원자는 상자 <b>8개</b>가, 면은 2개, 모서리는 4개가 나눠 가져요. 안에 든 것만 1개예요.</p>`,
       c:S=>{ const R=ROWS(S.ck), t=R.reduce((a,r)=>a+r[3],0); return ctl(picks("상자","ck",["단순","체심","면심","소금"],S.ck))+table(["자리","개수","몫","합"],R.map(r=>[r[0],r[1]+"개",r[2],String(r[3])]))+`<p>합쳐서 <b>${S.ck===3?"Na 4개, Cl 4개":t+"개"}</b>예요.</p>`; },
       r:`구리와 금은 면심 입방, 철은 실온에서 체심 입방이에요.`,
       scene:S=>{ const a=200, B=ROLE(S.ck).map(([x,y,z,t,,e])=>atom(`cs${x}_${y}_${z}`,cub(x,y,z,1,a),S.ck===3?(e<2?"Na":"Cl"):"Fe",S.ck===3?(e<2?20:26):24,{text:t,...(S.ck<3?{c:["var(--acc)","var(--sun)","var(--bad)"][e]}:{})})); return {B,W:edges(1,a,1),V:[cub(-.2,-.2,-.2,1,a),cub(1.2,1.2,1.2,1,a)]}; }},
      {n:"밀도",k:"직접 해보기",h:"상자 하나로 밀도를 계산해요",legend:"상자 한 변은 X선으로 잰 실온 값이에요. 잰 밀도는 실온 무렵의 값이에요.",
       b:`<p>상자 하나의 무게를 상자 부피로 나누면 <b>밀도</b>예요. 상자 속 원자 수, 1몰의 무게, 상자 한 변의 길이만 있으면 돼요.</p>`,
       c:S=>{ const d=DEN[S.dk], r=rhoOf(d); return ctl(picks("물질","dk",DEN.map(x=>x[0]),S.dk))+`<p>${d[3]}${S.dk===4?"쌍":"개"} × ${d[4]} g ÷ 6.022×10²³ ÷ (${(d[5]/100).toFixed(4)}×10⁻⁸ cm)³<br>= <b>${r.toFixed(2)} g/cm³</b> (잰 값 ${d[6]})</p>`; },
       r:`계산한 밀도가 잰 밀도와 거의 같아요. 원자가 정말 상자 모양으로 줄을 맞췄다는 좋은 증거예요.`,
       scene:S=>{ const d=DEN[S.dk], a=d[5]*.42, c=[-60,60,170], B=ROLE(d[2]).map(([x,y,z,,,e])=>atom(`ds${x}_${y}_${z}`,cub(x,y,z,1,a,c),S.dk===4?(e<2?"Na":"Cl"):d[1],S.dk===4?(e<2?14:19):16,{text:""})), ob=S.dk===4?part("powderO","lump",200,170,{w:120,d:120,h:50,c:"#ffffff"}):part("ingotO","lump",200,170,{w:150,d:90,h:50,el:d[1]}), lp=cub(.5,1,0,1,a,c);
         return {B:[...B,{...ob,id:"lump"+S.dk}],W:edges(1,a,1,c),L:[{id:"av",x:lp[0],y:lp[1],z:lp[2],dy:30,text:`한 변 ${d[5]} pm`,tone:"sun"},above({...ob,id:"lump"},`${d[0]} ${rhoOf(d).toFixed(2)} g/cm³`)],V:[cub(-.3,-.3,-.3,1,240,c),cub(1.3,1.3,1.3,1,240,c),[260,230,120]]}; }},
      {n:"유리",k:"직접 해보기",h:"유리에는 줄이 없어요",legend:"Si와 O의 그물을 평면에 단순하게 그렸어요. 실제로는 입체 그물이에요.",
       b:`<p>유리도 Si와 O가 이어진 그물이지만, 이음새가 <b>제멋대로</b>예요. 되풀이되는 상자가 없어요. 이런 고체를 <b>비결정</b>이라고 해요.</p>`,
       c:S=>ctl(picks("고체","gl",["수정 (결정)","유리"],S.gl)+range("데우기","gh",S.gh,0,10,1,ST(S),"실온","아주 뜨겁게"))+`<p>${S.gl?"정해진 녹는점 없이 <b>점점 물러져요.</b> 그래서 뜨거운 유리를 불어서 모양을 만들 수 있어요.":"녹는점 전까지 단단하다가 <b>한 온도에서</b> 한꺼번에 녹아요."}</p>`,
       r:`모래에 탄산 나트륨 등을 섞어 녹이면 낮은 온도에서 다룰 수 있는 유리가 돼요. 창유리가 대부분 이 유리예요.`,
       scene:S=>{ const {si,O}=netAt(S), c=[0,0,150], k=18, w=p=>toW([p[0]*k,p[1]*k,0],c), B=[], W=[];
         si.forEach((p,i)=>B.push(atom("gs"+i,w(p),"Si",12,{text:""}))); O.forEach((p,i)=>{ B.push(atom("go"+i,w(p),"O",8,{text:""})); const [a,b]=NET.ln[i]; W.push(...stick(w(si[a]),w(p),12,8,{tone:"solid"}),...stick(w(p),w(si[b]),8,12,{tone:"solid"})); });
         return {B,W,L:[lbl("st",w([0,-11.2,0]),S.gl?"유리: 줄이 없어요":"수정: 육각형이 되풀이돼요",14,"sun")],V:[w([-11,-11.5,0]),w([11,11,0])]}; }},
      {n:"키우기",k:"직접 해보기",h:"천천히 식히면 크게 자라요",legend:"씨앗이 생기는 수와 자라는 빠르기를 단순하게 정한 모의실험이에요. 같은 색이 결정 하나예요.",
       b:`<p>녹은 것이 굳을 때는 먼저 작은 <b>씨앗 결정</b>이 생기고, 둘레의 원자가 줄을 맞춰 붙으며 자라요. 빨리 식힐수록 씨앗이 많이 생겨요.</p>`,
       c:S=>{ const g=grains(S), done=S.gs>=g.G.end; return ctl(range("식히는 빠르기","cr",S.cr,1,5,1,["아주 천천히","천천히","보통","빨리","아주 빨리"][S.cr-1],"천천히","빨리")+GAP+playBtn("grow","굳히기",90)+act("again","처음부터",1))+`<p>${!S.gs?"굳히기를 눌러 보세요.":done?`결정 <b>${g.n}개</b>, 하나가 평균 ${Math.round(g.f/g.n)}칸이에요. ${S.cr<=2?"씨앗이 적어서 <b>큰 결정</b>으로 자랐어요.":"씨앗이 여기저기 생겨 <b>잘게</b> 굳었어요."}`:`굳는 중이에요. 지금 결정 ${g.n}개예요.`}</p>`; },
       r:`땅속에서 천천히 식은 화강암은 결정이 굵고, 땅 위에서 빨리 식은 현무암은 결정이 잘아요.`,
       scene:S=>{ const g=grains(S), cz=26, o=-GN*cz/2, B=[part("pad","melt",0,0,{w:GN*cz+30,d:GN*cz+30,h:8,m:"sun"})]; g.on.forEach((v,i)=>{ if(v<0) return; const x=o+(i%GN+.5)*cz, y=o+(Math.floor(i/GN)+.5)*cz; B.push(part("bar","gc"+i,x,y,{w:cz-2,d:cz-2,h:14,z:8,m:COL[v%COL.length]})); });
         return {B,L:[{id:"lq",x:o+GN*cz,y:o,z:8,dy:-24,text:g.f<GN*GN?"녹은 액체":"다 굳었어요",tone:g.f<GN*GN?"sun":"ok"}],V:[[o-20,o-20,0],[-o+20,-o+20,60]]}; }},
      {n:"흠",k:"직접 해보기",h:"작은 흠이 성질을 바꿔요",legend:EX+" 층이 미끄러지는 모습을 단순하게 그렸어요.",
       b:`<p>실제 결정에는 원자가 빠진 자리나 다른 원자가 끼어든 <b>흠</b>이 있어요. 흠은 성질을 크게 바꿔요. 철에 탄소를 조금 넣으면 단단한 <b>강철</b>이 돼요.</p>`,
       c:S=>ctl(picks("금속","df",["순수한 철","탄소가 낀 철 (강철)"],S.df)+range("위층을 옆으로 밀기","ps",S.ps,0,10,1,S.ps?S.ps+"만큼":"안 밀어요","0","세게"))+`<p>${!S.ps?"위층을 옆으로 밀어 보세요.":S.df?"끼어든 탄소가 걸림돌이 돼서 층이 <b>잘 밀리지 않아요.</b>":"층 사이에 걸리는 것이 없어 <b>쉽게 밀려요.</b> 순수한 철은 꽤 무른 편이에요."}</p>`,
       r:`루비는 산화 알루미늄 결정에 크롬이 조금 섞여 붉은빛을 띠어요. 섞인 것이 없으면 색이 없는 강옥이에요.`,
       scene:S=>{ const sp=56, B=[], dx=slipOf(S), z1=70, z2=70+sp*1.05; for(let i=0;i<5;i++) for(let j=0;j<3;j++){ B.push(atom(`fb${i}${j}`,[(i-2)*sp,(j-1)*sp,z1],"Fe",19,{text:""})); B.push(atom(`ft${i}${j}`,[(i-2)*sp+sp/2+dx,(j-1)*sp,z2],"Fe",19,{text:"",c:"var(--acc)"})); }
         if(S.df) [[-1.5,-.5],[.5,.5],[1.5,-1]].forEach(([i,j],k)=>B.push(atom("cc"+k,[i*sp,j*sp+sp/2,(z1+z2)/2],"C",10,{text:""})));
         const a=[(-2)*sp-90,0,z2], b=[(-2)*sp-30,0,z2];
         return {B,W:S.ps?[{p:[a,b],tone:"bad",arrow:1,over:1}]:[],L:[{id:"tl",x:3*sp,y:0,z:z2,dy:-36,text:"위층",tone:"acc"},{id:"bl",x:3*sp,y:sp,z:z1,dy:30,text:"아래층",tone:"mute"},...(S.df?[{id:"cl",x:1.5*sp,y:-sp+sp/2,z:(z1+z2)/2,dy:-60,text:"끼어든 탄소",tone:"sun"}]:[])],V:[[-200,-120,0],[220,120,200]]}; }},
      {n:"눈송이",k:"직접 해보기",h:"눈송이는 왜 여섯 갈래일까요?",legend:"육각 칸에서 언 칸과 맞닿은 칸이 얼어 가는 간단한 규칙으로 계산한 모의실험이에요.",
       b:`<p>얼음 속 물 분자는 수소 결합으로 <b>육각형 고리</b>를 이뤄요. 그래서 얼음 결정은 육각기둥이 되고, 눈송이도 여섯 방향으로 똑같이 자라요.</p>`,
       c:S=>{ const n=flake(S.fm).filter(c=>c[2]<=S.sg).length; return ctl(picks("언 이웃이 몇 개일 때 얼까요?","fm",["딱 1개","1개 이상"],S.fm)+GAP+playBtn("snow","얼려 보기",260)+act("thaw","처음부터",1))+`<p>${!S.sg?"가운데의 씨앗 하나에서 시작해요.":`${S.sg}단계, 언 칸 <b>${n}개</b>. ${S.fm?"빈틈없이 자라 <b>육각형 판</b>이 돼요.":"갈래가 <b>여섯 방향</b>으로 똑같이 뻗어요."}`}</p>`; },
       r:`눈송이는 기온과 습도에 따라 판, 기둥, 나뭇가지 모양이 돼요. 그래도 여섯 갈래는 같아요.`,
       scene:S=>{ const cells=flake(S.fm).filter(c=>c[2]<=S.sg), f=part("chem3Flake","fl",0,0,{cells,g:S.sg,R:FR,z:60}); return {B:[f],L:[under(f,S.fm?"판 모양":"나뭇가지 모양",{tone:"sun"})]}; }}
    ]};
})();
return [WATERL,FORCEL,NETL,SOLIDL];
})();
