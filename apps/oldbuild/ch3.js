"use strict";
/* ═════════ 3장 돌과 콘크리트로 높이 올리기 ═════════ */
{
  const ST=["#e6e0d5","#cdc4b4","#aea493"], ST2=["#d6cfc3","#b9b0a1","#978e7f"],
    WD=["#d9a874","#b8814a","#8f5e31"], RF=["#727a88","#545c6a","#3d4450"],
    BR=["#e29474","#c46c4c","#984d32"], PM=["#f3ede1","#ded5c4","#c4b9a6"],
    CN=["#dad8d1","#bdbab0","#9a968c"], IR=["#6c7482","#4b525f","#333944"],
    GL=["#f8d493","#eeb04a","#cf8a24"], WT=["#9bd3ec","#5aaed8","#3583b0"];

  const boxC=(cx,cy,z,bw,bd,bh,m)=>cube(cx-bw/2,cy-bd/2,z,bw,bd,bh,m);
  const roofC=(cx,cy,z,bw,bd,bh,ts,m)=>{
    const x0=cx-bw/2,x1=cx+bw/2,y0=cy-bd/2,y1=cy+bd/2,tw=bw*ts,td=bd*ts;
    const tx0=cx-tw/2,tx1=cx+tw/2,ty0=cy-td/2,ty1=cy+td/2,T=z+bh;
    return pg([[x0,y1,z],[x1,y1,z],[tx1,ty1,T],[tx0,ty1,T]],m[1])+
      pg([[x1,y1,z],[x1,y0,z],[tx1,ty0,T],[tx1,ty1,T]],m[2])+
      pg([[tx0,ty0,T],[tx1,ty0,T],[tx1,ty1,T],[tx0,ty1,T]],m[0])+
      line([[x0,y1,z],[tx0,ty1,T]],"var(--line-art,#23211d)",1.4)+
      line([[x1,y1,z],[tx1,ty1,T]],"var(--line-art,#23211d)",1.4)+
      line([[x1,y0,z],[tx1,ty0,T]],"var(--line-art,#23211d)",1.4);
  };
  const octPts=(cx,cy,r)=>Array.from({length:8},(_,i)=>{ const a=i*Math.PI/4; return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]; });
  const octTier=(cx,cy,z,r1,r2,bh,m)=>{
    const b=octPts(cx,cy,r1), t=octPts(cx,cy,r2); let s="";
    for(const i of [6,7,0,1,2,3]){ const j=(i+1)%8;
      if(i===6||i===7||i===0||i===1||i===2) s+=pg([[b[i][0],b[i][1],z],[b[j][0],b[j][1],z],[t[j][0],t[j][1],z+bh],[t[i][0],t[i][1],z+bh]],i<1||i>5?m[2]:m[1]);
    }
    return s+pg(t.map(q=>[q[0],q[1],z+bh]),m[0]);
  };

  /* ── 부품 1: 석탑·다보탑·목탑 ── */
  ART.oldbuild3Pagoda=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, kind=o.kind||"stone", tiers=o.tiers||3, taper=o.taper??0.6;
    const sway=o.sway||0, eave=o.eave??1, core=o.core||0, fire=o.fire||0;
    let s="";
    if(kind==="dabo"){
      const m=o.st==="sun"?GL:ST, m2=ST2;
      s+=boxC(cx,cy,0,w*.88,d*.88,16,m2)+boxC(cx,cy,16,w*.76,d*.76,12,m);
      // 앞쪽·오른쪽 계단
      for(let i=0;i<3;i++){
        s+=cube(cx-12,cy+d*.38+i*5,0,24,7,14-i*4,m);
        s+=cube(cx+w*.38+i*5,cy-12,0,7,24,14-i*4,m);
      }
      // 1층 네 모서리 기둥 + 가운데 기둥
      const pz=28, ph=40, off=w*.24, pw=12;
      for(const [dx,dy] of [[-off,-off],[-off,off],[off,-off],[0,0],[off,off]]) s+=boxC(cx+dx,cy+dy,pz,pw,pw,ph,m);
      // 넓은 사각 지붕 + 2층 난간
      s+=roofC(cx,cy,68,w*.72,d*.72,14,.62,m);
      s+=boxC(cx,cy,82,w*.48,d*.48,14,m2)+onF(cx-w*.2,85,w*.4,8,cy+d*.24,"rgba(35,33,29,.2)");
      // 팔각 상층부와 지붕
      s+=octTier(cx,cy,96,w*.2,w*.2,28,m)+octTier(cx,cy,124,w*.3,w*.14,18,m2)+octTier(cx,cy,142,w*.12,w*.06,16,m);
      s+=cyl(cx,cy,158,3,18,GL);
      return s;
    }
    if(kind==="wood"){
      const baseH=Math.min(18,h*.1), avail=h-baseH-24, th=avail/tiers;
      // 돌 기단 (+ 화재 대비 돌 마당)
      if(fire===2) s+=boxC(cx,cy,0,w*1.04,d*1.04,6,ST2);
      s+=boxC(cx,cy,fire===2?6:0,w*.88,d*.88,baseH,ST);
      const z0=baseH+(fire===2?6:0);
      if(core){
        // 심초석
        s+=boxC(cx,cy,z0,20,20,5,ST2);
      }
      let curZ=z0;
      for(let i=0;i<tiers;i++){
        const f=tiers>1?i/(tiers-1):0, sc=1-(1-taper)*f;
        const dx=sway*Math.pow((i+1)/tiers,1.25);
        const bw=w*.54*sc, bd=d*.54*sc, bh=th*.56, rh=th*.44;
        const rw=bw*(1.18+0.36*eave), rd=bd*(1.18+0.36*eave);
        if(core){
          // 단면: 뒤쪽 반(벽+지붕) 먼저 → 심주 → 앞쪽 왼쪽 처마
          s+=cube(cx+dx-bw/2,cy-bd/2,curZ,bw,bd/2,bh,WD);
          s+=cube(cx+dx-bw/2,cy,curZ,bw/2,bd/2,bh,WD);
          const pdx=sway*0.28*((i+1)/tiers);
          s+=cyl(cx+pdx,cy,curZ,Math.max(4.5,w*.052),th+1,GL);
          // 지붕 뒤쪽과 왼쪽
          s+=roofC(cx+dx-rw*.16,cy-rd*.14,curZ+bh,rw*.68,rd*.72,rh,.55,RF);
        } else {
          s+=boxC(cx+dx,cy,curZ,bw,bd,bh,WD);
          // 붉은/어두운 기둥 줄
          s+=onF(cx+dx-bw*.36,curZ+2,bw*.12,bh-4,cy+bd/2,"#7b3e26")+onF(cx+dx+bw*.24,curZ+2,bw*.12,bh-4,cy+bd/2,"#7b3e26");
          s+=onF(cx+dx-bw*.18,curZ+bh*.25,bw*.36,bh*.5,cy+bd/2,"#efe5d2");
          s+=roofC(cx+dx,cy,curZ+bh,rw,rd,rh,.56,RF);
        }
        curZ+=th;
      }
      const topDx=sway*(core?0.28:1);
      s+=cyl(cx+topDx,cy,curZ,Math.max(2.5,w*.028),22,GL);
      if(fire===1){
        const [fx,fy]=P(cx,cy+d*.25,z0+24);
        s+=`<path class="n" d="M${fx.toFixed(1)} ${(fy+10).toFixed(1)}c-14-4-16-24-4-36 3 10 9 4 10-8 12 10 14 28 2 40-3 3-5 4-8 4z" style="fill:#ff6b57;opacity:.88"/><path class="n" d="M${fx.toFixed(1)} ${(fy+7).toFixed(1)}c-7-2-8-13-1-20 2 5 5 2 6-4 6 6 7 15 0 22-2 2-3 2-5 2z" style="fill:#ffc94d"/>`;
      }
      return s;
    }
    // 기본 석탑 (석가탑 양식)
    const baseW=w*(o.baseScale??0.82), baseH=Math.min(34,h*.19), m=o.st==="sun"?GL:ST, m2=ST2;
    s+=boxC(cx,cy,0,baseW,baseW,baseH*.52,m2)+boxC(cx,cy,baseH*.52,baseW*.82,baseW*.82,baseH*.48,m);
    // 기단 면석 선
    s+=onF(cx-baseW*.34,baseH*.54,baseW*.68,baseH*.42,cy+baseW*.41,"none",'class="k"');
    const avail=h-baseH-28, th=avail/tiers;
    let curZ=baseH;
    for(let i=0;i<tiers;i++){
      const f=tiers>1?i/(tiers-1):0, sc=1-(1-taper)*f;
      const dx=sway*Math.pow((i+1)/tiers,1.2);
      const bw=w*.5*sc, bh=th*.52, rh=th*.48;
      // 옥신(몸돌)
      s+=boxC(cx+dx,cy,curZ,bw,bw,bh,m);
      // 옥개석 받침(계단식) + 지붕돌
      s+=boxC(cx+dx,cy,curZ+bh,bw*1.16,bw*1.16,rh*.28,m2);
      s+=roofC(cx+dx,cy,curZ+bh+rh*.28,bw*1.46,bw*1.46,rh*.72,.58,m);
      curZ+=th;
    }
    const topDx=sway;
    s+=boxC(cx+topDx,cy,curZ,w*.14,w*.14,6,m2)+cyl(cx+topDx,cy,curZ+6,3.2,18,m2);
    // 무게중심 표시 점
    if(o.cg){
      const [gx,gy]=P(cx+sway*0.4,cy,h*o.cg);
      s+=`<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="7.5" style="fill:var(--sun)"/><circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="2.8" style="fill:#23211d"/>`;
    }
    return s;
  };
  SIZE.oldbuild3Pagoda=[130,130,210];

  /* ── 부품 2: 판테온 돔·브루넬레스키 돔 ── */
  ART.oldbuild3Dome=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, kind=o.kind||"pantheon", cut=o.cut??1;
    const R=Math.min(w,d)*.44, thk=o.thk??1;
    const pt=(r,a,z)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r,z];
    let s="";

    if(kind==="brunel"){
      const prog=o.prog??1, dbl=o.dbl??1, herring=o.herring||0, chain=o.chain||0, lantern=o.lantern||0, crack=o.crack||0;
      const drumH=h*.34, domeH=h*.54, N=8;
      const wallT=R*(dbl?0.18:0.22)*thk;
      // 각도: 0..7 → 45도 간격. 뒤쪽 반: 3(135°),4(180°),5(225°),6(270°),7(315°)
      const angs=Array.from({length:N+1},(_,i)=>i*Math.PI/4);
      const rAt=t=>R*(1-0.78*Math.pow(t,1.52)); // 뾰족한 팔각 돔 윤곽
      const riAt=t=>Math.max(4,rAt(t)-wallT*(1-0.25*t));

      if(cut){
        // 바닥 팔각판
        s+=pg([3,4,5,6,7].map(i=>pt(R,angs[i],0)).concat([pt(R,angs[7],0),pt(R,angs[3],0)]),ST2[1]);
        // 뒤쪽 기단 안쪽 벽 (3→4→5→6→7)
        for(let i=3;i<7;i++){
          const a1=angs[i], a2=angs[i+1];
          s+=pg([pt(R-wallT,a1,0),pt(R-wallT,a2,0),pt(R-wallT,a2,drumH),pt(R-wallT,a1,drumH)],i<5?ST[2]:ST[1]);
        }
        // 기단 단면 벽 (왼쪽 135°, 오른쪽 315°)
        for(const a of [angs[3],angs[7]]){
          s+=pg([pt(R,a,0),pt(R-wallT,a,0),pt(R-wallT,a,drumH),pt(R,a,drumH)],ST[0]);
        }
        // 돔 쌓인 부분 (prog 만큼)
        const steps=Math.max(0,Math.round(prog*8));
        for(let k=0;k<steps;k++){
          const t0=k/8, t1=(k+1)/8, z0=drumH+domeH*t0, z1=drumH+domeH*t1;
          const ro0=rAt(t0), ro1=rAt(t1), ri0=riAt(t0), ri1=riAt(t1);
          // 안쪽 벽면
          for(let i=3;i<7;i++){
            const a1=angs[i], a2=angs[i+1];
            s+=pg([pt(ri0,a1,z0),pt(ri0,a2,z0),pt(ri1,a2,z1),pt(ri1,a1,z1)],i<5?BR[2]:BR[1]);
            if(herring&&k%2===1){
              const am=(a1+a2)/2;
              s+=line([pt(ri0,am,z0),pt(ri1,am,z1)],"#f8d493",2);
            }
          }
          // 왼쪽(135°), 오른쪽(315°) 단면: 이중 껍질 vs 단일 두꺼운 껍질
          for(const a of [angs[3],angs[7]]){
            if(dbl){
              const m0a=ri0+(ro0-ri0)*.48, m1a=ri1+(ro1-ri1)*.48;
              const m0b=ri0+(ro0-ri0)*.76, m1b=ri1+(ro1-ri1)*.76;
              s+=pg([pt(ri0,a,z0),pt(m0a,a,z0),pt(m1a,a,z1),pt(ri1,a,z1)],BR[0]);
              s+=pg([pt(m0a,a,z0),pt(m0b,a,z0),pt(m1b,a,z1),pt(m1a,a,z1)],"#2d3340",NOL);
              s+=pg([pt(m0b,a,z0),pt(ro0,a,z0),pt(ro1,a,z1),pt(m1b,a,z1)],BR[1]);
            } else {
              s+=pg([pt(ri0,a,z0),pt(ro0,a,z0),pt(ro1,a,z1),pt(ri1,a,z1)],BR[0]);
            }
          }
        }
        // 채광탑
        if(lantern&&prog>=0.95){
          s+=octTier(cx,cy,drumH+domeH,R*.22,R*.18,h*.14,ST)+octTier(cx,cy,drumH+domeH+h*.14,R*.19,2,h*.07,GL);
        }
      } else {
        // 외관 보기 (앞면 7→0→1→2→3)
        const fIdx=[7,0,1,2];
        for(const i of fIdx){
          const a1=angs[i], a2=angs[(i+1)%N];
          s+=pg([pt(R,a1,0),pt(R,a2,0),pt(R,a2,drumH),pt(R,a1,drumH)],i===7||i===0?ST[2]:ST[1]);
          // 기단 둥근 창(오쿨루스)
          const am=(a1+a2)/2, [wx,wy]=P(...pt(R,am,drumH*.56));
          s+=`<circle cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" r="5" style="fill:#2c3445"/>`;
        }
        if(prog<=0.02){
          // 뚫린 구멍 강조
          s+=pg(Array.from({length:N},(_,i)=>pt(R,angs[i],drumH)),ST[0]);
          s+=pg(Array.from({length:N},(_,i)=>pt(R*.82,angs[i],drumH)),"#252b38");
        } else {
          const steps=Math.max(1,Math.round(prog*8));
          for(let k=0;k<steps;k++){
            const t0=k/8, t1=(k+1)/8, z0=drumH+domeH*t0, z1=drumH+domeH*t1;
            const ro0=rAt(t0), ro1=rAt(t1);
            for(const i of fIdx){
              const a1=angs[i], a2=angs[(i+1)%N];
              s+=pg([pt(ro0,a1,z0),pt(ro0,a2,z0),pt(ro1,a2,z1),pt(ro1,a1,z1)],i===7||i===0?BR[2]:BR[1]);
            }
          }
          // 흰 대리석 갈비뼈 8갈래(앞쪽 5개)
          for(const i of [7,0,1,2,3]){
            const ptsR=[];
            for(let k=0;k<=steps;k++){ const t=k/8; ptsR.push(pt(rAt(t)+1,angs[i],drumH+domeH*t)); }
            s+=line(ptsR,"#faf6ee",3.2);
          }
          // 쇠·나무 띠(사슬)
          if(chain){
            for(const t of [0.12,0.38]){
              const r=rAt(t)+2.5, z=drumH+domeH*t;
              s+=line([7,0,1,2,3].map(i=>pt(r,angs[i],z)),"#eeb04a",4.5);
            }
          }
          // 벌어짐 균열
          if(crack){
            for(const i of [0,1,2]){
              const a=angs[i]+0.36;
              s+=line([pt(rAt(0.02)+2,a,drumH+2),pt(rAt(0.18)+2,a+0.06,drumH+domeH*.18),pt(rAt(0.32)+2,a-0.05,drumH+domeH*.32)],"#ff4d3d",3);
            }
          }
          if(prog<0.95){
            const t=steps/8, z=drumH+domeH*t;
            s+=pg(Array.from({length:N},(_,i)=>pt(rAt(t),angs[i],z)),BR[0]);
            s+=pg(Array.from({length:N},(_,i)=>pt(riAt(t),angs[i],z)),"#252b38");
          } else if(lantern){
            s+=octTier(cx,cy,drumH+domeH,R*.22,R*.18,h*.14,ST)+octTier(cx,cy,drumH+domeH+h*.14,R*.19,2,h*.07,GL);
          }
        }
      }
      return s;
    }

    // ── 판테온 돔 ──
    const drumH=h*.44, domeH=h*.46, oculus=o.oculus??1, taper=o.taper??1;
    const portico=o.portico||0, sphere=o.sphere||0, sun=o.sun||0, crack=o.crack||0;
    const baseT=R*.22*thk, topT=taper?R*.075*thk:baseT*.92;
    const segs=12, rows=6;
    const rIn=t=>R*(1-0.22*thk)*Math.cos(t*Math.PI/2);
    const rOut=t=>rIn(t)+baseT+(topT-baseT)*t;
    const zDom=t=>drumH+domeH*Math.sin(t*Math.PI/2);
    const rowMat=[ST2,BR,CN,CN,PM,PM];

    if(cut){
      // 바닥 반원
      const fl=[]; for(let i=0;i<=segs;i++) fl.push(pt(R,Math.PI*.75+i*Math.PI/segs,0));
      s+=pg(fl,ST[0]);
      // 뒤쪽 원통 안쪽 벽
      for(let i=0;i<segs;i++){
        const a1=Math.PI*.75+i*Math.PI/segs, a2=Math.PI*.75+(i+1)*Math.PI/segs;
        s+=pg([pt(rIn(0),a1,0),pt(rIn(0),a2,0),pt(rIn(0),a2,drumH),pt(rIn(0),a1,drumH)],i<segs/2?ST[2]:ST[1],NOL);
      }
      // 뒤쪽 돔 안쪽 면 + 코퍼(사각 격자 홈)
      const maxT=oculus?0.84:1.0;
      for(let r=0;r<rows;r++){
        const t0=r/rows*maxT, t1=(r+1)/rows*maxT, z0=zDom(t0), z1=zDom(t1), ri0=rIn(t0), ri1=rIn(t1);
        for(let i=0;i<segs;i++){
          const a1=Math.PI*.75+i*Math.PI/segs, a2=Math.PI*.75+(i+1)*Math.PI/segs;
          s+=pg([pt(ri0,a1,z0),pt(ri0,a2,z0),pt(ri1,a2,z1),pt(ri1,a1,z1)],i<segs/2?PM[2]:PM[1],'class="k"');
          if(r>0&&r<rows-1&&i%2===1){
            const am1=a1+(a2-a1)*.2, am2=a2-(a2-a1)*.2, zm0=z0+(z1-z0)*.2, zm1=z1-(z1-z0)*.2;
            const rm0=ri0+(ri1-ri0)*.2, rm1=ri0+(ri1-ri0)*.8;
            s+=pg([pt(rm0,am1,zm0),pt(rm0,am2,zm0),pt(rm1,am2,zm1),pt(rm1,am1,zm1)],"rgba(35,33,29,.18)",NOL);
          }
        }
      }
      // 원통 벽 단면 (왼쪽 135°, 오른쪽 315°)
      for(const a of [Math.PI*.75,Math.PI*1.75]){
        s+=pg([pt(R,a,0),pt(rIn(0),a,0),pt(rIn(0),a,drumH),pt(R,a,drumH)],taper?ST2[1]:CN[1]);
        // 돔 단면 층별 재료 표시
        for(let r=0;r<rows;r++){
          const t0=r/rows*maxT, t1=(r+1)/rows*maxT;
          const m=taper?rowMat[r]:CN;
          s+=pg([pt(rIn(t0),a,zDom(t0)),pt(rOut(t0),a,zDom(t0)),pt(rOut(t1),a,zDom(t1)),pt(rIn(t1),a,zDom(t1))],m[0]);
        }
      }
      // 바깥 계단 고리 실루엣(단면 양쪽 어깨)
      for(const a of [Math.PI*.75,Math.PI*1.75]){
        for(let k=0;k<3;k++){
          const t=k*0.1, z0=drumH+k*7, ro=rOut(t)+5-k*1.5;
          s+=pg([pt(rOut(t),a,z0),pt(ro,a,z0),pt(ro,a,z0+7),pt(rOut(t),a,z0+7)],ST2[0]);
        }
      }
      // 구(지름=높이) 점선 원
      if(sphere){
        const rr=rIn(0), cz=drumH;
        const ptsS=[];
        for(let i=0;i<=28;i++){
          const ph=i/28*Math.PI*2;
          ptsS.push([cx+rr*Math.cos(ph)*.7071,cy-rr*Math.cos(ph)*.7071,Math.max(0,cz+rr*Math.sin(ph))]);
        }
        s+=line(ptsS,"var(--sun-d)",2.4,'stroke-dasharray="5 5"');
      }
      // 오쿨루스 햇빛 기둥
      if(sun){
        const rad=sun*Math.PI/180, topZ=zDom(maxT), topR=rIn(maxT);
        // 단면 평면(-x,+y 쪽으로) 햇빛 투사
        const dist=Math.min(rIn(0)*0.95,topZ/Math.tan(rad));
        const hitZ=Math.max(2,topZ-dist*Math.tan(rad));
        const pTop1=pt(topR,Math.PI*.75,topZ), pTop2=pt(topR,Math.PI*1.75,topZ);
        const dirX=-0.7071, dirY=0.7071; // 화면 왼쪽 아래로
        const pBot1=[cx+dirX*Math.min(rIn(0)*.92,dist+topR*.6),cy+dirY*Math.min(rIn(0)*.92,dist+topR*.6),hitZ];
        const pBot2=[cx+dirX*Math.max(-rIn(0)*.3,dist-topR*.6),cy+dirY*Math.max(-rIn(0)*.3,dist-topR*.6),Math.max(2,hitZ-(hitZ>4?10:0))];
        s+=pg([pTop1,pTop2,pBot2,pBot1],"rgba(248,212,147,.42)",NOL);
        const [bx,by]=P((pBot1[0]+pBot2[0])/2,(pBot1[1]+pBot2[1])/2,(pBot1[2]+pBot2[2])/2);
        s+=`<ellipse class="n" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="14" ry="8" style="fill:#ffe28a;opacity:.85"/>`;
      }
      if(crack){
        for(const a of [Math.PI*.75,Math.PI*1.75]){
          s+=line([pt(R+1,a,drumH+4),pt(R-6,a,drumH-14),pt(R-2,a,drumH-28)],"#ff4d3d",3);
        }
      }
    } else {
      // 판테온 외관
      s+=cyl(cx,cy,0,R,drumH,ST);
      // 바깥 계단 고리 4단
      for(let k=0;k<4;k++){
        const t=k*0.09, r=R*(1-k*0.055), z=drumH+k*6.5;
        s+=cyl(cx,cy,z,r,6.5,k%2?ST2:ST);
      }
      // 돔 겉면(앞쪽 반원 띠)
      const maxT=oculus?0.84:1.0;
      for(let r=2;r<rows;r++){
        const t0=r/rows*maxT, t1=(r+1)/rows*maxT, z0=zDom(t0), z1=zDom(t1), ro0=rOut(t0), ro1=rOut(t1);
        for(let i=0;i<segs;i++){
          const a1=-Math.PI*.25+i*Math.PI/segs, a2=-Math.PI*.25+(i+1)*Math.PI/segs;
          s+=pg([pt(ro0,a1,z0),pt(ro0,a2,z0),pt(ro1,a2,z1),pt(ro1,a1,z1)],i<segs/2?PM[2]:PM[1],NOL);
        }
      }
      if(oculus) s+=disc(cx,cy,zDom(maxT),rIn(maxT),"#232938");
      if(portico){
        // 앞쪽 신전 기둥 현관 (y+ 방향)
        const py=cy+R*.72, pw=R*1.05, ph=drumH*.78;
        s+=cube(cx-pw/2,py,0,pw,26,6,ST2);
        for(let i=0;i<4;i++) s+=cyl(cx-pw*.38+i*pw*.25,py+18,6,4.5,ph-12,ST);
        s+=cube(cx-pw/2,py,ph-6,pw,26,8,ST);
        // 삼각 박공 지붕
        s+=pg([[cx-pw/2,py+26,ph+2],[cx+pw/2,py+26,ph+2],[cx,py+26,ph+22]],ST[1])+
           pg([[cx+pw/2,py+26,ph+2],[cx+pw/2,py,ph+2],[cx,py,ph+22],[cx,py+26,ph+22]],ST[2]);
      }
    }
    return s;
  };
  SIZE.oldbuild3Dome=[180,180,180];

  /* ── 부품 3: 돌 맞물림·거푸집·로마 콘크리트·헤링본 벽돌·기중기 ── */
  ART.oldbuild3Masonry=(w,d,h,o)=>{
    const kind=o.kind||"joint";
    let s="";
    if(kind==="joint"){
      const lock=o.lock||0, sl=o.slide||0, bh=h*.42;
      // 아래 돌
      s+=cube(12,14,0,w-24,d-28,bh,ST2);
      if(lock){
        // 턱(돌출부)
        s+=cube(w*.34,d*.3,bh,w*.32,d*.4,12,ST2);
      }
      // 위 돌 (맞물림이면 미끄러짐 제한)
      const dx=lock?Math.min(2,sl):sl;
      s+=cube(12+dx,14,bh+(lock?6:0),w-24,d-28,bh,lock?ST:(sl>10?MAT.bad:ST));
      if(lock) s+=onF(w*.34+dx,bh+6,w*.32,10,d-14,"rgba(238,176,74,.55)");
      return s;
    }
    if(kind==="form"){
      const lv=o.lv??3, water=o.water||0, face=o.face||0, bad=o.st==="bad";
      if(water){
        // 바닷물 탱크 배경
        s+=cube(0,0,0,w,d,h*.72,WT);
      }
      const x0=water?18:8, y0=water?18:10, bw=w-x0*2, bd=d-y0*2, bh=h*.82;
      // 뒤쪽 나무 거푸집 판자
      s+=cube(x0,y0,0,bw,6,bh,WD)+cube(x0,y0,0,6,bd,bh,WD);
      // 콘크리트 층층이
      const lh=(bh-10)/4;
      for(let i=0;i<lv;i++){
        const m=bad?MAT.bad:(i%2?CN:ST2);
        s+=cube(x0+6,y0+6,2+i*lh,bw-12,bd-12,lh-1,m);
        if(face){
          // 앞·오른쪽 벽돌 겉면
          for(let k=0;k<4;k++) s+=onF(x0+6+k*(bw-12)/4,2+i*lh,(bw-12)/4-2,lh-2,y0+bd-6,BR[1],'class="k"');
          for(let k=0;k<3;k++) s+=onR(y0+6+k*(bd-12)/3,2+i*lh,(bd-12)/3-2,lh-2,x0+bw-6,BR[2],'class="k"');
        }
      }
      // 앞쪽 나무 거푸집 기둥(속이 보이게 기둥만)
      if(!face){
        for(const px of [x0,x0+bw*.48,x0+bw-6]) s+=cube(px,y0+bd-6,0,6,6,bh,WD);
        s+=cube(x0,y0+bd-5,bh*.24,bw,5,6,WD)+cube(x0,y0+bd-5,bh*.68,bw,5,6,WD);
      }
      return s;
    }
    if(kind==="mix"){
      const ash=o.ash??30, agg=o.agg??50, crack=o.crack||0;
      const m=ash<10?ST:ash>40?ST2:CN;
      s+=cube(10,12,0,w-20,d-24,h*.82,m);
      // 자갈·돌 알갱이(agg에 비례)
      const nAgg=Math.max(2,Math.round(agg/8));
      for(let i=0;i<nAgg;i++){
        const ax=18+(i*37%(w-44)), az=10+((i*29)%(Math.round(h*.66)));
        s+=onF(ax,az,9,7,d-12,ST2[2],'class="k"');
      }
      // 화산재 미세 입자(ash에 비례)
      const nAsh=Math.round(ash/5);
      for(let i=0;i<nAsh;i++){
        const ax=16+((i*23+7)%(w-36)), az=8+((i*19+5)%(Math.round(h*.7)));
        const [px,py]=P(ax,d-12,az);
        s+=`<circle class="n" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.2" style="fill:#525866"/>`;
      }
      // 흰 석회 알갱이
      for(let i=0;i<5;i++){
        const [px,py]=P(24+i*22,d-12,18+(i%2)*32);
        s+=`<circle class="n" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" style="fill:#fff"/>`;
      }
      // 금과 자가 치유 표현
      if(crack>=1){
        const crPts=[[w*.52,d-12,h*.82],[w*.46,d-12,h*.56],[w*.56,d-12,h*.36],[w*.49,d-12,h*.14]];
        s+=line(crPts,crack===2?"#ffffff":crack===1?"#3b82f6":"#2b2a29",crack===2?5:3.2);
        if(crack===1){
          // 빗물 방울 표시
          const [wx,wy]=P(w*.52,d-12,h*.92);
          s+=`<circle class="n" cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" r="5" style="fill:#4ea8de"/>`;
        }
      }
      return s;
    }
    if(kind==="brick"){
      const her=o.herring||0, tilt=o.tilt||0;
      // 기울어진 돔 벽 조각
      const rows=4, cols=5, bw=(w-24)/cols, bh=(h*.72)/rows;
      for(let r=0;r<rows;r++){
        const shift=tilt*r*7;
        for(let c=0;c<cols;c++){
          const bx=12+c*bw+shift, bz=8+r*bh;
          if(her&&c===2&&r%2===0){
            // 세로로 세운 잠금 벽돌 (2줄 높이!)
            s+=cube(bx+2,20,bz,bw-4,d-40,bh*1.92,GL);
          } else if(!(her&&c===2&&r%2===1)){
            const slip=!her&&tilt>0.45&&r===rows-1?10:0;
            s+=cube(bx+1+slip,20,bz,bw-3,d-40,bh-2,slip?MAT.bad:BR);
          }
        }
      }
      return s;
    }
    // 기중기 (crane)
    const lift=o.lift??0.5, gear=o.gear??1;
    // 나무 틀 + 기둥 + 팔
    s+=cube(10,16,0,w-20,d-32,8,WD);
    s+=cube(22,d/2-6,8,12,12,h*.86,WD)+cube(22,d/2-5,h*.84,w*.66,10,10,WD);
    // 대각 버팀목
    s+=line([[34,d/2,h*.55],[w*.52,d/2,h*.84]],WD[2],5);
    // 기어 원통 (단수에 따라 크기 표현)
    s+=cyl(44,d/2,12,12+gear*3,16,gear===1?GL:IR);
    // 도르래 줄 + 매달린 돌 상자
    const loadZ=14+lift*(h*.52);
    s+=line([[w*.76,d/2,h*.84],[w*.76,d/2,loadZ+22]],"#3d352a",2.4);
    s+=cube(w*.76-15,d/2-14,loadZ,30,28,22,ST);
    return s;
  };
  SIZE.oldbuild3Masonry=[140,110,110];
}

/* ═════════ 레슨 1: 석탑 ═════════ */
const STONEPAGODA=(()=>{
  const TAP=[50,60,70,80,90,100];
  const topW=S=>TAP[S.tap];
  // 3층 무게 비(1층=100 기준)와 무게중심 높이 비율(전체 높이 대비)
  const cgInfo=t=>{
    const r2=(1+t/100)/2, r3=t/100;
    const w0=1.55, w1=1.0, w2=r2*r2, w3=r3*r3, tot=w0+w1+w2+w3;
    const hCg=(w0*.12+w1*.38+w2*.64+w3*.86)/tot;
    return {w3Pct:Math.round(w3*100),hCg,tot};
  };
  // 기울어짐 안전 계산(높이 10m 예시)
  const tiltInfo=S=>{
    const halfB=1.5*S.bw, cgH=3.6, shift=cgH*Math.tan(S.ang*Math.PI/180);
    return {halfB,shift,safe:shift<halfB};
  };
  // 지진 흔들림(층수·세기)
  const swayCm=S=>Math.round(S.fl*S.eq*1.6);
  const DABS=[
    ["석가탑 (단정형)","층마다 같은 모양을 차분히 줄여 쌓았어요. 군더더기가 없어 <b>균형과 안정감</b>이 돋보여요."],
    ["다보탑 (화려형)","계단, 네 기둥, 난간, 팔각 지붕까지 돌을 나무처럼 깎아 맞췄어요. <b>기둥 넷이 위 무게를 나눠요.</b>"],
    ["나란히 비교","같은 불국사 마당에 선 두 탑이에요. 단순한 석가탑과 정교한 다보탑이 한 쌍을 이뤄요."]
  ];
  return {
    id:"stonepagoda",title:"석탑",sub:"무거운 돌을 높이 쌓아도 수백 년 버티는 비결을 알아봐요.",legend:EX,
    key:"석탑 불탑 체감률 석가탑 다보탑 맞물림 무게중심 지진",
    init:()=>({step:0,tap:1,dab:2,lock:1,push:60,bw:1.4,ang:10,fl:3,eq:2}),
    enter:S=>{},
    goals:[["불탑과 층별 체감",0],["석가탑과 다보탑",2],["돌 맞물림과 무게중심",3],["지진과 오랜 수명",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주요 재료","화강암",0],["층수 예시","3층",0]];
      if(s===1){ const c=cgInfo(topW(S)); return [["꼭대기 폭",topW(S)+"%",0],["무게중심 높이",Math.round(c.hCg*100)+"%",1]]; }
      if(s===2) return [["보는 탑",["석가탑","다보탑","둘 다"][S.dab],1]];
      if(s===3) return [["이음 방식",S.lock?"턱 맞물림":"매끈히 얹기",0],["밀린 정도",S.lock?"거의 없음":S.push>40?"미끄러짐!":"조금 밀림",1]];
      if(s===4){ const t=tiltInfo(S); return [["중심 이동",t.shift.toFixed(2)+"m",0],["상태",t.safe?"안정":"넘어짐!",1]]; }
      if(s===5) return [["층수",S.fl+"층",0],["꼭대기 흔들림",`약 ${swayCm(S)}cm`,1]];
      return [["버틴 세월","수백~천 년",1]];
    },
    steps:[
      {n:"불탑의 시작",k:"개념",h:"돌로 높이 쌓은 기념비예요",
       b:`<p>인도에서 부처의 사리를 모시던 둥근 흙무덤이 동아시아로 오며 여러 층 탑이 됐어요. 우리나라는 단단한 화강암이 많아 <b>석탑</b>이 널리 지어졌어요.</p><p>이집트 피라미드가 돌을 넓게 쌓은 이야기는 <b>옛날 기술</b> 앱에서 볼 수 있어요.</p>`,
       r:`처음에는 목탑 모양을 돌로 본떴지만, 점차 돌의 무게에 맞게 층을 줄이고 단단하게 다듬었어요.`,
       scene:()=>{
         const a=part("oldbuild3Dome","stupa",-180,0,{kind:"pantheon",cut:0,oculus:0,w:130,d:130,h:100});
         const b=part("oldbuild3Pagoda","pg",160,0,{kind:"stone",tiers:3,taper:.58});
         return {B:[a,b],L:[under(a,"초기 둥근 탑"),under(b,"한국의 석탑",{tone:"sun"})],W:[{...link(a,b),arrow:1,flow:go2(1.8,"sun",2)}]};
       }},
      {n:"층마다 줄이기",k:"직접 해보기",h:"위로 갈수록 폭을 줄여요",legend:SIM,
       b:`<p>층마다 크기를 똑같이 쌓으면 위가 무거워져 불안해요. 위로 갈수록 폭을 줄이는 것을 <b>체감</b>이라고 해요.</p>`,
       c:S=>{
         const t=topW(S), c=cgInfo(t);
         return ctl(range("3층 폭 (1층 대비)","tap",S.tap,0,5,1,t+"%","좁게(50%)","똑같이(100%)"))+
           `<p>3층 무게가 1층의 <b>${c.w3Pct}%</b>로 줄고, 무게중심이 전체 높이의 <b>${Math.round(c.hCg*100)}%</b>에 놓여요. ${t<=65?"아래가 묵직해 안정감이 커요.":"위가 무거워 흔들리기 쉬워요."}</p>`;
       },
       r:`위로 갈수록 폭이 줄어들면 아래층 돌이 떠받치는 무게도 크게 줄어 오래 버텨요.`,
       scene:S=>{
         const t=topW(S), c=cgInfo(t);
         const pg=part("oldbuild3Pagoda","pg",-90,0,{kind:"stone",tiers:3,taper:t/100,cg:c.hCg});
         const bar=part("bar","cg",180,0,{w:74,d:66,h:Math.max(12,c.hCg*200),m:t>75?"bad":"acc",grow:1});
         const topLen=22+t*0.35;
         return {B:[pg,bar],
           L:[under(pg,`3층 폭 ${t}%`),above(bar,`무게중심 ${Math.round(c.hCg*100)}%`,{tone:t>75?"bad":"sun"})],
           W:[{p:[[-90,0,195],[-90,0,195-topLen]],tone:t>75?"bad thick":"sun thick",arrow:1,over:1},
              {p:[[-90,0,75],[-90,0,15]],tone:"acc thick",arrow:1,over:1}],
           V:[[180,0,200]]};
       }},
      {n:"석가탑·다보탑",k:"직접 해보기",h:"같은 절에 선 두 가지 석탑",
       b:`<p>경주 불국사 마당에는 생김새가 아주 다른 두 탑이 마주 보고 서 있어요. 하나씩 골라 살펴보세요.</p>`,
       c:S=>ctl(picks("살펴볼 석탑","dab",["석가탑","다보탑","둘 다"],S.dab))+`<p>${DABS[S.dab][1]}</p>`,
       r:`석가탑은 약 10.4m, 다보탑은 약 10.3m로 높이가 비슷해요. 서로 다른 모양이 한 마당에서 조화를 이뤄요.`,
       scene:S=>{
         const a=part("oldbuild3Pagoda","sg",-160,0,{kind:"stone",tiers:3,taper:.58,st:S.dab===0?"sun":"ok"});
         const b=part("oldbuild3Pagoda","db",160,0,{kind:"dabo",st:S.dab===1?"sun":"ok"});
         const W=[];
         if(S.dab!==1) W.push({p:[[-160,0,185],[-160,0,30]],tone:"acc thick",arrow:1,over:1});
         if(S.dab!==0) W.push({p:[[130,0,145],[130,0,35]],tone:"sun thick",arrow:1,over:1},{p:[[190,0,145],[190,0,35]],tone:"sun thick",arrow:1,over:1});
         return {B:[a,b],L:[under(a,"석가탑",{tone:S.dab===0?"sun":"mute"}),under(b,"다보탑",{tone:S.dab===1?"sun":"mute"})],W};
       }},
      {n:"돌 맞물림",k:"직접 해보기",h:"접착제 없이 턱으로 잠가요",
       b:`<p>옛 석탑은 돌끼리 <b>턱과 홈</b>을 파서 끼워 옆으로 밀리지 않게 잠갔어요.</p>`,
       c:S=>ctl(picks("결합 방식","lock",["매끈히 얹기","턱 맞물림"],S.lock)+GAP+range("옆으로 미는 힘","push",S.push,0,100,10,S.push+"%","약함","강함"))+
         `<p>${S.lock?"턱이 위 돌을 꽉 붙잡아 밀리지 않아요.":"턱이 없어 힘이 커지면 <b>위 돌이 밀려나요.</b>"}</p>`,
       r:`해체해 보면 겉엔 안 보이는 돌 속에 정교한 홈과 턱이 파여 있어요.`,
       scene:S=>{
         const sl=S.lock?0:Math.round(S.push*0.26);
         const m=part("oldbuild3Masonry","jt",40,0,{kind:"joint",lock:S.lock,slide:sl,w:160,d:120,h:120});
         const len=25+S.push*1.1;
         return {B:[m],
           L:[above(m,S.lock?"턱이 잠가 줘요":sl>10?"옆으로 밀려요!":"아직 버텨요",{tone:S.lock?"ok":sl>10?"bad":"sun"}),under(m,"위·아래 돌 단면")],
           W:[{p:[[-60-len,0,76],[-52,0,76]],tone:"bad thick",arrow:1,over:1}],
           V:[[-200,0,80],[160,0,120]]};
       }},
      {n:"무게 중심",k:"직접 해보기",h:"아래가 무거워야 안 넘어져요",legend:SIM,
       b:`<p><b>무게중심</b>에서 수직으로 내린 선이 바닥 안에 있어야 탑이 서 있어요.</p>`,
       c:S=>{
         const t=tiltInfo(S);
         return ctl(range("기단 너비","bw",S.bw,1.0,2.0,0.2,`${(S.bw*3).toFixed(1)}m`,"좁게","넓게")+range("기울기","ang",S.ang,0,28,2,S.ang+"°","똑바로","기울임"))+
           `<p>중심 이동 <b>${t.shift.toFixed(2)}m</b>(바닥 반폭 ${t.halfB.toFixed(2)}m). ${t.safe?"바닥 안이라 버텨요.":"밖으로 벗어나 <b>넘어져요!</b>"}</p>`;
       },
       r:`넓은 기단은 석탑이 기울어도 넘어지지 않게 받치는 안전판이에요.`,
       scene:S=>{
         const t=tiltInfo(S), px=t.shift*42;
         const pad=part("pad","base",0,0,{w:Math.round(S.bw*120),d:Math.round(S.bw*120),h:12,m:t.safe?"steel":"bad"});
         const pg=part("oldbuild3Pagoda","pg",0,0,{z:12,kind:"stone",tiers:3,taper:.58,baseScale:S.bw*0.58,sway:S.ang*0.9,cg:.38});
         return {B:[pad,pg],
           L:[above(pg,t.safe?"바닥 안 · 안전":"바닥 밖 · 넘어짐!",{tone:t.safe?"ok":"bad"}),under(pad,`기단 폭 ${(S.bw*3).toFixed(1)}m`)],
           W:[{p:[[px,0,96],[px,0,12]],tone:t.safe?"acc thick":"bad thick",arrow:1,over:1}],
           V:[[-150,0,0],[150,0,220]]};
       }},
      {n:"지진과 높이",k:"직접 해보기",h:"층이 높을수록 흔들림이 커요",legend:SIM,
       b:`<p>땅이 흔들리면 탑 꼭대기는 더 크게 출렁여요. 층수와 세기를 바꿔 보세요.</p>`,
       c:S=>ctl(pickN("석탑 층수","fl",[3,5,7],S.fl,"층")+GAP+range("땅 흔들림","eq",S.eq,1,5,1,S.eq+"단계","약함","강함"))+
         `<p>꼭대기가 약 <b>${swayCm(S)}cm</b> 흔들려요. ${swayCm(S)>35?"높을수록 출렁임이 커져 부재가 어긋나기 쉬워요.":"낮고 넓은 3층 탑은 흔들림이 적어 잘 버텨요."}</p>`,
       r:`2016년 경주 지진에도 오랜 석탑 다수가 버텼고, 가느다란 꼭대기만 따로 보강해요.`,
       scene:S=>{
         const sw=swayCm(S)*0.45, h=145+S.fl*16;
         const pg=part("oldbuild3Pagoda","pg",0,0,{kind:"stone",tiers:S.fl,taper:.56,h,sway:sw});
         const topLen=26+swayCm(S)*1.7;
         return {B:[pg],
           L:[above(pg,`꼭대기 흔들림 약 ${swayCm(S)}cm`,{tone:swayCm(S)>35?"bad":"sun"}),under(pg,`${S.fl}층 석탑`)],
           W:[{p:[[-90,0,18],[-90+25+S.eq*10,0,18]],tone:"acc thick",arrow:1,over:1},
              {p:[[20,0,h-18],[20+topLen,0,h-18]],tone:swayCm(S)>35?"bad thick":"sun thick",arrow:1,over:1}],
           V:[[-130,0,0],[170,0,270]]};
       }},
      {n:"천 년의 비결",k:"개념",h:"돌탑이 수백 년 서 있는 까닭",
       b:`<p>단단한 화강암, 위로 줄어드는 폭, 넓은 기단, 턱 맞물림이 함께 모여 <b>무게를 곧장 땅으로</b> 흘려보내요.</p><p>게다가 돌은 불에 타지 않고 썩지 않아 천 년 넘게 제자리를 지켜요.</p>`,
       r:`처마 아랫면에는 빗물이 벽을 타고 스며들지 않게 얇은 물끊기 홈도 파 두었어요.`,
       scene:()=>{
         const pg=part("oldbuild3Pagoda","pg",0,0,{kind:"stone",tiers:3,taper:.58,cg:.36});
         const jt=part("oldbuild3Masonry","jt",-230,20,{kind:"joint",lock:1,w:110,d:90,h:84});
         const ck=part("clock","ck",230,0,{t:.85,w:78,d:78,h:92});
         return {B:[jt,pg,ck],
           L:[under(jt,"턱 맞물림"),above(pg,"힘이 곧장 땅으로",{tone:"ok"}),under(ck,"천 년 보존")],
           W:[{p:[[0,0,185],[0,0,16]],tone:"acc thick",arrow:1,over:1},link(jt,pg),link(pg,ck)]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 목탑 ═════════ */
const WOODPAGODA=(()=>{
  const COMP=[
    ["재료 무게","나무는 돌보다 훨씬 가벼워 층을 높이 쌓아도 아래 기둥의 부담이 적어요."],
    ["높이 올리기","가벼운 나무를 짜 맞추면 수십 미터 높이까지도 세울 수 있어요."],
    ["지진과 흔들림","석탑은 무게와 턱으로 버티고, 목탑은 나무 이음새와 심주가 흔들림을 줄여요."],
    ["불과 수명","석탑은 불에 강해 오래 남고, 목탑은 불에 약해 각별한 대비가 필요해요."]
  ];
  const peakSway=S=>Math.round(S.shk*(S.coreOn?4.8:9.2));
  const eaveCalc=S=>{
    const rain=Math.min(98,Math.round(45+(S.eave-70)*0.75));
    const load=Math.round((S.eave/100)*(S.eave/100)*100);
    return {rain,load};
  };
  return {
    id:"woodpagoda",title:"목탑",sub:"나무로 수십 미터 높이까지 올려 세운 옛 목탑의 비밀을 살펴봐요.",legend:EX,
    key:"목탑 심주 황룡사 9층 처마 지진 흔들림 화재 법주사 팔상전",
    init:()=>({step:0,view:1,coreOn:1,shk:3,ph:0,eave:110,cmp:0,safe:1,item:0}),
    enter:S=>{ S.ph=0; },
    acts:{quake:S=>{ S.ph=(S.ph+1)%12; }},
    goals:[["나무로 높이 올리기",0],["가운데 기둥 심주",1],["흔들림 줄이기와 처마",2],["황룡사 목탑과 석탑 비교",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["나무 무게","돌의 약 1/4",1],["특징","가볍고 탄력 있음",0]];
      if(s===1) return [["관찰 방식",S.view?"속 열어 보기":"겉모습",0],["핵심 부재","심주",1]];
      if(s===2) return [["구조",S.coreOn?"심주+유연 짜임":"통째로 단단히",0],["꼭대기 흔들림",`약 ${peakSway(S)}cm`,1]];
      if(s===3){ const e=eaveCalc(S); return [["비 막는 정도",e.rain+"%",1],["처마 끝 부담",e.load+"%",0]]; }
      if(s===4) return [["선택한 탑",["황룡사 9층(추정)","법주사 팔상전","불국사 석가탑"][S.cmp],1]];
      if(s===5) return [["화재 대비",["없음","돌 기단+빈터","피뢰침+소화설비"][S.safe],1]];
      return [["비교 항목",COMP[S.item][0],1]];
    },
    steps:[
      {n:"나무로 높게",k:"개념",h:"나무는 가볍고 길게 세우기 좋아요",
       b:`<p>돌은 무거워 높이 쌓을수록 아래가 크게 눌려요. 반면 나무는 돌보다 훨씬 가볍고 휘어져도 쉽게 부러지지 않아 높은 <b>목탑</b>을 짓기 좋았어요.</p>`,
       r:`우리나라에는 충북 보은 법주사 팔상전이 옛 5층 목탑으로 남아 있고, 일본에도 호류지 오층탑이 서 있어요.`,
       scene:()=>{
         const st=part("oldbuild3Pagoda","st",-160,0,{kind:"stone",tiers:3,h:150});
         const wd=part("oldbuild3Pagoda","wd",150,0,{kind:"wood",tiers:5,h:210});
         return {B:[st,wd],
           L:[under(st,"석탑 · 무겁지만 단단"),under(wd,"목탑 · 가볍고 높게",{tone:"sun"})],
           W:[{p:[[-160,0,125],[-160,0,22]],tone:"bad thick",arrow:1,over:1},
              {p:[[150,0,180],[150,0,120]],tone:"acc thick",arrow:1,over:1}]};
       }},
      {n:"가운데 기둥",k:"직접 해보기",h:"속을 꿰뚫는 중심, 심주예요",
       b:`<p>목탑 한가운데에는 바닥부터 꼭대기까지 이어지는 굵은 기둥인 <b>심주</b>가 서 있어요.</p>`,
       c:S=>ctl(picks("보기 방식","view",["겉모습","속 보기(심주)"],S.view))+
         `<p>${S.view?"노란 기둥이 <b>심주</b>예요. 바닥 받침돌(심초석) 위에서 탑의 중심축이 돼요.":"겉에는 지붕만 보이지만 속에는 탑을 꿰뚫는 중심 기둥이 숨어 있어요."}</p>`,
       r:`목탑이 불타 사라진 절터에서도 심주를 받치던 거대한 심초석은 땅에 남는 경우가 많아요.`,
       scene:S=>{
         const wd=part("oldbuild3Pagoda","wd",0,0,{kind:"wood",tiers:5,h:215,core:S.view});
         return {B:[wd],
           L:[above(wd,S.view?"가운데 심주와 심초석":"5층 목탑 겉모습",{tone:S.view?"sun":"mute"}),under(wd,"돌 기단 위 목탑")],
           W:S.view?[{p:[[0,0,195],[0,0,30]],tone:"sun thick",arrow:1,over:1}]:[]};
       }},
      {n:"흔들림 줄이기",k:"직접 해보기",h:"심주와 층이 엇갈려 흔들려요",legend:SIM,
       b:`<p>각 층과 <b>심주</b>가 다른 박자로 흔들려 충격을 줄여요. 도쿄 스카이트리도 이 원리를 썼어요.</p>`,
       c:S=>ctl(picks("구조","coreOn",["심주 없음","심주+짜임"],S.coreOn)+GAP+range("지진 세기","shk",S.shk,1,5,1,S.shk+"단계","약함","강함")+playBtn("quake","흔들어 보기",180))+
         `<p>최대 흔들림 약 <b>${peakSway(S)}cm</b>. ${S.coreOn?"엇갈려 흔들리며 절반 가까이 줄었어요.":"통째로 흔들려 위가 크게 출렁여요."}</p>`,
       scene:S=>{
         const amp=peakSway(S)*0.55, wave=Math.cos(S.ph/12*Math.PI*2);
         const sw=amp*wave;
         const wd=part("oldbuild3Pagoda","wd",-40,0,{kind:"wood",tiers:5,h:210,core:S.coreOn,sway:sw});
         const bar=part("bar","sb",195,0,{w:72,d:64,h:Math.max(10,peakSway(S)*3.6),m:S.coreOn?"acc":"bad",grow:1});
         const alen=24+peakSway(S)*2.2;
         return {B:[wd,bar],
           L:[above(wd,S.coreOn?"심주가 흔들림 상쇄":"위쪽이 크게 출렁!",{tone:S.coreOn?"ok":"bad"}),under(bar,`최대 ${peakSway(S)}cm`,{tone:S.coreOn?"":"bad"})],
           W:[{p:[[-40,0,185],[-40+alen,0,185]],tone:S.coreOn?"acc thick":"bad thick",arrow:1,over:1},
              ...(S.coreOn?[{p:[[-20,0,130],[-20-alen*.45,0,130]],tone:"sun thick",arrow:1,over:1}]:[])],
           V:[[195,0,210],[-120,0,220]]};
       }},
      {n:"층마다 처마",k:"직접 해보기",h:"깊은 처마가 나무 벽을 지켜요",legend:SIM,
       b:`<p>나무는 비에 젖으면 썩기 쉬워 층마다 <b>처마</b>를 길게 내밀어 벽을 가려요.</p>`,
       c:S=>{
         const e=eaveCalc(S);
         return ctl(range("처마 내밀기","eave",S.eave,70,140,10,S.eave+"%","짧게","길게"))+
           `<p>빗물 차단 <b>${e.rain}%</b>, 처마 끝 부담 <b>${e.load}%</b>. ${S.eave>=120?"1장의 공포로 끝을 받쳐야 해요.":S.eave<=80?"짧아서 벽에 비가 들이쳐요.":"비 막기와 무게의 균형이 좋아요."}</p>`;
       },
       r:`처마가 길어질수록 끝이 무거워 층마다 공포로 무게를 기둥에 나눠요.`,
       scene:S=>{
         const e=eaveCalc(S), wd=part("oldbuild3Pagoda","wd",0,0,{kind:"wood",tiers:3,h:195,eave:S.eave/100});
         const tipLen=18+e.load*0.36;
         return {B:[wd],
           L:[above(wd,`빗물 차단 ${e.rain}%`,{tone:e.rain>75?"ok":"bad"}),under(wd,`처마 끝 부담 ${e.load}%`,{tone:e.load>140?"bad":"sun"})],
           W:[{p:[[-120,0,190],[-88,0,120]],tone:"acc",arrow:1,over:1},
              {p:[[55*S.eave/100,0,126],[55*S.eave/100,0,126-tipLen]],tone:e.load>140?"bad thick":"sun thick",arrow:1,over:1}],
           V:[[-130,0,200],[130,0,200]]};
       }},
      {n:"황룡사 9층",k:"직접 해보기",h:"신라의 거대한 9층 목탑 이야기",
       b:`<p>신라의 <b>황룡사 9층 목탑</b>은 기록과 터를 바탕으로 높이가 <b>대략 80m 안팎이라는 설이 있어요.</b></p>`,
       c:S=>ctl(picks("높이 비교","cmp",["황룡사 9층","팔상전","석가탑"],S.cmp))+
         `<p>${["아홉 층에 주변 아홉 나라의 침입을 막으려는 뜻을 담았고, 높이는 80m 안팎이라는 설이 있어요.","지금 남아 있는 유일한 조선 시대 5층 목탑이에요. 높이는 약 23m예요.","불국사 석가탑은 약 10.4m로, 황룡사 목탑 추정 높이와 큰 차이가 나요."][S.cmp]}</p>`,
       r:`645년경 완공된 뒤 여러 번 고쳐 짓다 1238년 몽골 침입 때 불타 터만 남았어요.`,
       scene:S=>{
         const a=part("oldbuild3Pagoda","s1",-220,0,{kind:"stone",tiers:3,w:80,d:80,h:76,st:S.cmp===2?"sun":"ok"});
         const b=part("oldbuild3Pagoda","w5",-40,0,{kind:"wood",tiers:5,w:100,d:100,h:122});
         const c=part("oldbuild3Pagoda","w9",180,0,{kind:"wood",tiers:7,w:135,d:135,h:235,taper:.5});
         return {B:[a,b,c],
           L:[above(a,"석가탑 약 10m",{tone:S.cmp===2?"sun":"mute"}),
              under(b,"팔상전 약 23m",{tone:S.cmp===1?"sun":"mute"}),
              above(c,"황룡사 약 80m 설",{tone:S.cmp===0?"sun":"mute"})],
           V:[[180,0,250]]};
       }},
      {n:"불에 약한 점",k:"직접 해보기",h:"나무 탑의 가장 큰 적은 불이에요",
       b:`<p>높고 뾰족한 목탑은 벼락과 불에 약해요. 옛사람과 오늘날 사람들은 어떻게 막을까요?</p>`,
       c:S=>ctl(picks("화재 대비","safe",["없음","돌 기단·빈터","피뢰침·소화"],S.safe))+
         `<p>${["주변 불씨나 벼락을 맞으면 높이 솟은 나무 탑 전체로 불이 번져요.","넓은 돌 기단 위에 세우고 둘레를 비워 불길이 옮겨붙지 않게 막았어요.","오늘날에는 피뢰침으로 벼락 전기를 땅으로 빼고 자동 소화 설비로 지켜요."][S.safe]}</p>`,
       r:`옛 목탑 대부분이 벼락이나 전란의 불로 사라져 지금은 터만 남은 곳이 많아요.`,
       scene:S=>{
         const wd=part("oldbuild3Pagoda","wd",0,0,{kind:"wood",tiers:5,h:205,fire:S.safe===0?1:S.safe===1?2:0});
         const W=S.safe===2?[{p:[[0,0,215],[125,0,215],[125,0,4]],tone:"acc thick",arrow:1,over:1}]:
           S.safe===0?[{p:[[-60,0,235],[0,0,205]],tone:"bad thick",arrow:1,over:1}]:[];
         return {B:[wd],
           L:[above(wd,["벼락·화재 위험!","돌 기단과 빈터 확보","피뢰침으로 땅에 방전"][S.safe],{tone:["bad","sun","ok"][S.safe]}),under(wd,"목탑 화재 대비")],
           W,V:[[140,0,230]]};
       }},
      {n:"석탑과 목탑",k:"직접 해보기",h:"돌과 나무, 무엇이 다를까요?",
       b:`<p>돌과 나무는 무게와 힘의 흐름, 약점이 서로 달라요.</p>`,
       c:S=>ctl(picks("비교 항목","item",["무게","높이","지진","불·수명"],S.item))+
         table(["항목","석탑","목탑"],[["무게","무거움","가벼움"],["높이","10~20m대","수십 m 가능"],["약점","당기는 힘","불과 습기"]])+
         `<p>${COMP[S.item][1]}</p>`,
       scene:S=>{
         const st=part("oldbuild3Pagoda","st",-155,0,{kind:"stone",tiers:3,h:145});
         const wd=part("oldbuild3Pagoda","wd",155,0,{kind:"wood",tiers:5,h:210,core:S.item===2?1:0,fire:S.item===3?1:0});
         const W=S.item===0?[{p:[[-155,0,120],[-155,0,20]],tone:"bad thick",arrow:1,over:1},{p:[[155,0,180],[155,0,130]],tone:"acc thick",arrow:1,over:1}]:
           S.item===1?[{p:[[-155,0,20],[-155,0,145]],tone:"sun",arrow:1,over:1},{p:[[155,0,20],[155,0,210]],tone:"acc thick",arrow:1,over:1}]:[];
         return {B:[st,wd],L:[under(st,"석탑"),under(wd,"목탑",{tone:"sun"})],W};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 판테온 돔 ═════════ */
const PANTHEON=(()=>{
  const ORD=["원통 벽 쌓기","나무 틀 세우기","층층이 붓기","굳힌 뒤 틀 떼기"];
  const domeWt=S=>Math.round(((1+S.topT/100)/2)*(S.mat?0.72:1)*100);
  const wallM=S=>(S.diam/7).toFixed(1);
  const PARTS=[
    ["기둥 현관","둥근 신전 앞에 직선 기둥 현관을 붙여 입구 방향을 뚜렷하게 했어요."],
    ["바깥 고리","돔 아래 7단 고리가 위에서 눌러 주어, 벌어지는 힘을 아래로 꺾어요."],
    ["격자 무늬","천장 안쪽 사각 홈(<b>코퍼</b>)을 파내어 돔 무게를 크게 덜었어요."]
  ];
  return {
    id:"pantheon",title:"판테온 돔",sub:"기둥 하나 없이 지름 43m가 넘는 둥근 천장이 버티는 비결을 봐요.",legend:EX,
    key:"판테온 돔 오쿨루스 압축력 횡력 벽두께 거푸집 부석 코퍼",
    init:()=>({step:0,load:100,topT:30,mat:1,sunA:45,diam:43,ord:0,err:0,pv:1}),
    enter:S=>{ S.err=0; },
    acts:{
      pickO:(S,i)=>{ const k=+i; if(k===S.ord){ S.ord++; S.err=0; } else S.err=1; },
      rstO:S=>{ S.ord=0; S.err=0; }
    },
    goals:[["완벽한 구와 힘의 흐름",0],["위로 갈수록 가볍고 얇게",2],["오쿨루스 빛과 벽 두께",3],["거푸집과 바깥 고리",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["안쪽 지름","약 43.3m",0],["안쪽 높이","약 43.3m",1]];
      if(s===1) return [["돔 무게 비율",S.load+"%",0],["옆으로 미는 힘",S.load>120?"매우 큼":S.load>80?"보통":"작음",1]];
      if(s===2) return [["상대 돔 무게",domeWt(S)+"%",1],["재료 방식",S.mat?"위로 가볍게":"모두 무겁게",0]];
      if(s===3) return [["해 높이",S.sunA+"°",0],["빛이 닿는 곳",S.sunA>=55?"바닥 가까이":"안쪽 둥근 벽",1]];
      if(s===4) return [["돔 지름",S.diam+"m",0],["필요한 벽 두께",`약 ${wallM(S)}m`,1]];
      if(s===5) return [["완성한 순서",`${S.ord} / 4`,1]];
      return [["살펴보는 곳",PARTS[S.pv][0],1]];
    },
    steps:[
      {n:"공이 들어가는 방",k:"개념",h:"지름과 높이가 똑같은 둥근 공간",
       b:`<p>로마의 <b>판테온</b>은 약 2세기 초에 지어졌어요. 안쪽 지름과 바닥에서 꼭대기 높이가 모두 약 43.3m라 거대한 공 하나가 꼭 들어가요.</p><p>아치와 돔의 기본 원리는 <b>옛날 기술</b> 앱에서 먼저 볼 수 있어요.</p>`,
       r:`철근 없이 콘크리트만으로 만든 돔 가운데 지금도 세계에서 가장 큰 규모로 꼽혀요.`,
       scene:()=>{
         const d=part("oldbuild3Dome","pan",0,0,{kind:"pantheon",cut:1,sphere:1,oculus:1,taper:1,w:200,d:200,h:200});
         return {B:[d],
           L:[above(d,"지름 43.3m = 높이 43.3m",{tone:"sun"}),under(d,"판테온 단면")],
           W:[{p:[[-70,70,92],[70,-70,92]],tone:"acc",arrow:1,over:1},{p:[[0,0,8],[0,0,178]],tone:"acc",arrow:1,over:1}]};
       }},
      {n:"힘의 흐름",k:"직접 해보기",h:"위는 눌리고 아래는 벌어져요",legend:SIM,
       b:`<p>돔 위쪽은 서로 기대며 눌려요. 그 무게가 내려오면 아래 벽을 <b>밖으로 밀어요.</b></p>`,
       c:S=>ctl(range("돔 무게 비율","load",S.load,50,150,10,S.load+"%","가볍게","무겁게"))+
         `<p>무거울수록 빨간 화살표가 길어져요. ${S.load>120?"벽이 못 버티면 아래부터 갈라져요.":"그래서 돔 위쪽 무게를 줄여야 해요."}</p>`,
       r:`옆으로 미는 힘을 횡력이라 해요. 두꺼운 원통 벽이 이 힘을 땅으로 돌려보내요.`,
       scene:S=>{
         const d=part("oldbuild3Dome","pan",0,0,{kind:"pantheon",cut:1,oculus:1,taper:1,crack:S.load>120?1:0,w:190,d:190,h:190});
         const outL=24+S.load*0.42;
         return {B:[d],
           L:[above(d,"위쪽은 서로 눌림",{tone:"sun"}),under(d,`옆으로 미는 힘 ${S.load}%`,{tone:S.load>120?"bad":"mute"})],
           W:[{p:[[-16,16,168],[-54,54,126]],tone:"sun thick",arrow:1,over:1},
              {p:[[16,-16,168],[54,-54,126]],tone:"sun thick",arrow:1,over:1},
              {p:[[-68,68,86],[-68-outL*.7,68+outL*.7,86]],tone:"bad thick",arrow:1,over:1},
              {p:[[68,-68,86],[68+outL*.7,-68-outL*.7,86]],tone:"bad thick",arrow:1,over:1}],
           V:[[-170,150,90],[170,-150,90]]};
       }},
      {n:"위로 가볍게",k:"직접 해보기",h:"위로 갈수록 얇고 가볍게 쌓아요",legend:SIM,
       b:`<p>판테온 돔은 위로 갈수록 <b>얇게</b> 깎고, 돌도 더 <b>가벼운 재료</b>로 바꿨어요.</p>`,
       c:S=>{
         const wt=domeWt(S);
         return ctl(range("꼭대기 두께 비율","topT",S.topT,25,100,5,S.topT+"%","얇게(25%)","똑같이(100%)")+picks("재료","mat",["무거운 돌만","위로 가볍게"],S.mat))+
           `<p>돔 무게가 <b>${wt}%</b>예요. ${wt<=55?"절반 가까이 줄어 옆으로 미는 힘도 작아졌어요!":"꼭대기를 더 얇고 가볍게 줄여 보세요."}</p>`;
       },
       r:`아래엔 현무암·벽돌, 중간엔 응회암, 꼭대기엔 구멍 많은 부석을 썼어요.`,
       scene:S=>{
         const wt=domeWt(S);
         const d=part("oldbuild3Dome","pan",-75,0,{kind:"pantheon",cut:1,oculus:1,taper:S.mat?1:0,thk:0.65+S.topT/160,w:176,d:176,h:180});
         const b=part("bar","wt",185,0,{w:74,d:66,h:Math.max(12,wt*1.85),m:wt<=55?"acc":wt>80?"bad":"sun",grow:1});
         const outL=16+wt*0.48;
         return {B:[d,b],
           L:[under(d,S.mat?"아래 무겁고 위 가벼움":"모두 같은 재료"),above(b,`돔 무게 ${wt}%`,{tone:wt<=55?"ok":wt>80?"bad":"sun"})],
           W:[{p:[[-140,65,84],[-140-outL*.6,65+outL*.6,84]],tone:wt>80?"bad thick":"sun thick",arrow:1,over:1}],
           V:[[185,0,200]]};
       }},
      {n:"천장의 구멍",k:"직접 해보기",h:"오쿨루스로 빛이 시계처럼 돌아요",legend:SIM,
       b:`<p>꼭대기에 지름 약 9m의 열린 구멍인 <b>오쿨루스</b>를 뚫어 무게를 덜고 빛을 들여요.</p>`,
       c:S=>ctl(range("해의 높이","sunA",S.sunA,20,70,5,S.sunA+"°","겨울(낮음)","여름(높음)"))+
         `<p>빛 기둥이 <b>${S.sunA>=55?"바닥 가까이":"둥근 벽 위"}</b>에 닿아요. 해가 돌며 커다란 해시계처럼 빛 자리가 옮겨 가요.</p>`,
       r:`비가 안으로 들어오지만, 살짝 볼록한 바닥과 작은 배수 구멍으로 물을 빼요.`,
       scene:S=>{
         const d=part("oldbuild3Dome","pan",0,0,{kind:"pantheon",cut:1,oculus:1,taper:1,sun:S.sunA,w:200,d:200,h:200});
         return {B:[d],L:[above(d,"열린 구멍 · 오쿨루스",{tone:"sun"}),under(d,`해 높이 ${S.sunA}°`)]};
       }},
      {n:"벽 두께 계산",k:"직접 해보기",h:"넓은 돔을 받치려면 벽도 두꺼워요",
       b:`<p>판테온은 지름 약 43m 돔을 두께 약 6m 벽이 받쳐요. <b>지름의 7분의 1</b> 비율로 계산해 봐요.</p>`,
       c:S=>ctl(range("돔 지름","diam",S.diam,20,50,5,S.diam+"m","20m","50m"))+
         `<p>벽 두께 약 <b>${wallM(S)}m</b>예요. 사람 키(1.7m)의 약 <b>${(S.diam/7/1.7).toFixed(1)}배</b>나 돼요.</p>`,
       r:`벽 속엔 군데군데 아치 모양 빈 방을 파서 재료를 아끼면서도 힘을 지켰어요.`,
       scene:S=>{
         const th=S.diam/7;
         const d=part("oldbuild3Dome","pan",-70,0,{kind:"pantheon",cut:1,oculus:1,taper:1,thk:0.6+th/8,w:176,d:176,h:180});
         const wall=part("bar","wl",165,-25,{w:Math.round(th*12),d:54,h:96,m:"acc"});
         const p=part("person","man",165,70,{h:44,m:"sun"});
         return {B:[d,wall,p],
           L:[under(d,`지름 ${S.diam}m`),above(wall,`벽 약 ${wallM(S)}m`,{tone:"sun"}),under(p,"사람 1.7m")],
           V:[[220,80,140]]};
       }},
      {n:"쌓은 순서",k:"직접 해보기",h:"거푸집을 세우고 층층이 부었어요",
       b:`<p>나무 틀(<b>거푸집</b>) 위에 콘크리트를 부어 굳혔어요. 알맞은 순서대로 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음 할 일 (${S.ord}/4)</div><div class="picks">${ORD.map((t,i)=>`<button type="button" data-run="pickO" data-text="${i}" ${i<S.ord?'aria-pressed="true" disabled':""}>${i<S.ord?`${i+1}. `:""}${t}</button>`).join("")}${S.ord?`<button type="button" data-act="rstO">↻ 다시</button>`:""}</div>`)+
         `<p>${S.ord===4?"<b>완성!</b> 벽 → 틀 → 붓기 → 틀 떼기 순서로 돔을 만들었어요.":S.err?"순서가 달라요. 아래 벽과 틀부터 준비해야 해요.":"지금 단계에 맞는 일을 눌러 보세요."}</p>`,
       r:`굳은 뒤 틀을 떼면 안쪽 천장에 사각 격자 무늬가 그대로 남았어요.`,
       scene:S=>{
         const fm=part("oldbuild3Masonry","fm",-155,0,{kind:"form",lv:S.ord,w:135,d:110,h:110});
         const d=part("oldbuild3Dome","pan",125,0,{kind:"pantheon",cut:1,oculus:S.ord>=3?1:0,taper:1,w:165,d:165,h:165});
         return {B:[fm,d],
           L:[under(fm,`거푸집 공정 ${S.ord}/4`),above(d,S.ord===4?"판테온 돔 완성!":"단계별 완성 모습",{tone:S.ord===4?"ok":"sun"})],
           W:[{...link(fm,d),arrow:1,flow:S.ord?go2(1.6,"sun",2):null}]};
       }},
      {n:"숨은 장치들",k:"직접 해보기",h:"겉과 안에 숨은 힘의 장치들",
       b:`<p>판테온의 겉과 안 무늬는 모두 힘을 다루는 장치예요. 부위별로 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("살펴볼 부분","pv",PARTS.map(x=>x[0]),S.pv))+`<p>${PARTS[S.pv][1]}</p>`,
       r:`판테온이 2천 년 가까이 버틴 또 다른 비결인 로마 콘크리트를 다음 레슨에서 봐요.`,
       scene:S=>{
         const d=part("oldbuild3Dome","pan",0,0,{kind:"pantheon",cut:S.pv===2?1:0,portico:S.pv===0?1:0,oculus:1,taper:1,w:200,d:200,h:200});
         const W=S.pv===1?[{p:[[-68,68,125],[-68,68,78]],tone:"sun thick",arrow:1,over:1},{p:[[68,-68,125],[68,-68,78]],tone:"sun thick",arrow:1,over:1}]:[];
         return {B:[d],L:[above(d,PARTS[S.pv][0],{tone:"sun"}),under(d,S.pv===2?"안쪽 단면":"바깥 모습")],W};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 로마 콘크리트 ═════════ */
const ROMANCONCRETE=(()=>{
  const ORD=["거푸집 세우기","자갈·돌 깔기","반죽 다지기","굳힌 뒤 틀 떼기"];
  const mixScore=S=>{
    const lime=100-S.ash-S.agg;
    let sc=100;
    sc-=Math.abs(S.ash-30)*2.1;
    sc-=Math.abs(S.agg-50)*1.8;
    if(lime<15) sc-=(15-lime)*4;
    if(lime>30) sc-=(lime-30)*2.5;
    return {lime,sc:Math.max(15,Math.min(100,Math.round(sc)))};
  };
  const MOD=[
    ["철근 유무","현대 콘크리트는 속에 철근을 넣어 당기는 힘도 버텨요. 로마 콘크리트는 철근이 없어 녹슬지 않았어요."],
    ["굳는 속도","오늘날 시멘트는 빨리 굳어 공사가 빨라요. 로마 콘크리트는 천천히 굳으며 광물이 자랐어요."],
    ["바닷물 버팀","철근이 있으면 바닷물 소금기에 녹슬어 팽창할 수 있어요. 로마 항구 콘크리트는 바닷물과 만나 더 단단해졌어요."]
  ];
  return {
    id:"romanconcrete",title:"로마 콘크리트",sub:"바닷물 속에서도 굳고 2천 년을 버틴 로마 콘크리트의 비밀을 풀어요.",legend:EX,
    key:"로마 콘크리트 화산재 포졸란 석회 자갈 거푸집 벽돌 자가 치유",
    init:()=>({step:0,ash:30,agg:50,wet:1,sea:1,ord:0,err:0,skin:1,mod:0,heal:0}),
    enter:S=>{ S.err=0; },
    acts:{
      pickR:(S,i)=>{ const k=+i; if(k===S.ord){ S.ord++; S.err=0; } else S.err=1; },
      rstR:S=>{ S.ord=0; S.err=0; }
    },
    goals:[["화산재·석회·자갈 섞기",0],["물속에서 굳는 성질",1],["거푸집과 겉면 벽돌",2],["오래 남은 이유와 자가 치유",4]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=mixScore(S); return [["석회 비율",m.lime+"%",0],["단단함 점수",m.sc+"점",1]]; }
      if(s===1) return [["장소",S.sea?"바닷물 속":"공기 중",0],["굳는 결과",!S.sea||S.wet?"단단히 굳음":"풀어져 약해짐",1]];
      if(s===2) return [["진행 순서",`${S.ord} / 4`,1]];
      if(s===3) return [["겉면 마감",S.skin?"벽돌 감싸기":"콘크리트만",1]];
      if(s===4) return [["비교 항목",MOD[S.mod][0],1]];
      if(s===5) return [["버틴 기간","약 2,000년",1]];
      return [["단계",["금 생김","빗물 유입","틈 메워짐"][S.heal],1]];
    },
    steps:[
      {n:"재료 섞기",k:"직접 해보기",h:"화산재·석회·자갈을 섞어요",legend:SIM,
       b:`<p>석회, <b>화산재</b>, 자갈을 섞어 로마 콘크리트를 만들어요. 비율을 맞춰 보세요.</p>`,
       c:S=>{
         const m=mixScore(S);
         return ctl(range("화산재","ash",S.ash,0,40,5,S.ash+"%","0%","40%")+range("자갈·돌","agg",S.agg,30,65,5,S.agg+"%","30%","65%"))+
           `<p>석회 <b>${m.lime}%</b>, 단단함 <b>${m.sc}점</b>. ${m.sc>=85?"화산재 25~35%, 자갈 45~55%가 탄탄해요.":S.ash<15?"화산재가 적어 물에 약해요.":"비율을 조금 더 맞춰 보세요."}</p>`;
       },
       r:`나폴리 근처 포추올리 화산재를 즐겨 써서 <b>포졸란</b>이라 불러요.`,
       scene:S=>{
         const m=mixScore(S);
         const bx=part("oldbuild3Masonry","mx",-60,0,{kind:"mix",ash:S.ash,agg:S.agg,w:150,d:120,h:120});
         const bar=part("bar","sc",175,0,{w:72,d:64,h:Math.max(14,m.sc*1.75),m:m.sc>=85?"acc":m.sc>=60?"sun":"bad",grow:1});
         return {B:[bx,bar],
           L:[under(bx,`화산재 ${S.ash}% · 석회 ${m.lime}%`),above(bar,`단단함 ${m.sc}점`,{tone:m.sc>=85?"ok":m.sc>=60?"sun":"bad"})],
           V:[[175,0,200]]};
       }},
      {n:"물속에서도",k:"직접 해보기",h:"바닷물과 만나 더 단단해져요",
       b:`<p>화산재를 섞은 로마 콘크리트는 <b>물속에서도</b> 화학 반응으로 단단히 굳어요.</p>`,
       c:S=>ctl(picks("재료","wet",["석회+모래","화산재 추가"],S.wet)+GAP+picks("장소","sea",["공기 중","바닷물 속"],S.sea))+
         `<p>${S.sea&&!S.wet?"공기가 닿지 않아 바닷물에 <b>풀어져 버려요.</b>":S.sea?"화산재와 바닷물이 반응해 광물이 자라 깊은 항구도 세웠어요.":"공기 중엔 둘 다 굳지만 화산재를 넣은 쪽이 훨씬 강해요."}</p>`,
       r:`2천 년 전 로마 항구 방파제 가운데 지금도 파도를 견디는 곳이 있어요.`,
       scene:S=>{
         const bad=S.sea&&!S.wet;
         const fm=part("oldbuild3Masonry","sea",0,0,{kind:"form",lv:bad?2:4,water:S.sea,st:bad?"bad":"ok",w:165,d:130,h:125});
         return {B:[fm],
           L:[above(fm,bad?"물속에서 풀어져요":S.sea?"바닷물 속에서도 단단!":"공기 중에서 굳음",{tone:bad?"bad":"ok"}),under(fm,S.sea?"바닷물 거푸집":"육지 거푸집")]};
       }},
      {n:"층층이 붓기",k:"직접 해보기",h:"거푸집에 한 층씩 채워요",
       b:`<p>나무 <b>거푸집</b> 안에 돌을 깔고 반죽을 다지는 일을 되풀이했어요. 순서를 맞춰 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음 할 일 (${S.ord}/4)</div><div class="picks">${ORD.map((t,i)=>`<button type="button" data-run="pickR" data-text="${i}" ${i<S.ord?'aria-pressed="true" disabled':""}>${i<S.ord?`${i+1}. `:""}${t}</button>`).join("")}${S.ord?`<button type="button" data-act="rstR">↻ 다시</button>`:""}</div>`)+
         `<p>${S.ord===4?"<b>완성!</b> 틀 → 돌 → 반죽 다지기 → 틀 떼기 순으로 굳혔어요.":S.err?"틀부터 세우고 돌과 반죽을 차례로 넣어요.":"알맞은 다음 단계를 눌러 보세요."}</p>`,
       r:`큰 돌을 손으로 깔고 반죽을 채워 오늘날보다 돌 덩어리가 굵었어요.`,
       scene:S=>{
         const fm=part("oldbuild3Masonry","fm",0,0,{kind:"form",lv:S.ord,w:165,d:130,h:130});
         return {B:[fm],
           L:[above(fm,S.ord===4?"한 덩어리 벽 완성!":`${S.ord}단계 진행 중`,{tone:S.ord===4?"ok":"sun"}),under(fm,"나무 거푸집과 콘크리트")],
           W:S.ord>0&&S.ord<4?[{p:[[0,0,175],[0,0,125]],tone:"sun thick",arrow:1,over:1}]:[]};
       }},
      {n:"겉면 붙이기",k:"직접 해보기",h:"겉은 벽돌로 감싸 보호해요",
       b:`<p>겉에 벽돌이나 돌을 먼저 쌓아 틀로 삼고, 그 속에 콘크리트를 채웠어요.</p>`,
       c:S=>ctl(picks("겉면 마감","skin",["콘크리트만","벽돌 감싸기"],S.skin))+
         `<p>${S.skin?"벽돌 겉면이 거푸집 역할도 하고 비바람을 막아 속을 지켜 줘요.":"겉을 감싸지 않으면 표면이 거칠고 비바람에 깎이기 쉬워요."}</p>`,
       r:`세모꼴 벽돌의 뾰족한 쪽을 안으로 박아 콘크리트와 단단히 맞물렸어요.`,
       scene:S=>{
         const fm=part("oldbuild3Masonry","sk",0,0,{kind:"form",lv:4,face:S.skin,w:165,d:130,h:130});
         return {B:[fm],
           L:[above(fm,S.skin?"벽돌 겉면이 비바람 차단":"거친 콘크리트 표면",{tone:S.skin?"ok":"sun"}),under(fm,"속: 콘크리트 · 겉: 벽돌")],
           W:[{p:[[-155,0,105],[-88,0,85]],tone:"acc",arrow:1,over:1}]};
       }},
      {n:"오늘날과 비교",k:"직접 해보기",h:"현대 콘크리트와 어떻게 다를까요?",
       b:`<p>오늘날 콘크리트는 <b>철근</b>을 넣어 높고 얇게 지어요. 철근 원리는 <b>건물 짓기</b> 앱에서 볼 수 있어요.</p>`,
       c:S=>ctl(picks("비교 항목","mod",["철근 유무","굳는 속도","바닷물"],S.mod))+`<p>${MOD[S.mod][1]}</p>`,
       r:`현대 시멘트는 빨리 굳고 강해 마천루에 꼭 필요해요. 쓰임이 달라요.`,
       scene:S=>{
         const rom=part("oldbuild3Masonry","rm",-155,0,{kind:"mix",ash:30,agg:50,w:135,d:110,h:115});
         const mod=part("bar","md",155,0,{w:110,d:95,h:115,m:"steel"});
         const W=S.mod===0?[{p:[[130,0,10],[130,0,130]],tone:"bad thick",over:1},{p:[[180,0,10],[180,0,130]],tone:"bad thick",over:1}]:
           S.mod===2?[{p:[[-155,0,145],[-155,0,118]],tone:"acc thick",arrow:1,over:1},{p:[[155,0,145],[155,0,118]],tone:"bad thick",arrow:1,over:1}]:[];
         return {B:[rom,mod],
           L:[under(rom,"로마 콘크리트"),under(mod,"현대 철근 콘크리트",{tone:"sun"})],W};
       }},
      {n:"천 년의 수명",k:"개념",h:"2천 년 넘게 남은 까닭은 셋이에요",
       b:`<p>첫째, 속에 녹슬 철근이 없어요. 둘째, 벽을 두껍게 세워 <b>누르는 힘</b>만 주로 받게 했어요. 셋째, 화산재가 물과 만나며 천천히 더 단단해졌어요.</p>`,
       r:`철근이 없어 잡아당기는 힘에는 약했어요. 그래서 로마는 얇은 평지붕 대신 아치와 돔을 널리 썼어요.`,
       scene:()=>{
         const b=part("oldbuild3Masonry","rm",-110,0,{kind:"form",lv:4,face:1,w:155,d:125,h:125});
         const ck=part("clock","ck",170,0,{t:.92,w:84,d:84,h:98});
         return {B:[b,ck],
           L:[above(b,"누르는 힘만 두껍게 버팀",{tone:"ok"}),under(ck,"2,000년 넘게 유지")],
           W:[{p:[[-110,0,168],[-110,0,122]],tone:"acc thick",arrow:1,over:1},link(b,ck)]};
       }},
      {n:"스스로 메우기",k:"직접 해보기",h:"틈이 스스로 메워진다는 연구",
       b:`<p>로마 콘크리트 속 흰 <b>석회 알갱이</b> 덕분에 작은 금이 <b>스스로 메워진다는 연구가 있어요.</b></p>`,
       c:S=>ctl(picks("시간 순서","heal",["1. 금 생김","2. 빗물 유입","3. 틈 메움"],S.heal))+
         `<p>${["미세한 금이 생겨 흰 석회 알갱이 쪽으로 뻗어 가요.","빗물이 스며들면 석회 알갱이가 녹아 칼슘 물이 돼요.","녹은 물질이 다시 굳어 틈을 채운다는 연구가 있어요."][S.heal]}</p>`,
       r:`예전엔 덜 섞인 실수로 봤지만, 뜨겁게 섞어 일부러 남겼다는 연구가 있어요.`,
       scene:S=>{
         const mx=part("oldbuild3Masonry","hl",0,0,{kind:"mix",ash:30,agg:45,crack:S.heal,w:170,d:130,h:135});
         return {B:[mx],
           L:[above(mx,["미세한 금 발생","빗물 유입·석회 용해","하얀 결정으로 틈 채움"][S.heal],{tone:["bad","sun","ok"][S.heal]}),under(mx,"로마 콘크리트 단면")],
           W:S.heal===1?[{p:[[0,0,175],[0,0,132]],tone:"acc thick",arrow:1,over:1}]:[]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 브루넬레스키의 돔 ═════════ */
const BRUNEL=(()=>{
  const ORD=["아래층·띠 묶기","이중 껍질 올리기","물고기 뼈 닫기","채광탑 얹기"];
  const dblWt=S=>100-S.gap;
  const GEAR=[
    ["1단 (힘 3배)","무거운 큰 돌을 천천히 끌어 올려요. 소가 힘들이지 않고 돌릴 수 있어요."],
    ["2단 (힘 2배)","중간 무게의 벽돌 묶음을 알맞은 속도로 올려요."],
    ["3단 (힘 1배)","가벼운 짐이나 빈 바구니를 빠르게 오르내려요."]
  ];
  return {
    id:"brunel",title:"브루넬레스키의 돔",sub:"거대한 나무 받침틀 없이 팔각 돔을 하늘에 쌓아 올린 비결을 봐요.",legend:EX,
    key:"브루넬레스키 피렌체 두오모 이중 껍질 물고기 뼈 헤링본 쇠사슬 기중기",
    init:()=>({step:0,scaf:1,gap:35,her:1,ang:45,band:1,gear:1,lift:0,ord:0,err:0}),
    enter:S=>{ S.err=0; },
    acts:{
      hoist:S=>{ S.lift=S.lift>=1?0:Math.min(1,S.lift+0.34); },
      pickB:(S,i)=>{ const k=+i; if(k===S.ord){ S.ord++; S.err=0; } else S.err=1; },
      rstB:S=>{ S.ord=0; S.err=0; }
    },
    goals:[["구멍 난 성당과 받침틀 문제",0],["이중 껍질과 물고기 뼈 벽돌",2],["띠로 묶기와 기중기",4],["피렌체 돔 완성 순서",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["시대","15세기 초",0],["지붕 구멍 지름","약 45m",1]];
      if(s===1) return [["방식",S.scaf?"받침틀 없이":"바닥부터 나무 틀",1]];
      if(s===2) return [["빈 공간 비율",S.gap+"%",0],["돔 상대 무게",dblWt(S)+"%",1]];
      if(s===3) return [["벽돌 쌓기",S.her?"물고기 뼈":"모두 눕히기",0],["미끄러짐",!S.her&&S.ang>=40?"안으로 미끄러짐!":"단단히 고정",1]];
      if(s===4) return [["둘레 띠",S.band?"돌·쇠·나무 띠":"없음",0],["아래 벌어짐",S.band?"막아 줌":"갈라짐 위험!",1]];
      if(s===5) return [["기어",GEAR[S.gear-1][0],1],["올린 높이",Math.round(S.lift*50)+"m",0]];
      return [["완성한 순서",`${S.ord} / 4`,1]];
    },
    steps:[
      {n:"뚫린 지붕",k:"개념",h:"피렌체 성당에 큰 구멍이 남았어요",
       b:`<p>15세기 초 이탈리아 피렌체 대성당은 벽을 다 세웠지만 지름 약 45m의 팔각 지붕이 <b>텅 비어 있었어요.</b> 너무 크고 높아 아무도 덮을 엄두를 못 냈거든요.</p>`,
       r:`이때 금세공과 시계를 만들던 <b>필리포 브루넬레스키</b>가 나무 받침틀 없이 돔을 올리겠다고 나섰어요.`,
       scene:()=>{
         const d=part("oldbuild3Dome","fl",0,0,{kind:"brunel",cut:0,prog:0,w:195,d:195,h:195});
         const p=part("person","man",-180,40,{h:42,m:"sun"});
         return {B:[p,d],
           L:[above(d,"지름 약 45m 열린 구멍",{tone:"bad"}),under(p,"사람 크기 비교"),under(d,"피렌체 대성당 기단")]};
       }},
      {n:"받침틀 없이",k:"직접 해보기",h:"왜 나무 받침틀을 못 썼을까요?",
       b:`<p>피렌체 성당은 너무 넓고 높아 바닥부터 세울 <b>나무가 모자랐어요.</b></p>`,
       c:S=>ctl(picks("쌓는 방식","scaf",["나무 틀","틀 없이 쌓기"],S.scaf))+
         `<p>${S.scaf?"한 바퀴 고리를 닫을 때마다 벽돌끼리 서로 기대어 스스로 버텨요.":"50m 넘게 채울 나무가 모자라고, 나무 틀도 무게에 휘어 버려요."}</p>`,
       r:`팔각 돔 벽 속에 둥근 고리가 숨게 설계해 쌓는 중에도 안 무너졌어요.`,
       scene:S=>{
         const d=part("oldbuild3Dome","fl",0,0,{kind:"brunel",cut:1,prog:0.5,dbl:1,w:195,d:195,h:195});
         const props=S.scaf?[]:[part("bar","t1",-25,10,{w:20,d:20,h:110,m:"bad"}),part("bar","t2",25,-10,{w:20,d:20,h:110,m:"bad"})];
         return {B:[...props,d],
           L:[above(d,S.scaf?"고리가 스스로 버텨요":"나무 부족·무게 과다!",{tone:S.scaf?"ok":"bad"}),under(d,S.scaf?"속이 비어 있는 작업 공간":"나무 틀로 꽉 찬 내부")],
           W:S.scaf?[{p:[[-52,52,112],[52,-52,112]],tone:"sun thick",arrow:1,over:1}]:[]};
       }},
      {n:"이중 껍질",k:"직접 해보기",h:"두 겹으로 나누면 가벼워요",legend:SIM,
       b:`<p>안쪽과 바깥쪽 <b>이중 껍질</b>로 나누고 사이를 비우면 무게가 크게 줄어요.</p>`,
       c:S=>ctl(range("두 껍질 사이 빈 공간","gap",S.gap,0,45,5,S.gap+"%","한 겹","이중 껍질"))+
         `<p>속을 ${S.gap}% 비우면 무게가 <b>${dblWt(S)}%</b>로 줄어요. ${S.gap>=25?"벌어지는 힘도 줄고 빈 공간에 계단도 놓았어요.":"한 겹으로 채우면 돔 자체가 너무 무거워요."}</p>`,
       r:`두꺼운 안쪽 껍질이 무게를 버티고, 얇은 바깥 껍질은 비바람을 막아요.`,
       scene:S=>{
         const wt=dblWt(S);
         const d=part("oldbuild3Dome","fl",-75,0,{kind:"brunel",cut:1,prog:1,dbl:S.gap>0?1:0,w:180,d:180,h:185});
         const bar=part("bar","wt",185,0,{w:72,d:64,h:Math.max(16,wt*1.75),m:S.gap>=25?"acc":"bad",grow:1});
         const outL=16+wt*0.44;
         return {B:[d,bar],
           L:[under(d,S.gap?"이중 껍질 (사이 비움)":"두꺼운 한 겹"),above(bar,`상대 무게 ${wt}%`,{tone:S.gap>=25?"ok":"bad"})],
           W:[{p:[[-145,65,68],[-145-outL*.6,65+outL*.6,68]],tone:S.gap>=25?"sun thick":"bad thick",arrow:1,over:1}],
           V:[[185,0,200]]};
       }},
      {n:"물고기 뼈 벽돌",k:"직접 해보기",h:"벽돌을 세워 끼워 잠가요",
       b:`<p>돔 위쪽은 안쪽으로 가파르게 기울어, 벽돌을 눕혀만 쌓으면 미끄러져요.</p>`,
       c:S=>ctl(picks("쌓기","her",["눕혀 쌓기","물고기 뼈"],S.her)+GAP+range("벽 기울기","ang",S.ang,20,60,5,S.ang+"°","완만함","가파름"))+
         `<p>${S.her?"<b>세로 벽돌</b>이 못처럼 아래층과 잠겨 미끄러지지 않아요.":S.ang>=40?"가팔라져 <b>벽돌이 안으로 미끄러져요!</b>":"더 높이 올라가면 미끄러지기 쉬워요."}</p>`,
       r:`생선 가시와 닮아 물고기 뼈 쌓기(헤링본)라 불러요.`,
       scene:S=>{
         const slip=!S.her&&S.ang>=40;
         const m=part("oldbuild3Masonry","br",0,0,{kind:"brick",herring:S.her,tilt:(S.ang-20)/40,w:165,d:115,h:125});
         return {B:[m],
           L:[above(m,S.her?"세로 벽돌이 잠가 줘요":slip?"안으로 미끄러져요!":"기울기를 높여 보세요",{tone:S.her?"ok":slip?"bad":"sun"}),under(m,`벽 기울기 ${S.ang}°`)],
           W:slip?[{p:[[30,0,98],[115,0,98]],tone:"bad thick",arrow:1,over:1}]:[]};
       }},
      {n:"띠로 묶기",k:"직접 해보기",h:"돌·쇠·나무 띠로 벌어짐을 막아요",legend:SIM,
       b:`<p>나무통 테두리처럼 벽 속에 <b>돌·쇠·나무 띠</b>를 둘러 벌어짐을 잠갔어요.</p>`,
       c:S=>ctl(picks("둘레 보강","band",["띠 없음","띠 두르기"],S.band))+
         `<p>${S.band?"숨겨진 띠가 팔각 벽을 안쪽으로 당겨 벌어지는 힘을 막아요.":"띠가 없으면 아래 벽이 밖으로 밀려 <b>갈라질 위험</b>이 커요."}</p>`,
       r:`뾰족한 돔 모양 자체도 둥근 돔보다 옆으로 미는 힘을 줄여 줘요.`,
       scene:S=>{
         const d=part("oldbuild3Dome","fl",0,0,{kind:"brunel",cut:0,prog:1,chain:S.band,crack:S.band?0:1,w:195,d:195,h:195});
         const W=S.band?
           [{p:[[-105,65,86],[-68,42,86]],tone:"sun thick",arrow:1,over:1},{p:[[105,-65,86],[68,-42,86]],tone:"sun thick",arrow:1,over:1}]:
           [{p:[[-68,42,86],[-120,76,86]],tone:"bad thick",arrow:1,over:1},{p:[[68,-42,86],[120,-76,86]],tone:"bad thick",arrow:1,over:1}];
         return {B:[d],
           L:[above(d,S.band?"띠가 안쪽으로 잡아 줌":"바깥으로 벌어짐 위험!",{tone:S.band?"ok":"bad"}),under(d,"피렌체 돔 둘레 보강")],
           W,V:[[-135,90,90],[135,-90,90]]};
       }},
      {n:"올리는 기계",k:"직접 해보기",h:"소 한 마리가 돌을 50m 올려요",legend:SIM,
       b:`<p>돌과 벽돌을 50m 위로 올리려고 <b>3단 기어 기중기</b>를 발명했어요.</p>`,
       c:S=>ctl(pickN("기어 단수","gear",[1,2,3],S.gear,"단")+GAP+act("hoist",S.lift>=1?"바닥으로 내리기":"돌 끌어 올리기"))+
         `<p><b>${GEAR[S.gear-1][0]}</b>: ${GEAR[S.gear-1][1]}</p>`,
       r:`소가 한 방향으로만 걸어도 기어를 바꿔 올리고 내렸어요.`,
       scene:S=>{
         const cr=part("oldbuild3Masonry","cr",-130,0,{kind:"crane",lift:S.lift,gear:S.gear,w:155,d:115,h:150});
         const d=part("oldbuild3Dome","fl",145,0,{kind:"brunel",cut:0,prog:0.65,chain:1,w:165,d:165,h:165});
         const aLen=24+(4-S.gear)*16;
         return {B:[cr,d],
           L:[under(cr,`${S.gear}단 기어 기중기`),above(d,"50m 위 작업 현장",{tone:"sun"})],
           W:[{p:[[-70,0,40+S.lift*55],[-70,0,40+S.lift*55+aLen]],tone:"acc thick",arrow:1,over:1},link(cr,d)]};
       }},
      {n:"쌓는 순서",k:"직접 해보기",h:"피렌체 돔이 완성되기까지",
       b:`<p>1420년부터 16년간 팔각 돔을 올렸어요. 알맞은 순서대로 눌러 완성해 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음 할 일 (${S.ord}/4)</div><div class="picks">${ORD.map((t,i)=>`<button type="button" data-run="pickB" data-text="${i}" ${i<S.ord?'aria-pressed="true" disabled':""}>${i<S.ord?`${i+1}. `:""}${t}</button>`).join("")}${S.ord?`<button type="button" data-act="rstB">↻ 다시</button>`:""}</div>`)+
         `<p>${S.ord===4?"<b>완성!</b> 꼭대기 채광탑이 갈비뼈를 눌러 돔을 단단히 잠갔어요.":S.err?"아래 띠와 이중 껍질부터 차근차근 올려 봐요.":"지금 단계에 맞는 작업을 눌러 보세요."}</p>`,
       r:`지금도 피렌체의 상징이며, 르네상스 건축의 출발점으로 꼽혀요.`,
       scene:S=>{
         const prog=[0,0.3,0.65,0.96,1][S.ord];
         const d=part("oldbuild3Dome","fl",0,0,{kind:"brunel",cut:S.ord===2?1:0,prog,dbl:S.ord>=2?1:0,herring:S.ord>=3?1:0,chain:S.ord>=1?1:0,lantern:S.ord>=4?1:0,w:200,d:200,h:205});
         return {B:[d],
           L:[above(d,S.ord===4?"피렌체 돔 완성!":`공정 ${S.ord}/4 단계`,{tone:S.ord===4?"ok":"sun"}),under(d,"산타 마리아 델 피오레 대성당")],
           W:S.ord===4?[{p:[[0,0,225],[0,0,188]],tone:"sun thick",arrow:1,over:1}]:[]};
       }}
    ]
  };
})();
