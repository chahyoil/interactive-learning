"use strict";
/* ═════════ 2장 물을 가르는 배 ═════════ */
{
  // 물결이 보이는 배 (위쪽 등각 시점, +x가 이물)
  const SEA=["#7cc4ea","#4fa3d4","#3883b3"], SEA_D=["#65b4df","#4293c4","#2e74a1"];
  const HULL_R=["#d96b58","#b84a39","#8f3325"], HULL_B=["#4f6d94","#344c6e","#233550"];
  const DECK=["#f4efe6","#ddd4c4","#c4b8a4"];
  const hullPoly=(x0,x1,yc,hw,full,z)=>{
    const L=x1-x0, b0=x1-L*(.32-full*.16), s0=x0+L*(.26-full*.14), sw=hw*(.25+full*.55);
    return [[x0,yc-sw,z],[s0,yc-hw,z],[b0,yc-hw,z],[x1,yc,z],[b0,yc+hw,z],[s0,yc+hw,z],[x0,yc+sw,z]];
  };
  const drawHull=(x0,x1,yc,hw,full,z0,zh,o)=>{
    const top=hullPoly(x0,x1,yc,hw,full,z0+zh), bot=hullPoly(x0,x1,yc,hw*.88,full,z0);
    let s="";
    // 선체 옆면(보이는 +y쪽 면들: index 3->4->5->6)
    for(let i=3;i<6;i++){
      const c=i===3?HULL_B[2]:i===4?HULL_B[1]:HULL_B[2];
      s+=pg([top[i],top[i+1],bot[i+1],bot[i]],c);
      // 흘수선 아래 붉은 선저 띠
      const m0=[top[i][0]*.3+bot[i][0]*.7,top[i][1]*.3+bot[i][1]*.7,z0+zh*.32];
      const m1=[top[i+1][0]*.3+bot[i+1][0]*.7,top[i+1][1]*.3+bot[i+1][1]*.7,z0+zh*.32];
      s+=pg([m0,m1,bot[i+1],bot[i]],HULL_R[1],NOL);
    }
    // 구상선수 (물속 둥근 코)
    if(o.bulb){
      const bx=x1+7, [a,b]=P(bx,yc,z0+2);
      s+=`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="9.5" ry="5.5" style="fill:${HULL_R[0]}"/>`;
      s+=`<ellipse class="n" cx="${(a-2).toFixed(1)}" cy="${(b-1.2).toFixed(1)}" rx="4" ry="2" style="fill:rgba(255,255,255,.35)"/>`;
    }
    // 갑판
    s+=pg(top,DECK[0]);
    const L=x1-x0;
    // 경계층(표면 가까운 얇은 층)
    if(o.bl){
      const k=o.bl===2?10:5.5, col=o.bl===2?"rgba(245,176,65,.42)":"rgba(165,243,252,.5)";
      const a=[], b=[];
      for(let i=0;i<=8;i++){
        const t=i/8, px=x1-t*L, grow=k*(.25+.75*Math.sqrt(t));
        const yEdge=yc+hw*(t<.25?Math.min(1,t*4+.15):t>.82?Math.max(.35,1-(t-.82)*3):1);
        a.push([px,yEdge+1,z0+1]); b.unshift([px,yEdge+1+grow,z0+1]);
      }
      s+=pg([...a,...b],col,NOL);
      if(o.bl===2){
        for(let i=2;i<=7;i++){
          const px=x1-i/8*L, py=yc+hw+4+i*.6;
          s+=line([[px+5,py-1,z0+2],[px,py+2,z0+2],[px-5,py-1,z0+2]],"rgba(180,90,20,.65)",1.3);
        }
      }
    }
    // 따개비/이끼 (거칠기)
    if(o.foul){
      const col=o.foul===2?"#6f5d32":"#4c8c57", n=o.foul===2?11:6;
      for(let i=0;i<n;i++){
        const t=.18+(i/(n-1))*.68, px=x0+t*L, py=yc+hw*.96, pz=z0+2+(i%3)*2.6;
        const [a,b]=P(px,py,pz);
        s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${o.foul===2?2.9:2.2}" style="fill:${col}"/>`;
      }
    }
    // 선교(조타실)와 화물
    const bw=Math.max(14,L*.18), bd=Math.max(12,hw*1.18), bx=x0+L*.16;
    if(o.cargo===1){
      // 유조선 배관
      s+=cube(bx,yc-bd/2,z0+zh,bw,bd,13,MAT.white);
      s+=cube(bx+bw*.2,yc-bd*.28,z0+zh+13,bw*.55,bd*.56,7,MAT.navy);
      s+=line([[bx+bw+4,yc,z0+zh+3],[x1-L*.18,yc,z0+zh+3]],"#64748b",2.4);
      s+=line([[bx+bw+4,yc-hw*.38,z0+zh+2],[x1-L*.22,yc-hw*.38,z0+zh+2]],"#94a3b8",1.6);
      s+=line([[bx+bw+4,yc+hw*.38,z0+zh+2],[x1-L*.22,yc+hw*.38,z0+zh+2]],"#94a3b8",1.6);
    } else if(o.cargo===2){
      // 고속 여객선 선실
      const cw=L*.5, cd=hw*1.12;
      s+=cube(x0+L*.22,yc-cd/2,z0+zh,cw,cd,11,MAT.white);
      s+=onF(x0+L*.27,z0+zh+4,cw*.72,4,yc+cd/2,"#38bdf8");
      s+=cube(x0+L*.38,yc-cd*.34,z0+zh+11,cw*.38,cd*.68,6,MAT.acc);
    } else {
      // 컨테이너선
      s+=cube(bx,yc-bd/2,z0+zh,bw,bd,14,MAT.white);
      s+=cube(bx+bw*.18,yc-bd*.3,z0+zh+14,bw*.58,bd*.6,7,MAT.navy);
      const cw=Math.max(12,L*.17), cols=["acc","sun","bad","green"];
      if(L>72){
        for(let k=0;k<2;k++) s+=cube(bx+bw+5+k*(cw+3),yc-hw*.54,z0+zh,cw,hw*1.08,8,MAT[cols[k]]);
      } else {
        s+=cube(bx+bw+4,yc-hw*.5,z0+zh,cw*1.2,hw,7,MAT.sun);
      }
    }
    return s;
  };

  ART.ship2Boat=(w,d,h,o)=>{
    const wz=14, len=Math.max(.42,Math.min(1,o.len??.74)), beam=Math.max(.55,Math.min(1.3,o.beam??1));
    const full=Math.max(0,Math.min(1,o.full??.45)), wv=Math.max(0,Math.min(1.3,o.wv??.45));
    const twin=o.twin?1:0, sea=o.sea??0, wdir=o.wdir??0;
    let s=cube(0,0,0,w,d,wz,sea?SEA_D:SEA);
    // 바깥 파도(해상 너울)
    if(sea>0){
      const sp=Math.max(22,Math.min(68,(o.wlen??1)*44)), amp=sea*5.5;
      if(wdir===0){
        // 선수파(정면 파도): x에 수직인 파도 마루
        for(let x=14;x<w-10;x+=sp){
          s+=line([[x,6,wz+amp],[x,d-6,wz+amp]],"rgba(255,255,255,.72)",2.2);
          s+=line([[x+5,8,wz+1],[x+5,d-8,wz+1]],"rgba(25,75,115,.25)",1.4);
        }
      } else if(wdir===2){
        // 횡파(옆면 파도): y에 수직인 파도 마루
        for(let y=12;y<d-8;y+=sp*.72){
          s+=line([[8,y,wz+amp],[w-8,y,wz+amp]],"rgba(255,255,255,.75)",2.2);
          s+=line([[10,y+4,wz+1],[w-10,y+4,wz+1]],"rgba(25,75,115,.25)",1.4);
        }
      } else {
        // 사파(45도 비스듬한 파도)
        for(let c=-d;c<w+d;c+=sp*.85){
          const x1=Math.max(6,c), y1=Math.max(6,x1-c+6);
          const y2=Math.min(d-6,w-6-c+6), x2=Math.min(w-6,c+y2-6);
          if(x2>x1+14&&y2>y1+8) s+=line([[x1,y1,wz+amp],[x2,y2,wz+amp]],"rgba(255,255,255,.72)",2.1);
        }
      }
    }
    const L=w*len*.74, xc=w*.54, x0=xc-L/2, x1=xc+L/2, yc=d*.5;
    const hw=Math.min(d*.24,18*beam*(twin?.48:1)), zh=13;
    // 고물 소용돌이(와류)
    if(o.eddy>0.05){
      const e=o.eddy, n=e>.7?4:e>.3?2:1;
      for(let i=0;i<n;i++){
        const ex=x0-10-i*12, ey=yc+(i%2?1:-1)*(6+e*8), [a,b]=P(ex,ey,wz+1);
        s+=`<circle class="i" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(3.5+e*4).toFixed(1)}" style="fill:none;stroke:rgba(255,255,255,${(.4+.4*e).toFixed(2)});stroke-width:1.8;stroke-dasharray:6 4"/>`;
      }
    }
    // 이물·고물 켈빈 물결 (속도가 오르면 커짐)
    const bowWv=wv*(o.bulb?.68:1);
    if(wv>0.04){
      const spread=Math.min(d*.45,16+bowWv*34), back=Math.min(x1-8,L*.68+bowWv*38);
      const col=`rgba(255,255,255,${Math.min(.95,.32+bowWv*.58).toFixed(2)})`;
      const bwW=(1.5+bowWv*2.8).toFixed(1);
      // 이물 V자 파도
      s+=line([[x1-back,yc-spread,wz+bowWv*4],[x1+3,yc,wz+bowWv*7],[x1-back,yc+spread,wz+bowWv*4]],col,bwW);
      if(bowWv>.28){
        const sp2=spread*.64, b2=back*.78;
        s+=line([[x1-b2,yc-sp2,wz+bowWv*2.5],[x1-2,yc,wz+bowWv*5],[x1-b2,yc+sp2,wz+bowWv*2.5]],"rgba(220,244,255,.72)",(1.2+bowWv*1.8).toFixed(1));
      }
      // 고물 물결
      const sw=Math.min(d*.36,10+wv*22), sb=Math.min(x0-6,22+wv*28);
      if(sb>6){
        s+=line([[x0-sb,yc-sw,wz+wv*2.5],[x0,yc,wz+wv*4],[x0-sb,yc+sw,wz+wv*2.5]],"rgba(255,255,255,.68)",(1.2+wv*1.9).toFixed(1));
      }
      // 선체 옆 가로 파도 마루 (파장 wl 반영)
      if(o.wl){
        const lam=Math.max(16,L*o.wl), cnt=Math.min(5,Math.max(1,Math.ceil(L/lam)));
        for(let i=0;i<cnt;i++){
          const cx=x1-i*lam; if(cx<x0-8) break;
          const crest=wz+2+bowWv*5.5*(i===0?1:.75);
          s+=line([[cx,yc+hw+3,crest],[cx-Math.min(12,lam*.3),yc+hw+13,wz+1]],"rgba(255,255,255,.88)",(1.6+bowWv*1.4).toFixed(1));
        }
      }
    }
    // 선체 그리기 (단동선 vs 쌍동선)
    if(twin){
      const sep=Math.min(d*.23,26);
      s+=drawHull(x0,x1,yc-sep,hw,0.1,wz,zh,{...o,cargo:9});
      s+=drawHull(x0,x1,yc+sep,hw,0.1,wz,zh,{...o,cargo:9});
      // 쌍동선 연결 갑판
      s+=cube(x0+L*.18,yc-sep,wz+zh,L*.62,sep*2,6,MAT.white);
      s+=cube(x0+L*.26,yc-sep*.72,wz+zh+6,L*.44,sep*1.44,10,MAT.acc);
      s+=onF(x0+L*.3,wz+zh+9,L*.36,4.5,yc+sep*.72,"#e0f2fe");
    } else {
      s+=drawHull(x0,x1,yc,hw,full,wz,zh,o);
    }
    // 이물 하얀 포말 강조
    if(bowWv>.45){
      const [a,b]=P(x1+2,yc,wz+bowWv*6);
      s+=`<ellipse class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(4+bowWv*5).toFixed(1)}" ry="${(2.5+bowWv*2.8).toFixed(1)}" style="fill:rgba(255,255,255,.82)"/>`;
    }
    return s;
  };
  SIZE.ship2Boat=[240,140,54];

  // 저항·동력·공명 그래프 보드 (점이 슬라이더를 따라 이동)
  ART.ship2Curve=(w,d,h,o)=>{
    const Y=d*.55;
    let s=cube(w*.28,d*.18,0,w*.44,d*.68,5,MAT.steel)+cube(w*.44,d*.4,5,w*.12,6,h*.11,MAT.steel);
    s+=cube(0,d*.38,h*.14,w,d*.17,h*.86,MAT.navy);
    const sx=w*.06, sw=w*.88, sz=h*.2, sh=h*.74;
    s+=onF(sx,sz,sw,sh,Y,"#0f1b33");
    // 눈금선
    const gx0=sx+sw*.17, gw=sw*.77, gz0=sz+sh*.16, gh=sh*.60;
    for(let i=0;i<=3;i++){
      const z=gz0+gh*i/3;
      s+=line([[gx0,Y,z],[gx0+gw,Y,z]],"rgba(255,255,255,.13)",1);
    }
    // 강조 구간 (예: 저항 급증 / 공명 구간)
    if(o.band){
      const [b0,b1]=o.band;
      s+=onF(gx0+gw*b0,gz0,gw*(b1-b0),gh,Y,"rgba(255,107,87,.22)");
    }
    // 한계 수평선 (예: 엔진 최대 동력)
    if(o.lim!==undefined){
      const lz=gz0+gh*Math.max(0,Math.min(1,o.lim));
      s+=line([[gx0,Y,lz],[gx0+gw,Y,lz]],"#ff6b57",2,'stroke-dasharray="5 4"');
    }
    // 축
    s+=line([[gx0,Y,gz0+gh],[gx0,Y,gz0],[gx0+gw,Y,gz0]],"rgba(255,255,255,.55)",1.6);
    const plot=(arr,col,lw)=>{
      if(!arr?.length) return "";
      return line(arr.map(([u,v])=>[gx0+gw*u,Y,gz0+gh*Math.max(0,Math.min(1,v))]),col,lw);
    };
    if(o.pts3) s+=plot(o.pts3,"#ff8a65",2.1);
    if(o.pts2) s+=plot(o.pts2,"#ffc94d",2.1);
    const mainCol=o.st==="bad"?"#ff6b57":o.st==="busy"?"#ffc94d":"#5eead4";
    if(o.pts) s+=plot(o.pts,mainCol,3);
    // 따라 움직이는 점
    if(o.dot){
      const [dx,dy]=o.dot, px=gx0+gw*dx, pz=gz0+gh*Math.max(0,Math.min(1,dy));
      s+=line([[px,Y,gz0],[px,Y,pz]],"rgba(255,255,255,.45)",1.3,'stroke-dasharray="3 3"');
      const [a,b]=P(px,Y,pz);
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="7.5" style="fill:${o.st==="bad"?"#ff6b57":"#ffc94d"};stroke:#fff;stroke-width:2.2"/>`;
    }
    if(o.dot2){
      const [dx,dy]=o.dot2, px=gx0+gw*dx, pz=gz0+gh*Math.max(0,Math.min(1,dy)), [a,b]=P(px,Y,pz);
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5" style="fill:#5eead4;stroke:#fff;stroke-width:1.6"/>`;
    }
    if(o.hdr) s+=word(o.hdr,"F",sx+sw*.54,Y,sz+sh*.90,13,"#e2e8f0");
    if(o.xl) s+=word(o.xl,"F",gx0+gw*.50,Y,sz+sh*.07,11,"#94a3b8");
    if(o.yl) s+=word(o.yl,"F",sx+sw*.08,Y,gz0+gh*.52,9.5,"#94a3b8");
    return s;
  };
  SIZE.ship2Curve=[206,56,154];

  // 앞쪽 단면에서 본 배의 좌우 흔들림 (횡동요)
  ART.ship2Roll=(w,d,h,o)=>{
    const wz=46, cx=w*.5, cy=d*.5, ang=(o.ang||0)*Math.PI/180, ws=(o.wslope||0)*Math.PI/180;
    const cs=Math.cos(ang), sn=Math.sin(ang);
    const R=(u,v)=>[cx+u*cs-v*sn, cy, wz+u*sn+v*cs];
    const Rf=(u,v,yy)=>[cx+u*cs-v*sn, yy, wz+u*sn+v*cs];
    let s=cube(0,0,0,w,d,wz,SEA);
    // 파도 기울기 물결선
    const wdy=Math.tan(ws)*(w*.42);
    s+=line([[8,d-2,wz-wdy+2],[w-8,d-2,wz+wdy+2]],"rgba(255,255,255,.78)",2.4);
    // 기울어진 선체 단면 (앞면/뒷면 연결)
    const y0=d*.24, y1=d*.76, hw=44, kb=-24, free=22;
    const sec=[[-hw,free],[-hw+4,-10],[-hw*.62,kb],[hw*.62,kb],[hw-4,-10],[hw,free]];
    const front=sec.map(([u,v])=>Rf(u,v,y1)), back=sec.map(([u,v])=>Rf(u,v,y0));
    // 윗면(갑판)
    s+=pg([back[0],back[5],front[5],front[0]],DECK[0]);
    // 옆면(오른쪽 벽)
    s+=pg([back[5],back[4],front[4],front[5]],HULL_B[2]);
    // 앞 단면 선체
    s+=pg(front,HULL_B[1]);
    // 흘수 아래 붉은 밑바닥
    const sub=[[-hw+2,-4],[-hw+4,-10],[-hw*.62,kb],[hw*.62,kb],[hw-4,-10],[hw-2,-4]].map(([u,v])=>Rf(u,v,y1));
    s+=pg(sub,HULL_R[1],NOL);
    // 빌지 킬 또는 안정 날개
    if(o.fin===1){
      const fL=[[-hw*.72,kb+2],[-hw*.96,kb-7],[-hw*.82,kb-9],[-hw*.62,kb]].map(([u,v])=>Rf(u,v,y1));
      const fR=[[hw*.72,kb+2],[hw*.96,kb-7],[hw*.82,kb-9],[hw*.62,kb]].map(([u,v])=>Rf(u,v,y1));
      s+=pg(fL,"#ffc94d")+pg(fR,"#ffc94d");
    } else if(o.fin===2){
      const fL=[[-hw+2,-8],[-hw-20,-12],[-hw-20,-18],[-hw+4,-14]].map(([u,v])=>Rf(u,v,y1));
      const fR=[[hw-2,-8],[hw+20,-12],[hw+20,-18],[hw-4,-14]].map(([u,v])=>Rf(u,v,y1));
      s+=pg(fL,"#5eead4")+pg(fR,"#5eead4");
    }
    // 선교 + 마스트 (기울어짐이 뚜렷이 보이게)
    const cab=[[-20,free],[20,free],[17,free+22],[-17,free+22]].map(([u,v])=>Rf(u,v,y1));
    const cabT=[Rf(-17,free+22,y0+8),Rf(17,free+22,y0+8),Rf(17,free+22,y1),Rf(-17,free+22,y1)];
    const cabR=[Rf(17,free+22,y0+8),Rf(20,free,y0+8),Rf(20,free,y1),Rf(17,free+22,y1)];
    s+=pg(cabT,MAT.white[0])+pg(cabR,MAT.white[2])+pg(cab,MAT.white[1]);
    // 무게중심 높낮이 느낌 (gm 0=높은 짐, 2=낮은 짐)
    if(o.gm!==undefined){
      const gz=o.gm===0?free+10:o.gm===1?free-6:free-16;
      const [ga,gb]=P(...Rf(0,gz,y1));
      s+=`<circle cx="${ga.toFixed(1)}" cy="${gb.toFixed(1)}" r="6" style="fill:${o.gm===0?"#ff6b57":o.gm===2?"#5fe08a":"#ffc94d"};stroke:#23211d;stroke-width:1.6"/>`;
    }
    // 돛대(마스트) & 중심 기준선
    s+=line([[cx,y1,wz+free+22],[cx,y1,wz+free+66]],"rgba(120,130,150,.55)",1.4,'stroke-dasharray="4 4"');
    s+=line([Rf(0,free+22,y1),Rf(0,free+62,y1)],"#23211d",3.4);
    const col=o.st==="bad"?"#ff6b57":o.st==="busy"?"#ffc94d":"#55a66d";
    const [ma,mb]=P(...Rf(0,free+62,y1));
    s+=`<circle cx="${ma.toFixed(1)}" cy="${mb.toFixed(1)}" r="5" style="fill:${col}"/>`;
    // 수면 위 물보라 띠
    s+=line([[cx-hw-12,y1+1,wz+1],[cx+hw+12,y1+1,wz+1]],"rgba(255,255,255,.85)",2.2);
    return s;
  };
  SIZE.ship2Roll=[210,124,148];
}

/* ═════════ 1. 배가 만드는 물결 (WAVEMAKE) ═════════ */
const WAVEMAKE=(()=>{
  const G=9.81, KT=0.51444, EX_C="계수는 예시이며 배마다 달라요.";
  const fr=(v,L)=>v/Math.sqrt(G*L);
  // 조파저항 계수 예시 곡선 (Fr 0.35 이후 급격히 커지며 작은 간섭 굴곡 포함)
  const cw=f=>0.00018+0.0052*Math.pow(Math.max(0.05,f)/0.4,5.2)*(1+0.12*Math.sin(Math.min(f,0.55)*26));
  const rw=(v,L)=>{ const f=fr(v,L), S=L*26; return 0.5*1025*cw(f)*S*v*v/1000; }; // kN 예시
  const curveFr=seq(25,i=>{ const f=0.1+i/24*0.42; return [i/24,Math.min(1,cw(f)/cw(0.50))]; });
  const hullKt=L=>2.43*Math.sqrt(L); // 1.34 * sqrt(L_ft) ≈ 2.43 * sqrt(L_m)
  const BOATS=[["소형 요트",16],["중형 어선",64],["화물선",144]];
  const INTER=[["Fr 0.28 · 엇갈림",0.28,0.82,"이물 물결의 골과 고물 물결의 마루가 어긋나 저항이 완만해요."],["Fr 0.35 · 잠깐 숨고르기",0.35,0.92,"물결이 일부 상쇄되어 저항이 잠깐 덜 오르는 골 구간이에요."],["Fr 0.45 · 겹쳐서 급증",0.45,1.25,"이물과 고물 물결이 같은 자리에서 겹쳐 파도 저항이 확 치솟아요."]];
  const QUIZ_W=[
    {name:"잔잔한 좁은 물결",fr:0.18,ans:0,wv:0.22,wl:0.26,desc:"배 옆에 잔잔한 물결이 여러 개 보이고 이물 물결도 낮아요."},
    {name:"배 옆에 마루 둘",fr:0.32,ans:1,wv:0.58,wl:0.64,desc:"이물과 중간쯤에 뚜렷한 물결 마루가 두 개 잡혀요."},
    {name:"배 길이만한 큰 물결",fr:0.44,ans:2,wv:1.12,wl:1.18,desc:"이물에서 솟은 큰 물결이 고물까지 한 번에 이어져요."}
  ];
  return {
    id:"wave-making",title:"배가 만드는 물결",sub:"배가 빨라질수록 앞뒤에 물결이 커지고 저항이 확 뛰어요.",
    legend:EX_C,key:"조파저항 프루드 수 선체 속도 이물 물결 고물 물결 파장",
    init:()=>({step:0,v:10,L:100,len:100,bt:1,bv:14,f:0.30,it:0,q:0,pick:-1}),
    enter:S=>{ S.pick=-1; },
    goals:[["이물과 고물 물결",0],["프루드 수 계산",1],["긴 배의 유리함",2],["선체 속도의 뜻",3],["저항이 치솟는 구간",4],["물결 보고 속도 짐작",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["저항 이름","조파저항",0],["물결 자리","이물·고물",1]];
      if(s===1){ const f=fr(S.v,S.L); return [["속도",`${S.v} m/s (${(S.v/KT).toFixed(1)}노트)`,0],["프루드 수 Fr",f.toFixed(2),1]]; }
      if(s===2){ const f=fr(10,S.len); return [["배 길이",S.len+"m",0],["Fr (10 m/s)",f.toFixed(2),1]]; }
      if(s===3){ const L=BOATS[S.bt][1], hk=hullKt(L), f=fr(S.bv*KT,L); return [["선체 속도",`약 ${hk.toFixed(1)}노트`,0],["지금 Fr",f.toFixed(2),1]]; }
      if(s===4) return [["프루드 수 Fr",S.f.toFixed(2),0],["조파저항 (예시)",`${num(rw(S.f*Math.sqrt(G*100),100))} kN`,1]];
      if(s===5) return [["상태",INTER[S.it][0].split(" · ")[1],1],["프루드 수",INTER[S.it][1].toFixed(2),0]];
      const c=QUIZ_W[S.q]; return [["관찰 장면",`${S.q+1} / 3`,0],["판정",S.pick<0?"고르기":S.pick===c.ans?"맞아요!":"다시 봐요",1]];
    },
    steps:[
      {n:"앞뒤 물결",k:"개념",h:"배가 지나가면 앞뒤에 물결이 생겨요",
       b:`<p>수영장에서 손을 빨리 휘저으면 물결이 일어요. 배도 물을 밀고 나가며 앞(<b>이물</b>)과 뒤(<b>고물</b>)에 V자 물결을 만들어요.</p><p>이 물결을 만드는 데 쓰이는 방해 힘을 <b>조파저항</b>이라고 해요.</p>`,
       r:`물결이 크다는 것은 배의 엔진 힘이 물결 에너지로 그만큼 빠져나가고 있다는 뜻이에요.`,
       scene:()=>{
         const b=part("ship2Boat","ship",0,10,{w:280,d:160,h:58,wv:.72,wl:.65,len:.78});
         return {B:[b],L:[above(b,"이물 물결 · 고물 물결",{tone:"sun"}),under(b,"앞으로 갈수록 물결이 퍼져요")],W:[{p:[[-165,10,30],[170,10,30]],tone:"acc",arrow:1,over:1}]};
       }},
      {n:"프루드 수",k:"직접 해보기",h:"속도와 배 길이를 한 숫자로 묶어요",
       b:`<p>물결 크기는 속도와 배 길이에 달려 있어요. <b>프루드 수(Fr)</b>는 <b>v ÷ √(g × L)</b>로 구해요.</p>`,
       c:S=>{
         const f=fr(S.v,S.L), k=(S.v/KT).toFixed(1);
         return ctl(range("배 속도 v","v",S.v,4,18,1,`${S.v} m/s (${k}노트)`,"느리게","빠르게")+range("배 길이 L","L",S.L,40,200,20,S.L+"m","짧게","길게"))+
         `<p>Fr = <b>${f.toFixed(2)}</b>예요. ${f>=0.40?"이물과 고물 물결이 아주 커져요.":f>=0.28?"물결이 뚜렷해지기 시작해요.":"아직 물결이 잔잔해요."}</p>`;
       },
       r:`배 크기가 달라도 Fr이 같으면 물결 무늬가 닮아요. 모형 배 실험의 바탕이에요.`,
       scene:S=>{
         const f=fr(S.v,S.L), nx=Math.max(0,Math.min(1,(f-0.1)/0.42)), ny=Math.min(1,cw(f)/cw(0.50));
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.48+(S.L-40)/160*.44,wv:Math.min(1.25,f*2.2),wl:Math.min(1.5,2*Math.PI*f*f)});
         const g=part("ship2Curve","gr",165,-10,{pts:curveFr,dot:[nx,ny],band:[0.6,1],xl:"Fr",yl:"저항",hdr:`Fr ${f.toFixed(2)}`,st:f>=0.4?"bad":f>=0.3?"busy":"ok"});
         return {B:[b,g],L:[under(b,`길이 ${S.L}m · ${S.v} m/s`),above(g,f>=0.4?"물결 저항 급증":"조파저항 곡선",{tone:f>=0.4?"bad":"sun"})]};
       }},
      {n:"배의 길이",k:"직접 해보기",h:"긴 배는 같은 속도에서도 물결이 작아요",
       b:`<p>두 배 모두 초속 <b>10m</b>(약 19.4노트)로 달려요. 배 길이를 늘리면 프루드 수와 물결이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>{
         const f=fr(10,S.len), refF=fr(10,100);
         return ctl(range("내 배의 길이 L","len",S.len,25,225,25,S.len+"m","25m","225m"))+
         `<p>같은 10 m/s인데 100m 배는 Fr ${refF.toFixed(2)}, ${S.len}m 배는 <b>Fr ${f.toFixed(2)}</b>예요. ${S.len<100?"배가 짧아 큰 물결에 갇혀요.":S.len>100?"배가 길어서 물결이 훨씬 얌전해요.":"기준 배와 길이가 같아요."}</p>`;
       },
       r:`큰 컨테이너선이나 유람선이 작은 보트보다 빠르게 달리기 쉬운 까닭 중 하나예요.`,
       scene:S=>{
         const f=fr(10,S.len), b1=part("ship2Boat","ref",-120,-95,{w:220,d:120,len:.68,wv:Math.min(1.2,fr(10,100)*2.1),wl:.64});
         const b2=part("ship2Boat","me",-120,95,{w:220,d:120,len:.42+(S.len-25)/200*.52,wv:Math.min(1.25,f*2.1),wl:Math.min(1.6,2*Math.PI*f*f)});
         const bar=part("bar","rb",190,10,{h:Math.max(8,Math.min(175,cw(f)/cw(0.55)*160)),m:f>0.4?"bad":f>0.3?"sun":"acc",grow:1});
         return {B:[b1,b2,bar],L:[above(b1,"기준 100m · Fr 0.32",{tone:"mute"}),under(b2,`내 배 ${S.len}m · Fr ${f.toFixed(2)}`,{tone:f>0.4?"bad":"sun"}),above(bar,"조파저항 계수")],V:[[190,10,180]]};
       }},
      {n:"선체 속도",k:"직접 해보기",h:"물결 하나가 배 길이와 딱 맞을 때",
       b:`<p>물결 파장이 배 길이와 같아지는 때(Fr ≈ 0.40)가 <b>선체 속도</b>예요. 피트 기준 <b>약 1.34 × √L</b>(미터 약 2.43 × √L) 노트예요.</p>`,
       c:S=>{
         const L=BOATS[S.bt][1], hk=hullKt(L), f=fr(S.bv*KT,L), lam=2*Math.PI*f*f*L;
         return ctl(picks("배 종류","bt",BOATS.map(x=>`${x[0]} ${x[1]}m`),S.bt)+range("속도","bv",S.bv,6,34,2,S.bv+"노트","6노트","34노트"))+
         `<p>선체 속도 약 <b>${hk.toFixed(1)}노트</b>, 파장 ${num(lam)}m예요. ${S.bv>=hk?"파도 언덕을 오르듯 저항이 치솟아요.":"선체 속도 아래라 무리가 적어요."}</p>`;
       },
       r:`물에 잠겨 가는 배의 한계예요. 물 위로 떠오르는 활주선은 이 벽을 넘어요.`,
       scene:S=>{
         const L=BOATS[S.bt][1], f=fr(S.bv*KT,L), nx=Math.max(0,Math.min(1,(f-0.1)/0.42)), ny=Math.min(1,cw(f)/cw(0.50));
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.5+S.bt*.2,wv:Math.min(1.25,f*2.2),wl:Math.min(1.6,2*Math.PI*f*f),cargo:S.bt===0?2:0});
         const g=part("ship2Curve","gr",165,-10,{pts:curveFr,dot:[nx,ny],band:[0.66,1],xl:"Fr",yl:"저항",hdr:`λ/L ${(2*Math.PI*f*f).toFixed(2)}`,st:f>=0.4?"bad":"ok"});
         return {B:[b,g],L:[under(b,`선체 속도 약 ${hullKt(L).toFixed(1)}노트`),above(g,f>=0.4?"선체 속도 돌파!":"선체 속도 아래",{tone:f>=0.4?"bad":"ok"})]};
       }},
      {n:"저항의 벽",k:"직접 해보기",h:"파도 저항이 갑자기 치솟는 구간",
       b:`<p>100m 배의 프루드 수를 천천히 올려 보세요. 어느 지점부터 그래프가 벽처럼 가팔라지는지 찾을 수 있어요.</p>`,
       c:S=>{
         const v=S.f*Math.sqrt(G*100), r=rw(v,100);
         return ctl(range("프루드 수 Fr","f",S.f,0.15,0.50,0.01,S.f.toFixed(2),"0.15","0.50"))+
         `<p>속도 ${(v/KT).toFixed(1)}노트, 조파저항 예시 <b>${num(r)} kN</b>이에요. ${S.f<0.28?"그래프가 바닥에 붙어 있어요. 물결 저항이 아주 작아요.":S.f<0.38?"기울기가 점점 가팔라지기 시작해요.":"Fr 0.38 이후로는 조금만 빨라져도 저항이 몇 배로 뛰어요."}</p>`;
       },
       r:`화물선은 대개 Fr 0.15~0.25, 빠른 컨테이너선도 0.25~0.30 안팎에서 운항해요.`,
       scene:S=>{
         const nx=Math.max(0,Math.min(1,(S.f-0.1)/0.42)), ny=Math.min(1,cw(S.f)/cw(0.50));
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.76,wv:Math.min(1.3,S.f*2.3),wl:Math.min(1.6,2*Math.PI*S.f*S.f)});
         const g=part("ship2Curve","gr",165,-10,{pts:curveFr,dot:[nx,ny],band:[0.64,1],xl:"Fr",yl:"조파",hdr:`${num(rw(S.f*Math.sqrt(G*100),100))} kN`,st:S.f>=0.38?"bad":S.f>=0.3?"busy":"ok"});
         return {B:[b,g],L:[under(b,`Fr ${S.f.toFixed(2)} 물결`),above(g,S.f>=0.38?"급증 구간!":"완만 구간",{tone:S.f>=0.38?"bad":"sun"})]};
       }},
      {n:"물결 겹침",k:"직접 해보기",h:"이물과 고물 물결이 만나면요?",
       b:`<p>이물에서 시작된 물결이 뒤로 흘러 고물 물결과 만나요. 마루끼리 겹치면 저항이 커지고, 마루와 골이 만나면 조금 줄어요.</p>`,
       c:S=>{
         const [nm,fv,mul,txt]=INTER[S.it];
         return ctl(picks("구간 고르기","it",INTER.map(x=>x[0].split(" · ")[0]),S.it))+
         `<p><b>${nm}</b>: ${txt}</p>`;
       },
       r:`그래프가 매끄럽지 않고 살짝 물결치듯 오르내리는 까닭이 바로 이 간섭이에요.`,
       scene:S=>{
         const [,fv,mul]=INTER[S.it];
         const b=part("ship2Boat","ship",-125,10,{w:240,d:146,len:.78,wv:fv*2.1*mul,wl:2*Math.PI*fv*fv});
         const r1=part("bar","bw",100,45,{h:Math.max(12,fv*145),m:"acc",grow:1});
         const r2=part("bar","bt",230,-45,{h:Math.max(12,Math.min(175,cw(fv)/cw(0.45)*155)),m:S.it===2?"bad":S.it===1?"green":"sun",grow:1});
         return {B:[b,r1,r2],L:[under(b,`Fr ${fv.toFixed(2)}`),under(r1,"이물 물결"),above(r2,S.it===2?"겹쳐서 급증":S.it===1?"일부 상쇄":"보통",{tone:S.it===2?"bad":S.it===1?"ok":"sun"})],V:[[230,-45,180]]};
       }},
      {n:"속도 짐작",k:"직접 해보기",h:"물결만 보고 빠르기를 맞혀 봐요",
       b:`<p>위에서 본 배의 물결 무늬예요. 파장이 길고 이물 물결이 클수록 프루드 수가 높아요. 알맞은 빠르기를 골라 보세요.</p>`,
       c:S=>{
         const c=QUIZ_W[S.q];
         return ctl(picks("장면 고르기","q",["장면 1","장면 2","장면 3"],S.q)+GAP+picks("이 배의 속도는?","pick",["느림 (Fr ≈ 0.18)","보통 (Fr ≈ 0.32)","아주 빠름 (Fr ≈ 0.44)"],S.pick))+
         `<p>${S.pick<0?c.desc:S.pick===c.ans?`<b>정답이에요!</b> ${c.desc}`:`물결 폭과 마루 간격을 다시 살펴보세요. ${c.desc}`}</p>`;
       },
       scene:S=>{
         const c=QUIZ_W[S.q], ok=S.pick===c.ans;
         const b=part("ship2Boat","ship",-10,10,{w:280,d:166,len:.76,wv:c.wv,wl:c.wl});
         return {B:[b],L:[above(b,S.pick<0?`장면 ${S.q+1} · 물결 관찰`:ok?`맞아요! Fr ${c.fr}`:"다시 골라 봐요",{tone:S.pick<0?"sun":ok?"ok":"bad"}),under(b,c.name)]};
       }}
    ]
  };
})();

/* ═════════ 2. 물이 선체를 훑는 마찰 (SKINFRIC) ═════════ */
const SKINFRIC=(()=>{
  const RHO=1025, NU=1.19e-6, KT=0.51444, EX_C="계수는 예시이며 배마다 달라요.";
  const re=(v,L)=>v*L/NU;
  const cfSmooth=r=>0.075/Math.pow(Math.log10(Math.max(1e4,r))-2,2);
  const wet=(L,T)=>Math.round(L*(L*.16+2*T)*0.85);
  const rf=(v,S,cf)=>0.5*RHO*cf*S*v*v/1000; // kN
  const FOULS=[["갓 칠한 선체",0,"표면이 매끈해 물이 부드럽게 흘러가요.",0],["이끼 낀 선체",0.00045,"미끌거리는 이끼만 껴도 마찰이 20~30% 늘어요.",1],["따개비·녹 가득",0.00145,"거친 껍데기가 물을 잡아당겨 마찰이 크게 뛰어요.",2]];
  const SIZES=[["모형 배",1,0.6],["어선",20,5],["화물선",150,10]];
  const vCurve=seq(25,i=>{ const v=4+i/24*12; return [i/24,Math.min(1,(v*v)/(16*16))]; });
  return {
    id:"skin-friction",title:"물이 선체를 훑는 마찰",sub:"물결이 작아도, 물이 배 표면을 쓸고 지나가는 마찰은 늘 따라와요.",
    legend:EX_C,key:"마찰저항 젖은 면적 경계층 레이놀즈 수 층류 난류 따개비 방오도료",
    init:()=>({step:0,L:100,T:7,v:10,sz:2,rv:8,fl:0,cf:1,days:30}),
    goals:[["물에 잠긴 젖은 면적",1],["속도 제곱과 마찰",2],["표면 가까운 얇은 층",3],["레이놀즈 수 구분",4],["거칠기와 청소 효과",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["저항 이름","마찰저항",0],["작용 자리","물에 잠긴 표면",1]];
      if(s===1){ const A=wet(S.L,S.T), f=rf(8,A,0.0017); return [["젖은 면적 (예시)",num(A)+" m²",0],["마찰저항 (8 m/s)",num(f)+" kN",1]]; }
      if(s===2){ const f=rf(S.v,2600,0.0017); return [["속도",`${S.v} m/s (${(S.v/KT).toFixed(1)}노트)`,0],["마찰저항 (예시)",num(f)+" kN",1]]; }
      if(s===3) return [["층 이름","경계층",1],["배 표면 물 속도","배와 같음",0]];
      if(s===4){ const L=SIZES[S.sz][1], R=re(S.rv,L); return [["레이놀즈 수",R>=1e8?(R/1e8).toFixed(1)+"억":R>=1e4?num(R/1e4)+"만":num(R),1],["흐름",R>5e6?"대부분 난류":"층류 섞임",0]]; }
      if(s===5){ const base=rf(10,2600,0.0016), cur=rf(10,2600,0.0016+FOULS[S.fl][1]); return [["마찰저항 (예시)",num(cur)+" kN",1],["깨끗할 때 대비",`${Math.round(cur/base*100)}%`,0]]; }
      const base=24, cur=base*(1+(S.cf===2?.42:S.cf===1?.16:0)), save=(cur-base)*S.days;
      return [["하루 연료 (예시)",cur.toFixed(1)+"톤",0],[`${S.days}일 추가 연료`,save>0?`${num(save)}톤`:"0톤",1]];
    },
    steps:[
      {n:"선체 마찰",k:"개념",h:"물이 배 표면을 쓸고 지나가요",
       b:`<p>손바닥을 물속에 평평히 밀면 물이 피부에 달라붙어 끌어당겨요. 물에 잠긴 배 표면 전체에서 생기는 힘이 <b>마찰저항</b>이에요.</p><p>느리게 가는 화물선은 전체 저항의 <b>절반 이상</b>이 마찰저항이에요.</p>`,
       r:`물결이 거의 없는 낮은 속도에서도 마찰저항은 사라지지 않아요.`,
       scene:()=>{
         const b=part("ship2Boat","ship",0,10,{w:280,d:160,len:.8,wv:.22,bl:1});
         return {B:[b],L:[above(b,"물이 선체를 훑는 마찰",{tone:"sun"}),under(b,"진행 방향과 반대로 끌어당겨요")],W:[{p:[[130,92,22],[-130,92,22]],tone:"bad",arrow:1,over:1}]};
       }},
      {n:"젖은 면적",k:"직접 해보기",h:"물에 닿는 면적이 넓을수록 커져요",
       b:`<p>마찰저항은 <b>½ × 밀도 × 마찰계수 × 젖은 면적 × 속도²</b>예요. 길고 깊이 잠길수록 젖은 면적이 커져요.</p>`,
       c:S=>{
         const A=wet(S.L,S.T), r=rf(8,A,0.0017);
         return ctl(range("배 길이 L","L",S.L,60,200,20,S.L+"m","60m","200m")+range("흘수 T","T",S.T,4,12,1,S.T+"m","얕게","깊게"))+
         `<p>젖은 면적 약 <b>${num(A)} m²</b>, 초속 8m 마찰 약 <b>${num(r)} kN</b>. 면적이 두 배면 마찰도 두 배예요.</p>`;
       },
       r:`마찰계수는 예시이며 배마다 달라요. 겉면이 좁은 모양이 유리해요.`,
       scene:S=>{
         const A=wet(S.L,S.T), r=rf(8,A,0.0017);
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.48+(S.L-60)/140*.44,wv:.25,bl:1});
         const b1=part("bar","ar",105,45,{h:Math.max(12,A/7200*160),m:"acc",grow:1});
         const b2=part("bar","rf",230,-45,{h:Math.max(12,r/420*160),m:"sun",grow:1});
         return {B:[b,b1,b2],L:[under(b,`L ${S.L}m · T ${S.T}m`),under(b1,`면적 ${num(A)}m²`),above(b2,`마찰 ${num(r)}kN`,{tone:"sun"})],V:[[230,-45,180]]};
       }},
      {n:"속도 제곱",k:"직접 해보기",h:"속도가 두 배면 마찰은 약 네 배예요",
       b:`<p>젖은 면적이 2,600 m²인 배의 속도를 올려 보세요. 마찰저항은 속도의 <b>제곱</b>에 거의 비례해서 커져요.</p>`,
       c:S=>{
         const f=rf(S.v,2600,0.0017), f4=rf(4,2600,0.0017);
         return ctl(range("배 속도 v","v",S.v,4,16,1,`${S.v} m/s (${(S.v/KT).toFixed(1)}노트)`,"4 m/s","16 m/s"))+
         `<p>마찰저항은 약 <b>${num(f)} kN</b>이에요. 4 m/s 때보다 속도는 ${(S.v/4).toFixed(1)}배, 마찰은 약 <b>${(f/f4).toFixed(1)}배</b>예요.</p>`;
       },
       r:`속도가 두 배로 늘면 초당 부딪히는 물의 양도 두 배, 밀어내는 힘도 두 배가 되어 네 배 가까이 돼요.`,
       scene:S=>{
         const nx=(S.v-4)/12, ny=(S.v*S.v)/(16*16), f=rf(S.v,2600,0.0017);
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.76,wv:Math.min(1.1,S.v/16),bl:S.v>9?2:1});
         const g=part("ship2Curve","gr",165,-10,{pts:vCurve,dot:[nx,ny],xl:"속도",yl:"마찰",hdr:`${num(f)} kN`,st:S.v>=13?"bad":S.v>=9?"busy":"ok"});
         return {B:[b,g],L:[under(b,`속도 ${S.v} m/s`),above(g,`v² 곡선 · ${(S.v*S.v/16).toFixed(1)}배`,{tone:"sun"})]};
       }},
      {n:"얇은 층",k:"개념",h:"배에 달라붙어 천천히 흐르는 얇은 층",
       b:`<p>선체에 딱 닿은 물은 배와 함께 끌려가고, 바깥으로 갈수록 멈춘 바다 속도로 돌아가요. 이 구간을 <b>경계층</b>이라고 해요.</p><p>flow 앱에서 배운 ‘표면 가까운 얇은 층’이 배 선체 바깥에도 길게 펼쳐져요.</p>`,
       r:`경계층은 이물에서 아주 얇게 시작해 고물로 갈수록 두꺼워져요. 이 안에서 물이 서로 스치며 마찰이 생겨요.`,
       scene:()=>{
         const b=part("ship2Boat","ship",-145,10,{w:225,d:140,len:.8,wv:.25,bl:2});
         const v1=part("bar","v1",75,80,{w:50,d:44,h:18,m:"bad"});
         const v2=part("bar","v2",170,0,{w:50,d:44,h:66,m:"sun"});
         const v3=part("bar","v3",265,-80,{w:50,d:44,h:126,m:"acc"});
         return {B:[b,v1,v2,v3],L:[under(b,"뒤로 두꺼워지는 경계층"),under(v1,"표면: 끌려감",{tone:"bad"}),above(v2,"중간: 느림",{tone:"sun"}),above(v3,"바깥: 제 속도")],V:[[265,-80,150]]};
       }},
      {n:"레이놀즈 수",k:"직접 해보기",h:"흐름이 고른지 거친지 숫자로 나눠요",
       b:`<p><b>레이놀즈 수(Re) = v × L ÷ ν</b>예요. 값이 클수록 고른 <b>층류</b>에서 뒤섞이는 <b>난류</b>로 바뀌어요.</p>`,
       c:S=>{
         const [nm,L]=SIZES[S.sz], R=re(S.rv,L), cf=cfSmooth(R);
         return ctl(picks("배 크기","sz",SIZES.map(x=>`${x[0]} ${x[1]}m`),S.sz)+range("속도 v","rv",S.rv,1,14,1,S.rv+" m/s","1 m/s","14 m/s"))+
         `<p>Re ≈ <b>${R>=1e8?(R/1e8).toFixed(1)+"억":R>=1e4?num(R/1e4)+"만":num(R)}</b>, 마찰계수 예시 <b>${cf.toFixed(4)}</b>. ${R>5e6?"큰 배는 대부분 난류예요.":"모형 배는 앞쪽에 층류가 남아요."}</p>`;
       },
       r:`큰 배는 Re가 커서 매끈한 마찰계수는 조금 낮아지지만 면적이 커 힘은 커요.`,
       scene:S=>{
         const [,L]=SIZES[S.sz], R=re(S.rv,L), cf=cfSmooth(R), turb=R>5e6;
         const b=part("ship2Boat","ship",-115,10,{w:245,d:150,len:.46+S.sz*.22,wv:Math.min(.9,S.rv/15),bl:turb?2:1});
         const cBar=part("bar","cf",175,10,{h:Math.max(16,Math.min(170,cf*36000)),m:turb?"sun":"acc",grow:1});
         return {B:[b,cBar],L:[under(b,turb?"난류 경계층":"층류 섞임",{tone:turb?"sun":"ok"}),above(cBar,`Cf ≈ ${cf.toFixed(4)}`)],V:[[175,10,180]]};
       }},
      {n:"따개비와 녹",k:"직접 해보기",h:"표면이 거칠어지면 마찰이 확 늘어요",
       b:`<p>바다에 오래 떠 있으면 선체에 이끼와 따개비가 붙어요. 표면이 울퉁불퉁해지면 마찰저항이 얼마나 뛰는지 보세요.</p>`,
       c:S=>{
         const [nm,add,desc]=FOULS[S.fl], base=rf(10,2600,0.0016), cur=rf(10,2600,0.0016+add);
         return ctl(picks("선체 표면 상태","fl",FOULS.map(x=>x[0]),S.fl))+
         `<p>마찰저항 예시 <b>${num(cur)} kN</b>(깨끗할 때의 <b>${Math.round(cur/base*100)}%</b>). ${desc}</p>`;
       },
       r:`따개비가 붙은 배는 같은 속도를 내려면 엔진을 훨씬 세게 돌려야 해서 연료가 크게 늘어요.`,
       scene:S=>{
         const [,add,,f]=FOULS[S.fl], base=rf(10,2600,0.0016), cur=rf(10,2600,0.0016+add);
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.8,wv:.35,foul:f});
         const b1=part("bar","b0",105,45,{h:76,m:"green",grow:1});
         const b2=part("bar","b1",230,-45,{h:Math.min(180,76*(cur/base)),m:f===2?"bad":f===1?"sun":"green",grow:1});
         return {B:[b,b1,b2],L:[under(b,FOULS[S.fl][0],{tone:f===2?"bad":"sun"}),under(b1,"깨끗할 때"),above(b2,`${Math.round(cur/base*100)}%`,{tone:f===2?"bad":f===1?"sun":"ok"})],V:[[230,-45,185]]};
       }},
      {n:"도장과 청소",k:"직접 해보기",h:"청소 한 번으로 연료를 얼마나 아낄까요?",
       b:`<p>하루 연료 <b>24톤</b>인 예시 배예요. 선체 상태와 항해 기간에 따라 더 쓰이는 연료를 계산해 보세요.</p>`,
       c:S=>{
         const rate=S.cf===2?.42:S.cf===1?.16:0, extra=24*rate*S.days;
         return ctl(picks("관리 상태","cf",["청소 완료","이끼 방치","따개비 방치"],S.cf)+range("항해 기간","days",S.days,10,60,10,S.days+"일","10일","60일"))+
         `<p>${extra>0?`${S.days}일간 연료 약 <b>${num(extra)}톤</b>을 더 써요. 청소가 연료를 아껴요.`:"표면이 매끈해서 추가 연료가 <b>0톤</b>이에요."}</p>`;
       },
       r:`실제 배는 방오도료를 칠하고 주기적으로 선체를 닦아요.`,
       scene:S=>{
         const rate=S.cf===2?.42:S.cf===1?.16:0, base=24*S.days, cur=base*(1+rate);
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.78,wv:.35,foul:S.cf});
         const c0=part("bar","f0",105,45,{h:Math.max(16,base/18),m:"acc",grow:1});
         const c1=part("bar","f1",230,-45,{h:Math.max(16,Math.min(180,cur/18)),m:S.cf===2?"bad":S.cf===1?"sun":"green",grow:1});
         return {B:[b,c0,c1],L:[under(b,S.cf?"선체 청소 필요":"깨끗한 선체"),under(c0,`기본 ${num(base)}톤`),above(c1,`실제 ${num(cur)}톤`,{tone:S.cf===2?"bad":S.cf===1?"sun":"ok"})],V:[[230,-45,185]]};
       }}
    ]
  };
})();

/* ═════════ 3. 선체 모양이 저항을 바꿔요 (HULLSHAPE) ═════════ */
const HULLSHAPE=(()=>{
  const EX_C="계수는 예시이며 배마다 달라요.";
  const CBS=[["유조선",0.82,1.0,1,100,138,"네모에 가까워 짐을 가장 많이 싣지만 저항이 커요."],["컨테이너선",0.65,0.48,0,78,86,"적당한 짐 공간과 속도를 균형 있게 맞춰요."],["고속 여객선",0.52,0.08,2,54,58,"앞뒤가 뾰족해 짐은 적지만 빠르게 달려요."]];
  const STERNS=[["뭉툭한 뒤쪽",1.0,145,"물이 뒤를 못 따라와 큰 소용돌이가 배를 뒤로 당겨요."],["완만한 뒤쪽",0.48,88,"소용돌이가 줄어 뒤에서 끌어당기는 힘이 작아져요."],["날씬한 뒤쪽",0.12,48,"물이 부드럽게 모이며 빠져나가 저항이 가장 작아요."]];
  const MISSIONS=[
    {name:"원유 20만 톤 천천히",best:0,why:"느린 속도에서는 조파저항이 작아, 짐을 많이 싣는 뚱뚱한 배가 가장 싸요."},
    {name:"컨테이너 정시 운송",best:1,why:"중고속 항해에서는 날씬한 선체와 구상선수가 연료를 크게 아껴요."},
    {name:"섬 사이 빠른 여객선",best:2,why:"고속에서는 쌍동선이 물결 저항도 낮고 넓은 갑판에 안정적이에요."}
  ];
  const CHOICES=["뚱뚱한 단동선","구상선수 날씬 배","쌍동선"];
  const bulbC0=seq(21,i=>{ const u=i/20; return [u,Math.min(1,0.12+0.88*Math.pow(u,3.4))]; });
  const bulbC1=seq(21,i=>{ const u=i/20; const cut=u>0.45?0.85:1.05; return [u,Math.min(1,(0.12+0.88*Math.pow(u,3.4))*cut)]; });
  return {
    id:"hull-shape",title:"선체 모양이 저항을 바꿔요",sub:"길고 날씬한지, 앞뒤가 뾰족한지에 따라 물이 밀리는 정도가 달라져요.",
    legend:EX_C,key:"세장비 방형계수 구상선수 소용돌이 형상저항 쌍동선 선형",
    init:()=>({step:0,lb:7,cb:1,bulb:1,bspd:1,st:0,cat:0,cv:22,ms:0,ch:0}),
    goals:[["길이÷폭 비(세장비)",0],["방형계수 비교",1],["구상선수의 원리",2],["고물 소용돌이 줄이기",3],["쌍동선과 단일 선체",4],["임무별 선체 선택",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const wR=Math.round(160-S.lb*11), sp=Math.round(130-S.lb*7); return [["길이 ÷ 폭 (L/B)",S.lb.toFixed(1),0],["조파저항 지수 (예시)",wR,1]]; }
      if(s===1){ const [nm,v,,,sp,res]=CBS[S.cb]; return [["방형계수 Cb",v.toFixed(2),0],["짐 공간 / 저항",`${sp} / ${res}`,1]]; }
      if(s===2){ const save=S.bulb?(S.bspd?14:-4):0; return [["구상선수",S.bulb?"켜짐":"꺼짐",0],["저항 변화 (예시)",save>0?`-${save}% 감소`:save<0?`+${-save}% 증가`:"기준",1]]; }
      if(s===3) return [["고물 모양",STERNS[S.st][0],0],["소용돌이 저항 (예시)",STERNS[S.st][2],1]];
      if(s===4){ const fr=S.cat?74:56, wv=S.cat?Math.round(16+Math.pow(S.cv/22,3)*34):Math.round(24+Math.pow(S.cv/22,3)*72); return [["선체",S.cat?"쌍동선":"단일 선체",0],["총저항 지수 (예시)",fr+wv,1]]; }
      if(s===5) return [["설계 핵심","목적에 따른 선택",0]];
      const ok=S.ch===MISSIONS[S.ms].best; return [["임무",MISSIONS[S.ms].name.split(" ")[0],0],["결과",ok?"딱 맞아요!":"다시 골라요",1]];
    },
    steps:[
      {n:"길이 대 폭",k:"직접 해보기",h:"날씬할수록 물을 덜 밀어내요",
       b:`<p>배 길이를 폭으로 나눈 값을 <b>세장비(L/B)</b>라고 해요. 카누처럼 날씬할수록 물을 덜 밀어내 조파저항이 줄어요.</p>`,
       c:S=>{
         const wR=Math.round(160-S.lb*11), sp=Math.round(130-S.lb*7);
         return ctl(range("길이 ÷ 폭 비 (L/B)","lb",S.lb,4,10,0.5,S.lb.toFixed(1),"통통함 (4)","날씬함 (10)"))+
         `<p>조파저항 지수 <b>${wR}</b>, 짐 공간 지수 <b>${sp}</b>예요. ${S.lb>=8.5?"아주 날씬해 빠르지만 실을 공간이 줄고 옆으로 덜 넓어요.":S.lb<=5.5?"넓어서 짐을 많이 싣지만 물을 크게 밀어내요.":"속도와 공간의 중간 지점이에요."}</p>`;
       },
       r:`큰 화물선은 L/B가 5.5~7쯤이고, 빠른 여객선이나 군함은 8~10 가까이 날씬하게 만들어요.`,
       scene:S=>{
         const beam=1.35-(S.lb-4)/6*.72, wR=160-S.lb*11, sp=130-S.lb*7;
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.8,beam,wv:Math.max(.18,wR/125),full:.4});
         const b1=part("bar","wr",105,45,{h:Math.max(16,wR*1.25),m:wR>95?"bad":"acc",grow:1});
         const b2=part("bar","sp",230,-45,{h:Math.max(16,sp*1.25),m:"sun",grow:1});
         return {B:[b,b1,b2],L:[under(b,`L/B = ${S.lb.toFixed(1)}`),under(b1,"조파저항"),above(b2,"짐 공간",{tone:"sun"})],V:[[230,-45,180]]};
       }},
      {n:"방형계수",k:"직접 해보기",h:"둥글고 꽉 찬 배 vs 뾰족한 배",
       b:`<p>배를 감싸는 직육면체 상자에서 잠긴 선체가 차지하는 비율이 <b>방형계수(C<sub>b</sub>)</b>예요. 1에 가까울수록 네모난 상자 같아요.</p>`,
       c:S=>{
         const [nm,v,,,, ,desc]=CBS[S.cb];
         return ctl(picks("배 종류 고르기","cb",CBS.map(x=>`${x[0]} (${x[1]})`),S.cb))+
         `<p><b>${nm}</b>(C<sub>b</sub> ${v}): ${desc}</p>`;
       },
       r:`수치는 예시이며 배마다 달라요. 유조선은 보통 0.8 안팎, 빠른 컨테이너선은 0.6 안팎이에요.`,
       scene:S=>{
         const [nm,,fl,cg,sp,res]=CBS[S.cb];
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.8,beam:.85+fl*.32,full:fl,wv:.28+fl*.55,cargo:cg});
         const b1=part("bar","sp",105,45,{h:sp*1.45,m:"sun",grow:1});
         const b2=part("bar","rs",230,-45,{h:res*1.15,m:res>100?"bad":"acc",grow:1});
         return {B:[b,b1,b2],L:[under(b,nm),under(b1,"짐 공간",{tone:"sun"}),above(b2,"물 저항",{tone:res>100?"bad":""})],V:[[230,-45,180]]};
       }},
      {n:"구상선수",k:"직접 해보기",h:"물속 둥근 코가 앞 물결을 지워요",
       b:`<p>큰 배 앞쪽 물속에 불룩 나온 코를 <b>구상선수</b>라고 해요. 이 코가 만드는 물결이 이물 물결의 마루와 엇갈려 앞 물결을 줄여요.</p>`,
       c:S=>{
         const save=S.bulb?(S.bspd?14:-4):0;
         return ctl(picks("구상선수","bulb",["끄기","켜기"],S.bulb)+GAP+picks("운항 속도","bspd",["느린 속도","설계 순항 속도"],S.bspd))+
         `<p>${!S.bulb?"구상선수가 없어 이물 앞에 큰 물결이 그대로 솟아요.":S.bspd?`설계 속도에서 앞 물결을 상쇄해 저항이 약 <b>${save}%</b> 줄었어요. (예시)`:"아주 느릴 때는 지울 물결이 작아, 코의 마찰 때문에 오히려 저항이 조금 늘 수 있어요."}</p>`;
       },
       r:`구상선수는 배가 가장 오래 달리는 순항 속도와 흘수에 맞춰 모양을 설계해요.`,
       scene:S=>{
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.78,bulb:S.bulb,wv:S.bspd?.88:.24,wl:S.bspd?.72:.28});
         const u=S.bspd?.82:.25, y0=0.12+0.88*Math.pow(u,3.4), y1=y0*(S.bspd?.85:1.05);
         const g=part("ship2Curve","gr",165,-10,{pts:bulbC0,pts2:bulbC1,dot:[u,S.bulb?y1:y0],xl:"속도",yl:"저항",hdr:S.bulb?"구상선수 켜짐":"구상선수 꺼짐",st:S.bulb&&S.bspd?"ok":"busy"});
         return {B:[b,g],L:[under(b,S.bulb?"앞 물결 상쇄":"구상선수 없음"),above(g,S.bulb&&S.bspd?"저항 감소":"기준 대비",{tone:S.bulb&&S.bspd?"ok":"sun"})]};
       }},
      {n:"고물 모양",k:"직접 해보기",h:"뒤쪽을 날씬하게 빼야 소용돌이가 줄어요",
       b:`<p>선체 뒤쪽(고물)이 뭉툭하면 물이 표면을 따라가지 못하고 떨어져 <b>소용돌이</b>가 생겨요. flow 앱의 자동차 공기저항처럼, 뒤쪽을 부드럽게 줄여야 끌려가는 힘이 작아져요.</p>`,
       c:S=>{
         const [nm,,res,desc]=STERNS[S.st];
         return ctl(picks("고물 모양","st",STERNS.map(x=>x[0]),S.st))+
         `<p>소용돌이 저항 지수 <b>${res}</b>예요. ${desc}</p>`;
       },
       r:`이렇게 모양 때문에 뒤쪽 압력이 낮아져 생기는 저항을 형상저항(점성압력저항)이라고 해요.`,
       scene:S=>{
         const [nm,ed,res]=STERNS[S.st];
         const b=part("ship2Boat","ship",-110,10,{w:250,d:150,len:.8,full:S.st===0?.95:S.st===1?.5:.08,eddy:ed,wv:.38});
         const bar=part("bar","ed",185,10,{h:Math.max(16,res*1.1),m:S.st===0?"bad":S.st===1?"sun":"green",grow:1});
         return {B:[b,bar],L:[under(b,nm),above(bar,`소용돌이 저항 ${res}`,{tone:S.st===0?"bad":S.st===2?"ok":"sun"})],V:[[185,10,180]]};
       }},
      {n:"쌍동선",k:"직접 해보기",h:"날씬한 배 둘을 나란히 묶으면요?",
       b:`<p>날씬한 선체 둘을 나란히 이은 배가 <b>쌍동선</b>이에요. 물결 저항은 작지만 젖은 면적이 늘어 마찰은 커져요.</p>`,
       c:S=>{
         const fr=S.cat?74:56, wv=S.cat?Math.round(16+Math.pow(S.cv/22,3)*34):Math.round(24+Math.pow(S.cv/22,3)*72);
         return ctl(picks("선체 방식","cat",["단일 선체","쌍동선"],S.cat)+range("운항 속도","cv",S.cv,10,30,2,S.cv+"노트","느리게","빠르게"))+
         `<p>마찰 <b>${fr}</b> + 조파 <b>${wv}</b> = <b>${fr+wv}</b>(예시). ${S.cv<=14?"느릴 때는 단일 선체가 유리해요.":"빠를 때는 쌍동선이 조파저항을 크게 줄여요."}</p>`;
       },
       r:`빠른 연안 여객선이나 해상 풍력 작업선에 많이 써요.`,
       scene:S=>{
         const fr=S.cat?74:56, wv=S.cat?Math.round(16+Math.pow(S.cv/22,3)*34):Math.round(24+Math.pow(S.cv/22,3)*72);
         const b=part("ship2Boat","ship",-130,10,{w:235,d:148,len:.8,twin:S.cat,wv:Math.min(1.1,wv/95),cargo:2});
         const b1=part("bar","bf",105,45,{h:fr*1.2,m:"sun",grow:1});
         const b2=part("bar","bw",230,-45,{h:Math.min(180,wv*1.1),m:wv>80?"bad":"acc",grow:1});
         return {B:[b,b1,b2],L:[under(b,S.cat?"쌍동선":"단일 선체"),under(b1,`마찰 ${fr}`,{tone:"sun"}),above(b2,`조파 ${wv}`,{tone:wv>80?"bad":""})],V:[[230,-45,185]]};
       }},
      {n:"선체 비교",k:"개념",h:"짐과 속도, 둘 다 최대로는 못 얻어요",
       b:`<table class="calc"><tr><th>배 종류</th><th>L/B · Cb</th><th>잘 맞는 일</th></tr><tr><td><b>유조선</b></td><td>통통 · 0.82</td><td>느리게 대량 운송</td></tr><tr><td><b>컨테이너선</b></td><td>중간 · 0.65</td><td>구상선수로 중고속</td></tr><tr><td><b>쌍동 페리</b></td><td>매우 날씬</td><td>고속 여객 · 넓은 갑판</td></tr></table><p>완벽한 모양은 없어요. <b>무엇을 얼마나 빨리 옮길지</b>에 따라 선체 모양을 골라요.</p>`,
       scene:()=>{
         const b1=part("ship2Boat","s1",-215,-45,{w:170,d:106,len:.82,beam:1.15,full:1,wv:.35,cargo:1});
         const b2=part("ship2Boat","s2",0,15,{w:170,d:106,len:.84,beam:.85,full:.45,bulb:1,wv:.45,cargo:0});
         const b3=part("ship2Boat","s3",215,75,{w:170,d:106,len:.84,twin:1,wv:.32,cargo:2});
         return {B:[b1,b2,b3],L:[above(b1,"유조선"),under(b2,"컨테이너선",{tone:"sun"}),above(b3,"쌍동 페리")]};
       }},
      {n:"임무 설계",k:"직접 해보기",h:"임무에 딱 맞는 선체 모양을 골라요",
       b:`<p>세 가지 해상 운송 임무가 들어왔어요. 임무마다 가장 알맞은 선체 모양을 골라 보세요.</p>`,
       c:S=>{
         const m=MISSIONS[S.ms], ok=S.ch===m.best;
         return ctl(picks("임무","ms",MISSIONS.map((_,i)=>`임무 ${i+1}`),S.ms)+GAP+picks("선체 선택","ch",CHOICES,S.ch))+
         `<p><b>${m.name}</b>: ${ok?"<b>딱 맞아요!</b> ":"아쉬워요. "}${m.why}</p>`;
       },
       scene:S=>{
         const ok=S.ch===MISSIONS[S.ms].best;
         const cfg=S.ch===0?{beam:1.2,full:1,cargo:1,wv:.45}:S.ch===1?{beam:.82,full:.4,bulb:1,cargo:0,wv:.42}:{twin:1,cargo:2,wv:.35};
         const b=part("ship2Boat","ship",-10,10,{w:270,d:160,len:.8,...cfg});
         return {B:[b],L:[above(b,ok?"임무에 딱 맞는 선택!":"다른 선체가 더 유리해요",{tone:ok?"ok":"bad"}),under(b,CHOICES[S.ch])]};
       }}
    ]
  };
})();

/* ═════════ 4. 저항을 모아 필요한 힘 구하기 (TOTALRES) ═════════ */
const TOTALRES=(()=>{
  const RHO=1025, G=9.81, KT=0.51444, L=100, S_WET=2600, DIST_KM=1852; // 1,000해리
  const EX_C="계수는 예시이며 배마다 달라요.";
  const partsR=kt=>{
    const v=kt*KT, f=v/Math.sqrt(G*L);
    const rf=0.5*RHO*0.00175*S_WET*v*v/1000; // kN
    const cw=0.00018+0.0046*Math.pow(Math.max(0.05,f)/0.38,5.2);
    const rw=0.5*RHO*cw*S_WET*v*v/1000;
    const ro=rf*0.18;
    const rt=rf+rw+ro, mw=rt*v/1000; // 유효동력 MW
    return {v,f,rf,rw,ro,rt,mw};
  };
  // 1,000해리 운항 연료(톤) & 비용(백만 원) 예시: 추진 연료 + 보조 발전(0.5MW) + 일 고정비(1500만 원)
  const trip=(kt,hiFuel)=>{
    const p=partsR(kt), hrs=DIST_KM/(kt*1.852), days=hrs/24;
    const fuelT=(p.mw/0.55+0.5)*0.20*hrs; // 추진효율 55%, SFOC 0.20 t/MWh 예시
    const fPrice=hiFuel?1.15:0.75; // 백만 원/톤 예시
    const fCost=fuelT*fPrice, fixCost=days*15;
    return {hrs,days,fuelT,fCost,fixCost,tot:fCost+fixCost,p};
  };
  const rCurve=seq(25,i=>{ const k=6+i/24*18, p=partsR(k), mx=partsR(24).rt; return [i/24,p.rt/mx]; });
  const fCurve=seq(25,i=>{ const k=6+i/24*18, p=partsR(k), mx=partsR(24).rt; return [i/24,p.rf/mx]; });
  const wCurve=seq(25,i=>{ const k=6+i/24*18, p=partsR(k), mx=partsR(24).rt; return [i/24,p.rw/mx]; });
  const pCurve=seq(25,i=>{ const k=6+i/24*18, p=partsR(k), mx=partsR(24).mw; return [i/24,p.mw/mx]; });
  const costCurve=hi=>{ const a=seq(17,i=>trip(6+i,hi).tot), mx=Math.max(...a); return a.map((v,i)=>[i/16,v/mx]); };
  const BASES=[10,14,18];
  return {
    id:"resistance-total",title:"저항을 모아 필요한 힘 구하기",sub:"마찰과 파도 저항을 합치면, 속도에 따라 필요한 엔진 힘과 연료가 나와요.",
    legend:EX_C,key:"총저항 유효동력 세제곱 법칙 경제 속도 감속 운항 연료 소비",
    init:()=>({step:0,v1:14,v2:16,v3:16,bs:1,up:1,v5:14,v6:13,hi:0,v7:18,rough:0}),
    goals:[["세 가지 저항 합치기",0],["속도별 총저항 곡선",1],["동력 = 저항 × 속도",2],["속도 +10% → 동력 +33%",3],["느린 항해와 연료",4],["가장 싼 경제 속도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const p=partsR(S.v1); return [["속도",S.v1+"노트",0],["총저항 (예시)",num(p.rt)+" kN",1]]; }
      if(s===1){ const p=partsR(S.v2); return [["총저항",num(p.rt)+" kN",1],["조파 비중",Math.round(p.rw/p.rt*100)+"%",0]]; }
      if(s===2){ const p=partsR(S.v3); return [["총저항",num(p.rt)+" kN",0],["필요 동력 (예시)",p.mw.toFixed(1)+" MW",1]]; }
      if(s===3){ const b=BASES[S.bs], p0=partsR(b), p1=partsR(b*1.1); return [["기준 동력",p0.mw.toFixed(2)+" MW",0],["+10% 속도 동력",`${p1.mw.toFixed(2)} MW (+${Math.round((p1.mw/p0.mw-1)*100)}%)`,1]]; }
      if(s===4){ const t=trip(S.v5,0); return [["항해 시간",t.days.toFixed(1)+"일",0],["필요 연료 (예시)",num(t.fuelT)+"톤",1]]; }
      if(s===5){ const t=trip(S.v6,S.hi); return [["총 비용 (예시)",num(t.tot)+"백만 원",1],["항해 일수",t.days.toFixed(1)+"일",0]]; }
      const p=partsR(S.v7), need=p.mw*(S.rough?1.35:1), maxP=6.5;
      return [["필요 동력",need.toFixed(1)+" MW",1],["엔진 한계",`${maxP} MW${need>maxP?" 초과!":""}`,need>maxP?1:0]];
    },
    steps:[
      {n:"저항 합치기",k:"직접 해보기",h:"배가 이겨야 할 저항은 세 가지예요",
       b:`<p><b>총저항 = 마찰저항 + 조파저항 + 그 밖의 저항(형상·공기)</b>이에요. 100m 예시 배의 속도를 바꿔 비중을 보세요.</p>`,
       c:S=>{
         const p=partsR(S.v1);
         return ctl(range("배 속도","v1",S.v1,8,22,1,S.v1+"노트","느리게","빠르게"))+
         `<p>마찰 <b>${num(p.rf)}</b> + 조파 <b>${num(p.rw)}</b> + 기타 <b>${num(p.ro)}</b> = 총 <b>${num(p.rt)} kN</b>이에요. ${S.v1<=13?"느릴 때는 마찰저항이 대부분이에요.":"빨라질수록 조파저항 비중이 확 커져요."}</p>`;
       },
       r:`각 저항을 따로 구해 더하면 어느 저항부터 줄여야 효과가 큰지 바로 보여요.`,
       scene:S=>{
         const p=partsR(S.v1), sc=165/partsR(22).rt;
         const b=part("ship2Boat","ship",-150,10,{w:220,d:138,len:.78,wv:Math.min(1.2,p.f*2.2),wl:Math.min(1.5,2*Math.PI*p.f*p.f)});
         const r1=part("bar","rf",75,80,{w:50,d:46,h:Math.max(8,p.rf*sc),m:"sun",grow:1});
         const r2=part("bar","rw",170,0,{w:50,d:46,h:Math.max(8,p.rw*sc),m:"bad",grow:1});
         const r3=part("bar","rt",265,-80,{w:56,d:50,h:Math.max(10,p.rt*sc),m:"acc",grow:1});
         return {B:[b,r1,r2,r3],L:[under(b,S.v1+"노트"),under(r1,"마찰",{tone:"sun"}),above(r2,"조파",{tone:"bad"}),above(r3,`총 ${num(p.rt)}kN`)],V:[[265,-80,180]]};
       }},
      {n:"저항 곡선",k:"직접 해보기",h:"속도를 올리면 총저항 그래프가 휘어요",
       b:`<p>노란 선은 마찰저항, 주황 선은 조파저항, 청록 선은 둘을 합친 <b>총저항 곡선</b>이에요. 속도를 올려 점이 올라가는 모습을 보세요.</p>`,
       c:S=>{
         const p=partsR(S.v2);
         return ctl(range("배 속도","v2",S.v2,6,24,1,S.v2+"노트","6노트","24노트"))+
         `<p>${S.v2}노트에서 총저항은 <b>${num(p.rt)} kN</b>이에요. ${S.v2>=19?"조파저항이 가팔라지며 총저항이 벽처럼 치솟아요.":"아직 마찰저항이 부드럽게 올라가는 구간이에요."}</p>`;
       },
       scene:S=>{
         const p=partsR(S.v2), nx=(S.v2-6)/18, ny=p.rt/partsR(24).rt;
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.78,wv:Math.min(1.25,p.f*2.3),wl:Math.min(1.5,2*Math.PI*p.f*p.f)});
         const g=part("ship2Curve","gr",165,-10,{pts:rCurve,pts2:fCurve,pts3:wCurve,dot:[nx,ny],xl:"속도",yl:"저항",hdr:`${num(p.rt)} kN`,st:S.v2>=19?"bad":S.v2>=15?"busy":"ok"});
         return {B:[b,g],L:[under(b,`${S.v2}노트 · Fr ${p.f.toFixed(2)}`),above(g,"총저항 = 마찰+조파+기타",{tone:S.v2>=19?"bad":"sun"})]};
       }},
      {n:"필요 동력",k:"직접 해보기",h:"동력은 저항에 속도를 한 번 더 곱해요",
       b:`<p>배를 미는 데 필요한 <b>유효동력</b>은 <b>총저항 × 속도</b>예요. 저항이 속도 제곱으로 커지니, 동력은 대략 <b>속도의 세제곱</b>으로 뛰어요.</p>`,
       c:S=>{
         const p=partsR(S.v3);
         return ctl(range("배 속도","v3",S.v3,6,24,1,`${S.v3}노트 (${p.v.toFixed(1)} m/s)`,"6노트","24노트"))+
         `<p>${num(p.rt)} kN × ${p.v.toFixed(1)} m/s = <b>${p.mw.toFixed(2)} MW</b>예요. 속도가 두 배면 동력은 <b>8배 이상</b> 필요해져요.</p>`;
       },
       r:`실제 엔진은 프로펠러와 축에서 손실이 생겨 유효동력보다 더 큰 출력이 필요해요.`,
       scene:S=>{
         const p=partsR(S.v3), nx=(S.v3-6)/18, ny=p.mw/partsR(24).mw;
         const b=part("ship2Boat","ship",-130,10,{w:240,d:146,len:.78,wv:Math.min(1.25,p.f*2.3),wl:Math.min(1.5,2*Math.PI*p.f*p.f)});
         const g=part("ship2Curve","gr",165,-10,{pts:pCurve,dot:[nx,ny],band:[0.72,1],xl:"속도",yl:"동력",hdr:`${p.mw.toFixed(1)} MW`,st:S.v3>=19?"bad":"ok"});
         return {B:[b,g],L:[under(b,`속도 ${S.v3}노트`),above(g,"동력 ≈ 속도³ 곡선",{tone:S.v3>=19?"bad":"sun"})]};
       }},
      {n:"10%의 차이",k:"직접 해보기",h:"속도를 10% 올리면 동력은 약 33% 늘어요",
       b:`<p>1.1³ ≈ <b>1.331</b>이에요. 속도를 10%만 올려도 필요한 동력이 얼마나 뛰는지 확인해 보세요.</p>`,
       c:S=>{
         const b=BASES[S.bs], p0=partsR(b), p1=partsR(b*1.1), inc=Math.round((p1.mw/p0.mw-1)*100);
         return ctl(picks("기준 속도","bs",BASES.map(v=>v+"노트"),S.bs)+picks("비교","up",["기준 그대로","10% 빠르게"],S.up))+
         `<p>${b} → ${(b*1.1).toFixed(1)}노트로 올리면 동력이 약 <b>${inc}%</b> 늘어요.${inc>38?" 조파저항 탓에 33%보다 더 뛰어요.":""}</p>`;
       },
       r:`반대로 속도를 10% 줄이면 동력은 약 27% 줄어요.`,
       scene:S=>{
         const b=BASES[S.bs], p0=partsR(b), p1=partsR(b*1.1), mx=p1.mw;
         const ship=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.78,wv:Math.min(1.2,(S.up?p1.f:p0.f)*2.2),wl:Math.min(1.5,2*Math.PI*(S.up?p1.f:p0.f)**2)});
         const c0=part("bar","b0",105,45,{h:Math.max(16,p0.mw/mx*150),m:"acc",grow:1});
         const c1=part("bar","b1",230,-45,{h:150,m:S.up?"bad":"steel",grow:1});
         return {B:[ship,c0,c1],L:[under(ship,S.up?`${(b*1.1).toFixed(1)}노트 (+10%)`:`${b}노트`),under(c0,`${p0.mw.toFixed(2)} MW`),above(c1,`+${Math.round((p1.mw/p0.mw-1)*100)}%`,{tone:S.up?"bad":"mute"})],V:[[230,-45,180]]};
       }},
      {n:"느린 항해",k:"직접 해보기",h:"조금 천천히 가면 연료가 확 줄어요",
       b:`<p>1,000해리(약 1,852km)를 달릴 때 연료 소비를 비교해요. 천천히 가면 시간은 길어지지만 총 연료는 크게 줄어요.</p>`,
       c:S=>{
         const t=trip(S.v5,0), t20=trip(20,0);
         return ctl(range("항해 속도","v5",S.v5,10,22,1,S.v5+"노트","느리게","빠르게"))+
         `<p>걸리는 시간 <b>${t.days.toFixed(1)}일</b>, 연료 약 <b>${num(t.fuelT)}톤</b>이에요. 20노트(${num(t20.fuelT)}톤)보다 ${S.v5<20?`연료를 <b>${Math.round((1-t.fuelT/t20.fuelT)*100)}%</b> 아껴요.`:S.v5===20?"기준 속도예요.":"연료가 훨씬 더 들어요."}</p>`;
       },
       r:`해운사들이 연료비와 탄소 배출을 줄이려 속도를 낮춰 가는 방법을 감속 운항(슬로 스티밍)이라고 해요.`,
       scene:S=>{
         const t=trip(S.v5,0), ship=part("ship2Boat","ship",-130,10,{w:230,d:142,len:.78,wv:Math.min(1.2,t.p.f*2.2)});
         const ck=part("clock","ck",95,55,{t:Math.min(.98,t.days/5),w:76,d:76,h:88});
         const fl=part("bar","fl",230,-45,{h:Math.max(14,Math.min(175,t.fuelT/trip(22,0).fuelT*165)),m:S.v5>=19?"bad":S.v5<=14?"green":"sun",grow:1});
         return {B:[ship,ck,fl],L:[under(ship,S.v5+"노트"),under(ck,`${t.days.toFixed(1)}일`),above(fl,`연료 ${num(t.fuelT)}톤`,{tone:S.v5>=19?"bad":"sun"})],V:[[230,-45,185]]};
       }},
      {n:"가장 싼 속도",k:"직접 해보기",h:"같은 짐을 가장 싸게 옮기는 속도 찾기",
       b:`<p>빠르면 <b>연료비</b>가 뛰고, 너무 느리면 항해가 길어져 <b>고정비</b>가 쌓여요. 바닥점을 찾아보세요.</p>`,
       c:S=>{
         const t=trip(S.v6,S.hi), all=seq(17,i=>trip(6+i,S.hi).tot), bestKt=6+all.indexOf(Math.min(...all));
         return ctl(range("항해 속도","v6",S.v6,6,22,1,S.v6+"노트","6노트","22노트")+picks("기름값","hi",["보통 유가","비싼 유가"],S.hi))+
         `<p>총비용 <b>${num(t.tot)}백만 원</b>(예시). ${Math.abs(S.v6-bestKt)<=1?`<b>가장 싼 경제 속도(${bestKt}노트)</b>예요!`:`가장 싼 속도는 약 ${bestKt}노트예요.`}</p>`;
       },
       r:`기름값이 오르면 경제 속도가 더 느려지고, 바쁠 때는 속도를 높여요.`,
       scene:S=>{
         const t=trip(S.v6,S.hi), pts=costCurve(S.hi), nx=(S.v6-6)/16, ny=pts[S.v6-6][1];
         const g=part("ship2Curve","gr",-120,0,{w:220,d:58,h:156,pts,dot:[nx,ny],xl:"속도",yl:"총비용",hdr:`${num(t.tot)}백만 원`,st:ny<.58?"ok":ny<.78?"busy":"bad"});
         const b1=part("bar","fc",110,45,{h:Math.max(10,Math.min(165,t.fCost*.65)),m:"bad",grow:1});
         const b2=part("bar","fx",235,-45,{h:Math.max(10,Math.min(165,t.fixCost*.65)),m:"acc",grow:1});
         return {B:[g,b1,b2],L:[under(g,"U자형 총비용 곡선"),under(b1,`연료 ${num(t.fCost)}`,{tone:"bad"}),above(b2,`고정 ${num(t.fixCost)}`)],V:[[235,-45,180]]};
       }},
      {n:"엔진 한계",k:"직접 해보기",h:"엔진이 낼 수 있는 힘에는 끝이 있어요",
       b:`<p>엔진 유효동력 한계는 <b>6.5 MW</b>(예시)예요. 거친 파도나 따개비로 저항이 35% 늘면 어떻게 될까요?</p>`,
       c:S=>{
         const p=partsR(S.v7), need=p.mw*(S.rough?1.35:1), over=need>6.5;
         return ctl(range("목표 속도","v7",S.v7,12,22,1,S.v7+"노트","12노트","22노트")+picks("바다와 선체","rough",["잔잔·깨끗함","거친 파도·따개비"],S.rough))+
         `<p>필요 동력 <b>${need.toFixed(1)} MW</b>. ${over?"<b>한계(6.5 MW) 초과!</b> 속도를 줄여야 해요.":"한계 안에서 안전하게 낼 수 있어요."}</p>`;
       },
       r:`악천후에도 정시에 맞추려 출력에 여유(씨 마진)를 두고 엔진을 골라요.`,
       scene:S=>{
         const k=S.rough?1.35:1, mx=partsR(22).mw*1.35, pts=seq(21,i=>{ const v=12+i/20*10; return [i/20,Math.min(1,partsR(v).mw*k/mx)]; });
         const p=partsR(S.v7), need=p.mw*k, over=need>6.5;
         const b=part("ship2Boat","ship",-130,10,{w:235,d:144,len:.78,wv:Math.min(1.2,p.f*2.2),sea:S.rough?.85:0,foul:S.rough?2:0});
         const g=part("ship2Curve","gr",165,-10,{pts,dot:[(S.v7-12)/10,Math.min(1,need/mx)],lim:6.5/mx,xl:"속도",yl:"동력",hdr:`${need.toFixed(1)} / 6.5 MW`,st:over?"bad":"ok"});
         return {B:[b,g],L:[under(b,S.rough?"저항 +35% 상태":"좋은 조건"),above(g,over?"엔진 한계 초과!":"운항 가능",{tone:over?"bad":"ok"})]};
       }}
    ]
  };
})();

/* ═════════ 5. 파도 속 흔들림 (SEAMOTION) ═════════ */
const SEAMOTION=(()=>{
  const G=9.81, EX_C="작은 모형으로 계산한 예시이며 배마다 달라요.";
  const rollT=(B,gm)=>2*Math.PI*(0.38*B)/Math.sqrt(G*gm); // Tr ≈ 2π k_x / √(g GM)
  const rao=(Tr,Tw,z)=>{ const r=Tr/Tw; return 1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(2*z*r,2)); };
  const DAMP=[["장치 없음",0.09,"물 마찰만 있어 공명 때 아주 크게 기울어요."],["빌지 킬",0.17,"선체 아래 모서리 판이 물을 저어 흔들림을 줄여요."],["안정 날개",0.32,"달리는 물 힘을 받아 기울어지는 반대쪽으로 밀어 줘요."]];
  const DIRS=[["정면 파도 (선수파)",0,4,"앞뒤 들썩임은 크지만 좌우 흔들림은 작아요."],["비스듬히 (45도)",1,11,"파도 방향을 비틀어 좌우 흔들림과 충격을 나눠요."],["옆면 파도 (횡파)",2,26,"파도가 옆구리를 바로 밀어 좌우로 가장 크게 흔들려요."]];
  const resCurve=z=>seq(25,i=>{ const tw=5+i/24*11; return [i/24,Math.min(1,rao(10,tw,z)/5.8)]; });
  const BEAMS=[14,20,28];
  // 7단계 대응: 원래 Tw=10s 횡파, 배 Tr=10s
  const encT=(dir,slow)=>dir===0?10:slow?12.2:7.8; // 비스듬히 틀면 조우 주기 이동(예시)
  return {
    id:"seakeeping",title:"파도 속 흔들림",sub:"파도 주기와 배의 흔들림 주기가 맞물리면 배가 크게 기울어요.",
    legend:EX_C,key:"횡동요 흔들림 주기 고유 주기 공명 빌지 킬 안정 날개 파장 파도 방향",
    init:()=>({step:0,gm:1.5,bi:1,tw:10,fin:0,ftw:10,wlen:100,dir:2,hd:0,sp:0,sf:0}),
    goals:[["배의 흔들림 주기 Tr",0],["GM과 흔들림 빠르기",1],["파도와 맞물리는 공명",2],["빌지 킬과 안정 날개",3],["배 길이와 파장",4],["파도 방향과 공명 회피",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["흔들림 이름","횡동요 (롤링)",0],["주기 뜻","한 번 왕복 시간",1]];
      if(s===1){ const B=BEAMS[S.bi], tr=rollT(B,S.gm); return [["GM / 배 폭",`${S.gm.toFixed(1)}m / ${B}m`,0],["흔들림 주기 Tr",tr.toFixed(1)+"초",1]]; }
      if(s===2){ const a=Math.min(34,5.5*rao(10,S.tw,0.09)); return [["파도 주기 Tw",S.tw.toFixed(1)+"초 (배 10초)",0],["기울기 (예시)",Math.round(a)+"°",1]]; }
      if(s===3){ const z=DAMP[S.fin][1], a=Math.min(34,5.5*rao(10,S.ftw,z)); return [["감쇠 장치",DAMP[S.fin][0],0],["기울기 (예시)",Math.round(a)+"°",1]]; }
      if(s===4){ const ratio=S.wlen/100; return [["파장 λ (배 100m)",S.wlen+"m",0],["λ ÷ L",ratio.toFixed(2),1]]; }
      if(s===5) return [["파도 방향",DIRS[S.dir][0].split(" ")[0],0],["좌우 기울기 (예시)",DIRS[S.dir][2]+"°",1]];
      const te=encT(S.hd,S.sp), z=S.sf?0.28:0.09, baseA=S.hd?4.0:5.5, a=Math.min(34,baseA*rao(10,te,z));
      return [["만나는 주기",te.toFixed(1)+"초 (배 10초)",0],["기울기 (예시)",`${Math.round(a)}°${a<12?" 안전!":" 위험"}`,1]];
    },
    steps:[
      {n:"흔들림 주기",k:"개념",h:"배마다 자기만의 흔들림 박자가 있어요",
       b:`<p>그네를 한 번 밀고 놓으면 자기 박자대로 왕복해요. 배도 옆으로 기울었다 돌아오는 <b>흔들림 주기(T<sub>r</sub>)</b>가 있어요.</p><p><b>T<sub>r</sub> ≈ 2π × √(관성 ÷ 복원력)</b>으로, 무게가 넓게 퍼질수록 느리고 복원력이 클수록 빨라요.</p>`,
       r:`배가 좌우로 흔들리는 움직임을 횡동요(롤링)라고 해요. 승객 멀미와 화물 안전에 가장 큰 영향을 줘요.`,
       scene:()=>{
         const r=part("ship2Roll","rl",-60,10,{ang:14,wslope:5,gm:1,st:"busy"});
         const c=part("clock","ck",165,0,{t:.35,w:84,d:84,h:96});
         return {B:[r,c],L:[under(r,"관성 ÷ 복원력 → 고유 주기"),above(c,"왕복 시간 Tr",{tone:"sun"})]};
       }},
      {n:"GM과 주기",k:"직접 해보기",h:"GM이 크면 주기가 짧고 뻣뻣해요",
       b:`<p>메타센터 높이 <b>GM</b>이 복원력이에요. GM과 배 폭을 바꾸며 흔들림 주기를 보세요.</p>`,
       c:S=>{
         const B=BEAMS[S.bi], tr=rollT(B,S.gm);
         return ctl(range("메타센터 높이 GM","gm",S.gm,0.5,4.0,0.5,S.gm.toFixed(1)+"m","작음","큼")+picks("배 폭 B","bi",BEAMS.map(v=>v+"m"),S.bi))+
         `<p>주기 T<sub>r</sub> ≈ <b>${tr.toFixed(1)}초</b>. ${tr<8?"짧고 홱홱 흔들려 멀미가 심해요.":tr>15?"느긋하지만 복원 여유가 작아요.":"안정감과 승차감이 균형 잡혀요."}</p>`;
       },
       r:`여객선은 승차감을 위해 주기를 길게, 화물선은 안전 여유 있게 잡아요.`,
       scene:S=>{
         const B=BEAMS[S.bi], tr=rollT(B,S.gm), gIdx=S.gm<1.2?0:S.gm>2.6?2:1;
         const r=part("ship2Roll","rl",-115,10,{ang:gIdx===0?18:gIdx===2?7:12,gm:gIdx,st:tr<8||tr>16?"busy":"ok"});
         const bar=part("bar","tb",155,10,{h:Math.max(16,Math.min(175,tr*7.2)),m:tr<8?"bad":tr>16?"sun":"acc",grow:1});
         return {B:[r,bar],L:[under(r,gIdx===2?"GM 큼 · 뻣뻣함":gIdx===0?"GM 작음 · 느긋함":"적당한 GM"),above(bar,`주기 ${tr.toFixed(1)}초`,{tone:tr<8?"bad":"sun"})],V:[[155,10,185]]};
       }},
      {n:"공명",k:"직접 해보기",h:"파도 주기와 맞으면 흔들림이 커져요",
       b:`<p>그네가 돌아올 때마다 맞춰 밀면 점점 높이 올라가요. 배의 주기(<b>10초</b>)와 <b>파도 주기</b>가 같아지면 <b>공명</b>으로 크게 기울어요.</p>`,
       c:S=>{
         const a=Math.min(34,5.5*rao(10,S.tw,0.09)), near=Math.abs(S.tw-10)<=1.2;
         return ctl(range("파도 주기 Tw","tw",S.tw,5,16,0.5,S.tw.toFixed(1)+"초","5초 (짧은 파도)","16초 (긴 너울)"))+
         `<p>예시 기울기 <b>${Math.round(a)}°</b>예요. ${near?"<b>공명 구간!</b> 파도가 흔들림 박자에 딱 맞아 기울기가 몇 배로 커졌어요.":"파도 주기가 배 주기(10초)와 달라 흔들림이 작아요."}</p>`;
       },
       r:`작은 파도라도 주기가 배의 고유 주기와 맞물리면 위험할 만큼 크게 기울 수 있어요.`,
       scene:S=>{
         const amp=rao(10,S.tw,0.09), a=Math.min(34,5.5*amp), nx=(S.tw-5)/11, ny=Math.min(1,amp/5.8);
         const r=part("ship2Roll","rl",-125,10,{ang:a,wslope:6,st:a>20?"bad":a>12?"busy":"ok"});
         const g=part("ship2Curve","gr",165,-10,{pts:resCurve(0.09),dot:[nx,ny],band:[0.38,0.54],xl:"파도 주기",yl:"흔들림",hdr:`기울기 ${Math.round(a)}°`,st:a>20?"bad":"ok"});
         return {B:[r,g],L:[under(r,a>20?"공명 위험!":`파도 ${S.tw.toFixed(1)}초`,{tone:a>20?"bad":"mute"}),above(g,"공명 곡선 (Tr 10초)",{tone:a>20?"bad":"sun"})]};
       }},
      {n:"흔들림 줄이기",k:"직접 해보기",h:"빌지 킬과 안정 날개가 버텨 줘요",
       b:`<p>공명 파도(10초)에서도 흔들림을 줄이는 <b>빌지 킬</b>과 <b>안정 날개</b>를 켜 보세요.</p>`,
       c:S=>{
         const [nm,z,desc]=DAMP[S.fin], a=Math.min(34,5.5*rao(10,S.ftw,z));
         return ctl(picks("감쇠 장치","fin",DAMP.map(x=>x[0]),S.fin)+range("파도 주기 Tw","ftw",S.ftw,6,14,0.5,S.ftw.toFixed(1)+"초","6초","14초"))+
         `<p>기울기 예시 <b>${Math.round(a)}°</b>. ${desc}</p>`;
       },
       r:`빌지 킬은 멈춰도 작동하고, 안정 날개는 달릴 때 효과가 커요.`,
       scene:S=>{
         const z=DAMP[S.fin][1], amp=rao(10,S.ftw,z), a=Math.min(34,5.5*amp), nx=(S.ftw-5)/11, ny=Math.min(1,amp/5.8);
         const r=part("ship2Roll","rl",-125,10,{ang:a,wslope:6,fin:S.fin,st:a>20?"bad":a>12?"busy":"ok"});
         const g=part("ship2Curve","gr",165,-10,{pts:resCurve(z),pts2:resCurve(0.09),dot:[nx,ny],xl:"파도 주기",yl:"흔들림",hdr:`${Math.round(a)}°`,st:a>20?"bad":a>12?"busy":"ok"});
         return {B:[r,g],L:[under(r,DAMP[S.fin][0],{tone:S.fin?"ok":"bad"}),above(g,S.fin?"봉우리가 낮아졌어요":"감쇠 없음",{tone:S.fin?"ok":"bad"})]};
       }},
      {n:"배와 파장",k:"직접 해보기",h:"파장이 배 길이와 비슷할 때 가장 힘들어요",
       b:`<p>길이가 <b>100m</b>인 배가 정면 파도를 맞고 있어요. 파도 마루 사이 거리(<b>파장 λ</b>)를 바꾸며 배가 어떻게 들썩이는지 보세요.</p>`,
       c:S=>{
         const r=S.wlen/100, stress=Math.round(100*Math.exp(-Math.pow((r-1)/0.45,2)));
         return ctl(range("파장 λ","wlen",S.wlen,30,220,10,S.wlen+"m","30m (잔파도)","220m (긴 너울)"))+
         `<p>파장 ÷ 배 길이 = <b>${r.toFixed(2)}</b>. ${r<0.65?"배가 파도 여러 개 위에 걸쳐 거의 안 들썩여요.":r>1.4?"아주 긴 너울이라 배 전체가 부드럽게 오르내려요.":"<b>배 길이와 파장이 비슷해</b> 앞뒤 들썩임과 선체 휘어짐이 가장 커요."}</p>`;
       },
       r:`파장이 배 길이와 같을 때 가운데만 떠 있거나 양끝만 떠 있어 선체에 가장 큰 굽힘 힘이 걸려요.`,
       scene:S=>{
         const r=S.wlen/100, stress=Math.round(100*Math.exp(-Math.pow((r-1)/0.45,2)));
         const b=part("ship2Boat","ship",-115,10,{w:245,d:150,len:.78,sea:.95,wdir:0,wlen:r,wv:.35});
         const bar=part("bar","st",185,10,{h:Math.max(16,stress*1.65),m:stress>70?"bad":stress>40?"sun":"green",grow:1});
         return {B:[b,bar],L:[under(b,`배 100m · 파장 ${S.wlen}m`),above(bar,stress>70?"들썩임·굽힘 최대":"부담 적음",{tone:stress>70?"bad":stress>40?"sun":"ok"})],V:[[185,10,180]]};
       }},
      {n:"파도 방향",k:"직접 해보기",h:"파도를 어느 쪽으로 맞느냐가 달라요",
       b:`<p>같은 파도라도 배의 방향에 따라 흔들림이 크게 달라져요. 정면, 비스듬히, 옆면 세 방향을 비교해 보세요.</p>`,
       c:S=>{
         const [nm,,ang,desc]=DIRS[S.dir];
         return ctl(picks("파도를 맞는 방향","dir",DIRS.map(x=>x[0].split(" ")[0]),S.dir))+
         `<p><b>${nm}</b>: 좌우 기울기 예시 <b>${ang}°</b>. ${desc}</p>`;
       },
       r:`실제 항해에서는 횡파를 오래 맞지 않도록 항로를 비스듬히 잡는 일이 많아요.`,
       scene:S=>{
         const [nm,wd,ang]=DIRS[S.dir];
         const b=part("ship2Boat","ship",-130,10,{w:235,d:146,len:.76,sea:.9,wdir:wd,wlen:.9,wv:.3});
         const r=part("ship2Roll","rl",155,10,{ang,wslope:wd===2?7:wd===1?4:1,st:ang>20?"bad":ang>10?"busy":"ok"});
         return {B:[b,r],L:[under(b,nm),above(r,`좌우 기울기 ${ang}°`,{tone:ang>20?"bad":ang>10?"busy":"ok"})]};
       }},
      {n:"항해 대응",k:"직접 해보기",h:"공명이 올 때 선장은 어떻게 피할까요?",
       b:`<p>배 주기 <b>10초</b>에 딱 맞는 <b>10초 옆면 파도</b>가 왔어요! 방향·속도·날개를 바꿔 안전하게 만드세요.</p>`,
       c:S=>{
         const te=encT(S.hd,S.sp), z=S.sf?0.28:0.09, baseA=S.hd?4.0:5.5, a=Math.min(34,baseA*rao(10,te,z));
         return ctl(picks("파도 방향","hd",["옆면 그대로","비스듬히 틀기"],S.hd)+picks("속도","sp",["14노트 유지","8노트로 줄이기"],S.sp)+picks("안정 날개","sf",["끄기","켜기"],S.sf))+
         `<p>만나는 주기 <b>${te.toFixed(1)}초</b>, 기울기 <b>${Math.round(a)}°</b>. ${a<12?"<b>안전해요!</b> 주기를 어긋나게 해 공명을 피했어요.":"방향을 틀거나 안정 날개를 켜 보세요."}</p>`;
       },
       scene:S=>{
         const te=encT(S.hd,S.sp), z=S.sf?0.28:0.09, baseA=S.hd?4.0:5.5, a=Math.min(34,baseA*rao(10,te,z));
         const b=part("ship2Boat","ship",-130,10,{w:235,d:146,len:.76,sea:.9,wdir:S.hd?1:2,wlen:.95,wv:S.sp?.2:.45});
         const r=part("ship2Roll","rl",155,10,{ang:a,wslope:S.hd?4:7,fin:S.sf?2:0,st:a<12?"ok":a<20?"busy":"bad"});
         return {B:[b,r],L:[under(b,S.hd?"비스듬히 항해":"옆면 파도"),above(r,a<12?`안전 (${Math.round(a)}°)`:`위험 (${Math.round(a)}°)`,{tone:a<12?"ok":"bad"})]};
       }}
    ]
  };
})();
