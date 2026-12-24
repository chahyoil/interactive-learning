"use strict";
/* ═════════ 4장 높은 건물과 다리 ═════════ */

/* ───────── 4장 전용 부품 (structure4*) ───────── */
{
const _s4Fill=(m,st)=>st==="bad"?MAT.bad:st==="ok"?MAT.green:st==="sun"?MAT.sun:MAT[m||"steel"];
const _s4Quads=(a,b,m)=>pg([a[3],a[2],b[2],b[3]],m[1])+pg([a[2],a[1],b[1],b[2]],m[2]);

ART.structure4Tower=(w,d,h,o)=>{
  const m=mat(o,"white"), seg=o.fl||7, lean=o.lean||0, sh=o.shape||"rect", sys=o.sys||"frame", ck=o.coreK||.34;
  const iso=o.iso?1:0, z0=iso?22:8, H=h-z0;
  let s=cube(0,0,0,w,d,6,MAT.steel);
  if(iso){
    for(const [rx,ry] of [[w*.18,d*.18],[w*.82,d*.18],[w*.18,d*.82],[w*.82,d*.82]])
      s+=cyl(rx,ry,6,Math.min(w,d)*.12,14,MAT.navy)+disc(rx,ry,20,Math.min(w,d)*.13,"var(--sun)",NOL);
    s+=cube(2,2,20,w-4,d-4,3,MAT.steel);
  }
  const ring=(t)=>{
    const k=sh==="taper"?1-.34*t:1, dx=lean*t*t, cx=w/2+dx, cy=d/2, hw=w*k/2, hd=d*k/2, zz=z0+H*t;
    return [[cx-hw,cy-hd,zz],[cx+hw,cy-hd,zz],[cx+hw,cy+hd,zz],[cx-hw,cy+hd,zz]];
  };
  if(sh==="round"){
    for(let i=0;i<seg;i++){
      const t0=i/seg, t1=(i+1)/seg, dx=lean*t0*t0, r=Math.min(w,d)*.46;
      s+=cyl(w/2+dx,d/2,z0+H*t0,r,H/seg+1,m);
    }
  } else if(sh==="cut"){
    const cutRing=(t)=>{
      const dx=lean*t*t, cx=w/2+dx, cy=d/2, hw=w/2, hd=d/2, c=Math.min(hw,hd)*.36, zz=z0+H*t;
      return [
        [cx-hw,cy+hd-c,zz],[cx-hw+c,cy+hd,zz],[cx+hw-c,cy+hd,zz],
        [cx+hw,cy+hd-c,zz],[cx+hw,cy-hd+c,zz],[cx+hw-c,cy-hd,zz],
        [cx-hw+c,cy-hd,zz],[cx-hw,cy-hd+c,zz]
      ];
    };
    for(let i=0;i<seg;i++){
      const a=cutRing(i/seg), b=cutRing((i+1)/seg);
      s+=pg([a[0],a[1],b[1],b[0]],m[1])+pg([a[1],a[2],b[2],b[1]],m[1])+pg([a[2],a[3],b[3],b[2]],m[0])+pg([a[3],a[4],b[4],b[3]],m[2]);
    }
    s+=pg(cutRing(1),m[0]);
  } else {
    for(let i=0;i<seg;i++){
      const a=ring(i/seg), b=ring((i+1)/seg);
      s+=_s4Quads(a,b,m);
    }
    s+=pg(ring(1),m[0]);
  }
  // 창문·골조 표현
  if(sh!=="round"&&sh!=="cut"){
    const cols=sys==="tube"?6:3;
    for(let i=0;i<seg;i++){
      const t0=(i+.22)/seg, t1=(i+.72)/seg, a=ring(t0), b=ring(t1);
      if(sys==="tube"){
        for(let c=0;c<cols;c++){
          const u0=(c+.15)/cols, u1=(c+.68)/cols;
          const fl=[a[3][0]+(a[2][0]-a[3][0])*u0,a[3][1],a[3][2]], fr=[a[3][0]+(a[2][0]-a[3][0])*u1,a[3][1],a[3][2]];
          const tl=[b[3][0]+(b[2][0]-b[3][0])*u0,b[3][1],b[3][2]], tr=[b[3][0]+(b[2][0]-b[3][0])*u1,b[3][1],b[3][2]];
          s+=pg([fl,fr,tr,tl],"#455670",NOL);
          const rl=[a[2][0],a[2][1]+(a[1][1]-a[2][1])*u0,a[2][2]], rr=[a[2][0],a[2][1]+(a[1][1]-a[2][1])*u1,a[2][2]];
          const ul=[b[2][0],b[2][1]+(b[1][1]-b[2][1])*u0,b[2][2]], ur=[b[2][0],b[2][1]+(b[1][1]-b[2][1])*u1,b[2][2]];
          s+=pg([rl,rr,ur,ul],"#30405a",NOL);
        }
      } else {
        for(let c=0;c<cols;c++){
          const u0=(c+.14)/cols, u1=(c+.82)/cols;
          const fl=[a[3][0]+(a[2][0]-a[3][0])*u0,a[3][1],a[3][2]], fr=[a[3][0]+(a[2][0]-a[3][0])*u1,a[3][1],a[3][2]];
          const tl=[b[3][0]+(b[2][0]-b[3][0])*u0,b[3][1],b[3][2]], tr=[b[3][0]+(b[2][0]-b[3][0])*u1,b[3][1],b[3][2]];
          s+=pg([fl,fr,tr,tl],sys==="core"?"rgba(125,155,190,.35)":"#7d99b8",NOL);
          const rl=[a[2][0],a[2][1]+(a[1][1]-a[2][1])*u0,a[2][2]], rr=[a[2][0],a[2][1]+(a[1][1]-a[2][1])*u1,a[2][2]];
          const ul=[b[2][0],b[2][1]+(b[1][1]-b[2][1])*u0,b[2][2]], ur=[b[2][0],b[2][1]+(b[1][1]-b[2][1])*u1,b[2][2]];
          s+=pg([rl,rr,ur,ul],sys==="core"?"rgba(95,120,155,.35)":"#5f7896",NOL);
        }
      }
    }
  }
  if(sys==="core"||sys==="outrigger"){
    const cw=w*ck, cd=d*ck;
    for(let i=0;i<seg;i++){
      const t0=i/seg, t1=(i+1)/seg, dx0=lean*t0*t0, dx1=lean*t1*t1;
      const x0=w/2-cw/2+dx0, y0=d/2-cd/2, za=z0+H*t0, x1=w/2-cw/2+dx1, zb=z0+H*t1;
      const A=[[x0,y0,za],[x0+cw,y0,za],[x0+cw,y0+cd,za],[x0,y0+cd,za]];
      const B=[[x1,y0,zb],[x1+cw,y0,zb],[x1+cw,y0+cd,zb],[x1,y0+cd,zb]];
      s+=_s4Quads(A,B,MAT.acc);
    }
    const topX=w/2-cw/2+lean;
    s+=cube(topX,d/2-cd/2,h,cw,cd,8,MAT.acc);
  }
  if(sys==="outrigger"&&o.outAt){
    for(const t of o.outAt){
      const a=ring(Math.max(0,t-.06)), b=ring(Math.min(1,t+.06));
      s+=_s4Quads(a,b,MAT.sun);
    }
  }
  if(sys==="braced"||o.damp){
    const step=o.damp?1:2, col=o.damp?"var(--sun)":"#24304a", lw=o.damp?3.2:2.6;
    for(let i=0;i<seg;i+=step){
      const a=ring(i/seg), b=ring(Math.min(1,(i+step)/seg));
      s+=line([a[3],b[2]],col,lw)+line([a[2],b[3]],col,lw);
      if(!o.damp) s+=line([a[2],b[1]],col,lw)+line([a[1],b[2]],col,lw);
    }
  }
  if(o.zone){
    const a=ring(.55), b=ring(.86), fill=o.zone==="corner"?"var(--bad)":o.zone==="side"?"var(--sun)":"var(--acc)";
    if(o.zone==="front") s+=pg([[a[3][0]+w*.25,a[3][1],a[3][2]],[a[3][0]+w*.75,a[3][1],a[3][2]],[b[3][0]+w*.75,b[3][1],b[3][2]],[b[3][0]+w*.25,b[3][1],b[3][2]]],fill);
    if(o.zone==="side") s+=pg([[a[2][0],a[2][1]-d*.25,a[2][2]],[a[2][0],a[2][1]-d*.75,a[2][2]],[b[2][0],b[2][1]-d*.75,b[2][2]],[b[2][0],b[2][1]-d*.25,b[2][2]]],fill);
    if(o.zone==="corner") s+=pg([[a[2][0]-w*.22,a[2][1],a[2][2]],a[2],b[2],[b[2][0]-w*.22,b[2][1],b[2][2]]],fill)+pg([a[2],[a[2][0],a[2][1]-d*.22,a[2][2]],[b[2][0],b[2][1]-d*.22,b[2][2]],b[2]],fill);
  }
  if(o.vortex===1){
    for(let i=0;i<3;i++){
      const vx=w+28+i*38, vy=d/2+(i%2?26:-26), vz=z0+H*(.42+i*.16);
      s+=disc(vx,vy,vz,16,"rgba(224,133,115,.45)",'class="n"')+disc(vx,vy,vz,9,"none",'style="stroke:var(--bad);stroke-width:2.4"');
    }
  } else if(o.vortex===2){
    for(let i=0;i<3;i++){
      const vx=w+24+i*30, vy=d/2+(i%2?14:-14), vz=z0+H*(.35+i*.22);
      s+=disc(vx,vy,vz,7,"rgba(165,218,214,.55)",'class="n"');
    }
  }
  return s;
};
SIZE.structure4Tower=[110,110,210];

ART.structure4Bridge=(w,d,h,o)=>{
  const kind=o.kind||"girder", sag=o.sag??.6, bend=o.bend||0, soil=o.soil||"rock";
  const bankM=soil==="soft"?MAT.card:MAT.steel, hiCol=o.hi==="bad"?"var(--bad)":o.hi==="ok"?"#3b8152":o.hi==="sun"?"var(--sun-d)":"var(--acc)";
  const deckZ=kind==="arch"?Math.round(28+sag*52):Math.round(h*.4), xL=w*.15, xR=w*.85, span=xR-xL;
  let s=cube(xL-4,0,0,span+8,d,7,MAT.teal);
  // 물결 선
  for(let i=0;i<3;i++) s+=line([[xL+22+i*span*.28,d*(.28+i*.22),7],[xL+56+i*span*.28,d*(.28+i*.22),7]],"rgba(255,255,255,.55)",1.6);
  // 양쪽 땅(교대)
  s+=cube(0,0,0,xL,d,deckZ,bankM)+cube(xR,0,0,w-xR,d,deckZ,bankM);
  // 하부 구조 (교각 / 아치 / 현수·사장교 주탑 하부)
  if(kind==="girder"){
    const np=o.piers??1;
    for(let i=1;i<=np;i++){
      const px=xL+span*i/(np+1);
      s+=cube(px-7,d*.18,7,14,d*.64,deckZ-7,MAT.steel);
    }
  }
  if(kind==="arch"){
    const ptsN=12, archRise=deckZ-18;
    for(const ay of [d*.2,d*.8]){
      const ptsA=seq(ptsN+1,i=>{ const u=i/ptsN; return [xL+u*span,ay,14+4*archRise*u*(1-u)]; });
      s+=line(ptsA,hiCol,5.5);
      for(let i=2;i<ptsN;i+=2) s+=line([ptsA[i],[ptsA[i][0],ay,deckZ]],"#475569",2.2);
    }
  }
  // 상판 (bend가 있으면 가운데가 처짐)
  const seg=10, dkT=10, dkY=d*.14, dkD=d*.72, dm=o.hi==="bad"&&kind==="girder"?MAT.bad:MAT.white;
  for(let i=0;i<seg;i++){
    const u0=i/seg, u1=(i+1)/seg, z0=deckZ-bend*Math.sin(Math.PI*u0), z1=deckZ-bend*Math.sin(Math.PI*u1);
    const xa=xL+u0*span, xb=xL+u1*span;
    s+=pg([[xa,dkY,z0+dkT],[xb,dkY,z1+dkT],[xb,dkY+dkD,z1+dkT],[xa,dkY+dkD,z0+dkT]],dm[0]);
    s+=pg([[xa,dkY+dkD,z0+dkT],[xb,dkY+dkD,z1+dkT],[xb,dkY+dkD,z1],[xa,dkY+dkD,z0]],dm[1]);
  }
  // 도로 중앙선
  s+=line(seq(seg+1,i=>{ const u=i/seg; return [xL+u*span,d/2,deckZ-bend*Math.sin(Math.PI*u)+dkT]; }),"#64748b",1.4,'stroke-dasharray="5 5"');
  // 상부 구조 (트러스 / 사장교 / 현수교)
  if(kind==="truss"){
    const th=36, nBay=6;
    for(const ty of [dkY+2,dkY+dkD-2]){
      const top=[], bot=[];
      for(let i=0;i<=nBay;i++){ const x=xL+i*span/nBay; bot.push([x,ty,deckZ+dkT]); if(i<nBay) top.push([x+span/(nBay*2),ty,deckZ+dkT+th]); }
      s+=line(top,"var(--acc)",3.2)+line(bot,"var(--bad)",3.2);
      for(let i=0;i<nBay;i++) s+=line([bot[i],top[i],bot[i+1]],"#35445f",2.6);
    }
    for(let i=0;i<nBay;i++){ const x=xL+(i+.5)*span/nBay; s+=line([[x,dkY+2,deckZ+dkT+th],[x,dkY+dkD-2,deckZ+dkT+th]],"#475569",1.8); }
  }
  if(kind==="stayed"){
    const tx=w/2, lean=(o.unbal?10:0), th=Math.round(30+sag*64), topZ=deckZ+dkT+th;
    s+=cube(tx-7,dkY-2,7,14,10,deckZ+dkT-7,MAT.navy)+cube(tx-7,dkY+dkD-8,7,14,10,deckZ+dkT-7,MAT.navy);
    for(const py of [dkY+3,dkY+dkD-3]){
      s+=line([[tx,py,deckZ+dkT],[tx+lean,py,topZ]],"#24304a",6.5)+line([[tx,py,deckZ+dkT],[tx+lean,py,topZ]],"#5b6c8a",3);
      for(const k of [-.42,-.28,-.15,.15,.28,.42])
        s+=line([[tx+lean,py,topZ-4],[tx+k*span,py,deckZ+dkT]],hiCol,2.1);
    }
    s+=line([[tx+lean,dkY+3,topZ-8],[tx+lean,dkY+dkD-3,topZ-8]],"#24304a",4);
  }
  if(kind==="susp"){
    const tL=xL+span*.14, tR=xR-span*.14, th=Math.round(34+sag*58), topZ=deckZ+dkT+th, drop=Math.round(16+sag*44);
    // 앵커리지 블록
    s+=cube(4,dkY,deckZ,xL*.72,dkD,16,MAT.navy)+cube(xR+xL*.22,dkY,deckZ,xL*.72,dkD,16,MAT.navy);
    for(const tx of [tL,tR]){
      s+=cube(tx-5,dkY-2,7,10,8,topZ-7,MAT.navy)+cube(tx-5,dkY+dkD-6,7,10,8,topZ-7,MAT.navy);
      s+=line([[tx,dkY+2,topZ-8],[tx,dkY+dkD-2,topZ-8]],"#24304a",3.6);
    }
    const nC=12;
    for(const py of [dkY+2,dkY+dkD-2]){
      const main=seq(nC+1,i=>{ const u=i/nC; return [tL+u*(tR-tL),py,topZ-4*drop*u*(1-u)]; });
      s+=line([[xL*.5,py,deckZ+12],[tL,py,topZ]],hiCol,3.2)+line(main,hiCol,3.4)+line([[tR,py,topZ],[xR+xL*.5,py,deckZ+12]],hiCol,3.2);
      for(let i=1;i<nC;i++) s+=line([main[i],[main[i][0],py,deckZ+dkT]],"#64748b",1.4);
    }
  }
  // 달리는 차(트럭)
  if(o.car>=0){
    const u=Math.max(.06,Math.min(.94,o.car)), cx=xL+u*span-14, cz=deckZ-bend*Math.sin(Math.PI*u)+dkT;
    s+=cube(cx,d/2-11,cz,20,22,14,MAT.sun)+cube(cx+20,d/2-9,cz,9,18,10,MAT.bad);
  }
  return s;
};
SIZE.structure4Bridge=[360,90,145];

ART.structure4Member=(w,d,h,o)=>{
  const mode=o.mode||"beam", bend=o.bend||0, m=_s4Fill(o.m||"acc",o.hi);
  if(mode==="beam"){
    const bh=Math.round(14*(o.bh||.8)), zTop=h*.52, seg=10, x0=18, x1=w-18;
    let s=cube(0,0,0,w,d,6,MAT.pad);
    // 받침 2개
    for(const sx of [x0,x1]) s+=cube(sx-10,d*.2,6,20,d*.6,zTop-bh-6,MAT.navy);
    for(let i=0;i<seg;i++){
      const u0=i/seg, u1=(i+1)/seg, xa=x0+u0*(x1-x0), xb=x0+u1*(x1-x0);
      const za=zTop-bend*Math.sin(Math.PI*u0), zb=zTop-bend*Math.sin(Math.PI*u1);
      s+=pg([[xa,d*.24,za],[xb,d*.24,zb],[xb,d*.76,zb],[xa,d*.76,za]],m[0]);
      s+=pg([[xa,d*.76,za],[xb,d*.76,zb],[xb,d*.76,zb-bh],[xa,d*.76,za-bh]],m[1]);
      if(i===seg-1) s+=pg([[xb,d*.76,zb],[xb,d*.24,zb],[xb,d*.24,zb-bh],[xb,d*.76,zb-bh]],m[2]);
    }
    // 가운데 하중 블록
    const wz=zTop-bend;
    s+=cube(w/2-18,d*.28,wz,36,d*.44,24,MAT.sun);
    return s;
  }
  if(mode==="col"){
    const cw=Math.round(18*(o.colW||.8)), seg=10, z0=12, z1=h-22, brace=o.brace?1:0;
    let s=cube(w*.15,d*.1,0,w*.7,d*.8,12,MAT.steel);
    for(let i=0;i<seg;i++){
      const t0=i/seg, t1=(i+1)/seg, za=z0+t0*(z1-z0), zb=z0+t1*(z1-z0);
      const dx0=bend*(brace?Math.sin(2*Math.PI*t0)*.3:Math.sin(Math.PI*t0));
      const dx1=bend*(brace?Math.sin(2*Math.PI*t1)*.3:Math.sin(Math.PI*t1));
      const x0=w/2-cw/2+dx0, x1=w/2-cw/2+dx1, y0=d/2-cw/2;
      const A=[[x0,y0,za],[x0+cw,y0,za],[x0+cw,y0+cw,za],[x0,y0+cw,za]];
      const B=[[x1,y0,zb],[x1+cw,y0,zb],[x1+cw,y0+cw,zb],[x1,y0+cw,zb]];
      s+=_s4Quads(A,B,m);
    }
    if(brace){
      const zm=(z0+z1)/2;
      s+=cube(10,d/2-6,zm-5,w-20,12,10,MAT.sun);
    }
    s+=cube(w/2-22,d/2-18,z1,44,36,16,MAT.sun);
    return s;
  }
  // mode === "anchor"
  const mk=o.mass??.7, sl=o.slide||0, bw=Math.round(44+mk*66), bh=Math.round(32+mk*50), bx=24+sl;
  let s=cube(0,0,0,w,d,10,MAT.card);
  s+=cube(bx,d*.14,10,bw,d*.72,bh,o.hi==="bad"?MAT.bad:MAT.navy);
  s+=line([[bx+bw,d/2,10+bh*.7],[w-4,d/2,h-6]],o.hi==="bad"?"var(--bad)":"var(--acc)",4.5);
  return s;
};
SIZE.structure4Member=[220,76,126];
}

/* ═════════ 레슨 1: 초고층이 맞는 바람 ═════════ */
const WINDLOAD=(()=>{
  const qPa=v=>.6*v*v, qKpa=v=>qPa(v)/1000;
  const ENV=[["도심 (건물 많음)",.22],["해안 (탁 트임)",.14]], vAt=(z,e)=>25*Math.pow(z/10,ENV[e][1]);
  const SHAPES=[["네모","rect",1.4],["모서리 깎음","cut",1.1],["둥근 기둥","round",.7],["위로 좁아짐","taper",.9]];
  const ZONES=[["정면 (미는 힘)","front",.8,"바람이 벽을 안으로 밀어요."],["옆면 (당기는 힘)","side",.7,"옆을 스치는 바람이 창을 밖으로 빨아당겨요."],["모서리 (강한 당김)","corner",1.8,"모서리에서 바람이 빨라져 가장 세게 잡아당겨요."]];
  return {id:"wind-load",title:"초고층이 맞는 바람",sub:"높은 건물이 받는 바람 힘과 흔들림을 숫자로 계산해요.",legend:SIM,
    key:"풍하중 풍압 속도 제곱 고도 분포 항력 계수 와류 스트로할 수 가속도 부압",
    init:()=>({step:0,v:30,ht:100,env:0,sh:0,bw:35,wv:25,acc:15,use:0,zn:2,gv:35}),
    goals:[["속도 제곱과 바람 압력",0],["높이 올라갈수록 세지는 바람",1],["모양으로 바람 힘 줄이기",2],["소용돌이와 옆 흔들림",3],["어지러움 기준과 외벽 힘",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["풍속",S.v+"m/s",0],["풍압",qKpa(S.v).toFixed(2)+"kPa",0],["벽 힘 (100m²)",num1(qKpa(S.v)*100)+"kN",1]];
      if(s===1){ const vz=vAt(S.ht,S.env); return [["높이",S.ht+"m",0],["풍속",vz.toFixed(1)+"m/s",1],["풍압",qKpa(vz).toFixed(2)+"kPa",0]]; }
      if(s===2){ const f=qKpa(40)*4000*SHAPES[S.sh][2]; return [["항력 계수",SHAPES[S.sh][2].toFixed(1),0],["바람 힘",num(f)+"kN",1]]; }
      if(s===3){ const tv=S.bw/(.14*S.wv), hit=Math.abs(tv-5)<=.8; return [["와류 주기",tv.toFixed(1)+"초",1],["건물 주기","5.0초",0],["상태",hit?"공진 위험":"안정",hit?1:0]]; }
      if(s===4) return [["원리","층마다 다른 모양",0],["효과","와류 박자 깨기",1]];
      if(s===5){ const lim=S.use?25:15, bad=S.acc>lim; return [["꼭대기 가속도",S.acc+"gal",1],["기준 예시",lim+"gal 이하",0],["판정",bad?"어지러움":"쾌적",bad?1:0]]; }
      const f=qKpa(S.gv)*ZONES[S.zn][2]*4; return [["위치",ZONES[S.zn][0].split(" ")[0],0],["창 힘 (4m²)",f.toFixed(1)+"kN",1]];
    },
    steps:[
      {n:"바람 압력",k:"직접 해보기",h:"바람 힘은 속도의 제곱으로 커져요",
       b:`<p>vehicle 앱의 바람 속 탑을 숫자로 풀어요. <b>풍압</b>은 속도 제곱에 비례해 0.6 × v²(Pa)로 어림해요.</p>`,
       c:S=>{ const f=qKpa(S.v)*100; return ctl(range("풍속 v","v",S.v,10,50,5,S.v+"m/s","10m/s","50m/s"))+`<p>100m² 벽 힘은 <b>${num1(f)}kN</b>이에요. ${S.v<=15?"산들바람 수준이라 작아요.":S.v<=30?"속도 2배면 힘은 4배예요.":"10m/s보다 "+Math.round((S.v/10)**2)+"배 세요."}</p>`; },
       r:`공기 밀도 1.2kg/m³ 기준 동압이에요. 실제는 지형·모양 계수를 곱해요.`,
       scene:S=>{
         const f=qKpa(S.v)*100, t=part("structure4Tower","tw",-20,0,{w:100,d:100,h:180,lean:Math.round(f*.2),m:f>90?"bad":"white"});
         const b=part("bar","fb",195,0,{w:70,d:64,h:Math.max(8,f*1.1),m:f>90?"bad":"sun",grow:1});
         return {B:[t,b],L:[above(t,`풍속 ${S.v}m/s`,{tone:f>90?"bad":"sun"}),under(t,"벽면 100m²"),above(b,`${num1(f)}kN`,{tone:f>90?"bad":""})],
           W:[{p:[[-240,-18,90],[-105,-18,90]],tone:"acc",arrow:1,flow:go2(Math.max(.5,2.8-S.v*.045),"acc",2)},{p:[[-240,26,135],[-105,26,135]],tone:"acc",arrow:1,flow:go2(Math.max(.5,2.8-S.v*.045),"sun",2)}],V:[[195,0,190]]};
       }},
      {n:"높이와 바람",k:"직접 해보기",h:"높이 올라갈수록 바람이 세져요",
       b:`<p>땅 근처는 건물과 나무가 바람을 막아 느려요. 위로 갈수록 거칠 게 없어 빨라져요.</p>`,
       c:S=>{ const vz=vAt(S.ht,S.env), mul=(vz/25)**2; return ctl(range("건물 높이","ht",S.ht,10,250,40,S.ht+"m","10m","250m")+picks("주변 환경","env",ENV.map(e=>e[0]),S.env))+`<p>${S.ht}m 풍속은 <b>${vz.toFixed(1)}m/s</b>, 힘은 10m 높이의 <b>${mul.toFixed(1)}배</b>예요.</p>`; },
       scene:S=>{
         const hs=[10,50,90,130,170,210,250], idx=Math.round((S.ht-10)/40), vz=vAt(S.ht,S.env);
         const t=part("structure4Tower","tw",-215,0,{w:92,d:92,h:210,lean:Math.round((vz-20)*.8),m:"white"});
         const B=chart(hs.map(z=>vAt(z,S.env)),{x:-30,y:0,sp:48,w:36,d:54,unit:3.2,id:"hb",tone:i=>i===idx?"sun":"acc"});
         return {B:[t,...B],L:[under(t,ENV[S.env][0].split(" ")[0]),above(B[idx],`${S.ht}m · ${vz.toFixed(1)}m/s`,{tone:"sun"})],V:[[-215,0,220],[270,0,170]]};
       }},
      {n:"모양 바꾸기",k:"직접 해보기",h:"모서리를 깎으면 바람 힘이 줄어요",
       b:`<p>단면 모양마다 <b>항력 계수</b>가 달라요. 풍속 40m/s, 정면 4,000m²로 비교해요.</p>`,
       c:S=>{ const cd=SHAPES[S.sh][2], f=qKpa(40)*4000*cd, cut=Math.round((1-cd/1.4)*100); return ctl(picks("단면 모양","sh",SHAPES.map(x=>x[0]),S.sh))+`<p>바람 힘은 <b>${num(f)}kN</b>. ${cut?`네모보다 <b>${cut}%</b> 줄었어요.`:"모서리가 각져 힘이 커요."}</p>`; },
       r:`예시 값이며 실제 초고층은 모형 풍동 실험으로 정확한 값을 재요.`,
       scene:S=>{
         const [,sh,cd]=SHAPES[S.sh], f=qKpa(40)*4000*cd;
         const t=part("structure4Tower","tw",-45,0,{w:104,d:104,h:195,shape:sh,lean:Math.round(cd*16),m:cd>1.2?"bad":cd<1?"green":"white"});
         const b=part("bar","fb",195,0,{w:74,d:64,h:Math.round(f/30),m:cd>1.2?"bad":cd<1?"green":"sun",grow:1});
         return {B:[t,b],L:[under(t,SHAPES[S.sh][0]),above(b,`${num(f)}kN`,{tone:cd>1.2?"bad":"ok"})],
           W:[{p:[[-245,0,105],[-115,0,105]],tone:"acc",arrow:1,flow:go2(1.1,"acc",2)}],V:[[195,0,195]]};
       }},
      {n:"와류 흔들림",k:"직접 해보기",h:"바람은 옆으로도 건물을 흔들어요",
       b:`<p>뒤쪽 소용돌이(<b>와류</b>)가 번갈아 떨어져 옆으로 흔들어요. 주기 T = 폭 ÷ (0.14 × 풍속).</p>`,
       c:S=>{ const tv=S.bw/(.14*S.wv), hit=Math.abs(tv-5)<=.8; return ctl(range("건물 폭 B","bw",S.bw,20,60,5,S.bw+"m","20m","60m")+range("풍속 v","wv",S.wv,10,40,5,S.wv+"m/s","10m/s","40m/s"))+`<p>와류 <b>${tv.toFixed(1)}초</b>, 건물 5.0초. ${hit?"박자가 맞아 <b>와류 공진</b>으로 크게 흔들려요!":"박자가 어긋나 흔들림이 안정돼요."}</p>`; },
       scene:S=>{
         const tv=S.bw/(.14*S.wv), hit=Math.abs(tv-5)<=.8, amp=hit?.9:Math.min(.5,.18/Math.max(.3,Math.abs(tv-5)));
         const wave=seq(14,i=>.5+amp*.45*Math.sin(i*1.3));
         const t=part("structure4Tower","tw",-115,0,{w:64+S.bw,d:64+S.bw,h:185,lean:hit?24:6,vortex:1,m:hit?"bad":"white"});
         const mon=part("monitor","mn",205,0,{w:135,d:60,h:116,data:wave,st:hit?"bad":"ok"});
         return {B:[t,mon],L:[above(t,`와류 ${tv.toFixed(1)}초`,{tone:hit?"bad":"sun"}),under(t,`폭 ${S.bw}m`),above(mon,hit?"공진 위험!":"옆 흔들림 안정",{tone:hit?"bad":"ok"})],
           W:[{p:[[-290,0,95],[-195,0,95]],tone:"acc",arrow:1,flow:go2(1.4,"acc",2)}]};
       }},
      {n:"와류 깨뜨리기",k:"개념",h:"높이마다 모양을 바꿔 박자를 깨요",legend:EX,
       b:`<p>아래부터 꼭대기까지 폭이 똑같으면 모든 층에서 소용돌이가 같은 박자로 떨어져요.</p><p>위로 갈수록 좁히거나 층마다 비틀고 바람 구멍을 뚫으면 박자가 깨져 옆 흔들림이 크게 줄어요.</p>`,
       r:`부르즈 할리파의 계단식 축소와 상하이 타워의 비튼 외관은 모두 와류 공진을 깨기 위한 설계예요.`,
       scene:()=>{
         const a=part("structure4Tower","twL",-160,0,{w:94,d:94,h:200,shape:"rect",lean:22,vortex:1,m:"bad"});
         const b=part("structure4Tower","twR",135,0,{w:98,d:98,h:200,shape:"taper",lean:5,vortex:2,m:"green"});
         return {B:[a,b],L:[above(a,"같은 박자 · 큰 와류",{tone:"bad"}),under(a,"곧은 네모 탑"),above(b,"박자 깨짐 · 잔잔함",{tone:"ok"}),under(b,"위로 좁아진 탑")]};
       }},
      {n:"어지러운 흔들림",k:"직접 해보기",h:"안 무너져도 어지러우면 못 써요",legend:EX,
       b:`<p>뼈대가 버텨도 꼭대기 <b>가속도</b>(1gal=0.01m/s²)가 크면 멀미를 느껴요. 기준은 나라마다 달라요.</p>`,
       c:S=>{ const lim=S.use?25:15, bad=S.acc>lim; return ctl(range("꼭대기 가속도","acc",S.acc,5,35,5,S.acc+"gal","잔잔함","심함")+picks("용도 (허용 예시)","use",["주거 15gal","사무실 25gal"],S.use))+`<p>${bad?`${lim}gal을 넘어 <b>어지러워요</b>. 꼭대기 추(TMD)나 외관 개선이 필요해요.`:`${lim}gal 이하라 대부분 편하게 지낼 수 있어요.`}</p>`; },
       scene:S=>{
         const lim=S.use?25:15, bad=S.acc>lim;
         const t=part("structure4Tower","tw",-175,0,{w:96,d:96,h:195,lean:Math.round(S.acc*.85),m:bad?"bad":"white"});
         const pd=part("pad","rm",155,0,{w:220,d:130,h:12});
         const man=part("person","pe",95,0,{z:12,h:58,m:bad?"bad":"green"});
         const mn=part("monitor","mn",195,0,{z:12,w:104,d:50,h:86,data:seq(12,i=>.5+S.acc/75*Math.sin(i*1.2)),st:bad?"bad":"ok"});
         return {B:[t,pd,man,mn],L:[under(t,`가속도 ${S.acc}gal`),above(mn,bad?"멀미 위험":"쾌적",{tone:bad?"bad":"ok"}),under(pd,S.use?"사무실 꼭대기":"주거 꼭대기")]};
       }},
      {n:"창과 외벽",k:"직접 해보기",h:"모서리 창유리가 가장 큰 힘을 받아요",
       b:`<p>외벽 창문은 위치에 따라 밀리거나 바깥으로 <b>빨아당겨지는 힘</b>(부압)을 받아요. 계수는 예시예요.</p>`,
       c:S=>{ const [, ,cp,msg]=ZONES[S.zn], f=qKpa(S.gv)*cp*4; return ctl(picks("창문 위치","zn",ZONES.map(z=>z[0].split(" ")[0]),S.zn)+range("풍속","gv",S.gv,20,50,5,S.gv+"m/s","20m/s","50m/s"))+`<p>4m² 창문에 <b>${f.toFixed(1)}kN</b>. ${msg} 그래서 모서리는 더 두꺼운 유리를 써요.</p>`; },
       scene:S=>{
         const [,zn,cp]=ZONES[S.zn], f=qKpa(S.gv)*cp*4, hot=f>5;
         const t=part("structure4Tower","tw",-45,0,{w:110,d:110,h:195,zone:zn,m:"white"});
         const b=part("bar","fb",195,0,{w:74,d:64,h:Math.max(10,Math.round(f*16)),m:hot?"bad":zn==="front"?"acc":"sun",grow:1});
         const wArr=zn==="front"?{p:[[-220,25,135],[-100,25,135]],tone:"acc",arrow:1}:{p:[[30,45,140],[110,95,140]],tone:"bad",arrow:1};
         return {B:[t,b],L:[above(t,zn==="front"?"안으로 미는 힘":"밖으로 당기는 힘",{tone:hot?"bad":"sun"}),above(b,`${f.toFixed(1)}kN`,{tone:hot?"bad":""}),under(b,"창문 4m²")],W:[wArr],V:[[195,0,190]]};
       }}
    ]};
})();

/* ═════════ 레슨 2: 높이 올리는 뼈대 ═════════ */
const TALLSYS=(()=>{
  const dH=h=>2*Math.pow(h/50,4), limH=h=>h*100/500;
  const dCore=c=>96*Math.pow(20/c,3), areaC=c=>Math.round(c*c/100);
  const SYS3=[["일반 골조","frame",180],["코어만","core",70],["바깥 튜브","tube",38],["가새 튜브","braced",24]];
  const OUTS=[["없음 (코어만)",[],72],["꼭대기 1곳",[.92],52],["중간 1곳",[.58],42],["중간+꼭대기 2곳",[.55,.92],34]];
  const dSlend=b=>30*Math.pow(40/b,3);
  const TARG=[["15층 (60m)",60,12],["45층 (180m)",180,36],["85층 (340m)",340,68]];
  const PICK=[["일반 골조","frame",[8,72,260],["딱 알맞고 경제적이에요.","옆 처짐이 기준을 넘어요.","너무 휘어서 쓸 수 없어요."],[1,0,0]],
              ["코어+아웃리거","outrigger",[3,26,95],["안전하지만 15층에는 비싸요.","처짐과 비용의 균형이 <b>최적</b>이에요.","85층 바람을 버티기엔 처짐이 커요."],[2,1,0]],
              ["가새 튜브","braced",[2,16,48],["튼튼하지만 과한 설계예요.","안전하지만 비용이 많이 들어요.","초고층에 <b>딱 맞는</b> 튼튼한 뼈대예요."],[2,2,1]]];
  return {id:"tall-systems",title:"높이 올리는 뼈대",sub:"건물이 높아질수록 옆힘을 어떻게 땅까지 내려보낼까요?",legend:SIM,
    key:"코어 튜브 가새 튜브 아웃리거 횡변위 처짐 형상비 세장비 초고층",
    init:()=>({step:0,h:100,core:30,sys:2,out:2,bw:40,tg:1,pk:1}),
    goals:[["높이와 네제곱 처짐",0],["가운데 코어의 힘",1],["바깥 튜브와 아웃리거",2],["가늘수록 불리한 형상비",4],["층수별 뼈대 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const d=dH(S.h), l=limH(S.h); return [["건물 높이",S.h+"m",0],["꼭대기 처짐",num1(d)+"cm",1],["허용 예시",l+"cm",0]]; }
      if(s===1){ const d=dCore(S.core); return [["코어 폭",S.core+"%",0],["처짐",d.toFixed(1)+"cm",1],["코어 면적",areaC(S.core)+"%",0]]; }
      if(s===2){ const d=SYS3[S.sys][2]; return [["구조 방식",SYS3[S.sys][0],0],["꼭대기 처짐",d+"cm",1],["허용 예시","40cm",0]]; }
      if(s===3){ const d=OUTS[S.out][2]; return [["아웃리거",OUTS[S.out][0],0],["처짐",d+"cm",1],["줄어든 비율",Math.round((1-d/72)*100)+"%",0]]; }
      if(s===4){ const d=dSlend(S.bw); return [["형상비 H÷B",(200/S.bw).toFixed(1),0],["처짐",num1(d)+"cm",1]]; }
      if(s===5) return [["핵심 원리","바깥으로 재료를 넓히기",1]];
      const d=PICK[S.pk][2][S.tg], lim=TARG[S.tg][2], ok=PICK[S.pk][4][S.tg];
      return [["목표",TARG[S.tg][0],0],["처짐 / 허용",`${d} / ${lim}cm`,1],["평가",["부적합","최적","과설계"][ok],ok===1?1:0]];
    },
    steps:[
      {n:"높이의 벽",k:"직접 해보기",h:"높이가 두 배면 옆 처짐은 16배예요",
       b:`<p>건물은 땅에 꽂힌 외팔보와 같아요. 고른 바람의 꼭대기 처짐은 <b>높이 네제곱</b>(H⁴)에 비례해요.</p>`,
       c:S=>{ const d=dH(S.h), l=limH(S.h); return ctl(range("건물 높이 H","h",S.h,50,200,25,S.h+"m","50m","200m"))+`<p>처짐 <b>${num1(d)}cm</b>. ${d>l?`허용(${l}cm, H÷500 예시)을 넘어 뼈대를 바꿔야 해요.`:`허용 처짐(${l}cm, 예시) 안에 들어와요.`}</p>`; },
       r:`허용 기준은 나라마다 달라요. 높을수록 일반 기둥·보만으로는 한계가 와요.`,
       scene:S=>{
         const d=dH(S.h), l=limH(S.h), bad=d>l;
         const t=part("structure4Tower","tw",-60,0,{w:84,d:84,h:65+S.h*.75,lean:Math.min(44,Math.round(d*.22)),m:bad?"bad":"white"});
         const b=part("bar","db",185,0,{w:70,d:60,h:Math.min(185,Math.max(8,Math.round(d*.55))),m:bad?"bad":"green",grow:1});
         return {B:[t,b],L:[above(t,`높이 ${S.h}m`),above(b,`${num1(d)}cm`,{tone:bad?"bad":"ok"}),under(b,`허용 ${l}cm`)],V:[[185,0,200],[-60,0,225]]};
       }},
      {n:"가운데 코어",k:"직접 해보기",h:"엘리베이터 통로를 튼튼한 기둥으로 써요",
       b:`<p>건물 가운데 계단과 엘리베이터를 두꺼운 콘크리트 벽으로 감싸는 게 <b>코어</b>예요. 폭을 키울수록 단단해져요.</p>`,
       c:S=>{ const d=dCore(S.core), ar=areaC(S.core); return ctl(range("코어 폭 (건물 폭 대비)","core",S.core,20,45,5,S.core+"%","20%","45%"))+`<p>처짐은 <b>${d.toFixed(1)}cm</b>(허용 30cm 예시), 코어가 차지하는 바닥은 <b>${ar}%</b>예요. ${d>30?"코어가 좁아서 아직 30cm를 넘어요.":ar>=16?"튼튼하지만 쓸 수 있는 방 면적이 많이 줄었어요.":"처짐도 잡고 공간도 적당히 남겼어요."}</p>`; },
       scene:S=>{
         const d=dCore(S.core), bad=d>30;
         const t=part("structure4Tower","tw",-110,0,{w:110,d:110,h:195,sys:"core",coreK:S.core/100,lean:Math.min(34,Math.round(d*.32)),m:"white"});
         const b1=part("bar","bd",110,0,{w:64,d:58,h:Math.min(175,Math.round(d*1.7)),m:bad?"bad":"green",grow:1});
         const b2=part("bar","ba",245,0,{w:64,d:58,h:areaC(S.core)*7,m:"sun",grow:1});
         return {B:[t,b1,b2],L:[under(t,`코어 폭 ${S.core}%`),above(b1,`처짐 ${d.toFixed(1)}cm`,{tone:bad?"bad":"ok"}),under(b2,`코어 면적 ${areaC(S.core)}%`,{tone:"sun"})],V:[[110,0,185]]};
       }},
      {n:"바깥 튜브",k:"직접 해보기",h:"바깥 기둥을 촘촘히 세워 통으로 만들어요",legend:EX,
       b:`<p>재료를 바깥으로 넓힐수록 휨에 강해요. 테두리 기둥을 촘촘히 세운 게 <b>튜브 구조</b>예요.</p>`,
       c:S=>{ const [nm,,d]=SYS3[S.sys]; return ctl(picks("200m 건물 뼈대","sys",SYS3.map(x=>x[0]),S.sys))+`<p>${nm} 처짐 <b>${d}cm</b>(허용 40cm 예시). ${S.sys<2?"바깥 기둥이 덜 버텨 처짐이 커요.":"바깥 전체가 큰 통처럼 버텨요."}</p>`; },
       r:`가새 튜브는 바깥에 X자 뼈대를 더해 휨과 뒤틀림을 함께 줄여요.`,
       scene:S=>{
         const [,sy,d]=SYS3[S.sys], bad=d>40;
         const t=part("structure4Tower","tw",-55,0,{w:112,d:112,h:205,sys:sy,coreK:.34,lean:Math.min(38,Math.round(d*.22)),m:"white"});
         const b=part("bar","db",190,0,{w:72,d:62,h:Math.min(185,d),m:bad?"bad":"green",grow:1});
         return {B:[t,b],L:[under(t,SYS3[S.sys][0]),above(b,`처짐 ${d}cm`,{tone:bad?"bad":"ok"}),under(b,"허용 40cm")],V:[[190,0,195]]};
       }},
      {n:"아웃리거",k:"직접 해보기",h:"코어와 바깥 기둥을 팔로 묶어요",legend:EX,
       b:`<p>코어에서 뻗은 가로 팔(<b>아웃리거</b>)이 바깥 기둥을 붙잡아 휨을 크게 막아 줘요.</p>`,
       c:S=>{ const [nm,,d]=OUTS[S.out], cut=Math.round((1-d/72)*100); return ctl(picks("아웃리거 위치","out",OUTS.map(x=>x[0]),S.out))+`<p>처짐 <b>${d}cm</b>. ${cut?`코어만보다 <b>${cut}%</b> 줄었어요. ${d<=40?"허용 40cm 통과!":"중간에 둘수록 효과적이에요."}`:"코어 혼자 버텨 72cm나 휘어요."}</p>`; },
       r:`아웃리거 층은 보가 두꺼워 주로 기계실이나 피난 구역으로 써요.`,
       scene:S=>{
         const [,at,d]=OUTS[S.out], bad=d>40;
         const t=part("structure4Tower","tw",-55,0,{w:114,d:114,h:205,sys:at.length?"outrigger":"core",outAt:at,coreK:.32,lean:Math.round(d*.38),m:"white"});
         const b=part("bar","db",190,0,{w:72,d:62,h:Math.round(d*2.1),m:bad?"bad":"green",grow:1});
         return {B:[t,b],L:[above(t,at.length?`아웃리거 ${at.length}곳`:"코어만",{tone:at.length?"sun":"mute"}),above(b,`${d}cm`,{tone:bad?"bad":"ok"}),under(b,"허용 40cm")],V:[[190,0,185]]};
       }},
      {n:"세장비 한계",k:"직접 해보기",h:"건물이 가늘수록 옆힘에 약해요",
       b:`<p>2장의 기둥처럼 건물도 높이÷폭(<b>형상비</b>)이 클수록 옆힘에 크게 휘어요. 높이 200m 건물의 바닥 폭을 바꿔 봐요.</p>`,
       c:S=>{ const r=200/S.bw, d=dSlend(S.bw); return ctl(range("바닥 폭 B","bw",S.bw,20,50,5,S.bw+"m","가늚 20m","넓음 50m"))+`<p>형상비 <b>${r.toFixed(1)}</b>, 처짐은 <b>${num1(d)}cm</b>예요. ${r>=8?"아주 가늘어 특수 댐퍼와 고강성 뼈대가 꼭 필요해요.":r>=6?"보통 초고층의 넉넉한 한계(6~7, 예시)를 넘기기 시작해요.":"바닥이 넉넉해 옆힘을 안정적으로 버텨요."}</p>`; },
       scene:S=>{
         const r=200/S.bw, d=dSlend(S.bw), bad=d>40, wpx=Math.round(44+S.bw*1.6);
         const t=part("structure4Tower","tw",-55,0,{w:wpx,d:wpx,h:205,sys:"tube",lean:Math.min(40,Math.round(d*.18)),m:bad?"bad":"white"});
         const b=part("bar","db",190,0,{w:72,d:62,h:Math.min(185,Math.round(d*.9)),m:bad?"bad":"green",grow:1});
         return {B:[t,b],L:[under(t,`형상비 ${r.toFixed(1)}`),above(b,`처짐 ${num1(d)}cm`,{tone:bad?"bad":"ok"})],V:[[190,0,195]]};
       }},
      {n:"구조 비교",k:"개념",h:"높이에 따라 쓰는 뼈대가 달라요",legend:"층수 범위는 대략 예시이며 바람·지진·재료에 따라 달라요.",
       b:`<table class="calc"><tr><th>뼈대</th><th>대략 층수</th><th>핵심 원리</th></tr><tr><td><b>일반 골조</b></td><td>~20층</td><td>기둥과 보가 직접 버팀</td></tr><tr><td><b>코어 벽</b></td><td>~40층</td><td>가운데 콘크리트 통</td></tr><tr><td><b>아웃리거</b></td><td>~70층</td><td>코어와 바깥 기둥 연결</td></tr><tr><td><b>가새 튜브</b></td><td>80층 이상</td><td>외벽 전체가 X자 통</td></tr></table><p>높아질수록 힘을 버티는 뼈대를 건물 <b>바깥쪽</b>으로 넓혀요.</p>`,
       scene:()=>{
         const a=part("structure4Tower","t0",-245,0,{w:68,d:68,h:92,fl:3,sys:"frame",m:"white"});
         const b=part("structure4Tower","t1",-82,0,{w:76,d:76,h:132,fl:5,sys:"core",coreK:.38,m:"white"});
         const c=part("structure4Tower","t2",82,0,{w:84,d:84,h:174,fl:6,sys:"outrigger",outAt:[.56,.92],m:"white"});
         const d=part("structure4Tower","t3",248,0,{w:92,d:92,h:216,fl:8,sys:"braced",m:"steel"});
         return {B:[a,b,c,d],L:[under(a,"일반 골조"),above(b,"코어"),under(c,"아웃리거"),above(d,"가새 튜브",{tone:"sun"})]};
       }},
      {n:"층수별 고르기",k:"직접 해보기",h:"건물 높이에 맞는 뼈대를 골라요",legend:EX,
       b:`<p>처짐이 허용치(H÷500, 예시) 이하이면서 비용도 알맞은 뼈대를 골라 보세요.</p>`,
       c:S=>{ const [tn,,lim]=TARG[S.tg], [pn,,ds,msgs]=PICK[S.pk], d=ds[S.tg];
         return ctl(picks("건물 높이","tg",TARG.map(x=>x[0].split(" ")[0]),S.tg)+GAP+picks("뼈대","pk",["일반 골조","아웃리거","가새 튜브"],S.pk))+`<p>${tn} · 처짐 <b>${d}cm</b>(허용 ${lim}cm). ${msgs[S.tg]}</p>`; },
       scene:S=>{
         const [,hM,lim]=TARG[S.tg], [,sy,ds,,oks]=PICK[S.pk], d=ds[S.tg], ok=oks[S.tg];
         const t=part("structure4Tower","tw",-65,0,{w:94,d:94,h:80+hM*.38,sys:sy,outAt:[.55,.92],lean:ok===0?32:8,m:ok===0?"bad":ok===1?"green":"white"});
         const b=part("bar","db",185,0,{w:72,d:62,h:Math.min(180,Math.max(12,Math.round(d*1.5))),m:ok===0?"bad":ok===1?"green":"sun",grow:1});
         return {B:[t,b],L:[above(t,["처짐 초과!","딱 맞는 선택","비용 과다"][ok],{tone:ok===0?"bad":ok===1?"ok":"sun"}),under(t,TARG[S.tg][0]),above(b,`${d}cm / ${lim}cm`,{tone:ok===0?"bad":"ok"})],V:[[185,0,195],[-65,0,220]]};
       }}
    ]};
})();

/* ═════════ 레슨 3: 다리 형식 비교 ═════════ */
const BRIDGEFORM=(()=>{
  const FORMS=[
    ["거더교","girder","곧은 보가 휨으로 버텨요. 만들기 쉽고 짧은 구간에 많이 써요."],
    ["트러스교","truss","삼각형 뼈대가 당김과 압축으로 나눠 받아 보보다 가벼워요."],
    ["아치교","arch","활 모양 곡선이 무게를 압축으로 바꿔 양쪽 바위 땅으로 밀어요."],
    ["사장교","stayed","주탑에서 뻗은 부채꼴 줄이 상판을 직접 붙들어 긴 강을 건너요."],
    ["현수교","susp","양끝에 맨 굵은 주케이블에 상판을 매달아 가장 긴 바다를 건너요."]
  ];
  const SPANS=[30,80,180,350,600,1000,1500];
  const spanKind=L=>L<=50?0:L<=120?1:L<=240?2:L<=700?3:4;
  const Harch=f=>Math.round(20*80*80/(8*f));
  const Mcar=a=>Math.round(200*a*(20-a)/20);
  const SITES=[
    ["폭 50m 작은 하천 · 흙 땅","soft",0,"짧은 강은 만들기 쉽고 싼 <b>거더교</b>가 알맞아요."],
    ["폭 160m 바위 협곡 · 암반","rock",2,"양쪽 바위가 단단해 수평 반력을 버티는 <b>아치교</b>가 좋아요."],
    ["폭 1,200m 깊은 바다","rock",4,"1km가 넘는 바다는 주케이블로 매다는 <b>현수교</b>가 알맞아요."]
  ];
  const BOPT=[["거더교","girder"],["아치교","arch"],["현수교","susp"]];
  const judge=(si,bi)=>{
    if(si===0) return bi===0?[1,"정답! 50m는 거더교로 빠르고 저렴하게 지어요."]:bi===1?[0,"흙 땅이 약해 아치의 수평 반력을 버티기 어려워요."]:[0,"50m에 현수교는 주탑과 앵커리지 비용이 너무 커요."];
    if(si===1) return bi===1?[1,"정답! 단단한 바위가 아치가 옆으로 미는 힘을 든든히 받아요."]:bi===0?[0,"160m를 기둥 없이 거더로만 건너기엔 보가 너무 무거워져요."]:[0,"160m 협곡에는 현수교보다 아치교가 더 간결하고 단단해요."];
    return bi===2?[1,"정답! 1,200m는 현수교가 가장 유리한 초장대 경간이에요."]:bi===0?[0,"거더교는 자기 무게 때문에 1,200m를 기둥 없이 건너기 어려워요."]:[0,"1,200m 아치는 너무 거대해 시공과 무게 한계를 넘어요."];
  };
  return {id:"bridge-forms",title:"다리 형식 비교",sub:"거더, 아치, 트러스, 사장교, 현수교는 힘 받는 방식이 달라요.",legend:SIM,
    key:"거더교 트러스교 아치교 사장교 현수교 경간 수평 반력 이동 하중 휨모멘트",
    init:()=>({step:0,fm:0,sp:2,af:16,pos:10,si:0,bi:0}),
    goals:[["다섯 가지 다리 형식",0],["경간에 따라 바뀌는 형식",1],["보의 휨과 아치의 압축",2],["아치 수평 반력 계산",3],["움직이는 차와 모멘트",4],["현장 조건에 맞춰 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["선택한 다리",FORMS[S.fm][0],1]];
      if(s===1){ const L=SPANS[S.sp], k=spanKind(L); return [["경간 L",num(L)+"m",0],["어울리는 형식",FORMS[k][0],1]]; }
      if(s===2) return [["거더교","위 압축 · 아래 당김",0],["아치교","전체 압축 · 옆 밀림",1]];
      if(s===3) return [["아치 높이 f",S.af+"m",0],["수평 반력 H",num(Harch(S.af))+"kN",1]];
      if(s===4){ const a=S.pos, rA=200*(20-a)/20, rB=200*a/20; return [["왼쪽 / 오른쪽 반력",`${rA} / ${rB}kN`,0],["차 아래 모멘트",num(Mcar(a))+"kN·m",1]]; }
      if(s===5) return [["위 가로대","압축 (눌림)",0],["아래 가로대","인장 (당김)",1]];
      const [ok]=judge(S.si,S.bi); return [["현장",SITES[S.si][0].split(" ·")[0],0],["판정",ok?"알맞아요":"다시 골라요",ok?1:0]];
    },
    steps:[
      {n:"다섯 형식",k:"직접 해보기",h:"다섯 다리를 하나씩 살펴봐요",legend:EX,
       b:`<p>vehicle 앱에서 다리 힘을 만났다면, 이제 다섯 형식의 뼈대와 힘을 숫자로 견줘요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("다리 형식","fm",FORMS.map(x=>x[0]),S.fm))+`<p><b>${FORMS[S.fm][0]}</b>: ${FORMS[S.fm][2]}</p>`,
       scene:S=>{ const b=part("structure4Bridge","br",0,0,{kind:FORMS[S.fm][1],car:.5,sag:.65}); return {B:[b],L:[above(b,FORMS[S.fm][0],{tone:"sun"}),under(b,"기둥 사이 거리 = 경간")]}; }},
      {n:"경간과 형식",k:"직접 해보기",h:"기둥 사이가 길어지면 형식이 바뀌어요",legend:"경간 범위는 대략 예시이며 지반과 재료에 따라 달라요.",
       b:`<p>기둥 사이 거리(<b>경간</b>)가 길어지면 다리 자기 무게가 급격히 커져요. 그래서 길이에 따라 쓰는 형식이 달라요.</p>`,
       c:S=>{ const L=SPANS[S.sp], k=spanKind(L); return ctl(range("경간 L","sp",S.sp,0,SPANS.length-1,1,num(L)+"m","30m","1,500m"))+`<p>${num(L)}m에는 보통 <b>${FORMS[k][0]}</b>가 알맞아요. ${k<2?"짧은 구간은 단순한 보나 트러스가 가장 경제적이에요.":k===2?"협곡처럼 양끝 지반이 단단하면 아치가 멋지게 버텨요.":k===3?"수백 미터 강과 바다에서는 사장교가 널리 쓰여요.":"1km 이상 초장대 구간은 현수교의 무대예요."}</p>`; },
       scene:S=>{ const L=SPANS[S.sp], k=spanKind(L), b=part("structure4Bridge","br",0,0,{kind:FORMS[k][1],sag:.7,car:.45}); return {B:[b],L:[above(b,`경간 ${num(L)}m → ${FORMS[k][0]}`,{tone:"sun"})]}; }},
      {n:"보 vs 아치",k:"개념",h:"보는 아래가 당겨지고 아치는 눌려요",legend:EX,
       b:`<p>곧은 보(거더)는 무게를 받으면 아래로 휘며 위는 눌리고 <b>아래는 당겨져요</b>. 콘크리트는 당김에 약해 철근이 필요해요.</p><p>반면 아치는 곡선을 따라 무게를 <b>압축</b>으로만 흘려보내 돌이나 콘크리트로도 길게 지을 수 있어요.</p>`,
       scene:()=>{
         const bm=part("structure4Member","bm",-155,0,{mode:"beam",bend:16,hi:"sun",w:210,d:70,h:115});
         const ar=part("structure4Bridge","br",145,0,{kind:"arch",sag:.72,hi:"ok",w:250,d:78,h:130});
         return {B:[bm,ar],L:[above(bm,"거더: 아래가 당겨짐",{tone:"sun"}),under(bm,"휨으로 버팀"),above(ar,"아치: 전체가 눌림",{tone:"ok"}),under(ar,"양옆 땅으로 밀림")]};
       }},
      {n:"아치 수평력",k:"직접 해보기",h:"아치가 낮을수록 옆으로 세게 밀어요",
       b:`<p>경간 80m, 하중 20kN/m 아치의 <b>수평 반력</b>은 H = wL² ÷ (8f)예요.</p>`,
       c:S=>{ const H=Harch(S.af); return ctl(range("아치 높이 f","af",S.af,8,24,4,S.af+"m","납작 8m","높음 24m"))+`<p>옆으로 미는 힘은 <b>${num(H)}kN</b>. ${S.af<=12?"납작할수록 힘이 커져 단단한 암반이 필요해요.":"높을수록 수평 힘이 크게 줄어요."}</p>`; },
       r:`땅이 못 버티면 양끝을 줄로 묶는 타이드 아치를 써요.`,
       scene:S=>{
         const H=Harch(S.af), sag=(S.af-6)/20, bad=H>=1500;
         const br=part("structure4Bridge","br",-55,0,{w:280,d:82,h:140,kind:"arch",sag,hi:bad?"bad":"ok"});
         const bar=part("bar","hb",210,0,{w:68,d:60,h:Math.round(H/12),m:bad?"bad":"sun",grow:1});
         return {B:[br,bar],L:[above(br,`아치 높이 ${S.af}m`),above(bar,`수평력 ${num(H)}kN`,{tone:bad?"bad":"sun"})],
           W:[{p:[[-185,0,28],[-245,0,28]],tone:bad?"bad":"sun",arrow:1},{p:[[75,0,28],[135,0,28]],tone:bad?"bad":"sun",arrow:1}],V:[[210,0,185]]};
       }},
      {n:"달리는 차",k:"직접 해보기",h:"차가 움직이면 가장 큰 힘 자리도 변해요",
       b:`<p>1장에서 배운 보 계산을 다리에 써 봐요. 길이 20m 거더교 위를 <b>200kN 트럭</b>이 지나갈 때 휨모멘트 M = P·a·b ÷ L이에요.</p>`,
       c:S=>{ const a=S.pos, m=Mcar(a); return ctl(range("트럭 위치 (왼쪽에서)","pos",S.pos,2,18,2,a+"m","왼쪽 2m","오른쪽 18m"))+`<p>트럭 바로 아래 모멘트는 <b>${num(m)}kN·m</b>예요. ${a===10?"한가운데에 왔을 때 모멘트가 <b>가장 커져요</b> (PL÷4 = 1,000kN·m)!":"트럭이 끝쪽에 가까울수록 그쪽 받침이 무게를 더 많이 받아요."}</p>`; },
       scene:S=>{
         const a=S.pos, m=Mcar(a), u=a/20;
         const br=part("structure4Bridge","br",-55,0,{w:290,d:82,h:135,kind:"girder",piers:0,car:u,bend:Math.round(m/80)});
         const bar=part("bar","mb",215,0,{w:68,d:60,h:Math.max(12,Math.round(m/6)),m:a===10?"bad":"acc",grow:1});
         return {B:[br,bar],L:[above(br,`트럭 ${a}m 지점`),under(br,`왼쪽 ${200*(20-a)/20}kN · 오른쪽 ${200*a/20}kN`),above(bar,`${num(m)}kN·m`,{tone:a===10?"bad":"sun"})],V:[[215,0,185]]};
       }},
      {n:"트러스의 힘",k:"개념",h:"보 속을 비워 삼각형으로 가볍게 해요",legend:EX,
       b:`<p>두꺼운 강철 보를 길게 만들면 자기 무게가 너무 무거워요. 1장에서 배운 <b>트러스</b>로 속을 비우면 무게가 확 줄어요.</p><p>위 가로대는 눌리고(압축), 아래 가로대는 당겨지며(인장), 빗변 막대가 힘을 기둥까지 전해 줘요.</p>`,
       r:`철도 다리처럼 아주 무거운 기차가 지나가는 중경간 구간에서 트러스교가 많이 쓰여요.`,
       scene:()=>{
         const br=part("structure4Bridge","br",0,0,{kind:"truss",car:.5,sag:.6});
         return {B:[br],L:[above(br,"위 가로대: 압축 (파랑)",{tone:"sun"}),under(br,"아래 가로대: 인장 (빨강)")]};
       }},
      {n:"현장 형식 고르기",k:"직접 해보기",h:"강 폭과 땅을 보고 다리를 골라요",legend:EX,
       b:`<p>강 폭과 땅 조건에 가장 어울리는 다리 형식을 골라 보세요.</p>`,
       c:S=>{ const [ok,msg]=judge(S.si,S.bi);
         return ctl(picks("현장","si",["50m 하천","160m 협곡","1,200m 바다"],S.si)+GAP+picks("다리 선택","bi",BOPT.map(x=>x[0]),S.bi))+`<p>${msg}</p>`; },
       scene:S=>{
         const [,soil]=SITES[S.si], [ok]=judge(S.si,S.bi);
         const br=part("structure4Bridge","br",0,0,{kind:BOPT[S.bi][1],soil,sag:.72,hi:ok?"ok":"bad",car:.5});
         return {B:[br],L:[above(br,ok?"현장에 딱 맞아요!":"조건과 안 맞아요",{tone:ok?"ok":"bad"}),under(br,SITES[S.si][0])]};
       }}
    ]};
})();

/* ═════════ 레슨 4: 케이블이 버티는 다리 ═════════ */
const CABLEBR=(()=>{
  const Hsusp=(w,L,h)=>w*L*L/(8*h), Tsusp=(w,L,h)=>Math.hypot(Hsusp(w,L,h),w*L/2);
  const Tstay=deg=>1000/Math.sin(deg*Math.PI/180), Cstay=deg=>1000/Math.tan(deg*Math.PI/180);
  const ANCH_NEED=Math.ceil(200/.6+80); // 414 MN
  const SEA=[
    ["400m · 물렁한 땅","soft",0,["정답! 400m는 사장교가 경제적이고 앵커리지 부담이 적어요.","물렁한 땅에 거대한 현수교 앵커리지를 세우면 비용이 크게 늘어요."]],
    ["800m · 단단한 암반","rock",2,["좋아요! 800m는 대형 사장교가 강성과 비용 면에서 아주 좋아요.","좋아요! 단단한 암반이라 현수교도 안정적으로 지을 수 있어요."]],
    ["1,500m · 깊은 바다","rock",1,["1,500m 사장교는 상판 압축력과 바람 시공 한계가 아주 커요.","정답! 1km가 넘는 바다는 주케이블이 버티는 현수교가 유리해요."]]
  ];
  return {id:"cable-bridges",title:"케이블이 버티는 다리",sub:"가느다란 강철 줄이 수천 톤 다리를 어떻게 들까요?",legend:SIM,
    key:"현수교 사장교 주케이블 장력 새그 앵커리지 케이블 각도 주탑 자정식",
    init:()=>({step:0,L:800,w:200,sh:80,aw:450,ang:35,unb:0,fix:0,sea:0,pk:0}),
    goals:[["케이블이 가벼운 이유",0],["현수교 주케이블 장력 계산",1],["처짐 높이 h와 장력의 맞바꿈",2],["앵커리지의 힘 균형",3],["사장교 케이블 각도와 힘",4],["현수교와 사장교 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주케이블","당김 (인장)",1],["주탑","누름 (압축)",0]];
      if(s===1){ const H=Hsusp(S.w,S.L,80), Tm=Tsusp(S.w,S.L,80); return [["수평 장력 H",num(H/1000)+"MN",1],["최대 장력 T",num(Tm/1000)+"MN",0]]; }
      if(s===2){ const H=Hsusp(200,800,S.sh); return [["처짐 높이 h",S.sh+"m",0],["수평 장력 H",num(H/1000)+"MN",1],["h ÷ L","1 / "+(800/S.sh).toFixed(1),0]]; }
      if(s===3){ const fr=.6*(S.aw-80), ok=fr>=200; return [["버티는 마찰력",num(fr)+"MN",1],["당기는 수평력","200MN",0],["상태",ok?"안전":"미끄러짐",ok?0:1]]; }
      if(s===4) return [["줄 장력 T",num(Tstay(S.ang))+"kN",1],["상판 압축 C",num(Cstay(S.ang))+"kN",0]];
      if(s===5){ const lean=S.unb&&!S.fix; return [["주탑 수평 균형",lean?"한쪽으로 쏠림":"균형 유지",lean?1:0]]; }
      const ok=SEA[S.sea][2]===2||SEA[S.sea][2]===S.pk; return [["조건",SEA[S.sea][0],0],["선택",S.pk?"현수교":"사장교",ok?1:0]];
    },
    steps:[
      {n:"당김만 받아요",k:"개념",h:"케이블은 당기는 힘만 받아서 가벼워요",legend:EX,
       b:`<p>vehicle 앱에서 본 줄다리를 이제 숫자로 풀어요. 강철 줄은 누르면 바로 휘지만(좌굴) <b>당기면</b> 강도를 끝까지 써요.</p><p>현수교는 주케이블이 당김을, 거대한 주탑이 누름을 나눠 맡아 1km 넘는 바다를 건너요.</p>`,
       scene:()=>{
         const br=part("structure4Bridge","br",0,0,{kind:"susp",sag:.65,hi:"sun",car:.5});
         return {B:[br],L:[above(br,"주케이블: 강한 당김",{tone:"sun"}),under(br,"주탑: 압축 · 상판: 매달림")]};
       }},
      {n:"주케이블 장력",k:"직접 해보기",h:"현수교 줄에 걸리는 힘을 계산해요",
       b:`<p>무게 w, 경간 L, 처짐 h=80m일 때 가운데 수평 장력은 <b>H = wL² ÷ (8h)</b>예요.</p>`,
       c:S=>{ const H=Hsusp(S.w,S.L,80)/1000, T=Tsusp(S.w,S.L,80)/1000;
         return ctl(range("경간 L","L",S.L,400,1200,200,num(S.L)+"m","400m","1,200m")+range("다리 무게 w","w",S.w,100,300,50,S.w+"kN/m","가벼움","무거움"))+`<p>수평 장력 <b>${num(H)}MN</b>(1MN≈100톤), 최대 장력 <b>${num(T)}MN</b>. 경간 2배면 장력은 4배예요.</p>`; },
       scene:S=>{
         const H=Hsusp(S.w,S.L,80)/1000, hot=H>300;
         const br=part("structure4Bridge","br",-55,0,{w:280,d:82,h:140,kind:"susp",sag:.62,hi:hot?"bad":"sun"});
         const bar=part("bar","tb",210,0,{w:68,d:60,h:Math.min(185,Math.max(14,Math.round(H*.32))),m:hot?"bad":"sun",grow:1});
         return {B:[br,bar],L:[under(br,`경간 ${num(S.L)}m`),above(bar,`장력 ${num(H)}MN`,{tone:hot?"bad":"sun"})],V:[[210,0,195]]};
       }},
      {n:"처짐 높이 h",k:"직접 해보기",h:"줄을 팽팽하게 할수록 장력이 폭증해요",
       b:`<p>빨랫줄을 팽팽히 당길수록 손이 아픈 것과 같아요. 경간 800m, w=200kN/m에서 <b>처짐 높이 h</b>를 바꿔 봐요.</p>`,
       c:S=>{ const H=Hsusp(200,800,S.sh)/1000; return ctl(range("처짐 높이 h","sh",S.sh,40,140,20,S.sh+"m","팽팽 40m","느슨 140m"))+`<p>장력은 <b>${num(H)}MN</b>이에요. ${S.sh<=60?"줄이 팽팽해 장력이 폭증해요! 굵은 케이블이 필요해요.":S.sh>=120?"장력은 줄지만 주탑을 아주 높게 세워야 해 공사비가 커져요.":"주탑 높이와 장력의 균형이 좋아 실제 현수교가 많이 쓰는 비율(약 L÷10, 예시)이에요."}</p>`; },
       scene:S=>{
         const H=Hsusp(200,800,S.sh)/1000, sag=(S.sh-20)/125, hot=S.sh<=60;
         const br=part("structure4Bridge","br",-65,0,{w:270,d:82,h:145,kind:"susp",sag,hi:hot?"bad":"ok"});
         const b1=part("bar","tb",155,0,{w:54,d:54,h:Math.min(185,Math.round(H*.44)),m:hot?"bad":"sun",grow:1});
         const b2=part("bar","th",255,0,{w:54,d:54,h:Math.round(S.sh*1.15),m:"acc",grow:1});
         return {B:[br,b1,b2],L:[under(br,`처짐 ${S.sh}m`),above(b1,`장력 ${num(H)}MN`,{tone:hot?"bad":"sun"}),under(b2,`주탑 ${S.sh+40}m`)],V:[[155,0,190]]};
       }},
      {n:"앵커리지",k:"직접 해보기",h:"양끝의 거대한 덩어리가 줄을 붙잡아요",
       b:`<p>줄이 수평 200MN, 위로 80MN 당겨요. 양끝 콘크리트 덩어리(<b>앵커리지</b>) 마찰이 이를 버텨야 해요.</p>`,
       c:S=>{ const fr=.6*(S.aw-80), ok=fr>=200; return ctl(range("앵커리지 무게 W","aw",S.aw,150,550,50,S.aw+"MN","150MN","550MN"))+`<p>마찰력 <b>${num(fr)}MN</b>. ${ok?"200MN을 버텨 안전해요!":"<b>끌려가요!</b> "+ANCH_NEED+"MN 이상 필요해요."}</p>`; },
       r:`실제는 안전율을 곱하거나 단단한 암반 터널에 줄을 고정해요.`,
       scene:S=>{
         const fr=.6*(S.aw-80), ok=fr>=200;
         const an=part("structure4Member","an",-50,0,{w:250,d:88,h:132,mode:"anchor",mass:(S.aw-150)/400,slide:ok?0:24,hi:ok?"ok":"bad"});
         const bar=part("bar","fb",205,0,{w:68,d:58,h:Math.min(180,Math.max(12,Math.round(fr*.55))),m:ok?"green":"bad",grow:1});
         return {B:[an,bar],L:[above(an,ok?"단단히 버팀":"끌려감!",{tone:ok?"ok":"bad"}),under(an,`무게 ${S.aw}MN`),above(bar,`마찰 ${num(fr)}MN`,{tone:ok?"ok":"bad"})],V:[[205,0,185]]};
       }},
      {n:"사장교 각도",k:"직접 해보기",h:"사장교는 줄 각도가 낮을수록 힘이 커져요",
       b:`<p>사장교는 주탑에서 상판으로 줄을 곧장 매달아요. 1,000kN을 드는 줄의 장력은 <b>T = P ÷ sin θ</b>, 상판 압축은 <b>P ÷ tan θ</b>예요.</p>`,
       c:S=>{ const T=Tstay(S.ang), C=Cstay(S.ang); return ctl(range("케이블 각도 θ","ang",S.ang,15,60,5,S.ang+"°","낮음 15°","가파름 60°"))+`<p>줄 장력 <b>${num(T)}kN</b>, 상판을 누르는 힘 <b>${num(C)}kN</b>이에요. ${S.ang<=20?"줄이 너무 누워 힘과 압축이 모두 폭증해요!":S.ang>=50?"줄 힘은 작지만 주탑이 높아져요.":"보통 25°~45° 사이에서 주탑 높이와 장력의 균형을 맞춰요."}</p>`; },
       scene:S=>{
         const T=Tstay(S.ang), C=Cstay(S.ang), hot=S.ang<=20;
         const br=part("structure4Bridge","br",-70,0,{w:265,d:80,h:145,kind:"stayed",sag:(S.ang-10)/55,hi:hot?"bad":"sun"});
         const b1=part("bar","bt",145,0,{w:54,d:52,h:Math.min(185,Math.round(T/22)),m:hot?"bad":"sun",grow:1});
         const b2=part("bar","bc",250,0,{w:54,d:52,h:Math.min(185,Math.round(C/22)),m:"acc",grow:1});
         return {B:[br,b1,b2],L:[under(br,`각도 ${S.ang}°`),above(b1,`장력 ${num(T)}kN`,{tone:hot?"bad":"sun"}),under(b2,`압축 ${num(C)}kN`)],V:[[145,0,190]]};
       }},
      {n:"주탑의 균형",k:"직접 해보기",h:"사장교는 양쪽 줄이 서로 균형을 맞춰요",legend:EX,
       b:`<p>사장교는 주탑 양쪽 줄이 서로 반대 방향으로 당겨 수평 힘이 상쇄돼요. 그래서 거대한 앵커리지가 없어도 돼요.</p>`,
       c:S=>{ const lean=S.unb&&!S.fix; return ctl(picks("차량 배치","unb",["양쪽 고르게","오른쪽만 가득"],S.unb)+GAP+picks("뒤쪽 고정","fix",["주탑 혼자 버팀","양끝에 정착(보강)"],S.fix))+`<p>${!S.unb?"양쪽 줄의 수평 힘이 똑같이 맞서 주탑은 곧장 아래로만 눌려요.":lean?"오른쪽이 무거워 주탑 꼭대기가 오른쪽으로 쏠려요. 뒤쪽 고정이 필요해요.":"뒤쪽 끝단 케이블이 잡아 주어 불균형 하중에도 주탑이 안정돼요."}</p>`; },
       scene:S=>{
         const lean=S.unb&&!S.fix;
         const br=part("structure4Bridge","br",0,0,{kind:"stayed",sag:.72,car:S.unb?.78:.5,unbal:lean?1:0,hi:lean?"bad":"ok"});
         return {B:[br],L:[above(br,lean?"주탑이 한쪽으로 쏠림":"양쪽 수평 힘 균형",{tone:lean?"bad":"ok"}),under(br,S.fix?"끝단 보강 케이블 작동":"자정식 사장교")]};
       }},
      {n:"현수교 vs 사장교",k:"직접 해보기",h:"어느 바다에 어떤 다리가 알맞을까요?",legend:EX,
       b:`<p>경간과 땅 상태를 보고 사장교와 현수교 가운데 알맞은 형식을 골라 보세요.</p>`,
       c:S=>{ const [, ,ans,msgs]=SEA[S.sea], ok=ans===2||ans===S.pk;
         return ctl(picks("바다 조건","sea",SEA.map(x=>x[0]),S.sea)+GAP+picks("다리 선택","pk",["사장교","현수교"],S.pk))+`<p>${msgs[S.pk]}</p>`; },
       scene:S=>{
         const [,soil,ans]=SEA[S.sea], ok=ans===2||ans===S.pk;
         const br=part("structure4Bridge","br",0,0,{kind:S.pk?"susp":"stayed",soil,sag:.72,hi:ok?"ok":"bad",car:.5});
         return {B:[br],L:[above(br,ok?"좋은 선택이에요!":"조건에 불리해요",{tone:ok?"ok":"bad"}),under(br,SEA[S.sea][0])]};
       }}
    ]};
})();

/* ═════════ 레슨 5: 설계 한 번 해 보기 ═════════ */
const DESIGNPICK=(()=>{
  // 문제 1: L=6m, P=40kN, E=200GPa(예시) → δ(mm) = 90000 / I(cm⁴), 허용 20mm(L/300 예시)
  const BEAMS=[["작은 H형 (I=3,000)",3000,30,.55,0,"처짐 30mm로 허용 20mm를 넘겨요."],
               ["중간 H형 (I=5,000)",5000,18,.82,1,"처짐 18mm로 통과! 강철도 아껴 <b>최적</b>이에요."],
               ["큰 H형 (I=10,000)",10000,9,1.15,2,"9mm로 아주 튼튼하지만 강철이 두 배 가까이 들어 비싸요."]];
  // 문제 2: L=4m, E=200GPa(예시), N=800kN → Pcr(kN) = 1.2337 * I * (brace ? 4 : 1)
  const Pcr=(ci,br)=>Math.round((ci?1000:500)*1.2337*(br?4:1));
  // 문제 3: 강진 지역 5층 응급 병원, 단단한 지반
  const QOPT=[["일반 내진",.45,0,"건물은 안 무너지지만 0.45g 흔들림에 수술실 장비가 넘어질 수 있어요."],
              ["제진 (댐퍼)",.28,2,"흔들림을 줄여 0.28g로 낮추지만 정밀 장비 보호엔 면진이 더 유리해요."],
              ["면진 (고무 받침)",.12,1,"주기를 늘려 0.12g로 뚝 낮춰요! 단단한 땅의 저층 병원에 <b>최적</b>이에요."]];
  // 문제 4: 해안 70층(280m, 허용 처짐 56cm, 가속도 20gal 예시)
  const T4=(sh,sy)=>{ const d=[[95,52],[64,35]][sh][sy], a=[[32,24],[21,14]][sh][sy]; return {d,a,ok:d<=56&&a<=20}; };
  // 문제 5: 500m 바다, 물렁한 땅
  const B5=[["거더교","girder",0,"500m는 보 자기 무게 때문에 지을 수 없어요."],
            ["아치교","arch",0,"물렁한 땅이 아치의 큰 수평 반력을 못 버텨요."],
            ["사장교","stayed",1,"500m 경간과 물렁한 땅에 가장 경제적인 <b>최적</b> 선택이에요!"],
            ["현수교","susp",2,"500m도 가능하지만 물렁한 땅에 거대한 앵커리지 비용이 너무 커요."]];
  // 전체 되짚기
  const RECAP=[
    ["보가 너무 처짐","δ = PL³ ÷ (48EI)","단면 높이 h를 키워 I를 크게 해요.","2장 처짐과 좌굴"],
    ["기둥이 갑자기 휨","P = π²EI ÷ (KL)²","중간 가로대를 넣어 유효 길이 KL을 줄여요.","2장 처짐과 좌굴"],
    ["지진으로 크게 흔들림","T = 2π√(m÷k)","고무 면진이나 댐퍼로 힘과 흔들림을 낮춰요.","3장 지진"],
    ["초고층 바람 흔들림","q = 0.6v² · T = B÷(0.14v)","모서리를 깎고 아웃리거·튜브로 뼈대를 묶어요.","4장 높은 건물과 다리"],
    ["바다 1,000m 건너기","H = wL² ÷ (8h)","당김만 받는 현수교 주케이블과 앵커리지를 써요.","4장 높은 건물과 다리"]
  ];
  return {id:"design-final",title:"설계 한 번 해 보기",sub:"1장부터 4장까지 배운 계산으로 다섯 가지 현장을 직접 풀어요.",legend:SIM,
    key:"구조 설계 종합 보 단면 오일러 좌굴 면진 해안 초고층 다리 형식",
    init:()=>({step:0,bm:1,ci:0,br:0,qk:2,tsh:1,tsy:1,b5:2,rc:0}),
    goals:[["구조 설계의 네 단계",0],["문제 1: 사무실 보 단면",1],["문제 2: 기둥 좌굴 확인",2],["문제 3: 병원 내진 방식",3],["문제 4: 해안 초고층",4],["문제 5: 500m 바다 다리",5],["앱 전체 되짚기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["설계 흐름","하중 → 계산 → 확인 → 선택",1]];
      if(s===1){ const b=BEAMS[S.bm]; return [["중앙 처짐",b[2]+"mm",1],["허용 예시","20mm 이하",0],["판정",["초과","최적","과설계"][b[4]],b[4]===1?1:0]]; }
      if(s===2){ const p=Pcr(S.ci,S.br), ok=p>=800; return [["좌굴 하중",num(p)+"kN",1],["누르는 힘","800kN",0],["판정",ok?"안전":"좌굴 위험",ok?0:1]]; }
      if(s===3){ const q=QOPT[S.qk]; return [["층 가속도",q[1]+"g",1],["판정",["장비 위험","최적","보통"][q[2]],q[2]===1?1:0]]; }
      if(s===4){ const r=T4(S.tsh,S.tsy); return [["처짐 / 허용",`${r.d} / 56cm`,r.d>56?1:0],["가속도",r.a+"gal",r.a>20?1:0],["판정",r.ok?"통과":"보완 필요",r.ok?1:0]]; }
      if(s===5){ const b=B5[S.b5]; return [["선택",b[0],0],["판정",["불가","최적","비용 과다"][b[2]],b[2]===1?1:0]]; }
      return [["먼저 볼 식",RECAP[S.rc][1],1],["배운 장",RECAP[S.rc][3],0]];
    },
    steps:[
      {n:"설계 순서",k:"개념",h:"구조 설계는 네 단계로 풀어요",legend:EX,
       b:`<p>건물과 다리를 설계할 때는 ① <b>하중</b>(무게·지진·바람)을 정하고, ② <b>힘과 처짐</b>을 계산해요.</p><p>그다음 ③ <b>한계</b> 안에 드는지 확인하고, ④ 안전하면서 경제적인 뼈대를 골라요. 다섯 현장을 풀어 봐요.</p>`,
       scene:()=>{
         const a=part("pack","st0",-255,0,{w:64,d:58,h:54,m:"sun",text:"하중"}), b=part("monitor","st1",-85,0,{w:104,d:56,h:96,data:[.2,.5,.8,.6,.4,.7]}),
               c=part("safe","st2",88,0,{w:74,d:64,h:78,icon:"shield",m:"green"}), d=part("structure4Tower","st3",248,0,{w:84,d:84,h:150,sys:"outrigger",outAt:[.6],m:"white"});
         return {B:[a,b,c,d],L:[under(a,"1. 하중 찾기"),above(b,"2. 힘·처짐 계산"),under(c,"3. 한계 확인"),above(d,"4. 설계 완성",{tone:"ok"})],
           W:[{...link(a,b),flow:go2(1.4,"sun",1)},{...link(b,c),flow:go2(1.4,"acc",1)},{...link(c,d),flow:go2(1.4,"green",1)}]};
       }},
      {n:"문제 1: 보",k:"직접 해보기",h:"사무실 보의 단면을 골라요",
       b:`<p>길이 6m, 하중 40kN 강철 보(예시). 허용 처짐 20mm 이하로 골라요.</p>`,
       c:S=>{ const b=BEAMS[S.bm]; return ctl(picks("단면 크기","bm",["작은 H형","중간 H형","큰 H형"],S.bm))+`<p>I=${num(b[1])} → δ=<b>${b[2]}mm</b>. ${b[5]}</p>`; },
       r:`단면 이차모멘트 I는 높이 세제곱에 비례해 키 큰 H형이 유리해요.`,
       scene:S=>{
         const [, ,d,bh,st]=BEAMS[S.bm];
         const bm=part("structure4Member","bm",-55,0,{w:240,d:80,h:126,mode:"beam",bend:Math.round(d*.85),bh,hi:st===0?"bad":st===1?"ok":"sun"});
         const bar=part("bar","db",205,0,{w:68,d:60,h:Math.round(d*5.2),m:st===0?"bad":st===1?"green":"sun",grow:1});
         return {B:[bm,bar],L:[above(bm,["처짐 초과!","안전·경제적","너무 무거움"][st],{tone:st===0?"bad":st===1?"ok":"sun"}),above(bar,`${d}mm / 20mm`,{tone:st===0?"bad":"ok"})],V:[[205,0,185]]};
       }},
      {n:"문제 2: 기둥",k:"직접 해보기",h:"기둥이 좌굴하지 않는지 확인해요",
       b:`<p>길이 4m 핀 기둥(E=200GPa, 예시)이 <b>800kN</b>을 받쳐요. P = π²EI ÷ (KL)²로 확인해요.</p>`,
       c:S=>{ const p=Pcr(S.ci,S.br), ok=p>=800; return ctl(picks("기둥 단면","ci",["가는 I=500","굵은 I=1,000"],S.ci)+GAP+picks("가로 보강","br",["보강 없음","중간 가로대"],S.br))+`<p>좌굴 하중 <b>${num(p)}kN</b>. ${!ok?"800kN 미만이라 <b>옆으로 휘어요!</b>":S.br?"유효 길이가 반이 되어 하중이 <b>4배</b>로 뛰었어요!":"800kN을 넘겨 안전해요."}</p>`; },
       scene:S=>{
         const p=Pcr(S.ci,S.br), ok=p>=800;
         const col=part("structure4Member","cl",-60,0,{w:190,d:76,h:175,mode:"col",colW:S.ci?1.15:.65,brace:S.br,bend:ok?0:24,hi:ok?"ok":"bad"});
         const bar=part("bar","pb",195,0,{w:68,d:60,h:Math.min(180,Math.round(p/14)),m:ok?"green":"bad",grow:1});
         return {B:[col,bar],L:[above(col,ok?"좌굴 안전":"좌굴 위험!",{tone:ok?"ok":"bad"}),under(col,`KL = ${S.br?2:4}m`),above(bar,`${num(p)}kN`,{tone:ok?"ok":"bad"})],V:[[195,0,190]]};
       }},
      {n:"문제 3: 지진",k:"직접 해보기",h:"지진 지역 병원에 맞는 방식을 골라요",legend:EX,
       b:`<p>강진 지역 <b>단단한 땅</b>의 5층 응급 병원. 수술실 장비가 무사해야 해요.</p>`,
       c:S=>{ const q=QOPT[S.qk]; return ctl(picks("지진 대비 방식","qk",["일반 내진","제진 댐퍼","고무 면진"],S.qk))+`<p>가속도 <b>${q[1]}g</b>(예시). ${q[3]}</p>`; },
       r:`면진은 단단한 땅의 저층 중요 시설에 잘 맞으며 둘레 틈이 필요해요.`,
       scene:S=>{
         const [,g,st]=QOPT[S.qk];
         const t=part("structure4Tower","tw",-60,0,{w:115,d:105,h:165,fl:5,iso:S.qk===2?1:0,damp:S.qk===1?1:0,lean:Math.round(g*46),m:st===1?"green":st===2?"white":"bad"});
         const bar=part("bar","gb",195,0,{w:68,d:60,h:Math.round(g*360),m:st===1?"green":st===2?"sun":"bad",grow:1});
         return {B:[t,bar],L:[above(t,QOPT[S.qk][0],{tone:st===1?"ok":st===2?"sun":"bad"}),under(t,"5층 응급 병원"),above(bar,`흔들림 ${g}g`,{tone:st===1?"ok":"bad"})],V:[[195,0,185]]};
       }},
      {n:"문제 4: 해안 초고층",k:"직접 해보기",h:"바람 센 해안의 70층 건물을 설계해요",legend:EX,
       b:`<p>태풍이 오는 해안의 70층(280m) 건물이에요. 처짐 56cm 이하, 꼭대기 가속도 20gal 이하(예시)를 모두 맞춰 봐요.</p>`,
       c:S=>{ const r=T4(S.tsh,S.tsy); return ctl(picks("외관 모양","tsh",["네모 반듯함","위로 좁아짐"],S.tsh)+GAP+picks("내부 뼈대","tsy",["코어만","코어 + 아웃리거"],S.tsy))+`<p>처짐 <b>${r.d}cm</b>, 가속도 <b>${r.a}gal</b>. ${r.ok?"바람 힘과 휨을 함께 잡아 <b>두 기준을 모두 통과</b>했어요!":r.d>56?"처짐이 56cm를 넘어요. 뼈대와 모양을 함께 보강해 보세요.":"처짐은 넘겼지만 가속도가 20gal을 넘어 어지러워요. 외관 모양도 바꿔 보세요."}</p>`; },
       scene:S=>{
         const r=T4(S.tsh,S.tsy);
         const t=part("structure4Tower","tw",-65,0,{w:104,d:104,h:210,shape:S.tsh?"taper":"rect",sys:S.tsy?"outrigger":"core",outAt:[.55,.92],lean:Math.round(r.d*.32),vortex:S.tsh?2:1,m:r.ok?"green":"white"});
         const b1=part("bar","bd",145,0,{w:54,d:52,h:Math.round(r.d*1.8),m:r.d<=56?"green":"bad",grow:1});
         const b2=part("bar","ba",250,0,{w:54,d:52,h:Math.round(r.a*5),m:r.a<=20?"green":"bad",grow:1});
         return {B:[t,b1,b2],L:[under(t,"해안 70층"),above(b1,`처짐 ${r.d}cm`,{tone:r.d<=56?"ok":"bad"}),under(b2,`가속도 ${r.a}gal`,{tone:r.a<=20?"ok":"bad"})],V:[[145,0,190]]};
       }},
      {n:"문제 5: 다리",k:"직접 해보기",h:"경간 500m 바다에 다리를 놓아요",legend:EX,
       b:`<p>바다 폭 500m, 바닥은 <b>물렁한 모래·진흙</b>이에요. 안전하면서 공사비가 지나치지 않은 형식을 골라 보세요.</p>`,
       c:S=>{ const b=B5[S.b5]; return ctl(picks("다리 형식","b5",B5.map(x=>x[0]),S.b5))+`<p><b>${b[0]}</b>: ${b[3]}</p>`; },
       scene:S=>{
         const [nm,kd,st]=B5[S.b5];
         const br=part("structure4Bridge","br",0,0,{kind:kd,soil:"soft",sag:.72,hi:st===1?"ok":st===2?"sun":"bad",car:.5});
         return {B:[br],L:[above(br,["현장에 불가","최적 선택!","공사비 과다"][st],{tone:st===1?"ok":st===2?"sun":"bad"}),under(br,"500m 바다 · 물렁한 땅")]};
       }},
      {n:"전체 되짚기",k:"직접 해보기",h:"상황에 맞는 계산과 해결을 짝지어요",legend:EX,
       b:`<p>구조 설계는 <b>상황 → 계산 → 해결</b>의 연결이에요. 다섯 상황을 눌러 1장부터 4장까지 배운 내용을 되짚어 봐요.</p>`,
       c:S=>{ const [,eq,sol,ch]=RECAP[S.rc]; return ctl(picks("현장 상황","rc",RECAP.map(x=>x[0]),S.rc))+`<p>먼저 <b>${eq}</b>로 계산해요. 해결책: ${sol} (${ch})</p>`; },
       scene:S=>{
         const k=S.rc;
         if(k===0){ const a=part("structure4Member","rc0",0,0,{w:250,d:82,h:132,mode:"beam",bend:10,bh:1.1,hi:"ok"}); return {B:[a],L:[above(a,"δ = PL³ ÷ (48EI)",{tone:"sun"}),under(a,"높은 단면으로 I 키우기")]}; }
         if(k===1){ const a=part("structure4Member","rc1",0,0,{w:200,d:80,h:175,mode:"col",brace:1,bend:0,hi:"ok"}); return {B:[a],L:[above(a,"P = π²EI ÷ (KL)²",{tone:"sun"}),under(a,"가로대로 유효 길이 줄이기")]}; }
         if(k===2){ const a=part("structure4Tower","rc2",0,0,{w:115,d:105,h:175,fl:5,iso:1,m:"green"}); return {B:[a],L:[above(a,"T = 2π√(m÷k)",{tone:"sun"}),under(a,"면진·제진으로 지진 힘 줄이기")]}; }
         if(k===3){ const a=part("structure4Tower","rc3",0,0,{w:110,d:110,h:205,shape:"taper",sys:"outrigger",outAt:[.58,.92],vortex:2,m:"green"}); return {B:[a],L:[above(a,"q = 0.6v² · 와류 깨기",{tone:"sun"}),under(a,"외관 개선 + 아웃리거·튜브")]}; }
         const a=part("structure4Bridge","rc4",0,0,{kind:"susp",sag:.7,hi:"ok",car:.5}); return {B:[a],L:[above(a,"H = wL² ÷ (8h)",{tone:"sun"}),under(a,"주케이블 장력과 앵커리지 균형")]};
       }}
    ]};
})();
