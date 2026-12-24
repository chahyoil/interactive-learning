"use strict";

/* ═════════ 1장 전용 부품 (medical1*) ═════════ */
{
  const circF=(cx,cz,rx,rz,Y,fill,n=18,o=NOL)=>pg(seq(n,i=>{ const a=i/n*Math.PI*2; return [cx+Math.cos(a)*rx,Y,cz+Math.sin(a)*rz]; }),fill,o);
  const grayHex=v=>{ const c=Math.max(12,Math.min(248,Math.round(v*255))).toString(16).padStart(2,"0"); return `#${c}${c}${c}`; };

  // X선 발생 장치 (X선관 + 조사야 조리개)
  ART.medical1Tube=(w,d,h,o)=>{
    const m=mat(o,"navy"), off=o.st==="off", pw=o.power??.6, col=Math.max(.22,Math.min(1,o.col??.65));
    let s=cube(w*.08,d*.14,0,w*.56,d*.72,10,MAT.steel)+cube(w*.26,d*.34,10,w*.2,d*.32,h*.42,MAT.navy);
    s+=cube(w*.04,d*.1,h*.5,w*.66,d*.8,h*.44,m);
    for(let i=0;i<3;i++) s+=onT(w*(.14+i*.16),d*.2,w*.08,d*.6,h*.94,"rgba(15,25,45,.32)");
    s+=cube(w*.7,d*.24,h*.57,w*.26,d*.52,h*.3,off?MAT.off:MAT.sun);
    const aw=d*.36*col, ah=h*.2*col;
    s+=onR(d*.5-aw/2,h*.72-ah/2,aw,ah,w*.96,off?"#475569":"#fff5c2",'class="k"');
    for(let i=0;i<4;i++){
      const lit=!off&&(i+1)/4<=pw+.08;
      s+=onF(w*(.12+i*.13),h*.6,w*.09,h*.2,d*.9,lit?LED[o.st||"ok"]:"#2c3a54",'class="k"');
    }
    const [lx,ly]=P(w*.58,d*.9,h*.85);
    s+=`<circle class="n" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.2" style="fill:${LED[o.st||"ok"]}"/>`;
    return s;
  };
  SIZE.medical1Tube=[88,68,118];

  // 몸 단면 모형 (가슴·배·뇌 단면 + 뼈·폐·조영 핏줄·표식·가림막)
  ART.medical1Body=(w,d,h,o)=>{
    const r=Math.min(w,d)*.44, cx=w/2, cy=d/2, off=o.st==="off", org=o.organ||"chest";
    let s=cyl(cx,cy,0,r,h,off?MAT.off:MAT.card);
    s+=disc(cx,cy,h,r*.88,off?"#cfd6df":org==="brain"?"#e9dfd0":"#e8b4a6",NOL);
    if(org==="chest"){
      const lc=o.hi==="lung"?"#1d3557":"#465872";
      s+=disc(cx-r*.36,cy+r*.06,h,r*.3,lc,NOL)+disc(cx+r*.36,cy+r*.06,h,r*.3,lc,NOL);
      s+=disc(cx,cy-r*.48,h,r*.2,o.hi==="bone"?"#fff9d6":"#ffffff");
      s+=disc(cx+r*.06,cy+r*.32,h,r*.18,o.contrast?"#ffe066":o.hi==="soft"?"#e07a5f":"#c96b6b",o.contrast?"":NOL);
    } else if(org==="abdomen"){
      s+=disc(cx-r*.3,cy+r*.12,h,r*.32,o.contrast?"#f6d57a":"#c97b6d",NOL);
      s+=disc(cx+r*.32,cy+r*.18,h,r*.24,"#7e6b8f",NOL);
      s+=disc(cx,cy-r*.46,h,r*.2,"#ffffff");
      s+=disc(cx,cy-r*.12,h,r*.14,o.contrast?"#ffe066":"#b85d5d",o.contrast?"":NOL);
    } else {
      s+=disc(cx,cy,h,r*.78,"#f5f2eb",NOL)+disc(cx,cy,h,r*.68,"#d9d2c5",NOL);
      s+=line([[cx,cy-r*.62,h],[cx,cy+r*.62,h]],"#8a8175",1.8);
      if(o.contrast) s+=disc(cx+r*.25,cy+r*.15,h,r*.15,"#ffe066");
    }
    if(o.spot){
      const [sx,sy,sc]=o.spot;
      s+=disc(cx+sx*r*.6,cy+sy*r*.6,h,r*.16,sc||"var(--sun)");
    }
    if(o.shieldX) s+=cube(-14,d*.12,2,10,d*.76,Math.max(8,h-4),MAT.teal);
    return s;
  };
  SIZE.medical1Body=[108,112,72];

  // X선·CT 영상 판 (디지털 검출기·필름·단면 표시 화면)
  ART.medical1Panel=(w,d,h,o)=>{
    const m=o.film?MAT.steel:mat(o,"navy"), Y=d, x0=w*.08, z0=h*.08, sw=w*.84, sh=h*.84;
    let s=cube(0,0,0,w,d,h,m);
    const bg=o.bg||"#141d2e";
    s+=onF(x0,z0,sw,sh,Y,bg,'class="k"');
    if(o.mode==="ct"){
      const cx=x0+sw/2, cz=z0+sh/2, rx=sw*.4, rz=sh*.4;
      const sc=o.softCol||"#7f8fa6", lc=o.lungCol||"#1e2738", bc=o.boneCol||"#f8fafc", vc=o.vesCol||sc;
      s+=circF(cx,cz,rx,rz,Y,sc,20);
      if(o.organ!=="brain"){
        s+=circF(cx-rx*.38,cz+rz*.04,rx*.27,rz*.34,Y,lc,14);
        s+=circF(cx+rx*.38,cz+rz*.04,rx*.27,rz*.34,Y,lc,14);
        s+=circF(cx,cz-rz*.48,rx*.18,rz*.16,Y,bc,12);
        s+=circF(cx+rx*.04,cz+rz*.26,rx*.15,rz*.15,Y,vc,12);
      } else {
        s+=circF(cx,cz,rx*.96,rz*.96,Y,bc,20)+circF(cx,cz,rx*.8,rz*.8,Y,sc,18);
        s+=circF(cx-rx*.18,cz,rx*.12,rz*.24,Y,lc,12)+circF(cx+rx*.18,cz,rx*.12,rz*.24,Y,lc,12);
      }
      if(o.streaks){
        const k=o.streaks;
        for(let i=0;i<k;i++){
          const a=(i/k)*Math.PI, dx=Math.cos(a)*rx*1.05, dz=Math.sin(a)*rz*1.05;
          s+=line([[cx-dx,Y,cz-dz],[cx+dx,Y,cz+dz]],i%2?"rgba(255,255,255,.55)":"rgba(20,30,48,.55)",1.6);
        }
      }
      if(o.spotF) s+=circF(cx+o.spotF[0]*rx,cz+o.spotF[1]*rz,rx*.15,rz*.15,Y,o.spotF[2]||"#ffe066",12);
    } else {
      const exp=o.exp??0, blur=o.blurAmt||0, f=v=>grayHex(Math.max(.08,Math.min(.96,v+exp*.28)));
      const cx=x0+sw/2, cz=z0+sh/2;
      s+=onF(x0,z0,sw,sh,Y,f(.16),NOL);
      const drawBody=(ox,op)=>{
        const a=op<1?`style="fill:${f(.85)};opacity:${op.toFixed(2)}" class="n"`:NOL;
        let t=circF(cx-sw*.22+ox,cz+sh*.04,sw*.17,sh*.28,Y,f(.12),14)+circF(cx+sw*.22+ox,cz+sh*.04,sw*.17,sh*.28,Y,f(.12),14);
        t+=pg([[cx-sw*.06+ox,Y,z0+sh*.84],[cx+sw*.06+ox,Y,z0+sh*.84],[cx+sw*.06+ox,Y,z0+sh*.14],[cx-sw*.06+ox,Y,z0+sh*.14]],f(.88),a);
        for(let i=0;i<4;i++){
          const rz=z0+sh*(.28+i*.14);
          t+=line([[cx-sw*.34+ox,Y,rz],[cx+sw*.34+ox,Y,rz]],f(.72),op<1?1.8:2.4);
        }
        return t;
      };
      if(blur>0){ s+=drawBody(-sw*.09*blur,.35)+drawBody(sw*.09*blur,.35); }
      s+=drawBody(0,1);
      if(o.spotF) s+=circF(cx+o.spotF[0]*sw*.32,cz+o.spotF[1]*sh*.3,sw*.09,sh*.09,Y,o.spotF[2]||"#ffe066",12);
      if(o.metal) s+=circF(cx,cz+sh*.24,sw*.16,sh*.1,Y,"none",16,`style="fill:none;stroke:#ffffff;stroke-width:3.2"`);
      if(o.pix){
        const n=o.pix;
        for(let i=1;i<n;i++){
          s+=line([[x0+sw*i/n,Y,z0],[x0+sw*i/n,Y,z0+sh]],"rgba(15,23,42,.38)",1);
          s+=line([[x0,Y,z0+sh*i/n],[x0+sw,Y,z0+sh*i/n]],"rgba(15,23,42,.38)",1);
        }
      }
      if(o.gridOn){
        for(let i=1;i<10;i++) s+=line([[x0+sw*i/10,Y,z0],[x0+sw*i/10,Y,z0+sh]],"rgba(255,215,120,.45)",1);
      }
      if(o.grain>0){
        const r=rng(71), cnt=Math.round(o.grain*36);
        for(let i=0;i<cnt;i++){
          const gx=x0+sw*(.06+r()*.88), gz=z0+sh*(.06+r()*.88), [px,py]=P(gx,Y,gz);
          s+=`<circle class="n" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2" style="fill:${i%2?"#fff":"#090d16"};opacity:${(.35+o.grain*.45).toFixed(2)}"/>`;
        }
      }
    }
    return s;
  };
  SIZE.medical1Panel=[116,28,124];
}

/* ═════════ 기존 레슨 1: KEEP["xray"] 7~8단계 확장 ═════════ */
{
  const blurMm=S=>(S.breath?15:1)*(S.expMs/1000);
  const POS2=[
    {n:"앞쪽 왼쪽",body:[-.45,.45],f:[-.45,0],side:[.45,0]},
    {n:"뒤쪽 왼쪽",body:[-.45,-.45],f:[-.45,0],side:[-.45,0]},
    {n:"앞쪽 오른쪽",body:[.45,.45],f:[.45,0],side:[.45,0]}
  ];
  more(KEEP["xray"],{
    init:{expMs:40,breath:0,pos2:0,view2:0},
    goals:[["찍는 시간과 흔들림의 관계",0],["정면·옆면 두 장으로 깊이 알기",1]],
    steps:[
      {n:"시간과 흐림",k:"직접 해보기",h:"숨을 참아야 사진이 또렷해요",legend:"숨 쉴 때 초당 15 mm, 참을 때 1 mm 움직인다고 가정한 계산이에요.",
       b:`<p>가슴이 움직이면 그림자가 번져요. 호흡은 ‘몸속 탐험’ 앱에서 봐요.</p>`,
       c:S=>{
         const mm=blurMm(S);
         return ctl(
           picks("숨 상태","breath",["숨 참기","숨 쉬는 중"],S.breath)+
           range("찍는 시간","expMs",S.expMs,10,200,10,S.expMs+" ms","짧게","길게")
         )+`<p><b>${mm.toFixed(2)} mm</b> 이동. ${mm<.5?"경계가 또렷해요.":mm<1.5?"경계가 조금 번져요.":"크게 번져 흐려져요."}</p>`;
       },
       hud:S=>[["찍는 시간",S.expMs+" ms",0],["움직인 거리",blurMm(S).toFixed(2)+" mm",1]],
       scene:S=>{
         const mm=blurMm(S), bl=Math.min(1,mm/2.2);
         const t=part("medical1Tube","xt",-240,0,{power:.65,col:.6});
         const b=part("medical1Body","xb",-20,0,{h:80});
         const p=part("medical1Panel","xp",200,0,{blurAmt:bl});
         const ck=part("clock","xck",-20,-155,{w:64,d:64,h:76,t:S.expMs/220,st:bl>.45?"bad":"ok"});
         return {
           B:[ck,t,b,p],
           W:[{...link(t,b,{z:46}),tone:"sun",flow:go2(1.4,"sun",2)},{...link(b,p,{z:46}),tone:bl>.45?"bad":"acc",flow:go2(1.4,bl>.45?"bad":"acc",2)}],
           L:[under(t,"X선관"),under(b,"가슴 단면"),above(p,bl<.25?"또렷한 사진":bl<.65?"약간 흐림":"많이 흐림",{tone:bl<.25?"ok":bl<.65?"sun":"bad"}),above(ck,S.expMs+" ms",{tone:"mute"})],
           V:[[-260,-185,0],[260,120,150]]
         };
       }},
      {n:"두 장의 차이",k:"직접 해보기",h:"두 장으로 앞뒤를 찾아요",legend:"노란 점의 자리를 두 방향에서 비춰 봐요.",
       b:`<p>한 장은 앞뒤가 겹쳐요. <b>정면과 옆면</b>을 함께 찍어 위치를 가려요.</p>`,
       c:S=>{
         const ps=POS2[S.pos2];
         return ctl(
           picks("덩어리 위치","pos2",POS2.map(x=>x.n),S.pos2)+
           picks("촬영 방향","view2",["정면만","정면 + 옆면"],S.view2)
         )+`<p>${S.view2?`두 장이 만나 <b>${ps.n}</b>임을 알아요. 판독은 의사가 해요.`:S.pos2<2?"앞·뒤 왼쪽이 정면에서는 <b>같은 자리</b>예요.":"좌우는 알지만 앞뒤 깊이는 몰라요."}</p>`;
       },
       hud:S=>[["실제 위치",POS2[S.pos2].n,0],["앞뒤 구분",S.view2?"가능해요":"알 수 없어요",1]],
       scene:S=>{
         const ps=POS2[S.pos2];
         const b=part("medical1Body","b2",-50,-20,{h:76,spot:[ps.body[0],ps.body[1],"#ffe066"]});
         const pf=part("medical1Panel","pf",-50,155,{w:116,d:24,h:112,spotF:[ps.f[0],ps.f[1],"#ffe066"]});
         const B=[b,pf], W=[{...link(b,pf,{z:42}),tone:"sun",arrow:1}];
         const L=[above(b,ps.n,{tone:"sun"}),under(pf,"정면 (좌우 확인)")];
         if(S.view2){
           const ps2=part("medical1Panel","ps",195,-20,{w:116,d:24,h:112,spotF:[ps.side[0],ps.side[1],"#ffe066"]});
           B.push(ps2);
           W.push({...link(b,ps2,{z:42}),tone:"acc",arrow:1});
           L.push(above(ps2,"옆면 (앞뒤 확인)",{tone:"ok"}));
         }
         return {B,W,L,V:[[-150,-130,0],[275,210,145]]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 2: XPROTECT ("방사선을 안전하게") ═════════ */
const XPROTECT=(()=>{
  const NAT_YR=2.4;
  const DAILY=[
    {n:"바나나 1개",v:.0001,d:"음식 속 미량의 칼륨에서 나와요."},
    {n:"비행기 1회",v:.08,d:"높은 하늘에서 우주 방사선이 조금 늘어요."},
    {n:"가슴 X선",v:.1,d:"자연 방사선 보름치와 비슷한 적은 양이에요."},
    {n:"자연 1년",v:2.4,d:"땅·공기·음식·우주에서 누구나 매년 받아요."}
  ];
  const EXAMS=[
    {n:"치과 X선",v:.005,note:"매우 좁게 짧게 찍어 양이 아주 적어요."},
    {n:"팔·다리",v:.01,note:"얇은 부위라 적은 세기로도 또렷해요."},
    {n:"가슴 X선",v:.1,note:"기본 검사로 자연 배경 보름치 정도예요."},
    {n:"머리 CT",v:2,note:"약 10개월치 자연 배경과 비슷해요."},
    {n:"복부 CT",v:8,note:"두꺼운 부위를 넓게 찍어 꼭 필요할 때 써요."}
  ];
  const SH=[
    {n:"없음",mm:0,desc:"방사선이 그대로 지나가요."},
    {n:"0.25 mm",mm:.25,desc:"가볍지만 일부가 통과해요."},
    {n:"0.5 mm 앞치마",mm:.5,desc:"산란선을 약 97% 이상 막아 줘요."},
    {n:"2 mm 납 유리",mm:2,desc:"조종실 벽처럼 거의 다 막아요."}
  ];
  const shLeft=mm=>Math.exp(-7.5*mm);
  const relDose=S=>100*S.sec/(S.dist*S.dist);
  const bgDays=v=>{ const d=v/(NAT_YR/365); return d<1?"하루 미만":d<60?`약 ${Math.round(d)}일`:d<365?`약 ${(d/30).toFixed(1)}개월`:`약 ${(d/365).toFixed(1)}년`; };
  const COL=[
    {n:"손목만",area:1,col:.3,note:"필요한 뼈만 비춰 불필요한 피폭을 줄여요."},
    {n:"팔 전체",area:4,col:.62,note:"넓이가 4배 커져 총량도 함께 늘어요."},
    {n:"상체까지",area:9,col:.95,note:"안 찍어도 되는 곳까지 쬐고 뿌예져요."}
  ];

  return {
    id:"xprotect",title:"방사선을 안전하게",sub:"거리, 시간, 가림막과 꼭 필요한 만큼만 쓰는 원칙을 계산해 봐요.",
    legend:"널리 알려진 어림값이에요. 기기와 지역에 따라 달라질 수 있어요.",key:"방사선 자연배경 mSv 제곱반비례 납앞치마 ALARA 방사선사",
    init:()=>({step:0,nat:2,ex:2,dist:1,sec:1,sh:2,col:0}),
    goals:[["일상 속 자연 방사선 알기",0],["검사별 어림 양 비교하기",1],["거리 제곱 반비례 계산하기",2],["납 가림막과 조사야 좁히기",3],["임신·어린이 주의와 방사선사의 일",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=DAILY[S.nat]; return [["고른 항목",d.n,1],["어림 양",d.v<.001?"0.0001 mSv":d.v+" mSv",1]]; }
      if(s===1){ const e=EXAMS[S.ex]; return [["검사",e.n,1],["어림 양",e.v+" mSv",1],["자연 배경 환산",bgDays(e.v),0]]; }
      if(s===2) return [["거리",S.dist.toFixed(1)+" m",0],["시간",S.sec.toFixed(1)+"초",0],["상대 양",num1(relDose(S))+"%",1]];
      if(s===3){ const l=shLeft(SH[S.sh].mm); return [["가림막",SH[S.sh].n,0],["통과 비율",l<.001?"0.1% 미만":(l*100).toFixed(1)+"%",1]]; }
      if(s===4) return [["비추는 넓이",COL[S.col].area+"배",1],["원칙","ALARA (최소화)",0]];
      if(s===5) return [["가장 먼저","임신 여부 알리기",1],["대안 검사","초음파·MRI 고려",0]];
      return [["조종실 위치","납 유리 뒤",0],["개인 기록","선량계 착용",1]];
    },
    steps:[
      {n:"자연 방사선",k:"직접 해보기",h:"일상에서도 조금씩 받아요",
       b:`<p>땅·공기·우주에서 <b>자연 배경 방사선</b>을 매년 약 2.4 mSv 받아요.</p>`,
       c:S=>{
         const d=DAILY[S.nat];
         return ctl(picks("비교할 항목","nat",DAILY.map(x=>x.n),S.nat))+`<p>약 <b>${d.v} mSv</b>. ${d.d}</p>`;
       },
       r:`mSv는 방사선이 몸에 미치는 영향을 비교하는 단위예요.`,
       scene:S=>{
         const g=part("globe","gl",-265,-20,{w:80,d:80,h:104});
         const hs=[10,48,58,150];
         const B=DAILY.map((d,i)=>part("bar","nb"+i,-105+i*120,20,{w:58,d:54,h:hs[i],m:i===S.nat?"sun":i===3?"green":"acc",grow:1,delay:i*40}));
         return {B:[g,...B],L:[above(g,"자연 환경"),...B.map((b,i)=>(i%2?above:under)(b,DAILY[i].n,{tone:i===S.nat?"sun":"mute"}))],V:[[-305,-105,0],[305,120,175]]};
       }},
      {n:"검사별 비교",k:"직접 해보기",h:"검사마다 양이 크게 달라요",legend:"작은 값도 보이게 막대 눈금을 눌러 그렸어요.",
       b:`<p>부위와 방식마다 양이 달라요. 1년 자연 배경(약 2.4 mSv)과 견줘 봐요.</p>`,
       c:S=>{
         const e=EXAMS[S.ex];
         return ctl(picks("검사 고르기","ex",EXAMS.map(x=>x.n),S.ex))+`<p>약 <b>${e.v} mSv</b> (자연 배경 <b>${bgDays(e.v)}</b>). ${e.note}</p>`;
       },
       scene:S=>{
         const B=EXAMS.map((e,i)=>part("bar","ex"+i,-240+i*120,20,{w:58,d:54,h:Math.max(12,(Math.log10(e.v)+2.6)*40),m:i===S.ex?"sun":e.v>=2?"bad":"acc",grow:1,delay:i*35}));
         const ck=part("clock","bgc",0,-175,{w:60,d:60,h:72,t:Math.min(1,EXAMS[S.ex].v/8),st:EXAMS[S.ex].v>=2?"bad":"ok"});
         return {B:[ck,...B],L:[above(ck,`자연 배경 ${bgDays(EXAMS[S.ex].v)}`,{tone:"sun"}),...B.map((b,i)=>(i%2?under:above)(b,EXAMS[i].n,{tone:i===S.ex?"sun":"mute"}))],V:[[-280,-210,0],[280,130,175]]};
       }},
      {n:"거리의 힘",k:"직접 해보기",h:"거리 2배면 양은 4분의 1",legend:"1 m에서 1초 쬔 양을 100%로 둔 상대 계산이에요.",
       b:`<p>전구 빛처럼 사방으로 퍼져 <b>거리의 제곱</b>만큼 약해져요.</p>`,
       c:S=>{
         const r=relDose(S);
         return ctl(
           range("장치와의 거리","dist",S.dist,1,4,.5,S.dist.toFixed(1)+" m","1 m","4 m")+
           range("머문 시간","sec",S.sec,.5,3,.5,S.sec.toFixed(1)+"초","0.5초","3초")
         )+`<p>상대 양 = <b>${num1(r)}%</b>. ${S.dist>=2?"거리를 띄워 크게 줄었어요.":"거리를 2배로 늘려 보세요."}</p>`;
       },
       scene:S=>{
         const r=relDose(S), px=-115+(S.dist-1)*78;
         const t=part("medical1Tube","dt",-250,0,{power:.7,col:.7});
         const p=part("person","dp",px,0,{m:r>80?"bad":r>25?"sun":"green",h:66});
         const b=part("bar","db",245,0,{w:58,d:58,h:Math.max(8,Math.min(155,r*.6)),m:r>80?"bad":r>25?"sun":"green",grow:1});
         return {B:[t,p,b],W:[{...link(t,p,{z:44}),tone:r>80?"bad":"sun",flow:go2(.9+S.dist*.35,r>80?"bad":"sun",2)}],L:[under(t,"X선관"),above(p,S.dist.toFixed(1)+" m",{tone:"sun"}),above(b,num1(r)+"%",{tone:r>80?"bad":"ok"})],V:[[-270,-60,0],[285,95,175]]};
       }},
      {n:"납 가림막",k:"직접 해보기",h:"납이 X선을 단단히 막아요",legend:"진단용 X선에서 납의 감쇠를 단순화한 어림 계산이에요.",
       b:`<p>무거운 <b>납</b>은 X선을 잘 흡수해요. 두꺼울수록 통과량이 급격히 줄어요.</p>`,
       c:S=>{
         const s=SH[S.sh], l=shLeft(s.mm), blk=(1-l)*100;
         return ctl(picks("가림막 종류","sh",SH.map(x=>x.n),S.sh))+`<p>차단율 약 <b>${blk>=99.9?"99.9% 이상":blk.toFixed(1)+"%"}</b>. ${s.desc}</p>`;
       },
       r:`환자 촬영은 앞치마보다 빛 범위를 좁히는 법을 먼저 써요.`,
       scene:S=>{
         const mm=SH[S.sh].mm, l=shLeft(mm);
         const t=part("medical1Tube","st",-250,0,{power:.75});
         const p=part("person","sp",95,0,{m:l<.05?"green":l<.3?"sun":"bad",h:68});
         const b=part("bar","sb",255,0,{w:56,d:56,h:Math.max(6,l*145),m:l<.05?"green":l<.3?"sun":"bad",grow:1});
         const B=[t,p,b];
         const W=[{...link(t,p,{z:44}),tone:l<.05?"mute":"sun",flow:l<.05?null:go2(1.4,l>.5?"bad":"sun",2)}];
         const L=[under(t,"X선관"),above(p,"보호 대상"),under(b,l<.001?"0.1% 미만":(l*100).toFixed(1)+"%",{tone:l<.05?"ok":"bad"})];
         if(mm>0){
           const w=part("safe","sw",-70,0,{w:18+mm*16,d:92,h:96,icon:"shield",m:mm>=2?"navy":"teal"});
           B.push(w); L.push(above(w,`납 ${mm} mm`,{tone:"sun"}));
         }
         return {B,W,L,V:[[-275,-75,0],[295,105,165]]};
       }},
      {n:"꼭 필요한 만큼",k:"직접 해보기",h:"찍을 부위만 좁혀 비춰요",legend:"빛 창 가로·세로가 커지면 면적이 제곱으로 넓어져요.",
       b:`<p><b>ALARA</b>(가능한 한 낮게) 원칙에 따라 볼 부위만 좁혀 찍어요.</p>`,
       c:S=>{
         const c=COL[S.col];
         return ctl(picks("빛 창 크기","col",COL.map(x=>x.n),S.col))+`<p>비추는 넓이 <b>${c.area}배</b>. ${c.note}</p>`;
       },
       r:`이익이 클 때만 찍어요. 검사 여부는 의사와 상의해요.`,
       scene:S=>{
         const c=COL[S.col];
         const t=part("medical1Tube","ct",-230,0,{power:.6,col:c.col});
         const bd=part("medical1Body","cb",0,0,{h:74});
         const br=part("bar","cbr",220,0,{w:58,d:58,h:16+c.area*15,m:S.col===0?"green":S.col===1?"sun":"bad",grow:1});
         const sp=10+S.col*22;
         const W=[
           {p:[[-175,-sp,52],[-55,-sp,52]],tone:S.col===2?"bad":"sun",arrow:1},
           {p:[[-175,0,52],[-55,0,52]],tone:"sun",arrow:1},
           {p:[[-175,sp,52],[-55,sp,52]],tone:S.col===2?"bad":"sun",arrow:1}
         ];
         return {B:[t,bd,br],W,L:[under(t,"조리개 조절"),under(bd,"촬영 부위"),above(br,`총량 ${c.area}배`,{tone:S.col===0?"ok":S.col===2?"bad":"sun"})],V:[[-260,-80,0],[260,95,175]]};
       }},
      {n:"임신과 어린이",k:"개념",h:"임신 가능성을 꼭 알려요",
       b:`<p>자라는 태아와 어린이는 방사선에 더 민감해요. 임신 가능성이 있으면 <b>촬영 전에 꼭</b> 의료진에게 말해요.</p><p>초음파나 MRI처럼 방사선이 없는 검사를 먼저 살필 수 있어요.</p>`,
       r:`아기가 자라는 과정은 ‘몸속 탐험’ 앱에서 볼 수 있어요.`,
       scene:()=>{
         const p1=part("person","pa",-225,0,{m:"sun",h:66});
         const doc=part("doc","dc",-60,0,{w:56,d:20,h:68,m:"white"});
         const p2=part("person","dr",85,-80,{m:"acc",h:68});
         const sf=part("safe","sf",85,95,{w:68,d:58,h:68,icon:"shield",m:"green"});
         const mn=part("monitor","mn",245,0,{icon:"heart",st:"ok",c:"#5fe08a"});
         return {B:[p1,doc,p2,sf,mn],W:[{...link(p1,doc),flow:go2(1.4,"sun",2)},link(doc,p2,{at:15}),link(doc,sf,{at:15}),link(p2,mn,{at:165}),link(sf,mn,{at:165})],L:[under(p1,"환자"),above(doc,"사전 확인",{tone:"sun"}),above(p2,"의료진"),under(sf,"맞춤 보호",{tone:"ok"}),under(mn,"대안 검사")],V:[[-265,-125,0],[305,155,130]]};
       }},
      {n:"방사선사의 일",k:"개념",h:"납 유리 뒤에서 안전을 지켜요",
       b:`<p><b>방사선사</b>는 하루 수십 번 촬영을 도와요. 그래서 쏘는 순간 납 유리 벽 뒤로 물러나요.</p><p><b>선량계</b> 배지로 누적 양을 확인하고 기계 안전도 정기 점검해요.</p>`,
       scene:()=>{
         const t=part("medical1Tube","rt",-245,0,{power:.6});
         const bd=part("medical1Body","rb",-100,0,{h:70});
         const wl=part("safe","rw",45,0,{w:24,d:160,h:112,icon:"shield",m:"teal"});
         const st=part("person","rs",180,-65,{m:"acc",h:66});
         const mn=part("monitor","rm",215,85,{w:110,d:52,h:94,data:[.2,.25,.22,.28,.24],st:"ok"});
         return {B:[t,bd,wl,st,mn],W:[{...link(t,bd,{z:44}),tone:"sun",flow:go2(1.4,"sun",2)},link(st,mn,{z:20})],L:[under(t,"촬영실"),above(wl,"납 유리 벽",{tone:"sun"}),above(st,"방사선사+선량계",{tone:"ok"}),under(mn,"조종 콘솔")],V:[[-275,-115,0],[295,155,140]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 3: DETECT_ ("빛을 모으는 판") ═════════ */
const DETECT_=(()=>{
  const RES=[
    {mm:.8,pix:5,note:"칸이 커서 가는 금이 계단처럼 뭉개져요."},
    {mm:.4,pix:8,note:"큰 윤곽은 보이지만 미세선은 흐려요."},
    {mm:.2,pix:12,note:"실제 검출기와 비슷해 가는 금도 또렷해요."},
    {mm:.1,pix:16,note:"아주 정밀하지만 데이터 크기가 크게 늘어요."}
  ];
  const PHOT=[16,64,256,1024,4096];
  const PARTS=[
    {n:"손뼈",kv:50,mas:1,grid:0,org:"chest",h:46,note:"얇아서 낮은 관전압으로도 뚫리고 산란이 적어요."},
    {n:"가슴 폐",kv:115,mas:1.5,grid:1,org:"chest",h:76,note:"높은 관전압으로 갈비뼈 뒤 폐까지 짧게 찍어요."},
    {n:"허리 척추",kv:80,mas:4,grid:1,org:"abdomen",h:96,note:"두꺼워 격자를 쓰고 알갱이 양을 늘려요."}
  ];
  const CHKS=[
    {n:"정상",st:"ok",blur:0,grain:.08,metal:0,desc:"흔들림과 이물질이 없어 바로 판독할 수 있어요."},
    {n:"목걸이",st:"bad",blur:0,grain:.08,metal:1,desc:"금속이 빛을 막아 하얗게 찍혀 뒤쪽을 가려요."},
    {n:"흔들림",st:"bad",blur:.9,grain:.08,metal:0,desc:"경계가 이중으로 번져 작은 이상을 놓쳐요."},
    {n:"빛 부족",st:"bad",blur:0,grain:.9,metal:0,desc:"알갱이가 부족해 모래알 잡음이 덮여요."}
  ];
  const expScore=S=>(S.kv-80)/45+(S.mas-3)/3.2;
  const contrastPct=S=>{ const sc=S.thk?60:20, left=S.grd?sc*.2:sc; return Math.round(100/(1+left/100)); };

  return {
    id:"detector",title:"빛을 모으는 판",sub:"몸을 지나온 X선을 디지털 그림으로 바꾸고 화질을 다듬는 원리예요.",
    legend:SIM,key:"검출기 화소 신호대잡음비 SNR 산란선 격자 관전압 관전류",
    init:()=>({step:0,det:1,res:2,ph:2,grd:1,thk:1,kv:80,mas:3,psel:1,chk:0}),
    goals:[["필름에서 디지털 검출기로",0],["화소 크기와 선명함",1],["신호 대 잡음비(SNR) 계산",2],["격자로 산란선 줄이기",3],["촬영 조건과 화질 확인",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["방식",S.det?"디지털 검출기":"옛날 필름",1],["확인 시간",S.det?"몇 초":"현상 몇 분",0]];
      if(s===1){ const r=RES[S.res]; return [["화소 크기",r.mm+" mm",1],["상대 용량",Math.round((.8/r.mm)**2)+"배",0]]; }
      if(s===2){ const n=PHOT[S.ph]; return [["알갱이 수",num(n)+"개",0],["SNR (√N)",Math.round(Math.sqrt(n))+"배",1]]; }
      if(s===3) return [["격자",S.grd?"사용":"없음",0],["화면 대비",contrastPct(S)+"%",1]];
      if(s===4) return [["뚫는 힘",S.kv+" kVp",1],["알갱이 양",S.mas+"배",1]];
      if(s===5){ const p=PARTS[S.psel]; return [["부위",p.n,0],["권장 관전압",p.kv+" kVp",1],["격자",p.grid?"사용":"생략",0]]; }
      return [["확인 결과",S.chk?"재촬영 검토":"판독 가능",1]];
    },
    steps:[
      {n:"필름과 디지털",k:"직접 해보기",h:"필름이 전자 판으로 바뀌었어요",legend:EX,
       b:`<p>예전 필름은 약품으로 현상했어요. 지금은 <b>디지털 검출기</b>가 빛을 곧바로 숫자로 바꿔요.</p>`,
       c:S=>ctl(picks("판 종류","det",["옛날 필름","디지털 검출기"],S.det))+`<p>${S.det?"몇 초 만에 모니터에 뜨고 밝기·대비도 조절해요.":"현상해야 볼 수 있고 밝기가 틀리면 다시 찍었어요."}</p>`,
       scene:S=>{
         const t=part("medical1Tube","dt0",-245,0,{power:.6});
         const p=part("medical1Panel","dp0",-35,0,{film:!S.det,exp:S.det?0:-.2});
         const r=S.det?part("monitor","dr0",215,0,{icon:"photo",st:"ok"}):part("drawers","dr0",215,0,{r:3,c:3,open:4,m:"card"});
         return {B:[t,p,r],W:[{...link(t,p,{z:44}),tone:"sun",flow:go2(1.4,"sun",2)},{...link(p,r,{z:44}),flow:go2(S.det?.9:2.8,S.det?"green":"sun",2)}],L:[under(t,"X선관"),above(p,S.det?"디지털 검출기":"필름 카세트",{tone:"sun"}),under(r,S.det?"모니터 전송":"현상·필름 보관")],V:[[-270,-80,0],[290,115,155]]};
       }},
      {n:"화소와 선명함",k:"직접 해보기",h:"칸이 작을수록 가는 선도 보여요",legend:"같은 넓이를 정사각형 화소로 나눈 계산이에요.",
       b:`<p>검출기는 작은 칸(<b>화소</b>) 수백만 개로 이뤄져요. 칸이 작아질수록 가는 금도 구별돼요.</p>`,
       c:S=>{
         const r=RES[S.res], perCm=Math.round((10/r.mm)**2), sz=Math.round((.8/r.mm)**2);
         return ctl(range("화소 크기","res",S.res,0,3,1,r.mm+" mm","0.8 mm","0.1 mm"))+`<p>1 cm²당 <b>${num(perCm)}칸</b>, 용량 <b>${sz}배</b>. ${r.note}</p>`;
       },
       scene:S=>{
         const r=RES[S.res], sz=Math.round((.8/r.mm)**2);
         const p=part("medical1Panel","rp",-120,0,{w:152,d:28,h:152,pix:r.pix});
         const b=part("bar","rb",145,0,{w:68,d:64,h:12+Math.sqrt(sz)*16,m:S.res>=2?"acc":"sun",grow:1});
         return {B:[p,b],L:[under(p,`화소 ${r.mm} mm`),above(b,`용량 ${sz}배`,{tone:"sun"})],V:[[-210,-70,0],[220,95,180]]};
       }},
      {n:"신호와 잡음",k:"직접 해보기",h:"알갱이가 적으면 거칠어져요",legend:"알갱이가 무작위로 닿는 푸아송 모형(SNR = √N) 계산이에요.",
       b:`<p>X선이 제멋대로 닿아 알갱이 수(N)가 적으면 <b>양자 잡음</b>이 생겨요.</p>`,
       c:S=>{
         const n=PHOT[S.ph], snr=Math.round(Math.sqrt(n));
         return ctl(range("화소당 알갱이 수","ph",S.ph,0,4,1,num(n)+"개","16개","4,096개"))+`<p><b>SNR</b> = √${num(n)} = <b>${snr}</b>. ${S.ph<2?"모래알처럼 거칠어요.":"알갱이 4배마다 SNR이 2배 돼요."}</p>`;
       },
       r:`화질을 2배 깔끔히 하려면 X선 양이 4배 필요해요.`,
       scene:S=>{
         const n=PHOT[S.ph], snr=Math.round(Math.sqrt(n)), gr=Math.max(0,(4-S.ph)/4);
         const t=part("medical1Tube","nt",-245,0,{power:.2+S.ph*.2});
         const p=part("medical1Panel","np",-20,0,{grain:gr});
         const b=part("bar","nb",205,0,{w:64,d:60,h:10+snr*2.1,m:S.ph<2?"bad":S.ph<3?"sun":"green",grow:1});
         return {B:[t,p,b],W:[{...link(t,p,{z:44}),tone:"sun",flow:go2(1.8-S.ph*.25,"sun",1+S.ph)}],L:[under(t,`알갱이 ${num(n)}개`),under(p,gr>.5?"잡음 많음":"깔끔한 화면",{tone:gr>.5?"bad":"ok"}),above(b,`SNR ${snr}`,{tone:"sun"})],V:[[-270,-80,0],[260,115,175]]};
       }},
      {n:"흩어진 빛 막기",k:"직접 해보기",h:"격자로 빗나간 빛을 걸러요",legend:"두꺼운 부위에서 산란선이 3배 많다고 본 단순 모형이에요.",
       b:`<p>옆으로 튕긴 <b>산란선</b>이 화면을 뿌옇게 해요. <b>격자</b>가 이걸 막아요.</p>`,
       c:S=>{
         const c=contrastPct(S);
         return ctl(
           picks("촬영 부위","thk",["얇은 손","두꺼운 배"],S.thk)+
           picks("산란선 격자","grd",["없음","사용"],S.grd)
         )+`<p>예상 대비 <b>${c}%</b>. ${S.thk&&!S.grd?"산란선이 안개처럼 화면을 덮어요.":S.thk&&S.grd?"격자가 산란선을 막아 또렷해졌어요.":"얇은 부위는 격자 없이도 깨끗해요."}</p>`;
       },
       scene:S=>{
         const c=contrastPct(S);
         const t=part("medical1Tube","gt",-255,0,{power:.65});
         const bd=part("medical1Body","gb",-90,0,{h:S.thk?86:50,organ:S.thk?"abdomen":"chest"});
         const p=part("medical1Panel","gp",205,0,{gridOn:S.grd,exp:S.thk&&!S.grd?.55:0});
         const B=[t,bd,p];
         const W=[
           {...link(t,bd,{z:44}),tone:"sun",flow:go2(1.4,"sun",2)},
           {p:[[-32,0,44],[S.grd?42:142,0,44]],tone:"acc",arrow:1},
           {p:[[-32,-18,44],[S.grd?52:142,-58,44]],tone:"bad",arrow:1},
           {p:[[-32,18,44],[S.grd?52:142,58,44]],tone:"bad",arrow:1}
         ];
         const L=[under(bd,S.thk?"두꺼운 부위":"얇은 부위"),above(p,`대비 ${c}%`,{tone:c>=80?"ok":"bad"})];
         if(S.grd){
           const gr=part("safe","gg",64,0,{w:16,d:106,h:100,icon:"hash",m:"sun"});
           B.push(gr); L.push(above(gr,"격자 차단",{tone:"sun"}));
         }
         return {B,W,L,V:[[-280,-90,0],[275,115,150]]};
       }},
      {n:"촬영 조건",k:"직접 해보기",h:"뚫는 힘과 양을 맞춰요",legend:"관전압(kVp)과 관전류량(mAs)의 역할을 단순화했어요.",
       b:`<p><b>관전압(kVp)</b>은 뚫는 힘, <b>관전류량(mAs)</b>은 알갱이 양이에요.</p>`,
       c:S=>{
         const e=expScore(S), ok=Math.abs(e)<.35&&S.mas>=2&&S.mas<=4;
         return ctl(
           range("뚫는 힘 (kVp)","kv",S.kv,50,120,10,S.kv+" kVp","약함","강함")+
           range("알갱이 양 (mAs)","mas",S.mas,1,5,1,S.mas+"배","적게","많게")
         )+`<p>${ok?"밝기와 잡음이 알맞은 <b>적정 조건</b>이에요.":e<-.35?"빛이 부족해 하얗고 거칠어요.":e>.35?"빛이 과해 타거나 선량이 늘어요.":"알갱이 양을 조금 조절해 보세요."}</p>`;
       },
       scene:S=>{
         const e=Math.max(-.85,Math.min(.85,expScore(S))), gr=Math.max(0,(3-S.mas)/3);
         const t=part("medical1Tube","kt",-235,0,{power:(S.kv-40)/90});
         const bd=part("medical1Body","kb",-20,0,{h:72});
         const p=part("medical1Panel","kp",200,0,{exp:-e*.7,grain:gr});
         return {B:[t,bd,p],W:[{...link(t,bd,{z:44}),tone:"sun",flow:go2(1.6-S.mas*.18,"sun",S.mas)},{...link(bd,p,{z:44}),tone:Math.abs(e)<.35?"acc":"bad",arrow:1}],L:[above(t,`${S.kv} kVp · ${S.mas}배`,{tone:"sun"}),under(bd,"몸 단면"),above(p,Math.abs(e)<.35?"적정 노출":e<0?"노출 부족":"노출 과다",{tone:Math.abs(e)<.35?"ok":"bad"})],V:[[-265,-80,0],[265,105,155]]};
       }},
      {n:"부위별 설정",k:"직접 해보기",h:"부위마다 설정이 달라요",legend:"부위별 대표 촬영 조건을 단순화한 비교예요.",
       b:`<p>두께와 공기 양이 달라 기계는 부위별 맞춤 설정을 써요.</p>`,
       c:S=>{
         const p=PARTS[S.psel];
         return ctl(picks("찍을 부위","psel",PARTS.map(x=>x.n),S.psel))+`<p>권장 <b>${p.kv} kVp</b>, 격자 <b>${p.grid?"사용":"생략"}</b>. ${p.note}</p>`;
       },
       scene:S=>{
         const p=PARTS[S.psel];
         const t=part("medical1Tube","pt",-240,0,{power:p.kv/125});
         const bd=part("medical1Body","pb",-25,0,{h:p.h,organ:p.org});
         const pn=part("medical1Panel","pp",190,0,{gridOn:p.grid});
         return {B:[t,bd,pn],W:[{...link(t,bd,{z:44}),tone:"sun",flow:go2(1.3,"sun",2)},{...link(bd,pn,{z:44}),tone:"acc",arrow:1}],L:[under(t,p.kv+" kVp"),above(bd,p.n,{tone:"sun"}),under(pn,p.grid?"격자 켜짐":"격자 없음")],V:[[-265,-85,0],[265,105,155]]};
       }},
      {n:"화질 확인",k:"직접 해보기",h:"다시 찍지 않게 확인해요",legend:EX,
       b:`<p>찍은 직후 <b>흔들림·금속·잡음</b>을 살펴 불필요한 재촬영을 막아요.</p>`,
       c:S=>{
         const c=CHKS[S.chk];
         return ctl(picks("화면 상태","chk",CHKS.map(x=>x.n),S.chk))+`<p>${c.desc}</p>`;
       },
       r:`촬영 전 금속을 빼는 까닭이에요. 진단은 의사가 해요.`,
       scene:S=>{
         const c=CHKS[S.chk];
         const pn=part("medical1Panel","cp",-120,0,{w:144,d:28,h:144,blurAmt:c.blur,grain:c.grain,metal:c.metal});
         const mn=part("monitor","cm",150,0,{icon:c.st==="ok"?"check":"x",st:c.st,c:c.st==="ok"?"#5fe08a":"#ff6b57"});
         return {B:[pn,mn],W:[{...link(pn,mn,{z:52}),tone:c.st==="ok"?"road":"cut",flow:c.st==="ok"?go2(1.4,"green",2):null}],L:[under(pn,c.n),above(mn,c.st==="ok"?"판독실 전송":"원인 확인",{tone:c.st==="ok"?"ok":"bad"})],V:[[-205,-75,0],[230,105,175]]};
       }}
    ]
  };
})();

/* ═════════ 기존 레슨 4: KEEP["ct"] 7~8단계 확장 ═════════ */
{
  const SMM=[10,5,2,1];
  const nSlice=S=>Math.round((S.scanCm*10)/SMM[S.slIdx]);
  more(KEEP["ct"],{
    init:{slIdx:1,scanCm:30,ctCon:0},
    goals:[["단면 두께와 장수 계산하기",0],["조영제로 핏줄을 또렷하게",1]],
    steps:[
      {n:"두께와 장수",k:"직접 해보기",h:"얇게 자를수록 장수가 늘어요",legend:"촬영 길이를 단면 두께로 나눈 실제 계산이에요.",
       b:`<p>식빵을 얇게 썰듯 <b>단면 두께</b>가 얇을수록 장수와 파일이 늘어요.</p>`,
       c:S=>{
         const mm=SMM[S.slIdx], n=nSlice(S);
         return ctl(
           picks("단면 두께","slIdx",SMM.map(x=>x+" mm"),S.slIdx)+
           range("촬영 길이","scanCm",S.scanCm,10,40,10,S.scanCm+" cm","10 cm","40 cm")
         )+`<p>${S.scanCm*10} ÷ ${mm} = <b>${num(n)}장</b>. ${mm<=2?"작은 이상도 촘촘히 봐요.":"빠르지만 얇은 구조가 겹쳐요."}</p>`;
       },
       hud:S=>[["단면 두께",SMM[S.slIdx]+" mm",0],["만드는 장수",num(nSlice(S))+"장",1]],
       scene:S=>{
         const n=nSlice(S), showN=Math.min(8,Math.max(2,Math.round(Math.log2(n)))), sh=Math.max(10,Math.round(92/showN));
         const B=seq(showN,i=>part("medical1Body","sl"+i,-110,0,{z:i*(sh+5),w:104,d:108,h:sh}));
         const mn=part("monitor","smn",175,0,{text:num(n)+"장",fs:22,st:"ok"});
         return {B:[...B,mn],W:[{p:[[-45,0,50],[102,0,50]],tone:"acc",flow:go2(1.4,"acc",2)}],L:[{id:"ls1",x:-110,y:0,z:showN*(sh+5)+6,dy:-26,text:`${S.scanCm} cm · ${SMM[S.slIdx]} mm`,tone:"sun"},under(mn,`총 ${num(n)}장`)],V:[[-185,-90,0],[255,105,175]]};
       }},
      {n:"조영제 이야기",k:"직접 해보기",h:"핏줄을 환하게 구분하는 물약",legend:EX,
       b:`<p>핏줄과 살은 회색이 비슷해요. X선을 잘 막는 <b>조영제</b>로 핏줄을 띄워요.</p>`,
       c:S=>ctl(picks("조영제","ctCon",["없음","사용"],S.ctCon))+`<p>${S.ctCon?"요오드 성분이 빛을 강하게 막아 핏줄이 <b>하얗게</b> 떠올라요.":"주변 장기와 비슷한 회색이라 경계가 흐릿해요."}</p>`,
       r:`핏줄은 ‘몸속 탐험’ 앱에서 봐요. 알레르기·콩팥은 의료진과 확인해요.`,
       hud:S=>[["조영제",S.ctCon?"사용":"미사용",1],["핏줄 경계",S.ctCon?"뚜렷함":"비슷한 회색",0]],
       scene:S=>{
         const on=!!S.ctCon;
         const bd=part("medical1Body","cbd",-140,0,{h:76,organ:"abdomen",contrast:on});
         const pn=part("medical1Panel","cpn",140,0,{w:136,d:28,h:136,mode:"ct",vesCol:on?"#fff3a1":"#7f8fa6"});
         return {B:[bd,pn],W:[{...link(bd,pn,{z:44}),tone:on?"sun":"acc",flow:go2(1.4,on?"sun":"acc",2)}],L:[under(bd,on?"조영제 단면":"일반 단면"),above(pn,on?"핏줄이 하얗게 보임":"비슷한 회색",{tone:on?"sun":"mute"})],V:[[-215,-85,0],[225,105,170]]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 5: CTRECON ("단면을 되살리기") ═════════ */
const CTRECON=(()=>{
  const ART_MODES=[
    {n:"각도 부족",st:8,cl:45,spot:null,desc:"방향이 모자라면 별 모양 <b>줄무늬</b>가 뻗어 나와요."},
    {n:"충분한 각도",st:0,cl:95,spot:null,desc:"수백 방향을 모으면 줄무늬가 사라지고 깨끗해요."},
    {n:"금속 있음",st:12,cl:35,spot:[.35,.2,"#ffffff"],desc:"금속이 빛을 다 막아 밝고 어두운 줄무늬가 생겨요."}
  ];
  const PROF_RAW=[1.4,2.3,4.0,10.0,4.0,2.3,1.4];
  const PROF_FLT=[0.1,0.1,0.3,10.0,0.3,0.1,0.1];
  const HUS=[
    {n:"공기",v:-1000,m:"off",hi:"",desc:"눈금 바닥인 <b>-1000 HU</b>예요."},
    {n:"폐",v:-700,m:"navy",hi:"lung",desc:"공기가 많아 <b>-700 HU</b>쯤이에요."},
    {n:"지방",v:-100,m:"sun",hi:"",desc:"물보다 가벼워 <b>-100 HU</b>쯤이에요."},
    {n:"물",v:0,m:"teal",hi:"",desc:"눈금의 <b>기준점 0 HU</b>예요."},
    {n:"근육·살",v:40,m:"acc",hi:"soft",desc:"물보다 조금 빽빽해 <b>+40 HU</b>쯤이에요."},
    {n:"뼈",v:1000,m:"white",hi:"bone",desc:"칼슘이 많아 <b>+1000 HU</b> 가까이 높아요."}
  ];
  const winGray=(hu,wl,ww)=>Math.max(0,Math.min(1,(hu-(wl-ww/2))/ww));
  const grayCss=g=>{ const c=Math.round(18+g*232); return `rgb(${c},${c},${c})`; };
  const PRES=[
    {n:"폐",wl:-600,ww:1500,org:"chest",note:"폐 속 가는 혈관이 또렷해요. 뼈와 살은 하얗게 뭉쳐요."},
    {n:"연부조직",wl:40,ww:400,org:"chest",note:"물(0)과 살(+40)의 작은 차이를 잘 가려요."},
    {n:"뼈",wl:400,ww:2000,org:"chest",note:"너비를 넓혀 뼈 속 결까지 세밀하게 봐요."},
    {n:"뇌",wl:40,ww:80,org:"brain",note:"너비가 80으로 좁아 뇌 조직의 미세한 차이를 드러내요."}
  ];
  const avgHU=t=>Math.round((Math.min(2,t)*400+Math.max(0,t-2)*40)/t);

  return {
    id:"ctrecon",title:"단면을 되살리기",sub:"모은 그림자를 숫자로 바꾸고, 창을 조절해 뼈·폐·뇌를 보는 원리예요.",
    legend:SIM,key:"재구성 사이노그램 여과역투영 하운스필드 HU 창설정 WL WW 부분용적",
    init:()=>({step:0,am:0,flt:1,hu:3,wl:40,ww:400,pre:1,slT:2}),
    goals:[["그림자 묶음에서 단면 만들기",0],["줄무늬와 필터 보정 원리",1],["하운스필드(HU) 숫자 체계",3],["창(WL·WW) 조절로 조직 보기",4],["두께에 따른 평균(부분 용적)",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["입력","여러 각도 그림자",0],["출력","단면 숫자 지도",1]];
      if(s===1){ const a=ART_MODES[S.am]; return [["조건",a.n,0],["화질 점수",a.cl+"점",1]]; }
      if(s===2) return [["재구성",S.flt?"여과 역투영":"단순 역투영",1],["주변 번짐",S.flt?"거의 없음":"넓게 번짐",0]];
      if(s===3){ const h=HUS[S.hu]; return [["조직",h.n,0],["하운스필드",`${h.v>0?"+":""}${h.v} HU`,1]]; }
      if(s===4) return [["창 중심 (WL)",`${S.wl>0?"+":""}${S.wl}`,1],["창 너비 (WW)",String(S.ww),1]];
      if(s===5){ const p=PRES[S.pre]; return [["설정",p.n+" 창",1],["WL / WW",`${p.wl} / ${p.ww}`,0]]; }
      return [["단면 두께",S.slT+" mm",0],["기계가 읽는 값","+"+avgHU(S.slT)+" HU",1]];
    },
    steps:[
      {n:"그림자 합치기",k:"개념",h:"모은 그림자를 컴퓨터가 풀어요",legend:EX,
       b:`<p>360° 돌며 모은 그림자 줄을 쌓으면 물결표(<b>사이노그램</b>)가 돼요. 컴퓨터가 이걸 풀어 단면을 만들어요.</p>`,
       r:`요즘 CT는 몇 초 만에 수백 장을 계산해요.`,
       scene:()=>{
         const bd=part("medical1Body","rbd",-230,0,{h:72});
         const sv=part("server","rsv",0,0,{h:106,m:"acc",icon:"gear"});
         const pn=part("medical1Panel","rpn",230,0,{mode:"ct",w:122,d:28,h:126});
         return {B:[bd,sv,pn],W:[{...link(bd,sv,{z:44}),tone:"sun",flow:go2(1.3,"sun",3)},{...link(sv,pn,{z:44}),tone:"acc",flow:go2(1.3,"green",2)}],L:[under(bd,"360° 그림자"),above(sv,"재구성 계산",{tone:"sun"}),under(pn,"되살린 단면")],V:[[-285,-80,0],[295,105,155]]};
       }},
      {n:"줄무늬 인공물",k:"직접 해보기",h:"각도 부족·금속은 줄무늬",legend:EX,
       b:`<p>각도가 너무 적거나 <b>금속</b>이 있으면 계산이 어긋나 줄무늬가 생겨요.</p>`,
       c:S=>{
         const a=ART_MODES[S.am];
         return ctl(picks("촬영 조건","am",ART_MODES.map(x=>x.n),S.am))+`<p>${a.desc}</p>`;
       },
       r:`촬영 전 금속을 빼고, 못 빼는 금속은 보정으로 줄여요.`,
       scene:S=>{
         const a=ART_MODES[S.am];
         const bd=part("medical1Body","abd",-150,0,{h:74,spot:a.spot});
         const pn=part("medical1Panel","apn",135,0,{w:144,d:28,h:144,mode:"ct",streaks:a.st,spotF:a.spot?[.28,.16,"#ffffff"]:null});
         return {B:[bd,pn],W:[{...link(bd,pn,{z:44}),tone:a.st?"bad":"acc",flow:go2(1.4,a.st?"bad":"green",2)}],L:[under(bd,S.am===2?"금속 포함":"몸 단면"),above(pn,a.st?"줄무늬 발생":"깨끗한 단면",{tone:a.st?"bad":"ok"})],V:[[-225,-85,0],[225,110,175]]};
       }},
      {n:"필터 보정",k:"직접 해보기",h:"번짐을 깎아 합쳐야 또렷해요",legend:"가운데 점 하나를 재구성한 1차원 단면 모형이에요.",
       b:`<p>그대로 합치면 주위가 번져요. <b>필터</b>로 양옆을 깎아 합치면(<b>여과 역투영</b>) 또렷해요.</p>`,
       c:S=>ctl(picks("재구성 방식","flt",["그냥 합치기","필터 보정"],S.flt))+`<p>${S.flt?"가운데(10.0)만 우뚝 서고 번짐이 <b>0.3 이하</b>로 줄어요.":"옆 칸까지 <b>4.0, 2.3</b>으로 번져 경계가 흐려져요."}</p>`,
       scene:S=>{
         const v=S.flt?PROF_FLT:PROF_RAW;
         const B=chart(v,{x:-110,sp:60,w:44,d:54,unit:14,id:"fp",tone:i=>i===3?"sun":v[i]>1?"bad":"acc"});
         const ch=part("chip","fch",-265,0,{w:80,d:80,m:S.flt?"green":"off",icon:"bolt"});
         return {B:[ch,...B],L:[above(ch,S.flt?"필터 켜짐":"필터 꺼짐",{tone:S.flt?"ok":"mute"}),above(B[3],"진짜 점 10.0",{tone:"sun"}),under(B[2],`옆 칸 ${v[2]}`,{tone:v[2]>1?"bad":"ok"})],V:[[-315,-85,0],[295,115,175]]};
       }},
      {n:"하운스필드 수",k:"직접 해보기",h:"물 0, 공기 -1000으로 매겨요",legend:"대표적인 조직별 어림 하운스필드(HU) 값이에요.",
       b:`<p>모든 칸에 <b>하운스필드(HU)</b> 숫자가 적혀요. 물을 0, 공기를 -1000으로 삼아요.</p>`,
       c:S=>{
         const h=HUS[S.hu];
         return ctl(picks("조직 고르기","hu",HUS.map(x=>x.n),S.hu))+`<p><b>${h.n}</b>: ${h.desc}</p>`;
       },
       scene:S=>{
         const h=HUS[S.hu];
         const bd=part("medical1Body","hbd",-235,0,{h:74,hi:h.hi});
         const B=HUS.map((x,i)=>part("bar","hb"+i,-40+i*62,0,{w:44,d:52,h:12+(x.v+1000)/2000*145,m:i===S.hu?"sun":x.m,grow:1,delay:i*25}));
         return {B:[bd,...B],L:[above(bd,"몸 단면"),above(B[S.hu],`${h.n} ${h.v>0?"+":""}${h.v} HU`,{tone:"sun"})],V:[[-295,-85,0],[300,100,180]]};
       }},
      {n:"창 바꿔 보기",k:"직접 해보기",h:"볼 숫자 구간만 펼쳐 봐요",legend:"폐(-700), 살(+40), 뼈(+700) HU를 현재 창으로 계산한 밝기예요.",
       b:`<p><b>창 중심(WL)</b>과 <b>창 너비(WW)</b>로 수천 단계 중 볼 구간만 골라요.</p>`,
       c:S=>{
         const gl=winGray(-700,S.wl,S.ww), gs=winGray(40,S.wl,S.ww), gb=winGray(700,S.wl,S.ww);
         return ctl(
           range("창 중심 (WL)","wl",S.wl,-600,400,100,(S.wl>0?"+":"")+S.wl,"폐","뼈")+
           range("창 너비 (WW)","ww",S.ww,200,2000,200,String(S.ww),"좁게","넓게")
         )+`<p>밝기: 폐 <b>${Math.round(gl*100)}%</b> · 살 <b>${Math.round(gs*100)}%</b> · 뼈 <b>${Math.round(gb*100)}%</b>.</p>`;
       },
       scene:S=>{
         const gl=winGray(-700,S.wl,S.ww), gs=winGray(40,S.wl,S.ww), gb=winGray(700,S.wl,S.ww);
         const pn=part("medical1Panel","wp",-205,0,{w:136,d:28,h:136,mode:"ct",lungCol:grayCss(gl),softCol:grayCss(gs),boneCol:grayCss(gb)});
         const vals=[["폐",gl],["살",gs],["뼈",gb]];
         const B=vals.map(([t,g],i)=>part("bar","wb"+i,15+i*125,0,{w:58,d:54,h:10+g*130,m:g===0?"navy":g===1?"white":"acc",grow:1}));
         return {B:[pn,...B],L:[above(pn,`WL ${S.wl} / WW ${S.ww}`),...B.map((b,i)=>(i%2?above:under)(b,`${vals[i][0]} ${Math.round(vals[i][1]*100)}%`,{tone:i===1?"sun":"mute"}))],V:[[-280,-80,0],[310,115,175]]};
       }},
      {n:"부위별 창",k:"직접 해보기",h:"창만 바꿔 폐·뼈·뇌를 봐요",legend:"대표적인 부위별 창 중심(WL)·너비(WW) 설정이에요.",
       b:`<p>같은 CT 데이터에 <b>창 설정</b>만 바꾸면 여러 조직을 따로 봐요.</p>`,
       c:S=>{
         const p=PRES[S.pre];
         return ctl(picks("보기 설정","pre",PRES.map(x=>x.n),S.pre))+`<p>${p.wl}/${p.ww}: ${p.note}</p>`;
       },
       r:`다시 찍지 않고 창만 바꿔 봐요. 판독은 의사가 해요.`,
       scene:S=>{
         const p=PRES[S.pre];
         const gl=winGray(-700,p.wl,p.ww), gs=winGray(40,p.wl,p.ww), gb=winGray(700,p.wl,p.ww);
         const bd=part("medical1Body","pbd",-180,0,{h:74,organ:p.org});
         const pn=part("medical1Panel","ppn",35,0,{w:138,d:28,h:138,mode:"ct",organ:p.org,lungCol:grayCss(gl),softCol:grayCss(gs),boneCol:grayCss(gb)});
         const mn=part("monitor","pmn",235,0,{w:108,d:50,h:96,text:p.n,fs:17,st:"ok"});
         return {B:[bd,pn,mn],W:[link(bd,pn,{z:44}),link(pn,mn,{z:44})],L:[under(bd,"같은 CT 데이터"),above(pn,p.n+" 창",{tone:"sun"}),under(mn,`${p.wl}/${p.ww}`)],V:[[-250,-85,0],[300,105,170]]};
       }},
      {n:"두께와 평균",k:"직접 해보기",h:"한 칸에 섞이면 평균이 돼요",legend:"2 mm 덩어리(+400 HU)가 살(+40 HU) 속에 있을 때 두께별 평균 계산이에요.",
       b:`<p>한 칸(<b>복셀</b>)이 두꺼우면 작은 덩어리와 살이 섞여 평균으로 흐려져요.</p>`,
       c:S=>{
         const a=avgHU(S.slT);
         return ctl(range("단면 두께","slT",S.slT,1,10,1,S.slT+" mm","1 mm","10 mm"))+`<p>읽힌 값: <b>+${a} HU</b> (원래 +400). ${S.slT<=2?"원래 값이 그대로 보여요.":S.slT<=5?"밝기가 반쯤 옅어졌어요.":"살에 묻혀 놓치기 쉬워요."}</p>`;
       },
       r:`부분 용적 효과예요. 작은 곳을 볼 때 얇게 자르는 까닭이에요.`,
       scene:S=>{
         const a=avgHU(S.slT), h=20+S.slT*12;
         const vx=part("medical1Body","vx",-115,0,{w:104,d:108,h,spot:[0,0,"#ffe066"]});
         const br=part("bar","vbr",145,0,{w:68,d:62,h:12+a/400*145,m:a>=350?"sun":a>=180?"acc":"bad",grow:1});
         return {B:[vx,br],W:[{...link(vx,br,{z:36}),tone:"acc",arrow:1}],L:[under(vx,`단면 두께 ${S.slT} mm`),above(br,`평균 +${a} HU`,{tone:a>=350?"ok":a>=180?"sun":"bad"})],V:[[-190,-85,0],[225,105,180]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 6: CTPROTO_ ("CT의 득과 실") ═════════ */
const CTPROTO_=(()=>{
  const CTS=[
    {n:"저선량 폐",v:1.5,note:"폐 검진 등에 쓰며 일반보다 양을 크게 줄였어요."},
    {n:"머리 CT",v:2,note:"응급 뇌출혈 등을 빠르게 확인해요."},
    {n:"가슴 CT",v:6,note:"폐와 가슴 속 혈관·장기를 세밀하게 봐요."},
    {n:"복부 CT",v:8,note:"두꺼운 배를 넓게 찍어 꼭 필요할 때 써요."}
  ];
  const LOWS=[
    {n:"기본",k:1,desc:"표준 세기로 100% 기준 양을 써요."},
    {n:"자동 조절",k:.7,desc:"체격과 얇은 구간에 맞춰 약 30% 아껴요."},
    {n:"반복 재구성",k:.4,desc:"잡음을 지워 약 60% 줄여도 선명해요."}
  ];
  const AGES=[
    {n:"어른 표준",d:100,h:76,m:"acc",desc:"어른 체격에 맞춘 표준 설정이에요."},
    {n:"아이(어른 설정)",d:170,h:50,m:"bad",desc:"작은 몸에 어른 세기를 쓰면 과한 양을 받아요."},
    {n:"아이 맞춤",d:45,h:50,m:"green",desc:"세기를 낮춰도 얇은 몸이라 충분히 선명해요."}
  ];
  const SITS=[
    {n:"머리 외상",ben:95,risk:18,desc:"뇌출혈을 1분 안에 찾아요. <b>이익이 압도적으로 커요.</b>"},
    {n:"가벼운 감기",ben:10,risk:40,desc:"얻는 이익이 적어 불필요한 노출을 피해요."},
    {n:"폐 결절 확인",ben:82,risk:15,desc:"저선량 CT로 부담을 낮추며 변화를 확인해요."}
  ];
  const CASES_PICK=[
    {n:"임신부 배 속",best:3,why:"방사선이 없는 <b>초음파</b>를 먼저 써요."},
    {n:"응급 외상·단면",best:1,why:"빠르고 뼈·출혈이 또렷한 <b>CT</b>가 유리해요."},
    {n:"인대·뇌 보기",best:2,why:"방사선이 없고 살이 잘 보이는 <b>MRI</b>를 써요."},
    {n:"기본 가슴·손뼈",best:0,why:"빠르고 양이 적은 <b>X선</b>부터 찍어요."}
  ];
  const DEVS=["X선","CT","MRI","초음파"];

  return {
    id:"ctdose",title:"CT의 득과 실",sub:"CT가 주는 큰 도움과 방사선 부담을 함께 따져 안전하게 쓰는 법이에요.",
    legend:"널리 알려진 어림값이에요. 병원 기기와 체격에 따라 달라질 수 있어요.",key:"CT 선량 저선량 어린이 정당화 영상의학과 팬텀 정기점검",
    init:()=>({step:0,ctk:2,low:1,len:80,age:2,sit:0,cp:0}),
    goals:[["CT 한 번의 어림 양 비교",0],["선량 줄이는 기술과 어린이 보호",1],["이익과 부담 따져 검사 고르기",3],["판독하는 사람과 정기 점검",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const c=CTS[S.ctk]; return [["검사",c.n,1],["어림 양",c.v+" mSv",1],["가슴 X선 환산",`약 ${Math.round(c.v/.1)}장`,0]]; }
      if(s===1){ const pctD=Math.round(LOWS[S.low].k*S.len); return [["방식",LOWS[S.low].n,0],["상대 선량",pctD+"%",1]]; }
      if(s===2){ const a=AGES[S.age]; return [["대상",a.n,0],["상대 장기 선량",a.d+"%",1]]; }
      if(s===3){ const t=SITS[S.sit]; return [["검사 이익",t.ben+"점",1],["방사선 부담",t.risk+"점",0]]; }
      if(s===4){ const c=CASES_PICK[S.cp]; return [["우선 고려",DEVS[c.best],1],["방사선",c.best>=2?"없음":"있음",0]]; }
      if(s===5) return [["촬영","방사선사",0],["판독·진단","의사",1]];
      return [["점검 도구","물 팬텀 (0 HU)",0],["목적","화질·선량 유지",1]];
    },
    steps:[
      {n:"한 번의 양",k:"직접 해보기",h:"CT는 사진 수백 장을 합쳐요",
       b:`<p>여러 각도를 합쳐 일반 X선보다 양이 커요. 어림값으로 견줘 봐요.</p>`,
       c:S=>{
         const c=CTS[S.ctk], xr=Math.round(c.v/.1), yr=(c.v/2.4).toFixed(1);
         return ctl(picks("CT 종류","ctk",CTS.map(x=>x.n),S.ctk))+`<p>약 <b>${c.v} mSv</b> (X선 <b>${xr}장</b> · 자연 <b>${yr}년</b>). ${c.note}</p>`;
       },
       scene:S=>{
         const c=CTS[S.ctk];
         const B=[
           part("bar","c0",-200,0,{w:62,d:58,h:10,m:"green",grow:1}),
           part("bar","c1",0,0,{w:62,d:58,h:10+2.4*16,m:"acc",grow:1}),
           part("bar","c2",200,0,{w:62,d:58,h:10+c.v*16,m:c.v>=6?"bad":"sun",grow:1})
         ];
         return {B,L:[above(B[0],"가슴 X선 0.1",{tone:"ok"}),above(B[1],"자연 1년 2.4",{tone:"mute"}),under(B[2],`${c.n} ${c.v} mSv`,{tone:c.v>=6?"bad":"sun"})],V:[[-255,-85,0],[265,125,180]]};
       }},
      {n:"줄이는 방법",k:"직접 해보기",h:"자동 조절과 보정으로 줄여요",legend:"기본 100% 촬영 대비 어림 절감 비율 계산이에요.",
       b:`<p>체격에 맞춰 세기를 낮추고 컴퓨터로 잡음을 지워 양을 줄여요.</p>`,
       c:S=>{
         const l=LOWS[S.low], d=Math.round(l.k*S.len);
         return ctl(
           picks("선량 줄이기","low",LOWS.map(x=>x.n),S.low)+
           range("촬영 길이","len",S.len,50,100,10,S.len+"%","짧게","넓게")
         )+`<p>상대 선량 <b>${d}%</b>. ${l.desc}</p>`;
       },
       scene:S=>{
         const l=LOWS[S.low], d=Math.round(l.k*S.len);
         const t=part("medical1Tube","lt",-245,0,{power:l.k});
         const bd=part("medical1Body","lb",-75,0,{h:40+S.len*.45});
         const sv=part("server","ls",90,0,{h:92,m:S.low===2?"green":"acc",st:S.low?"ok":"off"});
         const br=part("bar","lbr",245,0,{w:56,d:56,h:12+d*1.3,m:d<=45?"green":d<=75?"sun":"bad",grow:1});
         return {B:[t,bd,sv,br],W:[{...link(t,bd,{z:44}),tone:"sun",flow:go2(1.4,"sun",2)},link(bd,sv,{z:44}),link(sv,br,{z:44})],L:[under(t,"세기 조절"),under(bd,`구간 ${S.len}%`),above(sv,S.low===2?"반복 재구성":"일반 보정",{tone:S.low===2?"ok":"mute"}),above(br,d+"%",{tone:d<=45?"ok":"sun"})],V:[[-275,-80,0],[285,105,175]]};
       }},
      {n:"어린이 보호",k:"직접 해보기",h:"아이는 체격에 맞게 낮춰요",legend:"어른 표준 장기 선량을 100%로 본 상대 비교예요.",
       b:`<p>어린이는 몸이 작고 활발히 자라 방사선에 더 민감해요.</p>`,
       c:S=>{
         const a=AGES[S.age];
         return ctl(picks("대상과 설정","age",AGES.map(x=>x.n),S.age))+`<p>상대 선량 <b>${a.d}%</b>. ${a.desc}</p>`;
       },
       r:`초음파·MRI 대안을 먼저 살피고, 필요하면 맞춤 설정을 써요.`,
       scene:S=>{
         const a=AGES[S.age];
         const t=part("medical1Tube","at",-220,0,{power:S.age===2?.38:.85});
         const p=part("person","ap",-10,0,{h:a.h,m:a.m});
         const br=part("bar","abr",200,0,{w:64,d:60,h:10+a.d*.8,m:a.m,grow:1});
         return {B:[t,p,br],W:[{...link(t,p,{z:40}),tone:S.age===1?"bad":"sun",flow:go2(1.4,S.age===1?"bad":"sun",2)}],L:[under(t,S.age===2?"어린이 저선량":"어른 세기"),under(p,S.age?"어린이":"어른"),above(br,a.d+"%",{tone:a.m==="bad"?"bad":a.m==="green"?"ok":"sun"})],V:[[-255,-75,0],[255,100,175]]};
       }},
      {n:"득과 실",k:"직접 해보기",h:"이익이 부담보다 클 때",legend:EX,
       b:`<p>정확한 확인의 <b>이익</b>과 <b>방사선 부담</b>을 함께 저울질해요.</p>`,
       c:S=>{
         const t=SITS[S.sit];
         return ctl(picks("상황","sit",SITS.map(x=>x.n),S.sit))+`<p>${t.desc}</p>`;
       },
       r:`어떤 검사가 필요한지는 꼭 의사와 상의해 정해요.`,
       scene:S=>{
         const t=SITS[S.sit];
         const b1=part("bar","sb1",-120,0,{w:76,d:68,h:12+t.ben*1.4,m:"green",grow:1});
         const b2=part("bar","sb2",120,0,{w:76,d:68,h:12+t.risk*1.4,m:"bad",grow:1});
         const sf=part("safe","ssf",0,-150,{w:68,d:58,h:68,icon:t.ben>t.risk?"check":"x",m:t.ben>t.risk?"green":"bad"});
         return {B:[sf,b1,b2],L:[above(sf,t.ben>t.risk?"이익이 큼":"신중히 판단",{tone:t.ben>t.risk?"ok":"bad"}),above(b1,`이익 ${t.ben}`,{tone:"ok"}),above(b2,`부담 ${t.risk}`,{tone:"bad"})],V:[[-200,-185,0],[200,100,180]]};
       }},
      {n:"다른 검사와",k:"직접 해보기",h:"상황에 맞는 기계를 골라요",legend:"자석(MRI)과 소리(초음파) 원리는 2장에서 자세히 배워요.",
       b:`<p>방사선이 없는 <b>초음파·MRI</b>와 <b>X선·CT</b> 가운데 맞는 기계를 골라요.</p>`,
       c:S=>{
         const c=CASES_PICK[S.cp];
         return ctl(picks("검사 상황","cp",CASES_PICK.map(x=>x.n),S.cp))+`<p>${c.why}</p>`;
       },
       scene:S=>{
         const best=CASES_PICK[S.cp].best;
         const xs=[-235,-80,80,235];
         const B=[
           part("medical1Tube","d0",xs[0],0,{st:best===0?"ok":"off",power:.6}),
           part("medical1Body","d1",xs[1],0,{st:best===1?"ok":"off",h:74}),
           part("chip","d2",xs[2],0,{w:84,d:84,m:best===2?"sun":"off",icon:"globe"}),
           part("monitor","d3",xs[3],0,{w:104,d:52,h:96,st:best===3?"ok":"off",icon:"heart"})
         ];
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,DEVS[i]+(i===best?" ✓":""),{tone:i===best?"ok":"mute"})),V:[[-295,-90,0],[305,115,155]]};
       }},
      {n:"읽는 사람",k:"개념",h:"기계는 그림을, 의사는 뜻을 읽어요",
       b:`<p>방사선사가 안전하게 찍고, <b>영상의학과 의사</b>가 단면을 읽어 소견서를 써요.</p><p>담당 의사가 증상과 합쳐 진단해요. 그림만 보고 스스로 판단하지 않아요.</p>`,
       scene:()=>{
         const p1=part("person","m1",-230,0,{m:"sun",h:68});
         const mn=part("monitor","mm",-45,0,{w:116,d:54,h:100,icon:"eye",st:"ok"});
         const p2=part("person","m2",115,0,{m:"acc",h:68});
         const dc=part("doc","md",255,0,{w:58,d:20,h:72,m:"white"});
         return {B:[p1,mn,p2,dc],W:[{...link(p1,mn,{z:36}),flow:go2(1.4,"sun",2)},{...link(mn,p2,{z:36}),flow:go2(1.4,"acc",2)},{...link(p2,dc,{z:36}),flow:go2(1.4,"green",2)}],L:[under(p1,"방사선사 촬영"),above(mn,"영상의학과 판독",{tone:"sun"}),under(p2,"담당 의사 종합"),above(dc,"진료 설명",{tone:"ok"})],V:[[-280,-80,0],[305,105,145]]};
       }},
      {n:"정기 점검",k:"개념",h:"물 모형으로 늘 확인해요",
       b:`<p>병원 CT는 정기적으로 물이 든 시험 통(<b>팬텀</b>)을 찍어 점검해요.</p><p>물이 정확히 <b>0 HU</b>인지, 화질과 출력이 기준 안에 있는지 확인해요.</p>`,
       r:`의료기기는 스스로 고치거나 개조하면 안 돼요. 전문 인력이 점검해요.`,
       scene:()=>{
         const t=part("medical1Tube","qt",-230,0,{power:.55});
         const ph=part("db","qph",-25,0,{w:88,d:88,h:82,m:"teal",text:"0 HU",fs:18});
         const mn=part("monitor","qmn",180,-45,{w:116,d:52,h:96,icon:"check",st:"ok"});
         const sf=part("safe","qsf",180,90,{w:64,d:54,h:64,icon:"shield",m:"green"});
         return {B:[t,ph,mn,sf],W:[{...link(t,ph,{z:44}),tone:"sun",flow:go2(1.4,"sun",2)},link(ph,mn,{at:85,z:44}),link(ph,sf,{at:85,z:44})],L:[under(t,"CT 출력 확인"),above(ph,"물 팬텀 (0 HU)",{tone:"sun"}),above(mn,"화질 합격",{tone:"ok"}),under(sf,"정기 안전 점검")],V:[[-270,-115,0],[265,155,150]]};
       }}
    ]
  };
})();
