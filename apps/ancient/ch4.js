"use strict";
/* ═════════ 4장 쇠를 녹이고 글을 찍기 ═════════ */
(()=>{
  const q=v=>v.toFixed(1);
  // 온도(500~1200℃)에 따른 달궈진 쇠 색(윗면·앞면·옆면)
  const hotPal=t=>{
    const stops=[[500,[84,88,96]],[650,[150,42,32]],[800,[217,56,30]],[950,[245,124,32]],[1100,[255,204,64]],[1200,[255,244,186]]];
    let a=stops[0], b=stops[stops.length-1];
    for(let i=0;i<stops.length-1;i++) if(t>=stops[i][0]&&t<=stops[i+1][0]){ a=stops[i]; b=stops[i+1]; break; }
    const k=b[0]===a[0]?0:(t-a[0])/(b[0]-a[0]);
    const rgb=a[1].map((v,i)=>Math.round(v+(b[1][i]-v)*k));
    const sh=f=>`rgb(${rgb.map(c=>Math.max(0,Math.min(255,Math.round(c*f)))).join(",")})`;
    return [sh(1.12),sh(1),sh(.78)];
  };
  // 주석 비율(0~30%)에 따른 청동 색
  const bronzePal=sn=>{
    const k=Math.max(0,Math.min(1,sn/30));
    const r=Math.round(206+(214-206)*k), g=Math.round(112+(210-112)*k), b=Math.round(78+(198-78)*k);
    const sh=f=>`rgb(${Math.min(255,Math.round(r*f))},${Math.min(255,Math.round(g*f))},${Math.min(255,Math.round(b*f))})`;
    return [sh(1.12),sh(.96),sh(.76)];
  };
  const CLAY=["#dfba92","#c29668","#9e754a"], FIRED=["#d99573","#b86d4c","#945134"], HANJI=["#fbf6ea","#e8dfc8","#d5cab0"], WOOD=["#c89c6a","#a67948","#845c32"], IRON=["#67707d","#4a525e","#353b45"], BRZ=["#c6a76c","#9c7e47","#755c31"];

  // 1) 화덕·거푸집·모루·담금질통·농기구
  ART.ancient4Forge=(w,d,h,o)=>{
    const k=o.kind||"hearth";
    if(k==="hearth"){
      const fl=o.flame??.6, tm=o.temp??950, pal=hotPal(tm);
      let s=cube(0,0,0,w,d,h*.56,MAT.off);
      for(let i=1;i<3;i++) s+=line([[0,d,h*.18*i],[w,d,h*.18*i]],"rgba(35,33,29,.28)",1.1)+line([[w,0,h*.18*i],[w,d,h*.18*i]],"rgba(35,33,29,.28)",1.1);
      s+=cube(w*.06,d*.06,h*.56,w*.38,d*.38,h*.42,MAT.off);
      s+=onF(w*.34,h*.08,w*.34,h*.3,d,"#231b17",'class="k"');
      s+=onF(w*.39,h*.1,w*.24,h*.22,d,pal[1],NOL);
      s+=onT(w*.2,d*.22,w*.66,d*.62,h*.56,pal[2]);
      s+=onT(w*.28,d*.3,w*.5,d*.46,h*.56,pal[0],NOL);
      if(o.pot){
        const mp=o.melt?hotPal(1050):bronzePal(o.tin??10);
        s+=cyl(w*.54,d*.56,h*.56,w*.2,h*.24,IRON);
        s+=disc(w*.54,d*.56,h*.8,w*.15,mp[0],NOL);
      } else if(fl>0){
        const fh=h*(.12+fl*.36), [cx,cy]=P(w*.54,d*.54,h*.58);
        s+=`<path class="n" d="M${q(cx-18)} ${q(cy)}Q${q(cx-12)} ${q(cy-fh*.7)} ${q(cx)} ${q(cy-fh)}Q${q(cx+14)} ${q(cy-fh*.65)} ${q(cx+18)} ${q(cy)}Z" style="fill:${pal[1]};opacity:.92"/>`;
        s+=`<path class="n" d="M${q(cx-9)} ${q(cy)}Q${q(cx-5)} ${q(cy-fh*.45)} ${q(cx)} ${q(cy-fh*.68)}Q${q(cx+6)} ${q(cy-fh*.42)} ${q(cx+9)} ${q(cy)}Z" style="fill:${pal[0]}"/>`;
      }
      return s;
    }
    if(k==="mold"){
      const body=o.fired?FIRED:CLAY, fill=o.fill??0, vent=o.vent??0, wax=o.wax??0;
      let s=cube(0,0,0,w,d,h*.86,body);
      // 쇳물 붓는 깔때기
      s+=cyl(w*.36,d*.5,h*.86,w*.12,h*.14,body);
      s+=disc(w*.36,d*.5,h,w*.08,fill>0?"#ff8f2b":"#3b2f28",NOL);
      // 단면 속빈 공간
      const cx=w*.18, cw=w*.64, cz=h*.14, ch=h*.56;
      s+=onF(cx,cz,cw,ch,d,"#2e2621",'class="k"');
      s+=onF(w*.32,cz+ch,w*.08,h*.16,d,fill>0?"#ff8f2b":"#2e2621",NOL);
      if(vent>0){
        const vx=vent===2?w*.7:w*.74, vw=vent===2?w*.08:w*.04;
        s+=onF(vx,cz+ch,vw,h*.16,d,"#a8d5f2",NOL);
        if(vent===2&&fill>0) s+=line([[vx+vw/2,d,h*.88],[vx+vw/2,d,h*1.04]],"#5aa9e6",2.4);
      }
      if(wax){
        s+=onF(cx+4,cz+4,cw-8,ch-8,d,"#f2c94c",'class="k"');
      } else if(fill>0){
        const fh=ch*Math.min(1,fill);
        s+=onF(cx+2,cz+2,cw-4,Math.max(4,fh-3),d,"#ff8a24",NOL);
        s+=onF(cx+2,cz+Math.max(2,fh-7),cw-4,5,d,"#ffd369",NOL);
      }
      if(o.air){
        const [ax,ay]=P(cx+cw*.58,d,cz+ch*.8);
        s+=`<ellipse class="k" cx="${q(ax)}" cy="${q(ay)}" rx="${q(w*.14)}" ry="${q(h*.07)}" style="fill:#cfe8fa"/>`;
      }
      return s;
    }
    if(k==="ingot"){
      const pal=o.tin!==undefined?bronzePal(o.tin):o.temp!==undefined?hotPal(o.temp):MAT[o.m||"steel"];
      const sc=o.scaleX??1, bw=w*sc;
      let s="";
      if(o.ghost) s+=cube(0,0,0,w,d,h,["rgba(238,176,74,.22)","rgba(238,176,74,.16)","rgba(238,176,74,.12)"]);
      s+=cube(0,0,0,bw,d,h,pal);
      if(o.dots){
        const cnt=o.dots===1?5:14;
        for(let i=0;i<cnt;i++){
          const [px,py]=P(bw*(.14+(i%5)*.18),d*(.2+Math.floor(i/5)*.26),h);
          s+=`<circle class="n" cx="${q(px)}" cy="${q(py)}" r="2.6" style="fill:#23211d"/>`;
        }
      }
      return s;
    }
    if(k==="anvil"){
      const tm=o.temp??850, pal=hotPal(tm), fl=o.flat??0;
      let s=cube(w*.16,d*.18,0,w*.68,d*.64,h*.22,IRON);
      s+=cube(w*.28,d*.28,h*.22,w*.44,d*.44,h*.28,IRON);
      s+=cube(w*.08,d*.18,h*.5,w*.84,d*.64,h*.2,IRON);
      // 달궈진 쇠 막대
      const bh=Math.max(6,h*(.26-fl*.19)), bw=w*(.42+fl*.54), bx=(w-bw)/2;
      s+=cube(bx,d*.34,h*.7,bw,d*.32,bh,pal);
      return s;
    }
    if(k==="quench"){
      let s=cyl(w/2,d/2,0,w*.42,h*.78,WOOD);
      const [ax,ay]=P(w/2,d/2,h*.78);
      s+=disc(w/2,d/2,h*.74,w*.36,"#5aa9e6",NOL);
      if(o.steam){
        for(let i=-1;i<=1;i++){
          const [sx,sy]=P(w/2+i*18,d/2,h*.95);
          s+=`<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="${10+Math.abs(i)*3}" style="fill:rgba(255,255,255,.78)"/>`;
        }
      }
      return s;
    }
    // tool: 0 호미, 1 낫, 2 삽, 3 청동 거울
    let s=cube(0,0,0,w,d,12,CLAY);
    const t=o.tool||0;
    if(t===0){
      s+=cube(w*.12,d*.46,12,w*.34,d*.14,10,WOOD);
      s+=pg([[w*.46,d*.5,22],[w*.62,d*.3,22],[w*.86,d*.54,22],[w*.64,d*.76,22]],IRON[0]);
      s+=pg([[w*.46,d*.5,22],[w*.64,d*.76,22],[w*.64,d*.76,14],[w*.46,d*.5,14]],IRON[1]);
    } else if(t===1){
      s+=cube(w*.1,d*.6,12,w*.4,d*.14,10,WOOD);
      s+=pg([[w*.48,d*.66,22],[w*.72,d*.22,22],[w*.88,d*.26,22],[w*.68,d*.52,22],[w*.56,d*.72,22]],IRON[0]);
      s+=line([[w*.5,d*.64,23],[w*.68,d*.3,23],[w*.82,d*.26,23]],"#ffffff",2.2);
    } else if(t===2){
      s+=cube(w*.08,d*.44,12,w*.48,d*.12,10,WOOD);
      s+=cube(w*.56,d*.24,12,w*.34,d*.52,10,IRON);
      s+=line([[w*.9,d*.24,22],[w*.9,d*.76,22]],"#ffffff",2.4);
    } else {
      const mp=bronzePal(28);
      s+=cyl(w/2,d/2,12,w*.34,12,mp);
      s+=disc(w/2,d/2,24,w*.26,"#eef2f6",NOL);
      s+=disc(w/2,d/2,24,w*.12,"#d7dde4",'class="k"');
    }
    return s;
  };
  SIZE.ancient4Forge=[120,110,120];

  // 2) 성덕대왕신종 (용뉴·음통·당좌·명동·울림)
  ART.ancient4Bell=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, sc=o.scale??1, pit=o.pit??1, tube=o.tube??1, wave=o.wave??0;
    const z0=pit===0?4:24;
    let s="";
    // 바닥 또는 명동
    if(pit===2){
      s+=disc(cx,cy,2,w*.42*sc,"#35302a");
      s+=disc(cx,cy,2,w*.3*sc,"#1e1b18",NOL);
      if(wave>0){
        const [px,py]=P(cx,cy,8);
        s+=`<ellipse class="i" cx="${q(px)}" cy="${q(py)}" rx="${q(w*.48*sc)}" ry="${q(w*.22*sc)}" style="fill:none;stroke:var(--sun);stroke-width:2.4"/>`;
      }
    } else {
      s+=disc(cx,cy,2,w*.44*sc,"rgba(120,110,95,.25)",NOL);
    }
    // 종 몸체(아래가 살짝 넓은 층층 원기둥)
    const bh=(h-z0-26)*sc, rBot=w*.38*sc, rMid=w*.34*sc, rTop=w*.26*sc;
    s+=cyl(cx,cy,z0,rBot,bh*.24,BRZ);
    s+=cyl(cx,cy,z0+bh*.24,rMid,bh*.46,BRZ);
    s+=cyl(cx,cy,z0+bh*.7,rTop,bh*.3,BRZ);
    // 당좌(연꽃 치는 자리)
    const dz=z0+bh*.34, [dx,dy]=P(cx+rMid*.52,cy+rMid*.52,dz);
    s+=`<circle class="k" cx="${q(dx)}" cy="${q(dy)}" r="${q(Math.max(6,w*.09*sc))}" style="fill:${o.spot===0?"#ffd166":"#d9bc7a"}"/>`;
    // 용뉴(고리)
    s+=cube(cx-w*.12*sc,cy-d*.05*sc,z0+bh,w*.24*sc,d*.1*sc,14*sc,BRZ);
    // 음통(소리 대롱)
    if(tube){
      s+=cyl(cx+w*.14*sc,cy-d*.08*sc,z0+bh,w*.055*sc,22*sc,BRZ);
      s+=disc(cx+w*.14*sc,cy-d*.08*sc,z0+bh+22*sc,w*.035*sc,"#2b251f",NOL);
      if(wave>0) s+=line([[cx+w*.14*sc,cy-d*.08*sc,z0+bh+24*sc],[cx+w*.14*sc,cy-d*.08*sc,z0+bh+38*sc]],"var(--acc)",2.4);
    }
    // 울림 파동
    if(wave>0){
      const [wx,wy]=P(cx,cy,z0+bh*.35);
      for(let i=1;i<=2;i++){
        s+=`<ellipse class="i" cx="${q(wx)}" cy="${q(wy)}" rx="${q(rBot*RX*(1+i*.22*wave))}" ry="${q(rBot*RY*(1+i*.22*wave))}" style="fill:none;stroke:var(--acc);stroke-width:${2.6-i*.7};opacity:${.85-i*.28}"/>`;
      }
    }
    return s;
  };
  SIZE.ancient4Bell=[124,124,156];

  // 3) 활자·조판·한지·대동여지도
  ART.ancient4Plate=(w,d,h,o)=>{
    const k=o.kind||"type";
    const tWord=(txt,x,y,z,sz,col,mir)=>{
      const [px,py]=P(x,y,z), m=mir?[-C,-.5,-C,.5]:[C,.5,-C,.5];
      return `<text class="w" transform="matrix(${m.map(v=>v.toFixed(4)).join(" ")} ${q(px)} ${q(py)})" font-size="${sz}" style="fill:${col}">${esc(txt)}</text>`;
    };
    if(k==="type"){
      const m=o.ink?IRON:BRZ;
      let s=cube(w*.12,d*.12,0,w*.76,d*.76,h,m);
      s+=onT(w*.18,d*.18,w*.64,d*.64,h,o.ink?"#24272d":BRZ[0],'class="k"');
      if(o.glyph) s+=tWord(o.glyph,w/2,d/2,h,o.fs||44,o.ink?"#f5f2ea":"#23211d",o.mir);
      return s;
    }
    if(k==="paper"){
      let s=cube(0,0,0,w,d,Math.min(10,h),HANJI);
      if(o.glyph) s+=tWord(o.glyph,w/2,d/2,Math.min(10,h),o.fs||44,"#1c1b18",o.mir);
      if(o.lines){
        for(let i=0;i<5;i++) s+=line([[w*(.16+i*.17),d*.16,10],[w*(.16+i*.17),d*.84,10]],"#3a352f",2.2);
      }
      return s;
    }
    if(k==="frame"||k==="tray"){
      const pal=o.wood?WOOD:CLAY, rows=Math.min(6,o.rows||4), cols=Math.min(6,o.cols||4);
      let s=cube(0,0,0,w,d,h*.65,pal);
      s+=onT(w*.08,d*.08,w*.84,d*.84,h*.65,o.ink?"#202226":"#4e483e",'class="k"');
      const cw=w*.78/cols, cd=d*.78/rows;
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        const x=w*.11+c*cw+1.5, y=d*.11+r*cd+1.5;
        s+=onT(x,y,cw-3,cd-3,h*.65,o.ink?"#2d3138":o.wood?"#b88958":"#a88c56",'class="k"');
      }
      if(o.chars){
        o.chars.forEach((ch,i)=>{ s+=tWord(ch,w*.24+i*w*.26,d*.52,h*.66,22,o.ink?"#f5f2ea":"#23211d",o.mir); });
      }
      return s;
    }
    if(k==="map"){
      const fl=o.fold??1;
      if(fl===0){
        let s=cube(w*.22,d*.18,0,w*.56,d*.64,h*.7,HANJI);
        s+=cube(w*.22,d*.18,h*.7,w*.56,d*.64,6,WOOD);
        s+=tWord("22첩",w*.5,d*.5,h*.7+6,16,"#fff",0);
        return s;
      }
      if(fl===1){
        let s="";
        for(let i=0;i<4;i++){
          const z=i%2?8:0;
          s+=cube(i*w*.25,d*.12,z,w*.25,d*.76,8,HANJI);
        }
        s+=line([[w*.1,d*.52,14],[w*.35,d*.36,14],[w*.62,d*.62,14],[w*.88,d*.42,14]],"#3b78b8",2.6);
        s+=line([[w*.14,d*.32,14],[w*.5,d*.5,14],[w*.85,d*.68,14]],"#b4412f",2.2);
        return s;
      }
      // 전국 이어 붙인 큰 지도
      let s=cube(0,0,0,w,d,10,HANJI);
      for(let i=1;i<5;i++) s+=line([[0,d*i/5,10],[w,d*i/5,10]],"rgba(120,105,85,.35)",1.1);
      // 한반도 윤곽 + 산줄기
      s+=pg([[w*.38,d*.1,10],[w*.62,d*.14,10],[w*.72,d*.42,10],[w*.66,d*.78,10],[w*.38,d*.84,10],[w*.28,d*.52,10]], "#e7dec4",'class="k"');
      s+=line([[w*.46,d*.16,11],[w*.58,d*.38,11],[w*.6,d*.68,11],[w*.44,d*.78,11]],"#5c4832",3.4);
      s+=line([[w*.55,d*.46,11],[w*.36,d*.52,11]],"#3b78b8",2.4);
      return s;
    }
    if(k==="road"){
      const cnt=Math.max(1,Math.min(15,o.dots||5));
      let s=cube(0,0,0,w,d,10,HANJI);
      const pts3=[];
      for(let i=0;i<=12;i++){
        const t=i/12;
        pts3.push([w*(.1+.8*t),d*(.5+.24*Math.sin(t*Math.PI*2)),10.5]);
      }
      s+=line(pts3,"#7a5436",3);
      for(let i=1;i<=cnt;i++){
        const t=i/(cnt+1), [px,py]=P(w*(.1+.8*t),d*(.5+.24*Math.sin(t*Math.PI*2)),11);
        s+=`<circle cx="${q(px)}" cy="${q(py)}" r="3.6" style="fill:#d9381e"/>`;
      }
      return s;
    }
    if(k==="ridge"){
      const rg=o.ridge??0;
      let s=cube(0,0,0,w,d,10,HANJI);
      const wMain=rg===0?7:rg===1?4.2:2;
      s+=line([[w*.12,d*.2,11],[w*.36,d*.36,11],[w*.54,d*.52,11],[w*.84,d*.76,11]],"#4e3b26",wMain);
      s+=line([[w*.36,d*.36,11],[w*.64,d*.22,11]],"#6e563a",Math.max(1.5,wMain*.6));
      s+=line([[w*.54,d*.52,11],[w*.26,d*.76,11]],"#6e563a",Math.max(1.5,wMain*.6));
      s+=line([[w*.16,d*.72,11],[w*.42,d*.68,11],[w*.78,d*.44,11]],"#3b78b8",2.6);
      return s;
    }
    if(k==="sym"){
      const sy=o.sym??0;
      let s=cube(0,0,0,w,d,10,HANJI);
      s+=line([[w*.1,d*.65,10.5],[w*.9,d*.35,10.5]],"#9e8362",2);
      const [px,py]=P(w*.5,d*.5,11);
      if(sy===0) s+=`<circle cx="${q(px)}" cy="${q(py)}" r="15" style="fill:var(--sun-l)"/><circle cx="${q(px)}" cy="${q(py)}" r="7" style="fill:var(--acc)"/>`;
      else if(sy===1) s+=`<polygon points="${q(px)},${q(py-16)} ${q(px+14)},${q(py+10)} ${q(px-14)},${q(py+10)}" style="fill:#e05a3a"/>`;
      else if(sy===2) s+=`<rect x="${q(px-13)}" y="${q(py-11)}" width="26" height="22" style="fill:var(--sun)"/><circle cx="${q(px)}" cy="${q(py)}" r="4" style="fill:#23211d"/>`;
      else s+=line([[w*.2,d*.3,11],[w*.8,d*.7,11]],"#3b78b8",5)+`<rect x="${q(px-12)}" y="${q(py-5)}" width="24" height="10" rx="4" style="fill:#845c32"/>`;
      return s;
    }
    // scale: 축척별 지도 상세도
    const sc=o.sc??1, gridN=sc===0?6:sc===1?4:2;
    let s=cube(0,0,0,w,d,10,HANJI);
    for(let i=1;i<gridN;i++){
      s+=line([[w*i/gridN,d*.08,10.5],[w*i/gridN,d*.92,10.5]],"rgba(80,70,55,.35)",1.2);
      s+=line([[w*.08,d*i/gridN,10.5],[w*.92,d*i/gridN,10.5]],"rgba(80,70,55,.35)",1.2);
    }
    s+=line([[w*.15,d*.75,11],[w*.45,d*.45,11],[w*.85,d*.25,11]],"#b4412f",sc===0?3.4:sc===1?2.4:1.6);
    if(sc===0) s+=line([[w*.2,d*.3,11],[w*.5,d*.6,11],[w*.8,d*.7,11]],"#3b78b8",2.4);
    return s;
  };
  SIZE.ancient4Plate=[120,110,44];
})();

/* ═════════ 1. 청동 붓기 (BRONZE) ═════════ */
const BRONZE=(()=>{
  // 구리-주석 합금의 녹는 온도(℃, 실제 상태도 근사)
  const MELT=[[0,1085],[5,1050],[10,1005],[15,960],[20,895],[25,820],[30,760]];
  const meltT=sn=>{
    for(let i=0;i<MELT.length-1;i++){
      const [x0,y0]=MELT[i], [x1,y1]=MELT[i+1];
      if(sn>=x0&&sn<=x1) return Math.round(y0+(y1-y0)*(sn-x0)/(x1-x0));
    }
    return 760;
  };
  // 주석 비율에 따른 상대적 단단함과 질김(설명용 모형)
  const hard=sn=>Math.round(35+sn*4.8);
  const tough=sn=>Math.max(15,Math.round(95-(sn>12?(sn-12)*4.2:sn*.6)));
  const CLAY_STEPS=[
    ["흙 바르기","밀랍 본 바깥을 고운 진흙으로 빈틈없이 감싸요."],
    ["불에 굽기","흙틀을 가마에 구워 단단하게 만들어요."],
    ["밀랍 빼기","열에 녹은 밀랍이 흘러나가면 속이 빈 거푸집이 돼요."],
    ["쇳물 붓기","빈자리에 뜨거운 청동 쇳물을 부어 식혀요."]
  ];
  const USES=[
    {n:"농기구·그릇",sn:10,desc:"주석 10% 안팎은 단단하면서도 쉽게 부러지지 않아 호미나 솥·그릇에 잘 맞아요."},
    {n:"종·방울",sn:20,desc:"주석 20%쯤이면 아주 단단해져 맑고 긴 울림이 나요. 큰 종과 방울에 썼어요."},
    {n:"청동 거울",sn:28,desc:"주석이 25~30%에 이르면 은빛으로 밝아지고 잘 닦여 거울로 쓰기 좋아요."}
  ];

  return {
    id:"bronze",title:"청동 붓기",sub:"구리에 주석을 섞어 녹이고, 흙틀에 부어 단단한 물건을 만들어요.",legend:SIM,
    key:"청동 구리 주석 합금 녹는점 밀랍 주조 거푸집 통기구 수축",
    init:()=>({step:0,tin:10,tin2:10,clay:0,vent:0,pour:1,len:50,shr:2,use:0}),
    enter:S=>{ S.pour=1; },
    acts:{},
    goals:[["구리와 주석의 합금 비율",0],["녹는 온도가 낮아지는 원리",1],["밀랍과 흙틀로 틀 만들기",3],["공기 구멍의 역할",4],["식으며 줄어드는 크기 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["구리 : 주석",`${100-S.tin}% : ${S.tin}%`,1],["단단함(예시)",`${hard(S.tin)}`,0]];
      if(s===1){ const t=meltT(S.tin2); return [["주석 비율",`${S.tin2}%`,0],["녹는 온도",`${num(t)}℃`,1],["숯불 1,000℃",t<=1000?"녹아요":"안 녹아요",1]]; }
      if(s===2) return [["밀랍 녹는점","약 63℃",0],["구리 녹는점","1,085℃",0]];
      if(s===3) return [["지금 차례",`${S.clay+1} / 4단계`,1],["상태",CLAY_STEPS[S.clay][0],0]];
      if(s===4) return [["채워진 비율",S.vent===2?"100%":S.vent===1?"85%":"65%",1],["공기 빠짐",S.vent===2?"원활함":"막힘",1]];
      if(s===5){ const m=S.len/(1-S.shr/100); return [["원하는 길이",`${S.len}cm`,0],["틀 길이",`${m.toFixed(1)}cm`,1],["줄어드는 양",`${(m-S.len).toFixed(1)}cm`,0]]; }
      const u=USES[S.use]; return [["쓰임",u.n,0],["주석 비율",`${u.sn}%`,1]];
    },
    steps:[
      {n:"주석 섞기",k:"직접 해보기",h:"구리에 주석을 섞으면 단단해져요",legend:EX,
       b:`<p>구리는 붉고 무른 쇠예요. 여기에 주석을 섞은 <b>청동</b>은 찰흙에 모래를 섞듯 속이 단단해져요.</p>`,
       c:S=>ctl(range("주석 비율","tin",S.tin,0,30,2,`${S.tin}%`,"구리 100%","주석 30%"))+`<p>구리 ${100-S.tin}% + 주석 ${S.tin}%. ${S.tin===0?"순수한 구리는 너무 물러 쉽게 휘어요.":S.tin<=16?"단단하면서도 잘 부러지지 않는 구간이에요.":S.tin<=22?"아주 단단해져 소리가 맑게 울려요.":"색이 은빛으로 옅어지고 충격에는 잘 깨져요."}</p>`,
       r:`서로 크기가 다른 금속 원자가 섞이면 층이 미끄러지기 어려워져 단단해져요.`,
       scene:S=>{
         const cu=part("ancient4Forge","cu",-250,-60,{kind:"ingot",tin:0,w:72,d:62,h:46});
         const sn=part("ancient4Forge","sn",-250,70,{kind:"ingot",tin:30,w:72,d:62,h:Math.max(14,14+S.tin*1.2)});
         const bz=part("ancient4Forge","bz",10,0,{kind:"ingot",tin:S.tin,w:104,d:80,h:58});
         const hb=part("bar","hb",210,0,{w:64,d:64,h:12+hard(S.tin)*.95,m:S.tin>22?"bad":"acc",grow:1});
         return {B:[cu,sn,bz,hb],L:[above(cu,`구리 ${100-S.tin}%`,{tone:"mute"}),under(sn,`주석 ${S.tin}%`),above(bz,"청동 합금",{tone:"sun"}),above(hb,`단단함 ${hard(S.tin)}`)],W:[link(cu,bz,{at:-130}),link(sn,bz,{at:-130})],V:[[210,0,190]]};
       }},
      {n:"녹는 온도",k:"직접 해보기",h:"섞으면 오히려 더 낮은 열에 녹아요",
       b:`<p>구리는 1,085℃나 돼야 녹지만, 232℃에 녹는 주석을 섞으면 <b>녹는 온도</b>가 쑥 내려가요.</p>`,
       c:S=>{ const t=meltT(S.tin2); return ctl(range("주석 비율","tin2",S.tin2,0,30,5,`${S.tin2}%`,"0%","30%"))+`<p>녹는 온도가 <b>${num(t)}℃</b>예요. ${t<=1000?"1,000℃ 숯불에서도 쇳물로 녹아내려 틀에 붓기 쉬워요.":"1,000℃ 숯불로는 모자라 불을 훨씬 세게 때야 해요."}</p>`; },
       r:`옛날 화덕으로 1,100℃를 넘기기는 쉽지 않았어요. 주석을 섞어 녹는 온도를 낮춘 덕분에 정교한 주조가 가능했어요.`,
       scene:S=>{
         const t=meltT(S.tin2), ok=t<=1000;
         const f=part("ancient4Forge","hf",-140,0,{kind:"hearth",pot:1,melt:ok?1:0,tin:S.tin2,temp:1000,w:136,d:124,h:130});
         const tb=part("bar","tb",150,0,{w:72,d:64,h:Math.round((t-600)*.34),m:ok?"acc":"bad",grow:1});
         const ref=part("pad","ref",150,0,{w:110,d:96,h:6,m:"sun"});
         return {B:[f,ref,{...tb,z:6}],L:[under(f,ok?"녹았어요":"아직 고체",{tone:ok?"ok":"bad"}),above(tb,`${num(t)}℃`,{tone:"sun"}),under(ref,"숯불 약 1,000℃")],V:[[150,0,190]]};
       }},
      {n:"밀랍 모양",k:"개념",h:"먼저 무른 밀랍으로 본을 떠요",
       b:`<p>단단한 돌틀에 복잡한 무늬를 파기는 어려워요. 대신 손으로 빚기 쉬운 <b>밀랍</b>으로 원하는 모양을 먼저 만들어요.</p><p>벌집에서 얻은 밀랍은 약 63℃면 녹아 흘러나와요.</p>`,
       r:`밀랍으로 본을 떠서 쇳물을 붓는 방식을 밀랍 주조라고 해요. 얇은 무늬까지 그대로 살릴 수 있어요.`,
       scene:()=>{
         const raw=part("ancient4Forge","raw",-170,0,{kind:"ingot",m:"sun",w:88,d:76,h:62});
         const md=part("ancient4Forge","md",130,0,{kind:"mold",wax:1,fired:0,fill:0,w:126,d:114,h:124});
         return {B:[raw,md],L:[under(raw,"무른 밀랍"),above(md,"모양을 빚은 본",{tone:"sun"})],W:[{...link(raw,md),arrow:1,tone:"sun"}]};
       }},
      {n:"흙틀 굽기",k:"직접 해보기",h:"흙으로 감싸 굽고 밀랍을 빼내요",
       b:`<p>밀랍 본 바깥에 흙을 발라 <b>거푸집</b>을 만들어요. 차례를 눌러 쇳물이 채워지는 과정을 살펴보세요.</p>`,
       c:S=>ctl(picks("만드는 차례","clay",CLAY_STEPS.map(x=>x[0]),S.clay))+`<p>${CLAY_STEPS[S.clay][1]}</p>`,
       r:`흙을 빚어 가마에서 단단히 굽는 원리는 ‘만들기와 공장’ 앱의 도자기에서도 만나요.`,
       scene:S=>{
         const h1=part("ancient4Forge","hf",-180,0,{kind:"hearth",flame:S.clay===1||S.clay===2?.8:.2,temp:S.clay===1?900:650,w:120,d:110,h:116});
         const md=part("ancient4Forge","md",130,0,{kind:"mold",wax:S.clay<2?1:0,fired:S.clay>=1?1:0,fill:S.clay===3?1:0,vent:2,w:132,d:118,h:128});
         return {B:[h1,md],L:[under(h1,S.clay===1?"가마에서 굽기":"불 조절"),above(md,CLAY_STEPS[S.clay][0],{tone:"sun"})],W:S.clay>=1?[{...link(h1,md),flow:go2(1.5,S.clay===3?"sun":"acc",2)}]:[]};
       }},
      {n:"공기 구멍",k:"직접 해보기",h:"공기가 빠져야 쇳물이 끝까지 차요",
       b:`<p>입구가 좁은 병에 물을 붓듯, 틀 속 공기가 빠져나갈 <b>통기구</b>가 없으면 쇳물이 끝까지 못 들어가요.</p>`,
       c:S=>ctl(picks("공기 구멍","vent",["구멍 없음","좁은 구멍","위쪽 통기구"],S.vent))+`<p>${S.vent===0?"갇힌 공기가 밀어내어 위쪽이 비어 버렸어요. 구멍이 숭숭 난 불량품이 돼요.":S.vent===1?"공기가 조금 빠졌지만 구석에 기포가 남아 85%쯤만 찼어요.":"위쪽 통기구로 공기가 쑥 빠져나가 <b>100% 빈틈없이</b> 채워졌어요."}</p>`,
       r:`큰 청동품을 부을 때는 여러 군데에 쇳물 길과 공기 구멍을 세워 두고, 식은 뒤 잘라 내어 다듬어요.`,
       scene:S=>{
         const fill=S.vent===2?1:S.vent===1?.82:.62;
         const md=part("ancient4Forge","md",-90,0,{kind:"mold",fired:1,fill,vent:S.vent,air:S.vent<2?1:0,w:140,d:124,h:136});
         const bar=part("bar","fb",190,0,{w:68,d:64,h:Math.round(fill*140),m:S.vent===2?"green":"bad",grow:1});
         return {B:[md,bar],L:[under(md,S.vent===2?"공기 빠짐":"공기 갇힘",{tone:S.vent===2?"ok":"bad"}),above(bar,`${Math.round(fill*100)}% 채움`,{tone:S.vent===2?"ok":"sun"})],V:[[190,0,170]]};
       }},
      {n:"식며 줄기",k:"직접 해보기",h:"식으면 줄어드니 틀을 크게 만들어요",
       b:`<p>청동은 식으며 길이가 보통 <b>1.5~2%</b> 줄어요.</p>`,
       c:S=>{ const mold=S.len/(1-S.shr/100), diff=mold-S.len; return ctl(range("완성 길이","len",S.len,20,100,10,`${S.len}cm`,"20cm","100cm")+pickN("줄어드는 비율","shr",[1.5,2],S.shr,"%"))+`<p>${S.len} ÷ (1 - ${S.shr/100}) = <b>${mold.toFixed(1)}cm</b>. 틀을 <b>${diff.toFixed(1)}cm</b> 크게 만들어요.</p>`; },
       r:`이걸 주조 수축률이라 해요. 큰 종 틀도 줄어드는 길이를 미리 더해 깎았어요.`,
       scene:S=>{
         const mold=S.len/(1-S.shr/100), diff=mold-S.len, sc=1-(S.shr*4)/100;
         const hot=part("ancient4Forge","hot",-150,0,{kind:"ingot",temp:1020,w:150,d:74,h:48});
         const cool=part("ancient4Forge","cool",150,0,{kind:"ingot",tin:12,ghost:1,scaleX:sc,w:150,d:74,h:48});
         return {B:[hot,cool],L:[above(hot,`틀 ${mold.toFixed(1)}cm`,{tone:"sun"}),above(cool,`완성 ${S.len}cm`,{tone:"ok"}),under(cool,`${diff.toFixed(1)}cm 줄어듦`)],W:[{...link(hot,cool),arrow:1,tone:"acc"}]};
       }},
      {n:"거울과 방울",k:"직접 해보기",h:"쓰임에 따라 주석 비율을 바꿨어요",legend:EX,
       b:`<p>옛 장인들은 물건마다 주석 양을 다르게 섞었어요. 쓰임을 골라 성질 차이를 견줘 보세요.</p>`,
       c:S=>ctl(picks("만들 물건","use",USES.map(u=>u.n),S.use))+`<p>${USES[S.use].desc}</p>`,
       r:`청동기 시대 다뉴세문경 같은 거울에는 주석을 25~30% 가까이 넣어 은빛으로 반짝이게 만들었어요.`,
       scene:S=>{
         const u=USES[S.use];
         const item=S.use===1?part("ancient4Bell","it",-145,0,{scale:.75,pit:1,tube:0,wave:.7}):part("ancient4Forge","it",-145,0,{kind:"tool",tool:S.use===0?0:3,w:126,d:114,h:60});
         const b1=part("bar","b1",85,20,{w:58,d:54,h:hard(u.sn)*.85,m:"acc",grow:1});
         const b2=part("bar","b2",220,-25,{w:58,d:54,h:tough(u.sn)*1.3,m:"sun",grow:1});
         return {B:[item,b1,b2],L:[under(item,`${u.n} (주석 ${u.sn}%)`),above(b1,"단단함"),under(b2,"잘 안 깨짐",{tone:"sun"})],V:[[220,-25,170]]};
       }}
    ]
  };
})();

/* ═════════ 2. 성덕대왕신종의 울림 (BELL) ═════════ */
const BELL=(()=>{
  // 단순화한 종 껍질 모형: 입지름 2.27m, 평균 두께 16cm일 때 약 18.9톤에 맞춤
  const bellVol=(d,t)=>2.148*(d/2.27)*(d/2.27)*(t/16);
  const bellMass=(d,t)=>bellVol(d,t)*8.8; // 청동 밀도 약 8.8 t/m^3 -> 2.27m, 16cm => 18.9톤
  const bellFreq=(d,t)=>64*(t/16)*(2.27/d)*(2.27/d);
  const SPOTS=[
    {n:"당좌 (연꽃 무늬)",desc:"가장 두툼하게 만든 연꽃 무늬 자리를 치면 깊고 맑은 기본음이 고르게 울려요."},
    {n:"종 위쪽",desc:"위쪽은 좁고 단단해 울림이 작고 높고 쇳소리 같은 잡음만 크게 나요."},
    {n:"맨 아래 끝",desc:"가장자리 끝은 충격을 바로 받아 20% 주석 청동이 금이 가기 쉬워요."}
  ];
  const PITS=[
    {n:"땅에 닿음",desc:"종 입구가 땅에 닿으면 떨림이 바로 막혀 소리가 뚝 끊겨요."},
    {n:"평평한 바닥",desc:"매달아 두면 잘 울리지만 아래로 빠진 저음이 사방으로 흩어져요."},
    {n:"움푹한 명동",desc:"종 아래 둥근 구덩이(명동)가 울림통 구실을 해 깊은 저음을 모아 퍼뜨려요."}
  ];

  return {
    id:"bell",title:"성덕대왕신종의 울림",sub:"771년 신라에서 만든 거대한 종이 길고 깊게 우는 까닭을 계산해요.",legend:SIM,
    key:"성덕대왕신종 771년 무게 밀도 진동수 맥놀이 음통 명동 당좌",
    init:()=>({step:0,diam:2.27,thick:16,d2:2.27,t2:16,f2:64.3,tube:1,pit:2,spot:0}),
    enter:()=>{},
    acts:{},
    goals:[["부피와 밀도로 종 무게 구하기",0],["크기·두께와 소리 높낮이",1],["두 소리 차가 만드는 맥놀이",2],["음통과 명동의 울림 원리",4],["치는 자리와 오래 우는 까닭",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=bellVol(S.diam,S.thick), m=bellMass(S.diam,S.thick); return [["청동 부피",`${v.toFixed(2)}m³`,0],["종 무게",`${m.toFixed(1)}톤`,1]]; }
      if(s===1){ const f=bellFreq(S.d2,S.t2); return [["기본 진동수",`${Math.round(f)}Hz`,1],["소리 느낌",f<75?"아주 낮음":f<130?"중간 낮음":"높음",0]]; }
      if(s===2){ const df=Math.abs(S.f2-64); return [["진동수 차",`${df.toFixed(1)}Hz`,1],["맥놀이 주기",df<.05?"없음":`${(1/df).toFixed(1)}초`,1]]; }
      if(s===3) return [["음통",S.tube?"열림":"막힘",1],["높은 잡음",S.tube?"줄어듦":"남음",0]];
      if(s===4) return [["바닥 모양",PITS[S.pit].n,0],["저음 울림",["막힘","보통","풍부함"][S.pit],1]];
      if(s===5) return [["치는 자리",SPOTS[S.spot].n,1],["울림",S.spot===0?"최적":S.spot===1?"약함":"위험",1]];
      return [["제작 연도","771년",0],["실측 무게","약 18.9톤",1]];
    },
    steps:[
      {n:"종의 무게",k:"직접 해보기",h:"부피에 밀도를 곱해 무게를 구해요",legend:"성덕대왕신종 치수(입지름 2.27m)에 맞춘 단순화 껍질 계산이에요.",
       b:`<p>청동 1m³는 약 <b>8.8톤</b>이에요.</p>`,
       c:S=>{ const v=bellVol(S.diam,S.thick), m=bellMass(S.diam,S.thick); return ctl(range("종 입지름","diam",S.diam,1.0,2.5,.01,`${S.diam.toFixed(2)}m`,"1.0m","2.5m")+range("평균 벽 두께","thick",S.thick,10,24,2,`${S.thick}cm`,"10cm","24cm"))+`<p>${v.toFixed(2)}m³ × 8.8 = <b>${m.toFixed(1)}톤</b>. ${Math.abs(m-18.9)<1.2?"실제 신종(약 18.9톤)과 비슷해요!":"지름이 두 배면 넓이는 네 배예요."}</p>`; },
       r:`771년 완성한 성덕대왕신종은 약 18.9톤, 높이 약 3.66m예요.`,
       scene:S=>{
         const m=bellMass(S.diam,S.thick), sc=.55+(S.diam-1)/1.5*.55;
         const b=part("ancient4Bell","bl",-120,0,{scale:sc,pit:1,tube:1,wave:.4});
         const mb=part("bar","mb",170,0,{w:74,d:68,h:Math.min(180,12+m*6.2),m:"sun",grow:1});
         return {B:[b,mb],L:[under(b,`지름 ${S.diam.toFixed(2)}m`),above(mb,`${m.toFixed(1)}톤`,{tone:"sun"})],V:[[170,0,190]]};
       }},
      {n:"소리 높낮이",k:"직접 해보기",h:"크고 얇을수록 낮은 소리가 나요",
       b:`<p>기본음은 <b>두께 ÷ 지름²</b>에 비례해요.</p>`,
       c:S=>{ const f=bellFreq(S.d2,S.t2); return ctl(range("종 입지름","d2",S.d2,1.2,2.4,.1,`${S.d2.toFixed(1)}m`,"작은 종","큰 종")+range("벽 두께","t2",S.t2,10,24,2,`${S.t2}cm`,"얇음","두꺼움"))+`<p>기본음 약 <b>${Math.round(f)}Hz</b>. ${f<80?"신종(약 64Hz) 같은 깊은 저음이에요.":"작거나 두꺼울수록 높아져요."}</p>`; },
       r:`진동수와 높낮이는 ‘음악과 소리’ 앱에서 더 볼 수 있어요.`,
       scene:S=>{
         const f=bellFreq(S.d2,S.t2), sc=.6+(S.d2-1.2)/1.2*.48;
         const cyc=Math.max(1.5,Math.min(8,f/28));
         const data=seq(24,i=>.5+.42*Math.sin(i/23*Math.PI*2*cyc));
         const b=part("ancient4Bell","bl",-140,0,{scale:sc,pit:1,tube:1,wave:.7});
         const mon=part("monitor","wf",160,0,{w:150,d:64,h:120,data});
         return {B:[b,mon],L:[under(b,`지름 ${S.d2.toFixed(1)}m`),above(mon,`약 ${Math.round(f)}Hz`,{tone:"sun"})],W:[{...link(b,mon),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"맥놀이",k:"직접 해보기",h:"비슷한 두 소리가 겹쳐 출렁여요",
       b:`<p>종의 두께가 아주 미세하게 다르면 비슷한 두 소리가 함께 나요. 둘의 차이만큼 소리가 커졌다 작아지는 게 <b>맥놀이</b>예요.</p>`,
       c:S=>{ const df=Math.abs(S.f2-64), per=df<.05?0:1/df; return ctl(range("두 번째 진동수 (첫 번째 64.0Hz)","f2",S.f2,64.0,65.5,.1,`${S.f2.toFixed(1)}Hz`,"64.0Hz","65.5Hz"))+`<p>${df<.05?"두 진동수가 똑같아 소리가 출렁이지 않고 일정하게 줄어들어요.":`차이는 <b>${df.toFixed(1)}Hz</b>예요. <b>${per.toFixed(1)}초</b>마다 한 번씩 소리가 웅웅 커졌다 작아져요.`}</p>`; },
       r:`성덕대왕신종의 맥놀이는 약 2~3초마다 한 번씩 아주 천천히 출렁여 깊은 여운을 남겨요.`,
       scene:S=>{
         const df=Math.abs(S.f2-64);
         const data=seq(28,i=>{ const t=i/27*4; return .5+.44*Math.cos(Math.PI*df*t)*Math.sin(i*1.9); });
         const b=part("ancient4Bell","bl",-150,0,{scale:.95,pit:1,tube:1,wave:df<.05?.3:1});
         const mon=part("monitor","bm",150,0,{w:160,d:66,h:126,data,st:df<.05?"ok":"busy"});
         return {B:[b,mon],L:[under(b,"64.0Hz + "+S.f2.toFixed(1)+"Hz"),above(mon,df<.05?"맥놀이 없음":`${(1/df).toFixed(1)}초마다 출렁`,{tone:"sun"})],W:[{...link(b,mon),flow:go2(1.6,"sun",2)}]};
       }},
      {n:"소리 대롱",k:"직접 해보기",h:"꼭대기 음통이 거친 소리를 걸러요",legend:EX,
       b:`<p>한국의 옛 범종 꼭대기에는 속이 빈 대롱인 <b>음통</b>이 붙어 있어요. 중국이나 일본 종에는 없는 특징이에요.</p>`,
       c:S=>ctl(picks("꼭대기 음통","tube",["막혀 있음","음통 열림"],S.tube))+`<p>${S.tube?"음통이 거친 높은 소리를 빨리 빼주고 맑은 저음을 남기는 데 도움을 줘요.":"음통이 없으면 처음 칠 때 나는 날카로운 높은 잡음이 더 오래 섞여요."}</p>`,
       r:`음통은 공기가 드나드는 통로이자 특정 높은 진동을 줄여 주는 음향 장치로 연구되고 있어요.`,
       scene:S=>{
         const b=part("ancient4Bell","bl",-150,0,{scale:.95,pit:1,tube:S.tube,wave:1});
         const vals=S.tube?[100,45,20,12]:[100,82,70,58];
         const barsB=chart(vals,{x:70,y:10,sp:46,w:34,d:50,unit:1.3,id:"sp",tone:i=>i===0?"acc":S.tube?"steel":"bad"});
         return {B:[b,...barsB],L:[under(b,S.tube?"음통 열림":"음통 막힘",{tone:S.tube?"ok":"bad"}),above(barsB[0],"깊은 저음"),above(barsB[3],"높은 잡음",{tone:S.tube?"mute":"bad"})],V:[[210,10,170]]};
       }},
      {n:"밑의 우물",k:"직접 해보기",h:"종 아래 움푹한 자리가 울림을 키워요",legend:EX,
       b:`<p>성덕대왕신종은 땅에 내려놓지 않고, 바닥을 둥글게 판 <b>명동</b> 위에 살짝 띄워 매달았어요.</p>`,
       c:S=>ctl(picks("종 아래 바닥","pit",PITS.map(p=>p.n),S.pit))+`<p>${PITS[S.pit].desc}</p>`,
       r:`명동은 기타의 울림통처럼 공기를 함께 떨어 낮은 소리가 멀리 퍼지게 도와줘요.`,
       scene:S=>{
         const b=part("ancient4Bell","bl",-90,0,{scale:1,pit:S.pit,tube:1,wave:S.pit===0?0:S.pit===1?.5:1});
         const g=part("bar","vol",190,0,{w:70,d:64,h:[22,95,155][S.pit],m:S.pit===2?"acc":S.pit===1?"sun":"bad",grow:1});
         return {B:[b,g],L:[under(b,PITS[S.pit].n),above(g,["울림 막힘","보통 울림","깊은 공명"][S.pit],{tone:S.pit===2?"ok":"sun"})],V:[[190,0,180]]};
       }},
      {n:"치는 자리",k:"직접 해보기",h:"연꽃 무늬 당좌를 쳐야 고르게 울려요",legend:EX,
       b:`<p>종을 매단 통나무(당목)로 어느 높이를 치느냐에 따라 소리와 종의 안전이 달라져요.</p>`,
       c:S=>ctl(picks("치는 위치","spot",SPOTS.map(p=>p.n),S.spot))+`<p>${SPOTS[S.spot].desc}</p>`,
       r:`당좌 부분은 쇠를 더 두껍게 만들어 수백 년 동안 무거운 나무로 쳐도 견디게 설계했어요.`,
       scene:S=>{
         const b=part("ancient4Bell","bl",110,0,{scale:1,pit:2,tube:1,spot:S.spot,wave:S.spot===0?1:.35});
         const hz=S.spot===0?66:S.spot===1?112:30;
         const log={id:"log",x:-220,y:-16,z:hz,w:170,d:32,h:28,tone:"sun",face:"당목",fs:16};
         return {B:[log,b],L:[under(log,"나무 당목"),above(b,SPOTS[S.spot].n,{tone:S.spot===0?"ok":S.spot===2?"bad":"sun"})],W:[{p:[[-46,0,hz+14],[42,0,hz+14]],tone:S.spot===0?"acc":"bad",arrow:1,over:1}],V:[[-220,0,160],[180,0,180]]};
       }},
      {n:"오래 우는 까닭",k:"개념",h:"무겁고 단단한 청동이 에너지를 오래 품어요",legend:EX,
       b:`<p>약 18.9톤의 큰 무게가 흔들림 에너지를 넉넉히 품고, 64Hz의 낮은 음은 공기 저항에 천천히 줄어들어요.</p><p>여기에 느린 맥놀이까지 더해져 소리가 꺼질 듯하다 다시 살아나요.</p>`,
       r:`조용한 밤에는 성덕대왕신종의 여운이 1분 이상 길게 이어진다고 알려져 있어요.`,
       scene:()=>{
         const b=part("ancient4Bell","bl",-165,0,{scale:1,pit:2,tube:1,wave:1});
         const bs=chart([18,52,145],{x:75,y:0,sp:76,w:50,d:56,unit:1,id:"dc",tone:i=>i===2?"acc":i===1?"sun":"steel"});
         return {B:[b,...bs],L:[above(b,"성덕대왕신종"),under(bs[0],"높은 음",{tone:"mute"}),above(bs[2],"64Hz 오래 남음",{tone:"sun"})],V:[[235,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 3. 대장간 (FORGE) ═════════ */
const FORGE=(()=>{
  const VOL=160, W0=4; // 4cm x 4cm x 10cm = 160 cm^3
  const colorName=t=>t<600?"어두운 잿빛":t<750?"검붉은빛":t<900?"밝은 빨강":t<1050?"주황빛":t<1175?"밝은 노랑":"하얀 노랑";
  const colorTip=t=>t<600?"아직 차갑고 단단해 망치로 두드려도 거의 안 펴져요.":t<750?"조금 무르지만 억지로 두드리면 금이 갈 수 있어요.":t<900?"두드려 모양을 잡기 시작하는 온도예요.":t<1050?"쇠가 가장 부드럽게 늘어나 대장장이가 가장 좋아하는 구간이에요.":t<1175?"아주 물러서 큰 덩어리를 빠르게 펴기 좋아요.":"너무 뜨거워 쇠 표면이 타거나 불꽃이 튀기 시작해요.";
  const CARBS=[
    {n:"0.1% 미만 (연철)",h:35,t:95,d:0,desc:"탄소가 거의 없어 무르고 잘 휘어요. 두드리기는 쉽지만 날이 금방 무뎌져요."},
    {n:"0.6~1.0% (강철)",h:85,t:78,d:1,desc:"탄소가 알맞게 들어 단단하면서도 충격에 잘 버텨요. 호미와 낫 날에 딱 좋아요."},
    {n:"2~4% (무쇠)",h:92,t:22,d:2,desc:"탄소가 많아 녹여 붓기는 좋지만(가마솥), 망치로 두드리면 뚝 부러져요."}
  ];
  const HEATS=[
    {n:"천천히 식힘",h:42,t:90,desc:"공기 중에서 천천히 식히면 쇠가 무르고 잘 휘어요."},
    {n:"담금질만 함",h:98,t:20,desc:"붉게 달군 강철을 물에 푹 식히면 아주 단단해지지만 유리처럼 깨지기 쉬워요."},
    {n:"담금질 + 뜨임",h:84,t:80,desc:"담금질 뒤 200~300℃로 살짝 다시 데웠다 식히면 단단함과 질김을 함께 얻어요."}
  ];
  const TOOLS=[
    {n:"호미",desc:"땅을 파고 잡초를 캘 수 있게 끝을 넓고 뾰족하게 펴고 목을 직각 가까이 구부려요."},
    {n:"낫",desc:"풀과 벼를 한 번에 베도록 얇고 길게 늘인 뒤 초승달처럼 굽혀 안쪽에 날을 세워요."},
    {n:"삽",desc:"흙을 넉넉히 뜨도록 앞부분을 넓고 평평하게 두드려 펴고 튼튼한 자루를 끼워요."}
  ];
  const wedgeMA=deg=>1/(2*Math.sin(deg*Math.PI/360));

  return {
    id:"forge",title:"대장간",sub:"불에 달구고 망치로 두드려 쇠를 튼튼한 농기구로 바꿔요.",legend:SIM,
    key:"대장간 풀무 불색 온도 부피 보존 탄소 강철 담금질 뜨임 호미 낫",
    init:()=>({step:0,air:60,temp:950,th:2.0,carb:1,ht:2,tool:0,ang:25}),
    enter:()=>{},
    acts:{},
    goals:[["풀무 바람과 화덕 온도",0],["쇠 색깔로 온도 읽기",1],["두드려도 같은 부피 계산",2],["탄소와 담금질·뜨임",4],["농기구 모양과 날 각도",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const t=Math.round(550+S.air*6.5); return [["풀무 바람",`${S.air}%`,0],["화덕 온도",`${num(t)}℃`,1]]; }
      if(s===1) return [["쇠 온도",`${num(S.temp)}℃`,1],["보이는 색",colorName(S.temp),0]];
      if(s===2){ const len=VOL/(W0*S.th); return [["두께",`${S.th.toFixed(1)}cm`,0],["늘어난 길이",`${len.toFixed(1)}cm`,1],["부피",`${VOL}cm³`,0]]; }
      if(s===3) return [["종류",CARBS[S.carb].n.split(" ")[1]||CARBS[S.carb].n,1],["단단함",`${CARBS[S.carb].h}`,0]];
      if(s===4) return [["열처리",HEATS[S.ht].n,1],["깨짐 위험",S.ht===1?"높음":"낮음",1]];
      if(s===5) return [["농기구",TOOLS[S.tool].n,1],["재료","강철",0]];
      const ma=wedgeMA(S.ang); return [["날 각도",`${S.ang}°`,0],["파고드는 힘 이득",`${ma.toFixed(1)}배`,1]];
    },
    steps:[
      {n:"풀무 밟기",k:"직접 해보기",h:"바람을 불어 넣어야 쇠가 달궈져요",legend:EX,
       b:`<p>그냥 태운 숯불은 쇠를 두드릴 만큼 뜨겁지 않아요. <b>풀무</b>로 산소를 계속 밀어 넣어야 불 온도가 올라가요.</p>`,
       c:S=>{ const t=Math.round(550+S.air*6.5); return ctl(range("풀무 바람 세기","air",S.air,0,100,10,`${S.air}%`,"멈춤","세게 밟음"))+`<p>화덕 온도가 약 <b>${num(t)}℃</b>예요. ${t<800?"아직 쇠를 펴기엔 부족해요. 풀무를 더 세게 밟아 보세요.":t<=1100?"쇠가 붉고 주황빛으로 달궈져 망치질하기 좋아요.":"아주 센 불이라 쇠가 금세 달아올라요."}</p>`; },
       r:`옛 대장간에서는 발로 밟는 디딜풀무나 손으로 미는 상자풀무로 바람을 끊임없이 보냈어요.`,
       scene:S=>{
         const t=550+S.air*6.5;
         const bel=part("pack","bel",-220,0,{w:92,d:72,h:52,m:"card",text:"풀무",fs:18});
         const hf=part("ancient4Forge","hf",10,0,{kind:"hearth",flame:S.air/100,temp:t,w:136,d:120,h:126});
         const tb=part("bar","tb",220,0,{w:64,d:60,h:Math.round((t-450)*.2),m:t<800?"steel":t<1050?"sun":"bad",grow:1});
         return {B:[bel,hf,tb],L:[under(bel,"풀무"),under(hf,"화덕"),above(tb,`${num(t)}℃`,{tone:"sun"})],W:[{...link(bel,hf),flow:S.air>0?go2(Math.max(.5,2.4-S.air/50),"acc",S.air>50?3:1):null}],V:[[220,0,180]]};
       }},
      {n:"불 색과 온도",k:"직접 해보기",h:"쇠의 색만 봐도 온도를 읽을 수 있어요",
       b:`<p>온도계가 없던 때, 대장장이는 어두운 작업실에서 <b>달궈진 쇠의 색</b>을 보고 온도를 알았어요.</p>`,
       c:S=>ctl(range("쇠 온도","temp",S.temp,500,1200,50,`${num(S.temp)}℃`,"500℃","1,200℃"))+`<p><b>${colorName(S.temp)}</b>이에요. ${colorTip(S.temp)}</p>`,
       r:`뜨거운 물체는 온도가 높을수록 붉은빛에서 주황, 노랑, 흰빛으로 바뀌어요. 별의 색으로 온도를 아는 것과 같은 원리예요.`,
       scene:S=>{
         const an=part("ancient4Forge","an",-90,0,{kind:"anvil",temp:S.temp,flat:.2,w:150,d:114,h:110});
         const tb=part("bar","tb",190,0,{w:68,d:62,h:Math.round((S.temp-400)*.2),m:S.temp>=850?"sun":"steel",grow:1});
         return {B:[an,tb],L:[under(an,colorName(S.temp),{tone:"sun"}),above(tb,`${num(S.temp)}℃`)],V:[[190,0,190]]};
       }},
      {n:"같은 부피",k:"직접 해보기",h:"두드려 늘여도 쇠의 부피는 같아요",
       b:`<p>4×4×10cm 쇠 막대(<b>160cm³</b>)를 두드려 얇게 펴 봐요.</p>`,
       c:S=>{ const len=VOL/(W0*S.th); return ctl(range("두드린 뒤 두께 (폭 4cm)","th",S.th,.5,4.0,.5,`${S.th.toFixed(1)}cm`,"0.5cm 얇게","4.0cm 원래"))+`<p>160 ÷ (4 × ${S.th.toFixed(1)}) = <b>${len.toFixed(1)}cm</b>. 두께가 반이면 길이는 두 배예요.</p>`; },
       r:`쇠 160cm³는 약 1.26kg이에요. 두드려 펴도 부피와 무게는 그대로예요.`,
       scene:S=>{
         const fl=(4-S.th)/3.5, len=VOL/(W0*S.th);
         const orig=part("ancient4Forge","orig",-205,0,{kind:"ingot",temp:550,w:72,d:62,h:62});
         const an=part("ancient4Forge","an",95,0,{kind:"anvil",temp:950,flat:fl,w:210,d:110,h:110});
         return {B:[orig,an],L:[above(orig,"원래 160cm³"),under(an,`두께 ${S.th.toFixed(1)}cm · 길이 ${len.toFixed(1)}cm`,{tone:"sun"})],W:[{...link(orig,an),arrow:1,tone:"sun"}]};
       }},
      {n:"쇠 속 탄소",k:"직접 해보기",h:"탄소가 아주 조금만 달라져도 성질이 바뀌어요",legend:EX,
       b:`<p>철에 숯의 <b>탄소</b>가 얼마나 스며드느냐에 따라 쇠는 전혀 다른 재료가 돼요. 셋을 견줘 보세요.</p>`,
       c:S=>ctl(picks("탄소 비율","carb",CARBS.map(c=>c.n),S.carb))+`<p>${CARBS[S.carb].desc}</p>`,
       r:`대장장이는 쇠를 숯불에 여러 번 달구고 두드리며 알맞은 탄소 양을 맞추고 불순물을 빼냈어요.`,
       scene:S=>{
         const c=CARBS[S.carb];
         const ing=part("ancient4Forge","ing",-155,0,{kind:"ingot",m:"steel",dots:c.d,w:116,d:86,h:62});
         const b1=part("bar","b1",75,20,{w:60,d:54,h:c.h*1.4,m:"acc",grow:1});
         const b2=part("bar","b2",215,-25,{w:60,d:54,h:c.t*1.4,m:c.t<40?"bad":"sun",grow:1});
         return {B:[ing,b1,b2],L:[under(ing,c.n),above(b1,"단단함"),under(b2,"잘 안 부러짐",{tone:c.t<40?"bad":"sun"})],V:[[215,-25,170]]};
       }},
      {n:"담금질·뜨임",k:"직접 해보기",h:"물에 식혀 단단하게, 다시 데워 질기게 해요",legend:EX,
       b:`<p>달군 강철을 식히는 속도에 따라 성질이 달라져요. <b>담금질</b>과 <b>뜨임</b>의 차이를 비교해 보세요.</p>`,
       c:S=>ctl(picks("열처리 방법","ht",HEATS.map(x=>x[0]||x.n),S.ht))+`<p>${HEATS[S.ht].desc}</p>`,
       r:`호미와 낫도 날 끝만 담금질하고 뜨임해, 땅을 파거나 풀을 벨 때 쉽게 이가 나가지 않게 했어요.`,
       scene:S=>{
         const h=HEATS[S.ht];
         const tb=part("ancient4Forge","qt",-160,0,{kind:"quench",steam:S.ht>=1?1:0,w:110,d:110,h:106});
         const b1=part("bar","h1",75,20,{w:60,d:54,h:h.h*1.4,m:"acc",grow:1});
         const b2=part("bar","h2",215,-25,{w:60,d:54,h:h.t*1.4,m:h.t<40?"bad":"green",grow:1});
         return {B:[tb,b1,b2],L:[under(tb,S.ht===0?"천천히 식힘":S.ht===1?"물에 급랭":"급랭 뒤 살짝 데움"),above(b1,"단단함"),under(b2,"질김",{tone:h.t<40?"bad":"ok"})],V:[[215,-25,170]]};
       }},
      {n:"호미와 낫",k:"직접 해보기",h:"쓰임에 따라 쇠를 늘이는 모양이 달라요",legend:EX,
       b:`<p>같은 쇠 막대라도 어디를 얇게 펴고 어떻게 굽히느냐에 따라 알맞은 <b>농기구</b>가 돼요.</p>`,
       c:S=>ctl(picks("만들 농기구","tool",TOOLS.map(t=>t.n),S.tool))+`<p>${TOOLS[S.tool].desc}</p>`,
       r:`우리나라 호미는 흙이 단단한 밭에서는 뾰족하게, 부드러운 논밭에서는 둥글고 넓게 지역마다 모양이 달랐어요.`,
       scene:S=>{
         const an=part("ancient4Forge","an",-150,0,{kind:"anvil",temp:900,flat:.6,w:126,d:100,h:96});
         const tl=part("ancient4Forge","tl",130,0,{kind:"tool",tool:S.tool,w:146,d:126,h:40});
         return {B:[an,tl],L:[under(an,"두드려 펴기"),above(tl,TOOLS[S.tool].n,{tone:"sun"})],W:[{...link(an,tl),arrow:1,tone:"sun"}]};
       }},
      {n:"날 세우기",k:"직접 해보기",h:"날 각도가 좁으면 잘 들지만 쉽게 무뎌져요",
       b:`<p>칼날은 작은 <b>빗면(쐐기)</b>이에요. 각도가 좁을수록 적은 힘으로 파고들지만 끝이 얇아져요.</p>`,
       c:S=>{ const ma=wedgeMA(S.ang); return ctl(range("날 각도","ang",S.ang,15,50,5,`${S.ang}°`,"15° 예리함","50° 두툼함"))+`<p>힘 이득은 약 <b>${ma.toFixed(1)}배</b>예요. ${S.ang<=20?"아주 잘 베이지만 돌이나 딱딱한 줄기에 닿으면 쉽게 이가 나가요.":S.ang<=35?"낫처럼 풀과 벼를 베면서도 오래 버티는 균형 잡힌 각도예요.":"파고드는 힘은 더 들지만 날이 튼튼해 흙과 자갈을 파는 농기구에 맞아요."}</p>`; },
       r:`숫돌에 물을 묻혀 가는 것은 날 끝의 각도를 고르게 맞추고 마찰열로 날이 무뎌지는 걸 막기 위해서예요.`,
       scene:S=>{
         const rad=S.ang*Math.PI/360, len=140, half=Math.round(len*Math.tan(rad));
         const wdg=prism("wdg",[[-180,20+half],[-180,20-half],[-180+len,20]],{axis:"y",y:-36,t:72,tone:"sun"});
         const cut=part("bar","cut",85,20,{w:58,d:54,h:Math.min(165,wedgeMA(S.ang)*38),m:"acc",grow:1});
         const dur=part("bar","dur",225,-25,{w:58,d:54,h:S.ang*3,m:"green",grow:1});
         return {B:[wdg,cut,dur],L:[{id:"wa",x:-110,y:40,z:0,dy:36,text:`날 각도 ${S.ang}°`,tone:"sun"},above(cut,"잘 드는 정도"),under(dur,"날 튼튼함",{tone:"ok"})],V:[[225,-25,180]]};
       }}
    ]
  };
})();

/* ═════════ 4. 금속활자 (PRINT) ═════════ */
const PRINT=(()=>{
  const CHARS=["한","글","책"];
  const WORDS=[["하","늘"],["바","다"],["기","술"]];
  const INK_STEPS=[
    ["먹 바르기","솔로 활자 윗면에 먹을 얇고 고르게 발라요."],
    ["한지 얹기","질긴 한지를 판 위에 반듯하게 올려놓아요."],
    ["문질러 찍기","부드러운 뭉치로 고르게 문질러 종이를 떼면 글자가 찍혀요."]
  ];
  // 설명용 작업 일수 모형: 목판은 책 1종류 새기기 100일 + 1부 찍기 0.2일, 활자는 한 벌 주조 300일 + 1종류 조판 15일 + 1부 찍기 0.25일
  const woodWork=(b,c)=>b*100+b*c*.2;
  const typeWork=(b,c)=>300+b*15+b*c*.25;

  return {
    id:"metal-type",title:"금속활자",sub:"글자 하나씩 쇠로 만들어 끼웠다 빼며 여러 책을 찍어요.",legend:SIM,
    key:"금속활자 직지 1377년 구텐베르크 거꾸로 조판 목판 한지",
    init:()=>({step:0,flip:1,ch:0,wi:0,ink:0,rows:12,cols:18,books:4,copies:50}),
    enter:()=>{},
    acts:{},
    goals:[["글자를 거꾸로 새기는 까닭",0],["활자 주조와 조판",2],["먹과 종이로 찍기",3],["한 쪽 활자 수 계산",4],["목판과 활자 일손 견주기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["활자 글자",S.flip?"거꾸로":"바로",0],["종이에 찍힘",S.flip?"바로 읽힘":"뒤집힘",1]];
      if(s===1) return [["활자 재료","청동·구리 합금",0],["제작법","여러 견해 있음",0]];
      if(s===2) return [["고른 낱말",WORDS[S.wi].join(""),1],["판 위 모양","좌우 반전",0]];
      if(s===3) return [["차례",`${S.ink+1} / 3단계`,1],["과정",INK_STEPS[S.ink][0],0]];
      if(s===4) return [["줄 × 글자",`${S.rows} × ${S.cols}`,0],["한 쪽 글자 수",`${num(S.rows*S.cols)}자`,1]];
      if(s===5){ const w=woodWork(S.books,S.copies), t=typeWork(S.books,S.copies); return [["목판 일손",`${num(w)}일`,0],["활자 일손",`${num(t)}일`,1]]; }
      return [["직지 간행","1377년",1],["구텐베르크","1455년경",0]];
    },
    steps:[
      {n:"거꾸로 새기기",k:"직접 해보기",h:"도장을 찍듯 글자를 좌우로 뒤집어요",legend:EX,
       b:`<p>종이에 눌러 찍으면 좌우가 바뀌어요. 활자에는 글자를 <b>거꾸로</b> 새겨요.</p>`,
       c:S=>ctl(picks("새기는 방향","flip",["바로 새김","거꾸로 새김"],S.flip)+picks("글자","ch",CHARS,S.ch))+`<p>${S.flip?`‘${CHARS[S.ch]}’을 거꾸로 새겨야 종이에 <b>바르게</b> 찍혀요.`:`바로 새기면 종이에 <b>좌우가 뒤집혀</b> 나와요.`}</p>`,
       r:`도장 바닥의 글자가 모두 거꾸로 새겨진 것과 같은 원리예요.`,
       scene:S=>{
         const ch=CHARS[S.ch];
         const tp=part("ancient4Plate","tp",-150,0,{kind:"type",glyph:ch,mir:S.flip,ink:1,w:116,d:110,h:58});
         const pp=part("ancient4Plate","pp",150,0,{kind:"paper",glyph:ch,mir:S.flip?0:1,w:126,d:116,h:10});
         return {B:[tp,pp],L:[above(tp,S.flip?"거꾸로 새긴 활자":"바로 새긴 활자",{tone:"sun"}),above(pp,S.flip?"종이에 바로 찍힘":"종이에 뒤집힘",{tone:S.flip?"ok":"bad"})],W:[{...link(tp,pp),arrow:1,tone:S.flip?"acc":"bad"}]};
       }},
      {n:"활자 붓기",k:"개념",h:"글자 틀에 녹인 쇠를 부어 활자를 얻어요",
       b:`<p>나무 활자는 쓰다 보면 닳고 휘어요. 청동 쇳물을 틀에 부어 만든 <b>금속활자</b>는 오래 쓰고 다시 쓸 수 있어요.</p><p>옛 활자를 정확히 어떤 틀로 부었는지는 모래틀·밀랍틀 등 학자마다 아직 의견이 나뉘어요.</p>`,
       r:`한 번 만든 활자는 책 한 권을 찍고 나면 판에서 빼내어 다른 책을 찍을 때 다시 끼워 썼어요.`,
       scene:()=>{
         const md=part("ancient4Forge","md",-160,0,{kind:"mold",fired:1,fill:1,vent:2,w:124,d:110,h:120});
         const tr=part("ancient4Plate","tr",150,0,{kind:"tray",rows:4,cols:4,w:136,d:120,h:44});
         return {B:[md,tr],L:[under(md,"글자 틀에 쇳물 붓기"),above(tr,"완성된 금속활자",{tone:"sun"})],W:[{...link(md,tr),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"글자 심기",k:"직접 해보기",h:"글자 상자에서 꺼내 판에 차례로 끼워요",legend:EX,
       b:`<p>필요한 글자를 찾아 판에 줄 맞춰 끼우는 일을 <b>조판</b>이라고 해요. 낱말을 골라 판에 심어 보세요.</p>`,
       c:S=>ctl(picks("판에 심을 낱말","wi",WORDS.map(w=>w.join("")),S.wi))+`<p>상자에서 ‘${WORDS[S.wi][0]}’, ‘${WORDS[S.wi][1]}’ 활자를 찾아 <b>거꾸로</b> 줄 세웠어요. 흔들리지 않게 밀랍이나 대나무 쐐기로 꽉 채워 고정해요.</p>`,
       r:`조선 시대에는 활자 바닥이 평평하게 맞도록 밀랍을 녹여 굳히거나, 쐐기를 끼워 고정하는 방법으로 발전했어요.`,
       scene:S=>{
         const tr=part("ancient4Plate","tr",-160,0,{kind:"tray",rows:4,cols:4,w:124,d:112,h:40});
         const fr=part("ancient4Plate","fr",140,0,{kind:"frame",rows:2,cols:3,chars:WORDS[S.wi],mir:1,w:146,d:120,h:44});
         return {B:[tr,fr],L:[under(tr,"활자 상자"),above(fr,"조판된 판 (거꾸로)",{tone:"sun"})],W:[{...link(tr,fr),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"먹과 종이",k:"직접 해보기",h:"먹을 고르게 바르고 종이를 얹어 문질러요",legend:EX,
       b:`<p>활자 판을 다 짜면 먹을 바르고 종이를 얹어 찍어요. 차례를 눌러 인쇄 과정을 확인해 보세요.</p>`,
       c:S=>ctl(picks("찍는 차례","ink",INK_STEPS.map(x=>x[0]),S.ink))+`<p>${INK_STEPS[S.ink][1]}</p>`,
       r:`질기고 먹을 잘 머금는 종이를 만드는 과정은 ‘만들기와 공장’ 앱의 종이 만들기에서 볼 수 있어요.`,
       scene:S=>{
         const fr=part("ancient4Plate","fr",-130,0,{kind:"frame",rows:3,cols:4,ink:1,w:136,d:118,h:44});
         const pp=part("ancient4Plate","pp",S.ink===1?-130:150,0,{kind:"paper",lines:S.ink===2?1:0,w:136,d:118,h:10});
         const B=S.ink===1?[fr,{...pp,z:48}]:[fr,pp];
         return {B,L:[under(fr,"먹 바른 활자판"),above(pp,INK_STEPS[S.ink][0],{tone:"sun"})],W:S.ink!==1?[{...link(fr,pp),arrow:1,tone:"acc"}]:[]};
       }},
      {n:"한 쪽 글자 수",k:"직접 해보기",h:"줄 수와 글자 수로 활자 수를 구해요",
       b:`<p><b>줄 수 × 한 줄 글자 수</b>로 한 쪽 활자 수를 구해요.</p>`,
       c:S=>{ const tot=S.rows*S.cols; return ctl(range("줄 수","rows",S.rows,8,16,2,`${S.rows}줄`,"8줄","16줄")+range("한 줄 글자 수","cols",S.cols,12,24,2,`${S.cols}자`,"12자","24자"))+`<p>${S.rows} × ${S.cols} = <b>${num(tot)}자</b>. 한 벌은 수만 자 이상 준비했어요.</p>`; },
       r:`1377년 직지는 보통 11줄, 한 줄 18~20자예요.`,
       scene:S=>{
         const tot=S.rows*S.cols;
         const fr=part("ancient4Plate","fr",-120,0,{kind:"frame",rows:Math.min(6,Math.round(S.rows/2)),cols:Math.min(6,Math.round(S.cols/3)),ink:1,w:146,d:126,h:40});
         const tb=part("bar","tb",180,0,{w:72,d:64,h:Math.round(tot*.42),m:"acc",grow:1});
         return {B:[fr,tb],L:[under(fr,`${S.rows}줄 × ${S.cols}자`),above(tb,`한 쪽 ${num(tot)}자`,{tone:"sun"})],V:[[180,0,185]]};
       }},
      {n:"목판 대 활자",k:"직접 해보기",h:"여러 책을 찍을 때 활자가 유리해요",legend:EX,
       b:`<p><b>목판</b>은 책마다 파고, <b>활자</b>는 돌려써요.</p>`,
       c:S=>{ const w=woodWork(S.books,S.copies), t=typeWork(S.books,S.copies); return ctl(range("책 종류","books",S.books,1,10,1,`${S.books}종류`,"1종류","10종류")+range("종류당 부수","copies",S.copies,20,200,20,`${S.copies}부`,"20부","200부"))+`<p>목판 <b>${num(w)}일</b>, 활자 <b>${num(t)}일</b>. ${t<w?"활자가 일손을 아껴요.":"책이 적으면 목판이 빨라요."}</p>`; },
       r:`같은 책 다량은 목판, 여러 책 소량은 활자가 유리해요.`,
       scene:S=>{
         const w=woodWork(S.books,S.copies), t=typeWork(S.books,S.copies), mx=Math.max(w,t,1);
         const b1=part("bar","bw",-110,0,{w:84,d:74,h:Math.max(16,Math.round(w/mx*155)),m:w<=t?"green":"navy",grow:1});
         const b2=part("bar","bt",120,0,{w:84,d:74,h:Math.max(16,Math.round(t/mx*155)),m:t<w?"acc":"navy",grow:1});
         return {B:[b1,b2],L:[above(b1,`목판 ${num(w)}일`,{tone:w<=t?"ok":"mute"}),above(b2,`활자 ${num(t)}일`,{tone:t<w?"sun":"mute"})],V:[[120,0,185]]};
       }},
      {n:"직지와 구텐베르크",k:"개념",h:"1377년 직지는 가장 오래된 금속활자본이에요",
       b:`<p>고려 청주 흥덕사에서 <b>1377년</b>에 찍은 <b>직지</b>는 지금 남아 있는 세계에서 가장 오래된 금속활자 책이에요.</p><p>유럽 구텐베르크의 42행 성서(1455년경)보다 약 78년 앞섰어요.</p>`,
       r:`알파벳은 글자가 수십 개뿐이라 활자 수가 적게 들었고, 한자는 글자가 수천 자 넘어 훨씬 많은 활자를 관리해야 했어요.`,
       scene:()=>{
         const jk=part("ancient4Plate","jk",-160,0,{kind:"paper",glyph:"직",w:124,d:116,h:12});
         const gt=part("ancient4Plate","gt",150,0,{kind:"paper",glyph:"A",w:124,d:116,h:12});
         return {B:[jk,gt],L:[above(jk,"직지 (1377년)",{tone:"sun"}),under(jk,"고려 청주 흥덕사"),above(gt,"구텐베르크 (1455년경)"),under(gt,"약 78년 뒤")],W:[{...link(jk,gt),arrow:1,tone:"acc"}]};
       }}
    ]
  };
})();

/* ═════════ 5. 대동여지도 (MAPMAKE) ═════════ */
const MAPMAKE=(()=>{
  const SCALES=[
    {n:"1:5만",val:50000,desc:"1cm가 0.5km로 아주 자세하지만 종이가 많이 들어요."},
    {n:"1:16만",val:160000,desc:"대동여지도 비율! 1cm가 약 1.6km로 전국을 22첩에 담았어요."},
    {n:"1:50만",val:500000,desc:"1cm가 5km로 넓게 보이지만 작은 길은 생략돼요."}
  ];
  const RIDGES=[
    {n:"큰 산줄기",desc:"백두대간처럼 높고 험한 주축은 굵고 진하게 그려 물줄기가 갈리는 경계를 한눈에 보여 줘요."},
    {n:"중간 갈래",desc:"큰 줄기에서 뻗은 산맥은 중간 굵기로 이어져 고을과 고을 사이 고개를 찾기 쉬워요."},
    {n:"낮은 언덕",desc:"강가나 평야의 낮은 산은 가늘게 그려 길과 마을이 잘 보이게 했어요."}
  ];
  const SYMS=[
    {n:"성곽 (읍치)",desc:"고을 관청이 있는 중심지는 둥근 성 모양으로 표시해 행정 중심을 바로 찾게 했어요."},
    {n:"봉수",desc:"산 위에서 불과 연기로 소식을 전하던 봉수대는 세모꼴 기호로 통신망을 보여 줘요."},
    {n:"역참",desc:"나그네와 관리가 말을 갈아타고 쉬던 역참을 따로 표시해 여행 계획을 세우기 좋았어요."},
    {n:"나루터",desc:"강을 배로 건너는 나루터를 길과 이어 그려, 물길과 육로가 만나는 곳을 알 수 있어요."}
  ];
  const CMPS=[
    {n:"해안선·강줄기",desc:"지금 위성 지도와 겹쳐 보면 한반도 윤곽과 큰 강줄기가 놀랄 만큼 비슷해요."},
    {n:"산과 길",desc:"걷는 사람에 맞춰 산줄기와 10리 점을 강조해, 당시 여행 안내서로 실용성이 뛰어났어요."},
    {n:"정확도 한계",desc:"멀리 떨어진 섬의 크기·위치나 정밀한 위도·경도 격자는 오늘날 위성 측량과 차이가 있어요."}
  ];

  return {
    id:"daedongyeojido",title:"대동여지도",sub:"김정호가 1861년에 펴낸 대동여지도 속 축척과 기호를 계산해요.",legend:SIM,
    key:"대동여지도 김정호 1861년 22첩 10리 방점 축척 산줄기 지도표 목판",
    init:()=>({step:0,open:1,dots:5,sc:1,cm:5,ridge:0,sym:0,cmp:0}),
    enter:()=>{},
    acts:{},
    goals:[["접어서 들고 다니는 22첩",0],["10리 점으로 거리 계산하기",1],["축척으로 실제 거리 구하기",2],["산줄기 굵기와 기호 표 읽기",4],["목판 인쇄와 지금 지도 견주기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["제작","김정호 · 1861년",0],["구성",["접은 1첩","펼친 1첩","전국 22첩"][S.open],1]];
      if(s===1) return [["찍힌 점",`${S.dots}칸 (${S.dots*10}리)`,1],["어림 거리",`약 ${S.dots*4}km`,1],["걷는 시간",`약 ${S.dots}시간`,0]];
      if(s===2){ const km=S.cm*SCALES[S.sc].val/100000; return [["축척",SCALES[S.sc].n.split(" ")[0],0],["지도 길이",`${S.cm}cm`,0],["실제 거리",`${km.toFixed(1)}km`,1]]; }
      if(s===3) return [["산줄기",RIDGES[S.ridge].n,1],["표현","굵기 차이",0]];
      if(s===4) return [["고른 기호",SYMS[S.sym].n,1],["지도표","22가지 약속",0]];
      if(s===5) return [["인쇄 방식","목판 인쇄",1],["장점","같은 지도 다량 제작",0]];
      return [["비교 항목",CMPS[S.cmp].n,1],["측량","실측 + 기존 지도 종합",0]];
    },
    steps:[
      {n:"접는 22첩",k:"직접 해보기",h:"전국을 22장 책으로 나눠 접었어요",legend:EX,
       b:`<p>김정호가 <b>1861년</b>에 펴낸 대동여지도는 전국을 남북 <b>22첩</b>으로 나눠 병풍처럼 접어 들고 다녔어요.</p>`,
       c:S=>ctl(picks("지도 펼치기","open",["접어서 휴대","한 첩 펼치기","전국 이어 붙이기"],S.open))+`<p>${S.open===0?"접으면 책 한 권 크기라 여행할 때 주머니나 보따리에 챙겨 다닐 수 있어요.":S.open===1?"필요한 지방의 첩만 병풍처럼 펼쳐 길을 확인했어요.":"22첩을 모두 이어 붙이면 세로 약 6.7m, 가로 약 3.8m의 거대한 전국 지도가 돼요."}</p>`,
       r:`한 장짜리 큰 지도는 찢어지고 휴대하기 어려워, 필요한 곳만 꺼내 보는 분첩절첩식을 고안했어요.`,
       scene:S=>{
         const mp=part("ancient4Plate","mp",0,0,{kind:"map",fold:S.open,w:S.open===0?120:S.open===1?220:200,d:S.open===2?200:120,h:S.open===0?48:14});
         return {B:[mp],L:[above(mp,["책처럼 접음","한 첩 펼침","22첩 전국 지도"][S.open],{tone:"sun"})]};
       }},
      {n:"10리 점",k:"직접 해보기",h:"길 위 점만 세면 걸어갈 거리가 나와요",legend:"조선 후기 10리는 대략 4km 안팎이며 지형에 따라 달라요.",
       b:`<p>길 위 <b>10리마다 점</b>(방점)을 세면 구불구불한 거리도 바로 나와요.</p>`,
       c:S=>ctl(range("10리 점 개수","dots",S.dots,1,15,1,`${S.dots}개 (${S.dots*10}리)`,"10리","150리"))+`<p>${S.dots*10}리(약 <b>${S.dots*4}km</b>). 시속 4km로 걸으면 약 <b>${S.dots}시간</b>이에요.</p>`,
       r:`직선거리 대신 실제 걷는 길을 따라 점을 찍어 이동 시간을 어림하기 좋았어요.`,
       scene:S=>{
         const rd=part("ancient4Plate","rd",-120,0,{kind:"road",dots:S.dots,w:180,d:130,h:12});
         const db=part("bar","db",180,0,{w:68,d:62,h:10+S.dots*10,m:"acc",grow:1});
         return {B:[rd,db],L:[under(rd,`10리 점 ${S.dots}개`),above(db,`약 ${S.dots*4}km`,{tone:"sun"})],V:[[180,0,185]]};
       }},
      {n:"지도 축척",k:"직접 해보기",h:"땅을 정해진 비율로 줄여 그려요",
       b:`<p>줄인 비율이 <b>축척</b>이에요. 대동여지도는 약 <b>1:16만</b>.</p>`,
       c:S=>{ const sc=SCALES[S.sc], km=S.cm*sc.val/100000; return ctl(picks("축척","sc",SCALES.map(x=>x.n),S.sc)+range("지도 위 길이","cm",S.cm,1,10,1,`${S.cm}cm`,"1cm","10cm"))+`<p>${S.cm}cm → <b>${km.toFixed(1)}km</b>. ${sc.desc}</p>`; },
       r:`10리(약 4km)가 지도 위 약 2.5cm로 그려져요.`,
       scene:S=>{
         const km=S.cm*SCALES[S.sc].val/100000;
         const mp=part("ancient4Plate","mp",-130,0,{kind:"scale",sc:S.sc,w:160,d:130,h:12});
         const kb=part("bar","kb",170,0,{w:72,d:64,h:Math.min(170,12+km*3.2),m:"sun",grow:1});
         return {B:[mp,kb],L:[under(mp,SCALES[S.sc].n.split(" ")[0]),above(kb,`실제 ${km.toFixed(1)}km`,{tone:"sun"})],V:[[170,0,185]]};
       }},
      {n:"산줄기 굵기",k:"직접 해보기",h:"산의 높고 낮음을 줄기 굵기로 나타냈어요",legend:EX,
       b:`<p>등고선이 없던 때 대동여지도는 산을 하나로 이은 <b>산줄기</b>로 그리고, 높고 큰 산일수록 선을 굵게 그렸어요.</p>`,
       c:S=>ctl(picks("산줄기 크기","ridge",RIDGES.map(r=>r.n),S.ridge))+`<p>${RIDGES[S.ridge].desc}</p>`,
       r:`산줄기를 끊지 않고 이어 그리면 어느 쪽으로 물이 흐르는지와 고개가 어디 있는지 한눈에 보여요.`,
       scene:S=>{
         const rg=part("ancient4Plate","rg",0,0,{kind:"ridge",ridge:S.ridge,w:210,d:156,h:14});
         return {B:[rg],L:[above(rg,RIDGES[S.ridge].n,{tone:"sun"}),under(rg,"파란 선은 강줄기")]};
       }},
      {n:"기호 표",k:"직접 해보기",h:"약속한 기호로 한눈에 많은 정보를 담아요",legend:EX,
       b:`<p>좁은 지도에 글자를 다 쓸 수 없어요. 대동여지도 맨 앞에는 22가지 약속을 모은 <b>지도표</b>가 실려 있어요.</p>`,
       c:S=>ctl(picks("기호 눌러 보기","sym",SYMS.map(x=>x.n),S.sym))+`<p>${SYMS[S.sym].desc}</p>`,
       r:`기호를 통일해 두면 누구나 지도표만 익혀도 전국 어느 지방의 교통과 통신 시설을 바로 읽을 수 있어요.`,
       scene:S=>{
         const sy=part("ancient4Plate","sy",0,0,{kind:"sym",sym:S.sym,w:196,d:150,h:14});
         return {B:[sy],L:[above(sy,SYMS[S.sym].n,{tone:"sun"}),under(sy,"지도표 기호")]};
       }},
      {n:"목판으로 찍기",k:"개념",h:"나무판에 새겨 여럿이 쓸 수 있게 했어요",
       b:`<p>손으로 베껴 그린 지도는 옮겨 적을 때마다 틀리기 쉬웠어요. 김정호는 지도를 <b>목판</b>에 새겨 찍어 냈어요.</p><p>같은 지도를 여러 부 찍어 나라와 백성이 나눠 쓸 수 있었어요.</p>`,
       r:`앞 레슨에서 보았듯, 내용이 바뀌지 않는 지도를 여러 부 찍을 때는 금속활자보다 목판이 훨씬 알맞았어요.`,
       scene:()=>{
         const wd=part("ancient4Plate","wd",-160,0,{kind:"frame",wood:1,rows:3,cols:4,w:136,d:120,h:34});
         const mp=part("ancient4Plate","mp",150,0,{kind:"map",fold:1,w:170,d:114,h:12});
         return {B:[wd,mp],L:[under(wd,"새긴 목판"),above(mp,"찍어 낸 대동여지도",{tone:"sun"})],W:[{...link(wd,mp),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"지금 지도와 견주기",k:"직접 해보기",h:"위성 지도와 겹쳐 보면 강점과 한계가 보여요",legend:EX,
       b:`<p>인공위성도 비행기도 없던 1861년 지도와 오늘날 지도를 나란히 놓고 닮은 점과 다른 점을 찾아봐요.</p>`,
       c:S=>ctl(picks("견줄 항목","cmp",CMPS.map(x=>x.n),S.cmp))+`<p>${CMPS[S.cmp].desc}</p>`,
       r:`오늘날 위성으로 정확한 좌표를 찾는 원리는 ‘인공위성과 GPS’ 앱에서도 이어져요.`,
       scene:S=>{
         const oldM=part("ancient4Plate","om",-160,0,{kind:"map",fold:2,w:150,d:150,h:12});
         const nowM=part("globe","gm",160,0,{w:110,d:110,h:132});
         return {B:[oldM,nowM],L:[under(oldM,"1861년 대동여지도"),under(nowM,"오늘날 위성 지도"),{id:"cp",x:0,y:-10,z:70,dy:-30,text:CMPS[S.cmp].n,tone:"sun"}],W:[{...link(oldM,nowM),tone:"acc"}]};
       }}
    ]
  };
})();
