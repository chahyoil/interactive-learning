"use strict";
/* ═════════ 1장 마주 앉은 선택 ═════════
   기존 KEEP["once"] 확장(8단계) + BEST, COORD, CHICKEN, MIXED, ZEROSUM */

const [BEST, COORD, CHICKEN, MIXED, ZEROSUM] = (()=>{

/* ───────── 공통 도우미 (전역에 드러나지 않게 숨겨요) ───────── */
const sg=v=>{ const r=Math.round(v*10)/10; return (r>0?"+":r<0?"−":"")+Math.abs(r); };
const f1=v=>(v<-.049?"−":"")+Math.abs(v).toFixed(1);
const fPct=v=>Math.round(v*10)/10+"%";
const pH=(v,sc=8)=>v<0?Math.max(6,12+v):v===0?14:Math.min(118,Math.round(14+v*sc));

/* ───────── 1장 전용 실물 부품 (3개, 이름은 game1로 시작) ───────── */
// 1. 점수표 등각 칸 블록: 높이 = 점수, 최선의 대답 별표, 균형 왕관, 지운 수 X 표시
ART.game1Cell=function(w,d,h,o){
  const base=10, avail=Math.max(4,h-base);
  const bm=o.cut?MAT.off:o.eq?MAT.sun:o.sel?MAT.acc:o.dim?MAT.steel:MAT.white;
  let s=cube(0,0,0,w,d,base,bm);
  if(o.eq&&!o.cut) s+=onT(5,5,w-10,d-10,base,"rgba(255,255,255,.32)",'class="k"');
  if(o.single){
    const pm=o.cut?MAT.off:o.dim?MAT.steel:o.va<0?MAT.bad:o.eq?MAT.sun:o.va===0?MAT.steel:MAT.acc;
    s+=cube(w*.16,d*.16,base,w*.68,d*.68,avail,pm);
    const tc=pm===MAT.navy?"#fff":"#1c2940";
    s+=word(o.ta??sg(o.va),"T",w*.5,d*.5,base+avail,w>100?19:16,tc);
    if(o.ba&&!o.cut) s+=ico("star","S",w*.24,d*.76,base+avail+8,16,"#23211d",1.8,"#ffc94d");
    if(o.bb&&!o.cut) s+=ico("star","S",w*.76,d*.24,base+avail+8,16,"#23211d",1.8,"var(--acc-l)");
    if(o.eq&&!o.cut) s+=ico("crown","S",w*.5,d*.5,base+avail+18,22,"#23211d",2,"#ffc94d");
    if(o.cut) s+=ico("x","S",w*.5,d*.5,base+avail*.6+8,Math.min(w,d)*.52,"var(--bad)",4.2);
    return s;
  }
  const mh=Math.max(1,o.ha||14,o.hb||14), k=Math.min(1,avail/mh);
  const pa=Math.max(5,(o.ha||14)*k), pb=Math.max(5,(o.hb||14)*k);
  const ma=o.cut?MAT.off:o.dim?MAT.steel:o.va<0?MAT.bad:o.ba?MAT.sun:MAT.card;
  const mb=o.cut?MAT.off:o.dim?MAT.steel:o.vb<0?MAT.bad:o.bb?MAT.acc:MAT.steel;
  // 왼쪽 기둥(나/행)을 먼저, 오른쪽 기둥(상대/열)을 나중에 그려 앞뒤 순서를 맞춰요
  s+=cube(w*.09,d*.18,base,w*.37,d*.64,pa,ma);
  s+=cube(w*.54,d*.18,base,w*.37,d*.64,pb,mb);
  const fs=w>108?15:13;
  s+=word(o.ta??sg(o.va),"T",w*.275,d*.5,base+pa,fs,"#1c2940");
  s+=word(o.tb??sg(o.vb),"T",w*.725,d*.5,base+pb,fs,"#1c2940");
  if(o.ba&&!o.cut) s+=ico("star","S",w*.275,d*.84,base+pa+9,15,"#23211d",1.8,"#ffc94d");
  if(o.bb&&!o.cut) s+=ico("star","S",w*.725,d*.84,base+pb+9,15,"#23211d",1.8,"var(--acc-l)");
  if(o.eq&&!o.cut) s+=ico("crown","S",w*.5,d*.5,base+Math.max(pa,pb)+18,22,"#23211d",2,"#ffc94d");
  if(o.cut) s+=ico("x","S",w*.5,d*.5,base+Math.max(pa,pb)*.55+8,Math.min(w,d)*.54,"var(--bad)",4.2);
  return s;
};
SIZE.game1Cell=[116,116,52];

// 2. 외나무다리 위의 염소: dir(1 오른쪽, -1 왼쪽), act("stand"|"push"|"yield")
ART.game1Goat=function(w,d,h,o){
  const m=MAT[o.m||"white"], dir=o.dir<0?-1:1, push=o.act==="push", yld=o.act==="yield";
  const leg=MAT.navy, bodyZ=h*.34, bodyH=h*.36;
  let s="";
  for(const lx of [w*.22,w*.66]) for(const ly of [d*.22,d*.66]) s+=cube(lx,ly,0,w*.12,d*.16,bodyZ,leg);
  s+=cube(w*.18,d*.18,bodyZ,w*.64,d*.64,bodyH,yld?MAT.off:m);
  // 꼬리
  const tx=dir>0?w*.08:w*.82;
  s+=cube(tx,d*.4,bodyZ+bodyH*.6,w*.1,d*.2,h*.14,yld?MAT.off:m);
  // 머리(버틸 때는 낮춰서 뿔을 앞으로, 비킬 때는 살짝 들어요)
  const hx=dir>0?w*.76:w*.02, hz=push?bodyZ+h*.08:bodyZ+h*.24;
  s+=cube(hx,d*.24,hz,w*.22,d*.52,h*.28,yld?MAT.off:m);
  // 뿔 두 개
  const hb=dir>0?hx+w*.14:hx+w*.08, tip=dir>0?(push?w*1.04:w*.66):(push?-w*.04:w*.34);
  for(const hy of [d*.32,d*.68]) s+=line([[hb,hy,hz+h*.26],[hb+dir*w*.06,hy,hz+h*.42],[tip,hy,push?hz+h*.26:hz+h*.46]],"#5b4524",2.8);
  // 눈
  const [ex,ey]=P(dir>0?hx+w*.18:hx+w*.04,d*.76,hz+h*.17);
  s+=`<circle class="n" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.2" style="fill:#23211d"/>`;
  if(push){
    const fx=dir>0?w*1.06:-w*.06;
    s+=line([[fx,d*.3,hz+h*.16],[fx+dir*10,d*.3,hz+h*.26]],"var(--bad)",2.4)+line([[fx,d*.7,hz+h*.16],[fx+dir*10,d*.7,hz+h*.06]],"var(--bad)",2.4);
  }
  return s;
};
SIZE.game1Goat=[68,42,64];

// 3. 승부차기 골대: aim(0 왼, 1 오른, 2 섞기), dive(0 왼, 1 오른, 2 대기), pctL(0~100), score(1 골, 0 막힘, -1 중립)
ART.game1Goal=function(w,d,h,o){
  const aim=o.aim??0, dive=o.dive??0, pctL=o.pctL??50, sc=o.score??-1;
  let s=cube(0,0,0,w,d,6,MAT.green);
  // 페널티 박스 선
  s+=line([[w*.06,d*.18,6.5],[w*.94,d*.18,6.5]],"rgba(255,255,255,.75)",2);
  // 뒤쪽 그물
  const gx1=w*.12, gx2=w*.88, gy0=d*.05, gy1=d*.24, gz=h*.84;
  for(let i=0;i<=6;i++){ const x=gx1+(gx2-gx1)*i/6; s+=line([[x,gy0,6],[x,gy0,gz],[x,gy1,gz]],"rgba(255,255,255,.48)",1.2); }
  for(let k=1;k<=4;k++){ const z=6+(gz-6)*k/5; s+=line([[gx1,gy0,z],[gx2,gy0,z]],"rgba(255,255,255,.45)",1.2); }
  // 골대 기둥과 크로스바
  s+=cube(gx1-4,gy1-4,6,8,8,gz-6,MAT.white)+cube(gx2-4,gy1-4,6,8,8,gz-6,MAT.white)+cube(gx1-4,gy1-4,gz-2,gx2-gx1+8,8,8,MAT.white);
  // 왼쪽·오른쪽 표지
  s+=word("왼쪽","T",w*.25,d*.58,6.5,14,"#1f5533")+word("오른쪽","T",w*.75,d*.58,6.5,14,"#1f5533");
  // 골키퍼
  const kx=dive===0?w*.27:dive===1?w*.73:w*.5, ky=d*.34;
  const [ka,kb]=P(kx,ky,6), kh=h*.44, kw=11, q=v=>v.toFixed(1);
  s+=disc(kx,ky,6.5,11,"rgba(20,30,50,.2)",NOL);
  s+=`<path d="M${q(ka-kw)} ${q(kb)}V${q(kb-kh*.62)}A${kw} ${kw} 0 0 1 ${q(ka+kw)} ${q(kb-kh*.62)}V${q(kb)}Z" style="fill:var(--sun)"/><circle cx="${q(ka)}" cy="${q(kb-kh*.78)}" r="8" style="fill:#f3d2b3"/>`;
  if(dive===2){
    s+=line([[w*.43,ky,28],[w*.25,ky,28]],"var(--sun-d)",2.4)+line([[w*.57,ky,28],[w*.75,ky,28]],"var(--sun-d)",2.4);
  }
  // 공과 슛 방향 화살표
  const bx=w*.5, by=d*.9;
  const [ba,bb]=P(bx,by,12);
  if(aim===2){
    const wL=1.8+pctL/28, wR=1.8+(100-pctL)/28;
    s+=line([[bx,by,12],[w*.24,gy1+4,h*.48]],"var(--sun-d)",wL)+line([[bx,by,12],[w*.76,gy1+4,h*.48]],"var(--acc)",wR);
    s+=word(pctL+"%","S",w*.32,d*.54,h*.52,13,"#23211d")+word((100-pctL)+"%","S",w*.68,d*.54,h*.52,13,"#23211d");
  }else{
    const tx=aim===0?w*.24:w*.76, col=sc===1?"#3b8152":sc===0?"var(--bad)":"var(--sun-d)";
    s+=line([[bx,by,12],[tx,gy1+4,h*.46]],col,3.6);
    const [ta,tb]=P(tx,gy1+4,h*.46);
    s+=`<circle cx="${q(ta)}" cy="${q(tb)}" r="7" style="fill:${col}"/>`;
  }
  s+=`<circle cx="${q(ba)}" cy="${q(bb)}" r="7.5" style="fill:#fff"/><circle class="n" cx="${q(ba)}" cy="${q(bb)}" r="2.6" style="fill:#23211d"/>`;
  return s;
};
SIZE.game1Goal=[220,96,126];

/* ───────── 게임이론 공통 계산 도우미 ───────── */
// 보수표 M[r][c] = [a, b]에서 최선의 대답과 순수 내시 균형 계산
function solveMatrix(M,rowCut=[],colCut=[]){
  const nr=M.length, nc=M[0].length;
  const brA=Array.from({length:nr},()=>Array(nc).fill(0));
  const brB=Array.from({length:nr},()=>Array(nc).fill(0));
  for(let c=0;c<nc;c++){
    if(colCut[c]) continue;
    let mx=-Infinity;
    for(let r=0;r<nr;r++) if(!rowCut[r]) mx=Math.max(mx,M[r][c][0]);
    for(let r=0;r<nr;r++) if(!rowCut[r]&&Math.abs(M[r][c][0]-mx)<1e-9) brA[r][c]=1;
  }
  for(let r=0;r<nr;r++){
    if(rowCut[r]) continue;
    let mx=-Infinity;
    for(let c=0;c<nc;c++) if(!colCut[c]) mx=Math.max(mx,M[r][c][1]);
    for(let c=0;c<nc;c++) if(!colCut[c]&&Math.abs(M[r][c][1]-mx)<1e-9) brB[r][c]=1;
  }
  const eqs=[];
  for(let r=0;r<nr;r++) for(let c=0;c<nc;c++) if(brA[r][c]&&brB[r][c]) eqs.push([r,c]);
  return {brA,brB,eqs};
}

// 등각 점수표 그리기 도우미 (game1Cell + 앞쪽 행/열 이름 타일)
function matGrid(M,rNames,cNames,o={}){
  const nr=M.length, nc=M[0].length, cell=o.cell||(nr===3?96:118), sp=o.sp||(nr===3?110:136);
  const ox=o.ox||0, oy=o.oy||0, sc=o.sc??7.5, id=o.id||"g";
  const rCut=o.rowCut||[], cCut=o.colCut||[];
  const sol=o.single?null:solveMatrix(M,rCut,cCut);
  const B=[], L=[];
  for(let r=0;r<nr;r++) for(let c=0;c<nc;c++){
    const cx=ox+(c-(nc-1)/2)*sp, cy=oy+(r-(nr-1)/2)*sp;
    const cut=!!(rCut[r]||cCut[c]);
    const va=o.single?M[r][c]:M[r][c][0], vb=o.single?0:M[r][c][1];
    const ha=pH(va,sc), hb=o.single?0:pH(vb,sc), h=10+(o.single?ha:Math.max(ha,hb));
    const ba=o.showA!==undefined?(typeof o.showA==="function"?o.showA(r,c):o.showA&&sol?.brA[r][c]):0;
    const bb=o.showB!==undefined?(typeof o.showB==="function"?o.showB(r,c):o.showB&&sol?.brB[r][c]):0;
    const eq=o.showEq!==undefined?(typeof o.showEq==="function"?o.showEq(r,c):o.showEq&&sol?.brA[r][c]&&sol?.brB[r][c]):0;
    const dim=o.dim?o.dim(r,c):0, sel=o.sel?o.sel(r,c):0;
    const b=part("game1Cell",`${id}_${r}_${c}`,cx,cy,{
      w:cell,d:cell,h,va,vb,ha,hb,single:o.single?1:0,
      ba:ba?1:0,bb:bb?1:0,eq:eq?1:0,cut:cut?1:0,dim:dim?1:0,sel:sel?1:0,
      ta:o.fmt?o.fmt(va,r,c,0):undefined,tb:o.fmt?o.fmt(vb,r,c,1):undefined,
      grow:o.grow?1:0,delay:(r*nc+c)*25,
      ...(o.hit?{hit:o.hit(r,c)}:{})
    });
    B.push(b);
  }
  const yMax=oy+((nr-1)/2)*sp+cell/2, xMax=ox+((nc-1)/2)*sp+cell/2;
  cNames.forEach((nm,c)=>{
    const cx=ox+(c-(nc-1)/2)*sp, on=o.colOn===c;
    B.push({id:`${id}_ch${c}`,x:cx-cell/2,y:yMax+12,z:0,w:cell,d:40,h:8,top:nm,ts:nr===3?15:17,tone:cCut[c]?"dark":on?"acc":""});
  });
  rNames.forEach((nm,r)=>{
    const cy=oy+(r-(nr-1)/2)*sp, on=o.rowOn===r;
    B.push({id:`${id}_rh${r}`,x:xMax+12,y:cy-cell/2,z:0,w:nr===3?84:92,d:cell,h:8,top:nm,ts:nr===3?15:17,tone:rCut[r]?"dark":on?"sun":""});
  });
  if(o.pRow) L.push({id:`${id}_pr`,x:xMax+56,y:yMax+36,z:8,dy:18,text:o.pRow,tone:"sun"});
  if(o.pCol) L.push({id:`${id}_pc`,x:ox-((nc-1)/2)*sp-cell/2,y:yMax+56,z:8,dy:18,text:o.pCol,tone:"mute"});
  return {B,L,sol};
}

// 제로섬 표 계산 (안장점, 맥시민, 미니맥스)
function solveZero(Z){
  const nr=Z.length, nc=Z[0].length;
  const rMin=Z.map(row=>Math.min(...row));
  const cMax=seq(nc,c=>Math.max(...seq(nr,r=>Z[r][c])));
  const maximin=Math.max(...rMin), minimax=Math.min(...cMax);
  const saddles=[];
  for(let r=0;r<nr;r++) for(let c=0;c<nc;c++) if(Z[r][c]===rMin[r]&&Z[r][c]===cMax[c]) saddles.push([r,c]);
  return {rMin,cMax,maximin,minimax,saddles};
}

/* ═════════ 기존 KEEP["once"] 8단계로 확장 (6 → 8단계) ═════════ */
{
  const SHOP=[[[4,4],[1,6]],[[6,1],[2,2]]], SACT=["제값","할인"];
  const myGrid=S=>[[[S.myR,S.myR],[S.myS,5]],[[5,S.myS],[0,0]]];
  const gameKind=S=>{
    if(S.myR<5&&S.myS<0) return ["죄수의 딜레마","서로 도우면 좋은데도 모른 척으로 모여요."];
    if(S.myR>5&&S.myS<0) return ["믿음 맞추기","둘 다 돕기와 둘 다 모른 척, 균형이 둘이에요."];
    if(S.myR<5&&S.myS>0) return ["엇갈려 양보","한쪽만 돕고 한쪽은 외면하는 균형이 둘이에요."];
    if(S.myR>5&&S.myS>0) return ["늘 돕기 최선","이웃이 무엇을 하든 돕는 게 가장 커요."];
    return ["경계선","두 선택의 점수가 같아지는 자리예요."];
  };
  more(KEEP["once"],{
    init:{shopM:0,shopY:0,myR:3,myS:-2},
    goals:[["다른 상황에 옮겨 풀기",0],["내 점수표 직접 만들기",1]],
    steps:[
      {n:"두 가게",k:"직접 해보기",h:"이웃 대신 두 가게가 붙어도 같아요",legend:EX,
       b:`<p>골목 빵집 둘이 <b>제값</b>과 <b>할인</b>을 골라요. 점수는 돈만이 아니라 가게가 느끼는 <b>만족의 크기</b>예요.</p>`,
       c:S=>{ const [a,b]=SHOP[S.shopM][S.shopY], best=SHOP[1][S.shopY][0]; return ctl(picks("옆 가게","shopY",SACT,S.shopY)+GAP+picks("우리 가게","shopM",SACT,S.shopM))+`<p>우리 <b>${a}점</b>, 옆 가게 ${b}점. ${S.shopM?`상대가 ${SACT[S.shopY]}이어도 할인이 커요.`:`할인이 ${best}점으로 2점 커요.`} 혼자 고를 때와 달리 <b>상대 선택이 내 점수를 바꿔요.</b> 결국 둘 다 할인(2점)에 갇혀요.</p>`; },
       hud:S=>{ const [a,b]=SHOP[S.shopM][S.shopY]; return [["우리 가게",a+"점",1],["옆 가게",b+"점",0],["균형","둘 다 할인",0]]; },
       scene:S=>{
         const g=matGrid(SHOP,["나 제값","나 할인"],["옆 제값","옆 할인"],{ox:-85,oy:10,sc:9,showA:1,showB:1,showEq:1,sel:(r,c)=>r===S.shopM&&c===S.shopY,colOn:S.shopY,rowOn:S.shopM,id:"sh"});
         const s1=part("tower","s1",210,-105,{w:76,d:70,h:96,m:S.shopM?"sun":"acc"}), s2=part("tower","s2",210,75,{w:76,d:70,h:96,m:S.shopY?"sun":"navy"});
         return {B:[...g.B,s1,s2],L:[above(s1,"우리: "+SACT[S.shopM],{tone:"sun"}),under(s2,"옆: "+SACT[S.shopY])],V:[[250,-110,120]]};
       }},
      {n:"표 만들기",k:"직접 해보기",h:"점수표를 직접 바꿔서 풀어 봐요",legend:"처음 값(3, −2)은 앞의 두 농부 점수표예요. 균형은 코드로 계산해요.",
       b:`<p>두 농부 점수표에서 <b>서로 도울 때</b>와 <b>혼자 도울 때</b> 점수를 바꿔 보세요. 높이와 균형 칸이 바로 달라져요.</p>`,
       c:S=>{ const M=myGrid(S), {eqs}=solveMatrix(M), [nm,desc]=gameKind(S); return ctl(range("서로 도울 때 (R)","myR",S.myR,1,7,1,sg(S.myR)+"점","1점","7점")+range("혼자 도울 때 (S)","myS",S.myS,-3,3,1,sg(S.myS)+"점","−3점","+3점"))+`<p><b>${nm}</b>: ${desc} (균형 ${eqs.length}칸)</p>`; },
       hud:S=>{ const M=myGrid(S), {eqs}=solveMatrix(M); return [["판의 성격",gameKind(S)[0],1],["내시 균형",eqs.length+"개",1]]; },
       scene:S=>{
         const M=myGrid(S), g=matGrid(M,["나 돕기","나 외면"],["이웃 돕기","이웃 외면"],{ox:0,oy:10,sc:8.5,showA:1,showB:1,showEq:1,id:"mk"});
         return {B:g.B,L:[{id:"mkh",x:0,y:-175,z:90,dy:-12,text:`균형 ${g.sol.eqs.length}칸 · ${gameKind(S)[0]}`,tone:"sun"}],V:[[0,0,105]]};
       }}
    ]
  });
}

/* ═════════ 1. 상대가 이러면 나는 (BEST) ═════════ */
const BEST=(()=>{
  const M2=[[[3,2],[1,4]],[[2,1],[5,3]]], R2=["위","아래"], C2=["왼","오른"];
  const M3=[[[2,3],[2,1],[1,4]],[[5,2],[5,5],[3,3]],[[1,1],[3,2],[6,0]]], R3=["위","가운데","아래"], C3=["왼","가운데","오른"];
  const MEL=[[[3,2],[6,4],[4,1]],[[5,1],[4,3],[2,0]],[[1,5],[1,2],[5,0]]], REL=["A","B","C"], CEL=["X","Y","Z"];
  const ELIM=[
    {r:[0,0,0],c:[0,0,0],t:"처음 3×3 표예요. 상대의 <b>Z</b> 열을 Y와 견줘 보세요."},
    {r:[0,0,0],c:[0,0,1],t:"상대는 어떤 행에서도 <b>Z보다 Y가 커요</b>(1<4, 0<3, 0<2). Z를 지워요."},
    {r:[0,0,1],c:[0,0,1],t:"Z가 사라지니 나는 <b>C가 늘 져요</b>(1<3, 1<6). C를 지워요."},
    {r:[0,0,1],c:[1,0,1],t:"C가 사라지니 상대는 <b>X보다 Y가 늘 커요</b>(2<4, 1<3). X를 지워요."},
    {r:[0,1,1],c:[1,0,1],t:"남은 Y 열에서 나는 B(4)보다 A(6)가 커요. <b>(A, Y)</b> 한 칸만 남아요!"}
  ];
  const MP=[[[1,-1],[-1,1]],[[-1,1],[1,-1]]];
  const WEL=[
    {nm:"두 농부(딜레마)",r:["돕기","외면"],c:["돕기","외면"],M:[[[3,3],[-2,5]],[[5,-2],[0,0]]]},
    {nm:"두 가게 할인",r:["제값","할인"],c:["제값","할인"],M:[[[4,4],[1,6]],[[6,1],[2,2]]]},
    {nm:"뜻 맞추기",r:["공원","카페"],c:["공원","카페"],M:[[[5,5],[0,0]],[[0,0],[2,2]]]}
  ];
  const sums=M=>{
    const {eqs}=solveMatrix(M); let maxS=-Infinity;
    for(const row of M) for(const [a,b] of row) maxS=Math.max(maxS,a+b);
    const eqS=eqs.map(([r,c])=>M[r][c][0]+M[r][c][1]);
    return {maxS,eqMax:Math.max(...eqS),eqMin:Math.min(...eqS),eqs};
  };
  return {id:"best-reply",title:"상대가 이러면 나는",sub:"상대의 선택마다 내 최선의 대답을 표시하면 균형이 저절로 드러나요.",legend:"최선의 대답(별표)과 균형(왕관)은 코드로 계산해요.",
    key:"최선의 대답 내시 균형 열등 전략 지우기 3x3 보수표 사회적 합계",
    init:()=>({step:0,col:0,view:2,pick:3,m3:2,el:0,k:3,wel:0}),
    enter:S=>{ S.col=0; S.view=2; S.pick=3; S.m3=2; S.el=0; S.k=3; S.wel=0; },
    acts:{nextEl:S=>{ S.el=(S.el+1)%5; }},
    goals:[["상대 수마다 최선 찾기",0],["둘 다 표시된 균형",1],["3×3 표 풀기",2],["늘 지는 수 지우기",3],["칸 수와 균형 없는 표",4],["균형과 전체 합계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const {brA}=solveMatrix(M2); const r=brA[0][S.col]?0:1; return [["상대 선택",C2[S.col],0],["내 최선의 대답",`${R2[r]} (+${M2[r][S.col][0]})`,1]]; }
      if(s===1){ const r=Math.floor(S.pick/2), c=S.pick%2, {brA,brB}=solveMatrix(M2); return [["고른 칸",`(${R2[r]}, ${C2[c]})`,0],["상태",brA[r][c]&&brB[r][c]?"내시 균형!":"누군가 바꾸려 해요",1]]; }
      if(s===2) return [["표 크기","3 × 3 (9칸)",0],["내시 균형","(가운데, 가운데)",1]];
      if(s===3){ const e=ELIM[S.el], left=(3-e.r.reduce((a,b)=>a+b))*(3-e.c.reduce((a,b)=>a+b)); return [["지우기 단계",`${S.el} / 4`,0],["남은 칸",left+"칸",1]]; }
      if(s===4) return [["선택지 수",S.k+"가지씩",0],["표의 칸 수",(S.k*S.k)+"칸",1],["3명이면",num(S.k**3)+"칸",0]];
      if(s===5) return [["순수 균형","0개",1],["이유","화살표가 돌아요",0]];
      const w=WEL[S.wel], u=sums(w.M); return [["균형 점수 합",u.eqMin===u.eqMax?u.eqMax+"점":`${u.eqMin}~${u.eqMax}점`,1],["가장 큰 합",u.maxS+"점",0]];
    },
    steps:[
      {n:"최선의 대답",k:"직접 해보기",h:"상대 선택을 묶고 내 최선 찾기",
       b:`<p>표 전체를 한꺼번에 보면 헷갈려요. 상대의 선택을 하나로 고정해 두고, 내 점수가 가장 큰 칸에 별표를 달아요. 이게 <b>최선의 대답</b>이에요.</p>`,
       c:S=>{ const r=M2[0][S.col][0]>=M2[1][S.col][0]?0:1; return ctl(picks("상대가 고른 수","col",C2,S.col))+`<p>상대가 <b>${C2[S.col]}</b>을 고르면 나는 위(${M2[0][S.col][0]})와 아래(${M2[1][S.col][0]}) 중 <b>${R2[r]}(${M2[r][S.col][0]})</b>가 가장 커요.</p>`; },
       r:`상대의 선택이 달라지면 내 최선의 대답도 바뀔 수 있어요. 그래서 상대의 모든 수마다 따로 표시해요.`,
       scene:S=>{
         const g=matGrid(M2,R2,C2,{sc:11,showA:(r,c)=>c===S.col&&solveMatrix(M2).brA[r][c],dim:(r,c)=>c!==S.col,colOn:S.col,id:"b1"});
         return {B:g.B,L:[{id:"b1t",x:0,y:-170,z:85,dy:-10,text:`상대가 ‘${C2[S.col]}’일 때 내 최선`,tone:"sun"}],V:[[0,0,90]]};
       }},
      {n:"균형 찾기",k:"직접 해보기",h:"두 별표가 만나는 칸이 균형이에요",
       b:`<p>내 최선(노란 별)과 상대의 최선(초록 별)을 겹쳐요. 표의 칸을 직접 눌러 누가 마음을 바꾸는지 확인해 보세요.</p>`,
       c:S=>{ const r=Math.floor(S.pick/2), c=S.pick%2, {brA,brB}=solveMatrix(M2); return ctl(picks("표시 보기","view",["내 최선만","상대 최선만","둘 다 겹치기"],S.view))+`<p>(${R2[r]}, ${C2[c]})에서 ${brA[r][c]&&brB[r][c]?"<b>둘 다 옮길 이유가 없어요. 내시 균형이에요!</b>":!brA[r][c]&&!brB[r][c]?"나도 상대도 다른 쪽으로 옮기고 싶어 해요.":!brA[r][c]?"나는 다른 행으로 바꾸면 점수가 올라가요.":"상대는 다른 열로 바꾸면 점수가 올라가요."}</p>`; },
       scene:S=>{
         const r0=Math.floor(S.pick/2), c0=S.pick%2;
         const g=matGrid(M2,R2,C2,{sc:11,showA:S.view!==1,showB:S.view!==0,showEq:S.view===2,sel:(r,c)=>r===r0&&c===c0,hit:(r,c)=>["pick",r*2+c],id:"b2"});
         return {B:g.B,L:[{id:"b2t",x:0,y:-175,z:85,dy:-10,text:S.view===2?"왕관 칸 = 내시 균형 (눌러서 확인)":"별표가 어느 칸에 찍히는지 보세요",tone:"sun"}],V:[[0,0,95]]};
       }},
      {n:"3×3 표",k:"직접 해보기",h:"선택지가 셋이어도 방법은 같아요",
       b:`<p>칸이 아홉 개로 늘어나도 똑같아요. 열마다 내 최선, 행마다 상대 최선을 표시해 겹치는 칸을 찾아요.</p>`,
       c:S=>ctl(picks("풀이 순서","m3",["1. 내 최선","2. 상대 최선","3. 겹쳐 찾기"],S.m3))+`<p>${["세 열마다 내 점수가 가장 큰 칸에 노란 별을 달았어요.","세 행마다 상대 점수가 가장 큰 칸에 초록 별을 달았어요.","두 별이 모두 모인 <b>(가운데, 가운데) [5, 5]</b>가 유일한 균형이에요."][S.m3]}</p>`,
       scene:S=>{
         const g=matGrid(M3,R3,C3,{sc:9,showA:S.m3!==1,showB:S.m3!==0,showEq:S.m3===2,id:"b3"});
         return {B:g.B,L:[{id:"b3t",x:0,y:-200,z:95,dy:-10,text:["열마다 내 최선","행마다 상대 최선","(가운데, 가운데) 균형!"][S.m3],tone:"sun"}],V:[[0,0,100]]};
       }},
      {n:"지는 수 지우기",k:"직접 해보기",h:"늘 지는 수는 먼저 지워요",
       b:`<p>상대가 무엇을 고르든 다른 수보다 늘 점수가 낮은 선택을 <b>열등 전략</b>이라고 해요. 이런 수는 차례로 지워 표를 줄일 수 있어요.</p>`,
       c:S=>ctl(picks("단계","el",["처음","1","2","3","4"],S.el)+GAP+act("nextEl",S.el<4?"다음 수 지우기":"처음부터 보기",1))+`<p>${ELIM[S.el].t}</p>`,
       scene:S=>{
         const e=ELIM[S.el];
         const g=matGrid(MEL,REL,CEL,{sc:9,rowCut:e.r,colCut:e.c,showA:S.el===4,showB:S.el===4,showEq:S.el===4,id:"be"});
         return {B:g.B,L:[{id:"bet",x:0,y:-200,z:95,dy:-10,text:S.el===4?"(A, Y) 한 칸만 남았어요":"지운 줄은 X로 가려져요",tone:S.el===4?"ok":"sun"}],V:[[0,0,100]]};
       }},
      {n:"칸의 개수",k:"직접 해보기",h:"선택지가 늘면 표는 제곱으로 커져요",legend:"두 사람이 k가지씩 고르면 k×k칸, 세 사람이면 k×k×k칸이에요.",
       b:`<p>각자 고를 수가 늘면 점수표 칸 수는 제곱으로 불어나요.</p>`,
       c:S=>ctl(range("한 사람의 선택지 수","k",S.k,2,10,1,S.k+"가지","2가지","10가지"))+`<p>둘이면 ${S.k}×${S.k} = <b>${S.k*S.k}칸</b>, 셋이면 <b>${num(S.k**3)}칸</b>으로 뛰어요.</p>`,
       r:`체스나 바둑처럼 차례가 이어지면 표로 적기 어려워요. 보드게임 전략은 ‘놀이와 확률’ 앱에서 이어서 볼 수 있어요.`,
       scene:S=>{
         const vals=seq(9,i=>(i+2)**2);
         const B=chart(vals,{sp:58,w:42,d:62,unit:1.65,id:"sq",tone:i=>i+2===S.k?"sun":"acc"});
         return {B,L:[above(B[S.k-2],`${S.k}×${S.k} = ${S.k*S.k}칸`,{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"균형 없는 표",k:"개념",h:"둘 다 표시된 칸이 하나도 없을 때",
       b:`<p>동전 맞추기는 나는 같으면 +1, 상대는 다르면 +1을 얻어요. 네 칸 모두 별표가 하나씩뿐이라 <b>고정된 균형이 없어요.</b></p><p>화살표를 따라가면 빙글빙글 돌 뿐이에요. 이럴 땐 하나로 못 박지 않고 <b>섞어서 내야</b> 해요.</p>`,
       r:`가위바위보나 승부차기도 마찬가지예요. 다섯째 레슨 ‘섞어서 내기’에서 비율을 계산해 봐요.`,
       scene:()=>{
         const g=matGrid(MP,["나 앞","나 뒤"],["상대 앞","상대 뒤"],{sc:18,showA:1,showB:1,showEq:1,id:"mp"});
         const W=[
           {p:[[-68,-52,42],[54,-52,42]],tone:"acc",arrow:1,over:1},
           {p:[[68,-44,42],[68,54,42]],tone:"sun",arrow:1,over:1},
           {p:[[54,68,42],[-54,68,42]],tone:"acc",arrow:1,over:1},
           {p:[[-68,54,42],[-68,-44,42]],tone:"sun",arrow:1,over:1}
         ];
         return {B:g.B,L:[{id:"mpt",x:0,y:-170,z:75,dy:-10,text:"화살표가 끝없이 돌아요 (균형 0개)",tone:"bad"}],W,V:[[0,0,85]]};
       }},
      {n:"균형과 합계",k:"직접 해보기",h:"균형이 모두에게 가장 좋진 않아요",
       b:`<p>내시 균형은 ‘혼자 바꾸기 싫은 자리’일 뿐, <b>둘의 점수 합이 가장 큰 자리</b>라는 뜻은 아니에요.</p>`,
       c:S=>{ const w=WEL[S.wel], u=sums(w.M), gap=u.maxS-u.eqMax; return ctl(picks("어떤 판인가요?","wel",WEL.map(x=>x.nm),S.wel))+`<p>가장 큰 합은 <b>${u.maxS}점</b>인데, 균형 합은 <b>${u.eqMin===u.eqMax?u.eqMax:u.eqMin+"~"+u.eqMax}점</b>이에요. ${gap?`각자 최선만 찾다 모두 합쳐 <b>${gap}점</b>을 놓쳤어요.`:"이 판의 좋은 균형은 전체 합도 가장 커요."}</p>`; },
       scene:S=>{
         const w=WEL[S.wel], u=sums(w.M);
         const g=matGrid(w.M,w.r,w.c,{ox:-140,oy:20,cell:108,sp:124,sc:8.5,showA:1,showB:1,showEq:1,id:"wl"});
         const b1=part("bar","weq",180,-105,{w:64,d:60,h:Math.max(8,u.eqMax*14),m:u.eqMax<u.maxS?"bad":"green",grow:1});
         const b2=part("bar","wmx",285,-105,{w:64,d:60,h:Math.max(8,u.maxS*14),m:"sun",grow:1});
         return {B:[...g.B,b1,b2],L:[above(b1,`균형 합 ${u.eqMax}`,{tone:u.eqMax<u.maxS?"bad":"ok"}),under(b2,`최고 합 ${u.maxS}`,{tone:"sun"})],V:[[285,-105,155]]};
       }}
    ]};
})();

/* ═════════ 2. 맞추면 둘 다 좋아요 (COORD) ═════════ */
const COORD=(()=>{
  const PLACES=["공원","도서관"], MEET=[[[5,5],[0,0]],[[0,0],[5,5]]];
  const ROAD=[[[4,4],[-3,-3]],[[-3,-3],[4,4]]];
  const SPOTS=[
    ["역 시계탑 앞",1,"가장 눈에 띄고 하나뿐이라, 연락 없이도 둘 다 여기를 떠올리기 쉬워요."],
    ["골목 3번 출구",0,"출구가 여러 개라면 친구가 다른 번호를 고를 가능성이 커요."],
    ["작은 벤치 B",0,"특별히 눈에 띄지 않아 서로 같은 벤치를 찍기 어려워요."],
    ["이름 모를 카페",0,"카페가 많다면 둘이 각자 다른 가게에서 기다리게 돼요."]
  ];
  const STAG_V=[5,6,9], stagM=v=>[[[v,v],[0,3]],[[3,0],[3,3]]];
  // 표준 고르기 모의실험 (24명 마을, 처음 A 수 -> 12달 변화)
  const simStd=memo(initA=>{
    const r=rng(420+initA); let a=initA; const hist=[a];
    for(let t=0;t<12;t++){
      const p=a/24, prob=(p*p)/(p*p+(1-p)*(1-p)+1e-9);
      let next=0; for(let i=0;i<24;i++) if(r()<prob) next++;
      a=next; hist.push(a);
    }
    return hist;
  });
  const TALK_M=[[[[6,6],[0,3]],[[3,0],[3,3]]],[[[3,3],[-2,5]],[[5,-2],[0,0]]]];
  const TALK_N=[["사슴","토끼"],["돕기","외면"]];
  return {id:"coordination",title:"맞추면 둘 다 좋아요",sub:"서로 뜻을 맞추면 둘 다 이득인데도, 약속 없이 맞추기는 쉽지 않아요.",legend:SIM,
    key:"조정 게임 내시 균형 초점 셸링 사슴 사냥 네트워크 효과 표준 고착",
    init:()=>({step:0,me:0,fr:0,spot:0,stag:1,p:50,initA:14,mo:0,talkG:0,keep:0,mig:1}),
    enter:S=>{ S.me=0; S.fr=0; S.spot=0; S.stag=1; S.p=50; S.initA=14; S.mo=0; S.talkG=0; S.keep=0; S.mig=1; },
    changed:(S,k)=>{ if(k==="initA") S.mo=0; },
    acts:{tick:S=>{ if(S.mo>=12) S.mo=0; S.mo++; return S.mo<12; }},
    goals:[["균형이 둘인 조정 게임",0],["눈에 띄는 초점",2],["사슴 사냥과 믿음 문턱",3],["먼저 퍼지는 표준",4],["말 한마디와 고착",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const hit=S.me===S.fr; return [["결과",hit?"만났어요! (+5)":"엇갈렸어요 (0)",1],["균형 개수","2개",0]]; }
      if(s===1) return [["오른쪽 맞춤","+4 / +4",0],["엇갈리면","−3 / −3",1]];
      if(s===2) return [["고른 자리",SPOTS[S.spot][0],1],["눈에 띄는 초점",SPOTS[S.spot][1]?"맞아요":"약해요",1]];
      if(s===3){ const v=STAG_V[S.stag], p=S.p/100; return [["사슴 기댓값",f1(v*p)+"점",1],["토끼 기댓값","3.0점",0],["믿음 문턱",pct(3/v),1]]; }
      if(s===4){ const a=simStd(S.initA)[S.mo]; return [["지난 달",S.mo+"개월",0],["A 표준",a+"명",1],["B 표준",(24-a)+"명",0]]; }
      if(s===5){ const M=TALK_M[S.talkG], sc=M[S.keep][0][0]; return [["내 점수",sg(sc)+"점",1],["약속 지키기",S.talkG?"손해예요":"이득이에요",1]]; }
      const oldV=3*(10-S.mig)/10, newV=6*S.mig/10; return [["옛 방식",f1(oldV)+"점",0],["새 방식",f1(newV)+"점",1]];
    },
    steps:[
      {n:"만날 곳",k:"직접 해보기",h:"연락 없이 같은 곳으로 갈까요?",legend:EX,
       b:`<p>휴대폰 배터리가 꺼졌어요. 친구와 같은 곳에 가면 둘 다 <b>+5점</b>, 엇갈리면 <b>0점</b>이에요. 이런 판을 <b>조정 게임</b>이라고 해요.</p>`,
       c:S=>ctl(picks("나는 어디로?","me",PLACES,S.me)+GAP+picks("친구는 어디로?","fr",PLACES,S.fr))+`<p>${S.me===S.fr?`둘 다 <b>${PLACES[S.me]}</b>에 와서 만났어요! (+5점씩) 공원 맞춤도, 도서관 맞춤도 모두 내시 균형이에요.`:`나는 ${PLACES[S.me]}, 친구는 ${PLACES[S.fr]}로 가서 엇갈렸어요. 둘 다 0점이에요.`}</p>`,
       scene:S=>{
         const hit=S.me===S.fr;
         const p1=part("person","p1",-250,0,{h:62,m:"sun"}), p2=part("person","p2",250,0,{h:62,m:"acc"});
         const t0=part("tower","t0",0,-115,{w:84,d:76,h:104,m:hit&&S.me===0?"green":"white"}), t1=part("tower","t1",0,115,{w:84,d:76,h:104,m:hit&&S.me===1?"green":"white"});
         const aT=S.me===0?t0:t1, bT=S.fr===0?t0:t1;
         return {B:[p1,t0,t1,p2],L:[under(p1,"나"),under(p2,"친구"),above(t0,"공원",{tone:hit&&S.me===0?"ok":"mute"}),under(t1,"도서관",{tone:hit&&S.me===1?"ok":"mute"})],W:[{...link(p1,aT,{turn:"x"}),flow:go2(1.4,hit?"green":"sun")},{...link(p2,bT,{turn:"x"}),flow:go2(1.4,hit?"green":"bad")}]};
       }},
      {n:"오른쪽 왼쪽",k:"개념",h:"어느 쪽이든 같기만 하면 돼요",legend:EX,
       b:`<p>좁은 길에서 마주 올 때 둘 다 오른쪽으로 피하면 무사히 지나가요. 둘 다 왼쪽이어도 똑같이 안전해요.</p><p>중요한 건 <b>어느 쪽이 옳으냐가 아니라 모두가 같은 쪽을 고르느냐</b>예요. 엇갈리면 둘 다 부딪혀요(−3점).</p>`,
       r:`한국은 오른쪽, 일본과 영국은 왼쪽 통행을 써요. 규칙이 다를 뿐, 나라 안에서 모두가 맞추면 안전해요.`,
       scene:()=>{
         const g=matGrid(ROAD,["나 오른","나 왼"],["상대 오른","상대 왼"],{sc:11,showA:1,showB:1,showEq:1,id:"rd"});
         return {B:g.B,L:[{id:"rdt",x:0,y:-175,z:80,dy:-10,text:"대각선 두 칸이 모두 내시 균형",tone:"ok"}],V:[[0,0,85]]};
       }},
      {n:"눈에 띄는 답",k:"직접 해보기",h:"연락이 안 돼도 모이는 자리가 있어요",legend:EX,
       b:`<p>큰 도시에서 친구와 흩어졌는데 연락이 안 돼요. 말 한마디 없이 만날 확률이 가장 높은 곳은 어디일까요?</p>`,
       c:S=>ctl(picks("어디서 기다릴까요?","spot",SPOTS.map(x=>x[0]),S.spot))+`<p>${SPOTS[S.spot][2]}</p>`,
       r:`약속 없이도 사람들의 생각이 자연스럽게 모이는 자리를 <b>초점</b>(셸링 포인트)이라고 해요. 정오, 역 시계탑처럼 눈에 띄는 곳이 초점이 돼요.`,
       scene:S=>{
         const pos=[[-190,-105],[150,-105],[-190,115],[150,115]];
         const B=pos.map(([x,y],i)=>i===0?part("clock","sp0",x,y,{w:84,d:84,h:100,t:.01}):part("tower","sp"+i,x,y,{w:74,d:68,h:76,m:S.spot===i?"sun":"steel"}));
         const m1=part("person","pm1",pos[S.spot][0]-74,pos[S.spot][1]+10,{h:56,m:"sun"});
         const m2=part("person","pm2",pos[0][0]+74,pos[0][1]+10,{h:56,m:"acc"});
         return {B:[...B,m1,m2],L:[above(B[0],"시계탑 (초점)",{tone:"sun"}),under(B[1],"3번 출구"),under(B[2],"벤치 B"),under(B[3],"작은 카페")],V:[[-260,-150,110],[230,170,0]]};
       }},
      {n:"사슴 사냥",k:"직접 해보기",h:"큰 몫을 노릴까, 안전한 몫을 택할까",legend:"상대가 사슴을 고를 확률 p로 기댓값을 코드로 계산해요.",
       b:`<p>둘이 힘을 합치면 큰 <b>사슴</b>을 잡지만, 혼자 가면 빈손(0점)이에요. <b>토끼</b>는 혼자서도 늘 3점을 얻어요.</p>`,
       c:S=>{ const v=STAG_V[S.stag], p=S.p/100, es=v*p, thr=3/v; return ctl(range("상대가 사슴을 고를 확률","p",S.p,0,100,5,S.p+"%","안 믿음","확실히 믿음")+picks("사슴 몫","stag",["5점","6점","9점"],S.stag))+`<p>사슴 기댓값 <b>${f1(es)}점</b> vs 토끼 <b>3.0점</b>. ${es>3.01?`믿음이 문턱(${pct(thr)})을 넘어 <b>사슴</b>이 유리해요.`:es<2.99?`문턱(${pct(thr)})보다 낮아 안전한 <b>토끼</b>가 나아요.`:"딱 문턱이라 둘의 기댓값이 같아요."}</p>`; },
       scene:S=>{
         const v=STAG_V[S.stag], p=S.p/100, es=v*p;
         const g=matGrid(stagM(v),["나 사슴","나 토끼"],["상대 사슴","상대 토끼"],{ox:-145,oy:20,cell:106,sp:122,sc:7,showA:1,showB:1,showEq:1,id:"sg"});
         const b1=part("bar","es",180,-105,{w:64,d:60,h:Math.max(8,es*18),m:es>=3?"green":"bad",grow:1});
         const b2=part("bar","eh",285,-105,{w:64,d:60,h:Math.max(8,3*18),m:"sun",grow:1});
         return {B:[...g.B,b1,b2],L:[above(b1,`사슴 ${f1(es)}`,{tone:es>=3?"ok":"bad"}),under(b2,"토끼 3.0",{tone:"sun"})],V:[[285,-105,175]]};
       }},
      {n:"먼저 퍼진 쪽",k:"직접 해보기",h:"표준은 먼저 많이 쓰는 쪽이 이겨요",legend:"24명이 쓰는 사람이 많은 쪽을 따르는 작은 모의실험이에요.",
       b:`<p>충전 단자 A와 B는 성능이 같아요. 사람들은 <b>남들이 많이 쓰는 쪽</b>을 따라가요.</p>`,
       c:S=>{ const h=simStd(S.initA), a=h[S.mo]; return ctl(range("처음 A를 쓰는 사람","initA",S.initA,6,18,1,S.initA+" / 24명","B가 많음","A가 많음")+GAP+playBtn("tick",S.mo>=12?"다시 12달 보기":"12달 흘려보내기",260))+`<p>${S.mo===0?"재생을 눌러 어느 표준이 마을을 차지하는지 보세요.":a>=22?"<b>A 표준</b>이 거의 모두를 차지했어요. 작은 차이가 눈덩이처럼 커져요.":a<=2?"<b>B 표준</b>이 마을을 차지했어요.":"쓰는 사람이 많은 쪽으로 쏠리고 있어요."}</p>`; },
       r:`쓰는 사람이 많을수록 편해지는 성질을 ‘네트워크 효과’라고 해요.`,
       scene:S=>{
         const a=simStd(S.initA)[S.mo];
         const folk=seq(24,i=>part("person","st"+i,-280+(i%6)*54,-90+Math.floor(i/6)*58,{w:30,d:30,h:42,m:i<a?"acc":"sun"}));
         const b1=part("bar","sa",150,-60,{w:62,d:58,h:Math.max(6,a*6),m:"acc",grow:1});
         const b2=part("bar","sb",245,-60,{w:62,d:58,h:Math.max(6,(24-a)*6),m:"sun",grow:1});
         return {B:[...folk,b1,b2],L:[above(b1,`A ${a}명`),under(b2,`B ${24-a}명`,{tone:"sun"})],V:[[245,-60,165]]};
       }},
      {n:"말 한마디",k:"직접 해보기",h:"약속 한마디가 통할 때와 안 통할 때",legend:EX,
       b:`<p>고르기 전에 “나 첫째 칸 고를게!”라고 말했어요. 상대가 그 말을 믿었을 때, 나는 약속을 지킬까요?</p>`,
       c:S=>{ const M=TALK_M[S.talkG], nm=TALK_N[S.talkG]; return ctl(picks("어떤 판인가요?","talkG",["사슴 사냥","두 농부(딜레마)"],S.talkG)+GAP+picks("상대가 믿었을 때 나는?","keep",["약속 지키기","말 바꾸기"],S.keep))+`<p>${S.talkG===0?(S.keep?`말을 바꾸면 토끼(3점)로 줄어요. 약속대로 <b>${nm[0]}(6점)</b>을 지키는 게 이득이라 말이 통해요.`:`상대가 사슴을 고르면 나도 <b>사슴(6점)</b>이 최고예요. 말 한마디로 좋은 균형에 모여요.`):(S.keep?`상대가 도울 때 나는 외면하면 <b>5점</b>으로 더 커요. 그래서 빈말이 되기 쉬워요.`:`약속을 지키면 3점이지만, 말 바꾸면 5점이라 상대가 내 말을 쉽게 못 믿어요.`)}</p>`; },
       scene:S=>{
         const M=TALK_M[S.talkG], nm=TALK_N[S.talkG];
         const g=matGrid(M,["나 "+nm[0],"나 "+nm[1]],["상대 "+nm[0],"상대 "+nm[1]],{ox:-130,oy:20,cell:106,sp:122,sc:9,showA:1,showB:1,showEq:1,sel:(r,c)=>r===S.keep&&c===0,id:"tk"});
         const m=part("mail","msg",210,-70,{w:72,d:34,h:52,m:S.talkG?"bad":"sun"});
         return {B:[...g.B,m],L:[above(m,S.talkG?"말 바꿀 유혹 (+2)":"지키면 최고 (+6)",{tone:S.talkG?"bad":"ok"}),under(m,"미리 한 약속")],V:[[220,-70,110]]};
       }},
      {n:"굳어 버리면",k:"직접 해보기",h:"덜 좋은 표준에 갇힐 수도 있어요",legend:"10명 마을에서 옛 방식(최대 3점)과 새 방식(최대 6점)의 점수를 계산해요.",
       b:`<p><b>새 방식(6점)</b>이 <b>옛 방식(3점)</b>의 두 배지만, 혼자 옮기면 어울릴 사람이 없어 손해예요.</p>`,
       c:S=>{ const oldV=3*(10-S.mig)/10, newV=6*S.mig/10; return ctl(range("새 방식으로 옮긴 사람","mig",S.mig,0,10,1,S.mig+" / 10명","나 혼자","모두 함께"))+`<p>옛 <b>${f1(oldV)}점</b> vs 새 <b>${f1(newV)}점</b>. ${S.mig===0?"아무도 안 옮기니 옛 방식에 갇혀 있어요.":S.mig<4?`<b>4명 이상</b> 함께 옮겨야 옛 방식을 넘어서요.`:S.mig<10?"이제 새 방식이 더 커서 나머지도 따라 옮겨요.":"모두 옮겨서 6점을 얻었어요!"}</p>`; },
       r:`더 나은 규격이 있어도 함께 옮기기 어려워 옛 표준에 남는 일을 ‘고착’이라고 해요.`,
       scene:S=>{
         const oldV=3*(10-S.mig)/10, newV=6*S.mig/10;
         const pOld=part("pad","po",-215,20,{w:165,d:126,h:8,m:"steel"}), pNew=part("pad","pn",10,20,{w:165,d:126,h:8,m:"green"});
         const ps=seq(10,i=>{ const isNew=i<S.mig, k=isNew?i:i-S.mig; return part("person","lg"+i,(isNew?10:-215)-44+(k%3)*44,-10+Math.floor(k/3)*38,{z:8,w:26,d:26,h:38,m:isNew?"acc":"sun"}); });
         const b1=part("bar","bo",190,-115,{w:54,d:50,h:Math.max(6,oldV*22),m:"steel",grow:1});
         const b2=part("bar","bn",300,-115,{w:54,d:50,h:Math.max(6,newV*22),m:newV>oldV?"green":"bad",grow:1});
         return {B:[pOld,pNew,...ps,b1,b2],L:[under(pOld,`옛 방식 (${10-S.mig}명)`),under(pNew,`새 방식 (${S.mig}명)`),above(b1,`옛 ${f1(oldV)}`),under(b2,`새 ${f1(newV)}`,{tone:newV>oldV?"ok":"bad"})],V:[[300,-115,160]]};
       }}
    ]};
})();

/* ═════════ 3. 먼저 비키는 쪽 (CHICKEN) ═════════ */
const CHICKEN=(()=>{
  const GOAT=[[[0,0],[-1,4]],[[4,-1],[-6,-6]]], GACT=["비키기","버티기"];
  const hdM=(V,C)=>[[[V/2,V/2],[0,V]],[[V,0],[(V-C)/2,(V-C)/2]]];
  return {id:"chicken",title:"먼저 비키는 쪽",sub:"둘 다 버티면 가장 큰 손해가 날 때, 누가 먼저 물러서게 될까요?",legend:SIM,
    key:"치킨 게임 외나무다리 염소 선점 약정 매 비둘기 비율 V/C",
    init:()=>({step:0,g1:0,g2:0,opp:2,lock:0,resp:0,D:6,q:40,V:4,C:10,bluff:0,trust:50}),
    enter:S=>{ S.g1=0; S.g2=0; S.opp=2; S.lock=0; S.resp=0; S.D=6; S.q=40; S.V=4; S.C=10; S.bluff=0; S.trust=50; },
    goals:[["외나무다리의 두 염소",0],["엇갈린 균형 두 개",1],["먼저 못 박는 힘",2],["충돌 위험과 비키기",3],["매와 비둘기의 비율 V/C",4],["믿기지 않는 큰소리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const [a,b]=GOAT[S.g1][S.g2]; return [["흰 염소",sg(a)+"점",1],["갈색 염소",sg(b)+"점",0]]; }
      if(s===1) return [["내시 균형","2개 (엇갈림)",1],["둘 다 버티면","−6 / −6",0]];
      if(s===2){ const r=S.lock?1:0, [a,b]=GOAT[r][S.resp]; return [["흰 염소",S.lock?"버티기 고정":"자유",1],["결과",`${sg(a)} / ${sg(b)}`,1]]; }
      if(s===3){ const q=S.q/100, eSt=4*(1-q)-S.D*q, eYd=-q, thr=4/(S.D+3); return [["버티기 기댓값",f1(eSt)+"점",1],["비키기 기댓값",f1(eYd)+"점",0],["비키는 문턱",pct(thr),1]]; }
      if(s===4) return [["먹이 V","4점",0],["다칠 손해 C","10점",0],["매끼리 만나면","−3점",1]];
      if(s===5){ const h=S.V<S.C?S.V/S.C:1; return [["먹이 V / 손해 C",`${S.V} / ${S.C}`,0],["매의 비율",S.V<S.C?`${pct(h)} (${S.V}/${S.C})`:"100% (V≥C)",1]]; }
      const p=S.trust/100, e=S.bluff?4*p-6*(1-p):4*p-1*(1-p); return [["내 기댓값",f1(e)+"점",1],["방식",S.bluff?"진짜 못 박기":"말로만 큰소리",0]];
    },
    steps:[
      {n:"두 염소",k:"직접 해보기",h:"좁은 외나무다리에서 마주쳤어요",legend:EX,
       b:`<p>개울 위 외나무다리에서 염소 둘이 마주쳤어요. 상대가 비키면 <b>+4점</b>으로 먼저 건너지만, 둘 다 버티면 물에 빠져 <b>−6점</b>이에요.</p>`,
       c:S=>{ const [a,b]=GOAT[S.g1][S.g2]; return ctl(picks("흰 염소","g1",GACT,S.g1)+GAP+picks("갈색 염소","g2",GACT,S.g2))+`<p>${S.g1&&S.g2?"<b>둘 다 버텨서 물에 빠졌어요!</b> (−6점씩) 가장 나쁜 결말이에요.":S.g1?"흰 염소가 먼저 건넜어요(+4). 갈색 염소는 비켜 줬어요(−1).":S.g2?"갈색 염소가 먼저 건넜어요(+4). 흰 염소가 비켜 줬어요(−1).":"둘 다 잠깐 물러섰어요(0점씩)."}</p>`; },
       scene:S=>{
         const crash=S.g1&&S.g2;
         const water=part("pad","wat",0,0,{w:360,d:160,h:6,m:"teal"});
         const plank=part("bar","plk",0,0,{z:6,w:310,d:44,h:12,m:crash?"bad":"card"});
         const x1=S.g1?(crash?-36:-20):-110, x2=S.g2?(crash?36:20):110;
         const g1=part("game1Goat","gt1",x1,0,{z:18,dir:1,m:"white",act:S.g1?"push":"yield"});
         const g2=part("game1Goat","gt2",x2,0,{z:18,dir:-1,m:"card",act:S.g2?"push":"yield"});
         return {B:[water,plank,g1,g2],L:[above(g1,`흰 염소 ${sg(GOAT[S.g1][S.g2][0])}`,{tone:crash?"bad":"sun"}),above(g2,`갈색 ${sg(GOAT[S.g1][S.g2][1])}`,{tone:crash?"bad":"mute"})],V:[[-150,0,105],[150,0,105]]};
       }},
      {n:"균형 두 개",k:"직접 해보기",h:"어긋난 두 칸이 모두 균형이에요",
       b:`<p>앞의 조정 게임은 같은 걸 골라야 균형이었죠. 이 <b>치킨 게임</b>은 반대로 <b>서로 다르게</b> 고른 두 칸이 균형이에요.</p>`,
       c:S=>ctl(picks("갈색 염소 보기","opp",["비키기","버티기","둘 다 겹치기"],S.opp))+`<p>${["상대가 비키면 나는 <b>버티기(+4)</b>가 최선이에요.","상대가 버티면 나는 부딪히지 않으려고 <b>비키기(−1)</b>가 최선이에요.","<b>(버티기, 비키기)</b>와 <b>(비키기, 버티기)</b> 두 칸이 균형이에요. 하지만 누가 비킬지는 표만으로는 안 정해져요."][S.opp]}</p>`,
       scene:S=>{
         const g=matGrid(GOAT,["흰 비키기","흰 버티기"],["갈 비키기","갈 버티기"],{sc:10,showA:S.opp===2?1:(r,c)=>c===S.opp&&solveMatrix(GOAT).brA[r][c],showB:S.opp===2,showEq:S.opp===2,dim:S.opp<2?(r,c)=>c!==S.opp:null,colOn:S.opp<2?S.opp:-1,id:"ck"});
         return {B:g.B,L:[{id:"ckt",x:0,y:-175,z:70,dy:-10,text:S.opp===2?"엇갈린 두 칸이 모두 균형":"상대와 반대로 고르는 게 최선",tone:"sun"}],V:[[0,0,85]]};
       }},
      {n:"먼저 못 박기",k:"직접 해보기",h:"물러설 길을 먼저 없애면 유리해요",legend:EX,
       b:`<p>흰 염소가 <b>뒤로 돌아갈 길을 먼저 막았어요.</b> 선택지를 줄였는데 오히려 유리해질까요?</p>`,
       c:S=>{ const [a,b]=GOAT[S.lock?1:0][S.resp]; return ctl(picks("흰 염소의 준비","lock",["그냥 마주 서기","비키기 길 막기"],S.lock)+GAP+picks("갈색 염소","resp",GACT,S.resp))+`<p>${S.lock?(S.resp?"흰 염소는 못 비켜요. 둘 다 버티면 <b>−6점</b>이라 결국 갈색이 비켜요.":"비키기 줄이 지워져 갈색은 <b>비키기(−1)</b>를 고르고, 흰 염소가 +4점을 얻어요."):"둘 다 선택지가 남아 누가 비킬지 알 수 없어요."}</p>`; },
       r:`선택지를 스스로 묶는 일을 ‘약정’이라고 해요. 둘 다 동시에 묶으면 충돌을 피할 수 없어요.`,
       scene:S=>{
         const g=matGrid(GOAT,["흰 비키기","흰 버티기"],["갈 비키기","갈 버티기"],{ox:-125,oy:20,cell:106,sp:122,sc:9,rowCut:[S.lock?1:0,0],showA:1,showB:1,showEq:1,colOn:S.resp,id:"lk"});
         const sf=part("safe","sf",205,-75,{w:76,d:66,h:76,icon:"lock",m:S.lock?"sun":"steel"});
         return {B:[...g.B,sf],L:[above(sf,S.lock?"버티기 고정!":"아직 자유",{tone:S.lock?"sun":"mute"}),under(sf,"흰 염소 약정")],V:[[210,-75,115]]};
       }},
      {n:"버티는 위험",k:"직접 해보기",h:"충돌 피해가 커질수록 비키게 돼요",legend:"상대가 버틸 확률 q와 충돌 손해로 두 선택의 기댓값을 계산해요.",
       b:`<p>상대가 버틸지 비킬지 모를 때, 충돌 손해가 크면 조금만 불안해도 비키는 게 나아져요.</p>`,
       c:S=>{ const q=S.q/100, eSt=4*(1-q)-S.D*q, eYd=-q, thr=4/(S.D+3); return ctl(range("충돌할 때 손해","D",S.D,2,12,1,"−"+S.D+"점","작음","아주 큼")+range("상대가 버틸 확률","q",S.q,10,90,10,S.q+"%","거의 비킴","거의 버팀"))+`<p>버티기 <b>${f1(eSt)}점</b> vs 비키기 <b>${f1(eYd)}점</b>. 상대가 <b>${pct(thr)}</b> 넘게 버틸 것 같으면 비키는 게 나아요.</p>`; },
       scene:S=>{
         const q=S.q/100, eSt=4*(1-q)-S.D*q, eYd=-q;
         const b1=part("bar","cst",-120,0,{w:84,d:74,h:pH(eSt,14),m:eSt<0?"bad":"sun",grow:1});
         const b2=part("bar","cyd",120,0,{w:84,d:74,h:pH(eYd,14),m:eYd>=eSt?"green":"steel",grow:1});
         return {B:[b1,b2],L:[above(b1,`버티기 ${f1(eSt)}점`,{tone:eSt>=eYd?"sun":"bad"}),under(b2,`비키기 ${f1(eYd)}점`,{tone:eYd>eSt?"ok":"mute"})],V:[[0,0,120]]};
       }},
      {n:"매와 비둘기",k:"개념",h:"먹이를 두고 만나는 두 성격",legend:"먹이 V=4, 다칠 손해 C=10일 때 점수표예요.",
       b:`<p>먹이(값 <b>V=4</b>) 하나를 두고 두 성격이 만나요. <b>비둘기</b>는 반씩 나누고(2점), <b>매</b>는 비둘기 몫을 혼자 가져요(4점).</p><p>하지만 매끼리 만나면 싸우다 다쳐서 <b>(V − C) ÷ 2 = −3점</b>이 돼요. 외나무다리 염소와 똑같은 판이에요.</p>`,
       r:`생물학자 메이나드 스미스가 동물의 영역 다툼을 설명하려 만든 모형이에요. 실제 동물이 끝까지 싸우지 않고 물러나는 까닭을 보여 줘요.`,
       scene:()=>{
         const g=matGrid(hdM(4,10),["나 비둘기","나 매"],["상대 비둘기","상대 매"],{sc:11,showA:1,showB:1,showEq:1,id:"hd"});
         return {B:g.B,L:[{id:"hdt",x:0,y:-175,z:75,dy:-10,text:"매가 많으면 다치고, 비둘기만 있으면 매가 득세",tone:"sun"}],V:[[0,0,85]]};
       }},
      {n:"매의 비율",k:"직접 해보기",h:"마을 속 매의 비율은 V ÷ C에 멈춰요",legend:"V < C일 때 매의 균형 비율 V/C를 코드로 계산해요.",
       b:`<p>마을에 매가 너무 많으면 서로 다쳐서 비둘기가 늘고, 매가 적으면 매가 이득을 봐서 늘어요. 두 점수가 같아지는 비율이 <b>V ÷ C</b>예요.</p>`,
       c:S=>{ const h=S.V<S.C?S.V/S.C:1, cnt=Math.round(h*20); return ctl(range("먹이 값 (V)","V",S.V,2,10,2,S.V+"점","작은 먹이","큰 먹이")+range("다칠 손해 (C)","C",S.C,4,12,2,S.C+"점","가벼움","큰 상처"))+`<p>${S.V<S.C?`${S.V} ÷ ${S.C} = <b>${pct(h)}</b>(20마리 중 ${cnt}마리)가 매로 남아요. 먹이가 작거나 상처가 클수록 비둘기가 많아요.`:"먹이가 상처보다 크거나 같아서(V ≥ C) <b>모두 매(100%)</b>가 돼요."}</p>`; },
       scene:S=>{
         const h=S.V<S.C?S.V/S.C:1, cnt=Math.round(h*20);
         const ps=seq(20,i=>part("person","hv"+i,-260+(i%5)*56,-84+Math.floor(i/5)*58,{w:30,d:30,h:44,m:i<cnt?"bad":"green"}));
         const b1=part("bar","bh",165,-65,{w:64,d:60,h:Math.max(8,h*140),m:"bad",grow:1});
         const b2=part("bar","bd",265,-65,{w:64,d:60,h:Math.max(8,(1-h)*140),m:"green",grow:1});
         return {B:[...ps,b1,b2],L:[above(b1,`매 ${pct(h)}`,{tone:"bad"}),under(b2,`비둘기 ${pct(1-h)}`,{tone:"ok"})],V:[[265,-65,165]]};
       }},
      {n:"빈말일 때",k:"직접 해보기",h:"큰소리가 믿기지 않으면 소용없어요",legend:"상대가 믿을 확률에 따른 내 기댓값을 계산해요.",
       b:`<p>“나 절대 안 비켜!”라고 소리쳤어요. <b>말로만 큰소리</b>치면 막판에 비킬 수 있지만, <b>진짜 못 박아</b> 뒀는데 상대가 안 믿으면 그대로 부딪혀요.</p>`,
       c:S=>{ const p=S.trust/100, eBluff=4*p-1*(1-p), eLock=4*p-6*(1-p); return ctl(picks("내 방법","bluff",["말로만 큰소리","진짜로 못 박기"],S.bluff)+GAP+range("상대가 믿는 정도","trust",S.trust,0,100,10,S.trust+"%","안 믿음","확실히 믿음"))+`<p>${S.bluff?`진짜 못 박으면 기댓값 <b>${f1(eLock)}점</b>이에요. ${S.trust<60?"상대가 잘 안 믿으면 충돌 위험이 너무 커요.":"상대가 확실히 믿어야 이득이에요."}`:`말로만 큰소리는 기댓값 <b>${f1(eBluff)}점</b>이에요. 상대가 안 믿으면 결국 내가 비켜요.`}</p>`; },
       scene:S=>{
         const p=S.trust/100, e=S.bluff?4*p-6*(1-p):4*p-1*(1-p);
         const g1=part("game1Goat","bg1",-230,20,{dir:1,m:"white",act:S.bluff?"push":"stand"});
         const sgItem=S.bluff?part("safe","bsg",-70,20,{w:70,d:60,h:70,icon:"lock",m:"sun"}):part("mail","bsg",-70,20,{w:64,d:32,h:46,m:"white"});
         const g2=part("game1Goat","bg2",85,20,{dir:-1,m:"card",act:S.trust>=60?"yield":"push"});
         const br=part("bar","bex",275,-85,{w:66,d:60,h:pH(e,18),m:e<0?"bad":"green",grow:1});
         return {B:[g1,sgItem,g2,br],L:[under(g1,"흰 염소"),above(sgItem,S.bluff?"진짜 못 박기":"말로만",{tone:"sun"}),under(g2,S.trust>=60?"믿고 비킴":"안 믿고 버팀",{tone:S.trust>=60?"ok":"bad"}),above(br,`기댓값 ${f1(e)}`,{tone:e<0?"bad":"ok",dy:-34})],V:[[275,-85,120]]};
       }}
    ]};
})();

/* ═════════ 4. 섞어서 내기 (MIXED) ═════════ */
const MIXED=(()=>{
  // 가위바위보 점수표 (나 기준: 0 가위, 1 바위, 2 보)
  const RPS_M=[[0,-1,1],[1,0,-1],[-1,1,0]], RPS_N=["가위","바위","보"];
  // 지어낸 상대 버릇: 바위 60%, 가위 20%, 보 20%
  const simRps=memo((strat,seed)=>{
    const r=rng(700+strat*31+seed*13); let w=0,d=0,l=0; const opp=[0,0,0];
    for(let i=0;i<20;i++){
      const u=r(), o=u<.2?0:u<.8?1:2; opp[o]++;
      const m=strat===0?Math.floor(r()*3):strat===1?2:strat===2?1:0;
      const sc=RPS_M[m][o]; if(sc>0) w++; else if(sc<0) l++; else d++;
    }
    return {w,d,l,opp};
  });
  // 승부차기 성공 확률 (설명을 위해 지어낸 값): (왼,왼)=50, (왼,오른)=90, (오른,왼)=80, (오른,오른)=20
  const PK=[[50,90],[80,20]];
  // Step 5: 키퍼 왼쪽 막기 보너스 B (0~30)만 바뀔 때의 혼합 균형 계산
  const mixBonus=B=>{
    // 키커 점수: [[50,90],[80,20]] -> 키퍼 q*: 50q+90(1-q)=80q+20(1-q) -> q* = 70/100 = 0.70 (고정!)
    // 키퍼 점수: [[50+B,10],[20,80]] -> 키커 p*: (50+B)p+20(1-p)=10p+80(1-p) -> (100+B)p = 60 -> p* = 60/(100+B)
    return {pStar:60/(100+B),qStar:70/100};
  };
  const tapStats=a=>{
    let sw=0, run=1, maxR=a.length?1:0, left=0;
    for(let i=0;i<a.length;i++){
      if(a[i]===0) left++;
      if(i>0){ if(a[i]!==a[i-1]){ sw++; run=1; } else { run++; maxR=Math.max(maxR,run); } }
    }
    return {left,right:a.length-left,sw,swPct:a.length>1?sw/(a.length-1):0,maxR};
  };
  const TOOLS=[
    {nm:"50% (동전 1개)",p:50,roll:r=>r()<.5?["앞 → 왼쪽",1]:["뒤 → 오른쪽",0]},
    {nm:"60% (카드 10장)",p:60,roll:r=>{ const n=1+Math.floor(r()*10); return [`${n}번 카드 → ${n<=6?"왼쪽":"오른쪽"}`,n<=6?1:0]; }},
    {nm:"67% (주사위 1개)",p:67,roll:r=>{ const n=1+Math.floor(r()*6); return [`눈 ${n} → ${n<=4?"왼쪽":"오른쪽"}`,n<=4?1:0]; }}
  ];
  return {id:"mixed",title:"섞어서 내기",sub:"상대가 내 속을 읽으려 할 때는, 알맞은 비율로 섞어서 내야 해요.",legend:SIM,
    key:"혼합 전략 가위바위보 승부차기 무차별 기댓값 무작위 동전",
    init:()=>({step:0,rps:0,seed:1,ka:0,kd:0,kp:60,B:0,taps:[],tseed:1,tool:1,tLog:[]}),
    enter:S=>{ S.rps=0; S.seed=1; S.ka=0; S.kd=0; S.kp=60; S.B=0; S.taps=[]; S.tseed=1; S.tool=1; S.tLog=[]; },
    changed:(S,k)=>{ if(k==="tool") S.tLog=[]; },
    acts:{
      play20:S=>{ S.seed++; },
      tapL:S=>{ if(S.taps.length<20) S.taps=[...S.taps,0]; },
      tapR:S=>{ if(S.taps.length<20) S.taps=[...S.taps,1]; },
      autoTap:S=>{ const r=rng(500+S.tseed++); const a=[...S.taps]; while(a.length<20) a.push(r()<.5?0:1); S.taps=a; },
      clrTap:S=>{ S.taps=[]; },
      rollTool:S=>{ const r=rng(800+S.tool*50+S.tLog.length*17); S.tLog=[...S.tLog.slice(-9),TOOLS[S.tool].roll(r)]; }
    },
    goals:[["고정된 답이 없는 판",0],["버릇이 읽히는 위험",1],["승부차기 섞는 비율",2],["상대 점수가 정하는 내 비율",4],["사람의 무작위와 도구",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고정 균형","0개",1],["섞는 비율","1/3씩",0]];
      if(s===1){ const o=simRps(S.rps,S.seed); return [["20판 결과",`${o.w}승 ${o.d}무 ${o.l}패`,1],["상대 최다","바위 (60%)",0]]; }
      if(s===2) return [["골 성공 확률",PK[S.ka][S.kd]+"%",1],["수치 출처","지어낸 예시",0]];
      if(s===3){ const p=S.kp/100, gL=50*p+80*(1-p), gR=90*p+20*(1-p); return [["키퍼 왼쪽이면",fPct(gL),0],["키퍼 오른쪽이면",fPct(gR),0],["보장되는 골",fPct(Math.min(gL,gR)),1]]; }
      if(s===4){ const {pStar,qStar}=mixBonus(S.B); return [["키커 왼쪽 p*",pct(pStar),1],["키퍼 왼쪽 q*",pct(qStar)+" (그대로)",1]]; }
      if(s===5){ const t=tapStats(S.taps); return [["누른 수",`${S.taps.length} / 20`,0],["바꾼 비율",S.taps.length>1?pct(t.swPct):"–",1],["가장 긴 연속",t.maxR+"번",1]]; }
      const n=S.tLog.length, lv=S.tLog.filter(x=>x[1]).length; return [["목표 비율",TOOLS[S.tool].p+"%",0],["굴린 결과",n?`${n}번 중 왼쪽 ${lv}번`:"아직 없음",1]];
    },
    steps:[
      {n:"가위바위보",k:"개념",h:"가위바위보에는 고정된 답이 없어요",legend:"나 기준 점수(+1 승, 0 무, −1 패)예요.",
       b:`<p>가위바위보에서 바위만 내기로 정하면 상대가 보로 늘 이겨요. 그래서 <b>고정된 균형이 하나도 없어요.</b></p><p>이럴 땐 여러 수를 정해진 비율로 섞는 <b>혼합 전략</b>을 써요. 가위바위보는 셋을 똑같이 3분의 1씩 섞어요.</p>`,
       scene:()=>{
         const g=matGrid(RPS_M,RPS_N,RPS_N,{single:1,sc:20,id:"rps"});
         return {B:g.B,L:[{id:"rpst",x:0,y:-200,z:70,dy:-10,text:"가위·바위·보 각 1/3씩 섞기가 균형",tone:"sun"}],V:[[0,0,80]]};
       }},
      {n:"버릇 읽기",k:"직접 해보기",h:"버릇을 들키면 바로 져요",legend:"바위 60%·가위 20%·보 20%를 내는 지어낸 상대와 20판 붙어요.",
       b:`<p>지어낸 상대는 몰래 <b>바위를 자주 내는 버릇</b>이 있어요. 내 대응을 바꿔 20판씩 겨뤄 보세요.</p>`,
       c:S=>{ const o=simRps(S.rps,S.seed); return ctl(picks("내 전략","rps",["고르게 섞기","보만 내기","바위만 내기","가위만 내기"],S.rps)+GAP+act("play20","새로 20판 겨루기",1))+`<p>20판에서 <b>${o.w}승 ${o.d}무 ${o.l}패</b>예요. ${S.rps===1?"상대가 바위를 자주 내니 <b>보</b>로 크게 이겨요!":S.rps===0?"고르게 섞으면 비등하지만, 상대 버릇을 읽고 노리면 더 이겨요.":"상대 바위에 자주 막혀서 불리해요."}</p>`; },
       scene:S=>{
         const o=simRps(S.rps,S.seed);
         const ob=chart(o.opp,{x:-260,sp:82,w:48,d:54,unit:8,id:"op",tone:i=>i===1?"bad":"steel"});
         const rb=chart([o.w,o.d,o.l],{x:100,sp:88,w:52,d:54,unit:8,id:"rs",tone:i=>["green","steel","bad"][i]});
         return {B:[...ob,...rb],L:[...ob.map((b,i)=>(i%2?under:above)(b,`${RPS_N[i]} ${o.opp[i]}`)),...rb.map((b,i)=>(i%2?above:under)(b,`${["승","무","패"][i]} ${[o.w,o.d,o.l][i]}`,{tone:["ok","mute","bad"][i]}))],V:[[0,0,150]]};
       }},
      {n:"승부차기",k:"직접 해보기",h:"왼쪽과 오른쪽, 성공률이 달라요",legend:"승부차기 확률은 설명을 위해 지어낸 값이에요.",
       b:`<p>키커는 왼발잡이라 왼쪽이 더 강해요. (아래 성공 확률은 <b>설명을 위해 지어낸 값</b>이에요.) 두 사람의 방향을 골라 보세요.</p>`,
       c:S=>{ const g=PK[S.ka][S.kd]; return ctl(picks("키커가 찰 쪽","ka",["왼쪽","오른쪽"],S.ka)+GAP+picks("골키퍼가 뛸 쪽","kd",["왼쪽","오른쪽"],S.kd))+`<p>골 성공 확률은 <b>${g}%</b>예요. ${S.ka===S.kd?"방향이 읽혀서 성공률이 크게 떨어졌어요.":"반대쪽을 찔러서 골 확률이 아주 높아요."}</p>`; },
       scene:S=>{
         const g=PK[S.ka][S.kd];
         const gl=part("game1Goal","gl",-120,0,{aim:S.ka,dive:S.kd,score:g>=70?1:0});
         const br=part("bar","gpb",185,-30,{w:74,d:66,h:Math.max(10,g*1.4),m:g>=70?"green":"bad",grow:1});
         return {B:[gl,br],L:[above(br,`골 확률 ${g}%`,{tone:g>=70?"ok":"bad"}),under(gl,`키커 ${["왼쪽","오른쪽"][S.ka]} · 키퍼 ${["왼쪽","오른쪽"][S.kd]}`)],V:[[185,-30,155]]};
       }},
      {n:"같아지는 비율",k:"직접 해보기",h:"골키퍼가 어느 쪽이든 같게 만들어요",legend:"지어낸 승부차기 확률(50·90·80·20%)로 기댓값을 계산해요.",
       b:`<p>왼쪽만 차면 골키퍼가 왼쪽만 막아 50%로 떨어져요. 키커가 왼쪽으로 찰 비율을 바꿔 <b>두 막대의 높이를 같게</b> 맞춰 보세요.</p>`,
       c:S=>{ const p=S.kp/100, gL=50*p+80*(1-p), gR=90*p+20*(1-p); return ctl(range("키커의 왼쪽 비율","kp",S.kp,0,100,5,S.kp+"%","오른쪽만","왼쪽만"))+`<p>키퍼 왼쪽 <b>${fPct(gL)}</b>, 오른쪽 <b>${fPct(gR)}</b>. ${S.kp===60?"<b>딱 60%에서 둘 다 62%로 같아요!</b> 키퍼가 어디로 뛰든 62%를 지켜요.":S.kp>60?`왼쪽이 너무 많아 키퍼가 왼쪽으로 뛰면 ${fPct(gL)}로 낮아져요.`:`오른쪽이 너무 많아 키퍼가 오른쪽으로 뛰면 ${fPct(gR)}로 낮아져요.`}</p>`; },
       scene:S=>{
         const p=S.kp/100, gL=50*p+80*(1-p), gR=90*p+20*(1-p);
         const gl=part("game1Goal","gl2",-140,10,{aim:2,dive:2,pctL:S.kp});
         const b1=part("bar","kl",165,-65,{w:64,d:58,h:Math.max(10,gL*1.45),m:S.kp===60?"green":"sun",grow:1});
         const b2=part("bar","kr",265,-65,{w:64,d:58,h:Math.max(10,gR*1.45),m:S.kp===60?"green":"acc",grow:1});
         return {B:[gl,b1,b2],L:[above(b1,`키퍼 왼쪽 ${fPct(gL)}`,{tone:S.kp===60?"ok":"sun"}),under(b2,`키퍼 오른쪽 ${fPct(gR)}`,{tone:S.kp===60?"ok":"mute"})],V:[[265,-65,155]]};
       }},
      {n:"상대의 점수",k:"직접 해보기",h:"내 비율은 상대 점수로 정해져요",legend:"키퍼의 왼쪽 선방 보너스만 바뀔 때의 균형 비율을 계산해요.",
       b:`<p>키커 점수는 그대로 두고, <b>골키퍼가 왼쪽을 막을 때 얻는 보너스</b>만 높여 보세요. 누구의 비율이 바뀔까요?</p>`,
       c:S=>{ const {pStar,qStar}=mixBonus(S.B); return ctl(range("키퍼의 왼쪽 선방 보너스","B",S.B,0,30,5,"+"+S.B+"점","없음","아주 큼"))+`<p>키퍼의 비율은 <b>${pct(qStar)} 그대로</b>인데, <b>키커의 왼쪽 비율이 ${pct(pStar)}</b>로 줄어요. 내 섞는 비율은 상대를 망설이게 만들려고 <b>상대 점수</b>로 정해져요.</p>`; },
       r:`키퍼가 왼쪽을 더 막고 싶어지니, 키커는 왼쪽을 덜 차서 키퍼의 양쪽 유혹을 다시 똑같이 맞춰요.`,
       scene:S=>{
         const {pStar,qStar}=mixBonus(S.B);
         const M=[[[50,50+S.B],[90,10]],[[80,20],[20,80]]];
         const g=matGrid(M,["키커 왼","키커 오른"],["키퍼 왼","키퍼 오른"],{ox:-145,oy:20,cell:106,sp:122,sc:.6,id:"mx"});
         const b1=part("bar","mp1",175,-105,{w:64,d:58,h:Math.max(10,pStar*150),m:"sun",grow:1});
         const b2=part("bar","mq1",275,-105,{w:64,d:58,h:Math.max(10,qStar*150),m:"acc",grow:1});
         return {B:[...g.B,b1,b2],L:[above(b1,`키커 왼 ${pct(pStar)}`,{tone:"sun"}),under(b2,`키퍼 왼 ${pct(qStar)}`)],V:[[275,-105,155]]};
       }},
      {n:"사람의 무작위",k:"직접 해보기",h:"사람은 무작위를 잘 못 만들어요",legend:"진짜 동전 20번은 평균 50%쯤 번갈아 바뀌고, 4번 연속도 흔해요.",
       b:`<p>무작위처럼 보이게 <b>왼쪽·오른쪽을 20번</b> 눌러 보세요. 사람은 같은 쪽이 이어지면 일부러 바꾸는 버릇이 있어요.</p>`,
       c:S=>{ const t=tapStats(S.taps); return ctl(`<div class="lb">방향 누르기 (${S.taps.length} / 20)</div><div class="picks"><button type="button" data-act="tapL">왼쪽</button><button type="button" data-act="tapR">오른쪽</button><button type="button" data-act="autoTap">동전 채우기</button><button type="button" data-act="clrTap">비우기</button></div>`)+`<p>${S.taps.length<6?`지금 ${S.taps.length}번 눌렀어요. 20번까지 누르거나 동전으로 채워 보세요.`:`바꾼 비율 <b>${pct(t.swPct)}</b>, 최대 연속 <b>${t.maxR}번</b>. ${t.swPct>.62?"너무 자주 번갈아 눌러 상대에게 읽혀요.":t.maxR<=2?"연속이 짧아 어색해요. 진짜 동전은 4번 연속도 흔해요.":"진짜 무작위에 꽤 가까운 흐름이에요."}`}</p>`; },
       r:`우연과 진짜 패턴을 구별하는 법은 ‘통계와 데이터’ 앱에서 이어서 볼 수 있어요.`,
       scene:S=>{
         const B=seq(20,i=>{
           const v=S.taps[i], x=-245+(i%10)*54, y=i<10?-55:35;
           return {id:"tp"+i,x,y,z:0,w:42,d:42,h:v===undefined?6:30,top:v===undefined?"":v===0?"왼":"오",ts:16,tone:v===undefined?"ghost":v===0?"sun":"acc"};
         });
         const t=tapStats(S.taps);
         return {B,L:[{id:"tpt",x:0,y:-125,z:40,dy:-14,text:S.taps.length?`왼 ${t.left} · 오른 ${t.right} · 최대 연속 ${t.maxR}번`:"20칸을 채워 보세요",tone:"sun"}],V:[[-260,-70,50],[260,80,0]]};
       }},
      {n:"동전으로 섞기",k:"직접 해보기",h:"머리가 아니라 도구로 섞어요",legend:"도구를 굴릴 때마다 시드 난수로 무작위 결과를 뽑아요.",
       b:`<p>사람이 직접 섞으면 버릇이 남아요. 그래서 원하는 비율에 맞는 <b>동전·카드·주사위</b>로 결정하면 상대가 절대 못 읽어요.</p>`,
       c:S=>ctl(picks("원하는 왼쪽 비율","tool",TOOLS.map(x=>x.nm),S.tool)+GAP+act("rollTool","도구 굴려 보기"))+`<p>${S.tLog.length?`방금 결과: <b>${S.tLog.at(-1)[0]}</b> (${S.tLog.length}번 중 왼쪽 ${S.tLog.filter(x=>x[1]).length}번)`:`버튼을 눌러 <b>${TOOLS[S.tool].p}%</b> 비율로 골라 보세요.`}</p>`,
       r:`카드 게임이나 경기에서 시계 초침을 보고 방향을 고르는 것도 머릿속 버릇을 지우는 방법이에요.`,
       scene:S=>{
         const last=S.tLog.at(-1), L=[];
         let B=[];
         if(S.tool===0){
           const c={id:"cn",x:-55,y:-55,z:0,w:110,d:110,h:18,...CYL,top:last?(last[1]?"앞":"뒤"):"동전",ts:24,tone:last?(last[1]?"sun":"acc"):"sun"};
           B=[c]; L.push(under(c,"앞 50% · 뒤 50%"));
         }else if(S.tool===1){
           B=seq(10,i=>part("doc","cd"+i,-225+i*50,0,{w:36,d:18,h:56,m:i<6?"sun":"acc"}));
           L.push({id:"cdl",x:0,y:50,z:0,dy:36,text:"노란 카드 6장(60%) = 왼쪽",tone:"sun"});
         }else{
           B=seq(6,i=>({id:"dc"+i,x:-195+i*70,y:-28,z:0,w:54,d:54,h:54,top:String(i+1),ts:22,tone:i<4?"sun":"acc"}));
           L.push({id:"dcl",x:0,y:55,z:0,dy:34,text:"눈 1~4(67%) = 왼쪽 · 눈 5~6 = 오른쪽",tone:"sun"});
         }
         if(last) L.push({id:"rl",x:0,y:-115,z:60,dy:-10,text:last[0],tone:last[1]?"sun":"ok"});
         return {B,L,V:[[-220,0,70],[220,0,70]]};
       }}
    ]};
})();

/* ═════════ 5. 한쪽이 얻으면 한쪽이 잃어요 (ZEROSUM) ═════════ */
const ZEROSUM=(()=>{
  const Z2=[[[3,-3],[-2,2]],[[-1,1],[4,-4]]];
  const Z3=[[4,-2,5],[3,2,6],[-1,1,3]], ZR=["A","B","C"], ZC=["X","Y","Z"];
  const Z3m=mid=>[[4,-2,5],[3,mid,6],[-1,1,3]];
  const ZM=[[4,-2],[-1,3]];
  const CMP=[
    {nm:"제로섬 (합 늘 0)",r:["위","아래"],c:["왼","오른"],M:[[[3,-3],[-2,2]],[[-1,1],[4,-4]]]},
    {nm:"사슴 사냥 (합 3~12)",r:["사슴","토끼"],c:["사슴","토끼"],M:[[[6,6],[0,3]],[[3,0],[3,3]]]},
    {nm:"두 농부 (합 0~6)",r:["돕기","외면"],c:["돕기","외면"],M:[[[3,3],[-2,5]],[[5,-2],[0,0]]]}
  ];
  return {id:"zero-sum",title:"한쪽이 얻으면 한쪽이 잃어요",sub:"점수 합이 늘 0인 판에서는, 최악을 막는 수가 곧 균형이 돼요.",legend:"맥시민·미니맥스·안장점과 섞는 값은 모두 코드로 계산해요.",
    key:"제로섬 영합 게임 맥시민 미니맥스 안장점 폰 노이만 최소극대 정리",
    init:()=>({step:0,zr:1,zc:1,mid:2,zp:40,cmp:0,cmpC:0}),
    enter:S=>{ S.zr=1; S.zc=1; S.mid=2; S.zp=40; S.cmp=0; S.cmpC=0; },
    goals:[["합이 늘 0인 제로섬 표",0],["최악 막기(맥시민·미니맥스)",1],["안장점 찾기",3],["안장점 없을 때 섞어 풀기",4],["게임의 값과 비제로섬 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["두 사람 점수 합","늘 0",1],["적을 숫자","내 점수 하나",0]];
      if(s===1){ const z=solveZero(Z3); return [["고른 행의 최악",sg(z.rMin[S.zr])+"점",1],["맥시민 (가장 안전)",`B (${sg(z.maximin)})`,0]]; }
      if(s===2){ const z=solveZero(Z3); return [["고른 열의 최대",sg(z.cMax[S.zc])+"점",1],["미니맥스 (최소 억제)",`Y (${sg(z.minimax)})`,0]]; }
      if(s===3){ const z=solveZero(Z3m(S.mid)); return [["맥시민 / 미니맥스",`${sg(z.maximin)} / ${sg(z.minimax)}`,0],["안장점",z.saddles.length?`(B, Y) = ${sg(S.mid)}`:"없음",1]]; }
      if(s===4){ const p=S.zp/100, eX=4*p-(1-p), eY=-2*p+3*(1-p); return [["상대 X일 때",f1(eX),0],["상대 Y일 때",f1(eY),0],["보장 최솟값",f1(Math.min(eX,eY)),1]]; }
      if(s===5) return [["순수 틈","−1 ~ +3",0],["게임의 값","+1.0",1]];
      const c=CMP[S.cmp], [a,b]=c.M[Math.floor(S.cmpC/2)][S.cmpC%2]; return [["나 / 상대",`${sg(a)} / ${sg(b)}`,0],["둘의 합",sg(a+b)+"점",1]];
    },
    steps:[
      {n:"합이 늘 0",k:"개념",h:"내가 얻은 만큼 상대가 잃어요",legend:EX,
       b:`<p>구슬 치기처럼 내가 3개를 따면 상대는 꼭 3개를 잃는 판이 있어요. 두 점수의 합이 늘 0이라 <b>제로섬 게임</b>이라고 해요.</p><p>상대 점수는 내 점수의 반대라서, 표에는 <b>내 점수 하나만</b> 적어도 돼요.</p>`,
       scene:()=>{
         const g=matGrid(Z2,["나 위","나 아래"],["상대 왼","상대 오른"],{sc:12,id:"z0"});
         return {B:g.B,L:[{id:"z0t",x:0,y:-175,z:75,dy:-10,text:"어느 칸이든 두 점수의 합 = 0",tone:"sun"}],V:[[0,0,85]]};
       }},
      {n:"최악을 막기",k:"직접 해보기",h:"가장 나쁜 경우부터 따져요",
       b:`<p>상대는 내 점수를 최대한 깎으려 해요. 그래서 행마다 <b>가장 작은 값(최악)</b>을 찾고, 그중 가장 큰 행을 골라요. 이게 <b>맥시민</b>이에요.</p>`,
       c:S=>{ const z=solveZero(Z3); return ctl(picks("살펴볼 내 선택","zr",ZR,S.zr))+`<p>행 <b>${ZR[S.zr]}</b>의 최악은 <b>${sg(z.rMin[S.zr])}점</b>이에요. 세 행의 최악(−2, +2, −1) 중 가장 나은 <b>B(+2)</b>가 가장 안전해요.</p>`; },
       scene:S=>{
         const z=solveZero(Z3);
         const g=matGrid(Z3,ZR,ZC,{single:1,sc:9.5,showA:(r,c)=>r===S.zr&&Z3[r][c]===z.rMin[r],dim:(r)=>r!==S.zr,rowOn:S.zr,id:"z1"});
         return {B:g.B,L:[{id:"z1t",x:0,y:-200,z:85,dy:-10,text:`행 ${ZR[S.zr]}의 최악 = ${sg(z.rMin[S.zr])}점`,tone:S.zr===1?"ok":"sun"}],V:[[0,0,90]]};
       }},
      {n:"상대의 방어",k:"직접 해보기",h:"상대는 내 최대를 줄이려 해요",
       b:`<p>이번엔 상대 차례예요. 상대는 열마다 내가 얻을 <b>가장 큰 값</b>을 보고, 그 최대가 가장 작은 열을 골라요. 이게 <b>미니맥스</b>예요.</p>`,
       c:S=>{ const z=solveZero(Z3); return ctl(picks("상대가 고를 열","zc",ZC,S.zc))+`<p>열 <b>${ZC[S.zc]}</b>에서 내가 얻을 최대는 <b>${sg(z.cMax[S.zc])}점</b>이에요. 상대는 세 최대(+4, +2, +6) 중 가장 작은 <b>Y(+2)</b>로 나를 묶어요.</p>`; },
       scene:S=>{
         const z=solveZero(Z3);
         const g=matGrid(Z3,ZR,ZC,{single:1,sc:9.5,showB:(r,c)=>c===S.zc&&Z3[r][c]===z.cMax[c],dim:(r,c)=>c!==S.zc,colOn:S.zc,id:"z2"});
         return {B:g.B,L:[{id:"z2t",x:0,y:-200,z:85,dy:-10,text:`열 ${ZC[S.zc]}의 최대 = ${sg(z.cMax[S.zc])}점`,tone:S.zc===1?"ok":"sun"}],V:[[0,0,90]]};
       }},
      {n:"안장점",k:"직접 해보기",h:"두 답이 한 칸에서 만나요",
       b:`<p>내 최악의 최선(맥시민)과 상대의 최소 억제(미니맥스)가 같아지는 칸을 <b>안장점</b>이라고 해요. 가운데 칸의 점수를 바꿔 보세요.</p>`,
       c:S=>{ const z=solveZero(Z3m(S.mid)); return ctl(range("(B, Y) 칸 점수","mid",S.mid,-1,5,1,sg(S.mid)+"점","−1점","+5점"))+`<p>맥시민 <b>${sg(z.maximin)}</b>, 미니맥스 <b>${sg(z.minimax)}</b>. ${z.saddles.length?`둘이 <b>(B, Y)에서 딱 만나 안장점</b>이 돼요!`:`두 값이 벌어져(${sg(z.maximin)} < ${sg(z.minimax)}) <b>안장점이 사라졌어요.</b>`}</p>`; },
       r:`행에서는 가장 작고 열에서는 가장 큰 모양이 말안장을 닮아서 ‘안장점’이라고 불러요.`,
       scene:S=>{
         const M=Z3m(S.mid), z=solveZero(M);
         const g=matGrid(M,ZR,ZC,{single:1,sc:9.5,showA:(r,c)=>M[r][c]===z.rMin[r],showB:(r,c)=>M[r][c]===z.cMax[c],showEq:(r,c)=>z.saddles.some(([a,b])=>a===r&&b===c),sel:(r,c)=>r===1&&c===1,id:"z3"});
         return {B:g.B,L:[{id:"z3t",x:0,y:-200,z:85,dy:-10,text:z.saddles.length?`안장점 (B, Y) = ${sg(S.mid)}`:"안장점 없음 (섞어야 해요)",tone:z.saddles.length?"ok":"bad"}],V:[[0,0,90]]};
       }},
      {n:"섞어 풀기",k:"직접 해보기",h:"안장점이 없으면 섞어서 값을 구해요",
       b:`<p>이 2×2 표는 맥시민이 −1, 미니맥스가 +3이라 안장점이 없어요. A와 B를 섞어서 <b>보장되는 최솟값</b>을 끌어올려 보세요.</p>`,
       c:S=>{ const p=S.zp/100, eX=4*p-(1-p), eY=-2*p+3*(1-p), mn=Math.min(eX,eY); return ctl(range("A를 고를 비율","zp",S.zp,0,100,5,S.zp+"%","B만 (0%)","A만 (100%)"))+`<p>상대가 X면 <b>${f1(eX)}</b>, Y면 <b>${f1(eY)}</b>. ${S.zp===40?"<b>A 40%·B 60%에서 둘 다 +1.0!</b> 하나만 고를 때(−1)보다 2점 올랐어요.":"두 막대 중 낮은 쪽이 상대가 노릴 값이에요. 40% 근처로 맞춰 보세요."}</p>`; },
       scene:S=>{
         const p=S.zp/100, eX=4*p-(1-p), eY=-2*p+3*(1-p), mn=Math.min(eX,eY);
         const g=matGrid(ZM,["나 A","나 B"],["상대 X","상대 Y"],{single:1,ox:-150,oy:20,cell:106,sp:122,sc:11,id:"zm"});
         const b1=part("bar","zx",150,-105,{w:54,d:50,h:pH(eX,18),m:eX<0?"bad":"acc",grow:1});
         const b2=part("bar","zy",230,-105,{w:54,d:50,h:pH(eY,18),m:eY<0?"bad":"sun",grow:1});
         const b3=part("bar","zn",310,-105,{w:54,d:50,h:pH(mn,18),m:S.zp===40?"green":"steel",grow:1});
         return {B:[...g.B,b1,b2,b3],L:[above(b1,`X ${f1(eX)}`),under(b2,`Y ${f1(eY)}`),above(b3,`보장 ${f1(mn)}`,{tone:S.zp===40?"ok":"mute"})],V:[[310,-105,120]]};
       }},
      {n:"게임의 값",k:"개념",h:"섞으면 누구도 더 못 얻어요",legend:"앞 단계 표(4, −2 / −1, 3)에서 섞기 전과 후를 견준 그림이에요.",
       b:`<p>하나만 고르면 내 보장은 −1, 상대의 억제는 +3으로 틈이 남아요. 섞어서 내면 나는 <b>A 40%</b>, 상대는 <b>X 50%</b>로 둘 다 <b>+1.0</b>에서 만나요.</p><p>수학자 존 폰 노이만은 <b>유한한 제로섬 게임은 섞는 전략까지 넣으면 두 최선이 언제나 한 값에서 만난다</b>고 증명했어요.</p>`,
       r:`이 값을 ‘게임의 값’이라고 해요. 체스처럼 차례가 이어지는 보드게임 전략은 ‘놀이와 확률’ 앱에서 이어서 볼 수 있어요.`,
       scene:()=>{
         const l=part("bar","vl",-230,0,{w:76,d:68,h:18,m:"bad"}), m=part("game1Cell","vm",0,0,{w:116,d:116,h:56,va:1,single:1,eq:1,ta:"+1.0"}), r=part("bar","vr",230,0,{w:76,d:68,h:68,m:"acc"});
         return {B:[l,m,r],L:[under(l,"순수 보장 −1"),above(m,"게임의 값 +1.0",{tone:"ok"}),under(r,"순수 억제 +3")],W:[{...link(l,m),arrow:1,flow:go2(1.4,"sun",2)},{...link(r,m),arrow:1,flow:go2(1.4,"acc",2)}]};
       }},
      {n:"합이 0이 아니면",k:"직접 해보기",h:"둘 다 커질 수 있는 판은 달라요",legend:EX,
       b:`<p>제로섬에서는 내가 이기면 상대가 꼭 잃어서 협력할 여지가 없어요. 하지만 <b>합이 달라지는 판</b>에서는 둘 다 커질 수 있어요.</p>`,
       c:S=>{ const c=CMP[S.cmp], r=Math.floor(S.cmpC/2), k=S.cmpC%2, [a,b]=c.M[r][k]; return ctl(picks("판 고르기","cmp",CMP.map(x=>x.nm),S.cmp)+GAP+picks("칸 고르기","cmpC",["(1,1)","(1,2)","(2,1)","(2,2)"],S.cmpC))+`<p>나 <b>${sg(a)}</b>, 상대 <b>${sg(b)}</b>, 둘의 합 <b>${sg(a+b)}</b>. ${S.cmp===0?"어느 칸을 골라도 합이 0이라 파이를 키울 수 없어요.":"선택에 따라 전체 합이 달라져요. 현실의 거래와 협력은 대부분 이런 판이에요."}</p>`; },
       scene:S=>{
         const c=CMP[S.cmp], r0=Math.floor(S.cmpC/2), c0=S.cmpC%2, [a,b]=c.M[r0][c0], sm=a+b;
         const g=matGrid(c.M,c.r,c.c,{ox:-145,oy:20,cell:106,sp:122,sc:8,sel:(r,k)=>r===r0&&k===c0,hit:(r,k)=>["cmpC",r*2+k],id:"cp"});
         const b1=part("bar","ca",150,-105,{w:52,d:50,h:pH(a,10),m:a<0?"bad":"sun",grow:1});
         const b2=part("bar","cb",228,-105,{w:52,d:50,h:pH(b,10),m:b<0?"bad":"acc",grow:1});
         const b3=part("bar","cs",306,-105,{w:52,d:50,h:pH(sm,10),m:sm>0?"green":"steel",grow:1});
         return {B:[...g.B,b1,b2,b3],L:[above(b1,`나 ${sg(a)}`),under(b2,`상대 ${sg(b)}`),above(b3,`합 ${sg(sm)}`,{tone:sm>0?"ok":"mute"})],V:[[306,-105,150]]};
       }}
    ]};
})();

return [BEST, COORD, CHICKEN, MIXED, ZEROSUM];
})();
