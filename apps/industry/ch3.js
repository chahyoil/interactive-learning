"use strict";
/* ═════════ 3장 쇠와 길과 바다 ═════════ */

{ // ───── 3장 전용 그림 부품 (배, 용광로·전로, 기차·수레)
  const WATER=["#a9d6f5","#5ea7dd","#3b82b8"];
  const COAL=["#4d525c","#2e323a","#1b1e24"];
  const BRICK=["#d88868","#b25a3c","#873e26"];
  const IRON=["#677487","#465264","#2d3645"];
  const BRASS=["#f7d98b","#d9a743","#ad7d24"];
  const WOOD=["#dfb986","#bd8e55","#966b38"];

  // 1. 배(운하 바지선, 돛배, 외륜선, 스크루선, 철선 부력 단면)
  ART.industry3Ship=(w,d,h,o)=>{
    const k=o.kind||"barge", m=o.m?MAT[o.m]:(k==="barge"||k==="sail"?WOOD:IRON);
    const q=v=>v.toFixed(1), midY=d/2;
    const hullBox=(z0,hh,hm,bow=true)=>{
      const bx=bow?w*.8:w, tip=w, z1=z0+hh;
      let s=cube(0,d*.1,z0,bx,d*.8,hh,hm);
      if(bow){
        s+=pg([[bx,d*.1,z1],[tip,midY,z1],[bx,d*.9,z1]],hm[0]);
        s+=pg([[bx,d*.9,z1],[tip,midY,z1],[tip,midY,z0+hh*.25],[bx,d*.9,z0]],hm[1]);
        s+=pg([[bx,d*.1,z1],[tip,midY,z1],[tip,midY,z0+hh*.25],[bx,d*.1,z0]],hm[2]);
      }
      return s;
    };
    const smokePuffs=(sx,sy,sz,amt)=>{
      if(!amt) return "";
      let s="";
      const n=Math.max(1,Math.round(amt*4));
      for(let i=0;i<n;i++){
        const [a,b]=P(sx-i*14,sy,sz+10+i*10);
        s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(5+i*2.8)}" style="fill:rgba(120,130,145,${(.58-i*.1).toFixed(2)})"/>`;
      }
      return s;
    };
    // 부력 단면(수조 속 쇠 배 vs 쇳덩이)
    if(k==="hull"){
      const wl=Math.max(.2,Math.min(.9,o.wl??.72)), wh=h*wl, sink=Math.max(0,Math.min(1.15,o.sink??.4));
      let s=cube(0,0,0,w,d,h*.08,MAT.steel);
      // 뒤쪽 수조 벽과 물
      s+=pg([[0,0,wh],[w,0,wh],[w,d,wh],[0,d,wh]],"rgba(125,190,240,.35)",NOL);
      const isLump=o.hull==="lump";
      if(isLump){
        // 속이 찬 쇳덩이: 바닥에 가라앉음
        const lz=h*.08;
        s+=cube(w*.36,d*.28,lz,w*.28,d*.44,h*.28,IRON);
      } else {
        // 속이 빈 쇠 배: sink 비율만큼 잠김
        const bh=h*.44, bz=sink>=1?h*.08:Math.max(h*.08,wh-bh*Math.min(.95,sink*.82));
        s+=cube(w*.12,d*.16,bz,w*.76,d*.68,bh,IRON);
        // 속이 비어 있음을 보여 주는 안쪽 공간
        s+=onT(w*.18,d*.24,w*.64,d*.52,bz+bh,"#263142");
        const cg=o.cargo||0;
        if(cg>0){
          const ch=Math.max(4,bh*.62*Math.min(1,cg));
          s+=cube(w*.22,d*.28,bz+bh*.22,w*.56,d*.44,ch,MAT.sun);
        }
      }
      // 앞쪽 반투명 물막
      s+=onF(0,h*.08,w,wh-h*.08,d,"rgba(86,162,224,.38)");
      s+=onR(0,h*.08,d,wh-h*.08,w,"rgba(62,134,196,.36)");
      s+=line([[0,d,wh],[w,d,wh],[w,0,wh]],"#3b82b8",2);
      return s;
    }
    let s="";
    const hh=h*.34, z0=4;
    if(k==="barge"){
      s+=hullBox(z0,hh,m,true);
      const c=o.coal??.8;
      if(c>0){
        const ch=Math.max(6,h*.34*c);
        s+=cube(w*.1,d*.2,z0+hh,w*.56,d*.6,ch*.55,COAL);
        s+=pg([[w*.1,d*.2,z0+hh+ch*.55],[w*.38,midY,z0+hh+ch],[w*.66,d*.2,z0+hh+ch*.55]],COAL[0]);
        s+=pg([[w*.1,d*.8,z0+hh+ch*.55],[w*.38,midY,z0+hh+ch],[w*.66,d*.8,z0+hh+ch*.55]],COAL[1]);
        s+=pg([[w*.66,d*.2,z0+hh+ch*.55],[w*.38,midY,z0+hh+ch],[w*.66,d*.8,z0+hh+ch*.55]],COAL[2]);
      }
      s+=cube(w*.04,d*.22,z0+hh,w*.12,d*.56,h*.18,MAT.white);
      return s;
    }
    if(k==="sail"){
      s+=hullBox(z0,hh,WOOD,true);
      const mz=z0+hh;
      s+=line([[w*.45,midY,mz],[w*.45,midY,h*.98]],"#6d4c2a",3.5);
      s+=pg([[w*.45,midY,h*.94],[w*.82,midY,h*.62],[w*.45,midY,mz+6]],"#fffdf5");
      s+=pg([[w*.45,midY,h*.9],[w*.16,midY,h*.56],[w*.45,midY,mz+10]],"#f4eee0");
      return s;
    }
    // 외륜선 / 스크루선
    const isScrew=k==="screw";
    // 스크루선은 선미 프로펠러가 뒤쪽(x=-8)에 보이게 그림
    if(isScrew){
      const ang=o.ang||0, [cx,cy]=P(-7,midY,z0+hh*.36), r=11;
      for(let i=0;i<3;i++){
        const a=ang+i*Math.PI*2/3;
        s+=`<ellipse cx="${q(cx+Math.cos(a)*5)}" cy="${q(cy+Math.sin(a)*5)}" rx="6.5" ry="3.2" transform="rotate(${q(a*57.3)} ${q(cx+Math.cos(a)*5)} ${q(cy+Math.sin(a)*5)})" style="fill:${BRASS[1]}"/>`;
      }
      s+=`<circle cx="${q(cx)}" cy="${q(cy)}" r="3.5" style="fill:${BRASS[2]}"/>`;
    }
    s+=hullBox(z0,hh,m,true);
    // 갑판 선실과 화물·석탄 칸
    if(o.coal!==undefined||o.cargo!==undefined){
      const co=Math.max(0,Math.min(1,o.coal||0)), cg=Math.max(0,Math.min(1,o.cargo||0));
      const bw=w*.62, cw=bw*co, gw=bw*cg;
      if(cw>2) s+=cube(w*.08,d*.2,z0+hh,cw,d*.6,h*.22,COAL);
      if(gw>2) s+=cube(w*.08+cw,d*.2,z0+hh,gw,d*.6,h*.22,MAT.sun);
    } else {
      s+=cube(w*.18,d*.24,z0+hh,w*.46,d*.52,h*.2,MAT.white);
    }
    // 굴뚝과 연기
    const fx=w*.44, fz=z0+hh+h*.18;
    s+=cyl(fx,midY,fz,w*.06,h*.36,IRON);
    s+=cyl(fx,midY,fz+h*.26,w*.062,h*.07,MAT.bad);
    s+=smokePuffs(fx,midY,fz+h*.36,o.smoke??.7);
    // 외륜 바퀴 (+y 앞쪽에 그려 잘 보이게)
    if(!isScrew){
      const ang=o.ang||0, [wx,wy]=P(w*.48,d*.96,z0+hh*.45), wr=16;
      s+=`<circle cx="${q(wx)}" cy="${q(wy)}" r="${q(wr)}" style="fill:${MAT.bad[1]}"/>`;
      for(let i=0;i<6;i++){
        const a=ang+i*Math.PI/3;
        s+=`<line class="i" x1="${q(wx-Math.cos(a)*wr)}" y1="${q(wy-Math.sin(a)*wr)}" x2="${q(wx+Math.cos(a)*wr)}" y2="${q(wy+Math.sin(a)*wr)}" style="stroke:#23211d;stroke-width:2.4"/>`;
      }
      s+=`<circle cx="${q(wx)}" cy="${q(wy)}" r="4.5" style="fill:${BRASS[0]}"/>`;
    }
    return s;
  };
  SIZE.industry3Ship=[150,62,72];

  // 2. 용광로·코크스 가마·베서머 전로
  ART.industry3Furnace=(w,d,h,o)=>{
    const k=o.kind||"blast", q=v=>v.toFixed(1), cx=w/2, cy=d/2;
    if(k==="kiln"){
      const hot=o.hot||0;
      let s=cube(w*.06,d*.08,0,w*.88,d*.84,h*.48,BRICK);
      s+=cyl(cx,cy,h*.48,w*.34,h*.22,BRICK);
      s+=cyl(cx,cy,h*.7,w*.12,h*.2,IRON);
      // 앞쪽 가마 입구 (열기에 따라 색 변화)
      const col=hot>.7?"#ff9f38":hot>.3?"#d9532f":"#2b2f38";
      s+=onF(w*.3,h*.06,w*.4,h*.3,d*.92,col);
      if(hot>0){
        for(let i=0;i<3;i++){
          const [a,b]=P(cx,cy,h*.94+i*10);
          s+=`<circle class="n" cx="${q(a+i*5)}" cy="${q(b)}" r="${q(6+i*2.5)}" style="fill:rgba(130,135,145,${(.65*hot).toFixed(2)})"/>`;
        }
      }
      return s;
    }
    if(k==="bessemer"){
      const fl=o.flame??0, blow=o.blow||0, tilt=o.tilt||0, lance=o.lance||0;
      let s="";
      // 받침 다리 2개
      s+=cube(w*.08,d*.36,0,w*.14,d*.28,h*.52,IRON);
      s+=cube(w*.78,d*.36,0,w*.14,d*.28,h*.52,IRON);
      // 아래 송풍관
      if(!lance) s+=line([[w*.02,cy,h*.14],[cx,cy,h*.14],[cx,cy,h*.26]],blow?"#5ea7dd":"#8795a8",5);
      // 전로 몸통
      const bx=tilt?cx+14:cx, by=cy;
      s+=cyl(bx,by,h*.24,w*.26,h*.42,IRON);
      // 전로 위 좁아지는 입구
      s+=cyl(bx,by,h*.66,w*.17,h*.12,MAT.navy);
      // 안쪽 쇳물 단면 창
      const meltCol=fl>=2?"#fff1b8":fl===1?"#ff9933":"#e04b24";
      s+=onF(bx-w*.16,h*.3,w*.32,h*.28,by+w*.24,meltCol);
      // 현대 순산소 랜스
      if(lance) s+=line([[bx,by,h*1.05],[bx,by,h*.62]],"#38bdf8",4.5);
      // 불꽃! (0: 짧은 붉은 불티, 1: 주황 불꽃, 2: 눈부신 흰빛 불꽃, 3: 뚝 줄어든 완료 불꽃, 4: 갈색 연기)
      if(blow){
        const [fx,fy]=P(bx,by,h*.78);
        if(fl===0){
          s+=`<path d="M${q(fx-8)} ${q(fy)} Q${q(fx)} ${q(fy-24)} ${q(fx+8)} ${q(fy)}Z" style="fill:#e24a2b"/>`;
        } else if(fl===1){
          s+=`<path d="M${q(fx-13)} ${q(fy)} Q${q(fx)} ${q(fy-48)} ${q(fx+13)} ${q(fy)}Z" style="fill:#ff8c24"/>`;
          s+=`<path class="n" d="M${q(fx-7)} ${q(fy)} Q${q(fx)} ${q(fy-30)} ${q(fx+7)} ${q(fy)}Z" style="fill:#ffd54f"/>`;
        } else if(fl===2){
          s+=`<path d="M${q(fx-16)} ${q(fy)} Q${q(fx)} ${q(fy-64)} ${q(fx+16)} ${q(fy)}Z" style="fill:#ffe066"/>`;
          s+=`<path class="n" d="M${q(fx-10)} ${q(fy)} Q${q(fx)} ${q(fy-48)} ${q(fx+10)} ${q(fy)}Z" style="fill:#ffffff"/>`;
        } else if(fl===3){
          s+=`<path d="M${q(fx-7)} ${q(fy)} Q${q(fx)} ${q(fy-18)} ${q(fx+7)} ${q(fy)}Z" style="fill:#93c5fd"/>`;
        } else if(fl>=4){
          s+=`<circle class="n" cx="${q(fx)}" cy="${q(fy-18)}" r="12" style="fill:#8d5b3e"/>`;
          s+=`<circle class="n" cx="${q(fx+6)}" cy="${q(fy-32)}" r="15" style="fill:rgba(120,76,48,.75)"/>`;
        }
      }
      // 기울여 쇳물 붓는 모습
      if(tilt){
        const [px,py]=P(bx+w*.2,by,h*.68);
        s+=`<path class="n" d="M${q(px)} ${q(py)} L${q(px+16)} ${q(py+58)}" style="stroke:#ff9e2c;stroke-width:6;stroke-linecap:round"/>`;
      }
      return s;
    }
    // 고로 (blast furnace)
    const hot=o.hot||0, blast=o.blast||0, molten=o.molten||0, ls=o.layers||[];
    let s=cube(w*.06,d*.06,0,w*.88,d*.88,h*.14,MAT.steel);
    // 본체
    s+=cyl(cx,cy,h*.14,w*.38,h*.52,BRICK);
    s+=cyl(cx,cy,h*.66,w*.26,h*.28,IRON);
    // 단면 창 (코크스/철광석/석회석 층)
    s+=onF(w*.24,h*.18,w*.52,h*.52,d*.82,"#242933");
    const colMap={c:"#2b303a",o:"#b84a32",l:"#e8e4d8"};
    const nL=Math.min(6,ls.length);
    for(let i=0;i<nL;i++){
      const lh=h*.44/6;
      s+=onF(w*.26,h*.22+i*lh,w*.48,lh-1.5,d*.83,colMap[ls[i]]||"#666");
    }
    // 하단 노심 불빛 & 쇳물
    if(hot>0) s+=onF(w*.26,h*.18,w*.48,h*.12,d*.83,hot>.7?"#ff9922":"#d94b26");
    if(molten) s+=cube(w*.36,d*.84,h*.04,w*.28,d*.18,h*.08,MAT.sun);
    // 옆 송풍관
    if(blast>0) s+=line([[w*.98,cy,h*.28],[w*.78,cy,h*.28]],blast>.5?"#ff8c24":"#5ea7dd",5);
    return s;
  };
  SIZE.industry3Furnace=[110,110,150];

  // 3. 증기기관차·객차·마차 (오르막 기울기 slope 지원)
  ART.industry3Train=(w,d,h,o)=>{
    const k=o.kind||"loco", sl=o.slope||0, q=v=>v.toFixed(1), ang=o.ang||0;
    const Q=(x,y,z)=>[x,y,z+x*sl];
    const boxS=(x,y,z,bw,bd,bh,m)=>{
      const X=x+bw, Y=y+bd, T=z+bh;
      return pg([Q(x,y,T),Q(X,y,T),Q(X,Y,T),Q(x,Y,T)],m[0])
        +pg([Q(x,Y,T),Q(X,Y,T),Q(X,Y,z),Q(x,Y,z)],m[1])
        +pg([Q(X,Y,T),Q(X,y,T),Q(X,y,z),Q(X,Y,z)],m[2]);
    };
    const wheelAt=(wx,wy,wz,r,col)=>{
      const [cx,cy]=P(...Q(wx,wy,wz));
      let s=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:${col}"/>`;
      for(let i=0;i<4;i++){
        const a=ang+i*Math.PI/4;
        s+=`<line class="i" x1="${q(cx-Math.cos(a)*r*.78)}" y1="${q(cy-Math.sin(a)*r*.78)}" x2="${q(cx+Math.cos(a)*r*.78)}" y2="${q(cy+Math.sin(a)*r*.78)}" style="stroke:#fff;stroke-width:1.4"/>`;
      }
      return s+`<circle cx="${q(cx)}" cy="${q(cy)}" r="2.8" style="fill:#23211d"/>`;
    };
    let s="";
    if(k==="cart"){
      s+=boxS(w*.12,d*.18,14,w*.72,d*.64,h*.36,WOOD);
      const co=o.coal??.8;
      if(co>0) s+=boxS(w*.18,d*.24,14+h*.36,w*.6,d*.52,h*.22*co,COAL);
      s+=wheelAt(w*.28,d*.86,12,11,WOOD[2])+wheelAt(w*.7,d*.86,12,11,WOOD[2]);
      if(o.horse) s+=line([Q(w*.84,d*.5,24),Q(w*1.02,d*.5,24)],"#6d4c2a",3);
      return s;
    }
    if(k==="car"){
      const isPass=o.cargo==="pass";
      s+=boxS(w*.06,d*.14,14,w*.88,d*.72,h*(isPass?.52:.34),isPass?(o.m?MAT[o.m]:MAT.acc):IRON);
      if(isPass){
        for(let i=0;i<4;i++) s+=pg([Q(w*(.14+i*.2),d*.87,14+h*.4),Q(w*(.26+i*.2),d*.87,14+h*.4),Q(w*(.26+i*.2),d*.87,14+h*.2),Q(w*(.14+i*.2),d*.87,14+h*.2)],"#ffe9a6",NOL);
      } else {
        s+=boxS(w*.12,d*.2,14+h*.34,w*.76,d*.6,h*.18,COAL);
      }
      s+=wheelAt(w*.24,d*.88,11,10,IRON[1])+wheelAt(w*.76,d*.88,11,10,IRON[1]);
      return s;
    }
    // 증기기관차 (loco)
    const bm=o.m?MAT[o.m]:IRON;
    // 하부 프레임
    s+=boxS(w*.04,d*.16,14,w*.92,d*.68,10,MAT.navy);
    // 운전실·화실(뒤쪽)
    s+=boxS(w*.04,d*.16,24,w*.28,d*.68,h*.5,MAT.bad);
    s+=pg([Q(w*.08,d*.85,24+h*.4),Q(w*.26,d*.85,24+h*.4),Q(w*.26,d*.85,24+h*.22),Q(w*.08,d*.85,24+h*.22)],"#ffe399",NOL);
    // 보일러 몸통
    s+=boxS(w*.32,d*.2,24,w*.56,d*.6,h*.36,bm);
    // 보일러 단면 관(tubes 옵션이 있을 때)
    if(o.tubes){
      s+=pg([Q(w*.35,d*.81,24+h*.32),Q(w*.85,d*.81,24+h*.32),Q(w*.85,d*.81,24+h*.04),Q(w*.35,d*.81,24+h*.04)],"#3b82b8",NOL);
      const rows=Math.min(7,Math.max(1,Math.round(Math.sqrt(o.tubes)*1.3)));
      for(let i=0;i<rows;i++){
        const tz=24+h*(.08+.22*(i+.5)/rows);
        s+=line([Q(w*.36,d*.82,tz),Q(w*.84,d*.82,tz)],"#ffae34",rows>4?2:3.5);
      }
    }
    // 증기 돔 + 굴뚝
    s+=boxS(w*.46,d*.36,24+h*.36,w*.12,d*.28,h*.14,BRASS);
    s+=boxS(w*.72,d*.36,24+h*.36,w*.12,d*.28,h*.32,MAT.navy);
    // 연기
    const sm=o.smoke??.6;
    if(sm>0){
      const n=Math.max(1,Math.round(sm*4));
      for(let i=0;i<n;i++){
        const [sx,sy]=P(...Q(w*.78-i*15,d*.5,24+h*.72+i*9));
        s+=`<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="${q(5+i*2.8)}" style="fill:rgba(130,138,150,${(.62-i*.11).toFixed(2)})"/>`;
      }
    }
    // 바퀴 + 커넥팅 로드
    s+=wheelAt(w*.24,d*.86,14,14,MAT.bad[1])+wheelAt(w*.56,d*.86,14,14,MAT.bad[1])+wheelAt(w*.82,d*.86,10,9,IRON[0]);
    s+=line([Q(w*.24,d*.88,14),Q(w*.56,d*.88,14)],BRASS[0],3);
    // 헛돌 때 불꽃
    if(o.slip){
      const [kx,ky]=P(...Q(w*.56,d*.86,2));
      s+=`<path class="i" d="M${q(kx-10)} ${q(ky+2)} L${q(kx-18)} ${q(ky-4)} M${q(kx-6)} ${q(ky+4)} L${q(kx-16)} ${q(ky+6)} M${q(kx+6)} ${q(ky+2)} L${q(kx+14)} ${q(ky-3)}" style="stroke:#ff9922;stroke-width:2.6"/>`;
    }
    return s;
  };
  SIZE.industry3Train=[148,58,86];
}

/* ───────── 1. 석탄과 운하 ───────── */
const COALCANAL=(()=>{
  const PER_ROAD=[.5,1], WAY=[["흙길 마차",.5],["자갈길 마차",1],["운하 바지선",30]];
  const SEAS=[
    ["맑은 봄·가을","물이 알맞아 배가 막힘없이 다녀요.","정상 8시간"],
    ["한겨울 추위","운하 물이 꽁꽁 얼어 배가 갇혀요.","운행 중단"],
    ["심한 가뭄","물이 줄어 배 바닥이 닿아요.","운행 중단"],
    ["가파른 산악","갑문을 수십 번 거쳐야 해서 아주 느려요.","약 18시간"]
  ];
  return {
    id:"coal-canal", title:"석탄과 운하", sub:"무거운 석탄을 멀리 나르려고 물길을 팠어요.",
    legend:EX, key:"석탄 운하 바지선 마차 갑문 브리지워터 로마 수로",
    init:()=>({step:0,h:2,rd:0,way:2,pull:1,wl:0,boats:4,cap:30,sea:0}),
    goals:[["땅길 운반의 한계",0],["물길이 끄는 힘",1],["갑문으로 높이 잇기",2],["운하 시대와 수송량",3],["운하의 한계와 로마 수로",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const ld=S.h*PER_ROAD[S.rd]; return [["한 번에 끄는 석탄",num1(ld)+"톤",1],["30톤 옮기는 왕복",Math.ceil(30/ld)+"번",0]]; }
      if(s===1){ const tot=WAY[S.way][1]*S.pull; return [["말 1마리 짐",num1(WAY[S.way][1])+"톤",0],["총 옮기는 석탄",num1(tot)+"톤",1]]; }
      if(s===2) return [["갑문 수위",(S.wl*.03).toFixed(1)+"m",1],["채운 물",num(S.wl*2.4)+"톤",0],["갑문 상태",S.wl===0?"아래 문 열림":S.wl===100?"위 문 열림":"양쪽 닫힘",0]];
      if(s===3) return [["석탄 운송비","크게 내려감",1],["시기","18세기 후반",0]];
      if(s===4){ const d=S.boats*S.cap; return [["하루 운반 석탄",num(d)+"톤",1],["같은 짐 자갈길 마차",num(d)+"대",0]]; }
      if(s===5) return [["날씨·지형",SEAS[S.sea][0],0],["40km 걸리는 시간",SEAS[S.sea][2],1]];
      return [["로마 수로","마실 물 흘려보내기",0],["산업혁명 운하","배 띄우는 화물 길",1]];
    },
    steps:[
      {n:"무거운 석탄",k:"직접 해보기",h:"땅길에서는 말이 조금만 끌어요",
       b:`<p>석탄은 돌처럼 무거워요. 비포장 흙길에 수레를 끌면 바퀴가 빠져 <b>말 한 마리</b>가 끄는 양이 아주 적어요.</p>`,
       c:S=>{ const ld=S.h*PER_ROAD[S.rd], tr=Math.ceil(30/ld); return ctl(range("말의 수","h",S.h,1,6,1,S.h+"마리","1마리","6마리")+picks("길 상태","rd",["진흙 흙길(0.5톤)","자갈길(1톤)"],S.rd))+`<p>한 번에 <b>${num1(ld)}톤</b>씩 옮겨요. 석탄 30톤을 나르려면 ${tr}번 오가야 해요.</p>`; },
       r:`길 사정이 나쁘면 운송비가 석탄 값보다 비싸졌어요. 그래서 탄광 바로 옆에만 공장이 섰어요.`,
       scene:S=>{
         const ld=S.h*PER_ROAD[S.rd], tr=Math.ceil(30/ld);
         const c=part("industry3Train","cart",-140,0,{kind:"cart",coal:Math.min(1,ld/6),horse:1});
         const b=part("bar","tr",170,0,{w:72,d:64,h:Math.min(180,8+tr*3.2),m:tr>15?"bad":"acc",grow:1});
         const rd=part("pad","rd",-140,0,{w:220,d:110,h:6,m:S.rd?"steel":"card"});
         return {B:[rd,{...c,z:6},b],L:[under(rd,S.rd?"자갈길":"진흙 흙길"),above(c,`한 번에 ${num1(ld)}톤`,{tone:"sun"}),above(b,`30톤에 ${tr}번 왕복`,{tone:tr>15?"bad":""})],V:[[170,0,190]]};
       }},
      {n:"물길의 힘",k:"직접 해보기",h:"물 위에서는 큰 배도 끌어요",
       b:`<p>물에선 큰 짐도 쑥 밀려요. 물이 무게를 떠받쳐 <b>운하 바지선</b>은 마찰이 작아요.</p>`,
       c:S=>{ const tot=WAY[S.way][1]*S.pull; return ctl(picks("운반 방법","way",["흙길","자갈길","운하 배"],S.way)+range("말의 수","pull",S.pull,1,3,1,S.pull+"마리","1마리","3마리"))+`<p>말 ${S.pull}마리가 <b>${num1(tot)}톤</b>을 끌어요. ${S.way===2?"자갈길 마차의 30배예요!":"운하 배로 바꿔 보세요."}</p>`; },
       r:`천천히 끌 때는 물 저항이 작아요. 말 한 마리가 강둑에서 30톤 배를 끌었어요.`,
       scene:S=>{
         const tot=WAY[S.way][1]*S.pull, isBoat=S.way===2;
         const base=part("pad","bs",-120,0,{w:230,d:115,h:8,m:isBoat?"teal":S.way?"steel":"card"});
         const v=isBoat?part("industry3Ship","vh",-120,0,{kind:"barge",coal:1,z:8}):part("industry3Train","vh",-120,0,{kind:"cart",coal:.8,horse:1,z:8});
         const bar=part("bar","cp",185,0,{w:74,d:64,h:Math.max(8,Math.min(190,tot*2)),m:isBoat?"acc":"sun",grow:1});
         return {B:[base,v,bar],L:[under(base,WAY[S.way][0]),above(bar,`${num1(tot)}톤`,{tone:isBoat?"sun":""})],V:[[185,0,195]]};
       }},
      {n:"갑문 작동",k:"직접 해보기",h:"높이가 다른 물길을 갑문으로 이어요",legend:SIM,
       b:`<p>언덕이 나오면 물길에 계단을 만들어요. 앞뒤 문 사이에 물을 채워 배를 들어 올리는 장치가 <b>갑문</b>이에요.</p>`,
       c:S=>ctl(range("갑문 수위","wl",S.wl,0,100,10,S.wl+"%","아래 물길(0m)","위 물길(3m)"))+`<p>${S.wl===0?"아래 문이 열려 배가 갑문 안으로 들어왔어요. 물을 채워 보세요.":S.wl<100?`양쪽 문을 닫고 물 <b>${num(S.wl*2.4)}톤</b>을 채우는 중이에요. 배가 물과 함께 떠올라요.`:"위 물길과 높이가 같아요! 위 문이 열려 배가 지나가요."}</p>`,
       r:`물은 높은 쪽 물길에서 중력으로 흘려 보내요. 펌프 없이 문 여닫기만으로 배를 들어 올려요.`,
       scene:S=>{
         const zMid=20+S.wl*.42, lowOpen=S.wl===0, highOpen=S.wl===100;
         const lowW={id:"lw",x:-300,y:-45,z:0,w:150,d:90,h:20,tone:"acc thin"};
         const midW={id:"mw",x:-125,y:-45,z:0,w:250,d:90,h:zMid,tone:"acc thin"};
         const hiW={id:"hw",x:150,y:-45,z:0,w:150,d:90,h:62,tone:"acc thin"};
         const gL={id:"gl",x:-145,y:lowOpen?-88:-46,z:0,w:18,d:92,h:72,tone:lowOpen?"ghost":"dark"};
         const gH={id:"gh",x:128,y:highOpen?-88:-46,z:0,w:18,d:92,h:72,tone:highOpen?"ghost":"dark"};
         const bx=lowOpen?-195:highOpen?175:0;
         const ship=part("industry3Ship","sh",bx,0,{kind:"barge",coal:.9,z:lowOpen?20:highOpen?62:zMid,w:136,d:56,h:64});
         return {B:[lowW,midW,hiW,gL,gH,ship],L:[{id:"l1",x:-225,y:65,z:0,dy:24,text:"아래 물길",tone:"mute"},{id:"l2",x:0,y:65,z:0,dy:24,text:`수위 ${(S.wl*.03).toFixed(1)}m`,tone:"sun"},{id:"l3",x:225,y:65,z:0,dy:24,text:"위 물길 (+3m)",tone:"mute"}],V:[[0,0,155]]};
       }},
      {n:"운하 시대",k:"개념",h:"18세기 영국에 운하가 거미줄처럼 퍼졌어요",
       b:`<p>탄광과 공장을 운하로 잇자 석탄 값이 크게 떨어졌어요. 사람들은 앞다퉈 운하를 파서 내륙 공장도 물길로 연결됐어요.</p><p>이제 공장은 물레방아 강가에만 묶여 있지 않아도 됐어요.</p>`,
       r:`1761년 개통한 브리지워터 운하가 대표적이에요. 맨체스터 석탄 값이 절반 가까이 내려간 일로 유명해요.`,
       scene:()=>{
         const m=part("tower","mine",-250,0,{m:"navy",h:96}), f=part("tower","fac",240,0,{m:"acc",h:120});
         const sh=part("industry3Ship","b1",0,0,{kind:"barge",coal:1,z:8});
         const ch=part("pad","ch",0,0,{w:310,d:90,h:8,m:"teal"});
         return {B:[m,ch,sh,f],L:[under(m,"탄광"),above(sh,"운하 석탄 운반",{tone:"sun"}),under(f,"맨체스터 공장")],W:[{...link(m,ch),flow:go2(1.8,"sun",2)},{...link(ch,f),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"한 척의 양",k:"직접 해보기",h:"운하 배 한 척이 석탄을 얼마나 실을까요?",legend:SIM,
       b:`<p>운하 배는 폭이 좁고 길어서 작은 갑문도 통과해요. 하루에 다니는 배 수와 한 척 용량으로 운반량을 계산해 봐요.</p>`,
       c:S=>{ const d=S.boats*S.cap; return ctl(range("하루 다니는 배","boats",S.boats,1,10,1,S.boats+"척","1척","10척")+range("한 척 적재량","cap",S.cap,20,40,5,S.cap+"톤","20톤","40톤"))+`<p>하루 <b>${num(d)}톤</b>을 옮겨요. 자갈길 마차(1톤)로 나르려면 <b>${num(d)}대</b>가 필요해요.</p>`; },
       scene:S=>{
         const d=S.boats*S.cap, vis=Math.min(5,S.boats);
         const shs=seq(vis,i=>part("industry3Ship","bs"+i,-230+i*62,(i%2)*80-40,{kind:"barge",coal:S.cap/40,w:110,d:48,h:54}));
         const b1=part("bar","b1",115,0,{w:64,d:54,h:Math.max(10,S.boats*14),m:"acc",grow:1});
         const b2=part("bar","b2",265,0,{w:64,d:54,h:Math.min(185,10+d*.45),m:"bad",grow:1});
         return {B:[...shs,b1,b2],L:[above(b1,`운하 배 ${S.boats}척`,{tone:"ok"}),under(b2,`마차 ${num(d)}대 몫`,{tone:"sun"})],V:[[265,0,190]]};
       }},
      {n:"운하의 한계",k:"직접 해보기",h:"날씨와 언덕 앞에서는 운하도 약했어요",
       b:`<p>운하는 튼튼하고 쌌지만 속도가 느렸어요. 계절과 지형이 바뀌면 어떤 문제가 생기는지 골라 보세요.</p>`,
       c:S=>ctl(picks("상황 고르기","sea",SEAS.map(x=>x[0]),S.sea))+`<p>${SEAS[S.sea][1]} 40km 이동: <b>${SEAS[S.sea][2]}</b>.</p>`,
       r:`배가 느려서 빨리 썩는 음식이나 급한 우편물은 옮기기 어려웠어요. 이 빈자리를 뒤에 철도가 채웠어요.`,
       scene:S=>{
         const bm=["teal","white","card","teal"][S.sea], wh=[18,18,5,18][S.sea];
         const ch=part("pad","cn",-60,0,{w:320,d:110,h:wh,m:bm});
         const sh=part("industry3Ship","sh",-60,0,{kind:"barge",coal:.8,z:wh,m:S.sea===1||S.sea===2?"off":undefined});
         const ck=part("clock","ck",230,0,{t:[.25,1,1,.65][S.sea],st:S.sea===0?"ok":"bad"});
         return {B:[ch,sh,ck],L:[under(ch,SEAS[S.sea][0]),above(sh,S.sea===0?"시속 약 5km 순항":S.sea===3?"갑문마다 대기":"배가 멈췄어요",{tone:S.sea===0?"ok":"bad"}),under(ck,SEAS[S.sea][2])]};
       }},
      {n:"로마 수로와 차이",k:"개념",h:"옛 로마 물길과 무엇이 달랐을까요?",
       b:`<p>로마의 수도교는 높은 산에서 도시까지 <b>마실 물</b>을 비탈로 흘려보냈어요. 산업혁명 운하는 물을 평평하게 가두고 <b>갑문</b>으로 배를 띄우는 화물 길이에요.</p><p>운하가 강을 건널 때 세운 수로교나 산을 뚫는 터널 구조는 <b>civil</b> 앱에서 자세히 이어가요.</p>`,
       scene:()=>{
         const aq=prism("aq",[[-260,70],[-50,25],[-50,0],[-260,0]],{axis:"y",y:-30,t:60,tone:"acc"});
         const ca=part("pad","ca",160,0,{w:220,d:90,h:18,m:"teal"});
         const sh=part("industry3Ship","sh",160,0,{kind:"barge",coal:.9,z:18,w:136,d:54,h:62});
         return {B:[aq,ca,sh],L:[{id:"la",x:-155,y:0,z:75,dy:-26,text:"로마 수로: 물이 흐름",tone:"mute"},under(ca,"산업혁명 운하: 배가 다님",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ───────── 2. 코크스로 쇠 만들기 ───────── */
const COKEIRON=(()=>{
  const ERA=[["초기 찬바람 고로",8,3,1],["열풍 고로(개량)",3,2.5,.8]];
  const ironKind=c=>c<.25?["단련철(연철)","잘 휘고 질겨요"]:c<1.8?["강철 영역","단단하고 질겨요"]:["선철(주철)","틀에 붓기 좋지만 깨져요"];
  return {
    id:"coke-iron", title:"코크스로 쇠 만들기", sub:"나무숯 대신 석탄을 구운 코크스로 더 많은 쇠를 녹였어요.",
    legend:EX, key:"코크스 용광로 고로 선철 단련철 아이언브리지 다비 철광석",
    init:()=>({step:0,ironT:30,bake:60,stk:["c","o","l"],air:80,tons:5,era:0,carb:3.5}),
    acts:{
      addC:S=>{ if(S.stk.length<6) S.stk=[...S.stk,"c"]; },
      addO:S=>{ if(S.stk.length<6) S.stk=[...S.stk,"o"]; },
      addL:S=>{ if(S.stk.length<6) S.stk=[...S.stk,"l"]; },
      clrS:S=>{ S.stk=[]; }
    },
    goals:[["숲이 줄어든 까닭",0],["석탄을 구워 코크스로",1],["고로 층 쌓기와 재료 셈",2],["탄소와 쇠의 성질",4],["아이언브리지와 제철 규모",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["만드는 쇠",S.ironT+"톤",0],["필요한 나무(예시)",num(S.ironT*40)+"그루",1]];
      if(s===1) return [["가마 온도",(200+S.bake*8)+"°C",1],["남은 불순물(예시)",(100-Math.round(S.bake*.9))+"%",1]];
      if(s===2){
        const hasAll=["c","o","l"].every(x=>S.stk.includes(x)), t=hasAll?600+S.air*9.5:400+S.air*4;
        return [["쌓은 층",S.stk.length+" / 6층",0],["노 안 온도(예시)",num(t)+"°C",1]];
      }
      if(s===3){ const e=ERA[S.era]; return [["필요한 석탄(예시)",num1(S.tons*e[1])+"톤",1],["철광석(예시)",num1(S.tons*e[2])+"톤",0]]; }
      if(s===4){ const k=ironKind(S.carb); return [["탄소 비율",S.carb.toFixed(1)+"%",1],["쇠 종류",k[0],1],["녹는점(어림)",num(1535-S.carb*95)+"°C",0]]; }
      if(s===5) return [["완공 연도","1779년",0],["주재료","코크스 주철",1]];
      return [["대장간","한 번에 소량",0],["코크스 고로","밤낮 연속 생산",1]];
    },
    steps:[
      {n:"줄어든 숲",k:"직접 해보기",h:"나무숯으로 쇠를 녹이면 숲이 사라져요",
       b:`<p>옛날에는 나무를 태워 만든 <b>숯</b>으로 철광석을 녹였어요. 쇠를 많이 만들수록 가까운 숲이 빠르게 비었어요.</p>`,
       c:S=>ctl(range("만들 쇠의 양","ironT",S.ironT,10,100,10,S.ironT+"톤","10톤","100톤"))+`<p>쇠 ${S.ironT}톤에 나무가 예시로 약 <b>${num(S.ironT*40)}그루</b> 들어요. ${S.ironT>=70?"주변 숲이 거의 헐벗어 숯 값이 치솟아요.":"더 늘리면 숲이 얼마나 빨리 줄어드는지 보여요."}</p>`,
       r:`18세기 초 영국은 나무가 귀해져 철을 수입할 정도였어요. 땅속에 흔한 석탄을 쓰고 싶었어요.`,
       scene:S=>{
         const left=Math.max(1,Math.round(12*(1-S.ironT/110)));
         const pad=part("pad","fp",-130,0,{w:220,d:160,h:8,m:"green"});
         const trs=seq(12,i=>({id:"t"+i,x:-220+(i%4)*52,y:-60+Math.floor(i/4)*52,z:8,w:24,d:24,h:i<left?48:8,tone:i<left?"acc":"ghost",...CYL}));
         const b=part("bar","ir",190,0,{w:76,d:66,h:12+S.ironT*1.6,m:"navy",grow:1});
         return {B:[pad,...trs,b],L:[under(pad,`남은 숲 ${Math.round(left/12*100)}%`,{tone:left<=3?"bad":"ok"}),above(b,`쇠 ${S.ironT}톤`,{tone:"sun"})],V:[[190,0,185]]};
       }},
      {n:"코크스 굽기",k:"직접 해보기",h:"석탄을 한 번 구워 불순물을 빼요",
       b:`<p>석탄을 그대로 넣으면 황 같은 불순물이 쇠를 잘 부러지게 해요. 공기를 막고 뜨겁게 구운 <b>코크스</b>는 깨끗하고 단단해요.</p>`,
       c:S=>{ const imp=100-Math.round(S.bake*.9); return ctl(range("가마 굽기","bake",S.bake,0,100,10,(200+S.bake*8)+"°C","200°C","1,000°C"))+`<p>불순물이 <b>${imp}%</b> 남았어요. ${S.bake>=80?"단단한 코크스가 완성돼 높은 용광로에서도 버텨요.":"온도를 더 올려 불순물 가스를 날려 보세요."}</p>`; },
       r:`빵을 구우면 속이 단단해지듯, 석탄을 구워 불순물을 빼고 순수한 탄소 덩어리로 만드는 셈이에요.`,
       scene:S=>{
         const c1=part("pack","c1",-230,0,{w:64,d:54,h:44,m:"navy",text:"석탄",fs:15});
         const kn=part("industry3Furnace","kn",0,0,{kind:"kiln",hot:S.bake/100});
         const c2=part("pack","c2",230,0,{w:64,d:54,h:44,m:S.bake>=80?"sun":"off",text:"코크스",fs:14});
         return {B:[c1,kn,c2],L:[under(c1,"불순물 많은 석탄"),above(kn,`${200+S.bake*8}°C`,{tone:S.bake>=80?"sun":"mute"}),under(c2,S.bake>=80?"단단한 코크스":"덜 구워짐",{tone:S.bake>=80?"ok":"bad"})],W:[{...link(c1,kn),flow:go2(2)},{...link(kn,c2),flow:S.bake>=50?go2(2,"sun"):null}]};
       }},
      {n:"고로 층 쌓기",k:"직접 해보기",h:"용광로에 재료를 번갈아 쌓아요",
       b:`<p>높은 <b>용광로(고로)</b> 위에서 코크스, 철광석, 석회석을 번갈아 넣고 아래서 센 바람을 불어 쇳물을 뽑아요.</p>`,
       c:S=>{
         const ok=["c","o","l"].every(x=>S.stk.includes(x)), melt=ok&&S.air>=60;
         return ctl(
           `<div class="picks"><button type="button" data-act="addC">+ 코크스</button><button type="button" data-act="addO">+ 철광석</button><button type="button" data-act="addL">+ 석회석</button><button type="button" data-act="clrS">비우기</button></div>`
           +GAP+range("아래 바람 세기","air",S.air,0,100,20,S.air+"%","약하게","세게")
         )+`<p>${melt?"세 재료와 센 바람이 만나 <b>쇳물이 흘러나와요!</b>":!ok?"코크스·철광석·석회석 세 가지가 모두 들어가야 해요.":"바람을 60% 이상으로 높여 불을 키워 보세요."}</p>`;
       },
       r:`코크스는 열을 내고 철광석의 산소를 떼어 내요. 석회석은 돌 찌꺼기(슬래그)를 모아 분리해 줘요.`,
       scene:S=>{
         const ok=["c","o","l"].every(x=>S.stk.includes(x)), melt=ok&&S.air>=60;
         const f=part("industry3Furnace","bf",0,0,{kind:"blast",layers:S.stk,blast:S.air/100,hot:melt?1:S.air/150,molten:melt?1:0});
         const bl=part("hub","air",210,0,{w:76,d:70,h:34,m:S.air>=60?"sun":"steel",icon:"bolt"});
         return {B:[f,bl],L:[above(f,melt?"1,500°C 쇳물 추출!":`${S.stk.length}층 쌓임`,{tone:melt?"sun":"mute"}),under(bl,`바람 ${S.air}%`)],W:[{...link(bl,f),flow:S.air>0?go2(Math.max(.7,2.4-S.air*.015),"acc"):null}]};
       }},
      {n:"재료 계산",k:"직접 해보기",h:"쇠 1톤에 석탄과 철광석이 얼마나 들까요?",
       b:`<p>쇠를 얻으려면 원료가 훨씬 많이 들어요. 찬바람 대신 <b>뜨거운 바람(열풍)</b>을 불어 넣으면 석탄이 크게 줄어요.</p>`,
       c:S=>{ const [,c1,o1,l1]=ERA[S.era]; return ctl(range("목표 쇠","tons",S.tons,1,20,1,S.tons+"톤","1톤","20톤")+picks("고로 방식","era",ERA.map(e=>e[0]),S.era))+`<p>쇠 ${S.tons}톤에 석탄 <b>${num1(S.tons*c1)}톤</b>, 철광석 ${num1(S.tons*o1)}톤, 석회석 ${num1(S.tons*l1)}톤이 들어요(예시).</p>`; },
       r:`1828년경 도입된 열풍 방식은 굴뚝 열로 공기를 미리 데워 석탄 소비를 크게 줄였어요.`,
       scene:S=>{
         const [,c1,o1,l1]=ERA[S.era], vs=[S.tons*c1,S.tons*o1,S.tons*l1,S.tons];
         const nm=["석탄","철광석","석회석","얻은 쇠"], ms=["navy","bad","steel","sun"];
         const B=vs.map((v,i)=>part("bar","m"+i,-210+i*140,0,{w:72,d:62,h:Math.max(8,Math.min(185,v*1.15)),m:ms[i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${num1(vs[i])}톤`,{tone:i===0?"bad":i===3?"sun":"mute"})),V:[[0,0,190]]};
       }},
      {n:"선철과 단련철",k:"직접 해보기",h:"탄소 양에 따라 쇠의 성질이 달라져요",legend:SIM,
       b:`<p>용광로에서 갓 나온 <b>선철(주철)</b>은 탄소가 많아 틀에 붓기 좋지만 망치에 깨져요. 탄소를 빼면 질긴 <b>단련철</b>이 돼요.</p>`,
       c:S=>{ const [nm,desc]=ironKind(S.carb); return ctl(range("탄소 비율","carb",S.carb,.1,4,.1,S.carb.toFixed(1)+"%","0.1% (단련철)","4.0% (선철)"))+`<p>지금은 <b>${nm}</b>이에요. ${desc}. 녹는 온도는 어림 ${num(1535-S.carb*95)}°C예요.</p>`; },
       r:`선철의 탄소를 줄여 단련철로 만들 때는 쇳물을 저으며 태우는 퍼들링(교련법) 같은 손이 많이 가는 과정을 썼어요.`,
       scene:S=>{
         const hard=Math.min(100,25+S.carb*18), tough=S.carb<.25?85:S.carb<1.8?90:25;
         const bm={id:"beam",x:-230,y:-24,z:24,w:180,d:48,h:26,tone:S.carb>=1.8?"dark":S.carb<.25?"":"acc"};
         const b1=part("bar","hd",90,0,{w:68,d:58,h:hard*1.5,m:"sun",grow:1});
         const b2=part("bar","tg",250,0,{w:68,d:58,h:tough*1.5,m:tough<40?"bad":"green",grow:1});
         return {B:[bm,b1,b2],L:[above(bm,ironKind(S.carb)[0],{tone:"sun"}),under(b1,"단단함",{tone:"mute"}),above(b2,tough<40?"충격에 깨짐":"충격 버팀",{tone:tough<40?"bad":"ok"})],V:[[250,0,175]]};
       }},
      {n:"철 다리",k:"개념",h:"1779년, 세계 첫 주철 다리 아이언브리지",
       b:`<p>에이브러햄 다비 3세는 코크스 주철로 1779년 영국 세번 강에 <b>아이언브리지</b>를 세웠어요. 쇠가 건축 재료가 된 첫 상징이에요.</p><p>아치 다리가 무게를 양옆으로 분산하는 힘의 원리는 <b>civil</b> 앱에서 이어가요.</p>`,
       scene:()=>{
         const rv=part("pad","rv",0,0,{w:360,d:140,h:10,m:"teal"});
         const p1={id:"p1",x:-175,y:-45,z:10,w:34,d:90,h:76,tone:"dark"};
         const p2={id:"p2",x:141,y:-45,z:10,w:34,d:90,h:76,tone:"dark"};
         const arch=prism("ar",[[-145,25],[-100,66],[0,86],[100,66],[145,25],[145,42],[100,78],[0,96],[-100,78],[-145,42]],{axis:"y",y:-36,t:72,tone:"dark"});
         const dk={id:"dk",x:-180,y:-42,z:86,w:360,d:84,h:14,tone:"acc"};
         return {B:[rv,p1,p2,arch,dk],L:[above(dk,"1779년 아이언브리지",{tone:"sun"}),under(rv,"세번 강")]};
       }},
      {n:"대장간과 고로",k:"개념",h:"대장간에서 거대한 제철소로 바뀌었어요",
       b:`<p>옛 대장간은 화덕에서 쇠를 조금씩 두드려 농기구를 만들었어요. 코크스 용광로는 밤낮으로 불을 끄지 않고 쇠를 계속 뽑아냈어요.</p><p>값싸진 쇠 덕분에 증기기관, 공장 기계, 철도 레일이 한꺼번에 퍼졌어요.</p>`,
       scene:()=>{
         const sm=part("industry3Furnace","old",-190,0,{kind:"kiln",hot:.4,w:78,d:78,h:84});
         const lg=part("industry3Furnace","new",40,0,{kind:"blast",layers:["c","o","l","c","o","l"],blast:1,hot:1,molten:1,w:116,d:116,h:158});
         const br=part("bar","out",230,0,{w:68,d:58,h:150,m:"sun",grow:1});
         return {B:[sm,lg,br],L:[under(sm,"옛 대장간 규모"),under(lg,"코크스 용광로"),above(br,"연속 대량 생산",{tone:"sun"})]};
       }}
    ]
  };
})();

/* ───────── 3. 강철 대량으로: 베서머 ───────── */
const BESSEMER=(()=>{
  const MATS=[
    ["단련철 (탄소 ~0.1%)","무거우면 휘고 닳아요","휘어짐"],
    ["강철 (탄소 ~0.5%)","단단하고 충격도 버텨요","튼튼함!"],
    ["주철 (탄소 ~3.5%)","딱딱하지만 충격에 깨져요","부러짐"]
  ];
  // 공기 부는 시간(0~20분)에 따른 탄소(%)와 온도(°C) 모형
  const carbAt=m=>m<=4?4.0-m*.08:m<=16?3.68-(m-4)*.29:Math.max(.05,.2-(m-16)*.04);
  const tempAt=m=>m<=4?1300+m*35:m<=16?1440+(m-4)*18:Math.max(1580,1656-(m-16)*15);
  const flameOf=m=>m===0?-1:m<=4?0:m<=11?1:m<=16?2:m<=18?3:4;
  const FL_TXT=["아직 공기 안 붊","짧은 붉은 불꽃 (불순물 타는 중)","긴 주황 불꽃 (탄소 활발히 연소)","눈부신 흰빛 불꽃 (절정!)","불꽃이 뚝 줄어듦 (딱 멈출 때!)","갈색 연기 (너무 늦어 쇠 산화)"];
  const USES=[
    ["철도 레일","수명 약 7배(예시)","단련철 레일은 금세 닳았지만 강철 레일은 무거운 열차를 오래 버텨요."],
    ["증기선 선체","더 얇고 가벼움","같은 튼튼함이면 철판이 얇아져 배가 가볍고 짐을 더 실어요."],
    ["다리와 고층 건물","훨씬 길고 높게","당기는 힘과 누르는 힘을 모두 잘 버텨 큰 다리와 건물이 가능해졌어요."]
  ];
  return {
    id:"bessemer", title:"강철 대량으로: 베서머", sub:"쇳물에 공기를 불어 넣어 강철을 빠르고 싸게 만들었어요.",
    legend:EX, key:"강철 베서머 전로 1856년 탄소 불꽃 대량생산 제철소",
    init:()=>({step:0,matIdx:1,bm:10,bm2:12,judged:0,conv:2,capB:10,use:0}),
    enter:S=>{ S.judged=0; },
    changed:(S,k)=>{ if(k==="bm2") S.judged=0; },
    acts:{stopB:S=>{ S.judged=1; }},
    goals:[["강철이 필요한 까닭",0],["공기로 탄소 태우기",1],["불꽃 색으로 때 맞히기",2],["1856년 베서머와 생산량",3],["강철이 바꾼 세상",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 재료",MATS[S.matIdx][0].split(" ")[0],0],["시험 결과",MATS[S.matIdx][2],1]];
      if(s===1) return [["공기 부은 시간",S.bm+"분",0],["남은 탄소(예시)",carbAt(S.bm).toFixed(2)+"%",1],["쇳물 온도(예시)",num(tempAt(S.bm))+"°C",1]];
      if(s===2){ const fl=flameOf(S.bm2); return [["불꽃 상태",fl<0?"대기":FL_TXT[fl+1].split(" (")[0],1],["탄소(예시)",carbAt(S.bm2).toFixed(2)+"%",0]]; }
      if(s===3) return [["발표 연도","1856년",0],["걸리는 시간","약 20분",1]];
      if(s===4){ const d=S.conv*S.capB*10; return [["하루 강철(예시)",num(d)+"톤",1],["옛 방식(2톤) 대비",num(d/2)+"배",1]]; }
      if(s===5) return [["분야",USES[S.use][0],0],["달라진 점",USES[S.use][1],1]];
      return [["베서머","아래서 공기 불기",0],["오늘날 전로","위에서 순수 산소",1]];
    },
    steps:[
      {n:"강철의 자리",k:"직접 해보기",h:"무른 쇠와 깨지는 쇠 사이에 강철이 있어요",
       b:`<p>단련철은 닳아 휘고 주철은 충격에 깨져요. 탄소를 알맞게 남긴 <b>강철</b>은 단단하면서도 잘 부러지지 않아요.</p>`,
       c:S=>ctl(picks("레일 재료 시험","matIdx",["단련철","강철","주철"],S.matIdx))+`<p><b>${MATS[S.matIdx][0]}</b>: ${MATS[S.matIdx][1]}.</p>`,
       r:`옛날에도 칼이나 시계 용수철용 강철은 만들었지만, 시간이 오래 걸려 너무 비쌌어요.`,
       scene:S=>{
         const p1={id:"p1",x:-190,y:-30,z:0,w:42,d:60,h:48,tone:"dark"};
         const p2={id:"p2",x:148,y:-30,z:0,w:42,d:60,h:48,tone:"dark"};
         const bm=S.matIdx===0
           ?prism("bm",[[-170,66],[0,42],[170,66],[170,50],[0,26],[-170,50]],{axis:"y",y:-20,t:40,tone:"sun"})
           :S.matIdx===2
           ?prism("bm",[[-170,66],[-8,66],[-18,46],[-170,46]],{axis:"y",y:-20,t:40,tone:"bad"})
           :{id:"bm",x:-170,y:-20,z:48,w:340,d:40,h:20,tone:"acc"};
         const bm2=S.matIdx===2?[prism("bm2",[[10,60],[170,66],[170,46],[20,40]],{axis:"y",y:-20,t:40,tone:"bad"})]:[];
         const ld=part("pack","ld",0,0,{z:S.matIdx===0?52:S.matIdx===2?22:68,w:70,d:54,h:48,m:S.matIdx===1?"acc":"bad",text:"하중",fs:15});
         return {B:[p1,p2,bm,...bm2,ld],L:[above(ld,MATS[S.matIdx][2],{tone:S.matIdx===1?"ok":"bad"})]};
       }},
      {n:"공기 불기",k:"직접 해보기",h:"쇳물에 공기를 불어 탄소를 태워요",legend:SIM,
       b:`<p>녹인 선철 바닥에서 센 공기를 불어 넣으면, 산소가 쇳물 속 탄소를 태워 가스로 날려 보내요.</p>`,
       c:S=>{ const c=carbAt(S.bm); return ctl(range("공기 부는 시간","bm",S.bm,0,20,1,S.bm+"분","0분","20분"))+`<p>탄소가 <b>${c.toFixed(2)}%</b>로 줄었어요. ${S.bm===0?"공기를 불어 변화를 보세요.":S.bm<15?"탄소가 타며 열이 나와 연료를 더 넣지 않아도 뜨거워져요.":S.bm<=18?"강철에 알맞은 탄소 범위예요!":"너무 오래 불면 철까지 산화돼요."}</p>`; },
       scene:S=>{
         const c=carbAt(S.bm), fl=flameOf(S.bm);
         const fn=part("industry3Furnace","bs",-90,0,{kind:"bessemer",blow:S.bm>0?1:0,flame:Math.max(0,fl),w:120,d:110,h:155});
         const cb=part("bar","cb",170,0,{w:72,d:62,h:Math.max(6,c*42),m:c<.35&&c>.08?"green":c<=.08?"bad":"navy",grow:1});
         return {B:[fn,cb],L:[under(fn,S.bm?`공기 ${S.bm}분`:"대기 중"),above(cb,`탄소 ${c.toFixed(2)}%`,{tone:c<.35&&c>.08?"ok":"sun"})],V:[[-90,0,220]]};
       }},
      {n:"불꽃 읽기",k:"직접 해보기",h:"불꽃 색을 보고 멈출 때를 맞혀요",
       b:`<p>당시에는 쇳물 속 탄소를 바로 잴 기계가 없었어요. 기술자가 <b>불꽃 색과 길이</b>를 보고 딱 맞는 순간에 공기를 멈췄어요.</p>`,
       c:S=>{
         const fl=flameOf(S.bm2), ok=fl===3;
         return ctl(range("시간 흘려보기","bm2",S.bm2,1,20,1,S.bm2+"분","1분","20분")+act("stopB","지금 공기 멈추기!"))+`<p>${S.judged?(ok?"<b>정확해요!</b> 불꽃이 뚝 줄어든 순간이 탄소가 다 탄 때예요.":fl<3?"아직 일러요. 불꽃이 뚝 줄어들 때까지 더 기다려요.":"너무 늦었어요! 갈색 연기가 나면 쇠가 이미 상해요."):FL_TXT[fl+1]}</p>`;
       },
       r:`탄소가 거의 다 타면 일산화탄소 불꽃이 갑자기 짧아져요. 멈춘 뒤 필요한 만큼 탄소와 망간을 다시 넣었어요.`,
       scene:S=>{
         const fl=flameOf(S.bm2), ok=S.judged&&fl===3;
         const fn=part("industry3Furnace","bs2",0,0,{kind:"bessemer",blow:S.judged?0:1,flame:fl,tilt:ok?1:0,w:126,d:110,h:158});
         return {B:[fn],L:[above(fn,S.judged?(ok?"강철 완성!":"다시 맞춰 봐요"):FL_TXT[fl+1].split(" (")[0],{tone:S.judged?(ok?"ok":"bad"):"sun",dy:-68}),under(fn,`${S.bm2}분 경과`)],V:[[0,0,235]]};
       }},
      {n:"1856년 베서머",k:"개념",h:"연료 없이 20분 만에 강철을 뽑았어요",
       b:`<p>1856년 헨리 베서머가 발표한 <b>베서머 전로</b>는 며칠 걸리던 강철 만들기를 20분 안팎으로 줄였어요.</p><p>쇳물 속 불순물이 타면서 스스로 열을 내니 추가 석탄이 거의 들지 않았어요.</p>`,
       r:`초기 전로는 인(P)이 많은 철광석에는 쓰기 어려웠지만, 뒤에 안쪽 벽돌을 바꾼 토머스 법이 이 문제를 풀었어요.`,
       scene:()=>{
         const bl=part("hub","air",-220,0,{w:84,d:76,h:36,m:"acc",icon:"bolt"});
         const fn=part("industry3Furnace","bs3",0,0,{kind:"bessemer",blow:1,flame:2,w:120,d:110,h:155});
         const ck=part("clock","ck",220,0,{t:.33});
         return {B:[bl,fn,ck],L:[under(bl,"센 공기 송풍"),under(fn,"1856년 베서머 전로",{tone:"sun"}),under(ck,"약 20분 완료")],W:[{...link(bl,fn),flow:go2(1.2,"acc",3)}],V:[[0,0,225]]};
       }},
      {n:"만드는 양",k:"직접 해보기",h:"하루 생산량이 수십 배로 뛰었어요",legend:SIM,
       b:`<p>옛 방식으로는 하루 2톤쯤 만들던 강철을, 전로는 한 번에 5~20톤씩 하루 여러 번 뽑아냈어요.</p>`,
       c:S=>{ const d=S.conv*S.capB*10; return ctl(range("전로 수","conv",S.conv,1,4,1,S.conv+"기","1기","4기")+range("한 번 용량","capB",S.capB,5,20,5,S.capB+"톤","5톤","20톤"))+`<p>하루 10번 가동하면 <b>${num(d)}톤</b>이에요. 옛 방식(하루 2톤 예시)의 <b>${num(d/2)}배</b>예요.</p>`; },
       scene:S=>{
         const d=S.conv*S.capB*10;
         const fns=seq(S.conv,i=>part("industry3Furnace","f"+i,-250+i*92,(i%2)*70-35,{kind:"bessemer",blow:1,flame:2,w:78,d:76,h:106}));
         const bOld=part("bar","bo",105,0,{w:58,d:50,h:8,m:"steel"});
         const bNew=part("bar","bn",260,0,{w:68,d:58,h:Math.min(185,12+d*.22),m:"sun",grow:1});
         return {B:[...fns,bOld,bNew],L:[under(bOld,"옛 2톤",{tone:"mute"}),above(bNew,`전로 ${num(d)}톤`,{tone:"sun"})],V:[[260,0,195]]};
       }},
      {n:"바뀐 세상",k:"직접 해보기",h:"강철 값이 내려가자 레일과 배가 바뀌었어요",
       b:`<p>강철이 싸고 흔해지자 철도, 바다, 도시의 모습이 한꺼번에 달라졌어요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("달라진 곳","use",USES.map(u=>u[0]),S.use))+`<p><b>${USES[S.use][1]}</b>: ${USES[S.use][2]}</p>`,
       scene:S=>{
         if(S.use===0){
           const t=part("industry3Train","tr",0,0,{kind:"loco",smoke:.7});
           const rd=part("pad","rd",0,0,{w:280,d:100,h:6,m:"steel"});
           return {B:[rd,{...t,z:6}],L:[under(rd,"오래 버티는 강철 레일",{tone:"sun"})]};
         }
         if(S.use===1){
           const sh=part("industry3Ship","sh",0,0,{kind:"screw",smoke:.7,z:8});
           const w=part("pad","wt",0,0,{w:280,d:110,h:8,m:"teal"});
           return {B:[w,sh],L:[under(w,"가볍고 튼튼한 강철 배",{tone:"sun"})]};
         }
         const t1=part("tower","tw1",-110,0,{w:88,d:80,h:168,m:"steel"});
         const t2=part("tower","tw2",110,0,{w:88,d:80,h:198,m:"acc"});
         return {B:[t1,t2],L:[under(t1,"강철 뼈대 건물"),above(t2,"높은 다리와 고층 건물",{tone:"sun"})]};
       }},
      {n:"오늘의 제철소",k:"개념",h:"오늘날에는 순수한 산소를 위에서 불어요",
       b:`<p>공기의 약 78%는 타지 않는 질소라서 열을 뺏어 갔어요. 오늘날 제철소는 위에서 순수한 산소를 불어 더 깨끗한 강철을 만들어요.</p><p>강철 기계 부품은 <b>machine</b> 앱, 다리와 건물 뼈대는 <b>civil</b> 앱에서 이어가요.</p>`,
       scene:()=>{
         const oldF=part("industry3Furnace","of",-150,0,{kind:"bessemer",blow:1,flame:1,w:104,d:96,h:138});
         const newF=part("industry3Furnace","nf",150,0,{kind:"bessemer",blow:1,flame:3,lance:1,w:110,d:100,h:148});
         return {B:[oldF,newF],L:[under(oldF,"1856년 베서머 (공기)"),under(newF,"오늘날 순산소 전로",{tone:"ok"})],V:[[150,0,210]]};
       }}
    ]
  };
})();

/* ───────── 4. 철도 길 깔기 ───────── */
const RAILWAY=(()=>{
  const SURF=[["흙길",.08],["포장길",.02],["쇠 레일",.003]];
  const GAUGE=[["좁은 길(1,067mm)",54],["표준궤(1,435mm)",76],["넓은 길(2,140mm)",106]];
  const BED=[
    ["맨땅에 레일만","무게가 좁은 곳에 몰려 땅이 푹 꺼져요.","매우 큼(꺼짐)"],
    ["침목만 깔기","무게는 퍼지지만 비가 오면 진흙에 흔들려요.","중간(비에 약함)"],
    ["침목 + 자갈 다지기","힘을 넓게 나누고 빗물도 쑥 빠져 튼튼해요.","작고 고름(안정)"]
  ];
  return {
    id:"railway", title:"철도 길 깔기", sub:"매끈한 쇠 길과 완만한 기울기가 무거운 짐을 쉽게 옮겼어요.",
    legend:SIM, key:"철도 레일 마찰 궤간 경사 오르막 침목 자갈 철도 시간표",
    init:()=>({step:0,surf:2,mass:50,gauge:1,grade:1.5,trainM:100,wags:6,motive:0,bed:2}),
    goals:[["나무 길에서 쇠 길로",0],["마찰과 끄는 힘",1],["궤간 통일의 까닭",2],["오르막 기울기의 힘",3],["침목·자갈과 철도 시간표",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["진화 순서","흙길 → 나무 → 쇠 레일",1]];
      if(s===1){ const f=S.mass*1000*SURF[S.surf][1]; return [["구름 저항",(SURF[S.surf][1]*100).toFixed(1)+"%",0],["끄는 힘",num(f)+"kg힘",1]]; }
      if(s===2) return [["고른 궤간",GAUGE[S.gauge][0],0],["직통 연결",S.gauge===1?"가능":"불가능",1]];
      if(s===3){ const fr=S.trainM*3, fg=S.trainM*10*S.grade, tot=fr+fg; return [["총 끄는 힘",num(tot)+"kg힘",1],["평지 대비",num1(tot/fr)+"배",1]]; }
      if(s===4){ const need=S.wags*3000*.004, cap=S.motive?600:75; return [["총 석탄",(S.wags*3)+"톤",0],["출발",need<=cap?"끌 수 있어요":"힘이 모자라요",1]]; }
      if(s===5) return [["받침 방식",BED[S.bed][0],0],["땅 압력(예시)",BED[S.bed][2],1]];
      return [["이전","마을마다 해시계 시각",0],["철도 이후","나라 표준 시간",1]];
    },
    steps:[
      {n:"나무에서 쇠로",k:"개념",h:"바퀴 자국이 패이지 않게 길을 깔았어요",legend:EX,
       b:`<p>탄광 수레 바퀴가 진흙에 자꾸 빠지자 나무 판자를 깔았어요. 나무가 금세 닳아 쇠 판을 덧대다 <b>쇠 레일</b>이 태어났어요.</p><p>바퀴 안쪽 턱(플랜지)이 레일을 감싸서 핸들 없이도 길을 따라가요.</p>`,
       scene:()=>{
         const p1=part("pad","p1",-220,0,{w:120,d:90,h:8,m:"card"});
         const p2=part("pad","p2",0,0,{w:120,d:90,h:10,m:"sun"});
         const p3=part("pad","p3",220,0,{w:120,d:90,h:12,m:"steel"});
         const c=part("industry3Train","ct",220,0,{kind:"car",cargo:"coal",z:12,w:116,d:50,h:66});
         return {B:[p1,p2,p3,c],L:[under(p1,"1. 흙길"),under(p2,"2. 나무 길"),under(p3,"3. 쇠 레일",{tone:"sun"})],W:[{...link(p1,p2),arrow:1},{...link(p2,p3),arrow:1}]};
       }},
      {n:"마찰과 힘",k:"직접 해보기",h:"바닥이 매끈할수록 힘이 줄어요",
       b:`<p>바닥 찌그러짐이 <b>구름 마찰</b>이에요. 쇠 레일은 거의 안 찌그러져요.</p>`,
       c:S=>{ const mu=SURF[S.surf][1], f=S.mass*1000*mu; return ctl(picks("바닥 종류","surf",SURF.map(x=>x[0]),S.surf)+range("짐 무게","mass",S.mass,10,100,10,S.mass+"톤","10톤","100톤"))+`<p>저항 ${(mu*100).toFixed(1)}%, 힘 <b>${num(f)}kg힘</b>. ${S.surf===2?"흙길의 1/26보다 작아요!":"쇠 레일로 바꿔 보세요."}</p>`; },
       r:`작은 구름 저항 덕에 같은 힘으로도 훨씬 무거운 짐을 끌 수 있어요.`,
       scene:S=>{
         const mu=SURF[S.surf][1], f=S.mass*1000*mu;
         const rd=part("pad","rd",-125,0,{w:220,d:110,h:8,m:["card","steel","navy"][S.surf]});
         const c=part("industry3Train","c1",-125,0,{kind:"car",cargo:"coal",z:8});
         const b=part("bar","fb",185,0,{w:76,d:64,h:Math.max(8,Math.min(185,f*.023)),m:S.surf===2?"green":S.surf===1?"sun":"bad",grow:1});
         return {B:[rd,c,b],L:[under(rd,SURF[S.surf][0]),above(b,`${num(f)}kg힘`,{tone:S.surf===2?"ok":"bad"})],V:[[185,0,190]]};
       }},
      {n:"궤간 정하기",k:"직접 해보기",h:"레일 간격이 다르면 기차가 못 넘어가요",legend:EX,
       b:`<p>두 레일 사이의 안쪽 거리를 <b>궤간</b>이라고 해요. 회사마다 간격이 다르면 역에서 짐을 일일이 옮겨 실어야 했어요.</p>`,
       c:S=>ctl(picks("오른쪽 노선 궤간","gauge",GAUGE.map(g=>g[0]),S.gauge))+`<p>${S.gauge===1?"왼쪽 표준궤(1,435mm)와 <b>딱 맞아요!</b> 기차가 멈추지 않고 곧장 넘어가요.":"간격이 달라 바퀴가 올라타지 못해요. 짐을 내려 다른 기차로 옮겨야 해요."}</p>`,
       r:`영국 탄광 수레 폭에서 나온 1,435mm가 오늘날 세계 표준궤로 널리 쓰여요. 한국 철도도 같아요.`,
       scene:S=>{
         const ok=S.gauge===1, gw=GAUGE[S.gauge][1];
         const l1={id:"l1",x:-290,y:-38,z:0,w:240,d:10,h:8,tone:"acc"};
         const l2={id:"l2",x:-290,y:28,z:0,w:240,d:10,h:8,tone:"acc"};
         const r1={id:"r1",x:30,y:-gw/2,z:0,w:250,d:10,h:8,tone:ok?"acc":"bad"};
         const r2={id:"r2",x:30,y:gw/2-10,z:0,w:250,d:10,h:8,tone:ok?"acc":"bad"};
         const tr=part("industry3Train","tr",ok?20:-160,0,{kind:"loco",z:8,w:136,d:54,h:80,smoke:ok?.8:.2});
         return {B:[l1,l2,r1,r2,tr],L:[{id:"lb1",x:-170,y:70,z:0,dy:22,text:"표준궤 1,435mm",tone:"mute"},{id:"lb2",x:155,y:70,z:0,dy:22,text:GAUGE[S.gauge][0],tone:ok?"ok":"bad"}],V:[[0,0,120]]};
       }},
      {n:"오르막 힘",k:"직접 해보기",h:"조금만 올라가도 필요한 힘이 몇 배로 뛰어요",
       b:`<p>평지 마찰은 아주 작지만, 오르막에서는 중력이 열차를 뒤로 당겨요. 기울기를 높여 필요한 힘을 계산해 봐요.</p>`,
       c:S=>{ const fr=S.trainM*3, fg=S.trainM*10*S.grade, tot=fr+fg; return ctl(range("오르막 기울기","grade",S.grade,0,4,.5,S.grade.toFixed(1)+"%","평지(0%)","가파름(4%)")+range("열차 무게","trainM",S.trainM,50,200,50,S.trainM+"톤","50톤","200톤"))+`<p>평지 마찰 ${num(fr)}kg힘 + 오르막 <b>${num(fg)}kg힘</b> = 총 <b>${num(tot)}kg힘</b>(평지의 ${num1(tot/fr)}배).</p>`; },
       r:`철도는 2~3%만 돼도 아주 가팔라요. 기울기를 낮추려 놓는 다리와 터널은 civil 앱에서 이어가요.`,
       scene:S=>{
         const fr=S.trainM*3, fg=S.trainM*10*S.grade, rise=S.grade*22;
         const ramp=prism("rmp",[[-260,0],[80,rise],[80,0]],{axis:"y",y:-44,t:88,tone:"dark"});
         const tr=part("industry3Train","tr",-100,0,{kind:"loco",z:rise*.46,slope:rise/340,smoke:.8,slip:S.grade>=3?1:0,w:140,d:56,h:82});
         const b1=part("bar","fr",145,0,{w:58,d:50,h:Math.max(8,fr*.018),m:"acc",grow:1});
         const b2=part("bar","fg",285,0,{w:58,d:50,h:Math.max(4,Math.min(185,fg*.022)),m:S.grade>=2?"bad":"sun",grow:1});
         return {B:[ramp,tr,b1,b2],L:[above(tr,`기울기 ${S.grade.toFixed(1)}%`,{tone:S.grade>=2.5?"bad":"sun"}),above(b1,"마찰",{tone:"mute"}),under(b2,`오르막 ${num(fg)}kg힘`,{tone:S.grade>=2?"bad":""})],V:[[285,0,195],[-260,0,10]]};
       }},
      {n:"말과 레일",k:"직접 해보기",h:"증기기관차 전에도 말이 레일 수레를 끌었어요",
       b:`<p>쇠 레일 덕분에 말 한 마리(꾸준한 힘 약 75kg힘 예시)도 평지에서는 무거운 석탄 수레 여러 대를 끌 수 있었어요.</p>`,
       c:S=>{ const need=S.wags*3000*.004, cap=S.motive?600:75, ok=need<=cap; return ctl(range("석탄 수레(각 3톤)","wags",S.wags,1,12,1,S.wags+"대","1대","12대")+picks("끄는 힘","motive",["말 1마리(75kg힘)","초기 기관차(600kg힘)"],S.motive))+`<p>필요한 힘 ${num(need)}kg힘. ${ok?"<b>여유 있게 끌 수 있어요.</b>":"말 한 마리로는 무리예요. 기관차로 바꿔 보세요."}</p>`; },
       scene:S=>{
         const need=S.wags*12, cap=S.motive?600:75, ok=need<=cap, vis=Math.min(4,S.wags);
         const hd=part("industry3Train","hd",170,0,{kind:S.motive?"loco":"cart",horse:!S.motive,smoke:S.motive?.7:0,slip:!ok?1:0,w:124,d:52,h:74});
         const cs=seq(vis,i=>part("industry3Train","c"+i,30-i*108,0,{kind:"car",cargo:"coal",w:94,d:48,h:60,m:ok?undefined:"bad"}));
         return {B:[...cs,hd],L:[above(hd,ok?"출발 가능":"힘 부족!",{tone:ok?"ok":"bad"}),{id:"cnt",x:-120,y:60,z:0,dy:24,text:`수레 ${S.wags}대 (${S.wags*3}톤)`,tone:"mute"}],W:cs.map((c,i)=>link(c,i?cs[i-1]:hd))};
       }},
      {n:"침목과 자갈",k:"직접 해보기",h:"레일 아래 침목과 자갈이 무게를 나눠 받아요",legend:EX,
       b:`<p>얇은 쇠 레일에 수십 톤 기차가 지나면 땅이 꺼져요. 레일 밑의 <b>침목</b>과 <b>자갈</b>이 어떤 역할을 하는지 살펴봐요.</p>`,
       c:S=>ctl(picks("선로 받침","bed",BED.map(x=>x[0]),S.bed))+`<p>${BED[S.bed][1]}</p>`,
       r:`자갈은 모난 돌을 써서 서로 맞물려요. 둥근 강돌을 깔면 기차가 지날 때 굴러서 선로가 틀어져요.`,
       scene:S=>{
         const dirt=part("pad","dt",0,0,{w:320,d:150,h:18,m:"card"});
         const bal=S.bed===2?[part("pad","bl",0,0,{w:280,d:120,h:18,z:18,m:"steel"})]:[];
         const zS=S.bed===2?36:18;
         const sls=S.bed>=1?seq(5,i=>({id:"sl"+i,x:-110+i*50,y:-48,z:zS,w:24,d:96,h:10,tone:"dark"})):[];
         const zR=S.bed===2?46:S.bed===1?28:12;
         const r1={id:"r1",x:-125,y:-32,z:zR,w:250,d:10,h:10,tone:S.bed===0?"bad":"acc"};
         const r2={id:"r2",x:-125,y:22,z:zR,w:250,d:10,h:10,tone:S.bed===0?"bad":"acc"};
         return {B:[dirt,...bal,...sls,r1,r2],L:[above(r1,BED[S.bed][2],{tone:S.bed===2?"ok":S.bed===1?"sun":"bad"}),under(dirt,BED[S.bed][0])]};
       }},
      {n:"철도 시간표",k:"개념",h:"철도가 나라 전체의 시계를 하나로 맞췄어요",legend:EX,
       b:`<p>기차 전에는 마을마다 해가 가장 높을 때를 정오로 써서, 도시마다 시각이 10분 넘게 달랐어요.</p><p>빠른 기차가 부딪히지 않으려면 같은 시각이 필요했고, 철도 회사들이 <b>표준 시간</b>을 정해 쓰기 시작했어요.</p>`,
       scene:()=>{
         const c1=part("clock","ck1",-220,0,{t:.25});
         const c2=part("clock","ck2",0,0,{t:.25});
         const c3=part("clock","ck3",220,0,{t:.25});
         return {B:[c1,c2,c3],L:[under(c1,"런던 3:00"),under(c2,"버밍엄 3:00",{tone:"sun"}),under(c3,"브리스틀 3:00")],W:[{...link(c1,c2),flow:go2(1.5,"acc",1)},{...link(c2,c3),flow:go2(1.5,"acc",1)}]};
       }}
    ]
  };
})();

/* ───────── 5. 증기기관차 ───────── */
const LOCO=(()=>{
  const RAILS=[["마른 레일",.20],["비 온 젖은 레일",.10],["낙엽·얼음",.05]];
  const SPDS=[0,12,25,40,55];
  const LM=[["운하 배 (12시간)",12,"무거운 목화를 싸게 날랐지만 반나절 걸렸어요."],["역마차 (5시간)",5,"운하보다는 빨랐지만 실을 수 있는 짐과 사람이 적었어요."],["1830년 철도 (2시간)",2,"항구와 공장을 2시간 만에 이어 화물과 승객이 모두 몰렸어요."]];
  return {
    id:"locomotive", title:"증기기관차", sub:"바퀴 위 보일러가 증기를 뿜으며 무거운 객차를 끌었어요.",
    legend:SIM, key:"증기기관차 로켓호 스티븐슨 트레비식 보일러 관 마찰 점착력 리버풀 맨체스터 1830년 경인선 1899년",
    init:()=>({step:0,tubes:16,locoW:10,railSt:0,cars:6,lGrade:.5,lm:2,spd:2}),
    goals:[["트레비식에서 로켓호까지",0],["여러 개 관 보일러",1],["바퀴 미끄럼과 객차 수",2],["1830년 철도와 증기 소리",4],["한국 경인선(1899년)",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["로켓호 경주","1829년",1],["설계자","스티븐슨 부자",0]];
      if(s===1) return [["보일러 관",S.tubes+"개",0],["열 닿는 넓이",num1(Math.sqrt(S.tubes))+"배",1]];
      if(s===2){ const f=S.locoW*1000*RAILS[S.railSt][1]; return [["레일 마찰",RAILS[S.railSt][1].toFixed(2),0],["미끄럼 한계",num(f)+"kg힘",1]]; }
      if(s===3){ const tot=10+S.cars*10, need=tot*1000*(.004+S.lGrade/100); return [["필요한 힘",num(need)+"kg힘",1],["바퀴 한계","2,000kg힘",0],["출발",need<=2000?"성공":"헛돔!",1]]; }
      if(s===4) return [["교통수단",LM[S.lm][0].split(" (")[0],0],["50km 걸리는 시간(예시)",LM[S.lm][1]+"시간",1]];
      if(s===5){ const v=SPDS[S.spd], pf=v?(v/3.6)/(Math.PI*1.4)*4:0; return [["속도",v+"km/h",0],["초당 칙폭",pf.toFixed(1)+"번",1]]; }
      return [["한국 첫 철도","경인선 (1899년)",1],["구간","제물포–노량진",0]];
    },
    steps:[
      {n:"로켓호 탄생",k:"개념",h:"트레비식에서 1829년 로켓호까지",legend:EX,
       b:`<p>1804년 트레비식이 첫 증기기관차를 달렸지만 너무 무거워 레일이 자주 부러졌어요. 1829년 경주에서 스티븐슨의 <b>로켓호</b>가 시속 40km 넘게 달리며 우승했어요.</p><p>가벼우면서도 증기를 빠르게 만드는 구조가 비결이었어요.</p>`,
       scene:()=>{
         const rd=part("pad","rd",0,0,{w:300,d:105,h:8,m:"steel"});
         const tr=part("industry3Train","rk",0,0,{kind:"loco",z:8,smoke:.9,m:"sun",w:168,d:66,h:96});
         return {B:[rd,tr],L:[above(tr,"1829년 로켓호",{tone:"sun"}),under(rd,"증기기관차의 표준이 된 설계")]};
       }},
      {n:"여러 개 관",k:"직접 해보기",h:"불길 관을 여러 개로 나눠 물을 빨리 끓여요",
       b:`<p>굵은 관 하나 대신 가는 불길 관을 여러 개 넣으면, 같은 부피라도 물과 닿는 <b>표면적</b>이 훨씬 커져 증기가 빨리 생겨요.</p>`,
       c:S=>{ const ar=Math.sqrt(S.tubes); return ctl(range("보일러 속 불길 관","tubes",S.tubes,1,25,1,S.tubes+"개","1개","25개"))+`<p>관 1개보다 열 닿는 넓이가 <b>${num1(ar)}배</b>예요. ${S.tubes>=20?"로켓호처럼 25개 안팎이면 물이 펄펄 끓어요!":"관 수를 늘려 넓이가 얼마나 커지는지 보세요."}</p>`; },
       r:`같은 단면적을 n개의 관으로 나누면 전체 둘레(넓이)는 √n배로 커져요. 로켓호는 구리 관 25개를 넣었어요.`,
       scene:S=>{
         const ar=Math.sqrt(S.tubes);
         const tr=part("industry3Train","lt",-110,0,{kind:"loco",tubes:S.tubes,smoke:Math.min(1,S.tubes/20),w:164,d:64,h:94});
         const b=part("bar","ar",185,0,{w:74,d:62,h:Math.max(18,ar*35),m:S.tubes>=16?"sun":"acc",grow:1});
         return {B:[tr,b],L:[under(tr,`불길 관 ${S.tubes}개`),above(b,`열 넓이 ${num1(ar)}배`,{tone:"sun"})],V:[[185,0,190]]};
       }},
      {n:"미끄럼 한계",k:"직접 해보기",h:"바퀴가 안 미끄러져야 나가요",
       b:`<p>바퀴 무게와 레일 상태가 헛돌기 전 <b>최대 힘(점착력)</b>을 정해요.</p>`,
       c:S=>{ const mu=RAILS[S.railSt][1], f=S.locoW*1000*mu; return ctl(range("구동 바퀴 무게","locoW",S.locoW,4,20,2,S.locoW+"톤","4톤","20톤")+picks("레일 상태","railSt",["마름","젖음","낙엽·얼음"],S.railSt))+`<p>최대 <b>${num(f)}kg힘</b>. ${S.railSt===2?"마른 날의 1/4로 뚝 떨어져요.":"이보다 세게 밀면 바퀴가 헛돌아요."}</p>`; },
       r:`미끄러질 때는 바퀴 앞에 모래를 뿌려 마찰을 높였어요.`,
       scene:S=>{
         const mu=RAILS[S.railSt][1], f=S.locoW*1000*mu, low=f<1200;
         const rd=part("pad","rd",-120,0,{w:220,d:105,h:8,m:S.railSt===0?"steel":S.railSt===1?"teal":"white"});
         const tr=part("industry3Train","lk",-120,0,{kind:"loco",z:8,slip:low?1:0,ang:S.locoW*.3,smoke:.6});
         const b=part("bar","gf",185,0,{w:74,d:62,h:Math.max(8,Math.min(185,f*.045)),m:low?"bad":"green",grow:1});
         return {B:[rd,tr,b],L:[under(rd,RAILS[S.railSt][0]),above(b,`${num(f)}kg힘`,{tone:low?"bad":"ok"})],V:[[185,0,190]]};
       }},
      {n:"객차 끌기",k:"직접 해보기",h:"기관차 한 대로 객차를 몇 칸까지 끌까요?",
       b:`<p>기관차 바퀴의 미끄럼 한계가 <b>2,000kg힘</b>이에요. 객차(칸당 10톤)를 늘리고 오르막을 바꿔 출발할 수 있는지 봐요.</p>`,
       c:S=>{ const tot=10+S.cars*10, need=tot*1000*(.004+S.lGrade/100), ok=need<=2000; return ctl(range("객차 수","cars",S.cars,1,15,1,S.cars+"칸","1칸","15칸")+range("오르막 기울기","lGrade",S.lGrade,0,2,.5,S.lGrade.toFixed(1)+"%","평지","2.0%"))+`<p>필요한 힘 <b>${num(need)}kg힘</b>. ${ok?"바퀴 한계 안이라 <b>무사히 출발해요!</b>":"한계(2,000kg힘)를 넘어 바퀴가 헛돌아요. 칸을 줄여 보세요."}</p>`; },
       scene:S=>{
         const tot=10+S.cars*10, need=tot*1000*(.004+S.lGrade/100), ok=need<=2000, rise=S.lGrade*28, vis=Math.min(4,S.cars);
         const rmp=prism("rm",[[-270,0],[270,rise],[270,0]],{axis:"y",y:-42,t:84,tone:"dark"});
         const sl=rise/540;
         const hd=part("industry3Train","hd",170,0,{kind:"loco",z:rise*(440/540),slope:sl,smoke:ok?.9:.3,slip:ok?0:1,w:126,d:54,h:76});
         const cs=seq(vis,i=>{ const cx=45-i*96; return part("industry3Train","c"+i,cx,0,{kind:"car",cargo:"pass",z:rise*((cx+270)/540),slope:sl,w:86,d:48,h:62,m:ok?"acc":"bad"}); });
         return {B:[rmp,...cs,hd],L:[above(hd,ok?"출발 성공!":"바퀴 헛돔!",{tone:ok?"ok":"bad"}),{id:"cc",x:-120,y:65,z:0,dy:24,text:`객차 ${S.cars}칸 · ${num(need)}kg힘`,tone:"mute"}],V:[[220,0,150]]};
       }},
      {n:"1830년 철도",k:"직접 해보기",h:"1830년, 리버풀과 맨체스터를 이었어요",legend:EX,
       b:`<p>1830년 문을 연 <b>리버풀–맨체스터 철도</b>는 항구와 면직물 공장 사이 약 50km를 증기기관차만으로 이은 첫 정기 철도예요.</p>`,
       c:S=>ctl(picks("이동 방법(예시)","lm",LM.map(x=>x[0].split(" (")[0]),S.lm))+`<p>걸리는 시간은 약 <b>${LM[S.lm][1]}시간</b>이에요. ${LM[S.lm][2]}</p>`,
       r:`처음엔 화물만 실으려 했지만 손님이 몰려 여객 열차 수입이 화물을 앞질렀어요.`,
       scene:S=>{
         const pt=part("industry3Ship","pt",-240,0,{kind:"sail",w:116,d:50,h:64});
         const md=S.lm===0?part("industry3Ship","md",0,0,{kind:"barge",coal:.8,w:132,d:54,h:64}):S.lm===1?part("industry3Train","md",0,0,{kind:"cart",horse:1,w:132,d:54,h:68}):part("industry3Train","md",0,0,{kind:"loco",smoke:.9,w:140,d:56,h:80});
         const ml=part("tower","ml",245,0,{m:"acc",h:122});
         return {B:[pt,md,ml],L:[under(pt,"리버풀 항구"),above(md,LM[S.lm][0],{tone:S.lm===2?"sun":"mute"}),under(ml,"맨체스터 공장")],W:[{...link(pt,md),flow:go2(S.lm===2?1:S.lm===1?2:3.2,"sun",2)},{...link(md,ml),flow:go2(S.lm===2?1:S.lm===1?2:3.2,"sun",2)}]};
       }},
      {n:"연기와 증기",k:"직접 해보기",h:"칙칙폭폭 소리는 굴뚝 통풍의 비밀이에요",
       b:`<p>일을 끝낸 증기를 굴뚝 아래로 뿜으면 연기가 위로 빨려 나가요. 그 힘으로 화실에 새 공기가 들어와 불이 더 세져요.</p>`,
       c:S=>{ const v=SPDS[S.spd], pf=v?(v/3.6)/(Math.PI*1.4)*4:0; return ctl(range("기차 속도","spd",S.spd,0,4,1,v+"km/h","정지","55km/h"))+`<p>${!v?"멈춰 있을 때는 잔잔한 김만 올라와요.":`바퀴가 한 바퀴 돌 때마다 증기를 4번 뿜어 초당 <b>${pf.toFixed(1)}번</b> ‘칙폭’ 소리가 나요.`}</p>`; },
       r:`빠르게 달릴수록 증기를 자주 뿜어 불도 세지고 증기도 더 많이 생겨요. 자연스러운 되먹임이에요.`,
       scene:S=>{
         const v=SPDS[S.spd], pf=v?(v/3.6)/(Math.PI*1.4)*4:0;
         const tr=part("industry3Train","sp",-90,0,{kind:"loco",smoke:S.spd/4,ang:S.spd*.9,w:164,d:64,h:94});
         const b=part("bar","pf",190,0,{w:72,d:62,h:Math.max(8,pf*12),m:S.spd>=3?"sun":"acc",grow:1});
         return {B:[tr,b],L:[under(tr,`시속 ${v}km`),above(b,`초당 ${pf.toFixed(1)}번 통풍`,{tone:S.spd>=3?"sun":"mute"})],V:[[190,0,185]]};
       }},
      {n:"한국 경인선",k:"개념",h:"1899년, 한국에도 첫 철도가 깔렸어요",legend:EX,
       b:`<p>1899년 제물포(인천)와 노량진을 잇는 <b>경인선</b>이 열리며 한국에서도 증기기관차가 달리기 시작했어요.</p><p>걸어서 반나절 넘게 걸리던 길이 1시간대로 줄어 사람과 물자가 오가는 모습이 크게 바뀌었어요.</p>`,
       scene:()=>{
         const p1=part("tower","in",-245,0,{m:"navy",h:84});
         const tr=part("industry3Train","ki",0,0,{kind:"loco",smoke:.8,w:140,d:56,h:80});
         const p2=part("tower","nr",245,0,{m:"acc",h:96});
         return {B:[p1,tr,p2],L:[under(p1,"제물포(인천)"),above(tr,"1899년 경인선",{tone:"sun"}),under(p2,"노량진")],W:[{...link(p1,tr),flow:go2(1.5,"sun",2)},{...link(tr,p2),flow:go2(1.5,"sun",2)}]};
       }}
    ]
  };
})();

/* ───────── 6. 증기선 ───────── */
const STEAMSHIP=(()=>{
  const WIND=[["순풍(뒤에서)",12,14],["바람 없음",0,14],["맞바람(앞에서)",3,11]];
  const EFF=[["초기 기관(100km당 35톤)",35],["개량 기관(100km당 18톤)",18]];
  const SAIL_D=[30,45];
  return {
    id:"steamship", title:"증기선", sub:"바람을 기다리지 않고 쇠 배가 바다를 건너게 됐어요.",
    legend:SIM, key:"증기선 외륜 스크루 클러몬트호 1807년 대서양 석탄 부력 철선",
    init:()=>({step:0,wind:1,prop:0,wave:2,knots:12,sc:0,dist:3500,eng:0,shape:1,cargoT:500}),
    goals:[["바람 없는 날의 증기선",0],["외륜과 스크루 비교",1],["클러몬트호와 대서양 항해",2],["석탄과 화물 나누기",4],["철 배가 뜨는 부력",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["돛배(예시)",WIND[S.wind][1]+"km/h",0],["증기선(예시)",WIND[S.wind][2]+"km/h",1]];
      if(s===1){ const e=S.prop?90-S.wave*4:85-S.wave*15; return [["추진 방식",S.prop?"스크루":"외륜",0],["추진 효율(예시)",e+"%",1]]; }
      if(s===2) return [["운항 연도","1807년",0],["240km 강길","약 32시간",1]];
      if(s===3){ const kmh=S.knots*1.852, d=5500/(kmh*24); return [["증기선 속력",num1(kmh)+"km/h",0],["대서양 5,500km",num1(d)+"일",1]]; }
      if(s===4){ const co=Math.round(S.dist/100*EFF[S.eng][1]), cg=Math.max(0,2000-co); return [["필요 석탄(예시)",num(co)+"톤",1],["남는 화물 칸",cg?num(cg)+"톤":"부족!",1]]; }
      if(s===5){ const m=S.shape?400+S.cargoT:400, mb=S.shape?1300:51; return [["배+짐 무게",num(m)+"톤",0],["최대 부력",num(mb)+"톤",0],["상태",m<=mb?"물 위에 떠요":"가라앉아요!",1]]; }
      return [["육지","철도 연결",0],["바다","증기선 연결",1]];
    },
    steps:[
      {n:"바람 없는 날",k:"직접 해보기",h:"돛배는 바람이 멎으면 제자리에 서요",legend:EX,
       b:`<p>돛배는 공짜 바람을 쓰지만 바람이 멈추거나 맞바람이 불면 도착 날을 알 수 없었어요. 증기선은 언제든 앞으로 나아가요.</p>`,
       c:S=>{ const [wn,sv,tv]=WIND[S.wind]; return ctl(picks("바다 바람","wind",WIND.map(w=>w[0]),S.wind))+`<p>${wn}: 돛배는 시속 <b>${sv}km</b>, 증기선은 시속 <b>${tv}km</b>예요. ${!sv?"돛배가 완전히 멈춘 날에도 증기선은 달려요!":"증기선은 속도가 늘 일정해요."}</p>`; },
       scene:S=>{
         const [,sv,tv]=WIND[S.wind];
         const sea=part("pad","sea",0,0,{w:440,d:210,h:8,m:"teal"});
         const s1=part("industry3Ship","sl",-120+sv*14,-52,{kind:"sail",z:8,w:130,d:54,h:68});
         const s2=part("industry3Ship","st",-120+tv*14,52,{kind:"paddle",z:8,w:134,d:56,h:68,smoke:.8});
         return {B:[sea,s1,s2],L:[above(s1,`돛배 ${sv}km/h`,{tone:sv?"mute":"bad"}),under(s2,`증기선 ${tv}km/h`,{tone:"sun"})],V:[[-210,-90,0],[210,90,0]]};
       }},
      {n:"외륜과 스크루",k:"직접 해보기",h:"외륜에서 스크루로 바뀌었어요",legend:EX,
       b:`<p>옆 바퀴 <b>외륜</b>은 파도에 헛돌아, 물속 <b>스크루</b>로 바뀌었어요.</p>`,
       c:S=>{ const e=S.prop?90-S.wave*4:85-S.wave*15; return ctl(picks("추진 방식","prop",["외륜(옆 바퀴)","스크루(물속)"],S.prop)+range("파도 높이","wave",S.wave,0,4,1,S.wave+"m","잔잔함","큰 파도(4m)"))+`<p>추진 효율 <b>${e}%</b>. ${!S.prop&&S.wave>=3?"파도에 외륜이 떠 힘이 새요. 스크루로 바꿔 보세요.":S.prop?"물속에 잠겨 파도가 쳐도 힘이 잘 전해져요.":"파도를 높여 비교해 보세요."}</p>`; },
       r:`외륜은 부두에서 불편하고 파도에 약했어요. 큰 배는 대부분 스크루를 써요.`,
       scene:S=>{
         const e=S.prop?90-S.wave*4:85-S.wave*15;
         const wv=part("pad","wv",-110,0,{w:230,d:115,h:10+S.wave*7,m:"teal"});
         const sh=part("industry3Ship","pr",-110,0,{kind:S.prop?"screw":"paddle",z:10+S.wave*7,ang:S.wave*.9+S.prop*.6,smoke:.8,w:156,d:62,h:74});
         const b=part("bar","ef",190,0,{w:74,d:62,h:Math.max(10,e*1.85),m:e>=70?"green":e>=50?"sun":"bad",grow:1});
         return {B:[wv,sh,b],L:[under(wv,`파도 ${S.wave}m`),above(sh,S.prop?"물속 스크루":"옆면 외륜",{tone:"sun"}),above(b,`효율 ${e}%`,{tone:e>=70?"ok":"bad"})],V:[[190,0,190]]};
       }},
      {n:"클러몬트호",k:"개념",h:"1807년, 강을 거슬러 오른 클러몬트호",legend:EX,
       b:`<p>1807년 로버트 풀턴은 미국 허드슨강에서 외륜 증기선 <b>클러몬트호</b>로 정기 운항에 성공했어요.</p><p>돛배로 며칠 걸리던 약 240km 강길을 약 32시간 만에 거슬러 올라, 강과 연안에서 증기선이 빠르게 퍼졌어요.</p>`,
       scene:()=>{
         const rv=part("pad","rv",-80,0,{w:280,d:110,h:10,m:"teal"});
         const sh=part("industry3Ship","cl",-80,0,{kind:"paddle",z:10,smoke:.9,w:156,d:62,h:74});
         const b1=part("bar","d1",140,0,{w:54,d:48,h:140,m:"steel"});
         const b2=part("bar","d2",270,0,{w:54,d:48,h:46,m:"sun"});
         return {B:[rv,sh,b1,b2],L:[under(rv,"1807년 허드슨강 클러몬트호"),above(b1,"돛배 며칠",{tone:"mute"}),under(b2,"약 32시간",{tone:"sun"})]};
       }},
      {n:"대서양 항해",k:"직접 해보기",h:"대서양 건너는 날수가 절반 아래로 줄었어요",
       b:`<p>영국에서 미국 뉴욕까지 약 <b>5,500km</b>예요. 증기선 속력을 바꿔 돛배와 항해 날수를 계산해 봐요.</p>`,
       c:S=>{ const kmh=S.knots*1.852, d=5500/(kmh*24), sd=SAIL_D[S.sc]; return ctl(range("증기선 속력","knots",S.knots,8,20,2,S.knots+"노트 ("+num1(kmh)+"km/h)","초기(8노트)","빠름(20노트)")+picks("돛배 조건(예시)","sc",["좋은 바람(30일)","나쁜 바람(45일)"],S.sc))+`<p>증기선은 <b>${num1(d)}일</b> 걸려요. 돛배보다 <b>${num1(sd-d)}일</b>이나 빠르고 도착 날을 맞출 수 있어요.</p>`; },
       scene:S=>{
         const d=5500/(S.knots*1.852*24), sd=SAIL_D[S.sc];
         const uk=part("tower","uk",-255,0,{w:72,d:66,h:88,m:"navy"});
         const sh=part("industry3Ship","at",-40,0,{kind:"screw",smoke:.8,w:134,d:56,h:68});
         const b1=part("bar","bs",130,0,{w:56,d:48,h:sd*3.6,m:"steel",grow:1});
         const b2=part("bar","bt",270,0,{w:56,d:48,h:d*3.6,m:"sun",grow:1});
         return {B:[uk,sh,b1,b2],L:[under(uk,"영국 출발"),above(b1,`돛배 ${sd}일`,{tone:"mute"}),under(b2,`증기선 ${num1(d)}일`,{tone:"sun"})],V:[[130,0,185]]};
       }},
      {n:"석탄과 짐",k:"직접 해보기",h:"멀수록 석탄이 짐칸을 채워요",legend:EX,
       b:`<p>짐칸 2,000톤 배예요. 멀수록 석탄이 늘어 화물 자리가 줄어요.</p>`,
       c:S=>{ const co=Math.round(S.dist/100*EFF[S.eng][1]), cg=Math.max(0,2000-co); return ctl(range("항해 거리","dist",S.dist,1000,6000,500,num(S.dist)+"km","1,000km","6,000km")+picks("기관 (100km당 석탄)","eng",["초기(35톤)","개량(18톤)"],S.eng))+`<p>석탄 <b>${num(co)}톤</b> 필요. ${cg?`화물은 <b>${num(cg)}톤</b> 실어요.`:"<b>배가 넘쳐요!</b> 개량 기관이나 보급소가 필요해요."}</p>`; },
       r:`효율 좋은 복식 기관과 항구의 석탄 보급소 덕에 대서양을 건넜어요.`,
       scene:S=>{
         const co=Math.round(S.dist/100*EFF[S.eng][1]), cg=Math.max(0,2000-co);
         const sh=part("industry3Ship","cg",-125,0,{kind:"screw",coal:Math.min(1,co/2000),cargo:cg/2000,smoke:.7,w:170,d:68,h:78});
         const b1=part("bar","co",115,0,{w:62,d:54,h:Math.min(180,8+co*.08),m:co>2000?"bad":"navy",grow:1});
         const b2=part("bar","cr",270,0,{w:62,d:54,h:Math.max(6,cg*.08),m:"sun",grow:1});
         return {B:[sh,b1,b2],L:[under(sh,`${num(S.dist)}km 항해`),under(b1,`석탄 ${num(co)}톤`,{tone:co>2000?"bad":"mute"}),above(b2,`화물 ${num(cg)}톤`,{tone:cg?"sun":"bad"})],V:[[115,0,190]]};
       }},
      {n:"철 배의 부력",k:"직접 해보기",h:"무거운 쇠로 만든 배가 왜 물에 뜰까요?",
       b:`<p>쇠는 물보다 약 7.8배 무거워요. 하지만 속이 빈 배로 만들면 배가 밀어낸 물 무게(<b>부력</b>)가 배 무게를 떠받쳐요.</p>`,
       c:S=>{ const m=S.shape?400+S.cargoT:400, mb=S.shape?1300:51, fl=m<=mb; return ctl(picks("쇠 400톤의 모양","shape",["속이 찬 쇳덩이","속이 빈 쇠 배"],S.shape)+GAP+range("실은 화물","cargoT",S.cargoT,0,1100,100,S.shape?num(S.cargoT)+"톤":"실을 수 없음","0톤","1,100톤"))+`<p>전체 무게 ${num(m)}톤, 최대 부력 <b>${num(mb)}톤</b>. ${fl?"부력이 넉넉해 <b>물 위에 떠요!</b>":S.shape?"짐이 너무 무거워 물이 넘쳐 <b>가라앉아요!</b>":"밀어낸 물이 51톤뿐이라 바로 <b>가라앉아요.</b>"}</p>`; },
       r:`아르키메데스의 원리예요. 선체 옆면에 그려진 만재흘수선(짐 한계선) 아래까지만 화물을 실어요.`,
       scene:S=>{
         const m=S.shape?400+S.cargoT:400, mb=S.shape?1300:51, fl=m<=mb;
         const tk=part("industry3Ship","tk",-120,0,{kind:"hull",hull:S.shape?"iron":"lump",wl:.74,sink:fl?m/mb:1.1,cargo:S.cargoT/1100,w:180,d:96,h:122});
         const b1=part("bar","wt",115,0,{w:58,d:50,h:Math.min(180,m*.11),m:"bad",grow:1});
         const b2=part("bar","by",275,0,{w:58,d:50,h:Math.max(8,mb*.11),m:"acc",grow:1});
         return {B:[tk,b1,b2],L:[above(tk,fl?"물 위에 떠 있음":"가라앉음!",{tone:fl?"ok":"bad"}),above(b1,`무게 ${num(m)}톤`,{tone:"mute"}),under(b2,`최대 부력 ${num(mb)}톤`,{tone:"sun"})],V:[[115,0,185]]};
       }},
      {n:"가까워진 세계",k:"개념",h:"철도와 증기선이 대륙과 바다를 이었어요",legend:EX,
       b:`<p>육지의 철도와 바다의 증기선이 항구에서 이어지자, 먼 나라의 곡물과 석탄, 공장 제품이 정해진 날짜에 오갔어요.</p><p>운송비가 크게 내려가며 지구 곳곳이 하나의 무역망으로 묶였어요.</p>`,
       scene:()=>{
         const tr=part("industry3Train","tr",-235,0,{kind:"loco",smoke:.7,w:128,d:52,h:74});
         const sh=part("industry3Ship","sh",0,0,{kind:"screw",smoke:.7,w:140,d:56,h:70});
         const gl=part("globe","gl",235,0,{w:92,d:92,h:120});
         return {B:[tr,sh,gl],L:[under(tr,"대륙 철도"),above(sh,"대양 증기선",{tone:"sun"}),under(gl,"이어진 세계 무역")],W:[{...link(tr,sh),flow:go2(1.5,"sun",2)},{...link(sh,gl),flow:go2(1.5,"acc",2)}]};
       }}
    ]
  };
})();
