"use strict";
/* ═════════ 1장 불로 물을 밀기: 새 부품 3종 ═════════ */
{
  const q=v=>v.toFixed(1);
  const mix=(a,b,t)=>{ const k=Math.max(0,Math.min(1,t)); return `rgb(${Math.round(a[0]+(b[0]-a[0])*k)},${Math.round(a[1]+(b[1]-a[1])*k)},${Math.round(a[2]+(b[2]-a[2])*k)})`; };
  const wallMat=t=>[mix([172,194,214],[238,168,118],t),mix([124,152,180],[208,124,74],t),mix([92,118,146],[168,88,48],t)];
  const BRICK=["#d48366","#b15a3e","#833e29"], COPPER=["#e6b186","#c5814f","#965b33"], IRON=["#7a8899","#515e6e","#38424f"], WATER=["#8dd0f0","#4a9fd4","#3176a6"], WOOD=["#dcb786","#b78b56","#8a6337"];

  // 1) 보일러·화덕: heat(불 0~1), lvl(수위 0~1), stm(증기 0~1), lid(뚜껑 들림 0~1), vlv(안전 밸브 열림 0~1)
  ART.industry1Boiler=(w,d,h,o)=>{
    const heat=o.heat??.7, lvl=o.lvl??.48, stm=o.stm??heat, lid=o.lid||0, vlv=o.vlv||0, bad=o.st==="bad";
    const bh=h*.34, r=Math.min(w,d)*.41, cx=w*.52, cy=d*.52, th=h*.44;
    let s=cube(w*.04,d*.06,0,w*.92,d*.88,bh,BRICK);
    // 벽돌 줄무늬
    s+=line([[w*.04,d*.94,bh*.5],[w*.96,d*.94,bh*.5]],"rgba(60,24,12,.35)",1.2);
    s+=line([[w*.96,d*.94,bh*.5],[w*.96,d*.06,bh*.5]],"rgba(60,24,12,.35)",1.2);
    // 아궁이 구멍과 불꽃
    const Y=d*.94;
    s+=onF(w*.24,2,w*.52,bh*.78,Y,"#231b18",'class="k"');
    if(heat>.04){
      const fh=bh*(.28+.48*heat);
      s+=pg([[w*.3,Y,3],[w*.38,Y,3+fh*.8],[w*.5,Y,3+fh],[w*.62,Y,3+fh*.75],[w*.7,Y,3]],"#ef5b2d",NOL);
      s+=pg([[w*.38,Y,3],[w*.5,Y,3+fh*.68],[w*.62,Y,3]],"#ffd35c",NOL);
    }
    // 굴뚝
    s+=cyl(w*.2,d*.22,bh,w*.09,h*.56,IRON);
    if(heat>.2){
      const [sx,sy]=P(w*.2,d*.22,bh+h*.56+10);
      s+=`<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="${q(5+heat*4)}" style="fill:rgba(170,178,190,.55)"/><circle class="n" cx="${q(sx+7)}" cy="${q(sy-9)}" r="${q(4+heat*3)}" style="fill:rgba(170,178,190,.38)"/>`;
    }
    // 보일러 탱크 본체
    s+=cyl(cx,cy,bh,r,th,bad?MAT.bad:COPPER);
    // 앞면 단면 창 (물과 수증기, 원기둥 앞벽 중앙에 맞춤)
    const [a,b]=P(cx,cy,bh), rx=r*RX*.72, ry=r*RY, wy=b+ry*.62, wh=th*.72, wl=wh*Math.max(.08,Math.min(.88,lvl));
    s+=`<rect x="${q(a-rx*.54)}" y="${q(wy-wh)}" width="${q(rx*1.08)}" height="${q(wh)}" rx="4" style="fill:#233044;stroke:var(--line-art,#23211d);stroke-width:1.4"/>`;
    s+=`<rect class="n" x="${q(a-rx*.48)}" y="${q(wy-wl)}" width="${q(rx*.96)}" height="${q(wl)}" rx="2" style="fill:#4ea6db"/>`;
    if(stm>.05){
      const sh=wh-wl;
      s+=`<rect class="n" x="${q(a-rx*.48)}" y="${q(wy-wh+1)}" width="${q(rx*.96)}" height="${q(Math.max(2,sh))}" style="fill:rgba(255,244,218,${(.2+.62*stm).toFixed(2)})"/>`;
      for(let i=0;i<3;i++) s+=`<circle class="n" cx="${q(a+(i-1)*rx*.28)}" cy="${q(wy-wl-sh*(.35+(i%2)*.28))}" r="${q(2.2+stm*2.2)}" style="fill:rgba(255,255,255,.85)"/>`;
    }
    // 뚜껑 들썩임
    const topZ=bh+th;
    if(lid>0){
      const lift=lid*15;
      if(lid>.15) for(const dx of [-10,0,10]){
        const [px,py]=P(cx+dx,cy,topZ+lift*.5);
        s+=`<circle class="n" cx="${q(px)}" cy="${q(py)}" r="${q(3.2+lid*2.5)}" style="fill:rgba(255,255,255,.82)"/>`;
      }
      s+=cyl(cx,cy,topZ+lift,r*.78,6,MAT.sun)+cyl(cx,cy,topZ+lift+6,r*.18,7,IRON);
    }else if(vlv>0){
      // 안전 밸브 레버 + 김 뿜기
      const open=vlv>.5?1:0, ang=open?.42:.04;
      s+=cyl(cx,cy,topZ,r*.24,9,IRON);
      s+=line([[cx-r*.3,cy,topZ+9],[cx+r*.55,cy,topZ+9+Math.sin(ang)*22]],"var(--line-art,#23211d)",3.2);
      s+=cyl(cx+r*.5,cy,topZ+3+Math.sin(ang)*20,5.5,9,MAT.sun);
      if(open){
        const [vx,vy]=P(cx,cy,topZ+15);
        for(let i=0;i<4;i++) s+=`<circle class="n" cx="${q(vx+(i-1.5)*6)}" cy="${q(vy-8-i*7)}" r="${q(4.5+i*1.8)}" style="fill:rgba(255,255,255,.85)"/>`;
      }
    }else{
      s+=cyl(cx,cy,topZ,r*.32,7,IRON);
    }
    if(bad) s+=ico("x","S",cx,cy,topZ*.72,38,"#ff6b57",4.2);
    return s;
  };
  SIZE.industry1Boiler=[116,102,130];

  // 2) 단면 실린더·분리 응축기: kind("cyl"|"cond"), pist(0~1), wall(0~1), fill("steam"|"vac"|"cool"|"air"), topfill, dbl(0|1), push(-1|0|1|2), spray(0~1), wloss(0~1)
  ART.industry1Cyl=(w,d,h,o)=>{
    const cx=w/2, cy=d/2;
    if(o.kind==="cond"){
      const tw=w*.88, td=d*.88, th=h*.66, ox=w*.06, oy=d*.06;
      let s=cube(ox,oy,0,tw,td,6,IRON);
      // 차가운 물통 뒷벽 + 물 + 내부 구리 응축실
      s+=onT(ox+4,oy+4,tw-8,td-8,th*.82,"rgba(110,192,235,.38)",NOL);
      s+=cyl(cx,cy,8,w*.22,th*.68,COPPER);
      // 찬물 분사 방울
      const [a,b]=P(cx,cy,8+th*.34), ry2=w*.22*RY;
      s+=`<rect x="${q(a-11)}" y="${q(b+ry2*.45-16)}" width="22" height="32" rx="3" style="fill:#2a6088;stroke:var(--line-art,#23211d);stroke-width:1.2"/>`;
      for(let i=0;i<4;i++) s+=`<circle class="n" cx="${q(a+(i%2?4:-4))}" cy="${q(b+ry2*.45-9+i*6)}" r="2.3" style="fill:#a7e3ff"/>`;
      // 앞면 반투명 물벽
      s+=onF(ox,6,tw,th*.78,oy+td,"rgba(90,178,228,.32)",'class="k"');
      s+=onR(oy,6,td,th*.78,ox+tw,"rgba(60,145,198,.38)",'class="k"');
      s+=line([[ox,oy+td,6+th*.78],[ox+tw,oy+td,6+th*.78],[ox+tw,oy,6+th*.78]],"#3176a6",1.8);
      // 위쪽 증기 입구관
      s+=cyl(cx,cy,8+th*.68,w*.09,h*.22,IRON);
      return s;
    }
    const r=Math.min(w,d)*.39, ch=h*.68, wall=o.wall??.8, wm=wallMat(wall);
    const pist=Math.max(.08,Math.min(.88,o.pist??.5));
    const dbl=o.dbl||0, fill=o.fill||"steam", topf=o.topfill||"air", push=o.push||0, spray=o.spray||0, wloss=o.wloss||0;
    const [a,b]=P(cx,cy,0), rx=r*RX, ry=r*RY;
    let s=cyl(cx,cy,0,r*1.12,8,IRON);
    // 실린더 외벽 본체
    s+=cyl(cx,cy,8,r,ch,wm);
    // 앞면 단면 절개창 (원기둥 앞벽 중앙에 맞춤)
    const cw=rx*1.12, y0=b-8+ry*.72, y1=b-8-ch+ry*.88, yp=y0-4-pist*(y0-y1-16);
    const colOf=f=>f==="steam"?"rgba(255,232,176,.92)":f==="vac"?"#253048":f==="cool"?"#58a9d6":"#dde6ef";
    s+=`<rect x="${q(a-cw/2)}" y="${q(y1)}" width="${q(cw)}" height="${q(y0-y1)}" rx="3" style="fill:${colOf(dbl?topf:"air")};stroke:var(--line-art,#23211d);stroke-width:1.5"/>`;
    // 피스톤 아래 공간 채우기
    s+=`<rect class="n" x="${q(a-cw/2+1.2)}" y="${q(yp)}" width="${q(cw-2.4)}" height="${q(Math.max(2,y0-yp-1))}" style="fill:${colOf(fill)}"/>`;
    // 수증기 알갱이 또는 찬물 분사
    if(fill==="steam"){
      for(let i=0;i<4;i++) s+=`<circle class="n" cx="${q(a+(i-1.5)*cw*.2)}" cy="${q(y0-(y0-yp)*(.28+(i%2)*.35))}" r="3" style="fill:rgba(255,255,255,.85)"/>`;
    }
    if(dbl&&topf==="steam"){
      for(let i=0;i<3;i++) s+=`<circle class="n" cx="${q(a+(i-1)*cw*.22)}" cy="${q(y1+(yp-y1)*(.35+(i%2)*.25))}" r="2.8" style="fill:rgba(255,255,255,.85)"/>`;
    }
    if(spray>.05){
      const ny=y0-10;
      for(let i=0;i<5;i++) s+=`<circle class="n" cx="${q(a-cw*.3+i*cw*.14)}" cy="${q(ny-6-Math.sin(i*.9)*14*spray)}" r="2.4" style="fill:#6dd0ff"/>`;
    }
    // 움직이는 피스톤 원판과 피스톤 막대
    s+=`<rect x="${q(a-cw/2+1)}" y="${q(yp-10)}" width="${q(cw-2)}" height="11" rx="2" style="fill:#d9a441;stroke:var(--line-art,#23211d);stroke-width:1.5"/>`;
    const rodEnd=Math.max(b-h+4,Math.min(b-8-ch-12,yp-44));
    s+=`<line x1="${q(a)}" y1="${q(yp-10)}" x2="${q(a)}" y2="${q(rodEnd)}" style="stroke:var(--line-art,#23211d);stroke-width:6.4;stroke-linecap:round"/><line x1="${q(a)}" y1="${q(yp-10)}" x2="${q(a)}" y2="${q(rodEnd)}" style="stroke:#cfd9e4;stroke-width:3;stroke-linecap:round"/>`;
    // 복동식 덮개 또는 개방형 윗테두리
    if(dbl) s+=cyl(cx,cy,8+ch,r*1.04,7,IRON);
    // 힘 화살표 (push: 1 위로, -1 대기압 아래로, 2 복동식)
    const arr=(x,y,dir,col)=>`<path class="i" d="M${q(x)} ${q(y+dir*14)}V${q(y-dir*8)}M${q(x-5)} ${q(y-dir*2)}L${q(x)} ${q(y-dir*8)}L${q(x+5)} ${q(y-dir*2)}" style="fill:none;stroke:${col};stroke-width:3"/>`;
    if(push===1) s+=arr(a-10,(y0+yp)/2,1,"#d95f18")+arr(a+10,(y0+yp)/2,1,"#d95f18");
    if(push===-1) s+=arr(a-10,y1-10,-1,"#2f6fb8")+arr(a+10,y1-10,-1,"#2f6fb8");
    if(push===2){
      if(fill==="steam") s+=arr(a,(y0+yp)/2,1,"#d95f18");
      else s+=arr(a,(y1+yp-10)/2,-1,"#d95f18");
    }
    // 벽면 열 손실 물결
    if(wloss>.15){
      const n=Math.ceil(wloss*3);
      for(let i=0;i<n;i++){
        const wy2=b-24-i*20;
        s+=`<path class="i" d="M${q(a+rx+4)} ${q(wy2)}q6-4 12 0t12 0" style="fill:none;stroke:#e05a3a;stroke-width:2.2;opacity:${(.35+.65*wloss).toFixed(2)}"/>`;
      }
    }
    return s;
  };
  SIZE.industry1Cyl=[104,104,150];

  // 3) 동력 전달 장치: kind("beam" 시소 막대 | "crank" 크랭크+플라이휠 | "gov" 원심 조속기)
  ART.industry1Drive=(w,d,h,o)=>{
    const kind=o.kind||"beam", cx=w/2, cy=d/2;
    if(kind==="beam"){
      const tilt=Math.max(-1,Math.min(1,o.tilt||0)), ang=tilt*.26, L=w*.42, pz=h*.72;
      const lx=cx-Math.cos(ang)*L, lz=pz-Math.sin(ang)*L, rx2=cx+Math.cos(ang)*L, rz=pz+Math.sin(ang)*L;
      // 중앙 석조 기둥
      let s=cube(cx-20,cy-18,0,40,36,pz-4,BRICK)+cyl(cx,cy,pz-4,12,8,IRON);
      // 양쪽 매달린 사슬과 펌프 막대
      s+=line([[lx,cy,lz],[lx,cy,14]],"#38424f",3.2);
      s+=line([[rx2,cy,rz],[rx2,cy,10]],"#38424f",3.2);
      if(o.pump) s+=cyl(rx2,cy,4,13,18,WATER);
      // 시소 막대 본체 (나무+쇠 띠)
      const [p1,p2,pm]=[P(lx,cy,lz),P(rx2,cy,rz),P(cx,cy,pz)];
      s+=`<line x1="${q(p1[0])}" y1="${q(p1[1])}" x2="${q(p2[0])}" y2="${q(p2[1])}" style="stroke:var(--line-art,#23211d);stroke-width:15;stroke-linecap:round"/>`;
      s+=`<line x1="${q(p1[0])}" y1="${q(p1[1])}" x2="${q(p2[0])}" y2="${q(p2[1])}" style="stroke:#c79659;stroke-width:10.5;stroke-linecap:round"/>`;
      s+=`<circle cx="${q(pm[0])}" cy="${q(pm[1])}" r="7.5" style="fill:#515e6e"/><circle cx="${q(p1[0])}" cy="${q(p1[1])}" r="6" style="fill:#d9a441"/><circle cx="${q(p2[0])}" cy="${q(p2[1])}" r="6" style="fill:#d9a441"/>`;
      return s;
    }
    if(kind==="crank"){
      const ang=o.ang||0, fly=Math.max(0,Math.min(1,o.fly??.45));
      const [bx,by]=P(cx+18,cy,h*.52), R=34+fly*16, rim=4.5+fly*7.5;
      let s=cube(w*.12,d*.18,0,w*.76,d*.64,10,IRON);
      // 베어링 지지대
      s+=cube(cx+8,cy-12,10,22,24,h*.44,BRICK);
      // 플라이휠 바퀴 (타원형 등각 투영)
      const rx=R*.88, ry=R*.96;
      s+=`<ellipse cx="${q(bx+4)}" cy="${q(by+2)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:#2d3642;stroke-width:${q(rim+2.5)}"/>`;
      s+=`<ellipse cx="${q(bx)}" cy="${q(by)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:${fly>.6?"#4a5869":"#7c8ca0"};stroke-width:${q(rim)}"/>`;
      for(let i=0;i<6;i++){
        const a=ang+i*Math.PI/3;
        s+=`<line x1="${q(bx)}" y1="${q(by)}" x2="${q(bx+Math.cos(a)*rx*.92)}" y2="${q(by+Math.sin(a)*ry*.92)}" style="stroke:#515e6e;stroke-width:3"/>`;
      }
      // 크랭크 핀과 연결봉 (슬라이더 왕복 연동)
      const cr=R*.58, px=bx+Math.cos(ang)*cr*.88, py=by+Math.sin(ang)*cr*.96;
      const sx=bx-R*1.28+Math.cos(ang)*cr*.55, sy=by;
      s+=`<line x1="${q(bx)}" y1="${q(by)}" x2="${q(px)}" y2="${q(py)}" style="stroke:var(--sun-d);stroke-width:6.5;stroke-linecap:round"/>`;
      s+=`<line x1="${q(sx)}" y1="${q(sy)}" x2="${q(px)}" y2="${q(py)}" style="stroke:#23211d;stroke-width:7.5;stroke-linecap:round"/>`;
      s+=`<line x1="${q(sx)}" y1="${q(sy)}" x2="${q(px)}" y2="${q(py)}" style="stroke:#dfe6ee;stroke-width:4;stroke-linecap:round"/>`;
      s+=`<circle cx="${q(bx)}" cy="${q(by)}" r="6" style="fill:#38424f"/><circle cx="${q(px)}" cy="${q(py)}" r="5.5" style="fill:var(--sun)"/><rect x="${q(sx-9)}" y="${q(sy-8)}" width="18" height="16" rx="3" style="fill:#c5814f"/>`;
      return s;
    }
    // kind === "gov": 원심 조속기
    const spd=Math.max(0,Math.min(1,o.spd??.5)), spr=.22+spd*.72;
    const [tx,ty]=P(cx,cy,h*.88), [bx,by]=P(cx,cy,14), arm=56;
    const dx=Math.sin(spr)*arm, dy=Math.cos(spr)*arm;
    const colY=ty+dy*.85+16;
    let s=cube(w*.22,d*.22,0,w*.56,d*.56,12,IRON)+cyl(cx,cy,12,14,10,COPPER);
    // 중심 회전축
    s+=`<line x1="${q(bx)}" y1="${q(by)}" x2="${q(tx)}" y2="${q(ty)}" style="stroke:#23211d;stroke-width:7;stroke-linecap:round"/><line x1="${q(bx)}" y1="${q(by)}" x2="${q(tx)}" y2="${q(ty)}" style="stroke:#cfd9e4;stroke-width:3.2;stroke-linecap:round"/>`;
    // 아래 연결대 + 슬리브
    s+=`<line x1="${q(tx-dx*.62)}" y1="${q(ty+dy*.62)}" x2="${q(tx)}" y2="${q(colY)}" style="stroke:#515e6e;stroke-width:3"/>`;
    s+=`<line x1="${q(tx+dx*.62)}" y1="${q(ty+dy*.62)}" x2="${q(tx)}" y2="${q(colY)}" style="stroke:#515e6e;stroke-width:3"/>`;
    // 위쪽 팔 + 쇠구슬 두 개
    s+=`<line x1="${q(tx)}" y1="${q(ty)}" x2="${q(tx-dx)}" y2="${q(ty+dy)}" style="stroke:#23211d;stroke-width:4.5"/>`;
    s+=`<line x1="${q(tx)}" y1="${q(ty)}" x2="${q(tx+dx)}" y2="${q(ty+dy)}" style="stroke:#23211d;stroke-width:4.5"/>`;
    s+=`<circle cx="${q(tx-dx)}" cy="${q(ty+dy)}" r="10.5" style="fill:var(--sun)"/><circle cx="${q(tx+dx)}" cy="${q(ty+dy)}" r="10.5" style="fill:var(--sun)"/>`;
    // 움직이는 슬리브 + 밸브 연결 레버
    s+=`<rect x="${q(tx-9)}" y="${q(colY-5)}" width="18" height="10" rx="3" style="fill:#c5814f"/>`;
    s+=`<line x1="${q(tx+9)}" y1="${q(colY)}" x2="${q(tx+44)}" y2="${q(colY+(spd-.5)*18)}" style="stroke:var(--acc);stroke-width:4;stroke-linecap:round"/>`;
    s+=`<circle cx="${q(tx)}" cy="${q(ty)}" r="5" style="fill:#38424f"/>`;
    return s;
  };
  SIZE.industry1Drive=[164,90,146];
}

/* ═════════ 레슨 1: 수증기가 미는 힘 ═════════ */
const STEAMFORCE=(()=>{
  const EXP=1700;
  const area=cm=>Math.PI*(cm/200)**2;
  const pushKg=(cm,bar)=>area(cm)*bar*10000;
  const atmTon=cm=>area(cm)*10;
  return {
    id:"steam-force",title:"수증기가 미는 힘",sub:"물이 끓어 수증기가 되고 다시 식을 때, 놀라운 힘이 생겨요.",
    legend:SIM,key:"수증기 부피 1700배 압력 넓이 피스톤 실린더 진공 대기압 헤론 광산",
    init:()=>({step:0,w:2,fire:40,dia:40,prs:1,cool:0,adia:100}),
    enter:S=>{ S.cool=0; },
    goals:[["물이 끓으면 1,700배",0],["압력 × 넓이 = 미는 힘",2],["식으면 생기는 빈 공간",3],["대기압이 누르는 힘",4],["광산의 물 문제",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["물",S.w+"L",0],["수증기 부피",num(S.w*EXP)+"L",1]];
      if(s===1) return [["불 세기",S.fire+"%",0],["뚜껑",S.fire>=60?"들썩여요":"가만히 있어요",1]];
      if(s===2){ const f=pushKg(S.dia,S.prs); return [["피스톤 넓이",area(S.dia).toFixed(2)+"㎡",0],["미는 힘",f>=1000?(f/1000).toFixed(1)+"톤":num(f)+"kg",1]]; }
      if(s===3) return [["통 안 상태",S.cool?"거의 빈 공간":"수증기 가득",1],["부피 변화",S.cool?"1,700분의 1":"1,700배",0]];
      if(s===4) return [["피스톤 지름",S.adia+"cm",0],["공기가 누르는 힘",atmTon(S.adia).toFixed(1)+"톤",1]];
      if(s===5) return [["고대 증기 공","장난감",0],["18세기","일하는 기계",1]];
      return [["깊은 탄광의 고민","차오르는 지하수",1]];
    },
    steps:[
      {n:"1700배",k:"직접 해보기",h:"물이 끓으면 부피가 약 1,700배 늘어요",legend:"100℃·1기압에서 물이 수증기가 될 때의 어림값이에요.",
       b:`<p>물이 끓어 <b>수증기</b>가 되면 부피가 약 <b>1,700배</b>로 커져요. 물의 양을 바꿔 보세요.</p>`,
       c:S=>ctl(range("끓일 물의 양","w",S.w,1,10,1,S.w+"L","1L","10L"))+`<p>물 ${S.w}L → 수증기 <b>${num(S.w*EXP)}L</b>(${(S.w*EXP/1000).toFixed(1)}㎥). 욕조 약 ${num(S.w*EXP/200)}개 분량이에요.</p>`,
       r:`정확히는 100℃·1기압에서 약 1,673배예요. 좁은 곳에 가두면 이 팽창이 큰 힘이 돼요.`,
       scene:S=>{
         const b=part("industry1Boiler","bl",-195,0,{heat:.85,lvl:.55,stm:.9}), wb=part("bar","wb",5,0,{w:46,d:46,h:14+S.w*3,m:"acc"}), sb=part("bar","sb",200,0,{w:92,d:84,h:46+S.w*14,m:"sun",grow:1});
         return {B:[b,wb,sb],L:[above(b,"보일러",{dy:-34}),under(wb,`물 ${S.w}L`),above(sb,`수증기 ${num(S.w*EXP)}L`,{tone:"sun"})],W:[{...link(b,sb),flow:go2(1.4,"sun",2)}],V:[[200,0,210]]};
       }},
      {n:"뚜껑 들썩",k:"직접 해보기",h:"갇힌 수증기가 뚜껑을 들어 올려요",legend:EX,
       b:`<p>뚜껑을 덮으면 커진 수증기가 나갈 곳을 찾으며 안쪽 <b>압력</b>을 높여요.</p>`,
       c:S=>ctl(range("불 세기","fire",S.fire,0,100,20,S.fire+"%","꺼짐","활활"))+`<p>${S.fire<20?"불이 꺼져 물이 조용해요.":S.fire<60?"김이 조금씩 모여요. 아직은 뚜껑이 무거워요.":"수증기가 밀어 올려 <b>뚜껑이 들썩여요.</b> 열이 움직임으로 바뀌었어요."}</p>`,
       r:`주전자 뚜껑이 들썩이는 원리를 한 방향으로 모은 기계가 증기기관이에요.`,
       scene:S=>{
         const k=S.fire/100, lid=S.fire>=60?(S.fire-40)/60:0, b=part("industry1Boiler","bl",0,0,{w:146,d:124,h:162,heat:k,lvl:.55-k*.15,stm:k,lid});
         return {B:[b],L:[above(b,S.fire>=60?"수증기가 뚜껑을 밀어요!":S.fire>=20?"물이 끓기 시작해요":"차가운 물",{tone:S.fire>=60?"sun":"mute",dy:-36}),under(b,"닫힌 솥")],V:[[0,0,210]]};
       }},
      {n:"피스톤 밀기",k:"직접 해보기",h:"압력에 넓이를 곱하면 미는 힘이에요",legend:"1기압은 1㎡당 약 10톤이 누르는 힘으로 계산했어요.",
       b:`<p>둥근 통(<b>실린더</b>) 속 판(<b>피스톤</b>)을 미는 힘은 <b>압력 × 넓이</b>예요.</p>`,
       c:S=>{ const f=pushKg(S.dia,S.prs); return ctl(range("피스톤 지름","dia",S.dia,20,100,20,S.dia+"cm","20cm","100cm")+range("바깥보다 센 증기압","prs",S.prs,1,4,1,S.prs+"기압","1기압","4기압"))+`<p>넓이 ${area(S.dia).toFixed(2)}㎡ × ${S.prs}기압 = 약 <b>${f>=1000?(f/1000).toFixed(1)+"톤":num(f)+"kg"}</b>이에요.</p>`; },
       r:`지름이 2배면 넓이는 4배예요. 압력이 낮아도 통이 크면 큰 힘을 내요.`,
       scene:S=>{
         const f=pushKg(S.dia,S.prs)/1000, k=(S.dia-20)/80, b=part("industry1Boiler","bl",-220,0,{heat:.4+S.prs*.15,stm:.4+S.prs*.15});
         const c=part("industry1Cyl","cy",0,0,{w:84+k*44,d:84+k*44,h:150,pist:.25+Math.min(.62,f/32),fill:"steam",push:1,wall:.85});
         const g=part("bar","wt",210,0,{w:76,d:70,h:12+Math.min(165,f*5.2),m:"sun",grow:1});
         return {B:[b,c,g],L:[under(b,"보일러"),above(c,`지름 ${S.dia}cm`),above(g,`힘 ${f.toFixed(1)}톤`,{tone:"sun"})],W:[{...link(b,c),flow:go2(1.5-S.prs*.2,"sun",2)}],V:[[210,0,195]]};
       }},
      {n:"빈 곳 만들기",k:"직접 해보기",h:"수증기를 식히면 순식간에 줄어들어요",legend:EX,
       b:`<p>수증기가 찬 통을 식히면 물방울이 되며 부피가 <b>1,700분의 1</b>로 쪼그라들어요.</p>`,
       c:S=>ctl(picks("실린더 안 상태","cool",["수증기 채우기","찬물로 식히기"],S.cool))+`<p>${S.cool?"통 안이 <b>거의 빈 공간(진공)</b>이 되며 피스톤이 쑥 내려와요.":"수증기가 통을 채웠어요. 이제 찬물로 식혀 보세요."}</p>`,
       r:`초기 증기기관은 고압 증기 대신 이 진공을 써서 안전하게 힘을 얻었어요.`,
       scene:S=>{
         const c=part("industry1Cyl","cy",0,0,{w:122,d:122,h:168,pist:S.cool?.14:.82,fill:S.cool?"vac":"steam",spray:S.cool?.9:0,push:S.cool?-1:1,wall:S.cool?.18:.92});
         return {B:[c],L:[above(c,S.cool?"수증기가 물로 줄어 진공!":"수증기 가득",{tone:S.cool?"sun":"mute",dy:-34}),under(c,S.cool?"피스톤이 쑥 내려와요":"피스톤이 올라갔어요")],V:[[0,0,210]]};
       }},
      {n:"대기압 계산",k:"직접 해보기",h:"바깥 공기가 피스톤을 꾹 눌러요",legend:"대기압을 약 10톤/㎡로 어림해 계산했어요.",
       b:`<p>진공이 당기는 게 아니라 바깥 공기 무게(<b>대기압</b>)가 위에서 눌러 내리는 거예요.</p>`,
       c:S=>ctl(range("실린더 지름","adia",S.adia,40,160,20,S.adia+"cm","40cm","160cm"))+`<p>넓이 ${area(S.adia).toFixed(2)}㎡ × 10톤/㎡ = 약 <b>${atmTon(S.adia).toFixed(1)}톤</b>. ${S.adia>=120?"코끼리 여러 마리 무게와 맞먹어요.":"지름을 키워 힘이 제곱으로 커지는 걸 보세요."}</p>`,
       r:`실제 표준 대기압은 약 10.3톤/㎡이며, 불완전 진공 때문에 실제 힘은 조금 줄어요.`,
       scene:S=>{
         const t=atmTon(S.adia), k=(S.adia-40)/120, c=part("industry1Cyl","cy",-100,0,{w:92+k*56,d:92+k*56,h:158,pist:.2,fill:"vac",push:-1,wall:.25});
         const g=part("bar","wt",165,0,{w:84,d:74,h:16+t*7.8,m:"acc",grow:1});
         return {B:[c,g],L:[above(c,"위에서 누르는 대기압",{tone:"sun",dy:-34}),under(c,`지름 ${S.adia}cm`),above(g,`약 ${t.toFixed(1)}톤`,{tone:"sun"})],V:[[165,0,195]]};
       }},
      {n:"고대와 달라진 점",k:"개념",h:"고대의 증기 공은 왜 일꾼이 못 됐을까",legend:EX,
       b:`<p>기원후 1세기쯤 이집트 알렉산드리아의 <b>헤론</b>도 김을 뿜으며 도는 공을 만들었어요. 하지만 힘이 약해 신기한 장난감에 머물렀어요.</p><p>18세기 영국에서는 단단한 쇠 실린더, 넉넉한 석탄, 물을 퍼낼 절실한 광산이 한꺼번에 만나 진짜 일꾼이 태어났어요.</p>`,
       r:`기술은 좋은 생각 하나만으로 퍼지지 않아요. 꼭 풀어야 할 문제와 재료, 연료가 함께 갖춰질 때 세상을 바꿔요.`,
       scene:()=>{
         const t=part("industry1Drive","toy",-175,0,{kind:"crank",w:116,d:72,h:112,ang:.8,fly:.05}), b=part("industry1Boiler","bl",55,0,{heat:.85,stm:.85}), c=part("industry1Cyl","cy",225,0,{pist:.7,fill:"steam",push:1,wall:.9});
         return {B:[t,b,c],L:[under(t,"고대 증기 장난감"),above(b,"석탄과 쇠 실린더",{tone:"sun"}),under(c,"18세기 일꾼")],W:[{...link(b,c),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"광산의 물",k:"개념",h:"석탄을 캐려면 먼저 물을 퍼내야 했어요",legend:EX,
       b:`<p>18세기 영국은 땔감용 나무가 모자라 땅속 <b>석탄</b>을 깊이 파기 시작했어요. 그런데 굴이 깊어질수록 지하수가 계속 차올랐어요.</p><p>물을 빼지 못하면 탄광을 닫아야 했어요. 이 문제를 풀려고 나타난 첫 번째 실용 기계가 다음 레슨의 <b>뉴커먼 기관</b>이에요.</p>`,
       scene:()=>{
         const m=part("tower","mine",-190,0,{w:88,d:80,h:116,icon:"save"}), w1=part("bucket","wat",-10,0,{n:8,max:10}), b=part("industry1Boiler","bl",190,0,{heat:.75,stm:.75});
         return {B:[m,w1,b],L:[under(m,"깊어진 탄광"),above(w1,"차오르는 지하수",{tone:"bad"}),under(b,"불로 물을 밀어낼 차례",{tone:"sun"})],W:[{...link(m,w1),flow:go2(1.6,"acc",2)},link(w1,b)]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 뉴커먼의 기관 ═════════ */
const NEWCOMEN=(()=>{
  const STEPS=["증기 채우기","찬물 뿌리기","대기압이 누름","시소가 물 올림"];
  const horses=(d,sh)=>Math.round(d/15)*4*(sh?3:1);
  const strokeL=cm=>Math.PI*(cm/200)**2*1.8*1000;
  return {
    id:"newcomen",title:"뉴커먼의 기관",sub:"1712년, 불로 광산 물을 퍼낸 최초의 실용 증기기관이에요.",
    legend:EX,key:"뉴커먼 1712년 대기압 기관 시소 막대 찬물 분사 펌프 탄광",
    init:()=>({step:0,depth:60,sh:1,ord:0,err:-1,cyc:0,coolm:1,pdia:20,spm:10,ph:0}),
    enter:S=>{ S.ord=0; S.err=-1; S.cyc=0; },
    acts:{
      pick:S=>{},
      p0:S=>{ S.ord===0?(S.ord=1,S.err=-1):S.err=0; },
      p1:S=>{ S.ord===1?(S.ord=2,S.err=-1):S.err=1; },
      p2:S=>{ S.ord===2?(S.ord=3,S.err=-1):S.err=2; },
      p3:S=>{ S.ord===3?(S.ord=4,S.err=-1):S.err=3; },
      rst:S=>{ S.ord=0; S.err=-1; },
      run:(S,dt)=>{ S.cyc=(S.cyc+(S.coolm?.48:.18)*(dt||.04))%1; }
    },
    goals:[["광산 바닥에 고이는 물",0],["말 수십 마리의 비용",1],["작동 순서 맞추기",2],["퍼내는 물 계산",4],["탄광 옆에서 쓰인 까닭",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["탄광 깊이","점점 깊어짐",0],["가장 큰 걸림돌","지하수",1]];
      if(s===1){ const h=horses(S.depth,S.sh); return [["필요한 말",h+"마리",1],["1년 사료비(예시)",num(h*20)+"파운드",1]]; }
      if(s===2) return [["맞춘 순서",`${S.ord} / 4단계`,1]];
      if(s===3) return [["식히는 방법",S.coolm?"안쪽 직접 분사":"바깥 물 끼얹기",0],["분당 왕복(예시)",S.coolm?"약 12번":"약 4번",1]];
      if(s===4){ const L=strokeL(S.pdia); return [["1회 물 양",L.toFixed(1)+"L",0],["1시간 물 양",(L*S.spm*60/1000).toFixed(1)+"톤",1]]; }
      if(s===5) return [["벽 데우다 버린 증기","약 75~80%(예시)",1],["진짜 일한 증기","약 20~25%",0]];
      return [["뉴커먼 기관","탄광 바로 옆",1]];
    },
    steps:[
      {n:"광산 지하수",k:"개념",h:"땅속으로 파고들수록 물이 차올라요",
       b:`<p>땅 위 가까운 석탄을 다 캐고 더 깊이 파면, 사방 틈새에서 <b>지하수</b>가 쏟아져 들어와요.</p><p>펌프로 밤낮없이 물을 끌어 올리지 않으면 갱도가 하루아침에 물에 잠겼어요.</p>`,
       r:`18세기 초 영국 탄광은 배수 때문에 깊이가 100m 안팎에서 막히곤 했어요.`,
       scene:()=>{
         const d1=part("bar","d1",-190,0,{w:84,d:76,h:48,m:"acc"}), d2=part("bar","d2",0,0,{w:84,d:76,h:104,m:"acc"}), d3=part("bar","d3",190,0,{w:84,d:76,h:168,m:"bad"});
         return {B:[d1,d2,d3],L:[above(d1,"얕은 굴"),under(d2,"물량 늘어남"),above(d3,"깊은 굴: 침수",{tone:"bad"})]};
       }},
      {n:"말의 비용",k:"직접 해보기",h:"말로 퍼내면 먹이 값이 산더미예요",legend:"말 수와 연 사료비(마리당 20파운드)는 설명용 예시예요.",
       b:`<p>펌프를 온종일 돌리려면 교대 말까지 <b>수십 마리</b>가 필요했어요.</p>`,
       c:S=>{ const h=horses(S.depth,S.sh); return ctl(range("광산 깊이","depth",S.depth,30,120,30,S.depth+"m","30m","120m")+picks("펌프 가동","sh",["낮 8시간만","온종일(3교대)"],S.sh))+`<p>모두 <b>${h}마리</b>, 연 사료비는 약 <b>${num(h*20)}파운드</b>(예시)예요. 큰 탄광은 말 수백 마리를 먹이느라 막대한 비용을 치렀어요.</p>`; },
       scene:S=>{
         const h=horses(S.depth,S.sh), c=part("crowd","hr",-155,0,{w:150,d:120,n:Math.min(16,Math.max(4,Math.round(h/4)))}), b=part("bar","fd",145,0,{w:88,d:78,h:18+h*1.6,m:h>40?"bad":"sun",grow:1});
         return {B:[c,b],L:[under(c,`교대 말 ${h}마리`),above(b,`연 사료비 ${num(h*20)}파운드`,{tone:h>40?"bad":"sun"})],W:[{...link(c,b),flow:go2(1.5,"sun",2)}],V:[[145,0,200]]};
       }},
      {n:"작동 순서",k:"직접 해보기",h:"보일러, 실린더, 큰 시소가 이어져요",
       b:`<p>1712년 토머스 뉴커먼의 <b>대기압 기관</b>이에요. 알맞은 순서대로 단추를 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 일어날 일은? (${S.ord}/4)</div><div class="picks">${[2,0,3,1].map(i=>`<button type="button" data-act="p${i}" ${i<S.ord?"disabled":""} aria-pressed="${i===S.ord-1}">${STEPS[i]}</button>`).join("")}</div>`+(S.ord===4?GAP+act("rst","처음부터 다시",1):""))+`<p>${S.err>=0?`‘${STEPS[S.err]}’는 지금 차례가 아니에요. <b>${["먼저 수증기로 통을 채워요.","가득 찬 수증기를 식혀야 해요.","통이 비면 위에서 공기가 눌러요.","피스톤이 내려가며 시소를 들어요."][S.ord]}</b>`:S.ord===0?"① 보일러에서 실린더로 무엇부터 보낼까요?":S.ord===4?"<b>성공!</b> 이 네 단계를 반복하며 광산 물을 퍼냈어요.":`좋아요! ${S.ord}단계 ‘${STEPS[S.ord-1]}’ 완료.`}</p>`,
       scene:S=>{
         const o=S.ord, b=part("industry1Boiler","bl",-220,0,{heat:.85,stm:o===1?.95:.6});
         const c=part("industry1Cyl","cy",-25,0,{pist:o>=3?.16:.8,fill:o===0?"air":o===1?"steam":o===2?"cool":"vac",spray:o===2?.9:0,push:o===3||o===4?-1:o===1?1:0,wall:o===1?.85:.25});
         const d=part("industry1Drive","bm",190,0,{kind:"beam",tilt:o>=3?-.8:.75,pump:o===4?1:0});
         return {B:[b,c,d],L:[under(b,"보일러"),above(c,o===0?"대기 중":STEPS[o-1],{tone:o===4?"ok":"sun",dy:-34}),under(d,"큰 시소 막대")],W:[{...link(b,c),flow:o===1?go2(1.1,"sun",2):null},link(c,d)]};
       }},
      {n:"찬물 뿌리기",k:"직접 해보기",h:"실린더 안에 찬물을 뿌려 빨라졌어요",
       b:`<p>바깥에 물을 붓다 <b>안쪽 직접 분사</b>로 바꾸자 수증기가 금세 식었어요.</p>`,
       c:S=>ctl(picks("식히는 방법","coolm",["바깥 물 끼얹기","안쪽 직접 뿌리기"],S.coolm)+GAP+playBtn("run","움직임 보기",60))+`<p>${S.coolm?"분당 약 <b>12번</b>(예시) 왕복하며 펌프가 힘차게 돌아요.":"바깥에서 천천히 식혀 분당 약 <b>4번</b>(예시)뿐이에요."}</p>`,
       r:`틈으로 찬물이 새었을 때 빨라진 데서 힌트를 얻었대요.`,
       scene:S=>{
         const p=S.cyc, down=p>.45, spray=p>.32&&p<.6;
         const c=part("industry1Cyl","cy",-135,0,{pist:down?.18:.82,fill:spray?"cool":down?"vac":"steam",spray:spray&&S.coolm?.95:0,push:down?-1:1,wall:down?.22:.85});
         const d=part("industry1Drive","bm",80,0,{kind:"beam",tilt:down?-.8:.75,pump:down?1:0});
         const k=part("clock","ck",250,0,{t:p});
         return {B:[c,d,k],L:[above(c,spray?"찬물 식힘":down?"대기압 하강":"수증기 채움",{tone:spray?"sun":"mute",dy:-34}),under(d,"시소 펌프"),above(k,S.coolm?"분당 약 12번":"분당 약 4번",{tone:"sun"})],W:[link(c,d)]};
       }},
      {n:"퍼내는 물 양",k:"직접 해보기",h:"한 번 오르내릴 때 물을 얼마나 올릴까",legend:"한 번에 1.8m씩 끌어 올린다고 보고 원기둥 부피로 계산했어요.",
       b:`<p>펌프 관이 굵고 왕복이 잦을수록 물 양이 늘어요. 1회 행정은 1.8m예요.</p>`,
       c:S=>{ const L=strokeL(S.pdia), hr=L*S.spm*60/1000; return ctl(range("펌프 관 지름","pdia",S.pdia,15,30,5,S.pdia+"cm","15cm","30cm")+range("분당 왕복 횟수","spm",S.spm,6,14,2,S.spm+"번","6번","14번"))+`<p>1회 <b>${L.toFixed(1)}L</b>, 1시간 <b>${hr.toFixed(1)}톤</b>(하루 ${num(hr*24)}톤)이에요.</p>`; },
       scene:S=>{
         const hr=strokeL(S.pdia)*S.spm*60/1000, d=part("industry1Drive","bm",-145,0,{kind:"beam",tilt:-.5,pump:1});
         const b=part("bar","wat",145,0,{w:90,d:80,h:18+hr*1.75,m:"acc",grow:1});
         return {B:[d,b],L:[under(d,`관 지름 ${S.pdia}cm`),above(b,`시간당 ${hr.toFixed(1)}톤`,{tone:"sun"})],W:[{...link(d,b),flow:go2(1.8-S.spm*.07,"acc",2)}],V:[[145,0,210]]};
       }},
      {n:"석탄 먹는 까닭",k:"직접 해보기",h:"매번 무거운 실린더를 데웠다 식혔어요",legend:"증기 비율은 이해를 돕기 위한 예시 값이에요.",
       b:`<p>찬물을 뿌릴 때마다 두꺼운 <b>쇠 실린더 벽까지 차가워지는</b> 큰 약점이 있었어요.</p>`,
       c:S=>ctl(picks("실린더 안 상태","ph",["찬물 직후 (식음)","증기 넣을 때 (낭비)"],S.ph))+`<p>${S.ph?"들어온 수증기의 약 <b>75~80%</b>(예시)가 차가운 벽을 다시 데우다 식어 버려요.":"실린더 벽이 뚝 식었어요. 이제 다시 수증기를 넣어 보세요."}</p>`,
       r:`한 번 퍼 올릴 때마다 쇠통 전체를 데웠다 식히니 석탄이 끝없이 들었어요.`,
       scene:S=>{
         const c=part("industry1Cyl","cy",-175,0,{pist:S.ph?.65:.18,fill:S.ph?"steam":"cool",spray:S.ph?0:.85,wall:S.ph?.75:.12,wloss:S.ph?.95:.1});
         const w1=part("bar","lo",45,0,{w:74,d:68,h:S.ph?152:32,m:"bad",grow:1}), w2=part("bar","ok",205,0,{w:74,d:68,h:S.ph?44:20,m:"sun",grow:1});
         return {B:[c,w1,w2],L:[under(c,S.ph?"벽 다시 데우는 중":"벽까지 차가워짐"),above(w1,S.ph?"벽 데우다 버림 ~78%":"차가운 벽",{tone:"bad"}),under(w2,S.ph?"일하는 증기 ~22%":"대기",{tone:"sun"})],V:[[45,0,190]]};
       }},
      {n:"탄광 옆 자리",k:"개념",h:"석탄이 바로 옆에 있는 곳에서 빛났어요",
       b:`<p>석탄을 너무 많이 먹어서, 석탄을 멀리 실어 날라야 하는 공장에서는 비용을 감당하기 어려웠어요.</p><p>대신 팔기 어려운 자잘한 석탄이 산처럼 쌓인 <b>탄광 입구</b>에서는 말보다 훨씬 싸고 든든해서 수십 년 동안 쓰였어요.</p>`,
       r:`뉴커먼 기관은 1712년 이후 영국과 유럽 탄광에 수백 대가 세워지며 석탄 시대를 열었어요.`,
       scene:()=>{
         const p=part("pack","cl",-245,0,{w:64,d:56,h:46,m:"navy",text:"석탄"}), b=part("industry1Boiler","bl",-75,0,{heat:.85,stm:.85}), d=part("industry1Drive","bm",105,0,{kind:"beam",tilt:.5,pump:1}), f=part("tower","fc",265,0,{w:72,d:66,h:96,st:"off"});
         return {B:[p,b,d,f],L:[under(p,"탄광 석탄"),above(b,"탄광 옆 설치",{tone:"ok"}),under(d,"배수 성공"),above(f,"먼 공장은 부담",{tone:"mute"})],W:[{...link(p,b),flow:go2(1.2,"sun",2)},link(b,d),{...link(d,f),tone:"cut"}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 와트의 분리 응축기 ═════════ */
const WATTCOND=(()=>{
  const DROP_WASTE=d=>Math.round(d*3.6);
  const liftNewc=kg=>kg*2.8, liftWatt=kg=>kg*9.8;
  return {
    id:"watt-condenser",title:"와트의 분리 응축기",sub:"식히는 방만 따로 떼어 내자, 석탄 소비가 크게 줄었어요.",
    legend:EX,key:"제임스 와트 1769년 특허 분리 응축기 증기 재킷 복동식 매튜 볼턴 와트 W",
    init:()=>({step:0,eng:0,st2:0,drop:70,side:0,coal:200}),
    enter:S=>{ S.st2=0; },
    acts:{
      next2:S=>{ S.st2=(S.st2+1)%4; },
      play2:S=>{ S.st2=(S.st2+1)%4; },
      flip:S=>{ S.side=S.side?0:1; }
    },
    goals:[["데웠다 식히는 낭비",0],["식히는 방 따로 두기",1],["늘 뜨거운 실린더",2],["양쪽으로 미는 복동식",3],["같은 석탄으로 몇 배",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방식",S.eng?"와트 (방 따로)":"뉴커먼 (한 통)",0],["실린더 벽",S.eng?"늘 뜨거움":"매번 식음",1]];
      if(s===1) return [["지금 동작",["증기 넣기","응축기 밸브 열기","증기가 옆방으로","피스톤 내려감"][S.st2],1],["본 실린더","늘 뜨거움",0]];
      if(s===2){ const w=DROP_WASTE(S.drop), tot=100+w; return [["일하는 증기 몫",Math.round(100/tot*100)+"%",1],["필요한 석탄 비율",(tot/136).toFixed(1)+"배",1]]; }
      if(s===3) return [["미는 방향",S.side?"위 → 아래":"아래 → 위",1],["일하는 구간","오를 때도, 내릴 때도",0]];
      if(s===4) return [["뉴커먼 (예시)",num(liftNewc(S.coal))+"톤",0],["와트 (예시)",num(liftWatt(S.coal))+"톤",1]];
      if(s===5) return [["와트 특허","1769년",0],["동업자","매튜 볼턴",1]];
      return [["1와트(W)","초당 1줄(J)",1]];
    },
    steps:[
      {n:"낭비 견주기",k:"직접 해보기",h:"실린더를 식힐 때마다 열이 빠져나가요",
       b:`<p>1760년대, 기술자 <b>제임스 와트</b>는 뉴커먼 모형을 고치다 큰 낭비를 발견했어요. 뜨거운 통과 차가운 통이 <b>하나</b>라서 생기는 문제였어요.</p>`,
       c:S=>ctl(picks("어느 방식으로 식힐까요?","eng",["뉴커먼: 한 통에서 식힘","와트: 식히는 방 따로"],S.eng))+`<p>${S.eng?"<b>분리 응축기</b>를 옆에 달아 두면 본 실린더는 식히지 않아도 돼요. 벽을 다시 데울 석탄이 확 줄어요.":"본 실린더에 찬물을 뿌려 벽까지 식어 버려요. 와트 방식으로 바꿔 비교해 보세요."}</p>`,
       scene:S=>{
         const c=part("industry1Cyl","cy",-130,0,{pist:.55,fill:S.eng?"steam":"cool",spray:S.eng?0:.85,wall:S.eng?.95:.15,wloss:S.eng?.1:.95});
         const cn=S.eng?[part("industry1Cyl","cd",65,0,{kind:"cond",w:90,d:90,h:122})]:[];
         const b=part("bar","ws",225,0,{w:74,d:68,h:S.eng?42:156,m:S.eng?"green":"bad",grow:1});
         return {B:[c,...cn,b],L:[under(c,S.eng?"실린더: 늘 뜨거움":"실린더: 매번 식음"),...(S.eng?[above(cn[0],"분리 응축기",{tone:"ok"})]:[]),above(b,S.eng?"열 낭비 크게 줄음":"열 낭비 큼",{tone:S.eng?"ok":"bad"})],W:S.eng?[{...link(c,cn[0]),flow:go2(1.4,"sun",2)}]:[],V:[[225,0,185]]};
       }},
      {n:"분리 응축기",k:"직접 해보기",h:"식히는 방만 따로 떼어 연결했어요",
       b:`<p>밸브를 열면 실린더의 수증기가 관을 타고 차가운 <b>분리 응축기</b>로 빨려 들어가 식어요. 실린더 안은 비고, 벽은 여전히 뜨거워요.</p>`,
       c:S=>ctl(act("next2","다음 동작")+playBtn("play2","자동으로 보기",1100,1))+`<p>${["① 뜨거운 수증기가 실린더를 채워요. 응축기 밸브는 닫혀 있어요.","② 밸브가 열리며 수증기가 차가운 분리 응축기로 쏟아져 들어가요.","③ 응축기에서 수증기가 물로 줄어들어 본 실린더가 텅 비어요.","④ 피스톤이 힘차게 내려가요. 본 실린더 벽은 전혀 식지 않았어요!"][S.st2]}</p>`,
       scene:S=>{
         const k=S.st2, bl=part("industry1Boiler","bl",-235,0,{heat:.85,stm:.85});
         const cy=part("industry1Cyl","cy",-25,0,{pist:k===3?.18:.8,fill:k>=2?"vac":"steam",push:k===3?-1:k===0?1:0,wall:.95});
         const cd=part("industry1Cyl","cd",205,0,{kind:"cond",w:102,d:102,h:136});
         return {B:[bl,cy,cd],L:[under(bl,"보일러"),above(cy,"늘 뜨거운 실린더",{tone:"sun",dy:-34}),under(cd,"차가운 분리 응축기",{tone:"ok"})],W:[{...link(bl,cy),flow:k===0?go2(1,"sun",2):null},{...link(cy,cd),flow:k===1||k===2?go2(.9,"acc",3):null}]};
       }},
      {n:"늘 뜨겁게",k:"직접 해보기",h:"벽이 덜 식을수록 석탄이 아껴져요",legend:"벽이 식는 정도에 따른 재가열 손실을 단순 모형으로 계산했어요.",
       b:`<p>와트는 실린더 바깥을 뜨거운 증기 층(<b>증기 재킷</b>)으로 감싸 열이 새지 않게 했어요. 한 번마다 벽이 식는 정도를 줄여 보세요.</p>`,
       c:S=>{ const w=DROP_WASTE(S.drop), share=Math.round(100/(100+w)*100); return ctl(range("한 번마다 실린더 벽이 식는 정도","drop",S.drop,10,80,10,S.drop+"%","단열·분리(10%)","직접 분사(80%)"))+`<p>넣은 증기 중 일하는 몫이 <b>${share}%</b>예요. ${S.drop<=20?"와트처럼 벽을 뜨겁게 지키면 같은 일을 훨씬 적은 석탄으로 해내요.":S.drop<=50?"열 손실이 줄어드는 게 바로 보여요. 더 낮춰 보세요.":"벽을 다시 데우는 데 증기 대부분이 사라져요."}</p>`; },
       scene:S=>{
         const w=DROP_WASTE(S.drop), cy=part("industry1Cyl","cy",-185,0,{pist:.55,fill:"steam",wall:1-S.drop/100,wloss:S.drop/100});
         const b1=part("bar","lo",30,0,{w:76,d:68,h:12+w*.55,m:"bad",grow:1}), b2=part("bar","ok",195,0,{w:76,d:68,h:66,m:"sun",grow:1});
         return {B:[cy,b1,b2],L:[under(cy,`벽 식음 ${S.drop}%`),above(b1,`버리는 열 ${w}`,{tone:"bad"}),above(b2,"일하는 열 100",{tone:"sun"})],V:[[30,0,190]]};
       }},
      {n:"복동식 기관",k:"직접 해보기",h:"피스톤 위와 아래 양쪽에서 밀어요",
       b:`<p>와트는 실린더 위도 닫고 양쪽에 번갈아 증기를 넣는 <b>복동식</b>을 만들었어요.</p>`,
       c:S=>ctl(picks("증기를 넣을 쪽","side",["아래쪽 (위로)","위쪽 (아래로)"],S.side)+GAP+playBtn("flip","번갈아 움직이기",900,1))+`<p>${S.side?"<b>위쪽</b> 증기가 피스톤을 밀어 내리고 아래는 응축기로 빠져요.":"<b>아래쪽</b> 증기가 피스톤을 밀어 올리고 위는 응축기로 빠져요."}</p>`,
       r:`오르내릴 때 모두 힘을 내니 같은 크기로 훨씬 매끄럽게 일해요.`,
       scene:S=>{
         const bl=part("industry1Boiler","bl",-225,0,{heat:.85,stm:.85});
         const cy=part("industry1Cyl","cy",0,0,{dbl:1,pist:S.side?.22:.78,fill:S.side?"vac":"steam",topfill:S.side?"steam":"vac",push:2,wall:.95});
         const cd=part("industry1Cyl","cd",220,0,{kind:"cond",w:96,d:96,h:128});
         return {B:[bl,cy,cd],L:[under(bl,"보일러"),above(cy,S.side?"위에서 밀어 내림":"아래서 밀어 올림",{tone:"sun",dy:-34}),under(cd,"분리 응축기")],W:[{...link(bl,cy),flow:go2(1.1,"sun",2)},{...link(cy,cd),flow:go2(1.3,"acc",2)}]};
       }},
      {n:"석탄 절약 계산",k:"직접 해보기",h:"같은 석탄으로 물을 몇 배나 퍼낼까",legend:"석탄 1kg 열 28MJ, 효율 뉴커먼 약 1%·와트 약 3.5%(10m 높이) 예시 계산이에요.",
       b:`<p>분리 응축기 덕분에 석탄 소비가 약 <b>3분의 1 아래</b>로 줄었어요. 석탄 양을 바꿔 견줘 보세요.</p>`,
       c:S=>{ const n=liftNewc(S.coal), w=liftWatt(S.coal); return ctl(range("태울 석탄의 양","coal",S.coal,100,500,50,S.coal+"kg","100kg","500kg"))+`<p>뉴커먼 약 <b>${num(n)}톤</b>, 와트 약 <b>${num(w)}톤</b>(10m 높이). 같은 석탄으로 <b>3.5배</b>(예시)예요.</p>`; },
       scene:S=>{
         const n=liftNewc(S.coal), w=liftWatt(S.coal), cl=part("pack","cl",-210,0,{w:72,d:62,h:34+S.coal*.08,m:"navy",text:S.coal+"kg"});
         const b1=part("bar","nw",10,0,{w:82,d:74,h:14+n*.035,m:"navy",grow:1}), b2=part("bar","wt",190,0,{w:82,d:74,h:14+w*.035,m:"sun",grow:1});
         return {B:[cl,b1,b2],L:[above(cl,"같은 석탄"),under(b1,`뉴커먼 ${num(n)}톤`),above(b2,`와트 ${num(w)}톤`,{tone:"sun"})],W:[link(cl,b1),link(cl,b2)],V:[[190,0,210]]};
       }},
      {n:"특허와 동업",k:"개념",h:"좋은 생각에 정밀 가공과 자금이 더해졌어요",
       b:`<p>와트는 <b>1769년</b>에 분리 응축기 특허를 받았지만, 증기가 새지 않게 둥근 실린더를 깎는 일과 비용이 큰 벽이었어요.</p><p>사업가 <b>매튜 볼턴</b>과 동업하고, 대포 구멍을 정밀하게 뚫던 보링 기술로 실린더를 깎아 내면서 비로소 널리 퍼졌어요.</p>`,
       r:`볼턴과 와트는 기계값 대신 "뉴커먼 기관보다 아낀 석탄 값의 3분의 1"을 해마다 받는 독특한 요금제를 쓰기도 했어요.`,
       scene:()=>{
         const d=part("doc","pat",-230,0,{w:62,d:22,h:76,m:"sun"}), p=part("person","wt",-75,0,{m:"acc",h:60}), p2=part("person","bt",55,0,{m:"green",h:60}), c=part("industry1Cyl","cy",220,0,{dbl:1,pist:.65,fill:"steam",wall:.92});
         return {B:[d,p,p2,c],L:[under(d,"1769년 특허"),above(p,"와트"),under(p2,"볼턴"),above(c,"정밀 실린더",{tone:"sun",dy:-34})],W:[link(d,p),link(p,p2),{...link(p2,c),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"와트라는 단위",k:"개념",h:"전구와 전자레인지에 남은 와트의 이름",
       b:`<p>오늘날 전구에는 10W, 드라이기에는 1,500W처럼 <b>와트(W)</b>가 적혀 있어요. 바로 제임스 와트의 이름에서 따온 일률 단위예요.</p><p>1와트는 <b>1초에 1줄(J)</b>의 일을 하는 빠르기예요. 초기 와트 증기기관 한 대는 예시로 약 15,000W(15kW) 안팎이었어요.</p>`,
       scene:()=>{
         const a=part("bar","b0",-190,0,{w:76,d:68,h:22,m:"acc"}), b=part("bar","b1",0,0,{w:76,d:68,h:76,m:"violet"}), c=part("bar","b2",190,0,{w:76,d:68,h:158,m:"sun"});
         return {B:[a,b,c],L:[above(a,"전구 10W"),under(b,"드라이기 1,500W"),above(c,"와트 기관 ~15kW",{tone:"sun"})],V:[[190,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 석탄 한 삽의 일 ═════════ */
const THERMEFF=(()=>{
  const COAL_KJ=28000, G=9.8;
  const ERA=[["뉴커먼(예시 1%)",1],["와트 초기(예시 3%)",3],["와트 개량(예시 5%)",5],["후기 고압(예시 10%)",10]];
  const LEAK=[
    ["굴뚝 연기",25,"보일러를 데우고 남은 뜨거운 연기가 굴뚝으로 날아가요."],
    ["식히는 응축수",55,"수증기를 물로 식힐 때 가장 큰 열이 냉각수로 빠져나가요."],
    ["보일러·관 방열",13,"뜨거운 쇠 보일러와 관 겉면에서 바깥 공기로 열이 새요."],
    ["피스톤 마찰",3,"피스톤과 시소 막대 관절이 맞물려 움직이며 열로 사라져요."]
  ];
  const coalFor=(eff)=>Math.round(100*G*20/(COAL_KJ*(eff/100)));
  return {
    id:"steam-efficiency",title:"석탄 한 삽의 일",sub:"석탄이 낸 열 가운데 진짜 일이 되는 몫을 숫자로 재 봐요.",
    legend:SIM,key:"석탄 열량 일 무게 높이 열효율 뉴커먼 와트 열손실 마력 HP",
    init:()=>({step:0,ckg:1,tons:3,mh:20,lift:3,era:1,leak:1,hp:10}),
    goals:[["석탄 1kg의 열",0],["들어 올린 물의 일",1],["열효율 구하기",2],["뉴커먼과 와트 비교",3],["마력의 뜻",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["석탄",S.ckg+"kg",0],["나온 열(예시)",num(S.ckg*COAL_KJ)+"kJ",1]];
      if(s===1) return [["물 × 높이",`${S.tons}톤 × ${S.mh}m`,0],["기관이 한 일",num(S.tons*G*S.mh)+"kJ",1]];
      if(s===2){ const w=S.lift*G*10; return [["한 일",num(w)+"kJ",0],["열효율",(w/COAL_KJ*100).toFixed(1)+"%",1]]; }
      if(s===3){ const e=ERA[S.era][1]; return [["예시 효율",e+"%",0],["물 100톤(20m) 석탄",coalFor(e)+"kg",1]]; }
      if(s===4) return [["고른 손실",LEAK[S.leak][0],0],["빠지는 몫(예시)",LEAK[S.leak][1]+"%",1]];
      if(s===5) return [["기관 출력",S.hp+"마력",0],["와트 환산",(S.hp*.746).toFixed(1)+"kW",1]];
      return [["낮은 효율에도","석탄은 지치지 않아요",1]];
    },
    steps:[
      {n:"석탄의 열",k:"직접 해보기",h:"석탄 1kg에는 꽤 큰 열이 들어 있어요",legend:"좋은 역청탄 1kg이 약 28,000kJ(28MJ)를 낸다고 본 예시 값이에요.",
       b:`<p>석탄 한 삽을 화덕에 넣으면 아주 큰 열이 나와요. 석탄 1kg의 열을 예시로 <b>28,000kJ</b>(28MJ)이라고 해 봐요.</p>`,
       c:S=>{ const kj=S.ckg*COAL_KJ, kt=Math.round(kj/335); return ctl(range("석탄 양","ckg",S.ckg,1,10,1,S.ckg+"kg","1kg","10kg"))+`<p>열량은 <b>${num(kj)}kJ</b>예요. 찬물 1L 주전자를 약 <b>${num(kt)}번</b> 끓일 수 있는 큰 에너지예요.</p>`; },
       scene:S=>{
         const cl=part("pack","cl",-210,0,{w:64,d:54,h:24+S.ckg*5,m:"navy",text:S.ckg+"kg"});
         const bl=part("industry1Boiler","bl",-20,0,{heat:.3+S.ckg*.07,stm:.35+S.ckg*.06});
         const b=part("bar","ht",195,0,{w:84,d:74,h:24+S.ckg*15,m:"sun",grow:1});
         return {B:[cl,bl,b],L:[under(cl,"석탄"),under(bl,"화덕에서 연소"),above(b,`${S.ckg*28}MJ`,{tone:"sun"})],W:[{...link(cl,bl),flow:go2(1.4,"sun",2)},{...link(bl,b),flow:go2(1.2,"bad",2)}],V:[[195,0,205]]};
       }},
      {n:"들어 올린 일",k:"직접 해보기",h:"무거운 물을 높이 올릴수록 큰 일이에요",legend:"일(kJ) = 물 무게(톤) × 9.8 × 높이(m)로 계산했어요.",
       b:`<p>기계가 실제로 한 <b>일</b>은 무게와 높이를 곱해 재요. 물 1톤(1,000kg)을 1m 올리면 약 <b>9.8kJ</b>의 일이 필요해요.</p>`,
       c:S=>{ const w=Math.round(S.tons*G*S.mh); return ctl(range("들어 올린 물","tons",S.tons,1,10,1,S.tons+"톤","1톤","10톤")+range("올린 높이","mh",S.mh,5,50,5,S.mh+"m","5m","50m"))+`<p>${S.tons}톤 × 9.8 × ${S.mh}m = <b>${num(w)}kJ</b>의 일을 했어요.</p>`; },
       scene:S=>{
         const w=Math.round(S.tons*G*S.mh), d=part("industry1Drive","bm",-150,0,{kind:"beam",tilt:-.45,pump:1});
         const wt=part("bucket","wt",70,0,{z:Math.round(S.mh*1.6),w:76+S.tons*3,d:76+S.tons*3,h:84,n:Math.min(10,S.tons),max:10});
         const pd=part("pad","pd",70,0,{w:110,d:100,h:6});
         return {B:[d,pd,wt],L:[under(d,"펌프 시소"),above(wt,`${S.tons}톤 · ${S.mh}m → ${num(w)}kJ`,{tone:"sun"})],W:[link(d,pd),{p:[[70,0,6],[70,0,Math.round(S.mh*1.6)]],tone:"acc"}],V:[[70,0,190]]};
       }},
      {n:"효율 계산",k:"직접 해보기",h:"넣은 열 가운데 몇 %가 일이 됐을까",legend:"석탄 1kg 열량 28,000kJ 예시 기준으로 10m 퍼낸 물의 효율을 계산했어요.",
       b:`<p><b>열효율</b>은 한 일을 넣은 열로 나눈 비율이에요. 석탄 1kg으로 퍼낸 물을 바꿔 보세요.</p>`,
       c:S=>{ const w=Math.round(S.lift*G*10), ef=w/COAL_KJ*100; return ctl(range("석탄 1kg으로 10m 올린 물","lift",S.lift,2,20,1,S.lift+"톤","2톤","20톤"))+`<p>${num(w)}kJ ÷ 28,000kJ = <b>${ef.toFixed(1)}%</b>. 나머지 ${(100-ef).toFixed(1)}%는 열로 빠져요.</p>`; },
       r:`열기관 사이클과 이론상 최대 효율은 발전소와 에너지(power) 앱에서 이어서 다뤄요.`,
       scene:S=>{
         const w=Math.round(S.lift*G*10), ef=w/COAL_KJ*100;
         const b1=part("bar","in",-185,0,{w:84,d:74,h:168,m:"navy"}), b2=part("bar","wk",0,0,{w:84,d:74,h:Math.max(8,ef*16.8),m:"sun",grow:1}), b3=part("bar","lo",185,0,{w:84,d:74,h:Math.max(8,(100-ef)*1.68),m:"bad",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,"넣은 열 100%"),under(b2,`한 일 ${ef.toFixed(1)}%`,{tone:"sun"}),above(b3,`버린 열 ${(100-ef).toFixed(1)}%`,{tone:"bad"})],V:[[0,0,200]]};
       }},
      {n:"효율 비교",k:"직접 해보기",h:"뉴커먼 1%와 와트 3~5%를 겨뤄 봐요",legend:"시대별 열효율은 널리 알려진 어림값을 쓴 예시예요.",
       b:`<p>초기 뉴커먼 기관은 약 <b>1%</b>, 와트 기관은 약 <b>3~5%</b>(예시)였어요. 석탄 소비에서는 큰 차이예요.</p>`,
       c:S=>{ const [nm,ef]=ERA[S.era], kg=coalFor(ef); return ctl(picks("기관 고르기","era",ERA.map(e=>e[0]),S.era))+`<p>물 100톤(20m)에 <b>${nm}</b>은 석탄 약 <b>${kg}kg</b>이 들어요. ${S.era===0?"와트 초기형보다 3배나 많이 써요.":`뉴커먼보다 석탄을 약 <b>${ef}분의 1</b>로 줄였어요.`}</p>`; },
       scene:S=>{
         const B=chart(ERA.map(e=>e[1]),{sp:134,w:74,d:68,unit:16,id:"ef",tone:i=>i===S.era?"sun":"acc"});
         const [,ef]=ERA[S.era];
         return {B,L:[above(B[S.era],`효율 ${ef}% · 석탄 ${coalFor(ef)}kg`,{tone:"sun"}),under(B[0],"뉴커먼"),under(B[3],"후기 고압")],V:[[0,0,195]]};
       }},
      {n:"새는 열 찾기",k:"직접 해보기",h:"나머지 95%의 열은 어디로 갔을까",legend:"손실 비율(합 96%, 일 4%)은 와트 기관을 본뜬 설명용 예시예요.",
       b:`<p>열이 빠져나가는 네 길을 눌러 어디서 가장 많이 잃는지 찾아보세요.</p>`,
       c:S=>ctl(picks("열이 새는 곳","leak",LEAK.map(x=>x[0]),S.leak))+`<p><b>${LEAK[S.leak][0]} (${LEAK[S.leak][1]}%, 예시)</b>: ${LEAK[S.leak][2]}</p>`,
       r:`수증기를 물로 되돌려야 다음 차례가 돌기에 응축수 손실이 가장 커요.`,
       scene:S=>{
         const k=S.leak, bl=part("industry1Boiler","bl",-235,0,{heat:.85,stm:.85,st:k===0?"bad":"ok",hit:["leak",0]});
         const cy=part("industry1Cyl","cy",-15,0,{dbl:1,pist:.55,fill:"steam",wall:.9,wloss:k===2||k===3?.95:.15,hit:["leak",3]});
         const cd=part("industry1Cyl","cd",205,0,{kind:"cond",w:102,d:102,h:132,hit:["leak",1]});
         return {B:[bl,cy,cd],L:[above(bl,k===0?"굴뚝 연기 25%":"보일러",{tone:k===0?"bad":"mute",dy:-34}),under(cy,k===3?"마찰 3%":k===2?"관·벽 방열 13%":"실린더",{tone:k===2||k===3?"bad":"mute"}),above(cd,k===1?"응축수 손실 55%!":"응축기",{tone:k===1?"bad":"mute",dy:-34})],W:[{...link(bl,cy),tone:k===2?"bad":"road",flow:go2(1.3,k===2?"bad":"sun",2)},{...link(cy,cd),tone:k===1?"bad":"road",flow:go2(1.2,k===1?"bad":"acc",2)}]};
       }},
      {n:"마력 계산",k:"직접 해보기",h:"말 몇 마리 몫인지 알려 주려고 정했어요",legend:"영국식 1마력(HP) ≈ 746W, 20m 깊이 물 퍼올리기 기준 계산이에요.",
       b:`<p>와트는 기관 힘을 쉽게 알리려 <b>마력(HP)</b>을 정했어요. 1마력은 약 <b>746W</b>예요.</p>`,
       c:S=>{ const kw=(S.hp*.746).toFixed(1), ton=(S.hp*746*60/(G*20)/1000).toFixed(1); return ctl(range("증기기관 출력","hp",S.hp,5,50,5,S.hp+"마력","5마력","50마력"))+`<p><b>${kw}kW</b>, 20m 물을 분당 약 <b>${ton}톤</b> 올려요. 온종일 돌리면 교대 말 <b>${S.hp*3}마리</b> 몫이에요.</p>`; },
       r:`오늘날 자동차 출력에 쓰는 마력도 바로 와트가 만든 단위에서 왔어요.`,
       scene:S=>{
         const b=part("industry1Boiler","bl",-215,0,{heat:.6+S.hp*.008,stm:.7}), cy=part("industry1Cyl","cy",-40,0,{dbl:1,pist:.65,fill:"steam",wall:.9});
         const cr=part("crowd","hr",185,0,{w:150,d:120,n:Math.min(20,Math.max(4,Math.round(S.hp/2.5)))});
         return {B:[b,cy,cr],L:[under(b,`${S.hp}마력 기관`),above(cy,`${(S.hp*.746).toFixed(1)}kW`,{tone:"sun",dy:-34}),under(cr,`교대 말 ${S.hp*3}마리 몫`)],W:[{...link(b,cy),flow:go2(1.2,"sun",2)},link(cy,cr)]};
       }},
      {n:"낮아도 쓰인 뜻",k:"개념",h:"겨우 3~5%인데도 세상을 바꾼 까닭",legend:EX,
       b:`<p>열의 95%를 버리는데도 증기기관은 산업을 통째로 바꿨어요. 땅속에 넉넉한 <b>석탄</b>만 넣으면 밤낮없이 쉬지 않았기 때문이에요.</p><p>말처럼 지치지도, 물레방아처럼 강가에 묶이지도 않았어요. 효율보다 <b>언제 어디서나 쓰는 큰 힘</b>이 먼저 세상을 움직였어요.</p>`,
       scene:()=>{
         const p=part("person","hm",-210,0,{m:"off",h:56}), w=part("bucket","rv",0,0,{n:4,max:10}), b=part("industry1Boiler","bl",205,0,{heat:.9,stm:.9});
         return {B:[p,w,b],L:[under(p,"사람·말: 쉽게 지침"),above(w,"물레방아: 강가 한정",{tone:"mute"}),above(b,"증기기관: 밤낮·어디서나",{tone:"sun",dy:-34})]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 빙글빙글 도는 기관 ═════════ */
const CRANKGOV=(()=>{
  const DEG=[0,45,90,135,180,225,270,315];
  const trq=d=>Math.round(Math.abs(Math.sin(d*Math.PI/180))*100);
  const wave=(fw,n=18)=>seq(n,i=>.5+(.42/fw)*Math.sin(i/n*Math.PI*4));
  const govRpm=(load,on)=>on?Math.round(60+(60-load)*.08):Math.round(60*(1.6-load/100));
  const govVlv=(load,on)=>on?Math.round(load*.9+6):60;
  return {
    id:"crank-governor",title:"빙글빙글 도는 기관",sub:"위아래로만 움직이던 힘에 회전과 속도 조절이 더해졌어요.",
    legend:SIM,key:"크랭크 사점 플라이휠 관성 원심 조속기 자동 제어 안전 밸브 고압 공장 machine",
    init:()=>({step:0,ang:45,deg:90,fw:1,rot:0,load:60,gov:1,prs:2,sval:1}),
    enter:S=>{ S.rot=0; },
    acts:{
      spin:(S,dt)=>{ S.ang=(S.ang+Math.round(140*(dt||.04)))%360; },
      turn:(S,dt)=>{ S.rot=(S.rot+(2.4)*(dt||.04))%(Math.PI*2); }
    },
    goals:[["오르내림을 회전으로",0],["플라이휠로 부드럽게",2],["원심 조속기로 속도 맞추기",3],["안전 밸브와 고압 증기",4],["공장으로 나간 기관",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["크랭크 각도",S.ang+"°",0],["피스톤 위치",Math.round((.5+.4*Math.sin(S.ang*Math.PI/180))*100)+"%",1]];
      if(s===1) return [["크랭크 각도",S.deg+"°",0],["돌리는 힘",trq(S.deg)+"%",1]];
      if(s===2) return [["플라이휠 무게",S.fw+"단계",0],["속도 흔들림","±"+Math.round(40/S.fw)+"%",1]];
      if(s===3){ const r=govRpm(S.load,S.gov); return [["회전 속도",r+" RPM",1],["증기 밸브",govVlv(S.load,S.gov)+"% 열림",0]]; }
      if(s===4){ const actP=S.sval&&S.prs>4?4:S.prs; return [["실제 보일러 압력",actP+"기압",1],["상태",!S.sval&&S.prs>4?"폭발 위험!":S.sval&&S.prs>4?"김 빼며 안전":"안전",1]]; }
      if(s===5) return [["공장 자리","강가 → 도시·어디든",1]];
      return [["이어지는 앱","기계 속 들여다보기(machine)",1]];
    },
    steps:[
      {n:"크랭크 돌리기",k:"직접 해보기",h:"위아래 움직임을 회전으로 바꿔요",
       b:`<p>자전거 페달처럼 <b>크랭크</b>를 달면 피스톤의 오르내림이 바퀴 회전으로 바뀌어요.</p>`,
       c:S=>ctl(range("크랭크 각도","ang",S.ang,0,345,15,S.ang+"°","0°","345°")+GAP+playBtn("spin","계속 돌리기",45))+`<p>피스톤이 오르내릴 때마다 연결 막대가 크랭크 팔을 밀어 바퀴를 돌려요.</p>`,
       r:`크랭크 특허 문제 때문에 와트는 처음에 유성 톱니바퀴를 쓰기도 했어요.`,
       scene:S=>{
         const rad=S.ang*Math.PI/180, p=.5+.38*Math.sin(rad);
         const cy=part("industry1Cyl","cy",-165,0,{dbl:1,pist:p,fill:Math.cos(rad)>=0?"steam":"vac",topfill:Math.cos(rad)>=0?"vac":"steam",wall:.92});
         const cr=part("industry1Drive","cr",115,0,{kind:"crank",ang:rad,fly:.35});
         return {B:[cy,cr],L:[under(cy,"직선 오르내림"),above(cr,`회전 ${S.ang}°`,{tone:"sun",dy:-34})],W:[link(cy,cr)]};
       }},
      {n:"고르지 않은 힘",k:"직접 해보기",h:"일직선이 되는 지점에서는 힘이 0이에요",
       b:`<p>크랭크 팔이 막대와 일직선(0°, 180°)이 되면 돌리는 힘이 0이에요. 이 자리를 <b>사점</b>이라고 해요.</p>`,
       c:S=>{ const t=trq(S.deg); return ctl(range("크랭크 각도","deg",S.deg,0,360,15,S.deg+"°","0°","360°"))+`<p>돌리는 힘은 최대의 <b>${t}%</b>예요. ${t===0?"<b>사점이에요!</b> 여기서 멈추면 혼자선 다시 돌기 어려워요.":t>=85?"팔이 직각에 가까워 가장 힘차게 돌아가요.":"각도에 따라 돌리는 힘이 들쭉날쭉 변해요."}</p>`; },
       scene:S=>{
         const t=trq(S.deg), cr=part("industry1Drive","cr",-220,0,{kind:"crank",ang:S.deg*Math.PI/180,fly:.2});
         const B=chart(DEG.map(trq),{x:-10,sp:44,w:34,d:58,unit:1.5,id:"tq",tone:i=>Math.abs(DEG[i]-(S.deg%360))<23?(t===0?"bad":"sun"):"acc"});
         const hi=DEG.reduce((b,v,i)=>Math.abs(v-(S.deg%360))<Math.abs(DEG[b]-(S.deg%360))?i:b,0);
         return {B:[cr,...B],L:[above(cr,`각도 ${S.deg}°`,{dy:-34}),above(B[hi],t===0?"사점 0%":`힘 ${t}%`,{tone:t===0?"bad":"sun"})],V:[[300,0,185]]};
       }},
      {n:"플라이휠",k:"직접 해보기",h:"무거운 바퀴가 사점을 부드럽게 넘겨요",legend:"속도 흔들림 폭(±%)은 무게에 반비례한다고 본 단순 모형이에요.",
       b:`<p>무거운 쇠바퀴(<b>플라이휠</b>)가 힘을 모아 두었다가 사점을 관성으로 매끄럽게 넘겨 줘요.</p>`,
       c:S=>ctl(range("플라이휠 무게","fw",S.fw,1,5,1,S.fw+"단계","가벼움","아주 무거움")+GAP+playBtn("turn","돌아가는 모습",45))+`<p>속도 흔들림이 <b>±${Math.round(40/S.fw)}%</b>예요. ${S.fw>=4?"바퀴가 무거워 회전이 아주 고르게 유지돼요.":S.fw>=2?"울컥거림이 꽤 줄었어요. 더 무겁게 해 보세요.":"가벼워서 사점마다 속도가 뚝뚝 출렁여요."}</p>`,
       scene:S=>{
         const cr=part("industry1Drive","cr",-145,0,{kind:"crank",ang:S.rot,fly:(S.fw-1)/4});
         const m=part("monitor","mon",155,0,{w:154,d:62,h:126,data:wave(S.fw),st:S.fw===1?"bad":S.fw<3?"busy":"ok"});
         return {B:[cr,m],L:[under(cr,`플라이휠 ${S.fw}단계`),above(m,`흔들림 ±${Math.round(40/S.fw)}%`,{tone:S.fw>=4?"ok":S.fw===1?"bad":"sun"})],W:[link(cr,m)]};
       }},
      {n:"원심 조속기",k:"직접 해보기",h:"빠르면 스스로 밸브를 닫아 속도를 지켜요",legend:"목표 속도 60 RPM을 지키는 되먹임(피드백) 단순 모형이에요.",
       b:`<p><b>원심 조속기</b>는 빨리 돌수록 구슬이 벌어지며 증기 밸브를 저절로 닫아요.</p>`,
       c:S=>{ const r=govRpm(S.load,S.gov), v=govVlv(S.load,S.gov); return ctl(range("공장 기계 부하","load",S.load,20,100,20,S.load+"%","적음","가득")+picks("원심 조속기","gov",["끔 (수동)","켬 (자동)"],S.gov))+`<p><b>${r} RPM</b>, 밸브 <b>${v}%</b>. ${S.gov?"부하가 바뀌어도 60 RPM 안팎을 지켜요.":r>70?"과속 위험! 조속기를 켜 보세요.":r<50?"속도가 뚝 떨어졌어요. 조속기를 켜 보세요.":"부하를 바꿔 흔들림을 보세요."}</p>`; },
       r:`결과를 보고 스스로 입력을 고치는 자동 제어의 초기 본보기예요.`,
       scene:S=>{
         const r=govRpm(S.load,S.gov), v=govVlv(S.load,S.gov), spd=Math.max(.05,Math.min(1,(r-30)/60));
         const bl=part("industry1Boiler","bl",-235,0,{heat:.75,stm:.8});
         const gv=part("industry1Drive","gv",-15,0,{kind:"gov",spd:S.gov?spd:.2});
         const m=part("monitor","mon",215,0,{w:136,d:60,h:116,text:`${r} RPM`,fs:20,st:Math.abs(r-60)>12?"bad":"ok"});
         return {B:[bl,gv,m],L:[under(bl,`밸브 ${v}%`),above(gv,S.gov?"구슬이 벌어져 조절":"조속기 꺼짐",{tone:S.gov?"ok":"mute",dy:-34}),under(m,Math.abs(r-60)>12?"속도 불안정":"안정 유지",{tone:Math.abs(r-60)>12?"bad":"ok"})],W:[{...link(bl,gv),flow:go2(2.2-v*.014,"sun",2)},link(gv,m)]};
       }},
      {n:"안전 밸브",k:"직접 해보기",h:"압력이 한계를 넘으면 미리 김을 빼요",legend:"4기압을 안전 한계로 잡은 예시 모형이에요.",
       b:`<p>고압 보일러 폭발을 막으려 한계 압력에서 열리는 <b>안전 밸브</b>를 달아요.</p>`,
       c:S=>{ const over=S.prs>4, safe=S.sval&&over, actP=safe?4:S.prs; return ctl(range("만든 증기압","prs",S.prs,1,6,1,S.prs+"기압","1기압","6기압")+picks("안전 밸브","sval",["잠금 (위험)","작동 (4기압 열림)"],S.sval))+`<p>${!over?`<b>${actP}기압</b>으로 안전 한계(4기압) 안쪽이에요.`:safe?"4기압을 넘자 밸브가 열려 김을 빼며 보일러를 지켜요.":"<b>폭발 위험!</b> 4기압을 넘었어요. 안전 밸브를 켜 보세요."}</p>`; },
       r:`사고가 잇따르며 안전 밸브와 정기 검사가 법으로 자리 잡았어요.`,
       scene:S=>{
         const over=S.prs>4, safe=S.sval&&over, bad=!S.sval&&over, actP=safe?4:S.prs;
         const bl=part("industry1Boiler","bl",-140,0,{heat:S.prs/6,stm:actP/6,vlv:safe?.9:.15,st:bad?"bad":"ok"});
         const bar=part("bar","pr",140,0,{w:84,d:74,h:24+actP*26,m:bad?"bad":safe?"sun":"acc",grow:1});
         const lim=part("pad","lm",140,0,{z:24+4*26,w:104,d:90,h:4,m:"sun"});
         return {B:[bl,bar,lim],L:[under(bl,safe?"안전 밸브 열림!":bad?"과압 경고!":"보일러"),above(bar,`${actP}기압`,{tone:bad?"bad":safe?"sun":"mute"})],W:[link(bl,bar)],V:[[140,0,205]]};
       }},
      {n:"공장의 이동",k:"개념",h:"강을 떠나 도시와 탄광 곁에 공장이 섰어요",legend:EX,
       b:`<p>물레방아 공장은 물살 센 강가에만 지을 수 있었고, 가뭄이나 한겨울엔 멈춰 섰어요.</p><p>빙글빙글 도는 증기기관이 나오면서 공장은 석탄·항구·사람이 모인 <b>도시 한가운데</b> 어디든 들어설 수 있게 됐어요.</p>`,
       r:`이 변화가 2장에서 볼 방적·직조 공장, 3장의 철도와 증기선으로 곧장 이어졌어요.`,
       scene:()=>{
         const r=part("tower","rv",-215,0,{w:80,d:74,h:100,st:"off"}), bl=part("industry1Boiler","bl",10,0,{heat:.85,stm:.85}), f=part("tower","ct",210,0,{w:92,d:84,h:132,m:"acc",icon:"gear"});
         return {B:[r,bl,f],L:[under(r,"옛 강가 공장 (가뭄 멈춤)"),above(bl,"회전 증기기관",{tone:"sun",dy:-34}),under(f,"도시 공장 (사계절 가동)")],W:[{...link(bl,f),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"엔진으로 이어짐",k:"개념",h:"피스톤과 크랭크는 오늘날 엔진의 뿌리예요",legend:EX,
       b:`<p>증기기관은 보일러(바깥)에서 불을 때 물을 끓이는 <b>외연기관</b>이에요. 뒷날 실린더 안에서 직접 연료를 태우는 내연기관으로 발전했지만, 피스톤·크랭크·플라이휠은 그대로 살아 남았어요.</p><p>오늘날 엔진의 자세한 작동 원리는 <b>기계 속 들여다보기(machine)</b> 앱에서 이어서 살펴볼 수 있어요.</p>`,
       scene:()=>{
         const b=part("industry1Boiler","bl",-225,0,{heat:.8,stm:.8}), c=part("industry1Cyl","cy",-25,0,{dbl:1,pist:.65,fill:"steam",wall:.9}), d=part("industry1Drive","cr",190,0,{kind:"crank",ang:.9,fly:.65});
         return {B:[b,c,d],L:[under(b,"바깥 보일러"),above(c,"실린더·피스톤",{tone:"sun",dy:-34}),under(d,"크랭크·플라이휠 → 오늘의 엔진")],W:[{...link(b,c),flow:go2(1.4,"sun",2)},{...link(c,d),flow:go2(1.4,"acc",2)}]};
       }}
    ]
  };
})();
