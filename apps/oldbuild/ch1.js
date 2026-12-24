"use strict";
/* ═════════ 1장 나무 짜 맞추기 ═════════ */
{
  const W_PINE=["#ecd09c","#d2a062","#aa773e"], W_OAK=["#dcaf76","#ba854a","#91602e"], W_DARK=["#9c7752","#7c5a3a","#5c4026"];
  const W_SUN=["var(--sun-l)","var(--sun)","var(--sun-d)"], W_BAD=["var(--bad-l)","var(--bad)","var(--bad-d)"], W_ACC=["var(--acc-l)","var(--acc)","var(--acc-d)"], W_GRN=["#a8dcb6","#55a66d","#3b8152"];
  const TILE=["#8491a1","#616e7e","#46515f"], TILE2=["#9eaab8","#788696","#596574"], CLAY=["#d6aa7c","#b48354","#8c6036"], STONE=["#d7d2ca","#b6b0a6","#8f897f"], SOIL=["#c59b6d","#9e7448","#7b5530"], WAT=["#8fd0f5","#4ea6db","#2d7db3"];
  const wpal=k=>({pine:W_PINE,oak:W_OAK,dark:W_DARK,sun:W_SUN,bad:W_BAD,acc:W_ACC,green:W_GRN}[k]||W_PINE);
  const grainX=(x,y,z,w,d,h)=>{ let s=""; for(let i=1;i<=3;i++){ const f=i/4; s+=line([[x+4,y+d*f,z+h],[x+w-4,y+d*f,z+h]],"rgba(75,45,15,.22)",1.1)+line([[x+4,y+d,z+h*f],[x+w-4,y+d,z+h*f]],"rgba(75,45,15,.2)",1.1); } return s; };

  // 1. 나무 부재·기둥·짜임 부품
  ART.oldbuild1Timber=(w,d,h,o)=>{
    const k=o.kind||"beam", m=wpal(o.wood||"pine"); let s="";
    if(k==="beam"){
      const sag=o.sag||0, seg=6;
      if(Math.abs(sag)>.02){
        for(let i=0;i<seg;i++){
          const x0=w*i/seg, x1=w*(i+1)/seg, t0=i/seg, t1=(i+1)/seg;
          const dz0=-sag*26*Math.sin(Math.PI*t0), dz1=-sag*26*Math.sin(Math.PI*t1), hh=h*.72, z0=h*.22+dz0, z1=h*.22+dz1;
          s+=pg([[x0,0,z0+hh],[x1,0,z1+hh],[x1,d,z1+hh],[x0,d,z0+hh]],m[0])+pg([[x0,d,z0+hh],[x1,d,z1+hh],[x1,d,z1],[x0,d,z0]],m[1]);
          if(i===seg-1) s+=pg([[x1,d,z1+hh],[x1,0,z1+hh],[x1,0,z1],[x1,d,z1]],m[2]);
        }
      } else {
        s+=cube(0,0,0,w,d,h,m);
        if(o.gdir==="across"){
          for(let i=1;i<=6;i++){ const x=w*i/7; s+=line([[x,3,h],[x,d-3,h]],"rgba(75,45,15,.28)",1.2)+line([[x,d,3],[x,d,h-3]],"rgba(75,45,15,.26)",1.2); }
        } else s+=grainX(0,0,0,w,d,h);
      }
      if(o.nail){
        s+=disc(w*.5,d*.5,h+.5,8,"rgba(180,65,47,.32)",NOL)+cyl(w*.5,d*.5,h-2,4,14,MAT.steel)+disc(w*.5,d*.5,h+12,7,"#8b4a3a");
      }
      if(o.crack){
        s+=line([[w*.46,d,h*.95],[w*.52,d,h*.55],[w*.47,d,h*.3],[w*.54,d,h*.05]],"#7a1c12",2.6)+line([[w*.46,d*.2,h],[w*.51,d*.6,h],[w*.46,d,h]],"#7a1c12",2.2);
      }
      return s;
    }
    if(k==="post"){
      const sh=o.shape||"cyl", r0=Math.min(w,d)*.42, cx=w/2, cy=d/2;
      if(sh==="rect"){
        s+=cube(w*.12,d*.12,0,w*.76,d*.76,h,m);
        for(let i=1;i<=3;i++) s+=line([[w*(.12+.76*i/4),d*.88,4],[w*(.12+.76*i/4),d*.88,h-4]],"rgba(75,45,15,.22)",1.1);
      } else {
        const seg=7, dh=h/seg;
        for(let i=0;i<seg;i++){
          const t=(i+.5)/seg, sc=sh==="entasis"?(.86+.2*Math.sin(Math.PI*Math.pow(t,.82))):sh==="taper"?(1.06-.22*t):.95;
          const pm=o.rotBase&&i<2?W_BAD:m;
          s+=cyl(cx,cy,i*dh,r0*sc,dh+1.5,pm);
        }
      }
      if(o.carved){
        s+=pg([[cx-r0,cy+r0*.6,0],[cx-r0*.3,cy+r0*.6,8],[cx+r0*.4,cy+r0*.6,3],[cx+r0,cy+r0*.6,0],[cx+r0,cy+r0*.6,-2],[cx-r0,cy+r0*.6,-2]],"#5c4026",NOL);
      }
      return s;
    }
    // kind === "joint": 두 나무를 끼워 맞추는 확대 그림
    const jk=o.jkind||"tenon", pull=(o.pull||0)*w*.22, m2=wpal(o.wood2||"oak");
    if(jk==="tenon"||jk==="dovetail"){
      const lw=w*.42, rw=w*.42, rx=w-rw+pull*.4, lx=-pull*.4;
      s+=cube(lx,0,0,lw,d,h,m)+grainX(lx,0,0,lw,d,h);
      if(jk==="tenon"){
        s+=cube(lx+lw,d*.28,h*.28,w*.18,d*.44,h*.44,W_SUN);
      } else {
        const x0=lx+lw, x1=x0+w*.2, y1=d*.32, y2=d*.68, y3=d*.16, y4=d*.84, z0=h*.24, z1=h*.76;
        s+=pg([[x0,y1,z1],[x1,y3,z1],[x1,y4,z1],[x0,y2,z1]],W_SUN[0])+pg([[x0,y2,z1],[x1,y4,z1],[x1,y4,z0],[x0,y2,z0]],W_SUN[1])+pg([[x1,y4,z1],[x1,y3,z1],[x1,y3,z0],[x1,y4,z0]],W_SUN[2]);
      }
      s+=cube(rx,0,0,rw,d,h,m2)+grainX(rx,0,0,rw,d,h)+pg([[rx,d*.26,h*.74],[rx+6,d*.26,h*.74],[rx+6,d*.74,h*.74],[rx,d*.74,h*.74]],"#4b3117",NOL);
      if(o.pin) s+=cyl(rx+w*.1,d*.5,h*.1,5,h*1.02,W_SUN);
      return s;
    }
    if(jk==="scarf"||jk==="japan"){
      const lx=-pull*.4, rx=w*.46+pull*.4, mid=w*.54;
      if(jk==="japan"){
        s+=cube(lx,0,0,w*.38,d,h,m)+cube(lx+w*.38,0,0,w*.18,d,h*.5,m)+cube(lx+w*.46,d*.2,h*.5,w*.1,d*.6,h*.25,W_SUN);
        s+=cube(rx,0,h*.5,w*.18,d,h*.5,m2)+cube(rx+w*.16,0,0,w*.38,d,h,m2);
      } else {
        s+=cube(lx,0,0,mid,d,h*.5,m)+cube(lx,0,h*.5,w*.34,d,h*.5,m);
        s+=cube(rx-w*.12,0,h*.5,w*.26,d,h*.5,m2)+cube(rx+w*.14,0,0,w*.4,d,h,m2);
      }
      if(o.pin) s+=cyl(w*.47,d*.5,0,5,h+10,W_SUN);
      return s;
    }
    if(jk==="lap"){
      const bw=w*.34, bd=d*.34;
      s+=cube(0,d*.33,0,w,bd,h*.55,m)+cube(w*.33,0,h*.45-pull*.15,bw,d,h*.55,m2);
      return s;
    }
    if(jk==="wedge"){
      const lx=-pull*.35;
      s+=cube(w*.32,0,0,w*.36,d,h*1.15,m2)+cube(lx,d*.22,h*.28,w*.92,d*.56,h*.44,m);
      if(o.pin) s+=cube(w*.74,d*.36,h*.08,w*.1,d*.28,h*.92,W_SUN);
      return s;
    }
    // euro: 철물+볼트 보강 목골조
    s+=cube(0,0,0,w*.48,d,h,m)+cube(w*.52,0,0,w*.48,d,h,m2)+cube(w*.32,-2,h*.24,w*.36,d+4,h*.52,MAT.steel);
    for(const bx of [w*.4,w*.6]) s+=disc(bx,d+2,h*.5,4,"#24304a");
    return s;
  };
  SIZE.oldbuild1Timber=[140,46,46];

  // 2. 한옥 뼈대·공포·기와 지붕 부품
  ART.oldbuild1Roof=(w,d,h,o)=>{
    const k=o.kind||"frame"; let s="";
    if(k==="frame"){
      const kx=o.kan||2, ky=o.dkan||1, lvl=o.lvl??4, hi=o.hi||"", pH=h*.52, pw=9;
      const pm=t=>hi===t?W_SUN:t==="post"?W_OAK:t==="beam"?W_PINE:t==="dori"?W_DARK:W_PINE;
      // 바닥 기단
      s+=cube(0,0,0,w,d,7,STONE);
      const xs=seq(kx+1,i=>10+(w-20)*i/kx), ys=seq(ky+1,j=>12+(d-24)*j/ky);
      // 1단계: 기둥
      if(lvl>=1) ys.forEach(y=>xs.forEach(x=>{ s+=cube(x-pw/2,y-pw/2,7,pw,pw,pH,pm("post")); }));
      // 2단계: 보 (y 방향 가로지름)
      if(lvl>=2) xs.forEach(x=>{ s+=cube(x-pw/2,ys[0]-4,7+pH,pw,ys.at(-1)-ys[0]+8,10,pm("beam")); });
      // 3단계: 도리 (x 방향 묶음 + 종도리 마루)
      if(lvl>=3){
        ys.forEach(y=>{ s+=cube(xs[0]-8,y-5,7+pH+10,xs.at(-1)-xs[0]+16,10,9,pm("dori")); });
        const my=(ys[0]+ys.at(-1))/2;
        xs.forEach(x=>{ s+=cube(x-4,my-4,7+pH+10,8,8,h*.26,pm("beam")); });
        s+=cube(xs[0]-8,my-5,7+pH+10+h*.24,xs.at(-1)-xs[0]+16,10,9,pm("dori"));
      }
      // 4단계: 서까래
      if(lvl>=4&&lvl<5){
        const my=(ys[0]+ys.at(-1))/2, zTop=7+pH+18+h*.24, zBot=7+pH+14, cnt=kx*3+1;
        for(let i=0;i<=cnt;i++){
          const x=xs[0]-8+(xs.at(-1)-xs[0]+16)*i/cnt;
          s+=line([[x,my,zTop],[x,ys[0]-14,zBot]],hi==="rafter"?"var(--sun-d)":"#8f5f2d",3)+line([[x,my,zTop],[x,ys.at(-1)+14,zBot]],hi==="rafter"?"var(--sun-d)":"#8f5f2d",3);
        }
      }
      // 5단계: 기와 지붕 완성
      if(lvl>=5){
        const my=(ys[0]+ys.at(-1))/2, zTop=7+pH+20+h*.26, zBot=7+pH+12, x0=xs[0]-14, x1=xs.at(-1)+14, y0=ys[0]-14, y1=ys.at(-1)+14;
        s+=pg([[x0,y0,zBot],[x1,y0,zBot],[x1,my,zTop],[x0,my,zTop]],TILE[2])+pg([[x0,my,zTop],[x1,my,zTop],[x1,y1,zBot],[x0,y1,zBot]],TILE[1]);
        const cols=kx*3+2;
        for(let i=1;i<cols;i++){ const x=x0+(x1-x0)*i/cols; s+=line([[x,my,zTop],[x,y1,zBot]],"#434d5b",1.4); }
        s+=cube(x0-2,my-4,zTop-2,x1-x0+4,8,7,TILE2);
      }
      return s;
    }
    if(k==="bracket"){
      const tiers=o.tiers??2, droop=o.droop||0, eave=o.eave??0.75, asm=o.asm||4;
      if(o.dapo!==undefined){
        // 주심포 vs 다포 비교 장면: 기둥 2개 + 공포 배치
        const px1=w*.18, px2=w*.82, ph=h*.54, cy=d*.5;
        s+=cube(0,0,0,w,d,7,STONE)+cyl(px1,cy,7,13,ph,W_OAK)+cyl(px2,cy,7,13,ph,W_OAK);
        // 창방·평방
        s+=cube(px1-16,cy-10,7+ph-8,px2-px1+32,20,11,W_PINE);
        const pos=o.dapo?[px1,px1+(px2-px1)*.33,px1+(px2-px1)*.67,px2]:[px1,px2];
        pos.forEach((bx,i)=>{
          const bm=o.dapo&&i>0&&i<3?W_SUN:W_OAK;
          s+=cube(bx-13,cy-12,7+ph+3,26,24,10,bm)+cube(bx-20,cy-15,7+ph+13,40,30,9,W_PINE)+cube(bx-24,cy-17,7+ph+22,48,34,8,bm);
        });
        // 위 도리와 처마
        s+=cube(4,cy-20,7+ph+30,w-8,40,12,TILE);
        return s;
      }
      // 단일 기둥 + 공포 + 내민 처마 확대
      const cx=w*.3, cy=d*.5, ph=h*.44, baseZ=7+ph;
      s+=cube(0,0,0,w,d,7,STONE)+cyl(cx,cy,7,14,ph,W_OAK);
      if(tiers>0&&asm>=1){
        // 주두
        s+=cube(cx-16,cy-16,baseZ,32,32,10,asm===1?W_SUN:W_OAK);
      }
      let topZ=baseZ+(tiers>0?10:0), reach=0;
      for(let t=1;t<=tiers;t++){
        if(asm<2) break;
        const span=26+t*26, armM=asm===2&&t===tiers?W_SUN:t%2?W_PINE:W_OAK;
        s+=cube(cx-span*.38,cy-10,topZ,span*1.12,20,9,armM);
        // 소로
        if(asm>=3){
          s+=cube(cx+span*.56,cy-7,topZ+9,12,14,6,asm===3?W_SUN:W_DARK)+cube(cx-span*.32,cy-7,topZ+9,12,14,6,W_DARK);
          topZ+=15;
        } else topZ+=9;
        reach=span*.7;
      }
      if(asm>=3&&tiers>0){
        // 외목도리
        s+=cube(cx+reach-6,cy-22,topZ-2,14,44,10,asm===3?W_SUN:W_DARK);
      }
      if(asm>=4){
        // 처마 서까래 + 기와 (droop 있으면 끝이 축 처짐)
        const ex0=cx-w*.26, ex1=cx+w*(.28+eave*.4), dz=-droop*30, zL=topZ+8, zR=topZ+8+dz;
        const rm=droop>.35?W_BAD:W_PINE;
        s+=pg([[ex0,cy-24,zL+10],[ex1,cy-24,zR+10],[ex1,cy+24,zR+10],[ex0,cy+24,zL+10]],TILE[0]);
        s+=pg([[ex0,cy+24,zL+10],[ex1,cy+24,zR+10],[ex1,cy+24,zR],[ex0,cy+24,zL]],rm[1]);
        s+=pg([[ex1,cy+24,zR+10],[ex1,cy-24,zR+10],[ex1,cy-24,zR],[ex1,cy+24,zR]],TILE[2]);
      }
      return s;
    }
    // kind === "tile": 기와 지붕 단면 + 경사 + 진흙 + 막새 + 빗물
    const pitch=o.pitch??0.45, mud=o.mud??0.35, rows=o.rows||4, rCnt=o.rafterCnt||4, hi=o.hi||"";
    const zBot=18, zTop=zBot+22+pitch*62, mudH=mud*20;
    const zAt=y=>zTop+(zBot-zTop)*(y/d);
    // 1. 서까래
    for(let i=0;i<rCnt;i++){
      const rx=12+(w-24)*(rCnt===1?.5:i/(rCnt-1)), rm=o.bad?W_BAD:W_OAK, sag=o.bad?9:0;
      s+=pg([[rx-5,0,zTop-8],[rx+5,0,zTop-8],[rx+5,d,zBot-8-sag],[rx-5,d,zBot-8-sag]],rm[0]);
      s+=pg([[rx+5,0,zTop-8],[rx+5,d,zBot-8-sag],[rx+5,d,zBot-16-sag],[rx+5,0,zTop-16]],rm[2]);
      s+=pg([[rx-5,d,zBot-8-sag],[rx+5,d,zBot-8-sag],[rx+5,d,zBot-16-sag],[rx-5,d,zBot-16-sag]],rm[1]);
    }
    // 2. 진흙 깔개 (알매흙)
    if(mudH>1){
      const cm=hi==="mud"?W_SUN:CLAY;
      s+=pg([[4,0,zTop+mudH],[w-4,0,zTop+mudH],[w-4,d,zBot+mudH],[4,d,zBot+mudH]],cm[0]);
      s+=pg([[4,d,zBot+mudH],[w-4,d,zBot+mudH],[w-4,d,zBot],[4,d,zBot]],cm[1]);
      s+=pg([[w-4,d,zBot+mudH],[w-4,0,zTop+mudH],[w-4,0,zTop],[w-4,d,zBot]],cm[2]);
    }
    // 3. 암기와(오목 판) + 수기와(볼록 마루)
    const cw=(w-8)/rows, amM=hi==="am"?W_SUN:TILE, suM=hi==="su"?W_SUN:TILE2;
    for(let i=0;i<rows;i++){
      const x0=4+i*cw, x1=x0+cw;
      // 암기와 넓은 판
      s+=pg([[x0,0,zTop+mudH+3],[x1,0,zTop+mudH+3],[x1,d,zBot+mudH+3],[x0,d,zBot+mudH+3]],amM[0]);
      s+=pg([[x0,d,zBot+mudH+3],[x1,d,zBot+mudH+3],[x1,d,zBot+mudH],[x0,d,zBot+mudH]],amM[1]);
      // 수기와 덮개 (오른쪽 이음매)
      const sw=cw*.34, sx=x1-sw/2;
      if(i<rows-1){
        s+=pg([[sx,0,zTop+mudH+11],[sx+sw,0,zTop+mudH+11],[sx+sw,d,zBot+mudH+11],[sx,d,zBot+mudH+11]],suM[0]);
        s+=pg([[sx+sw,0,zTop+mudH+11],[sx+sw,d,zBot+mudH+11],[sx+sw,d,zBot+mudH+3],[sx+sw,0,zTop+mudH+3]],suM[2]);
        s+=pg([[sx,d,zBot+mudH+11],[sx+sw,d,zBot+mudH+11],[sx+sw,d,zBot+mudH+3],[sx,d,zBot+mudH+3]],suM[1]);
        if(o.maksae){
          const [mx,my]=P(sx+sw/2,d+2,zBot+mudH+7);
          s+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7.5" style="fill:${hi==="maksae"?"var(--sun)":"#d4c59e"}"/>`;
          s+=`<circle class="n" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.2" style="fill:#7c5a3a"/>`;
        }
      }
      // 빗물 줄기
      if(o.rain){
        const rx=x0+cw*.42;
        s+=line([[rx,d*.12,zAt(d*.12)+mudH+4],[rx,d*.95,zAt(d*.95)+mudH+4]],WAT[1],2.6);
        if(o.maksae) s+=line([[rx,d+4,zBot+mudH+2],[rx,d+14,zBot+mudH-10]],WAT[1],2.2);
      }
    }
    return s;
  };
  SIZE.oldbuild1Roof=[210,140,120];

  // 3. 주춧돌·그랭이질·기초 다지기 부품
  ART.oldbuild1Stone=(w,d,h,o)=>{
    const k=o.kind||"stone"; let s="";
    if(k==="ground"){
      const ly=o.layers||4, st=o.settle||0, baseH=14, tot=ly*baseH;
      const pal=[SOIL,STONE,CLAY,STONE];
      s+=cube(0,0,0,w,d,10,SOIL);
      for(let i=0;i<ly;i++){
        const dip=st*(i===ly-1?10:4);
        s+=cube(6,6,10+i*baseH-dip*.3,w-12,d-12,baseH-1,pal[i%4]);
      }
      // 위 주춧돌+기둥
      const dz=st*12;
      s+=cube(w*.26,d*.26,10+tot-dz,w*.48,d*.48,14,STONE);
      s+=cyl(w*.5,d*.5,24+tot-dz,w*.14,h*.42,st>.5?W_BAD:W_OAK);
      if(o.ram){
        s+=cyl(w*.82,d*.24,10+tot+14,10,16,W_SUN)+line([[w*.82,d*.24,10+tot+30],[w*.82,d*.24,10+tot+58]],"#7c5a3a",3.5);
      }
      return s;
    }
    // kind === "stone"
    const hasStone=o.hasStone??1, rough=o.rough??0, wet=o.wet||0, lift=(o.lift||0)*30, shift=(o.shift||0)*18, hasPost=o.hasPost??1, sh=h*.34;
    // 땅 + 습기
    s+=cube(0,0,0,w,d,10,SOIL);
    if(wet>.05) s+=onT(6,6,w-12,d-12,10.5,`rgba(78,166,219,${(.2+.45*wet).toFixed(2)})`,NOL);
    let topZ=10;
    if(hasStone){
      if(rough){
        // 덤벙주초 (자연석 울퉁불퉁)
        const x0=w*.14, x1=w*.86, y0=d*.16, y1=d*.84, z1=10+sh*.7, z2=10+sh*1.12, z3=10+sh*.82;
        s+=pg([[x0,y0,z1],[w*.52,y0,z2],[x1,y0,z3],[x1,y1,z1],[w*.48,y1,z2],[x0,y1,z3]],STONE[0]);
        s+=pg([[x0,y1,z3],[w*.48,y1,z2],[x1,y1,z1],[x1,y1,10],[x0,y1,10]],STONE[1]);
        s+=pg([[x1,y1,z1],[x1,y0,z3],[x1,y0,10],[x1,y1,10]],STONE[2]);
        topZ=10+sh*.92;
      } else {
        s+=cube(w*.16,d*.16,10,w*.68,d*.68,sh,STONE);
        topZ=10+sh;
      }
    }
    if(hasPost){
      const px=w*.5+shift, py=d*.5, pr=Math.min(w,d)*.2, pz=topZ+lift, ph=h*.54;
      const pm=o.bad?W_BAD:!hasStone&&wet>.5?W_BAD:W_OAK;
      s+=cyl(px,py,pz,pr,ph,pm);
      if(!hasStone&&wet>.4){
        // 습기가 나무 밑동으로 올라옴
        s+=cyl(px,py,pz,pr+1,ph*.42,W_BAD);
      }
      if(rough&&o.carved){
        // 그랭이질로 돌 윤곽에 맞춰 깎인 밑동 강조선
        s+=line([[px-pr,py+pr*.5,pz+4],[px,py+pr*.5,pz+11],[px+pr,py+pr*.5,pz+2]],"var(--sun)",3);
      }
      if(o.pin){
        // 고정 쇠막대 (강한 지진 때 파손 표시)
        s+=cyl(px,py,topZ-4,5,14,o.bad?W_BAD:MAT.steel);
      }
      if(o.tool){
        // 그랭이 (두 다리 본뜨기 막대)
        s+=line([[px+pr+6,py,topZ],[px+pr+6,py,pz+12],[px+pr-2,py,pz+12]],"var(--sun-d)",3.2)+disc(px+pr-2,py,pz+12,3.5,"var(--bad)");
      }
    }
    return s;
  };
  SIZE.oldbuild1Stone=[120,120,96];
}

/* ═════════ 1. 못 없이 짜기 ═════════ */
const JOINT=(()=>{
  const CASES=[
    {t:"기둥과 보가 직각으로 만남",ans:1,jk:"lap",why:"각도를 두고 만나면 <b>맞춤</b>이에요."},
    {t:"짧은 도리 둘을 일자로 길게",ans:0,jk:"scarf",why:"길이 방향으로 길게 연결하면 <b>이음</b>이에요."},
    {t:"여러 나무가 입체로 얽힘",ans:2,jk:"wedge",why:"맞춤과 이음을 아우르는 말이 <b>짜임</b>이에요."}
  ];
  const SPOTS=[
    {t:"기둥과 보 만나기",s:"기둥·보",best:1,hint:"직각 자리엔 <b>장부맞춤</b>이 잘 버텨요."},
    {t:"짧은 도리 길게 잇기",s:"도리 잇기",best:0,hint:"길게 이을 땐 <b>반턱이음</b>으로 겹쳐 물려요."},
    {t:"당겨지는 창방 끝",s:"창방 끝",best:2,hint:"당기는 곳엔 끝이 넓은 <b>주먹장맞춤</b>이 안 빠져요."}
  ];
  const REGS=[
    ["한국 (한옥)","소나무의 자연스러운 굵기를 살리고, 굵은 장부와 쐐기로 뼈대를 짜요. 땅에는 그랭이질로 돌에 맞췄어요."],
    ["일본 (전통 목조)","각진 부재를 아주 정밀하게 깎아 길게 잇는 가네쓰기 같은 이음이 발달했어요. 잦은 지진에 대비해 유연하게 짜요."],
    ["서양 (목골조)","기둥과 보 사이에 비스듬한 가새(대각선 나무)를 많이 넣고, 나무못과 철물 띠를 함께 써서 틀어짐을 막아요."]
  ];
  const strength=ang=>{ const rad=ang*Math.PI/180, c=Math.cos(rad), sn=Math.sin(rad); return Math.round(100/(c*c+5*sn*sn)); };
  return {
    id:"joint",title:"못 없이 짜기",sub:"쇠못 대신 나무를 깎아 끼우면 흔들려도 더 오래 버텨요.",legend:EX,key:"결구 장부 장부구멍 맞춤 이음 짜임 쐐기 빗장 주먹장 나무결",
    init:()=>({step:0,fit:40,jcase:0,jname:1,lock:0,tug:0,ang:0,spot:0,pickJ:1,reg:0}),
    enter:S=>{ S.tug=0; },
    acts:{tug:S=>{ S.tug=S.tug?0:1; }},
    goals:[["쇠못을 덜 쓴 까닭",0],["장부와 장부구멍",1],["맞춤·이음·짜임 구분",2],["쐐기와 나무 결",3],["짜임 고르기와 세계 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["쇠못","녹슬고 헐거워짐",0],["나무 짜임","함께 숨 쉼",1]];
      if(s===1) return [["끼워 넣은 정도",S.fit+"%",1],["상태",S.fit===100?"딱 맞음":"틈이 남음",S.fit===100?1:0]];
      if(s===2) return [["고른 이름",["이음","맞춤","짜임"][S.jname],0],["판정",S.jname===CASES[S.jcase].ans?"맞아요!":"다시 골라요",1]];
      if(s===3) return [["잠금",["없음","빗장","주먹장+쐐기"][S.lock],0],["당겼을 때",!S.tug?"대기 중":S.lock?"버텨요":"빠져요!",1]];
      if(s===4) return [["힘 방향",S.ang+"°",0],["버티는 힘(예시)",strength(S.ang)+"%",1]];
      if(s===5) return [["선택",["반턱이음","장부맞춤","주먹장맞춤"][S.pickJ],0],["어울림",S.pickJ===SPOTS[S.spot].best?"딱 맞아요":"다시 봐요",1]];
      return [["지역",REGS[S.reg][0],1]];
    },
    steps:[
      {n:"못 없이",k:"개념",h:"쇠못은 귀하고 나무와 따로 놀아요",
       b:`<p>옛날에는 철이 귀해 큰 집 뼈대에 쇠못을 쓰기 어려웠어요. 나무는 계절마다 습기를 먹어 불고 줄어드는데, 쇠못은 녹슬고 구멍이 헐거워져요.</p><p>그래서 나무끼리 홈을 파서 끼우는 <b>결구</b>를 썼어요. 둘이 함께 움직이며 오래 버텨요.</p>`,
       r:`작은 문짝이나 판자에는 옛날에도 쇠못을 썼어요. 큰 힘을 받는 뼈대만 못 없이 짜 맞춰 튼튼하게 세웠어요.`,
       scene:()=>{ const a=part("oldbuild1Timber","na",-155,0,{w:150,d:50,h:48,kind:"beam",nail:1,crack:1,wood:"bad"}), b=part("oldbuild1Timber","jb",145,0,{w:165,d:50,h:48,kind:"joint",jkind:"tenon",pull:0}); return {B:[a,b],L:[above(a,"녹슬고 틈이 벌어짐",{tone:"bad"}),under(a,"쇠못으로 박음"),above(b,"나무끼리 꽉 물림",{tone:"ok"}),under(b,"못 없이 짜임")]}; }},
      {n:"장부와 구멍",k:"직접 해보기",h:"볼록한 장부를 오목한 구멍에 끼워요",
       b:`<p>블록이 돌기와 홈으로 붙듯, 볼록하게 깎은 끝이 <b>장부</b>, 파낸 자리가 <b>장부구멍</b>이에요.</p>`,
       c:S=>ctl(range("끼워 넣기","fit",S.fit,0,100,10,S.fit+"%","벌어짐","딱 맞음"))+`<p>${S.fit===100?"빈틈없이 맞물려 옆으로 밀려도 빠지지 않아요.":S.fit>=50?"거의 들어갔어요. 끝까지 밀어 보세요.":"슬라이더를 밀어 장부를 구멍에 끼워 보세요."}</p>`,
       r:`장부가 너무 짧으면 쉽게 빠지고, 구멍을 너무 크게 파면 기둥이 약해져요. 나무 굵기의 3분의 1쯤이 알맞아요.`,
       scene:S=>{ const j=part("oldbuild1Timber","jt",0,0,{w:220,d:62,h:58,kind:"joint",jkind:"tenon",pull:(100-S.fit)/100}); return {B:[j],L:[above(j,S.fit===100?"단단히 맞물림!":"볼록한 장부",{tone:S.fit===100?"ok":"sun"}),under(j,"오목한 장부구멍")],W:S.fit<100?[{p:[[-60,-52,25],[30,-52,25]],tone:"sun",arrow:1,over:1}]:[]}; }},
      {n:"이름 맞추기",k:"직접 해보기",h:"맞춤·이음·짜임을 구분해 봐요",
       b:`<p>나무가 만나는 방향에 따라 이름이 달라요. 장면에 맞는 이름을 골라 보세요.</p>`,
       c:S=>{ const cs=CASES[S.jcase], ok=S.jname===cs.ans; return ctl(picks("장면 고르기","jcase",["직각","일자로","입체로"],S.jcase)+picks("알맞은 이름은?","jname",["이음","맞춤","짜임"],S.jname))+`<p>${ok?`<b>정답!</b> ${cs.why}`:`아쉬워요. ${cs.t}에 맞는 이름을 다시 골라요.`}</p>`; },
       r:`목수들은 ‘보를 맞춘다’, ‘도리를 잇는다’처럼 말만 들어도 방향을 바로 알아들어요.`,
       scene:S=>{ const cs=CASES[S.jcase], ok=S.jname===cs.ans, j=part("oldbuild1Timber","jt",0,0,{w:210,d:66,h:60,kind:"joint",jkind:cs.jk,pin:S.jcase===2?1:0,pull:0}); return {B:[j],L:[above(j,cs.t,{tone:"sun"}),under(j,ok?"맞아요!":"이름을 다시 골라요",{tone:ok?"ok":"bad"})]}; }},
      {n:"쐐기와 빗장",k:"직접 해보기",h:"빠지지 않게 쐐기와 빗장으로 잠가요",
       b:`<p>그냥 끼우기만 하면 양옆으로 당길 때 빠질 수 있어요. 구멍에 <b>빗장</b>이나 <b>쐐기</b>를 박으면 빠지지 않아요.</p>`,
       c:S=>ctl(picks("잠금 방식","lock",["그냥 끼우기","빗장 꽂기","주먹장+쐐기"],S.lock)+GAP+act("tug",S.tug?"당기는 힘 빼기":"양옆으로 당겨 보기"))+`<p>${!S.tug?"당겨 보기 단추를 눌러 얼마나 잘 버티는지 시험해 보세요.":S.lock===0?"잠금이 없어서 장부가 <b>그대로 빠져 버렸어요.</b>":S.lock===1?"가로지른 빗장이 걸려서 <b>빠지지 않고 버텨요.</b>":"끝이 넓은 주먹장에 쐐기까지 박아 당길수록 더 단단히 물려요."}</p>`,
       r:`주먹장은 끝이 주먹처럼 넓어 당기는 힘에 아주 강해요. 서양 목공에서는 도브테일이라고 불러요.`,
       scene:S=>{ const jk=["tenon","wedge","dovetail"][S.lock], pull=S.tug?(S.lock===0?.75:S.lock===1?.06:0):0, j=part("oldbuild1Timber","jt",0,0,{w:215,d:62,h:58,kind:"joint",jkind:jk,pin:S.lock>0?1:0,pull}); return {B:[j],L:[above(j,["잠금 없음","빗장 잠금","주먹장+쐐기"][S.lock],{tone:S.tug&&!S.lock?"bad":"sun"}),...(S.tug?[under(j,S.lock?"안 빠져요!":"빠졌어요!",{tone:S.lock?"ok":"bad"})]:[])],W:S.tug?[{p:[[-125,0,28],[-195,0,28]],tone:"bad",arrow:1,over:1},{p:[[125,0,28],[195,0,28]],tone:"bad",arrow:1,over:1}]:[]}; }},
      {n:"나무 결",k:"직접 해보기",h:"결 방향에 따라 버티는 힘이 달라요",
       b:`<p>나무는 빨대 다발처럼 결이 뻗어 있어요. 결을 따르면 단단하지만 <b>결을 가로지르면</b> 쉽게 갈라져요.</p>`,
       c:S=>{ const st=strength(S.ang); return ctl(range("힘 방향 각도","ang",S.ang,0,90,15,S.ang+"°","결 따라(0°)","결 가로(90°)"))+`<p>예시 힘 <b>${st}%</b>. ${S.ang<30?"결을 따라 밀어 주어 단단해요.":S.ang<60?"비스듬해져 버티는 힘이 줄었어요.":"결 사이를 벌려 <b>쩍 갈라지기 쉬워요.</b>"}</p>`; },
       r:`장부구멍은 결을 따라 길게 파고, 나무 끝에 너무 가깝지 않게 여유를 남겨요.`,
       scene:S=>{ const st=strength(S.ang), bad=S.ang>=60, t=part("oldbuild1Timber","wd",-110,0,{w:170,d:58,h:52,kind:"beam",gdir:S.ang>=45?"across":"along",crack:bad?1:0,wood:bad?"bad":"pine"}), b=part("bar","sb",170,0,{w:74,d:62,h:12+st*1.6,m:bad?"bad":st>60?"acc":"sun",grow:1}); const rad=S.ang*Math.PI/180; return {B:[t,b],L:[under(t,bad?"결 사이로 갈라짐!":"결이 힘을 버팀",{tone:bad?"bad":"ok"}),above(b,`버티는 힘 ${st}%`,{tone:bad?"bad":"sun"})],W:[{p:[[-110-Math.cos(rad)*95,0,28+Math.sin(rad)*75],[-110,0,28]],tone:bad?"bad":"sun",arrow:1,over:1}],V:[[170,0,185]]}; }},
      {n:"짜임 고르기",k:"직접 해보기",h:"자리에 맞는 짜임을 골라요",
       b:`<p>자리마다 받는 힘이 달라요. 힘에 딱 맞는 짜임을 골라 보세요.</p>`,
       c:S=>{ const sp=SPOTS[S.spot], ok=S.pickJ===sp.best; return ctl(picks("어디에 쓸까요?","spot",SPOTS.map(x=>x.s),S.spot)+picks("쓸 짜임","pickJ",["반턱","장부","주먹장"],S.pickJ))+`<p>${ok?`<b>잘 골랐어요!</b> ${sp.hint}`:`아쉬워요. ${sp.hint}`}</p>`; },
       r:`한옥 한 채에도 자리마다 10가지 넘는 짜임을 골라 써요.`,
       scene:S=>{ const sp=SPOTS[S.spot], ok=S.pickJ===sp.best, jk=["scarf","tenon","dovetail"][S.pickJ], j=part("oldbuild1Timber","jt",0,0,{w:210,d:64,h:58,kind:"joint",jkind:jk,pin:1,pull:ok?0:.35}); return {B:[j],L:[above(j,sp.t,{tone:"sun"}),under(j,ok?"힘에 딱 맞아요":"다른 짜임이 나아요",{tone:ok?"ok":"bad"})],W:S.spot===2?[{p:[[-120,0,28],[-185,0,28]],tone:"acc",arrow:1,over:1},{p:[[120,0,28],[185,0,28]],tone:"acc",arrow:1,over:1}]:S.spot===0?[{p:[[0,0,115],[0,0,64]],tone:"sun",arrow:1,over:1}]:[{p:[[-140,0,28],[140,0,28]],tone:"sun",over:1}]}; }},
      {n:"세계의 짜임",k:"직접 해보기",h:"한국·일본·서양은 나무를 어떻게 이었을까요?",
       b:`<p>나무로 집을 지은 곳마다 짜임이 조금씩 달라요. 각 지역의 특징을 눌러 견줘 보세요.</p>`,
       c:S=>ctl(picks("지역 고르기","reg",REGS.map(r=>r[0]),S.reg))+`<p>${REGS[S.reg][1]}</p>`,
       r:`세 곳 모두 나무 결을 살렸지만, 숲에서 자라는 나무 모양과 지진·기후에 따라 다른 쪽으로 발전했어요.`,
       scene:S=>{ const ks=["tenon","japan","euro"], ns=["한국","일본","서양"], B=ks.map((jk,i)=>part("oldbuild1Timber","rg"+i,-210+i*210,0,{w:150,d:54,h:50,kind:"joint",jkind:jk,pin:1,wood:i===S.reg?"sun":"pine"})); return {B,L:B.map((b,i)=>i%2?above(b,ns[i],{tone:i===S.reg?"sun":"mute"}):under(b,ns[i],{tone:i===S.reg?"sun":"mute"}))}; }}
    ]
  };
})();

/* ═════════ 2. 기둥과 보와 도리 ═════════ */
const FRAME=(()=>{
  const PARTS=["기둥","보","도리","서까래"], HINTS=["먼저 땅에서 무게를 받을 기둥을 세워야 해요.","기둥 위를 앞뒤로 건너는 보를 올려야 해요.","보를 좌우로 묶어 주는 도리를 얹어야 해요.","마지막으로 지붕 경사를 만드는 서까래를 올려요."];
  const sagMm=L=>2*Math.pow(L/2,4);
  const COLS=[
    ["민기둥","아래위 굵기가 똑같아요. 깎기 쉽지만 높이 서면 가운데가 살짝 오목해 보이는 착시가 생겨요."],
    ["민흘림","아래가 굵고 위로 갈수록 가늘어져요. 무게 중심이 아래에 있어 안정감이 커요."],
    ["배흘림","아래에서 3분의 1쯤이 가장 굵어요. 착시를 줄이고 튼튼해 보이며 부석사 무량수전이 유명해요."]
  ];
  const ROLES=[
    {t:"대들보",best:2,why:"지붕 무게를 가장 많이 받아 <b>아주 굵은 나무</b>가 필요해요."},
    {t:"기둥",best:1,why:"위 무게를 곧장 받쳐 <b>굵고 곧은 나무</b>가 알맞아요."},
    {t:"서까래",best:0,why:"여러 개를 촘촘히 얹어 <b>가늘고 긴 나무</b>를 써요."}
  ];
  const BLDGS=[["작은 살림집",3,1,"방과 마루가 나란히 놓인 단출한 3칸 집이에요."],["중간 한옥",4,2,"앞뒤로 2칸이라 방과 대청이 넉넉해져요."],["큰 절 법당",5,3,"정면 5칸처럼 홀수 칸으로 지어 가운데 불단 자리를 넓혀요."]];
  return {
    id:"frame",title:"기둥과 보와 도리",sub:"기둥이 버티고 보가 건너고 도리가 묶어야 지붕을 올릴 수 있어요.",legend:EX,key:"기둥 보 도리 서까래 칸 배흘림 민흘림 대들보",
    init:()=>({step:0,ord:0,hint:"",span:2.5,kx:3,ky:1,colT:2,role:0,woodPick:2,bldg:0}),
    enter:S=>{ S.ord=0; S.hint=""; },
    acts:{
      a0:S=>S.ord===0?(S.ord=1,S.hint=""):(S.hint=HINTS[S.ord]||""),
      a1:S=>S.ord===1?(S.ord=2,S.hint=""):(S.hint=HINTS[S.ord]||""),
      a2:S=>S.ord===2?(S.ord=3,S.hint=""):(S.hint=HINTS[S.ord]||""),
      a3:S=>S.ord===3?(S.ord=4,S.hint=""):(S.hint=HINTS[S.ord]||""),
      areset:S=>{ S.ord=0; S.hint=""; }
    },
    goals:[["뼈대가 서는 순서",0],["보 길이와 처짐",1],["칸 수와 집 크기",2],["배흘림과 나무 고르기",3],["큰 나무와 칸 수 세기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["올린 단계",`${S.ord} / 4`,1],["다음 순서",S.ord<4?PARTS[S.ord]:"완성!",0]];
      if(s===1) return [["보 길이",S.span.toFixed(1)+"m",0],["예시 처짐",num1(sagMm(S.span))+"mm",1]];
      if(s===2) return [["전체 칸 수",S.kx*S.ky+"칸",1],["필요한 기둥",(S.kx+1)*(S.ky+1)+"개",0]];
      if(s===3) return [["기둥 모양",COLS[S.colT][0],1]];
      if(s===4) return [["어울림",S.woodPick===ROLES[S.role].best?"딱 맞아요":"다시 골라요",1]];
      if(s===5) return [["대들보 소나무","약 100년+",1]];
      const b=BLDGS[S.bldg]; return [["집 크기",`정면 ${b[1]}칸 · 측면 ${b[2]}칸`,1],["기둥 수",(b[1]+1)*(b[2]+1)+"개",0]];
    },
    steps:[
      {n:"세우는 순서",k:"직접 해보기",h:"집 뼈대는 아래에서 위로 쌓아 올려요",
       b:`<p>한옥 뼈대는 아래가 위를 받치며 차례로 서요. 순서에 맞는 부재를 하나씩 눌러 뼈대를 완성해 보세요.</p>`,
       c:S=>ctl(`<div class="lb">차례대로 눌러 올리기</div><div class="picks">${PARTS.map((t,i)=>`<button type="button" data-act="a${i}" aria-pressed="${S.ord>i}">${t}</button>`).join("")}</div>${S.ord===4?GAP+act("areset","처음부터 다시",1):""}`)+`<p>${S.hint?`<b>순서가 달라요.</b> ${S.hint}`:S.ord===4?"<b>완성!</b> 기둥 → 보 → 도리 → 서까래 순으로 힘이 아래로 전해져요.":S.ord===0?"가장 먼저 땅에 세울 부재를 눌러 보세요.":`${PARTS[S.ord-1]}까지 올렸어요. 다음 부재를 골라 보세요.`}</p>`,
       r:`기둥은 세로, 보는 앞뒤 가로, 도리는 좌우 가로, 서까래는 지붕 경사를 따라 얹혀요.`,
       scene:S=>{ const hi=["","post","beam","dori","rafter"][S.ord], f=part("oldbuild1Roof","fr",0,0,{w:240,d:150,h:135,kind:"frame",kan:2,dkan:1,lvl:S.ord,hi}); return {B:[f],L:[above(f,S.ord?`${PARTS.slice(0,S.ord).join(" → ")}`:"기단 위 빈 자리",{tone:S.ord===4?"ok":"sun"})]}; }},
      {n:"보의 처짐",k:"직접 해보기",h:"보가 길수록 가운데가 크게 처져요",
       b:`<p>두 기둥 위를 건너는 가로 나무가 <b>보</b>예요. 기둥 사이가 넓어질수록 더 크게 휘어요.</p>`,
       c:S=>{ const sg=sagMm(S.span), rt=Math.pow(S.span/2,4); return ctl(range("보 길이(기둥 간격)","span",S.span,2,5,.5,S.span.toFixed(1)+"m","2m","5m"))+`<p>예시 처짐 <b>${num1(sg)}mm</b>(2m의 <b>${num1(rt)}배</b>). ${S.span>=4?"가운데가 크게 처져 위험해요.":S.span>=3?"한옥 한 칸으로 알맞아요.":"짧아 단단하지만 방이 좁아요."}</p>`; },
       r:`길이가 2배면 처짐은 최대 16배까지 커져요.`,
       scene:S=>{ const dx=65+(S.span-2)*45, sg=Math.min(1,sagMm(S.span)/80), p1=part("oldbuild1Timber","p1",-dx,0,{w:36,d:36,h:96,kind:"post",shape:"cyl"}), p2=part("oldbuild1Timber","p2",dx,0,{w:36,d:36,h:96,kind:"post",shape:"cyl"}), bm={...part("oldbuild1Timber","bm",0,0,{w:dx*2+26,d:40,h:34,kind:"beam",sag:sg,wood:sg>.45?"bad":"pine"}),z:92}; return {B:[p1,p2,bm],L:[above(bm,`처짐 ${num1(sagMm(S.span))}mm`,{tone:sg>.45?"bad":"sun"}),under(p1,`간격 ${S.span.toFixed(1)}m`)],W:[{p:[[0,0,165],[0,0,126]],tone:sg>.45?"bad":"sun",arrow:1,over:1}],V:[[-215,0,0],[215,0,165]]}; }},
      {n:"칸 수 계산",k:"직접 해보기",h:"기둥 네 개가 만드는 공간이 한 칸이에요",
       b:`<p>기둥 사이가 <b>한 칸</b>이에요. 큰 집은 칸을 여러 개 이어 넓혀요.</p>`,
       c:S=>{ const tot=S.kx*S.ky, ps=(S.kx+1)*(S.ky+1), ar=tot*5.76; return ctl(range("정면 칸 수","kx",S.kx,1,5,1,S.kx+"칸","1칸","5칸")+range("옆면 칸 수","ky",S.ky,1,3,1,S.ky+"칸","1칸","3칸"))+`<p>총 <b>${tot}칸</b>, 기둥 <b>${ps}개</b>(2.4m 기준 예시 <b>${num1(ar)}㎡</b>).</p>`; },
       r:`‘아흔아홉 칸 집’은 방이 아니라 기둥 사이 칸을 모두 센 말이에요.`,
       scene:S=>{ const f=part("oldbuild1Roof","fr",0,0,{w:110+S.kx*44,d:85+S.ky*40,h:120,kind:"frame",kan:S.kx,dkan:S.ky,lvl:3}); return {B:[f],L:[above(f,`${S.kx}×${S.ky} = ${S.kx*S.ky}칸`,{tone:"sun"}),under(f,`기둥 ${(S.kx+1)*(S.ky+1)}개`)],V:[[-175,-105,0],[175,105,135]]}; }},
      {n:"배흘림 기둥",k:"직접 해보기",h:"가운데를 살짝 불룩하게 깎은 까닭",
       b:`<p>기둥을 곧게만 깎으면 멀리서 볼 때 가운데가 들어가 보이는 착시가 생겨요. 그래서 <b>배흘림</b>이나 <b>민흘림</b>으로 다듬었어요.</p>`,
       c:S=>ctl(picks("기둥 모양","colT",COLS.map(c=>c[0]),S.colT))+`<p>${COLS[S.colT][1]}</p>`,
       r:`고대 그리스 신전의 엔타시스 기둥도 같은 착시를 줄이려고 가운데를 살짝 부풀렸어요.`,
       scene:S=>{ const sh=["cyl","taper","entasis"][S.colT], c=part("oldbuild1Timber","cl",-55,0,{w:76,d:76,h:170,kind:"post",shape:sh,wood:"oak"}), p=part("person","pr",125,20,{h:64,m:"acc"}); return {B:[c,p],L:[above(c,COLS[S.colT][0],{tone:"sun"}),under(p,"사람 키 비교")]}; }},
      {n:"나무 고르기",k:"직접 해보기",h:"자리에 맞는 나무를 골라요",
       b:`<p>무게를 많이 받는 곳일수록 더 굵고 단단한 나무를 써요.</p>`,
       c:S=>{ const rl=ROLES[S.role], ok=S.woodPick===rl.best; return ctl(picks("어디에 쓸까요?","role",ROLES.map(r=>r.t),S.role)+picks("고른 나무","woodPick",["가늘고 김","굵고 곧음","아주 굵음"],S.woodPick))+`<p>${ok?`<b>딱 맞아요!</b> ${rl.why}`:`아쉬워요. ${rl.why}`}</p>`; },
       r:`옛 목수들은 산에서 나무를 베기 전부터 쓸 자리를 미리 정했어요.`,
       scene:S=>{ const ws=[[140,26,26],[135,44,44],[140,60,58]], nm=["가늘고 김","굵고 곧음","아주 굵음"], B=ws.map(([w,d,h],i)=>part("oldbuild1Timber","w"+i,-210+i*210,0,{w,d,h,kind:"beam",wood:i===S.woodPick?(S.woodPick===ROLES[S.role].best?"green":"bad"):"pine"})); return {B,L:[under(B[0],nm[0],{tone:S.woodPick===0?"sun":"mute"}),above(B[1],nm[1],{tone:S.woodPick===1?"sun":"mute"}),under(B[2],nm[2],{tone:S.woodPick===2?"sun":"mute"})]}; }},
      {n:"큰 나무",k:"개념",h:"굵은 소나무 한 그루는 백 년이 걸려요",
       b:`<p>기둥과 대들보에 쓸 만큼 굵은 소나무가 자라려면 <b>수십 년에서 백 년 넘게</b> 걸려요. 큰 나무가 귀하니 짧은 나무를 이어 쓰는 짜임이 꼭 필요했어요.</p><p>휘어진 나무도 버리지 않고 휘어진 쪽이 위로 가게 얹어 지붕 무게를 이기게 썼어요.</p>`,
       r:`조선 시대에는 궁궐을 지을 큰 소나무를 지키려고 특정 산에서 나무 베기를 법으로 막았어요.`,
       scene:()=>{ const yrs=[25,60,110], nm=["서까래 25년","기둥 60년","대들보 110년"], B=yrs.map((v,i)=>part("bar","y"+i,-230+i*125,0,{w:64,d:56,h:v*1.4,m:i===2?"sun":"acc",grow:1,delay:i*50})), cb=part("oldbuild1Timber","cb",215,0,{w:150,d:46,h:40,kind:"beam",sag:-.45,wood:"oak"}); return {B:[...B,cb],L:[above(B[0],nm[0],{tone:"mute"}),under(B[1],nm[1]),above(B[2],nm[2],{tone:"sun"}),under(cb,"휜 나무 보 활용")]}; }},
      {n:"집 크기 읽기",k:"직접 해보기",h:"정면 몇 칸, 측면 몇 칸으로 크기를 말해요",
       b:`<p>옛 건축은 제곱미터 대신 <b>정면 몇 칸, 측면 몇 칸</b>으로 크기를 적었어요. 정면은 가운데를 중심으로 삼기 좋아 홀수 칸이 많아요.</p>`,
       c:S=>{ const b=BLDGS[S.bldg]; return ctl(picks("건물 골라 보기","bldg",BLDGS.map(x=>x[0]),S.bldg))+`<p>정면 <b>${b[1]}칸</b>, 측면 <b>${b[2]}칸</b>(총 ${b[1]*b[2]}칸). ${b[3]}</p>`; },
       r:`경복궁 근정전은 정면 5칸, 측면 5칸이에요. 칸 수만 들어도 건물의 뼈대 규모를 짐작할 수 있어요.`,
       scene:S=>{ const b=BLDGS[S.bldg], f=part("oldbuild1Roof","fr",0,0,{w:125+b[1]*36,d:90+b[2]*34,h:132,kind:"frame",kan:b[1],dkan:b[2],lvl:5}); return {B:[f],L:[above(f,`${b[0]} (${b[1]}×${b[2]}칸)`,{tone:"sun"}),under(f,`기둥 ${(b[1]+1)*(b[2]+1)}개`)]}; }}
    ]
  };
})();

/* ═════════ 3. 공포와 처마 ═════════ */
const BRACKET=(()=>{
  const REACH=[0.6,1.05,1.5,1.95], PIECES=[0,4,9,16];
  const ASMS=[
    ["주두","기둥 맨 위에 얹는 네모 받침이에요. 위에서 오는 무게를 먼저 넓게 받아요."],
    ["첨차와 살미","가로·세로로 엇갈려 끼워 팔을 바깥 처마 쪽으로 뻗어 내밀어요."],
    ["소로와 외목도리","작은 받침(소로) 위에 바깥쪽 가로보(도리)를 얹어 처마를 받칠 자리를 만들어요."],
    ["서까래와 처마","길게 내민 처마 무게가 공포 여러 갈래를 타고 기둥으로 안전하게 내려가요."]
  ];
  return {
    id:"bracket",title:"공포와 처마",sub:"길게 내민 처마 무게를 여러 팔로 나누어 기둥으로 보내요.",legend:EX,key:"공포 처마 주심포 다포 출목 주두 첨차 살미 소로",
    init:()=>({step:0,ov:120,hasB:0,btype:0,bguess:0,wRoof:1200,nB:3,tiers:2,asm:0}),
    enter:S=>{ S.asm=0; },
    acts:{nextAsm:S=>{ S.asm=(S.asm+1)%4; }},
    goals:[["긴 처마가 처지는 이유",0],["공포가 힘을 나누는 길",1],["주심포와 다포 구분",2],["처마 무게 나누기와 층수",3],["균형과 공포 조립",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["처마 내밀기",(S.ov/100).toFixed(1)+"m",0],["꺾임 힘(예시)",num(S.ov*S.ov/160)+"단위",1]];
      if(s===1) return [["공포",S.hasB?"있음":"없음",0],["처마 상태",S.hasB?"수평 유지":"끝이 처짐",1]];
      if(s===2) return [["건물 방식",S.btype?"다포":"주심포",0],["판정",S.bguess===S.btype?"맞아요!":"다시 봐요",1]];
      if(s===3){ const per=S.wRoof/S.nB; return [["공포 하나 부담",num(per)+"kg",1],["상태",per>400?"너무 무거움":"안정적",per>400?1:0]]; }
      if(s===4) return [["공포 층수",S.tiers?S.tiers+"단":"없음",0],["받치는 처마",REACH[S.tiers].toFixed(2)+"m",1]];
      if(s===5) return [["균형 원리","시소처럼 안쪽이 누름",1]];
      return [["조립 단계",`${S.asm+1} / 4`,1],["부품",ASMS[S.asm][0],0]];
    },
    steps:[
      {n:"긴 처마",k:"직접 해보기",h:"처마를 길게 빼면 끝이 축 처져요",
       b:`<p>비를 막으려 지붕을 밖으로 뺀 부분이 <b>처마</b>예요. 받침 없이 멀리 내밀면 끝이 꺾이려 해요.</p>`,
       c:S=>{ const mom=Math.round(S.ov*S.ov/160); return ctl(range("처마 내밀기","ov",S.ov,40,180,20,(S.ov/100).toFixed(1)+"m","0.4m","1.8m"))+`<p>꺾임 힘(예시) <b>${mom}</b>. ${S.ov<=80?"짧아 기둥만으로 버텨요.":S.ov<=120?"끝이 슬슬 처지기 시작해요.":"지렛대처럼 꺾는 힘이 크게 커졌어요."}</p>`; },
       r:`팔을 길게 뻗고 무거운 가방을 들면 어깨가 훨씬 아픈 것과 같아요.`,
       scene:S=>{ const dr=Math.max(0,(S.ov-80)/100), b=part("oldbuild1Roof","bk",0,0,{w:220,d:110,h:150,kind:"bracket",tiers:0,eave:(S.ov-40)/140,droop:dr}); return {B:[b],L:[above(b,dr>.3?"처마 끝이 축 처져요!":"짧아서 버텨요",{tone:dr>.3?"bad":"ok"}),under(b,`내밀기 ${(S.ov/100).toFixed(1)}m`)],W:[{p:[[25+S.ov*.42,0,155],[25+S.ov*.42,0,105-dr*24]],tone:dr>.3?"bad":"sun",arrow:1,over:1}]}; }},
      {n:"공포의 일",k:"직접 해보기",h:"공포가 처마 무게를 갈라 기둥으로 보내요",
       b:`<p>기둥 위에서 나무 조각을 팔처럼 겹겹이 짜 올린 구조가 <b>공포</b>예요. 처마 무게를 여러 갈래로 받아 기둥 가운데로 모아 줘요.</p>`,
       c:S=>ctl(picks("공포 끼워 보기","hasB",["공포 없음","공포 끼우기"],S.hasB))+`<p>${S.hasB?"처마 무게가 공포 팔을 따라 <b>기둥 중심으로 부드럽게 모여요.</b> 긴 처마도 수평으로 서요.":"공포가 없으니 긴 처마 무게가 한 점에 쏠려 끝이 아래로 꺾여요."}</p>`,
       r:`공포는 화려한 장식처럼 보이지만, 본래 무거운 기와 처마를 받치는 힘 나누기 장치예요.`,
       scene:S=>{ const b=part("oldbuild1Roof","bk",0,0,{w:220,d:110,h:155,kind:"bracket",tiers:S.hasB?2:0,eave:.85,droop:S.hasB?0:.75}); return {B:[b],L:[above(b,S.hasB?"힘이 갈라져 내려옴":"한곳에 쏠려 처짐",{tone:S.hasB?"ok":"bad"}),under(b,S.hasB?"공포가 처마 받침":"공포 없음")],W:S.hasB?[{p:[[72,0,132],[28,0,98],[-44,0,65]],tone:"sun",arrow:1,over:1,flow:go2(1.4,"sun",2)},{p:[[18,0,132],[-44,0,82],[-44,0,42]],tone:"sun",arrow:1,over:1}]:[{p:[[78,0,135],[78,0,78]],tone:"bad",arrow:1,over:1}]}; }},
      {n:"주심포·다포",k:"직접 해보기",h:"기둥 위에만 둘까, 사이에도 둘까?",
       b:`<p>공포를 기둥 위에만 얹으면 <b>주심포</b>, 기둥과 기둥 사이에도 얹으면 <b>다포</b>예요. 그림을 보고 자리를 맞혀 보세요.</p>`,
       c:S=>{ const ok=S.bguess===S.btype; return ctl(picks("관찰할 건물","btype",["주심포 건물","다포 건물"],S.btype)+GAP+picks("공포는 어디에 있나요?","bguess",["기둥 위에만","기둥 위와 사이 모두"],S.bguess))+`<p>${ok?`<b>정답!</b> ${S.btype?"다포는 기둥 사이에도 공포를 촘촘히 얹어 더 무거운 지붕을 받쳐요.":"주심포는 기둥 위에만 공포를 얹어 간결하고 담백해요."}`:"그림의 기둥 사이 빈칸을 다시 살펴보세요."}</p>`; },
       r:`부석사 무량수전은 주심포, 경복궁 근정전과 숭례문은 다포 방식이에요.`,
       scene:S=>{ const b=part("oldbuild1Roof","dp",0,0,{w:250,d:110,h:150,kind:"bracket",dapo:S.btype}); return {B:[b],L:[above(b,S.btype?"기둥 위 + 사이에도 공포":"기둥 위에만 공포",{tone:"sun"}),under(b,S.bguess===S.btype?"잘 구분했어요!":"그림을 보고 골라요",{tone:S.bguess===S.btype?"ok":"mute"})]}; }},
      {n:"무게 나누기",k:"직접 해보기",h:"공포가 많을수록 한 자리가 가벼워요",
       b:`<p>처마 무게를 공포 여러 곳이 나눠 받아요. 한 곳이 짊어지는 짐을 계산해 보세요.</p>`,
       c:S=>{ const per=S.wRoof/S.nB; return ctl(range("처마 무게(예시)","wRoof",S.wRoof,600,1800,200,num(S.wRoof)+"kg","600kg","1,800kg")+pickN("공포 수","nB",[2,3,4,6],S.nB,"곳"))+`<p>한 곳당 <b>${num(per)}kg</b>. ${per>400?"400kg을 넘어 무거워요. 공포를 늘려 보세요.":"무게가 고루 나뉘어 안정적이에요."}</p>`; },
       r:`큰 궁궐의 겹처마도 다포로 무게를 잘게 나눠 버텨요.`,
       scene:S=>{ const per=S.wRoof/S.nB, bad=per>400, top=part("pack","rf",0,-130,{w:150,d:62,h:38,m:bad?"bad":"sun",text:num(S.wRoof)+"kg"}), sp=S.nB===6?72:S.nB===4?100:130, B=seq(S.nB,i=>part("bar","br"+i,(i-(S.nB-1)/2)*sp,70,{w:46,d:46,h:12+per*.22,m:bad?"bad":"acc",grow:1})); return {B:[top,...B],L:[above(top,`처마 무게 ${num(S.wRoof)}kg`,{tone:"sun"}),{id:"p0",x:0,y:125,z:0,dy:34,text:`한 곳당 ${num(per)}kg`,tone:bad?"bad":"ok"}],W:B.map(b=>({...link(top,b,{at:-30}),flow:go2(1.5,bad?"bad":"sun",1)})),V:[[-210,-150,0],[210,120,160]]}; }},
      {n:"공포 층수",k:"직접 해보기",h:"공포를 쌓을수록 처마가 더 나가요",
       b:`<p>공포가 밖으로 한 걸음씩 뻗는 것을 <b>출목</b>이라 해요. 층을 올릴수록 처마를 더 멀리 받쳐요.</p>`,
       c:S=>ctl(range("공포 층수","tiers",S.tiers,0,3,1,S.tiers?S.tiers+"단":"없음","없음","3단"))+`<p>예시 처마 <b>${REACH[S.tiers].toFixed(2)}m</b>. ${S.tiers===0?"공포가 없으면 길게 빼기 어려워요.":`조각이 약 ${PIECES[S.tiers]}개 쓰여요. 안쪽 균형도 중요해요.`}</p>`,
       r:`바깥이 길어질수록 안쪽도 길게 뻗어 시소처럼 균형을 잡아요.`,
       scene:S=>{ const bk=part("oldbuild1Roof","bk",-95,0,{w:205,d:105,h:155,kind:"bracket",tiers:S.tiers,eave:.25+S.tiers*.25,droop:0}), br=part("bar","rb",195,0,{w:70,d:60,h:25+REACH[S.tiers]*68,m:"sun",grow:1}); return {B:[bk,br],L:[under(bk,S.tiers?`공포 ${S.tiers}단`:"공포 없음"),above(br,`처마 ${REACH[S.tiers].toFixed(2)}m`,{tone:"sun"})],V:[[195,0,175]]}; }},
      {n:"안쪽 균형",k:"개념",h:"안쪽 지붕 무게가 바깥 처마를 잡아당겨요",
       b:`<p>처마가 밖으로 길게 나오면 지붕 끝이 아래로 쏠려요. 이때 지붕 안쪽의 서까래와 대들보 무게가 시소 반대편처럼 <b>안에서 눌러 줘</b> 균형을 잡아요.</p><p>처마 곡선으로 계절 햇빛을 조절하는 원리와 바닥을 데우는 온돌은 <b>‘옛날 기술’</b> 앱에서 자세히 배워요.</p>`,
       r:`공포는 밖으로 뻗는 팔, 안쪽 지붕 무게는 그 팔이 뒤집히지 않게 눌러 주는 추 역할을 해요.`,
       scene:()=>{ const p=part("oldbuild1Timber","pt",0,0,{w:44,d:44,h:94,kind:"post",shape:"cyl",wood:"oak"}), bm={...part("oldbuild1Timber","bm",0,0,{w:290,d:44,h:32,kind:"beam",wood:"pine"}),z:92}, w1={...part("pack","w1",-105,0,{w:64,d:48,h:40,m:"acc",text:"안쪽"}),z:124}, w2={...part("pack","w2",105,0,{w:64,d:48,h:40,m:"sun",text:"처마"}),z:124}; return {B:[p,bm,w1,w2],L:[above(w1,"안쪽 무게가 누름"),above(w2,"바깥 처마 무게",{tone:"sun"}),under(p,"기둥이 받침점")],W:[{p:[[-105,0,195],[-105,0,165]],tone:"acc",arrow:1,over:1},{p:[[105,0,195],[105,0,165]],tone:"sun",arrow:1,over:1}]}; }},
      {n:"공포 조립",k:"직접 해보기",h:"공포 모형을 아래부터 차례로 짜 봐요",
       b:`<p>공포도 못 없이 작은 나무 조각을 층층이 끼워 맞춰요. 아래부터 한 단계씩 올려 완성되는 순서를 보세요.</p>`,
       c:S=>ctl(picks("조립 순서","asm",["1. 주두","2. 첨차·살미","3. 소로·도리","4. 서까래"],S.asm)+GAP+act("nextAsm",S.asm<3?"다음 부품 끼우기 →":"처음부터 다시",1))+`<p><b>${ASMS[S.asm][0]}</b>: ${ASMS[S.asm][1]}</p>`,
       r:`부품이 서로 맞물려 있어 지진이 나면 미세하게 비벼지며 흔들림을 줄이는 데도 도움이 돼요.`,
       scene:S=>{ const bk=part("oldbuild1Roof","bk",0,0,{w:220,d:110,h:155,kind:"bracket",tiers:2,eave:.8,asm:S.asm+1}); return {B:[bk],L:[above(bk,`${S.asm+1}단계: ${ASMS[S.asm][0]}`,{tone:S.asm===3?"ok":"sun"})]}; }}
    ]
  };
})();

/* ═════════ 4. 기와 지붕 ═════════ */
const TILEROOF=(()=>{
  const RAF=[{n:2,t:"넓게 (2개)"},{n:4,t:"보통 (4개)"},{n:6,t:"촘촘히 (6개)"}];
  const TPARTS=[
    ["둘 다 맞물림","암기와가 빗물을 모아 흘려보내고, 수기와가 암기와 사이 틈을 덮어 물이 새지 않게 막아요."],
    ["암기와 (물길)","넓고 살짝 오목해서 지붕에 떨어진 빗물을 한 줄기로 모아 처마로 흘려보내요."],
    ["수기와 (틈 덮개)","반원 모양으로 둥글어 두 암기와가 만나는 틈 위를 덮어 빗물이 스며드는 것을 막아요."]
  ];
  return {
    id:"tileroof",title:"기와 지붕",sub:"무거운 기와와 흙이 뼈대를 눌러 주고, 경사와 홈으로 비를 막아요.",legend:EX,key:"기와 암기와 수기와 알매흙 진흙 서까래 막새 지붕경사",
    init:()=>({step:0,area:60,tw:0,pitch:25,tpart:0,mud:10,raf:1,mk:1}),
    goals:[["무거운 지붕의 이점",0],["기와 전체 무게 계산",1],["경사와 기와 맞물림",2],["진흙 깔개와 서까래",4],["막새와 빗물 막기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지붕 무게의 힘","뼈대를 지그시 누름",1]];
      if(s===1){ const n=S.area*35, kg=n*(S.tw?3.5:2.5); return [["기와 수(예시)",num(n)+"장",0],["전체 무게",num1(kg/1000)+"톤",1]]; }
      if(s===2) return [["지붕 기울기",S.pitch+"°",0],["물 빠짐",S.pitch<20?"느림 (스며듦)":S.pitch<=35?"알맞음":"매우 빠름",1]];
      if(s===3) return [["관찰",TPARTS[S.tpart][0],1]];
      if(s===4){ const kg=S.mud*17*50; return [["흙 두께",S.mud+"cm",0],["50㎡ 흙 무게(예시)",num1(kg/1000)+"톤",1]]; }
      if(s===5){ const per=1200/RAF[S.raf].n; return [["서까래 한 개 부담",num(per)+"kg",1],["상태",per>350?"휘어 위험":"안정적",per>350?1:0]]; }
      return [["막새",S.mk?"있음":"없음",0],["처마 끝",S.mk?"흙·나무 보호":"빗물 스며듦",1]];
    },
    steps:[
      {n:"무거운 이점",k:"개념",h:"지붕이 무거워야 나무 뼈대가 더 단단해요",
       b:`<p>기와 지붕은 얼핏 너무 무거워 보여요. 하지만 못 없이 끼워 맞춘 나무 뼈대는 위에서 <b>지그시 눌러 줘야</b> 이음새가 꽉 물려요.</p><p>태풍이 불 때 지붕이 들려 날아가는 것도 이 무게가 막아 줘요.</p>`,
       r:`물론 지나치게 무거우면 보가 처져요. 뼈대가 버틸 만큼만 알맞게 얹는 균형이 중요해요.`,
       scene:()=>{ const h=part("oldbuild1Roof","ho",0,0,{w:230,d:150,h:140,kind:"frame",kan:2,dkan:1,lvl:5}); return {B:[h],L:[above(h,"지붕 무게가 뼈대를 꾹 눌러 줌",{tone:"sun"}),under(h,"이음새가 단단히 물림",{tone:"ok"})],W:[{p:[[-60,0,175],[-60,0,120]],tone:"sun",arrow:1,over:1,flow:go2(1.6,"sun",1)},{p:[[60,0,175],[60,0,120]],tone:"sun",arrow:1,over:1,flow:go2(1.6,"sun",1)},{p:[[-195,30,110],[-125,30,110]],tone:"acc",arrow:1,over:1}]}; }},
      {n:"기와 무게",k:"직접 해보기",h:"기와 한 장은 가볍지만 모이면 몇 톤이에요",
       b:`<p>기와는 겹쳐 깔아 1㎡마다 예시로 <b>35장</b>쯤 들어요. 지붕 전체 무게를 계산해 보세요.</p>`,
       c:S=>{ const n=S.area*35, w1=S.tw?3.5:2.5, kg=n*w1, ton=kg/1000; return ctl(range("지붕 넓이(예시)","area",S.area,30,120,15,S.area+"㎡","30㎡","120㎡")+picks("한 장 무게","tw",["2.5kg","3.5kg"],S.tw))+`<p>${num(n)}장 = <b>${num(kg)}kg (약 ${num1(ton)}톤)</b>. 승용차 <b>${num1(ton/1.5)}대</b> 무게예요.</p>`; },
       r:`기와 아래 흙 무게까지 더하면 지붕 무게는 훨씬 커져요.`,
       scene:S=>{ const ton=S.area*35*(S.tw?3.5:2.5)/1000, t=part("oldbuild1Roof","tl",-110,0,{w:190,d:130,h:115,kind:"tile",rows:4,pitch:.45,mud:.3}), b=part("bar","wb",180,0,{w:76,d:64,h:14+ton*11,m:ton>10?"bad":"sun",grow:1}); return {B:[t,b],L:[under(t,`기와 ${num(S.area*35)}장`),above(b,`약 ${num1(ton)}톤`,{tone:ton>10?"bad":"sun"})],V:[[180,0,195]]}; }},
      {n:"지붕 경사",k:"직접 해보기",h:"지붕이 너무 완만하면 빗물이 스며들어요",
       b:`<p>기와는 겹쳐 놓은 것이라 틈이 있어요. 빗물이 틈으로 거슬러 들어가지 않게 <b>알맞은 경사</b>로 빨리 흘려보내야 해요.</p>`,
       c:S=>ctl(range("지붕 기울기","pitch",S.pitch,10,45,5,S.pitch+"°","완만(10°)","가파름(45°)"))+`<p>${S.pitch<20?"너무 완만해 빗물이 천천히 흐르다 <b>기와 틈으로 스며들기 쉬워요.</b>":S.pitch<=35?"빗물이 빠르게 흘러내리고 기와도 미끄러지지 않아 알맞아요.":"물은 아주 빨리 빠지지만 기와가 흘러내리지 않게 잘 고정해야 해요."}</p>`,
       r:`한옥 지붕은 위쪽은 가파르게 해 물을 빨리 모으고, 아래 처마는 살짝 완만하게 펴서 빗물을 멀리 떨궈요.`,
       scene:S=>{ const p=(S.pitch-10)/35, slow=S.pitch<20, t=part("oldbuild1Roof","tl",0,0,{w:220,d:150,h:135,kind:"tile",rows:4,pitch:p,mud:.35,rain:1}); return {B:[t],L:[above(t,slow?"빗물이 고여 스며듦!":S.pitch>35?"매우 가파름":"물 빠짐 알맞음",{tone:slow?"bad":S.pitch>35?"sun":"ok"}),under(t,`기울기 ${S.pitch}°`)],W:[{p:[[0,-55,58+p*58],[0,75,38]],tone:slow?"bad":"acc",arrow:1,over:1,flow:go2(slow?3.4:1.1,"acc",2)}]}; }},
      {n:"암·수기와",k:"직접 해보기",h:"넓은 암기와가 물을 모으고 수기와가 틈을 덮어요",
       b:`<p>지붕에는 두 모양의 기와를 번갈아 깔아요. 넓고 오목한 <b>암기와</b>와 둥근 <b>수기와</b>가 어떻게 맞물리는지 보세요.</p>`,
       c:S=>ctl(picks("강조해서 보기","tpart",["둘 다 보기","암기와","수기와"],S.tpart))+`<p><b>${TPARTS[S.tpart][0]}</b>: ${TPARTS[S.tpart][1]}</p>`,
       r:`암기와는 아래에서 위로 겹쳐 깔아야 윗장 물이 아랫장 위로 자연스럽게 흘러내려요.`,
       scene:S=>{ const hi=["","am","su"][S.tpart], t=part("oldbuild1Roof","tl",0,0,{w:230,d:150,h:130,kind:"tile",rows:4,pitch:.45,mud:.25,hi,rain:1}); return {B:[t],L:[above(t,"수기와 (틈 덮개)",{tone:S.tpart===2?"sun":"mute"}),under(t,"암기와 (물길)",{tone:S.tpart===1?"sun":"mute"})]}; }},
      {n:"진흙 깔개",k:"직접 해보기",h:"기와 아래 흙이 고정과 단열을 도와요",
       b:`<p>서까래와 기와 사이에 <b>진흙(알매흙)</b>을 깔아 기와를 고정하고 곡선도 만들어요.</p>`,
       c:S=>{ const kg=S.mud*17*50, ton=kg/1000; return ctl(range("흙 층 두께(예시)","mud",S.mud,0,20,5,S.mud+"cm","없음","20cm"))+`<p>50㎡ 기준 <b>${num1(ton)}톤</b>. ${S.mud===0?"기와가 흔들리고 열기가 바로 들어와요.":S.mud<=10?"기와를 붙잡고 더위와 추위를 막아요.":"흙이 너무 두꺼워 <b>뼈대에 큰 짐</b>이 돼요."}</p>`; },
       r:`오래된 한옥 보수 때 두꺼운 흙 때문에 보가 처져 흙을 줄이기도 해요.`,
       scene:S=>{ const ton=S.mud*17*50/1000, t=part("oldbuild1Roof","tl",-100,0,{w:200,d:140,h:130,kind:"tile",rows:4,pitch:.42,mud:S.mud/20,hi:S.mud?"mud":""}), b=part("bar","mb",185,0,{w:72,d:60,h:10+ton*9,m:S.mud>10?"bad":"sun",grow:1}); return {B:[t,b],L:[under(t,`진흙 ${S.mud}cm`),above(b,`흙 ${num1(ton)}톤`,{tone:S.mud>10?"bad":"sun"})],V:[[185,0,185]]}; }},
      {n:"서까래 부담",k:"직접 해보기",h:"무거운 지붕을 서까래 여러 개가 나눠 받쳐요",
       b:`<p>기와와 흙 무게를 가장 먼저 받는 나무가 <b>서까래</b>예요. 한 칸 지붕 무게 1,200kg을 서까래가 나눠 받는 모습을 비교해 보세요.</p>`,
       c:S=>{ const n=RAF[S.raf].n, per=1200/n; return ctl(picks("서까래 간격","raf",RAF.map(r=>r.t),S.raf))+`<p>서까래 한 개가 <b>${num(per)}kg</b>을 받쳐요. ${per>350?"간격이 너무 넓어 서까래가 휘고 부러질 위험이 커요.":n===4?"무게를 알맞게 나눠 안정적으로 버텨요.":"아주 튼튼하지만 나무가 많이 들고 지붕도 조금 더 무거워져요."}</p>`; },
       r:`서까래는 둥근 나무를 껍질만 벗겨 쓰는 일이 많아요. 나무 결이 끊기지 않아 휨에 잘 버텨요.`,
       scene:S=>{ const n=RAF[S.raf].n, per=1200/n, bad=per>350, t=part("oldbuild1Roof","tl",-95,0,{w:205,d:140,h:130,kind:"tile",rows:4,pitch:.4,mud:.4,rafterCnt:n,bad:bad?1:0}), b=part("bar","rb",190,0,{w:70,d:60,h:12+per*.26,m:bad?"bad":"acc",grow:1}); return {B:[t,b],L:[under(t,`서까래 ${n}개`),above(b,`개당 ${num(per)}kg`,{tone:bad?"bad":"ok"})],V:[[190,0,185]]}; }},
      {n:"처마 막새",k:"직접 해보기",h:"처마 끝 막새가 흙을 막고 빗물을 끊어 줘요",
       b:`<p>처마 맨 끝 기와에는 마개인 <b>막새</b>를 달아요. 기와 속 흙이 비에 씻겨 나가고 처마 나무가 젖는 것을 막아 줘요.</p>`,
       c:S=>ctl(picks("처마 끝 마감","mk",["막새 없음","막새 끼우기"],S.mk))+`<p>${S.mk?"막새가 끝을 막아 흙을 지키고, 빗방울을 바깥으로 똑 떨어뜨려 서까래를 보호해요.":"끝이 뚫려 있어 비가 들이치면 속 흙이 씻겨 나가고 서까래 끝이 쉽게 썩어요."}</p>`,
       r:`수키와 끝의 둥근 수막새에는 연꽃이나 도깨비 무늬를 새겨 멋과 복을 기원하는 뜻도 담았어요.`,
       scene:S=>{ const t=part("oldbuild1Roof","tl",0,0,{w:225,d:145,h:130,kind:"tile",rows:4,pitch:.45,mud:.45,maksae:S.mk,hi:S.mk?"maksae":"",rain:1}); return {B:[t],L:[above(t,S.mk?"막새가 흙과 나무 보호":"끝이 뚫려 흙이 씻김",{tone:S.mk?"ok":"bad"}),under(t,S.mk?"빗물이 밖으로 똑 떨어짐":"서까래 끝이 젖음",{tone:S.mk?"sun":"bad"})]}; }}
    ]
  };
})();

/* ═════════ 5. 주춧돌과 그랭이질 ═════════ */
const GRENGI=(()=>{
  const GSTEPS=["기둥 세우기","선 긋기","선 따라 깎기","돌에 놓기"];
  const GHINTS=["먼저 돌 위에 기둥을 세워요.","그랭이로 기둥에 선을 그어요.","그린 선을 따라 밑동을 깎아요.","깎은 기둥을 돌에 내려놓아요."];
  const REPS=[
    ["기둥 전체 교체","멀쩡한 윗부분 옛 나무까지 버리게 되어 원래 재료와 역사적 흔적이 사라져요."],
    ["상한 부분만 잇기","<b>원칙에 맞아요!</b> 멀쩡한 옛 나무를 살리고, 썩은 밑동만 전통 이음으로 새 나무를 이어 붙여요."],
    ["시멘트로 덮기","시멘트가 습기를 가둬 안쪽 나무가 더 빨리 썩고 원래 모습도 크게 해쳐요."]
  ];
  const stress=(q,fix)=>Math.min(120,Math.round(q*(fix?13:6)));
  return {
    id:"grengi",title:"주춧돌과 그랭이질",sub:"나무 기둥을 돌 위에 올려 습기를 막고, 울퉁불퉁한 돌에 딱 맞춰 깎아요.",legend:EX,key:"주춧돌 그랭이질 덤벙주초 다듬은주초 습기 지진 달구질 문화재 보수",
    init:()=>({step:0,base:0,gord:0,ghint:"",stype:0,quake:6,fix:0,layers:3,rep:1}),
    enter:S=>{ S.gord=0; S.ghint=""; },
    acts:{
      g0:S=>S.gord===0?(S.gord=1,S.ghint=""):(S.ghint=GHINTS[S.gord]||""),
      g1:S=>S.gord===1?(S.gord=2,S.ghint=""):(S.ghint=GHINTS[S.gord]||""),
      g2:S=>S.gord===2?(S.gord=3,S.ghint=""):(S.ghint=GHINTS[S.gord]||""),
      g3:S=>S.gord===3?(S.gord=4,S.ghint=""):(S.ghint=GHINTS[S.gord]||""),
      greset:S=>{ S.gord=0; S.ghint=""; }
    },
    goals:[["기둥과 습기 막기",0],["그랭이질 순서",2],["덤벙주초와 다듬은 주초",3],["지진에 버티는 까닭",4],["기초 다지기와 문화재 보수",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주춧돌의 역할","무게를 땅에 넓게 퍼뜨림",1]];
      if(s===1) return [["받침",["없음","낮은 돌","높은 돌"][S.base],0],["기둥 밑동",S.base===0?"썩기 쉬움":S.base===1?"빗물 주의":"보송보송",1]];
      if(s===2) return [["그랭이질",`${S.gord} / 4단계`,1],["상태",S.gord===4?"빈틈없이 맞음":"작업 중",0]];
      if(s===3) return [["종류",S.stype?"다듬은 주초":"덤벙주초",1]];
      if(s===4){ const st=stress(S.quake,S.fix); return [["기둥 부담(예시)",st+"%",1],["결과",st>80?"밑동 파손!":"버텨요",st>80?1:0]]; }
      if(s===5){ const sk=[18,9,3,0][S.layers-1]; return [["다진 층",S.layers+"층",0],["예시 가라앉음",sk+"cm",1]]; }
      return [["보수 방법",REPS[S.rep][0],0],["원칙",S.rep===1?"원형 보존":"아쉬워요",1]];
    },
    steps:[
      {n:"기둥 밑자리",k:"개념",h:"집 전체 무게가 기둥을 타고 땅으로 모여요",
       b:`<p>지붕과 보와 기둥의 무게는 모두 기둥 맨 아래로 모여요. 기둥을 흙에 그대로 꽂으면 <b>땅속으로 푹 꺼지거나</b> 썩기 쉬워요.</p><p>그래서 넓고 단단한 돌인 <b>주춧돌</b>을 놓아 무게를 땅에 넓게 퍼뜨려요.</p>`,
       r:`눈 위에서 구두보다 넓은 설피가 덜 빠지는 것과 같아요. 주춧돌이 기둥 무게를 넓게 나눠 받아요.`,
       scene:()=>{ const st=part("oldbuild1Stone","st",0,0,{w:150,d:150,h:145,kind:"stone",hasStone:1,hasPost:1,rough:0}); return {B:[st],L:[above(st,"지붕·보 무게가 모임",{tone:"sun"}),under(st,"주춧돌이 넓게 퍼뜨림",{tone:"ok"})],W:[{p:[[0,0,185],[0,0,145]],tone:"sun",arrow:1,over:1},{p:[[0,0,50],[-55,0,14]],tone:"acc",arrow:1,over:1},{p:[[0,0,50],[55,0,14]],tone:"acc",arrow:1,over:1}]}; }},
      {n:"습기 막기",k:"직접 해보기",h:"나무를 땅에 바로 대면 물이 빨려 올라가요",
       b:`<p>나무는 빨대 같은 관으로 되어 있어 젖은 흙에 닿으면 <b>습기를 빨아들여</b> 금세 썩어요. 기둥을 어떻게 놓으면 좋을까요?</p>`,
       c:S=>ctl(picks("기둥 놓는 방법","base",["땅에 바로 꽂기","낮은 주춧돌","높은 주춧돌"],S.base))+`<p>${["흙의 물기가 기둥으로 올라와 몇 해 만에 <b>밑동이 썩고 약해져요.</b>","흙과 닿지는 않지만 큰비가 땅에 튀면 기둥 아래가 젖을 수 있어요.","땅 습기와 빗물 튐을 모두 막아 기둥이 백 년 넘게 버텨요."][S.base]}</p>`,
       r:`주춧돌은 무게 받침이자 방수층이에요. 습한 땅이나 바닷가 집일수록 주춧돌을 더 높게 썼어요.`,
       scene:S=>{ const st=part("oldbuild1Stone","st",0,0,{w:150,d:150,h:S.base===2?165:135,kind:"stone",hasStone:S.base>0?1:0,hasPost:1,rough:0,wet:S.base===0?1:S.base===1?.4:.15}); return {B:[st],L:[above(st,["습기 올라와 썩음!","빗물 튐 주의","습기 차단 완료"][S.base],{tone:["bad","sun","ok"][S.base]}),under(st,["주춧돌 없음","낮은 주춧돌","높은 주춧돌"][S.base])],W:S.base===0?[{p:[[38,38,14],[38,38,76]],tone:"bad",arrow:1,over:1}]:[]}; }},
      {n:"그랭이질",k:"직접 해보기",h:"돌에 맞춰 기둥을 깎아요",
       b:`<p>울퉁불퉁한 돌에 맞춰 기둥 밑을 깎는 기술이 <b>그랭이질</b>이에요. 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">작업 순서 맞추기</div><div class="picks">${GSTEPS.map((t,i)=>`<button type="button" data-act="g${i}" aria-pressed="${S.gord>i}">${t}</button>`).join("")}</div>${S.gord===4?GAP+act("greset","처음부터 다시",1):""}`)+`<p>${S.ghint?`<b>순서가 달라요.</b> ${S.ghint}`:S.gord===4?"<b>완성!</b> 돌과 기둥이 맞물려 잘 밀리지 않아요.":S.gord===0?"울퉁불퉁한 돌이 놓여 있어요. 첫 순서를 눌러 보세요.":`${GSTEPS[S.gord-1]} 완료! 다음 순서를 눌러 보세요.`}</p>`,
       r:`그랭이는 두 다리 막대예요. 한쪽이 돌을 훑으면 다른 쪽 먹물이 기둥에 선을 그려요.`,
       scene:S=>{ const st=part("oldbuild1Stone","st",0,0,{w:155,d:155,h:150,kind:"stone",rough:1,hasPost:S.gord>=1?1:0,lift:S.gord===1||S.gord===2?.55:S.gord===3?.7:0,tool:S.gord===2?1:0,carved:S.gord>=3?1:0}); return {B:[st],L:[above(st,S.gord?GSTEPS[S.gord-1]:"울퉁불퉁한 자연석",{tone:S.gord===4?"ok":"sun"})]}; }},
      {n:"주초 비교",k:"직접 해보기",h:"자연 그대로 덤벙주초, 반듯한 다듬은 주초",
       b:`<p>돌을 거의 안 깎고 쓴 것을 <b>덤벙주초</b>, 반듯하게 깎은 것을 <b>다듬은 주초</b>라고 해요. 둘을 눌러 견줘 보세요.</p>`,
       c:S=>ctl(picks("주춧돌 종류","stype",["덤벙주초 (자연석)","다듬은 주초 (가공석)"],S.stype))+`<p>${S.stype?"돌을 정교하게 깎아 품이 많이 들지만 기둥 밑을 평평하게 잘라 바로 올려요. 궁궐에 많아요.":"돌 깎는 품은 적지만 그랭이질이 꼭 필요해요. 돌 굴곡에 기둥이 물려 옆으로 잘 밀리지 않아요."}</p>`,
       r:`돌을 다듬는 것보다 나무를 깎는 편이 훨씬 빨라, 살림집과 사찰에는 덤벙주초가 널리 쓰였어요.`,
       scene:S=>{ const a=part("oldbuild1Stone","s1",-140,0,{w:140,d:140,h:140,kind:"stone",rough:1,hasPost:1,carved:1,lift:.25}), b=part("oldbuild1Stone","s2",140,0,{w:140,d:140,h:140,kind:"stone",rough:0,hasPost:1,lift:.25}); return {B:[a,b],L:[above(a,"덤벙주초",{tone:S.stype===0?"sun":"mute"}),under(a,"그랭이질로 맞춤"),above(b,"다듬은 주초",{tone:S.stype===1?"sun":"mute"}),under(b,"평평하게 올림")]}; }},
      {n:"지진 버티기",k:"직접 해보기",h:"올려만 놓아 지진 흔들림을 흘려보내요",
       b:`<p>기둥을 주춧돌에 못으로 묶지 않고 <b>무게로만 올려놓아요</b>. 지진이 날 때 차이를 시험해 보세요.</p>`,
       c:S=>{ const st=stress(S.quake,S.fix); return ctl(range("흔들림 세기(예시)","quake",S.quake,0,10,1,S.quake?S.quake+"단계":"고요함","고요함","강함")+picks("고정 방식","fix",["올려놓기 (한옥)","단단히 고정"],S.fix))+`<p>기둥 부담 <b>${st}%</b>. ${!S.quake?"땅을 흔들어 보세요.":S.fix?(st>80?"<b>기둥 밑동이 부러졌어요.</b>":"흔들림이 기둥에 고스란히 쌓여요."):"살짝 미끄러지며 충격을 흘려보내요."}</p>`; },
       r:`미세하게 움직이며 충격을 줄이는 원리는 오늘날 면진 장치와 닮았어요.`,
       scene:S=>{ const st=stress(S.quake,S.fix), bad=st>80, sh=S.fix?0:(S.quake/10)*.7, a=part("oldbuild1Stone","st",-95,0,{w:145,d:145,h:140,kind:"stone",rough:0,hasPost:1,pin:S.fix,shift:sh,bad:bad?1:0}), b=part("bar","sb",180,0,{w:72,d:60,h:10+st*1.4,m:bad?"bad":st>55?"sun":"acc",grow:1}); return {B:[a,b],L:[under(a,S.fix?"단단히 묶음":"살짝 미끄러짐",{tone:bad?"bad":"ok"}),above(b,`기둥 부담 ${st}%`,{tone:bad?"bad":"sun"})],W:S.quake?[{p:[[-190,45,10],[-130,45,10]],tone:"bad",arrow:1,over:1},{p:[[-5,45,10],[-65,45,10]],tone:"bad",arrow:1,over:1}]:[],V:[[180,0,190]]}; }},
      {n:"기초 다지기",k:"직접 해보기",h:"주춧돌 아래 땅부터 층층이 다져요",
       b:`<p>무른 흙에 바로 놓으면 한쪽만 가라앉아요. 구덩이에 흙과 자갈을 <b>달구질</b>로 층층이 다졌어요.</p>`,
       c:S=>{ const sk=[18,9,3,0][S.layers-1]; return ctl(range("다진 층 수","layers",S.layers,1,4,1,S.layers+"층","1층 (무름)","4층 (단단)"))+`<p>예시 가라앉음 <b>${sk}cm</b>. ${sk>=9?"땅이 물러 집이 기울기 쉬워요.":sk>0?"꽤 단단해요. 한 층 더 다져 보세요.":"흙과 자갈을 번갈아 다져 수평으로 버텨요."}</p>`; },
       r:`큰 궁궐 아래에는 자갈과 진흙을 번갈아 수십 번 다져 기초를 만들었어요.`,
       scene:S=>{ const g=part("oldbuild1Stone","gr",0,0,{w:195,d:155,h:155,kind:"ground",layers:S.layers,ram:1,settle:(4-S.layers)/3}); return {B:[g],L:[above(g,S.layers===4?"단단히 다져짐!":`가라앉음 ${[18,9,3,0][S.layers-1]}cm`,{tone:S.layers===4?"ok":S.layers<3?"bad":"sun"}),under(g,`흙·자갈 ${S.layers}층 다짐`)]}; }},
      {n:"문화재 보수",k:"직접 해보기",h:"오래된 목조 건물을 고칠 때 지키는 원칙",
       b:`<p>옛 한옥은 못 없이 짜여 있어 상한 부품만 빼서 고칠 수 있어요. 기둥 아랫부분이 썩었을 때 문화재 보수에서는 어떻게 할까요?</p>`,
       c:S=>ctl(picks("어떻게 고칠까요?","rep",REPS.map(r=>r[0]),S.rep))+`<p>${REPS[S.rep][1]}</p>`,
       r:`문화재 수리의 기본 원칙은 ‘원형 보존과 최소 개입’이에요. 꼭 필요한 곳만 원래 재료와 전통 기법으로 고쳐요.`,
       scene:S=>{ const j=part("oldbuild1Timber","rp",0,0,{w:210,d:62,h:58,kind:"joint",jkind:"scarf",wood:S.rep===1?"dark":S.rep===0?"sun":"bad",wood2:S.rep===1?"pine":S.rep===0?"sun":"bad",pin:S.rep===1?1:0}); return {B:[j],L:[above(j,REPS[S.rep][0],{tone:S.rep===1?"ok":"bad"}),under(j,S.rep===1?"옛 나무 살리고 상한 끝만 이음":"원형 보존에 아쉬움",{tone:S.rep===1?"ok":"mute"})]}; }}
    ]
  };
})();
