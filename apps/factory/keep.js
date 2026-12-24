/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const EX="설명을 위해 단순하게 만든 예시예요.";
const EX_CALC="실제 원리를 바탕으로 단순화해 계산했어요.";

/* ───────── 공장 공통 부품 ───────── */
const flutedP=(n=10,d=.07)=>Array.from({length:n*2},(_,i)=>{ const a=i/n*Math.PI, r=i%2?.5-d:.5; return [Math.cos(a)*r,Math.sin(a)*r]; });
const DRUM={axis:"y",p:flutedP(10,.07)}, GEAR=(n=8)=>({axis:"y",p:gearP(n,.18)});
const POD_P=[[0,-.5],[.34,-.34],[.5,0],[.34,.34],[0,.5],[-.34,.34],[-.5,0],[-.34,-.34]];
const funnel=(id,x,y,w,d,z0,h,bot=.45,o={})=>{ const m=w*(1-bot)/2; return prism(id,[[x,z0+h],[x+w,z0+h],[x+w-m,z0],[x+m,z0]],{axis:"y",y,t:d,...o}); };
// 컨베이어 벨트: 다리(z 0~16), 롤러(z 2~16), 벨트 상판(z 16~24), 앞쪽 기어(y+d~y+d+6) — 겹침 없음
function conveyor(id,x,y,w,d,rot=0){
  const B=[
    {id:id+"_ll",x:x+4,y:y+4,z:0,w:10,d:d-8,h:16,tone:"thin"},
    {id:id+"_lr",x:x+w-14,y:y+4,z:0,w:10,d:d-8,h:16,tone:"thin"},
    {id:id+"_dk",x,y,z:16,w,d,h:8,tone:"dark thin"},
    {id:id+"_gr",x:x+20,y:y+d,z:2,w:14,d:6,h:14,...GEAR(8),rot:-rot,tone:"sun thin"}
  ];
  const n=Math.max(2,Math.min(6,Math.floor((w-30)/36))), span=Math.max(18,w-54);
  for(let i=0;i<n;i++) B.push({id:`${id}_r${i}`,x:x+20+(n>1?i*span/(n-1):0),y,z:2,w:14,d,h:14,...WHEEL,rot:-rot,tone:"thin"});
  return B;
}

/* ═════════ 1. 카카오에서 초콜릿까지 ═════════ */
const L1=(()=>{
  const roastStat=t=>{
    const moist=Math.max(1.2,6.5-(t-110)*.12);
    const aroma=Math.max(10,Math.round(100-Math.pow((t-130)/20,2)*55));
    const bitter=Math.round(20+(t-110)*2);
    return {moist,aroma,bitter};
  };
  const conchUm=h=>Math.round(16+84*Math.exp(-h/10));
  const temperPct=(cool,work)=>{
    const seed=cool<=27?1:Math.max(0,1-(cool-27)/6);
    const keepV=work<=32?1:Math.max(0,1-(work-32)/3);
    const meltIV=work>=30.5?1:Math.max(0,(work-26)/4.5);
    const ok=work>=cool?1:.4;
    return Math.round(100*seed*keepV*meltIV*ok);
  };
  const V_LINE=[[-230,-110,0],[230,110,150]];
  return {id:"chocolate",title:"카카오에서 초콜릿까지",sub:"쓴 카카오 열매가 매끈한 초콜릿이 되기까지 기계와 온도 변화를 따라가요.",legend:EX_CALC,real:"실제로는",
    init:()=>({step:0,roastT:130,rot:0,conchH:12,coolT:27,workT:31,pos:0}),
    enter:S=>{ S.rot=0; S.pos=0; },
    acts:{
      spin:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.4)%(Math.PI*2); },
      conch:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.0)%(Math.PI*2); },
      line:(S,dt=.05)=>{ S.pos=(S.pos+dt*.22)%1; S.rot=(S.rot+dt*2.8)%(Math.PI*2); }
    },
    goals:[["발효가 향의 바탕이 되는 이유",0],["볶기 온도와 향의 변화",1],["갈기와 콘칭으로 부드럽게",3],["템퍼링 온도 곡선과 5형 결정",5],["틀에 부어 식혀 완성",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["단계","수확 · 발효",1],["발효 온도","45~50°C",0],["기간","5~7일",0]];
      if(s===1){ const r=roastStat(S.roastT); return [["볶는 온도",S.roastT+"°C",1],["남은 수분",r.moist.toFixed(1)+"%",1],["향기 지수",r.aroma+"점",1]]; }
      if(s===2) return [["알맹이","카카오 닙스",0],["지방 비율","약 50%",0],["상태","걸쭉한 액체",1]];
      if(s===3){ const u=conchUm(S.conchH); return [["콘칭 시간",S.conchH+"시간",1],["입자 크기",u+"µm",1],["식감",u<=25?"부드러움":"거침",1]]; }
      if(s===4) return [["1 녹이기","45°C",0],["2 식히기","27°C",0],["3 맞추기","31°C",1]];
      if(s===5){ const p=temperPct(S.coolT,S.workT); return [["식힘→재가열",`${S.coolT}°C→${S.workT}°C`,1],["5형 결정",p+"%",1],["결과",p>=90?"윤기 · 톡!":p>=40?"무름":"실패",1]]; }
      return [["냉각 터널","10~15°C",0],["틀 분리","수축으로 쏙",0],["상태","완성!",1]];
    },
    steps:[
      {n:"열매와 발효",k:"개념",h:"카카오 열매를 꺼내 발효해요",legend:EX,
       b:`<p>초콜릿은 카카오 열매 속 <b>씨앗</b>으로 만들어요. 갓 딴 씨앗은 떫고 초콜릿 향도 없어요.</p><p>하얀 과육째 상자에 담아 며칠 <b>발효</b>하면 향의 바탕이 생겨요.</p>`,
       r:`바나나 잎으로 덮어 5~7일 발효하면 미생물이 열을 내 상자 안이 45~50°C까지 올라가요.`,
       scene:()=>{
         const B=[
           {id:"pod",x:-212,y:-24,z:0,w:78,d:48,h:46,axis:"y",p:POD_P,tone:"sun"},
           {id:"pstem",x:-222,y:-5,z:18,w:10,d:10,h:10,tone:"dark thin"},
           ...conveyor("cv1",-115,-28,130,56,0),
           {id:"b0",x:-92,y:-14,z:24,w:24,d:28,h:14,tone:""},
           {id:"b1",x:-56,y:-14,z:24,w:24,d:28,h:14,tone:"sun"},
           {id:"b2",x:-20,y:-14,z:24,w:24,d:28,h:14,tone:"dark"},
           {id:"fbox",x:46,y:-55,z:0,w:150,d:110,h:52,face:"발효 상자",fs:19},
           {id:"fb0",x:62,y:-36,z:52,w:34,d:32,h:16,tone:"dark thin"},
           {id:"fb1",x:102,y:-36,z:52,w:34,d:32,h:16,tone:"dark thin"},
           {id:"fb2",x:142,y:-36,z:52,w:34,d:32,h:16,tone:"dark thin"},
           {id:"fb3",x:82,y:4,z:52,w:34,d:32,h:16,tone:"dark thin"},
           {id:"fb4",x:122,y:4,z:52,w:34,d:32,h:16,tone:"dark thin"}
         ];
         return {B,
           W:[{p:[[95,-10,72],[95,-10,112]],tone:"sun",arrow:1,over:1},{p:[[145,-10,72],[145,-10,112]],tone:"sun",arrow:1,over:1}],
           L:[{id:"lp",x:-173,y:0,z:50,dy:-24,text:"카카오 열매",tone:"sun"},{id:"lf",x:121,y:0,z:116,dy:-22,text:"발효 열 48°C"}]};
       }},
      {n:"볶기",k:"직접 해보기",h:"볶아야 초콜릿 향이 살아나요",
       b:`<p>말린 콩을 뜨거운 드럼에서 <b>볶으면</b> 수분이 빠지고, 당과 아미노산이 만나 초콜릿 향이 나요.</p>`,
       c:S=>{
         const r=roastStat(S.roastT);
         const msg=S.roastT<120?"온도가 낮아 향이 약하고 신맛이 남아요.":S.roastT<=140?"향기 지수가 높고 풍미가 가장 좋아요.":"너무 뜨거워 쓴맛과 탄맛이 강해졌어요.";
         return ctl(range("볶는 온도","roastT",S.roastT,110,150,5,S.roastT+"°C","110°C 약하게","150°C 강하게")+`<div style="height:8px"></div>`+playBtn("spin","드럼 돌리기",16))+`<p>${msg} (쓴맛 ${r.bitter})</p>`;
       },
       scene:S=>{
         const r=roastStat(S.roastT), heat=(S.roastT-110)/40, bt=S.roastT<120?"sun":S.roastT<=140?"dark":"bad";
         const B=[
           ...conveyor("cv1",-225,-28,96,56,S.rot),
           {id:"b0",x:-200,y:-12,z:24,w:22,d:24,h:12,tone:"sun"},
           {id:"b1",x:-164,y:-12,z:24,w:22,d:24,h:12,tone:"sun"},
           // 버너 (z 0~32) 위에 드럼 (z 42~144) + 양쪽 지지대
           {id:"burn",x:-100,y:-44,z:0,w:130,d:88,h:22,tone:"dark",face:`${S.roastT}°C`,fs:16},
           {id:"dsupL",x:-98,y:-12,z:22,w:10,d:24,h:76,tone:"dark thin"},
           {id:"dsupR",x:18,y:-12,z:22,w:10,d:24,h:76,tone:"dark thin"},
           {id:"fl0",x:-82,y:-24,z:22,w:24,d:48,h:6+heat*12,tone:"bad thin"},
           {id:"fl1",x:-47,y:-24,z:22,w:24,d:48,h:6+heat*12,tone:"sun thin"},
           {id:"fl2",x:-12,y:-24,z:22,w:24,d:48,h:6+heat*12,tone:"bad thin"},
           {id:"drum",x:-86,y:-42,z:42,w:102,d:84,h:102,...DRUM,rot:S.rot,tone:S.roastT>140?"bad":"acc"},
           ...conveyor("cv2",42,-28,96,56,S.rot),
           {id:"rb0",x:62,y:-12,z:24,w:22,d:24,h:12,tone:bt},
           {id:"rb1",x:98,y:-12,z:24,w:22,d:24,h:12,tone:bt},
           // 오른쪽 향기/수분 막대
           {id:"ga",x:156,y:-82,z:0,w:42,d:42,h:12+r.aroma*1.1,tone:"sun",grow:1},
           {id:"gm",x:156,y:34,z:0,w:42,d:42,h:12+r.moist*16,tone:"acc",grow:1}
         ];
         return {B,V:V_LINE,
           L:[{id:"ld",x:-35,y:0,z:146,dy:-22,text:"로스터 드럼"},
              {id:"la",x:177,y:-61,z:12+r.aroma*1.1,dy:-24,text:`향 ${r.aroma}점`,tone:"sun"},
              {id:"lm",x:177,y:80,z:0,dy:24,text:`수분 ${r.moist.toFixed(1)}%`,tone:"mute"}]};
       }},
      {n:"갈기",k:"원리",h:"껍질을 날리고 곱게 갈아요",legend:EX,
       b:`<p>볶은 콩은 부순 뒤 바람으로 껍질을 날려 알맹이(<b>카카오 닙스</b>)만 남겨요.</p><p>롤러로 갈면 마찰열에 지방이 녹아 걸쭉한 액체(<b>카카오 매스</b>)가 돼요.</p>`,
       r:`카카오 닙스는 절반 이상이 지방(카카오 버터)이라 열이 나면 저절로 녹아요.`,
       scene:()=>{
         const B=[
           ...conveyor("cv1",-225,-28,88,56,0),
           {id:"b0",x:-202,y:-12,z:24,w:22,d:24,h:12,tone:"dark"},
           {id:"b1",x:-168,y:-12,z:24,w:22,d:24,h:12,tone:"dark"},
           // 바람 껍질 분리대
           {id:"fan",x:-125,y:-24,z:0,w:44,d:48,h:44,...GEAR(8),tone:"acc thin"},
           {id:"hull",x:-128,y:-118,z:68,w:44,d:36,h:14,tone:"ghost"},
           // 분쇄기 받침 + 분쇄 롤러 2개 + 호퍼
           {id:"gbase",x:-60,y:-38,z:0,w:126,d:76,h:42,tone:"dark thin"},
           {id:"gr1",x:-56,y:-36,z:42,w:56,d:72,h:56,...DRUM,tone:"thin"},
           {id:"gr2",x:6,y:-36,z:42,w:56,d:72,h:56,...DRUM,rot:.35,tone:"thin"},
           funnel("hop",-42,-30,90,60,98,38,.45,{tone:"acc thin"}),
           // 아래 걸쭉한 액체 통
           {id:"vat",x:96,y:-45,z:0,w:100,d:90,h:72,...CYL,tone:"dark"},
           {id:"liq",x:108,y:-33,z:72,w:76,d:66,h:10,...CYL,tone:"sun thin"}
         ];
         return {B,
           W:[{p:[[-103,-24,48],[-103,-96,68]],tone:"acc",arrow:1,over:1},{p:[[68,0,22],[92,0,22]],tone:"sun",arrow:1}],
           L:[{id:"lh",x:-106,y:-100,z:88,dy:-22,text:"껍질 바람 분리",tone:"mute"},
              {id:"lg",x:3,y:0,z:142,dy:-24,text:"분쇄 롤러"},
              {id:"lv",x:146,y:0,z:84,dy:-24,text:"카카오 매스",tone:"sun"}]};
       }},
      {n:"콘칭",k:"직접 해보기",h:"오래 치대야 혀에서 부드러워요",
       b:`<p>설탕 등을 섞은 반죽을 큰 통에서 오래 치대는 과정이 <b>콘칭</b>이에요. 신맛을 날리고 입자를 지방으로 고루 감싸요. 여기서는 입자를 갈면서 치대는 통으로 볼게요.</p>`,
       r:`요즘 공장에서는 롤러로 입자를 먼저 곱게 간 뒤, 콘칭으로 향과 식감을 다듬는 곳이 많아요.`,
       c:S=>{
         const u=conchUm(S.conchH);
         return ctl(range("콘칭 시간","conchH",S.conchH,0,48,4,S.conchH+"시간","0시간","48시간")+`<div style="height:8px"></div>`+playBtn("conch","주걱 돌리기",16))+`<p>입자 <b>${u}µm</b>. 사람 혀는 약 25µm보다 작아야 부드럽게 느껴요.</p>`;
       },
       scene:S=>{
         const u=conchUm(S.conchH), sz=Math.max(10,Math.round(10+(u-16)/84*22));
         const B=[
           // 콘칭 통 + 뒤쪽 지지대·팔 + 회전 패들 (겹침 없음)
           {id:"ctub",x:-200,y:-55,z:0,w:180,d:110,h:56,tone:"dark",face:"콘칭 통",fs:20},
           {id:"cmas",x:-186,y:-42,z:56,w:152,d:84,h:12,tone:"sun thin"},
           {id:"csup",x:-118,y:-55,z:56,w:16,d:13,h:52,tone:"dark thin"},
           {id:"carm",x:-116,y:-42,z:92,w:12,d:18,h:12,tone:"dark thin"},
           {id:"cpad",x:-140,y:-24,z:68,w:60,d:48,h:60,...GEAR(6),rot:S.rot,tone:"acc"},
           // 확대 입자판 (오른쪽)
           {id:"plate",x:35,y:-65,z:0,w:160,d:130,h:12,tone:"thin"}
         ];
         for(let i=0;i<3;i++) for(let j=0;j<2;j++){
           const gx=56+i*46+(34-sz)/2, gy=-44+j*54+(34-sz)/2;
           B.push({id:`pt${i}_${j}`,x:gx,y:gy,z:12,w:sz,d:sz,h:Math.max(8,Math.round(sz*.75)),tone:u<=25?"sun":"bad thin"});
         }
         return {B,V:V_LINE,
           W:[{p:[[-16,0,44],[30,0,44]],tone:"solid",arrow:1}],
           L:[{id:"lc",x:-110,y:0,z:132,dy:-22,text:`${S.conchH}시간 치대기`},
              {id:"lp",x:115,y:0,z:52,dy:-28,text:`입자 ${u}µm`,tone:u<=25?"sun":"bad"}]};
       }},
      {n:"템퍼링 원리",k:"개념",h:"식히는 온도가 결정을 결정해요",legend:EX,
       b:`<p>카카오 버터는 굳을 때 여러 모양으로 뭉쳐요. 그중 <b>5형 결정</b>만 윤기가 흐르고 부러질 때 ‘톡’ 소리가 나요.</p><p>온도를 <b>올렸다→내렸다→살짝 올리는</b> 과정이 템퍼링이에요.</p>`,
       r:`다크 초콜릿 기준 보통 45°C로 녹인 뒤 27°C로 식히고, 다시 31~32°C로 맞춰요.`,
       scene:()=>{
         const pts=[[45,"45°C","bad","녹이기"],[27,"27°C","acc","식히기"],[31,"31°C","sun","맞추기"]];
         const B=pts.map(([t,lb,tn],i)=>({id:"tc"+i,x:-190+i*145,y:-35,z:0,w:96,d:70,h:Math.round((t-18)*4.8),tone:tn,face:lb,fs:20,grow:1,delay:i*100}));
         const top=i=>Math.round((pts[i][0]-18)*4.8)+8;
         return {B,
           W:[{p:[[-142,0,top(0)],[-47,0,top(1)],[100,0,top(2)]],tone:"sun",arrow:1,over:1}],
           L:pts.map((p,i)=>({id:"tl"+i,x:-142+i*145,y:0,z:top(i),dy:-26,text:`${i+1} ${p[3]}`,tone:i===2?"sun":"mute"}))};
       }},
      {n:"템퍼링 해보기",k:"직접 해보기",h:"온도 곡선을 직접 맞춰 보세요",
       b:`<p>45°C로 다 녹인 뒤, <b>식힘</b>과 <b>다시 데우기</b> 온도를 조절해 5형 결정 비율을 높여 보세요.</p>`,
       c:S=>{
         const p=temperPct(S.coolT,S.workT);
         const msg=S.workT>=35?"너무 뜨거워 5형 결정까지 다 녹았어요.":S.workT>32?"조금 뜨거워 5형 결정까지 녹기 시작했어요.":S.coolT>27?"덜 식혀서 5형 씨앗 결정이 모자라요.":S.workT<31?"불안정한 결정이 남아 무르고 뿌얘요.":"불안정한 결정만 녹고 5형 결정이 고르게 남았어요!";
         return ctl(range("2단계: 식히기","coolT",S.coolT,22,36,1,S.coolT+"°C","22°C","36°C")+range("3단계: 다시 데우기","workT",S.workT,26,38,1,S.workT+"°C","26°C","38°C"))+`<p>5형 결정 <b>${p}%</b>. ${msg}</p>`;
       },
       scene:S=>{
         const p=temperPct(S.coolT,S.workT), temps=[45,S.coolT,S.workT];
         const H=t=>Math.max(24,Math.round((t-18)*4.6));
         const B=[
           {id:"tc0",x:-215,y:-35,z:0,w:76,d:62,h:H(45),tone:"bad",face:"45°C",fs:18},
           {id:"tc1",x:-125,y:-35,z:0,w:76,d:62,h:H(S.coolT),tone:"acc",face:S.coolT+"°C",fs:18},
           {id:"tc2",x:-35,y:-35,z:0,w:76,d:62,h:H(S.workT),tone:p>=90?"sun":"dark",face:S.workT+"°C",fs:18},
           // 오른쪽 결정 격자판 (3×3)
           {id:"cbase",x:70,y:-65,z:0,w:144,d:130,h:10,tone:"thin"}
         ];
         for(let i=0;i<3;i++) for(let j=0;j<3;j++){
           const good=(i*3+j)<Math.round(p/100*9);
           const ch=good?26:12+((i*5+j*7)%3)*10;
           B.push({id:`cr${i}_${j}`,x:86+i*40,y:-48+j*36,z:10,w:28,d:26,h:ch,tone:good?"sun":"bad thin"});
         }
         return {B,
           W:[{p:[[-177,-4,H(45)+6],[-87,-4,H(S.coolT)+6],[3,-4,H(S.workT)+6]],tone:"sun",arrow:1,over:1}],
           L:[{id:"lt1",x:-87,y:34,z:0,dy:26,text:"식힘",tone:"mute"},
              {id:"lt2",x:3,y:-4,z:H(S.workT)+6,dy:-24,text:"재가열",tone:"mute"},
              {id:"lt3",x:142,y:0,z:42,dy:-28,text:`5형 결정 ${p}%`,tone:p>=90?"sun":"bad"}]};
       }},
      {n:"틀과 냉각",k:"원리",h:"틀에 부어 식히면 완성돼요",legend:EX,
       b:`<p>템퍼링된 초콜릿을 <b>틀</b>에 붓고 냉각 터널을 통과시켜요. 굳으면서 부피가 살짝 줄어 틀에서 쏙 빠져요.</p>`,
       c:()=>ctl(playBtn("line","컨베이어 돌리기",16))+`<p>틀 채우기 → 냉각 터널 → 완성된 초콜릿이 차례로 나와요.</p>`,
       scene:S=>{
         const B=[
           ...conveyor("cvf",-220,-34,440,68,S.rot),
           // 왼쪽 주입 호퍼 (z 62~118) + 뒤쪽 지지대
           {id:"psup1",x:-186,y:-48,z:0,w:12,d:12,h:96,tone:"dark thin"},
           {id:"psup2",x:-136,y:-48,z:0,w:12,d:12,h:96,tone:"dark thin"},
           {id:"psupb",x:-186,y:-36,z:84,w:62,d:10,h:12,tone:"dark thin"},
           funnel("pour",-190,-26,70,52,62,56,.32,{tone:"sun"}),
           // 가운데 냉각 터널 아치 (뒤벽 + 천장, 앞은 열어 컨베이어 보임)
           {id:"tunb",x:-45,y:-50,z:0,w:110,d:14,h:96,tone:"acc"},
           {id:"tunt",x:-45,y:-36,z:74,w:110,d:72,h:22,tone:"acc",face:"냉각 터널",fs:18}
         ];
         for(let i=0;i<4;i++){
           const t=(S.pos+i/4+.05)%1, x=-195+t*360;
           const inCool=x>-55&&x<65, done=x>=65;
           if(!inCool) B.push({id:"bar"+i,x,y:-20,z:24,w:44,d:40,h:14,tone:done?"dark":"sun",top:done?"초코":"",ts:15});
         }
         return {B,V:V_LINE,
           W:[{p:[[-155,0,60],[-155,0,38]],tone:"sun",arrow:1,over:1}],
           L:[{id:"lpr",x:-155,y:0,z:120,dy:-22,text:"틀에 붓기",tone:"sun"},
              {id:"lfn",x:135,y:44,z:0,dy:26,text:"완성 초콜릿"}]};
       }}
    ]};
})();

/* ═════════ 2. 커피 한 잔이 되기까지 ═════════ */
const L2=(()=>{
  const roastInfo=t=>{
    const loss=Math.round(8+(t-185)*.28);
    const vol=Math.round(110+(t-185)*1.4);
    const stage=t<195?"갈변 (크랙 전)":t<=205?"약배전 (1차 크랙)":t<=220?"중배전 (균형)":t<=230?"강배전 (2차 크랙)":"극강배전 (탄맛)";
    const tone=t<195?"":t<=205?"sun":t<=220?"bad":"dark";
    return {loss,vol,stage,tone};
  };
  // 6mm 정육면체 원두를 한 변 N등분 → 조각 N³, 겉넓이 216*N mm² (N배)
  const grindCalc=n=>({d:6/n,cnt:n*n*n,area:216*n,mul:n});
  // 1차 추출 모델: 최대 가용성분 30%, 굵기별 속도상수 k
  const GRINDS=[["굵게",.0055],["보통",.0085],["곱게",.0145]];
  const extractY=(g,sec)=>30*(1-Math.exp(-GRINDS[g][1]*sec));
  const V_COF=[[-230,-110,0],[230,110,150]];
  return {id:"coffee",title:"커피 한 잔이 되기까지",sub:"빨간 열매를 말리고 볶아 갈아서, 물로 맛을 빼내는 계산까지 따라가요.",legend:EX_CALC,real:"실제로는",
    init:()=>({step:0,roast:210,rot:0,nDiv:6,grind:1,brewS:150}),
    enter:S=>{ S.rot=0; },
    acts:{roastSpin:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.4)%(Math.PI*2); }},
    goals:[["커피 체리에서 생두 꺼내기",0],["말려서 수분 줄이기",1],["볶기 온도와 색·부피 변화",2],["잘게 갈수록 겉넓이가 느는 계산",4],["굵기와 시간에 따른 추출 수율",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["열매","커피 체리",0],["씨앗","2알",0],["남는 생두","약 20%",1]];
      if(s===1) return [["갓 딴 수분","약 55%",0],["건조 후","10~12%",1],["상태","생두",0]];
      if(s===2){ const r=roastInfo(S.roast); return [["온도",S.roast+"°C",1],["무게 감소","-"+r.loss+"%",1],["부피",r.vol+"%",1]]; }
      if(s===3) return [["한 변","1/2배",0],["조각 수","8개",0],["겉넓이","2배",1]];
      if(s===4){ const g=grindCalc(S.nDiv); return [["입자 크기",g.d.toFixed(2)+"mm",1],["조각 수",g.cnt.toLocaleString("ko-KR")+"개",1],["겉넓이",g.mul+"배",1]]; }
      const ey=extractY(S.grind,S.brewS);
      return [["분쇄",GRINDS[S.grind][0],1],["추출 수율",ey.toFixed(1)+"%",1],["맛",ey<18?"신맛 (과소)":ey<=22?"균형 (적정)":"쓴맛 (과다)",1]];
    },
    steps:[
      {n:"열매와 벗기기",k:"개념",h:"커피는 빨간 열매 속 씨앗이에요",legend:EX,
       b:`<p>커피콩은 빨간 <b>커피 체리</b> 속 씨앗 두 알이에요. 먼저 기계로 껍질과 과육을 벗겨 내요.</p><p>씻어 벗기면 깔끔하고, 열매째 말리면 달콤한 향이 남아요.</p>`,
       r:`커피 체리 1kg에서 껍질과 수분을 빼고 나면 볶을 수 있는 생두는 약 180~200g뿐이에요.`,
       scene:()=>{
         const B=[
           {id:"ch0",x:-205,y:-24,z:0,w:48,d:48,h:42,...CYL,tone:"bad"},
           {id:"chst",x:-184,y:-3,z:42,w:6,d:6,h:16,tone:"dark thin"},
           ...conveyor("cv1",-145,-28,96,56,0),
           {id:"ch1",x:-110,y:-14,z:24,w:28,d:28,h:24,...CYL,tone:"bad thin"},
           // 과육 제거기 (펄퍼)
           {id:"pulp",x:-30,y:-44,z:0,w:96,d:88,h:42,tone:"dark",face:"벗기기",fs:18},
           {id:"prol",x:-12,y:-34,z:42,w:60,d:68,h:60,...DRUM,tone:"acc"},
           // 껍질 분리통 (뒤)
           {id:"skin",x:-6,y:-125,z:0,w:48,d:44,h:28,tone:"bad thin",top:"껍질",ts:15},
           ...conveyor("cv2",86,-28,120,56,0),
           {id:"sd0",x:108,y:-14,z:24,w:24,d:28,h:14,tone:""},
           {id:"sd1",x:144,y:-14,z:24,w:24,d:28,h:14,tone:""},
           {id:"sd2",x:176,y:-14,z:24,w:24,d:28,h:14,tone:""}
         ];
         return {B,
           W:[{p:[[18,-44,68],[18,-81,30]],tone:"bad",arrow:1,over:1}],
           L:[{id:"lc",x:-181,y:0,z:62,dy:-24,text:"커피 체리",tone:"bad"},
              {id:"ls",x:148,y:0,z:42,dy:-28,text:"젖은 씨앗"}]};
       }},
      {n:"말리기",k:"원리",h:"수분을 빼야 썩지 않고 볶여요",legend:EX,
       b:`<p>갓 벗긴 씨앗은 절반 이상이 물이에요. 햇볕이나 건조기에서 말려 수분을 <b>10~12%</b>까지 낮춰요.</p><p>이렇게 말린 초록빛 씨앗을 <b>생두</b>라고 불러요.</p>`,
       scene:()=>{
         const B=[
           {id:"drybed",x:-200,y:-55,z:0,w:250,d:110,h:28,tone:"thin",face:"건조대",fs:16},
           // 왼쪽 젖은 씨앗 → 오른쪽 마른 생두
           {id:"w0",x:-180,y:-32,z:28,w:36,d:28,h:18,tone:"acc"},
           {id:"w1",x:-180,y:8,z:28,w:36,d:28,h:18,tone:"acc"},
           {id:"m0",x:-90,y:-32,z:28,w:34,d:26,h:15,tone:"sun"},
           {id:"m1",x:-90,y:8,z:28,w:34,d:26,h:15,tone:"sun"},
           {id:"g0",x:-2,y:-32,z:28,w:32,d:24,h:12,tone:""},
           {id:"g1",x:-2,y:8,z:28,w:32,d:24,h:12,tone:""},
           // 수분 비교 막대
           {id:"mb0",x:86,y:-50,z:0,w:52,d:44,h:110,tone:"acc",grow:1},
           {id:"mb1",x:156,y:-50,z:0,w:52,d:44,h:22,tone:"sun",grow:1},
           {id:"sack",x:102,y:24,z:0,w:92,d:54,h:44,tone:"dark",face:"생두 포대",fs:17}
         ];
         return {B,
           W:[{p:[[-162,-10,118],[-162,-10,54]],tone:"sun",arrow:1,over:1},{p:[[-73,-10,118],[-73,-10,52]],tone:"sun",arrow:1,over:1}],
           L:[{id:"l55",x:112,y:-28,z:112,dy:-22,text:"수분 55%",tone:"mute"},
              {id:"l11",x:182,y:-28,z:24,dy:-24,text:"11% 생두",tone:"sun"}]};
       }},
      {n:"볶기",k:"직접 해보기",h:"온도가 오르면 색과 맛이 바뀌어요",
       b:`<p>생두를 뜨거운 드럼에서 볶으면 수분이 빠지며 <b>부피가 부풀고</b>, 온도에 따라 색과 맛이 달라져요.</p>`,
       c:S=>{
         const r=roastInfo(S.roast);
         return ctl(range("배출 온도","roast",S.roast,185,235,5,S.roast+"°C","185°C 옅게","235°C 진하게")+`<div style="height:8px"></div>`+playBtn("roastSpin","로스터 돌리기",16))+`<p><b>${r.stage}</b> · 무게 ${r.loss}% 감소, 부피 ${r.vol}%.</p>`;
       },
       scene:S=>{
         const r=roastInfo(S.roast), k=(S.roast-185)/50;
         const bw=Math.round(18+k*12), bh=Math.round(11+k*9);
         const B=[
           ...conveyor("cv1",-225,-28,94,56,S.rot),
           {id:"gb0",x:-202,y:-10,z:24,w:18,d:20,h:11,tone:""},
           {id:"gb1",x:-168,y:-10,z:24,w:18,d:20,h:11,tone:""},
           {id:"rburn",x:-105,y:-44,z:0,w:126,d:88,h:24,tone:"dark",face:S.roast+"°C",fs:17},
           {id:"rdsL",x:-103,y:-12,z:24,w:10,d:24,h:70,tone:"dark thin"},
           {id:"rdsR",x:9,y:-12,z:24,w:10,d:24,h:70,tone:"dark thin"},
           {id:"rfl",x:-82,y:-26,z:24,w:80,d:52,h:6+k*12,tone:"bad thin"},
           {id:"rdrum",x:-90,y:-42,z:42,w:96,d:84,h:96,...DRUM,rot:S.rot,tone:r.tone||"acc"},
           ...conveyor("cv2",40,-28,170,56,S.rot),
           {id:"cb0",x:66,y:-bw/2,z:24,w:bw,d:bw,h:bh,tone:r.tone},
           {id:"cb1",x:114,y:-bw/2,z:24,w:bw,d:bw,h:bh,tone:r.tone},
           {id:"cb2",x:162,y:-bw/2,z:24,w:bw,d:bw,h:bh,tone:r.tone}
         ];
         return {B,V:V_COF,
           L:[{id:"lrd",x:-42,y:0,z:140,dy:-22,text:r.stage,tone:S.roast>225?"bad":"sun"},
              {id:"lrv",x:135,y:0,z:24+bh,dy:-26,text:`부피 ${r.vol}%`}]};
       }},
      {n:"갈기 원리",k:"개념",h:"잘게 쪼개면 겉넓이가 확 늘어요",legend:"정육면체 1개를 똑같이 자른 기하 계산이에요.",
       b:`<p>원두를 통째로 넣으면 물이 겉만 스쳐 맛이 안 나와요. 잘게 쪼갤수록 물이 닿는 <b>겉넓이</b>가 늘어요.</p><p>한 변을 반으로 자르면 8조각이 되고, 겉넓이는 <b>2배</b>가 돼요.</p>`,
       scene:()=>{
         const B=[{id:"whole",x:-195,y:-45,z:10,w:90,d:90,h:90,tone:"dark",face:"1개",fs:22}];
         for(let i=0;i<2;i++) for(let j=0;j<2;j++) for(let k=0;k<2;k++)
           B.push({id:`sp${i}_${j}_${k}`,x:30+i*54,y:-54+j*54,z:10+k*54,w:42,d:42,h:42,tone:"sun thin"});
         return {B,
           W:[{p:[[-95,0,55],[20,0,55]],tone:"acc",arrow:1,over:1}],
           L:[{id:"lw",x:-150,y:0,z:102,dy:-24,text:"겉넓이 6 (1배)"},
              {id:"ls",x:78,y:0,z:108,dy:-26,text:"8조각 · 겉넓이 12 (2배)",tone:"sun"}]};
       }},
      {n:"굵기와 겉넓이",k:"직접 해보기",h:"굵기를 바꾸면 겉넓이가 달라져요",legend:"6mm 정육면체 원두 기준 실제 기하 계산이에요.",
       b:`<p>한 변이 6mm인 원두를 가로·세로·높이 <b>N등분</b>하면 조각은 N³개, 겉넓이는 <b>N배</b>가 돼요.</p>`,
       c:S=>{
         const g=grindCalc(S.nDiv);
         const tip=S.nDiv<=2?"통원두에 가까워 거의 안 우러나요.":S.nDiv<=5?"프렌치프레스에 알맞은 굵기예요.":S.nDiv<=10?"핸드드립에 알맞은 중간 굵기예요.":"에스프레소처럼 아주 고운 가루예요.";
         return ctl(range("쪼개는 수 (N)","nDiv",S.nDiv,1,20,1,`${S.nDiv}등분 (${g.d.toFixed(2)}mm)`,"1 굵게","20 곱게"))+`<p>조각 <b>${g.cnt.toLocaleString("ko-KR")}개</b> · 겉넓이 <b>${g.area.toLocaleString("ko-KR")}mm²</b> (${g.mul}배). ${tip}</p>`;
       },
       scene:S=>{
         const g=grindCalc(S.nDiv), gap=Math.round(24-S.nDiv);
         const visN=S.nDiv===1?1:S.nDiv<=3?2:S.nDiv<=7?3:4;
         const cell=Math.floor(110/visN), sz=Math.max(12,cell-6);
         const B=[
           // 왼쪽 그라인더 본체 틀 + 날 (간격이 좁아짐)
           {id:"gfrm",x:-220,y:-38,z:0,w:134,d:12,h:84,tone:"dark thin"},
           {id:"gbas",x:-220,y:-26,z:0,w:134,d:54,h:12,tone:"dark thin"},
           {id:"bur1",x:-205-gap/2,y:-24,z:48,w:48,d:48,h:48,...GEAR(10),tone:"acc"},
           {id:"bur2",x:-150+gap/2,y:-24,z:48,w:48,d:48,h:48,...GEAR(10),rot:.31,tone:"acc"},
           // 가운데 입자 쟁반
           {id:"tray",x:-60,y:-65,z:0,w:130,d:130,h:10,tone:"thin"},
           // 오른쪽 겉넓이 막대 (N에 정확히 비례)
           {id:"abar",x:125,y:-35,z:0,w:68,d:70,h:10+S.nDiv*8.5,tone:"sun",grow:1}
         ];
         for(let i=0;i<visN;i++) for(let j=0;j<visN;j++)
           B.push({id:`gp${i}_${j}`,x:-50+i*cell,y:-55+j*cell,z:10,w:sz,d:sz,h:Math.max(8,Math.round(sz*.7)),tone:"dark thin"});
         return {B,
           W:[{p:[[-154,0,44],[-154,0,18],[-64,0,18]],tone:"solid",arrow:1}],
           L:[{id:"lg1",x:-154,y:0,z:100,dy:-22,text:`날 간격 ${g.d.toFixed(2)}mm`,tone:"mute"},
              {id:"lg2",x:159,y:0,z:10+S.nDiv*8.5,dy:-24,text:`겉넓이 ${g.mul}배`,tone:"sun"}]};
       }},
      {n:"내리기",k:"직접 해보기",h:"굵기와 시간에 따라 맛이 달라져요",
       b:`<p>뜨거운 물에 녹아 나온 커피 성분의 비율이 <b>추출 수율</b>이에요. 보통 <b>18~22%</b>가 가장 맛있어요.</p>`,
       c:S=>{
         const ey=extractY(S.grind,S.brewS);
         const msg=ey<18?"덜 우러나 시고 밍밍해요. 더 곱게 갈거나 시간을 늘려 보세요.":ey<=22?"단맛과 산미가 잘 어울리는 적정 추출이에요!":"너무 많이 빠져 쓰고 떫어요. 더 굵게 갈거나 시간을 줄여 보세요.";
         return ctl(picks("분쇄 굵기","grind",GRINDS.map(g=>g[0]),S.grind)+`<div style="height:8px"></div>`+range("추출 시간","brewS",S.brewS,30,240,15,S.brewS+"초","30초","240초"))+`<p>추출 수율 <b>${ey.toFixed(1)}%</b>. ${msg}</p>`;
       },
       scene:S=>{
         const ey=extractY(S.grind,S.brewS), ok=ey>=18&&ey<=22;
         const ct=ey<18?"sun":ok?"acc":"bad";
         const ch=Math.min(74,Math.max(12,Math.round(ey*2.5)));
         const B=[
           // 드리퍼(z 88~134) + 커피 가루(z 134~139) + 서버 테두리(z 82~88)
           funnel("drip",-131,-38,92,76,88,46,.36,{tone:"thin"}),
           {id:"grd",x:-117,y:-24,z:134,w:64,d:48,h:5,...CYL,tone:"dark thin"},
           {id:"dring",x:-131,y:-46,z:82,w:92,d:92,h:6,...CYL,tone:"dark thin"},
           // 유리 서버: 아래 커피(z 0~ch) + 위 유리 몸체(z ch~82) + C자 손잡이
           {id:"cof",x:-127,y:-42,z:0,w:84,d:84,h:ch,...CYL,tone:ct},
           {id:"sglass",x:-127,y:-42,z:ch,w:84,d:84,h:82-ch,...CYL,tone:"ghost"},
           {id:"shdlT",x:-43,y:-6,z:64,w:22,d:12,h:8,tone:"dark thin"},
           {id:"shdlV",x:-29,y:-6,z:24,w:8,d:12,h:40,tone:"dark thin"},
           {id:"shdlB",x:-43,y:-6,z:16,w:22,d:12,h:8,tone:"dark thin"},
           // 오른쪽 추출 수율 게이지 (18~22% 적정 구간 표시)
           {id:"gmin",x:50,y:-35,z:0,w:62,d:62,h:10+18*5,tone:"ghost"},
           {id:"gval",x:140,y:-35,z:0,w:62,d:62,h:10+ey*5,tone:ct,grow:1}
         ];
         return {B,
           W:[{p:[[-85,0,166],[-85,0,141]],tone:"acc",arrow:1,over:1},
              {p:[[-85,0,82],[-85,0,ch+2]],tone:ct,arrow:1,over:1}],
           L:[{id:"ldr",x:-85,y:0,z:172,dy:-24,text:`드리퍼 (${GRINDS[S.grind][0]})`,tone:"mute"},
              {id:"lgt",x:81,y:34,z:0,dy:28,text:"적정 18~22%",tone:"mute"},
              {id:"lgv",x:171,y:-4,z:10+ey*5,dy:-24,text:`수율 ${ey.toFixed(1)}%`,tone:ok?"sun":ey>22?"bad":""}]};
       }}
    ]};
})();

/* ═════════ 3. 모래에서 반도체까지 ═════════ */
const L3=(()=>{
  const NMS=[40,20,10,5];
  // 6×6 cm (36cm²) 웨이퍼 중앙 구역 위의 고정 결함 좌표 (0~1 정규화)
  const DEF_PTS=[[.18,.22],[.62,.31],[.36,.74],[.81,.66],[.47,.14],[.12,.58],[.73,.84],[.54,.49]];
  // 수율 실제 계산: 그림 격자 직접 집계 + 푸아송 공식 e^(-D·A)
  function yieldCalc(gridN,nDef){
    const total=gridN*gridN, sideMm=60/gridN, areaCm2=(6/gridN)*(6/gridN);
    const D=nDef/36, poisson=Math.exp(-D*areaCm2);
    const hit=new Set();
    for(let k=0;k<nDef;k++){
      const [u,v]=DEF_PTS[k];
      const i=Math.min(gridN-1,Math.floor(u*gridN)), j=Math.min(gridN-1,Math.floor(v*gridN));
      hit.add(`${i}_${j}`);
    }
    const good=total-hit.size;
    return {total,good,bad:hit.size,sideMm,areaCm2,D,actual:good/total,poisson,hit};
  }
  const V_ING=[[-120,-96,0],[165,-96,200],[120,100,0]];
  return {id:"chip",title:"모래에서 반도체까지",sub:"모래가 실리콘 웨이퍼가 되고, 빛으로 회로를 새겨 칩을 자르기까지예요.",legend:EX_CALC,real:"실제로는",
    init:()=>({step:0,pull:0,rot:0,nmIdx:1,cyc:0,layers:0,gridN:4,nDef:3}),
    enter:S=>{ S.pull=0; S.rot=0; if(S.step===4){ S.cyc=0; S.layers=0; } },
    acts:{
      pull:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.2)%(Math.PI*2); if(S.pull>=1) S.pull=0; S.pull=Math.min(1,S.pull+dt*.32); if(S.pull>=1) return false; },
      nextOp:S=>{ if(S.cyc<3) S.cyc++; else { S.cyc=0; S.layers=Math.min(3,S.layers+1); } },
      resetOp:S=>{ S.cyc=0; S.layers=0; }
    },
    goals:[["모래에서 초고순도 실리콘 뽑기",0],["잉곳 뽑기와 웨이퍼 썰기",2],["빛으로 회로 새기기 (노광)",3],["깎고 쌓기를 반복해 층 올리기",4],["칩 크기와 결함에 따른 수율 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원료","규사 (SiO₂)",0],["목표 순도","99.9999999%",1]];
      if(s===1) return [["용융 온도","약 1,420°C",0],["잉곳 길이",Math.round(S.pull*100)+"%",1]];
      if(s===2) return [["웨이퍼 지름","300mm",0],["두께","0.775mm",1]];
      if(s===3){ const nm=NMS[S.nmIdx], dens=(40/nm)*(40/nm); return [["회로 선폭",nm+"nm",1],["상대 밀도",dens+"배",1]]; }
      if(s===4){ const ops=["감광액","노광","식각","증착"]; return [["현재 공정",ops[S.cyc],1],["완성 층",S.layers+"층",1]]; }
      if(s===5){ const y=yieldCalc(S.gridN,S.nDef); return [["칩 크기",`${y.sideMm.toFixed(0)}×${y.sideMm.toFixed(0)}mm`,1],["양품",`${y.good}/${y.total}개`,1],["실제 수율",pct(y.actual),1],["이론 수율",pct(y.poisson),0]]; }
      return [["공정","검사 · 다이싱",0],["최종 형태","반도체 칩",1]];
    },
    steps:[
      {n:"모래와 실리콘",k:"개념",h:"모래에서 순수한 실리콘을 뽑아요",legend:EX,
       b:`<p>모래(규사)의 주성분은 <b>이산화규소(SiO₂)</b>예요. 뜨거운 전기로에서 산소를 떼어 내고 여러 번 정제해 초고순도 실리콘을 만들어요.</p>`,
       r:`반도체용 실리콘은 순도가 99.9999999% 이상이에요. 원자 10억 개에 불순물이 1개 이하예요.`,
       scene:()=>{
         const B=[
           {id:"ssup",x:-176,y:-44,z:0,w:12,d:12,h:84,tone:"dark thin"},
           funnel("sand",-210,-32,80,64,42,64,.38,{tone:"sun"}),
           ...conveyor("cv1",-195,-26,110,52,0),
           {id:"snd0",x:-182,y:-12,z:24,w:26,d:24,h:10,tone:"sun thin"},
           {id:"snd1",x:-134,y:-12,z:24,w:26,d:24,h:10,tone:"sun thin"},
           {id:"fur",x:-60,y:-48,z:0,w:104,d:96,h:104,...CYL,tone:"dark"},
           {id:"fcore",x:-42,y:-30,z:104,w:68,d:60,h:14,...CYL,tone:"bad thin"},
           ...conveyor("cv2",68,-26,136,52,0),
           {id:"si0",x:92,y:-14,z:24,w:32,d:28,h:24,tone:"acc"},
           {id:"si1",x:142,y:-14,z:24,w:32,d:28,h:24,tone:"acc"}
         ];
         return {B,
           W:[{p:[[46,0,52],[66,0,52]],tone:"sun",arrow:1}],
           L:[{id:"ls",x:-170,y:0,z:108,dy:-22,text:"모래 (SiO₂)",tone:"sun"},
              {id:"lf",x:-8,y:0,z:120,dy:-22,text:"전기로 정제"},
              {id:"lp",x:136,y:0,z:50,dy:-26,text:"순수 실리콘",tone:"sun"}]};
       }},
      {n:"실리콘 기둥",k:"원리",h:"녹여서 하나의 큰 결정 기둥을 뽑아요",legend:EX,
       b:`<p>실리콘을 약 1,420°C로 녹인 뒤 작은 씨앗 결정을 대고 천천히 돌려 끌어 올려요. 원자 배열이 고른 기둥, <b>잉곳</b>이 자라나요.</p>`,
       c:S=>ctl(playBtn("pull","기둥 끌어 올리기",16))+`<p>${S.pull>=1?"단결정 실리콘 기둥(잉곳)이 다 자랐어요!":"재생을 눌러 녹은 실리콘에서 기둥이 뽑히는 걸 보세요."}</p>`,
       scene:S=>{
         const ih=Math.round(14+S.pull*80);
         const B=[
           {id:"pcol",x:-12,y:-94,z:0,w:24,d:18,h:196,tone:"dark thin"},
           {id:"parm",x:-14,y:-76,z:184,w:28,d:90,h:12,tone:"dark thin"},
           {id:"cruc",x:-70,y:-70,z:0,w:140,d:140,h:52,...CYL,tone:"dark"},
           {id:"melt",x:-56,y:-56,z:52,w:112,d:112,h:10,...CYL,tone:"bad thin"},
           {id:"ingot",x:-34,y:-34,z:62,w:68,d:68,h:ih,...CYL,tone:"acc"},
           {id:"chuck",x:-22,y:-22,z:62+ih,w:44,d:44,h:14,axis:"z",p:flutedP(8,.1),rot:S.rot,tone:"sun thin"},
           {id:"shaft",x:-6,y:-6,z:76+ih,w:12,d:12,h:108-ih,...CYL,tone:"thin"}
         ];
         return {B,V:V_ING,
           L:[{id:"lm",x:0,y:74,z:24,dy:26,text:"1,420°C 도가니",tone:"mute"},
              {id:"li",x:112,y:-42,z:62+ih/2,dy:0,text:`잉곳 ${Math.round(S.pull*100)}%`,tone:"sun"}]};
       }},
      {n:"웨이퍼",k:"원리",h:"기둥을 얇게 썰어 거울처럼 갈아요",legend:EX,
       b:`<p>완성된 기둥을 다이아몬드 톱으로 1mm도 안 되게 얇게 썰어요. 흠집 없이 거울처럼 갈아낸 둥근 판이 <b>웨이퍼</b>예요.</p>`,
       r:`최신 공장에서 가장 많이 쓰는 웨이퍼는 지름 300mm, 두께 0.775mm예요.`,
       scene:()=>{
         const B=[
           {id:"ingB",x:-210,y:-34,z:0,w:84,d:68,h:24,tone:"dark thin"},
           {id:"ingH",x:-215,y:-38,z:24,w:94,d:76,h:76,axis:"x",p:circleP(),tone:"acc"},
           // 다이아몬드 와이어 톱 프레임 (바닥 z=0부터)
           rod("saw1",[-108,0],[-108,118],{y:-44,t:10,width:8,tone:"sun"}),
           rod("saw2",[-108,0],[-108,118],{y:34,t:10,width:8,tone:"sun"}),
           {id:"sawT",x:-114,y:-44,z:118,w:16,d:88,h:12,tone:"dark thin"},
           ...conveyor("cvw",-86,-34,290,68,0),
           {id:"wf0",x:-56,y:-26,z:24,w:52,d:52,h:7,...CYL,tone:"acc thin"},
           {id:"wf1",x:18,y:-26,z:24,w:52,d:52,h:7,...CYL,tone:"acc thin"},
           {id:"pol",x:110,y:-30,z:31,w:64,d:60,h:22,...CYL,tone:"sun"},
           {id:"pols",x:136,y:-6,z:53,w:12,d:12,h:24,...CYL,tone:"dark thin"},
           {id:"wf2",x:114,y:-26,z:24,w:52,d:52,h:7,...CYL,tone:"thin"}
         ];
         return {B,
           W:[{p:[[-104,-34,62],[-104,34,62]],tone:"bad",over:1}],
           L:[{id:"lsaw",x:-106,y:0,z:132,dy:-22,text:"다이아몬드 톱"},
              {id:"lwf",x:18,y:42,z:0,dy:28,text:"얇은 웨이퍼",tone:"mute"},
              {id:"lpo",x:142,y:0,z:80,dy:-22,text:"표면 연마",tone:"sun"}]};
       }},
      {n:"빛으로 새기기",k:"직접 해보기",h:"마스크에 빛을 쏴 회로를 옮겨요",legend:"같은 면적의 회로 밀도 비례 계산이에요.",
       b:`<p>회로가 그려진 <b>마스크</b>에 빛을 비춰 렌즈로 축소해 웨이퍼에 옮겨요. 선폭이 반으로 줄면 같은 넓이에 <b>4배</b> 많은 소자가 들어가요.</p>`,
       r:`요즘 ‘5nm 공정’ 같은 이름은 세대를 부르는 말이에요. 실제 선폭은 그 숫자와 달라요.`,
       c:S=>{
         const nm=NMS[S.nmIdx], dens=(40/nm)*(40/nm);
         return ctl(picks("회로 선폭","nmIdx",NMS.map(v=>v+"nm"),S.nmIdx))+`<p>40nm 때보다 같은 면적에 <b>${dens}배</b> 촘촘하게 새겨요.</p>`;
       },
       scene:S=>{
         const g=S.nmIdx+2, cell=Math.floor(110/g), sz=Math.max(8,cell-5);
         const B=[
           // 왼쪽 뒤 노광기 기둥 + 지지 팔 3개 (광원·마스크·렌즈 고정)
           {id:"stbase",x:-112,y:-26,z:0,w:28,d:52,h:12,tone:"dark thin"},
           {id:"stcol",x:-108,y:-12,z:12,w:16,d:24,h:180,tone:"dark thin"},
           {id:"arm0",x:-92,y:-8,z:174,w:60,d:16,h:12,tone:"dark thin"},
           {id:"arm1",x:-92,y:-8,z:133,w:28,d:16,h:8,tone:"dark thin"},
           {id:"arm2",x:-92,y:-8,z:91,w:50,d:16,h:10,tone:"dark thin"},
           // 위쪽 광원 → 마스크 → 렌즈 (z로 완전 분리)
           {id:"uv",x:-32,y:-32,z:168,w:64,d:64,h:24,...CYL,tone:"sun"},
           {id:"mask",x:-64,y:-44,z:132,w:128,d:88,h:10,tone:"dark"},
           {id:"lens",x:-42,y:-42,z:88,w:84,d:84,h:16,...CYL,tone:"acc"},
           // 아래 웨이퍼 + 새겨진 격자
           {id:"wbase",x:-82,y:-82,z:0,w:164,d:164,h:12,...CYL,tone:"thin"}
         ];
         for(let i=0;i<g;i++) for(let j=0;j<g;j++)
           B.push({id:`pt${i}_${j}`,x:-54+i*cell,y:-54+j*cell,z:12,w:sz,d:sz,h:7,tone:"sun thin"});
         return {B,
           W:[{p:[[-24,0,166],[-24,0,144]],tone:"sun"},{p:[[24,0,166],[24,0,144]],tone:"sun"},
              {p:[[-36,0,130],[-26,0,106]],tone:"sun"},{p:[[36,0,130],[26,0,106]],tone:"sun"},
              {p:[[-26,0,86],[-12,0,22]],tone:"sun",arrow:1,over:1},{p:[[26,0,86],[12,0,22]],tone:"sun",arrow:1,over:1}],
           L:[{id:"luv",x:68,y:-68,z:180,dy:0,text:"빛 (광원)",tone:"sun"},
              {id:"lmsk",x:-98,y:98,z:137,dy:0,text:"마스크",tone:"mute"},
              {id:"lln",x:78,y:-78,z:96,dy:0,text:"축소 렌즈",tone:"mute"},
              {id:"ldn",x:82,y:82,z:10,dy:28,text:`밀도 ${(40/NMS[S.nmIdx])**2}배`,tone:"sun"}]};
       }},
      {n:"깎기와 쌓기",k:"직접 해보기",h:"깎고 쌓는 일을 수백 번 반복해요",legend:EX,
       b:`<p>빛을 받은 곳만 녹인 뒤 <b>깎아내고(식각)</b>, 빈자리에 금속을 <b>채워요(증착)</b>. 이걸 층층이 반복해 회로를 올려요.</p>`,
       c:S=>{
         const labels=["1 감광액 바르기","2 빛으로 새기기 (노광)","3 깎아내기 (식각)","4 금속 채우기 (증착)"];
         const nextLb=S.cyc<3?labels[S.cyc+1]:"다음 층 시작하기";
         return ctl(act("nextOp",nextLb)+act("resetOp","처음 층으로",1))+`<p>지금: <b>${labels[S.cyc]}</b> · 완성된 회로 층 <b>${S.layers}층</b>.</p>`;
       },
       scene:S=>{
         const B=[{id:"sub",x:-150,y:-50,z:0,w:300,d:100,h:34,tone:"dark",face:"실리콘 웨이퍼",fs:17}];
         // 이미 완성된 층들
         for(let k=0;k<S.layers;k++){
           const z0=34+k*26;
           for(let i=0;i<5;i++) B.push({id:`ly${k}_${i}`,x:-145+i*58,y:-42,z:z0,w:54,d:84,h:22,tone:i%2?"sun thin":"acc thin"});
         }
         // 현재 작업 중인 층
         const zc=34+S.layers*26;
         for(let i=0;i<5;i++){
           const slot=i%2===1;
           if(!slot||S.cyc<2) B.push({id:`cur${i}`,x:-145+i*58,y:-42,z:zc,w:54,d:84,h:22,tone:"acc thin"});
           else if(S.cyc===3) B.push({id:`cur${i}`,x:-145+i*58,y:-42,z:zc,w:54,d:84,h:22,tone:"sun thin"});
           if(S.cyc===0) B.push({id:`pr${i}`,x:-145+i*58,y:-42,z:zc+22,w:54,d:84,h:10,tone:"sun thin"});
           else if(S.cyc===1) B.push({id:`pr${i}`,x:-145+i*58,y:-42,z:zc+22,w:54,d:84,h:10,tone:slot?"ghost":"sun thin"});
         }
         const zTop=zc+(S.cyc<2?34:24);
         return {B,
           L:[{id:"lst",x:0,y:0,z:zTop,dy:-26,text:["감광액 도포","노광 완료","홈 식각 완료","금속 증착 완료"][S.cyc],tone:S.cyc===3?"sun":""}]};
       }},
      {n:"칩 크기와 수율",k:"직접 해보기",h:"칩이 클수록 멀쩡한 비율이 낮아져요",legend:"6×6cm 구역 직접 집계와 푸아송 공식(e^−DA) 실제 계산이에요.",
       b:`<p>먼지 하나만 떨어져도 그 칩은 불량이 돼요. <b>칩을 크게 만들수록</b> 같은 먼지에 더 많은 면적이 버려져 <b>수율</b>이 떨어져요.</p>`,
       c:S=>{
         const y=yieldCalc(S.gridN,S.nDef);
         return ctl(range("한 줄 칩 개수 (크기)","gridN",S.gridN,2,6,1,`${y.sideMm.toFixed(0)}mm (${y.total}개)`,"크게 (30mm)","작게 (10mm)")+range("웨이퍼 결함(먼지) 수","nDef",S.nDef,1,8,1,S.nDef+"개","1개","8개"))+`<p>양품 <b>${y.good}/${y.total}</b> (${pct(y.actual)}) · 푸아송 공식 <b>${pct(y.poisson)}</b>.</p>`;
       },
       scene:S=>{
         const y=yieldCalc(S.gridN,S.nDef), span=180, cell=span/S.gridN, gap=4;
         const B=[{id:"wfbg",x:-140,y:-140,z:0,w:280,d:280,h:10,...CYL,tone:"thin"}];
         for(let i=0;i<S.gridN;i++) for(let j=0;j<S.gridN;j++){
           const bad=y.hit.has(`${i}_${j}`);
           B.push({id:`die${i}_${j}`,x:-90+i*cell+gap/2,y:-90+j*cell+gap/2,z:10,w:cell-gap,d:cell-gap,h:12,tone:bad?"bad thin":"acc thin"});
         }
         for(let k=0;k<S.nDef;k++){
           const [u,v]=DEF_PTS[k];
           B.push({id:`df${k}`,x:-90+u*span-5,y:-90+v*span-5,z:22,w:10,d:10,h:12,tone:"sun thin"});
         }
         return {B,
           L:[{id:"ly1",x:-90,y:-115,z:28,dy:-22,text:`칩 ${y.sideMm.toFixed(0)}×${y.sideMm.toFixed(0)}mm`,tone:"mute"},
              {id:"ly2",x:90,y:115,z:28,dy:24,text:`수율 ${pct(y.actual)}`,tone:y.actual>=.7?"sun":"bad"}]};
       }},
      {n:"자르기와 포장",k:"원리",h:"멀쩡한 칩만 잘라 포장해요",legend:EX,
       b:`<p>검사로 불량 칩을 가려낸 뒤 다이아몬드 톱으로 하나씩 <b>잘라(다이싱)</b> 기판에 올려 포장해요.</p><p>이제 스마트폰과 컴퓨터의 두뇌가 완성됐어요.</p>`,
       scene:()=>{
         const B=[
           // 왼쪽 잘린 웨이퍼 판
           {id:"dplate",x:-225,y:-55,z:0,w:110,d:110,h:10,tone:"thin"},
           {id:"dc0",x:-212,y:-42,z:10,w:38,d:38,h:12,tone:"acc thin"},
           {id:"dc1",x:-166,y:-42,z:10,w:38,d:38,h:12,tone:"bad thin"},
           {id:"dc2",x:-212,y:4,z:10,w:38,d:38,h:12,tone:"acc thin"},
           {id:"dc3",x:-166,y:4,z:10,w:38,d:38,h:12,tone:"acc thin"},
           // 불량 분리통 (뒤쪽)
           {id:"rej",x:-105,y:-125,z:0,w:66,d:50,h:34,tone:"bad",face:"불량",fs:16},
           ...conveyor("cvd",-95,-28,170,56,0),
           {id:"gc0",x:-68,y:-14,z:24,w:34,d:28,h:12,tone:"acc"},
           {id:"gc1",x:-10,y:-14,z:24,w:34,d:28,h:12,tone:"acc"},
           // 완성 패키지 칩 (오른쪽)
           {id:"pkg",x:102,y:-45,z:0,w:104,d:90,h:28,tone:"dark",top:"CHIP",ts:22},
           {id:"pin0",x:114,y:45,z:0,w:14,d:12,h:8,tone:"sun thin"},
           {id:"pin1",x:146,y:45,z:0,w:14,d:12,h:8,tone:"sun thin"},
           {id:"pin2",x:178,y:45,z:0,w:14,d:12,h:8,tone:"sun thin"},
           {id:"pin3",x:206,y:-32,z:0,w:12,d:14,h:8,tone:"sun thin"},
           {id:"pin4",x:206,y:-7,z:0,w:12,d:14,h:8,tone:"sun thin"},
           {id:"pin5",x:206,y:18,z:0,w:12,d:14,h:8,tone:"sun thin"}
         ];
         return {B,
           W:[{p:[[-147,-23,26],[-72,-72,38]],tone:"bad",arrow:1,over:1},{p:[[78,0,28],[98,0,28]],tone:"sun",arrow:1}],
           L:[{id:"ldi",x:-170,y:0,z:24,dy:-30,text:"다이싱 (자르기)",tone:"mute"},
              {id:"lpk",x:154,y:68,z:0,dy:26,text:"완성 패키지",tone:"sun"}]};
       }}
    ]};
})();

/* ═════════ 4. 나무에서 종이까지 ═════════ */
const L4=(()=>{
  // 1kg 마른 펄프를 c% 농도로 풀 때 필요한 물(L) = 100/c - 1
  const diluteCalc=c=>({water:100/c-1,unif:Math.max(25,Math.min(100,Math.round(105-c*10)))});
  // 철망 직후: 펄프 1kg당 물 4.0kg(수분 80%). 압착 1단마다 남은 물 32% 제거, 건조 드럼 1개당 0.24kg 증발(하한 0.06kg)
  const dryCalc=(press,dry)=>{
    const wP=4.0*Math.pow(.68,press);
    const wF=Math.max(.06,wP-dry*.24);
    const mPct=Math.round(wF/(1+wF)*100);
    return {wP,wF,mPct};
  };
  // 재활용 1회당 셀룰로스 섬유 길이 약 18% 감소 (2.6mm 시작)
  const recCalc=n=>({len:2.6*Math.pow(.82,n),str:Math.round(100*Math.pow(.84,n))});
  const V_PAP=[[-230,-110,0],[230,110,150]];
  return {id:"paper",title:"나무에서 종이까지",sub:"통나무가 물에 풀린 섬유를 거쳐 얇은 종이가 되고, 다시 재활용되는 길이에요.",legend:EX_CALC,real:"실제로는",
    init:()=>({step:0,conc:1.0,rot:0,pos:0,press:2,dry:3,cyc:0}),
    enter:S=>{ S.rot=0; S.pos=0; },
    acts:{wireRun:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.8)%(Math.PI*2); S.pos=(S.pos+dt*.3)%1; }},
    goals:[["나무를 우드칩과 펄프로 만들기",1],["99% 물에 펄프를 푸는 이유",2],["철망으로 물 빼고 뜨기",3],["압착 롤러와 건조 드럼의 역할",4],["재활용 횟수가 제한되는 이유",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원료","통나무",0],["목표","우드칩",1]];
      if(s===1) return [["제거 성분","리그닌",0],["결과","하얀 펄프",1]];
      if(s===2){ const d=diluteCalc(S.conc); return [["펄프 비율",S.conc.toFixed(1)+"%",1],["필요한 물",d.water.toFixed(0)+"L / 1kg",1],["균일도",d.unif+"점",1]]; }
      if(s===3) return [["철망 통과","물 빠짐",0],["직후 수분","약 80%",1]];
      if(s===4){ const d=dryCalc(S.press,S.dry); return [["압착",S.press+"단",1],["건조 드럼",S.dry+"개",1],["남은 수분",d.mPct+"%",1]]; }
      const r=recCalc(S.cyc);
      return [["재활용",S.cyc+"회",1],["섬유 길이",r.len.toFixed(2)+"mm",1],["종이 강도",r.str+"%",1]];
    },
    steps:[
      {n:"나무와 칩",k:"개념",h:"나무껍질을 벗겨 작은 칩으로 썰어요",legend:EX,
       b:`<p>종이의 재료는 나무 속 가느다란 실, <b>셀룰로스 섬유</b>예요. 껍질을 벗긴 통나무를 톱날로 작은 <b>우드칩</b>으로 썰어요.</p>`,
       scene:()=>{
         const B=[
           ...conveyor("cv1",-225,-28,110,56,0),
           {id:"log",x:-205,y:-18,z:24,w:74,d:36,h:36,axis:"x",p:circleP(),tone:"dark"},
           // 칩퍼 기계
           {id:"chipm",x:-95,y:-44,z:0,w:92,d:88,h:42,tone:"acc",face:"절단기",fs:18},
           {id:"blade",x:-74,y:-30,z:42,w:50,d:60,h:50,...GEAR(10),tone:"sun"},
           ...conveyor("cv2",18,-28,185,56,0),
           {id:"wc0",x:44,y:-14,z:24,w:24,d:24,h:12,tone:"sun thin"},
           {id:"wc1",x:82,y:-6,z:24,w:24,d:24,h:12,tone:"sun thin"},
           {id:"wc2",x:120,y:-16,z:24,w:24,d:24,h:12,tone:"sun thin"},
           {id:"wc3",x:158,y:-8,z:24,w:24,d:24,h:12,tone:"sun thin"}
         ];
         return {B,
           L:[{id:"llg",x:-168,y:0,z:64,dy:-22,text:"통나무",tone:"mute"},
              {id:"lch",x:112,y:0,z:40,dy:-26,text:"우드칩",tone:"sun"}]};
       }},
      {n:"펄프 만들기",k:"원리",h:"칩을 삶아 섬유만 풀어내요",legend:EX,
       b:`<p>나무 섬유는 <b>리그닌</b>이란 접착제로 붙어 있어요. 큰 압력솥에서 약품과 삶아 리그닌을 녹이면 섬유만 남아요. 씻고 표백하면 하얀 <b>펄프</b>가 돼요.</p>`,
       r:`리그닌이 남은 신문지는 햇볕에 금방 누렇게 변해요. 책 종이는 리그닌을 더 많이 빼내요.`,
       scene:()=>{
         const B=[
           ...conveyor("cv1",-225,-26,88,52,0),
           {id:"wc0",x:-200,y:-12,z:24,w:22,d:22,h:12,tone:"sun thin"},
           {id:"wc1",x:-168,y:-12,z:24,w:22,d:22,h:12,tone:"sun thin"},
           // 증해솥 (압력솥)
           {id:"dig",x:-110,y:-46,z:0,w:96,d:92,h:122,...CYL,tone:"dark"},
           // 표백 탱크
           {id:"blc",x:18,y:-42,z:0,w:84,d:84,h:86,...CYL,tone:"acc"},
           // 하얀 펄프
           ...conveyor("cv2",122,-26,96,52,0),
           {id:"pl0",x:142,y:-14,z:24,w:28,d:28,h:18,tone:""},
           {id:"pl1",x:178,y:-14,z:24,w:28,d:28,h:18,tone:""}
         ];
         return {B,
           W:[{p:[[-14,0,84],[14,0,84]],tone:"sun",arrow:1},{p:[[104,0,46],[122,0,46]],tone:"acc",arrow:1}],
           L:[{id:"ldg",x:-62,y:0,z:124,dy:-22,text:"압력솥 삶기"},
              {id:"lbl",x:60,y:0,z:88,dy:-22,text:"세척 · 표백",tone:"mute"},
              {id:"lpl",x:170,y:0,z:44,dy:-24,text:"하얀 펄프",tone:"sun"}]};
       }},
      {n:"물에 풀기",k:"직접 해보기",h:"종이 반죽은 거의 다 물이에요",legend:"종이 1kg 기준 물 비율 실제 계산이에요.",
       b:`<p>펄프를 그대로 펴면 뭉쳐서 울퉁불퉁해요. 물을 듬뿍 타서 <b>약 1% 농도</b>로 풀어야 섬유가 고르게 흩어져요.</p>`,
       c:S=>{
         const d=diluteCalc(S.conc);
         const tip=S.conc<=1.5?"섬유가 물속에 고르게 퍼져 매끈한 종이가 돼요.":S.conc<=4?"조금 되직해서 섬유가 뭉치기 시작해요.":"너무 걸쭉해 덩어리가 져서 두께가 들쭉날쭉해요.";
         return ctl(range("펄프 비율","conc",S.conc,.5,8,.5,S.conc.toFixed(1)+"%","0.5% 묽게","8.0% 되게"))+`<p>종이 1kg당 물 <b>${d.water.toFixed(0)}L</b>. ${tip}</p>`;
       },
       scene:S=>{
         const d=diluteCalc(S.conc), wh=Math.min(130,Math.round(14+d.water*.6));
         const lump=Math.max(0,(S.conc-1)/7);
         const B=[
           // 왼쪽 물 양 탱크 (아래 물 z 0~wh, 위 빈 탱크 z wh~136, 깔끔한 직육면체 윤곽)
           {id:"wbar",x:-202,y:-34,z:0,w:66,d:68,h:wh,tone:"acc"},
           {id:"wtank",x:-202,y:-34,z:wh,w:66,d:68,h:Math.max(6,136-wh),tone:"ghost"},
           // 가운데 교반 탱크
           {id:"mix",x:-95,y:-44,z:0,w:92,d:88,h:76,...CYL,tone:"dark"},
           {id:"mixt",x:-81,y:-30,z:76,w:64,d:60,h:10,...CYL,tone:"acc thin"},
           // 오른쪽 펼쳐진 시트 (농도 높을수록 울퉁불퉁)
           {id:"sbed",x:35,y:-65,z:0,w:160,d:130,h:10,tone:"thin"}
         ];
         for(let i=0;i<3;i++) for(let j=0;j<3;j++){
           const bump=((i*5+j*3)%3)*12*lump;
           B.push({id:`fb${i}_${j}`,x:48+i*46,y:-52+j*38,z:10,w:38,d:30,h:Math.round(8+bump),tone:bump>12?"bad thin":""});
         }
         return {B,
           W:[{p:[[-130,0,46],[-98,0,46]],tone:"acc",arrow:1},{p:[[0,0,36],[32,0,36]],tone:"acc",arrow:1}],
           L:[{id:"lw",x:-169,y:0,z:140,dy:-22,text:`물 ${d.water.toFixed(0)}L`,tone:"mute"},
              {id:"ls",x:115,y:0,z:42,dy:-26,text:`균일도 ${d.unif}점`,tone:d.unif>=85?"sun":"bad"}]};
       }},
      {n:"뜨기",k:"원리",h:"촘촘한 체 위로 물만 쏙 빼요",legend:EX,
       b:`<p>묽은 펄프 물을 빠르게 달리는 <b>철망(와이어)</b> 위에 얇게 뿌려요. 물은 아래로 빠지고 젖은 섬유가 얽혀 시트가 돼요.</p>`,
       c:()=>ctl(playBtn("wireRun","철망 돌리기",16))+`<p>철망 아래로 물이 빠지면서 얇은 젖은 종이층이 만들어져요.</p>`,
       scene:S=>{
         const B=[
           {id:"hstd",x:-216,y:-28,z:0,w:56,d:56,h:48,tone:"dark thin"},
           funnel("hbox",-225,-34,74,68,48,68,.35,{tone:"acc"}),
           ...conveyor("cvw",-145,-34,350,68,S.rot),
           // 철망 위 젖은 시트 (왼쪽 파란 물기 → 오른쪽 흰 시트)
           {id:"sh0",x:-135,y:-28,z:24,w:110,d:56,h:9,tone:"acc thin"},
           {id:"sh1",x:-25,y:-28,z:24,w:110,d:56,h:7,tone:"sun thin"},
           {id:"sh2",x:85,y:-28,z:24,w:110,d:56,h:5,tone:"thin"},
           // 앞쪽 배수통
           {id:"drain",x:-110,y:54,z:0,w:240,d:48,h:28,tone:"acc",face:"빠져나온 물",fs:16}
         ];
         const dropY=54+Math.round((S.pos*14)%14);
         return {B,V:V_PAP,
           W:[{p:[[-154,0,54],[-130,0,34]],tone:"acc",arrow:1,over:1},
              {p:[[-95,34,22],[-95,dropY,28]],tone:"acc",arrow:1,over:1},
              {p:[[5,34,22],[5,dropY,28]],tone:"acc",arrow:1,over:1},
              {p:[[105,34,22],[105,dropY,28]],tone:"acc",arrow:1,over:1}],
           L:[{id:"lhb",x:-188,y:0,z:118,dy:-22,text:"헤드박스",tone:"mute"},
              {id:"lsh",x:140,y:0,z:32,dy:-26,text:"젖은 시트 (80% 물)"}]};
       }},
      {n:"누르고 말리기",k:"직접 해보기",h:"롤러로 짜고 열로 말려요",legend:"펄프 1kg·초기 물 4kg 기준 질량 수지 계산이에요.",
       b:`<p>철망을 지난 종이는 아직 <b>80%가 물</b>이에요. 먼저 롤러로 꾹 짜내고, 뜨거운 드럼에 감아 남은 물기를 말려요.</p>`,
       c:S=>{
         const d=dryCalc(S.press,S.dry);
         const tip=d.mPct<=10?"바삭하게 잘 마른 종이가 완성됐어요!":S.press<2?"먼저 압착 롤러로 물을 짜야 건조가 잘 돼요.":S.dry<5?"건조 드럼을 더 지나야 남은 물기가 마르겠어요.":"드럼만으로는 모자라요. 압착을 한 단 더 해 보세요.";
         return ctl(range("압착 롤러 (누르기)","press",S.press,0,3,1,S.press+"단","0단","3단")+range("건조 드럼 (말리기)","dry",S.dry,0,5,1,S.dry+"개","0개","5개"))+`<p>남은 수분 <b>${d.mPct}%</b>. ${tip}</p>`;
       },
       scene:S=>{
         const d=dryCalc(S.press,S.dry), ok=d.mPct<=10;
         const B=[
           // 왼쪽 압착 롤러 3쌍 + 건조부 받침대 + 종이 시트
           {id:"drtbl",x:-60,y:-20,z:0,w:160,d:40,h:24,tone:"dark thin"},
           {id:"sheet",x:-215,y:-24,z:26,w:315,d:48,h:6,tone:ok?"":"acc thin"},
           ...[0,1,2].flatMap(i=>[
             {id:`pb${i}`,x:-195+i*42,y:-26,z:0,w:24,d:52,h:24,...(i<S.press?WHEEL:{}),tone:i<S.press?"acc":"ghost"},
             {id:`pt${i}`,x:-195+i*42,y:-26,z:34,w:24,d:52,h:24,...(i<S.press?WHEEL:{}),tone:i<S.press?"acc":"ghost"}
           ]),
           // 가운데 건조 드럼 5개 (z 34~58)
           ...[0,1,2,3,4].map(i=>({id:`dr${i}`,x:-55+i*32,y:-26,z:34,w:24,d:52,h:24,...(i<S.dry?DRUM:{}),tone:i<S.dry?"sun":"ghost"})),
           // 오른쪽 두루마리 받침 + 두루마리 + 수분 막대
           {id:"rstd",x:114,y:-24,z:0,w:32,d:48,h:10,tone:"dark thin"},
           {id:"reel",x:108,y:-30,z:10,w:44,d:60,h:44,...WHEEL,tone:ok?"sun":""},
           {id:"mbar",x:172,y:-28,z:0,w:46,d:56,h:10+d.mPct*1.4,tone:ok?"sun":"acc",grow:1}
         ];
         return {B,
           L:[{id:"lp",x:-140,y:0,z:62,dy:-22,text:`압착 ${S.press}단`,tone:"mute"},
              {id:"ld",x:20,y:0,z:62,dy:-22,text:`건조 ${S.dry}개`,tone:"mute"},
              {id:"lm",x:195,y:0,z:10+d.mPct*1.4,dy:-22,text:`수분 ${d.mPct}%`,tone:ok?"sun":""}]};
       }},
      {n:"재활용",k:"직접 해보기",h:"재활용할수록 섬유가 짧아져요",legend:"1회당 섬유 길이 18% 감소를 가정한 예시 계산이에요.",
       b:`<p>폐지를 물에 불려 잉크를 빼면 다시 펄프가 돼요. 하지만 갈고 말릴 때마다 <b>섬유가 짧아져</b> 보통 5~7번쯤 쓸 수 있어요.</p>`,
       c:S=>{
         const r=recCalc(S.cyc);
         const use=S.cyc<=1?"복사용지나 책으로 쓸 만큼 튼튼해요.":S.cyc<=3?"신문지나 노트로 알맞아요.":S.cyc<=5?"골판지나 상자로 다시 태어나요.":"너무 짧아 계란판이나 새 펄프와 섞어 써요.";
         return ctl(range("재활용 횟수","cyc",S.cyc,0,7,1,S.cyc+"회","새 펄프","7회"))+`<p>섬유 <b>${r.len.toFixed(2)}mm</b> · 강도 <b>${r.str}%</b>. ${use}</p>`;
       },
       scene:S=>{
         const r=recCalc(S.cyc), flen=Math.max(26,Math.round(r.len/2.6*115));
         const B=[
           // 왼쪽 재활용 해리조
           {id:"rtank",x:-200,y:-42,z:0,w:92,d:84,h:76,...CYL,tone:"acc"},
           {id:"rtop",x:-186,y:-28,z:76,w:64,d:56,h:10,...CYL,tone:"sun thin"},
           // 가운데 확대 섬유판 (섬유 4가닥 길이가 실제로 줄어듦)
           {id:"fpad",x:-65,y:-65,z:0,w:155,d:130,h:10,tone:"thin"},
           ...[0,1,2,3].map(i=>({id:"fib"+i,x:-50+(125-flen)/2,y:-48+i*28,z:10,w:flen,d:12,h:8,tone:S.cyc>=6?"bad thin":"sun thin"})),
           // 오른쪽 종이 강도 막대
           {id:"sbar",x:126,y:-32,z:0,w:64,d:64,h:10+r.str*1.2,tone:S.cyc>=6?"bad":"acc",grow:1}
         ];
         return {B,
           W:[{p:[[-104,0,42],[-68,0,42]],tone:"acc",arrow:1}],
           L:[{id:"lrt",x:-154,y:0,z:90,dy:-22,text:"잉크 제거·풀기",tone:"mute"},
              {id:"lfb",x:12,y:70,z:0,dy:28,text:`섬유 ${r.len.toFixed(2)}mm`},
              {id:"lst",x:158,y:0,z:10+r.str*1.2,dy:-22,text:`강도 ${r.str}%`,tone:S.cyc>=6?"bad":"sun"}]};
       }}
    ]};
})();

/* ═════════ 5. 모래에서 유리까지 ═════════ */
const L5=(()=>{
  const MIXES=[
    {n:"모래만",melt:1700,ok:0,desc:"1,700°C까지 달궈야 해서 만들기 어려워요."},
    {n:"모래+소다회",melt:1450,ok:1,desc:"더 낮은 온도에서 녹지만 물에 녹는 ‘물유리’가 돼요."},
    {n:"셋 다 섞기",melt:1450,ok:2,desc:"석회석이 물에 안 녹게 지켜 줘 튼튼한 창유리가 돼요."}
  ];
  // 플로트 유리 두께 보존식: 자연 평형 두께 6mm ÷ 당기는 속도 배율
  const floatThick=spd=>6/spd;
  // 강화유리 응력 (급랭 세기 0~100% → 표면 압축 0~100MPa, 내부 인장 0~50MPa, 강도 1.0~4.5배)
  const tempCalc=air=>({comp:Math.round(air),tens:Math.round(air*.5),mult:1+(air/100)*3.5});
  const V_GL=[[-230,-110,0],[230,110,150]];
  return {id:"glass",title:"모래에서 유리까지",sub:"모래를 녹여 녹은 주석 위에 띄워 펴고, 강화유리가 잘게 깨지는 힘까지 봐요.",legend:EX_CALC,real:"실제로는",
    init:()=>({step:0,mix:2,pullSpd:1.0,rot:0,pos:0,airJet:80,gType:1,broken:0}),
    enter:S=>{ S.rot=0; S.pos=0; if(S.step===5) S.broken=0; },
    changed:(S,k)=>{ if(k==="gType") S.broken=0; },
    acts:{
      floatRun:(S,dt=.05)=>{ S.rot=(S.rot+dt*2.2*S.pullSpd)%(Math.PI*2); S.pos=(S.pos+dt*.22*S.pullSpd)%1; },
      hitGlass:S=>{ S.broken=1; },
      fixGlass:S=>{ S.broken=0; }
    },
    goals:[["모래·소다회·석회석의 역할",0],["1,500°C 용광로에서 녹이기",1],["녹은 주석 위 플로트 공법과 두께",2],["서냉로에서 천천히 식히는 이유",3],["강화유리의 압축·인장 응력과 파편",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const m=MIXES[S.mix]; return [["녹이는 온도","약 "+m.melt+"°C",1],["물에 견딤",m.ok===1?"녹음":"안 녹음",1],["판정",m.ok===2?"창유리 가능":"어려움",1]]; }
      if(s===1) return [["용광로","약 1,500°C",1],["상태","투명한 용융 유리",0]];
      if(s===2){ const th=floatThick(S.pullSpd); return [["당기는 속도",S.pullSpd.toFixed(2)+"×",1],["유리 두께",th.toFixed(1)+"mm",1],["주석 밀도","6.5 (유리 2.5)",0]]; }
      if(s===3) return [["입구→출구","600°C→50°C",0],["목적","내부 응력 제거",1]];
      if(s===4){ const t=tempCalc(S.airJet); return [["겉 압축",t.comp+"MPa",1],["속 인장",t.tens+"MPa",1],["충격 강도",t.mult.toFixed(1)+"배",1]]; }
      return [["종류",S.gType?"강화유리":"일반 유리",1],["상태",S.broken?(S.gType?"잘게 부서짐":"날카로운 큰 파편"):"멀쩡함",1]];
    },
    steps:[
      {n:"세 가지 재료",k:"직접 해보기",h:"두 재료를 섞으면 더 낮은 온도에서 녹아요",legend:EX,
       b:`<p>유리의 주재료는 모래(규사)지만, 모래만으로는 <b>1,700°C</b>까지 달궈야 녹아요. 그래서 <b>소다회</b>와 <b>석회석</b>을 섞어요.</p>`,
       c:S=>{
         const m=MIXES[S.mix];
         return ctl(picks("재료 조합","mix",MIXES.map(x=>x.n),S.mix))+`<p>녹이는 온도 <b>약 ${m.melt.toLocaleString("ko-KR")}°C</b>. ${m.desc}</p>`;
       },
       scene:S=>{
         const m=MIXES[S.mix], mh=Math.round((m.melt-1200)/500*110+20);
         const B=[
           {id:"hlegL",x:-214,y:-40,z:0,w:12,d:12,h:94,tone:"dark thin"},
           {id:"hlegR",x:-6,y:-40,z:0,w:12,d:12,h:94,tone:"dark thin"},
           {id:"hbar",x:-202,y:-40,z:82,w:196,d:12,h:12,tone:"dark thin"},
           funnel("h0",-215,-28,60,56,42,56,.4,{tone:"sun",face:"모래",fs:16}),
           funnel("h1",-135,-28,60,56,42,56,.4,{tone:S.mix>=1?"acc":"ghost",face:"소다",fs:16}),
           funnel("h2",-55,-28,60,56,42,56,.4,{tone:S.mix>=2?"":"ghost",face:"석회",fs:16}),
           ...conveyor("cvm",-220,-28,240,56,0),
           {id:"mp0",x:-197,y:-12,z:24,w:24,d:24,h:10,tone:"sun thin"},
           ...(S.mix>=1?[{id:"mp1",x:-117,y:-12,z:24,w:24,d:24,h:10,tone:"acc thin"}]:[]),
           ...(S.mix>=2?[{id:"mp2",x:-37,y:-12,z:24,w:24,d:24,h:10,tone:"thin"}]:[]),
           // 오른쪽 녹는점 + 결과 블록
           {id:"tbar",x:58,y:-45,z:0,w:60,d:50,h:mh,tone:m.melt>1500?"bad":"sun",grow:1},
           {id:"res",x:140,y:-45,z:0,w:72,d:62,h:48,tone:m.ok===2?"acc":m.ok===1?"bad":"ghost",face:m.ok===2?"창유리":m.ok===1?"물유리":"안 녹음",fs:16}
         ];
         return {B,
           L:[{id:"l0",x:-105,y:0,z:102,dy:-24,text:"원료 호퍼",tone:"mute"},
              {id:"lt",x:88,y:-20,z:mh,dy:-24,text:`약 ${m.melt}°C`,tone:m.melt>1500?"bad":"sun"}]};
       }},
      {n:"녹이기",k:"원리",h:"1,500°C 용광로에서 맑게 녹여요",legend:EX,
       b:`<p>세 재료를 섞어 <b>용광로</b>에 넣으면 약 1,500°C에서 녹아 걸쭉한 유리 물이 돼요. 기포가 다 빠져나가게 맑게 가라앉혀요.</p>`,
       r:`유리 공장 용광로는 불을 끄면 안의 유리가 굳어 망가지기 때문에 10년 넘게 24시간 돌려요.`,
       scene:()=>{
         const B=[
           ...conveyor("cvf",-225,-26,96,52,0),
           {id:"mixb",x:-195,y:-12,z:24,w:42,d:24,h:14,tone:"sun"},
           // 용광로 벽과 용융 유리 (z/y로 분리)
           {id:"fbase",x:-110,y:-55,z:0,w:210,d:110,h:34,tone:"dark",face:"용광로 1,500°C",fs:18},
           {id:"fwall",x:-110,y:-55,z:34,w:210,d:18,h:66,tone:"dark"},
           {id:"mlt",x:-96,y:-35,z:34,w:182,d:78,h:24,tone:"bad"},
           {id:"spl1",x:114,y:-22,z:0,w:14,d:44,h:20,tone:"dark thin"},
           {id:"spl2",x:172,y:-22,z:0,w:14,d:44,h:20,tone:"dark thin"},
           {id:"spbed",x:100,y:-28,z:20,w:96,d:56,h:10,tone:"dark thin"},
           {id:"spout",x:100,y:-24,z:30,w:96,d:48,h:14,tone:"sun"}
         ];
         return {B,
           W:[{p:[[-30,0,62],[-30,0,104]],tone:"sun",arrow:1,over:1},{p:[[30,0,62],[30,0,104]],tone:"sun",arrow:1,over:1}],
           L:[{id:"lml",x:-5,y:0,z:108,dy:-22,text:"기포 제거 · 청징",tone:"sun"},
              {id:"lsp",x:148,y:0,z:46,dy:-24,text:"녹은 유리 흘림"}]};
       }},
      {n:"주석 위에 띄우기",k:"직접 해보기",h:"녹은 주석 위에 띄워 거울처럼 펴요",legend:"유량 보존(두께 = 6mm ÷ 속도 배율) 실제 계산이에요.",
       b:`<p>녹은 유리(밀도 2.5)는 <b>녹은 주석(밀도 6.5)</b>보다 가벼워 둥둥 떠요. 중력으로 평평하게 펴지고, <b>당기는 속도</b>로 두께를 맞춰요.</p>`,
       c:S=>{
         const th=floatThick(S.pullSpd);
         return ctl(range("당기는 속도","pullSpd",S.pullSpd,.5,3,.25,S.pullSpd.toFixed(2)+"×","느리게","빠르게")+`<div style="height:8px"></div>`+playBtn("floatRun","라인 돌리기",16))+`<p>유리 두께 <b>${th.toFixed(1)}mm</b>. 2배 빨리 당기면 두께는 절반이 돼요.</p>`;
       },
       scene:S=>{
         const th=floatThick(S.pullSpd), gh=Math.max(6,Math.round(th*2.6));
         const B=[
           // 주석 욕조 바닥(z 0~26) + 녹은 주석(z 26~54) + 떠 있는 유리(z 54~54+gh)
           {id:"bath",x:-210,y:-52,z:0,w:250,d:104,h:26,tone:"dark",face:"주석 욕조",fs:16},
           {id:"tin",x:-198,y:-44,z:26,w:226,d:88,h:28,tone:"acc",face:"녹은 주석 (6.5)",fs:16},
           {id:"rib",x:-198,y:-34,z:54,w:226,d:68,h:gh,tone:"sun"},
           // 오른쪽 인출 롤러 받침 + 롤러 + 완성 판유리
           {id:"rtabL",x:56,y:-30,z:0,w:14,d:60,h:34,tone:"dark thin"},
           {id:"rtabR",x:164,y:-30,z:0,w:14,d:60,h:34,tone:"dark thin"},
           {id:"rtabB",x:70,y:-24,z:22,w:94,d:48,h:10,tone:"dark thin"},
           ...[0,1,2].map(i=>({id:"pr"+i,x:54+i*54,y:-34,z:34,w:18,d:68,h:18,...WHEEL,rot:-S.rot,tone:"thin"})),
           {id:"pgr",x:54,y:34,z:34,w:18,d:6,h:18,...GEAR(8),rot:-S.rot,tone:"sun thin"},
           {id:"outg",x:44,y:-34,z:54,w:168,d:68,h:gh,tone:"acc thin"}
         ];
         return {B,V:V_GL,
           L:[{id:"ltn",x:-85,y:0,z:56+gh,dy:-26,text:"주석 위에 뜬 유리",tone:"sun"},
              {id:"lth",x:135,y:0,z:56+gh,dy:-26,text:`두께 ${th.toFixed(1)}mm`}]};
       }},
      {n:"천천히 식히기",k:"원리",h:"천천히 식혀야 속의 긴장이 풀려요",legend:EX,
       b:`<p>유리를 급히 식히면 겉과 속이 줄어드는 속도가 달라 <b>당기는 힘(응력)</b>이 쌓여요. 긴 터널(<b>서냉로</b>)에서 천천히 식혀요.</p>`,
       r:`약 600°C에서 100°C 아래로 천천히 식혀야 자를 때 원치 않는 금이 가지 않아요.`,
       scene:()=>{
         const zones=[["600°C","bad"],["400°C","sun"],["200°C",""],["50°C","acc"]];
         const B=[
           ...conveyor("cvl",-220,-30,440,60,0),
           {id:"gl0",x:-210,y:-24,z:24,w:420,d:48,h:9,tone:"acc thin"},
           ...zones.map(([t,tn],i)=>({id:"zw"+i,x:-205+i*106,y:-48,z:0,w:94,d:14,h:88,tone:tn})),
           ...zones.map(([t,tn],i)=>({id:"zn"+i,x:-205+i*106,y:-34,z:42,w:94,d:68,h:46,tone:tn,face:t,fs:19}))
         ];
         return {B,
           W:[{p:[[-190,0,98],[190,0,98]],tone:"acc",arrow:1,over:1}],
           L:[{id:"lan",x:0,y:0,z:102,dy:-22,text:"서냉로 (천천히 식히기)"}]};
       }},
      {n:"강화유리 만들기",k:"직접 해보기",h:"일부러 겉만 급랭해 압축 힘을 가둬요",legend:"실제 강화유리 응력 비율(겉 압축 ≈ 2×속 인장) 모델이에요. 아래쪽 찬바람은 뺐어요.",
       b:`<p>강화유리는 650°C로 다시 달군 뒤 겉만 찬바람으로 급랭해요. 겉은 <b>누르는 힘(압축)</b>, 속은 <b>당기는 힘(인장)</b>이 맞서요.</p>`,
       c:S=>{
         const t=tempCalc(S.airJet);
         return ctl(range("찬바람 세기","airJet",S.airJet,0,100,10,S.airJet+"%","천천히 (0%)","급랭 (100%)"))+`<p>겉 압축 <b>${t.comp}MPa</b> · 속 인장 <b>${t.tens}MPa</b> · 강도 <b>${t.mult.toFixed(1)}배</b>.</p>`;
       },
       scene:S=>{
         const t=tempCalc(S.airJet), strong=S.airJet>=70;
         const B=[
           // 유리 단면 3층 (z 0~30 아래 압축, 30~64 속 인장, 64~94 위 압축)
           {id:"gbot",x:-190,y:-36,z:0,w:230,d:72,h:30,tone:S.airJet>0?"acc":"thin",face:"겉 (압축)",fs:15},
           {id:"gmid",x:-190,y:-36,z:30,w:230,d:72,h:34,tone:S.airJet>=40?"bad":S.airJet>0?"sun":"",face:"속 (인장)",fs:16},
           {id:"gtop",x:-190,y:-36,z:64,w:230,d:72,h:30,tone:S.airJet>0?"acc":"thin",face:"겉 (압축)",fs:15},
           // 위쪽 찬바람 노즐 2개 + 헤더 바 + 뒤쪽 기둥
           {id:"airs",x:-81,y:-48,z:0,w:16,d:12,h:168,tone:"dark thin"},
           {id:"aira",x:-81,y:-36,z:154,w:16,d:12,h:14,tone:"dark thin"},
           {id:"airb",x:-155,y:-24,z:154,w:164,d:48,h:14,tone:"dark thin"},
           funnel("nz0",-145,-20,44,40,126,28,.4,{tone:"acc"}),
           funnel("nz1",-45,-20,44,40,126,28,.4,{tone:"acc"}),
           // 오른쪽 충격 강도 막대
           {id:"strb",x:100,y:-34,z:0,w:72,d:68,h:Math.round(t.mult*32),tone:strong?"sun":"acc",grow:1}
         ];
         const W=[];
         if(S.airJet>0){
           W.push({p:[[-123,0,124],[-123,0,96]],tone:"acc",arrow:1,over:1},{p:[[-23,0,124],[-23,0,96]],tone:"acc",arrow:1,over:1});
           // 내부 인장 화살표 (글자 양옆에서 바깥으로 당김)
           W.push({p:[[-128,40,47],[-182,40,47]],tone:"bad",arrow:1,over:1},{p:[[-22,40,47],[32,40,47]],tone:"bad",arrow:1,over:1});
         }
         return {B,W,
           L:[{id:"lnz",x:-73,y:0,z:172,dy:-22,text:`찬바람 ${S.airJet}%`,tone:"mute"},
              {id:"lst",x:136,y:0,z:Math.round(t.mult*32),dy:-22,text:`강도 ${t.mult.toFixed(1)}배`,tone:strong?"sun":""}]};
       }},
      {n:"왜 잘게 깨질까",k:"직접 해보기",h:"속의 당기는 힘이 한꺼번에 풀려요",legend:EX,
       b:`<p>강화유리도 금이 속의 <b>인장층</b>에 닿으면 갇힌 힘이 한꺼번에 풀려요. 그래서 날카로운 칼날 대신 <b>잘고 뭉툭한 알갱이</b>로 부서져요.</p>`,
       c:S=>{
         const msg=!S.broken?"유리 종류를 고르고 모서리에 충격을 줘 보세요.":S.gType?"갇혀 있던 인장 에너지가 터지며 잘고 뭉툭한 알갱이로 부서졌어요!":"내부 응력이 없어 금이 길게 뻗으며 크고 날카로운 조각으로 깨졌어요.";
         return ctl(picks("유리 종류","gType",["일반 유리","강화유리"],S.gType)+`<div style="height:8px"></div>`+(S.broken?act("fixGlass","새 유리 놓기",1):act("hitGlass","모서리에 충격 주기")))+`<p>${msg}</p>`;
       },
       scene:S=>{
         const B=[
           {id:"ttray",x:-156,y:-76,z:0,w:312,d:152,h:8,tone:"thin"},
           {id:"supL",x:-146,y:-65,z:8,w:24,d:130,h:16,tone:"dark thin"},
           {id:"supR",x:122,y:-65,z:8,w:24,d:130,h:16,tone:"dark thin"}
         ];
         if(!S.broken){
           B.push({id:"pane",x:-136,y:-60,z:24,w:272,d:120,h:16,tone:S.gType?"acc":"",top:S.gType?"강화유리":"일반 유리",ts:22});
           B.push({id:"hamh",x:-134,y:-16,z:76,w:24,d:32,h:34,tone:"sun"});
           B.push({id:"haml",x:-208,y:-6,z:88,w:74,d:12,h:11,tone:"dark thin"});
         } else if(!S.gType){
           // 일반 유리: 4개의 크고 날카로운 삼각형 파편 (트레이 위에 떨어짐)
           B.push(
             prism("sh0",[[-116,-64],[-8,-64],[-116,-6]],{axis:"z",z:8,t:12,tone:"bad"}),
             prism("sh1",[[8,-64],[116,-64],[116,-6]],{axis:"z",z:8,t:12,tone:"bad"}),
             prism("sh2",[[-116,6],[-8,6],[-116,64]],{axis:"z",z:8,t:12,tone:"bad"}),
             prism("sh3",[[8,6],[116,6],[116,64]],{axis:"z",z:8,t:12,tone:"bad"})
           );
         } else {
           // 강화유리: 4×4=16개의 잘고 뭉툭한 작은 알갱이 (트레이 위에 떨어짐)
           for(let i=0;i<4;i++) for(let j=0;j<4;j++)
             B.push({id:`pb${i}_${j}`,x:-108+i*58,y:-58+j*32,z:8,w:40,d:22,h:12,tone:"sun thin"});
         }
         return {B,
           W:S.broken?[{p:[[-20,0,34],[-90,0,34]],tone:S.gType?"sun":"bad",arrow:1,over:1},{p:[[20,0,34],[90,0,34]],tone:S.gType?"sun":"bad",arrow:1,over:1}]:[{p:[[-122,0,74],[-122,0,42]],tone:"sun",arrow:1,over:1}],
           L:[{id:"lsh",x:S.broken?0:-122,y:0,z:S.broken?44:114,dy:-24,text:!S.broken?"모서리 충격 대기":S.gType?"잘고 뭉툭한 알갱이":"크고 날카로운 파편",tone:S.broken?(S.gType?"sun":"bad"):"mute"}]};
       }}
    ]};
})();

startApp("factory",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
