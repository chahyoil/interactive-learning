"use strict";
/* ═════════ 3장 은하와 우주의 크기 ═════════ */

{ // ───── 3장 전용 그림 부품 (cosmos3Galaxy, cosmos3Cluster, cosmos3Scope)
  const q1=v=>v.toFixed(1);
  const dot2=(x,y,z,r,fill,o=NOL)=>{ const [a,b]=P(x,y,z); return `<circle cx="${q1(a)}" cy="${q1(b)}" r="${q1(r)}" style="fill:${fill}" ${o}/>`; };
  const ell2=(x,y,z,rx,ry,fill,o=NOL)=>{ const [a,b]=P(x,y,z); return `<ellipse cx="${q1(a)}" cy="${q1(b)}" rx="${q1(rx)}" ry="${q1(ry)}" style="fill:${fill}" ${o}/>`; };

  // 1. 등각 은하: kind="spiral"|"bar"|"ellip"|"irreg"|"dwarf"|"edge", halo, bh, sun, spin, st
  ART.cosmos3Galaxy=(w,d,h,o)=>{
    const kind=o.kind||"spiral", cx=w/2, cy=d/2, cz=h*.48, r=Math.min(w,d)*.46, spin=o.spin||0;
    const m=mat(o,kind==="ellip"?"sun":kind==="irreg"?"teal":"acc");
    let s="";
    // 암흑 물질 헤일로(선택)
    if(o.halo){
      s+=ell2(cx,cy,cz,r*1.45,r*1.1,"rgba(142,114,201,.18)",NOL);
      s+=disc(cx,cy,cz,r*1.22,"none",'class="dash"');
    }
    // 옆에서 본 납작한 원반
    if(kind==="edge"){
      s+=disc(cx,cy,cz-3,r*.98,"rgba(40,60,110,.16)",NOL);
      s+=ell2(cx,cy,cz,r*1.12,r*.14,m[1]);
      s+=ell2(cx,cy,cz,r*.96,r*.07,"#dfeaff",NOL);
      s+=ell2(cx,cy,cz,r*.28,r*.22,MAT.sun[0]);
      s+=ell2(cx,cy,cz,r*.16,r*.13,"#fff7d6",NOL);
      if(o.sun) s+=dot2(cx+r*.54,cy,cz+2,4.2,"#ff6b57",'class="i"')+dot2(cx+r*.54,cy,cz+2,2,"#fff",NOL);
      return s;
    }
    // 타원 은하
    if(kind==="ellip"){
      s+=ell2(cx,cy,cz,r*1.08,r*.78,"rgba(238,176,74,.25)",NOL);
      s+=ell2(cx,cy,cz,r*.88,r*.64,m[1]);
      s+=ell2(cx,cy,cz,r*.62,r*.45,m[0],NOL);
      s+=ell2(cx,cy,cz,r*.34,r*.25,"#fff7d6",NOL);
      const rr=rng(o.seed||11);
      for(let i=0;i<8;i++){ const a=rr()*Math.PI*2, rad=r*(.32+rr()*.56); s+=dot2(cx+rad*Math.cos(a),cy+rad*Math.sin(a),cz+(rr()-.5)*10,2.2,"#fff7d6",NOL); }
      return s;
    }
    // 불규칙 은하
    if(kind==="irreg"){
      const rr=rng(o.seed||23);
      for(let i=0;i<5;i++){ const a=i*1.25+spin, rad=r*(.16+(i%3)*.22), bx=cx+rad*Math.cos(a), by=cy+rad*Math.sin(a);
        s+=disc(bx,by,cz+(i%2)*4,r*(.28+(i%2)*.14),i%2?m[0]:m[1]);
      }
      for(let i=0;i<9;i++){ const a=rr()*Math.PI*2, rad=r*(.15+rr()*.62); s+=dot2(cx+rad*Math.cos(a),cy+rad*Math.sin(a),cz+6,2.6,i%3?"#fff7d6":"#7cc4ff",NOL); }
      return s;
    }
    // 작은 왜소 은하
    if(kind==="dwarf"){
      s+=disc(cx,cy,cz,r*.72,m[1]);
      s+=disc(cx,cy,cz+2,r*.42,m[0],NOL);
      const rr=rng(o.seed||37);
      for(let i=0;i<6;i++){ const a=i*1.05+spin, rad=r*(.22+rr()*.42); s+=dot2(cx+rad*Math.cos(a),cy+rad*Math.sin(a),cz+4,2.1,"#fff7d6",NOL); }
      return s;
    }
    // 나선 / 막대 나선 은하
    s+=disc(cx,cy,cz,r*.95,o.st==="bad"?"rgba(180,65,47,.26)":"rgba(79,86,201,.2)");
    const arms=o.arms||2;
    for(let k=0;k<arms;k++){
      const ptsA=[];
      for(let i=0;i<=14;i++){
        const t=i/14, rad=r*(.18+t*.76), ang=spin+k*Math.PI+t*2.55;
        ptsA.push([cx+rad*Math.cos(ang),cy+rad*Math.sin(ang),cz+2]);
      }
      s+=line(ptsA,m[0],Math.max(4,r*.14),'class="n"');
      s+=line(ptsA,"#ffffff",Math.max(1.4,r*.045),'style="opacity:.75"');
      for(let i=3;i<=13;i+=3){ const q=ptsA[i]; s+=dot2(q[0],q[1],q[2]+1,2.2,"#fff7d6",NOL); }
    }
    // 막대 구조
    if(kind==="bar"){
      const bx=r*.36*Math.cos(spin), by=r*.36*Math.sin(spin), nx=-r*.09*Math.sin(spin), ny=r*.09*Math.cos(spin);
      s+=pg([[cx-bx+nx,cy-by+ny,cz+4],[cx+bx+nx,cy+by+ny,cz+4],[cx+bx-nx,cy+by-ny,cz+4],[cx-bx-nx,cy-by-ny,cz+4]],MAT.sun[0],NOL);
    }
    // 중심 팽대부
    s+=disc(cx,cy,cz+5,r*.27,MAT.sun[1]);
    s+=ell2(cx,cy,cz+7,r*.23,r*.19,"#fff7d6",NOL);
    // 중심 블랙홀 강조
    if(o.bh){
      s+=dot2(cx,cy,cz+8,r*.14,"#ffc94d",'class="i"')+dot2(cx,cy,cz+8,r*.08,"#14141c",NOL);
      s+=line([[cx,cy,cz+10],[cx,cy,cz+r*.62]],"#ffc94d",2.4);
      s+=line([[cx,cy,cz+2],[cx,cy,cz-r*.38]],"#ffc94d",2.4);
    }
    // 태양 자리 표시
    if(o.sun){
      const sa=spin+(o.sunA??.65), sr=r*(o.sunR??.56);
      const sx=cx+sr*Math.cos(sa), sy=cy+sr*Math.sin(sa);
      s+=dot2(sx,sy,cz+7,5.2,"#ff6b57")+dot2(sx,sy,cz+7,2.4,"#fff7d6",NOL);
    }
    return s;
  };
  SIZE.cosmos3Galaxy=[130,130,32];

  // 2. 등각 은하단 / 매듭: rich(1~3), gas(뜨거운 X선 가스), dm(암흑 물질 헤일로), lens(중력 렌즈 호)
  ART.cosmos3Cluster=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, cz=h*.45, rx=w*.46, rich=o.rich||2, rr=rng(o.seed||7);
    let s=disc(cx,cy,0,rx*.86,"rgba(35,33,29,.08)",NOL);
    if(o.dm){
      s+=ell2(cx,cy,cz,rx*1.18,h*.72,"rgba(142,114,201,.24)",NOL);
      s+=disc(cx,cy,cz,rx*1.04,"none",'class="dash"');
    }
    if(o.gas){
      s+=ell2(cx,cy,cz,rx*.9,h*.56,"rgba(238,176,74,.3)",NOL);
      s+=ell2(cx,cy,cz,rx*.55,h*.36,"rgba(255,214,120,.36)",NOL);
    }
    const n=rich===1?4:rich===2?7:10, items=[];
    for(let i=0;i<n;i++){
      const ang=i*(Math.PI*2/n)+rr()*.4, dist=i===0&&rich>=2?0:rx*(.24+rr()*.56);
      const gx=cx+dist*Math.cos(ang), gy=cy+dist*Math.sin(ang), gz=h*(.22+rr()*.56);
      const gr=i===0&&rich>=2?15:7+rr()*5, isE=i%3===0;
      items.push({gx,gy,gz,gr,isE});
    }
    items.sort((a,b)=>(a.gx+a.gy+a.gz)-(b.gx+b.gy+b.gz));
    for(const g of items){
      s+=disc(g.gx,g.gy,g.gz,g.gr,g.isE?MAT.sun[0]:MAT.acc[0]);
      s+=dot2(g.gx,g.gy,g.gz+2,g.gr*.32,"#fff7d6",NOL);
    }
    if(o.lens){
      const [ax,ay]=P(cx,cy,cz), R=rx*1.08;
      s+=`<path class="i" d="M${q1(ax-R*.85)} ${q1(ay-R*.38)}A${q1(R)} ${q1(R*.68)} 0 0 1 ${q1(ax+R*.25)} ${q1(ay-R*.66)}" style="fill:none;stroke:var(--sun);stroke-width:3.8"/>`;
      s+=`<path class="i" d="M${q1(ax+R*.82)} ${q1(ay+R*.28)}A${q1(R)} ${q1(R*.68)} 0 0 1 ${q1(ax-R*.2)} ${q1(ay+R*.64)}" style="fill:none;stroke:var(--sun);stroke-width:3.4"/>`;
    }
    return s;
  };
  SIZE.cosmos3Cluster=[168,168,72];

  // 3. 등각 망원경 / 우주 망원경: kind="dome"|"space", beam(관측 시선)
  ART.cosmos3Scope=(w,d,h,o)=>{
    const kind=o.kind||"dome", cx=w/2, cy=d/2;
    if(kind==="space"){
      let s=cube(w*.1,d*.18,h*.14,w*.8,d*.64,6,MAT.steel);
      s+=cube(w*.14,d*.22,h*.22,w*.72,d*.56,5,MAT.white);
      // 황금 반사 거울
      s+=pg([[w*.24,d*.44,h*.34],[w*.5,d*.24,h*.56],[w*.76,d*.44,h*.34],[w*.72,d*.68,h*.82],[w*.5,d*.76,h*.94],[w*.28,d*.68,h*.82]],MAT.sun[1]);
      s+=pg([[w*.32,d*.48,h*.42],[w*.5,d*.34,h*.58],[w*.68,d*.48,h*.42],[w*.64,d*.64,h*.76],[w*.5,d*.7,h*.84],[w*.36,d*.64,h*.76]],MAT.sun[0],NOL);
      // 보조 거울 삼각대
      s+=line([[w*.32,d*.48,h*.42],[w*.12,d*.42,h*.72]],"var(--outline)",2);
      s+=line([[w*.68,d*.48,h*.42],[w*.12,d*.42,h*.72]],"var(--outline)",2);
      s+=line([[w*.5,d*.7,h*.84],[w*.12,d*.42,h*.72]],"var(--outline)",2);
      s+=dot2(w*.12,d*.42,h*.72,5.5,MAT.navy[0]);
      if(o.beam) s+=line([[w*.12,d*.42,h*.72],[w*-.22,d*.34,h*.86]],"var(--sun)",2.6,'style="stroke-dasharray:4 5"');
      return s;
    }
    // 지상 천문대 돔
    const m=mat(o,"steel"), r=Math.min(w,d)*.42, [ax,ay]=P(cx,cy,h*.44), dr=r*RX;
    let s=cyl(cx,cy,0,r,h*.44,m);
    s+=`<path d="M${q1(ax-dr)} ${q1(ay)}A${q1(dr)} ${q1(dr*.95)} 0 0 1 ${q1(ax+dr)} ${q1(ay)}A${q1(dr)} ${q1(r*RY)} 0 0 1 ${q1(ax-dr)} ${q1(ay)}Z" style="fill:${MAT.white[0]}"/>`;
    s+=`<path class="n" d="M${q1(ax-dr*.18)} ${q1(ay-dr*.88)}L${q1(ax+dr*.22)} ${q1(ay-dr*.86)}L${q1(ax+dr*.42)} ${q1(ay+r*RY*.55)}L${q1(ax+.02*dr)} ${q1(ay+r*RY*.55)}Z" style="fill:#1c2940"/>`;
    // 튀어나온 망원경 경통
    s+=line([[cx,cy,h*.62],[cx-w*.36,cy-d*.22,h*.98]],"var(--outline)",10);
    s+=line([[cx,cy,h*.62],[cx-w*.36,cy-d*.22,h*.98]],MAT.navy[0],6);
    s+=dot2(cx-w*.36,cy-d*.22,h*.98,4.6,"#7cc4ff");
    if(o.beam) s+=line([[cx-w*.36,cy-d*.22,h*.98],[cx-w*.72,cy-d*.44,h*1.18]],"var(--sun)",2.4,'style="stroke-dasharray:4 5"');
    return s;
  };
  SIZE.cosmos3Scope=[98,88,108];
}

/* ═════════ 1. 우리 은하와 이웃들 (GALAXY) ═════════ */
const GALAXY=(()=>{
  const LY_KM=9.4607e12, YR_S=3.15576e7, V_ORB=230;
  // 반지름 r(만 광년)일 때 한 바퀴 도는 시간(억 년)
  const period=r=>2*Math.PI*(r*1e4*LY_KM)/(V_ORB*YR_S)/1e8;
  const GSIZE=[["작은 은하",100],["우리 은하",600],["큰 은하",2000]]; // 별 총질량(억 태양 질량)
  const SAMPLES=[
    {id:"A",kind:"bar",ans:0,gas:.62,born:.72,desc:"막대와 파란 나선 팔에 가스가 많아요."},
    {id:"B",kind:"ellip",ans:1,gas:.12,born:.1,desc:"둥글고 오래된 노란 별이 많고 가스가 적어요."},
    {id:"C",kind:"irreg",ans:2,gas:.88,born:.85,desc:"틀 없이 흩어졌고 가스와 새 별이 많아요."},
    {id:"D",kind:"spiral",ans:0,gas:.56,born:.64,desc:"납작한 원반에 나선 팔과 먼지 띠가 있어요."}
  ];
  const TYPES=["나선 은하","타원 은하","불규칙 은하"];
  const GSTAGE=["작은 은하 5개","서로 끌려옴","합쳐지며 폭발","큰 은하 완성"];
  // 안드로메다: 지금 250만 광년, 중력 가속을 단순 곡선으로 근사해 45억 년쯤 만남
  const andDist=myr=>myr>=45?0:Math.round(250*(1-(myr/45)**1.55));
  const fix1=v=>(Math.round(v*10)/10).toFixed(1);
  return {
    id:"galaxy",title:"우리 은하와 이웃들",sub:"수천억 개의 별이 모여 도는 우리 은하와 이웃 은하들을 살펴봐요.",
    legend:"별 개수와 크기는 알아보기 쉽게 줄여 그렸어요.",
    key:"우리 은하 막대 나선 원반 태양 공전 타원 불규칙 궁수자리 A* 블랙홀 병합 안드로메다",
    init:()=>({step:0,view:0,r:2.6,ang:0,gs:1,avgm:.3,gidx:0,guess:0,grow:0,myr:0}),
    enter:S=>{ S.ang=0; },
    acts:{orbit:(S,dt)=>{ S.ang=(S.ang+dt*1.1)%(Math.PI*2); }},
    goals:[["우리 은하의 납작한 나선 원반",0],["태양의 공전 시간 계산",1],["별 개수를 무게로 어림하기",2],["모양에 따른 은하 분류",3],["중심 블랙홀과 은하의 성장",4],["다가오는 이웃 안드로메다",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지름","약 10만 광년",0],["보는 모습",S.view?"얇은 원반 (두께 약 1천 광년)":"막대 나선 은하",1]];
      if(s===1) return [["중심에서 거리",fix1(S.r)+"만 광년",0],["한 바퀴 시간","약 "+fix1(period(S.r))+"억 년",1]];
      if(s===2){ const cnt=GSIZE[S.gs][1]/S.avgm; return [["평균 별 질량","태양의 "+fix1(S.avgm)+"배",0],["어림 별 개수","약 "+num(cnt)+"억 개",1]]; }
      if(s===3){ const ok=S.guess===SAMPLES[S.gidx].ans; return [["관측 대상","은하 "+SAMPLES[S.gidx].id,0],["분류",ok?"맞아요! "+TYPES[S.guess]:"다시 살펴봐요",1]]; }
      if(s===4) return [["중심 천체","궁수자리 A*",1],["질량","태양의 약 400만 배",0]];
      if(s===5) return [["성장 단계",GSTAGE[S.grow],1],["은하 수",["5개","5개 (접근)","뒤섞이는 중","큰 은하 1개"][S.grow],0]];
      const d=andDist(S.myr); return [["흐른 시간",S.myr?S.myr+"억 년 뒤":"지금",0],["두 은하 사이",d?"약 "+num(d)+"만 광년":"서로 합쳐지는 중",1]];
    },
    steps:[
      {n:"나선 원반",k:"직접 해보기",h:"우리 은하는 납작한 나선 원반이에요",
       b:`<p>커피 위에 크림을 붓고 휘저으면 소용돌이 무늬가 생기죠. <b>우리 은하</b>도 중심 막대에서 팔이 뻗어 나온 <b>막대 나선 은하</b>예요.</p>`,
       c:S=>ctl(picks("보는 방향","view",["위에서 보기","옆에서 보기"],S.view))+`<p>${S.view?"옆에서 보면 지름 약 10만 광년에 두께는 약 1천 광년이에요. 아주 얇은 원반 모양이에요.":"밤하늘의 은하수는 원반 속에서 옆쪽을 바라본 모습이에요."}</p>`,
       r:`태양은 은하 안에 들어 있어 밖에서 사진을 찍을 수 없어요. 별의 거리와 전파 관측을 모아 지도를 그려요.`,
       scene:S=>{
         const g=part("cosmos3Galaxy","mw",0,0,{w:270,d:270,h:52,kind:S.view?"edge":"bar",sun:1,spin:.3});
         const L=S.view
           ?[above(g,"지름 약 10만 광년",{tone:"sun",dy:-18}),under(g,"두께 약 1천 광년 (얇은 원반)")]
           :[above(g,"중심 막대와 나선 팔",{tone:"sun",dy:-16}),under(g,"빨간 점이 태양 자리")];
         return {B:[g],L,V:[[-180,-160,0],[180,160,70]]};
       }},
      {n:"태양의 자리",k:"직접 해보기",h:"태양도 2억 년에 한 바퀴씩 돌아요",legend:SIM,
       b:`<p>태양은 은하 중심에서 약 <b>2.6만 광년</b> 떨어져 초속 약 230 km로 돌아요. 거리를 바꿔 한 바퀴 시간을 계산해 보세요.</p>`,
       c:S=>ctl(range("중심에서 거리","r",S.r,1.0,4.6,.2,fix1(S.r)+"만 광년","가까이","가장자리")+GAP+playBtn("orbit","돌려 보기",16))+`<p>둘레 ÷ 230 km/s = 약 <b>${fix1(period(S.r))}억 년</b>이에요. ${Math.abs(S.r-2.6)<.25?"태양은 46억 년 동안 약 20바퀴 돌았어요.":"중심에서 멀수록 한 바퀴 길이도 길어져요."}</p>`,
       r:`은하 바깥쪽으로 가도 도는 속력이 거의 줄지 않아요. 그 까닭은 ‘보이지 않는 물질’ 레슨에서 계산해 봐요.`,
       scene:S=>{
         const frac=.22+(S.r-1)/3.6*.62;
         const g=part("cosmos3Galaxy","mw",-95,0,{w:240,d:240,h:46,kind:"bar",sun:1,sunA:S.ang,sunR:frac,spin:.2});
         const b=part("bar","per",210,0,{w:64,d:64,h:Math.max(12,period(S.r)*42),m:"sun",grow:1});
         const hoopR=110*frac;
         const W=[{p:seq(49,i=>[-95+hoopR*Math.cos(i*Math.PI/24),hoopR*Math.sin(i*Math.PI/24),28]),tone:"sun",over:1}];
         return {B:[g,b],W,L:[under(g,"우리 은하 원반"),above(b,"약 "+fix1(period(S.r))+"억 년",{tone:"sun"}),under(b,"한 바퀴 시간")],V:[[-220,-130,0],[260,130,180]]};
       }},
      {n:"별 몇 개나",k:"직접 해보기",h:"일일이 못 세니 무게로 어림해요",legend:SIM,
       b:`<p>쌀자루 속 쌀알 수를 자루 무게로 어림하듯, 별의 <b>총질량</b>을 <b>평균 별 무게</b>로 나눠 개수를 추정해요.</p>`,
       c:S=>{ const tot=GSIZE[S.gs][1], cnt=tot/S.avgm; return ctl(picks("은하 크기","gs",GSIZE.map(x=>x[0]),S.gs)+range("평균 별 질량 (태양 기준)","avgm",S.avgm,.2,1.0,.1,fix1(S.avgm)+"배","작은 별 많음","태양 크기"))+`<p>태양 ${num(tot)}억 개분 ÷ ${fix1(S.avgm)} = 약 <b>${num(cnt)}억 개</b>예요. ${S.avgm<=.4?"작고 어두운 붉은 별이 흔해서 개수가 크게 늘어요.":"평균이 태양만 하면 개수는 더 적게 나와요."}</p>`; },
       r:`우리 은하의 별은 보통 약 1,000억~4,000억 개로 어림해요. 어두운 작은 별을 다 찾기 어려워 폭이 넓어요.`,
       scene:S=>{
         const tot=GSIZE[S.gs][1], cnt=tot/S.avgm, sz=[140,200,250][S.gs];
         const g=part("cosmos3Galaxy","mw",-165,0,{w:sz,d:sz,h:42,kind:S.gs===0?"dwarf":"bar",spin:.3});
         const b1=part("bar","bm",85,-35,{w:58,d:58,h:Math.max(12,Math.log10(tot)*42),m:"acc",grow:1});
         const b2=part("bar","bn",245,35,{w:58,d:58,h:Math.max(12,Math.min(185,Math.log10(cnt)*48)),m:"sun",grow:1});
         return {B:[g,b1,b2],L:[under(g,GSIZE[S.gs][0]),under(b1,"질량 "+num(tot)+"억"),above(b2,"약 "+num(cnt)+"억 개",{tone:"sun"})],W:[link(g,b1)],V:[[-270,-130,0],[295,130,195]]};
       }},
      {n:"모양 분류",k:"직접 해보기",h:"은하도 모양이 제각각이에요",legend:"관측 특징을 보고 알맞은 은하 종류를 골라 보세요.",
       b:`<p>은하는 크게 <b>나선</b>·<b>타원</b>·<b>불규칙</b>으로 나눠요. 사진 속 은하를 분류해 보세요.</p>`,
       c:S=>{ const sp=SAMPLES[S.gidx], ok=S.guess===sp.ans; return ctl(picks("관측 은하","gidx",SAMPLES.map(x=>x.id),S.gidx)+picks("분류 고르기","guess",["나선","타원","불규칙"],S.guess))+`<p>${sp.desc} ${ok?`<b>맞아요! ${TYPES[sp.ans]}</b>예요.`:"다른 종류를 골라 보세요."}</p>`; },
       r:`허블의 분류에서 왔어요. 모양은 나이가 아니라 합쳐진 역사와 가스 양을 보여 줘요.`,
       scene:S=>{
         const sp=SAMPLES[S.gidx], ok=S.guess===sp.ans;
         const sc=part("cosmos3Scope","sc",-255,0,{kind:"space",beam:1});
         const g=part("cosmos3Galaxy","sp",-20,0,{w:200,d:200,h:46,kind:sp.kind,spin:.4});
         const b1=part("bar","gas",195,-68,{w:46,d:46,h:12+sp.gas*115,m:"teal",grow:1});
         const b2=part("bar","brn",195,68,{w:46,d:46,h:12+sp.born*115,m:"sun",grow:1});
         return {B:[sc,g,b1,b2],W:[{...link(sc,g),tone:"sun"}],L:[under(sc,"우주 망원경"),above(g,ok?TYPES[sp.ans]:"은하 "+sp.id,{tone:ok?"ok":"sun"}),above(b1,"가스 양",{tone:"mute"}),under(b2,"새 별 탄생")],V:[[-310,-120,0],[260,130,150]]};
       }},
      {n:"은하의 중심",k:"개념",h:"한가운데에 아주 무거운 블랙홀이 있어요",
       b:`<p>우리 은하 중심에는 태양 질량의 약 400만 배인 <b>초대질량 블랙홀</b>(<b>궁수자리 A*</b>)이 있어요. 주변 별들이 맹렬히 도는 궤도로 알아냈어요.</p><p>다만 은하 전체를 붙잡는 힘은 블랙홀 하나가 아니라, 은하 속 모든 별·가스·암흑 물질의 중력이에요.</p>`,
       r:`2022년 사건지평선망원경(EHT)이 궁수자리 A* 둘레의 뜨거운 가스 고리를 전파로 영상화했어요.`,
       scene:()=>{
         const g=part("cosmos3Galaxy","mw",-185,0,{w:210,d:210,h:46,kind:"bar",bh:1,spin:.25});
         const bh={id:"bh",x:130,y:-24,z:20,w:48,d:48,h:12,tone:"dark",...CYL};
         const st1={id:"st1",x:220,y:-70,z:26,w:18,d:18,h:12,tone:"sun",...CYL};
         const st2={id:"st2",x:95,y:76,z:26,w:18,d:18,h:12,tone:"acc",...CYL};
         const orb={p:seq(49,i=>[168+96*Math.cos(i*Math.PI/24),6+62*Math.sin(i*Math.PI/24),26]),tone:"sun"};
         const W=[{p:[[-140,-40,34],[110,-60,34]],tone:"mute"},{p:[[-140,40,34],[110,60,34]],tone:"mute"},orb];
         return {B:[g,bh,st1,st2],W,L:[under(g,"우리 은하 중심"),above(bh,"궁수자리 A*",{tone:"sun",dy:-34}),under(st2,"빠르게 도는 중심 별들")],V:[[-290,-130,0],[280,120,100]]};
       }},
      {n:"은하의 성장",k:"직접 해보기",h:"작은 은하들이 합쳐져 크게 자랐어요",
       b:`<p>큰 은하는 처음부터 한 번에 생기지 않았어요. 초기 우주의 <b>작은 은하들이 중력으로 합쳐지며</b> 점점 커졌어요.</p>`,
       c:S=>ctl(range("성장과 병합","grow",S.grow,0,3,1,GSTAGE[S.grow],"초기","지금"))+`<p>${["초기 우주에는 작고 가벼운 은하 조각들이 흩어져 있었어요.","가까운 조각들이 서로의 중력에 끌려 모여들어요.","가스가 부딪히며 새 별이 한꺼번에 태어나요.","합쳐져 큰 은하가 됐어요. 지금도 작은 위성 은하를 끌어들이고 있어요."][S.grow]}</p>`,
       r:`우리 은하 둘레에서도 궁수자리 왜소 은하 같은 작은 은하가 찢겨 흡수되는 흔적이 별의 흐름으로 관측돼요.`,
       scene:S=>{
         const pos=[[-220,-110],[-180,115],[185,-105],[210,100],[0,0]];
         if(S.grow<2){
           const k=S.grow===0?1:.48;
           const B=pos.map(([x,y],i)=>part("cosmos3Galaxy","dw"+i,x*k,y*k,{w:92,d:92,h:28,kind:"dwarf",seed:i+3}));
           const W=S.grow?B.slice(0,4).map(b=>({...link(b,B[4]),tone:"sun",arrow:1})):[];
           return {B,W,L:[above(B[4],S.grow?"중력으로 끌려오는 중":"작은 초기 은하들",{tone:"sun"}),under(B[1],"수십억 년에 걸쳐 합쳐져요")],V:[[-270,-160,0],[270,160,70]]};
         }
         if(S.grow===2){
           const a=part("cosmos3Galaxy","dw0",-48,-18,{w:155,d:155,h:38,kind:"irreg",m:"sun",spin:.5});
           const b=part("cosmos3Galaxy","dw1",52,22,{w:155,d:155,h:38,kind:"irreg",m:"acc",spin:1.7});
           return {B:[a,b],L:[above(a,"가스가 섞이며 새 별 탄생!",{tone:"sun"}),under(b,"모양이 일그러진 병합 중")],V:[[-210,-140,0],[210,140,80]]};
         }
         const bigG=part("cosmos3Galaxy","dw4",0,0,{w:240,d:240,h:48,kind:"bar",spin:.2});
         const s1=part("cosmos3Galaxy","dw0",-225,-85,{w:74,d:74,h:24,kind:"dwarf",seed:9});
         const s2=part("cosmos3Galaxy","dw3",225,85,{w:74,d:74,h:24,kind:"dwarf",seed:14});
         return {B:[bigG,s1,s2],W:[link(s1,bigG,{tone:"mute"}),link(s2,bigG,{tone:"mute"})],L:[above(bigG,"자라난 큰 은하",{tone:"ok"}),under(s2,"작은 위성 은하")],V:[[-270,-150,0],[270,150,80]]};
       }},
      {n:"이웃 안드로메다",k:"직접 해보기",h:"가장 가까운 큰 이웃이 다가오고 있어요",legend:"중력 가속을 단순 곡선으로 어림한 그림이에요.",
       b:`<p><b>안드로메다 은하</b>는 약 250만 광년 떨어진 이웃이에요. 지금 초속 약 110 km로 우리 은하 쪽으로 다가오고 있어요.</p>`,
       c:S=>{ const d=andDist(S.myr); return ctl(range("미래로 가 보기","myr",S.myr,0,50,5,S.myr?S.myr+"억 년 뒤":"지금","지금","50억 년 뒤"))+`<p>${d?`두 은하 사이가 약 <b>${num(d)}만 광년</b>이에요. 가까운 이웃끼리는 공간 팽창보다 서로 당기는 중력이 더 커요.`:"약 45억 년 뒤쯤 두 은하가 스치거나 합쳐져 더 큰 은하로 바뀔 수 있어요."}</p>`; },
       r:`최근 가이아 위성 등의 관측에서는 정면 충돌할지, 한 번 스쳐 지나갈지 아직 불확실성이 남아 있다고 봐요.`,
       scene:S=>{
         const d=andDist(S.myr), sep=d?45+d/250*145:24;
         const a=part("cosmos3Galaxy","mw",-sep,0,{w:175,d:175,h:40,kind:d?"bar":"irreg",spin:.2+S.myr*.04});
         const b=part("cosmos3Galaxy","m31",sep,0,{w:205,d:205,h:44,kind:d?"spiral":"irreg",m:"sun",spin:1.1-S.myr*.04});
         const W=d?[{p:[[-sep+96,0,22],[sep-108,0,22]],tone:"sun",arrow:1}]:[];
         return {B:[a,b],W,L:[under(a,"우리 은하"),under(b,"안드로메다"),{id:"ad",x:0,y:-10,z:52,dy:-30,text:d?`약 ${num(d)}만 광년`:"합쳐지는 중",tone:"sun"}],V:[[-295,-140,0],[305,140,90]]};
       }}
    ]
  };
})();

/* ═════════ 2. 은하들의 모임 (CLUSTER) ═════════ */
const CLUSTER=(()=>{
  const GRPS=[
    {name:"국부 은하군",cnt:"약 80개",size:"약 1,000만 광년",rich:1,gas:0,bar:22,desc:"작은 마을처럼 우리 은하와 안드로메다 둘레에 수십 개 은하가 모여 있어요."},
    {name:"처녀자리 은하단",cnt:"약 1,500개",size:"약 1,500만 광년",rich:2,gas:1,bar:105,desc:"우리에서 약 5,400만 광년 떨어진 가장 가까운 큰 은하단이에요."},
    {name:"머리털자리 은하단",cnt:"수천 개 이상",size:"약 2,000만 광년",rich:3,gas:1,bar:165,desc:"중심에 거대한 타원 은하가 있고 아주 빽빽하게 모인 대도시급 은하단이에요."}
  ];
  const LMEM=[
    {name:"우리 은하",dist:"기준 (0 광년)",kind:"bar",x:-155,y:10,w:116,desc:"우리가 사는 막대 나선 은하예요. 국부 은하군에서 두 번째로 커요."},
    {name:"안드로메다 (M31)",dist:"약 250만 광년",kind:"spiral",x:140,y:-35,w:136,desc:"국부 은하군에서 가장 큰 나선 은하예요. 맨눈으로도 희미하게 보여요."},
    {name:"삼각형자리 (M33)",dist:"약 270만 광년",kind:"spiral",x:195,y:105,w:90,desc:"안드로메다 곁을 도는 세 번째로 큰 나선 은하예요."},
    {name:"마젤란은하",dist:"약 16만~20만 광년",kind:"irreg",x:-205,y:118,w:76,desc:"우리 은하 둘레를 도는 불규칙 위성 은하예요. 남반구 밤하늘에 잘 보여요."}
  ];
  // 비리얼 속력 어림: R=2 Mpc, M=cm*1e14 태양 질량
  const virV=cm=>Math.sqrt(4.30091e-6*(cm*1e14)/2000);
  const SC=[
    {name:"태양계 (행성 궤도)",ly:"약 0.001광년",log:-3,desc:"빛이 해왕성까지 가는 데 약 4시간 걸려요."},
    {name:"가장 가까운 별",ly:"약 4.2광년",log:.62,desc:"태양계보다 약 4,000배 멀어요. 빛으로 4년이 넘어요."},
    {name:"우리 은하 지름",ly:"약 10만 광년",log:5,desc:"가까운 별까지 거리의 약 2만 4천 배예요."},
    {name:"국부 은하군",ly:"약 1,000만 광년",log:7,desc:"우리 은하 100개를 나란히 놓은 폭이에요."},
    {name:"처녀자리 은하단까지",ly:"약 5,400만 광년",log:7.73,desc:"지금 보는 빛은 공룡이 사라진 뒤 조금 지나 출발했어요."}
  ];
  const OBJS=[
    {name:"구슬 (1 cm)",sz:"1 cm",km:285,ref:"서울에서 대구쯤 거리예요."},
    {name:"탁구공 (4 cm)",sz:"4 cm",km:1140,ref:"서울에서 도쿄쯤 거리예요."},
    {name:"농구공 (24 cm)",sz:"24 cm",km:6850,ref:"지구 반지름보다 멀어요."}
  ];
  return {
    id:"cluster",title:"은하들의 모임",sub:"은하들이 중력으로 모여 무리와 은하단을 이루는 모습을 알아봐요.",
    legend:"은하와 별의 개수는 알아보기 쉽게 줄여 그렸어요.",
    key:"은하군 은하단 국부 은하군 처녀자리 은하 충돌 기조력 뜨거운 가스 X선 광년 눈금",
    init:()=>({step:0,grp:0,mem:0,col:0,cm:5,sc:2,obj:0}),
    enter:S=>{ S.col=0; },
    acts:{clash:S=>{ S.col=Math.min(100,S.col+5); if(S.col>=100) return false; }},
    goals:[["은하군과 은하단의 차이",0],["우리가 속한 국부 은하군",1],["은하 충돌과 모양 변화",2],["중력 웅덩이와 뜨거운 가스",3],["광년 눈금과 별 사이 빈 공간",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 모임",GRPS[S.grp].name,1],["모인 은하",GRPS[S.grp].cnt,0]];
      if(s===1) return [["고른 은하",LMEM[S.mem].name,1],["우리 은하에서",LMEM[S.mem].dist,0]];
      if(s===2) return [["진행",S.col+"%",0],["모습",S.col<25?"접근 중":S.col<75?"팔이 길게 늘어남":"하나로 합쳐짐",1]];
      if(s===3) return [["은하단 질량","태양 "+S.cm+"00조 배",0],["은하 평균 속력","약 "+num(virV(S.cm))+" km/s",1]];
      if(s===4) return [["가스 온도","수천만 K (X선)",1],["보이는 물질 중","별보다 가스가 훨씬 많아요",0]];
      if(s===5) return [["눈금 대상",SC[S.sc].name,1],["크기·거리",SC[S.sc].ly,0]];
      return [["줄인 태양",OBJS[S.obj].sz,0],["다음 별까지","약 "+num(OBJS[S.obj].km)+" km",1]];
    },
    steps:[
      {n:"무리와 은하단",k:"직접 해보기",h:"은하도 혼자 있지 않고 무리를 지어요",
       b:`<p>작은 마을과 대도시처럼 은하도 수십 개 모인 <b>은하군</b>과, 수백~수천 개가 모인 <b>은하단</b>을 이뤄요.</p>`,
       c:S=>ctl(picks("모임 크기","grp",["은하군","처녀자리 은하단","머리털자리 은하단"],S.grp))+`<p>${GRPS[S.grp].desc}</p>`,
       r:`은하단들은 중력으로 서로 묶여 있어, 안쪽 은하들은 우주 팽창에 휩쓸리지 않고 함께 머물러요.`,
       scene:S=>{
         const g=GRPS[S.grp];
         const cl=part("cosmos3Cluster","cl",-95,0,{w:150+g.rich*30,d:150+g.rich*30,h:60+g.rich*16,rich:g.rich,gas:g.gas,dm:1,seed:g.rich*5});
         const b=part("bar","cnt",210,0,{w:64,d:64,h:g.bar,m:g.rich===3?"sun":"acc",grow:1});
         return {B:[cl,b],L:[under(cl,g.name+" ("+g.size+")"),above(b,g.cnt,{tone:"sun"}),under(b,"은하 수 규모")],V:[[-240,-150,0],[260,150,185]]};
       }},
      {n:"국부 은하군",k:"직접 해보기",h:"우리 은하도 80여 개 이웃과 함께 살아요",
       b:`<p>우리 은하가 속한 <b>국부 은하군</b>은 지름 약 1,000만 광년이에요. 우리 은하와 안드로메다를 중심으로 작은 은하들이 모여 있어요.</p>`,
       c:S=>ctl(picks("구성원 보기","mem",LMEM.map(x=>x.name.split(" ")[0]),S.mem))+`<p>${LMEM[S.mem].desc}</p>`,
       r:`대부분은 어두운 왜소 은하라 새 망원경이 나올 때마다 구성원이 더 발견돼요.`,
       scene:S=>{
         const pad=part("pad","lg",0,20,{w:500,d:290,h:8});
         const B=[pad,...LMEM.map((m,i)=>part("cosmos3Galaxy","lm"+i,m.x,m.y,{w:m.w,d:m.w,h:32,kind:m.kind,m:i===S.mem?"sun":"acc",spin:i*.6}))];
         const sel=B[S.mem+1], W=S.mem?[link(B[1],sel,{tone:"sun"})]:[];
         return {B,W,L:[above(sel,LMEM[S.mem].name,{tone:"sun"}),under(pad,"국부 은하군 (지름 약 1,000만 광년)")],V:[[-270,-140,0],[270,180,80]]};
       }},
      {n:"은하 충돌",k:"직접 해보기",h:"가까이 스치면 팔이 길게 늘어나요",
       b:`<p>은하단 속 은하들은 서로 가까이 지나가며 중력으로 잡아당겨요. 슬라이더를 밀어 두 나선 은하를 부딪혀 보세요.</p>`,
       c:S=>ctl(range("충돌 진행","col",S.col,0,100,5,S.col+"%","멀리","합쳐짐")+GAP+playBtn("clash","충돌시키기",90))+`<p>${S.col<25?"두 은하가 서로의 중력에 이끌려 다가와요.":S.col<75?"잡아당기는 힘으로 별과 가스가 꼬리처럼 길게 늘어나고, 가스가 눌려 <b>새 별이 쏟아져 나와요.</b>":"수억~수십억 년 뒤에는 하나의 크고 둥근 타원 은하 모습으로 가라앉아요."}</p>`,
       r:`더듬이 은하(NGC 4038/4039)처럼 지금 막 부딪히는 중인 은하 쌍이 실제로 많이 찍혀요.`,
       scene:S=>{
         const t=S.col/100;
         if(t<.9){
           const sep=165*(1-t*.88), mid=t>=.25&&t<=.75;
           const a=part("cosmos3Galaxy","c1",-sep,-30*(1-t),{w:155,d:155,h:38,kind:mid?"irreg":"spiral",m:mid?"sun":"acc",spin:t*3});
           const b=part("cosmos3Galaxy","c2",sep,30*(1-t),{w:155,d:155,h:38,kind:mid?"irreg":"spiral",m:"teal",spin:2-t*3});
           const W=mid?[
             {p:[[-sep-40,-30,22],[-sep-130,-95,28],[-sep-180,-70,22]],tone:"sun"},
             {p:[[sep+40,30,22],[sep+130,95,28],[sep+180,70,22]],tone:"sun"}
           ]:[];
           return {B:[a,b],W,L:[above(a,mid?"기조력 꼬리와 별 탄생!":"은하 A",{tone:mid?"sun":"mute"}),under(b,"은하 B")],V:[[-260,-140,0],[260,140,80]]};
         }
         const m=part("cosmos3Galaxy","c1",0,0,{w:210,d:210,h:52,kind:"ellip",m:"sun",seed:19});
         return {B:[m],L:[above(m,"합쳐져 커진 타원 은하",{tone:"ok"}),under(m,"가스 대부분이 별로 바뀌었어요")],V:[[-220,-140,0],[220,140,80]]};
       }},
      {n:"중력의 웅덩이",k:"직접 해보기",h:"무거울수록 은하들이 더 빨리 움직여요",legend:SIM,
       b:`<p>은하단은 깊은 중력 웅덩이예요. 웅덩이가 깊을수록 안의 은하들이 <b>빠른 속력</b>으로 돌아다녀도 튕겨 나가지 않아요.</p>`,
       c:S=>ctl(range("은하단 총질량","cm",S.cm,1,10,1,"태양 "+S.cm+"00조 배","가벼움","아주 무거움"))+`<p>반지름 2 Mpc 기준으로 은하 평균 속력은 약 <b>${num(virV(S.cm))} km/s</b>예요. ${S.cm>=6?"실제 큰 은하단의 은하들이 초속 1,000 km 안팎으로 날아다녀요.":"보이는 별 질량만으로는 이 속력을 붙잡을 수 없어요."}</p>`,
       r:`1933년 프리츠 츠비키가 머리털자리 은하단의 빠른 은하 속력을 보고 처음 ‘보이지 않는 질량’을 떠올렸어요. 정체는 아직 몰라요.`,
       scene:S=>{
         const v=virV(S.cm), rich=S.cm>6?3:S.cm>3?2:1;
         const cl=part("cosmos3Cluster","cl",-105,0,{w:170+S.cm*5,d:170+S.cm*5,h:68+S.cm*2,rich,dm:1,gas:1,seed:12});
         const bar=part("bar","sp",210,0,{w:64,d:64,h:Math.max(18,v/1500*165),m:v>1000?"sun":"acc",grow:1});
         return {B:[cl,bar],L:[under(cl,"은하단 중력 웅덩이"),above(bar,"약 "+num(v)+" km/s",{tone:"sun"}),under(bar,"은하 평균 속력")],V:[[-250,-145,0],[270,145,185]]};
       }},
      {n:"뜨거운 가스",k:"개념",h:"은하 사이 빈틈이 뜨거운 가스로 가득해요",legend:"큰 은하단의 대략적인 질량 비율 예시예요.",
       b:`<p>은하단 속 은하들 사이는 텅 비어 있지 않아요. 수천만 도의 <b>뜨거운 가스</b>가 가득 차 있어 X선 망원경으로 밝게 빛나요.</p><p>놀랍게도 보통 물질만 따지면 은하 속 별보다 이 뜨거운 가스가 <b>몇 배나 더 무거워요.</b></p>`,
       r:`그래도 전체 질량의 약 85%는 빛을 내지 않는 암흑 물질로 추정돼요. 암흑 물질의 정체는 아직 몰라요.`,
       scene:()=>{
         const cl=part("cosmos3Cluster","cl",-185,0,{w:205,d:205,h:82,rich:3,gas:1,dm:1,seed:21});
         const b1=part("bar","m1",45,55,{w:50,d:50,h:12,m:"sun",grow:1});
         const b2=part("bar","m2",150,-5,{w:50,d:50,h:34,m:"bad",grow:1});
         const b3=part("bar","m3",255,-65,{w:50,d:50,h:168,m:"violet",grow:1});
         return {B:[cl,b1,b2,b3],L:[under(cl,"X선 뜨거운 가스"),under(b1,"별 약 2%"),above(b2,"가스 약 13%",{tone:"sun"}),above(b3,"암흑 물질 약 85%",{tone:"mute"})],V:[[-295,-140,0],[320,145,190]]};
       }},
      {n:"크기 눈금",k:"직접 해보기",h:"광년 눈금으로 우주 계단을 올라가 봐요",legend:"기둥 높이는 10배 커질 때마다 한 칸씩 올라가는 눈금이에요.",
       b:`<p>태양계에서 은하단까지는 크기가 너무 달라 한 자에 그릴 수 없어요. 한 계단씩 올라가며 몇 배 차이인지 비교해 봐요.</p>`,
       c:S=>{ const cur=SC[S.sc], ratio=10**(cur.log-SC[2].log); const cmp=S.sc===2?"기준 크기예요.":S.sc>2?`우리 은하의 약 <b>${num(ratio)}배</b>예요.`:`우리 은하의 <b>${big(1/ratio)}분의 1</b>이에요.`; return ctl(range("우주 눈금","sc",S.sc,0,4,1,cur.name,"태양계","은하단"))+`<p>${cur.desc} ${cmp}</p>`; },
       scene:S=>{
         const vals=SC.map(x=>x.log+4), B=chart(vals,{x:-230,y:20,sp:76,w:46,d:54,unit:14,id:"sc",tone:i=>i===S.sc?"sun":"acc"});
         const obj=S.sc<2?part("globe","ic",230,-30,{w:76,d:76,h:98}):S.sc===2?part("cosmos3Galaxy","ic",230,-30,{w:128,d:128,h:32,kind:"bar"}):part("cosmos3Cluster","ic",230,-30,{w:148,d:148,h:64,rich:S.sc-1,gas:S.sc===4?1:0,dm:1});
         return {B:[...B,obj],L:[above(B[S.sc],SC[S.sc].ly,{tone:"sun"}),under(obj,SC[S.sc].name)],V:[[-270,-120,0],[310,120,185]]};
       }},
      {n:"별도 부딪힐까",k:"직접 해보기",h:"은하가 부딪혀도 별끼리는 거의 안 부딪혀요",legend:SIM,
       b:`<p>태양 지름은 약 140만 km지만 가장 가까운 별은 약 40조 km 떨어져 있어요. 지름의 약 <b>2,850만 배</b>나 비어 있어요.</p>`,
       c:S=>{ const o=OBJS[S.obj]; return ctl(picks("태양을 줄여 보면","obj",OBJS.map(x=>x.name),S.obj))+`<p>가장 가까운 별까지 약 <b>${num(o.km)} km</b>예요. ${o.ref} 은하가 부딪혀도 별들은 빈틈을 쑥 지나가요.</p>`; },
       r:`별끼리는 거의 안 부딪히지만, 넓게 퍼진 가스 구름은 서로 부딪혀 압축되면서 새 별이 많이 태어나요.`,
       scene:S=>{
         const o=OBJS[S.obj], r=10+S.obj*6;
         const a={id:"s1",x:-260-r,y:-r,z:24,w:r*2,d:r*2,h:r*1.6,tone:"sun",...CYL};
         const b={id:"s2",x:250-r,y:-r,z:24,w:r*2,d:r*2,h:r*1.6,tone:"acc",...CYL};
         const W=[{p:[[-260+r+8,0,28],[250-r-8,0,28]],tone:"solid",arrow:1}];
         return {B:[a,b],W,L:[under(a,"태양 ("+o.sz+")"),under(b,"이웃 별"),{id:"dk",x:0,y:-14,z:36,dy:-30,text:`빈 공간 약 ${num(o.km)} km`,tone:"sun"}],V:[[-300,-90,0],[300,90,90]]};
       }}
    ]
  };
})();

/* ═════════ 3. 기존 레슨 KEEP["expand"] 7~8단계로 늘리기 ═════════ */
{
  const at=(u,v,k=0)=>[u/(2*C)-v+k,-u/(2*C)-v+k,0];
  const flat=(id,ps,tone="",z=0,t=5)=>prism(id,ps.map(([u,v])=>at(u,v,z).slice(0,2)),{axis:"z",z,t,tone});
  const dot=(id,u,v,r,tone="",z=0,t=6)=>flat(id,circleP(r>30?48:24).map(([a,b])=>[u+2*r*a,v+2*r*b]),tone,z,t);
  const rect=(id,u,v,w,h,tone="",z=0,t=5)=>flat(id,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],tone,z,t);
  const ln=(ps,tone="solid",o={})=>({p:ps.map(([u,v])=>at(u,v)),tone,...o});
  const pl=(id,u,v,text,o={})=>{ const [x,y]=at(u,v); return {id,x,y,z:0,dy:0,text,...o}; };
  const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>at(...p));
  const H0=70, PULL=220; // 가까운 이웃 은하끼리 중력으로 당기는 속력 어림(km/s)
  const HM=[
    {name:"초기 우주 빛 (CMB)",H:67.4,err:.5,desc:"우주 배경 복사 관측과 표준 우주 모형으로 계산한 값이에요."},
    {name:"앱 기준값",H:70.0,err:0,desc:"두 관측 사이쯤이라 이 앱의 계산 기준으로 놓은 값이에요."},
    {name:"거리 사다리 (초신성)",H:73.0,err:1.0,desc:"가까운 세페이드와 Ia형 초신성을 직접 이어 재어 얻은 값이에요."}
  ];
  more(KEEP["expand"],{
    init:{ed:2,hm:0},
    goals:[["가까우면 중력이 팽창을 이겨요",0],["방법마다 조금 다른 허블 상수",1]],
    steps:[
      {n:"가까운 이웃",k:"직접 해보기",h:"가까운 곳에서는 중력이 팽창을 이겨요",legend:"허블 상수 70 km/s/Mpc, 이웃 중력 당김 220 km/s로 놓은 모형이에요.",
       b:`<p>우주가 커진다면서 왜 안드로메다 은하는 다가올까요? 가까운 곳에서는 서로 당기는 <b>중력</b>이 공간 팽창보다 훨씬 세요.</p>`,
       c:S=>{ const vh=H0*S.ed, net=vh-PULL; return ctl(range("은하까지의 거리","ed",S.ed,1,40,1,S.ed+" Mpc","1 Mpc (아주 가까움)","40 Mpc (멂)"))+`<p>팽창 속도 <b>${num(vh)} km/s</b>, 중력 당김 약 ${PULL} km/s예요. ${net<0?`중력이 더 커서 초속 약 <b>${num(-net)} km</b>로 다가와요.`:`거리가 멀어져 팽창이 이겨요. 초속 약 <b>${num(net)} km</b>로 멀어져요.`}</p>`; },
       r:`지구와 태양 사이, 우리 은하 안의 별들은 중력으로 단단히 묶여 있어 우주와 함께 커지지 않아요.`,
       hud:S=>{ const vh=H0*S.ed; return [["팽창 속도",num(vh)+" km/s",1],["이기는 쪽",vh<PULL?"중력이 더 커요":"팽창이 더 커요",1]]; },
       scene:S=>{
         const vh=H0*S.ed, net=vh-PULL, gx=-55+(S.ed-1)*5.8;
         const wExp=Math.min(110,vh/2800*110+16), wGrav=52;
         const B=[dot("mw",-205,0,18,"sun",6),dot("tg",gx,0,15,net<0?"acc":"bad",6)];
         const W=[
           ln([[-205,0],[gx,0]],"mute"),
           ln([[gx,28],[gx+wExp,28]],"bad",{arrow:1,over:1}),
           ln([[gx,-28],[gx-wGrav,-28]],"acc",{arrow:1,over:1})
         ];
         const L=[pl("l0",-205,58,"우리 은하",{tone:"mute"}),pl("l1",gx,64,`팽창 +${num(vh)}`,{tone:"sun"}),pl("l2",gx,-64,`중력 −${PULL}`,{tone:"mute"})];
         return {B,W,L,V:box(-250,-105,275,105)};
       }},
      {n:"허블 긴장",k:"직접 해보기",h:"재는 방법에 따라 값이 조금 달라요",legend:"대표 관측값(약 67.4와 73.0 km/s/Mpc)을 비교했어요.",
       b:`<p>허블 상수는 초기 우주의 빛으로 구한 값과, 가까운 은하의 거리 사다리로 잰 값이 <b>약 8%</b> 어긋나요. 이걸 <b>허블 긴장</b>이라고 해요.</p>`,
       c:S=>{ const m=HM[S.hm]; return ctl(picks("어느 값으로 볼까요?","hm",["초기 우주 (67.4)","기준값 (70)","거리 사다리 (73.0)"],S.hm))+`<p>${m.desc} 300 Mpc 은하 속도는 <b>${num(m.H*300)} km/s</b>, 되감은 시간은 약 <b>${Math.round(9778/m.H)}억 년</b>이에요.</p>`; },
       r:`측정 오차가 숨어 있는지, 아직 모르는 우주 물리 법칙이 있는지 <b>아직 답을 몰라요.</b> 여러 망원경이 검증 중이에요.`,
       hud:S=>{ const m=HM[S.hm]; return [["허블 상수",m.H+" km/s/Mpc",1],["되감은 시간","약 "+Math.round(9778/m.H)+"억 년",0]]; },
       scene:S=>{
         const U=h=>-210+(h-64)/(76-64)*420, m=HM[S.hm];
         const B=[], W=[ln([[-215,-55],[215,-55]],"solid",{arrow:1})], L=[pl("lx",0,-92,"허블 상수 (km/s/Mpc)",{tone:"mute"})];
         HM.forEach((x,i)=>{
           const u=U(x.H), v=62-i*42, on=i===S.hm;
           B.push(dot("hm"+i,u,v,on?13:9,on?"sun":i===0?"acc":"bad",6));
           if(x.err) W.push(ln([[U(x.H-x.err),v],[U(x.H+x.err),v]],on?"sun":"solid",{over:1}));
           L.push(pl("lh"+i,u+(i===2?34:i===0?-34:0),v+30,`${x.H}`,{tone:on?"sun":"mute"}));
         });
         W.push(ln([[U(m.H),-55],[U(m.H),62-S.hm*42]],""));
         return {B,W,L,V:box(-245,-115,245,115)};
       }}
    ]
  });
}

/* ═════════ 4. 기존 레슨 KEEP["dark"] 7~8단계로 늘리기 ═════════ */
{
  const at=(u,v,k=0)=>[u/(2*C)-v+k,-u/(2*C)-v+k,0];
  const flat=(id,ps,tone="",z=0,t=5)=>prism(id,ps.map(([u,v])=>at(u,v,z).slice(0,2)),{axis:"z",z,t,tone});
  const dot=(id,u,v,r,tone="",z=0,t=6)=>flat(id,circleP(r>30?48:24).map(([a,b])=>[u+2*r*a,v+2*r*b]),tone,z,t);
  const rect=(id,u,v,w,h,tone="",z=0,t=5)=>flat(id,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],tone,z,t);
  const ln=(ps,tone="solid",o={})=>({p:ps.map(([u,v])=>at(u,v)),tone,...o});
  const pl=(id,u,v,text,o={})=>{ const [x,y]=at(u,v); return {id,x,y,z:0,dy:0,text,...o}; };
  const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>at(...p));
  const LAY=[
    {name:"보통 빛 (은하)",desc:"두 은하단의 은하들은 서로 거의 부딪히지 않고 양옆으로 통과했어요."},
    {name:"X선 (뜨거운 가스)",desc:"보이는 물질의 대부분인 뜨거운 가스는 충돌해 가운데에 멈춰 있어요."},
    {name:"중력 렌즈 (총질량)",desc:"중력 렌즈로 잰 총질량의 중심은 가스가 아니라 양옆 은하들 쪽에 있어요."},
    {name:"모두 겹쳐 보기",desc:"가스와 총질량이 갈라졌어요. 서로 안 부딪히는 보이지 않는 물질의 강한 단서예요."}
  ];
  const HYP=[
    {name:"암흑 물질 입자",scores:[3,3,3],desc:"은하 회전, 충돌 은하단, 초기 우주 관측을 한꺼번에 잘 설명해요. 하지만 입자는 아직 찾지 못했어요."},
    {name:"중력 법칙 수정",scores:[3,1,1],desc:"은하 회전 그래프는 아주 잘 맞춰요. 하지만 충돌 은하단과 초기 우주 무늬까지 설명하기는 아직 어려워요."},
    {name:"어두운 보통 천체",scores:[2,2,1],desc:"어두운 별이나 작은 블랙홀을 찾아봤지만, 모자란 질량을 모두 채우기엔 수가 부족한 것으로 나타났어요."}
  ];
  const CRIT=["은하 회전","충돌 은하단","초기 우주"];
  more(KEEP["dark"],{
    init:{layer:3,hyp:0},
    goals:[["충돌 은하단이 보여 준 단서",0],["암흑 물질이 아닌 다른 가설들",1]],
    steps:[
      {n:"충돌 은하단",k:"직접 해보기",h:"부딪히자 가스와 질량 중심이 갈라졌어요",legend:"총알 은하단 관측을 단순화해 그린 그림이에요.",
       b:`<p>두 은하단이 빠른 속도로 부딪힌 <b>총알 은하단</b>을 여러 빛으로 나눠 봤어요. 보이는 가스와 중력의 중심이 따로 놀아요.</p>`,
       c:S=>ctl(picks("보는 방법","layer",["보통 빛","X선 가스","중력 렌즈","모두 겹치기"],S.layer))+`<p>${LAY[S.layer].desc}</p>`,
       r:`관측 사실은 ‘가스와 총질량 중심의 분리’예요. 이를 암흑 물질로 설명하지만, 그 정체는 아직 몰라요.`,
       hud:S=>[["관측 방식",LAY[S.layer].name,1],["가장 무거운 곳",S.layer===1?"가운데 (가스)":"양옆 (총질량 중심)",1]],
       scene:S=>{
         const showG=S.layer===0||S.layer===3, showX=S.layer===1||S.layer===3, showM=S.layer===2||S.layer===3;
         const B=[], W=[], L=[];
         if(showM){ B.push(dot("m1",-145,0,58,"acc",0,4),dot("m2",145,0,58,"acc",0,4)); L.push(pl("lm1",-145,84,"총질량 중심",{tone:"sun"}),pl("lm2",145,84,"총질량 중심",{tone:"sun"})); }
         if(showX){ B.push(dot("x1",-42,0,38,"bad",6,5),dot("x2",48,0,32,"bad",6,5)); L.push(pl("lx",4,-68,"멈춘 뜨거운 가스 (X선)",{tone:"mute"})); }
         if(showG){
           [[-170,22],[-135,-24],[-118,16],[122,-18],[152,22],[176,-12]].forEach(([u,v],i)=>B.push(dot("gg"+i,u,v,7,"sun",12,5)));
           if(!showM) L.push(pl("lg1",-145,62,"통과한 은하들",{tone:"sun"}),pl("lg2",145,62,"통과한 은하들",{tone:"sun"}));
         }
         W.push(ln([[-90,-98],[-185,-98]],"solid",{arrow:1}),ln([[90,-98],[185,-98]],"solid",{arrow:1}));
         return {B,W,L,V:box(-240,-125,240,115)};
       }},
      {n:"다른 설명들",k:"직접 해보기",h:"보이지 않는 물질이 아니라면 어떨까요?",legend:"관측과 가설의 일치 정도를 단순화해 견준 그림이에요.",
       b:`<p>암흑 물질은 아직 직접 잡지 못한 <b>가설</b>이에요. 그래서 중력 법칙을 고치거나 어두운 천체를 찾는 <b>다른 설명</b>도 함께 연구해요.</p>`,
       c:S=>{ const h=HYP[S.hyp]; return ctl(picks("가설 고르기","hyp",HYP.map(x=>x.name),S.hyp))+`<p>${h.desc}</p>`; },
       r:`과학에서는 관측 사실과 가설을 나눠서 봐요. 어느 쪽이든 확실한 증거가 나올 때까지 실험과 관측을 계속해요.`,
       hud:S=>[["고른 가설",HYP[S.hyp].name,1],["현재 상태","정체 미상 · 검증 중",0]],
       scene:S=>{
         const h=HYP[S.hyp], tag=["","어려움","부분 설명","잘 설명"], tn=["","bad","sun","acc"];
         const B=[], L=[], W=[ln([[-235,-85],[235,-85]],"solid")];
         h.scores.forEach((sc,i)=>{
           const u=-165+i*165, hh=sc*48;
           B.push(rect("hb"+i,u-32,-85,64,hh,tn[sc],0,8));
           L.push(pl("hc"+i,u,-114,CRIT[i],{tone:"mute"}),pl("hs"+i,u,-85+hh+26,tag[sc],{tone:sc===3?"sun":"mute"}));
         });
         return {B,W,L,V:box(-260,-135,260,115)};
       }}
    ]
  });
}

/* ═════════ 5. 중력이 빛을 휘게 해요 (LENS) ═════════ */
const LENS=(()=>{
  // 아인슈타인 굴절각: 태양 가장자리 1.75초각 × (질량배 / 거리배)
  const alpha=(m,b)=>1.75*m/b;
  // 은하단 고리 반지름 θ(초각) → 안쪽 질량(조 태양 질량, θ² 비례 모형)
  const cMass=th=>Math.round(15*(th/10)**2);
  // 미시중력렌즈 증폭률 공식 A(u) = (u²+2) / (u √(u²+4)), 최소 거리 u0=0.35
  const uDist=t=>Math.hypot(.35,t), amp=u=>(u*u+2)/(u*Math.sqrt(u*u+4));
  return {
    id:"lens",title:"중력이 빛을 휘게 해요",sub:"무거운 천체 곁을 지나는 빛이 돋보기처럼 휘어지는 원리와 쓰임을 알아봐요.",
    legend:"빛의 꺾임과 천체 크기는 알아보기 쉽게 과장해 그렸어요.",
    key:"중력 렌즈 아인슈타인 고리 호 다중상 굴절각 질량 측정 미시중력렌즈 천연 망원경",
    init:()=>({step:0,lt:1,off:0,lm:1,lb:1,th:20,mt:-1.6,mag:8}),
    enter:S=>{ S.mt=-1.6; },
    acts:{micro:(S,dt)=>{ S.mt+=dt*.9; if(S.mt>2) S.mt=-2; }},
    goals:[["중력으로 빛이 휘는 이유",0],["유리 렌즈와 중력 렌즈의 차이",1],["정렬에 따른 고리와 호 모양",2],["휘는 각도와 질량 측정",3],["미시중력렌즈와 천연 망원경",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["빛을 휘게 하는 것","큰 질량의 중력",1],["보이는 자리","실제보다 바깥쪽",0]];
      if(s===1) return [["렌즈 종류",S.lt?"중력 렌즈":"유리 돋보기",1],["더 많이 꺾이는 곳",S.lt?"가운데에 가까울수록":"가장자리일수록",0]];
      if(s===2) return [["뒤 은하 배치",S.off===0?"딱 일직선":S.off<=4?"조금 어긋남":"많이 어긋남",0],["보이는 모양",S.off===0?"아인슈타인 고리":S.off<=4?"휘어진 호·여러 조각":"살짝 휜 은하",1]];
      if(s===3) return [["질량 / 거리",`태양 ${S.lm}배 / ${S.lb.toFixed(1)}배`,0],["휘는 각도",alpha(S.lm,S.lb).toFixed(2)+" 초각",1]];
      if(s===4) return [["고리 반지름",S.th+"초각",0],["렌즈로 잰 질량","태양 약 "+num(cMass(S.th))+"조 배",1]];
      if(s===5){ const a=amp(uDist(S.mt)); return [["앞 별 위치",S.mt.toFixed(1),0],["배경 별 밝기",a.toFixed(2)+"배",1]]; }
      return [["렌즈 확대",S.mag+"배",1],["관측 결과",S.mag>=5?"먼 초기 은하 포착!":"너무 어두워요",1]];
    },
    steps:[
      {n:"휘는 빛길",k:"개념",h:"무거운 천체 곁에서 빛도 방향이 꺾여요",
       b:`<p>팽팽한 천 위에 무거운 공을 올리면 굴러가던 구슬이 안쪽으로 휘어요. 빛도 큰 질량 곁을 지나면 휘어져요. 이게 <b>중력 렌즈</b>예요.</p><p>중력이 시공간을 휘게 하는 원리는 상대성 이론(rel) 앱에서 더 자세히 다뤄요.</p>`,
       r:`1919년 개기일식 때 태양 곁 별빛이 약 1.75초각 휜 것을 관측해 아인슈타인의 예측을 처음 확인했어요.`,
       scene:()=>{
         const src=part("cosmos3Galaxy","src",-270,0,{w:105,d:105,h:28,kind:"spiral",m:"sun"});
         const cl=part("cosmos3Cluster","mid",0,0,{w:150,d:150,h:64,rich:2,dm:1});
         const obs=part("cosmos3Scope","obs",265,0,{kind:"space"});
         const W=[
           {p:[[-225,0,22],[-10,-115,28],[220,0,40]],tone:"sun",arrow:1},
           {p:[[-225,0,22],[-10,115,28],[220,0,40]],tone:"sun",arrow:1},
           {p:[[220,0,40],[-180,-165,36]],tone:"mute"}
         ];
         return {B:[src,cl,obs],W,L:[under(src,"먼 은하 (실제 자리)"),above(cl,"무거운 은하단",{tone:"sun"}),under(obs,"망원경"),{id:"ap",x:-175,y:-165,z:36,dy:-24,text:"여기서 온 것처럼 보여요",tone:"mute"}],V:[[-320,-180,0],[320,140,110]]};
       }},
      {n:"우주 돋보기",k:"직접 해보기",h:"유리 렌즈와 달리 안쪽 빛이 더 꺾여요",
       b:`<p>유리 돋보기는 가장자리가 두껍거나 기울어 빛을 한 점에 모아요. 반면 중력 렌즈는 <b>질량에 가까울수록</b> 더 세게 꺾여요.</p>`,
       c:S=>ctl(picks("렌즈 비교","lt",["유리 돋보기","중력 렌즈"],S.lt))+`<p>${S.lt?"가까이 스친 빛은 크게 꺾이고 멀리 지난 빛은 덜 꺾여요. 그래서 초점이 한 점이 아니라 고리나 호로 번져요.":"가장자리 빛이 더 크게 꺾여 모두 한 초점에 깔끔하게 모여요."}</p>`,
       r:`와인잔 바닥을 통해 촛불을 보면 고리나 호처럼 휘어 보여요. 중력 렌즈와 빛이 꺾이는 모양이 아주 비슷해요.`,
       scene:S=>{
         const mid=S.lt?part("cosmos3Cluster","ln",0,0,{w:135,d:135,h:56,rich:2,dm:1}):{id:"gl",x:-16,y:-110,z:8,w:32,d:220,h:54,tone:"acc",...CYL};
         const obs=part("cosmos3Scope","obs",260,0,{kind:"space"});
         const rays=S.lt
           ?[[-120,-85],[-62,-18],[62,18],[120,85]].map(([y0,y1])=>({p:[[-280,y0,34],[0,y0,34],[215,y1,34]],tone:Math.abs(y0)<80?"sun":"acc",arrow:1}))
           :[-115,-58,58,115].map(y0=>({p:[[-280,y0,34],[0,y0,34],[215,0,34]],tone:"sun",arrow:1}));
         return {B:[mid,obs],W:rays,L:[above(mid,S.lt?"중력 렌즈 (안쪽이 강함)":"유리 돋보기 (한 초점)",{tone:"sun"}),under(obs,"관측자")],V:[[-295,-145,0],[310,145,105]]};
       }},
      {n:"줄 맞추기",k:"직접 해보기",h:"일직선이면 고리, 어긋나면 호가 돼요",
       b:`<p>뒤 은하, 앞 은하단, 우리 망원경이 <b>딱 일직선</b>이면 빛이 사방에서 모여 고리로 보여요. 조금만 어긋나도 호나 여러 조각으로 갈라져요.</p>`,
       c:S=>ctl(range("뒤 은하 어긋남","off",S.off,0,10,1,S.off?S.off+"단계":"일직선","일직선","많이 어긋남"))+`<p>${S.off===0?"빛이 모든 방향으로 똑같이 휘어 둥근 <b>아인슈타인 고리</b>가 생겨요.":S.off<=4?"길게 늘어난 밝은 <b>호</b>와 여러 조각으로 나뉘어 보여요.":"한쪽 빛만 약하게 휘어져 모양이 살짝 늘어나 보여요."}</p>`,
       r:`은하단 사진 곳곳에 보이는 둥근 호들은 배경 은하가 중력 렌즈로 길게 늘어난 모습이에요.`,
       scene:S=>{
         const yOff=-S.off*13;
         const src=part("cosmos3Galaxy","src",-255,yOff,{w:88,d:88,h:26,kind:"spiral",m:"sun"});
         const cl=part("cosmos3Cluster","mid",-45,0,{w:145,d:145,h:62,rich:2,dm:1,lens:S.off<=4?1:0});
         const mon=part("monitor","mon",215,0,{w:150,d:62,h:126,text:S.off===0?"고리":S.off<=4?"호·다중상":"약한 휨",fs:19,st:S.off<=4?"ok":"busy"});
         const W=[
           {p:[[-215,yOff,22],[-45,-95+yOff*.2,28],[145,0,46]],tone:"sun"},
           {p:[[-215,yOff,22],[-45,95+yOff*.2,28],[145,0,46]],tone:S.off>4?"mute":"sun"}
         ];
         return {B:[src,cl,mon],W,L:[above(src,"뒤 은하",{tone:"mute"}),under(cl,"앞 은하단"),above(mon,S.off===0?"아인슈타인 고리":S.off<=4?"늘어난 호":"살짝 휜 모습",{tone:"sun"})],V:[[-305,-160,0],[295,130,140]]};
       }},
      {n:"휘는 각도",k:"직접 해보기",h:"무거울수록, 가까이 스칠수록 크게 휘어요",legend:SIM,
       b:`<p>질량이 클수록, 빛이 천체에 가까이 스칠수록 꺾이는 각도가 커져요. 태양 가장자리를 스치는 빛은 <b>1.75초각</b> 휘어요.</p>`,
       c:S=>{ const a=alpha(S.lm,S.lb); return ctl(range("천체 질량 (태양 기준)","lm",S.lm,1,10,1,S.lm+"배","1배","10배")+range("스치는 거리 (태양 반지름)","lb",S.lb,1,5,.5,S.lb.toFixed(1)+"배","가까이","멀리"))+`<p>1.75 × ${S.lm} ÷ ${S.lb.toFixed(1)} = <b>${a.toFixed(2)}초각</b>이에요. ${S.lm===1&&S.lb===1?"1919년 일식에서 잰 바로 그 각도예요.":"거리가 2배 멀어지면 각도는 절반으로 줄어요."}</p>`; },
       r:`은하 하나는 태양 수천억 배 질량이라 몇 초각, 거대한 은하단은 수십 초각까지 빛을 휘게 해요.`,
       scene:S=>{
         const a=alpha(S.lm,S.lb), r=18+S.lm*2.4, gap=24+S.lb*20, bend=Math.min(130,a*7.5);
         const star={id:"st",x:-120-r,y:-r,z:12,w:r*2,d:r*2,h:28,tone:"sun",...CYL};
         const bar=part("bar","ang",220,0,{w:60,d:60,h:Math.max(10,Math.min(175,a*10)),m:"acc",grow:1});
         const W=[
           {p:[[-295,-gap,26],[-120,-gap,26],[95,-gap+bend,26]],tone:"sun",arrow:1},
           {p:[[-120,-gap,26],[95,-gap,26]],tone:"mute"}
         ];
         return {B:[star,bar],W,L:[under(star,`태양 ${S.lm}배`),above(bar,a.toFixed(2)+"초각",{tone:"sun"}),under(bar,"꺾인 각도")],V:[[-305,-145,0],[275,130,190]]};
       }},
      {n:"질량 저울",k:"직접 해보기",h:"고리 크기로 보이지 않는 질량을 재요",legend:SIM,
       b:`<p>고리 반지름이 클수록 앞 은하단이 더 무거워요. 같은 거리라면 고리가 <b>2배</b> 커질 때 안쪽 질량은 <b>4배</b>가 돼요.</p>`,
       c:S=>{ const m=cMass(S.th), vis=Math.round(m*.15); return ctl(range("고리 반지름 관측값","th",S.th,10,40,5,S.th+"초각","10초각","40초각"))+`<p>렌즈로 잰 총질량은 태양 약 <b>${num(m)}조 배</b>예요. 보이는 별·가스(${num(vis)}조 배)보다 훨씬 커서 모자란 몫이 드러나요.</p>`; },
       r:`렌즈 질량 측정은 빛을 내지 않는 물질까지 모두 재요. 남는 몫을 암흑 물질로 보지만 정체는 아직 몰라요.`,
       scene:S=>{
         const m=cMass(S.th), vis=m*.15, rad=58+S.th*1.7;
         const cl=part("cosmos3Cluster","cl",-145,0,{w:155,d:155,h:66,rich:3,dm:1,lens:1});
         const b1=part("bar","vis",95,45,{w:54,d:54,h:Math.max(10,vis*.75),m:"sun",grow:1});
         const b2=part("bar","tot",245,-40,{w:54,d:54,h:Math.max(14,m*.72),m:"violet",grow:1});
         const W=[{p:seq(49,i=>[-145+rad*Math.cos(i*Math.PI/24),rad*Math.sin(i*Math.PI/24),32]),tone:"sun",over:1}];
         return {B:[cl,b1,b2],W,L:[under(cl,"고리 "+S.th+"초각"),under(b1,"보이는 질량"),above(b2,`총 ${num(m)}조 배`,{tone:"sun"})],V:[[-270,-140,0],[295,140,195]]};
       }},
      {n:"잠깐 밝아짐",k:"직접 해보기",h:"작은 별이 앞을 지나가면 잠깐 밝아져요",legend:SIM,
       b:`<p>은하가 아니라 별 하나가 다른 별 앞을 스쳐도 빛이 모여요. 고리는 너무 작아 안 보이지만, 뒤 별이 <b>며칠~몇 주 동안 밝아져요.</b></p>`,
       c:S=>{ const a=amp(uDist(S.mt)); return ctl(range("앞 별의 자리","mt",S.mt,-2,2,.1,S.mt===0?"정면 통과":S.mt.toFixed(1),"왼쪽","오른쪽")+GAP+playBtn("micro","지나가게 하기",16))+`<p>뒤 별 밝기가 평소보다 <b>${a.toFixed(2)}배</b>로 올라가요. 이것이 <b>미시중력렌즈</b>예요.</p>`; },
       r:`빛이 거의 안 나오는 떠돌이 행성이나 작은 블랙홀도 이 깜빡임으로 찾아낼 수 있어요.`,
       scene:S=>{
         const a=amp(uDist(S.mt)), bx=-165, mx=bx+S.mt*52;
         const bg={id:"bg",x:bx-14,y:-75-14,z:18,w:28,d:28,h:18,tone:"sun",...CYL};
         const fg={id:"fg",x:mx-9,y:-75-9,z:42,w:18,d:18,h:14,tone:"dark",...CYL};
         const data=seq(25,i=>{ const t=-2+i/24*4; return (amp(uDist(t))-1)/2.2; });
         const mon=part("monitor","gr",155,10,{w:200,d:68,h:145,data,st:a>2?"ok":"busy"});
         const W=[{p:[[bx-115,-75,48],[bx+115,-75,48]],tone:"mute",arrow:1}];
         return {B:[bg,fg,mon],W,L:[above(bg,"뒤 별 ("+a.toFixed(1)+"배)",{tone:"sun"}),under(bg,"앞 별이 스쳐 지나가요"),under(mon,"밝기 변화 그래프")],V:[[-285,-135,0],[275,130,165]]};
       }},
      {n:"천연 망원경",k:"직접 해보기",h:"은하단 돋보기로 아주 먼 초기 은하를 봐요",legend:SIM,
       b:`<p>130억 년 전 태어난 초기 은하는 너무 어두워 큰 망원경도 보기 힘들어요. 앞 은하단이 빛을 모아 주면 <b>천연 망원경</b>이 돼요.</p>`,
       c:S=>ctl(range("중력 렌즈 확대 배율","mag",S.mag,1,20,1,S.mag+"배","렌즈 없음 (1배)","20배 확대"))+`<p>들어오는 빛이 <b>${S.mag}배</b> 늘어나요. ${S.mag>=5?"잡음 위로 신호가 또렷이 떠올라 아주 먼 초기 은하를 연구할 수 있어요.":"신호가 배경 잡음에 묻혀 거의 보이지 않아요."}</p>`,
       r:`제임스 웹 우주 망원경이 찍은 가장 먼 은하와 별 중 많은 수가 거대한 은하단의 중력 렌즈 도움을 받았어요.`,
       scene:S=>{
         const ok=S.mag>=5;
         const src=part("cosmos3Galaxy","far",-285,0,{w:74,d:74,h:24,kind:"dwarf",m:"sun"});
         const cl=part("cosmos3Cluster","cl",-90,0,{w:145,d:145,h:62,rich:S.mag>1?3:1,dm:S.mag>1?1:0,lens:S.mag>=5?1:0});
         const sc=part("cosmos3Scope","sc",105,30,{kind:"space",beam:1});
         const sig=part("bar","sig",275,-45,{w:54,d:54,h:10+S.mag*8,m:ok?"green":"bad",grow:1});
         const W=[{...link(src,cl),tone:"sun"},{...link(cl,sc),tone:ok?"sun":"mute",flow:ok?go2(1.2,"sun",3):null}];
         return {B:[src,cl,sc,sig],W,L:[under(src,"아주 먼 초기 은하"),above(cl,S.mag>1?"천연 돋보기 ("+S.mag+"배)":"렌즈 없음",{tone:ok?"sun":"mute"}),under(sc,"우주 망원경"),above(sig,ok?"신호 포착!":"잡음에 묻힘",{tone:ok?"ok":"bad"})],V:[[-325,-135,0],[325,135,180]]};
       }}
    ]
  };
})();

/* ═════════ 6. 우주의 거미줄 (COSMICWEB) ═════════ */
const COSMICWEB=(()=>{
  const NODES=[[-190,-105],[175,-95],[-165,105],[195,95]];
  const EDGES=[[0,1],[0,2],[1,3],[2,3],[0,3]];
  const REGS=[
    {name:"은하단 (매듭)",vol:"약 1% 미만",mass:"약 10%",vb:6,mb:28,desc:"필라멘트가 만나는 교차점이에요. 부피는 아주 작지만 은하들이 빽빽해요."},
    {name:"필라멘트 (실)",vol:"약 20%",mass:"약 78%",vb:36,mb:145,desc:"은하단 사이를 잇는 긴 다리예요. 우주 속 은하 대부분이 여기에 줄지어 있어요."},
    {name:"보이드 (빈 공간)",vol:"약 79%",mass:"약 12%",vb:148,mb:24,desc:"은하가 거의 없는 거대한 빈 공간이에요. 지름이 수억 광년에 이르기도 해요."}
  ];
  // 결정론적 28개 물질 알갱이: 초기 균일 격자 → 필라멘트와 4개 매듭으로 모임
  const CLUMPS=(()=>{
    const r=rng(42), out=[];
    for(let i=0;i<28;i++){
      const ix=-210+(i%7)*70+(r()-.5)*14, iy=-105+Math.floor(i/7)*70+(r()-.5)*14;
      // 가장 가까운 간선(필라멘트) 또는 매듭으로 투영
      let bx=ix, by=iy, bd=1e9;
      for(const [a,b] of EDGES){
        const [x1,y1]=NODES[a], [x2,y2]=NODES[b], dx=x2-x1, dy=y2-y1;
        const t=Math.max(0,Math.min(1,((ix-x1)*dx+(iy-y1)*dy)/(dx*dx+dy*dy)));
        const px=x1+dx*t, py=y1+dy*t, d=Math.hypot(ix-px,iy-py);
        if(d<bd){ bd=d; bx=px+(r()-.5)*14; by=py+(r()-.5)*14; }
      }
      out.push({ix,iy,bx,by,z:8+r()*18});
    }
    return out;
  })();
  // 적색편이 지도 샘플 5개 (z → 소적색편이 근사 거리 d ≈ cz/H0 Mpc → 억 광년)
  const C_KMS=299792.458, H0=70, LY=3.2616;
  const ZMAP=[
    {z:.02,a:-.45},{z:.05,a:.22},{z:.08,a:-.18},{z:.11,a:.38},{z:.14,a:-.04}
  ].map(g=>({...g,eok:C_KMS*g.z/H0*LY/100}));
  // 우주 원리: 상자 크기별 6칸 밀도(평균 1.0 기준 변동 폭)
  const BOXN=["3천만 광년","1억 광년","3억 광년","10억 광년"];
  const DENS=[
    [.15,2.45,.2,1.95,.1,1.15],
    [.45,1.72,.55,1.48,.62,1.18],
    [.82,1.2,.88,1.14,.9,1.06],
    [.96,1.04,.98,1.02,.99,1.01]
  ];
  // 실제 평탄 ΛCDM 적분 (Ωm=0.3, ΩΛ=0.7, H0=70): 빛이 달린 시간 → 지금 은하까지 거리(억 광년)
  const LT=[10,30,60,90,120,134];
  const comov=memo(tLook=>{
    const OM=.3, OL=.7, HT=9778/H0; // 억 년 (= 139.69억 년)
    let t=0, d=0, z=0;
    for(let i=0;i<6000;i++){
      const dz=z<1?.002:z<5?.01:.05, zm=z+dz/2, E=Math.sqrt(OM*(1+zm)**3+OL);
      const dt=HT*dz/((1+zm)*E), dd=HT*dz/E;
      if(t+dt>=tLook){ const f=(tLook-t)/dt; return d+dd*f; }
      t+=dt; d+=dd; z+=dz;
    }
    return 460;
  });
  return {
    id:"cosmicweb",title:"우주의 거미줄",sub:"은하들이 거대한 실과 빈 공간으로 얽힌 우주의 가장 큰 지도를 펼쳐 봐요.",
    legend:"은하와 거미줄 구조는 이해하기 쉽게 단순화해 그렸어요.",
    key:"우주 거미줄 필라멘트 보이드 빈 공간 암흑 물질 적색편이 지도 균일성 등방성 관측 가능한 우주",
    init:()=>({step:0,reg:1,age:0,skel:2,map:0,box:0,li:3}),
    enter:S=>{ S.age=0; },
    acts:{growweb:S=>{ S.age=Math.min(138,S.age+6); if(S.age>=138) return false; }},
    goals:[["필라멘트와 보이드 구조",0],["중력 모의실험으로 거미줄 만들기",2],["암흑 물질 뼈대의 역할",3],["적색편이로 3차원 지도 그리기",4],["큰 눈으로 본 균일함과 우주 끝눈금",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["빽빽한 교차점","은하단 (매듭)",1],["텅 빈 구역","보이드 (빈 공간)",0]];
      if(s===1){ const r=REGS[S.reg]; return [["구역",r.name,1],["부피 / 질량",r.vol+" / "+r.mass,0]]; }
      if(s===2) return [["우주의 나이",S.age?S.age+"억 년":"초기",0],["구조",S.age<25?"거의 고름":S.age<85?"실이 모이는 중":"뚜렷한 거미줄",1]];
      if(s===3) return [["표시",["은하만","암흑 물질 뼈대","둘 다 겹치기"][S.skel],1],["암흑 물질 정체","아직 몰라요",0]];
      if(s===4) return [["지도 차원",S.map?"3차원 (방향 + 거리)":"2차원 (방향만)",1],["거리 계산",S.map?"적색편이 z 이용":"깊이 모름",0]];
      if(s===5){ const d=DENS[S.box]; return [["상자 크기",BOXN[S.box],0],["최대/최소 밀도",Math.max(...d).toFixed(2)+" / "+Math.min(...d).toFixed(2),1]]; }
      const lt=LT[S.li], dn=lt===134?460:comov(lt);
      return [["빛이 달린 시간",lt===134?"약 138억 년 (끝)":lt+"억 년",0],["지금 은하까지","약 "+num(dn)+"억 광년",1]];
    },
    steps:[
      {n:"거미줄 구조",k:"개념",h:"우주는 은하들이 실처럼 이어진 거미줄 같아요",
       b:`<p>수억 광년 크기로 우주를 내려다보면 은하들이 고르게 퍼져 있지 않아요. 비눗거품 벽처럼 긴 <b>필라멘트</b>를 이루고, 사이는 텅 빈 <b>보이드</b>예요.</p><p>필라멘트들이 만나는 매듭마다 커다란 은하단이 자리 잡아요.</p>`,
       r:`지구에서 가까운 ‘라니아케아 초은하단’만 해도 폭이 약 5억 광년에 이르고, 은하 약 10만 개가 모여 있어요.`,
       scene:()=>{
         const cs=NODES.map(([x,y],i)=>part("cosmos3Cluster","nd"+i,x,y,{w:116,d:116,h:48,rich:i%2?3:2,dm:1,seed:i+4}));
         const W=EDGES.map(([a,b])=>({p:[[NODES[a][0],NODES[a][1],24],[NODES[b][0],NODES[b][1],24]],tone:"sun thick"}));
         const B=[...cs];
         EDGES.forEach(([a,b],i)=>{ const mx=(NODES[a][0]+NODES[b][0])/2, my=(NODES[a][1]+NODES[b][1])/2; B.push(part("cosmos3Galaxy","fg"+i,mx,my,{w:46,d:46,h:16,kind:"dwarf",seed:i+10})); });
         return {B,W,L:[above(cs[0],"은하단 (매듭)",{tone:"sun"}),under(cs[2],"필라멘트 (은하의 실)"),{id:"vd",x:10,y:-15,z:12,dy:30,text:"보이드 (텅 빈 공간)",tone:"mute"}],V:[[-260,-170,0],[260,170,80]]};
       }},
      {n:"실과 빈 공간",k:"직접 해보기",h:"빈 공간이 우주 부피의 대부분이에요",legend:"거대 구조 모의실험에서 얻은 대략적인 비율이에요.",
       b:`<p>우주 거미줄을 매듭, 실, 빈 공간 셋으로 나눠 보면 <b>부피의 몫</b>과 <b>질량의 몫</b>이 완전히 반대예요.</p>`,
       c:S=>ctl(picks("구역 고르기","reg",["은하단 (매듭)","필라멘트 (실)","보이드 (빈 공간)"],S.reg))+`<p>${REGS[S.reg].desc}</p>`,
       r:`보이드에도 은하가 아예 0개는 아니지만, 평균보다 밀도가 5분의 1 이하로 아주 듬성듬성해요.`,
       scene:S=>{
         const r=REGS[S.reg];
         const cs=NODES.map(([x,y],i)=>part("cosmos3Cluster","nd"+i,x*.62-115,y*.7,{w:84,d:84,h:38,rich:2,dm:S.reg===0?1:0,gas:S.reg===0?1:0,seed:i+8}));
         const W=EDGES.map(([a,b])=>({p:[[NODES[a][0]*.62-115,NODES[a][1]*.7,18],[NODES[b][0]*.62-115,NODES[b][1]*.7,18]],tone:S.reg===1?"sun thick":"mute"}));
         const b1=part("bar","bv",115,35,{w:54,d:54,h:r.vb,m:"acc",grow:1});
         const b2=part("bar","bm",255,-45,{w:54,d:54,h:r.mb,m:"sun",grow:1});
         const vd=S.reg===2?[{id:"vd",x:-115,y:0,z:18,dy:0,text:"텅 빈 공간",tone:"sun"}]:[];
         return {B:[...cs,b1,b2],W,L:[...vd,under(b1,"부피 "+r.vol),above(b2,"질량 "+r.mass,{tone:"sun"}),under(cs[2],r.name)],V:[[-280,-145,0],[305,145,175]]};
       }},
      {n:"중력 모의실험",k:"직접 해보기",h:"작은 밀도 차이가 거미줄로 자라요",legend:"작은 중력 모형으로 물질이 모이는 과정을 계산했어요.",
       b:`<p>초기 우주는 거의 완벽히 고르고, 밀도 차이가 <b>10만분의 1</b>뿐이었어요. 시간이 흐르자 조금 더 빽빽한 곳이 주위를 끌어당겼어요.</p>`,
       c:S=>ctl(range("우주의 나이","age",S.age,0,138,6,S.age?S.age+"억 년":"초기","초기","지금")+GAP+playBtn("growweb","자라게 하기",85))+`<p>${S.age<25?"아직 물질이 거의 고르게 흩어져 있어요.":S.age<85?"빈 곳이 비워지고 물질이 실 모양으로 모여들어요.":"중력이 ‘더 무거운 곳이 더 세게 당기는’ 되먹임을 일으켜 뚜렷한 거미줄이 됐어요."}</p>`,
       r:`슈퍼컴퓨터에 초기 우주 조건과 중력 법칙만 넣어 돌려도 실제 관측과 닮은 거미줄이 저절로 생겨요.`,
       scene:S=>{
         const k=(S.age/138)**1.25;
         const B=CLUMPS.map((c,i)=>{
           const x=c.ix+(c.bx-c.ix)*k, y=c.iy+(c.by-c.iy)*k;
           return {id:"cl"+i,x:x-8,y:y-8,z:c.z,w:16,d:16,h:10+k*8,tone:k>.65?"sun":"acc",...CYL};
         });
         const W=k>.4?EDGES.map(([a,b])=>({p:[[NODES[a][0],NODES[a][1],16],[NODES[b][0],NODES[b][1],16]],tone:"mute"})):[];
         return {B,W,L:[{id:"lb",x:0,y:-150,z:24,dy:-22,text:S.age<25?"초기: 거의 고른 분포":S.age<85?"필라멘트 형성 중":"지금: 거미줄 완성",tone:"sun"}],V:[[-250,-165,0],[250,165,60]]};
       }},
      {n:"보이지 않는 뼈대",k:"직접 해보기",h:"암흑 물질이 먼저 뼈대를 만들어요",
       b:`<p>초기 우주에서 보통 가스는 뜨거운 빛에 밀려 뭉치기 어려웠어요. 빛과 반응하지 않는 <b>암흑 물질</b>이 먼저 뼈대를 만들었어요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","skel",["보이는 은하만","암흑 물질 뼈대","둘 다 겹치기"],S.skel))+`<p>${["우리가 망원경으로 보는 밝은 은하들이에요.","보이지 않는 암흑 물질이 먼저 중력 골짜기를 팠다는 가설이에요.","보통 가스가 암흑 물질 뼈대로 흘러들어 은하가 피어났어요."][S.skel]}</p>`,
       r:`이 뼈대 모형은 거대 구조 관측과 잘 맞아요. 다만 암흑 물질이 어떤 입자인지는 <b>아직 몰라요.</b>`,
       scene:S=>{
         const showG=S.skel!==1, showD=S.skel!==0, B=[], W=[];
         if(showD){
           NODES.forEach(([x,y],i)=>B.push(part("cosmos3Cluster","dm"+i,x,y,{w:136,d:136,h:54,rich:1,dm:1,seed:i+2})));
           EDGES.forEach(([a,b])=>W.push({p:[[NODES[a][0],NODES[a][1],24],[NODES[b][0],NODES[b][1],24]],tone:"acc thick"}));
         }
         if(showG){
           EDGES.forEach(([a,b],i)=>{
             const mx=(NODES[a][0]+NODES[b][0])/2, my=(NODES[a][1]+NODES[b][1])/2;
             B.push(part("cosmos3Galaxy","gm"+i,mx,my,{w:62,d:62,h:22,kind:i%2?"spiral":"ellip",m:"sun",seed:i+5}));
           });
           NODES.forEach(([x,y],i)=>B.push(part("cosmos3Galaxy","gn"+i,x,y,{w:72,d:72,h:24,kind:"bar",m:"sun",seed:i+15})));
         }
         return {B,W,L:[{id:"sk",x:0,y:-158,z:36,dy:-20,text:["보이는 은하 분포","암흑 물질 뼈대 (가설)","뼈대 위에 놓인 은하들"][S.skel],tone:"sun"}],V:[[-265,-175,0],[265,175,80]]};
       }},
      {n:"지도 만들기",k:"직접 해보기",h:"적색편이로 3차원 우주 지도를 그려요",legend:"허블 상수 70 km/s/Mpc와 작은 z 근사(d ≈ cz/H₀)로 계산했어요.",
       b:`<p>하늘 사진만 보면 어느 은하가 가깝고 먼지 몰라요. 은하마다 <b>적색편이 z</b>를 재면 허블 법칙으로 깊이를 펼칠 수 있어요.</p>`,
       c:S=>ctl(picks("지도 보기","map",["2차원 하늘 사진","적색편이로 3차원 펼치기"],S.map))+`<p>${S.map?`z = 0.02(약 ${ZMAP[0].eok.toFixed(1)}억 광년)부터 z = 0.14(약 ${ZMAP[4].eok.toFixed(1)}억 광년)까지 깊이별로 줄지어 거미줄이 드러나요.`:"방향만 보여서 가까운 은하와 먼 은하가 한 평면에 겹쳐 보여요."}</p>`,
       r:`SDSS와 DESI 같은 대규모 탐사 프로젝트가 수백만~수천만 개 은하의 적색편이를 재어 3차원 우주 지도를 만들었어요.`,
       scene:S=>{
         const sc=part("cosmos3Scope","sc",-270,0,{kind:"dome",beam:1});
         const B=[sc], W=[], L=[under(sc,"천문대")];
         ZMAP.forEach((g,i)=>{
           const r=S.map?95+i*98:290, x=-230+r*Math.cos(g.a), y=r*Math.sin(g.a)*1.45;
           const bx=part("cosmos3Galaxy","zm"+i,x,y,{w:58,d:58,h:20,kind:i%2?"spiral":"ellip",m:i===4?"sun":"acc",seed:i+1});
           B.push(bx);
           W.push({p:[[-230,0,28],[x,y,14]],tone:S.map?"sun":"mute"});
           if(S.map&&(i===0||i===4)) L.push((i?under:above)(bx,`z=${g.z} (${g.eok.toFixed(1)}억 광년)`,{tone:i?"sun":"mute"}));
         });
         if(!S.map) L.push({id:"fl",x:60,y:-140,z:24,dy:-16,text:"깊이가 겹친 2차원 사진",tone:"sun"});
         return {B,W,L,V:[[-320,-165,0],[300,165,105]]};
       }},
      {n:"큰 눈으로 보기",k:"직접 해보기",h:"충분히 크게 보면 우주는 어디나 비슷해요",legend:"상자 크기마다 6개 구역의 평균 대비 밀도를 비교했어요.",
       b:`<p>모래사장을 코앞에서 보면 알갱이가 들쭉날쭉하지만 멀리서 보면 매끄러워요. 우주도 <b>수억 광년 이상</b> 크게 보면 고르게 보여요.</p>`,
       c:S=>{ const d=DENS[S.box], hi=Math.max(...d), lo=Math.min(...d); return ctl(picks("상자 크기","box",BOXN,S.box))+`<p>가장 빽빽한 칸(${hi.toFixed(2)})과 가장 성긴 칸(${lo.toFixed(2)})의 차이가 ${S.box<2?"아주 커요. 아직 거미줄 무늬가 뚜렷해요.":"점점 줄어들어요. 아주 큰 눈으로 보면 어느 방향이나 비슷해요."}</p>`; },
       r:`큰 규모에서 우주가 어느 곳이나 고르고(균일성) 어느 방향이나 비슷하다(등방성)는 가정을 우주 원리라고 해요.`,
       scene:S=>{
         const d=DENS[S.box];
         const B=chart(d,{x:-205,y:10,sp:82,w:56,d:56,unit:68,id:"dn",tone:i=>d[i]>1.4?"sun":d[i]<.5?"bad":"acc"});
         const W=[{p:[[-260,10,68],[260,10,68]],tone:"solid",over:1}];
         return {B,W,L:[above(B[1],`${BOXN[S.box]} 상자 6개`,{tone:"sun"}),{id:"av",x:230,y:10,z:68,dy:-24,text:"평균 밀도 1.0",tone:"mute"}],V:[[-265,-80,0],[275,90,190]]};
       }},
      {n:"우주의 끝눈금",k:"직접 해보기",h:"빛이 138억 년 달린 거리보다 더 멀어요",legend:SIM,
       b:`<p>우주 나이는 약 138억 년인데, 지금 볼 수 있는 가장 먼 끝은 약 <b>460억 광년</b> 떨어져 있어요. 빛이 오는 동안 <b>공간이 계속 늘었기 때문</b>이에요.</p>`,
       c:S=>{ const lt=LT[S.li], dn=lt===134?460:comov(lt), disp=lt===134?138:lt; return ctl(range("빛이 달려온 시간","li",S.li,0,5,1,disp+"억 년","10억 년","138억 년 (끝)"))+`<p>빛이 달린 시간은 <b>${disp}억 년</b>이지만, 그 빛을 낸 곳은 지금 약 <b>${num(dn)}억 광년</b> 떨어져 있어요. ${S.li>=4?"멀수록 오는 동안 공간이 훨씬 많이 늘어났어요.":"가까운 곳은 두 거리가 거의 같아요."}</p>`; },
       r:`관측 가능한 우주 바깥에도 우주가 더 이어져 있을 것으로 보지만, 빛이 아직 닿지 않아 그 너머는 알 수 없어요.`,
       scene:S=>{
         const lt=LT[S.li], dn=lt===134?460:comov(lt), disp=lt===134?138:lt;
         const sc=part("cosmos3Scope","sc",-260,15,{kind:"space"});
         const gx=-105+S.li*24;
         const gal=part("cosmos3Galaxy","far",gx,-120,{w:76,d:76,h:24,kind:"dwarf",m:"sun"});
         const b1=part("bar","bt",100,80,{w:54,d:54,h:Math.max(10,disp/460*175),m:"acc",grow:1});
         const b2=part("bar","bd",260,35,{w:54,d:54,h:Math.max(12,dn/460*175),m:"sun",grow:1});
         const W=[{p:[[-210,5,36],[gx-36,-120,18]],tone:"sun",flow:go2(1.4,"sun",2)}];
         return {B:[sc,gal,b1,b2],W,L:[under(sc,"우리"),above(gal,"빛을 낸 은하",{tone:"mute"}),under(b1,`빛 ${disp}억 광년`),above(b2,`지금 ${num(dn)}억 광년`,{tone:"sun"})],V:[[-305,-165,0],[310,150,195]]};
       }}
    ]
  };
})();
