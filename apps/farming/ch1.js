"use strict";
/* ═════════ 1장 땅 갈고 물 대기: 전용 그림 부품 (3개) ═════════ */
(()=>{
  const SOIL_D=["#cfa97a","#ab8659","#8a6840"], SOIL_M=["#a87c4f","#875f38","#684726"], SOIL_R=["#86603b","#69492a","#4f351c"], SUB=["#b7906c","#967150","#755438"];
  const WAT=["#82ccf2","#4ea6db","#3583b5"], MUD=["#b9a174","#967e55","#75603e"], BUND=["#8ac576","#64a052","#497c3b"], BUND_D=["#bfa176","#9c7f56","#7c6240"];
  const WOOD=["#d8af78","#b68a51","#906a38"], WOOD_D=["#9c6f42","#7a532d","#5a3b1d"], IRON=["#9eaab8","#718092","#4f5b6b"], STONE=["#c2c6ca","#9aa2aa","#79818a"];
  const OX=["#d99c58","#b87a38","#915d26"], OX_T=["#c98055","#a6613a","#824826"];
  const q=v=>v.toFixed(1);

  // 1. 논·밭·갈아엎은 흙·산비탈 부품
  ART.farming1Plot=(w,d,h,o)=>{
    const md=o.mode||"paddy";
    if(md==="slope"){
      const hi=h, lo=Math.max(8,h*.22), m=o.grass?BUND:SOIL_D;
      let s=pg([[0,0,hi],[w,0,lo],[w,d,lo],[0,d,hi]],m[0])+pg([[0,d,0],[w,d,0],[w,d,lo],[0,d,hi]],SOIL_M[1])+pg([[w,0,0],[w,d,0],[w,d,lo],[w,0,lo]],SOIL_M[2]);
      if(o.erode){ const n=Math.max(2,Math.round(o.erode*5)), c=o.erode>.5?"#8d6e46":"#59a9dc";
        for(let i=0;i<n;i++){ const y=d*(i+1)/(n+1); s+=line([[w*.08,y,hi*.92],[w*.92,y,lo+2]],c,2.2+o.erode*1.6); } }
      return s;
    }
    if(md==="plow"){
      const dp=Math.max(.08,Math.min(1,o.dp??.5)), cut=Math.min(h*.76,dp*h*.74), subH=h*.38;
      let s=cube(0,0,0,w,d,subH,SUB)+cube(0,0,subH,w,d,h-subH,o.dry?SOIL_D:SOIL_M);
      s+=onF(0,h-cut,w,cut,d,SOIL_R[1])+onR(0,h-cut,d,cut,w,SOIL_R[2]);
      if(o.roots){ for(let i=0;i<4;i++){ const rx=w*(.18+i*.21); s+=line([[rx,d,h],[rx-4,d,h-cut*.6],[rx+3,d,h-cut*.9]],o.dry?"#a6885c":"#f1e4c6",1.5); } }
      const fn=o.furrows??5;
      if(fn>0){
        const step=d/fn, rh=Math.max(2,Math.min(11,3+dp*8))*(o.smooth?.2:1);
        for(let i=0;i<fn;i++){ const y0=i*step, ym=y0+step*.5, y1=y0+step;
          s+=pg([[2,y0,h],[w-2,y0,h],[w-2,ym,h+rh],[2,ym,h+rh]],SOIL_R[0],'class="k"')+pg([[2,ym,h+rh],[w-2,ym,h+rh],[w-2,y1,h],[2,y1,h]],SOIL_R[1],'class="k"'); }
      }
      if(o.clods){ for(let i=0;i<7;i++){ const cx=w*(.12+(i*37%76)/100), cy=d*(.14+(i*53%72)/100); s+=cube(cx,cy,h+2,11,9,7,SOIL_M); } }
      return s;
    }
    if(md==="field"){
      const bh=Math.max(12,h-10), n=4, sp=d/n;
      let s=cube(0,0,0,w,d,bh,SOIL_D);
      for(let i=0;i<n;i++){ const y0=i*sp+3, rw=sp-7; s+=cube(6,y0,bh,w-12,rw,9,SOIL_M);
        for(let k=0;k<4;k++){ const px=20+k*(w-40)/3, py=y0+rw/2; s+=line([[px,py,bh+9],[px-4,py,bh+18]],"#4e9e49",2.4)+line([[px,py,bh+9],[px+4,py,bh+19]],"#6ec062",2.2); } }
      return s;
    }
    // 기본: 논 / 다랑이논 한 칸
    const bh=Math.min(h*.55,o.bund??14), base=Math.max(8,h-bh), bt=Math.min(12,Math.max(6,Math.min(w,d)*.08));
    const bm=o.dry?BUND_D:BUND, sm=o.dry?SOIL_D:SOIL_M;
    let s=cube(0,0,0,w,d,base,o.stone?STONE:sm);
    if(o.stone){
      const rows=Math.max(2,Math.min(5,Math.round(base/11))), rh=base/rows;
      for(let r=0;r<rows;r++){ const z0=r*rh, sh=o.lean?(rows-r)*1.1:0;
        for(let c=0;c<4;c++){ const x0=c*w/4+(r%2?w*.06:0), sw=Math.min(w-x0,w/4-2); if(sw>4) s+=onF(x0,z0+1,sw,rh-2,d,r%2?"#a8b0b8":"#8e97a1",'class="k"'); }
        for(let c=0;c<3;c++){ const y0=c*d/3+(r%2?d*.08:0), sd=Math.min(d-y0,d/3-2); if(sd>4) s+=onR(y0,z0+1,sd,rh-2,w,r%2?"#868f99":"#737c86",'class="k"'); }
        if(sh) s+=line([[0,d,z0],[w,d,z0]],"rgba(35,33,29,.25)",1.1);
      }
    }
    if(o.crack) s+=line([[w*.35,d,base*.85],[w*.42,d,base*.45],[w*.38,d,base*.12]],"#4b341c",2.2)+line([[w*.68,d,base*.8],[w*.62,d,base*.3]],"#4b341c",2);
    // 뒤쪽 논두렁(x=0, y=0)
    s+=cube(0,0,base,w,bt,bh,bm)+cube(0,bt,base,bt,d-bt,bh,bm);
    if(o.gateIn==="open") s+=cube(0,d*.38,base,bt,d*.24,bh*.55,WAT);
    else if(o.gateIn==="closed") s+=cube(0,d*.38,base,bt,d*.24,bh*.8,WOOD_D);
    // 논 바닥
    s+=onT(bt,bt,w-2*bt,d-2*bt,base,o.dry?"#c7a476":"#7c5c3a");
    if(o.dry){ s+=line([[bt+12,bt+12,base],[w*.5,d*.55,base],[w-bt-14,d*.35,base]],"#6c4f2c",1.4)+line([[w*.3,d-bt-12,base],[w*.55,d*.52,base],[w*.75,d-bt-10,base]],"#6c4f2c",1.4); }
    // 물 층
    const wl=Math.max(0,o.water||0), wh=Math.min(bh+3,wl*bh);
    if(wl>0.01){
      const wm=o.muddy?MUD:WAT;
      s+=onT(bt,bt,w-2*bt,d-2*bt,base+wh,wm[0]);
      for(let i=0;i<3;i++){ const wy=bt+(d-2*bt)*(.26+i*.24); s+=line([[bt+10+i*8,wy,base+wh],[w-bt-18-i*6,wy,base+wh]],"rgba(255,255,255,.55)",1.4); }
    }
    // 벼 모
    if(o.rice){
      const cols=Math.max(3,Math.min(6,Math.floor((w-2*bt)/26))), rows=Math.max(2,Math.min(5,Math.floor((d-2*bt)/26)));
      const col=o.cropSt==="dry"?"#c49c45":o.cropSt==="flood"?"#488b62":"#4ca047", topC=o.cropSt==="dry"?"#d8b96a":"#7bc966";
      const rh=o.cropSt==="dry"?10:16;
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        const rx=bt+(c+.5)*(w-2*bt)/cols, ry=bt+(r+.5)*(d-2*bt)/rows, z0=base+Math.min(wh,rh*.72);
        s+=line([[rx,ry,z0],[rx-3,ry,base+rh]],col,1.8)+line([[rx,ry,z0],[rx+3,ry,base+rh+2]],topC,1.7);
      }
    }
    // 앞쪽 논두렁(y=d-bt, x=w-bt)
    if(o.gateOut==="open"){
      s+=cube(bt,d-bt,base,w-bt,bt,bh,bm)+cube(w-bt,bt,base,bt,d*.28,bh,bm)+cube(w-bt,d*.62,base,bt,d-bt-d*.62,bh,bm);
      s+=cube(w-bt,d*.36,base,bt+6,d*.24,Math.max(4,wh*.85),WAT);
    } else {
      s+=cube(bt,d-bt,base,w-bt,bt,bh,bm)+cube(w-bt,bt,base,bt,d-2*bt,bh,bm);
      if(o.gateOut==="closed") s+=cube(w-bt,d*.36,base,bt+1,d*.24,bh*.85,WOOD_D);
    }
    if(wl>1.02) s+=onT(w-bt-2,d*.25,bt+5,d*.5,base+bh+1,WAT[0])+onR(d*.25,base*.3,d*.5,base*.7+bh,w,WAT[1]);
    return s;
  };
  SIZE.farming1Plot=[180,140,44];

  // 2. 쟁기·황소·호미·써레 부품
  ART.farming1Plow=(w,d,h,o)=>{
    const kd=o.kind||"plow", ym=d/2;
    if(kd==="hoe"){
      let s=cube(w*.08,d*.18,0,w*.84,d*.64,12,SOIL_M);
      s+=line([[w*.22,ym,16],[w*.68,ym,h*.72]],WOOD_D[1],6)+line([[w*.22,ym,16],[w*.68,ym,h*.72]],WOOD[0],3);
      s+=pg([[w*.18,ym-10,12],[w*.38,ym-4,26],[w*.44,ym+8,18],[w*.22,ym+10,10]],IRON[1]);
      return s;
    }
    if(kd==="harrow"){
      let s=cube(w*.34,d*.08,h*.28,14,d*.84,12,WOOD);
      for(let i=0;i<7;i++){ const ty=d*.14+i*(d*.72)/6; s+=cube(w*.38,ty,4,6,5,h*.26,WOOD_D); }
      s+=cube(w*.24,d*.24,h*.4,8,8,h*.48,WOOD)+cube(w*.24,d*.68,h*.4,8,8,h*.48,WOOD)+cube(w*.24,d*.22,h*.82,9,d*.56,8,WOOD_D);
      s+=line([[w*.44,d*.25,h*.34],[w*.95,d*.36,h*.44]],WOOD_D[1],4)+line([[w*.44,d*.75,h*.34],[w*.95,d*.64,h*.44]],WOOD_D[1],4);
      return s;
    }
    if(kd==="ox"){
      const drawOx=(oy,sc)=>{
        const om=o.tired?OX_T:OX, bx=w*.2, bw=w*.5, bd=24*sc, bz=h*.28, bh=h*.38;
        let t="";
        for(const [lx,ly] of [[bx+4,oy-bd*.38],[bx+4,oy+bd*.16],[bx+bw-11,oy-bd*.38],[bx+bw-11,oy+bd*.16]]) t+=cube(lx,ly,0,7,6,bz+4,om);
        t+=cube(bx,oy-bd/2,bz,bw,bd,bh,om);
        const hz=o.tired?bz+bh*.35:bz+bh*.58;
        t+=cube(bx+bw-3,oy-bd*.36,hz,w*.21,bd*.72,bh*.62,om);
        t+=line([[bx+bw+10,oy-bd*.3,hz+bh*.56],[bx+bw+15,oy-bd*.52,hz+bh*.92]],"#f0e6d2",2.6)+line([[bx+bw+10,oy+bd*.3,hz+bh*.56],[bx+bw+15,oy+bd*.52,hz+bh*.92]],"#f0e6d2",2.6);
        t+=line([[bx,oy,bz+bh*.75],[bx-9,oy+3,bz+bh*.15]],om[2],2.4);
        if(!o.pair) t+=cube(bx+bw-9,oy-bd*.58,bz+bh*.82,9,bd*1.16,7,WOOD_D);
        return t;
      };
      if(o.pair){
        let s=drawOx(d*.27,.82)+drawOx(d*.73,.82);
        s+=cube(w*.63,d*.08,h*.56,10,d*.84,8,WOOD_D);
        return s;
      }
      return drawOx(ym,1);
    }
    // 기본: 쟁기 (보습·볏·성엣대·손잡이)
    const hi=o.hi||"", dp=Math.max(0,Math.min(1,o.dp??.35)), ang=Math.max(0,Math.min(1,o.ang??.45));
    const mBeam=hi==="beam"?MAT.sun:WOOD, mHand=hi==="handle"?MAT.sun:WOOD, mShare=hi==="share"?MAT.sun:IRON, mMold=hi==="mold"?MAT.sun:WOOD_D;
    const z0=Math.max(4,24-dp*18);
    let s="";
    if(o.soil) s+=cube(0,0,0,w,d,20,SOIL_M)+onT(4,4,w-8,d-8,20,SOIL_R[0]);
    // 술바닥(바닥 지지대)
    s+=cube(w*.22,ym-5,z0,w*.32,10,9,WOOD_D);
    // 보습(쇠날, 각도에 따라 끝이 아래로 기움)
    const tipZ=Math.max(1,z0-2-ang*14), tipX=w*(.72-ang*.08);
    s+=pg([[w*.5,ym-7,z0+9],[tipX,ym,tipZ],[w*.5,ym+7,z0+9]],mShare[0])+pg([[w*.5,ym+7,z0+9],[tipX,ym,tipZ],[w*.5,ym+7,z0]],mShare[1])+pg([[w*.5,ym-7,z0+9],[w*.5,ym+7,z0+9],[w*.5,ym+7,z0],[w*.5,ym-7,z0]],mShare[2]);
    // 볏(흙 뒤집는 판)
    s+=pg([[w*.46,ym+5,z0+8],[w*.58,ym+14,z0+18],[w*.4,ym+18,z0+28],[w*.36,ym+6,z0+14]],mMold[0])+pg([[w*.46,ym+5,z0+8],[w*.58,ym+14,z0+18],[w*.54,ym+14,z0+8]],mMold[1]);
    // 한마루(버팀대)
    s+=cube(w*.44,ym-4,z0+9,8,8,h*.36,WOOD);
    // 손잡이
    s+=cube(w*.18,ym-4,z0+6,10,9,h*.62,mHand)+cube(w*.1,ym-5,z0+h*.64,18,11,8,mHand);
    // 성엣대(구부러진 긴 나무대)
    s+=line([[w*.24,ym,z0+h*.42],[w*.52,ym,z0+h*.52],[w*.94,ym,z0+h*.34]],mBeam[2],8.5)+line([[w*.24,ym,z0+h*.42],[w*.52,ym,z0+h*.52],[w*.94,ym,z0+h*.34]],mBeam[0],5);
    return s;
  };
  SIZE.farming1Plow=[150,74,88];

  // 3. 보·저수지 수문 / 용두레 / 무자위(수차) / 맞두레 부품
  ART.farming1Water=(w,d,h,o)=>{
    const kd=o.kind||"weir", ym=d/2;
    if(kd==="weir"){
      const wh=Math.max(24,Math.min(h*.9,(o.wallH??.65)*h*.88)), tk=Math.max(14,Math.min(34,(o.thick??.8)*22));
      const lv=Math.max(0,Math.min(1.06,o.lvl??.6)), waterH=Math.min(wh+4,lv*wh), gt=Math.max(0,Math.min(1,o.gate??0));
      const wx=w*.52-tk/2;
      let s=cube(0,0,0,w,d,10,SOIL_M);
      // 상류 물
      if(waterH>2) s+=cube(2,4,10,wx-2,d-8,waterH,WAT);
      // 보/둑 좌우 벽
      const gw=d*.34, g0=(d-gw)/2;
      s+=cube(wx,0,10,tk,g0,wh,STONE)+cube(wx,g0+gw,10,tk,d-g0-gw,wh,STONE);
      // 수문 틀과 나무 문짝
      s+=cube(wx+tk*.3,g0-3,10,5,5,wh+14,WOOD_D)+cube(wx+tk*.3,g0+gw-2,10,5,5,wh+14,WOOD_D)+cube(wx+tk*.2,g0-3,10+wh+10,8,gw+6,6,WOOD_D);
      const lift=gt*wh*.75;
      s+=cube(wx+tk*.28,g0+2,10+lift,6,gw-4,wh*.82,WOOD);
      // 수문 열림 시 물 흐름
      if(gt>.05&&waterH>4){
        const fh=Math.max(5,Math.min(waterH*.8,gt*waterH*.85));
        s+=cube(wx+tk*.5,g0+3,10,w-wx-tk*.5-2,gw-6,fh,WAT);
      } else if(lv>1.0){
        s+=cube(wx,4,10+wh,tk+8,d-8,6,WAT)+cube(wx+tk,4,10,w-wx-tk-2,d-8,12,WAT);
      }
      return s;
    }
    if(kd==="scoop"){
      const sw=Math.max(-1,Math.min(1,o.swing??.2)), fill=Math.max(0,Math.min(1,o.fill??.6));
      let s=cube(0,0,0,w*.46,d,18,SOIL_M)+onT(4,4,w*.42,d-8,18,WAT[0]);
      s+=cube(w*.62,0,0,w*.38,d,34,BUND);
      // 삼각대
      const ax=w*.48, ay=ym, az=h*.95;
      for(const [bx,by,bz] of [[w*.12,d*.14,18],[w*.12,d*.86,18],[w*.72,ym,34]]) s+=line([[bx,by,bz],[ax,ay,az]],WOOD_D[1],4.5)+line([[bx,by,bz],[ax,ay,az]],WOOD[0],2);
      // 매단 용두레 통
      const sx=w*(.38+sw*.18), sz=24+Math.max(0,sw)*16;
      s+=line([[ax,ay,az],[sx,ym,sz+10]],"#5a4a35",2);
      s+=cube(sx-18,ym-13,sz,36,26,13,WOOD);
      if(fill>.05) s+=onT(sx-15,ym-10,30,20,sz+6+fill*6,WAT[0]);
      if(sw>.45) s+=line([[sx+18,ym,sz+10],[w*.74,ym,36]],WAT[1],4)+line([[sx+18,ym,sz+10],[w*.74,ym,36]],WAT[0],2);
      return s;
    }
    if(kd==="bucket"){
      const fill=Math.max(0,Math.min(1,o.fill??.7));
      let s=cube(0,0,0,w*.44,d,16,SOIL_M)+onT(4,4,w*.4,d-8,16,WAT[0])+cube(w*.6,0,0,w*.4,d,36,BUND);
      const bx=w*.48, bz=38;
      s+=line([[w*.08,d*.18,h*.72],[bx-10,ym,bz+14]],"#5a4a35",2)+line([[w*.92,d*.82,h*.78],[bx+10,ym,bz+14]],"#5a4a35",2);
      s+=cyl(bx,ym,bz,15,20,WOOD);
      if(fill>.05) s+=disc(bx,ym,bz+18,12,WAT[0]);
      return s;
    }
    // wheel: 무자위(수차) 또는 물레방아 비교용(o.mill)
    const sp=(o.spin||0)*.55, cx=w*.46, cz=h*.48, R=Math.min(w,h)*.34;
    let s=cube(0,0,0,w*.48,d,16,SOIL_M)+onT(4,4,w*.44,d-8,16,WAT[0]);
    if(!o.mill) s+=cube(w*.58,0,0,w*.42,d,38,BUND);
    else s+=cube(0,d*.32,h*.72,w*.44,d*.36,10,WOOD_D)+onT(2,d*.36,w*.42,d*.28,h*.82,WAT[0]);
    // 바퀴 틀(뒤)
    s+=cube(cx-5,d*.22,16,10,7,cz-8,WOOD_D);
    // 수차 바퀴(8개 살과 날개)
    const ring=[]; for(let i=0;i<16;i++){ const a=sp+i*Math.PI/8; ring.push([cx+Math.cos(a)*R,ym,cz+Math.sin(a)*R]); }
    s+=line([...ring,ring[0]],WOOD_D[1],4.5)+line([...ring,ring[0]],WOOD[0],2);
    for(let i=0;i<8;i++){ const a=sp+i*Math.PI/4, px=cx+Math.cos(a)*R, pz=cz+Math.sin(a)*R, nx=cx+Math.cos(a)*(R+9), nz=cz+Math.sin(a)*(R+9);
      s+=line([[cx,ym,cz],[px,ym,pz]],WOOD[1],2.4)+pg([[px,ym-9,pz],[nx,ym-9,nz],[nx,ym+9,nz],[px,ym+9,pz]],o.mill?WOOD_D[0]:MAT.sun[0],'class="k"'); }
    // 앞 지지대와 물홈통
    s+=cube(cx-5,d*.74,16,10,7,cz-8,WOOD_D);
    if(!o.mill){ s+=cube(cx+8,ym-9,38,w-cx-10,18,7,WOOD); if(o.on||o.spin) s+=onT(cx+10,ym-6,w-cx-14,12,45,WAT[0]); }
    else s+=line([[w*.42,ym,h*.82],[cx,ym,cz+R+4]],WAT[1],5)+line([[w*.42,ym,h*.82],[cx,ym,cz+R+4]],WAT[0],2.5)+cube(w*.66,d*.22,0,w*.3,d*.56,h*.55,WOOD);
    return s;
  };
  SIZE.farming1Water=[130,96,110];
})();

/* ═════════ 1장 땅 갈고 물 대기: 5개 레슨 ═════════ */

const PLOW=(()=>{
  const FIELD=600, HOE=100; // 보리울 마을 논 한 칸 예시(600㎡), 호미 하루 100㎡
  const PARTS=[
    ["보습","share","땅속을 파고드는 단단한 <b>쇠날</b>이에요. 흙을 처음 가르는 역할을 해요."],
    ["볏","mold","보습이 파낸 흙을 옆으로 <b>뒤집어 엎는 판</b>이에요. 풀과 흙을 섞어 줘요."],
    ["성엣대","beam","소의 멍에와 쟁기를 잇는 <b>긴 나무 막대</b>예요. 소의 힘을 날로 전해요."],
    ["손잡이","handle","농부가 잡고 <b>방향과 갈이 깊이</b>를 조절하는 곳이에요."]
  ];
  const SOILS=[["무른 땅",240],["보통 땅",200],["굳은 땅",140]];
  const OX_RATE=[[1200,1600],[500,1100]]; // [들땅, 산땅][1마리, 2마리] ㎡/일
  const KINDS=[["모래땅",14,18],["보통 땅",19,23],["진흙땅",24,28]];
  return {id:"plow",title:"쟁기와 소",sub:"굳은 땅을 뒤집어 벼가 숨 쉬게 만드는 옛 농사의 첫걸음이에요.",legend:EX,key:"쟁기 보습 볏 성엣대 갈이 깊이 겨릿소 써레 보리울",
    init:()=>({step:0,part:0,hrs:6,soil:1,depth:15,oxen:1,hard:1,ang:21,kind:1}),
    enter:S=>{ if(S.step===1) S.part=0; },
    goals:[["호미의 한계와 쟁기의 역할",0],["쟁기 부품 살펴보기",1],["소 한 마리 하루 갈이 넓이",2],["알맞은 갈이 깊이 찾기",3],["겨릿소와 쟁기 날 각도",4],["써레로 흙 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보리울 논 한 칸",num(FIELD)+"㎡",0],["호미로 걸리는 날",(FIELD/HOE)+"일",1]];
      if(s===1) return [["살펴보는 부품",PARTS[S.part][0],1]];
      if(s===2){ const a=S.hrs*SOILS[S.soil][1]; return [["하루 갈이 넓이",num(a)+"㎡",1],["보리울 논",num1(a/FIELD)+"칸",0]]; }
      if(s===3) return [["갈이 깊이",S.depth+"cm",1],["상태",S.depth<10?"너무 얕음":S.depth>18?"너무 깊음":"알맞음",1]];
      if(s===4){ const a=OX_RATE[S.hard][S.oxen-1]; return [["하루 갈이 넓이",num(a)+"㎡",1],["소 상태",S.hard&&S.oxen===1?"버거움":"거뜬함",1]]; }
      if(s===5){ const [,lo,hi]=KINDS[S.kind]; return [["날 각도",S.ang+"°",1],["알맞은 범위",`${lo}~${hi}°`,0]]; }
      return [["순서","쟁기 → 써레 → 물",1]];
    },
    steps:[
      {n:"호미의 한계",k:"개념",h:"보리울 마을 논 한 칸, 호미로는 며칠일까요?",
       b:`<p>겨우내 굳은 땅은 딱딱한 뚜껑 같아요. 씨를 뿌리려면 흙을 뒤집어 공기와 물이 들어갈 틈을 열어야 해요.</p><p>보리울 마을 논 한 칸(600㎡)을 사람이 <b>호미</b>로만 파면 하루 100㎡씩 6일이나 걸려요. 그래서 <b>쟁기</b>와 소의 힘을 빌렸어요.</p>`,
       r:`호미는 밭의 풀을 매거나 좁은 곳을 팔 때 지금도 아주 편하지만, 넓은 논을 갈기에는 힘이 많이 들어요.`,
       scene:()=>{
         const p=part("person","fm",-220,20,{m:"acc"}), h=part("farming1Plow","hoe",-70,20,{kind:"hoe",w:110,d:64,h:64}), f=part("farming1Plot","fd",150,0,{mode:"plow",dp:.22,furrows:3,dry:1});
         return {B:[p,h,f],L:[under(p,"농부"),above(h,"호미 하루 100㎡",{tone:"sun"}),under(f,"보리울 논 600㎡")],W:[link(h,f)]};
       }},
      {n:"쟁기 구조",k:"직접 해보기",h:"쟁기의 네 부분을 살펴봐요",
       b:`<p>쟁기는 흙을 가르고 뒤집는 네 부분이 힘을 합쳐 일해요. 단추를 눌러 어디에 무엇이 있는지 확인해 보세요.</p>`,
       c:S=>ctl(picks("살펴볼 부품","part",PARTS.map(x=>x[0]),S.part))+`<p>${PARTS[S.part][2]}</p>`,
       r:`우리나라 전통 쟁기는 나무 몸체에 쇠로 만든 보습을 끼워 썼어요. 날이 닳으면 보습만 갈아 끼울 수 있었어요.`,
       scene:S=>{
         const pl=part("farming1Plow","pl",0,0,{w:220,d:96,h:126,hi:PARTS[S.part][1],soil:1,dp:.45,ang:.45});
         return {B:[pl],L:[above(pl,PARTS[S.part][0],{tone:"sun"}),under(pl,"전통 쟁기")]};
       }},
      {n:"소 한 마리",k:"직접 해보기",h:"소는 하루에 얼마나 갈까요?",
       b:`<p>소 한 마리가 하루 가는 넓이를 ‘하루갈이’라 했어요. 시간과 땅 굳기를 바꿔 계산해 보세요.</p>`,
       c:S=>{
         const rate=SOILS[S.soil][1], area=S.hrs*rate, cnt=area/FIELD;
         return ctl(range("일하는 시간","hrs",S.hrs,2,8,1,S.hrs+"시간","2시간","8시간")+picks("땅 상태","soil",SOILS.map(x=>x[0]),S.soil))+`<p>${S.hrs}시간 × ${rate}㎡ = 하루 <b>${num(area)}㎡</b>예요. 보리울 논(600㎡) 약 <b>${num1(cnt)}칸</b> 분량이에요.</p>`;
       },
       scene:S=>{
         const area=S.hrs*SOILS[S.soil][1], ox=part("farming1Plow","ox",-180,20,{kind:"ox",w:140,d:74,h:84}), pl=part("farming1Plow","pl",-10,20,{w:126,d:68,h:76,dp:.45}), bar=part("bar","ar",200,0,{w:76,d:66,h:14+area/12,m:area>=FIELD?"acc":"sun",grow:1});
         return {B:[ox,pl,bar],L:[under(ox,"소 한 마리"),above(pl,SOILS[S.soil][0],{tone:"mute"}),above(bar,num(area)+"㎡",{tone:"sun"})],W:[link(ox,pl,{gap:2})],V:[[200,0,190]]};
       }},
      {n:"갈이 깊이",k:"직접 해보기",h:"얼마나 깊게 갈아야 할까요?",
       b:`<p>갈이 깊이는 이불 두께와 같아요. 너무 얕아도 깊어도 탈이 나요. 슬라이더로 깊이를 바꿔 보세요.</p>`,
       c:S=>ctl(range("갈이 깊이","depth",S.depth,5,25,1,S.depth+"cm","얕게 5cm","깊게 25cm"))+`<p>${S.depth<10?"<b>너무 얕아요.</b> 벼 뿌리가 뻗을 흙이 좁고 잡초 뿌리도 남아요.":S.depth>18?"<b>너무 깊어요.</b> 소가 지치고 영양 적은 속흙이 올라와요.":"<b>알맞아요.</b> 뿌리가 잘 뻗고 공기와 거름이 고루 섞여요."}</p>`,
       r:`논은 보통 12~18cm쯤 갈아요. 손잡이를 누르거나 들며 조절해요.`,
       scene:S=>{
         const dp=(S.depth-5)/20, ok=S.depth>=10&&S.depth<=18;
         const pl=part("farming1Plow","pl",-150,10,{w:140,d:70,h:86,dp,ang:.35+dp*.3,hi:"share"}), fd=part("farming1Plot","fd",100,0,{w:200,d:150,h:62,mode:"plow",dp,furrows:5,roots:1,dry:S.depth<10});
         return {B:[pl,fd],L:[above(pl,`보습 ${S.depth}cm`,{tone:ok?"ok":"bad"}),under(fd,ok?"알맞은 흙층":S.depth<10?"얕은 갈이":"속흙이 올라옴",{tone:ok?"ok":"bad"})],W:[link(pl,fd)]};
       }},
      {n:"겨릿소",k:"직접 해보기",h:"땅이 단단하면 소 둘이 끌어요",
       b:`<p>단단한 산땅은 소 한 마리가 버거워요. 소 둘이 한 멍에를 메고 끄는 것을 <b>겨릿소</b>라고 해요.</p>`,
       c:S=>{
         const a=OX_RATE[S.hard][S.oxen-1];
         return ctl(picks("땅 종류","hard",["무른 들땅","단단한 산땅"],S.hard)+pickN("소 수","oxen",[1,2],S.oxen,"마리"))+`<p>하루 약 <b>${num(a)}㎡</b>를 갈아요. ${S.hard&&S.oxen===1?"땅이 단단해 소 한 마리가 지쳐요. 두 마리로 늘려 보세요.":S.hard?"둘이 힘을 나눠 단단한 산땅도 거뜬히 갈아요.":S.oxen===2?"넓게 갈지만 좁은 논 끝에서 돌기 번거로워요.":"무른 들땅은 호릿소(1마리)로도 가볍고 돌기 쉬워요."}</p>`;
       },
       scene:S=>{
         const tired=S.hard===1&&S.oxen===1, ox=part("farming1Plow","ox",-140,0,{kind:"ox",w:150,d:S.oxen===2?116:74,h:88,pair:S.oxen===2,tired});
         const pl=part("farming1Plow","pl",30,0,{w:130,d:68,h:76,dp:.5}), fd=part("farming1Plot","fd",210,0,{w:140,d:120,h:48,mode:"plow",dp:tired?.25:.6,dry:S.hard===1});
         return {B:[ox,pl,fd],L:[above(ox,S.oxen===2?"겨릿소 (2마리)":"호릿소 (1마리)",{tone:tired?"bad":"ok"}),under(fd,`${num(OX_RATE[S.hard][S.oxen-1])}㎡/일`,{tone:"sun"})],W:[link(ox,pl,{gap:2}),link(pl,fd,{gap:2})]};
       }},
      {n:"날 각도",k:"직접 해보기",h:"땅 결에 맞춰 보습 각도를 조절해요",
       b:`<p>모래땅은 흩어지기 쉽고 진흙땅은 끈적해요. 땅 결에 따라 보습을 세우는 각도를 다르게 맞춰야 잘 갈려요.</p>`,
       c:S=>{
         const [nm,lo,hi]=KINDS[S.kind], ok=S.ang>=lo&&S.ang<=hi;
         return ctl(picks("땅 결","kind",KINDS.map(x=>x[0]),S.kind)+GAP+range("보습 각도","ang",S.ang,10,35,1,S.ang+"°","눕히기 10°","세우기 35°"))+`<p>${S.ang<lo?`<b>날이 너무 누웠어요.</b> ${nm} 겉면만 스치고 깊게 파고들지 못해요.`:S.ang>hi?`<b>날이 너무 섰어요.</b> ${nm} 흙이 날에 잔뜩 걸려 소가 힘겨워해요.`:`<b>딱 맞아요!</b> ${nm}에 알맞은 각도(${lo}~${hi}°)라 흙이 부드럽게 뒤집혀요.`}</p>`;
       },
       scene:S=>{
         const [,lo,hi]=KINDS[S.kind], ok=S.ang>=lo&&S.ang<=hi, a=(S.ang-10)/25, dp=S.ang<lo?.15:S.ang>hi?.85:.52;
         const pl=part("farming1Plow","pl",-130,0,{w:160,d:78,h:96,ang:a,dp,hi:"share",soil:1}), fd=part("farming1Plot","fd",120,0,{w:170,d:130,h:52,mode:"plow",dp,furrows:5,dry:S.kind===0});
         return {B:[pl,fd],L:[above(pl,`보습 ${S.ang}°`,{tone:ok?"ok":"bad"}),under(fd,ok?"부드럽게 뒤집힘":S.ang<lo?"겉돌아요":"흙이 걸려요",{tone:ok?"ok":"bad"})],W:[link(pl,fd)]};
       }},
      {n:"써레질",k:"개념",h:"쟁기 다음엔 써레로 평평하게 골라요",
       b:`<p>쟁기로 갈고 나면 큰 흙덩이가 울퉁불퉁 남아요. 그대로 물을 대면 높은 곳은 마르고 낮은 곳만 잠겨요.</p><p>그래서 논에 물을 댄 뒤 소에 <b>써레</b>를 달아 끌며 흙덩이를 부수고 바닥을 평평하게 고르는 <b>써레질</b>을 해요.</p>`,
       r:`써레질이 끝나야 비로소 모를 반듯하게 심을 준비가 돼요. 모내기는 2장에서 자세히 배워요.`,
       scene:()=>{
         const a=part("farming1Plot","p1",-230,0,{w:145,d:115,h:44,mode:"plow",dp:.6,clods:1}), b=part("farming1Plow","hr",0,0,{kind:"harrow",w:126,d:86,h:84}), c=part("farming1Plot","p2",230,0,{w:145,d:115,h:44,water:.55});
         return {B:[a,b,c],L:[under(a,"1. 쟁기질 직후"),above(b,"2. 써레질",{tone:"sun"}),under(c,"3. 평평한 논")],W:[{...link(a,b),flow:go2(1.8,"sun",1)},{...link(b,c),flow:go2(1.8,"acc",1)}]};
       }}
    ]};
})();

const PADDY=(()=>{
  const ST=[
    ["물 부족",0,"dry","바닥이 갈라지고 어린 벼가 시들어요. 잡초도 빨리 올라와요."],
    ["알맞음",.45,"ok","벼가 숨 쉬고 뿌리를 내리기 좋아요. 잡초 싹도 물속에서 막아 줘요."],
    ["물 넘침",1.06,"flood","물이 논두렁을 넘고, 어린 벼 잎까지 잠겨 숨쉬기가 힘들어져요."]
  ];
  return {id:"paddy",title:"논과 물 대기",sub:"논두렁으로 물을 가두고 알맞은 깊이로 맞추는 원리를 살펴봐요.",legend:EX,key:"논두렁 물 높이 물 양 물꼬 밭 논 보리울",
    init:()=>({step:0,wl:5,st:1,area:600,dep:5,lv:[0,0,0],gIn:1,gOut:0}),
    enter:S=>{ if(S.step===4) S.lv=[0,0,0]; },
    acts:{
      pour:S=>{ const i=S.lv.findIndex(v=>v<100); if(i<0) return false; S.lv[i]=Math.min(100,S.lv[i]+25); if(S.lv[2]>=100) return false; },
      drain:S=>{ S.lv=[0,0,0]; }
    },
    goals:[["논두렁이 물을 가두는 원리",0],["알맞은 논물 높이 맞추기",1],["논 한 칸에 드는 물 양 계산",3],["위에서 아래로 물 흘리기",4],["물꼬 조절과 논·밭의 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["보리울 논","1칸 (600㎡)",0],["논두렁 역할","물 가두기",1]];
      if(s===1) return [["물 높이",S.wl+"cm",1],["벼 상태",S.wl<=1?"마름":S.wl>=12?"잠김":"건강함",1]];
      if(s===2) return [["고른 상태",ST[S.st][0],1]];
      if(s===3){ const L=S.area*S.dep*10; return [["필요한 물",num(L)+"L",1],["20L 물동이",num(L/20)+"번",0]]; }
      if(s===4) return [["채워진 논",`${S.lv.filter(v=>v>=100).length} / 3칸`,1]];
      if(s===5) return [["윗물꼬",S.gIn?"열림":"닫힘",0],["아랫물꼬",S.gOut?"열림":"닫힘",1]];
      return [["논","물을 가둠",0],["밭","물을 뺌",1]];
    },
    steps:[
      {n:"논두렁",k:"개념",h:"논은 물을 담아 두는 큰 쟁반이에요",
       b:`<p>벼는 물이 얕게 고인 땅에서 잘 자라요. 평평한 바닥 둘레에 흙을 다져 쌓은 둑이 <b>논두렁</b>이에요.</p><p>논두렁은 물이 새지 않게 막아 주고, 농부가 논 사이를 오가는 좁은 길도 돼요.</p>`,
       r:`식물이 뿌리로 물을 빨아올리는 원리는 ‘식물과 생태계’ 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const fd=part("farming1Plot","pd",0,0,{w:220,d:165,h:50,water:.5,rice:1}), p=part("person","fm",-150,-50,{m:"sun"});
         return {B:[fd,p],L:[above(fd,"물 고인 논 바닥",{tone:"ok"}),under(fd,"둘레를 감싼 논두렁"),above(p,"농부",{tone:"mute"})]};
       }},
      {n:"물 높이",k:"직접 해보기",h:"논물은 몇 cm가 알맞을까요?",
       b:`<p>논물 높이는 벼 키에 맞춰 조금씩 바꿔요. 슬라이더로 물 높이를 바꾸며 벼와 논두렁이 어떻게 달라지는지 보세요.</p>`,
       c:S=>ctl(range("논물 높이","wl",S.wl,0,15,1,S.wl+"cm","마름 0cm","넘침 15cm"))+`<p>${S.wl<=1?"<b>물이 모자라요.</b> 논바닥이 말라 갈라지고 벼가 시들기 시작해요.":S.wl<=7?"<b>알맞은 높이예요.</b> 어린 벼 잎이 물 위로 나오고 땅 온도도 일정하게 지켜 줘요.":S.wl<=11?"<b>물이 꽤 깊어요.</b> 작은 모는 잎이 잠겨 자라기 느려져요.":"<b>너무 깊어요.</b> 물이 논두렁을 넘기 직전이고 벼가 숨쉬기 힘들어요."}</p>`,
       scene:S=>{
         const st=S.wl<=1?"dry":S.wl>=12?"flood":"ok", fd=part("farming1Plot","pd",-60,0,{w:210,d:155,h:52,water:S.wl/13.5,rice:1,cropSt:st,dry:S.wl===0});
         const b=part("bar","lv",180,0,{w:64,d:64,h:8+S.wl*10,m:st==="ok"?"acc":"bad",grow:1});
         return {B:[fd,b],L:[under(fd,"보리울 마을 논"),above(b,S.wl+"cm",{tone:st==="ok"?"ok":"bad"})],V:[[180,0,170]]};
       }},
      {n:"많고 적음",k:"직접 해보기",h:"물이 없거나 넘치면 어떨까요?",
       b:`<p>논물은 너무 적어도, 너무 많아도 탈이 나요. 세 상태를 골라 흙과 벼의 모습을 비교해 보세요.</p>`,
       c:S=>ctl(picks("논물 상태","st",ST.map(x=>x[0]),S.st))+`<p>${ST[S.st][3]}</p>`,
       r:`장마에 물이 오래 넘치면 벼가 쓰러지고, 가뭄에 마르면 이삭이 안 여물어요.`,
       scene:S=>{
         const [nm,w,cs]=ST[S.st], fd=part("farming1Plot","pd",0,0,{w:230,d:168,h:54,water:w,rice:1,cropSt:cs,dry:S.st===0});
         return {B:[fd],L:[above(fd,nm,{tone:S.st===1?"ok":"bad"}),under(fd,S.st===0?"갈라진 바닥":S.st===1?"건강한 논":"논두렁 넘침",{tone:S.st===1?"ok":"bad"})]};
       }},
      {n:"드는 물 양",k:"직접 해보기",h:"논 한 칸에 물이 얼마나 들까요?",
       b:`<p>1㎡에 물 1cm를 채우면 10L예요. 논 넓이와 깊이를 정해 필요한 물 양을 계산해 보세요.</p>`,
       c:S=>{
         const L=S.area*S.dep*10, bkt=Math.round(L/20);
         return ctl(range("논 넓이","area",S.area,300,900,100,num(S.area)+"㎡","300㎡","900㎡")+range("채울 물 깊이","dep",S.dep,2,10,1,S.dep+"cm","2cm","10cm"))+`<p>${num(S.area)}㎡ × ${S.dep}cm = <b>${num(L)}L</b>(20L 물동이 <b>${num(bkt)}번</b>)예요. 스며드는 양까지 치면 실제로는 더 필요해요.</p>`;
       },
       scene:S=>{
         const L=S.area*S.dep*10, sc=Math.sqrt(S.area/600), fd=part("farming1Plot","pd",-90,0,{w:Math.round(170*sc),d:Math.round(130*sc),h:48,water:S.dep/10,rice:1});
         const tk=part("bucket","wt",180,0,{w:90,d:90,h:110,n:Math.max(1,Math.min(10,Math.round(L/9000))),max:10});
         return {B:[fd,tk],L:[under(fd,`${num(S.area)}㎡ · ${S.dep}cm`),above(tk,num(L)+"L",{tone:"sun"}),under(tk,`20L 동이 ${num(L/20)}번`)],W:[{...link(tk,fd,{back:1}),flow:go2(1.8,"acc",2)}]};
       }},
      {n:"차례로 대림",k:"직접 해보기",h:"높은 논에서 낮은 논으로 흘려보내요",
       b:`<p>물길마다 펌프가 없던 옛날에는 논 높이를 계단처럼 조금씩 낮췄어요. 위 논이 차면 물이 자연스레 아래 논으로 흘러요.</p>`,
       c:S=>ctl(playBtn("pour","물 흘려보내기",450)+act("drain","물 비우기",1))+`<p>${S.lv[2]>=100?"세 칸이 모두 찼어요. 중력만으로 넓은 들판에 물을 나눴어요.":S.lv[0]>0?"위 논부터 물이 차올라 다음 논으로 넘어가고 있어요.":"재생을 눌러 물이 차례로 내려가는 모습을 보세요."}</p>`,
       scene:S=>{
         const ps=[0,1,2].map(i=>part("farming1Plot","lv"+i,-200+i*200,0,{z:(2-i)*24,w:145,d:118,h:42,water:S.lv[i]/130,rice:1,gateOut:i<2&&S.lv[i]>=100?"open":"closed"}));
         return {B:ps,L:[above(ps[0],`위 논 ${S.lv[0]}%`,{tone:S.lv[0]>=100?"ok":"mute"}),above(ps[1],`가운데 ${S.lv[1]}%`,{tone:S.lv[1]>=100?"ok":"mute"}),above(ps[2],`아래 논 ${S.lv[2]}%`,{tone:S.lv[2]>=100?"ok":"mute"})],W:[{...link(ps[0],ps[1],{z:44}),flow:S.lv[0]>=100?go2(1.3,"acc",2):null},{...link(ps[1],ps[2],{z:20}),flow:S.lv[1]>=100?go2(1.3,"acc",2):null}],V:[[0,0,120]]};
       }},
      {n:"물꼬 다루기",k:"직접 해보기",h:"물꼬를 열고 닫아 맞춰요",
       b:`<p>논두렁의 물구멍을 <b>물꼬</b>라고 해요. 윗물꼬와 아랫물꼬를 열고 닫아 보세요.</p>`,
       c:S=>{
         const msg=!S.gIn&&!S.gOut?"<b>물이 고여 있어요.</b> 평소 논물을 지킬 때 두 쪽을 다 막아요.":S.gIn&&!S.gOut?"<b>물이 차올라요.</b> 논이 말랐을 때 윗물꼬만 열어 물을 대요.":!S.gIn&&S.gOut?"<b>물이 빠져나가요.</b> 큰비가 오거나 가을걷이 전에 논을 말려요.":"<b>물이 지나가요.</b> 여름에 새 물로 갈아 줄 때 둘 다 열어요.";
         return ctl(picks("윗물꼬 (들어옴)","gIn",["닫힘","열림"],S.gIn)+picks("아랫물꼬 (나감)","gOut",["닫힘","열림"],S.gOut))+`<p>${msg}</p>`;
       },
       r:`큰비 오는 밤 논두렁을 살피는 일을 ‘물꼬 보기’라고 했어요.`,
       scene:S=>{
         const wl=S.gIn&&!S.gOut?.88:!S.gIn&&S.gOut?.18:.55;
         const fd=part("farming1Plot","pd",0,0,{w:210,d:155,h:52,water:wl,rice:1,gateIn:S.gIn?"open":"closed",gateOut:S.gOut?"open":"closed"});
         const wIn={p:[[-220,0,34],[-112,0,34]],tone:S.gIn?"acc":"mute",flow:S.gIn?go2(1.4,"acc",2):null};
         const wOut={p:[[112,0,26],[220,0,26]],tone:S.gOut?"acc":"mute",flow:S.gOut?go2(1.4,"acc",2):null};
         return {B:[fd],L:[{id:"in",x:-175,y:0,z:34,dy:-26,text:S.gIn?"윗물꼬 열림":"윗물꼬 닫힘",tone:S.gIn?"ok":"mute"},{id:"out",x:175,y:0,z:26,dy:30,text:S.gOut?"아랫물꼬 열림":"아랫물꼬 닫힘",tone:S.gOut?"sun":"mute"}],W:[wIn,wOut]};
       }},
      {n:"밭과 논",k:"개념",h:"물을 가두는 논, 물을 빼는 밭",
       b:`<table class="calc"><tr><th></th><th>논</th><th>밭</th></tr><tr><td><b>물 관리</b></td><td>논두렁으로 가둬요</td><td>고랑으로 잘 빼요</td></tr><tr><td><b>바닥</b></td><td>평평하게 골라요</td><td>이랑을 높게 만들어요</td></tr><tr><td><b>대표 작물</b></td><td>벼</td><td>보리·콩·채소</td></tr></table><p>같은 땅이라도 작물에 따라 물을 다루는 모양이 정반대예요.</p>`,
       scene:()=>{
         const a=part("farming1Plot","pd",-145,0,{w:175,d:135,h:46,water:.55,rice:1}), b=part("farming1Plot","fl",145,0,{w:175,d:135,h:46,mode:"field"});
         return {B:[a,b],L:[above(a,"논 (물 가두기)",{tone:"ok"}),under(a,"평평한 바닥"),above(b,"밭 (물 빼기)",{tone:"sun"}),under(b,"높은 이랑과 고랑")]};
       }}
    ]};
})();

const IRRIGATE=(()=>{
  const PADDY_TON=30; // 논 한 칸(600㎡ × 5cm = 30톤) 예시
  const weirTon=h=>Math.round(400*h); // 개울 폭 10m × 길이 80m × 평균깊이(h/2)
  const damTon=h=>Math.round(h*h*200); // 골짜기 저수지 예시
  const GATES=["저수지 본수문","마을 갈래 수문","보리울 논 물꼬"];
  const RULES=[
    ["윗마을 먼저",8,2,"윗마을 8칸은 넉넉하지만 아랫마을은 2칸뿐이라 물 다툼이 벌어져요."],
    ["날짜 번갈아",5,5,"홀수 날은 윗마을, 짝수 날은 아랫마을처럼 때를 정해 다툼을 줄여요."],
    ["넓이 비율로",5,5,"논 넓이에 맞춰 수문 여는 시간을 나눠 두 마을이 고루 버텨요."]
  ];
  const RAINS=[["가뭄",40],["보통 비",120],["큰비",260]];
  const GOUT=[["닫기",0],["반 열기",110],["활짝 열기",240]];
  const simLevel=(r,g)=>150+RAINS[r][1]-GOUT[g][1];
  return {id:"irrigate",title:"보와 저수지",sub:"비가 안 와도 물을 쓸 수 있게, 흐르는 물을 가두고 나눠요.",legend:EX,key:"천수답 보 저수지 둑 수문 벽골제 가뭄 홍수 보리울",
    init:()=>({step:0,wh:10,dh:3,ord:[],msg:"",rule:1,rain:1,gate:1}),
    enter:S=>{ if(S.step===3){ S.ord=[]; S.msg=""; } },
    acts:{
      g0:S=>{ if(!S.ord.includes(0)){ S.ord.push(0); S.msg="1단계 완료! 저수지 본수문이 열려 큰 물길로 물이 나왔어요."; } },
      g1:S=>{ if(!S.ord.includes(0)) S.msg="아직 저수지 본수문이 닫혀 있어요. 본수문부터 열어요!"; else if(!S.ord.includes(1)){ S.ord.push(1); S.msg="2단계 완료! 마을 갈래 수문으로 물이 들어왔어요."; } },
      g2:S=>{ if(!S.ord.includes(1)) S.msg="아직 마을 물길에 물이 안 왔어요. 위쪽 수문부터 차례로 열어요!"; else if(!S.ord.includes(2)){ S.ord.push(2); S.msg="모두 열렸어요! 보리울 논까지 물이 시원하게 들어와요."; } },
      gReset:S=>{ S.ord=[]; S.msg=""; }
    },
    goals:[["하늘비만 믿는 천수답의 걱정",0],["개울을 막는 보의 원리",1],["저수지와 둑의 역할",2],["수문 여는 순서와 물 약속",3],["옛 저수지와 가뭄·홍수 대비",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["천수답","비에만 의지",1]];
      if(s===1){ const h=S.wh/10, t=weirTon(h); return [["보 높이",h.toFixed(1)+"m",0],["모인 물",num(t)+"톤",1],["댈 수 있는 논",Math.floor(t/PADDY_TON)+"칸",0]]; }
      if(s===2){ const t=damTon(S.dh); return [["둑 높이",S.dh+"m",0],["저장 물 양",num(t)+"톤",1],["댈 수 있는 논",Math.floor(t/PADDY_TON)+"칸",0]]; }
      if(s===3) return [["연 수문",`${S.ord.length} / 3곳`,1]];
      if(s===4) return [["윗마을",RULES[S.rule][1]+"칸",0],["아랫마을",RULES[S.rule][2]+"칸",1]];
      if(s===5) return [["대표 옛 저수지","벽골제·의림지",0]];
      const lv=simLevel(S.rain,S.gate); return [["저수지 수위",`${Math.max(0,lv)} / 260톤`,1],["상태",lv>260?"홍수 위험":lv<80?"물 부족":"안전",1]];
    },
    steps:[
      {n:"천수답",k:"개념",h:"비가 안 오면 논이 바싹 말라요",
       b:`<p>하늘에서 내리는 비만 믿고 짓는 논을 <b>천수답</b>이라고 해요. 모내기 철에 비가 안 오면 논바닥이 거북등처럼 갈라져요.</p><p>반대로 개울이나 저수지에서 물을 끌어올 수 있으면 가뭄에도 농사를 지킬 수 있어요.</p>`,
       scene:()=>{
         const a=part("farming1Plot","dry",-145,0,{w:170,d:132,h:46,water:0,rice:1,cropSt:"dry",dry:1}), b=part("farming1Plot","wet",145,0,{w:170,d:132,h:46,water:.6,rice:1,cropSt:"ok"});
         return {B:[a,b],L:[above(a,"천수답 (비 없을 때)",{tone:"bad"}),under(a,"갈라진 바닥"),above(b,"물길 있는 논",{tone:"ok"}),under(b,"물 걱정 적음")]};
       }},
      {n:"개울의 보",k:"직접 해보기",h:"개울을 막아 수위를 올려요",
       b:`<p>개울을 돌과 나무로 가로막는 낮은 둑이 <b>보</b>예요. 보 높이를 바꾸며 모이는 물 양을 보세요.</p>`,
       c:S=>{
         const h=S.wh/10, t=weirTon(h), cnt=Math.floor(t/PADDY_TON);
         return ctl(range("보 높이","wh",S.wh,5,20,1,h.toFixed(1)+"m","낮음 0.5m","높음 2.0m"))+`<p>모이는 물은 약 <b>${num(t)}톤</b>(논 <b>${cnt}칸</b> 분)이에요. ${S.wh>=16?"높을수록 많이 모이지만 둑에 걸리는 물 힘도 커져요.":"높아진 수위 덕에 옆 물길로 쉽게 보내요."}</p>`;
       },
       r:`개울 폭 10m, 길이 80m, 평균 깊이(높이÷2)로 어림한 예시예요.`,
       scene:S=>{
         const k=(S.wh-5)/15, wr=part("farming1Water","wr",-120,0,{kind:"weir",w:175,d:110,h:118,wallH:.35+k*.55,lvl:.35+k*.55,gate:.25});
         const fd=part("farming1Plot","fd",165,0,{w:160,d:124,h:44,water:.25+k*.55,rice:1});
         return {B:[wr,fd],L:[above(wr,`보 ${(S.wh/10).toFixed(1)}m · ${num(weirTon(S.wh/10))}톤`,{tone:"sun"}),under(fd,`논 ${Math.floor(weirTon(S.wh/10)/PADDY_TON)}칸 분`)],W:[{...link(wr,fd),flow:go2(1.6,"acc",2)}]};
       }},
      {n:"저수지 둑",k:"직접 해보기",h:"골짜기를 막아 물을 모아요",
       b:`<p>가뭄엔 개울도 말라요. 골짜기 입구에 큰 둑을 쌓아 빗물을 모으는 곳이 <b>저수지</b>예요.</p>`,
       c:S=>{
         const t=damTon(S.dh), cnt=Math.floor(t/PADDY_TON);
         return ctl(range("저수지 둑 높이","dh",S.dh,2,5,1,S.dh+"m","2m","5m"))+`<p>저장량은 약 <b>${num(t)}톤</b>(논 ${cnt}칸 분)이에요. ${S.dh>=4?"깊어질수록 바닥 수압이 세져 <b>둑 아랫부분을 두껍게</b> 쌓아요.":"둑이 높아질수록 모이는 물이 빠르게 늘어요."}</p>`;
       },
       r:`깊은 곳일수록 수압이 세서 저수지 둑은 아래가 넓은 사다리꼴이에요.`,
       scene:S=>{
         const k=(S.dh-2)/3, dm=part("farming1Water","dm",-110,0,{kind:"weir",w:190,d:120,h:132,wallH:.4+k*.5,lvl:.4+k*.5,thick:.65+k*.5,gate:0});
         const b=part("bar","st",175,0,{w:74,d:66,h:24+damTon(S.dh)/32,m:"acc",grow:1});
         return {B:[dm,b],L:[under(dm,`둑 높이 ${S.dh}m`),above(b,num(damTon(S.dh))+"톤",{tone:"sun"})],V:[[175,0,210]]};
       }},
      {n:"수문 순서",k:"직접 해보기",h:"수문을 차례로 열어 물을 보내요",
       b:`<p>저수지 물이 보리울 논까지 가려면 수문을 순서대로 열어야 해요. 어느 수문부터 열어야 할까요?</p>`,
       c:S=>ctl(`<div class="lb">수문 열기 순서</div><div class="picks">${GATES.map((t,i)=>`<button type="button" data-act="g${i}" aria-pressed="${S.ord.includes(i)}">${t}${S.ord.includes(i)?" ✓":""}</button>`).join("")}<button type="button" data-act="gReset">다시 닫기</button></div>`)+`<p>${S.msg||"물길 위쪽부터 차례로 단추를 눌러 수문을 열어 보세요."}</p>`,
       scene:S=>{
         const o0=S.ord.includes(0), o1=S.ord.includes(1), o2=S.ord.includes(2);
         const a=part("farming1Water","w0",-220,0,{kind:"weir",w:130,d:92,h:96,wallH:.7,lvl:.75,gate:o0?.8:0});
         const b=part("farming1Water","w1",0,0,{kind:"weir",w:116,d:86,h:82,wallH:.55,lvl:o0?.6:0,gate:o1?.8:0});
         const c=part("farming1Plot","w2",220,0,{w:145,d:114,h:44,water:o2?.65:0,rice:1,gateIn:o2?"open":"closed"});
         return {B:[a,b,c],L:[above(a,"본수문",{tone:o0?"ok":"mute"}),above(b,"갈래 수문",{tone:o1?"ok":"mute"}),above(c,"논 물꼬",{tone:o2?"ok":"mute"})],W:[{...link(a,b),flow:o0?go2(1.4,"acc",2):null},{...link(b,c),flow:o1?go2(1.4,"acc",2):null}]};
       }},
      {n:"물 약속",k:"직접 해보기",h:"마을끼리 물을 어떻게 나눌까요?",
       b:`<p>저수지에 논 10칸 분만 남았어요. 윗마을(8칸)과 아랫마을(8칸)이 나눌 약속을 골라 보세요.</p>`,
       c:S=>ctl(picks("나누는 약속","rule",RULES.map(x=>x[0]),S.rule))+`<p>${RULES[S.rule][3]}</p>`,
       r:`옛 마을에는 물을 나누고 둑을 함께 고치는 ‘수리계’ 모임이 있었어요.`,
       scene:S=>{
         const [,u,d]=RULES[S.rule], dm=part("farming1Water","dm",-210,0,{kind:"weir",w:140,d:96,h:104,wallH:.7,lvl:.55,gate:.65});
         const up=part("farming1Plot","up",130,-95,{w:155,d:110,h:42,water:u/10,rice:1,cropSt:u<4?"dry":"ok"});
         const dn=part("farming1Plot","dn",130,95,{w:155,d:110,h:42,water:d/10,rice:1,cropSt:d<4?"dry":"ok",dry:d<4});
         return {B:[dm,up,dn],L:[under(dm,"남은 물 10칸 분"),above(up,`윗마을 ${u}칸`,{tone:u>=5?"ok":"sun"}),under(dn,`아랫마을 ${d}칸`,{tone:d>=5?"ok":"bad"})],W:[{...link(dm,up,{at:-60}),flow:go2(1.5,"acc",2)},{...link(dm,dn,{at:-60}),flow:go2(d<4?4:1.5,d<4?"bad":"acc",d<4?1:2)}]};
       }},
      {n:"옛 저수지",k:"개념",h:"오래전부터 큰 저수지를 쌓았어요",
       b:`<p>우리나라에는 삼국 시대 무렵부터 쌓은 큰 저수지들이 전해져요. 전북 <b>김제 벽골제</b>, 충북 <b>제천 의림지</b>, 경남 <b>밀양 수산제</b>가 널리 알려져 있어요.</p><p>긴 흙둑 중간중간에 돌 수문을 두어 넓은 들판 곳곳으로 물을 보냈어요.</p>`,
       r:`제천 의림지처럼 지금도 물을 가두어 주변 논에 대는 저수지도 남아 있어요.`,
       scene:()=>{
         const d1=part("farming1Water","d1",-150,-50,{kind:"weir",w:155,d:100,h:112,wallH:.75,lvl:.8,thick:1,gate:.55});
         const d2=part("farming1Water","d2",-150,80,{kind:"weir",w:155,d:100,h:112,wallH:.75,lvl:.8,thick:1,gate:.55});
         const p1=part("farming1Plot","p1",145,-65,{w:155,d:112,h:42,water:.6,rice:1}), p2=part("farming1Plot","p2",145,85,{w:155,d:112,h:42,water:.6,rice:1});
         return {B:[d1,d2,p1,p2],L:[above(d1,"긴 둑과 여러 수문",{tone:"sun"}),under(p2,"넓은 들판 논")],W:[{...link(d1,p1),flow:go2(1.6,"acc",2)},{...link(d2,p2),flow:go2(1.6,"acc",2)}]};
       }},
      {n:"가뭄과 홍수",k:"직접 해보기",h:"날씨에 맞춰 수문을 조절해요",
       b:`<p>저수지 최대 260톤 중 지금 150톤이 있어요. 날씨에 맞춰 수문을 얼마나 열지 정해 보세요.</p>`,
       c:S=>{
         const lv=simLevel(S.rain,S.gate), ov=lv>260, lo=lv<80;
         return ctl(picks("오늘 날씨","rain",RAINS.map(x=>x[0]),S.rain)+picks("수문 조절","gate",GOUT.map(x=>x[0]),S.gate))+`<p>계산 수위는 <b>${Math.max(0,lv)}톤</b>이에요. ${ov?"<b>둑 넘침 위험!</b> 큰비엔 수문을 활짝 열어 빼야 해요.":lo?"<b>저수지 바닥!</b> 가뭄엔 수문을 닫아 물을 아껴요.":"<b>안전해요!</b> 둑도 지키고 논에 댈 물도 남았어요."}</p>`;
       },
       scene:S=>{
         const lv=simLevel(S.rain,S.gate), ov=lv>260, lo=lv<80;
         const dm=part("farming1Water","dm",-120,0,{kind:"weir",w:180,d:115,h:122,wallH:.72,lvl:Math.max(.08,Math.min(1.06,lv/250)),gate:S.gate*.45});
         const fd=part("farming1Plot","fd",165,0,{w:160,d:126,h:44,water:ov?1.05:lo?.12:.55,rice:1,cropSt:ov?"flood":lo?"dry":"ok",dry:lo});
         return {B:[dm,fd],L:[above(dm,ov?"둑 넘침 위험!":lo?"수위 부족":"수위 안정",{tone:ov||lo?"bad":"ok"}),under(fd,ov?"논 침수":lo?"가뭄 걱정":"안전한 논",{tone:ov||lo?"bad":"ok"})],W:[{...link(dm,fd),flow:S.gate?go2(S.gate===2?1:2,ov?"bad":"acc",S.gate):null}]};
       }}
    ]};
})();

const WATERWHEEL=(()=>{
  const TOOLS=[
    ["맞두레(두레박)","bucket","2명","약 0.8m","6,000L","두 사람이 줄을 마주 당겨 물을 퍼 올려요. 도구가 간단해요."],
    ["용두레","scoop","1명","약 0.6m","10,000L","삼각대에 통을 매달아 흔들어 올려요. 혼자서도 팔 힘이 덜 들어요."],
    ["무자위(수차)","wheel","1~2명","약 1.2m","14,000L","발로 바퀴를 밟아 쉬지 않고 물을 올려요. 높은 논에도 좋아요."]
  ];
  const PADDY_L=30000; // 보리울 논 한 칸 30,000L 예시
  const fmtMin=m=>m>=60?`${Math.floor(m/60)}시간 ${m%60?m%60+"분":""}`.trim():m+"분";
  return {id:"waterwheel",title:"용두레와 수차",sub:"낮은 물길의 물을 높은 논으로 퍼 올리는 옛 도구들의 힘이에요.",legend:EX,key:"용두레 두레박 맞두레 무자위 수차 답차 물레방아 보리울",
    init:()=>({step:0,cap:12,spm:14,tool:1,spin:0,hgt:8,units:1,rate:200}),
    enter:S=>{ if(S.step===3) S.spin=0; },
    acts:{
      stepWheel:S=>{ S.spin++; if(S.spin>=16) return false; },
      resetWheel:S=>{ S.spin=0; }
    },
    goals:[["낮은 물을 높은 논으로 올리기",0],["용두레 퍼 올리는 양 계산",1],["도구별 특징 비교",2],["발로 밟는 무자위와 올릴 높이",3],["물레방아와 차이·채우는 시간",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["물길보다 논이","더 높아요",1]];
      if(s===1){ const pm=S.cap*S.spm; return [["1분 퍼 올림",num(pm)+"L",0],["1시간 총량",num(pm*60)+"L",1]]; }
      if(s===2) return [["도구",TOOLS[S.tool][0],0],["시간당 예시",TOOLS[S.tool][4],1]];
      if(s===3) return [["밟은 횟수",S.spin+"번",0],["퍼 올린 물",num(S.spin*40)+"L",1]];
      if(s===4){ const H=S.hgt/10, lpm=Math.round(160/H); return [["높이 차",H.toFixed(1)+"m",0],["분당 올리는 양",num(lpm)+"L",1]]; }
      if(s===5) return [["무자위","사람 → 물 올림",0],["물레방아","물 → 방아 찧음",1]];
      const m=Math.round(PADDY_L/(S.units*S.rate)); return [["분당 총량",num(S.units*S.rate)+"L",0],["채우는 시간",fmtMin(m),1]];
    },
    steps:[
      {n:"낮은 물길",k:"개념",h:"물이 스스로 올라오지 못할 때",
       b:`<p>물은 늘 높은 곳에서 낮은 곳으로만 흘러요. 그런데 개울보다 논이 높게 자리 잡은 곳도 많아요.</p><p>이때는 사람이 직접 낮은 곳의 물을 떠서 높은 논으로 <b>퍼 올리는 도구</b>가 필요해요.</p>`,
       scene:()=>{
         const lo=part("farming1Plot","lo",-175,0,{w:145,d:112,h:34,water:.85,bund:10}), hi=part("farming1Plot","hi",175,0,{z:36,w:160,d:124,h:44,water:.12,rice:1,cropSt:"dry",dry:1});
         return {B:[lo,hi],L:[under(lo,"낮은 물길"),above(hi,"높은 논 (물 부족)",{tone:"bad"}),{id:"up",x:0,y:20,z:0,dy:42,text:"위로 올려야 해요",tone:"sun"}],W:[{...link(lo,hi,{z:26}),tone:"sun",arrow:1}]};
       }},
      {n:"용두레 계산",k:"직접 해보기",h:"용두레로 얼마나 퍼 올릴까요?",
       b:`<p>삼각대에 통을 매단 <b>용두레</b>는 줄이 무게를 받쳐 팔 힘이 덜 들어요. 양과 빠르기를 바꿔 계산해 보세요.</p>`,
       c:S=>{
         const pm=S.cap*S.spm, ph=pm*60;
         return ctl(range("한 번 뜨는 양","cap",S.cap,8,16,2,S.cap+"L","8L","16L")+range("1분당 횟수","spm",S.spm,10,20,2,S.spm+"회","천천히","빠르게"))+`<p>1분 <b>${num(pm)}L</b>, 1시간 <b>${num(ph)}L</b>예요. 보리울 논(30,000L)을 채우면 약 <b>${num1(PADDY_L/ph)}시간</b> 걸려요.</p>`;
       },
       scene:S=>{
         const sc=part("farming1Water","sc",-105,0,{kind:"scoop",w:170,d:114,h:122,fill:(S.cap-6)/11,swing:S.spm>=16?.8:.25});
         const b=part("bar","vl",165,0,{w:74,d:66,h:16+(S.cap*S.spm*60)/120,m:"acc",grow:1});
         return {B:[sc,b],L:[under(sc,"용두레"),above(b,`시간당 ${num(S.cap*S.spm*60)}L`,{tone:"sun"})],V:[[165,0,190]]};
       }},
      {n:"도구 비교",k:"직접 해보기",h:"맞두레·용두레·무자위를 견줘 봐요",
       b:`<p>논의 높이와 일할 사람 수에 따라 알맞은 도구가 달랐어요. 세 도구를 골라 특징을 비교해 보세요.</p>`,
       c:S=>{
         const [nm,,who,hg,vol,desc]=TOOLS[S.tool];
         return ctl(picks("물 퍼 올리는 도구","tool",TOOLS.map(x=>x[0]),S.tool))+`<p><b>${nm}</b>: 사람 ${who}, 높이 ${hg}, 시간당 예시 <b>${vol}</b>. ${desc}</p>`;
       },
       scene:S=>{
         const [nm,kd]=TOOLS[S.tool], w=part("farming1Water","tl",-40,0,{kind:kd,w:180,d:116,h:126,on:1,fill:.75,swing:.65,spin:1.2});
         const ps=seq(S.tool===0?2:1,i=>part("person","p"+i,170,(i-.3)*64,{m:i?"sun":"acc"}));
         return {B:[w,...ps],L:[above(w,nm,{tone:"sun"}),under(w,`시간당 ${TOOLS[S.tool][4]}`)]};
       }},
      {n:"발로 밟기",k:"직접 해보기",h:"무자위는 발로 밟아 올려요",
       b:`<p>팔보다 힘센 다리로 바퀴 날개를 밟아 돌리는 수차가 <b>무자위(답차)</b>예요. 눌러서 돌려 보세요.</p>`,
       c:S=>ctl(playBtn("stepWheel","발로 밟기",300)+act("resetWheel","처음부터",1))+`<p>${S.spin===0?"발로 밟으면 날개가 물을 위쪽 홈통으로 계속 밀어 올려요.":`<b>${S.spin}번</b> 밟아 약 <b>${num(S.spin*40)}L</b>를 올렸어요.`}</p>`,
       r:`앞쪽 막대를 손으로 짚고 서서 균형을 잡으며 발로 밟았어요.`,
       scene:S=>{
         const wh=part("farming1Water","wh",-115,0,{kind:"wheel",w:160,d:106,h:118,spin:S.spin,on:S.spin>0});
         const fd=part("farming1Plot","fd",160,0,{z:24,w:155,d:120,h:44,water:Math.min(.9,S.spin/16),rice:1});
         return {B:[wh,fd],L:[under(wh,"무자위(답차)"),above(fd,`${num(S.spin*40)}L 고임`,{tone:S.spin>=12?"ok":"sun"})],W:[{...link(wh,fd,{z:42}),flow:S.spin>0?go2(1.2,"acc",2):null}]};
       }},
      {n:"올릴 높이",k:"직접 해보기",h:"논이 높을수록 힘이 더 들어요",
       b:`<p>물을 높이 들어 올릴수록 같은 시간 동안 올릴 수 있는 물 양이 줄어들어요. 높이 차를 바꿔 확인해 보세요.</p>`,
       c:S=>{
         const H=S.hgt/10, lpm=Math.round(160/H), two=H>1.4;
         return ctl(range("물길과 논 높이 차","hgt",S.hgt,4,20,2,H.toFixed(1)+"m","낮음 0.4m","높음 2.0m"))+`<p>같은 사람 힘으로 분당 약 <b>${num(lpm)}L</b>를 올려요. ${two?"<b>너무 높아요!</b> 수차 한 대로는 버거워서 중간에 물웅덩이를 두고 <b>2단으로 나눠</b> 올려요.":"수차 한 대로도 물길에서 논까지 충분히 끌어 올릴 수 있어요."}</p>`;
       },
       scene:S=>{
         const H=S.hgt/10, two=H>1.4, dz=Math.round(H*28);
         const w1=part("farming1Water","w1",-175,0,{kind:"wheel",w:140,d:96,h:106,on:1,spin:1});
         const B=[w1], L=[under(w1,"1단 무자위")], W=[];
         const hi=part("farming1Plot","hi",185,0,{z:dz,w:148,d:114,h:42,water:.55,rice:1});
         if(two){
           const w2=part("farming1Water","w2",5,0,{z:Math.round(dz/2),kind:"wheel",w:136,d:92,h:100,on:1,spin:2});
           B.push(w2,hi); L.push(above(w2,"2단 무자위",{tone:"sun"}),above(hi,`높이 ${H.toFixed(1)}m`,{tone:"bad"}));
           W.push({...link(w1,w2,{z:34}),flow:go2(1.5,"acc",1)},{...link(w2,hi,{z:34+Math.round(dz/2)}),flow:go2(1.5,"acc",1)});
         } else {
           B.push(hi); L.push(above(hi,`높이 ${H.toFixed(1)}m · ${Math.round(160/H)}L/분`,{tone:"ok"}));
           W.push({...link(w1,hi,{z:34}),flow:go2(1.5,"acc",2)});
         }
         return {B,L,W,V:[[185,0,140]]};
       }},
      {n:"물레방아",k:"개념",h:"무자위와 물레방아는 정반대예요",
       b:`<p>둘 다 둥근 나무 바퀴를 쓰지만 힘의 방향이 정반대예요. <b>무자위</b>는 사람이 바퀴를 돌려 낮은 물을 위로 올려요.</p><p>반대로 <b>물레방아</b>는 위에서 떨어지는 물이 바퀴를 돌려 곡식을 찧어요.</p>`,
       r:`물레방아가 떨어지는 물의 힘으로 바퀴를 돌리는 원리는 ‘옛날 기술’ 앱에서 더 자세히 볼 수 있어요.`,
       scene:()=>{
         const a=part("farming1Water","mw",-155,0,{kind:"wheel",w:155,d:102,h:116,on:1,spin:1}), b=part("farming1Water","ml",155,0,{kind:"wheel",w:155,d:102,h:116,mill:1,spin:2});
         return {B:[a,b],L:[above(a,"무자위: 사람 → 물 올림",{tone:"sun"}),above(b,"물레방아: 물 → 방아",{tone:"ok"})]};
       }},
      {n:"채우는 시간",k:"직접 해보기",h:"논 한 칸, 몇 시간 걸릴까요?",
       b:`<p>보리울 논 한 칸(30,000L)을 무자위로 채워요. 대수와 분당 물 양을 바꿔 시간을 계산해 보세요.</p>`,
       c:S=>{
         const tot=S.units*S.rate, mins=Math.round(PADDY_L/tot);
         return ctl(pickN("무자위 대수","units",[1,2,3],S.units,"대")+range("한 대 분당 물 양","rate",S.rate,150,300,50,S.rate+"L/분","150L","300L"))+`<p>분당 <b>${num(tot)}L</b>씩 올라와 <b>${fmtMin(mins)}</b>(${mins}분) 걸려요. ${S.units>1?"여럿이 밟으면 시간이 확 줄어요.":"한 대로는 오랜 품이 들어요."}</p>`;
       },
       scene:S=>{
         const mins=Math.round(PADDY_L/(S.units*S.rate));
         const ws=seq(S.units,i=>part("farming1Water","w"+i,-185,(i-(S.units-1)/2)*115,{kind:"wheel",w:122,d:86,h:96,on:1,spin:i+1}));
         const fd=part("farming1Plot","fd",155,-45,{w:155,d:120,h:44,water:.75,rice:1}), ck=part("clock","ck",155,110,{w:74,d:74,h:84,t:Math.min(.98,mins/240)});
         return {B:[...ws,fd,ck],L:[above(fd,`논 30,000L`),under(ck,fmtMin(mins),{tone:"sun"})],W:ws.map(w=>({...link(w,fd,{at:-20}),flow:go2(1.4,"acc",1)}))};
       }}
    ]};
})();

const TERRACE=(()=>{
  const WALLS=[
    ["흙만 쌓기",0,0,1,"흙은 비에 젖으면 물러져 금세 무너지기 쉬워요."],
    ["돌 곧게 쌓기",1,0,0,"흙보다 튼튼하지만 위쪽 흙과 물 무게가 앞쪽으로 밀어내요."],
    ["돌 기울여 쌓기",1,1,0,"안쪽으로 살짝 눕혀 쌓고 돌 틈으로 빗물이 빠지게 하면 오래 버텨요."]
  ];
  const COVS=[
    ["민둥 비탈",100,"빗물이 곧장 내리달려 기름진 겉흙이 그대로 쓸려 내려가요."],
    ["계단만 있음",35,"계단마다 물 속도가 줄어 흙 쓸림이 크게 줄어들어요."],
    ["계단 + 풀·배수로",10,"논두렁 풀뿌리가 흙을 붙잡고, 배수로가 남는 빗물을 안전하게 빼 줘요."]
  ];
  const BWS=[.5,1,1.5];
  const netArea=(cnt,bwi)=>Math.max(0,Math.round(30*(20-cnt*BWS[bwi])));
  return {id:"terrace",title:"산비탈 다랑이논",sub:"가파른 산비탈을 계단처럼 깎아 물과 흙을 붙잡는 지혜예요.",legend:EX,key:"다랑이논 계단식 논 돌 축대 흙 쓸림 배수로 보리울",
    init:()=>({step:0,tiers:3,wall:2,wet:[0,0,0,0],msg:"",cnt:4,bwi:1,cov:2}),
    enter:S=>{ if(S.step===3){ S.wet=[0,0,0,0]; S.msg=""; } },
    acts:{
      t0:S=>{ S.wet[0]=1; S.msg="맨 위 1단에 샘물이 찼어요. 이제 2단 물꼬를 열어 보세요."; },
      t1:S=>{ if(!S.wet[0]) S.msg="아직 1단에 물이 없어요. 맨 위 1단부터 열어 보세요!"; else { S.wet[1]=1; S.msg="1단에서 2단으로 물이 내려왔어요!"; } },
      t2:S=>{ if(!S.wet[1]) S.msg="아직 2단에 물이 없어요. 위에서 아래로 차례로 열어요!"; else { S.wet[2]=1; S.msg="2단에서 3단으로 물이 이어졌어요!"; } },
      t3:S=>{ if(!S.wet[2]) S.msg="아직 3단에 물이 없어요. 3단부터 물을 채워요!"; else { S.wet[3]=1; S.msg="맨 아래 4단까지 모든 다랑이논에 물이 찼어요!"; } },
      tReset:S=>{ S.wet=[0,0,0,0]; S.msg=""; }
    },
    goals:[["산비탈에서 물과 흙이 흐르는 문제",0],["계단 높이와 너비 정하기",1],["튼튼한 돌 축대 쌓기",2],["위에서 아래로 물 흘리기",3],["다랑이논 넓이 계산과 흙 쓸림 막기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["산비탈 문제","흙과 물이 흘러내림",1]];
      if(s===1) return [["한 단 높이",(6/S.tiers).toFixed(1)+"m",1],["한 단 너비",(20/S.tiers).toFixed(1)+"m",0]];
      if(s===2) return [["축대 방식",WALLS[S.wall][0],1]];
      if(s===3) return [["물 찬 단",`${S.wet.filter(Boolean).length} / 4단`,1]];
      if(s===4){ const a=netArea(S.cnt,S.bwi); return [["실제 논 넓이",`${num(a)}㎡ (약 ${num(a/3.3)}평)`,1],["논 비율",Math.round(a/600*100)+"%",0]]; }
      if(s===5) return [["흙 쓸림 예시",COVS[S.cov][1]+" (기준 100)",1]];
      return [["공통 지혜","산을 계단처럼 깎기",0]];
    },
    steps:[
      {n:"비탈의 고민",k:"개념",h:"산비탈에서는 흙과 물이 흘러내려요",
       b:`<p>산이 많은 마을에는 넓은 평지가 없어요. 비탈진 땅에 그냥 물을 대면 흙과 물이 한꺼번에 아래로 쓸려 내려가요.</p><p>그래서 비탈을 계단처럼 깎아 평평한 논을 층층이 만든 것이 <b>다랑이논</b>이에요.</p>`,
       scene:()=>{
         const sl=part("farming1Plot","sl",-155,0,{w:165,d:125,h:84,mode:"slope",erode:.85});
         const ts=[0,1,2].map(i=>part("farming1Plot","tr"+i,85+i*88,0,{z:(2-i)*24,w:84,d:112,h:34,stone:1,water:.55,rice:1}));
         return {B:[sl,...ts],L:[above(sl,"그냥 비탈 (흘러내림)",{tone:"bad"}),above(ts[0],"다랑이논 (물 붙잡음)",{tone:"ok"})]};
       }},
      {n:"계단 크기",k:"직접 해보기",h:"계단을 몇 단으로 나눌까요?",
       b:`<p>높이 6m, 수평 깊이 20m인 산비탈이에요. 단 수에 따라 계단 높이와 논 너비가 어떻게 바뀌는지 슬라이더로 보세요.</p>`,
       c:S=>{
         const hi=(6/S.tiers).toFixed(1), wd=(20/S.tiers).toFixed(1);
         return ctl(range("계단 단 수","tiers",S.tiers,2,5,1,S.tiers+"단","적게 2단","많게 5단"))+`<p>한 단 높이 <b>${hi}m</b>, 논 너비 <b>${wd}m</b>예요. ${S.tiers===2?"논은 넓지만 축대가 3m나 높아 무너지기 쉬워요.":S.tiers===5?"축대가 낮아 튼튼하지만 논이 좁아 소가 돌기 어려워요.":"축대 높이와 논 너비의 균형이 알맞아요."}</p>`;
       },
       scene:S=>{
         const n=S.tiers, tw=Math.round(330/n), th=Math.round(96/n);
         const ts=seq(n,i=>part("farming1Plot","st"+i,-165+tw/2+i*tw,0,{z:(n-1-i)*th,w:tw-2,d:132,h:th+20,stone:1,water:.55,rice:1}));
         return {B:ts,L:[above(ts[0],`1단 · 너비 ${(20/n).toFixed(1)}m`,{tone:"sun"}),under(ts[n-1],`축대 ${(6/n).toFixed(1)}m`)],V:[[0,0,150]]};
       }},
      {n:"돌 축대",k:"직접 해보기",h:"무너지지 않게 돌 축대를 쌓아요",
       b:`<p>계단 앞면은 젖은 흙과 물 무게를 버텨야 해요. 오래 버티는 축대 방식을 골라 보세요.</p>`,
       c:S=>ctl(picks("축대 쌓는 법","wall",WALLS.map(x=>x[0]),S.wall))+`<p>${WALLS[S.wall][4]}</p>`,
       r:`산비탈에서 나온 돌을 골라 쌓아 땅도 고르고 축대도 얻었어요.`,
       scene:S=>{
         const [nm,st,ln,cr]=WALLS[S.wall];
         const a=part("farming1Plot","w0",-95,0,{z:42,w:170,d:132,h:52,stone:st,lean:ln,crack:cr,water:.55,rice:1});
         const b=part("farming1Plot","w1",95,0,{z:0,w:170,d:132,h:52,stone:st,lean:ln,crack:cr,water:.55,rice:1});
         return {B:[a,b],L:[above(a,nm,{tone:S.wall===2?"ok":S.wall===0?"bad":"sun"}),under(b,S.wall===2?"빗물이 돌 틈으로 빠져요":S.wall===0?"무너질 위험!":"앞으로 밀리는 힘")]};
       }},
      {n:"물 흘리기",k:"직접 해보기",h:"위 논에서 아래 논으로 차례로 흘려요",
       b:`<p>산 위쪽 샘물에서 내려오는 물을 1단부터 4단까지 차례로 흘려보내요. 알맞은 순서로 물꼬를 열어 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다랑이논 물꼬 열기</div><div class="picks">${[0,1,2,3].map(i=>`<button type="button" data-act="t${i}" aria-pressed="${Boolean(S.wet[i])}">${i+1}단${S.wet[i]?" ✓":""}</button>`).join("")}<button type="button" data-act="tReset">비우기</button></div>`)+`<p>${S.msg||"맨 위 1단부터 아래로 차례로 물꼬를 열어 보세요."}</p>`,
       scene:S=>{
         const ts=seq(4,i=>part("farming1Plot","wt"+i,-180+i*120,0,{z:(3-i)*24,w:116,d:118,h:38,stone:1,water:S.wet[i]?.65:0,rice:1,gateOut:i<3&&S.wet[i+1]?"open":"closed"}));
         const W=seq(3,i=>({...link(ts[i],ts[i+1],{z:(3-i)*24+16}),flow:S.wet[i+1]?go2(1.2,"acc",1):null}));
         return {B:ts,L:[above(ts[0],S.wet[0]?"1단 참":"1단(샘물)",{tone:S.wet[0]?"ok":"sun"}),above(ts[3],S.wet[3]?"4단 참":"4단",{tone:S.wet[3]?"ok":"mute"})],W,V:[[0,0,150]]};
       }},
      {n:"몇 평일까",k:"직접 해보기",h:"실제 논은 몇 평이 나올까요?",
       b:`<p>전체 600㎡(30m × 20m) 비탈에서 축대와 논두렁 자리를 빼고 실제 논 넓이를 계산해요.</p>`,
       c:S=>{
         const a=netArea(S.cnt,S.bwi), py=Math.round(a/3.3), lost=600-a;
         return ctl(range("계단 수","cnt",S.cnt,2,6,1,S.cnt+"단","2단","6단")+picks("축대·논두렁 폭","bwi",["0.5m","1.0m","1.5m"],S.bwi))+`<p>실제 논은 <b>${num(a)}㎡</b>(약 <b>${num(py)}평</b>, 1평≈3.3㎡)예요. 둑이 <b>${num(lost)}㎡</b>를 차지해요.</p>`;
       },
       scene:S=>{
         const a=netArea(S.cnt,S.bwi), n=S.cnt, tw=Math.round(250/n), th=Math.round(76/n);
         const ts=seq(n,i=>part("farming1Plot","ar"+i,-210+tw/2+i*tw,0,{z:(n-1-i)*th,w:tw-2,d:118,h:th+16,stone:1,water:.55,rice:1}));
         const b=part("bar","py",200,0,{w:72,d:66,h:12+a/4,m:"acc",grow:1});
         return {B:[...ts,b],L:[under(ts[n-1],`${n}단 · 둑 ${BWS[S.bwi].toFixed(1)}m`),above(b,`약 ${num(a/3.3)}평`,{tone:"sun"})],V:[[200,0,175]]};
       }},
      {n:"흙 쓸림 막기",k:"직접 해보기",h:"큰비가 와도 흙을 붙잡는 방법",
       b:`<p>가파른 비탈에서는 한 번 큰비가 오면 기름진 흙이 다 떠내려갈 수 있어요. 세 가지 경우의 흙 쓸림을 비교해 보세요.</p>`,
       c:S=>ctl(picks("비탈 상태","cov",COVS.map(x=>x[0]),S.cov))+`<p>흙 쓸림 정도(민둥 비탈=100 기준 예시): <b>${COVS[S.cov][1]}</b>. ${COVS[S.cov][2]}</p>`,
       scene:S=>{
         const v=COVS[S.cov][1], B=[], L=[];
         if(S.cov===0){
           const sl=part("farming1Plot","cv",-80,0,{w:190,d:135,h:86,mode:"slope",erode:1}); B.push(sl); L.push(under(sl,"민둥 비탈"));
         } else {
           const ts=seq(3,i=>part("farming1Plot","cv"+i,-170+i*92,0,{z:(2-i)*24,w:88,d:120,h:36,stone:1,water:.65,muddy:S.cov===1,rice:S.cov===2}));
           B.push(...ts); L.push(under(ts[2],S.cov===2?"풀·배수로로 안전":"계단만 있음"));
         }
         const br=part("bar","er",195,0,{w:72,d:64,h:12+v*1.4,m:v>50?"bad":v>20?"sun":"green",grow:1});
         B.push(br); L.push(above(br,`흙 쓸림 ${v}`,{tone:v>50?"bad":v>20?"sun":"ok"}));
         return {B,L,V:[[195,0,170]]};
       }},
      {n:"세계의 논밭",k:"개념",h:"산이 많은 곳마다 태어난 같은 지혜",
       b:`<p>우리나라 남해 가천 다랭이마을뿐 아니라 필리핀, 중국 남부, 남미 안데스 산맥에도 계단식 논밭이 넓게 펼쳐져 있어요.</p><p>서로 멀리 떨어져 있어도 비탈에서 물과 흙을 지키려는 생각은 똑같았어요.</p>`,
       r:`안데스 산맥의 계단밭에서는 벼 대신 감자와 옥수수를 키웠어요. 기후에 맞춰 작물만 달랐어요.`,
       scene:()=>{
         const gl=part("globe","gl",-165,0,{w:104,d:104,h:132});
         const ts=seq(3,i=>part("farming1Plot","wd"+i,50+i*88,0,{z:(2-i)*22,w:84,d:114,h:34,stone:1,water:.6,rice:1}));
         return {B:[gl,...ts],L:[under(gl,"세계 여러 산지"),above(ts[0],"계단식 논밭",{tone:"ok"})],W:[{...link(gl,ts[0]),flow:go2(2,"sun",1)}]};
       }}
    ]};
})();
