"use strict";
/* ═════════ 2장 전용 부품 (이름은 maker2로 시작) ═════════ */
(()=>{
  // X축 원기둥 도우미: (x0, yc, zc)에서 +x 방향으로 len만큼 뻗는 원기둥
  function cylX(x0,len,yc,zc,r,m,rot=0,n=16){
    let s="";
    const pt=(x,a)=>[x,yc+r*Math.cos(a),zc+r*Math.sin(a)];
    const a0=-Math.PI/4, step=Math.PI/n;
    for(let i=0;i<n;i++){
      const t1=a0+i*step, t2=t1+step, mid=(t1+t2)/2;
      const fill=Math.sin(mid)>Math.cos(mid)?m[0]:m[1];
      s+=pg([pt(x0,t1),pt(x0+len,t1),pt(x0+len,t2),pt(x0,t2)],fill,NOL);
    }
    const cap=Array.from({length:20},(_,i)=>pt(x0+len,i*Math.PI/10));
    s+=pg(cap,m[2]);
    // 회전이 눈에 보이게 줄무늬와 끝면 점을 그려요
    const sa=rot%(Math.PI*2), sa2=(rot+Math.PI)%(Math.PI*2);
    for(const ang of [sa,sa2]){
      const k=((ang+Math.PI/4)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI/4;
      if(k>-Math.PI/4+.1&&k<3*Math.PI/4-.1) s+=line([pt(x0+2,k),pt(x0+len-2,k)],"rgba(35,33,29,.45)",2);
    }
    const [dx,dy]=P(...pt(x0+len,rot).map((v,i)=>i?v*(.65)+([yc,zc][i-1])*.35:v));
    s+=`<circle class="n" cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${Math.max(2.2,r*.14).toFixed(1)}" style="fill:var(--sun)"/>`;
    return s;
  }
  // 날아가는 칩 도우미
  function flyChips(x,y,z,spin,cnt=4,col="#eeb04a"){
    let s="";
    for(let i=0;i<cnt;i++){
      const ph=((spin*1.4+i/cnt)%1+1)%1;
      const cx=x+ph*28+(i%2?6:-6), cy=y+18+ph*26, cz=z+Math.sin(ph*Math.PI)*24-ph*10;
      const [a,b]=P(cx,cy,cz);
      s+=`<path class="i" d="M${(a-4).toFixed(1)} ${b.toFixed(1)}q4-6 8 0" style="fill:none;stroke:${col};stroke-width:2.4"/>`;
    }
    return s;
  }

  // 1) 선반(Lathe): 일감이 돌고 바이트가 깎으며 칩이 나와요
  ART.maker2Lathe=(w,d,h,o)=>{
    const spin=o.spin||0, prog=o.prog??.5, op=o.op||"od", cy=d*.48, cz=h*.58;
    const r1=o.r1||26, r2=o.r2??17, len=o.len||116, bend=o.bend||0;
    const wm=MAT[o.m||"steel"], cm=MAT.acc;
    let s=cube(0,14,0,w,d-28,18,MAT.navy)+onT(6,22,w-12,8,18,"#93a3b6")+onT(6,d-30,w-12,8,18,"#93a3b6");
    // 주축대(헤드스톡)
    s+=cube(2,10,18,52,d-20,h-26,MAT.navy)+onF(10,h*.52,24,18,d-10,"#16203a",'class="k"')+onF(38,h*.58,8,8,d-10,o.st==="bad"?LED.bad:LED.ok);
    // 척
    s+=cylX(54,22,cy,cz,32,MAT.steel,spin);
    for(let i=0;i<3;i++){
      const a=spin+i*Math.PI*2/3;
      if(Math.cos(a)+Math.sin(a)>-.2) s+=cube(66,cy+22*Math.cos(a)-4,cz+22*Math.sin(a)-4,12,8,8,MAT.navy);
    }
    // 공작물
    const x0=76, cutX=x0+len*(1-prog);
    if(op==="od"){
      const uLen=Math.max(8,cutX-x0), cLen=Math.max(0,x0+len-cutX);
      s+=cylX(x0,uLen,cy,cz+bend*.3,r1,wm,spin);
      if(cLen>2) s+=cylX(x0+uLen,cLen,cy,cz+bend,r2,cm,spin);
    }else if(op==="id"){
      s+=cylX(x0,len,cy,cz,r1,wm,spin);
      const hole=Array.from({length:16},(_,i)=>[x0+len+1,cy+r2*Math.cos(i*Math.PI/8),cz+r2*Math.sin(i*Math.PI/8)]);
      s+=pg(hole,"#1c2638");
    }else if(op==="groove"){
      const g1=len*.42, gw=18;
      s+=cylX(x0,g1,cy,cz,r1,wm,spin)+cylX(x0+g1,gw,cy,cz,r2,cm,spin)+cylX(x0+g1+gw,len-g1-gw,cy,cz,r1,wm,spin);
    }else{ // part (절단)
      const g1=len*.55;
      s+=cylX(x0,g1,cy,cz,r1,wm,spin)+cylX(x0+g1,10,cy,cz,Math.max(6,r1*(1-prog*.7)),cm,spin)+cylX(x0+g1+10,len-g1-10,cy,cz,r1,wm,spin);
    }
    // 심압대(꼬리 받침)
    if(o.tail){
      const tx=x0+len+2;
      s+=cube(tx+14,cy-18,18,32,36,cz-12,MAT.steel)+cylX(tx,16,cy,cz,7,MAT.sun,0);
    }
    // 공구대와 바이트
    const tx=op==="id"?x0+len-10:op==="groove"?x0+len*.48:op==="part"?x0+len*.57:cutX;
    const ty=op==="id"?cy+r2*.5:cy+r1+4;
    s+=cube(tx-10,d-26,18,28,24,cz-16,MAT.steel)+cube(tx-5,ty,cz-5,12,Math.max(12,d-22-ty),10,MAT.sun);
    if(o.chips) s+=flyChips(tx,ty-4,cz+4,spin,o.chips===2?6:3,o.hot?"#7c8cf8":"#eeb04a");
    return s;
  };
  SIZE.maker2Lathe=[260,120,130];

  // 2) 밀링·드릴(Mill): 고정된 일감 위에서 회전하는 날이 깎고 칩이 나와요
  ART.maker2Mill=(w,d,h,o)=>{
    const spin=o.spin||0, prog=o.prog??.55, op=o.op||"mill", flutes=o.flutes||4;
    const vibe=o.vibe||0, clamp=o.clamp??0, depth=o.depth||18, cw=o.cw||26;
    const jx=vibe?Math.sin(spin*9)*vibe*3:0;
    let s=cube(0,0,0,w,d,16,MAT.navy)+onT(8,d*.28,w-16,6,16,"#24304a")+onT(8,d*.68,w-16,6,16,"#24304a");
    // 고정 장치 + 일감
    const bx=34, by=32, bw=w-68, bd=d-64, bh=34;
    if(clamp===0){ // 바이스
      s+=cube(bx-6,by-14,16,bw+12,14,24,MAT.steel)+cube(bx,by,16,bw,bd,bh,MAT[o.m||"steel"]);
      s+=cube(bx-6,by+bd,16,bw+12,16,24,MAT.steel)+cylX(bx+bw*.42,24,by+bd+16,28,6,MAT.navy,0);
    }else if(clamp===1){ // V블록 + 둥근 봉
      s+=cube(bx+10,by-6,16,32,bd+12,20,MAT.steel)+cube(bx+bw-42,by-6,16,32,bd+12,20,MAT.steel);
      s+=cylX(bx+4,bw-8,d/2,36,16,MAT[o.m||"steel"],0);
    }else if(clamp===2){ // 스텝 클램프 + 얇은 판
      s+=cube(bx-8,by-6,16,bw+16,bd+12,16,MAT[o.m||"steel"]);
      for(const cx of [bx+12,bx+bw-28]) s+=cube(cx,by-14,16,18,16,22,MAT.sun)+cube(cx,by+bd+4,16,18,16,22,MAT.sun);
    }else{ // 고정 불량(틀어짐)
      s+=cube(bx+8,by+8,16,bw-12,bd-12,bh,MAT.bad);
    }
    const topZ=16+(clamp===2?16:bh);
    const tx=op==="drill"?w/2:bx+14+(bw-28)*prog;
    // 깎인 홈 또는 구멍
    if(op==="drill"){
      s+=disc(w/2,d/2,topZ+.5,cw*.45,"#1a2438");
    }else{
      const sl=Math.max(10,tx-bx+8);
      s+=onT(bx,d/2-cw/2,sl,cw,topZ+.4,clamp===3?"#7a2b20":"var(--acc)");
    }
    // 주축과 회전날
    const tipZ=op==="drill"?topZ-depth*prog+6:topZ-Math.min(12,depth*.45)+4;
    const r=Math.max(8,cw*.42), bitH=52;
    s+=cyl(tx+jx,d/2,tipZ,r,bitH,MAT.sun);
    // 날 홈(회전 표현)
    for(let i=0;i<flutes;i++){
      const a=spin+i*Math.PI*2/flutes;
      if(Math.cos(a)+Math.sin(a)>0){
        const a2=a+.7;
        s+=line([[tx+jx+r*Math.cos(a),d/2+r*Math.sin(a),tipZ+2],[tx+jx+r*Math.cos(a2),d/2+r*Math.sin(a2),tipZ+bitH-4]],"#35445f",2);
      }
    }
    s+=cyl(tx+jx,d/2,tipZ+bitH,r*1.45,32,MAT.navy)+cube(tx+jx-22,d/2-22,tipZ+bitH+30,44,44,24,MAT.steel);
    if(o.chips) s+=flyChips(tx+jx,d/2,tipZ+4,spin,o.chips===2?6:3,"#eeb04a");
    if(vibe>.4){
      const [vx,vy]=P(tx,d/2,tipZ+24);
      s+=`<path class="i" d="M${(vx-28).toFixed(1)} ${(vy-8).toFixed(1)}l5-6-5-6M${(vx+28).toFixed(1)} ${(vy-8).toFixed(1)}l-5-6 5-6" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`;
    }
    return s;
  };
  SIZE.maker2Mill=[220,150,170];

  // 3) 절삭 날 확대(Tool): 재료·코팅·경사각·마모·칩 모양을 보여 줘요
  ART.maker2Tool=(w,d,h,o)=>{
    const matK=o.matK||0, coat=o.coat||0, wear=o.wear||0, ang=o.ang||0, nose=o.nose||1, chipK=o.chipK??1;
    const tMat=[MAT.steel,MAT.navy,MAT.white,MAT.teal][matK%4];
    const cFill=coat===1?"#f4c44e":coat===2?"#9a7ee0":tMat[0];
    const y0=d*.28, yd=d*.44, tilt=ang*.8;
    // 아래 공작물 조각
    let s=cube(0,y0-10,0,w*.68,yd+20,34,MAT.acc)+cube(w*.62,y0-10,0,w*.38,yd+20,22,MAT.steel);
    // 공구 홀더
    s+=cube(w*.46,y0+4,48,w*.52,yd-8,38,MAT.navy);
    // 절삭 인서트(날)
    const tipX=w*.54, tipZ=26, backX=w*.78, topX=tipX+10+tilt;
    const poly=[[tipX,y0,tipZ],[backX,y0,tipZ+14],[backX,y0,tipZ+46],[topX,y0,tipZ+46]];
    const polyF=[[tipX,y0+yd,tipZ],[backX,y0+yd,tipZ+14],[backX,y0+yd,tipZ+46],[topX,y0+yd,tipZ+46]];
    s+=pg([poly[3],poly[2],polyF[2],polyF[3]],cFill)+pg(polyF,tMat[1])+pg([poly[1],poly[2],polyF[2],polyF[1]],tMat[2]);
    // 날 끝 반지름 / 마모 표현
    const [tx,ty]=P(tipX,y0+yd*.5,tipZ+3);
    s+=`<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(3+nose*2.5).toFixed(1)}" style="fill:${wear>.35?"var(--bad)":cFill}"/>`;
    if(wear>.15) s+=`<circle class="n" cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(6+wear*11).toFixed(1)}" style="fill:var(--bad);opacity:${Math.min(.65,wear*.6).toFixed(2)}"/>`;
    // 칩 모양: 0 길게 감김, 1 짧은 C자(정상), 2 부서짐/과열
    const chCol=o.hot?"#6a79e8":chipK===2?"#b4412f":"#eeb04a";
    if(chipK===0){
      s+=line([[tipX,y0+yd*.5,tipZ+6],[tipX-12,y0+yd*.5,tipZ+34],[tipX-34,y0+yd*.5,tipZ+48],[tipX-18,y0+yd*.5,tipZ+68],[tipX-44,y0+yd*.5,tipZ+82]],chCol,4);
    }else if(chipK===1){
      for(let i=0;i<3;i++) s+=line([[tipX-4-i*20,y0+yd*.5,tipZ+12+i*18],[tipX-16-i*20,y0+yd*.5,tipZ+24+i*18],[tipX-24-i*20,y0+yd*.5,tipZ+18+i*18]],chCol,3.5);
    }else{
      for(let i=0;i<5;i++){
        const [cx,cy]=P(tipX-8-i*14,y0+yd*(.3+(i%3)*.2),tipZ+12+i*11);
        s+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.4" style="fill:${chCol}"/>`;
      }
    }
    return s;
  };
  SIZE.maker2Tool=[180,120,120];
})();

/* ═════════ 기존 레슨 KEEP["cut"] 확장 (5단계 → 8단계) ═════════ */
{
  const FLUTES=[2,4,6], RPM0=1000, F0=300, VOL=45;
  const feed=S=>S.fz*FLUTES[S.fl]*RPM0;
  const mrr=S=>S.ap*S.ae*F0/1000;
  const CHIPS=[
    ["짧은 C자 칩","칩이 톡톡 끊어져 안전하게 빠져나가요. 가장 다루기 좋은 상태예요.",1,0,0,"ok"],
    ["길게 감기는 칩","국수처럼 길어져 공구나 일감에 감겨요. 이송을 조금 올리거나 칩 브레이커를 써요.",0,.2,0,"busy"],
    ["파랗게 탄 칩","마찰열이 너무 높아요. 절삭 속도를 낮추고 절삭유로 식혀 줘야 해요.",1,.55,1,"bad"],
    ["무뎌진 날","날 끝이 닳아 힘이 커지고, 떨림 소리와 거친 면이 함께 나타나요.",2,.9,1,"bad"]
  ];
  more(KEEP["cut"],{
    init:{fz:0.10,fl:1,ap:3,ae:10,ch:0,ang2:0},
    acts:{cutSpin:(S,dt)=>{ S.ang2=(S.ang2||0)+dt*4.2; }},
    goals:[["한 날당 깎는 두께",0],["1분 동안 깎는 부피",1],["칩 모양과 무뎌진 날",2]],
    steps:[
      {n:"날당 이송",k:"직접 해보기",h:"한 날이 한 번에 깎는 두께예요",legend:SIM,auto:["cutSpin",16],
       b:`<p>날 하나가 한 번에 깎는 두께를 <b>날당 이송</b>이라고 해요. 회전수는 분당 1,000회로 둘게요.</p>`,
       c:S=>ctl(range("날당 이송","fz",S.fz,0.04,0.20,0.02,S.fz.toFixed(2)+" mm/날","얇게","두껍게")+picks("날 수","fl",FLUTES.map(n=>n+"날"),S.fl))+`<p>${S.fz.toFixed(2)} × ${FLUTES[S.fl]}날 × 1,000 = <b>분당 ${num(feed(S))} mm</b>예요.${S.fz>=0.16?" 부하가 커져요.":""}</p>`,
       r:`칩이 튀므로 보호 안경을 꼭 쓰고, 도는 공구 근처에선 장갑을 벗어요.`,
       hud:S=>[["날당 이송",S.fz.toFixed(2)+" mm",0],["이송 속도",num(feed(S))+" mm/분",1]],
       scene:S=>{
         const m=part("maker2Mill","m2",-95,0,{spin:S.ang2,prog:(S.ang2*.08)%1,flutes:FLUTES[S.fl],chips:S.fz>.12?2:1,cw:28});
         const b=part("bar","fb",165,0,{h:Math.max(12,feed(S)*.14),m:S.fz>=.16?"sun":"acc",grow:1});
         return {B:[m,b],L:[under(m,`${FLUTES[S.fl]}날 공구`),above(b,`분당 ${num(feed(S))} mm`,{tone:S.fz>=.16?"sun":""})],V:[[165,0,180]]};
       }},
      {n:"깎는 양",k:"직접 해보기",h:"1분 동안 얼마나 깎아 낼까요?",legend:SIM,auto:["cutSpin",16],
       b:`<p><b>깊이 × 폭 × 이송</b>이 1분 절삭량이에요. 분당 300 mm로 45 cm³를 깎아 봐요.</p>`,
       c:S=>{ const v=mrr(S), t=VOL/v; return ctl(range("깎는 깊이","ap",S.ap,1,6,1,S.ap+" mm","얕게","깊게")+range("깎는 폭","ae",S.ae,4,16,2,S.ae+" mm","좁게","넓게"))+`<p>1분에 <b>${v.toFixed(1)} cm³</b>, 약 <b>${t.toFixed(1)}분</b> 걸려요.${v>18?" 모터에 무리가 가요.":""}</p>`; },
       r:`깊이는 기계를 멈춘 뒤 재고, 칩은 보호 장갑을 끼고 솔로 치워요.`,
       hud:S=>[["절삭량",mrr(S).toFixed(1)+" cm³/분",1],["45 cm³ 시간",(VOL/mrr(S)).toFixed(1)+"분",0]],
       scene:S=>{
         const v=mrr(S), m=part("maker2Mill","m2",-95,0,{spin:S.ang2,prog:(S.ang2*.07)%1,depth:S.ap*4,cw:14+S.ae*1.4,chips:v>10?2:1,vibe:v>18?.8:0});
         const b=part("bar","mb",165,0,{h:Math.max(10,v*6.2),m:v>18?"bad":"acc",grow:1});
         return {B:[m,b],L:[under(m,`깊이 ${S.ap} · 폭 ${S.ae} mm`),above(b,`${v.toFixed(1)} cm³/분`,{tone:v>18?"bad":"sun"})],V:[[165,0,185]]};
       }},
      {n:"칩과 마모",k:"직접 해보기",h:"칩을 보면 날의 상태가 보여요",legend:EX,
       b:`<p>깎여 나온 조각인 <b>칩</b>의 색과 모양은 작업이 잘되는지 알려 주는 신호예요. 상태를 눌러 비교해 봐요.</p>`,
       c:S=>ctl(picks("가공 상태","ch",CHIPS.map(c=>c[0]),S.ch))+`<p>${CHIPS[S.ch][1]}</p>`,
       r:`긴 칩은 절대 맨손으로 당기지 말아요. 보호 안경을 쓰고, 기계를 멈춘 뒤 보호 장갑과 갈고리로 치워요.`,
       hud:S=>[["상태",CHIPS[S.ch][0],1],["날 상태",["좋음","주의","과열","교체 필요"][S.ch],0]],
       scene:S=>{
         const [nm,,ck,wr,ht,st]=CHIPS[S.ch];
         const t=part("maker2Tool","tl",-95,0,{matK:1,coat:1,chipK:ck,wear:wr,hot:ht});
         const d=[[0.2,0.22,0.21,0.23,0.22],[0.3,0.45,0.35,0.6,0.5],[0.4,0.55,0.7,0.82,0.9],[0.5,0.65,0.85,0.92,0.98]][S.ch];
         const mon=part("monitor","mon",155,0,{data:d,st});
         return {B:[t,mon],L:[under(t,nm,{tone:st==="ok"?"ok":st==="bad"?"bad":"sun"}),above(mon,"절삭 힘·열",{tone:st==="bad"?"bad":"mute"})]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 1: TOOLMAT 날은 무엇으로 만들까 ═════════ */
const TOOLMAT=(()=>{
  const MATS=[
    ["고속도강","HSS",55,90,600,0,"단단하고 충격에 잘 버텨 드릴과 복잡한 날에 많이 써요. 600°C쯤 넘으면 물러져요."],
    ["초경합금","카바이드",80,62,900,1,"금속 가루를 굳혀 만들어요. 빠르고 오래 버텨 공장 CNC의 주력 날이에요."],
    ["세라믹","세라믹",92,28,1200,2,"1,200°C 넘는 열도 견뎌요. 대신 충격에 약해 단단한 쇠를 매끄럽게 깎을 때 써요."],
    ["다이아몬드","PCD",99,22,700,3,"가장 단단해 알루미늄을 거울처럼 깎아요. 다만 고온에서 철과 반응해 쇠에는 못 써요."]
  ];
  const COATS=[
    ["코팅 없음",0,1.0,20,"날 재료가 일감과 바로 맞닿아 마찰열이 금방 쌓여요."],
    ["TiN (금색)",1,1.3,35,"얇은 금색 막이 마찰을 줄여 칩이 잘 미끄러지고 수명이 늘어요."],
    ["TiAlN (보라)",2,1.6,50,"열이 올라도 단단한 산화막을 만들어 고속 가공에서 오래 버텨요."]
  ];
  const WORKS=["알루미늄","연강","열처리강","스테인리스"];
  const TSHORT=["고속도강","초경","세라믹","다이아"];
  const MATCH=[
    [[1,"괜찮지만 날이 빨리 닳아요."],[2,"아주 좋아요! 매끈하고 빠르게 깎여요."],[0,"알루미늄이 잘 달라붙어 어울리지 않아요."],[2,"최고예요! 닳지 않고 거울처럼 깎여요."]],
    [[1,"천천히 깎을 때는 쓸 수 있어요."],[2,"가장 균형이 좋아 공장에서 널리 써요."],[1,"매끄러운 정삭엔 쓰지만 충격엔 잘 깨져요."],[0,"안 돼요! 다이아몬드 탄소가 뜨거운 철에 녹아들어요."]],
    [[0,"안 돼요! 일감이 더 단단해 날이 바로 닳아요."],[1,"아주 천천히 깎아야 겨우 버텨요."],[2,"딱 맞아요! 높은 열에도 단단함을 지켜요."],[0,"안 돼요! 고온에서 철과 화학 반응을 일으켜요."]],
    [[1,"끈적여 열이 많아지니 아주 천천히 써야 해요."],[2,"가장 잘 맞아요! 튼튼한 코팅 초경이 열을 버텨요."],[0,"끈적한 칩과 충격 탓에 잘 깨질 수 있어요."],[0,"안 돼요! 철 성분 때문에 다이아몬드가 금방 상해요."]]
  ];
  const temp=v=>Math.round(220+4.8*Math.pow(v,0.85));
  const wearIdx=v=>Math.min(1,Math.pow(Math.max(0,v-60)/180,1.6));
  // 테일러 공구 수명: V * T^0.25 = 320 -> T = (320 / V)^4 (분)
  const life=v=>Math.pow(320/v,4);
  const partsPerEdge=v=>Math.max(1,Math.floor(life(v)/(200/v)));
  const VS=[100,120,140,160,180,200,220];

  return {id:"toolmat",title:"날은 무엇으로 만들까",sub:"쇠를 깎는 날은 왜 부러지지 않고 열을 견딜까요?",legend:EX,
    key:"공구 재료 고속도강 HSS 초경합금 세라믹 다이아몬드 PCD 코팅 경사각 마모 테일러 수명",
    init:()=>({step:0,mk:1,ct:1,rk:6,wk:0,tk:1,vc:140,tv:160}),
    goals:[["네 가지 날 재료",0],["단단함과 부러짐의 균형",1],["코팅과 날 각도",3],["일감에 맞는 날 고르기",4],["속도와 날 수명 계산",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["날 종류","4가지",0],["가장 널리 쓰임","초경합금",1]];
        case 1:return [["단단함",MATS[S.mk][2]+"점",1],["충격 버팀",MATS[S.mk][3]+"점",0]];
        case 2:return [["추천 속도",COATS[S.ct][2].toFixed(1)+"배",0],["예상 수명",COATS[S.ct][3]+"분",1]];
        case 3:return [["경사각",(S.rk>0?"+":"")+S.rk+"°",1],["날 끝 성격",S.rk>=6?"예리함":S.rk<0?"튼튼함":"중간",0]];
        case 4:{ const [ok]=MATCH[S.wk][S.tk]; return [["궁합",["안 맞음","보통","잘 맞음"][ok],1]]; }
        case 5:return [["절삭 속도",S.vc+" m/분",0],["날 끝 온도",temp(S.vc)+"°C",1]];
        default:return [["절삭 속도",S.tv+" m/분",0],["예상 수명",num1(life(S.tv))+"분",1],["날 1개로 가공",partsPerEdge(S.tv)+"개",0]];
      }
    },
    steps:[
      {n:"날 재료",k:"개념",h:"부품보다 훨씬 단단해야 깎여요",
       b:`<p>금속을 깎는 날은 뜨거운 마찰열 속에서도 무너지지 않아야 해요. 주로 <b>고속도강, 초경합금, 세라믹, 다이아몬드</b> 네 가지를 써요.</p><p>왼쪽에서 오른쪽으로 갈수록 더 단단하고 빠른 속도를 견뎌요.</p>`,
       r:`새 날은 면도날처럼 예리해요. 기계를 멈춘 뒤 보호 장갑을 끼고 날을 갈아 끼워요.`,
       scene:()=>{
         const B=MATS.map((m,i)=>part("maker2Tool","tm"+i,-255+i*170,0,{w:136,d:96,h:96,matK:m[5],coat:i===1?1:0,chipK:1}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,MATS[i][0],{tone:i===1?"sun":"mute"}))};
       }},
      {n:"단단함과 질김",k:"직접 해보기",h:"단단할수록 충격에는 잘 깨져요",
       b:`<p>유리는 긁히지 않지만 떨어뜨리면 깨져요. 공구 날도 <b>단단함</b>(경도)과 <b>충격에 버티는 힘</b>(인성)이 서로 엇갈려요.</p>`,
       c:S=>ctl(picks("날 재료","mk",MATS.map(m=>m[0]),S.mk))+`<p>${MATS[S.mk][6]}</p>`,
       r:`단단한 날은 부러질 때 날카로운 조각이 튀어요. 작업할 때는 보호 안경을 꼭 써요.`,
       scene:S=>{
         const m=MATS[S.mk], t=part("maker2Tool","tm",-150,0,{matK:m[5],coat:S.mk===1?1:0,chipK:1});
         const b1=part("bar","hd",80,-35,{h:m[2]*1.7,m:"acc",grow:1}), b2=part("bar","tg",210,35,{h:m[3]*1.7,m:"sun",grow:1});
         return {B:[t,b1,b2],L:[under(t,`${m[0]} (${m[1]})`),above(b1,`단단함 ${m[2]}`),above(b2,`충격 버팀 ${m[3]}`,{tone:"sun"})],V:[[210,35,180]]};
       }},
      {n:"코팅",k:"직접 해보기",h:"얇은 막 한 겹이 열을 막아 줘요",
       b:`<p>튼튼한 초경 날 위에 머리카락 굵기의 10분의 1도 안 되는 <b>코팅</b>을 입혀요. 겉은 미끄럽고 열에 강하게, 속은 질기게 만들어요.</p>`,
       c:S=>ctl(picks("코팅 종류","ct",COATS.map(c=>c[0]),S.ct))+`<p>${COATS[S.ct][4]} 같은 조건에서 날 수명이 <b>${COATS[S.ct][3]}분</b>까지 늘어요.</p>`,
       r:`코팅 날은 더 빨리 깎아 칩이 아주 뜨거워요. 보호 안경을 쓰고 안전문을 꼭 닫고 돌려요.`,
       scene:S=>{
         const c=COATS[S.ct], t=part("maker2Tool","tm",-110,0,{matK:1,coat:c[1],wear:S.ct===0?.5:.1,hot:S.ct===0?1:0});
         const b=part("bar","lf",155,0,{h:c[3]*3.1,m:S.ct?"green":"steel",grow:1});
         return {B:[t,b],L:[under(t,c[0],{tone:S.ct?"sun":"mute"}),above(b,`수명 ${c[3]}분`,{tone:S.ct?"ok":"mute"})],V:[[155,0,175]]};
       }},
      {n:"날 각도",k:"직접 해보기",h:"예리하면 잘 깎이지만 끝이 약해요",
       b:`<p>날 윗면이 뒤로 젖혀진 각도를 <b>경사각</b>이라고 해요. 양수(+)면 칼날처럼 예리하고, 음수(−)면 도끼처럼 뭉툭하고 튼튼해요.</p>`,
       c:S=>{
         const f=Math.round(100-S.rk*2.2), st=Math.round(70-S.rk*2.4);
         return ctl(range("경사각","rk",S.rk,-6,18,6,(S.rk>0?"+":"")+S.rk+"°","튼튼하게(−)","예리하게(+)"))+`<p>깎는 힘 <b>${f}%</b>, 날 끝 버팀 <b>${st}%</b>. ${S.rk>=12?"무른 알루미늄을 매끈하게 깎을 때 좋아요.":S.rk<=0?"단단한 쇠를 거칠게 깎아도 끝이 잘 안 깨져요.":"일반 철을 깎을 때 균형이 좋아요."}</p>`;
       },
       r:`양수 경사각 날은 모서리가 아주 날카로워요. 멈춘 기계에서 교체할 때 보호 장갑을 써요.`,
       scene:S=>{
         const f=Math.round(100-S.rk*2.2), st=Math.round(70-S.rk*2.4);
         const t=part("maker2Tool","tm",-130,0,{matK:1,coat:1,ang:S.rk,chipK:S.rk>=6?1:2});
         const b1=part("bar","fc",80,-35,{h:f*1.35,m:f>105?"bad":"acc",grow:1}), b2=part("bar","st",215,35,{h:st*1.6,m:"sun",grow:1});
         return {B:[t,b1,b2],L:[under(t,`경사각 ${(S.rk>0?"+":"")+S.rk}°`),above(b1,`깎는 힘 ${f}%`,{tone:f>105?"bad":"mute"}),above(b2,`날 튼튼함 ${st}%`,{tone:"sun"})],V:[[215,35,170]]};
       }},
      {n:"날 고르기",k:"직접 해보기",h:"일감에 맞는 날을 골라 봐요",
       b:`<p>다이아몬드도 쇠에는 못 써요. 일감과 날의 궁합을 맞춰 봐요.</p>`,
       c:S=>{ const [ok,msg]=MATCH[S.wk][S.tk]; return ctl(picks("깎을 일감","wk",WORKS,S.wk)+picks("고른 날","tk",TSHORT,S.tk))+`<p>${ok===2?"<b>성공!</b> ":ok===1?"<b>보통:</b> ":"<b>주의!</b> "}${msg}</p>`; },
       r:`안 맞는 날은 깨지거나 불꽃이 튀어요. 보호 안경을 꼭 써요.`,
       scene:S=>{
         const [ok]=MATCH[S.wk][S.tk];
         const w=part("pack","wk",-170,0,{w:86,d:76,h:64,m:["steel","navy","off","teal"][S.wk]});
         const t=part("maker2Tool","tm",95,0,{matK:S.tk,coat:S.tk===1?1:0,wear:ok===0?.9:.1,hot:ok===0?1:0,chipK:ok===0?2:1});
         return {B:[w,t],L:[under(w,WORKS[S.wk]),above(t,["안 맞아요","보통이에요","딱 맞아요!"][ok],{tone:["bad","sun","ok"][ok]}),under(t,MATS[S.tk][0])],W:[{...link(w,t),tone:ok?"road":"cut",arrow:1}]};
       }},
      {n:"닳는 속도",k:"직접 해보기",h:"속도가 오르면 열이 급격히 쌓여요",legend:SIM,
       b:`<p>빨리 깎으면 생산이 빨라지지만, 날 끝에 열이 몰려 <b>마모</b>가 가파르게 빨라져요. 속도를 올려 변화를 보세요.</p>`,
       c:S=>{ const tp=temp(S.vc), w=Math.round(wearIdx(S.vc)*100); return ctl(range("절삭 속도","vc",S.vc,60,240,20,S.vc+" m/분","느리게","빠르게"))+`<p>날 끝이 약 <b>${tp}°C</b>까지 올라가요. ${tp>=640?"코팅도 버티기 힘들어 날이 빠르게 닳아요.":tp>=500?"열이 꽤 높아요. 절삭유로 식혀 주면 좋아요.":"열이 적당해 날이 오래 버텨요."}</p>`; },
       r:`뜨거운 칩과 절삭유 방울이 튈 수 있어요. 보호 안경을 쓰고 칩은 식은 뒤 장갑을 끼고 치워요.`,
       scene:S=>{
         const tp=temp(S.vc), wi=wearIdx(S.vc);
         const t=part("maker2Tool","tm",-115,0,{matK:1,coat:1,wear:wi,hot:tp>=580?1:0,chipK:tp>=640?2:1});
         const b=part("bar","tp",150,0,{h:Math.max(16,(tp-250)*.34),m:tp>=640?"bad":tp>=500?"sun":"acc",grow:1});
         return {B:[t,b],L:[under(t,`${S.vc} m/분`),above(b,`날 끝 ${tp}°C`,{tone:tp>=640?"bad":tp>=500?"sun":"ok"})],V:[[150,0,185]]};
       }},
      {n:"날 수명",k:"직접 해보기",h:"속도를 조금만 낮춰도 수명이 확 늘어요",legend:"테일러 공식(V·T⁰·²⁵ = 320, 초경·강철 예시)으로 계산했어요.",
       b:`<p>절삭 속도(V)와 날 수명(T)은 <b>V × T<sup>0.25</sup> = 일정</b>에 가까워요. 속도가 조금만 올라도 수명이 네제곱 비율로 줄어요.</p>`,
       c:S=>ctl(range("절삭 속도","tv",S.tv,100,220,20,S.tv+" m/분","오래 쓰기","빨리 깎기"))+`<p>예상 수명은 <b>${num1(life(S.tv))}분</b>, 날 하나로 부품 <b>${partsPerEdge(S.tv)}개</b>를 깎아요.${S.tv>=200?" 너무 빨라 날을 자주 갈아야 해요.":""}</p>`,
       r:`수명이 다한 날을 계속 쓰면 갑자기 부러져요. 정해진 개수마다 멈추고 보호 장갑을 낀 채 교체해요.`,
       scene:S=>{
         const idx=VS.indexOf(S.tv);
         const B=chart(VS.map(life),{sp:88,w:48,d:62,unit:1.8,id:"tl",tone:i=>i===idx?"sun":life(VS[i])<12?"bad":"acc"});
         return {B,L:[above(B[idx],`${S.tv} m/분 → ${num1(life(S.tv))}분`,{tone:"sun",dy:-46}),under(B[0],"100 m/분",{dy:64}),under(B[6],"220 m/분",{dy:64})],V:[[0,0,210]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 2: CNCPATH 기계에게 길 알려 주기 ═════════ */
const CNCPATH=(()=>{
  const LINES=[
    ["G00 X40 Y20 Z10","허공에서 빠르게 (40, 20, 10) 자리로 옮겨요.",40,20,28,"sun"],
    ["G01 Z-5 F100","분당 100 mm로 천천히 내려가 재료에 파고들어요.",40,20,4,"bad"],
    ["G01 X100 Y20 F300","분당 300 mm로 X축을 따라 오른쪽으로 60 mm 깎아요.",100,20,4,"acc"],
    ["G01 X100 Y80 F300","같은 속도로 Y축 방향 60 mm를 더 깎아 꺾어요.",100,80,4,"acc"]
  ];
  const ARC_MODES=["G01 직선","G02 시계","G03 반시계"];
  const arcLen=(m,r)=>m===0?120:2*r*Math.asin(60/r);
  const ORDERS=[
    ["바깥부터 자르기","부품이 판에서 먼저 떨어져 나가 흔들려요. 안쪽 구멍을 뚫을 때 튕겨 나갈 수 있어요."],
    ["안쪽 먼저, 바깥 나중","판에 단단히 붙어 있을 때 안쪽 구멍과 홈을 먼저 깎고, 마지막에 바깥을 잘라요."],
    ["황삭 뒤 정삭","먼저 넉넉히 깎아 낸 뒤(황삭), 마지막에 0.3 mm만 얇게 훑어(정삭) 치수를 맞춰요."]
  ];
  const cutSec=S=>S.plen/S.pf*60, nonSec=32;

  return {id:"cncpath",title:"기계에게 길 알려 주기",sub:"CNC 공작기계가 숫자와 코드로 움직이는 길을 따라가요.",legend:SIM,
    key:"CNC 좌표계 X Y Z G코드 G00 G01 G02 G03 원점 G54 황삭 정삭 가공 시간",
    init:()=>({step:0,ln:0,am:1,ar:70,ox:20,ord:1,safe:0,plen:600,pf:300}),
    goals:[["X·Y·Z 좌표계",0],["G 코드 한 줄 읽기",1],["직선과 원호 이동",2],["원점 맞추기와 순서",4],["가공 시간 계산",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["좌표 축","X · Y · Z",1],["원점","(0, 0, 0)",0]];
        case 1:return [["명령",LINES[S.ln][0].split(" ")[0],1],["목표",`(${LINES[S.ln][2]}, ${LINES[S.ln][3]})`,0]];
        case 2:return [["방식",ARC_MODES[S.am],0],["이동 거리",arcLen(S.am,S.ar).toFixed(1)+" mm",1]];
        case 3:return [["원점 어긋남",(S.ox>0?"+":"")+S.ox+" mm",1],["가공 위치",S.ox?"빗나감":"정확함",0]];
        case 4:return [["순서",ORDERS[S.ord][0],1],["결과",S.ord?"안정적":"흔들림!",0]];
        case 5:return [["이동 높이",S.safe?"Z-5 (재료 속)":"Z+20 (허공)",1],["상태",S.safe?"충돌!":"안전",0]];
        default:return [["깎는 시간",Math.round(cutSec(S))+"초",0],["전체 시간",Math.round(cutSec(S)+nonSec)+"초",1]];
      }
    },
    steps:[
      {n:"좌표계",k:"개념",h:"숫자 세 개로 날 끝 자리를 정해요",legend:EX,
       b:`<p>컴퓨터로 조종하는 공작기계를 <b>CNC</b>라고 해요. 가로 <b>X</b>, 앞뒤 <b>Y</b>, 위아래 <b>Z</b> 세 숫자로 날 끝이 갈 자리를 정확히 적어 줘요.</p>`,
       r:`로봇 팔이 관절 각도로 손끝 자리를 옮기는 원리는 ‘로봇’ 앱에서 따로 다뤄요. +Z가 위로 올라가는 안전 방향이에요.`,
       scene:()=>{
         const base=part("pad","wk",0,0,{w:220,d:180,h:28,m:"steel"});
         const tip={id:"tip",x:-12,y:-12,z:70,w:24,d:24,h:66,tone:"sun",...CYL};
         const W=[
           {p:[[-90,-70,30],[90,-70,30]],tone:"bad",arrow:1,over:1},
           {p:[[-90,-70,30],[-90,70,30]],tone:"acc",arrow:1,over:1},
           {p:[[-90,-70,30],[-90,-70,130]],tone:"sun",arrow:1,over:1}
         ];
         return {B:[base,tip],W,L:[{id:"lx",x:108,y:-70,z:30,dy:0,text:"+X 가로",tone:"bad"},{id:"ly",x:-90,y:92,z:30,dy:12,text:"+Y 앞뒤"},{id:"lz",x:-90,y:-70,z:144,dy:-14,text:"+Z 위",tone:"sun"},above(tip,"날 끝 (X, Y, Z)")],V:[[-110,-90,160],[120,100,0]]};
       }},
      {n:"G 코드",k:"직접 해보기",h:"코드 한 줄이 움직임 하나예요",legend:EX,
       b:`<p>CNC가 읽는 명령을 <b>G 코드</b>라고 해요. G는 움직이는 법, X·Y·Z는 목표 자리, F는 1분당 이동 속도예요.</p>`,
       c:S=>ctl(picks("실행할 줄","ln",["1줄 G00","2줄 Z-5","3줄 X100","4줄 Y80"],S.ln))+`<p><b>${LINES[S.ln][0]}</b><br>${LINES[S.ln][1]}</p>`,
       r:`실제로 깎기 전에는 Z를 높여 허공에서 미리 돌려(공회전) 길을 확인하고, 보호 안경을 꼭 써요.`,
       scene:S=>{
         const [, ,gx,gy,gz,tn]=LINES[S.ln];
         const sx=-140+gx*2.4, sy=-100+gy*2.2;
         const blk=part("pad","blk",0,0,{w:280,d:200,h:28,m:"steel"});
         const tool={id:"tl",x:sx-14,y:sy-14,z:28+gz,w:28,d:28,h:64,tone:tn,...CYL};
         const trail=LINES.slice(0,S.ln+1).map(l=>[-140+l[2]*2.4,-100+l[3]*2.2,29+l[4]]);
         const W=trail.length>1?[{p:trail,tone:"acc",arrow:1,over:1}]:[];
         return {B:[blk,tool],W,L:[above(tool,LINES[S.ln][0],{tone:tn==="bad"?"bad":"sun"}),under(blk,"일감 판 (0~120 mm)")],V:[[-150,-110,140],[150,110,0]]};
       }},
      {n:"직선과 원호",k:"직접 해보기",h:"직선(G01)과 원호(G02·G03)",
       b:`<p><b>G01</b>은 직선, <b>G02</b>는 시계, <b>G03</b>은 반시계 원호예요. 반지름을 바꿔 길이를 보세요.</p>`,
       c:S=>ctl(picks("이동 명령","am",ARC_MODES,S.am)+range("원호 반지름 R","ar",S.ar,60,110,10,S.ar+" mm","볼록","완만"))+`<p>이동 거리는 <b>${arcLen(S.am,S.ar).toFixed(1)} mm</b>예요.${S.am?" 반지름이 클수록 직선에 가까워져요.":" 가장 짧지만 모서리가 각져요."}</p>`,
       r:`둥근 모서리는 부품이 덜 부러져요. 가공 중에는 보호 안경을 써요.`,
       scene:S=>{
         const blk=part("pad","blk",0,0,{w:290,d:210,h:26,m:"steel"});
         const pts3=[];
         if(S.am===0){ pts3.push([-110,0,28],[110,0,28]); }
         else{
           const R=S.ar*(110/60), sgn=S.am===1?-1:1, th=Math.asin(110/R), cy=sgn*Math.sqrt(R*R-110*110);
           for(let i=0;i<=20;i++){ const a=-th+2*th*i/20; pts3.push([R*Math.sin(a),cy-sgn*R*Math.cos(a),28]); }
         }
         const a={id:"pa",x:-120,y:-10,z:26,w:20,d:20,h:18,tone:"sun",...CYL}, b={id:"pb",x:100,y:-10,z:26,w:20,d:20,h:18,tone:"acc",...CYL};
         return {B:[blk,a,b],W:[{p:pts3,tone:S.am?"sun":"acc",arrow:1,over:1}],L:[under(a,"시작점"),above(b,"끝점"),{id:"len",x:0,y:S.am===1?-75:75,z:32,dy:S.am===1?-22:26,text:`${ARC_MODES[S.am]} · ${arcLen(S.am,S.ar).toFixed(1)} mm`,tone:"sun"}],V:[[-145,-110,80],[145,110,0]]};
       }},
      {n:"원점 맞추기",k:"직접 해보기",h:"일감의 0점을 정확히 알려 줘야 해요",legend:EX,
       b:`<p>기계는 일감이 테이블 어디에 놓였는지 스스로 몰라요. 일감 모서리를 <b>작업 원점(G54)</b>으로 맞춰 줘야 제자리를 깎아요.</p>`,
       c:S=>ctl(range("원점 어긋남","ox",S.ox,-20,20,10,(S.ox>0?"+":"")+S.ox+" mm","왼쪽으로","오른쪽으로"))+`<p>${S.ox?`원점이 <b>${Math.abs(S.ox)} mm</b> 어긋나 엉뚱한 자리를 깎아요. 0 mm로 맞춰 보세요.`:"<b>딱 맞았어요!</b> 설계한 홈이 일감 한가운데에 정확히 들어가요."}</p>`,
       r:`원점을 잴 때는 주축을 멈추고 측정 센서를 써요. 손으로 직접 대어 보지 말고 안전 수칙을 지켜요.`,
       scene:S=>{
         const blk=part("pad","blk",0,0,{w:240,d:160,h:28,m:"steel"});
         const goal={id:"gl",x:-50,y:-35,z:28,w:100,d:70,h:18,tone:"ghost"};
         const cut={id:"ct",x:-50+S.ox*3,y:-35,z:28,w:100,d:70,h:18,tone:S.ox?"bad":"acc"};
         return {B:[blk,goal,cut],L:[under(blk,"일감"),above(cut,S.ox?`${Math.abs(S.ox)} mm 빗나감`:"정확히 일치!",{tone:S.ox?"bad":"ok"})],V:[[-130,-90,90],[130,90,0]]};
       }},
      {n:"깎는 순서",k:"직접 해보기",h:"안쪽부터 깎고, 거칠게 뒤 곱게",legend:EX,
       b:`<p>같은 모양도 순서가 틀리면 망쳐요. <b>안쪽 구멍을 먼저</b> 뚫고 바깥을 나중에 자르며, <b>황삭 뒤 정삭</b>으로 마무리해요.</p>`,
       c:S=>ctl(picks("작업 순서","ord",ORDERS.map(o=>o[0]),S.ord))+`<p>${ORDERS[S.ord][1]}</p>`,
       r:`부품이 중간에 떨어져 나오면 날에 맞아 튀어 올라요. 보호 안경을 쓰고 바깥 윤곽은 마지막에 잘라요.`,
       scene:S=>{
         const plate=part("pad","pl",0,0,{w:270,d:180,h:22,m:"steel"});
         const partB={id:"pt",x:S.ord===0?-45:-60,y:S.ord===0?-18:-42,z:22,w:120,d:84,h:28,tone:S.ord===0?"bad":S.ord===2?"acc":"sun"};
         const hole={id:"hl",x:S.ord===0?-5:-18,y:S.ord===0?-8:-18,z:50,w:36,d:36,h:8,tone:"dark",...CYL};
         const stL=S.ord===0?"부품이 풀려 흔들림!":S.ord===1?"판에 붙어 안정적":"0.3 mm 정삭 마무리";
         return {B:[plate,partB,hole],L:[above(partB,stL,{tone:S.ord===0?"bad":"ok"}),under(plate,"고정된 원래 판")]};
       }},
      {n:"빠른 이동",k:"직접 해보기",h:"허공에선 G00, 재료 속에선 G01",legend:EX,
       b:`<p>깎지 않을 때는 <b>G00</b>으로 분당 6,000 mm씩 빠르게 옮겨 시간을 아껴요. 단, 일감 위로 <b>안전 높이</b>만큼 올라간 뒤에만 써요.</p>`,
       c:S=>ctl(picks("이동할 높이","safe",["Z+20 허공으로 올린 뒤 G00","Z-5 재료 속에서 바로 G00"],S.safe))+`<p>${S.safe?"<b>충돌!</b> 깎는 속도보다 20배 빠른 힘으로 벽을 들이받아 날이 부러졌어요.":"안전 높이로 올라간 뒤 0.8초 만에 다음 자리로 옮겨 안전하게 다시 깎아요."}</p>`,
       r:`처음 코드를 돌릴 때는 비상 정지 단추 가까이에 서서 안전문을 닫고 보호 안경을 쓴 채 지켜봐요.`,
       scene:S=>{
         const blk=part("pad","blk",0,0,{w:280,d:150,h:36,m:"steel"});
         const p1={id:"h1",x:-96,y:-24,z:36,w:48,d:48,h:6,tone:"acc"}, p2={id:"h2",x:48,y:-24,z:36,w:48,d:48,h:6,tone:"acc"};
         const path=S.safe?[[-72,0,34],[72,0,34]]:[[-72,0,36],[-72,0,96],[72,0,96],[72,0,36]];
         const tl={id:"tl",x:S.safe?-14:58,y:-14,z:S.safe?26:44,w:28,d:28,h:56,tone:S.safe?"bad":"sun",...CYL};
         return {B:[blk,p1,p2,tl],W:[{p:path,tone:S.safe?"bad":"sun",arrow:1,over:1}],L:[above(tl,S.safe?"벽과 충돌!":"안전 이동 (G00)",{tone:S.safe?"bad":"ok"}),under(blk,"일감 블록")],V:[[-140,-80,120],[140,80,0]]};
       }},
      {n:"가공 시간",k:"직접 해보기",h:"길이와 속도로 걸리는 시간을 구해요",
       b:`<p>전체 시간은 <b>깎는 시간(길이 ÷ 이송 속도)</b>에 빠른 이동과 공구 교환 시간(32초)을 더해 구해요.</p>`,
       c:S=>{
         const cs=cutSec(S), tot=cs+nonSec;
         return ctl(range("깎는 길 길이","plen",S.plen,200,1200,100,S.plen+" mm","짧게","길게")+range("이송 속도 F","pf",S.pf,100,600,50,S.pf+" mm/분","느리게","빠르게"))+`<p>깎는 시간 <b>${Math.round(cs)}초</b> + 이동·교환 32초 = <b>${Math.round(tot)}초</b>예요.${cs<nonSec?" 이제 이동·교환 시간이 더 커요.":""}</p>`;
       },
       r:`시간을 줄이려고 안전문 잠금을 끄면 안 돼요. 깎는 길을 짧게 짜고 공구 교환 횟수를 줄여 아껴요.`,
       scene:S=>{
         const cs=cutSec(S), b1=part("bar","b1",-120,0,{h:Math.max(12,cs*.38),m:"acc",grow:1}), b2=part("bar","b2",20,0,{h:nonSec*.38+16,m:"sun",grow:1});
         const ck=part("clock","ck",190,0,{t:Math.min(.98,(cs+nonSec)/600),w:84,d:84,h:96});
         return {B:[b1,b2,ck],L:[above(b1,`깎기 ${Math.round(cs)}초`),under(b2,"이동·교환 32초",{tone:"sun"}),above(ck,`모두 ${Math.round(cs+nonSec)}초`,{tone:"ok"})],V:[[-120,0,190],[190,0,120]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 3: LATHE 돌리면서 깎기(선반) ═════════ */
const LATHE=(()=>{
  const VC=120, MAXRPM=3000;
  const needRpm=d=>Math.min(MAXRPM,Math.round(1000*VC/(Math.PI*d)));
  const turnTime=f=>100/(f*1000)*60; // 길이 100mm, 1000rpm -> 초
  const turnRz=f=>(f*f/(8*0.4))*1000; // 날 끝 반지름 0.4mm -> μm
  const OPS=[
    ["바깥 깎기","od","바깥 지름을 깎아 축이나 계단 모양을 만들어요."],
    ["안쪽 깎기","id","가늘고 긴 보링 바로 구멍 안쪽을 넓혀 정밀하게 맞춰요."],
    ["홈 파기","groove","폭이 좁은 날로 고무 링이나 멈춤 링이 들어갈 홈을 파요."],
    ["잘라 내기","part","깊은 홈을 중심까지 파서 완성된 부품을 봉에서 떼어 내요."]
  ];
  const SAFE=[
    ["보호 안경","안경 없이 작업하면 뜨거운 칩이 눈에 튈 수 있어요.","보호 안경이 고속으로 튀는 칩과 절삭유에서 눈을 지켜요."],
    ["회전 장갑","장갑이 도는 척에 감기면 손까지 말려 들어가 크게 다쳐요.","돌 때는 장갑을 벗고, 멈춘 뒤 날과 칩을 만질 때만 껴요."],
    ["척 렌치","렌치를 꽂아 두고 켜면 고속으로 튀어나가 아주 위험해요.","일감을 조인 직후 척 렌치를 바로 빼서 지정 자리에 둬요."],
    ["긴 칩","길게 말린 칩을 맨손으로 당기면 면도날처럼 깊게 베여요.","기계를 멈춘 뒤 보호 장갑을 끼고 칩 갈고리로 치워요."]
  ];

  return {id:"lathe",title:"돌리면서 깎기(선반)",sub:"둥근 일감을 돌려 축·구멍·홈을 깎고 안전하게 다루는 법을 배워요.",legend:SIM,
    key:"선반 공작물 회전 바이트 절삭 속도 이송 거칠기 외경 내경 홈 척 심압대 절입 깊이 안전",
    init:()=>({step:0,sp:0,dia:40,fd:0.15,op:0,ld:4,tail:0,ap:1.0,sf:1,ok:1}),
    acts:{spin:(S,dt)=>{ S.sp+=dt*(S.step===1?needRpm(S.dia)/320:4.2); }},
    goals:[["선반의 움직임",0],["지름과 회전 속도",1],["이송과 표면 거칠기",2],["척 고정과 치수 줄이기",5],["선반 안전 규칙",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["도는 것","일감(공작물)",1],["움직이는 것","바이트(날)",0]];
        case 1:return [["현재 지름",S.dia+" mm",0],["필요 회전수",num(needRpm(S.dia))+"회/분",1]];
        case 2:return [["가공 시간",turnTime(S.fd).toFixed(1)+"초",0],["이론 거칠기 Rz",turnRz(S.fd).toFixed(1)+" μm",1]];
        case 3:return [["작업 종류",OPS[S.op][0],1]];
        case 4:{ const def=(S.tail?.15:1)*Math.pow(S.ld/3,3); return [["빼낸 길이",(S.ld*20)+" mm",0],["휨 위험",def>1.2?"높음":"안정",1]]; }
        case 5:return [["깎을 반지름","5.0 mm",0],["필요 횟수",Math.ceil(5/S.ap)+"번",1]];
        default:return [["점검 항목",SAFE[S.sf][0],0],["판정",S.ok?"안전 수칙":"위험!",1]];
      }
    },
    steps:[
      {n:"일감이 돌아요",k:"개념",h:"둥근 부품을 깎는 대표 기계예요",legend:EX,auto:["spin",16],
       b:`<p>도자기 물레처럼 <b>선반</b>은 일감을 척에 물려 빠르게 돌리고, 돌지 않는 날(바이트)을 대어 둥글게 깎아요. 축, 나사, 바퀴를 만들어요.</p>`,
       r:`모터의 회전력을 기어와 벨트로 전달하는 원리는 ‘기계’ 앱에서 더 자세히 봐요. 선반 앞에서는 보호 안경을 꼭 써요.`,
       scene:S=>{
         const l=part("maker2Lathe","lt",0,0,{spin:S.sp,prog:(S.sp*.07)%1,chips:1});
         return {B:[l],L:[above(l,"돌아가는 일감과 튀는 칩",{tone:"sun"}),under(l,"고정된 날(바이트)이 왼쪽으로 이동")]};
       }},
      {n:"지름과 회전",k:"직접 해보기",h:"안쪽으로 갈수록 더 빨리 돌려요",auto:["spin",16],
       b:`<p>같은 절삭 속도(분당 120 m)를 지키려면 지름이 작아질수록 <b>분당 회전수</b>를 높여야 해요. 최대 3,000회로 제한해 볼게요.</p>`,
       c:S=>{
         const r=needRpm(S.dia), cap=1000*VC/(Math.PI*S.dia)>MAXRPM;
         return ctl(range("깎는 자리 지름","dia",S.dia,10,60,5,S.dia+" mm","가늘게","굵게"))+`<p>120,000 ÷ (π × ${S.dia}) = <b>분당 ${num(r)}회</b>예요.${cap?" 지름이 아주 작아 상한(3,000회)에서 멈췄어요.":""}</p>`;
       },
       r:`회전수가 높아지면 작은 쏠림에도 크게 흔들려요. 안전문을 닫고 보호 안경을 쓴 채 상한 회전수를 꼭 걸어 둬요.`,
       scene:S=>{
         const r=needRpm(S.dia), l=part("maker2Lathe","lt",-95,0,{spin:S.sp,prog:.6,r1:12+S.dia*.3,r2:8+S.dia*.22,chips:1});
         const b=part("bar","rb",165,0,{h:Math.max(14,r/18),m:r>=MAXRPM?"bad":"sun",grow:1});
         return {B:[l,b],L:[under(l,`지름 ${S.dia} mm`),above(b,`분당 ${num(r)}회`,{tone:r>=MAXRPM?"bad":"sun"})],V:[[165,0,185]]};
       }},
      {n:"이송과 거칠기",k:"직접 해보기",h:"많이 밀면 빠르지만 줄무늬가 커져요",auto:["spin",16],
       b:`<p>일감이 <b>한 바퀴 도는 동안 날이 가는 거리</b>(이송)를 늘리면 빨리 끝나지만, 표면에 나사 같은 홈이 깊어져요.</p>`,
       c:S=>ctl(range("1바퀴당 이송","fd",S.fd,0.05,0.30,0.05,S.fd.toFixed(2)+" mm/회","곱게","빠르게"))+`<p>100 mm 깎는 데 <b>${turnTime(S.fd).toFixed(1)}초</b>, 거칠기 <b>${turnRz(S.fd).toFixed(1)} μm</b>예요. 이송이 2배면 거칠기는 4배예요.</p>`,
       r:`표면을 확인하고 싶어도 기계가 돌 때는 절대 만지지 말아요. 보호 안경을 쓰고 멈춘 뒤 확인해요.`,
       scene:S=>{
         const l=part("maker2Lathe","lt",-125,0,{spin:S.sp,prog:(S.sp*.06*(S.fd/.15))%1,chips:S.fd>=.2?2:1});
         const bt=part("bar","bt",110,-35,{h:Math.max(12,turnTime(S.fd)*1.2),m:"acc",grow:1});
         const br=part("bar","br",235,25,{h:Math.max(10,turnRz(S.fd)*5.2),m:turnRz(S.fd)>15?"bad":"sun",grow:1});
         return {B:[l,bt,br],L:[under(l,`이송 ${S.fd.toFixed(2)} mm/회`),above(bt,`시간 ${turnTime(S.fd).toFixed(0)}초`),under(br,`거칠기 ${turnRz(S.fd).toFixed(1)} μm`,{tone:turnRz(S.fd)>15?"bad":"sun"})],V:[[235,25,170]]};
       }},
      {n:"바깥·안쪽·홈",k:"직접 해보기",h:"날 모양을 바꿔 여러 형상을 깎아요",legend:EX,auto:["spin",16],
       b:`<p>선반은 바깥만 깎지 않아요. 공구 모양과 움직이는 방향을 바꾸면 <b>구멍 안쪽, 홈, 절단</b>까지 한 번에 해내요.</p>`,
       c:S=>ctl(picks("선반 작업","op",OPS.map(o=>o[0]),S.op))+`<p>${OPS[S.op][2]}</p>`,
       r:`잘라 낸 부품은 아주 뜨거워요. 보호 안경을 쓰고, 완전히 멈춘 뒤 보호 장갑을 끼고 꺼내요.`,
       scene:S=>{
         const [nm,op]=OPS[S.op];
         const l=part("maker2Lathe","lt",0,0,{spin:S.sp,prog:(S.sp*.08)%1,op,chips:1});
         return {B:[l],L:[above(l,nm,{tone:"sun"}),under(l,op==="id"?"구멍 안쪽으로 날이 들어가요":op==="part"?"중심까지 깎아 떼어 내요":"회전하는 일감에 날을 대어요")]};
       }},
      {n:"척으로 잡기",k:"직접 해보기",h:"길게 빼면 휘어지니 끝을 받쳐요",auto:["spin",16],
       b:`<p>지름 20 mm 봉을 길게 빼면 끝이 쉽게 휘어요. 길면 오른쪽 끝을 <b>심압대</b>로 받쳐요.</p>`,
       c:S=>{
         const def=(S.tail?.15:1)*Math.pow(S.ld/3,3);
         return ctl(range("빼낸 길이","ld",S.ld,1,6,1,`${S.ld}배 (${S.ld*20} mm)`,"짧게","길게")+picks("오른쪽 끝","tail",["비워 두기","심압대 받침"],S.tail))+`<p>${def>1.2?"<b>휘고 떨려요!</b> 지름의 4배 이상이면 심압대로 받쳐야 해요.":"단단히 받쳐져 치수가 고르게 깎여요."}</p>`;
       },
       r:`조인 뒤 척 렌치는 바로 빼고, 도는 봉은 절대 손으로 받치지 마요.`,
       scene:S=>{
         const def=(S.tail?.15:1)*Math.pow(S.ld/3,3), bad=def>1.2;
         const l=part("maker2Lathe","lt",0,0,{spin:S.sp,prog:.5,len:54+S.ld*14,tail:S.tail,bend:bad?10:0,st:bad?"bad":"ok",chips:1});
         return {B:[l],L:[above(l,bad?"끝이 휘고 떨려요!":S.tail?"심압대가 끝을 받쳐요":"짧아서 튼튼해요",{tone:bad?"bad":"ok"}),under(l,`돌출 ${S.ld*20} mm`)]};
       }},
      {n:"치수 줄이기",k:"직접 해보기",h:"지름 40 mm를 30 mm로 몇 번에 깎을까?",
       b:`<p>일감이 한 바퀴 돌기 때문에 날을 <b>1 mm</b> 밀어 넣으면 지름은 양쪽 합쳐 <b>2 mm</b> 줄어요. 40 mm를 30 mm로 줄이려면 반지름 5 mm를 깎아요.</p>`,
       c:S=>{
         const n=Math.ceil(5/S.ap);
         return ctl(range("한 번에 깎는 깊이 (반지름)","ap",S.ap,0.5,2.5,0.5,S.ap.toFixed(1)+" mm","얇게","깊게"))+`<p>한 번에 지름이 <b>${(S.ap*2).toFixed(1)} mm</b>씩 줄어 모두 <b>${n}번</b> 나눠 깎아요.${S.ap>=2?" 한 번에 깊어 소형 선반엔 무리가 갈 수 있어요.":""}</p>`;
       },
       r:`중간에 지름을 잴 때는 반드시 기계를 멈춰요. 보호 안경을 쓰고 칩을 치운 뒤 캘리퍼스로 재요.`,
       scene:S=>{
         const n=Math.ceil(5/S.ap);
         const l=part("maker2Lathe","lt",-100,0,{spin:1,prog:.65,r1:28,r2:28-S.ap*4.5,chips:1});
         const B=seq(n,i=>part("bar","ps"+i,90+(i%5)*38,-30+Math.floor(i/5)*64,{w:28,d:34,h:44+i*5,m:S.ap>=2?"sun":"acc",delay:i*20}));
         return {B:[l,...B],L:[under(l,`1회당 지름 −${(S.ap*2).toFixed(1)} mm`),{id:"pn",x:165,y:-40,z:90,dy:-30,text:`모두 ${n}번 깎기`,tone:S.ap>=2?"sun":"ok"}],V:[[260,60,110]]};
       }},
      {n:"안전 규칙",k:"직접 해보기",h:"도는 기계 앞에서는 이것부터 지켜요",legend:EX,
       b:`<p>선반은 큰 힘으로 빠르게 돌아요. <b>회전 중 장갑</b>과 <b>척 렌치</b>를 특히 조심해요.</p>`,
       c:S=>ctl(picks("점검 항목","sf",SAFE.map(s=>s[0]),S.sf)+picks("행동","ok",["위험한 습관","안전 수칙"],S.ok))+`<p>${S.ok?"<b>안전해요:</b> ":"<b>위험해요!</b> "}${SAFE[S.sf][S.ok+1]}</p>`,
       r:`켤 때는 보호 안경 쓰고 장갑 벗기, 멈춘 뒤 날과 칩을 치울 때만 보호 장갑을 써요.`,
       scene:S=>{
         const l=part("maker2Lathe","lt",-90,0,{spin:S.ok?0:1.2,st:S.ok?"ok":"bad",chips:S.ok?0:2});
         const sf=part("safe","sf",175,0,{w:84,d:72,h:84,icon:S.ok?"shield":"x",m:S.ok?"green":"bad"});
         return {B:[l,sf],L:[under(l,SAFE[S.sf][0]),above(sf,S.ok?"안전 수칙 준수":"사고 위험!",{tone:S.ok?"ok":"bad"})],W:[{...link(l,sf),tone:S.ok?"road":"cut"}]};
       }}
    ]};
})();

/* ═════════ 새 레슨 4: MILLSET 밀링과 드릴 ═════════ */
const MILLSET=(()=>{
  const D_MATS=[["알루미늄",60],["연강",25],["스테인리스",15]];
  const drpm=S=>Math.round(1000*D_MATS[S.dm][1]/(Math.PI*S.dd));
  const mmrr=S=>S.ap*S.ae*300/1000;
  const CL_WORKS=["네모 블록","둥근 봉","얇은 판"], CL_TOOLS=["바이스","V블록","클램프"];
  const CL_MSG=[
    ["딱 맞아요! 바이스의 평평한 두 턱이 네모 블록을 단단히 물어요.","둥근 홈이라 네모 블록이 삐딱하게 들릴 수 있어요.","누를 수는 있지만 바이스보다 설치 시간이 오래 걸려요."],
    ["평평한 턱에 둥근 봉을 물면 선 하나만 닿아 돌아갈 수 있어요.","딱 맞아요! V자 홈 두 면이 둥근 봉을 흔들림 없이 받쳐요.","둥근 봉은 클램프 아래서 굴러 빠져나가기 쉬워요."],
    ["얇은 판을 옆에서 세게 조이면 활처럼 위로 휘어져요.","판 모양을 받치는 도구가 아니에요.","딱 맞아요! 판 가장자리를 위에서 아래로 평평하게 눌러 줘요."]
  ];
  const chatter=S=>Math.pow(S.ov/30,3)*(S.cd/2);
  const PLANS=[
    ["윗면 → 구멍 → 바깥",1,"평평한 기준 면을 먼저 만들고, 단단히 고정된 상태에서 구멍을 뚫은 뒤 마지막에 바깥을 잘라요."],
    ["바깥 → 구멍 → 윗면",0,"바깥을 먼저 자르면 부품이 작아져 다시 고정하기 어렵고 구멍 위치가 틀어져요."],
    ["구멍 → 윗면 → 바깥",0,"거칠고 기울어진 윗면에 드릴을 대면 날이 미끄러져 구멍이 삐딱하게 뚫려요."]
  ];

  return {id:"millset",title:"밀링과 드릴",sub:"날이 돌아 평면·홈·구멍을 깎는 기계와 고정·순서를 배워요.",legend:SIM,
    key:"밀링 엔드밀 드릴 상향 절삭 하향 절삭 회전수 절삭량 바이스 V블록 클램프 채터링 진동 공정 순서",
    init:()=>({step:0,sp:0,dir:1,dm:1,dd:8,ap:3,ae:8,cw:0,ct:0,ov:30,cd:2,pl:0}),
    acts:{spin:(S,dt)=>{ S.sp+=dt*(S.step===2?Math.min(12,drpm(S)/220):4.5); }},
    goals:[["밀링의 움직임과 방향",1],["드릴 회전수 계산",2],["절삭량과 일감 고정",4],["떨림 줄이기와 순서",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["도는 것","회전 날(엔드밀)",1],["일감","고정됨",0]];
        case 1:return [["방식",S.dir?"하향 절삭":"상향 절삭",1],["CNC 추천",S.dir?"주로 사용":"수동 기계",0]];
        case 2:return [["드릴 지름",S.dd+" mm",0],["추천 회전수",num(drpm(S))+"회/분",1]];
        case 3:{ const v=mmrr(S); return [["절삭량",v.toFixed(1)+" cm³/분",1],["모터 부하",Math.round(v/18*100)+"%",0]]; }
        case 4:return [["고정 상태",S.cw===S.ct?"단단함":"불안정!",1]];
        case 5:{ const c=chatter(S); return [["돌출 길이",S.ov+" mm",0],["떨림 위험",c>1.2?"채터링!":"안정",1]]; }
        default:return [["순서",PLANS[S.pl][0],0],["판정",PLANS[S.pl][1]?"좋아요":"문제 생김",1]];
      }
    },
    steps:[
      {n:"도는 날",k:"개념",h:"고정된 일감 위를 도는 날이 깎아요",legend:EX,auto:["spin",16],
       b:`<p><b>밀링</b>은 일감을 테이블에 고정하고 <b>엔드밀</b>이라는 회전 날을 움직여 평면, 홈, 주머니 모양을 깎아요. 칩이 사방으로 튀어요.</p>`,
       r:`테이블을 정확히 밀어 주는 볼스크루 원리는 ‘기계’ 앱에서 다뤄요. 보호 안경을 쓰고 회전부 가까이선 장갑을 벗어요.`,
       scene:S=>{
         const m=part("maker2Mill","ml",0,0,{spin:S.sp,prog:(S.sp*.07)%1,chips:2,cw:28});
         return {B:[m],L:[above(m,"회전하는 엔드밀과 칩",{tone:"sun"}),under(m,"바이스에 고정된 일감")]};
       }},
      {n:"위로·아래로",k:"직접 해보기",h:"날 도는 방향과 밀어 주는 방향이 달라요",legend:EX,auto:["spin",16],
       b:`<p>날이 일감에 부딪히는 방향에 따라 <b>상향 절삭</b>과 <b>하향 절삭</b>이 나뉘어요. 두 방식의 차이를 비교해 봐요.</p>`,
       c:S=>ctl(picks("깎는 방향","dir",["상향 절삭 (업 밀링)","하향 절삭 (다운 밀링)"],S.dir))+`<p>${S.dir?"<b>하향 절삭</b>은 두껍게 시작해 얇게 빠져 표면이 곱고 열이 칩으로 잘 빠져요. 정밀한 CNC에서 주로 써요.":"<b>상향 절삭</b>은 얇게 시작해 두껍게 끝나요. 마찰이 크지만 나사 틈이 있는 수동 밀링에서는 안전해요."}</p>`,
       r:`하향 절삭은 느슨한 일감을 확 끌어당길 수 있어요. 단단히 고정하고 보호 안경을 꼭 써요.`,
       scene:S=>{
         const m=part("maker2Mill","ml",-100,0,{spin:S.dir?S.sp:-S.sp,prog:.55,chips:1,cw:30});
         const t=part("maker2Tool","tl",155,0,{matK:1,coat:1,chipK:S.dir?1:0,hot:S.dir?0:1});
         return {B:[m,t],W:[{p:[[-165,88,54],[-35,88,54]],tone:S.dir?"acc":"sun",arrow:1,over:1}],L:[under(m,S.dir?"이송 방향 → (날과 같음)":"이송 방향 → (날과 반대)"),above(t,S.dir?"매끈한 면 · 열 배출":"마찰열 증가",{tone:S.dir?"ok":"sun"})]};
       }},
      {n:"구멍 뚫기",k:"직접 해보기",h:"드릴이 가늘수록 더 빨리 돌려요",auto:["spin",16],
       b:`<p><b>드릴</b>은 가늘수록 빨리, 단단한 재료일수록 천천히 돌려요.</p>`,
       c:S=>ctl(picks("일감 재료","dm",D_MATS.map(d=>d[0]),S.dm)+range("드릴 지름","dd",S.dd,4,20,2,S.dd+" mm","가늘게","굵게"))+`<p>속도 ${D_MATS[S.dm][1]} m/분 → <b>분당 ${num(drpm(S))}회</b>예요. 깊은 구멍은 들었다 내렸다 하며 칩을 빼요.</p>`,
       r:`작은 부품은 손으로 잡지 말고 바이스에 물린 뒤 보호 안경을 써요.`,
       scene:S=>{
         const r=drpm(S), m=part("maker2Mill","ml",-95,0,{op:"drill",spin:S.sp,prog:.35+.55*Math.abs(Math.sin(S.sp*.25)),cw:14+S.dd*1.1,depth:26,chips:1});
         const b=part("bar","rb",165,0,{h:Math.max(14,Math.min(175,r/28)),m:r>3000?"sun":"acc",grow:1});
         return {B:[m,b],L:[under(m,`${D_MATS[S.dm][0]} · Ø${S.dd} mm`),above(b,`분당 ${num(r)}회`,{tone:"sun"})],V:[[165,0,185]]};
       }},
      {n:"얼마나 깎을까",k:"직접 해보기",h:"깊이와 폭이 부하를 정해요",auto:["spin",16],
       b:`<p>한 번에 깊고 넓게 깎으면 빠르지만 날과 모터에 큰 힘이 걸려요. 이송 분당 300 mm에서 <b>절삭량</b>을 계산해 봐요.</p>`,
       c:S=>{
         const v=mmrr(S), ld=Math.round(v/18*100);
         return ctl(range("절삭 깊이 ap","ap",S.ap,1,6,1,S.ap+" mm","얕게","깊게")+range("절삭 폭 ae","ae",S.ae,2,12,2,S.ae+" mm","좁게","넓게"))+`<p>1분에 <b>${v.toFixed(1)} cm³</b>, 모터 부하 <b>${ld}%</b>예요.${ld>100?" 한계를 넘어 날이 부러지거나 기계가 멈출 수 있어요!":" 안전한 범위예요."}</p>`;
       },
       r:`무리한 깊이는 날이 부러져 파편이 튈 수 있어요. 보호 안경을 쓰고 이상한 소리가 나면 멈춰요.`,
       scene:S=>{
         const v=mmrr(S), ld=v/18*100;
         const m=part("maker2Mill","ml",-95,0,{spin:S.sp,prog:(S.sp*.07)%1,depth:S.ap*4.5,cw:14+S.ae*2,chips:v>9?2:1,vibe:ld>100?.9:0});
         const b=part("bar","ld",165,0,{h:Math.max(12,Math.min(175,ld*1.3)),m:ld>100?"bad":ld>75?"sun":"acc",grow:1});
         return {B:[m,b],L:[under(m,`깊이 ${S.ap} · 폭 ${S.ae} mm`),above(b,`부하 ${Math.round(ld)}%`,{tone:ld>100?"bad":ld>75?"sun":"ok"})],V:[[165,0,185]]};
       }},
      {n:"일감 고정",k:"직접 해보기",h:"모양에 맞는 도구로 단단히 묶어요",legend:EX,
       b:`<p>고정이 허술하면 일감이 튀어 나가요. 모양에 맞는 <b>고정 도구</b>를 골라 봐요.</p>`,
       c:S=>{
         const ok=S.cw===S.ct;
         return ctl(picks("일감 모양","cw",CL_WORKS,S.cw)+picks("고정 도구","ct",CL_TOOLS,S.ct))+`<p>${ok?"<b>성공!</b> ":"<b>주의!</b> "}${CL_MSG[S.cw][S.ct]}</p>`;
       },
       r:`고정할 때는 주축을 끄고, 날카로운 모서리엔 보호 장갑을 써요.`,
       scene:S=>{
         const ok=S.cw===S.ct;
         const m=part("maker2Mill","ml",0,0,{spin:0,prog:.2,clamp:ok?S.ct:3,chips:0,vibe:ok?0:.8});
         return {B:[m],L:[above(m,ok?`${CL_TOOLS[S.ct]}로 단단히 고정!`:"고정이 불안정해요!",{tone:ok?"ok":"bad"}),under(m,CL_WORKS[S.cw])]};
       }},
      {n:"진동 떨림",k:"직접 해보기",h:"날이 길게 튀어나오면 떨려요",auto:["spin",16],
       b:`<p>공구를 길게 빼서 물면 깎는 힘에 휘어졌다 튕기며 <b>채터링</b>(심한 떨림)이 생겨요. 휨은 길이의 세제곱으로 커져요.</p>`,
       c:S=>{
         const c=chatter(S);
         return ctl(range("날 돌출 길이","ov",S.ov,20,60,10,S.ov+" mm","짧게","길게")+range("깎는 깊이","cd",S.cd,1,4,1,S.cd+" mm","얕게","깊게"))+`<p>${c>1.2?"<b>끼이익! 채터링 발생!</b> 표면에 물결 자국이 남고 날이 깨져요. 공구를 짧게 물거나 깊이를 줄여요.":"진동이 적어 소리가 차분하고 표면이 고르게 나와요."}</p>`;
       },
       r:`날카로운 쇳소리가 나면 바로 이송을 줄이거나 멈춰요. 보호 안경과 귀마개를 함께 쓰면 안전해요.`,
       scene:S=>{
         const c=chatter(S), bad=c>1.2;
         const m=part("maker2Mill","ml",-100,0,{spin:S.sp,prog:.55,depth:S.cd*6,vibe:bad?1:0,chips:1});
         const wav=bad?[0.2,0.9,0.15,0.95,0.2,0.9,0.25]:[0.45,0.52,0.48,0.51,0.47,0.5,0.49];
         const mon=part("monitor","mon",155,0,{data:wav,st:bad?"bad":"ok"});
         return {B:[m,mon],L:[under(m,`돌출 ${S.ov} mm · 깊이 ${S.cd} mm`),above(mon,bad?"심한 떨림!":"안정된 진동",{tone:bad?"bad":"ok"})]};
       }},
      {n:"순서 짜기",k:"직접 해보기",h:"기준 면부터 차례대로 깎아요",legend:EX,
       b:`<p>한 부품을 만들 때도 <b>작업 순서</b>가 품질을 갈라요. 윗면 평탄화, 구멍 뚫기, 바깥 자르기를 어느 순서로 할까요?</p>`,
       c:S=>ctl(picks("공정 순서","pl",PLANS.map(p=>p[0]),S.pl))+`<p>${PLANS[S.pl][1]?"<b>알맞은 순서예요!</b> ":"<b>문제가 생겨요!</b> "}${PLANS[S.pl][2]}</p>`,
       r:`공정 사이에 일감을 다시 물릴 때는 기계를 끄고 보호 장갑과 솔로 칩을 깨끗이 털어 내야 정확해요.`,
       scene:S=>{
         const ok=PLANS[S.pl][1], lbs=PLANS[S.pl][0].split(" → ");
         const B=lbs.map((t,i)=>part("pad","st"+i,-210+i*210,0,{w:126,d:106,h:28+i*10,m:ok?(i===2?"green":"acc"):(i===1?"bad":"steel")}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${i+1}. ${lbs[i]}`,{tone:ok?"ok":i===1?"bad":"mute"})),W:[{...link(B[0],B[1]),flow:go2(1.4,ok?"green":"bad")},{...link(B[1],B[2]),flow:go2(1.4,ok?"green":"bad")}]};
       }}
    ]};
})();

/* ═════════ 새 레슨 5: SURFACE 표면 거칠기 ═════════ */
const SURFACE=(()=>{
  const RAS=[0.4,0.8,1.6,3.2,6.3,12.5];
  const RA_DESC=[
    "거울처럼 비치기 시작해요. 정밀 축이나 밀봉 면에 써요.",
    "손톱으로 긁어도 거의 걸리지 않아요. 베어링이 끼워지는 면이에요.",
    "매끈한 정삭 면이에요. 정밀하게 맞물리는 기계 부품에 많아요.",
    "일반 기계 부품의 표준이에요. 깎은 결이 살짝 보여요.",
    "거친 가공 면이에요. 다른 부품과 닿지 않는 겉면에 충분해요.",
    "눈으로 줄무늬가 뚜렷해요. 힘을 안 받는 거친 면이나 주조 면이에요."
  ];
  const RADS=[0.2,0.4,0.8,1.2];
  const rzCalc=S=>(S.sf*S.sf/(8*RADS[S.sr]))*1000;
  const WAYS=[
    ["모래 주조",12.5,1.0,"모래 알갱이 자국이 그대로 남아 가장 거칠지만 싸요."],
    ["황삭 밀링",6.3,1.5,"빠르게 많이 깎아 모양을 잡는 단계예요."],
    ["정삭 선반·밀링",1.6,3.0,"얇게 마무리해 일반 정밀 부품에 가장 많이 써요."],
    ["연삭 (숫돌)",0.4,7.0,"고운 숫돌로 미세하게 갈아내 비용이 크게 올라요."],
    ["래핑 (연마제)",0.05,15.0,"거울처럼 다듬어 시간과 비용이 가장 많이 들어요."]
  ];
  const USES=[
    ["고무 링 밀봉 면","Ra 0.4~0.8",0.5,"표면 골짜기가 깊으면 그 틈으로 기름이나 물이 새어 나와요."],
    ["반복 힘을 받는 축","Ra 0.8~1.6",1.0,"깊은 흠집 끝에서 균열이 시작돼 부품이 빨리 부러져요."],
    ["기름 도는 실린더","Ra 0.4~0.8 + 결",1.2,"거울처럼 너무 매끈하면 윤활유가 흘러내려요. 고운 결이 기름을 머금어요."],
    ["접착제로 붙일 면","Ra 3.2~6.3",2.4,"약간의 오르내림이 있어야 접착제가 잘 물고 튼튼하게 붙어요."]
  ];
  const FIN=[
    ["선반 정삭","Ra 1.6 μm",3.2,"날이 지나간 미세한 물결 자국이 남아 있어요."],
    ["연삭 (그라인딩)","Ra 0.4 μm",1.2,"회전하는 고운 숫돌 알갱이가 깎은 자국을 얇게 갈아내요."],
    ["래핑","Ra 0.05 μm",0.25,"아주 고운 연마 가루를 판 사이에 넣고 문질러 거울처럼 다듬어요."]
  ];
  const wave=(amp,n=11)=>seq(n,i=>Math.max(12,48+Math.sin(i*1.9)*amp));
  const partCost=S=>10000+(S.fa===0?15000:2000)+(S.fc===0?25000:3000);

  return {id:"surface",title:"표면 거칠기",sub:"눈에 안 보이는 산과 골을 숫자로 재고, 꼭 필요한 곳만 곱게 다듬어요.",legend:SIM,
    key:"표면 거칠기 Ra Rz 마이크로미터 이송 날 끝 반지름 연삭 래핑 밀봉 피로 비용",
    init:()=>({step:0,ri:2,sf:0.15,sr:1,wy:2,us:0,fn:1,fa:0,fc:1}),
    goals:[["현미경 표면과 Ra 숫자",1],["이송과 날 끝 반지름 계산",2],["가공법과 쓰임별 거칠기",4],["연삭·래핑과 중요 면 고르기",6]],
    hud:S=>{
      switch(S.step){
        case 0:return [["단위","μm (1/1,000 mm)",1],["머리카락 굵기","약 70 μm",0]];
        case 1:return [["거칠기 Ra",RAS[S.ri]+" μm",1],["머리카락의",`약 1/${Math.round(70/RAS[S.ri])}`,0]];
        case 2:{ const rz=rzCalc(S); return [["이론 Rz",rz.toFixed(1)+" μm",1],["어림 Ra",`약 ${(rz/4).toFixed(1)} μm`,0]]; }
        case 3:return [["대표 Ra",WAYS[S.wy][1]+" μm",0],["상대 비용",WAYS[S.wy][2]+"배",1]];
        case 4:return [["추천 거칠기",USES[S.us][1],1]];
        case 5:return [["마무리 단계",FIN[S.fn][0],0],["거칠기",FIN[S.fn][1],1]];
        default:return [["부품 기능",S.fa===0?"합격":"불량!",1],["예상 비용",num(partCost(S))+"원",1]];
      }
    },
    steps:[
      {n:"현미경 표면",k:"개념",h:"매끈해 보여도 확대하면 산과 골이에요",legend:EX,
       b:`<p>방금 깎은 금속은 반짝여 보이지만, 현미경으로 들여다보면 날이 지나간 <b>산과 골짜기</b>가 이어져 있어요. 이 울퉁불퉁함을 <b>표면 거칠기</b>라고 해요.</p>`,
       r:`갓 깎은 모서리에는 얇고 날카로운 찌꺼기(버)가 남아요. 멈춘 뒤 맨손으로 훑지 말고 보호 장갑을 끼고 다듬어요.`,
       scene:()=>{
         const b=part("pack","pt",-225,0,{w:92,d:80,h:64,m:"steel"});
         const w=chart(wave(28,9),{x:-35,sp:38,w:30,d:58,unit:1.6,id:"wv",tone:i=>i%2?"acc":"sun"});
         return {B:[b,...w],L:[under(b,"눈으로 본 금속"),above(w[4],"현미경으로 본 산과 골",{tone:"sun"})],W:[{p:[[-165,0,30],[-80,0,30]],tone:"sun",arrow:1}],V:[[280,0,150]]};
       }},
      {n:"거칠기 숫자",k:"직접 해보기",h:"Ra 숫자가 작을수록 매끈해요",legend:EX,
       b:`<p>산과 골의 평균 높이를 <b>Ra</b>로 적어요. 단위는 1 mm의 천 분의 1인 <b>μm(마이크로미터)</b>예요. 숫자를 바꿔 단면을 보세요.</p>`,
       c:S=>ctl(range("거칠기 Ra","ri",S.ri,0,5,1,RAS[S.ri]+" μm","거울같이","거칠게"))+`<p>${RA_DESC[S.ri]}</p>`,
       r:`거칠기를 확인할 때는 기계를 멈추고 측정기나 비교 시편으로 재요. 깎는 중에는 보호 안경을 꼭 써요.`,
       scene:S=>{
         const amp=3+S.ri*11, w=chart(wave(amp,11),{sp:42,w:34,d:62,unit:1.45,id:"ra",tone:()=>S.ri<=1?"green":S.ri<=3?"acc":"bad"});
         return {B:w,L:[above(w[5],`Ra ${RAS[S.ri]} μm`,{tone:S.ri<=1?"ok":S.ri>=4?"bad":"sun"})],V:[[0,0,175]]};
       }},
      {n:"이송과 날 끝",k:"직접 해보기",h:"이송을 반으로 줄이면 거칠기는 1/4",
       b:`<p>이론 거칠기는 <b>Rz = 이송² ÷ (8 × 반지름)</b>이에요. 이송이 작고 끝이 둥글수록 고와요.</p>`,
       c:S=>{
         const rz=rzCalc(S);
         return ctl(range("이송 f","sf",S.sf,0.05,0.30,0.05,S.sf.toFixed(2)+" mm/회","곱게","빠르게")+picks("날 끝 반지름 r (mm)","sr",RADS.map(String),S.sr))+`<p>이론 Rz <b>${rz.toFixed(1)} μm</b> (Ra 약 ${(rz/4).toFixed(1)} μm).${S.sf>=0.25?" 홈이 깊게 패여요.":""}</p>`;
       },
       r:`반지름이 너무 크면 떨릴 수 있어요. 보호 안경을 쓰고 살펴요.`,
       scene:S=>{
         const rz=rzCalc(S), t=part("maker2Tool","tl",-185,0,{w:150,d:100,h:100,matK:1,coat:1,nose:S.sr*.7+.5,chipK:1});
         const w=chart(wave(Math.min(54,rz*1.8),8),{x:-15,sp:38,w:30,d:58,unit:1.3,id:"sc",tone:()=>rz>15?"bad":rz<4?"green":"acc"});
         return {B:[t,...w],L:[under(t,`반지름 ${RADS[S.sr]} mm`),above(w[3],`Rz ${rz.toFixed(1)} μm`,{tone:rz>15?"bad":rz<4?"ok":"sun"})],V:[[255,0,165]]};
       }},
      {n:"가공법 비교",k:"직접 해보기",h:"매끈할수록 가공비가 가파르게 올라요",legend:"대표 거칠기와 상대 비용은 설명을 위한 예시예요.",
       b:`<p>거칠기를 한 단계 줄일 때마다 정밀한 기계와 긴 시간이 필요해요. 가공법별 거칠기와 상대 비용을 비교해 봐요.</p>`,
       c:S=>ctl(picks("가공법","wy",WAYS.map(w=>w[0]),S.wy))+`<p>대표 Ra <b>${WAYS[S.wy][1]} μm</b>, 상대 비용 <b>${WAYS[S.wy][2]}배</b>. ${WAYS[S.wy][3]}</p>`,
       r:`연삭처럼 불꽃과 미세 가루가 날리는 공정에서는 보호 안경과 방진 마스크를 함께 착용해요.`,
       scene:S=>{
         const B=chart(WAYS.map(w=>w[2]),{sp:102,w:68,d:70,unit:11,id:"wy",tone:i=>i===S.wy?"sun":i>=3?"bad":"acc"});
         return {B,L:B.map((b,i)=>(i===S.wy?above:under)(b,i===S.wy?`${WAYS[i][0]} · ${WAYS[i][2]}배`:`${WAYS[i][1]} μm`,{tone:i===S.wy?"sun":"mute"})),V:[[0,0,190]]};
       }},
      {n:"매끄러울 곳",k:"직접 해보기",h:"무조건 매끈한 게 정답은 아니에요",legend:EX,
       b:`<p>새지 말아야 할 곳은 아주 매끈해야 하지만, 기름을 머금거나 접착제를 바를 면은 약간의 거칠기가 오히려 도움이 돼요.</p>`,
       c:S=>ctl(picks("부품 쓰임","us",USES.map(u=>u[0]),S.us))+`<p>추천 거칠기 <b>${USES[S.us][1]}</b>. ${USES[S.us][3]}</p>`,
       r:`접착 전에 사포로 표면을 거칠게 만들 때도 가루가 눈에 튀지 않게 보호 안경과 보호 장갑을 써요.`,
       scene:S=>{
         const u=USES[S.us], amp=u[2]*14;
         const w=chart(wave(amp,10),{sp:42,w:34,d:62,unit:1.4,id:"us",tone:()=>S.us===3?"sun":S.us===2?"teal":"acc"});
         return {B:w,L:[above(w[4],`${u[0]} · ${u[1]}`,{tone:"sun"})],V:[[0,0,165]]};
       }},
      {n:"연삭과 래핑",k:"직접 해보기",h:"날 대신 고운 알갱이로 다듬어요",legend:EX,
       b:`<p>일반 날로 깎기 힘든 아주 고운 면은 수많은 딱딱한 알갱이가 박힌 숫돌(<b>연삭</b>)이나 연마 가루(<b>래핑</b>)로 다듬어요.</p>`,
       c:S=>ctl(picks("마무리 방법","fn",FIN.map(f=>f[0]),S.fn))+`<p><b>${FIN[S.fn][1]}</b>. ${FIN[S.fn][3]}</p>`,
       r:`연삭 숫돌은 아주 빨리 돌아 불꽃이 튀어요. 보호 안경을 꼭 쓰고, 도는 숫돌 옆에서는 장갑을 벗어요.`,
       scene:S=>{
         const amp=[26,10,2][S.fn];
         const wheel={id:"wh",x:-195,y:-36,z:26,w:72,d:72,h:54,tone:S.fn===2?"sun":"dark",...CYL};
         const w=chart(wave(amp,8),{x:-20,sp:38,w:30,d:58,unit:1.4,id:"fn",tone:()=>S.fn===2?"green":S.fn===1?"acc":"sun"});
         return {B:[wheel,...w],L:[under(wheel,FIN[S.fn][0]),above(w[3],FIN[S.fn][1],{tone:S.fn===2?"ok":"sun"})],W:[{p:[[-115,0,46],[-45,0,46]],tone:"sun",arrow:1}],V:[[250,0,150]]};
       }},
      {n:"중요한 면",k:"직접 해보기",h:"꼭 필요한 면만 곱게 다듬어 아껴요",legend:EX,
       b:`<p>모든 면을 곱게 깎으면 비싸져요. <b>A 베어링 면</b>과 <b>C 겉면</b>의 거칠기를 골라 봐요.</p>`,
       c:S=>{
         const c=partCost(S), best=S.fa===0&&S.fc===1;
         return ctl(picks("A 베어링 면","fa",["곱게 (0.4)","거칠게 (6.3)"],S.fa)+picks("C 겉면","fc",["곱게 (0.4)","거칠게 (6.3)"],S.fc))+`<p>비용 <b>${num(c)}원</b>. ${S.fa===1?"<b>불량!</b> 베어링 면이 거칠어 금방 닳아요.":best?"<b>알맞아요!</b> 22,000원을 아꼈어요.":"겉면에 불필요한 비용을 썼어요."}</p>`;
       },
       r:`완성품 모서리의 버는 보호 안경과 보호 장갑을 끼고 제거해요.`,
       scene:S=>{
         const c=partCost(S), best=S.fa===0&&S.fc===1;
         const a=part("pad","sa",-185,0,{w:116,d:116,h:44,m:S.fa===0?"green":"bad"});
         const cv=part("pad","sc",-20,0,{w:126,d:116,h:44,m:S.fc===0?"sun":"steel"});
         const cb=part("bar","cb",185,0,{h:c/330,m:S.fa===1?"bad":best?"green":"sun",grow:1});
         return {B:[a,cv,cb],L:[above(a,"A 베어링 면",{tone:S.fa===0?"ok":"bad"}),under(cv,"C 겉면",{tone:S.fc===0?"sun":"mute"}),above(cb,`${num(c)}원`,{tone:best?"ok":S.fa===1?"bad":"sun"})],V:[[185,0,180]]};
       }}
    ]};
})();
