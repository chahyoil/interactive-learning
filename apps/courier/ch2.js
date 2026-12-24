"use strict";
/* ═════════ 2장 사람이 달리고 매듭으로 적어요 ═════════ */

{ // ───── 2장 전용 그림 부품 (courier2Hut, courier2Horse, courier2Kipu)
  const ROOF={
    straw:["#e2c088","#c49d60","#9e7a43"],
    tile:["#5c6d86","#3c4b63","#293548"],
    red:["#d4735e","#b0482f","#843220"]
  };
  const KCOL={
    sun:"#e8a63c", acc:"var(--acc)", green:"#4b9b63", bad:"#c44a38",
    violet:"#8668c2", card:"#c89f64", white:"#e2e7ee", steel:"#8d9bad"
  };

  // 1) 역참·탐보·파발참·마구간
  ART.courier2Hut=(w,d,h,o)=>{
    const wm=mat(o,"card"), rm=o.st==="off"?MAT.off:(ROOF[o.roof||"straw"]||ROOF.straw);
    const wh=h*.52, rz=7+wh, topZ=h*.95;
    let s=cube(0,0,0,w,d,7,MAT.steel)+cube(w*.08,d*.1,7,w*.84,d*.8,wh,wm);
    // 앞면 문과 창문, 옆면 창문
    const winC=o.st==="off"?"#7a838f":o.st==="bad"?"#ff9b8c":"#ffe4a3";
    s+=onF(w*.38,7,w*.24,wh*.66,d*.9,"#2c2621",'class="k"');
    s+=onF(w*.15,7+wh*.32,w*.16,wh*.34,d*.9,winC,'class="k"');
    s+=onF(w*.69,7+wh*.32,w*.16,wh*.34,d*.9,winC,'class="k"');
    s+=onR(d*.32,7+wh*.32,d*.36,wh*.34,w*.92,o.st==="off"?"#6c7581":"#f2cf82",'class="k"');
    // 박공 지붕 (뒤 경사 -> 오른쪽 박공벽 -> 앞 경사 순서)
    s+=pg([[w*.02,d*.04,rz],[w*.98,d*.04,rz],[w*.98,d*.5,topZ],[w*.02,d*.5,topZ]],rm[1]);
    s+=pg([[w*.92,d*.1,rz],[w*.92,d*.9,rz],[w*.92,d*.5,topZ]],wm[2]);
    s+=pg([[w*.02,d*.5,topZ],[w*.98,d*.5,topZ],[w*.98,d*.96,rz],[w*.02,d*.96,rz]],rm[0]);
    // 기와 지붕이면 기왓골 선 표시
    if(o.roof==="tile"){
      s+=line([[w*.02,d*.5,topZ],[w*.98,d*.5,topZ]],"#1f2838",2.6);
      for(let i=1;i<=4;i++){
        const tx=w*(.02+.96*i/5);
        s+=line([[tx,d*.5,topZ],[tx,d*.95,rz]],"rgba(15,24,38,.35)",1.3);
      }
    }
    // 깃발 (1: 노랑, 2: 빨강 긴급, 3: 초록)
    if(o.flag){
      const fc=o.flag===2?"var(--bad)":o.flag===3?"#55a66d":"var(--sun)";
      s+=line([[w*.92,d*.9,7],[w*.92,d*.9,h*1.12]],"#3a3128",2.4);
      s+=pg([[w*.92,d*.9,h*1.12],[w*1.16,d*.9,h*1.04],[w*.92,d*.9,h*.92]],fc);
    }
    if(o.badge) s+=word(o.badge,"F",w*.5,d*.75,(rz+topZ)/2,15,"#23211d");
    if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.6,38,"#ff6b57",4.2);
    return s;
  };
  SIZE.courier2Hut=[92,78,86];

  // 2) 말·소·낙타 (기수·짐 선택)
  ART.courier2Horse=(w,d,h,o)=>{
    const k=o.kind||"horse";
    const defM=k==="camel"?"sun":k==="ox"?"steel":"card";
    const cm=mat(o,defM);
    const mane=o.st==="off"?"#777f89":"#4c3723";
    let s=disc(w*.5,d*.5,0,w*.34,"rgba(20,30,50,.18)",NOL);
    // 먼 쪽 다리 2개
    const legH=k==="ox"?h*.34:h*.42, bodyZ=legH-.04*h, bodyH=k==="ox"?h*.32:h*.25;
    s+=cube(w*.18,d*.22,0,w*.1,d*.14,legH,cm)+cube(w*.62,d*.22,0,w*.1,d*.14,legH,cm);
    // 꼬리
    s+=line([[w*.16,d*.5,bodyZ+bodyH*.78],[w*.05,d*.5,bodyZ+bodyH*.2],[w*.03,d*.5,legH*.5]],mane,2.8);
    // 몸통
    s+=cube(w*.16,d*.22,bodyZ,w*.58,d*.56,bodyH,cm);
    // 가까운 쪽 다리 2개
    s+=cube(w*.18,d*.64,0,w*.1,d*.14,legH,cm)+cube(w*.62,d*.64,0,w*.1,d*.14,legH,cm);
    // 낙타 혹
    if(k==="camel") s+=cube(w*.32,d*.3,bodyZ+bodyH,w*.24,d*.4,h*.18,cm);
    // 목과 머리
    if(k==="ox"){
      s+=cube(w*.7,d*.28,bodyZ+bodyH*.35,w*.22,d*.44,h*.26,cm);
      s+=line([[w*.78,d*.26,bodyZ+bodyH*.95],[w*.74,d*.08,bodyZ+bodyH*1.32]],"#e8e2d5",2.8);
      s+=line([[w*.78,d*.74,bodyZ+bodyH*.95],[w*.74,d*.92,bodyZ+bodyH*1.32]],"#e8e2d5",2.8);
    }else if(k==="camel"){
      s+=cube(w*.68,d*.34,bodyZ+bodyH*.4,w*.14,d*.32,h*.36,cm);
      s+=cube(w*.76,d*.34,bodyZ+bodyH*.92,w*.2,d*.32,h*.14,cm);
    }else{
      const drop=o.st==="bad"?-.1*h:0;
      s+=cube(w*.64,d*.33,bodyZ+bodyH*.55+drop,w*.15,d*.34,h*.3,cm);
      s+=cube(w*.73,d*.34,bodyZ+bodyH*1.12+drop,w*.23,d*.32,h*.15,cm);
      s+=line([[w*.64,d*.5,bodyZ+bodyH*1.45+drop],[w*.64,d*.5,bodyZ+bodyH*.85+drop]],mane,3.2);
    }
    // 짐 꾸러미
    if(o.cargo) s+=cube(w*.28,d*.16,bodyZ+bodyH*.7,w*.28,d*.68,h*.16,MAT.sun);
    // 탄 사람(기수)
    if(o.rider) s+=man(w*.45,d*.5,bodyZ+bodyH+(k==="camel"?h*.16:0),h*.54,o.rc||"acc");
    if(o.st==="busy"){
      const [a,b]=P(w*.86,d*.5,h*.95);
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" style="fill:${LED.busy}"/>`;
    }
    if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.55,34,"#ff6b57",4);
    return s;
  };
  SIZE.courier2Horse=[74,44,68];

  // 3) 결승 문자 키푸 (십진 자리 매듭을 실제 숫자대로 그려요)
  ART.courier2Kipu=(w,d,h,o)=>{
    const cords=o.cords||[{v:123,c:"sun"}];
    const cy=d*.5, topZ=h*.88, botZ=h*.1;
    let s=cube(0,d*.18,0,w,d*.64,6,MAT.card);
    // 나무 받침대 양쪽 기둥
    s+=cube(w*.04,cy-3,6,6,6,topZ-2,MAT.card)+cube(w*.9,cy-3,6,6,6,topZ-2,MAT.card);
    // 자릿수 안내선 (100, 10, 1의 자리)
    if(o.guides){
      for(const zf of [.72,.48,.24]){
        s+=line([[w*.1,cy,h*zf],[w*.9,cy,h*zf]],"rgba(80,72,58,.32)",1.2,'stroke-dasharray="4 4"');
      }
    }
    // 주줄(굵은 가로줄)
    s+=line([[w*.06,cy,topZ],[w*.94,cy,topZ]],"#6e5030",7.5);
    s+=line([[w*.06,cy,topZ+1],[w*.94,cy,topZ+1]],"#c8a067",2.2);
    // 매단 줄들
    const n=cords.length;
    cords.forEach((cd,i)=>{
      const cx=n===1?w*.5:w*(.18+.64*i/(n-1));
      const col=KCOL[cd.c]||KCOL.sun;
      const v=Math.max(0,Math.min(999,Math.round(cd.v||0)));
      const d2=Math.floor(v/100)%10, d1=Math.floor(v/10)%10, d0=v%10;
      if(cd.hi){
        const [a1,b1]=P(cx,cy,topZ), [a2,b2]=P(cx,cy,botZ);
        s+=`<line class="n" x1="${a1.toFixed(1)}" y1="${b1.toFixed(1)}" x2="${a2.toFixed(1)}" y2="${b2.toFixed(1)}" style="stroke:var(--sun-l);stroke-width:14;stroke-linecap:round;opacity:.55"/>`;
      }
      // 세로 매단 줄
      s+=line([[cx,cy,topZ],[cx,cy,botZ]],col,cd.hi?4:3);
      const [ta,tb]=P(cx,cy,topZ);
      s+=`<circle cx="${ta.toFixed(1)}" cy="${tb.toFixed(1)}" r="4.2" style="fill:${col}"/>`;
      // 100의 자리, 10의 자리: 홑매듭 여러 개를 세로로 쌓음
      const drawSimple=(cnt,zMid)=>{
        if(!cnt) return;
        const step=Math.min(6.2,26/Math.max(cnt,1));
        const z0=zMid+((cnt-1)*step)/2;
        for(let k=0;k<cnt;k++){
          const [a,b]=P(cx,cy,z0-k*step);
          s+=`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="5.2" ry="2.7" style="fill:${col}"/>`;
        }
      };
      drawSimple(d2,h*.72);
      drawSimple(d1,h*.48);
      // 1의 자리: 1은 8자 매듭, 2~9는 여러 번 감은 긴 매듭
      if(d0===1){
        const [a,b]=P(cx,cy,h*.24);
        s+=`<ellipse cx="${a.toFixed(1)}" cy="${(b-3.2).toFixed(1)}" rx="5.2" ry="3.2" style="fill:${col}"/><ellipse cx="${a.toFixed(1)}" cy="${(b+3.2).toFixed(1)}" rx="5.2" ry="3.2" style="fill:${col}"/>`;
      }else if(d0>1){
        const kh=Math.min(26,7+d0*2.4), [a,b]=P(cx,cy,h*.24);
        s+=`<rect x="${(a-5.5).toFixed(1)}" y="${(b-kh/2).toFixed(1)}" width="11" height="${kh.toFixed(1)}" rx="4.5" style="fill:${col}"/>`;
        for(let k=1;k<d0;k++){
          const ly=b-kh/2+kh*k/d0;
          s+=`<line x1="${(a-5.2).toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(a+5.2).toFixed(1)}" y2="${ly.toFixed(1)}" style="stroke:#23211d;stroke-width:1.1"/>`;
        }
      }
    });
    return s;
  };
  SIZE.courier2Kipu=[190,64,154];
}

/* ═════════ 레슨 1: 잉카의 차스키 ═════════ */
const CHASQUI=(()=>{
  const GAP_SPD=g=>Math.max(6,15-(g-2)*1.05);
  const LEG_KM=4, SOLO_M=[20,28,40,56], RELAY_M=[20,20,20,20];
  const MSGS=[["다리 끊김",0],["곡식 240자루",240],["군사 350명",350]];
  const altFac=m=>1-Math.max(0,m-1000)/8500;
  const altSpd=m=>12*altFac(m);
  return {
    id:"chasqui", title:"잉카의 차스키",
    sub:"바퀴도 말도 없던 안데스 산길을 사람이 이어 달렸어요.",
    legend:EX, key:"차스키 잉카 안데스 탐보 카팍냔 푸투투 이어달리기 고도",
    init:()=>({step:0,gap:4,mode:0,leg:0,msg:1,carry:0,spd:10,hrs:16,alt:3000}),
    enter:S=>{ S.leg=0; },
    changed:(S,k)=>{ if(k==="mode") S.leg=0; },
    acts:{
      run:S=>{ if(S.leg>=4) return false; S.leg++; if(S.leg>=4) return false; },
      resetRun:S=>{ S.leg=0; }
    },
    goals:[
      ["안데스 산길의 어려움",0],["탐보 간격과 속도",1],["이어 달리기와 혼자 뛰기",2],
      ["입말과 매듭으로 전하기",3],["하루 거리와 산 높이",4],["조개 나팔로 미리 알리기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["이동 수단","두 발",0],["지형","높은 산길",1]];
      if(s===1){ const v=GAP_SPD(S.gap), n=Math.ceil(60/S.gap); return [["60km 구간 수",n+"개",0],["예상 시간",(60/v).toFixed(1)+"시간",1]]; }
      if(s===2){
        const ms=S.mode?SOLO_M:RELAY_M, tot=ms.slice(0,S.leg).reduce((a,b)=>a+b,0);
        return [["달린 구간",`${S.leg} / 4구간`,0],["걸린 시간",tot+"분",1]];
      }
      if(s===3) return [["전하는 방법",S.carry?"입말 + 키푸":"입으로만 외우기",0],["숫자 정확도",S.carry||!MSGS[S.msg][1]?"높음":"틀릴 위험",1]];
      if(s===4){ const d=S.spd*S.hrs; return [["차스키 하루",num(d)+"km",1],["여행자 대비",(d/35).toFixed(1)+"배",0]]; }
      if(s===5){ const v=altSpd(S.alt); return [["해발 높이",num(S.alt)+"m",0],["예상 속도",v.toFixed(1)+"km/h",1]]; }
      return [["미리 알리는 신호","조개 나팔",1],["갈아타는 틈","줄어듦",0]];
    },
    steps:[
      {n:"안데스 길",k:"개념",h:"바퀴도 말도 없는 높은 산길",
       b:`<p>잉카 제국은 험한 안데스 산맥을 따라 길게 뻗어 있었어요. 당시 그곳에는 말도, 바퀴 달린 수레도 없었어요.</p><p>가파른 계단과 좁은 산길에서 소식을 빨리 전하려고 <b>사람이 이어 달리는 길</b>을 만들었어요.</p>`,
       r:`잉카는 산맥을 잇는 도로망 ‘카팍 냔’을 닦았어요. 길을 낸 이야기는 ‘옛날 길찾기’에서 더 다뤄요.`,
       scene:()=>{
         const h1=part("courier2Hut","h1",-250,0,{roof:"straw",m:"card"});
         const st1=part("bar","st1",-90,0,{w:74,d:66,h:24,m:"steel"});
         const st2=part("bar","st2",0,0,{w:74,d:66,h:52,m:"steel"});
         const st3=part("bar","st3",90,0,{w:74,d:66,h:80,m:"steel"});
         const p=part("person","runner",0,0,{z:52,m:"sun",h:52});
         const h2=part("courier2Hut","h2",250,0,{roof:"straw",m:"card",z:30});
         return {
           B:[h1,st1,st2,st3,p,h2],
           L:[under(h1,"수도 쿠스코"),above(p,"두 발로 산을 넘어요",{tone:"sun"}),under(h2,"먼 마을")],
           W:[{p:[[-200,0,10],[-90,0,26],[0,0,54],[90,0,82],[200,0,38]],tone:"acc",arrow:1}],
           V:[[0,0,150]]
         };
       }},
      {n:"탐보 간격",k:"직접 해보기",h:"길 따라 작은 쉼터를 세워요",
       b:`<p>혼자 멀리 뛰면 금방 지쳐요. 그래서 길목마다 작은 쉼터 <b>탐보</b>를 두고, 짧은 구간만 힘껏 뛰고 넘겼어요.</p>`,
       c:S=>{
         const v=GAP_SPD(S.gap), n=Math.ceil(60/S.gap), hrs=60/v;
         return ctl(range("탐보 사이 거리","gap",S.gap,2,10,1,S.gap+"km","촘촘히 (2km)","드물게 (10km)"))
           +`<p>60km에 구간 <b>${n}개</b>, 평균 시속 ${v.toFixed(1)}km로 <b>${hrs.toFixed(1)}시간</b> 걸려요. ${S.gap<=4?"구간이 짧아 힘껏 달릴 수 있어요.":"구간이 길어지면 주자가 지쳐 느려져요."}</p>`;
       },
       r:`작은 초소는 보통 몇 km 간격으로 두어, 다음 주자가 늘 쉰 상태로 기다렸어요.`,
       scene:S=>{
         const v=GAP_SPD(S.gap), x2=-110+(S.gap-2)*16;
         const h1=part("courier2Hut","h1",-270,0,{roof:"straw",m:"card"});
         const h2=part("courier2Hut","h2",x2,0,{roof:"straw",m:"card",flag:1});
         const sp=part("bar","sp",250,0,{w:64,d:60,h:10+v*9,m:S.gap<=5?"acc":"sun",grow:1});
         return {
           B:[h1,h2,sp],
           L:[under(h1,"탐보 1"),under(h2,`탐보 2 (${S.gap}km)`),above(sp,`시속 ${v.toFixed(1)}km`,{tone:S.gap<=5?"ok":"sun"})],
           W:[{...link(h1,h2),flow:go2(0.8+S.gap*.18,"sun",2)}],
           V:[[-270,0,0],[250,0,170]]
         };
       }},
      {n:"이어 달리기",k:"직접 해보기",h:"달리고 넘기고 곧장 이어가요",legend:SIM,
       b:`<p><b>차스키</b>는 소식을 받자마자 다음 탐보로 달려요. 16km(4km×4구간)를 이어 달릴 때와 혼자 뛸 때를 견줘 보세요.</p>`,
       c:S=>{
         const ms=S.mode?SOLO_M:RELAY_M, tot=ms.slice(0,S.leg).reduce((a,b)=>a+b,0);
         return ctl(picks("방식","mode",["이어 달리기 (4명)","혼자 달리기 (1명)"],S.mode)+GAP+playBtn("run","구간 달리기",650)+act("resetRun","처음부터",1))
           +`<p>${!S.leg?"단추를 눌러 4개 구간을 달려 보세요.":S.leg<4?`${S.leg}구간까지 <b>${tot}분</b> 걸렸어요.${S.mode&&S.leg>=2?" 혼자 뛰니 점점 느려져요.":""}`:S.mode?`혼자 뛰면 지쳐서 <b>${tot}분</b> 걸려요. 이어 달리기보다 64분 더 늦어요.`:`새 주자 4명이 이어 달려 <b>${tot}분</b> 만에 도착했어요!`}</p>`;
       },
       scene:S=>{
         const xs=[-270,-90,90,270];
         const hs=xs.map((x,i)=>part("courier2Hut","t"+i,x,0,{w:76,d:64,h:72,roof:"straw",m:i<=S.leg?"card":"off",flag:i===S.leg&&S.leg<4?1:0}));
         const rx=S.leg===0?-270:S.leg>=4?270:xs[S.leg];
         const runner=part("person","runner",rx,86,{m:S.mode&&S.leg>=2?"bad":"sun",h:54});
         const ws=seq(3,i=>({...link(hs[i],hs[i+1]),tone:i<S.leg?(S.mode&&i>=2?"bad":"acc"):"road",flow:i===S.leg-1?go2(1,"sun",1):null}));
         return {
           B:[...hs,runner],
           L:[above(hs[0],"출발",{tone:"mute"}),above(hs[1],"4km",{tone:"mute"}),above(hs[2],"8km",{tone:"mute"}),above(hs[3],"16km",{tone:"mute"}),under(runner,S.leg>=4?"도착!":S.mode&&S.leg>=2?"지쳤어요":"달리는 중",{tone:S.mode&&S.leg>=2?"bad":"sun"})],
           W:ws, V:[[-270,0,0],[270,110,120]]
         };
       }},
      {n:"말과 매듭",k:"직접 해보기",h:"입으로 외우고 매듭도 들고 뛰어요",
       b:`<p>짧은 말은 <b>입으로 외워</b> 전하고, 숫자가 많으면 매듭 줄 <b>키푸</b>를 함께 들고 뛰었어요.</p>`,
       c:S=>{
         const [txt,val]=MSGS[S.msg];
         return ctl(picks("전할 소식 (예시)","msg",MSGS.map(m=>m[0]),S.msg)+GAP+picks("전하는 법","carry",["입말만 (예시)","입말 + 키푸"],S.carry))
           +`<p>${!val?"짧은 한 문장은 입말만으로도 빠르게 전해져요.":S.carry?`숫자 <b>${val}</b>을 키푸에 묶으면 여러 번 넘겨도 그대로 남아요.`:`여러 사람을 거치면 <b>${val}</b> 같은 숫자는 잘못 들을 위험이 커요.`}</p>`;
       },
       r:`외워서 전하는 방식은 예시예요. 수량은 키푸로 남기고 사정은 말로 덧붙였어요.`,
       scene:S=>{
         const val=MSGS[S.msg][1];
         const p1=part("person","p1",-265,0,{m:"acc",h:58});
         const p2=part("person","p2",265,0,{m:"green",h:58});
         const mid=S.carry&&val?part("courier2Kipu","kp",0,0,{w:150,d:54,h:126,cords:[{v:val,c:"sun",hi:1}],guides:1})
           :part("mail","ml",0,0,{w:58,d:26,h:40,m:val&&!S.carry?"bad":"sun"});
         return {
           B:[p1,mid,p2],
           L:[above(p1,"보내는 주자",{tone:"mute"}),under(mid,S.carry&&val?`키푸: ${val}`:val?"입말만 (흔들림)":"짧은 입말",{tone:val&&!S.carry?"bad":"sun"}),above(p2,"받는 주자",{tone:"mute"})],
           W:[{...link(p1,mid),flow:go2(1.4)},{...link(mid,p2),flow:go2(1.4,val&&!S.carry?"bad":"green")}]
         };
       }},
      {n:"하루 거리",k:"직접 해보기",h:"하루에 얼마나 멀리 갈까요?",
       b:`<p>주자가 이어 달리면 하루에 아주 멀리 가요. 속도와 달리는 시간을 바꿔 계산해 보세요.</p>`,
       c:S=>{
         const d=S.spd*S.hrs, ratio=d/35;
         return ctl(range("평균 속도 (예시)","spd",S.spd,6,14,1,S.spd+"km/h","느림","빠름")+range("하루 달리는 시간","hrs",S.hrs,8,24,2,S.hrs+"시간","낮만","밤낮"))
           +`<p>하루 <b>${num(d)}km</b>예요. 걷는 여행자(예시 35km)보다 <b>${ratio.toFixed(1)}배</b> 빨라요.</p>`;
       },
       r:`하루 200km 넘게 갔다는 기록도 있지만, 길과 밤길 여부에 따라 차이가 컸어요.`,
       scene:S=>{
         const d=S.spd*S.hrs;
         const wBar=part("bar","wb",-225,0,{w:74,d:66,h:35*.55,m:"steel",grow:1});
         const cBar=part("bar","cb",20,0,{w:74,d:66,h:Math.min(200,d*.55),m:"acc",grow:1});
         const ck=part("clock","ck",250,0,{t:S.hrs/24,w:78,d:78,h:92});
         return {
           B:[wBar,cBar,ck],
           L:[under(wBar,"여행자 35km"),above(cBar,`차스키 ${num(d)}km`,{tone:"sun"}),under(ck,`하루 ${S.hrs}시간`)],
           V:[[20,0,210]]
         };
       }},
      {n:"산과 숨",k:"직접 해보기",h:"높은 산일수록 발걸음이 느려져요",
       b:`<p>안데스 길은 해발 <b>3,000~4,000m</b>를 넘나들어요. 공기가 옅고 가파르면 같은 주자도 느려져요.</p>`,
       c:S=>{
         const v=altSpd(S.alt), mins=Math.round(20/v*60);
         return ctl(range("길의 높이 (해발)","alt",S.alt,500,4500,500,num(S.alt)+"m","낮은 땅","높은 산"))
           +`<p>시속 약 <b>${v.toFixed(1)}km</b>로 줄어 20km에 <b>${mins}분</b> 걸려요. ${S.alt>=3500?"고지대에서는 쉼터를 더 촘촘히 뒀어요.":"낮은 길에서는 빠른 속도를 지키기 쉬워요."}</p>`;
       },
       r:`현지인은 높은 곳에 적응했지만, 가파른 경사와 얇은 공기는 여전히 속도를 늦췄어요.`,
       scene:S=>{
         const v=altSpd(S.alt), mh=18+S.alt/4500*145;
         const mtn=part("bar","mtn",-170,0,{w:110,d:96,h:mh,m:S.alt>=3500?"bad":"steel",grow:1});
         const p=part("person","runner",-170,0,{z:mh,m:"sun",h:46});
         const sb=part("bar","sb",170,0,{w:76,d:68,h:12+v*11,m:"acc",grow:1});
         return {
           B:[mtn,p,sb],
           L:[under(mtn,`해발 ${num(S.alt)}m`),above(sb,`속도 ${v.toFixed(1)}km/h`,{tone:S.alt>=3500?"bad":"ok"})],
           V:[[-170,0,210],[170,0,170]]
         };
       }},
      {n:"조개 나팔",k:"개념",h:"도착하기 전에 나팔을 불어요",
       b:`<p>차스키는 탐보가 보이면 <b>조개 나팔(푸투투)</b>을 불었어요. 다음 주자가 미리 나와 함께 뛰며 소식을 받아 곧장 출발했지요.</p><p>이렇게 <b>넘기는 틈</b>을 줄이면 하루에 수십 번 이어 달려도 시간이 크게 아껴져요.</p>`,
       r:`달리기 계주에서 바통을 받기 전에 미리 뛰어 나가는 것과 같은 원리예요.`,
       scene:()=>{
         const p1=part("person","p1",-250,0,{m:"sun",h:56});
         const h=part("courier2Hut","h1",0,0,{roof:"straw",m:"card",flag:3});
         const p2=part("person","p2",250,0,{m:"acc",h:56});
         return {
           B:[p1,h,p2],
           L:[under(p1,"나팔 신호",{tone:"sun"}),above(h,"탐보",{tone:"mute"}),under(p2,"미리 나와 출발",{tone:"ok"})],
           W:[{...link(p1,h),flow:go2(1.1,"sun",2)},{...link(h,p2),flow:go2(1.1,"green",2)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 결승 문자 키푸 ═════════ */
const KIPU=(()=>{
  const ITEMS=[["노란 줄","옥수수",235,"sun"],["초록 줄","감자",140,"green"],["파란 줄","옷감",86,"acc"],["빨간 줄","소금",102,"bad"]];
  const ROLES=[
    ["새 기록 묶기","거둔 곡식과 인구를 십진 자리에 맞춰 정확히 매듭으로 묶었어요."],
    ["사본 만들어 두기","중요한 기록은 똑같이 두 벌을 묶어 서로 다른 창고에 보관했어요."],
    ["다른 역과 대조","중앙 관리와 지방 관리가 각자 가진 키푸를 맞춰 틀림을 찾았어요."]
  ];
  const valOf=d=>d[0]*100+d[1]*10+d[2];
  return {
    id:"kipu", title:"결승 문자 키푸",
    sub:"종이와 글자 대신 줄에 매듭을 묶어 숫자를 남겼어요.",
    legend:EX, key:"키푸 매듭 십진법 결승문자 키푸카마욕 세금 창고 기록",
    init:()=>({step:0,d:[2,4,3],pl:0,kd:2,cord:0,inC:250,outC:75,role:0,vA:125,vB:150,view:0}),
    changed:(S,k)=>{
      if(k==="pl") S.kd=S.d[S.pl];
      if(k==="kd") S.d[S.pl]=S.kd;
    },
    goals:[
      ["십진 자리 매듭 읽기",0],["줄 색과 위치의 뜻",1],["세금과 창고 기록",2],
      ["아직 연구 중인 비밀",3],["키푸카마욕과 합산·비교",4]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["묶은 숫자",String(valOf(S.d)),1],["자릿수",`${S.d[0]}백 ${S.d[1]}십 ${S.d[2]}`,0]];
      if(s===1){ const it=ITEMS[S.cord]; return [["고른 줄",it[0],0],["품목과 수량",`${it[1]} ${it[2]}`,1]]; }
      if(s===2) return [["거둔 양",S.inC+"자루",0],["창고 남음",(S.inC-S.outC)+"자루",1]];
      if(s===3) return [["숫자 기록","확인됨",0],["글자·이야기","연구 중",1]];
      if(s===4) return [["전문가","키푸카마욕",0],["지금 하는 일",ROLES[S.role][0],1]];
      if(s===5){ const sum=S.vA+S.vB+125; return [["세 마을 합계",sum+"자루",1],["줄 수","4줄 (합계 포함)",0]]; }
      return [["보기 방식",S.view?"오늘날 표":"키푸 매듭",1]];
    },
    steps:[
      {n:"십진 매듭",k:"직접 해보기",h:"매듭 높이가 자릿값이에요",
       b:`<p><b>키푸</b>는 매듭 높이로 100·10·1의 자리를 나누고, <b>0은 빈칸</b>으로 둬요.</p>`,
       c:S=>{
         const v=valOf(S.d), hasZ=S.d.includes(0);
         return ctl(picks("바꿀 자리","pl",["백의 자리","십의 자리","일의 자리"],S.pl)+range("매듭 개수","kd",S.kd,0,9,1,S.kd+"개","0 (빈칸)","9개"))
           +`<p>100×${S.d[0]} + 10×${S.d[1]} + 1×${S.d[2]} = <b>${v}</b>. ${hasZ?"0인 자리는 비워 둬요.":"매듭 개수와 높이만으로 읽어요."}</p>`;
       },
       r:`1의 자리는 길게 감은 매듭(1은 8자 매듭)으로 10의 자리와 구분했어요.`,
       scene:S=>{
         const v=valOf(S.d);
         const kp=part("courier2Kipu","kp",-65,0,{w:200,d:68,h:210,cords:[{v,c:"sun",hi:1}],guides:1});
         return {
           B:[kp],
           L:[
             above(kp,`읽은 숫자: ${v}`,{tone:"sun"}),
             {id:"z2",x:175,y:0,z:182,dy:0,text:`100의 자리: ${S.d[0]}`,tone:S.pl===0?"sun":"mute"},
             {id:"z1",x:175,y:0,z:110,dy:0,text:`10의 자리: ${S.d[1]}`,tone:S.pl===1?"sun":"mute"},
             {id:"z0",x:175,y:0,z:38,dy:0,text:`1의 자리: ${S.d[2]}`,tone:S.pl===2?"sun":"mute"}
           ],
           V:[[-165,0,0],[245,0,225]]
         };
       }},
      {n:"색과 위치",k:"직접 해보기",h:"줄의 색과 순서가 품목을 알려 줘요",
       b:`<p>숫자만 있으면 무엇을 센 건지 몰라요. 그래서 <b>줄 색깔</b>과 <b>매단 위치</b>로 곡식이나 옷감을 구분했어요.</p>`,
       c:S=>{
         const it=ITEMS[S.cord];
         return ctl(picks("살펴볼 줄","cord",ITEMS.map(x=>x[0]),S.cord))
           +`<p>${S.cord+1}번째 <b>${it[0]}</b>은 <b>${it[1]}</b>을 뜻하고, 매듭은 <b>${it[2]}</b>을 가리켜요.</p>`;
       },
       r:`색깔은 자연 염색 실을 섞어 수십 가지로 만들었고, 작은 가지줄을 매달아 세부 항목도 적었어요.`,
       scene:S=>{
         const it=ITEMS[S.cord];
         const kp=part("courier2Kipu","kp",-95,0,{w:230,d:68,h:168,cords:ITEMS.map((x,i)=>({v:x[2],c:x[3],hi:i===S.cord}))});
         const pk=part("pack","item",200,0,{w:74,d:64,h:54,m:it[3],text:String(it[2]),fs:19});
         return {
           B:[kp,pk],
           L:[under(kp,"색과 자리로 품목 구분"),above(pk,`${it[1]} ${it[2]}`,{tone:"sun"})],
           W:[{...link(kp,pk),flow:go2(1.4,it[3]==="bad"?"bad":"sun",1)}]
         };
       }},
      {n:"창고와 세금",k:"직접 해보기",h:"거둔 세금과 창고 재고를 맞춰요",
       b:`<p>잉카는 돈 대신 곡식과 일손으로 세금을 받았어요. 거둔 양과 나눠 준 양을 키푸로 적어 <b>창고(콜카)</b>와 맞췄어요.</p>`,
       c:S=>{
         const rem=S.inC-S.outC;
         return ctl(range("거둔 옥수수","inC",S.inC,100,350,25,S.inC+"자루","100","350")+range("나눠 준 양","outC",S.outC,0,100,25,S.outC+"자루","0","100"))
           +`<p>거둠 ${S.inC} − 나눔 ${S.outC} = 창고 남음 <b>${rem}자루</b>. 세 줄의 매듭이 창고 재고와 맞아야 해요.</p>`;
       },
       scene:S=>{
         const rem=S.inC-S.outC;
         const hut=part("courier2Hut","wh",-240,0,{roof:"straw",m:"card"});
         const kp=part("courier2Kipu","kp",0,0,{w:200,d:64,h:158,cords:[{v:S.inC,c:"sun"},{v:S.outC,c:"bad"},{v:rem,c:"green",hi:1}]});
         const bar=part("bar","rem",240,0,{w:66,d:60,h:10+rem*.45,m:"green",grow:1});
         return {
           B:[hut,kp,bar],
           L:[under(hut,"창고 (콜카)"),above(kp,`거둠 ${S.inC} · 씀 ${S.outC}`,{tone:"mute"}),above(bar,`남음 ${rem}자루`,{tone:"ok"})],
           W:[link(hut,kp),link(kp,bar)],
           V:[[240,0,190]]
         };
       }},
      {n:"글자일까?",k:"개념",h:"이야기도 적었을지는 아직 연구 중이에요",
       b:`<p>키푸의 십진 숫자 규칙은 잘 알려져 있어요. 하지만 사람 이름이나 역사 이야기 같은 <b>글자·말</b>까지 담았는지는 <b>아직 연구 중</b>이에요.</p><p>숫자 규칙에 맞지 않는 매듭 묶음이 발견되어, 학자들이 옛 기록과 비교하며 뜻을 풀고 있어요.</p>`,
       r:`스페인 정복 뒤 많은 키푸가 사라졌고, 읽을 줄 알던 사람도 줄어 해독이 쉽지 않아요.`,
       scene:()=>{
         const k1=part("courier2Kipu","k1",-175,0,{w:170,d:60,h:145,cords:[{v:324,c:"sun"},{v:105,c:"acc"}]});
         const k2=part("courier2Kipu","k2",175,0,{w:170,d:60,h:145,cords:[{v:47,c:"violet"},{v:81,c:"bad"}]});
         const d=part("safe","q",0,115,{w:64,d:54,h:64,icon:"search",m:"steel"});
         return {
           B:[k1,k2,d],
           L:[above(k1,"숫자 기록 (확인됨)",{tone:"ok"}),above(k2,"말·이야기? (연구 중)",{tone:"sun"}),under(d,"학자들이 해독 중")],
           W:[link(k1,d,{turn:"y"}),link(k2,d,{turn:"y"})]
         };
       }},
      {n:"키푸카마욕",k:"직접 해보기",h:"매듭을 묶고 읽는 전문가예요",
       b:`<p>아무나 키푸를 읽지는 못했어요. 훈련받은 기록 전문가 <b>키푸카마욕</b>이 매듭을 묶고 소리 내어 읽었어요.</p>`,
       c:S=>ctl(picks("키푸카마욕이 하는 일","role",ROLES.map(r=>r[0]),S.role))+`<p>${ROLES[S.role][1]}</p>`,
       r:`중요한 숫자는 두 사람이 따로 묶어 비교함으로써 실수나 거짓 보고를 막았어요.`,
       scene:S=>{
         const p1=part("person","km",-230,0,{m:"acc",h:58});
         const k1=part("courier2Kipu","kp",0,0,{w:170,d:60,h:148,cords:[{v:215,c:"sun"},{v:130,c:"green"}]});
         const r=S.role===0?part("courier2Hut","r",230,0,{roof:"straw",m:"card"})
           :S.role===1?part("courier2Kipu","r",230,0,{w:140,d:54,h:126,cords:[{v:215,c:"sun"},{v:130,c:"green"}]})
           :part("person","r",230,0,{m:"green",h:58});
         return {
           B:[p1,k1,r],
           L:[under(p1,"키푸카마욕"),above(k1,"원본 키푸",{tone:"sun"}),under(r,["창고 기록","똑같은 사본","중앙 관리 대조"][S.role],{tone:S.role===2?"ok":"mute"})],
           W:[{...link(p1,k1),flow:go2(1.5)},{...link(k1,r),flow:go2(1.5,S.role===2?"green":"sun",1)}]
         };
       }},
      {n:"합산과 보관",k:"직접 해보기",h:"여러 마을 키푸를 한 줄로 합쳐요",
       b:`<p>마을마다 매단 줄을 모은 뒤, 맨 끝에 <b>합계 줄</b>을 따로 묶어 전체를 한눈에 봤어요.</p>`,
       c:S=>{
         const sum=S.vA+S.vB+125;
         return ctl(range("A마을 곡식","vA",S.vA,50,250,25,S.vA+"자루","50","250")+range("B마을 곡식","vB",S.vB,50,250,25,S.vB+"자루","50","250"))
           +`<p>A(${S.vA}) + B(${S.vB}) + C(125) = <b>${sum}자루</b>. 합계 줄 매듭이 곧장 바뀌어요.</p>`;
       },
       r:`면이나 알파카 털실로 짠 키푸는 가볍고 말아서 들고 다니기 좋아 오래 보관했어요.`,
       scene:S=>{
         const sum=S.vA+S.vB+125;
         const kp=part("courier2Kipu","kp",-65,0,{w:240,d:68,h:170,cords:[{v:S.vA,c:"acc"},{v:S.vB,c:"green"},{v:125,c:"card"},{v:sum,c:"bad",hi:1}]});
         const b=part("bar","sum",220,0,{w:70,d:64,h:10+sum*.26,m:"bad",grow:1});
         return {
           B:[kp,b],
           L:[under(kp,"A · B · C · 합계 줄"),above(b,`합계 ${sum}`,{tone:"sun"})],
           W:[{...link(kp,b),flow:go2(1.4,"bad",1)}],
           V:[[220,0,190]]
         };
       }},
      {n:"표와 비교",k:"직접 해보기",h:"오늘날의 표와 닮은 점이 많아요",
       b:`<p>키푸의 줄 색은 <b>열 이름</b>, 줄 하나는 <b>숫자 칸</b>, 맨 끝 줄은 <b>합계 칸</b>과 구조가 같아요.</p>`,
       c:S=>ctl(picks("같은 기록 보기","view",["키푸 (매듭 줄)","오늘날 표 (문서)"],S.view))
         +table(["품목","수량","키푸 표현"],[["옥수수","235","노란 줄"],["감자","140","초록 줄"],["합계","375","빨간 합계 줄"]])
         +`<p>${S.view?"표는 고치고 복사하기 쉬워졌지만, 항목을 나누고 합산하는 생각은 키푸와 같아요.":"글자가 없어도 자리와 색의 약속만으로 체계적인 회계 표를 만들었어요."}</p>`,
       scene:S=>{
         const kp=part("courier2Kipu","kp",-160,0,{w:200,d:64,h:154,cords:[{v:235,c:"sun",hi:!S.view},{v:140,c:"green",hi:!S.view},{v:375,c:"bad",hi:!S.view}]});
         const lp=part("laptop","lp",185,0,{w:122,d:90,h:92,ui:"web",text:S.view?"375":"",fs:22});
         return {
           B:[kp,lp],
           L:[above(kp,"매듭 표 (키푸)",{tone:!S.view?"sun":"mute"}),above(lp,"오늘날 표",{tone:S.view?"ok":"mute"})],
           W:[{...link(kp,lp),flow:go2(1.6,S.view?"green":"sun",1)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 조선의 파발: 기발과 보발 ═════════ */
const BALPA=(()=>{
  const SPAN_SPD=sp=>sp<=12?15:Math.max(9,15-(sp-12)*.7);
  const URGS=[
    ["보통","약 80km/일","평소 순서대로 다음 발참으로 넘겨요."],
    ["급함","약 120km/일","다른 공문보다 먼저 출발하고 쉴 틈을 줄여요."],
    ["가장 급함","약 200km/일","밤에도 횃불을 들고 가장 빠른 말로 달려요."]
  ];
  const WXS=[
    ["맑음",1,"길이 마르고 시야가 좋아 제 속도가 나와요."],
    ["비·진흙",.72,"말발굽이 빠져 미끄러워져 속도가 줄어요."],
    ["눈길",.55,"말이 가기 어려워 사람이 걸어 넘기기도 해요."],
    ["강 범람",.4,"나룻배가 끊겨 먼 다리로 돌아가야 해요."]
  ];
  return {
    id:"balpa", title:"조선의 파발: 기발과 보발",
    sub:"급한 군사 소식을 말과 두 발로 이어 전한 조선의 통신망이에요.",
    legend:EX, key:"파발 기발 보발 조선 군사 소식 발참 파발꾼",
    init:()=>({step:0,kind:0,dist:120,span:12,urg:1,hrs:12,wx:0}),
    goals:[
      ["파발이 생긴 까닭",0],["기발과 보발 비교",1],["발참 간격과 급한 표시",2],
      ["하루 거리와 날씨 영향",4],["나라 일 전용 통신망",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전하는 것","자세한 문서",1],["맡은 일","군사·나라 급보",0]];
      if(s===1){ const v=S.kind?7.5:15; return [["종류",S.kind?"보발 (사람)":"기발 (말)",0],["예상 시간",(S.dist/v).toFixed(1)+"시간",1]]; }
      if(s===2){ const n=Math.ceil(120/S.span)-1, t=120/SPAN_SPD(S.span)+n*3/60; return [["120km 발참 수",n+"곳",0],["예상 시간",t.toFixed(1)+"시간",1]]; }
      if(s===3) return [["긴급 등급",URGS[S.urg][0],0],["하루 목표 (예시)",URGS[S.urg][1],1]];
      if(s===4){ const d=(S.kind?7.5:15)*S.hrs; return [["하루 거리",num(d)+"km",0],["400km 걸리는 날",(400/d).toFixed(1)+"일",1]]; }
      if(s===5){ const t=120/(15*WXS[S.wx][1]); return [["날씨",WXS[S.wx][0],0],["120km 시간",t.toFixed(1)+"시간",1]]; }
      return [["이용 대상","나라 공문만",1],["개인 편지","불가",0]];
    },
    steps:[
      {n:"급한 소식",k:"개념",h:"불빛만으로는 자세한 말을 못 전해요",
       b:`<p>산 위 봉수는 빠르지만 “적이 나타났다” 같은 짧은 신호만 보내요. 임진왜란 때 <b>자세한 보고서</b>를 빨리 나르려고 조선은 <b>파발</b>을 세웠어요.</p><p>파발은 군사 소식만 전담해, 문서를 다음 거점으로 곧장 이어 날랐어요.</p>`,
       r:`봉수는 3장에서 자세히 배워요. 파발은 문서를 직접 들고 달려 내용을 구체적으로 전했어요.`,
       scene:()=>{
         const h1=part("courier2Hut","b1",-250,0,{roof:"tile",m:"white",flag:2});
         const hr=part("courier2Horse","hr",0,0,{rider:1,rc:"acc",m:"card"});
         const h2=part("courier2Hut","b2",250,0,{roof:"tile",m:"white"});
         return {
           B:[h1,hr,h2],
           L:[under(h1,"변방 초소"),above(hr,"군사 문서 전달",{tone:"sun"}),under(h2,"한양 도성")],
           W:[{...link(h1,hr),flow:go2(1.2,"sun",1)},{...link(hr,h2),flow:go2(1.2,"sun",1)}]
         };
       }},
      {n:"기발과 보발",k:"직접 해보기",h:"말을 타는 기발, 걸어 뛰는 보발",
       b:`<p>말을 갈아타는 <b>기발</b>과, 사람이 직접 뛰는 <b>보발</b> 두 가지가 있었어요.</p>`,
       c:S=>{
         const v=S.kind?7.5:15, hrs=S.dist/v;
         return ctl(picks("파발 종류","kind",["기발 (말)","보발 (사람)"],S.kind)+GAP+range("전할 거리","dist",S.dist,40,200,20,S.dist+"km","40km","200km"))
           +`<p>시속 ${v}km(예시)로 약 <b>${hrs.toFixed(1)}시간</b> 걸려요. ${S.kind?"보발은 산길에 강하고 말 유지비가 없어요.":"기발은 두 배쯤 빠르지만 말 부담이 커요."}</p>`;
       },
       r:`북쪽 큰 길에는 기발을, 산이 많은 남쪽 길에는 보발을 많이 두었어요.`,
       scene:S=>{
         const hr=part("courier2Horse","hr",-150,-95,{rider:1,m:S.kind?"off":"card",st:S.kind?"off":"ok"});
         const ps=part("person","ps",-150,95,{m:S.kind?"sun":"off",h:56});
         const dst=part("courier2Hut","b2",210,0,{roof:"tile",m:"white"});
         const tG=(S.dist/15).toFixed(1), tB=(S.dist/7.5).toFixed(1);
         return {
           B:[hr,ps,dst],
           L:[above(hr,`기발 ${tG}시간`,{tone:!S.kind?"sun":"mute"}),under(ps,`보발 ${tB}시간`,{tone:S.kind?"sun":"mute"}),under(dst,`${S.dist}km 도착`)],
           W:[{...link(hr,dst,{at:40}),flow:!S.kind?go2(1.1,"sun",2):null},{...link(ps,dst,{at:40}),flow:S.kind?go2(2,"acc",2):null}]
         };
       }},
      {n:"발참 간격",k:"직접 해보기",h:"길목마다 발참을 세워 갈아타요",
       b:`<p>파발꾼이 대기하는 곳을 <b>발참</b>이라고 해요. 보통 25~30리(약 10~12km, 예시)마다 두어 지치기 전에 넘겼어요.</p>`,
       c:S=>{
         const n=Math.ceil(120/S.span)-1, v=SPAN_SPD(S.span), t=120/v+n*3/60;
         return ctl(range("발참 사이 거리","span",S.span,8,20,2,S.span+"km","촘촘히 (8km)","드물게 (20km)"))
           +`<p>120km에 발참 <b>${n}곳</b>이 필요하고 약 <b>${t.toFixed(1)}시간</b> 걸려요. ${S.span<=12?"간격이 적당해 빠른 속도를 지켜요.":"간격이 넓어지면 말이 지쳐 속도가 떨어져요."}</p>`;
       },
       scene:S=>{
         const v=SPAN_SPD(S.span), t=120/v+(Math.ceil(120/S.span)-1)*3/60;
         const x2=-90+(S.span-8)*10;
         const h1=part("courier2Hut","b1",-260,0,{roof:"tile",m:"white"});
         const h2=part("courier2Hut","b2",x2,0,{roof:"tile",m:"white",flag:1});
         const b=part("bar","tm",240,0,{w:68,d:62,h:12+t*11,m:S.span<=12?"acc":"bad",grow:1});
         return {
           B:[h1,h2,b],
           L:[under(h1,"발참 1"),under(h2,`발참 2 (${S.span}km)`),above(b,`총 ${t.toFixed(1)}시간`,{tone:S.span<=12?"ok":"bad"})],
           W:[{...link(h1,h2),flow:go2(0.9+S.span*.08,"sun",2)}],
           V:[[240,0,185]]
         };
       }},
      {n:"급한 표시",k:"직접 해보기",h:"문서 겉면에 급한 정도를 적어요",
       b:`<p>모든 소식이 똑같이 급하지는 않아요. 문서 겉면에 <b>긴급 정도</b>를 표시해 발참마다 서두르는 수준을 바꿨어요.</p>`,
       c:S=>ctl(picks("긴급 등급 (예시)","urg",URGS.map(u=>u[0]),S.urg))+`<p>목표 속도 <b>${URGS[S.urg][1]}</b>. ${URGS[S.urg][2]}</p>`,
       r:`중요한 공문은 봉인하고 발송 시각을 함께 적어, 중간에서 늦추거나 몰래 열어 보지 못하게 했어요.`,
       scene:S=>{
         const d=part("doc","doc",-240,0,{w:54,d:22,h:68,m:["white","sun","bad"][S.urg]});
         const h=part("courier2Hut","b1",0,0,{roof:"tile",m:"white",flag:S.urg===2?2:S.urg===1?1:3});
         const hr=part("courier2Horse","hr",235,0,{rider:1,m:"card",rc:S.urg===2?"bad":"acc"});
         return {
           B:[d,h,hr],
           L:[above(d,URGS[S.urg][0],{tone:["mute","sun","bad"][S.urg]}),under(h,"발참 확인"),above(hr,URGS[S.urg][1],{tone:S.urg===2?"bad":"sun"})],
           W:[{...link(d,h),flow:go2(2-S.urg*.6,S.urg===2?"bad":"sun",S.urg+1)},{...link(h,hr),flow:go2(2-S.urg*.6,S.urg===2?"bad":"sun",S.urg+1)}]
         };
       }},
      {n:"하루 거리",k:"직접 해보기",h:"변방에서 한양까지 며칠 걸릴까요?",
       b:`<p>변방에서 한양까지 <b>400km</b>(예시)를 달려 볼게요. 기발과 보발, 하루 운행 시간에 따라 며칠이 걸리는지 계산해요.</p>`,
       c:S=>{
         const daily=(S.kind?7.5:15)*S.hrs, days=400/daily;
         return ctl(picks("종류","kind",["기발 (15km/h)","보발 (7.5km/h)"],S.kind)+GAP+range("하루 달리는 시간","hrs",S.hrs,8,20,2,S.hrs+"시간","낮만","밤낮"))
           +`<p>하루 <b>${num(daily)}km</b>를 가므로 400km는 약 <b>${days.toFixed(1)}일</b> 걸려요. ${days<=2?"밤낮으로 이어 달려 이틀 안에 닿아요.":"하루 운행이 짧거나 보발이면 며칠이 걸려요."}</p>`;
       },
       scene:S=>{
         const daily=(S.kind?7.5:15)*S.hrs, k=Math.min(1,daily/400);
         const h1=part("courier2Hut","b1",-270,0,{roof:"tile",m:"white"});
         const h2=part("courier2Hut","b2",270,0,{roof:"tile",m:"white",flag:3});
         const rx=-170+k*340;
         const mv=S.kind?part("person","mv",rx,0,{m:"sun",h:54}):part("courier2Horse","mv",rx,0,{rider:1,m:"card"});
         return {
           B:[h1,mv,h2],
           L:[under(h1,"변방 (0km)"),above(mv,`첫날 ${num(Math.min(400,daily))}km 도달`,{tone:"sun"}),under(h2,"한양 (400km)")],
           W:[link(h1,h2)],
           V:[[-270,0,0],[270,0,120]]
         };
       }},
      {n:"비와 눈",k:"직접 해보기",h:"비바람과 눈이 오면 속도가 떨어져요",
       b:`<p>맑은 날 계산은 이상적인 값이에요. 진흙길이나 폭설, 강물이 불면 <b>기발도 제 속도를 못 내요.</b></p>`,
       c:S=>{
         const [nm,fac,desc]=WXS[S.wx], t=120/(15*fac);
         return ctl(picks("날씨","wx",WXS.map(w=>w[0]),S.wx))
           +`<p>120km를 가는 데 <b>${t.toFixed(1)}시간</b>(맑은 날 8.0시간) 걸려요. ${desc}</p>`;
       },
       r:`악천후에는 말이 미끄러지기 쉬워 기발 구간에서도 사람이 걸어 넘기는 일이 잦았어요.`,
       scene:S=>{
         const [,fac]=WXS[S.wx], t=120/(15*fac);
         const h1=part("courier2Hut","b1",-250,0,{roof:"tile",m:"white"});
         const pad=part("pad","road",0,0,{w:150,d:90,h:6,m:S.wx===0?"pad":S.wx===1?"card":S.wx===2?"white":"acc"});
         const hr=part("courier2Horse","hr",0,0,{z:6,rider:1,m:"card",st:S.wx===0?"ok":S.wx===1?"busy":"bad"});
         const b=part("bar","tm",240,0,{w:68,d:62,h:10+t*8.5,m:S.wx>=2?"bad":S.wx===1?"sun":"acc",grow:1});
         return {
           B:[h1,pad,hr,b],
           L:[under(h1,"출발 발참"),above(hr,WXS[S.wx][0],{tone:S.wx>=2?"bad":"sun"}),above(b,`${t.toFixed(1)}시간`,{tone:S.wx>=2?"bad":"ok"})],
           W:[{...link(h1,pad),flow:go2(1.2/fac,S.wx>=2?"bad":"sun",1)}],
           V:[[240,0,195]]
         };
       }},
      {n:"나라 일만",k:"개념",h:"개인 편지는 파발로 못 보냈어요",
       b:`<p>파발을 굴리는 데는 말과 사람, 곡식이 아주 많이 들었어요. 그래서 <b>나라의 공문과 군사 소식</b>만 보내도록 엄격히 막았어요.</p><p>백성의 개인 편지는 오가는 장사꾼이나 인편에 부탁해 며칠씩 기다려야 했어요.</p>`,
       r:`누구나 요금을 내고 편지를 부치는 근대 우편 제도는 훨씬 뒤인 19세기 말에 시작됐어요.`,
       scene:()=>{
         const d=part("doc","pub",-240,-95,{w:52,d:22,h:64,m:"sun"});
         const m=part("mail","prv",-240,95,{w:54,d:24,h:38,m:"bad"});
         const h=part("courier2Hut","b1",20,0,{roof:"tile",m:"white",flag:3});
         const hr=part("courier2Horse","hr",245,0,{rider:1,m:"card"});
         return {
           B:[d,m,h,hr],
           L:[above(d,"나라 공문 (통과)",{tone:"ok"}),under(m,"개인 편지 (불가)",{tone:"bad"}),under(h,"파발참"),above(hr,"출발",{tone:"sun"})],
           W:[{...link(d,h,{at:-100}),flow:go2(1.3,"green",2)},{...link(m,h,{at:-100}),tone:"cut"},{...link(h,hr),flow:go2(1.3,"sun",1)}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 이어달리기로 거리와 속도 ═════════ */
const RELAYMATH=(()=>{
  const runDist=(spd,st)=>[12,18,24][st-1]*Math.pow(8/spd,1.9);
  const horseDist=v=>45*Math.pow(10/v,1.65);
  const HSPDS=[10,15,20,25,30,35];
  const CMPS=[
    ["사람 혼자",20,"걷기와 휴식을 섞어 평균 시속 5km로 가요."],
    ["사람 이어달리기",9.7,"5km마다 새 주자가 시속 11km로 뛰고 2분씩 넘겨요."],
    ["말 한 필",11.1,"한 필이 쉬어 가며 평균 시속 9km로 가요."],
    ["말 갈아타기",5.4,"15km마다 새 말로 시속 20km, 교대 4분으로 가요."]
  ];
  const legSpd=gap=>Math.max(8,24/(1+Math.pow(gap/22,1.8)));
  const totalT=(dist,gap,swap)=>{ const n=Math.ceil(dist/gap), v=legSpd(gap); return {n,v,run:dist/v,sw:(n-1)*swap/60,tot:dist/v+(n-1)*swap/60}; };
  const simLegs=memo((road,trial)=>{
    const r=rng(211+road*37+trial*19);
    return seq(10,()=>{
      const base=36; // 10km 기준 36분 (약 16.7km/h)
      const spread=road===0?.12:road===1?.45:.85;
      const pen=road===0?0:road===1?8:20;
      return Math.round(base+pen+r()*spread*40);
    });
  });
  const solveGap=goalH=>{
    let best=null;
    for(let g=30;g>=4;g--){
      const a=totalT(300,g,3);
      if(a.tot<=goalH){ best={g,...a}; break; }
    }
    return best;
  };
  return {
    id:"relay-math", title:"이어달리기로 거리와 속도",
    sub:"역 간격과 쉬는 시간을 숫자로 넣어 이어달리기의 속도를 계산해요.",
    legend:SIM, key:"이어달리기 속도 거리 역 간격 쉬는 시간 체력 역산 모의실험",
    init:()=>({step:0,rSpd:12,stam:2,hSpd:20,cmp:1,gap:12,swap:4,arr:30,rest:90,road:1,trial:0,goalH:20}),
    acts:{ sim:S=>{ S.trial++; } },
    goals:[
      ["사람과 말의 체력 한계",0],["이어달리기 대 혼자 이동",2],["역 간격과 교대 시간",3],
      ["쉬는 시간과 대기 인원",4],["불규칙한 길과 역 수 역산",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0){ const d=runDist(S.rSpd,S.stam); return [["달리는 속도",S.rSpd+"km/h",0],["지치기 전 거리",d.toFixed(1)+"km",1]]; }
      if(s===1){ const d=horseDist(S.hSpd); return [["말의 속도",S.hSpd+"km/h",0],["한 번에 가는 거리",d.toFixed(1)+"km",1]]; }
      if(s===2) return [["고른 방식",CMPS[S.cmp][0],0],["100km 시간",CMPS[S.cmp][1]+"시간",1]];
      if(s===3){ const a=totalT(120,S.gap,S.swap); return [["역 수",(a.n-1)+"곳",0],["120km 총 시간",a.tot.toFixed(1)+"시간",1]]; }
      if(s===4){ const cyc=25+S.rest, need=Math.ceil(cyc/S.arr); return [["한 번 뛰고 복귀",cyc+"분",0],["역당 필요 주자",need+"명",1]]; }
      if(s===5){ const ls=simLegs(S.road,S.trial), tot=ls.reduce((a,b)=>a+b,0); return [["100km 실제 시간",(tot/60).toFixed(1)+"시간",1],["가장 느린 구간",Math.max(...ls)+"분",0]]; }
      const b=solveGap(S.goalH);
      return [["목표 시간",S.goalH+"시간",0],["최소 역 수",b?(b.n-1)+"곳":"달성 불가",1]];
    },
    steps:[
      {n:"사람 체력",k:"직접 해보기",h:"빠르게 뛸수록 멀리 못 가요",legend:EX,
       b:`<p>한 사람이 전력으로 뛰면 금방 숨이 차고, 속도를 낮추면 훨씬 멀리 가요. 속도와 체력에 따라 거리가 어떻게 바뀌는지 보세요.</p>`,
       c:S=>{
         const d=runDist(S.rSpd,S.stam), mins=Math.round(d/S.rSpd*60);
         return ctl(range("달리는 속도","rSpd",S.rSpd,6,18,2,S.rSpd+"km/h","천천히","전력")+range("주자 체력","stam",S.stam,1,3,1,["보통","좋음","아주 좋음"][S.stam-1],"보통","아주 좋음"))
           +`<p>지치기 전까지 약 <b>${d.toFixed(1)}km</b>(약 ${mins}분)를 달려요. ${S.rSpd>=14?"전력 질주는 짧은 구간에만 써야 해요.":"속도를 낮추면 한 번에 훨씬 멀리 가요."}</p>`;
       },
       scene:S=>{
         const d=runDist(S.rSpd,S.stam);
         const p=part("person","pr",-235,0,{m:S.rSpd>=14?"bad":"acc",h:58});
         const b1=part("bar","sp",0,0,{w:74,d:66,h:10+S.rSpd*8.5,m:"sun",grow:1});
         const b2=part("bar","ds",235,0,{w:74,d:66,h:Math.min(190,10+d*4.5),m:"acc",grow:1});
         return {
           B:[p,b1,b2],
           L:[above(p,"주자 1명",{tone:"mute"}),under(b1,`속도 ${S.rSpd}km/h`,{tone:"sun"}),above(b2,`거리 ${d.toFixed(1)}km`,{tone:"ok"})],
           V:[[235,0,200]]
         };
       }},
      {n:"말의 한계",k:"직접 해보기",h:"말도 빠르게 달리면 금방 지쳐요",legend:EX,
       b:`<p>말은 사람보다 빠르지만, 속도를 높일수록 <b>한 번에 갈 수 있는 거리</b>가 급격히 줄어요.</p>`,
       c:S=>{
         const d=horseDist(S.hSpd);
         return ctl(range("말의 속도","hSpd",S.hSpd,10,35,5,S.hSpd+"km/h","속보 (10)","전력 (35)"))
           +`<p>시속 ${S.hSpd}km에서는 약 <b>${d.toFixed(1)}km</b>마다 갈아타야 해요. ${S.hSpd>=30?"너무 빠르면 몇 km 만에 말이 지쳐 버려요.":"적당한 속도로 달릴 때 거리가 넉넉해요."}</p>`;
       },
       r:`말을 쉬게 하지 않고 몰면 다칠 수 있어서, 역참 간격은 말이 감당할 거리에 맞춰 정했어요.`,
       scene:S=>{
         const B=chart(HSPDS.map(horseDist),{x:-20,sp:66,w:46,d:62,unit:3.8,id:"hd",tone:i=>HSPDS[i]===S.hSpd?"sun":HSPDS[i]>=30?"bad":"acc"});
         const idx=HSPDS.indexOf(S.hSpd);
         const hr=part("courier2Horse","hr",-255,0,{rider:1,m:"card",st:S.hSpd>=30?"bad":S.hSpd>=25?"busy":"ok"});
         return {
           B:[hr,...B],
           L:[under(hr,`시속 ${S.hSpd}km`),above(B[idx],`${S.hSpd}km/h → ${horseDist(S.hSpd).toFixed(1)}km`,{tone:"sun"})],
           V:[[260,0,190]]
         };
       }},
      {n:"사람 대 말",k:"직접 해보기",h:"사람 이어달리기가 말 한 필을 이겨요",legend:EX,
       b:`<p><b>100km</b>를 네 가지로 비교해 봐요. 말 한 필보다 <b>사람 이어달리기</b>가 더 빨라요.</p>`,
       c:S=>ctl(picks("비교할 방식","cmp",CMPS.map(x=>x[0]),S.cmp))+`<p><b>${CMPS[S.cmp][1]}시간</b>. ${CMPS[S.cmp][2]}</p>`,
       r:`말 한 필은 쉬어야 하지만, 이어달리기는 새 주자가 계속 속도를 유지해요.`,
       scene:S=>{
         const B=chart(CMPS.map(x=>x[1]),{sp:140,w:84,d:76,unit:8.8,id:"cm",tone:i=>i===S.cmp?"sun":i===3?"green":"acc"});
         return {
           B,
           L:B.map((b,i)=>above(b,`${CMPS[i][0]} ${CMPS[i][1]}시간`,{tone:i===S.cmp?"sun":"mute"})),
           V:[[0,0,200]]
         };
       }},
      {n:"간격과 시간",k:"직접 해보기",h:"역이 너무 촘촘해도, 드물어도 느려져요",
       b:`<p><b>120km</b> 길에 역을 몇 km마다 둘까요? 촘촘하면 갈아타는 시간이 쌓이고, 드물면 지쳐서 달리는 시간이 늘어요.</p>`,
       c:S=>{
         const a=totalT(120,S.gap,S.swap);
         return ctl(range("역 사이 간격","gap",S.gap,4,30,2,S.gap+"km","촘촘히 (4km)","드물게 (30km)")+range("갈아타는 시간","swap",S.swap,1,10,1,S.swap+"분","빠름","느림"))
           +`<p>달림 ${a.run.toFixed(1)}시간 + 갈아탐 ${a.sw.toFixed(1)}시간 = <b>${a.tot.toFixed(1)}시간</b>. ${a.sw>a.run*.3?"갈아타는 횟수가 너무 많아 시간을 까먹어요.":S.gap>=22?"간격이 넓어 지치는 바람에 느려졌어요.":"달림과 갈아탐의 균형이 좋아요."}</p>`;
       },
       scene:S=>{
         const a=totalT(120,S.gap,S.swap);
         const h=part("courier2Hut","st",-240,0,{roof:"straw",m:"card",badge:String(a.n-1)});
         const b1=part("bar","rn",-40,0,{w:72,d:64,h:8+a.run*9,m:"acc",grow:1});
         const b2=part("bar","sw",110,0,{w:72,d:64,h:8+a.sw*9,m:"sun",grow:1});
         const b3=part("bar","tt",260,0,{w:72,d:64,h:8+a.tot*9,m:a.tot>12?"bad":"green",grow:1});
         return {
           B:[h,b1,b2,b3],
           L:[under(h,`역 ${a.n-1}곳`),above(b1,`달림 ${a.run.toFixed(1)}h`,{tone:"mute"}),under(b2,`갈아탐 ${a.sw.toFixed(1)}h`),above(b3,`총 ${a.tot.toFixed(1)}시간`,{tone:a.tot>12?"bad":"ok"})],
           V:[[260,0,190]]
         };
       }},
      {n:"쉬는 시간",k:"직접 해보기",h:"주자가 쉴 시간까지 계산해 대기시켜요",
       b:`<p>소식은 계속 가지만, 방금 25분 뛴 주자는 <b>쉬어야</b> 다음 소식을 맡아요. 소식이 자주 오면 역마다 몇 명이 대기해야 할까요?</p>`,
       c:S=>{
         const cyc=25+S.rest, need=Math.ceil(cyc/S.arr);
         return ctl(range("소식이 오는 간격","arr",S.arr,15,90,15,S.arr+"분마다","자주","가끔")+range("한 번 뛰고 쉬는 시간","rest",S.rest,30,180,30,S.rest+"분","짧게","길게"))
           +`<p>1회 소모 ${cyc}분 ÷ ${S.arr}분 = 역마다 최소 <b>${need}명</b>이 있어야 소식이 밀리지 않아요.</p>`;
       },
       scene:S=>{
         const cyc=25+S.rest, need=Math.ceil(cyc/S.arr), showN=Math.min(12,need);
         const h=part("courier2Hut","st",-235,0,{roof:"straw",m:"card"});
         const pad=part("pad","wait",85,0,{w:270,d:165,h:8});
         const ps=seq(showN,i=>part("person","w"+i,-10+(i%4)*62,-42+Math.floor(i/4)*46,{z:8,w:30,d:30,h:46,m:i===0?"sun":"acc",delay:i*25}));
         return {
           B:[h,pad,...ps],
           L:[under(h,"역참 1곳"),above(pad,need>12?`최소 ${need}명 필요 (12명 표시)`:`대기 주자 ${need}명`,{tone:need>=8?"bad":"sun",dy:-86})],
           W:[link(h,pad)]
         };
       }},
      {n:"들쭉날쭉",k:"직접 해보기",h:"길과 날씨 때문에 구간마다 속도가 달라요",legend:"시드 난수로 10개 구간(각 10km)을 모의실험한 값이에요.",
       b:`<p>오르막과 비바람이 섞이면 구간별 속도가 제각각이에요. 10개 구간을 달려 봐요.</p>`,
       c:S=>{
         const ls=simLegs(S.road,S.trial), tot=ls.reduce((a,b)=>a+b,0), mx=Math.max(...ls);
         return ctl(picks("길 조건","road",["평지","언덕","산길·비"],S.road)+GAP+act("sim","다른 날 다시 달리기"))
           +`<p>100km 총 <b>${(tot/60).toFixed(1)}시간</b>(이상적 6.0시간). 가장 느린 구간이 <b>${mx}분</b>이에요.</p>`;
       },
       r:`험한 한 구간 때문에 소식이 크게 늦어지므로 늘 여유 시간을 잡았어요.`,
       scene:S=>{
         const ls=simLegs(S.road,S.trial), mx=Math.max(...ls), mi=ls.indexOf(mx);
         const B=chart(ls,{sp:54,w:40,d:58,unit:1.6,id:"lg",tone:i=>i===mi?"bad":ls[i]>55?"sun":"acc"});
         return {
           B,
           L:[above(B[mi],`${mi+1}구간 ${mx}분 (가장 느림)`,{tone:"bad"})],
           V:[[0,0,195]]
         };
       }},
      {n:"역 수 역산",k:"직접 해보기",h:"원하는 시간에서 역 수를 거꾸로 구해요",
       b:`<p><b>300km</b>를 목표 시간 안에 보내려면, 역 간격을 얼마로 줄이고 역을 최소 몇 개 세워야 할까요? (교대 3분 기준)</p>`,
       c:S=>{
         const b=solveGap(S.goalH);
         return ctl(range("목표 도착 시간","goalH",S.goalH,14,36,2,S.goalH+"시간","아주 빠르게","여유롭게"))
           +`<p>${b?`간격 <b>${b.g}km</b>, 역 최소 <b>${b.n-1}곳</b>이 필요해요(예상 ${b.tot.toFixed(1)}시간). ${b.n-1>=25?"시간을 조금 더 줄이려다 역이 엄청 늘어났어요.":"여유가 있어 적은 역으로도 충분해요."} `:`<b>이 조건으로는 불가능해요.</b> 아무리 촘촘히 세워도 교대 시간 때문에 최소 16.2시간이 걸려요.`}</p>`;
       },
       scene:S=>{
         const b=solveGap(S.goalH), n=b?b.n-1:0;
         const ck=part("clock","ck",-250,0,{t:S.goalH/36,st:b?"ok":"bad",w:82,d:82,h:96});
         const bar=part("bar","nb",0,0,{w:76,d:68,h:b?10+n*3.2:18,m:b?(n>=25?"sun":"acc"):"bad",grow:1});
         const h=part("courier2Hut","ht",250,0,{roof:"straw",m:b?"card":"off",st:b?"ok":"bad",badge:b?String(n):"×"});
         return {
           B:[ck,bar,h],
           L:[above(ck,`목표 ${S.goalH}시간`,{tone:"mute"}),under(bar,b?`역 ${n}곳 (${b.g}km)`:"달성 불가",{tone:b?"sun":"bad"}),above(h,b?"필요한 역":"한계 초과",{tone:b?"ok":"bad"})],
           W:[link(ck,bar),link(bar,h)],
           V:[[0,0,195]]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 말 교대와 먹이 ═════════ */
const HORSEWEAR=(()=>{
  const WORKS=[["30km (가벼움)",8,2],["50km (보통)",9,4],["70km (급보)",10,6]];
  const SPDS=[8,12,16,20,24,28,32,36,40,44];
  const holdMin=v=>Math.max(3,Math.round(240*Math.pow(8/v,2.35)));
  const PREPS=[["도착 후 6분",6],["미리 2분",2],["통째 30초",0.5]];
  const route240=stN=>{
    const gap=240/stN, v=Math.max(9,26/(1+Math.pow(gap/24,1.6)));
    return {gap,v,hrs:240/v+(stN-1)*3/60,cost:stN*500};
  };
  const ANIMS=[
    ["초원 (말)","horse","card","시속 20km 안팎으로 가장 빠르지만, 매일 물과 곡식이 넉넉해야 해요."],
    ["사막 (낙타)","camel","sun","속도는 느리지만 물 없이 며칠 버티며 뜨거운 모래길을 건너요."],
    ["험한 길 (소)","ox","steel","가장 느려도 힘이 세고 거친 풀을 먹어 짐 나르기와 진흙길에 강해요."]
  ];
  return {
    id:"horse-wear", title:"말 교대와 먹이",
    sub:"빠른 말은 많이 먹고 금방 지쳐요. 속도와 비용의 균형을 찾아요.",
    legend:EX, key:"말 교대 먹이 곡식 건초 전속력 비용 역 간격 소 낙타",
    init:()=>({step:0,work:1,hm:4,spd:20,prep:1,talk:2,hPer:6,stN:12,optG:20,anim:0}),
    goals:[
      ["말의 하루 거리와 먹이",0],["전속력과 지침 그래프",1],["갈아타는 시간 줄이기",2],
      ["말과 역의 유지 비용",3],["균형 찾기와 다른 동물",4]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0){ const [,hy,gr]=WORKS[S.work]; return [["하루 먹이 (합계)",`${num((hy+gr)*S.hm)}kg`,1],["한 달 곡식",`${num(gr*30*S.hm)}kg`,0]]; }
      if(s===1){ const m=holdMin(S.spd); return [["달리는 속도",S.spd+"km/h",0],["버티는 시간",m+"분",1]]; }
      if(s===2){ const per=PREPS[S.prep][1]+S.talk; return [["역 1곳 지체",per+"분",0],["15곳 합계",`${Math.round(per*15)}분`,1]]; }
      if(s===3){ const gr=Math.ceil(S.hPer/2), tot=S.hPer*120+gr*40; return [["돌보는 사람",gr+"명",0],["한 달 곡식 비용",num(tot)+"kg",1]]; }
      if(s===4){ const a=route240(S.stN); return [["240km 시간",a.hrs.toFixed(1)+"시간",1],["한 달 비용",num(a.cost)+"kg",0]]; }
      if(s===5){ const stN=Math.ceil(240/S.optG), a=route240(stN); const ok=a.hrs<=17&&a.cost<=7500; return [["시간 / 비용",`${a.hrs.toFixed(1)}h · ${num(a.cost)}kg`,1],["판정",ok?"균형 성공":"조절 필요",0]]; }
      return [["고른 동물",ANIMS[S.anim][0],1]];
    },
    steps:[
      {n:"말의 먹이",k:"직접 해보기",h:"말은 사람보다 훨씬 많이 먹어요",
       b:`<p>일하는 말은 매일 <b>건초와 곡식</b>을 많이 먹어요. 강도와 말 수로 계산해요.</p>`,
       c:S=>{
         const [,hy,gr]=WORKS[S.work], day=(hy+gr)*S.hm, moG=gr*30*S.hm;
         return ctl(picks("하루 일 (예시)","work",["30km","50km","70km"],S.work)+range("말의 수","hm",S.hm,1,10,1,S.hm+"필","1필","10필"))
           +`<p>하루 <b>${num(day)}kg</b>(건초 ${hy*S.hm} + 곡식 ${gr*S.hm}), 한 달 곡식 <b>${num(moG)}kg</b>이에요.</p>`;
       },
       r:`풀만 먹이면 힘이 모자라서 귀리나 콩 같은 곡식을 섞어 줬어요.`,
       scene:S=>{
         const [,hy,gr]=WORKS[S.work];
         const hr=part("courier2Horse","hr",-210,0,{m:"card",cargo:S.work===2?1:0});
         const gBar=part("bar","gr",10,0,{w:74,d:66,h:10+gr*S.hm*2.4,m:"sun",grow:1});
         const bk=part("bucket","wt",210,0,{n:Math.min(10,Math.ceil(hy*S.hm/10)),max:10});
         return {
           B:[hr,gBar,bk],
           L:[under(hr,`말 ${S.hm}필`),above(gBar,`하루 곡식 ${gr*S.hm}kg`,{tone:"sun"}),under(bk,`건초 ${hy*S.hm}kg`)],
           V:[[10,0,180]]
         };
       }},
      {n:"전속력 한계",k:"직접 해보기",h:"전속력은 몇 분밖에 못 버텨요",
       b:`<p>말이 시속 40km 넘게 달리는 건 아주 잠깐이에요. 속도를 높일수록 <b>지치기까지 버티는 시간</b>이 뚝 떨어져요.</p>`,
       c:S=>{
         const m=holdMin(S.spd), dist=(S.spd*m/60).toFixed(1);
         return ctl(range("달리는 속도","spd",S.spd,8,44,4,S.spd+"km/h","천천히","전속력"))
           +`<p>약 <b>${m}분</b> 동안 <b>${dist}km</b>를 갈 수 있어요. ${S.spd>=32?"전속력은 위급한 짧은 구간에만 쓸 수 있어요.":"속보나 가벼운 구보가 오래 달리기 좋아요."}</p>`;
       },
       scene:S=>{
         const B=chart(SPDS.map(holdMin),{x:35,sp:50,w:36,d:54,unit:.75,id:"hm",tone:i=>SPDS[i]===S.spd?"sun":SPDS[i]>=32?"bad":"acc"});
         const idx=SPDS.indexOf(S.spd);
         const hr=part("courier2Horse","hr",-265,0,{rider:1,m:"card",st:S.spd>=36?"bad":S.spd>=24?"busy":"ok"});
         return {
           B:[hr,...B],
           L:[under(hr,`${S.spd}km/h`),above(B[idx],`${S.spd}km/h → ${holdMin(S.spd)}분`,{tone:"sun"})],
           V:[[260,0,200]]
         };
       }},
      {n:"갈아타는 틈",k:"직접 해보기",h:"갈아타는 시간도 크게 쌓여요",
       b:`<p>역마다 짐을 옮기면 몇 분이 지나요. 역이 <b>15곳</b>이면 작은 차이가 커져요.</p>`,
       c:S=>{
         const per=PREPS[S.prep][1]+S.talk, lost=Math.round(per*15);
         return ctl(picks("안장·짐 넘기기","prep",PREPS.map(p=>p[0]),S.prep)+range("물·보고 시간","talk",S.talk,0,5,1,S.talk+"분","0분","5분"))
           +`<p>한 역 ${per}분, 15곳이면 <b>${lost}분(${(lost/60).toFixed(1)}시간)</b>을 역에서 써요.</p>`;
       },
       r:`몽골 방울과 잉카 나팔도 미리 준비해 이 틈을 줄이려는 신호였어요.`,
       scene:S=>{
         const per=PREPS[S.prep][1]+S.talk, lost=per*15;
         const h1=part("courier2Horse","h1",-230,0,{m:"card",st:"busy"});
         const st=part("courier2Hut","st",0,0,{roof:"tile",m:"white",flag:S.prep===2?3:1});
         const h2=part("courier2Horse","h2",230,0,{rider:1,m:"card",st:"ok"});
         const ck=part("clock","ck",0,-145,{t:Math.min(.98,lost/180),st:lost>90?"bad":"ok",w:72,d:72,h:84});
         return {
           B:[ck,h1,st,h2],
           L:[under(h1,"지친 말"),under(st,"말 갈아타기"),under(h2,"새 말 출발"),above(ck,`15곳 합계 ${Math.round(lost)}분`,{tone:lost>90?"bad":"sun"})],
           W:[link(h1,st),{...link(st,h2),flow:go2(0.8+per*.25,"sun",1)}]
         };
       }},
      {n:"역 유지비",k:"직접 해보기",h:"말 한 필 뒤에는 곡식과 사람이 필요해요",
       b:`<p>역에 말을 두면 <b>돌보는 사람</b>과 <b>매달 먹이</b>가 계속 들어요. 말 두 필당 관리인 1명이 붙는다고 보고 계산해 봐요.</p>`,
       c:S=>{
         const gr=Math.ceil(S.hPer/2), feed=S.hPer*120, staff=gr*40, tot=feed+staff;
         return ctl(range("역 한 곳의 말 수","hPer",S.hPer,2,12,2,S.hPer+"필","2필","12필"))
           +`<p>말 먹이 ${num(feed)}kg + 관리인 ${gr}명 몫 ${num(staff)}kg = 한 달 <b>${num(tot)}kg</b>(예시)이 필요해요.</p>`;
       },
       r:`조선 역참에서는 이 비용을 대려고 역 주변에 ‘역전’이라는 땅을 따로 떼어 주고 마을이 함께 부담했어요.`,
       scene:S=>{
         const gr=Math.ceil(S.hPer/2), feed=S.hPer*120, staff=gr*40;
         const st=part("courier2Hut","st",-250,0,{roof:"tile",m:"white"});
         const hr=part("courier2Horse","hr",-75,0,{m:"card"});
         const b1=part("bar","fd",145,-90,{w:68,d:62,h:10+feed*.11,m:"sun",grow:1});
         const b2=part("bar","sf",145,95,{w:68,d:62,h:10+staff*.11,m:"acc",grow:1});
         return {
           B:[st,hr,b1,b2],
           L:[under(st,"역참 1곳"),above(hr,`말 ${S.hPer}필`,{tone:"mute"}),above(b1,`말 먹이 ${num(feed)}kg`,{tone:"sun"}),under(b2,`사람 ${gr}명 (${num(staff)}kg)`)],
           W:[link(st,hr),link(hr,b1,{at:35}),link(hr,b2,{at:35})],
           V:[[145,-90,190],[145,95,90]]
         };
       }},
      {n:"속도와 비용",k:"직접 해보기",h:"역을 늘리면 빨라지지만 비용이 뛰어요",
       b:`<p><b>240km</b> 길에 역을 몇 곳 둘까요? 역이 많을수록 빨리 도착하지만, 한 달 먹이와 관리 비용은 역 수만큼 곧장 뛰어요.</p>`,
       c:S=>{
         const a=route240(S.stN);
         return ctl(range("240km 구간의 역 수","stN",S.stN,4,24,2,S.stN+"곳","적게 (싸게)","많이 (빠르게)"))
           +`<p>간격 ${a.gap.toFixed(0)}km, 도착 <b>${a.hrs.toFixed(1)}시간</b>, 한 달 비용 <b>${num(a.cost)}kg</b>. ${S.stN>=18?"시간은 조금 줄었는데 비용이 크게 늘었어요.":S.stN<=6?"비용은 싸지만 말이 지쳐 시간이 너무 길어요.":"속도와 비용이 한가운데서 만나요."}</p>`;
       },
       scene:S=>{
         const a=route240(S.stN);
         const st=part("courier2Hut","st",-230,0,{roof:"tile",m:"white",badge:String(S.stN)});
         const b1=part("bar","tm",0,0,{w:80,d:70,h:10+a.hrs*6,m:a.hrs>20?"bad":"acc",grow:1});
         const b2=part("bar","cs",230,0,{w:80,d:70,h:10+a.cost*.014,m:a.cost>8000?"bad":"sun",grow:1});
         return {
           B:[st,b1,b2],
           L:[under(st,`역 ${S.stN}곳`),above(b1,`도착 ${a.hrs.toFixed(1)}시간`,{tone:a.hrs>20?"bad":"ok"}),under(b2,`비용 ${num(a.cost)}kg`,{tone:a.cost>8000?"bad":"sun"})],
           V:[[230,0,195]]
         };
       }},
      {n:"적당한 간격",k:"직접 해보기",h:"예산과 속도 사이에서 균형을 찾아요",
       b:`<p>240km 길에서 <b>17시간 이하</b>로 도착하면서, 한 달 비용은 <b>7,500kg 이하</b>로 맞춰야 해요. 알맞은 역 간격을 찾아보세요.</p>`,
       c:S=>{
         const stN=Math.ceil(240/S.optG), a=route240(stN);
         const tOk=a.hrs<=17, cOk=a.cost<=7500;
         return ctl(range("역 사이 간격","optG",S.optG,10,36,2,S.optG+"km","10km","36km"))
           +`<p>역 ${stN}곳: 시간 <b>${a.hrs.toFixed(1)}시간</b>(${tOk?"통과":"초과"}), 비용 <b>${num(a.cost)}kg</b>(${cOk?"통과":"초과"}). ${tOk&&cOk?"<b>두 조건을 모두 맞췄어요!</b>":!cOk?"역이 너무 많아 예산을 넘었어요.":"간격이 넓어 목표 시간을 넘겼어요."}</p>`;
       },
       r:`그래서 옛 나라들의 역참 간격은 대체로 15~30km 안팎에서 크게 벗어나지 않았어요.`,
       scene:S=>{
         const stN=Math.ceil(240/S.optG), a=route240(stN), tOk=a.hrs<=17, cOk=a.cost<=7500;
         const b1=part("bar","tm",-160,0,{w:80,d:70,h:10+a.hrs*6,m:tOk?"green":"bad",grow:1});
         const b2=part("bar","cs",20,0,{w:80,d:70,h:10+a.cost*.014,m:cOk?"green":"bad",grow:1});
         const st=part("courier2Hut","st",220,0,{roof:"tile",m:"white",st:tOk&&cOk?"ok":"bad",flag:tOk&&cOk?3:2});
         return {
           B:[b1,b2,st],
           L:[above(b1,`시간 ${a.hrs.toFixed(1)}h (목표 17h)`,{tone:tOk?"ok":"bad"}),under(b2,`비용 ${num(a.cost)}kg (한도 7,500)`,{tone:cOk?"ok":"bad"}),above(st,tOk&&cOk?"균형 성공!":"조건 초과",{tone:tOk&&cOk?"ok":"bad"})],
           V:[[20,0,195]]
         };
       }},
      {n:"다른 동물",k:"직접 해보기",h:"땅과 날씨에 따라 소와 낙타를 썼어요",
       b:`<p>말이 모든 곳에서 최고는 아니에요. 사막이나 험한 길, 무거운 짐을 나를 때는 <b>낙타와 소</b>가 훨씬 믿음직했어요.</p>`,
       c:S=>ctl(picks("어느 길에 보낼까요?","anim",ANIMS.map(a=>a[0]),S.anim))+`<p>${ANIMS[S.anim][3]}</p>`,
       r:`사막 실크로드에서는 낙타가, 높은 안데스 산맥에서는 라마가 짐과 물자를 옮기는 역할을 맡았어요.`,
       scene:S=>{
         const xs=[-210,0,210];
         const B=ANIMS.map(([,k,m],i)=>part("courier2Horse","an"+i,xs[i],0,{kind:k,m:i===S.anim?m:"off",st:i===S.anim?"ok":"off",cargo:i===2?1:0,rider:i===0?1:0,z:i===S.anim?12:0}));
         return {
           B,
           L:B.map((b,i)=>(i%2?above:under)(b,["말 (빠름)","낙타 (사막)","소 (힘·짐)"][i],{tone:i===S.anim?"sun":"mute"}))
         };
       }}
    ]
  };
})();
