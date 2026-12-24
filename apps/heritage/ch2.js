"use strict";
/* ═════════ 2장 흙과 종이와 쇠와 물감 ═════════ */

/* ───────── 2장 전용 부품 (3종: 그릇·가마·통) ───────── */
(()=>{
  const PAL={
    clay:["#d2a679","#b58355","#8c5e35"], bisque:["#e0a988","#c48360","#9b5d3e"],
    jade:["#a6cfc0","#6da592","#497a6a"], jadeL:["#bfd9cf","#8ab8a8","#5e8d7e"], jadeD:["#7da698","#4c786a","#325449"],
    yellow:["#dfc88c","#bca15e","#8d753b"], brown:["#916649","#6b452e","#472c1c"], darkBrown:["#6c4c39","#4c3123","#311e14"],
    brass:["#f7df8d","#dfb649","#b38922"], bronze:["#d9a574","#b57a49","#87552d"], pale:["#dfe3e6","#b7c0c8","#8f9aa5"],
    plastic:["#9dc9e8","#5da0cf","#3c7aa8"]
  };
  const PROF={
    celadon:[[0,.48],[.14,.64],[.38,.86],[.58,.96],[.76,.86],[.85,.35],[.95,.34],[1,.46]],
    onggi:[[0,.56],[.18,.82],[.46,.98],[.68,.98],[.86,.84],[.94,.7],[1,.76]],
    bowl:[[0,.44],[.16,.62],[.45,.86],[.78,.98],[1,1]],
    gong:[[0,.96],[.5,1],[1,.96]]
  };
  const q=v=>v.toFixed(1);

  // 전통 그릇(청자·옹기·방짜 유리그릇/징)
  ART.heritage2Pot=(w,d,h,o)=>{
    const c=Array.isArray(o.col)?o.col:(PAL[o.pal]||PAL.jade), prof=PROF[o.kind]||PROF.celadon;
    const cx=w/2, cy=d/2, R=Math.min(w,d)*.44, [ax,by]=P(cx,cy,0);
    const ptsL=prof.map(([fz,fr])=>[ax-fr*R*RX,by-fz*h]), ptsR=prof.map(([fz,fr])=>[ax+fr*R*RX,by-fz*h]);
    const r0=prof[0][1]*R, rTop=prof.at(-1)[1]*R, rx0=r0*RX, ry0=r0*RY;
    let dBody=`M${q(ptsL.at(-1)[0])} ${q(ptsL.at(-1)[1])}`;
    for(let i=ptsL.length-2;i>=0;i--) dBody+=`L${q(ptsL[i][0])} ${q(ptsL[i][1])}`;
    dBody+=`A${q(rx0)} ${q(ry0)} 0 0 0 ${q(ptsR[0][0])} ${q(ptsR[0][1])}`;
    for(let i=1;i<ptsR.length;i++) dBody+=`L${q(ptsR[i][0])} ${q(ptsR[i][1])}`;
    dBody+="Z";
    let dSh=`M${q(ax+prof.at(-1)[1]*R*RX*.24)} ${q(by-h)}`;
    for(let i=prof.length-2;i>=0;i--) dSh+=`L${q(ax+prof[i][1]*R*RX*.24)} ${q(by-prof[i][0]*h+prof[i][1]*R*RY*.85)}`;
    dSh+=`A${q(rx0)} ${q(ry0)} 0 0 0 ${q(ptsR[0][0])} ${q(ptsR[0][1])}`;
    for(let i=1;i<prof.length;i++) dSh+=`L${q(ptsR[i][0])} ${q(ptsR[i][1])}`;
    dSh+="Z";
    let s=`<path d="${dBody}" style="fill:${c[1]}"/><path class="n" d="${dSh}" style="fill:${c[2]};opacity:.52"/>`;
    if(o.glaze){
      const hi=prof.slice(1,-1).map(([fz,fr])=>`${q(ax-fr*R*RX*.48)} ${q(by-fz*h)}`).join("L");
      s+=`<path class="i" d="M${hi}" style="fill:none;stroke:rgba(255,255,255,.55);stroke-width:3.2"/>`;
    }
    if(o.inlay){
      const yMid=by-h*.55, rMid=R*RX*.7, ic=o.inlayCol||"#f6f2e8", ic2=o.inlayCol2||"#2a2926";
      if(o.inlay==="cut") s+=`<path class="i" d="M${q(ax-rMid*.6)} ${q(yMid)}q${q(rMid*.3)} -8 ${q(rMid*.6)} 0t${q(rMid*.6)} 0" style="fill:none;stroke:#4a3320;stroke-width:2.6"/>`;
      if(o.inlay==="fill") s+=`<path class="i" d="M${q(ax-rMid*.65)} ${q(yMid)}q${q(rMid*.35)} -10 ${q(rMid*.65)} 0t${q(rMid*.65)} 0" style="fill:none;stroke:#f5f1e6;stroke-width:6.5;opacity:.85"/>`;
      if(o.inlay==="cloud"||o.inlay==="both") s+=`<path class="i" d="M${q(ax-rMid*.62)} ${q(yMid+6)}q${q(rMid*.22)} -9 ${q(rMid*.44)} 0q${q(rMid*.18)} 7 ${q(rMid*.36)} -2" style="fill:none;stroke:${ic};stroke-width:2.4"/>`;
      if(o.inlay==="crane"||o.inlay==="both") s+=`<path class="i" d="M${q(ax+rMid*.05)} ${q(yMid-8)}l${q(rMid*.24)} -8l${q(rMid*.22)} 7M${q(ax+rMid*.12)} ${q(yMid-4)}l${q(rMid*.28)} -3" style="fill:none;stroke:${ic};stroke-width:2.3"/><circle class="n" cx="${q(ax+rMid*.38)}" cy="${q(yMid-9)}" r="2.2" style="fill:${ic2}"/>`;
      if(o.inlay==="stamp"){
        for(let k=-2;k<=2;k++){
          const sx=ax+k*rMid*.36, sy=yMid+(Math.abs(k)%2?6:-4);
          s+=`<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="4.2" style="fill:${ic}"/><circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="1.5" style="fill:${ic2}"/>`;
        }
      }
      if(o.inlay==="line") s+=`<path class="i" d="M${q(ax-rMid*.72)} ${q(yMid-10)}q${q(rMid*.72)} 10 ${q(rMid*1.44)} 0M${q(ax-rMid*.72)} ${q(yMid+8)}q${q(rMid*.72)} 10 ${q(rMid*1.44)} 0" style="fill:none;stroke:${ic};stroke-width:2.1"/>`;
    }
    if(o.pores){
      const n=o.pores>1?10:5, pr=o.pores>1?2.3:1.4;
      for(let i=0;i<n;i++){
        const px=ax+((i%5)-2)*R*.32, py=by-h*(.35+Math.floor(i/5)*.22);
        s+=`<circle class="n" cx="${q(px)}" cy="${q(py)}" r="${pr}" style="fill:#231812;opacity:.55"/>`;
      }
    }
    if(o.crack) s+=`<path class="i" d="M${q(ax-R*.18)} ${q(by-h*.78)}l7 14l-6 12l9 14" style="fill:none;stroke:#231812;stroke-width:2.3"/>`;
    s+=disc(cx,cy,h,rTop,c[0])+disc(cx,cy,h,rTop*.72,c[2],NOL);
    if(o.lid){
      s+=cyl(cx,cy,h-2,rTop*1.04,7,c)+disc(cx,cy,h+7,rTop*.26,c[0]);
    }
    if(o.slump) s+=`<path class="i" d="M${q(ax-R*.65)} ${q(by-h*.35)}q${q(R*.65)} 12 ${q(R*1.3)} -3" style="fill:none;stroke:#231812;stroke-width:1.8;opacity:.45"/>`;
    return s;
  };
  SIZE.heritage2Pot=[84,84,96];

  // 전통 가마와 대장간 화로
  ART.heritage2Kiln=(w,d,h,o)=>{
    const heat=Math.max(0,Math.min(1,o.heat??.6));
    const fc=heat<.08?"#2b221e":heat<.3?"#b8341c":heat<.55?"#e86f22":heat<.8?"#f8b93b":"#fff1a8";
    const clay=["#b5997d","#967a5f","#735b45"], stone=["#a29a91","#817a72","#605a53"];
    if(o.mode==="hearth"){
      let s=cube(0,0,0,w,d,10,stone)+cube(6,8,10,w-12,d-16,h*.5,stone);
      s+=onT(14,16,w-28,d-32,10+h*.5,heat>.1?"#3a221c":"#4a4540");
      if(heat>.1){
        s+=disc(w/2,d/2,11+h*.5,Math.min(w,d)*.26,fc,NOL);
        const [fx,fy]=P(w/2,d/2,12+h*.5), fh=14+heat*26;
        s+=`<path class="n" d="M${q(fx-14)} ${q(fy)}q5 ${q(-fh)} 14 ${q(-fh)}q9 0 14 ${q(fh)}Z" style="fill:${fc};opacity:.9"/>`;
        s+=`<path class="n" d="M${q(fx-7)} ${q(fy)}q3 ${q(-fh*.65)} 7 ${q(-fh*.65)}q4 0 7 ${q(fh*.65)}Z" style="fill:#fff6c4;opacity:.85"/>`;
      }
      return s;
    }
    let s=cube(0,0,0,w,d,10,stone);
    // 본체와 둥근 지붕
    const bw=w-16, bd=d-16, bh=h*.52;
    s+=cube(8,8,10,bw,bd,bh,clay);
    s+=pg([[8,8,10+bh],[8+bw,8,10+bh],[8+bw*.86,8+bd*.16,10+h*.76],[8+bw*.14,8+bd*.16,10+h*.76]],clay[0]);
    s+=pg([[8,8+bd,10+bh],[8+bw,8+bd,10+bh],[8+bw*.86,8+bd*.84,10+h*.76],[8+bw*.14,8+bd*.84,10+h*.76]],clay[1]);
    s+=pg([[8+bw,8+bd,10+bh],[8+bw,8,10+bh],[8+bw*.86,8+bd*.16,10+h*.76],[8+bw*.86,8+bd*.84,10+h*.76]],clay[2]);
    s+=pg([[8+bw*.14,8+bd*.16,10+h*.76],[8+bw*.86,8+bd*.16,10+h*.76],[8+bw*.86,8+bd*.84,10+h*.76],[8+bw*.14,8+bd*.84,10+h*.76]],clay[0]);
    // 굴뚝
    s+=cyl(w*.78,d*.26,10+h*.62,10,h*.38,stone);
    if(o.smoke){
      const sc=o.air==="red"?"#7a8594":"#d8d3c8", [sx,sy]=P(w*.78,d*.26,10+h);
      s+=`<circle class="n" cx="${q(sx+2)}" cy="${q(sy-9)}" r="7" style="fill:${sc};opacity:.78"/><circle class="n" cx="${q(sx+11)}" cy="${q(sy-19)}" r="9" style="fill:${sc};opacity:.55"/>`;
    }
    // 아궁이(불구멍)
    const [mx,my]=P(8+bw*.48,8+bd,10), aw=17, ah=27;
    s+=`<path d="M${q(mx-aw)} ${q(my)}V${q(my-ah*.55)}A${aw} ${q(ah*.55)} 0 0 1 ${q(mx+aw)} ${q(my-ah*.55)}V${q(my)}Z" style="fill:${fc}"/>`;
    if(heat>.15){
      s+=`<path class="n" d="M${q(mx-9)} ${q(my-2)}q4 ${q(-ah*.65)} 9 ${q(-ah*.65)}q5 0 9 ${q(ah*.65)}Z" style="fill:#fff6c4;opacity:${q(.45+heat*.45)}"/>`;
    }
    // 공기 구멍 표시(산화/환원)
    if(o.air){
      const open=o.air==="ox";
      s+=onR(8+bd*.38,16,bd*.24,14,8+bw,open?"#dcecf7":"#473a32",'class="k"');
    }
    return s;
  };
  SIZE.heritage2Kiln=[132,92,92];

  // 공예 통(한지 지통·염색 통·방짜 모루)
  ART.heritage2Vat=(w,d,h,o)=>{
    const wood=["#d8b384","#b68a58","#8c653a"], darkWood=["#a57d52","#825e39","#5e4226"];
    if(o.mode==="anvil"){
      const flat=o.flat??.4, r=14+flat*20, th=Math.max(4,16-flat*11);
      const mc=o.hot?["#ffd875","#f09336","#c25b1d"]:PAL.brass;
      let s=cyl(w/2,d/2,0,Math.min(w,d)*.36,h*.52,darkWood);
      s+=cube(w*.2,d*.22,h*.52,w*.6,d*.56,h*.2,MAT.navy);
      s+=cyl(w/2,d/2,h*.72,r,th,mc);
      if(o.hammer){
        s+=cube(w*.58,d*.36,h*.82,24,14,13,MAT.steel)+line([[w*.7,d*.43,h*.9],[w*.95,d*.85,h*1.12]],"#8c653a",4.2);
      }
      return s;
    }
    if(o.mode==="dye"){
      const r=Math.min(w,d)*.44, liq=o.liq||"#2b588c";
      let s=cyl(w/2,d/2,0,r,h*.82,darkWood)+disc(w/2,d/2,h*.82,r*.84,liq,NOL);
      if(o.cloth){
        s+=pg([[w*.24,d*.65,h*.84],[w*.54,d*.82,h*.84],[w*.54,d*.95,h*.28],[w*.24,d*.78,h*.28]],o.cloth);
      }
      return s;
    }
    // 기본: 한지 지통과 대나무 발
    let s=cube(0,0,0,w,d,h*.84,wood)+onT(7,7,w-14,d-14,h*.84,o.liq||"#efe8d8");
    const fn=o.fibers??5;
    for(let i=0;i<fn;i++){
      const fx=14+((i*29)%Math.max(10,w-34)), fy=14+((i*23)%Math.max(10,d-34));
      s+=line([[fx,fy,h*.85],[fx+14,fy+(i%2?5:-4),h*.85]],"#cbbca4",1.7);
    }
    if(o.screen){
      const sz=o.screen>1?h*1.08:h*.88;
      s+=cube(10,12,sz,w-20,d-24,5,["#e8cfa0","#cfa96d","#a68148"]);
      s+=onT(14,16,w-28,d-32,sz+5,o.screen>1?"#faf6ed":"#e3c993");
      for(let i=1;i<=4;i++) s+=line([[15,16+(d-32)*i/5,sz+5.2],[w-15,16+(d-32)*i/5,sz+5.2]],"rgba(120,90,45,.38)",1.1);
    }
    return s;
  };
  SIZE.heritage2Vat=[112,92,74];
})();

/* ═════════ 1. 고려청자의 푸른빛 ═════════ */
const CELADON=(()=>{
  const STG=["1. 흙 빚기","2. 초벌구이","3. 유약 바르기","4. 재벌구이"];
  const GLOW=[[700,"어두운 빨강","#9e2a1c",.2],[850,"밝은 빨강","#cf421f",.35],[1000,"주황빛","#eb7a24",.55],[1150,"밝은 노랑","#f7be42",.78],[1250,"눈부신 노랑","#fff1a8",.95],[1300,"하얀 노랑","#fffbe0",1]];
  const COOL=[["문 닫고",.065],["조금 열고",.14],["바로 열기",.35]];
  const coolT=(m,h)=>25+1225*Math.exp(-COOL[m][1]*h), safeH=m=>Math.ceil(Math.log(1225/55)/COOL[m][1]);
  return {id:"celadon",title:"고려청자의 푸른빛",sub:"흙과 유약, 가마 속 불과 공기가 만나 비색을 만들어요.",legend:EX,key:"고려청자 비색 환원염 산화염 가마 온도 초벌 재벌 강진 부안",
    init:()=>({step:0,stg:0,temp:1250,air:1,fe:2,gi:4,cm:0,hr:24}),
    goals:[["흙-유약-불의 순서",0],["가마 온도와 유약 녹기",1],["공기 양이 바꾸는 색",2],["불빛으로 온도 읽기",4],["천천히 식히는 까닭",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지금 차례",STG[S.stg],1],["모두","4단계",0]];
      if(s===1) return [["가마 온도(예시)",num(S.temp)+"℃",1],["유약 상태",S.temp<1100?"덜 녹음":S.temp<1250?"녹는 중":S.temp<=1300?"맑은 비색":"흐르고 주저앉음",1]];
      if(s===2) return [["가마 공기",S.air?"적음 (환원염)":"넉넉 (산화염)",1],["철 성분",S.fe.toFixed(1)+"%",0]];
      if(s===3) return [["대표 빛깔","비색 (푸른 옥빛)",1]];
      if(s===4) return [["불빛 색",GLOW[S.gi][1],1],["어림 온도",num(GLOW[S.gi][0])+"℃",0]];
      if(s===5){ const t=coolT(S.cm,S.hr); return [["지금 온도",num(t)+"℃",1],["안전 개봉",safeH(S.cm)+"시간 뒤",0]]; }
      return [["대표 가마터","강진 · 부안",1],["운반 길","바닷길",0]];
    },
    steps:[
      {n:"빚고 굽기",k:"직접 해보기",h:"흙이 청자가 되는 차례를 따라가요",
       b:`<p>청자는 한 번에 완성되지 않아요. <b>흙 → 초벌 → 유약 → 재벌</b> 네 차례를 거쳐야 단단하고 맑은 빛이 나요.</p>`,
       c:S=>ctl(picks("차례 고르기","stg",STG,S.stg))+`<p>${["물레로 흙을 돌려 그릇 모양을 빚고 그늘에서 천천히 말려요.","낮은 불에 한 번 구워(초벌) 유약을 발라도 무너지지 않게 해요.","철분이 든 잿물 유약 통에 담가 얇고 고른 옷을 입혀요.","높은 불의 가마에서 다시 구워(재벌) 푸른 유리빛을 띄워요."][S.stg]}</p>`,
       r:`흙을 다루고 유약을 입혀 불로 완성하는 흐름이 도자기 기술의 뼈대예요.`,
       scene:S=>{
         const a=part("heritage2Pot","clay",-270,0,{kind:"celadon",pal:S.stg>=1?"bisque":"clay",w:72,d:72,h:82});
         const b=part("heritage2Vat","glz",-90,0,{mode:"dye",liq:"#8da69a",cloth:S.stg===2?"#c7d9cf":0,w:96,d:82,h:64});
         const k=part("heritage2Kiln","kln",95,0,{heat:S.stg===1?.45:S.stg===3?.95:.1,smoke:S.stg===1||S.stg===3?1:0,air:"red"});
         const f=part("heritage2Pot","fin",285,0,{kind:"celadon",pal:S.stg===3?"jade":"bisque",glaze:S.stg===3?1:0,w:78,d:78,h:90});
         return {B:[a,b,k,f],L:[under(a,S.stg?"초벌 흙":"생흙",{tone:S.stg<2?"sun":"mute"}),above(b,"유약 입히기",{tone:S.stg===2?"sun":"mute"}),under(k,"가마 불",{tone:S.stg===1||S.stg===3?"sun":"mute"}),above(f,S.stg===3?"완성 청자":"구워질 그릇",{tone:S.stg===3?"ok":"mute"})],W:[{...link(a,b),flow:S.stg>=1?go2(1.6):null},{...link(b,k),flow:S.stg>=2?go2(1.6,"acc"):null},{...link(k,f),flow:S.stg>=3?go2(1.5,"green"):null}]};
       }},
      {n:"가마 온도",k:"직접 해보기",h:"약 1,250~1,300℃ 안팎의 높은 불",
       b:`<p>청자 유약이 유리처럼 맑게 녹으려면 아주 높은 열이 필요해요. 여기 온도는 이해를 돕는 <b>예시 값</b>이에요.</p>`,
       c:S=>ctl(range("가마 온도 (예시 값)","temp",S.temp,800,1350,50,num(S.temp)+"℃","800℃","1,350℃"))+`<p>${S.temp<1100?"유약이 아직 녹지 않아 거칠고 물이 스며들어요.":S.temp<1250?"유약이 녹기 시작하지만 투명한 푸른빛이 덜 살아나요.":S.temp<=1300?"<b>약 1,250~1,300℃ 안팎</b>에서 유약이 고르게 녹아 맑은 비색이 나요.":"너무 뜨거워 유약이 흘러내리고 그릇이 주저앉기 쉬워요."}</p>`,
       r:`옛 가마는 자리에 따라 온도 차가 커서, 도공은 그릇을 놓는 위치까지 세심하게 골랐어요.`,
       scene:S=>{
         const ht=(S.temp-800)/550, pal=S.temp<1100?"bisque":S.temp<1250?"jadeL":S.temp<=1300?"jade":"jadeD";
         const k=part("heritage2Kiln","kln",-165,0,{heat:ht,smoke:ht>.3?1:0,air:"red"});
         const p=part("heritage2Pot","fin",75,0,{kind:"celadon",pal,glaze:S.temp>=1200?1:0,slump:S.temp>1300?1:0,h:S.temp>1300?80:96});
         const bar=part("bar","tb",255,0,{h:18+ht*135,m:S.temp>1300?"bad":S.temp>=1250?"green":"sun",grow:1});
         return {B:[k,p,bar],L:[under(k,"가마"),above(p,S.temp<1100?"덜 녹은 유약":S.temp<1250?"녹는 중":S.temp<=1300?"맑은 비색":"과열로 변형",{tone:S.temp>1300?"bad":S.temp>=1250?"ok":"sun"}),under(bar,num(S.temp)+"℃")],W:[{...link(k,p),flow:go2(1.4,S.temp>1300?"bad":"sun")}],V:[[255,0,170]]};
       }},
      {n:"공기와 색",k:"직접 해보기",h:"철 성분과 공기가 빛깔을 바꿔요",
       b:`<p>유약 속 작은 <b>철 성분</b>이 불 속 공기 양을 만나면 색이 갈려요. 같은 흙과 유약으로 두 조건을 비교해 봐요.</p>`,
       c:S=>ctl(picks("가마 속 공기","air",["공기 넉넉","공기 줄임"],S.air)+range("유약 속 철 성분","fe",S.fe,1,3,.5,S.fe.toFixed(1)+"%","적게","많게"))+`<p>${S.air?`공기를 줄이면 불꽃이 유약 속 산소를 빼앗아 <b>${S.fe<1.8?"옅은 옥빛":S.fe<2.6?"맑은 비색":"짙은 청록빛"}</b>이 돼요.`:`공기가 넉넉하면 철이 산소와 결합해 <b>${S.fe<2?"누런빛":"갈색빛"}</b>으로 구워져요.`}</p>`,
       r:`공기를 줄여 굽는 불을 환원염, 넉넉히 넣어 굽는 불을 산화염이라고 해요.`,
       scene:S=>{
         const pal=S.air?(S.fe<1.8?"jadeL":S.fe<2.6?"jade":"jadeD"):(S.fe<2?"yellow":"brown");
         const k=part("heritage2Kiln","kln",-150,0,{heat:.92,smoke:1,air:S.air?"red":"ox"});
         const p=part("heritage2Pot","fin",145,0,{kind:"celadon",pal,glaze:1,w:92,d:92,h:106});
         return {B:[k,p],L:[above(k,S.air?"공기 구멍 좁힘":"공기 구멍 열림",{tone:S.air?"ok":"sun"}),under(k,S.air?"환원염":"산화염"),above(p,S.air?"푸른 청자빛":"누런·갈색빛",{tone:S.air?"ok":"bad"})],W:[{...link(k,p),flow:go2(1.5,S.air?"acc":"sun")}]};
       }},
      {n:"비색",k:"개념",h:"옥빛을 닮은 고려청자의 비색",
       b:`<p>고려청자의 맑고 은은한 푸른빛을 <b>비색(翡色)</b>이라 불렀어요. 적당한 유약 두께와 아주 작은 기포가 빛을 부드럽게 흩어 깊이 있는 색이 나요.</p>`,
       r:`오늘날 공장에서 전기·가스 가마로 도자기를 정밀하게 굽는 공정은 ‘만들기와 공장’ 앱에서도 이어서 볼 수 있어요.`,
       scene:()=>{
         const a=part("heritage2Pot","p0",-220,0,{kind:"celadon",pal:"clay",w:80,d:80,h:92});
         const b=part("heritage2Pot","p1",0,0,{kind:"celadon",pal:"yellow",glaze:1,w:80,d:80,h:92});
         const c=part("heritage2Pot","p2",220,0,{kind:"celadon",pal:"jade",glaze:1,w:88,d:88,h:102});
         return {B:[a,b,c],L:[under(a,"굽기 전 흙"),above(b,"산화염 (누런빛)"),under(c,"환원염 비색",{tone:"ok"})],W:[link(a,b),link(b,c)]};
       }},
      {n:"불빛 읽기",k:"직접 해보기",h:"온도계 없이 불 색으로 가늠해요",
       b:`<p>옛 도공은 온도계 대신 가마 구멍의 <b>불빛 색</b>을 보고 온도를 읽었어요. 슬라이더를 옮겨 청자 굽는 불빛을 찾아봐요.</p>`,
       c:S=>{ const g=GLOW[S.gi]; return ctl(range("불빛 단계","gi",S.gi,0,5,1,`${g[1]} (${num(g[0])}℃)`,"700℃","1,300℃"))+`<p>${S.gi<3?"아직 붉거나 주황빛이에요. 초벌이나 낮은 불 단계예요.":S.gi===3?"노란빛이 밝아졌어요. 조금 더 올려야 유약이 고르게 녹아요.":"<b>눈부신 밝은 노랑</b>이에요. 청자 유약이 맑게 녹는 무렵이에요."}</p>`; },
       r:`물체는 뜨거울수록 빨강→주황→노랑→흰빛으로 색이 바뀌어요. 별의 표면 온도를 읽는 원리와도 같아요.`,
       scene:S=>{
         const g=GLOW[S.gi], u=part("person","pt",-250,15,{m:"acc",h:64}), k=part("heritage2Kiln","kln",-10,0,{heat:g[3],smoke:1,air:"red"});
         const sw=part("bar","sw",235,0,{w:72,d:62,h:34+S.gi*24,m:S.gi<2?"bad":S.gi<4?"sun":"acc",grow:1});
         return {B:[u,k,sw],L:[under(u,"도공의 눈"),above(k,g[1],{tone:S.gi>=4?"ok":"sun"}),under(sw,num(g[0])+"℃")],W:[{...link(u,k),arrow:1},{...link(k,sw),flow:go2(1.5,"sun")}],V:[[235,0,170]]};
       }},
      {n:"식는 시간",k:"직접 해보기",h:"급하게 열면 그릇에 금이 가요",legend:SIM,
       b:`<p>1,250℃ 가마가 안전한 <b>80℃ 이하</b>로 식을 때까지 기다려요. 급히 식히면 흙과 유약이 다르게 줄어 깨져요.</p>`,
       c:S=>{
         const t=coolT(S.cm,S.hr), ok=t<=80&&S.cm<2;
         return ctl(picks("식히는 방법","cm",COOL.map(c=>c[0]),S.cm)+range("지난 시간","hr",S.hr,0,48,4,S.hr+"시간","0시간","48시간"))+`<p>지금 가마는 약 <b>${num(t)}℃</b>예요. ${S.cm===2?"문을 너무 빨리 열어 온도 차로 그릇에 <b>금이 갔어요.</b>":ok?"충분히 식어 안전하게 꺼낼 수 있어요.":`안전 온도까지 약 <b>${safeH(S.cm)}시간</b>쯤 걸려요.`}</p>`;
       },
       r:`바깥 온도와의 차이에 비례해 식는다고 본 모형(뉴턴의 냉각 법칙)으로 계산했어요.`,
       scene:S=>{
         const t=coolT(S.cm,S.hr), ht=Math.max(0,(t-25)/1225), bad=S.cm===2&&S.hr>0;
         const k=part("heritage2Kiln","kln",-200,0,{heat:ht,smoke:ht>.4?1:0});
         const ck=part("clock","ck",-20,-130,{t:S.hr/48,w:72,d:72,h:84});
         const p=part("heritage2Pot","fin",60,20,{kind:"celadon",pal:"jade",glaze:1,crack:bad?1:0});
         const b=part("bar","tb",245,0,{h:8+ht*145,m:bad?"bad":t<=80?"green":"sun",grow:1});
         return {B:[k,ck,p,b],L:[under(k,"식는 가마"),above(ck,S.hr+"시간 경과",{tone:"mute"}),under(p,bad?"급랭으로 균열":t<=80?"안전 개봉":"아직 뜨거움",{tone:bad?"bad":t<=80?"ok":"sun"}),above(b,num(t)+"℃")],V:[[245,0,175]]};
       }},
      {n:"강진과 부안",k:"개념",h:"흙과 숲, 바닷길이 만나는 가마터",
       b:`<p>고려청자의 대표 산지인 <b>전남 강진</b>과 <b>전북 부안</b>은 좋은 흙과 땔감 숲, 그릇을 실어 나를 바닷길을 모두 갖췄어요.</p>`,
       r:`깨지기 쉬운 도자기는 육로보다 배로 나르는 편이 안전해서, 해안가 가마터가 크게 번성했어요.`,
       scene:()=>{
         const m1=part("pack","clay",-270,-95,{w:58,d:52,h:42,m:"card"}), m2=part("bar","wood",-270,95,{w:58,d:52,h:62,m:"green"});
         const k=part("heritage2Kiln","kln",-20,0,{heat:.85,smoke:1,air:"red"});
         const p=part("heritage2Pot","fin",165,-85,{kind:"celadon",pal:"jade",glaze:1,w:74,d:74,h:84});
         const sea=part("pad","sea",215,95,{w:150,d:96,h:12,m:"teal",text:"바닷길"});
         return {B:[m1,m2,k,p,sea],L:[above(m1,"좋은 흙"),under(m2,"땔감 숲"),above(k,"강진·부안 가마"),above(p,"청자 완성",{tone:"ok"}),under(sea,"배로 개경 운반")],W:[{...link(m1,k,{at:-155}),flow:go2(1.8)},{...link(m2,k,{at:-155}),flow:go2(1.8,"green")},{...link(k,sea,{at:85}),flow:go2(1.6,"acc")}]};
       }}
    ]};
})();

/* ═════════ 2. 상감: 무늬를 박아 넣어요 ═════════ */
const SANGGAM=(()=>{
  const STG=["1. 홈 파기","2. 흙 채우기","3. 겉면 깎기","4. 유약·굽기"];
  const CLAY=["백토","자토","백토+자토"];
  return {id:"sanggam",title:"상감: 무늬를 박아 넣어요",sub:"그릇 표면을 파내고 다른 색 흙을 채워 선명한 무늬를 만들어요.",legend:EX,key:"상감 청자 백토 자토 운학문 구름 학 인화문 도장 나전 은입사",
    init:()=>({step:0,stg:0,cl:0,fired:1,cld:1,crn:1,dep:1.2,wid:1.5,cnt:12,mth:1}),
    goals:[["파고 채우는 순서",0],["백토와 자토의 색 변화",1],["구름과 학 무늬 채우기",2],["알맞은 깊이와 폭",3],["도장 찍기로 시간 줄이기",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지금 단계",STG[S.stg],1]];
      if(s===1) return [["채운 흙",CLAY[S.cl],0],["나오는 색",!S.fired?["흰빛","붉은빛","흰빛·붉은빛"][S.cl]:["선명한 흰색","진한 검정","흰색·검정"][S.cl],1]];
      if(s===2) return [["구름",["없음","흰색","검정"][S.cld],0],["학",["없음","흰색·검정","검정"][S.crn],1]];
      if(s===3){ const rem=5-S.dep; return [["새김 깊이",S.dep.toFixed(1)+"mm",1],["남은 벽 두께",rem.toFixed(1)+"mm",rem<3.2?1:0]]; }
      if(s===4){ const tm=S.mth?S.cnt*.3:S.cnt*3; return [["꽃 무늬",S.cnt+"개",0],["예상 시간",num1(tm)+"분",1]]; }
      if(s===5) return [["알맞은 상태","반건조 흙",1]];
      return [["같은 원리","도자기 · 나무 · 금속",1]];
    },
    steps:[
      {n:"파고 채우기",k:"직접 해보기",h:"새기고 채운 뒤 겉을 깎아 내요",
       b:`<p>반쯤 마른 그릇에 무늬를 파내고 다른 색 흙을 메워 넣는 기법이 <b>상감</b>이에요. 차례를 눌러 변화를 보세요.</p>`,
       c:S=>ctl(picks("상감 차례","stg",STG,S.stg))+`<p>${["반건조 그릇 표면에 칼로 무늬 홈을 파내요.","파낸 홈에 흰 흙이나 붉은 흙을 넉넉히 채워 넣어요.","홈 밖으로 넘친 흙을 깎아 내 무늬 윤곽만 깔끔히 남겨요.","유약을 바르고 가마에 구우면 유약 아래 무늬가 선명히 비쳐요."][S.stg]}</p>`,
       r:`붓으로 그린 무늬보다 잘 번지지 않고, 가마를 거친 뒤에도 또렷하게 남아요.`,
       scene:S=>{
         const inl=["cut","fill","both","both"][S.stg], pal=S.stg===3?"jade":"clay";
         const p=part("heritage2Pot","pot",-110,0,{kind:"celadon",pal,glaze:S.stg===3?1:0,inlay:inl,w:92,d:92,h:106});
         const g=part("heritage2Vat","glz",85,-95,{mode:"dye",liq:"#8da69a",w:88,d:74,h:58});
         const k=part("heritage2Kiln","kln",175,85,{heat:S.stg===3?.92:.12,smoke:S.stg===3?1:0,air:"red"});
         return {B:[p,g,k],L:[above(p,STG[S.stg],{tone:S.stg===3?"ok":"sun"}),above(g,"유약",{tone:S.stg===3?"ok":"mute"}),under(k,"가마 불",{tone:S.stg===3?"sun":"mute"})],W:[{...link(p,g,{at:-10}),flow:S.stg>=2?go2(1.6):null},{...link(g,k,{turn:"x"}),flow:S.stg===3?go2(1.5,"acc"):null}]};
       }},
      {n:"두 가지 흙",k:"직접 해보기",h:"흰 흙과 붉은 흙이 구우면 달라져요",
       b:`<p>홈에 채우는 <b>백토</b>(흰 흙)와 <b>자토</b>(붉은 흙)는 가마 불을 만나면 선명한 흰색과 검은색으로 대비돼요.</p>`,
       c:S=>ctl(picks("채울 흙","cl",CLAY,S.cl)+picks("상태","fired",["굽기 전","구운 뒤"],S.fired))+`<p>${S.fired?["철이 적은 백토는 구운 뒤에도 <b>하얗게</b> 빛나요.","철이 많은 자토는 환원염 가마를 지나며 <b>검은빛</b>으로 바뀌어요.","백토와 자토를 함께 쓰면 흑백 그림처럼 입체감이 살아요."][S.cl]:"굽기 전에는 바탕 흙과 색 차이가 덜 뚜렷해요. ‘구운 뒤’를 눌러 보세요."}</p>`,
       r:`검은색을 내려고 먹물을 칠한 게 아니라, 철분이 많은 흙이 불에서 색이 바뀐 거예요.`,
       scene:S=>{
         const c1=S.cl===1?(S.fired?"#23211e":"#a84a36"):"#f7f4ec";
         const c2=S.cl===0?"#f7f4ec":(S.fired?"#23211e":"#a84a36");
         const wClay=part("pack","wc",-260,-85,{w:58,d:50,h:38,m:"white",text:"백토"}), rClay=part("pack","rc",-260,85,{w:58,d:50,h:38,m:"bad",text:"자토"});
         const k=part("heritage2Kiln","kln",-55,0,{heat:S.fired?.9:.08,smoke:S.fired?1:0,air:"red"});
         const p=part("heritage2Pot","pot",185,0,{kind:"celadon",pal:S.fired?"jade":"clay",glaze:S.fired?1:0,inlay:"both",inlayCol:c1,inlayCol2:c2,w:92,d:92,h:106});
         return {B:[wClay,rClay,k,p],L:[above(wClay,"백토",{tone:S.cl!==1?"sun":"mute"}),under(rClay,"자토",{tone:S.cl!==0?"sun":"mute"}),under(k,S.fired?"가마 통과":"굽기 전"),above(p,S.fired?["흰 무늬","검은 무늬","흰·검은 무늬"][S.cl]:"굽기 전 상태",{tone:S.fired?"ok":"mute"})],W:[{...link(wClay,k,{at:-165}),flow:S.cl!==1?go2(1.6):null},{...link(rClay,k,{at:-165}),flow:S.cl!==0?go2(1.6,"bad"):null},{...link(k,p),flow:S.fired?go2(1.5,"green"):null}]};
       }},
      {n:"구름과 학",k:"직접 해보기",h:"운학문 무늬를 직접 채워 봐요",
       b:`<p>고려 상감청자에서 가장 사랑받은 무늬는 <b>구름과 학(운학문)</b>이에요. 흰 흙과 검은 흙을 골라 채워 보세요.</p>`,
       c:S=>ctl(picks("구름 무늬","cld",["없음","백토","자토"],S.cld)+picks("학 무늬","crn",["없음","백토+자토","자토만"],S.crn))+`<p>${S.cld===1&&S.crn===1?"푸른 비색 바탕에 <b>흰 구름과 흰 학, 검은 부리·다리</b>가 어우러진 대표 조합이에요.":!S.cld&&!S.crn?"무늬를 하나 이상 골라 채워 보세요.":"흙 색을 바꾸면 같은 구름과 학도 전혀 다른 분위기가 나요."}</p>`,
       r:`구름과 학은 오래 살고 평안하기를 바라는 뜻을 담아 왕실과 귀족 그릇에 즐겨 새겼어요.`,
       scene:S=>{
         const inl=S.cld&&S.crn?"both":S.cld?"cloud":S.crn?"crane":0;
         const c1=S.cld===2||(S.cld===0&&S.crn===2)?"#23211e":"#f7f4ec";
         const c2=S.crn===1||S.crn===2?"#23211e":"#f7f4ec";
         const p=part("heritage2Pot","pot",0,0,{kind:"celadon",pal:"jade",glaze:1,inlay:inl,inlayCol:c1,inlayCol2:c2,w:110,d:110,h:126});
         const b1=part("pack","b1",-230,-60,{w:54,d:46,h:36,m:"white",text:"백토"}), b2=part("pack","b2",-230,80,{w:54,d:46,h:36,m:"bad",text:"자토"});
         return {B:[b1,b2,p],L:[above(b1,"흰 무늬 재료"),under(b2,"검은 무늬 재료"),above(p,S.cld===1&&S.crn===1?"고려 운학문 완성!":inl?"상감 무늬 적용":"무늬 비어 있음",{tone:S.cld===1&&S.crn===1?"ok":"sun"})],W:[{...link(b1,p,{at:-135}),flow:S.cld===1||S.crn===1?go2(1.5):null},{...link(b2,p,{at:-135}),flow:S.cld===2||S.crn>=1?go2(1.5,"bad"):null}]};
       }},
      {n:"깊이와 폭",k:"직접 해보기",h:"홈이 너무 얕거나 깊으면 안 돼요",legend:SIM,
       b:`<p>그릇 벽 두께가 <b>5mm</b>(예시 값)일 때, 새기는 깊이와 폭을 조절해 보세요. 단면적과 남은 벽을 바로 계산해요.</p>`,
       c:S=>{
         const rem=5-S.dep, area=S.dep*S.wid, st=S.dep<.6?0:S.dep<=1.6?1:2;
         return ctl(range("새김 깊이","dep",S.dep,.3,3,.3,S.dep.toFixed(1)+"mm","0.3mm","3.0mm")+range("무늬 폭","wid",S.wid,.5,3,.5,S.wid.toFixed(1)+"mm","0.5mm","3.0mm"))+`<p>홈 단면적 <b>${area.toFixed(2)}mm²</b>, 남은 벽 <b>${rem.toFixed(1)}mm</b>. ${["너무 얕아 겉을 깎을 때 무늬가 지워지기 쉬워요.","선명하게 남으면서도 벽이 튼튼한 알맞은 깊이예요.","벽이 얇아져 구울 때 <b>금이 가기 쉬워요.</b>"][st]}</p>`;
       },
       r:`실제 상감은 보통 1mm 안팎으로 얕고 고르게 파서 그릇의 강도를 지켜요.`,
       scene:S=>{
         const st=S.dep<.6?0:S.dep<=1.6?1:2, rem=5-S.dep;
         const wBar=part("bar","wb",-190,0,{w:64,d:58,h:rem*28,m:st===2?"bad":"acc",grow:1});
         const dBar=part("bar","db",-45,0,{w:40+S.wid*14,d:58,h:S.dep*28,m:st===1?"green":"sun",grow:1});
         const p=part("heritage2Pot","pot",175,0,{kind:"celadon",pal:"jade",glaze:1,inlay:st===0?0:"line",crack:st===2?1:0,w:92,d:92,h:106});
         return {B:[wBar,dBar,p],L:[above(wBar,`남은 벽 ${rem.toFixed(1)}mm`,{tone:st===2?"bad":"mute"}),under(dBar,`홈 ${S.dep.toFixed(1)}×${S.wid.toFixed(1)}mm`),above(p,["지워짐 위험","선명하고 튼튼","균열 위험"][st],{tone:["sun","ok","bad"][st]})],V:[[-190,0,170]]};
       }},
      {n:"도장 찍기",k:"직접 해보기",h:"틀로 꾹 눌러 빠르게 새겨요",
       b:`<p>작은 국화 무늬를 일일이 칼로 파면 오래 걸려요. 도장처럼 틀을 만들어 꾹 찍는 <b>인화 기법</b>을 썼어요.</p>`,
       c:S=>{
         const tHand=S.cnt*3, tStamp=S.cnt*.3;
         return ctl(range("국화 무늬 개수","cnt",S.cnt,4,24,4,S.cnt+"개","4개","24개")+picks("새기는 방법","mth",["칼로 파기","도장 찍기"],S.mth))+`<p>칼로 파면 <b>${num1(tHand)}분</b>, 도장으로 찍으면 <b>${num1(tStamp)}분</b>(예시 값)이에요. ${S.mth?"같은 무늬를 10배 빠르게 고르게 넣을 수 있어요.":"정성스럽지만 많은 그릇을 만들기엔 시간이 오래 걸려요."}</p>`;
       },
       r:`조선 초 분청사기에서는 이 도장 찍기(인화문)가 더욱 널리 퍼졌어요.`,
       scene:S=>{
         const mold=part("safe","md",-230,0,{icon:"star",m:S.mth?"sun":"off",w:72,d:62,h:72});
         const p=part("heritage2Pot","pot",-20,0,{kind:"celadon",pal:"jade",glaze:1,inlay:"stamp",w:90,d:90,h:102});
         const b1=part("bar","bh",150,-55,{w:54,d:48,h:10+S.cnt*5,m:S.mth?"steel":"bad",grow:1});
         const b2=part("bar","bs",250,55,{w:54,d:48,h:10+S.cnt*.5,m:S.mth?"green":"steel",grow:1});
         return {B:[mold,p,b1,b2],L:[under(mold,S.mth?"도장 틀 사용":"손 새김"),above(p,`국화 ${S.cnt}개`),above(b1,`손 ${num(S.cnt*3)}분`,{tone:S.mth?"mute":"bad"}),under(b2,`도장 ${num1(S.cnt*.3)}분`,{tone:S.mth?"ok":"mute"})],W:[{...link(mold,p),flow:S.mth?go2(1.1,"sun"):null}],V:[[150,-55,150]]};
       }},
      {n:"실패 줄이기",k:"개념",h:"마른 정도와 줄어드는 비율을 맞춰요",
       b:`<p>흙은 마르고 구워지면서 크기가 줄어들어요. 바탕 흙과 상감 흙이 <b>줄어드는 비율</b>이 다르면 무늬가 들뜨거나 틈이 벌어져요.</p><p>그래서 그릇이 가죽처럼 꾸덕한 <b>반건조 상태</b>일 때 새겨야 실패를 줄일 수 있어요.</p>`,
       r:`너무 젖으면 칼자국이 뭉개지고, 바싹 마르면 파내는 순간 그릇이 깨져 버려요.`,
       scene:()=>{
         const a=part("heritage2Pot","p0",-225,0,{kind:"celadon",pal:"clay",slump:1,w:76,d:76,h:84});
         const b=part("heritage2Pot","p1",0,0,{kind:"celadon",pal:"jade",glaze:1,inlay:"both",w:88,d:88,h:100});
         const c=part("heritage2Pot","p2",225,0,{kind:"celadon",pal:"bisque",crack:1,w:76,d:76,h:84});
         return {B:[a,b,c],L:[under(a,"너무 젖음 · 뭉개짐",{tone:"bad"}),above(b,"반건조 · 선명함",{tone:"ok"}),under(c,"너무 마름 · 깨짐",{tone:"bad"})]};
       }},
      {n:"다른 공예로",k:"개념",h:"나무와 금속에도 같은 생각을 썼어요",
       b:`<p>바탕을 파내고 다른 재료를 박아 넣는 아이디어는 도자기를 넘어 여러 전통 공예에 널리 쓰였어요.</p><p>나무에 자개를 박는 <b>나전칠기</b>, 청동과 쇠에 은실을 박는 <b>은입사</b>가 모두 같은 원리예요.</p>`,
       r:`재료는 흙·나무·금속으로 달라도, 서로 다른 빛깔을 깎아 맞추는 지혜는 하나로 이어져요.`,
       scene:()=>{
         const a=part("heritage2Pot","c1",-225,0,{kind:"celadon",pal:"jade",glaze:1,inlay:"both",w:84,d:84,h:96});
         const b=part("drawers","c2",0,0,{r:3,c:2,m:"navy",w:96,d:62,h:92});
         const c=part("heritage2Pot","c3",225,0,{kind:"bowl",pal:"bronze",inlay:"line",inlayCol:"#e8eef5",w:84,d:84,h:64});
         return {B:[a,b,c],L:[under(a,"상감 청자 (흙)"),above(b,"나전 목가구 (나무)"),under(c,"금속 입사 (쇠)")],W:[link(a,b),link(b,c)]};
       }}
    ]};
})();

/* ═════════ 3. 숨 쉬는 그릇 옹기 ═════════ */
const ONGGI=(()=>{
  const STG=["1. 흙 타래 쌓기","2. 잿물 바르기","3. 가마에 굽기"];
  const KIND=["옹기","밀폐 통","구멍 큰 토기"];
  const WTH=["맑은 낮","비 올 때","겨울"];
  return {id:"onggi",title:"숨 쉬는 그릇 옹기",sub:"눈에 안 보이는 작은 구멍이 공기는 통하게 하고 물은 막아 줘요.",legend:EX,key:"옹기 장독 숨쉬기 미세 기공 잿물 유약 발효 질그릇 오지그릇 장독대",
    init:()=>({step:0,stg:0,pore:6,kind:0,day:15,temp:1180,glz:1,tier:2,shp:0,wth:0,lid:0}),
    goals:[["잿물 유약과 굽기 순서",0],["공기와 물을 가르는 구멍",1],["장독 속 발효 원리",2],["온도와 그릇 종류",3],["장독대의 햇볕과 바람",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["지금 차례",STG[S.stg],1]];
      if(s===1){ const st=S.pore===0?"완전 밀폐":S.pore<=12?"공기 O · 물 X":S.pore<=24?"습기 조금 샘":"물이 줄줄 샘"; return [["구멍 크기(예시)",S.pore+"µm",1],["벽의 상태",st,1]]; }
      if(s===2) return [["그릇",KIND[S.kind],0],["발효 상태",S.kind===0?"안정적 발효":S.kind===1?"가스 쌓임":"물기 증발",1]];
      if(s===3) return [["가마 온도(예시)",num(S.temp)+"℃",1],["그릇 종류",!S.glz?"질그릇":S.temp<1100?"덜 구워짐":S.temp<=1200?"오지그릇(옹기)":"기공 막힘",1]];
      if(s===4) return [["쌓은 단 수",S.tier+"단",0],["아래 무게(예시)",(S.tier*15)+"kg",1]];
      if(s===5){ const ok=(S.wth===0&&S.lid===0)||(S.wth>0&&S.lid===1); return [["날씨",WTH[S.wth],0],["관리 상태",ok?"알맞아요":"주의해요",1]]; }
      return [["쓰임 비교","장기 발효 vs 가벼운 보관",1]];
    },
    steps:[
      {n:"잿물 유약",k:"직접 해보기",h:"흙과 나무 재로 자연 유약을 입혀요",
       b:`<p>옹기는 모래 알갱이가 섞인 흙을 길게 말아 쌓아 빚은 뒤, 나무 재와 부엽토를 섞은 <b>잿물 유약</b>을 발라 구워요.</p>`,
       c:S=>ctl(picks("만드는 차례","stg",STG,S.stg))+`<p>${["흙을 띠 모양으로 말아 쌓고 두드려 배부른 항아리 모양을 잡아요.","나무 재와 흙을 거른 잿물을 발라 자연스러운 갈색 옷을 입혀요.","높은 불에 구워 단단하면서도 숨구멍이 살아 있는 옹기를 완성해요."][S.stg]}</p>`,
       r:`천연 잿물 유약에는 납 같은 해로운 성분이 없어 음식을 오래 담기 좋아요.`,
       scene:S=>{
         const a=part("heritage2Pot","raw",-255,0,{kind:"onggi",pal:"clay",w:76,d:76,h:88});
         const v=part("heritage2Vat","ash",-75,0,{mode:"dye",liq:"#6e4e35",cloth:S.stg===1?"#8c6244":0,w:96,d:82,h:64});
         const k=part("heritage2Kiln","kln",105,0,{heat:S.stg===2?.85:.1,smoke:S.stg===2?1:0});
         const f=part("heritage2Pot","og",280,0,{kind:"onggi",pal:S.stg===2?"brown":"clay",glaze:S.stg===2?1:0,pores:S.stg===2?1:0,w:80,d:80,h:92});
         return {B:[a,v,k,f],L:[under(a,"흙 빚기",{tone:S.stg===0?"sun":"mute"}),above(v,"잿물 유약",{tone:S.stg===1?"sun":"mute"}),under(k,"가마 불",{tone:S.stg===2?"sun":"mute"}),above(f,"숨 쉬는 옹기",{tone:S.stg===2?"ok":"mute"})],W:[{...link(a,v),flow:S.stg>=1?go2(1.6):null},{...link(v,k),flow:S.stg>=2?go2(1.6,"acc"):null},{...link(k,f),flow:S.stg>=2?go2(1.5,"green"):null}]};
       }},
      {n:"숨 쉬는 구멍",k:"직접 해보기",h:"공기는 지나가고 물은 못 나가요",legend:SIM,
       b:`<p>옹기 벽에는 머리카락보다 가는 <b>미세 구멍</b>이 있어요. 구멍 크기를 바꿔 공기와 물이 어떻게 되는지 보세요.</p>`,
       c:S=>{
         const st=S.pore===0?0:S.pore<=12?1:S.pore<=24?2:3;
         return ctl(range("구멍 지름 (예시 값)","pore",S.pore,0,40,2,S.pore+"µm","0 (막힘)","40µm (큼)"))+`<p>${["구멍이 전혀 없어요. 물은 안 새지만 <b>공기도 통하지 않아</b> 숨을 못 쉬어요.","<b>공기 분자는 오가고, 물방울은 표면장력에 막혀</b> 새지 않는 옹기 구간이에요.","구멍이 조금 커서 겉면이 축축하게 젖기 시작해요.","구멍이 너무 커서 <b>물이 밖으로 새어 나와요.</b>"][st]}</p>`;
       },
       r:`물 분자끼리 서로 끌어당기는 힘(표면장력) 때문에 아주 좁은 틈은 물방울이 지나가기 어려워요.`,
       scene:S=>{
         const st=S.pore===0?0:S.pore<=12?1:S.pore<=24?2:3;
         const p=part("heritage2Pot","og",-190,0,{kind:"onggi",pal:"brown",glaze:1,pores:S.pore===0?0:S.pore>12?2:1,w:92,d:92,h:106});
         const gap=Math.min(54,S.pore*1.2), w1=part("bar","w1",20,-55-gap/2,{w:36,d:76,h:84,m:"card"}), w2=part("bar","w2",20,55+gap/2,{w:36,d:76,h:84,m:"card"});
         const air=part("pack","air",215,-70,{w:46,d:40,h:32,m:S.pore>0?"acc":"off",text:"공기"});
         const wat=part("pack","wat",215,75,{w:54,d:46,h:38,m:st>=2?"bad":"green",text:"물"});
         return {B:[p,w1,w2,air,wat],L:[under(p,"옹기 벽"),above(air,S.pore>0?"공기 통과":"공기 막힘",{tone:S.pore>0?"ok":"bad"}),under(wat,st>=2?"물이 샘":"물 막힘",{tone:st>=2?"bad":"ok"})],W:[{...link(p,air,{at:20}),tone:S.pore>0?"road":"cut",flow:S.pore>0?go2(1.5,"acc"):null},{...link(p,wat,{at:20}),tone:st>=2?"road":"cut",flow:st>=2?go2(1.4,"bad"):null}]};
       }},
      {n:"발효 돕기",k:"직접 해보기",h:"장독 속 발효가 잘되는 까닭",
       b:`<p>된장과 김치가 익을 때는 미생물이 숨 쉬며 가스를 내요. 그릇에 따라 <b>발효 상태</b>가 어떻게 다른지 보세요.</p>`,
       c:S=>ctl(picks("그릇 고르기","kind",KIND,S.kind)+range("지난 날수","day",S.day,5,30,5,S.day+"일","5일","30일"))+`<p>${["미세 구멍으로 가스가 조금씩 빠지고 습도가 맞춰져 <b>구수하게 잘 익어요.</b>","가스가 빠지지 못해 압력이 차고 윗면에 <b>물방울이 맺히기</b> 쉬워요.","구멍이 커서 수분이 너무 빨리 날아가 장이 <b>쉽게 말라 버려요.</b>"][S.kind]}</p>`,
       r:`발효 음식의 미생물은 온도와 습도, 공기 흐름이 고르게 유지될 때 가장 안정적으로 자라요.`,
       scene:S=>{
         const pal=["brown","plastic","bisque"][S.kind], score=S.kind===0?75+S.day*.8:S.kind===1?52-S.day*.6:48-S.day*.7;
         const p=part("heritage2Pot","og",-145,0,{kind:"onggi",pal,glaze:S.kind<2?1:0,pores:S.kind===0?1:S.kind===2?2:0,lid:1,w:96,d:96,h:110});
         const b=part("bar","fb",145,0,{w:74,d:64,h:Math.max(16,score*1.4),m:S.kind===0?"green":S.kind===1?"sun":"bad",grow:1});
         return {B:[p,b],L:[under(p,KIND[S.kind]),above(b,S.kind===0?"고른 발효":S.kind===1?"가스·물기 정체":"수분 손실",{tone:S.kind===0?"ok":S.kind===1?"sun":"bad"})],W:[{...link(p,b),flow:S.kind===0?go2(1.6,"green"):null}],V:[[145,0,175]]};
       }},
      {n:"높은 불",k:"직접 해보기",h:"온도와 유약이 그릇을 갈라요",
       b:`<p>유약 없이 낮은 불에 구운 <b>질그릇</b>과, 잿물 유약을 발라 약 1,150~1,200℃ 안팎(예시 값)에 구운 <b>오지그릇</b>을 비교해요.</p>`,
       c:S=>ctl(picks("유약","glz",["없음 (질그릇)","잿물 (오지그릇)"],S.glz)+range("가마 온도 (예시 값)","temp",S.temp,800,1260,60,num(S.temp)+"℃","800℃","1,260℃"))+`<p>${!S.glz?"유약이 없어 표면이 거칠고 물이 잘 스며들어요. 곡식 보관 등에 썼어요.":S.temp<1100?"잿물이 아직 덜 녹아 벽이 약하고 물이 배어 나올 수 있어요.":S.temp<=1200?"<b>숨구멍을 남기면서도 단단한</b> 오지그릇(옹기)이 완성돼요.":"너무 뜨거워 유약이 유리처럼 녹아 숨구멍이 줄어들어요."}</p>`,
       r:`옹기는 질그릇과 오지그릇을 함께 부르는 말이지만, 장독으로 널리 쓰이는 것은 주로 오지그릇이에요.`,
       scene:S=>{
         const ht=(S.temp-800)/460, pal=!S.glz?"bisque":S.temp<1100?"clay":S.temp<=1200?"brown":"darkBrown";
         const k=part("heritage2Kiln","kln",-155,0,{heat:ht,smoke:ht>.25?1:0});
         const p=part("heritage2Pot","og",145,0,{kind:"onggi",pal,glaze:S.glz&&S.temp>=1100?1:0,pores:!S.glz?2:S.temp<=1200?1:0,w:92,d:92,h:106});
         return {B:[k,p],L:[under(k,num(S.temp)+"℃"),above(p,!S.glz?"질그릇":S.temp<1100?"덜 구워짐":S.temp<=1200?"오지그릇 완성":"기공 줄어듦",{tone:S.glz&&S.temp>=1100&&S.temp<=1200?"ok":"sun"})],W:[{...link(k,p),flow:go2(1.5)}]};
       }},
      {n:"옹기 쌓기",k:"직접 해보기",h:"배부른 곡선이 무게를 나눠 받아요",
       b:`<p>옹기는 아치처럼 둥글게 휘어 있어 위에서 누르는 힘을 옆으로 고르게 흩어 보내요. 단 수를 늘려 보세요.</p>`,
       c:S=>{
         const wt=S.tier*15, bad=S.shp===1&&S.tier===3;
         return ctl(picks("그릇 모양","shp",["곡선 옹기","곧은 통"],S.shp)+range("쌓은 단 수","tier",S.tier,1,3,1,S.tier+"단","1단","3단"))+`<p>아래 그릇이 받는 무게는 약 <b>${wt}kg</b>(예시 값)이에요. ${bad?"곧은 벽은 힘이 한곳에 몰려 3단에서 금이 가기 쉬워요.":S.shp?"아직 버티지만 곡선 모양보다 옆 흔들림에 약해요.":"둥근 곡선이 무게를 고르게 흩어 여러 단 쌓아도 튼튼해요."}</p>`;
       },
       r:`옛날 옹기 장수는 지게나 가마 안에 큰 옹기부터 작은 옹기까지 포개 쌓아 빈틈없이 날랐어요.`,
       scene:S=>{
         const bad=S.shp===1&&S.tier===3;
         const pots=seq(S.tier,i=>part("heritage2Pot","st"+i,-110,0,{z:i*70,kind:S.shp?"bowl":"onggi",pal:"brown",glaze:1,crack:bad&&i===0?1:0,w:88-i*8,d:88-i*8,h:74}));
         const bar=part("bar","load",160,0,{w:72,d:62,h:28+S.tier*42,m:bad?"bad":"acc",grow:1});
         return {B:[...pots,bar],L:[above(pots.at(-1),`${S.tier}단 쌓기`,{tone:bad?"bad":"ok"}),under(bar,`하중 약 ${S.tier*15}kg`)],V:[[-110,0,240]]};
       }},
      {n:"장독대",k:"직접 해보기",h:"햇볕과 바람이 드는 마당 한켠",
       b:`<p>옹기는 <b>장독대</b>라는 돌 단 위에 올려 물이 잘 빠지고 바람이 통하게 했어요. 날씨에 맞춰 뚜껑을 열어 볼까요?</p>`,
       c:S=>{
         const ok=(S.wth===0&&S.lid===0)||(S.wth>0&&S.lid===1);
         return ctl(picks("오늘 날씨","wth",WTH,S.wth)+picks("뚜껑","lid",["뚜껑 열기","뚜껑 닫기"],S.lid))+`<p>${S.wth===0?(S.lid?"맑은 날엔 잠깐 열어 햇볕을 쬐어 주면 곰팡이를 줄여요.":"<b>좋아요!</b> 햇볕과 바람이 옹기 안을 산뜻하게 지켜 줘요."):S.wth===1?(S.lid?"<b>좋아요!</b> 빗물이 들어가지 않게 뚜껑을 꼭 닫았어요.":"비가 장독에 들어가면 염도가 떨어져 장이 쉽게 상해요."):(S.lid?"<b>좋아요!</b> 뚜껑을 닫고 짚으로 감싸 얼지 않게 지켜요.":"추운 겨울에 열어 두면 장이 얼고 먼지가 들어가요.")}</p>`;
       },
       r:`장독대는 집에서 볕이 가장 잘 드는 남향이나 동남향에 두는 경우가 많았어요.`,
       scene:S=>{
         const ok=(S.wth===0&&S.lid===0)||(S.wth>0&&S.lid===1);
         const deck=part("pad","dk",0,20,{w:360,d:150,h:16,m:"steel",text:"장독대"});
         const ps=[-110,0,110].map((x,i)=>part("heritage2Pot","j"+i,x,20,{z:16,kind:"onggi",pal:"brown",glaze:1,lid:S.lid,w:78+(i===1?10:0),d:78+(i===1?10:0),h:86+(i===1?14:0)}));
         const sky=part("bar","sky",-195,-155,{w:68,d:48,h:44,m:S.wth===0?"sun":S.wth===1?"acc":"steel"});
         return {B:[deck,...ps,sky],L:[above(sky,WTH[S.wth],{tone:S.wth===0?"sun":"mute"}),under(deck,ok?"알맞은 관리":"뚜껑을 바꿔요",{tone:ok?"ok":"bad"})]};
       }},
      {n:"플라스틱과 비교",k:"개념",h:"쓰임에 따라 알맞은 통이 달라요",
       b:`<table class="calc"><tr><th></th><th>옹기</th><th>플라스틱 통</th></tr><tr><td><b>무게·충격</b></td><td>무겁고 깨져요</td><td>가볍고 튼튼해요</td></tr><tr><td><b>공기 통함</b></td><td>미세 구멍 있음</td><td>거의 막혀 있어요</td></tr><tr><td><b>어울리는 일</b></td><td>오래 두고 발효</td><td>짧은 보관·운반</td></tr></table><p>오늘날 공장에서 그릇과 용기를 대량으로 만드는 공정은 ‘만들기와 공장’ 앱에서 이어서 볼 수 있어요.</p>`,
       scene:()=>{
         const a=part("heritage2Pot","og",-155,0,{kind:"onggi",pal:"brown",glaze:1,pores:1,lid:1,w:92,d:92,h:106});
         const b=part("heritage2Pot","pl",155,0,{kind:"onggi",pal:"plastic",glaze:1,lid:1,w:88,d:88,h:98});
         return {B:[a,b],L:[under(a,"옹기 · 장기 발효",{tone:"ok"}),above(b,"플라스틱 · 가벼운 보관",{tone:"sun"})]};
       }}
    ]};
})();

/* ═════════ 4. 한지 만들기 ═════════ */
const HANJI=(()=>{
  const FIN=["1. 물기 짜기","2. 판에 말리기","3. 도침 다듬기"];
  const sinkSec=m=>5+m*12, evenPct=m=>m===0?25:m===1?52:m===2?76:m<=4?95:78;
  return {id:"hanji",title:"한지 만들기",sub:"닥나무의 긴 섬유를 물속에 풀어 발로 건져 올려 질긴 종이를 만들어요.",legend:EX,key:"한지 닥나무 닥풀 외발뜨기 섬유 도침 천년",
    init:()=>({step:0,beat:60,muc:3,stir:0,dip:2,dir:1,pk:0,pull:3,fin:0}),
    acts:{stir:S=>{ S.stir++; }},
    goals:[["닥나무 속껍질 얻기",0],["삶고 두드려 섬유 풀기",1],["닥풀로 섬유 띄우기",2],["외발뜨기로 두께 정하기",3],["긴 섬유가 질긴 이유",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["주재료","닥나무 속껍질(백피)",1]];
      if(s===1) return [["두드림",S.beat+"%",0],["섬유 상태",S.beat<40?"덜 풀림":S.beat<=80?"긴 섬유 고름":"너무 끊어짐",1]];
      if(s===2) return [["닥풀 양",S.muc+"국자",0],["고르게 뜬 정도",evenPct(S.muc)+"%",1]];
      if(s===3) return [["건진 횟수",S.dip+"번",0],["예상 두께",(S.dip*.04).toFixed(2)+"mm",1]];
      if(s===4){ const brk=S.pk===1&&S.pull>=3; return [["종이",S.pk?"일반 복사지":"전통 한지",0],["버팀 상태",brk?"찢어졌어요":"버텨요",1]]; }
      if(s===5) return [["마무리 단계",FIN[S.fin],1]];
      return [["성질","중성에 가까움",1],["보존","오래 남아요",0]];
    },
    steps:[
      {n:"닥나무 껍질",k:"개념",h:"속껍질의 하얀 섬유를 꺼내요",
       b:`<p>한지는 나무 줄기를 통째로 갈지 않아요. <b>닥나무</b>를 쪄서 껍질을 벗긴 뒤, 거친 겉껍질을 긁어낸 하얀 <b>속껍질(백피)</b>만 써요.</p>`,
       r:`닥나무는 해마다 자라는 가지를 베어 써서, 숲을 크게 훼손하지 않고도 재료를 얻을 수 있어요.`,
       scene:()=>{
         const a=part("pack","bark",-245,0,{w:64,d:54,h:46,m:"card",text:"닥나무"});
         const b=part("heritage2Kiln","stm",-20,0,{mode:"hearth",heat:.75,w:118,d:86,h:84});
         const c=part("doc","wht",225,0,{w:58,d:24,h:74,m:"white"});
         return {B:[a,b,c],L:[under(a,"닥나무 가지"),above(b,"찌고 벗기기"),under(c,"하얀 속껍질(백피)",{tone:"ok"})],W:[{...link(a,b),flow:go2(1.7)},{...link(b,c),flow:go2(1.7,"green")}]};
       }},
      {n:"삶고 두드리기",k:"직접 해보기",h:"잿물에 삶고 두드려 실을 풀어요",
       b:`<p>백피를 <b>잿물</b>에 삶으면 섬유를 묶던 성분이 빠져나가요. 그다음 방망이로 두드려 <b>긴 섬유</b>를 부드럽게 풀어요.</p>`,
       c:S=>ctl(range("두드린 정도","beat",S.beat,0,100,20,S.beat+"%","안 두드림","아주 많이"))+`<p>${S.beat<40?"섬유가 아직 덩어리져 있어 종이를 뜨면 울퉁불퉁해요.":S.beat<=80?"<b>긴 섬유가 끊어지지 않고</b> 부드럽게 풀려 한지에 딱 좋아요.":"너무 오래 갈아 두드리면 긴 섬유가 짧게 끊어져 질긴 힘이 줄어요."}</p>`,
       r:`기계로 칼날을 돌려 자르지 않고 두드려 풀어야 닥나무 특유의 긴 섬유가 살아 남아요.`,
       scene:S=>{
         const good=S.beat>=40&&S.beat<=80;
         const v=part("heritage2Vat","anv",-155,0,{mode:"anvil",flat:S.beat/100,hammer:1,w:110,d:90,h:72});
         const b1=part("bar","f1",90,-55,{w:60,d:52,h:14+S.beat*1.2,m:"acc",grow:1});
         const len=S.beat<=80?120:120-(S.beat-80)*3.2;
         const b2=part("bar","f2",225,55,{w:60,d:52,h:Math.max(20,len),m:good?"green":S.beat>80?"bad":"sun",grow:1});
         return {B:[v,b1,b2],L:[under(v,"방망이 두드림"),above(b1,`풀린 정도 ${S.beat}%`),under(b2,S.beat>80?"섬유 짧아짐":"긴 섬유 유지",{tone:good?"ok":S.beat>80?"bad":"sun"})],V:[[90,-55,155]]};
       }},
      {n:"닥풀 풀기",k:"직접 해보기",h:"닥풀이 섬유를 물에 골고루 띄워요",legend:SIM,
       b:`<p>물에 섬유만 넣으면 금방 가라앉아 뭉쳐요. 끈적한 <b>닥풀</b> 점액을 넣고 저으면 섬유가 물속에 고르게 떠 있어요.</p>`,
       c:S=>ctl(range("닥풀 점액","muc",S.muc,0,5,1,S.muc+"국자","없음","너무 많음")+GAP+act("stir","지통 저어 보기"))+`<p>가라앉기까지 약 <b>${sinkSec(S.muc)}초</b>, 고름 정도 <b>${evenPct(S.muc)}%</b>. ${S.muc===0?"섬유가 바닥에 뭉쳐 구멍 난 종이가 돼요.":S.muc<3?"조금 더 넣으면 섬유가 훨씬 고르게 떠요.":S.muc<=4?"<b>알맞은 점도</b>예요. 섬유가 천천히 퍼지며 겹겹이 쌓여요.":"너무 끈적해서 발에서 물이 잘 빠지지 않아요."}</p>`,
       r:`닥풀(황촉규) 뿌리 점액은 천연 분산제 역할을 해요. 기온이 낮을수록 점성이 잘 유지돼 겨울 한지가 유명해요.`,
       scene:S=>{
         const good=S.muc>=3&&S.muc<=4;
         const v=part("heritage2Vat","jt",-145,0,{mode:"hanji",fibers:2+S.muc*2+(S.stir%2),liq:S.muc===0?"#dce6ee":"#f2ead8",w:136,d:106,h:80});
         const b=part("bar","ev",155,0,{w:72,d:62,h:evenPct(S.muc)*1.5,m:good?"green":S.muc===0?"bad":"sun",grow:1});
         return {B:[v,b],L:[under(v,`지통 (저음 ${S.stir}번)`),above(b,`고름 정도 ${evenPct(S.muc)}%`,{tone:good?"ok":S.muc===0?"bad":"sun"})],W:[{...link(v,b),flow:go2(1.5,good?"green":"sun")}],V:[[155,0,175]]};
       }},
      {n:"발로 뜨기",k:"직접 해보기",h:"대나무 발로 건져 두께를 맞춰요",legend:SIM,
       b:`<p>대나무 <b>발</b>을 물에 넣어 앞뒤·좌우로 흔들어 건지는 <b>외발뜨기</b>예요. 횟수와 방향을 바꿔 보세요.</p>`,
       c:S=>{
         const th=(S.dip*.04).toFixed(2);
         return ctl(range("건져 올리는 횟수","dip",S.dip,1,5,1,S.dip+"번","얇게","두껍게")+picks("흔드는 방향","dir",["한 방향만","앞뒤·좌우"],S.dir))+`<p>예상 두께 <b>${th}mm</b>(예시 값). ${S.dir?"섬유가 가로세로로 엇갈려 <b>어느 쪽으로 당겨도 질겨요.</b>":"섬유가 한 줄로만 놓여 <b>결 방향으로는 쉽게 찢어져요.</b>"}</p>`;
       },
       r:`여러 번 떠 겹치면 창호지나 장판지처럼 두껍고 튼튼한 한지를 만들 수 있어요.`,
       scene:S=>{
         const v=part("heritage2Vat","jt",-165,0,{mode:"hanji",screen:2,fibers:7,w:128,d:98,h:76});
         const sheets=seq(S.dip,i=>part("doc","sh"+i,120,0,{z:i*10,w:88,d:54,h:12,m:S.dir?"white":"sun"}));
         const bal=part("bar","bl",260,0,{w:54,d:50,h:S.dir?120:55,m:S.dir?"green":"bad",grow:1});
         return {B:[v,...sheets,bal],L:[under(v,"외발뜨기"),above(sheets.at(-1),`${S.dip}겹 · ${(S.dip*.04).toFixed(2)}mm`),under(bal,S.dir?"사방 튼튼":"한쪽 약함",{tone:S.dir?"ok":"bad"})],W:[{...link(v,sheets[0]),flow:go2(1.4)}],V:[[260,0,150]]};
       }},
      {n:"엉킨 긴 섬유",k:"직접 해보기",h:"긴 실이 그물처럼 얽혀 질겨요",
       b:`<p>닥나무 섬유는 일반 나무 펄프보다 길고 가늘어요. 두 종이를 같은 힘으로 잡아당겨 견줘 보세요.</p>`,
       c:S=>{
         const brk=S.pk===1&&S.pull>=3;
         return ctl(picks("종이 고르기","pk",["전통 한지","일반 복사지"],S.pk)+range("당기는 힘","pull",S.pull,1,5,1,S.pull+"단계","약하게","세게"))+`<p>${brk?"짧은 섬유들이 미끄러져 빠지며 <b>종이가 찢어졌어요.</b>":S.pk?"아직 버티지만 힘을 조금 더 주면 끊어져요.":"긴 섬유가 여러 방향으로 얽혀 <b>세게 당겨도 잘 버텨요.</b>"}</p>`;
       },
       r:`한지는 질기면서도 공기가 잘 통해 옛날 문창호지로 써서 방의 습도와 바람을 조절했어요.`,
       scene:S=>{
         const brk=S.pk===1&&S.pull>=3;
         const a=part("doc","p1",brk?-130:-65,0,{w:92,d:28,h:84,m:brk?"bad":"white"});
         const b=part("doc","p2",brk?130:45,0,{w:92,d:28,h:84,m:brk?"bad":S.pk?"steel":"sun"});
         const f=part("bar","pf",245,0,{w:52,d:48,h:24+S.pull*24,m:brk?"bad":"acc",grow:1});
         return {B:[a,b,f],L:[above(a,brk?"찢어짐!":S.pk?"짧은 섬유":"긴 섬유 그물",{tone:brk?"bad":"ok"}),under(f,`당기는 힘 ${S.pull}`)],W:brk?[]:[{...link(a,b),tone:"acc"}]};
       }},
      {n:"말리고 다듬기",k:"직접 해보기",h:"물기를 빼고 말린 뒤 두드려 다듬어요",
       b:`<p>젖은 한지 묶음은 무거운 돌로 눌러 물기를 빼고, 따뜻한 판에 붙여 말린 뒤 <b>도침</b>으로 표면을 다듬어요.</p>`,
       c:S=>ctl(picks("마무리 단계","fin",FIN,S.fin))+`<p>${["젖은 한지를 쌓아 무거운 돌로 밤새 눌러 물기를 고르게 빼요.","한 장씩 조심스레 떼어 따뜻한 나무판이나 열판에 펴서 말려요.","방망이로 여러 번 두드려(도침) 표면이 매끄럽고 촘촘해져 먹이 덜 번져요."][S.fin]}</p>`,
       r:`도침을 거친 한지는 은은한 광택이 돌고 바람을 더 잘 막아 줘요.`,
       scene:S=>{
         const a=part("pack","pr",-225,0,{w:76,d:66,h:58,m:S.fin===0?"sun":"steel",text:"돌 누름"});
         const b=part("pad","dry",0,0,{w:126,d:92,h:14,m:S.fin===1?"sun":"card",text:"말림판"});
         const c=part("doc","done",225,0,{w:64,d:24,h:82,m:S.fin===2?"sun":"white"});
         return {B:[a,b,c],L:[under(a,"1. 물기 짜기",{tone:S.fin===0?"sun":"mute"}),above(b,"2. 말리기",{tone:S.fin===1?"sun":"mute"}),under(c,"3. 도침 완성",{tone:S.fin===2?"ok":"mute"})],W:[{...link(a,b),flow:S.fin>=1?go2(1.5):null},{...link(b,c),flow:S.fin>=2?go2(1.5,"green"):null}]};
       }},
      {n:"천 년 가는 종이",k:"개념",h:"산성이 적어 오래 보존돼요",
       b:`<p>“비단은 오백 년, 종이는 천 년”이라는 말이 전해져요. 한지는 잿물로 삶아 <b>중성에 가까워</b> 누렇게 삭는 속도가 느려요.</p><p>오늘날 공장에서 나무를 잘게 갈아 기계로 빠르게 뽑는 종이 공정은 ‘만들기와 공장’ 앱에서 이어서 볼 수 있어요.</p>`,
       r:`보관 환경이 습하거나 해충이 있으면 한지도 상해요. 좋은 재료와 알맞은 보관이 함께 있어야 오래 남아요.`,
       scene:()=>{
         const old=part("doc","old",-185,0,{w:70,d:26,h:90,m:"sun"});
         const ck=part("clock","ck",15,0,{t:.85,w:80,d:80,h:94});
         const b1=part("bar","b1",175,-55,{w:54,d:48,h:135,m:"green"}), b2=part("bar","b2",260,55,{w:54,d:48,h:54,m:"steel"});
         return {B:[old,ck,b1,b2],L:[under(old,"중성 한지"),above(ck,"긴 세월 보존"),above(b1,"한지",{tone:"ok"}),under(b2,"산성 종이")],V:[[175,-55,155]]};
       }}
    ]};
})();

/* ═════════ 5. 방짜 유기 ═════════ */
const BANGJJA=(()=>{
  const STG=["1. 합금 녹이기","2. 불에 달구기","3. 망치로 두드리기","4. 모양 다듬기"];
  const ITEM=[["방짜 징",6.5,"gong","brass"],["방짜 그릇",2.4,"bowl","brass"],["구리 그릇",0.7,"bowl","bronze"]];
  const hard=t=>Math.round(Math.min(100,25+t*3.1));
  const brit=t=>t<=14?10:t<=24?28:Math.min(100,Math.round(28+(t-24)*5.5));
  return {id:"bangjja",title:"방짜 유기",sub:"구리와 주석을 알맞게 섞고 달궈 두드려 단단한 그릇을 만들어요.",legend:EX,key:"방짜 유기 구리 주석 합금 단조 담금질 놋그릇 징 꽹과리",
    init:()=>({step:0,tin:22,stg:0,hits:60,cool:1,it:0,ring:0}),
    acts:{ring:S=>{ S.ring++; }},
    goals:[["구리 78%·주석 22% 합금",0],["달궈서 두드리는 이유",1],["두드릴수록 단단해지는 변화",2],["담금질로 깨짐 막기",3],["보존 이야기는 신중하게",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["구리 : 주석",`${100-S.tin}% : ${S.tin}%`,1],["단단함",hard(S.tin)+"점",0],["깨짐 위험",brit(S.tin)>45?"높음":"낮음",brit(S.tin)>45?1:0]];
      if(s===1) return [["지금 차례",STG[S.stg],1]];
      if(s===2) return [["두드린 정도",S.hits+"%",0],["예상 두께",(8-S.hits*.055).toFixed(1)+"mm",1]];
      if(s===3) return [["식힘 방법",S.cool?"찬물 담금질":"천천히 식힘",1],["그릇 상태",S.cool?"단단함":"깨지기 쉬움",1]];
      if(s===4) return [["고른 물건",ITEM[S.it][0],0],["울림(예시)",ITEM[S.it][1]+"초",1]];
      if(s===5) return [["음식 보존","더 살펴야 해요",1]];
      return [["방짜 vs 청동","두드림 vs 틀에 붓기",1]];
    },
    steps:[
      {n:"합금 비율",k:"직접 해보기",h:"구리 78%, 주석 22% 안팎의 합금",legend:SIM,
       b:`<p>방짜 유기는 <b>구리 78%, 주석 22% 안팎</b>(예시 값)을 섞어요. 주석 비율을 옮기며 색과 성질을 비교해 봐요.</p>`,
       c:S=>{
         const st=S.tin<16?0:S.tin<=24?1:2;
         return ctl(range("주석 비율 (나머지는 구리)","tin",S.tin,0,40,2,`주석 ${S.tin}% · 구리 ${100-S.tin}%`,"0%","40%"))+`<p>${["구리가 많아 붉고 <b>무른 편</b>이에요. 잘 휘어지지만 그릇이 얇으면 쉽게 찌그러져요.","<b>황금빛 방짜 구간</b>이에요. 단단하고 소리가 맑으며 두드려 펴기 알맞아요.","주석이 너무 많아 은회색으로 변하고 <b>충격에 쉽게 깨져요.</b>"][st]}</p>`;
       },
       r:`합금은 두 금속의 장점을 합치지만, 비율이 조금만 벗어나도 성질이 크게 달라져요.`,
       scene:S=>{
         const st=S.tin<16?0:S.tin<=24?1:2, pal=st===0?"bronze":st===1?"brass":"pale";
         const cu=part("bar","cu",-235,0,{w:58,d:52,h:10+(100-S.tin)*1.3,m:"bad",grow:1});
         const sn=part("bar","sn",-115,0,{w:58,d:52,h:10+S.tin*2.4,m:"steel",grow:1});
         const p=part("heritage2Pot","bw",145,0,{kind:"bowl",pal,glaze:1,crack:st===2?1:0,w:96,d:96,h:76});
         return {B:[cu,sn,p],L:[above(cu,`구리 ${100-S.tin}%`),under(sn,`주석 ${S.tin}%`),above(p,["무름 · 구리빛","방짜 황금빛","깨짐 위험"][st],{tone:["sun","ok","bad"][st]})],W:[{...link(sn,p),flow:go2(1.6,st===1?"sun":"bad")}],V:[[-235,0,165]]};
       }},
      {n:"달구고 두드림",k:"직접 해보기",h:"틀에 붓지 않고 달궈서 두드려요",
       b:`<p>방짜는 합금 덩어리를 불에 <b>달구고 망치로 두드려</b> 얇게 펴서 모양을 잡아요. 네 차례를 눌러 보세요.</p>`,
       c:S=>ctl(picks("만드는 차례","stg",STG,S.stg))+`<p>${["구리와 주석을 도가니에 넣어 녹여 둥근 합금 덩어리(바둑)를 만들어요.","합금 덩어리를 화로 불에 벌겋게 달궈 부드럽게 만들어요.","여러 장인이 박자를 맞춰 망치로 두드려 넓고 얇게 펴요.","가위로 테두리를 다듬고 깎아 매끈한 황금빛 그릇을 완성해요."][S.stg]}</p>`,
       r:`여러 장인이 호흡을 맞춰 두드리는 일을 ‘메질’이라 불러요.`,
       scene:S=>{
         const hrt=part("heritage2Kiln","hr",-215,0,{mode:"hearth",heat:S.stg<=1?.92:.35});
         const anv=part("heritage2Vat","an",5,0,{mode:"anvil",hot:S.stg===2?1:0,flat:S.stg>=2?.8:.2,hammer:S.stg===2?1:0});
         const p=part("heritage2Pot","bw",225,0,{kind:"bowl",pal:"brass",glaze:S.stg===3?1:0,w:88,d:88,h:70});
         return {B:[hrt,anv,p],L:[under(hrt,"불에 달구기",{tone:S.stg<=1?"sun":"mute"}),above(anv,"모루 위 메질",{tone:S.stg===2?"sun":"mute"}),under(p,"방짜 그릇",{tone:S.stg===3?"ok":"mute"})],W:[{...link(hrt,anv),flow:S.stg>=1?go2(1.5):null},{...link(anv,p),flow:S.stg>=3?go2(1.5,"green"):null}]};
       }},
      {n:"두드릴수록 단단",k:"직접 해보기",h:"두드리면 금속 알갱이가 촘촘해져요",legend:SIM,
       b:`<p>달군 합금을 거듭 두드리면 속의 빈틈이 줄고 금속 결정이 치밀해져 <b>얇으면서도 단단한</b> 그릇이 돼요.</p>`,
       c:S=>{
         const th=(8-S.hits*.055).toFixed(1), str=Math.round(40+S.hits*.58);
         return ctl(range("두드린 횟수","hits",S.hits,0,100,20,S.hits+"%","처음 덩어리","충분히 두드림"))+`<p>두께는 8.0mm에서 <b>${th}mm</b>로 얇아지고, 단단함은 <b>${str}점</b>(예시 값)으로 올라가요. ${S.hits>=80?"가볍고도 쉽게 휘어지지 않는 방짜가 됐어요.":"더 두드려 변화를 보세요."}</p>`;
       },
       r:`두드려 펴는 방식을 단조라고 해요. 주물보다 기포가 적어 튼튼하고 잘 깨지지 않아요.`,
       scene:S=>{
         const str=40+S.hits*.58, th=8-S.hits*.055;
         const anv=part("heritage2Vat","an",-155,0,{mode:"anvil",flat:S.hits/100,hammer:S.hits>0?1:0,w:116,d:96,h:76});
         const b1=part("bar","bt",85,-55,{w:58,d:50,h:th*16,m:"sun",grow:1});
         const b2=part("bar","bs",220,55,{w:58,d:50,h:str*1.4,m:"green",grow:1});
         return {B:[anv,b1,b2],L:[under(anv,`두드림 ${S.hits}%`),above(b1,`두께 ${th.toFixed(1)}mm`),under(b2,`단단함 ${Math.round(str)}점`,{tone:"ok"})],V:[[220,55,165]]};
       }},
      {n:"담금질",k:"직접 해보기",h:"뜨거울 때 찬물에 식혀 깨짐을 막아요",
       b:`<p>주석이 22%쯤 든 합금은 천천히 식히면 잘 부서져요. 뜨겁게 달군 뒤 찬물에 넣는 <b>담금질</b>이 꼭 필요해요.</p>`,
       c:S=>ctl(picks("식히는 방법","cool",["공기에서 천천히 식히기","찬물에 재빨리 담금질"],S.cool))+`<p>${S.cool?"급히 식히면 부서지기 쉬운 결정이 생기기 전에 굳어, <b>단단하고 덜 깨지는</b> 방짜가 돼요.":"천천히 식으면 깨지기 쉬운 구조가 자라나 <b>떨어뜨리면 금이 가기</b> 쉬워요."}</p>`,
       r:`쇠(강철)의 담금질은 단단하게 만드는 데 쓰이고, 방짜 구리·주석 합금의 담금질은 깨짐을 줄이는 데 큰 역할을 해요.`,
       scene:S=>{
         const hrt=part("heritage2Kiln","hr",-230,0,{mode:"hearth",heat:.9});
         const wat=part("heritage2Vat","wt",-5,0,{mode:"dye",liq:S.cool?"#4b9cd3":"#b5bec7",w:104,d:86,h:68});
         const p=part("heritage2Pot","bw",225,0,{kind:"bowl",pal:"brass",glaze:1,crack:S.cool?0:1,w:90,d:90,h:74});
         return {B:[hrt,wat,p],L:[under(hrt,"달군 합금"),above(wat,S.cool?"찬물 급랭":"천천히 식힘",{tone:S.cool?"ok":"sun"}),under(p,S.cool?"튼튼한 방짜":"금이 가기 쉬움",{tone:S.cool?"ok":"bad"})],W:[{...link(hrt,wat),flow:go2(1.4,"sun")},{...link(wat,p),flow:go2(1.4,S.cool?"green":"bad")}]};
       }},
      {n:"맑은 소리",k:"직접 해보기",h:"치밀한 방짜는 맑고 긴 소리를 내요",
       b:`<p>속이 치밀하고 탄력이 좋은 방짜는 두드리면 울림이 오래가요. 그래서 <b>징과 꽹과리</b>도 방짜로 만들어요.</p>`,
       c:S=>{
         const it=ITEM[S.it];
         return ctl(picks("두드릴 물건","it",ITEM.map(x=>x[0]),S.it)+GAP+act("ring","두드려 보기"))+`<p><b>${it[0]}</b>의 울림은 약 <b>${it[1]}초</b>(예시 값)예요. ${S.it===0?"넓고 얇게 두드려 펴서 깊고 긴 여운이 멀리 퍼져요.":S.it===1?"그릇도 가볍게 치면 맑은 쇳소리가 나요.":"구리만 많으면 무르고 소리가 금방 꺼져요."}</p>`;
       },
       r:`풍물놀이의 꽹과리와 징은 소리를 맞추려고 마지막에 망치로 톡톡 두드려 음높이를 다듬어요.`,
       scene:S=>{
         const it=ITEM[S.it], amp=it[1]/6.5, p=part("heritage2Pot","sn",-145,0,{kind:it[2],pal:it[3],glaze:1,w:96,d:96,h:it[2]==="gong"?36:74});
         const bs=chart([1,.82,.65,.46,.3].map(v=>v*amp*120+(S.ring%2)*6),{x:70,y:0,sp:42,w:28,d:44,unit:1,id:"wv",tone:()=>S.it===2?"steel":"sun"});
         return {B:[p,...bs],L:[under(p,it[0]),above(bs[0],`울림 ${it[1]}초`,{tone:S.it<2?"ok":"mute"})],V:[[70,0,155]]};
       }},
      {n:"전해 오는 이야기",k:"개념",h:"음식 보존 이야기는 단정하지 않아요",
       b:`<p>방짜 유기에 밥을 담으면 보온이 잘되고, 음식을 덜 상하게 한다는 이야기가 전해져요.</p><p>구리 표면이 일부 세균을 줄이는 성질은 있지만, 음식을 덜 상하게 한다는 이야기는 <b>알려졌지만 과학적으로 더 살펴야 해요.</b></p>`,
       r:`실제 식중독 예방에는 그릇 재질보다 알맞은 냉장 보관과 위생 관리가 훨씬 중요해요.`,
       scene:()=>{
         const p=part("heritage2Pot","bw",-145,0,{kind:"bowl",pal:"brass",glaze:1,lid:1,w:96,d:96,h:80});
         const ck=part("clock","ck",45,-65,{t:.35,w:72,d:72,h:84});
         const d=part("doc","nt",205,45,{w:64,d:26,h:80,m:"white"});
         return {B:[p,ck,d],L:[under(p,"방짜 유기"),above(ck,"보온과 시간"),under(d,"과학적 검증 필요",{tone:"sun"})],W:[link(p,ck),link(p,d)]};
       }},
      {n:"청동과 대장간",k:"개념",h:"틀에 붓는 청동, 두드리는 방짜",
       b:`<p>청동기와 방짜 유기는 모두 구리와 주석의 합금이지만, 거푸집에 부어 만드는지 두드려 펴는지에서 길이 갈려요.</p><p>청동 붓기와 대장간에서 쇠를 두드리는 원리는 ‘옛날 기술’ 앱에서 더 자세히 이어서 볼 수 있어요.</p>`,
       r:`재료의 비율과 만드는 방법을 바꾸면 같은 구리·주석으로도 종·거울·그릇·악기를 모두 만들 수 있었어요.`,
       scene:()=>{
         const m=part("safe","md",-225,-40,{icon:"gear",m:"steel",w:72,d:64,h:72}), c1=part("heritage2Pot","b1",-95,60,{kind:"bowl",pal:"bronze",w:78,d:78,h:64});
         const anv=part("heritage2Vat","an",100,-40,{mode:"anvil",flat:.8,hammer:1,w:102,d:84,h:68}), c2=part("heritage2Pot","b2",245,60,{kind:"bowl",pal:"brass",glaze:1,w:84,d:84,h:70});
         return {B:[m,c1,anv,c2],L:[above(m,"거푸집 주조"),under(c1,"청동기"),above(anv,"달궈 두드림"),under(c2,"방짜 유기",{tone:"ok"})],W:[link(m,c1),link(anv,c2)]};
       }}
    ]};
})();

/* ═════════ 6. 전통 염색 ═════════ */
const NATDYE=(()=>{
  const DYE=[["쪽풀 (파랑)","#275287","#4a82bd","쪽잎을 발효해 푸른 남빛을 내요."],["치자 (노랑)","#e0a224","#f4c85b","잘 익은 치자 열매를 우려 따뜻한 노란빛을 얻어요."],["소목 (빨강)","#b83b4a","#de6b78","소목 나무 속심을 삶아 고운 붉은빛을 뽑아요."]];
  const MOR=[["매염제 없음","#e6b0b6",35,"천에 잘 붙지 않아 몇 번 빨면 색이 크게 빠져요."],["백반","#d64550",82,"맑고 선명한 붉은빛이 천에 단단히 붙어요."],["잿물","#963c68",78,"알칼리 성분이 작용해 우아한 자주빛으로 변해요."],["철장액","#4e384f",88,"쇠 성분이 색소와 만나 깊은 검붉은 보랏빛이 돼요."]];
  const BLUE=["#c8e0f4","#a9cef0","#8bbbe6","#6ca5db","#528fcd","#3d7abd","#2e66a8","#235491","#1b447a","#143563"];
  const KEEP=[["쪽",.985,"#235491"],["소목",.955,"#c44150"],["치자",.92,"#e0a224"]];
  const mix=(hex,k)=>{ const n=parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255; const f=c=>Math.round(244-(244-c)*k); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const depth=n=>Math.round((1-Math.pow(.76,n))*100);
  return {id:"natural-dye",title:"전통 염색",sub:"풀과 열매와 나무에서 색을 뽑아 여러 번 물들여 깊은 빛을 내요.",legend:EX,key:"전통 염색 쪽풀 치자 소목 매염제 오방색 천연염색",
    init:()=>({step:0,dye:0,mor:1,dips:3,fd:0,wash:10,wt:1,rep:3}),
    goals:[["자연에서 얻는 세 가지 색",0],["매염제가 색을 붙잡는 법",1],["횟수에 따라 깊어지는 색",2],["햇볕과 세탁에 바래는 차이",3],["옷 한 벌에 드는 풀 양",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 재료",DYE[S.dye][0],1]];
      if(s===1) return [["매염제",MOR[S.mor][0],0],["색 붙음 정도",MOR[S.mor][2]+"%",1]];
      if(s===2) return [["염색 횟수",S.dips+"번",0],["색 진하기",depth(S.dips)+"%",1]];
      if(s===3){ const keep=Math.round(Math.pow(KEEP[S.fd][1],S.wash)*100); return [["염료",KEEP[S.fd][0],0],["남은 색",keep+"%",1]]; }
      if(s===4) return [["전통 기본 색","오방색 5가지",1]];
      if(s===5) return [["필요한 생쪽풀",num1(S.wt*2*S.rep)+"kg",1],["필요한 물",num(S.wt*20)+"L",0]];
      return [["2장 정리","흙 · 종이 · 쇠 · 물감",1]];
    },
    steps:[
      {n:"자연의 색",k:"직접 해보기",h:"쪽풀 파랑, 치자 노랑, 소목 빨강",
       b:`<p>옛날에는 풀과 열매, 나무에서 색을 얻었어요. 세 가지 대표 천연 재료를 골라 염색 통을 살펴보세요.</p>`,
       c:S=>ctl(picks("염색 재료","dye",DYE.map(d=>d[0]),S.dye))+`<p>${DYE[S.dye][3]} 재료에 따라 우리는 법과 물들이는 온도가 달라요.</p>`,
       r:`천연 염료는 같은 식물이라도 자란 땅과 계절, 수확 시기에 따라 색빛이 조금씩 달라져요.`,
       scene:S=>{
         const d=DYE[S.dye];
         const src=part("pack","src",-235,0,{w:64,d:54,h:44,m:["green","sun","bad"][S.dye]});
         const vat=part("heritage2Vat","vt",0,0,{mode:"dye",liq:d[1],cloth:d[2],w:116,d:96,h:76});
         const cl=part("doc","cl",235,0,{w:68,d:24,h:84,m:["acc","sun","bad"][S.dye]});
         return {B:[src,vat,cl],L:[under(src,d[0]),above(vat,"염색 통"),under(cl,"물든 천",{tone:"ok"})],W:[{...link(src,vat),flow:go2(1.5)},{...link(vat,cl),flow:go2(1.5,"sun")}]};
       }},
      {n:"매염제",k:"직접 해보기",h:"색을 천에 붙잡고 빛깔도 바꿔요",
       b:`<p>식물 색소는 물에 잘 빠져요. 천과 색소를 이어 주는 <b>매염제</b>를 넣으면 색이 오래 남고 빛깔도 달라져요.</p>`,
       c:S=>ctl(picks("소목 염색 + 매염제","mor",MOR.map(m=>m[0]),S.mor))+`<p>색 붙음 정도 <b>${MOR[S.mor][2]}%</b>(예시 값). ${MOR[S.mor][3]}</p>`,
       r:`소목처럼 매염제에 따라 여러 색이 나오는 염료를 다색성 염료라고 해요.`,
       scene:S=>{
         const m=MOR[S.mor];
         const vat=part("heritage2Vat","vt",-200,0,{mode:"dye",liq:"#b83b4a",cloth:m[1],w:108,d:90,h:72});
         const bk=part("bucket","mr",0,-85,{n:S.mor?6:0,max:8,w:76,d:76,h:88});
         const sw=part("bar","sw",20,75,{w:84,d:36,h:74,m:S.mor===0?"off":S.mor===1?"bad":S.mor===2?"violet":"navy"});
         const hold=part("bar","hd",225,0,{w:64,d:54,h:14+m[2]*1.4,m:S.mor?"green":"bad",grow:1});
         return {B:[vat,bk,sw,hold],L:[under(vat,"소목 염료"),above(bk,m[0],{tone:S.mor?"sun":"mute"}),under(sw,"물든 색빛"),above(hold,`유지력 ${m[2]}%`,{tone:S.mor?"ok":"bad"})],W:[{...link(vat,sw),flow:go2(1.5,"bad")},{...link(bk,sw,{turn:"y"}),flow:S.mor?go2(1.5,"sun"):null}],V:[[225,0,165]]};
       }},
      {n:"횟수와 진하기",k:"직접 해보기",h:"담그고 말릴수록 색이 깊어져요",legend:SIM,
       b:`<p>쪽 염색은 천을 담갔다가 꺼내 <b>공기에 쐬어 말리기</b>를 거듭하며 색을 쌓아요. 횟수를 늘려 보세요.</p>`,
       c:S=>{
         const dp=depth(S.dips);
         return ctl(range("염색 횟수","dips",S.dips,1,10,1,S.dips+"번","1번 (하늘빛)","10번 (깊은 남색)"))+`<p>색 진하기 <b>${dp}%</b>예요. ${S.dips<=2?"은은한 하늘빛(옥색)이 나요.":S.dips<=5?"선명한 파란빛으로 눈에 띄게 진해졌어요.":"겹칠수록 변화 폭은 줄지만 <b>깊고 묵직한 남색</b>이 돼요."}</p>`;
       },
       r:`처음 몇 번은 색이 확 짙어지고, 횟수가 많아질수록 천천히 깊어지는 포화 곡선을 따라요.`,
       scene:S=>{
         const col=BLUE[S.dips-1], dp=depth(S.dips);
         const vat=part("heritage2Vat","vt",-175,0,{mode:"dye",liq:"#1d4578",cloth:col,w:116,d:96,h:76});
         const b=part("bar","dp",155,0,{w:76,d:64,h:12+dp*1.45,m:S.dips>=6?"navy":"acc",grow:1});
         return {B:[vat,b],L:[under(vat,`쪽물 ${S.dips}번 담금`),above(b,`진하기 ${dp}%`,{tone:S.dips>=6?"ok":"sun"})],W:[{...link(vat,b),flow:go2(Math.max(.8,2-S.dips*.12),"acc")}],V:[[155,0,175]]};
       }},
      {n:"햇볕과 세탁",k:"직접 해보기",h:"염료마다 색이 바래는 속도가 달라요",legend:SIM,
       b:`<p>햇볕과 빨래를 만나면 자연 색소는 조금씩 옅어져요. 세 염료를 같은 횟수만큼 노출해 견줘 보세요.</p>`,
       c:S=>{
         const k=KEEP[S.fd], left=Math.round(Math.pow(k[1],S.wash)*100);
         return ctl(picks("염료 고르기","fd",KEEP.map(x=>x[0]),S.fd)+range("세탁·햇볕 횟수","wash",S.wash,0,20,5,S.wash+"회","처음","20회"))+`<p>남은 색이 약 <b>${left}%</b>(예시 모형)예요. ${S.fd===0?"쪽은 섬유에 단단히 붙어 햇볕과 빨래에 강해요.":S.fd===1?"소목은 중간쯤 버티며 그늘에 말려야 덜 빠져요.":"치자는 곱지만 햇볕에 약해 비교적 빨리 바래요."}</p>`;
       },
       r:`그래서 옛사람들은 천연 염색 옷을 그늘에 말리고, 바랜 옷은 다시 물들여 오래 입었어요.`,
       scene:S=>{
         const k=KEEP[S.fd], left=Math.pow(k[1],S.wash), pctLeft=Math.round(left*100);
         const v1=part("heritage2Vat","v1",-175,0,{mode:"dye",liq:k[2],cloth:k[2],w:102,d:86,h:68});
         const v2=part("heritage2Vat","v2",15,0,{mode:"dye",liq:k[2],cloth:mix(k[2],left),w:102,d:86,h:68});
         const b=part("bar","lf",225,0,{w:62,d:54,h:12+pctLeft*1.4,m:pctLeft>=70?"green":pctLeft>=40?"sun":"bad",grow:1});
         return {B:[v1,v2,b],L:[under(v1,"처음 색"),above(v2,`${S.wash}회 지난 뒤`),under(b,`남은 색 ${pctLeft}%`,{tone:pctLeft>=70?"ok":pctLeft>=40?"sun":"bad"})],W:[{...link(v1,v2),arrow:1}],V:[[225,0,165]]};
       }},
      {n:"오방색",k:"개념",h:"다섯 방위와 어우러진 기본 색",
       b:`<p>우리 전통에서는 <b>파랑(동)·하양(서)·빨강(남)·검정(북)·노랑(가운데)</b> 다섯 빛깔을 <b>오방색</b>이라 했어요.</p><p>한복과 단청, 명절 음식의 고명까지 이 다섯 색을 조화롭게 배치해 멋과 뜻을 담았어요.</p>`,
       r:`오방색을 서로 섞어 만든 분홍·옥색·자주 같은 중간 빛깔은 오간색이라고 불러요.`,
       scene:()=>{
         const items=[["동 · 파랑",175,0,"acc"],["서 · 하양",-175,0,"white"],["남 · 빨강",0,130,"bad"],["북 · 검정",0,-130,"navy"],["가운데 · 노랑",0,0,"sun"]];
         const bs=items.map(([,x,y,m],i)=>part("bar","o"+i,x,y,{w:68,d:58,h:i===4?82:64,m}));
         return {B:bs,L:bs.map((b,i)=>(i===2?under:above)(b,items[i][0],{tone:i===4?"sun":"mute"}))};
       }},
      {n:"드는 풀 양",k:"직접 해보기",h:"옷 한 벌 물들이는 데 드는 풀 양",
       b:`<p>천 1kg을 한 번 물들이는 데 생쪽풀 <b>2kg</b>, 물 <b>20L</b>가 든다고 보고(예시 값) 필요한 양을 계산해 봐요.</p>`,
       c:S=>{
         const leaf=S.wt*2*S.rep, water=S.wt*20;
         return ctl(range("천 무게 (0.5kg ≈ 저고리 1벌)","wt",S.wt,.5,3,.5,S.wt.toFixed(1)+"kg","0.5kg","3.0kg")+range("물들이는 횟수","rep",S.rep,1,5,1,S.rep+"번","1번","5번"))+`<p>생쪽풀 약 <b>${num1(leaf)}kg</b>과 물 <b>${num(water)}L</b>가 필요해요. ${leaf>=15?"큰 바구니 여러 개 분량의 풀이 들어가요. 진한 자연 색은 정성이 많이 들어요.":"횟수가 늘수록 필요한 풀 양이 그대로 곱해져요."}</p>`;
       },
       r:`자연 염색은 재료와 손길이 많이 들어 옛날에는 짙은 색 옷이 귀한 대접을 받았어요.`,
       scene:S=>{
         const leaf=S.wt*2*S.rep, n=Math.min(12,Math.max(1,Math.ceil(leaf/2.5)));
         const ps=seq(n,i=>part("pack","lf"+i,-245+(i%3)*52,-65+Math.floor(i/3)*46,{w:40,d:34,h:28,m:"green",delay:i*20}));
         const vat=part("heritage2Vat","vt",45,0,{mode:"dye",liq:"#224e82",cloth:BLUE[Math.min(9,S.rep*2-1)],w:112,d:94,h:74});
         const cl=part("doc","cl",245,0,{w:64,d:24,h:82,m:"acc"});
         return {B:[...ps,vat,cl],L:[{id:"lb",x:-195,y:-80,z:36,dy:-34,text:`생쪽풀 ${num1(leaf)}kg`,tone:"ok"},above(vat,`물 ${num(S.wt*20)}L`),under(cl,`천 ${S.wt.toFixed(1)}kg`)],W:[{p:[[-100,0,2],[-20,0,2]],tone:"road",flow:go2(1.4,"green")},{...link(vat,cl),flow:go2(1.4,"acc")}]};
       }},
      {n:"자연과 손길",k:"개념",h:"흙·종이·쇠·물감을 잇는 지혜",
       b:`<p>2장에서 배운 청자·상감·옹기·한지·방짜·염색은 모두 <b>주변의 자연 재료</b>에 불과 물, 시간과 손길을 더해 만든 기술이에요.</p><p>온도와 비율, 구멍 크기와 횟수처럼 작은 조건을 정확히 맞출 때 비로소 빛을 발해요.</p>`,
       r:`옛 장인의 경험은 오늘날 재료공학과 화학의 원리로도 고스란히 설명할 수 있어요.`,
       scene:()=>{
         const p1=part("heritage2Pot","g1",-250,-55,{kind:"celadon",pal:"jade",glaze:1,inlay:"both",w:76,d:76,h:88});
         const p2=part("heritage2Pot","g2",-85,65,{kind:"onggi",pal:"brown",glaze:1,pores:1,w:78,d:78,h:90});
         const d=part("doc","g3",80,-55,{w:58,d:24,h:76,m:"white"});
         const p3=part("heritage2Pot","g4",245,65,{kind:"bowl",pal:"brass",glaze:1,w:80,d:80,h:66});
         return {B:[p1,p2,d,p3],L:[above(p1,"청자·상감"),under(p2,"숨 쉬는 옹기"),above(d,"질긴 한지"),under(p3,"방짜 유기")],W:[link(p1,p2),link(p2,d),link(d,p3)]};
       }}
    ]};
})();
