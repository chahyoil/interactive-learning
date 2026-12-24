"use strict";
/* ═════════ 2장: 흙과 벽돌과 짚 (전용 부품 3개 + 5개 레슨) ═════════ */
(()=>{
  const PAL={
    earth:["#d9bb8c","#bd9660","#9b7644"],
    earthWet:["#b8976a","#947044","#72532e"],
    earthDry:["#e7d2ae","#cfb384","#ad8f5f"],
    ram:["#cb9d64","#ae7e45","#8c6130"],
    brick:["#da7e5d","#b8563a","#8e3b24"],
    brickDark:["#9a5444","#793a2d","#5a271d"],
    brickRaw:["#d8be92","#bda072","#9b7e52"],
    stone:["#cac8c0","#9e9c94","#77756e"],
    stoneDark:["#7e848d","#595f68","#3e434a"],
    lime:["#f5f2ea","#e0dbd0","#c5bfb1"],
    limeWet:["#e4e3db","#cac8bd","#adaba0"],
    straw:["#e7c976","#cca64c","#a4812f"],
    strawOld:["#a79878","#867859","#665a40"],
    reed:["#dbc48e","#bc9e64","#967b45"],
    grass:["#dfd7bf","#bfb497","#9a8f73"],
    wood:["#c2925b","#9c6d3b","#785027"],
    tile:["#788492","#56616e","#3b444f"]
  };
  const lerpHex=(a,b,t)=>{
    const k=Math.max(0,Math.min(1,t)), h=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
    const x=h(a), y=h(b); return "#"+[0,1,2].map(i=>Math.round(x[i]+(y[i]-x[i])*k).toString(16).padStart(2,"0")).join("");
  };

  /* 1. 흙·벽돌·돌·미장 벽 부품 */
  ART.oldbuild2Wall=(w,d,h,o)=>{
    const kind=o.kind||"earth";
    let s="";
    if(kind==="earth"){
      const bz=o.base?18:0, wh=Math.max(12,h-bz);
      if(o.base){
        s+=cube(0,0,0,w,d,bz,PAL.stone);
        for(let i=1;i<5;i++) s+=line([[w*i/5,d,0],[w*i/5,d,bz]],"rgba(35,33,29,.45)",1.2);
      }
      if(o.wattle&&!o.coat){
        // 대나무·싸리 뼈대만 보임
        s+=cube(0,0,bz,10,d,wh,PAL.wood)+cube(w-10,0,bz,10,d,wh,PAL.wood)+cube(0,0,bz,w,d,8,PAL.wood)+cube(0,0,h-8,w,d,8,PAL.wood);
        const ym=d/2;
        for(let i=1;i<=5;i++) s+=line([[w*i/6,ym,bz+8],[w*i/6,ym,h-8]],"#8d6634",2.6);
        for(let j=1;j<=4;j++) s+=line([[10,ym,bz+wh*j/5],[w-10,ym,bz+wh*j/5]],"#b58b4e",2.2);
      } else {
        const coat=o.coat||0;
        const wm=o.mix?PAL[o.mix]:coat===3?PAL.lime:coat===2?PAL.earthDry:PAL.earth;
        if(o.wattle&&coat===1){
          const hw=w*.54;
          s+=cube(0,0,bz,hw,d,wh,wm);
          s+=cube(w-10,0,bz,10,d,wh,PAL.wood)+cube(hw,0,bz,w-hw,d,7,PAL.wood)+cube(hw,0,h-7,w-hw,d,7,PAL.wood);
          const ym=d/2;
          for(let i=1;i<=3;i++) s+=line([[hw+(w-hw-10)*i/4,ym,bz+7],[hw+(w-hw-10)*i/4,ym,h-7]],"#8d6634",2.4);
          for(let j=1;j<=4;j++) s+=line([[hw,ym,bz+wh*j/5],[w-10,ym,bz+wh*j/5]],"#b58b4e",2);
        } else {
          s+=cube(0,0,bz,w,d,wh,wm);
        }
        if(o.layers){
          const n=o.layers;
          for(let i=0;i<n;i++){
            const z0=bz+wh*i/n, lh=wh/n;
            if(i%2) s+=onF(1,z0,w-2,lh,d,"rgba(70,45,15,.13)")+onR(1,z0,d-2,lh,w,"rgba(70,45,15,.16)");
            if(i>0) s+=line([[0,d,z0],[w,d,z0],[w,0,z0]],"rgba(55,35,12,.38)",1.2);
          }
        }
        if(o.straw>0){
          const cnt=Math.round(o.straw*18);
          for(let i=0;i<cnt;i++){
            const fx=8+((i*47+13)%Math.max(10,Math.round(w-20))), fz=bz+8+((i*31+7)%Math.max(10,Math.round(wh-16))), dx=(i%2?8:-7), dz=(i%3-1)*3;
            s+=line([[fx,d,fz],[fx+dx,d,fz+dz]],"#e8c86e",1.6);
          }
        }
        if(o.wet>0){
          const wt=wh*Math.min(.75,o.wet*.68);
          s+=onF(0,bz,w,wt,d,"rgba(48,34,18,.32)")+onR(0,bz,d,wt,w,"rgba(48,34,18,.38)");
        }
        if(o.crack>0){
          const cn=o.crack>.5?3:1;
          for(let i=0;i<cn;i++){
            const cx=w*(.25+i*.26), zt=h-6, zm=bz+wh*(.52-(i%2)*.14), zb=bz+wh*(o.crack>.5?.1:.35);
            s+=line([[cx,d,zt],[cx+5,d,zm+8],[cx-4,d,zm],[cx+3,d,zb]],"#3c2b1a",o.crack>.5?2.2:1.5);
          }
        }
      }
      if(o.form){
        const fh=Math.min(wh,36), fz=h-fh;
        s+=cube(-3,d,fz,w+6,6,fh,PAL.wood)+cube(-3,-6,fz,w+6,6,fh,PAL.wood);
        for(const px of [w*.15,w*.5,w*.85]) s+=cube(px-4,d+4,bz,8,6,wh+4,PAL.wood);
      }
      if(o.cap){
        s+=cube(-8,-12,h,w+16,d+24,8,PAL.tile)+pg([[-8,d+12,h+8],[w+8,d+12,h+8],[w+8,d/2,h+20],[-8,d/2,h+20]],PAL.tile[0])+pg([[w+8,-12,h+8],[w+8,d+12,h+8],[w+8,d/2,h+20]],PAL.tile[2]);
      }
      return s;
    }
    if(kind==="brick"){
      const bm=o.fired===0?PAL.brickRaw:o.fired===2?PAL.brickDark:PAL.brick;
      const rows=o.rows||6, pat=o.pat||0, rh=h/rows;
      if(o.cavity){
        const lf=d*.36;
        s+=cube(0,0,0,w,lf,h,bm)+onT(1,lf,w-2,d-lf*2,h-1,"#253042")+onR(lf,1,d-lf*2,h-2,w,"#253042")+cube(0,d-lf,0,w,lf,h,bm);
      } else {
        s+=cube(0,0,0,w,d,h,bm);
      }
      const mc=o.fired===0?"rgba(90,72,46,.55)":"#efe8db";
      for(let r=0;r<rows;r++){
        const z0=r*rh, cols=pat===1?8:pat===2?(r%2?8:4):4, off=pat===3?0:(pat===2?(r%2?.25:0):(r%2?.5:0));
        if(r>0) s+=line([[0,d,z0],[w,d,z0]],"rgba(245,238,225,.75)",1.3)+line([[w,d,z0],[w,0,z0]],"rgba(245,238,225,.55)",1.1);
        for(let c=0;c<cols;c++){
          const x0=w*((c+off)/cols);
          if(x0>2&&x0<w-2) s+=line([[x0,d,z0],[x0,d,z0+rh]],mc,1.2);
          if((r*3+c)%4===0){
            const bx=Math.max(1,x0+1), bw=Math.min(w-bx-1,w/cols-2);
            if(bw>3) s+=onF(bx,z0+1,bw,rh-2,d,"rgba(35,18,10,.12)");
          }
        }
      }
      if(o.wet>0) s+=onF(0,0,w,h*o.wet*.6,d,"rgba(40,28,16,.32)");
      if(o.crack){
        if(pat===3) s+=line([[w*.5,d,h],[w*.5,d,0]],"#e03e2d",3.4);
        else s+=line([[w*.5,d,h],[w*.5,d,h-rh],[w*.62,d,h-rh],[w*.62,d,h-rh*2]],"#3a1d14",2.2);
      }
      return s;
    }
    // kind === "stone"
    const st=o.style||0, sm=st===3?PAL.stoneDark:PAL.stone;
    const sh=Math.min(d*.42,(o.tilt||0)*.85), fy=z=>d-sh*(z/h);
    // 사다리꼴(기울어진) 돌벽 몸체
    s+=pg([[0,0,h],[w,0,h],[w,d-sh,h],[0,d-sh,h]],sm[0]);
    s+=pg([[0,d-sh,h],[w,d-sh,h],[w,d,0],[0,d,0]],sm[1]);
    s+=pg([[w,d-sh,h],[w,0,h],[w,0,0],[w,d,0]],sm[2]);
    const rows=4, rh=h/rows;
    for(let r=0;r<rows;r++){
      const z0=r*rh, z1=(r+1)*rh, y0=fy(z0), y1=fy(z1);
      if(st===1){
        // 다듬은 돌
        if(r>0) s+=line([[0,y0,z0],[w,y0,z0]],"rgba(35,33,29,.55)",1.4);
        const cols=4, off=o.aligned?0:(r%2?.5:0);
        for(let c=0;c<cols;c++){
          const x=w*((c+off)/cols);
          if(x>2&&x<w-2) s+=line([[x,y0,z0],[x,y1,z1]],"rgba(35,33,29,.55)",1.3);
        }
      } else if(st===3){
        // 제주 돌담: 구멍이 숭숭
        const cols=5, cw=w/cols, gp=Math.max(0,Math.min(35,o.gapPct??25))/100;
        for(let c=0;c<cols;c++){
          const ox=(r%2?cw*.4:0), x0=Math.max(2,c*cw+ox-cw*.2), x1=Math.min(w-2,x0+cw*(.96-gp*.55));
          if(x1-x0<6) continue;
          const zm0=z0+rh*(.08+gp*.2), zm1=z1-rh*(.08+gp*.2);
          s+=pg([[x0,fy(zm1),zm1],[x1,fy(zm1),zm1],[x1,fy(zm0),zm0],[x0,fy(zm0),zm0]],(r+c)%2?"#525861":"#676e78",'class="k"');
          if(gp>=.15&&c<cols-1){
            const hx=Math.min(w-5,x1+2), hw=Math.max(4,cw*gp*.65);
            s+=pg([[hx,fy(z1-rh*.25),z1-rh*.25],[hx+hw,fy(z1-rh*.25),z1-rh*.25],[hx+hw,fy(z0+rh*.25),z0+rh*.25],[hx,fy(z0+rh*.25),z0+rh*.25]],"#d8e8f5",NOL);
          }
        }
      } else {
        // 막돌(0) / 큰 돌(2)
        const cols=st===2?3:4, cw=w/cols;
        for(let c=0;c<cols;c++){
          const jig=((r*7+c*5)%5-2)*2.2, x0=Math.max(2,c*cw+(r%2?cw*.35:0)-cw*.15+jig), x1=Math.min(w-2,x0+cw*.86);
          if(x1-x0<10) continue;
          const fill=["#aba9a0","#8f8d85","#bab8af","#9b9990"][(r*3+c)%4];
          s+=pg([[x0+3,y1,z1-2],[x1-3,y1,z1-2],[x1,y0,z0+2],[x0,y0,z0+2]],fill,'class="k"');
          if(o.chink&&c<cols-1){
            const cx=Math.min(w-6,x1+1);
            s+=pg([[cx-3,fy(z0+rh*.55),z0+rh*.55],[cx+5,fy(z0+rh*.55),z0+rh*.55],[cx+4,fy(z0+rh*.2),z0+rh*.2],[cx-2,fy(z0+rh*.2),z0+rh*.2]],"#d6c89c",'class="k"');
          }
        }
      }
    }
    if(o.hole){
      for(const hx of [w*.24,w*.5,w*.76]){
        const hz=14, hy=fy(hz);
        s+=pg([[hx-5,hy,hz+9],[hx+5,hy,hz+9],[hx+5,hy,hz],[hx-5,hy,hz]],"#1c2530",NOL);
      }
    }
    if(o.aligned){
      s+=line([[w*.5,fy(h),h],[w*.5,fy(0),0]],"#d63b2f",3.2);
    }
    if(o.fail){
      // 배부름·무너짐 강조
      s+=cube(w*.28,d-2,h*.42,w*.42,12,h*.28,PAL.stone)+line([[w*.25,d+10,h*.75],[w*.5,d+10,h*.45],[w*.74,d+10,h*.72]],"#d63b2f",3);
    }
    return s;
  };
  SIZE.oldbuild2Wall=[160,40,110];

  /* 2. 초가·기와 지붕 부품 */
  ART.oldbuild2Roof=(w,d,h,o)=>{
    const kind=o.kind||"thatch", wh=30, slope=o.slope||34, rad=slope*Math.PI/180;
    const rh=Math.min(h-wh-16,Math.max(18,(d/2)*Math.tan(rad))), stg=o.stage??4;
    let s="";
    // 아래 집 몸체와 기둥
    s+=cube(12,12,0,w-24,d-24,wh,PAL.earthDry);
    for(const [px,py] of [[10,10],[w-18,10],[10,d-18],[w-18,d-18]]) s+=cube(px,py,0,8,8,wh,PAL.wood);
    if(stg===0){
      // 서까래 뼈대만
      s+=line([[0,d/2,wh+rh],[w,d/2,wh+rh]],PAL.wood[2],4);
      for(let i=0;i<=5;i++){
        const x=w*i/5;
        s+=line([[x,0,wh],[x,d/2,wh+rh],[x,d,wh]],PAL.wood[1],2.6);
      }
      return s;
    }
    const rm=kind==="tile"?PAL.tile:o.aged>.5?PAL.strawOld:[PAL.straw,PAL.reed,PAL.grass][o.matKind||0];
    const tk=kind==="tile"?5:Math.min(18,4+(o.thick||3)*2.8);
    if(stg===1){
      // 뼈대 + 짚단(이엉 엮기)
      s+=line([[0,d/2,wh+rh],[w,d/2,wh+rh]],PAL.wood[2],4);
      for(let i=0;i<=5;i++) s+=line([[w*i/5,0,wh],[w*i/5,d/2,wh+rh],[w*i/5,d,wh]],PAL.wood[1],2.4);
      s+=cube(10,d-6,0,w-20,16,12,rm);
      for(let i=1;i<6;i++) s+=line([[10+(w-20)*i/6,d+10,0],[10+(w-20)*i/6,d+10,12]],rm[2],1.4);
      return s;
    }
    if(rh<d/4) s+=pg([[0,0,wh],[w,0,wh],[w,d/2,wh+rh],[0,d/2,wh+rh]],rm[2]);
    // 오른쪽 박공면 + 지붕 두께
    s+=pg([[w,0,wh],[w,d,wh],[w,d/2,wh+rh]],PAL.earth[2]);
    if(stg===2){
      // 아래 절반만 덮은 모습
      const midY=d*.75, midZ=wh+rh*.5;
      s+=line([[0,d/2,wh+rh],[w,d/2,wh+rh]],PAL.wood[2],3.5);
      for(let i=0;i<=5;i++) s+=line([[w*i/5,d/2,wh+rh],[w*i/5,midY,midZ]],PAL.wood[1],2.2);
      s+=pg([[0,midY,midZ+tk],[w,midY,midZ+tk],[w,d,wh+tk],[0,d,wh+tk]],rm[0]);
      s+=pg([[0,d,wh+tk],[w,d,wh+tk],[w,d,wh],[0,d,wh]],rm[1]);
      s+=pg([[w,midY,midZ],[w,d,wh],[w,d,wh+tk],[w,midY,midZ+tk]],rm[1]);
      return s;
    }
    s+=pg([[w,0,wh],[w,d/2,wh+rh],[w,d,wh],[w,d,wh+tk],[w,d/2,wh+rh+tk],[w,0,wh+tk]],rm[1]);
    // 앞 지붕 경사면
    s+=pg([[0,d/2,wh+rh+tk],[w,d/2,wh+rh+tk],[w,d,wh+tk],[0,d,wh+tk]],rm[0]);
    s+=pg([[0,d,wh+tk],[w,d,wh+tk],[w,d,wh],[0,d,wh]],rm[1]);
    if(kind==="thatch"){
      for(let i=1;i<=3;i++){
        const t=i/4, yy=d/2+(d/2)*t, zz=wh+rh*(1-t)+tk;
        s+=line([[3,yy,zz],[w-3,yy,zz]],rm[2],1.5);
      }
      if(stg>=3){
        // 용마름 + 새끼줄
        s+=pg([[0,d/2-6,wh+rh+tk+3],[w,d/2-6,wh+rh+tk+3],[w,d/2+6,wh+rh+tk+3],[0,d/2+6,wh+rh+tk+3]],rm[1]);
        for(let i=1;i<=4;i++) s+=line([[w*i/5,d/2+4,wh+rh+tk+2],[w*i/5,d,wh+tk+1]],"rgba(105,74,25,.55)",1.4);
      }
    } else {
      // 기와 골
      for(let i=1;i<8;i++) s+=line([[w*i/8,d/2,wh+rh+tk],[w*i/8,d,wh+tk]],rm[2],1.6);
      s+=cube(0,d/2-5,wh+rh+tk-1,w,10,7,PAL.tile);
    }
    if(o.leak>.15){
      const drops=o.leak>.6?4:2;
      for(let i=0;i<drops;i++){
        const lx=26+i*(w-52)/Math.max(1,drops-1);
        s+=line([[lx,d-12,wh-2],[lx,d-12,wh-14]],"#3b82f6",2.6);
      }
    }
    return s;
  };
  SIZE.oldbuild2Roof=[160,120,115];

  /* 3. 가마·반죽통·큰 돌 운반 부품 */
  ART.oldbuild2Kiln=(w,d,h,o)=>{
    const kind=o.kind||"kiln";
    let s="";
    if(kind==="vat"){
      const vh=h*.52;
      s+=cube(0,0,0,w,d,vh,PAL.wood);
      const fill=o.col||lerpHex("#be9660","#ebe6da",o.pale||0);
      s+=onT(8,8,w-16,d-16,vh,fill);
      // 재료 알갱이·짚 표현
      const dots=Math.round((o.grain||.4)*14);
      for(let i=0;i<dots;i++){
        const gx=14+((i*37+9)%Math.max(10,Math.round(w-28))), gy=14+((i*29+11)%Math.max(10,Math.round(d-28)));
        s+=line([[gx,gy,vh],[gx+5,gy-2,vh]],o.dotCol||"#e8c86e",2);
      }
      // 반죽 주걱
      s+=line([[w*.65,d*.55,vh],[w*.86,d*.25,h*.92]],PAL.wood[2],4.5);
      return s;
    }
    if(kind==="block"){
      const k=Math.max(.55,Math.min(1.25,o.sz||.85)), bw=w*.66*k, bd=d*.66*k, bh=h*.66*k, x0=(w-bw)/2, y0=(d-bd)/2;
      // 통나무 굴림목 3개
      for(let i=0;i<3;i++) s+=cube(x0+bw*(.12+i*.34),y0-8,0,10,bd+16,9,PAL.wood);
      s+=cube(x0,y0,9,bw,bd,bh,PAL.stone);
      // 묶은 밧줄
      s+=line([[x0+bw*.28,y0,9+bh],[x0+bw*.28,y0+bd,9+bh],[x0+bw*.28,y0+bd,9]],"#a87b3c",2.2);
      s+=line([[x0+bw*.72,y0,9+bh],[x0+bw*.72,y0+bd,9+bh],[x0+bw*.72,y0+bd,9]],"#a87b3c",2.2);
      return s;
    }
    // kind === "kiln"
    const m=o.pale?PAL.stone:PAL.earth;
    s+=cube(0,0,0,w,d,h*.52,m)+cube(w*.08,d*.08,h*.52,w*.84,d*.84,h*.22,m)+cube(w*.18,d*.18,h*.74,w*.64,d*.64,h*.12,m);
    s+=cube(w*.18,d*.18,h*.84,18,18,20,PAL.brick);
    const hot=o.heat??.6;
    const fc=o.lit?(hot>.75?"#ffda66":hot>.4?"#ff8636":"#d94b2b"):"#2a2622";
    s+=onF(w*.3,0,w*.4,h*.38,d,fc,'class="k"');
    if(o.lit){
      s+=onF(w*.4,0,w*.2,h*.24,d,"#fff0a8",NOL);
      s+=line([[w*.27,d*.27,h+6],[w*.22,d*.2,h+18],[w*.32,d*.15,h+28]],"rgba(120,120,130,.65)",3);
    }
    return s;
  };
  SIZE.oldbuild2Kiln=[110,96,94];
})();

/* ═════════ 1. 흙집과 흙벽 ═════════ */
const EARTHWALL=(()=>{
  const PSTEPS=["틀 세우기","흙 깔기","달구 다지기","틀 올리기"];
  const PORDER=[2,0,3,1];
  const mixState=S=>{
    const clay=100-S.straw-S.sand;
    if(clay>75) return {ok:0,tag:"갈라짐",msg:"찰흙이 많아 마르며 갈라져요. 짚과 모래를 더 섞어 보세요.",crack:.75};
    if(clay<40) return {ok:0,tag:"부서짐",msg:"찰흙이 적어 잘 안 뭉쳐요. 짚이나 모래를 줄여 보세요.",crack:.35};
    if(S.straw<10) return {ok:0,tag:"약함",msg:"짚이 적어 붙잡는 힘이 약해요. 짚을 10~20%쯤 넣어 보세요.",crack:.45};
    return {ok:1,tag:"탄탄함",msg:"찰흙·짚·모래가 균형을 이뤄 탄탄한 벽이 돼요.",crack:0};
  };
  const dryDays=S=>Math.round(4+(100-S.straw-S.sand)*.09);
  const heatCut=t=>Math.min(92,Math.round(25+t*1.35));
  const soundCut=t=>Math.round(18+t*.65);
  const RAIN=[
    ["그대로 두기","심함","매년","빗물이 처마 없이 바로 들이치고 땅에서 튄 물에 벽 아래가 깎여요."],
    ["돌 기단 쌓기","줄어듦","3년","땅에서 튀는 물은 막았지만 위에서 내리는 비가 윗벽을 적셔요."],
    ["처마 길게 빼기","약간","4년","위쪽 비는 잘 막지만 바닥에 고인 물이 벽 아래로 스며들어요."],
    ["기단 + 긴 처마","안전","10년 이상","위에서는 처마가, 아래에서는 돌 기단이 막아 흙벽이 오래 버텨요."]
  ];
  const WX=[
    ["장마철 (85%)","58%","흡수","바깥이 눅눅하면 흙벽의 작은 틈이 습기를 빨아들여 방을 보송하게 지켜 줘요."],
    ["맑은 날 (50%)","50%","균형","바깥과 방 안 습도가 비슷해 흙벽이 고요하게 균형을 맞춰요."],
    ["겨울철 (25%)","42%","방출","방이 건조해지면 흙벽이 품고 있던 습기를 조금씩 내보내 덜 마르게 해요."]
  ];
  const vol=S=>S.wLen*S.wH*(S.wT/100), wt=S=>Math.round(vol(S)*1600), carts=S=>Math.ceil(wt(S)/150);
  return {
    id:"earthwall",title:"흙집과 흙벽",sub:"흙과 짚과 모래를 섞어 튼튼하고 포근한 벽을 세워요.",legend:EX,
    key:"흙집 흙벽 점토 짚 모래 외엮기 벽체 얽기 토담 판축 습도 단열",
    init:()=>({step:0,straw:15,sand:20,thick:25,rainFix:0,pSeq:0,pErr:"",wx:0,wLen:3,wH:2.5,wT:30}),
    enter:S=>{ S.pErr=""; },
    acts:{
      pPick:(S,t)=>{ const want=PSTEPS[S.pSeq]; if(t===want){ S.pSeq++; S.pErr=""; } else S.pErr=S.pSeq===0?"먼저 나무 틀을 세워야 흙이 옆으로 퍼지지 않아요.":S.pSeq===1?"틀 안에 흙을 얇게 깔아야 고르게 다질 수 있어요.":S.pSeq===2?"흙을 깔았으니 달구로 단단히 다질 차례예요.":"다진 층 위로 틀을 옮겨 다음 층을 쌓아요."; },
      pReset:S=>{ S.pSeq=0; S.pErr=""; }
    },
    goals:[["흙·짚·모래 비율 맞추기",0],["뼈대 얽기와 벽 두께",1],["비에 약한 곳 지키기",3],["판축으로 다져 쌓기",4],["숨 쉬는 벽과 흙 양 셈",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=mixState(S); return [["찰흙",`${100-S.straw-S.sand}%`,0],["벽 상태",m.tag,1],["마르는 날",`약 ${dryDays(S)}일`,0]]; }
      if(s===1) return [["속 뼈대","대나무·싸리",0],["바르는 법","양쪽 맞벽치기",1]];
      if(s===2) return [["벽 두께",S.thick+"cm",0],["열 차단",heatCut(S.thick)+"%",1],["소리 줄임",soundCut(S.thick)+"dB",1]];
      if(s===3) return [["벽 아래 젖음",RAIN[S.rainFix][1],1],["손질 주기",RAIN[S.rainFix][2],0]];
      if(s===4) return [["완성한 차례",`${S.pSeq} / 4`,1],["쌓기 방식","판축",0]];
      if(s===5) return [["바깥 습도",WX[S.wx][0].split(" ").at(-1).replace(/[()]/g,""),0],["방 안 습도",WX[S.wx][1],1],["흙벽 움직임",WX[S.wx][2],1]];
      return [["벽 부피",vol(S).toFixed(2)+"m³",0],["필요한 흙",num(wt(S))+"kg",1],["손수레",carts(S)+"대",0]];
    },
    steps:[
      {n:"재료 섞기",k:"직접 해보기",h:"흙만 바르면 마르면서 갈라져요",
       b:`<p>찰흙(<b>점토</b>)만 쓰면 마르며 갈라져요. <b>짚</b>과 <b>모래</b>를 함께 섞어요.</p>`,
       c:S=>{ const m=mixState(S); return ctl(range("짚 비율","straw",S.straw,0,30,5,S.straw+"%","0%","30%")+range("모래 비율","sand",S.sand,0,50,10,S.sand+"%","0%","50%"))+`<p>찰흙 <b>${100-S.straw-S.sand}%</b>(약 ${dryDays(S)}일 건조). ${m.msg}</p>`; },
       r:`짚은 흙을 붙잡고, 모래는 마를 때 줄어드는 폭을 줄여 줘요.`,
       scene:S=>{ const m=mixState(S), clay=100-S.straw-S.sand, v=part("oldbuild2Kiln","vat",-180,0,{kind:"vat",pale:S.sand/100,grain:S.straw/30}), w=part("oldbuild2Wall","wall",130,0,{kind:"earth",mix:clay>70?"earthWet":clay<45?"earthDry":"earth",straw:S.straw/30,crack:m.crack}); return {B:[v,w],L:[under(v,`찰흙 ${clay}%`),above(w,m.tag,{tone:m.ok?"ok":"bad"}),under(w,`약 ${dryDays(S)}일 건조`)],W:[{...link(v,w),flow:go2(1.8,"sun")}]}; }},
      {n:"벽체 얽기",k:"개념",h:"벽 안에 대나무 뼈대를 엮어요",
       b:`<p>얇은 흙벽은 흙만 세우면 쉽게 무너져요. 기둥 사이에 대나무나 싸리를 격자로 엮어 <b>외엮기</b>(벽체 얽기) 뼈대를 먼저 만들어요.</p><p>그다음 짚을 섞은 진흙을 안팎에서 동시에 눌러 발라 뼈대를 꽉 감싸요.</p>`,
       r:`뼈대가 흙을 붙잡아 주어 벽이 얇아도 잘 버티고, 겉흙이 떨어져도 다시 바르기 쉬워요.`,
       scene:()=>{ const a=part("oldbuild2Wall","w1",-220,0,{kind:"earth",w:124,d:32,h:98,wattle:1,coat:0}), b=part("oldbuild2Wall","w2",0,0,{kind:"earth",w:124,d:36,h:98,wattle:1,coat:1}), c=part("oldbuild2Wall","w3",220,0,{kind:"earth",w:124,d:40,h:98,coat:2,straw:.6}); return {B:[a,b,c],L:[under(a,"1. 뼈대 얽기"),above(b,"2. 흙 눌러 바르기",{tone:"sun"}),under(c,"3. 마른 흙벽")],W:[{...link(a,b),arrow:1},{...link(b,c),arrow:1}]}; }},
      {n:"벽 두께",k:"직접 해보기",h:"두꺼울수록 열과 소리를 막아요",
       b:`<p>흙벽을 두껍게 쌓을수록 바깥 더위와 소리가 안으로 덜 들어와요. 대신 마르는 날은 길어져요.</p>`,
       c:S=>ctl(range("흙벽 두께","thick",S.thick,10,50,5,S.thick+"cm","얇게","두껍게"))+`<p>바깥 열은 <b>${heatCut(S.thick)}%</b>쯤 막고, 소리는 약 ${soundCut(S.thick)}dB 줄여요. 완전히 마르려면 ${Math.round(S.thick*.45)}일쯤 걸려요.</p>`,
       r:`흙은 낮의 열을 천천히 품었다가 밤에 내보내는 성질이 커서, 두꺼운 흙집은 여름에도 서늘해요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-140,0,{kind:"earth",w:140,d:18+S.thick*.9,h:108,straw:.4}), h1=part("bar","hb",80,0,{h:heatCut(S.thick)*1.6,m:"sun",grow:1}), s1=part("bar","sb",220,0,{h:soundCut(S.thick)*2.6,m:"acc",grow:1}); return {B:[w,h1,s1],L:[under(w,`두께 ${S.thick}cm`),above(h1,`열 차단 ${heatCut(S.thick)}%`,{tone:"sun"}),under(s1,`소리 -${soundCut(S.thick)}dB`)],V:[[220,0,170]]}; }},
      {n:"비 막기",k:"직접 해보기",h:"흙벽은 빗물에 가장 약해요",
       b:`<p>흙은 물에 젖으면 금세 물러져요. 비가 들이치는 윗부분과 빗물이 튀는 아랫부분을 어떻게 지킬까요?</p>`,
       c:S=>ctl(picks("지키는 방법","rainFix",RAIN.map(x=>x[0]),S.rainFix))+`<p>${RAIN[S.rainFix][3]}</p>`,
       r:`옛사람들은 “흙집은 모자(처마)를 잘 쓰고 신발(돌 기단)을 잘 신어야 오래간다”고 말했어요.`,
       scene:S=>{ const base=S.rainFix===1||S.rainFix===3?1:0, cap=S.rainFix>=2?1:0, wet=S.rainFix===0?.85:S.rainFix===1?.45:S.rainFix===2?.35:0, w=part("oldbuild2Wall","wall",0,0,{kind:"earth",w:180,d:44,h:112,base,cap,wet,straw:.4}); const W=cap?[]:[0,1].map(i=>({p:[[-55+i*110,22,158],[-55+i*110,22,120]],tone:"acc",arrow:1,over:1})); return {B:[w],L:[above(w,cap?"처마가 위 비를 막아요":"위에서 비가 들이쳐요",{tone:cap?"ok":"bad",dy:-64}),under(w,base?"돌 기단이 튄 물을 막아요":"벽 아래가 젖어 깎여요",{tone:base?"ok":"bad"})],W,V:[[0,0,185]]}; }},
      {n:"판축 순서",k:"직접 해보기",h:"틀에 흙을 부어 층층이 다져요",
       b:`<p>흙덩이를 쌓는 <b>토담</b>보다 더 단단히 올릴 땐, 나무 틀에 흙을 다져 쌓는 <b>판축</b>을 써요. 알맞은 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 할 일 고르기 (${S.pSeq}/4)</div><div class="picks">${PORDER.map(i=>`<button type="button" data-run="pPick" data-text="${esc(PSTEPS[i])}" ${i<S.pSeq?'disabled':""}>${PSTEPS[i]}</button>`).join("")}</div>`+(S.pSeq?GAP+act("pReset","처음부터",1):""))+`<p>${S.pErr?S.pErr:S.pSeq===4?"네 차례를 모두 맞혔어요! 얇게 깔고 다지기를 반복해 돌처럼 단단한 흙벽을 올려요.":"첫 단계부터 차례로 골라 보세요."}</p>`,
       r:`우리나라 풍납토성 같은 옛 토성 성벽도 판축으로 쌓았어요. 성벽과 화성 이야기는 ancient 앱에서 더 볼 수 있어요.`,
       scene:S=>{ const h=34+S.pSeq*24, w=part("oldbuild2Wall","wall",-40,0,{kind:"earth",mix:"ram",w:170,d:46,h,layers:Math.max(1,S.pSeq),form:S.pSeq>=1&&S.pSeq<4?1:0}), p=part("person","wrk",170,10,{m:"sun",h:58}); return {B:[w,p],L:[above(w,S.pSeq?PSTEPS[S.pSeq-1]:"빈 터",{tone:S.pSeq===4?"ok":"sun"}),under(p,"달구질하는 일꾼")],V:[[-40,0,150]]}; }},
      {n:"숨 쉬는 집",k:"직접 해보기",h:"흙벽이 습기를 빨아들이고 내보내요",
       b:`<p>흙 입자 사이에는 아주 작은 틈이 많아요. 날씨가 바뀌면 흙벽이 스펀지처럼 습기를 조절해요.</p>`,
       c:S=>ctl(picks("바깥 날씨","wx",WX.map(x=>x[0]),S.wx))+`<p>방 안 습도는 <b>${WX[S.wx][1]}</b> 안팎으로 유지돼요. ${WX[S.wx][3]}</p>`,
       r:`벽 표면에 비닐 벽지나 방수 페인트를 덮으면 작은 틈이 막혀 숨 쉬는 힘이 줄어들어요.`,
       scene:S=>{ const out=part("pad","out",-230,0,{w:110,d:96,h:18,m:S.wx===0?"acc":S.wx===2?"sun":"steel",text:S.wx===0?"습함":S.wx===2?"건조":"쾌적"}), w=part("oldbuild2Wall","wall",0,0,{kind:"earth",w:110,d:44,h:110,wet:S.wx===0?.35:0,straw:.4}), p=part("person","in",220,0,{m:"green",h:56}), W=S.wx===0?[{...link(out,w),flow:go2(1.4,"acc")},{...link(p,w),flow:go2(1.6,"acc")}]:S.wx===2?[{...link(w,p),flow:go2(1.4,"sun")}]:[link(out,w),link(w,p)]; return {B:[out,w,p],L:[under(out,WX[S.wx][0]),above(w,`습기 ${WX[S.wx][2]}`,{tone:"sun"}),under(p,`방 안 ${WX[S.wx][1]}`)],W}; }},
      {n:"흙 양 계산",k:"직접 해보기",h:"벽 한 칸에 흙이 얼마나 들까요?",legend:"높이 2.5m 벽 부피에 다진 흙 무게(1m³당 약 1,600kg)를 곱해 계산했어요.",
       b:`<p>높이 2.5m 벽의 가로와 두께를 바꿔 필요한 흙 무게를 셈해 보세요.</p>`,
       c:S=>ctl(range("벽 가로","wLen",S.wLen,2,6,.5,S.wLen+"m","2m","6m")+range("벽 두께","wT",S.wT,20,40,5,S.wT+"cm","20cm","40cm"))+`<p>부피 <b>${vol(S).toFixed(2)}m³</b>, 흙 약 <b>${num(wt(S))}kg</b>(손수레 ${carts(S)}대)이 들어요.</p>`,
       r:`흙을 다지면 부피가 20~30% 줄어들어 실제로는 더 넉넉히 파 와야 해요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-110,0,{kind:"earth",w:75+S.wLen*20,d:16+S.wT*.85,h:48+S.wH*24,layers:4}), n=Math.min(9,Math.ceil(carts(S)/4)), sacks=seq(n,i=>part("pack","pk"+i,135+(i%3)*46,-42+Math.floor(i/3)*44,{w:36,d:34,h:26,m:"card"})); return {B:[w,...sacks],L:[under(w,`${S.wLen}×${S.wH}m`),{id:"sk",x:181,y:-42,z:26,dy:-36,text:`손수레 ${carts(S)}대`,tone:"sun"}],V:[[-110,0,150],[240,50,0]]}; }}
    ]
  };
})();

/* ═════════ 2. 벽돌 쌓기 ═════════ */
const BRICK=(()=>{
  const PATS=[
    ["길이쌓기","얇은 벽","벽돌의 긴 면이 보이게 쌓아요. 벽돌이 적게 들어 칸막이벽에 알맞아요."],
    ["마구리쌓기","두꺼운·곡선 벽","짧은 끝면이 보이게 쌓아요. 벽이 두껍고 둥근 벽을 쌓기 편해요."],
    ["섞어쌓기","튼튼한 외벽","길이 층과 마구리 층을 번갈아 쌓아 앞뒤가 단단히 물려요."]
  ];
  const cnt=S=>Math.round(S.bw*S.bh*(S.blayer?150:75)), spare=S=>Math.round(cnt(S)*1.05);
  const heatLoss=S=>Math.round((20-S.outT)*(S.cav?2.2:4));
  const kilnInfo=t=>t<800?{tag:"덜 구워짐",col:0,ok:0,msg:"온도가 낮아 색이 연하고 물에 쉽게 물러져요."}:t>1050?{tag:"너무 뜨거움",col:2,ok:0,msg:"불이 너무 세 검붉게 타고 모양이 휘어질 수 있어요."}:{tag:"알맞게 구워짐",col:1,ok:1,msg:"흙 알갱이가 단단히 붙어 붉고, 두드리면 맑은 소리가 나요."};
  return {
    id:"brick",title:"벽돌 쌓기",sub:"작은 흙덩이를 구워 어긋나게 쌓으면 큰 벽이 단단해져요.",legend:EX,
    key:"벽돌 말린 벽돌 구운 벽돌 길이쌓기 마구리쌓기 섞어쌓기 줄눈 가마 단열",
    init:()=>({step:0,bkType:1,bkRain:0,pat:0,joint:1,push:0,bw:4,bh:2.5,blayer:0,temp:950,cav:1,outT:-5}),
    enter:S=>{ S.push=0; },
    goals:[["말린 벽돌과 구운 벽돌",0],["쌓기 무늬와 어긋난 줄눈",1],["벽 한 면의 벽돌 수 계산",3],["벽돌 가마와 아치 쓰임",4],["벽돌 속 공기층 단열",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["벽돌",S.bkType?"구운 벽돌":"말린 벽돌",0],["비 버팀",S.bkType?"튼튼해요":S.bkRain?"물러져요":"괜찮아요",1]];
      if(s===1) return [["쌓기 무늬",PATS[S.pat][0],1],["어울리는 곳",PATS[S.pat][1],0]];
      if(s===2) return [["줄눈",S.joint?"어긋나게":"일자로",0],["힘을 받으면",S.push?(S.joint?"버텨요":"갈라져요"):"대기 중",1]];
      if(s===3) return [["벽 넓이",(S.bw*S.bh).toFixed(1)+"m²",0],["필요한 벽돌",num(cnt(S))+"장",1],["여유 5% 포함",num(spare(S))+"장",0]];
      if(s===4){ const k=kilnInfo(S.temp); return [["가마 온도",num(S.temp)+"℃",0],["상태",k.tag,1]]; }
      if(s===5) return [["재료 크기","작고 일정함",0],["장점","곡선·아치에 유리",1]];
      return [["벽 구조",S.cav?"공기층 있음":"꽉 찬 벽",0],["열 빠져나감",heatLoss(S)+"점",1]];
    },
    steps:[
      {n:"말린·구운",k:"직접 해보기",h:"햇볕에 말릴까요, 불에 구울까요?",
       b:`<p>틀에 찍은 흙을 햇볕에 말리면 <b>말린 벽돌</b>, 가마에서 불로 구우면 <b>구운 벽돌</b>이에요. 비가 올 때 차이를 보세요.</p>`,
       c:S=>ctl(picks("벽돌 종류","bkType",["말린 벽돌","구운 벽돌"],S.bkType)+GAP+picks("날씨","bkRain",["맑음","장맛비"],S.bkRain))+`<p>${S.bkType?"불에 구워 흙 알갱이가 단단히 붙어서 <b>장맛비에도 잘 버텨요.</b>":S.bkRain?"말린 벽돌은 땔감이 안 들어 싸지만, <b>큰비에 젖으면 금세 물러져요.</b>":"비가 적은 마른 땅에서는 말린 벽돌도 수백 년 버티는 집을 지었어요."}</p>`,
       r:`메소포타미아와 이집트처럼 비가 적은 곳은 말린 벽돌을, 비가 잦은 지역은 구운 벽돌을 주로 썼어요.`,
       scene:S=>{ const bad=!S.bkType&&S.bkRain, w=part("oldbuild2Wall","wall",-110,0,{kind:"brick",fired:S.bkType,pat:0,wet:bad?.75:0,crack:bad?1:0}), b=part("bar","str",160,0,{h:S.bkType?155:bad?45:85,m:S.bkType?"acc":bad?"bad":"sun",grow:1}); return {B:[w,b],L:[under(w,S.bkType?"구운 벽돌":"말린 벽돌"),above(b,S.bkType?"강도 높음":bad?"물에 약함":"건조할 땐 양호",{tone:S.bkType?"ok":bad?"bad":"sun"})],V:[[160,0,175]]}; }},
      {n:"쌓기 무늬",k:"직접 해보기",h:"벽돌을 어느 방향으로 놓을까요?",
       b:`<p>벽돌의 긴 면이 보이면 <b>길이쌓기</b>, 짧은 끝이 보이면 <b>마구리쌓기</b>, 둘을 섞으면 <b>섞어쌓기</b>예요.</p>`,
       c:S=>ctl(picks("쌓기 방식","pat",PATS.map(x=>x[0]),S.pat))+`<p>${PATS[S.pat][2]}</p>`,
       r:`벽돌을 가로·세로로 번갈아 물리면 벽 안팎이 한 덩어리처럼 묶여 옆에서 미는 힘에도 강해져요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-60,0,{kind:"brick",fired:1,pat:S.pat,w:176,d:S.pat===0?34:54,h:112}), sample=part("pack","sm",185,0,{w:S.pat===1?36:66,d:S.pat===1?66:36,h:28,m:"bad"}); return {B:[w,sample],L:[above(w,PATS[S.pat][0],{tone:"sun"}),under(sample,S.pat===0?"긴 면이 앞":S.pat===1?"짧은 면이 앞":"번갈아 놓기")],W:[link(sample,w)]}; }},
      {n:"어긋난 줄눈",k:"직접 해보기",h:"줄눈을 일자로 맞추면 쪼개져요",
       b:`<p>벽돌 사이 틈이 <b>줄눈</b>이에요. 줄눈을 일자로 맞추면(<b>통줄눈</b>) 약한 선을 따라 쭉 갈라져요.</p>`,
       c:S=>ctl(picks("쌓는 모양","joint",["통줄눈 (일자)","어긋나게 쌓기"],S.joint)+picks("힘 주기","push",["가만히 두기","위에서 누르기"],S.push))+`<p>${!S.push?"위에서 누르기를 눌러 힘이 퍼지는 모습을 보세요.":S.joint?"무게가 아래 두 벽돌로 나뉘어 퍼져 <b>갈라짐이 멈춰요.</b>":"힘이 한 줄로 몰려 <b>줄눈을 따라 쭉 쪼개져요.</b>"}</p>`,
       r:`레고 블록을 어긋나게 쌓는 것과 같아요. 세로 줄눈이 이어지지 않게 쌓아요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",0,0,{kind:"brick",fired:1,pat:S.joint?0:3,w:184,d:44,h:116,crack:S.push?1:0}); const W=S.push?(S.joint?[{p:[[0,22,160],[0,22,118]],tone:"sun",arrow:1},{p:[[0,22,118],[-55,22,25]],tone:"acc",arrow:1,over:1},{p:[[0,22,118],[55,22,25]],tone:"acc",arrow:1,over:1}]:[{p:[[0,22,160],[0,22,118]],tone:"bad",arrow:1}]):[]; return {B:[w],L:[above(w,S.push?(S.joint?"힘이 양옆으로 퍼져요":"줄눈을 따라 갈라져요"):(S.joint?"어긋난 줄눈":"일직선 통줄눈"),{tone:!S.push?"mute":S.joint?"ok":"bad",dy:-48})],W,V:[[0,0,175]]}; }},
      {n:"벽돌 수 셈",k:"직접 해보기",h:"벽 한 면에 벽돌이 몇 장 들까요?",legend:"높이 2.5m 벽, 표준 벽돌 앞면(1m²당 약 75장) 기준 예시예요.",
       b:`<p>높이 2.5m 벽에 1m²당 약 <b>75장</b>이 들어가요. 가로 길이와 겹 수를 바꿔 보세요.</p>`,
       c:S=>ctl(range("벽 가로","bw",S.bw,2,8,1,S.bw+"m","2m","8m")+picks("벽 두께","blayer",["한 겹 (75장/m²)","두 겹 (150장/m²)"],S.blayer))+`<p>딱 맞춰 <b>${num(cnt(S))}장</b>, 깨질 몫 5%를 더하면 <b>${num(spare(S))}장</b>이에요.</p>`,
       r:`자르거나 옮기며 깨지는 벽돌이 있어 현장에서는 3~5%쯤 넉넉히 준비해요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-110,0,{kind:"brick",fired:1,pat:S.blayer?2:0,w:70+S.bw*16,d:S.blayer?52:30,h:46+S.bh*24,rows:Math.max(4,Math.round(S.bh*2.5))}), p=part("pack","st",165,0,{w:76,d:62,h:Math.min(110,24+spare(S)/45),m:"bad",text:num(spare(S))+"장",fs:15}); return {B:[w,p],L:[under(w,`${S.bw}×${S.bh}m`),above(p,"여유 5% 포함",{tone:"sun"})],V:[[-110,0,150],[165,0,140]]}; }},
      {n:"벽돌 가마",k:"직접 해보기",h:"불 온도에 따라 벽돌이 달라져요",
       b:`<p>벽돌은 가마에서 며칠 동안 불을 때 구워요. 온도가 너무 낮아도, 너무 높아도 좋은 벽돌이 안 나와요.</p>`,
       c:S=>{ const k=kilnInfo(S.temp); return ctl(range("가마 온도","temp",S.temp,600,1150,50,num(S.temp)+"℃","600℃","1,150℃"))+`<p><b>${k.tag}</b>: ${k.msg}</p>`; },
       r:`가마 안에서도 불 가까이 있는 벽돌과 구석 벽돌의 구워진 정도가 달라, 옛 장인들은 두드려 소리로 골랐어요.`,
       scene:S=>{ const k=kilnInfo(S.temp), kl=part("oldbuild2Kiln","kiln",-170,0,{kind:"kiln",lit:1,heat:(S.temp-550)/600}), w=part("oldbuild2Wall","wall",130,0,{kind:"brick",fired:k.col,pat:2,crack:S.temp<800?1:0}); return {B:[kl,w],L:[under(kl,`가마 ${num(S.temp)}℃`),above(w,k.tag,{tone:k.ok?"ok":"bad"})],W:[{...link(kl,w),flow:go2(1.4,k.ok?"sun":"bad")}]}; }},
      {n:"곡선과 아치",k:"개념",h:"작은 벽돌은 둥글게 쌓기 좋아요",
       b:`<p>큰 돌을 둥글게 깎기는 어렵지만, 크기가 같은 작은 벽돌은 조금씩 각도를 틀어 둥근 문과 <b>아치</b>를 쉽게 쌓아요.</p><p>아치 벽돌의 힘 원리와 벽돌로 쌓은 수원 화성 이야기는 <b>ancient</b> 앱에서 이어서 배울 수 있어요.</p>`,
       r:`옛 로마에서도 구운 벽돌로 둥근 아치와 거대한 목욕탕 천장을 빠르고 튼튼하게 쌓았어요.`,
       scene:()=>{ const p1=part("oldbuild2Wall","p1",-200,0,{kind:"brick",fired:1,w:56,d:44,h:96,pat:1,rows:5}), p2=part("oldbuild2Wall","p2",-40,0,{kind:"brick",fired:1,w:56,d:44,h:96,pat:1,rows:5}), top={id:"top",x:-228,y:-22,z:96,w:216,d:44,h:24,tone:"acc",face:"일직선 보"}, a1=part("oldbuild2Wall","a1",110,0,{kind:"brick",fired:1,w:52,d:44,h:82,pat:1,rows:4}), a2=part("oldbuild2Wall","a2",250,0,{kind:"brick",fired:1,w:52,d:44,h:82,pat:1,rows:4});
         const cx=180, cz=82, r1=44, r2=88, vs=seq(5,i=>{ const g0=Math.PI*(1-i/5), g1=Math.PI*(1-(i+1)/5); return prism("av"+i,[[cx+Math.cos(g0)*r1,cz+Math.sin(g0)*r1],[cx+Math.cos(g0)*r2,cz+Math.sin(g0)*r2],[cx+Math.cos(g1)*r2,cz+Math.sin(g1)*r2],[cx+Math.cos(g1)*r1,cz+Math.sin(g1)*r1]],{axis:"y",y:-22,t:44,tone:i===2?"sun":"bad"}); });
         return {B:[p1,p2,top,a1,a2,...vs],L:[under(p1,"긴 돌·나무 보"),above(vs[2],"벽돌로 둥근 아치",{tone:"sun"})]}; }},
      {n:"틈과 단열",k:"직접 해보기",h:"벽돌 사이에 공기층을 남겨요",
       b:`<p>벽돌 두 겹 사이에 <b>공기층</b>을 남기면 열이 훨씬 덜 빠져나가요.</p>`,
       c:S=>ctl(picks("벽 구조","cav",["꽉 찬 벽","공기층 벽"],S.cav)+GAP+range("바깥 기온","outT",S.outT,-10,10,5,S.outT+"℃","-10℃","10℃"))+`<p>열 손실 <b>${heatLoss(S)}점</b>. ${S.cav?"갇힌 공기가 열과 습기를 막아 겨울에 덜 추워요.":"벽돌이 곧장 이어져 찬 기운이 빨리 전해져요."}</p>`,
       r:`겨울 패딩 속 공기층과 같아요. 오늘날에는 이 틈에 단열재를 함께 채워요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",0,0,{kind:"brick",fired:1,w:170,d:62,h:112,cavity:S.cav,pat:0}), out=part("pad","out",-220,0,{w:92,d:86,h:16,m:"acc",text:`${S.outT}℃`}), inn=part("person","in",220,0,{m:"sun",h:56}); return {B:[out,w,inn],L:[under(out,"바깥"),above(w,S.cav?"가운데 공기층":"속이 꽉 참",{tone:S.cav?"ok":"mute"}),under(inn,`열 손실 ${heatLoss(S)}점`,{tone:S.cav?"ok":"bad"})],W:[{...link(inn,w),flow:go2(S.cav?3.4:1.1,S.cav?"sun":"bad",S.cav?1:3)},{...link(w,out),flow:go2(S.cav?3.4:1.1,S.cav?"sun":"bad",S.cav?1:3)}]}; }}
    ]
  };
})();

/* ═════════ 3. 초가와 이엉 ═════════ */
const THATCH=(()=>{
  const MATS=[
    ["볏짚","1~2년","아주 쉬움",30,95,"논농사 뒤 흔히 구해 농촌에서 널리 썼어요. 부드럽고 따뜻하지만 빨리 썩어 자주 갈아 줘요."],
    ["갈대","5~10년","보통",85,55,"강가·바닷가에서 구해요. 줄기가 굵고 물에 강해 볏짚보다 훨씬 오래 버텨요."],
    ["억새","3~5년","보통",60,65,"산과 들, 제주에서 구해요. 잎과 줄기가 질겨 바람 센 곳 지붕에 잘 견뎌요."]
  ];
  const TSTEPS=["서까래 세우기","이엉 엮기","아래서 덮기","용마름 매기"];
  const TORDER=[1,3,0,2];
  const seep=sl=>Math.max(0,Math.round((35-sl)*2.6));
  const areaAdd=sl=>Math.round((1/Math.cos(sl*Math.PI/180)-1)*100);
  const PEN=[12,22,32];
  const leakPct=S=>Math.max(0,Math.min(100,Math.round((PEN[S.rain]-S.thk)/PEN[S.rain]*100)));
  const SAFE=[
    ["안전 장치 없음","매우 위험","굴뚝이 초가 처마 바로 아래에 있어 불티가 튀면 바로 옮겨붙기 쉬워요."],
    ["굴뚝을 처마 밖에","보통","굴뚝을 지붕 밖으로 멀리 빼면 불티가 짚에 닿을 위험이 크게 줄어요."],
    ["굴뚝에 진흙 바르기","안전해짐","불에 타지 않는 두꺼운 진흙을 굴뚝과 아궁이 둘레에 발라 불길을 막아요."],
    ["굴뚝 분리 + 물독·모래","가장 안전","굴뚝을 떼어 진흙을 바르고, 마당에 물독과 모래를 두어 불씨를 바로 끌 수 있어요."]
  ];
  const SITS=[
    ["싸고 빨리 짓기",0,"남는 짚으로 가볍게 올리는 <b>초가</b>가 알맞아요."],
    ["오래 쓰기",1,"해마다 갈지 않고 오래 버티는 <b>기와</b>가 유리해요."],
    ["비바람·불 막기",1,"무겁고 불에 안 타는 <b>기와</b>가 태풍과 불티에 강해요."]
  ];
  return {
    id:"thatch",title:"초가와 이엉",sub:"가벼운 짚과 풀을 엮어 비를 흘려보내는 지붕을 만들어요.",legend:EX,
    key:"초가 이엉 볏짚 갈대 억새 용마름 경사 두께 누수 불조심 기와",
    init:()=>({step:0,mat:0,tSeq:0,tErr:"",slope:35,thk:20,rain:1,yr:1,safe:0,sit:0}),
    enter:S=>{ S.tErr=""; },
    acts:{
      tPick:(S,t)=>{ const want=TSTEPS[S.tSeq]; if(t===want){ S.tSeq++; S.tErr=""; } else S.tErr=S.tSeq===0?"지붕을 받칠 서까래 뼈대부터 세워야 해요.":S.tSeq===1?"올리기 전에 먼저 짚을 발처럼 엮어 이엉을 만들어요.":S.tSeq===2?"빗물이 스며들지 않게 아래 처마부터 겹쳐 올려요.":"마지막에 꼭대기 용마름을 씌우고 줄로 묶어요."; },
      tReset:S=>{ S.tSeq=0; S.tErr=""; },
      reRoof:S=>{ S.yr=1; }
    },
    goals:[["초가 재료의 특징",0],["이엉 엮고 올리는 순서",1],["경사와 두께로 비 막기",2],["해마다 잇기와 불조심",4],["초가와 기와 비교하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["재료",MATS[S.mat][0],0],["수명(예시)",MATS[S.mat][1],1],["구하기",MATS[S.mat][2],0]];
      if(s===1) return [["완성한 차례",`${S.tSeq} / 4`,1],["덮는 방향","아래 → 위",0]];
      if(s===2) return [["지붕 경사",S.slope+"°",0],["빗물 스며듦",seep(S.slope)+"%",1],["재료 더 듦","+"+areaAdd(S.slope)+"%",0]];
      if(s===3) return [["이엉 두께",S.thk+"cm",0],["젖는 깊이",PEN[S.rain]+"cm",0],["비 새는 정도",leakPct(S)+"%",1]];
      if(s===4) return [["지붕 나이",S.yr+"년째",0],["상태",S.yr<=2?"괜찮아요":S.yr===3?"새기 시작":"썩고 무거워요",1]];
      if(s===5) return [["안전 수준",SAFE[S.safe][1],1]];
      return [["어울리는 지붕",SITS[S.sit][1]?"기와":"초가",1]];
    },
    steps:[
      {n:"지붕 재료",k:"직접 해보기",h:"볏짚·갈대·억새는 속이 비어 있어요",
       b:`<p>빨대처럼 속이 빈 풀을 엮어 올린 지붕이 <b>초가</b>예요. 고장마다 흔히 구할 수 있는 풀을 썼어요.</p>`,
       c:S=>ctl(picks("지붕 재료","mat",MATS.map(x=>x[0]),S.mat))+`<p>${MATS[S.mat][5]}</p>`,
       r:`속 빈 줄기에 공기가 갇혀 있어 초가지붕은 여름에 시원하고 겨울에 따뜻한 천연 단열재가 돼요.`,
       scene:S=>{ const r=part("oldbuild2Roof","rf",-120,0,{kind:"thatch",matKind:S.mat,slope:34,thick:3}), b1=part("bar","life",100,0,{h:MATS[S.mat][3]*1.6,m:"acc",grow:1}), b2=part("bar","easy",230,0,{h:MATS[S.mat][4]*1.6,m:"sun",grow:1}); return {B:[r,b1,b2],L:[under(r,MATS[S.mat][0]+" 지붕"),above(b1,"오래감"),under(b2,"구하기 쉬움")],V:[[230,0,175]]}; }},
      {n:"이엉 순서",k:"직접 해보기",h:"짚을 엮어 아래에서 위로 덮어요",
       b:`<p>짚을 발처럼 엮은 게 <b>이엉</b>, 맨 꼭대기 덮개가 <b>용마름</b>이에요. 비가 안 새도록 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 할 일 고르기 (${S.tSeq}/4)</div><div class="picks">${TORDER.map(i=>`<button type="button" data-run="tPick" data-text="${esc(TSTEPS[i])}" ${i<S.tSeq?"disabled":""}>${TSTEPS[i]}</button>`).join("")}</div>`+(S.tSeq?GAP+act("tReset","처음부터",1):""))+`<p>${S.tErr?S.tErr:S.tSeq===4?"완성! 윗겹이 아랫겹을 덮어야 빗물이 틈으로 들어가지 않고 흘러내려요.":"첫 단계부터 차례로 골라 보세요."}</p>`,
       r:`비늘처럼 아래에서 위로 겹쳐 올려야 물이 줄줄 흘러내려요. 바람에 날리지 않게 새끼줄로 단단히 묶어요.`,
       scene:S=>{ const r=part("oldbuild2Roof","rf",0,0,{kind:"thatch",stage:S.tSeq,slope:34,thick:3,w:180,d:124,h:122}); return {B:[r],L:[above(r,S.tSeq?TSTEPS[S.tSeq-1]:"서까래부터 시작",{tone:S.tSeq===4?"ok":"sun"})],V:[[0,0,150]]}; }},
      {n:"지붕 경사",k:"직접 해보기",h:"가파를수록 빗물이 빨리 빠져요",legend:"경사각에 따른 물 빠짐과 지붕 면적 변화를 계산한 예시예요.",
       b:`<p>짚은 물이 스며드는 재료라서 경사가 완만하면 비가 고여요. 각도를 바꿔 물 빠짐을 확인해 보세요.</p>`,
       c:S=>ctl(range("지붕 경사","slope",S.slope,15,50,5,S.slope+"°","완만함","가파름"))+`<p>빗물 스며듦 위험 <b>${seep(S.slope)}%</b>. ${S.slope<30?"경사가 완만해 빗물이 천천히 흐르며 속으로 스며들어요.":S.slope>45?"물은 아주 잘 빠지지만 짚이 "+areaAdd(S.slope)+"% 더 들고 바람도 세게 받아요.":"빗물이 빠르게 흘러내려 속짚이 마른 채로 유지돼요."}</p>`,
       r:`초가는 보통 30~40° 안팎으로 기와 지붕보다 가파르게 세워 빗물이 머무르지 못하게 해요.`,
       scene:S=>{ const lk=seep(S.slope)/100, wet=lk>.15, rh=Math.min(86,Math.max(18,63*Math.tan(S.slope*Math.PI/180))), r=part("oldbuild2Roof","rf",0,0,{kind:"thatch",slope:S.slope,thick:3,leak:wet?lk:0,w:180,d:126,h:132}); return {B:[r],L:[above(r,`경사 ${S.slope}°`,{tone:"sun"}),under(r,wet?"물이 스며 새요":"빗물이 잘 흘러요",{tone:wet?"bad":"ok"})],W:[{p:[[0,0,42+rh],[0,63,42]],tone:"acc",arrow:1,over:1,flow:go2(Math.max(.6,2.8-S.slope*.04),"acc",2)}],V:[[0,0,165]]}; }},
      {n:"두께와 누수",k:"직접 해보기",h:"얼마나 두꺼워야 비가 안 샐까요?",legend:"두께와 비 세기에 따른 물 침투 깊이를 어림한 모형이에요.",
       b:`<p>초가는 겉면만 젖어 물을 흘려보내고 아래층은 말라 있어요. 두께와 비 세기를 바꿔 보세요.</p>`,
       c:S=>ctl(range("이엉 두께","thk",S.thk,10,40,5,S.thk+"cm","얇게","두껍게")+picks("비 세기","rain",["부슬비","장맛비","폭우"],S.rain))+`<p>물이 <b>${PEN[S.rain]}cm</b>까지 스며들어요. ${leakPct(S)?`비가 <b>${leakPct(S)}%</b>쯤 새어 들어와요.`:"두께가 넉넉해 <b>비가 새지 않아요.</b>"}</p>`,
       r:`두꺼울수록 비는 잘 막지만 젖으면 무거워져 서까래가 버틸 만큼만 올려요.`,
       scene:S=>{ const lk=leakPct(S), r=part("oldbuild2Roof","rf",-120,0,{kind:"thatch",slope:35,thick:Math.round(S.thk/8),leak:lk?Math.max(.2,lk/100):0}), b1=part("bar","th",100,0,{h:S.thk*3.8,m:"sun",grow:1}), b2=part("bar","pn",225,0,{h:PEN[S.rain]*3.8,m:lk?"bad":"acc",grow:1}); return {B:[r,b1,b2],L:[under(r,lk?"비가 새요":"보송해요",{tone:lk?"bad":"ok"}),above(b1,`두께 ${S.thk}cm`),under(b2,`젖음 ${PEN[S.rain]}cm`,{tone:lk?"bad":"mute"})],V:[[225,0,175]]}; }},
      {n:"새 이엉 잇기",k:"직접 해보기",h:"왜 해마다 새 이엉을 올릴까요?",
       b:`<p>볏짚은 비와 햇볕을 맞으며 점점 썩고 얇아져요. 안 갈고 몇 해 두면 어떻게 되는지 보세요.</p>`,
       c:S=>ctl(range("안 갈고 둔 기간","yr",S.yr,1,5,1,S.yr+"년째","1년","5년")+(S.yr>1?GAP+act("reRoof","새 이엉 올리기",1):""))+`<p>${S.yr<=2?"아직 짚이 튼튼해 비를 잘 막아요. 보통 1~2년마다 추수 뒤 새 이엉을 올려요.":S.yr===3?"겉짚이 삭아 빗물을 머금고 군데군데 새기 시작해요.":"짚이 썩어 무거워지고 틈이 벌어져 지붕이 주저앉을 위험이 커져요."}</p>`,
       r:`걷어 낸 낡은 이엉은 버리지 않고 밭의 <b>거름</b>으로 썼어요. 마을 사람들이 품앗이로 함께 지붕을 새로 이었어요.`,
       scene:S=>{ const r=part("oldbuild2Roof","rf",-100,0,{kind:"thatch",slope:35,thick:Math.max(1,4-Math.floor((S.yr-1)/2)),aged:(S.yr-1)/4,leak:S.yr>=3?(S.yr-2)/3:0}), k=part("clock","ck",160,0,{t:S.yr/5,st:S.yr>=4?"bad":"ok"}); return {B:[r,k],L:[under(r,S.yr<=2?"새 짚":"삭은 짚",{tone:S.yr<=2?"ok":"bad"}),above(k,`${S.yr}년째`,{tone:S.yr>=4?"bad":"sun"})]}; }},
      {n:"불조심",k:"직접 해보기",h:"마른 짚은 불티를 막는 게 첫째예요",
       b:`<p>마른 짚은 불에 약해서 옛날부터 불을 막는 지혜가 꼭 필요했어요. 안전 장치를 하나씩 더해 보세요.</p>`,
       c:S=>ctl(picks("불 막는 방법","safe",SAFE.map(x=>x[0]),S.safe))+`<p>${SAFE[S.safe][2]}</p>`,
       r:`옛 초가 마을에서는 불이 옮겨붙지 않도록 집 사이를 띄우고, 굴뚝과 아궁이 둘레를 진흙으로 두껍게 발랐어요.`,
       scene:S=>{ const r=part("oldbuild2Roof","rf",-135,0,{kind:"thatch",slope:35,thick:3}), cx=S.safe===0?5:110, ch=part("oldbuild2Kiln","ch",cx,20,{kind:"kiln",w:68,d:62,h:76,lit:1,heat:.3,pale:S.safe>=2?1:0}), B=[r,ch], L=[under(r,"초가지붕"),above(ch,S.safe===0?"처마 바로 아래 굴뚝":S.safe>=2?"진흙 바른 굴뚝":"떨어진 굴뚝",{tone:S.safe===0?"bad":"ok"})]; if(S.safe===3){ const wt=part("bucket","wt",235,-30,{w:70,d:70,h:76,n:8,max:10}); B.push(wt); L.push(under(wt,"물독·모래",{tone:"ok"})); } return {B,L,V:[[235,0,140]]}; }},
      {n:"초가 vs 기와",k:"직접 해보기",h:"상황에 맞는 지붕을 골라 봐요",
       b:`<table class="calc"><tr><th></th><th>초가</th><th>기와</th></tr><tr><td><b>무게</b></td><td>가벼움</td><td>무거움</td></tr><tr><td><b>손질</b></td><td>1~2년</td><td>수십 년</td></tr><tr><td><b>불·바람</b></td><td>약함</td><td>강함</td></tr></table>`,
       c:S=>ctl(picks("원하는 조건","sit",SITS.map(x=>x[0]),S.sit))+`<p>${SITS[S.sit][2]}</p>`,
       r:`초가는 가벼워 얇은 기둥에도 올리고, 기와는 무거워 튼튼한 뼈대가 필요해요.`,
       scene:S=>{ const a=part("oldbuild2Roof","th",-150,0,{kind:"thatch",slope:36,thick:3}), b=part("oldbuild2Roof","tl",150,0,{kind:"tile",slope:26,thick:2}), pick=SITS[S.sit][1]; return {B:[a,b],L:[above(a,"초가",{tone:pick===0?"sun":"mute"}),above(b,"기와",{tone:pick===1?"sun":"mute"})]}; }}
    ]
  };
})();

/* ═════════ 4. 돌 쌓는 법 ═════════ */
const STONEWORK=(()=>{
  const LOCK=[
    ["대충 포개 쌓기","불안함","돌이 서로 물리지 않아 작은 흔들림에도 옆으로 미끄러져요."],
    ["어긋나게 맞물리기","보통","위 돌이 아래 두 돌에 걸쳐 무게로 서로를 눌러 줘요."],
    ["맞물리기 + 끼임돌","아주 단단","빈틈에 작은 끼임돌을 박아 넣으면 돌이 흔들리지 않고 꽉 잠겨요."]
  ];
  const stab=S=>Math.min(100,Math.round(30+S.tilt*3+(S.chink?25:0)));
  const stoneWt=sz=>Math.round(Math.pow(sz/100,3)*2650), stonePpl=sz=>Math.max(1,Math.ceil(stoneWt(sz)/80));
  const windPush=S=>Math.max(15,Math.round((S.wind?100:30)*(1-S.gap/100*1.4)));
  const FAILS=[
    ["줄눈을 일자로 쌓음",1,"세로 틈이 위아래로 이어져(통줄눈) 힘에 갈라지기 쉬워요."],
    ["바깥으로 배불러짐",1,"뒤쪽 흙과 물이 밀어내 벽 중간이 튀어나오면 곧 무너져요."],
    ["안으로 기울여 맞물림",0,"안쪽으로 기울이고 끼임돌을 채워 가장 오래 버텨요."]
  ];
  return {
    id:"stonework",title:"돌 쌓는 법",sub:"무겁고 울퉁불퉁한 돌을 맞물려 오래 버티는 벽을 쌓아요.",legend:EX,
    key:"돌쌓기 막돌 다듬은 돌 끼임돌 석축 경사 무게 물구멍 제주 돌담",
    init:()=>({step:0,lock:2,tilt:10,chink:1,sz:60,drain:1,storm:1,gap:25,wind:1,fc:0}),
    goals:[["세 가지 돌쌓기와 맞물림",0],["석축 경사와 틈 메우기",2],["돌 무게와 옮기는 사람 수",3],["물구멍과 제주 돌담",4],["무너지는 돌벽 찾기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방식","막돌·다듬은 돌·큰 돌",0]];
      if(s===1) return [["맞물림",LOCK[S.lock][0],0],["단단함",LOCK[S.lock][1],1]];
      if(s===2) return [["안쪽 기울기",S.tilt+"°",0],["버티는 힘",stab(S)+"점",1]];
      if(s===3) return [["돌 한 변",S.sz+"cm",0],["돌 무게",num(stoneWt(S.sz))+"kg",1],["필요한 사람",stonePpl(S.sz)+"명",1]];
      if(s===4) return [["물구멍",S.drain?"있음":"없음",0],["벽 상태",!S.drain&&S.storm?"수압 위험":"안전",1]];
      if(s===5) return [["빈틈 비율",S.gap+"%",0],["바람 미는 힘",windPush(S)+"%",1]];
      return [["고른 벽",FAILS[S.fc][0],0],["판정",FAILS[S.fc][1]?"무너질 위험":"튼튼함",1]];
    },
    steps:[
      {n:"세 가지 돌",k:"개념",h:"자연 그대로 쓰거나 깎아 맞춰요",
       b:`<p>주워 온 돌 그대로 쌓는 <b>막돌쌓기</b>, 네모나게 깎아 맞추는 <b>다듬은 돌쌓기</b>, 큰 바위 틈을 작은 돌로 채우는 <b>큰 돌쌓기</b>가 있어요.</p>`,
       r:`막돌은 빠르고 싸지만 틈이 크고, 다듬은 돌은 품이 많이 드는 대신 빈틈이 적어 아주 튼튼해요.`,
       scene:()=>{ const a=part("oldbuild2Wall","s0",-220,0,{kind:"stone",style:0,w:126,d:42,h:100}), b=part("oldbuild2Wall","s1",0,0,{kind:"stone",style:1,w:126,d:42,h:100}), c=part("oldbuild2Wall","s2",220,0,{kind:"stone",style:2,chink:1,w:126,d:42,h:100}); return {B:[a,b,c],L:[under(a,"막돌쌓기"),above(b,"다듬은 돌쌓기",{tone:"sun"}),under(c,"큰 돌 + 끼임돌")]}; }},
      {n:"맞물리기",k:"직접 해보기",h:"큰 돌 사이를 작은 돌로 잠가요",
       b:`<p>시멘트 없이 돌만 쌓을 때는 위 돌이 아래 두 돌에 걸치게 놓고, 빈틈에 <b>끼임돌</b>을 박아 움직임을 막아요.</p>`,
       c:S=>ctl(picks("쌓는 법","lock",LOCK.map(x=>x[0]),S.lock))+`<p>${LOCK[S.lock][2]}</p>`,
       r:`끼임돌은 쐐기처럼 큰 돌 사이를 꽉 조여 주므로, 돌이 흔들리지 않고 무게가 고르게 내려가요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",0,0,{kind:"stone",style:2,w:184,d:46,h:112,chink:S.lock===2?1:0,fail:S.lock===0?1:0}); const W=S.lock>0?[{p:[[0,23,155],[0,23,115]],tone:"sun",arrow:1},{p:[[0,23,115],[-55,23,20]],tone:"acc",arrow:1,over:1},{p:[[0,23,115],[55,23,20]],tone:"acc",arrow:1,over:1}]:[{p:[[0,23,155],[0,23,115]],tone:"bad",arrow:1}]; return {B:[w],L:[above(w,LOCK[S.lock][1],{tone:S.lock===2?"ok":S.lock===1?"sun":"bad",dy:-48})],W,V:[[0,0,175]]}; }},
      {n:"석축 경사",k:"직접 해보기",h:"흙이 미는 힘에 맞서 안으로 기울여요",
       b:`<p>언덕 흙을 받치는 돌벽을 <b>석축</b>이라고 해요. 뒤쪽 흙이 벽을 밀기 때문에 위로 갈수록 안쪽으로 기울여 쌓아요.</p>`,
       c:S=>ctl(range("안쪽 기울기","tilt",S.tilt,0,20,5,S.tilt+"°","수직(0°)","기울임(20°)")+picks("빈틈 처리","chink",["틈 비워 둠","잔돌로 메움"],S.chink))+`<p>버티는 힘 <b>${stab(S)}점</b>. ${stab(S)<55?"벽이 수직이고 틈도 비어 뒤쪽 흙에 밀려 무너지기 쉬워요.":stab(S)<80?"꽤 버티지만 기울기나 잔돌 메우기를 더하면 더 안전해요.":"흙이 미는 힘을 벽 무게로 단단히 받아내요."}</p>`,
       r:`성벽이나 계단식 밭의 돌축대가 위로 갈수록 살짝 안으로 눕는 까닭이 바로 이 힘 때문이에요.`,
       scene:S=>{ const e=part("oldbuild2Wall","soil",-140,0,{kind:"earth",mix:"ram",w:120,d:50,h:104,layers:4}), st=part("oldbuild2Wall","wall",100,0,{kind:"stone",style:0,w:146,d:50,h:112,tilt:S.tilt,chink:S.chink,fail:stab(S)<55?1:0}); return {B:[e,st],L:[under(e,"미는 흙"),above(st,`기울기 ${S.tilt}° · ${stab(S)}점`,{tone:stab(S)<55?"bad":"ok"})],W:[{...link(e,st),tone:stab(S)<55?"bad":"sun",arrow:1,flow:go2(1.6,stab(S)<55?"bad":"sun",2)}]}; }},
      {n:"돌 무게 셈",k:"직접 해보기",h:"돌 하나가 얼마나 무거울까요?",legend:"화강암 1m³당 약 2,650kg, 굴림목으로 한 사람이 밀 몫을 80kg으로 어림했어요.",
       b:`<p>정육면체 화강암의 한 변을 늘리면 무게가 부피에 따라 <b>세제곱</b>으로 불어나요. 크기를 바꿔 보세요.</p>`,
       c:S=>ctl(range("돌 한 변 길이","sz",S.sz,30,100,10,S.sz+"cm","30cm","100cm"))+`<p>무게는 약 <b>${num(stoneWt(S.sz))}kg</b>, 옮기려면 약 <b>${stonePpl(S.sz)}명</b>이 필요해요. ${S.sz>=80?"한 변이 두 배쯤 커지면 무게는 여덟 배 가까이 늘어요.":"아직은 몇 사람이 굴림목으로 밀 수 있어요."}</p>`,
       r:`큰 성벽을 쌓고 거중기로 돌을 들어 올린 수원 화성 이야기는 ancient 앱에서 이어서 볼 수 있어요.`,
       scene:S=>{ const bk=part("oldbuild2Kiln","blk",-140,0,{kind:"block",sz:S.sz/72}), n=Math.min(18,stonePpl(S.sz)), cr=part("crowd","ppl",150,0,{w:150,d:120,n}); return {B:[bk,cr],L:[under(bk,num(stoneWt(S.sz))+"kg",{tone:"sun"}),above(cr,`약 ${stonePpl(S.sz)}명 필요`,{tone:stonePpl(S.sz)>15?"bad":"ok"})],W:[{...link(cr,bk),arrow:1}]}; }},
      {n:"물구멍",k:"직접 해보기",h:"비가 고이면 물이 벽을 밀어내요",
       b:`<p>돌벽 뒤에 빗물이 고이면 엄청난 <b>수압</b>이 벽을 바깥으로 밀어요. 자갈을 채우고 <b>물구멍</b>을 뚫어 물을 빼요.</p>`,
       c:S=>ctl(picks("물 빠짐","drain",["물구멍 없음","자갈 + 물구멍"],S.drain)+GAP+picks("날씨","storm",["평소","큰비"],S.storm))+`<p>${!S.drain&&S.storm?"빠져나갈 곳이 없는 빗물이 벽을 세게 밀어 <b>배가 부르고 무너질 위험</b>이 커요.":S.drain?"자갈 사이로 모인 빗물이 물구멍으로 빠져나가 <b>큰비에도 안전해요.</b>":"평소에는 멀쩡해 보여도 큰비가 오면 물 빠짐이 꼭 필요해요."}</p>`,
       r:`오래된 돌축대와 성벽에 뚫린 작은 구멍은 빗물을 빼내 벽을 지켜 주는 숨구멍이에요.`,
       scene:S=>{ const bad=!S.drain&&S.storm, w=part("oldbuild2Wall","wall",20,0,{kind:"stone",style:1,w:176,d:48,h:112,tilt:10,hole:S.drain,fail:bad?1:0}), bk=part("pad","bk",-190,0,{w:104,d:92,h:16,m:S.storm?"acc":"steel",text:S.storm?"빗물":"흙"}); const W=S.storm?(S.drain?[{...link(bk,w),flow:go2(1.4,"acc")},{p:[[115,24,18],[215,24,18]],tone:"acc",arrow:1,flow:go2(1.1,"acc",2)}]:[{...link(bk,w),tone:"bad",arrow:1,flow:go2(1,"bad",3)}]):[link(bk,w)]; return {B:[bk,w],L:[under(bk,S.drain?"자갈 뒷채움":"흙만 채움"),above(w,bad?"수압으로 위험!":S.drain?"물구멍으로 배출":"평소 상태",{tone:bad?"bad":S.drain?"ok":"mute"})],W,V:[[220,0,140]]}; }},
      {n:"제주 돌담",k:"직접 해보기",h:"구멍이 숭숭 뚫려 바람을 이겨요",
       b:`<p>바람이 센 제주도의 <b>돌담</b>은 일부러 빈틈을 남겨 쌓아요. 구멍이 많을수록 태풍을 어떻게 버티는지 보세요.</p>`,
       c:S=>ctl(range("돌 사이 빈틈","gap",S.gap,0,35,5,S.gap+"%","꽉 막힘","숭숭 뚫림")+picks("바람","wind",["산들바람","센 태풍"],S.wind))+`<p>벽이 받는 바람 힘은 <b>${windPush(S)}%</b>예요. ${S.wind&&S.gap<15?"틈이 막혀 돛처럼 바람을 정면으로 받아 <b>무너지기 쉬워요.</b>":S.gap>=20?"바람이 구멍으로 술술 빠져나가 태풍에도 잘 버텨요.":"조금 더 틈을 넓히면 바람 힘을 더 줄일 수 있어요."}</p>`,
       r:`꽉 막힌 담장보다 구멍 뚫린 돌담이 센 바람에 훨씬 오래 서 있어요. 비워 둠이 오히려 힘이 돼요.`,
       scene:S=>{ const bad=S.wind&&S.gap<15, w=part("oldbuild2Wall","wall",20,0,{kind:"stone",style:3,w:176,d:36,h:106,gapPct:S.gap,fail:bad?1:0}), W=[{p:[[-220,18,65],[-75,18,65]],tone:bad?"bad":"acc",arrow:1,flow:go2(S.wind?.8:2.2,bad?"bad":"acc",S.wind?3:1)}]; if(S.gap>=15) W.push({p:[[115,18,65],[240,18,65]],tone:"acc",arrow:1,flow:go2(S.wind?.9:2.2,"acc",2)}); return {B:[w],L:[above(w,bad?"바람에 밀려 위험!":`바람 힘 ${windPush(S)}%`,{tone:bad?"bad":"ok"}),under(w,`빈틈 ${S.gap}%`)],W,V:[[-220,0,140],[245,0,0]]}; }},
      {n:"무너지는 때",k:"직접 해보기",h:"어느 돌벽이 먼저 무너질까요?",
       b:`<p>세 돌벽을 살펴보고 어디가 약해 무너지는지 찾아보세요. 줄눈 방향과 벽의 기울기가 열쇠예요.</p>`,
       c:S=>ctl(picks("살펴볼 돌벽","fc",FAILS.map(x=>x[0]),S.fc))+`<p>${FAILS[S.fc][2]}</p>`,
       r:`오래된 돌벽을 점검할 때는 세로 줄눈이 이어진 곳과 벽 중간이 바깥으로 불룩 나온 곳을 먼저 봐요.`,
       scene:S=>{ const a=part("oldbuild2Wall","f0",-220,0,{kind:"stone",style:1,aligned:1,w:126,d:40,h:100}), b=part("oldbuild2Wall","f1",0,0,{kind:"stone",style:0,w:126,d:44,h:100,tilt:0,fail:1}), c=part("oldbuild2Wall","f2",220,0,{kind:"stone",style:2,w:126,d:44,h:100,tilt:12,chink:1}); return {B:[a,b,c],L:[under(a,"통줄눈",{tone:S.fc===0?"bad":"mute"}),above(b,"배부름",{tone:S.fc===1?"bad":"mute"}),under(c,"기울임+끼임돌",{tone:S.fc===2?"ok":"mute"})]}; }}
    ]
  };
})();

/* ═════════ 5. 회와 미장 ═════════ */
const LIME=(()=>{
  const LSTEPS=["석회석 깨기","가마에 굽기","물 부어 삭힘","모래와 반죽"];
  const LORDER=[2,0,3,1];
  const hardPct=d=>Math.min(100,Math.round(100*(1-Math.exp(-d/20))));
  const mix3=S=>{
    const loess=100-S.limeP-S.sandP;
    const crack=S.sandP<20||S.limeP>40;
    const weak=S.limeP<20;
    const score=Math.max(25,Math.min(98,Math.round(40+S.limeP*1.2-(crack?22:0)-(weak?18:0))));
    const days=Math.round(5+loess*.12);
    const tag=weak?"무름":crack?"갈라짐 위험":"단단함";
    const msg=weak?"석회가 적어 잘 안 굳어요. 석회를 20~40%로 늘려 보세요.":crack?"석회가 많거나 모래가 적어 갈라지기 쉬워요. 모래를 늘려 보세요.":"석회·모래·황토가 어우러져 돌처럼 단단해져요.";
    return {loess,crack,weak,score,days,tag,msg};
  };
  const COATS=[
    ["맨 흙벽","바르기 전","대나무 뼈대와 흙이 드러나 비와 바람에 바로 닿아요."],
    ["1겹 초벌","거친 바탕","거친 흙·회 반죽을 눌러 발라 아래 바탕을 단단히 잡아요."],
    ["2겹 재벌","고르게 채움","모래를 섞은 반죽으로 울퉁불퉁한 면을 평평하게 맞춰요."],
    ["3겹 정벌","하얀 마감","고운 회를 얇고 매끈하게 발라 빗물과 햇볕을 잘 막아 줘요."]
  ];
  const SEASONS=[
    ["맑은 봄·가을","약 6일","가장 좋음","기온과 습도가 알맞아 천천히 고르게 마르고 단단히 굳어요."],
    ["장마철 (비)","14일 이상","씻겨 나감","습기가 많아 잘 안 마르고, 비를 맞으면 회반죽이 흘러내려요."],
    ["한여름 폭염","약 2~3일","겉만 갈라짐","겉면 물기가 너무 빨리 날아가 잔금이 생기기 쉬워요."],
    ["한겨울 (영하)","작업 불가","얼어서 들뜸","반죽 속 물이 얼면서 부피가 커져 벽에서 떨어져 나가요."]
  ];
  const tampHard=n=>["무름","보통","단단함","아주 단단","돌 수준","돌 수준"][n-1];
  const tampBlock=n=>Math.min(98,32+n*11);
  return {
    id:"lime",title:"회와 미장",sub:"돌을 구워 만든 회로 벽을 바르고 단단하게 굳혀요.",legend:EX,
    key:"석회석 생석회 소석회 회반죽 회삼물 미장 초벌 재벌 정벌 마르는 날 회다짐",
    init:()=>({step:0,lSeq:0,lErr:"",days:15,limeP:30,sandP:30,coat:3,season:0,tamp:4}),
    enter:S=>{ S.lErr=""; },
    acts:{
      lPick:(S,t)=>{ const want=LSTEPS[S.lSeq]; if(t===want){ S.lSeq++; S.lErr=""; } else S.lErr=S.lSeq===0?"먼저 재료인 석회석을 캐서 잘게 깨야 해요.":S.lSeq===1?"깬 석회석을 가마에 구워 생석회로 만들 차례예요.":S.lSeq===2?"구운 생석회에 물을 부어 삭혀야 가루가 돼요.":"삭힌 회에 모래와 물을 섞어 반죽할 차례예요."; },
      lReset:S=>{ S.lSeq=0; S.lErr=""; }
    },
    goals:[["석회석으로 회 만들기",0],["회반죽이 굳는 원리",1],["회삼물 비율과 벽 미장",2],["날씨와 마르는 날수",4],["콘크리트 연결과 회다짐",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["완성한 차례",`${S.lSeq} / 4`,1],["재료","석회석",0]];
      if(s===1) return [["지난 날",S.days+"일",0],["굳은 정도",hardPct(S.days)+"%",1]];
      if(s===2){ const m=mix3(S); return [["황토",m.loess+"%",0],["단단함",m.score+"점",1],["마르는 날",`약 ${m.days}일`,0]]; }
      if(s===3) return [["미장 단계",COATS[S.coat][0],1],["표면",COATS[S.coat][1],0]];
      if(s===4) return [["마르는 날",SEASONS[S.season][1],0],["결과",SEASONS[S.season][2],1]];
      if(s===5) return [["공기 중 굳음","옛 회반죽",0],["물속도 굳음","로마 콘크리트",1]];
      return [["다짐 층수",S.tamp+"층",0],["단단함",tampHard(S.tamp),1],["물 막힘",tampBlock(S.tamp)+"%",0]];
    },
    steps:[
      {n:"회 만들기",k:"직접 해보기",h:"돌을 구워 가루로 만든 뒤 물을 부어요",
       b:`<p><b>석회석</b>을 구워 <b>생석회</b>로 만들고, 물을 부어 삭히면 부드러운 회(<b>소석회</b>)가 돼요. 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 할 일 고르기 (${S.lSeq}/4)</div><div class="picks">${LORDER.map(i=>`<button type="button" data-run="lPick" data-text="${esc(LSTEPS[i])}" ${i<S.lSeq?"disabled":""}>${LSTEPS[i]}</button>`).join("")}</div>`+(S.lSeq?GAP+act("lReset","처음부터",1):""))+`<p>${S.lErr?S.lErr:S.lSeq===4?"완성! 이렇게 만든 회에 모래와 물을 섞어 벽에 바르거나 돌을 붙였어요.":"석회석에서 회반죽이 되는 순서를 골라 보세요."}</p>`,
       r:`생석회에 물을 부으면 김이 날 만큼 뜨거워져요. 옛 장인들은 구덩이에서 충분히 삭히고 식힌 뒤 썼어요.`,
       scene:S=>{ const st=part("oldbuild2Kiln","st",-220,0,{kind:"block",sz:.75}), kl=part("oldbuild2Kiln","kl",0,0,{kind:"kiln",lit:S.lSeq>=2?1:0,heat:.8,pale:1}), vt=part("oldbuild2Kiln","vt",220,0,{kind:"vat",col:S.lSeq>=4?"#e8e4da":"#d8ccb8",pale:.8,grain:S.lSeq>=3?.6:.2,dotCol:"#ffffff"}); return {B:[st,kl,vt],L:[under(st,"1. 석회석"),above(kl,S.lSeq>=2?"2. 900℃ 굽기":"가마 대기",{tone:S.lSeq>=2?"sun":"mute"}),under(vt,S.lSeq>=4?"4. 회반죽 완성":S.lSeq>=3?"3. 물 부어 삭힘":"반죽통")],W:[{...link(st,kl),flow:S.lSeq>=1?go2(1.4):null},{...link(kl,vt),flow:S.lSeq>=3?go2(1.4,"sun"):null}]}; }},
      {n:"굳는 모습",k:"직접 해보기",h:"공기를 마시며 천천히 돌로 돌아가요",
       b:`<p><b>회반죽</b>은 그냥 마르는 게 아니에요. 공기 중 <b>이산화탄소</b>와 만나며 다시 석회석처럼 단단해져요.</p>`,
       c:S=>ctl(range("지난 날수","days",S.days,0,60,5,S.days+"일","방금 바름","두 달"))+`<p>단단해진 정도 <b>${hardPct(S.days)}%</b>. ${S.days<10?"아직 겉만 마르고 속은 말랑해요.":S.days<35?"공기가 스며들며 겉과 속이 점점 단단해져요.":"석회석과 비슷한 성분으로 바뀌어 튼튼하게 굳었어요."}</p>`,
       r:`시멘트보다 천천히 굳지만, 시간이 지나며 작은 틈이 생겨도 다시 메워지는 장점이 있어요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-40,0,{kind:"earth",mix:S.days<15?"limeWet":"lime",coat:3,w:160,d:44,h:108}), k=part("clock","ck",-230,0,{t:Math.max(.03,S.days/60)}), b=part("bar","hd",190,0,{h:10+hardPct(S.days)*1.5,m:S.days>=30?"green":"acc",grow:1}); return {B:[k,w,b],L:[under(k,`${S.days}일째`),above(w,S.days<15?"물기 남음":"돌처럼 굳음",{tone:S.days<15?"sun":"ok"}),under(b,`굳음 ${hardPct(S.days)}%`)],W:[{p:[[-40,-95,85],[-40,-10,85]],tone:"acc",arrow:1,flow:go2(1.6,"acc",2)}],V:[[190,0,175]]}; }},
      {n:"회삼물",k:"직접 해보기",h:"석회·모래·황토를 알맞게 섞어요",
       b:`<p>조선 시대에는 석회·모래·황토를 섞은 <b>회삼물</b>을 썼어요. 비율을 바꿔 보세요.</p>`,
       c:S=>{ const m=mix3(S); return ctl(range("석회 비율","limeP",S.limeP,10,50,10,S.limeP+"%","10%","50%")+range("모래 비율","sandP",S.sandP,10,40,10,S.sandP+"%","10%","40%"))+`<p>황토 <b>${m.loess}%</b>(약 ${m.days}일 건조). ${m.msg}</p>`; },
       r:`석회는 굳히는 힘, 모래는 갈라짐 방지, 황토는 찰기를 맡아요.`,
       scene:S=>{ const m=mix3(S), v=part("oldbuild2Kiln","vat",-190,0,{kind:"vat",pale:S.limeP/55,grain:S.sandP/45,dotCol:"#d9ccb2"}), w=part("oldbuild2Wall","wall",40,0,{kind:"earth",mix:S.limeP>=30?"lime":"earthDry",coat:S.limeP>=30?3:2,crack:m.crack?.65:0,w:146,d:42,h:104}), b=part("bar","sc",225,0,{h:m.score*1.6,m:m.crack||m.weak?"bad":"green",grow:1}); return {B:[v,w,b],L:[under(v,`석회 ${S.limeP}%`),above(w,m.tag,{tone:m.crack||m.weak?"bad":"ok"}),under(b,`단단함 ${m.score}점`)],W:[{...link(v,w),flow:go2(1.6,"sun")}],V:[[225,0,175]]}; }},
      {n:"벽 미장",k:"직접 해보기",h:"한 번에 두껍게 바르지 않고 나눠 발라요",
       b:`<p>벽 겉면을 곱게 바르는 일이 <b>미장</b>이에요. 한 번에 두껍게 바르면 갈라져서 <b>초벌·재벌·정벌</b> 세 번에 나눠 발라요.</p>`,
       c:S=>ctl(picks("바르는 단계","coat",COATS.map(x=>x[0]),S.coat))+`<p>${COATS[S.coat][2]}</p>`,
       r:`아랫겹이 살짝 마른 뒤 다음 겹을 올려야 잘 붙어요. 하얀 회벽은 빗물이 바로 스며드는 것도 줄여 줘요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",0,0,{kind:"earth",w:184,d:44,h:114,wattle:S.coat===0?1:0,coat:S.coat,straw:S.coat===1?.7:0}); return {B:[w],L:[above(w,COATS[S.coat][0],{tone:S.coat===3?"ok":"sun"}),under(w,COATS[S.coat][1])],V:[[0,0,145]]}; }},
      {n:"마르는 날",k:"직접 해보기",h:"비 오는 날과 영하에는 바르지 않아요",
       b:`<p>회반죽은 날씨 영향을 크게 받아요. 계절과 날씨에 따라 마르는 날수와 벽 상태가 어떻게 달라지는지 보세요.</p>`,
       c:S=>ctl(picks("작업하는 날씨","season",SEASONS.map(x=>x[0]),S.season))+`<p>마르는 기간 <b>${SEASONS[S.season][1]}</b>. ${SEASONS[S.season][3]}</p>`,
       r:`그래서 옛날에도 미장 일은 비가 적고 얼지 않는 봄과 가을에 날을 잡아 진행했어요.`,
       scene:S=>{ const bad=S.season>0, w=part("oldbuild2Wall","wall",-100,0,{kind:"earth",mix:S.season===1?"limeWet":"lime",coat:3,wet:S.season===1?.7:0,crack:S.season>=2?.65:0,w:160,d:44,h:108}), b=part("bar","dy",150,0,{h:[70,150,36,20][S.season],m:bad?"bad":"green",grow:1}); return {B:[w,b],L:[under(w,SEASONS[S.season][0]),above(b,SEASONS[S.season][2],{tone:bad?"bad":"ok"})],V:[[150,0,175]]}; }},
      {n:"콘크리트와 잇기",k:"개념",h:"석회가 콘크리트로 이어졌어요",
       b:`<p>옛 회반죽은 공기 중에서만 굳었어요. 여기에 화산재를 섞어 물속에서도 굳게 만든 게 다음 <b>3장</b>에서 볼 <b>로마 콘크리트</b>예요.</p><p>오늘날 시멘트와 철근 콘크리트 건물 이야기는 <b>build</b> 앱에서 이어서 볼 수 있어요.</p>`,
       r:`석회석을 높은 온도로 구워 재료를 붙이는 큰 원리는 옛 회반죽부터 오늘날 콘크리트까지 이어져요.`,
       scene:()=>{ const a=part("oldbuild2Wall","c1",-225,0,{kind:"earth",coat:3,w:122,d:40,h:98}), b=part("oldbuild2Wall","c2",0,0,{kind:"stone",style:1,w:122,d:44,h:106}), c=part("tower","c3",225,0,{w:92,d:84,h:126,m:"steel"}); return {B:[a,b,c],L:[under(a,"옛 회반죽"),above(b,"로마 콘크리트 (3장)",{tone:"sun"}),under(c,"오늘날 콘크리트 (build)")],W:[{...link(a,b),arrow:1},{...link(b,c),arrow:1}]}; }},
      {n:"회다짐",k:"직접 해보기",h:"회삼물을 꾹꾹 다져 돌처럼 만들었어요",
       b:`<p>조선 시대에는 무덤 둘레(<b>회격묘</b>)나 궁궐 기초에 회삼물을 붓고 겹겹이 두드려 다지는 <b>회다짐</b>을 썼어요.</p>`,
       c:S=>ctl(range("다짐 층수","tamp",S.tamp,1,6,1,S.tamp+"층","1층","6층"))+`<p>단단함 <b>${tampHard(S.tamp)}</b>, 물 막힘 <b>${tampBlock(S.tamp)}%</b>. ${S.tamp<3?"층이 얇아 물과 공기가 스며들 수 있어요.":"얇게 깔고 두드리기를 거듭해 돌처럼 치밀하게 굳어요."}</p>`,
       r:`공기와 물이 거의 못 들어가 몇백 년 뒤 발굴된 조선 회격묘에서 옷과 편지가 그대로 남은 경우도 있어요.`,
       scene:S=>{ const w=part("oldbuild2Wall","wall",-100,0,{kind:"earth",mix:"lime",w:156,d:48,h:44+S.tamp*14,layers:S.tamp,form:1}), p=part("person","wrk",65,15,{m:"sun",h:54}), b=part("bar","bl",210,0,{h:tampBlock(S.tamp)*1.6,m:S.tamp>=4?"green":"acc",grow:1}); return {B:[w,p,b],L:[under(w,`회다짐 ${S.tamp}층`),above(b,`물 막힘 ${tampBlock(S.tamp)}%`,{tone:S.tamp>=4?"ok":"sun"})],V:[[-100,0,150],[210,0,175]]}; }}
    ]
  };
})();
