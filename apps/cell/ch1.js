"use strict";
/* ═════════ 1장 세포 속 살림 ═════════
   새 부품 셋: cell1Sac(반으로 가른 세포), cell1Lipid(인지질), cell1Mito(미토콘드리아) */
const cell1Q=v=>v.toFixed(1);
ART.cell1Sac=(w,d,h,o)=>{
  const q=cell1Q, r=Math.min(w,d)/2, x=w/2, y=d/2, wall=o.wall??64, [a,b]=P(x,y,h), rx=r*RX, ry=r*RY, top=b-wall;
  return `<path class="n" d="M${q(a-rx)} ${q(b)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a+rx)} ${q(b)}V${q(top)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a-rx)} ${q(top)}Z" style="fill:rgba(140,190,235,.3)"/>`
    +`<path class="i" d="M${q(a-rx)} ${q(b)}V${q(top)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a+rx)} ${q(top)}V${q(b)}" style="fill:none;stroke:#6f9fc4;stroke-width:2.4"/>`
    +cyl(x,y,0,r,h,["#eef7fd","#a9cfe8","#86b4d2"]);
};
SIZE.cell1Sac=[300,300,10];
ART.cell1Lipid=(w,d,h,o)=>{
  const q=cell1Q, x=w/2, y=d/2, hr=Math.min(w,d)*.3, tc=o.tc||"var(--sun-d)", hm=MAT[o.m||"sun"];
  const tail=pt=>`<polyline class="i" points="${pt.map(p=>P(...p).map(q).join(",")).join(" ")}" style="fill:none;stroke:${tc};stroke-width:2.6"/>`;
  const head=(px,py,pz,rr)=>{ const [a,b]=P(px,py,pz); return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(rr)}" style="fill:${hm[1]}"/><circle class="n" cx="${q(a-rr*.3)}" cy="${q(b-rr*.3)}" r="${q(rr*.38)}" style="fill:rgba(255,255,255,.55)"/>`; };
  if(o.deg!==undefined){
    const t=o.deg*Math.PI/180, L=Math.min(w,d)*.92, ux=Math.cos(t), uy=Math.sin(t), vx=-uy*3, vy=ux*3, hx=x+ux*(L/2-hr*.8), hy=y+uy*(L/2-hr*.8), ex=x-ux*L/2, ey=y-uy*L/2;
    return tail([[hx+vx,hy+vy,3],[ex+vx,ey+vy,3]])+tail([[hx-vx,hy-vy,3],[ex-vx,ey-vy,3]])+head(hx,hy,3+hr*.7,hr);
  }
  const f=v=>o.flip?h-v:v, e=[[-2.4,2.4],[2.4,-2.4]];
  const zig=s=>[[x+e[s][0],y+e[s][1],f(h-2*hr)],[x+e[s][0]*1.7,y+e[s][1]*1.7,f(h*.62)],[x+e[s][0]*.5,y+e[s][1]*.5,f(h*.4)],[x+e[s][0]*1.5,y+e[s][1]*1.5,f(3)]];
  return tail(zig(0))+tail(zig(1))+head(x,y,f(h-hr),hr);
};
SIZE.cell1Lipid=[26,26,54];
ART.cell1Mito=(w,d,h,o)=>{
  const q=cell1Q, n=o.fold??5, cx=w/2, cy=d/2;
  const E=(z,k)=>Array.from({length:36},(_,i)=>{ const t=i/36*2*Math.PI; return P(cx+Math.cos(t)*(w/2-k),cy+Math.sin(t)*(d/2-k),z); });
  const hull=pt=>{ const p=pt.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]), lo=[], up=[];
    for(const t of p){ while(lo.length>1&&cr(lo.at(-2),lo.at(-1),t)<=0) lo.pop(); lo.push(t); }
    for(const t of p.slice().reverse()){ while(up.length>1&&cr(up.at(-2),up.at(-1),t)<=0) up.pop(); up.push(t); }
    return lo.slice(0,-1).concat(up.slice(0,-1)); };
  const poly=(a,fill)=>`<polygon points="${a.map(p=>q(p[0])+","+q(p[1])).join(" ")}" style="fill:${fill}"/>`;
  let s=poly(hull([...E(0,0),...E(h,0)]),"#e9a064")+poly(E(h,0),"#ffd9b0")+poly(E(h,5),"#fff0dc");
  const ink=(p,w2=3.2)=>`<polyline class="i" points="${p.map(c=>P(...c).map(q).join(",")).join(" ")}" style="fill:none;stroke:#c9712d;stroke-width:${w2}"/>`;
  for(let i=0;i<n;i++){ const xi=cx+(i-(n-1)/2)*((w-34)/Math.max(1,n)), u=(xi-cx)/(w/2-5), yb=(d/2-6)*Math.sqrt(Math.max(0,1-u*u)), sd=i%2?1:-1; if(yb>4) s+=ink([[xi,cy+sd*yb,h],[xi,cy+sd*yb*.2,h]]); }
  if(o.dna){ const [a,b]=P(cx,cy,h), q2=cell1Q; s+=`<ellipse class="i" cx="${q2(a)}" cy="${q2(b)}" rx="${q2(d*.2)}" ry="${q2(d*.12)}" style="fill:none;stroke:#2a6bb0;stroke-width:3"/>`; }
  return s;
};
SIZE.cell1Mito=[150,70,40];

const [SCALE_,MEMBRANE,ENZYME,MITO,TRAFFIC]=(()=>{
  /* ───── 도우미 ───── */
  const T=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const dc=(id,cx,cy,r,z,h,tone="",o={})=>({id,x:cx-r,y:cy-r,z,w:2*r,d:2*r,h,tone,...CYL,...o});
  const ov=(id,cx,cy,a,b,z,h,tone="",o={})=>({id,x:cx-a,y:cy-b,z,w:2*a,d:2*b,h,tone,...CYL,...o});
  const bx=(id,cx,cy,w,d,z,h,tone="",o={})=>({id,x:cx-w/2,y:cy-d/2,z,w,d,h,tone,...o});
  const arc=(cx,cy,r,w,a,b,n=12)=>[...seq(n+1,i=>[r+w,a+(b-a)*i/n]),...seq(n+1,i=>[r,b-(b-a)*i/n])].map(([q,t])=>[cx+q*Math.cos(t),cy+q*Math.sin(t)]);
  const slab=(id,pt,z,t,tone,o={})=>prism(id,pt,{axis:"z",z,t,tone,...o});
  const bean=(cx,cy,a,b)=>circleP(28).map(([u,v])=>[cx+u*a,cy+v*b]);
  const hexP=(cx,cy,r)=>seq(6,k=>[cx+r*Math.cos(k*Math.PI/3),cy+r*Math.sin(k*Math.PI/3)]);
  const sz=m=>{ const f=(v,u)=>(v>=100?num(v):String(+v.toPrecision(2)))+" "+u; return m>=1e3?f(m/1e3,"km"):m>=1?f(m,"m"):m>=1e-3?f(m*1e3,"mm"):m>=1e-6?f(m*1e6,"µm"):f(m*1e9,"nm"); };
  const lg=v=>Math.log10(v);
  const LEG="그림 속 크기는 줄여 그렸어요.";
  const lipid=(id,x,y,z,o={})=>part("cell1Lipid",id,x,y,{z,...o});
  // 인지질 두 겹: 위 층은 머리가 위, 아래 층은 머리가 아래
  const bil=(xs,o={})=>{ const {top=1,bot=1,flipT=0,flipB=1,tcT,tcB,rows=[-30,30],hh=54}=o, B=[]; rows.forEach((y,r)=>xs.forEach((x,c)=>{ if(top) B.push(lipid(`lt${r}${c}`,x,y,hh,{flip:flipT,tc:tcT,h:hh})); if(bot) B.push(lipid(`lb${r}${c}`,x,y,0,{flip:flipB,tc:tcB,h:hh})); })); return B; };
  const XS6=[-135,-81,-27,27,81,135];
  const water=(w=440,d=150)=>[bx("wt",0,0,w,d,112,34,"ghost"),bx("wb",0,0,w,d,-34,34,"ghost")];
  const lesson=o=>({legend:LEG,...o,hud:S=>o.steps[S.step].hud(S)});
  // 세포 속 공장 그림과 같은 세포(식물·동물 비교, 짝짓기, 부품 수에 써요)
  const SPOT=[[-80,-80,72],[15,15,60],[40,-15,60],[115,115,56],[-60,140,56]];
  const fcell=(hl=-1,hit={},tn={})=>{
    const t=(i,d)=>i===hl?"sun":tn[i]||d, z=i=>i===hl?32:14, B=[dc("skin",0,0,236,0,12,"acc"),dc("inside",0,0,222,12,2,"")];
    B.push(dc("nuc",-80,-80,66,z(0),46,t(0,"dark")),dc("nucl",-68,-86,24,z(0)+46,6,t(0,"")));
    [84,104,124].forEach((r,i)=>B.push(slab("er"+i,arc(-80,-80,r,11,-.25,1.8),z(2),24,t(2,""),hit.er?{hit:hit.er}:{})));
    seq(6,i=>{ const a=-.1+i*.35, r=i%2?109.5:129.5; B.push(dc("rb"+i,-80+r*Math.cos(a),-80+r*Math.sin(a),6,z(2)+24,8,t(1,"dark")+" thin")); });
    [[130,-135],[160,-95],[-150,95],[-175,50]].forEach(([x,y],i)=>B.push(dc("rf"+i,x,y,6,z(1),8,t(1,"dark")+" thin")));
    [62,80,98].forEach((r,i)=>B.push(slab("gol"+i,arc(52,52,r,11,.25,1.32),z(3),20,t(3,""),hit.gol?{hit:hit.gol}:{})));
    [[-60,140],[120,-40]].forEach(([x,y],i)=>{ const a=i?58:92, b=i?92:52; B.push(slab("mit"+i,bean(x,y,a,b),z(4),18,t(4,"dark")),slab("min"+i,bean(x,y,a-18,b-18),z(4)+18,3,"thin")); });
    return B;
  };
  const NAMES=["핵","리보솜","소포체","골지체","미토콘드리아"], JOBS=["설계도를 지켜요","단백질을 만들어요","단백질을 접고 날라요","다듬어 포장해요","에너지를 만들어요"];

  /* ═════════ 기존 레슨 factory에 이어 붙이기 ═════════ */
  { // ───── 식물과 동물 / 짝짓기 / 부품 수
    const FP=[["세포벽","식물 세포에만 있는 단단한 바깥 틀이에요. 동물 세포에는 없어요.",0,1],["엽록체","빛으로 포도당을 만드는 초록 공장이에요. 동물 세포에는 없어요.",0,1],["큰 액포","식물 세포의 큰 물주머니예요. 물을 담아 세포를 빵빵하게 해요.",0,1],["미토콘드리아","둘 다 있어요. 식물도 에너지를 쓰니까 미토콘드리아가 필요해요.",1,1]];
    const CT=[["근육 세포",[1,6,1,1,0],"움직이려고 에너지를 많이 써서 미토콘드리아가 많아요."],["소화 효소를 내는 세포",[1,2,3,3,0],"단백질을 많이 만들어 내보내서 소포체와 골지체가 커요."],["적혈구",[0,0,0,0,0],"산소를 나르는 단백질로 속을 채우고, 다른 부품은 비웠어요."],["식물 잎 세포",[1,2,1,1,5],"빛을 받아 포도당을 만들어서 엽록체가 많아요."]];
    const MP=[[40,-100],[120,-20],[-130,30],[130,90],[-30,125],[60,140]];
    const typeCell=k=>{ const [nu,mi,er,go,ch]=CT[k][1], B=[dc("skin",0,0,210,0,12,"acc"),dc("inside",0,0,198,12,2,"")];
      if(nu) B.push(dc("nuc",-70,-70,48,14,36,"dark"),dc("nucl",-60,-76,17,50,5,""));
      seq(er,i=>B.push(slab("er"+i,arc(-70,-70,62+i*17,10,-.25,1.8),14,18,"")));
      seq(go,i=>B.push(slab("gol"+i,arc(48,48,50+i*17,10,.25,1.32),14,16,"")));
      seq(mi,i=>B.push(slab("mit"+i,bean(MP[i][0],MP[i][1],64,34),14,16,"dark"),slab("min"+i,bean(MP[i][0],MP[i][1],44,16),30,3,"thin")));
      seq(ch,i=>B.push(ov("chl"+i,[-120,-30,100,130,-10][i],[20,110,-120,40,-10][i],30,18,14,14,"acc",{rot:i*.7})));
      if(k===2) seq(28,i=>B.push(dc("hb"+i,-110+(i%7)*37,-85+Math.floor(i/7)*55,6,14,6,"acc thin")));
      return B; };
    const ani=(hl)=>{ const t=(i,d)=>hl===i?"sun":d; return [dc("skin",-135,0,112,0,12,"acc"),dc("inside",-135,0,104,12,2,""),dc("nuc",-160,-30,26,14,22,t(9,"dark")),slab("mitA",bean(-110,35,46,24),14,14,t(3,"dark")),slab("mitA2",bean(-175,40,38,20),14,14,t(3,"dark")),dc("vac",-100,-40,10,14,8,"thin")]; };
    const pla=(hl)=>{ const t=(i,d)=>hl===i?"sun":d; return [bx("pwall",135,0,236,206,0,12,t(0,"dark")),bx("pskin",135,0,222,192,12,4,"acc"),bx("pinside",135,0,214,184,16,2,""),dc("nuc2",100,-55,24,18,22,"dark"),bx("vac2",150,15,100,70,18,10,t(2,"thin")),slab("mitP",bean(88,50,44,22),18,14,t(3,"dark")),...[[105,-10],[180,-60],[190,60],[100,70]].map(([x,y],i)=>ov("chp"+i,x,y,22,14,18,12,t(1,"acc"),{rot:i}))]; };
    more(KEEP["factory"],{init:{fp:0,pm:0,pa:-1,got:0,ct:0},
      acts:{next:S=>{ if(S.pa===S.pm) S.got|=1<<S.pm; S.pm=(S.pm+1)%5; S.pa=-1; },restart:S=>{ S.pm=0; S.pa=-1; S.got=0; }},
      goals:[["식물 세포와 동물 세포",0],["이름과 하는 일 짝짓기",1],["세포마다 다른 부품 수",2]],
      steps:[
      {n:"식물과 동물",k:"직접 해보기",h:"식물 세포에만 있는 것은?",legend:"가운데가 비치는 세포를 단순하게 그렸어요. 크기는 줄여 그렸어요.",
       b:`<p>식물 세포와 동물 세포는 닮았지만 다른 점이 있어요. 부품을 하나 고르면 두 세포에서 어디에 있는지 보여 줘요.</p>`,
       c:S=>ctl(picks("살펴볼 부품","fp",FP.map(f=>f[0]),S.fp))+`<p>${FP[S.fp][1]}</p>`,
       r:`곰팡이와 세균에도 세포벽이 있지만 성분이 달라요. 식물의 세포벽은 주로 셀룰로스예요.`,
       hud:S=>[["고른 부품",FP[S.fp][0],1],["동물 세포 / 식물 세포",`${FP[S.fp][2]?"있음":"없음"} / 있음`,0]],
       scene:S=>{ const k=S.fp, a=ani(k===3?3:-1), p=pla(k), has=FP[k][2];
         return {B:[...a,...p],L:[T("ta",-135,0,16,"동물 세포",{dy:-150,tone:"mute"}),T("tp",135,0,16,"식물 세포",{dy:-150,tone:"mute"}),T("ha",-135,100,12,has?"있어요":"없어요",{dy:10,tone:has?"ok":"bad"}),T("hp",135,100,12,"있어요",{dy:10,tone:"ok"})],V:[[-250,-120,0],[260,120,40]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"부품 이름과 하는 일을 이어요",
       b:`<p>그림에서 노랗게 뜬 부품이 무엇인지 보고, 하는 일을 알맞게 골라요. 맞으면 다음 부품으로 넘어가요.</p>`,
       c:S=>ctl(picks("이 부품이 하는 일은?","pa",JOBS,S.pa)+GAP+act("next","다음 부품")+act("restart","처음부터",1))+`<p>${S.pa<0?"하는 일을 하나 골라 보세요.":S.pa===S.pm?`<b>맞아요!</b> 이 부품은 ${NAMES[S.pm]}이고, ${JOBS[S.pm]}.`:"아니에요. 이 부품의 이름이 무엇인지 떠올려 보세요."}</p>`,
       hud:S=>[["맞힌 부품",[0,1,2,3,4].filter(i=>S.got>>i&1||(i===S.pm&&S.pa===S.pm)).length+" / 5",1],["살펴보는 부품",S.pa===S.pm?NAMES[S.pm]:"?",0]],
       scene:S=>{ const p=SPOT[S.pm]; return {B:fcell(S.pm),L:[T("sel",p[0],p[1],p[2]+14,S.pa===S.pm?NAMES[S.pm]:"이 부품은?",{tone:"sun"})]}; }},
      {n:"부품 수",k:"직접 해보기",h:"세포마다 부품 수가 달라요",legend:"그림 속 부품의 크기와 개수는 줄여 그렸어요.",
       b:`<p>같은 부품도 세포마다 개수가 달라요. 하는 일이 다르기 때문이에요. 세포를 하나 고르고 어떤 부품이 많은지 봐요.</p>`,
       c:S=>ctl(picks("어떤 세포일까요?","ct",CT.map(c=>c[0]),S.ct))+`<p>${CT[S.ct][2]}</p>`,
       r:`부품 수는 달라도 핵이 있는 세포는 같은 설계도(DNA)를 가져요. 그 이야기는 2장부터예요.`,
       hud:S=>{ const v=CT[S.ct][1]; return [["미토콘드리아",v[1]?(v[1]>4?"많음":"조금")+` (${v[1]}개 그림)`:"없음",1],["소포체·골지체",v[2]+v[3]>4?"많음":v[2]+v[3]?"조금":"없음",0],["핵",v[0]?"있음":"없음",0]]; },
       scene:S=>{ const v=CT[S.ct][1]; return {B:typeCell(S.ct),L:[T("nm",0,-190,0,CT[S.ct][0],{dy:0,tone:"sun"}),...(v[4]?[T("cl",-120,20,32,"엽록체",{dy:-10})]:[])],V:[[-230,-230,0],[230,230,40]]}; }}
    ]});
  }

  /* ═════════ 1. 얼마나 작을까 ═════════ */
  const scale=(()=>{
    const EYE=[["소금 알갱이",3e-4],["사람 난자",1e-4],["적혈구",7e-6],["대장균",2e-6],["바이러스",1e-7]], LIM=1e-4;
    const rel=m=>Math.abs(m/LIM-1)<.01?"눈의 한계와 같은 크기":m>LIM?`한계의 ${+(m/LIM).toPrecision(2)}배`:`한계의 ${num(LIM/m)}분의 1`;
    const EYEMSG=["또렷한 점으로 보여요.","아주 잘 보면 작은 점으로 보여요.","맨눈으로는 볼 수 없어요.","맨눈으로는 볼 수 없어요.","빛 현미경으로도 보기 어려워요."];
    const MAG=[["맨눈 1배",1],["돋보기 10배",10],["현미경 100배",100],["현미경 400배",400],["현미경 1000배",1000],["전자현미경 10만배",1e5]];
    const det=M=>M>=1e4?1e-9:Math.max(1e-4/M,2e-7);
    const THING=[["적혈구",7e-6],["대장균",2e-6],["미토콘드리아",1e-6],["바이러스",1e-7],["단백질",5e-9]];
    const LAD=[["수소 원자",1e-10,"원자는 분자를 이루는 알갱이예요."],["포도당",1e-9,"포도당은 세포가 쓰는 밥이에요."],["단백질",5e-9,"단백질은 세포의 일꾼이에요."],["바이러스",1e-7,"바이러스는 세포 안으로 들어가 살아요."],["대장균",2e-6,"세균은 세포 하나로 사는 생물이에요."]], CELL=2e-5, hh=m=>(lg(m*1e9)+1.2)*40;
    const LS=[1,2,5,10,20,50,100], tms=L=>((L*1e-6/2)**2/(2e-9))*1000;
    const cells=(kg,d)=>kg*1000/(Math.PI/6*(d*1e-4)**3);
    const BIG=[["마이코플라스마",3e-7,"가장 작은 세균 무리 중 하나예요. 지름이 0.3 µm쯤이에요."],["적혈구",7e-6,"사람 몸에서 가장 흔한 세포예요. 지름이 약 7 µm예요."],["사람 난자",1e-4,"사람 세포 중 가장 커요. 지름이 약 0.1 mm예요."],["개구리 알",1.2e-3,"수정되기 전의 알 하나가 세포 하나예요. 약 1~2 mm예요."],["긴 신경 세포",1,"길이가 1 m에 이르기도 해요. 굵기는 아주 가늘어요."]];
    const NS=[1e2,1e4,1e6,1e8,1e10,1e12,3.7e13], LM=[["사람 키 1.7 m",1.7],["서울~부산 325 km",3.25e5],["지구 한 바퀴 4만 km",4e7],["지구~달 38만 km",3.84e8]], lh=m=>Math.max(4,(lg(m)+3)*18);
    const talk=m=>m>=3.84e8?`지구에서 달까지(약 38만 km)의 ${+(m/3.84e8).toPrecision(2)}배예요.`:m>=1e7?`지구 한 바퀴(약 4만 km)의 ${+(m/4e7).toPrecision(2)}배예요.`:m>=1e5?`서울~부산 직선거리(약 325 km)의 ${+(m/3.25e5).toPrecision(2)}배예요.`:m>=2?`사람 키(1.7 m)의 약 ${num(m/1.7)}배예요.`:m>=.01?"손가락 한 마디쯤이에요.":"쌀알 한 알보다 짧아요.";
    return lesson({id:"scale",title:"얼마나 작을까",sub:"맨눈으로는 안 보이는 세포의 크기를 숫자로 재 봐요.",key:"세포 크기 현미경 마이크로미터 나노미터 표면적 부피 세포 수",
      init:()=>({step:0,e:0,m:0,z:1,s:3,kg:70,d:15,x:2,n:6}),
      goals:[["눈에 보이는 가장 작은 것",0],["현미경으로 보는 한계",1],["크기 사다리",2],["세포가 작은 까닭",3],["몸속 세포 수 어림",4],["가장 큰 세포와 작은 세포",5],["한 줄로 세우면",6]],
      steps:[
      {n:"맨눈",k:"직접 해보기",h:"눈에 보이는 가장 작은 것",legend:"원의 크기는 실제 비율이에요. 너무 작은 것은 점으로 그렸어요.",
       b:`<p>눈이 점 하나로 알아보는 가장 작은 크기는 약 <b>0.1 mm</b>예요. 소금 알갱이는 보이지만 그보다 훨씬 작은 것은 안 보여요.</p><p>세포 대부분은 이보다 작아요.</p>`,
       c:S=>{ const [nm,m]=EYE[S.e]; return ctl(picks("무엇을 볼까요?","e",EYE.map(x=>x[0]),S.e))+`<p>${nm}은 지름이 약 <b>${sz(m)}</b>예요. ${rel(m)}이에요. ${EYEMSG[S.e]}</p>`; },
       r:`눈이 구별하는 한계는 사람마다 달라요. 보통 0.1 mm 안팎으로 어림해요.`,
       hud:S=>{ const m=EYE[S.e][1], v=m>=LIM*.999; return [["지름",sz(m),1],["눈으로",v?"보여요":"안 보여요",v?0:1]]; },
       scene:S=>{ const [nm,m]=EYE[S.e], v=m>=LIM*.999, pad=part("pad","paper",0,0,{w:460,d:180,h:6,m:"white"}), lim=dc("lim",-110,0,25,6,6,"ghost"), it=dc("it",110,0,Math.max(2,m*5e5/2),6,8,v?"sun":"dark");
         return {B:[pad,lim,it],L:[above(lim,"눈의 한계 0.1 mm",{tone:"mute"}),under(it,`${nm} ${sz(m)}`,{tone:v?"sun":""})],V:[[-230,-90,0],[230,90,30]]}; }},
      {n:"줌 인",k:"직접 해보기",h:"배율을 올리면 무엇이 보일까요?",legend:"막대 높이는 한 칸에 10배씩 커지는 눈금이에요. 줄여 그렸어요.",
       b:`<p>현미경은 작은 것을 <b>크게</b> 보여 줘요. 배율을 올릴수록 더 작은 것을 알아볼 수 있어요.</p><p>그런데 빛으로 보는 현미경에는 한계가 있어요.</p>`,
       c:S=>{ const d=det(MAG[S.m][1]), seen=THING.filter(t=>t[1]>=d*.999); return ctl(range("배율","m",S.m,0,5,1,MAG[S.m][0],"맨눈","전자현미경"))+`<p>구별할 수 있는 크기는 <b>${sz(d)}</b>예요. ${S.m===4?"빛의 한계라서 바이러스는 안 보여요.":S.m===5?"전자현미경이라 단백질도 보여요.":seen.length?`${seen.map(t=>t[0]).join(", ")}가 보여요.`:"아직 아무것도 안 보여요."}</p>`; },
       r:`빛의 파장 때문에 빛 현미경은 약 0.2 µm보다 작은 것을 가르지 못해요. 그래서 전자를 써요.`,
       hud:S=>{ const d=det(MAG[S.m][1]); return [["배율",MAG[S.m][0],0],["구별 크기",sz(d),1]]; },
       scene:S=>{ const d=det(MAG[S.m][1]), z=(lg(d*1e9)+.5)*34, B=THING.map(([nm,m],i)=>part("bar","t"+i,-280+i*140,0,{w:60,d:60,h:(lg(m*1e9)+.5)*34,m:m>=d*.999?"acc":"off",grow:1}));
         return {B,L:[...B.map((b,i)=>under(b,THING[i][0],{tone:THING[i][1]>=d*.999?"ok":"mute"})),T("lim",-290,45,z,`구별 한계 ${sz(d)}`,{dy:-22,tone:"sun"})],W:[{p:[[-320,45,z],[320,45,z]],tone:"sun"}]}; }},
      {n:"사다리",k:"직접 해보기",h:"원자에서 세포까지 크기 사다리",legend:"막대 높이는 한 칸에 10배씩 커지는 눈금이에요. 줄여 그렸어요.",
       b:`<p>원자부터 세포까지는 크기 차이가 아주 커요. 그래서 한 칸에 <b>10배</b>씩 커지는 눈금으로 그려야 한 화면에 들어와요.</p>`,
       c:S=>{ const l=LAD[S.z]; return ctl(picks("견줄 것","z",LAD.map(x=>x[0]),S.z))+`<p>사람 세포(약 20 µm)의 지름은 ${l[0]}(<b>${sz(l[1])}</b>)의 <b>${big(CELL/l[1])}배</b>예요. ${l[2]}</p>`; },
       r:`단백질 하나의 지름은 약 5 nm예요. 세포 안에는 이런 일꾼이 아주 많아요.`,
       hud:S=>[[LAD[S.z][0],sz(LAD[S.z][1]),0],["세포는",big(CELL/LAD[S.z][1])+"배 커요",1]],
       scene:S=>{ const B=[...LAD.map(([,m],i)=>part("bar","L"+i,-275+i*110,0,{w:64,d:64,h:hh(m),m:i===S.z?"sun":"steel",grow:1})),part("bar","Lc",275,0,{w:64,d:64,h:hh(CELL),m:"acc",grow:1})];
         return {B,L:[above(B[S.z],`${LAD[S.z][0]} ${sz(LAD[S.z][1])}`,{tone:"sun"}),under(B[5],"사람 세포 약 20 µm",{tone:"mute"})]}; }},
      {n:"왜 작을까",k:"직접 해보기",h:"세포가 커지면 생기는 일",legend:"정육면체 세포로 계산한 값이에요. 그림은 줄여 그렸어요.",
       b:`<p>세포가 커지면 겉넓이는 <b>제곱</b>으로, 부피는 <b>세제곱</b>으로 늘어요. 한 변이 10배면 겉넓이는 100배, 부피는 1,000배예요.</p><p>먹이는 겉으로 들어오는데, 먹여 살릴 속은 부피만큼 늘어요.</p>`,
       c:S=>{ const L=LS[S.s]; return ctl(range("세포의 한 변","s",S.s,0,6,1,L+" µm","1 µm","100 µm"))+`<p>겉넓이 <b>${num(6*L*L)} µm²</b>, 부피 <b>${num(L**3)} µm³</b>. 부피 1칸당 겉은 <b>${+(6/L).toPrecision(2)} µm²</b>뿐이에요.</p>`; },
       r:`작은 분자가 퍼지는 시간은 거리의 제곱에 비례해요. 그래서 큰 세포는 속까지 늦게 닿아요.`,
       hud:S=>[["겉넓이 ÷ 부피",String(+(6/LS[S.s]).toPrecision(2)),1],["한가운데까지",ms(tms(LS[S.s])),0]],
       scene:S=>{ const L=LS[S.s], s=30+S.s*20, c=bx("cell",-120,0,s,s,0,s,"acc"), a=part("bar","ba",120,0,{w:60,d:60,h:Math.max(4,6/L/6*150),m:"sun",grow:1}), b=part("bar","bb",230,0,{w:60,d:60,h:Math.max(4,(lg(tms(L))+1.2)*40),m:"violet",grow:1});
         return {B:[c,a,b],L:[above(c,`한 변 ${L} µm`,{tone:"sun"}),above(a,`겉넓이÷부피 ${+(6/L).toPrecision(2)}`),under(b,`퍼지는 시간 ${ms(tms(L))}`)],V:[[-200,-60,0],[300,60,0]]}; }},
      {n:"세포 수",k:"직접 해보기",h:"내 몸에는 세포가 몇 개?",legend:SIM+" 세포를 같은 공으로 보고 계산했어요.",
       b:`<p>세포를 하나하나 센 사람은 없어요. 그래서 <b>어림셈</b>을 해요. 몸무게를 세포 하나의 무게로 나누면 돼요.</p>`,
       c:S=>{ const N=cells(S.kg,S.d); return ctl(range("몸무게","kg",S.kg,20,100,5,S.kg+" kg","20 kg","100 kg")+range("세포 하나의 평균 지름","d",S.d,8,30,1,S.d+" µm","8 µm","30 µm"))+`<p>세포는 약 <b>${big(N)} 개</b>예요. 지구 사람 수(약 80억 명)의 약 <b>${big(N/8e9)}배</b>예요.</p>`; },
       r:`실제로는 약 30조~40조 개로 어림해요. 평균 지름을 15 µm쯤으로 두면 비슷해져요.`,
       hud:S=>{ const N=cells(S.kg,S.d); return [["세포 수","약 "+big(N)+"개",1],["지구 사람 수의",big(N/8e9)+"배",0]]; },
       scene:S=>{ const N=cells(S.kg,S.d), me=part("person","me",-200,0,{w:60,d:60,h:110}), a=part("bar","pop",0,0,{w:70,d:70,h:(lg(8e9)-8)*38,m:"steel",grow:1}), b=part("bar","body",170,0,{w:70,d:70,h:Math.max(6,(lg(N)-8)*38),m:"acc",grow:1});
         return {B:[me,a,b],L:[above(me,`${S.kg} kg`,{tone:"mute"}),under(a,"지구 사람 약 80억 명"),above(b,`내 몸 세포 ${big(N)}개`,{tone:"sun"})]}; }},
      {n:"큰 세포",k:"직접 해보기",h:"가장 큰 세포와 가장 작은 세포",legend:"실제 비율이 아니라 개수로 줄여 그렸어요. 12개까지만 그려요.",
       b:`<p>세포의 크기는 천차만별이에요. 보통 세포(약 20 µm)를 기준으로 얼마나 작고 큰지 견줘 봐요.</p>`,
       c:S=>{ const [nm,m,t]=BIG[S.x], r=m/2e-5; return ctl(picks("누구와 견줄까요?","x",BIG.map(x=>x[0]),S.x))+`<p>${t} 보통 세포보다 ${r>=1.5?`<b>${big(r)}배</b> 커요.`:`<b>약 ${num(1/r)}분의 1</b>로 작아요.`}</p>`; },
       r:`새의 알 노른자도 세포 하나라서 아주 큰 세포로 꼽혀요. 신경 세포는 길어서 몸 끝까지 닿아요.`,
       hud:S=>{ const m=BIG[S.x][1], r=m/2e-5; return [["크기",sz(m),1],["보통 세포의",r>=1.5?big(r)+"배":"약 1/"+num(1/r),0]]; },
       scene:S=>{ const [nm,m]=BIG[S.x], r=m/2e-5, pad=part("pad","paper",0,0,{w:500,d:150,h:6,m:"white"});
         if(r<1.5){ const a=dc("ref",-110,0,62,6,10,"acc"), b=dc("it",110,0,Math.max(3,62*r),6,10,"sun"); return {B:[pad,a,b],L:[above(a,"보통 세포 20 µm",{tone:"mute"}),above(b,`${nm} ${sz(m)}`,{tone:"sun"})]}; }
         const n=Math.min(12,Math.round(r)), B=seq(n,i=>dc("ref"+i,-190+i*34,0,14,6,10,i?"acc":"sun")); return {B:[pad,...B],L:[T("cnt",-190+(n-1)*17,0,16,r>12?`보통 세포 ${big(r)}개 길이`:`보통 세포 ${n}개 길이`,{dy:-40,tone:"sun"})],V:[[-250,-75,0],[250,75,30]]}; }},
      {n:"한 줄로",k:"직접 해보기",h:"세포를 한 줄로 세우면?",legend:SIM+" 세포 하나를 20 µm로 보았어요. 막대는 줄여 그렸어요.",
       b:`<p>세포 하나의 지름을 20 µm라고 하고 한 줄로 세워 봐요. 작은 세포도 수가 많아지면 놀라운 길이가 돼요.</p>`,
       c:S=>{ const N=NS[S.n], m=N*2e-5; return ctl(range("세포 수","n",S.n,0,6,1,big(N)+"개","100개","약 37조 개"))+`<p>${big(N)}개 × 20 µm = <b>${sz(m)}</b>. ${talk(m)}</p>`; },
       r:`이 세포마다 같은 설계도(DNA)가 한 벌씩 들어 있어요. 그 길이는 2장에서 재 봐요.`,
       hud:S=>[["세포 수",big(NS[S.n])+"개",0],["늘어선 길이",sz(NS[S.n]*2e-5),1]],
       scene:S=>{ const m=NS[S.n]*2e-5, B=[part("bar","sel",-260,0,{w:60,d:60,h:lh(m),m:"sun",grow:1}),...LM.map(([,v],i)=>part("bar","lm"+i,-130+i*130,0,{w:60,d:60,h:lh(v),m:"steel",grow:1}))];
         return {B,L:[above(B[0],`세포 줄 ${sz(m)}`,{tone:"sun"}),...LM.map(([t],i)=>(i%2?above:under)(B[i+1],t,{tone:"mute"}))]}; }}
    ]});
  })();

  /* ═════════ 2. 세포의 울타리 ═════════ */
  const membrane=(()=>{
    const BAD="var(--bad)", ARR=["머리는 물 쪽, 꼬리는 안쪽","머리가 안쪽, 꼬리가 물 쪽","한 겹만 놓기"];
    const arrOpt=a=>a===0?{}:a===1?{flipT:1,flipB:0,tcT:BAD,tcB:BAD}:{bot:0,tcT:BAD}, exposed=a=>a===0?0:a===1?24:12;
    const NO=16, NI=10, RO=98, RI=64, sc=(()=>{ const r=rng(21); return seq(NO+NI,()=>[(r()-.5)*380,(r()-.5)*200,r()*360]); })();
    const ring=i=>{ const o=i<NO, n=o?NO:NI, k=o?i:i-NO, t=k/n*2*Math.PI+(o?0:.3), R=o?RO:RI; return [R*Math.cos(t),R*Math.sin(t),t*180/Math.PI+(o?0:180)]; };
    const MOL=[["산소","O₂",8,2,"작고 전기를 띠지 않아서 기름 사이를 쉽게 지나요."],["이산화탄소","CO₂",10,2,"작고 전기를 띠지 않아서 기름 사이를 쉽게 지나요."],["물","H₂O",8,1,"작지만 전기가 한쪽으로 치우쳐서 아주 조금씩 지나요."],["포도당","포도당",16,0,"크고 전기가 치우쳐 있어서 못 지나요."],["나트륨 이온","Na⁺",9,0,"전기를 띠어서 기름 속에 못 들어가요."],["단백질","단백질",26,0,"너무 커서 못 지나요."]];
    const RES=["못 지나요","조금씩 지나요","잘 지나요"], RT=["bad","sun","ok"];
    const DOOR=[["통로","이온이 지나는 좁은 길이에요. ATP 없이 많은 쪽에서 적은 쪽으로 빠르게 흘러요."],["운반체","짝이 붙으면 모양이 바뀌며 하나씩 넘겨줘요. ATP 없이 많은 쪽에서 적은 쪽으로 가요."],["펌프","ATP를 써서 적은 쪽에서 많은 쪽으로도 보내요."]];
    const XP=[-165,-111,-57,57,111,165], slots=seq(12,i=>[-125+(i%6)*50,i<6?-38:38]);
    const side=()=>[T("so",-255,0,146,"세포 밖",{dy:0,tone:"mute"}),T("si",-255,0,-30,"세포 안",{dy:0,tone:"mute"})];
    const lvl=v=>40+v*45, KO=3;
    const CS=[0,.2,.45,.9,1.8,3,5], vol=c=>c?.4+.6*(.9/c):9, burst=c=>vol(c)>1.6, cst=c=>c<.45?0:c<.8?1:c<=1?2:3;
    const SALT=seq(20,k=>{ const a=k*2.4, r=95+(k%4)*16; return [r*Math.cos(a),r*.62*Math.sin(a)]; });
    return lesson({id:"membrane",title:"세포의 울타리",sub:"기름 두 겹으로 된 얇은 막이 무엇은 들이고 무엇은 막는지 봐요.",key:"세포막 인지질 이중층 선택적 투과 삼투 확산 통로 운반체 펌프",
      init:()=>({step:0,arr:0,t:0,mol:0,door:0,atp:1,sL:3,vL:1,vR:1,c:3}),
      changed:(S,k)=>{ if(k==="sL") S.vL=S.vR=1; },
      acts:{flow:S=>{ const d=KO/S.vR-S.sL/S.vL, dv=d*.03; if(Math.abs(d)<.03||(dv>0&&S.vL<=.16)||(dv<0&&S.vR<=.16)) return false; S.vL-=dv; S.vR+=dv; }, again:S=>{ S.vL=S.vR=1; }},
      goals:[["기름 두 겹으로 된 막",0],["인지질 머리와 꼬리",1],["스스로 주머니가 돼요",2],["작은 것만 지나가요",3],["문 노릇 하는 단백질",4],["농도 차이로 스며들기",5],["물이 들어가면 터져요",6]],
      steps:[
      {n:"기름 두 겹",k:"개념",h:"세포막은 얇은 기름층이에요",legend:"인지질은 크게 키워 그렸어요. 막 두께는 실제로 약 8 nm예요.",
       b:`<p>세포를 감싼 <b>세포막</b>을 아주 크게 확대하면 기름 성분의 분자가 두 줄로 늘어서 있어요. 이 분자를 <b>인지질</b>이라고 해요.</p><p>두께는 약 8 nm로, 종이 한 장의 1만분의 1쯤이에요.</p>`,
       r:`막 두께는 종류에 따라 약 7~10 nm예요. 물은 이 얇은 기름층을 쉽게 통과하지 못해요.`,
       hud:()=>[["막 두께","약 8 nm",1],["종이 한 장의","약 1만분의 1",0]],
       scene:()=>({B:[...bil(XS6),...water()],L:[T("lo",0,0,146,"세포 밖 (물)",{tone:"mute"}),T("li",0,0,-34,"세포 안 (물)",{dy:30,tone:"mute"}),T("th",230,0,54,"두께 약 8 nm",{dy:0,tone:"sun"})],W:[{p:[[205,0,0],[205,0,108]],tone:"solid",arrow:1}],V:[[-240,-90,0],[250,90,150]]})},
      {n:"머리와 꼬리",k:"직접 해보기",h:"꼬리가 물에 닿으면 안 돼요",legend:"인지질은 크게 키워 그렸어요. 꼬리가 물에 닿으면 붉게 보여요.",
       b:`<p><b>인지질</b>은 동그란 머리와 두 갈래 꼬리가 있어요. 머리는 물과 친하고, 꼬리는 물을 싫어해요.</p><p>꼬리가 물에 닿지 않게 놓아 보세요.</p>`,
       c:S=>ctl(picks("어떻게 놓을까요?","arr",ARR,S.arr))+`<p>${["머리는 물 쪽, 꼬리는 안쪽에 숨었어요. 물에 닿는 꼬리가 없어서 <b>안정해요</b>.","물을 싫어하는 꼬리가 물에 그대로 닿아요. 이렇게는 <b>안정하지 않아요</b>.","한 겹이면 아래쪽 꼬리가 물에 닿아요. 꼬리끼리 마주 보는 <b>두 겹</b>이어야 해요."][S.arr]}</p>`,
       r:`꼬리는 기름과 같은 지방산 사슬이에요. 기름이 물과 섞이지 않는 것과 같은 까닭이에요.`,
       hud:S=>[["꼬리가 물에 닿은 수",exposed(S.arr)+"개",exposed(S.arr)?1:0],["모양",S.arr?"불안정해요":"안정해요",0]],
       scene:S=>{ const demo=lipid("demo",-255,0,0,{w:40,d:40,h:92}); return {B:[...bil(XS6,arrOpt(S.arr)),demo,...water()],L:[T("lo",60,0,146,"세포 밖 (물)",{tone:"mute"}),T("li",60,0,-34,"세포 안 (물)",{dy:30,tone:"mute"}),above(demo,"머리: 물 좋아요",{tone:"sun"}),under(demo,"꼬리: 물 싫어요",{tone:"mute"})],V:[[-290,-60,0],[250,90,150]]}; }},
      {n:"스스로 모여요",k:"직접 해보기",h:"물에 풀면 속 빈 주머니가 돼요",legend:"인지질을 위에서 내려다본 그림이에요. 개수와 크기는 줄여 그렸어요.",
       b:`<p>인지질을 물에 풀면 어떻게 될까요? 꼬리는 물을 피해 서로 모이고, 머리는 물 쪽을 봐요.</p><p>그러면 <b>속이 빈 주머니</b>가 만들어지기 쉬워요.</p>`,
       c:S=>{ const e=Math.round((NO+NI)*(1-S.t/4)); return ctl(range("지난 시간","t",S.t,0,4,1,["섞은 직후","조금 뒤","더 뒤","거의 다","다 모였어요"][S.t],"섞은 직후","다 모임"))+`<p>${S.t<4?`물에 닿는 꼬리가 ${e}개 남았어요. 꼬리는 모이고 머리는 물 쪽을 봐요.`:"꼬리가 모두 안쪽에 숨은 <b>동그란 주머니</b>가 됐어요. 세포막이 주머니인 까닭이에요."}</p>`; },
       r:`이런 인지질 주머니를 리포솜이라고 해요. 약을 담아 나르는 연구에도 쓰여요.`,
       hud:S=>[["물에 닿는 꼬리",Math.round((NO+NI)*(1-S.t/4))+"개",1],["모양",S.t<4?"흩어짐":"주머니",0]],
       scene:S=>{ const p=S.t/4, e=Math.round((NO+NI)*(1-p)), B=[part("pad","water",0,0,{w:440,d:300,h:6,m:"teal"})];
         seq(NO+NI,i=>{ const [sx,sy,sa]=sc[i], [rx,ry,ra]=ring(i), dl=((ra-sa+540)%360)-180; B.push(lipid("q"+i,sx+(rx-sx)*p,sy+(ry-sy)*p,6,{w:34,d:34,h:6,deg:Math.round(sa+dl*p),tc:i<e?BAD:undefined})); });
         return {B,L:[T("wa",-170,-115,6,"물",{dy:-4,tone:"mute"}),...(S.t===4?[T("in",0,0,6,"안쪽 물",{dy:-8,tone:"mute"})]:[])],V:[[-230,-150,0],[230,150,20]]}; }},
      {n:"지나는 것",k:"직접 해보기",h:"작은 것은 지나가고 큰 것은 못 지나가요",legend:"분자 크기는 줄여 그렸어요. 오른쪽 상자를 눌러도 골라져요.",
       b:`<p>기름층은 <b>작고 전기를 띠지 않은</b> 분자는 통과시키고, 크거나 전기를 띤 것은 막아요. 분자를 하나 골라 막 앞에 보내 봐요.</p>`,
       c:S=>ctl(picks("분자 고르기","mol",MOL.map(m=>m[0]),S.mol))+`<p>${MOL[S.mol][4]}</p>`,
       r:`산소와 이산화탄소는 이 길로 숨 쉴 때 세포를 드나들어요. 물은 물 통로 단백질로도 지나가요.`,
       hud:S=>[["고른 분자",MOL[S.mol][0],1],["막을 지나는 정도",RES[MOL[S.mol][3]],0]],
       scene:S=>{ const [nm,fc,r,lv]=MOL[S.mol], zp=[140,54,-26][lv], shelf=MOL.map((m,i)=>bx("mol"+i,250,(i-2.5)*62,74,50,0,28,S.mol===i?"sun":"",{top:m[1],ts:18,hit:["mol",i]}));
         return {B:[...bil(XS6),...water(),dc("mv",0,0,r,zp,r*1.4,lv===2?"acc":lv===1?"sun":"bad"),...shelf],L:[...side(),T("res",-255,0,60,`${nm}: ${RES[lv]}`,{dy:0,tone:RT[lv]}),above(shelf[0],"눌러서 골라요",{tone:"mute",dy:-52})],W:[{p:lv===2?[[0,0,150],[0,0,-30]]:lv===1?[[0,0,150],[0,0,64]]:[[0,0,150],[0,0,116]],tone:lv?lv===2?"acc":"sun":"bad",arrow:lv>0}],V:[[-290,-60,0],[300,200,150]]}; }},
      {n:"문 단백질",k:"직접 해보기",h:"드나들게 돕는 단백질이 있어요",legend:"알갱이 수는 줄여 그렸어요. 단백질은 단순한 모양으로 그렸어요.",
       b:`<p>막에는 <b>문 노릇 하는 단백질</b>이 박혀 있어요. 문마다 방식이 달라요. 종류를 바꿔 가며 알갱이의 움직임을 봐요.</p>`,
       c:S=>ctl(picks("문의 종류","door",DOOR.map(x=>x[0]),S.door)+GAP+picks("에너지(ATP)","atp",["없음","있음"],S.atp))+`<p>${S.door<2?DOOR[S.door][1]:S.atp?"ATP를 써서 안쪽의 알갱이를 많은 바깥쪽으로 밀어 올렸어요.":"ATP가 없어서 펌프가 멈췄어요. 퍼지는 방향과 반대라서 힘이 필요해요."}</p>`,
       r:`펌프는 ATP를 많이 쓰는 일꾼이에요. 신경 세포는 특히 큰 몫을 써요.`,
       hud:S=>{ const o=S.door<2?5:S.atp?9:8; return [["밖 : 안",`${o} : ${10-o}`,1],["ATP",S.door===2&&S.atp?"1개 써요":"안 써요",0]]; },
       scene:S=>{ const t=S.door, o=t<2?5:S.atp?9:8, i=10-o, g=[24,10,10][t], B=[...bil(XP),...water(),bx("pl",-(g/2+16),0,32,76,0,112,"dark"),bx("pr",g/2+16,0,32,76,0,112,"dark")];
         slots.slice(0,o).forEach((s,k)=>B.push(dc("do"+k,s[0],s[1],7,125,7,"acc thin"))); slots.slice(0,i).forEach((s,k)=>B.push(dc("di"+k,s[0],s[1],7,-28,7,"acc thin")));
         if(t===1) B.push(dc("ball",0,0,8,50,8,"sun")); if(t===2) B.push(dc("atp",0,0,12,-26,10,S.atp?"sun":"ghost"));
         const W=t<2?[{p:[[0,0,150],[0,0,-30]],tone:"acc",arrow:1,flow:go2(1.6,"green",3)}]:S.atp?[{p:[[0,0,-30],[0,0,150]],tone:"sun",arrow:1,flow:go2(1.6,"sun",3)}]:[{p:[[0,0,-30],[0,0,60]],tone:"cut"}];
         return {B,L:[...side(),T("dn",-255,0,60,DOOR[t][0]+" 단백질",{dy:0,tone:"sun"}),...(t===2?[T("at",0,0,-26,S.atp?"ATP":"ATP 없음",{dy:34,tone:S.atp?"sun":"bad"})]:[])],W,V:[[-290,-60,0],[250,90,150]]}; }},
      {n:"삼투",k:"직접 해보기",h:"물은 진한 쪽으로 움직여요",legend:SIM+" 막은 물만 지나간다고 보았어요.",
       b:`<p>막이 <b>물만</b> 지나가게 한다고 해 봐요. 왼쪽 알갱이 수를 바꾸고 물을 움직여 봐요.</p>`,
       c:S=>{ const d=KO/S.vR-S.sL/S.vL; return ctl(range("왼쪽 알갱이","sL",S.sL,0,6,1,S.sL+"개","0개","6개")+GAP+playBtn("flow","물 움직이기",100)+act("again","처음으로",1))+`<p>${Math.abs(d)<.03?(S.vL===1&&S.vR===1?"양쪽 농도가 같아서 물이 가만히 있어요.":"양쪽 농도가 같아졌어요. 물이 더는 안 가요."):(S.vL<=.16||S.vR<=.16)?"한쪽 물이 거의 다 넘어갔어요. 실제로는 높이 차가 누르는 힘이 생겨 멈춰요.":`물은 알갱이가 더 많은 <b>진한 쪽</b>으로 가요. 지금은 ${d>0?"오른쪽":"왼쪽"}이 더 진해요.`}</p>`; },
       r:`물이 진한 쪽으로 가는 일을 삼투라고 해요. 높이 차가 누르는 힘은 뺐어요.`,
       hud:S=>{ const d=KO/S.vR-S.sL/S.vL; return [["물이 가는 쪽",Math.abs(d)<.03?"멈췄어요":d>0?"왼쪽 → 오른쪽":"오른쪽 → 왼쪽",1],["물 높이 왼 : 오",`${Math.round(S.vL*100)} : ${Math.round(S.vR*100)}`,0]]; },
       scene:S=>{ const d=KO/S.vR-S.sL/S.vL, B=[bx("tl",-77,0,146,120,0,150,"ghost"),bx("tr",77,0,146,120,0,150,"ghost"),bx("mem",0,0,8,124,0,150,"dark thin"),bx("wl",-77,0,136,110,0,lvl(S.vL),"acc"),bx("wr",77,0,136,110,0,lvl(S.vR),"acc")], pos=[[-40,-25],[0,-25],[40,-25],[-40,25],[0,25],[40,25]];
         seq(S.sL,i=>B.push(dc("sl"+i,-77+pos[i][0],pos[i][1],8,lvl(S.vL),6,"sun"))); seq(KO,i=>B.push(dc("sr"+i,77+pos[i][0],pos[i][1],8,lvl(S.vR),6,"sun")));
         const W=Math.abs(d)<.03?[]:[{p:d>0?[[-40,0,172],[40,0,172]]:[[40,0,172],[-40,0,172]],tone:"acc",over:1,arrow:1,flow:go2(1.4,"acc",3)}];
         return {B,W,L:[under(B[0],`알갱이 ${S.sL}개`,{tone:"mute"}),under(B[1],`알갱이 ${KO}개`,{tone:"mute"})],V:[[-170,-70,0],[170,70,190]]}; }},
      {n:"터지고 쪼그라듦",k:"직접 해보기",h:"소금물에 적혈구를 넣으면?",legend:EX+" 크기는 줄여 그렸어요.",
       b:`<p>적혈구를 소금물에 넣으면 어떻게 될까요? 물은 막을 지나 <b>농도가 진한 쪽</b>으로 가요. 바깥 소금물 농도를 바꿔 봐요.</p>`,
       c:S=>ctl(range("바깥 소금물","c",S.c,0,6,1,S.c===0?"0% (맹물)":S.c===3?"0.9% (몸속과 같음)":CS[S.c]+"%","맹물","5%"))+`<p>${["맹물에서는 물이 마구 들어와 적혈구가 <b>터져요</b>.","물이 많이 들어와 <b>터져요</b>.","터지기 직전까지 <b>부풀어요</b>.","몸속과 같은 농도라서 <b>그대로예요</b>.","물이 빠져나가 <b>쪼그라들어요</b>.","물이 많이 빠져 크게 <b>쪼그라들어요</b>.","물이 아주 많이 빠져 <b>많이 쪼그라들어요</b>."][S.c]}</p>`,
       r:`식물 세포는 세포벽이 있어서 물이 들어와도 터지지 않고 빵빵해져요. 소금에 절인 배추가 숨이 죽는 것도 같은 까닭이에요.`,
       hud:S=>{ const c=CS[S.c], v=vol(c); return [["바깥 소금물",c+"%",0],["적혈구 부피",burst(c)?"터져요":Math.round(v*100)+"%",1]]; },
       scene:S=>{ const c=CS[S.c], v=vol(c), bs=burst(c), R=46*Math.cbrt(Math.min(v,1.6)), B=[part("pad","water",0,0,{w:460,d:250,h:6,m:"teal"})], cx=-60;
         if(bs) seq(6,i=>B.push(dc("sh"+i,cx+Math.cos(i*1.05)*(70+i*6),Math.sin(i*1.05)*(45+i*4),13,6,8,"bad thin"))); else B.push(dc("cell",cx,0,R,6,16,"bad"),dc("dim",cx,0,R*.45,22,3,"dark thin"));
         seq(Math.min(20,Math.round(c*4)),k=>B.push(dc("na"+k,cx+SALT[k][0],SALT[k][1],6,6,6,"sun")));
         const W=bs||Math.abs(v-1)<.05?[]:seq(4,k=>{ const a=k*Math.PI/2+.8, r0=R+52, r1=R+10, p=[[cx+r0*Math.cos(a),r0*Math.sin(a)*.62,10],[cx+r1*Math.cos(a),r1*Math.sin(a)*.62,10]]; return {p:v>1?p:p.reverse(),tone:"acc",over:1,arrow:1}; });
         const bar=part("bar","vol",190,0,{w:60,d:60,h:Math.min(v,2.2)*50,m:bs?"bad":"acc",grow:1});
         return {B:[...B,bar],W,L:[T("st",cx,0,24,bs?"터졌어요":["부풀어요","부풀어요","그대로예요","쪼그라들어요"][cst(c)],{dy:-30,tone:bs?"bad":"sun"}),above(bar,bs?"터짐":`부피 ${Math.round(v*100)}%`,{tone:"sun"})],V:[[-240,-125,0],[240,125,60]]}; }}
    ]});
  })();

  /* ═════════ 3. 일을 빠르게 하는 일꾼 ═════════ */
  const enzyme=(()=>{
    const RT=2.577, boost=dE=>Math.exp(dE/RT), EA=75;
    // 효소: 위쪽(-y)에 홈이 있는 판. kind 0 네모, 1 세모, 2 둥근 홈
    const notch=(cx,y0,k)=>k===0?[[cx-20,y0],[cx-20,y0+34],[cx+20,y0+34],[cx+20,y0]]:k===1?[[cx-26,y0],[cx,y0+38],[cx+26,y0]]:seq(9,i=>{ const t=Math.PI-i*Math.PI/8; return [cx+22*Math.cos(t),y0+22*Math.sin(t)]; });
    const body=(id,cx,cy,k,tone,w=140,h=100,z=0)=>slab(id,[[cx-w/2,cy-h/2],...notch(cx,cy-h/2,k),[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]],z,30,tone);
    const plug=(id,cx,y0,k,tone,dy=0,sc=.88,z=0)=>slab(id,notch(cx,y0,k).map(([x,y])=>[cx+(x-cx)*sc,y0+dy+(y-y0)*sc]),z,26,tone);
    const base=x=>{ const u=(x+240)/480; return 44-20/(1+Math.exp(-12*(u-.5))); }, hill=(x,Ea)=>base(x)+Ea*1.2*Math.exp(-((x/80)**2));
    const ST=["따로 있어요","다가가요","붙었어요","쪼개져요","떨어져요"], MSG=["재료(기질)와 효소가 따로 있어요.","재료가 효소의 홈 쪽으로 다가가요.","재료가 홈에 꼭 맞게 붙었어요. 이 덩어리를 효소-기질 복합체라고 해요.","효소가 재료를 두 조각으로 쪼갰어요.","산물이 떨어져 나가요. 효소는 그대로 남아 다시 일해요."];
    const EN=["아밀레이스","락테이스","프로테이스"], SB=["녹말","젖당","단백질"], SHAPE=["네모","세모","동그라미"];
    const E4=[["침 효소",37,6.8],["위 효소",37,2],["온천 효소",70,7]];
    const tact=(t,o)=>t<=o?2**((t-o)/10):Math.exp(-(((t-o)/6)**2)), pact=(p,o)=>Math.exp(-(((p-o)/1.3)**2));
    const LV=[0,2,5,10,20,40,70,100], KM=10, vm=(s,n)=>n*10*s/(KM+s);
    const INH=["없음","홈 차지","다른 자리"], vi=(s,iv)=>iv===1?10*s/(KM*4+s):iv===2?2.5*s/(KM+s):10*s/(KM+s);
    const PL=[["입","아밀레이스","녹말","엿당",7,"밥을 오래 씹으면 단맛이 나요. 침 속 아밀레이스가 녹말을 쪼개서 생기는 맛이에요."],["위","펩신","단백질","짧은 조각",2,"위에는 아주 신(산성) 위액이 있어요. 펩신은 이런 곳에서 단백질을 쪼개요."],["소장","락테이스","젖당","포도당+갈락토스",6,"우유의 젖당은 락테이스가 쪼개야 몸이 쓸 수 있어요."],["세탁기","프로테이스","단백질 얼룩","작은 조각",9,"세제에 든 효소가 피나 우유 같은 단백질 얼룩을 쪼개요. 찬물에서도 일하는 효소를 골라 넣어요."]];
    return lesson({id:"enzyme",title:"일을 빠르게 하는 일꾼",sub:"효소는 몸속 반응이 느리지 않게 도와주는 단백질이에요.",key:"효소 활성화 에너지 기질 활성 부위 온도 pH 포화 억제제 소화",
      init:()=>({step:0,d:25,st:0,ek:0,sk:0,en:0,gv:0,xv:37,k:3,n:2,iv:0,pl:0}),
      changed:(S,k)=>{ if(k==="gv") S.xv=S.gv?7:37; },
      goals:[["반응이 느린 까닭",0],["효소는 열쇠 모양",1],["맞는 짝만 일해요",2],["온도와 pH",3],["재료가 많아질수록",4],["일을 방해하는 분자",5],["몸과 생활 속 효소",6]],
      steps:[
      {n:"언덕 넘기",k:"직접 해보기",h:"반응은 언덕을 넘어야 해요",legend:EX+" 체온 37 °C로 계산했어요.",
       b:`<p>반응하려면 알갱이가 에너지 <b>언덕</b>을 넘어야 해요. 이 높이가 <b>활성화 에너지</b>예요. 언덕이 높으면 넘는 알갱이가 아주 적어요.</p><p>효소는 이 언덕을 낮춰 줘요.</p>`,
       c:S=>ctl(range("효소가 낮춰 주는 높이","d",S.d,0,40,5,S.d+" kJ/mol","0","40"))+`<p>언덕이 ${S.d} kJ/mol 낮아지면 넘는 알갱이가 <b>${big(boost(S.d))}배</b>로 늘어요. 약 6 kJ/mol 낮아질 때마다 10배예요.</p>`,
       r:`언덕 높이는 설명용 예시예요. 효소는 반응의 방향이 아니라 속도를 바꿔요.`,
       hud:S=>[["언덕 높이",EA-S.d+" kJ/mol",0],["반응 속도",big(boost(S.d))+"배",1]],
       scene:S=>{ const xs=seq(13,i=>-240+i*40), B=xs.map((x,i)=>part("bar","h"+i,x,0,{w:36,d:60,h:hill(x,EA-S.d),m:"acc"})), ball=dc("ball",-240,0,13,hill(-240,0),16,"sun");
         return {B:[...B,ball],W:[{p:xs.map(x=>[x,52,hill(x,EA)+2]),tone:"bad",over:1}],L:[T("lo",200,52,hill(200,EA)+2,"효소 없을 때의 언덕",{dy:-22,tone:"mute"}),above(B[6],`지금 언덕 ${EA-S.d} kJ/mol`,{tone:"sun",dy:-60}),under(B[0],"재료"),under(B[12],"산물")],V:[[-260,-40,0],[260,60,200]]}; }},
      {n:"열쇠 모양",k:"직접 해보기",h:"효소에는 재료가 맞는 홈이 있어요",legend:"효소는 단순한 판 모양으로 그렸어요. 크기는 줄여 그렸어요.",
       b:`<p>효소는 <b>단백질</b>이에요. 모양에 재료가 꼭 맞는 <b>홈</b>이 있어요. 열쇠와 자물쇠처럼 맞는 재료만 붙어요.</p>`,
       c:S=>ctl(range("진행","st",S.st,0,4,1,ST[S.st],"처음","끝"))+`<p>${MSG[S.st]}</p>`,
       r:`실제로는 재료가 붙을 때 효소 모양이 조금 바뀌며 더 꼭 맞아요. 이것을 유도 맞춤이라고 해요.`,
       hud:S=>[["단계",ST[S.st],1],["효소",S.st===4?"그대로 남아요":"일하는 중",0]],
       scene:S=>{ const s=S.st, p=[[0,-170],[0,-110],[0,14],[0,14],[0,-130]][s], gap=s===3?13:s===4?40:10, ay=p[1], enz=body("enz",0,50,0,"dark"), A=bx("A",p[0]-gap,ay,18,30,0,26,"acc"), Bp=bx("B",p[0]+gap,ay,18,30,0,26,"sun");
         return {B:[enz,A,Bp],L:[under(enz,"효소(그대로)",{tone:"mute"}),above(Bp,s===4?"산물 둘":s===3?"쪼개져요":"재료",{tone:"sun"})],V:[[-90,-190,0],[90,110,50]]}; }},
      {n:"맞는 짝",k:"직접 해보기",h:"홈이 맞는 재료만 붙어요",legend:"효소와 재료는 단순한 모양으로 그렸어요. 크기는 줄여 그렸어요.",
       b:`<p>효소를 고르고 재료를 놓아 봐요. 홈 모양이 맞으면 붙고, 다르면 붙지 못해요.</p>`,
       c:S=>ctl(picks("효소","ek",EN,S.ek)+GAP+picks("재료","sk",SB,S.sk))+`<p>${S.ek===S.sk?`홈 모양이 딱 맞아요. <b>${EN[S.ek]}</b>는 <b>${SB[S.sk]}</b>을 쪼개요.`:`홈 모양이 달라서 붙지 못해요. ${EN[S.ek]}는 ${SB[S.ek]}만 쪼개요.`}</p>`,
       r:`젖당을 잘 못 쪼개는 사람은 우유를 마시면 배가 불편할 수 있어요. 락테이스가 부족해서예요.`,
       hud:S=>[["효소",EN[S.ek],0],["재료",SB[S.sk],0],["결과",S.ek===S.sk?"붙어요":"안 붙어요",1]],
       scene:S=>{ const ok=S.ek===S.sk, enz=body("enz",0,60,S.ek,"dark"), sub=ok?plug("sub",0,10,S.sk,"sun",0,.9):plug("sub",0,10,S.sk,"bad",-100,.9);
         return {B:[enz,sub],W:[],L:[under(enz,`${EN[S.ek]} (홈: ${SHAPE[S.ek]})`,{tone:"mute"}),above(sub,`${SB[S.sk]} (${SHAPE[S.sk]})`,{tone:ok?"ok":"bad"})],V:[[-100,-130,0],[100,120,40]]}; }},
      {n:"온도와 pH",k:"직접 해보기",h:"효소마다 잘 일하는 조건이 달라요",legend:EX+" 막대는 가장 활발할 때를 100%로 본 값이에요.",
       b:`<p>효소마다 잘 일하는 <b>온도와 pH</b>가 달라요.</p>`,
       c:S=>{ const e=E4[S.en], g=S.gv, a=g?pact(S.xv,e[2]):tact(S.xv,e[1]); return ctl(picks("효소","en",E4.map(x=>x[0]),S.en)+GAP+picks("그래프","gv",["온도","pH"],S.gv)+(g?range("pH","xv",S.xv,0,14,.5,"pH "+S.xv,"0","14"):range("온도","xv",S.xv,0,90,5,S.xv+" °C","0 °C","90 °C")))+`<p>활동 <b>${pct(a)}</b>. ${a>.9?"알맞아요.":!g&&S.xv>e[1]?"너무 뜨거워요.":"조건이 안 맞아요."}</p>`; },
       r:`열에 풀린 효소는 익은 달걀처럼 안 돌아와요.`,
       hud:S=>{ const e=E4[S.en], g=S.gv; return [[g?"pH":"온도",g?String(S.xv):S.xv+" °C",0],["활동",pct(g?pact(S.xv,e[2]):tact(S.xv,e[1])),1]]; },
       scene:S=>{ const e=E4[S.en], g=S.gv, xs=g?seq(15,i=>i):seq(10,i=>i*10), f=x=>g?pact(x,e[2]):tact(x,e[1]), sel=xs.reduce((a,x,i)=>Math.abs(x-S.xv)<Math.abs(xs[a]-S.xv)?i:a,0), sp=g?28:44;
         const B=chart(xs.map(f),{sp,w:g?20:30,d:60,unit:150,id:"g",lag:0,tone:i=>i===sel?"sun":"acc"}); return {B,L:[above(B[sel],`${g?"pH "+xs[sel]:xs[sel]+" °C"} · ${pct(f(xs[sel]))}`,{tone:"sun"}),...(sel>(g?7:4)?[under(B[0],g?"pH 0":"0 °C",{tone:"mute"})]:[]),under(B[B.length-1],g?"pH 14":"90 °C",{tone:"mute"})]}; }},
      {n:"재료가 많으면",k:"직접 해보기",h:"일꾼이 모두 바빠지면 더 안 빨라져요",legend:"숫자는 예시예요. 일꾼 하나가 초당 10개를 처리한다고 보고 계산했어요.",
       b:`<p>재료가 많을수록 효소는 빨리 일하다가, 어느 순간부터 더 빨라지지 않아요. 일꾼이 모두 바빠지기 때문이에요. 이것을 <b>포화</b>라고 해요.</p>`,
       c:S=>{ const s=LV[S.k], f=s/(KM+s), v=vm(s,S.n); return ctl(range("재료 양","k",S.k,0,7,1,s+"개","0개","100개")+range("일꾼(효소) 수","n",S.n,1,4,1,S.n+"개","1개","4개"))+`<p>${f>.85?`거의 모두 바빠서 <b>한계(초당 ${S.n*10}개)</b>에 가까워요. 더 빨리 하려면 일꾼을 늘려요.`:`일꾼 일부가 놀고 있어요. 재료를 늘리면 빨라져요.`}</p>`; },
       r:`속도가 한계의 절반이 되는 재료 양을 Km이라고 불러요. 이 그림에서는 10개예요.`,
       hud:S=>{ const s=LV[S.k]; return [["재료 양",s+"개",0],["처리 속도",`초당 ${vm(s,S.n).toFixed(0)}개`,1],["한계",`초당 ${S.n*10}개`,0]]; },
       scene:S=>{ const s=LV[S.k], f=s/(KM+s), busy=Math.round(f*S.n), B=seq(S.n,i=>bx("w"+i,-250,(i-(S.n-1)/2)*80,70,56,0,44,i<busy?"sun":"dark")), dots=seq(Math.min(8,Math.round(s/12.5)),i=>dc("sd"+i,-185,(i-3.5)*20,6,0,8,"acc")), bars=chart(LV.map(l=>vm(l,S.n)),{x:-100,sp:46,w:36,d:50,unit:3.75,id:"s",lag:0,tone:i=>i===S.k?"sun":"acc"});
         return {B:[...B,...dots,...bars],L:[above(bars[S.k],`초당 ${vm(s,S.n).toFixed(0)}개`,{tone:"sun"}),above(B[0],`일꾼 ${S.n}명`,{tone:"mute"}),under(bars[0],"재료 0",{tone:"mute"}),under(bars[7],"재료 100",{tone:"mute"})],V:[[-290,-130,0],[240,130,160]]}; }},
      {n:"방해 분자",k:"직접 해보기",h:"일을 막는 분자도 있어요",legend:"숫자는 예시예요. 방해 분자의 양은 같게 보고 계산했어요.",
       b:`<p>효소의 일을 막는 분자가 있어요. <b>홈 차지</b>는 홈을 가로채고, <b>다른 자리</b>는 모양을 바꿔요.</p>`,
       c:S=>{ const s=LV[S.k], v=vi(s,S.iv), v0=vi(s,0); return ctl(picks("방해 분자","iv",INH,S.iv)+range("재료 양","k",S.k,0,7,1,s+"개","0개","100개"))+`<p>${S.iv===0?"방해가 없으면 재료가 늘수록 한계(10)에 가까워져요.":S.iv===1?`재료를 많이 넣으면 방해 분자를 밀어내요. 지금 <b>${v.toFixed(1)}</b> (없을 때 ${v0.toFixed(1)})`:`재료를 늘려도 한계가 <b>2.5</b>로 낮아요. 지금 ${v.toFixed(1)}`}</p>`; },
       r:`아스피린 같은 약은 아픔 신호를 만드는 효소를 막아서 작용해요.`,
       hud:S=>{ const s=LV[S.k]; return [["속도(초당)",vi(s,S.iv).toFixed(1),1],["방해가 없을 때",vi(s,0).toFixed(1),0]]; },
       scene:S=>{ const iv=S.iv, enz=body("enz",-230,40,0,iv===2?"":"dark",100,80), sub=plug("sub",-230,0,0,"sun",iv===1?-80:0,.85), inh=iv===1?plug("inh1",-230,0,0,"bad",0,.85):bx("inh2",-170,70,26,26,0,34,"bad"), ib=iv?[inh]:[];
         const bars=[]; LV.forEach((l,i)=>{ bars.push(part("bar","a"+i,-90+i*40,0,{w:15,d:40,h:Math.max(3,vi(l,0)*15),m:"steel",grow:1}),part("bar","b"+i,-73+i*40,0,{w:15,d:40,h:Math.max(3,vi(l,iv)*15),m:iv?"bad":"acc",grow:1})); });
         return {B:[enz,sub,...ib,...bars],L:[under(enz,iv===0?"방해 없음":iv===1?"홈을 막았어요":"모양이 바뀌어 못 해요",{tone:iv?"bad":"ok",dy:40}),above(bars[2*S.k+1],`${vi(LV[S.k],iv).toFixed(1)}`,{tone:"sun"}),under(bars[0],"재료 0",{tone:"mute"}),under(bars[15],"재료 100",{tone:"mute"})],V:[[-290,-70,0],[240,100,170]]}; }},
      {n:"몸과 생활",k:"직접 해보기",h:"소화와 빨래에도 효소가 일해요",legend:"조각은 단순한 상자로 그렸어요. 크기는 줄여 그렸어요.",
       b:`<p>효소는 몸 곳곳과 생활 속에서 일해요. 장소를 고르면 어떤 효소가 무엇을 쪼개는지 보여 줘요.</p>`,
       c:S=>ctl(picks("어디서 일할까요?","pl",PL.map(p=>p[0]),S.pl))+`<p>${PL[S.pl][5]}</p>`,
       r:`효소 이름은 대부분 ‘-에이스(-ase)’로 끝나요. 재료 이름에 붙이는 경우가 많아요.`,
       hud:S=>{ const p=PL[S.pl]; return [["효소",p[1],1],["쪼개는 것",p[2],0],["pH","약 "+p[4],0]]; },
       scene:S=>{ const p=PL[S.pl], pad=part("pad","pl",-215,0,{w:150,d:150,h:10}), chain=seq(4,i=>bx("c"+i,-50+i*40,-45,40,40,0,40,"acc")), outp=seq(4,i=>bx("o"+i,-50+i*66,70,40,40,0,40,i%2?"sun":"acc")), en=bx("en",70,10,110,50,0,40,"dark",{top:p[1],ts:p[1].length>4?16:19}), ph=part("bar","ph",260,0,{w:50,d:50,h:p[4]*10,m:p[4]<5?"bad":p[4]>8?"violet":"acc",grow:1});
         return {B:[pad,...chain,...outp,en,ph],W:[{p:[[70,-40,42],[70,-15,42]],tone:"acc",over:1,arrow:1}],L:[above(pad,p[0]+" 안",{tone:"mute"}),above(chain[0],p[2],{tone:"sun",dy:-30}),above(outp[0],p[3],{tone:"sun",dy:-30}),above(ph,"pH "+p[4],{tone:"sun"})],V:[[-290,-120,0],[290,140,100]]}; }}
    ]});
  })();

  /* ═════════ 4. 에너지 발전소 ═════════ */
  const mito=(()=>{
    const STG=[["쪼개기","세포질","포도당을 반으로 쪼개요. 산소는 필요 없고 ATP가 조금 나와요."],["태우기","미토콘드리아 안쪽 공간","남은 조각을 이산화탄소로 완전히 태워요. 이때 나온 힘을 전자 운반 분자에 모아 둬요."],["발전하기","미토콘드리아 안쪽 막","모아 둔 힘으로 작은 터빈(ATP 합성 효소)을 돌려 ATP를 많이 만들어요."]];
    const PER=[2,4,30], STG2=["쪼개기만","+ 태우기","+ 발전(전부)"], A0=3.1, area=n=>A0+1.2*n;
    const COND=[["산소 있음",30,"물과 이산화탄소"],["근육, 산소 없음",2,"젖산"],["효모, 산소 없음",2,"알코올과 이산화탄소"]], TG=[30,60,90];
    const CT=[["적혈구",0,"0개","성숙한 적혈구에는 미토콘드리아가 없어요. 산소를 나르는 일만 해요."],["정자",6,"약 50~75개","꼬리를 움직일 힘을 내려고 목 부분에 모여 있어요."],["간세포",16,"약 1,000~2,000개","몸의 화학 공장이라 에너지를 많이 써요."],["심장 근육 세포",28,"수천 개","쉬지 않고 뛰어서 세포 부피의 약 3분의 1이 미토콘드리아예요."]];
    const MPOS=seq(44,i=>{ const r=Math.sqrt((i+.5)/44)*165, a=i*2.4; return [r*Math.cos(a),r*Math.sin(a)*.92]; }).filter(([x,y])=>Math.hypot(x+105,y+75)>72).slice(0,28);
    const LAB=["오늘","닮은 점","옛날에","함께 살기"], MSG=["미토콘드리아에는 자기만의 DNA가 있어요. 고리 모양이고 아주 작아요.","세균과 닮은 점이 많아요. 고리 모양 DNA, 두 겹의 막, 스스로 나뉘는 방식이에요.","아주 오래전 큰 세포가 산소를 쓰는 작은 세균을 삼켰다고 여겨져요.","삼켜진 세균은 소화되지 않고 한 식구가 됐어요. 이 생각을 세포 내 공생설이라고 해요."];
    const stad=(id,cx,cy,len,wd,z,t,tone)=>slab(id,[...seq(13,i=>[cx+len/2-wd/2+wd/2*Math.cos(-Math.PI/2+i*Math.PI/12),cy+wd/2*Math.sin(-Math.PI/2+i*Math.PI/12)]),...seq(13,i=>[cx-len/2+wd/2+wd/2*Math.cos(Math.PI/2+i*Math.PI/12),cy+wd/2*Math.sin(Math.PI/2+i*Math.PI/12)])],z,t,tone);
    const ringP=(id,cx,cy,r,z,tone)=>slab(id,arc(cx,cy,r,5,0,2*Math.PI,20),z,5,tone);
    const hexG=(id,cx,cy,r,z,tone)=>prism(id,hexP(cx,cy,r),{axis:"z",z,t:12,tone});
    return lesson({id:"mito",title:"에너지 발전소",sub:"밥이 ATP라는 배터리로 바뀌는 곳, 미토콘드리아를 들여다봐요.",key:"미토콘드리아 ATP 크리스타 발효 젖산 세포 내 공생설 에너지",
      init:()=>({step:0,p:0,f:5,a:4,w:0,st:2,g:3,oc:0,tg:0,ct:2,ph:0}),
      acts:{use:S=>{ if(S.a>0){ S.a--; S.w++; } },charge:S=>{ if(S.a<6) S.a++; }},
      goals:[["밥이 ATP가 되는 세 칸",0],["미토콘드리아의 주름",1],["ATP 충전과 방전",2],["포도당 하나의 ATP",3],["산소가 없으면",4],["세포마다 다른 개수",5],["자기 DNA를 가진 까닭",6]],
      steps:[
      {n:"밥이 ATP로",k:"직접 해보기",h:"밥의 힘이 세 칸을 지나요",legend:"그림 속 크기와 개수는 줄여 그렸어요.",
       b:`<p>밥(포도당)은 한 번에 ATP가 되지 않아요. <b>세 칸</b>의 공장을 차례로 지나요. 단계를 골라 어디서 무슨 일이 일어나는지 봐요.</p>`,
       c:S=>ctl(picks("어느 단계?","p",STG.map(s=>s[0]),S.p))+`<p><b>${STG[S.p][1]}</b>에서 일어나요. ${STG[S.p][2]}</p>`,
       r:`세 번째 칸에서 쓰는 산소는 우리가 들이마신 산소예요. 마지막에 물이 만들어져요.`,
       hud:S=>[["하는 일",STG[S.p][0],0],["일어나는 곳",STG[S.p][1],1]],
       scene:S=>{ const p=S.p, B=[part("cell1Sac","cell",0,0,{w:360,d:360,h:10}),part("cell1Mito","mt",50,15,{w:210,d:100,h:40,fold:5,z:10})];
         if(p===0) B.push(hexG("g0",-120,-40,20,10,"acc"),dc("a0",-130,25,9,10,8,"sun"),dc("a1",-100,30,9,10,8,"sun")); else B.push(dc("py0",-5,5,10,50,8,"acc"),dc("py1",-5,25,10,50,8,"acc"));
         if(p===1) seq(4,i=>B.push(dc("cr"+i,40+i*30,15,7,50,6,"acc thin"))); if(p===2) seq(10,i=>B.push(dc("at"+i,50+Math.cos(i*.63)*88,15+Math.sin(i*.63)*34,6,50,6,"sun")));
         const at=[[-120,-40,24],[60,15,56],[60,15,56]][p]; return {B,L:[T("lc",at[0],at[1],at[2],STG[p][0]+" · "+STG[p][1],{tone:"sun"})],V:[[-190,-190,0],[190,190,60]]}; }},
      {n:"주름",k:"직접 해보기",h:"접으면 막이 넓어져요",legend:EX+" 넓이는 설명용 모형 값이에요.",
       b:`<p>미토콘드리아의 안쪽 막은 구불구불 접혀 있어요. 이 주름을 <b>크리스타</b>라고 해요. 접으면 좁은 곳에 넓은 막을 넣을 수 있어요.</p>`,
       c:S=>ctl(range("주름 수","f",S.f,0,8,1,S.f+"개","0개","8개"))+`<p>안쪽 막 넓이는 <b>${area(S.f).toFixed(1)} µm²</b>로 주름이 없을 때의 <b>${(area(S.f)/A0).toFixed(1)}배</b>예요. ATP를 만드는 단백질이 붙을 자리가 그만큼 늘어요.</p>`,
       r:`허파꽈리와 작은창자의 융털도 접고 돌출시켜 넓이를 늘려요. 같은 방법이에요.`,
       hud:S=>[["안쪽 막 넓이",area(S.f).toFixed(1)+" µm²",1],["주름 없을 때의",(area(S.f)/A0).toFixed(1)+"배",0]],
       scene:S=>{ const mt=part("cell1Mito","mt",-60,0,{w:300,d:140,h:60,fold:S.f}), a=part("bar","b0",170,0,{w:50,d:50,h:A0*12,m:"steel",grow:1}), b=part("bar","b1",250,0,{w:50,d:50,h:area(S.f)*12,m:"sun",grow:1});
         return {B:[mt,a,b],L:[above(mt,`주름 ${S.f}개`,{tone:"mute"}),under(a,"주름 없을 때"),above(b,area(S.f).toFixed(1)+" µm²",{tone:"sun"})],V:[[-230,-80,0],[290,80,60]]}; }},
      {n:"충전과 방전",k:"직접 해보기",h:"ATP는 쓰고 다시 충전해요",legend:"ATP 6개만 그렸어요. 크기는 줄여 그렸어요.",
       b:`<p><b>ATP</b>는 인산 3개가 달린 충전된 배터리예요. 끝의 인산 하나를 떼면 힘이 나오고, ATP는 <b>ADP</b>가 돼요.</p><p>ADP는 밥의 힘으로 다시 충전해요.</p>`,
       c:S=>ctl(act("use","ATP 쓰기")+act("charge","밥으로 충전하기",1))+`<p>${S.a===0?"ATP가 모두 ADP가 됐어요. 충전해야 다시 일할 수 있어요.":S.a===6?"모두 충전됐어요. 더 충전할 곳이 없어요.":"끝의 인산(P)을 떼어 내며 힘을 내요. 남은 ADP는 다시 충전해요."}</p>`,
       r:`ATP는 많이 쌓아 두지 못해요. 쓰는 즉시 다시 충전하며 계속 돌려 써요.`,
       hud:S=>[["충전된 ATP",S.a+" / 6",1],["한 일",S.w+"번",0]],
       scene:S=>{ const B=[]; seq(6,i=>{ const x=-200+(i%3)*130, y=-55+Math.floor(i/3)*110, on=i<S.a; B.push(bx("ad"+i,x,y,60,40,0,24,"acc")); seq(on?3:2,k=>B.push(dc(`ph${i}_${k}`,x-20+k*20,y,8,24,8,"sun"))); if(!on) B.push(dc(`pf${i}`,x,y+42,8,0,8,"dark thin")); });
         const bar=part("bar","work",230,0,{w:50,d:50,h:Math.min(160,S.w*14+4),m:"sun",grow:1});
         return {B:[...B,bar],L:[above(bar,`한 일 ${S.w}번`,{tone:"sun"}),T("ad",-200,-55,24,S.a>0?"ATP":"ADP",{dy:-34,tone:S.a>0?"sun":"mute"})],V:[[-250,-100,0],[290,100,0]]}; }},
      {n:"ATP 어림",k:"직접 해보기",h:"포도당 하나에서 ATP 몇 개?",legend:"약 30개는 책에서 흔히 쓰는 어림값이에요. 막대는 줄여 그렸어요.",
       b:`<p>포도당 한 개에서 ATP가 몇 개 나올까요? 세 칸을 모두 지나면 약 <b>30개</b>예요. 대부분은 마지막 칸에서 나와요.</p>`,
       c:S=>ctl(picks("어디까지 지났나요?","st",STG2,S.st)+range("포도당","g",S.g,1,8,1,S.g+"개","1개","8개"))+`<p>${S.g} × ${PER[S.st]} = 약 <b>${S.g*PER[S.st]}개</b>예요. ${S.st<2?"ATP 대부분은 아직 마지막 칸에 남아 있어요.":"마지막 칸이 ATP 대부분을 만들어요."}</p>`,
       r:`책마다 30개, 32개처럼 조금 달라요. 조건에 따라 달라지는 값이라서 어림으로 써요.`,
       hud:S=>[["포도당",S.g+"개",0],["ATP","약 "+S.g*PER[S.st]+"개",1]],
       scene:S=>{ const parts=[2,2,26], B=parts.map((v,i)=>part("bar","sg"+i,-170+i*100,0,{w:56,d:56,h:Math.max(8,v*5),m:i<=S.st?"sun":"off",grow:1})), tot=part("bar","tot",200,0,{w:56,d:56,h:Math.max(6,S.g*PER[S.st]*.6),m:"acc",grow:1});
         return {B:[...B,tot],L:[...B.map((b,i)=>under(b,["쪼개기 +2","태우기 +2","발전 약 +26"][i],{tone:i<=S.st?"ok":"mute"})),above(tot,`모두 약 ${S.g*PER[S.st]}개`,{tone:"sun"})],V:[[-230,-60,0],[250,60,150]]}; }},
      {n:"산소가 없으면",k:"직접 해보기",h:"발효로는 포도당이 많이 들어요",legend:"포도당은 육각형으로 그렸어요. 개수는 계산한 값이에요.",
       b:`<p>산소가 없으면 마지막 칸이 멈춰요. 첫 칸에서 ATP 2개는 나오지만, 포도당 하나에서 얻는 ATP가 크게 줄어요.</p>`,
       c:S=>{ const y=COND[S.oc][1], n=Math.ceil(TG[S.tg]/y), n0=Math.ceil(TG[S.tg]/30); return ctl(picks("조건","oc",COND.map(c=>c[0]),S.oc)+picks("필요한 ATP","tg",TG.map(t=>t+"개"),S.tg))+`<p>ATP ${TG[S.tg]}개를 얻으려면 포도당이 <b>${n}개</b> 필요해요. ${S.oc?`산소가 있을 때보다 <b>${Math.round(n/n0)}배</b>나 많아요.`:"산소가 있으면 아주 적게 써요."}</p>`; },
       r:`근육은 산소가 모자라면 젖산을 만들어요. 효모는 알코올과 이산화탄소를 만들어 빵을 부풀려요.`,
       hud:S=>[["필요한 포도당",Math.ceil(TG[S.tg]/COND[S.oc][1])+"개",1],["남는 것",COND[S.oc][2],0]],
       scene:S=>{ const n=Math.ceil(TG[S.tg]/COND[S.oc][1]), B=seq(n,i=>hexG("hx"+i,-140+(i%9)*34,-70+Math.floor(i/9)*34,14,0,"acc"));
         return {B,L:[T("cnt",0,-20,12,`포도당 ${n}개`,{dy:-80,tone:"sun"}),T("pr",0,90,0,`남는 것: ${COND[S.oc][2]}`,{dy:30,tone:"mute"})],V:[[-170,-100,0],[170,130,30]]}; }},
      {n:"세포마다",k:"직접 해보기",h:"세포마다 미토콘드리아 수가 달라요",legend:"개수는 어림값이에요. 그림에는 일부만 줄여 그렸어요.",
       b:`<p>세포마다 미토콘드리아 수가 달라요. 에너지를 많이 쓰는 세포일수록 많아요. 세포를 골라 개수를 비교해 봐요.</p>`,
       c:S=>ctl(picks("어떤 세포일까요?","ct",CT.map(c=>c[0]),S.ct))+`<p>${CT[S.ct][3]}</p>`,
       r:`미토콘드리아 수는 사람과 상태에 따라 달라서 어림으로 적었어요.`,
       hud:S=>[["미토콘드리아",CT[S.ct][2],1],["세포",CT[S.ct][0],0]],
       scene:S=>{ const n=CT[S.ct][1], B=[part("cell1Sac","cell",0,0,{w:400,d:400,h:10})]; if(S.ct) B.push(dc("nuc",-105,-75,36,10,26,"dark"));
         MPOS.slice(0,n).forEach(([x,y],i)=>B.push(part("cell1Mito","m"+i,x,y,{w:44,d:22,h:16,fold:2,z:10}))); if(!S.ct) seq(24,i=>B.push(dc("hb"+i,-110+(i%6)*44,-80+Math.floor(i/6)*50,7,10,6,"acc thin")));
         return {B,L:[T("nm",0,0,10,`${CT[S.ct][0]}: ${CT[S.ct][2]}`,{dy:-170,tone:"sun"})],V:[[-210,-210,0],[210,210,40]]}; }},
      {n:"자기 DNA",k:"직접 해보기",h:"미토콘드리아에는 자기 DNA가 있어요",legend:"그림 속 크기는 줄여 그렸어요. 널리 받아들여지는 설명을 그림으로 옮겼어요.",
       b:`<p>미토콘드리아는 핵과 따로 <b>자기 DNA</b>를 가졌어요. 왜 그럴까요? 단서를 따라가 봐요.</p>`,
       c:S=>ctl(range("이야기 순서","ph",S.ph,0,3,1,LAB[S.ph],"오늘","함께 살기"))+`<p>${MSG[S.ph]}</p>`,
       r:`사람의 미토콘드리아 DNA에는 유전자가 37개 있고 대부분 어머니에게서 물려받아요. 핵 DNA 이야기는 2장부터예요.`,
       hud:S=>[["미토콘드리아 DNA","약 16,600쌍",1],["핵 DNA(한 벌)","약 31억 쌍",0],["핵 DNA는","약 "+big(3.1e9/16569)+"배",0]],
       scene:S=>{ const p=S.ph; let B, L;
         if(p===0){ B=[part("cell1Sac","cell",0,0,{w:380,d:380,h:10}),part("cell1Mito","mt",0,10,{w:230,d:104,h:40,fold:4,dna:1,z:10})]; L=[T("lb",0,10,54,"미토콘드리아의 고리 DNA",{tone:"sun"})]; }
         else if(p===1){ B=[part("pad","pd",0,0,{w:520,d:220,h:6,m:"white"}),part("cell1Mito","mt",-150,0,{w:170,d:80,h:34,fold:3,dna:1,z:6}),stad("bac",150,0,150,66,6,30,"acc"),ringP("bd",150,0,14,36,"dark")]; L=[T("lb",0,0,6,"닮은 점: 고리 DNA, 두 겹 막",{dy:-60,tone:"sun"}),T("l1",-150,0,40,"미토콘드리아",{dy:-34,tone:"mute"}),T("l2",150,0,36,"세균",{dy:-34,tone:"mute"})]; }
         else if(p===2){ B=[part("cell1Sac","cell",0,0,{w:380,d:380,h:10}),stad("bac",70,30,110,48,10,26,"acc"),ringP("bd",70,30,10,36,"dark"),ov("bag",70,30,74,42,10,34,"ghost")]; L=[T("lb",70,30,44,"작은 세균을 삼켰어요",{tone:"sun"})]; }
         else{ B=[part("cell1Sac","cell",0,0,{w:380,d:380,h:10}),part("cell1Mito","mt",70,30,{w:130,d:60,h:30,fold:3,dna:1,z:10})]; L=[T("lb",70,30,44,"한 식구가 됐어요",{tone:"sun"})]; }
         return {B,L,V:[[-200,-200,0],[200,200,60]]}; }}
    ]});
  })();

  /* ═════════ 5. 단백질 택배 ═════════ */
  const traffic=(()=>{
    const DEST=[["세포 밖","신호 펩타이드","소포체 위의 리보솜이 만들면서 소포체 안으로 들여보내요. 골지체를 거쳐 세포 밖으로 나가요.",[[-5,-40,40],[16,16,40],[108,108,36],[167,167,20]]],["핵","핵 주소표","세포질의 리보솜에서 다 만든 뒤 핵 구멍을 지나 핵 안으로 들어가요.",[[130,-135,14],[30,-120,14],[-60,-85,50]]],["미토콘드리아","미토콘드리아 주소표","세포질에서 다 만든 뒤 미토콘드리아 겉의 문을 지나 안으로 들어가요.",[[-150,95,14],[-110,120,14],[-60,140,36]]]];
    const NODE=["소포체","골지체","리소좀","세포막"], POS=[[-10,-8,40],[108,108,36],[175,30,22],[167,167,20]], EDGE={0:[1],1:[2,3]};
    const CG=[["분비할 단백질","표지가 없으면 기본 길을 따라 세포막으로 가서 밖으로 나가요.","세포막"],["리소좀 효소","당 표지를 달아 리소좀으로 가는 주머니에 담겨요.","리소좀"],["막에 박힐 단백질","주머니 막에 박힌 채 가서 세포막의 일부가 돼요.","세포막"]];
    const GS=[0,6,3,9,1,7,4,10,2,8,5,11], fuse=g=>Math.round(12*g**4/(8**4+g**4)), lact=ph=>Math.exp(-(((ph-5)/1)**2));
    const CARGO=[["낡은 부품","dark"],["삼킨 세균","bad"],["음식 알갱이","acc"]];
    const BADS=[["주소표가 없어요","세포질","분비 단백질에 주소표(신호 펩타이드)가 없으면 소포체로 들어가지 못하고 세포질에 머물러요."],["접힘이 틀렸어요","소포체","잘못 접힌 단백질은 소포체의 품질 검사에 걸려 밖으로 못 나가고 쌓여요."],["리소좀 표지가 없어요","리소좀","리소좀 효소에 당 표지가 없으면 리소좀 대신 세포 밖으로 나가요. 리소좀이 비어 낡은 것이 쌓여요."]];
    return lesson({id:"traffic",title:"단백질 택배",sub:"만든 단백질이 주소표를 달고 알맞은 곳까지 가는 길을 따라가요.",key:"단백질 분비 소포체 골지체 소낭 리소좀 신호 펩타이드 인슐린",
      init:()=>({step:0,d:0,len:3,at:0,trail:[0],err:-1,cg:0,g:5,cg2:0,ph:5,bad:0}),
      changed:(S,k)=>{ if(k==="to"){ const t=S.to; S.to=-1; if(EDGE[S.at]?.includes(t)){ S.at=t; S.trail.push(t); S.err=-1; } else if(t!==S.at) S.err=t; } },
      acts:{again:S=>{ S.at=0; S.trail=[0]; S.err=-1; }},
      goals:[["주소표를 단 단백질",0],["소포체에서 접기 시작",1],["작은 주머니로 나르기",2],["골지체에서 포장",3],["밖으로 내보내기",4],["청소부 리소좀",5],["길이 막히면",6]],
      steps:[
      {n:"주소표",k:"직접 해보기",h:"단백질마다 가는 곳이 달라요",legend:"세포는 줄여 그렸어요. 길은 이해하기 쉽게 단순하게 그렸어요.",
       b:`<p>세포 안의 단백질은 모두 리보솜에서 만들어져요. 그런데 가야 할 곳은 제각각이에요. 단백질에는 <b>주소표</b>(짧은 아미노산 꼬리표)가 달려 있어요.</p>`,
       c:S=>ctl(picks("어디로 가는 단백질일까요?","d",DEST.map(x=>x[0]),S.d))+`<p><b>${DEST[S.d][1]}</b>를 달았어요. ${DEST[S.d][2]}</p>`,
       r:`주소표가 없는 단백질은 만들어진 세포질에 그대로 머물러요.`,
       hud:S=>[["가는 곳",DEST[S.d][0],1],["주소표",DEST[S.d][1],0]],
       scene:S=>{ const p=DEST[S.d][3], a=p[0], e=p.at(-1); return {B:[...fcell(),dc("pk",a[0],a[1],11,a[2],12,"sun")],W:[{p:p.map(q=>[q[0],q[1],q[2]+14]),tone:"sun",over:1,arrow:1,flow:go2(2.4,"sun",2)}],L:[T("tg",a[0],a[1],a[2]+14,DEST[S.d][1],{tone:"sun"}),T("end",e[0],e[1],e[2]+14,"도착: "+DEST[S.d][0],{tone:"ok"})],V:[[-250,-250,0],[250,250,60]]}; }},
      {n:"거친 소포체",k:"직접 해보기",h:"소포체 안으로 들어가며 접혀요",legend:"소포체와 리보솜은 단순하게 크게 그렸어요. 줄여 그렸어요.",
       b:`<p>주소표를 읽은 리보솜은 <b>거친 소포체</b>에 붙어요. 거칠어 보이는 까닭은 리보솜이 붙어 있어서예요. 만들어지는 사슬은 소포체 안으로 들어가요.</p>`,
       c:S=>ctl(range("만든 길이","len",S.len,0,6,1,S.len+"개","0개","6개"))+`<p>${S.len===0?"리보솜이 mRNA를 읽기 시작해요.":S.len<6?"새 사슬이 소포체 안으로 밀려 들어가요. 도우미 단백질이 접는 일을 도와요.":"사슬이 다 만들어져 <b>접힌 모양</b>이 됐어요. 소포체가 모양을 확인해요."}</p>`,
       r:`잘못 접힌 단백질은 소포체가 알아채고 걸러 내요. 막히면 마지막 단계에서 봐요.`,
       hud:S=>[["만든 아미노산",S.len+"개",0],["상태",S.len<6?"사슬이 들어가요":"접힌 단백질",1]],
       scene:S=>{ const n=S.len, B=[bx("erb",0,0,400,150,0,10,"acc"),bx("ert",0,0,400,150,64,10,"ghost"),dc("rb1",-110,0,34,74,24,"dark"),dc("rb2",-110,0,22,98,18,"dark"),bx("mr",-60,0,300,8,116,8,"sun")];
         seq(n,i=>B.push(n===6?bx("a"+i,70+(i%3-1)*24,(Math.floor(i/3)-.5)*24,22,22,18,22,"sun"):bx("a"+i,-110+i*34,0,24,24,18,24,"acc")));
         return {B,L:[above(B[3],"리보솜",{tone:"mute"}),under(B[0],"소포체",{tone:"mute",dy:80}),T("lm",150,0,30,n===6?"접혔어요":"소포체 안쪽",{dy:-10,tone:n===6?"ok":"mute"})],V:[[-210,-80,0],[210,80,140]]}; }},
      {n:"주머니 길",k:"직접 해보기",h:"소포체에서 세포 밖까지 길을 골라요",legend:"세포는 줄여 그렸어요. 부품을 눌러도 보낼 수 있어요.",
       b:`<p>소포체에서 접힌 단백질은 <b>작은 주머니</b>(소낭)에 담겨 다음 곳으로 가요. 분비할 단백질의 길을 직접 골라 보내 봐요.</p>`,
       c:S=>ctl(picks("어디로 보낼까요?","to",NODE,-1)+GAP+act("again","처음으로",1))+`<p>${S.err>=0?`${NODE[S.at]}에서 ${NODE[S.err]}로 곧장 가는 길은 없어요. 다른 길을 골라 봐요.`:S.at===3?"세포 밖으로 나갔어요! 분비 단백질의 길을 다 지났어요.":S.at===2?"리소좀에 도착했어요. 이곳은 낡은 것을 쪼개는 곳이라 분비할 단백질은 쪼개져요. 처음으로 돌아가요.":S.at===1?"골지체에 도착했어요. 갈림길이에요. 세포 밖으로 가려면 어디로 갈까요?":"막 접힌 분비 단백질이에요. 소포체에서 어디로 보낼까요?"}</p>`,
       r:`주머니는 막으로 싸여 있어서, 목적지의 막과 합쳐지며 짐을 내려놓아요.`,
       hud:S=>[["지금 있는 곳",NODE[S.at],1],["옮긴 횟수",S.trail.length-1+"번",0]],
       scene:S=>{ const B=fcell(-1,{er:["to",0],gol:["to",1]}); B.push(dc("lys",175,30,22,14,16,"acc",{hit:["to",2]}),bx("exit",167,167,36,36,0,30,"acc",{hit:["to",3]}),dc("ves",POS[S.at][0],POS[S.at][1],12,POS[S.at][2],12,"sun"));
         const W=[]; if(S.trail.length>1) W.push({p:S.trail.map(i=>[POS[i][0],POS[i][1],POS[i][2]+14]),tone:"sun",over:1,arrow:1}); if(S.err>=0) W.push({p:[POS[S.at],POS[S.err]].map(q=>[q[0],q[1],q[2]+14]),tone:"cut",over:1});
         return {B,W,L:NODE.map((n,i)=>T("n"+i,POS[i][0],POS[i][1],POS[i][2],n,{tone:i===S.at?"sun":"mute"})),V:[[-250,-250,0],[250,250,60]]}; }},
      {n:"골지체",k:"직접 해보기",h:"갈 곳별로 나눠 포장해요",legend:"골지체는 크게 그렸어요. 줄여 그렸어요.",
       b:`<p>골지체는 납작한 주머니가 쌓인 <b>포장 센터</b>예요. 단백질을 다듬고 갈 곳별로 나눠 담아요. 짐을 골라 어디로 가는지 봐요.</p>`,
       c:S=>ctl(picks("어떤 짐일까요?","cg",CG.map(x=>x[0]),S.cg))+`<p>${CG[S.cg][1]}</p>`,
       r:`골지체에서 단백질에 당이 붙기도 해요. 이 당 표지가 주소 노릇을 해요.`,
       hud:S=>[["싣는 짐",CG[S.cg][0],0],["가는 곳",CG[S.cg][2],1]],
       scene:S=>{ const cg=S.cg, oy=cg===1?-70:70, g=seq(4,i=>bx("g"+i,-30,0,200-i*16,90,i*20,12,"acc")), B=[...g,dc("vin",-250,0,12,6,12,"sun"),dc("vout",180,oy,12,60,12,["sun","acc","bad"][cg]),cg===1?dc("lys",290,-70,26,0,34,"acc"):bx("wall",300,70,16,140,0,60,"dark")];
         if(cg===0) seq(3,i=>B.push(dc("od"+i,330,50+i*20,6,0,6,"sun"))); if(cg===2) B.push(bx("emb",300,70,24,24,18,34,"sun"));
         return {B,W:[{p:[[-250,0,14],[-130,0,14]],tone:"acc",arrow:1,flow:go2(1.4,"sun",2)},{p:[[192,oy,66],[cg===1?262:284,oy,66]],tone:"sun",arrow:1,flow:go2(1.4,"sun",2)}],L:[under(g[0],"받는 쪽",{tone:"mute"}),above(g[3],"내보내는 쪽",{tone:"mute"}),above(B[5],["표지 없음","당 표지","막에 박혀 있어요"][cg],{tone:"sun"}),under(B[6],cg===1?"리소좀":"세포막",{tone:"mute"})],V:[[-280,-100,0],[350,150,100]]}; }},
      {n:"내보내기",k:"직접 해보기",h:"신호가 오면 한꺼번에 내보내요",legend:EX+" 주머니 12개로 줄여 그렸어요.",
       b:`<p>어떤 세포는 단백질을 주머니에 미리 모아 두었다가 <b>신호가 올 때만</b> 내보내요. 이자(췌장) 세포가 <b>인슐린</b>을 내보내는 방법이에요.</p>`,
       c:S=>{ const nf=fuse(S.g); return ctl(range("혈당(포도당 농도)","g",S.g,3,12,1,S.g+" mM","낮음","높음"))+`<p>${nf===0?"혈당이 낮아서 주머니가 그대로 저장돼 있어요.":`혈당이 오르자 주머니 ${nf}개가 세포막과 합쳐져 <b>인슐린</b>을 내보냈어요.`} 공복 혈당은 보통 4~6 mM이에요.</p>`; },
       r:`혈당이 오르면 인슐린이 나와 몸이 포도당을 쓰게 도와요. 몸 앱의 혈당 이야기와 이어져요.`,
       hud:S=>[["혈당",S.g+" mM",0],["밖으로 나온 주머니",fuse(S.g)+" / 12",1]],
       scene:S=>{ const nf=fuse(S.g), on=new Set(GS.slice(0,nf)), B=[bx("wall",0,0,500,14,0,50,"dark")]; seq(12,i=>{ const x=-220+i*40, f=on.has(i); B.push(dc("v"+i,x,f?0:56,14,f?34:0,18,f?"sun":"acc")); if(f) B.push(dc("in"+i,x,-48,7,0,7,"sun thin")); });
         return {B,L:[T("out",-250,-70,0,"세포 밖",{dy:0,tone:"mute"}),T("in",-250,90,0,"세포 안",{dy:0,tone:"mute"}),...(nf?[T("ins",0,-60,8,"인슐린 나감",{tone:"sun",dy:-8})]:[])],V:[[-260,-110,0],[260,110,60]]}; }},
      {n:"리소좀",k:"직접 해보기",h:"산성 방에서 낡은 것을 쪼개요",legend:"조각은 단순한 상자로 그렸어요. 줄여 그렸어요.",
       b:`<p><b>리소좀</b>은 세포의 청소부예요. 안이 산성이라 낡은 것을 쪼개는 효소가 잘 일해요.</p>`,
       c:S=>{ const a=lact(S.ph); return ctl(picks("무엇을 청소할까요?","cg2",CARGO.map(c=>c[0]),S.cg2)+GAP+range("리소좀 안의 pH","ph",S.ph,3,8,.5,"pH "+S.ph,"3","8"))+`<p>효소 활동은 <b>${pct(a)}</b>이에요. ${a>.8?"산성이라 효소가 잘 일해요.":a>.3?"조금 느려서 다 쪼개지 못했어요.":"산성이 아니라서 효소가 거의 못 일해요."}</p>`; },
       r:`리소좀이 터져도 세포질은 거의 중성(약 pH 7)이라 효소가 느려져요.`,
       hud:S=>[["리소좀 안 pH",String(S.ph),0],["쪼개진 조각",Math.round(8*lact(S.ph))+" / 8",1]],
       scene:S=>{ const nb=Math.round(8*lact(S.ph)), B=[dc("lys",-30,0,95,0,22,"acc"),dc("lin",-30,0,84,22,2,"")]; seq(8,i=>{ const a=i*Math.PI/4, ok=i<nb; B.push(ok?bx("p"+i,-30+Math.cos(a)*(36+i%2*22),Math.sin(a)*(36+i%2*22),12,12,24,9,"sun"):bx("p"+i,-30+Math.cos(a)*48,Math.sin(a)*48,28,28,24,24,CARGO[S.cg2][1])); });
         const bar=part("bar","phb",200,0,{w:50,d:50,h:S.ph*18,m:S.ph<=5.5?"bad":"acc",grow:1}); return {B:[...B,bar],L:[T("lb",-30,0,50,"리소좀",{dy:-70,tone:"mute"}),above(bar,"pH "+S.ph,{tone:"sun"})],V:[[-150,-110,0],[240,110,150]]}; }},
      {n:"막히면",k:"직접 해보기",h:"주소나 접힘이 틀리면 길이 막혀요",legend:"원리를 보여 주는 그림이에요. 세포는 줄여 그렸어요.",
       b:`<p>택배가 틀린 주소로 가거나 길이 막히면 어떻게 될까요? 세포에서도 <b>주소표, 접힘, 표지</b>가 틀리면 단백질이 제자리에 못 가요.</p>`,
       c:S=>ctl(picks("무엇이 틀렸나요?","bad",BADS.map(x=>x[0]),S.bad))+`<p>${BADS[S.bad][2]}</p>`,
       r:`낭포성 섬유증은 접힘이 틀린 단백질이 막까지 못 가서 생기는 병의 한 예예요. 설계도(DNA)의 글자 변화가 원인이 될 수 있어요.`,
       hud:S=>[["막힌 곳",BADS[S.bad][1],1],["쌓이는 것",["세포질의 단백질","소포체의 단백질","리소좀 대신 낡은 것"][S.bad],0]],
       scene:S=>{ const k=S.bad, B=fcell(-1,{},k===1?{2:"bad"}:{}), W=[];
         if(k===0){ B.push(dc("bk",-150,95,12,24,14,"bad")); W.push({p:[[-150,95,40],[-10,-8,40]],tone:"cut",over:1}); }
         else if(k===1){ [[-15,-5],[5,-15],[-25,-20],[10,5]].forEach(([x,y],i)=>B.push(dc("bk"+i,x,y,8,40,10,"bad"))); W.push({p:[[-10,-8,50],[108,108,46]],tone:"cut",over:1}); }
         else { B.push(dc("lys",175,30,22,14,16,"ghost"),dc("bk",167,167,12,24,14,"bad")); seq(4,i=>B.push(bx("db"+i,170+i%2*22,60+Math.floor(i/2)*22,16,16,14,14,"dark"))); W.push({p:[[108,108,50],[167,167,40]],tone:"bad",over:1,arrow:1}); }
         const at=[[-150,95,40],[-10,-8,56],[175,30,40]][k]; return {B,W,L:[T("res",at[0],at[1],at[2],["세포질에 머물러요","소포체에 쌓여요","리소좀이 비었어요"][k],{tone:"bad"})],V:[[-250,-250,0],[250,250,60]]}; }}
    ]});
  })();
  return [scale,membrane,enzyme,mito,traffic];
})();
