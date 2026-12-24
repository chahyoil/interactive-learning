"use strict";
/* ═════════ 3장 옛 지도에는 무엇이 담겼을까 ═════════ */
(()=>{
  const D2R=Math.PI/180, q=v=>v.toFixed(1);
  const WOOD=["#c9a06a","#9e7442","#7a562c"], SEA="#d7eaf3", PARCH="#f5ead0";

  // 1) 옛 지도·해도 두루마리 부품
  ART.wayfind3Map=(w,d,h,o)=>{
    const mx=14, my=10, mw=w-28, md=d-20, mode=o.mode||"grid";
    const u=(a,b)=>[mx+a*mw,my+b*md,h];
    const uP=(pts,fill,at="")=>pg(pts.map(([a,b])=>u(a,b)),fill,at);
    const uL=(pts,c,sw=1.4,at="")=>line(pts.map(([a,b])=>u(a,b)),c,sw,at);
    const uD=(a,b,r,fill,at="")=>disc(mx+a*mw,my+b*md,h,r,fill,at);
    const lerpP=(A,B,t)=>A.map((p,i)=>[p[0]+(B[i][0]-p[0])*t,p[1]+(B[i][1]-p[1])*t]);
    let s=cube(8,2,0,w-16,d-4,h,MAT.card)+cube(0,0,0,10,d,h+3,WOOD)+cube(w-10,0,0,10,d,h+3,WOOD);
    const bg=mode==="portolan"||mode==="honil"?SEA:o.sea?SEA:PARCH;
    s+=onT(mx,my,mw,md,h,bg,'class="k"');

    if(mode==="grid"){
      for(let i=0;i<=6;i++) s+=uL([[i/6,0],[i/6,1]],"rgba(120,96,62,.35)",1.1);
      for(let j=0;j<=4;j++) s+=uL([[0,j/4],[1,j/4]],"rgba(120,96,62,.35)",1.1);
      if(o.med){
        const k=o.stretch||1, sx=x=>Math.min(.97,.08+(x-.08)*k);
        const eur=[[sx(.08),.12],[sx(.42),.1],[sx(.72),.16],[sx(.76),.48],[sx(.52),.52],[sx(.42),.42],[sx(.26),.44],[sx(.1),.38]];
        const afr=[[sx(.08),.58],[sx(.34),.56],[sx(.48),.66],[sx(.52),.88],[sx(.14),.88]];
        s+=uP(eur,"#9cc28a",NOL)+uP(afr,"#c9b88a",NOL);
        if(o.closed) s+=uP([[sx(.46),.82],[sx(.92),.78],[sx(.94),.92],[sx(.46),.92]],"#d2a679",NOL);
        if(o.cmp){
          const eur0=[[.08,.12],[.42,.1],[.64,.18],[.66,.46],[.46,.5],[.38,.42],[.24,.44],[.1,.38]];
          s+=uL([...eur0,eur0[0]],"#2867b8",2,'stroke-dasharray="4 3"');
        }
        if(o.hiZone==="med") s+=uP([[.14,.38],[.46,.38],[.46,.6],[.14,.6]],"rgba(238,176,74,.45)");
        if(o.hiZone==="asia") s+=uP([[.48,.12],[.92,.12],[.92,.54],[.48,.54]],"rgba(180,65,47,.32)");
        if(o.hiZone==="south") s+=uP([[.46,.76],[.94,.76],[.94,.94],[.46,.94]],"rgba(180,65,47,.35)");
      }
      if(o.blank){
        s+=uP([[.72,0],[1,0],[1,1],[.72,1]],"rgba(245,234,208,.85)",NOL)+uP([[0,.78],[.72,.78],[.72,1],[0,1]],"rgba(245,234,208,.85)",NOL);
        s+=uL([[.72,0],[.72,.78],[0,.78]],"#9e7442",1.6,'stroke-dasharray="4 4"');
        s+=word("?","T",mx+mw*.86,my+md*.46,h,20,"#8a6d45")+word("?","T",mx+mw*.36,my+md*.89,h,18,"#8a6d45");
      }
      if(o.gx!==undefined&&o.gy!==undefined){
        s+=uL([[o.gx,0],[o.gx,1]],"var(--acc)",2)+uL([[0,o.gy],[1,o.gy]],"var(--bad)",2)+uD(o.gx,o.gy,5.5,o.hit?"#3b8152":"var(--bad)");
      }
      if(o.dots) for(const [a,b,c] of o.dots) s+=uD(a,b,4,c||"#23211d");
    }

    if(mode==="portolan"){
      // 지중해 해안선
      const north=[[0,0],[1,0],[1,.22],[.82,.2],[.68,.28],[.54,.2],[.46,.32],[.38,.22],[.2,.24],[0,.18]];
      const south=[[0,.82],[.24,.78],[.5,.84],[.76,.78],[1,.82],[1,1],[0,1]];
      s+=uP(north,"#e7d5ad")+uP(south,"#e7d5ad");
      if(o.inland){
        for(let i=0;i<7;i++) s+=uP([[.06+i*.13,.04],[.14+i*.13,.04],[.14+i*.13,.15],[.06+i*.13,.15]],"#b59868",NOL);
        for(let i=0;i<6;i++) s+=uP([[.08+i*.14,.86],[.17+i*.14,.86],[.17+i*.14,.95],[.08+i*.14,.95]],"#b59868",NOL);
      }
      const rays=o.rays||0, cx=.5, cy=.5;
      for(let i=0;i<rays;i++){
        const a=(i*360/rays+(o.tilt||0))*D2R, dx=Math.sin(a), dy=-Math.cos(a);
        const t=Math.min(dx>0?(1-cx)/dx:dx<0?-cx/dx:9,dy>0?(1-cy)/dy:dy<0?-cy/dy:9);
        s+=uL([[cx,cy],[cx+dx*t,cy+dy*t]],i%4===0?"#24304a":i%2===0?"#b4412f":"#3b8152",i%4===0?1.5:1.1);
      }
      if(rays) s+=uD(cx,cy,5,"var(--sun)");
      if(o.coastTicks===1){
        for(let i=1;i<=9;i++){ const x=i*.1; s+=uL([[x,.2],[x,.07]],"#5b4524",1.3)+uL([[x,.8],[x,.93]],"#5b4524",1.3); }
      }else if(o.coastTicks===2){
        for(let i=1;i<=5;i++) s+=uP([[.06+i*.15,.26],[.2+i*.15,.26],[.2+i*.15,.36],[.06+i*.15,.36]],"rgba(180,65,47,.65)",NOL)+uP([[.04+i*.15,.64],[.18+i*.15,.64],[.18+i*.15,.74],[.04+i*.15,.74]],"rgba(180,65,47,.65)",NOL);
      }
      if(o.destAng!==undefined){
        const ta=o.destAng*D2R, tx=cx+Math.sin(ta)*.36, ty=cy-Math.cos(ta)*.36;
        s+=uD(cx,cy,5,"#24304a")+uD(tx,ty,6.5,"var(--sun)");
        if(o.shipAng!==undefined){
          const sa=(o.shipAng+(o.tilt||0))*D2R, ex=Math.max(.06,Math.min(.94,cx+Math.sin(sa)*.36)), ey=Math.max(.08,Math.min(.92,cy-Math.cos(sa)*.36));
          const ok=Math.abs(((o.shipAng+(o.tilt||0)-o.destAng+540)%360)-180)<5;
          s+=uL([[cx,cy],[ex,ey]],ok?"#3b8152":"var(--bad)",3.2)+uD(ex,ey,4.5,ok?"#3b8152":"var(--bad)");
        }
      }
      if(o.scaleBar){
        const seg=o.seg||0;
        for(let i=0;i<8;i++){
          const x0=.1+i*.1, x1=x0+.1;
          s+=uP([[x0,.85],[x1,.85],[x1,.93],[x0,.93]],i<seg?"var(--sun)":i%2?"#24304a":"#fff");
        }
      }
    }

    if(mode==="honil"){
      const t=o.ratio||0, hi=o.hi||"all", parts=o.parts??3;
      const cn0=[[.48,.16],[.78,.14],[.8,.58],[.54,.6],[.46,.42]], cn1=[[.6,.24],[.82,.22],[.82,.5],[.62,.5],[.58,.36]];
      const kr0=[[.82,.24],[.94,.24],[.94,.62],[.84,.62]], kr1=[[.85,.3],[.89,.3],[.89,.42],[.85,.42]];
      const in0=[[.34,.42],[.5,.4],[.52,.66],[.38,.66]], in1=[[.44,.38],[.6,.36],[.6,.64],[.46,.64]];
      const af0=[[.16,.48],[.34,.46],[.34,.8],[.2,.84],[.14,.64]], af1=[[.1,.36],[.42,.34],[.4,.88],[.22,.92],[.08,.62]];
      const eu0=[[.08,.18],[.32,.16],[.34,.4],[.1,.4]], eu1=[[.12,.1],[.44,.08],[.44,.32],[.14,.32]];
      const col=(k,base,need)=>parts<need?"rgba(190,185,170,.35)":hi===k?"var(--sun)":hi==="all"?base:"#b7c4ad";
      s+=uP(lerpP(eu0,eu1,t),col("eu","#a7c496",3))+uP(lerpP(af0,af1,t),col("af","#d8be86",3));
      s+=uP(lerpP(in0,in1,t),col("in","#b8c996",3))+uP(lerpP(cn0,cn1,t),col("cn","#8cb981",1));
      s+=uP(lerpP(kr0,kr1,t),col("kr","#e8a948",2));
      if(parts>=3&&t<.5) s+=uD(.24,.64,4,"#7eb5d6",NOL);
    }

    if(mode==="flat"){
      const pr=o.proj||"cyl";
      if(pr==="peel"){
        const op=o.open??1;
        for(let i=0;i<6;i++){
          const x0=i/6, xc=x0+1/12, hw=1/12, topW=hw*(1-op*.82);
          s+=uP([[xc-topW,.06],[xc+topW,.06],[xc+hw,.5],[xc+topW,.94],[xc-topW,.94],[xc-hw,.5]],i%2?"#92be87":"#a9cf9c");
          if(op>.15&&i<5) s+=uP([[xc+topW,.06],[xc+2*hw-topW,.06],[xc+hw,.46]], "#c6b79c",NOL)+uP([[xc+topW,.94],[xc+2*hw-topW,.94],[xc+hw,.54]], "#c6b79c",NOL);
        }
        s+=uL([[0,.5],[1,.5]],"rgba(180,65,47,.65)",1.4);
      }else if(pr==="cyl"||pr==="merc"){
        s+=onT(mx,my,mw,md,h,SEA,'class="k"');
        const lats=pr==="merc"?[-70,-50,-25,0,25,50,70]:[-60,-30,0,30,60];
        const yOf=deg=>pr==="merc"?.5-Math.log(Math.tan(Math.PI/4+Math.max(-80,Math.min(80,deg))*D2R/2))/5.2:.5-deg/180;
        for(let i=1;i<6;i++) s+=uL([[i/6,0],[i/6,1]],"rgba(36,48,74,.25)",1);
        for(const dg of lats){ const y=yOf(dg); if(y>0&&y<1) s+=uL([[0,y],[1,y]],dg===0?"rgba(180,65,47,.6)":"rgba(36,48,74,.25)",dg===0?1.6:1); }
        if(o.latDeg!==undefined){
          const y=Math.max(.06,Math.min(.94,yOf(o.latDeg))), sec=1/Math.cos(Math.min(82,o.latDeg)*D2R);
          const bh=pr==="merc"?Math.min(.22,.05*sec):.06, realW=Math.cos(Math.min(82,o.latDeg)*D2R);
          s+=uP([[0,Math.max(.02,y-bh/2)],[1,Math.max(.02,y-bh/2)],[1,Math.min(.98,y+bh/2)],[0,Math.min(.98,y+bh/2)]],"rgba(238,176,74,.45)");
          const bw=Math.min(.32,.075*sec), bx=.5-bw/2;
          if(pr==="merc") s+=uP([[bx,Math.max(.03,y-bh/2)],[bx+bw,Math.max(.03,y-bh/2)],[bx+bw,Math.min(.97,y+bh/2)],[bx,Math.min(.97,y+bh/2)]],"var(--bad)");
          else s+=uP([[.5-realW/2,y-.03],[.5+realW/2,y-.03],[.5+realW/2,y+.03],[.5-realW/2,y+.03]],"#3b8152");
        }
        if(o.dragLat!==undefined){
          // 아프리카(적도 고정) + 끌어내리는 그린란드
          const af=[[.46,.34],[.62,.34],[.66,.52],[.58,.74],[.5,.72],[.46,.52]];
          s+=uP(af,"#84b87a");
          const gl=o.dragLat, sc=1/Math.cos(gl*D2R), gy=yOf(gl), gw=.058*sc, gh=.07*sc;
          const gr=[[.28-gw*.5,gy-gh*.5],[.28+gw*.5,gy-gh*.45],[.28+gw*.35,gy+gh*.55],[.28-gw*.45,gy+gh*.45]];
          s+=uP(gr,"var(--sun)")+uL([[.28,yOf(72)],[.28,gy]],"rgba(180,65,47,.6)",1.5,'stroke-dasharray="3 3"');
        }
        if(o.route){
          s+=uP([[.06,.22],[.28,.2],[.26,.48],[.1,.44]],"#8db982",NOL)+uP([[.7,.18],[.94,.16],[.94,.46],[.74,.44]],"#8db982",NOL);
          s+=uL([[.22,.56],[.78,.28]],"var(--bad)",3)+uD(.22,.56,4.5,"#24304a")+uD(.78,.28,5,"var(--sun)");
        }
      }else if(pr==="cone"){
        const cx=.5, cy=-.25, R1=.48, R2=1.18, angs=[-38,-22,-7,7,22,38];
        const arc=(r,n=16)=>seq(n+1,i=>{ const a=(-38+76*i/n)*D2R; return [cx+Math.sin(a)*r,cy+Math.cos(a)*r]; });
        s+=uP([...arc(R1),...arc(R2).reverse()],SEA);
        for(const r of [.66,.84,1.0]) s+=uL(arc(r),"rgba(36,48,74,.3)",1.1);
        for(const a of angs){ const rd=a*D2R; s+=uL([[cx+Math.sin(rd)*R1,cy+Math.cos(rd)*R1],[cx+Math.sin(rd)*R2,cy+Math.cos(rd)*R2]],"rgba(36,48,74,.3)",1.1); }
        s+=uP([...arc(.74),...arc(.92).reverse()],"rgba(85,166,109,.45)",NOL);
      }else if(pr==="plane"){
        const ring=r=>seq(28,i=>{ const a=i/28*2*Math.PI; return [.5+Math.cos(a)*r*.44,.5+Math.sin(a)*r*.44]; });
        s+=uP(ring(1),SEA);
        for(const r of [.33,.66,1]) s+=uL([...ring(r),ring(r)[0]],r<.4?"#3b8152":"rgba(36,48,74,.3)",r<.4?2:1.1);
        for(let i=0;i<8;i++){ const a=i*Math.PI/4; s+=uL([[.5,.5],[.5+Math.cos(a)*.44,.5+Math.sin(a)*.44]],"rgba(36,48,74,.3)",1.1); }
        s+=uD(.5,.5,6,"var(--sun)");
      }else if(pr==="equal"||pr==="bal"){
        const n=24, topK=pr==="bal"?.55:.12;
        const edge=side=>seq(n+1,i=>{ const t=-1+2*i/n, x=.5+side*(.46*(topK+(1-topK)*Math.sqrt(Math.max(0,1-t*t)))); return [x,.5+t*.44]; });
        s+=uP([...edge(-1),...edge(1).reverse()],SEA);
        for(let k=-2;k<=2;k++){ const t=k/3, w0=.46*(topK+(1-topK)*Math.sqrt(1-t*t)); s+=uL([[.5-w0,.5+t*.44],[.5+w0,.5+t*.44]],k===0?"rgba(180,65,47,.6)":"rgba(36,48,74,.25)",1.2); }
        s+=uP([[.46,.36],[.62,.36],[.64,.56],[.54,.72],[.46,.56]],"#84b87a")+uP([[.34,.14],[.42,.14],[.4,.24],[.34,.22]],"var(--sun)");
      }
    }
    return s;
  };
  SIZE.wayfind3Map=[240,176,14];

  // 2) 위도·경도·껍질 벗김·투영 종이가 같이 움직이는 지구본
  ART.wayfind3Globe=(w,d,h,o)=>{
    const [cx,cy]=P(w/2,d/2,h*.58), R0=h*.36, R=R0*(o.rScale||1);
    let s=cyl(w/2,d/2,0,w*.26,7,MAT.card)+cyl(w/2,d/2,7,4.5,16,MAT.sun);
    if(o.ghostR) s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(R0*o.ghostR)}" style="fill:none;stroke:var(--ink3);stroke-width:1.8;stroke-dasharray:5 4"/>`;
    s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(R)}" style="fill:#75b3e3"/>`;
    // 간단한 대륙 모양
    s+=`<path class="n" d="M${q(cx-R*.62)} ${q(cy-R*.44)}q${q(R*.38)} ${q(-R*.32)} ${q(R*.72)} ${q(-R*.04)}q${q(R*.08)} ${q(R*.34)} ${q(-R*.26)} ${q(R*.42)}q${q(-R*.12)} ${q(R*.44)} ${q(-R*.28)} ${q(R*.18)}zM${q(cx+R*.24)} ${q(cy-R*.18)}q${q(R*.36)} ${q(-R*.24)} ${q(R*.52)} ${q(R*.08)}q${q(-R*.08)} ${q(R*.5)} ${q(-R*.34)} ${q(R*.48)}z" style="fill:#75ba86"/>`;
    if(o.darkSide) s+=`<path class="n" d="M${q(cx+R*.15)} ${q(cy-R)}A${q(R)} ${q(R)} 0 0 1 ${q(cx+R*.15)} ${q(cy+R)}Q${q(cx+R*.55)} ${q(cy)} ${q(cx+R*.15)} ${q(cy-R)}Z" style="fill:rgba(20,30,50,.38)"/>`;
    // 위선과 경선
    for(const dg of [-45,0,45]){
      const y=cy-R*Math.sin(dg*D2R), rx=R*Math.cos(dg*D2R);
      s+=`<ellipse class="i" cx="${q(cx)}" cy="${q(y)}" rx="${q(rx)}" ry="${q(rx*.24)}" style="fill:none;stroke:${dg===0?"rgba(255,255,255,.85)":"rgba(255,255,255,.45)"};stroke-width:${dg===0?1.6:1}"/>`;
    }
    for(const k of [.35,.72]) s+=`<ellipse class="i" cx="${q(cx)}" cy="${q(cy)}" rx="${q(R*k)}" ry="${q(R)}" style="fill:none;stroke:rgba(255,255,255,.45);stroke-width:1"/>`;
    // 귤껍질 벗김 표시
    if(o.peel){
      const sp=o.peel;
      for(const k of [-.65,-.22,.22,.65]){
        s+=`<path class="i" d="M${q(cx+k*R*sp*.45)} ${q(cy-R*(1+sp*.14))}Q${q(cx+k*R*(1+sp*.25))} ${q(cy)} ${q(cx+k*R*sp*.45)} ${q(cy+R*(1+sp*.14))}" style="fill:none;stroke:var(--sun-d);stroke-width:2.4"/>`;
      }
    }
    // 위도 띠 강조
    if(o.latBand!==undefined){
      const rad=Math.min(88,o.latBand)*D2R, y=cy-R*Math.sin(rad), rx=Math.max(2,R*Math.cos(rad));
      s+=`<ellipse class="i" cx="${q(cx)}" cy="${q(y)}" rx="${q(rx)}" ry="${q(rx*.26)}" style="fill:none;stroke:var(--bad);stroke-width:3.2"/>`;
    }
    // 좌표 점 표시
    if(o.lat!==undefined&&o.lon!==undefined){
      const la=o.lat*D2R, lo=(o.lon-22)*D2R*1.6, py=cy-R*Math.sin(la), px=cx+R*Math.cos(la)*Math.sin(lo);
      s+=`<circle cx="${q(px)}" cy="${q(py)}" r="5.5" style="fill:var(--bad);stroke:#fff;stroke-width:1.8"/>`;
    }
    // 곡선 항로
    if(o.shipTrack) s+=`<path class="i" d="M${q(cx-R*.55)} ${q(cy+R*.15)}Q${q(cx)} ${q(cy-R*.25)} ${q(cx+R*.5)} ${q(cy-R*.42)}" style="fill:none;stroke:var(--sun);stroke-width:3"/>`;
    // 투영 종이 감싸기 (원통/원뿔/평면)
    if(o.wrap==="cyl"){
      s+=`<path d="M${q(cx-R)} ${q(cy-R*.92)}V${q(cy+R*.92)}A${q(R)} ${q(R*.24)} 0 0 0 ${q(cx+R)} ${q(cy+R*.92)}V${q(cy-R*.92)}Z" style="fill:rgba(238,176,74,.22);stroke:var(--sun-d);stroke-width:2"/>`
       +`<ellipse cx="${q(cx)}" cy="${q(cy-R*.92)}" rx="${q(R)}" ry="${q(R*.24)}" style="fill:rgba(238,176,74,.14);stroke:var(--sun-d);stroke-width:2"/>`;
    }else if(o.wrap==="cone"){
      s+=`<path d="M${q(cx)} ${q(cy-R*1.65)}L${q(cx-R*1.12)} ${q(cy+R*.22)}A${q(R*1.12)} ${q(R*.28)} 0 0 0 ${q(cx+R*1.12)} ${q(cy+R*.22)}Z" style="fill:rgba(85,166,109,.22);stroke:#3b8152;stroke-width:2"/>`;
    }else if(o.wrap==="plane"){
      const ty=cy-R-3;
      s+=`<polygon points="${q(cx)},${q(ty-16)} ${q(cx+R*1.15)},${q(ty)} ${q(cx)},${q(ty+16)} ${q(cx-R*1.15)},${q(ty)}" style="fill:rgba(79,86,201,.24);stroke:var(--acc);stroke-width:2"/>`;
    }
    return s;
  };
  SIZE.wayfind3Globe=[110,110,132];

  // 3) 황동 방위 나침반
  ART.wayfind3Compass=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=w*.42, dr=w*.34, rays=o.rays||8;
    let s=cyl(cx,cy,0,r,h,o.st==="bad"?MAT.bad:MAT.sun)+disc(cx,cy,h,dr,"#fbf5e4");
    for(let i=0;i<rays;i++){
      const a=i*2*Math.PI/rays, dx=Math.sin(a)*dr*.92, dy=-Math.cos(a)*dr*.92;
      s+=line([[cx,cy,h],[cx+dx,cy+dy,h]],i%4===0?"#24304a":"#b09568",i%4===0?1.8:1.1);
    }
    // 북쪽 빨간 바늘
    const na=(o.north||0)*D2R, nx=Math.sin(na)*dr*.72, ny=-Math.cos(na)*dr*.72, px=-ny*.22, py=nx*.22;
    s+=pg([[cx+nx,cy+ny,h],[cx+px,cy+py,h],[cx-px,cy-py,h]],"var(--bad)",NOL)
     +pg([[cx-nx,cy-ny,h],[cx+px,cy+py,h],[cx-px,cy-py,h]],"#24304a",NOL);
    // 목표 방향 바늘
    if(o.ang!==undefined){
      const aa=o.ang*D2R;
      s+=line([[cx,cy,h],[cx+Math.sin(aa)*dr*.84,cy-Math.cos(aa)*dr*.84,h]],"var(--acc)",3.4);
    }
    s+=disc(cx,cy,h,4.5,"#24304a")+word("N","T",cx,cy-dr*.78,h,12,"var(--bad)");
    return s;
  };
  SIZE.wayfind3Compass=[96,96,26];
})();

/* ───────── 1. 프톨레마이오스의 좌표 ───────── */
const PTOLEMY=(()=>{
  const CITIES=[["알렉산드리아",30,30],["아테네",38,24],["로마",42,12]];
  const toU=(lat,lon)=>[(lon-8)/26,1-(lat-28)/18];
  const distKm=(la1,lo1,la2,lo2)=>{ const dy=(la1-la2)*111, dx=(lo1-lo2)*111*Math.cos(((la1+la2)/2)*D2R); return Math.round(Math.hypot(dx,dy)); };
  const D2R=Math.PI/180;
  const REGS=[
    ["지중해","자주 오간 바다라 해안 모양과 위도는 꽤 비슷해요. 다만 동서 길이를 실제(약 42°)보다 약 62°로 길게 그렸어요.","med",62,42],
    ["유럽·아시아","지구를 작게 보고 경도도 틀어져, 유라시아 대륙이 동서로 약 180°나 길게 늘어났어요.","asia",180,130],
    ["인도양 남쪽","가 보지 못한 남쪽 바다를 땅으로 막힌 호수처럼 상상해 이어 놓았어요.","south",1,0]
  ];
  const ERAS=[
    ["2세기 집필","알렉산드리아에서 약 8,000곳의 지명과 좌표를 책으로 묶었어요."],
    ["이슬람 번역","중세 이슬람 학자들이 책을 옮겨 적고 별 관측으로 좌표를 다듬었어요."],
    ["15세기 유럽 인쇄","인쇄술과 만나 유럽에 널리 퍼졌고, 새 세계 지도를 그리는 밑바탕이 됐어요."]
  ];
  const lonErrKm=m=>Math.round((m/4)*111*Math.cos(35*D2R));
  return {id:"ptolemy-map",title:"프톨레마이오스의 좌표",sub:"그림 대신 숫자로 도시의 자리를 적어 둔 옛 지리학자의 생각이에요.",legend:SIM,key:"프톨레마이오스 위도 경도 격자 좌표 지리학 알렉산드리아 지구 둘레",
    init:()=>({step:0,lat:38,lon:24,meas:1,merr:12,epct:70,reg:0,era:0}),
    goals:[["좌표로 지도 적기",0],["격자에 점 찍기",1],["경도가 어려웠던 까닭",2],["지구를 작게 본 결과",3],["옛 지도와 오늘 지도",4],["빈 곳은 비워 두기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["시대","약 2세기",0],["기록 방식","위도·경도 숫자",1]];
      if(s===1){ const hit=CITIES.find(c=>c[1]===S.lat&&c[2]===S.lon); return [["찍은 좌표",`북위 ${S.lat}° · 동경 ${S.lon}°`,1],["알렉산드리아까지",hit?hit[0]:`약 ${num(distKm(S.lat,S.lon,30,30))}km`,0]]; }
      if(s===2) return [["재는 값",S.meas?"경도 (동서)":"위도 (남북)",0],["북위 35° 오차",S.meas?`약 ${num(lonErrKm(S.merr))}km`:"별 높이로 비교적 정확",1]];
      if(s===3){ const c=Math.round(40075*S.epct/100); return [["어림한 둘레",num(c)+"km",1],["실제 대비",S.epct+"%",0]]; }
      if(s===4) return [["살핀 곳",REGS[S.reg][0],1]];
      if(s===5) return [["시대",ERAS[S.era][0],1]];
      return [["지도 원칙","모르는 곳은 비움",1]]; },
    steps:[
      {n:"숫자 지도",k:"개념",h:"그림 대신 숫자로 자리를 적어요",legend:EX,
       b:`<p>약 2세기, <b>프톨레마이오스</b>는 지도를 그림으로만 베끼면 자꾸 망가진다고 봤어요. 영화관 좌석 번호처럼 도시마다 <b>위도</b>(남북)와 <b>경도</b>(동서)를 숫자로 적자고 생각했어요.</p><p>숫자 표만 있으면 누구든 종이에 격자를 긋고 같은 지도를 다시 그릴 수 있어요.</p>`,
       r:`그가 쓴 책 《지리학》에는 지중해부터 인도까지 수많은 도시의 위도와 경도가 표로 실려 있어요.`,
       scene:()=>{ const d=part("doc","book",-210,0,{w:54,d:22,h:70,m:"sun"}), m=part("wayfind3Map","mp",50,10,{mode:"grid",med:1,dots:CITIES.map(c=>[...toU(c[1],c[2]),"var(--bad)"])}); return {B:[d,m],L:[under(d,"좌표 책"),above(m,"숫자로 다시 그린 지도")],W:[{...link(d,m),flow:go2(1.8,"sun",2)}]}; }},
      {n:"격자 찍기",k:"직접 해보기",h:"위도와 경도로 도시를 찍어 봐요",legend:"격자에 맞춰 도시 좌표를 1° 안팎 반올림했어요.",
       b:`<p>가로줄은 <b>위도</b>, 세로줄은 <b>경도</b>예요. 슬라이더로 두 숫자를 맞춰 로마(42°, 12°), 아테네(38°, 24°), 알렉산드리아(30°, 30°)를 찍어 보세요.</p>`,
       c:S=>{ const hit=CITIES.find(c=>c[1]===S.lat&&c[2]===S.lon); return ctl(range("위도 (북위)","lat",S.lat,30,42,2,S.lat+"°","30°","42°")+range("경도 (동경)","lon",S.lon,12,30,3,S.lon+"°","12°","30°"))+`<p>${hit?`<b>${hit[0]}</b> 자리에 정확히 찍었어요!`:`알렉산드리아에서 약 <b>${num(distKm(S.lat,S.lon,30,30))}km</b> 떨어진 곳이에요.`}</p>`; },
       scene:S=>{ const [gx,gy]=toU(S.lat,S.lon), hit=CITIES.find(c=>c[1]===S.lat&&c[2]===S.lon), g=part("wayfind3Globe","gl",-210,-10,{lat:S.lat,lon:S.lon}), m=part("wayfind3Map","mp",70,10,{mode:"grid",med:1,gx,gy,hit:!!hit,dots:CITIES.map(c=>[...toU(c[1],c[2]),"#24304a"])}); return {B:[g,m],L:[under(g,"둥근 지구"),above(m,hit?`${hit[0]} 도착!`:`북위 ${S.lat}° · 동경 ${S.lon}°`,{tone:hit?"ok":"sun"})],W:[link(g,m)]}; }},
      {n:"경도의 벽",k:"직접 해보기",h:"위도는 별이, 경도는 시간이 필요해요",
       b:`<p>위도는 북쪽 별 높이로 쟀어요. 하지만 동서 <b>경도</b>는 시각 차이를 알아야 해요. 지구는 <b>4분에 1°</b>씩 돌아요.</p>`,
       c:S=>ctl(picks("잴 값","meas",["위도","경도"],S.meas)+GAP+range("시각 오차","merr",S.merr,4,24,4,S.merr+"분","4분","24분"))+`<p>${S.meas?`${S.merr}분 틀리면 경도 <b>${S.merr/4}°</b>, 북위 35°에서 약 <b>${num(lonErrKm(S.merr))}km</b> 어긋나요.`:"별 높이는 시계 없이 재서 남북 위치는 꽤 맞아요."}</p>`,
       r:`정확한 경도 시계는 ‘전통 기술과 항해’ 앱에서 이어져요.`,
       scene:S=>{ const g=part("wayfind3Globe","gl",-210,0,{lat:35,lon:22+(S.meas?S.merr/2:0)}), ck=part("clock","ck",10,0,{t:S.meas?S.merr/60:.05,st:S.meas&&S.merr>=16?"bad":"ok"}), b=part("bar","er",210,0,{h:S.meas?10+lonErrKm(S.merr)*.26:16,m:S.meas?"bad":"green",grow:1}); return {B:[g,ck,b],L:[under(g,"지구 자전"),under(ck,S.meas?`오차 ${S.merr}분`:"시계 불필요"),above(b,S.meas?`약 ${num(lonErrKm(S.merr))}km 어긋남`:"오차 작음",{tone:S.meas?"bad":"ok"})],V:[[210,0,175]]}; }},
      {n:"작은 지구",k:"직접 해보기",h:"지구를 작게 보면 바다가 좁아져요",
       b:`<p>프톨레마이오스는 지구 둘레를 실제(약 40,075km)보다 작게 봤어요. 크기를 줄여 변화를 보세요.</p>`,
       c:S=>{ const circ=Math.round(40075*S.epct/100), span=Math.round(130*100/S.epct); return ctl(range("어림한 지구 크기","epct",S.epct,70,100,5,S.epct+"%","70%","100%"))+`<p>둘레 <b>${num(circ)}km</b>면 유라시아가 약 <b>${span}°</b>예요. ${S.epct<=75?"서쪽 바다가 훨씬 좁아 보여요.":"실제 크기에 가까워져요."}</p>`; },
       r:`약 30% 작게 본 값 때문에 훗날 콜럼버스도 서쪽 바다가 짧다고 믿었어요.`,
       scene:S=>{ const k=S.epct/100, g=part("wayfind3Globe","gl",-210,-10,{rScale:k,ghostR:1}), m=part("wayfind3Map","mp",70,10,{mode:"grid",med:1,stretch:1/k,cmp:1}); return {B:[g,m],L:[under(g,`둘레 ${S.epct}%`),above(m,`유라시아 약 ${Math.round(130/k)}°`,{tone:S.epct<=75?"bad":"ok"})],W:[link(g,m)]}; }},
      {n:"겹쳐 보기",k:"직접 해보기",h:"옛 지도와 오늘 지도를 겹쳐 봐요",legend:EX,
       b:`<p>프톨레마이오스 지도를 오늘 지도와 겹치면, 직접 다닌 곳과 소문으로 들은 곳의 차이가 한눈에 보여요.</p>`,
       c:S=>ctl(picks("어느 곳을 볼까요?","reg",REGS.map(r=>r[0]),S.reg))+`<p>${REGS[S.reg][1]}</p>`,
       scene:S=>{ const r=REGS[S.reg], m=part("wayfind3Map","mp",-105,10,{w:220,d:164,mode:"grid",med:1,stretch:1.3,cmp:1,closed:1,hiZone:r[2]}), b1=part("bar","old",125,35,{w:54,d:50,h:S.reg===2?90:r[3]*.7,m:"sun",grow:1}), b2=part("bar","now",230,-35,{w:54,d:50,h:S.reg===2?20:r[4]*.7,m:"acc",grow:1}); return {B:[m,b1,b2],L:[under(m,"파란 점선 = 오늘 지도"),above(b1,S.reg===2?"막힌 바다":`옛 지도 ${r[3]}°`,{tone:"sun"}),above(b2,S.reg===2?"열린 바다":`실제 ${r[4]}°`)],V:[[230,-35,160]]}; }},
      {n:"오래 읽힌 책",k:"직접 해보기",h:"천 년 넘게 다시 꺼내 본 좌표표",legend:EX,
       b:`<p>그림은 찢어져도 숫자 표는 옮겨 적기 쉬워요. 《지리학》은 천 년 넘게 살아남아 여러 시대에서 다시 그려졌어요.</p>`,
       c:S=>ctl(picks("시대 따라가기","era",ERAS.map(e=>e[0]),S.era))+`<p>${ERAS[S.era][1]}</p>`,
       scene:S=>{ const d=part("doc","s0",-240,0,{w:52,d:22,h:68,m:S.era===0?"sun":"white"}), dr=part("drawers","s1",-20,0,{w:92,d:54,h:86,r:3,c:3,open:S.era===1?4:-1}), m=part("wayfind3Map","s2",215,10,{w:190,d:140,mode:"grid",med:1,stretch:1.25}); return {B:[d,dr,m],L:[under(d,"2세기 책"),above(dr,"이슬람 번역·보완",{tone:S.era===1?"sun":"mute"}),under(m,"15세기 인쇄 지도",{tone:S.era===2?"sun":"mute"})],W:[{...link(d,dr),flow:S.era>=1?go2(1.5,"sun",2):null},{...link(dr,m),flow:S.era>=2?go2(1.5,"acc",2):null}]}; }},
      {n:"빈 곳 두기",k:"개념",h:"모르는 땅은 비워 두었어요",legend:EX,
       b:`<p>프톨레마이오스는 당시 알던 땅만 좌표로 적고, 그 바깥은 <b>빈 곳</b>으로 남겨 두었어요. 억지로 채우지 않아 다음 사람이 빈칸을 채워 나갈 수 있었죠.</p><p>좋은 지도는 아는 것뿐 아니라 <b>아직 모르는 경계</b>도 솔직하게 보여 줘요.</p>`,
       r:`오늘날 지도도 측량이 덜 된 해저나 새 도로는 비워 두었다가 확인되면 채워 넣어요.`,
       scene:()=>{ const g=part("wayfind3Globe","gl",-210,-10,{darkSide:1}), m=part("wayfind3Map","mp",70,10,{mode:"grid",med:1,blank:1}); return {B:[g,m],L:[above(g,"아직 모르는 반쪽"),under(m,"아는 곳만 정확히 기록")],W:[link(g,m)]}; }}
    ]};
})();

/* ───────── 2. 포르톨라노 해도와 방위선 ───────── */
const PORTOLAN=(()=>{
  const RAYS=[0,4,8,16], DIRS=["북(0°)","북동(45°)","동(90°)","남동(135°)","남(180°)","남서(225°)","서(270°)","북서(315°)"];
  const PORTS=[["동쪽 항구",90],["남동쪽 항구",135],["남서쪽 항구",225]];
  const angDiff=(a,b)=>{ const d=Math.abs(((a-b+540)%360)-180); return d; };
  const driftKm=(deg,dist)=>Math.round(dist*2*Math.sin(deg*Math.PI/360));
  return {id:"portolan",title:"포르톨라노 해도와 방위선",sub:"선원들이 항구와 항구를 곧장 이어 항해하려고 만든 바닷길 지도예요.",legend:SIM,key:"포르톨라노 해도 방위선 나침반 해안선 축척 막대 지중해 항구",
    init:()=>({step:0,rc:2,dest:1,hdg:90,tilt:30,lbl:1,seg:4,unit:0}),
    goals:[["항구 안내서에서 해도로",0],["방위선 긋기",1],["방위선 따라 방향 고르기",2],["나침반과 지도 맞추기",3],["수직 이름과 빈 육지",4],["축척 막대 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["시작","1300년 무렵 지중해",0],["쓰임","바닷길 항해",1]];
      if(s===1){ const n=RAYS[S.rc]; return [["방위선",n?n+"줄":"없음",0],["선 사이 각도",n?(360/n)+"°":"–",1]]; }
      if(s===2){ const df=angDiff(S.hdg,PORTS[S.dest][1]); return [["목표 방향",PORTS[S.dest][1]+"°",0],["100km 뒤 오차",df?`약 ${driftKm(df,100)}km`:"0km (딱 맞음)",1]]; }
      if(s===3){ const dr=driftKm(Math.abs(S.tilt),150); return [["지도 틀어짐",(S.tilt>0?"+":"")+S.tilt+"°",0],["150km 뒤 오차",dr?`약 ${dr}km`:"0km",1]]; }
      if(s===4) return [["바다 시야",S.lbl?"깔끔해요":"가려져요",1]];
      if(s===5) return [["해안선","아주 촘촘",0],["육지 안쪽","비워 둠",1]];
      const km=S.seg*(S.unit?100:50); return [["실제 거리",num(km)+"km",1],["하루 120km면",`약 ${(km/120).toFixed(1)}일`,0]]; },
    steps:[
      {n:"항구 안내서",k:"개념",h:"항구 안내가 그림 지도가 됐어요",legend:EX,
       b:`<p>옛 지중해 선원들은 항구 이름과 거리, 바람 방향을 적은 수첩 <b>포르톨라노</b>를 들고 다녔어요. 1300년 무렵 이 기록을 양피지 한 장에 그려 넣은 것이 <b>포르톨라노 해도</b>예요.</p><p>왕궁 장식용이 아니라 배 위에서 곧장 꺼내 쓰는 실용 지도였어요.</p>`,
       r:`양피지는 바닷바람과 물기에 잘 찢어지지 않아 배 위에서 오래 쓸 수 있었어요.`,
       scene:()=>{ const d=part("doc","nt",-220,0,{w:50,d:22,h:66,m:"sun"}), m=part("wayfind3Map","mp",40,10,{mode:"portolan",rays:8,coastTicks:1}), c=part("wayfind3Compass","cp",250,-20,{rays:8}); return {B:[d,m,c],L:[under(d,"항구 수첩"),above(m,"포르톨라노 해도"),under(c,"나침반")],W:[{...link(d,m),flow:go2(1.8,"sun",2)},link(m,c)]}; }},
      {n:"방위선 긋기",k:"직접 해보기",h:"한 점에서 사방으로 줄을 그어요",
       b:`<p>해도 한가운데에서 거미줄처럼 뻗은 선이 <b>방위선</b>이에요. 선을 늘리면 어느 항구로 가든 가까운 기준선을 바로 찾을 수 있어요.</p>`,
       c:S=>{ const n=RAYS[S.rc]; return ctl(picks("방위선 개수","rc",["없음","4방위","8방위","16방위"],S.rc))+`<p>${!n?"선이 없으면 바다 위에서 방향을 눈대중으로 잡아야 해요.":`선 사이 각도가 <b>${360/n}°</b>예요. 어느 방향이든 가장 가까운 선과 많아야 <b>${180/n}°</b>밖에 안 벌어져요.`}</p>`; },
       r:`실제 포르톨라노 해도에는 중심을 여러 개 두고 16방위나 32방위 선을 촘촘히 그었어요.`,
       scene:S=>{ const n=RAYS[S.rc], c=part("wayfind3Compass","cp",-210,-10,{rays:n||4}), m=part("wayfind3Map","mp",70,10,{mode:"portolan",rays:n,coastTicks:1}); return {B:[c,m],L:[under(c,n?`${n}방위 나침반`:"기준선 없음"),above(m,n?`선 사이 ${360/n}°`:"방위선 없음",{tone:n>=8?"ok":"sun"})],W:[link(c,m)]}; }},
      {n:"방향 고르기",k:"직접 해보기",h:"두 항구를 잇는 방위선을 따라가요",
       b:`<p>가운데 항구에서 목표 항구로 떠나요. 방위선을 보고 <b>배의 방향</b>을 맞춰 보세요.</p>`,
       c:S=>{ const t=PORTS[S.dest], df=angDiff(S.hdg,t[1]); return ctl(picks("목표 항구","dest",PORTS.map(p=>p[0]),S.dest)+GAP+range("배의 방향","hdg",S.hdg,0,315,45,DIRS[S.hdg/45],"북(0°)","북서(315°)"))+`<p>${!df?`<b>딱 맞아요!</b> ${t[0]}로 곧장 닿아요.`:`${df}° 빗나갔어요. 100km를 가면 항구에서 약 <b>${driftKm(df,100)}km</b> 떨어진 곳에 닿아요.`}</p>`; },
       scene:S=>{ const t=PORTS[S.dest], df=angDiff(S.hdg,t[1]), c=part("wayfind3Compass","cp",-210,-10,{rays:16,ang:S.hdg,st:df?"ok":"ok"}), m=part("wayfind3Map","mp",70,10,{mode:"portolan",rays:16,destAng:t[1],shipAng:S.hdg,coastTicks:1}); return {B:[c,m],L:[under(c,DIRS[S.hdg/45]),above(m,!df?"항구 도착!":`${df}° 어긋남`,{tone:!df?"ok":"bad"})],W:[link(c,m)]}; }},
      {n:"나침반 맞추기",k:"직접 해보기",h:"지도의 북쪽과 나침반을 맞춰요",
       b:`<p>지도가 비뚤게 놓이면 동쪽(90°)으로 간다고 해도 엉뚱한 곳으로 흘러가요. <b>지도 기울기</b>를 0°로 맞춰 보세요.</p>`,
       c:S=>{ const dr=driftKm(Math.abs(S.tilt),150); return ctl(range("지도 틀어진 각도","tilt",S.tilt,-45,45,15,(S.tilt>0?"+":"")+S.tilt+"°","-45°","+45°"))+`<p>${!S.tilt?"지도의 북쪽과 나침반 바늘이 <b>정확히 일치해요.</b> 150km를 가도 항구에 닿아요.":`지도가 ${Math.abs(S.tilt)}° 틀어져 150km 뒤 약 <b>${dr}km</b>나 빗나가요.`}</p>`; },
       r:`자석이 북쪽을 가리키는 나침반의 기본 원리는 ‘옛날 기술’ 앱에서 자세히 다뤄요.`,
       scene:S=>{ const c=part("wayfind3Compass","cp",-210,-10,{rays:8,north:0,ang:90,st:S.tilt?"bad":"ok"}), m=part("wayfind3Map","mp",70,10,{mode:"portolan",rays:8,tilt:S.tilt,destAng:90,shipAng:90,coastTicks:1}); return {B:[c,m],L:[under(c,"나침반 북쪽 고정"),above(m,S.tilt?`${Math.abs(S.tilt)}° 틀어짐`:"북쪽 일치!",{tone:S.tilt?"bad":"ok"})],W:[link(c,m)]}; }},
      {n:"해안선 이름",k:"직접 해보기",h:"항구 이름은 육지 쪽으로 세워 적어요",legend:EX,
       b:`<p>지중해 해안에는 항구가 수백 개나 붙어 있어요. 이름을 어느 쪽에 적어야 방위선이 잘 보일까요?</p>`,
       c:S=>ctl(picks("항구 이름 적는 법","lbl",["바다 위에 가로로","해안선에 수직으로(육지 쪽)"],S.lbl))+`<p>${S.lbl?"이름을 육지 쪽으로 수직으로 세워 적으면 <b>바다와 방위선이 깔끔하게 비어요.</b>":"바다 위에 글자를 쓰면 방위선과 섬, 암초 표시가 가려져 위험해요."}</p>`,
       scene:S=>{ const m=part("wayfind3Map","mp",0,10,{w:270,d:196,mode:"portolan",rays:8,coastTicks:S.lbl?1:2}); return {B:[m],L:[above(m,S.lbl?"바다가 깨끗해요":"바다 위 선이 가려져요",{tone:S.lbl?"ok":"bad"}),under(m,"포르톨라노 해안 표기")]}; }},
      {n:"빈 육지",k:"개념",h:"육지 안쪽은 비워 두었어요",legend:EX,
       b:`<p>포르톨라노 해도는 해안선과 섬, 항구는 아주 촘촘하지만 <b>육지 안쪽은 텅 비어 있어요.</b> 배를 타는 사람에게 내륙의 산이나 도로는 당장 필요 없기 때문이에요.</p><p>쓸모없는 그림을 덜어 내야 꼭 필요한 항구와 방위선이 또렷이 보여요.</p>`,
       r:`반대로 육지 여행자는 강과 고개를 크게 그린 지도를 썼어요. 지도는 쓰는 사람에 따라 달라져요.`,
       scene:()=>{ const m=part("wayfind3Map","mp",-105,10,{w:220,d:164,mode:"portolan",rays:8,coastTicks:1,inland:0}), b1=part("bar","sea",125,35,{w:56,d:52,h:130,m:"acc"}), b2=part("bar","lnd",230,-35,{w:56,d:52,h:18,m:"off"}); return {B:[m,b1,b2],L:[under(m,"내륙이 빈 해도"),above(b1,"해안·바다 정보"),above(b2,"육지 안쪽",{tone:"mute"})]}; }},
      {n:"축척 막대",k:"직접 해보기",h:"축척 막대로 실제 거리를 재요",legend:"한 칸의 거리와 하루 항해 거리는 이해를 돕는 예시예요.",
       b:`<p>해도 구석에는 눈금이 새겨진 <b>축척 막대</b>가 있어요. 양다리 컴퍼스로 두 항구 사이를 잰 뒤 막대에 대어 거리를 읽었어요.</p>`,
       c:S=>{ const km=S.seg*(S.unit?100:50); return ctl(range("축척 막대에서 잰 칸 수","seg",S.seg,1,8,1,S.seg+"칸","1칸","8칸")+picks("한 칸의 실제 거리","unit",["50km (예시)","100km (예시)"],S.unit))+`<p>${S.seg}칸 × ${S.unit?100:50}km = <b>${num(km)}km</b>. 하루에 120km쯤 항해하면 약 <b>${(km/120).toFixed(1)}일</b> 걸려요.</p>`; },
       scene:S=>{ const km=S.seg*(S.unit?100:50), m=part("wayfind3Map","mp",-70,10,{mode:"portolan",rays:8,scaleBar:1,seg:S.seg}), b=part("bar","dk",200,0,{h:12+km*.18,m:"sun",grow:1}); return {B:[m,b],L:[under(m,`아래 눈금 ${S.seg}칸`),above(b,`${num(km)}km`,{tone:"sun"})],W:[link(m,b)],V:[[200,0,170]]}; }}
    ]};
})();

/* ───────── 3. 혼일강리역대국도지도 ───────── */
const HONIL=(()=>{
  const CONTS=[
    ["조선·중국","지도 오른쪽 대부분을 차지해요. 조선의 지명과 중국의 강·산이 세밀하게 담겼어요.","kr",36,126],
    ["인도·서역","가운데에 아라비아 반도와 인도가 이어져 있어요. 옛 교역로가 닿던 곳들이에요.","in",24,62],
    ["아프리카","왼쪽 아래에 삼각형 반도처럼 그려졌어요. 유럽 배가 희망봉을 돌기 전인데도 남쪽이 바다로 트여 있어요.","af",6,20],
    ["유럽","왼쪽 위에 지중해와 함께 유럽의 여러 지명이 빼곡히 적혀 있어요.","eu",46,12]
  ];
  const SRCS=[
    ["중국 지도만","원나라 계통의 중국 세계 지도가 뼈대가 됐어요."],
    ["조선 지도 더하기","조선에서 따로 그린 정밀한 우리나라 지도를 오른쪽에 붙여 크게 살렸어요."],
    ["이슬람 쪽 지도까지","원나라를 거쳐 들어온 이슬람 쪽 서역·아프리카·유럽 자료를 합쳐 세계 지도를 완성했어요."]
  ];
  const LENS=[
    ["어디까지 교류했나","조선이 중국뿐 아니라 이슬람 세계의 지리 지식까지 받아들였다는 증거예요.","in"],
    ["무엇을 중요하게 봤나","조선과 중국을 크고 자세하게 그려 당시 사람들의 중심 시각을 보여 줘요.","kr"],
    ["당시 지식의 한계","아직 닿지 못했던 아메리카와 오세아니아는 그려져 있지 않아요.","eu"]
  ];
  // 실제 면적(만 km²): 한반도 약 22, 중국 약 960, 아프리카 약 3037
  const MAP_SHARE=[22,52,14], REAL_SHARE=[1,24,75];
  const blend=(i,mix)=>MAP_SHARE[i]*(1-mix/100)+REAL_SHARE[i]*(mix/100);
  return {id:"honil-gangni",title:"혼일강리역대국도지도",sub:"1402년 조선에서 아시아와 유럽, 아프리카를 한 장에 담아낸 세계 지도예요.",legend:SIM,key:"혼일강리역대국도지도 1402년 권근 발문 조선 중국 아프리카 유럽 사본 대동여지도",
    init:()=>({step:0,cont:0,foc:0,src:2,mix:0,lens:0}),
    goals:[["1402년 세계 지도와 발문",0],["세 대륙 찾아보기",1],["조선·중국을 크게 그린 까닭",2],["여러 지도를 합친 과정",3],["지도 크기와 실제 크기",4],["남은 사본의 가치",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["만든 해","1402년 (조선)",0],["발문","권근",1]];
      if(s===1) return [["살핀 지역",CONTS[S.cont][0],1],["포함 대륙","아시아·유럽·아프리카",0]];
      if(s===2) return [["중심 시각",S.foc?"먼 대륙 중심":"조선과 주변 중심",1]];
      if(s===3) return [["합친 자료",`${S.src+1} / 3단계`,1]];
      if(s===4) return [["보기 비율",S.mix===0?"1402년 지도":S.mix===100?"실제 면적":`혼합 ${S.mix}%`,1],["아프리카 ÷ 한반도","실제 약 138배",0]];
      if(s===5) return [["읽어 낸 단서",LENS[S.lens][0],1]];
      return [["원본","전해지지 않음",0],["현존","일본 등에 사본",1]]; },
    steps:[
      {n:"1402년 지도",k:"개념",h:"조선 초기에 만든 한 장의 세계 지도",legend:EX,
       b:`<p><b>1402년</b> 조선에서 <b>혼일강리역대국도지도</b>를 만들었어요. 아래쪽 <b>권근의 발문</b>에는 “여러 지도를 합쳐 한 장에 담으니 집 안에서도 넓은 세상을 볼 수 있다”고 적혀 있어요.</p>`,
       r:`조선 후기 김정호가 전국을 정밀하게 그린 대동여지도는 ‘옛날 기술’ 앱에서 따로 만나요.`,
       scene:()=>{ const m=part("wayfind3Map","mp",-40,10,{w:260,d:186,mode:"honil",ratio:0,hi:"all"}), d=part("doc","kv",210,-10,{w:54,d:22,h:72,m:"sun"}); return {B:[m,d],L:[above(m,"혼일강리역대국도지도 (1402년)"),under(d,"권근의 발문")],W:[link(m,d)]}; }},
      {n:"세 대륙",k:"직접 해보기",h:"아시아, 유럽, 아프리카가 한 장에 있어요",legend:EX,
       b:`<p>15세기 초 지도인데도 동쪽의 조선부터 서쪽의 유럽과 아프리카까지 한눈에 펼쳐져 있어요. 지역을 눌러 찾아보세요.</p>`,
       c:S=>ctl(picks("어느 지역을 볼까요?","cont",CONTS.map(c=>c[0]),S.cont))+`<p>${CONTS[S.cont][1]}</p>`,
       scene:S=>{ const c=CONTS[S.cont], g=part("wayfind3Globe","gl",-210,-10,{lat:c[3],lon:c[4]/4}), m=part("wayfind3Map","mp",70,10,{mode:"honil",ratio:0,hi:c[2]}); return {B:[g,m],L:[under(g,"실제 지구 위치"),above(m,c[0],{tone:"sun"})],W:[link(g,m)]}; }},
      {n:"크게 그린 땅",k:"직접 해보기",h:"중요한 곳을 크게 그렸어요",legend:EX,
       b:`<p>이 지도에서는 조선이 아프리카와 맞먹을 만큼 크게 그려져 있어요. 일부러 틀린 게 아니라 <b>쓰임과 중요도</b>를 반영한 거예요.</p>`,
       c:S=>ctl(picks("지도에 더 자세히 담을 곳","foc",["조선과 주변 나라","먼 서쪽 대륙"],S.foc))+`<p>${S.foc?"먼 대륙을 실제 비율로 키우면 조선은 아주 작아져 고을 이름을 다 적기 어려워요.":"조선과 중국은 잘 알고 자주 살피는 땅이라 <b>지명을 빼곡히 적을 자리</b>가 필요했어요."}</p>`,
       scene:S=>{ const m=part("wayfind3Map","mp",-70,10,{mode:"honil",ratio:S.foc?.85:0,hi:S.foc?"af":"kr"}), b=part("bar","sp",200,0,{h:S.foc?24:120,m:S.foc?"steel":"sun",grow:1}); return {B:[m,b],L:[under(m,S.foc?"실제 비율에 가깝게":"1402년 지도 비율"),above(b,S.foc?"조선 지명 자리 부족":"조선 지명 넉넉",{tone:S.foc?"mute":"sun"})],W:[link(m,b)],V:[[200,0,150]]}; }},
      {n:"지도 합치기",k:"직접 해보기",h:"여러 나라의 지도를 하나로 모았어요",legend:EX,
       b:`<p>한 사람이 세계를 다 걸어 다닌 게 아니에요. 중국·조선 지도와 <b>이슬람 쪽 지도 자료</b>를 모아 합친 것으로 알려져 있어요.</p>`,
       c:S=>ctl(picks("자료 합치기 단계","src",SRCS.map(x=>x[0]),S.src))+`<p>${SRCS[S.src][1]}</p>`,
       scene:S=>{ const d0=part("doc","c0",-230,-115,{w:46,d:20,h:54,m:"green"}), d1=part("doc","c1",-230,0,{w:46,d:20,h:54,m:S.src>=1?"sun":"off"}), d2=part("doc","c2",-230,115,{w:46,d:20,h:54,m:S.src>=2?"acc":"off"}), m=part("wayfind3Map","mp",85,0,{mode:"honil",ratio:0,parts:S.src+1,hi:"all"}); return {B:[d0,d1,d2,m],L:[above(d0,"중국 지도",{dy:-18}),above(d1,"조선 지도",{dy:-18,tone:S.src>=1?"sun":"mute"}),under(d2,"이슬람 쪽 자료",{tone:S.src>=2?"":"mute"}),above(m,`${S.src+1}가지 자료 합침`)],W:[{...link(d0,m,{at:-115}),flow:go2(1.5,"green",1)},{...link(d1,m,{at:-115}),flow:S.src>=1?go2(1.5,"sun",1):null},{...link(d2,m,{at:-115}),flow:S.src>=2?go2(1.5,"acc",1):null}]}; }},
      {n:"크기 비교",k:"직접 해보기",h:"지도 크기와 실제 땅 크기를 견줘요",legend:"실제 면적: 한반도 약 22만, 중국 약 960만, 아프리카 약 3,037만 km².",
       b:`<p>슬라이더를 움직여 1402년 지도 속 땅 크기와 <b>실제 면적 비율</b>을 나란히 비교해 보세요.</p>`,
       c:S=>ctl(range("실제 면적 비율로 바꾸기","mix",S.mix,0,100,10,S.mix+"%","1402년 지도","실제 면적"))+`<p>${S.mix<30?"지도에서는 조선과 중국이 크게 보이고 아프리카는 작아요.":S.mix<80?"실제 비율에 가까워질수록 아프리카가 급격히 커져요.":"실제 아프리카는 한반도의 약 <b>138배</b>, 중국은 약 <b>44배</b> 넓어요."}</p>`,
       scene:S=>{ const m=part("wayfind3Map","mp",-145,10,{w:210,d:158,mode:"honil",ratio:S.mix/100,hi:"all"}), names=["조선","중국","아프리카"], cols=["sun","green","acc"], B=[0,1,2].map(i=>part("bar","br"+i,75+i*98,0,{w:50,d:50,h:Math.max(8,blend(i,S.mix)*1.8),m:cols[i],grow:1})); return {B:[m,...B],L:[under(m,S.mix<50?"옛 지도 비중":"실제 면적 비중"),above(B[0],names[0],{tone:"mute"}),under(B[1],names[1],{tone:"mute"}),above(B[2],names[2],{tone:S.mix>=80?"sun":"mute"})],V:[[271,0,165]]}; }},
      {n:"그 시대 눈",k:"직접 해보기",h:"옛 지도는 그 시대의 눈을 담고 있어요",legend:EX,
       b:`<p>옛 지도를 ‘틀린 그림’으로만 보면 놓치는 게 많아요. 그 시대 사람들이 세상을 어떻게 바라봤는지 읽어 낼 수 있어요.</p>`,
       c:S=>ctl(picks("무엇을 알 수 있나요?","lens",LENS.map(l=>l[0]),S.lens))+`<p>${LENS[S.lens][1]}</p>`,
       scene:S=>{ const l=LENS[S.lens], m=part("wayfind3Map","mp",-80,10,{mode:"honil",ratio:0,hi:l[2]}), g=part("wayfind3Globe","gl",200,-10,{darkSide:1}); return {B:[m,g],L:[above(m,l[0],{tone:"sun"}),under(g,"아직 몰랐던 반대편")],W:[link(m,g)]}; }},
      {n:"남은 사본",k:"개념",h:"원본은 없지만 사본이 전해져요",legend:EX,
       b:`<p>1402년에 만든 원본은 지금까지 전해지지 않아요. 대신 뒤에 옮겨 그린 <b>사본</b>이 일본 등에 남아 있어 오늘날에도 그 모습을 볼 수 있어요.</p><p>사본 덕분에 15세기 초 동아시아의 세계 지리 지식을 생생하게 연구할 수 있어요.</p>`,
       r:`대표적인 사본이 일본 류코쿠 대학 등에 보관되어 있어요.`,
       scene:()=>{ const o=part("doc","orig",-220,0,{w:50,d:22,h:66,st:"off"}), m=part("wayfind3Map","cp",20,10,{w:220,d:164,mode:"honil",ratio:0,hi:"all"}), t=part("tower","mu",245,-10,{w:76,d:70,h:104,icon:"eye"}); return {B:[o,m,t],L:[under(o,"1402년 원본 (소실)"),above(m,"옮겨 그린 사본"),under(t,"일본 등에 보관")],W:[{...link(o,m),tone:"cut"},link(m,t)]}; }}
    ]};
})();

/* ───────── 4. 둥근 땅을 평평하게 ───────── */
const FLATMAP=(()=>{
  const D2R=Math.PI/180, R_KM=6371, CIRC=40075;
  const KEEPS=[
    ["방향·모양 맞추기","항해에 좋지만 극지방 넓이가 크게 부풀어 올라요.","cyl",[1,0,0]],
    ["넓이 맞추기","땅 넓이 비교는 정확하지만 대륙 모양이 기울어져요.","equal",[0,1,0]],
    ["중심에서의 거리","가운데 점에서 뻗은 거리는 맞지만 바깥쪽이 크게 늘어나요.","plane",[0,0,1]]
  ];
  const PROJS=[
    ["원통 (적도 감기)","적도 둘레에 종이를 감아요. 적도는 정확하지만 위도가 높을수록 가로가 늘어나요.","cyl"],
    ["원뿔 (중위도 씌우기)","고깔처럼 씌워요. 우리나라처럼 중위도에 있는 나라 지도에 잘 맞아요.","cone"],
    ["평면 (극에 대기)","북극이나 한 지점에 평평한 종이를 대요. 극지방 지도나 중심 항로에 좋아요.","plane"]
  ];
  const USES=[
    ["바다 항해","방향이 맞아야 하니 원통 계열(메르카토르) 지도를 써요.","cyl"],
    ["나라 넓이 비교","땅 크기가 왜곡되면 안 되니 넓이 맞춤 지도를 써요.","equal"],
    ["북극 항로 보기","북극을 가운데 둔 평면(방위) 지도가 가장 정확해요.","plane"],
    ["우리나라 지도","중위도에 접하는 원뿔 투영을 쓰면 모양과 거리가 고르게 맞아요.","cone"]
  ];
  const SPANS=[[1,"1km (동네)"],[10,"10km (도시)"],[100,"100km (도)"],[1000,"1,000km (나라)"],[10000,"10,000km (대륙)"]];
  const bulgeM=km=>{ const th=km/R_KM; return R_KM*(1-Math.cos(th/2))*1000; };
  const lenErrPct=km=>{ const h=km/(2*R_KM); return (h/Math.sin(h)-1)*100; };
  const fmtBulge=m=>m<1?`${(m*100).toFixed(0)}cm`:m<1000?`약 ${num(m)}m`:`약 ${num(m/1000)}km`;
  return {id:"flatmap",title:"둥근 땅을 평평하게",sub:"둥근 지구를 평평한 종이에 옮기면 어딘가는 꼭 늘어나거나 찢어져요.",legend:SIM,key:"지도 투영 귤껍질 원통 원뿔 평면 위도 가로 늘어남 지구 곡률",
    init:()=>({step:0,peel:70,keep:0,proj:0,lat:60,use:0,span:0}),
    goals:[["귤껍질을 펴면 찢어지는 이유",0],["거리·넓이·방향의 선택",1],["원통·원뿔·평면 투영",2],["위도별 가로 늘어남 계산",3],["좁은 땅은 평평하게",5],["오늘날 지도 프로그램",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["편 정도",S.peel+"%",0],["극 쪽 빈 틈",S.peel>10?"생겨요":"없음",1]];
      if(s===1) return [["지킨 것",KEEPS[S.keep][0],1]];
      if(s===2) return [["종이 모양",PROJS[S.proj][0].split(" ")[0],1]];
      if(s===3){ const sec=1/Math.cos(S.lat*D2R), ring=Math.round(CIRC*Math.cos(S.lat*D2R)); return [["위도 둘레",num(ring)+"km",0],["가로 늘어남",sec.toFixed(2)+"배",1]]; }
      if(s===4) return [["쓰임",USES[S.use][0],0],["어울리는 투영",["원통","넓이 맞춤","평면","원뿔"][S.use],1]];
      if(s===5){ const km=SPANS[S.span][0]; return [["지도 폭",SPANS[S.span][1],0],["가운데 불룩함",fmtBulge(bulgeM(km)),1]]; }
      return [["저장","3차원 좌표",0],["화면","평면 타일",1]]; },
    steps:[
      {n:"귤껍질 펴기",k:"직접 해보기",h:"둥근 껍질을 평평하게 펴 봐요",
       b:`<p>둥근 지구는 귤껍질과 같아요. 껍질을 찢지 않고 바닥에 납작하게 펴려 하면 꼭 <b>틈이 벌어지거나 늘어나요.</b> 슬라이더로 직접 펴 보세요.</p>`,
       c:S=>ctl(range("껍질 펴는 정도","peel",S.peel,0,100,10,S.peel+"%","둥근 공","평평하게"))+`<p>${S.peel<20?"아직 둥근 공 모양이라 틈이 없어요.":S.peel<70?"평평해질수록 위아래(극지방)에 <b>빈 틈</b>이 벌어지기 시작해요.":"완전히 펴면 극지방이 크게 찢어져요. 빈 틈을 억지로 메우면 땅이 가로로 늘어나요."}</p>`,
       scene:S=>{ const p=S.peel/100, g=part("wayfind3Globe","gl",-210,-10,{peel:p}), m=part("wayfind3Map","mp",70,10,{mode:"flat",proj:"peel",open:p}); return {B:[g,m],L:[under(g,"둥근 지구"),above(m,S.peel<20?"아직 둥근 상태":`껍질 ${S.peel}% 폄`,{tone:S.peel>=70?"bad":"sun"})],W:[link(g,m)]}; }},
      {n:"셋 다 못 맞춰",k:"직접 해보기",h:"거리, 넓이, 방향을 다 못 맞춰요",legend:EX,
       b:`<p>둥근 면을 평면으로 옮기는 방법을 <b>지도 투영</b>이라고 해요. 거리·넓이·방향을 한꺼번에 다 맞출 수는 없어서 하나를 고르면 나머지가 틀어져요.</p>`,
       c:S=>ctl(picks("무엇을 꼭 지킬까요?","keep",KEEPS.map(k=>k[0]),S.keep))+`<p>${KEEPS[S.keep][1]}</p>`,
       scene:S=>{ const k=KEEPS[S.keep], m=part("wayfind3Map","mp",-145,10,{w:210,d:158,mode:"flat",proj:k[2]}), lbl=["방향","넓이","거리"], B=[0,1,2].map(i=>part("bar","kb"+i,75+i*98,0,{w:48,d:48,h:k[3][i]?115:38,m:k[3][i]?"green":"bad",grow:1})); return {B:[m,...B],L:[under(m,"투영 선택"),above(B[0],lbl[0]+(k[3][0]?" 맞음":" 틀어짐"),{tone:k[3][0]?"ok":"bad"}),under(B[1],lbl[1]+(k[3][1]?" 맞음":" 틀어짐"),{tone:k[3][1]?"ok":"bad"}),above(B[2],lbl[2]+(k[3][2]?" 맞음":" 틀어짐"),{tone:k[3][2]?"ok":"bad"})],V:[[271,0,155]]}; }},
      {n:"세 투영법",k:"직접 해보기",h:"종이를 어떻게 감느냐가 달라요",legend:EX,
       b:`<p>지구본에 종이를 <b>원통</b>으로 감거나, <b>원뿔</b>로 씌우거나, <b>평면</b>으로 대서 빛을 비춘다고 생각해 보세요. 종이가 지구에 닿는 곳이 가장 정확해요.</p>`,
       c:S=>ctl(picks("종이 감는 방식","proj",PROJS.map(p=>p[0]),S.proj))+`<p>${PROJS[S.proj][1]}</p>`,
       scene:S=>{ const pr=PROJS[S.proj], g=part("wayfind3Globe","gl",-210,-10,{wrap:pr[2]}), m=part("wayfind3Map","mp",70,10,{mode:"flat",proj:pr[2]}); return {B:[g,m],L:[under(g,"종이 감싸기"),above(m,pr[0].split(" ")[0]+" 투영",{tone:"sun"})],W:[link(g,m)]}; }},
      {n:"가로 늘어남",k:"직접 해보기",h:"위도가 높을수록 가로가 늘어나요",
       b:`<p>지구의 위도 둘레는 극으로 갈수록 짧아져요. 원통 지도는 이를 모두 <b>적도 폭</b>으로 늘려 그려요.</p>`,
       c:S=>{ const rad=S.lat*D2R, sec=1/Math.cos(rad), ring=Math.round(CIRC*Math.cos(rad)); return ctl(range("위도 고르기","lat",S.lat,0,80,5,S.lat+"°","적도 0°","북위 80°"))+`<p>실제 둘레 약 <b>${num(ring)}km</b>를 적도에 맞추면 가로가 <b>${sec.toFixed(2)}배</b> 늘어나요.</p>`; },
       r:`가로 배수는 1 ÷ cos(위도)예요. 북위 60°는 2배, 80°는 약 5.8배예요.`,
       scene:S=>{ const sec=1/Math.cos(S.lat*D2R), g=part("wayfind3Globe","gl",-225,-10,{latBand:S.lat}), m=part("wayfind3Map","mp",25,10,{w:210,d:158,mode:"flat",proj:"cyl",latDeg:S.lat}), b=part("bar","st",240,-10,{w:58,d:54,h:12+sec*24,m:sec>=2?"bad":"sun",grow:1}); return {B:[g,m,b],L:[under(g,`위도 ${S.lat}° 둘레`),under(m,"녹색 = 실제 폭"),above(b,`${sec.toFixed(2)}배`,{tone:sec>=2?"bad":"sun"})],W:[link(g,m)],V:[[240,-10,175]]}; }},
      {n:"지도 쓰임",k:"직접 해보기",h:"내가 쓰는 지도는 무엇을 맞췄나요?",legend:EX,
       b:`<p>세상에 ‘하나뿐인 완벽한 평면 지도’는 없어요. 내가 하려는 일에 맞춰 어떤 왜곡을 참을지 골라야 해요.</p>`,
       c:S=>ctl(picks("어떤 일이 필요한가요?","use",USES.map(u=>u[0]),S.use))+`<p>${USES[S.use][1]}</p>`,
       scene:S=>{ const u=USES[S.use], wKind=u[2]==="equal"?"cyl":u[2], g=part("wayfind3Globe","gl",-210,-10,{wrap:wKind}), m=part("wayfind3Map","mp",70,10,{mode:"flat",proj:u[2]}); return {B:[g,m],L:[under(g,"지구에서 옮기기"),above(m,u[0],{tone:"sun"})],W:[link(g,m)]}; }},
      {n:"좁은 지역",k:"직접 해보기",h:"동네 지도는 평평해도 괜찮아요",legend:"지구 반지름을 약 6,371km로 두고 계산했어요.",
       b:`<p>지구는 아주 커서 좁은 땅만 떼어 내면 휘어짐이 거의 느껴지지 않아요. 지도에 담는 폭을 넓혀 가며 휘어짐을 계산해 보세요.</p>`,
       c:S=>{ const km=SPANS[S.span][0], bm=bulgeM(km), ep=lenErrPct(km); return ctl(range("지도에 담는 폭","span",S.span,0,4,1,SPANS[S.span][1],"1km","10,000km"))+`<p>가운데가 <b>${fmtBulge(bm)}</b> 불룩해요. ${S.span<=1?"길이 차이는 0.001%도 안 돼서 평평한 종이에 그대로 그려도 괜찮아요.":S.span===2?"길이 차이가 약 0.001%로 아직은 아주 작아요.":`평면과 실제 거리 차이가 약 <b>${ep<1?ep.toFixed(2):ep.toFixed(1)}%</b>나 돼서 둥근 땅을 꼭 고려해야 해요.`}</p>`; },
       scene:S=>{ const km=SPANS[S.span][0], ep=lenErrPct(km), g=part("wayfind3Globe","gl",-210,-10,{latBand:Math.max(5,80-S.span*18)}), m=part("wayfind3Map","mp",40,10,{w:200,d:150,mode:"flat",proj:S.span>=3?"peel":"cyl",open:S.span>=3?.7:0,latDeg:S.span<3?37:undefined}), b=part("bar","cv",245,-10,{w:58,d:54,h:10+Math.min(140,Math.log10(bulgeM(km)+1)*22),m:S.span>=3?"bad":"green",grow:1}); return {B:[g,m,b],L:[under(g,"지구 휘어짐"),under(m,S.span<=1?"평평하게 봐도 OK":"휘어짐 커짐"),above(b,fmtBulge(bulgeM(km)),{tone:S.span>=3?"bad":"ok"})],V:[[245,-10,165]]}; }},
      {n:"오늘의 지도",k:"개념",h:"컴퓨터는 지구와 평면을 오가요",legend:EX,
       b:`<p>스마트폰 지도 앱은 둥근 지구 좌표를 저장해 두고, 확대하면 평평한 동네 지도로, 축소하면 둥근 지구본으로 바꿔 보여 줘요.</p><p>오늘날 지도 프로그램과 위성 지도가 데이터를 다루는 법은 ‘지구와 우주’ 앱에서 이어서 볼 수 있어요.</p>`,
       r:`웹 지도들은 화면을 네모 조각으로 잘라 빠르게 불러오려고 메르카토르 계열 투영을 자주 써요.`,
       scene:()=>{ const g=part("wayfind3Globe","gl",-220,-10,{lat:37,lon:22}), lp=part("laptop","lp",15,0,{ui:"web"}), m=part("wayfind3Map","mp",230,10,{w:170,d:130,mode:"flat",proj:"cyl",latDeg:37}); return {B:[g,lp,m],L:[under(g,"3차원 좌표"),above(lp,"지도 프로그램"),under(m,"화면용 평면 타일")],W:[{...link(g,lp),flow:go2(1.6,"acc",2)},{...link(lp,m),flow:go2(1.6,"sun",2)}]}; }}
    ]};
})();

/* ───────── 5. 메르카토르 지도의 늘어남 ───────── */
const MERCATOR=(()=>{
  const D2R=Math.PI/180, GREEN_AREA=216, AFR_AREA=3037;
  const sec=deg=>1/Math.cos(Math.min(88,deg)*D2R);
  const TASKS=[
    ["나침반 항로 긋기",1,"방위선이 곧은 직선이라 자로 긋고 한 각도로 항해할 수 있어요."],
    ["나라 넓이 비교하기",0,"위도가 높을수록 넓이가 몇 배씩 부풀어 큰 착각을 일으켜요."],
    ["작은 섬 모양 보기",1,"좁은 곳의 각도와 모양이 잘 지켜져 항구·섬 윤곽을 읽기 좋아요."],
    ["세계 면적 분포 칠하기",0,"북쪽 대륙이 실제보다 훨씬 넓게 칠해져 통계가 왜곡돼요."]
  ];
  const ALTS=[
    ["메르카토르 (방향 맞춤)","각도 오차 0°. 대신 북위 60°에서 넓이가 4배로 늘어나요.","merc",4.0,0],
    ["넓이 맞춤 지도","모든 땅의 넓이 비율이 1배로 정확해요. 대신 가장자리 모양이 기울어져요.","equal",1.0,32],
    ["균형 지도 (타협)","방향과 넓이를 조금씩 양보해 세계 전체가 자연스러워 보여요.","bal",1.4,15]
  ];
  const PICKS=[
    ["배로 대서양 건널 때","메르카토르 지도","항로 각도가 직선이라 나침반과 바로 맞아요.","merc"],
    ["대륙별 숲 넓이 비교할 때","넓이 맞춤 지도","적도와 북극 근처의 땅 넓이를 공정하게 견줄 수 있어요.","equal"],
    ["우리나라 도로망 볼 때","원뿔 투영 지도","중위도에 접해 모양과 거리 오차가 모두 작아요.","cone"]
  ];
  return {id:"mercator",title:"메르카토르 지도의 늘어남",sub:"1569년, 배가 나침반 방향을 바꾸지 않고 곧장 갈 수 있게 만든 지도예요.",legend:SIM,key:"메르카토르 1569년 항정선 방위선 위도 넓이 그린란드 아프리카 투영",
    init:()=>({step:0,lat:60,glat:72,plat:74,task:0,alt:0,pickM:0}),
    goals:[["항해사가 바란 직선 방위선",0],["가로세로 함께 늘어나는 비율",1],["그린란드와 아프리카 크기",2],["극지방의 한계",3],["항해와 크기 비교의 차이",4],["쓰임에 맞춰 지도 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["발표 해","1569년",0],["장점","방위선이 직선",1]];
      if(s===1){ const k=sec(S.lat); return [["길이 배수",k.toFixed(2)+"배",0],["넓이 배수",(k*k).toFixed(1)+"배",1]]; }
      if(s===2){ const k=sec(S.glat), app=Math.round(GREEN_AREA*k*k); return [["그린란드 위치","북위 "+S.glat+"°",0],["지도 속 겉보기 크기",`${num(app)}만 km²`,1]]; }
      if(s===3){ const k=sec(S.plat); return [["위도",S.plat+"°",0],["길이 / 넓이",`${k.toFixed(1)}배 / ${num(k*k)}배`,1]]; }
      if(s===4) return [["어울림",TASKS[S.task][1]?"잘 맞아요":"착각하기 쉬워요",1]];
      if(s===5) return [["지도 종류",ALTS[S.alt][0].split(" ")[0],0],["북위 60° 넓이",ALTS[S.alt][3].toFixed(1)+"배",1]];
      return [["추천 지도",PICKS[S.pickM][1],1]]; },
    steps:[
      {n:"곧은 항로",k:"개념",h:"항해사가 바란 건 곧은 방위선이에요",legend:EX,
       b:`<p><b>1569년</b>, 지리학자 <b>메르카토르</b>는 뱃사람을 위한 세계 지도를 발표했어요. 지구 위에서 나침반 방향을 일정하게 잡고 가는 길(<b>방위선</b>)이 이 지도에서는 <b>곧은 직선</b>으로 나와요.</p><p>두 항구를 자로 긋고 각도만 읽으면 그 방향으로 쭉 나아갈 수 있었어요.</p>`,
       r:`물론 실제로는 바람과 해류 때문에 중간에 방향을 조금씩 고쳐 가며 항해했어요.`,
       scene:()=>{ const g=part("wayfind3Globe","gl",-225,-10,{shipTrack:1}), m=part("wayfind3Map","mp",25,10,{w:215,d:164,mode:"flat",proj:"merc",route:1}), c=part("wayfind3Compass","cp",245,-10,{rays:16,ang:58}); return {B:[g,m,c],L:[above(g,"지구 위 곡선 항로"),under(m,"지도 위 직선 방위선",{tone:"sun"}),above(c,"한 각도로 항해")],W:[link(g,m),link(m,c)]}; }},
      {n:"세로도 늘림",k:"직접 해보기",h:"모양을 지키려고 세로도 같이 늘렸어요",
       b:`<p>가로만 늘어나면 각도가 찌그러져 방위선이 직선이 안 돼요. 메르카토르는 <b>세로도 가로와 같은 비율</b>로 늘려 각도를 지켰어요. 대신 넓이는 제곱으로 커져요.</p>`,
       c:S=>{ const k=sec(S.lat); return ctl(range("위도","lat",S.lat,0,75,5,S.lat+"°","적도 0°","북위 75°"))+`<p>북위 ${S.lat}°에서 가로·세로가 각각 <b>${k.toFixed(2)}배</b> 늘어나니, 넓이는 ${k.toFixed(2)} × ${k.toFixed(2)} = <b>${(k*k).toFixed(1)}배</b>가 돼요.</p>`; },
       scene:S=>{ const k=sec(S.lat), g=part("wayfind3Globe","gl",-235,-10,{latBand:S.lat}), m=part("wayfind3Map","mp",-20,10,{w:190,d:148,mode:"flat",proj:"merc",latDeg:S.lat}), b1=part("bar","ln",145,40,{w:48,d:46,h:10+k*24,m:"sun",grow:1}), b2=part("bar","ar",250,-40,{w:48,d:46,h:10+Math.min(155,k*k*10),m:"bad",grow:1}); return {B:[g,m,b1,b2],L:[under(g,`북위 ${S.lat}°`),under(m,"가로·세로 함께 늘림"),above(b1,`길이 ${k.toFixed(1)}배`,{tone:"sun"}),above(b2,`넓이 ${(k*k).toFixed(1)}배`,{tone:"bad"})],V:[[250,-40,175]]}; }},
      {n:"그린란드 끌기",k:"직접 해보기",h:"그린란드를 적도로 끌어 내려 봐요",legend:"실제 면적: 그린란드 약 216만 km², 아프리카 약 3,037만 km².",
       b:`<p>메르카토르 지도에서는 <b>그린란드</b>가 <b>아프리카</b>만큼 커 보여요. 그린란드를 적도로 끌어 내려 진짜 크기를 확인해 보세요.</p>`,
       c:S=>{ const k=sec(S.glat), app=Math.round(GREEN_AREA*k*k); return ctl(range("그린란드 옮기기","glat",S.glat,0,72,6,"북위 "+S.glat+"°","적도 0°","제자리 72°"))+`<p>${S.glat>=60?`북위 ${S.glat}°에서는 넓이가 <b>${(k*k).toFixed(1)}배</b> 부풀어 약 ${num(app)}만 km²처럼 보여요.`:S.glat>12?`적도로 내려올수록 거품이 빠져 진짜 크기가 드러나요.`:"적도에 놓으니 진짜 크기(약 216만 km²)예요. 아프리카는 실제 약 <b>14배</b> 더 넓어요!"}</p>`; },
       scene:S=>{ const k=sec(S.glat), app=Math.round(GREEN_AREA*k*k), m=part("wayfind3Map","mp",-115,10,{w:215,d:162,mode:"flat",proj:"merc",dragLat:S.glat}), b1=part("bar","gr",120,40,{w:52,d:50,h:10+app/3037*140,m:"sun",grow:1}), b2=part("bar","af",240,-40,{w:52,d:50,h:150,m:"green",grow:1}); return {B:[m,b1,b2],L:[above(m,"노랑 그린란드 · 초록 아프리카"),under(b1,`그린란드 ${num(app)}만`,{tone:"sun"}),above(b2,"아프리카 3,037만",{tone:"ok"})],V:[[240,-40,175]]}; }},
      {n:"극의 한계",k:"직접 해보기",h:"북극과 남극은 끝없이 늘어나요",
       b:`<p>위도가 90°에 가까워지면 늘어남 배수가 <b>끝없이 치솟아요.</b> 그래서 극지방을 잘라 내고 그려요.</p>`,
       c:S=>{ const k=sec(S.plat); return ctl(range("위도 올려 보기","plat",S.plat,60,88,2,S.plat+"°","60°","88°"))+`<p>길이 <b>${k.toFixed(1)}배</b>, 넓이 <b>${num(k*k)}배</b>예요. ${S.plat>=84?"90° 북극점은 종이 밖이라 못 그려요.":"더 올려 보면 숫자가 치솟아요."}</p>`; },
       r:`오늘날 웹 지도도 보통 남북위 약 85° 안쪽만 잘라서 보여 줘요.`,
       scene:S=>{ const k=sec(S.plat), g=part("wayfind3Globe","gl",-210,-10,{latBand:S.plat}), m=part("wayfind3Map","mp",30,10,{w:200,d:152,mode:"flat",proj:"merc",latDeg:Math.min(80,S.plat)}), b=part("bar","inf",235,-10,{w:58,d:54,h:12+Math.min(165,k*6.2),m:S.plat>=82?"bad":"sun",grow:1}); return {B:[g,m,b],L:[under(g,`북위 ${S.plat}°`),under(m,"85° 넘으면 잘라 냄"),above(b,`길이 ${k.toFixed(1)}배`,{tone:S.plat>=82?"bad":"sun"})],V:[[235,-10,190]]}; }},
      {n:"장단점",k:"직접 해보기",h:"항해에는 좋고 크기 비교에는 나빠요",legend:EX,
       b:`<p>메르카토르 지도는 잘못된 지도가 아니라 <b>항해용으로 특화된 지도</b>예요. 상황에 따라 쓸 만한지 골라 보세요.</p>`,
       c:S=>ctl(picks("어디에 쓸까요?","task",TASKS.map(t=>t[0]),S.task))+`<p><b>${TASKS[S.task][1]?"잘 맞아요!":"착각하기 쉬워요."}</b> ${TASKS[S.task][2]}</p>`,
       scene:S=>{ const ok=TASKS[S.task][1], m=part("wayfind3Map","mp",-70,10,{mode:"flat",proj:"merc",route:S.task===0?1:0,dragLat:S.task===1||S.task===3?72:undefined,latDeg:S.task===2?10:undefined}), r=S.task%2===0?part("wayfind3Compass","cp",200,-10,{rays:16,ang:58,st:"ok"}):part("bar","wr",200,0,{h:145,m:"bad",grow:1}); return {B:[m,r],L:[above(m,ok?"메르카토르에 딱 맞음":"넓이 왜곡 주의",{tone:ok?"ok":"bad"}),under(r,ok?"방향·모양 유지":"넓이 10배 이상 부풂")],W:[link(m,r)]}; }},
      {n:"번갈아 보기",k:"직접 해보기",h:"다른 지도와 번갈아 보면 달라 보여요",legend:"북위 60° 기준 어림 비교예요.",
       b:`<p>같은 지구를 다른 투영으로 그려 번갈아 보면, 우리가 익숙했던 세계 지도가 하나의 선택일 뿐이라는 걸 알 수 있어요.</p>`,
       c:S=>{ const a=ALTS[S.alt]; return ctl(picks("지도 바꿔 보기","alt",ALTS.map(x=>x[0]),S.alt))+`<p>${a[1]}</p>`; },
       r:`1569년 항해용으로 나온 메르카토르 지도가 교실 벽걸이 지도로 널리 퍼지며 크기 오해도 함께 퍼졌어요.`,
       scene:S=>{ const a=ALTS[S.alt], g=part("wayfind3Globe","gl",-215,-10,{latBand:60}), m=part("wayfind3Map","mp",55,10,{w:235,d:172,mode:"flat",proj:a[2],dragLat:a[2]==="merc"?72:undefined}); return {B:[g,m],L:[above(g,"원래 지구"),under(m,`${a[0].split(" ")[0]} · 60° 넓이 ${a[3].toFixed(1)}배`,{tone:S.alt===1?"ok":"sun"})],W:[link(g,m)]}; }},
      {n:"쓰임 정하기",k:"직접 해보기",h:"지도 이름을 보고 쓰임을 정해요",legend:EX,
       b:`<p>프톨레마이오스의 좌표, 포르톨라노의 방위선, 혼일강리도의 시선, 메르카토르의 직선 항로까지. 모든 지도는 <b>목적에 맞게</b> 고르고 줄인 그림이에요.</p>`,
       c:S=>{ const p=PICKS[S.pickM]; return ctl(picks("어떤 상황인가요?","pickM",PICKS.map(x=>x[0]),S.pickM))+`<p><b>${p[1]}</b>가 좋아요. ${p[2]}</p>`; },
       scene:S=>{ const p=PICKS[S.pickM], m=part("wayfind3Map","mp",-75,10,{mode:"flat",proj:p[3],route:p[3]==="merc"?1:0}), side=p[3]==="merc"?part("wayfind3Compass","sd",200,-10,{rays:16,ang:58}):part("wayfind3Globe","sd",200,-10,{wrap:p[3]==="cone"?"cone":"cyl"}); return {B:[m,side],L:[above(m,p[1],{tone:"ok"}),under(side,p[0])],W:[link(m,side)]}; }}
    ]};
})();
