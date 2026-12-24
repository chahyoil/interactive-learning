"use strict";
/* ═════════ 3장 정상파와 겹치기 ═════════ */

/* ───────── 3장 전용 부품 (3개: wave3String, wave3Pipe, wave3Tank) ───────── */
{
  const segClip=(pts3,x0,x1,y0,y1)=>{
    const out=[]; let cur=[];
    for(const q of pts3){
      if(q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1) cur.push(q);
      else{ if(cur.length>1) out.push(cur); cur=[]; }
    }
    if(cur.length>1) out.push(cur);
    return out;
  };
  const dot=(x,y,z,r,fill,stroke="var(--outline)",sw=1.6)=>{
    const [a,b]=P(x,y,z);
    return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}" style="fill:${fill};stroke:${stroke};stroke-width:${sw}"/>`;
  };
  const ring=(x,cy,cz,r,n=22)=>Array.from({length:n},(_,i)=>{
    const a=i/n*Math.PI*2; return [x,cy+r*Math.cos(a),cz+r*Math.sin(a)];
  });

  // 1. 줄·파동판 부품: frame=0 물리 줄 받침대, frame=1 파동 모니터 화면
  ART.wave3String=(w,d,h,o)=>{
    let s="";
    const fr=o.frame?1:0;
    let x0,x1,cy,z0,A;
    if(fr){
      s+=cube(w*.12,d*.1,0,w*.14,d*.8,8,MAT.steel)+cube(w*.74,d*.1,0,w*.14,d*.8,8,MAT.steel);
      s+=cube(0,d*.22,8,w,d*.56,h-8,MAT.navy);
      const Y=d*.78;
      s+=onF(12,16,w-24,h-26,Y,"#121d33");
      z0=16+(h-26)/2; x0=18; x1=w-18; cy=Y; A=(h-26)*.41;
      for(let i=1;i<4;i++) s+=line([[x0+(x1-x0)*i/4,Y,18],[x0+(x1-x0)*i/4,Y,h-12]],"rgba(255,255,255,.1)",1);
      s+=line([[x0,Y,z0],[x1,Y,z0]],"rgba(255,255,255,.28)",1.2,'stroke-dasharray="4 4"');
    } else {
      s+=cube(0,6,0,w,d-12,14,MAT.steel)+onT(8,10,w-16,d-20,14,"#d2dce6");
      s+=cube(6,10,14,14,d-20,h-28,MAT.navy)+cyl(13,d/2,h-14,5,10,MAT.sun);
      s+=cube(w-20,10,14,14,d-20,h-28,o.badFit?MAT.bad:MAT.navy)+cyl(w-13,d/2,h-14,5,10,o.badFit?MAT.bad:MAT.sun);
      x0=20; x1=w-20; cy=d/2; z0=14+(h-28)*.54; A=(h-28)*.39;
      s+=line([[x0,cy,z0],[x1,cy,z0]],"rgba(40,56,82,.35)",1.3,'stroke-dasharray="4 4"');
    }
    const L=x1-x0, mk=(fn,N=72)=>Array.from({length:N+1},(_,i)=>{ const u=i/N; return [x0+u*L,cy,z0+fn(u)*A]; });
    const kind=o.kind||"stand";

    if(kind==="stand"){
      const n=o.harm||1, ph=o.ph??.35, env=Math.cos(ph);
      if(o.showComp){
        s+=line(mk(u=>.5*Math.sin(n*Math.PI*u-ph)),"#38b6d4",2.2,'stroke-dasharray="6 4"');
        s+=line(mk(u=>.5*Math.sin(n*Math.PI*u+ph)),"#e6a23c",2.2,'stroke-dasharray="6 4"');
      }
      if(o.showEnv){
        s+=line(mk(u=>Math.sin(n*Math.PI*u)),"rgba(95,115,145,.45)",1.5,'stroke-dasharray="4 4"');
        s+=line(mk(u=>-Math.sin(n*Math.PI*u)),"rgba(95,115,145,.45)",1.5,'stroke-dasharray="4 4"');
      }
      if(o.multi){
        s+=line(mk(u=>.35*Math.sin(2*Math.PI*u)*Math.cos(ph)),"#e6a23c",2.2);
        s+=line(mk(u=>.22*Math.sin(3*Math.PI*u)*Math.cos(ph)),"#7a62c9",1.9);
      }
      const col=o.badFit?"#d94b38":fr?"#5fe08a":"#0e7490";
      s+=line(mk(u=>Math.sin(n*Math.PI*u)*env),col,3.6);
      if(o.badFit){
        const endZ=z0+Math.sin(n*Math.PI)*env*A;
        s+=line([[x1,cy,z0],[x1,cy,endZ]],"#d94b38",2.6);
        s+=dot(x1,cy,endZ,5.5,"#ff6b57","#23211d",1.8);
      }
      if(o.showNA&&Math.abs(n-Math.round(n))<1e-6){
        const ni=Math.round(n), hl=o.hl??2;
        for(let k=0;k<ni;k++){
          const u=(k+.5)/ni, az=z0+Math.sin(ni*Math.PI*u)*env*A;
          if(hl===1||hl===2) s+=line([[x0+u*L,cy,z0],[x0+u*L,cy,az]],"#cf8a24",1.8,'stroke-dasharray="3 2"');
          s+=dot(x0+u*L,cy,az,hl===1?6:hl===2?5:3.5,"#eeb04a","#23211d",hl===1?2:1.4);
        }
        for(let k=0;k<=ni;k++){
          const u=k/ni;
          s+=dot(x0+u*L,cy,z0,hl===0?6:hl===2?5:3.5,"#e05a47","#23211d",hl===0?2:1.4);
        }
      }
    } else if(kind==="pulse"){
      const pos=o.pos??.5, inv=o.inv?-1:1, sg=.072;
      const c1=.14+pos*.72, c2=.86-pos*.72;
      const g1=u=>.48*Math.exp(-(((u-c1)/sg)**2)), g2=u=>inv*.48*Math.exp(-(((u-c2)/sg)**2));
      if(o.showBoth){
        s+=line(mk(g1,80),"#38b6d4",2.1,'stroke-dasharray="5 3"');
        s+=line(mk(g2,80),"#e6a23c",2.1,'stroke-dasharray="5 3"');
      }
      s+=line(mk(u=>g1(u)+g2(u),80),fr?"#5fe08a":"#0e7490",3.8);
    } else if(kind==="super"){
      const a1=o.a1??.46, a2=o.a2??.46, diff=(o.diff??0)*Math.PI/180, cyc=o.cyc||2;
      const f1=u=>a1*Math.sin(2*Math.PI*cyc*u), f2=u=>a2*Math.sin(2*Math.PI*cyc*u+diff);
      if(o.showParts){
        s+=line(mk(f1,80),"#5fd4ec",2.1);
        if(a2>0) s+=line(mk(f2,80),"#f8c963",2.1);
      }
      s+=line(mk(u=>f1(u)+f2(u),80),fr?"#ffffff":"#0e7490",3.5);
      if(o.markU!==undefined){
        const u=o.markU, mx=x0+u*L;
        s+=line([[mx,cy,z0-A*1.02],[mx,cy,z0+A*1.02]],"rgba(255,255,255,.55)",1.5,'stroke-dasharray="3 3"');
        s+=dot(mx,cy,z0+f1(u)*A,4.5,"#5fd4ec","#121d33",1.4);
        s+=dot(mx,cy,z0+f2(u)*A,4.5,"#f8c963","#121d33",1.4);
        s+=dot(mx,cy,z0+(f1(u)+f2(u))*A,6,"#5fe08a","#121d33",1.8);
      }
    } else if(kind==="beat"){
      const df=Math.abs((o.f1??200)-(o.f2??202)), fc=20;
      const envFn=u=>df<1e-6?1:(o.cosEnv?Math.cos(Math.PI*df*u):Math.sin(Math.PI*df*u));
      if(o.showEnv){
        s+=line(mk(u=>Math.abs(envFn(u))*.9,96),"#f8c963",2.1,'stroke-dasharray="5 4"');
        s+=line(mk(u=>-Math.abs(envFn(u))*.9,96),"#f8c963",2.1,'stroke-dasharray="5 4"');
      }
      const col=df<1e-6?"#5fe08a":"#5fd4ec";
      s+=line(mk(u=>envFn(u)*Math.sin(2*Math.PI*fc*u)*.88,160),col,2.3);
      if(o.markT!==undefined){
        const u=o.markT, mx=x0+u*L, ev=Math.abs(envFn(u))*.9;
        s+=line([[mx,cy,z0-A],[mx,cy,z0+A]],"#ff8b7b",1.8,'stroke-dasharray="3 3"');
        s+=dot(mx,cy,z0+ev*A,5.5,ev>.6?"#5fe08a":ev<.25?"#ff6b57":"#f8c963","#121d33",1.6);
      }
    }
    return s;
  };
  SIZE.wave3String=[380,44,130];

  // 2. 관·병 부품: upright=0 가로 음향 관, upright=1 물이 담긴 세로 유리병
  ART.wave3Pipe=(w,d,h,o)=>{
    let s="";
    if(o.upright){
      const cx=w/2, cy=d/2, R=30, bh=h*.66, nh=h*.22, rn=13;
      const fill=Math.max(.08,Math.min(.82,o.fill??.4)), wh=bh*fill;
      s+=disc(cx,cy,0,R+3,"rgba(25,40,65,.18)",NOL);
      s+=cyl(cx,cy,2,R,bh,["rgba(215,238,252,.22)","rgba(180,218,242,.24)","rgba(145,192,225,.28)"]);
      s+=cyl(cx,cy,3,R-2.5,wh,MAT.acc);
      s+=disc(cx,cy,3+wh,R-2.5,"#7ad4e8");
      // 공기 기둥 정상파 (수면=마디, 입구=배)
      const zBot=3+wh, zTop=2+bh+nh, airH=zTop-zBot;
      const mkA=sgn=>Array.from({length:36},(_,i)=>{ const u=i/35; return [cx+sgn*Math.sin(u*Math.PI/2)*11,cy,zBot+u*airH]; });
      s+=line(mkA(1),"#f8c963",2.8)+line(mkA(-1),"#f8c963",2.8);
      if(o.showNA){
        s+=dot(cx,cy,zBot,4.8,"#e05a47","#23211d",1.5);
        s+=dot(cx,cy,zTop,4.8,"#eeb04a","#23211d",1.5);
      }
      s+=cyl(cx,cy,2+bh,rn,nh,["rgba(220,242,255,.45)","rgba(180,220,245,.32)","rgba(145,190,225,.35)"]);
      s+=disc(cx,cy,2+bh+nh,rn-2,"#1b2a44");
      // 입구 바람결
      s+=line([[cx-28,cy,zTop+4],[cx-14,cy,zTop+7],[cx+14,cy,zTop+7]],"#0e7490",2.2,'stroke-dasharray="4 3"');
      return s;
    }
    const lenK=o.lenK??1, L=(w-44)*lenK, x0=(w-L)/2, x1=x0+L, cy=d/2, cz=h*.54, R=25;
    // 받침대
    s+=cube(x0+14,cy-12,0,14,24,cz-R+5,MAT.steel)+cube(x1-28,cy-12,0,14,24,cz-R+5,MAT.steel);
    const Lr=ring(x0,cy,cz,R), Rr=ring(x1,cy,cz,R);
    // 뒤쪽 반원통 몸체
    s+=pg([[x0,cy-R,cz],[x1,cy-R,cz],[x1,cy,cz+R],[x0,cy,cz+R]],"#e8d5a8",NOL);
    s+=pg([[x0,cy,cz+R],[x1,cy,cz+R],[x1,cy+R,cz],[x0,cy+R,cz]],"#d5b878",NOL);
    s+=pg([[x0,cy+R,cz],[x1,cy+R,cz],[x1,cy,cz-R],[x0,cy,cz-R]],"#b89552",NOL);
    // 창문(안쪽 공기층)
    s+=pg([[x0+3,cy+R*.72,cz+R*.62],[x1-3,cy+R*.72,cz+R*.62],[x1-3,cy+R*.72,cz-R*.62],[x0+3,cy+R*.72,cz-R*.62]],"#132238",NOL);
    // 왼쪽 끝 (닫힘 vs 열림)
    if(o.closed){
      s+=pg(Lr,MAT.navy[1]);
      s+=pg(ring(x0-4,cy,cz,R),MAT.navy[0]);
    } else {
      s+=pg(Lr,"#182740");
    }
    // 피스톤(공명 길이 실험)
    const pis=o.piston;
    const xa=pis!==undefined?x0+L*pis:x0, La=Math.max(12,x1-xa);
    if(pis!==undefined){
      s+=line([[x0-24,cy,cz],[xa,cy,cz]],"#6e7d94",4.2);
      s+=pg(ring(xa,cy,cz,R-2),MAT.sun[1]);
    }
    // 관 안쪽 정상파 곡선
    const n=o.harm||1, cl=o.closed?1:0, bad=o.badFit?1:0, res=o.res?1:0;
    const amp=u=>cl?Math.sin(n*Math.PI*u/2):Math.cos(n*Math.PI*u);
    const col=bad?"#ff6b57":res?"#5fe08a":"#5fd4ec";
    const mkP=sgn=>Array.from({length:56},(_,i)=>{ const u=i/55; return [xa+u*La,cy+R*.74,cz+sgn*amp(u)*R*.58]; });
    s+=line([[xa+2,cy+R*.74,cz],[x1-2,cy+R*.74,cz]],"rgba(255,255,255,.22)",1.1,'stroke-dasharray="4 3"');
    s+=line(mkP(1),col,2.9)+line(mkP(-1),col,2.1,'stroke-dasharray="4 3"');
    if(o.showNA){
      const steps=cl?n:2*n;
      for(let k=0;k<=steps;k++){
        const u=k/steps, isN=cl?(k%2===0):(k%2===1);
        if(bad&&u>.98) continue;
        s+=dot(xa+u*La,cy+R*.76,cz,4.4,isN?"#ff6b57":"#f8c963","#132238",1.4);
      }
      if(bad) s+=dot(x1,cy+R*.76,cz,5.5,"#ff6b57","#fff",1.8);
    }
    // 앞쪽 테두리 선 + 오른쪽 열린 입구
    s+=line([[x0,cy,cz+R],[x1,cy,cz+R]],"var(--outline)",1.8)+line([[x0,cy,cz-R],[x1,cy,cz-R]],"var(--outline)",1.8);
    s+=pg(Rr,"none",'style="fill:none;stroke:var(--outline);stroke-width:2.2"');
    // 오른쪽 소리 퍼짐 호
    if(res){
      const [rx,ry]=P(x1+10,cy,cz);
      for(const rad of [11,19,27]) s+=`<path class="i" d="M${(rx+rad*.6).toFixed(1)} ${(ry-rad*.75).toFixed(1)}a${rad} ${rad} 0 0 1 0 ${(rad*1.5).toFixed(1)}" style="fill:none;stroke:#5fe08a;stroke-width:2.4"/>`;
    }
    return s;
  };
  SIZE.wave3Pipe=[340,68,96];

  // 3. 물결 수조·두 스피커 부품
  ART.wave3Tank=(w,d,h,o)=>{
    const fl=o.floor?1:0, bx0=12, bx1=w-12, by0=12, by1=d-12, bz=h-2;
    let s=cube(0,0,0,w,d,h,fl?MAT.steel:MAT.navy);
    s+=onT(bx0,by0,bx1-bx0,by1-by0,bz,fl?"#e5edf5":"#144769");
    const sep=o.sep??2.5, maxSep=(by1-by0)*.72;
    const lamPx=Math.min(o.lamPx||36,maxSep/Math.max(1,sep));
    const sepPx=sep*lamPx;
    const sx=o.center?w/2:bx0+36, sy1=d/2-sepPx/2, sy2=d/2+sepPx/2;
    const maxR=Math.hypot(bx1-bx0,by1-by0);
    // 동심원 물결 마루
    const wCol=fl?"rgba(14,116,144,.34)":"rgba(145,228,252,.52)";
    for(const sy of [sy1,sy2]){
      for(let r=lamPx*.8;r<maxR;r+=lamPx){
        const pts3=[];
        for(let i=0;i<=68;i++){ const a=i/68*Math.PI*2; pts3.push([sx+r*Math.cos(a),sy+r*Math.sin(a),bz]); }
        for(const seg of segClip(pts3,bx0+2,bx1-2,by0+2,by1-2)) s+=line(seg,wCol,1.5);
      }
    }
    // 보강선·상쇄선 쌍곡선
    if(o.showLines){
      const a=sepPx/2, yc=d/2;
      const drawHyp=(D,col,sw,dash)=>{
        const bh=Math.abs(D)/2;
        if(bh>=a-.5) return;
        const eh=Math.sqrt(Math.max(1e-4,a*a-bh*bh)), sgn=Math.sign(D);
        const side=dir=>{
          const pts3=[];
          for(let i=0;i<=32;i++){
            const dx=dir*(bx1-sx)*i/32, x=sx+dx;
            const y=bh<1e-4?yc:yc+sgn*bh*Math.sqrt(1+(dx/eh)**2);
            pts3.push([x,y,bz]);
          }
          for(const seg of segClip(pts3,bx0+2,bx1-2,by0+2,by1-2)) s+=line(seg,col,sw,dash);
        };
        side(1); if(o.center) side(-1);
      };
      const maxM=Math.floor(sep-1e-6);
      drawHyp(0,"#f8c963",2.4,"");
      for(let m=1;m<=maxM;m++){ drawHyp(m*lamPx,"#f8c963",2.1,""); drawHyp(-m*lamPx,"#f8c963",2.1,""); }
      const maxN=Math.floor(sep+.5-1e-6);
      for(let k=1;k<=maxN;k++){ const q=(k-.5)*lamPx; drawHyp(q,"#ff7b6b",1.9,'stroke-dasharray="5 4"'); drawHyp(-q,"#ff7b6b",1.9,'stroke-dasharray="5 4"'); }
    }
    // 측정 점과 두 경로선
    if(o.pu!==undefined&&o.pv!==undefined){
      const px=bx0+o.pu*(bx1-bx0), py=by0+o.pv*(by1-by0);
      s+=line([[sx,sy1,bz],[px,py,bz]],"#f8c963",2.5);
      s+=line([[sx,sy2,bz],[px,py,bz]],"#67e0a3",2.5);
      const pc=o.pSt==="good"?"#5fe08a":o.pSt==="bad"?"#ff6b57":"#f8c963";
      s+=dot(px,py,bz,6,pc,"#142136",2);
    }
    // 두 파원 (물방울 또는 스피커)
    for(const sy of [sy1,sy2]){
      if(fl) s+=cube(sx-10,sy-10,bz,18,20,18,MAT.navy)+onR(sy-6,bz+3,12,12,sx+8,"#5fd4ec");
      else s+=disc(sx,sy,bz,6.5,"#f8c963")+disc(sx,sy,bz,2.8,"#ffffff",NOL);
    }
    return s;
  };
  SIZE.wave3Tank=[340,230,34];
}

/* ───────── 레슨 1: 정상파가 생기는 순간 ───────── */
const STANDING=(()=>{
  const TRY_L=[240,160,120,96,80], TRY_N=TRY_L.map(l=>240/l);
  const NAMES=["기본음","2배음","3배음","4배음"];
  return {
    id:"standing",title:"정상파가 생기는 순간",sub:"오가는 두 파동이 겹치면, 제자리에서 위아래로만 흔들리는 모양이 생겨요.",legend:SIM,
    key:"정상파 마디 배 반파장 고정끝 고유진동수 기본음 배음 줄",
    init:()=>({step:0,show:0,ph:.35,spot:2,t2:15,len3:120,n3:2,tryL:2,len5:1.2,n5:2,v6:120,n6:1}),
    enter:S=>{ S.ph=.35; },
    acts:{anim:S=>{ S.ph=(S.ph+.14)%(Math.PI*2); }},
    goals:[["오가는 두 파동이 만드는 정상파",0],["마디와 배의 위치",1],["마디 사이 거리는 반 파장",2],["고정된 끝이 고르는 파장",3],["파장 λ = 2L/n과 진동수 f = nv/(2L)",4],["기본음과 배음의 관계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["겹치는 파동","오른쪽 + 왼쪽",0],["모양","제자리 진동",1]];
      if(s===1) return [["마디 (안 움직임)","4개",0],["배 (가장 큼)","3개",1]];
      if(s===2){ const h=S.len3/S.n3; return [["마디 사이 거리",num1(h)+"cm",1],["한 파장 λ",num1(h*2)+"cm",1]]; }
      if(s===3){ const ok=Number.isInteger(TRY_N[S.tryL]); return [["넣은 파장",TRY_L[S.tryL]+"cm",0],["정상파",ok?"생겨요":"안 생겨요",1]]; }
      if(s===4){ const lam=2*S.len5/S.n5; return [["차수 n",S.n5+"",0],["파장 λ",lam.toFixed(2)+"m",1]]; }
      if(s===5){ const f=S.n6*S.v6/2; return [["기본음 f₁",num1(S.v6/2)+"Hz",0],["지금 진동수",num1(f)+"Hz",1]]; }
      return [["기본음 (n=1)","f₁",0],["n배음","n × f₁",1]];
    },
    steps:[
      {n:"두 파동",k:"직접 해보기",h:"오가는 두 파동이 겹쳐요",
       b:`<p>줄넘기를 양쪽에서 흔들 듯, 같은 파동이 <b>오른쪽과 왼쪽으로 마주 보고</b> 지나가요. 둘을 합치면 옆으로 가지 않고 제자리에서 오르내리는 <b>정상파</b>가 돼요.</p>`,
       c:S=>ctl(playBtn("anim","움직여 보기",40)+GAP+picks("화면 보기","show",["오가는 둘 + 합","합친 정상파만"],S.show))+`<p>${S.show?"옆으로 흐르지 않고, 볼록한 자리가 제자리에서 위아래로만 흔들려요.":"파란 점선과 노란 점선이 반대쪽으로 지나가지만, 합친 청록선만은 제자리에 머물러요."}</p>`,
       r:`줄 끝에서 반사되어 돌아오는 파동이 원래 파동과 만나면 이렇게 자연스럽게 정상파가 만들어져요.`,
       scene:S=>{
         const st=part("wave3String","str",0,0,{kind:"stand",harm:2,ph:S.ph,showComp:S.show===0?1:0,showEnv:1});
         return {B:[st],L:[above(st,"합친 정상파",{tone:"sun"}),under(st,"오가는 두 파동이 겹치는 줄")],W:[{p:[[-170,-52,40],[170,-52,40]],tone:"acc",arrow:1},{p:[[170,56,40],[-170,56,40]],tone:"sun",arrow:1}],V:[[0,0,155]]};
       }},
      {n:"마디와 배",k:"직접 해보기",h:"마디와 배를 찾아봐요",
       b:`<p>정상파에는 언제나 0에 멈춘 <b>마디</b>와, 가장 크게 흔들리는 <b>배</b>가 번갈아 놓여요.</p>`,
       c:S=>ctl(picks("강조할 자리","spot",["마디 보기","배 보기","둘 다 보기"],S.spot)+range("흔들림 시각","t2",S.t2,0,100,5,S.t2+"%","위쪽 끝","한 바퀴"))+`<p>${["빨간 점 4개가 <b>마디</b>예요. 시각을 바꿔도 높이가 늘 0이에요.","노란 점 3개가 <b>배</b>예요. 위아래로 가장 크게 오르내려요.","마디 4개 사이에 배 3개가 끼어 있어요. 양끝도 마디예요."][S.spot]}</p>`,
       r:`기타 줄의 마디를 살짝 대고 튕기면 그 마디를 가진 배음만 맑게 울려요.`,
       scene:S=>{
         const ph=S.t2/100*Math.PI*2, amp=Math.abs(Math.cos(ph));
         const st=part("wave3String","str",-75,0,{kind:"stand",harm:3,ph,showEnv:1,showNA:1,hl:S.spot});
         const bN=part("bar","bn",165,35,{w:52,d:46,h:6,m:"bad"});
         const bA=part("bar","ba",255,-25,{w:52,d:46,h:8+amp*96,m:"sun",grow:1});
         return {B:[st,bN,bA],L:[above(st,"볼록 3칸 정상파"),under(bN,"마디 · 0",{tone:"bad"}),above(bA,"배 흔들림",{tone:"sun"})],V:[[255,-25,130]]};
       }},
      {n:"반 파장",k:"직접 해보기",h:"마디 사이는 꼭 반 파장이에요",
       b:`<p>한 파장(λ)은 위 볼록과 아래 볼록 두 칸이에요. 그래서 <b>이웃한 마디 사이는 λ/2</b>예요.</p>`,
       c:S=>{
         const h=S.len3/S.n3;
         return ctl(range("줄 길이 L","len3",S.len3,60,180,20,S.len3+"cm","60cm","180cm")+pickN("볼록한 칸(배) 수","n3",[1,2,3,4],S.n3,"칸"))+`<p>마디 사이 거리는 ${S.len3} ÷ ${S.n3} = <b>${num1(h)}cm</b>, 한 파장 λ는 두 배인 <b>${num1(h*2)}cm</b>예요.</p>`;
       },
       r:`이웃한 두 마디 사이 거리를 자로 재서 2를 곱하면 파장을 바로 구해요.`,
       scene:S=>{
         const h=S.len3/S.n3, st=part("wave3String","str",-75,0,{kind:"stand",harm:S.n3,ph:.25,showEnv:1,showNA:1,hl:0});
         const b1=part("bar","b1",165,35,{w:54,d:46,h:Math.max(8,h*.55),m:"acc",grow:1});
         const b2=part("bar","b2",255,-25,{w:54,d:46,h:Math.max(8,h*1.1),m:"sun",grow:1});
         return {B:[st,b1,b2],L:[under(st,`줄 ${S.len3}cm · ${S.n3}칸`),under(b1,`마디 ${num1(h)}cm`),above(b2,`파장 ${num1(h*2)}cm`,{tone:"sun"})],V:[[255,-25,215]]};
       }},
      {n:"고정된 끝",k:"직접 해보기",h:"고정된 끝이 파장을 골라요",
       b:`<p>길이 <b>120cm</b> 줄의 양끝이 못에 묶여 있어요. 양끝이 모두 <b>마디</b>여야 정상파가 유지돼요.</p>`,
       c:S=>{
         const lam=TRY_L[S.tryL], n=TRY_N[S.tryL], ok=Number.isInteger(n);
         return ctl(picks("넣어 볼 파장 λ","tryL",["240cm","160cm","120cm","96cm","80cm"],S.tryL))+`<p>줄 안에 반 파장이 <b>${num1(n)}칸</b> 들어가요. ${ok?`딱 떨어져서 양끝이 모두 마디가 돼요. <b>정상파 성공!</b>`:"정수가 아니라 오른쪽 끝이 0에 닿지 못해 정상파가 사라져요."}</p>`;
       },
       r:`고정된 길이 안에서 특정 파장만 허락하므로 기타 줄 하나가 정해진 음높이를 내요.`,
       scene:S=>{
         const n=TRY_N[S.tryL], ok=Number.isInteger(n);
         const st=part("wave3String","str",0,0,{kind:"stand",harm:n,ph:.2,showEnv:ok,showNA:ok,hl:0,badFit:ok?0:1});
         return {B:[st],L:[above(st,ok?`반 파장 ${n}칸 · 딱 맞아요`:`반 파장 ${num1(n)}칸 · 끝이 어긋나요`,{tone:ok?"ok":"bad"}),under(st,`줄 길이 120cm · 파장 ${TRY_L[S.tryL]}cm`)],V:[[0,0,155]]};
       }},
      {n:"가능한 파장",k:"직접 해보기",h:"가능한 파장은 λ = 2L / n",
       b:`<p>반 파장(λ/2)이 n칸 들어가면 <b>λ = 2L / n</b>(n = 1, 2, 3…)이 돼요.</p>`,
       c:S=>{
         const lam=2*S.len5/S.n5;
         return ctl(range("줄 길이 L","len5",S.len5,.6,2.0,.2,S.len5.toFixed(1)+"m","0.6m","2.0m")+pickN("차수 n","n5",[1,2,3,4,5],S.n5,""))+`<p>λ = 2 × ${S.len5.toFixed(1)} ÷ ${S.n5} = <b>${lam.toFixed(2)}m</b>예요. n이 클수록 파장이 짧아져요.</p>`;
       },
       r:`가장 긴 파장은 n = 1일 때 2L이에요. 이보다 긴 정상파는 고정 줄에 못 들어가요.`,
       scene:S=>{
         const st=part("wave3String","str",-105,0,{w:310,kind:"stand",harm:S.n5,ph:.25,showEnv:1,showNA:1,hl:2});
         const vals=seq(5,i=>2*S.len5/(i+1));
         const B=chart(vals,{x:135,y:10,sp:44,w:32,d:48,unit:36,id:"lm",tone:i=>i+1===S.n5?"sun":"acc"});
         return {B:[st,...B],L:[under(st,`L = ${S.len5.toFixed(1)}m · n = ${S.n5}`),above(B[S.n5-1],`λ = ${vals[S.n5-1].toFixed(2)}m`,{tone:"sun"})],V:[[135,10,180]]};
       }},
      {n:"진동수 계산",k:"직접 해보기",h:"진동수는 f = nv / (2L)",
       b:`<p>길이 <b>1.0m</b> 줄에서 v = fλ와 λ = 2L/n을 합치면 <b>f = nv / (2L)</b>예요.</p>`,
       c:S=>{
         const f1=S.v6/2, f=S.n6*f1;
         return ctl(range("파동 속도 v","v6",S.v6,60,240,20,S.v6+"m/s","느린 줄","팽팽한 줄")+pickN("차수 n","n6",[1,2,3,4],S.n6,""))+`<p>f = ${S.n6} × ${S.v6} ÷ 2 = <b>${num(f)}Hz</b>예요. 기본음(${num(f1)}Hz)의 <b>${S.n6}배</b>예요.</p>`;
       },
       r:`줄을 팽팽하게 감거나 가늘게 만들면 속도 v가 커져 진동수가 올라가요.`,
       scene:S=>{
         const st=part("wave3String","str",-105,0,{w:310,kind:"stand",harm:S.n6,ph:.25,showEnv:1});
         const fs=seq(4,i=>(i+1)*S.v6/2);
         const B=chart(fs,{x:150,y:10,sp:50,w:36,d:50,unit:.34,id:"fr",tone:i=>i+1===S.n6?"sun":"acc"});
         return {B:[st,...B],L:[under(st,`v = ${S.v6}m/s · L = 1.0m`),above(B[S.n6-1],`${num(fs[S.n6-1])}Hz`,{tone:"sun"})],V:[[250,10,190]]};
       }},
      {n:"기본음·배음",k:"개념",h:"가장 낮은 기본음과 정수 배의 배음",legend:EX,
       b:`<table class="calc"><tr><th>차수 n</th><th>파장 λ</th><th>진동수 f</th><th>이름</th></tr><tr><td><b>1</b></td><td>2L</td><td>f₁</td><td><b>기본음</b></td></tr><tr><td><b>2</b></td><td>L</td><td>2f₁</td><td>2배음</td></tr><tr><td><b>3</b></td><td>2L/3</td><td>3f₁</td><td>3배음</td></tr><tr><td><b>4</b></td><td>L/2</td><td>4f₁</td><td>4배음</td></tr></table><p>가장 낮은 n = 1 소리가 <b>기본음</b>, 그 정수 배들이 <b>배음</b>이에요. 실제 줄은 기본음과 배음이 함께 울려요.</p>`,
       r:`같은 음높이라도 악기마다 섞이는 배음 비율이 달라 음색이 달라지는 이야기는 music 앱에서 이어서 볼 수 있어요.`,
       scene:()=>{
         const st=part("wave3String","str",-115,0,{w:300,kind:"stand",harm:1,ph:.25,multi:1});
         const B=chart([1,2,3,4],{x:145,y:10,sp:56,w:38,d:50,unit:36,id:"hm",tone:i=>i===0?"sun":"acc"});
         return {B:[st,...B],L:[above(st,"배음이 겹친 줄"),under(B[0],"기본음 f₁",{tone:"sun"}),above(B[3],"4배음 4f₁",{tone:"mute"})],V:[[280,10,175]]};
       }}
    ]
  };
})();

/* ───────── 레슨 2: 관 속의 정상파 ───────── */
const PIPEMODE=(()=>{
  const V=343; // 20℃ 공기 중 소리 속도 (약 343 m/s)
  const ODD_N=[1,2,3,4,5];
  const RES_L=[12.5,37.5,62.5]; // 686 Hz(λ=50 cm) 닫힌 관 공명 길이
  const resScore=L=>{ const d=Math.min(...RES_L.map(r=>Math.abs(L-r))); return Math.exp(-(d*d)/18); };
  const noteHint=f=>f<150?"아주 낮은 저음":f<240?"낮은 솔~라 부근":f<310?"가운데 도 부근":f<400?"가운데 미~솔 부근":f<490?"가운데 라(440Hz) 부근":f<620?"높은 도~레 부근":"높은 미 이상";
  return {
    id:"pipe-modes",title:"관 속의 정상파",sub:"피리와 병처럼 관 속 공기도 끝이 열렸는지 막혔는지에 따라 다른 음을 내요.",legend:SIM,
    key:"열린관 닫힌관 배 마디 홀수배음 소리속도 343 병 공명길이 관악기",
    init:()=>({step:0,cl:0,len3:.5,n3:1,odd:0,tp5:0,len5:.5,fill:35,resL:25}),
    goals:[["열린 끝은 배, 닫힌 끝은 마디",0],["열린 관의 진동수 f = nv/(2L)",2],["닫힌 관의 홀수 배음",3],["소리 속도 343 m/s로 음높이 계산",4],["병의 물 높이와 공명 길이 찾기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["양끝 조건","배 · 배",0],["가장 긴 파장","2L",1]];
      if(s===1){ const f=S.cl?V/(4*.5):V/(2*.5); return [["관 종류",S.cl?"닫힌 관":"열린 관",0],["기본 진동수",num1(f)+"Hz",1]]; }
      if(s===2){ const f=S.n3*V/(2*S.len3); return [["파장 λ",(2*S.len3/S.n3).toFixed(2)+"m",0],["진동수 f",num1(f)+"Hz",1]]; }
      if(s===3){ const n=ODD_N[S.odd], ok=n%2===1; return [["차수 n",n+"",0],["닫힌 관에서",ok?num1(n*V/2)+"Hz":"못 나와요",1]]; }
      if(s===4){ const f=V/((S.tp5?4:2)*S.len5); return [["소리 속도","약 343m/s",0],["기본음 f₁",num1(f)+"Hz",1]]; }
      if(s===5){ const air=.24*(1-S.fill/100), f=V/(4*air); return [["공기 기둥",num1(air*100)+"cm",0],["어림 음높이",num(f)+"Hz",1]]; }
      const sc=resScore(S.resL); return [["공기 기둥",S.resL.toFixed(1)+"cm",0],["공명 세기",Math.round(sc*100)+"%",sc>.85?1:0]];
    },
    steps:[
      {n:"열린 관",k:"개념",h:"양끝이 열리면 양끝이 모두 배예요",
       b:`<p>리코더처럼 양끝이 뚫린 <b>열린 관</b>에서는 양끝 공기가 바깥과 맞닿아 마음껏 흔들려요. 그래서 <b>양끝이 모두 배</b>가 되고 가운데에 마디가 생겨요.</p><p>관 안에 반 파장이 딱 들어가므로 가장 긴 파장은 줄과 같은 <b>2L</b>예요.</p>`,
       r:`공기가 흔들리는 폭(변위) 기준으로 양끝이 배예요. 압력 변화 기준으로는 양끝이 바깥 대기압과 같아 마디가 돼요.`,
       scene:()=>{
         const p=part("wave3Pipe","pip",0,0,{closed:0,harm:1,showNA:1,res:1});
         return {B:[p],L:[above(p,"열린 관 · 양끝이 배",{tone:"sun"}),under(p,"가운데 마디 1개 · L = λ/2")],V:[[0,0,130]]};
       }},
      {n:"열림·닫힘",k:"직접 해보기",h:"한쪽을 막으면 그쪽이 마디가 돼요",
       b:`<p>같은 <b>50cm</b> 관의 한쪽을 막아 <b>닫힌 관</b>으로 만들어요. 막힌 벽 앞 공기는 움직이지 못해 <b>마디</b>가 돼요.</p>`,
       c:S=>{
         const f=S.cl?V/(4*.5):V/(2*.5);
         return ctl(picks("왼쪽 끝 조건","cl",["열린 관 (양끝 열림)","닫힌 관 (한쪽 막힘)"],S.cl))+`<p>${S.cl?`관 안에 <b>1/4 파장</b>만 들어가 파장이 2.0m로 두 배 길어져요. 그래서 기본음은 절반인 <b>${num1(f)}Hz</b>예요.`:`관 안에 <b>1/2 파장</b>이 들어가 파장은 1.0m, 기본음은 <b>${num1(f)}Hz</b>예요.`}</p>`;
       },
       r:`같은 길이라도 한쪽을 막으면 소리가 한 옥타브(진동수 절반) 낮아져요. 팬파이프가 이 원리를 써요.`,
       scene:S=>{
         const f=S.cl?V/(4*.5):V/(2*.5);
         const p=part("wave3Pipe","pip",-65,0,{closed:S.cl,harm:1,showNA:1,res:1});
         const b=part("bar","fb",215,0,{w:64,d:54,h:f*.38,m:S.cl?"violet":"sun",grow:1});
         return {B:[p,b],L:[above(p,S.cl?"닫힌 관 · L = λ/4":"열린 관 · L = λ/2"),above(b,`${num1(f)}Hz`,{tone:"sun"}),under(b,"기본음 높이")],V:[[215,0,165]]};
       }},
      {n:"열린 관 계산",k:"직접 해보기",h:"열린 관의 진동수 계산",
       b:`<p>열린 관은 n = 1, 2, 3… <b>모든 정수 배음</b>이 가능해요. 소리 속도 약 <b>343 m/s</b>로 계산해요.</p>`,
       c:S=>{
         const lam=2*S.len3/S.n3, f=S.n3*V/(2*S.len3);
         return ctl(range("관 길이 L","len3",S.len3,.25,1.0,.05,Math.round(S.len3*100)+"cm","25cm","100cm")+pickN("차수 n","n3",[1,2,3,4],S.n3,""))+`<p>파장 <b>${lam.toFixed(2)}m</b>, 진동수 f = nv/(2L) = <b>${num1(f)}Hz</b>예요.</p>`;
       },
       r:`리코더 구멍을 열면 공기가 바깥과 닿는 유효 길이가 짧아져서 진동수가 올라가요.`,
       scene:S=>{
         const k=.48+.52*(S.len3-.25)/.75, f=S.n3*V/(2*S.len3);
         const p=part("wave3Pipe","pip",-70,0,{closed:0,harm:S.n3,lenK:k,showNA:1,res:1});
         const b=part("bar","fb",220,0,{w:60,d:50,h:Math.min(180,Math.max(12,f*.065)),m:"acc",grow:1});
         return {B:[p,b],L:[under(p,`L = ${Math.round(S.len3*100)}cm · n = ${S.n3}`),above(b,`${num1(f)}Hz`,{tone:"sun"})],V:[[220,0,195]]};
       }},
      {n:"홀수 배음",k:"직접 해보기",h:"닫힌 관은 홀수 배음만 나와요",
       b:`<p>닫힌 관은 왼쪽이 마디, 오른쪽이 배여야 해요. <b>50cm</b> 닫힌 관에 차수 n = 1~5를 하나씩 넣어 확인해 봐요.</p>`,
       c:S=>{
         const n=ODD_N[S.odd], ok=n%2===1, f=n*V/2;
         return ctl(picks("차수 n 골라 보기","odd",["n=1","n=2","n=3","n=4","n=5"],S.odd))+`<p>${ok?`1/4 파장이 <b>${n}칸</b> 들어가 오른쪽 열린 끝이 배가 돼요. <b>f = ${num1(f)}Hz</b> (f₁의 ${n}배)가 울려요.`:`n = ${n}이면 오른쪽 열린 끝이 마디가 되어 버려요. 그래서 <b>짝수 배음은 생기지 않아요.</b>`}</p>`;
       },
       r:`클라리넷은 한쪽이 막힌 관에 가까워 홀수 배음이 도드라져요. 그래서 플루트와 음색이 달라요.`,
       scene:S=>{
         const n=ODD_N[S.odd], ok=n%2===1;
         const p=part("wave3Pipe","pip",-95,0,{w:300,closed:1,harm:n,showNA:1,badFit:ok?0:1,res:ok?1:0});
         const B=ODD_N.map((k,i)=>part("bar","od"+i,120+i*42,10,{w:30,d:44,h:k%2?26+k*24:10,m:i===S.odd?(ok?"sun":"bad"):k%2?"acc":"off",grow:1}));
         return {B:[p,...B],L:[under(p,ok?`닫힌 관 n=${n} · 가능`:`n=${n} · 열린 끝이 마디라 불가`,{tone:ok?"ok":"bad"}),above(B[S.odd],ok?`${n}배음`:"없음",{tone:ok?"sun":"bad"})],V:[[288,10,165]]};
       }},
      {n:"길이별 음높이",k:"직접 해보기",h:"길이별 음높이를 구해요",
       b:`<p>20℃ 공기 소리 속도 약 <b>343 m/s</b>로 관 종류와 길이에 따른 기본음을 계산해요.</p>`,
       c:S=>{
         const f=V/((S.tp5?4:2)*S.len5);
         return ctl(picks("관 종류","tp5",["열린 관 (v/2L)","닫힌 관 (v/4L)"],S.tp5)+range("관 길이 L","len5",S.len5,.2,1.2,.1,Math.round(S.len5*100)+"cm","20cm","120cm"))+`<p>기본음은 <b>${num1(f)}Hz</b>(${noteHint(f)})예요. 짧을수록 음이 높아져요.</p>`;
       },
       r:`실제 관에서는 소리가 관 끝보다 조금 바깥까지 퍼져(끝 보정) 계산값보다 아주 살짝 낮게 들려요.`,
       scene:S=>{
         const k=.42+.58*(S.len5-.2)/1.0, f=V/((S.tp5?4:2)*S.len5);
         const p=part("wave3Pipe","pip",-85,0,{closed:S.tp5,harm:1,lenK:k,res:1});
         const m=part("monitor","mon",210,0,{text:num(f)+"Hz",fs:22,st:"ok"});
         return {B:[p,m],L:[under(p,`${S.tp5?"닫힌":"열린"} 관 ${Math.round(S.len5*100)}cm`),above(m,noteHint(f),{tone:"sun"})],V:[[210,0,150]]};
       }},
      {n:"병과 물 높이",k:"직접 해보기",h:"물을 부을수록 소리가 높아져요",
       b:`<p>높이 <b>24cm</b> 곧은 병 입구를 불면 물 위의 <b>공기 기둥</b>이 닫힌 관처럼 울려요. 물 높이를 바꿔 보세요.</p>`,
       c:S=>{
         const air=.24*(1-S.fill/100), f=V/(4*air);
         return ctl(range("병 속 물 높이","fill",S.fill,10,75,5,S.fill+"%","물 적음","물 많음"))+`<p>공기 기둥이 <b>${num1(air*100)}cm</b>로 ${S.fill>=50?"짧아져서":"길어서"} 약 <b>${num(f)}Hz</b> 소리가 나요. 물을 더 부을수록 공기 기둥이 짧아져 음이 높아져요.</p>`;
       },
       r:`반대로 병을 숟가락으로 두드릴 때는 유리와 물이 함께 흔들려, 물이 많을수록 오히려 낮은 소리가 나요. 목이 좁은 병은 곧은 관 공식보다 살짝 낮게 울려요.`,
       scene:S=>{
         const air=.24*(1-S.fill/100), f=V/(4*air);
         const bt=part("wave3Pipe","bot",-80,0,{w:110,d:90,h:168,upright:1,fill:S.fill/100,showNA:1});
         const b=part("bar","bf",140,0,{w:70,d:60,h:Math.min(165,Math.max(18,(f-350)*.14+24)),m:"sun",grow:1});
         return {B:[bt,b],L:[under(bt,`공기 기둥 ${num1(air*100)}cm`),above(b,`약 ${num(f)}Hz`,{tone:"sun"})],V:[[140,0,185]]};
       }},
      {n:"공명 길이",k:"직접 해보기",h:"소리굽쇠에 딱 맞는 공명 길이를 찾아요",
       b:`<p>입구에서 <b>686 Hz</b> 소리(파장 <b>50cm</b>)를 넣으며 피스톤을 밀어요. 공기 기둥이 딱 맞을 때 소리가 크게 울려요.</p>`,
       c:S=>{
         const sc=resScore(S.resL), hit=sc>.85;
         return ctl(range("공기 기둥 길이 L","resL",S.resL,5,70,2.5,S.resL.toFixed(1)+"cm","5cm","70cm"))+`<p>${hit?`<b>공명이 일어났어요!</b> 12.5cm(λ/4), 37.5cm(3λ/4), 62.5cm(5λ/4)에서 크게 울려요. 공명 사이 간격은 <b>25cm(λ/2)</b>예요.`:`아직 공명 길이가 아니에요. 피스톤을 옮겨 세기가 100%로 뛰는 세 자리를 찾아보세요.`}</p>`;
       },
       r:`기주 공명 실험에서는 이웃한 두 공명 길이의 차이에 2를 곱해 파장을 재고, fλ로 소리 속도를 거꾸로 구해요.`,
       scene:S=>{
         const sc=resScore(S.resL), hit=sc>.85;
         const harm=S.resL<25?1:S.resL<50?3:5;
         const p=part("wave3Pipe","pip",-75,0,{closed:1,harm,piston:1-S.resL/70,res:hit?1:0,badFit:hit?0:1});
         const b=part("bar","br",215,0,{w:64,d:54,h:12+sc*145,m:hit?"green":"steel",grow:1});
         return {B:[p,b],L:[under(p,`공기 기둥 ${S.resL.toFixed(1)}cm`),above(b,hit?"공명! 최대":"약함",{tone:hit?"ok":"mute"})],V:[[215,0,175]]};
       }}
    ]
  };
})();

/* ───────── 레슨 3: 파동이 만나면 더해져요 ───────── */
const SUPERP=(()=>{
  const S2_U=seq(9,i=>i/8), deg6=[0,90,180], f1z=v=>(Math.abs(v)<.05?0:v).toFixed(1);
  const y1At=u=>2*Math.sin(4*Math.PI*u), y2At=u=>2*Math.sin(4*Math.PI*u+Math.PI/3);
  return {
    id:"superposition-wave",title:"파동이 만나면 더해져요",sub:"두 파동이 같은 자리에 오면 높이를 그대로 더하고, 지나간 뒤엔 원래대로 돌아가요.",legend:SIM,
    key:"중첩 원리 보강 간섭 상쇄 간섭 위상 소음 상쇄 헤드폰 진폭 에너지",
    init:()=>({step:0,pos:50,inv:0,x2:2,deg:0,snap:1,anc:180,ancOn:0,amp6:2,ph6:0}),
    goals:[["두 파동이 겹치는 순간",0],["점마다 높이를 더하는 중첩 원리",1],["위상 차이와 보강·상쇄 간섭",2],["지나간 뒤 원래 모양 유지",3],["소음 상쇄 헤드폰과 에너지 차이",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["진행",S.pos+"%",0],["만남 종류",S.inv?"반대쪽(상쇄)":"같은쪽(보강)",1]];
      if(s===1){ const u=S2_U[S.x2], a=y1At(u), b=y2At(u); return [["y₁ + y₂",`${f1z(a)} + ${f1z(b)}`,0],["합친 높이",f1z(a+b),1]]; }
      if(s===2){ const a=2*Math.abs(Math.cos(S.deg*Math.PI/360)); return [["위상 차이",S.deg+"°",0],["합친 진폭",a.toFixed(2)+"배",1]]; }
      if(s===3) return [["순간",["만나기 전","겹치는 순간","지나간 뒤"][S.snap],0],["모양","그대로 유지",1]];
      if(s===4){ const rem=S.ancOn?1:2*Math.abs(Math.cos(S.anc*Math.PI/360)); return [["상쇄 기능",S.ancOn?"꺼짐":"켜짐",0],["남은 소음",Math.round(rem*100)+"%",rem<.2?1:0]]; }
      if(s===5){ const r=deg6[S.ph6]*Math.PI/180, asum=S.amp6*Math.sqrt(2+2*Math.cos(r)); return [["합친 진폭",num1(asum)+"칸",0],["겹친 자리 에너지",num1(asum*asum)+"단위",1]]; }
      return [["보강 간섭","0° → 2A",0],["상쇄 간섭","180° → 0",1]];
    },
    steps:[
      {n:"펄스 만나기",k:"직접 해보기",h:"두 파동이 지나가며 겹쳐요",
       b:`<p>줄 양쪽에서 볼록한 펄스 두 개가 마주 달려와요. 진행 슬라이더로 <b>50% 지점</b>에서 부딪히는 순간을 봐요.</p>`,
       c:S=>ctl(range("시간 흐름","pos",S.pos,0,100,5,S.pos+"%","출발","통과")+picks("오른쪽 파동","inv",["위로 볼록","아래로 볼록"],S.inv))+`<p>${S.pos===50?(S.inv?"위와 아래 높이가 똑같아 <b>순간적으로 평평</b>해져요!":"두 높이가 합쳐져 <b>두 배로 솟아올라요!</b>"):S.pos<50?"두 파동이 서로 다가오고 있어요. 50%로 옮겨 겹쳐 보세요.":"겹침이 끝나고 서로 반대쪽으로 멀어지고 있어요."}</p>`,
       r:`물결이나 소리도 서로 부딪혀 튕겨 나가지 않고 이렇게 같은 공간을 지나며 겹쳐요.`,
       scene:S=>{
         const st=part("wave3String","sup",0,0,{kind:"pulse",pos:S.pos/100,inv:S.inv,showBoth:1});
         return {B:[st],L:[above(st,S.pos===50?(S.inv?"순간 상쇄 (높이 0)":"순간 보강 (높이 2배)"):"두 펄스의 이동",{tone:S.pos===50?"sun":"mute"}),under(st,"점선은 각 파동, 실선은 합")],V:[[0,0,155]]};
       }},
      {n:"높이 더하기",k:"직접 해보기",h:"어느 점이든 두 높이를 더하면 돼요",
       b:`<p>파동이 겹칠 때는 자리마다 두 파동의 높이를 그대로 더해요. 이 규칙을 <b>중첩의 원리</b>라고 해요.</p>`,
       c:S=>{
         const u=S2_U[S.x2], a=y1At(u), b=y2At(u), sm=a+b;
         return ctl(range("살펴볼 지점","x2",S.x2,0,8,1,`지점 ${S.x2+1}`,"왼쪽","오른쪽"))+`<p>파란 파동 <b>${f1z(a)}</b> + 노란 파동 <b>${f1z(b)}</b> = 합 <b>${f1z(sm)}</b>이에요. ${Math.abs(sm)<.3?"부호가 반대라 거의 0이 됐어요.":Math.sign(a)===Math.sign(b)&&Math.abs(a)>.1?"같은 방향이라 더 커졌어요.":"두 값이 더해져 새 높이를 만들어요."}</p>`;
       },
       r:`보통 세기의 물결·소리·빛 파동은 모두 이 덧셈 규칙이 잘 맞아요.`,
       scene:S=>{
         const u=S2_U[S.x2], a=y1At(u), b=y2At(u), sm=a+b;
         const st=part("wave3String","sup",-95,0,{w:320,frame:1,kind:"super",diff:60,showParts:1,markU:u});
         const bs=[["y₁",a,"acc"],["y₂",b,"sun"],["합",sm,"green"]].map(([t,v,m],i)=>part("bar","sb"+i,140+i*62,10,{w:44,d:44,h:Math.max(6,Math.abs(v)*32),m:v<-.05?"bad":m,grow:1}));
         return {B:[st,...bs],L:[under(st,`지점 ${S.x2+1}의 높이 덧셈`),above(bs[2],`합 ${f1z(sm)}`,{tone:"sun"})],V:[[264,10,165]]};
       }},
      {n:"위상 차이",k:"직접 해보기",h:"위상이 같으면 커지고 반대면 사라져요",
       b:`<p>크기와 파장이 같은 두 파동이 겹쳐요. 타이밍(위상) 차이를 바꾸며 <b>보강 간섭</b>과 <b>상쇄 간섭</b>을 비교해요.</p>`,
       c:S=>{
         const a=2*Math.abs(Math.cos(S.deg*Math.PI/360));
         return ctl(range("위상 차이","deg",S.deg,0,360,15,S.deg+"°","0° (같음)","360°"))+`<p>합친 진폭은 한 파동의 <b>${a.toFixed(2)}배</b>예요. ${S.deg===0||S.deg===360?"마루와 마루가 딱 만나 2배로 커지는 <b>보강 간섭</b>이에요.":S.deg===180?"마루와 골이 정반대로 만나 0이 되는 <b>상쇄 간섭</b>이에요.":"180°에 가까울수록 작아지고 0°나 360°에 가까울수록 커져요."}</p>`;
       },
       r:`두 파동의 진폭이 A로 같으면 합친 진폭은 2A·|cos(위상차 ÷ 2)|로 정확히 계산돼요.`,
       scene:S=>{
         const a=2*Math.abs(Math.cos(S.deg*Math.PI/360));
         const st=part("wave3String","sup",-75,0,{w:340,frame:1,kind:"super",diff:S.deg,showParts:1});
         const b=part("bar","ab",205,0,{w:64,d:54,h:Math.max(6,a*72),m:a>1.6?"green":a<.2?"bad":"sun",grow:1});
         return {B:[st,b],L:[under(st,`위상 차이 ${S.deg}°`),above(b,`진폭 ${a.toFixed(2)}배`,{tone:a<.2?"bad":"sun"})],V:[[205,0,170]]};
       }},
      {n:"그대로 통과",k:"직접 해보기",h:"지나간 뒤엔 원래 모양 그대로예요",
       b:`<p>반대쪽 펄스 둘이 정면으로 만나 <b>높이가 0</b>이 되는 순간이 있어요. 그렇다면 두 파동은 영영 사라질까요?</p>`,
       c:S=>ctl(picks("장면 고르기","snap",["만나기 전","겹치는 순간","지나간 뒤"],S.snap))+`<p>${["파란 펄스는 오른쪽으로, 노란 펄스는 왼쪽으로 달려가고 있어요.","높이는 잠깐 0이지만 줄의 움직임(속도)은 남아 있어 파동이 죽지 않아요.","서로 <b>아무 일 없었던 듯</b> 원래 모양과 속도로 지나갔어요!"][S.snap]}</p>`,
       r:`공 두 개는 부딪혀 튕기지만, 파동은 서로를 그대로 통과해요. 그래서 시끄러운 방에서도 여러 목소리가 섞이지 않고 각자 퍼져요.`,
       scene:S=>{
         const pos=[.18,.5,.82][S.snap];
         const st=part("wave3String","sup",0,0,{kind:"pulse",pos,inv:1,showBoth:1});
         const txt=["다가가는 중","잠깐 평평해짐 (에너지 유지)","원래 모양으로 통과!"][S.snap];
         return {B:[st],L:[above(st,txt,{tone:S.snap===2?"ok":"sun"}),under(st,"서로 튕기지 않고 지나가요")],V:[[0,0,155]]};
       }},
      {n:"소음 상쇄",k:"직접 해보기",h:"반대 파동을 만들어 소음을 줄여요",
       b:`<p><b>소음 상쇄 헤드폰</b>은 바깥 소음을 마이크로 읽고, 반대 위상 소리를 더해 귀에 닿는 흔들림을 줄여요.</p>`,
       c:S=>{
         const rem=S.ancOn?1:2*Math.abs(Math.cos(S.anc*Math.PI/360));
         return ctl(picks("상쇄 기능","ancOn",["켜기","끄기"],S.ancOn)+GAP+range("만들어 넣는 파동 위상","anc",S.anc,0,360,15,S.anc+"°","0°","360°"))+`<p>${S.ancOn?"기능이 꺼져 바깥 소음 100%가 그대로 들려요.":S.anc===180?"<b>정확히 180° 반대 파동</b>을 더해 소음이 사라졌어요!":S.anc===0||S.anc===360?"위상이 같아서 소음이 오히려 <b>2배</b>로 커졌어요! 180°로 맞춰 보세요.":`남은 소음은 <b>${Math.round(rem*100)}%</b>예요. 180°에 가까울수록 조용해져요.`}</p>`;
       },
       r:`실제 헤드폰은 비행기 엔진 같은 일정한 저음 소음을 잘 줄이고, 갑작스러운 말소리는 반응 시간 때문에 덜 줄여요.`,
       scene:S=>{
         const rem=S.ancOn?1:2*Math.abs(Math.cos(S.anc*Math.PI/360));
         const st=part("wave3String","sup",-95,0,{w:310,frame:1,kind:"super",diff:S.ancOn?0:S.anc,a2:S.ancOn?0:.46,showParts:1});
         const me=part("person","me",145,45,{m:rem<.2?"green":"acc",h:64});
         const b=part("bar","nb",235,-25,{w:54,d:48,h:Math.max(6,rem*75),m:rem<.2?"green":rem>1.2?"bad":"sun",grow:1});
         return {B:[st,me,b],L:[under(me,"듣는 사람"),above(b,`소음 ${Math.round(rem*100)}%`,{tone:rem<.2?"ok":rem>1.2?"bad":"sun"})],V:[[235,-25,175]]};
       }},
      {n:"진폭과 에너지",k:"직접 해보기",h:"진폭 2배면 에너지는 4배",
       b:`<p>파동 에너지는 진폭의 <b>제곱(A²)</b>에 비례해요. 두 파동이 겹칠 때의 에너지를 비교해요.</p>`,
       c:S=>{
         const r=deg6[S.ph6]*Math.PI/180, e1=S.amp6*S.amp6, asum=S.amp6*Math.sqrt(2+2*Math.cos(r)), esum=asum*asum;
         return ctl(range("한 파동 진폭 A","amp6",S.amp6,1,4,1,S.amp6+"칸","1칸","4칸")+picks("위상 차이","ph6",["0° (보강)","90°","180° (상쇄)"],S.ph6))+`<p>따로 합은 <b>${2*e1}</b>, 겹친 자리는 <b>${num1(esum)}</b>예요. ${S.ph6===0?"4배로 몰린 대신 상쇄되는 곳이 0이라 전체 합은 같아요.":S.ph6===2?"이 자리는 0이지만 보강되는 곳에 에너지가 모여요.":"90°면 겹친 자리 에너지가 딱 2배(2A²)예요."}</p>`;
       },
       r:`간섭은 에너지를 새로 만들지 않고 보강된 곳으로 모아 재배치해요.`,
       scene:S=>{
         const r=deg6[S.ph6]*Math.PI/180, e1=S.amp6*S.amp6, esum=e1*(2+2*Math.cos(r));
         const B=[["한 파동",e1,"acc"],["따로 합",2*e1,"navy"],["겹친 자리",esum,S.ph6===0?"sun":S.ph6===2?"bad":"green"]].map(([t,v,m],i)=>part("bar","en"+i,-170+i*170,0,{w:84,d:68,h:Math.max(6,v*2.6),m,grow:1}));
         return {B,L:[above(B[0],`A² = ${e1}`,{tone:"mute"}),under(B[1],`2A² = ${2*e1}`),above(B[2],`겹침 ${num1(esum)}`,{tone:S.ph6===0?"sun":S.ph6===2?"bad":"ok"})],V:[[170,0,185]]};
       }},
      {n:"위상 잇기",k:"개념",h:"위상 차이가 겹침의 결과를 정해요",legend:EX,
       b:`<table class="calc"><tr><th>위상 차이</th><th>합친 진폭</th><th>에너지 비율</th><th>결과</th></tr><tr><td><b>0°</b></td><td>2A</td><td>4배</td><td>보강 간섭</td></tr><tr><td><b>90°</b></td><td>약 1.4A</td><td>2배</td><td>중간</td></tr><tr><td><b>180°</b></td><td>0</td><td>0</td><td>상쇄 간섭</td></tr></table><p>1장 ‘위상’에서 배운 흔들림의 타이밍 차이가 바로 두 파동이 커질지 사라질지를 가르는 열쇠예요.</p>`,
       r:`이 위상 차이가 시간에 따라 변하면 다음 레슨의 ‘맥놀이’가, 공간에 따라 변하면 ‘물결 간섭무늬’가 돼요.`,
       scene:()=>{
         const st=part("wave3String","sup",-125,0,{w:285,frame:1,kind:"super",diff:0,showParts:1});
         const B=chart([2,1.41,0],{x:130,y:10,sp:80,w:44,d:50,unit:68,id:"ph",tone:i=>["green","sun","bad"][i]});
         return {B:[st,...B],L:[under(st,"위상 차이에 따른 합"),above(B[0],"0° · 2A",{tone:"ok"}),under(B[1],"90° · 1.4A"),above(B[2],"180° · 0",{tone:"bad",dy:-44})],V:[[290,10,165]]};
       }}
    ]
  };
})();

/* ───────── 레슨 4: 맥놀이 ───────── */
const BEATS=(()=>{
  const PAIRS=[441,442,443,445];
  return {
    id:"beats",title:"맥놀이",sub:"진동수가 아주 조금 다른 두 소리가 겹치면, 소리가 주기적으로 커졌다 작아졌다 해요.",legend:SIM,
    key:"맥놀이 진동수 f1 f2 튜닝 조율 악기 프로펠러 울렁임",
    init:()=>({step:0,f1:200,f2:203,t2:0,fa:440,fb:443,pair:2,tune:436,rpm:4}),
    goals:[["비슷한 두 진동수가 만드는 울렁임",0],["시간에 따라 바뀌는 소리 크기",1],["맥놀이 진동수 = |f₁ − f₂|",2],["악기 튜닝과 쌍둥이 프로펠러",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["두 진동수",`${S.f1} · ${S.f2}Hz`,0],["차이",Math.abs(S.f1-S.f2)+"Hz",1]];
      if(s===1){ const t=S.t2/100, lv=Math.abs(Math.cos(Math.PI*2*t)); return [["시각",t.toFixed(2)+"초",0],["소리 크기",Math.round(lv*100)+"%",lv>.8?1:0]]; }
      if(s===2){ const d=Math.abs(S.fa-S.fb); return [["맥놀이 진동수",d+"Hz",1],["한 번 주기",d?(1/d).toFixed(2)+"초":"없음",0]]; }
      if(s===3){ const d=PAIRS[S.pair]-440; return [["두 소리",`440 · ${PAIRS[S.pair]}Hz`,0],["1초에 울렁임",d+"번",1]]; }
      if(s===4){ const d=Math.abs(440-S.tune); return [["내 줄",S.tune.toFixed(1)+"Hz",0],["맥놀이",d?`초당 ${num1(d)}번`:"0 (딱 맞음!)",1]]; }
      if(s===5) return [["엔진 차이",S.rpm+"Hz",0],["울렁임",S.rpm?`초당 ${S.rpm}번`:"매끈함",1]];
      return [["공식","|f₁ − f₂|",1],["차이 0일 때","맥놀이 사라짐",0]];
    },
    steps:[
      {n:"조금 다른 둘",k:"직접 해보기",h:"조금 다른 두 소리가 겹쳐요",
       b:`<p>진동수가 비슷한 두 소리가 겹치면 위상이 맞았다 어긋났다 하며 울렁이는 <b>맥놀이</b>가 생겨요.</p>`,
       c:S=>{
         const d=Math.abs(S.f1-S.f2);
         return ctl(range("첫째 소리 f₁","f1",S.f1,200,208,1,S.f1+"Hz","200Hz","208Hz")+range("둘째 소리 f₂","f2",S.f2,200,208,1,S.f2+"Hz","200Hz","208Hz"))+`<p>${d?`차이가 <b>${d}Hz</b>라 1초 화면에 볼록한 묶음이 <b>${d}번</b> 생겨요.`:"진동수가 같아 울렁임 없이 매끈해요."}</p>`;
       },
       r:`차이가 1~10Hz쯤일 때 귀로 ‘웅-웅’ 하는 울렁임이 또렷해요.`,
       scene:S=>{
         const s1=part("hub","h1",-235,-60,{w:72,d:62,h:30,m:"acc",icon:"bolt"});
         const s2=part("hub","h2",-235,60,{w:72,d:62,h:30,m:"sun",icon:"bolt"});
         const wv=part("wave3String","bt",70,0,{w:350,frame:1,kind:"beat",f1:S.f1,f2:S.f2,showEnv:0});
         return {B:[s1,s2,wv],L:[above(s1,S.f1+"Hz"),under(s2,S.f2+"Hz",{tone:"sun"}),above(wv,Math.abs(S.f1-S.f2)?`1초에 ${Math.abs(S.f1-S.f2)}번 울렁임`:"차이 없음 · 매끈함",{tone:"sun"})],W:[link(s1,wv,{at:-135}),link(s2,wv,{at:-135})],V:[[70,0,155]]};
       }},
      {n:"크기 오르내림",k:"직접 해보기",h:"시간이 갈수록 소리가 커졌다 작아져요",
       b:`<p><b>200 Hz</b>와 <b>202 Hz</b>를 1초 동안 따라가 봐요. 겉을 감싸는 노란 점선이 소리 크기의 변화예요.</p>`,
       c:S=>{
         const t=S.t2/100, lv=Math.abs(Math.cos(Math.PI*2*t));
         return ctl(range("시간 살펴보기","t2",S.t2,0,100,5,t.toFixed(2)+"초","0.00초","1.00초"))+`<p>${lv>.85?"두 파동의 위상이 같아져 <b>소리가 가장 큰 순간</b>이에요.":lv<.2?"두 파동이 반대로 어긋나 <b>소리가 잠잠해진 순간</b>이에요.":"소리가 서서히 커지거나 작아지는 중간이에요. 0.25초·0.75초에 잠잠해져요."}</p>`;
       },
       r:`크기를 감싸는 바깥 곡선을 포락선이라고 해요. 0.5초마다 큰 소리가 돌아와 1초에 두 번 울렁여요.`,
       scene:S=>{
         const t=S.t2/100, lv=Math.abs(Math.cos(Math.PI*2*t));
         const wv=part("wave3String","bt",-65,0,{w:350,frame:1,kind:"beat",f1:200,f2:202,cosEnv:1,showEnv:1,markT:t});
         const b=part("bar","lv",220,0,{w:60,d:54,h:8+lv*132,m:lv>.8?"green":lv<.25?"bad":"sun",grow:1});
         return {B:[wv,b],L:[under(wv,"200Hz + 202Hz (1초 구간)"),above(b,`크기 ${Math.round(lv*100)}%`,{tone:lv>.8?"ok":lv<.25?"bad":"sun"})],V:[[220,0,165]]};
       }},
      {n:"맥놀이 계산",k:"직접 해보기",h:"맥놀이 진동수 = |f₁ − f₂|",
       b:`<p>1초에 흔들리는 횟수 차이만큼 위상이 어긋나 <b>맥놀이 진동수 = |f₁ − f₂|</b>예요.</p>`,
       c:S=>{
         const d=Math.abs(S.fa-S.fb);
         return ctl(range("첫째 f₁","fa",S.fa,436,444,1,S.fa+"Hz","436Hz","444Hz")+range("둘째 f₂","fb",S.fb,436,444,1,S.fb+"Hz","436Hz","444Hz"))+`<p>|${S.fa} − ${S.fb}| = <b>${d}Hz</b>. ${d?`한 번 울렁이는 간격은 <b>${(1/d).toFixed(2)}초</b>예요.`:"차이가 0이라 울렁이지 않아요."}</p>`;
       },
       r:`절댓값만 같으면 빠르기가 같아 맥놀이만으로는 어느 쪽이 높은지 몰라요.`,
       scene:S=>{
         const d=Math.abs(S.fa-S.fb);
         const wv=part("wave3String","bt",-75,0,{w:340,frame:1,kind:"beat",f1:S.fa,f2:S.fb,showEnv:1});
         const b=part("bar","bd",210,0,{w:62,d:52,h:8+d*17,m:d?"sun":"green",grow:1});
         return {B:[wv,b],L:[under(wv,`|${S.fa} − ${S.fb}| = ${d}Hz`),above(b,d?`초당 ${d}번`:"0번",{tone:d?"sun":"ok"})],V:[[210,0,175]]};
       }},
      {n:"직접 세기",k:"직접 해보기",h:"1초에 몇 번 울렁이는지 세어 봐요",
       b:`<p>기준음 <b>440 Hz</b>와 가까운 음을 1초 화면에 겹쳤어요. 볼록한 묶음 수를 그림에서 직접 세어 봐요.</p>`,
       c:S=>{
         const f2=PAIRS[S.pair], d=f2-440;
         return ctl(picks("440 Hz와 겹칠 소리","pair",["441 Hz","442 Hz","443 Hz","445 Hz"],S.pair))+`<p>노란 점선 묶음이 <b>${d}개</b> 보여요. 440 Hz와 ${f2} Hz는 1초에 <b>${d}번</b>(약 ${(1/d).toFixed(2)}초마다) 커졌다 작아져요.</p>`;
       },
       r:`두 진동수 차이가 15~20 Hz를 넘으면 울렁임이 너무 빨라져 귀가 따로 세지 못하고 거친 화음처럼 들어요.`,
       scene:S=>{
         const f2=PAIRS[S.pair], d=f2-440;
         const ck=part("clock","ck",-230,0,{t:1,w:66,d:66,h:78});
         const wv=part("wave3String","bt",40,0,{w:360,frame:1,kind:"beat",f1:440,f2,showEnv:1});
         return {B:[ck,wv],L:[under(ck,"1초 동안"),above(wv,`묶음 ${d}개 (초당 ${d}번)`,{tone:"sun"})],V:[[40,0,155]]};
       }},
      {n:"튜닝 맞추기",k:"직접 해보기",h:"맥놀이가 느려지다가 멈추게 맞춰요",
       b:`<p>기준음은 <b>440 Hz</b>예요. 줄 감개를 돌려 맥놀이가 점점 느려지다가 <b>완전히 사라지는 자리</b>를 찾아봐요.</p>`,
       c:S=>{
         const d=Math.abs(440-S.tune);
         return ctl(range("줄 감개 돌리기","tune",S.tune,434,446,.5,S.tune.toFixed(1)+"Hz","낮게","높게"))+`<p>${d===0?"<b>딱 맞았어요!</b> 맥놀이가 0이 되어 소리가 매끈하게 하나로 합쳐졌어요.":d<=1.5?`초당 ${num1(d)}번으로 아주 느려졌어요. 조금만 더 돌리면 맞아요.`:`초당 <b>${num1(d)}번</b>으로 빨라요. ${S.tune<440?"조금 더 팽팽하게":"조금 느슨하게"} 돌려 보세요.`}</p>`;
       },
       r:`438 Hz와 442 Hz는 둘 다 초당 2번 울렁여요. 그래서 줄을 살짝 감아 보아 느려지면 맞는 방향, 빨라지면 반대 방향이에요.`,
       scene:S=>{
         const d=Math.abs(440-S.tune);
         const rf=part("bar","ref",-235,0,{w:58,d:52,h:96,m:"acc"});
         const wv=part("wave3String","bt",45,0,{w:360,frame:1,kind:"beat",f1:440,f2:S.tune,showEnv:1});
         return {B:[rf,wv],L:[under(rf,"기준 440Hz"),above(wv,d===0?"0Hz · 딱 맞았어요!":`초당 ${num1(d)}번 울렁임`,{tone:d===0?"ok":d<=1.5?"sun":"bad"})],V:[[45,0,155]]};
       }},
      {n:"쌍둥이 날개",k:"직접 해보기",h:"비행기 프로펠러 둘이 울렁이는 까닭",
       b:`<p>쌍발 프로펠러 비행기나 선풍기 두 대의 회전수가 조금 다르면 <b>‘우웅-우웅’</b> 하는 느린 울렁임이 들려요.</p>`,
       c:S=>ctl(range("두 엔진 소리 차이","rpm",S.rpm,0,8,1,S.rpm?"+"+S.rpm+"Hz":"같음","회전수 같음","차이 큼"))+`<p>${S.rpm?`왼쪽 100 Hz와 오른쪽 ${100+S.rpm} Hz가 겹쳐 1초에 <b>${S.rpm}번</b> 울렁여요. 회전수를 맞추면 소음이 한결 차분해져요.`:"두 프로펠러 회전수가 똑같아요. 느린 울렁임이 사라졌어요."}</p>`,
       r:`실제 쌍발 항공기에는 두 프로펠러의 회전수와 각도를 자동으로 맞춰 맥놀이를 없애는 동기화 장치가 들어가요.`,
       scene:S=>{
         const e1=part("hub","e1",-235,-65,{w:76,d:64,h:34,m:"acc",icon:"gear",st:"ok"});
         const e2=part("hub","e2",-235,65,{w:76,d:64,h:34,m:S.rpm?"sun":"green",icon:"gear",st:S.rpm>5?"busy":"ok"});
         const wv=part("wave3String","bt",75,0,{w:340,frame:1,kind:"beat",f1:100,f2:100+S.rpm,showEnv:1});
         return {B:[e1,e2,wv],L:[above(e1,"왼쪽 100Hz"),under(e2,`오른쪽 ${100+S.rpm}Hz`),above(wv,S.rpm?`초당 ${S.rpm}번 울렁임`:"동기화 완료",{tone:S.rpm?"sun":"ok"})],W:[link(e1,wv,{at:-130}),link(e2,wv,{at:-130})],V:[[75,0,155]]};
       }},
      {n:"맥놀이 정리",k:"개념",h:"가까운 두 진동수가 만드는 느린 박자",legend:EX,
       b:`<p>맥놀이는 <b>시간에 따른 보강과 상쇄</b>예요. 두 진동수가 가까울수록 울렁임이 느려지고, 같아지면 사라져요.</p><p>악기 조율뿐 아니라 아주 작은 진동수 차이를 눈에 띄는 느린 박자로 바꿔 재는 데도 쓰여요.</p>`,
       r:`악기 줄의 배음과 귀로 음을 맞추는 튜닝 이야기는 music 앱에서 소리 구조와 함께 더 살펴볼 수 있어요.`,
       scene:()=>{
         const wv=part("wave3String","bt",-120,0,{w:290,frame:1,kind:"beat",f1:440,f2:443,showEnv:1});
         const B=[["차이 0",6,"green"],["차이 2",56,"sun"],["차이 5",125,"bad"]].map(([t,h,m],i)=>part("bar","sm"+i,130+i*70,10,{w:46,d:48,h,m,grow:1}));
         return {B:[wv,...B],L:[above(wv,"맥놀이 = |f₁ − f₂|"),above(B[0],"0 · 매끈",{tone:"ok"}),under(B[1],"2Hz · 느림"),above(B[2],"5Hz · 빠름",{tone:"bad"})],V:[[270,10,160]]};
       }}
    ]
  };
})();

/* ───────── 레슨 5: 두 점에서 나오는 물결 ───────── */
const TWOSRC=(()=>{
  // Step 3: S1=(0,-1.5), S2=(0,+1.5) (단위: 파장 λ), x=4.0에서 목표 Δ = 0, 1, 2, 0.5 λ의 정확한 y 좌표 계산
  const solveY=(x,halfD,target)=>{
    let lo=0, hi=12;
    for(let i=0;i<30;i++){
      const mid=(lo+hi)/2, r1=Math.hypot(x,mid+halfD), r2=Math.hypot(x,mid-halfD);
      if(r1-r2<target) lo=mid; else hi=mid;
    }
    return (lo+hi)/2;
  };
  const PT3=[0,1,2,.5].map(t=>{
    const y=t?solveY(3.6,1.5,t):0, r1=Math.hypot(3.6,y+1.5), r2=Math.hypot(3.6,y-1.5);
    return {t,y,r1,r2,pv:.5-y/6.4};
  });
  const walkInfo=w=>{ const r1=Math.hypot(2,w+1), r2=Math.hypot(2,w-1), d=Math.abs(r1-r2); return {r1,r2,d,lv:Math.abs(Math.cos(Math.PI*d))}; };
  const nodeCnt=(d,l)=>2*Math.max(0,Math.floor(d/l+.5-1e-9));
  const antiCnt=(d,l)=>1+2*Math.max(0,Math.floor(d/l-1e-9));
  return {
    id:"two-source",title:"두 점에서 나오는 물결",sub:"물 위에 돌 두 개를 떨어뜨리면, 커지는 선과 잠잠한 선이 부채꼴로 펼쳐져요.",legend:SIM,
    key:"두 점 간섭 물결파 경로차 보강선 마디선 스피커 간섭무늬 이중슬릿",
    init:()=>({step:0,sep1:2.5,pt3:1,py4:0,d5:25,l5:10,walk:0}),
    goals:[["두 점에서 퍼지는 동심원 물결",0],["마루+마루 보강과 마루+골 상쇄",1],["경로차 mλ와 (m+0.5)λ 판정",2],["간격과 파장에 따른 간섭선 수",4],["스피커 사이 간섭과 틈 실험 준비",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["두 점 간격",S.sep1.toFixed(1)+"파장",1],["물결 모양","동심원 겹침",0]];
      if(s===1) return [["마루 + 마루","보강(노란선)",1],["마루 + 골","상쇄(빨간선)",0]];
      if(s===2){ const q=PT3[S.pt3], ok=Math.abs(q.t-Math.round(q.t))<1e-6; return [["길 차이 |r₁−r₂|",q.t.toFixed(1)+"λ",1],["결과",ok?"보강(강함)":"상쇄(사라짐)",1]]; }
      if(s===3){ const y=S.py4/100*2.6, r1=Math.hypot(3.2,y+1.25), r2=Math.hypot(3.2,y-1.25), dl=Math.abs(r1-r2), lv=Math.abs(Math.cos(Math.PI*dl)); return [["길 차이",dl.toFixed(2)+"λ",0],["물결 높이",Math.round(lv*100)+"%",lv<.2||lv>.85?1:0]]; }
      if(s===4) return [["간격 ÷ 파장",(S.d5/S.l5).toFixed(1)+"배",0],["보강선 / 상쇄선",`${antiCnt(S.d5,S.l5)}개 / ${nodeCnt(S.d5,S.l5)}개`,1]];
      if(s===5){ const w=walkInfo(S.walk); return [["길 차이",w.d.toFixed(2)+"m",0],["소리 세기",Math.round(w.lv*100)+"%",w.lv<.25||w.lv>.85?1:0]]; }
      return [["보강 조건","mλ",1],["상쇄 조건","(m + 0.5)λ",0]];
    },
    steps:[
      {n:"돌 두 개",k:"직접 해보기",h:"물 위에 돌 두 개를 떨어뜨려요",
       b:`<p>잔잔한 물 위에 같은 박자로 돌 두 개를 떨어뜨려요. 두 곳에서 퍼진 둥근 물결이 겹치며 그물 같은 무늬를 만들어요.</p>`,
       c:S=>ctl(range("두 점 사이 간격 d","sep1",S.sep1,1,4,.5,S.sep1.toFixed(1)+"파장","가깝게","멀게"))+`<p>간격이 <b>${S.sep1.toFixed(1)}파장</b>이에요. ${S.sep1>=3?"두 점이 멀수록 물결이 교차하는 무늬가 더 촘촘하게 갈라져요.":"가까울수록 겹치는 무늬가 넓고 큼직하게 펼쳐져요."}</p>`,
       r:`두 점이 같은 박자(같은 위상)와 같은 진동수로 흔들릴 때 무늬가 흐트러지지 않고 또렷하게 유지돼요.`,
       scene:S=>{
         const tk=part("wave3Tank","tk",0,0,{center:1,sep:S.sep1,lamPx:34,showLines:0});
         return {B:[tk],L:[above(tk,`두 점 간격 ${S.sep1.toFixed(1)}λ`,{tone:"sun"}),under(tk,"물결 수조 위에서 본 모습")],V:[[0,0,90]]};
       }},
      {n:"마루와 골",k:"개념",h:"마루와 골이 만나 만드는 선",
       b:`<p>파란 원이 물결의 높은 <b>마루</b>, 원 사이가 낮은 <b>골</b>이에요. 마루끼리 만나는 곳은 노란 <b>보강선</b>, 마루와 골이 만나는 곳은 빨간 <b>상쇄선</b>이 돼요.</p><p>상쇄선 위에서는 두 물결이 계속 만나는데도 물면이 거의 잔잔해요.</p>`,
       r:`물결 수조 아래에서 빛을 비추면 마루가 볼록렌즈처럼 빛을 모아 밝은 줄과 어두운 줄이 뚜렷하게 보여요.`,
       scene:()=>{
         const tk=part("wave3Tank","tk",-65,0,{sep:2.5,lamPx:36,showLines:1});
         const b1=part("bar","k1",210,-55,{w:56,d:48,h:105,m:"sun",grow:1});
         const b2=part("bar","k2",210,55,{w:56,d:48,h:10,m:"bad"});
         return {B:[tk,b1,b2],L:[above(tk,"노란선 보강 · 빨간선 상쇄"),above(b1,"마루+마루",{tone:"sun"}),under(b2,"마루+골",{tone:"bad"})],V:[[210,55,130]]};
       }},
      {n:"길 차이 보강",k:"직접 해보기",h:"길 차이가 정수 배면 강해져요",
       b:`<p>두 파원까지 거리 차이(<b>경로차</b> |r₁ − r₂|)가 <b>0, 1λ, 2λ…</b>면 마루가 함께 도착해요.</p>`,
       c:S=>{
         const q=PT3[S.pt3], ok=Math.abs(q.t-Math.round(q.t))<1e-6;
         return ctl(picks("물결 위 점 고르기","pt3",["가운데 (0λ)","첫째 보강 (1λ)","둘째 보강 (2λ)","사이 점 (0.5λ)"],S.pt3))+`<p>r₁ = ${q.r1.toFixed(1)}λ, r₂ = ${q.r2.toFixed(1)}λ → 차이 <b>${q.t.toFixed(1)}λ</b>. ${ok?"정수 배라 <b>보강!</b>":"반 파장 어긋나 <b>상쇄!</b>"}</p>`;
       },
       r:`정가운데 선은 r₁ = r₂라 길 차이가 0이에요. 그래서 어떤 파장이든 가운데 선은 늘 보강이 돼요.`,
       scene:S=>{
         const q=PT3[S.pt3], ok=Math.abs(q.t-Math.round(q.t))<1e-6;
         const tk=part("wave3Tank","tk",0,0,{sep:3,lamPx:32,showLines:1,pu:.82,pv:Math.max(.08,Math.min(.92,q.pv)),pSt:ok?"good":"bad"});
         return {B:[tk],L:[above(tk,`길 차이 ${q.t.toFixed(1)}λ · ${ok?"보강!":"상쇄!"}`,{tone:ok?"ok":"bad"}),under(tk,`r₁ = ${q.r1.toFixed(1)}λ, r₂ = ${q.r2.toFixed(1)}λ`)],V:[[0,0,90]]};
       }},
      {n:"반 파장 상쇄",k:"직접 해보기",h:"반 파장 어긋나면 잔잔해져요",
       b:`<p>측정 점을 위아래로 옮겨 보세요. 길 차이가 <b>0.5λ, 1.5λ…</b>처럼 반 파장 어긋나는 곳마다 물결이 사라져요.</p>`,
       c:S=>{
         const y=S.py4/100*2.6, r1=Math.hypot(3.2,y+1.25), r2=Math.hypot(3.2,y-1.25), dl=Math.abs(r1-r2), lv=Math.abs(Math.cos(Math.PI*dl));
         return ctl(range("측정 점 옮기기","py4",S.py4,-100,100,10,S.py4===0?"가운데":S.py4>0?`아래 ${S.py4}`:`위 ${-S.py4}`,"위쪽","아래쪽"))+`<p>길 차이 <b>${dl.toFixed(2)}λ</b> → 높이 <b>${Math.round(lv*100)}%</b>. ${lv<.25?"반 파장 근처라 <b>상쇄(잔잔)</b> 자리예요!":lv>.85?"정수 배 근처라 <b>보강(최대)</b> 자리예요!":"보강과 상쇄 사이를 지나는 중이에요."}</p>`;
       },
       r:`상쇄가 일어나는 조건을 식으로 적으면 |r₁ − r₂| = (m + 0.5)λ (m = 0, 1, 2…)예요.`,
       scene:S=>{
         const y=S.py4/100*2.6, r1=Math.hypot(3.2,y+1.25), r2=Math.hypot(3.2,y-1.25), dl=Math.abs(r1-r2), lv=Math.abs(Math.cos(Math.PI*dl));
         const pv=.5+S.py4/100*.4;
         const tk=part("wave3Tank","tk",-65,0,{sep:2.5,lamPx:36,showLines:1,pu:.78,pv,pSt:lv>.8?"good":lv<.25?"bad":"mid"});
         const b=part("bar","h4",215,0,{w:60,d:52,h:8+lv*128,m:lv>.8?"green":lv<.25?"bad":"sun",grow:1});
         return {B:[tk,b],L:[under(tk,`길 차이 ${dl.toFixed(2)}λ`),above(b,`높이 ${Math.round(lv*100)}%`,{tone:lv>.8?"ok":lv<.25?"bad":"sun"})],V:[[215,0,165]]};
       }},
      {n:"선 개수 세기",k:"직접 해보기",h:"간격과 파장으로 선 수 세기",
       b:`<p>두 점 간격 d 안에 파장 λ가 몇 번 들어가느냐(<b>d / λ</b>)가 간섭선 수를 정해요.</p>`,
       c:S=>{
         const nc=nodeCnt(S.d5,S.l5), ac=antiCnt(S.d5,S.l5), r=S.d5/S.l5;
         return ctl(range("두 점 간격 d","d5",S.d5,10,40,5,S.d5+"cm","10cm","40cm")+range("파장 λ","l5",S.l5,5,20,5,S.l5+"cm","5cm","20cm"))+`<p>d ÷ λ = <b>${r.toFixed(1)}</b> → 보강 <b>${ac}개</b>, 상쇄 <b>${nc}개</b>. ${r<1?"간격이 좁아 선이 적어요.":"비율이 클수록 선이 늘어요."}</p>`;
       },
       r:`두 점을 잇는 직선 바로 위에 걸치는 선은 빼고, 앞쪽으로 퍼지는 선만 셌어요.`,
       scene:S=>{
         const r=S.d5/S.l5, lamPx=Math.max(20,Math.min(44,120/Math.max(2.2,r)));
         const tk=part("wave3Tank","tk",0,0,{sep:r,lamPx,showLines:1});
         return {B:[tk],L:[above(tk,`보강선 ${antiCnt(S.d5,S.l5)}개 · 상쇄선 ${nodeCnt(S.d5,S.l5)}개`,{tone:"sun"}),under(tk,`d = ${S.d5}cm, λ = ${S.l5}cm (d/λ = ${r.toFixed(1)})`)],V:[[0,0,90]]};
       }},
      {n:"스피커 사이",k:"직접 해보기",h:"스피커 두 개 사이를 걸어 봐요",
       b:`<p><b>2.0m</b> 떨어진 스피커 둘이 같은 <b>343 Hz</b>(파장 <b>1.0m</b>) 소리를 내요. 2.0m 앞을 옆으로 걸으며 소리 변화를 봐요.</p>`,
       c:S=>{
         const w=walkInfo(S.walk);
         return ctl(range("옆으로 걸어 보기","walk",S.walk,-2.4,2.4,.2,S.walk===0?"정가운데":S.walk>0?`오른쪽 ${S.walk.toFixed(1)}m`:`왼쪽 ${(-S.walk).toFixed(1)}m`,"왼쪽 2.4m","오른쪽 2.4m"))+`<p>두 스피커까지 길 차이 <b>${w.d.toFixed(2)}m</b>(파장의 ${w.d.toFixed(2)}배) → 소리 <b>${Math.round(w.lv*100)}%</b>. ${w.lv<.2?"<b>소리가 뚝 약해지는 상쇄 자리</b>예요!":w.lv>.85?"<b>소리가 또렷한 보강 자리</b>예요!":"한 걸음만 더 옮겨 가장 작은 곳을 찾아보세요."}</p>`;
       },
       r:`실제 공연장이나 방에서는 벽 반사음이 섞여 완전히 0이 되지는 않지만, 순수한 한 음을 틀면 자리마다 크기 차이가 느껴져요.`,
       scene:S=>{
         const w=walkInfo(S.walk), pv=.5+S.walk/2.4*.42;
         const tk=part("wave3Tank","tk",-85,0,{floor:1,sep:2,lamPx:42,showLines:1,pu:.76,pv,pSt:w.lv>.8?"good":w.lv<.25?"bad":"mid"});
         const me=part("person","me",135,S.walk*28,{m:w.lv<.25?"bad":"acc",h:58});
         const b=part("bar","spb",230,-30,{w:54,d:48,h:8+w.lv*128,m:w.lv>.8?"green":w.lv<.25?"bad":"sun",grow:1});
         return {B:[tk,me,b],L:[under(tk,"343Hz 두 스피커 (λ = 1.0m)"),above(b,`소리 ${Math.round(w.lv*100)}%`,{tone:w.lv>.8?"ok":w.lv<.25?"bad":"sun"})],V:[[230,-30,165],[135,85,0]]};
       }},
      {n:"틈 실험 준비",k:"개념",h:"두 점 간섭에서 틈 실험으로",legend:EX,
       b:`<p>나란히 오던 파동이 <b>좁은 틈 두 개</b>를 지나면, 각 틈이 방금 본 돌 두 개처럼 새 파원이 돼요.</p><p>그래서 맞은편 벽에 밝고 어두운 <b>간섭무늬</b>가 줄지어 생겨요. 길 차이가 mλ면 밝고, (m + 0.5)λ면 어두워요.</p>`,
       r:`다음 4장에서는 틈을 지날 때 파동이 구석으로 퍼지는 ‘회절’과, 틈 여러 개가 만드는 줄무늬 각도를 직접 계산해요.`,
       scene:()=>{
         const tk=part("wave3Tank","tk",-65,0,{sep:2.5,lamPx:36,showLines:1});
         const ys=[-84,-42,0,42,84], hs=[52,12,102,12,52];
         const B=ys.map((y,i)=>part("bar","fr"+i,195,y,{w:36,d:28,h:hs[i],m:hs[i]>30?"sun":"navy",grow:1}));
         return {B:[tk,...B],L:[under(tk,"두 틈 → 두 점 파원"),above(B[2],"가운데 밝은 줄",{tone:"sun"})],V:[[195,84,120]]};
       }}
    ]
  };
})();
