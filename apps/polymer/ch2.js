"use strict";
/* ═════════ 2장: 사슬 길이와 모양이 성질을 정해요 ═════════ */

/* 새 부품 1: 사슬이 놓인 판. runs:[{q:[[u,v],…] (판 안의 0~1), c:색, s:굵기, bead:1}], dots:[[u,v,r,색]] */
ART.polymer2Mesh=(w,d,h,o)=>{ let s=cube(0,0,0,w,d,h,MAT[o.m||"pad"]); const q=([u,v])=>[u*w,v*d,h];
  for(const r of o.runs||[]){ const a=r.q.map(q), sw=r.s||5; s+=line(a,"var(--outline)",sw+2.4)+line(a,r.c||"var(--acc)",sw); if(r.bead) for(const [x,y,z] of a) s+=disc(x,y,z,sw*.62,r.c||"var(--acc)",'class="n"'); }
  for(const [u,v,r,c] of o.dots||[]) s+=disc(u*w,v*d,h,r,c);
  return s; };
SIZE.polymer2Mesh=[220,180,10];
/* 새 부품 2: 용기. fog 0(투명)~1(뿌연), slump 0~1(흐물흐물), crack */
ART.polymer2Jar=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), k=o.slump||0, r=w*.5*RX*.72, H=h*(1-.34*k), ry=r*.55, t=v=>v.toFixed(1), neck=o.kind==="bottle"?.45:1, top=r*neck, sh=o.kind==="bottle"?H*.72:H, lean=k*r*.55, fog=o.fog??.2, tint=o.ink||"#9cc8ee";
  const body=`M${t(a-r)} ${t(b)}Q${t(a-r*(1+k*.55))} ${t(b-H*.4)} ${t(a-r+lean*.6)} ${t(b-sh*.95)}L${t(a-top+lean)} ${t(b-H)}H${t(a+top+lean)}L${t(a+r+lean*.6)} ${t(b-sh*.95)}Q${t(a+r*(1+k*.55))} ${t(b-H*.4)} ${t(a+r)} ${t(b)}A${t(r)} ${t(ry)} 0 0 1 ${t(a-r)} ${t(b)}Z`;
  let s=disc(w/2,d/2,0,w*.46,"rgba(20,30,50,.14)",NOL)+`<path d="${body}" style="fill:${tint};opacity:${(.28+.62*fog).toFixed(2)}"/><path d="${body}" style="fill:#fff;opacity:${(.6*fog).toFixed(2)}"/><path d="${body}" style="fill:none;stroke:var(--outline);stroke-width:2"/><ellipse cx="${t(a+lean)}" cy="${t(b-H)}" rx="${t(top)}" ry="${t(top*.55)}" style="fill:${o.kind==="bottle"?"#35445f":"rgba(255,255,255,.55)"}"/><path class="i" d="M${t(a-r*.62)} ${t(b-H*.62)}V${t(b-H*.14)}" style="stroke:#fff;stroke-width:5;opacity:${(.9-.7*fog).toFixed(2)}"/>`;
  if(o.crack) s+=`<path class="i" d="M${t(a+r*.1)} ${t(b-H*.9)}l-9 ${t(H*.2)} 15 ${t(H*.14)} -12 ${t(H*.2)} 10 ${t(H*.18)}" style="fill:none;stroke:var(--bad);stroke-width:3.5"/>`;
  return s; };
SIZE.polymer2Jar=[80,80,120];
/* 새 부품 3: 온도계. lv 0~1 */
ART.polymer2Thermo=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), t=v=>v.toFixed(1), lv=Math.max(0,Math.min(1,o.lv||0)), H=h-30, c=o.ink||"var(--bad)";
  return `<path d="M${t(a-11)} ${t(b-22)}V${t(b-h)}a11 11 0 0 1 22 0V${t(b-22)}a19 19 0 1 1-22 0Z" style="fill:#fff;stroke:var(--outline);stroke-width:2.2"/><circle class="n" cx="${t(a)}" cy="${t(b-7)}" r="13" style="fill:${c}"/><path class="n" d="M${t(a-5)} ${t(b-12)}V${t(b-26-lv*(H-4))}h10V${t(b-12)}Z" style="fill:${c}"/>`+[.2,.4,.6,.8,1].map(v=>`<path class="i" d="M${t(a+11)} ${t(b-26-v*(H-4))}h9" style="stroke:var(--outline);stroke-width:2"/>`).join(""); };
SIZE.polymer2Thermo=[30,30,170];

const [MWDIST,CRYSTALPOLY,TGMELT,CHAINSTRUCT,TACTIC,ADDITIVE]=(()=>{
  /* ── 함께 쓰는 그림 도우미 ── */
  const AC="var(--acc)", SU="var(--sun)", BD="var(--bad)", GR="#55a66d", VI="#8e72c9";
  // 화면 좌표(X 오른쪽, Y 아래)를 바닥 좌표로
  const at=(art,id,X,Y,o={})=>part(art,id,Y+X/(2*C),Y-X/(2*C),o);
  const lab=(b,text,o={})=>({id:"o_"+b.id,x:b.x+b.w/2,y:b.y+b.d/2,z:0,dy:-((b.w+b.d)/4+b.h+20),text,tone:"mute",...o});
  const low=(b,text,o={})=>under(b,text,o);
  const mesh=(id,X,Y,o={})=>at("polymer2Mesh",id,X,Y,o);
  // 제멋대로 구불거리는 사슬 (판 안의 0~1 좌표)
  const squig=(seed,n=12,step=.11,u,v)=>{ const r=rng(seed); let x=u??.1+r()*.8, y=v??.1+r()*.8, a=r()*6.28; return seq(n,()=>{ a+=(r()-.5)*2.2; let nx=x+Math.cos(a)*step, ny=y+Math.sin(a)*step; if(nx<.05||nx>.95){ a=Math.PI-a; nx=x+Math.cos(a)*step; } if(ny<.05||ny>.95){ a=-a; ny=y+Math.sin(a)*step; } x=nx; y=ny; return [x,y]; }); };
  const tangle=(k,c=AC,n=12,seed=1)=>seq(k,i=>({q:squig(seed+i*7,n),c}));
  // 지그재그로 접힌 모양
  const fold=(n,rows=6)=>{ const per=Math.ceil(n/rows); return seq(n,i=>{ const r=Math.floor(i/per), k=i%per; return [.12+.76*(r%2?per-1-k:k)/(per-1),.14+.72*r/(rows-1)]; }); };
  const mix=(a,b,t)=>a.map((p,i)=>[p[0]+(b[i][0]-p[0])*t,p[1]+(b[i][1]-p[1])*t]);
  const straight=(k,c=AC,gap=.14,wob=0)=>seq(k,i=>{ const v=.5+(i-(k-1)/2)*gap; return {q:seq(9,j=>[.08+.105*j,v+(j%2?wob:-wob)]),c}; });
  const yes=(ok,good,bad)=>`<p><b>${ok?"맞아요.":"다시 봐요."}</b> ${ok?good:bad}</p>`;
  const make=o=>({...o,hud:S=>o.steps[S.step].hud(S)});
  const blank=(n,v=-1)=>Object.fromEntries(seq(n,i=>["m"+i,v]));
  const fmt=v=>v>=1e4?(Math.round(v/1000)/10).toLocaleString("ko-KR")+"만":num(v);

  /* ═══════ 1. 분자량 분포 ═══════ */
  const MWD=(()=>{
    const M=[1e4,5e4,2e5], NM=["짧은","중간","긴"], COL=[GR,AC,SU];
    const stat=n=>{ const a=n.reduce((s,k)=>s+k,0), b=n.reduce((s,k,i)=>s+k*M[i],0), c=n.reduce((s,k,i)=>s+k*M[i]*M[i],0); return {count:a,mass:b,mn:b/a,mw:c/b}; };
    // 끝날 확률이 매번 같을 때 생기는 길이 2,000개
    const sample=memo(seed=>{ const r=rng(seed), a=seq(2000,()=>Math.max(1,Math.ceil(Math.log(1-r())/Math.log(1-1/100)))); const h=seq(10,i=>a.filter(x=>i<9?x>i*40&&x<=(i+1)*40:x>360).length); return {a,h,min:Math.min(...a),max:Math.max(...a),avg:mean(a)}; });
    const lines=n=>{ const L=[]; n.forEach((k,i)=>seq(k,()=>L.push(i))); return L.map((i,j)=>({q:seq([3,7,17][i],t=>[.06+t*.055,.07+.86*(j+.5)/L.length+(t%2?.012:-.012)]),c:COL[i],s:4})); };
    const tray=(n,id="tr",X=0,Y=0)=>mesh(id,X,Y,{w:260,d:230,runs:lines(n)});
    const DIST=[["고름",[0,10,0]],["보통",[3,6,1]],["들쭉날쭉",[8,1,2]]];
    const MS=[2e3,4e3,1e4,2e4,5e4,1e5,2e5], MC=4e3, visc=m=>m<=MC?m/MC:Math.pow(m/MC,3.4), str=m=>Math.max(0,30*(1-8000/m));
    return make({id:"molecular-weight-dist",title:"사슬이 모두 같지는 않아요",sub:"길이가 제각각인 사슬을 평균 두 가지로 읽어요.",legend:EX,key:"분자량 분포 수평균 무게평균 Mn Mw PDI 엉킴 GPC 겔 투과",
      init:()=>({step:0,seed:1,n0:5,n1:3,n2:1,add:1,dist:0,m:3,len:3,t:0,use:-1}), enter:S=>{ S.t=0; },
      acts:{again:S=>{ S.seed++; }, flow:(S,dt)=>{ S.t=Math.min(1,S.t+.09); if(S.t>=1) return false; }, rewind:S=>{ S.t=0; }},
      goals:[["사슬 길이는 제각각",0],["수평균 분자량 Mn",1],["무게평균 Mw",2],["Mw/Mn으로 고른 정도",3],["길이가 성질을 바꿔요",4],["길이를 재고 고르기",6]],
      steps:[
        {n:"제각각",k:"직접 해보기",h:"국수 가락처럼 길이가 달라요",legend:SIM,
         b:`<p>한 번에 만든 고분자도 사슬마다 길이가 달라요. 2,000가닥을 만들어 길이별로 세었어요. 이것이 <b>분자량 분포</b>예요.</p>`,
         c:S=>{ const a=sample(S.seed); return ctl(act("again","다시 만들어 보기"))+`<p>가장 짧은 사슬은 단위 ${a.min}개, 가장 긴 것은 <b>${num(a.max)}개</b>예요. 다시 만들어도 막대 모양은 비슷해요.</p>`; },
         r:`분포 모양은 만드는 방법에 따라 달라요. 여기서는 사슬이 끝날 확률이 늘 같다고 보았어요.`,
         hud:S=>[["사슬","2,000가닥",0],["평균 길이",`단위 ${Math.round(sample(S.seed).avg)}개`,1]],
         scene:S=>{ const a=sample(S.seed), B=chart(a.h,{sp:58,w:44,d:60,unit:.4,id:"h",tone:i=>i===9?"sun":"acc"}); return {B,L:[low(B[0],"짧은 사슬"),above(B[9],"아주 긴 사슬",{tone:"sun"})],V:[[0,0,250]]}; }},
        {n:"수평균",k:"직접 해보기",h:"가닥 수로 나눈 평균, Mn",
         b:`<p>무게를 모두 더해 <b>가닥 수</b>로 나눠요. <b>수평균 분자량 Mn</b>이에요. 짧은 것은 1만, 중간은 5만, 긴 것은 20만 g/mol이에요.</p>`,
         c:S=>{ const s=stat([S.n0,S.n1,S.n2]); return ctl(range("짧은 사슬","n0",S.n0,1,9,1,S.n0+"가닥","1","9")+range("긴 사슬","n2",S.n2,0,4,1,S.n2+"가닥","0","4"))+`<p>${fmt(s.mass)} ÷ ${s.count}가닥 = <b>${fmt(s.mn)}</b> g/mol. 중간 사슬은 ${S.n1}가닥이에요.</p>`; },
         hud:S=>{ const s=stat([S.n0,S.n1,S.n2]); return [["가닥 수",s.count+"개",0],["Mn",fmt(s.mn),1]]; },
         scene:S=>{ const b=tray([S.n0,S.n1,S.n2]); return {B:[b],L:[lab(b,`짧은 ${S.n0} · 중간 ${S.n1} · 긴 ${S.n2}`)]}; }},
        {n:"무게평균",k:"직접 해보기",h:"긴 사슬에 쏠리는 Mw",
         b:`<p>이번에는 <b>무거운 사슬일수록 크게</b> 쳐요. <b>무게평균 분자량 Mw</b>예요. 짧은 5가닥, 중간 3가닥에 긴 사슬을 더해 보세요.</p>`,
         c:S=>{ const s=stat([5,3,S.add]); return ctl(range("긴 사슬","add",S.add,0,4,1,S.add+"가닥","0","4"))+`<p>Mn은 ${fmt(s.mn)}, Mw는 <b>${fmt(s.mw)}</b>예요. ${S.add?"긴 사슬 몇 가닥에 Mw가 훨씬 크게 끌려가요.":"긴 사슬이 없어도 Mw는 Mn보다 커요."}</p>`; },
         r:`Mw는 (사슬 무게 × 사슬 무게)를 모두 더해 전체 무게로 나눈 값이에요.`,
         hud:S=>{ const s=stat([5,3,S.add]); return [["Mn",fmt(s.mn),0],["Mw",fmt(s.mw),1]]; },
         scene:S=>{ const s=stat([5,3,S.add]), a=tray([5,3,S.add],"tr",-160,0), b=at("bar","mn",130,40,{w:56,d:56,h:s.mn/900,m:"acc",grow:1}), c=at("bar","mw",260,40,{w:56,d:56,h:s.mw/900,m:"sun",grow:1}); return {B:[a,b,c],L:[above(b,"Mn",{tone:""}),above(c,"Mw",{tone:"sun"})],V:[[0,0,230]]}; }},
        {n:"고른 정도",k:"직접 해보기",h:"Mw ÷ Mn을 읽어요",
         b:`<p>두 평균의 비를 <b>분산도</b>라고 해요. 모두 같은 길이면 정확히 1이고, 길이가 뒤섞일수록 커져요.</p>`,
         c:S=>{ const s=stat(DIST[S.dist][1]), q=s.mw/s.mn; return ctl(picks("사슬 묶음","dist",DIST.map(x=>x[0]),S.dist))+`<p>${fmt(s.mw)} ÷ ${fmt(s.mn)} = <b>${q.toFixed(2)}</b>. ${q<1.01?"길이가 모두 같아요.":q<2?"길이가 조금 섞여 있어요.":"아주 짧은 것과 아주 긴 것이 함께 있어요."}</p>`; },
         r:`흔한 플라스틱은 2보다 큰 것이 많아요. 특별한 방법을 쓰면 1에 가깝게 만들 수 있어요.`,
         hud:S=>{ const s=stat(DIST[S.dist][1]); return [["Mw/Mn",(s.mw/s.mn).toFixed(2),1]]; },
         scene:S=>{ const n=DIST[S.dist][1], a=tray(n,"tr",-140,0), B=n.map((k,i)=>at("bar","k"+i,110+i*90,20+i*10,{w:44,d:44,h:Math.max(3,k*17),m:["green","acc","sun"][i],grow:1})); return {B:[a,...B],L:[lab(a,DIST[S.dist][0]),...B.map((b,i)=>low(b,NM[i]))],V:[[0,0,200]]}; }},
        {n:"길이와 성질",k:"직접 해보기",h:"길어지면 끈적하고 질겨져요",
         b:`<p>사슬을 늘리며 녹았을 때의 <b>끈적함</b>과 굳었을 때의 <b>당기는 힘</b>을 보세요. 둘이 늘어나는 모양이 달라요.</p>`,
         c:S=>{ const m=MS[S.m]; return ctl(range("사슬의 분자량","m",S.m,0,6,1,fmt(m),"짧게","길게"))+`<p>${str(m)===0?"잘 부서지는 왁스 같아요.":m<5e4?"힘은 빠르게 늘고, 끈적함은 더 가파르게 늘어요.":"힘은 거의 다 올랐는데 끈적함만 훨씬 커져요. 가공이 힘들어져요."}</p>`; },
         r:`그래서 실제 제품은 튼튼함과 흘리기 쉬움 사이에서 길이를 골라요.`,
         hud:S=>{ const m=MS[S.m]; return [["끈적함(4천의 몇 배)",m<MC?"1배 미만":big(visc(m))+"배",1],["당기는 힘(예)",Math.round(str(m))+" MPa",0]]; },
         scene:S=>{ const m=MS[S.m], a=mesh("tr",-170,0,{w:230,d:200,runs:tangle(5,AC,4+S.m*5,3)}), v=at("bar","v",110,30,{w:60,d:60,h:8+Math.max(0,Math.log10(visc(m)))*30,m:"sun",grow:1}), f=at("bar","f",260,30,{w:60,d:60,h:8+str(m)*5.5,m:"acc",grow:1}); return {B:[a,v,f],L:[lab(a,`분자량 ${fmt(m)}`),low(v,"끈적함",{tone:"sun"}),low(f,"당기는 힘",{tone:""})],V:[[0,0,220]]}; }},
        {n:"엉킴",k:"직접 해보기",h:"긴 사슬은 서로 엉켜요",
         b:`<p>긴 국수는 한 가닥을 당기면 다른 가닥이 따라와요. 고분자도 어느 길이를 넘으면 <b>엉킴</b>이 생겨 서로를 붙잡아요.</p>`,
         c:S=>{ const m=MS[S.len], k=Math.max(0,Math.floor(m/4000)-1); return ctl(range("사슬의 분자량","len",S.len,0,6,1,fmt(m),"짧게","길게"))+`<p>${k?`한 가닥이 엉키는 곳은 약 <b>${k}곳</b>이에요. 당기면 힘이 여러 가닥에 나눠 걸려요.`:"너무 짧아서 거의 안 엉켜요. 사슬이 쉽게 빠져나가요."}</p>`; },
         r:`여기서는 4천마다 한 곳씩 늘어난다고 어림했어요. 실제 간격은 종류마다 달라요.`,
         hud:S=>[["엉키는 곳(어림)",Math.max(0,Math.floor(MS[S.len]/4000)-1)+"곳",1]],
         scene:S=>{ const n=[3,4,7,11,18,26,36][S.len], b=mesh("tr",0,0,{w:280,d:250,runs:[{q:squig(5,n,.11,.2,.3),c:SU,s:6},{q:squig(11,n,.11,.7,.3),c:AC,s:6},{q:squig(23,n,.11,.4,.75),c:GR,s:6}]}); return {B:[b],L:[lab(b,S.len<2?"따로따로":"서로 걸려요",{tone:S.len<2?"mute":"sun"})]}; }},
        {n:"길이 재기",k:"직접 해보기",h:"알갱이 사이로 흘려 보내요",
         b:`<p>구멍 난 알갱이를 채운 관에 녹인 고분자를 흘려요. <b>작은 사슬은 구멍을 들락거려</b> 늦게 나와요. <b>GPC</b>라는 방법이에요.</p>`,
         c:S=>ctl(playBtn("flow","흘려 보내기",300)+act("rewind","처음부터",1))+`<p>${S.t<.05?"세 가지 길이가 같은 곳에서 출발해요.":S.t<1?"긴 사슬이 앞서 가요.":"긴 것, 중간, 짧은 것 순서로 벌어졌어요. 나오는 때로 길이를 알아내요."}</p>`,
         r:`길이를 아는 시료와 견주어 읽어요. 녹인 액체의 끈적함을 재는 방법도 있어요.`,
         hud:S=>[["먼저 나오는 것",S.t<.05?"–":"긴 사슬",1]],
         scene:S=>{ const col=mesh("col",0,0,{w:420,d:110,dots:seq(27,i=>[.06+(i%9)*.11,.18+Math.floor(i/9)*.32,11,"rgba(120,140,170,.35)"]),runs:[2,1,0].map(i=>{ const u=.04+S.t*[.45,.66,.82][i], v=[.34,.5,.66][i], n=[3,5,9][i]; return {q:seq(n,j=>[u+j*.015,v+(j%2?.05:-.05)]),c:COL[i],s:5}; })}); return {B:[col],L:[lab(col,"알갱이를 채운 관"),low(col,"초록 짧음 · 파랑 중간 · 노랑 긺")]}; }},
        {n:"골라 쓰기",k:"직접 해보기",h:"쓰임에 맞는 길이를 골라요",
         b:`<p>얇고 복잡한 틀에 <b>빨리 흘려 넣어야</b> 해요. 뚜껑 같은 작은 물건이에요. 어느 사슬을 고를까요?</p>`,
         c:S=>ctl(picks("사슬","use",["너무 짧은 사슬","중간 길이","아주 긴 사슬"],S.use))+(S.use<0?"<p>튼튼함과 흐름을 함께 생각해요.</p>":yes(S.use===1,"잘 흐르면서 쓸 만큼 튼튼해요.",S.use?"튼튼하지만 너무 끈적해서 틀을 다 채우기 어려워요.":"잘 흐르지만 쉽게 부서져요.")),
         r:`질긴 관이나 방탄용 섬유에는 일부러 아주 긴 사슬을 써요.`,
         hud:S=>[["흐름",S.use<0?"?":["아주 좋아요","좋아요","나빠요"][S.use],0],["튼튼함",S.use<0?"?":["약해요","쓸 만해요","아주 좋아요"][S.use],1]],
         scene:S=>{ const k=S.use, a=mesh("tr",-180,0,{w:220,d:190,runs:tangle(5,AC,k<0?10:[3,10,28][k],9)}), j=at("polymer2Jar","jar",150,30,{w:110,d:110,h:k===2?80:130,kind:"cup",fog:.4,crack:k===0}); return {B:[a,j],L:[lab(a,"고른 사슬"),low(j,k<0?"만들 물건":["깨져요","잘 채워졌어요","덜 채워졌어요"][k],{tone:k<0?"mute":k===1?"ok":"bad"})]}; }}
      ]});
  })();

  /* ═══════ 2. 결정과 비결정 ═══════ */
  const CRY=(()=>{
    const N=42, rough=squig(8,N,.12,.3,.4), neat=fold(N);
    const tileRuns=(c,i)=>c?seq(4,j=>({q:[[.12,.18+j*.21],[.88,.18+j*.21]],c:SU,s:4})):[{q:squig(30+i*3,11,.17),c:AC,s:4}];
    const tiles=paint=>seq(9,i=>{ const x=(i%3-1)*112, y=(Math.floor(i/3)-1)*112; return {...part("polymer2Mesh","t"+i,x,y,{w:100,d:100,runs:tileRuns(paint[i],i)}),hit:["tile",i]}; });
    const crystals=(p,seed=2)=>{ const k=Math.round(p*6), R=[]; seq(6,i=>{ const u=.2+(i%3)*.3, v=.27+Math.floor(i/3)*.46; if([0,4,2,3,1,5].indexOf(i)<k) seq(4,j=>R.push({q:[[u-.11,v-.12+j*.08],[u+.11,v-.12+j*.08]],c:SU,s:4})); else R.push({q:squig(seed+i,9,.07,u,v),c:AC,s:4}); }); return R; };
    const LV=[0,.33,.67];
    const vol=d=>(d-.855)/(1.0-.855), cool=r=>.4*(1-Math.exp(-30/r)), RATE=[1,3,10,30,100,200];
    const GOODS=[["폴리스타이렌 컵",0,"비결정이라 빛이 그냥 지나가요."],["고밀도 폴리에틸렌 통",1,"결정 덩어리가 빛을 흩뜨려요."],["빨리 식힌 PET 병",0,"식히는 동안 결정이 거의 못 생겼어요."]];
    const KIND=[["소금",1,"작은 알갱이가 거의 빈틈없이 줄 서요."],["폴리에틸렌",.6,"줄 선 곳과 엉킨 곳이 섞여요."],["창유리",0,"오랫동안 봐도 긴 줄이 없는 비결정이에요."]];
    return make({id:"polymer-crystal",title:"정렬한 부분과 엉킨 부분",sub:"사슬이 줄 선 곳이 얼마나 되는지가 성질을 바꿔요.",legend:EX,key:"결정화도 비결정 라멜라 투명 불투명 밀도 냉각",
      init:()=>({step:0,f:0,tile:-1,paint:Array(9).fill(0),lv:0,den:95,rate:2,kind:0,...blank(3)}),
      changed:(S,k)=>{ if(k==="tile"){ S.paint=[...S.paint]; S.paint[S.tile]^=1; } },
      acts:{wipe:S=>{ S.paint=Array(9).fill(0); }, half:S=>{ S.paint=[1,1,1,1,1,0,0,0,0]; }},
      goals:[["접혀서 줄 선 결정",0],["결정과 비결정",1],["결정이 바꾸는 성질",2],["밀도로 비율 어림하기",3],["식히는 빠르기",4],["투명하고 뿌연 까닭",5]],
      steps:[
        {n:"접기",k:"직접 해보기",h:"긴 줄이 착착 접혀요",
         b:`<p>긴 목도리를 개듯 사슬이 접혀 나란히 서기도 해요. 이렇게 규칙 있게 모인 곳을 <b>결정</b>이라고 해요.</p>`,
         c:S=>ctl(range("줄 맞추기","f",S.f,0,10,1,S.f*10+"%","뒤엉킴","착착 접힘"))+`<p>${S.f===10?"접힌 사슬이 얇은 판처럼 쌓였어요. 이 판을 라멜라라고 해요.":S.f?"점점 나란해져요.":"아직은 제멋대로 구불거려요."}</p>`,
         r:`고분자는 사슬이 길어서 전부 결정이 되기는 어려워요.`,
         hud:S=>[["모양",S.f===10?"접힌 결정":S.f?"정리 중":"뒤엉킴",1]],
         scene:S=>{ const b=mesh("big",0,0,{w:300,d:260,runs:[{q:mix(rough,neat,S.f/10),c:S.f===10?SU:AC,s:7,bead:1}]}); return {B:[b],L:[lab(b,"사슬 한 가닥")]}; }},
        {n:"비결정",k:"직접 해보기",h:"칸을 눌러 결정을 칠해요",
         b:`<p>줄 서지 못하고 엉킨 곳은 <b>비결정</b>이에요. 플라스틱 한 조각에 두 가지가 섞여 있어요. 그림의 칸을 눌러 보세요.</p>`,
         c:S=>{ const k=S.paint.filter(Boolean).length; return ctl(act("half","다섯 칸 칠하기")+act("wipe","모두 비결정",1))+`<p>9칸 중 <b>${k}칸</b>이 결정이에요. ${k===9?"실제 플라스틱은 여기까지 가기 어려워요.":k?"두 곳이 섞인 것을 반결정성이라고 해요.":"전부 엉켜 있으면 비결정성이에요."}</p>`; },
         r:`실제 사슬 하나는 결정과 비결정을 여러 번 드나들며 둘을 이어 줘요.`,
         hud:S=>[["결정 비율",Math.round(S.paint.filter(Boolean).length/9*100)+"%",1]],
         scene:S=>({B:tiles(S.paint),L:[{id:"tt",x:-168,y:-168,z:10,dy:-24,text:"칸 하나를 눌러 봐요",tone:"mute"}]})},
        {n:"성질",k:"직접 해보기",h:"결정이 많으면 단단하고 뿌예요",
         b:`<p>결정은 사슬이 꼭 붙은 곳이라 <b>단단하고 당기는 힘에 잘 버텨요.</b> 빛은 흩어져 뿌옇게 보여요.</p>`,
         c:S=>ctl(picks("결정 비율","lv",["거의 없음","중간","많음"],S.lv))+`<p>${["투명하고 잘 휘지만 약품에는 약한 편이에요.","반투명하고 단단함도 중간이에요.","뿌옇고 단단해요. 대신 충격에는 더 잘 깨질 수 있어요."][S.lv]}</p>`,
         r:`같은 비율이라도 결정 크기와 사슬 길이에 따라 성질이 달라져요.`,
         hud:S=>[["투명함",["투명","반투명","뿌연 편"][S.lv],0],["단단함",["낮음","중간","높음"][S.lv],1]],
         scene:S=>{ const a=mesh("big",-150,0,{w:240,d:210,runs:crystals(LV[S.lv])}), j=at("polymer2Jar","jar",170,40,{w:100,d:100,h:140,fog:[.02,.45,.95][S.lv],kind:"cup"}); return {B:[a,j],L:[lab(a,"안을 들여다보면"),low(j,["투명해요","반투명해요","뿌예요"][S.lv])]}; }},
        {n:"밀도",k:"직접 해보기",h:"밀도를 재면 비율이 보여요",
         b:`<p>결정은 촘촘해서 무거워요. 폴리에틸렌은 결정이 약 <b>1.00</b>, 비결정이 약 <b>0.855</b> g/cm³예요.</p>`,
         c:S=>{ const d=S.den/100; return ctl(range("잰 밀도","den",S.den,90,97,1,d.toFixed(2),"0.90","0.97"))+`<p>(${d.toFixed(2)} − 0.855) ÷ (1.00 − 0.855) = <b>${Math.round(vol(d)*100)}%</b>. 결정이 차지한 부피예요.</p>`; },
         r:`값은 예시이고 종류마다 달라요. 녹일 때 드는 열로 재는 방법도 있어요.`,
         hud:S=>[["밀도",(S.den/100).toFixed(2)+" g/cm³",0],["결정(부피)",Math.round(vol(S.den/100)*100)+"%",1]],
         scene:S=>{ const p=vol(S.den/100), a=mesh("big",-140,0,{w:240,d:210,runs:crystals(p)}), base=at("bar","am",150,60,{w:80,d:80,h:Math.max(3,(1-p)*190),m:"acc"}), top={...base,id:"cr",z:base.h,h:Math.max(3,p*190),m:"sun"}; return {B:[a,base,top],L:[lab(a,"폴리에틸렌 속"),above(top,"노랑: 결정",{tone:"sun"}),low(base,"파랑: 비결정")],V:[[0,0,230]]}; }},
        {n:"식히기",k:"직접 해보기",h:"빨리 식히면 줄 설 틈이 없어요",
         b:`<p>녹은 사슬이 줄을 서려면 <b>시간</b>이 필요해요. PET를 식히는 빠르기를 바꿔 보세요.</p>`,
         c:S=>{ const r=RATE[S.rate], p=cool(r); return ctl(range("1분에 식히는 온도","rate",S.rate,0,5,1,r+"°C","천천히","급히"))+`<p>결정이 약 <b>${Math.round(p*100)}%</b> 생겨요. ${p>.3?"뿌옇고 하얗게 굳어요.":p>.15?"살짝 흐려져요.":"사슬이 엉킨 채 굳어 투명해요."}</p>`; },
         r:`투명한 PET 병은 빨리 식혀 만든 조각을 다시 데워 부풀려요. 수치는 예시 모형이에요.`,
         hud:S=>[["식히는 빠르기",RATE[S.rate]+"°C/분",0],["결정",Math.round(cool(RATE[S.rate])*100)+"%",1]],
         scene:S=>{ const p=cool(RATE[S.rate]), a=mesh("big",-150,0,{w:240,d:210,runs:crystals(p)}), j=at("polymer2Jar","jar",160,40,{w:90,d:90,h:165,fog:p>.3?.95:p>.15?.45:.02,kind:"bottle"}); return {B:[a,j],L:[lab(a,"굳은 속 모습"),low(j,"PET")]}; }},
        {n:"투명·뿌연",k:"직접 해보기",h:"어느 쪽일지 짝지어요",
         b:`<p>결정 덩어리가 빛의 파장보다 크면 빛이 흩어져요. 세 물건은 투명할까요, 뿌열까요?</p>`,
         c:S=>ctl(GOODS.map((g,i)=>picks(g[0],"m"+i,["투명","뿌연"],S["m"+i])).join(""))+`<p>${GOODS.some((g,i)=>S["m"+i]<0)?"셋 다 골라 보세요.":GOODS.every((g,i)=>S["m"+i]===g[1])?"<b>모두 맞아요.</b> 결정이 적거나 아주 작으면 투명해요.":"틀린 것이 있어요. 결정이 얼마나 생겼는지 떠올려요."}</p>`,
         hud:S=>[["맞힌 것",GOODS.filter((g,i)=>S["m"+i]===g[1]).length+" / 3",1]],
         scene:S=>{ const B=GOODS.map((g,i)=>at("polymer2Jar","g"+i,(i-1)*230,30,{w:90,d:90,h:i===2?165:130,kind:i===2?"bottle":"cup",fog:S["m"+i]===g[1]?(g[1]?.95:.02):.45,ink:S["m"+i]<0?"#c5ccd6":"#9cc8ee"})); return {B,L:B.map((b,i)=>low(b,["컵","통","병"][i],{tone:S["m"+i]<0?"mute":S["m"+i]===GOODS[i][1]?"ok":"bad"}))}; }},
        {n:"다른 결정",k:"직접 해보기",h:"소금 결정과는 무엇이 다를까요",
         b:`<p>chem 앱에서 본 결정은 알갱이가 규칙대로 쌓인 것이었어요. 세 물질의 속을 비교해요.</p>`,
         c:S=>ctl(picks("물질","kind",KIND.map(k=>k[0]),S.kind))+`<p>${KIND[S.kind][2]}</p>`,
         r:`재료 앱의 ‘플라스틱은 왜 늘어질까’에서 당긴 사슬도 이 비결정 부분에서 먼저 풀려요.`,
         hud:S=>[["줄 선 정도",["거의 전부","일부","긴 줄 없음"][S.kind],1]],
         scene:S=>{ const runs=S.kind===1?crystals(.67):[], dots=S.kind===1?[]:seq(36,i=>{ const r=rng(i+4), j=S.kind?.1:0; return [.12+(i%6)*.152+(r()-.5)*j,.12+Math.floor(i/6)*.152+(r()-.5)*j,9,S.kind?"#a5dad6":(i+Math.floor(i/6))%2?GR:VI]; }), a=mesh("big",0,0,{w:290,d:260,runs,dots}); return {B:[a],L:[lab(a,KIND[S.kind][0])]}; }}
      ]});
  })();

  /* ═══════ 3. 유리 전이와 녹는점 ═══════ */
  const TG=(()=>{
    // 예시 값(°C). tm이 없으면 비결정
    const PS={n:"폴리스타이렌",tg:100}, PE={n:"폴리에틸렌",tg:-110,tm:130}, PET={n:"PET",tg:70,tm:255}, PP={n:"폴리프로필렌",tg:-10,tm:165};
    const state=(m,t)=>t<m.tg?0:m.tm?(t<m.tm?1:2):(t<m.tg+60?1:2), WORD=["딱딱해요","말랑·질겨요","녹아 흘러요"];
    const word=(m,t)=>state(m,t)===1&&m.tm?"휘지만 버텨요":WORD[state(m,t)];
    const chains=(st,cryst,seed=4)=>{ const R=st===2?tangle(5,BD,13,seed+Math.round(st*3)):tangle(cryst?3:5,st?SU:AC,11,seed); if(cryst&&st<2) R.push(...seq(4,j=>({q:[[.52,.16+j*.1],[.9,.16+j*.1]],c:GR,s:5}))); return R; };
    const thermo=(t,lo=-40,hi=280,X=220)=>at("polymer2Thermo","th",X,70,{lv:(t-lo)/(hi-lo),ink:t<25?"#4a9f9b":"var(--bad)"});
    const view=(m,t,lo,hi,extra=[])=>{ const st=state(m,t), a=mesh("tr",-110,0,{w:250,d:220,runs:chains(st,!!m.tm)}), th=thermo(t,lo,hi); return {B:[a,th,...extra],L:[lab(a,word(m,t),{tone:st===0?"mute":st===1?"sun":"bad"}),lab(th,t+"°C",{tone:"sun",dy:-th.h-36}),low(a,m.n)]}; };
    const ROOM=[["폴리스타이렌",100],["천연 고무",-70],["아크릴",105]];
    const USE=[["늘었다 돌아오는 고무줄",0,"상온보다 Tg가 훨씬 낮아야 해요."],["휘지 않는 투명한 자",1,"상온보다 Tg가 높아야 해요."]];
    const CUP=[["폴리스타이렌 컵",PS],["PET 생수병",PET],["폴리프로필렌 통",PP]], slump=(m,t)=>m===PP?0:m===PET?(t>=70?Math.min(1,(t-65)/25):0):(t>=90?Math.min(1,(t-85)/20):0);
    const spec=(k,t)=>{ const base=100+(t+20)*.02; if(k===0) return t<100?base:base+(t-100)*.07; const b=92+(t+20)*.02+(t>70?(t-70)*.015:0); return t<255?b:b+9+(t-255)*.05; };
    const GT=seq(12,i=>-20+i*30);
    return make({id:"glass-melt",title:"유리 전이와 녹는점",sub:"온도에 따라 사슬이 얼마나 움직이는지가 달라져요.",legend:EX,key:"Tg Tm 유리 전이 온도 녹는점 내열 냉동 부피 그래프",
      init:()=>({step:0,t1:25,mat:0,t2:25,a0:-1,a1:-1,cup:0,t5:60,fm:0,t6:25,gk:0,g:2,...blank(3)}),
      goals:[["유리 전이 온도 Tg",0],["녹는점 Tm",1],["상온과 Tg 비교",2],["쓰임 고르기",3],["차가울 때 깨짐",5],["부피 그래프 읽기",6]],
      steps:[
        {n:"Tg",k:"직접 해보기",h:"어느 온도부터 말랑해져요",
         b:`<p>비결정 부분은 차가우면 얼어붙은 듯 딱딱해요. 데우면 사슬 토막이 움직여요. 그 경계가 <b>유리 전이 온도 Tg</b>예요.</p>`,
         c:S=>ctl(range("폴리스타이렌의 온도","t1",S.t1,0,200,5,S.t1+"°C","0","200"))+`<p>${state(PS,S.t1)===0?"Tg(약 100°C)보다 낮아요. 토막이 거의 못 움직여 딱딱해요.":state(PS,S.t1)===1?"Tg를 넘었어요. 토막이 움직여 말랑해져요.":"훨씬 높아지니 사슬이 통째로 미끄러져 흘러요."}</p>`,
         r:`Tg는 한 점에서 뚝 바뀌기보다 좁은 온도 구간에서 바뀌어요. 값은 예시예요.`,
         hud:S=>[["Tg(예)","약 100°C",0],["상태",word(PS,S.t1),1]],
         scene:S=>view(PS,S.t1,0,200)},
        {n:"녹는점",k:"직접 해보기",h:"결정은 녹는점에서 풀려요",
         b:`<p>결정이 있으면 <b>녹는점 Tm</b>도 있어요. Tg를 넘어도 초록 결정이 붙잡아서 Tm 전까지는 모양을 버텨요.</p>`,
         c:S=>{ const m=[PS,PE,PET][S.mat], t=S.t2; return ctl(picks("재료","mat",["폴리스타이렌","폴리에틸렌","PET"],S.mat)+range("온도","t2",t,-40,280,5,t+"°C","-40","280"))+`<p>${m.tm?`Tg 약 ${m.tg}°C, Tm 약 ${m.tm}°C. 지금은 <b>${word(m,t)}</b>.`:`결정이 없어 <b>Tm이 없어요</b>. 지금은 <b>${word(m,t)}</b>.`}</p>`; },
         r:`온도 값은 예시이고 종류마다 달라요.`,
         hud:S=>{ const m=[PS,PE,PET][S.mat]; return [["Tg",m.tg+"°C",0],["Tm",m.tm?m.tm+"°C":"없어요",1]]; },
         scene:S=>view([PS,PE,PET][S.mat],S.t2,-40,280)},
        {n:"상온",k:"직접 해보기",h:"25°C와 Tg를 견줘요",
         b:`<p>지금 온도가 Tg보다 <b>높으면 말랑하고, 낮으면 딱딱해요.</b> 결정이 없는 세 재료를 25°C에서 판정해요.</p>`,
         c:S=>ctl(ROOM.map(([n,g],i)=>picks(`${n} (Tg ${g}°C)`,"m"+i,["딱딱","말랑"],S["m"+i])).join(""))+`<p>${ROOM.some((r,i)=>S["m"+i]<0)?"셋 다 골라 보세요.":ROOM.every((r,i)=>S["m"+i]===(r[1]<25?1:0))?"<b>모두 맞아요.</b> 고무는 Tg가 상온보다 훨씬 낮아요.":"25가 Tg보다 큰지 작은지 다시 봐요."}</p>`,
         hud:S=>[["지금 온도","25°C",0],["맞힌 것",ROOM.filter((r,i)=>S["m"+i]===(r[1]<25?1:0)).length+" / 3",1]],
         scene:S=>{ const B=ROOM.map((r,i)=>mesh("r"+i,(i-1)*250,0,{w:140,d:130,runs:tangle(3,r[1]<25?SU:AC,9,i*5+2)})); return {B,L:B.map((b,i)=>lab(b,ROOM[i][0],{tone:S["m"+i]<0?"mute":S["m"+i]===(ROOM[i][1]<25?1:0)?"ok":"bad"}))}; }},
        {n:"쓰임",k:"직접 해보기",h:"Tg를 보고 재료를 골라요",
         b:`<p>쓰임을 정하면 필요한 Tg가 보여요. <b>보기 A는 Tg -70°C, 보기 B는 100°C</b>인 재료예요.</p>`,
         c:S=>ctl(USE.map((u,i)=>picks(u[0],"a"+i,["A (Tg -70°C)","B (Tg 100°C)"],S["a"+i])).join(""))+`<p>${USE.some((u,i)=>S["a"+i]<0)?"둘 다 골라 보세요. 상온 25°C와 견줘요.":USE.every((u,i)=>S["a"+i]===u[1])?"<b>모두 맞아요.</b> 고무줄은 A, 자는 B예요.":S.a0===1?"Tg가 상온보다 높으면 딱딱해 잘 늘어나지 않아요.":"Tg가 상온보다 낮으면 말랑해 모양을 못 지켜요."}</p>`,
         r:`고무는 다리(가교)도 있어야 원래 모양으로 돌아와요. 뒤에서 배워요.`,
         hud:S=>[["맞힌 것",USE.filter((u,i)=>S["a"+i]===u[1]).length+" / 2",1]],
         scene:S=>{ const B=[0,1].map(k=>{ const mine=USE.map((u,i)=>i).filter(i=>S["a"+i]===k); return mesh(["ua","ub"][k],k?170:-170,0,{w:170,d:150,runs:tangle(4,k?AC:SU,10,k?14:6),m:!mine.length?"pad":mine.every(i=>USE[i][1]===k)?"green":"bad"}); }); return {B,L:[lab(B[0],"A · Tg -70°C"),lab(B[1],"B · Tg 100°C")]}; }},
        {n:"뜨거운 물",k:"직접 해보기",h:"뜨거운 물을 어디에 담을까요",
         b:`<p>Tg나 Tm 가까이 가면 용기가 쭈그러들 수 있어요. 용기와 물 온도를 바꿔 보세요.</p>`,
         c:S=>{ const [n,m]=CUP[S.cup], k=slump(m,S.t5); return ctl(picks("용기","cup",["PS 컵","PET 병","PP 통"],S.cup)+range("물 온도","t5",S.t5,40,100,5,S.t5+"°C","40","100"))+`<p>${k?`<b>${n}</b>이 말랑해져 모양이 무너져요.`:m===PP?"Tm이 약 165°C라 끓는 물 온도에도 모양을 지켜요.":`아직은 모양을 지켜요. Tg는 약 ${m.tg}°C예요.`}</p>`; },
         r:`그림은 예시 모형이에요. 실제 용기는 적힌 내열 온도를 따라요.`,
         hud:S=>[["물",S.t5+"°C",0],["용기",slump(CUP[S.cup][1],S.t5)?"변형돼요":"버텨요",1]],
         scene:S=>{ const k=slump(CUP[S.cup][1],S.t5), j=at("polymer2Jar","jar",-60,40,{w:120,d:120,h:180,kind:S.cup===1?"bottle":"cup",fog:S.cup===2?.5:.05,slump:k,ink:"#9cc8ee"}), th=thermo(S.t5,0,120,170); return {B:[j,th],L:[low(j,CUP[S.cup][0]),lab(th,S.t5+"°C",{tone:"sun",dy:-th.h-36}),lab(j,k?"쭈글쭈글":"멀쩡해요",{tone:k?"bad":"ok"})]}; }},
        {n:"냉동실",k:"직접 해보기",h:"얼리면 왜 잘 깨질까요",
         b:`<p>Tg보다 차가워지면 비결정 부분이 충격을 받아 줄 여유가 없어요. <b>-18°C 냉동실</b>과 비교해요.</p>`,
         c:S=>{ const m=[PP,PE][S.fm], cold=S.t6<m.tg; return ctl(picks("용기 재료","fm",["폴리프로필렌","폴리에틸렌"],S.fm)+range("온도","t6",S.t6,-30,25,1,S.t6+"°C","-30","25"))+`<p>${cold?"Tg 아래예요. 떨어뜨리면 <b>금이 갈 수 있어요.</b>":`Tg(약 ${m.tg}°C) 위라서 충격에 휘며 버텨요.`}</p>`; },
         r:`냉동용 폴리프로필렌은 다른 단위를 섞어 추위에 덜 깨지게 만들기도 해요.`,
         hud:S=>[["Tg(예)",[PP,PE][S.fm].tg+"°C",0],["충격을 받으면",S.t6<[PP,PE][S.fm].tg?"깨질 수 있어요":"버텨요",1]],
         scene:S=>{ const m=[PP,PE][S.fm], j=at("polymer2Jar","jar",-60,40,{w:130,d:130,h:140,kind:"cup",fog:.6,crack:S.t6<m.tg}), th=thermo(S.t6,-40,40,170); return {B:[j,th],L:[low(j,m.n),lab(th,S.t6+"°C",{tone:"sun",dy:-th.h-36}),lab(j,S.t6<m.tg?"금이 가요":"버텨요",{tone:S.t6<m.tg?"bad":"ok"})]}; }},
        {n:"그래프",k:"직접 해보기",h:"부피 그래프에서 찾아요",
         b:`<p>막대는 온도마다 잰 <b>부피</b>예요. Tg에서는 늘어나는 <b>기울기</b>가 바뀌고, Tm에서는 부피가 <b>껑충</b> 뛰어요.</p>`,
         c:S=>{ const t=GT[S.g], k=S.gk; return ctl(picks("재료","gk",["비결정","결정 있음"],k)+range("온도","g",S.g,0,11,1,t+"°C","-20","310"))+`<p>${k===0?(t<100?"완만하게 늘어요.":"100°C(Tg)를 지나 더 가파르게 늘어요."):t<70?"완만하게 늘어요.":t<255?"70°C(Tg)를 지나 조금 더 가팔라요.":"255°C(Tm)에서 결정이 녹아 껑충 뛰었어요."}</p>`; },
         r:`높이 차이를 보기 좋게 키운 예시 그래프예요.`,
         hud:S=>[["온도",GT[S.g]+"°C",0],["부피(상대)",spec(S.gk,GT[S.g]).toFixed(1),1]],
         scene:S=>{ const B=chart(GT.map(t=>spec(S.gk,t)-85),{sp:54,w:40,d:56,unit:6.4,id:"v",lag:0,tone:i=>i===S.g?"sun":"acc"}); return {B,L:[above(B[S.g],GT[S.g]+"°C",{tone:"sun"}),low(B[0],"차가움"),low(B[11],"뜨거움")],V:[[0,0,240]]}; }}
      ]});
  })();

  /* ═══════ 4. 곧은 사슬, 가지, 그물 ═══════ */
  const ST=(()=>{
    const branchy=(k,nb)=>{ const gap=[.12,.14,.17,.2][nb], R=straight(k,AC,gap); R.slice().forEach((c,i)=>seq(nb,j=>{ const u=.2+(j*.6/Math.max(1,nb-1))+(i%2)*.07, v=c.q[0][1], s=(i+j)%2?1:-1; R.push({q:[[u,v],[u+.05,v+s*.06],[u+.11,v+s*.08]],c:SU,s:4}); })); return R; };
    const LINKS=[[0,2],[2,5],[1,3],[3,1],[0,6],[2,7],[1,6],[3,4],[0,4],[2,2],[1,1],[3,7]];
    const wave=i=>seq(9,j=>[.08+.105*j,.2+i*.2+((i+j)%2?.035:-.035)]);
    const net=(k,sw=1)=>{ const q=seq(4,i=>wave(i).map(([u,v])=>[u,.5+(v-.5)*sw])); const R=q.map(a=>({q:a,c:AC,s:5})); LINKS.slice(0,k).forEach(([r,j])=>{ const i=r===3?2:r; R.push({q:[q[i][j],q[i+1][j]],c:BD,s:6,bead:1}); }); return R; };
    const stiff=mx=>3*920*8.314*298/(mx/1000)/1e6, MX=[20000,10000,5000,2500,1250,625];
    const DENS=[["고밀도(HDPE)",.95],["저밀도(LDPE)",.92]];
    const GOODS=[["단단한 세제 통",0,"곧은 사슬이 촘촘히 붙어 단단해요."],["잘 늘어나는 얇은 랩",1,"가지가 많아 성글고 부드러워요."],["자동차 타이어",2,"다리로 이어져 늘어나도 돌아와요."]];
    return make({id:"branching-crosslink",title:"곧은 사슬, 가지, 그물",sub:"사슬이 이어진 모양만 달라도 단단함이 달라져요.",legend:EX,key:"선형 분지 가지 가교 HDPE LDPE 고무 팽윤 고흡수성",
      init:()=>({step:0,al:0,br:0,kg:1,dn:0,n:0,x:2,liq:0,sw:0,...blank(3)}),
      acts:{plus:S=>{ S.n=Math.min(12,S.n+1); }, minus:S=>{ S.n=Math.max(0,S.n-1); }},
      goals:[["곧은 사슬은 촘촘",0],["가지가 만드는 틈",1],["밀도 차이 계산",2],["가교로 만든 그물",3],["부풀기만 하는 그물",5]],
      steps:[
        {n:"곧은 사슬",k:"직접 해보기",h:"곧은 사슬은 딱 붙어요",
         b:`<p>연필을 나란히 놓으면 빈틈이 적어요. 곁가지가 거의 없는 <b>선형</b> 사슬도 가까이 붙어 서로 세게 끌어요.</p>`,
         c:S=>ctl(picks("사슬 놓기","al",["뒤엉키게","나란히"],S.al))+`<p>${S.al?"가까이 붙을 수 있는 자리가 많아요. 결정도 잘 생겨요.":"빈틈이 많아요. 나란히 놓아 보세요."}</p>`,
         hud:S=>[["붙는 모습",S.al?"촘촘해요":"성겨요",1]],
         scene:S=>{ const a=mesh("big",0,0,{w:300,d:250,runs:S.al?straight(7,AC,.12):tangle(7,AC,9,12)}); return {B:[a],L:[lab(a,S.al?"나란히 선 사슬":"뒤엉킨 사슬")]}; }},
        {n:"가지",k:"직접 해보기",h:"가지가 있으면 틈이 벌어져요",
         b:`<p>사슬 옆으로 돋은 노란 토막이 <b>가지</b>예요. 가지는 옆 사슬이 바짝 다가오지 못하게 밀어내요.</p>`,
         c:S=>ctl(range("가지의 수","br",S.br,0,3,1,["없음","적음","중간","많음"][S.br],"없음","많음"))+`<p>${S.br===0?"사슬끼리 바짝 붙어 단단한 편이에요.":S.br===1?"틈이 조금 벌어졌어요.":"틈이 많아 가볍고 부드러워요. 결정도 덜 생겨요."}</p>`,
         r:`가지의 길이도 중요해요. 짧은 가지를 고르게 넣은 종류도 있어요.`,
         hud:S=>[["가지",["없음","적음","중간","많음"][S.br],0],["부드러움",["낮음","조금","중간","높음"][S.br],1]],
         scene:S=>{ const a=mesh("big",0,0,{w:300,d:260,runs:branchy([6,6,5,4][S.br],S.br)}); return {B:[a],L:[lab(a,S.br?"가지 달린 사슬":"곧은 사슬")]}; }},
        {n:"밀도",k:"직접 해보기",h:"같은 무게인데 부피가 달라요",
         b:`<p>같은 폴리에틸렌이라도 가지가 적으면 <b>고밀도</b>, 많으면 <b>저밀도</b>예요. 부피 = 무게 ÷ 밀도로 계산해요.</p>`,
         c:S=>ctl(range("플라스틱 무게","kg",S.kg,1,10,1,S.kg+"kg","1","10"))+table(["종류","밀도","부피"],DENS.map(([n,d])=>[n,d.toFixed(2),Math.round(S.kg*1000/d).toLocaleString("ko-KR")+" cm³"])),
         r:`밀도 0.95와 0.92 g/cm³는 예시이고 종류마다 달라요. 둘 다 물에 떠요.`,
         hud:S=>[["밀도 차이","0.03 g/cm³",0],["부피 차이",Math.round(S.kg*1000/.92-S.kg*1000/.95)+" cm³",1]],
         scene:S=>{ const B=DENS.map(([n,d],i)=>at("bar","d"+i,(i?120:-120),50,{w:100,d:100,h:(S.kg*1000/d-0)*.014+12,m:i?"sun":"acc"})); return {B,L:B.map((b,i)=>low(b,DENS[i][0])),V:[[0,0,230]]}; }},
        {n:"다리 놓기",k:"직접 해보기",h:"사슬과 사슬을 이어 그물로",
         b:`<p>사다리의 발판처럼 사슬 사이를 묶어요. 이 빨간 다리가 <b>가교</b>예요. 하나씩 놓아 보세요.</p>`,
         c:S=>ctl(act("plus","다리 놓기")+act("minus","하나 빼기",1))+`<p>${S.n===0?"아직 따로 노는 사슬이라 당기면 미끄러져 빠져요.":S.n<3?"몇 가닥이 함께 움직여요. 아직 떨어진 사슬이 있어요.":"<b>네 가닥이 하나의 그물</b>이 됐어요. 통째로 빠져나갈 수 없어요."}</p>`,
         r:`다리는 황이나 반응성 분자로 놓아요. 놓은 뒤에는 녹여서 풀기 어려워요.`,
         hud:S=>[["다리",S.n+"개",1]],
         scene:S=>{ const a=mesh("big",0,0,{w:300,d:250,runs:net(S.n)}); return {B:[a],L:[lab(a,S.n<3?"따로인 사슬":"그물",{tone:S.n<3?"mute":"sun"})]}; }},
        {n:"단단함",k:"직접 해보기",h:"다리가 촘촘할수록 단단해요",legend:"이상적인 고무 모형으로 계산한 값이에요.",
         b:`<p>다리 사이의 사슬이 짧을수록 덜 늘어나요. 25°C 고무를 <b>탄성률(늘이기 힘든 정도)</b>로 계산해요.</p>`,
         c:S=>ctl(range("다리의 수","x",S.x,0,5,1,["아주 적게","적게","보통","조금 많게","많게","아주 많게"][S.x],"적게","많게"))+`<p>다리 사이 분자량 ${num(MX[S.x])} → 약 <b>${stiff(MX[S.x]).toFixed(1)} MPa</b>. ${S.x<3?"잘 늘어나는 고무예요.":"점점 뻣뻣해져요. 너무 많으면 딱딱하고 잘 갈라져요."}</p>`,
         r:`3 × 밀도 × 기체 상수 × 온도 ÷ 다리 사이 분자량이에요. 실제 값은 이와 조금 달라요.`,
         hud:S=>[["탄성률",stiff(MX[S.x]).toFixed(1)+" MPa",1]],
         scene:S=>{ const a=mesh("big",-130,0,{w:250,d:220,runs:net([1,2,4,6,9,12][S.x])}), b=at("bar","e",190,50,{w:80,d:80,h:stiff(MX[S.x])*16+8,m:"sun"}); return {B:[a,b],L:[lab(a,"그물"),low(b,"단단함",{tone:"sun"})],V:[[0,0,230]]}; }},
        {n:"부풀기",k:"직접 해보기",h:"그물은 녹지 않고 부풀어요",
         b:`<p>사슬이 좋아하는 액체에 담가요. 따로인 사슬은 흩어져 녹지만, 그물은 액체를 머금고 <b>부풀기만</b> 해요.</p>`,
         c:S=>ctl(picks("사슬 모양","liq",["따로인 사슬","그물"],S.liq)+range("담근 시간","sw",S.sw,0,10,1,["막","잠시","한참"][Math.min(2,Math.ceil(S.sw/5))],"막 담금","오래"))+`<p>${!S.sw?"아직은 처음 모양이에요.":S.liq?"다리가 붙잡아서 커지다가 멈춰요.":S.sw<10?"사슬이 하나씩 떨어져 나가요.":"사슬이 액체 속에 흩어져 녹았어요."}</p>`,
         r:`기저귀 속 알갱이(고흡수성 수지)는 물을 좋아하는 그물이라 물을 많이 머금어요.`,
         hud:S=>[["결과",!S.sw?"그대로":S.liq?"부풀어요":"녹아요",1]],
         scene:S=>{ const k=S.sw/10, gel=S.liq, runs=gel?net(8,.6+.5*k).map(r=>({...r,q:r.q.map(([u,v])=>[.5+(u-.5)*(.62+.4*k),v])})):seq(5,i=>{ const r=rng(i+2), du=(r()-.5)*.5*k, dv=(i-2)*.14*k; return {q:seq(7,j=>[.33+j*.055+du,.5+(i-2)*.045+dv+(j%2?.02:-.02)]),c:AC,s:5}; }); const a=mesh("big",0,0,{w:320,d:270,m:"teal",runs}); return {B:[a],L:[lab(a,"액체가 담긴 그릇")]}; }},
        {n:"고르기",k:"직접 해보기",h:"물건에 맞는 모양을 골라요",
         b:`<p>단단함, 부드러움, 되돌아오는 힘 중에 무엇이 필요한지 보고 고르세요.</p>`,
         c:S=>ctl(GOODS.map((g,i)=>picks(g[0],"m"+i,["곧은","가지","그물"],S["m"+i])).join(""))+`<p>${GOODS.some((g,i)=>S["m"+i]<0)?"셋 다 골라 보세요.":GOODS.every((g,i)=>S["m"+i]===g[1])?"<b>모두 맞아요.</b> 모양이 쓰임을 정해요.":"틀린 것이 있어요. 늘었다 돌아와야 하는 것부터 찾아요."}</p>`,
         hud:S=>[["맞힌 것",GOODS.filter((g,i)=>S["m"+i]===g[1]).length+" / 3",1]],
         scene:S=>{ const B=GOODS.map((g,i)=>mesh("g"+i,(i-1)*250,0,{w:140,d:130,runs:S["m"+i]<0?[]:S["m"+i]===0?straight(5,AC,.17):S["m"+i]===1?branchy(3,2):net(8)})); return {B,L:B.map((b,i)=>lab(b,["세제 통","랩","타이어"][i],{tone:S["m"+i]<0?"mute":S["m"+i]===GOODS[i][1]?"ok":"bad"}))}; }}
      ]});
  })();

  /* ═══════ 5. 곁가지의 방향 ═══════ */
  const TAC=(()=>{
    const KIND=["한쪽","번갈아","제멋대로"], FULL=["아이소택틱","신디오택틱","어택틱"], PAT=[[1,1,1,1,1,1,1,1],[1,0,1,0,1,0,1,0],[1,1,0,1,0,0,0,1]];
    const kindOf=a=>a.every(v=>v===a[0])?0:a.every((v,i)=>!i||v!==a[i-1])?1:2;
    // 곁가지를 단 사슬. side: 1 앞쪽, 0 뒤쪽
    const chain=(side,{r=8,c=SU,v=.5,reach=.27}={})=>{ const n=side.length, u=i=>.08+.84*(i+.5)/n, back={q:seq(n*2+1,j=>[.08+.42*j/n,v+(j%2?.035:-.035)]),c:AC,s:6}; return {runs:[...side.map((s,i)=>({q:[[u(i),v],[u(i),v+(s?reach:-reach)]],c:"#93a3b6",s:4})),back],dots:side.map((s,i)=>[u(i),v+(s?reach:-reach),r,c])}; };
    const tray=(id,side,o={},X=0,Y=0)=>mesh(id,X,Y,{w:o.w||400,d:o.d||150,...chain(side,o)});
    const flip=S=>seq(8,i=>{ const x=-182+i*52, s=S.side[i]; return [{...part("polymer2Mesh","u"+i,x,0,{w:48,d:48,h:14,m:"acc"}),hit:["flip",i]},{...part("polymer2Mesh","s"+i,x,s?66:-66,{w:40,d:40,h:30,m:"sun"}),hit:["flip",i]}]; }).flat();
    const PROP=[["단단하고 질긴 흰 덩어리",165,"용기, 섬유, 자동차 부품"],["부드럽고 비교적 투명",130,"말랑한 필름"],["끈적하고 말랑",null,"접착제에 섞는 재료"]];
    // q: 다음 곁가지가 앞과 같은 쪽일 확률. 같은 쪽이 12개 이상 이어진 곳의 비율
    const run=memo(q=>{ const r=rng(17), N=20000; let len=1, side=0, good=0; for(let i=1;i<N;i++){ const next=r()<q/100?side:1-side; if(next===side) len++; else { if(len>=12) good+=len; len=1; side=next; } } if(len>=12) good+=len; return good/N; });
    const eight=q=>{ const r=rng(3); let s=1; return seq(14,i=>i?(s=r()<q/100?s:1-s):s); };
    const BIG=[["수소","폴리에틸렌",-110,5],["메틸기","폴리프로필렌",-10,9],["염소","PVC",80,11],["벤젠 고리","폴리스타이렌",100,15]];
    const GUESS=[[1,0,1,0,1,0,1,0],[0,1,1,0,1,0,0,1],[0,0,0,0,0,0,0,0],[1,0,0,1,1,1,0,1],[0,1,0,1,0,1,0,1],[1,1,1,1,1,1,1,1]];
    return make({id:"tacticity",title:"곁가지의 방향",sub:"같은 단위체라도 곁가지가 선 쪽에 따라 다른 재료가 돼요.",legend:EX,key:"입체 규칙성 택티시티 아이소 신디오 어택틱 폴리프로필렌 촉매 치글러 나타",
      init:()=>({step:0,side:[1,1,1,1,1,1,1,1],flip:-1,p:0,q:50,cat:0,got:[],big:0,qz:0,ans:-1,...blank(3)}),
      changed:(S,k)=>{ if(k==="flip"){ S.side=[...S.side]; S.side[S.flip]^=1; } if(k==="cat") S.got=[]; },
      acts:{p0:S=>{ S.side=[...PAT[0]]; }, p1:S=>{ S.side=[...PAT[1]]; }, p2:S=>{ S.side=[...PAT[2]]; }, add:S=>{ if(S.got.length>=10) return; S.got=[...S.got,S.cat?1:[1,0,0,1,0,1,1,1,0,0][S.got.length]]; }, clear:S=>{ S.got=[]; }, nextq:S=>{ S.qz=(S.qz+1)%GUESS.length; S.ans=-1; }},
      goals:[["세 가지 배열",0],["같은 단위체, 다른 성질",1],["규칙과 결정",2],["촉매가 방향을 맞춰요",4],["곁가지 크기",5]],
      steps:[
        {n:"세 배열",k:"직접 해보기",h:"곁가지를 눌러 뒤집어요",
         b:`<p>파란 칸은 사슬, 노란 칸은 <b>곁가지</b>예요. 칸을 누르면 반대쪽으로 가요. 방향의 규칙을 <b>택티시티</b>라고 해요.</p>`,
         c:S=>{ const k=kindOf(S.side); return ctl(act("p0","한쪽",1)+act("p1","번갈아",1)+act("p2","제멋대로",1))+`<p>지금은 <b>${KIND[k]}</b> 배열, ${FULL[k]}이라고 불러요.</p>`; },
         r:`만들 때 정해진 방향은 사슬을 끊지 않고는 바꿀 수 없어요. 누르는 것은 그림 놀이예요.`,
         hud:S=>[["배열",KIND[kindOf(S.side)],1]],
         scene:S=>({B:flip(S),L:[{id:"nm",x:-182,y:0,z:14,dy:-70,text:FULL[kindOf(S.side)],tone:"sun"}],V:[[-200,-90,0],[200,90,0]]})},
        {n:"성질 비교",k:"직접 해보기",h:"재료가 전혀 달라져요",
         b:`<p>셋 다 <b>프로필렌</b>만 이어 만든 사슬이에요. 곁가지 방향만 바꿔 견줘 봐요.</p>`,
         c:S=>ctl(picks("배열","p",KIND,S.p))+`<p>${PROP[S.p][0]}한 재료예요. ${PROP[S.p][1]?`녹는점은 약 ${PROP[S.p][1]}°C예요.`:"결정이 없어 뚜렷한 녹는점이 없어요."}</p>`,
         r:`organic 앱의 거울 분자처럼, 붙은 방향만 달라도 다른 것이 될 수 있어요.`,
         hud:S=>[["녹는점(예)",PROP[S.p][1]?"약 "+PROP[S.p][1]+"°C":"없어요",1]],
         scene:S=>{ const a=tray("ch",PAT[S.p],{},-30,-40), j=at("polymer2Jar","jar",-180,100,{w:80,d:80,h:100,kind:"cup",fog:[.9,.35,.6][S.p],slump:S.p===2?.9:0,ink:S.p===2?"#e9c46a":"#9cc8ee"}); return {B:[a,j],L:[lab(a,FULL[S.p]),low(j,PROP[S.p][0])]}; }},
        {n:"규칙과 결정",k:"직접 해보기",h:"줄이 맞아야 결정이 돼요",legend:SIM,
         b:`<p>곁가지 방향이 <b>오래 같아야</b> 옆 사슬과 착착 붙어요. 여기서는 12개 이상 이어진 곳만 결정 후보로 셌어요.</p>`,
         c:S=>{ const k=run(S.q); return ctl(range("다음 곁가지가 같은 쪽일 확률","q",S.q,50,100,1,S.q+"%","제멋대로","늘 같은 쪽"))+`<p>단위 2만 개 중 <b>${pct(k)}</b>가 후보예요. ${k<.05?"결정이 거의 안 생겨요.":k<.6?"일부만 결정이 될 수 있어요.":"대부분 결정에 낄 수 있어요."}</p>`; },
         r:`후보가 모두 결정이 되지는 않아요. 식히는 빠르기 같은 조건도 작용해요.`,
         hud:S=>[["같은 쪽 확률",S.q+"%",0],["결정 후보",pct(run(S.q)),1]],
         scene:S=>{ const a=tray("ch",eight(S.q),{w:440},0,-30), b=at("bar","k",-180,130,{w:60,d:60,h:run(S.q)*110+5,m:"sun"}); return {B:[a,b],L:[lab(a,"앞부분 14개"),low(b,"결정 후보",{tone:"sun"})]}; }},
        {n:"PP 짝짓기",k:"직접 해보기",h:"어느 배열을 어디에 쓸까요",
         b:`<p>폴리프로필렌 세 가지를 쓰임에 맞춰 보세요. 결정이 잘 되는 것일수록 단단해요.</p>`,
         c:S=>ctl(PROP.map((g,i)=>picks(g[2],"m"+i,KIND,S["m"+i])).join(""))+`<p>${PROP.some((g,i)=>S["m"+i]<0)?"셋 다 골라 보세요.":PROP.every((g,i)=>S["m"+i]===i)?"<b>모두 맞아요.</b> 흔한 용기는 대부분 한쪽 배열이에요.":"틀린 것이 있어요. 끈적한 것은 규칙이 없는 사슬이에요."}</p>`,
         hud:S=>[["맞힌 것",PROP.filter((g,i)=>S["m"+i]===i).length+" / 3",1]],
         scene:S=>{ const B=[0,1,2].map(i=>mesh("g"+i,(i-1)*250,0,{w:160,d:130,...(S["m"+i]<0?{}:chain(PAT[S["m"+i]].slice(0,6),{r:6}))})); return {B,L:B.map((b,i)=>lab(b,["용기·부품","필름","접착제"][i],{tone:S["m"+i]<0?"mute":S["m"+i]===i?"ok":"bad"}))}; }},
        {n:"촉매",k:"직접 해보기",h:"촉매가 방향을 잡아 줘요",
         b:`<p>틀에 맞춰 벽돌을 끼우듯, 어떤 <b>촉매</b>는 단위체가 늘 같은 쪽으로 붙게 해요. 하나씩 붙여 보세요.</p>`,
         c:S=>ctl(picks("촉매","cat",["방향을 안 가림","방향을 맞춤"],S.cat)+act("add","하나 붙이기")+act("clear","처음부터",1))+`<p>${!S.got.length?"단위체를 붙여 보세요.":S.cat?`${S.got.length}개가 모두 같은 쪽이에요.`:kindOf(S.got)===2?"앞뒤가 섞여서 붙었어요.":"아직 적어요. 몇 개 더 붙여 보세요."}</p>`,
         r:`치글러와 나타가 이런 촉매 연구로 1963년 노벨 화학상을 받았어요.`,
         hud:S=>[["붙인 단위",S.got.length+" / 10",1]],
         scene:S=>{ const full=seq(10,i=>S.got[i]), c=chain(seq(10,i=>full[i]??1),{}), n=S.got.length, a=mesh("ch",-40,-20,{w:420,d:150,runs:n?[...c.runs.slice(0,n),{...c.runs[10],q:c.runs[10].q.slice(0,n*2+1)}]:[],dots:c.dots.slice(0,n)}), h=at("chip","cat",-190,110,{w:80,d:80,h:28,m:S.cat?"sun":"steel",icon:S.cat?"check":"loop"}); return {B:[a,h],L:[lab(a,n?"자라는 사슬":"아직 빈 자리"),low(h,"촉매")]}; }},
        {n:"곁가지 크기",k:"직접 해보기",h:"큰 곁가지는 사슬을 뻣뻣하게",
         b:`<p>등에 짐이 클수록 몸을 돌리기 힘들어요. 곁가지가 크거나 서로 끌면 사슬이 덜 돌아 <b>Tg가 높아지는</b> 편이에요.</p>`,
         c:S=>{ const b=BIG[S.big]; return ctl(range("곁에 달린 것","big",S.big,0,3,1,b[0],"작게","크게"))+`<p><b>${b[1]}</b>의 Tg는 약 ${b[2]}°C예요. ${b[2]<25?"상온보다 낮아 비결정 부분이 잘 움직여요.":"상온보다 높아 비결정 부분이 딱딱해요."}</p>`; },
         r:`염소는 크기뿐 아니라 전기적으로 끄는 힘도 커요. 곁가지가 길고 잘 휘면 오히려 Tg가 내려가요.`,
         hud:S=>[["Tg(예)",BIG[S.big][2]+"°C",1]],
         scene:S=>{ const b=BIG[S.big], a=tray("ch",PAT[0].slice(0,6),{r:b[3],c:[ "#e6ecf3",SU,GR,VI][S.big],w:320,d:170},-70,0), th=at("polymer2Thermo","th",230,70,{lv:(b[2]+130)/260}); return {B:[a,th],L:[lab(a,b[1]),lab(th,"Tg "+b[2]+"°C",{tone:"sun",dy:-th.h-36})]}; }},
        {n:"알아맞히기",k:"직접 해보기",h:"이 사슬은 어느 배열일까요",
         b:`<p>노란 곁가지의 방향을 왼쪽부터 차례로 읽고 맞혀 보세요.</p>`,
         c:S=>ctl(picks("배열","ans",KIND,S.ans)+act("nextq","다른 사슬",1))+(S.ans<0?"<p>모두 같은지, 하나씩 바뀌는지 봐요.</p>":yes(S.ans===kindOf(GUESS[S.qz]),`${FULL[S.ans]} 배열이에요.`,"이웃한 곁가지끼리 비교해 보세요.")),
         hud:S=>[["문제",`${S.qz+1} / ${GUESS.length}`,0],["답",S.ans<0?"?":S.ans===kindOf(GUESS[S.qz])?"맞아요":"다시",1]],
         scene:S=>{ const a=tray("ch",GUESS[S.qz],{w:420,d:180}); return {B:[a],L:[lab(a,S.ans===kindOf(GUESS[S.qz])?FULL[S.ans]:"어느 배열?",{tone:"sun"})]}; }}
      ]});
  })();

  /* ═══════ 6. 첨가제 ═══════ */
  const ADD=(()=>{
    // 폭스 식: 1/Tg = w1/Tg1 + w2/Tg2 (K). PVC 80°C, 가소제 -85°C 예시
    const tg=w=>1/((1-w)/353+w/188)-273;
    const gran=(n,c,seed=1)=>{ const r=rng(seed); return seq(n,()=>[.08+r()*.84,.08+r()*.84,8,c]); };
    const soft=(w,gapK=1)=>({runs:seq(5,i=>({q:seq(9,j=>[.08+.105*j,.5+(i-2)*(.11+w*.19*gapK)+(j%2?.02:-.02)]),c:AC,s:5})),dots:seq(Math.round(w*40),i=>[.1+(i*.27)%.82,.5+((i%4)-1.5)*(.11+w*.19),7,GR])});
    const NEED=[["야외 의자",0,"햇빛의 자외선이 사슬을 끊어요. 자외선 안정제를 넣어요."],["여러 번 녹여 만드는 PVC",1,"녹일 때 열에 약해요. 열 안정제를 넣어요."]];
    const MATCH=[["빨간색으로",0],["불이 잘 안 붙게",1],["햇빛에 덜 삭게",2]], AD=["안료","난연제","안정제"];
    const fill=w=>({den:1/((1-w)/.9+w/2.7),cost:1500*(1-w)+400*w});
    const TYPE=[["가소제",w=>[1-w*1.8,.35+w*1.6,w*2]],["채움재",w=>[.4+w*1.4,.8-w*1.5,.7-w*.8]]];
    const TOY=[["KC 표시와 사용 나이를 확인한 장난감",1,"어린이 제품 안전 기준을 거친 쪽이에요."],["표시가 없는 아주 말랑한 장난감",0,"무엇이 들었는지 알 수 없어요. 입에 넣는 아이에게는 피해요."]];
    const left=y=>.3*Math.exp(-y/12);
    return make({id:"plastic-additive",title:"섞어 넣는 것들",sub:"조금 섞은 것이 플라스틱의 성질을 크게 바꿔요.",legend:EX,key:"첨가제 가소제 안정제 안료 난연제 채움재 충전제 프탈레이트 어린이 제품",
      init:()=>({step:0,w:0,goal:0,w2:2,mon:0,f:2,type:0,amt:0,toy:-1,year:0,...blank(3),a0:-1,a1:-1}),
      goals:[["가소제와 Tg",0],["안정제의 일",2],["목적별 첨가제",3],["채움재 혼합 계산",4],["어린이 용품 고르기",6]],
      steps:[
        {n:"가소제",k:"직접 해보기",h:"사슬 사이를 벌려 부드럽게",
         b:`<p>사슬 사이에 작은 분자를 끼우면 서로 덜 붙잡아요. 이것이 <b>가소제</b>예요. PVC에 섞어 보세요.</p>`,
         c:S=>{ const w=S.w/20, t=tg(w); return ctl(range("가소제 비율","w",S.w,0,8,1,S.w*5+"%","0%","40%"))+`<p>Tg가 약 <b>${Math.round(t)}°C</b>예요. ${t>40?"상온에서 딱딱한 관 같아요.":t>25?"상온과 가까워 조금 유연해요.":"상온보다 낮아 말랑한 필름 같아요."}</p>`; },
         r:`두 성분의 Tg를 무게비로 어림하는 폭스 식이에요. PVC 80°C, 가소제 -85°C는 예시예요.`,
         hud:S=>[["가소제",S.w*5+"%",0],["Tg(어림)",Math.round(tg(S.w/20))+"°C",1]],
         scene:S=>{ const w=S.w/20, a=mesh("big",-90,0,{w:300,d:270,...soft(w)}), th=at("polymer2Thermo","th",240,70,{lv:(tg(w)+40)/140}); return {B:[a,th],L:[lab(a,"파랑 사슬, 초록 가소제"),lab(th,"Tg "+Math.round(tg(w))+"°C",{tone:"sun",dy:-th.h-36})]}; }},
        {n:"양 맞추기",k:"직접 해보기",h:"물건에 맞게 양을 정해요",
         b:`<p>창틀은 딱딱해야 하고 전선 껍질은 잘 휘어야 해요. 목표에 맞게 가소제를 넣어 보세요.</p>`,
         c:S=>{ const t=tg(S.w2/20), ok=S.goal?t<15:t>60; return ctl(picks("만들 물건","goal",["창틀 (Tg 60°C 넘게)","전선 껍질 (15°C 아래)"],S.goal)+range("가소제 비율","w2",S.w2,0,8,1,S.w2*5+"%","0%","40%"))+`<p>${ok?"<b>목표에 맞아요.</b>":S.goal?"아직 뻣뻣해요. 더 넣어요.":"너무 물러져요. 덜 넣어요."}</p>`; },
         hud:S=>[["Tg(어림)",Math.round(tg(S.w2/20))+"°C",0],["목표",(S.goal?tg(S.w2/20)<15:tg(S.w2/20)>60)?"달성":"아직",1]],
         scene:S=>{ const t=tg(S.w2/20), a=mesh("big",-130,0,{w:250,d:220,...soft(S.w2/20)}), b=S.goal?at("polymer2Mesh","obj",180,30,{w:170,d:110,runs:[{q:t<15?[[.08,.7],[.3,.2],[.5,.7],[.7,.25],[.92,.6]]:[[.08,.5],[.92,.5]],c:"#35445f",s:16}]}):at("bar","frame",180,40,{w:150,d:26,h:t>60?120:t>25?80:45,m:t>60?"steel":"sun"}); return {B:[a,b],L:[lab(a,"속 모습"),low(b,S.goal?"전선":"창틀")]}; }},
        {n:"안정제",k:"직접 해보기",h:"빛과 열에서 사슬을 지켜요",
         b:`<p>햇빛과 열은 사슬을 조금씩 끊어요. <b>안정제</b>는 그 반응을 대신 받아 늦춰요. 필요한 것을 판정해요.</p>`,
         c:S=>ctl(range("의자를 햇빛에 둔 기간","mon",S.mon,0,24,2,S.mon+"개월","새것","2년")+NEED.map((n,i)=>picks(n[0],"a"+i,["자외선 안정제","열 안정제"],S["a"+i])).join(""))+`<p>${S.a0<0||S.a1<0?"둘 다 골라 보세요. 의자에 맞게 고르면 노란 안정제가 들어가요.":S.a0===0&&S.a1===1?`<b>모두 맞아요.</b> ${NEED[0][2].split(". ")[0]}. PVC는 녹일 때 열을 받아요.`:"사슬을 끊는 것이 빛인지 열인지 생각해요."}</p>`,
         hud:S=>[["남은 튼튼함(예)",Math.round(100*Math.exp(-S.mon/(S.a0===0?80:16)))+"%",1]],
         scene:S=>{ const k=1-Math.exp(-S.mon/(S.a0===0?80:16)), cut=Math.round(k*12), R=[]; seq(5,i=>{ const v=.18+i*.16, gaps=seq(8,j=>j).filter(j=>(i*5+j*3)%40<cut*1.0||((i*8+j)*7)%40<cut); let from=0; for(const g of [...gaps,8]){ if(g>from) R.push({q:seq(g-from+1,j=>[.08+.105*(from+j),v]).map((p,j,a)=>j===a.length-1&&g<8?[p[0]-.035,p[1]]:p),c:AC,s:5}); from=g+1; if(g<8) R.push({q:[[.08+.105*g+.035,v],[.08+.105*(g+1),v]],c:AC,s:5}); } }); const a=mesh("big",0,0,{w:320,d:260,runs:R,dots:S.a0===0?gran(8,SU,6):[]}); return {B:[a],L:[lab(a,cut?"사슬이 끊겨요":"온전한 사슬",{tone:cut>5?"bad":"mute"}),low(a,S.a0===0?"노랑: 안정제":"안정제 없음")]}; }},
        {n:"색과 불",k:"직접 해보기",h:"바라는 일에 첨가제를 짝지어요",
         b:`<p>색은 <b>안료</b>, 불은 <b>난연제</b>가 맡아요. 난연제는 불이 늦게 붙게 할 뿐, 아예 안 타지는 않아요.</p>`,
         c:S=>ctl(MATCH.map((m,i)=>picks(m[0],"m"+i,AD,S["m"+i])).join(""))+`<p>${MATCH.some((g,i)=>S["m"+i]<0)?"셋 다 골라 보세요.":MATCH.every((g,i)=>S["m"+i]===g[1])?"<b>모두 맞아요.</b> 한 제품에 여러 가지를 함께 넣기도 해요.":"틀린 것이 있어요. 이름의 뜻을 떠올려요."}</p>`,
         hud:S=>[["맞힌 것",MATCH.filter((g,i)=>S["m"+i]===g[1]).length+" / 3",1]],
         scene:S=>{ const ok=i=>S["m"+i]===MATCH[i][1], B=[at("polymer2Jar","c",-220,30,{w:100,d:100,h:140,kind:"cup",fog:.7,ink:ok(0)?"#e5604e":"#c5ccd6"}),at("hub","f",0,40,{w:100,d:90,h:50,m:ok(1)?"green":"steel",icon:"shield"}),at("polymer2Mesh","s",220,30,{w:120,d:110,...(ok(2)?{runs:straight(4,AC,.2),dots:gran(5,SU,3)}:{runs:straight(4,AC,.2)})})]; return {B,L:[low(B[0],"색",{tone:ok(0)?"ok":"mute"}),low(B[1],"불",{tone:ok(1)?"ok":"mute"}),low(B[2],"햇빛",{tone:ok(2)?"ok":"mute"})]}; }},
        {n:"채움재",k:"직접 해보기",h:"가루를 섞어 값과 단단함 조절",
         b:`<p>폴리프로필렌에 <b>활석</b> 같은 돌가루를 섞어요. 값은 1kg에 플라스틱 1,500원, 가루 400원이라고 해요.</p>`,
         c:S=>{ const w=S.f/10, f=fill(w); return ctl(range("가루의 무게 비율","f",S.f,0,4,1,S.f*10+"%","0%","40%"))+`<p>값: 1,500 × ${(1-w).toFixed(1)} + 400 × ${w.toFixed(1)} = <b>${num(f.cost)}원</b><br>밀도: ${f.den.toFixed(2)} g/cm³. ${S.f?"단단해지지만 무거워지고 덜 늘어나요.":"가루 없는 처음 상태예요."}</p>`; },
         r:`값은 예시예요. 밀도는 0.9와 2.7의 부피를 더해 계산했어요.`,
         hud:S=>[["1kg 재료값(예)",num(fill(S.f/10).cost)+"원",1],["밀도",fill(S.f/10).den.toFixed(2),0]],
         scene:S=>{ const w=S.f/10, f=fill(w), a=mesh("big",-140,0,{w:240,d:210,runs:tangle(5,AC,11,7),dots:gran(S.f*7,"#d6b27b",9)}), c=at("bar","cost",120,50,{w:56,d:56,h:f.cost/10,m:"sun"}), d=at("bar","den",260,50,{w:56,d:56,h:f.den*100,m:"acc"}); return {B:[a,c,d],L:[lab(a,"섞은 속"),low(c,"값",{tone:"sun"}),low(d,"밀도")],V:[[0,0,230]]}; }},
        {n:"많이 넣으면",k:"직접 해보기",h:"좋은 것도 지나치면 탈이 나요",
         b:`<p>첨가제를 늘리면 한 성질은 좋아지고 다른 성질은 나빠질 수 있어요. 막대 세 개를 보세요.</p>`,
         c:S=>ctl(picks("첨가제","type",TYPE.map(t=>t[0]),S.type)+range("넣는 양","amt",S.amt,0,4,1,S.amt*10+"%","0%","40%"))+`<p>${S.amt===0?"아직 넣지 않았어요.":S.type?"단단함은 오르고 늘어남과 튼튼함은 줄어요.":"늘어남은 오르고 단단함은 줄어요. 새어 나올 양도 많아져요."}</p>`,
         hud:S=>[["넣은 양",S.amt*10+"%",1]],
         scene:S=>{ const v=TYPE[S.type][1](S.amt/10), B=v.map((k,i)=>at("bar","p"+i,(i-1)*190,40,{w:80,d:80,h:Math.max(6,k*150),m:["acc","green","sun"][i]})); return {B,L:B.map((b,i)=>low(b,["단단함","늘어남",S.type?"튼튼함":"새는 양"][i])),V:[[0,0,230]]}; }},
        {n:"어린이 용품",k:"직접 해보기",h:"아이가 무는 물건은 안전하게",
         b:`<p>어떤 가소제(프탈레이트 일부)는 몸에 해로울 수 있어 어린이 제품에서 <b>양을 제한</b>해요. 어느 쪽을 살까요?</p>`,
         c:S=>ctl(picks("장난감","toy",["표시 확인한 것","표시 없는 것"],S.toy))+(S.toy<0?"<p>아이가 입에 넣을 수 있어요.</p>":yes(S.toy===0,TOY[0][2],TOY[1][2])),
         r:`lifechem 앱의 플라스틱 종류 읽기처럼, 표시를 보는 습관이 도움이 돼요.`,
         hud:S=>[["선택",S.toy<0?"?":S.toy?"다시 골라요":"안전한 쪽",1]],
         scene:S=>{ const B=[at("pack","t0",-150,30,{w:90,d:80,h:80,m:S.toy===0?"green":"card",text:"KC"}),at("pack","t1",150,30,{w:90,d:80,h:80,m:S.toy===1?"bad":"card",text:"?"})]; return {B,L:[low(B[0],"표시 확인"),low(B[1],"표시 없음")]}; }},
        {n:"빠져나감",k:"직접 해보기",h:"오래된 비닐이 뻣뻣해져요",
         b:`<p>가소제는 사슬에 묶여 있지 않아 천천히 <b>빠져나갈 수 있어요.</b> 처음에 30% 넣은 PVC를 세월에 두어요.</p>`,
         c:S=>{ const w=left(S.year); return ctl(range("지난 시간","year",S.year,0,20,1,S.year+"년","새것","20년"))+`<p>남은 가소제 약 ${Math.round(w*100)}%, Tg 약 <b>${Math.round(tg(w))}°C</b>. ${tg(w)<25?"아직 말랑해요.":"상온보다 높아져 뻣뻣하고 갈라지기 쉬워요."}</p>`; },
         r:`빠지는 빠르기는 온도, 닿는 물질, 가소제 종류에 따라 크게 달라요. 여기 값은 예시예요.`,
         hud:S=>[["남은 가소제(예)",Math.round(left(S.year)*100)+"%",0],["Tg(어림)",Math.round(tg(left(S.year)))+"°C",1]],
         scene:S=>{ const w=left(S.year), a=mesh("big",-80,0,{w:290,d:260,...soft(w)}), j=at("polymer2Jar","jar",230,60,{w:80,d:80,h:100,kind:"cup",fog:.6,ink:"#a8dcb6",crack:tg(w)>40}); return {B:[a,j],L:[lab(a,"남은 가소제"),low(j,tg(w)<25?"말랑":"뻣뻣")]}; }}
      ]});
  })();
  return [MWD,CRY,TG,ST,TAC,ADD];
})();
