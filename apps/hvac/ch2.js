"use strict";
/* ═════════ 2장 차갑게 만드는 기계 ═════════ */

/* ───── 2장 전용 등각 부품 (최대 3개, hvac2로 시작) ───── */
{
  const q=v=>v.toFixed(1);
  // 압축기: kind="piston"|"rotary"|"scroll", bar(압력), oil(0~1), vib(진동)
  ART.hvac2Comp=(w,d,h,o)=>{
    const m=mat(o,"navy"), st=o.st||"ok", r=Math.min(w,d)*.37, cx=w/2, cy=d/2, bodyH=h*.66;
    let s=cube(6,6,0,w-12,d-12,8,MAT.steel);
    for(const [fx,fy] of [[8,8],[w-20,8],[8,d-20],[w-20,d-20]]) s+=cube(fx,fy,0,12,12,6,MAT.navy);
    // 흡입관(왼쪽)과 고온 토출관(오른쪽 위)
    s+=cube(0,cy-9,bodyH*.45,cx-r+4,18,16,MAT.acc);
    s+=cyl(cx,cy,8,r,bodyH,m);
    s+=cyl(cx,cy,8+bodyH,r*.78,h*.14,MAT.steel);
    s+=cyl(cx+r*.42,cy-r*.25,8+bodyH+h*.1,6,h*.16,o.st==="off"?MAT.steel:MAT.sun);
    // 위쪽 구조 표시(피스톤·회전식·스크롤)
    const topZ=8+bodyH+h*.14, [tx,ty]=P(cx,cy,topZ);
    if(o.kind==="piston") s+=onT(cx-10,cy-10,20,20,topZ,"#24304a")+line([[cx,cy,topZ],[cx,cy,topZ+10]],"#fff",2.5);
    else if(o.kind==="rotary") s+=disc(cx+4,cy,topZ,r*.42,"rgba(255,255,255,.35)")+disc(cx-3,cy-2,topZ,r*.18,"#24304a");
    else if(o.kind==="scroll") s+=`<path class="i" d="M${q(tx)} ${q(ty)}a4 3 0 1 1 5-2a8 5 0 1 1-10 3a12 8 0 1 1 15-4" style="fill:none;stroke:#24304a;stroke-width:2.2"/>`;
    // 앞면 압력계와 상태등
    const [gx,gy]=P(cx-r*.28,cy+r*.92,8+bodyH*.56), gr=12;
    const ang=(((o.bar??10)-1)/17-.5)*2.4;
    s+=`<circle cx="${q(gx)}" cy="${q(gy)}" r="${gr}" style="fill:#fff"/><path class="i" d="M${q(gx)} ${q(gy)}L${q(gx+Math.sin(ang)*gr*.72)} ${q(gy-Math.cos(ang)*gr*.72)}" style="stroke:var(--bad);stroke-width:2.2"/><circle cx="${q(gx)}" cy="${q(gy)}" r="2" style="fill:#24304a"/>`;
    const [lx,ly]=P(cx+r*.35,cy+r*.82,8+bodyH*.72);
    s+=`<circle class="n led l0" cx="${q(lx)}" cy="${q(ly)}" r="3.4" style="fill:${LED[st]}"/>`;
    // 윤활유 창
    if(o.oil!==undefined){
      const oh=Math.max(2,16*Math.max(0,Math.min(1,o.oil)));
      const [ox,oy]=P(cx+r*.42,cy+r*.78,8+bodyH*.26);
      s+=`<rect x="${q(ox-4)}" y="${q(oy-16)}" width="8" height="18" rx="3" style="fill:#16203a"/><rect class="n" x="${q(ox-3)}" y="${q(oy+1-oh)}" width="6" height="${q(oh)}" rx="2" style="fill:#eeb04a"/>`;
    }
    // 진동 표시
    if(o.vib){
      const [vlx,vly]=P(cx-r-8,cy,8+bodyH*.5), [vrx,vry]=P(cx+r+8,cy,8+bodyH*.5);
      s+=`<path class="i" d="M${q(vlx-4)} ${q(vly-12)}q-6 12 0 24M${q(vlx-10)} ${q(vly-8)}q-5 8 0 16M${q(vrx+4)} ${q(vry-12)}q6 12 0 24M${q(vrx+10)} ${q(vry-8)}q5 8 0 16" style="fill:none;stroke:var(--bad);stroke-width:2.2"/>`;
    }
    return s;
  };
  SIZE.hvac2Comp=[94,86,108];

  // 열교환기(응축기·증발기): fins(핀 수), dust(0~1), fan(팬 표시), frost(서리)
  ART.hvac2Coil=(w,d,h,o)=>{
    const m=mat(o,"acc"), cnt=Math.max(2,Math.min(10,o.fins||7)), dust=Math.max(0,Math.min(1,o.dust||0));
    const finM=o.frost?MAT.white:dust>.45?MAT.card:MAT.steel;
    let s=cube(0,0,0,w,d,8,MAT.steel)+cube(0,0,8,8,d,h-16,MAT.steel);
    const span=w-20, step=span/cnt, fw=Math.max(3,Math.min(6,step*.42));
    for(let i=0;i<cnt;i++) s+=cube(10+i*step,6,8,fw,d-12,h-16,finM);
    s+=cube(w-8,0,8,8,d,h-16,MAT.steel)+cube(0,0,h-8,w,d,8,MAT.steel);
    // 냉매 관(앞면과 오른쪽 U자 굽힘)
    for(let k=0;k<3;k++){
      const z=20+k*(h-40)/2;
      s+=line([[4,d-2,z],[w-4,d-2,z]],m[1],4.2)+line([[4,d-2,z],[w-4,d-2,z]],m[0],1.6);
      s+=line([[w-2,d*.25,z],[w-2,d*.75,z]],m[2],4.5);
    }
    // 먼지 덮임
    if(dust>0){
      s+=onF(8,10,w-16,h-20,d,`rgba(126,108,86,${(dust*.72).toFixed(2)})`);
      for(let i=0;i<Math.round(dust*8);i++){
        const [dx,dy]=P(16+(i*29)%(w-32),d,16+(i*37)%(h-32));
        s+=`<circle class="n" cx="${q(dx)}" cy="${q(dy)}" r="2.8" style="fill:#75624c;opacity:.85"/>`;
      }
    }
    // 서리
    if(o.frost) s+=onF(8,10,w-16,h-20,d,"rgba(235,248,255,.55)");
    // 앞면 팬
    if(o.fan){
      const [fx,fy]=P(w*.5,d+2,h*.5), fr=Math.min(w,h)*.28, a0=o.ang||0;
      s+=`<circle cx="${q(fx)}" cy="${q(fy)}" r="${q(fr)}" style="fill:rgba(28,41,64,.82)"/>`;
      for(let i=0;i<4;i++){
        const a=a0+i*Math.PI/2;
        s+=`<path class="n" d="M${q(fx)} ${q(fy)}L${q(fx+Math.cos(a)*fr*.85)} ${q(fy+Math.sin(a)*fr*.85)}A${q(fr*.85)} ${q(fr*.85)} 0 0 1 ${q(fx+Math.cos(a+.55)*fr*.85)} ${q(fy+Math.sin(a+.55)*fr*.85)}Z" style="fill:#dbe6f3"/>`;
      }
      s+=`<circle cx="${q(fx)}" cy="${q(fy)}" r="4" style="fill:${m[1]}"/>`;
    }
    return s;
  };
  SIZE.hvac2Coil=[116,74,96];

  // 팽창 밸브/모세관: kind="cap"|"txv"|"eev", open(0~1)
  ART.hvac2Valve=(w,d,h,o)=>{
    const op=Math.max(.1,Math.min(1,o.open??.5));
    if(o.kind==="cap"){
      let s=cube(4,10,0,w-8,d-20,6,MAT.steel)+cube(0,d*.32,18,18,d*.36,18,MAT.sun)+cube(w-18,d*.32,18,18,d*.36,18,MAT.acc);
      const pts3=[];
      for(let i=0;i<=36;i++){
        const t=i/36, a=t*Math.PI*6;
        pts3.push([18+t*(w-36),d/2+Math.cos(a)*10,27+Math.sin(a)*12]);
      }
      return s+line(pts3,"#cf8a24",4.2)+line(pts3,"#f8d493",1.6);
    }
    let s=cube(8,d*.25,0,w-16,d*.5,8,MAT.steel);
    s+=cube(0,d*.3,18,w*.3,d*.4,20,MAT.sun)+cube(w*.7,d*.3,18,w*.3,d*.4,20,MAT.acc);
    s+=cube(w*.28,d*.2,8,w*.44,d*.6,38,MAT.steel);
    // 열림 정도를 보이는 중앙 틈
    const gapH=4+op*18;
    s+=onF(w*.35,14,w*.3,24,d*.8,"#16203a",'class="k"');
    s+=onF(w*.4,14+(24-gapH)/2,w*.2,gapH,d*.8,op>.8?"var(--bad)":op<.25?"var(--sun)":"var(--acc)");
    // 밸브 축과 머리(전자식/온도식/기본)
    const lift=op*8;
    s+=cyl(w/2,d/2,46,7,10+lift,MAT.navy);
    if(o.kind==="eev"){
      s+=cyl(w/2,d/2,54+lift,17,22,MAT.acc);
      const [lx,ly]=P(w/2,d/2+15,65+lift);
      s+=`<circle class="n led l1" cx="${q(lx)}" cy="${q(ly)}" r="3.2" style="fill:${LED[o.st||"ok"]}"/>`;
    }else if(o.kind==="txv"){
      s+=cyl(w/2,d/2,54+lift,19,13,MAT.sun);
      s+=line([[w/2,d/2,67+lift],[w*.78,d*.3,72+lift],[w*.85,d*.45,40]],"#cf8a24",2.4);
    }else{
      s+=cyl(w/2,d/2,56+lift,18,8,MAT.navy)+disc(w/2,d/2,64+lift,11,"rgba(255,255,255,.25)",NOL);
    }
    return s;
  };
  SIZE.hvac2Valve=[92,68,86];
}

/* ───── 기존 레슨 KEEP["fridge"] 6단계 → 8단계로 확장 ───── */
{
  const frTemp=d=>11-.16*d; // 50% -> 3.0℃, 10% -> 9.4℃, 90% -> -3.4℃
  const fzTemp=d=>-18+(d-50)*.05;
  const condTemp=(gap,warm)=>Math.round(34+(15-gap)*1.4+warm*6);
  const backW=(gap,warm)=>Math.round((75+warm*25)*(1+(15-gap)*.024));
  more(KEEP["fridge"],{
    init:{damper:50,gapCm:9,warm:0},
    goals:[["냉장실과 냉동실 나누기",0],["뒤쪽 틈이 필요한 까닭",1]],
    steps:[
      {n:"냉장·냉동",k:"직접 해보기",h:"찬 공기를 두 칸으로 나눠요",legend:EX,
       b:`<p>냉장고는 흔히 <b>냉동실 증발기 하나</b>로 두 칸을 식혀요. 가운데 찬 공기 문(<b>댐퍼</b>)을 조절해 보세요.</p>`,
       c:S=>{ const tf=frTemp(S.damper); return ctl(range("냉장실로 여는 틈","damper",S.damper,10,90,10,S.damper+"%","좁게","넓게"))+`<p>냉장실 <b>${tf.toFixed(1)}℃</b>. ${tf>6?"너무 좁아 우유가 미지근해져요.":tf<0?"너무 열어 채소까지 얼어요.":"2~4℃로 알맞아요."}</p>`; },
       r:`큰 냉장고는 두 칸에 증발기를 따로 두어 냄새가 섞이지 않게 하기도 해요.`,
       hud:S=>[["냉동실",fzTemp(S.damper).toFixed(1)+"℃",0],["냉장실",frTemp(S.damper).toFixed(1)+"℃",1],["댐퍼 열림",S.damper+"%",0]],
       scene:S=>{
         const tf=frTemp(S.damper), cold=tf<0, warm=tf>6;
         const fz=part("pad","fz",0,-125,{w:220,d:110,h:12,m:"acc",text:"냉동실"});
         const ev={...part("hvac2Coil","ev",0,-125,{w:104,d:62,h:76,m:"acc",frost:1,fan:1}),z:12};
         const dm=part("hvac2Valve","dm",0,0,{w:84,d:58,h:70,open:S.damper/100});
         const fr=part("pad","fr",0,130,{w:220,d:120,h:12,m:cold?"acc":warm?"sun":"teal",text:"냉장실"});
         const pk={...part("pack","fd",0,130,{w:54,d:44,h:38,m:cold?"acc":warm?"bad":"green",text:cold?"얼음":warm?"미지근":"신선",fs:14}),z:12};
         return {B:[fz,ev,dm,fr,pk],L:[above(ev,`냉동실 ${fzTemp(S.damper).toFixed(1)}℃`,{tone:"acc"}),under(fr,`냉장실 ${tf.toFixed(1)}℃`,{tone:cold||warm?"bad":"ok"})],
           W:[{...link(ev,dm),flow:go2(2.6-S.damper/50,"acc",2)},{...link(dm,pk),flow:go2(2.6-S.damper/50,"acc",Math.max(1,Math.round(S.damper/25)))}]};
       }},
      {n:"뒤쪽 틈",k:"직접 해보기",h:"벽에 바짝 붙이면 열이 못 나가요",legend:SIM,
       b:`<p>안에서 뺀 열과 압축기 열이 뒤쪽 <b>응축기</b>로 나가요. 벽과 10 cm쯤 띄우고, 뜨거운 음식은 식혀 넣어야 전기를 아껴요.</p>`,
       c:S=>{ const tc=condTemp(S.gapCm,S.warm), w=backW(S.gapCm,S.warm); return ctl(range("벽과의 거리","gapCm",S.gapCm,0,15,3,S.gapCm+" cm","바짝 붙임","넉넉히")+picks("넣은 음식","warm",["식은 음식","따뜻한 국"],S.warm))+`<p>응축기 <b>${tc}℃</b>, 전력 <b>${w} W</b>. ${S.gapCm<6?"틈이 좁아 열이 고여요.":"공기가 잘 통해 덜 일해요."}</p>`; },
       hud:S=>[["응축기 온도",condTemp(S.gapCm,S.warm)+"℃",1],["소비 전력",backW(S.gapCm,S.warm)+" W",1]],
       scene:S=>{
         const tc=condTemp(S.gapCm,S.warm), w=backW(S.gapCm,S.warm), hot=tc>=50;
         const wallX=-250+(15-S.gapCm)*6;
         const wall={id:"wall",x:wallX-14,y:-70,z:0,w:24,d:140,h:150,tone:"dark"};
         const cond=part("hvac2Coil","bk",-80,0,{w:110,d:74,h:96,m:hot?"bad":"sun"});
         const cab=part("tower","cab",55,0,{w:92,d:86,h:126,m:S.warm?"sun":"white"});
         const pwr=part("bar","pw",230,0,{w:64,d:58,h:Math.max(16,w*1.15),m:hot?"bad":"sun",grow:1});
         return {B:[wall,cond,cab,pwr],L:[{id:"wl",x:wallX,y:0,z:150,dy:-30,text:`틈 ${S.gapCm} cm`,tone:S.gapCm<6?"bad":"mute"},above(cond,`응축기 ${tc}℃`,{tone:hot?"bad":"sun"}),under(cab,S.warm?"따뜻한 음식 넣음":"식은 음식"),above(pwr,`${w} W`,{tone:hot?"bad":""})],
           W:[{...link(cab,cond),flow:go2(S.warm?1.1:1.9,"sun",2)},{p:[[-80,0,104],[-80,0,175]],tone:hot?"bad thick":"sun thick",arrow:1,over:1}],V:[[-260,0,180],[250,0,170]]};
       }}
    ]
  });
}

/* ───── 2장 새 레슨 1: REFRIG (냉매가 하는 일) ───── */
const REFRIG=(()=>{
  // 1기압 끓는점 대략값(℃)
  const SUBS=[
    ["물",100,"4℃ 냉장고에서는 전혀 끓지 않아요. 100℃가 넘어야 끓어요."],
    ["에탄올",78,"손등에서는 증발하지만, 4℃ 냉장고 안에서 1기압으로 끓기엔 너무 높아요."],
    ["R-600a",-12,"−12℃에서 끓어요. 4℃ 냉장실 열을 받아 힘차게 끓어요."],
    ["R-134a",-26,"−26℃에서 끓어 냉장실은 물론 −18℃ 냉동실 열도 빼앗아요."],
    ["R-32",-52,"−52℃로 아주 낮아요. 가정용 에어컨에 널리 쓰여요."]
  ];
  // R-134a 압력-끓는점 대략값 표
  const PTBL=[[1,-26],[2,-10],[3,1],[6,22],[10,39],[15,55]];
  // 고압 슬라이더(8~16 bar)에 따른 응축 온도 대략값(℃)
  const hiTemp=b=>Math.round(10+3.0*b);
  // 냉매 세대 비교 (ODP, GWP 대략값)
  const GENS=[
    ["R-12",1.0,10900,"오존층을 크게 해쳐 전 세계에서 금지됐어요."],
    ["R-22",0.05,1810,"오존층 영향이 남아 단계적으로 줄이고 있어요."],
    ["R-410A",0,2090,"오존은 안전하지만 온난화 지수가 높아요."],
    ["R-32",0,675,"R-410A보다 GWP가 약 3분의 1이에요. 약가연성이라 관리해요."],
    ["R-600a",0,3,"자연 냉매로 GWP가 아주 작아 가정용 냉장고에 써요."]
  ];
  // 쓰임새별 냉매 고르기
  const JOBS=[
    {name:"냉장고",ok:0,why:"적은 양만 밀폐해 써서 GWP가 작은 R-600a(−12℃)가 알맞아요."},
    {name:"에어컨",ok:1,why:"열을 잘 옮기고 GWP를 줄인 R-32(−52℃)를 널리 써요."},
    {name:"냉동실",ok:1,why:"−20℃보다 끓는점이 훨씬 낮은 R-32(−52℃)가 필요해요."}
  ];
  const CAND=["R-600a","R-32","물"];
  const checkJob=(j,c)=>j===0?(c===0?1:0):j===1?(c===1?1:0):(c===1?1:0);

  return {id:"refrigerant",title:"냉매가 하는 일",sub:"액체가 끓으며 열을 빼앗고, 압력으로 끓는점을 바꿔요.",legend:EX,
    key:"냉매 증발열 기화열 끓는점 압력 응축 오존층 GWP R-32 R-600a",
    init:()=>({step:0,sub:2,pIdx:1,hiBar:12,gen:3,job:0,cand:0}),
    goals:[["끓으며 열을 빼앗는 원리",0],["압력이 끓는점을 정하는 법",2],["증발과 응축의 순환",3],["환경과 안전을 지키는 선택",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["상태 변화","액체 → 기체",1],["주변 온도","내려가요",1]];
      if(s===1){ const [nm,bp]=SUBS[S.sub]; return [["물질",nm,0],["1기압 끓는점",bp+"℃",1],["4℃에서",bp<4?"끓어요":"안 끓어요",1]]; }
      if(s===2){ const [bar,bp]=PTBL[S.pIdx]; return [["관 안 압력",bar+" bar",0],["끓는점",bp+"℃",1]]; }
      if(s===3) return [["저압(증발)","2 bar · −10℃",0],["고압(응축)",`${S.hiBar} bar · ${hiTemp(S.hiBar)}℃`,1]];
      if(s===4){ const [nm,odp,gwp]=GENS[S.gen]; return [["냉매",nm,0],["오존 영향",odp?"있음":"없음",odp?1:0],["GWP(약)",num(gwp),1]]; }
      if(s===5) return [["배관 상태","완전 밀폐",1],["정비","전문가 회수",0]];
      return [["쓰임새",JOBS[S.job].name,0],["판정",checkJob(S.job,S.cand)?"잘 맞아요":"맞지 않아요",1]];
    },
    steps:[
      {n:"끓으며 식힘",k:"개념",h:"액체가 끓을 때 주변 열을 빼앗아요",
       b:`<p>팔에 소독용 알코올을 바르면 시원하죠. 액체가 기체로 변할 때 주변에서 <b>증발열</b>을 빼앗기 때문이에요.</p><p>냉장고와 에어컨 관 속을 돌며 열을 실어 나르는 이 액체가 바로 <b>냉매</b>예요.</p>`,
       r:`물도 끓을 때 많은 열을 빼앗지만 100℃에서 끓어 냉장고엔 못 써요. 그래서 훨씬 차가워도 끓는 물질을 골라요.`,
       scene:()=>{
         const bk=part("bucket","liq",-190,0,{n:6,max:10}), ev=part("hvac2Coil","ev",20,0,{m:"acc",fins:7,fan:1});
         const br=part("bar","tmp",230,0,{h:44,m:"acc",grow:1});
         return {B:[bk,ev,br],L:[under(bk,"차가운 액체 냉매"),above(ev,"끓으며 열 흡수",{tone:"acc"}),above(br,"실내 온도 ↓",{tone:"ok"})],
           W:[{...link(bk,ev),flow:go2(1.4,"acc",3)},{...link(ev,br),flow:go2(1.8,"acc",2)}]};
       }},
      {n:"낮은 끓는점",k:"직접 해보기",h:"영하에서도 끓는 물질을 써요",legend:"1기압(약 1 bar) 기준의 대략적인 끓는점이에요.",
       b:`<p>4℃ 냉장실의 열을 빼앗으려면 4℃보다 낮은 온도에서 끓어야 해요. 물질마다 1기압 끓는점을 견줘 보세요.</p>`,
       c:S=>{ const [nm,bp,desc]=SUBS[S.sub]; return ctl(picks("물질 고르기","sub",SUBS.map(x=>x[0]),S.sub))+`<p><b>${nm}</b>의 끓는점은 <b>${bp}℃</b>예요. ${desc}</p>`; },
       scene:S=>{
         const [nm,bp]=SUBS[S.sub], boils=bp<4;
         const B=SUBS.map(([t,v],i)=>part("bar","sb"+i,-200+i*100,0,{w:58,d:54,h:Math.max(12,(v+65)*1.15),m:i===S.sub?(boils?"acc":"sun"):"steel",grow:1,delay:i*35}));
         const ref={id:"ref4",x:-240,y:-50,z:75,w:480,d:4,h:3,tone:"sun"};
         return {B:[...B,ref],L:[above(B[S.sub],`${nm} ${bp}℃`,{tone:boils?"acc":"sun"}),{id:"r4",x:235,y:-50,z:82,dy:-18,text:"냉장실 4℃",tone:"mute"}],V:[[0,0,205]]};
       }},
      {n:"압력과 끓는점",k:"직접 해보기",h:"압력을 높이면 더 뜨거워야 끓어요",legend:"R-134a 냉매의 압력별 끓는점 대략값이에요.",
       b:`<p>압력밥솥처럼 냉매도 <b>압력</b>에 따라 끓는점이 달라져요.</p>`,
       c:S=>{ const [bar,bp]=PTBL[S.pIdx]; return ctl(range("관 안의 압력","pIdx",S.pIdx,0,5,1,bar+" bar","1 bar","15 bar"))+`<p>끓는점은 <b>${bp}℃</b>예요. ${bp<4?"4℃ 냉장실보다 차가워 열을 빨아들여요.":bp<25?"냉장실과 25℃ 방 사이의 온도예요.":"25℃ 방보다 뜨거워 열을 내놓고 액체가 돼요."}</p>`; },
       r:`한 냉매로 찬 쪽에선 끓이고(증발), 뜨거운 쪽에선 식혀 액체로 되돌려요(응축).`,
       scene:S=>{
         const [bar,bp]=PTBL[S.pIdx], hot=bp>=25, cold=bp<4;
         const tn=part("db","tn",-170,0,{m:hot?"sun":cold?"acc":"teal",text:bar+" bar",fs:18});
         const br=part("bar","bp",40,0,{w:76,d:64,h:Math.max(16,(bp+35)*2.1),m:hot?"sun":cold?"acc":"teal",grow:1});
         const rm=part("pad","rm",230,0,{w:110,d:90,h:12,m:hot?"sun":"pad",text:"방 25℃"});
         return {B:[tn,br,rm],L:[under(tn,"냉매 통"),above(br,`끓는점 ${bp}℃`,{tone:hot?"sun":cold?"acc":"mute"}),above(rm,hot?"열 내보냄 (응축)":cold?"열 흡수 (증발)":"중간 압력",{tone:hot?"sun":cold?"ok":"mute"})],
           W:[{...link(tn,br),flow:go2(1.6,hot?"sun":"acc",2)},{...link(br,rm),flow:hot?go2(1.4,"sun",2):null}],V:[[40,0,200]]};
       }},
      {n:"증발과 응축",k:"직접 해보기",h:"같은 냉매가 양쪽에서 상태를 바꿔요",legend:"바깥 공기 25℃, 안쪽 4℃ 기준의 순환 예시예요.",
       b:`<p>낮은 압력에선 끓어 <b>증발</b>하고, 높은 압력에선 식어 <b>응축</b>해요. 압축기 출구 압력을 바꿔 보세요.</p>`,
       c:S=>{ const ht=hiTemp(S.hiBar); return ctl(range("고압 쪽 압력","hiBar",S.hiBar,8,16,2,S.hiBar+" bar","8 bar","16 bar"))+`<p>응축 온도는 <b>${ht}℃</b>예요. ${ht<36?"25℃ 방과 온도 차가 작아 열이 천천히 빠져나가요.":ht<=48?"25℃ 방으로 열을 내보내기 알맞은 온도예요.":"열은 잘 나가지만 압축기가 전기를 더 많이 써요."}</p>`; },
       scene:S=>{
         const ht=hiTemp(S.hiBar), high=S.hiBar>=14;
         const cp=part("hvac2Comp","cp",-170,-135,{bar:S.hiBar,st:high?"busy":"ok",m:high?"sun":"navy"});
         const cd=part("hvac2Coil","cd",170,-135,{m:high?"bad":"sun",fins:7});
         const vl=part("hvac2Valve","vl",170,135,{open:.45});
         const ev=part("hvac2Coil","ev",-170,135,{m:"acc",fins:7});
         return {B:[cp,cd,vl,ev],
           L:[above(cp,`압축기 · ${S.hiBar} bar`,{tone:"sun"}),above(cd,`응축기 ${ht}℃`,{tone:high?"bad":"sun"}),under(vl,"팽창 밸브 → 2 bar"),under(ev,"증발기 −10℃",{tone:"acc"})],
           W:[{...link(cp,cd),flow:go2(1.4,"sun",2)},{...link(cd,vl),flow:go2(1.6,"sun",2)},{...link(vl,ev),flow:go2(1.5,"acc",2)},{...link(ev,cp),flow:go2(1.5,"acc",2)}]};
       }},
      {n:"환경과 세대",k:"직접 해보기",h:"오존층과 온난화를 함께 봐요",legend:"GWP는 이산화탄소를 1로 본 대략값이에요.",
       b:`<p>냉매가 새면 대기에 영향을 줘요. <b>오존층</b>과 <b>온난화 지수(GWP)</b>를 세대별로 보세요.</p>`,
       c:S=>{ const [nm,odp,gwp,desc]=GENS[S.gen]; return ctl(picks("냉매 세대","gen",GENS.map(g=>g[0]),S.gen))+`<p><b>${nm}</b>(GWP 약 ${num(gwp)}): ${desc}</p>`; },
       r:`요즘은 GWP가 낮은 R-32나 자연 냉매(R-600a, CO₂ 등)로 바뀌고 있어요.`,
       scene:S=>{
         const [nm,odp,gwp]=GENS[S.gen];
         const gl=part("globe","gl",-230,0,{w:88,d:88,h:112});
         const tk=part("db","tk",-65,0,{m:odp?"bad":gwp>1000?"sun":"green",text:nm,fs:16});
         const b1=part("bar","odp",105,0,{w:62,d:54,h:odp?Math.max(26,odp*145):8,m:odp?"bad":"green",grow:1});
         const b2=part("bar","gwp",250,0,{w:62,d:54,h:Math.max(10,Math.log10(gwp+1)*42),m:gwp>1000?"bad":gwp>100?"sun":"green",grow:1});
         return {B:[gl,tk,b1,b2],L:[under(gl,"지구 대기"),under(tk,nm),above(b1,odp?"오존층 해침":"오존 안전",{tone:odp?"bad":"ok"}),under(b2,`GWP ${num(gwp)}`,{tone:gwp>1000?"bad":gwp>100?"sun":"ok"})],V:[[250,0,185]]};
       }},
      {n:"밀폐와 안전",k:"개념",h:"새지 않게 닫아 두는 게 기본이에요",
       b:`<p>냉매는 <b>닫힌 관 안에서</b> 계속 돌기 때문에 멀쩡한 기계라면 따로 보충할 일이 거의 없어요.</p><p>관이 새면 냉방이 약해지고 압축기가 과열되며 온실가스도 빠져나가요. 가연성 냉매는 불꽃 위험도 있어 <b>자격 있는 기술자</b>가 회수·점검해요.</p>`,
       r:`에어컨이 덜 시원할 때 무작정 냉매부터 의심하기보다 필터 먼지나 실외기 통풍부터 살피는 게 안전해요.`,
       scene:()=>{
         const cp=part("hvac2Comp","cp",-190,0,{m:"navy",st:"ok"});
         const sf=part("safe","sf",0,0,{w:84,d:72,h:84,icon:"shield",m:"green"});
         const mn=part("monitor","mn",200,0,{icon:"check",st:"ok",text:"누설 없음",fs:15});
         return {B:[cp,sf,mn],L:[under(cp,"닫힌 냉매 관"),above(sf,"단단한 밀폐",{tone:"ok"}),under(mn,"안전 점검")],
           W:[{...link(cp,sf),flow:go2(1.8,"green",2)},{...link(sf,mn),flow:go2(1.8,"green",2)}]};
       }},
      {n:"냉매 고르기",k:"직접 해보기",h:"쓰임새에 맞는 냉매를 골라 봐요",legend:EX,
       b:`<p>기계마다 온도 범위와 안전 조건이 달라요. 쓰임새를 고르고 알맞은 냉매를 짝지어 보세요.</p>`,
       c:S=>{ const ok=checkJob(S.job,S.cand); return ctl(picks("쓰임새","job",JOBS.map(j=>j.name),S.job)+GAP+picks("냉매 후보","cand",CAND,S.cand))+`<p>${ok?"<b>잘 골랐어요!</b> ":"다시 살펴봐요. "}${JOBS[S.job].why}</p>`; },
       scene:S=>{
         const ok=checkJob(S.job,S.cand);
         const tk=part("db","tk",-190,0,{m:ok?"green":"bad",text:["R-600a","R-32","물"][S.cand],fs:17});
         const ev=part("hvac2Coil","ev",20,0,{m:ok?"acc":"off",fins:7,frost:S.job===2&&ok});
         const st=part("monitor","st",225,0,{st:ok?"ok":"bad",icon:ok?"check":"x",c:ok?"#5fe08a":"#ff6b57"});
         return {B:[tk,ev,st],L:[under(tk,["R-600a","R-32","물"][S.cand]),above(ev,JOBS[S.job].name,{tone:ok?"acc":"mute"}),above(st,ok?"알맞아요":"맞지 않아요",{tone:ok?"ok":"bad"})],
           W:[{...link(tk,ev),flow:ok?go2(1.3,"green",2):null},{...link(ev,st),tone:ok?"road":"cut"}]};
       }}
    ]};
})();

/* ───── 2장 새 레슨 2: COMPRESS (압축기) ───── */
const COMPRESS=(()=>{
  // 흡입 2.5 bar, 5℃(278.15K)에서 폴리트로픽 지수 근사(0.15)로 토출 온도 계산
  const tOut=pOut=>Math.round(278.15*Math.pow(pOut/2.5,.15)-273.15);
  // 압축비 cr과 유량 mf(g/s)로 소비 전력(W) 계산 (효율 0.72 가정)
  const specW=cr=>22*(Math.pow(cr,.22)-1)/.22;
  const elecW=(cr,mf)=>Math.round(mf*specW(cr)/.72);
  const TYPES=[
    {k:"piston",n:"피스톤",v:[45,70,40],desc:"주사기처럼 왕복하며 눌러요. 단순해 소형 냉장고에 많이 써요."},
    {k:"rotary",n:"회전식",v:[72,82,65],desc:"둥근 통 안에서 롤러가 돌며 눌러요. 작아 가정용 에어컨에 흔해요."},
    {k:"scroll",n:"스크롤",v:[92,90,95],desc:"달팽이 판 둘이 맞물려 눌러요. 조용해 중대형 에어컨·히트펌프에 써요."}
  ];
  // 시간당 켜짐 횟수에 따른 시동 손실(%)
  const startLoss=cy=>Math.round(cy*1.4);
  const ISOS=[
    {n:"그대로",db:62,vib:1,desc:"진동이 바닥으로 바로 전해져 웅웅 소리가 커요."},
    {n:"고무 발",db:48,vib:0,desc:"고무 받침이 바닥으로 가는 떨림을 크게 줄여요."},
    {n:"고무 발+휜 관",db:41,vib:0,desc:"배관을 둥글게 휘어 관을 타고 퍼지는 진동까지 잡아요."}
  ];

  return {id:"compress",title:"압축기",sub:"냉매 기체를 눌러 압력과 온도를 올리는 심장 같은 장치예요.",legend:SIM,
    key:"압축기 압축비 피스톤 로터리 스크롤 윤활유 액압축 방진",
    init:()=>({step:0,pOut:10,cr:3.5,mf:20,ctype:1,cy:4,iso:1}),
    goals:[["기체를 누르면 뜨거워지는 이유",0],["압축비와 전기 계산",2],["압축기 종류와 윤활유",3],["켜짐 횟수와 진동 줄이기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["흡입","2.5 bar · 5℃",0],["토출","10 bar · 69℃",1]];
      if(s===1) return [["출구 압력",S.pOut+" bar",0],["출구 온도",tOut(S.pOut)+"℃",1]];
      if(s===2){ const w=elecW(S.cr,S.mf); return [["소비 전력",num(w)+" W",1],["1시간 전기",(w/1000).toFixed(2)+" kWh",0]]; }
      if(s===3) return [["종류",TYPES[S.ctype].n,1],["진동 적음",TYPES[S.ctype].v[0]+"점",0]];
      if(s===4) return [["윤활유","필수",1],["액체 유입","고장 위험",1]];
      if(s===5) return [["켜짐 횟수",`시간당 ${S.cy}회`,0],["추가 손실",`약 +${startLoss(S.cy)}%`,1]];
      return [["방진 상태",ISOS[S.iso].n,0],["전달 소음(예시)",ISOS[S.iso].db+" dB",1]];
    },
    steps:[
      {n:"누르면 뜨거워요",k:"개념",h:"자전거 펌프가 따뜻해지는 까닭이에요",legend:EX,
       b:`<p>자전거 바퀴에 바람을 넣으면 펌프 끝이 따뜻해지죠. 기체를 좁은 공간에 <b>꽉 누르면</b> 일을 받은 만큼 압력과 온도가 함께 올라요.</p><p><b>압축기</b>는 냉매 기체를 눌러 방보다 뜨겁게 만들어 열을 내보낼 수 있게 해요.</p>`,
       r:`기체를 누를 때 온도가 오르는 자세한 분자 이야기는 ‘열과 분자(thermo)’ 앱에서도 다뤄요.`,
       scene:()=>{
         const lo=part("bar","lo",-220,0,{w:64,d:58,h:46,m:"acc",grow:1});
         const cp=part("hvac2Comp","cp",0,0,{bar:10,st:"ok",m:"navy"});
         const hi=part("bar","hi",220,0,{w:64,d:58,h:145,m:"sun",grow:1});
         return {B:[lo,cp,hi],L:[above(lo,"저압 5℃",{tone:"acc"}),under(cp,"압축기"),above(hi,"고압 69℃",{tone:"sun"})],
           W:[{...link(lo,cp),flow:go2(1.7,"acc",2)},{...link(cp,hi),flow:go2(1.2,"sun",3)}],V:[[220,0,175]]};
       }},
      {n:"압력과 온도",k:"직접 해보기",h:"압력을 높일수록 출구가 뜨거워져요",legend:"흡입 2.5 bar·5℃ 기체를 누른 근사 계산이에요.",
       b:`<p>압축기 출구 압력을 높이면 냉매 온도가 함께 올라요. 30℃ 바깥 공기로 열을 보내려면 얼마나 눌러야 할까요?</p>`,
       c:S=>{ const t=tOut(S.pOut); return ctl(range("압축 후 압력","pOut",S.pOut,5,18,1,S.pOut+" bar","5 bar","18 bar"))+`<p>출구 온도는 <b>${t}℃</b>예요. ${t<45?"30℃ 바깥과 차이가 작아 열을 내보내기 빠듯해요.":t<=85?"바깥으로 열을 내보내기 좋은 온도예요.":"온도가 90℃ 가까이 올라 부품과 윤활유에 부담이 커져요."}</p>`; },
       scene:S=>{
         const t=tOut(S.pOut), hot=t>=85;
         const cp=part("hvac2Comp","cp",-180,0,{bar:S.pOut,st:hot?"busy":"ok",m:hot?"bad":"navy"});
         const tb=part("bar","tb",10,0,{w:68,d:58,h:Math.max(20,t*1.6),m:hot?"bad":"sun",grow:1});
         const cd=part("hvac2Coil","cd",210,0,{m:hot?"bad":"sun",fins:7});
         return {B:[cp,tb,cd],L:[under(cp,`출구 ${S.pOut} bar`),above(tb,`${t}℃`,{tone:hot?"bad":"sun"}),under(cd,"응축기 (바깥 30℃)")],
           W:[{...link(cp,tb),flow:go2(1.4,"sun",2)},{...link(tb,cd),flow:go2(1.4,hot?"bad":"sun",2)}],V:[[10,0,185]]};
       }},
      {n:"전기 계산",k:"직접 해보기",h:"압축기가 하는 일이 곧 전기예요",legend:"모터·기계 효율 72%로 어림한 계산이에요.",
       b:`<p>에어컨 전기의 대부분은 압축기가 써요. 압축비와 유량을 바꿔 보세요.</p>`,
       c:S=>{ const w=elecW(S.cr,S.mf); return ctl(range("압축비 (고압÷저압)","cr",S.cr,2,6,.5,S.cr.toFixed(1)+"배","2배","6배")+range("냉매 유량","mf",S.mf,10,40,5,S.mf+" g/s","적게","많이"))+`<p>소비 전력 <b>${num(w)} W</b>(시간당 ${(w/1000).toFixed(2)} kWh). ${w>1800?"압축비와 유량이 커 전기를 많이 써요.":"적은 힘으로 돌고 있어요."}</p>`; },
       scene:S=>{
         const w=elecW(S.cr,S.mf), hi=w>1800;
         const bk=part("breaker","bk",-220,0,{open:0});
         const cp=part("hvac2Comp","cp",-10,0,{bar:Math.min(18,S.cr*2.8),st:hi?"busy":"ok",m:hi?"sun":"navy"});
         const br=part("bar","pw",200,0,{w:74,d:62,h:Math.max(16,w/14),m:hi?"bad":"sun",grow:1});
         return {B:[bk,cp,br],L:[under(bk,"전원"),under(cp,`압축비 ${S.cr.toFixed(1)}배`),above(br,`${num(w)} W`,{tone:hi?"bad":"sun"})],
           W:[{...link(bk,cp),flow:go2(Math.max(.7,2.4-w/1400),"sun",hi?4:2)},{...link(cp,br),flow:go2(1.4,"acc",2)}],V:[[200,0,205]]};
       }},
      {n:"세 가지 모양",k:"직접 해보기",h:"피스톤, 회전식, 스크롤이 달라요",legend:"막대는 종류별 특징을 비교한 예시 점수예요.",
       b:`<p>기체를 누르는 방식에 따라 소음과 쓰임새가 달라요.</p>`,
       c:S=>{ const t=TYPES[S.ctype]; return ctl(picks("압축기 종류","ctype",TYPES.map(x=>x.n),S.ctype))+`<p><b>${t.n}</b>: ${t.desc}</p>`; },
       r:`큰 빌딩 냉동기엔 날개로 압축하는 원심식(터보) 압축기도 써요.`,
       scene:S=>{
         const t=TYPES[S.ctype], lb=["조용함","효율","대용량"];
         const cp=part("hvac2Comp","cp",-195,0,{kind:t.k,bar:10,m:S.ctype===2?"acc":"navy"});
         const B=t.v.map((v,i)=>part("bar","mt"+i,10+i*105,0,{w:60,d:54,h:v*1.75,m:["green","acc","sun"][i],grow:1,delay:i*45}));
         return {B:[cp,...B],L:[under(cp,t.n,{tone:"sun"}),...B.map((b,i)=>above(b,lb[i],{tone:"mute"}))],V:[[115,0,185]]};
       }},
      {n:"윤활유",k:"개념",h:"냉매와 오일이 함께 돌아요",legend:EX,
       b:`<p>압축기 안 부품은 빠르게 문질러져 <b>윤활유</b>가 꼭 필요해요. 일부는 냉매와 함께 돌다 돌아와요.</p><p><b>액체 냉매</b>가 들어가면 눌리지 않아 망가져요(<b>액압축</b>).</p>`,
       r:`그래서 증발기 출구는 기체만 남도록 팽창 밸브가 양을 맞춰요.`,
       scene:()=>{
         const ev=part("hvac2Coil","ev",-210,0,{m:"acc",fins:7});
         const cp=part("hvac2Comp","cp",10,0,{bar:10,oil:.75,st:"ok",m:"navy"});
         const sf=part("safe","sf",220,0,{w:78,d:66,h:78,icon:"check",m:"green"});
         return {B:[ev,cp,sf],L:[under(ev,"기체만 내보냄"),above(cp,"오일 윤활 유지",{tone:"sun"}),under(sf,"부품 보호")],
           W:[{...link(ev,cp),flow:go2(1.5,"acc",2)},{...link(cp,sf),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"켜졌다 꺼졌다",k:"직접 해보기",h:"자주 껐다 켜면 손해가 커요",legend:SIM,
       b:`<p>처음 돌 때 전류가 크게 튀고 압력이 잡히길 기다려요. 켜짐 횟수를 늘려 보세요.</p>`,
       c:S=>ctl(range("시간당 켜짐 횟수","cy",S.cy,2,12,2,S.cy+"회","적게","자주"))+`<p>시동 손실 약 <b>+${startLoss(S.cy)}%</b>. ${S.cy>=10?"마모가 빨라져요.":"여유 있게 돌면 유리해요."}</p>`,
       r:`끄자마자 켜면 압력 차로 모터가 힘들어 3분쯤 쉬었다 켜지게 막아 둬요.`,
       scene:S=>{
         const n=S.cy, hi=n>=10;
         const data=seq(24,i=>(i%Math.max(2,Math.round(24/n))===0)?1:.15);
         const cp=part("hvac2Comp","cp",-200,0,{bar:hi?13:9,st:hi?"busy":"ok",vib:hi?1:0});
         const mn=part("monitor","mn",10,0,{w:140,h:116,data,st:hi?"bad":"ok"});
         const br=part("bar","ls",215,0,{w:68,d:58,h:16+startLoss(n)*7.5,m:hi?"bad":"sun",grow:1});
         return {B:[cp,mn,br],L:[under(cp,`시간당 ${n}회`),above(mn,"전류 튐",{tone:hi?"bad":"mute"}),above(br,`손실 +${startLoss(n)}%`,{tone:hi?"bad":"sun"})],V:[[215,0,170]]};
       }},
      {n:"소리와 진동",k:"직접 해보기",h:"고무 발과 휜 관으로 떨림을 잡아요",legend:EX,
       b:`<p>냉장고나 실외기의 낮은 ‘웅’ 소리는 압축기 떨림이에요. 방진 장치를 더해 보세요.</p>`,
       c:S=>{ const o=ISOS[S.iso]; return ctl(picks("방진 장치","iso",ISOS.map(x=>x.n),S.iso))+`<p>약 <b>${o.db} dB</b>. ${o.desc}</p>`; },
       r:`바닥이 기울어지면 고무 발이 제 힘을 못 써 소음이 커져요.`,
       scene:S=>{
         const o=ISOS[S.iso];
         const pd=part("pad","fl",-130,0,{w:160,d:130,h:S.iso?16:8,m:S.iso?"green":"pad",text:S.iso?"고무 받침":"딱딱한 바닥"});
         const cp={...part("hvac2Comp","cp",-130,0,{bar:10,vib:o.vib,st:o.vib?"busy":"ok"}),z:S.iso?16:8};
         const pp=part("hvac2Valve","pp",60,0,{kind:S.iso===2?"cap":"eev",open:.5});
         const br=part("bar","db",225,0,{w:66,d:56,h:(o.db-25)*4.2,m:o.vib?"bad":S.iso===2?"green":"sun",grow:1});
         return {B:[pd,cp,pp,br],L:[under(pd,o.n),above(pp,S.iso===2?"휜 배관 흡수":"곧은 관",{tone:S.iso===2?"ok":"mute"}),above(br,`${o.db} dB`,{tone:o.vib?"bad":"ok"})],
           W:[{...link(cp,pp),flow:go2(1.5,"sun",2)}],V:[[225,0,175]]};
       }}
    ]};
})();

/* ───── 2장 새 레슨 3: EXCHANGER (열을 주고받는 판) ───── */
const EXCHANGER=(()=>{
  // 민관 1m(지름 1cm) 표면적 314 cm², 핀 1장 양면 38 cm²
  const areaCm2=f=>314+f*38;
  // 팬 단계별 대류 열전달 계수 h (W/m²K), A=0.6 m², ΔT=15℃
  const HVAL=[10,20,32,44,55], FNAME=["끄기(자연)","약풍","중풍","강풍","최대"];
  const fanQ=lv=>Math.round(HVAL[lv]*.6*15);
  // 온도 차 열량: UA = 30 W/℃
  const dtQ=(tc,ta)=>Math.max(0,(tc-ta)*30);
  // 먼지(%)에 따른 열교환 효율(%)과 전력 증가(%)
  const dustEff=d=>Math.round(100-d*.62);
  const dustExtra=d=>Math.round(d*.34);

  return {id:"exchanger",title:"열을 주고받는 판",sub:"얇은 핀과 바람으로 냉매와 공기가 열을 빠르게 주고받아요.",legend:SIM,
    key:"열교환기 핀 응축기 증발기 면적 바람 먼지 병류 향류 청소",
    init:()=>({step:0,fins:100,fanLv:2,tCoil:45,tAir:30,dust:40,dir:1}),
    goals:[["핀으로 면적을 넓히는 이유",1],["바람과 온도 차가 열량에 주는 힘",3],["먼지가 성능을 깎는 까닭",4],["흐름 방향과 청소 관리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["구조","관 + 얇은 핀",1],["목적","공기와 닿는 면 넓히기",0]];
      if(s===1){ const a=areaCm2(S.fins); return [["총 면적",(a/10000).toFixed(2)+" m²",1],["민관 대비",(a/314).toFixed(1)+"배",1]]; }
      if(s===2) return [["바람",FNAME[S.fanLv],0],["전해지는 열",fanQ(S.fanLv)+" W",1]];
      if(s===3){ const dt=S.tCoil-S.tAir; return [["온도 차",dt+"℃",0],["내보내는 열",dtQ(S.tCoil,S.tAir)+" W",1]]; }
      if(s===4) return [["열전달 능력",dustEff(S.dust)+"%",1],["추가 전기",`약 +${dustExtra(S.dust)}%`,1]];
      if(s===5) return [["방식",S.dir?"마주 보고 흐르기":"나란히 흐르기",0],["찬 쪽 출구",S.dir?"48℃":"37℃",1]];
      return [["실내 필터","2~4주마다",1],["실외기 앞","30 cm 이상 비움",0]];
    },
    steps:[
      {n:"관과 핀",k:"개념",h:"얇은 금속판이 닿는 면을 늘려요",legend:EX,
       b:`<p>공기는 열을 잘 못 날라 관 하나만 두면 식히는 힘이 약해요.</p><p>관에 얇은 알루미늄 <b>핀</b>을 촘촘히 꽂아 <b>열교환기</b>를 만들어요.</p>`,
       r:`실내기·실외기 안의 은색 얇은 판이 핀이에요. 날카로워 손으로 만지지 않아요.`,
       scene:()=>{
         const bare=part("hvac2Coil","br",-185,0,{m:"sun",fins:2,w:96});
         const fin=part("hvac2Coil","fn",165,0,{m:"sun",fins:9,w:122});
         return {B:[bare,fin],L:[above(bare,"민관 (좁은 면적)",{tone:"mute"}),above(fin,"핀을 꽂은 열교환기",{tone:"sun"})],
           W:[{p:[[-185,0,104],[-185,0,145]],tone:"sun",arrow:1,over:1},{p:[[135,0,104],[135,0,175]],tone:"sun thick",arrow:1,over:1},{p:[[195,0,104],[195,0,175]],tone:"sun thick",arrow:1,over:1}],V:[[165,0,190]]};
       }},
      {n:"면적 계산",k:"직접 해보기",h:"핀을 꽂으면 닿는 면적이 몇 배로 커져요",legend:"지름 1 cm·길이 1 m 관에 5×4 cm 핀 양면을 더한 계산이에요.",
       b:`<p>길이 1 m 민관의 겉넓이는 0.03 m²뿐이에요. 핀 수를 늘려 닿는 면적이 몇 배나 커지는지 계산해 봐요.</p>`,
       c:S=>{ const a=areaCm2(S.fins), mul=(a/314).toFixed(1); return ctl(range("1m 관에 꽂은 핀 수","fins",S.fins,0,200,20,S.fins+"장","0장(민관)","200장"))+`<p>겉넓이가 <b>${(a/10000).toFixed(2)} m²</b>로 민관의 <b>${mul}배</b>예요. ${S.fins>=160?"면적이 아주 넓어졌지만, 너무 촘촘하면 먼지가 끼기 쉬워요.":"핀을 더 꽂을수록 공기와 닿는 면이 쑥쑥 늘어요."}</p>`; },
       scene:S=>{
         const a=areaCm2(S.fins), vf=2+Math.round(S.fins/25);
         const cl=part("hvac2Coil","cl",-130,0,{m:"acc",fins:vf,w:124});
         const br=part("bar","ar",165,0,{w:78,d:66,h:Math.max(10,a/44),m:"acc",grow:1});
         return {B:[cl,br],L:[under(cl,`핀 ${S.fins}장`),above(br,`${(a/314).toFixed(1)}배 (${(a/10000).toFixed(2)} m²)`,{tone:"acc"})],
           W:[{...link(cl,br),flow:go2(1.6,"acc",2)}],V:[[165,0,195]]};
       }},
      {n:"바람 불어 주기",k:"직접 해보기",h:"팬이 데워진 공기를 바로 밀어내요",legend:"면적 0.6 m², 온도 차 15℃ 조건의 근사 계산이에요.",
       b:`<p>공기가 판 옆에 머물면 열이 덜 옮겨져요. <b>팬</b>으로 새 공기를 계속 불어 보세요.</p>`,
       c:S=>{ const q=fanQ(S.fanLv); return ctl(range("팬 바람 세기","fanLv",S.fanLv,0,4,1,FNAME[S.fanLv],"끄기","최대"))+`<p>전해지는 열 <b>${q} W</b>. ${S.fanLv===0?"자연 대류만으론 아주 약해요.":`자연 대류보다 <b>${(q/90).toFixed(1)}배</b> 빨라요.`}</p>`; },
       r:`바람을 높이면 열교환은 좋지만 소음과 팬 전기도 늘어 알맞게 조절해요.`,
       scene:S=>{
         const q=fanQ(S.fanLv);
         const cl=part("hvac2Coil","cl",-130,0,{m:"acc",fins:8,fan:1,ang:S.fanLv*.7});
         const br=part("bar","fq",165,0,{w:74,d:62,h:Math.max(16,q*.36),m:S.fanLv?"acc":"steel",grow:1});
         return {B:[cl,br],L:[under(cl,`팬: ${FNAME[S.fanLv]}`),above(br,`${q} W`,{tone:S.fanLv?"acc":"mute"})],
           W:[{...link(cl,br),flow:S.fanLv?go2(2.2-S.fanLv*.38,"acc",S.fanLv):null}],V:[[165,0,195]]};
       }},
      {n:"온도 차와 열량",k:"직접 해보기",h:"냉매와 공기의 온도 차가 열량을 정해요",legend:"열전달 능력 30 W/℃인 응축기 예시예요.",
       b:`<p>열은 온도 차가 클수록 빠르게 흘러요. 응축기 온도와 바깥 공기 온도를 바꾸며 빠져나가는 열을 보세요.</p>`,
       c:S=>{ const dt=S.tCoil-S.tAir, q=dtQ(S.tCoil,S.tAir); return ctl(range("응축기 온도","tCoil",S.tCoil,35,55,5,S.tCoil+"℃","35℃","55℃")+range("바깥 공기 온도","tAir",S.tAir,20,40,5,S.tAir+"℃","20℃","40℃"))+`<p>${dt<=0?"바깥이 같거나 더 뜨거워서 <b>열을 내보낼 수 없어요!</b>":`온도 차 ${dt}℃ × 30 = <b>${q} W</b>를 바깥으로 내보내요.`}</p>`; },
       scene:S=>{
         const dt=S.tCoil-S.tAir, q=dtQ(S.tCoil,S.tAir), bad=dt<=0;
         const cl=part("hvac2Coil","cl",-165,0,{m:bad?"bad":"sun",fins:8,fan:1});
         const air=part("pad","ar",30,0,{w:110,d:92,h:12,m:S.tAir>=35?"sun":"pad",text:`바깥 ${S.tAir}℃`});
         const br=part("bar","dq",225,0,{w:68,d:58,h:Math.max(8,q*.18),m:bad?"bad":"sun",grow:1});
         return {B:[cl,air,br],L:[above(cl,`응축기 ${S.tCoil}℃`,{tone:bad?"bad":"sun"}),above(br,bad?"방출 불가":`${q} W`,{tone:bad?"bad":"sun"})],
           W:[{...link(cl,air),tone:bad?"cut":"road",flow:bad?null:go2(Math.max(.7,2.4-dt/20),"sun",Math.min(4,Math.ceil(dt/10)))},{...link(air,br),tone:bad?"cut":"road"}],V:[[225,0,205]]};
       }},
      {n:"먼지의 방해",k:"직접 해보기",h:"먼지가 핀을 막으면 열도 막혀요",legend:EX,
       b:`<p>핀에 먼지가 쌓이면 이불처럼 열을 막고 바람 길도 좁혀요.</p>`,
       c:S=>{ const ef=dustEff(S.dust), ex=dustExtra(S.dust); return ctl(range("핀에 쌓인 먼지","dust",S.dust,0,80,20,S.dust+"%","깨끗함","꽉 막힘"))+`<p>열전달 <b>${ef}%</b>, 추가 전기 약 <b>+${ex}%</b>예요.</p>`; },
       r:`심하게 막히면 실외기 압력이 높아져 기계가 스스로 멈추기도 해요.`,
       scene:S=>{
         const ef=dustEff(S.dust), bad=S.dust>=60;
         const cl=part("hvac2Coil","cl",-180,0,{m:bad?"bad":"acc",fins:8,dust:S.dust/100,fan:1});
         const cp=part("hvac2Comp","cp",30,0,{bar:10+S.dust/12,st:bad?"bad":S.dust>=40?"busy":"ok",m:bad?"bad":"navy"});
         const br=part("bar","ef",225,0,{w:68,d:58,h:ef*1.6,m:bad?"bad":S.dust>=40?"sun":"green",grow:1});
         return {B:[cl,cp,br],L:[under(cl,`먼지 ${S.dust}%`),under(cp,bad?"압축기 과부하":"압축기"),above(br,`효율 ${ef}%`,{tone:bad?"bad":"ok"})],
           W:[{...link(cl,cp),flow:go2(1.2+S.dust/30,bad?"bad":"acc",bad?1:3)}],V:[[225,0,180]]};
       }},
      {n:"흐르는 방향",k:"직접 해보기",h:"마주 보고 흐르면 열을 더 많이 옮겨요",legend:"뜨거운 쪽 60℃, 찬 쪽 20℃가 같은 유량으로 흐르는 예시예요.",
       b:`<p>두 유체가 같은 방향으로 흐르면(<b>병류</b>) 중간 온도에서 만나 더 못 변해요. 반대로 마주 보고 흐르면(<b>향류</b>) 끝까지 온도 차가 남아요.</p>`,
       c:S=>ctl(picks("흐름 방향","dir",["나란히 흐르기(병류)","마주 보고 흐르기(향류)"],S.dir))+`<p>${S.dir?"찬 쪽이 20℃에서 <b>48℃</b>까지 데워져요. 뜨거운 쪽 출구(32℃)보다도 높게 오를 수 있어요.":"찬 쪽이 20℃에서 <b>37℃</b>까지만 올라요. 나란히 가면 40℃를 넘기기 어려워요."}</p>`,
       scene:S=>{
         const c=S.dir;
         const h1=part("pad","h1",-220,-90,{w:90,d:62,h:12,m:"sun",text:"60℃ →"});
         const h2=part("pad","h2",220,-90,{w:90,d:62,h:12,m:"sun",text:c?"→ 32℃":"→ 43℃"});
         const c1=part("pad","c1",-220,90,{w:90,d:62,h:12,m:c?"sun":"acc",text:c?"← 48℃":"20℃ →"});
         const c2=part("pad","c2",220,90,{w:90,d:62,h:12,m:c?"acc":"teal",text:c?"← 20℃":"→ 37℃"});
         const md=part("hvac2Coil","md",0,0,{m:c?"green":"acc",fins:7});
         return {B:[h1,h2,md,c1,c2],
           L:[above(h1,"뜨거운 쪽 입구 60℃",{tone:"sun"}),above(h2,`출구 ${c?32:43}℃`,{tone:"mute"}),under(c1,c?"찬 쪽 출구 48℃":"찬 쪽 입구 20℃",{tone:c?"ok":"acc"}),under(c2,c?"찬 쪽 입구 20℃":"찬 쪽 출구 37℃",{tone:"mute"})],
           W:[{...link(h1,h2),flow:go2(1.4,"sun",3)},{...link(c1,c2),flow:{n:3,dur:1.4,tone:"acc",rev:c?1:0}}]};
       }},
      {n:"청소와 관리",k:"개념",h:"필터와 실외기 앞만 챙겨도 효율이 살아요",legend:EX,
       b:`<p>열교환기 안쪽 핀은 얇아 직접 뜯지 않아요. 대신 앞쪽 <b>먼지 필터</b>를 2~4주마다 물로 헹궈 그늘에 말려 주면 핀에 먼지가 덜 쌓여요.</p><p>실외기 앞은 <b>30 cm 이상</b> 비워 둬야 뜨거운 바람이 다시 빨려 들어가지 않아요.</p>`,
       r:`실외기에 물건이 쌓여 바람이 되돌아오면 응축기 온도가 뛰어 냉방이 약해지고 전기 요금이 늘어요.`,
       scene:()=>{
         const ind=part("hvac2Coil","in",-210,0,{m:"acc",fins:8,fan:1});
         const ck=part("clock","ck",0,-110,{t:.33,w:72,d:72,h:86});
         const out=part("hvac2Coil","out",200,0,{m:"sun",fins:8,fan:1});
         const pd=part("pad","clr",200,115,{w:130,d:66,h:10,m:"green",text:"앞 30cm 비움"});
         return {B:[ind,ck,out,pd],L:[under(ind,"실내기 필터 세척"),above(ck,"2~4주마다",{tone:"sun"}),above(out,"실외기 통풍",{tone:"ok"})],
           W:[{...link(ind,out),flow:go2(1.8,"green",2)}]};
       }}
    ]};
})();

/* ───── 2장 새 레슨 4: EXPANSIONV (좁은 구멍과 팽창 밸브) ───── */
const EXPANSIONV=(()=>{
  // 밸브 뒤 압력별 포화온도(℃) 및 35℃ 액체 진입 시 플래시 증발 비율(%) 근사 (cp=1.4, hfg=200)
  const PT=[
    {bar:"1.5",t:-17},{bar:"2.0",t:-10},{bar:"3.0",t:1},{bar:"4.0",t:9},{bar:"5.0",t:16}
  ];
  const flash=t=>Math.round(1.4*(35-t)/200*100);
  // 3단계 순환 압력별 값
  const EV=[
    {bar:1.5,t:-17,hi:11,ht:43},{bar:2.0,t:-10,hi:10,ht:39},{bar:3.0,t:1,hi:9,ht:35},{bar:4.0,t:9,hi:8,ht:31}
  ];
  const VK=[
    {k:"cap",n:"모세관",v:[25,95],desc:"아주 가는 긴 관이에요. 값싸고 고장이 적어 소형 냉장고에 쓰지만 열림을 못 바꿔요."},
    {k:"txv",n:"온도식(TXV)",v:[70,65],desc:"증발기 출구 온도를 감온통으로 느껴 스스로 틈을 조절해요."},
    {k:"eev",n:"전자식(EEV)",v:[96,45],desc:"센서를 보고 작은 모터로 정밀하게 조절해요. 인버터 에어컨에 많이 써요."}
  ];
  const VSTAT=[
    {n:"너무 닫힘",op:.15,t:"−22℃",msg:"냉매가 모자라 냉방이 약해지고, 증발기에 성에가 끼며 압축기가 과열돼요."},
    {n:"알맞음",op:.55,t:"−10℃",msg:"증발기 끝에서 딱 알맞게 다 끓어 차가운 기체만 압축기로 가요."},
    {n:"너무 열림",op:.95,t:"2℃",msg:"액체가 다 못 끓고 압축기까지 흘러 들어가 <b>액압축 고장</b> 위험이 커져요."}
  ];
  // 7단계 순서 맞추기: 올바른 순환 순서 (0:증발기 → 1:압축기 → 2:응축기 → 3:팽창 밸브)
  const ITEMS=["증발기","압축기","응축기","팽창 밸브"];
  const POS=[[-170,130],[-170,-130],[170,-130],[170,130]];
  const isCycleOk=arr=>arr.length===4&&arr.every((v,i)=>(v+1)%4===arr[(i+1)%4]);
  const badHint=arr=>{
    for(let i=0;i<4;i++){
      const a=arr[i], b=arr[(i+1)%4];
      if((a+1)%4!==b) return `${ITEMS[a]} 다음에는 ${ITEMS[(a+1)%4]}가 와야 순환이 이어져요.`;
    }
    return "";
  };

  return {id:"expansionv",title:"좁은 구멍과 팽창 밸브",sub:"높은 압력을 뚝 떨어뜨려 냉매가 끓을 준비를 시켜요.",legend:SIM,
    key:"팽창 밸브 교축 플래시 증발 모세관 TXV EEV 과열도 순환",
    init:()=>({step:0,pLow:1,evP:1,load:3,open:60,vkind:2,vstat:1,ord:[]}),
    enter:S=>{ if(S.step===6) S.ord=[]; },
    acts:{
      pick0:S=>{ if(S.ord.length<4&&!S.ord.includes(0)) S.ord.push(0); },
      pick1:S=>{ if(S.ord.length<4&&!S.ord.includes(1)) S.ord.push(1); },
      pick2:S=>{ if(S.ord.length<4&&!S.ord.includes(2)) S.ord.push(2); },
      pick3:S=>{ if(S.ord.length<4&&!S.ord.includes(3)) S.ord.push(3); },
      resetOrd:S=>{ S.ord=[]; }
    },
    goals:[["좁은 틈으로 압력을 낮추는 원리",0],["플래시 증발로 차가워지는 과정",1],["부하에 맞춰 열림 조절하기",3],["순환 네 단계 순서 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["앞쪽(고압)","10 bar",0],["뒤쪽(저압)","2 bar",1]];
      if(s===1){ const x=PT[S.pLow], fl=flash(x.t); return [["밸브 뒤 온도",x.t+"℃",1],["먼저 끓은 비율",fl+"%",0],["차가운 액체",(100-fl)+"%",1]]; }
      if(s===2){ const e=EV[S.evP]; return [["증발 압력",e.bar+" bar",0],["증발 온도",e.t+"℃",1],["응축 압력",e.hi+" bar",0]]; }
      if(s===3){ const diff=S.open-S.load*20; return [["밸브 열림",S.open+"%",0],["출구 상태",Math.abs(diff)<=10?"알맞은 기체":diff<0?"냉매 부족":"액체 남음 위험",1]]; }
      if(s===4) return [["장치",VK[S.vkind].n,1],["정밀 조절",VK[S.vkind].v[0]+"점",0]];
      if(s===5) return [["밸브 상태",VSTAT[S.vstat].n,1],["증발 온도",VSTAT[S.vstat].t,0]];
      return [["배치한 장치",`${S.ord.length} / 4`,0],["결과",S.ord.length<4?"고르는 중":isCycleOk(S.ord)?"순환 성공!":"순서 어긋남",1]];
    },
    steps:[
      {n:"좁은 구멍",k:"개념",h:"좁은 틈을 지나면 압력이 뚝 떨어져요",legend:EX,
       b:`<p>호스 끝을 엄지로 좁히면 물이 세차게 뿜어 나오고 그 뒤쪽 압력은 뚝 떨어져요. 이렇게 좁은 구멍을 지나며 압력을 낮추는 걸 <b>교축</b>이라고 해요.</p><p><b>팽창 밸브</b>는 10 bar 액체 냉매의 압력을 단숨에 2 bar로 낮춰요.</p>`,
       r:`압축기가 압력을 올리는 쪽이라면, 팽창 밸브는 그 반대편에서 압력 차를 지켜 주는 문지기예요.`,
       scene:()=>{
         const b1=part("bar","p1",-210,0,{w:64,d:58,h:150,m:"sun",grow:1});
         const vl=part("hvac2Valve","vl",0,0,{open:.3});
         const b2=part("bar","p2",210,0,{w:64,d:58,h:34,m:"acc",grow:1});
         return {B:[b1,vl,b2],L:[above(b1,"고압 10 bar",{tone:"sun"}),under(vl,"팽창 밸브"),above(b2,"저압 2 bar",{tone:"acc"})],
           W:[{...link(b1,vl),flow:go2(1.4,"sun",3)},{...link(vl,b2),flow:go2(1.4,"acc",2)}],V:[[-210,0,180]]};
       }},
      {n:"플래시 증발",k:"직접 해보기",h:"일부가 먼저 끓으며 나머지를 식혀요",legend:"35℃ 액체 냉매가 밸브를 지나는 근사 계산이에요.",
       b:`<p>압력이 뚝 떨어지면 액체 일부가 <b>순간적으로 끓어</b>(플래시 증발) 나머지 액체의 열을 빼앗아요.</p>`,
       c:S=>{ const x=PT[S.pLow], fl=flash(x.t); return ctl(range("밸브 뒤쪽 압력","pLow",S.pLow,0,4,1,x.bar+" bar","1.5 bar","5.0 bar"))+`<p>약 <b>${fl}%</b>가 먼저 기체가 되며 <b>${x.t}℃</b>로 식어요. 남은 <b>${100-fl}%</b> 액체가 증발기로 가요.</p>`; },
       scene:S=>{
         const x=PT[S.pLow], fl=flash(x.t), liqN=Math.max(1,Math.round((100-fl)/10));
         const vl=part("hvac2Valve","vl",-185,0,{open:.25+S.pLow*.14});
         const bk=part("bucket","bk",25,0,{n:liqN,max:10});
         const tb=part("bar","tb",215,0,{w:64,d:56,h:Math.max(18,(x.t+28)*3.2),m:x.t<0?"acc":"teal",grow:1});
         return {B:[vl,bk,tb],L:[under(vl,`뒤쪽 ${x.bar} bar`),above(bk,`찬 액체 ${100-fl}%`,{tone:"acc"}),above(tb,`${x.t}℃`,{tone:"acc"})],
           W:[{...link(vl,bk),flow:go2(1.3,"acc",3)},{...link(bk,tb),flow:go2(1.6,"acc",2)}],V:[[215,0,175]]};
       }},
      {n:"열 빼앗을 준비",k:"직접 해보기",h:"차가운 안개 상태로 증발기에 들어가요",legend:"순환 네 장치의 압력·온도 대략값이에요.",
       b:`<p>밸브를 지나 차가워진 액체·기체 섞임이 증발기로 들어가요. 증발 압력을 바꿔 순환 전체의 압력과 온도를 살펴보세요.</p>`,
       c:S=>{ const e=EV[S.evP]; return ctl(range("증발 압력 (밸브 조절)","evP",S.evP,0,3,1,e.bar+" bar","더 차갑게","덜 차갑게"))+`<p>증발기 온도가 <b>${e.t}℃</b>예요. ${e.t<=-10?"냉동실처럼 아주 차가운 곳도 식힐 수 있어요.":e.t<=2?"냉장실이나 에어컨 제습에 알맞아요.":"온도가 높아 시원함이 약해져요."}</p>`; },
       scene:S=>{
         const e=EV[S.evP];
         const cp=part("hvac2Comp","cp",-170,-135,{bar:e.hi,st:"ok",m:"navy"});
         const cd=part("hvac2Coil","cd",170,-135,{m:"sun",fins:7});
         const vl=part("hvac2Valve","vl",170,135,{open:.25+S.evP*.22});
         const ev=part("hvac2Coil","ev",-170,135,{m:"acc",fins:7,frost:e.t<=-10});
         return {B:[cp,cd,vl,ev],
           L:[above(cp,`압축기 · ${e.hi} bar`,{tone:"sun"}),above(cd,`응축기 ${e.ht}℃`,{tone:"sun"}),under(vl,`밸브 → ${e.bar} bar`),under(ev,`증발기 ${e.t}℃`,{tone:"acc"})],
           W:[{...link(cp,cd),flow:go2(1.5,"sun",2)},{...link(cd,vl),flow:go2(1.5,"sun",2)},{...link(vl,ev),flow:go2(1.4,"acc",3)},{...link(ev,cp),flow:go2(1.5,"acc",2)}]};
       }},
      {n:"얼마나 열까",k:"직접 해보기",h:"더운 날엔 밸브를 더 열어요",legend:EX,
       b:`<p>방이 더우면 냉매가 빨리 끓어요. 더위에 맞춰 <b>밸브 열림</b>을 조절해 보세요.</p>`,
       c:S=>{ const diff=S.open-S.load*20; return ctl(range("방의 더위(부하)","load",S.load,1,5,1,["약함","조금","보통","더움","찜통"][S.load-1],"선선","찜통")+range("밸브 열림","open",S.open,20,100,20,S.open+"%","좁게","활짝"))+`<p>${Math.abs(diff)<=10?"<b>딱 맞아요!</b> 기체만 나와 압축기가 안전해요.":diff<0?"냉매가 모자라요. 더 열어 보세요.":"<b>액체가 남아요!</b> 압축기가 망가질 수 있어요."}</p>`; },
       scene:S=>{
         const diff=S.open-S.load*20, ok=Math.abs(diff)<=10, flood=diff>10;
         const vl=part("hvac2Valve","vl",-210,0,{kind:"eev",open:S.open/100,st:ok?"ok":flood?"bad":"busy"});
         const ev=part("hvac2Coil","ev",0,0,{m:ok?"acc":flood?"teal":"sun",fins:8,frost:diff<-10});
         const cp=part("hvac2Comp","cp",210,0,{bar:10,st:ok?"ok":flood?"bad":"busy",m:flood?"bad":"navy"});
         return {B:[vl,ev,cp],L:[under(vl,`열림 ${S.open}%`),above(ev,ok?"알맞게 기화":flood?"액체 넘침":"냉매 부족",{tone:ok?"ok":"bad"}),under(cp,flood?"액압축 위험!":"압축기",{tone:flood?"bad":"mute"})],
           W:[{...link(vl,ev),flow:go2(2.2-S.open/70,"acc",Math.ceil(S.open/25))},{...link(ev,cp),flow:go2(1.5,flood?"bad":"acc",2)}]};
       }},
      {n:"모세관과 전자 밸브",k:"직접 해보기",h:"단순한 가는 관 vs 똑똑한 전자 밸브",legend:"막대는 특징을 비교한 예시 점수예요.",
       b:`<p>압력을 낮추는 장치는 크게 세 가지예요. 기계의 크기와 가격에 맞춰 골라 써요.</p>`,
       c:S=>{ const v=VK[S.vkind]; return ctl(picks("팽창 장치","vkind",VK.map(x=>x.n),S.vkind))+`<p><b>${v.n}</b>: ${v.desc}</p>`; },
       scene:S=>{
         const v=VK[S.vkind];
         const vl=part("hvac2Valve","vl",-185,0,{kind:v.k,open:.5});
         const ch=S.vkind===2?[part("chip","ee",-185,-125,{w:76,d:76,icon:"gear",m:"sun"})]:[];
         const b1=part("bar","v1",40,0,{w:72,d:60,h:v.v[0]*1.7,m:"acc",grow:1});
         const b2=part("bar","v2",195,0,{w:72,d:60,h:v.v[1]*1.7,m:"green",grow:1});
         return {B:[vl,...ch,b1,b2],L:[under(vl,v.n,{tone:"sun"}),...(ch.length?[above(ch[0],"제어 칩",{tone:"sun"})]:[]),above(b1,"정밀 조절"),above(b2,"단순·저비용")],
           W:ch.length?[{...link(ch[0],vl),flow:go2(1.2,"sun",1)}]:[],V:[[195,0,185]]};
       }},
      {n:"열림의 극단",k:"직접 해보기",h:"너무 닫혀도, 너무 열려도 문제예요",legend:EX,
       b:`<p>팽창 밸브가 제 역할을 못 하고 한쪽으로 치우치면 순환 전체가 흔들려요. 세 상태를 비교해 봐요.</p>`,
       c:S=>{ const st=VSTAT[S.vstat]; return ctl(picks("밸브 상태","vstat",VSTAT.map(x=>x.n),S.vstat))+`<p>${st.msg}</p>`; },
       scene:S=>{
         const st=VSTAT[S.vstat], ok=S.vstat===1;
         const vl=part("hvac2Valve","vl",-210,0,{open:st.op,st:ok?"ok":"bad"});
         const ev=part("hvac2Coil","ev",0,0,{m:ok?"acc":S.vstat===0?"white":"teal",fins:8,frost:S.vstat===0});
         const cp=part("hvac2Comp","cp",210,0,{bar:S.vstat===0?14:S.vstat===1?10:7,st:ok?"ok":"bad",m:ok?"navy":"bad",vib:ok?0:1});
         return {B:[vl,ev,cp],L:[under(vl,st.n,{tone:ok?"ok":"bad"}),above(ev,S.vstat===0?"성에 낌":ok?"알맞음":"액체 남음",{tone:ok?"ok":"bad"}),under(cp,ok?"정상 운전":S.vstat===0?"과열 위험":"액압축 위험",{tone:ok?"ok":"bad"})],
           W:[{...link(vl,ev),flow:go2(S.vstat===0?3:S.vstat===1?1.5:.9,"acc",S.vstat===0?1:S.vstat===1?2:4)},{...link(ev,cp),flow:go2(1.5,ok?"acc":"bad",2)}]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"네 장치를 알맞은 순서로 이어 봐요",legend:"시계 방향 순환(증발기→압축기→응축기→팽창 밸브)이 맞으면 어느 자리에서 시작해도 돼요.",
       b:`<p>냉매가 한 바퀴 도는 순서를 직접 완성해 봐요. 아래 장치를 차례로 눌러 네 자리를 채우세요.</p>`,
       c:S=>{
         const ok=isCycleOk(S.ord);
         return ctl(`<div class="picks">${ITEMS.map((t,i)=>`<button type="button" data-act="pick${i}" ${S.ord.includes(i)?"disabled":""}>${t}</button>`).join("")}</div>`+GAP+act("resetOrd","다시 놓기",1))+
           `<p>${S.ord.length<4?`지금 순서: <b>${S.ord.length?S.ord.map(i=>ITEMS[i]).join(" → "):"아직 비어 있어요"}</b>`:ok?"<b>완벽한 순환이에요!</b> 냉매가 열을 빼앗고 내보내며 힘차게 돌아요.":`순서가 어긋났어요. ${badHint(S.ord)}`}</p>`;
       },
       scene:S=>{
         const ok=isCycleOk(S.ord), B=[], L=[], W=[];
         for(let i=0;i<4;i++){
           const [x,y]=POS[i], v=S.ord[i];
           if(v===undefined){
             const pd=part("pad","sl"+i,x,y,{w:104,d:84,h:10,text:`${i+1}번 자리`});
             B.push(pd); L.push((i<2?above:under)(pd,`${i+1}번`,{tone:"mute"}));
           }else{
             const b=v===0?part("hvac2Coil","pl"+v,x,y,{m:"acc",fins:7}):v===1?part("hvac2Comp","pl"+v,x,y,{bar:10,st:ok?"ok":"busy"}):v===2?part("hvac2Coil","pl"+v,x,y,{m:"sun",fins:7}):part("hvac2Valve","pl"+v,x,y,{open:.5});
             B.push(b); L.push((i===1||i===2?above:under)(b,`${i+1}. ${ITEMS[v]}`,{tone:ok?"ok":S.ord.length===4?"bad":"sun"}));
           }
         }
         for(let i=0;i<4;i++){
           const a=B[i], b=B[(i+1)%4], hot=ok&&(S.ord[i]===1||S.ord[i]===2);
           W.push({...link(a,b),tone:S.ord.length===4&&!ok?"cut":"road",flow:ok?go2(1.4,hot?"sun":"acc",2):null});
         }
         return {B,L,W};
       }}
    ]};
})();

/* ───── 2장 새 레슨 5: COPCALC (전기 1kWh로 옮기는 열) ───── */
const COPCALC=(()=>{
  const K=t=>t+273.15;
  const carnot=(tc,th)=>K(tc)/(th-tc);
  const PRESETS=[
    {n:"에어컨",tc:26,th:35},
    {n:"냉장실",tc:3,th:30},
    {n:"냉동실",tc:-18,th:30},
    {n:"초저온",tc:-40,th:30}
  ];
  // 온도에 따른 증발·응축 압력 대략값(bar)
  const pFromT=t=>Math.max(1,+(2.8*Math.exp((t)/32)).toFixed(1));

  return {id:"cop",title:"전기 1kWh로 옮기는 열",sub:"성적 계수(COP)를 켈빈 온도로 계산하고 실제 효율과 견줘 봐요.",legend:SIM,
    key:"COP 성적계수 켈빈 절대온도 이론한계 카르노 전기히터 효율",
    init:()=>({step:0,qCool:3000,wElec:1000,tc:5,th:35,preset:1,eta:45,needKwh:6,hpCop:3.5,cIn:5,cOut:36}),
    goals:[["성적 계수(COP)의 뜻과 계산",1],["온도 차와 켈빈 이론 한계",3],["실제 COP와 전기 히터 비교",5],["온도별 전기 사용량 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["쓴 전기","1 kWh",0],["옮긴 열","3 kWh",1],["COP","3.0",1]];
      if(s===1) return [["COP",(S.qCool/S.wElec).toFixed(2),1],["밖으로 나간 열",num(S.qCool+S.wElec)+" W",0]];
      if(s===2){ const cm=carnot(S.tc,S.th), cr=cm*.45; return [["온도 차",(S.th-S.tc)+"℃",0],["이론 한계",cm.toFixed(1),0],["실제 어림",cr.toFixed(2),1]]; }
      if(s===3){ const p=PRESETS[S.preset]; return [["찬 쪽(K)",K(p.tc).toFixed(2)+" K",0],["이론 한계 COP",carnot(p.tc,p.th).toFixed(2),1]]; }
      if(s===4){ const cm=carnot(5,35), cr=cm*S.eta/100; return [["이론 한계",cm.toFixed(2),0],["실제 COP",cr.toFixed(2),1]]; }
      if(s===5) return [["전기 히터",S.needKwh.toFixed(1)+" kWh",0],["열 옮기기",(S.needKwh/S.hpCop).toFixed(1)+" kWh",1]];
      const cm=carnot(S.cIn,S.cOut), cr=cm*.45;
      return [["실제 COP",cr.toFixed(2),1],["열 3 kWh당 전기",(3/cr).toFixed(2)+" kWh",1]];
    },
    steps:[
      {n:"성적 계수란",k:"개념",h:"쓴 전기보다 더 많은 열을 옮겨요",legend:EX,
       b:`<p>냉장고는 차가움을 만들지 않고 <b>열을 퍼 날라요.</b> 전기 1 kWh로 열 3 kWh를 옮길 수 있어요.</p><p>옮긴 열을 쓴 전기로 나눈 값이 <b>성적 계수(COP)</b>예요.</p>`,
       r:`에너지를 새로 만든 게 아니라 옮겼기 때문에 300%처럼 보여도 자연 법칙에 맞아요.`,
       scene:()=>{
         const ev=part("hvac2Coil","ev",-220,0,{m:"acc",fins:7});
         const cp=part("hvac2Comp","cp",0,0,{bar:10,st:"ok"});
         const el=part("bar","el",0,145,{w:54,d:48,h:48,m:"sun",grow:1});
         const cd=part("hvac2Coil","cd",220,0,{m:"sun",fins:7});
         return {B:[ev,cp,el,cd],L:[above(ev,"안에서 3 kWh 흡수",{tone:"acc"}),under(el,"전기 1 kWh",{tone:"sun"}),above(cd,"밖으로 4 kWh 방출",{tone:"sun"})],
           W:[{...link(ev,cp),flow:go2(1.4,"acc",3)},{...link(el,cp),flow:go2(1.8,"sun",1)},{...link(cp,cd),flow:go2(1.2,"sun",4)}]};
       }},
      {n:"COP 계산",k:"직접 해보기",h:"옮긴 열을 쓴 전기로 나눠 봐요",
       b:`<p>냉방 COP는 <b>빼낸 열 ÷ 쓴 전기</b>예요. 값을 바꿔 보세요.</p>`,
       c:S=>{ const cop=S.qCool/S.wElec, out=S.qCool+S.wElec; return ctl(range("빼낸 열량","qCool",S.qCool,1000,4500,500,num(S.qCool)+" W","1,000 W","4,500 W")+range("쓴 전기","wElec",S.wElec,400,1600,200,num(S.wElec)+" W","400 W","1,600 W"))+`<p><b>COP ${cop.toFixed(2)}</b>. 밖으로 나간 열은 <b>${num(out)} W</b>예요.</p>`; },
       scene:S=>{
         const out=S.qCool+S.wElec;
         const b1=part("bar","w",-200,0,{w:68,d:58,h:Math.max(14,S.wElec/30),m:"sun",grow:1});
         const b2=part("bar","qc",0,0,{w:68,d:58,h:Math.max(14,S.qCool/30),m:"acc",grow:1});
         const b3=part("bar","qo",200,0,{w:68,d:58,h:Math.max(14,out/30),m:"bad",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`전기 ${num(S.wElec)} W`,{tone:"sun"}),above(b2,`뺀 열 ${num(S.qCool)} W`,{tone:"acc"}),above(b3,`나간 열 ${num(out)} W`,{tone:"bad"})],V:[[200,0,215]]};
       }},
      {n:"온도 차와 COP",k:"직접 해보기",h:"안팎 온도 차가 클수록 힘들어져요",legend:"순환 그림의 압력은 온도에 맞춘 대략값, 실제 COP는 이론의 45% 가정이에요.",
       b:`<p>낮은 곳에서 높은 곳으로 물을 퍼 올릴 때 언덕이 높을수록 힘들죠. 열도 <b>온도 차</b>가 클수록 같은 전기로 덜 옮겨요.</p>`,
       c:S=>{ const cm=carnot(S.tc,S.th), cr=cm*.45; return ctl(range("찬 쪽 온도","tc",S.tc,-20,20,5,S.tc+"℃","−20℃","20℃")+range("뜨거운 쪽 온도","th",S.th,25,50,5,S.th+"℃","25℃","50℃"))+`<p>온도 차 <b>${S.th-S.tc}℃</b>. 이론 한계 <b>${cm.toFixed(1)}</b>, 실제 어림 <b>${cr.toFixed(2)}</b>예요.</p>`; },
       scene:S=>{
         const pLo=pFromT(S.tc), pHi=pFromT(S.th), hard=S.th-S.tc>=45;
         const cp=part("hvac2Comp","cp",-170,-135,{bar:Math.min(18,pHi),st:hard?"busy":"ok",m:hard?"bad":"navy"});
         const cd=part("hvac2Coil","cd",170,-135,{m:hard?"bad":"sun",fins:7});
         const vl=part("hvac2Valve","vl",170,135,{open:Math.max(.2,Math.min(.85,1-(S.th-S.tc)/75))});
         const ev=part("hvac2Coil","ev",-170,135,{m:"acc",fins:7,frost:S.tc<0});
         return {B:[cp,cd,vl,ev],
           L:[above(cp,`압축기 · ${pHi} bar`,{tone:hard?"bad":"sun"}),above(cd,`응축기 ${S.th}℃`,{tone:"sun"}),under(vl,`밸브 → ${pLo} bar`),under(ev,`증발기 ${S.tc}℃`,{tone:"acc"})],
           W:[{...link(cp,cd),flow:go2(1.4,"sun",2)},{...link(cd,vl),flow:go2(1.5,"sun",2)},{...link(vl,ev),flow:go2(1.4,"acc",2)},{...link(ev,cp),flow:go2(1.5,"acc",2)}]};
       }},
      {n:"켈빈 이론 한계",k:"직접 해보기",h:"섭씨가 아니라 켈빈(K)으로 나눠요",legend:"이상적인 냉방 이론 한계(카르노 COP) = T_C(K) ÷ (T_H − T_C).",
       b:`<p>이론 한계는 <b>찬 쪽 켈빈(K) ÷ 온도 차</b>예요. 섭씨에 273.15를 더하면 K예요.</p>`,
       c:S=>{ const p=PRESETS[S.preset], kc=K(p.tc), dt=p.th-p.tc, cm=carnot(p.tc,p.th); return ctl(picks("장면 고르기","preset",PRESETS.map(x=>x.n),S.preset))+`<p>${p.tc}℃/${p.th}℃: ${kc.toFixed(1)} K ÷ ${dt} K = <b>${cm.toFixed(2)}</b>. ${dt<=10?"온도 차가 작아 아주 높아요.":"영하일수록 한계가 낮아요."}</p>`; },
       r:`열역학 식은 −273.15℃를 0으로 삼는 절대온도(K)를 써야 맞아요.`,
       scene:S=>{
         const p=PRESETS[S.preset], cm=carnot(p.tc,p.th);
         const b1=part("bar","kc",-220,0,{w:68,d:58,h:Math.max(40,(K(p.tc)-200)*1.3),m:"acc",grow:1});
         const b2=part("bar","kh",-35,0,{w:68,d:58,h:Math.max(40,(K(p.th)-200)*1.3),m:"sun",grow:1});
         const b3=part("bar","cm",185,0,{w:80,d:66,h:Math.min(185,Math.max(16,cm*5.5)),m:"green",grow:1});
         return {B:[b1,b2,b3],L:[under(b1,`찬 쪽 ${K(p.tc).toFixed(0)} K`,{tone:"acc"}),above(b2,`뜨거운 쪽 ${K(p.th).toFixed(0)} K`,{tone:"sun"}),above(b3,`이론 COP ${cm.toFixed(2)}`,{tone:"ok"})],
           W:[{...link(b2,b3),flow:go2(1.5,"green",2)}],V:[[185,0,205]]};
       }},
      {n:"실제 COP",k:"직접 해보기",h:"이론 한계의 절반쯤이 현실이에요",legend:"찬 쪽 5℃, 뜨거운 쪽 35℃(이론 한계 9.27) 기준이에요.",
       b:`<p>실제 기계는 이론 한계에 닿지 못해요. 압축기 마찰, 열교환기 온도 차, 팽창 손실 때문에 보통 이론의 <b>35~55%</b> 수준이에요.</p>`,
       c:S=>{ const cm=carnot(5,35), cr=cm*S.eta/100; return ctl(range("이론 대비 실제 비율","eta",S.eta,30,60,5,S.eta+"%","오래된 기기","고효율 기기"))+`<p>이론 한계 ${cm.toFixed(2)} × ${S.eta}% = 실제 <b>COP ${cr.toFixed(2)}</b>예요. 남은 ${(cm-cr).toFixed(2)}만큼이 기계 손실로 줄었어요.</p>`; },
       scene:S=>{
         const cm=carnot(5,35), cr=cm*S.eta/100;
         const b1=part("bar","mx",-210,0,{w:72,d:60,h:cm*19,m:"steel",grow:1});
         const b2=part("bar","rl",-60,0,{w:72,d:60,h:cr*19,m:"acc",grow:1});
         const cp=part("hvac2Comp","cp",120,-85,{w:74,d:68,h:84,bar:10,m:"navy"});
         const vl=part("hvac2Valve","vl",220,85,{w:76,d:58,h:72,open:.5});
         return {B:[b1,b2,cp,vl],L:[above(b1,`이론 한계 ${cm.toFixed(2)}`,{tone:"mute"}),above(b2,`실제 ${cr.toFixed(2)}`,{tone:"acc"}),above(cp,"압축·열전달 손실",{tone:"sun"}),under(vl,"팽창 손실")],V:[[-210,0,205]]};
       }},
      {n:"전기 히터 비교",k:"직접 해보기",h:"만들어 내면 1, 퍼 나르면 3 이상",legend:"전기 히터는 COP 1.0 고정, 열 펌프는 바깥 열을 더해 옮겨요.",
       b:`<p>전기 히터는 <b>COP가 늘 1</b>이에요. 열을 퍼 나르면 훨씬 적은 전기로 같은 열을 얻어요.</p>`,
       c:S=>{ const hp=S.needKwh/S.hpCop, sv=Math.round((1-hp/S.needKwh)*100); return ctl(range("필요한 열량","needKwh",S.needKwh,3,12,3,S.needKwh+" kWh","3 kWh","12 kWh")+range("기계 난방 COP","hpCop",S.hpCop,2.5,4.5,.5,S.hpCop.toFixed(1),"2.5","4.5"))+`<p>히터 <b>${S.needKwh} kWh</b> vs 옮기기 <b>${hp.toFixed(1)} kWh</b>(약 <b>${sv}%</b> 절약).</p>`; },
       scene:S=>{
         const hp=S.needKwh/S.hpCop;
         const h1=part("bar","ht",-190,0,{w:74,d:62,h:S.needKwh*14,m:"bad",grow:1});
         const cp=part("hvac2Comp","cp",10,0,{bar:10,m:"acc"});
         const h2=part("bar","hp",205,0,{w:74,d:62,h:Math.max(16,hp*14),m:"green",grow:1});
         return {B:[h1,cp,h2],L:[under(h1,`히터 전기 ${S.needKwh} kWh`,{tone:"bad"}),above(cp,`COP ${S.hpCop.toFixed(1)}`),under(h2,`옮기기 전기 ${hp.toFixed(1)} kWh`,{tone:"ok"})],
           W:[{...link(cp,h2),flow:go2(1.4,"green",2)}],V:[[-190,0,195]]};
       }},
      {n:"온도별 비교",k:"직접 해보기",h:"냉동실과 에어컨의 전기를 견줘요",legend:"실제 COP는 켈빈 이론 한계의 45%로 어림하고, 열 3 kWh를 빼내는 전기량이에요.",
       b:`<p>같은 열 3 kWh를 빼도 냉동실과 에어컨은 전기가 크게 달라요.</p>`,
       c:S=>{ const cm=carnot(S.cIn,S.cOut), cr=cm*.45, el=3/cr; return ctl(range("차가운 쪽 온도","cIn",S.cIn,-18,24,3,S.cIn+"℃","냉동(−18℃)","에어컨(24℃)")+range("바깥 온도","cOut",S.cOut,30,42,3,S.cOut+"℃","30℃","42℃"))+`<p>실제 COP <b>${cr.toFixed(2)}</b>. 열 3 kWh당 전기 <b>${el.toFixed(2)} kWh</b>가 들어요.</p>`; },
       scene:S=>{
         const cm=carnot(S.cIn,S.cOut), cr=cm*.45, el=3/cr;
         const ev=part("hvac2Coil","ev",-230,0,{m:"acc",fins:7,frost:S.cIn<0});
         const cp=part("hvac2Comp","cp",-45,0,{bar:Math.min(18,pFromT(S.cOut)),st:cr<2.5?"busy":"ok"});
         const cd=part("hvac2Coil","cd",110,0,{m:S.cOut>=39?"bad":"sun",fins:7});
         const eb=part("bar","eb",265,0,{w:62,d:54,h:Math.min(180,Math.max(14,el*105)),m:el>1.1?"bad":el>.6?"sun":"green",grow:1});
         return {B:[ev,cp,cd,eb],L:[under(ev,`찬 쪽 ${S.cIn}℃`),above(cp,`COP ${cr.toFixed(2)}`,{tone:"acc"}),above(cd,`바깥 ${S.cOut}℃`),under(eb,`전기 ${el.toFixed(2)} kWh`,{tone:el>1.1?"bad":"ok"})],
           W:[{...link(ev,cp),flow:go2(1.5,"acc",2)},{...link(cp,cd),flow:go2(1.4,"sun",2)}],V:[[265,0,200]]};
       }}
    ]};
})();
