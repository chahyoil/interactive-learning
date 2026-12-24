"use strict";
/* ═════════ 3장 부서지는 이유 ═════════ */

/* ───────── 3장 전용 그림 부품 (material3*) ───────── */
{
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), q=v=>v.toFixed(1);

  // 1. 샤르피 충격 시험기: ang(추 각도, 0=아래, 음수=왼쪽, 양수=오른쪽), brk(0=온전, 1=휨, 2=부러짐), notch(0~2), cold(0/1)
  ART.material3Pendulum=(w,d,h,o)=>{
    const sm=o.cold?MAT.acc:MAT.sun, ang=(o.ang??-100)*Math.PI/180, brk=o.brk||0, nt=o.notch??2;
    const px=w*.5, py=d*.5, pz=h-18, L=h-52;
    let s=cube(0,0,0,w,d,12,MAT.navy);
    s+=cube(w*.34,d*.12,12,14,14,h-26,MAT.steel)+cube(w*.54,d*.12,12,14,14,h-26,MAT.steel);
    s+=cube(w*.30,d*.10,h-18,w*.42,18,12,MAT.navy);
    s+=cube(w*.42,d*.18,12,18,16,26,MAT.steel)+cube(w*.42,d*.66,12,18,16,26,MAT.steel);
    if(brk===0){
      s+=cube(w*.46,d*.22,22,12,d*.56,12,sm);
      if(nt===1) s+=onR(d*.45,25,d*.10,6,w*.46+12,"#24304a");
      if(nt===2) s+=pg([[w*.46+12,d*.46,34],[w*.46+12,d*.54,34],[w*.46+12,d*.50,26]],"#24304a");
    } else if(brk===1){
      s+=pg([[w*.46,d*.22,34],[w*.54,d*.22,34],[w*.64,d*.50,34],[w*.56,d*.50,34]],sm[0]);
      s+=pg([[w*.56,d*.50,34],[w*.64,d*.50,34],[w*.54,d*.78,34],[w*.46,d*.78,34]],sm[0]);
      s+=pg([[w*.46,d*.78,34],[w*.54,d*.78,34],[w*.54,d*.78,22],[w*.46,d*.78,22]],sm[1]);
      s+=pg([[w*.64,d*.50,34],[w*.54,d*.78,34],[w*.54,d*.78,22],[w*.64,d*.50,22]],sm[2]);
      s+=pg([[w*.54,d*.22,34],[w*.64,d*.50,34],[w*.64,d*.50,22],[w*.54,d*.22,22]],sm[2]);
    } else {
      s+=cube(w*.50,d*.16,22,12,d*.26,12,sm)+cube(w*.62,d*.58,22,12,d*.26,12,sm);
      s+=line([[w*.56,d*.44,28],[w*.62,d*.50,34],[w*.58,d*.55,24]],"var(--bad)",2.6);
    }
    const arc=[]; for(let deg=-105;deg<=105;deg+=15){ const r=deg*Math.PI/180; arc.push([px+Math.sin(r)*L,py,pz-Math.cos(r)*L]); }
    s+=line(arc,"rgba(90,100,120,.38)",1.6,'stroke-dasharray="4 5"');
    const hx=px+Math.sin(ang)*L, hz=pz-Math.cos(ang)*L;
    s+=line([[px,py,pz],[hx,py,hz]],"#24304a",5)+line([[px,py,pz],[hx,py,hz]],"#cbd5e1",2);
    const [ha,hb]=P(hx,py,hz), [pa,pb]=P(px,py,pz);
    s+=`<circle cx="${q(pa)}" cy="${q(pb)}" r="5" style="fill:#35445f"/>`;
    s+=`<polygon points="${q(ha-14)},${q(hb-9)} ${q(ha+14)},${q(hb-9)} ${q(ha+11)},${q(hb+10)} ${q(ha-11)},${q(hb+10)}" style="fill:var(--bad)"/>`;
    s+=`<polygon class="n" points="${q(ha-10)},${q(hb-6)} ${q(ha+10)},${q(hb-6)} ${q(ha+8)},${q(hb+2)} ${q(ha-8)},${q(hb+2)}" style="fill:var(--bad-l)"/>`;
    return s;
  };
  SIZE.material3Pendulum=[160,96,150];

  // 2. 부러진 면(파면): kind = ductile | brittle | fatigue | chevron | branch
  ART.material3Frac=(w,d,h,o)=>{
    const k=o.kind||"ductile", cx=w/2, cy=d/2;
    if(k==="chevron"){
      const orig=o.orig??0, rev=o.reveal||0;
      let s=cube(0,0,0,w,d,h,MAT.steel)+onF(4,4,w-8,h-8,d,"#b6c3d2");
      const mid=h/2;
      for(let i=0;i<7;i++){
        const x=16+(w-32)*(i+.5)/7;
        const dir=orig===0?-1:orig===2?1:(x<w/2?1:-1);
        if(orig===1&&Math.abs(x-w/2)<16) continue;
        const tip=x+dir*11, base=x-dir*9;
        s+=line([[base,d,mid+h*.30],[tip,d,mid],[base,d,mid-h*.30]],"#2c3b52",2.2);
        s+=line([[base,d,mid+h*.16],[tip-dir*2,d,mid],[base,d,mid-h*.16]],"rgba(255,255,255,.55)",1.3);
      }
      const ox=orig===0?12:orig===2?w-12:w/2, [oa,ob]=P(ox,d,mid);
      s+=rev?`<circle cx="${q(oa)}" cy="${q(ob)}" r="9" style="fill:var(--bad);opacity:.9"/><circle class="n" cx="${q(oa)}" cy="${q(ob)}" r="3.5" style="fill:#fff"/>`:`<circle class="n" cx="${q(oa)}" cy="${q(ob)}" r="4" style="fill:#4b5563"/>`;
      return s;
    }
    if(k==="branch"){
      const lv=o.lvl||2;
      let s=cube(0,0,0,w,d,h,MAT.white)+onT(3,3,w-6,d-6,h,"#d7eaf8");
      const ox=w*.14, oy=d*.5, [ia,ib]=P(ox,oy,h);
      s+=`<circle cx="${q(ia)}" cy="${q(ib)}" r="5" style="fill:var(--bad)"/>`;
      const rays=[[-0.36,-0.16],[0.02,0.02],[0.36,0.18]];
      rays.forEach(([dy1,dy2],idx)=>{
        const bx=ox+w*(lv===1?.52:lv===2?.34:.20), by=oy+d*dy1*.5;
        const ex=w*.93, ey=cl(oy+d*dy1,8,d-8);
        s+=line([[ox,oy,h],[bx,by,h],[ex,ey,h]],"#1e293b",2.2);
        if(lv>=1){
          const ey2=cl(by+d*(dy2+(idx===1?.22:idx===0?.18:-.18)),8,d-8);
          s+=line([[bx,by,h],[w*.91,ey2,h]],"#334155",1.8);
        }
        if(lv>=2){
          const bx2=bx+w*.24, by2=(by+ey)/2;
          s+=line([[bx2,by2,h],[w*.92,cl(by2+(idx%2?-22:24),8,d-8),h]],"#475569",1.5);
        }
        if(lv>=3){
          const bx3=ox+w*.13, by3=oy+d*dy1*.22;
          s+=line([[bx3,by3,h],[w*.68,cl(by3+(idx-1)*32+14,8,d-8),h]],"#475569",1.4);
          s+=line([[bx3,by3,h],[w*.74,cl(by3+(idx-1)*28-18,8,d-8),h]],"#64748b",1.3);
        }
      });
      return s;
    }
    const r0=Math.min(w,d)/2-4;
    if(k==="ductile"){
      const st=o.stage??3, cup=o.cup||0;
      if(st<3){
        const nk=st===0?.84:st===1?.74:.68, h1=h*.44, h2=h*.18;
        let s=cyl(cx,cy,0,r0,h1,MAT.steel)+cyl(cx,cy,h1,r0*nk,h2,MAT.acc)+cyl(cx,cy,h1+h2,r0,h-h1-h2,MAT.steel);
        const [a,b]=P(cx,cy,h1+h2/2), rx=r0*nk*RX;
        if(st>=1) for(let i=-2;i<=2;i++) s+=`<circle class="n" cx="${q(a+i*rx*.26)}" cy="${q(b+(i%2?2:-2))}" r="${st===1?3.2:4.5}" style="fill:#23211d"/>`;
        if(st===2) s+=`<path class="i" d="M${q(a-rx*.92)} ${q(b-7)}L${q(a-rx*.52)} ${q(b+4)}M${q(a+rx*.92)} ${q(b-7)}L${q(a+rx*.52)} ${q(b+4)}" style="stroke:var(--bad);stroke-width:2.8"/>`;
        return s;
      }
      const bh=cup?h*.52:h*.72, rn=r0*.78;
      let s=cyl(cx,cy,0,r0,bh*.55,MAT.steel)+cyl(cx,cy,bh*.55,rn,bh*.45,MAT.steel);
      const [a,b]=P(cx,cy,bh), rx=rn*RX, ry=rn*RY;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:#b9c3ce"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx*.72)}" ry="${q(ry*.72)}" style="fill:#6b7480"/>`;
      for(let i=0;i<14;i++){
        const ag=i*2.399, rr=Math.sqrt((i+.5)/14)*.58;
        s+=`<circle class="n" cx="${q(a+Math.cos(ag)*rx*rr)}" cy="${q(b+Math.sin(ag)*ry*rr)}" r="2.1" style="fill:#4b5563"/>`;
      }
      if(cup){
        const uz=bh+24, cr=rn*.70, [ua,ub]=P(cx,cy,uz);
        s+=`<polygon points="${q(ua-cr*RX)},${q(ub)} ${q(ua+cr*RX)},${q(ub)} ${q(ua)},${q(ub+13)}" style="fill:#7c8594"/>`;
        s+=cyl(cx,cy,uz,rn,16,MAT.steel)+cyl(cx,cy,uz+16,r0,16,MAT.steel);
      }
      return s;
    }
    if(k==="brittle"){
      const bh=h*.76;
      let s=cyl(cx,cy,0,r0,bh,MAT.steel);
      const [a,b]=P(cx,cy,bh), rx=r0*RX, ry=r0*RY;
      const cols=["#f5f9ff","#c7d9ee","#eef5fc","#9cb4ce","#dce8f5","#b2c7de"];
      const N=12, mx=a+rx*.1, my=b-ry*.08;
      for(let i=0;i<N;i++){
        const t1=i/N*2*Math.PI, t2=(i+1)/N*2*Math.PI;
        s+=`<polygon points="${q(mx)},${q(my)} ${q(a+Math.cos(t1)*rx)},${q(b+Math.sin(t1)*ry)} ${q(a+Math.cos(t2)*rx)},${q(b+Math.sin(t2)*ry)}" style="fill:${cols[i%cols.length]};stroke:#64748b;stroke-width:.9"/>`;
      }
      s+=`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:var(--outline);stroke-width:1.9"/>`;
      return s;
    }
    const bh=h*.76, ff=cl(o.finalFrac??.30,.12,.78), uCut=1-2*ff;
    let s=cyl(cx,cy,0,r0,bh,MAT.steel);
    const [a,b]=P(cx,cy,bh), rx=r0*RX, ry=r0*RY;
    s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:#dbe6f2"/>`;
    for(const rad of [0.30,0.58,0.88,1.18,1.48,1.76]){
      const ptsA=[];
      for(let i=-24;i<=24;i++){
        const ag=i/24*Math.PI*.48, u=-1+rad*Math.cos(ag), v=rad*Math.sin(ag);
        if(u*u+v*v<=.95&&u<uCut-.04) ptsA.push(`${q(a+u*rx)},${q(b+v*ry)}`);
      }
      if(ptsA.length>2) s+=`<polyline class="i" points="${ptsA.join(" ")}" style="fill:none;stroke:#64748b;stroke-width:1.6"/>`;
    }
    const vMax=Math.sqrt(Math.max(0,1-uCut*uCut)), poly=[];
    for(let i=0;i<=8;i++){
      const v=-vMax+2*vMax*i/8, jag=(i%2?-.04:.04);
      poly.push(`${q(a+(uCut+jag)*rx)},${q(b+v*ry)}`);
    }
    const aBot=Math.atan2(vMax,uCut), aTop=Math.atan2(-vMax,uCut);
    for(let i=0;i<=14;i++){
      const ag=aBot+(aTop-aBot)*i/14;
      poly.push(`${q(a+Math.cos(ag)*rx)},${q(b+Math.sin(ag)*ry)}`);
    }
    s+=`<polygon points="${poly.join(" ")}" style="fill:#6c5c52"/>`;
    for(let i=0;i<10;i++){
      const u=uCut+.08+(1-uCut-.14)*((i*37%10)/10), vm=Math.sqrt(Math.max(0,1-u*u))*.75, v=((i*53%11)/5.5-1)*vm;
      if(u*u+v*v<.9) s+=`<circle class="n" cx="${q(a+u*rx)}" cy="${q(b+v*ry)}" r="1.9" style="fill:#3b312b"/>`;
    }
    s+=`<circle cx="${q(a-.92*rx)}" cy="${q(b)}" r="4.2" style="fill:var(--bad)"/>`;
    s+=`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none;stroke:var(--outline);stroke-width:1.9"/>`;
    return s;
  };
  SIZE.material3Frac=[140,110,120];

  // 3. 금속 시편 (터빈 날개 / 도금·부식 판): kind = blade | plate
  ART.material3Metal=(w,d,h,o)=>{
    if(o.kind==="blade"){
      const hot=cl(o.hot||0,0,1), st=cl(o.stretch||0,0,1), gr=o.grain??0;
      const bm=hot<.3?MAT.steel:hot<.65?MAT.sun:MAT.bad;
      const rw=w*.54, rd=d*.58, rh=22, bw=w*.42, bd=d*.28, bh=(h-34)*(.72+.28*st);
      const bx=(w-bw)/2, by=(d-bd)/2;
      let s=cube((w-rw)/2,(d-rd)/2,0,rw,rd,rh,MAT.navy)+cube(bx,by,rh,bw,bd,bh,bm);
      const Y=by+bd;
      if(gr===0){
        for(let r=1;r<5;r++){
          const zz=rh+bh*r/5;
          s+=line([[bx+2,Y,zz],[bx+bw*.35,Y,zz+(r%2?3:-3)],[bx+bw*.7,Y,zz+(r%2?-2:3)],[bx+bw-2,Y,zz]],"rgba(30,36,50,.55)",1.4);
          if(hot>.45) for(let k=0;k<3;k++){ const [va,vb]=P(bx+bw*(.22+k*.28),Y,zz); s+=`<circle class="n" cx="${q(va)}" cy="${q(vb)}" r="2.2" style="fill:#7f1d1d"/>`; }
        }
        for(let c=1;c<3;c++) s+=line([[bx+bw*c/3,Y,rh+3],[bx+bw*c/3+(c%2?3:-3),Y,rh+bh*.5],[bx+bw*c/3,Y,rh+bh-3]],"rgba(30,36,50,.45)",1.2);
      } else if(gr===1){
        for(let c=1;c<4;c++) s+=line([[bx+bw*c/4,Y,rh+2],[bx+bw*c/4,Y,rh+bh-2]],"rgba(30,36,50,.55)",1.5);
      } else {
        s+=line([[bx+bw*.2,Y,rh+bh*.25],[bx+bw*.75,Y,rh+bh*.80]],"rgba(255,255,255,.55)",2.2);
        s+=line([[bx+bw*.32,Y,rh+bh*.18],[bx+bw*.82,Y,rh+bh*.68]],"rgba(255,255,255,.35)",1.4);
      }
      if(o.lim) s+=line([[bx-12,Y,h-4],[bx+bw+12,Y,h-4]],"var(--bad)",2.2,'stroke-dasharray="5 4"');
      return s;
    }
    const bh=Math.round(h*.48), coat=o.coat||"none", scr=o.scratch||0, rust=cl(o.rust||0,0,1), wet=o.wet||0, salt=o.salt||0, crk=cl(o.crack||0,0,1);
    const baseM=MAT[o.m||"steel"]||MAT.steel;
    let s=cube(0,0,0,w,d,bh,baseM), topZ=bh;
    if(coat!=="none"){
      const ch=coat==="cr"?4:8, cm=coat==="paint"?MAT.acc:coat==="zinc"?MAT.teal:coat==="tin"?MAT.sun:["#e3faf4","#bdece0","#93dac9"];
      if(scr){
        s+=cube(0,0,bh,w*.43,d,ch,cm)+cube(w*.57,0,bh,w*.43,d,ch,cm);
        s+=onT(w*.43,0,w*.14,d,bh+1,coat==="zinc"&&wet?"#d8e2ec":rust>0?"#8a2d1f":"#cbd5e1");
        if(coat==="zinc"&&wet) s+=line([[w*.41,d*.5,bh+ch+2],[w*.50,d*.5,bh+2]],"#357c79",2.4)+line([[w*.59,d*.5,bh+ch+2],[w*.50,d*.5,bh+2]],"#357c79",2.4);
      } else {
        s+=cube(0,0,bh,w,d,ch,cm);
      }
      if(coat==="cr") s+=line([[w*.15,d*.2,bh+ch],[w*.42,d*.8,bh+ch]],"rgba(255,255,255,.75)",2)+line([[w*.56,d*.2,bh+ch],[w*.82,d*.8,bh+ch]],"rgba(255,255,255,.6)",1.5);
      topZ=bh+ch;
    }
    if(wet) s+=onT(w*.08,d*.12,w*.84,d*.76,topZ+.5,"rgba(68,148,228,.24)");
    if(salt) for(let i=0;i<7;i++){ const [sa,sb]=P(w*(.15+((i*29)%70)/100),d*(.18+((i*47)%64)/100),topZ+1); s+=`<circle class="n" cx="${q(sa)}" cy="${q(sb)}" r="2" style="fill:#fff"/>`; }
    if(rust>0){
      const n=Math.max(2,Math.round(rust*12));
      for(let i=0;i<n;i++){
        const rx=scr?w*(.43+((i*17)%14)/100):w*(.14+((i*31)%72)/100);
        const ry=d*(.16+((i*43)%68)/100), rr=(4+rust*8)*(i%2?.8:1.1);
        s+=disc(rx,ry,scr?bh+1:topZ+1,rr,i%2?"#b4412f":"#8a2d1f",NOL);
      }
    }
    if(crk>0){
      const len=w*.38*crk;
      s+=line([[w*.5,d,bh],[w*.5-3,d,bh-bh*.35*crk],[w*.5+4,d,bh-bh*.75*crk]],"#7f1d1d",2.8);
      s+=line([[w*.5,d,topZ],[w*.5-3,d-len*.5,topZ],[w*.5+2,d-len,topZ]],"#7f1d1d",2.6);
    }
    return s;
  };
  SIZE.material3Metal=[140,86,130];
}

/* ═════════ 기존 레슨 1: 금이 자라는 이유 (5 → 8단계) ═════════ */
{
  const FIL=[0.5,1,2,4,6,8,10], ktFil=r=>1+0.85*Math.sqrt(10/r);
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1);
  const tag=(id,x,y,z,text,tone="",dy=0)=>({id,x,y,z,dy,text,tone});
  const col=(id,x,name,h,val,tone="acc")=>({B:[{id:id+"c",x:x+8,y:0,z:0,w:68,d:44,h:Math.max(3,h),tone,grow:1},{id:id+"n",x,y:54,z:0,w:84,d:34,h:28,face:name,fs:17,tone:"dark"}],L:[tag(id+"v",x+42,22,Math.max(3,h),val,"",-24)]});
  const mix=(...a)=>({B:a.flatMap(s=>s.B||[]),L:a.flatMap(s=>s.L||[]),W:a.flatMap(s=>s.W||[]),V:a.flatMap(s=>s.V||[])});
  const stepPlate=r=>{
    const x0=-250, x1=-130, x2=-10, hW=176, hN=106, dz=(hW-hN)/2, rr=Math.min(dz-2,3+r*3.0), N=8;
    const top=[[x0,hW],[x1-rr,hW]];
    for(let i=0;i<=N;i++){ const ag=Math.PI/2*i/N; top.push([x1+rr*(1-Math.cos(ag)),hN+rr*(1-Math.sin(ag))]); }
    top.push([x2,hN],[x2,dz]);
    const bot=[];
    for(let i=N;i>=0;i--){ const ag=Math.PI/2*i/N; bot.push([x1+rr*(1-Math.cos(ag)),dz-rr*(1-Math.sin(ag))]); }
    bot.push([x1-rr,0],[x0,0]);
    return prism("stp",[...top,...bot],{y:-12,t:24,tone:""});
  };
  const openSig=ang=>100*Math.sin(ang*Math.PI/180)**2;
  const kVal=(surf,flen)=>(surf?1.12*120*Math.sqrt(Math.PI*flen/1000):120*Math.sqrt(Math.PI*(flen/2)/1000));

  more(KEEP["crack"],{
    init:{fil:2,cang:90,surf:1,flen:2},
    goals:[["모서리를 둥글게 깎기",0],["금의 방향과 벌어지는 힘",1],["겉면 금이 더 위험한 이유",2]],
    steps:[
      {n:"모서리 깎기",k:"직접 해보기",h:"직각 모서리는 금처럼 힘이 몰려요",legend:"단차 높이 10mm 판의 모서리 반지름으로 어림한 값이에요.",
       b:`<p>축 굵기가 갑자기 바뀌거나 <b>직각 모서리</b>면 힘이 급히 꺾이며 몰려요. 둥글게 깎으면 크게 줄어요.</p>`,
       c:S=>{ const r=FIL[S.fil], kt=ktFil(r); return ctl(range("모서리 반지름","fil",S.fil,0,6,1,r+"mm","날카롭게","둥글게"))+`<p>평균의 약 <b>${f1(kt)}배</b>예요. ${kt>3?"직각에 가까워 금이 시작되기 쉬워요.":kt>2.2?"둥글리니 몰리는 힘이 줄었어요.":"힘이 부드럽게 흘러 안전해요."}</p>`; },
       r:`초기 여객기의 네모 창문에서 금이 자란 사고 뒤, 창문을 둥글게 만들어요.`,
       hud:S=>{ const r=FIL[S.fil]; return [["모서리 반지름",r+"mm",0],["모서리 응력",f1(ktFil(r))+"배",1]]; },
       scene:S=>{ const r=FIL[S.fil], kt=ktFil(r), p=stepPlate(r);
         return mix({B:[p,{id:"cr1",x:-134,y:14,z:104,w:12,d:2,h:12,...WHEEL,tone:kt>2.5?"bad thin":"sun thin"},{id:"cr2",x:-134,y:14,z:32,w:12,d:2,h:12,...WHEEL,tone:kt>2.5?"bad thin":"sun thin"}],
           W:[{p:[[-256,12,88],[-296,12,88]],tone:"bad",arrow:1,over:1},{p:[[-4,0,88],[36,0,88]],tone:"bad",arrow:1,over:1}],V:[[-296,12,0],[240,0,180]]},
           col("m",55,"평균",22,"1배",""),col("t",175,"모서리",kt*22,f1(kt)+"배",kt>2.5?"bad":"acc")); }},
      {n:"금의 방향",k:"직접 해보기",h:"당기는 방향과 수직인 금이 위험해요",legend:SIM,
       b:`<p>같은 금이라도 <b>놓인 방향</b>에 따라 벌어지는 힘이 달라요. 당기는 방향과 직각(90°)일 때 가장 크게 열려요.</p>`,
       c:S=>{ const sn=openSig(S.cang); return ctl(range("금의 각도","cang",S.cang,0,90,15,S.cang+"도","나란히","수직"))+`<p>100 × sin²(${S.cang}°) = <b>${Math.round(sn)}MPa</b>. ${S.cang===0?"나란해서 거의 안 벌어져요.":S.cang<=30?"비스듬해 벌어지는 힘이 작아요.":S.cang<75?"절반 안팎의 힘이 벌려요.":"당기는 힘이 그대로 벌려 가장 위험해요."}</p>`; },
       r:`원통 파이프는 둘레 힘이 커서 길이 방향 금이 특히 위험해요.`,
       hud:S=>[["금의 각도",S.cang+"도",0],["벌리는 응력",Math.round(openSig(S.cang))+"MPa",1]],
       scene:S=>{ const sn=openSig(S.cang), rad=S.cang*Math.PI/180, dx=Math.cos(rad)*42, dz=Math.sin(rad)*42, cx=-130, cz=95;
         return mix({B:[{id:"pl",x:-250,y:-12,z:0,w:240,d:24,h:190,tone:""}],
           W:[{p:[[-256,14,cz],[-296,14,cz]],tone:"bad",arrow:1,over:1},{p:[[-4,0,cz],[36,0,cz]],tone:"bad",arrow:1,over:1},{p:[[cx-dx,15,cz-dz],[cx+dx,15,cz+dz]],tone:sn>60?"bad thick":sn>20?"sun thick":"solid thick",over:1}],
           V:[[-296,14,0],[240,0,190]]},col("m",55,"당김",100,"100",""),col("t",175,"벌림",Math.max(4,sn),Math.round(sn)+"MPa",sn>60?"bad":sn>20?"sun":"acc")); }},
      {n:"겉면의 금",k:"직접 해보기",h:"같은 크기라도 겉면 흠집이 위험해요",legend:"응력 120MPa, 파괴 인성 한계 20 MPa√m인 재료의 계산이에요.",
       b:`<p>판 속의 금은 양쪽이 붙잡아 줘요. 반면 <b>겉면 금</b>은 한쪽이 열려 있어 끝이 훨씬 크게 벌어져요.</p>`,
       c:S=>{ const kv=kVal(S.surf,S.flen), br=kv>=20; return ctl(picks("위치","surf",["판 속","겉면"],S.surf)+GAP+range("금 전체 길이","flen",S.flen,1,10,1,S.flen+"mm","1mm","10mm"))+`<p>끝 세기 <b>${f1(kv)} MPa√m</b>. ${S.surf?"속 금보다 약 <b>1.58배</b> 커요.":"겉면 금보다 덜 벌어져요."} ${br?"한계 20을 넘어 깨져요!":"한계 20 아래라 버텨요."}</p>`; },
       hud:S=>{ const kv=kVal(S.surf,S.flen); return [["위치",S.surf?"겉면":"판 속",0],["금 끝 세기",f1(kv)+" MPa√m",1],["판정",kv>=20?"깨져요":"버텨요",1]]; },
       scene:S=>{ const kv=kVal(S.surf,S.flen), br=kv>=20, len=10+S.flen*7, cx=-130, cz=95;
         const ck=S.surf?{p:[[cx,15,190],[cx,15,190-len]],tone:"bad thick",over:1}:{p:[[cx,15,cz-len/2],[cx,15,cz+len/2]],tone:"bad thick",over:1};
         return mix({B:[{id:"pl",x:-250,y:-12,z:0,w:240,d:24,h:190,tone:br?"bad":""}],
           W:[{p:[[-256,14,cz],[-296,14,cz]],tone:"bad",arrow:1,over:1},{p:[[-4,0,cz],[36,0,cz]],tone:"bad",arrow:1,over:1},ck],
           V:[[-296,14,0],[240,0,190]]},col("m",55,"한계",100,"20",""),col("t",175,"금 끝",Math.min(145,kv/20*100),f1(kv),br?"bad":"acc")); }}
    ]
  });
}

/* ═════════ 기존 레슨 2: 반복하면 부러지는 이유 (6 → 8단계) ═════════ */
{
  const B1=Math.log10(450/200)/3, ST=s=>s<=200?Infinity:1e3*(s/450)**(-1/B1), SU=600;
  const goodman=(sm,sa)=>sa/(1-sm/SU);
  const SURF=[["매끈함",1.00],["깎음",0.85],["주물",0.70],["녹·흠집",0.55]];
  const lgH=n=>n===Infinity?150:Math.max(10,Math.min(145,(Math.log10(Math.max(100,n))-2)*32));

  more(KEEP["fatigue"],{
    init:{sm:150,sa:180,surf:0,fsa:180},
    goals:[["평균 힘에 따른 수명 변화",0],["표면 흠집이 피로를 앞당기는 이유",1]],
    steps:[
      {n:"평균 힘",k:"직접 해보기",h:"당긴 채 흔들면 수명이 확 줄어요",legend:"인장 강도 600MPa 강철에 굿맨 식을 적용했어요.",
       b:`<p>흔들리는 폭이 같아도 <b>평균 당김 힘</b>이 크면 금이 벌어진 채 흔들려 수명이 크게 줄어요.</p>`,
       c:S=>{ const eq=goodman(S.sm,S.sa), N=ST(eq); return ctl(range("평균 당김","sm",S.sm,0,300,50,S.sm+"MPa","0","300")+range("흔들림 폭","sa",S.sa,120,260,20,S.sa+"MPa","120","260"))+`<p>체감 진폭 약 <b>${Math.round(eq)}MPa</b>. ${N===Infinity?"200MPa 아래라 계속 버텨요.":`약 <b>${big(N)}번</b>으로 줄어요.`}</p>`; },
       r:`표면을 눌러 두면(압축) 금이 닫혀 피로 수명이 길어져요.`,
       hud:S=>{ const eq=goodman(S.sm,S.sa), N=ST(eq); return [["체감 진폭",Math.round(eq)+"MPa",1],["어림 수명",N===Infinity?"계속":big(N)+"번",1]]; },
       scene:S=>{ const eq=goodman(S.sm,S.sa), N0=ST(S.sa), N=ST(eq);
         const wave=seq(29,i=>Math.max(.02,Math.min(.98,(S.sm+S.sa*Math.sin(i/28*Math.PI*6)+260)/860)));
         const mon=part("monitor","wv",-190,0,{w:180,d:62,h:140,data:wave,st:N===Infinity?"ok":N>5e4?"busy":"bad"});
         const b0=part("bar","l0",50,0,{w:62,d:54,h:lgH(N0),m:"steel",grow:1});
         const b1=part("bar","l1",215,0,{w:62,d:54,h:lgH(N),m:N===Infinity?"green":N>5e4?"sun":"bad",grow:1});
         return {B:[mon,b0,b1],L:[under(mon,`평균 ${S.sm} ± ${S.sa}`),above(b0,N0===Infinity?"계속":big(N0)+"번",{tone:"mute"}),under(b0,"평균 0",{dy:52}),above(b1,N===Infinity?"계속":big(N)+"번",{tone:N===Infinity?"ok":"bad"}),under(b1,"지금 수명",{dy:52})],V:[[255,0,175]]}; }},
      {n:"표면 흠집",k:"직접 해보기",h:"피로 금은 거의 겉면에서 시작해요",legend:"표면 상태별 피로 한계 계수로 계산했어요.",
       b:`<p>겉면이 거칠거나 흠집이 있으면 응력이 몰려요. <b>같은 강철</b>도 표면 상태에 따라 한계가 달라져요.</p>`,
       c:S=>{ const [,ka]=SURF[S.surf], lim=Math.round(200*ka), N=ST(S.fsa/ka); return ctl(picks("표면","surf",SURF.map(x=>x[0]),S.surf)+GAP+range("응력 진폭","fsa",S.fsa,120,260,20,S.fsa+"MPa","120","260"))+`<p>피로 한계 <b>${lim}MPa</b>. ${N===Infinity?"한계 아래라 계속 버텨요.":`약 <b>${big(N)}번</b> 만에 부러져요.`}</p>`; },
       r:`중요한 축은 매끈하게 갈고 쇠구슬로 표면을 눌러 둬요.`,
       hud:S=>{ const [,ka]=SURF[S.surf], N=ST(S.fsa/ka); return [["피로 한계",Math.round(200*ka)+"MPa",1],["어림 수명",N===Infinity?"계속":big(N)+"번",1]]; },
       scene:S=>{ const [nm,ka]=SURF[S.surf], lim=Math.round(200*ka), N=ST(S.fsa/ka);
         const pl=part("material3Metal","sp",-185,0,{kind:"plate",w:145,d:86,h:108,coat:S.surf===0?"cr":"none",scratch:S.surf>=2?1:0,rust:S.surf===3?.75:S.surf===2?.2:0});
         const b0=part("bar","lm",45,0,{w:60,d:52,h:lim*.65,m:"acc",grow:1});
         const b1=part("bar","ap",220,0,{w:60,d:52,h:S.fsa*.65,m:N===Infinity?"green":"bad",grow:1});
         return {B:[pl,b0,b1],L:[under(pl,nm),above(b0,`한계 ${lim}`),under(b0,"피로 한계",{dy:50}),above(b1,`${S.fsa}MPa`,{tone:N===Infinity?"ok":"bad"}),under(b1,"거는 힘",{dy:50})],V:[[255,0,185]]}; }}
    ]
  });
}

/* ═════════ 새 레슨 1: 갑자기 세게 맞으면 (IMPACT, 7단계) ═════════ */
const IMPACT=(()=>{
  const G=9.8, MASS=20, H1=1.5;
  const MATS=[["주철",12,2],["고탄소강",35,2],["알루미늄",70,1],["무른 강철",160,1]];
  const hAfter=E=>Math.max(.05,H1-E/(MASS*G));
  const angAfter=E=>Math.round(Math.acos(Math.max(-.95,Math.min(1,1-hAfter(E)/1.25)))*180/Math.PI);
  const TMAT=[
    {n:"단단한 강철",pk:900,end:2,area:14,f:e=>900*(1-(1-e/2)**2),desc:"강하지만 거의 안 늘어나 충격을 적게 먹어요."},
    {n:"무른 강철",pk:400,end:28,area:98,f:e=>e<1?400*e:400-30*((e-1)/27)**2,desc:"길게 늘어나며 충격을 잔뜩 먹어요."},
    {n:"질긴 합금강",pk:750,end:18,area:118,f:e=>e<1?750*e:750-50*((e-1)/17)**2,desc:"강하고 꽤 늘어나 넓이가 가장 커요."}
  ];
  const NE=[210,135,75];
  const eTemp=(cmat,T)=>cmat?62+0.03*T:12+148/(1+Math.exp(-T/12));
  const eShip=(ship,sea)=>{ const T=[20,0,-2][sea], dbtt=ship?-45:15; return 12+148/(1+Math.exp(-(T-dbtt)/11)); };
  const ENVS=[["실내 +15℃",15],["배관 -30℃",-30],["탱크 -160℃",-160]];
  const PICKS=[["탄소강",0],["저온 합금강",-50],["알루미늄",-270]];
  const checkPick=(env,pk)=>{
    const T=ENVS[env][1], dbtt=PICKS[pk][1], safe=T>=dbtt+10;
    if(!safe) return [0,"천이 온도보다 추워 <b>충격에 깨질 위험</b>이 커요!"];
    if(env===0&&pk===0) return [1,"<b>딱 알맞아요!</b> 상온이라 탄소강으로 안전하고 경제적이에요."];
    if(env===1&&pk===1) return [1,"<b>딱 알맞아요!</b> 영하 30℃에서도 여유 있게 버텨요."];
    if(env===2&&pk===2) return [1,"<b>정확해요!</b> 천이 온도가 없는 알루미늄이 영하 160℃를 버텨요."];
    return [1,"안전해요! 다만 비용까지 따지면 더 알맞은 후보도 있어요."];
  };
  const board=(id,x=-220,y=-140,w=440,h=170)=>({box:{id,x,y,z:0,w,d:10,h},at:(u,v)=>[x+12+Math.max(0,Math.min(1,u))*(w-24),y+11,10+Math.max(0,Math.min(1,v))*(h-20)]});

  return {id:"impact",title:"갑자기 세게 맞으면",sub:"천천히 당길 때와 달리, 갑자기 맞으면 재료가 미처 늘어나지 못하고 깨져요.",legend:SIM,key:"충격 샤르피 인성 질김 천이온도 DBTT 취성",
    init:()=>({step:0,mat:3,sw:1,tmat:1,notch:2,cmat:0,temp:20,ship:0,sea:1,env:1,pick:0}),
    enter:S=>{ S.sw=1; },
    changed:(S,k)=>{ if(k==="mat") S.sw=1; },
    acts:{swing:(S,dt)=>{ if(S.sw>=1) S.sw=0; S.sw=Math.min(1,S.sw+dt*1.1); return S.sw<1; }},
    goals:[["속도에 따라 달라지는 깨짐",0],["추로 충격 에너지 계산하기",1],["강함과 질김의 차이",2],["추운 날 깨지는 강철(천이 온도)",4],["사용 온도에 맞는 재료 고르기",6]],
    hud:S=>[
      ()=>[["천천히 당김","휘며 버텨요",0],["갑자기 때림","뚝 깨질 수 있어요",1]],
      ()=>{ const E=MATS[S.mat][1]; return [["올라간 높이",hAfter(E).toFixed(2)+"m",0],["흡수 에너지",E+"J",1]]; },
      ()=>{ const m=TMAT[S.tmat]; return [["강함(최대)",m.pk+"MPa",0],["질김(넓이)",m.area+" MJ/m³",1]]; },
      ()=>[["홈 모양",["없음","둥근 홈","V자 홈"][S.notch],0],["흡수 에너지",NE[S.notch]+"J",1]],
      ()=>[["온도",(S.temp>0?"+":"")+S.temp+"℃",0],["흡수 에너지",Math.round(eTemp(S.cmat,S.temp))+"J",1]],
      ()=>{ const E=eShip(S.ship,S.sea); return [["바닷물",["+20℃","0℃","-2℃"][S.sea],0],["흡수 에너지",Math.round(E)+"J",1],["판정",E<30?"취성 위험":"안전",1]]; },
      ()=>{ const [ok]=checkPick(S.env,S.pick); return [["사용 온도",ENVS[S.env][1]+"℃",0],["안전 판정",ok?"안전해요":"깨질 위험!",1]]; }
    ][S.step](),
    steps:[
      {n:"때릴 때",k:"개념",h:"천천히 당기면 휘고 확 치면 깨져요",legend:EX,
       b:`<p>찰흙을 천천히 당기면 길게 늘어나지만 <b>갑자기 확 당기면</b> 뚝 끊어져요.</p><p>금속도 너무 빨리 맞으면 원자가 미끄러질 시간이 모자라 늘어나기 전에 깨져요.</p>`,
       r:`변형 속도가 빠를수록 재료는 더 뻣뻣해지고 깨지기 쉬워져요.`,
       scene:()=>{ const a=part("material3Pendulum","p1",-165,0,{ang:32,brk:1,notch:0}), b=part("material3Pendulum","p2",165,0,{ang:82,brk:2,notch:2,cold:1});
         return {B:[a,b],L:[under(a,"천천히 → 휘어짐",{tone:"ok"}),under(b,"갑자기 → 뚝 깨짐",{tone:"bad"})]}; }},
      {n:"추 시험",k:"직접 해보기",h:"추가 덜 올라간 만큼 재료가 먹었어요",legend:"질량 20kg 추를 1.50m 높이에서 놓았을 때의 계산이에요.",
       b:`<p><b>샤르피 시험</b>은 무거운 추로 시편을 때려요. 시편을 부수며 잃은 만큼 추가 <b>덜 올라가요.</b></p>`,
       c:S=>{ const [,E]=MATS[S.mat], h2=hAfter(E); return ctl(picks("시편","mat",MATS.map(x=>x[0]),S.mat)+GAP+playBtn("swing","추 다시 놓기",16))+`<p>20×9.8×(1.50−${h2.toFixed(2)}) = <b>약 ${E}J</b>. ${E>100?"추가 멈칫하며 충격을 많이 먹었어요.":E>40?"중간쯤 흡수했어요.":"추가 거의 그대로 지나가며 뚝 부러졌어요."}</p>`; },
       scene:S=>{ const [,E,bk]=MATS[S.mat], h2=hAfter(E), endA=angAfter(E), ang=-105+(endA+105)*S.sw, hit=S.sw>.52?bk:0;
         const pen=part("material3Pendulum","pen",-160,0,{ang,brk:hit,notch:2});
         const b1=part("bar","h1",65,0,{w:58,d:50,h:150,m:"steel",grow:1}), b2=part("bar","h2",210,0,{w:58,d:50,h:h2*100,m:E>100?"green":E>40?"sun":"bad",grow:1});
         return {B:[pen,b1,b2],L:[under(pen,"충격 시험기"),above(b1,"1.50m",{tone:"mute"}),under(b1,"처음 높이"),above(b2,h2.toFixed(2)+"m",{tone:E>100?"ok":"bad"}),under(b2,"나중 높이")],V:[[245,0,175]]}; }},
      {n:"질김의 뜻",k:"직접 해보기",h:"충격을 먹는 힘은 곡선 아래 넓이예요",legend:EX,
       b:`<p>최대 힘(<b>강함</b>)과 부서질 때까지 먹는 에너지(<b>질김</b>)는 달라요. 곡선 <b>아래 넓이</b>가 질김이에요.</p>`,
       c:S=>{ const m=TMAT[S.tmat]; return ctl(picks("재료","tmat",TMAT.map(x=>x.n),S.tmat))+`<p>최대 <b>${m.pk}MPa</b>, 끊어짐 <b>${m.end}%</b>, 넓이 약 <b>${m.area} MJ/m³</b>. ${m.desc}</p>`; },
       r:`범퍼나 다리 강재는 부러지기 전에 충격을 먹는 질김이 꼭 필요해요.`,
       scene:S=>{ const bd=board("bd",-220,-130,440,165);
         const W=TMAT.map((m,i)=>({p:seq(41,k=>{ const e=m.end*k/40; return bd.at(e/30,m.f(e)/960); }),tone:i===S.tmat?"acc":"mute",over:1}));
         const m=TMAT[S.tmat], b1=part("bar","st",-95,75,{w:72,d:54,h:m.pk/900*95,m:"navy",grow:1}), b2=part("bar","tg",95,75,{w:72,d:54,h:m.area/120*95,m:"sun",grow:1});
         return {B:[bd.box,b1,b2],W,L:[above(b1,`강함 ${m.pk}MPa`),above(b2,`질김 ${m.area}`,{tone:"sun"})],V:[[220,100,175]]}; }},
      {n:"홈의 효과",k:"직접 해보기",h:"작은 V자 홈이 충격을 확 줄여요",legend:EX,
       b:`<p>시험 시편에는 일부러 <b>V자 홈</b>(노치)을 파요. 홈 끝에 힘이 몰려 실제 흠집처럼 까다롭게 시험해요.</p>`,
       c:S=>ctl(picks("시편 모양","notch",["홈 없음","둥근 홈","V자 홈"],S.notch))+`<p>흡수 에너지 약 <b>${NE[S.notch]}J</b>. ${["흠집이 없어 크게 휘며 충격을 잔뜩 먹어요.","둥근 홈에 힘이 몰려 에너지가 줄었어요.","뾰족한 V자 홈에서 금이 바로 달려 크게 떨어져요."][S.notch]}</p>`,
       scene:S=>{ const pen=part("material3Pendulum","pen",-195,0,{ang:angAfter(NE[S.notch]),brk:S.notch===2?2:1,notch:S.notch});
         const bs=NE.map((e,i)=>part("bar","n"+i,-10+i*125,0,{w:54,d:48,h:e*.68,m:i===S.notch?(i===2?"bad":"sun"):"steel",grow:1}));
         return {B:[pen,...bs],L:[under(pen,"충격 시험"),...bs.map((b,i)=>above(b,NE[i]+"J",{tone:i===S.notch?(i===2?"bad":"sun"):"mute"})),under(bs[1],"홈 모양별 에너지")],V:[[270,0,175]]}; }},
      {n:"추운 날",k:"직접 해보기",h:"강철은 추워지면 유리처럼 깨져요",legend:"탄소강과 알루미늄의 대표적인 온도별 충격 에너지 곡선이에요.",
       b:`<p>보통 강철은 추워지면 갑자기 <b>유리처럼 깨져요.</b> 이 경계를 <b>천이 온도</b>라고 해요.</p>`,
       c:S=>{ const E=eTemp(S.cmat,S.temp); return ctl(picks("금속","cmat",["탄소강","알루미늄"],S.cmat)+GAP+range("온도","temp",S.temp,-60,60,10,(S.temp>0?"+":"")+S.temp+"℃","-60℃","+60℃"))+`<p>약 <b>${Math.round(E)}J</b>. ${S.cmat?"알루미늄은 천이 온도가 없어 추워도 질겨요.":E<30?"천이 온도 아래라 <b>충격에 뚝 깨져요!</b>":E<90?"성질이 급히 바뀌는 구간이에요.":"따뜻해 휘며 충격을 잘 버텨요."}</p>`; },
       r:`체심·면심 원자 쌓임 차이예요. 초저온 탱크에 알루미늄을 써요.`,
       scene:S=>{ const bd=board("bd",-220,-145,440,165), E=eTemp(S.cmat,S.temp);
         const c0={p:seq(41,i=>{ const t=-60+i*3; return bd.at(i/40,eTemp(0,t)/180); }),tone:S.cmat===0?"acc":"mute",over:1};
         const c1={p:seq(41,i=>{ const t=-60+i*3; return bd.at(i/40,eTemp(1,t)/180); }),tone:S.cmat===1?"acc":"mute",over:1};
         const q=bd.at((S.temp+60)/120,E/180), dot={id:"now",x:q[0]-8,y:q[1],z:q[2]-8,w:16,d:8,h:16,...WHEEL,tone:"sun thin"};
         const pen=part("material3Pendulum","pen",0,65,{ang:angAfter(E),brk:E<35?2:1,notch:2,cold:S.temp<=0?1:0});
         return {B:[bd.box,dot,pen],W:[c0,c1],L:[{id:"t0",x:-200,y:-125,z:0,dy:22,text:"-60℃",tone:"mute"},{id:"t1",x:200,y:-125,z:0,dy:22,text:"+60℃",tone:"mute"},under(pen,`${Math.round(E)}J · ${E<35?"취성 깨짐":"연성 휨"}`,{tone:E<35?"bad":"ok"})],V:[[220,115,175]]}; }},
      {n:"겨울 바다",k:"직접 해보기",h:"차가운 바다에서 선체가 갈라졌어요",legend:"바닷물 온도와 강철 천이 온도의 차이를 계산했어요.",
       b:`<p>20세기 중반 겨울 바다에서 배 선체가 갈라진 사고는 당시 강철의 <b>천이 온도가 영상(+15℃)</b>이었기 때문이에요.</p>`,
       c:S=>{ const E=eShip(S.ship,S.sea); return ctl(picks("강철","ship",["옛 강철","저온 강철"],S.ship)+GAP+picks("바닷물","sea",["+20℃","0℃","-2℃"],S.sea))+`<p>충격 에너지 약 <b>${Math.round(E)}J</b>. ${E<30?"파도에 금이 달릴 위험이 커요.":"충분히 따뜻해 안전해요."}</p>`; },
       r:`이후 배와 다리 강재는 쓰는 온도에서 충격 시험을 거쳐요.`,
       scene:S=>{ const E=eShip(S.ship,S.sea), br=E<30;
         const sea=part("pad","sea",-90,0,{w:280,d:150,h:10,m:S.sea?"acc":"teal"});
         const h1=prism("hu1",[[-200,32],[-170,10],[-94,10],[-94,54],[-200,54]],{y:-34,t:68,tone:br?"bad":"dark"});
         const h2=prism("hu2",[[-86+(br?14:0),10],[-10+(br?14:0),10],[20+(br?14:0),32],[20+(br?14:0),54],[-86+(br?14:0),54]],{y:-34,t:68,tone:br?"bad":"dark"});
         const bar=part("bar","eb",195,0,{w:68,d:54,h:Math.max(10,E*.9),m:br?"bad":"green",grow:1});
         return {B:[sea,h1,h2,bar],L:[under(sea,br?"취성 균열 위험!":"선체 안전",{tone:br?"bad":"ok"}),above(bar,Math.round(E)+"J",{tone:br?"bad":"ok"}),under(bar,"충격 에너지")],V:[[235,0,175]]}; }},
      {n:"재료 고르기",k:"직접 해보기",h:"어디서 쓸지 보고 재료를 골라요",legend:"사용 온도가 천이 온도보다 10℃ 이상 높을 때 안전하다고 봤어요.",
       b:`<p>영하의 배관이나 액화가스 탱크에 보통 강철을 쓰면 위험해요. <b>사용 온도</b>에 맞는 재료를 골라 보세요.</p>`,
       c:S=>{ const [ok,msg]=checkPick(S.env,S.pick); return ctl(picks("쓸 곳","env",ENVS.map(x=>x[0]),S.env)+GAP+picks("재료","pick",PICKS.map(x=>x[0]),S.pick))+`<p class="${ok?"ok-msg":""}">${msg}</p>`; },
       scene:S=>{ const [ok]=checkPick(S.env,S.pick);
         const tank=S.env===2?part("db","tk",-125,0,{w:116,d:116,h:112,m:ok?"teal":"bad",st:ok?"ok":"bad"}):part("material3Metal","tk",-125,0,{kind:"plate",w:150,d:90,h:110,m:ok?"steel":"bad",crack:ok?0:.85});
         const safe=part("safe","sf",145,0,{w:92,d:80,h:92,icon:ok?"check":"x",m:ok?"green":"bad"});
         return {B:[tank,safe],W:[{...link(tank,safe),tone:ok?"road":"cut",arrow:1}],L:[under(tank,ENVS[S.env][0]),above(safe,ok?"안전해요":"깨질 위험!",{tone:ok?"ok":"bad"}),under(safe,PICKS[S.pick][0])]}; }}
    ]
  };
})();

/* ═════════ 새 레슨 2: 뜨거우면 서서히 늘어나요 (CREEP, 7단계) ═════════ */
const CREEP=(()=>{
  const creepE=u=>u<.15?1.5*Math.sqrt(u/.15):u<.80?1.5+(u-.15)*6:5.4+16*((u-.80)/.20)**2.4;
  const CMAT=[["납",327],["알루미늄",660],["구리",1085],["강철",1500]];
  const lmpHrs=(T,P=25200)=>10**(P/(T+273)-20);
  const nortonHrs=s=>10000*(200/s)**5;
  const fmtHrs=h=>h>=1e6?big(h)+"시간":h>=1e4?(h/1e4).toFixed(1)+"만 시간":h>=100?num(h)+"시간":h>=1?h.toFixed(0)+"시간":"1시간 미만";
  const GMUL=[1,4,10];
  const dHrs=(T,gr)=>lmpHrs(T,24600)*GMUL[gr];
  const board=(id,x=-220,y=-140,w=440,h=160)=>({box:{id,x,y,z:0,w,d:10,h},at:(u,v)=>[x+12+Math.max(0,Math.min(1,u))*(w-24),y+11,10+Math.max(0,Math.min(1,v))*(h-20)]});

  return {id:"creep",title:"뜨거우면 서서히 늘어나요",sub:"항복보다 약한 힘도, 높은 온도와 긴 시간이 쌓이면 재료를 천천히 늘려요.",legend:SIM,key:"크리프 고온 녹는점 절대온도 터빈 날개 단결정 라슨밀러",
    init:()=>({step:0,ct:40,cm:0,opT:25,bt:775,cs:200,gr:0,dt:775,dgr:0}),
    enter:S=>{ if(S.step===1) S.ct=40; },
    acts:{creepRun:(S,dt)=>{ if(S.ct>=100) S.ct=0; S.ct=Math.min(100,S.ct+dt*22); return S.ct<100; }},
    goals:[["고온과 시간이 만드는 크리프",0],["세 단계로 늘어나는 곡선",1],["녹는점의 절반부터 위험해요",2],["온도와 힘이 수명에 주는 영향",3],["알갱이 방향과 운전 수명 정하기",5]],
    hud:S=>[
      ()=>[["힘","항복보다 약함",0],["시간과 열","서서히 늘어남",1]],
      ()=>[["지난 시간",Math.round(S.ct)+"%",0],["단계",S.ct<15?"1단계 (초기)":S.ct<80?"2단계 (정상)":"3단계 (가속)",1],["늘어남",creepE(S.ct/100).toFixed(1)+"%",1]],
      ()=>{ const r=(S.opT+273)/(CMAT[S.cm][1]+273); return [["녹는점 비율",r.toFixed(2),1],["상태",r>=1?"녹아요":r>=.45?"크리프 위험":"안전",1]]; },
      ()=>[["날개 온도",S.bt+"℃",0],["예상 수명",fmtHrs(lmpHrs(S.bt)),1]],
      ()=>[["걸리는 응력",S.cs+"MPa",0],["예상 수명",fmtHrs(nortonHrs(S.cs)),1]],
      ()=>[["알갱이 구조",["작은 알갱이","기둥 알갱이","단결정"][S.gr],0],["상대 수명",["1배","약 4배","약 10배"][S.gr],1]],
      ()=>{ const h=dHrs(S.dt,S.dgr); return [["목표","2만 시간",0],["예상 수명",fmtHrs(h),1],["판정",h>=20000?"달성!":"부족",1]]; }
    ][S.step](),
    steps:[
      {n:"천천히 늘음",k:"개념",h:"약한 힘도 뜨겁고 오래되면 늘어나요",legend:EX,
       b:`<p>더운 여름날 무거운 책을 둔 플라스틱 선반은 몇 달 뒤 휘어요. 금속도 뜨거우면 버틸 힘에도 <b>시간을 두고 서서히 늘어나요.</b></p><p>일정한 힘 아래 천천히 늘어나는 현상을 <b>크리프</b>라고 해요.</p>`,
       r:`열을 받은 원자가 흔들리면 막혀 있던 전위가 장애물을 넘어 빠져나가요.`,
       scene:()=>{ const a=part("material3Metal","b1",-165,0,{kind:"blade",hot:0,stretch:0,grain:0}), b=part("material3Metal","b2",165,0,{kind:"blade",hot:.85,stretch:.8,grain:0,lim:1}), ck=part("clock","ck",0,-125,{t:.75,w:66,d:66,h:78});
         return {B:[ck,a,b],L:[under(a,"차가운 곳 · 그대로"),above(ck,"오랜 시간",{tone:"sun"}),under(b,"뜨거운 곳 · 서서히 늘음",{tone:"bad"})]}; }},
      {n:"세 단계",k:"직접 해보기",h:"크리프는 세 단계로 늘어나요",legend:EX,
       b:`<p>처음엔 속도가 <b>줄고(1단계)</b>, 다음엔 일정하게 길게 늘어나요<b>(2단계)</b>. 끝에는 가늘어지며 <b>갑자기 끊어져요(3단계)</b>.</p>`,
       c:S=>ctl(range("지난 시간","ct",S.ct,0,100,2,Math.round(S.ct)+"%","처음","끊어짐")+GAP+playBtn("creepRun","시간 보내기",16))+`<p>${S.ct<15?"<b>1단계</b>: 늘어나며 속도가 차츰 느려져요.":S.ct<80?"<b>2단계</b>: 일정한 속도로 천천히 늘어나요. 수명의 대부분이에요.":S.ct<100?"<b>3단계</b>: 속에 빈틈이 커지며 빨라져 곧 끊어져요!":"<b>끊어졌어요!</b> 3단계 전에 교체해야 해요."}</p>`,
       scene:S=>{ const bd=board("bd",-220,-140,440,155), u=S.ct/100, ev=creepE(u), q=bd.at(u,ev/23);
         const W=[{p:seq(51,i=>bd.at(i/50,creepE(i/50)/23)),tone:"mute",over:1},{p:seq(Math.max(2,Math.round(u*50)+1),i=>bd.at(i/50,creepE(i/50)/23)),tone:u>=.8?"bad":"acc",over:1}];
         const dot={id:"now",x:q[0]-8,y:q[1],z:q[2]-8,w:16,d:8,h:16,...WHEEL,tone:u>=.8?"bad thin":"sun thin"};
         const bl=part("material3Metal","b1",0,75,{kind:"blade",hot:u>=.8?.9:.55,stretch:Math.min(1,ev/20),grain:0,lim:1});
         return {B:[bd.box,dot,bl],W,L:[under(bl,u>=.8?"3단계 · 곧 끊어져요":u>=.15?"2단계 · 일정하게 늘음":"1단계 · 속도 줄어듦",{tone:u>=.8?"bad":"sun"})],V:[[220,120,175]]}; }},
      {n:"녹는점 절반",k:"직접 해보기",h:"절대온도로 녹는점의 절반부터예요",legend:"절대온도(K = ℃ + 273) 비율로 계산했어요.",
       b:`<p>위험 온도는 <b>녹는점</b>이 정해요. 절대온도(K)로 녹는점의 <b>0.45배</b>를 넘으면 크리프가 시작돼요.</p>`,
       c:S=>{ const [,tm]=CMAT[S.cm], r=(S.opT+273)/(tm+273); return ctl(picks("재료","cm",CMAT.map(x=>x[0]),S.cm)+GAP+range("사용 온도","opT",S.opT,25,700,25,S.opT+"℃","25℃","700℃"))+`<p>${S.opT+273}K ÷ ${tm+273}K = <b>${r.toFixed(2)}</b>. ${r>=1?"<b>녹는점을 넘었어요!</b>":r>=.45?"<b>크리프가 본격 진행돼요.</b>":r>=.35?"경계 구간이에요.":"여유 있어 안전해요."}</p>`; },
       r:`옛 납 파이프가 처지는 것도 상온이 녹는점의 절반(0.50)이라서예요.`,
       scene:S=>{ const rs=CMAT.map(([,tm])=>(S.opT+273)/(tm+273));
         const B=rs.map((r,i)=>part("bar","m"+i,-185+i*145,0,{w:72,d:56,h:Math.min(165,Math.max(10,r*140)),m:i===S.cm?(r>=.45?"bad":"sun"):r>=.45?"bad":"steel",grow:1}));
         return {B,W:[{p:[[-245,32,63],[300,32,63]],tone:"sun",over:1}],L:[...B.map((b,i)=>above(b,rs[i].toFixed(2),{tone:i===S.cm?"sun":"mute"})),...B.map((b,i)=>under(b,CMAT[i][0])),{id:"th",x:-305,y:32,z:63,dy:0,text:"0.45 기준",tone:"sun"}],V:[[-340,0,0],[300,0,185]]}; }},
      {n:"온도와 수명",k:"직접 해보기",h:"25℃만 올라도 수명이 확 줄어요",legend:"라슨-밀러 관계식으로 어림한 니켈 합금의 수명이에요.",
       b:`<p>크리프 속도는 온도에 따라 <b>지수적으로</b> 빨라져요. 터빈 날개가 조금만 더 뜨거워져도 수명이 뚝 떨어져요.</p>`,
       c:S=>{ const h=lmpHrs(S.bt); return ctl(range("날개 온도","bt",S.bt,700,850,25,S.bt+"℃","700℃","850℃"))+`<p>예상 수명 약 <b>${fmtHrs(h)}</b>. ${S.bt<=750?"몇 년 이상 길게 버텨요.":S.bt<=800?"조금 올랐는데 수명이 크게 줄었어요.":"너무 뜨거워 며칠~몇 주 만에 한계예요."}</p>`; },
       r:`그래서 제트 엔진 날개 속에는 작은 공기 구멍을 뚫어 계속 식혀 줘요.`,
       scene:S=>{ const TS=[700,725,750,775,800,825,850], bl=part("material3Metal","bl",-230,0,{kind:"blade",hot:(S.bt-680)/180,stretch:(S.bt-700)/180,grain:1});
         const bs=TS.map((t,i)=>part("bar","t"+i,-55+i*56,0,{w:38,d:46,h:Math.max(12,(Math.log10(lmpHrs(t))-2)*38),m:t===S.bt?(t>=800?"bad":"sun"):"acc",grow:1}));
         const curB=bs[TS.indexOf(S.bt)];
         return {B:[bl,...bs],L:[under(bl,S.bt+"℃"),above(curB,fmtHrs(lmpHrs(S.bt)),{tone:S.bt>=800?"bad":"sun"}),under(bs[0],"700℃",{dy:46}),under(bs[6],"850℃",{dy:46})],V:[[290,0,185]]}; }},
      {n:"힘과 수명",k:"직접 해보기",h:"당기는 힘도 다섯제곱으로 영향줘요",legend:"노턴 거듭제곱 법칙(지수 5)으로 계산했어요.",
       b:`<p>같은 온도에서도 크리프 속도는 <b>응력의 4~5제곱</b>에 비례해요. 회전이 빨라지면 원심력이 커져 수명이 뚝 줄어요.</p>`,
       c:S=>{ const h=nortonHrs(S.cs); return ctl(range("걸리는 응력","cs",S.cs,140,260,20,S.cs+"MPa","140","260"))+`<p>기준(200MPa, 1만 시간)의 <b>${(h/10000).toFixed(2)}배</b>인 약 <b>${fmtHrs(h)}</b>. ${S.cs<200?"힘을 조금 줄여도 수명이 크게 늘어요.":S.cs===200?"기준 응력이에요. 위아래로 옮겨 보세요.":"힘을 조금 높였는데 수명이 크게 줄어요."}</p>`; },
       scene:S=>{ const h=nortonHrs(S.cs), bl=part("material3Metal","bl",-190,0,{kind:"blade",hot:.6,stretch:(S.cs-140)/140,grain:1});
         const b0=part("bar","b0",40,0,{w:62,d:54,h:72,m:"steel",grow:1}), b1=part("bar","b1",220,0,{w:62,d:54,h:Math.min(165,Math.max(16,Math.log10(h/1000)*72)),m:S.cs>200?"bad":S.cs<200?"green":"sun",grow:1});
         return {B:[bl,b0,b1],W:[{p:[[-190,0,130],[-190,0,135+(S.cs-100)*.3]],tone:"bad",arrow:1,over:1}],L:[under(bl,S.cs+"MPa"),above(b0,"1만 시간",{tone:"mute"}),under(b0,"기준 200",{dy:52}),above(b1,fmtHrs(h),{tone:S.cs>200?"bad":"ok"}),under(b1,"지금 수명",{dy:52})],V:[[255,0,185]]}; }},
      {n:"알갱이 방향",k:"직접 해보기",h:"뜨거운 곳에서는 알갱이가 커야 좋아요",legend:EX,
       b:`<p>상온과 반대로 <b>뜨거운 곳에서는</b> 알갱이 경계가 미끄러지며 빈틈이 생겨요. 경계가 적을수록 오래 버텨요.</p>`,
       c:S=>ctl(picks("알갱이","gr",["작은 알갱이","기둥 알갱이","단결정"],S.gr))+`<p>${["가로 경계가 많아 가장 빨리 늘어나요. (기준 1배)","세로 기둥 모양이라 가로 경계가 없어요. (약 4배)","경계가 없는 한 덩어리 <b>단결정</b>이라 가장 오래 버텨요. (약 10배)"][S.gr]}</p>`,
       r:`최신 비행기 엔진의 첫 줄 날개는 대부분 단결정 니켈 합금이에요.`,
       scene:S=>{ const bl=part("material3Metal","bl",-220,0,{kind:"blade",hot:.75,stretch:[.7,.28,.05][S.gr],grain:S.gr,lim:1});
         const bs=GMUL.map((m,i)=>part("bar","g"+i,-20+i*140,0,{w:58,d:50,h:m*14,m:i===S.gr?"sun":"steel",grow:1}));
         return {B:[bl,...bs],L:[under(bl,["작은 알갱이","기둥 알갱이","단결정"][S.gr]),...bs.map((b,i)=>above(b,["1배","4배","10배"][i],{tone:i===S.gr?"sun":"mute"})),under(bs[1],"상대 수명")],V:[[290,0,175]]}; }},
      {n:"수명 맞추기",k:"직접 해보기",h:"목표 운전 시간 2만 시간을 채워요",legend:"온도별 수명과 알갱이 구조 배수를 함께 계산했어요.",
       b:`<p>터빈 날개를 <b>최소 20,000시간</b> 써야 해요. 날개 온도와 알갱이 구조를 조합해 목표를 맞춰 보세요.</p>`,
       c:S=>{ const h=dHrs(S.dt,S.dgr), ok=h>=20000; return ctl(range("날개 온도","dt",S.dt,725,825,25,S.dt+"℃","낮춤","높임")+GAP+picks("알갱이","dgr",["작은 알갱이","기둥 알갱이","단결정"],S.dgr))+`<p class="${ok?"ok-msg":""}">예상 약 <b>${fmtHrs(h)}</b>. ${ok?(S.dt>=775?"목표 달성! 높은 온도에서도 버텨 효율까지 챙겼어요.":"목표 2만 시간을 넘겼어요! 더 높일 수도 있을까요?"):"2만 시간에 모자라요. 온도를 낮추거나 알갱이를 바꿔 보세요."}</p>`; },
       scene:S=>{ const h=dHrs(S.dt,S.dgr), ok=h>=20000;
         const bl=part("material3Metal","bl",-175,0,{kind:"blade",hot:(S.dt-700)/140,stretch:ok?.15:.75,grain:S.dgr,lim:1});
         const bar=part("bar","gh",95,0,{w:84,d:64,h:Math.min(165,Math.max(14,Math.log10(Math.max(300,h)/200)*62)),m:ok?"green":"bad",grow:1});
         const goalZ=Math.log10(20000/200)*62;
         return {B:[bl,bar],W:[{p:[[35,34,goalZ],[165,34,goalZ]],tone:"sun",over:1}],L:[under(bl,`${S.dt}℃ · ${["작은","기둥","단결정"][S.dgr]}`),above(bar,fmtHrs(h),{tone:ok?"ok":"bad"}),{id:"gl",x:255,y:-35,z:goalZ,dy:0,text:"목표 2만 시간",tone:"sun"}],V:[[290,0,185]]}; }}
    ]
  };
})();

/* ═════════ 새 레슨 3: 부러진 면 읽기 (FRACSURF, 7단계) ═════════ */
const FRACSURF=(()=>{
  const FIN=[22,44,71], FMP=[100,200,320];
  const POS=["왼쪽 모서리","가운데","오른쪽 모서리"];
  const CAUSES=["과하중 (연성)","충격 (취성)","약한 힘 피로","큰 힘 피로"];
  const CASES_D=[
    {kind:"ductile",ans:0,why:"목이 잘록하고 칙칙한 컵과 원뿔 모양이에요. 늘어나다 끊어졌어요.",hint:"가장자리가 잘록하고 칙칙하게 늘어난 흔적을 보세요."},
    {kind:"brittle",ans:1,why:"변형 없이 평평하고 반짝여요. 한순간에 깨진 취성 파면이에요.",hint:"목이 줄지 않았고 결정 면이 반짝이고 있어요."},
    {kind:"fatigue",finalFrac:.22,ans:2,why:"매끈한 조개껍데기 무늬가 넓고 거친 면이 좁아요. 약한 힘이 쌓였어요.",hint:"동심원 줄무늬가 단면 대부분을 차지하고 있어요."},
    {kind:"fatigue",finalFrac:.68,ans:3,why:"줄무늬가 조금만 자라고 거친 면이 넓어요. 큰 힘에 빨리 끊어졌어요.",hint:"줄무늬가 있지만 마지막 거친 파면이 아주 넓어요."}
  ];

  return {id:"fracsurf",title:"부러진 면 읽기",sub:"부러진 단면의 모양과 무늬만 잘 살펴도 왜 부러졌는지 읽어 낼 수 있어요.",legend:EX,key:"파면 연성 취성 컵과원뿔 비치마크 피로 갈매기무늬 셰브론",
    init:()=>({step:0,ft:0,cs:0,fl:0,chTrue:0,chPick:-1,brLvl:2,qIdx:0,qAns:-1,ans:[-1,-1,-1,-1],fix:0}),
    changed:(S,k)=>{
      if(k==="qAns"){ S.ans=S.ans.slice(); S.ans[S.qIdx]=S.qAns; }
      if(k==="qIdx"){ S.qAns=S.ans[S.qIdx]; }
    },
    acts:{nextCh:S=>{ S.chTrue=(S.chTrue+1)%3; S.chPick=-1; }},
    goals:[["연성 파면과 취성 파면 구별",0],["컵과 원뿔이 생기는 과정",1],["피로의 조개껍데기 무늬 읽기",2],["갈매기 무늬와 갈래로 시작점 찾기",3],["단면 그림 보고 원인 맞히기",5]],
    hud:S=>[
      ()=>[["파면 종류",S.ft?"취성":"연성",1],["목 잘록함",S.ft?"없음":"뚜렷함",0]],
      ()=>[["차례",`${S.cs+1} / 4`,0],["모습",["잘록함","빈틈 합쳐짐","45° 미끄러짐","컵과 원뿔"][S.cs],1]],
      ()=>[["매끈한 피로 면",(100-FIN[S.fl])+"%",0],["거친 마지막 면",FIN[S.fl]+"%",1]],
      ()=>[["파면",`${S.chTrue+1} / 3`,0],["시작점 찾기",S.chPick===S.chTrue?"맞혔어요!":"살펴보는 중",1]],
      ()=>[["충격 세기",["약함","보통","강함"][S.brLvl-1],0],["갈래 수",["적음","보통","매우 많음"][S.brLvl-1],1]],
      ()=>[["부품",`${S.qIdx+1} / 4번`,0],["맞힌 수",`${CASES_D.filter((c,i)=>S.ans[i]===c.ans).length} / 4`,1]],
      ()=>[["원인",["과하중","취성","피로"][S.fix],0],["대책",["굵기·강도","질긴 재료","모서리·점검"][S.fix],1]]
    ][S.step](),
    steps:[
      {n:"두 얼굴",k:"직접 해보기",h:"칙칙하게 늘어난 면, 반짝이며 깨진 면",
       b:`<p>부러진 단면(<b>파면</b>)은 사고의 기록이에요. <b>연성 파면</b>은 잘록하고 칙칙하며, <b>취성 파면</b>은 변형 없이 반짝여요.</p>`,
       c:S=>ctl(picks("단면","ft",["연성 (늘어남)","취성 (깨짐)"],S.ft))+`<p>${S.ft?"단면이 평평하고 결정 면이 빛을 반사해 <b>설탕처럼 반짝여요.</b> 늘어난 흔적이 없어요.":"가운데가 잘록하고 면이 <b>어둡고 거칠어요.</b> 끊어지기 전에 충분히 휘어 경고했어요."}</p>`,
       scene:S=>{ const fr=part("material3Frac","fr",0,0,{kind:S.ft?"brittle":"ductile",w:170,d:135,h:135});
         return {B:[fr],L:[above(fr,S.ft?"평평하고 반짝이는 면":"칙칙하고 거친 면",{tone:S.ft?"bad":"ok"}),under(fr,S.ft?"변형 없이 뚝 깨짐":"잘록하게 늘어나다 끊어짐")]}; }},
      {n:"컵과 원뿔",k:"직접 해보기",h:"연성 막대는 컵과 원뿔로 갈라져요",
       b:`<p>질긴 금속을 당기면 잘록한 가운데 속에 <b>빈틈</b>이 생겨 합쳐져요. 마지막에 45°로 미끄러지며 <b>컵과 원뿔</b>이 남아요.</p>`,
       c:S=>ctl(range("끊어지는 차례","cs",S.cs,0,3,1,["1. 잘록해짐","2. 빈틈 생김","3. 45° 미끄러짐","4. 분리"][S.cs],"처음","분리"))+`<p>${["가운데가 가늘어지며 힘이 몰려요.","속에 수많은 빈틈(보이드)이 생겨 합쳐져요.","남은 가장자리가 45° 비스듬히 미끄러져요.","오목한 <b>컵</b>과 볼록한 <b>원뿔</b>로 갈라졌어요."][S.cs]}</p>`,
       r:`전자현미경으로 컵 안쪽을 보면 작은 웅덩이(딤플)가 빼곡해요.`,
       scene:S=>{ const fr=part("material3Frac","fr",0,0,{kind:"ductile",stage:S.cs,cup:S.cs===3?1:0,w:165,d:130,h:150});
         return {B:[fr],L:[above(fr,["잘록해지는 목","속의 빈틈 합쳐짐","가장자리 45° 미끄러짐","컵(아래)과 원뿔(위)"][S.cs],{tone:S.cs===3?"ok":"sun"})]}; }},
      {n:"피로 무늬",k:"직접 해보기",h:"피로가 남기는 조개껍데기 줄무늬",legend:"인장 강도 450MPa 기준, 남은 넓이 비율로 마지막 파면을 어림했어요.",
       b:`<p>피로 파면에는 매끈한 <b>조개껍데기 무늬</b>(비치 마크)와 마지막에 끊어진 <b>거친 면</b>이 함께 보여요.</p>`,
       c:S=>{ const fin=FIN[S.fl]; return ctl(picks("걸렸던 힘","fl",["약함 (100)","중간 (200)","큼 (320)"],S.fl))+`<p>${FMP[S.fl]}MPa: 피로 면 약 <b>${100-fin}%</b>, 거친 면 약 <b>${fin}%</b>. ${S.fl===0?"힘이 약해 대부분 갈라질 때까지 버텼어요.":S.fl===1?"절반쯤 자랐을 때 끊어졌어요.":"힘이 커서 조금만 자라도 바로 끊어졌어요."}</p>`; },
       r:`거친 면의 넓이로 사고 때 걸렸던 힘의 크기를 거꾸로 짐작해요.`,
       scene:S=>{ const fin=FIN[S.fl], fr=part("material3Frac","fr",-145,0,{kind:"fatigue",finalFrac:fin/100,w:165,d:130,h:125});
         const b1=part("bar","f1",75,0,{w:62,d:50,h:(100-fin)*1.2,m:"acc",grow:1}), b2=part("bar","f2",215,0,{w:62,d:50,h:fin*1.2,m:"bad",grow:1});
         return {B:[fr,b1,b2],L:[under(fr,"빨간 점 = 시작점"),above(b1,(100-fin)+"%"),under(b1,"피로 면"),above(b2,fin+"%",{tone:"bad"}),under(b2,"마지막 파면")],V:[[250,0,165]]}; }},
      {n:"갈매기 무늬",k:"직접 해보기",h:"화살표가 가리키는 쪽이 시작점이에요",
       b:`<p>강철 판이 빠르게 깨지면 V자 <b>갈매기 무늬</b>(셰브론)가 남아요. V자 꼭짓점을 따라가면 <b>시작된 흠집</b>이 나와요.</p>`,
       c:S=>{ const hit=S.chPick===S.chTrue; return ctl(picks("어디서 시작했을까요?","chPick",POS,S.chPick)+GAP+act("nextCh","다른 파면 보기",1))+`<p class="${hit?"ok-msg":""}">${S.chPick<0?"V자 꼭짓점이 향하는 쪽을 따라 시작점을 골라 보세요.":hit?`<b>맞아요!</b> 꼭짓점이 모두 <b>${POS[S.chTrue]}</b>을 가리켜요.`:"V자 꼭짓점이 가리키는 쪽을 다시 따라가 보세요."}</p>`; },
       scene:S=>{ const hit=S.chPick===S.chTrue, fr=part("material3Frac","ch",0,0,{kind:"chevron",orig:S.chTrue,reveal:hit?1:0,w:240,d:70,h:125});
         return {B:[fr],L:[{id:"l0",x:-110,y:50,z:0,dy:26,text:"왼쪽",tone:hit&&S.chTrue===0?"ok":"mute"},{id:"l1",x:0,y:50,z:0,dy:26,text:"가운데",tone:hit&&S.chTrue===1?"ok":"mute"},{id:"l2",x:110,y:50,z:0,dy:26,text:"오른쪽",tone:hit&&S.chTrue===2?"ok":"mute"},...(hit?[above(fr,POS[S.chTrue]+"에서 시작!",{tone:"ok"})]:[])]}; }},
      {n:"갈래 방향",k:"직접 해보기",h:"금이 갈라지는 쪽이 달리는 방향이에요",
       b:`<p>잘 깨지는 판에서는 금이 빠르게 달리며 <b>Y자 갈래</b>로 나뉘어요. 나뉘는 쪽이 진행 방향, 모이는 쪽이 맞은 자리예요.</p>`,
       c:S=>ctl(range("충격 세기","brLvl",S.brLvl,1,3,1,["약함","보통","강함"][S.brLvl-1],"약하게","세게"))+`<p>${["먼 곳에서 갈래가 조금 나뉘어요. 에너지가 작았던 흔적이에요.","중간 거리에서 갈래가 부채처럼 퍼져요.","맞은 자리 옆부터 <b>수많은 갈래</b>로 나뉘어요. 충격이 아주 컸어요."][S.brLvl-1]}</p>`,
       r:`유리창 파손 조사에서도 갈래가 모이는 점을 찾아 맞은 자리를 알아내요.`,
       scene:S=>{ const fr=part("material3Frac","br",0,0,{kind:"branch",lvl:S.brLvl,w:240,d:165,h:24});
         return {B:[fr],W:[{p:[[-90,-105,18],[95,-105,18]],tone:"acc",arrow:1,over:1}],L:[{id:"or",x:-115,y:20,z:24,dy:-30,text:"맞은 자리",tone:"bad"},{id:"dr",x:20,y:-115,z:24,dy:-24,text:"금이 달리는 방향",tone:"sun"}]}; }},
      {n:"원인 고르기",k:"직접 해보기",h:"부러진 면을 보고 원인을 골라요",
       b:`<p>현장에서 수거한 부품 <b>4개</b>예요. 단면 특징을 보고 어떤 원인으로 부러졌는지 골라 보세요.</p>`,
       c:S=>{ const d=CASES_D[S.qIdx], a=S.ans[S.qIdx], ok=a===d.ans; return ctl(picks("부품","qIdx",["1번","2번","3번","4번"].map((t,i)=>t+(S.ans[i]<0?"":S.ans[i]===CASES_D[i].ans?" ✓":" ✗")),S.qIdx)+GAP+picks("원인","qAns",CAUSES,a))+`<p class="${ok?"ok-msg":""}">${a<0?"모양과 무늬를 보고 원인을 골라 보세요.":ok?`<b>정확해요!</b> ${d.why}`:`아쉬워요. ${d.hint}`}</p>`; },
       scene:S=>{ const d=CASES_D[S.qIdx], ok=S.ans[S.qIdx]===d.ans;
         const fr=part("material3Frac","qz",0,0,{kind:d.kind,finalFrac:d.finalFrac,w:180,d:140,h:140});
         return {B:[fr],L:[above(fr,ok?CAUSES[d.ans]:`부품 ${S.qIdx+1}번 단면`,{tone:ok?"ok":"sun"})]}; }},
      {n:"원인과 대책",k:"직접 해보기",h:"원인이 다르면 고치는 법도 달라요",
       b:`<p>파면에서 원인을 찾았으면 <b>다시 안 부러지게</b> 고쳐야 해요. 원인마다 알맞은 대책이 달라요.</p>`,
       c:S=>ctl(picks("밝혀진 원인","fix",["과하중","취성 충격","피로"],S.fix))+`<p>${["힘이 한계를 넘었어요. <b>부품을 더 굵게</b> 하거나 강한 재료로 바꿔요.","추위나 충격에 깨졌어요. <b>천이 온도가 낮은 질긴 재료</b>로 바꾸고 홈을 없애요.","되풀이 힘에 자랐어요. <b>모서리를 둥글게</b> 깎고 점검 주기를 정해요."][S.fix]}</p>`,
       r:`부러진 조각은 맞대지 않아요. 긁히면 소중한 줄무늬 증거가 지워져요.`,
       scene:S=>{ const fr=part("material3Frac","fx",-150,0,{kind:["ductile","brittle","fatigue"][S.fix],finalFrac:.3,w:150,d:120,h:120});
         const sf=part("safe","sf",155,0,{w:94,d:82,h:94,icon:["shield","check","gear"][S.fix],m:["acc","teal","sun"][S.fix]});
         return {B:[fr,sf],W:[{...link(fr,sf),flow:go2(1.4,"green",2),arrow:1}],L:[under(fr,["연성 파면","취성 파면","피로 파면"][S.fix]),above(sf,["굵기·강도 키우기","질긴 재료로 바꾸기","모서리 둥글게·점검"][S.fix],{tone:"ok"})]}; }}
    ]
  };
})();

/* ═════════ 새 레슨 4: 녹슬고 갉아 먹혀요 (CORROSION, 7단계) ═════════ */
const CORROSION=(()=>{
  const RATE=[0.01,0.01,0.10,0.45];
  const GM=[["아연",-1.03,"teal"],["알루미늄",-0.79,"steel"],["철",-0.61,"navy"],["구리",-0.36,"sun"]];
  const B1=Math.log10(450/200)/3;
  const cfLife=(env,s)=>env===0?(s<=200?Infinity:1e3*(s/450)**(-1/B1)):1e3*(s/(450*(env===1?.75:.55)))**(-1/B1);
  const METHODS=["도장+아연판","스테인리스","아연 도금","절연 링"];
  const SC=[
    {n:"강철 배",ans:0,why:"도장으로 막고, 긁힌 곳은 바닷물 속 아연 희생 양극이 지켜 줘요.",hint:"거대한 배 전체를 스테인리스로 만들면 비싸고 공식 위험도 있어요."},
    {n:"싱크대",ans:1,why:"물이 늘 닿고 긁히는 곳은 스스로 막을 고치는 스테인리스가 딱이에요.",hint:"페인트는 벗겨지고 아연은 음식의 산에 녹을 수 있어요."},
    {n:"가드레일",ans:2,why:"아연 도금을 해 두면 작은 흠집이 나도 철이 오래 버텨요.",hint:"야외 철제 구조물에는 흠집을 지켜 주는 도금이 경제적이에요."},
    {n:"구리+철",ans:3,why:"다른 두 금속이 닿으면 갈바닉 부식이 생겨요. 절연 링으로 떼어 둬요.",hint:"구리와 철이 물속에서 직접 닿으면 철이 빠르게 삭아요."}
  ];

  return {id:"corrosion",title:"녹슬고 갉아 먹혀요",sub:"금속이 물과 산소를 만나 녹스는 원리와, 이를 막는 여러 방법을 알아봐요.",legend:EX,key:"부식 녹 갈바닉 아연도금 희생양극 스테인리스 부동태 응력부식",
    init:()=>({step:0,env:2,yrs:10,mA:2,mB:3,coat:2,scr:1,cr:14,cscr:1,cenv:2,csig:160,sc:0,mPick:-1,mAns:[-1,-1,-1,-1]}),
    changed:(S,k)=>{
      if(k==="mPick"){ S.mAns=S.mAns.slice(); S.mAns[S.sc]=S.mPick; }
      if(k==="sc"){ S.mPick=S.mAns[S.sc]; }
    },
    goals:[["철이 녹스는 이유와 세 조건",0],["두 금속이 닿을 때 갈바닉 부식",2],["아연 도금과 스테인리스 막",3],["힘과 부식이 겹칠 때의 위험",5],["현장에 맞는 녹 방지법 고르기",6]],
    hud:S=>[
      ()=>[["반응","철이 전자를 잃음",0],["철의 녹","부스러져 속을 못 막음",1]],
      ()=>[["부식 속도",RATE[S.env].toFixed(2)+"mm/년",0],[`${S.yrs}년 깎임`,(RATE[S.env]*S.yrs).toFixed(1)+"mm",1]],
      ()=>{ const dv=Math.abs(GM[S.mA][1]-GM[S.mB][1]), lo=GM[S.mA][1]<GM[S.mB][1]?GM[S.mA][0]:GM[S.mB][0]; return [["전위 차",dv.toFixed(2)+"V",1],["먼저 녹는 쪽",S.mA===S.mB?"없음":lo,1]]; },
      ()=>[["보호막",["페인트","주석","아연"][S.coat],0],["흠집 난 철",!S.scr?"안전":S.coat===2?"지켜짐!":"녹슬어요!",1]],
      ()=>[["크롬 비율",S.cr+"%",0],["보호 막",S.cr>=12?(S.cscr===2?"일부 뚫림":"유지·복구"):"없음",1]],
      ()=>{ const N=cfLife(S.cenv,S.csig); return [["환경",["건조","민물","바닷물"][S.cenv],0],["어림 수명",N===Infinity?"계속":big(N)+"번",1]]; },
      ()=>[["현장",SC[S.sc].n,0],["맞힌 수",`${SC.filter((x,i)=>S.mAns[i]===x.ans).length} / 4`,1]]
    ][S.step](),
    steps:[
      {n:"철의 녹",k:"개념",h:"철이 전자를 잃고 붉은 녹으로 바뀌어요",
       b:`<p>철은 산화철 돌에서 에너지를 들여 뽑아낸 거예요. 물과 산소를 만나면 전자를 내주고 다시 <b>붉은 녹</b>이 돼요.</p><p>철의 녹은 잘 부스러져서 안쪽 철까지 계속 파고들어요.</p>`,
       r:`전 세계 철강 생산량의 적지 않은 양이 녹슨 부품을 바꾸는 데 쓰여요.`,
       scene:()=>{ const a=part("material3Metal","p0",-170,0,{kind:"plate",w:145,d:90,h:110,rust:0}), b=part("material3Metal","p1",170,0,{kind:"plate",w:145,d:90,h:110,rust:.9,wet:1});
         return {B:[a,b],W:[{...link(a,b),flow:go2(1.4,"bad",2),arrow:1}],L:[under(a,"깨끗한 철판"),{id:"ar",x:0,y:-10,z:42,dy:-30,text:"물 + 산소",tone:"sun"},under(b,"부스러지는 붉은 녹",{tone:"bad"})]}; }},
      {n:"세 조건",k:"직접 해보기",h:"물과 산소가 만나고 소금이 재촉해요",legend:"두께 5mm 탄소강 판의 대략적인 연간 부식 속도 예시예요.",
       b:`<p>녹이 슬려면 <b>물과 산소</b>가 모두 필요해요. <b>소금</b>이 섞이면 전기가 잘 통해 몇 배 빨라져요.</p>`,
       c:S=>{ const r=RATE[S.env], loss=Math.min(5,r*S.yrs); return ctl(picks("환경","env",["건조","무산소 물","물+산소","소금물"],S.env)+GAP+range("지난 세월","yrs",S.yrs,1,20,1,S.yrs+"년","1년","20년"))+`<p>1년에 약 <b>${r.toFixed(2)}mm</b>, ${S.yrs}년이면 약 <b>${loss.toFixed(1)}mm</b> 깎여요. ${S.env<2?"물이나 산소가 빠져 거의 안 녹슬어요.":S.env===2?"물과 산소가 만나 차츰 녹슬어요.":"소금이 전기를 잘 통하게 해 아주 빨라요."}</p>`; },
       scene:S=>{ const loss=Math.min(5,RATE[S.env]*S.yrs), rem=Math.max(0,5-loss);
         const pl=part("material3Metal","pl",-145,0,{kind:"plate",w:155,d:94,h:110,wet:S.env>=1?1:0,salt:S.env===3?1:0,rust:Math.min(1,loss/3.2)});
         const b=part("bar","rm",145,0,{w:74,d:58,h:Math.max(6,rem*28),m:rem<2?"bad":rem<3.8?"sun":"green",grow:1});
         return {B:[pl,b],L:[under(pl,["건조","산소 없음","물 + 산소","소금물 + 산소"][S.env]),above(b,`남은 두께 ${rem.toFixed(1)}mm`,{tone:rem<2?"bad":"ok"}),under(b,"처음 5.0mm")],V:[[210,0,175]]}; }},
      {n:"두 금속 접촉",k:"직접 해보기",h:"다른 금속이 닿으면 한쪽이 먼저 녹아요",legend:"바닷물 속 대략적인 전위 값으로 비교했어요.",
       b:`<p>다른 두 금속을 물속에서 붙이면 작은 <b>건전지</b>가 돼요. 더 활발한 쪽이 전자를 내주며 빠르게 녹아요.</p>`,
       c:S=>{ const dv=Math.abs(GM[S.mA][1]-GM[S.mB][1]), aLo=GM[S.mA][1]<GM[S.mB][1], lo=aLo?GM[S.mA][0]:GM[S.mB][0], hi=aLo?GM[S.mB][0]:GM[S.mA][0];
         return ctl(picks("왼쪽","mA",GM.map(x=>x[0]),S.mA)+GAP+picks("오른쪽","mB",GM.map(x=>x[0]),S.mB))+`<p>${S.mA===S.mB?"같은 금속이라 전위 차 <b>0V</b>예요. 접촉 부식이 없어요.":`전위 차 약 <b>${dv.toFixed(2)}V</b>. <b>${lo}</b>가 먼저 녹고 ${hi}는 지켜져요.`}</p>`; },
       r:`갈바닉 부식이라고 해요. 구리 관에 철 볼트를 꽂으면 볼트가 금세 삭아요.`,
       scene:S=>{ const same=S.mA===S.mB, aLo=GM[S.mA][1]<GM[S.mB][1], dv=Math.abs(GM[S.mA][1]-GM[S.mB][1]);
         const pA=part("material3Metal","pA",-175,0,{kind:"plate",w:140,d:86,h:108,m:GM[S.mA][2],wet:1,rust:!same&&aLo?Math.min(1,.3+dv*1.1):0});
         const pB=part("material3Metal","pB",175,0,{kind:"plate",w:140,d:86,h:108,m:GM[S.mB][2],wet:1,rust:!same&&!aLo?Math.min(1,.3+dv*1.1):0});
         return {B:[pA,pB],W:[{...link(pA,pB,{back:!aLo}),flow:same?null:go2(1.3,"sun",2),arrow:!same}],L:[above(pA,same?"변화 없음":aLo?"먼저 녹아요":"지켜져요",{tone:same?"mute":aLo?"bad":"ok"}),under(pA,GM[S.mA][0]),above(pB,same?"변화 없음":!aLo?"먼저 녹아요":"지켜져요",{tone:same?"mute":!aLo?"bad":"ok"}),under(pB,GM[S.mB][0])]}; }},
      {n:"아연 도금",k:"직접 해보기",h:"흠집이 나도 아연이 대신 녹아 지켜요",
       b:`<p>철판에 막을 씌워 녹을 막아요. 그런데 <b>흠집이 나면</b> 페인트·주석과 아연 도금은 결과가 정반대예요.</p>`,
       c:S=>ctl(picks("보호막","coat",["페인트","주석","아연 도금"],S.coat)+GAP+picks("표면","scr",["멀쩡함","흠집 남"],S.scr))+`<p>${!S.scr?"막이 온전해 물과 산소를 잘 막아요.":["틈으로 물이 들어가 <b>철이 녹슬어요.</b>","주석은 덜 활발해 <b>철이 더 빨리 파여요!</b>","아연이 활발해 <b>대신 녹으며 철을 지켜요.</b>"][S.coat]}</p>`,
       r:`아연처럼 대신 녹아 지키는 방법을 희생 양극이라고 해요.`,
       scene:S=>{ const ct=["paint","tin","zinc"][S.coat], bad=S.scr&&S.coat!==2;
         const pl=part("material3Metal","zn",0,0,{kind:"plate",w:200,d:112,h:125,coat:ct,scratch:S.scr,wet:1,rust:bad?(S.coat===1?.85:.55):0});
         return {B:[pl],L:[above(pl,!S.scr?"막이 철을 감싸요":S.coat===2?"아연이 대신 녹아 철을 지켜요":S.coat===1?"흠집 난 철이 더 빨리 녹아요":"틈으로 녹이 파고들어요",{tone:bad?"bad":"ok"}),under(pl,["페인트 칠한 철","주석 도금 철","아연 도금 철"][S.coat])]}; }},
      {n:"스테인리스",k:"직접 해보기",h:"크롬이 투명 방패 막을 만들어요",
       b:`<p>철에 <b>크롬</b>을 약 10.5% 이상 섞으면 산소와 만나 얇은 <b>산화크롬 막</b>을 스스로 덮어요.</p>`,
       c:S=>ctl(range("크롬 비율","cr",S.cr,0,18,2,S.cr+"%","0%","18%")+GAP+picks("표면","cscr",["멀쩡","공기 긁힘","소금물"],S.cscr))+`<p>${S.cr<12?"크롬이 모자라 막이 안 덮여요.":S.cscr===0?"투명한 막이 녹을 막아요.":S.cscr===1?"산소가 닿아 <b>막이 스스로 복구돼요!</b>":"염분이 막을 뚫어 <b>작은 구멍</b>이 생겨요."}</p>`,
       r:`알루미늄도 비슷한 산화막을 만들어요.`,
       scene:S=>{ const hasCr=S.cr>=12, pit=hasCr&&S.cscr===2;
         const pl=part("material3Metal","st",-90,0,{kind:"plate",w:170,d:100,h:118,coat:hasCr?"cr":"none",scratch:S.cscr?1:0,wet:1,salt:pit?1:0,rust:!hasCr?.75:pit?.3:0});
         const sh=part("safe","sh",165,0,{w:86,d:74,h:86,icon:hasCr&&!pit?"shield":"x",m:hasCr&&!pit?"teal":"bad"});
         return {B:[pl,sh],L:[under(pl,`크롬 ${S.cr}%`),above(sh,!hasCr?"막 없음":pit?"염분이 막을 뚫음":"스스로 막 복구",{tone:hasCr&&!pit?"ok":"bad"})]}; }},
      {n:"힘 + 부식",k:"직접 해보기",h:"힘과 부식이 겹치면 금세 부러져요",legend:"강철 피로 모델에 부식 환경 영향을 더해 계산했어요.",
       b:`<p><b>당기는 힘과 부식</b>이 함께 오면 금 끝에 녹이 파고들어 훨씬 빨리 부러져요.</p>`,
       c:S=>{ const N=cfLife(S.cenv,S.csig); return ctl(picks("환경","cenv",["건조","민물","바닷물"],S.cenv)+GAP+range("되풀이 응력","csig",S.csig,120,260,20,S.csig+"MPa","120","260"))+`<p>수명 <b>${N===Infinity?"계속 버텨요":`약 ${big(N)}번`}</b>. ${S.cenv===0?"건조해서 200MPa 아래면 한계가 살아 있어요.":"부식 환경에서는 <b>피로 한계가 사라져요.</b>"}</p>`; },
       r:`일정한 당김과 부식이 만나 갈라지는 응력 부식 균열도 있어요.`,
       scene:S=>{ const ls=[0,1,2].map(e=>cfLife(e,S.csig)), N=ls[S.cenv];
         const pl=part("material3Metal","cf",-215,0,{kind:"plate",w:140,d:84,h:106,wet:S.cenv>0?1:0,salt:S.cenv===2?1:0,rust:S.cenv*.35,crack:N===Infinity?.08:.82});
         const bs=ls.map((v,i)=>part("bar","c"+i,-10+i*135,0,{w:58,d:48,h:v===Infinity?155:Math.max(12,Math.min(150,(Math.log10(Math.max(100,v))-2)*32)),m:i===S.cenv?(v===Infinity?"green":"bad"):"steel",grow:1}));
         return {B:[pl,...bs],W:[{p:[[-295,0,30],[-330,0,30]],tone:"bad",arrow:1,over:1},{p:[[-135,0,30],[-100,0,30]],tone:"bad",arrow:1,over:1}],L:[under(pl,["건조","민물","바닷물"][S.cenv]),...bs.map((b,i)=>above(b,ls[i]===Infinity?"계속":big(ls[i]),{tone:i===S.cenv?(ls[i]===Infinity?"ok":"bad"):"mute"})),under(bs[1],"환경별 수명")],V:[[-330,0,0],[290,0,175]]}; }},
      {n:"방청 고르기",k:"직접 해보기",h:"쓰는 곳에 맞는 녹 방지법을 골라요",
       b:`<p>녹을 막는 법마다 값과 효과가 달라요. 아래 <b>4가지 현장</b>에 알맞은 방법을 골라 보세요.</p>`,
       c:S=>{ const d=SC[S.sc], a=S.mAns[S.sc], ok=a===d.ans; return ctl(picks("현장","sc",SC.map((x,i)=>x.n+(S.mAns[i]<0?"":S.mAns[i]===x.ans?" ✓":" ✗")),S.sc)+GAP+picks("방청법","mPick",METHODS,a))+`<p class="${ok?"ok-msg":""}">${a<0?"조건을 보고 알맞은 방법을 골라 보세요.":ok?`<b>알맞아요!</b> ${d.why}`:`아쉬워요. ${d.hint}`}</p>`; },
       scene:S=>{ const d=SC[S.sc], a=S.mAns[S.sc], ok=a===d.ans;
         const ct=a===1?"cr":a===2||a===0?"zinc":"none";
         const pl=part("material3Metal","sc",-110,0,{kind:"plate",w:160,d:96,h:115,coat:ct,wet:S.sc<3?1:0,salt:S.sc===0?1:0,rust:a>=0&&!ok?.65:0});
         const sf=part("safe","sf",155,0,{w:92,d:80,h:92,icon:a<0?"shield":ok?"check":"x",m:a<0?"steel":ok?"green":"bad"});
         return {B:[pl,sf],W:[{...link(pl,sf),tone:a>=0&&!ok?"cut":"road",arrow:1}],L:[under(pl,d.n),above(sf,a<0?"방법을 골라 보세요":ok?"알맞은 방청법!":"다시 골라 보세요",{tone:a<0?"sun":ok?"ok":"bad"})]}; }}
    ]
  };
})();
