"use strict";
/* ═════════ 3장 불로 만드는 재료 ═════════ */

{ // ───── 3장 전용 부품 (최대 3개: factory3Kiln, factory3Roll, factory3Item)
  // 온도(°C) → 빛깔 [위, 앞, 옆] (차가움 → 어두운 빨강 → 빨강 → 주황 → 노랑)
  const glow=t=>{
    if(t<400) return ["#687280","#4c5460","#363c46"];
    if(t<700) return ["#a83222","#7e1f14","#58130b"];
    if(t<950) return ["#e64f2a","#bf3418","#8d200d"];
    if(t<1200) return ["#ff9538","#e56a18","#b44a09"];
    if(t<1400) return ["#ffcb4c","#f09c24","#c2730e"];
    return ["#fff6a6","#ffe052","#e2b21c"];
  };
  const COLS={
    clay:["#c99c74","#ad7d55","#8c603c"], dry:["#d8c2a8","#bca385","#9b8265"],
    terra:["#d97a54","#bc5c38","#964324"], porc:["#ffffff","#e8edf2","#cfd7e0"],
    iron:["#9c5646","#7d3d30","#5d2a20"], baux:["#c76b49","#a64f30","#82391f"],
    lime:["#e5e2d8","#cbc6b8","#afa999"], coke:["#555861","#3a3d45","#26282e"],
    alum:["#f7f9fc","#e2e8f0","#c8d2de"], conc:["#c4c9cf","#a3aab3","#858d97"],
    sand:["#ecd199","#d4b472","#b59451"], grav:["#a8afb8","#8b929c","#6f7680"],
    slag:["#b5aa98","#968b78","#786d5c"], steel:["#dfe6ee","#b7c3d1","#93a3b6"]
  };
  const cm=c=>COLS[c]||MAT[c]||COLS.clay;

  // 1. 가마 · 용광로 · 회전 가마 · 전기로 · 알루미늄 전해조
  ART.factory3Kiln=function(w,d,h,o){
    const k=o.kind||"kiln", temp=o.temp??1000, g=glow(temp), hot=temp>=500;
    if(k==="blast"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.42;
      let s=cyl(cx,cy,0,r,h*.28,MAT.navy)+cyl(cx,cy,h*.28,r*.88,h*.48,MAT.steel)+cyl(cx,cy,h*.76,r*.58,h*.14,MAT.navy)+cyl(cx,cy,h*.9,r*.72,h*.1,MAT.steel);
      // 옆쪽 뜨거운 바람관
      s+=cube(w*.78,d*.38,h*.16,w*.2,d*.22,h*.12,hot?g:MAT.steel);
      // 앞쪽 단면 창 (층 또는 쇳물·슬래그)
      const [a,b]=P(cx,cy,0), rx=r*.52*RX, q=v=>v.toFixed(1);
      const bx=a-rx*.92, bw=rx*1.84, by0=b-h*.14, bh=h*.54;
      s+=`<rect x="${q(bx)}" y="${q(by0-bh)}" width="${q(bw)}" height="${q(bh)}" rx="5" style="fill:#1c222e"/>`;
      if(o.slag){
        s+=`<rect class="n" x="${q(bx+2)}" y="${q(by0-bh*.48)}" width="${q(bw-4)}" height="${q(bh*.46)}" rx="2" style="fill:${g[1]}"/>`;
        s+=`<rect class="n" x="${q(bx+2)}" y="${q(by0-bh*.76)}" width="${q(bw-4)}" height="${q(bh*.28)}" style="fill:${COLS.slag[0]}"/>`;
        // 배출구 2개 (위 슬래그, 아래 쇳물)
        s+=cube(0,d*.46,h*.12,w*.18,d*.14,h*.07,g)+cube(0,d*.46,h*.26,w*.18,d*.14,h*.07,COLS.slag);
      } else {
        const ly=o.layers??3;
        if(ly>=1) s+=`<rect class="n" x="${q(bx+2)}" y="${q(by0-bh*.34)}" width="${q(bw-4)}" height="${q(bh*.32)}" style="fill:${hot?g[1]:COLS.iron[1]}"/>`;
        if(ly>=2) s+=`<rect class="n" x="${q(bx+2)}" y="${q(by0-bh*.62)}" width="${q(bw-4)}" height="${q(bh*.26)}" style="fill:${COLS.coke[0]}"/>`;
        if(ly>=3) s+=`<rect class="n" x="${q(bx+2)}" y="${q(by0-bh*.86)}" width="${q(bw-4)}" height="${q(bh*.22)}" style="fill:${COLS.lime[0]}"/>`;
        if(hot&&ly>=2) s+=`<ellipse class="n" cx="${q(a)}" cy="${q(by0-bh*.14)}" rx="${q(bw*.34)}" ry="${q(bh*.1)}" style="fill:${g[0]}"/>`;
      }
      return s;
    }
    if(k==="rotary"){
      // 회전 가마: 받침대 2개 + 긴 원통(경사) + 왼쪽 굴뚝 + 오른쪽 불꽃 창
      let s=cube(w*.06,d*.22,0,w*.16,d*.56,h*.36,MAT.navy)+cube(w*.74,d*.22,0,w*.16,d*.56,h*.28,MAT.navy);
      // 왼쪽 배기 굴뚝
      s+=cube(w*.02,d*.3,h*.36,w*.16,d*.4,h*.54,MAT.steel)+cyl(w*.1,d*.5,h*.9,w*.06,h*.1,MAT.navy);
      // 긴 가마 몸체 (왼쪽이 살짝 높게)
      const x0=w*.14, x1=w*.96, y0=d*.24, y1=d*.76, zL=h*.38, zR=h*.28, th=h*.34;
      s+=pg([[x0,y0,zL+th],[x1,y0,zR+th],[x1,y1,zR+th],[x0,y1,zL+th]],MAT.steel[0]);
      s+=pg([[x0,y1,zL+th],[x1,y1,zR+th],[x1,y1,zR],[x0,y1,zL]],MAT.steel[1]);
      s+=pg([[x1,y1,zR+th],[x1,y0,zR+th],[x1,y0,zR],[x1,y1,zR]],hot?g[1]:MAT.navy[2]);
      // 회전 지지 링 2개
      for(const f of [.28,.72]){
        const xm=x0+(x1-x0)*f, zm=zL+(zR-zL)*f;
        s+=line([[xm,y0,zm+th],[xm,y1,zm+th],[xm,y1,zm]],"#24304a",4);
      }
      // 앞면 열기 창 (오른쪽 불꽃 구역이 온도색으로 빛남)
      const mx=x0+(x1-x0)*.48, mz=zL+(zR-zL)*.48;
      s+=pg([[mx,y1,mz+th*.78],[x1-w*.04,y1,zR+th*.78],[x1-w*.04,y1,zR+th*.22],[mx,y1,mz+th*.22]],hot?g[1]:"#2a3342",NOL);
      if(hot) s+=pg([[mx+w*.1,y1,mz+th*.62],[x1-w*.07,y1,zR+th*.62],[x1-w*.07,y1,zR+th*.34],[mx+w*.1,y1,mz+th*.34]],g[0],NOL);
      return s;
    }
    if(k==="eaf"){
      // 전기로: 둥근 용기 + 쇳물 + 흑연 전극 3개 + 전기 아크
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.44;
      let s=cyl(cx,cy,0,r,h*.44,MAT.navy)+disc(cx,cy,h*.44,r*.82,hot?g[1]:"#3c4554");
      if(hot) s+=disc(cx,cy,h*.44,r*.5,g[0],NOL);
      // 지지대 + 상단 팔
      s+=cube(w*.04,d*.08,0,w*.14,d*.18,h*.92,MAT.steel)+cube(w*.04,d*.12,h*.84,w*.68,d*.46,h*.12,MAT.steel);
      // 흑연 전극 3개
      for(const [ex,ey] of [[cx-r*.34,cy-r*.12],[cx+r*.06,cy+r*.24],[cx+r*.32,cy-r*.18]]){
        s+=cyl(ex,ey,h*.45,r*.11,h*.44,COLS.coke);
        if(hot) s+=line([[ex,ey,h*.47],[ex-3,ey+3,h*.44],[ex+3,ey-2,h*.42]],"#fff9c4",2.4);
      }
      return s;
    }
    if(k==="cell"){
      // 알루미늄 전해조: 넓은 욕조 + 녹은 빙정석(주황) + 바닥 액체 알루미늄(은색) + 탄소 양극 3개
      let s=cube(0,0,0,w,d,h*.48,MAT.navy);
      s+=onT(w*.08,d*.1,w*.84,d*.8,h*.48,hot?g[1]:"#465060");
      // 앞면 단면 (위 주황 전해액, 아래 은색 알루미늄)
      s+=onF(w*.08,h*.1,w*.84,h*.3,d,hot?g[1]:"#465060",'class="k"');
      s+=onF(w*.08,h*.1,w*.84,h*.1,d,MAT.steel[0],NOL);
      // 상단 전기 막대와 탄소 양극 블록 3개
      s+=cube(w*.04,d*.42,h*.48,w*.08,d*.14,h*.46,MAT.steel)+cube(w*.88,d*.42,h*.48,w*.08,d*.14,h*.46,MAT.steel);
      s+=cube(w*.04,d*.42,h*.84,w*.92,d*.14,h*.12,MAT.sun);
      for(let i=0;i<3;i++) s+=cube(w*(.17+i*.25),d*.26,h*.42,w*.16,d*.46,h*.36,COLS.coke);
      s+=ico("bolt","F",w/2,d*.56,h*.9,18,"#23211d",2.2,"#fff");
      return s;
    }
    // 기본 kiln: 벽돌/강철 가마 + 굴뚝 + 빛나는 화구
    let s=cube(0,0,0,w,d,h*.78,o.m?mat(o):COLS.terra)+cube(w*.04,d*.04,h*.78,w*.92,d*.92,h*.08,MAT.navy);
    s+=cyl(w*.28,d*.28,h*.86,w*.13,h*.14,MAT.navy);
    // 앞면 가마 문과 내부 불빛
    s+=onF(w*.18,h*.12,w*.64,h*.52,d,"#23211d",'class="k"');
    s+=onF(w*.24,h*.16,w*.52,h*.42,d,hot?g[1]:"#3d4450",NOL);
    if(hot){
      s+=onF(w*.32,h*.2,w*.36,h*.26,d,g[0],NOL);
      s+=pg([[w*.34,d,h*.2],[w*.5,d,h*.48],[w*.66,d,h*.2]],g[0],NOL);
    }
    if(o.tag) s+=word(o.tag,"T",w*.58,d*.56,h*.86,13,"#fff");
    return s;
  };
  SIZE.factory3Kiln=[110,96,120];

  // 2. 물레 · 압연기 · 캔 프레스 · 반죽/분쇄 믹서
  ART.factory3Roll=function(w,d,h,o){
    const k=o.kind||"roller";
    if(k==="wheel"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.42, ang=o.ang||0;
      let s=cube(w*.12,d*.12,0,w*.76,d*.76,h*.38,MAT.navy)+cyl(cx,cy,h*.38,r*.18,h*.12,MAT.steel)+cyl(cx,cy,h*.5,r,h*.1,MAT.steel);
      // 회전 표시 선
      for(let i=0;i<3;i++){ const a=ang+i*Math.PI*2/3; s+=line([[cx,cy,h*.6],[cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82,h*.6]],"#52627a",1.6); }
      // 물레 위 그릇
      const rw=r*.42*(o.rw??1), rh=h*.34*(o.rh??1), c=cm(o.col||"clay");
      s+=cyl(cx,cy,h*.6,rw*.72,rh*.35,c)+cyl(cx,cy,h*.6+rh*.35,rw,rh*.45,c)+cyl(cx,cy,h*.6+rh*.8,rw*(o.flare??.85),rh*.22,c);
      s+=disc(cx,cy,h*.6+rh*1.02,rw*(o.flare??.85)*.62,"#4e3522",NOL);
      return s;
    }
    if(k==="press"){
      const st=o.stage??0, drop=[.12,.3,.42,.48][st]||.12;
      let s=cube(0,0,0,w,d,h*.22,MAT.navy)+cube(w*.06,d*.1,h*.22,w*.14,d*.16,h*.68,MAT.steel)+cube(w*.8,d*.1,h*.22,w*.14,d*.16,h*.68,MAT.steel);
      // 작업물 (0 원판, 1 얕은 컵, 2 중간 컵, 3 긴 캔)
      const cx=w/2, cy=d*.55, r=[w*.28,w*.21,w*.18,w*.16][st], ch=[h*.04,h*.16,h*.28,h*.42][st];
      s+=cyl(cx,cy,h*.22,r,ch,MAT.steel);
      if(st>0) s+=disc(cx,cy,h*.22+ch,r*.76,"#7d8c9e",NOL);
      // 프레스 상판 + 유압 피스톤
      const pz=h*(.84-drop*.45);
      s+=cube(w*.04,d*.08,h*.82,w*.92,d*.84,h*.14,MAT.acc)+cyl(cx,cy,pz,w*.1,h*.82-pz,MAT.sun);
      s+=cube(w*.06,d*.74,h*.22,w*.14,d*.16,h*.68,MAT.steel)+cube(w*.8,d*.74,h*.22,w*.14,d*.16,h*.68,MAT.steel);
      return s;
    }
    if(k==="mixer"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.42, c=cm(o.col||"clay");
      let s=cube(w*.12,d*.18,0,w*.12,d*.64,h*.24,MAT.navy)+cube(w*.76,d*.18,0,w*.12,d*.64,h*.24,MAT.navy);
      s+=cyl(cx,cy,h*.18,r,h*.56,o.m?mat(o):MAT.steel)+disc(cx,cy,h*.74,r*.82,c[0]);
      if(o.wet) s+=disc(cx,cy,h*.74,r*.45,"#7cc4ff",NOL);
      s+=cyl(cx,cy,h*.74,r*.1,h*.22,MAT.navy)+cube(cx-r*.6,cy-4,h*.86,r*1.2,8,h*.08,MAT.sun);
      return s;
    }
    // 기본 roller: 압연기 (왼쪽 두꺼운 판 → 롤러 → 오른쪽 얇은 판)
    const hin=o.hin??h*.22, hout=o.hout??h*.08, sm=o.temp?glow(o.temp):MAT.steel, z0=h*.34;
    let s=cube(w*.28,d*.04,0,w*.44,d*.16,h*.94,MAT.navy);
    // 들어오는 판(왼쪽) + 나가는 판(오른쪽)
    s+=cube(0,d*.22,z0,w*.5,d*.56,hin,sm)+cube(w*.5,d*.22,z0,w*.5,d*.56,hout,sm);
    // 아래·위 롤러
    s+=cube(w*.34,d*.16,z0-h*.14,w*.32,d*.68,h*.14,MAT.steel)+cube(w*.34,d*.16,z0+hout+2,w*.32,d*.68,h*.18,MAT.steel);
    // 앞쪽 기둥 + 상단 들보
    s+=cube(w*.28,d*.8,0,w*.44,d*.16,h*.94,MAT.navy)+cube(w*.24,d*.04,h*.84,w*.52,d*.92,h*.14,MAT.acc);
    return s;
  };
  SIZE.factory3Roll=[110,86,94];

  // 3. 그릇 · 벽돌 · 도가니/유리판 · 알루미늄 캔 · 광석/클링커/콘크리트 블록
  ART.factory3Item=function(w,d,h,o){
    const k=o.kind||"pot", cx=w/2, cy=d/2;
    if(k==="pot"){
      const sc=o.sc??1, c=o.temp>=500?glow(o.temp):cm(o.col||"clay");
      if(o.slump){
        return cyl(cx,cy,0,w*.44*sc,h*.16,c)+cyl(cx,cy,h*.16,w*.38*sc,h*.14,c)+disc(cx,cy,h*.3,w*.24*sc,"#523824",NOL);
      }
      const r=w*.34*sc, hh=h*.76*sc;
      let s=cyl(cx,cy,0,r*.66,hh*.22,c)+cyl(cx,cy,hh*.22,r,hh*.48,c)+cyl(cx,cy,hh*.7,r*.78,hh*.24,c);
      s+=disc(cx,cy,hh*.94,r*.56,"#3d291a",NOL);
      if(o.glaze){
        const [a,b]=P(cx,cy,hh*.46);
        s+=`<path class="n" d="M${(a-r*.55).toFixed(1)} ${(b-hh*.22).toFixed(1)}q-3 ${(hh*.24).toFixed(1)} 4 ${(hh*.42).toFixed(1)}" style="fill:none;stroke:rgba(255,255,255,.85);stroke-width:4;stroke-linecap:round"/>`;
      }
      if(o.crack) s+=line([[cx-r*.2,cy+r*.6,hh*.82],[cx,cy+r*.72,hh*.52],[cx+r*.25,cy+r*.65,hh*.26]],"#23211d",2.4);
      if(o.drop) s+=disc(cx,cy,0,r*1.25,"rgba(90,175,245,.45)",NOL);
      return s;
    }
    if(k==="brick"){
      const c=o.temp>=500?glow(o.temp):cm(o.col||"terra"), rows=o.rows||3, bh=h*.22;
      let s="";
      for(let r=0;r<rows;r++) for(let j=0;j<2;j++) for(let i=0;i<2;i++)
        s+=cube(w*.06+i*w*.45,d*.08+j*d*.44,r*(bh+2),w*.41,d*.38,bh,c);
      return s;
    }
    if(k==="ladle"){
      if(o.pane){
        // 색 유리판 (유리 7단계용)
        const fill=o.tint||"#cfeaf7", edge=o.edge||"#7eb8d6";
        let s=cube(w*.12,d*.32,0,w*.76,d*.36,h*.12,MAT.navy);
        s+=cube(w*.18,d*.42,h*.12,w*.64,d*.16,h*.8,[fill,fill,edge]);
        s+=line([[w*.3,d*.58,h*.78],[w*.46,d*.58,h*.34]],"rgba(255,255,255,.78)",3.2)+line([[w*.46,d*.58,h*.8],[w*.58,d*.58,h*.48]],"rgba(255,255,255,.55)",2);
        return s;
      }
      const r=w*.4, fill=o.tint||(o.slag?COLS.slag[0]:glow(o.temp??1500)[0]);
      return cyl(cx,cy,0,r,h*.72,MAT.navy)+cyl(cx,cy,h*.54,r*1.06,h*.12,MAT.steel)+disc(cx,cy,h*.72,r*.84,fill);
    }
    if(k==="can"){
      if(o.crush){
        let s=cube(w*.08,d*.1,0,w*.84,d*.8,h*.58,MAT.steel);
        s+=onF(w*.16,h*.12,w*.68,h*.14,d*.9,"#8fa1b5")+onF(w*.2,h*.32,w*.6,h*.12,d*.9,"var(--acc-l)");
        return s+onT(w*.18,d*.2,w*.64,d*.6,h*.58,"rgba(255,255,255,.45)");
      }
      const r=w*.34, hh=h*(o.hScale??.88), m=MAT.steel;
      let s=cyl(cx,cy,0,r,hh*.82,m);
      // 띠 무늬
      if(!o.cut) s+=cyl(cx,cy,hh*.22,r*1.01,hh*.36,o.m?mat(o):MAT.acc);
      // 목 좁히기 및 뚜껑
      if(o.neck) s+=cyl(cx,cy,hh*.82,r*.78,hh*.14,MAT.white);
      else s+=cyl(cx,cy,hh*.82,r,hh*.14,m);
      if(o.lid){
        s+=disc(cx,cy,hh*.96,o.neck?r*.74:r*.92,"#cbd5e1")+disc(cx+r*.12,cy,hh*.96,r*.22,"#64748b");
      } else s+=disc(cx,cy,hh*.96,o.neck?r*.62:r*.8,"#475569",NOL);
      // 안쪽 코팅 단면 (캔 6단계용)
      if(o.cut){
        const [a,b]=P(cx,cy,hh*.42), rw=r*1.05, rh=hh*.46, q=v=>v.toFixed(1);
        s+=`<rect x="${q(a-rw*.65)}" y="${q(b-rh*.5)}" width="${q(rw*1.3)}" height="${q(rh)}" rx="4" style="fill:${o.coat?"#f8d493":"#c9d2dc"}"/>`;
        if(o.coat) s+=`<rect class="n" x="${q(a-rw*.45)}" y="${q(b-rh*.35)}" width="${q(rw*.9)}" height="${q(rh*.7)}" rx="3" style="fill:#5fb6e8"/>`;
        else s+=`<circle class="n" cx="${q(a-4)}" cy="${q(b-4)}" r="4.5" style="fill:#b4412f"/><circle class="n" cx="${q(a+6)}" cy="${q(b+5)}" r="3.5" style="fill:#b4412f"/>`;
      }
      return s;
    }
    // 기본 block: 광석 / 클링커 / 강철 시편 / 콘크리트 블록
    if(o.sub==="ore"){
      const c=cm(o.col||"iron");
      return cube(w*.06,d*.18,0,w*.52,d*.56,h*.42,c)+cube(w*.42,d*.12,0,w*.48,d*.52,h*.36,c)+cube(w*.22,d*.26,h*.32,w*.48,d*.46,h*.34,c);
    }
    if(o.sub==="clinker"){
      let s=cube(w*.04,d*.08,0,w*.92,d*.84,h*.14,MAT.steel);
      for(const [px,py,r] of [[.3,.32,10],[.54,.28,11],[.72,.44,9],[.36,.58,11],[.6,.64,10],[.48,.46,12]]){
        const [a,b]=P(w*px,d*py,h*.22);
        s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}" style="fill:#59606b"/>`;
      }
      return s;
    }
    if(o.sub==="steel"){
      const m=o.m?mat(o):MAT.steel;
      if(o.bend) return cube(w*.06,d*.28,h*.14,w*.32,d*.44,h*.2,m)+cube(w*.34,d*.28,h*.3,w*.32,d*.44,h*.2,m)+cube(w*.62,d*.28,h*.14,w*.32,d*.44,h*.2,m);
      if(o.snap) return cube(w*.04,d*.28,h*.1,w*.4,d*.44,h*.24,MAT.bad)+cube(w*.56,d*.28,h*.1,w*.4,d*.44,h*.24,MAT.bad);
      return cube(w*.04,d*.26,h*.16,w*.92,d*.48,h*.26,m)+onT(w*.12,d*.34,w*.76,d*.32,h*.42,"rgba(255,255,255,.35)");
    }
    // 콘크리트 블록
    const c=cm(o.col||"conc"), nP=o.pores||0;
    let s=cube(w*.08,d*.08,0,w*.84,d*.84,h*.76,c);
    // 모래·자갈 무늬
    for(const [fx,fz] of [[.24,.22],[.58,.3],[.72,.56],[.36,.58],[.5,.16]]) s+=onF(w*fx,h*fz,w*.09,h*.07,d*.92,"rgba(70,76,86,.35)");
    // 물이 많을 때 생기는 빈 구멍(기공)
    for(let i=0;i<nP;i++){
      const fx=.18+(i%4)*.18, fz=.18+Math.floor(i/4)*.2;
      s+=onF(w*fx,h*fz,w*.08,h*.08,d*.92,"#2d333d");
    }
    if(o.crack) s+=line([[w*.45,d*.92,h*.74],[w*.56,d*.92,h*.44],[w*.38,d*.92,h*.14]],"#23211d",2.4);
    return s;
  };
  SIZE.factory3Item=[76,76,86];
}

/* ═════════ 1. 흙에서 그릇과 벽돌까지 (CERAMIC) ═════════ */
const CERAMIC=(()=>{
  const gPull=rpm=>{ const w=rpm*Math.PI/30; return w*w*0.08/9.81; };
  const SHR=[0,0.06,0.12];
  return {
    id:"ceramic",title:"흙에서 그릇과 벽돌까지",sub:"부드러운 흙이 물레와 뜨거운 가마를 지나 단단한 그릇과 벽돌이 돼요.",legend:SIM,key:"도자기 점토 물레 수축 초벌구이 재벌구이 소결 유약 열충격 터널 가마",
    init:()=>({step:0,water:20,rpm:120,ang:0,diam:20,drySt:2,kilnT:1200,glaze:1,dT:120,perCar:600,mins:30}),
    enter:S=>{ S.ang=0; },
    acts:{ spin:(S,dt=.05)=>{ S.ang=(S.ang+dt*S.rpm*.07)%(Math.PI*2); } },
    goals:[["알맞은 물기로 흙 반죽하기",0],["물레 빠르기와 바깥쪽 힘",1],["마르고 구워지며 줄어드는 크기",2],["온도에 따라 단단해지는 가마",3],["유약으로 유리 막 입히기",4],["열충격과 쉬지 않는 터널 가마",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["물 비율",S.water+"%",1],["반죽 상태",S.water<20?"갈라짐":S.water<=25?"알맞음":"주저앉음",1]];
      if(s===1){ const g=gPull(S.rpm); return [["빠르기",S.rpm+"회/분",0],["바깥쪽 힘",g.toFixed(1)+"배(중력)",1]]; }
      if(s===2){ const d=S.diam*(1-SHR[S.drySt]), vp=Math.round(Math.pow(1-SHR[S.drySt],3)*100); return [["지름",d.toFixed(1)+"cm",1],["부피",vp+"%",1]]; }
      if(s===3) return [["가마 온도",num(S.kilnT)+"°C",1],["상태",S.kilnT<600?"물기만 빠짐":S.kilnT<1000?"초벌 (물 스며듦)":S.kilnT<1200?"벽돌·도기":"자기 (아주 단단)",1]];
      if(s===4) return [["유약",S.glaze?"있음":"없음",0],["물 흡수",S.glaze?"1% 미만":"약 12%",1]];
      if(s===5) return [["온도 차",S.dT+"°C",1],["결과",S.dT>=160?"금 가고 터짐":S.dT>=100?"위험함":"안전함",1]];
      const cars=Math.round(1440/S.mins), day=cars*S.perCar;
      return [["하루 수레",cars+"대",0],["하루 벽돌",num(day)+"장",1]];
    },
    steps:[
      {n:"흙 반죽",k:"직접 해보기",h:"물을 알맞게 섞어야 빚을 수 있어요",legend:EX,
       b:`<p>도자기 흙(<b>점토</b>)은 아주 미세한 납작 판들이 쌓여 있어요. 물이 판 사이에 얇게 끼어야 서로 미끄러지며 모양이 잡혀요.</p>`,
       c:S=>ctl(range("물 비율","water",S.water,10,35,5,S.water+"%","퍽퍽함","질퍽함"))+`<p>${S.water<20?"물이 모자라 흙이 퍽퍽하고 구부리면 바로 <b>갈라져요.</b>":S.water<=25?"손으로 빚기 딱 좋은 <b>알맞은 물기</b>예요. 모양을 잘 유지해요.":"물이 너무 많아 흙이 힘을 잃고 <b>주저앉아 버려요.</b>"}</p>`,
       r:`반죽 속 공기를 빼려고 손으로 치대거나 기계(토련기)로 눌러 짜요. 공기가 남으면 구울 때 부풀어 터질 수 있어요.`,
       scene:S=>{
         const wet=S.water>=30, dry=S.water<20;
         const wb=part("bucket","wb",-240,0,{n:Math.round(S.water/3.5),max:10}), mx=part("factory3Roll","mx",-20,0,{kind:"mixer",col:"clay",wet:wet?1:0}), pt=part("factory3Item","pt",220,0,{kind:"pot",col:dry?"dry":"clay",crack:dry?1:0,slump:wet?1:0});
         return {B:[wb,mx,pt],W:[{...link(wb,mx),flow:go2(1.4,"acc",Math.max(1,Math.round(S.water/10)))},{...link(mx,pt),flow:go2(1.6,"sun",2)}],
           L:[under(wb,`물 ${S.water}%`),above(mx,"반죽기",{tone:"mute"}),above(pt,dry?"갈라졌어요":wet?"주저앉았어요":"잘 빚어져요",{tone:dry||wet?"bad":"ok"})]};
       }},
      {n:"물레 빚기",k:"직접 해보기",h:"돌리는 빠르기에 따라 모양이 달라져요",legend:"반지름 8cm 그릇 가장자리 기준 원심 가속도 계산이에요.",
       b:`<p><b>물레</b>를 돌리며 손을 대면 흙이 대칭으로 올라와요. 너무 느리면 울퉁불퉁하고, 너무 빠르면 바깥으로 쏠려요.</p>`,
       c:S=>{
         const g=gPull(S.rpm);
         return ctl(range("물레 빠르기","rpm",S.rpm,40,240,20,S.rpm+"회/분","느리게","빠르게")+GAP+playBtn("spin","물레 돌리기",16))+`<p>가장자리 바깥쪽 힘은 중력의 <b>${g.toFixed(1)}배</b>. ${S.rpm<80?"너무 느려 손자국이 남아 울퉁불퉁해요.":S.rpm<=160?"힘이 고르게 퍼져 <b>매끈한 그릇</b>이 올라와요.":"바깥으로 쏠리는 힘이 커서 <b>입구가 퍼지고 무너져요.</b>"}</p>`;
       },
       scene:S=>{
         const g=gPull(S.rpm), fast=S.rpm>160, slow=S.rpm<80;
         const wh=part("factory3Roll","wh",-130,0,{kind:"wheel",w:140,d:120,h:120,ang:S.ang,rw:fast?1.45:slow?.85:1,rh:fast?.55:slow?.82:1.15,flare:fast?1.35:.85});
         const br=part("bar","gf",140,0,{h:Math.min(180,Math.max(12,Math.round(g*32))),m:fast?"bad":slow?"sun":"green",grow:1});
         return {B:[wh,br],L:[under(wh,`${S.rpm}회/분`),above(wh,fast?"너무 빨라요!":slow?"울퉁불퉁":"고른 모양",{tone:fast?"bad":slow?"sun":"ok"}),above(br,`원심력 ${g.toFixed(1)}배`,{tone:fast?"bad":"mute"})],V:[[140,0,185]]};
       }},
      {n:"말려 줄기",k:"직접 해보기",h:"물이 빠지며 그릇이 작아져요",legend:"건조 6%, 소성 추가 6%(총 12%) 수축 기준 계산이에요.",
       b:`<p>마르며 물기가 빠지고 구우며 알갱이가 붙어 그릇이 작아져요.</p>`,
       c:S=>{
         const sh=SHR[S.drySt], d=S.diam*(1-sh), vp=Math.round(Math.pow(1-sh,3)*100);
         return ctl(range("처음 지름","diam",S.diam,10,30,2,S.diam+"cm","10cm","30cm")+picks("단계","drySt",["갓 빚음","말린 뒤","구운 뒤"],S.drySt))+`<p>지름 <b>${d.toFixed(1)}cm</b>, 가로·세로·높이가 함께 줄어 부피는 <b>${vp}%</b>예요.</p>`;
       },
       r:`흙마다 보통 10~15% 줄어요. 원하는 크기에 맞춰 처음부터 더 크게 빚어요.`,
       scene:S=>{
         const sh=SHR[S.drySt], sc=1-sh, d=S.diam*sc;
         const orig=part("factory3Item","p0",-170,0,{kind:"pot",col:"clay",sc:1,w:96,d:96,h:106});
         const now=part("factory3Item","p1",35,0,{kind:"pot",col:["clay","dry","porc"][S.drySt],sc,w:96,d:96,h:106});
         const br=part("bar","vb",240,0,{h:Math.round(Math.pow(sc,3)*140),m:"acc",grow:1});
         return {B:[orig,now,br],W:[{...link(orig,now),arrow:1}],
           L:[under(orig,`처음 ${S.diam}cm`),above(now,`${d.toFixed(1)}cm`,{tone:S.drySt?"sun":"mute"}),under(br,`부피 ${Math.round(Math.pow(sc,3)*100)}%`,{tone:"mute"})],V:[[240,0,150]]};
       }},
      {n:"가마 굽기",k:"직접 해보기",h:"온도가 오르면 흙이 돌처럼 단단해져요",legend:"온도에 따른 가마 색과 흙의 변화를 보여 줘요.",
       b:`<p>가마 온도를 올리면 <b>어두운 빨강 → 주황 → 노랑</b>으로 빛나요. 높은 열에서 흙 알갱이가 서로 달라붙는 걸 <b>소결</b>이라고 해요.</p>`,
       c:S=>ctl(range("가마 온도","kilnT",S.kilnT,200,1300,100,num(S.kilnT)+"°C","200°C","1,300°C"))+`<p>${S.kilnT<600?"아직 물기만 날아간 상태예요. 물에 넣으면 다시 흙으로 풀려요.":S.kilnT<1000?"<b>초벌구이</b> 온도예요. 모양은 굳지만 빈틈이 많아 물이 스며들어요.":S.kilnT<1200?"벽돌이나 도기처럼 단단해졌어요.":"<b>재벌구이</b> 온도예요. 알갱이가 촘촘히 붙어 두드리면 맑은 소리가 나요."}</p>`,
       r:`가마는 1,200°C 넘게 올라가므로 안전 잠금과 온도계로 관리하고, 충분히 식힌 뒤에 문을 열어요.`,
       scene:S=>{
         const hScore=S.kilnT<600?25:S.kilnT<1000?65:S.kilnT<1200?115:160;
         const kn=part("factory3Kiln","kn",-160,0,{kind:"kiln",temp:S.kilnT,w:126,d:106,h:132});
         const pt=part("factory3Item","pt",45,0,{kind:"pot",temp:S.kilnT,col:S.kilnT<600?"dry":S.kilnT<1200?"terra":"porc",w:84,d:84,h:94});
         const br=part("bar","hd",235,0,{h:hScore,m:S.kilnT>=1200?"green":S.kilnT>=800?"sun":"steel",grow:1});
         return {B:[kn,pt,br],W:[{...link(kn,pt),flow:S.kilnT>=600?go2(1.5,"bad",2):null}],
           L:[under(kn,`가마 ${num(S.kilnT)}°C`,{tone:S.kilnT>=1000?"bad":"sun"}),above(pt,S.kilnT>=1200?"소결 완성":S.kilnT>=800?"초벌구이":"아직 무름",{tone:S.kilnT>=1200?"ok":"mute"}),under(br,"단단함",{tone:"mute"})],V:[[235,0,170]]};
       }},
      {n:"유약 코팅",k:"직접 해보기",h:"유약이 녹아 얇은 유리 막이 돼요",legend:EX,
       b:`<p>초벌한 그릇에 돌가루와 재를 섞은 <b>유약</b>을 발라 다시 구워요. 유약이 녹아 겉면을 감싸면 물이 스며들지 않아요.</p>`,
       c:S=>ctl(picks("유약 처리","glaze",["유약 없음 (초벌)","유약 바르고 굽기"],S.glaze))+`<p>${S.glaze?"1,200°C쯤에서 유약이 녹아 <b>얇은 유리 막</b>이 돼요. 물과 얼룩이 스며들지 않아 식기로 쓰기 좋아요.":"그릇 벽에 눈에 안 보이는 작은 구멍이 남아 <b>물이 천천히 스며들어요.</b> 숨 쉬는 화분에는 이 성질을 써요."}</p>`,
       scene:S=>{
         const pt=part("factory3Item","pt",-100,0,{kind:"pot",col:S.glaze?"porc":"terra",glaze:S.glaze,drop:S.glaze?0:1,w:106,d:106,h:114});
         const br=part("bar","ab",150,0,{h:S.glaze?14:132,m:S.glaze?"green":"bad",grow:1});
         return {B:[pt,br],L:[under(pt,S.glaze?"유리 막 코팅":"구멍으로 물 스며듦",{tone:S.glaze?"ok":"bad"}),above(br,S.glaze?"물 흡수 1% 미만":"물 흡수 약 12%",{tone:S.glaze?"ok":"bad"})],V:[[150,0,150]]};
       }},
      {n:"열충격",k:"직접 해보기",h:"갑자기 데우거나 식히면 터져요",legend:EX,
       b:`<p>뜨거운 그릇에 찬물을 부으면 겉은 급히 줄고 속은 그대로예요. 이 힘 때문에 금이 가는 걸 <b>열충격</b>이라고 해요.</p>`,
       c:S=>ctl(range("겉과 속 온도 차","dT",S.dT,20,260,20,S.dT+"°C","천천히","급하게"))+`<p>${S.dT<100?"온도가 고르게 변해 <b>멀쩡해요.</b> 가마도 천천히 올리고 천천히 식혀요.":S.dT<160?"안쪽에 당기는 힘이 꽤 쌓였어요. 약한 부분부터 금이 갈 수 있어요.":"버티는 한계를 넘어 <b>쩍 하고 금이 가요.</b> 젖은 흙을 갑자기 데우면 수증기로 터지기도 해요."}</p>`,
       r:`재료에 힘이 쌓여 금이 가고 부서지는 원리는 material 앱에서 더 자세히 볼 수 있어요.`,
       scene:S=>{
         const bad=S.dT>=160, warn=S.dT>=100&&!bad;
         const kn=part("factory3Kiln","kn",-180,0,{kind:"kiln",temp:1000});
         const pt=part("factory3Item","pt",30,0,{kind:"pot",col:"porc",glaze:1,crack:bad?1:0,w:94,d:94,h:104});
         const br=part("bar","st",230,0,{h:Math.round(S.dT*.62),m:bad?"bad":warn?"sun":"green",grow:1});
         return {B:[kn,pt,br],W:[{...link(kn,pt),tone:bad?"bad":"road",arrow:1}],
           L:[under(kn,"가마"),above(pt,bad?"금이 갔어요!":warn?"힘이 쌓여요":"안전해요",{tone:bad?"bad":warn?"sun":"ok"}),under(br,`온도 차 ${S.dT}°C`,{tone:bad?"bad":"mute"})],V:[[230,0,175]]};
       }},
      {n:"터널 가마",k:"직접 해보기",h:"벽돌은 긴 가마를 쉬지 않고 지나가요",legend:"하루 1,440분 ÷ 수레 간격 × 수레당 벽돌 수로 계산했어요.",
       b:`<p>수레가 <b>예열 → 굽기(약 1,000°C) → 식히기</b> 긴 터널을 쉬지 않고 지나가요.</p>`,
       c:S=>{
         const cars=Math.round(1440/S.mins), day=cars*S.perCar;
         return ctl(range("수레당 벽돌","perCar",S.perCar,200,1000,200,num(S.perCar)+"장","200장","1,000장")+range("나오는 간격","mins",S.mins,15,60,15,S.mins+"분","15분","60분"))+`<p>하루 수레 ${cars}대, 벽돌 <b>${num(day)}장</b>을 구워요.</p>`;
       },
       r:`식는 벽돌의 열로 공기를 데우고 뜨거운 가스로 새 벽돌을 미리 말려 연료를 아껴요.`,
       scene:S=>{
         const day=Math.round(1440/S.mins)*S.perCar;
         const b1=part("factory3Item","b1",-220,0,{kind:"brick",col:"dry",rows:2});
         const kn=part("factory3Kiln","tk",0,0,{kind:"kiln",temp:1050,w:126,d:100,h:122,tag:"1,000°C"});
         const b2=part("factory3Item","b2",210,0,{kind:"brick",col:"terra",rows:3});
         return {B:[b1,kn,b2],W:[{...link(b1,kn),flow:go2(1.4,"sun",2)},{...link(kn,b2),flow:go2(1.4,"bad",2)}],
           L:[under(b1,"말린 흙벽돌"),above(kn,"터널 가마 (연속)",{tone:"sun"}),under(b2,`하루 ${num(day)}장`,{tone:"ok"})]};
       }}
    ]
  };
})();

/* ═════════ 2. 모래에서 유리까지 (KEEP["glass"] 6 → 8단계) ═════════ */
{
  const MET=[
    ["넣지 않음","투명","#d7eef9","#8ec2db","철분을 뺀 맑은 모래로 만들면 투명한 창유리가 돼요."],
    ["철 (초록)","초록빛","#6bc286","#3b8f57","모래에 흔한 철 성분이 섞이면 초록빛이 돌아요. 음료수 병에 자주 써요."],
    ["코발트 (파랑)","짙은 파랑","#3f7ae0","#224fa6","코발트는 아주 적은 양(약 0.1%)만 넣어도 선명한 파란 유리가 돼요."],
    ["구리·금 (빨강)","붉은빛","#d94a4a","#992424","아주 작은 금속 알갱이가 빛을 흩뿌려 스테인드글라스의 붉은색을 내요."]
  ];
  more(KEEP["glass"],{
    init:{gMet:0,cullet:40},
    goals:[["금속으로 유리 색 내기",0],["깨진 유리로 열 아끼기",1]],
    steps:[
      {n:"색 유리",k:"직접 해보기",h:"금속 성분을 아주 조금 섞어 색을 내요",legend:EX,
       b:`<p>녹은 유리에 특정 <b>금속 산화물</b>을 아주 조금 섞으면 빛의 일부를 흡수해 선명한 색 유리가 돼요.</p>`,
       c:S=>ctl(picks("넣을 금속 성분","gMet",MET.map(m=>m[0]),S.gMet))+`<p>${MET[S.gMet][4]}</p>`,
       r:`금속 원자가 특정 색의 빛을 골라 흡수하는 성질은 chem 앱에서 더 자세히 다뤄요.`,
       hud:S=>[["넣은 금속",MET[S.gMet][0],0],["유리 색",MET[S.gMet][1],1]],
       scene:S=>{
         const m=MET[S.gMet];
         const ore=part("factory3Item","go",-220,0,{kind:"block",sub:"ore",col:["alum","iron","coke","terra"][S.gMet]});
         const lad=part("factory3Item","gl",0,0,{kind:"ladle",tint:m[2],w:92,d:92,h:96});
         const pn=part("factory3Item","gp",210,0,{kind:"ladle",pane:1,tint:m[2],edge:m[3],w:94,d:86,h:112});
         return {B:[ore,lad,pn],W:[{...link(ore,lad),flow:S.gMet?go2(1.4,"sun",2):null},{...link(lad,pn),arrow:1}],
           L:[under(ore,m[0]),above(lad,"녹은 유리",{tone:"sun"}),under(pn,m[1],{tone:S.gMet?"ok":"mute"})]};
       }},
      {n:"유리 재활용",k:"직접 해보기",h:"깨진 유리를 섞으면 녹이는 열을 아껴요",legend:"깨진 유리 10%마다 용광로 열이 약 2.5% 줄어드는 어림 계산이에요.",
       b:`<p>깨진 유리 조각(<b>컬릿</b>)을 새 원료와 섞어 녹이면, 이미 한 번 녹았던 유리라 더 적은 열로 녹아요.</p>`,
       c:S=>{
         const ePct=100-S.cullet*.25, save=S.cullet*.25, raw=1000-S.cullet*10;
         return ctl(range("깨진 유리 비율","cullet",S.cullet,0,80,10,S.cullet+"%","0%","80%"))+`<p>용광로 열이 기준의 <b>${num1(ePct)}%</b>로 <b>${num1(save)}%</b> 줄어요. 유리 1톤당 새 모래·석회석도 <b>${num(S.cullet*10)}kg</b> 아껴요.</p>`;
       },
       r:`석회석과 소다회를 덜 쓰니 녹일 때 나오는 이산화탄소도 함께 줄어요. 그래서 색깔별로 유리병을 모아 다시 녹여요.`,
       hud:S=>[["깨진 유리",S.cullet+"%",0],["필요한 열",num1(100-S.cullet*.25)+"%",1],["새 원료",num(1000-S.cullet*10)+"kg",0]],
       scene:S=>{
         const ePct=100-S.cullet*.25;
         const kn=part("factory3Kiln","gk",-180,0,{kind:"kiln",temp:S.cullet>=50?1350:1500,w:116,d:96,h:122});
         const b0=part("bar","g0",40,0,{h:150,m:"steel",grow:1});
         const b1=part("bar","g1",210,0,{h:Math.round(ePct*1.5),m:S.cullet>=40?"green":"sun",grow:1});
         return {B:[kn,b0,b1],W:[{...link(kn,b1),flow:go2(1.6,"sun",2)}],
           L:[under(kn,`깨진 유리 ${S.cullet}%`),above(b0,"새 원료만 100%",{tone:"mute"}),above(b1,`지금 열 ${num1(ePct)}%`,{tone:S.cullet>=40?"ok":"sun"})],V:[[210,0,170]]};
       }}
    ]
  });
}

/* ═════════ 3. 철광석에서 강철까지 (STEEL) ═════════ */
const STEEL=(()=>{
  const cLeft=m=>4.0*Math.exp(-0.18*m);
  const CTYPES=[
    ["저탄소강 (~0.2%)",45,92,"자동차 철판·철사","탄소가 적어 잘 휘고 늘어나 모양을 찍어 내기 좋아요."],
    ["중탄소강 (~0.5%)",70,62,"기차 레일·기어","단단함과 질김이 균형을 이뤄 큰 힘을 버텨요."],
    ["고탄소강 (~1.0%)",94,28,"칼날·스프링","아주 단단해 날이 오래가지만 많이 구부리면 부러져요."],
    ["주철 (~3.5%)",88,8,"무쇠 냄비·맨홀 뚜껑","녹여 틀에 붓기 좋지만 강한 충격을 받으면 깨져요."]
  ];
  return {
    id:"steel",title:"철광석에서 강철까지",sub:"붉은 돌에서 산소를 떼어 쇳물을 뽑고, 탄소를 맞춰 강철로 펴요.",legend:SIM,key:"철광석 용광로 코크스 슬래그 선철 전로 강철 압연 전기로 고철",
    init:()=>({step:0,layers:3,bfT:1600,ironKg:2000,blow:12,cType:0,pass:4,eaf:1,sTon:5}),
    goals:[["붉은 철광석과 산소",0],["용광로에 층층이 쌓아 녹이기",1],["무게 차로 쇳물과 찌꺼기 나누기",2],["산소로 탄소 줄여 강철 만들기",3],["탄소 양과 압연으로 성질·두께 맞추기",4],["고철을 녹이는 전기로",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["철광석","철 + 산소",0],["산소 떼는 재료","코크스(탄소)",1]];
      if(s===1) return [["노 안 온도",num(S.bfT)+"°C",1],["결과",S.layers===3&&S.bfT>=1400?"쇳물 완성":"조건 부족",1]];
      if(s===2){ const sl=S.ironKg*.3; return [["쇳물 부피",num(S.ironKg/7)+"L",1],["슬래그 부피",num(sl/2.7)+"L",1]]; }
      if(s===3){ const c=cLeft(S.blow); return [["남은 탄소",c.toFixed(2)+"%",1],["종류",c>2?"선철":c>.6?"고탄소강":c>.3?"중탄소강":"저탄소강",1]]; }
      if(s===4){ const t=CTYPES[S.cType]; return [["쓰임",t[3],1],["잘 휘는 정도",t[2]+"점",0]]; }
      if(s===5){ const th=200/Math.pow(2,S.pass), ln=Math.pow(2,S.pass); return [["두께",num1(th)+"mm",1],["길이",num(ln)+"m",1]]; }
      const co2=S.sTon*(S.eaf?.5:1.9);
      return [["방식",S.eaf?"전기로":"용광로",0],["이산화탄소",`약 ${num1(co2)}톤`,1]];
    },
    steps:[
      {n:"붉은 돌",k:"개념",h:"땅속의 철은 산소와 꼭 붙어 있어요",legend:EX,
       b:`<p>땅에서 캐낸 <b>철광석</b>은 철이 산소와 붙어 녹슨 붉은 돌이에요. 철만 꺼내려면 석탄을 구운 탄소 덩어리(<b>코크스</b>)로 산소를 떼어 내야 해요.</p><p>함께 넣는 <b>석회석</b>은 돌 속 흙과 찌꺼기를 뭉쳐 따로 빼내는 역할을 해요.</p>`,
       r:`철과 산소가 붙고 떨어지는 산화·환원 반응은 chem 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const o1=part("factory3Item","o1",-240,-95,{kind:"block",sub:"ore",col:"iron"});
         const o2=part("factory3Item","o2",-240,10,{kind:"block",sub:"ore",col:"coke"});
         const o3=part("factory3Item","o3",-240,115,{kind:"block",sub:"ore",col:"lime"});
         const bf=part("factory3Kiln","bf",140,0,{kind:"blast",temp:1500,layers:3,w:136,d:114,h:158});
         return {B:[o1,o2,o3,bf],W:[{...link(o1,bf,{at:-50}),flow:go2(1.8,"bad",1)},{...link(o2,bf,{at:-50}),flow:go2(1.8,"sun",1)},{...link(o3,bf,{at:-50}),flow:go2(1.8,"acc",1)}],
           L:[above(o1,"철광석",{tone:"bad"}),under(o2,"코크스",{tone:"mute"}),under(o3,"석회석",{tone:"mute"}),above(bf,"용광로",{tone:"sun"})]};
       }},
      {n:"용광로 쌓기",k:"직접 해보기",h:"재료를 층층이 쌓고 뜨거운 바람을 불어요",legend:"순수 철은 1,538°C, 탄소가 섞인 선철은 약 1,200°C쯤에서 녹아요.",
       b:`<p>높은 <b>용광로</b> 위에서 세 재료를 층층이 넣고 아래에서 뜨거운 바람을 불어요. 온도가 오를수록 노 안이 빨강에서 주황, 노랑으로 빛나요.</p>`,
       c:S=>ctl(picks("넣은 재료","layers",["비움","철광석만","철광석+코크스","셋 다 층층이"],S.layers)+GAP+range("노 안 온도","bfT",S.bfT,600,1600,200,num(S.bfT)+"°C","600°C","1,600°C"))+`<p>${!S.layers?"재료를 넣어 보세요.":S.layers===1?"코크스가 없어 산소를 떼어 낼 수 없어요.":S.layers===2?"쇳물은 생기지만 돌 찌꺼기가 그대로 섞여요. 석회석을 더해 보세요.":S.bfT<1200?"아직 온도가 낮아 철이 녹지 않았어요. 온도를 더 올려 보세요.":S.bfT<1400?"쇳물이 녹기 시작해요. 1,400°C 넘게 올리면 잘 흘러나와요.":"<b>1,400°C 이상!</b> 탄소가 산소를 떼어 내고 쇳물이 아래로 모여요."}</p>`,
       scene:S=>{
         const ok=S.layers===3&&S.bfT>=1400;
         const bf=part("factory3Kiln","bf",-90,0,{kind:"blast",temp:S.bfT,layers:S.layers,w:144,d:120,h:166});
         const ld=part("factory3Item","ld",170,0,{kind:"ladle",temp:ok?S.bfT:300,w:92,d:92,h:96});
         return {B:[bf,ld],W:[{...link(bf,ld),flow:ok?go2(1.4,"sun",2):null}],
           L:[under(bf,`안쪽 ${num(S.bfT)}°C`,{tone:S.bfT>=1200?"bad":"sun"}),above(ld,ok?"쇳물 완성!":"아직 안 녹음",{tone:ok?"ok":"mute"})]};
       }},
      {n:"쇳물과 찌꺼기",k:"직접 해보기",h:"가벼운 찌꺼기가 쇳물 위로 떠요",legend:"쇳물 밀도 7.0, 슬래그 밀도 2.7, 쇳물 1톤당 슬래그 300kg 기준이에요.",
       b:`<p>녹은 <b>쇳물</b>(밀도 7.0)은 무거워 아래로 가라앉고, 돌 찌꺼기인 <b>슬래그</b>(밀도 2.7)는 기름처럼 위로 떠요.</p>`,
       c:S=>{
         const sl=S.ironKg*.3, vI=S.ironKg/7, vS=sl/2.7;
         return ctl(range("뽑아내는 쇳물","ironKg",S.ironKg,1000,5000,500,num(S.ironKg)+"kg","1톤","5톤"))+`<p>슬래그는 무게가 ${num(sl)}kg(30%)뿐인데 가벼워서 부피는 <b>${num(vS)}L</b>로 쇳물(${num(vI)}L)의 약 78%나 차지해요.</p>`;
       },
       r:`쇳물은 1,500°C에 가까워 사람이 가까이 가지 않고, 원격 장치로 아래·위 구멍을 따로 열어 안전하게 나눠 담아요.`,
       scene:S=>{
         const vI=S.ironKg/7, vS=S.ironKg*.3/2.7;
         const bf=part("factory3Kiln","bf",-200,0,{kind:"blast",temp:1500,slag:1,w:136,d:114,h:158});
         const b1=part("bar","vi",40,25,{h:Math.max(16,Math.round(vI*.22)),m:"bad",grow:1});
         const b2=part("bar","vs",215,-25,{h:Math.max(16,Math.round(vS*.22)),m:"card",grow:1});
         return {B:[bf,b1,b2],W:[{...link(bf,b1,{at:-70}),flow:go2(1.4,"bad",2)},{...link(bf,b2,{at:-70}),flow:go2(1.8,"sun",1)}],
           L:[under(bf,"아래 쇳물 · 위 슬래그"),above(b1,`쇳물 ${num(vI)}L`,{tone:"bad"}),under(b2,`슬래그 ${num(vS)}L`,{tone:"sun"})],V:[[215,-25,175]]};
       }},
      {n:"탄소 줄이기",k:"직접 해보기",h:"순수한 산소를 불어 탄소를 태워요",legend:"선철 1,000kg(초기 탄소 4.0%, 40kg)에 산소를 불어 넣는 단순 모델이에요.",
       b:`<p>용광로에서 나온 쇳물(<b>선철</b>)은 탄소가 약 4% 들어 있어 충격에 잘 깨져요. <b>전로</b>에서 산소를 불어 탄소를 태워 날려야 <b>강철</b>이 돼요.</p>`,
       c:S=>{
         const c=cLeft(S.blow), kg=c*10, gone=40-kg;
         return ctl(range("산소 부는 시간","blow",S.blow,0,20,2,S.blow+"분","0분","20분"))+`<p>탄소가 ${gone.toFixed(1)}kg 날아가 <b>${c.toFixed(2)}%</b>(${kg.toFixed(1)}kg) 남았어요. ${c>2?"아직 탄소가 많은 선철이에요.":c>.6?"단단한 <b>고탄소강</b> 범위예요.":c>.3?"질긴 <b>중탄소강</b> 범위예요.":"잘 휘는 <b>저탄소강</b>이 됐어요."}</p>`;
       },
       scene:S=>{
         const c=cLeft(S.blow);
         const ld=part("factory3Item","cv",-140,0,{kind:"ladle",temp:1550,w:116,d:116,h:118});
         const ln=part("bar","o2",-140,0,{z:138,w:16,d:16,h:64,m:"acc"});
         const br=part("bar","cb",150,0,{h:Math.max(8,Math.round(c*40)),m:c>2?"bad":c>.6?"sun":"green",grow:1});
         return {B:[ld,ln,br],W:S.blow>0?[{p:[[-140,0,136],[-140,0,94]],tone:"acc",arrow:1,over:1}]:[],
           L:[above(ln,"산소 불기",{tone:"acc"}),under(ld,"전로 (쇳물 1톤)"),above(br,`탄소 ${c.toFixed(2)}%`,{tone:c>2?"bad":"ok"})],V:[[150,0,175]]};
       }},
      {n:"탄소와 성질",k:"직접 해보기",h:"탄소 1% 차이가 쇠의 성질을 바꿔요",legend:EX,
       b:`<p>탄소가 늘면 철 원자 사이를 버텨 주어 단단해지지만, 대신 잘 휘지 않고 부러지기 쉬워져요.</p>`,
       c:S=>{
         const t=CTYPES[S.cType];
         return ctl(picks("철의 종류","cType",CTYPES.map(x=>x[0]),S.cType))+`<p><b>${t[3]}</b>에 써요. ${t[4]}</p>`;
       },
       r:`힘을 받을 때 휘거나 부서지는 성질은 material 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const t=CTYPES[S.cType];
         const st=part("factory3Item","st",-190,0,{kind:"block",sub:"steel",bend:S.cType===0?1:0,snap:S.cType===3?1:0,w:96,d:86,h:96});
         const b1=part("bar","hd",35,25,{h:Math.round(t[1]*1.6),m:"acc",grow:1});
         const b2=part("bar","du",215,-25,{h:Math.round(t[2]*1.6),m:"green",grow:1});
         return {B:[st,b1,b2],L:[under(st,t[3]),above(b1,`단단함 ${t[1]}점`,{tone:"sun"}),under(b2,`잘 휨 ${t[2]}점`,{tone:"ok"})],V:[[215,-25,170]]};
       }},
      {n:"눌러 펴기",k:"직접 해보기",h:"롤러 사이를 지날수록 얇고 길어져요",legend:"부피 보존(한 번 지날 때마다 두께 절반, 길이 2배) 계산이에요.",
       b:`<p>굳힌 두꺼운 강철 덩어리(200mm, 길이 1m)를 달군 뒤 무거운 롤러 사이로 통과시켜 얇은 판으로 펴요. 이걸 <b>압연</b>이라고 해요.</p>`,
       c:S=>{
         const th=200/Math.pow(2,S.pass), ln=Math.pow(2,S.pass);
         return ctl(range("롤러 통과 횟수","pass",S.pass,0,6,1,S.pass+"번","처음","6번"))+`<p>두께가 <b>${num1(th)}mm</b>로 얇아지고, 부피는 그대로라 길이는 <b>${num(ln)}m</b>로 늘어나요.</p>`;
       },
       r:`뜨거울 때 펴는 열간 압연은 큰 힘을 줄이고, 식혀서 한 번 더 펴는 냉간 압연은 표면을 매끈하고 정확하게 만들어요.`,
       scene:S=>{
         const th=200/Math.pow(2,S.pass), ln=Math.pow(2,S.pass);
         const rl=part("factory3Roll","rl",-160,0,{kind:"roller",w:136,d:104,h:112,temp:1100,hin:Math.max(10,36-S.pass*4),hout:Math.max(4,28-S.pass*4)});
         const b1=part("bar","th",65,25,{h:Math.max(8,Math.round(th*.75)),m:"sun",grow:1});
         const b2=part("bar","ln",235,-25,{h:Math.min(160,Math.max(10,Math.round(ln*2.4))),m:"acc",grow:1});
         return {B:[rl,b1,b2],W:[{...link(rl,b1,{at:-30}),flow:go2(1.4,"sun",2)}],
           L:[under(rl,"압연 롤러"),above(b1,`두께 ${num1(th)}mm`,{tone:"sun"}),under(b2,`길이 ${num(ln)}m`,{tone:"mute"})],V:[[235,-25,175]]};
       }},
      {n:"전기로",k:"직접 해보기",h:"고철을 전기로 녹여 다시 강철로 만들어요",legend:"강철 1톤 기준 일반적인 어림 값이에요. 전기로는 전기 생산 방식에 따라 달라져요.",
       b:`<p>폐차나 철거 건물에서 나온 <b>고철</b>은 이미 산소가 빠진 철이에요. 석탄 대신 <b>전기로</b>에서 강한 전기 불꽃으로 녹여 다시 강철을 만들어요.</p>`,
       c:S=>{
         const co2=S.sTon*(S.eaf?.5:1.9), diff=S.sTon*1.4;
         return ctl(picks("만드는 방식","eaf",["용광로 (철광석+석탄)","전기로 (고철+전기)"],S.eaf)+GAP+range("강철 양","sTon",S.sTon,1,10,1,S.sTon+"톤","1톤","10톤"))+`<p>이산화탄소가 약 <b>${num1(co2)}톤</b> 나와요. ${S.eaf?`용광로보다 약 <b>${num1(diff)}톤</b> 적어요.`:"코크스를 태워 산소를 떼어 내기 때문에 탄소가 많이 나와요."}</p>`;
       },
       scene:S=>{
         const co2=S.sTon*(S.eaf?.5:1.9);
         const fn=part("factory3Kiln","fn",-140,0,{kind:S.eaf?"eaf":"blast",temp:1550,layers:3,w:136,d:114,h:150});
         const br=part("bar","co",160,0,{h:Math.max(12,Math.round(co2*8.5)),m:S.eaf?"green":"bad",grow:1});
         return {B:[fn,br],W:[{...link(fn,br),flow:go2(1.5,S.eaf?"green":"bad",2)}],
           L:[under(fn,S.eaf?"전기로 (고철)":"용광로 (철광석)"),above(br,`CO₂ 약 ${num1(co2)}톤`,{tone:S.eaf?"ok":"bad"})],V:[[160,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 4. 알루미늄 캔 (ALUM) ═════════ */
const ALUM=(()=>{
  const CTH=[0.30,0.20,0.15,0.10], CH=[4.0,6.0,8.0,12.0], CNM=["원판 컵","1차 늘리기","2차 늘리기","완성 캔 벽"];
  const NST=[["위쪽 자르기",66,34.2],["목 좁히기",52,21.2],["뚜껑 두 번 말기",52,21.2]];
  return {
    id:"aluminium",title:"알루미늄 캔",sub:"붉은 흙에서 전기로 뽑은 알루미늄이 종이처럼 얇은 캔이 되고 다시 녹아요.",legend:SIM,key:"보크사이트 알루미나 전기분해 빙정석 압연 캔 성형 네킹 내부 코팅 재활용",
    init:()=>({step:0,alKg:10,rSt:3,cSt:3,nSt:1,coat:1,drink:0,rec:80}),
    goals:[["보크사이트에서 흰 가루 뽑기",0],["전기로 알루미늄 떼어 내기",1],["종이처럼 얇게 펴고 캔 벽 늘리기",2],["목 좁히기와 안쪽 보호 막",4],["다시 녹여 전기 95% 아끼기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보크사이트","약 4kg",0],["알루미늄","약 1kg",1]];
      if(s===1){ const k=S.alKg*15; return [["드는 전기",num(k)+"kWh",1],["한 집 하루 전기 기준",`약 ${num1(k/10)}일치`,1]]; }
      if(s===2){ const th=300/Math.pow(10,S.rSt); return [["두께",num1(th)+"mm",1],["길이 배율",num(Math.pow(10,S.rSt))+"배",1]]; }
      if(s===3) return [["옆벽 두께",CTH[S.cSt].toFixed(2)+"mm",1],["캔 높이",CH[S.cSt].toFixed(1)+"cm",1]];
      if(s===4){ const [,d,a]=NST[S.nSt]; return [["윗면 지름",d+"mm",1],["뚜껑 넓이",a.toFixed(1)+"cm²",1]]; }
      if(s===5) return [["안쪽 막",S.coat?"있음":"없음",1],["음료 맛·안전",S.coat?"깨끗함":"부식 위험",1]];
      const kwh=Math.round(100*(15*(1-S.rec/100)+.75*(S.rec/100))), sv=Math.round((1500-kwh)/15);
      return [["100kg 전기",num(kwh)+"kWh",1],["아낀 전기",sv+"%",1]];
    },
    steps:[
      {n:"보크사이트",k:"개념",h:"붉은 흙에서 하얀 가루를 뽑아요",legend:"알루미늄 1kg을 얻는 데 드는 대략적인 원료 무게예요.",
       b:`<p>알루미늄은 땅속에 아주 흔하지만 산소와 꼭 붙어 있어요. 붉은 광석인 <b>보크사이트</b>를 캐서 뜨거운 알칼리 용액으로 씻으면 순수한 흰 가루(<b>알루미나</b>)만 남아요.</p><p>보크사이트 약 4kg에서 알루미나 약 2kg이 나오고, 이를 제련해 알루미늄 약 1kg을 얻어요.</p>`,
       scene:()=>{
         const o=part("factory3Item","bx",-230,0,{kind:"block",sub:"ore",col:"baux"});
         const m=part("factory3Roll","ws",0,0,{kind:"mixer",col:"baux",wet:1,w:104,d:86,h:96});
         const a=part("factory3Item","al",230,0,{kind:"block",sub:"ore",col:"alum"});
         return {B:[o,m,a],W:[{...link(o,m),flow:go2(1.5,"bad",2)},{...link(m,a),flow:go2(1.5,"acc",2)}],
           L:[under(o,"보크사이트 4kg"),above(m,"알칼리 세척",{tone:"mute"}),under(a,"알루미나 2kg",{tone:"sun"})]};
       }},
      {n:"전기 제련",k:"직접 해보기",h:"전기로 산소를 떼어 내려면 전기가 많이 들어요",legend:"알루미늄 1kg당 약 15kWh, 한 집 하루 전기 10kWh 기준 어림 계산이에요.",
       b:`<p>알루미늄은 산소와 너무 강하게 붙어 있어 석탄 불로는 못 떼어 내요. 녹은 <b>빙정석</b>(약 960°C)에 알루미나를 풀고 큰 전기를 흘려 분리해요.</p>`,
       c:S=>{
         const k=S.alKg*15;
         return ctl(range("만들 알루미늄","alKg",S.alKg,1,20,1,S.alKg+"kg","1kg","20kg"))+`<p>전기가 약 <b>${num(k)}kWh</b> 들어요. 한 집이 하루에 쓰는 전기(약 10kWh)의 <b>${num1(k/10)}일치</b>예요.</p>`;
       },
       r:`전기로 이온을 나누어 금속을 뽑는 전기분해 원리는 chem 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const k=S.alKg*15;
         const cl=part("factory3Kiln","cl",-130,0,{kind:"cell",temp:960,w:152,d:106,h:122});
         const br=part("bar","ek",170,0,{h:Math.max(12,Math.round(k*.52)),m:k>=200?"bad":"sun",grow:1});
         return {B:[cl,br],W:[{...link(cl,br),flow:go2(1.3,"sun",3)}],
           L:[under(cl,"전해조 (약 960°C)"),above(br,`${num(k)}kWh`,{tone:k>=200?"bad":"sun"})],V:[[170,0,170]]};
       }},
      {n:"얇은 판",k:"직접 해보기",h:"두꺼운 덩어리를 종이처럼 얇게 펴요",legend:"부피 보존(단계마다 두께 10분의 1, 길이 10배) 계산이에요.",
       b:`<p>갓 굳힌 알루미늄 덩어리는 두께가 300mm쯤 돼요. 여러 쌍의 롤러로 거듭 눌러 캔용 <b>0.3mm 얇은 판</b>으로 말아 놓아요.</p>`,
       c:S=>{
         const ri=Math.round(S.rSt), th=300/Math.pow(10,ri), lm=Math.pow(10,ri);
         return ctl(range("압연 단계","rSt",ri,0,3,1,["처음 덩어리","1단계","2단계","캔용 판"][ri],"300mm","0.3mm"))+`<p>두께 <b>${num1(th)}mm</b>. 부피는 같으니 길이는 처음의 <b>${num(lm)}배</b>로 늘어나요.</p>`;
       },
       scene:S=>{
         const th=300/Math.pow(10,S.rSt);
         const rl=part("factory3Roll","rl",-110,0,{kind:"roller",w:136,d:104,h:112,hin:Math.max(8,36-S.rSt*8),hout:Math.max(3,28-S.rSt*8)});
         const br=part("bar","th",160,0,{h:Math.max(6,Math.round((3-S.rSt)*46+12)),m:"acc",grow:1});
         return {B:[rl,br],W:[{...link(rl,br),flow:go2(1.4,"acc",2)}],
           L:[under(rl,"알루미늄 압연기"),above(br,`두께 ${num1(th)}mm`,{tone:"sun"})],V:[[160,0,165]]};
       }},
      {n:"벽 늘리기",k:"직접 해보기",h:"동그란 판을 찍고 고리로 벽을 얇게 늘려요",legend:"옆벽 부피 보존(두께 × 높이 = 일정) 계산이에요.",
       b:`<p>얇은 판에서 동그라미를 찍어 얕은 컵을 만들어요. 그 컵을 좁은 고리 사이로 밀어내면 옆벽이 <b>종이 한 장(0.10mm)</b>만큼 얇고 길어져요.</p>`,
       c:S=>ctl(picks("성형 단계","cSt",CNM,S.cSt))+`<p>옆벽 두께 <b>${CTH[S.cSt].toFixed(2)}mm</b>, 높이 <b>${CH[S.cSt].toFixed(1)}cm</b>. 바닥은 탄산 압력을 견디려고 0.30mm쯤 두껍고 둥글게 남겨 둬요.</p>`,
       scene:S=>{
         const pr=part("factory3Roll","pr",-140,0,{kind:"press",stage:S.cSt,w:126,d:96,h:122});
         const cn=part("factory3Item","cn",140,0,{kind:"can",hScale:.35+S.cSt*.18,w:84,d:84,h:112});
         return {B:[pr,cn],W:[{...link(pr,cn),arrow:1}],
           L:[under(pr,CNM[S.cSt]),above(cn,`벽 ${CTH[S.cSt].toFixed(2)}mm · ${CH[S.cSt].toFixed(1)}cm`,{tone:"sun"})],V:[[140,0,130]]};
       }},
      {n:"목과 뚜껑",k:"직접 해보기",h:"위쪽 목을 좁히고 뚜껑을 두 번 말아 닫아요",legend:"몸통 지름 66mm → 목 지름 52mm 원 넓이 계산이에요.",
       b:`<p>음료를 채운 뒤 뚜껑을 덮기 전에 캔의 위쪽 목을 좁혀요(<b>네킹</b>). 뚜껑은 따기 좋게 더 두껍고 비싼 합금을 써서 크기를 줄이면 재료가 크게 줄어요.</p>`,
       c:S=>{
         const [,d,a]=NST[S.nSt];
         return ctl(picks("마무리 단계","nSt",NST.map(x=>x[0]),S.nSt))+`<p>${S.nSt===0?`지름 ${d}mm 그대로면 뚜껑 넓이가 <b>${a.toFixed(1)}cm²</b>예요.`:S.nSt===1?`목을 ${d}mm로 좁히면 뚜껑 넓이가 <b>${a.toFixed(1)}cm²</b>로 <b>38%</b> 줄어요.`:"뚜껑과 캔 끝을 두 번 겹쳐 말아 접착제 없이도 튼튼하게 밀봉해요."}</p>`;
       },
       scene:S=>{
         const [,d,a]=NST[S.nSt];
         const cn=part("factory3Item","cn",-120,0,{kind:"can",neck:S.nSt>=1?1:0,lid:S.nSt===2?1:0,w:96,d:96,h:120});
         const br=part("bar","ar",150,0,{h:Math.round(a*4),m:S.nSt>=1?"green":"sun",grow:1});
         return {B:[cn,br],L:[under(cn,NST[S.nSt][0]),above(br,`뚜껑 넓이 ${a.toFixed(1)}cm²`,{tone:S.nSt>=1?"ok":"sun"})],V:[[150,0,155]]};
       }},
      {n:"안쪽 막",k:"직접 해보기",h:"음료가 알루미늄을 녹이지 않게 막아요",legend:EX,
       b:`<p>탄산음료나 주스는 산성이에요. 맨 알루미늄에 닿으면 조금씩 녹아 쇠 맛이 나거나 구멍이 뚫릴 수 있어요.</p>`,
       c:S=>ctl(picks("안쪽 코팅","coat",["코팅 없음","얇은 막 + 굽기"],S.coat)+GAP+picks("담을 음료","drink",["탄산음료","오렌지 주스"],S.drink))+`<p>${S.coat?`${["탄산음료","오렌지 주스"][S.drink]}가 금속에 닿지 않아 <b>맛과 안전을 지켜요.</b> 안쪽에 얇은 막을 뿌리고 약 200°C로 구워 굳혀요.`:"산성 음료가 캔 안쪽과 서서히 반응해 <b>부식될 수 있어요.</b>"}</p>`,
       scene:S=>{
         const cn=part("factory3Item","cn",-110,0,{kind:"can",cut:1,coat:S.coat,neck:1,lid:1,w:104,d:104,h:126});
         const kn=part("factory3Kiln","ov",160,0,{kind:"kiln",temp:S.coat?550:200,w:106,d:92,h:108,tag:"200°C"});
         return {B:[cn,kn],W:[{...link(cn,kn),arrow:S.coat?1:0,tone:S.coat?"road":"cut"}],
           L:[above(cn,S.coat?"보호 막 있음":"맨 금속 노출",{tone:S.coat?"ok":"bad"}),under(kn,S.coat?"건조 오븐 굽기":"코팅 안 함",{tone:"mute"})]};
       }},
      {n:"다시 녹이기",k:"직접 해보기",h:"캔을 다시 녹이면 전기를 95%쯤 아껴요",legend:"새 알루미늄 15kWh/kg, 재활용 0.75kWh/kg(약 95% 절감) 기준 계산이에요.",
       b:`<p>알루미늄은 <b>660°C</b>쯤이면 녹아요. 다 마신 캔을 다시 녹이면 전기가 많이 드는 전기분해를 건너뛸 수 있어요.</p>`,
       c:S=>{
         const kwh=Math.round(100*(15*(1-S.rec/100)+.75*(S.rec/100))), sv=Math.round((1500-kwh)/15);
         return ctl(range("캔 재활용 비율","rec",S.rec,0,100,10,S.rec+"%","모두 새 원료","모두 캔 재활용"))+`<p>알루미늄 100kg을 만들 때 <b>${num(kwh)}kWh</b>가 들어요. 새로 만들 때(1,500kWh)보다 전기를 <b>${sv}%</b> 아껴요.</p>`;
       },
       r:`알루미늄은 여러 번 녹여도 성질이 거의 떨어지지 않아요. 그래서 캔을 비워 분리 배출하는 효과가 아주 커요.`,
       scene:S=>{
         const kwh=Math.round(100*(15*(1-S.rec/100)+.75*(S.rec/100)));
         const cr=part("factory3Item","cr",-255,0,{kind:"can",crush:1});
         const kn=part("factory3Kiln","ml",-65,0,{kind:"kiln",temp:660,w:110,d:94,h:112,tag:"660°C"});
         const b0=part("bar","e0",115,25,{h:150,m:"bad",grow:1});
         const b1=part("bar","e1",265,-25,{h:Math.max(10,Math.round(kwh*.1)),m:S.rec>=50?"green":"sun",grow:1});
         return {B:[cr,kn,b0,b1],W:[{...link(cr,kn),flow:S.rec?go2(1.4,"green",2):null}],
           L:[under(cr,"압축 캔"),above(kn,"녹이기 660°C",{tone:"mute"}),under(b0,"새로 1,500kWh",{tone:"bad"}),above(b1,`지금 ${num(kwh)}kWh`,{tone:S.rec>=50?"ok":"sun"})],V:[[265,-25,170]]};
       }}
    ]
  };
})();

/* ═════════ 5. 석회석에서 콘크리트까지 (CEMENT) ═════════ */
const CEMENT=(()=>{
  const str=wc=>Math.round(98/Math.pow(7.2,wc/100));
  const MIX=[[1.5,3,"1 : 1.5 : 3 (튼튼함)"],[2,3,"1 : 2 : 3 (일반)"],[3,6,"1 : 3 : 6 (채움)"]];
  const ECO=[
    ["기존 방식",100,"연료(약 40%)와 석회석 분해(약 60%)에서 모두 이산화탄소가 나와요."],
    ["슬래그·재 섞기",70,"클링커의 30%를 제철 슬래그·발전소 재로 대신해 연료와 돌의 탄소를 함께 줄여요."],
    ["연료 바꾸기",65,"석탄 대신 대체 연료나 재생 전기를 써요. 다만 돌에서 나오는 44%는 남아요."],
    ["탄소 포집 함께",25,"클링커를 덜 쓰고, 굴뚝에서 나오는 이산화탄소를 잡아 저장하거나 다시 써요."]
  ];
  return {
    id:"cement",title:"석회석에서 콘크리트까지",sub:"석회석을 회전 가마에서 구워 시멘트를 만들고, 물과 모래·자갈을 섞어 굳혀요.",legend:SIM,key:"석회석 점토 회전 가마 클링커 석고 물-시멘트비 콘크리트 이산화탄소 탄소 포집",
    init:()=>({step:0,cT:1450,gyp:1,wc:45,mixR:1,cemL:20,limeKg:500,eco:1}),
    goals:[["석회석과 점토 갈아 섞기",0],["회전 가마에서 클링커 굽기",1],["석고로 굳는 시간 조절하기",2],["물 비율과 모래·자갈 배합",3],["돌에서 나오는 이산화탄소와 줄이는 법",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["석회석","약 80%",0],["점토","약 20%",0]];
      if(s===1) return [["가마 온도",num(S.cT)+"°C",1],["상태",S.cT<900?"예열 중":S.cT<1350?"CO₂ 빠지며 생석회":"클링커 구슬 완성",1]];
      if(s===2) return [["석고",S.gyp?"약 4%":"0%",0],["굳는 시간",S.gyp?"1~2시간 이상":"몇 분 만에 급결",1]];
      if(s===3) return [["물 비율",S.wc+"%",0],["압축 강도",`약 ${str(S.wc)}MPa`,1]];
      if(s===4){ const [sR,gR]=MIX[S.mixR]; return [["모래 / 자갈",`${num(S.cemL*sR)}L / ${num(S.cemL*gR)}L`,1],["골재 비중",Math.round((sR+gR)/(1+sR+gR)*100)+"%",0]]; }
      if(s===5) return [["생석회 (CaO)",num(S.limeKg*.56)+"kg",0],["이산화탄소",num(S.limeKg*.44)+"kg",1]];
      return [["방법",ECO[S.eco][0],0],["남은 탄소 (예시)",ECO[S.eco][1]+"%",1]];
    },
    steps:[
      {n:"돌 갈아 섞기",k:"개념",h:"석회석과 점토를 고운 가루로 갈아요",legend:"일반 시멘트 원료의 대략적인 비율이에요.",
       b:`<p>시멘트의 주재료는 산에서 캔 <b>석회석</b>(약 80%)과 <b>점토</b>(약 20%)예요. 둘을 밀가루처럼 곱게 갈아 섞어요.</p><p>알갱이가 고울수록 가마 안에서 열이 고르게 닿아 화학 반응이 잘 일어나요.</p>`,
       scene:()=>{
         const l=part("factory3Item","lm",-240,-60,{kind:"block",sub:"ore",col:"lime"});
         const c=part("factory3Item","cl",-240,65,{kind:"block",sub:"ore",col:"clay"});
         const m=part("factory3Roll","gr",0,0,{kind:"mixer",col:"lime"});
         const s=part("db","sl",230,0,{m:"steel",n:3,text:"원료"});
         return {B:[l,c,m,s],W:[{...link(l,m,{at:-110}),flow:go2(1.6,"sun",1)},{...link(c,m,{at:-110}),flow:go2(1.6,"sun",1)},{...link(m,s),flow:go2(1.4,"acc",2)}],
           L:[above(l,"석회석 80%"),under(c,"점토 20%"),above(m,"분쇄·혼합",{tone:"mute"}),under(s,"고운 가루 저장") ]};
       }},
      {n:"회전 가마",k:"직접 해보기",h:"빙빙 도는 긴 가마에서 1,450°C로 구워요",legend:"약 900°C 석회석 분해, 약 1,450°C 클링커 형성 기준이에요.",
       b:`<p>기울어진 긴 원통 <b>회전 가마</b>가 천천히 돌며 가루를 아래로 굴려요. 아래쪽에서 센 불꽃을 쏘아 1,450°C까지 올려요.</p>`,
       c:S=>ctl(range("가마 온도","cT",S.cT,400,1500,100,num(S.cT)+"°C","400°C","1,500°C"))+`<p>${S.cT<900?"어두운 빨강 빛으로 예열하며 남은 물기를 날려요.":S.cT<1350?"주황빛으로 달아오르며 석회석에서 이산화탄소가 빠져 <b>생석회</b>가 돼요.":"밝은 노랑 빛의 <b>1,450°C!</b> 가루가 반쯤 녹아 뭉치며 <b>클링커</b> 구슬이 돼요."}</p>`,
       r:`가마 안은 1,450°C가 넘어 겉에 내화 벽돌을 두껍게 쌓고, 작업자는 제어실 화면으로 안전하게 운전해요.`,
       scene:S=>{
         const rk=part("factory3Kiln","rk",-100,0,{kind:"rotary",temp:S.cT,w:184,d:92,h:120});
         const mn=part("monitor","mn",190,0,{data:[.2,.4,.6,Math.min(1,S.cT/1500)],st:S.cT>=1350?"ok":"busy"});
         return {B:[rk,mn],W:[{...link(rk,mn),tone:"road"}],
           L:[under(rk,`회전 가마 ${num(S.cT)}°C`,{tone:S.cT>=1350?"sun":"bad"}),above(mn,"제어실 원격 감시",{tone:"ok"})]};
       }},
      {n:"클링커와 석고",k:"직접 해보기",h:"석고를 조금 넣어야 천천히 굳어요",legend:EX,
       b:`<p>가마에서 나온 회색 구슬(<b>클링커</b>)을 곱게 갈면 시멘트가 돼요. 그런데 클링커만 갈면 물이 닿자마자 굳어 버려요.</p>`,
       c:S=>ctl(picks("함께 갈아 넣기","gyp",["클링커만 (석고 0%)","클링커 + 석고 4%"],S.gyp))+`<p>${S.gyp?"<b>석고</b>를 3~5% 섞으면 굳는 속도가 늦춰져, 콘크리트를 붓고 다질 시간(1~2시간 이상)이 생겨요.":"몇 분 만에 급하게 굳어 버려(급결) <b>틀에 채우기도 전에 망가져요.</b>"}</p>`,
       scene:S=>{
         const cl=part("factory3Item","ck",-230,-30,{kind:"block",sub:"clinker"});
         const gp=S.gyp?[part("pack","gp",-230,85,{m:"white",text:"석고",fs:14})]:[];
         const mx=part("factory3Roll","mx",-10,0,{kind:"mixer",col:"conc"});
         const tm=part("clock","tm",210,0,{t:S.gyp?.68:.08,st:S.gyp?"ok":"bad",w:88,d:88,h:100});
         return {B:[cl,...gp,mx,tm],W:[{...link(cl,mx),flow:go2(1.5,"sun",2)},...(S.gyp?[{...link(gp[0],mx),flow:go2(1.5,"acc",1)}]:[]),{...link(mx,tm),arrow:1}],
           L:[above(cl,"클링커"),...(S.gyp?[under(gp[0],"석고 4%")]:[]),above(tm,S.gyp?"작업 시간 충분":"몇 분 만에 급결!",{tone:S.gyp?"ok":"bad"})]};
       }},
      {n:"물 비율과 세기",k:"직접 해보기",h:"물을 많이 넣을수록 콘크리트가 약해져요",legend:"물-시멘트비에 따른 압축 강도 어림 모델이에요.",
       b:`<p>시멘트는 말라서 굳는 게 아니라 <b>물과 화학 반응</b>해 굳어요. 붓기 편하자고 물을 너무 많이 넣으면 남은 물 자리가 빈 구멍이 돼요.</p>`,
       c:S=>{
         const st=str(S.wc);
         return ctl(range("물 비율 (시멘트 무게 대비)","wc",S.wc,35,75,5,S.wc+"%","뻑뻑함","묽음"))+`<p>압축 강도 약 <b>${st}MPa</b>. ${S.wc<=40?"아주 튼튼하지만 너무 뻑뻑해 구석까지 채우기 어려워요.":S.wc<=55?"튼튼함과 다루기 쉬움이 잘 맞아요.":"물이 많아 빈 구멍이 생겨 <b>강도가 크게 떨어져요.</b>"}</p>`;
       },
       r:`시멘트가 물과 만나 굳고 하중을 버티는 원리는 civil 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const st=str(S.wc), pores=Math.max(0,Math.round((S.wc-35)/5));
         const wb=part("bucket","wb",-230,0,{n:Math.round((S.wc-25)/5),max:10});
         const bl=part("factory3Item","cb",-10,0,{kind:"block",col:"conc",pores,crack:S.wc>=65?1:0,w:96,d:96,h:100});
         const br=part("bar","sb",210,0,{h:Math.round(st*3),m:S.wc>=65?"bad":S.wc<=50?"green":"sun",grow:1});
         return {B:[wb,bl,br],W:[{...link(wb,bl),flow:go2(1.4,"acc",Math.max(1,Math.round(S.wc/20)))}],
           L:[under(wb,`물 ${S.wc}%`),above(bl,S.wc>=65?"빈 구멍 많음":"치밀함",{tone:S.wc>=65?"bad":"ok"}),above(br,`강도 ${st}MPa`,{tone:S.wc>=65?"bad":"sun"})],V:[[210,0,170]]};
       }},
      {n:"모래와 자갈",k:"직접 해보기",h:"시멘트만 쓰지 않고 모래와 자갈을 섞어요",legend:"재료별 부피 비율 계산이에요. 섞으면 빈틈이 채워져 전체 부피는 합보다 줄어요.",
       b:`<p>시멘트 풀만 쓰면 비싸고 마르며 갈라져요. <b>자갈</b> 사이를 <b>모래</b>가 채우고, 시멘트 풀이 접착제처럼 붙인 게 <b>콘크리트</b>예요.</p>`,
       c:S=>{
         const [sR,gR]=MIX[S.mixR], sand=S.cemL*sR, grav=S.cemL*gR, pctR=Math.round((sR+gR)/(1+sR+gR)*100);
         return ctl(picks("시멘트 : 모래 : 자갈","mixR",MIX.map(m=>m[2]),S.mixR)+GAP+range("시멘트 부피","cemL",S.cemL,10,50,10,S.cemL+"L","10L","50L"))+`<p>모래 <b>${num(sand)}L</b>, 자갈 <b>${num(grav)}L</b>가 필요해요. 전체 재료의 <b>${pctR}%</b>가 모래와 자갈이에요.</p>`;
       },
       scene:S=>{
         const [sR,gR]=MIX[S.mixR], sc=1.1;
         const b1=part("bar","c1",-220,0,{h:Math.max(14,Math.round(S.cemL*sc)),m:"steel",grow:1});
         const b2=part("bar","c2",-70,0,{h:Math.min(165,Math.round(S.cemL*sR*sc*.65)),m:"sun",grow:1});
         const b3=part("bar","c3",80,0,{h:Math.min(175,Math.round(S.cemL*gR*sc*.45)),m:"navy",grow:1});
         const cb=part("factory3Item","cb",245,0,{kind:"block",col:"conc"});
         return {B:[b1,b2,b3,cb],W:[{...link(b3,cb),arrow:1}],
           L:[under(b1,`시멘트 ${S.cemL}L`),above(b2,`모래 ${num(S.cemL*sR)}L`,{tone:"sun"}),under(b3,`자갈 ${num(S.cemL*gR)}L`),above(cb,"콘크리트",{tone:"ok"})],V:[[80,0,185]]};
       }},
      {n:"돌의 탄소",k:"직접 해보기",h:"석회석 100g을 구우면 이산화탄소 44g이 나와요",legend:"화학식 CaCO₃(100) → CaO(56) + CO₂(44) 질량 보존 계산이에요.",
       b:`<p>석회석(탄산칼슘)을 900°C 넘게 구우면 돌 자체가 쪼개지며 <b>이산화탄소</b>를 내뿜어요. 연료를 태워 나오는 탄소를 빼고도 돌 무게의 <b>44%</b>예요.</p>`,
       c:S=>{
         const cao=Math.round(S.limeKg*.56), co2=Math.round(S.limeKg*.44);
         return ctl(range("굽는 석회석 무게","limeKg",S.limeKg,100,1000,100,num(S.limeKg)+"kg","100kg","1,000kg"))+`<p>생석회 <b>${num(cao)}kg</b>이 남고, 이산화탄소 <b>${num(co2)}kg</b>이 공기 중으로 빠져나가요.</p>`;
       },
       r:`시멘트 공장에서 나오는 이산화탄소의 절반 이상이 바로 이 석회석 분해에서 나와요. 연료만 바꿔서는 다 없앨 수 없는 까닭이에요.`,
       scene:S=>{
         const cao=Math.round(S.limeKg*.56), co2=Math.round(S.limeKg*.44);
         const lm=part("factory3Item","lm",-255,0,{kind:"block",sub:"ore",col:"lime"});
         const rk=part("factory3Kiln","rk",-60,0,{kind:"rotary",temp:1100,w:150,d:84,h:104});
         const b1=part("bar","ca",115,25,{h:Math.max(16,Math.round(cao*.24)),m:"steel",grow:1});
         const b2=part("bar","co",265,-25,{h:Math.max(14,Math.round(co2*.24)),m:"bad",grow:1});
         return {B:[lm,rk,b1,b2],W:[{...link(lm,rk),flow:go2(1.4,"sun",2)},{...link(rk,b2,{at:40}),flow:go2(1.4,"bad",2)}],
           L:[under(lm,`석회석 ${num(S.limeKg)}kg`),under(b1,`생석회 ${num(cao)}kg`,{tone:"mute"}),above(b2,`CO₂ ${num(co2)}kg`,{tone:"bad"})],V:[[115,25,165]]};
       }},
      {n:"탄소 줄이기",k:"직접 해보기",h:"클링커를 덜 쓰고 새 방법을 함께 써요",legend:"이해를 돕기 위한 예시 비율이에요.",
       b:`<p>시멘트는 세상에서 가장 많이 쓰는 재료라 탄소 배출도 커요. 클링커 비중을 줄이고, 연료 전환과 <b>탄소 포집</b>을 함께 써요.</p>`,
       c:S=>ctl(picks("줄이는 방법","eco",ECO.map(e=>e[0]),S.eco))+`<p>남은 탄소 약 <b>${ECO[S.eco][1]}%</b>. ${ECO[S.eco][2]}</p>`,
       scene:S=>{
         const v=ECO[S.eco][1];
         const rk=part("factory3Kiln","rk",-200,0,{kind:"rotary",temp:1450,w:152,d:84,h:104});
         const tw=S.eco?part("tower","tw",-15,0,{w:76,d:70,h:108,m:S.eco===3?"green":"acc",icon:S.eco===3?"save":"loop"}):null;
         const b0=part("bar","e0",130,25,{h:150,m:"bad",grow:1});
         const b1=part("bar","e1",275,-25,{h:Math.round(v*1.5),m:v<=30?"green":v<100?"sun":"bad",grow:1});
         return {B:[rk,...(tw?[tw]:[]),b0,b1],W:[...(tw?[{...link(rk,tw),flow:go2(1.4,"green",2)}]:[])],
           L:[under(rk,"회전 가마"),...(tw?[above(tw,["","보조 재료 혼합","대체 연료","탄소 포집"][S.eco],{tone:"mute"})]:[]),under(b0,"기존 100%",{tone:"bad"}),above(b1,`지금 ${v}%`,{tone:v<=30?"ok":v<100?"sun":"bad"})],V:[[275,-25,170]]};
       }}
    ]
  };
})();
