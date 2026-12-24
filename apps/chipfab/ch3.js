"use strict";
/* ═════════ 3장 트랜지스터와 배선 쌓기 ═════════ */

/* ───────── 3장 전용 그림 부품 (이름은 chipfab3로 시작) ───────── */
(()=>{
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const slice=(x,w,d,z0,h0,m)=>h0>1?cube(x,0,z0,w,d,h0,m):"";

  // 1. 반도체 웨이퍼 단면 블록 (식각·이온 주입·트랜지스터·배선·CMP 표현)
  ART.chipfab3Slab=(w,d,h,o)=>{
    const k=o.kind||"etch";
    let s="";
    if(k==="etch"){
      const sh=h*.34, fh=h*.38, x1=w*.31, x2=w*.69, dep=clamp(o.depth??0), side=clamp(o.side??0), oc=clamp(o.overcut??0);
      const fm=MAT[o.fm||"acc"], uc=side*w*.15*dep, lx=Math.max(10,x1-uc), rx=Math.min(w-10,x2+uc);
      // 아래 실리콘 기판 (과식각이면 가운데가 파임)
      if(oc>.02){
        const cd=sh*oc*.58;
        s+=cube(0,0,0,lx,d,sh,MAT.steel)+cube(lx,0,0,rx-lx,d,sh-cd,MAT.steel)+cube(rx,0,0,w-rx,d,sh,MAT.steel);
        s+=onT(lx,0,rx-lx,d,sh-cd,"#e08573")+onF(lx,sh-cd,rx-lx,cd,d,"rgba(180,65,47,.32)");
      } else {
        s+=cube(0,0,0,w,d,sh,MAT.steel);
      }
      // 식각 대상 막 (왼쪽·가운데 바닥·오른쪽)
      const rem=fh*(1-dep);
      s+=cube(0,0,sh,lx,d,fh,fm);
      if(rem>1.5) s+=cube(lx,0,sh,rx-lx,d,rem,fm);
      s+=cube(rx,0,sh,w-rx,d,fh,fm);
      // 옆으로 번짐(언더컷) 표시선
      if(uc>3){
        s+=onF(lx,sh+rem,x1-lx,fh-rem,d,"rgba(15,23,42,.28)")+onF(x2,sh+rem,rx-x2,fh-rem,d,"rgba(15,23,42,.28)");
      }
      // 감광액 방패
      const rScale=o.resist===undefined?1:clamp(o.resist);
      if(rScale>.05){
        const rh=h*.22*rScale;
        s+=cube(0,0,sh+fh,x1,d,rh,MAT.sun)+cube(x2,0,sh+fh,w-x2,d,rh,MAT.sun);
      }
      // 벗기고 남은 찌꺼기
      if(o.residue){
        for(let i=0;i<5;i++) s+=onT(w*(.06+i*.19),d*(.2+(i%2)*.42),w*.09,d*.18,sh+fh,"#8a4b2a");
      }
      return s;
    }

    if(k==="implant"){
      const sh=h*.62, conc=clamp(o.conc??0), dep=clamp(o.depth??.42), mask=o.mask||0, col=o.itype==="p"?"#8e72c9":"#55a66d", colT=o.itype==="p"?"#cbb9ee":"#a8dcb6";
      s+=cube(0,0,0,w,d,sh,MAT.steel);
      if(conc>.02){
        const zMid=sh*(.84-dep*.52), bt=sh*(o.spread?.38:.2), z0=Math.max(4,zMid-bt/2), bh=Math.min(sh-z0-2,bt);
        const mx1=mask===2?w*.30:w*.04, mx2=mask===2?w*.70:w*.96;
        if(mask===1){
          // 얇은 마스크 아래로 일부 새어 들어감
          s+=onF(w*.04,z0+bh*.3,w*.92,bh*.55,d,col,`class="n" opacity="${(.25+.2*conc).toFixed(2)}"`);
        }
        s+=onF(mx1,z0,mx2-mx1,bh,d,col,`class="n" opacity="${(.35+.55*conc).toFixed(2)}"`);
        s+=onT(w*.30,d*.14,w*.40,d*.72,sh,colT,`class="n" opacity="${(.25+.45*conc).toFixed(2)}"`);
        // 격자 손상(상처) vs 열처리 후 정렬
        if(o.hurt){
          for(let i=0;i<10;i++){
            const px=mx1+((i*37+11)%86)/100*(mx2-mx1), pz=z0+((i*53+7)%76)/100*bh;
            s+=onF(px,pz,4.5,4.5,d,"#b4412f");
          }
        } else if(o.anneal){
          for(let r=0;r<2;r++) for(let c=0;c<5;c++){
            const px=mx1+(c+.5)/5*(mx2-mx1)-2, pz=z0+(r+.35)/2*bh;
            s+=onF(px,pz,4,4,d,"#fff");
          }
        }
      }
      if(mask){
        const mh=mask===1?h*.11:h*.27;
        s+=cube(0,0,sh,w*.30,d,mh,MAT.sun)+cube(w*.70,0,sh,w*.30,d,mh,MAT.sun);
      }
      if(o.beam){
        for(let i=0;i<5;i++){
          const bx=w*(.2+i*.15);
          s+=line([[bx,d*.5,h+14],[bx,d*.5,sh+(mask&&i!==2?h*.25:2)]],"#eeb04a",2.4);
        }
      }
      return s;
    }

    if(k==="mos"){
      if(o.fin){
        // 3D 핀펫: 세워진 실리콘 핀과 세 면을 감싸는 게이트
        const bh=h*.24, fy=d*.35, fd=d*.30, fh=h*.44, gx1=w*.34, gx2=w*.66;
        s+=cube(0,0,0,w,d,bh,MAT.steel);
        // 게이트 뒤쪽 기둥
        s+=cube(gx1,d*.12,bh,gx2-gx1,fy-d*.12,fh+14,MAT.acc);
        // 실리콘 핀 (소스·채널·드레인)
        s+=cube(w*.06,fy,bh,gx1-w*.06,fd,fh,MAT.green);
        s+=cube(gx1,fy,bh,gx2-gx1,fd,fh,MAT.steel);
        s+=cube(gx2,fy,bh,w*.94-gx2,fd,fh,MAT.green);
        // 얇은 게이트 산화막(흰 띠) + 게이트 윗덮개 + 앞쪽 기둥
        s+=onT(gx1,fy,gx2-gx1,fd,bh+fh,"#ffffff");
        s+=cube(gx1,d*.12,bh+fh+3,gx2-gx1,d*.76,13,MAT.acc);
        s+=cube(gx1,fy+fd,bh,gx2-gx1,d*.88-(fy+fd),fh+16,MAT.acc);
        return s;
      }
      // 평면 MOSFET 단면
      const sh=h*.46, gw=w*clamp(o.gW??.28,.12,.48), gx=(w-gw)/2, hi=o.hi||"";
      s+=cube(0,0,0,w,d,sh,MAT.steel);
      // 소스·드레인 도핑 영역
      if(o.sd){
        const sw=Math.max(18,gx-w*.05), sm=hi==="source"?"#eeb04a":"#55a66d", dm=hi==="drain"?"#eeb04a":"#55a66d";
        const smT=hi==="source"?"#f8d493":"#a8dcb6", dmT=hi==="drain"?"#f8d493":"#a8dcb6";
        s+=onT(w*.05,d*.08,sw,d*.84,sh,smT)+onF(w*.05,sh*.45,sw,sh*.55,d,sm);
        s+=onT(gx+gw,d*.08,sw,d*.84,sh,dmT)+onF(gx+gw,sh*.45,sw,sh*.55,d,dm);
      }
      // 채널 강조·켜짐·누설
      if(hi==="channel") s+=onF(gx,sh*.72,gw,sh*.28,d,"#eeb04a")+onT(gx,d*.14,gw,d*.72,sh,"#f8d493");
      else if(o.on) s+=onF(gx,sh*.74,gw,sh*.24,d,"#5fe08a");
      else if((o.leak||0)>.15){
        const a=clamp(o.leak);
        s+=onF(gx,sh*.62,gw,sh*.32,d,`rgba(224,85,65,${(.25+.65*a).toFixed(2)})`);
        s+=line([[gx-6,d,sh*.78],[gx+gw*.33,d,sh*.66],[gx+gw*.66,d,sh*.88],[gx+gw+6,d,sh*.78]],"#ff6b57",2.6);
      }
      // 게이트 산화막
      if(o.ox){
        const oxX=o.oxFull?w*.04:gx-2, oxW=o.oxFull?w*.92:gw+4;
        s+=cube(oxX,d*.12,sh,oxW,d*.76,7,MAT.white);
      }
      // 게이트 전극
      if(o.gt){
        s+=cube(gx,d*.12,sh+(o.ox?7:0),gw,d*.76,h*.30,hi==="gate"?MAT.sun:MAT.acc);
      }
      // 절연막 덮개와 금속 접속구(콘택트)
      if(o.cap){
        const ch=h*.44, cz=sh;
        // 양옆·뒤 절연막 테두리로 속이 보이게 표현
        s+=cube(0,0,cz,w,d*.14,ch,MAT.pad)+cube(0,d*.14,cz,w*.06,d*.86,ch,MAT.pad)+cube(w*.94,d*.14,cz,w*.06,d*.86,ch,MAT.pad);
        s+=onT(0,0,w,d,cz+ch,"rgba(255,255,255,.35)");
        if(o.hole||o.plug){
          const xs=[w*.18,w*.5,w*.82], zs=[sh,sh+7+h*.30,sh];
          xs.forEach((px,i)=>{
            if(o.plug){
              s+=cube(px-7,d*.42,zs[i],14,d*.20,cz+ch-zs[i]+6,MAT.sun);
            } else {
              s+=cube(px-7,d*.42,zs[i],14,d*.20,cz+ch-zs[i],MAT.navy);
            }
          });
        }
      }
      return s;
    }

    if(k==="wire"){
      if(o.dama){
        // 다마신 구리 배선 공정 단계 (0:절연막, 1:홈 파기, 2:장벽막, 3:구리 과채움, 4:평탄화)
        const st=o.dm||0, bh=h*.22, ih=h*.48, x1=w*.30, x2=w*.70;
        s+=cube(0,0,0,w,d,bh,MAT.steel);
        if(st===0){
          s+=cube(0,0,bh,w,d,ih,MAT.white);
        } else {
          s+=cube(0,0,bh,x1,d,ih,MAT.white)+cube(x1,0,bh,x2-x1,d,ih*.22,MAT.white)+cube(x2,0,bh,w-x2,d,ih,MAT.white);
        }
        if(st>=2){
          const g0=bh+ih*.22;
          s+=onF(x1,g0,x2-x1,5,d,"#35445f")+onF(x1,g0,5,ih*.78,d,"#35445f")+onF(x2-5,g0,5,ih*.78,d,"#35445f");
        }
        if(st===3){
          s+=cube(x1+4,0,bh+ih*.26,x2-x1-8,d,ih*.74,MAT.sun);
          s+=cube(0,0,bh+ih,w,d,h*.22,MAT.sun);
        } else if(st===4){
          s+=cube(x1+4,0,bh+ih*.26,x2-x1-8,d,ih*.74,MAT.sun);
        }
        return s;
      }
      // 다층 금속 배선 쌓기 (lv: 1~4층)
      const lv=Math.max(1,Math.min(4,o.lv||3)), bh=h*.15, lh=(h-bh)/4;
      s+=cube(0,0,0,w,d,bh,MAT.navy);
      for(let i=0;i<5;i++) s+=onF(w*(.08+i*.19),bh*.3,w*.10,bh*.45,d,"#8f95ec");
      const cfg=[{n:5,tw:.08,th:.42},{n:3,tw:.15,th:.50},{n:2,tw:.24,th:.58},{n:2,tw:.34,th:.68}];
      for(let L=0;L<lv;L++){
        const z0=bh+L*lh, c=cfg[L];
        s+=cube(0,0,z0,w,d,lh,MAT.pad);
        // 아래층과 잇는 비아(수직 구멍)
        if(L>0&&o.via!==0){
          const vn=o.via===2?2:1;
          for(let v=0;v<vn;v++){
            const vx=vn===2?w*(.32+v*.36):w*.5;
            if(o.badVia&&L===1&&v===0){
              s+=onF(vx-5,z0,10,lh*.32,d,"#cf8a24")+onF(vx-5,z0+lh*.32,10,lh*.24,d,"#b4412f");
            } else {
              s+=onF(vx-5,z0,10,lh*.55,d,"#cf8a24");
            }
          }
        }
        // 해당 층의 구리 배선
        const gap=(w-c.n*w*c.tw)/(c.n+1);
        for(let j=0;j<c.n;j++){
          const tx=gap+j*(w*c.tw+gap), tw=w*c.tw, tz=z0+lh*(1-c.th);
          s+=onF(tx,tz,tw,lh*c.th,d,"#eeb04a");
          if(L===lv-1) s+=onT(tx,d*.08,tw,d*.84,z0+lh,"#f8d493");
        }
      }
      return s;
    }

    if(k==="cmp"){
      // 표면 울퉁불퉁함 / 평탄화 / 접시 모양(디싱) 표현
      const bh=h*.28, bump=clamp(o.bump??0), dish=clamp(o.dish??0), thk=clamp(o.thk??.72,.15,1);
      s+=cube(0,0,0,w,d,bh,MAT.steel);
      // 아래층 선 패턴
      s+=onF(w*.14,bh*.45,w*.18,bh*.55,d,"#35445f")+onF(w*.66,bh*.45,w*.20,bh*.55,d,"#35445f");
      if(o.cuMode){
        // 구리 홈 + 디싱/잔여물 판정용
        const ih=h*.52*thk, x1=w*.26, x2=w*.74;
        s+=cube(0,0,bh,x1,d,ih,MAT.white);
        // 가운데 구리(디싱이면 가운데가 쏙 패임)
        const n=5, cw=(x2-x1)/n;
        for(let i=0;i<n;i++){
          const t=(i-(n-1)/2)/((n-1)/2), dip=dish*(1-t*t)*ih*.46;
          s+=slice(x1+i*cw,cw+.6,d,bh,Math.max(8,ih-dip),MAT.sun);
        }
        s+=cube(x2,0,bh,w-x2,d,ih,MAT.white);
        if(o.remain){
          s+=cube(0,0,bh+ih,w,d,h*.14,MAT.sun);
          s+=onT(w*.08,d*.16,w*.84,d*.68,bh+ih+h*.14,"rgba(180,65,47,.32)");
        }
        return s;
      }
      // 일반 절연막 평탄화 (8조각으로 높낮이 표현)
      const n=8, sw=w/n, baseH=h*.46*thk;
      const prof=[0,.55,.85,.45,.05,.55,.90,.35];
      for(let i=0;i<n;i++){
        const hh=baseH+bump*prof[i]*h*.26;
        s+=slice(i*sw,sw+.6,d,bh,hh,MAT[o.fm||"white"]);
      }
      if(o.scratch){
        s+=line([[w*.12,d*.22,bh+baseH+2],[w*.84,d*.74,bh+baseH+2]],"#b4412f",2.5);
        s+=line([[w*.24,d*.72,bh+baseH+2],[w*.74,d*.26,bh+baseH+2]],"#b4412f",2.2);
      }
      return s;
    }
    return cube(0,0,0,w,d,h,MAT.steel);
  };
  SIZE.chipfab3Slab=[220,110,108];

  // 2. 반도체 공정 챔버 (습식 욕조·플라스마 건식·이온 주입기·열처리로·도금)
  ART.chipfab3Chamber=(w,d,h,o)=>{
    const mode=o.mode||"dry", st=o.st||"ok", pwr=clamp(o.pwr??.7);
    let s=cube(0,0,0,w,d,h*.16,MAT.steel);
    s+=cube(4,4,h*.16,w-8,d-8,h*.74,mat(o,mode==="wet"?"teal":"navy"));
    s+=cyl(w*.5,d*.5,h*.90,w*.24,h*.10,MAT.steel);
    const [lx,ly]=P(w*.82,d*.18,h*.90);
    s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.2" style="fill:${LED[st]}"/>`;
    const X=w*.13, W=w*.74, Z=h*.24, H=h*.56, Y=d-4;
    s+=onF(X,Z,W,H,Y,"#121d33",'class="k"');
    if(mode==="wet"){
      s+=onF(X+2,Z+2,W-4,H*.66,Y,"#4a9f9b")+onF(X+2,Z+H*.64,W-4,H*.08,Y,"#a5dad6");
      s+=onF(X+W*.22,Z+H*.22,W*.56,H*.12,Y,"#dfe6ee");
      for(let i=0;i<3;i++) s+=onF(X+W*(.25+i*.22),Z+H*(.42+(i%2)*.14),5,5,Y,"#ffffff");
    } else if(mode==="dry"){
      s+=onF(X+2,Z+H*.68,W-4,H*.26,Y,`rgba(165,130,235,${(.45+.45*pwr).toFixed(2)})`);
      for(let i=0;i<4;i++){
        const ax=X+W*(.18+i*.21);
        s+=line([[ax,Y,Z+H*.66],[ax,Y,Z+H*.24]],"#f8d493",2.1);
      }
      s+=onF(X+W*.14,Z+H*.10,W*.72,H*.12,Y,"#b7c3d1");
    } else if(mode==="beam"){
      // 이온 가속기 코일과 빔
      s+=onF(X+W*.28,Z+H*.72,W*.44,H*.16,Y,"#eeb04a")+onF(X+W*.32,Z+H*.52,W*.36,H*.12,Y,"#8f95ec");
      s+=line([[X+W*.5,Y,Z+H*.88],[X+W*.5,Y,Z+H*.16]],"#5fe08a",2.2+pwr*3.2);
      s+=onF(X+W*.16,Z+H*.08,W*.68,H*.11,Y,"#dfe6ee");
    } else if(mode==="oven"){
      // 급속 열처리(RTA) 램프
      for(let i=0;i<3;i++) s+=onF(X+W*(.12+i*.28),Z+H*.78,W*.20,H*.12,Y,pwr>.2?"#ff6b57":"#5b6c8a");
      s+=onF(X+W*.14,Z+H*.24,W*.72,H*.28,Y,`rgba(255,107,87,${(.12+.55*pwr).toFixed(2)})`);
      s+=onF(X+W*.14,Z+H*.12,W*.72,H*.12,Y,pwr>.4?"#f8d493":"#b7c3d1");
    } else if(mode==="depo"){
      s+=onF(X+W*.16,Z+H*.78,W*.68,H*.12,Y,"#cbd5e1");
      for(let i=0;i<4;i++) s+=onF(X+W*(.18+i*.20),Z+H*(.34+(i%2)*.18),5,5,Y,"#eeb04a");
      s+=onF(X+W*.14,Z+H*.12,W*.72,H*.12,Y,"#eeb04a");
    }
    s+=onR(d*.22,h*.28,d*.56,h*.48,w-4,"rgba(255,255,255,.10)");
    return s;
  };
  SIZE.chipfab3Chamber=[112,96,118];

  // 3. CMP 평탄화 연마 장치 (회전 플래튼·연마 패드·웨이퍼 헤드·슬러리 노즐)
  ART.chipfab3Polisher=(w,d,h,o)=>{
    const press=clamp(o.press??.6), st=o.st||"ok", slurry=o.slurry!==0;
    let s=cube(0,0,0,w,d,h*.22,MAT.steel);
    // 회전 플래튼 + 연마 패드
    s+=cyl(w*.50,d*.52,h*.22,w*.42,h*.18,MAT.navy);
    s+=disc(w*.50,d*.52,h*.40,w*.39,"#4a9f9b");
    s+=disc(w*.50,d*.52,h*.40,w*.26,"none",'class="dash"');
    // 슬러리 공급 노즐
    if(slurry){
      s+=cube(w*.74,d*.18,h*.22,12,12,h*.48,MAT.steel);
      s+=line([[w*.78,d*.24,h*.68],[w*.64,d*.46,h*.56]],"#35445f",3.6);
      s+=line([[w*.64,d*.46,h*.56],[w*.64,d*.46,h*.41]],"#eeb04a",2.6);
      s+=disc(w*.64,d*.46,h*.41,8,"#f8d493",NOL);
    }
    // 웨이퍼 누름 헤드
    const hz=h*.40+(1-press)*14;
    s+=cyl(w*.38,d*.50,hz,w*.19,h*.17,st==="bad"?MAT.bad:MAT.sun);
    s+=cyl(w*.38,d*.50,hz+h*.17,6,h*.26,MAT.steel);
    s+=cube(w*.26,d*.44,h*.82,w*.28,14,12,MAT.navy);
    return s;
  };
  SIZE.chipfab3Polisher=[164,140,102];
})();

/* ───────── 레슨 1: 필요 없는 곳 깎아 내기 (ETCH) ───────── */
const ETCH=(()=>{
  const TARGET=240; // 목표 산화막 두께(nm, 예시)
  const SEL=[2,10,30];
  const ORD=["감광액 무늬 확인","드러난 막 식각","감광액 벗기기","찌꺼기 세정"];
  const SHOW=[2,0,3,1];
  const WHY_BAD=["방패(감광액)를 먼저 확인해야 깎을 자리가 정해져요.","드러난 막부터 깎아야 방패가 제 역할을 해요.","막을 깎은 뒤에 남은 감광액을 벗겨야 해요.","감광액을 벗긴 뒤 마지막으로 찌꺼기를 씻어 내요."];
  const depth=S=>S.rate*S.tm;
  const remW=S=>Math.max(0,S.lw-2*30*S.iso/100);
  const siCut=S=>Math.round(TARGET*(S.oe/100)/SEL[S.sel]*10)/10;
  return {
    id:"etch",title:"필요 없는 곳 깎아 내기",sub:"감광액 방패 사이로 드러난 막만 정교하게 파내요.",legend:EX,
    key:"식각 습식 건식 플라스마 등방성 이방성 언더컷 선택비 과식각 스트립",
    init:()=>({step:0,way:1,iso:20,lw:40,rate:40,tm:6,sel:1,oe:20,clean:2,ord:[],bad:-1}),
    enter:S=>{ S.ord=[]; S.bad=-1; },
    acts:{
      pickOrd:(S,t)=>{
        const k=+t; if(S.ord.includes(k)) return;
        if(k===S.ord.length){ S.ord.push(k); S.bad=-1; } else { S.bad=k; }
      },
      resetOrd:S=>{ S.ord=[]; S.bad=-1; }
    },
    goals:[["감광액 방패와 식각",0],["습식과 건식의 차이",1],["옆으로 번짐과 선 폭",2],["속도와 시간으로 깊이 맞추기",3],["선택비와 과식각",4],["감광액 벗기기와 식각 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방패","감광액",0],["깎는 대상","드러난 산화막",1]];
      if(s===1) return [["방식",S.way?"건식 (기체)":"습식 (약품)",1],["옆면 모양",S.way?"수직에 가까움":"둥글게 파임",0]];
      if(s===2) return [["원래 선 폭",S.lw+"nm",0],["남은 선 폭",Math.round(remW(S))+"nm",1]];
      if(s===3) return [["목표 두께",TARGET+"nm",0],["깎은 깊이",depth(S)+"nm",1]];
      if(s===4) return [["선택비",SEL[S.sel]+" : 1",0],["아래층 손상",siCut(S)+"nm",1]];
      if(s===5) return [["감광액",S.clean?"벗김":"그대로",0],["표면 상태",["막혀 있음","찌꺼기 남음","깨끗함"][S.clean],1]];
      return [["맞춘 순서",`${S.ord.length} / 4`,1]];
    },
    steps:[
      {n:"방패 무늬",k:"개념",h:"감광액이 방패가 되어 줘요",
       b:`<p>판화를 새길 때 남길 곳을 가리고 빈 곳만 파내죠. 칩도 2장에서 그린 감광액 무늬를 방패 삼아 드러난 막만 깎아요. 이 과정을 <b>식각</b>이라고 해요.</p><p>방패가 덮은 곳은 그대로 남고, 창문처럼 열린 부분만 아래로 파여요.</p>`,
       r:`식각은 칩 한 개를 만드는 동안 수십 번 이상 되풀이되는 핵심 공정이에요.`,
       scene:()=>{
         const ch=part("chipfab3Chamber","ch",-175,0,{mode:"dry",pwr:.8}), sl=part("chipfab3Slab","sl",105,0,{kind:"etch",depth:.65,side:0,resist:1});
         return {B:[ch,sl],L:[under(ch,"식각 장비"),above(sl,"감광액 방패",{tone:"sun"}),under(sl,"드러난 막만 파여요")],W:[{...link(ch,sl),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"습식·건식",k:"직접 해보기",h:"약품으로 녹일까요, 기체로 깎을까요?",
       b:`<p>액체 약품에 담가 녹이는 <b>습식 식각</b>과, 전기를 띤 기체(<b>플라스마</b>)를 수직으로 쏘는 <b>건식 식각</b>이 있어요.</p>`,
       c:S=>ctl(picks("식각 방식","way",["습식 (약품)","건식 (플라스마)"],S.way))+`<p>${S.way?"이온이 수직으로 쏟아져 <b>벽이 곧게</b> 서요. 가는 회로를 새길 때 꼭 필요해요.":"약품이 사방으로 스며들어 방패 아래까지 둥글게 녹아요. 대신 빠르고 손상이 적어요."}</p>`,
       r:`미세 회로는 건식으로, 넓은 막을 벗기거나 씻을 때는 습식으로 해요.`,
       scene:S=>{
         const ch=part("chipfab3Chamber","ch",-175,0,{mode:S.way?"dry":"wet",pwr:.85}), sl=part("chipfab3Slab","sl",105,0,{kind:"etch",depth:.92,side:S.way?0:.95,resist:1});
         return {B:[ch,sl],L:[above(ch,S.way?"플라스마 챔버":"약품 욕조",{tone:"sun"}),above(sl,S.way?"수직으로 깔끔해요":"방패 아래까지 파였어요",{tone:S.way?"ok":"bad"}),under(sl,"웨이퍼 단면")],W:[{...link(ch,sl),flow:go2(1.4,S.way?"acc":"sun",2)}]};
       }},
      {n:"옆으로 번짐",k:"직접 해보기",h:"옆으로 번지면 선이 가늘어져요",
       b:`<p>깊이 30nm를 깎을 때 옆으로도 파이면(<b>등방성</b>) 방패 아래가 양쪽에서 잘려 나가요.</p>`,
       c:S=>{
         const rw=Math.round(remW(S));
         return ctl(range("목표 선 폭","lw",S.lw,20,80,10,S.lw+"nm","20nm","80nm")+range("옆 번짐 비율","iso",S.iso,0,100,10,S.iso+"%","아래로만","사방 똑같이"))+`<p>남은 폭은 <b>${rw}nm</b>예요. ${rw===0?"양쪽이 만나 <b>기둥이 무너졌어요.</b>":rw<S.lw*.5?"절반도 안 남아 끊어지기 쉬워요.":"목표 모양을 잘 지켰어요."}</p>`;
       },
       r:`아래로만 깎는 성질을 이방성이라고 해요. 선이 좁을수록 꼭 필요해요.`,
       scene:S=>{
         const rw=remW(S), sl=part("chipfab3Slab","sl",-95,0,{kind:"etch",depth:.92,side:S.iso/100,resist:1}), b=part("bar","bw",185,0,{w:72,d:64,h:Math.max(6,rw*2.2),m:rw<S.lw*.5?"bad":"acc",grow:1});
         return {B:[sl,b],L:[under(sl,`옆 번짐 ${S.iso}%`),above(b,`남은 폭 ${Math.round(rw)}nm`,{tone:rw<S.lw*.5?"bad":"sun"})],V:[[185,0,190]]};
       }},
      {n:"깊이 계산",k:"직접 해보기",h:"속도와 시간으로 깊이를 맞춰요",legend:SIM,
       b:`<p>깎을 산화막은 <b>${TARGET}nm</b>예요. 속도와 시간을 맞춰 딱 맞게 멈춰 보세요.</p>`,
       c:S=>{
         const d=depth(S), diff=d-TARGET;
         return ctl(range("깎는 속도","rate",S.rate,20,80,10,S.rate+"nm/분","천천히","빠르게")+range("깎는 시간","tm",S.tm,1,10,1,S.tm+"분","1분","10분"))+`<p>${S.rate} × ${S.tm} = <b>${d}nm</b>. ${Math.abs(diff)<=10?"목표 240nm에 <b>딱 맞았어요!</b>":diff<0?`${-diff}nm가 아직 남았어요.`:`${diff}nm만큼 너무 깊이 팠어요.`}</p>`;
       },
       r:`실제 장비는 챔버 빛의 색 변화를 보고 끝나는 순간을 잡아요.`,
       scene:S=>{
         const d=depth(S), dep=Math.min(1,d/TARGET), oc=Math.max(0,(d-TARGET)/160);
         const ck=part("clock","ck",-225,0,{t:S.tm/10,st:oc>.1?"bad":"ok"}), sl=part("chipfab3Slab","sl",0,0,{kind:"etch",depth:dep,overcut:oc,resist:1}), b=part("bar","bd",215,0,{w:64,d:60,h:Math.min(180,Math.max(8,d*.45)),m:Math.abs(d-TARGET)<=10?"green":d>TARGET?"bad":"acc",grow:1});
         return {B:[ck,sl,b],L:[under(ck,`${S.tm}분`),above(sl,oc>.05?"실리콘까지 파임":dep>=.96?"목표 도달":"깎는 중",{tone:oc>.05?"bad":dep>=.96?"ok":"sun"}),above(b,`${d}nm`,{tone:d>TARGET?"bad":"mute"})],V:[[215,0,185]]};
       }},
      {n:"과식각",k:"직접 해보기",h:"조금 더 깎아도 아래층을 지켜요",legend:SIM,
       b:`<p>두께 차이를 없애려 조금 더 깎아요(<b>과식각</b>). 아래층을 지키는 <b>선택비</b>가 중요해요.</p>`,
       c:S=>{
         const cut=siCut(S);
         return ctl(picks("선택비 (위 막 : 아래층)","sel",["2 : 1","10 : 1","30 : 1"],S.sel)+GAP+range("추가 식각","oe",S.oe,0,40,10,S.oe+"%","0%","40%"))+`<p>${S.oe===0?"추가 식각이 없으면 막이 남을 수 있어요.":cut<=3?`실리콘 손상이 <b>${cut}nm</b>뿐이라 안전해요.`:`실리콘이 <b>${cut}nm</b> 깎였어요. 선택비를 높여 보세요.`}</p>`;
       },
       r:`선택비가 높으면 아래층이 ‘멈춤 막’이 돼요.`,
       scene:S=>{
         const cut=siCut(S), sl=part("chipfab3Slab","sl",-90,0,{kind:"etch",depth:1,overcut:Math.min(1,cut/30),resist:1}), b=part("bar","bo",190,0,{w:74,d:64,h:Math.max(6,cut*4.5),m:cut>10?"bad":cut>3?"sun":"green",grow:1});
         return {B:[sl,b],L:[above(sl,`선택비 ${SEL[S.sel]}:1`),under(sl,"과식각 단면"),above(b,`손상 ${cut}nm`,{tone:cut>10?"bad":cut>3?"sun":"ok"})],V:[[190,0,185]]};
       }},
      {n:"방패 벗기기",k:"직접 해보기",h:"깎은 뒤 남은 감광액을 벗겨요",
       b:`<p>식각이 끝나면 역할을 다한 감광액 방패를 치워야 해요. 그대로 두면 다음 층이 들뜨고 회로가 망가져요.</p>`,
       c:S=>ctl(picks("마무리 방법","clean",["그냥 두기","산소로 태우기만","태우고 약액 세정"],S.clean))+`<p>${["감광액이 그대로 남아 다음 층을 올릴 수 없어요.","감광액 대부분을 태워 없앴지만(<b>스트립</b>) 미세한 찌꺼기가 조금 남아요.","남은 찌꺼기까지 깨끗이 씻어 내 <b>원하던 산화막 무늬</b>만 남았어요."][S.clean]}</p>`,
       r:`감광액을 산소 플라스마로 태워 날리는 과정을 애싱(ashing)이라고도 불러요.`,
       scene:S=>{
         const ch=part("chipfab3Chamber","ch",-175,0,{mode:S.clean===0?"dry":S.clean===1?"oven":"wet",st:S.clean===0?"off":"ok",pwr:S.clean?0.8:0}), sl=part("chipfab3Slab","sl",105,0,{kind:"etch",depth:1,resist:S.clean===0?1:0,residue:S.clean===1?1:0});
         return {B:[ch,sl],L:[under(ch,["장비 멈춤","산소 태우기","약액 세정"][S.clean]),above(sl,["감광액 남음","찌꺼기 남음","깨끗한 무늬"][S.clean],{tone:["bad","sun","ok"][S.clean]})],W:S.clean?[{...link(ch,sl),flow:go2(1.3,S.clean===2?"green":"sun",2)}]:[]};
       }},
      {n:"식각 순서",k:"직접 해보기",h:"식각 한 바퀴 순서를 맞춰 보세요",
       b:`<p>지금까지 배운 식각의 네 단계를 <b>올바른 차례대로</b> 눌러 웨이퍼에 직접 적용해 보세요.</p>`,
       c:S=>{
         const btns=SHOW.map(k=>`<button type="button" data-run="pickOrd" data-text="${k}" aria-pressed="${S.ord.includes(k)}">${ORD[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 누르세요 (${S.ord.length}/4)</div><div class="picks">${btns}</div>`+GAP+act("resetOrd","처음부터 다시",1))+`<p>${S.ord.length===4?"<b>완벽해요!</b> 방패 확인 → 식각 → 벗기기 → 세정 순서로 깨끗한 무늬를 얻었어요.":S.bad>=0?`잠깐! ${WHY_BAD[S.ord.length]}`:S.ord.length?`${S.ord.length}단계 ‘${ORD[S.ord.at(-1)]}’ 완료! 다음 단계를 골라 보세요.`:"가장 먼저 할 일을 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const n=S.ord.length, sl=part("chipfab3Slab","sl",0,0,{kind:"etch",depth:n>=2?1:0,resist:n>=3?0:1,residue:n===3?1:0});
         const tags=seq(4,i=>part("pack","st"+i,-210+i*140,120,{w:104,d:34,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD[i].split(" ")[0]}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===4?"무늬 완성!":n===0?"시작 전":ORD[n-1],{tone:n===4?"ok":S.bad>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }}
    ]
  };
})();

/* ───────── 레슨 2: 이온을 쏘아 성질 바꾸기 (IMPLANT) ───────── */
const IMPLANT=(()=>{
  const AREA=707; // 지름 300mm 웨이퍼 넓이(약 707 cm²)
  const QE=1.6e-19;
  const ORD=["마스크 덮기","이온 가속해 쏘기","마스크 벗기기","열처리로 상처 고치기"];
  const SHOW=[1,3,0,2];
  const WHY_BAD=["원하는 곳만 열리도록 마스크부터 덮어야 해요.","마스크가 준비됐으니 이제 이온을 쏘아 박아요.","열처리 전에 감광액 마스크를 먼저 벗겨야 해요.","마지막으로 열처리를 해 결정 상처를 고쳐요."];
  const depthNm=E=>Math.round(12+E*1.15);
  const ions=S=>S.curr*1e-3*S.sec/QE; // 총 이온 수
  const dose=S=>ions(S)/AREA; // 이온/cm²
  const sci=v=>{ const e=Math.floor(Math.log10(v)), m=(v/Math.pow(10,e)).toFixed(1); return `${m}×10<sup>${e}</sup>`; };
  const sciTxt=v=>{ const e=Math.floor(Math.log10(v)), m=(v/Math.pow(10,e)).toFixed(1); return `${m}×10^${e}`; };
  return {
    id:"implant",title:"이온을 쏘아 성질 바꾸기",sub:"원하는 자리에 불순물 원자를 쏘아 박아 전기가 통하게 만들어요.",legend:EX,
    key:"이온 주입 도핑 n형 p형 가속 에너지 도즈 전류 열처리 어닐링",
    init:()=>({step:0,tp:1,en:40,mk:2,curr:4,sec:20,an:1,ord:[],bad:-1}),
    enter:S=>{ S.ord=[]; S.bad=-1; },
    acts:{
      pickOrd:(S,t)=>{
        const k=+t; if(S.ord.includes(k)) return;
        if(k===S.ord.length){ S.ord.push(k); S.bad=-1; } else { S.bad=k; }
      },
      resetOrd:S=>{ S.ord=[]; S.bad=-1; }
    },
    goals:[["순수 실리콘과 도핑",0],["n형과 p형 나누기",1],["에너지로 깊이 맞추기",2],["마스크로 자리 가리기",3],["전류로 이온 수 세기",4],["열처리와 주입 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["실리콘 상태","순수 결정",0],["전기 흐름","거의 없음",1]];
      if(s===1) return [["섞은 원자",["없음","인 (n형)","붕소 (p형)"][S.tp],1]];
      if(s===2) return [["가속 에너지",S.en+"keV",0],["박힌 깊이",`약 ${depthNm(S.en)}nm`,1]];
      if(s===3) return [["마스크",["없음","얇음","두꺼움"][S.mk],0],["결과",["전체 주입","일부 누출","창문만 정확히"][S.mk],1]];
      if(s===4) return [["총 이온 수",sciTxt(ions(S))+"개",1],["단위 넓이당",sciTxt(dose(S))+"/cm²",0]];
      if(s===5) return [["열처리",["안 함","짧게 굽기","오래 굽기"][S.an],0],["결정 상태",["상처 남음","깨끗이 회복","너무 퍼짐"][S.an],1]];
      return [["맞춘 순서",`${S.ord.length} / 4`,1]];
    },
    steps:[
      {n:"순수 실리콘",k:"개념",h:"깨끗한 실리콘은 전기가 잘 안 통해요",
       b:`<p>순수 실리콘은 원자들이 단단히 묶여 전기가 거의 안 통해요. 다른 원자를 아주 조금 섞어 성질을 바꾸는 일이 <b>도핑</b>이에요.</p><p>소금 한 꼬집이 국물 맛을 바꾸듯, 적은 양으로도 전기 흐름이 달라져요.</p>`,
       r:`불순물의 양과 자리를 정밀하게 조절해야 트랜지스터가 스위치처럼 동작해요.`,
       scene:()=>{
         const sl=part("chipfab3Slab","sl",-105,0,{kind:"implant",conc:0}), m=part("monitor","mn",175,0,{data:[.08,.09,.08,.09,.08,.09],st:"off"});
         return {B:[sl,m],L:[under(sl,"순수 실리콘"),above(m,"전류 거의 0",{tone:"mute"}),under(m,"전류 측정")],W:[link(sl,m)]};
       }},
      {n:"n형과 p형",k:"직접 해보기",h:"어떤 원자를 섞느냐에 따라 달라져요",
       b:`<p><b>n형</b>과 <b>p형</b>이 전기를 나르는 원리는 ‘반도체와 전자회로’ 앱에서 자세히 다뤄요. 여기서는 넣을 원자를 골라 봐요.</p>`,
       c:S=>ctl(picks("섞을 원자","tp",["없음","인 (n형)","붕소 (p형)"],S.tp))+`<p>${["순수 실리콘이라 자유롭게 움직일 전하가 거의 없어요.","인(P)을 섞어 <b>n형 영역</b>을 만들었어요. 전류가 시원하게 흘러요.","붕소(B)를 섞어 <b>p형 영역</b>을 만들었어요. n형과 만나면 스위치 바탕이 돼요."][S.tp]}</p>`,
       r:`칩 하나 안에도 n형과 p형 영역이 모자이크처럼 번갈아 배치돼요.`,
       scene:S=>{
         const sl=part("chipfab3Slab","sl",-105,0,{kind:"implant",conc:S.tp?0.85:0,itype:S.tp===2?"p":"n",anneal:1}), m=part("monitor","mn",175,0,{data:S.tp?[.15,.55,.78,.82,.80,.84]:[.08,.09,.08,.09,.08,.09],st:S.tp?"ok":"off"});
         return {B:[sl,m],L:[above(sl,["순수 실리콘","n형 도핑","p형 도핑"][S.tp],{tone:S.tp?"ok":"mute"}),under(m,S.tp?"전류가 잘 흘러요":"전류 거의 0")],W:[{...link(sl,m),flow:S.tp?go2(1.3,"green",2):null}]};
       }},
      {n:"에너지·깊이",k:"직접 해보기",h:"세게 쏠수록 더 깊이 박혀요",
       b:`<p>불순물 원자에 전기를 띠게 한 뒤 빠르게 쏘아 박는 방식이 <b>이온 주입</b>이에요. 화살을 세게 당길수록 과녁 깊이 꽂히는 것과 같아요.</p>`,
       c:S=>{
         const dn=depthNm(S.en);
         return ctl(range("가속 에너지","en",S.en,10,100,10,S.en+"keV","약하게","세게"))+`<p>이온이 표면 아래 약 <b>${dn}nm</b> 부근에 모여요. ${S.en<=30?"트랜지스터 표면 가까운 소스·드레인에 어울리는 얕은 깊이예요.":S.en>=80?"깊은 우물(웰)을 만들 때 쓰는 높은 에너지예요.":"중간 깊이에 이온 층이 자리 잡았어요."}</p>`;
       },
       r:`이온 주입은 온도로 스며들게 하는 옛 방식보다 깊이와 양을 훨씬 정확하게 맞출 수 있어요.`,
       scene:S=>{
         const dn=depthNm(S.en), ch=part("chipfab3Chamber","ch",-195,0,{mode:"beam",pwr:S.en/100}), sl=part("chipfab3Slab","sl",40,0,{kind:"implant",conc:.85,depth:S.en/100,beam:1,hurt:1}), b=part("bar","bd",230,0,{w:62,d:58,h:12+dn*1.2,m:"acc",grow:1});
         return {B:[ch,sl,b],L:[under(ch,`에너지 ${S.en}keV`),above(sl,"이온 빔 주입",{tone:"sun"}),above(b,`깊이 ${dn}nm`)],W:[{...link(ch,sl),flow:go2(1.8-S.en/100,"sun",2)}],V:[[230,0,185]]};
       }},
      {n:"마스크 가리기",k:"직접 해보기",h:"원하는 자리만 열어 두고 쏴요",
       b:`<p>원하는 곳에만 박으려면 감광액 <b>마스크</b>로 가려요. 에너지가 셀수록 마스크도 두꺼워야 해요.</p>`,
       c:S=>ctl(picks("마스크 두께","mk",["없음","얇은 막","두꺼운 막"],S.mk))+`<p>${["가린 곳이 없어 웨이퍼 <b>전체</b>에 이온이 박혔어요.","마스크가 얇아 빠른 이온이 뚫고 지나갔어요.","두꺼운 마스크가 막아 <b>열린 창문 아래만</b> 깔끔히 바뀌었어요."][S.mk]}</p>`,
       r:`마스크가 막아 주는 덕분에 n형과 p형 자리를 따로따로 만들어요.`,
       scene:S=>{
         const ch=part("chipfab3Chamber","ch",-175,0,{mode:"beam",pwr:.85}), sl=part("chipfab3Slab","sl",105,0,{kind:"implant",conc:.85,depth:.45,mask:S.mk,beam:1,hurt:1});
         return {B:[ch,sl],L:[under(ch,"이온 주입기"),above(sl,["전체에 박힘","마스크를 뚫음","원하는 곳만!"][S.mk],{tone:["bad","bad","ok"][S.mk]}),under(sl,"웨이퍼 단면")],W:[{...link(ch,sl),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"이온 수 세기",k:"직접 해보기",h:"전류를 재면 박힌 이온 수가 나와요",legend:"1가 이온 전하량(1.6×10⁻¹⁹C)과 300mm 웨이퍼 넓이로 계산했어요.",
       b:`<p>이온마다 일정한 전하가 있어요. <b>빔 전류 × 시간</b>을 재면 박힌 이온 수를 정확히 세요.</p>`,
       c:S=>ctl(range("빔 전류","curr",S.curr,1,10,1,S.curr+"mA","약하게","세게")+range("쏘는 시간","sec",S.sec,10,60,10,S.sec+"초","짧게","길게"))+`<p>총 <b>${sci(ions(S))}개</b>(1cm²당 ${sci(dose(S))}개). ${S.curr*S.sec>=300?"농도가 진해 저항이 낮아져요.":"전류나 시간에 비례해 늘어요."}</p>`,
       r:`1mA는 1초에 약 6.2×10¹⁵개의 이온이 쏟아지는 양이에요.`,
       scene:S=>{
         const ratio=Math.max(0,Math.min(1,(S.curr*S.sec)/600)), ch=part("chipfab3Chamber","ch",-205,0,{mode:"beam",pwr:.3+ratio*.7}), sl=part("chipfab3Slab","sl",15,0,{kind:"implant",conc:.25+ratio*.75,depth:.45,mask:2,beam:1}), b=part("bar","bn",245,0,{w:64,d:58,h:14+ratio*155,m:"green",grow:1});
         return {B:[ch,sl,b],L:[under(ch,`${S.curr}mA · ${S.sec}초`),above(sl,"전류 측정"),above(b,sciTxt(ions(S))+"개",{tone:"sun"})],W:[{...link(ch,sl),flow:go2(1.6-ratio*.8,"green",2)}],V:[[245,0,190]]};
       }},
      {n:"상처 고치기",k:"직접 해보기",h:"흩어진 결정을 열로 되돌려요",
       b:`<p>빠른 이온이 부딪히면 원자 배열이 볼링핀처럼 흐트러져요. 열로 구워 제자리로 돌려놓아요(<b>어닐링</b>).</p>`,
       c:S=>ctl(picks("열처리 방법","an",["안 함","짧게 굽기","오래 굽기"],S.an))+`<p>${["결정에 상처가 남아 전기가 매끄럽게 흐르지 못해요.","짧고 뜨겁게 구워 <b>상처는 고치고</b> 불순물은 제자리에 묶어 뒀어요.","너무 오래 구우면 불순물이 옆으로 번져 미세 회로가 겹쳐요."][S.an]}</p>`,
       r:`요즘은 몇 초 안팎의 번쩍이는 빛으로 굽는 급속 열처리를 써요.`,
       scene:S=>{
         const ch=part("chipfab3Chamber","ch",-175,0,{mode:"oven",st:S.an===0?"off":S.an===2?"busy":"ok",pwr:S.an===0?0:S.an===1?.75:1}), sl=part("chipfab3Slab","sl",105,0,{kind:"implant",conc:.85,depth:.45,mask:2,hurt:S.an===0?1:0,anneal:S.an===1?1:0,spread:S.an===2?1:0});
         return {B:[ch,sl],L:[under(ch,["열처리 전","급속 열처리","과도한 열처리"][S.an]),above(sl,["결정 상처 남음","깨끗이 회복!","옆으로 번졌어요"][S.an],{tone:["bad","ok","bad"][S.an]})],W:S.an?[{...link(ch,sl),flow:go2(1.3,S.an===1?"sun":"bad",2)}]:[]};
       }},
      {n:"주입 순서",k:"직접 해보기",h:"이온 주입 네 단계를 맞춰 보세요",
       b:`<p>원하는 자리에 불순물을 박아 넣는 네 단계를 <b>올바른 차례대로</b> 눌러 완성해 보세요.</p>`,
       c:S=>{
         const btns=SHOW.map(k=>`<button type="button" data-run="pickOrd" data-text="${k}" aria-pressed="${S.ord.includes(k)}">${ORD[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 누르세요 (${S.ord.length}/4)</div><div class="picks">${btns}</div>`+GAP+act("resetOrd","처음부터 다시",1))+`<p>${S.ord.length===4?"<b>완성!</b> 마스크 덮기 → 이온 주입 → 마스크 벗기기 → 열처리로 깨끗한 도핑 영역이 됐어요.":S.bad>=0?`잠깐! ${WHY_BAD[S.ord.length]}`:S.ord.length?`${S.ord.length}단계 ‘${ORD[S.ord.at(-1)]}’ 완료! 다음 단계를 골라 보세요.`:"첫 단계를 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const n=S.ord.length, sl=part("chipfab3Slab","sl",0,0,{kind:"implant",mask:n===1||n===2?2:0,conc:n>=2?.85:0,beam:n===2?1:0,hurt:n===2||n===3?1:0,anneal:n===4?1:0,depth:.45});
         const tags=seq(4,i=>part("pack","st"+i,-210+i*140,120,{w:104,d:34,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD[i].split(" ")[0]}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===4?"도핑 완성!":n===0?"순수 실리콘":ORD[n-1],{tone:n===4?"ok":S.bad>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }}
    ]
  };
})();

/* ───────── 레슨 3: 트랜지스터 한 개 만들기 (TRANSIST) ───────── */
const TRANSIST=(()=>{
  const PARTS=[
    ["gate","게이트","수도꼭지 손잡이예요. 전압을 걸어 아래 길이 열리게 해요."],
    ["source","소스","전하가 출발하는 입구예요. 이온 주입으로 도핑해 만들어요."],
    ["drain","드레인","전하가 빠져나가는 출구예요. 소스와 마주 보고 있어요."],
    ["channel","채널","게이트 바로 아래에 생기는 좁은 통로예요."]
  ];
  const ORD4=["산화막 입히기","게이트 세우기","이온 주입","절연막 덮기"];
  const SHOW4=[2,0,3,1];
  const WHY4=["게이트와 실리콘을 떼어 줄 얇은 산화막부터 입혀요.","이온을 쏘기 전에 게이트부터 세워야 자기 자리가 가려져요.","게이트가 방패가 되어 주니 이제 양옆에 이온을 쏴요.","마지막으로 전체를 절연막으로 덮어 보호해요."];
  const ORD5=["산화막","게이트","이온 주입","절연막","접속구"];
  const SHOW5=[3,1,4,0,2];
  const WHY5=["먼저 채널 위에 얇은 산화막을 입혀요.","산화막 위에 게이트를 세워야 양옆 자리를 가릴 수 있어요.","게이트 양옆에 이온을 쏘고 열처리로 상처를 고쳐요.","트랜지스터를 절연막 이불로 덮어 줘요.","구멍을 뚫어 금속 접속구(콘택트)를 채우면 완성돼요."];
  const leakVal=g=>Math.round(Math.pow(50/g,2.2)*2)/10; // 예시 상대 누설(nA)
  return {
    id:"tr-build",title:"트랜지스터 한 개 만들기",sub:"식각과 이온 주입을 차례대로 엮어 아주 작은 스위치를 세워요.",legend:EX,
    key:"트랜지스터 MOSFET 게이트 소스 드레인 채널 자기정렬 누설전류 핀펫 FinFET 콘택트",
    init:()=>({step:0,part:0,ord4:[],bad4:-1,glen:25,lk:20,fin:0,ct:0,ord5:[],bad5:-1}),
    enter:S=>{ S.ord4=[]; S.bad4=-1; S.ord5=[]; S.bad5=-1; },
    acts:{
      pick4:(S,t)=>{ const k=+t; if(S.ord4.includes(k)) return; if(k===S.ord4.length){ S.ord4.push(k); S.bad4=-1; } else S.bad4=k; },
      reset4:S=>{ S.ord4=[]; S.bad4=-1; },
      pick5:(S,t)=>{ const k=+t; if(S.ord5.includes(k)) return; if(k===S.ord5.length){ S.ord5.push(k); S.bad5=-1; } else S.bad5=k; },
      reset5:S=>{ S.ord5=[]; S.bad5=-1; }
    },
    goals:[["게이트·소스·드레인 위치",0],["트랜지스터 만드는 순서",1],["게이트 길이와 채널",2],["스위치가 켜지는 원리",3],["작아지면 생기는 누설",4],["입체 구조(핀펫)와 완성 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 부분",PARTS[S.part][1],1]];
      if(s===1) return [["쌓은 단계",`${S.ord4.length} / 4`,1]];
      if(s===2) return [["게이트 길이",S.glen+"nm",0],["상대 전환 속도",`${(50/S.glen).toFixed(1)}배`,1]];
      if(s===3) return [["게이트 전압","0V vs 켜짐",0],["역할","전기 스위치",1]];
      if(s===4) return [["게이트 길이",S.lk+"nm",0],["꺼져도 새는 전류",`${leakVal(S.lk)}배`,1]];
      if(s===5) return [["구조",S.fin?"핀펫 (3면 감싸기)":"평면 (1면 누르기)",1],["누설 억제",S.fin?"매우 강함":"약함",0]];
      if(s===6) return [["단계",["절연막 덮기","구멍 식각","금속 채우기"][S.ct],1]];
      return [["맞춘 순서",`${S.ord5.length} / 5`,1]];
    },
    steps:[
      {n:"모양 훑기",k:"직접 해보기",h:"게이트·소스·드레인 자리를 짚어 봐요",
       b:`<p>트랜지스터는 전기를 켰다 끄는 아주 작은 수도꼭지예요. 각 부분 이름을 눌러 어디에 자리 잡는지 살펴보세요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","part",PARTS.map(p=>p[1]),S.part))+`<p><b>${PARTS[S.part][1]}</b>: ${PARTS[S.part][2]}</p>`,
       r:`게이트 아래에는 전기가 새지 않게 아주 얇은 절연 산화막이 깔려 있어요.`,
       scene:S=>{
         const p=PARTS[S.part][0], sl=part("chipfab3Slab","sl",0,0,{kind:"mos",ox:1,gt:1,sd:1,hi:p});
         return {B:[sl],L:[above(sl,PARTS[S.part][1],{tone:"sun"}),under(sl,"트랜지스터 단면")]};
       }},
      {n:"층 쌓기",k:"직접 해보기",h:"네 단계를 차례대로 쌓아 보세요",
       b:`<p>네 공정을 <b>올바른 순서</b>로 눌러 트랜지스터를 쌓아 보세요.</p>`,
       c:S=>{
         const btns=SHOW4.map(k=>`<button type="button" data-run="pick4" data-text="${k}" aria-pressed="${S.ord4.includes(k)}">${ORD4[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 쌓으세요 (${S.ord4.length}/4)</div><div class="picks">${btns}</div>`+GAP+act("reset4","다시 쌓기",1))+`<p>${S.ord4.length===4?"<b>완성!</b> 게이트를 먼저 세워 소스·드레인이 양옆에 저절로 맞춰졌어요.":S.bad4>=0?`잠깐! ${WHY4[S.ord4.length]}`:S.ord4.length?`‘${ORD4[S.ord4.length-1]}’ 완료! 다음 층을 고르세요.`:"맨 먼저 올릴 층을 눌러 보세요."}</p>`;
       },
       r:`게이트가 스스로 마스크가 되는 요령을 자기 정렬이라고 해요.`,
       scene:S=>{
         const n=S.ord4.length, sl=part("chipfab3Slab","sl",0,0,{kind:"mos",ox:n>=1?1:0,oxFull:n===1?1:0,gt:n>=2?1:0,sd:n>=3?1:0,cap:n>=4?1:0});
         const tags=seq(4,i=>part("pack","t4_"+i,-210+i*140,120,{w:104,d:34,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD4[i].split(" ")[0]}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===4?"기본 구조 완성!":n===0?"실리콘 기판":ORD4[n-1],{tone:n===4?"ok":S.bad4>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }},
      {n:"게이트 길이",k:"직접 해보기",h:"게이트가 짧을수록 더 빨리 건너가요",
       b:`<p>게이트의 폭을 <b>게이트 길이</b>, 그 아래 전류가 건너는 거리를 <b>채널 길이</b>라고 해요. 길이를 줄여 보세요.</p>`,
       c:S=>{
         const spd=(50/S.glen).toFixed(1);
         return ctl(range("게이트 길이 (예시)","glen",S.glen,10,50,5,S.glen+"nm","짧게","길게"))+`<p>전류가 건너는 다리가 짧아져 전환 속도가 50nm 때보다 약 <b>${spd}배</b> 빨라지고, 같은 면적에 더 많이 들어요.</p>`;
       },
       r:`그래서 반도체 업계는 수십 년 동안 게이트 길이를 줄이는 데 모든 기술을 쏟아부었어요.`,
       scene:S=>{
         const gw=.14+(S.glen-10)/40*.32, sl=part("chipfab3Slab","sl",-95,0,{kind:"mos",ox:1,gt:1,sd:1,on:1,gW:gw}), b=part("bar","sp",185,0,{w:72,d:62,h:24+(50/S.glen)*28,m:"acc",grow:1});
         return {B:[sl,b],L:[above(sl,`게이트 ${S.glen}nm`,{tone:"sun"}),under(sl,"채널 길이도 함께 짧아져요"),above(b,`속도 ${(50/S.glen).toFixed(1)}배`)],V:[[185,0,185]]};
       }},
      {n:"스위치 원리",k:"개념",h:"게이트 전압으로 길을 열었다 닫아요",
       b:`<p>게이트에 전압을 걸지 않으면 소스와 드레인 사이가 막혀 있어요. 전압을 걸면 채널이 열려 전류가 흘러요.</p><p>전압에 따라 채널이 열리고 닫히는 자세한 전기 원리는 ‘반도체와 전자회로’ 앱에서 배워요.</p>`,
       r:`이 켜짐(1)과 꺼짐(0) 스위치 수십억 개가 모여 계산과 기억을 해내요.`,
       scene:()=>{
         const off=part("chipfab3Slab","m0",-165,0,{kind:"mos",ox:1,gt:1,sd:1,on:0}), on=part("chipfab3Slab","m1",165,0,{kind:"mos",ox:1,gt:1,sd:1,on:1});
         return {B:[off,on],L:[above(off,"게이트 0V · 꺼짐",{tone:"mute"}),under(off,"전류 막힘"),above(on,"게이트 켜짐 · 열림",{tone:"ok"}),under(on,"소스 → 드레인 흐름")]};
       }},
      {n:"누설 전류",k:"직접 해보기",h:"너무 짧으면 꺼도 전기가 새요",
       b:`<p>소스와 드레인이 너무 가까워지면 수도꼭지를 잠가도 물방울이 새듯 전기가 조금씩 흘러요. 이걸 <b>누설 전류</b>라고 해요.</p>`,
       c:S=>{
         const lv=leakVal(S.lk);
         return ctl(range("평면 게이트 길이 (예시)","lk",S.lk,8,48,4,S.lk+"nm","아주 짧음","넉넉함"))+`<p>50nm 기준보다 누설이 약 <b>${lv}배</b>예요. ${S.lk<=16?"꺼 두었는데도 전기가 줄줄 새어 <b>배터리가 빨리 닳고 열이 나요.</b>":S.lk<=28?"슬슬 누설이 늘기 시작해요.":"아직은 게이트가 채널을 잘 붙잡고 있어요."}</p>`;
       },
       r:`평면 구조의 누설 한계 때문에 칩을 더 작게 만드는 일이 큰 벽에 부딪혔어요.`,
       scene:S=>{
         const ratio=Math.max(0,Math.min(1,(48-S.lk)/40)), sl=part("chipfab3Slab","sl",-95,0,{kind:"mos",ox:1,gt:1,sd:1,gW:.14+(S.lk-8)/40*.30,leak:ratio}), m=part("monitor","mn",185,0,{data:seq(6,i=>.08+ratio*.78*(.85+(i%2)*.15)),st:ratio>.65?"bad":ratio>.35?"busy":"ok"});
         return {B:[sl,m],L:[above(sl,ratio>.65?"꺼도 전기가 새요!":"게이트 꺼짐",{tone:ratio>.65?"bad":"sun"}),under(sl,`길이 ${S.lk}nm`),under(m,`누설 약 ${leakVal(S.lk)}배`)],W:[{...link(sl,m),flow:ratio>.35?go2(1.8-ratio,"bad",2):null}]};
       }},
      {n:"입체 구조",k:"직접 해보기",h:"벽을 세워 세 면에서 감싸 쥐어요",
       b:`<p>호스를 위에서만 누르면 새지만 세 면을 쥐면 꽉 막혀요. 채널을 벽처럼 세운 입체 구조가 <b>핀펫(FinFET)</b>이에요.</p>`,
       c:S=>ctl(picks("트랜지스터 구조","fin",["평면 (1면)","핀펫 (3면)"],S.fin))+`<p>${S.fin?"게이트가 실리콘 벽의 <b>세 면</b>을 감싸 쥐어 누설 전류가 확 줄어요.":"평면 구조는 위 한 면만 눌러 아래쪽으로 전류가 새기 쉬워요."}</p>`,
       r:`최근에는 네 면 모두를 감싸는 GAA 구조로도 발전했어요.`,
       scene:S=>{
         const sl=part("chipfab3Slab","sl",-95,0,{kind:"mos",ox:1,gt:1,sd:1,fin:S.fin,leak:S.fin?0:.85,gW:.18}), b=part("bar","bl",185,0,{w:72,d:62,h:S.fin?28:156,m:S.fin?"green":"bad",grow:1});
         return {B:[sl,b],L:[above(sl,S.fin?"세 면을 감싸는 핀펫":"평면 MOSFET",{tone:S.fin?"ok":"bad"}),under(sl,"채널 제어 비교"),above(b,S.fin?"누설 크게 줄어듦":"누설 큼",{tone:S.fin?"ok":"bad"})],V:[[185,0,185]]};
       }},
      {n:"접속 구멍",k:"직접 해보기",h:"세 다리를 위로 뽑아 올려요",
       b:`<p>트랜지스터를 절연막으로 덮은 뒤, 위 배선과 이어 줄 수직 기둥(<b>콘택트</b>)을 세워야 회로와 연결돼요.</p>`,
       c:S=>ctl(picks("연결 단계","ct",["1. 덮기","2. 구멍","3. 금속"],S.ct))+`<p>${["절연막이 트랜지스터를 감싸 이웃 소자와 닿지 않게 막아요.","소스·게이트·드레인 위로 정확히 세 구멍을 뚫었어요.","구멍에 금속 기둥을 채워 <b>위층 배선과 이어질 다리</b>가 생겼어요."][S.ct]}</p>`,
       r:`좁은 구멍에도 빈틈없이 채워지는 텅스텐 같은 금속을 자주 써요.`,
       scene:S=>{
         const sl=part("chipfab3Slab","sl",-85,0,{kind:"mos",ox:1,gt:1,sd:1,cap:1,hole:S.ct===1?1:0,plug:S.ct===2?1:0}), cp=part("chip","cp",190,0,{m:S.ct===2?"sun":"off",text:"배선",fs:20});
         return {B:[sl,cp],L:[above(sl,["절연막 보호","접속 구멍 뚫기","금속 기둥 완성"][S.ct],{tone:S.ct===2?"ok":"sun"}),under(cp,S.ct===2?"배선 연결 준비":"아직 끊김")],W:[{...link(sl,cp),tone:S.ct===2?"road":"cut",flow:S.ct===2?go2(1.3,"green",2):null}]};
       }},
      {n:"순서 다시 풀기",k:"직접 해보기",h:"트랜지스터 다섯 단계를 맞춰 봐요",
       b:`<p>처음부터 접속구까지 <b>다섯 단계</b>를 차례대로 눌러 트랜지스터 한 개를 처음부터 끝까지 완성해 보세요.</p>`,
       c:S=>{
         const btns=SHOW5.map(k=>`<button type="button" data-run="pick5" data-text="${k}" aria-pressed="${S.ord5.includes(k)}">${ORD5[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 누르세요 (${S.ord5.length}/5)</div><div class="picks">${btns}</div>`+GAP+act("reset5","처음부터 다시",1))+`<p>${S.ord5.length===5?"<b>트랜지스터 한 개 완성!</b> 이제 다음 레슨에서 수십억 개를 금속선으로 이어 봐요.":S.bad5>=0?`잠깐! ${WHY5[S.ord5.length]}`:S.ord5.length?`${S.ord5.length}단계 ‘${ORD5[S.ord5.length-1]}’ 완료! 다음 단계를 골라 보세요.`:"맨 처음 단계를 골라 보세요."}</p>`;
       },
       scene:S=>{
         const n=S.ord5.length, sl=part("chipfab3Slab","sl",0,0,{kind:"mos",ox:n>=1?1:0,oxFull:n===1?1:0,gt:n>=2?1:0,sd:n>=3?1:0,cap:n>=4?1:0,plug:n>=5?1:0});
         const tags=seq(5,i=>part("pack","t5_"+i,-220+i*110,120,{w:92,d:32,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD5[i].slice(0,3)}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===5?"트랜지스터 완성!":n===0?"실리콘 기판":ORD5[n-1],{tone:n===5?"ok":S.bad5>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }}
    ]
  };
})();

/* ───────── 레슨 4: 수십억 개를 잇는 길 (WIRING) ───────── */
const WIRING=(()=>{
  const RHO=17; // 구리 비저항 예시(nΩ·m)
  const THK=40; // 선 높이 고정 40nm(예시)
  const resist=S=>RHO*(S.len*1000)/(S.wid*THK); // Ω 단위: (nΩ·m * nm) / (nm * nm) = Ω
  const ORD=["절연막 덮기","홈·구멍 식각","구리 채우기","윗면 평탄화"];
  const SHOW=[2,0,3,1];
  const WHY_BAD=["먼저 구리를 담을 틀이 될 절연막부터 덮어야 해요.","절연막에 홈과 비아 구멍을 파야 구리를 채울 수 있어요.","홈을 팠으니 이제 도금으로 구리를 가득 채워요.","마지막으로 넘친 구리를 평평하게 갈아 내면 배선이 완성돼요."];
  return {
    id:"wiring",title:"수십억 개를 잇는 길",sub:"트랜지스터 위로 금속선 도로를 층층이 쌓아 회로를 완성해요.",legend:EX,
    key:"배선 금속선 비아 Via 저항 구리 다마신 직각 배치",
    init:()=>({step:0,lv:2,va:1,wid:20,len:4,dm:0,gr:1,ord:[],bad:-1}),
    enter:S=>{ S.ord=[]; S.bad=-1; },
    acts:{
      pickOrd:(S,t)=>{ const k=+t; if(S.ord.includes(k)) return; if(k===S.ord.length){ S.ord.push(k); S.bad=-1; } else S.bad=k; },
      resetOrd:S=>{ S.ord=[]; S.bad=-1; }
    },
    goals:[["배선을 여러 층으로 쌓는 이유",0],["아래는 가늘고 위는 굵은 구조",1],["층을 잇는 구멍(비아)",2],["선 폭·길이와 저항 계산",3],["구리와 홈 채우기(다마신)",4],["안 엉키는 배치 규칙과 배선 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["배선 구조","다층 금속선",0],["비유","입체 고가도로",1]];
      if(s===1) return [["쌓은 층",S.lv+"층",1],["맨 위 선 폭",["매우 가늘게","보통","굵게","아주 굵게"][S.lv-1],0]];
      if(s===2) return [["비아 상태",["없음","1개 정상","속 빈틈(불량)","2개 여유"][S.va],1]];
      if(s===3) return [["선 폭 / 길이",`${S.wid}nm / ${S.len}µm`,0],["계산된 저항",`${num1(resist(S))}Ω`,1]];
      if(s===4) return [["다마신 단계",`${S.dm+1} / 5`,1],["작업",["절연막","홈 파기","장벽막","구리 도금","평탄화"][S.dm],0]];
      if(s===5) return [["배치 규칙",["한 층 교차","층별 직각","직각 + 비아"][S.gr],1]];
      return [["맞춘 순서",`${S.ord.length} / 4`,1]];
    },
    steps:[
      {n:"하늘길 배선",k:"개념",h:"트랜지스터 위로 도로를 층층이 쌓아요",
       b:`<p>트랜지스터를 수십억 개 만들어도 서로 이어지지 않으면 따로 노는 섬이에요. 한 바닥에 길을 다 놓으면 엉키니 고가도로처럼 금속선을 <b>여러 층</b>으로 쌓아요.</p><p>요즘 고성능 칩에는 금속 배선 층이 10층 이상 올라가는 경우도 흔해요.</p>`,
       r:`트랜지스터를 만드는 앞공정(FEOL)과, 위를 선으로 잇는 뒷공정(BEOL)으로 나눠 불러요.`,
       scene:()=>{
         const sl=part("chipfab3Slab","sl",-110,0,{kind:"wire",lv:4,via:1}), cp=part("chip","cp",185,0,{m:"sun",icon:"bolt"});
         return {B:[sl,cp],L:[above(sl,"층층이 쌓은 금속선",{tone:"sun"}),under(sl,"아래는 트랜지스터"),under(cp,"하나로 이어진 칩")],W:[{...link(sl,cp),flow:go2(1.3,"sun",3)}]};
       }},
      {n:"층 쌓기",k:"직접 해보기",h:"아래는 가늘고 위는 굵게 쌓아 봐요",
       b:`<p>동네 골목은 좁고 고속도로는 넓죠. 칩의 배선도 층을 올려 가며 역할에 맞게 선 폭을 키워요. 직접 층을 쌓아 보세요.</p>`,
       c:S=>ctl(range("쌓을 배선 층 수","lv",S.lv,1,4,1,S.lv+"층","1층 (골목)","4층 (고속도로)"))+`<p>${["<b>1층</b>: 바로 옆 트랜지스터끼리 잇는 아주 가는 골목길이에요.","<b>2층</b>: 작은 묶음(논리 게이트) 사이를 잇는 중간 길이에요.","<b>3층</b>: 멀리 떨어진 구역까지 신호를 보내는 넓은 도로예요.","<b>4층</b>: 칩 전체에 큰 전기를 나눠 주는 가장 굵은 고속도로예요."][S.lv-1]}</p>`,
       r:`아래층까지 굵게 만들면 촘촘한 트랜지스터를 다 이을 수 없고, 위층까지 가늘면 먼 곳으로 갈 때 저항이 너무 커져요.`,
       scene:S=>{
         const wv=[24,48,88,144][S.lv-1], sl=part("chipfab3Slab","sl",-95,0,{kind:"wire",lv:S.lv,via:1}), b=part("bar","lw",185,0,{w:72,d:62,h:wv,m:"sun",grow:1});
         return {B:[sl,b],L:[above(sl,`${S.lv}층 배선`,{tone:"sun"}),under(sl,"층별 단면"),above(b,["가장 가늘어요","중간 굵기","굵은 신호선","가장 굵은 전원선"][S.lv-1])],V:[[185,0,175]]};
       }},
      {n:"층 잇는 비아",k:"직접 해보기",h:"층과 층을 수직 기둥으로 이어 줘요",
       b:`<p>서로 다른 층의 배선은 절연막 구멍에 금속을 채운 수직 기둥(<b>비아 · Via</b>)으로 이어 줘요.</p>`,
       c:S=>ctl(picks("비아 상태","va",["없음","1개","빈틈","2개"],S.va))+`<p>${["위아래 층 사이에 절연막만 있어 신호가 건너지 못해요.","비아 기둥 하나가 위아래 금속선을 깔끔하게 이어 줘요.","비아 안에 작은 빈틈(보이드)이 생기면 <b>선이 끊어져요.</b>","중요한 길목에는 비아를 둘 이상 놓아 고장에 대비해요."][S.va]}</p>`,
       r:`칩 하나에 수십억 개의 비아가 있어 하나만 끊어져도 불량이 될 수 있어요.`,
       scene:S=>{
         const ok=S.va===1||S.va===3, sl=part("chipfab3Slab","sl",-105,0,{kind:"wire",lv:3,via:S.va===0?0:S.va===3?2:1,badVia:S.va===2?1:0}), m=part("monitor","mn",180,0,{data:ok?[.2,.8,.8,.2,.8,.8]:[.1,.1,.1,.1,.1,.1],st:S.va===2?"bad":ok?"ok":"off"});
         return {B:[sl,m],L:[above(sl,["연결 없음","비아 1개","빈틈 발생!","이중 비아"][S.va],{tone:S.va===2?"bad":ok?"ok":"mute"}),under(m,ok?"신호 통과":"신호 끊김")],W:[{...link(sl,m),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",2):null}]};
       }},
      {n:"선의 저항",k:"직접 해보기",h:"선이 가늘고 길수록 전기가 힘겨워요",legend:"구리 비저항(17nΩ·m)과 선 높이 40nm를 가정한 예시 계산이에요.",
       b:`<p>좁고 긴 빨대처럼 금속선도 가늘고 길수록 <b>저항</b>이 커져 신호가 늦어져요.</p>`,
       c:S=>{
         const r=resist(S);
         return ctl(range("선 폭","wid",S.wid,10,80,10,S.wid+"nm","가늘게","굵게")+range("선 길이","len",S.len,1,10,1,S.len+"µm","짧게","길게"))+`<p>저항은 약 <b>${num1(r)}Ω</b>이에요. ${r>=200?"저항이 커서 긴 선은 위층 굵은 선으로 올려야 해요.":r<=35?"저항이 작아 신호가 빠르게 달려가요.":"폭을 반으로 줄이면 저항이 2배로 뛰어요."}</p>`;
       },
       r:`아주 가는 선은 전자가 벽에 부딪혀 저항이 더 커지기도 해요.`,
       scene:S=>{
         const r=resist(S), a=part("chip","c1",-240,0,{w:76,d:76,text:"출발",fs:16}), b=part("chip","c2",-20,0,{w:76,d:76,m:"acc",text:"도착",fs:16}), bar=part("bar","br",200,0,{w:74,d:64,h:Math.min(180,Math.max(8,r*.42)),m:r>=200?"bad":r>=80?"sun":"green",grow:1});
         return {B:[a,b,bar],L:[under(a,`폭 ${S.wid}nm`),under(b,`길이 ${S.len}µm`),above(bar,`저항 ${num1(r)}Ω`,{tone:r>=200?"bad":"sun"})],W:[{...link(a,b),tone:S.wid>=50?"thick":r>=200?"bad":"acc",flow:go2(Math.min(3.5,.6+r/120),r>=200?"bad":"sun",2)}],V:[[200,0,185]]};
       }},
      {n:"구리와 홈",k:"직접 해보기",h:"구리는 깎기 어려워 홈에 채워 넣어요",
       b:`<p><b>구리</b>는 저항이 작지만 기체로 깎기 어려워요. 절연막에 홈을 판 뒤 채우고 윗면을 갈아요.</p>`,
       c:S=>ctl(picks("단계 고르기","dm",["1.절연","2.홈","3.장벽","4.도금","5.갈기"],S.dm))+`<p>${["먼저 평평한 절연막을 깔아요.","식각으로 구리가 들어갈 홈을 파요.","구리가 옆으로 새지 않게 얇은 장벽막을 입혀요.","전기도금으로 홈이 넘치도록 구리를 가득 채워요.","넘친 윗면을 갈아 내면 홈 속에만 구리선이 남아요."][S.dm]}</p>`,
       r:`옛 공예 기법에서 따와 다마신(Damascene) 공정이라고 불러요.`,
       scene:S=>{
         const ch=part("chipfab3Chamber","ch",-180,0,{mode:S.dm===1?"dry":S.dm===3?"depo":"wet",st:S.dm===0?"off":"ok",pwr:.8}), sl=part("chipfab3Slab","sl",100,0,{kind:"wire",dama:1,dm:S.dm});
         return {B:[ch,sl],L:[under(ch,["준비","홈 식각","장벽막 증착","구리 도금","평탄화 완료"][S.dm]),above(sl,["절연막","홈 파기","장벽막","구리 넘침","구리선 완성!"][S.dm],{tone:S.dm===4?"ok":"sun"})],W:S.dm&&S.dm<4?[{...link(ch,sl),flow:go2(1.3,"sun",2)}]:[]};
       }},
      {n:"직각 배치",k:"직접 해보기",h:"층마다 방향을 직각으로 나눠요",
       b:`<p>선이 엉키지 않게 홀수 층은 가로, 짝수 층은 세로로만 깔고 만날 곳에만 비아를 꽂아요.</p>`,
       c:S=>ctl(picks("배치 방식","gr",["한 층","층별 직각","직각+비아"],S.gr))+`<p>${["같은 층에서 두 선이 만나 <b>합선(쇼트)</b>이 났어요.","높이가 다른 층으로 나눠 지나가니 부딪히지 않아요.","필요한 교차점에만 수직 비아를 세워 <b>원하는 신호만</b> 이어 줘요."][S.gr]}</p>`,
       r:`자동 배선 프로그램이 이 규칙으로 수십억 개의 길을 계산해요.`,
       scene:S=>{
         const base=part("pad","pd",0,0,{w:280,d:220,h:10}), z2=S.gr===0?10:54;
         const h1=part("bar","h1",0,-45,{w:240,d:24,h:16,z:10,m:"acc"}), h2=part("bar","h2",0,45,{w:240,d:24,h:16,z:10,m:"acc"});
         const v1=part("bar","v1",-55,0,{w:24,d:180,h:16,z:z2,m:S.gr===0?"bad":"sun"}), v2=part("bar","v2",55,0,{w:24,d:180,h:16,z:z2,m:S.gr===0?"bad":"sun"});
         const via=S.gr===2?[part("bar","vi",-55,-45,{w:16,d:16,h:44,z:10,m:"green"})]:[];
         return {B:[base,h1,h2,...via,v1,v2],L:[above(v2,["한 층에서 합선!","안 닿고 통과","비아로만 연결!"][S.gr],{tone:["bad","sun","ok"][S.gr]}),under(base,S.gr===0?"같은 높이":"1층 가로 · 2층 세로")],V:[[0,0,120]]};
       }},
      {n:"배선 순서",k:"직접 해보기",h:"구리 배선 한 층의 순서를 맞춰 보세요",
       b:`<p>다마신 방식으로 구리 배선 한 층을 완성하는 <b>네 단계</b>를 차례대로 눌러 맞춰 보세요.</p>`,
       c:S=>{
         const btns=SHOW.map(k=>`<button type="button" data-run="pickOrd" data-text="${k}" aria-pressed="${S.ord.includes(k)}">${ORD[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 누르세요 (${S.ord.length}/4)</div><div class="picks">${btns}</div>`+GAP+act("resetOrd","처음부터 다시",1))+`<p>${S.ord.length===4?"<b>한 층 완성!</b> 마지막 ‘윗면 평탄화’를 다음 레슨에서 자세히 배워요.":S.bad>=0?`잠깐! ${WHY_BAD[S.ord.length]}`:S.ord.length?`${S.ord.length}단계 ‘${ORD[S.ord.at(-1)]}’ 완료! 다음 단계를 골라 보세요.`:"가장 먼저 할 일을 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const n=S.ord.length, dm=[0,0,1,3,4][n], sl=part("chipfab3Slab","sl",0,0,{kind:"wire",dama:1,dm});
         const tags=seq(4,i=>part("pack","w4_"+i,-210+i*140,120,{w:104,d:34,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD[i].split(" ")[0]}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===4?"구리 배선 완성!":n===0?"시작 전":ORD[n-1],{tone:n===4?"ok":S.bad>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }}
    ]
  };
})();

/* ───────── 레슨 5: 다시 평평하게 (CMP) ───────── */
const CMP=(()=>{
  const INIT_T=900, GOAL_T=300, DOF=50; // 초기 900nm, 목표 300nm, 초점 깊이 50nm(예시)
  const CASES_D=[
    {name:"시료 A",ans:0,cu:{dish:0,remain:0},why:"구리가 홈 높이와 딱 맞게 평평해요. 정상이에요."},
    {name:"시료 B",ans:1,cu:{dish:0,remain:1},why:"구리가 덜 갈려 윗면에 남았어요. 옆 선과 합선될 수 있어요."},
    {name:"시료 C",ans:2,cu:{dish:.95,remain:0},why:"너무 오래 갈아 무른 구리 가운데가 접시처럼 패였어요(디싱)."}
  ];
  const ORD=["막 식각","이온 주입","트랜지스터","구리 배선","CMP 평탄화"];
  const SHOW=[3,1,4,0,2];
  const WHY_BAD=["먼저 방패 무늬대로 필요 없는 막을 식각해요.","원하는 자리에 이온을 쏘아 전기 성질을 바꿔요.","산화막·게이트·도핑을 엮어 트랜지스터를 세워요.","그 위로 금속 배선과 비아를 채워 이어 줘요.","층마다 CMP 평탄화로 다시 평평하게 마무리해요."];
  const remT=S=>Math.max(0,INIT_T-S.pr*S.pt);
  return {
    id:"cmp",title:"다시 평평하게",sub:"층을 쌓아 울퉁불퉁해진 표면을 거울처럼 고르게 갈아 내요.",legend:EX,
    key:"CMP 화학 기계적 연마 슬러리 초점 깊이 평탄화 디싱 dishing",
    init:()=>({step:0,mix:2,hdiff:70,pr:150,pt:4,smp:0,jud:-1,cyc:0,ord:[],bad:-1}),
    enter:S=>{ S.jud=-1; S.cyc=0; S.ord=[]; S.bad=-1; },
    changed:(S,k)=>{ if(k==="smp") S.jud=-1; },
    acts:{
      stepCyc:S=>{ S.cyc=(S.cyc+1)%6; },
      pickOrd:(S,t)=>{ const k=+t; if(S.ord.includes(k)) return; if(k===S.ord.length){ S.ord.push(k); S.bad=-1; } else S.bad=k; },
      resetOrd:S=>{ S.ord=[]; S.bad=-1; }
    },
    goals:[["층을 쌓으면 울퉁불퉁해지는 문제",0],["화학 약품과 연마 가루(CMP)",1],["초점 깊이와 평탄화",2],["연마 시간으로 두께 맞추기",3],["과연마와 접시 모양(디싱)",4],["평탄화 반복과 3장 마무리 순서",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["표면 상태","울퉁불퉁 → 평평",1]];
      if(s===1) return [["방식",["가루만","약품만","약품 + 가루"][S.mix],1],["표면",["긁힘","울퉁불퉁","거울처럼 매끈"][S.mix],0]];
      if(s===2) return [["초점 깊이",DOF+"nm",0],["높낮이 차",S.hdiff+"nm",1]];
      if(s===3) return [["목표 두께",GOAL_T+"nm",0],["남은 두께",remT(S)+"nm",1]];
      if(s===4) return [["살피는 시료",CASES_D[S.smp].name,0],["내 판정",S.jud<0?"아직 안 고름":["정상","덜 갈림","디싱"][S.jud],1]];
      if(s===5) return [["진행",["1층 울퉁불퉁","1층 평탄화","2층 울퉁불퉁","2층 평탄화","3층 울퉁불퉁","3층 평탄화 완료"][S.cyc],1]];
      return [["맞춘 순서",`${S.ord.length} / 5`,1]];
    },
    steps:[
      {n:"울퉁불퉁",k:"개념",h:"층을 쌓을수록 바닥이 울퉁불퉁해져요",
       b:`<p>울퉁불퉁한 자갈 위에 이불을 덮으면 이불도 따라 솟아올라요. 칩도 아래층 선 위로 막을 덮을수록 언덕과 골짜기가 커져요.</p><p>그대로 두면 다음 층을 똑바로 쌓을 수 없어, 중간중간 꼭 다시 평평하게 만들어야 해요.</p>`,
       r:`옛날 칩은 배선 층이 1~2개뿐이라 괜찮았지만, 층이 많아지면서 평탄화가 필수 공정이 됐어요.`,
       scene:()=>{
         const rough=part("chipfab3Slab","r0",-165,0,{kind:"cmp",bump:1}), flat=part("chipfab3Slab","r1",165,0,{kind:"cmp",bump:0});
         return {B:[rough,flat],L:[above(rough,"언덕과 골짜기",{tone:"bad"}),under(rough,"평탄화 전"),above(flat,"거울처럼 평평해요",{tone:"ok"}),under(flat,"평탄화 뒤")],W:[{...link(rough,flat),arrow:1,tone:"sun"}]};
       }},
      {n:"화학+물리",k:"직접 해보기",h:"약품으로 무르게 하고 가루로 갈아요",
       b:`<p><b>CMP</b>는 화학 약품과 고운 연마 가루를 섞은 <b>슬러리</b>로 높은 곳만 골라 갈아 내요.</p>`,
       c:S=>ctl(picks("연마 방식","mix",["가루만","약품만","함께(CMP)"],S.mix))+`<p>${["가루로만 문지르면 표면에 <b>깊은 긁힘</b>이 생겨 회로가 다쳐요.","약품만 쓰면 높은 곳과 낮은 곳이 같이 녹아 여전히 울퉁불퉁해요.","약품이 겉을 무르게 하고 패드가 <b>솟은 부분만</b> 밀어 매끈해져요."][S.mix]}</p>`,
       r:`슬러리 연마 가루는 수십 나노미터 크기라 눈에 보이지 않게 고와요.`,
       scene:S=>{
         const pol=part("chipfab3Polisher","pl",-155,0,{press:S.mix===1?.15:.75,slurry:S.mix===0?0:1,st:S.mix===2?"ok":"busy"}), sl=part("chipfab3Slab","sl",130,0,{kind:"cmp",bump:S.mix===1?.85:0,scratch:S.mix===0?1:0});
         return {B:[pol,sl],L:[under(pol,"CMP 연마 장비"),above(sl,["긁힘 발생","여전히 울퉁불퉁","매끈하게 평탄화!"][S.mix],{tone:["bad","bad","ok"][S.mix]})],W:[{...link(pol,sl),flow:go2(1.4,S.mix===2?"green":"sun",2)}]};
       }},
      {n:"초점 깊이",k:"직접 해보기",h:"평평하지 않으면 빛의 초점이 나가요",
       b:`<p>2장에서 배운 노광 렌즈는 초점이 맞는 높이 범위(<b>초점 깊이</b>)가 아주 얇아요. 예시로 초점 깊이를 <b>${DOF}nm</b>로 두고 높낮이를 바꿔 보세요.</p>`,
       c:S=>ctl(range("표면 높낮이 차이","hdiff",S.hdiff,10,120,10,S.hdiff+"nm","평평함","울퉁불퉁"))+`<p>${S.hdiff<=DOF?`높낮이 차 ${S.hdiff}nm가 초점 깊이 ${DOF}nm 안에 들어와 <b>무늬가 또렷하게</b> 찍혀요.`:`초점 깊이 ${DOF}nm를 넘어 높은 곳과 낮은 곳 중 한쪽 무늬가 <b>흐리게 번져요.</b>`}</p>`,
       r:`빛의 파장이 짧아질수록(EUV 등) 초점 깊이도 더 얇아져서 평탄화 기준이 훨씬 까다로워져요.`,
       scene:S=>{
         const ok=S.hdiff<=DOF, sl=part("chipfab3Slab","sl",-110,0,{kind:"cmp",bump:S.hdiff/120}), m=part("monitor","mn",175,0,{icon:ok?"check":"x",c:ok?"#5fe08a":"#ff6b57",st:ok?"ok":"bad"});
         return {B:[sl,m],L:[above(sl,`높낮이 ${S.hdiff}nm`,{tone:ok?"ok":"bad"}),under(sl,`초점 깊이 ${DOF}nm`),above(m,ok?"초점 또렷!":"초점 흐림!",{tone:ok?"ok":"bad"})],W:[{...link(sl,m),tone:ok?"road":"cut"}]};
       }},
      {n:"두께 계산",k:"직접 해보기",h:"속도와 시간으로 남은 두께를 구해요",legend:SIM,
       b:`<p>처음 두께는 <b>${INIT_T}nm</b>, 목표는 <b>${GOAL_T}nm</b>예요. 연마 속도와 시간을 맞춰 보세요.</p>`,
       c:S=>{
         const r=remT(S), cut=S.pr*S.pt;
         return ctl(range("연마 속도","pr",S.pr,100,300,50,S.pr+"nm/분","약하게","세게")+range("연마 시간","pt",S.pt,1,6,1,S.pt+"분","1분","6분"))+`<p>깎인 양 ${cut}nm → 남은 두께 <b>${r}nm</b>. ${r===GOAL_T?"<b>딱 맞았어요!</b>":r>GOAL_T?`${r-GOAL_T}nm 더 갈아야 해요.`:`${GOAL_T-r}nm 더 갈아 버렸어요.`}</p>`;
       },
       r:`실제 장비는 반사 빛이나 패드 힘의 변화로 멈추는 순간을 잡아요.`,
       scene:S=>{
         const r=remT(S), pol=part("chipfab3Polisher","pl",-175,0,{press:S.pr/300,st:r<GOAL_T?"bad":"ok"}), sl=part("chipfab3Slab","sl",45,0,{kind:"cmp",bump:r>GOAL_T?(r-GOAL_T)/600:0,thk:Math.max(.18,r/INIT_T)}), b=part("bar","bt",235,0,{w:60,d:58,h:Math.max(6,r*.2),m:r===GOAL_T?"green":r<GOAL_T?"bad":"acc",grow:1});
         return {B:[pol,sl,b],L:[under(pol,`${S.pr}nm/분`),above(sl,r===GOAL_T?"목표 두께!":r<GOAL_T?"너무 많이 갈림":"연마 중",{tone:r===GOAL_T?"ok":r<GOAL_T?"bad":"sun"}),above(b,`남음 ${r}nm`)],V:[[235,0,190]]};
       }},
      {n:"디싱 판정",k:"직접 해보기",h:"단면을 보고 연마 상태를 판정해 봐요",
       b:`<p>무른 구리를 오래 갈면 가운데가 접시처럼 패여요(<b>디싱</b>). 세 시료를 보고 판정해 보세요.</p>`,
       c:S=>{
         const curC=CASES_D[S.smp], ok=S.jud===curC.ans;
         return ctl(picks("시료","smp",CASES_D.map(c=>c.name),S.smp)+GAP+picks("판정","jud",["정상","덜 갈림","디싱"],S.jud))+`<p>${S.jud<0?"단면의 구리 높이를 보고 상태를 골라 보세요.":ok?`<b>정확해요!</b> ${curC.why}`:`다시 보세요. ${curC.why}`}</p>`;
       },
       r:`디싱이 심하면 구리선이 얇아져 저항이 커지고 위층도 패여요.`,
       scene:S=>{
         const curC=CASES_D[S.smp], sl=part("chipfab3Slab","sl",0,0,{kind:"cmp",cuMode:1,...curC.cu});
         return {B:[sl],L:[above(sl,curC.name+(S.jud>=0?(S.jud===curC.ans?" · 맞아요":" · 다시 보기"):""),{tone:S.jud<0?"sun":S.jud===curC.ans?"ok":"bad"}),under(sl,"구리 배선 단면")]};
       }},
      {n:"층 다시 쌓기",k:"직접 해보기",h:"평탄화 뒤 다시 새 층을 쌓아요",
       b:`<p>배선 한 층을 올릴 때마다 평탄화를 끼워 넣어야 수십 층이 반듯하게 올라가요. 버튼을 눌러 세 층이 올라가는 과정을 밟아 보세요.</p>`,
       c:S=>ctl(act("stepCyc",S.cyc===5?"1층부터 다시 보기":"다음 공정 진행하기"))+`<p>${["1층 배선을 채워 표면이 울퉁불퉁해요.","CMP로 1층을 평평하게 밀었어요. 이제 2층을 올릴 수 있어요.","2층 배선을 올리니 다시 언덕이 생겼어요.","CMP로 2층도 거울처럼 평평하게 다듬었어요.","3층 굵은 배선을 쌓았어요.","3층까지 평탄화 완료! 이 반복이 높은 다층 칩을 가능하게 해요."][S.cyc]}</p>`,
       r:`층이 올라갈수록 한 번의 CMP 실수가 위층 전체로 번질 수 있어 매 층 꼼꼼히 검사해요.`,
       scene:S=>{
         const lv=Math.floor(S.cyc/2)+1, flat=S.cyc%2===1;
         const pol=part("chipfab3Polisher","pl",-165,0,{press:flat?.8:.1,st:flat?"ok":"off",slurry:flat?1:0}), sl=part("chipfab3Slab","sl",115,0,{kind:"wire",lv,via:1});
         return {B:[pol,sl],L:[under(pol,flat?"CMP 가동 중":"대기 중"),above(sl,`${lv}층 ${flat?"평탄화 완료":"배선 쌓음"}`,{tone:flat?"ok":"sun"})],W:flat?[{...link(pol,sl),flow:go2(1.2,"green",2)}]:[]};
       }},
      {n:"마무리 순서",k:"직접 해보기",h:"3장의 다섯 공정을 차례대로 맞춰 봐요",
       b:`<p>3장에서 배운 다섯 가지 핵심 공정을 <b>칩이 만들어지는 흐름대로</b> 눌러 한눈에 정리해 보세요.</p>`,
       c:S=>{
         const btns=SHOW.map(k=>`<button type="button" data-run="pickOrd" data-text="${k}" aria-pressed="${S.ord.includes(k)}">${ORD[k]}</button>`).join("");
         return ctl(`<div class="lb">차례대로 누르세요 (${S.ord.length}/5)</div><div class="picks">${btns}</div>`+GAP+act("resetOrd","처음부터 다시",1))+`<p>${S.ord.length===5?"<b>3장 완성!</b> 이제 다음 장에서 공정 이름의 뜻과 수율, 패키징까지 이어 가요.":S.bad>=0?`잠깐! ${WHY_BAD[S.ord.length]}`:S.ord.length?`${S.ord.length}단계 ‘${ORD[S.ord.length-1]}’ 완료! 다음 공정을 골라 보세요.`:"첫 공정을 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const n=S.ord.length;
         const cfg=[
           {kind:"etch",depth:0,resist:1},
           {kind:"etch",depth:1,resist:0},
           {kind:"implant",conc:.85,mask:2,anneal:1},
           {kind:"mos",ox:1,gt:1,sd:1,cap:1,plug:1},
           {kind:"wire",lv:4,via:1},
           {kind:"cmp",bump:0}
         ][n];
         const sl=part("chipfab3Slab","sl",0,0,cfg);
         const tags=seq(5,i=>part("pack","c5_"+i,-220+i*110,120,{w:94,d:32,h:24,m:i<n?"green":i===n?"sun":"off",text:`${i+1}. ${ORD[i].split(" ")[0]}`,fs:13}));
         return {B:[sl,...tags],L:[above(sl,n===5?"3장 공정 완성!":n===0?"시작 전":ORD[n-1],{tone:n===5?"ok":S.bad>=0?"bad":"sun"})],V:[[-260,120,0],[260,120,0]]};
       }}
    ]
  };
})();
