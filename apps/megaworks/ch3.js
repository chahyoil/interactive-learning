"use strict";
/* ═════════ 3장 곡식을 실어 나르는 길 ═════════ */
(()=>{
  const WTR=["#8fd0f5","#53a5db","#357eb3"], DRK=["#7a5a3a","#5b4027","#3e2b19"], EARTH=["#d9be95","#b59363","#8f6f44"];
  const miniBoat=(x0,y0,z0,bw,bd,bh,cargo=2,bad=0)=>{
    const m=bad?MAT.bad:MAT.card, x1=x0+bw, y1=y0+bd, z1=z0+bh;
    let s=pg([[x0+bw*.08,y1,z0],[x1-bw*.14,y1,z0],[x1,y1-bd*.18,z1],[x0,y1,z1]],m[1])
      +pg([[x1-bw*.14,y1,z0],[x1-bw*.14,y0,z0],[x1,y0+bd*.18,z1],[x1,y1-bd*.18,z1]],m[2])
      +pg([[x0,y0,z1],[x1,y0+bd*.18,z1],[x1,y1-bd*.18,z1],[x0,y1,z1]],m[0])
      +pg([[x0+bw*.12,y0+bd*.16,z1],[x1-bw*.22,y0+bd*.22,z1],[x1-bw*.22,y1-bd*.22,z1],[x0+bw*.12,y1-bd*.16,z1]],"#6e4d2c",NOL);
    for(let i=0;i<cargo;i++) s+=cube(x0+bw*(.18+i*.19),y0+bd*.22,z1-2,bw*.16,bd*.56,bh*.62,MAT.sun);
    return s;
  };
  const wheel=(cx,y,cz,r)=>{
    const ptsA=seq(12,i=>{ const a=i*Math.PI/6; return [cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]; });
    let s=pg(ptsA,"#8a633b");
    const ptsB=seq(12,i=>{ const a=i*Math.PI/6; return [cx+Math.cos(a)*r*.68,y,cz+Math.sin(a)*r*.68]; });
    s+=pg(ptsB,"#d9c7aa",'class="k"');
    for(let i=0;i<4;i++){ const a=i*Math.PI/4; s+=line([[cx-Math.cos(a)*r*.82,y,cz-Math.sin(a)*r*.82],[cx+Math.cos(a)*r*.82,y,cz+Math.sin(a)*r*.82]],"#5b4027",1.6); }
    return s;
  };

  // 1) 곡식 배 / 조운선
  ART.megaworks3Boat=(w,d,h,o)=>{
    const m=o.st==="off"?MAT.off:MAT[o.m||"card"], cargo=o.cargo??3, bh=o.sail?Math.min(24,h*.36):Math.min(26,h*.5);
    let s="";
    if(o.water!==0){
      s+=onT(-6,-6,w+12,d+12,1,"rgba(83,165,219,.34)",NOL);
      s+=line([[w*.08,d+4,1],[w*.38,d+4,1]],"rgba(255,255,255,.75)",1.5)+line([[w*.56,d+5,1],[w*.86,d+5,1]],"rgba(255,255,255,.75)",1.5);
    }
    const z0=3, z1=z0+bh;
    // 선체
    s+=pg([[w*.06,d,z0],[w*.84,d,z0],[w,d*.82,z1],[0,d,z1]],m[1]);
    s+=pg([[w*.84,d,z0],[w*.84,d*.12,z0],[w,d*.22,z1],[w,d*.82,z1]],m[2]);
    s+=pg([[0,0,z1],[w*.84,0,z1],[w,d*.22,z1],[w,d*.82,z1],[w*.84,d,z1],[0,d,z1]],m[0]);
    s+=pg([[w*.08,d*.14,z1],[w*.8,d*.14,z1],[w*.9,d*.28,z1],[w*.9,d*.72,z1],[w*.8,d*.86,z1],[w*.08,d*.86,z1]],"#7c5b37",NOL);
    // 곡식 가마니
    const n=Math.min(6,Math.max(0,cargo));
    for(let i=0;i<n;i++){
      const rowI=Math.floor(i/3), colI=i%3;
      s+=cube(w*(.24+colI*.17),d*(.2+rowI*.32),z1-1,w*.15,d*.28,Math.min(12,bh*.55),MAT.sun);
    }
    // 선실 또는 돛
    if(o.sail){
      s+=cube(w*.06,d*.2,z1,w*.16,d*.6,bh*.72,DRK);
      const mx=w*.56, my=d*.5, topZ=h*.96;
      s+=line([[mx,my,z1],[mx,my,topZ]],"#4e3620",2.6);
      s+=pg([[mx,my-d*.36,z1+bh*.35],[mx+w*.14,my-d*.28,topZ*.92],[mx+w*.14,my+d*.34,topZ*.92],[mx,my+d*.36,z1+bh*.35]],"#fbf6ea");
      for(let k=1;k<=3;k++){
        const f=k/4, zz=z1+bh*.35+(topZ*.92-z1-bh*.35)*f, xx=mx+w*.14*f;
        s+=line([[xx,my-d*.33,zz],[xx,my+d*.34,zz]],"#b59363",1.3);
      }
    } else {
      s+=cube(w*.06,d*.18,z1,w*.18,d*.64,bh*.78,DRK);
    }
    if(o.st==="bad") s+=ico("x","S",w*.52,d*.5,h*.65,36,"#ff6b57",4.2);
    return s;
  };
  SIZE.megaworks3Boat=[96,48,54];

  // 2) 곡식·돌 수레
  ART.megaworks3Cart=(w,d,h,o)=>{
    const m=o.st==="off"?MAT.off:MAT[o.m||"card"], cargo=o.cargo??2, kind=o.kind||"grain";
    let s="";
    // 뒷바퀴 힌트
    s+=wheel(w*.42,d*.14,13,12);
    // 끌채
    s+=line([[w*.74,d*.28,17],[w,d*.28,15]],"#5b4027",2.4)+line([[w*.74,d*.72,17],[w,d*.72,15]],"#5b4027",2.4);
    // 수레 틀
    s+=cube(w*.1,d*.16,13,w*.66,d*.68,12,m);
    s+=onF(w*.14,15,w*.58,8,d*.84,"rgba(60,38,18,.22)",NOL);
    // 짐
    const cm=kind==="stone"?MAT.steel:kind==="supply"?MAT.bad:MAT.sun;
    const n=Math.min(4,Math.max(0,cargo));
    for(let i=0;i<n;i++){
      const rI=Math.floor(i/2), cI=i%2;
      s+=cube(w*(.16+cI*.27),d*(.22+rI*.3),25,w*.24,d*.26,12,cm);
    }
    // 앞바퀴
    s+=wheel(w*.42,d*.88,13,13);
    if(o.st==="bad") s+=ico("x","S",w*.45,d*.5,h*.66,34,"#ff6b57",4.2);
    return s;
  };
  SIZE.megaworks3Cart=[86,52,52];

  // 3) 갑문·운하·비탈길 단면
  ART.megaworks3Lock=(w,d,h,o)=>{
    const kind=o.kind||"lock";
    let s="";
    if(kind==="canal"){
      const cw=Math.max(.34,Math.min(.82,o.cw??.58)), lv=Math.max(.12,Math.min(.88,o.lv??.6)), draft=Math.max(.12,Math.min(.62,o.draft??.3));
      const xL=w*(.5-cw/2), xR=w*(.5+cw/2), bL=xL+w*.08, bR=xR-w*.08, bedZ=14, bankZ=h*.84, watZ=bedZ+(bankZ-bedZ)*lv;
      // 바닥 흙
      s+=cube(0,0,0,w,d,bedZ,EARTH);
      // 왼쪽 제방 (사다리꼴)
      s+=pg([[0,0,bankZ],[xL,0,bankZ],[xL,d,bankZ],[0,d,bankZ]],MAT.green[0]);
      s+=pg([[0,d,bankZ],[xL,d,bankZ],[bL,d,bedZ],[0,d,bedZ]],EARTH[1]);
      s+=pg([[xL,0,bankZ],[bL,0,bedZ],[bL,d,bedZ],[xL,d,bankZ]],EARTH[2]);
      // 물
      const wL=bL-(bL-xL)*lv, wR=bR+(xR-bR)*lv;
      s+=pg([[wL,0,watZ],[wR,0,watZ],[wR,d,watZ],[wL,d,watZ]],WTR[0]);
      s+=pg([[wL,d,watZ],[wR,d,watZ],[bR,d,bedZ],[bL,d,bedZ]],"rgba(53,126,179,.78)");
      // 배 단면
      if(o.boatAt!==-1){
        const bW=Math.min(w*.24,(wR-wL)*.68), keelZ=Math.max(bedZ+1,watZ-(bankZ-bedZ)*draft), hit=watZ-(bankZ-bedZ)*draft<=bedZ+3;
        s+=miniBoat(w*.5-bW/2,d*.22,keelZ,bW,d*.56,Math.max(12,(bankZ-bedZ)*draft+8),o.cargo??2,hit||o.st==="bad");
        if(hit) s+=line([[w*.38,d,bedZ+2],[w*.62,d,bedZ+2]],"#ff5247",3.2);
      }
      // 오른쪽 제방
      s+=pg([[xR,0,bankZ],[w,0,bankZ],[w,d,bankZ],[xR,d,bankZ]],MAT.green[0]);
      s+=pg([[xR,d,bankZ],[w,d,bankZ],[w,d,bedZ],[bR,d,bedZ]],EARTH[1]);
      s+=pg([[w,0,bankZ],[w,d,bankZ],[w,d,bedZ],[w,0,bedZ]],EARTH[2]);
      return s;
    }
    if(kind==="ramp"){
      const loZ=h*.3, hiZ=h*.76, x1=w*.26, x2=w*.74;
      s+=cube(0,0,0,w,d,10,MAT.steel);
      // 뒤 벽
      s+=cube(0,0,10,w,d*.18,h*.82,MAT.steel);
      // 아래 물
      s+=cube(0,d*.18,10,x1,d*.68,loZ-10,WTR);
      // 경사로 둑
      s+=pg([[x1,d*.18,loZ],[x2,d*.18,hiZ],[x2,d*.86,hiZ],[x1,d*.86,loZ]],EARTH[0]);
      s+=pg([[x1,d*.86,loZ],[x2,d*.86,hiZ],[x2,d*.86,10],[x1,d*.86,10]],EARTH[1]);
      // 위 물
      s+=cube(x2,d*.18,10,w-x2,d*.68,hiZ-10,WTR);
      // 끌려 올라가는 배 + 밧줄
      const bx=w*.38, bz=(loZ+hiZ)/2-2;
      s+=miniBoat(bx,d*.28,bz,w*.22,d*.46,18,2,o.st==="bad");
      s+=line([[bx+w*.2,d*.5,bz+14],[x2+w*.08,d*.5,hiZ+14]],"#5b4027",2.2);
      // 앞쪽 낮은 턱
      s+=cube(0,d*.86,10,w,d*.14,12,MAT.steel);
      return s;
    }
    // 기본: 갑문 단면 (lock)
    const lo=o.lo??.26, hi=o.hi??.8, lv=o.lv??lo, g1=o.g1||0, g2=o.g2||0, boatAt=o.boatAt??1;
    const x1=w*.28, x2=w*.72, baseZ=12, maxH=h*.84, zLo=baseZ+maxH*lo, zLv=baseZ+maxH*lv, zHi=baseZ+maxH*hi;
    // 바닥과 뒤 석축 벽
    s+=cube(0,0,0,w,d,baseZ,MAT.steel);
    s+=cube(0,0,baseZ,w,d*.2,h*.86,MAT.steel);
    for(let i=0;i<5;i++) s+=line([[w*(.1+i*.2),d*.2,baseZ],[w*(.1+i*.2),d*.2,h*.86]],"rgba(35,33,29,.22)",1);
    // 아래 수로 물 (왼쪽)
    s+=cube(0,d*.2,baseZ,x1-2,d*.66,zLo-baseZ,WTR);
    // 갑문 칸 물 (가운데)
    s+=cube(x1+2,d*.2,baseZ,x2-x1-4,d*.66,zLv-baseZ,WTR);
    // 위 수로 물 (오른쪽)
    s+=cube(x2+2,d*.2,baseZ,w-x2-2,d*.66,zHi-baseZ,WTR);
    // 물 흐름 표시
    if(o.flowIn) s+=line([[x2+14,d*.52,zHi-6],[x2-18,d*.52,zLv+10],[x2-34,d*.52,zLv+2]],"#fff",2.8);
    if(o.flowOut) s+=line([[x1+14,d*.52,zLv-4],[x1-14,d*.52,zLo+8],[x1-30,d*.52,zLo+2]],"#fff",2.8);
    // 배 (수위에 맞춰 배치)
    if(boatAt>=0){
      const pos=[[w*.03,zLo-5],[w*.38,zLv-5],[w*.75,zHi-5]][boatAt];
      s+=miniBoat(pos[0],d*.28,pos[1],w*.22,d*.46,18,o.cargo??2,o.st==="bad");
    }
    // 아래 문 (g1) & 위 문 (g2)
    s+=g1?cube(x1-4,d*.18,baseZ,8,d*.14,h*.78,DRK):cube(x1-4,d*.2,baseZ,8,d*.68,h*.78,DRK);
    s+=g2?cube(x2-4,d*.18,baseZ,8,d*.14,h*.84,DRK):cube(x2-4,d*.2,baseZ,8,d*.68,h*.84,DRK);
    // 앞쪽 단면 유리/낮은 턱
    s+=cube(0,d*.86,baseZ,w,d*.14,12,MAT.steel);
    return s;
  };
  SIZE.megaworks3Lock=[310,104,132];
})();

/* ───────── 1. 수나라 대운하 ───────── */
const SUICANAL=(()=>{
  const SEGS=[
    ["옛 물길만",450,"강과 짧은 운하가 따로 떨어져 있어 갈아타야 해요."],
    ["통제거 잇기",1150,"낙양에서 화이허까지 이어 남쪽 물길과 닿았어요."],
    ["영제거 잇기",1950,"북쪽 변방(탁군)까지 배가 올라갈 수 있게 됐어요."],
    ["강남하까지 연결",2500,"강남(항저우)에서 북쪽 끝까지 한 줄로 이어졌어요."]
  ];
  const CART_SPD=25, BOAT_SPD=[55,30], CART_CAP=0.5, BOAT_CAP=25;
  const days=(dist,mode,flow)=>mode===0?dist/CART_SPD:dist/BOAT_SPD[flow];
  const soilKm=(cw,cd)=>{ const bot=Math.max(4,cw-cd*3); return ((cw+bot)/2)*cd*1000; };
  const SEASONS=[["갈수기",1.3],["평상시",2.1],["장마철",2.8]];
  const draft=tons=>0.6+tons*0.025;
  return {
    id:"sui-canal",title:"수나라 대운하",sub:"남쪽의 곡식을 북쪽 수도와 변방까지 배로 실어 나른 큰 물길이에요.",legend:EX,
    key:"수나라 대운하 통제거 영제거 강남하 황허 장강 수심 사다리꼴",
    init:()=>({step:0,seg:3,cross:1,dist:600,flow:0,cw:28,cd:3,tons:30,season:1}),
    goals:[["남쪽 곡식과 북쪽 수요",0],["옛 물길을 이어 만든 운하",1],["동서 강을 남북으로 잇기",2],["육로와 수로의 속도·적재량",3],["사다리꼴 단면과 수심",4],["운하가 뒤 시대에 남긴 것",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["곡식 산지","남쪽(강남)",0],["필요한 곳","북쪽 수도·군대",1]];
      if(s===1) return [["이어진 길이",`약 ${num(SEGS[S.seg][1])}km`,1],["상태",S.seg===3?"남북 관통":"부분 연결",0]];
      if(s===2) return [["운하 상태",S.cross?"남북 연결":"끊김",1],["짐 옮겨 싣기",S.cross?"안 해요":"강마다 필요",0]];
      if(s===3) return [["수레",`${num1(days(S.dist,0,0))}일`,0],["배",`${num1(days(S.dist,1,S.flow))}일 · 수레 50대분`,1]];
      if(s===4){ const v=soilKm(S.cw,S.cd); return [["1km 흙 부피",`${big(v)} m³`,1],["예시 작업량",`${big(v/2)}명·일`,0]]; }
      if(s===5){ const d=draft(S.tons), wd=SEASONS[S.season][1]; return [["배 잠김(흘수)",`${d.toFixed(2)}m`,1],["운하 수심",`${wd.toFixed(1)}m`,d>=wd-.15?1:0]]; }
      return [["완성 시기","7세기 초",0],["쓰인 기간","뒤 왕조까지 수백 년",1]];
    },
    steps:[
      {n:"왜 팠을까",k:"개념",h:"곡식은 남쪽에, 쓸 곳은 북쪽에 있어요",
       b:`<p>7세기 초 수나라의 곡식 창고는 따뜻한 <b>남쪽(강남)</b>에 넉넉했어요. 반면 황제가 사는 수도와 북쪽 변방의 군대는 모두 북쪽에 모여 있었어요.</p><p>수레로만 나르면 소와 일꾼이 길 위에서 곡식을 먹어 버려요. 그래서 물길을 잇기로 했어요.</p>`,
       r:`물이 있으면 무거운 곡식을 적은 힘으로 멀리 옮길 수 있어요. 대운하는 정치와 군사, 경제를 잇는 길이었어요.`,
       scene:()=>{
         const np=part("pad","np",-160,-80,{w:170,d:120,h:8,m:"card"}), sp=part("pad","sp",160,80,{w:170,d:120,h:8,m:"green"});
         const cap=part("tower","cap",-180,-90,{z:8,w:72,d:64,h:96,m:"navy",icon:"crown"});
         const cr=part("crowd","mil",-105,-55,{z:8,w:76,d:60,h:36,n:6});
         const gr=part("pack","gr",135,70,{z:8,w:46,d:42,h:34,m:"sun",text:"곡식"});
         const bt=part("megaworks3Boat","bt",195,95,{z:8,w:82,d:42,h:44,cargo:4});
         return {B:[np,sp,cap,cr,gr,bt],L:[above(cap,"북쪽 수도·군대",{tone:"sun"}),under(sp,"남쪽 곡식 창고",{tone:"ok"})],W:[{p:[[-70,-30,10],[70,30,10]],tone:"cut"}]};
       }},
      {n:"물길 잇기",k:"직접 해보기",h:"옛 물길을 넓히고 이어 하나로 만들었어요",
       b:`<p>수나라 대운하는 처음부터 맨땅을 다 판 게 아니에요. 옛날부터 있던 짧은 수로와 강을 <b>넓히고 이어</b> 남북을 관통했어요.</p>`,
       c:S=>ctl(picks("어디까지 이을까요?","seg",SEGS.map(x=>x[0]),S.seg))+`<p>이어진 길이 예시: <b>약 ${num(SEGS[S.seg][1])}km</b>. ${SEGS[S.seg][2]}</p>`,
       r:`7세기 초에 통제거·영제거·강남하 등이 차례로 이어졌어요. 구간별 길이는 기준에 따라 조금씩 다르게 추산해요.`,
       scene:S=>{
         const mp=part("pad","mp",0,0,{w:460,d:280,h:8,m:"pad"});
         const c0=part("tower","c0",-150,-95,{z:8,w:56,d:50,h:66,m:"navy"}); // 탁군(북)
         const c1=part("tower","c1",-120,10,{z:8,w:62,d:54,h:76,m:"acc",icon:"crown"}); // 낙양
         const c2=part("pack","c2",50,55,{z:8,w:44,d:38,h:32,m:"sun"}); // 화이허 부근
         const c3=part("tower","c3",170,90,{z:8,w:58,d:52,h:64,m:"green"}); // 항저우(남)
         const W=[
           {p:[[-210,-25,10],[200,-25,10]],tone:"mute"},
           {p:[[-200,85,10],[210,85,10]],tone:"mute"},
           {...link(c1,c2,{z:10}),tone:S.seg>=1?"acc":"mute",flow:S.seg>=1?go2(1.8,"sun",2):null},
           {...link(c1,c0,{z:10}),tone:S.seg>=2?"acc":"mute",flow:S.seg>=2?go2(1.8,"sun",2):null},
           {...link(c2,c3,{z:10}),tone:S.seg>=3?"acc":"mute",flow:S.seg>=3?go2(1.8,"sun",2):null}
         ];
         return {B:[mp,c0,c1,c2,c3],L:[above(c0,"북쪽(탁군)",{tone:"mute"}),above(c1,"낙양(중심)"),under(c2,"옛 수로",{tone:"mute"}),under(c3,"남쪽(강남)",{tone:"ok"})],W};
       }},
      {n:"가로와 세로",k:"직접 해보기",h:"동서로 흐르는 큰 강을 남북으로 이어요",
       b:`<p>황허와 장강 같은 큰 강은 대부분 <b>서쪽에서 동쪽</b>으로 흘러요. 강 사이를 세로로 잇지 않으면 배가 남북으로 오갈 수 없어요.</p>`,
       c:S=>ctl(picks("물길 모양","cross",["동서 강만 있음","남북 운하로 잇기"],S.cross))+`<p>${S.cross?"세로 운하가 큰 강들을 꿰어 <b>배 한 척이 갈아타지 않고</b> 남북을 오가요.":"강마다 짐을 내려 수레로 옮긴 뒤 다음 강 배에 다시 실어야 해요."}</p>`,
       r:`자연 지형은 동서로 열려 있었지만, 제국이 필요로 한 곡식 흐름은 남북 방향이었어요.`,
       scene:S=>{
         const r1=part("pad","r1",0,-115,{w:440,d:36,h:6,m:"acc"}), r2=part("pad","r2",0,0,{w:440,d:36,h:6,m:"acc"}), r3=part("pad","r3",0,115,{w:440,d:36,h:6,m:"acc"});
         const B=[r1,r2,r3], W=[];
         if(S.cross){
           const cn=part("pad","cn",0,0,{z:2,w:42,d:260,h:6,m:"teal"});
           const b1=part("megaworks3Boat","b1",0,-58,{z:8,w:72,d:38,h:40,cargo:4});
           const b2=part("megaworks3Boat","b2",0,58,{z:8,w:72,d:38,h:40,cargo:4});
           B.push(cn,b1,b2);
           W.push({p:[[0,120,10],[0,-120,10]],tone:"sun",flow:go2(2,"sun",3)});
         } else {
           const b1=part("megaworks3Boat","b1",-90,115,{z:6,w:72,d:38,h:40,cargo:4});
           const ct=part("megaworks3Cart","ct",40,56,{z:0,w:66,d:42,h:42,cargo:2});
           const b2=part("megaworks3Boat","b2",110,-115,{z:6,w:72,d:38,h:40,cargo:2});
           B.push(b1,ct,b2);
           W.push({p:[[0,95,8],[0,-95,8]],tone:"cut"});
         }
         return {B,L:[{id:"l1",x:-190,y:-115,z:6,dy:-26,text:"황허(동서)",tone:"mute"},{id:"l2",x:-190,y:115,z:6,dy:28,text:"장강(동서)",tone:"mute"},{id:"l3",x:140,y:0,z:12,dy:-26,text:S.cross?"남북 운하 관통":"강마다 짐 하역",tone:S.cross?"ok":"bad"}],W};
       }},
      {n:"걸리는 날",k:"직접 해보기",h:"수레와 배의 이동 날수",legend:SIM,
       b:`<p>수레 하루 25km, 배는 순류 55km·역류 30km 예시예요. 배 1척은 수레 50대 짐을 실어요.</p>`,
       c:S=>ctl(range("거리","dist",S.dist,200,1200,100,num(S.dist)+"km","200km","1,200km")+picks("배 방향","flow",["순류","역류"],S.flow))+`<p>수레 <b>${num1(days(S.dist,0,0))}일</b>, 배 <b>${num1(days(S.dist,1,S.flow))}일</b>. ${S.flow?"거슬러도 50대분을 한 번에 실어요.":"날수도 반 이하, 짐도 50배예요."}</p>`,
       r:`거슬러 갈 때는 둑에서 줄로 배를 끌었어요. 속도와 적재량은 예시예요.`,
       scene:S=>{
         const dc=days(S.dist,0,0), db=days(S.dist,1,S.flow);
         const ct=part("megaworks3Cart","ct",-160,-75,{cargo:2}), bt=part("megaworks3Boat","bt",-160,75,{cargo:5});
         const bc=part("bar","bc",110,-75,{w:64,d:54,h:Math.max(10,dc*3.5),m:"bad",grow:1});
         const bb=part("bar","bb",110,75,{w:64,d:54,h:Math.max(10,db*3.5),m:"acc",grow:1});
         return {B:[ct,bt,bc,bb],L:[above(ct,"수레 (0.5톤)"),under(bt,"배 (25톤)"),above(bc,`수레 ${num1(dc)}일`,{tone:"bad"}),above(bb,`배 ${num1(db)}일`,{tone:"sun"})],W:[{...link(ct,bc),flow:go2(2.6,"bad",2)},{...link(bt,bb),flow:go2(S.flow?2.1:1.2,"sun",2)}],V:[[110,-75,180]]};
       }},
      {n:"폭과 깊이",k:"직접 해보기",h:"운하 단면은 사다리꼴로 파요",legend:SIM,
       b:`<p>흙벽을 수직으로 파면 무너져 위가 넓은 <b>사다리꼴</b>로 파요. 폭과 깊이에 따른 흙 부피를 봐요.</p>`,
       c:S=>{ const v=soilKm(S.cw,S.cd); return ctl(range("운하 윗폭","cw",S.cw,15,45,3,S.cw+"m","15m","45m")+range("깊이","cd",S.cd,2,5,0.5,S.cd+"m","2m","5m"))+`<p>1km마다 흙 <b>${big(v)} m³</b>. 1인 하루 2m³ 예시로 <b>${big(v/2)}명·일</b>이 들어요.</p>`; },
       r:`큰 배 두 척이 교차할 폭과 깊이를 확보하려면 막대한 흙을 파내야 했어요.`,
       scene:S=>{
         const lk=part("megaworks3Lock","sec",-95,0,{kind:"canal",w:250,d:94,h:116,cw:(S.cw-5)/48,lv:.2+S.cd*.13,draft:.25,cargo:3});
         const v=soilKm(S.cw,S.cd), sb=part("bar","soil",215,0,{w:70,d:62,h:Math.max(12,v/1100),m:"card",grow:1});
         return {B:[lk,sb],L:[above(lk,`윗폭 ${S.cw}m · 깊이 ${S.cd}m`,{tone:"mute"}),under(sb,`흙 ${big(v)}m³`,{tone:"sun"})],V:[[215,0,180]]};
       }},
      {n:"수심 맞추기",k:"직접 해보기",h:"짐이 많을수록 배가 깊이 잠겨요",legend:SIM,
       b:`<p>곡식을 많이 실으면 배 잠김(<b>흘수</b>)이 커져요. 가뭄으로 물이 얕아지면 바닥에 걸려요.</p>`,
       c:S=>{ const d=draft(S.tons), wd=SEASONS[S.season][1], hit=d>=wd-.15; return ctl(range("실은 곡식","tons",S.tons,10,60,5,S.tons+"톤","10톤","60톤")+picks("계절 수심","season",SEASONS.map(x=>x[0]),S.season))+`<p>잠김 <b>${d.toFixed(2)}m</b> 대 수심 <b>${wd.toFixed(1)}m</b>. ${hit?"<b>바닥에 닿을 위험!</b> 짐을 줄여야 해요.":"여유가 있어 무사히 지나가요."}</p>`; },
       r:`갈수기에는 수문을 닫아 물을 가두거나 바닥 흙을 퍼내는 준설을 이어 갔어요.`,
       scene:S=>{
         const d=draft(S.tons), wd=SEASONS[S.season][1], hit=d>=wd-.15;
         const lk=part("megaworks3Lock","dep",0,0,{kind:"canal",w:310,d:104,h:136,cw:.58,lv:wd/3.2,draft:d/3.2,cargo:Math.ceil(S.tons/10),st:hit?"bad":"ok"});
         return {B:[lk],L:[above(lk,hit?"바닥에 걸려요!":`여유 ${(wd-d).toFixed(2)}m`,{tone:hit?"bad":"ok"}),under(lk,`${SEASONS[S.season][0]} 수심 ${wd.toFixed(1)}m`)]};
       }},
      {n:"남긴 것",k:"개념",h:"수나라가 끝난 뒤에도 길은 오래 남았어요",
       b:`<p>수나라는 대운하를 완성한 지 얼마 안 되어 막을 내렸지만, 물길은 그대로 남아 뒤이은 <b>당나라와 송나라</b>의 경제 대동맥이 됐어요.</p><p>남쪽의 풍부한 곡식과 물자가 북쪽으로 이어지며 큰 제국을 하나로 묶는 바탕이 됐어요.</p>`,
       r:`큰 공사는 만든 시대의 큰 부담과 뒤 시대의 긴 이익이 엇갈리기도 해요. 3장 끝 레슨에서 이 평가를 더 깊이 살펴봐요.`,
       scene:()=>{
         const sT=part("tower","st",-220,40,{w:76,d:68,h:90,m:"green"}), nT=part("tower","nt",220,-40,{w:84,d:74,h:118,m:"acc",icon:"crown"});
         const bt1=part("megaworks3Boat","b1",-40,10,{cargo:5,m:"card"}), bt2=part("megaworks3Boat","b2",60,-15,{cargo:4,m:"card"});
         const pk=part("pack","pk",-220,-90,{w:50,d:44,h:34,m:"sun",text:"세곡"});
         return {B:[sT,pk,bt1,bt2,nT],L:[under(sT,"남쪽 곡식 산지"),above(bt1,"수백 년 이어진 물길",{tone:"sun"}),under(nT,"당·송의 수도")],W:[{...link(sT,nT),tone:"acc",flow:go2(1.8,"sun",3)}]};
       }}
    ]
  };
})();

/* ───────── 2. 조운 비용 계산 ───────── */
const CANALCOST=(()=>{
  const GRAIN_VAL=100; // 곡식 1섬 = 100냥 예시
  const cartCost=(dist,rough)=>dist/100*(rough?35:22);
  const boatCost=(dist,rough)=>dist/100*(rough?5:4);
  const DISTS=[100,200,300,400,500,600,700,800];
  const crew=cap=>Math.round(4+cap/150);
  const arrived=(loss,guard)=>{ const r=guard?loss*.55:loss; return Math.max(0,1000*(1-r/100)); };
  const trips=(trip,ice)=>{ const rd=Math.round(trip/50+trip/30)+14, op=ice?270:360; return {rd,n:Math.max(1,Math.floor(op/rd))}; };
  const payback=(vol,build)=>{ const net=vol-30; return {net,yrs:net>0?build/net:999}; };
  return {
    id:"canal-cost",title:"조운 비용 계산",sub:"곡식을 얼마나 멀리, 어떤 탈것으로 나르느냐에 따라 값이 크게 달라져요.",legend:SIM,
    key:"조운 비용 수레 배 거리 손실률 왕복 건설비 회수 기간",
    init:()=>({step:0,dist:300,rough:0,d2:4,bcap:500,loss:14,guard:0,trip:600,ice:1,vol:150,build:400}),
    goals:[["배와 수레의 1섬당 비용",0],["거리에 따라 역전되는 값",1],["배 한 척의 적재량과 일꾼",2],["길에서 줄어드는 곡식",3],["한 해 왕복 횟수 계산",4],["운하 건설비 회수 기간",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["수레 비용",`${num(cartCost(S.dist,S.rough))}냥`,0],["배 비용",`${num(boatCost(S.dist,S.rough))}냥`,1]];
      if(s===1){ const d=DISTS[S.d2]; return [["거리",d+"km",0],["수레/곡식값",`${num(cartCost(d,0))}%`,cartCost(d,0)>=100?1:0],["배/곡식값",`${num(boatCost(d,0))}%`,1]]; }
      if(s===2) return [["필요한 수레",`${num(S.bcap/5)}대`,0],["배 사공",`${crew(S.bcap)}명`,1]];
      if(s===3){ const a=arrived(S.loss,S.guard); return [["도착 곡식",`${num(a)}섬`,1],["사라진 양",`${num(1000-a)}섬`,0]]; }
      if(s===4){ const t=trips(S.trip,S.ice); return [["1회 왕복",`${t.rd}일`,0],["한 해 왕복",`${t.n}번`,1]]; }
      if(s===5){ const p=payback(S.vol,S.build); return [["해마다 절약",`${num(p.net)}만 냥`,0],["본전 회수",`약 ${num1(p.yrs)}년`,1]]; }
      return [["모든 수치","원리용 예시 값",0]];
    },
    steps:[
      {n:"배와 수레",k:"직접 해보기",h:"곡식 한 섬을 옮기는 데 드는 비용",
       b:`<p>곡식 1섬 값이 100냥이라고 해 봐요. 같은 거리를 갈 때 <b>수레</b>와 <b>배</b>의 운반비는 얼마나 다를까요?</p>`,
       c:S=>{ const cc=cartCost(S.dist,S.rough), bc=boatCost(S.dist,S.rough); return ctl(range("거리","dist",S.dist,50,600,50,S.dist+"km","50km","600km")+picks("길 상태","rough",["평탄한 길","험한 산길"],S.rough))+`<p>수레는 <b>${num(cc)}냥</b>, 배는 <b>${num(bc)}냥</b>이에요. 배가 약 <b>${num1(cc/bc)}배</b> 더 싸요. ${cc>=100?"수레는 운반비가 곡식 값(100냥)을 넘었어요!":""}</p>`; },
       r:`땅길은 바퀴 마찰과 소·일꾼이 먹는 밥값이 쌓여요. 물길은 마찰이 작아 한 번에 많이 싣기에 훨씬 유리해요.`,
       scene:S=>{
         const cc=cartCost(S.dist,S.rough), bc=boatCost(S.dist,S.rough);
         const ct=part("megaworks3Cart","ct",-150,-75,{cargo:2,st:cc>=100?"bad":"ok"}), bt=part("megaworks3Boat","bt",-150,75,{cargo:4});
         const b1=part("bar","b1",120,-75,{w:68,d:58,h:Math.max(10,Math.min(180,cc*.9)),m:cc>=100?"bad":"sun",grow:1});
         const b2=part("bar","b2",120,75,{w:68,d:58,h:Math.max(10,bc*.9),m:"acc",grow:1});
         return {B:[ct,bt,b1,b2],L:[under(ct,"수레"),under(bt,"운하 배"),above(b1,`수레 ${num(cc)}냥`,{tone:cc>=100?"bad":"sun"}),above(b2,`배 ${num(bc)}냥`,{tone:"ok"})],W:[link(ct,b1),link(bt,b2)],V:[[120,-75,190]]};
       }},
      {n:"곡식 값 역전",k:"직접 해보기",h:"거리가 멀면 운반비가 곡식 값을 넘어요",
       b:`<p>수레로 너무 멀리 가면 <b>곡식 한 섬을 옮기려다 한 섬 값보다 더 쓰는</b> 일이 벌어져요. 거리를 늘려 보세요.</p>`,
       c:S=>{ const d=DISTS[S.d2], cc=cartCost(d,0), bc=boatCost(d,0); return ctl(range("운반 거리","d2",S.d2,0,7,1,d+"km","100km","800km"))+`<p>${d}km에서 수레 운반비는 곡식 값의 <b>${num(cc)}%</b>, 배는 <b>${num(bc)}%</b>예요. ${cc>=100?"<b>배보다 배꼽이 더 커졌어요.</b> 육로만으로는 먼 곳에 곡식을 대기가 어려워요.":"아직은 곡식 값보다 덜 들지만 수레 쪽이 빠르게 올라가요."}</p>`; },
       r:`옛 문헌에도 먼 변방에 육로로 군량을 보낼 때 곡식 한 섬을 전하려면 여러 섬이 소모됐다는 기록이 전해져요.`,
       scene:S=>{
         const B=chart(DISTS.map(d=>cartCost(d,0)),{y:-55,sp:62,w:42,d:44,unit:.95,id:"cc",tone:i=>i===S.d2?(cartCost(DISTS[i],0)>=100?"bad":"sun"):"card"});
         const B2=chart(DISTS.map(d=>boatCost(d,0)),{y:65,sp:62,w:42,d:44,unit:.95,id:"bc",tone:i=>i===S.d2?"acc":"teal"});
         const d=DISTS[S.d2];
         return {B:[...B,...B2],L:[above(B[S.d2],`수레 ${num(cartCost(d,0))}%`,{tone:cartCost(d,0)>=100?"bad":"sun"}),under(B2[S.d2],`배 ${num(boatCost(d,0))}%`,{tone:"ok"})],V:[[0,-55,180]]};
       }},
      {n:"적재와 인원",k:"직접 해보기",h:"배 한 척은 수레 몇 대를 대신할까요?",
       b:`<p>수레 1대에 5섬, 일꾼 1명이 붙는다고 해 봐요. 배 크기를 키우면 <b>일꾼 한 사람이 나르는 곡식</b>이 크게 늘어요.</p>`,
       c:S=>{ const nC=S.bcap/5, nB=crew(S.bcap); return ctl(range("배 한 척 적재량","bcap",S.bcap,200,1000,100,num(S.bcap)+"섬","200섬","1,000섬"))+`<p>배 1척은 수레 <b>${num(nC)}대</b>와 맞먹어요. 뱃사공은 <b>${nB}명</b>이면 돼서, 1인당 ${num(S.bcap/nB)}섬을 옮겨요.</p>`; },
       r:`배가 커지면 일손을 크게 아끼지만, 강이 얕거나 좁은 구간에서는 오히려 지나가지 못해 알맞은 크기를 골랐어요.`,
       scene:S=>{
         const k=S.bcap/1000, bt=part("megaworks3Boat","bt",-190,0,{w:84+k*44,d:44+k*18,h:50+k*14,cargo:Math.min(6,Math.ceil(S.bcap/160))});
         const showN=Math.min(8,Math.ceil(S.bcap/125));
         const cs=seq(showN,i=>part("megaworks3Cart","c"+i,30+(i%4)*78,-65+Math.floor(i/4)*115,{w:64,d:40,h:40,cargo:2,delay:i*25}));
         return {B:[bt,...cs],L:[under(bt,`배 1척 · 사공 ${crew(S.bcap)}명`,{tone:"sun"}),{id:"cl",x:145,y:-65,z:42,dy:-36,text:`수레 ${num(S.bcap/5)}대분`,tone:"mute"}],V:[[280,80,0]]};
       }},
      {n:"길 위 손실",k:"직접 해보기",h:"물 젖음·쥐·도둑으로 줄어요",
       b:`<p>1,000섬을 실어도 길에서 <b>습기·쥐·도난</b>으로 줄어요. 손실률과 감독에 따라 도착량이 달라져요.</p>`,
       c:S=>{ const a=arrived(S.loss,S.guard); return ctl(range("습기·쥐·도난 손실률","loss",S.loss,4,28,2,S.loss+"%","4%","28%")+picks("포장과 감독","guard",["허술함","엄격히 감독"],S.guard))+`<p><b>${num(a)}섬</b>이 도착하고 <b>${num(1000-a)}섬</b>이 사라졌어요. ${S.guard?"감독을 강화해 손실을 거의 절반으로 줄였어요.":"관리가 느슨하면 길에서 새는 양이 커요."}</p>`; },
       r:`옛 조운에서는 줄어들 몫을 미리 더해 싣거나, 포장과 검사를 엄격히 했어요.`,
       scene:S=>{
         const a=arrived(S.loss,S.guard), lost=1000-a;
         const sT=part("tower","st",-240,0,{w:74,d:66,h:90,m:"card"}), bt=part("megaworks3Boat","bt",-70,0,{cargo:4});
         const okB=part("bar","ok",110,-60,{w:68,d:58,h:Math.max(10,a*.16),m:"green",grow:1});
         const bdB=part("bar","bd",110,75,{w:68,d:58,h:Math.max(8,lost*.16),m:"bad",grow:1});
         return {B:[sT,bt,okB,bdB],L:[under(sT,"출발 1,000섬"),above(okB,`도착 ${num(a)}섬`,{tone:"ok"}),above(bdB,`손실 ${num(lost)}섬`,{tone:"bad"})],W:[link(sT,bt,{flow:go2(1.6,"sun",2)}),link(bt,okB,{at:20}),link(bt,bdB,{at:20})],V:[[110,-60,175]]};
       }},
      {n:"한 해 왕복",k:"직접 해보기",h:"배 한 척의 1년 왕복 수",
       b:`<p>항해와 하역 14일을 더해야 1회 왕복이에요. 겨울 결빙이면 운항 날수가 줄어요.</p>`,
       c:S=>{ const t=trips(S.trip,S.ice); return ctl(range("편도 거리","trip",S.trip,300,1200,100,num(S.trip)+"km","300km","1,200km")+picks("겨울 결빙","ice",["안 얼어요","얼어요"],S.ice))+`<p>왕복 <b>${t.rd}일</b>, 연 <b>${t.n}번</b>. 1회 400섬이면 한 해 <b>${num(t.n*400)}섬</b>이에요.</p>`; },
       r:`부두 하역을 줄이면 배를 더 짓지 않고도 운반량이 늘어요.`,
       scene:S=>{
         const t=trips(S.trip,S.ice);
         const a=part("tower","a",-230,0,{w:70,d:62,h:84,m:"green"}), b=part("tower","b",230,0,{w:70,d:62,h:96,m:"acc"});
         const bt=part("megaworks3Boat","bt",0,-45,{cargo:4}), ck=part("clock","ck",0,90,{t:Math.min(.98,t.rd/100),w:66,d:66,h:76});
         const nP=Math.min(6,t.n), pks=seq(nP,i=>part("pack","pk"+i,135+(i%2)*42,-95+Math.floor(i/2)*38,{w:32,d:28,h:22,m:"sun",delay:i*30}));
         return {B:[a,b,bt,ck,...pks],L:[under(a,"남쪽 창고"),under(b,"수도 창고"),above(bt,`연 ${t.n}회 왕복`,{tone:"sun"}),under(ck,`왕복 ${t.rd}일`)],W:[{...link(a,b),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"본전 뽑기",k:"직접 해보기",h:"건설비 회수 기간 계산",
       b:`<p>초기 비용은 크지만 해마다 운반비를 아껴요. 유지비 30만 냥을 빼고 계산해요.</p>`,
       c:S=>{ const p=payback(S.vol,S.build); return ctl(range("연 곡식 물량","vol",S.vol,50,400,25,S.vol+"만 섬","50만","400만")+range("건설비(예시)","build",S.build,200,800,50,S.build+"만 냥","200만","800만"))+`<p>순절약 연 <b>${num(p.net)}만 냥</b>, 회수 <b>약 ${num1(p.yrs)}년</b>. ${p.yrs>15?"물량이 적어 오래 걸려요.":"꾸준히 쓰면 본전을 넘겨요."}</p>`; },
       r:`물동량이 충분하고 유지가 이어져야 큰 운하가 본전을 뽑아요.`,
       scene:S=>{
         const p=payback(S.vol,S.build);
         const yrs=[1,3,5,8,12,16,20], vals=yrs.map(y=>p.net*y);
         const mx=Math.max(S.build,vals.at(-1));
         const B=chart(vals,{x:-120,y:20,sp:62,w:44,d:50,unit:155/mx,id:"pb",tone:i=>vals[i]>=S.build?"green":"acc"});
         const cb=part("bar","cb",-245,20,{w:58,d:58,h:Math.max(12,S.build*(155/mx)),m:"bad",grow:1});
         const hit=yrs.findIndex(y=>p.net*y>=S.build);
         return {B:[cb,...B],L:[above(cb,`건설비 ${S.build}만`,{tone:"bad"}),hit>=0?above(B[hit],`${yrs[hit]}년째 본전 돌파`,{tone:"ok"}):above(B.at(-1),"20년 넘게 걸려요",{tone:"sun"})],V:[[0,20,185]]};
       }},
      {n:"예시와 실제",k:"개념",h:"수치는 원리를 보여 주는 예시 값이에요",legend:EX,
       b:`<table class="calc"><tr><th></th><th>육로 수레</th><th>운하 배</th></tr><tr><td><b>처음 드는 돈</b></td><td>적어요</td><td>아주 커요</td></tr><tr><td><b>거리당 운반비</b></td><td>빨리 커져요</td><td>천천히 커져요</td></tr><tr><td><b>한 번 적재량</b></td><td>적어요</td><td>수십 배 커요</td></tr><tr><td><b>약점</b></td><td>먼 길·산길</td><td>가뭄·결빙·유지비</td></tr></table><p>이 레슨의 모든 숫자는 비교를 돕는 <b>예시 값</b>이에요. 거리가 길고 물량이 클수록 운하가 유리하다는 구조가 핵심이에요.</p>`,
       r:`실제 역사에서는 곡식 시세, 강 물살, 세금 제도에 따라 비용이 크게 달라졌어요.`,
       scene:()=>{
         const ct=part("megaworks3Cart","ct",-180,20,{cargo:2}), bt=part("megaworks3Boat","bt",180,20,{cargo:5});
         const sf=part("safe","sf",0,-85,{icon:"hash",m:"sun"});
         return {B:[ct,sf,bt],L:[under(ct,"짧은 길·적은 짐"),above(sf,"거리와 물량이 결정해요",{tone:"sun"}),under(bt,"먼 길·많은 짐")],W:[link(ct,sf),link(sf,bt)]};
       }}
    ]
  };
})();

/* ───────── 3. 높이 다른 물길을 잇는 문 ───────── */
const PONDLOCK=(()=>{
  const LOCK_ST=[
    {t:"1. 아래 문 열기",g1:1,g2:0,lv:.26,boatAt:0,fi:0,fo:0,d:"아래쪽 물 높이와 칸 안의 물 높이가 같아 배가 안전하게 들어올 준비를 해요."},
    {t:"2. 배 진입·문 닫기",g1:0,g2:0,lv:.26,boatAt:1,fi:0,fo:0,d:"배가 칸 안에 들어오면 아래 문을 꼭 닫아 물이 새지 않게 막아요."},
    {t:"3. 위쪽 물 채우기",g1:0,g2:0,lv:.8,boatAt:1,fi:1,fo:0,d:"작은 수문으로 위쪽 물을 천천히 넣으면 배가 물과 함께 둥실 올라가요."},
    {t:"4. 위 문 열기",g1:0,g2:1,lv:.8,boatAt:1,fi:0,fo:0,d:"칸 안과 위쪽 물길의 높이가 똑같아지면 위 문을 힘들이지 않고 열어요."},
    {t:"5. 위 물길로 출발",g1:0,g2:1,lv:.8,boatAt:2,fi:0,fo:0,d:"배가 위쪽 물길로 나아가요. 내려갈 때는 반대로 물을 빼면 돼요."}
  ];
  const CMP=[
    ["배 바닥 손상",85,15,"비탈길로 끌면 배 바닥이 긁히고 짐을 덜어야 했지만, 갑문은 물에 뜬 채 지나가요."],
    ["통과할 때 물 낭비",90,30,"외문 수문은 위 물이 쏟아져 물이 크게 줄지만, 갑문은 칸 크기만큼만 써요."],
    ["사고 위험",80,20,"거친 물살이나 줄 끊어짐 위험이 크게 줄어 큰 배도 안전하게 다녀요."]
  ];
  const SHIP_W=600, STREAM=12000, RES_ADD=15000;
  return {
    id:"pound-lock",title:"높이 다른 물길을 잇는 문",sub:"물이 높은 곳과 낮은 곳 사이를 배가 안전하게 오르내리는 원리예요.",legend:SIM,
    key:"갑문 복갑문 수문 수위 비탈길 송나라 저수지 파나마 운하",
    init:()=>({step:0,old:0,ls:0,ll:30,lw:10,ld:2,cmp:0,ships:25,res:0}),
    acts:{nextLock:S=>{ S.ls=(S.ls+1)%5; }},
    goals:[["높이 차가 만드는 문제",0],["비탈길과 외문 수문",1],["두 개 문(갑문) 작동 순서",2],["갑문 한 번에 쓰는 물 양",3],["송나라 복갑문과 저수지",4],["오늘날 큰 운하와 잇기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["위·아래 높이 차","3m 예시",0],["상태","물이 쏟아져요",1]];
      if(s===1) return [["옛 방식",S.old?"외문 수문":"비탈길 끌기",1]];
      if(s===2) return [["현재 단계",LOCK_ST[S.ls].t,1],["칸 물 높이",S.ls>=2?"높음":"낮음",0]];
      if(s===3){ const v=S.ll*S.lw*S.ld; return [["1회 사용 물",`${num(v)} m³`,1],["욕조(200L) 환산",`${num(v*5)}통`,0]]; }
      if(s===4) return [["비교 항목",CMP[S.cmp][0],0],["복갑문 효과","부담 크게 감소",1]];
      if(s===5){ const need=S.ships*SHIP_W, sup=STREAM+(S.res?RES_ADD:0); return [["하루 필요 물",`${num(need)} m³`,1],["공급 가능 물",`${num(sup)} m³`,need>sup?1:0]]; }
      return [["원리","물 계단(갑문)",0],["현대 사례","파나마 운하 등",1]];
    },
    steps:[
      {n:"물 높이 차",k:"개념",h:"물은 높은 데서 낮은 데로 쏟아져요",legend:EX,
       b:`<p>땅이 높아지면 위쪽 물길과 아래쪽 물길 사이에 <b>높이 차</b>가 생겨요. 두 물길을 그대로 터 놓으면 위쪽 물이 폭포처럼 쏟아져요.</p><p>물살이 거세면 배가 거슬러 오를 수 없고, 위쪽 물도 금세 말라 버려요.</p>`,
       r:`물길이 몇 킬로미터만 이어져도 지형 높이 차는 흔히 나타나요. 운하를 멀리 뻗으려면 이 계단을 넘는 장치가 꼭 필요해요.`,
       scene:()=>{
         const lk=part("megaworks3Lock","lk",0,0,{kind:"lock",g1:1,g2:1,lv:.52,boatAt:0,flowIn:1,flowOut:1,st:"bad"});
         return {B:[lk],L:[above(lk,"위쪽 물이 쏟아져요",{tone:"bad"}),under(lk,"높이 차가 있는 물길")]};
       }},
      {n:"옛 방식",k:"직접 해보기",h:"예전에는 배를 끌거나 문 하나만 썼어요",legend:EX,
       b:`<p>갑문이 널리 쓰이기 전에는 둑에 <b>비탈길</b>을 만들어 줄로 끌어올리거나, 문 하나만 여는 <b>외문 수문</b>을 썼어요.</p>`,
       c:S=>ctl(picks("옛 방식 보기","old",["비탈길 끌어올리기","외문 수문 열기"],S.old))+`<p>${S.old?"문 하나를 열면 위쪽 물이 한꺼번에 쏟아져 물 낭비가 심하고 배가 휩쓸릴 위험이 커요.":"소와 사람이 줄로 배를 끌어올려야 해요. 배 바닥이 상하기 쉽고 짐이 무거우면 덜어 내야 해요."}</p>`,
       r:`비탈길 방식은 ‘언체’라고도 불렸어요. 짐을 옮겨 싣는 사이 곡식이 새거나 도둑맞는 일도 잦았어요.`,
       scene:S=>{
         if(!S.old){
           const rp=part("megaworks3Lock","lk",-35,0,{kind:"ramp",w:280,d:96,h:122});
           const cr=part("crowd","cr",175,-45,{w:92,d:74,h:40,n:6});
           return {B:[rp,cr],L:[under(rp,"비탈길로 배 끌기"),above(cr,"사람·소가 당겨요",{tone:"sun"})]};
         }
         const lk=part("megaworks3Lock","lk",0,0,{kind:"lock",g1:0,g2:1,lv:.76,boatAt:0,flowIn:1,flowOut:1,st:"busy"});
         return {B:[lk],L:[above(lk,"문이 하나라 물이 쏟아져요",{tone:"bad"}),under(lk,"외문 수문")]};
       }},
      {n:"갑문 열기",k:"직접 해보기",h:"두 문에 물을 채우고 빼요",legend:EX,
       b:`<p>문을 앞뒤로 둔 칸이 <b>갑문(복갑문)</b>이에요. 눌러서 배를 올려 보세요.</p>`,
       c:S=>ctl(act("nextLock",S.ls===4?"처음부터 다시":"다음 동작 →")+GAP+picks("단계","ls",["1","2","3","4","5"],S.ls))+`<p><b>${LOCK_ST[S.ls].t}</b>: ${LOCK_ST[S.ls].d}</p>`,
       r:`두 문을 함께 열지 않아야 위쪽 물길이 쏟아지지 않아요.`,
       scene:S=>{
         const st=LOCK_ST[S.ls];
         const lk=part("megaworks3Lock","lk",0,0,{kind:"lock",g1:st.g1,g2:st.g2,lv:st.lv,boatAt:st.boatAt,flowIn:st.fi,flowOut:st.fo});
         return {B:[lk],L:[above(lk,st.t,{tone:"sun"}),under(lk,`아래 문 ${st.g1?"열림":"닫힘"} · 위 문 ${st.g2?"열림":"닫힘"}`)]};
       }},
      {n:"쓰는 물 양",k:"직접 해보기",h:"한 칸 오를 때 드는 물 양",
       b:`<p>폭 10m 갑문에서 1회 물 양은 <b>길이 × 10m × 높이 차</b>예요.</p>`,
       c:S=>{ const v=S.ll*10*S.ld; return ctl(range("칸 길이","ll",S.ll,20,60,5,S.ll+"m","20m","60m")+range("높이 차","ld",S.ld,1,5,0.5,S.ld+"m","1m","5m"))+`<p>1회 <b>${num(v)} m³</b>(${num(v)}톤). 하루 20척이면 <b>${num(v*20)} m³</b>예요.</p>`; },
       r:`배가 작아도 칸 부피만큼 빠져요. 배 크기에 맞춰 칸을 정해요.`,
       scene:S=>{
         const v=S.ll*10*S.ld;
         const lk=part("megaworks3Lock","lk",-75,0,{kind:"lock",w:240,d:92,h:116,g1:0,g2:0,lv:.24+S.ld*.12,boatAt:1,flowIn:1});
         const bk=part("bar","vol",195,0,{w:74,d:64,h:Math.max(12,Math.min(185,v/16)),m:"acc",grow:1});
         return {B:[lk,bk],L:[under(lk,`${S.ll}m × 10m × ${S.ld}m`),above(bk,`물 ${num(v)} m³`,{tone:"sun"})],V:[[195,0,195]]};
       }},
      {n:"송나라 발전",k:"직접 해보기",h:"송나라 때 복갑문 방식이 발전했어요",legend:EX,
       b:`<p>10세기 후반 송나라에서는 두 문을 쓰는 <b>복갑문</b>이 대운하에 도입되며 곡식 운반이 훨씬 안전해졌어요.</p>`,
       c:S=>{ const c=CMP[S.cmp]; return ctl(picks("무엇을 비교할까요?","cmp",CMP.map(x=>x[0]),S.cmp))+`<p>${c[3]}</p>`; },
       r:`송나라 관리 교유악이 진주 부근 운하에 복갑문을 설치한 기록이 널리 알려져 있어요. 이후 각지 운하로 퍼졌어요.`,
       scene:S=>{
         const c=CMP[S.cmp];
         const b1=part("bar","oldB",-150,0,{w:84,d:70,h:c[1]*1.7,m:"bad",grow:1});
         const b2=part("bar","newB",150,0,{w:84,d:70,h:c[2]*1.7,m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,"옛 방식 (부담 큼)",{tone:"bad"}),under(b1,"비탈길·외문"),above(b2,"복갑문 (부담 작음)",{tone:"ok"}),under(b2,"송나라 이후")],V:[[0,0,180]]};
       }},
      {n:"물 모으기",k:"직접 해보기",h:"물이 모자라면 저수지가 필요",
       b:`<p>1척당 600m³, 하천 유입 12,000m³ 예시예요. 배가 늘면 물이 모자라요.</p>`,
       c:S=>{ const need=S.ships*SHIP_W, sup=STREAM+(S.res?RES_ADD:0), short=need>sup; return ctl(range("하루 배 수","ships",S.ships,5,40,5,S.ships+"척","5척","40척")+picks("물 공급","res",["하천만","저수지 연결"],S.res))+`<p>필요 <b>${num(need)}m³</b>, 공급 <b>${num(sup)}m³</b>. ${short?"<b>물 부족!</b> 저수지를 연결해요.":"모두 통과해요."}</p>`; },
       r:`꼭대기 구간은 물이 아래로만 빠져 옆에 저수지를 함께 지었어요.`,
       scene:S=>{
         const need=S.ships*SHIP_W, sup=STREAM+(S.res?RES_ADD:0), short=need>sup;
         const lk=part("megaworks3Lock","lk",40,40,{kind:"lock",w:220,d:86,h:106,lv:short?.3:.78,boatAt:1,st:short?"bad":"ok"});
         const bk=part("bucket","bk",-210,-50,{w:92,d:92,h:108,n:S.res?9:3,max:10});
         const barN=part("bar","bn",225,-70,{w:52,d:50,h:Math.max(12,need/180),m:short?"bad":"sun",grow:1});
         return {B:[bk,lk,barN],L:[under(bk,S.res?"하천 + 저수지":"하천만"),above(barN,`필요 ${big(need)}m³`,{tone:short?"bad":"sun"})],W:[{...link(bk,lk),tone:S.res?"acc":"mute",flow:go2(S.res?1.4:3,"acc",S.res?3:1)}],V:[[225,-70,175]]};
       }},
      {n:"오늘의 운하",k:"개념",h:"오늘날 거대한 운하도 같은 원리예요",legend:EX,
       b:`<p>수만 톤짜리 현대 화물선이 지나는 거대한 운하도 <b>갑문을 계단처럼 여러 칸 이어</b> 언덕을 넘어요.</p><p>문은 쇠와 전기로 커졌지만, 물을 채워 배를 띄우고 빼서 내리는 원리는 천 년 전과 같아요.</p>`,
       r:`오늘날 파나마 운하 같은 큰 운하의 갑문과 물 계단 설계는 ‘댐과 터널(civil)’ 앱에서 이어서 볼 수 있어요.`,
       scene:()=>{
         const l1=part("megaworks3Lock","l1",-120,40,{kind:"lock",w:200,d:80,h:98,g1:0,g2:1,lv:.78,boatAt:2});
         const l2=part("megaworks3Lock","l2",115,-45,{kind:"lock",z:28,w:200,d:80,h:98,g1:0,g2:0,lv:.8,boatAt:1,flowIn:1});
         const bk=part("bucket","res",255,-165,{z:28,w:70,d:70,h:84,n:8,max:10});
         return {B:[bk,l1,l2],L:[under(l1,"1단 갑문"),above(l2,"2단 갑문",{tone:"sun"}),under(bk,"상류 저수지",{tone:"mute"})]};
       }}
    ]
  };
})();

/* ───────── 4. 로마 도로망의 크기 ───────── */
const ROMANNET=(()=>{
  const LAYERS=[
    ["1층: 큰 돌 바닥","땅을 파고 큼직한 돌을 깔아 길 전체가 가라앉지 않게 받쳐요."],
    ["2층: 자갈·모르타르","부순 돌과 석회 반죽을 다져 튼튼한 허리층을 만들어요."],
    ["3층: 모래·잔자갈","잔자갈과 모래를 깔아 윗돌이 고르게 앉도록 맞춰요."],
    ["4층: 둥근 표면 돌","가운데를 살짝 볼록하게 덮어 빗물이 양옆 도랑으로 빠지게 해요."]
  ];
  const march=(dist,paved)=>{ const real=dist*(paved?1.05:1.25), spd=paved?32:20; return {real,days:real/spd}; };
  const roadCalc=(km,wid)=>{ const vol=km*1000*wid*0.8, manDays=vol/0.4; return {vol,manDays,days2k:manDays/2000}; };
  const USES=[
    ["군대와 세금","변방에 문제가 생기면 군단을 빨리 보내고, 속주의 세금을 수도로 거뒀어요."],
    ["상인과 교역","바퀴가 빠지지 않는 길 덕분에 포도주·곡식·도자기가 내륙까지 퍼졌어요."],
    ["언어와 문화","여행자와 편지가 오가며 라틴어와 법, 도시 생활 양식이 널리 전해졌어요."]
  ];
  return {
    id:"roman-net",title:"로마 도로망의 크기",sub:"바다와 강이 없는 내륙까지 군대와 물자를 빠르게 잇던 돌길이에요.",legend:SIM,
    key:"로마 가도 도로망 수만 km 군단 병사 역참 유지비 수도교",
    init:()=>({step:0,sc:0,rdist:300,paved:1,lay:3,rlen:50,rwid:4,seg:240,gap:20,use:0}),
    goals:[["수만 km에 이른 도로망",0],["곧은 길과 군대 이동",1],["길의 층과 만든 사람들",2],["돌길 닦는 부피와 일손",3],["역참과 길 유지하기",4],["군사·상업·문화의 통로",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주요 간선도로","수만 km(대략)",1],["비교","지구 둘레 안팎 이상",0]];
      if(s===1){ const m=march(S.rdist,S.paved); return [["실제 거리",`${num(m.real)}km`,0],["행군 기간",`${num1(m.days)}일`,1]]; }
      if(s===2) return [["쌓은 층",`${S.lay+1} / 4층`,1],["주축 인력","군단 병사·지역민",0]];
      if(s===3){ const r=roadCalc(S.rlen,S.rwid); return [["필요한 돌·자갈",`${big(r.vol)} m³`,1],["2,000명 투입",`약 ${num(r.days2k)}일`,0]]; }
      if(s===4){ const n=Math.floor(S.seg/S.gap); return [["역참 수",`${n}곳`,1],["상주 인원 예시",`${num(n*12)}명`,0]]; }
      if(s===5) return [["지금 보는 쓰임",USES[S.use][0],1]];
      return [["도로","군대·물자 이동",0],["수로","도시 식수 공급",1]];
    },
    steps:[
      {n:"도로망 크기",k:"직접 해보기",h:"제국을 엮은 수만 km 돌길",legend:EX,
       b:`<p>로마는 <b>단단한 도로망</b>으로 내륙을 묶었어요. 주요 간선도로만 <b>수만 km</b>에 달했다고 추정해요.</p>`,
       c:S=>ctl(picks("범위","sc",["주요 간선도로","지방 샛길까지"],S.sc))+`<p>${S.sc?"지방 흙길·자갈길까지 더하면 제국 구석구석이 그물처럼 이어졌어요.":"주요 돌길만 약 8만 km 안팎이라는 추정이 널리 알려져 있어요."}</p>`,
       r:`총길이는 시대와 기준마다 추정이 달라 대략 수만 km 규모로 이해해요.`,
       scene:S=>{
         const ctr=part("tower","rm",0,0,{w:84,d:76,h:106,m:"acc",icon:"crown"});
         const pts4=[[-220,-120,"갈리아"],[220,-110,"동방"],[-210,120,"히스파니아"],[215,115,"북아프리카"]];
         const ts=pts4.map(([x,y],i)=>part("tower","p"+i,x,y,{w:62,d:56,h:72,m:"card"}));
         const sub=S.sc?[part("pad","s0",-110,-150,{w:44,d:36,h:8,m:"steel"}),part("pad","s1",115,145,{w:44,d:36,h:8,m:"steel"})]:[];
         return {B:[ctr,...ts,...sub],L:[above(ctr,"로마(중심)",{tone:"sun"}),...ts.map((t,i)=>i<2?above(t,pts4[i][2],{tone:"mute"}):under(t,pts4[i][2]))],W:[...ts.map(t=>({...link(ctr,t),tone:"acc",flow:go2(1.8,"sun",1)})),...(S.sc?[link(ts[0],sub[0]),link(ts[3],sub[1])]:[])]};
       }},
      {n:"곧은 길",k:"직접 해보기",h:"길이 곧아야 군대가 빨라요",
       b:`<p>구불구불한 흙길과 언덕을 깎아 <b>곧게 낸 돌길</b>에서 군대 행군 날수를 비교해 봐요.</p>`,
       c:S=>{ const m=march(S.rdist,S.paved), alt=march(S.rdist,1-S.paved); return ctl(range("직선거리","rdist",S.rdist,100,600,50,S.rdist+"km","100km","600km")+picks("길 종류","paved",["구불구불 흙길","곧은 돌길"],S.paved))+`<p>실제 거리 <b>${num(m.real)}km</b>, 행군 <b>${num1(m.days)}일</b>. ${S.paved?`흙길보다 <b>${num1(alt.days-m.days)}일</b> 빨라요.`:`돌길이면 ${num1(m.days-alt.days)}일을 아껴요.`}</p>`; },
       r:`지도 없이 먼 거리를 곧게 측량한 방법은 ‘옛날 길찾기(wayfind)’ 앱에서 배워요.`,
       scene:S=>{
         const a=part("tower","a",-250,0,{w:70,d:62,h:88,m:"acc"}), b=part("safe","b",250,0,{w:70,d:62,h:78,icon:"shield",m:"navy"});
         const cr=part("crowd","cr",-40,S.paved?0:45,{w:92,d:68,h:40,n:6});
         const W=S.paved?[{...link(a,b),tone:"acc",flow:go2(1.2,"sun",3)}]:[{p:[[-200,0,4],[-110,-65,4],[0,55,4],[110,-55,4],[200,0,4]],tone:"road",flow:go2(2.6,"bad",2)}];
         return {B:[a,cr,b],L:[above(a,"로마",{tone:"mute"}),under(cr,`${num1(march(S.rdist,S.paved).days)}일 행군`,{tone:S.paved?"ok":"bad"}),above(b,"국경 요새",{tone:"mute"})],W};
       }},
      {n:"누가 만들었나",k:"직접 해보기",h:"군단 병사가 층층이 돌을 쌓아 닦았어요",legend:EX,
       b:`<p>로마 간선도로는 전쟁이 없을 때 <b>군단 병사</b>가 주축이 되어 닦았고, 지역 주민과 노예도 동원됐어요. 단면을 한 층씩 쌓아 보세요.</p>`,
       c:S=>ctl(picks("도로 단면 층","lay",["1층","2층","3층","4층"],S.lay))+`<p><b>${LAYERS[S.lay][0]}</b>: ${LAYERS[S.lay][1]}</p>`,
       r:`모든 구간을 네 겹 돌길로 만든 것은 아니며, 지역에 따라 자갈길이나 다진 흙길도 널리 썼어요.`,
       scene:S=>{
         const ms=["navy","steel","card","white"], hs=[18,16,14,12], B=[];
         let z=0;
         for(let i=0;i<=S.lay;i++){ B.push(part("pad","ly"+i,-70,0,{z,w:230-i*14,d:150-i*8,h:hs[i],m:ms[i],delay:i*40})); z+=hs[i]; }
         const cr=part("crowd","cr",170,20,{w:104,d:84,h:42,n:6});
         return {B:[...B,cr],L:[above(B.at(-1),LAYERS[S.lay][0],{tone:"sun"}),under(cr,"로마 군단 병사")],V:[[-70,0,120]]};
       }},
      {n:"길 닦는 비용",k:"직접 해보기",h:"돌길에 드는 돌과 일손",
       b:`<p>두께 0.8m 돌길 예시예요. 길이와 폭이 커질수록 돌 부피가 빠르게 늘어요.</p>`,
       c:S=>{ const r=roadCalc(S.rlen,S.rwid); return ctl(range("도로 길이","rlen",S.rlen,10,200,10,S.rlen+"km","10km","200km")+range("도로 폭","rwid",S.rwid,3,6,0.5,S.rwid+"m","3m","6m"))+`<p>돌 <b>${big(r.vol)} m³</b>. 2,000명 투입 예시로 <b>약 ${num(r.days2k)}일</b> 걸려요.</p>`; },
       r:`돌은 무거워 길 근처 채석장에서 캐다 썼어요. 수치는 예시예요.`,
       scene:S=>{
         const r=roadCalc(S.rlen,S.rwid);
         const rd=part("pad","rd",-100,20,{w:130+S.rlen*.6,d:50+S.rwid*10,h:12,m:"steel"});
         const ct=part("megaworks3Cart","ct",-130,-75,{kind:"stone",cargo:4});
         const b=part("bar","vol",195,0,{w:68,d:60,h:Math.max(12,Math.min(180,r.vol/5500)),m:"acc",grow:1});
         return {B:[rd,ct,b],L:[under(rd,`${S.rlen}km · 폭 ${S.rwid}m`),above(b,`돌 ${big(r.vol)}m³`,{tone:"sun"})],W:[link(ct,rd)],V:[[195,0,190]]};
       }},
      {n:"길 지키기",k:"직접 해보기",h:"역참과 초소가 길을 지켜요",
       b:`<p>일정 간격마다 말을 갈아타는 <b>역참</b>과 병사를 두어야 소식이 빠르고 길이 안전해요.</p>`,
       c:S=>{ const n=Math.floor(S.seg/S.gap); return ctl(range("구간 길이","seg",S.seg,120,360,40,S.seg+"km","120km","360km")+range("역참 간격","gap",S.gap,10,40,5,S.gap+"km","10km","40km"))+`<p>역참 <b>${n}곳</b>(각 12명 예시 → <b>${num(n*12)}명</b>). ${S.gap>25?"간격이 멀어 말이 금세 지쳐요.":"말을 갈아타며 빠르게 달려요."}</p>`; },
       r:`말 교체소(무타티오)와 숙소(만시오), 거리 이정표가 길가를 따라 놓였어요.`,
       scene:S=>{
         const n=Math.min(6,Math.max(2,Math.floor(S.seg/S.gap)));
         const rd=part("pad","rd",0,30,{w:440,d:44,h:8,m:"steel"});
         const st=seq(n,i=>part("tower","st"+i,-180+i*(360/(n-1)),-35,{w:48,d:44,h:58,m:S.gap>25?"bad":"card",delay:i*30}));
         const ct=part("megaworks3Cart","ct",0,30,{z:8,w:72,d:42,h:44,kind:"supply",cargo:2});
         return {B:[rd,...st,ct],L:[above(st[0],`역참 ${Math.floor(S.seg/S.gap)}곳`,{tone:S.gap>25?"bad":"sun"}),under(rd,`간격 ${S.gap}km`)],W:[{p:[[-210,30,10],[210,30,10]],tone:"acc",flow:go2(S.gap>25?2.8:1.3,"sun",2)}]};
       }},
      {n:"두 가지 쓰임",k:"직접 해보기",h:"군대도 달렸지만 장사와 문화도 퍼졌어요",legend:EX,
       b:`<p>로마 도로는 군대와 세금을 위해 닦았지만, 평화로운 시기에는 상인과 여행자가 오가는 <b>교역과 문화의 길</b>이 됐어요.</p>`,
       c:S=>ctl(picks("길 위에서 보기","use",USES.map(x=>x[0]),S.use))+`<p>${USES[S.use][1]}</p>`,
       r:`국가 지배를 위한 길이 결과적으로 시장을 넓히고 문화를 섞는 역할을 함께 했어요.`,
       scene:S=>{
         const rd=part("pad","rd",0,25,{w:420,d:76,h:8,m:"steel"});
         const a=part("tower","a",-210,-55,{w:64,d:58,h:82,m:"acc"}), b=part("tower","b",210,-55,{w:64,d:58,h:76,m:"green"});
         const mid=S.use===0?[part("crowd","m0",-55,25,{z:8,w:94,d:64,h:38,n:6}),part("safe","m1",85,25,{z:8,w:56,d:48,h:54,m:"sun",icon:"shield"})]
           :S.use===1?[part("megaworks3Cart","m0",-60,25,{z:8,cargo:4}),part("pack","m1",85,25,{z:8,w:50,d:44,h:36,m:"sun",text:"교역"})]
           :[part("doc","m0",-55,25,{z:8,w:46,d:20,h:58,m:"white"}),part("globe","m1",85,25,{z:8,w:72,d:72,h:92})];
         return {B:[rd,a,b,...mid],L:[above(a,"로마",{tone:"mute"}),under(rd,USES[S.use][0],{tone:"sun"}),above(b,"속주 도시",{tone:"mute"})],W:[{p:[[-180,25,10],[180,25,10]],tone:"acc",flow:go2(1.6,"sun",2)}]};
       }},
      {n:"길과 물길",k:"개념",h:"돌길은 군대를, 배는 무거운 곡식을 날랐어요",legend:EX,
       b:`<p>로마에도 훌륭한 돌길이 있었지만, 무거운 곡식을 이집트나 북아프리카에서 로마로 실어 나를 때는 여전히 <b>지중해 바닷길</b>을 썼어요.</p><p>빠르고 사계절 쓰는 돌길과, 싸게 많이 싣는 바닷길이 서로 빈틈을 메웠어요.</p>`,
       r:`로마가 먼 산에서 도시로 마실 물을 끌어온 로마 물길(수도교)의 구조는 ‘옛날 기술(ancient)’ 앱에서 자세히 다뤄요.`,
       scene:()=>{
         const rd=part("pad","rd",-150,0,{w:170,d:86,h:10,m:"steel"}), ct=part("megaworks3Cart","ct",-150,0,{z:10,kind:"supply",cargo:2});
         const sea=part("pad","sea",150,0,{w:170,d:86,h:10,m:"acc"}), bt=part("megaworks3Boat","bt",150,0,{z:10,sail:1,cargo:5});
         return {B:[rd,ct,sea,bt],L:[above(ct,"돌길: 빠른 행군·소식"),under(rd,"내륙 연결"),above(bt,"바닷길: 대량 곡식",{tone:"sun"}),under(sea,"지중해 운송")]};
       }}
    ]
  };
})();

/* ───────── 5. 조선의 조운과 조창 ───────── */
const JOUN=(()=>{
  const PHASES=[
    ["1. 세곡 걷기","각 고을에서 세금으로 낸 곡식을 모아 가까운 포구로 옮겨요."],
    ["2. 조창 보관","바닷가나 강가의 큰 창고(조창)에 모아 두고 바람이 좋은 계절을 기다려요."],
    ["3. 조운선 출항","봄과 초여름에 조운선들이 떼를 지어 서해와 한강을 따라 올라가요."],
    ["4. 경창 도착","한양 마포·용산 일대의 경창에 도착하면 나라 살림과 관리 녹봉에 써요."]
  ];
  const LOADS=[
    ["가볍게 (500석)",2,"ok","배가 물 위로 여유 있게 떠 파도에도 안정적이지만 배가 더 많이 필요해요."],
    ["적당히 (800석)",4,"ok","수송량과 안전의 균형을 맞춘 상태예요. 물때와 바람을 보며 항해해요."],
    ["과적 (1,200석)",6,"bad","욕심을 내어 너무 실으면 뱃전이 낮아져 큰 파도에 뒤집힐 위험이 커져요."]
  ];
  const ROUTES=[
    ["충청 (가까움)",180,8,260,5,"육로도 짧지만 수로가 며칠 빠르고 곡식도 한꺼번에 많이 실어요."],
    ["전라 (중간)",300,14,450,8,"곡식이 가장 많이 나는 곳이라 바닷길 조운의 비중이 매우 컸어요."],
    ["경상 (멀고 험함)",360,18,800,16,"바닷길은 너무 멀고 험해 낙동강 배 → 문경새재 육로 → 남한강 배로 잇기도 했어요."]
  ];
  const CAUSES=[
    ["어쩔 수 없는 폭풍","기상 악화가 확인되면 배상을 줄여 주기도 했지만, 현장 조사가 까다로워 억울한 일도 있었어요."],
    ["과적·관리 소홀","정해진 양보다 무리하게 싣거나 물때를 어겨 사고가 나면 뱃사공과 관리에게 책임을 물었어요."],
    ["고의 침몰(고패)","세곡을 몰래 빼돌린 뒤 일부러 배를 깨뜨리는 부정(고패)이 생겨 엄하게 처벌하기도 했어요."]
  ];
  const RISKS=[2,5,9];
  const simFleet=(seed,fleet,ri)=>{ const risk=RISKS[ri], r=rng(seed*97+fleet*13+risk); let sunk=0; for(let i=0;i<fleet;i++) if(r()*100<risk) sunk++; return sunk; };
  return {
    id:"joun",title:"조선의 조운과 조창",sub:"지방에서 걷은 세금 곡식을 강과 바다를 따라 한양까지 실어 나른 길이에요.",legend:SIM,
    key:"조선 조운 조창 경창 조운선 세곡 풍랑 고패 육로 수로",
    init:()=>({step:0,ph:2,risk:1,fleet:25,seed:1,load:1,grain:800,fee:12,rt:1,cause:0}),
    acts:{sailSim:S=>{ S.seed++; }},
    goals:[["강과 바다로 모이는 세곡",0],["조창에서 경창까지의 흐름",1],["풍랑과 침몰 확률 계산",2],["조운선과 운반하는 몫",3],["육로와 수로의 비교",5],["사고 책임과 오늘의 물류",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["출발","남쪽 곡창지대",0],["도착","한양(한강)",1]];
      if(s===1) return [["현재 단계",PHASES[S.ph][0],1]];
      if(s===2){ const sunk=simFleet(S.seed,S.fleet,S.risk), p1=1-Math.pow(1-RISKS[S.risk]/100,S.fleet); return [["1척 이상 사고 확률",pct(p1),0],["이번 모의 침몰",`${sunk}척 (${num(sunk*800)}석)`,sunk?1:0]]; }
      if(s===3) return [["적재 상태",LOADS[S.load][0],LOADS[S.load][2]==="bad"?1:0]];
      if(s===4){ const sh=Math.round(S.grain*S.fee/100); return [["운반 몫(선가)",`${num(sh)}석`,0],["경창 도착",`${num(S.grain-sh)}석`,1]]; }
      if(s===5){ const r=ROUTES[S.rt]; return [["육로",`${r[2]}일`,0],["수로",`${r[4]}일`,1]]; }
      if(s===6) return [["상황",CAUSES[S.cause][0],1]];
      return [["옛 물류","조창·조운선",0],["오늘 물류","항구·물류센터",1]];
    },
    steps:[
      {n:"바닷길 강길",k:"개념",h:"세금 곡식을 강길과 바닷길로 날랐어요",legend:EX,
       b:`<p>조선은 산이 많아 수레로 먼 길을 가기 어려웠어요. 대신 남쪽 지방에서 거둔 세금 곡식(<b>세곡</b>)을 <b>강길과 바닷길</b>로 한양까지 실어 날랐어요.</p><p>나라의 세금을 배로 거두어들이는 이 제도를 <b>조운</b>이라고 해요.</p>`,
       r:`한강은 서해와 바로 이어져 있어, 충청·전라의 곡식이 바다를 따라 올라와 한양 코앞까지 닿을 수 있었어요.`,
       scene:()=>{
         const mp=part("pad","kp",20,0,{w:280,d:320,h:8,m:"green"});
         const hy=part("tower","hy",20,-105,{z:8,w:66,d:58,h:84,m:"acc",icon:"crown"});
         const c1=part("pack","c1",-45,15,{z:8,w:38,d:34,h:26,m:"sun"}), c2=part("pack","c2",-35,105,{z:8,w:38,d:34,h:26,m:"sun"});
         const bt=part("megaworks3Boat","bt",-165,-10,{sail:1,cargo:4});
         return {B:[mp,hy,c1,c2,bt],L:[above(hy,"한양(경창)",{tone:"sun"}),under(c2,"남쪽 곡창"),under(bt,"서해 바닷길")],W:[{p:[[-55,105,10],[-175,90,10],[-195,-45,10],[-20,-105,10]],tone:"acc",flow:go2(2.2,"sun",3)}]};
       }},
      {n:"조창과 경창",k:"직접 해보기",h:"조창에 모았다가 배로 한양까지 가요",legend:EX,
       b:`<p>고을마다 따로 보내지 않고 포구의 큰 창고(<b>조창</b>)에 모았다가, 큰 배에 실어 한양 창고(<b>경창</b>)로 보냈어요.</p>`,
       c:S=>ctl(picks("흐름 따라가기","ph",["1. 걷기","2. 조창","3. 출항","4. 경창"],S.ph))+`<p><b>${PHASES[S.ph][0]}</b>: ${PHASES[S.ph][1]}</p>`,
       r:`충주의 가흥창, 아산의 공세곶창, 영광의 법성창처럼 강과 바다가 만나는 요지에 조창을 두었어요.`,
       scene:S=>{
         const v=part("pack","vil",-270,0,{w:46,d:42,h:34,m:"sun",text:"세곡"});
         const jc=part("tower","jc",-95,0,{w:74,d:66,h:86,m:S.ph===1?"sun":"card"});
         const bt=part("megaworks3Boat","bt",85,0,{sail:1,cargo:4,m:S.ph===2?"sun":"card"});
         const kc=part("tower","kc",265,0,{w:80,d:70,h:106,m:S.ph===3?"acc":"navy",icon:"crown"});
         return {B:[v,jc,bt,kc],L:[under(v,"고을"),above(jc,"조창(중간 창고)",{tone:S.ph===1?"sun":"mute"}),under(bt,"조운선"),above(kc,"경창(한양)",{tone:S.ph===3?"ok":"mute"})],W:[{...link(v,jc),flow:S.ph===0?go2(1.2,"sun",2):null},{...link(jc,bt),flow:S.ph===1||S.ph===2?go2(1.4,"sun",2):null},{...link(bt,kc),flow:S.ph>=2?go2(1.4,"green",2):null}]};
       }},
      {n:"풍랑의 위험",k:"직접 해보기",h:"바다는 침몰 위험이 커요",
       b:`<p>1척 사고율이 작아도 수십 척 떠나면 <b>사고 확률</b>이 커져요.</p>`,
       c:S=>{ const sunk=simFleet(S.seed,S.fleet,S.risk), p1=1-Math.pow(1-RISKS[S.risk]/100,S.fleet); return ctl(picks("바다 날씨","risk",["잔잔 2%","보통 5%","거침 9%"],S.risk)+range("떠나는 배","fleet",S.fleet,10,60,5,S.fleet+"척","10척","60척"))+`<p>1척 이상 사고 <b>${pct(p1)}</b>. 모의 결과 <b>${sunk}척</b>(${num(sunk*800)}석) 침몰이에요.</p>`; },
       r:`태안 안흥량처럼 거친 바다를 피하려 물때를 맞춰 다녔어요.`,
       scene:S=>{
         const sunk=simFleet(S.seed,S.fleet,S.risk), showN=Math.min(12,S.fleet), badN=Math.round(sunk/S.fleet*showN);
         const B=seq(showN,i=>part("megaworks3Boat","f"+i,-210+(i%4)*138,-90+Math.floor(i/4)*95,{w:76,d:40,h:46,sail:1,cargo:3,st:i<badN?"bad":"ok",delay:i*20}));
         return {B,L:[{id:"fl",x:0,y:-125,z:50,dy:-28,text:sunk?`${S.fleet}척 중 ${sunk}척 침몰`:"모두 무사 도착!",tone:sunk?"bad":"ok"}]};
       }},
      {n:"배와 항해",k:"직접 해보기",h:"조운선은 얕은 바다와 짐에 맞춰 지었어요",legend:EX,
       b:`<p>우리 서해는 갯벌과 밀물·썰물 차가 커서 바닥이 평평한 배를 썼어요. 짐을 얼마나 싣느냐에 따라 배의 안전이 크게 달라져요.</p>`,
       c:S=>ctl(picks("싣는 곡식 양","load",LOADS.map(x=>x[0]),S.load))+`<p>${LOADS[S.load][3]}</p>`,
       r:`조선의 평저선 구조와 조운선·판옥선 같은 전통 배의 이름과 항해 기술은 ‘전통 기술과 항해(heritage)’ 앱에서 이어서 배워요.`,
       scene:S=>{
         const ld=LOADS[S.load];
         const bt=part("megaworks3Boat","bt",-100,0,{w:124,d:62,h:76,sail:1,cargo:ld[1],st:ld[2]});
         const safeB=part("bar","sb",160,0,{w:66,d:58,h:[140,105,36][S.load],m:["green","sun","bad"][S.load],grow:1});
         return {B:[bt,safeB],L:[under(bt,ld[0]),above(safeB,S.load===2?"뒤집힐 위험!":"파도 여유 높이",{tone:S.load===2?"bad":"ok"})],V:[[160,0,175]]};
       }},
      {n:"운반하는 몫",k:"직접 해보기",h:"운반하는 사람의 몫 계산",
       b:`<p>뱃사공 품삯과 배 유지비(<b>선가</b>)로 세곡의 일부를 떼어 줬어요.</p>`,
       c:S=>{ const sh=Math.round(S.grain*S.fee/100); return ctl(range("배 1척 세곡","grain",S.grain,500,1000,100,num(S.grain)+"석","500석","1,000석")+range("운반 몫(예시)","fee",S.fee,8,20,2,S.fee+"%","8%","20%"))+`<p>운반 몫 <b>${num(sh)}석</b>, 경창 <b>${num(S.grain-sh)}석</b>. 거리가 멀수록 비율이 커요.</p>`; },
       r:`후기에는 민간 배(사선)를 빌려 운임을 주는 방식이 늘었어요.`,
       scene:S=>{
         const sh=Math.round(S.grain*S.fee/100), net=S.grain-sh;
         const bt=part("megaworks3Boat","bt",-170,0,{sail:1,cargo:4});
         const b1=part("bar","net",60,-60,{w:72,d:60,h:Math.max(12,net*.16),m:"acc",grow:1});
         const b2=part("bar","fee",60,75,{w:72,d:60,h:Math.max(12,sh*.16),m:"sun",grow:1});
         return {B:[bt,b1,b2],L:[under(bt,`총 ${num(S.grain)}석`),above(b1,`경창 ${num(net)}석`,{tone:"ok"}),above(b2,`운반 몫 ${num(sh)}석`,{tone:"sun"})],W:[link(bt,b1,{at:-50}),link(bt,b2,{at:-50})],V:[[60,-60,180]]};
       }},
      {n:"육로 대 수로",k:"직접 해보기",h:"산길 육로와 바닷길 비교",legend:EX,
       b:`<p>남쪽에서 한양으로 곧장 가려면 큰 산맥을 넘어야 해요. 지역마다 육로와 수로의 유불리가 달랐어요.</p>`,
       c:S=>{ const r=ROUTES[S.rt]; return ctl(picks("출발 지역","rt",ROUTES.map(x=>x[0]),S.rt))+`<p>육로 ${r[1]}km(<b>${r[2]}일</b>) 대 수로 ${r[3]}km(<b>${r[4]}일</b>). ${r[5]}</p>`; },
       r:`경상도 세곡은 문경새재를 넘어 충주에서 남한강 배에 싣는 방식이 널리 쓰였어요.`,
       scene:S=>{
         const r=ROUTES[S.rt];
         const ct=part("megaworks3Cart","ct",-170,-75,{cargo:2}), bt=part("megaworks3Boat","bt",-170,75,{sail:1,cargo:4});
         const b1=part("bar","d1",150,-75,{w:68,d:58,h:r[2]*8,m:"card",grow:1}), b2=part("bar","d2",150,75,{w:68,d:58,h:r[4]*8,m:"acc",grow:1});
         return {B:[ct,bt,b1,b2],L:[above(ct,"육로",{tone:"mute"}),under(bt,"수로"),above(b1,`육로 ${r[2]}일`,{tone:"mute"}),under(b2,`수로 ${r[4]}일`,{tone:"sun"})],W:[link(ct,b1),link(bt,b2)],V:[[150,-75,180]]};
       }},
      {n:"사고의 책임",k:"직접 해보기",h:"배가 가라앉으면 누가 책임졌을까요?",legend:EX,
       b:`<p>세곡선이 침몰하면 나라 세금이 통째로 사라졌어요. 그래서 사고 원인을 두고 <b>여러 해석과 다툼</b>이 벌어졌어요.</p>`,
       c:S=>ctl(picks("사고 상황","cause",CAUSES.map(x=>x[0]),S.cause))+`<p>${CAUSES[S.cause][1]}</p>`,
       r:`실제 기록에는 폭풍 피해로 억울하게 물어낸 사공의 호소와, 고의 침몰을 단속하는 법령이 함께 남아 있어요.`,
       scene:S=>{
         const bt=part("megaworks3Boat","bt",-165,0,{sail:1,cargo:3,st:"bad"});
         const doc=part("doc","dc",20,-65,{w:52,d:22,h:64,m:S.cause===2?"bad":"white"});
         const cr=part("crowd","cr",170,35,{w:102,d:80,h:42,n:6});
         return {B:[bt,doc,cr],L:[under(bt,"침몰 현장"),above(doc,["기상 조사","과적 조사","부정 적발"][S.cause],{tone:S.cause===2?"bad":"sun"}),under(cr,"사공과 관리")],W:[link(bt,doc),link(doc,cr)]};
       }},
      {n:"오늘의 물류",k:"개념",h:"조창과 조운선은 오늘의 항구와 같아요",legend:EX,
       b:`<p>작은 고을의 곡식을 조창에 모았다가 큰 배로 옮겨 경창에서 나누는 방식은, 오늘날 <b>물류센터와 컨테이너선</b> 구조와 닮았어요.</p><p>달라진 것은 노와 돛이 엔진과 철도·트럭으로 바뀐 점이에요.</p>`,
       r:`증기선과 철도가 연 근대 운송은 ‘산업혁명 기술(industry)’에서, 오늘날 공장과 물류 흐름은 ‘만들기와 공장(factory)’ 앱에서 이어져요.`,
       scene:()=>{
         const jc=part("tower","jc",-220,0,{w:70,d:62,h:84,m:"card"}), bt=part("megaworks3Boat","bt",-65,0,{sail:1,cargo:4});
         const hub=part("tower","hb",115,0,{w:76,d:68,h:106,m:"acc"}), bl=part("belt","bl",245,0,{w:120,d:48,h:28});
         return {B:[jc,bt,hub,bl],L:[under(jc,"옛 조창"),above(bt,"조운선"),under(hub,"오늘 물류 허브"),above(bl,"자동 분류",{tone:"sun"})],W:[link(jc,bt,{flow:go2(1.8,"sun",2)}),link(bt,hub),link(hub,bl)]};
       }}
    ]
  };
})();

/* ───────── 6. 큰 공사와 나라의 흔들림 ───────── */
const SUIFALL=(()=>{
  const YEARS=[605,606,607,608,609,610,611,612,613,614];
  const JOBS=[
    {n:"대운하 공사",y:[605,606,608,609,610],m:"acc"},
    {n:"동도·궁궐·장성",y:[605,606,607,608],m:"sun"},
    {n:"고구려 원정",y:[611,612,613,614],m:"bad"}
  ];
  const activeJobs=yr=>JOBS.filter(j=>j.y.includes(yr));
  const harvest=(draft,busy)=>{ const drop=busy?draft*1.6:draft*0.25, food=Math.max(200,1000*(1-drop/100)), need=800+(busy?draft*2:draft*.5); return {food,need}; };
  const FACTORS=[
    ["대운하·궁궐 공사","짧은 기간에 막대한 인력과 물자를 연달아 동원해 백성의 피로가 크게 쌓였어요."],
    ["고구려 원정 실패","대규모 군대와 군량 수송이 거듭 실패하며 인명과 재정 타격이 컸어요."],
    ["홍수와 흉년","큰비와 가뭄 같은 자연재해가 겹쳐 굶주림과 유랑민이 늘었어요."],
    ["정치 갈등과 반란","지배층 내부의 불만과 각지의 반란이 퍼지며 나라를 수습하기 어려워졌어요."]
  ];
  const netCurve=yr=>-420+yr*13.5; // 예시: 초기 큰 부담 → 수십 년 뒤 큰 누적 이익
  const yearlyLoad=(span,pay)=>Math.round((100/span)*(pay?0.75:1));
  return {
    id:"sui-fall",title:"큰 공사와 나라의 흔들림",sub:"거대한 공사가 나라에 어떤 부담을 주었고, 왜 한 가지 이유로만 말하기 어려운지 살펴봐요.",legend:SIM,
    key:"수나라 멸망 대운하 고구려 원정 부역 농사철 여러 원인 평가",
    init:()=>({step:0,yr:3,draft:20,busy:1,fac:0,yrs:40,span:10,pay:0}),
    goals:[["짧게 끝난 수나라의 흐름",0],["한 시기에 겹친 큰 사업들",1],["부역과 농사철의 충돌",2],["한 가지 원인으로 단정 못해요",3],["비용의 시대와 이득의 시대",4],["속도·분담과 갈리는 평가",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["수나라 존속","581~618년(37년)",1],["뒤이은 당나라","약 290년",0]];
      if(s===1){ const yr=YEARS[S.yr], act=activeJobs(yr); return [["살펴보는 해",`${yr}년`,0],["겹친 큰 일",`${act.length}가지`,act.length>=2?1:0]]; }
      if(s===2){ const h=harvest(S.draft,S.busy); return [["예시 수확량",`${num(h.food)}석`,h.food<h.need?1:0],["필요 식량",`${num(h.need)}석`,0]]; }
      if(s===3) return [["지금 보는 요인",FACTORS[S.fac][0],1],["핵심 평가","여러 원인 복합",0]];
      if(s===4){ const v=netCurve(S.yrs); return [["완성 뒤",`${S.yrs}년`,0],["누적 효과(예시)",v<0?`부담 ${num(-v)}`:`이득 +${num(v)}`,1]]; }
      if(s===5) return [["공사 기간",`${S.span}년`,0],["한 해 동원 부담",`${yearlyLoad(S.span,S.pay)}점`,1]];
      return [["역사 평가","시각마다 갈려요",1]];
    },
    steps:[
      {n:"짧은 수나라",k:"개념",h:"오랜 분열을 끝냈지만 40년이 채 안 갔어요",legend:EX,
       b:`<p>수나라(581~618년)는 수백 년의 분열을 끝내고 중국을 통일했지만, <b>37년</b> 만에 막을 내렸어요.</p><p>그 짧은 시간 동안 대운하처럼 거대한 사업을 밀어붙였기에, 큰 공사와 나라의 흔들림을 함께 살펴보는 대표 사례가 됐어요.</p>`,
       r:`바로 뒤를 이은 당나라는 약 290년 동안 이어졌어요. 수나라가 만든 제도와 물길을 상당 부분 이어받아 다듬었기 때문이에요.`,
       scene:()=>{
         const b1=part("bar","sui",-150,0,{w:76,d:66,h:28,m:"bad",grow:1});
         const b2=part("bar","tang",0,0,{w:76,d:66,h:145,m:"acc",grow:1,delay:60});
         const b3=part("bar","song",150,0,{w:76,d:66,h:160,m:"green",grow:1,delay:120});
         return {B:[b1,b2,b3],L:[above(b1,"수나라 37년",{tone:"bad"}),above(b2,"당나라 약 290년",{tone:"sun"}),above(b3,"송나라 약 319년",{tone:"ok"})],V:[[0,0,185]]};
       }},
      {n:"겹친 공사들",k:"직접 해보기",h:"대운하·궁궐·원정이 몰렸어요",legend:EX,
       b:`<p>수 양제 시기에는 <b>대운하, 동도 궁궐, 장성 보수, 고구려 원정</b>이 10년 안에 연달아 겹쳤어요.</p>`,
       c:S=>{ const yr=YEARS[S.yr], act=activeJobs(yr); return ctl(range("연도","yr",S.yr,0,9,1,yr+"년","605년","614년"))+`<p>${yr}년 겹친 사업: <b>${act.map(x=>x.n).join(" · ")}</b>. ${act.length>=2?"한 해에 두 큰 동원이 겹쳐 부담이 치솟았어요.":"지친 상태에서 큰 원정이 이어졌어요."}</p>`; },
       r:`605~610년 운하·궁궐 뒤 612~614년 세 차례 고구려 원정이 잇따랐어요.`,
       scene:S=>{
         const yr=YEARS[S.yr], B=[];
         JOBS.forEach((j,rI)=>{
           YEARS.forEach((y,cI)=>{
             const on=j.y.includes(y), curY=y===yr;
             B.push(part("bar",`g_${rI}_${cI}`,-225+cI*50,-85+rI*85,{w:36,d:44,h:on?(curY?56:32):6,m:on?(curY?"sun":j.m):"off"}));
           });
         });
         return {B,L:[{id:"j0",x:-295,y:-85,z:25,dy:0,text:"대운하",tone:"mute"},{id:"j1",x:-295,y:0,z:25,dy:0,text:"궁궐·장성",tone:"mute"},{id:"j2",x:-295,y:85,z:25,dy:0,text:"고구려 원정",tone:"mute"},{id:"yrL",x:-225+S.yr*50,y:145,z:0,dy:26,text:`${yr}년`,tone:"sun"}],V:[[250,100,60]]};
       }},
      {n:"농사철 부역",k:"직접 해보기",h:"일꾼이 빠지면 곡식이 줄어요",
       b:`<p>일꾼 100명 예시 마을이에요. 농사가 바쁜 철에 <b>부역</b>으로 많이 빼 가면 수확이 뚝 떨어져요.</p>`,
       c:S=>{ const h=harvest(S.draft,S.busy), short=h.food<h.need; return ctl(range("동원 비율","draft",S.draft,5,35,5,S.draft+"%","5%","35%")+picks("동원 시기","busy",["농한기(겨울)","농사철(봄·가을)"],S.busy))+`<p>수확 <b>${num(h.food)}석</b>, 필요 <b>${num(h.need)}석</b>. ${short?"<b>마을 식량이 모자라요!</b> 백성이 흩어져요.":"아직은 마을이 버틸 수 있어요."}</p>`; },
       r:`세금과 부역 제도의 규칙은 ‘나라를 움직인 제도(statecraft)’ 앱에서 자세히 다뤄요.`,
       scene:S=>{
         const h=harvest(S.draft,S.busy), short=h.food<h.need;
         const fld=part("pad","fld",-175,30,{w:160,d:130,h:10,m:short?"card":"green"});
         const fm=part("crowd","fm",-175,30,{z:10,w:110,d:90,h:38,n:Math.max(2,Math.round((100-S.draft)/12))});
         const wk=part("crowd","wk",-55,-135,{w:90,d:70,h:38,n:Math.max(1,Math.round(S.draft/5))});
         const b1=part("bar","fd",195,-45,{w:58,d:50,h:Math.max(12,h.food*.14),m:short?"bad":"green",grow:1});
         const b2=part("bar","nd",195,75,{w:58,d:50,h:Math.max(12,h.need*.14),m:"steel",grow:1});
         return {B:[fld,fm,wk,b1,b2],L:[under(fld,"마을 농사"),above(wk,`동원 ${S.draft}%`,{tone:"sun"}),above(b1,`수확 ${num(h.food)}석`,{tone:short?"bad":"ok"}),under(b2,`필요 ${num(h.need)}석`)],W:[link(fld,wk,{flow:go2(1.8,"sun",2)})],V:[[195,-45,175]]};
       }},
      {n:"여러 원인",k:"직접 해보기",h:"큰 공사 하나로 망했다고 단정 못 해요",legend:EX,
       b:`<p>수나라가 짧게 끝난 까닭을 대운하 하나만으로 설명하기는 어려워요. <b>네 가지 압력</b>이 서로 맞물렸다는 평가가 많아요.</p>`,
       c:S=>ctl(picks("원인 살펴보기","fac",FACTORS.map(x=>x[0]),S.fac))+`<p><b>${FACTORS[S.fac][0]}</b>: ${FACTORS[S.fac][1]}</p>`,
       r:`역사에서는 큰 사건을 한 가지 원인으로만 잘라 말하지 않아요. 대운하 부담은 여러 원인 가운데 중요한 하나였어요.`,
       scene:S=>{
         const ctr=part("tower","sui",0,0,{w:84,d:76,h:108,m:"navy",st:"busy"});
         const pos=[[-195,-95],[195,-95],[-195,95],[195,95]], icons=["gear","shield","bolt","chat"];
         const bs=pos.map(([x,y],i)=>part("safe","f"+i,x,y,{w:64,d:56,h:66,icon:icons[i],m:i===S.fac?"bad":"card"}));
         return {B:[ctr,...bs],L:[above(ctr,"흔들린 수나라",{tone:"bad"}),...bs.map((b,i)=>i<2?above(b,FACTORS[i][0],{tone:i===S.fac?"sun":"mute"}):under(b,FACTORS[i][0],{tone:i===S.fac?"sun":"mute"}))],W:bs.map((b,i)=>({...link(b,ctr),tone:i===S.fac?"bad":"road",flow:i===S.fac?go2(1.4,"bad",2):null}))};
       }},
      {n:"이득은 뒤로",k:"직접 해보기",h:"비용은 지금, 이득은 뒤 나라가",
       b:`<p>운하는 <b>짓는 순간 비용이 몰리고</b>, 교역과 조운 이익은 수십 년에 걸쳐 돌아와요.</p>`,
       c:S=>{ const v=netCurve(S.yrs); return ctl(range("완성 뒤 지난 세월","yrs",S.yrs,0,100,10,S.yrs+"년","0년(수나라)","100년(당나라)"))+`<p>${S.yrs}년째 예시 누적: <b>${v<0?`부담(${num(v)})`:`이득(+${num(v)})`}</b>. ${v<0?"당대에는 큰 대가만 먼저 보였어요.":"뒤이은 당나라가 긴 번영의 열매를 거뒀어요."}</p>`; },
       r:`큰 공사는 비용을 치른 세대와 이득을 보는 세대가 다를 수 있어요.`,
       scene:S=>{
         const ys=seq(11,i=>i*10), vs=ys.map(netCurve);
         const B=ys.map((y,i)=>{ const v=vs[i], pos=v>=0; return part("bar","y"+i,-250+i*50,pos?-20:45,{w:36,d:44,h:Math.max(8,Math.abs(v)*.16),m:y===S.yrs?"sun":pos?"green":"bad",grow:1}); });
         const idx=S.yrs/10, v=vs[idx];
         return {B,L:[above(B[idx],`${S.yrs}년: ${v<0?"부담":"이득"}`,{tone:v<0?"bad":"ok"}),{id:"z0",x:-155,y:120,z:0,dy:50,text:"수나라(초기 부담)",tone:"mute"},{id:"z1",x:200,y:-75,z:0,dy:-20,text:"당나라(누적 이득)",tone:"mute"}],V:[[250,-20,175]]};
       }},
      {n:"비용과 쓰임",k:"직접 해보기",h:"속도와 분담이 결과를 갈라요",
       b:`<p>같은 규모(예시 100만 명·년)라도 <b>기간을 나누고 품삯을 주면</b> 한 해 부담이 확 줄어요.</p>`,
       c:S=>{ const ld=yearlyLoad(S.span,S.pay); return ctl(range("공사 기간","span",S.span,5,25,5,S.span+"년","5년(급함)","25년(여유)")+picks("조달 방식","pay",["강제 부역","품삯·세금 분산"],S.pay))+`<p>연간 부담 지수 <b>${ld}점</b>. ${ld>12?"너무 급해 사회가 버티기 어려워요.":ld>6?"관리 여부에 따라 버틸 수 있어요.":"농사와 균형을 맞추며 지을 수 있어요."}</p>`; },
       r:`공사가 좋은지는 ‘무엇을 지었나’와 ‘감당할 속도였나’를 함께 봐야 해요.`,
       scene:S=>{
         const ld=yearlyLoad(S.span,S.pay);
         const b=part("bar","ld",-120,0,{w:84,d:72,h:Math.max(14,ld*8),m:ld>12?"bad":ld>6?"sun":"green",grow:1});
         const cr=part("crowd","cr",125,0,{w:130,d:105,h:44,n:9,gray:ld>12?3:9});
         return {B:[b,cr],L:[above(b,`연간 부담 ${ld}점`,{tone:ld>12?"bad":ld>6?"sun":"ok"}),under(b,`${S.span}년 분산`),under(cr,ld>12?"백성 피로 극심":"생활과 균형")],V:[[-120,0,185]]};
       }},
      {n:"갈리는 평가",k:"개념",h:"같은 대운하를 두고도 평가가 갈려요",legend:EX,
       b:`<table class="calc"><tr><th>시각</th><th>무게를 두는 점</th></tr><tr><td><b>비판적 평가</b></td><td>지나치게 빠른 공사와 무리한 동원으로 당대 백성이 큰 고통을 겪었어요.</td></tr><tr><td><b>긍정적 평가</b></td><td>남북을 이어 수백 년 동안 중국 경제와 통합을 떠받친 기반이 됐어요.</td></tr></table><p>학자마다 어느 쪽에 무게를 두느냐에 따라 평가가 갈려요. <b>비용과 쓰임을 함께</b> 보는 눈이 중요해요.</p>`,
       r:`역사 속 거대한 공사를 평가할 때는 “누가 대가를 치렀고, 누가 언제 혜택을 얻었는가”를 나란히 놓아 보아요.`,
       scene:()=>{
         const l=part("crowd","l",-220,0,{w:116,d:92,h:44,n:8}), h=part("hub","h",0,0,{m:"sun",icon:"split"});
         const r=part("megaworks3Boat","r",220,0,{cargo:5,m:"card"});
         return {B:[l,h,r],L:[under(l,"당대의 부담"),above(h,"비용과 쓰임",{tone:"sun",dy:-36}),under(r,"수백 년의 쓰임")],W:[link(l,h),link(h,r)]};
       }}
    ]
  };
})();
