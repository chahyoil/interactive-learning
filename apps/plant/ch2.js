"use strict";
/* ═════════ 2장: 뿌리와 물 ═════════ */
{
  const S_TOP={grass:["#79b86b","#5b994f","#457a3c"],bare:["#c9a679","#ad885a","#8f6c42"],humus:["#6d5642","#523f2f","#3d2d20"],wet:["#6d8fa8","#4f718a","#3b576d"],acid:["#c99c63","#ad8048","#8d6535"],alk:["#d9d2bf","#beb59f","#a39a84"]};
  const S_BODY={sand:["#dfbe8a","#c4a06c","#a58352"],mid:["#a98158","#8c6642","#6f4e2f"],clay:["#a36b52","#87523c","#6b3d2b"],dark:["#6e543e","#543e2c","#3e2c1e"],rock:["#9da4ad","#808892","#656d77"]};
  const L_COL={ok:["#7ec472","#4e9947","#367330"],rich:["#5eb857","#368a32","#236320"],n:["#e3d26b","#c9b342","#9e8a28"],p:["#6d8c68","#5e5c78","#46405c"],k:["#7ec472","#5b9652","#9c6838"],wilt:["#a4ad76","#828a56","#636b3e"]};

  function soilGrain(w,d,h,sand,clay,compact,wet){
    const r=rng(42), nSand=Math.round(sand*.42), nClay=Math.round(clay*.55), gap=Math.max(.18,1-compact*.72);
    let s="";
    // 모래 굵은 알갱이
    for(let i=0;i<nSand;i++){
      const gx=8+r()*(w-16), gz=8+r()*(h-18), rad=2.8+r()*2.2, [a,b]=P(gx,d,gz);
      s+=`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${rad.toFixed(1)}" style="fill:#e8cb99"/>`;
    }
    // 진흙 고운 층
    for(let i=0;i<nClay;i++){
      const gx=6+r()*(w-20), gz=6+r()*(h-16);
      s+=onF(gx,gz,10+r()*12,2.8,d,"rgba(110,56,38,.55)");
    }
    // 공기와 물 빈틈
    const nPore=Math.round(14*gap);
    for(let i=0;i<nPore;i++){
      const gx=12+r()*(w-24), gz=12+r()*(h-22), [a,b]=P(gx,d,gz);
      s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(2.2+gap*2.2).toFixed(1)}" style="fill:${i<nPore*wet?"#5cb4e8":"rgba(255,255,255,.55)"}"/>`;
    }
    return s;
  }

  /* 새 부품 1: 흙 단면 블록 */
  ART.plant2Soil=(w,d,h,o)=>{
    const top=S_TOP[o.surf||"grass"]||S_TOP.grass, sd=o.sand??40, cl=o.clay??20, comp=o.compact||0, wet=o.wet||0;
    const body=o.layers?S_BODY.mid:sd>=65?S_BODY.sand:cl>=40?S_BODY.clay:o.surf==="humus"?S_BODY.dark:S_BODY.mid;
    let s=cube(0,0,0,w,d,h,body);
    if(o.layers){
      const hs=[[0,h*.22,S_BODY.rock],[h*.22,h*.3,S_BODY.clay],[h*.52,h*.32,S_BODY.dark],[h*.84,h*.16,top]];
      hs.forEach(([z0,hh,m],i)=>{
        const hi=o.hl===i;
        s+=onF(0,z0,w,hh,d,hi?"var(--sun)":m[1],hi?'class="k"':NOL)+onR(0,z0,d,hh,w,hi?"var(--sun-d)":m[2],hi?'class="k"':NOL);
      });
      // 모재층 돌덩이
      const r=rng(7);
      for(let i=0;i<7;i++){ const [a,b]=P(16+i*(w-32)/6,d,6+r()*(h*.14)); s+=`<ellipse class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="9" ry="5" style="fill:#b9c0c8"/>`; }
    }else{
      s+=onT(0,0,w,d,h,top[0],NOL)+onF(0,h-10,w,10,d,top[1],NOL)+onR(0,h-10,d,10,w,top[2],NOL);
      s+=soilGrain(w,d,h-10,sd,cl,comp,wet);
    }
    if(comp>0.35){
      s+=onF(2,h-26,w-4,16,d,"rgba(45,32,20,.45)")+onR(2,h-26,d-4,16,w,"rgba(35,24,15,.45)");
      if(wet>0.5) s+=onT(w*.12,d*.18,w*.76,d*.64,h,"rgba(82,168,230,.62)");
    }
    if(o.roots){
      for(let i=0;i<5;i++){
        const rx=w*(.15+i*.17);
        s+=line([[rx,d,h-8],[rx-8,d,h*.62],[rx+6,d,h*.34]],"#ecd8b3",2.4,'class="i"');
        s+=line([[rx-8,d,h*.62],[rx-20,d,h*.48]],"#ecd8b3",1.5,'class="i"');
      }
    }
    if(o.worms){
      s+=line([[w*.18,d,h*.75],[w*.28,d,h*.5],[w*.42,d,h*.36],[w*.38,d,h*.2]],"#3a2719",5,'class="i"');
      s+=line([[w*.24,d,h*.56],[w*.34,d,h*.44],[w*.42,d,h*.36]],"#e88d9c",3.2,'class="i"');
      s+=line([[w*.72,d,h*.8],[w*.64,d,h*.55],[w*.78,d,h*.32]],"#3a2719",4.2,'class="i"');
      const r=rng(19);
      for(let i=0;i<10;i++){ const [a,b]=P(14+r()*(w-28),d,18+r()*(h-36)); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2.2" style="fill:#b9f095"/>`; }
    }
    if(o.myco){
      for(let i=0;i<6;i++){
        const sx=w*(.14+i*.14), sz=h*(.72-(i%2)*.14);
        s+=line([[sx,d,sz],[sx-16,d,sz-24],[sx+14,d,sz-44]],"#f7e4a8",1.7,'class="i"');
        s+=line([[sx-16,d,sz-24],[sx-30,d,sz-36]],"#fff2c7",1.2,'class="i"');
      }
    }
    if(o.erode){
      for(let i=0;i<4;i++) s+=cube(w+4+i*10,d*.3+i*8,4+i*6,12,10,9,S_BODY.mid);
      s+=line([[w*.5,d*.5,h+2],[w+14,d*.5,h*.6]],"#5cb4e8",2.6,'class="i"');
    }
    if(o.surf==="grass"&&!o.layers){
      for(let i=0;i<5;i++){ const gx=w*(.15+i*.17), gy=d*(.3+(i%2)*.36); s+=line([[gx,gy,h],[gx-4,gy,h+14]],"#4e9947",2.4,'class="i"')+line([[gx,gy,h],[gx+5,gy,h+12]],"#69b85e",2.2,'class="i"'); }
    }
    return s;
  };
  SIZE.plant2Soil=[220,120,130];

  /* 새 부품 2: 잎·줄기·뿌리 단면 식물 */
  ART.plant2Root=(w,d,h,o)=>{
    const k=o.kind||"tap", lc=L_COL[o.leafCol||"ok"]||L_COL.ok, sc=o.size??1, hy=o.hyphae||0, hr=o.hairs||0;
    const z0=h*.5, cx=w/2, cy=d/2, Y=d;
    let s="";
    // 아래쪽: 흙 또는 수경재배 물통
    if(k==="hydro"){
      s+=cube(w*.08,d*.1,0,w*.84,d*.8,z0,["#c5e8f8","#7cc4ea","#5aa4cc"]);
      s+=onT(w*.12,d*.14,w*.76,d*.72,z0,"rgba(255,255,255,.35)");
      if(o.air){ for(let i=0;i<6;i++){ const [a,b]=P(w*(.24+i*.1),d*.9,10+(i*17)%Math.round(z0-18)); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.2" style="fill:#fff;opacity:.85"/>`; } }
    }else if(o.soil!==0){
      s+=cube(0,0,0,w,d,z0,S_BODY.mid)+onT(0,0,w,d,z0,"#84a862",NOL)+onF(0,z0-7,w,7,d,"#6a8c4b",NOL);
    }
    // 곰팡이 균사망
    if(hy>0){
      const n=Math.max(2,Math.round(hy*7));
      for(let i=0;i<n;i++){
        const a=(i/(n-1||1)-.5)*2, tx=cx+a*w*(.28+hy*.2), tz=z0*(.18+(i%3)*.22);
        s+=line([[cx+a*12,Y,z0*.68],[cx+a*w*.26,Y,z0*.42],[tx,Y,tz]],"#f7e29c",1.5,'class="i"');
        s+=line([[cx+a*w*.26,Y,z0*.42],[tx-a*10,Y,tz+14]],"#fff4cc",1.1,'class="i"');
      }
    }
    // 뿌리 그리기
    const rootC="#f0dcb4", rootD="#cfa972";
    if(k==="fib"||k==="hydro"){
      for(let i=-3;i<=3;i++){
        const ex=cx+i*w*.11, ez=z0*(.16+Math.abs(i)*.06)+(1-sc)*20;
        s+=line([[cx,Y,z0],[cx+i*w*.06,Y,z0*.62],[ex,Y,ez]],rootC,i?2.2:2.8,'class="i"');
        if(hr>0) for(let j=0;j<Math.round(hr*3);j++){ const hz=z0*(.32+j*.18); s+=line([[cx+i*w*.06,Y,hz],[cx+i*w*.06+8,Y,hz-4]],"#fff",1.1,'class="i"'); }
      }
    }else if(k==="orchid"){
      s+=line([[cx,Y,z0],[cx-14,Y,z0*.58]],"#e8e4c8",3.2,'class="i"')+line([[cx,Y,z0],[cx+16,Y,z0*.62]],"#e8e4c8",3,'class="i"');
    }else{
      const bot=k==="cut"?z0*.46:z0*.1+(1-sc)*18;
      s+=line([[cx,Y,z0],[cx,Y,bot]],rootD,6.5,'class="i"')+line([[cx,Y,z0],[cx,Y,bot]],rootC,3.6,'class="i"');
      const sides=k==="cut"?[[-1,.78],[1,.74],[-1,.56],[1,.54]]:[[-1,.74],[1,.66],[-1,.46],[1,.38]];
      sides.forEach(([dir,f])=>{
        const rz=z0*f, len=k==="cut"?w*.34:w*.24;
        s+=line([[cx,Y,rz],[cx+dir*len*.55,Y,rz-8],[cx+dir*len,Y,rz-18]],rootC,2.4,'class="i"');
        if(hr>0){
          const hn=Math.max(1,Math.round(hr*4));
          for(let j=0;j<hn;j++){ const hx=cx+dir*len*(.35+j*.18), hz=rz-6-j*3; s+=line([[hx,Y,hz],[hx+dir*7,Y,hz-6]],"#fff",1.2,'class="i"')+line([[hx,Y,hz],[hx+dir*6,Y,hz+5]],"#fff",1.2,'class="i"'); }
        }
      });
      if(k==="cut") s+=line([[cx-10,Y,bot],[cx+10,Y,bot]],"var(--bad)",3,'class="i"');
    }
    if(o.sugar){
      for(let i=0;i<5;i++){ const [a,b]=P(cx+(i-2)*13,Y,z0*(.34+(i%2)*.18)); s+=`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.2" style="fill:var(--sun)"/>`; }
    }
    // 위쪽: 줄기와 잎
    const sh=Math.max(36,(h-z0-14)*sc), topZ=z0+sh;
    s+=cyl(cx,cy,z0,5.5,sh,o.girdle?["#9c734b","#7a5634","#593d23"]:["#76b365","#518a42","#39662d"]);
    if(o.girdle){
      s+=cyl(cx,cy,z0+sh*.32,4,14,["#ecd9b0","#d6bc8a","#b89b65"]);
      s+=cyl(cx,cy,z0+sh*.46,8.5,11,["#b88856","#966a3d","#734e2a"]);
    }
    const leaf=(sx,sz,dir,len,col)=>{
      const droop=o.leafCol==="wilt"?-10:12;
      const pts3=[[sx,cy,sz],[sx+dir*len*.45,cy,sz+droop+10],[sx+dir*len,cy,sz+droop],[sx+dir*len*.5,cy,sz+droop-10]];
      let q=pg(pts3,col[1]);
      if(o.leafCol==="k") q+=line([[sx+dir*len*.55,cy,sz+droop+9],[sx+dir*len,cy,sz+droop],[sx+dir*len*.55,cy,sz+droop-9]],"#965224",2.8,'class="i"');
      return q+line([[sx,cy,sz],[sx+dir*len*.85,cy,sz+droop]],col[0],1.4,'class="i"');
    };
    const l1=w*.38*sc, l2=w*.32*sc;
    const lowCol=o.leafCol==="n"?L_COL.n:lc, hiCol=o.leafCol==="n"?L_COL.ok:lc;
    s+=leaf(cx,z0+sh*.45,-1,l1,lowCol)+leaf(cx,z0+sh*.52,1,l1,lowCol);
    s+=leaf(cx,z0+sh*.82,-1,l2,hiCol)+leaf(cx,z0+sh*.86,1,l2,hiCol);
    if(o.fruit){
      for(const [fx,fz] of [[cx-18,z0+sh*.65],[cx+20,z0+sh*.7]]){ const [a,b]=P(fx,cy+6,fz); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="8" style="fill:#e05a3f"/><circle class="n" cx="${(a-2.5).toFixed(1)}" cy="${(b-2.5).toFixed(1)}" r="2.2" style="fill:#ffd5c7"/>`; }
    }
    if(o.waterOn){
      for(let i=0;i<3;i++){ const [a,b]=P(cx,cy+6,z0+10+i*sh*.26); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4" style="fill:#5cb4e8"/>`; }
    }
    return s;
  };
  SIZE.plant2Root=[150,96,200];

  /* 새 부품 3: 뿌리·물관·체관 단면 기둥 */
  ART.plant2Tube=(w,d,h,o)=>{
    const k=o.kind||"bundle", cx=w/2, cy=d/2, r=Math.min(w,d)*.42;
    let s="";
    if(k==="rootSec"){
      s+=cyl(cx,cy,0,r,h*.65,["#d9b784","#bd9560","#9c7644"]);
      s+=disc(cx,cy,h*.65,r*.78,o.hl==="cortex"?"var(--sun-l)":"#f3e5c8");
      s+=disc(cx,cy,h*.65,r*.45,o.hl==="strip"?"var(--bad-l)":"#e39c4b");
      s+=disc(cx,cy,h*.65,r*.34,"#f7f2e4",NOL);
      s+=disc(cx,cy,h*.65,r*.2,o.hl==="xylem"?"#3898db":"#5cb4e8");
      for(let i=0;i<4;i++){
        const z=h*(.18+i*.15);
        s+=line([[cx-r,cy,z],[cx-r-24,cy,z+4]],"#f7ebd2",3.2,'class="i"');
      }
      return s;
    }
    if(k==="xylem"){
      const rad=o.wide?r*.85:r*.46, mWall=["#b89365","#947047","#735331"];
      s+=cyl(cx,cy,0,rad,h,mWall);
      const fillC=o.freeze?"#bfe6fb":"#4fa8e0";
      s+=cyl(cx,cy,4,rad*.68,h-6,[o.freeze?"#e3f6ff":"#8ad0f7",fillC,"#3482b8"]);
      if(o.bubble){
        const [a,b]=P(cx,cy,h*.52);
        s+=`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(rad*.62).toFixed(1)}" ry="${(h*.16).toFixed(1)}" style="fill:#fff;opacity:.92"/>`;
        s+=word("공기","S",cx,cy,h*.52,12,"var(--bad)");
      }
      if(o.freeze){
        for(let i=0;i<5;i++){ const [a,b]=P(cx+(i%2?4:-4),cy,h*(.22+i*.14)); s+=`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${o.wide?5.5:2.8}" style="fill:#fff"/>`; }
      }
      return s;
    }
    if(k==="phloem"){
      const rad=r*.56;
      s+=cyl(cx-12,cy,0,rad,h,["#f5d28c","#dba956","#b58435"]);
      s+=cyl(cx+rad*.9,cy,0,rad*.42,h,["#b4dba8","#7eb56e","#5b8f4d"]);
      // 체판 가로 마디
      for(const f of [.32,.66]){
        s+=disc(cx-12,cy,h*f,rad*.92,"#e8be6b");
        for(let i=-1;i<=1;i++){ const [a,b]=P(cx-12+i*8,cy,h*f); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2" style="fill:#6b4914"/>`; }
      }
      const n=Math.max(2,Math.round((o.load??.7)*7));
      for(let i=0;i<n;i++){ const [a,b]=P(cx-12+(i%2?5:-5),cy+rad*.5,h*(.12+i*.11)); s+=`<circle class="k" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.6" style="fill:#fff3b0"/>`; }
      if(o.aphid){
        const [ax,ay]=P(cx-rad-26,cy,h*.56), [tx,ty]=P(cx-12,cy,h*.56);
        s+=`<line class="i" x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" style="stroke:#23211d;stroke-width:1.8"/>`;
        s+=`<ellipse cx="${(ax-6).toFixed(1)}" cy="${ay.toFixed(1)}" rx="12" ry="8" style="fill:#83c95b"/><circle cx="${(ax+4).toFixed(1)}" cy="${(ay-1).toFixed(1)}" r="4.5" style="fill:#6cb346"/>`;
        s+=`<circle class="k" cx="${(ax-22).toFixed(1)}" cy="${(ay+3).toFixed(1)}" r="4.2" style="fill:var(--sun)"/>`;
      }
      return s;
    }
    // bundle: 나무 줄기 관다발 단면
    const bark=["#8f6743","#704d2f","#52371f"], phl=["#f5cb78","#d9a145","#b07c27"], xyl=["#85c9f0","#4a9cd4","#3176a8"];
    s+=cyl(cx,cy,0,r,h,o.hl==="bark"?MAT.sun:bark);
    if(o.girdle){
      s+=cyl(cx,cy,h*.36,r*.72,h*.24,["#e8d5b0","#ccb385","#ab9162"]);
      s+=cyl(cx,cy,h*.6,r*1.12,h*.14,bark);
    }
    s+=disc(cx,cy,h,r*.84,o.hl==="phloem"?"var(--sun)":phl[0]);
    s+=disc(cx,cy,h,r*.64,"#7eb56e",NOL);
    s+=disc(cx,cy,h,r*.54,o.hl==="xylem"?"#3898db":xyl[0]);
    s+=disc(cx,cy,h,r*.2,"#d9c59c",NOL);
    return s;
  };
  SIZE.plant2Tube=[120,100,160];
}

/* ═════════ 1. 뿌리의 구조 ═════════ */
const ROOT=(()=>{
  // 뿌리 조각(반지름 0.5mm, 길이 10mm) 표면적과 뿌리털 표면적 계산
  const A0=2*Math.PI*0.5*10, AH=2*Math.PI*0.006*1.5;
  const hairArea=d=>A0+Math.round(A0*d)*AH;
  // 뿌리 전체 길이 어림 모형 (m)
  const PT=[["방울토마토",6,0.25],["밀 한 포기",18,0.35],["큰 참나무",45,1.8]];
  const lens=(k,b)=>{ const [,m,l]=PT[k], L0=m*l, L1=L0*b, L2=L1*b*.6; return [L0,L1,L2,L0+L1+L2]; };
  const erode=S=>Math.min(100,Math.round(S.storm*S.storm*[4,0.9,0.25][S.cov]));
  return {id:"root",title:"뿌리의 구조",sub:"땅속에서 물을 빨아들이고 식물 몸을 붙잡는 뿌리의 속을 살펴봐요.",legend:SIM,key:"곧은 뿌리 수염뿌리 뿌리털 표면적 뿌리골무 생장점 내피 카스파리대 침식",
    init:()=>({step:0,shape:0,rain:0,hd:200,cut:0,day:3,mat:0,pt:1,br:3,cov:1,storm:3}),
    acts:{},
    goals:[["곧은 뿌리와 수염뿌리",0],["뿌리털이 넓히는 표면적",1],["끝에서 자라는 뿌리",2],["내피가 거르는 물과 양분",4],["뿌리 길이와 흙 붙잡기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["뿌리 모양",S.shape?"수염뿌리":"곧은 뿌리",0],["땅 조건",S.rain?"표면 비":"깊은 물",1]];
      if(s===1) return [["뿌리털",num(Math.round(A0*S.hd))+"개",0],["표면적 배수",num1(hairArea(S.hd)/A0)+"배",1]];
      if(s===2) return [["원뿌리 길이",S.cut===1?"멈춤":`${10+S.day*4} mm`,1],["곁뿌리",S.cut===1&&S.day>=2?"많이 자람":"보통",0]];
      if(s===3) return [["물이 드는 곳","뿌리털",0],["최종 목적지","안쪽 물관",1]];
      if(s===4) return [["검사 문","내피 · 카스파리대",0],["통과 여부",S.mat?"막힘":"통과",1]];
      if(s===5){ const a=lens(S.pt,S.br); return [["식물",PT[S.pt][0],0],["어림 전체 길이",a[3]>=1000?(a[3]/1000).toFixed(1)+" km":num(a[3])+" m",1]]; }
      return [["흙 씻김 지수",erode(S)+" / 100",1],["비탈 보호",["약함","보통","튼튼"][S.cov],0]];
    },
    steps:[
      {n:"두 모양",k:"직접 해보기",h:"뿌리 모양은 크게 두 가지예요",legend:EX,
       b:`<p>민들레처럼 굵은 원뿌리가 깊이 내려가는 <b>곧은 뿌리</b>와, 벼처럼 가는 뿌리가 넓게 퍼지는 <b>수염뿌리</b>가 있어요.</p>`,
       c:S=>ctl(picks("뿌리 모양","shape",["곧은 뿌리","수염뿌리"],S.shape)+picks("물 위치","rain",["깊은 땅속 물","표면 가벼운 비"],S.rain))+`<p>${S.shape===S.rain?"<b>땅 조건과 잘 맞아요.</b> "+(S.shape?"수염뿌리는 겉흙의 비를 빠르게 빨아들여요.":"곧은 뿌리는 깊은 곳의 물까지 닿아요."):S.shape?"수염뿌리는 얕게 퍼져 아주 깊은 물에는 닿기 어려워요.":"곧은 뿌리는 깊지만 겉흙의 잠깐 내린 비는 놓치기 쉬워요."}</p>`,
       r:`쌍떡잎식물은 곧은 뿌리, 벼와 옥수수 같은 외떡잎식물은 수염뿌리가 많아요.`,
       scene:S=>{ const p=part("plant2Root","rt",-140,0,{kind:S.shape?"fib":"tap",leafCol:S.shape===S.rain?"rich":"ok",hairs:.6}), sl=part("plant2Soil","sl",150,0,{surf:S.rain?"wet":"bare",wet:S.rain?.9:.3,sand:50,clay:20}); return {B:[p,sl],L:[above(p,S.shape?"얕고 넓게":"깊게 뻗음",{tone:"sun"}),under(p,S.shape?"수염뿌리":"곧은 뿌리"),under(sl,S.rain?"겉흙에 물":"깊은 곳에 물")],W:[{...link(sl,p),flow:S.shape===S.rain?go2(1.4,"acc"):go2(3.5,"acc",1)}]}; }},
      {n:"뿌리털",k:"직접 해보기",h:"가느다란 털이 표면적을 확 넓혀요",
       b:`<p>뿌리 끝 조금 위쪽에는 솜털 같은 <b>뿌리털</b>이 빼곡해요. 흙 알갱이 틈으로 들어가 물과 닿는 넓이를 키워요.</p>`,
       c:S=>{ const r=hairArea(S.hd)/A0; return ctl(range("1 mm²당 뿌리털 수","hd",S.hd,0,500,50,S.hd+"개","없음","500개"))+`<p>지름 1 mm, 길이 1 cm 뿌리 조각에 뿌리털을 더하면 넓이가 <b>${num1(r)}배</b>가 돼요. ${S.hd===0?"맨 뿌리만 있으면 물을 닿는 면이 좁아요.":"가느다란 털이 많을수록 흡수 면적이 크게 늘어요."}</p>`; },
       r:`뿌리털은 표피 세포 하나가 길게 뻗어 나온 거예요. 며칠에서 몇 주 살고 새 뿌리털로 바뀌어요.`,
       scene:S=>{ const r=hairArea(S.hd)/A0, p=part("plant2Root","rt",-175,0,{hairs:S.hd/500,leafCol:S.hd>=150?"rich":"ok"}), b0=part("bar","a0",55,0,{h:14,m:"steel",grow:1}), b1=part("bar","a1",215,0,{h:Math.min(190,14+r*5.8),m:"sun",grow:1}); return {B:[p,b0,b1],L:[under(p,"뿌리털"),above(b0,"맨 뿌리 1배"),under(b1,`표면적 ${num1(r)}배`,{tone:"sun"})],V:[[215,0,200]]}; }},
      {n:"끝에서 자람",k:"직접 해보기",h:"뿌리는 끝부분에서 길어져요",legend:EX,
       b:`<p>뿌리 맨 끝에는 모자 같은 <b>뿌리골무</b>가 있고, 바로 뒤 <b>생장점</b>에서 세포가 늘어나 길어져요.</p>`,
       c:S=>ctl(picks("실험해 보기","cut",["그대로 두기","뿌리 끝 자르기","중간에 표시하기"],S.cut)+range("지나는 날","day",S.day,0,6,1,S.day+"일","처음","6일 뒤"))+`<p>${S.cut===0?`끝부분이 자라 뿌리가 아래로 <b>${S.day*4} mm</b> 더 뻗었어요.`:S.cut===1?`끝을 자르면 원뿌리는 멈추고 대신 <b>곁뿌리</b>가 옆으로 많이 돋아요.`:`중간 표시는 제자리에 있고, 표시 아래의 끝부분만 길어져요.`}</p>`,
       r:`묘목을 옮겨 심을 때 원뿌리 끝을 살짝 다듬으면 잔뿌리가 풍성해져 흙에 잘 붙기도 해요.`,
       scene:S=>{ const p=part("plant2Root","rt",-120,0,{kind:S.cut===1?"cut":"tap",size:.65+S.day*.055,hairs:.5}), t=part("bar","len",160,0,{h:S.cut===1?44:44+S.day*22,m:S.cut===1?"sun":"acc",grow:1}); return {B:[p,t],L:[above(p,S.cut===1?"곁뿌리 증가":S.cut===2?"끝만 길어짐":"아래로 자람",{tone:"sun"}),under(p,"뿌리 모습"),above(t,S.cut===1?"원뿌리 멈춤":`${10+S.day*4} mm`)],V:[[160,0,185]]}; }},
      {n:"물의 길",k:"개념",h:"흙 속 물이 뿌리 안으로 들어가요",legend:EX,
       b:`<p>뿌리털 안쪽은 흙보다 녹은 물질이 진해서 삼투로 물이 들어와요. 물은 바깥쪽 <b>피층</b> 세포들을 지나 가운데로 모여요.</p><p>세포벽 틈을 따라 빠르게 가기도 하고, 세포 안을 거쳐 천천히 가기도 해요.</p>`,
       r:`물의 삼투 원리는 다음 레슨 ‘물을 끌어 올리는 힘’ 1단계에서 직접 움직여 볼 수 있어요.`,
       scene:()=>{ const sl=part("plant2Soil","sl",-230,0,{surf:"wet",wet:.85,w:170,d:100,h:110}), tb=part("plant2Tube","rs",10,0,{kind:"rootSec",hl:"cortex",w:130,d:110,h:150}), xy=part("plant2Tube","xy",235,0,{kind:"xylem",wide:1,w:96,d:86,h:140}); return {B:[sl,tb,xy],L:[under(sl,"흙 속 물"),above(tb,"뿌리털 · 피층",{tone:"sun"}),under(xy,"가운데 물관")],W:[{...link(sl,tb),flow:go2(1.4,"acc")},{...link(tb,xy),flow:go2(1.4,"acc")}]}; }},
      {n:"안쪽 관문",k:"직접 해보기",h:"내피가 필요한 것만 골라 들여요",legend:EX,
       b:`<p>가운데 물관을 감싼 <b>내피</b>에는 물을 막는 띠(<b>카스파리대</b>)가 둘러져 있어요. 그래서 모든 물과 양분은 꼭 살아 있는 세포막을 통과해야 해요.</p>`,
       c:S=>ctl(picks("들어오려는 물질","mat",["물과 칼륨 이온","과한 소금 · 해로운 물질"],S.mat))+`<p>${S.mat?"세포벽 틈 지름길이 막혀 있고 세포막도 걸러 내어 <b>물관으로 들어가기 어려워요.</b>":"세포막의 통로를 거쳐 <b>안전하게 물관</b>으로 들어가 잎까지 올라가요."}</p>`,
       r:`이 관문 덕분에 식물은 필요한 양분은 모으고 원치 않는 물질이 한꺼번에 들어오는 것을 줄여요.`,
       scene:S=>{ const rs=part("plant2Tube","rs",-220,0,{kind:"rootSec",hl:"strip",w:126,d:106,h:146}), g=part("safe","gt",10,0,{icon:S.mat?"lock":"check",m:S.mat?"bad":"green",w:76,d:64,h:76}), xy=part("plant2Tube","xy",235,0,{kind:"xylem",wide:1,w:96,d:86,h:140}); return {B:[rs,g,xy],L:[under(rs,"내피 · 카스파리대"),above(g,S.mat?"걸러서 막음":"세포막 통과",{tone:S.mat?"bad":"ok"}),under(xy,"안쪽 물관")],W:[{...link(rs,g),flow:go2(1.3,"sun")},{...link(g,xy),tone:S.mat?"cut":"road",flow:S.mat?null:go2(1.3,"acc")}]}; }},
      {n:"전체 길이",k:"직접 해보기",h:"뿌리를 한 줄로 이으면 얼마나 길까요?",legend:"가지가 세 번 갈라진다고 본 어림 계산이에요.",
       b:`<p>눈에 보이는 굵은 뿌리보다 <b>수없이 갈라진 잔뿌리</b>가 전체 길이의 대부분을 차지해요. 식물과 갈라짐을 골라 어림해 봐요.</p>`,
       c:S=>{ const a=lens(S.pt,S.br); return ctl(picks("식물","pt",PT.map(x=>x[0]),S.pt)+range("잔가지 갈라짐","br",S.br,1,5,1,S.br+"배","적음","매우 많음"))+`<p>원뿌리 ${num1(a[0])} m, 1차 가지 ${num1(a[1])} m, 잔가지 ${num1(a[2])} m를 합치면 <b>약 ${a[3]>=1000?(a[3]/1000).toFixed(1)+" km":num(a[3])+" m"}</b>예요.</p>`; },
       r:`실제 뿌리 길이는 흙의 깊이와 수분에 따라 크게 달라져요. 잔뿌리를 모두 합치면 키보다 수십 배 이상 길어요.`,
       scene:S=>{ const a=lens(S.pt,S.br), mx=Math.max(...a.slice(0,3)), p=part("plant2Root","rt",-220,0,{kind:S.pt===1?"fib":"tap",hairs:S.br/5}), bs=["원뿌리","1차 가지","잔가지"].map((t,i)=>({...part("bar","l"+i,-10+i*125,0,{h:Math.max(10,a[i]/mx*165),m:i===2?"sun":"acc",grow:1}),t,v:a[i]})); return {B:[p,...bs],L:[under(p,PT[S.pt][0]),...bs.map((b,i)=>(i%2?under:above)(b,`${b.t} ${num(b.v)}m`,{tone:i===2?"sun":"mute"}))],V:[[240,0,185]]}; }},
      {n:"흙 붙잡기",k:"직접 해보기",h:"뿌리는 비탈의 흙을 그물처럼 붙잡아요",
       b:`<p>뿌리는 물을 마실 뿐 아니라 흙 알갱이를 <b>그물처럼 엮어</b> 비와 바람에 씻겨 내려가지 않게 막아요.</p>`,
       c:S=>ctl(picks("비탈 상태","cov",["맨땅","풀 수염뿌리","풀 + 나무뿌리"],S.cov)+range("빗줄기 세기","storm",S.storm,1,5,1,S.storm+"단계","가랑비","폭우"))+`<p>흙 씻김 지수는 <b>${erode(S)}</b>이에요. ${S.cov===0?"뿌리가 없어 폭우가 오면 겉흙이 쉽게 무너져 내려요.":S.cov===1?"수염뿌리가 겉흙을 단단히 묶어 씻김을 크게 줄여요.":"얕은 풀뿌리와 깊은 나무뿌리가 겹쳐 가장 튼튼해요."}</p>`,
       r:`산불 뒤나 나무를 모두 벤 비탈에서 산사태가 잦은 까닭도 흙을 붙잡던 뿌리가 사라지기 때문이에요.`,
       scene:S=>{ const e=erode(S), sl=part("plant2Soil","sl",-130,0,{surf:S.cov?"grass":"bare",roots:S.cov?1:0,erode:S.cov===0&&S.storm>=3?1:0,wet:S.storm/5}), b=part("bar","er",175,0,{h:Math.max(10,e*1.7),m:e>45?"bad":e>15?"sun":"green",grow:1}); return {B:[sl,b],L:[under(sl,["맨땅","풀뿌리","풀+나무"][S.cov]),above(b,`씻김 지수 ${e}`,{tone:e>45?"bad":e>15?"sun":"ok"})],V:[[175,0,185]]}; }}
    ]};
})();

/* ═════════ 2. 물을 끌어 올리는 힘 (기존 5단계 + 새 3단계 = 8단계) ═════════ */
{
  const PCNT=[1,3,5];
  const BLK=[[0,0,1,1,1],[0,0,1,2,3],[0,1,2,3,4]];
  const leftFlow=S=>{ const n=PCNT[S.pipes], b=BLK[S.pipes][S.dry-1]; return {n,b,pct:Math.round((n-b)/n*100)}; };
  const transAt=h=>(h>=6&&h<=19)?Math.max(4,Math.round(92*Math.sin((h-5.5)/14*Math.PI))):4;
  more(KEEP["water"],{
    init:{dry:2,pipes:1,thick:0,cold:1,hr:14},
    goals:[["공기 방울과 옆 물관",0],["겨울에 물관이 얼면",1],["밤과 낮의 물 이동",2]],
    steps:[
      {n:"공기 방울",k:"직접 해보기",h:"막히면 옆 관으로 돌아가요",legend:SIM,
       b:`<p>당기는 힘이 너무 세지면 물속 공기가 <b>공기 방울</b>이 되어 물줄기를 끊어요.</p>`,
       c:S=>{ const f=leftFlow(S); return ctl(range("가뭄 · 당기는 힘","dry",S.dry,1,5,1,S.dry+"단계","촉촉함","심한 가뭄")+picks("이어진 물관 수","pipes",["1개","3개","5개"],S.pipes))+`<p>${f.n}개 중 <b>${f.b}개</b>가 막혀 흐름이 <b>${f.pct}%</b>예요. ${f.pct===0?"물이 잎까지 못 올라가요.":"옆 관으로 돌아가며 버텨요."}</p>`; },
       r:`물관 벽의 작은 구멍(벽공)으로 물은 넘어가지만 공기 방울은 잘 막혀요.`,
       hud:S=>{ const f=leftFlow(S); return [["막힌 물관",`${f.b} / ${f.n}개`,0],["남은 물 흐름",f.pct+"%",1]]; },
       scene:S=>{ const f=leftFlow(S), sp=f.n===5?118:150, B=seq(f.n,i=>part("plant2Tube","xt"+i,(i-(f.n-1)/2)*sp,0,{kind:"xylem",wide:1,bubble:i<f.b?1:0,w:94,d:82,h:150})); return {B,L:[{id:"st",x:0,y:0,z:155,dy:-30,text:`물 흐름 ${f.pct}% (${f.n-f.b}개 통과)`,tone:f.pct===0?"bad":f.pct<50?"sun":"ok"}],V:[[-260,0,0],[260,0,170]]}; }},
      {n:"겨울의 물관",k:"직접 해보기",h:"얼면 관 안에 공기가 생겨요",legend:EX,
       b:`<p>물이 얼면 녹은 공기가 밀려나요. 봄에 녹을 때 <b>관 굵기</b>에 따라 달라져요.</p>`,
       c:S=>{ const cap=S.cold===1?0:S.cold===2&&S.thick?15:S.thick?100:35; return ctl(picks("물관 굵기","thick",["가는 관","굵은 관"],S.thick)+picks("계절","cold",["여름","겨울","봄"],S.cold))+`<p>${S.cold===0?(S.thick?"굵은 관은 여름에 물을 많이 옮겨요.":"가는 관은 양은 적지만 안전해요."):S.cold===1?"물이 얼며 공기가 빠져나와 관에 갇혀요.":S.thick?"큰 방울이 남아 <b>관이 막혀요.</b> 봄에 새 관을 키워요.":"작은 방울이 다시 녹아 <b>바로 써요.</b>"}</p>`; },
       r:`추운 고장엔 가는 관의 침엽수가 많고, 참나무는 봄마다 새 물관을 키워요.`,
       hud:S=>{ const cap=S.cold===1?0:S.cold===2&&S.thick?15:S.thick?100:35; return [["물관 굵기",S.thick?"굵은 관":"가는 관",0],["상대 물 흐름",cap+"%",1]]; },
       scene:S=>{ const cap=S.cold===1?0:S.cold===2&&S.thick?15:S.thick?100:35, t=part("plant2Tube","wt",-130,0,{kind:"xylem",wide:S.thick,freeze:S.cold===1?1:0,bubble:S.cold===2&&S.thick?1:0,w:116,d:100,h:158}), b=part("bar","fl",160,0,{h:Math.max(8,cap*1.65),m:cap===0?"steel":cap<20?"bad":cap>60?"acc":"sun",grow:1}); return {B:[t,b],L:[under(t,S.thick?"굵은 물관":"가는 물관"),above(t,["흐르는 중","얼음+기포","녹은 뒤"][S.cold],{tone:S.cold===2&&S.thick?"bad":"sun"}),above(b,`흐름 ${cap}%`)],V:[[160,0,185]]}; }},
      {n:"밤과 낮",k:"직접 해보기",h:"밤에는 위에서 안 당겨도 조금 올라가요",legend:SIM,
       b:`<p>낮에는 기공이 열려 증산이 물을 세게 끌어 올려요. 밤에는 증산이 거의 멈추지만, 뿌리가 약하게 밀어 올리는 <b>뿌리압</b>이 남아요.</p>`,
       c:S=>{ const tr=transAt(S.hr), rp=8, tot=Math.max(tr,rp); return ctl(range("시각","hr",S.hr,0,23,1,S.hr+"시","자정 0시","밤 23시"))+`<p>${tr>15?`낮이라 <b>증산(${tr})</b>이 물을 강하게 끌어 올려요.`:`밤이라 증산이 거의 멈추고, <b>뿌리압(${rp})</b>이 작은 풀 잎 끝까지 천천히 밀어 올려요.`}</p>`; },
       r:`이른 아침 풀잎 끝에 맺히는 물방울 가운데 일부는 이슬이 아니라 뿌리압으로 밀려 나온 물(일액)이에요.`,
       hud:S=>{ const tr=transAt(S.hr); return [["시각",S.hr+"시",0],["주된 힘",tr>15?"잎의 증산":"뿌리압",1],["상대 물 이동",Math.max(tr,8)+"",0]]; },
       scene:S=>{ const tr=transAt(S.hr), tot=Math.max(tr,8), p=part("plant2Root","rt",-200,0,{waterOn:1,leafCol:tr>15?"rich":"ok"}), ck=part("clock","ck",10,0,{t:(S.hr%12)/12,w:78,d:78,h:92}), b=part("bar","mv",205,0,{h:Math.max(12,tot*1.8),m:tr>15?"acc":"sun",grow:1}); return {B:[p,ck,b],L:[under(p,tr>15?"기공 열림":"기공 닫힘"),under(ck,S.hr+"시"),above(b,`물 이동 ${tot}`,{tone:tr>15?"":"sun"})],W:[{...link(p,ck),flow:go2(tr>15?1.1:3.2,"acc",tr>15?3:1)}],V:[[205,0,190]]}; }}
    ]
  });
}

/* ═════════ 3. 흙은 살아 있어요 ═════════ */
const SOIL=(()=>{
  // 모래·실트·진흙 비율별 물 빠짐(mm/시)과 식물이 쓸 물 저장량(%) 대표값 표
  const TBL=[
    {name:"모래흙",s:85,si:10,c:5,drain:120,hold:8,wet:.25,note:"빈틈이 커서 물이 쑥 빠져요. 공기는 많지만 금방 말라요."},
    {name:"모래양토",s:65,si:25,c:10,drain:40,hold:14,wet:.45,note:"물이 시원하게 빠지면서도 적당한 습기를 남겨요."},
    {name:"양토",s:40,si:40,c:20,drain:15,hold:20,wet:.6,note:"물 빠짐과 물 저장, 공기 틈의 균형이 가장 좋아요."},
    {name:"진흙양토",s:25,si:40,c:35,drain:5,hold:18,wet:.78,note:"물은 오래 머금지만 비가 많으면 공기가 줄어들어요."},
    {name:"진흙",s:10,si:25,c:65,drain:1,hold:13,wet:.95,note:"물이 고여 잘 안 빠져요. 알갱이가 물을 꽉 잡아 쓰기도 어려워요."}
  ];
  const LAY=[
    ["유기물층 (O)","낙엽과 마른 풀이 쌓여 썩기 시작하는 맨 위층이에요."],
    ["표토 (A)","부식이 섞여 색이 어둡고 뿌리와 땅속 생물이 가장 많이 살아요."],
    ["심토 (B)","빗물에 씻겨 내려온 진흙과 광물이 모여 단단한 밝은 갈색 층이에요."],
    ["모재층 (C)","아래쪽 바위가 부서져 생긴 돌덩이가 많은 맨 바닥층이에요."]
  ];
  // pH 4.5~8.5 (0.5 간격, 9단계)에서의 질소·인·철 상대 흡수율(%)
  const PH_N=[42,58,76,92,100,100,96,84,68];
  const PH_P=[24,38,56,82,100,96,74,56,44];
  const PH_F=[100,100,95,86,74,60,44,30,22];
  const phIdx=v=>Math.round((v-4.5)*2);
  const soilName=(s,c,si)=>s>=70?"모래흙":c>=40?"진흙":si>=60?"실트흙":"양토";
  return {id:"soil",title:"흙은 살아 있어요",sub:"흙은 그냥 돌가루가 아니에요. 알갱이 크기, 빈틈, 생물이 함께 흙을 만들어요.",legend:SIM,key:"모래 실트 진흙 양토 배수 보수 부식 토양층 표토 심토 지렁이 미생물 pH 산성 답압",
    init:()=>({step:0,sand:40,clay:20,mix:2,hum:4,lay:1,ph:6.5,comp:0}),
    changed:(S,k)=>{ if(k==="sand") S.clay=Math.min(S.clay,100-S.sand); if(k==="clay") S.sand=Math.min(S.sand,100-S.clay); },
    acts:{},
    goals:[["모래·실트·진흙 섞기",0],["흙 종류별 물 빠짐",1],["부식과 네 개의 흙 층",3],["땅속 생물과 pH",5],["다져진 흙의 문제",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const si=100-S.sand-S.clay; return [["흙 이름",soilName(S.sand,S.clay,si),1],["실트",si+"%",0]]; }
      if(s===1){ const t=TBL[S.mix]; return [["물 빠짐",t.drain+" mm/시",1],["쓸 수 있는 물",t.hold+"%",0]]; }
      if(s===2) return [["부식 비율",S.hum+"%",0],["물 저장력",`${10+S.hum*2.5}%`,1]];
      if(s===3) return [["선택한 층",LAY[S.lay][0],1]];
      if(s===4) return [["지렁이","공기 길 만들기",0],["미생물","낙엽을 양분으로",1]];
      if(s===5){ const i=phIdx(S.ph); return [["흙 pH",S.ph.toFixed(1),0],["인 흡수율",PH_P[i]+"%",1],["철 흡수율",PH_F[i]+"%",0]]; }
      return [["공기 · 물 빈틈",(50-S.comp*8)+"%",1],["뿌리 깊이",(45-S.comp*8)+" cm",0]];
    },
    steps:[
      {n:"세 알갱이",k:"직접 해보기",h:"흙은 크기 다른 세 알갱이가 섞여요",
       b:`<p>흙 알갱이는 큰 <b>모래</b>, 중간 <b>실트</b>, 아주 고운 <b>진흙</b>으로 나뉘어요. 셋이 골고루 섞인 <b>양토</b>가 농사에 좋아요.</p>`,
       c:S=>{ const si=100-S.sand-S.clay; return ctl(range("모래 비율","sand",S.sand,0,100,10,S.sand+"%","0%","100%")+range("진흙 비율","clay",S.clay,0,100-S.sand,10,S.clay+"%","0%",(100-S.sand)+"%"))+`<p>나머지 실트는 <b>${si}%</b>, 이 흙은 <b>${soilName(S.sand,S.clay,si)}</b>이에요.</p>`; },
       r:`알갱이 크기 차이로 물에 가라앉혀 나누는 원리는 ‘물질을 알아내는 법(analysis)’ 앱에서도 다뤄요.`,
       scene:S=>{ const si=100-S.sand-S.clay, sl=part("plant2Soil","sl",-170,0,{sand:S.sand,clay:S.clay,wet:.35,w:200,d:108,h:124}), bs=[["모래",S.sand,"sun"],["실트",si,"card"],["진흙",S.clay,"bad"]].map(([t,v,m],i)=>({...part("bar","g"+i,50+i*115,0,{w:54,d:48,h:Math.max(8,v*1.55),m,grow:1}),t,v})); return {B:[sl,...bs],L:[under(sl,soilName(S.sand,S.clay,si),{tone:"sun"}),above(bs[0],`모래 ${S.sand}%`),under(bs[1],`실트 ${si}%`),under(bs[2],`진흙 ${S.clay}%`)],V:[[285,0,175]]}; }},
      {n:"물 빠짐",k:"직접 해보기",h:"모래는 쑥 빠지고 진흙은 붙잡아요",legend:"흙 종류별 대표 배수 속도(mm/시)와 가용 수분 표로 계산했어요.",
       b:`<p>알갱이가 크면 빈틈도 커서 물이 빨리 빠져요. 반대로 알갱이가 고우면 물이 천천히 빠지지만 공기가 줄어들어요.</p>`,
       c:S=>{ const t=TBL[S.mix]; return ctl(picks("흙 종류","mix",TBL.map(x=>x.name),S.mix))+`<p>물 빠짐 <b>${t.drain} mm/시</b>, 식물이 쓸 물 <b>${t.hold}%</b>. ${t.note}</p>`; },
       r:`진흙은 물 자체는 많이 품지만 알갱이가 너무 꽉 붙잡아 뿌리가 다 빨아들이지 못해요.`,
       scene:S=>{ const t=TBL[S.mix], sl=part("plant2Soil","sl",-170,0,{sand:t.s,clay:t.c,wet:t.wet,surf:S.mix===4?"wet":"bare",compact:S.mix===4?.5:0}), b1=part("bar","dr",105,0,{h:Math.max(10,Math.log10(t.drain+1)*78),m:"acc",grow:1}), b2=part("bar","hd",235,0,{h:Math.max(10,t.hold*7.5),m:"teal",grow:1}); return {B:[sl,b1,b2],L:[under(sl,t.name),above(b1,`빠짐 ${t.drain}mm/시`,{tone:"sun"}),under(b2,`쓸 물 ${t.hold}%`)],V:[[235,0,185]]}; }},
      {n:"부식",k:"직접 해보기",h:"썩은 낙엽이 흙을 스펀지로 만들어요",
       b:`<p>낙엽과 죽은 뿌리가 썩어 검게 변한 물질을 <b>부식</b>이라고 해요. 부식은 흙 알갱이를 덩어리로 뭉쳐 물과 공기를 함께 품어요.</p>`,
       c:S=>ctl(range("부식(유기물) 비율","hum",S.hum,0,8,1,S.hum+"%","0% (척박)","8% (기름짐)"))+`<p>물 저장력 <b>${10+S.hum*2.5}%</b>. ${S.hum<2?"부식이 거의 없어 흙이 쉽게 굳고 메말라요.":S.hum<5?"알갱이가 뭉쳐 보슬보슬해지고 물도 오래 남아요.":"스펀지처럼 물과 양분을 넉넉히 품는 기름진 흙이에요."}</p>`,
       r:`기름진 밭흙도 부식 비율은 보통 3~6%쯤이에요. 적은 양으로도 흙 성질이 크게 달라져요.`,
       scene:S=>{ const sl=part("plant2Soil","sl",-145,0,{surf:S.hum>=3?"humus":"bare",wet:.2+S.hum*.09,sand:45,clay:20,roots:S.hum>=2?1:0}), rt=part("plant2Root","rt",165,0,{size:.58+S.hum*.05,leafCol:S.hum>=4?"rich":S.hum>=2?"ok":"n",hairs:S.hum/8}); return {B:[sl,rt],L:[under(sl,`부식 ${S.hum}%`),above(rt,S.hum>=4?"잘 자라요":S.hum>=2?"보통":"척박해요",{tone:S.hum>=4?"ok":S.hum>=2?"sun":"bad"})],W:[{...link(sl,rt),flow:go2(2.6-S.hum*.18,"green",S.hum>=4?3:1)}]}; }},
      {n:"층 단면",k:"직접 해보기",h:"땅을 깊이 파면 네 층이 드러나요",legend:EX,
       b:`<p>오랜 세월 비와 생물이 흙을 바꾸며 위에서 아래로 <b>네 개의 층</b>이 생겨요. 각 층을 눌러 살펴봐요.</p>`,
       c:S=>ctl(picks("살펴볼 층","lay",["유기물층","표토","심토","모재층"],S.lay))+`<p><b>${LAY[S.lay][0]}</b>: ${LAY[S.lay][1]}</p>`,
       r:`식물이 자라는 표토 1 cm가 자연에서 만들어지는 데는 수십 년에서 수백 년이 걸리기도 해요.`,
       scene:S=>{ const sl=part("plant2Soil","sl",0,0,{w:270,d:140,h:170,layers:1,hl:3-S.lay,roots:1}); return {B:[sl],L:[above(sl,LAY[S.lay][0],{tone:"sun"}),under(sl,"흙의 네 층 단면")]}; }},
      {n:"땅속 생물",k:"개념",h:"지렁이와 미생물이 흙을 살려요",legend:EX,
       b:`<p><b>지렁이</b>는 땅속에 굴을 파 공기와 빗물이 드나들게 해요. 낙엽과 흙을 함께 먹고 내놓는 똥에는 양분이 듬뿍 들어 있어요.</p><p>눈에 안 보이는 세균과 곰팡이 같은 <b>미생물</b>은 죽은 물질을 잘게 분해해 뿌리가 먹을 양분으로 돌려놔요.</p>`,
       r:`건강한 흙 한 숟가락에도 수많은 미생물이 살고 있어요. 그래서 흙을 살아 있는 생태계라고 불러요.`,
       scene:()=>{ const sl=part("plant2Soil","sl",-145,0,{surf:"grass",worms:1,roots:1,wet:.65}), rt=part("plant2Root","rt",170,0,{leafCol:"rich",hairs:.9}); return {B:[sl,rt],L:[above(sl,"지렁이 굴 · 미생물",{tone:"sun"}),under(sl,"살아 있는 흙"),under(rt,"양분 흡수")],W:[{...link(sl,rt),flow:go2(1.4,"green",3)}]}; }},
      {n:"산성·알칼리",k:"직접 해보기",h:"흙의 pH에 따라 녹는 양분이 달라요",
       b:`<p>흙이 얼마나 산성인지 나타내는 값이 <b>pH</b>예요. pH가 한쪽으로 치우치면 흙에 양분이 있어도 물에 잘 안 녹아 뿌리가 못 먹어요.</p>`,
       c:S=>{ const i=phIdx(S.ph); return ctl(range("흙의 pH","ph",S.ph,4.5,8.5,0.5,"pH "+S.ph.toFixed(1),"산성 4.5","알칼리 8.5"))+`<p>${S.ph<5.5?"강한 산성이라 <b>인</b>이 굳어 흡수하기 어려워요. (블루베리는 산성을 좋아해요)":S.ph>7.5?"알칼리성이라 <b>철</b>이 잘 안 녹아 잎이 노랗게 뜨기 쉬워요.":"대부분의 작물이 여러 양분을 골고루 먹기 좋은 범위예요."}</p>`; },
       r:`산성과 염기성의 원리는 ‘화학 반응(react)’·‘원자와 결합(chem)’ 앱에서 자세히 다뤄요. 농부는 산성 흙에 석회를 뿌려 조절해요.`,
       scene:S=>{ const i=phIdx(S.ph), sl=part("plant2Soil","sl",-185,0,{surf:S.ph<5.5?"acid":S.ph>7.5?"alk":"grass",w:190,d:105,h:120}), bs=[["질소",PH_N[i],"green"],["인",PH_P[i],"violet"],["철",PH_F[i],"sun"]].map(([t,v,m],k)=>({...part("bar","p"+k,45+k*105,0,{w:60,d:54,h:Math.max(10,v*1.65),m:v<50?"bad":m,grow:1}),t,v})); return {B:[sl,...bs],L:[under(sl,`pH ${S.ph.toFixed(1)}`),...bs.map((b,k)=>(k%2?under:above)(b,`${b.t} ${b.v}%`,{tone:b.v<50?"bad":"mute"}))],V:[[255,0,185]]}; }},
      {n:"다져진 흙",k:"직접 해보기",h:"자주 밟아 다지면 뿌리가 숨 막혀요",
       b:`<p>뿌리도 숨을 쉬려면 흙 속에 <b>공기 빈틈</b>이 필요해요. 사람이 자주 밟거나 무거운 차가 지나가면 빈틈이 납작해져요.</p>`,
       c:S=>ctl(range("밟고 누른 정도","comp",S.comp,0,4,1,["보슬보슬","약간 다짐","꽤 단단","딱딱함","돌처럼 굳음"][S.comp],"느슨함","단단함"))+`<p>빈틈이 <b>${50-S.comp*8}%</b>로 줄고 뿌리 깊이도 <b>${45-S.comp*8} cm</b>까지 얕아져요. ${S.comp>=3?"빗물이 스며들지 못하고 위에 고여요.":"공기와 물이 틈으로 잘 드나들어요."}</p>`,
       r:`공원 잔디밭의 지름길에 풀이 안 자라는 까닭은 햇빛이 아니라 밟혀서 흙 속 공기 틈이 사라졌기 때문이에요.`,
       scene:S=>{ const sl=part("plant2Soil","sl",-145,0,{compact:S.comp/4,wet:S.comp>=3?.95:.4,surf:S.comp>=3?"bare":"grass",roots:S.comp<3?1:0}), rt=part("plant2Root","rt",170,0,{size:1-S.comp*.14,leafCol:S.comp>=3?"wilt":"ok",hairs:Math.max(.1,1-S.comp*.22)}); return {B:[sl,rt],L:[above(sl,S.comp>=3?"빗물 고임 · 공기 부족":"공기 · 물 통과",{tone:S.comp>=3?"bad":"ok"}),under(sl,`빈틈 ${50-S.comp*8}%`),under(rt,`뿌리 ${45-S.comp*8}cm`)],V:[[170,0,195]]}; }}
    ]};
})();

/* ═════════ 4. 모자란 영양을 알아채기 ═════════ */
const NUTRIENT=(()=>{
  const NPK=[
    ["질소 (N)","잎과 줄기를 키우고 초록색 엽록소를 만들어요. 잎채소에 특히 중요해요."],
    ["인 (P)","뿌리를 튼튼하게 뻗고, 에너지를 옮겨 꽃과 열매를 맺는 데 쓰여요."],
    ["칼륨 (K)","기공을 여닫아 물을 조절하고, 병과 추위를 버티는 힘을 길러 줘요."]
  ];
  const SYM=[
    {tag:"노란 잎",col:"n",desc:"아래 잎부터 고르게 노래져요.",ans:0,why:"질소가 모자라면 아래 잎에서 새잎으로 옮겨요."},
    {tag:"자주빛 잎",col:"p",desc:"잎이 작고 자주빛이 감돌아요.",ans:1,why:"인이 부족하면 자주색 색소가 쌓이고 덜 자라요."},
    {tag:"가장자리 갈변",col:"k",desc:"오래된 잎 끝이 갈색으로 말라요.",ans:2,why:"칼륨이 모자라면 잎 끝 물 조절이 안 돼요."}
  ];
  const GROW=[20,46,70,88,98,100,92,74,50,26,10];
  const BK=[30,70,100];
  const barrel=S=>{ const v=[S.bN,S.bP,BK[S.bK]], m=Math.min(...v); return {v,m,who:["질소","인","칼륨"].filter((_,i)=>v[i]===m)}; };
  return {id:"nutrient",title:"모자란 영양을 알아채기",sub:"물과 햇빛만으로는 부족해요. 흙에서 얻는 양분이 모자라거나 넘치면 잎이 신호를 보내요.",legend:SIM,key:"질소 인 칼륨 3대 영양소 결핍 증상 과잉 최소량의 법칙 리비히 비료 거름 녹조 수경재배",
    init:()=>({step:0,npk:0,sym:0,pickN:-1,ans:[-1,-1,-1],dose:5,bN:80,bP:30,bK:2,fert:0,run:2,hNut:1,hAir:1}),
    changed:(S,k)=>{ if(k==="pickN") S.ans[S.sym]=S.pickN; if(k==="sym") S.pickN=S.ans[S.sym]; },
    acts:{},
    goals:[["질소·인·칼륨 세 가지",0],["잎 증상과 영양 짝짓기",1],["넘치면 나쁜 까닭과 최소량의 법칙",3],["비료·거름과 녹조",5],["흙 없는 수경재배",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["영양소",NPK[S.npk][0],1]];
      if(s===1){ const ok=SYM.filter((x,i)=>S.ans[i]===x.ans).length; return [["맞힌 짝",`${ok} / 3`,1],["지금 카드",SYM[S.sym].tag,0]]; }
      if(s===2) return [["비료 양",S.dose+"배",0],["상대 자람",GROW[S.dose]+"%",1]];
      if(s===3){ const b=barrel(S); return [["가장 모자란 것",b.m===100?"모두 충분":b.who.join("·"),1],["채워진 높이",b.m+"%",0]]; }
      if(s===4) return [["종류",S.fert?"거름 (퇴비)":"화학 비료",1],["효과 속도",S.fert?"천천히 오래":"빠르게 바로",0]];
      if(s===5){ const o2=Math.max(15,Math.round(100-S.run*S.run*3.2)); return [["조류 번식",Math.round(8+S.run*S.run*3.6)+"",0],["물속 산소",o2+"%",1]]; }
      return [["영양액",S.hNut?"있음":"없음",0],["공기 펌프",S.hAir?"켬":"끔",0],["식물 상태",S.hNut&&S.hAir?"건강함":"힘들어함",1]];
    },
    steps:[
      {n:"세 가지",k:"직접 해보기",h:"식물이 가장 많이 쓰는 셋, N·P·K",legend:EX,
       b:`<p>공기와 물 말고도 흙에서 꼭 얻어야 하는 <b>3대 영양소</b>가 질소(N), 인(P), 칼륨(K)이에요.</p>`,
       c:S=>ctl(picks("영양소 고르기","npk",NPK.map(x=>x[0]),S.npk))+`<p><b>${NPK[S.npk][0]}</b>: ${NPK[S.npk][1]}</p>`,
       r:`비료 봉투에 적힌 ‘10-10-10’ 같은 세 숫자는 질소·인·칼륨의 비율을 뜻해요.`,
       scene:S=>{ const p=part("plant2Root","rt",-145,0,{leafCol:"rich",fruit:S.npk===1?1:0,hairs:S.npk===1?1:.6}), b=part("pack","bg",155,0,{w:84,d:68,h:84,m:["green","violet","sun"][S.npk],text:["N","P","K"][S.npk],fs:28}); return {B:[p,b],L:[above(p,["잎 · 줄기 쑥쑥","뿌리 · 열매 튼튼","물 조절 · 튼튼"][S.npk],{tone:"sun"}),under(b,NPK[S.npk][0])],W:[{...link(b,p),flow:go2(1.3,["green","acc","sun"][S.npk])}]}; }},
      {n:"잎의 신호",k:"직접 해보기",h:"증상과 영양을 짝지어 봐요",legend:"그림 속 N·P·K 상자를 직접 눌러도 골라져요.",
       b:`<p>증상 카드를 보고 모자란 영양과 <b>직접 짝지어</b> 보세요.</p>`,
       c:S=>{ const q=SYM[S.sym], a=S.ans[S.sym], ok=a===q.ans; return ctl(picks("증상 카드","sym",["노란 잎","자주빛","끝 갈변"].map((t,i)=>t+(S.ans[i]===SYM[i].ans?" ✓":"")),S.sym)+picks("모자란 영양은?","pickN",["질소(N)","인(P)","칼륨(K)"],a))+`<p>${a<0?`<b>${q.desc}</b> 영양을 골라 보세요.`:ok?`<b>맞아요!</b> ${q.why}`:`<b>다시 골라 봐요.</b> ${q.desc}`}</p>`; },
       r:`물 부족이나 병충해도 비슷해 보여 흙 검사를 함께 해야 정확해요.`,
       scene:S=>{ const q=SYM[S.sym], a=S.ans[S.sym], p=part("plant2Root","rt",-150,0,{leafCol:q.col,size:.88}), ns=[0,1,2].map(i=>part("pack","np"+i,160,(i-1)*115,{w:72,d:60,h:60,text:["N","P","K"][i],fs:24,m:a===i?(i===q.ans?"green":"bad"):"card",hit:["pickN",i]})); return {B:[p,...ns],L:[above(p,q.tag,{tone:"sun"}),...ns.map((b,i)=>({id:"l"+i,x:b.x+b.w+56,y:b.y+b.d/2-28,z:24,dy:0,text:["질소","인","칼륨"][i],tone:a===i?(i===q.ans?"ok":"bad"):"mute"}))],W:a>=0?[{...link(ns[a],p,{at:10}),tone:a===q.ans?"road":"cut",flow:a===q.ans?go2(1.2,"green"):null}]:[]}; }},
      {n:"넘쳐도 탈",k:"직접 해보기",h:"양분이 너무 많아도 오히려 시들어요",
       b:`<p>영양이 모자라면 못 자라지만, <b>너무 많이</b> 줘도 흙 속 농도가 지나치게 높아져 뿌리가 물을 잃고 시들어요.</p>`,
       c:S=>ctl(range("비료 주는 양","dose",S.dose,0,10,1,S.dose+"배","없음","과다"))+`<p>상대 자람 <b>${GROW[S.dose]}%</b>. ${S.dose<=2?"아직 양분이 모자라 자람이 느려요.":S.dose<=6?"알맞은 범위라 가장 튼튼하게 자라요.":"비료가 너무 진해 삼투로 물이 빠져나가 <b>뿌리가 다쳐요.</b>"}</p>`,
       r:`화분에 비료를 한꺼번에 많이 준 뒤 잎 끝이 타거나 시드는 일이 바로 농도 피해예요.`,
       scene:S=>{ const bs=GROW.map((v,i)=>part("bar","d"+i,-280+i*30,0,{w:22,d:46,h:Math.max(10,v*1.6),m:i===S.dose?"sun":i>=8?"bad":"acc",grow:1})), p=part("plant2Root","rt",205,0,{size:.5+GROW[S.dose]*.005,leafCol:S.dose<=1?"n":S.dose>=8?"wilt":"rich"}); return {B:[...bs,p],L:[above(bs[S.dose],`${S.dose}배 · ${GROW[S.dose]}%`,{tone:S.dose>=8?"bad":"sun"}),under(p,S.dose>=8?"과잉 피해":S.dose<=1?"부족":"잘 자람")],V:[[-290,0,175],[205,0,200]]}; }},
      {n:"통나무 통",k:"직접 해보기",h:"가장 짧은 판자가 정해요",
       b:`<p>물은 <b>가장 짧은 판자</b>까지만 차요.</p>`,
       c:S=>{ const b=barrel(S); return ctl(range("질소 (N)","bN",S.bN,20,100,10,S.bN+"%","20%","100%")+range("인 (P)","bP",S.bP,20,100,10,S.bP+"%","20%","100%")+picks("칼륨 (K)","bK",["30%","70%","100%"],S.bK))+`<p>${b.m===100?"셋 다 넉넉해 <b>100%</b> 자라요.":`<b>${b.who.join("·")}</b>에 맞춰 <b>${b.m}%</b> 자라요.`}</p>`; },
       r:`리비히의 최소량의 법칙이에요. 모자란 하나를 채워야 자람이 올라가요.`,
       scene:S=>{ const b=barrel(S), nm=["질소","인","칼륨"], bs=b.v.map((v,i)=>part("bar","st"+i,-180+i*110,0,{w:68,d:58,h:v*1.75,m:v===b.m?"bad":"card",grow:1})), wt=part("bar","wt",195,0,{w:86,d:70,h:b.m*1.75,m:"teal",grow:1}); return {B:[...bs,wt],L:[...bs.map((x,i)=>(i%2?under:above)(x,`${nm[i]} ${b.v[i]}%`,{tone:b.v[i]===b.m?"bad":"mute"})),above(wt,`자람 ${b.m}%`,{tone:"sun"})],W:[{p:[[-225,0,b.m*1.75],[100,0,b.m*1.75]],tone:"acc",over:1}],V:[[195,0,190]]}; }},
      {n:"비료와 거름",k:"직접 해보기",h:"화학 비료와 거름은 성격이 달라요",legend:EX,
       b:`<p><b>화학 비료</b>는 물에 바로 녹는 양분을 정확히 주고, <b>거름(퇴비)</b>은 미생물이 천천히 분해하며 흙의 부식까지 늘려요.</p>`,
       c:S=>ctl(picks("무엇을 줄까요?","fert",["화학 비료","거름 (퇴비)"],S.fert))+`<p>${S.fert?"효과가 천천히 오래 가고 <b>흙 속 부식과 미생물</b>이 풍부해져요. 대신 양을 딱 맞추기는 어려워요.":"필요한 성분을 <b>빠르고 정확하게</b> 채워 줘요. 다만 오래 이것만 쓰면 흙의 부식이 줄기 쉬워요."}</p>`,
       r:`두 가지의 장점이 달라서, 거름으로 흙을 가꾸고 모자란 성분만 비료로 보태는 농사가 많아요.`,
       scene:S=>{ const pk=part("pack","bg",-215,0,{w:80,d:64,h:80,m:S.fert?"card":"acc",text:S.fert?"거름":"NPK",fs:22}), sl=part("plant2Soil","sl",10,0,{w:170,d:100,h:115,surf:S.fert?"humus":"bare",worms:S.fert?1:0}), rt=part("plant2Root","rt",230,0,{leafCol:"rich",size:.9}); return {B:[pk,sl,rt],L:[under(pk,S.fert?"천천히 분해":"바로 흡수"),above(sl,S.fert?"부식 · 미생물 증가":"양분 바로 통과",{tone:"sun"}),under(rt,"작물")],W:[{...link(pk,sl),flow:go2(S.fert?2.6:1,"sun")},{...link(sl,rt),flow:go2(S.fert?2.4:1,"green")}]}; }},
      {n:"녹조",k:"직접 해보기",h:"남은 비료가 강으로 가면 녹조가 생겨요",
       b:`<p>식물이 다 못 먹은 질소와 인이 빗물에 씻겨 강과 호수로 들어가면 물속 작은 조류가 한꺼번에 불어나 <b>녹조</b>가 돼요.</p>`,
       c:S=>{ const o2=Math.max(15,Math.round(100-S.run*S.run*3.2)); return ctl(range("흘러든 비료 양","run",S.run,0,5,1,S.run+"단계","거의 없음","매우 많음"))+`<p>조류가 죽어 썩을 때 미생물이 산소를 써 버려 물속 산소가 <b>${o2}%</b>까지 떨어져요. ${o2<50?"물고기가 숨쉬기 힘들어져요.":"아직 맑은 물을 유지하고 있어요."}</p>`; },
       r:`식물이 흡수할 만큼만 나눠 주면 비료도 아끼고 강물도 지킬 수 있어요.`,
       scene:S=>{ const o2=Math.max(15,Math.round(100-S.run*S.run*3.2)), sl=part("plant2Soil","sl",-215,0,{w:165,d:100,h:108,wet:.3+S.run*.13,surf:"grass"}), pd=part("pad","pd",15,0,{w:150,d:120,h:24+S.run*4,m:S.run>=3?"green":"teal"}), ox=part("bar","ox",230,0,{h:Math.max(12,o2*1.65),m:o2<50?"bad":"teal",grow:1}); return {B:[sl,pd,ox],L:[under(sl,"비료 준 밭"),above(pd,S.run>=3?"녹조 번식!":"맑은 호수",{tone:S.run>=3?"bad":"ok"}),under(ox,`물속 산소 ${o2}%`,{tone:o2<50?"bad":"mute"})],W:[{...link(sl,pd),flow:S.run?go2(2.4-S.run*.3,"sun",Math.min(4,S.run)):null}],V:[[230,0,185]]}; }},
      {n:"물 재배",k:"직접 해보기",h:"흙 없이 물과 양분만으로 기르기도 해요",legend:EX,
       b:`<p>흙 대신 양분을 녹인 물에 뿌리를 담가 기르는 법이 <b>수경재배</b>예요. 물과 양분 말고 하나가 더 꼭 필요해요.</p>`,
       c:S=>ctl(picks("물속 양분","hNut",["맹물","영양액"],S.hNut)+picks("공기 펌프","hAir",["끔","켬"],S.hAir))+`<p>${S.hNut&&S.hAir?"양분과 <b>산소</b>가 모두 충분해 흙 없이도 싱싱하게 자라요.":!S.hAir?"물속에 <b>산소</b>가 모자라 뿌리가 숨 막혀 시들어요.":"물만으로는 잎과 줄기를 만들 양분이 모자라 노래져요."}</p>`,
       r:`수경재배는 물을 돌려 써서 아낄 수 있고 흙 병해충도 줄어 식물 공장에서 많이 써요.`,
       scene:S=>{ const ok=S.hNut&&S.hAir, p=part("plant2Root","rt",-115,0,{kind:"hydro",air:S.hAir,leafCol:ok?"rich":!S.hAir?"wilt":"n",size:ok?1:.68}), pm=part("hub","pm",165,0,{icon:"bolt",m:S.hAir?"acc":"off",st:S.hAir?"ok":"off"}); return {B:[p,pm],L:[above(p,ok?"싱싱해요":!S.hAir?"산소 부족":"양분 부족",{tone:ok?"ok":"bad"}),under(p,S.hNut?"영양액 물통":"맹물"),under(pm,S.hAir?"공기 펌프 켬":"공기 펌프 끔")],W:[{...link(pm,p),tone:S.hAir?"road":"cut",flow:S.hAir?go2(1.1,"acc",3):null}]}; }}
    ]};
})();

/* ═════════ 5. 뿌리와 곰팡이의 거래 ═════════ */
const MYCO=(()=>{
  const rangeMul=h=>Math.pow((8+h*6)/8,2);
  const DEAL=[
    ["서로 주고받기","식물은 햇빛으로 만든 설탕을 주고, 곰팡이는 인과 물을 찾아 줘요. 둘 다 잘 자라요."],
    ["빛 부족 (설탕 끊김)","그늘이 짙어 설탕을 못 만들면 곰팡이에게 줄 양분이 줄어 거래가 약해져요."],
    ["흙에 인이 가득","비료로 인이 이미 넘치면 식물이 직접 먹으면 돼서 곰팡이에게 설탕을 덜 줘요."]
  ];
  const PAIR=[
    ["뿌리 + 균근 곰팡이","식물은 설탕을, 곰팡이는 인과 물을 나눠 주며 숲을 키워요."],
    ["콩 뿌리 + 뿌리혹 세균","콩은 살 곳과 당을 주고, 세균은 공기 중 질소를 암모니아로 바꿔 줘요."],
    ["꽃 + 벌","꽃은 꿀과 꽃가루를 주고, 벌은 꽃가루를 다른 꽃에 옮겨 씨앗을 맺게 해요."]
  ];
  const growM=S=>S.poor?(S.hasM?95:88):(S.hasM?85:30);
  return {id:"mycorrhiza",title:"뿌리와 곰팡이의 거래",sub:"땅속 뿌리에는 눈에 잘 안 보이는 곰팡이 실이 얽혀 서로 돕고 살아요.",legend:SIM,key:"균근 곰팡이 균사 공생 상리공생 인 설탕 지하 통신 난초 무경운",
    init:()=>({step:0,hy:2,deal:0,net:0,poor:0,hasM:1,farm:1,pair:0}),
    acts:{},
    goals:[["균사가 넓히는 흡수 범위",0],["설탕과 양분을 바꾸는 거래",1],["숲속 지하 통신과 남은 물음",2],["척박한 땅과 농사에서의 뜻",4],["난초 씨앗과 공생의 뜻",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["흡수 반경",(8+S.hy*6)+" cm",0],["흡수 넓이",num1(rangeMul(S.hy))+"배",1]];
      if(s===1) return [["설탕 → 곰팡이",S.deal===0?"활발":"줄어듦",0],["인·물 → 식물",S.deal===0?"활발":S.deal===2?"직접 흡수":"줄어듦",1]];
      if(s===2) return [["지하 연결망","관찰됨",0],["자연 속 실제 몫","연구 중",1]];
      if(s===3) return [["땅 상태",S.poor?"기름진 땅":"척박한 땅",0],["묘목 자람",growM(S)+"%",1]];
      if(s===4) return [["균사 그물",S.farm?"살아 있음":"끊어짐",1]];
      if(s===5) return [["난초 씨 양분","거의 없음",0],["싹트는 비결","곰팡이 도움",1]];
      return [["도움 짝꿍",PAIR[S.pair][0],1]];
    },
    steps:[
      {n:"가는 실",k:"직접 해보기",h:"곰팡이 실이 뿌리의 손을 멀리 뻗어 줘요",
       b:`<p>땅속 곰팡이의 가는 실인 <b>균사</b>가 뿌리와 이어진 모습을 <b>균근</b>이라고 해요. 균사는 뿌리털보다 가늘어 흙 틈 구석구석까지 뻗어요.</p>`,
       c:S=>ctl(range("균사 퍼짐 정도","hy",S.hy,0,4,1,["없음","조금","보통","넓음","아주 넓음"][S.hy],"뿌리만","균사 가득"))+`<p>닿는 반경이 ${8+S.hy*6} cm로 늘면, 양분을 찾는 넓이는 <b>${num1(rangeMul(S.hy))}배</b>가 돼요.</p>`,
       r:`지구 육상 식물의 약 80~90%가 균근 곰팡이와 함께 사는 것으로 알려져 있어요.`,
       scene:S=>{ const m=rangeMul(S.hy), p=part("plant2Root","rt",-175,0,{hyphae:S.hy/4,leafCol:S.hy>=2?"rich":"ok"}), b0=part("bar","r0",60,0,{h:14,m:"steel",grow:1}), b1=part("bar","r1",215,0,{h:Math.min(185,14+m*10.5),m:"sun",grow:1}); return {B:[p,b0,b1],L:[under(p,"뿌리 + 균사"),above(b0,"뿌리만 1배"),under(b1,`범위 ${num1(m)}배`,{tone:"sun"})],V:[[215,0,195]]}; }},
      {n:"거래하기",k:"직접 해보기",h:"식물은 설탕을, 곰팡이는 인과 물을 줘요",legend:EX,
       b:`<p>곰팡이는 광합성을 못 해요. 대신 흙에서 <b>인과 물</b>을 모아 식물에게 주고, 식물은 잎에서 만든 <b>설탕</b>을 건네줘요.</p>`,
       c:S=>ctl(picks("거래 상황","deal",DEAL.map(d=>d[0]),S.deal))+`<p>${DEAL[S.deal][1]}</p>`,
       r:`서로 이익을 주고받는 이런 관계를 상리 공생이라고 해요.`,
       scene:S=>{ const p=part("plant2Root","rt",-195,0,{hyphae:S.deal===0?1:.25,leafCol:S.deal===1?"wilt":"rich"}), sl=part("plant2Soil","sl",175,0,{surf:"humus",myco:S.deal===0?1:0,w:185,d:105,h:115}); return {B:[p,sl],L:[under(p,"식물 (설탕)"),under(sl,"균근 곰팡이 (인 · 물)"),{id:"mid",x:-10,y:0,z:70,dy:-48,text:S.deal===0?"활발한 거래":"거래 줄어듦",tone:S.deal===0?"ok":"sun"}],W:[{...link(p,sl,{off:-22}),flow:S.deal===0?go2(1.4,"sun",2):null},{...link(sl,p,{off:22}),flow:S.deal===0?go2(1.4,"acc",2):null}]}; }},
      {n:"지하 통신",k:"직접 해보기",h:"나무들이 곰팡이로 이어져 있을까요?",legend:EX,
       b:`<p>숲속 나무들의 뿌리가 같은 곰팡이 그물로 이어진 모습이 관찰됐어요. 하지만 그 길로 무엇이 얼마나 오가는지는 <b>아직 다 알려지지 않았어요.</b></p>`,
       c:S=>ctl(picks("살펴볼 내용","net",["지금까지 확인된 것","아직 모르는 것"],S.net))+`<p>${S.net?"큰 나무가 어린 나무를 일부러 돕는지, 옮겨 가는 양분이 실제 생존을 바꿀 만큼 큰지는 과학자들 사이에서도 의견이 갈려요.":"여러 나무 뿌리가 하나의 균사망에 이어질 수 있고, 실험에서 탄소나 화학 신호가 이동한 사례가 보고됐어요."}</p>`,
       r:`‘숲속 인터넷’이라는 비유가 유명하지만, 실제 자연에서 얼마나 큰 힘인지는 아직 다 알려지지 않았어요.`,
       scene:S=>{ const t1=part("plant2Root","t1",-215,0,{hyphae:1,leafCol:"rich",size:1}), hub=part("plant2Soil","hb",0,0,{w:140,d:92,h:88,myco:1,surf:"humus"}), t2=part("plant2Root","t2",215,0,{hyphae:.8,leafCol:"ok",size:.65}); return {B:[t1,hub,t2],L:[under(t1,"큰 나무"),above(hub,S.net?"아직 다 알려지지 않았어요":"공통 균사망 연결",{tone:S.net?"sun":"ok"}),under(t2,"어린 나무")],W:[{...link(t1,hub),flow:S.net?null:go2(1.8,"sun",1)},{...link(hub,t2),flow:S.net?null:go2(1.8,"sun",1)}]}; }},
      {n:"척박한 땅",k:"직접 해보기",h:"양분이 적은 땅일수록 차이가 커요",
       b:`<p>특히 물에 잘 안 녹는 <b>인</b>이 모자란 땅에서는 균근 곰팡이가 있는지 없는지에 따라 묘목의 자람이 크게 갈려요.</p>`,
       c:S=>ctl(picks("땅의 영양","poor",["척박한 땅 (인 부족)","기름진 땅 (인 충분)"],S.poor)+picks("균근 곰팡이","hasM",["없음","있음"],S.hasM))+`<p>묘목 자람 지수 <b>${growM(S)}%</b>. ${!S.poor&&!S.hasM?"인이 부족한데 균사도 없어 묘목이 <b>아주 더디게</b> 자라요.":!S.poor&&S.hasM?"균사가 멀리서 인을 찾아와 척박한 땅에서도 쑥 자라요.":"기름진 땅이라 차이가 작지만, 가뭄 때는 곰팡이가 여전히 도움이 돼요."}</p>`,
       r:`황폐해진 땅에 숲을 되살릴 때 묘목과 알맞은 균근 곰팡이를 함께 심는 방법도 연구해요.`,
       scene:S=>{ const g=growM(S), p=part("plant2Root","rt",-135,0,{hyphae:S.hasM?1:0,size:.48+g*.0052,leafCol:g<50?"p":"rich"}), b=part("bar","gr",165,0,{h:Math.max(12,g*1.75),m:g<50?"bad":g>=90?"green":"acc",grow:1}); return {B:[p,b],L:[under(p,S.hasM?"곰팡이 있음":"곰팡이 없음"),above(b,`자람 ${g}%`,{tone:g<50?"bad":"ok"})],V:[[165,0,190]]}; }},
      {n:"농사에서의 뜻",k:"직접 해보기",h:"밭을 깊이 갈면 곰팡이 그물이 끊겨요",legend:EX,
       b:`<p>땅을 깊이 갈아엎으면 섬세한 균사 그물이 잘리고, 인 비료를 너무 많이 주면 작물이 곰팡이와 거래를 줄여요.</p>`,
       c:S=>ctl(picks("밭 관리 방법","farm",["깊이 갈고 비료 많이","최소로 갈고 덮개 작물"],S.farm))+`<p>${S.farm?"균사 그물이 이어져 가뭄과 양분 부족에 <b>버티는 힘</b>이 좋아져요.":"당장은 편하지만 균사가 끊어져 비료와 물에 더 많이 기대게 돼요."}</p>`,
       r:`다만 작물 종류와 잡초·병해충 사정에 따라 밭을 갈아야 할 때도 있어, 땅에 맞춰 선택해요.`,
       scene:S=>{ const sl=part("plant2Soil","sl",-140,0,{surf:S.farm?"grass":"bare",myco:S.farm?1:0,worms:S.farm?1:0}), rt=part("plant2Root","rt",170,0,{hyphae:S.farm?1:.1,leafCol:S.farm?"rich":"ok"}); return {B:[sl,rt],L:[above(sl,S.farm?"균사망 유지":"균사 끊어짐",{tone:S.farm?"ok":"bad"}),under(sl,S.farm?"최소 경운":"깊이 갈기"),under(rt,"작물")],W:[{...link(sl,rt),tone:S.farm?"road":"cut",flow:S.farm?go2(1.5,"sun",2):null}]}; }},
      {n:"난초와 곰팡이",k:"개념",h:"난초 씨앗은 곰팡이 없이 싹트지 못해요",legend:EX,
       b:`<p><b>난초</b> 씨앗은 먼지처럼 작아서 스스로 싹틀 양분이 거의 없어요. 땅에 떨어진 뒤 알맞은 곰팡이를 만나야 양분을 얻어 싹터요.</p><p>초록 잎이 나와 스스로 광합성을 시작할 때까지 곰팡이가 어린 난초를 키워 줘요.</p>`,
       r:`일부 난초는 다 자란 뒤에도 초록 잎이 없어 평생 곰팡이에게 양분을 얻어 살아요.`,
       scene:()=>{ const sd=part("pack","sd",-230,0,{w:42,d:38,h:34,m:"sun",text:"씨",fs:15}), sl=part("plant2Soil","sl",-10,0,{w:160,d:100,h:104,myco:1,surf:"humus"}), oc=part("plant2Root","oc",215,0,{kind:"orchid",hyphae:.9,size:.78}); return {B:[sd,sl,oc],L:[above(sd,"아주 작은 씨"),under(sl,"양분을 주는 곰팡이"),under(oc,"싹트는 난초")],W:[{...link(sd,sl),flow:go2(1.8,"sun",1)},{...link(sl,oc),flow:go2(1.4,"green",2)}]}; }},
      {n:"경쟁보다 도움",k:"직접 해보기",h:"경쟁만이 아니라 도움도 숲을 키워요",legend:EX,
       b:`<p>자연에는 먹이와 햇빛을 두고 다투는 경쟁도 있지만, 서로 부족한 것을 채워 주는 <b>공생</b>도 숲을 지탱하는 큰 힘이에요.</p>`,
       c:S=>ctl(picks("자연의 짝꿍","pair",PAIR.map(x=>x[0]),S.pair))+`<p>${PAIR[S.pair][1]}</p>`,
       r:`콩 뿌리혹 세균은 4장 ‘돌고 도는 탄소와 질소’에서, 꽃과 벌은 3장 ‘꽃과 씨앗’에서 더 자세히 볼 수 있어요.`,
       scene:S=>{ const a=part("plant2Root","p1",-185,0,{hyphae:S.pair===0?1:0,fruit:S.pair===2?1:0,leafCol:"rich"}), b=S.pair===0?part("plant2Soil","p2",185,0,{myco:1,surf:"humus",w:175,d:105,h:112}):S.pair===1?part("chip","p2",185,0,{m:"sun",text:"N₂",fs:24,w:104,d:104}):part("pack","p2",185,0,{m:"sun",text:"벌",fs:24,w:88,d:76,h:76}); return {B:[a,b],L:[under(a,["나무 뿌리","콩 식물","꽃"][S.pair]),under(b,["균근 곰팡이","뿌리혹 세균","꿀벌"][S.pair]),{id:"tr",x:0,y:0,z:70,dy:-48,text:"서로 도움",tone:"ok"}],W:[{...link(a,b,{off:-18}),flow:go2(1.5,"sun",2)},{...link(b,a,{off:18}),flow:go2(1.5,"green",2)}]}; }}
    ]};
})();

/* ═════════ 6. 설탕이 오가는 길 ═════════ */
const PHLOEM=(()=>{
  const brix=S=>Math.min(16,6+(S.sun?10:5)/Math.sqrt(S.fr));
  const SEA=[
    {n:"여름 (광합성)",leaf:100,root:35,dir:"잎 → 열매 · 뿌리",note:"햇빛이 넉넉해 잎에서 만든 설탕을 자라는 곳으로 보내요."},
    {n:"가을 (저장)",leaf:45,root:95,dir:"잎 → 뿌리 저장",note:"잎이 지기 전에 설탕을 뿌리로 내려보내 녹말로 쌓아 둬요."},
    {n:"겨울 (휴면)",leaf:0,root:90,dir:"이동 거의 멈춤",note:"잎이 떨어져 광합성은 쉬고, 뿌리 창고에 양분을 보관해요."},
    {n:"봄 (새싹)",leaf:25,root:45,dir:"뿌리 → 새싹",note:"아직 잎이 작아서 뿌리 녹말을 설탕으로 풀어 위로 올려요."}
  ];
  return {id:"phloem",title:"설탕이 오가는 길",sub:"잎에서 만든 설탕은 물과는 다른 통로를 따라 열매와 뿌리로 옮겨 가요.",legend:SIM,key:"체관 물관 관다발 자당 설탕 압력 유동설 환상 박피 진딧물 감로 열매 솎기 녹말 저장",
    init:()=>({step:0,tube:1,sea:0,sug:3,grd:0,fr:3,sun:1,mo:1}),
    acts:{},
    goals:[["물관과 체관 구분하기",0],["설탕이 오가는 방향",1],["압력으로 밀어내는 힘",2],["껍질 벗기기와 진딧물",4],["달콤한 열매와 겨울 뿌리 저장",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["선택한 관",S.tube?"체관 (바깥쪽)":"물관 (안쪽)",1],["방향",S.tube?"위 · 아래 모두":"아래 → 위",0]];
      if(s===1) return [["출발 (공급원)",S.sea?"뿌리":"잎",0],["도착 (소비처)",S.sea?"새싹":"열매 · 뿌리",1]];
      if(s===2) return [["잎 쪽 압력",(2+S.sug*2)+"",1],["뿌리 쪽 압력","2",0]];
      if(s===3) return [["물 이동 (물관)","계속 올라감",0],["설탕 이동 (체관)",S.grd?"끊김":"통과",1]];
      if(s===4) return [["체관 속 상태","높은 양압",0],["감로","남은 설탕물",1]];
      if(s===5) return [["열매 수",S.fr+"개",0],["어림 당도 지수",brix(S).toFixed(1),1]];
      const m=SEA[S.mo]; return [["흐름 방향",m.dir,1],["뿌리 저장량",m.root+"%",0]];
    },
    steps:[
      {n:"두 갈래 관",k:"직접 해보기",h:"물길과 설탕길은 서로 다른 관이에요",legend:"오른쪽 관 그림을 직접 눌러도 바뀌어요.",
       b:`<p>줄기 안에는 물을 올리는 <b>물관</b>과 설탕을 옮기는 <b>체관</b>이 따로 있어요. 두 관을 직접 짚어 차이를 살펴봐요.</p>`,
       c:S=>ctl(picks("짚어 볼 관","tube",["물관 (안쪽)","체관 (바깥쪽)"],S.tube))+`<p>${S.tube?"<b>체관</b>은 껍질 바로 안쪽의 살아 있는 관이에요. 체판 구멍을 통해 설탕을 위아래 필요한 곳으로 옮겨요.":"<b>물관</b>은 안쪽의 속 빈 죽은 관이에요. 뿌리에서 잎까지 물을 한 방향으로 끌어 올려요."}</p>`,
       r:`체관 세포 옆에는 동반세포가 붙어 있어 설탕을 싣고 내리는 일을 도와줘요.`,
       scene:S=>{ const bd=part("plant2Tube","bd",-145,0,{kind:"bundle",hl:S.tube?"phloem":"xylem",w:130,d:110,h:158}), mg=part("plant2Tube","mg",155,0,{kind:S.tube?"phloem":"xylem",wide:1,load:.85,w:124,d:104,h:158,hit:["tube",S.tube?0:1]}); return {B:[bd,mg],L:[under(bd,"줄기 단면"),above(mg,S.tube?"체관 (설탕 · 양방향)":"물관 (물 · 위쪽)",{tone:"sun"})],W:[{...link(bd,mg),flow:go2(1.4,S.tube?"sun":"acc")}]}; }},
      {n:"어디서 어디로",k:"직접 해보기",h:"남는 곳에서 필요한 곳으로 흘러요",legend:EX,
       b:`<p>설탕은 만드는 곳(<b>공급원</b>)에서 쓰는 곳(<b>소비처</b>)으로 가요. 그래서 계절에 따라 흐르는 방향이 거꾸로 바뀌기도 해요.</p>`,
       c:S=>ctl(picks("언제인가요?","sea",["여름 (잎 → 열매·뿌리)","이른 봄 (뿌리 → 새싹)"],S.sea))+`<p>${S.sea?"아직 잎이 작아 광합성을 못 해요. 뿌리에 모아 둔 양분이 설탕이 되어 <b>위로</b> 올라가요.":"잎이 햇빛을 받아 설탕이 넉넉해요. 열매와 뿌리로 <b>아래와 옆으로</b> 내려보내요."}</p>`,
       r:`식물은 포도당을 그대로 옮기기보다 물에 잘 녹고 안정적인 설탕(자당) 형태로 바꿔 옮겨요.`,
       scene:S=>{ const p=part("plant2Root","rt",-155,0,{fruit:S.sea?0:1,sugar:S.sea?1:0,leafCol:S.sea?"ok":"rich"}), t=part("plant2Tube","ph",155,0,{kind:"phloem",load:.9,w:116,d:96,h:162}); return {B:[p,t],L:[under(p,S.sea?"뿌리 → 새싹":"잎 → 열매·뿌리"),above(t,S.sea?"위로 올라가요":"아래로 내려가요",{tone:"sun"})],W:[{...link(p,t,{back:S.sea===1}),flow:go2(1.4,"sun",3)}]}; }},
      {n:"미는 힘",k:"직접 해보기",h:"물이 들어와 생긴 압력이 설탕을 밀어요",
       b:`<p>잎에서 체관에 설탕을 많이 넣으면 옆 물관에서 삼투로 물이 들어와 <b>압력</b>이 높아져요. 이 압력이 설탕물을 밀어내요.</p>`,
       c:S=>{ const pt=2+S.sug*2, pb=2; return ctl(range("잎에서 싣는 설탕","sug",S.sug,1,5,1,S.sug+"단계","적음","많음"))+`<p>압력 차가 ${pt} − ${pb} = <b>${pt-pb}</b>만큼 생겨요. ${S.sug>=4?"압력이 세져서 설탕물이 뿌리 쪽으로 힘차게 밀려가요.":"설탕을 더 실어 압력 차가 커지는 모습을 보세요."}</p>`; },
       r:`물관은 위에서 당기는 힘으로, 체관은 눌러 밀어내는 힘으로 흐른다는 점이 정반대예요.`,
       scene:S=>{ const pt=2+S.sug*2, xy=part("plant2Tube","xy",-215,0,{kind:"xylem",wide:1,w:92,d:82,h:150}), ph=part("plant2Tube","ph",-30,0,{kind:"phloem",load:S.sug/5,w:110,d:92,h:150}), b1=part("bar","pt",145,0,{w:58,d:50,h:pt*13,m:"sun",grow:1}), b2=part("bar","pb",245,0,{w:58,d:50,h:26,m:"steel",grow:1}); return {B:[xy,ph,b1,b2],L:[under(xy,"옆 물관"),above(ph,"체관 압력",{tone:"sun"}),above(b1,`잎 쪽 ${pt}`),under(b2,"뿌리 쪽 2")],W:[{...link(xy,ph),flow:go2(1.8-S.sug*.2,"acc",2)}],V:[[245,0,185]]}; }},
      {n:"껍질 벗기기",k:"직접 해보기",h:"나무껍질을 한 바퀴 벗기면 위가 부풀어요",legend:EX,
       b:`<p>체관은 나무껍질 바로 안쪽에 있어요. 줄기 껍질을 한 바퀴 빙 둘러 벗겨 내면 물관과 체관 가운데 어느 쪽이 끊길까요?</p>`,
       c:S=>ctl(picks("줄기 상태","grd",["멀쩡한 줄기","껍질 한 바퀴 벗김"],S.grd))+`<p>${S.grd?"안쪽 물관은 남아 잎은 당장 멀쩡하지만, 체관이 끊겨 설탕이 <b>위쪽에 쌓여 부풀고</b> 뿌리는 굶게 돼요.":"물과 설탕이 각자 길로 막힘없이 오가며 나무 전체가 건강해요."}</p>`,
       r:`과수원에서 아주 좁게만 칼집을 내어 열매 당도를 높이기도 하지만, 넓게 벗기면 나무가 결국 죽어요.`,
       scene:S=>{ const bd=part("plant2Tube","bd",-145,0,{kind:"bundle",girdle:S.grd,hl:S.grd?"phloem":"",w:130,d:110,h:158}), rt=part("plant2Root","rt",165,0,{girdle:S.grd,sugar:S.grd?0:1,leafCol:S.grd?"ok":"rich"}); return {B:[bd,rt],L:[above(bd,S.grd?"체관 끊김 · 위쪽 부풂":"정상 통로",{tone:S.grd?"bad":"ok"}),under(bd,"줄기 단면"),under(rt,S.grd?"뿌리 양분 부족":"뿌리 저장")],W:[{...link(bd,rt),tone:S.grd?"cut":"road",flow:S.grd?null:go2(1.4,"sun",2)}]}; }},
      {n:"진딧물",k:"개념",h:"진딧물은 체관의 압력으로 설탕물을 얻어요",legend:EX,
       b:`<p><b>진딧물</b>은 아주 가느다란 주둥이를 줄기 속 체관에 콕 꽂아요. 체관 안이 높은 압력이라 빨아들이지 않아도 설탕물이 저절로 밀려 나와요.</p><p>진딧물이 다 못 쓰고 내보내는 달콤한 방울을 <b>감로</b>라고 해요. 개미들이 이걸 먹으려 진딧물을 지켜 주기도 해요.</p>`,
       r:`과학자들은 진딧물 주둥이를 통해 식물을 크게 다치게 하지 않고 체관 속 액체를 분석하기도 했어요.`,
       scene:()=>{ const ph=part("plant2Tube","ph",-125,0,{kind:"phloem",aphid:1,load:.95,w:134,d:112,h:168}), dr=part("pack","dr",165,0,{w:72,d:60,h:54,m:"sun",text:"감로",fs:20}); return {B:[ph,dr],L:[above(ph,"체관 + 진딧물",{tone:"sun"}),under(ph,"높은 압력으로 밀림"),under(dr,"달콤한 방울")],W:[{...link(ph,dr),flow:go2(1.2,"sun",3)}]}; }},
      {n:"달콤한 열매",k:"직접 해보기",h:"잎이 넉넉해야 열매가 달아져요",legend:"잎에서 온 설탕을 열매가 나눠 갖는 어림 모형이에요.",
       b:`<p>열매가 달아지는 까닭은 잎에서 만든 설탕이 체관을 타고 모이기 때문이에요. 한 가지에 열매가 너무 많으면 어떻게 될까요?</p>`,
       c:S=>ctl(range("남긴 열매 수","fr",S.fr,1,6,1,S.fr+"개","1개","6개")+picks("햇빛","sun",["흐림 · 그늘","맑은 햇빛"],S.sun))+`<p>열매 하나의 어림 당도 지수는 <b>${brix(S).toFixed(1)}</b>이에요. ${brix(S)>=13?"잎이 만든 설탕이 적은 수의 열매에 모여 아주 달아요.":brix(S)>=10?"적당히 달콤해요.":"나눠 먹을 열매가 많거나 햇빛이 부족해 당도가 낮아요."}</p>`,
       r:`과수원에서 작은 열매를 미리 따내는 ‘열매 솎기’는 남은 열매에 설탕을 모아 주기 위해서예요.`,
       scene:S=>{ const bx=brix(S), p=part("plant2Root","rt",-195,0,{fruit:1,leafCol:S.sun?"rich":"ok"}), fs=seq(S.fr,i=>part("pack","f"+i,-20+(i%3)*46,-30+Math.floor(i/3)*60,{w:34,d:30,h:28,m:bx>=13?"sun":bx>=10?"card":"steel"})), b=part("bar","bx",215,0,{h:Math.max(12,bx*10.5),m:bx>=13?"sun":bx>=10?"acc":"steel",grow:1}); return {B:[p,...fs,b],L:[under(p,S.sun?"맑은 잎":"그늘진 잎"),above(b,`당도 ${bx.toFixed(1)}`,{tone:bx>=13?"sun":"mute"})],W:[{...link(p,fs[0]),flow:go2(S.sun?1.2:2.4,"sun",2)}],V:[[215,0,185]]}; }},
      {n:"겨울 창고",k:"직접 해보기",h:"가을에 뿌리에 모아 두고 봄에 꺼내 써요",
       b:`<p>낙엽수는 겨울을 나기 전에 설탕을 뿌리와 줄기로 보내 <b>녹말</b>로 저장해요. 봄이 오면 다시 설탕으로 바꿔 새싹을 피워요.</p>`,
       c:S=>{ const m=SEA[S.mo]; return ctl(picks("계절 고르기","mo",SEA.map(x=>x.n.split(" ")[0]),S.mo))+`<p><b>${m.dir}</b>. ${m.note}</p>`; },
       r:`고구마와 당근이 달고 든든한 까닭은 식물이 다음 계절을 위해 뿌리에 저장해 둔 양분이기 때문이에요.`,
       scene:S=>{ const m=SEA[S.mo], p=part("plant2Root","rt",-145,0,{sugar:m.root>=60?1:0,leafCol:S.mo===2?"wilt":S.mo===1?"n":"rich",size:S.mo===2?.7:.95}), st=part("bar","st",165,0,{h:Math.max(12,m.root*1.75),m:"sun",grow:1}); return {B:[p,st],L:[under(p,m.n),above(st,`뿌리 창고 ${m.root}%`,{tone:"sun"})],W:[{...link(p,st,{back:S.mo===3}),flow:S.mo===2?null:go2(1.4,S.mo===3?"green":"sun",2)}],V:[[165,0,190]]}; }}
    ]};
})();
