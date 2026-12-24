"use strict";
/* ═════════ 4장 숫자로 따지고 내보내기 ═════════ */
{
  // 웨이퍼 안 온전한 네모 칩 칸 좌표 (중심 -0.94~0.94)
  const waferGrid=g=>{
    const out=[], hs=.91/g;
    for(let r=0;r<g;r++) for(let c=0;c<g;c++){
      const ux=((c+.5)/g-.5)*1.82, uy=((r+.5)/g-.5)*1.82;
      let ok=1;
      for(const dx of [-hs,hs]) for(const dy of [-hs,hs]) if((ux+dx)**2+(uy+dy)**2>.95*.95) ok=0;
      if(ok) out.push([r,c,ux,uy]);
    }
    return out;
  };
  const CELL_COL={ok:"#55a66d",bad:"#d9534f",sun:"#eeb04a",acc:"#6b73db",teal:"#4a9f9b",off:"#6c7a8e",die:"#5b84c4"};

  // 부품 1: 둥근 실리콘 웨이퍼 (격자 칩, 결함 점, 절단선, 균열 표현)
  ART.chipfab4Wafer=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)/2-4, m=MAT[o.m||"steel"], topZ=h-2;
    let s=cyl(cx,cy,0,r,topZ,m)+disc(cx,cy,topZ,r*.95,"#2c3d59",NOL);
    // 방향을 알려 주는 작은 홈(노치)
    const [nx,ny]=P(cx+r*.94,cy,topZ);
    s+=`<circle class="n" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.4" style="fill:#152033"/>`;
    const g=o.grid||6, step=(r*1.82)/g, x0=cx-g*step/2, y0=cy-g*step/2;
    const kerf=Math.min(step*.26,Math.max(1.2,step*(o.kerf||.08)));
    const cells=waferGrid(g);
    cells.forEach(([ri,ci],idx)=>{
      const st=o.cells?.[idx]||"die";
      const fill=CELL_COL[st]||CELL_COL.die;
      s+=onT(x0+ci*step+kerf,y0+ri*step+kerf,step-kerf*2,step-kerf*2,topZ+.2,fill,'class="k"');
    });
    if(o.cuts){
      const cc=o.cuts===2?"#ffd166":"rgba(255,255,255,.55)", cw=o.cuts===2?2.1:1.1;
      for(let i=1;i<g;i++){
        const off=(i/g-.5)*1.82, lim=Math.sqrt(Math.max(0,.94*.94-off*off));
        if(lim>.05){
          s+=line([[cx+off*r,cy-lim*r,topZ+.5],[cx+off*r,cy+lim*r,topZ+.5]],cc,cw);
          s+=line([[cx-lim*r,cy+off*r,topZ+.5],[cx+lim*r,cy+off*r,topZ+.5]],cc,cw);
        }
      }
    }
    if(o.crack===1){
      s+=line([[cx+r*.72,cy+r*.42,topZ+.8],[cx+r*.62,cy+r*.48,topZ+.8],[cx+r*.58,cy+r*.39,topZ+.8]],"#ffd166",2.4);
    }else if(o.crack===2){
      s+=line([[cx+r*.85,cy+r*.25,topZ+.8],[cx+r*.48,cy+r*.18,topZ+.8],[cx+r*.22,cy+r*.36,topZ+.8],[cx-r*.05,cy+r*.28,topZ+.8]],"#ff5a4f",3.2);
    }
    if(o.dots){
      for(const [ux,uy] of o.dots){
        const [a,b]=P(cx+ux*r,cy+uy*r,topZ+1);
        s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.1" style="fill:#ff4d3d;stroke:#fff;stroke-width:1.4"/>`;
      }
    }
    return s;
  };
  SIZE.chipfab4Wafer=[204,204,14];

  // 부품 2: 반도체 칩과 포장 (맨 다이, 와이어본딩, 플립칩, 수지 포장, 칩렛/적층, 방열판)
  ART.chipfab4Pkg=(w,d,h,o)=>{
    const mode=o.mode||"bare";
    let s="";
    if(mode==="bare"){
      s+=cube(6,6,0,w-12,d-12,6,MAT.steel);
      const dw=w*.62, dd=d*.62, dx=(w-dw)/2, dy=(d-dd)/2, dh=Math.max(12,h*.36);
      s+=cube(dx,dy,6,dw,dd,dh,MAT[o.m||"navy"]);
      for(let i=1;i<4;i++){
        s+=line([[dx+dw*i/4,dy+4,6+dh],[dx+dw*i/4,dy+dd-4,6+dh]],"rgba(165,218,214,.45)",1.2);
        s+=line([[dx+4,dy+dd*i/4,6+dh],[dx+dw-4,dy+dd*i/4,6+dh]],"rgba(165,218,214,.45)",1.2);
      }
      if(o.crack===1) s+=line([[dx+dw*.92,dy+dd*.78,6+dh+.4],[dx+dw*.84,dy+dd*.86,6+dh+.4]],"#ffd166",2.4);
      if(o.crack===2) s+=line([[dx+dw,dy+dd*.65,6+dh+.4],[dx+dw*.65,dy+dd*.52,6+dh+.4],[dx+dw*.42,dy+dd*.64,6+dh+.4],[dx+dw*.2,dy+dd*.45,6+dh+.4]],"#ff5a4f",3.2);
      if(o.mark) s+=word(o.mark,"T",w/2,d/2,6+dh,o.fs||16,"#fff");
      return s;
    }
    if(mode==="wire"){
      s+=cube(4,4,0,w-8,d-8,12,MAT.green);
      for(let i=0;i<5;i++){
        s+=onT(w*(.15+i*.16),d*.86,w*.08,d*.08,12,"#f2bd55");
        s+=onT(w*.86,d*(.15+i*.16),w*.08,d*.08,12,"#f2bd55");
      }
      const dx=w*.26, dy=d*.26, dw=w*.48, dd=d*.48;
      s+=cube(dx,dy,12,dw,dd,14,MAT[o.m||"navy"]);
      for(let i=0;i<5;i++){
        const px=w*(.19+i*.16), bx=dx+dw*(.14+i*.18);
        s+=line([[bx,dy+dd*.92,26],[bx,d*.8,36],[px,d*.9,12]],"#f5b942",2);
        const py=d*(.19+i*.16), by=dy+dd*(.14+i*.18);
        s+=line([[dx+dw*.92,by,26],[w*.8,by,36],[w*.9,py,12]],"#f5b942",2);
      }
      if(o.mark) s+=word(o.mark,"T",w/2,d/2,26,o.fs||15,"#fff");
      return s;
    }
    if(mode==="flip"){
      s+=cube(4,4,0,w-8,d-8,11,MAT.green);
      for(let r=0;r<4;r++) for(let c=0;c<4;c++){
        const [a,b]=P(w*(.24+c*.17),d*(.24+r*.17),14.5);
        s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4" style="fill:#e2e8f0;stroke:#35445f;stroke-width:1.1"/>`;
      }
      s+=cube(w*.16,d*.16,18,w*.68,d*.68,17,MAT[o.m||"navy"]);
      s+=onT(w*.22,d*.22,w*.56,d*.56,35,"rgba(255,255,255,.14)");
      if(o.mark) s+=word(o.mark,"T",w/2,d/2,35,o.fs||15,"#fff");
      return s;
    }
    if(mode==="mold"){
      s+=cube(4,4,4,w-8,d-8,10,MAT.green);
      for(let i=0;i<5;i++){
        const [a,b]=P(w*(.16+i*.17),d*.94,2);
        s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.3" style="fill:#cbd5e1;stroke:#23211d;stroke-width:1.1"/>`;
      }
      s+=cube(10,10,14,w-20,d-20,h-20,MAT[o.m||"navy"]);
      s+=disc(w*.24,d*.76,h-6,4.5,"rgba(255,255,255,.45)",NOL);
      if(o.mark) s+=word(o.mark,"T",w/2,d/2,h-6,o.fs||16,"#e2e8f0");
      return s;
    }
    if(mode==="stack"){
      s+=cube(2,2,0,w-4,d-4,10,MAT.green);
      s+=cube(10,10,10,w-20,d-20,7,MAT.steel);
      const n=o.dies||4, cols=o.cols||["acc","acc","teal","teal"];
      if(o.vert){
        for(let i=0;i<n;i++){
          const z0=18+i*10;
          s+=cube(w*.22,d*.22,z0,w*.56,d*.56,8,MAT[cols[i%cols.length]]);
        }
      }else if(n===1){
        s+=cube(w*.14,d*.14,17,w*.72,d*.72,18,MAT[cols[0]]);
      }else if(n===2){
        s+=cube(w*.12,d*.18,17,w*.35,d*.64,16,MAT[cols[0]]);
        s+=cube(w*.53,d*.18,17,w*.35,d*.64,16,MAT[cols[1]]);
        for(let i=0;i<3;i++) s+=line([[w*.47,d*(.3+i*.2),20],[w*.53,d*(.3+i*.2),20]],"#f5b942",2.2);
      }else{
        const pos=[[w*.13,d*.13],[w*.53,d*.13],[w*.13,d*.53],[w*.53,d*.53]];
        for(let i=0;i<Math.min(4,n);i++) s+=cube(pos[i][0],pos[i][1],17,w*.34,d*.34,15,MAT[cols[i%cols.length]]);
        s+=line([[w*.47,d*.3,19],[w*.53,d*.3,19]],"#f5b942",2)+line([[w*.47,d*.7,19],[w*.53,d*.7,19]],"#f5b942",2);
        s+=line([[w*.3,d*.47,19],[w*.3,d*.53,19]],"#f5b942",2)+line([[w*.7,d*.47,19],[w*.7,d*.53,19]],"#f5b942",2);
      }
      if(o.mark) s+=word(o.mark,"F",w/2,d-2,5,13,"#fff");
      return s;
    }
    if(mode==="heat"){
      const hot=Math.max(0,Math.min(1,o.hot||0));
      const dm=hot>.72?MAT.bad:hot>.42?MAT.sun:MAT.teal;
      s+=cube(4,4,0,w-8,d-8,10,MAT.green);
      s+=cube(w*.18,d*.18,10,w*.64,d*.64,14,dm);
      if(o.fins){
        s+=cube(w*.12,d*.12,24,w*.76,d*.76,6,MAT.steel);
        const nf=5, fw=(w*.72)/nf;
        for(let i=0;i<nf;i++) s+=cube(w*.14+i*fw,d*.14,30,fw*.54,d*.72,h-32,MAT.steel);
      }
      if(hot>.25){
        const hc=hot>.72?"#ff5a4f":"#f29f38", baseZ=o.fins?h+2:28;
        for(const ox of [.32,.5,.68]){
          s+=line([[w*ox,d*.5,baseZ],[w*ox-4,d*.5,baseZ+10],[w*ox+4,d*.5,baseZ+18]],hc,2.4);
        }
      }
      return s;
    }
    return s;
  };
  SIZE.chipfab4Pkg=[130,130,56];

  // 부품 3: 후공정·계측 장비 (절단기, 프로버/테스터, 번인 오븐, 치수 비교기)
  ART.chipfab4Rig=(w,d,h,o)=>{
    const kind=o.kind||"probe", st=o.st||"ok";
    let s=cube(4,4,0,w-8,d-8,h*.32,MAT.steel);
    s+=onF(w*.12,h*.08,w*.5,h*.16,d-4,"#16203a",'class="k"');
    const [lx,ly]=P(w*.78,d-4,h*.16);
    s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.2" style="fill:${LED[st]}"/>`;
    if(kind==="saw"){
      s+=cube(w*.08,d*.14,h*.32,12,d*.72,h*.54,MAT.navy);
      s+=cube(w*.08,d*.14,h*.82,w*.84,d*.72,h*.14,MAT.navy);
      if(o.beam){
        s+=cyl(w*.56,d*.5,h*.64,12,h*.18,MAT.acc);
        s+=line([[w*.56,d*.5,h*.64],[w*.56,d*.5,h*.34]],"#ff5a4f",4)+line([[w*.56,d*.5,h*.64],[w*.56,d*.5,h*.34]],"#fff2a6",1.6);
      }else{
        const [bx,by]=P(w*.56,d*.5,h*.56);
        s+=cube(w*.46,d*.4,h*.62,w*.2,d*.2,h*.2,MAT.sun);
        s+=`<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="22" ry="12" style="fill:#dfe6ee;stroke:#23211d;stroke-width:2"/>`;
        s+=`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4" style="fill:#35445f"/>`;
      }
      return s;
    }
    if(kind==="probe"){
      s+=cube(w*.08,d*.12,h*.32,14,14,h*.58,MAT.navy)+cube(w*.78,d*.12,h*.32,14,14,h*.58,MAT.navy);
      s+=cube(w*.08,d*.12,h*.8,w*.84,d*.72,h*.16,MAT[o.m||"acc"]);
      s+=cube(w*.28,d*.28,h*.32,w*.44,d*.44,8,MAT.green);
      for(let i=0;i<4;i++){
        const px=w*(.36+i*.09);
        s+=line([[px,d*.46,h*.8],[px,d*.5,h*.42]],"#f5b942",2);
      }
      if(o.label) s+=word(o.label,"F",w*.37,d-4,h*.16,12,"#7cc4ff");
      return s;
    }
    if(kind==="oven"){
      const heat=Math.max(0,Math.min(1,o.heat||.4));
      s+=cube(4,4,h*.32,w-8,d-8,h*.66,MAT.navy);
      const glow=heat>.75?"#e05a47":heat>.4?"#f2a93b":"#6ba6ee";
      s+=onF(w*.14,h*.42,w*.72,h*.46,d-4,glow,'class="k"');
      for(let i=0;i<3;i++) s+=onF(w*.2,h*(.48+i*.14),w*.6,h*.05,d-4,"#1c2940");
      if(o.label) s+=word(o.label,"F",w*.37,d-4,h*.16,12,"#fff");
      return s;
    }
    // ruler: 정밀 치수 측정기
    s+=cube(w*.1,d*.16,h*.32,16,d*.68,h*.56,MAT.navy);
    s+=cube(w*.1,d*.16,h*.78,w*.68,d*.68,h*.16,MAT[o.m||"acc"]);
    s+=cyl(w*.56,d*.5,h*.52,13,h*.26,MAT.steel);
    s+=line([[w*.56,d*.5,h*.52],[w*.56,d*.5,h*.34]],"#7cc4ff",2.8);
    if(o.label) s+=word(o.label,"F",w*.37,d-4,h*.16,12,"#fff");
    return s;
  };
  SIZE.chipfab4Rig=[120,110,112];
}

/* ═════════ 1. 공정 이름 속 숫자 ═════════ */
const NODE=(()=>{
  const GENS=[
    {nm:"예시 10급",gate:20,pitch:54,metal:36,note:"이름 숫자보다 실제 간격이 훨씬 커요."},
    {nm:"예시 5급",gate:16,pitch:48,metal:28,note:"이름은 반으로 줄었지만 간격은 그만큼 줄지 않아요."},
    {nm:"예시 3급",gate:14,pitch:44,metal:22,note:"실제 치수보다 세대 구분 이름으로 읽는 편이 안전해요."}
  ];
  const GEN_COST=[
    {nm:"넉넉한 세대",dens:1,cost:1,heat:1,msg:"준비 비용이 적고 안정적이에요. 자동차·가전 제어 칩에 많이 쓰여요."},
    {nm:"중간 세대",dens:2.2,cost:2.4,heat:1.5,msg:"밀도와 비용의 균형이 좋아 다양한 기기에 쓰여요."},
    {nm:"촘촘한 세대",dens:4.2,cost:5.2,heat:2.3,msg:"같은 넓이에 훨씬 많이 들어가지만 마스크와 설계 비용이 크게 늘어요."},
    {nm:"최신 세대",dens:6.4,cost:9.0,heat:3.2,msg:"성능과 전력 효율이 필요한 대형 칩에 쓰지만 비용과 열 부담이 커요."}
  ];
  const CHIPS=[
    {nm:"A칩 (이름 3급)",node:"3급",perf:[68,62],eff:[72,80],why:"공정 이름은 가장 작지만, 내부 설계가 단순하고 열이 잘 안 빠져 제 힘을 못 내요."},
    {nm:"B칩 (이름 5급)",node:"5급",perf:[92,84],eff:[82,76],why:"공정 이름은 한 단계 크지만, 회로 설계와 캐시·냉각이 알차서 실제 작업이 더 빨라요."},
    {nm:"C칩 (이름 5급)",node:"5급",perf:[56,74],eff:[95,94],why:"최고 속도보다 전기를 아끼도록 설계해 배터리 기기에서 오래 버텨요."}
  ];
  return {
    id:"node",title:"공정 이름 속 숫자",sub:"3nm, 5nm 같은 숫자는 무엇을 뜻하고, 무엇은 뜻하지 않을까요?",legend:EX,
    key:"공정 노드 나노미터 게이트 길이 밀도 세대 이름",
    init:()=>({step:0,g:1,t:1,sc:70,gc:2,ch:1,task:0}),
    goals:[["예전 이름의 출발점",0],["세대 이름과 실제 치수",1],["간격이 줄 때 밀도 계산",3],["숫자만 보지 않는 눈",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["예전 기준","게이트 길이 근처",0]];
      if(s===1||s===2){ const g=GENS[s===1?S.g:S.t]; return [["공정 이름",g.nm,0],["게이트 간격(예시)",g.pitch+"nm",1]]; }
      if(s===3){ const r=S.sc/100, mul=1/(r*r); return [["선 간격 비율",S.sc+"%",0],["같은 넓이 개수",mul.toFixed(2)+"배",1]]; }
      if(s===4){ const c=GEN_COST[S.gc]; return [["상대 밀도",c.dens.toFixed(1)+"배",0],["준비 비용(예시)",c.cost.toFixed(1)+"배",1]]; }
      if(s===5){ const c=CHIPS[S.ch]; return [["고른 칩",c.nm,0],["점수(예시)",c.perf[S.task]+"점",1]]; }
      return [["확인할 항목","4가지",0]];
    },
    steps:[
      {n:"옛날 이름",k:"개념",h:"예전에는 실제 길이와 가까웠어요",
       b:`<p>옷 치수가 어깨 너비를 뜻하듯, 예전에는 공정 이름의 숫자가 트랜지스터의 <b>게이트 길이</b>(스위치 문 폭)와 거의 같았어요.</p><p>그래서 180nm에서 90nm, 45nm로 숫자가 줄면 실제 스위치 폭도 나란히 작아졌어요.</p>`,
       r:`2000년대 중반 이후 트랜지스터가 입체 모양으로 바뀌면서, 길이 숫자 하나로 공정을 다 말하기 어려워졌어요.`,
       scene:()=>{
        const rig=part("chipfab4Rig","rig",-230,0,{kind:"ruler",label:"길이 측정"});
        const ds=[["180nm",98,"acc"],["90nm",74,"teal"],["45nm",54,"sun"]].map(([t,sz,m],i)=>part("chipfab4Pkg","d"+i,-30+i*145,0,{mode:"bare",w:sz,d:sz,h:44,m,mark:t,fs:13}));
        return {B:[rig,...ds],L:[under(rig,"예전 기준"),above(ds[0],"180nm"),under(ds[1],"90nm"),above(ds[2],"45nm",{tone:"sun"})],W:[link(rig,ds[0])]};
       }},
      {n:"세대 이름",k:"직접 해보기",h:"지금은 세대를 가리키는 이름이에요",
       b:`<p>오늘날 공정 숫자는 실제 크기가 아니라 <b>세대를 가리키는 이름</b>이에요. 기준도 만드는 곳마다 달라 실제 치수와 같지 않을 수 있어요.</p>`,
       c:S=>{ const g=GENS[S.g]; return ctl(picks("공정 세대(예시)","g",GENS.map(x=>x.nm),S.g))+`<p>게이트 간격은 예시로 <b>${g.pitch}nm</b>, 금속선 간격은 <b>${g.metal}nm</b>예요. ${g.note}</p>`; },
       r:`공정 숫자만 보고 실제 부품 크기를 단정할 수 없어요. 세대 발전의 표시로 읽어요.`,
       scene:S=>{
        const g=GENS[S.g], lblNum=[10,5,3][S.g];
        const pkg=part("chipfab4Pkg","p0",-200,0,{mode:"bare",m:"navy",mark:g.nm});
        const bs=[["이름 숫자",lblNum,"sun"],["금속 간격",g.metal,"teal"],["게이트 간격",g.pitch,"acc"]].map(([t,v,m],i)=>part("bar","b"+i,10+i*135,0,{w:64,d:58,h:Math.max(12,v*2.9),m,grow:1}));
        return {B:[pkg,...bs],L:[under(pkg,g.nm),above(bs[0],`이름 ${lblNum}`,{tone:"sun"}),under(bs[1],`금속 ${g.metal}nm`),above(bs[2],`게이트 ${g.pitch}nm`)],V:[[280,0,175]]};
       }},
      {n:"치수 비교",k:"직접 해보기",h:"이름 숫자와 실제 치수 짝지어 보기",
       b:`<p>세대별 이름 숫자와 실제 간격(예시)을 비교해 보세요.</p>`,
       c:S=>{ const g=GENS[S.t]; return ctl(picks("세대 고르기","t",GENS.map(x=>x.nm),S.t))+table(["항목(예시)","값"],[["게이트 길이",g.gate+"nm 안팎"],["게이트 간격",g.pitch+"nm 안팎"],["금속선 간격",g.metal+"nm 안팎"]]); },
       r:`회사마다 같은 숫자를 붙여도 밀도와 전력은 다를 수 있어요.`,
       scene:S=>{
        const g=GENS[S.t], n=[10,5,3][S.t];
        const a=part("chipfab4Pkg","fake",-210,0,{mode:"bare",w:76+n*3,d:76+n*3,h:42,m:"sun",mark:n+"nm?"});
        const b=part("chipfab4Pkg","real",10,0,{mode:"bare",w:102+g.pitch*.55,d:102+g.pitch*.55,h:48,m:"acc",mark:g.pitch+"nm"});
        const mon=part("monitor","mon",245,0,{text:`×${(g.pitch/n).toFixed(1)}`,fs:22});
        return {B:[a,b,mon],L:[above(a,"이름만 본 착각",{tone:"sun"}),under(b,"실제 게이트 간격(예시)"),above(mon,"이름과의 차이")],W:[link(a,b),link(b,mon)]};
       }},
      {n:"밀도 계산",k:"직접 해보기",h:"간격이 줄면 몇 배 더 들어갈까요?",legend:SIM,
       b:`<p>바둑판 칸의 가로와 세로가 함께 줄면, 같은 넓이 안에 들어가는 칸 수는 <b>제곱</b>으로 늘어요.</p>`,
       c:S=>{ const r=S.sc/100, mul=1/(r*r); return ctl(range("가로·세로 간격 비율","sc",S.sc,50,100,10,S.sc+"%","절반(50%)","원래(100%)"))+`<p>1 ÷ (${r.toFixed(1)} × ${r.toFixed(1)}) = <b>${mul.toFixed(2)}배</b>예요. ${S.sc<=50?"간격이 절반이 되면 같은 넓이에 4배나 들어가요.":S.sc<=70?"간격이 0.7배쯤 줄면 밀도는 약 2배가 돼요.":"슬라이더를 왼쪽으로 옮겨 간격을 줄여 보세요."}</p>`; },
       r:`이론 계산이에요. 실제로는 배선 공간과 열 때문에 모든 회로가 똑같은 비율로 줄지는 않을 수 있어요.`,
       scene:S=>{
        const r=S.sc/100, mul=1/(r*r), cnt=Math.round(4*mul), cols=Math.ceil(Math.sqrt(cnt));
        const pad=part("pad","sq",-130,0,{w:210,d:210,h:10});
        const cell=170/cols, bs=seq(cnt,i=>part("bar","t"+i,-215+(i%cols+.5)*cell,-85+(Math.floor(i/cols)+.5)*cell,{z:10,w:Math.max(10,cell-7),d:Math.max(10,cell-7),h:18,m:"acc"}));
        const br=part("bar","mul",200,0,{w:76,d:68,h:18+mul*38,m:"sun",grow:1});
        return {B:[pad,...bs,br],L:[under(pad,"같은 넓이 1mm²"),above(br,`${mul.toFixed(2)}배`,{tone:"sun"}),under(br,"트랜지스터 수")],V:[[200,0,190]]};
       }},
      {n:"작아진 대가",k:"직접 해보기",h:"줄이기만 하면 다 좋을까요?",
       b:`<p>더 촘촘한 세대로 가면 밀도는 높아지지만, 마스크 수와 설계 비용, 열 부담도 함께 커져요.</p>`,
       c:S=>{ const c=GEN_COST[S.gc]; return ctl(range("공정 세대","gc",S.gc,0,3,1,c.nm,"넉넉함","최신"))+`<p>${c.msg}</p>`; },
       r:`그래서 모든 칩을 최신 세대로 만들지 않아요. 용도에 맞게 넉넉한 세대를 고르는 쪽이 훨씬 쌀 수 있어요.`,
       scene:S=>{
        const c=GEN_COST[S.gc], ch=part("chip","ch",-230,0,{m:S.gc>1?"acc":"teal",text:S.gc+1+"단계",fs:16});
        const bs=[["밀도",c.dens,"acc"],["준비 비용",c.cost,"bad"],["열 부담",c.heat,"sun"]].map(([t,v,m],i)=>part("bar","c"+i,-20+i*135,0,{w:62,d:58,h:12+v*18,m,grow:1}));
        return {B:[ch,...bs],L:[under(ch,c.nm),above(bs[0],`밀도 ${c.dens}배`),under(bs[1],`비용 ${c.cost}배`,{tone:S.gc>1?"bad":"mute"}),above(bs[2],`열 ${c.heat}배`,{tone:"sun"})],V:[[260,0,185]]};
       }},
      {n:"성능 함정",k:"직접 해보기",h:"숫자만 보고 성능을 고르면 안 돼요",
       b:`<p>공정 이름 숫자가 작다고 <b>언제나 빠른 칩</b>은 아니에요. 회로 설계, 캐시, 열 관리에 따라 결과가 달라져요.</p>`,
       c:S=>{ const c=CHIPS[S.ch]; return ctl(picks("비교할 용도","task",["무거운 계산","배터리 오래 쓰기"],S.task)+GAP+picks("칩 고르기","ch",CHIPS.map(x=>x.nm),S.ch))+`<p>${c.why}</p>`; },
       scene:S=>{
        const B=[], L=[];
        CHIPS.forEach((c,i)=>{
          const score=S.task?c.eff[1]:c.perf[0], sel=i===S.ch;
          const x=-210+i*210;
          const ch=part("chip","cp"+i,x,90,{w:84,d:84,m:sel?"sun":"steel",text:c.node,fs:18,hit:["ch",i]});
          const br=part("bar","sc"+i,x,-70,{w:68,d:62,h:score*1.7,m:sel?"acc":"navy",grow:1});
          B.push(br,ch);
          L.push(above(br,`${score}점`,{tone:sel?"sun":"mute"}),under(ch,c.nm.split(" ")[0],{tone:sel?"":"mute"}));
        });
        return {B,L,V:[[0,-70,185]]};
       }},
      {n:"숫자 읽는 눈",k:"개념",h:"공정 숫자를 볼 때 함께 확인할 것",
       b:`<p>앞으로 공정 숫자를 만나면 이름 하나만 보지 말고 아래 네 가지를 함께 따져 봐요.</p>`+table(["볼 것","왜 중요할까요?"],[["세대 이름","대략적인 기술 세대 참고"],["실제 밀도","같은 넓이에 들어가는 양"],["전력과 발열","오래 버티는 힘과 식히기"],["설계와 값","용도에 맞는 빠르기와 가격"]]),
       scene:()=>{
        const c=part("chip","core",-220,0,{m:"acc",text:"칩",fs:22});
        const ds=[["밀도","bar",{h:105,m:"sun"}],["전력·열","chipfab4Pkg",{mode:"heat",hot:.45,fins:1,w:104,d:104,h:52}],["설계·값","doc",{w:58,d:24,h:74,m:"white"}]].map(([t,a,o],i)=>part(a,"k"+i,120,(i-1)*155,o));
        return {B:[c,...ds],L:[under(c,"공정 숫자 너머"),above(ds[0],"실제 밀도"),under(ds[1],"전력과 발열"),above(ds[2],"설계와 값")],W:ds.map(x=>({...link(c,x,{at:-50}),flow:go2(2,"sun",1)}))};
       }}
    ]
  };
})();

/* ═════════ 2. 멀쩡한 칩은 몇 개? ═════════ */
const YIELD=(()=>{
  // 8x8 원 안 온전한 칩 좌표 (32개, 예시 넓이 2.0 cm²)
  const G=8, CELLS=(()=>{
    const out=[], hs=.91/G;
    for(let r=0;r<G;r++) for(let c=0;c<G;c++){
      const ux=((c+.5)/G-.5)*1.82, uy=((r+.5)/G-.5)*1.82;
      let ok=1;
      for(const dx of [-hs,hs]) for(const dy of [-hs,hs]) if((ux+dx)**2+(uy+dy)**2>.95*.95) ok=0;
      if(ok) out.push([ux,uy,hs]);
    }
    return out;
  })();
  const DIE_A=2.0, TOTAL_A=CELLS.length*DIE_A;
  // 시드 있는 난수로 결함 점 뿌리기 (run이 바뀔 때마다 매번 다른 결과!)
  const sprinkle=(d0,run)=>{
    const r=rng(run*1009+Math.round(d0*100)*37+13);
    const n=poisson(r,d0*TOTAL_A*1.18);
    const dots=[];
    for(let i=0;i<n;i++){
      let ux,uy;
      do{ ux=(r()*2-1)*.94; uy=(r()*2-1)*.94; }while(ux*ux+uy*uy>.94*.94);
      dots.push([ux,uy]);
    }
    const hits=CELLS.map(()=>0);
    for(const [ux,uy] of dots){
      CELLS.forEach(([cx,cy,hs],idx)=>{ if(Math.abs(ux-cx)<=hs&&Math.abs(uy-cy)<=hs) hits[idx]++; });
    }
    const bad=hits.filter(k=>k>0).length, good=CELLS.length-bad;
    return {dots,hits,bad,good,y:good/CELLS.length,cells:hits.map(k=>k?"bad":"ok")};
  };
  const poissY=(d0,a)=>Math.exp(-d0*a);
  const COST_W=[500,1000,2000];
  return {
    id:"yield",title:"멀쩡한 칩은 몇 개?",sub:"웨이퍼 위에 떨어진 작은 결함이 좋은 칩의 비율을 어떻게 바꿀까요?",legend:SIM,
    key:"수율 결함 밀도 푸아송 모의실험 원가",
    init:()=>({step:0,d0:.20,run:1,cl:0,add:6,fd0:.20,fa:2.0,hd0:.40,yp:70,wc:1}),
    acts:{
      roll:S=>{ S.run++; },
      moreDot:S=>{ S.add=Math.min(18,S.add+2); },
      resetDot:S=>{ S.add=6; }
    },
    goals:[["수율의 뜻",0],["결함 점 뿌리기 모의실험",1],["수율 공식 계산",3],["결함 절반과 칩 값 차이",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전체 칩",CELLS.length+"개",0],["멀쩡한 칩",(CELLS.length-5)+"개",1]];
      if(s===1){ const sp=sprinkle(S.d0,S.run); return [["결함 점",sp.dots.length+"개",0],["멀쩡한 칩",`${sp.good} / ${CELLS.length}개`,1],["이번 수율",pct(sp.y),1]]; }
      if(s===2){
        const bad=S.cl?Math.min(CELLS.length,Math.ceil(S.add/2)):Math.min(CELLS.length,S.add);
        return [["결함 점",S.add+"개",0],["망가진 칩",bad+"개",1]];
      }
      if(s===3){ const y=poissY(S.fd0,S.fa); return [["공식 수율",pct(y),1],["D0 × A",(S.fd0*S.fa).toFixed(2),0]]; }
      if(s===4){ const y1=poissY(S.hd0,2.5), y2=poissY(S.hd0/2,2.5); return [["원래 수율",pct(y1),0],["결함 절반",pct(y2),1]]; }
      if(s===5){ const cost=COST_W[S.wc]/S.yp; return [["좋은 칩(100개 중)",S.yp+"개",0],["칩 1개 제작비(예시)",cost.toFixed(1)+"만 원",1]]; }
      return [["수율 높이기","4가지 길",0]];
    },
    steps:[
      {n:"수율이란",k:"개념",h:"만든 칩이 다 멀쩡하지는 않아요",legend:EX,
       b:`<p>쿠키를 한 판 구워도 몇 개가 타듯, 웨이퍼 한 장의 칩이 모두 살아남지는 못해요. 전체 가운데 멀쩡히 작동하는 비율을 <b>수율</b>이라고 해요.</p><p>결함 점 하나만 회로에 닿아도 그 칩은 불량이 돼요.</p>`,
       r:`수백 단계를 거치는 동안 눈에 보이지 않는 먼지나 작은 흠집이 남을 수 있어요.`,
       scene:()=>{
        const badIdx=[4,11,15,21,28], cells=CELLS.map((_,i)=>badIdx.includes(i)?"bad":"ok");
        const dots=badIdx.map(i=>[CELLS[i][0],CELLS[i][1]]);
        const wf=part("chipfab4Wafer","wf",-120,0,{grid:G,cells,dots});
        const g=part("bar","bg",150,-55,{w:64,d:58,h:145,m:"green",grow:1});
        const b=part("bar","bb",150,80,{w:64,d:58,h:32,m:"bad",grow:1});
        return {B:[wf,g,b],L:[under(wf,"웨이퍼 한 장"),above(g,`멀쩡함 ${CELLS.length-5}개`,{tone:"ok"}),under(b,"불량 5개",{tone:"bad"})]};
       }},
      {n:"결함 뿌리기",k:"직접 해보기",h:"웨이퍼 위에 결함 점을 뿌려 봐요",
       b:`<p>결함 밀도를 정하고 점을 뿌려 보세요. <b>다시 뿌리기</b>를 누르면 난수로 새 웨이퍼가 나와 결과가 매번 달라져요.</p>`,
       c:S=>{ const sp=sprinkle(S.d0,S.run); return ctl(range("결함 밀도 D0","d0",S.d0,.05,.50,.05,S.d0.toFixed(2)+"개/cm²","깨끗함","결함 많음")+act("roll","새 웨이퍼로 다시 뿌리기"))+`<p>결함 <b>${sp.dots.length}개</b>가 떨어져 칩 <b>${sp.good}개</b>가 살아남았어요(수율 <b>${pct(sp.y)}</b>). 이론 평균은 ${pct(poissY(S.d0,DIE_A))}예요.</p>`; },
       scene:S=>{
        const sp=sprinkle(S.d0,S.run);
        const wf=part("chipfab4Wafer","wf",-120,0,{grid:G,cells:sp.cells,dots:sp.dots});
        const mon=part("monitor","mon",170,0,{text:pct(sp.y),fs:26,st:sp.y>=.7?"ok":sp.y>=.45?"busy":"bad"});
        return {B:[wf,mon],L:[under(wf,`${S.run}번째 웨이퍼`),above(mon,`생존 ${sp.good} / ${CELLS.length}개`,{tone:sp.y>=.7?"ok":"bad"})],W:[link(wf,mon)]};
       }},
      {n:"결함 세기",k:"직접 해보기",h:"같은 칩에 겹치면 불량이 덜 늘어요",
       b:`<p>결함 점이 칩마다 따로 떨어질 때와, 한곳에 몰려 떨어질 때를 비교해 보세요.</p>`,
       c:S=>{
        const bad=S.cl?Math.min(CELLS.length,Math.ceil(S.add/2)):Math.min(CELLS.length,S.add);
        return ctl(picks("결함이 떨어지는 모양","cl",["흩어져 떨어짐","둘씩 겹쳐 떨어짐"],S.cl)+GAP+act("moreDot","결함 2개 더 뿌리기")+act("resetDot","6개로 되돌리기",1))+`<p>결함은 똑같이 <b>${S.add}개</b>인데 망가진 칩은 <b>${bad}개</b>예요. ${S.cl?"이미 망가진 칩에 또 떨어져도 불량 칩 수는 늘지 않아요.":"흩어지면 결함 하나가 칩 하나를 그대로 망쳐요."}</p>`;
       },
       scene:S=>{
        const bad=S.cl?Math.min(CELLS.length,Math.ceil(S.add/2)):Math.min(CELLS.length,S.add);
        const dots=[], cells=CELLS.map((_,i)=>i<bad?"bad":"ok");
        for(let i=0;i<S.add;i++){
          const idx=S.cl?Math.floor(i/2)%CELLS.length:i%CELLS.length;
          const off=S.cl?(i%2?-.04:.04):0;
          dots.push([CELLS[idx][0]+off,CELLS[idx][1]+off]);
        }
        const wf=part("chipfab4Wafer","wf",-145,0,{grid:G,cells,dots});
        const b1=part("bar","bd",110,0,{w:58,d:54,h:12+S.add*8,m:"sun",grow:1});
        const b2=part("bar","bc",235,0,{w:58,d:54,h:12+bad*8,m:"bad",grow:1});
        return {B:[wf,b1,b2],L:[under(wf,S.cl?"겹쳐 떨어진 결함":"흩어진 결함"),above(b1,`결함 ${S.add}개`,{tone:"sun"}),under(b2,`불량 칩 ${bad}개`,{tone:"bad"})],V:[[235,0,175]]};
       }},
      {n:"수율 공식",k:"직접 해보기",h:"공식으로 평균 수율을 계산해요",
       b:`<p>결함이 고르게 흩어지면 수율은 <b>Y = e<sup>−D0×A</sup></b>로 어림해요. D0는 결함 밀도, A는 칩 넓이예요.</p>`,
       c:S=>{
        const y=poissY(S.fd0,S.fa);
        return ctl(range("결함 밀도 D0","fd0",S.fd0,.05,.50,.05,S.fd0.toFixed(2)+"개/cm²","깨끗함","많음")+range("칩 넓이 A","fa",S.fa,.5,4.0,.5,S.fa.toFixed(1)+"cm²","작은 칩","큰 칩"))+`<p>e<sup>−${(S.fd0*S.fa).toFixed(2)}</sup> = <b>${pct(y)}</b>예요. ${y>=.75?"결함과 넓이의 곱이 작아 수율이 높아요.":y>=.45?"곱이 커질수록 수율이 곡선처럼 내려가요.":"결함이 많거나 칩이 크면 절반도 못 건져요."}</p>`;
       },
       r:`푸아송 수율 모형이에요. 실제 공장에서는 결함이 몰리는 성질도 함께 따져요.`,
       scene:S=>{
        const vals=[.5,1,1.5,2,2.5,3,3.5,4].map(a=>poissY(S.fd0,a));
        const curIdx=Math.round((S.fa-.5)/.5);
        const B=chart(vals,{sp:58,w:44,d:62,unit:175,id:"yf",tone:i=>i===curIdx?"sun":vals[i]<.4?"bad":"acc"});
        return {B,L:[above(B[curIdx],`${S.fa.toFixed(1)}cm² → ${pct(vals[curIdx])}`,{tone:"sun"}),under(B[0],"작은 칩"),under(B[7],"큰 칩")],V:[[0,0,195]]};
       }},
      {n:"결함이 반이면",k:"직접 해보기",h:"결함을 반으로 줄이면 얼마나 오를까요?",
       b:`<p>칩 넓이가 2.5cm²일 때 결함 밀도를 <b>절반</b>으로 줄여 봐요. 수율이 단순히 조금 오르는지 확인해 보세요.</p>`,
       c:S=>{
        const y1=poissY(S.hd0,2.5), y2=poissY(S.hd0/2,2.5);
        return ctl(range("원래 결함 밀도 D0","hd0",S.hd0,.10,.80,.10,S.hd0.toFixed(2)+"개/cm²","0.10","0.80"))+`<p>원래 <b>${pct(y1)}</b>에서 절반으로 줄이면 <b>${pct(y2)}</b>로 뛰어요. ${y1<.4?"낮은 수율에서는 결함을 반으로 줄일 때 좋은 칩이 두 배 가까이 늘어요.":"이미 수율이 높을수록 오르는 폭은 조금씩 작아져요."}</p>`;
       },
       scene:S=>{
        const s1=sprinkle(S.hd0,3), s2=sprinkle(S.hd0/2,4);
        const w1=part("chipfab4Wafer","w1",-165,0,{w:168,d:168,grid:G,cells:s1.cells,dots:s1.dots});
        const w2=part("chipfab4Wafer","w2",165,0,{w:168,d:168,grid:G,cells:s2.cells,dots:s2.dots});
        return {B:[w1,w2],L:[above(w1,`원래 ${pct(poissY(S.hd0,2.5))}`,{tone:"bad"}),under(w1,`D0 = ${S.hd0.toFixed(2)}`),above(w2,`절반 ${pct(poissY(S.hd0/2,2.5))}`,{tone:"ok"}),under(w2,`D0 = ${(S.hd0/2).toFixed(2)}`)],W:[{...link(w1,w2),arrow:1,flow:go2(1.6,"green",2)}]};
       }},
      {n:"수율과 값",k:"직접 해보기",h:"수율 90%와 70%, 칩 한 개 값은?",legend:"웨이퍼 한 장에 칩 100개가 들어간다고 본 예시예요.",
       b:`<p>수율이 낮으면 살아남은 칩이 버린 칩 값까지 떠안아요.</p>`,
       c:S=>{
        const wv=COST_W[S.wc], cNow=wv/S.yp, c90=wv/90, c70=wv/70;
        return ctl(range("수율","yp",S.yp,30,95,5,S.yp+"%","30%","95%")+picks("웨이퍼 값(예시)","wc",COST_W.map(v=>num(v)+"만"),S.wc))+`<p>개당 <b>${cNow.toFixed(1)}만 원</b>. 90%(${c90.toFixed(1)}만)보다 70%(${c70.toFixed(1)}만)가 약 <b>29%</b> 비싸요.</p>`;
       },
       r:`초기 수율을 몇 %만 끌어올려도 칩 값이 크게 내려가요.`,
       scene:S=>{
        const wv=COST_W[S.wc], ys=[90,70,50,S.yp], cs=ys.map(y=>wv/y), mx=Math.max(...cs);
        const B=chart(cs,{sp:115,w:66,d:62,unit:165/mx,id:"yc",tone:i=>i===3?"sun":i===0?"green":i===1?"acc":"bad"});
        const nm=["90%","70%","50%",`지금 ${S.yp}%`];
        return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${nm[i]} · ${cs[i].toFixed(1)}만`,{tone:i===3?"sun":"mute"})),V:[[0,0,190]]};
       }},
      {n:"수율 높이기",k:"개념",h:"공장에서 수율을 끌어올리는 네 가지",legend:EX,
       b:`<p>수율을 올리려고 공장 곳곳에서 결함을 줄이고 피해 가요.</p>`+table(["방법","하는 일"],[["클린룸","공기 속 먼지 알갱이 줄이기"],["중간 검사","결함이 생긴 단계를 빨리 찾기"],["예비 칸 두기","메모리에 여분 줄을 미리 넣기"],["설계 다듬기","불량이 잘 나는 무늬 피하기"]]),
       scene:()=>{
        const wf=part("chipfab4Wafer","wf",-180,0,{w:168,d:168,grid:6,cells:seq(24,()=>"ok")});
        const cl=part("safe","cl",140,-145,{icon:"shield",m:"teal"});
        const pr=part("chipfab4Rig","pr",140,0,{kind:"probe",w:96,d:88,h:92,label:"검사"});
        const sp=part("chip","sp",140,155,{m:"sun",text:"예비"});
        return {B:[wf,cl,pr,sp],L:[under(wf,"높아진 수율"),above(cl,"클린룸"),under(pr,"중간 검사"),under(sp,"예비 회로")],W:[link(wf,cl,{at:-20}),link(wf,pr),link(wf,sp,{at:-20})]};
       }}
    ]
  };
})();

/* ═════════ 3. 칩이 크면 불리해요 ═════════ */
const BIGCHIP=(()=>{
  // 300mm 웨이퍼(유효 반지름 145mm) 안에 정사각형 칩(넓이 a cm²)이 몇 개 들어가는지 격자 계산
  const grossDies=a=>{
    const s=Math.sqrt(a*100)+.1, R=145, n=Math.ceil(R/s);
    let cnt=0;
    for(let r=-n;r<n;r++) for(let c=-n;c<n;c++){
      let ok=1;
      for(const dx of [0,1]) for(const dy of [0,1]) if(((c+dx)*s)**2+((r+dy)*s)**2>R*R) ok=0;
      if(ok) cnt++;
    }
    return Math.max(1,cnt);
  };
  const FIXED_DOTS=[[-.42,-.38],[.28,-.52],[-.15,.18],[.54,.12],[-.58,.32],[.12,.62]];
  const waferHit=(g,dots)=>{
    const hs=.91/g, out=[];
    for(let r=0;r<g;r++) for(let c=0;c<g;c++){
      const ux=((c+.5)/g-.5)*1.82, uy=((r+.5)/g-.5)*1.82;
      let ok=1;
      for(const dx of [-hs,hs]) for(const dy of [-hs,hs]) if((ux+dx)**2+(uy+dy)**2>.95*.95) ok=0;
      if(!ok) continue;
      const bad=dots.some(([x,y])=>Math.abs(x-ux)<=hs&&Math.abs(y-uy)<=hs);
      out.push(bad?"bad":"ok");
    }
    return out;
  };
  const SIZES=[{mm:8,g:10},{mm:12,g:8},{mm:16,g:6},{mm:22,g:4}];
  const SPLITS=[1,2,4];
  // 칩렛 조각 수에 따른 예시 비용(실리콘 + 연결/포장, 만 원)
  const chipletCost=n=>{
    const a=6/n, d0=.28, y=Math.exp(-d0*a);
    const silicon=(6/660*1000)/y*(1+0.04*(n-1)); // 총 6cm² 실리콘 원가 / 수율
    const pack=n===1?4:(4+n*3.8); // 인터포저 + 조립 + 추가 시험
    return {silicon,pack,total:silicon+pack,y};
  };
  const SAMPLES=[
    {nm:"작은 센서 칩",a:.2,desc:"한 장에 수천 개가 들어가고 수율도 아주 높아 개당 값이 아주 싸요."},
    {nm:"스마트폰 칩",a:1.2,desc:"적당한 크기로 수율과 성능의 균형을 맞춰요."},
    {nm:"대형 AI·그래픽 칩",a:6.0,desc:"들어가는 개수도 적은데 수율까지 낮아 개당 값이 확 뛰어요."}
  ];
  return {
    id:"bigchip",title:"칩이 크면 불리해요",sub:"같은 결함이라도 칩이 커지면 왜 좋은 칩이 뚝 떨어지고, 칩렛은 어떻게 풀까요?",legend:SIM,
    key:"큰 칩 수율 칩렛 인터포저 다이 크기 비용",
    init:()=>({step:0,sz:1,a:2.0,d0:.20,sp:0,sd0:.25,cn:4,mix:0,sm:1}),
    goals:[["큰 칩이 결함에 약한 까닭",0],["웨이퍼당 좋은 칩 수 계산",1],["칩렛으로 쪼개기",2],["이어 붙이는 비용과 균형",3]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const cs=waferHit(SIZES[S.sz].g,FIXED_DOTS), ok=cs.filter(x=>x==="ok").length; return [["칩 한 변",SIZES[S.sz].mm+"mm",0],["살아남은 비율",pct(ok/cs.length),1]]; }
      if(s===1){ const gr=grossDies(S.a), y=Math.exp(-S.d0*S.a); return [["한 장 칩 수",num(gr)+"개",0],["수율",pct(y),0],["좋은 칩 수",num(gr*y)+"개",1]]; }
      if(s===2){ const n=SPLITS[S.sp], y=Math.exp(-S.sd0*(6/n)); return [["조각 크기",(6/n).toFixed(1)+"cm²",0],["조각 수율",pct(y),1]]; }
      if(s===3){ const c=chipletCost(S.cn); return [["조각 수",S.cn+"개",0],["예시 총 비용",c.total.toFixed(1)+"만 원",1]]; }
      if(s===4) return [["방식",S.mix?"공정 섞어 쓰기":"모두 최신 공정",0],["상대 비용(예시)",S.mix?"약 72%":"100%",1]];
      if(s===5){ const sm=SAMPLES[S.sm], gr=grossDies(sm.a), gd=gr*Math.exp(-.20*sm.a); return [["좋은 칩 수",num(gd)+"개",0],["개당 제작비(예시)",(1000/gd).toFixed(2)+"만 원",1]]; }
      return [["설계 선택","3가지",0]];
    },
    steps:[
      {n:"큰 칩의 함정",k:"직접 해보기",h:"결함은 똑같은데 칩만 커졌어요",
       b:`<p>비 오는 날 작은 우산보다 큰 돗자리가 빗방울을 더 자주 맞아요. 결함 <b>6개</b>는 그대로 두고 칩 크기만 키워 보세요.</p>`,
       c:S=>{
        const o=SIZES[S.sz], cs=waferHit(o.g,FIXED_DOTS), ok=cs.filter(x=>x==="ok").length;
        return ctl(range("칩 한 변 크기","sz",S.sz,0,3,1,o.mm+"mm","작게","크게"))+`<p>전체 ${cs.length}개 중 <b>${ok}개(${pct(ok/cs.length)})</b>가 살았어요. ${S.sz>=2?"결함 수는 그대로인데 칩이 커져서 거의 다 맞았어요.":"칩이 작으면 결함 사이로 멀쩡한 칩이 많이 살아남아요."}</p>`;
       },
       scene:S=>{
        const o=SIZES[S.sz], cs=waferHit(o.g,FIXED_DOTS), ok=cs.filter(x=>x==="ok").length;
        const wf=part("chipfab4Wafer","wf",-125,0,{grid:o.g,cells:cs,dots:FIXED_DOTS});
        const br=part("bar","sur",160,0,{w:74,d:66,h:12+(ok/cs.length)*165,m:ok/cs.length>.6?"green":ok/cs.length>.35?"sun":"bad",grow:1});
        return {B:[wf,br],L:[under(wf,"결함 6개 고정"),above(br,`생존 ${pct(ok/cs.length)}`,{tone:ok/cs.length>.6?"ok":"bad"}),under(br,`${ok} / ${cs.length}개`)],V:[[160,0,190]]};
       }},
      {n:"몇 개 나오나",k:"직접 해보기",h:"한 장에서 나오는 좋은 칩 수 계산",legend:"지름 300mm 웨이퍼(유효 지름 290mm) 기준으로 계산했어요.",
       b:`<p>칩이 커지면 한 장에 들어가는 수가 줄고 수율도 내려가요. <b>좋은 칩 수</b>를 계산해 보세요.</p>`,
       c:S=>{
        const gr=grossDies(S.a), y=Math.exp(-S.d0*S.a), gd=gr*y;
        return ctl(range("칩 넓이 A","a",S.a,.5,6.0,.5,S.a.toFixed(1)+"cm²","0.5cm²","6.0cm²")+range("결함 밀도 D0","d0",S.d0,.05,.40,.05,S.d0.toFixed(2)+"개/cm²","낮음","높음"))+`<p>전체 <b>${num(gr)}개</b> × 수율 <b>${pct(y)}</b> = 좋은 칩 <b>${num(gd)}개</b>예요.</p>`;
       },
       r:`큰 네모는 둥근 가장자리에 빈칸이 커져 넓이 비율보다 개수가 더 줄어요.`,
       scene:S=>{
        const gr=grossDies(S.a), y=Math.exp(-S.d0*S.a), gd=gr*y, g=S.a<=1?10:S.a<=2.5?8:S.a<=4?6:4;
        const cs=waferHit(g,FIXED_DOTS.slice(0,Math.round(S.d0*14)));
        const wf=part("chipfab4Wafer","wf",-150,0,{grid:g,cells:cs});
        const b1=part("bar","gr",100,0,{w:60,d:56,h:Math.min(170,12+Math.sqrt(gr)*5.2),m:"steel",grow:1});
        const b2=part("bar","gd",230,0,{w:60,d:56,h:Math.min(170,12+Math.sqrt(gd)*5.2),m:"green",grow:1});
        return {B:[wf,b1,b2],L:[under(wf,"300mm 웨이퍼"),above(b1,`전체 ${num(gr)}개`),under(b2,`좋은 칩 ${num(gd)}개`,{tone:"ok"})],V:[[230,0,185]]};
       }},
      {n:"작게 쪼개기",k:"직접 해보기",h:"큰 칩 하나 vs 작은 칩렛 여러 개",
       b:`<p>큰 접시가 깨지면 통째로 버리지만, 작은 접시 네 개면 깨진 하나만 바꾸면 돼요. 작게 만든 조각을 <b>칩렛</b>이라고 해요.</p>`,
       c:S=>{
        const n=SPLITS[S.sp], y1=Math.exp(-S.sd0*6), yn=Math.exp(-S.sd0*(6/n));
        return ctl(picks("총 6cm²를 어떻게 만들까요?","sp",["큰 칩 1개","칩렛 2개","칩렛 4개"],S.sp)+GAP+range("결함 밀도 D0","sd0",S.sd0,.10,.50,.05,S.sd0.toFixed(2),"0.10","0.50"))+`<p>조각 수율이 <b>${pct(yn)}</b>예요. ${n===1?"결함 하나에 6cm² 전체를 버려요.":`큰 칩 한 개(${pct(y1)})보다 조각 수율이 높아 버리는 실리콘이 크게 줄어요.`}</p>`;
       },
       scene:S=>{
        const n=SPLITS[S.sp], y1=Math.exp(-S.sd0*6), yn=Math.exp(-S.sd0*(6/n));
        const a=part("chipfab4Pkg","big",-185,0,{mode:"stack",dies:1,cols:["bad"]});
        const b=part("chipfab4Pkg","sml",25,0,{mode:"stack",dies:n,cols:["acc","acc","teal","teal"]});
        const br=part("bar","sy",235,0,{w:66,d:60,h:12+yn*160,m:"green",grow:1});
        return {B:[a,b,br],L:[under(a,`큰 칩 1개 (${pct(y1)})`),under(b,n===1?"그대로 1개":`칩렛 ${n}개`),above(br,`조각 수율 ${pct(yn)}`,{tone:"ok"})],W:[{...link(a,b),arrow:1}],V:[[235,0,185]]};
       }},
      {n:"잇는 비용",k:"직접 해보기",h:"조각을 이어 붙이면 새 비용이 들어요",legend:EX,
       b:`<p>칩렛을 너무 잘게 나누면 조각을 잇는 배선판과 조립·시험 비용이 커져요.</p>`,
       c:S=>{
        const c=chipletCost(S.cn);
        return ctl(pickN("칩렛 조각 수","cn",[1,2,4,6,8],S.cn,"개"))+`<p>실리콘 <b>${c.silicon.toFixed(1)}만</b> + 연결 <b>${c.pack.toFixed(1)}만</b> = <b>${c.total.toFixed(1)}만 원</b>(예시). ${S.cn===4?"수율과 연결 비용이 잘 맞아요.":S.cn===1?"수율이 낮아 실리콘 값이 비싸요.":S.cn>4?"잘게 나눌수록 연결비가 커져요.":"2~4개 사이가 유리해요."}</p>`;
       },
       r:`조각 사이를 오가는 신호는 한 칩 안보다 전기나 시간이 조금 더 들 수 있어요.`,
       scene:S=>{
        const ns=[1,2,4,6,8], cs=ns.map(chipletCost), mx=Math.max(...cs.map(x=>x.total));
        const B=chart(cs.map(x=>x.total),{sp:98,w:58,d:58,unit:165/mx,id:"cc",tone:i=>ns[i]===S.cn?"sun":ns[i]===4?"green":"acc"});
        return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${ns[i]}개 · ${cs[i].total.toFixed(0)}만`,{tone:ns[i]===S.cn?"sun":"mute"})),V:[[0,0,190]]};
       }},
      {n:"섞어 쓰기",k:"직접 해보기",h:"꼭 필요한 조각만 비싼 공정으로",legend:EX,
       b:`<p>계산하는 코어는 최신 공정 효과가 크지만, 입출력 회로는 공정을 줄여도 크기가 잘 안 줄어요. 칩렛은 공정을 섞어 쓸 수 있어요.</p>`,
       c:S=>ctl(picks("만드는 방식","mix",["모두 최신 공정","계산만 최신 + 입출력은 넉넉한 공정"],S.mix))+`<p>${S.mix?"비싼 최신 웨이퍼를 꼭 필요한 계산 조각에만 써서 전체 비용을 크게 줄여요.":"크기가 잘 안 줄어드는 입출력 회로까지 비싼 최신 웨이퍼 자리를 차지해요."}</p>`,
       scene:S=>{
        const pk=part("chipfab4Pkg","mx",-120,0,{mode:"stack",dies:4,cols:S.mix?["acc","acc","teal","teal"]:["acc","acc","acc","acc"]});
        const b1=part("bar","c1",115,0,{w:64,d:58,h:165,m:"steel",grow:1});
        const b2=part("bar","c2",240,0,{w:64,d:58,h:S.mix?118:165,m:S.mix?"green":"bad",grow:1});
        return {B:[pk,b1,b2],L:[under(pk,S.mix?"공정 섞어 쓰기":"모두 같은 공정"),above(b1,"기준 100%"),under(b2,S.mix?"약 72%":"100%",{tone:S.mix?"ok":"bad"})],V:[[240,0,185]]};
       }},
      {n:"값 비교하기",k:"직접 해보기",h:"작은 칩이 훨씬 싼 까닭",legend:"300mm 웨이퍼 1,000만 원, D0=0.20으로 계산한 예시예요.",
       b:`<p>같은 웨이퍼에서 나와도 칩 크기에 따라 개당 제작비가 수십~수백 배까지 벌어져요. 세 칩을 비교해 보세요.</p>`,
       c:S=>{
        const sm=SAMPLES[S.sm], gr=grossDies(sm.a), y=Math.exp(-.20*sm.a), gd=gr*y;
        return ctl(picks("칩 종류","sm",SAMPLES.map(x=>x.nm),S.sm))+`<p>넓이 ${sm.a}cm², 좋은 칩 <b>${num(gd)}개</b>, 개당 약 <b>${(1000/gd).toFixed(2)}만 원</b>. ${sm.desc}</p>`;
       },
       scene:S=>{
        const B=[], L=[];
        SAMPLES.forEach((sm,i)=>{
          const gd=grossDies(sm.a)*Math.exp(-.20*sm.a), cost=1000/gd, sel=i===S.sm, x=-215+i*215;
          const sz=64+i*24, pk=part("chipfab4Pkg","sm"+i,x,90,{mode:"bare",w:sz,d:sz,h:40,m:sel?"sun":"navy",hit:["sm",i]});
          const br=part("bar","cb"+i,x,-75,{w:62,d:58,h:Math.max(14,(Math.log10(cost)+1.2)*48),m:sel?"bad":"acc",grow:1});
          B.push(br,pk);
          L.push(above(br,`${cost.toFixed(2)}만 원`,{tone:sel?"sun":"mute"}),under(pk,sm.nm.split(" ")[0],{tone:sel?"":"mute"}));
        });
        return {B,L,V:[[0,-75,185]]};
       }},
      {n:"균형 잡기",k:"개념",h:"성능과 값 사이에서 고르기",legend:EX,
       b:`<p>무조건 작은 칩이나 칩렛이 정답은 아니에요. 용도에 맞춰 성능과 값을 저울질해요.</p>`+table(["모양","장점","어울리는 곳"],[["작은 단일 칩","수율 높고 값이 쌈","센서·가전·통신 칩"],["큰 단일 칩","내부 연결이 가장 빠름","최고 속도 단일 코어"],["칩렛 묶음","수율·공정 혼합 유리","대형 서버·AI 칩"]]),
       scene:()=>{
        const a=part("chipfab4Pkg","eq0",-220,0,{mode:"bare",w:78,d:78,h:40,m:"teal"});
        const b=part("chipfab4Pkg","eq1",0,0,{mode:"bare",w:124,d:124,h:44,m:"navy"});
        const c=part("chipfab4Pkg","eq2",225,0,{mode:"stack",dies:4,cols:["acc","acc","teal","teal"]});
        return {B:[a,b,c],L:[under(a,"작은 단일 칩"),above(b,"큰 단일 칩"),under(c,"칩렛 묶음",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ═════════ 4. 웨이퍼를 잘라 칩으로 ═════════ */
const DICING=(()=>{
  const G=6, N=24;
  const BAD_SET=new Set([2,9,17,22]);
  const DMG=[
    {nm:"흠집 없음",st:0,ans:0,why:"가장자리가 깨끗해 다음 단계로 넘겨요."},
    {nm:"선 안쪽 깨짐",st:1,ans:1,why:"회로 안쪽까지 번졌는지 확대해 다시 확인해요."},
    {nm:"회로까지 금",st:2,ans:2,why:"사용 중 금이 커져 고장 나므로 불량 처리해요."}
  ];
  const ORD=["웨이퍼 시험","테이프 붙이기","선 따라 자르기","좋은 칩 올리기"];
  return {
    id:"dicing",title:"웨이퍼를 잘라 칩으로",sub:"둥근 웨이퍼 한 장을 수백 개의 낱개 칩으로 안전하게 나누는 과정이에요.",legend:EX,
    key:"다이싱 스크라이브 선 커프 레이저 웨이퍼 지도 테이프",
    init:()=>({step:0,tool:0,chipMm:4,kerfUm:50,dmg:0,judge:-1,scanned:0,ord:[]}),
    acts:{
      scan:S=>{ S.scanned=Math.min(N,S.scanned+6); },
      resetScan:S=>{ S.scanned=0; },
      pick0:S=>{ if(!S.ord.includes(0)) S.ord=[...S.ord,0]; },
      pick1:S=>{ if(!S.ord.includes(1)) S.ord=[...S.ord,1]; },
      pick2:S=>{ if(!S.ord.includes(2)) S.ord=[...S.ord,2]; },
      pick3:S=>{ if(!S.ord.includes(3)) S.ord=[...S.ord,3]; },
      resetOrd:S=>{ S.ord=[]; }
    },
    changed:(S,k)=>{ if(k==="dmg") S.judge=-1; },
    goals:[["스크라이브 선과 절단 방법",0],["자르는 폭과 잃는 넓이",2],["자르기 전 시험과 지도",4],["잘라 골라 올리는 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["칩 사이 길","스크라이브 선",0]];
      if(s===1) return [["도구",S.tool?"레이저":"다이아몬드 날",0],["자르는 폭(예시)",S.tool?"10~25µm":"40~80µm",1]];
      if(s===2){ const k=S.kerfUm/1000, loss=1-(S.chipMm/(S.chipMm+k))**2; return [["자르는 폭",S.kerfUm+"µm",0],["잃는 넓이",(loss*100).toFixed(1)+"%",1]]; }
      if(s===3) return [["판정",S.judge<0?"골라 보세요":S.judge===DMG[S.dmg].ans?"맞아요":"다시 보기",1]];
      if(s===4){ const bad=[...BAD_SET].filter(i=>i<S.scanned).length; return [["시험 완료",`${S.scanned} / ${N}개`,0],["찾은 불량",bad+"개",1]]; }
      if(s===5) return [["고른 순서",`${S.ord.length} / 4`,1]];
      return [["웨이퍼 1장","수백 개 칩으로",0]];
    },
    steps:[
      {n:"자르는 길",k:"개념",h:"칩과 칩 사이에 도로를 비워 둬요",
       b:`<p>초콜릿 판에 부러뜨리는 홈이 있듯, 웨이퍼에서도 칩 사이에 좁은 길을 남겨 둬요. 이 길을 <b>스크라이브 선</b>이라고 해요.</p><p>회로를 다치지 않고 이 길만 따라 잘라 내야 해요.</p>`,
       r:`이 길에는 정렬 표시나 시험용 작은 회로를 넣어 두었다가, 자를 때 함께 없애요.`,
       scene:()=>{
        const wf=part("chipfab4Wafer","wf",-120,0,{grid:G,cuts:1});
        const pk=part("chipfab4Pkg","die",180,0,{mode:"bare",m:"acc",mark:"칩"});
        return {B:[wf,pk],L:[under(wf,"스크라이브 선"),above(pk,"잘라 낼 칩")],W:[{...link(wf,pk),arrow:1}]};
       }},
      {n:"날과 레이저",k:"직접 해보기",h:"다이아몬드 날과 레이저로 잘라요",
       b:`<p>실리콘은 아주 단단해서 아주 얇은 <b>다이아몬드 톱날</b>이나 <b>레이저</b>로 잘라요. 두 방법을 비교해 보세요.</p>`,
       c:S=>ctl(picks("자르는 도구","tool",["다이아몬드 톱날","레이저 절단"],S.tool))+`<p>${S.tool?"<b>레이저</b>는 닿지 않고 잘라 금이 덜 가고, 자르는 폭도 10~25µm(예시)로 좁아요. 대신 장비 값이 비싸요.":"<b>다이아몬드 날</b>은 물을 뿌려 식히며 빠르게 잘라요. 다만 폭이 40~80µm(예시)로 넓고 가장자리가 살짝 깨질 수 있어요."}</p>`,
       scene:S=>{
        const rig=part("chipfab4Rig","saw",-170,0,{kind:"saw",beam:S.tool});
        const wf=part("chipfab4Wafer","wf",110,0,{grid:G,cuts:S.tool?2:1,kerf:S.tool?.05:.13});
        return {B:[rig,wf],L:[under(rig,S.tool?"레이저 절단기":"다이아몬드 절단기"),above(wf,S.tool?"좁고 깔끔한 길":"넓은 절단 폭",{tone:S.tool?"ok":"sun"})],W:[{...link(rig,wf),flow:go2(1.4,S.tool?"sun":"acc",2)}]};
       }},
      {n:"잃는 넓이",k:"직접 해보기",h:"자르는 폭만큼 사라지는 넓이 계산",legend:SIM,
       b:`<p>나무를 톱으로 썰면 톱밥이 생기듯, 자르는 폭(<b>커프</b>)만큼 실리콘이 가루가 되어 사라져요.</p>`,
       c:S=>{
        const k=S.kerfUm/1000, loss=1-(S.chipMm/(S.chipMm+k))**2;
        return ctl(range("칩 한 변 크기","chipMm",S.chipMm,1,10,1,S.chipMm+"mm","작은 칩","큰 칩")+range("자르는 폭(커프)","kerfUm",S.kerfUm,20,100,10,S.kerfUm+"µm","좁게","넓게"))+`<p>전체의 <b>${(loss*100).toFixed(1)}%</b>가 자르는 길로 사라져요. ${loss>.1?"칩이 작을수록 자르는 폭의 손실이 아주 커져요.":"칩이 크거나 폭이 좁으면 잃는 비율이 작아요."}</p>`;
       },
       scene:S=>{
        const k=S.kerfUm/1000, loss=1-(S.chipMm/(S.chipMm+k))**2;
        const wf=part("chipfab4Wafer","wf",-155,0,{grid:S.chipMm<=3?8:6,cuts:2,kerf:.04+(S.kerfUm-20)/80*.16});
        const b1=part("bar","kp",100,0,{w:62,d:58,h:155*(1-loss),m:"green",grow:1});
        const b2=part("bar","ls",230,0,{w:62,d:58,h:Math.max(10,155*loss*4),m:"bad",grow:1});
        return {B:[wf,b1,b2],L:[under(wf,`폭 ${S.kerfUm}µm`),above(b1,`칩 ${(100-loss*100).toFixed(1)}%`,{tone:"ok"}),under(b2,`손실 ${(loss*100).toFixed(1)}%`,{tone:"bad"})],V:[[230,0,185]]};
       }},
      {n:"금이 가면",k:"직접 해보기",h:"자르다 가장자리에 금이 갔어요",
       b:`<p>자른 칩의 가장자리를 보고 알맞은 판정을 골라 보세요.</p>`,
       c:S=>{
        const d=DMG[S.dmg];
        return ctl(picks("검사할 칩","dmg",DMG.map(x=>x.nm),S.dmg)+GAP+picks("내 판정","judge",["통과","재확인","불량"],S.judge))+`<p>${S.judge<0?"위의 세 판정 가운데 골라 보세요.":S.judge===d.ans?`<b>맞아요!</b> ${d.why}`:`다시 봐요. ${d.why}`}</p>`;
       },
       r:`가장자리에는 금이 번지지 않도록 금속 울타리(실 링)를 둘러요.`,
       scene:S=>{
        const d=DMG[S.dmg];
        const pk=part("chipfab4Pkg","die",-130,0,{mode:"bare",m:"navy",crack:d.st});
        const mon=part("monitor","mon",155,0,{text:S.judge<0?"판정?":["통과","재확인","불량"][S.judge],fs:22,st:S.judge<0?"busy":S.judge===d.ans?"ok":"bad"});
        return {B:[pk,mon],L:[under(pk,d.nm),above(mon,S.judge<0?"어떻게 판정할까요?":S.judge===d.ans?"알맞은 판정":"다시 확인",{tone:S.judge<0?"sun":S.judge===d.ans?"ok":"bad"})],W:[link(pk,mon)]};
       }},
      {n:"먼저 시험",k:"직접 해보기",h:"자르기 전에 웨이퍼 채로 시험해요",
       b:`<p>포장 값이 비싸 자르기 전에 바늘로 찍어 <b>웨이퍼 지도</b>에 표시해 둬요.</p>`,
       c:S=>{
        const bad=[...BAD_SET].filter(i=>i<S.scanned).length;
        return ctl(act("scan",S.scanned<N?"6개 구역 시험하기":"시험 끝!")+act("resetScan","처음부터",1))+`<p>${!S.scanned?"단추를 눌러 웨이퍼를 훑어 보세요.":S.scanned<N?`${S.scanned}개 확인, 불량 ${bad}개를 표시했어요.`:`끝! 좋은 칩 <b>${N-bad}개</b>만 포장 단계로 보내요.`}</p>`;
       },
       r:`예전에는 불량 칩에 빨간 잉크를 찍었지만, 요즘은 전자 지도로 넘겨줘요.`,
       scene:S=>{
        const cells=seq(N,i=>i>=S.scanned?"off":BAD_SET.has(i)?"bad":"ok");
        const pr=part("chipfab4Rig","pr",-180,0,{kind:"probe",label:`${S.scanned}/${N}`,st:S.scanned===N?"ok":"busy"});
        const wf=part("chipfab4Wafer","wf",110,0,{grid:G,cells});
        return {B:[pr,wf],L:[under(pr,"웨이퍼 프로버"),above(wf,S.scanned?`불량 표시 완료`:"시험 대기",{tone:S.scanned===N?"ok":"sun"})],W:[{...link(pr,wf),flow:S.scanned<N?go2(1.4,"sun",2):null}]};
       }},
      {n:"골라 올리기",k:"직접 해보기",h:"자르고 옮기는 순서를 맞춰 봐요",
       b:`<p>좋은 칩만 골라 올리는 순서를 차례대로 눌러 보세요.</p>`,
       c:S=>{
        const done=S.ord.length===4, ok=done&&S.ord.every((v,i)=>v===i);
        return ctl(`<div class="lb">차례대로 고르기</div><div class="picks">${ORD.map((t,i)=>`<button type="button" data-act="pick${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}</div>`+GAP+act("resetOrd","지우기",1))+`<p>${!S.ord.length?"첫 번째로 할 일을 눌러 보세요.":!done?`선택(${S.ord.length}/4): ${S.ord.map(i=>ORD[i].split(" ")[0]).join(" → ")}`:ok?"<b>완벽해요!</b> 시험 → 테이프 → 절단 → 선별 순서예요.":"어긋났어요. 자르기 전에 시험하고 테이프를 먼저 붙여요."}</p>`;
       },
       r:`자른 뒤 테이프를 살짝 당겨 틈을 벌려 좋은 칩만 집어요.`,
       scene:S=>{
        const belt=part("belt","blt",0,60,{w:460,d:54,h:28});
        const items=[
          part("chipfab4Rig","st0",-195,-50,{kind:"probe",w:78,d:70,h:76,st:S.ord.includes(0)?"ok":"off"}),
          part("pad","st1",-65,-50,{w:84,d:84,h:14,m:S.ord.includes(1)?"sun":"off",text:"테이프"}),
          part("chipfab4Rig","st2",65,-50,{kind:"saw",beam:1,w:78,d:70,h:76,st:S.ord.includes(2)?"ok":"off"}),
          part("chipfab4Pkg","st3",195,-50,{mode:"bare",w:82,d:82,h:40,m:S.ord.includes(3)?"green":"off"})
        ];
        return {B:[belt,...items],L:items.map((b,i)=>{ const p=S.ord.indexOf(i); return (i%2?under:above)(b,p>=0?`${p+1}번`:ORD[i].split(" ")[0],{tone:p>=0?(p===i?"ok":"bad"):"mute"}); })};
       }},
      {n:"수백 개의 칩",k:"개념",h:"둥근 판 한 장이 수백 개의 칩으로",
       b:`<p>지름 300mm 웨이퍼 한 장은 시험과 절단을 거쳐 수백 개의 낱개 <b>다이</b>로 나뉘어요.</p><p>이제 이 여린 맨 칩을 감싸고 다리를 이어 쓸 수 있게 만드는 <b>포장</b> 단계로 넘어가요.</p>`,
       scene:()=>{
        const wf=part("chipfab4Wafer","wf",-220,0,{w:168,d:168,grid:G,cuts:2,cells:seq(N,i=>BAD_SET.has(i)?"bad":"ok")});
        const blt=part("belt","blt",15,0,{w:150,d:52,h:26});
        const ds=seq(4,i=>part("chipfab4Pkg","od"+i,175+(i%2)*88,-58+Math.floor(i/2)*115,{mode:"bare",w:70,d:70,h:34,m:"teal"}));
        return {B:[wf,blt,...ds],L:[under(wf,"웨이퍼 1장"),above(blt,"좋은 칩 선별",{tone:"sun"}),under(ds[3],"낱개 다이들")],W:[{...link(wf,blt),flow:go2(1.4,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 5. 칩을 감싸 쓰게 만들기 ═════════ */
const PACKAGE=(()=>{
  const COOL=[
    {nm:"맨 포장",r:1.2,fins:0,desc:"열이 잘 안 빠져 작은 전력에도 금세 뜨거워져요."},
    {nm:"방열판",r:.6,fins:1,desc:"금속 날개로 공기와 닿는 면을 넓혀 온도를 낮춰요."},
    {nm:"방열판+팬",r:.35,fins:1,desc:"바람으로 뜨거운 공기를 밀어내 높은 전력도 버텨요."}
  ];
  const HAZ=[
    ["습기·먼지","맨 칩의 미세 배선이 녹슬거나 합선될 수 있어요.","수지가 틈 없이 막아 습기와 먼지가 못 들어와요."],
    ["충격","유리처럼 얇은 실리콘과 가는 실이 쉽게 끊어져요.","단단한 수지가 감싸 충격을 대신 받아 줘요."],
    ["정전기","정전기 한 번에 내부 스위치가 타 버릴 수 있어요.","겉이 절연 수지로 덮여 다루기 훨씬 안전해요."]
  ];
  const STACK=[
    {nm:"따로 놓기",bw:"1×(예시)",dist:"수 cm",desc:"기판 위 긴 구리 선을 지나 속도와 전력에 손해가 있어요."},
    {nm:"나란히(2.5D)",bw:"4×(예시)",dist:"수 mm",desc:"중간판(인터포저) 위에 칩과 메모리를 바짝 붙여 선을 늘려요."},
    {nm:"쌓기(3D)",bw:"8×(예시)",dist:"수십 µm",desc:"칩을 수직으로 쌓아 거리가 가장 짧아요. 방열이 중요해요."}
  ];
  const PORD=["기판에 붙이기","전기선 잇기","수지로 감싸기","단자·표시"];
  return {
    id:"package",title:"칩을 감싸 쓰게 만들기",sub:"손톱만 한 맨 칩에 다리를 잇고, 열을 빼고, 단단히 감싸는 포장 기술이에요.",legend:EX,
    key:"패키징 와이어 본딩 플립칩 열 저항 방열판 몰딩 2.5D 3D",
    init:()=>({step:0,wire:0,pwr:50,cool:1,haz:0,cov:1,st:1,ord:[]}),
    acts:{
      p0:S=>{ if(!S.ord.includes(0)) S.ord=[...S.ord,0]; },
      p1:S=>{ if(!S.ord.includes(1)) S.ord=[...S.ord,1]; },
      p2:S=>{ if(!S.ord.includes(2)) S.ord=[...S.ord,2]; },
      p3:S=>{ if(!S.ord.includes(3)) S.ord=[...S.ord,3]; },
      resetP:S=>{ S.ord=[]; }
    },
    goals:[["맨 칩에 포장이 필요한 이유",0],["금속 실과 뒤집어 붙이기",1],["열 빼기와 열 저항 계산",2],["수지 보호와 여러 칩 쌓기",3],["포장 순서 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["포장의 역할","보호 · 연결 · 방열",0]];
      if(s===1) return [["연결 방식",S.wire?"플립칩":"와이어 본딩",0],["다리 수(예시)",S.wire?"수천 개":"수십~수백 개",1]];
      if(s===2){ const t=25+S.pwr*COOL[S.cool].r; return [["칩 온도",Math.round(t)+"°C",1],["상태",t>100?"과열 위험!":"안전",1]]; }
      if(s===3) return [["상태",S.cov?"수지로 감쌈":"맨 칩",0],["보호",S.cov?"안전":"위험",1]];
      if(s===4) return [["배치",STACK[S.st].nm,0],["신호 거리",STACK[S.st].dist,1]];
      if(s===5) return [["포장이 주는 힘","속도 · 전력 · 열",0]];
      return [["고른 순서",`${S.ord.length} / 4`,1]];
    },
    steps:[
      {n:"맨 칩은 약해요",k:"개념",h:"맨 실리콘 칩은 유리처럼 깨져요",
       b:`<p>잘라 낸 맨 칩은 얇아 잘 깨지고, 접점이 너무 작아 회로판에 바로 꽂을 수 없어요. 그래서 튼튼히 감싸고 다리를 넓혀 주는 <b>패키징</b>(포장)을 해요.</p>`,
       r:`우리가 컴퓨터 기판 위에서 보는 검은 네모가 바로 포장을 마친 칩이에요.`,
       scene:()=>{
        const a=part("chipfab4Pkg","bare",-180,0,{mode:"bare",m:"navy",mark:"맨 칩"});
        const b=part("chip","pkg",165,0,{w:116,d:116,h:38,m:"sun",text:"완성 칩",fs:18});
        return {B:[a,b],L:[under(a,"깨지기 쉬운 다이"),above(b,"다리와 껍질 완성",{tone:"ok"})],W:[{...link(a,b),arrow:1,flow:go2(1.6,"sun",2)}]};
       }},
      {n:"다리 잇기",k:"직접 해보기",h:"금속 실로 잇기와 뒤집어 붙이기",
       b:`<p>칩의 미세한 접점을 바깥 기판 다리와 이어야 해요. 대표적인 두 방식을 바꿔 보며 차이를 살펴보세요.</p>`,
       c:S=>ctl(picks("연결 방식","wire",["금속 실 잇기(와이어 본딩)","뒤집어 붙이기(플립칩)"],S.wire))+`<p>${S.wire?"<b>플립칩</b>은 칩을 뒤집어 밑면 전체에 작은 납 공(범프)으로 바로 붙여요. 다리를 아주 많이 놓고 신호 길도 짧아요.":"<b>와이어 본딩</b>은 가장자리에서 가는 금속 실로 하나씩 이어요. 값이 싸고 단순하지만 다리 수에 한계가 있어요."}</p>`,
       scene:S=>{
        const pk=part("chipfab4Pkg","pk",-120,0,{mode:S.wire?"flip":"wire",w:152,d:152,h:64,mark:S.wire?"뒤집음":"실 잇기"});
        const mon=part("monitor","mon",175,0,{text:S.wire?"수천 다리":"수백 다리",fs:19,st:S.wire?"ok":"busy"});
        return {B:[pk,mon],L:[under(pk,S.wire?"플립칩 (범프 연결)":"와이어 본딩"),above(mon,S.wire?"짧고 많은 통로":"단순하고 저렴함",{tone:S.wire?"ok":"sun"})],W:[link(pk,mon)]};
       }},
      {n:"열 빼기",k:"직접 해보기",h:"칩의 열을 식혀야 멈추지 않아요",legend:"주변 온도 25°C, 열 저항은 설명을 위한 예시 값이에요.",
       b:`<p><b>온도 = 25°C + 전력 × 열 저항</b>이에요. 100°C를 넘지 않게 식혀 보세요.</p>`,
       c:S=>{
        const cl=COOL[S.cool], t=25+S.pwr*cl.r;
        return ctl(range("칩 전력","pwr",S.pwr,10,150,10,S.pwr+"W","10W","150W")+picks("식히기","cool",COOL.map(x=>x.nm),S.cool))+`<p>25 + ${S.pwr} × ${cl.r} = <b>${Math.round(t)}°C</b>. ${t>100?"<b>과열!</b> 방열판·팬으로 열 저항을 낮춰요.":cl.desc}</p>`;
       },
       r:`열이 전해지고 빠져나가는 원리는 열과 냉난방(hvac) 앱에서 자세히 다뤄요.`,
       scene:S=>{
        const cl=COOL[S.cool], t=25+S.pwr*cl.r, hot=Math.min(1,Math.max(0,(t-30)/90));
        const pk=part("chipfab4Pkg","ht",-125,0,{mode:"heat",w:148,d:148,h:68,hot,fins:cl.fins});
        const br=part("bar","tb",165,0,{w:72,d:66,h:Math.min(180,14+t*1.15),m:t>100?"bad":t>75?"sun":"teal",grow:1});
        return {B:[pk,br],L:[under(pk,cl.nm),above(br,`${Math.round(t)}°C`,{tone:t>100?"bad":t>75?"sun":"ok"}),under(br,"칩 온도")],V:[[165,0,195]]};
       }},
      {n:"수지로 감싸기",k:"직접 해보기",h:"단단한 옷을 입혀 지켜요",
       b:`<p>전선을 이은 뒤 검은 <b>에폭시 수지</b>로 칩을 단단히 감싸요.</p>`,
       c:S=>ctl(picks("포장 상태","cov",["맨 칩","수지 포장"],S.cov)+GAP+picks("바깥 위험","haz",HAZ.map(x=>x[0]),S.haz))+`<p>${S.cov?HAZ[S.haz][2]:HAZ[S.haz][1]}</p>`,
       r:`발열이 큰 칩은 수지 대신 금속 뚜껑을 씌워 열이 바로 빠지게 해요.`,
       scene:S=>{
        const hz=part("hub","hz",-200,0,{icon:["globe","bolt","lock"][S.haz],m:S.cov?"steel":"bad",st:S.cov?"ok":"bad"});
        const pk=part("chipfab4Pkg","cv",135,0,{mode:S.cov?"mold":"wire",w:146,d:146,h:62,mark:S.cov?"CHIP":"노출"});
        return {B:[hz,pk],L:[under(hz,HAZ[S.haz][0]),above(pk,S.cov?"안전하게 보호됨":"손상 위험!",{tone:S.cov?"ok":"bad"})],W:[{...link(hz,pk),tone:S.cov?"cut":"bad",arrow:1}]};
       }},
      {n:"쌓고 묶기",k:"직접 해보기",h:"한 포장 안에 여러 칩을 가까이 둬요",
       b:`<p>계산 칩과 메모리를 한 포장 안에 가까이 두거나 위로 쌓아 통로를 넓혀요.</p>`,
       c:S=>{ const st=STACK[S.st]; return ctl(picks("배치 방식","st",STACK.map(x=>x.nm),S.st))+`<p>통로 <b>${st.bw}</b>, 거리 <b>${st.dist}</b>. ${st.desc}</p>`; },
       r:`위로 쌓으면 속도는 빠르지만 아래층 열 빼기가 까다로워져요.`,
       scene:S=>{
        if(S.st===0){
          const a=part("chip","c1",-175,0,{m:"acc",text:"계산",fs:18}), b=part("chip","c2",175,0,{m:"teal",text:"메모리",fs:15});
          return {B:[a,b],L:[under(a,"따로 포장"),under(b,"멀리 떨어진 메모리"),{id:"ln",x:0,y:0,z:20,dy:-30,text:"긴 회로판 길",tone:"bad"}],W:[{...link(a,b),flow:go2(2.6,"bad",2)}]};
        }
        const pk=part("chipfab4Pkg","st",-105,0,{mode:"stack",w:152,d:152,h:68,dies:S.st===1?2:4,vert:S.st===2?1:0,cols:["acc","teal","acc","teal"]});
        const br=part("bar","bw",185,0,{w:72,d:64,h:S.st===1?115:175,m:"sun",grow:1});
        return {B:[pk,br],L:[under(pk,STACK[S.st].nm),above(br,STACK[S.st].bw,{tone:"sun"})],V:[[185,0,190]]};
       }},
      {n:"포장과 성능",k:"개념",h:"포장이 칩의 성능을 좌우해요",
       b:`<p>예전에는 포장이 단순한 껍질이었지만, 지금은 <b>칩의 속도와 전력</b>을 함께 결정하는 핵심 기술이 됐어요.</p>`+table(["포장이 바꾸는 것","효과"],[["짧고 많은 배선","데이터를 더 빨리, 적은 전기로 주고받음"],["효율적인 방열","열 때문에 속도가 떨어지지 않게 지킴"],["칩렛·적층 결합","큰 칩의 수율 한계를 넘어 성능을 키움"]]),
       scene:()=>{
        const pk=part("chipfab4Pkg","pk",-205,0,{mode:"stack",dies:4,cols:["acc","acc","teal","teal"]});
        const bs=[["통로 확대",145,"acc"],["전력 절감",115,"green"],["방열 유지",130,"sun"]].map(([t,h,m],i)=>part("bar","pf"+i,30+i*125,0,{w:58,d:54,h,m,grow:1}));
        return {B:[pk,...bs],L:[under(pk,"고급 포장"),above(bs[0],"통로"),under(bs[1],"전력"),above(bs[2],"방열",{tone:"sun"})],W:[link(pk,bs[0])]};
       }},
      {n:"포장 순서",k:"직접 해보기",h:"맨 칩이 완성품이 되는 순서 맞추기",
       b:`<p>맨 칩이 단단한 완성품이 되기까지의 네 단계를 알맞은 차례대로 눌러 보세요.</p>`,
       c:S=>{
        const done=S.ord.length===4, ok=done&&S.ord.every((v,i)=>v===i);
        return ctl(`<div class="lb">차례대로 고르기</div><div class="picks">${PORD.map((t,i)=>`<button type="button" data-act="p${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}</div>`+GAP+act("resetP","순서 지우기",1))+`<p>${!S.ord.length?"맨 먼저 할 일을 골라 보세요.":!done?`지금 순서: ${S.ord.map(i=>PORD[i].split("(")[0]).join(" → ")}`:ok?"<b>정확해요!</b> 붙이기 → 전기선 잇기 → 감싸기 → 단자·표시 순서예요.":"순서를 다시 확인해 봐요. 먼저 칩을 기판에 붙이고 선을 이은 뒤 감싸야 해요."}</p>`;
       },
       scene:S=>{
        const blt=part("belt","blt",0,65,{w:460,d:54,h:28});
        const st=[
          part("chipfab4Pkg","p0",-195,-45,{mode:"bare",w:84,d:84,h:38,m:S.ord.includes(0)?"teal":"off"}),
          part("chipfab4Pkg","p1",-65,-45,{mode:"wire",w:88,d:88,h:44,m:S.ord.includes(1)?"acc":"off"}),
          part("chipfab4Pkg","p2",65,-45,{mode:"mold",w:88,d:88,h:46,m:S.ord.includes(2)?"navy":"off"}),
          part("chip","p3",195,-45,{w:84,d:84,h:32,m:S.ord.includes(3)?"sun":"off",text:"CHIP",fs:14})
        ];
        return {B:[blt,...st],L:st.map((b,i)=>{ const p=S.ord.indexOf(i); return (i%2?under:above)(b,p>=0?`${p+1}번`:["붙이기","잇기","감싸기","단자"][i],{tone:p>=0?(p===i?"ok":"bad"):"mute"}); })};
       }}
    ]
  };
})();

/* ═════════ 6. 시험과 가려내기 ═════════ */
const TESTING=(()=>{
  const CHECKS=[
    {nm:"연산 회로",ok:1,wave:[.2,.8,.3,.9,.4,.85,.3],msg:"더하기와 논리 연산이 모두 설계대로 나와요."},
    {nm:"내부 메모리",ok:1,wave:[.5,.5,.9,.9,.2,.2,.8],msg:"값을 쓰고 다시 읽었을 때 한 비트도 틀리지 않았어요."},
    {nm:"입출력 다리",ok:0,wave:[.6,.7,.1,.05,.05,.05,.1],msg:"14번 다리에서 신호가 끊겼어요! 이 시험을 빼먹었으면 불량품이 나갈 뻔했어요."}
  ];
  const LOT=[
    {id:"칩 #1",ghz:4.8,cores:8,bin:0,desc:"속도 4.8GHz, 코어 8개 모두 정상"},
    {id:"칩 #2",ghz:4.1,cores:8,bin:1,desc:"속도 4.1GHz, 코어 8개 정상"},
    {id:"칩 #3",ghz:3.5,cores:6,bin:2,desc:"속도 3.5GHz, 코어 2개 꺼짐(6개 정상)"},
    {id:"칩 #4",ghz:0,cores:0,bin:3,desc:"전원을 넣어도 응답 없음"},
    {id:"칩 #5",ghz:4.7,cores:8,bin:0,desc:"속도 4.7GHz, 코어 8개 모두 정상"}
  ];
  const BINS=["고급형","표준형","보급형","불량"];
  const BURN=[
    {nm:"시험 안 함",heat:.1,caught:0,dmg:0,msg:"초기 불량 칩이 그대로 나가 사용자가 며칠 만에 고장을 겪어요."},
    {nm:"약한 번인",heat:.45,caught:55,dmg:1,msg:"약한 칩의 절반쯤을 걸러 내지만 아직 일부가 남아요."},
    {nm:"알맞은 번인",heat:.72,caught:92,dmg:2,msg:"초기 불량 대부분을 미리 걸러 내면서도 멀쩡한 칩은 거의 안 상해요."},
    {nm:"너무 센 번인",heat:1.0,caught:96,dmg:28,msg:"온도와 전압이 지나쳐 멀쩡하던 칩까지 수명이 깎여 불량이 늘어요."}
  ];
  const GATES=[
    {nm:"웨이퍼 시험",cost:1,part:"chipfab4Wafer",msg:"포장하기 전이라 맨 칩 재료비만 잃고 바로 걸러요."},
    {nm:"포장 뒤 시험",cost:10,part:"chip",msg:"포장 재료와 조립 비용까지 들인 뒤에 버리게 돼요."},
    {nm:"기기 조립 뒤",cost:100,part:"phone",msg:"스마트폰·보드에 납땜한 뒤라 기판을 뜯거나 통째로 바꿔야 해요."},
    {nm:"사용자 손에서",cost:1000,part:"crowd",msg:"회수·수리 비용뿐 아니라 회사 신뢰까지 크게 잃어요."}
  ];
  const MAP4=["1장 모래→웨이퍼","2장 빛으로 그리기","3장 트랜지스터·배선","4장 자르기·포장·시험"];
  return {
    id:"chiptest",title:"시험과 가려내기",sub:"출하하기 전 마지막 관문, 속도 등급을 나누고 불량품을 걸러 내요.",legend:EX,
    key:"테스트 비닝 번인 시험 비용 불량 선별 전체 과정",
    init:()=>({step:0,ck:0,bi:0,got:[],burn:2,tSec:8,par:4,gate:0,map:[]}),
    acts:{
      bin0:S=>{ if(S.bi<LOT.length){ S.got=[...S.got,0]; S.bi++; } },
      bin1:S=>{ if(S.bi<LOT.length){ S.got=[...S.got,1]; S.bi++; } },
      bin2:S=>{ if(S.bi<LOT.length){ S.got=[...S.got,2]; S.bi++; } },
      bin3:S=>{ if(S.bi<LOT.length){ S.got=[...S.got,3]; S.bi++; } },
      resetBin:S=>{ S.bi=0; S.got=[]; },
      m0:S=>{ if(!S.map.includes(0)) S.map=[...S.map,0]; },
      m1:S=>{ if(!S.map.includes(1)) S.map=[...S.map,1]; },
      m2:S=>{ if(!S.map.includes(2)) S.map=[...S.map,2]; },
      m3:S=>{ if(!S.map.includes(3)) S.map=[...S.map,3]; },
      resetMap:S=>{ S.map=[]; }
    },
    goals:[["전기 신호 기능 시험",0],["속도별 등급 나누기(비닝)",1],["번인 시험과 시험 비용",2],["모래에서 칩까지 전체 지도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["점검 항목",CHECKS[S.ck].nm,0],["결과",CHECKS[S.ck].ok?"통과":"이상 발견",1]];
      if(s===1){ const right=S.got.filter((v,i)=>v===LOT[i].bin).length; return [["분류한 칩",`${S.bi} / ${LOT.length}`,0],["맞힌 분류",`${right}개`,1]]; }
      if(s===2){ const b=BURN[S.burn]; return [["걸러 낸 초기 불량",b.caught+"%",1],["정상 칩 손상",b.dmg+"%",b.dmg>10?1:0]]; }
      if(s===3){ const c=100*S.tSec/S.par, day=Math.floor(72000/S.tSec*S.par); return [["칩 1개 시험비(예시)",num(c)+"원",1],["하루 처리량",big(day)+"개",0]]; }
      if(s===4) return [["발견 단계",GATES[S.gate].nm,0],["상대 손실(예시)",num(GATES[S.gate].cost)+"배",1]];
      if(s===5) return [["완성한 지도",`${S.map.length} / 4`,1]];
      return [["반도체 칩","완성!",1]];
    },
    steps:[
      {n:"기능 시험",k:"직접 해보기",h:"전기 신호를 넣어 모든 칸을 확인해요",
       b:`<p>포장된 칩에 수많은 0과 1 신호를 넣어 모든 기능이 맞는지 확인해요.</p>`,
       c:S=>{ const ck=CHECKS[S.ck]; return ctl(picks("시험 항목","ck",CHECKS.map(x=>x.nm),S.ck))+`<p>${ck.msg}</p>`; },
       r:`트랜지스터가 너무 많아 칩 안에 자가 시험 회로를 미리 넣어 둬요.`,
       scene:S=>{
        const ck=CHECKS[S.ck];
        const rig=part("chipfab4Rig","tg",-200,0,{kind:"probe",st:ck.ok?"ok":"bad",label:ck.ok?"OK":"ERR"});
        const ch=part("chip","ch",0,0,{m:ck.ok?"sun":"bad",text:"칩",fs:20});
        const mon=part("monitor","mon",215,0,{data:ck.wave,st:ck.ok?"ok":"bad"});
        return {B:[rig,ch,mon],L:[under(rig,"자동 시험기"),above(ch,ck.nm),under(mon,ck.ok?"신호 정상":"신호 끊김",{tone:ck.ok?"ok":"bad"})],W:[{...link(rig,ch),flow:go2(1.2,"sun",2)},{...link(ch,mon),flow:go2(1.2,ck.ok?"green":"bad",2)}]};
       }},
      {n:"등급 나누기",k:"직접 해보기",h:"같은 칩도 최고 속도가 조금씩 달라요",
       b:`<p>미세한 공정 차이로 같은 웨이퍼의 칩도 속도가 달라져요. 칩을 등급별로 나누는 일을 <b>비닝</b>이라고 해요. (4.5↑ 고급, 4.0↑ 표준, 코어 일부 꺼짐 보급)</p>`,
       c:S=>{
        const cur=LOT[S.bi], right=S.got.filter((v,i)=>v===LOT[i].bin).length;
        return ctl(cur?`<div class="lb">${cur.id}: ${cur.desc}</div><div class="picks">${BINS.map((t,i)=>`<button type="button" data-act="bin${i}">${t}</button>`).join("")}</div>`:act("resetBin","5개 다시 분류하기"))+`<p>${cur?"알맞은 등급 상자를 눌러 칩을 분류해 보세요.":`분류 끝! 5개 중 <b>${right}개</b>를 알맞게 나눴어요. 코어 일부가 꺼진 칩도 보급형으로 살려 써요.`}</p>`;
       },
       scene:S=>{
        const rig=part("chipfab4Rig","tg",-225,0,{kind:"probe",label:S.bi<LOT.length?LOT[S.bi].id:"완료"});
        const cnt=[0,0,0,0]; S.got.forEach(v=>cnt[v]++);
        const pads=BINS.map((t,i)=>part("pack","bn"+i,120,-150+i*100,{w:76,d:54,h:28+cnt[i]*18,m:["sun","acc","teal","bad"][i],text:`${cnt[i]}개`,fs:14}));
        return {B:[rig,...pads],L:[under(rig,S.bi<LOT.length?LOT[S.bi].desc.split(",")[0]:"분류 완료"),...pads.map((b,i)=>({id:"bl"+i,x:b.x+b.w+66,y:b.y+b.d/2-34,z:20,dy:0,text:BINS[i],tone:i===3?"bad":"mute"}))],W:pads.map((b,i)=>({...link(rig,b,{at:-60}),flow:S.got.at(-1)===i?go2(1.2,"sun",1):null})),V:[[250,-160,0],[250,170,0]]};
       }},
      {n:"번인 시험",k:"직접 해보기",h:"일부러 덥고 빡세게 돌려 약한 칩을 찾아요",
       b:`<p>처음엔 멀쩡해도 며칠 만에 고장 날 약한 칩을 미리 찾아내려고, 높은 온도와 전압을 걸어 돌리는 시험이 <b>번인</b>이에요.</p>`,
       c:S=>{ const b=BURN[S.burn]; return ctl(range("번인 강도","burn",S.burn,0,3,1,b.nm,"안 함","너무 셈"))+`<p>${b.msg}</p>`; },
       r:`자동차·우주·의료용 칩은 고장 나면 위험해 번인을 꼼꼼히 해요. 반면 일반 가전 칩은 일부만 뽑아 시험하기도 해요.`,
       scene:S=>{
        const b=BURN[S.burn];
        const ov=part("chipfab4Rig","ov",-165,0,{kind:"oven",heat:b.heat,label:b.nm});
        const b1=part("bar","bc",85,0,{w:64,d:58,h:12+b.caught*1.5,m:"green",grow:1});
        const b2=part("bar","bd",215,0,{w:64,d:58,h:12+b.dmg*4.5,m:"bad",grow:1});
        return {B:[ov,b1,b2],L:[under(ov,"번인 챔버"),above(b1,`초기 불량 ${b.caught}% 잡음`,{tone:"ok"}),under(b2,`정상 손상 ${b.dmg}%`,{tone:b.dmg>10?"bad":"mute"})],V:[[215,0,185]]};
       }},
      {n:"시험도 비용",k:"직접 해보기",h:"시험이 길어지면 칩 값이 올라가요",legend:"장비 1대 초당 운영비 100원, 하루 20시간 가동으로 계산한 예시예요.",
       b:`<p>비싼 시험 장비에 칩을 오래 올려 둘수록 개당 시험비가 커져요. 그래서 <b>여러 개를 동시에</b> 시험해 시간을 줄여요.</p>`,
       c:S=>{
        const c=100*S.tSec/S.par, day=Math.floor(72000/S.tSec*S.par);
        return ctl(range("칩 1개 시험 시간","tSec",S.tSec,1,20,1,S.tSec+"초","1초","20초")+pickN("동시 시험 칩 수","par",[1,4,8,16],S.par,"개"))+`<p>개당 시험비 <b>${num(c)}원</b>, 하루 <b>${big(day)}개</b>를 시험해요. ${S.par>=8?"여러 개를 한꺼번에 시험해 비용과 시간을 확 줄였어요.":"동시 시험 수를 늘려 비용 변화를 보세요."}</p>`;
       },
       scene:S=>{
        const c=100*S.tSec/S.par, cols=S.par===1?1:S.par===4?2:4, rows=S.par/cols;
        const pad=part("pad","tb",-110,0,{w:210,d:190,h:10});
        const cs=seq(S.par,i=>part("chip","tc"+i,-110+(i%cols-(cols-1)/2)*(160/cols),(Math.floor(i/cols)-(rows-1)/2)*(140/rows),{z:10,w:Math.max(28,110/cols),d:Math.max(28,110/cols),h:18,m:"acc",text:""}));
        const br=part("bar","cost",205,0,{w:70,d:62,h:Math.min(175,10+c*.085),m:c>500?"bad":c>150?"sun":"green",grow:1});
        return {B:[pad,...cs,br],L:[under(pad,`동시 ${S.par}개 시험`),above(br,`개당 ${num(c)}원`,{tone:c>500?"bad":"sun"})],V:[[205,0,190]]};
       }},
      {n:"불량 막기",k:"직접 해보기",h:"뒤로 갈수록 불량 하나의 손실이 커져요",legend:"단계가 지날수록 손실이 약 10배씩 커진다는 경험 법칙 예시예요.",
       b:`<p>불량품을 늦게 찾을수록 이미 들어간 공정·포장·조립 비용까지 함께 날아가요. 단계별 손실을 비교해 보세요.</p>`,
       c:S=>{ const g=GATES[S.gate]; return ctl(picks("언제 발견했나요?","gate",GATES.map(x=>x.nm),S.gate))+`<p>상대 손실 약 <b>${num(g.cost)}배</b>(예시). ${g.msg}</p>`; },
       scene:S=>{
        const B=GATES.map((g,i)=>part("bar","gt"+i,-200+i*135,0,{w:62,d:58,h:32+i*46,m:i===S.gate?"bad":i<S.gate?"sun":"steel",grow:1,hit:["gate",i]}));
        return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${GATES[i].nm.split(" ")[0]} ${num(GATES[i].cost)}×`,{tone:i===S.gate?"bad":"mute"})),V:[[210,0,190]]};
       }},
      {n:"전체 순서",k:"직접 해보기",h:"모래에서 완성 칩까지 1~4장 되짚기",
       b:`<p>지금까지 배운 1장부터 4장까지의 큰 흐름을 차례대로 눌러 반도체 공정의 지도를 완성해 봐요.</p>`,
       c:S=>{
        const done=S.map.length===4, ok=done&&S.map.every((v,i)=>v===i);
        return ctl(`<div class="lb">1~4장 차례대로 고르기</div><div class="picks">${MAP4.map((t,i)=>`<button type="button" data-act="m${i}" aria-pressed="${S.map.includes(i)}">${t.slice(3)}</button>`).join("")}</div>`+GAP+act("resetMap","순서 지우기",1))+`<p>${!S.map.length?"가장 먼저 하는 일부터 눌러 보세요.":!done?`지금 지도: ${S.map.map(i=>MAP4[i].slice(3)).join(" → ")}`:ok?"<b>완성했어요!</b> 웨이퍼 준비 → 빛으로 그리기 → 트랜지스터·배선 → 절단·포장·시험으로 이어져요.":"순서를 다시 살펴봐요. 웨이퍼를 만들고 빛으로 그린 뒤 깎고 쌓아 마지막에 자르고 포장해요."}</p>`;
       },
       scene:S=>{
        const st=[
          part("chipfab4Wafer","m0",-225,0,{w:102,d:102,grid:4,m:S.map.includes(0)?"steel":"off"}),
          part("chipfab4Rig","m1",-75,0,{kind:"ruler",w:82,d:76,h:84,m:S.map.includes(1)?"acc":"off"}),
          part("chipfab4Pkg","m2",75,0,{mode:"stack",dies:2,w:92,d:92,h:48,cols:S.map.includes(2)?["acc","teal"]:["off","off"]}),
          part("chip","m3",225,0,{w:86,d:86,h:32,m:S.map.includes(3)?"sun":"off",text:"완성",fs:15})
        ];
        return {B:st,L:st.map((b,i)=>{ const p=S.map.indexOf(i); return (i%2?under:above)(b,p>=0?`${p+1}단계`:["웨이퍼","노광","트랜지스터","포장·시험"][i],{tone:p>=0?(p===i?"ok":"bad"):"mute"}); }),W:[link(st[0],st[1]),link(st[1],st[2]),link(st[2],st[3])]};
       }},
      {n:"반도체 지도",k:"개념",h:"손톱만 한 칩 안에 수백 단계가 담겼어요",
       b:`<p>모래 속 실리콘이 수많은 단계를 거쳐 기기 속 칩이 돼요.</p>`+table(["장","핵심 일"],[["1장 웨이퍼","실리콘 정제·잉곳·웨이퍼·클린룸"],["2장 노광","마스크와 짧은 빛으로 무늬 찍기"],["3장 소자·배선","식각·이온 주입·트랜지스터·배선"],["4장 수율·출하","수율 계산·절단·포장·시험"]]),
       r:`스위치 원리는 전자회로(circuit) 앱, 역사는 계산 기계(computing) 앱에서 이어져요.`,
       scene:()=>{
        const wf=part("chipfab4Wafer","f0",-255,0,{w:110,d:110,grid:6,cells:seq(24,()=>"ok")});
        const pk=part("chipfab4Pkg","f1",-75,0,{mode:"stack",dies:4,w:104,d:104,h:54,cols:["acc","acc","teal","teal"]});
        const ch=part("chip","f2",95,0,{w:86,d:86,h:34,m:"sun",text:"칩",fs:20});
        const ph=part("phone","f3",250,-65,{icon:"bolt"}), lp=part("laptop","f4",250,75,{w:92,d:68,h:68});
        return {B:[wf,pk,ch,ph,lp],L:[under(wf,"1~2장 웨이퍼·빛"),above(pk,"3장 소자·배선"),under(ch,"4장 포장·시험"),above(ph,"우리 기기 속으로",{tone:"ok"})],W:[{...link(wf,pk),flow:go2(1.5,"acc",1)},{...link(pk,ch),flow:go2(1.5,"sun",1)},{...link(ch,ph,{at:175}),flow:go2(1.5,"green",1)},{...link(ch,lp,{at:175}),flow:go2(1.5,"green",1)}]};
       }}
    ]
  };
})();
