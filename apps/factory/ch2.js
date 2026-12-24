"use strict";
/* ═════════ 2장 옷과 생활 물건 ═════════
   새 부품 3개(factory2Spool, factory2Vat, factory2Bottle) +
   KEEP["paper"] 확장 + COTTON, PENCIL, LATEX, PETBOT */

/* ───────── 2장 전용 부품 ───────── */
ART.factory2Spool=(w,d,h,o)=>{
  const m=mat(o,"white"), fl=MAT[o.flange||"card"], cx=w/2, cy=d/2;
  const rF=Math.min(w,d)/2-2, rT=rF*(o.rad||.78), fh=8, bh=Math.max(12,h-fh*2);
  let s=cyl(cx,cy,0,rF,fh,fl)+cyl(cx,cy,fh,rT,bh,m);
  const tw=o.tw??2, [a,b]=P(cx,cy,fh), rx=rT*RX, ry=rT*RY;
  if(tw>0){
    const rows=3+tw*2;
    for(let i=0;i<rows;i++){
      const y1=b-(i+.35)/rows*bh, y2=b-Math.min(.94,(i+.35)/rows+.14+tw*.025)*bh;
      s+=`<path class="i" d="M${(a-rx*.82).toFixed(1)} ${y1.toFixed(1)}Q${a.toFixed(1)} ${(y1*.5+y2*.5+ry*.55).toFixed(1)} ${(a+rx*.82).toFixed(1)} ${y2.toFixed(1)}" style="fill:none;stroke:rgba(35,33,29,.28);stroke-width:1.4"/>`;
    }
  }
  s+=cyl(cx,cy,h-fh,rF,fh,fl)+disc(cx,cy,h,rF*.26,"#35445f");
  if(o.lbl) s+=word(o.lbl,"S",cx,cy,h,13,"#23211d");
  return s;
};
SIZE.factory2Spool=[84,84,96];

ART.factory2Vat=(w,d,h,o)=>{
  const m=mat(o,"steel"), lm=MAT[o.liq||"acc"], lv=Math.max(.15,Math.min(.9,o.lv??.75));
  const rim=7, z0=o.hot?12:0, bh=h-z0, dp=Math.min(18,Math.max(3,Math.round(20*(1-lv))));
  let s="";
  if(o.hot){
    s+=cube(8,8,0,w-16,d-16,z0,MAT.navy)+onF(w*.18,3,w*.64,5,d-8,"#ef6c4d");
  }
  s+=cube(0,0,z0,w,d,bh,m);
  s+=pg([[rim,rim,h],[rim,d-rim,h],[rim+dp,d-rim,h],[rim+dp,rim+dp,h]],"#2c384e",NOL);
  s+=pg([[rim,rim,h],[w-rim,rim,h],[w-rim,rim+dp,h],[rim+dp,rim+dp,h]],"#3e4d69",NOL);
  s+=onT(rim+dp,rim+dp,w-rim*2-dp,d-rim*2-dp,h,lm[0],'class="k"');
  const ly1=rim+dp+(d-rim*2-dp)*.36, ly2=rim+dp+(d-rim*2-dp)*.64;
  s+=line([[rim+dp+8,ly1,h],[w-rim-10,ly1,h]],"rgba(255,255,255,.55)",1.8);
  s+=line([[rim+dp+12,ly2,h],[w-rim-14,ly2,h]],"rgba(255,255,255,.38)",1.4);
  if(o.hot){
    for(const kx of [.32,.52,.72]){
      const [sx,sy]=P(w*kx,d*.5,h+4);
      s+=`<path class="i" d="M${sx.toFixed(1)} ${sy.toFixed(1)}q-4-8 0-16q4-8 0-16" style="fill:none;stroke:rgba(235,140,70,.75);stroke-width:2"/>`;
    }
  }
  if(o.lbl) s+=word(o.lbl,"F",w/2,d,z0+bh*.48,14,"#1c2940");
  return s;
};
SIZE.factory2Vat=[110,96,86];

ART.factory2Bottle=(w,d,h,o)=>{
  const m=mat(o,"acc"), cx=w/2, cy=d/2, form=o.form||"bot";
  let s="";
  if(form==="pre"){
    const r=Math.min(w,d)*.18, bodyH=h*.78;
    s+=cyl(cx,cy,6,r*.82,8,m)+cyl(cx,cy,12,r,bodyH-12,m);
    s+=cyl(cx,cy,bodyH,r*1.32,6,MAT.white)+cyl(cx,cy,bodyH+6,r*1.04,h-bodyH-6,m);
    s+=disc(cx,cy,h,r*.68,"#24304a");
    return s;
  }
  const sc=o.scale||1, r=Math.min(w,d)*.42*sc, rN=Math.min(w,d)*.17;
  const zBase=o.bulge?16:12, bodyH=h*.54, zSh=zBase+bodyH, shH=h*.18, zNk=zSh+shH;
  if(o.petal){
    for(let i=0;i<5;i++){
      const ang=i/5*Math.PI*2+.4;
      s+=cyl(cx+Math.cos(ang)*r*.52,cy+Math.sin(ang)*r*.52,0,r*.34,zBase+4,m);
    }
  } else if(o.bulge){
    s+=cyl(cx,cy,0,r*.55,8,MAT.bad)+cyl(cx,cy,6,r*.92,zBase-4,m);
  } else {
    s+=cyl(cx,cy,0,r*.96,zBase,m);
  }
  if(o.fill>0){
    const fh=Math.round(bodyH*Math.min(1,o.fill)), fm=MAT[o.fmat||"sun"];
    s+=cyl(cx,cy,zBase,r,fh,fm)+cyl(cx,cy,zBase+fh,r,Math.max(4,bodyH-fh),m);
  } else {
    s+=cyl(cx,cy,zBase,r,bodyH,m);
  }
  if(o.ribs){
    const [a,b]=P(cx,cy,zBase+bodyH*.18), rx=r*RX;
    for(const k of [-.42,0,.42]){
      s+=`<rect class="k" x="${(a+rx*k-4).toFixed(1)}" y="${(b-bodyH*.68).toFixed(1)}" width="8" height="${(bodyH*.58).toFixed(1)}" rx="3" style="fill:rgba(255,255,255,.32)"/>`;
    }
  }
  s+=cyl(cx,cy,zSh,r*.78,shH*.5,m)+cyl(cx,cy,zSh+shH*.5,r*.48,shH*.5,m);
  const nm=o.whiteNeck?MAT.white:m;
  s+=cyl(cx,cy,zNk,rN*1.25,5,MAT.white)+cyl(cx,cy,zNk+5,rN,Math.max(8,h-zNk-5),nm);
  if(o.cap) s+=cyl(cx,cy,h-12,rN*1.12,13,MAT[o.capM||"sun"]);
  else s+=disc(cx,cy,h,rN*.65,"#24304a");
  return s;
};
SIZE.factory2Bottle=[68,68,134];

/* ═════════ 1. 솜에서 옷감까지 (COTTON) ═════════ */
const COTTON=(()=>{
  const twistStat=t=>{
    if(t===0) return {st:5,feel:"그냥 솜",msg:"꼬임이 없어 당기면 섬유가 그대로 미끄러져 빠져요."};
    if(t<=3) return {st:5+t*20,feel:"아주 부드러움",msg:"살짝 꼬아 폭신하지만 세게 당기면 쉽게 끊어져요."};
    if(t<=7) return {st:Math.round(65+(t-3)*8.5),feel:"알맞음",msg:"섬유끼리 잘 맞물려 튼튼하고 부드러운 실이 됐어요."};
    return {st:Math.max(70,100-(t-7)*6),feel:"뻣뻣하고 말림",msg:"너무 세게 꼬면 뻣뻣해지고 실이 스스로 꼬불꼬불 말려요."};
  };
  const yarnCalc=(lenM,wtG)=>{
    const tex=wtG/lenM*1000, ne=590.5/tex;
    const use=ne>=38?"얇은 셔츠 · 손수건":ne>=24?"보통 티셔츠":ne>=14?"도톰한 셔츠 · 가방":"청바지 · 굵은 천";
    return {tex,ne,use};
  };
  const WEAVES=[
    {n:"평직 (1×1)",str:88,flex:22,cloth:"셔츠",desc:"날실과 씨실이 한 칸씩 번갈아 교차해요. 튼튼하고 덜 늘어나 셔츠나 침대보에 써요."},
    {n:"능직 (빗금)",str:94,flex:36,cloth:"청바지",desc:"씨실이 두 칸 넘고 한 칸 들어가 대각선 빗금이 생겨요. 도톰하고 구김이 덜해 청바지에 써요."},
    {n:"편직 (고리)",str:66,flex:92,cloth:"티셔츠",desc:"실 한 가닥을 고리로 엮어요. 고리가 움직여 사방으로 잘 늘어나 티셔츠와 양말에 써요."}
  ];
  const DYES=[["그대로","white"],["남색","navy"],["초록","green"],["주황","sun"]];
  return {
    id:"cotton",title:"솜에서 옷감까지",
    sub:"목화솜에서 씨를 빼고 꼬아 실을 만들어, 옷감으로 짜고 물들이기까지 따라가요.",
    legend:SIM,key:"면 목화 조면 소면 방적 꼬임 번수 텍스 날실 씨실 평직 능직 편직 염색 방축",
    init:()=>({step:0,twist:5,lenM:1000,wtG:20,rows:1,wType:0,dye:1,preshrink:1}),
    enter:S=>{ if(S.step===4&&S.rows===0) S.rows=1; },
    acts:{
      weave:S=>{ S.rows=S.rows>=4?0:S.rows+1; },
      clearWeave:S=>{ S.rows=0; }
    },
    goals:[["목화에서 씨를 빼고 나란히 빗기",0],["꼬임으로 튼튼한 실 만들기",2],["길이와 무게로 실 굵기 계산하기",3],["날실과 씨실로 천 짜기",4],["물들이고 줄어들지 않게 마무리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원료","씨 달린 목화",0],["남는 솜","약 35%",1],["분리 기계","조면기",0]];
      if(s===1) return [["면 섬유 길이","약 2~3cm",0],["빗질 공정","소면",1],["결과","굵은 솜줄",0]];
      if(s===2){ const r=twistStat(S.twist); return [["1cm당 꼬임",S.twist+"회",1],["실 세기 (예시)",r.st+"%",1],["촉감",r.feel,0]]; }
      if(s===3){ const y=yarnCalc(S.lenM,S.wtG); return [["1,000m 무게",y.tex.toFixed(1)+"tex",1],["면 번수",`약 ${Math.round(y.ne)}수`,1],["쓰임",y.use,0]]; }
      if(s===4) return [["짠 줄 수",`${S.rows} / 4줄`,1],["이번 날실",S.rows%2?"짝수 올림":"홀수 올림",0],["북 위치",S.rows%2?"오른쪽":"왼쪽",0]];
      if(s===5){ const w=WEAVES[S.wType]; return [["구조",w.n.split(" ")[0],1],["잘 늘어남",["적음","보통","많음"][S.wType],1],["대표 옷",w.cloth,0]]; }
      return [["색상",DYES[S.dye][0],0],["미리 줄이기",S.preshrink?"완료":"안 함",0],["첫 세탁 변화 (예시)",S.preshrink?"약 -1%":"약 -6%",1]];
    },
    steps:[
      {n:"씨와 솜 분리",k:"개념",h:"목화 뭉치에서 씨앗을 떼어 내요",legend:EX,
       b:`<p>목화 열매가 터지면 하얀 솜 속에 까만 <b>씨앗</b>이 꼭 붙어 있어요. 톱니 바퀴가 달린 <b>조면기</b>로 솜만 빗어 빼고 씨는 걸러 내요.</p>`,
       r:`수확한 목화 무게의 약 3분의 2는 씨앗이에요. 떼어 낸 씨는 기름을 짜거나 가축 사료로 써요.`,
       scene:()=>{
         const b0=part("belt","cv1",-185,0,{w:150,d:58,h:28});
         const gin={id:"gin",x:-72,y:-44,z:0,w:94,d:88,h:42,tone:"dark",face:"조면기",fs:17};
         const saw={id:"saw",x:-52,y:-30,z:42,w:54,d:60,h:54,...WHEEL,p:gearP(12,.14),tone:"sun"};
         const sbin=part("pack","sbin",-25,-145,{w:68,d:54,h:36,m:"navy",text:"씨앗",fs:15});
         const bale=part("pack","bale",195,0,{w:92,d:74,h:64,m:"white",text:"하얀 솜",fs:16});
         const B=[b0,
           {id:"raw0",x:-232,y:-16,z:28,w:34,d:32,h:22,tone:"thin"},
           {id:"raw1",x:-174,y:-16,z:28,w:34,d:32,h:22,tone:"thin"},
           {id:"sd0",x:-222,y:-6,z:50,w:10,d:10,h:8,tone:"dark thin"},
           {id:"sd1",x:-164,y:-6,z:50,w:10,d:10,h:8,tone:"dark thin"},
           gin,saw,sbin,bale];
         return {B,
           W:[{p:[[-25,-46,56],[-25,-112,38]],tone:"bad",arrow:1,over:1},
              {...link(gin,bale),flow:go2(1.5,"sun",2)}],
           L:[under(b0,"씨 달린 목화"),above(sbin,"분리된 씨앗",{tone:"mute"}),above(saw,"톱니 분리"),under(bale,"깨끗한 솜 뭉치",{tone:"ok"})]};
       }},
      {n:"빗어서 나란히",k:"개념",h:"엉킨 짧은 솜을 한 방향으로 빗어요",legend:EX,
       b:`<p>씨를 뺀 솜은 길이가 2~3cm쯤 되는 짧은 섬유가 뒤엉켜 있어요. 바늘이 촘촘한 큰 드럼 사이로 <b>빗질(소면)</b>하면 섬유가 나란히 놓여요.</p>`,
       r:`더 고운 실을 만들 때는 한 번 더 빗어 아주 짧은 섬유를 빼내요. 빗어 모은 굵은 솜줄을 슬라이버라고 해요.`,
       scene:()=>{
         const p1=part("pad","p1",-210,0,{w:128,d:112,h:10});
         const drum={id:"cdrum",x:-64,y:-44,z:0,w:92,d:88,h:92,...WHEEL,p:gearP(14,.08),tone:"acc"};
         const p2=part("pad","p2",195,0,{w:136,d:112,h:10});
         const mess=[[-248,-24,52,12],[-230,14,48,12],[-212,-34,12,48],[-184,-8,46,12],[-240,26,42,10]];
         const B=[p1,...mess.map(([x,y,w,d],i)=>({id:"ms"+i,x,y,z:10+(i%2)*8,w,d,h:7,tone:"thin"})),
           drum,p2,
           ...seq(4,i=>({id:"al"+i,x:140,y:-36+i*22,z:10,w:110,d:10,h:8,tone:"sun thin"}))];
         return {B,
           W:[{...link(p1,drum),flow:go2(1.6,"acc",2)},{...link(drum,p2),flow:go2(1.6,"sun",2)}],
           L:[under(p1,"뒤엉킨 솜"),above(drum,"소면 빗질 드럼"),under(p2,"나란한 섬유 (솜줄)",{tone:"sun"})]};
       }},
      {n:"꼬아서 실로",k:"직접 해보기",h:"섬유를 꼬아야 끊어지지 않는 실이 돼요",legend:"실 세기와 촉감은 꼬임 수에 따른 예시 값이에요.",
       b:`<p>나란히 놓인 짧은 솜은 잡아당기면 쓱 빠져 버려요. 길게 늘이며 <b>꼬임</b>을 주면 섬유끼리 마찰이 생겨 튼튼한 실이 돼요.</p>`,
       c:S=>{
         const r=twistStat(S.twist);
         return ctl(range("1cm당 꼬임 수","twist",S.twist,0,12,1,S.twist+"회","0회 (안 꼬임)","12회 (세게)"))+`<p>실 세기(예시) <b>${r.st}%</b>. ${r.msg}</p>`;
       },
       r:`수건용 실은 물을 잘 빨아들이게 덜 꼬고, 청바지처럼 질긴 천은 더 세게 꼬아요.`,
       scene:S=>{
         const r=twistStat(S.twist), t=S.twist;
         const pad=part("pad","fpad",-210,0,{w:146,d:104,h:10});
         const sp=part("factory2Spool","sp",15,0,{m:t>8?"bad":t>=4?"sun":"white",tw:Math.min(5,Math.ceil(t/2.2))});
         const sb=part("bar","sb",215,0,{h:10+r.st*1.3,m:t<3?"bad":t<=7?"green":"sun",grow:1});
         const tight=Math.min(1,t/8);
         const B=[pad,...seq(4,i=>{
           const yOff=(i-1.5)*(20-tight*12);
           return {id:"st"+i,x:-268+i*(t>0?6:0),y:yOff-5,z:12+(i%2)*Math.round(tight*8),w:112-i*(t>0?4:0),d:10,h:8,tone:t>=4?"sun thin":"thin"};
         }),sp,sb];
         return {B,
           W:[{...link(pad,sp),flow:t>0?go2(1.5,"sun",2):null},{...link(sp,sb),arrow:1}],
           L:[under(pad,t===0?"그냥 겹친 솜":`꼬임 ${t}회`),above(sp,"실 감기",{tone:t>=4&&t<=7?"ok":"mute"}),above(sb,`세기 ${r.st}%`,{tone:t<3?"bad":"sun"})],V:[[215,0,155]]};
       }},
      {n:"실 굵기 재기",k:"직접 해보기",h:"길이와 무게로 실 굵기를 계산해요",legend:"텍스(1,000m 무게)와 면 번수(590.5÷텍스) 실제 계산이에요.",
       b:`<p>실은 너무 가늘어 자로 재기 어려워요. <b>실 1,000m의 무게(g)</b>인 <b>텍스(tex)</b>나, 같은 무게로 얼마나 길게 뽑히는지인 <b>번수</b>로 불러요.</p>`,
       c:S=>{
         const y=yarnCalc(S.lenM,S.wtG);
         return ctl(range("실 길이","lenM",S.lenM,500,2000,500,num(S.lenM)+"m","500m","2,000m")+range("실 무게","wtG",S.wtG,10,60,5,S.wtG+"g","10g","60g"))+`<p>${S.wtG}g ÷ ${num(S.lenM)}m × 1,000 = <b>${y.tex.toFixed(1)}tex</b> (약 <b>${Math.round(y.ne)}수</b>). ${y.use}에 어울려요.</p>`;
       },
       r:`면 티셔츠에 적힌 ‘30수’는 숫자가 클수록 실이 가늘다는 뜻이에요. 텍스는 반대로 숫자가 클수록 굵어요.`,
       scene:S=>{
         const y=yarnCalc(S.lenM,S.wtG), diam=Math.round(16+Math.sqrt(y.tex)*5.8);
         const sp=part("factory2Spool","sp",-210,0,{m:"sun",rad:.48+S.lenM/4600,tw:3});
         const cpad=part("pad","cp",0,0,{w:120,d:120,h:10});
         const cross={id:"cr",x:-diam/2,y:-diam/2,z:10,w:diam,d:diam,h:44,...CYL,tone:"acc"};
         const bar=part("bar","tb",210,0,{h:Math.min(165,Math.max(14,y.tex*1.9)),m:"sun",grow:1});
         return {B:[sp,cpad,cross,bar],
           W:[link(sp,cpad,{arrow:1}),link(cpad,bar,{arrow:1})],
           L:[under(sp,`${num(S.lenM)}m · ${S.wtG}g`),above(cross,"실 단면 크기",{tone:"mute"}),above(bar,`${y.tex.toFixed(1)}tex (약 ${Math.round(y.ne)}수)`,{tone:"sun"})],V:[[210,0,175]]};
       }},
      {n:"날실과 씨실",k:"직접 해보기",h:"세로실 사이로 가로실을 번갈아 넣어요",legend:EX,
       b:`<p>베틀에 세로로 팽팽히 걸어 둔 실이 <b>날실</b>, 좌우로 오가며 끼우는 실이 <b>씨실</b>이에요. 날실을 번갈아 들어 올려 씨실을 통과시켜요.</p>`,
       c:S=>ctl(act("weave",S.rows>=4?"처음부터 다시 짜기":`씨실 ${S.rows+1}줄 넣기`)+act("clearWeave","풀기",1))+`<p>${S.rows===0?"단추를 눌러 날실 사이로 북(씨실)을 통과시켜 보세요.":S.rows<4?`${S.rows}줄을 짰어요. 다음 줄은 반대쪽 날실을 들어 올려 엇갈리게 엮어요.`:"4줄이 촘촘히 엮였어요! 이렇게 수천 줄을 짜면 천 한 폭이 돼요."}</p>`,
       r:`현대 직기는 나무 북 대신 강한 공기나 물줄기로 씨실을 1분에 수백 번씩 쏘아 보내요.`,
       scene:S=>{
         const B=[
           {id:"fback",x:-150,y:-125,z:0,w:300,d:20,h:44,tone:"dark"},
           {id:"ffront",x:-150,y:105,z:0,w:300,d:20,h:34,tone:"dark",face:"날실 감개",fs:15}
         ];
         for(let i=0;i<6;i++){
           const lift=(i%2)===(S.rows%2)?26:12;
           B.push({id:"wp"+i,x:-125+i*48,y:-105,z:lift,w:12,d:210,h:8,tone:"acc thin"});
         }
         for(let r=0;r<S.rows;r++){
           const y=-78+r*34;
           for(let i=0;i<6;i++){
             const over=(i+r)%2===0;
             B.push({id:`wf${r}_${i}`,x:-138+i*48,y,z:over?34:8,w:42,d:16,h:7,tone:"sun thin"});
           }
         }
         const sx=S.rows%2?158:-212;
         B.push({id:"shut",x:sx,y:-78+Math.min(3,S.rows)*34-4,z:18,w:52,d:22,h:14,tone:"bad",face:"북",fs:14});
         return {B,
           W:S.rows<4?[{p:[[-155,-78+S.rows*34+7,25],[155,-78+S.rows*34+7,25]],tone:"sun",arrow:1,over:1}]:[],
           L:[{id:"lwp",x:0,y:-115,z:48,dy:-24,text:"날실 (세로)",tone:"mute"},
              {id:"lsh",x:sx+26,y:-78+Math.min(3,S.rows)*34+7,z:34,dy:-26,text:"씨실 북",tone:"sun"}],V:[[-220,-130,0],[220,130,60]]};
       }},
      {n:"짜는 법과 천",k:"직접 해보기",h:"엮는 무늬에 따라 천의 성질이 달라져요",legend:"튼튼함과 늘어남 정도는 특징을 보여 주는 예시 값이에요.",
       b:`<p>같은 면실이라도 어떻게 엮느냐에 따라 빳빳한 셔츠도 되고, 잘 늘어나는 티셔츠도 돼요.</p>`,
       c:S=>{
         const w=WEAVES[S.wType];
         return ctl(picks("만드는 방법","wType",WEAVES.map(x=>x.n),S.wType))+`<p>${w.desc}</p>`;
       },
       r:`직물(평직·능직)은 대각선으로만 살짝 늘어나지만, 편직은 고리 모양 덕분에 가로세로로 편하게 늘어나요.`,
       scene:S=>{
         const w=WEAVES[S.wType], pad=part("pad","mp",-110,0,{w:200,d:180,h:10});
         const B=[pad];
         if(S.wType<2){
           for(let i=0;i<4;i++) B.push({id:"cv"+i,x:-182+i*42,y:-74,z:10,w:24,d:148,h:9,tone:"acc thin"});
           for(let r=0;r<4;r++) for(let c=0;c<4;c++){
             const over=S.wType===0?(r+c)%2===0:(c+r)%3!==0;
             B.push({id:`cw${r}_${c}`,x:-188+c*42,y:-66+r*36,z:over?20:10,w:38,d:20,h:8,tone:"sun thin"});
           }
         } else {
           for(let r=0;r<4;r++) for(let c=0;c<4;c++){
             const x=-182+c*42+(r%2?10:0), y=-68+r*36;
             B.push({id:`kn${r}_${c}`,x,y,z:10+(r%2)*6,w:28,d:24,h:12,...CYL,tone:r%2?"sun thin":"acc thin"});
           }
         }
         const b1=part("bar","bstr",135,-45,{w:54,d:50,h:10+w.str*1.2,m:"acc",grow:1});
         const b2=part("bar","bflx",225,45,{w:54,d:50,h:10+w.flex*1.2,m:"green",grow:1});
         B.push(b1,b2);
         return {B,
           L:[under(pad,w.n),above(b1,`튼튼함 ${w.str}`,{tone:"mute"}),above(b2,`늘어남 ${w.flex}`,{tone:"ok"})],V:[[230,45,140]]};
       }},
      {n:"염색과 방축",k:"직접 해보기",h:"물들이고 미리 줄여 옷감을 완성해요",legend:EX,
       b:`<p>방금 짠 천은 누런빛이 돌고 당겨진 상태예요. 물들인 뒤 증기와 롤러로 <b>미리 줄여(방축 가공)</b> 빨아도 크기가 안 변하게 해요.</p>`,
       c:S=>ctl(picks("물들일 색","dye",DYES.map(d=>d[0]),S.dye)+GAP+picks("미리 줄이기 (방축)","preshrink",["안 함","미리 줄임"],S.preshrink))+`<p>${S.preshrink?"공장에서 먼저 줄여 두어 첫 세탁 후에도 크기가 <b>약 1% 안팎</b>만 변해요.":"미리 줄이지 않으면 집에서 처음 빨았을 때 실이 오그라들어 <b>약 6%쯤</b> 작아져요."}</p>`,
       r:`천을 짤 때 세로로 세게 당겨져 있어, 그냥 빨면 실이 제자리로 돌아가며 옷이 작아져요.`,
       scene:S=>{
         const col=DYES[S.dye][1];
         const vat=part("factory2Vat","dv",-215,0,{liq:col,hot:1,lv:.8});
         const rol1={id:"r1",x:-45,y:-36,z:0,w:42,d:72,h:42,...WHEEL,tone:S.preshrink?"sun":"ghost"};
         const rol2={id:"r2",x:-45,y:-36,z:46,w:42,d:72,h:42,...WHEEL,tone:S.preshrink?"sun":"ghost"};
         const cw=S.preshrink?112:88, cd=S.preshrink?92:72;
         const fin=part("pad","fin",195,0,{w:136,d:114,h:8});
         const cloth={...part("bar","cl",195,0,{w:cw,d:cd,h:14,m:col}),z:8};
         return {B:[vat,rol1,rol2,fin,cloth],
           W:[{...link(vat,rol1),flow:go2(1.5,"sun",2)},{...link(rol1,fin),flow:go2(1.5,S.preshrink?"green":"bad",2)}],
           L:[under(vat,`염색 (${DYES[S.dye][0]})`),above(rol2,S.preshrink?"증기 방축 롤러":"방축 건너뜀",{tone:S.preshrink?"sun":"mute"}),under(fin,S.preshrink?"세탁 후 크기 유지":"세탁 후 오그라듦",{tone:S.preshrink?"ok":"bad"})]};
       }}
    ]
  };
})();

/* ═════════ 2. 나무에서 종이까지 (KEEP["paper"] 확장: 6 → 8단계) ═════════ */
{
  const SIZES=[["B5",.182*.257,62,84],["A4",.210*.297,74,104],["A3",.297*.420,104,132]];
  const paperCalc=S=>{
    const [,area]=SIZES[S.pSize], oneG=area*S.gsm, reamKg=oneG*500/1000;
    const use=S.gsm<=60?"신문지 · 얇은 사전":S.gsm<=100?"복사용지 · 책 속지":S.gsm<=160?"도화지 · 포스터":"엽서 · 두꺼운 표지";
    return {area,oneG,reamKg,use};
  };
  more(KEEP["paper"],{
    init:{gsm:80,pSize:1,tearKind:0,tearDir:0},
    goals:[["1제곱미터 무게(평량) 계산하기",0],["결 방향과 닥나무 한지 견주기",1]],
    steps:[
      {n:"종이 무게",k:"직접 해보기",h:"종이 두께는 1제곱미터 무게로 말해요",legend:"표준 규격(A4·A3·B5) 넓이와 평량(g/m²)의 실제 계산이에요.",
       b:`<p>종이 한 장은 너무 얇아 자로 재기 어려워요. 그래서 넓이 <b>1제곱미터(1m²)의 무게(g)</b>인 <b>평량</b>으로 두꺼운 정도를 나타내요.</p>`,
       c:S=>{
         const r=paperCalc(S);
         return ctl(range("1m² 무게 (평량)","gsm",S.gsm,50,240,10,S.gsm+"g/m²","50g 얇게","240g 두껍게")+picks("종이 크기","pSize",SIZES.map(x=>x[0]),S.pSize))+`<p>${SIZES[S.pSize][0]} 한 장은 <b>${r.oneG.toFixed(1)}g</b>, 500장 묶음은 <b>${r.reamKg.toFixed(2)}kg</b>이에요. (${r.use})</p>`;
       },
       r:`흔히 쓰는 A4 복사용지는 80g/m²예요. A4 16장이 거의 1m²여서 한 장은 약 5g, 500장 묶음은 약 2.5kg이에요.`,
       hud:S=>{ const r=paperCalc(S); return [["평량",S.gsm+"g/m²",1],["한 장 무게",r.oneG.toFixed(1)+"g",1],["500장 묶음",r.reamKg.toFixed(2)+"kg",1]]; },
       scene:S=>{
         const r=paperCalc(S), [, , pw, pd]=SIZES[S.pSize];
         const ref=part("pad","ref1",-205,0,{w:150,d:150,h:8});
         const one={id:"one",x:-205-pw/2,y:-pd/2,z:8,w:pw,d:pd,h:Math.max(4,Math.round(S.gsm/24)),tone:"sun thin"};
         const rh=Math.max(18,Math.round(S.gsm*.45));
         const ream={id:"ream",x:15-pw/2,y:-pd/2,z:0,w:pw,d:pd,h:rh,tone:"",face:"500장",fs:15};
         const wbar=part("bar","wb",215,0,{h:Math.min(165,Math.max(12,r.reamKg*14)),m:"acc",grow:1});
         return {B:[ref,one,ream,wbar],
           W:[link(ref,ream,{arrow:1}),link(ream,wbar,{arrow:1})],
           L:[under(ref,"1m² 기준 틀"),above(ream,`${SIZES[S.pSize][0]} · ${r.oneG.toFixed(1)}g/장`,{tone:"mute"}),above(wbar,`${r.reamKg.toFixed(2)}kg`,{tone:"sun"})],V:[[215,0,175]]};
       }},
      {n:"결과 한지",k:"직접 해보기",h:"결에 따라 찢어짐이 달라요",legend:EX,
       b:`<p>기계 종이는 섬유가 한쪽으로 누워 <b>결</b>이 생겨요. <b>닥나무 한지</b>는 긴 섬유를 사방으로 얽어 결이 약해요.</p>`,
       c:S=>ctl(picks("종이 종류","tearKind",["기계 종이","닥나무 한지"],S.tearKind)+GAP+picks("찢는 방향","tearDir",["세로 (결)","가로 (반대)"],S.tearDir))+`<p>${S.tearKind?"긴 섬유가 사방으로 얽혀 어느 쪽이나 <b>질기고 보송하게</b> 뜯어져요.":S.tearDir?"누운 섬유를 끊어야 해서 <b>삐뚤빼뚤</b> 어긋나며 찢어져요.":"섬유 사이를 따라 힘들이지 않고 <b>곧고 깔끔하게</b> 찢어져요."}</p>`,
       r:`책은 등 쪽으로 결을 맞춰 묶어요. 한지는 리그닌이 적고 섬유가 길어 오래 보관돼요.`,
       hud:S=>[["종이",S.tearKind?"닥나무 한지":"기계 종이",0],["섬유 배열",S.tearKind?"여러 방향 얽힘":"한쪽 나란함",0],["찢긴 선",S.tearKind?"질기고 보송함":S.tearDir?"삐뚤빼뚤":"곧고 깔끔함",1]],
       scene:S=>{
         const mp=part("pad","fwin",-185,0,{w:144,d:132,h:10});
         const B=[mp];
         if(!S.tearKind){
           for(let i=0;i<5;i++) B.push({id:"pf"+i,x:-236+i*24,y:-52,z:10,w:10,d:104,h:7,tone:"acc thin"});
         } else {
           const cr=[[-242,-36,110,9],[-236,16,110,9],[-218,-50,9,102],[-166,-50,9,102],[-224,-10,98,9]];
           cr.forEach(([x,y,w,d],i)=>B.push({id:"pf"+i,x,y,z:10+(i%2)*7,w,d,h:7,tone:"sun thin"}));
         }
         const tp=part("pad","tpad",125,0,{w:210,d:156,h:8});
         B.push(tp);
         if(!S.tearKind&&!S.tearDir){
           B.push({id:"tl",x:36,y:-60,z:8,w:78,d:120,h:7,tone:"thin"},{id:"tr",x:134,y:-60,z:8,w:78,d:120,h:7,tone:"thin"});
         } else if(!S.tearKind&&S.tearDir){
           B.push(
             {id:"tl0",x:36,y:-60,z:8,w:68,d:40,h:7,tone:"bad thin"},{id:"tl1",x:36,y:-20,z:8,w:88,d:40,h:7,tone:"bad thin"},{id:"tl2",x:36,y:20,z:8,w:64,d:40,h:7,tone:"bad thin"},
             {id:"tr0",x:126,y:-60,z:8,w:86,d:40,h:7,tone:"thin"},{id:"tr1",x:144,y:-20,z:8,w:68,d:40,h:7,tone:"thin"},{id:"tr2",x:122,y:20,z:8,w:90,d:40,h:7,tone:"thin"}
           );
         } else {
           B.push({id:"tl",x:38,y:-60,z:8,w:74,d:120,h:8,tone:"sun thin"},{id:"tr",x:136,y:-60,z:8,w:74,d:120,h:8,tone:"sun thin"});
           for(let i=0;i<5;i++) B.push({id:"tf"+i,x:104,y:-48+i*22,z:10,w:40,d:8,h:6,tone:"thin"});
         }
         return {B,
           W:[{p:[[104,0,26],[46,0,26]],tone:"acc",arrow:1,over:1},{p:[[144,0,26],[202,0,26]],tone:"acc",arrow:1,over:1}],
           L:[under(mp,S.tearKind?"긴 닥나무 섬유":"결 따라 누운 섬유"),under(tp,S.tearKind?"털처럼 질긴 뜯김":S.tearDir?"삐뚤빼뚤 찢김":"곧고 깔끔한 찢김",{tone:S.tearKind?"sun":S.tearDir?"bad":"ok"})]};
       }}
    ]
  });
}

/* ═════════ 3. 연필 (PENCIL) ═════════ */
const PENCIL=(()=>{
  const mixStat=g=>{
    const dark=Math.round((g-35)*1.7), hard=Math.round((100-g)*1.5);
    const near=g<=45?"4H쯤":g<=55?"2H쯤":g<=65?"HB쯤":g<=75?"2B쯤":"4B쯤";
    return {dark,hard,near};
  };
  const GRADES=[
    {n:"4H",d:22,h:92,use:"정밀 도면",desc:"점토가 많아 아주 단단하고 흐려요. 가는 선을 정확히 그릴 때 써요."},
    {n:"2H",d:38,h:76,use:"밑그림",desc:"끝이 잘 뭉개지지 않고 깔끔해 스케치 밑그림에 많이 써요."},
    {n:"HB",d:56,h:58,use:"일반 필기",desc:"단단함과 진함의 균형이 맞아 글씨 쓰기에 가장 널리 써요."},
    {n:"2B",d:74,h:40,use:"필기 · 채점",desc:"힘을 덜 줘도 진하고 부드럽게 써져 노트 필기에 자주 써요."},
    {n:"4B",d:92,h:22,use:"미술 소묘",desc:"흑연이 많아 무르고 아주 까매요. 명암을 부드럽게 깔 때 어울려요."}
  ];
  const DIAMS=[["6.5mm",6.5],["7.2mm",7.2],["9.5mm",9.5]];
  const KERF=.8;
  const slatCalc=(w,di)=>{
    const dm=DIAMS[di][1], pitch=dm+KERF, n=Math.floor(w/pitch), rem=w-n*pitch, pairs=Math.ceil(12/n);
    return {dm,n,rem,pairs};
  };
  const HEX=circleP(6), TRI=circleP(3), RND=circleP(24);
  return {
    id:"pencil",title:"연필",
    sub:"흑연과 점토를 섞어 구운 심이 나무 옷을 입고 육각 연필이 되기까지예요.",
    legend:EX,key:"연필 흑연 점토 H B HB 심 굽기 왁스 나무판 슬랫 육각형 지우개",
    init:()=>({step:0,grap:65,grade:2,bake:1,wax:1,slatW:70,pDiam:1,shape:1,penP:0,penR:0,rub:2}),
    enter:S=>{ S.penP=0; S.penR=0; },
    changed:(S,k)=>{ if(k==="shape"){ S.penP=0; S.penR=0; } },
    acts:{
      rollPen:(S,dt=.05)=>{
        const lim=S.shape===0?1:S.shape===1?.14:.06;
        if(S.penP>=lim){ S.penP=0; S.penR=0; }
        S.penP=Math.min(lim,S.penP+dt*(S.shape===0?.45:.35));
        S.penR=S.penP*(S.shape===0?8.5:1.2);
        if(S.penP>=lim) return false;
      }
    },
    goals:[["흑연과 점토 비율의 역할",0],["H와 B 등급의 뜻",1],["굽기와 기름 처리가 필요한 이유",2],["나무판 한 쌍의 연필 수 계산",4],["육각형인 까닭과 지우개 원리",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=mixStat(S.grap); return [["흑연 : 점토",`${S.grap} : ${100-S.grap}`,1],["진하기 (예시)",m.dark+"점",1],["비슷한 등급",m.near,0]]; }
      if(s===1){ const g=GRADES[S.grade]; return [["등급",g.n,1],["진하기 (예시)",g.d+"점",1],["어울리는 일",g.use,0]]; }
      if(s===2) return [["굽기",S.bake?"완료":"안 함",0],["왁스 처리",S.wax?"완료":"안 함",0],["상태",!S.bake?"부스러짐":S.wax?"단단·부드러움":"단단·거침",1]];
      if(s===3) return [["만드는 법","두 판 겹치기",1],["홈 개수","보통 8~9줄",0],["마무리","깎기 · 칠하기",0]];
      if(s===4){ const c=slatCalc(S.slatW,S.pDiam); return [["한 쌍당 연필",c.n+"자루",1],["남는 너비",c.rem.toFixed(1)+"mm",0],["12자루 필요",c.pairs+"쌍",1]]; }
      if(s===5) return [["단면 모양",["원형","육각형","삼각형"][S.shape],1],["기운 책상",S.shape===0?"끝까지 구름":"바로 멈춤",1],["나무 활용",["보통","아주 좋음","아쉬움"][S.shape],0]];
      return [["문지르기",S.rub+"번",0],["남은 흑연",Math.round((5-S.rub)/5*100)+"%",1],["지우개 가루",S.rub*2+"조각",0]];
    },
    steps:[
      {n:"흑연과 점토",k:"직접 해보기",h:"흑연과 점토 비율이 진하기를 정해요",legend:"진하기와 단단함은 비율에 따른 예시 값이에요.",
       b:`<p>연필심은 까만 <b>흑연</b> 가루에 <b>점토</b>와 물을 섞어 만들어요. 흑연은 얇은 층이 쉽게 미끄러져 종이에 묻고, 점토는 단단히 붙잡아 줘요.</p>`,
       c:S=>{
         const m=mixStat(S.grap);
         return ctl(range("흑연 비율","grap",S.grap,40,85,5,`흑연 ${S.grap}% · 점토 ${100-S.grap}%`,"점토 많음","흑연 많음"))+`<p>진하기(예시) <b>${m.dark}점</b> · 단단함 <b>${m.hard}점</b> (${m.near}). ${S.grap>=75?"흑연이 많아 진하고 부드러워요.":S.grap<=50?"점토가 많아 단단하고 옅어요.":"글씨 쓰기에 알맞은 균형이에요."}</p>`;
       },
       r:`흑연만 쓰면 너무 무르고 쉽게 부서져요. 점토를 섞어 굽는 법이 나오면서 진하기를 자유롭게 고르게 됐어요.`,
       scene:S=>{
         const m=mixStat(S.grap), gh=Math.round(24+S.grap*.9), ch=Math.round(24+(100-S.grap)*.9);
         const gb=part("bar","gb",-220,-55,{w:64,d:54,h:gh,m:"navy",grow:1});
         const cb=part("bar","cb",-220,65,{w:64,d:54,h:ch,m:"card",grow:1});
         const mix={id:"mix",x:-56,y:-40,z:0,w:88,d:80,h:76,...CYL,tone:"acc"};
         const pad=part("pad","pp",175,0,{w:152,d:120,h:10});
         const lineW=Math.round(10+S.grap*.18);
         const stroke={id:"str",x:114,y:-lineW/2,z:10,w:122,d:lineW,h:7,tone:S.grap>=70?"dark":S.grap>=55?"acc thin":"thin"};
         return {B:[gb,cb,mix,pad,stroke],
           W:[link(gb,mix,{at:-110}),link(cb,mix,{at:-110}),{...link(mix,pad),flow:go2(1.5,"sun",2)}],
           L:[above(gb,`흑연 ${S.grap}%`),under(cb,`점토 ${100-S.grap}%`),above(mix,"반죽 · 뽑기",{tone:"mute"}),under(pad,`진하기 ${m.dark}점 (${m.near})`,{tone:"sun"})],V:[[-220,-55,120]]};
       }},
      {n:"H와 B의 뜻",k:"직접 해보기",h:"단단하면 H, 진하면 B예요",legend:"진하기·단단함 점수는 등급 차이를 보여 주는 예시 값이에요.",
       b:`<p><b>H</b>는 단단함(Hard), <b>B</b>는 진함(Black)의 첫 글자예요. 숫자가 클수록 그 성질이 강해지고, 가운데 균형이 <b>HB</b>예요.</p>`,
       c:S=>{
         const g=GRADES[S.grade];
         return ctl(picks("연필 등급","grade",GRADES.map(x=>x.n),S.grade))+`<p><b>${g.n}</b>: ${g.desc}</p>`;
       },
       r:`글씨를 오래 쓸 때는 2B처럼 부드러운 심이 손에 힘이 덜 들어가고, 정밀한 선을 그릴 때는 H 계열이 끝이 오래 뾰족해요.`,
       scene:S=>{
         const g=GRADES[S.grade], sw=Math.round(8+g.d*.18);
         const B=[
           {id:"pbody",x:-230,y:-20,z:24,w:170,d:40,h:40,axis:"x",p:HEX,tone:"sun"},
           {id:"pcone",x:-60,y:-12,z:32,w:34,d:24,h:24,axis:"x",p:HEX,tone:"thin"},
           {id:"ptip",x:-26,y:-6,z:38,w:18,d:12,h:12,axis:"x",p:HEX,tone:"dark"},
           part("pad","sp",110,-65,{w:160,d:92,h:8}),
           {id:"s0",x:44,y:-65-sw/2,z:8,w:132,d:sw,h:6,tone:S.grade>=3?"dark":S.grade>=2?"acc thin":"thin"},
           part("bar","bd",45,92,{w:54,d:48,h:10+g.d*1.1,m:"navy",grow:1}),
           part("bar","bh",205,92,{w:54,d:48,h:10+g.h*1.1,m:"sun",grow:1})
         ];
         return {B,
           L:[{id:"lp",x:-145,y:0,z:66,dy:-26,text:`${g.n} 연필`,tone:"sun"},
              under(B[5],`진하기 ${g.d}`,{tone:""}),under(B[6],`단단함 ${g.h}`)],V:[[45,92,130],[205,92,130]]};
       }},
      {n:"굽고 기름 먹이기",k:"직접 해보기",h:"굽고 왁스를 먹여 완성해요",legend:EX,
       b:`<p>말린 심은 아직 부서지기 쉬워요. <b>가마</b>에 굽고 <b>왁스(기름)</b>로 틈을 채워야 매끄럽게 써져요.</p>`,
       c:S=>ctl(picks("가마 굽기","bake",["안 구움","1,000°C 굽기"],S.bake)+GAP+picks("왁스(기름) 먹이기","wax",["안 함","왁스 먹임"],S.wax))+`<p>${!S.bake?"점토가 굳지 않아 조금만 눌러도 심이 <b>부스러져요.</b>":S.wax?"단단하면서도 종이 위를 <b>부드럽게 미끄러지는</b> 심이 됐어요!":"단단하지만 틈이 거칠어 종이 위에서 <b>사각거리며 긁혀요.</b>"}</p>`,
       r:`고온에서 구우면 점토가 도자기처럼 굳고, 틈에 스며든 왁스가 마찰을 줄여 줘요.`,
       scene:S=>{
         const kiln={id:"kl",x:-255,y:-44,z:0,w:96,d:88,h:84,tone:S.bake?"dark":"ghost",face:S.bake?"1,000°C":"꺼짐",fs:16};
         const core={id:"kc",x:-236,y:-24,z:84,w:58,d:48,h:12,tone:S.bake?"bad thin":"ghost"};
         const vat=part("factory2Vat","wv",-15,0,{liq:S.wax?"sun":"off",hot:S.wax,lv:.72});
         const pd=part("pad","rp",200,0,{w:136,d:104,h:10});
         const B=[kiln,core,vat,pd];
         if(!S.bake){
           B.push({id:"ld0",x:144,y:-12,z:10,w:30,d:14,h:12,tone:"bad thin"},{id:"ld1",x:184,y:4,z:10,w:26,d:14,h:12,tone:"bad thin"},{id:"ld2",x:218,y:-14,z:10,w:28,d:14,h:12,tone:"bad thin"});
         } else {
           B.push({id:"ld0",x:144,y:-8,z:10,w:112,d:16,h:16,axis:"x",p:HEX,tone:S.wax?"dark":"acc"});
         }
         return {B,
           W:[{...link(kiln,vat),flow:S.bake?go2(1.5,"bad",2):null},{...link(vat,pd),flow:S.bake?go2(1.5,S.wax?"sun":"acc",2):null}],
           L:[above(core,S.bake?"가마 굽기":"굽기 전",{tone:S.bake?"sun":"mute"}),under(vat,S.wax?"왁스 침지":"왁스 건너뜀"),under(pd,!S.bake?"부스러진 심":S.wax?"매끄러운 완성 심":"거친 심",{tone:!S.bake?"bad":S.wax?"ok":"sun"})]};
       }},
      {n:"나무판 홈 끼우기",k:"개념",h:"나무판 두 장 사이에 심을 끼워 붙여요",legend:EX,
       b:`<p>긴 나무 막대에 구멍을 뚫는 게 아니에요. 얇은 <b>나무판(슬랫)</b>에 홈을 여러 줄 파고, 심을 얹은 뒤 다른 판을 덮어 붙여요.</p><p>풀이 굳으면 홈 사이를 깎아 연필 여러 자루를 한꺼번에 뽑아요.</p>`,
       r:`결이 곧고 깎기 좋은 향나무나 피나무를 많이 써요. 겉에 칠을 여러 겹 입혀야 손에 잘 감겨요.`,
       scene:()=>{
         const B=[
           {id:"sl1",x:-260,y:-55,z:0,w:116,d:110,h:14,tone:"thin",face:"아래 판",fs:14},
           ...seq(4,i=>({id:"gr"+i,x:-246+i*26,y:-52,z:14,w:10,d:104,h:8,tone:"dark thin"})),
           {id:"sb",x:-60,y:-55,z:0,w:116,d:110,h:14,tone:"thin"},
           ...seq(4,i=>({id:"sg"+i,x:-46+i*26,y:-52,z:14,w:10,d:104,h:8,tone:"dark thin"})),
           {id:"st",x:-60,y:-55,z:42,w:116,d:110,h:14,tone:"sun thin",face:"위 판 덮기",fs:14},
           ...seq(4,i=>({id:"fn"+i,x:138+i*28,y:-52,z:8,w:22,d:104,h:22,axis:"y",p:HEX,tone:"sun"}))
         ];
         return {B,
           W:[{p:[[-2,0,86],[-2,0,58]],tone:"sun",arrow:1,over:1},{p:[[-138,0,18],[-66,0,18]],tone:"acc",arrow:1},{p:[[64,0,18],[132,0,18]],tone:"acc",arrow:1}],
           L:[{id:"l1",x:-202,y:60,z:0,dy:26,text:"홈에 심 얹기",tone:"mute"},
              {id:"l2",x:-2,y:0,z:90,dy:-22,text:"접착 · 압착"},
              {id:"l3",x:192,y:60,z:0,dy:26,text:"깎아서 완성",tone:"sun"}]};
       }},
      {n:"한 판의 연필 수",k:"직접 해보기",h:"한 판에서 나오는 연필 수",legend:"깎여 나가는 틈 0.8mm를 포함한 실제 나눗셈 계산이에요.",
       b:`<p>한 자루 굵기에 깎이는 <b>틈 0.8mm</b>를 더해 나무판 너비를 나누면 개수가 나와요.</p>`,
       c:S=>{
         const c=slatCalc(S.slatW,S.pDiam);
         return ctl(range("나무판 너비","slatW",S.slatW,55,95,5,S.slatW+"mm","55mm","95mm")+picks("연필 굵기 (mm)","pDiam",DIAMS.map(d=>d[0]),S.pDiam))+`<p>${S.slatW} ÷ (${c.dm}+0.8) → <b>${c.n}자루</b>, 남는 폭 ${c.rem.toFixed(1)}mm. 12자루엔 <b>${c.pairs}쌍</b> 필요해요.</p>`;
       },
       r:`자투리가 적게 남도록 나무판 너비를 정해요. 굵은 연필은 한 판에서 덜 나와요.`,
       scene:S=>{
         const c=slatCalc(S.slatW,S.pDiam), sc=3.2, totalW=Math.round(S.slatW*sc), x0=-totalW/2-40;
         const pitch=Math.round((c.dm+KERF)*sc), pw=Math.max(12,Math.round(c.dm*sc));
         const B=[{id:"slat",x:x0,y:-55,z:0,w:totalW,d:110,h:10,tone:"thin"}];
         for(let i=0;i<c.n;i++){
           B.push({id:"pn"+i,x:x0+i*pitch+2,y:-50,z:10,w:pw,d:100,h:pw,axis:"y",p:HEX,tone:"sun"});
         }
         const remW=Math.max(4,totalW-c.n*pitch);
         if(remW>6) B.push({id:"rem",x:x0+c.n*pitch,y:-50,z:10,w:remW,d:100,h:10,tone:"bad thin"});
         const bar=part("bar","nb",225,0,{w:58,d:58,h:10+c.n*12,m:"acc",grow:1});
         B.push(bar);
         return {B,
           L:[{id:"lsl",x:x0+totalW/2,y:62,z:0,dy:26,text:`나무판 ${S.slatW}mm (자투리 ${c.rem.toFixed(1)}mm)`,tone:"mute"},
              above(bar,`${c.n}자루`,{tone:"sun"})],V:[[-210,-55,0],[245,60,150]]};
       }},
      {n:"육각형인 까닭",k:"직접 해보기",h:"책상에서 잘 안 구르고 잡기 편해요",legend:EX,
       b:`<p>연필은 왜 둥글지 않고 <b>육각형</b>이 많을까요? 살짝 기운 책상 위에서 모양마다 어떻게 구르는지 견줘 봐요.</p>`,
       c:S=>ctl(picks("단면 모양","shape",["둥근 원형","육각형","삼각형"],S.shape)+GAP+playBtn("rollPen","기운 책상에 놓기",16))+`<p>${S.shape===0?"둥근 연필은 걸리는 모서리가 없어 <b>끝까지 굴러떨어져요.</b>":S.shape===1?"평평한 면이 버텨 <b>바로 멈춰요.</b> 세 손가락으로 쥐기도 편하고 나무판도 알뜰히 써요.":"가장 잘 안 구르지만, 나무판을 깎을 때 버리는 나무가 육각형보다 많아요."}</p>`,
       r:`육각형은 원에 가까워 잡기 편하면서도 평평한 면이 있어 안 구르고, 나무판에 빈틈없이 배열하기 좋아요.`,
       scene:S=>{
         const poly=S.shape===0?RND:S.shape===1?HEX:TRI;
         const px=-140+S.penP*270, pz=48-S.penP*32;
         const B=[
           prism("desk",[[-180,0],[180,0],[180,14],[-180,50]],{axis:"y",y:-58,t:116,tone:"thin"}),
           {id:"rpen",x:px,y:-44,z:pz,w:28,d:88,h:28,axis:"y",p:poly,rot:S.penR,tone:S.shape===0?"bad":"sun"},
           {id:"prev",x:-255,y:-125,z:0,w:56,d:28,h:56,axis:"y",p:poly,tone:"acc"}
         ];
         return {B,V:[[-260,-130,0],[210,70,95]],
           W:[{p:[[-120,0,76],[120,0,46]],tone:"mute",arrow:1,over:1}],
           L:[{id:"lpr",x:-227,y:-111,z:60,dy:-22,text:["원형 단면","육각 단면","삼각 단면"][S.shape],tone:"mute"},
              {id:"lrl",x:px+14,y:0,z:pz+30,dy:-24,text:S.penP===0?"놓아 보세요":S.shape===0?"굴러가요!":"멈췄어요!",tone:S.shape===0?"bad":"ok"}]};
       }},
      {n:"지우개의 원리",k:"직접 해보기",h:"지우개가 흑연 가루를 감싸 떼어 내요",legend:EX,
       b:`<p>종이를 확대해 보면 섬유 사이사이에 <b>흑연 가루</b>가 얹혀 있어요. 고무 지우개로 문지르면 흑연이 종이보다 지우개에 더 잘 달라붙어요.</p>`,
       c:S=>ctl(range("문지른 횟수","rub",S.rub,0,5,1,S.rub+"번","지우기 전","말끔히"))+`<p>${S.rub===0?"종이 섬유 위에 까만 흑연 알갱이가 촘촘히 붙어 있어요.":S.rub<4?"문지를수록 지우개 겉면이 닳으며 흑연을 감싸 <b>지우개 가루</b>로 떨어져요.":"흑연이 거의 다 떨어져 종이가 깨끗해졌어요! 지우개도 조금 닳았어요."}</p>`,
       r:`지우개가 닳지 않으면 묻은 흑연이 다시 종이에 번져요. 가루로 떨어져 나가야 새 면이 계속 깨끗하게 지워요.`,
       scene:S=>{
         const leftN=(5-S.rub)*2, ex=-140+S.rub*52, eh=Math.max(24,46-S.rub*4);
         const pad=part("pad","ep",-15,0,{w:320,d:128,h:10});
         const B=[pad];
         for(let i=0;i<leftN;i++){
           B.push({id:"gr"+i,x:-140+(i%5)*44,y:-24+Math.floor(i/5)*34,z:10,w:22,d:16,h:7,tone:"dark thin"});
         }
         B.push({id:"er",x:ex,y:-22,z:22,w:68,d:44,h:eh,tone:"sun",face:"지우개",fs:15});
         for(let k=0;k<S.rub;k++){
           B.push({id:"cr"+k,x:172+(k%2)*28,y:-44+k*22,z:0,w:18,d:14,h:10,...CYL,tone:"dark thin"});
         }
         return {B,
           L:[under(pad,`남은 흑연 ${leftN*10}%`),{id:"ler",x:ex+34,y:0,z:22+eh,dy:-24,text:S.rub?`${S.rub}번 문지름`:"문질러 보세요",tone:"sun"},
              ...(S.rub?[{id:"lcr",x:195,y:55,z:0,dy:26,text:"지우개 가루",tone:"mute"}]:[])],V:[[-180,-70,0],[230,70,80]]};
       }}
    ]
  };
})();

/* ═════════ 4. 고무장갑과 풍선 (LATEX) ═════════ */
const LATEX=(()=>{
  const balloonCalc=dCm=>{
    const r=dCm/2, k=dCm/6, area=4*Math.PI*r*r, volL=(4/3)*Math.PI*r*r*r/1000, thick=.5/(k*k);
    return {k,area,volL,thick};
  };
  const GMATS=[
    {n:"천연 라텍스",m:"white",el:95,oil:28,punc:56,alg:"있음",desc:"탄력이 뛰어나 손에 착 감기지만, 기름에 약하고 단백질 알레르기가 생길 수 있어요."},
    {n:"니트릴 (합성고무)",m:"acc",el:80,oil:92,punc:88,alg:"거의 없음",desc:"알레르기 걱정이 없고 기름·약품과 찔림에 강해 병원과 공장에서 많이 써요."},
    {n:"비닐 (PVC)",m:"steel",el:34,oil:58,punc:32,alg:"거의 없음",desc:"가격이 싸고 가볍지만 탄력이 적어 헐렁하고 쉽게 찢어져요."}
  ];
  const badSet=b=>{ const r=rng(41+b*17), a=Math.floor(r()*5); let c=Math.floor(r()*5); if(c===a) c=(a+2)%5; return [a,c]; };
  // 손 모양 틀 (cx, cy 중심, zBottom, up=1 위쪽 손가락 / 0 아래쪽 손가락)
  const hand=(pfx,cx,cy,z0,up,tn,th=0)=>{
    const pw=46+th*2, pd=18+th, ph=36, fw=8+th;
    const pz=up?z0:z0+28, fz=up?z0+ph:z0;
    return [
      {id:pfx+"p",x:cx-pw/2,y:cy-pd/2,z:pz,w:pw,d:pd,h:ph,tone:tn},
      ...[0,1,2,3].map(i=>({id:pfx+"f"+i,x:cx-pw/2+2+i*(pw-fw-4)/3,y:cy-fw/2,z:fz,w:fw,d:fw,h:i===1||i===2?28:22,tone:tn})),
      {id:pfx+"th",x:cx+pw/2,y:cy-fw/2,z:pz+(up?12:10),w:14,d:fw,h:10,tone:tn}
    ];
  };
  return {
    id:"latex",title:"고무장갑과 풍선",
    sub:"고무나무 하얀 수액에 틀을 담그고 구워, 탄력 있는 장갑과 풍선을 만들어요.",
    legend:EX,key:"라텍스 천연고무 수액 침지 응고제 가황 황 풍선 두께 부피 핀홀 검사 니트릴 알레르기",
    init:()=>({step:0,dipS:15,coag:1,vulc:1,pull:0,bDiam:18,filled:0,batch:0,removed:[],gMat:1}),
    enter:S=>{ if(S.step===3) S.pull=0; },
    changed:(S,k)=>{ if(k==="vulc") S.pull=0; },
    acts:{
      stretch:S=>{ S.pull=S.pull===1?2:1; },
      fillW:S=>{ S.filled=1; S.removed=[]; },
      newBatch:S=>{ S.batch++; S.filled=0; S.removed=[]; },
      dropBad:S=>{ if(!S.filled) S.filled=1; S.removed=[...badSet(S.batch)]; },
      pickG:(S,idx)=>{ const k=+idx; if(!S.removed.includes(k)) S.removed=[...S.removed,k]; }
    },
    goals:[["고무나무 수액과 틀 담그기",0],["응고제로 고른 두께 만들기",2],["황으로 묶는 가황과 탄력",3],["풍선 부피와 막 두께 계산",4],["새는 구멍 검사와 재료 고르기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원료","천연 라텍스",0],["고무 비율","약 30~40%",1],["보관","굳지 않게 유지",0]];
      if(s===1){ const th=.05+S.dipS*.015; return [["담근 시간",S.dipS+"초",0],["장갑 두께 (예시)",th.toFixed(2)+"mm",1],["느낌",S.dipS<=10?"얇고 예민":S.dipS<=25?"보통":"두껍고 질김",0]]; }
      if(s===2) return [["응고제",S.coag?"먼저 바름":"안 바름",0],["막 두께",S.coag?"고름":"울퉁불퉁",1],["구멍 위험",S.coag?"낮음":"높음",1]];
      if(s===3){ const L=S.pull===1?180:S.pull===2?(S.vulc?100:145):100; return [["가황 (황 다리)",S.vulc?"있음":"없음",0],["현재 길이",L+"%",1],["손 놓으면",S.vulc?"원래대로":"늘어짐",1]]; }
      if(s===4){ const b=balloonCalc(S.bDiam); return [["풍선 지름",S.bDiam+"cm",0],["부피",b.volL.toFixed(2)+"L",1],["고무 두께",b.thick.toFixed(3)+"mm",1]]; }
      if(s===5){ const bs=badSet(S.batch), left=bs.filter(i=>!S.removed.includes(i)).length; return [["검사 장갑","5짝",0],["남은 불량",S.filled?left+"짝":"검사 전",1],["판정",!S.filled?"물 채우기 전":left?"골라내기 필요":"모두 통과!",1]]; }
      const g=GMATS[S.gMat]; return [["재료",g.n.split(" ")[0],1],["알레르기",g.alg,1],["기름 견딤",g.oil+"점 (예시)",0]];
    },
    steps:[
      {n:"수액 받기",k:"개념",h:"나무껍질에 낸 홈으로 하얀 수액이 흘러요",legend:EX,
       b:`<p>천연고무는 열대 <b>고무나무</b> 껍질을 얇게 베어 받는 하얀 수액(<b>라텍스</b>)에서 나와요. 물속에 아주 작은 고무 알갱이가 떠 있는 액체예요.</p><p>그대로 두면 금방 엉겨서 약간의 암모니아를 넣어 액체로 보관해요.</p>`,
       r:`나무를 다치지 않게 껍질만 얇게 베어요. 수액의 약 30~40%가 고무이고 나머지는 물이에요.`,
       scene:()=>{
         const tr={id:"tr",x:-225,y:-34,z:0,w:68,d:68,h:132,...CYL,tone:"dark"};
         const cut={id:"ct",x:-170,y:-12,z:58,w:18,d:24,h:10,tone:"sun thin"};
         const cup={id:"cp",x:-150,y:-16,z:0,w:34,d:32,h:34,...CYL,tone:""};
         const vat=part("factory2Vat","lv",15,0,{liq:"white",lv:.76});
         const drum=part("db","dr",215,0,{m:"acc",n:2,text:"저장"});
         return {B:[tr,cut,cup,vat,drum],
           W:[{p:[[-158,0,58],[-133,0,36]],tone:"sun",arrow:1,over:1},{...link(cup,vat),flow:go2(1.5,"sun",2)},{...link(vat,drum),flow:go2(1.6,"acc",2)}],
           L:[above(tr,"고무나무"),under(cup,"수액 받기"),under(vat,"라텍스 모으기"),above(drum,"액체 보관",{tone:"ok"})]};
       }},
      {n:"틀 담그기",k:"직접 해보기",h:"손 모양 틀을 오래 담글수록 두꺼워져요",legend:"담그는 시간에 따른 장갑 두께는 설명을 위한 예시 값이에요.",
       b:`<p>장갑은 바느질하지 않고 <b>도자기 손 모양 틀</b>을 라텍스 통에 통째로 담가 만들어요. 꺼내어 말리면 틀 모양 그대로 얇은 막이 생겨요.</p>`,
       c:S=>{
         const th=.05+S.dipS*.015;
         return ctl(range("담그는 시간","dipS",S.dipS,5,40,5,S.dipS+"초","5초 (얇게)","40초 (두껍게)"))+`<p>장갑 두께(예시) <b>${th.toFixed(2)}mm</b>. ${S.dipS<=10?"손끝 감각이 예민하지만 날카로운 것에 약해요.":S.dipS<=25?"일상 작업에 알맞은 튼튼함과 감각의 균형이에요.":"두껍고 질겨 설거지나 청소에 잘 버텨요."}</p>`;
       },
       r:`틀에 재료를 입혀 모양을 찍어 내는 방식은 ‘3D 프린터와 공작기계’에서 다루는 틀 만들기와도 이어져요.`,
       scene:S=>{
         const th=.05+S.dipS*.015, lv=Math.round(S.dipS/10);
         const vat=part("factory2Vat","dv",-165,0,{liq:"white",lv:.8});
         const bar=part("bar","tb",215,0,{h:10+th*190,m:"sun",grow:1});
         const B=[vat,...hand("h1",-165,0,58,0,"thin",0),...hand("h2",45,0,0,1,S.dipS<=10?"acc":"sun",lv),bar];
         return {B,
           W:[{p:[[-165,0,136],[-165,0,118]],tone:"acc",arrow:1,over:1},{p:[[-92,0,34],[10,0,34]],tone:"sun",arrow:1}],
           L:[under(vat,"라텍스 침지조"),{id:"lh2",x:45,y:34,z:0,dy:26,text:"입혀진 장갑",tone:"mute"},above(bar,`${th.toFixed(2)}mm`,{tone:"sun"})],V:[[215,0,150]]};
       }},
      {n:"굳히는 약",k:"직접 해보기",h:"응고제를 먼저 발라야 고르게 입혀져요",legend:EX,
       b:`<p>매끈한 틀을 라텍스에 그냥 담그면 수액이 줄줄 흘러내려요. 먼저 <b>응고제(굳히는 약)</b>에 담갔다 넣으면 틀 표면에서 고무가 바로 굳어 붙어요.</p>`,
       c:S=>ctl(picks("틀 준비","coag",["그냥 담그기","응고제 먼저 바르기"],S.coag))+`<p>${S.coag?"틀에 닿는 순간 고무 알갱이가 <b>그 자리에서 바로 엉겨</b> 위아래 두께가 고르게 입혀져요.":"라텍스가 <b>아래로 흘러내려</b> 손끝은 두껍고 손목은 얇아 구멍이 나기 쉬워요."}</p>`,
       r:`응고제로는 칼슘염 용액을 많이 써요. 물속에서 서로 밀어내던 고무 알갱이들이 칼슘 이온을 만나면 한꺼번에 뭉쳐요.`,
       scene:S=>{
         const cv=part("factory2Vat","cv",-215,0,{liq:S.coag?"teal":"off",lv:.72});
         const lv=part("factory2Vat","lv",-10,0,{liq:"white",lv:.8});
         const pd=part("pad","wp",200,0,{w:128,d:108,h:10});
         const B=[cv,lv,pd];
         const hs=S.coag?[28,28,28,28]:[8,14,24,52];
         hs.forEach((h,i)=>B.push({id:"wl"+i,x:148+i*26,y:-18,z:10,w:20,d:36,h,tone:S.coag?"sun thin":i===0?"bad thin":"acc thin"}));
         return {B,
           W:[{...link(cv,lv),flow:S.coag?go2(1.4,"green",2):null},{...link(lv,pd),flow:go2(1.4,S.coag?"sun":"bad",2)}],
           L:[under(cv,S.coag?"1. 응고제 통":"응고제 건너뜀",{tone:S.coag?"ok":"mute"}),above(lv,"2. 라텍스 통"),under(pd,S.coag?"고른 두께":"흘러내려 불균일",{tone:S.coag?"ok":"bad"})]};
       }},
      {n:"황 넣고 굽기",k:"직접 해보기",h:"황으로 사슬을 묶어 탱탱하게",legend:EX,
       b:`<p>말린 천연고무는 사슬이 미끄러져 늘어져요. <b>황</b>을 넣고 구워(<b>가황</b>) 다리를 놓으면 제자리로 돌아와요.</p>`,
       c:S=>ctl(picks("가황 처리","vulc",["황 없이","황 넣고 굽기"],S.vulc)+GAP+act("stretch",S.pull===1?"손 놓기":"잡아당겨 보기"))+`<p>${S.pull===0?"고무를 잡아당겼다 놓아 보세요.":S.pull===1?"180%까지 늘어났어요! 이제 손을 놓아 보세요.":S.vulc?"황 다리가 붙잡아 <b>제자리로</b> 돌아왔어요!":"사슬이 미끄러져 <b>늘어진 채로</b> 남았어요."}</p>`,
       r:`긴 사슬 분자가 이어지는 원리는 ‘생활 속 화학’에서 더 자세히 봐요.`,
       scene:S=>{
         const k=S.pull===1?1.8:S.pull===2?(S.vulc?1:1.45):1;
         const len=Math.round(130*k), xL=-len/2;
         const B=[
           {id:"clL",x:xL-24,y:-24,z:0,w:24,d:48,h:46,tone:"dark"},
           {id:"clR",x:len/2,y:-24,z:0,w:24,d:48,h:46,tone:"dark"},
           {id:"rb",x:xL,y:-16,z:12,w:len,d:32,h:Math.max(10,Math.round(24/k)),tone:S.pull===2&&!S.vulc?"bad":"sun"},
           // 뒤쪽 분자 사슬 확대판
           part("pad","mp",0,-125,{w:280,d:86,h:8})
         ];
         const shift=S.pull===1?32:S.pull===2&&!S.vulc?24:0;
         for(let i=0;i<3;i++){
           B.push({id:"ch"+i,x:-100+(i===1?shift:i===2?-shift/2:0),y:-152+i*24,z:8,w:170,d:10,h:8,tone:"acc thin"});
         }
         if(S.vulc){
           for(let j=0;j<3;j++){
             B.push({id:"sf"+j,x:-66+j*60,y:-142,z:12,w:10,d:38,h:8,tone:"sun thin"});
           }
         }
         return {B,V:[[-160,-175,0],[160,65,70]],
           L:[{id:"lmp",x:0,y:-125,z:22,dy:-30,text:S.vulc?"황 다리로 묶인 사슬":"따로 미끄러지는 사슬",tone:S.vulc?"ok":"bad"},
              {id:"lrb",x:0,y:40,z:0,dy:26,text:`길이 ${Math.round(k*100)}%`,tone:S.pull===2&&!S.vulc?"bad":"sun"}]};
       }},
      {n:"늘어나는 풍선",k:"직접 해보기",h:"부피는 세제곱으로 늘고 두께는 제곱으로 줄어요",legend:"고무 양이 일정한 둥근 풍선 가정의 실제 기하 계산이에요.",
       b:`<p>풍선 지름이 <b>2배</b>가 되면 겉넓이는 <b>4배</b>, 부피는 <b>8배</b>가 돼요. 고무 양은 그대로니 막 두께는 <b>4분의 1</b>로 얇아져요.</p>`,
       c:S=>{
         const b=balloonCalc(S.bDiam);
         return ctl(range("풍선 지름","bDiam",S.bDiam,6,30,3,S.bDiam+"cm","6cm (불기 전)","30cm (빵빵)"))+`<p>겉넓이 <b>${num(b.area)}cm²</b>(${(b.k*b.k).toFixed(0)}배) · 부피 <b>${b.volL.toFixed(2)}L</b> · 막 두께 <b>${b.thick.toFixed(3)}mm</b>.${S.bDiam>=27?" 종이보다 얇아 작은 바늘에도 바로 터져요.":""}</p>`;
       },
       r:`풍선을 불수록 색이 옅어지고 빛이 비쳐요. 같은 양의 고무가 훨씬 넓은 면적으로 얇게 펴지기 때문이에요.`,
       scene:S=>{
         const b=balloonCalc(S.bDiam), r=Math.round(24+(S.bDiam-6)*2.4), tn=S.bDiam>=27?"sun":S.bDiam>=15?"bad":"dark";
         const bx=-95, zc=16+r;
         const B=[
           {id:"knot",x:bx-10,y:-10,z:0,w:20,d:20,h:14,...CYL,tone:tn},
           {id:"bl0",x:bx-r*.72,y:-r*.72,z:14,w:r*1.44,d:r*1.44,h:r*.46,...CYL,tone:tn},
           {id:"bl1",x:bx-r,y:-r,z:14+r*.46,w:r*2,d:r*2,h:r*.92,...CYL,tone:tn},
           {id:"bl2",x:bx-r*.72,y:-r*.72,z:14+r*1.38,w:r*1.44,d:r*1.44,h:r*.42,...CYL,tone:tn},
           part("bar","tbar",185,0,{w:68,d:62,h:Math.max(5,Math.round(b.thick*270)),m:b.thick<.05?"bad":"acc",grow:1})
         ];
         return {B,V:[[-200,-90,0],[220,90,175]],
           L:[{id:"lbl",x:bx,y:0,z:14+r*1.8,dy:-24,text:`지름 ${S.bDiam}cm · ${b.volL.toFixed(1)}L`,tone:"sun"},
              above(B[4],`두께 ${b.thick.toFixed(3)}mm`,{tone:b.thick<.05?"bad":"mute"})]};
       }},
      {n:"구멍 검사",k:"직접 해보기",h:"눈에 안 보이는 구멍을 물로 찾아내요",legend:EX,
       b:`<p>의료용이나 화학용 장갑은 바늘구멍(<b>핀홀</b>) 하나도 있으면 안 돼요. 뽑은 장갑에 <b>물 1L</b>를 부어 걸어 두고 새는지 확인해요.</p>`,
       c:S=>{
         const bs=badSet(S.batch), left=bs.filter(i=>!S.removed.includes(i)).length;
         return ctl(
           (!S.filled?act("fillW","물 1L 채워 검사하기"):left?act("dropBad","새는 장갑 골라내기"):act("newBatch","새 묶음 검사하기"))+
           (S.filled?act("newBatch","새 묶음으로",1):"")
         )+`<p>${!S.filled?"장갑 5짝에 물을 채워 새는 구멍이 있는지 찾아보세요.":left?`물방울이 새는 <b>빨간 장갑 ${left}짝</b>을 찾았어요. 그림을 누르거나 단추로 골라내세요.`:"불량 장갑을 모두 걸러냈어요! 남은 장갑은 안전하게 포장해요."}</p>`;
       },
       r:`의료용 장갑은 물 1L를 넣고 2분 동안 걸어 두어 물방울이 맺히지 않는지 확인하는 표본 검사를 해요.`,
       scene:S=>{
         const bs=badSet(S.batch), B=[{id:"rack",x:-230,y:-8,z:96,w:460,d:16,h:12,tone:"dark"}];
         const W=[], L=[{id:"lrk",x:0,y:0,z:110,dy:-22,text:S.filled?"물 1L 채움 검사":"검사대 (5짝)",tone:"mute"}];
         for(let i=0;i<5;i++){
           const cx=-180+i*90, isBad=bs.includes(i), rem=S.removed.includes(i);
           const tn=rem?"ghost":!S.filled?"thin":isBad?"bad":"acc";
           const g={id:"gl"+i,x:cx-22,y:-16,z:32,w:44,d:32,h:64,tone:tn,face:`#${i+1}`,fs:15,...(S.filled&&isBad&&!rem?{hit:["removed",[...S.removed,i]]}:{})};
           B.push(g);
           if(S.filled&&isBad&&!rem){
             W.push({p:[[cx,0,30],[cx,0,4]],tone:"bad",arrow:1,over:1});
             L.push({id:"lb"+i,x:cx,y:26,z:0,dy:24,text:"샘!",tone:"bad"});
           }
         }
         B.push(part("pad","tray",0,0,{w:440,d:86,h:8}));
         return {B,W,L,V:[[-235,-50,0],[235,55,120]]};
       }},
      {n:"다른 장갑 재료",k:"직접 해보기",h:"용도와 알레르기에 따라 재료를 골라요",legend:"탄력·기름 견딤·구멍 저항은 재료 특성을 견준 예시 값이에요.",
       b:`<p>천연 라텍스 속 단백질에 <b>알레르기</b>가 있는 사람도 있어요. 그래서 석유에서 만든 합성 고무(<b>니트릴</b>)나 <b>비닐(PVC)</b> 장갑도 많이 써요.</p>`,
       c:S=>{
         const g=GMATS[S.gMat];
         return ctl(picks("장갑 재료","gMat",GMATS.map(x=>x.n),S.gMat))+`<p>${g.desc}</p>`;
       },
       r:`니트릴 장갑도 손 모양 틀을 응고제와 액체에 담가 굽는 똑같은 방식으로 만들어요. 가루 대신 매끄러운 코팅을 입히는 곳이 많아요.`,
       scene:S=>{
         const g=GMATS[S.gMat];
         const B=[
           ...hand("gh",-165,0,8,1,S.gMat===1?"acc":S.gMat===0?"sun":"thin",1),
           part("bar","be",40,-60,{w:52,d:48,h:10+g.el*1.2,m:"sun",grow:1}),
           part("bar","bo",135,0,{w:52,d:48,h:10+g.oil*1.2,m:"acc",grow:1}),
           part("bar","bp",230,60,{w:52,d:48,h:10+g.punc*1.2,m:"green",grow:1})
         ];
         return {B,
           L:[{id:"lgm",x:-165,y:30,z:0,dy:26,text:g.n.split(" ")[0],tone:"sun"},
              above(B[6],`탄력 ${g.el}`),above(B[7],`기름 ${g.oil}`,{tone:"mute"}),above(B[8],`구멍 ${g.punc}`,{tone:"ok"})],V:[[230,60,145]]};
       }}
    ]
  };
})();

/* ═════════ 5. 페트병 (PETBOT) ═════════ */
const PETBOT=(()=>{
  const T0=3.2; // 프리폼 초기 벽 두께 (mm)
  const stretchCalc=(ax,hp)=>{
    const area=ax*hp, wall=T0/area;
    return {area,wall};
  };
  const DAYS=[["10만",1e5],["50만",5e5],["100만",1e6]];
  const lightCalc=(g,di)=>{
    const cnt=DAYS[di][1], saveG=24-g, pctS=Math.round(saveG/24*100), dayKg=saveG*cnt/1000, yrTon=dayKg*365/1000;
    return {saveG,pctS,dayKg,yrTon,dayUse:g*cnt/1000,baseUse:24*cnt/1000};
  };
  return {
    id:"pet-bottle",title:"페트병",
    sub:"작은 시험관 모양 플라스틱을 데우고 바람을 불어 가볍고 튼튼한 병을 만들어요.",
    legend:SIM,key:"페트병 PET 프리폼 사출 블로우 연신비 꽃모양 바닥 페탈로이드 내열병 경량화 플레이크 재활용",
    init:()=>({step:0,heatT:105,axR:2.5,hpR:3.5,base:1,barP:4,bKind:1,drinkT:85,botG:14,dayN:1,recTo:1}),
    goals:[["시험관 모양 프리폼 만들기",0],["알맞은 온도로 데워 늘리기",1],["세로·가로 늘림 비율과 벽 두께 계산",2],["탄산과 뜨거운 음료를 견디는 구조",3],["가볍게 만들기와 재활용 길",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원료","PET 알갱이",0],["중간 모양","프리폼",1],["병목 나사","이미 완성",0]];
      if(s===1) return [["가열 온도",S.heatT+"°C",1],["상태",S.heatT<90?"딱딱함":S.heatT<=120?"말랑·최적":"너무 뜨거움",1],["투명도",S.heatT>=90&&S.heatT<=120?"투명":"흐림·깨짐",0]];
      if(s===2){ const r=stretchCalc(S.axR,S.hpR); return [["면적 늘림",r.area.toFixed(1)+"배",1],["벽 두께",r.wall.toFixed(2)+"mm",1],["처음 두께","3.20mm",0]]; }
      if(s===3) return [["바닥",S.base?"꽃 모양":"평평함",0],["내부 압력",S.barP+"기압",1],["상태",!S.base&&S.barP>=3?"불룩·쓰러짐":"똑바로 버팀",1]];
      if(s===4) return [["병 종류",S.bKind?"내열 병":"일반 병",0],["음료 온도",S.drinkT+"°C",1],["결과",!S.bKind&&S.drinkT>=70?"찌그러짐":"모양 유지",1]];
      if(s===5){ const r=lightCalc(S.botG,S.dayN); return [["1병 절약",`${r.saveG}g (${r.pctS}%)`,1],["하루 절약",num(r.dayKg)+"kg",1],["1년 절약",num(r.yrTon)+"톤",1]]; }
      return [["분리 원리","물 밀도 차이",0],["중간 재료","PET 조각",0],["재탄생",S.recTo?"새 페트병":"옷감 실",1]];
    },
    steps:[
      {n:"프리폼",k:"개념",h:"페트병은 작은 시험관 모양에서 시작해요",legend:EX,
       b:`<p>페트병을 처음부터 크게 만들면 부피가 커서 나르기 힘들어요. 먼저 플라스틱 알갱이를 녹여 두꺼운 시험관 모양 <b>프리폼</b>을 찍어 내요.</p><p>병목의 나사선은 이때 이미 완성돼 있어요.</p>`,
       r:`녹인 플라스틱을 틀에 쏘아 찍어 내는 사출은 ‘3D 프린터와 공작기계’에서, 플라스틱의 긴 사슬은 ‘생활 속 화학’에서 더 자세히 봐요.`,
       scene:()=>{
         const pel=part("bucket","pel",-215,0,{n:7,max:10});
         const mold=part("safe","mld",-10,0,{w:84,d:74,h:84,icon:"gear",m:"navy"});
         const pre=part("factory2Bottle","pre",205,0,{form:"pre",m:"acc"});
         return {B:[pel,mold,pre],
           W:[{...link(pel,mold),flow:go2(1.5,"sun",2)},{...link(mold,pre),flow:go2(1.5,"acc",2)}],
           L:[under(pel,"PET 알갱이"),above(mold,"사출 금형"),above(pre,"프리폼 (시험관 모양)",{tone:"sun"})]};
       }},
      {n:"데우기",k:"직접 해보기",h:"알맞게 데워야 투명하고 고르게 늘어나요",legend:EX,
       b:`<p>프리폼은 상온에서 딱딱해요. <b>적외선 램프</b> 사이를 돌며 지나가게 해 말랑하게 데워요. 병목은 모양이 안 망가지게 식혀 둬요.</p>`,
       c:S=>ctl(range("가열 온도","heatT",S.heatT,60,150,10,S.heatT+"°C","60°C (차가움)","150°C (너무 뜨거움)"))+`<p>${S.heatT<90?"아직 딱딱해 억지로 늘리면 <b>하얗게 변하며 갈라져요.</b>":S.heatT<=120?"고무처럼 말랑한 최적 온도예요. <b>투명하고 튼튼하게</b> 늘어날 때예요!":"너무 뜨거워 플라스틱 사슬이 엉겨 <b>뿌옇게 흐려지고</b> 축 처져요."}</p>`,
       r:`PET는 약 75~80°C에서 부드러워지고, 약 250°C쯤에서 완전히 녹아요. 녹이지 않고 말랑한 상태에서 늘려야 튼튼해져요.`,
       scene:S=>{
         const ok=S.heatT>=90&&S.heatT<=120, hot=S.heatT>120;
         const ov={id:"ov",x:-235,y:-44,z:0,w:84,d:88,h:106,tone:hot?"bad":ok?"sun":"dark",face:S.heatT+"°C",fs:18};
         const pre=part("factory2Bottle","pre",0,0,{form:"pre",m:hot?"bad":ok?"sun":"acc"});
         const res=part("factory2Bottle","res",205,0,{form:"bot",m:hot?"bad":ok?"acc":"off",petal:1,cap:1,h:hot?104:134});
         return {B:[ov,pre,res],
           W:[{...link(ov,pre),flow:go2(1.4,hot?"bad":"sun",2)},{...link(pre,res),flow:go2(1.4,ok?"green":"bad",2)}],
           L:[under(ov,"적외선 가열"),above(pre,"데운 프리폼",{tone:"mute"}),above(res,ok?"투명한 완성 병":hot?"흐리고 처짐":"갈라짐",{tone:ok?"ok":"bad"})]};
       }},
      {n:"바람으로 늘리기",k:"직접 해보기",h:"세로·가로로 늘려 얇게 펴요",legend:"부피 보존(벽 두께 = 3.2mm ÷ 면적 배율) 실제 계산이에요.",
       b:`<p>막대로 세로로 밀며 고압 공기로 가로를 부풀려요. 양쪽으로 늘면 사슬이 정렬돼 단단해져요.</p>`,
       c:S=>{
         const r=stretchCalc(S.axR,S.hpR);
         return ctl(range("세로 늘림 (막대)","axR",S.axR,1.5,3.5,.5,S.axR.toFixed(1)+"배","1.5배","3.5배")+range("가로 늘림 (고압 공기)","hpR",S.hpR,2,4.5,.5,S.hpR.toFixed(1)+"배","2.0배","4.5배"))+`<p>면적 <b>${r.area.toFixed(1)}배</b> · 벽 두께 <b>${r.wall.toFixed(2)}mm</b>. ${r.area<6?"덜 늘어나 두껍고 무거워요.":r.area<=12?"고르게 늘어 얇고 튼튼해요!":"너무 늘어 벽이 아주 얇아요."}</p>`;
       },
       r:`두 방향으로 늘리는 이축 연신 덕분에 0.3mm쯤의 얇은 벽도 튼튼해요.`,
       scene:S=>{
         const r=stretchCalc(S.axR,S.hpR), bh=Math.round(92+(S.axR-1.5)/2*64), sc=.58+(S.hpR-2)/2.5*.48;
         const pre=part("factory2Bottle","pre",-205,0,{form:"pre",m:"sun"});
         const bot=part("factory2Bottle","bot",5,0,{form:"bot",m:r.area>12?"bad":r.area>=6?"acc":"navy",h:bh,scale:sc,petal:1});
         const bar=part("bar","wb",215,0,{w:58,d:56,h:Math.max(8,Math.round(r.wall*145)),m:r.area>12?"bad":"sun",grow:1});
         return {B:[pre,bot,bar],
           W:[{...link(pre,bot),flow:go2(1.4,"sun",2)},{p:[[5,0,bh+26],[5,0,bh+4]],tone:"acc",arrow:1,over:1},{...link(bot,bar),arrow:1}],
           L:[under(pre,"처음 3.2mm"),under(bot,`면적 ${r.area.toFixed(1)}배`,{tone:"sun"}),above(bar,`벽 ${r.wall.toFixed(2)}mm`,{tone:r.area>12?"bad":"ok"})],V:[[215,0,175]]};
       }},
      {n:"꽃 모양 바닥",k:"직접 해보기",h:"꽃 모양 바닥과 탄산 압력",legend:EX,
       b:`<p>탄산음료 안은 대기압의 <b>3~4배</b> 압력이 밀어요. 평평한 바닥은 불룩 튀어나와 쓰러져요.</p>`,
       c:S=>ctl(picks("바닥 모양","base",["평평한 바닥","꽃 모양 5발"],S.base)+GAP+range("안쪽 탄산 압력","barP",S.barP,1,5,1,S.barP+"기압","1기압 (생수)","5기압 (강한 탄산)"))+`<p>${!S.base&&S.barP>=3?"높은 압력에 바닥이 <b>볼록 튀어나와</b> 쓰러져요!":!S.base?"압력이 낮으면 평평해도 괜찮아 생수병은 얇아요.":`둥근 돔과 다섯 발이 <b>${S.barP}기압도 똑바로</b> 버텨요!`}</p>`,
       r:`꽃 모양 바닥(페탈로이드)은 둥근 곡면으로 압력을 고르게 나눠 버텨요.`,
       scene:S=>{
         const bad=!S.base&&S.barP>=3;
         const bot=part("factory2Bottle","bot",-110,0,{form:"bot",w:88,d:88,h:156,m:bad?"bad":"acc",petal:S.base,bulge:bad?1:0,fill:.72,fmat:"sun",cap:1});
         const pad=part("pad","bp",145,0,{w:152,d:152,h:10});
         const B=[bot,pad];
         if(S.base){
           for(let i=0;i<5;i++){
             const a=i/5*Math.PI*2;
             B.push({id:"pt"+i,x:145+Math.cos(a)*36-16,y:Math.sin(a)*36-16,z:10,w:32,d:32,h:16,...CYL,tone:"acc thin"});
           }
           B.push({id:"dm",x:127,y:-18,z:14,w:36,d:36,h:18,...CYL,tone:"sun thin"});
         } else {
           B.push({id:"fl",x:97,y:-48,z:10,w:96,d:96,h:bad?34:10,...CYL,tone:bad?"bad":"thin"});
         }
         return {B,
           W:[{p:[[-110,0,74],[-154,0,74]],tone:"bad",arrow:1,over:1},{p:[[-110,0,74],[-66,0,74]],tone:"bad",arrow:1,over:1}],
           L:[above(bot,bad?"바닥 불룩!":`${S.barP}기압 버팀`,{tone:bad?"bad":"ok"}),under(pad,S.base?"꽃잎 발 5개 (아래 모습)":"평평한 바닥 (아래 모습)")],V:[[-155,0,175]]};
       }},
      {n:"뜨거운 음료 병",k:"직접 해보기",h:"열을 버티는 내열 페트병",legend:EX,
       b:`<p>일반 병에 뜨거운 차를 부으면 80°C쯤에서 사슬이 오그라들어 <b>찌그러져요</b>. 내열 병은 달라요.</p>`,
       c:S=>ctl(picks("병 종류","bKind",["일반 병","내열 병"],S.bKind)+GAP+range("음료 온도","drinkT",S.drinkT,20,90,10,S.drinkT+"°C","20°C","90°C"))+`<p>${!S.bKind&&S.drinkT>=70?"열에 부드러워져 <b>오그라들고 찌그러졌어요!</b>":!S.bKind?"찬 음료나 미지근한 물은 일반 병도 거뜬해요.":S.drinkT>=70?"하얀 결정화 목과 옆 <b>홈</b> 덕분에 모양이 멀쩡해요!":"잘 버티지만 일반 병보다 플라스틱이 더 들어 무거워요."}</p>`,
       r:`식으며 안쪽 공기가 줄어 병을 당길 때, 옆면 사각 홈이 살짝 들어가 버텨 줘요.`,
       scene:S=>{
         const melt=!S.bKind&&S.drinkT>=70;
         const bot=part("factory2Bottle","bot",-110,0,{form:"bot",w:melt?56:82,d:melt?56:82,h:melt?102:148,m:melt?"bad":S.bKind?"sun":"acc",ribs:S.bKind,whiteNeck:S.bKind,fill:.76,fmat:S.drinkT>=70?"bad":"sun",cap:1,capM:S.bKind?"sun":"acc"});
         const tbar=part("bar","tb",95,0,{w:58,d:54,h:12+S.drinkT*1.4,m:S.drinkT>=70?"bad":"acc",grow:1});
         const mon=part("monitor","mn",225,0,{w:110,d:54,h:96,icon:melt?"x":"check",c:melt?"#ff6b57":"#5fe08a",st:melt?"bad":"ok"});
         return {B:[bot,tbar,mon],
           W:[link(bot,tbar),link(tbar,mon,{arrow:1})],
           L:[above(bot,S.bKind?"내열 병 (하얀 목)":"일반 페트병",{tone:melt?"bad":"sun"}),under(tbar,`${S.drinkT}°C`),under(mon,melt?"찌그러짐":"모양 유지",{tone:melt?"bad":"ok"})],V:[[95,0,155]]};
       }},
      {n:"병을 가볍게",k:"직접 해보기",h:"몇 g 줄여 크게 아껴요",legend:"24g 옛날 병과 견준 실제 곱셈 계산이에요.",
       b:`<p>주름 무늬로 힘을 받치면 벽을 얇게 만들 수 있어요. 한 병당 몇 g 줄이면 얼마나 아낄까요?</p>`,
       c:S=>{
         const r=lightCalc(S.botG,S.dayN);
         return ctl(range("병 1개 무게","botG",S.botG,12,24,2,S.botG+"g","12g (가볍게)","24g (옛날 병)")+picks("하루 생산량 (개, 예시)","dayN",DAYS.map(d=>d[0]),S.dayN))+`<p>한 병당 <b>${r.saveG}g(${r.pctS}%)</b> 절약. 하루 <b>${num(r.dayKg)}kg</b>, 1년이면 <b>${num(r.yrTon)}톤</b>을 아껴요.</p>`;
       },
       r:`옛날 500mL 생수병은 20g이 넘었지만 지금은 12~14g도 많아요. 쌓을 때 버티도록 균형을 맞춰요.`,
       scene:S=>{
         const r=lightCalc(S.botG,S.dayN), sc=.75+((S.botG-12)/12)*.25;
         const oldB=part("factory2Bottle","ob",-210,0,{form:"bot",m:"navy",cap:1,petal:1});
         const newB=part("factory2Bottle","nb",-60,0,{form:"bot",m:"green",cap:1,ribs:1,scale:sc});
         const mx=r.baseUse;
         const bOld=part("bar","b0",110,-40,{w:58,d:54,h:136,m:"navy",grow:1});
         const bNew=part("bar","b1",215,40,{w:58,d:54,h:Math.round(136*r.dayUse/mx),m:"green",grow:1});
         return {B:[oldB,newB,bOld,bNew],
           W:[link(oldB,newB,{arrow:1})],
           L:[under(oldB,"옛날 병 24g"),above(newB,`가벼운 병 ${S.botG}g`,{tone:"ok"}),above(bOld,`하루 ${num(r.baseUse)}kg`,{tone:"mute"}),above(bNew,`하루 ${num(r.dayUse)}kg`,{tone:"sun"})],V:[[110,-40,155]]};
       }},
      {n:"다시 실과 병으로",k:"직접 해보기",h:"라벨과 뚜껑을 떼고 부수면 새 재료가 돼요",legend:EX,
       b:`<p>모은 페트병은 라벨과 뚜껑을 떼고 잘게 부숴 <b>플레이크(조각)</b>로 만들어요. 물에 띄우면 가벼운 뚜껑은 뜨고 무거운 PET만 가라앉아요.</p>`,
       c:S=>ctl(picks("다시 만들 물건","recTo",["옷감 실 (폴리에스터)","새 페트병 (보틀 투 보틀)"],S.recTo))+`<p>${S.recTo?"깨끗한 투명 PET만 골라 불순물을 더 씻어 내면 <b>새 식품용 페트병</b>으로 다시 태어나요.":"녹여 아주 가는 구멍으로 뽑으면 옷과 가방을 만드는 <b>폴리에스터 실</b>이 돼요."}</p>`,
       r:`색이 들어 있거나 라벨 접착제가 남으면 투명한 새 병으로 쓰기 어려워요. 그래서 요즘은 무라벨 투명 페트병이 늘고 있어요.`,
       scene:S=>{
         const oldB=part("factory2Bottle","ob",-220,0,{form:"bot",m:"acc",cap:1,petal:1});
         const vat=part("factory2Vat","wt",-15,0,{liq:"teal",lv:.76});
         const out=S.recTo?part("factory2Bottle","out",205,0,{form:"bot",m:"green",cap:1,petal:1}):part("factory2Spool","out",205,0,{m:"green",tw:3});
         return {B:[oldB,vat,out],
           W:[{...link(oldB,vat),flow:go2(1.5,"acc",2)},{...link(vat,out),flow:go2(1.5,"green",2)}],
           L:[under(oldB,"투명 페트병"),above(vat,"분쇄 · 물 밀도 분리"),above(out,S.recTo?"새 페트병":"재활용 옷감 실",{tone:"ok"})]};
       }}
    ]
  };
})();
