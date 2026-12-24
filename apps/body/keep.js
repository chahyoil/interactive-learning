/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
const NOTE="원리를 배우는 단순한 그림이에요. 진단이나 치료에는 쓸 수 없어요.";

/* ═════════ 1. 심장과 피의 길 ═════════ */
const L1=(()=>{
  const PHASES=[
    {n:"심방 수축",t:.14,msg:"심방이 줄며 이미 열려 있던 방실 판막으로 피를 더 밀어 넣어요."},
    {n:"심실 수축",t:.52,msg:"심실이 힘을 주면 방실 판막이 먼저 닫혀요. 이어서 출구 판막이 열리고 피가 나가며 심실이 작아져요."},
    {n:"쉬기",t:.82,msg:"네 방이 풀리며 정맥에서 새 피가 채워져요."}
  ];
  const phaseOf=t=>t<.28?0:t<.64?1:2;
  const avOpen=t=>t<.28||t>=.68, slOpen=t=>t>=.32&&t<.64;
  const LOOPS=[
    {n:"둘 다 보기",msg:"오른쪽 심실이 폐로, 왼쪽 심실이 온몸으로 피를 보내 두 바퀴가 이어져요."},
    {n:"폐순환",msg:"우심실 → 폐동맥 → 폐(산소 채움) → 폐정맥 → 좌심방으로 돌아오는 짧은 길이에요."},
    {n:"온몸순환",msg:"좌심실 → 대동맥 → 온몸(산소 전달) → 대정맥 → 우심방으로 돌아오는 긴 길이에요."}
  ];

  // 하트 모양 바깥 윤곽(뒤쪽 장식판, y=-54..-40로 방들과 겹치지 않음)
  const heartBack=(cx=0,cz=96,sx=1,sz=1)=>{
    const pts=[];
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2;
      const hx=16*Math.pow(Math.sin(a),3);
      const hz=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
      pts.push([cx+hx*8.8*sx, cz+hz*6.8*sz]);
    }
    return prism("hback",pts,{axis:"y",y:-54,t:14,tone:"ghost"});
  };

  // 네 방과 판막 (t: 0~1 박동 위상, anim: 움직임 여부)
  function heartScene(t,anim){
    const aSq=anim&&t<.28?Math.sin(t/.28*Math.PI):0;
    // 심실은 피를 내보내는 동안 작아지고, 쉬는 동안 다시 채워져요.
    const out=t>=.32&&t<.64;
    const vSq=!anim||t<.32?0:out?Math.sin((t-.32)/.32*Math.PI/2):t<.68?1:(1-t)/.32;
    const aH=72-aSq*14, aW=106-aSq*8;
    const vH=74-vSq*16, vW=106-vSq*10;
    const avRot=anim&&(t<.28||t>=.68)?.24+aSq*.34:0;
    const slRot=anim&&out?.65*Math.min(1,(t-.32)/.05,(.64-t)/.05):0;

    const B=[
      heartBack(0,100,1.06,1.02),
      {id:"sep",x:-10,y:-28,z:8,w:20,d:56,h:174,tone:"dark"},
      {id:"ra",x:-12-aW,y:-28,z:108+(72-aH)/2,w:aW,d:56,h:aH,face:"우심방",fs:18},
      {id:"rv",x:-12-vW,y:-28,z:10+(74-vH)/2,w:vW,d:56,h:vH,face:"우심실",fs:18,tone:"dark"},
      {id:"la",x:12,y:-28,z:108+(72-aH)/2,w:aW,d:56,h:aH,face:"좌심방",fs:18,tone:"acc"},
      {id:"lv",x:12,y:-28,z:10+(74-vH)/2,w:vW,d:56,h:vH,face:"좌심실",fs:18,tone:"acc"},
      // 방실 판막 (심방과 심실 사이 z: 88..100)
      {id:"av_r",x:-86,y:-14,z:91,w:44,d:28,h:9,tone:"sun",axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:-avRot},
      {id:"av_l",x:42,y:-14,z:91,w:44,d:28,h:9,tone:"sun",axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:avRot},
      // 위쪽 큰 혈관 기둥 (폐동맥, 대동맥) z: 186..216
      {id:"pa_t",x:-82,y:-18,z:186,w:36,d:36,h:30,...CYL,tone:"dark"},
      {id:"ao_t",x:46,y:-18,z:186,w:36,d:36,h:30,...CYL,tone:"acc"}
    ];
    if(anim){
      // 출구 반월판 (위쪽 혈관 입구 위 z: 217..225에 장착)
      B.push(
        {id:"sl_r",x:-82,y:-14,z:217,w:36,d:28,h:8,tone:"sun",axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:-slRot},
        {id:"sl_l",x:46,y:-14,z:217,w:36,d:28,h:8,tone:"sun",axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:slRot}
      );
      // 뿜어져 나오는 혈액 펄스 (심실 수축 때만 솟아오름)
      const pulse=out?(t-.32)/.32:0;
      if(pulse>0){
        const pz=230+pulse*26;
        B.push(
          {id:"dr_r",x:-73,y:-9,z:pz,w:18,d:18,h:14,...CYL,tone:"dark thin"},
          {id:"dr_l",x:55,y:-9,z:pz,w:18,d:18,h:14,...CYL,tone:"acc thin"}
        );
      }
    }
    return B;
  }

  return {
    id:"heart",title:"심장과 피의 길",sub:"심장이 피를 밀어내고 두 바퀴 순환을 도는 원리를 따라가요.",
    legend:NOTE,real:"실제로는",
    init:()=>({step:0,t:.14,phase:0,loop:0,hr:70,sv:70,rad:100}),
    enter:S=>{ if(S.step===1){ S.t=PHASES[0].t; S.phase=0; } },
    changed:(S,k)=>{ if(k==="phase"){ S.t=PHASES[S.phase].t; } },
    acts:{
      beat:(S,dt=0.05)=>{ S.t=(S.t+dt*.55)%1; S.phase=phaseOf(S.t); }
    },
    goals:[["심장의 네 방과 벽",0],["판막과 박동 순서",1],["폐순환과 온몸순환",2],["심박출량 계산",3],["혈관 굵기와 흐름",5]],
    hud:S=>{
      const s=S.step;
      if(s===1) return [["박동 단계",PHASES[phaseOf(S.t)].n,1],["방실 판막",avOpen(S.t)?"열림":"닫힘",1],["출구 판막",slOpen(S.t)?"열림":"닫힘",0]];
      if(s===2) return [["고른 길",LOOPS[S.loop].n,1],["산소 채우는 곳","폐",0]];
      if(s===3){ const hr=Math.round(S.hr), sv=Math.round(S.sv), co=hr*sv/1000; return [["심박수",hr+"회/분",0],["1회 박출량",sv+" mL",0],["심박출량",(Math.round(hr*sv/100)/10).toFixed(1)+" L/분",1]]; }
      if(s===5){ const rad=Math.round(S.rad), r=rad/100, fl=Math.pow(r,4); return [["반지름",rad+"%",0],["흐름",Math.round(fl*100)+"%",1],["저항",(1/fl).toFixed(1)+"배",0]]; }
      return [["심장 방","4개",0],["순환 고리","2바퀴",0]];
    },
    steps:[
      {n:"네 개의 방",k:"개념",h:"심장은 네 방으로 된 펌프예요",
       b:`<p>심장은 위쪽 <b>심방</b> 둘과 아래쪽 <b>심실</b> 둘로 나뉘어요. 심방은 피를 받아들이고, 심실은 밖으로 힘차게 밀어내요.</p><p>가운데 두꺼운 벽 덕분에 양쪽 피가 섞이지 않아요.</p>`,
       r:`몸 주인 기준으로 불러서, 그림의 왼쪽이 우심방·우심실이에요. 위로 솟은 두 혈관은 심실에서 올라온 폐동맥(왼쪽)과 대동맥(오른쪽)이에요.`,
       scene:()=>({
         B:heartScene(.14,false),
         L:[
           {id:"lo2",x:-125,y:0,z:196,dy:-26,text:"산소 적은 피",tone:"mute"},
           {id:"ho2",x:108,y:-20,z:232,dy:-26,text:"산소 많은 피",tone:"sun"}
         ],
         V:[[-165,-60,0],[175,60,255]]
       })},
      {n:"박동과 판막",k:"직접 해보기",h:"판막이 역류를 막아요",
       b:`<p>심방이 먼저 줄고, 이어서 심실이 줄어요. <b>판막</b>은 한쪽으로만 열리는 문이에요.</p>`,
       c:S=>ctl(playBtn("beat","박동 재생",16)+`<div style="height:8px"></div>`+picks("박동 순간 고르기","phase",PHASES.map(p=>p.n),phaseOf(S.t)))+`<p>${PHASES[phaseOf(S.t)].msg}</p>`,
       scene:S=>{
         return {
           B:heartScene(S.t,true),
           L:[
             {id:"l_av",x:-66,y:60,z:0,dy:34,text:avOpen(S.t)?"방실판막 열림":"방실판막 닫힘",tone:avOpen(S.t)?"sun":"mute"},
             {id:"l_sl",x:142,y:-20,z:250,dy:-26,text:slOpen(S.t)?"출구판막 열림":"출구판막 닫힘",tone:slOpen(S.t)?"sun":"mute"}
           ],
           V:[[-170,-60,0],[200,80,278]]
         };
       }},
      {n:"두 바퀴 길",k:"직접 해보기",h:"피는 폐와 온몸으로 두 바퀴 돌아요",
       b:`<p>피는 <b>폐순환</b>에서 산소를 채워 돌아오고, <b>온몸순환</b>에서 몸 구석구석에 산소를 나눠 주고 다시 심장으로 와요.</p>`,
       c:S=>ctl(picks("어느 순환을 따라갈까요?","loop",LOOPS.map(l=>l.n),S.loop))+`<p>${LOOPS[S.loop].msg}</p>`,
       scene:S=>{
         const pOn=S.loop!==2, sOn=S.loop!==1;
         const B=[
           {id:"lung_l",x:-108,y:-185,z:54,w:92,d:50,h:76,...CYL,tone:pOn?"sun":""},
           {id:"lung_r",x:16,y:-185,z:54,w:92,d:50,h:76,...CYL,tone:pOn?"sun":""},
           {id:"sep",x:-6,y:-24,z:42,w:12,d:48,h:98,tone:"dark"},
           {id:"ra",x:-74,y:-24,z:92,w:66,d:48,h:46,face:"우방",fs:17},
           {id:"rv",x:-74,y:-24,z:42,w:66,d:48,h:46,face:"우실",fs:17,tone:"dark"},
           {id:"la",x:8,y:-24,z:92,w:66,d:48,h:46,face:"좌방",fs:17,tone:"acc"},
           {id:"lv",x:8,y:-24,z:42,w:66,d:48,h:46,face:"좌실",fs:17,tone:"acc"},
           // 앞쪽 온몸 블록: 낮고 앞면 글자만 사용 (이름표와 안 겹침)
           {id:"body",x:-90,y:128,z:0,w:180,d:56,h:34,face:"온몸",fs:18,tone:sOn?"sun":""}
         ];
         const W=[
           {p:[[-78,0,64],[-158,0,64],[-158,-160,92],[-112,-160,92]],tone:pOn?"solid thick":"mute",arrow:1},
           {p:[[112,-160,92],[158,-160,92],[158,0,115],[78,0,115]],tone:pOn?"acc thick":"mute",arrow:1},
           {p:[[78,0,64],[165,0,64],[165,156,16],[94,156,16]],tone:sOn?"acc thick":"mute",arrow:1},
           {p:[[-94,156,16],[-165,156,16],[-165,0,115],[-78,0,115]],tone:sOn?"solid thick":"mute",arrow:1}
         ];
         const L=[
           {id:"lp",x:0,y:-160,z:134,dy:-26,text:"폐 (산소 채움)",tone:pOn?"sun":"mute"},
           {id:"lh",x:0,y:0,z:146,dy:-26,text:"심장"},
           {id:"lb",x:0,y:210,z:0,dy:30,text:"온몸 (산소 전달)",tone:sOn?"sun":"mute"}
         ];
         return {B,W,L,V:[[-180,-190,0],[180,220,165]]};
       }},
      {n:"심박출량",k:"직접 해보기",h:"심박출량을 계산해요",
       b:`<p><b>심박출량</b>은 심박수에 1회 박출량을 곱한 값이에요.</p>`,
       c:S=>{
         const hr=Math.round(S.hr), sv=Math.round(S.sv), co=hr*sv/1000;
         return ctl(
           range("심박수","hr",hr,50,180,5,`${hr}회/분`,"쉴 때","달릴 때")+
           range("한 번에 내보내는 양","sv",sv,50,120,5,`${sv} mL`,"적게","많이")
         )+`<p><b>${hr}회/분 × ${sv} mL ≈ ${(Math.round(hr*sv/100)/10).toFixed(1)} L/분</b>. ${co>=12?"격렬한 운동 수준이에요.":co>=7?"가볍게 움직일 때 수준이에요.":"어른은 쉴 때 보통 약 5 L예요."}</p>`;
       },
       scene:S=>{
         const hr=Math.round(S.hr), sv=Math.round(S.sv), co=hr*sv/1000;
         const svH=Math.max(18,Math.round((sv/120)*116));
         const hrH=Math.max(20,Math.round((hr/180)*136));
         const coH=Math.max(14,Math.min(182,Math.round((co/21.6)*182)));
         const B=[
           {id:"sv_f",x:-205,y:-30,z:0,w:62,d:62,h:svH,...CYL,tone:"acc"},
           ...(120-svH>6?[{id:"sv_g",x:-205,y:-30,z:svH,w:62,d:62,h:120-svH,...CYL,tone:"ghost"}]:[]),
           {id:"hr_b",x:-32,y:-30,z:0,w:64,d:64,h:hrH,...CYL,tone:"sun"},
           {id:"co_f",x:142,y:-38,z:0,w:76,d:76,h:coH,...CYL,tone:"acc"},
           ...(186-coH>6?[{id:"co_g",x:142,y:-38,z:coH,w:76,d:76,h:186-coH,...CYL,tone:"ghost"}]:[])
         ];
         return {
           B,
           W:[
             {p:[[-136,0,20],[-40,0,20]],tone:"solid",arrow:1},
             {p:[[40,0,20],[134,0,20]],tone:"acc",arrow:1}
           ],
           L:[
             {id:"l_sv",x:-174,y:0,z:128,dy:-24,text:`1회 ${sv}mL`},
             {id:"l_hr",x:0,y:0,z:hrH+10,dy:-26,text:`× ${hr}회`,tone:"sun"},
             {id:"l_co",x:180,y:0,z:194,dy:-24,text:`= ${(Math.round(hr*sv/100)/10).toFixed(1)}L/분`}
           ],
           V:[[-215,-50,0],[225,50,220]]
         };
       }},
      {n:"세 가지 혈관",k:"개념",h:"혈관은 역할마다 벽과 굵기가 달라요",
       b:`<p><b>동맥</b>은 높은 압력을 버티려 벽이 두꺼워요. <b>모세혈관</b>은 아주 가늘고 얇아 산소를 건네줘요. 팔다리의 많은 <b>정맥</b>에는 피가 거꾸로 흐르지 않게 막는 판막이 있어요.</p>`,
       r:`몸속 혈관을 모두 한 줄로 이으면 1만 km 안팎으로 추정해요. 그 대부분이 모세혈관이에요.`,
       scene:()=>({
         B:[
           {id:"art_o",x:-205,y:-48,z:18,w:96,d:50,h:96,...WHEEL,tone:"acc"},
           {id:"art_i",x:-179,y:4,z:44,w:44,d:8,h:44,...WHEEL,tone:"dark thin"},
           {id:"cap0",x:-36,y:-48,z:78,w:24,d:58,h:24,...WHEEL,tone:"sun thin"},
           {id:"cap1",x:10,y:-48,z:52,w:24,d:58,h:24,...WHEEL,tone:"sun thin"},
           {id:"cap2",x:-26,y:-48,z:24,w:24,d:58,h:24,...WHEEL,tone:"sun thin"},
           {id:"vei_o",x:108,y:-48,z:14,w:104,d:50,h:104,...WHEEL,tone:""},
           {id:"vei_i",x:120,y:4,z:26,w:80,d:8,h:80,...WHEEL,tone:"dark thin"},
           // 정맥 판막 두 짝: y 슬라이스 분리(13..18, 19..24)로 3D 겹침 없음
           rod("vei_v1",[134,54],[158,76],{y:13,t:5,width:8,tone:"sun thin"}),
           rod("vei_v2",[186,54],[162,76],{y:19,t:5,width:8,tone:"sun thin"})
         ],
         L:[
           {id:"la",x:-157,y:-15,z:120,dy:-24,text:"동맥 · 두꺼운 벽"},
           {id:"lc",x:-2,y:-15,z:112,dy:-24,text:"모세혈관 · 가늘어요",tone:"sun"},
           {id:"lv",x:160,y:-15,z:124,dy:-24,text:"정맥 · 판막 있음"}
         ],
         V:[[-215,-55,0],[220,30,155]]
       })},
      {n:"굵기와 흐름",k:"직접 해보기",h:"굵기와 흐름의 관계",
       b:`<p>관 양 끝의 압력 차이와 길이, 액체의 끈끈함이 같고 고르게 흐른다면 흐름은 반지름의 <b>네제곱</b>에 비례해요. 반지름이 반이면 흐름은 <b>16분의 1</b>이 돼요.</p>`,
       c:S=>{
         const rad=Math.round(S.rad), r=rad/100, fl=Math.pow(r,4), res=1/fl;
         return ctl(range("혈관 반지름","rad",rad,50,120,5,`${rad}%`,"좁아짐(50%)","넓어짐(120%)"))+
           `<p>반지름 <b>${rad}%</b> → 흐름 <b>${Math.round(fl*100)}%</b> (저항 ${res.toFixed(1)}배). ${rad<=60?"절반이면 16분의 1이에요.":rad>=110?"조금 넓어져도 크게 늘어요.":"50%까지 줄여 보세요."}</p>`;
       },
       scene:S=>{
         const rad=Math.round(S.rad), r=rad/100, fl=Math.pow(r,4);
         const inD=Math.round(72*r), off=(104-inD)/2;
         const refH=84, curH=Math.max(6,Math.min(184,Math.round(refH*fl)));
         return {
           B:[
             {id:"vs_o",x:-212,y:-46,z:16,w:104,d:52,h:104,...WHEEL,tone:"acc"},
             {id:"vs_i",x:-212+off,y:8,z:16+off,w:inD,d:10,h:inD,...WHEEL,tone:rad<70?"bad thin":"dark thin"},
             {id:"fl_ref",x:-12,y:-34,z:0,w:64,d:64,h:refH,...CYL,tone:"ghost"},
             {id:"fl_cur",x:132,y:-34,z:0,w:64,d:64,h:curH,...CYL,tone:rad<70?"bad":rad>105?"sun":"acc"}
           ],
           W:[{p:[[-100,0,68],[-20,0,68]],tone:rad<70?"bad":"acc",arrow:1}],
           L:[
             {id:"lr",x:-160,y:-15,z:126,dy:-24,text:`반지름 ${rad}%`},
             {id:"lref",x:20,y:50,z:0,dy:28,text:"기준 100%",tone:"mute"},
             {id:"lfl",x:164,y:0,z:curH+10,dy:-24,text:`흐름 ${Math.round(fl*100)}%`,tone:rad<70?"bad":"sun"}
           ],
           V:[[-220,-55,0],[208,75,212]]
         };
       }}
    ]
  };
})();

/* ═════════ 2. 음식이 지나가는 길 ═════════ */
const L2=(()=>{
  const ORG=[
    {n:"입",dur:"약 30초",hrs:.01,desc:"이로 잘게 부수고 침의 소화 효소로 녹말 분해를 시작해요."},
    {n:"식도",dur:"약 10초",hrs:.003,desc:"관의 근육이 차례로 조이며 음식을 위로 밀어 내려요."},
    {n:"위",dur:"약 3시간",hrs:3,desc:"위산과 효소로 단백질을 부수고 죽처럼 고르게 섞어요."},
    {n:"작은창자",dur:"약 5시간",hrs:5,desc:"영양소를 가장 작게 쪼개고 대부분을 벽으로 흡수해요."},
    {n:"큰창자",dur:"약 24시간",hrs:24,desc:"남은 물과 무기질을 흡수하고 찌꺼기를 대변으로 모아요."}
  ];
  const NUT=[
    {n:"탄수화물",piece:"단당류",where:"작은창자 → 모세혈관",to:0,how:"입에서 녹말이 쪼개지기 시작해요. 작은창자에서 포도당 같은 단당류가 되어 융털 속 모세혈관으로 흡수돼요."},
    {n:"단백질",piece:"아미노산",where:"작은창자 → 모세혈관",to:0,how:"위에서 짧은 조각이 되고 작은창자에서 더 잘게 쪼개져요. 주로 아미노산으로 모세혈관에 들어가요."},
    {n:"지방",piece:"유미입자",where:"작은창자 → 암죽관",to:1,how:"잘게 쪼개진 지방은 대부분 작은창자 세포에서 다시 합쳐져요. 유미입자라는 꾸러미에 담겨 융털 속 림프관인 암죽관으로 들어가요."},
    {n:"물",piece:"물 분자",where:"작은창자·큰창자",to:2,how:"작은창자에서 대부분 흡수되고, 나머지가 큰창자 벽에서 마저 흡수돼요."}
  ];

  const stomach=(x0,z0,y0,tone)=>prism("stom",[
    [x0+18,z0+72],[x0+46,z0+72],[x0+46,z0+44],[x0+74,z0+38],
    [x0+76,z0+10],[x0+42,z0],[x0+4,z0+14],[x0,z0+46]
  ],{axis:"y",y:y0,t:44,tone});

  function tract(sel){
    const hi=i=>sel===i?"sun":i===2?"acc":i===4?"dark":"";
    const B=[
      {id:"mouth",x:-200,y:-35,z:112,w:62,d:46,h:40,face:"입",fs:19,tone:hi(0),hit:["org",0]},
      {id:"esoph",x:-120,y:-26,z:68,w:26,d:26,h:74,...CYL,tone:hi(1),hit:["org",1]},
      {...stomach(-76,36,-34,hi(2)),hit:["org",2]},
      // 구불구불 접힌 작은창자 고리
      {id:"sm0",x:30,y:2,z:36,w:64,d:26,h:14,tone:hi(3),hit:["org",3]},
      {id:"sm_r",x:94,y:2,z:18,w:14,d:26,h:32,tone:hi(3),hit:["org",3]},
      {id:"sm1",x:30,y:2,z:18,w:62,d:26,h:14,tone:hi(3),hit:["org",3]},
      {id:"sm_l",x:16,y:2,z:0,w:14,d:26,h:32,tone:hi(3),hit:["org",3]},
      {id:"sm2",x:30,y:2,z:0,w:64,d:26,h:14,tone:hi(3),hit:["org",3]},
      // 아치 모양 큰창자
      {id:"lg0",x:126,y:12,z:0,w:24,d:34,h:66,tone:hi(4),hit:["org",4]},
      {id:"lg1",x:150,y:12,z:42,w:32,d:34,h:24,tone:hi(4),hit:["org",4]},
      {id:"lg2",x:182,y:12,z:0,w:24,d:34,h:66,tone:hi(4),hit:["org",4]}
    ];
    const W=[
      {p:[[-136,-12,132],[-122,-13,132]],tone:"solid",arrow:1,over:1},
      {p:[[-94,-13,86],[-78,-12,86]],tone:"solid",arrow:1,over:1},
      {p:[[2,-10,48],[28,15,44]],tone:"solid",arrow:1,over:1},
      {p:[[96,15,8],[124,28,12]],tone:"solid",arrow:1,over:1}
    ];
    return {B,W};
  }

  function atHour(hr){
    if(hr<=0) return {idx:0,bx:-183,nut:0,wat:0,name:"입·식도"};
    if(hr<=3) return {idx:2,bx:-92+(hr/3)*44,nut:Math.round((hr/3)*5),wat:Math.round((hr/3)*5),name:"위"};
    if(hr<=8){ const f=(hr-3)/5; return {idx:3,bx:-18+f*76,nut:Math.round(5+f*90),wat:Math.round(5+f*75),name:"작은창자"}; }
    const f=Math.min(1,(hr-8)/24);
    return {idx:4,bx:90+f*100,nut:Math.round(95+f*5),wat:Math.round(80+f*18),name:"큰창자"};
  }

  // 융털 겉넓이 실제 기하 계산: 10×10 바닥(넓이 100) + N개 원기둥(반지름 0.7, 높이 h) 옆넓이
  const villiMult=(n,h)=>1+(n*n*2*Math.PI*0.7*h)/100;
  const fmtH=h=>Number.isInteger(h)?String(h):h.toFixed(1);

  return {
    id:"digestion",title:"음식이 지나가는 길",sub:"음식이 32시간 동안 몸속을 지나며 영양소로 흡수되는 길이에요.",
    legend:NOTE,real:"실제로는",
    init:()=>({step:0,org:2,hr:2,vn:3,vh:4,nut:0}),
    enter:S=>{ if(S.step===2){ S.hr=2; } },
    acts:{
      digest:(S,dt=0.05)=>{ S.hr=Math.min(32,+(S.hr+dt*4.5).toFixed(1)); if(S.hr>=32) return false; }
    },
    goals:[["소화관의 다섯 정거장",0],["기관마다 걸리는 시간",1],["시간에 따른 이동과 흡수",2],["융털이 겉넓이를 늘리는 이유",4],["영양소별 흡수 경로",5]],
    hud:S=>{
      const s=S.step;
      if(s===1) return [["고른 기관",ORG[S.org].n,1],["머무는 시간",ORG[S.org].dur,1]];
      if(s===2){ const a=atHour(S.hr); return [["지난 시간",fmtH(S.hr)+"시간",0],["현재 위치",a.name,1],["흡수 진행도",a.nut+"%",0]]; }
      if(s===4){ const vn=Math.round(S.vn), vh=Math.round(S.vh), m=villiMult(vn,vh); return [["융털 수",vn*vn+"개",0],["융털 높이",vh+"칸",0],["겉넓이 배수",m.toFixed(1)+"배",1]]; }
      if(s===5) return [["영양소",NUT[S.nut].n,0],["흡수 경로",NUT[S.nut].where,1]];
      return [["소화관 구간","5곳",0],["전체 시간","약 24~36시간",0]];
    },
    steps:[
      {n:"다섯 정거장",k:"개념",h:"음식은 긴 관을 따라 몸속을 지나가요",
       b:`<p>음식은 <b>입→식도→위→작은창자→큰창자</b> 순서로 지나가요. 이 길은 모두 이어진 하나의 긴 관이에요.</p><p>지나가는 동안 잘게 부수고 녹여 영양소를 뽑아내요.</p>`,
       r:`어른의 소화관은 입에서 항문까지 펼치면 약 7~9 m에 달해요.`,
       scene:()=>{
         const t=tract(-1);
         return {
           ...t,
           L:[
             {id:"l0",x:-145,y:-15,z:162,dy:-24,text:"입·식도"},
             {id:"l2",x:-38,y:-12,z:114,dy:-24,text:"위",tone:"sun"},
             {id:"l3",x:62,y:78,z:0,dy:28,text:"작은창자"},
             {id:"l4",x:166,y:29,z:84,dy:-24,text:"큰창자"}
           ],
           V:[[-210,-50,0],[215,105,190]]
         };
       }},
      {n:"걸리는 시간",k:"직접 해보기",h:"구간마다 머무는 시간이 크게 달라요",
       b:`<p>식도는 몇 초 만에 지나가지만, 위와 작은창자는 몇 시간, 큰창자는 하루 가까이 머물러요. 구간을 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("어느 구간을 볼까요?","org",ORG.map(o=>o.n),S.org))+`<p><b>${ORG[S.org].n}</b> (${ORG[S.org].dur}): ${ORG[S.org].desc}</p>`,
       scene:S=>{
         const t=tract(S.org);
         const bPos=[[-169,-12,156],[-107,-13,146],[-38,-12,112],[62,15,54],[166,29,70]][S.org];
         t.B.push({id:"bolus",x:bPos[0]-11,y:bPos[1]-11,z:bPos[2],w:22,d:22,h:20,...CYL,tone:"bad thin"});
         const barH=[2,2,20,33,156]; // 3 : 5 : 24시간
         ORG.forEach((o,i)=>{
           t.B.push({id:"tm"+i,x:20+i*32,y:-155,z:0,w:24,d:28,h:barH[i],tone:i===S.org?"sun":"acc thin",grow:1});
         });
         return {
           ...t,
           L:[
             {id:"cur",x:bPos[0],y:bPos[1],z:bPos[2]+24,dy:-22,text:`${ORG[S.org].n} · ${ORG[S.org].dur}`,tone:"sun"},
             {id:"tmh",x:100,y:-141,z:162,dy:-24,text:"머무는 시간 비교",tone:"mute"}
           ],
           V:[[-210,-165,0],[215,75,200]]
         };
       }},
      {n:"시간 따라가기",k:"직접 해보기",h:"음식의 32시간 여정",
       b:`<p>시간을 옮겨 보세요. 영양소와 물은 대부분 작은창자에서, 남은 물은 큰창자에서 흡수돼요.</p>`,
       r:`퍼센트는 흡수가 얼마나 진행됐는지 보여 주는 예시예요. 먹은 영양소가 빠짐없이 흡수된다는 뜻은 아니에요.`,
       c:S=>{
         const a=atHour(S.hr);
         return ctl(
           range("먹은 뒤 지난 시간","hr",S.hr,0,32,.5,S.hr===0?"방금 삼킴":`${fmtH(S.hr)}시간`,"0시간","32시간")+
           `<div style="height:6px"></div>`+playBtn("digest","여정 재생",40)
         )+`<p><b>${a.name}</b> · 영양소 <b>${a.nut}%</b> · 물 <b>${a.wat}%</b></p>`;
       },
       scene:S=>{
         const a=atHour(S.hr);
         // 높은 흡수 게이지는 뒤쪽(y: -145..-85), 낮은 소화 트랙은 앞쪽(y: 48..96)
         const nH=Math.max(4,Math.round(a.nut*1.16));
         const wH=Math.max(4,Math.round(a.wat*1.16));
         const segs=[
           {id:"tr0",x:-205,w:44,t:"입",i:0},
           {id:"tr1",x:-157,w:48,t:"식도",i:1},
           {id:"tr2",x:-105,w:70,t:"위",i:2},
           {id:"tr3",x:-31,w:102,t:"작은창자",i:3},
           {id:"tr4",x:75,w:130,t:"큰창자",i:4}
         ];
         const bx=a.bx;
         const B=[
           {id:"gn_f",x:-132,y:-145,z:0,w:60,d:60,h:nH,...CYL,tone:"acc"},
           ...(120-nH>6?[{id:"gn_g",x:-132,y:-145,z:nH,w:60,d:60,h:120-nH,...CYL,tone:"ghost"}]:[]),
           {id:"gw_f",x:72,y:-145,z:0,w:60,d:60,h:wH,...CYL,tone:"sun"},
           ...(120-wH>6?[{id:"gw_g",x:72,y:-145,z:wH,w:60,d:60,h:120-wH,...CYL,tone:"ghost"}]:[]),
           ...segs.map(g=>({id:g.id,x:g.x,y:48,z:0,w:g.w,d:48,h:32,face:g.t,fs:15,tone:a.idx===g.i?"sun":""})),
           {id:"food",x:bx-11,y:59,z:33,w:22,d:22,h:20,...CYL,tone:"bad"}
         ];
         return {
           B,
           L:[
             {id:"lgn",x:-102,y:-115,z:126,dy:-24,text:`영양소 ${a.nut}%`},
             {id:"lgw",x:102,y:-115,z:126,dy:-24,text:`물 ${a.wat}%`},
             {id:"lfd",x:bx,y:164,z:0,dy:32,text:`${fmtH(S.hr)}시간 · ${a.name}`,tone:"sun"}
           ],
           V:[[-215,-160,0],[215,175,160]]
         };
       }},
      {n:"주름과 융털",k:"개념",h:"작은창자 안벽은 융털로 덮여 있어요",
       b:`<p>작은창자 안쪽에는 주름 위로 손가락 모양의 <b>융털</b>이 빼곡히 나 있어요. 벽이 넓을수록 영양소를 한 번에 많이 빨아들일 수 있어요.</p>`,
       r:`주름과 융털, 더 작은 미세융털까지 합치면 작은창자 안쪽 겉넓이는 방 한 칸(약 30 m²)쯤 돼요.`,
       scene:()=>{
         const B=[
           {id:"flat",x:-195,y:-55,z:0,w:116,d:110,h:18,tone:""},
           {id:"vbase",x:20,y:-55,z:0,w:152,d:110,h:18,tone:"acc"}
         ];
         for(let r=0;r<3;r++) for(let c=0;c<4;c++){
           B.push({id:`vil_${r}_${c}`,x:30+c*35,y:-45+r*34,z:18,w:22,d:22,h:66,...CYL,tone:"sun thin",delay:(r*4+c)*25,grow:1});
         }
         return {
           B,
           L:[
             {id:"lf",x:-137,y:0,z:24,dy:-24,text:"매끈한 벽",tone:"mute"},
             {id:"lv",x:96,y:0,z:90,dy:-26,text:"융털이 덮인 벽",tone:"sun"}
           ],
           V:[[-205,-65,0],[185,65,125]]
         };
       }},
      {n:"겉넓이 계산",k:"직접 해보기",h:"융털이 겉넓이를 늘려요",
       b:`<p>원기둥 융털의 옆면만큼 겉넓이가 늘어요. 개수와 높이를 바꿔 보세요.</p>`,
       c:S=>{
         const vn=Math.round(S.vn), vh=Math.round(S.vh), n=vn*vn, m=villiMult(vn,vh);
         return ctl(
           range("융털 배열","vn",vn,1,5,1,`${vn}×${vn} = ${n}개`,"성기게","빼곡히")+
           range("융털 높이","vh",vh,0,8,1,`${vh}`,"매끈함","길쭉함")
         )+`<p>옆면이 더해져 겉넓이가 <b>${m.toFixed(1)}배</b>가 됐어요.</p>`;
       },
       scene:S=>{
         const n=Math.round(S.vn), h=Math.round(S.vh), m=villiMult(n,h);
         const B=[{id:"vbase",x:-212,y:-72,z:0,w:144,d:144,h:14,tone:"acc"}];
         const step=130/n, dia=1.4*14.4, vh=h*14.4; // 바닥 한 변 144가 10칸이에요
         if(h>0){
           for(let r=0;r<n;r++) for(let c=0;c<n;c++){
             B.push({
               id:`vc_${r}_${c}`,
               x:-205+c*step+(step-dia)/2,
               y:-65+r*step+(step-dia)/2,
               z:14,w:dia,d:dia,h:vh,...CYL,tone:"sun thin"
             });
           }
         }
         const barH=m*18.5;
         B.push(
           {id:"aref",x:14,y:-28,z:0,w:52,d:52,h:18.5,tone:"ghost"},
           {id:"acur",x:146,y:-32,z:0,w:62,d:62,h:barH,tone:"acc"}
         );
         return {
           B,
           L:[
             {id:"lvn",x:-140,y:0,z:14+vh+8,dy:-22,text:`융털 ${n*n}개`},
             {id:"l1x",x:40,y:-2,z:26,dy:-20,text:"1배",tone:"mute"},
             {id:"lmx",x:177,y:-1,z:barH+10,dy:-24,text:`${m.toFixed(1)}배`,tone:"sun"}
           ],
           V:[[-220,-85,0],[215,85,215]]
         };
       }},
      {n:"어디서 흡수되나",k:"직접 해보기",h:"어디서 흡수될까요",
       b:`<p>단당류·아미노산은 <b>모세혈관</b>, 지방은 <b>암죽관</b>, 남은 물은 큰창자로 가요.</p>`,
       c:S=>ctl(picks("영양소를 골라 보세요","nut",NUT.map(x=>x.n),S.nut))+`<p><b>${NUT[S.nut].where}</b>: ${NUT[S.nut].how}</p>`,
       scene:S=>{
         const cur=NUT[S.nut], to=cur.to;
         const tx=[-155,0,155][to];
         const B=[
           {id:"cap_t",x:-188,y:-115,z:0,w:66,d:66,h:126,...CYL,tone:to===0?"acc":""},
           {id:"lac_t",x:-33,y:-115,z:0,w:66,d:66,h:126,...CYL,tone:to===1?"sun":""},
           {id:"col_t",x:115,y:-115,z:0,w:80,d:66,h:96,tone:to===2?"acc":"dark"},
           {id:"np0",x:-82,y:65,z:0,w:48,d:48,h:24,tone:"sun thin"},
           {id:"np1",x:-24,y:65,z:0,w:48,d:48,h:24,tone:"sun thin"},
           {id:"np2",x:34,y:65,z:0,w:48,d:48,h:24,tone:"sun thin"}
         ];
         return {
           B,
           W:[{p:[[0,62,14],[0,-10,14],[tx,-10,14],[tx,-44,14]],tone:to===1?"sun thick":"acc thick",arrow:1}],
           L:[
             {id:"lcap",x:-155,y:-82,z:132,dy:-24,text:"모세혈관",tone:to===0?"sun":"mute"},
             {id:"llac",x:0,y:-82,z:132,dy:-24,text:"암죽관",tone:to===1?"sun":"mute"},
             {id:"lcol",x:155,y:-82,z:102,dy:-24,text:"큰창자 벽",tone:to===2?"sun":"mute"},
             {id:"lnp",x:0,y:92,z:28,dy:26,text:`${cur.n} → ${cur.piece}`,tone:"sun"}
           ],
           V:[[-200,-125,0],[205,130,165]]
         };
       }}
    ]
  };
})();

/* ═════════ 3. 면역 세포의 싸움 ═════════ */
const L3=(()=>{
  // 단순 면역 동역학 모델 (실제 계산)
  const ab1=t=>t<=5?.5:.5+32*Math.pow((t-5)/7,2.2)*Math.exp(2.2*(1-(t-5)/7));
  const ab2=t=>t<=1?7:7+93*Math.pow((t-1)/5,1.5)*Math.exp(1.5*(1-(t-1)/5));
  const DAYS=Array.from({length:13},(_,i)=>i*2);

  function simVax(vax){
    const out=[]; let p=10;
    for(let d=0;d<=18;d++){
      const a=vax?ab2(d):ab1(d);
      out.push({d,p,a});
      for(let k=0;k<4;k++){
        const td=d+k*.25, ak=vax?ab2(td):ab1(td);
        const dp=(.48*(1-p/120)-.022*ak)*p;
        p=Math.max(.2,Math.min(120,p+dp*.25));
      }
    }
    return out;
  }
  const VAX_SIM=[simVax(0),simVax(1)];
  const germ=(id,x,y,z,sz=40)=>({id,x,y,z,w:sz,d:sz,h:sz,axis:"z",p:gearP(8,.22),tone:"bad"});

  // 바닥에 놓인 수평 Y자 항체 (왼쪽 항원 돌기를 향해 두 팔이 벌어짐, 내부 3D 겹침 없음)
  function antibody(id,dx,tipKind,tone){
    const yBody=prism(id+"_y",[
      [138+dx,-10],[138+dx,10],[54+dx,10],[-22+dx,39],[-22+dx,19],
      [34+dx,0],[-22+dx,-19],[-22+dx,-39],[54+dx,-10]
    ],{axis:"z",z:0,t:28,tone});
    const tip=(tid,cy)=>{
      if(tipKind===0) return [prism(tid,[[-23+dx,cy-13],[-23+dx,cy+13],[-44+dx,cy]],{axis:"z",z:0,t:28,tone:""})];
      if(tipKind===1) return [
        {id:tid+"_b",x:-41+dx,y:cy-19,z:0,w:18,d:38,h:28,tone},
        {id:tid+"_t",x:-62+dx,y:cy-19,z:0,w:20,d:7,h:28,tone},
        {id:tid+"_d",x:-62+dx,y:cy+12,z:0,w:20,d:7,h:28,tone}
      ];
      return [{id:tid,x:-45+dx,y:cy-11,z:0,w:22,d:22,h:28,...CYL,tone:""}];
    };
    return [yBody,...tip(id+"_tl",-29),...tip(id+"_tr",29)];
  }
  const clampDay=v=>Math.max(0,Math.min(18,Math.round(v)));

  return {
    id:"immunity",title:"면역 세포의 싸움",sub:"피부 장벽부터 맞춤 항체와 백신까지 몸을 지키는 과정을 봐요.",
    legend:NOTE,real:"실제로는",
    init:()=>({step:0,ph:0,ab:1,enc:2,day:6,vax:1,vday:5}),
    enter:S=>{ if(S.step===3){ S.day=6; S.enc=2; } if(S.step===4){ S.vday=5; } },
    acts:{},
    goals:[["1차 방어선: 피부와 점막",0],["먼저 달려오는 대식세포",1],["항원과 딱 맞는 맞춤 항체",2],["1차·2차 감염 항체 곡선",3],["백신이 기억 세포를 만드는 법",4]],
    hud:S=>{
      const s=S.step;
      if(s===1) return [["단계",["상처로 침입","달려와 삼키기","조각 알리기"][S.ph],1],["나선 세포","대식세포",0]];
      if(s===2) return [["고른 항체",["세모","네모","동그라미"][S.ab],0],["결합 결과",S.ab===1?"딱 맞음!":"안 맞음",1]];
      if(s===3){ const d=Math.round(S.day); return [["지난 날",d+"일째",0],["처음 항체",ab1(d).toFixed(0),S.enc===0],["두 번째 항체",ab2(d).toFixed(0),S.enc>0]]; }
      if(s===4){ const vd=clampDay(S.vday), pt=VAX_SIM[S.vax][vd]; return [["백신",S.vax?"맞음":"안 맞음",0],["항체",Math.round(pt.a)+"",1],["병원체",Math.round(pt.p)+"",1]]; }
      return [["방어 층","3겹",0],["맞춤 무기","항체",0]];
    },
    steps:[
      {n:"피부 장벽",k:"개념",h:"먼저 피부와 점막이 밖에서 막아요",
       b:`<p>세균과 바이러스가 들어오려 하면 <b>피부</b>가 단단한 성벽처럼 막아요. 입과 코 안쪽은 끈끈한 <b>점액</b>으로 씻어 내요.</p><p>병원체가 상처로 들어오거나 점막의 방어를 뚫으면 안쪽 면역 세포가 나서요.</p>`,
       scene:()=>{
         const B=[];
         for(let i=0;i<6;i++) B.push({id:"sk"+i,x:-186+i*62,y:-16,z:0,w:58,d:32,h:84,tone:"sun",delay:i*40});
         B.push(
           germ("g0",-120,76,12,38),germ("g1",0,84,20,38),germ("g2",120,76,12,38),
           {id:"mac0",x:48,y:-125,z:0,w:64,d:64,h:52,...CYL,tone:"acc"}
         );
         return {
           B,
           W:[{p:[[-101,72,30],[-101,26,30]],tone:"bad",arrow:1},{p:[[19,80,38],[19,26,38]],tone:"bad",arrow:1}],
           L:[
             {id:"lsk",x:-115,y:0,z:90,dy:-24,text:"피부 장벽",tone:"sun"},
             {id:"lgr",x:0,y:105,z:52,dy:30,text:"밖의 병원체",tone:"bad"},
             {id:"lmc",x:80,y:-93,z:58,dy:-24,text:"안쪽 면역 세포",tone:"mute"}
           ],
           V:[[-195,-135,0],[195,125,130]]
         };
       }},
      {n:"선천 면역",k:"직접 해보기",h:"대식세포가 먼저 달려와요",
       b:`<p>장벽이 뚫리면 <b>대식세포</b>가 바로 삼키고 조각을 들어 올려 알려요.</p>`,
       c:S=>ctl(picks("상황을 골라 보세요","ph",["상처로 침입","달려와 삼키기","조각 알리기"],S.ph))+`<p>${["피부 틈으로 병원체가 몸속에 들어왔어요. 대기하던 대식세포가 신호를 받아요.","대식세포가 병원체로 달려와 통째로 감싸 삼켜 분해해요.","분해한 조각(항원)을 깃발처럼 들어 올려 맞춤 면역 세포를 불러요."][S.ph]}</p>`,
       scene:S=>{
         const B=[
           {id:"sk0",x:-186,y:-16,z:0,w:58,d:32,h:84,tone:"sun"},
           {id:"sk1",x:-124,y:-16,z:0,w:58,d:32,h:84,tone:"sun"},
           {id:"sk4",x:66,y:-16,z:0,w:58,d:32,h:84,tone:"sun"},
           {id:"sk5",x:128,y:-16,z:0,w:58,d:32,h:84,tone:"sun"}
         ];
         const macY=S.ph===0?-125:-72;
         B.push({id:"mac0",x:-38,y:macY,z:0,w:76,d:76,h:S.ph===1?30:58,...CYL,tone:"acc"});
         // 삼킬 때는 몸을 뻗어 병원체를 둘러싸요. 안이 보이게 앞쪽을 비워 뒀어요.
         if(S.ph===1) for(let i=0;i<7;i++){
           const q=(90+i*45)*Math.PI/180;
           B.push({id:"arm"+i,x:28*Math.cos(q)-9,y:macY+38+28*Math.sin(q)-9,z:30,w:18,d:18,h:i%6?34:16,...CYL,tone:"acc"});
         }
         if(S.ph===0) B.push(germ("g1",-19,-44,12,38));
         if(S.ph===1) B.push(germ("g1",-16,macY+22,30,32));
         if(S.ph===2) B.push({id:"ag",x:-14,y:macY+24,z:60,w:28,d:28,h:28,tone:"bad thin"});
         return {
           B,
           W:S.ph===0?[{p:[[0,82,26],[0,8,26]],tone:"bad",arrow:1}]:[],
           L:[
             {id:"lbr",x:-155,y:0,z:90,dy:-24,text:"상처 난 피부",tone:"mute"},
             {id:"lmc",x:0,y:macY+38,z:S.ph===2?94:S.ph===1?72:64,dy:-24,text:S.ph===2?"항원 조각 알리기":"대식세포",tone:"sun"}
           ],
           V:[[-195,-135,0],[195,90,125]]
         };
       }},
      {n:"맞춤 항체",k:"직접 해보기",h:"모양이 딱 맞는 항체가 붙잡아요",
       b:`<p><b>B세포</b>는 침입자 표면의 모양(항원)에 딱 맞는 Y자 모양 <b>항체</b>를 만들어요. 항체는 침입자의 활동을 막거나 다른 면역 세포가 없애도록 표시해요.</p>`,
       c:S=>ctl(picks("항체 끝 모양을 골라 보세요","ab",["세모 항체","네모 항체","동그라미 항체"],S.ab))+`<p>${S.ab===1?"<b>딱 맞았어요!</b> 침입자의 네모 돌기에 항체가 결합해 활동을 막아요.":"모양이 맞지 않아 결합하지 못해요. 항체는 모양이 잘 맞는 항원에 붙어요."}</p>`,
       scene:S=>{
         const ok=S.ab===1, dx=ok?0:48;
         const B=[
           {id:"patho",x:-175,y:-55,z:0,w:110,d:110,h:48,axis:"z",p:gearP(10,.12),tone:ok?"dark":"bad"},
           {id:"dk_l",x:-64,y:-40,z:0,w:22,d:22,h:28,tone:"sun"},
           {id:"dk_r",x:-64,y:18,z:0,w:22,d:22,h:28,tone:"sun"},
           ...antibody("ab",dx,S.ab,ok?"acc":"")
         ];
         return {
           B,
           W:ok?[]:[{p:[[24,0,14],[-34,0,14]],tone:"mute",arrow:1}],
           L:[
             {id:"lpa",x:-120,y:0,z:68,dy:-26,text:"병원체 (네모 항원)",tone:ok?"mute":"bad"},
             {id:"lab",x:96+dx,y:0,z:52,dy:-26,text:ok?"딱 맞게 결합!":"모양이 안 맞아요",tone:ok?"sun":"mute"}
           ],
           V:[[-185,-75,0],[195,75,120]]
         };
       }},
      {n:"항체 곡선",k:"직접 해보기",h:"두 번째는 빠르고 강해요",
       b:`<p><b>기억 세포</b> 덕분에 두 번째 감염에는 처음보다 빠르게 많은 항체를 만들어요.</p>`,
       c:S=>{
         const d=Math.round(S.day), v1=ab1(d), v2=ab2(d);
         return ctl(
           picks("볼 곡선","enc",["처음 감염","두 번째 감염","둘 다 비교"],S.enc)+
           `<div style="height:6px"></div>`+
           range("감염 뒤 지난 날","day",d,0,24,2,`${d}일째`,"0일","24일")
         )+`<p>${d}일째: 1차 <b>${v1.toFixed(0)}</b> · 2차 <b>${v2.toFixed(0)}</b>. ${d<=6?"2차는 며칠 만에 빨간 선을 넘어요.":d<=14?"2차 최고치는 1차의 약 3배예요.":"기억 세포가 남아 대비해요."}</p>`;
       },
       scene:S=>{
         const B=[], W=[], L=[];
         const show1=S.enc!==1, show2=S.enc!==0;
         const d=Math.round(S.day), ci=Math.max(0,Math.min(12,Math.round(d/2)));
         DAYS.forEach((day,i)=>{
           const x=-192+i*30;
           if(show2) B.push({id:"c2_"+i,x,y:-84,z:0,w:22,d:28,h:4+ab2(day)*1.65,tone:i===ci?"dark":"acc thin",grow:1});
           if(show1) B.push({id:"c1_"+i,x,y:32,z:0,w:22,d:28,h:4+ab1(day)*1.65,tone:i===ci?"dark":"sun thin",grow:1});
         });
         W.push({p:[[-200,-12,45],[200,-12,45]],tone:"bad",over:1});
         const cx=-181+ci*30;
         if(show2) L.push({id:"l2",x:cx,y:-70,z:8+ab2(d)*1.65,dy:-24,text:`2차 ${ab2(d).toFixed(0)}`});
         if(show1) L.push({id:"l1",x:cx,y:46,z:8+ab1(d)*1.65,dy:-24,text:`1차 ${ab1(d).toFixed(0)}`,tone:"sun"});
         // 방어선 이름표는 앞쪽 오른쪽 바깥(y: 105)으로 분리해 어떤 날에도 안 겹침
         L.push({id:"lth",x:195,y:105,z:0,dy:26,text:"가상의 방어 기준 25",tone:"bad"});
         return {B,W,L,V:[[-205,-95,0],[215,125,195]]};
       }},
      {n:"백신의 원리",k:"직접 해보기",h:"백신이 하는 일",
       b:`<p><b>백신</b>은 약하게 만든 병원체나 그 일부, 또는 그 일부를 만드는 유전 정보로 미리 연습시켜 기억 세포를 만들어요.</p>`,
       c:S=>{
         const vd=clampDay(S.vday), pt=VAX_SIM[S.vax][vd];
         return ctl(
           picks("백신을 맞았을까요?","vax",["백신 안 맞음","백신 맞음"],S.vax)+
           `<div style="height:6px"></div>`+
           range("침입 뒤 지난 날","vday",vd,0,18,1,`${vd}일째`,"침입 직후","18일 뒤")
         )+`<p>병원체 <b>${Math.round(pt.p)}</b> · 항체 <b>${Math.round(pt.a)}</b>. ${S.vax?vd<3?"기억 세포가 항체를 빠르게 늘려요.":"많이 늘기 전에 막아 냈어요.":vd<8?"항체가 늦어 병원체가 크게 늘어요.":vd<=12?"뒤늦게 항체가 늘며 병원체가 줄어들어요.":"항체도 고비를 넘겨 줄고, 병원체는 크게 줄었어요."}</p>`;
       },
       scene:S=>{
         const vd=clampDay(S.vday), sim=VAX_SIM[S.vax], pt=sim[vd];
         const B=[];
         for(let i=0;i<=9;i++){
           const d=i*2, p=sim[d].p;
           B.push({id:"vp_"+i,x:-165+i*34,y:-115,z:0,w:24,d:26,h:4+p*1.15,tone:Math.abs(d-vd)<=1?"dark":"bad thin"});
         }
         const pH=Math.max(8,pt.p*1.35), aH=Math.max(8,pt.a*1.55);
         B.push(
           {id:"cur_p",x:-175,y:25,z:0,w:70,d:70,h:pH,...CYL,tone:"bad"},
           {id:"cur_a",x:105,y:25,z:0,w:70,d:70,h:aH,...CYL,tone:"acc"}
         );
         if(S.vax) B.push({id:"mem_b",x:-24,y:45,z:0,w:48,d:48,h:30,...CYL,tone:"sun"});
         return {
           B,
           L:[
             {id:"lph",x:-140,y:60,z:Math.max(54,pH+8),dy:-24,text:`병원체 ${Math.round(pt.p)}`,tone:"bad"},
             {id:"lab",x:140,y:60,z:Math.max(54,aH+8),dy:-24,text:`항체 ${Math.round(pt.a)}`},
             ...(S.vax?[{id:"lmm",x:0,y:100,z:0,dy:30,text:"기억 세포",tone:"sun"}]:[])
           ],
           V:[[-190,-125,0],[195,120,185]]
         };
       }},
      {n:"세 겹 방어",k:"개념",h:"세 겹의 방어가 차례로 몸을 지켜요",
       b:`<p><b>피부·점막</b>이 먼저 막고, 뚫리면 <b>대식세포</b> 같은 선천 면역 세포가 맞서요. 이어 <b>항체와 T세포</b>가 병원체와 감염된 세포를 없애고, 기억 세포가 다음을 준비해요.</p>`,
       r:`면역이 너무 약하면 감염에 취약하지만, 너무 과하면 알레르기나 자가면역 반응이 생길 수 있어요.`,
       scene:()=>({
         B:[
           {id:"def1",x:-212,y:-32,z:0,w:112,d:64,h:54,face:"피부",fs:19,tone:"sun",delay:0},
           {id:"def2",x:-56,y:-32,z:0,w:112,d:64,h:98,face:"대식세포",fs:19,tone:"",delay:120},
           {id:"def3",x:100,y:-32,z:0,w:112,d:64,h:146,face:"맞춤 면역",fs:19,tone:"acc",delay:240}
         ],
         W:[
           {p:[[-96,0,28],[-60,0,28]],tone:"solid",arrow:1},
           {p:[[60,0,48],[96,0,48]],tone:"acc",arrow:1}
         ],
         L:[
           {id:"d1",x:-156,y:0,z:60,dy:-24,text:"즉시 막음",tone:"mute"},
           {id:"d2",x:0,y:58,z:0,dy:30,text:"수 분~수 시간"},
           {id:"d3",x:156,y:0,z:152,dy:-24,text:"며칠 뒤 정밀",tone:"sun"}
         ],
         V:[[-220,-45,0],[220,80,180]]
       })}
    ]
  };
})();

/* ═════════ 4. 잠자는 동안의 뇌 ═════════ */
const L4=(()=>{
  // 5개 주기 × 4칸 = 20칸 (한 칸 = 22.5분, 전체 7.5시간)
  const CYC=[
    0,1,1,2,
    0,1,0,2,
    0,1,0,2,
    0,0,2,2,
    0,0,2,2
  ];
  const ST_N=["얕은잠(N2)","깊은잠(N3)","렘수면(REM)"];
  const ST_H=[74,26,118];
  const ST_T=["","acc","sun"];
  const clampSlot=v=>Math.max(0,Math.min(19,Math.round(v)));

  // 두 과정 모델 (Borbély)
  function procS(h){
    if(h<=23){ const t=h-7; return 100-85*Math.exp(-t/18.2); }
    const peak=100-85*Math.exp(-16/18.2);
    return 6.3+(peak-6.3)*Math.exp(-(h-23)/4.2);
  }
  const procC=(h,shift=0)=>45+25*Math.cos(2*Math.PI*(h-shift-18)/24);
  const HOURS=Array.from({length:13},(_,i)=>7+i*2);
  const fmtHr=h=>{ const k=Math.round(h)%24; return (h>=24?"다음날 ":"")+String(k).padStart(2,"0")+"시"; };

  function nightCalc(caf,lit){
    const sRaw=procS(23);
    const left=caf===0?0:caf===1?100*Math.pow(.5,9/5):100*Math.pow(.5,4/5);
    const block=Math.min(.42,left/180);
    const sEff=sRaw*(1-block);
    const cEff=procC(23,lit?2:0);
    return {sRaw,sEff,cEff,left,drive:sEff-cEff};
  }

  // 연속 파형 리본을 단일 prism으로 생성 (내부 3D 겹침 없음)
  function waveRibbon(id,x0,w,y0,zBase,amp,cycles,thick,tone){
    const n=cycles*8, top=[], bot=[];
    for(let i=0;i<=n;i++){
      const x=x0+(i/n)*w, z=zBase+Math.sin((i/n)*cycles*Math.PI*2)*amp;
      top.push([x,z+thick/2]);
      bot.unshift([x,z-thick/2]);
    }
    return prism(id,[...top,...bot],{axis:"y",y:y0,t:10,tone});
  }

  return {
    id:"sleep",title:"잠자는 동안의 뇌",sub:"90분 잠의 주기와 졸음을 움직이는 두 시계를 숫자로 봐요.",
    legend:NOTE,real:"실제로는",
    init:()=>({step:0,slot:1,mode:0,tod:23,caf:0,lit:0}),
    enter:S=>{ if(S.step===1) S.slot=1; if(S.step===3) S.tod=23; },
    acts:{},
    goals:[["잠의 네 단계와 뇌파",0],["90분 안팎의 수면 주기",1],["깊은잠과 렘수면의 차이",2],["졸음 압력과 하루 시계",3],["카페인과 밤빛의 영향",4]],
    hud:S=>{
      const s=S.step;
      if(s===1){ const sl=clampSlot(S.slot), st=CYC[sl], cyc=Math.floor(sl/4)+1; return [["주기",cyc+"번째",0],["지난 시간",((sl+1)*22.5/60).toFixed(1)+"시간",0],["단계",ST_N[st],1]]; }
      if(s===2) return [["고른 잠",S.mode?"렘수면 (REM)":"깊은잠 (N3)",1],["뇌 활동",S.mode?"활발함":"느림",0],["근육 힘",S.mode?"거의 없음":"느슨함",0]];
      if(s===3){ const sv=procS(S.tod), cv=procC(S.tod); return [["시각",fmtHr(S.tod),0],["졸음 압력(S)",Math.round(sv)+"",1],["깨우는 힘(C)",Math.round(cv)+"",1]]; }
      if(s===4){ const n=nightCalc(S.caf,S.lit); return [["남은 카페인",Math.round(n.left)+" mg",0],["느끼는 졸음",Math.round(n.sEff)+"",1],["각성력(C)",Math.round(n.cEff)+"",1]]; }
      return [["한 주기","약 90분",0],["하룻밤","4~5주기",0]];
    },
    steps:[
      {n:"잠의 단계",k:"개념",h:"잠은 얕은잠, 깊은잠, 렘수면으로 나뉘어요",
       b:`<p>잠들면 뇌파가 느려지며 <b>얕은잠(N1·N2)</b>을 지나 <b>깊은잠(N3)</b>으로 내려가요. 그다음 뇌가 활발해지는 <b>렘수면(REM)</b>이 와요.</p>`,
       r:`뇌파는 뇌세포들이 함께 만드는 아주 약한 전기 신호의 물결이에요.`,
       scene:()=>({
         B:[
           {id:"st0",x:-206,y:-24,z:0,w:86,d:48,h:82,face:"N1",fs:20,tone:""},
           {id:"st1",x:-97,y:-24,z:0,w:86,d:48,h:58,face:"N2",fs:20,tone:""},
           {id:"st2",x:12,y:-24,z:0,w:86,d:48,h:34,face:"N3",fs:20,tone:"acc"},
           {id:"st3",x:121,y:-24,z:0,w:86,d:48,h:86,face:"REM",fs:20,tone:"sun"},
           waveRibbon("w0",-195,64,-5,108,8,3,6,"dark thin"),
           waveRibbon("w1",-86,64,-5,86,11,2,6,"dark thin"),
           waveRibbon("w2",23,64,-5,68,16,1,8,"acc thin"),
           waveRibbon("w3",132,64,-5,112,8,4,6,"sun thin")
         ],
         L:[
           {id:"l0",x:-115,y:0,z:150,dy:-26,text:"얕은잠 (N1·N2)",tone:"mute"},
           {id:"l2",x:55,y:58,z:0,dy:28,text:"깊은잠 · 느린 파"},
           {id:"l3",x:164,y:0,z:134,dy:-26,text:"렘수면 · 빠른 파",tone:"sun"}
         ],
         V:[[-215,-45,0],[220,75,180]]
       })},
      {n:"90분 주기",k:"직접 해보기",h:"하룻밤에 90분 주기를 4~5번 돌아요",
       b:`<p>잠은 <b>약 90분 주기</b>를 되풀이해요. 밤 앞쪽에는 깊은잠이 많고, 새벽으로 갈수록 렘수면이 길어져요.</p>`,
       c:S=>{
         const sl=clampSlot(S.slot), st=CYC[sl], cyc=Math.floor(sl/4)+1, hr=((sl+1)*22.5/60).toFixed(1);
         return ctl(range("잠든 뒤 시간","slot",sl,0,19,1,`${hr}시간 (${cyc}주기)`,"약 22분","7.5시간"))+
           `<p>지금은 <b>${ST_N[st]}</b> 구간이에요. ${cyc<=2?"밤 전반부라 깊은잠(N3) 비중이 커요.":"밤 후반부로 갈수록 깊은잠은 줄고 렘수면이 길어져요."}</p>`;
       },
       scene:S=>{
         const sl=clampSlot(S.slot);
         const B=CYC.map((st,i)=>({
           id:"hy_"+i,x:-205+i*21,y:-24,z:0,w:17,d:48,h:ST_H[st],tone:i===sl?"dark":ST_T[st]+" thin",grow:1
         }));
         const cx=-196.5+sl*21, ch=ST_H[CYC[sl]];
         B.push({id:"hcur",x:cx-9,y:-9,z:ch+6,w:18,d:18,h:18,...CYL,tone:"sun"});
         return {
           B,
           L:[
             {id:"lc",x:cx,y:0,z:ch+28,dy:-22,text:`${Math.floor(sl/4)+1}주기 · ${ST_N[CYC[sl]]}`,tone:"sun"},
             {id:"le",x:-120,y:48,z:0,dy:26,text:"앞쪽: 깊은잠 많음",tone:"mute"},
             {id:"ll",x:120,y:48,z:0,dy:26,text:"뒤쪽: 렘수면 길어짐",tone:"mute"}
           ],
           V:[[-215,-45,0],[220,70,165]]
         };
       }},
      {n:"깊은잠 vs 렘",k:"직접 해보기",h:"깊은잠은 고요하고 렘수면은 활발해요",
       b:`<p><b>깊은잠</b>에는 심장과 호흡이 느려지며 몸이 회복해요. <b>렘수면</b>에는 꿈을 자주 꾸고 뇌가 활발하지만 몸 근육은 힘이 풀려 있어요.</p>`,
       c:S=>ctl(picks("두 잠을 비교해 보세요","mode",["깊은잠 (N3)","렘수면 (REM)"],S.mode))+`<p>${S.mode?"<b>렘수면</b>: 뇌는 깨어 있을 때처럼 활발하지만, 꿈속 행동을 따라 하지 않게 근육의 힘이 풀려요.":"<b>깊은잠</b>: 뇌파가 크고 느려지며 몸이 쉬어요. 이때 기억도 함께 정리돼요."}</p>`,
       scene:S=>{
         const rem=S.mode===1;
         const br=rem?152:42, mu=rem?16:74, ey=rem?148:20;
         return {
           B:[
             // 바닥에 세운 뇌파 모니터와 화면 위 파형
             {id:"m_base",x:-120,y:-165,z:0,w:110,d:30,h:10,tone:"dark"},
             {id:"m_neck",x:-80,y:-157,z:10,w:30,d:16,h:18,tone:"dark"},
             {id:"m_scr",x:-195,y:-155,z:28,w:260,d:12,h:94,tone:"dark"},
             waveRibbon("mw",-180,230,-142,75,rem?12:24,rem?5:2,8,rem?"sun":"acc"),
             {id:"mb",x:-200,y:35,z:0,w:70,d:62,h:br,...CYL,tone:rem?"sun":"acc"},
             {id:"mm",x:-35,y:35,z:0,w:70,d:62,h:mu,...CYL,tone:rem?"dark":""},
             {id:"me",x:130,y:35,z:0,w:70,d:62,h:ey,...CYL,tone:rem?"acc":""}
           ],
           L:[
             {id:"lb",x:-165,y:66,z:br+10,dy:-24,text:rem?"뇌 · 활발":"뇌 · 느림",tone:rem?"sun":""},
             {id:"lm",x:0,y:66,z:mu+10,dy:-24,text:rem?"근육 · 풀림":"근육 · 느슨",tone:"mute"},
             {id:"le",x:165,y:66,z:ey+10,dy:-24,text:rem?"눈 · 빠름":"눈 · 고요"}
           ],
           V:[[-210,-170,0],[210,110,195]]
         };
       }},
      {n:"두 과정 모델",k:"직접 해보기",h:"졸음 압력과 하루 시계",
       b:`<p>깨어 있을수록 <b>졸음 압력(S)</b>이 쌓이고, <b>하루 시계(C)</b>가 깨우는 힘을 오르내려요.</p>`,
       c:S=>{
         const sv=procS(S.tod), cv=procC(S.tod), d=sv-cv;
         const st=S.tod>23&&S.tod<31?"자면서 졸음이 빠르게 빠져요.":d>8?"잠들기 좋은 때예요.":d<-10?"시계가 강해 정신이 맑아요.":"둘이 팽팽히 맞서고 있어요.";
         return ctl(range("하루 시각 (23시 취침)","tod",S.tod,7,31,2,fmtHr(S.tod),"아침 7시","다음날 7시"))+
           `<p>졸음 <b>${Math.round(sv)}</b> · 시계 <b>${Math.round(cv)}</b>. ${st}</p>`;
       },
       scene:S=>{
         const B=[], ci=Math.max(0,Math.min(12,Math.round((S.tod-7)/2)));
         HOURS.forEach((h,i)=>{
           const x=-192+i*30;
           B.push(
             {id:"ps_"+i,x,y:-96,z:0,w:20,d:26,h:6+procS(h)*1.75,tone:i===ci?"dark":"acc thin",grow:1},
             {id:"pc_"+i,x,y:54,z:0,w:20,d:26,h:6+procC(h)*1.75,tone:i===ci?"dark":"sun thin",grow:1}
           );
         });
         const cx=-182+ci*30, sh=6+procS(S.tod)*1.75, ch=6+procC(S.tod)*1.75;
         return {
           B,
           L:[
             {id:"ls",x:cx,y:-83,z:sh+8,dy:-24,text:`졸음 ${Math.round(procS(S.tod))}`},
             {id:"lc",x:cx,y:67,z:ch+8,dy:-24,text:`시계 ${Math.round(procC(S.tod))}`,tone:"sun"}
           ],
           V:[[-205,-110,0],[205,95,180]]
         };
       }},
      {n:"빛과 카페인",k:"직접 해보기",h:"빛과 카페인이 바꾸는 것",
       b:`<p><b>카페인</b>은 피로 신호를 가리고, <b>밤빛</b>은 하루 시계를 뒤로 밀어요.</p>`,
       r:`빛과 카페인의 영향은 사람마다 달라요. 수치는 원리를 보여 주는 가상 계산이에요.`,
       c:S=>{
         const n=nightCalc(S.caf,S.lit);
         return ctl(
           picks("카페인 100 mg 커피 (반감기 5시간 가정)","caf",["안 마심","오후 2시","저녁 7시"],S.caf)+
           `<div style="height:6px"></div>`+
           picks("밤 10시 밝은 화면","lit",["꺼 둠","켜 둠"],S.lit)
         )+`<p>밤 11시: 카페인 <b>${Math.round(n.left)} mg</b> · 졸음 <b>${Math.round(n.sEff)}</b> vs 각성 <b>${Math.round(n.cEff)}</b> (${n.drive>=8?"졸음 우세":n.drive>=0?"비슷함":"각성 우세"}).</p>`;
       },
       scene:S=>{
         const n=nightCalc(S.caf,S.lit);
         const sRawH=Math.round(n.sRaw*2.1), sEffH=Math.round(n.sEff*2.1), cEffH=Math.round(n.cEff*2.1);
         const drvH=Math.max(16,Math.min(140,Math.round(70+n.drive*3.2)));
         const B=[
           {id:"s_eff",x:-192,y:-18,z:0,w:66,d:66,h:sEffH,...CYL,tone:"acc"},
           ...(sRawH-sEffH>5?[{id:"s_raw",x:-192,y:-18,z:sEffH,w:66,d:66,h:sRawH-sEffH,...CYL,tone:"ghost"}]:[]),
           {id:"c_eff",x:-33,y:-18,z:0,w:66,d:66,h:cEffH,...CYL,tone:"sun"},
           // 바닥에 세운 밤 10시 화면(스탠드 + 베젤 + 발광 패널)
           {id:"sc_b",x:-24,y:-160,z:0,w:48,d:22,h:8,tone:"dark"},
           {id:"sc_n",x:-7,y:-154,z:8,w:14,d:10,h:36,tone:"dark"},
           {id:"sc_f",x:-36,y:-155,z:44,w:72,d:10,h:64,tone:"dark"},
           {id:"lamp",x:-28,y:-144,z:50,w:56,d:4,h:52,tone:S.lit?"sun":"ghost thin"},
           {id:"drv",x:122,y:-18,z:0,w:66,d:66,h:drvH,...CYL,tone:n.drive>=8?"acc":n.drive>=0?"sun":"bad"}
         ];
         return {
           B,
           W:S.lit?[{p:[[0,-138,72],[0,-24,72]],tone:"sun thick",arrow:1}]:[],
           L:[
             {id:"lse",x:-159,y:15,z:sRawH+10,dy:-24,text:S.caf?`가려진 피로 · ${Math.round(n.sEff)}`:`졸음 ${Math.round(n.sEff)}`},
             {id:"lce",x:0,y:15,z:cEffH+10,dy:-24,text:`각성력 ${Math.round(n.cEff)}`,tone:"sun"},
             {id:"ldr",x:155,y:15,z:drvH+10,dy:-24,text:n.drive>=8?"졸음 우세":n.drive>=0?"비슷함":"각성 우세",tone:n.drive<0?"bad":""}
           ],
           V:[[-205,-165,0],[200,65,195]]
         };
       }},
      {n:"잠의 역할",k:"개념",h:"잠은 뇌와 몸을 정리하는 시간이에요",
       b:`<p>잠자는 동안 뇌는 <b>기억을 정리하며</b> 다음 날을 준비해요. 노폐물을 치우는 일도 돕는다고 보고 연구하고 있어요. 일정한 기상 시각과 아침 햇빛이 하루 시계를 맞춰 줘요.</p>`,
       r:`성인은 보통 하루 7~9시간, 청소년은 8~10시간의 잠이 권장돼요.`,
       scene:()=>({
         B:[
           {id:"clk_b",x:-44,y:-100,z:0,w:88,d:30,h:10,tone:"dark"},
           {id:"clk_s",x:-14,y:-92,z:10,w:28,d:14,h:8,tone:"dark"},
           {id:"clk",x:-64,y:-95,z:18,w:128,d:20,h:128,...WHEEL,tone:"dark"},
           {id:"clk_f",x:-52,y:-74,z:30,w:104,d:3,h:104,...WHEEL,tone:""},
           rod("hand1",[0,82],[0,124],{y:-70,t:4,width:7,tone:"dark"}),
           rod("hand2",[0,82],[32,92],{y:-65,t:4,width:8,tone:"acc"}),
           {id:"clk_p",x:-7,y:-60,z:75,w:14,d:5,h:14,...WHEEL,tone:"sun"},
           {id:"sl1",x:-195,y:45,z:0,w:112,d:54,h:46,face:"기억 정리",fs:18,tone:"sun",delay:0},
           {id:"sl2",x:-56,y:45,z:0,w:112,d:54,h:46,face:"몸 회복",fs:18,tone:"acc",delay:120},
           {id:"sl3",x:83,y:45,z:0,w:112,d:54,h:46,face:"시계 맞춤",fs:18,tone:"",delay:240}
         ],
         L:[
           {id:"lck",x:0,y:-85,z:154,dy:-24,text:"24시간 하루 시계",tone:"sun"}
         ],
         V:[[-205,-105,0],[205,110,185]]
       })}
    ]
  };
})();

return Object.fromEntries([L1,L2,L3,L4].map(l=>[l.id,l]));
})();
