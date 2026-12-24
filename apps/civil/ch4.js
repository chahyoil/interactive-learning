"use strict";
/* ═════════ 4장 바다와 땅 만들기: 새 부품 + 기존 coast 확장 + WAVE, TIDE, SETTLE, BREAKW, MONITOR ═════════ */

const [WAVE,TIDE,SETTLE,BREAKW,MONITOR]=(()=>{
  // ───── 4장 전용 부품 (3개)
  // 1. 화물선: 항구 수심과 잔잔한 수면을 보여 줘요. bad면 바닥에 걸린 상태예요.
  ART.civil4Ship=(w,d,h,o)=>{
    const bad=o.st==="bad", hull=bad?MAT.bad:MAT[o.m||"navy"], deck=MAT.steel, cab=MAT.white;
    const bh=Math.round(h*.42), bw=Math.round(w*.74);
    let s=cube(0,d*.12,0,bw,d*.76,bh,hull);
    // 뱃머리(오른쪽 +x로 뾰족하게)
    const bx=bw, y0=d*.12, y1=d*.88, ym=d*.5;
    s+=pg([[bx,y0,bh],[w,ym,bh],[bx,y1,bh]],hull[0])+pg([[bx,y1,bh],[w,ym,bh],[w*.94,ym,0],[bx,y1,0]],hull[1])+pg([[w,ym,bh],[bx,y0,bh],[bx,y0,0],[w*.94,ym,0]],hull[2]);
    // 흘수선 띠와 갑판
    s+=onF(2,bh*.18,bw-4,bh*.22,y1,bad?"#ffd0c7":"#d95b43")+onT(3,y0+3,bw-6,d*.76-6,bh,deck[0]);
    // 컨테이너 2~3개
    const cn=o.cargo??2, cs=["sun","acc","green"];
    for(let i=0;i<cn;i++) s+=cube(w*.32+i*w*.15,d*.24,bh,w*.13,d*.52,h*.28,MAT[cs[i%3]]);
    // 선교(조타실)와 굴뚝
    s+=cube(w*.06,d*.2,bh,w*.22,d*.6,h*.44,cab)+onF(w*.1,bh+h*.22,w*.14,h*.12,d*.8,"#24304a")+cube(w*.08,d*.36,bh+h*.44,w*.1,d*.28,h*.16,MAT.bad);
    if(bad) s+=ico("x","S",w*.55,d*.5,h*.72,34,"#ff6b57",4);
    return s;
  };
  SIZE.civil4Ship=[108,48,62];

  // 2. 소파블록(테트라포드): 네 다리로 파도 틈을 만드는 콘크리트 블록이에요.
  ART.civil4Tetrapod=(w,d,h,o)=>{
    const m=o.st==="bad"?MAT.bad:MAT[o.m||"steel"], cx=w*.5, cy=d*.5, cz=h*.38;
    const arm=(dx,dy,dz,r)=>{
      const mx=cx+dx*.55, my=cy+dy*.55, mz=Math.max(0,cz+dz*.55);
      return cyl(mx,my,Math.max(0,mz-r*.4),r,Math.max(6,r*1.1),m);
    };
    let s="";
    // 뒤쪽 다리 → 중앙 몸통 → 앞쪽 두 다리 → 위쪽 다리 순서로 쌓아요
    s+=arm(-w*.26,-d*.24,-h*.32,w*.16);
    s+=cyl(cx,cy,h*.14,w*.22,h*.36,m);
    s+=arm(w*.28,-d*.16,-h*.32,w*.16);
    s+=arm(-w*.06,d*.28,-h*.32,w*.16);
    s+=cyl(cx,cy,h*.44,w*.17,h*.48,m);
    if(o.crk) s+=line([[cx-w*.12,cy+d*.18,h*.65],[cx+w*.04,cy+d*.18,h*.44],[cx-w*.06,cy+d*.18,h*.22]],"#8a2d1f",2.6);
    return s;
  };
  SIZE.civil4Tetrapod=[64,64,58];

  // 3. 계측기(수위·경사·변형 측정 기둥): 현장 변화를 재서 보내요.
  ART.civil4Gauge=(w,d,h,o)=>{
    const st=o.st||"ok", m=mat(o,"steel"), cx=w*.5, cy=d*.5, lv=Math.max(0,Math.min(1,o.lv??.4));
    let s=cube(w*.1,d*.1,0,w*.8,d*.8,h*.12,MAT.navy);
    s+=cyl(cx,cy,h*.12,w*.12,h*.64,m);
    // 눈금 표시
    for(let i=0;i<4;i++) s+=line([[cx-w*.12,cy+d*.12,h*(.22+i*.12)],[cx+w*.06,cy+d*.12,h*(.22+i*.12)]],"#24304a",1.6);
    // 센서 상자와 상태등
    const bx=w*.2, by=d*.22, bz=h*.68, bw=w*.6, bd=d*.56, bh=h*.26;
    s+=cube(bx,by,bz,bw,bd,bh,MAT.navy)+onF(bx+bw*.12,bz+bh*.2,bw*.52,bh*.6,by+bd,"#101a30");
    s+=onF(bx+bw*.16,bz+bh*.24,bw*.44,Math.max(2,bh*.52*lv),by+bd,LED[st]);
    const [a,b]=P(bx+bw*.8,by+bd,bz+bh*.5);
    s+=`<circle class="n led" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4" style="fill:${LED[st]}"/>`;
    // 안테나
    s+=line([[cx,cy,bz+bh],[cx,cy,h]],"var(--outline)",2.4);
    if(st!=="off"){
      const [rx,ry]=P(cx,cy,h*.97);
      s+=`<path class="i" d="M${(rx+6).toFixed(1)} ${(ry-5).toFixed(1)}a7 7 0 0 1 0 10M${(rx-6).toFixed(1)} ${(ry-5).toFixed(1)}a7 7 0 0 0 0 10" style="fill:none;stroke:${st==="bad"?"var(--bad)":"var(--acc)"};stroke-width:2"/>`;
    }
    return s;
  };
  SIZE.civil4Gauge=[56,56,118];

  // ───────── 공통 도우미 (함수 안에 숨김) ─────────
  const LEG="단순한 어림식으로 계산한 설명용 예시예요. 실제 설계에 쓸 수 없어요.";
  const blk=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
  const arr=(p,tone="bad")=>({p,tone,over:1,arrow:1});
  const pin=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-30,text,...o});
  const sl=(S,k,lb,mn,mx,u,st=1,l,r)=>range(lb,k,S[k],mn,mx,st,S[k]+u,l??(mn+u),r??(mx+u));
  const wavePoly=(a,b,baseZ,amp,cycles,ptsN=36)=>seq(ptsN+1,i=>[a+(b-a)*i/ptsN,baseZ+amp*Math.sin(Math.PI*2*cycles*i/ptsN)]);

{ // ───────── 기존 KEEP["coast"] 확장 (6단계 → 8단계) ─────────
  // 바깥 수위: 평소 만조 4.0m+파도 2.0m+여유 1.0m=7.0m, 태풍 겹침 4.0m+해일 1.5m+파도 3.0m+여유 1.0m=9.5m
  const stormNeed=st=>st?9.5:7.0;
  // 민물 수위(0.2~1.2m)에 따른 바닷물 경계 깊이 어림(밀도 차 약 1:40, 지하수 깊이 40×h)
  const freshDepth=f=>Math.round(f*40);
  more(KEEP["coast"],{
    init:{crest:8,storm:0,fresh:8},
    goals:[["방조제 높이 정하기",0],["매립지 아래 지하수",1]],
    steps:[
      {n:"둑 높이",k:"직접 해보기",h:"방조제는 얼마나 높여야 할까요?",legend:LEG,
       b:`<p>방조제는 평소 수위만 보고 지으면 안 돼요. <b>만조</b>에 파도와 여유 높이를 더해야 해요.</p>`,
       c:S=>{
         const need=stormNeed(S.storm), diff=S.crest-need, ok=diff>=0;
         return ctl(picks("바다 상황","storm",["평소 만조","태풍 겹침"],S.storm)+GAP+sl(S,"crest","방조제 높이",5,12,"m",0.5))
           +`<p>${ok?`필요 ${need.toFixed(1)}m보다 <b>${diff.toFixed(1)}m 여유</b>가 있어 안전해요.`:`필요보다 <b>${(-diff).toFixed(1)}m 낮아</b> 바닷물이 넘쳐요.`}</p>`;
       },
       r:`둑을 넘은 물이 안쪽 흙을 깎아 무너뜨릴 수 있어 태풍과 만조가 겹친 높이를 기준으로 삼아요.`,
       hud:S=>{
         const need=stormNeed(S.storm), ok=S.crest>=need;
         return [["필요 높이",need.toFixed(1)+"m",0],["방조제 높이",S.crest.toFixed(1)+"m",1],["상태",ok?"안전":"월파 위험",ok?0:1]];
       },
       scene:S=>{
         const need=stormNeed(S.storm), ok=S.crest>=need, capH=Math.round(S.crest*11), seaZ=S.storm?66:46, amp=S.storm?18:10;
         const B=[
           blk("bed",-250,-55,-22,500,110,22,"dark"),
           prism("sea",[[-250,0],...wavePoly(-250,-42,seaZ,amp,2),[-22,seaZ],[-22,0]],{y:-55,t:110,tone:"acc"}),
           prism("mound",[[-44,0],[-20,44],[20,44],[44,0]],{y:-55,t:110,tone:"dark"}),
           blk("cap",-20,-55,44,40,110,Math.max(18,capH-44),ok?"sun":"bad"),
           blk("fill",20,-55,0,230,110,50,"sun"),
           part("civil4Ship","sh",-165,0,{z:seaZ-12,w:92,d:40,h:52})
         ];
         const W=[{p:[[-240,56,Math.round(need*11)],[45,56,Math.round(need*11)]],tone:"bad",over:1}];
         if(!ok){
           B.push(prism("over",[[20,50],[245,50],[245,66],[20,66]],{y:-55,t:110,tone:"acc"}));
           W.push(arr([[-60,0,capH+22],[0,0,capH+24],[95,0,76]],"bad"));
         }else{
           W.push(arr([[-120,0,seaZ+26],[-48,0,seaZ+26]],"solid"));
         }
         const L=[
           pin("need",-200,56,Math.round(need*11),`필요 ${need.toFixed(1)}m`,{dy:-26,tone:"bad"}),
           pin("cap",10,-55,capH,`둑 ${S.crest.toFixed(1)}m`,{dy:-28,tone:ok?"sun":"bad"}),
           pin("land",155,48,50,ok?"매립지 안전":"물 넘침!",{dy:30,tone:ok?"ok":"bad"})
         ];
         return {B,W,L,V:[[-250,-55,150],[250,55,-25]]};
       }},
      {n:"아래 지하수",k:"직접 해보기",h:"바닷물이 땅 아래로 스며들어요",legend:LEG,
       b:`<p>바닷물은 민물보다 무거워요. 매립지 <b>민물 수위</b>가 내려가면 바닷물이 땅 아래로 파고들어요.</p>`,
       c:S=>{
         const fh=S.fresh/10, dep=freshDepth(fh), salty=dep<20;
         return ctl(range("민물 수위 (해수면 위)","fresh",S.fresh,2,12,1,fh.toFixed(1)+"m","많이 뽑음","넉넉함"))
           +`<p>바닷물 경계가 지하 약 <b>${dep}m</b>예요. ${salty?"우물(20m)에 <b>짠물</b>이 올라왔어요!":"우물(20m)에 맑은 민물이 나와요."}</p>`;
       },
       r:`밀도 차가 약 2.5%라서 민물이 1m 내려가면 아래 바닷물 경계는 약 40m 올라오는 어림이 있어요.`,
       hud:S=>{
         const fh=S.fresh/10, dep=freshDepth(fh);
         return [["민물 수위","+"+fh.toFixed(1)+"m",0],["바닷물 경계","지하 "+dep+"m",1],["우물 물",dep<20?"짠물 섞임":"민물",dep<20?1:0]];
       },
       scene:S=>{
         const fh=S.fresh/10, dep=freshDepth(fh), salty=dep<20;
         // 지하 깊이 0~100 (z=0이 바닥 -50m, z=100이 해수면)
         const wedgeZ=Math.max(12,Math.min(88,100-dep*1.8));
         const B=[
           blk("sea",-240,-55,0,180,110,100,"dark"),
           blk("dike",-60,-55,0,46,110,122,"sun"),
           // 매립지 지하: 아래 바닷물 쐐기 + 위 민물층
           prism("salt",[[-14,0],[240,0],[240,Math.max(8,wedgeZ-24)],[-14,Math.min(96,wedgeZ+10)]],{y:-55,t:110,tone:"dark"}),
           prism("fresh",[[-14,Math.min(96,wedgeZ+10)],[240,Math.max(8,wedgeZ-24)],[240,100+fh*14],[-14,100+fh*4]],{y:-55,t:110,tone:"acc"}),
           blk("soil",-14,-55,100+fh*14,254,110,Math.max(12,24-fh*10),"sun"),
           // 지하 20m 우물 + 계측기
           blk("well",120,46,64,14,12,68,salty?"bad":"sun"),
           part("civil4Gauge","gw",152,0,{z:124,w:46,d:46,h:84,st:salty?"bad":"ok",lv:salty?.9:.25})
         ];
         const W=[
           arr([[20,58,wedgeZ+2],[105,58,Math.max(18,wedgeZ-10)]],salty?"bad":"solid")
         ];
         const L=[
           pin("s",-185,-45,100,"바다",{dy:-24,tone:"mute"}),
           pin("f",15,58,108,`민물 +${fh.toFixed(1)}m`,{dy:-26,tone:"sun"}),
           pin("w",165,-45,208,salty?"우물에 짠물!":"우물 안전",{dy:-24,tone:salty?"bad":"ok"}),
           pin("sw",135,58,10,"바닷물 경계",{dy:30,tone:"mute"})
         ];
         return {B,W,L,V:[[-240,-55,210],[240,55,-10]]};
       }}
    ]
  });
}

// ───────── 1. WAVE: 파도의 힘 (7단계) ─────────
const WAVE=(()=>{
  // 깊은 바다 파장 L0 ≈ 1.56 T^2, 수심 d에서 천수 어림 H = H0*(20/d)^0.25 (d<=20), 쇄파 한계 0.78*d
  const shoal=(h0,d)=>{
    const raw=d>=20?h0:h0*Math.pow(20/d,.25), lim=.78*d, brk=raw>lim;
    return {raw,lim,brk,h:brk?lim:raw,spd:Math.min(12.5,Math.sqrt(9.8*d))};
  };
  // 바람과 취송거리로 파고 어림
  const windH=(u,f)=>0.022*Math.pow(u,1.2)*Math.pow(f,.35);
  return {
    id:"wave",title:"파도의 힘",sub:"바다에서 온 물결이 얕은 해안에서 어떻게 커지고 벽을 때릴까요?",legend:LEG,
    key:"파고 주기 파장 천수 쇄파 파압 폭풍 모래 세굴 취송거리",
    init:()=>({step:0,wh:2,wp:8,dp:12,h0:2,bd:4,hitk:0,wh2:3,wkind:0,wind:18,fetch:80}),
    enter:S=>{},
    acts:{},
    goals:[["파고와 주기 읽기",0],["얕아지며 커지는 파도",1],["부서지는 파도와 충격",2],["폭풍 파도와 모래 이동",4],["바람과 거리로 파고 어림",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const L0=1.56*S.wp*S.wp; return [["파고",S.wh+"m",0],["주기",S.wp+"초",0],["어림 파장",Math.round(L0)+"m",1]]; }
      if(s===1){ const q=shoal(2,S.dp); return [["수심",S.dp+"m",0],["파도 속도",q.spd.toFixed(1)+"m/s",0],["파고",q.h.toFixed(2)+"m",1]]; }
      if(s===2){ const q=shoal(S.h0,S.bd); return [["쇄파 한계",q.lim.toFixed(2)+"m",0],["예상 파고",q.raw.toFixed(2)+"m",0],["상태",q.brk?"부서짐(쇄파)":"유지",1]]; }
      if(s===3){ const p=10*S.wh2*(S.hitk?3:1); return [["충돌 방식",S.hitk?"부서지며 때림":"오르내림",0],["최대 압력 어림",p+"kPa",1]]; }
      if(s===4) return [["태풍 파고(6m)","평소(1m)의 6배",0],["에너지 비","36배",1]];
      if(s===5) return [["파도 성격",S.wkind?"거친 폭풍파":"잔잔한 너울",0],["해변 모래",S.wkind?"깎여 나감":"쌓임",1]];
      const h=windH(S.wind,S.fetch);
      return [["풍속",S.wind+"m/s",0],["거리",S.fetch+"km",0],["어림 파고",h.toFixed(1)+"m",1]];
    },
    steps:[
      {n:"파고와 주기",k:"직접 해보기",h:"높이와 간격이 파도를 정해요",
       b:`<p>골에서 마루까지 높이가 <b>파고</b>, 다음 마루가 올 때까지 시간이 <b>주기</b>예요.</p>`,
       c:S=>ctl(sl(S,"wh","파고",1,5,"m")+sl(S,"wp","주기",4,12,"초"))
         +`<p>깊은 바다 파장은 약 <b>${Math.round(1.56*S.wp*S.wp)}m</b>예요. 주기가 길수록 길고 빠른 파도가 돼요.</p>`,
       r:`파고는 같아도 주기가 긴 너울은 훨씬 많은 에너지를 싣고 와요.`,
       scene:S=>{
         const cyc=Math.max(1.2,4.2-S.wp*.25), amp=S.wh*10, H=84;
         const B=[
           blk("bed",-240,-55,-20,480,110,20,"dark"),
           prism("sea",[[-240,0],...wavePoly(-240,240,H,amp,cyc),[240,0]],{y:-55,t:110,tone:"acc"})
         ];
         const x1=-240+(480/cyc)*.25, x2=x1+480/cyc, hi=H+amp, lo=H-amp;
         const W=[
           arr([[x1,56,hi],[x1,56,lo]],"bad"),
           arr([[x1,56,lo],[x1,56,hi]],"bad"),
           arr([[x1,56,hi+18],[Math.min(220,x2),56,hi+18]],"sun")
         ];
         const L=[
           pin("h",x1-18,56,H,`파고 ${S.wh}m`,{dy:0,tone:"bad"}),
           pin("l",(x1+Math.min(220,x2))/2,-35,hi+26,`파장 약 ${Math.round(1.56*S.wp*S.wp)}m`,{dy:-18,tone:"sun"})
         ];
         return {B,W,L,V:[[-240,-55,170],[240,55,-20]]};
       }},
      {n:"얕아지면",k:"직접 해보기",h:"수심이 얕아지면 파도가 솟아요",
       b:`<p>깊은 바다에서 온 파도(2m)가 얕은 곳으로 오면 바닥에 걸려 느려져요. 앞뒤 물결이 좁혀지며 위로 <b>솟아올라요</b>.</p>`,
       c:S=>{
         const q=shoal(2,S.dp);
         return ctl(range("살펴볼 수심","dp",S.dp,3,20,1,S.dp+"m","얕은 해안 (3m)","먼바다 (20m)"))
           +`<p>수심 ${S.dp}m에서 속도는 약 ${q.spd.toFixed(1)}m/s로 줄고, 파고는 <b>${q.h.toFixed(2)}m</b>${q.brk?"(쇄파 한계로 무너짐)":""}가 돼요.</p>`;
       },
       r:`수심의 네제곱근에 반비례해 커지는 어림(그린 법칙)이에요. 얕아질수록 파도가 가팔라져요.`,
       scene:S=>{
         const q=shoal(2,S.dp), px=200-(S.dp-3)/17*380;
         // 왼쪽 깊은 바닥(z=0) → 오른쪽 얕은 바닥(z=92)
         const top=seq(49,i=>{
           const x=-240+480*i/48, d=20-(i/48)*17, qq=shoal(2,d), ph=i*0.38+Math.pow(i/48,2)*5.5;
           return [x,112+qq.h*9*Math.sin(ph)];
         });
         const B=[
           prism("bed",[[-240,-20],[240,-20],[240,94],[-240,0]],{y:-55,t:110,tone:"dark"}),
           prism("sea",[[-240,0],...top,[240,94]],{y:-55,t:110,tone:"acc"}),
           blk("probe",px-8,-58,0,16,116,112+q.h*9,"sun ghost")
         ];
         const bedZ=(20-S.dp)/17*94;
         const W=[arr([[px,58,bedZ],[px,58,112]],"sun")];
         const L=[
           pin("deep",-190,-45,134,"먼바다 2.0m",{dy:-22,tone:"mute"}),
           pin("here",px,48,112+q.h*9,`수심 ${S.dp}m · 파고 ${q.h.toFixed(2)}m`,{dy:-28,tone:q.brk?"bad":"sun"})
         ];
         return {B,W,L,V:[[-240,-55,175],[240,55,-20]]};
       }},
      {n:"부서질 때",k:"직접 해보기",h:"수심의 0.78배를 넘으면 무너져요",
       b:`<p>파도가 가팔라지면 꼭대기가 앞으로 고꾸라져요. 이게 하얗게 부서지는 <b>쇄파</b>예요.</p>`,
       c:S=>{
         const q=shoal(S.h0,S.bd);
         return ctl(sl(S,"h0","먼바다 파고",1,4,"m",0.5)+sl(S,"bd","해안 수심",2,8,"m",1))
           +`<p>한계 ${q.lim.toFixed(2)}m에 파고 ${q.raw.toFixed(2)}m. ${q.brk?"한계를 넘어 <b>하얗게 부서져요.</b>":"아직 <b>모양을 지켜요.</b>"}</p>`;
       },
       r:`해변에서 하얀 거품이 생기는 곳이 대략 수심의 0.78배 지점이에요.`,
       scene:S=>{
         const q=shoal(S.h0,S.bd), waterZ=24+S.bd*10, amp=Math.min(46,q.h*12);
         const B=[
           blk("bed",-230,-55,-20,460,110,20,"dark"),
           prism("sea",[[-230,0],...wavePoly(-230,190,waterZ,amp,2.2),[190,0]],{y:-55,t:110,tone:"acc"}),
           blk("shore",190,-55,0,45,110,waterZ+28,"sun")
         ];
         if(q.brk){
           for(let i=0;i<3;i++) B.push(blk("foam"+i,-20+i*62,-42,waterZ+amp-6,28,84,18,"bad"));
         }
         const W=[
           {p:[[-220,56,waterZ+q.lim*12],[185,56,waterZ+q.lim*12]],tone:"bad",over:1},
           arr([[-180,0,waterZ+amp+22],[-60,0,waterZ+amp+22]],"solid")
         ];
         const L=[
           pin("lim",-120,-45,waterZ+q.lim*12,`한계 ${q.lim.toFixed(1)}m`,{dy:-24,tone:"bad"}),
           pin("st",70,45,waterZ+amp+14,q.brk?"부서지는 파도!":"안 부서짐",{dy:-24,tone:q.brk?"bad":"ok"})
         ];
         return {B,W,L,V:[[-230,-55,180],[235,55,-20]]};
       }},
      {n:"벽을 때려",k:"직접 해보기",h:"부딪히는 방식에 따라 힘이 달라요",
       b:`<p>벽 앞에서 조용히 오르내릴 때와, <b>부서지며 때릴 때</b>는 충격이 크게 달라요.</p>`,
       c:S=>{
         const p=10*S.wh2*(S.hitk?3:1);
         return ctl(picks("부딪히는 모습","hitk",["오르내림","부서지며 충돌"],S.hitk)+GAP+sl(S,"wh2","파고",1,4,"m"))
           +`<p>최대 압력 어림은 약 <b>${p}kPa</b>예요. ${S.hitk?"순간 충격이 3배 안팎까지 뛰어요.":"수압이 비교적 고르게 걸려요."}</p>`;
       },
       r:`파도가 바로 부서지는 자리에는 벽 앞에 블록을 쌓아 충격을 흩어요.`,
       scene:S=>{
         const amp=S.wh2*11, pLen=(S.hitk?3:1)*S.wh2*22, wallX=50;
         const B=[
           blk("bed",-230,-55,-20,460,110,20,"dark"),
           prism("sea",[[-230,0],...wavePoly(-230,wallX,78,amp,1.8),[wallX,0]],{y:-55,t:110,tone:"acc"}),
           blk("wall",wallX,-55,0,74,110,152,S.hitk?"bad":"sun"),
           blk("back",wallX+74,-55,0,106,110,126,"dark")
         ];
         const W=[];
         for(let i=0;i<4;i++){
           const z=24+i*30, k=S.hitk?(i===2?1.25:i===1?.9:.45):1-i*.15;
           W.push(arr([[wallX-pLen*k,58,z],[wallX,58,z]],S.hitk?"bad":"sun"));
         }
         const L=[
           pin("p",wallX-Math.max(70,pLen*.6),58,136,`최대 약 ${10*S.wh2*(S.hitk?3:1)}kPa`,{dy:-24,tone:S.hitk?"bad":"sun"}),
           pin("w",wallX+40,-45,152,"안벽",{dy:-24,tone:"mute"})
         ];
         return {B,W,L,V:[[-230,-55,180],[230,55,-20]]};
       }},
      {n:"폭풍 파도",k:"개념",h:"태풍 때는 평소보다 훨씬 큰 파도가 와요",
       b:`<p>바다 파도는 높이가 제각각이라 큰 쪽 ⅓의 평균인 <b>유의파고</b>로 말해요. 태풍이 오면 파고가 6m를 넘어 평소 1m보다 에너지가 <b>36배</b> 커져요.</p><p>드물게는 유의파고의 1.6~2배에 이르는 <b>최대 파도</b>도 섞여 와요.</p>`,
       r:`해안 구조물은 평소 파도가 아니라 50년~100년에 한 번 올 만한 폭풍 파도를 기준으로 설계해요.`,
       scene:()=>{
         const hs=[1,3,6], nm=["평소 1m","강풍 3m","태풍 6m"], es=[1,9,36];
         const B=hs.map((h,i)=>part("bar","st"+i,-190+i*190,0,{w:84,d:72,h:12+es[i]*4.6,m:["acc","sun","bad"][i],grow:1,delay:i*70}));
         const L=B.flatMap((b,i)=>[above(b,`에너지 ${es[i]}배`,{tone:["mute","sun","bad"][i]}),under(b,nm[i])]);
         return {B,L,V:[[0,0,200]]};
       }},
      {n:"모래 쓸림",k:"직접 해보기",h:"파도가 바닥 모래를 끌어내요",
       b:`<p>파도가 해변에 닿으면 바닥 모래도 같이 움직여요. 가파른 폭풍 파도는 모래를 바다 쪽으로 쓸어 가 <b>벽 아래를 파내요</b>.</p>`,
       c:S=>ctl(picks("파도 성격","wkind",["잔잔한 여름 파도","거친 폭풍 파도"],S.wkind))
         +`<p>${S.wkind?"거친 파도가 둑 앞 바닥을 파내는 <b>세굴</b>이 생겨요. 발밑에 큰 돌을 깔아 패임을 막아요.":"잔잔하고 긴 파도는 모래를 천천히 해변 쪽으로 올려 쌓아 줘요."}</p>`,
       r:`방파제나 호안이 무너지는 큰 원인 중 하나가 바닥 모래가 쓸려 나가 발밑이 비는 일이에요.`,
       scene:S=>{
         const sc=S.wkind;
         const sandPts=sc
           ?[[-220,0],[-220,26],[-80,44],[-10,16],[40,14],[40,0]]
           :[[-220,0],[-220,20],[-80,34],[40,62],[40,0]];
         const B=[
           blk("rock",-220,-55,-20,440,110,20,"dark"),
           prism("sand",sandPts,{y:-55,t:110,tone:"sun"}),
           prism("sea",[[-220,26],...wavePoly(-220,40,86,sc?20:8,2.2),[40,sc?14:62],[-80,sc?44:34]],{y:-55,t:110,tone:"acc"}),
           blk("wall",40,-55,0,54,110,136,sc?"bad":""),
           blk("land",94,-55,0,126,110,124,"dark")
         ];
         const W=sc
           ?[arr([[34,58,24],[-80,58,48]],"bad"),arr([[-160,0,114],[-40,0,114]],"solid")]
           :[arr([[-120,58,34],[26,58,64]],"sun"),arr([[-160,0,104],[-40,0,104]],"solid")];
         const L=[
           pin("sd",-15,58,sc?18:64,sc?"발밑 패임(세굴)!":"모래가 쌓여요",{dy:sc?34:-28,tone:sc?"bad":"ok"}),
           pin("wl",67,-45,136,"호안 벽",{dy:-24,tone:"mute"})
         ];
         return {B,W,L,V:[[-220,-55,170],[220,55,-20]]};
       }},
      {n:"바람과 거리",k:"직접 해보기",h:"바람이 먼 바다를 불수록 커져요",
       b:`<p>바람이 바다 위를 방해 없이 부는 길이가 <b>취송거리</b>예요. 풍속과 거리가 클수록 파도가 커져요.</p>`,
       c:S=>{
         const h=windH(S.wind,S.fetch);
         return ctl(sl(S,"wind","풍속",10,30,"m/s",2)+sl(S,"fetch","바람 부는 거리",20,200,"km",20))
           +`<p>어림 파고는 약 <b>${h.toFixed(1)}m</b>예요. ${S.fetch<=40?"좁은 만은 거리가 짧아 파도가 덜 자라요.":"트인 먼바다에서는 파도가 훨씬 커져요."}</p>`;
       },
       r:`섬이 막은 안쪽 바다는 잔잔하고, 열린 바깥 해안은 높은 방파제가 필요해요.`,
       scene:S=>{
         const h=windH(S.wind,S.fetch), len=160+S.fetch*1.4, x0=-230, x1=x0+len;
         const top=seq(41,i=>{
           const t=i/40, x=x0+len*t, amp=(0.4+t*0.9)*Math.min(34,h*4.8);
           return [x,76+amp*Math.sin(t*Math.PI*6)];
         });
         const B=[
           blk("land",-250,-55,0,20,110,96,"sun"),
           blk("bed",-230,-55,-20,480,110,20,"dark"),
           prism("sea",[[x0,0],...top,[x1,0]],{y:-55,t:110,tone:"acc"})
         ];
         const W=[
           arr([[x0+10,-15,138],[x1-10,-15,138]],"sun"),
           arr([[x0+10,25,138],[x1-10,25,138]],"sun")
         ];
         const L=[
           pin("wd",(x0+x1)/2,-45,142,`풍속 ${S.wind}m/s · ${S.fetch}km`,{dy:-22,tone:"sun"}),
           pin("wh",x1-10,45,108,`파고 약 ${h.toFixed(1)}m`,{dy:-24,tone:h>4?"bad":"ok"})
         ];
         return {B,W,L,V:[[-250,-55,170],[250,55,-20]]};
       }}
    ]
  };
})();

// ───────── 2. TIDE: 밀물과 썰물 (7단계) ─────────
const TIDE=(()=>{
  // 단순 12시간 주기 조수 높이 (평균 4m 기준, 0시·12시 간조, 6시·18시 만조)
  const tideH=(hr,rngT,mean=4)=>mean-(rngT/2)*Math.cos(Math.PI*hr/6);
  // 항구 수심: 평균 8m, 조차 6m → 간조 5m ~ 만조 11m
  const portD=hr=>8-3*Math.cos(Math.PI*hr/6);
  const DRAFTS=[["5m 소형",5],["7m 중형",7],["9m 대형",9]];
  // 1년(365회 만조) 중 해수면 상승에 따른 경계 수위(+3.4m) 초과 일수 어림 (시드 고정)
  const PEAKS=(()=>{ const r=rng(29); return seq(30,i=>2.2+0.9*Math.sin(i*0.42)+r()*0.55); })();
  const floodCnt=slr=>PEAKS.filter(v=>v+slr>3.4).length;
  return {
    id:"tide",title:"밀물과 썰물",sub:"달과 해가 당기는 바닷물이 하루 두 번 오르내리며 항구와 갯벌을 바꿔요.",legend:LEG,
    key:"조석 밀물 썰물 만조 간조 사리 조금 조차 갯벌 폭풍해일 해수면 상승",
    init:()=>({step:0,hr:6,phase:0,rngT:6,hr2:6,draft:1,hr3:6,td:2,surge:1.5,slr:0}),
    enter:S=>{},
    acts:{},
    goals:[["하루 두 번 오르내림",0],["사리와 조금의 차이",1],["조수 곡선과 갯벌",2],["배가 드나드는 시간",4],["폭풍 해일과 해수면 상승",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const h=tideH(S.hr,6,4); return [["시각",S.hr+"시",0],["수위",h.toFixed(1)+"m",1],["상태",h>5.5?"만조 부근":h<2.5?"간조 부근":"오르내리는 중",0]]; }
      if(s===1){ const r=[6,4,2][S.phase]; return [["때",["사리","중간","조금"][S.phase],0],["조차(높이 차)",r+"m",1]]; }
      if(s===2){ const h=tideH(S.hr2,S.rngT,4); return [["조차",S.rngT+"m",0],[S.hr2+"시 수위",h.toFixed(1)+"m",1]]; }
      if(s===3) return [["서해형 갯벌","조차 큼",1],["항구 안쪽","깊이 확보 필요",0]];
      if(s===4){ const d=portD(S.hr3), need=DRAFTS[S.draft][1]+1; const okH=seq(24,t=>portD(t)>=need).filter(Boolean).length; return [["현재 수심",d.toFixed(1)+"m",0],["필요 수심",need+"m",0],["하루 가능",okH+"시간",1]]; }
      if(s===5){ const z=[-3,0,3][S.td]+S.surge; return [["합친 수위",(z>=0?"+":"")+z.toFixed(1)+"m",1],["둑 높이","+4.5m",0]]; }
      return [["해수면 상승","+"+(S.slr/10).toFixed(1)+"m",0],["경계 넘은 만조",floodCnt(S.slr/10)+" / 30회",1]];
    },
    steps:[
      {n:"하루 두 번",k:"직접 해보기",h:"바닷물은 하루에 두 번 오르내려요",
       b:`<p>바닷물이 들어오는 때를 <b>밀물</b>, 빠지는 때를 <b>썰물</b>이라고 해요. 가장 높을 때가 만조, 가장 낮을 때가 간조예요.</p>`,
       c:S=>{
         const h=tideH(S.hr,6,4);
         return ctl(sl(S,"hr","시각",0,24,"시",1))
           +`<p>${S.hr}시의 수위는 <b>${h.toFixed(1)}m</b>예요. 6시와 18시에 가장 높고, 0시·12시·24시에 가장 낮아요.</p>`;
       },
       r:`실제로는 달이 지구 둘레를 돌아서 하루에 두 번 주기가 약 12시간 25분이에요. 그래서 만조 시각이 매일 50분쯤 늦어져요.`,
       scene:S=>{
         const h=tideH(S.hr,6,4), wz=Math.round(h*14);
         const B=[
           blk("bed",-210,-55,-20,420,110,20,"dark"),
           blk("sea",-210,-55,0,280,110,wz,"acc"),
           blk("quay",70,-55,0,140,110,122,"sun"),
           part("civil4Gauge","gg",96,0,{z:122,w:46,d:46,h:88,lv:h/8}),
           part("clock","ck",-170,-150,{w:70,d:70,h:84,t:(S.hr%12)/12})
         ];
         const up=Math.sin(Math.PI*S.hr/6)>0.05, dn=Math.sin(Math.PI*S.hr/6)<-0.05;
         const W=up?[arr([[-40,58,Math.max(12,wz-30)],[-40,58,wz+16]],"sun")]:dn?[arr([[-40,58,wz+18],[-40,58,Math.max(12,wz-28)]],"bad")]:[];
         const L=[
           pin("tm",-170,-150,84,S.hr+"시",{dy:-22,tone:"mute"}),
           pin("lv",-70,45,wz,`수위 ${h.toFixed(1)}m`,{dy:-24,tone:"sun"}),
           pin("qy",150,-40,122,"부두",{dy:-22,tone:"mute"})
         ];
         return {B,W,L,V:[[-210,-160,210],[210,55,-20]]};
       }},
      {n:"사리와 조금",k:"직접 해보기",h:"달과 해가 한 줄에 서면 커져요",
       b:`<p>달과 해가 일직선인 <b>사리</b> 때는 힘이 합쳐지고, 직각인 <b>조금</b> 때는 서로 줄여요.</p>`,
       c:S=>{
         const r=[6,4,2][S.phase], txt=["힘이 합쳐져 밀물·썰물 차가 <b>6m</b>로 가장 커요.","달과 해가 비스듬해 차이가 <b>4m</b>쯤이에요.","힘이 엇갈려 차이가 <b>2m</b>로 작아져요."][S.phase];
         return ctl(picks("달과 해의 자리","phase",["사리(일직선)","중간","조금(직각)"],S.phase))+`<p>${txt}</p>`;
       },
       r:`사리는 보름·그믐, 조금은 반달 무렵이에요. 중력의 원리는 지구와 우주 앱에서 다뤄요.`,
       scene:S=>{
         const ang=[0,Math.PI/4,Math.PI/2][S.phase], r=[6,4,2][S.phase];
         const mx=-70+Math.cos(ang)*145, my=Math.sin(ang)*120;
         const B=[
           part("globe","earth",-70,0,{w:86,d:86,h:112}),
           {...blk("sun",-270,-28,24,56,56,56,"sun"),...CYL},
           {...blk("moon",mx-20,my-20,30,40,40,40,"dark"),...CYL},
           part("bar","tr",215,0,{w:72,d:64,h:14+r*22,m:S.phase===0?"bad":S.phase===1?"sun":"acc",grow:1})
         ];
         const W=[
           arr([[-210,0,52],[-125,0,52]],"sun"),
           arr([[mx-Math.cos(ang)*26,my-Math.sin(ang)*26,50],[-70+Math.cos(ang)*52,Math.sin(ang)*52,50]],"acc")
         ];
         const L=[
           pin("sn",-242,40,24,"해",{dy:26,tone:"sun"}),
           pin("er",-70,48,0,"지구",{dy:34,tone:"mute"}),
           pin("mn",mx,my,74,"달",{dy:-24,tone:"mute"}),
           above(B[3],`조차 ${r}m`,{tone:S.phase===0?"bad":"sun"})
         ];
         return {B,W,L,V:[[-280,-130,170],[270,130,0]]};
       }},
      {n:"조수 곡선",k:"직접 해보기",h:"수위 변화는 부드러운 곡선이에요",
       b:`<p>만조와 간조의 차인 <b>조차</b>가 클수록 하루 동안 물 높이가 가파르게 오르내려요.</p>`,
       c:S=>{
         const h=tideH(S.hr2,S.rngT,4);
         return ctl(sl(S,"rngT","조차",2,8,"m",2)+sl(S,"hr2","시각",0,22,"시",2))
           +`<p>${S.hr2}시 수위는 <b>${h.toFixed(1)}m</b>예요. 만조 ${(4+S.rngT/2).toFixed(1)}m, 간조 ${(4-S.rngT/2).toFixed(1)}m예요.</p>`;
       },
       r:`사인 곡선으로 어림할 수 있어요. 오르내리는 중간 시각에 물살이 가장 빨라요.`,
       scene:S=>{
         const vals=seq(13,i=>tideH(i*2,S.rngT,4)), idx=Math.round(S.hr2/2);
         const B=chart(vals,{sp:40,w:30,d:58,unit:20,id:"td",lag:12,tone:i=>i===idx?"sun":vals[i]>=6?"bad":"acc"});
         const L=[
           above(B[idx],`${S.hr2}시 · ${vals[idx].toFixed(1)}m`,{tone:"sun"}),
           under(B[0],"0시"),under(B[6],"12시"),under(B[12],"24시")
         ];
         return {B,L,V:[[0,0,185]]};
       }},
      {n:"갯벌과 수심",k:"개념",h:"조차가 크면 넓은 갯벌이 드러나요",
       b:`<p>바닥 경사가 완만하고 조차가 큰 해안에서는 썰물 때 넓은 <b>갯벌</b>이 드러나요. 반대로 큰 배가 대는 항구는 바닥을 깊게 파야 해요.</p><p>조차가 아주 큰 항구는 1장에서 본 <b>갑문</b>으로 안쪽 수위를 일정하게 지키기도 해요.</p>`,
       r:`우리나라 서해는 조차가 6~9m로 커서 넓은 갯벌이 발달했고, 동해는 30cm 안팎으로 아주 작아요.`,
       scene:()=>{
         const B=[
           // 왼쪽: 완만한 갯벌
           prism("mud",[[-250,-20],[-20,-20],[-20,96],[-250,14]],{y:-55,t:110,tone:"sun"}),
           prism("loSea",[[-250,14],[-130,52],[-250,52]],{y:-55,t:110,tone:"acc"}),
           // 오른쪽: 깊게 판 항구
           blk("pbed",40,-55,-20,210,110,20,"dark"),
           blk("psea",40,-55,0,140,110,92,"acc"),
           blk("pwall",180,-55,0,70,110,124,"sun"),
           part("civil4Ship","psh",105,0,{z:72,w:92,d:40,h:52})
         ];
         const W=[{p:[[-250,56,92],[-20,56,92]],tone:"acc",over:1}];
         const L=[
           pin("l1",-95,48,74,"썰물 때 드러난 갯벌",{dy:-34,tone:"sun"}),
           pin("l2",-190,-45,92,"만조 수위",{dy:-22,tone:"mute"}),
           pin("l3",130,-45,134,"깊게 판 항구",{dy:-24,tone:"ok"})
         ];
         return {B,W,L,V:[[-250,-55,165],[250,55,-20]]};
       }},
      {n:"배 드나들기",k:"직접 해보기",h:"큰 배는 물이 찬 시간에만 들어와요",
       b:`<p>배가 잠기는 깊이가 <b>흘수</b>예요. 바닥에 닿지 않게 여유 1m를 더한 수심이 필요해요.</p>`,
       c:S=>{
         const d=portD(S.hr3), need=DRAFTS[S.draft][1]+1, ok=d>=need;
         const okH=seq(24,t=>portD(t)>=need).filter(Boolean).length;
         return ctl(picks("배 크기","draft",DRAFTS.map(x=>x[0]),S.draft)+GAP+sl(S,"hr3","입항 시각",0,23,"시"))
           +`<p>수심 ${d.toFixed(1)}m (필요 ${need}m). <b>${ok?"안전하게 입항해요.":"바닥에 걸려요!"}</b> (하루 ${okH}시간)</p>`;
       },
       r:`큰 화물선은 물때표를 보고 만조 전후 몇 시간에 맞춰 들어와요.`,
       scene:S=>{
         const d=portD(S.hr3), need=DRAFTS[S.draft][1]+1, ok=d>=need, wz=Math.round(d*11), dr=DRAFTS[S.draft][1]*11;
         const B=[
           blk("bed",-220,-55,-20,440,110,20,"dark"),
           blk("sea",-220,-55,0,300,110,wz,"acc"),
           blk("quay",80,-55,0,140,110,146,"sun"),
           part("civil4Ship","sp",-70,0,{z:Math.max(0,wz-dr*.45),w:94+S.draft*10,d:44,h:52+S.draft*6,st:ok?"ok":"bad",cargo:S.draft+1})
         ];
         const W=[arr([[35,58,0],[35,58,wz]],ok?"sun":"bad")];
         const L=[
           pin("sp",-70,-35,Math.max(40,wz+30),ok?"입항 가능":"바닥 걸림!",{dy:-28,tone:ok?"ok":"bad"}),
           pin("dp",35,58,wz/2,`수심 ${d.toFixed(1)}m`,{dy:0,tone:"sun"}),
           pin("qy",155,-45,146,"항구 부두",{dy:-22,tone:"mute"})
         ];
         return {B,W,L,V:[[-220,-55,175],[220,55,-20]]};
       }},
      {n:"폭풍과 만조",k:"직접 해보기",h:"태풍과 만조가 겹치면 넘쳐요",
       b:`<p>낮은 기압과 바람이 물을 밀어 올리는 <b>폭풍 해일</b>이 사리 만조와 겹치면 크게 뛰어요.</p>`,
       c:S=>{
         const base=[-3,0,3][S.td], tot=base+S.surge, over=tot>4.5;
         return ctl(picks("조수 때","td",["간조","평균","만조"],S.td)+GAP+sl(S,"surge","폭풍 해일",0,2.5,"m",0.5))
           +`<p>합친 수위 <b>${(tot>=0?"+":"")+tot.toFixed(1)}m</b>. ${over?`둑(+4.5m)을 <b>${(tot-4.5).toFixed(1)}m 넘어</b> 잠겨요.`:`둑 아래라 <b>${(4.5-tot).toFixed(1)}m 여유</b>예요.`}</p>`;
       },
       r:`기압이 1hPa 내려가면 수면이 약 1cm 오르고 바람이 물을 더 몰아넣어요.`,
       scene:S=>{
         const base=[-3,0,3][S.td], tot=base+S.surge, over=tot>4.5;
         const wz=Math.round((tot+4)*14), wallH=Math.round((4.5+4)*14); // 119
         const B=[
           blk("bed",-230,-55,-20,460,110,20,"dark"),
           blk("sea",-230,-55,0,220,110,Math.max(12,wz),"acc"),
           blk("wall",-10,-55,0,38,110,wallH,over?"bad":"sun"),
           blk("town",28,-55,0,202,110,72,"sun"),
           part("tower","hs",145,0,{z:72,w:76,d:68,h:96,st:over?"off":"ok"})
         ];
         if(over) B.push(blk("fl",28,-55,72,202,110,16,"acc"));
         const W=[
           arr([[-170,0,wz+22],[-40,0,wz+22]],"bad"),
           ...(S.surge>0?[arr([[-70,58,Math.max(10,(base+4)*14)],[-70,58,wz]],"sun")]:[])
         ];
         const L=[
           pin("lv",-175,52,Math.max(28,wz),`수위 ${(tot>=0?"+":"")+tot.toFixed(1)}m`,{dy:-26,tone:over?"bad":"sun"}),
           pin("wl",10,-55,wallH,"방조제 +4.5m",{dy:-28,tone:"mute"}),
           pin("tw",155,48,168,over?"침수 위험!":"안전",{dy:-22,tone:over?"bad":"ok"})
         ];
         return {B,W,L,V:[[-230,-55,195],[230,55,-20]]};
       }},
      {n:"해수면 상승",k:"직접 해보기",h:"평균이 조금 올라도 넘치는 날이 확 늘어요",
       b:`<p>기후 변화로 평균 해수면이 오르면 조수 곡선 전체가 위로 밀려나요. 드물던 <b>만조 침수</b>가 부쩍 잦아져요.</p>`,
       c:S=>{
         const slr=S.slr/10, cnt=floodCnt(slr);
         return ctl(range("평균 해수면 상승","slr",S.slr,0,10,2,"+"+slr.toFixed(1)+"m","지금 (+0m)","+1.0m"))
           +`<p>표본 만조 30회 가운데 경계 수위(+3.4m)를 넘는 횟수가 <b>${cnt}회</b>예요. ${cnt<=2?"아직은 아주 드문 큰 사리 때만 위험해요.":cnt<=12?"평균이 조금 올랐는데 경계를 넘는 날이 눈에 띄게 늘었어요.":"평범한 만조에도 해안 저지대가 자주 잠겨요."}</p>`;
       },
       r:`해안 방파제와 항구는 수십 년을 쓰므로 앞으로의 해수면 상승 여유를 설계에 미리 더해요.`,
       scene:S=>{
         const slr=S.slr/10, cnt=floodCnt(slr), sample=PEAKS.slice(0,15);
         const B=chart(sample.map(v=>v+slr),{sp:36,w:26,d:54,unit:32,id:"sr",lag:8,tone:i=>sample[i]+slr>3.4?"bad":"acc"});
         const W=[{p:[[-275,30,3.4*32],[275,30,3.4*32]],tone:"bad",over:1}];
         const L=[
           pin("ln",-160,-30,3.4*32,"경계 수위 +3.4m",{dy:-24,tone:"bad"}),
           pin("ct",140,45,3.4*32+24,`초과 ${cnt} / 30회`,{dy:-24,tone:cnt>5?"bad":"sun"})
         ];
         return {B,W,L,V:[[-280,-30,175],[280,45,0]]};
       }}
    ]
  };
})();

// ───────── 3. SETTLE: 메운 땅이 가라앉아요 (7단계) ─────────
const SETTLE=(()=>{
  // 침하량 어림: S = mv(0.0012) * 18 * hf * H (m → cm)
  const setCm=(hf,H)=>Math.round(0.0012*18*hf*H*100);
  // 90% 압밀 시간(년): 수직만 0.848*H^2/2, 모래기둥 간격 s(m)면 수평 거리 s/2 → 약 0.55*(s/2)^2년 어림
  const tVert=H=>0.848*H*H/2;
  const DR=[[0,"없음",42.4],[4,"4m",2.2],[2.5,"2.5m",0.9],[1.5,"1.5m",0.3]];
  const PRE=[["바로 짓기",0,60],["같은 무게",6,18],["더 무겁게",9,3]];
  return {
    id:"settle",title:"메운 땅이 가라앉아요",sub:"바다를 메운 무른 땅에서 물이 빠지며 가라앉는 까닭과 미리 단단히 만드는 법을 알아봐요.",legend:LEG,
    key:"간극수 압밀 침하 유효응력 모래기둥 연직배수 선행재하 부등침하 액상화",
    init:()=>({step:0,tm:0,hf:4,th:8,dr:0,pre:0,hR:8,fix:0}),
    enter:S=>{},
    acts:{},
    goals:[["젖은 스펀지와 물 빠짐",0],["침하량과 시간 계산",2],["모래 기둥과 미리 누르기",3],["한쪽만 가라앉을 때",5],["액상화 막기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["점토 속","흙알 + 빈틈 물",1]];
      if(s===1) return [["물이 받는 몫",(100-S.tm)+"%",0],["흙알이 받는 몫",S.tm+"%",1]];
      if(s===2) return [["최종 침하량",setCm(S.hf,S.th)+"cm",1],["90% 걸리는 시간",tVert(S.th).toFixed(1)+"년",0]];
      if(s===3){ const [,lb,yr]=DR[S.dr]; return [["배수 기둥",lb,0],["90% 걸리는 시간",yr<1?Math.round(yr*12)+"개월":yr.toFixed(1)+"년",1]]; }
      if(s===4){ const [lb,,rem]=PRE[S.pre]; return [["방법",lb,0],["지은 뒤 침하",rem+"cm",1]]; }
      if(s===5){ const sL=setCm(4,4), sR=setCm(4,S.hR), df=sR-sL; return [["양쪽 침하 차",df+"cm",1],["건물 상태",df>20?"기울어짐 위험":df>8?"주의":"안정",df>20?1:0]]; }
      return [["대책",["없음","다짐","자갈 배수"][S.fix],0],["지진 때 땅",S.fix?"버팀":"액상화 위험",1]];
    },
    steps:[
      {n:"젖은 스펀지",k:"개념",h:"무른 흙은 물 머금은 스펀지 같아요",
       b:`<p>바닷속 진흙(점토)은 알갱이 사이 빈틈에 <b>간극수</b>라는 물이 꽉 차 있어요. 젖은 스펀지를 손으로 누르는 것과 같아요.</p><p>진흙 틈은 아주 좁아서 물이 빠져나가는 데 몇 년씩 걸려요.</p>`,
       r:`모래는 틈이 커서 물이 금방 빠지지만, 점토는 알갱이가 아주 작아 물 빠짐이 수만 배 느려요.`,
       scene:()=>{
         const B=[blk("water",-170,-52,0,340,104,116,"acc")];
         const gs=[[-125,30,22],[-68,72,24],[-10,32,20],[48,74,23],[108,34,22],[-112,84,18],[18,86,17],[126,82,19]];
         gs.forEach(([x,z,r],i)=>B.push({...blk("gr"+i,x-r,52,z-r,r*2,4,r*2,"sun"),...WHEEL}));
         const W=[arr([[0,0,192],[0,0,124]],"bad")];
         const L=[
           pin("tp",0,0,194,"위에서 누르는 무게",{dy:-22,tone:"bad"}),
           pin("bt",0,56,8,"파란 틈 = 물(간극수)",{dy:30,tone:"sun"})
         ];
         return {B,W,L,V:[[-170,-52,200],[170,52,-10]]};
       }},
      {n:"물 빠지기",k:"직접 해보기",h:"처음엔 물이 버티고, 나중엔 흙이 버텨요",
       b:`<p>흙을 막 쌓은 직후에는 틈 속 물이 무게를 다 떠받쳐요. 시간이 지나 물이 빠지면서 <b>흙알끼리 맞물려</b> 무게를 넘겨받아요.</p>`,
       c:S=>ctl(range("물이 빠진 정도","tm",S.tm,0,100,10,S.tm+"%","막 쌓음","다 빠짐"))
         +`<p>물 압력은 <b>${100-S.tm}%</b>, 흙알이 버티는 힘은 <b>${S.tm}%</b>예요. ${S.tm<30?"아직 물이 무게를 받아 땅이 무릅니다.":S.tm<80?"물이 빠지며 땅 높이가 서서히 내려가요.":"물이 다 빠져 땅이 단단히 다져졌어요."}</p>`,
       r:`흙알끼리 서로 눌러 버티는 힘을 유효응력이라고 해요. 이 힘이 커질수록 땅이 튼튼해져요.`,
       scene:S=>{
         const drop=S.tm*.36, ch=110-drop;
         const B=[
           blk("base",-220,-55,-20,280,110,20,"dark"),
           blk("clay",-220,-55,0,280,110,ch,"acc"),
           blk("fill",-220,-55,ch,280,110,44,"sun"),
           part("bar","bw",140,0,{w:54,d:50,h:6+(100-S.tm)*1.3,m:"acc",grow:1}),
           part("bar","bs",250,0,{w:54,d:50,h:6+S.tm*1.3,m:"sun",grow:1})
         ];
         const W=[
           {p:[[-220,57,154],[60,57,154]],tone:"mute",over:1},
           ...(S.tm>0&&S.tm<100?[-160,-80,0].map(x=>arr([[x,57,ch*.6],[x,57,ch+12]],"acc")):[])
         ];
         const L=[
           pin("cl",-80,-45,ch+44,`내려앉음 ${Math.round(drop)}cm`,{dy:-24,tone:"sun"}),
           above(B[3],`물 ${100-S.tm}%`,{tone:"mute"}),
           under(B[4],`흙알 ${S.tm}%`,{tone:"sun"})
         ];
         return {B,W,L,V:[[-220,-55,190],[280,65,-20]]};
       }},
      {n:"얼마나, 언제",k:"직접 해보기",h:"흙을 높이 쌓을수록 더 내려가요",
       b:`<p>쌓는 흙이 무거울수록, 점토가 두꺼울수록 침하량이 커져요. 시간도 <b>제곱</b>으로 늘어요.</p>`,
       c:S=>ctl(sl(S,"hf","쌓는 흙 높이",2,6,"m")+sl(S,"th","점토 두께",4,10,"m",2))
         +`<p>어림 침하 <b>${setCm(S.hf,S.th)}cm</b>, 90%까지 <b>${tVert(S.th).toFixed(1)}년</b> 걸려요.</p>`,
       r:`간척지나 공항 부지는 침하가 1~2m를 넘기도 해 미리 줄이는 공사를 해요.`,
       scene:S=>{
         const cm=setCm(S.hf,S.th), H=S.th*12, FH=S.hf*9, drop=Math.min(H*.45,cm*.35);
         const B=[
           blk("base",-200,-55,-20,400,110,20,"dark"),
           blk("clay",-200,-55,0,400,110,H-drop,"acc"),
           blk("fill",-200,-55,H-drop,400,110,FH,"sun")
         ];
         const W=[
           {p:[[-200,57,H+FH],[200,57,H+FH]],tone:"bad",over:1},
           arr([[0,57,H+FH],[0,57,H+FH-drop]],"bad")
         ];
         const L=[
           pin("org",-120,-45,H+FH,"처음 높이",{dy:-24,tone:"mute"}),
           pin("dr",70,57,H+FH-drop/2,`약 ${cm}cm 침하`,{dy:-28,tone:"bad"})
         ];
         return {B,W,L,V:[[-200,-55,205],[200,55,-20]]};
       }},
      {n:"모래 기둥",k:"직접 해보기",h:"모래 기둥을 박아 옆으로 물을 빼요",
       b:`<p>10m 점토를 위로만 빼면 40년 넘게 걸려요. 촘촘히 <b>모래 기둥</b>(또는 배수띠)을 박아 물이 옆으로 금방 빠지게 해요.</p>`,
       c:S=>{
         const [sp,,yr]=DR[S.dr];
         return ctl(picks("배수 기둥 배치","dr",DR.map(x=>x[1]),S.dr))
           +`<p>${sp?`물이 옆 기둥까지 최대 ${(sp/2).toFixed(2)}m만 가면 돼요. 90% 압밀 시간이 <b>${yr<1?Math.round(yr*12)+"개월":yr.toFixed(1)+"년"}</b>로 확 줄어요.`:`기둥이 없으면 10m를 위로 가야 해서 <b>42.4년</b>이나 걸려요.`}</p>`;
       },
       r:`요즘은 모래 대신 납작한 플라스틱 배수띠(PBD)를 기계로 빠르게 꽂는 방법을 많이 써요.`,
       scene:S=>{
         const [sp,,yr]=DR[S.dr], cnt=S.dr===0?0:S.dr===1?3:S.dr===2?5:7;
         const B=[
           blk("base",-210,-55,-20,420,110,20,"dark"),
           blk("clay",-210,-55,0,420,110,120,"acc"),
           blk("mat",-210,-55,120,420,110,18,"sun")
         ];
         const W=[];
         if(!cnt){
           for(const x of [-120,0,120]) W.push(arr([[x,58,12],[x,58,126]],"bad"));
         }else{
           const xs=seq(cnt,i=>-170+340*i/(cnt-1));
           xs.forEach((x,i)=>{
             B.push(blk("sd"+i,x-7,46,0,14,12,120,"sun"));
             if(i<cnt-1){
               const m=(x+xs[i+1])/2;
               W.push(arr([[m,60,60],[x+8,60,60]],"sun"),arr([[m,60,60],[xs[i+1]-8,60,60]],"sun"));
             }
           });
         }
         const L=[
           pin("tm",0,-45,138,yr<1?`약 ${Math.round(yr*12)}개월`:`약 ${yr.toFixed(1)}년`,{dy:-28,tone:cnt?"ok":"bad"}),
           pin("bs",0,58,0,cnt?"옆으로 짧은 물길":"위로 긴 물길 10m",{dy:30,tone:"mute"})
         ];
         return {B,W,L,V:[[-210,-55,180],[210,55,-20]]};
       }},
      {n:"미리 누르기",k:"직접 해보기",h:"건물 짓기 전에 미리 흙을 쌓아 둬요",
       b:`<p>건물을 올린 뒤 땅이 내려가면 관이 끊어지고 바닥이 깨져요. 그래서 미리 흙을 높이 쌓아 <b>가라앉을 만큼 먼저 빼내요</b>.</p>`,
       c:S=>{
         const [,ext,rem]=PRE[S.pre];
         return ctl(picks("미리 누르는 방법","pre",PRE.map(x=>x[0]),S.pre))
           +`<p>${["미리 누르지 않으면 건물을 지은 뒤 <b>60cm</b>가 내려가요.","건물과 같은 무게를 미리 쌓아 두면 남은 침하가 <b>18cm</b>로 줄어요.","건물보다 더 무겁게 쌓아 두었다 걷어 내면 지은 뒤 침하가 <b>3cm</b>뿐이에요."][S.pre]}</p>`;
       },
       r:`이 방법을 선행재하(프리로드)라고 해요. 모래 기둥과 함께 쓰면 몇 달 만에 땅을 다질 수 있어요.`,
       scene:S=>{
         const [,ext,rem]=PRE[S.pre];
         const B=[
           blk("base",-240,-55,-20,280,110,20,"dark"),
           blk("clay",-240,-55,0,280,110,80,"acc"),
           ...(ext?[prism("mound",[[-220,80],[-180,80+ext*9],[-20,80+ext*9],[20,80]],{y:-45,t:90,tone:"sun"})]:[part("tower","tw",-100,0,{z:80,w:78,d:70,h:96,st:"off"})]),
           part("bar","rm",190,0,{w:76,d:68,h:10+rem*2.4,m:rem>30?"bad":rem>10?"sun":"green",grow:1})
         ];
         const W=ext?[arr([[-100,0,80+ext*9+42],[-100,0,80+ext*9+4]],"sun")]:[];
         const L=[
           pin("st",-100,-45,ext?80+ext*9+46:176,ext?`미리 쌓은 흙 (${S.pre===2?"여분 추가":"목표 무게"})`:"바로 건물 짓기",{dy:-22,tone:ext?"sun":"bad"}),
           above(B.at(-1),`지은 뒤 침하 ${rem}cm`,{tone:rem>30?"bad":rem>10?"sun":"ok"})
         ];
         return {B,W,L,V:[[-240,-55,205],[250,55,-20]]};
       }},
      {n:"한쪽만 푹",k:"직접 해보기",h:"양쪽 침하량이 다르면 건물이 기울어요",
       b:`<p>땅 전체가 고르게 내려가는 것보다 <b>한쪽만 더 가라앉는 일</b>(부등침하)이 훨씬 위험해요. 벽에 금이 가고 문이 안 닫혀요.</p>`,
       c:S=>{
         const sL=setCm(4,4), sR=setCm(4,S.hR), df=sR-sL;
         return ctl(sl(S,"hR","오른쪽 점토 두께 (왼쪽 4m 고정)",4,12,"m",2))
           +`<p>왼쪽은 ${sL}cm, 오른쪽은 ${sR}cm 내려가 차이가 <b>${df}cm</b>예요. ${df===0?"양쪽이 같아 건물이 수평을 지켜요.":df<=15?"약간 기울 수 있어 기초를 단단히 이어야 해요.":"한쪽이 크게 처져 <b>기울고 갈라질 위험</b>이 커요."}</p>`;
       },
       r:`옛 해안선 경계처럼 점토 두께가 급히 바뀌는 자리에서는 단단한 바위까지 말뚝을 박아 받치기도 해요.`,
       scene:S=>{
         const sL=setCm(4,4), sR=setCm(4,S.hR), df=sR-sL;
         const zL=120-4*8, zR=120-S.hR*8, dL=sL*.25, dR=sR*.25;
         const B=[
           prism("rock",[[-220,-20],[220,-20],[220,zR],[-220,zL]],{y:-55,t:110,tone:"dark"}),
           prism("clay",[[-220,zL],[220,zR],[220,120-dR],[-220,120-dL]],{y:-55,t:110,tone:"acc"}),
           prism("bldg",[[-90,120-dL*.9],[90,120-dR*.9],[90,206-dR*.9],[-90,206-dL*.9]],{y:-36,t:72,tone:df>20?"bad":df>8?"sun":""})
         ];
         const W=[
           arr([[-150,58,120],[-150,58,120-dL-6]],"sun"),
           arr([[150,58,120],[150,58,120-dR-6]],df>20?"bad":"sun")
         ];
         const L=[
           pin("l",-165,58,0,`왼쪽 ${sL}cm`,{dy:30,tone:"mute"}),
           pin("r",165,58,0,`오른쪽 ${sR}cm`,{dy:30,tone:df>20?"bad":"sun"}),
           pin("b",10,-35,212,df>20?`차이 ${df}cm 기울어짐!`:df?`차이 ${df}cm`:"수평 유지",{dy:-26,tone:df>20?"bad":df?"sun":"ok"})
         ];
         return {B,W,L,V:[[-220,-55,220],[220,55,-20]]};
       }},
      {n:"액상화 막기",k:"직접 해보기",h:"흔들릴 때 솟는 액상화를 막아요",
       b:`<p>물 찬 느슨한 모래가 흔들리면 땅이 죽처럼 흐르는 <b>액상화</b>가 생겨요. 지진 원리는 지구와 우주 앱에 있어요.</p>`,
       c:S=>ctl(picks("지반 대책","fix",["그대로","진동 다짐","자갈 기둥"],S.fix))
         +`<p>${["모래알이 물에 떠서 건물이 기울고 모래물이 솟아요.","강하게 다져 빈틈을 줄이면 물 압력이 덜 올라요.","자갈 기둥으로 솟는 물 압력을 바로 빼내요."][S.fix]}</p>`,
       r:`바다를 모래로 메운 항구와 매립지는 짓기 전에 다짐과 배수 대책을 세워요.`,
       scene:S=>{
         const bad=S.fix===0;
         const B=[
           blk("base",-220,-55,-20,440,110,20,"dark"),
           blk("sand",-220,-55,0,440,110,96,S.fix===1?"sun":"acc"),
           part("tower","tw",0,0,{z:bad?64:96,w:88,d:76,h:106,st:bad?"off":"ok",m:bad?"bad":"white"})
         ];
         const W=[];
         if(bad){
           for(const x of [-150,-90,90,150]) W.push(arr([[x,58,24],[x,58,118]],"bad"));
         }else if(S.fix===1){
           for(const x of [-140,140]) W.push(arr([[x,0,152],[x,0,102]],"sun"));
         }else{
           for(const x of [-150,-95,95,150]){
             B.push(blk("gr"+x,x-9,44,0,18,14,96,"dark"));
             W.push(arr([[x,60,30],[x,60,94]],"acc"));
           }
         }
         const L=[
           pin("tw",0,-40,bad?172:204,bad?"건물 가라앉음!":S.fix===1?"빽빽한 모래 안전":"압력 즉시 배출",{dy:-22,tone:bad?"bad":"ok"}),
           pin("bt",0,58,0,bad?"물 압력 급상승":S.fix===1?"빈틈을 줄였어요":"자갈 기둥 배수",{dy:30,tone:"mute"})
         ];
         return {B,W,L,V:[[-220,-55,215],[220,55,-20]]};
       }}
    ]
  };
})();

// ───────── 4. BREAKW: 방파제와 항구 (7단계) ─────────
const BREAKW=(()=>{
  // 허드슨 어림: 파고 H(m)에 따른 콘크리트 블록 1개 무게 ≈ 0.2 * H^3 (톤)
  const blkTon=h=>0.2*h*h*h;
  // 입구 폭에 따른 항구 안쪽 파고 비율 어림
  const passK=gap=>Math.min(0.85,0.12+0.42*(gap/100));
  const KINDS=[
    ["경사형","돌을 비스듬히 쌓아요. 얕은 바다에 잘 맞고 파도를 비탈에서 부숴요."],
    ["벽형","큰 콘크리트 상자(케이슨)를 세워요. 깊은 바다에서 재료가 덜 들어요."],
    ["블록형","벽 앞에 소파블록을 쌓아요. 충격과 반사파를 함께 줄여 줘요."]
  ];
  const DIRS=[
    ["정면",0.82,"파도가 입구로 바로 들어와 항구 안이 거칠어요."],
    ["옆으로",0.34,"바깥 팔이 주 파도를 가로막아 안쪽이 훨씬 잔잔해요."],
    ["엇갈린 팔",0.18,"두 팔이 겹쳐 입구를 감싸므로 작은 물결만 남아요."]
  ];
  const DMGS=[
    ["멀쩡함","블록이 고르게 맞물려 파도를 잘 막고 있어요."],
    ["블록 밀려남","큰 파도에 블록이 빠져나가 빈자리가 생겼어요. 벽이 직접 얻어맞아요."],
    ["바닥 패임","아래 모래가 쓸려 블록이 기울었어요. 돌을 채워 발밑을 보강해야 해요."]
  ];
  return {
    id:"breakw",title:"방파제와 항구",sub:"거친 파도를 막아 배가 안전하게 쉬는 항구를 만드는 방파제의 모양과 배치를 알아봐요.",legend:LEG,
    key:"방파제 경사제 직립제 케이슨 테트라포드 소파블록 회절 정온도 허드슨 표사",
    init:()=>({step:0,kind:0,dir:1,gap:80,outH:3,bh:4,yr:5,dmg:0}),
    enter:S=>{},
    acts:{},
    goals:[["방파제 세 가지 모양",0],["파도 에너지 줄이기",1],["입구 방향과 안쪽 잔잔함",2],["블록 무게와 세제곱",4],["모래 이동과 보수 점검",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방파제 종류",KINDS[S.kind][0],1]];
      if(s===1) return [["매끈한 벽","소산 약 15%",0],["블록 쌓기","소산 약 75%",1]];
      if(s===2) return [["입구 배치",DIRS[S.dir][0],0],["안쪽 남은 파고",Math.round(DIRS[S.dir][1]*100)+"%",1]];
      if(s===3){ const hi=S.outH*passK(S.gap); return [["안쪽 파고",hi.toFixed(2)+"m",1],["하역 작업",hi<=0.8?"가능":"어려움",hi<=0.8?0:1]]; }
      if(s===4) return [["설계 파고",S.bh+"m",0],["블록 1개 무게",blkTon(S.bh).toFixed(1)+"톤",1]];
      if(s===5) return [["지나간 시간",S.yr+"년",0],["변화",S.yr?`위쪽 +${S.yr*4}m / 아래쪽 −${S.yr*3}m`:"변화 전",1]];
      return [["점검 결과",DMGS[S.dmg][0],1]];
    },
    steps:[
      {n:"세 가지 모양",k:"직접 해보기",h:"바다 깊이에 따라 방파제 모양이 달라요",
       b:`<p>방파제는 바다 깊이와 바닥 상태에 맞춰 <b>경사형·벽형·블록형</b> 가운데 골라 지어요.</p>`,
       c:S=>ctl(picks("모양 고르기","kind",KINDS.map(x=>x[0]),S.kind))+`<p>${KINDS[S.kind][1]}</p>`,
       r:`실제 항구에서는 바다 쪽 깊은 구간은 케이슨 벽형, 파도가 거친 꺾임 구간은 블록형으로 섞어 쓰기도 해요.`,
       scene:S=>{
         const B=[
           blk("bed",-230,-55,-20,460,110,20,"dark"),
           prism("sea",[[-230,0],...wavePoly(-230,-40,68,12,1.6),[-40,0]],{y:-55,t:110,tone:"acc"}),
           blk("in",40,-55,0,190,110,64,"acc")
         ];
         if(S.kind===0){
           B.push(prism("slp",[[-75,0],[-18,108],[18,108],[75,0]],{y:-55,t:110,tone:"dark"}),blk("cap",-18,-55,108,36,110,16,"sun"));
         }else if(S.kind===1){
           B.push(blk("rub",-55,-55,0,110,110,24,"dark"),blk("cai",-34,-55,24,68,110,104,"sun"));
         }else{
           B.push(blk("rub",-65,-55,0,130,110,24,"dark"),blk("cai",-24,-55,24,64,110,104,"sun"));
           for(let i=0;i<2;i++) B.push(part("civil4Tetrapod","tp"+i,-54,-24+i*48,{z:24+i*18,w:48,d:48,h:44}));
         }
         const L=[
           pin("k",0,-45,134,KINDS[S.kind][0],{dy:-24,tone:"sun"}),
           pin("s",-155,45,68,"바깥 파도",{dy:-24,tone:"mute"}),
           pin("i",155,45,64,"항구 안",{dy:-24,tone:"ok"})
         ];
         return {B,W:[arr([[-190,0,104],[-90,0,104]],"solid")],L,V:[[-230,-55,165],[230,55,-20]]};
       }},
      {n:"힘 빼기",k:"개념",h:"빈틈이 많을수록 파도 에너지를 잘 삼켜요",
       b:`<p>매끈한 벽은 파도를 그대로 튕겨 내어 앞바다가 더 거칠어져요. 네 다리 <b>소파블록(테트라포드)</b>은 구멍 사이로 물살을 부딪치게 해 에너지를 줄여요.</p>`,
       r:`블록이 서로 맞물리면서도 빈틈이 약 50% 남기 때문에 물결이 틈에서 소용돌이치며 힘을 잃어요.`,
       scene:()=>{
         const w1=part("bar","r1",-170,-35,{w:62,d:54,h:15,m:"bad",grow:1}),
               w2=part("bar","r2",0,-35,{w:62,d:54,h:65,m:"sun",grow:1}),
               w3=part("bar","r3",170,-35,{w:62,d:54,h:75,m:"green",grow:1});
         const t1=blk("s1",-200,55,0,60,52,66,"sun"),
               t2=prism("s2",[[-40,0],[-10,58],[10,58],[40,0]],{y:55,t:52,tone:"dark"}),
               t3=part("civil4Tetrapod","s3",170,82,{w:64,d:64,h:58});
         const L=[
           above(w1,"소산 15%",{tone:"bad"}),above(w2,"소산 65%",{tone:"sun"}),above(w3,"소산 75%",{tone:"ok"}),
           under(t1,"매끈한 벽",{dy:46}),{id:"u2",x:0,y:81,z:0,dy:48,text:"돌 경사",tone:"mute"},under(t3,"소파블록",{dy:44})
         ];
         return {B:[w1,w2,w3,t1,t2,t3],L,V:[[-220,-50,140],[220,120,0]]};
       }},
      {n:"입구 방향",k:"직접 해보기",h:"파도가 바로 들어오지 않게 입구를 돌려요",
       b:`<p>배가 드나드는 입구를 파도가 오는 정면에 두면 항구 안까지 흔들려요. 방파제 팔을 돌려 <b>파도를 옆으로 비켜</b> 받아요.</p>`,
       c:S=>ctl(picks("항구 입구 배치","dir",DIRS.map(x=>x[0]),S.dir))
         +`<p>안쪽 남은 파고는 바깥의 약 <b>${Math.round(DIRS[S.dir][1]*100)}%</b>예요. ${DIRS[S.dir][2]}</p>`,
       r:`입구가 너무 꺾여 있으면 큰 배가 돌기 어려우므로, 잔잔함과 배 조종의 편함을 함께 맞춰요.`,
       scene:S=>{
         const k=DIRS[S.dir][1], calm=k<=0.4;
         const B=[
           blk("sea",-240,-150,0,480,300,14,"acc"),
           blk("land",150,-150,14,90,300,36,"sun"),
           part("civil4Ship","sh",75,10,{z:14,w:88,d:40,h:50,st:calm?"ok":"bad"})
         ];
         if(S.dir===0){
           B.push(blk("arm1",-50,-150,14,34,95,46,"dark"),blk("arm2",-50,55,14,34,95,46,"dark"));
         }else if(S.dir===1){
           B.push(blk("arm1",-65,-150,14,34,215,46,"dark"),blk("arm2",-65,120,14,120,30,46,"dark"));
         }else{
           B.push(blk("arm1",-95,-150,14,34,225,46,"dark"),blk("arm2",-25,10,14,34,140,46,"dark"));
         }
         const W=[
           arr([[-220,-75,30],[-115,-75,30]],"bad"),
           arr([[-220,0,30],[-115,0,30]],"bad"),
           arr([[-220,75,30],[-115,75,30]],"bad")
         ];
         if(S.dir===0) W.push(arr([[-65,0,30],[25,0,30]],"bad"));
         else W.push(arr([[-65,95,30],[20,75,30]],"sun"));
         const L=[
           pin("in",-175,-120,38,"바깥 파도 방향",{dy:-22,tone:"bad"}),
           pin("hb",85,-95,68,`안쪽 ${Math.round(k*100)}%`,{dy:-24,tone:calm?"ok":"bad"})
         ];
         return {B,W,L,V:[[-240,-150,90],[240,150,0]]};
       }},
      {n:"항구 안쪽",k:"직접 해보기",h:"입구가 좁을수록 안쪽이 잔잔해요",
       b:`<p>파도는 좁은 틈을 지나며 퍼져(<b>회절</b>) 낮아져요. 안쪽이 잔잔해야 짐을 옮겨요.</p>`,
       c:S=>{
         const hi=S.outH*passK(S.gap), ok=hi<=0.8;
         return ctl(sl(S,"gap","입구 폭",40,160,"m",20)+sl(S,"outH","바깥 파고",2,5,"m"))
           +`<p>안쪽 파고는 약 <b>${hi.toFixed(2)}m</b>예요. ${ok?"0.8m 이하라 <b>하역할 수 있어요.</b>":"흔들려 하역 작업이 어려워요."}</p>`;
       },
       r:`항구 안의 잔잔함을 정온도라 해요. 배가 돌 폭은 지키면서 파고만 낮춰요.`,
       scene:S=>{
         const hi=S.outH*passK(S.gap), ok=hi<=0.8, gh=S.gap*.75;
         const B=[
           blk("sea",-230,-140,0,460,280,14,"acc"),
           blk("armT",-40,-140,14,32,140-gh/2,44,"dark"),
           blk("armB",-40,gh/2,14,32,140-gh/2,44,"dark"),
           blk("quay",170,-140,14,60,280,38,"sun"),
           part("civil4Ship","sh",90,0,{z:14,w:92,d:42,h:52,st:ok?"ok":"bad"})
         ];
         const W=[
           arr([[-195,0,30],[-55,0,30]],"bad"),
           arr([[-5,0,30],[50,-55,30]],ok?"sun":"bad"),
           arr([[-5,0,30],[50,55,30]],ok?"sun":"bad")
         ];
         const L=[
           pin("gp",-24,-140,58,`입구 ${S.gap}m`,{dy:-24,tone:"sun"}),
           pin("sh",95,75,68,`안쪽 ${hi.toFixed(2)}m`,{dy:-22,tone:ok?"ok":"bad"})
         ];
         return {B,W,L,V:[[-230,-140,95],[230,140,0]]};
       }},
      {n:"블록 무게",k:"직접 해보기",h:"파고가 두 배면 블록 무게는 여덟 배예요",
       b:`<p>방파제를 덮는 블록은 파도에 밀리지 않을 만큼 무거워야 해요. 필요한 무게는 파고의 <b>세제곱</b>에 비례해요.</p>`,
       c:S=>{
         const w=blkTon(S.bh);
         return ctl(sl(S,"bh","설계 파고",2,6,"m",1))
           +`<p>파고 ${S.bh}m를 버티려면 블록 1개가 약 <b>${w.toFixed(1)}톤</b>이어야 해요. ${S.bh>=5?"승용차 수십 대 무게라 거대한 해상 크레인으로 옮겨요.":"파고 2m(1.6톤)와 4m(12.8톤)를 견줘 보세요. 정확히 8배예요."}</p>`;
       },
       r:`허드슨 공식이라고 해요. 파도가 커질수록 무게가 급격히 늘어 콘크리트 블록 크기도 집채만 해져요.`,
       scene:S=>{
         const w=blkTon(S.bh), sc=0.65+S.bh*.16;
         const tp=part("civil4Tetrapod","tp",-100,0,{w:Math.round(64*sc),d:Math.round(64*sc),h:Math.round(58*sc),m:S.bh>=5?"sun":"steel"});
         const bar=part("bar","wt",160,0,{w:76,d:68,h:10+w*3.4,m:S.bh>=5?"bad":"acc",grow:1});
         const L=[
           under(tp,`파고 ${S.bh}m 블록`),
           above(bar,`${w.toFixed(1)}톤`,{tone:S.bh>=5?"bad":"sun"})
         ];
         return {B:[tp,bar],L,V:[[-170,-70,185],[220,70,0]]};
       }},
      {n:"쌓이는 모래",k:"직접 해보기",h:"방파제 한쪽엔 모래가 쌓이고 반대쪽은 깎여요",
       b:`<p>비스듬히 오는 파도는 해안을 따라 모래를 계속 옮겨요. 방파제가 그 길을 막으면 <b>위쪽엔 모래가 쌓이고 아래쪽은 깎여요</b>.</p>`,
       c:S=>ctl(sl(S,"yr","방파제를 세운 뒤",0,10,"년"))
         +`<p>${S.yr?`${S.yr}년이 지나 위쪽 해변은 약 <b>${S.yr*4}m 넓어졌지만</b>, 아래쪽 해변은 모래 공급이 끊겨 <b>${S.yr*3}m 깎였어요.</b>`:"막 세웠을 때는 양쪽 해변 폭이 같아요. 슬라이더로 시간을 보내 보세요."}</p>`,
       r:`이 흐름을 연안 표사라고 해요. 아래쪽 해변을 지키려고 쌓인 모래를 퍼 옮기거나 잠수 방파제를 두기도 해요.`,
       scene:S=>{
         const add=S.yr*6, cut=S.yr*4.5;
         const B=[
           blk("sea",-230,-145,0,460,290,14,"acc"),
           // 위쪽(-y) 해변: 모래 퇴적
           prism("upB",[[90,-145],[230,-145],[230,-12],[90-add,-12]],{axis:"z",z:14,t:24,tone:"sun"}),
           // 아래쪽(+y) 해변: 모래 침식
           prism("dnB",[[90+cut,12],[230,12],[230,145],[90,145]],{axis:"z",z:14,t:24,tone:S.yr>5?"bad":"sun"}),
           // 돌출 방파제
           blk("jet",-45,-12,14,160,24,42,"dark")
         ];
         const W=[
           arr([[-140,-115,32],[-140,105,32]],"sun"),
           arr([[40,-105,40],[40,-30,40]],"sun")
         ];
         const L=[
           pin("dr",-160,-20,42,"모래 이동 방향",{dy:-24,tone:"sun"}),
           pin("up",145,-95,46,S.yr?`모래 쌓임 (+${S.yr*4}m)`:"위쪽 해변",{dy:-22,tone:"ok"}),
           pin("dn",145,95,46,S.yr?`모래 깎임 (−${S.yr*3}m)`:"아래쪽 해변",{dy:24,tone:S.yr>4?"bad":"mute"})
         ];
         return {B,W,L,V:[[-230,-145,85],[230,145,0]]};
       }},
      {n:"점검과 보수",k:"직접 해보기",h:"태풍이 지나가면 빈자리부터 살펴요",
       b:`<p>방파제는 한 번 짓고 끝이 아니에요. 태풍이 지나간 뒤 블록이 <b>밀려나거나 깨진 곳</b>을 빨리 채워야 연쇄 붕괴를 막아요.</p>`,
       c:S=>ctl(picks("점검 상태","dmg",DMGS.map(x=>x[0]),S.dmg))+`<p>${DMGS[S.dmg][1]}</p>`,
       r:`물 위는 드론 사진으로, 물속은 음파 탐지와 잠수부로 정기 점검해 빈자리에 새 블록을 채워 넣어요.`,
       scene:S=>{
         const B=[
           blk("bed",-220,-55,-20,440,110,20,"dark"),
           blk("sea",-220,-55,0,180,110,56,"acc"),
           blk("wall",-20,-55,0,80,110,118,S.dmg?"bad":"sun"),
           blk("in",60,-55,0,160,110,56,"acc"),
           part("civil4Tetrapod","t0",-64,-24,{z:S.dmg===2?0:16,w:54,d:54,h:50,st:S.dmg===2?"bad":"ok",crk:S.dmg===2?1:0}),
           part("civil4Tetrapod","t1",S.dmg===1?-128:-64,26,{z:16,w:54,d:54,h:50,st:S.dmg===1?"bad":"ok",crk:S.dmg===1?1:0})
         ];
         const W=S.dmg===1?[arr([[-70,26,56],[-115,26,56]],"bad")]:S.dmg===2?[arr([[-64,-24,20],[-64,-24,-8]],"bad")]:[];
         const L=[
           pin("st",-135,48,86,DMGS[S.dmg][0],{dy:-26,tone:S.dmg?"bad":"ok"}),
           pin("wl",40,-55,118,"방파제 본체",{dy:-26,tone:"mute"})
         ];
         return {B,W,L,V:[[-220,-55,160],[220,55,-20]]};
       }}
    ]
  };
})();

// ───────── 5. MONITOR: 재면서 지키기 (7단계) ─────────
const MONITOR=(()=>{
  const SENS=[
    ["기울기","경사계로 벽이나 비탈이 몇 도 기울었는지 재요. 땅이 밀리면 가장 먼저 움직여요."],
    ["변형","변형계로 콘크리트·철근의 늘어남을 재요. 보이지 않는 속 힘을 알려 줘요."],
    ["수위·수압","수위계로 댐 수위나 땅속 물 압력을 재요. 비 뒤 위험이 커지는 때를 잡아요."]
  ];
  // 30일 표본: 정상 24일(평균 2.0±잡음), 진짜 이상 6일(5.4~8.2mm)
  const DAYS=(()=>{
    const r=rng(77), badSet=new Set([5,11,17,22,26,28]);
    return seq(30,i=>({
      real:badSet.has(i),
      val:badSet.has(i)?5.2+r()*3.1:1.1+r()*2.6
    }));
  })();
  const evalCut=cut=>{
    let fa=0, ms=0;
    for(const d of DAYS){ if(d.val>=cut&&!d.real) fa++; if(d.val<cut&&d.real) ms++; }
    return {fa,ms};
  };
  // 36개월 기록: 계절 변동(±2.2mm) + 서서히 커지는 침하(월 +0.25mm)
  const TREND=seq(36,m=>3+2.1*Math.sin(m*Math.PI/6)+m*0.26);
  const CYC=[["매일 자동",0.5,"아주 빠름"],["한 달마다",15,"보통"],["1년마다",180,"느림"]];
  const SITES=[
    ["1장 댐","물이 미는 힘","무게·양쪽 암반","수위·누수량"],
    ["2장 비탈","흙 무게·물 압력","마찰·둥근 아치","기울기·변위"],
    ["3장 콘크리트","하중·바닷물 염분","시멘트·철근","균열·철근 부식"],
    ["4장 바다","파도·조수·침하","블록 무게·배수","파고·침하·이탈"]
  ];
  return {
    id:"monitor",title:"재면서 지키기",sub:"구조물을 지은 뒤에도 기울기·변형·수위를 재며 이상 징후를 일찍 잡아내요.",legend:LEG,
    key:"계측 경사계 변형계 수위계 초기값 임계값 오경보 미탐지 추세 점검 주기",
    init:()=>({step:0,sens:0,mon:12,base:1,thr:6,cut:4.5,span:2,cyc:0,fast:1,site:3}),
    enter:S=>{},
    acts:{},
    goals:[["무엇을 재며 살피나",0],["처음 값과 비교하기",1],["기준값과 오경보",2],["오래 보는 기록과 주기",4],["댐부터 바다까지 한눈에",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["계측기",SENS[S.sens][0],1]];
      if(s===1){ const d=+(S.mon*0.35).toFixed(1); return [["초기값","12.0mm",0],[S.base?"변화량":"현재값",S.base?"+"+d+"mm":(12+d).toFixed(1)+"mm",1]]; }
      if(s===2){ const v=6.5, al=v>=S.thr; return [["현재 기울기",v+"mm",0],["경보 기준",S.thr+"mm",0],["알림",al?"경보 울림":"정상",al?1:0]]; }
      if(s===3){ const {fa,ms}=evalCut(S.cut); return [["오경보(거짓)",fa+"회",fa?1:0],["놓친 이상",ms+"회",ms?1:0]]; }
      if(s===4){ const n=[3,12,36][S.span]; return [["본 기간",["최근 3달","1년","3년"][S.span],0],["변화 추세",S.span===2?"꾸준히 증가!":"계절에 가려짐",1]]; }
      if(s===5){ const ok=!(S.fast&&S.cyc>0); return [["점검 간격",CYC[S.cyc][0],0],["대응",ok?"제때 발견":"늦을 위험",ok?0:1]]; }
      return [["분야",SITES[S.site][0],0],["재는 값",SITES[S.site][3],1]];
    },
    steps:[
      {n:"무엇을 재나",k:"직접 해보기",h:"눈에 안 보이는 작은 움직임을 재요",
       b:`<p>큰 구조물은 무너지기 전에 아주 조금씩 먼저 움직여요. <b>기울기·변형·수위</b> 센서를 달아 변화를 숫자로 읽어요.</p>`,
       c:S=>ctl(picks("계측기 고르기","sens",SENS.map(x=>x[0]),S.sens))+`<p>${SENS[S.sens][1]}</p>`,
       r:`계측은 구조물의 건강검진이에요. 눈에 금이 보이기 전에 미리 알아채는 게 목표예요.`,
       scene:S=>{
         const vals=[[0.2,0.3,0.45,0.6,0.72],[0.3,0.35,0.42,0.5,0.58],[0.2,0.55,0.8,0.65,0.4]][S.sens];
         const B=[
           blk("wall",-210,-55,0,120,110,128,"sun"),
           blk("sea",-280,-55,0,70,110,76,"acc"),
           part("civil4Gauge","gg",-95,0,{z:128,w:50,d:50,h:96,lv:vals.at(-1)}),
           part("monitor","mn",165,0,{w:148,d:62,h:122,data:vals})
         ];
         const W=[{...link(B[2],B[3],{z:90}),flow:go2(1.4,"acc",2)}];
         const L=[
           pin("g",-95,-45,226,SENS[S.sens][0],{dy:-22,tone:"sun"}),
           under(B[3],"상황실 화면")
         ];
         return {B,W,L,V:[[-280,-55,230],[250,60,0]]};
       }},
      {n:"처음과 비교",k:"직접 해보기",h:"처음 값과의 차이가 중요해요",
       b:`<p>지은 직후의 <b>초기값</b>(12.0mm)을 빼야 진짜 얼마나 움직였는지 알 수 있어요.</p>`,
       c:S=>{
         const d=+(S.mon*0.35).toFixed(1);
         return ctl(picks("보기 방식","base",["현재 눈금","초기값 빼기"],S.base)+GAP+sl(S,"mon","지은 뒤",0,24,"개월",3))
           +`<p>${S.base?`초기값을 빼니 <b>+${d}mm</b> 움직임이 보여요.`:`눈금이 ${(12+d).toFixed(1)}mm라 변화를 알기 어려워요.`}</p>`;
       },
       r:`새 구조물은 문을 열기 전에 초기값을 꼭 기록해 둬요.`,
       scene:S=>{
         const d=+(S.mon*0.35).toFixed(1);
         const b0=part("bar","b0",-185,0,{w:72,d:64,h:12*9,m:"steel",grow:1}),
               b1=part("bar","b1",0,0,{w:72,d:64,h:(12+d)*9,m:d>5?"bad":"acc",grow:1}),
               bd=part("bar","bd",185,0,{w:72,d:64,h:Math.max(6,d*16),m:d>5?"bad":"sun",grow:1});
         const B=S.base?[b0,b1,bd]:[b1];
         const L=S.base
           ?[under(b0,"초기 12.0mm",{tone:"mute"}),above(b1,`현재 ${(12+d).toFixed(1)}mm`),under(bd,`변화 +${d}mm`,{tone:d>5?"bad":"sun"})]
           :[above(b1,`눈금 ${(12+d).toFixed(1)}mm`,{tone:"sun"})];
         return {B,L,V:[[-230,-50,195],[240,50,0]]};
       }},
      {n:"경보 기준",k:"직접 해보기",h:"기준값을 넘으면 자동으로 알려요",
       b:`<p>변화가 정해 둔 <b>임계값(경보 기준)</b>을 넘으면 상황실에 알림이 울려요. 보통 주의·경계·위험 세 단계로 나눠요.</p>`,
       c:S=>{
         const cur=6.5, al=cur>=S.thr;
         return ctl(sl(S,"thr","경보 기준값",2,10,"mm",0.5))
           +`<p>지금 변위는 <b>6.5mm</b>예요. 기준이 ${S.thr.toFixed(1)}mm이므로 ${al?"<b>경보가 울려</b> 현장 점검과 통제를 시작해요.":"아직 기준 아래라 <b>정상 감시</b>를 이어가요."}</p>`;
       },
       r:`단계를 나눠 두면 주의 때는 자주 살펴보고, 위험 때는 미리 사람과 차량을 대피시킬 시간을 벌어요.`,
       scene:S=>{
         const cur=6.5, al=cur>=S.thr;
         const g=part("civil4Gauge","gg",-215,0,{w:58,d:58,h:118,st:al?"bad":"ok",lv:cur/10});
         const br=part("bar","vl",0,0,{w:76,d:68,h:cur*18,m:al?"bad":"acc",grow:1});
         const bk=part("breaker","al",215,0,{w:74,d:44,h:100,open:al?1:0});
         const W=[
           {p:[[-60,40,S.thr*18],[65,40,S.thr*18]],tone:"bad",over:1},
           {...link(g,bk,{z:10}),flow:al?go2(1,"bad",3):go2(2,"green",1)}
         ];
         const L=[
           above(g,"현장 센서",{tone:"mute"}),
           under(br,`변위 ${cur}mm`,{tone:al?"bad":"sun"}),
           pin("th",88,-52,S.thr*18,`기준 ${S.thr}mm`,{dy:-24,tone:"bad"}),
           under(bk,al?"경보 울림!":"정상",{tone:al?"bad":"ok"})
         ];
         return {B:[g,br,bk],W,L,V:[[-250,-55,205],[260,60,0]]};
       }},
      {n:"오경보와 놓침",k:"직접 해보기",h:"기준이 너무 낮으면 거짓 경보, 높으면 놓쳐요",legend:SIM,
       b:`<p>30일 기록에 잡음과 진짜 이상 6번이 섞여 있어요. 기준을 옮기며 <b>오경보</b>와 <b>놓친 이상</b>이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>{
         const {fa,ms}=evalCut(S.cut);
         return ctl(sl(S,"cut","경보 기준",2.5,7.5,"mm",0.5))
           +`<p>오경보 <b>${fa}회</b>, 놓친 이상 <b>${ms}회</b>예요. ${fa>3?"거짓 알림이 잦아 사람들이 경보를 무시하기 쉬워요.":ms>0?"진짜 이상을 놓쳤어요. 기준을 조금 낮춰 보세요.":"오경보도 놓침도 가장 적은 균형점에 가까워요!"}</p>`;
       },
       r:`실제로는 한 번 튄 값보다 연속 2~3회 기준을 넘었는지 함께 보고 오경보를 줄여요.`,
       scene:S=>{
         const {fa,ms}=evalCut(S.cut);
         const b1=part("bar","fa",-130,0,{w:84,d:74,h:10+fa*14,m:fa?"sun":"green",grow:1}),
               b2=part("bar","ms",110,0,{w:84,d:74,h:10+ms*24,m:ms?"bad":"green",grow:1});
         const m=part("monitor","mn",-10,-150,{w:126,d:54,h:104,data:DAYS.slice(0,15).map(d=>d.val/9),st:ms?"bad":fa>3?"busy":"ok"});
         const L=[
           above(b1,`오경보 ${fa}회`,{tone:fa?"sun":"ok"}),
           above(b2,`놓친 이상 ${ms}회`,{tone:ms?"bad":"ok"}),
           above(m,`기준 ${S.cut.toFixed(1)}mm`,{tone:"mute"})
         ];
         return {B:[m,b1,b2],L,V:[[-200,-170,190],[200,60,0]]};
       }},
      {n:"오래 보기",k:"직접 해보기",h:"계절 흔들림 속에 숨은 변화를 오래 봐요",legend:SIM,
       b:`<p>온도와 조수 때문에 센서 값은 계절마다 오르내려요. 짧게 보면 괜찮아 보여도 <b>몇 년 치 그래프</b>로 보면 서서히 기우는 추세가 드러나요.</p>`,
       c:S=>ctl(picks("살펴볼 기간","span",["최근 3달","1년","3년"],S.span))
         +`<p>${["3달만 보면 계절 변화와 섞여 추세가 잘 안 보여요.","1년 치를 보니 여름·겨울 물결이 보이지만 아직 끝이 올라가는지 헷갈려요.","3년을 이으니 계절 물결 위로 <b>꾸준히 올라가는 추세</b>가 뚜렷해요!"][S.span]}</p>`,
       r:`장기 기록을 쌓아 두면 해마다 같은 계절끼리 비교해 진짜 이상만 골라낼 수 있어요.`,
       scene:S=>{
         const sub=S.span===0?TREND.slice(33):S.span===1?TREND.slice(24):seq(18,i=>TREND[i*2]);
         const B=chart(sub,{sp:S.span===0?96:S.span===1?42:29,w:S.span===0?64:S.span===1?32:22,d:54,unit:11,id:"tr",lag:10,tone:i=>i===sub.length-1&&S.span===2?"bad":"acc"});
         const L=[
           above(B[0],S.span===0?"3달 전":S.span===1?"1년 전":"3년 전",{tone:"mute"}),
           above(B.at(-1),`지금 ${sub.at(-1).toFixed(1)}mm`,{tone:S.span===2?"bad":"sun"})
         ];
         return {B,L,V:[[0,0,175]]};
       }},
      {n:"점검 주기",k:"직접 해보기",h:"변하는 빠르기에 맞춰 살펴요",
       b:`<p>천천히 늙는 콘크리트와 태풍 뒤 급변하는 비탈은 점검 간격이 달라야 해요.</p>`,
       c:S=>{
         const ok=!(S.fast&&S.cyc>0);
         return ctl(picks("변화 속도","fast",["천천히","태풍 뒤 급변"],S.fast)+GAP+picks("점검 간격","cyc",CYC.map(x=>x[0]),S.cyc))
           +`<p>${ok?S.cyc===0?"자동 센서가 급한 변화도 바로 잡아요.":"정기 점검으로도 변화를 따라가요.":"급변을 뒤늦게 보면 늦어요. 자동 센서가 필요해요."}</p>`;
       },
       r:`중요한 댐·방파제는 자동 계측과 현장 눈 점검을 함께 써요.`,
       scene:S=>{
         const ok=!(S.fast&&S.cyc>0);
         const c=part("clock","ck",-200,0,{w:84,d:84,h:98,t:[0.08,0.35,0.88][S.cyc],st:ok?"ok":"bad"});
         const g=part("civil4Gauge","gg",0,0,{w:58,d:58,h:116,st:S.cyc===0?"ok":ok?"busy":"bad",lv:S.fast?.85:.3});
         const m=part("monitor","mn",205,0,{w:136,d:60,h:112,icon:ok?"check":"bell",st:ok?"ok":"bad"});
         const W=[link(c,g),{...link(g,m),flow:go2(S.cyc===0?0.9:2.8,ok?"green":"bad",S.cyc===0?3:1)}];
         const L=[
           under(c,CYC[S.cyc][0]),
           above(g,S.fast?"급변 중":"천천히 변화",{tone:S.fast?"bad":"sun"}),
           above(m,ok?"제때 알아챔":"발견 늦음!",{tone:ok?"ok":"bad"})
         ];
         return {B:[c,g,m],W,L,V:[[-240,-50,180],[260,60,0]]};
       }},
      {n:"한눈에 잇기",k:"직접 해보기",h:"네 장을 같은 눈으로 봐요",
       b:`<p>모두 같아요. <b>미는 힘</b>을 재고, <b>버티는 힘</b>을 키우고, 지은 뒤엔 <b>재면서 지켜요</b>.</p>`,
       c:S=>{
         const [,push,hold,meas]=SITES[S.site];
         return ctl(picks("장별 구조물","site",SITES.map(x=>x[0]),S.site))
           +`<p><b>미는 힘</b>: ${push} · <b>버티는 힘</b>: ${hold}<br><b>재는 값</b>: ${meas}</p>`;
       },
       r:`요약표 탭에 앱 전체의 핵심 식과 점검 기준을 모아 두었어요.`,
       scene:S=>{
         const s=S.site;
         const B=[
           blk("bed",-230,-55,-20,460,110,20,"dark"),
           part("civil4Gauge","gg",55,0,{z:0,w:56,d:56,h:116,st:"ok",lv:.45}),
           part("monitor","mn",195,0,{w:130,d:58,h:108,data:[0.2,0.28,0.34,0.38,0.42]})
         ];
         if(s===0){
           B.push(blk("w",-225,-55,0,105,110,88,"acc"),prism("dm",[[-120,0],[-45,0],[-95,114],[-120,114]],{y:-55,t:110,tone:"sun"}));
         }else if(s===1){
           B.push(prism("sl",[[-220,0],[-55,0],[-155,116],[-220,116]],{y:-55,t:110,tone:"sun"}),blk("tn",-175,-55,0,50,110,46,"dark"));
         }else if(s===2){
           B.push(blk("sp1",-210,-50,0,28,100,40,"dark"),blk("sp2",-78,-50,0,28,100,40,"dark"),blk("bm",-210,-50,40,160,100,56,"sun"),blk("rb",-202,48,52,144,5,10,"acc"));
         }else{
           B.push(blk("sw",-225,-55,0,95,110,66,"acc"),part("civil4Tetrapod","tp",-115,0,{w:56,d:56,h:52}),blk("bk",-85,-55,0,46,110,106,"sun"));
         }
         const W=[{...link(B[1],B[2],{z:20}),flow:go2(1.4,"green",2)}];
         const L=[
           pin("st",-135,-45,122,SITES[s][0],{dy:-22,tone:"sun"}),
           above(B[1],"계측기",{tone:"ok"}),
           under(B[2],SITES[s][3])
         ];
         return {B,W,L,V:[[-230,-55,175],[260,60,-20]]};
       }}
    ]
  };
})();

  return [WAVE,TIDE,SETTLE,BREAKW,MONITOR];
})();
