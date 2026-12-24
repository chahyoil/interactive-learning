"use strict";
/* ═════════ 3장: 일과 에너지와 부딪힘 ═════════ */

{ // ───── 3장 전용 실물 부품 (3개: 수레, 비탈/계단, 공/헬멧)
  const q=v=>v.toFixed(1), mF=`${C.toFixed(4)} 0.5 0 1`;
  // 1. 실험 수레: 바퀴, 차체, 앞 쿠션(cush), 질량 글자(text)
  ART.motion3Cart=(w,d,h,o)=>{
    const m=mat(o,"acc"), cw=o.cush?w-13:w-2, wy=d-2, r=10;
    let s=cube(1,4,12,cw,d-8,h-12,m)+onT(8,9,cw-14,d-18,h,"rgba(255,255,255,.22)");
    if(o.cush) s+=cube(cw+1,6,14,12,d-12,h-16,MAT[o.cm||"sun"]);
    for(const wx of [cw*.24,cw*.76]){
      const [a,b]=P(wx,wy,11);
      s+=`<g transform="matrix(${mF} ${q(a)} ${q(b)})"><circle r="${r}" style="fill:#24304a"/><circle r="${(r*.46).toFixed(1)}" style="fill:#dfe6ee"/></g>`;
    }
    if(o.text){
      const dk=o.m==="sun"||o.m==="white"||o.m==="off"||o.m==="steel"||o.m==="card";
      s+=word(o.text,"F",cw/2+1,d-4,12+(h-12)*.52,o.fs||16,dk?"#1c2940":"#fff");
    }
    return s;
  };
  SIZE.motion3Cart=[96,56,50];

  // 2. 비탈과 계단: stair를 주면 계단, flip을 주면 오른쪽으로 내려가는 비탈
  ART.motion3Ramp=(w,d,h,o)=>{
    const m=mat(o,"steel");
    if(o.stair){
      const n=o.stair, sw=w/n, sh=h/n; let s="";
      for(let i=0;i<n;i++) s+=cube(i*sw,0,0,sw,d,(i+1)*sh,m);
      return s;
    }
    if(o.flip){
      let s=pg([[0,0,h],[w,0,0],[w,d,0],[0,d,h]],m[0])+pg([[0,d,h],[w,d,0],[0,d,0]],m[1]);
      for(let i=1;i<4;i++){ const k=i/4; s+=line([[w*k,4,h*(1-k)],[w*k,d-4,h*(1-k)]],"rgba(35,33,29,.18)",1.4); }
      return s;
    }
    let s=pg([[0,0,0],[w,0,h],[w,d,h],[0,d,0]],m[0])+pg([[0,d,0],[w,d,h],[w,d,0]],m[1])+pg([[w,d,h],[w,0,h],[w,0,0],[w,d,0]],m[2]);
    for(let i=1;i<4;i++){ const k=i/4; s+=line([[w*k,4,h*k],[w*k,d-4,h*k]],"rgba(35,33,29,.18)",1.4); }
    return s;
  };
  SIZE.motion3Ramp=[210,74,104];

  // 3. 공 / 헬멧 단면: 찌그러짐(flat), 헬멧 껍데기+완충재(shell), 글자(text)
  ART.motion3Ball=(w,d,h,o)=>{
    const m=mat(o,"sun"), f=o.flat||0, r=Math.min(w,d,h)*.44, rx=r*(1+f*.45), ry=r*(1-f);
    const [a,b]=P(w/2,d/2,h*.48-f*r*.6);
    if(o.shell){
      const R=r*1.12;
      return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(R)}" style="fill:${MAT.acc[1]}"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.84)}" style="fill:${MAT.sun[0]}"/><circle cx="${q(a)}" cy="${q(b+R*.08)}" r="${q(R*.56)}" style="fill:#f3d2b3"/><path class="n" d="M${q(a-R)} ${q(b+R*.2)}h${q(R*2)}v${q(R)}h${q(-R*2)}z" style="fill:var(--stage)"/><path d="M${q(a-R)} ${q(b+R*.2)}A${q(R)} ${q(R)} 0 0 1 ${q(a+R)} ${q(b+R*.2)}" style="fill:none;stroke:var(--line-art,#23211d);stroke-width:2"/>`;
    }
    let s=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${m[1]}"/><ellipse class="n" cx="${q(a-rx*.22)}" cy="${q(b-ry*.24)}" rx="${q(rx*.42)}" ry="${q(ry*.34)}" style="fill:${m[0]};opacity:.65"/><circle class="n" cx="${q(a-rx*.34)}" cy="${q(b-ry*.34)}" r="${q(r*.14)}" style="fill:#fff;opacity:.85"/>`;
    if(o.text){
      const dk=o.m==="sun"||o.m==="white"||o.m==="off"||o.m==="steel"||o.m==="card";
      s+=`<text x="${q(a)}" y="${q(b+1)}" font-size="${o.fs||16}" style="fill:${dk?"#1c2940":"#fff"}">${esc(o.text)}</text>`;
    }
    return s;
  };
  SIZE.motion3Ball=[50,50,50];
}

/* ═════════ 1. 일을 했다는 건 (WORK) ═════════ */
const WORK=(()=>{
  const G=9.8, RLEN=[2,4,6,8], RAD=Math.PI/180;
  const f1=v=>String(Math.round(v*10)/10);
  const track=(x=-90,w=320)=>part("pad","tr",x,0,{w,d:92,h:8});
  return {
    id:"work",title:"일을 했다는 건",sub:"힘을 준 방향으로 얼마나 움직였는지 줄(J)로 계산해요.",
    legend:SIM,key:"일 줄 힘 거리 각도 마찰 일-운동에너지 비탈 그래프 넓이",
    init:()=>({step:0,f:5,s:3,ang:0,fr:2,nf:6,t:0,rl:1}),
    enter:S=>{ S.t=0; },
    changed:(S,k)=>{ if(k==="nf") S.t=0; },
    acts:{go:(S,dt)=>{ if(S.t>=1) S.t=0; S.t=Math.min(1,S.t+dt*.75); return S.t<1; }},
    goals:[["힘과 거리로 일 구하기",0],["방향이 어긋날 때와 0 J",2],["마찰과 운동에너지 정리",4],["비탈과 그래프 넓이",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["미는 힘",S.f+" N",0],["옮긴 거리",S.s+" m",0],["한 일",S.f*S.s+" J",1]];
      if(s===1){ const fx=10*Math.cos(S.ang*RAD); return [["앞쪽 힘",f1(fx)+" N",0],["거리","4 m",0],["한 일",f1(fx*4)+" J",1]]; }
      if(s===2) return [["벽 밀기","0 J",0],["들고 걷기","0 J",0],["들어 올리기","일 있음",1]];
      if(s===3){ const wp=32, wf=-S.fr*4; return [["민 일","32 J",0],["마찰 일",wf+" J",0],["알짜 일",wp+wf+" J",1]]; }
      if(s===4){ const w=S.nf*4, v=Math.sqrt(w); return [["알짜 일",w+" J",0],["운동에너지",w+" J",1],["끝 속력",f1(v)+" m/s",1]]; }
      if(s===5){ const L=RLEN[S.rl], F=19.6*2/L; return [["비탈 길이",L+" m",0],["필요한 힘",f1(F)+" N",1],["한 일","39.2 J",0]]; }
      return [["일정한 힘","30 J",0],["커지는 힘","25 J",1]];
    },
    steps:[
      {n:"힘×거리",k:"직접 해보기",h:"힘을 주어 밀어야 일이에요",
       b:`<p>물리에서의 <b>일</b>은 힘을 준 방향으로 물체를 옮긴 양이에요. <b>일 = 힘 × 거리</b>로 구하고, 단위는 줄(J)을 써요.</p>`,
       c:S=>ctl(range("미는 힘","f",S.f,1,10,1,S.f+" N","1 N","10 N")+range("옮긴 거리","s",S.s,1,5,1,S.s+" m","1 m","5 m"))+`<p>${S.f} N으로 ${S.s} m 밀면 <b>${S.f*S.s} J</b>의 일을 해요. 힘이나 거리를 두 배로 늘리면 일도 두 배가 돼요.</p>`,
       r:`1 N의 힘으로 1 m 밀 때 한 일이 정확히 1 J이에요.`,
       scene:S=>{
         const tr=track(-95,330), cx=-210+S.s*46, c=part("motion3Cart","ct",cx,0,{z:8,text:"2 kg",m:"acc"});
         const w=S.f*S.s, b=part("bar","wb",230,0,{w:64,d:58,h:Math.max(8,w*3.4),m:"sun",grow:1});
         const fl=24+S.f*7;
         return {B:[tr,c,b],L:[under(c,`이동 ${S.s} m`),above(b,`일 ${w} J`,{tone:"sun"})],W:[{p:[[cx-54-fl,0,34],[cx-54,0,34]],tone:"acc",arrow:1,over:1},{p:[[-210,56,4],[cx,56,4]],tone:"mute"}],V:[[-260,0,0],[260,0,190]]};
       }},
      {n:"줄의 각도",k:"직접 해보기",h:"비스듬히 끌면 일부만 일이 돼요",
       b:`<p>10 N의 힘으로 수레를 4 m 끌어요. 줄을 위로 세울수록 앞으로 당기는 몫이 줄어 <b>힘 × 거리 × cos(각도)</b>가 돼요.</p>`,
       c:S=>{ const fx=10*Math.cos(S.ang*RAD), w=fx*4; return ctl(range("줄의 각도","ang",S.ang,0,90,15,S.ang+"°","수평(0°)","수직(90°)"))+`<p>앞쪽 힘은 <b>${f1(fx)} N</b>, 한 일은 <b>${f1(w)} J</b>예요. ${S.ang===0?"힘이 전부 이동 방향에 쓰여요.":S.ang===60?"60°에서는 앞쪽 힘이 딱 절반이에요.":S.ang===90?"이동 방향과 직각이라 한 일은 0 J이에요.":"위로 당기는 몫은 이동에 쓰이지 않아요."}</p>`; },
       r:`여행 가방을 낮게 눕혀 끌수록 팔 힘은 덜 들고 같은 거리를 더 편하게 옮겨요.`,
       scene:S=>{
         const tr=track(-100,260), c=part("motion3Cart","ct",-115,0,{z:8,text:"수레",m:"acc"});
         const r=S.ang*RAD, fx=10*Math.cos(r), w=fx*4, ax=-66, az=44, L=105;
         const b=part("bar","wb",220,0,{w:64,d:58,h:Math.max(6,w*4.2),m:w>0.5?"sun":"off",grow:1});
         const W=[{p:[[ax,0,az],[ax+L*Math.cos(r),0,az+L*Math.sin(r)]],tone:"acc",arrow:1,over:1}];
         if(Math.cos(r)>.05) W.push({p:[[ax,0,az],[ax+L*Math.cos(r),0,az]],tone:"sun",arrow:1,over:1});
         if(Math.sin(r)>.05) W.push({p:[[ax,0,az],[ax,0,az+L*Math.sin(r)]],tone:"mute",arrow:1,over:1});
         return {B:[tr,c,b],L:[under(c,`각도 ${S.ang}°`),above(b,`일 ${f1(w)} J`,{tone:w>0.5?"sun":"mute"})],W,V:[[-220,0,0],[250,0,185]]};
       }},
      {n:"0 J의 함정",k:"개념",h:"힘을 줘도 0 J일 때가 있어요",legend:EX,
       b:`<p>팔이 아무리 아파도 물리에서 한 일이 <b>0 J</b>인 경우가 있어요. 움직인 거리가 0이거나, 힘과 이동 방향이 직각일 때예요.</p><p>벽을 힘껏 밀거나, 무거운 상자를 들고 평지를 걸을 때는 중력에 맞서 일을 하지 않아요. 위로 들어 올릴 때만 일을 해요.</p>`,
       r:`근육은 가만히 버틸 때도 에너지를 써서 피곤해요. 다만 물체에 넘어간 역학적 일이 0 J인 거예요.`,
       scene:()=>{
         const p1=part("person","p1",-260,0,{m:"off",h:64}), w1=part("safe","w1",-195,0,{w:54,d:54,h:84,m:"navy",icon:"x"});
         const p2=part("person","p2",0,0,{m:"sun",h:64}), bx2=part("pack","bx2",0,0,{z:66,w:36,d:32,h:26,m:"card"});
         const p3=part("person","p3",225,0,{m:"acc",h:64}), bx3=part("pack","bx3",225,0,{z:98,w:36,d:32,h:26,m:"sun"});
         return {B:[p1,w1,p2,bx2,p3,bx3],
           L:[above(w1,"벽 밀기 · 0 J",{tone:"mute"}),under(p1,"거리 0 m"),above(bx2,"들고 걷기 · 0 J",{tone:"sun"}),under(p2,"힘↑ 이동→"),above(bx3,"들어 올리기 · 일!",{tone:"ok"}),under(p3,"힘↑ 이동↑")],
           W:[{p:[[-240,0,42],[-222,0,42]],tone:"bad",arrow:1,over:1},{p:[[24,0,40],[78,0,40]],tone:"sun",arrow:1,over:1},{p:[[225,0,66],[225,0,94]],tone:"acc",arrow:1,over:1}],
           V:[[-280,0,0],[270,0,155]]};
       }},
      {n:"마찰의 일",k:"직접 해보기",h:"반대쪽 힘은 음수 일을 해요",
       b:`<p>8 N으로 수레를 4 m 밀면서 바닥의 마찰력이 반대쪽으로 당겨요. 이동과 반대인 힘은 <b>음수 일</b>을 해 에너지를 빼앗아요.</p>`,
       c:S=>{ const wn=(8-S.fr)*4; return ctl(range("마찰력","fr",S.fr,0,8,1,S.fr+" N","미끄러움","거침"))+`<p>민 일 +32 J, 마찰 일 <b>${-S.fr*4} J</b>. ${wn?`남은 알짜 일 ${wn} J이 수레를 빨라지게 해요.`:"민 힘과 마찰력이 같아 알짜 일은 0 J, 속력이 늘지 않아요."}</p>`; },
       r:`마찰이 빼앗은 일만큼 바닥과 바퀴가 따뜻해지며 열에너지로 바뀌어요.`,
       scene:S=>{
         const tr=track(-205,175), c=part("motion3Cart","ct",-205,0,{z:8,text:"수레",m:"acc"});
         const b1=part("bar","b1",5,0,{w:52,d:52,h:32*4.5,m:"acc",grow:1});
         const b2=part("bar","b2",140,0,{w:52,d:52,h:Math.max(6,S.fr*4*4.5),m:"bad",grow:1});
         const b3=part("bar","b3",275,0,{w:52,d:52,h:Math.max(6,(8-S.fr)*4*4.5),m:"sun",grow:1});
         const W=[{p:[[-260,0,36],[-155,0,36]],tone:"acc",arrow:1,over:1}];
         if(S.fr) W.push({p:[[-155,0,18],[-155-S.fr*11,0,18]],tone:"bad",arrow:1,over:1});
         return {B:[tr,c,b1,b2,b3],L:[under(c,"8 N 밀기"),above(b1,"민 일 32 J"),above(b2,`마찰 −${S.fr*4} J`,{tone:"bad"}),under(b3,`알짜 ${(8-S.fr)*4} J`,{tone:"sun"})],W,V:[[-265,0,0],[305,0,175]]};
       }},
      {n:"운동에너지",k:"직접 해보기",h:"알짜 일이 운동에너지로 바뀌어요",
       b:`<p>마찰이 없는 길에서 멈춰 있던 2 kg 수레를 4 m 밀어요. 수레에 해 준 알짜 일은 고스란히 <b>운동에너지</b>가 돼요.</p>`,
       c:S=>{ const w=S.nf*4, v=Math.sqrt(w); return ctl(range("알짜힘","nf",S.nf,2,10,2,S.nf+" N","2 N","10 N")+playBtn("go","밀어 보기",16))+`<p>알짜 일 <b>${w} J</b> = 운동에너지 ½ × 2 × v². 끝 속력은 <b>${f1(v)} m/s</b>예요.</p>`; },
       r:`이 관계를 일-운동에너지 정리라고 해요. 브레이크를 밟아 멈출 때도 음수 일만큼 운동에너지가 줄어요.`,
       scene:S=>{
         const tr=track(-145,250), q=S.t, cx=-220+q*q*150, c=part("motion3Cart","ct",cx,0,{z:8,text:"2 kg",m:"acc"});
         const w=S.nf*4, now=w*(q>0?q*q:1);
         const b1=part("bar","bw",110,0,{w:56,d:54,h:Math.max(8,now*4.2),m:"acc",grow:1});
         const b2=part("bar","bk",240,0,{w:56,d:54,h:Math.max(8,now*4.2),m:"sun",grow:1});
         return {B:[tr,c,b1,b2],L:[under(c,q>0?`속력 ${f1(Math.sqrt(now))} m/s`:"정지 출발"),above(b1,`알짜 일 ${f1(now)} J`),under(b2,`운동 ${f1(now)} J`,{tone:"sun"})],W:[{p:[[cx-50-S.nf*4,0,38],[cx-50,0,38]],tone:"acc",arrow:1,over:1}],V:[[-270,0,0],[270,0,185]]};
       }},
      {n:"비탈의 거래",k:"직접 해보기",h:"힘은 줄어도 한 일은 같아요",
       b:`<p>2 kg(무게 19.6 N) 수레를 2 m 높이까지 올려요. 비탈을 길게 만들면 미는 힘은 줄지만, 밀어야 하는 거리가 늘어요.</p>`,
       c:S=>{ const L=RLEN[S.rl], F=19.6*2/L; return ctl(picks("비탈 길이","rl",["2 m (수직)","4 m","6 m","8 m"],S.rl))+`<p>필요한 힘은 <b>${f1(F)} N</b>, 밀어 올린 일은 ${f1(F)} × ${L} = <b>39.2 J</b>이에요. 마찰이 없다면 일은 줄지 않아요.</p>`; },
       r:`힘을 덜어 주는 빗면과 지레의 원리는 ‘기계’ 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const L=RLEN[S.rl], F=19.6*2/L, rw=72+L*24, rh=96;
         const rp=S.rl===0?part("bar","rp",-130,0,{w:92,d:74,h:rh,m:"steel"}):part("motion3Ramp","rp",-130,0,{w:rw,d:74,h:rh,m:"steel"});
         const cz=S.rl===0?rh:rh*.48+4;
         const c=part("motion3Cart","ct",-130,0,{z:cz,w:72,d:46,h:38,text:"2 kg",m:"acc"});
         const bf=part("bar","bf",120,0,{w:56,d:54,h:Math.max(8,F*8.5),m:"acc",grow:1});
         const bw=part("bar","bw",255,0,{w:56,d:54,h:39.2*4.2,m:"sun",grow:1});
         return {B:[rp,c,bf,bw],L:[under(rp,S.rl===0?"수직 2 m":`비탈 ${L} m`),above(bf,`힘 ${f1(F)} N`),under(bw,"한 일 39.2 J",{tone:"sun"})],W:[{p:[[-130+(S.rl===0?46:rw/2)+14,0,0],[-130+(S.rl===0?46:rw/2)+14,0,rh]],tone:"mute"}],V:[[-260,0,0],[285,0,185]]};
       }},
      {n:"그래프 넓이",k:"개념",h:"힘-거리 그래프의 넓이가 일이에요",legend:SIM,
       b:`<p>힘이 일정하면 일은 사각형 넓이(힘 × 거리)예요. 용수철처럼 밀수록 힘이 커져도 <b>힘-거리 그래프의 넓이</b>를 재면 일이 나와요.</p><p>왼쪽은 6 N으로 5 m 민 사각형(30 J), 오른쪽은 0에서 10 N까지 고르게 커지며 5 m 민 삼각형(25 J)이에요.</p>`,
       r:`힘이 곡선처럼 들쭉날쭉 변해도 잘게 나눈 막대 넓이를 모두 더하면 한 일이 돼요.`,
       scene:()=>{
         const A=seq(5,i=>part("bar","a"+i,-255+i*38,0,{w:30,d:52,h:6*15,m:"acc",grow:1,delay:i*35}));
         const B=seq(5,i=>part("bar","b"+i,85+i*38,0,{w:30,d:52,h:(i*2+1)*15,m:"sun",grow:1,delay:i*35}));
         return {B:[...A,...B],L:[above(A[2],"일정한 힘 · 30 J"),under(A[2],"6 N × 5 m"),above(B[4],"커지는 힘 · 25 J",{tone:"sun"}),under(B[2],"평균 5 N × 5 m")],V:[[-270,0,0],[270,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 2. 기존 KEEP["energy"] 확장 (6 → 8단계) ═════════ */
{
  const G=9.8, f1=v=>String(Math.round(v*10)/10);
  more(KEEP["energy"],{
    init:{em:2,ev:4,ek:0,ex:6},
    goals:[["속력 두 배, 에너지 네 배",0],["용수철에 저장한 에너지",1]],
    steps:[
      {n:"속력 제곱",k:"직접 해보기",h:"속력이 두 배면 에너지는 네 배",legend:SIM,
       b:`<p>운동에너지는 <b>½ × 질량 × 속력²</b>이에요. 속력이 두 배가 되면 에너지는 네 배로 커져요.</p>`,
       c:S=>{ const k=.5*S.em*S.ev*S.ev, h=S.ev*S.ev/(2*G); return ctl(range("질량","em",S.em,1,4,1,S.em+" kg","1 kg","4 kg")+range("속력","ev",S.ev,1,6,1,S.ev+" m/s","1 m/s","6 m/s"))+`<p>운동에너지 <b>${f1(k)} J</b>. 마찰 없이 언덕을 오르면 높이 <b>${f1(h)} m</b>까지 올라가요.</p>`; },
       r:`롤러코스터의 위치·운동에너지 전환은 ‘탈것’ 앱에서 더 자세히 다뤄요.`,
       hud:S=>{ const k=.5*S.em*S.ev*S.ev, h=S.ev*S.ev/(2*G); return [["운동에너지",f1(k)+" J",1],["오를 높이",f1(h)+" m",1]]; },
       scene:S=>{
         const k=.5*S.em*S.ev*S.ev, h=S.ev*S.ev/(2*G), frac=Math.min(1,h/1.85);
         const tr=part("pad","tr",-195,0,{w:150,d:84,h:8});
         const c=part("motion3Cart","ct",-205,0,{z:8,text:S.em+" kg",m:"acc"});
         const rp=part("motion3Ramp","hl",0,0,{w:190,d:74,h:145,m:"steel"});
         const bl=part("motion3Ball","mk",-95+frac*190,0,{z:frac*145+4,w:34,d:34,h:34,m:"sun"});
         const bar=part("bar","kb",225,0,{w:60,d:56,h:Math.max(8,k*2.5),m:"acc",grow:1});
         return {B:[tr,c,rp,bl,bar],L:[under(c,`${S.ev} m/s`),above(bl,`높이 ${f1(h)} m`,{tone:"sun"}),above(bar,`운동 ${f1(k)} J`)],W:[{p:[[-152,0,34],[-152+S.ev*12,0,34]],tone:"sun",arrow:1,over:1}],V:[[-265,0,0],[265,0,200]]};
       }},
      {n:"용수철",k:"직접 해보기",h:"눌린 용수철에도 에너지가 쌓여요",legend:SIM,
       b:`<p>용수철을 누르거나 당기면 <b>탄성 위치에너지(½ × 세기 × 길이²)</b>가 저장돼요. 손을 떼면 수레의 운동에너지로 바뀌어요.</p>`,
       c:S=>{ const k=S.ek?80:40, x=S.ex/10, e=.5*k*x*x, v=Math.sqrt(e); return ctl(picks("용수철 세기","ek",["40 N/m","80 N/m"],S.ek)+GAP+range("누른 길이","ex",S.ex,2,10,2,x.toFixed(1)+" m","0.2 m","1.0 m"))+`<p>저장된 에너지는 <b>${f1(e)} J</b>이에요. 2 kg 수레를 밀어 내면 마찰이 없을 때 <b>${f1(v)} m/s</b>로 튀어 나가요.</p>`; },
       r:`용수철을 두 배 더 누르면 에너지가 네 배가 돼요. 진동과 주기는 4장 ‘용수철과 진동’에서 이어서 배워요.`,
       hud:S=>{ const k=S.ek?80:40, x=S.ex/10, e=.5*k*x*x; return [["저장 에너지",f1(e)+" J",1],["발사 속력",f1(Math.sqrt(e))+" m/s",1]]; },
       scene:S=>{
         const k=S.ek?80:40, x=S.ex/10, e=.5*k*x*x;
         const tr=part("pad","tr",-70,0,{w:320,d:86,h:8});
         const wall={id:"wl",x:-230,y:-34,z:8,w:22,d:68,h:78,tone:"dark"};
         const len=160-x*95, cx=-208+len+48;
         const c=part("motion3Cart","ct",cx,0,{z:8,text:"2 kg",m:"acc"});
         const sp=seq(49,i=>{ const q=i/48; return [-208+len*q,11*Math.sin(q*14*Math.PI),34+11*Math.cos(q*14*Math.PI)]; });
         const bar=part("bar","eb",215,0,{w:62,d:56,h:Math.max(8,e*4.5),m:"sun",grow:1});
         return {B:[tr,wall,c,bar],L:[under(c,`누름 ${x.toFixed(1)} m`),above(bar,`탄성 ${f1(e)} J`,{tone:"sun"})],W:[{p:sp,tone:"solid thick",over:1}],V:[[-240,0,0],[255,0,195]]};
       }}
    ]
  });
}

/* ═════════ 3. 얼마나 빨리 하느냐 (POWER_) ═════════ */
const POWER_=(()=>{
  const G=9.8, f1=v=>String(Math.round(v*10)/10);
  const EFF=[["가솔린 엔진",30,"연료 열의 많은 몫이 배기가스와 냉각열로 빠져나가요."],["전기 모터",85,"마찰과 저항이 적어 넣은 전기의 대부분을 움직임으로 바꿔요."],["자전거 체인",95,"구조가 단순해 다리로 밟은 힘이 거의 그대로 바퀴에 전해져요."],["사람 근육",25,"움직일 때 몸에서 열이 많이 나기 때문에 약 4분의 1이 일이 돼요."]];
  return {
    id:"power",title:"얼마나 빨리 하느냐",sub:"같은 일이라도 짧은 시간에 끝낼수록 일률이 커져요.",
    legend:SIM,key:"일률 와트 W 마력 계단 오르기 힘 속도 효율 가전제품",
    init:()=>({step:0,pw:300,pt:3,bt:2,bm:60,st:8,pf:6,pv:3,ef:1}),
    goals:[["일률의 뜻과 시간 비교",1],["와트와 마력, 계단 계산",3],["힘×속도와 기계 효율",5],["가전제품의 와트 읽기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["한 일",S.pw+" J",0],["시간",S.pt+"초",0],["일률",f1(S.pw/S.pt)+" W",1]];
      if(s===1) return [["A 일률","50 W",0],["B 일률",f1(300/S.bt)+" W",1]];
      if(s===2) return [["1마력","약 746 W",1],["걷기","약 100 W",0]];
      if(s===3){ const w=S.bm*G*4; return [["한 일",num(w)+" J",0],["일률",num(w/S.st)+" W",1]]; }
      if(s===4) return [["힘",S.pf+" N",0],["속도",S.pv+" m/s",0],["일률",S.pf*S.pv+" W",1]];
      if(s===5){ const e=EFF[S.ef][1]; return [["유용한 일",e*10+" W",1],["열 손실",(100-e)*10+" W",0],["효율",e+"%",1]]; }
      return [["LED 전등","10 W",0],["드라이어","1,500 W",1]];
    },
    steps:[
      {n:"일률과 W",k:"직접 해보기",h:"1초에 하는 일이 일률이에요",
       b:`<p>일을 얼마나 빠르게 하는지가 <b>일률</b>이에요. <b>일률 = 한 일 ÷ 걸린 시간</b>이고, 1초에 1 J을 하면 1 W(와트)예요.</p>`,
       c:S=>ctl(range("한 일","pw",S.pw,100,600,100,S.pw+" J","100 J","600 J")+range("걸린 시간","pt",S.pt,1,6,1,S.pt+"초","1초","6초"))+`<p>${S.pw} J ÷ ${S.pt}초 = <b>${f1(S.pw/S.pt)} W</b>예요. 일을 키우거나 시간을 줄이면 일률이 커져요.</p>`,
       scene:S=>{
         const pk=part("pack","pk",-220,0,{w:64,d:58,h:34+S.pw/18,m:"acc",text:S.pw+"J",fs:14});
         const ck=part("clock","ck",-10,0,{t:S.pt/6,w:78,d:78,h:90});
         const p=S.pw/S.pt, br=part("bar","pw",210,0,{w:66,d:58,h:Math.max(10,p*.32),m:"sun",grow:1});
         return {B:[pk,ck,br],L:[under(pk,`일 ${S.pw} J`),under(ck,`시간 ${S.pt}초`),above(br,`일률 ${f1(p)} W`,{tone:"sun"})],W:[{...link(pk,ck),flow:go2(1.4,"acc")},{...link(ck,br),flow:go2(Math.max(.5,S.pt*.4),"sun")}],V:[[-250,0,0],[245,0,205]]};
       }},
      {n:"같은 일",k:"직접 해보기",h:"같은 짐을 빨리 들면 일률이 커요",
       b:`<p>A와 B가 똑같이 300 J의 일을 해요. A는 6초 걸려 50 W예요. B가 걸리는 시간을 줄여 비교해 보세요.</p>`,
       c:S=>{ const pb=300/S.bt; return ctl(range("B가 걸린 시간","bt",S.bt,1,6,1,S.bt+"초","1초 (빠름)","6초 (같음)"))+`<p>둘 다 한 일은 300 J로 같지만, B의 일률은 <b>${f1(pb)} W</b>로 A의 <b>${f1(pb/50)}배</b>예요.</p>`; },
       r:`자동차의 최고 출력이 크면 같은 언덕을 더 짧은 시간에 오를 수 있어요.`,
       scene:S=>{
         const pb=300/S.bt;
         const ca=part("clock","ca",-200,-105,{t:1,w:68,d:68,h:78}), ba=part("bar","ba",115,-105,{w:60,d:54,h:50*.62,m:"steel",grow:1});
         const cb=part("clock","cb",-200,105,{t:S.bt/6,w:68,d:68,h:78}), bb=part("bar","bb",115,105,{w:60,d:54,h:Math.max(10,pb*.62),m:"sun",grow:1});
         return {B:[ca,ba,cb,bb],L:[above(ca,"A · 6초"),above(ba,"A · 50 W",{tone:"mute"}),under(cb,`B · ${S.bt}초`),above(bb,`B · ${f1(pb)} W`,{tone:"sun"})],W:[{...link(ca,ba),flow:go2(2.4,"acc",1)},{...link(cb,bb),flow:go2(.4+S.bt*.32,"sun",2)}],V:[[-240,-135,0],[185,140,205]]};
       }},
      {n:"와트와 마력",k:"개념",h:"746 W쯤이 1마력이에요",legend:"일상과 기계의 대략적인 일률 크기 비교예요(높이는 비교용 눈금).",
       b:`<p>엔진이나 모터에는 <b>마력(hp)</b>도 자주 써요. 1마력은 약 <b>746 W</b>(미터법 마력은 약 735 W)로, 말이 무거운 짐을 끌어올리던 일률에서 나왔어요.</p><p>사람이 편히 걸을 때는 약 100 W, 소형차 엔진은 100마력(약 75 kW) 안팎이에요.</p>`,
       r:`큰 일률은 1,000 W를 묶어 1 kW(킬로와트)로 적어요.`,
       scene:()=>{
         const vals=[["걷기","100 W",42,"acc"],["자전거","300 W",76,"green"],["1마력","746 W",112,"sun"],["소형차","75 kW",182,"violet"]];
         const B=vals.map(([,,h,m],i)=>part("bar","h"+i,-240+i*160,0,{w:62,d:56,h,m,grow:1,delay:i*50}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${vals[i][0]} ${vals[i][1]}`,{tone:i===2?"sun":"mute"})),V:[[-280,0,0],[280,0,200]]};
       }},
      {n:"계단 오르기",k:"직접 해보기",h:"계단을 오를 때 내 일률은?",
       b:`<p>높이 4 m인 계단을 올라가요. 몸무게 × 9.8 × 4 m만큼 일을 하고, 이를 걸린 시간으로 나누면 내 일률이 나와요.</p>`,
       c:S=>{ const w=S.bm*G*4, p=w/S.st; return ctl(range("몸무게","bm",S.bm,40,80,10,S.bm+" kg","40 kg","80 kg")+range("오르는 시간","st",S.st,4,20,2,S.st+"초","뛰기(4초)","천천히(20초)"))+`<p>한 일 <b>${num(w)} J</b>, 일률 <b>${num(p)} W</b>예요. ${p>500?"전력 질주에 가까워 오래 버티기 힘들어요.":p>250?"빠르게 오르는 운동 강도예요.":"편안히 걸어 오르는 수준이에요."}</p>`; },
       scene:S=>{
         const p=S.bm*G*4/S.st;
         const st=part("motion3Ramp","st",-140,0,{w:190,d:76,h:112,stair:6,m:"steel"});
         const pr=part("person","pr",-125,0,{z:58,h:58,m:p>450?"bad":p>250?"sun":"acc"});
         const br=part("bar","pb",205,0,{w:64,d:56,h:Math.max(10,p*.22),m:p>450?"bad":"sun",grow:1});
         return {B:[st,pr,br],L:[under(st,"높이 4 m 계단"),above(pr,`${S.bm} kg · ${S.st}초`),above(br,`일률 ${num(p)} W`,{tone:p>450?"bad":"sun"})],V:[[-250,0,0],[245,0,200]]};
       }},
      {n:"힘×속도",k:"직접 해보기",h:"일정한 속도로 밀면 힘 × 속도예요",
       b:`<p>거리 ÷ 시간이 속도이므로, <b>일률 = 힘 × 속도</b>로도 구해요. 같은 속도를 유지하려면 맞서는 힘과 속도를 곱한 일률이 필요해요.</p>`,
       c:S=>ctl(range("미는 힘","pf",S.pf,2,10,2,S.pf+" N","2 N","10 N")+range("일정한 속도","pv",S.pv,1,5,1,S.pv+" m/s","1 m/s","5 m/s"))+`<p>${S.pf} N × ${S.pv} m/s = <b>${S.pf*S.pv} W</b>가 필요해요. 속도를 높이려면 더 큰 힘이나 더 큰 일률이 필요해요.</p>`,
       r:`자전거 기어를 낮추면 속도는 줄지만 같은 일률로 더 큰 힘을 내어 언덕을 오를 수 있어요.`,
       scene:S=>{
         const tr=track(-120,250), c=part("motion3Cart","ct",-120,0,{z:8,text:"수레",m:"acc"});
         const p=S.pf*S.pv, br=part("bar","pb",220,0,{w:64,d:56,h:Math.max(10,p*3.6),m:"sun",grow:1});
         return {B:[tr,c,br],L:[under(c,`힘 ${S.pf} N · ${S.pv} m/s`),above(br,`일률 ${p} W`,{tone:"sun"})],W:[{p:[[-170-S.pf*7,0,34],[-170,0,34]],tone:"acc",arrow:1,over:1},{p:[[-70,0,34],[-70+S.pv*18,0,34]],tone:"sun",arrow:1,over:1}],V:[[-250,0,0],[255,0,195]]};
       }},
      {n:"기계 효율",k:"직접 해보기",h:"넣은 에너지가 다 일이 되진 않아요",legend:"대표적인 조건에서 어림한 효율 예시예요.",
       b:`<p>기계에 1,000 W를 넣어도 일부는 열과 소리로 빠져나가요. <b>효율 = 유용한 일 ÷ 넣은 에너지 × 100%</b>예요.</p>`,
       c:S=>{ const [nm,e,msg]=EFF[S.ef]; return ctl(picks("기계 고르기","ef",EFF.map(x=>x[0]),S.ef))+`<p>${nm}의 효율은 약 <b>${e}%</b>예요. 1,000 W 중 <b>${e*10} W</b>가 일이 되고 ${(100-e)*10} W는 열로 나가요. ${msg}</p>`; },
       r:`엔진과 기어가 힘과 속도를 바꾸는 이야기는 ‘기계’ 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const e=EFF[S.ef][1];
         const inp=part("bar","in",-230,0,{w:58,d:54,h:150,m:"navy"});
         const mc=part("chip","mc",-40,0,{w:88,d:88,icon:"gear",m:"sun"});
         const ok=part("bar","ok",195,-95,{w:58,d:54,h:Math.max(8,e*1.5),m:"green",grow:1});
         const ht=part("bar","ht",195,95,{w:58,d:54,h:Math.max(8,(100-e)*1.5),m:"bad",grow:1});
         return {B:[inp,mc,ok,ht],L:[above(inp,"입력 1,000 W",{tone:"mute"}),under(mc,EFF[S.ef][0]),above(ok,`일 ${e*10} W`,{tone:"ok"}),under(ht,`열 ${(100-e)*10} W`,{tone:"bad"})],W:[{...link(inp,mc),flow:go2(1.2,"acc")},{...link(mc,ok,{at:85}),flow:go2(1.4,"green",2)},{...link(mc,ht,{at:85}),flow:go2(1.8,"bad",1)}],V:[[-260,-120,0],[240,125,180]]};
       }},
      {n:"가전 와트",k:"개념",h:"열을 내는 가전은 와트가 커요",legend:"대표적인 소비전력 어림값이에요. 제품마다 달라요.",
       b:`<p>가전제품 뒷면의 <b>W</b>는 1초에 쓰는 전기 에너지예요. 빛이나 바람을 내는 기기는 수십 W지만, 열을 내는 기기는 1,000 W를 훌쩍 넘어요.</p><p>1,500 W 드라이어를 10분(600초) 쓰면 90만 J의 에너지를 써요.</p>`,
       r:`전압과 전류를 곱해 전력(W)을 구하는 원리는 ‘전기와 자기’ 앱에서 더 자세히 다뤄요.`,
       scene:()=>{
         const items=[["LED 등","10 W",18,"green"],["노트북","60 W",40,"acc"],["전자레인지","1,000 W",135,"sun"],["드라이어","1,500 W",185,"bad"]];
         const B=items.map(([,,h,m],i)=>part("bar","g"+i,-240+i*160,0,{w:62,d:56,h,m,grow:1,delay:i*50}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${items[i][0]} ${items[i][1]}`,{tone:i===3?"bad":i===2?"sun":"mute"})),V:[[-275,0,0],[275,0,200]]};
       }}
    ]
  };
  function track(x,w){ return part("pad","tr",x,0,{w,d:86,h:8}); }
})();

/* ═════════ 4. 기존 KEEP["momentum"] 확장 (6 → 8단계) ═════════ */
{
  const f1=v=>String(Math.round(v*10)/10), sg=v=>(v>0?"+":"")+f1(v);
  more(KEEP["momentum"],{
    init:{lm:2,rv:2,ma:2,mb:2},
    goals:[["반대 방향 운동량 더하기",0],["가벼운 수레와 무거운 수레",1]],
    steps:[
      {n:"반대 방향",k:"직접 해보기",h:"마주 오면 운동량이 서로 빼져요",legend:SIM,
       b:`<p>오른쪽을 <b>+</b>, 왼쪽을 <b>−</b>로 잡아요. 마주 달리던 두 수레가 부딪혀 붙으면 두 운동량을 부호째 더한 쪽으로 움직여요.</p>`,
       c:S=>{ const p1=S.lm*2, p2=-2*S.rv, pt=p1+p2, vf=pt/(S.lm+2); return ctl(range("왼쪽 수레 질량 (+2 m/s)","lm",S.lm,1,4,1,S.lm+" kg","1 kg","4 kg")+range("오른쪽 수레 속도 (2 kg)","rv",S.rv,1,4,1,"−"+S.rv+" m/s","−1 m/s","−4 m/s"))+`<p>운동량 합은 +${p1} + (${p2}) = <b>${sg(pt)} kg·m/s</b>. ${pt===0?"딱 0이 되어 부딪힌 자리에서 <b>멈춰요.</b>":`둘이 붙어 <b>${sg(vf)} m/s</b>로 ${pt>0?"오른쪽":"왼쪽"}으로 가요.`}</p>`; },
       r:`운동량은 크기뿐 아니라 방향을 함께 따지는 값이라 반대쪽끼리는 상쇄돼요.`,
       hud:S=>{ const pt=S.lm*2-2*S.rv, vf=pt/(S.lm+2); return [["총 운동량",sg(pt)+" kg·m/s",1],["붙은 뒤 속도",sg(vf)+" m/s",1]]; },
       scene:S=>{
         const p1=S.lm*2, p2=-2*S.rv, pt=p1+p2, vf=pt/(S.lm+2);
         const tr=part("pad","tr",0,30,{w:460,d:90,h:8});
         const ca=part("motion3Cart","ca",-135,30,{z:8,text:S.lm+" kg",m:"acc"});
         const cb=part("motion3Cart","cb",135,30,{z:8,text:"2 kg",m:"sun"});
         const ba=part("bar","pa",-135,-105,{w:54,d:48,h:Math.max(8,p1*15),m:"acc",grow:1});
         const bb=part("bar","pb",135,-105,{w:54,d:48,h:Math.max(8,-p2*15),m:"sun",grow:1});
         const W=[{p:[[-82,30,34],[-82+p1*10,30,34]],tone:"acc",arrow:1,over:1},{p:[[82,30,34],[82+p2*10,30,34]],tone:"sun",arrow:1,over:1}];
         if(Math.abs(vf)>.05) W.push({p:[[0,95,8],[vf*42,95,8]],tone:"bad",arrow:1,over:1});
         return {B:[tr,ca,cb,ba,bb],L:[above(ba,`+${p1}`),above(bb,`${p2}`,{tone:"sun"}),under(ca,"+2 m/s"),under(cb,`−${S.rv} m/s`),{id:"res",x:0,y:125,z:8,dy:16,text:pt===0?"합 0 · 그 자리 멈춤":`붙은 뒤 ${sg(vf)} m/s`,tone:pt===0?"ok":"bad"}],W,V:[[-250,-130,0],[250,145,160]]};
       }},
      {n:"질량 차이",k:"직접 해보기",h:"가벼운 것과 무거운 것이 맞으면",legend:SIM,
       b:`<p>수레 A가 +4 m/s로 멈춰 있던 수레 B와 튕겨요. 두 수레의 질량에 따라 A가 뒤로 튕길지, 멈출지, 계속 갈지가 달라져요.</p>`,
       c:S=>{ const v1=4*(S.ma-S.mb)/(S.ma+S.mb), v2=8*S.ma/(S.ma+S.mb); return ctl(range("달리는 수레 A","ma",S.ma,1,5,1,S.ma+" kg","1 kg","5 kg")+range("멈춘 수레 B","mb",S.mb,1,5,1,S.mb+" kg","1 kg","5 kg"))+`<p>충돌 뒤 A는 <b>${sg(v1)} m/s</b>, B는 <b>${sg(v2)} m/s</b>예요. ${S.ma<S.mb?"가벼운 A가 뒤로 튕겨 나가요.":S.ma===S.mb?"질량이 같아 A가 딱 멈추고 운동량을 다 넘겨요.":"무거운 A가 B를 밀고 계속 앞으로 가요."}</p>`; },
       r:`어느 경우든 A가 잃은 운동량과 B가 얻은 운동량의 크기는 정확히 같아요.`,
       hud:S=>{ const v1=4*(S.ma-S.mb)/(S.ma+S.mb), v2=8*S.ma/(S.ma+S.mb); return [["충돌 뒤 A",sg(v1)+" m/s",1],["충돌 뒤 B",sg(v2)+" m/s",1],["총 운동량",4*S.ma+" kg·m/s",0]]; },
       scene:S=>{
         const v1=4*(S.ma-S.mb)/(S.ma+S.mb), v2=8*S.ma/(S.ma+S.mb);
         const tr=part("pad","tr",0,20,{w:480,d:90,h:8});
         const xa=-85+v1*26, xb=65+v2*18;
         const ca=part("motion3Cart","ca",xa,20,{z:8,text:S.ma+" kg",m:"acc"});
         const cb=part("motion3Cart","cb",xb,20,{z:8,text:S.mb+" kg",m:"sun"});
         const W=[];
         if(Math.abs(v1)>.05) W.push({p:[[xa,20,76],[xa+v1*24,20,76]],tone:"acc",arrow:1,over:1});
         W.push({p:[[xb,20,76],[xb+v2*18,20,76]],tone:"sun",arrow:1,over:1});
         return {B:[tr,ca,cb],L:[above(ca,Math.abs(v1)<.05?"A 멈춤":`A ${sg(v1)} m/s`),under(cb,`B ${sg(v2)} m/s`,{tone:"sun"})],W,V:[[-260,-30,0],[260,80,120]]};
       }}
    ]
  });
}

/* ═════════ 5. 충격량과 안전 (IMPULSE) ═════════ */
const IMPULSE=(()=>{
  const f1=v=>String(Math.round(v*10)/10);
  const KDT=[.05,.15,.25], CDT=[.1,.2,.4,.8];
  return {
    id:"impulse",title:"충격량과 안전",sub:"멈추는 시간을 늘리면 몸이 받는 평균 힘이 확 줄어요.",
    legend:SIM,key:"충격량 힘 시간 에어백 안전벨트 무릎 착지 공 받기 헬멧",
    init:()=>({step:0,if_:6,it:3,st:20,knee:2,gt:5,ct:1}),
    goals:[["충격량 = 힘 × 시간",0],["시간을 늘려 힘 줄이기",2],["착지와 공 받기의 요령",4],["충격량 모양과 헬멧의 속",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const dt=S.it*.5, imp=S.if_*dt; return [["충격량",f1(imp)+" N·s",1],["2 kg 속력",f1(imp/2)+" m/s",1]]; }
      if(s===1){ const dt=S.st/100; return [["충격량","20 N·s",0],["평균 힘",num(20/dt)+" N",1]]; }
      if(s===2) return [["안전벨트","몸을 잡아 줘요",0],["에어백","시간을 늘려 줘요",1]];
      if(s===3){ const dt=KDT[S.knee]; return [["멈추는 시간",dt+"초",0],["평균 알짜힘",num(200/dt)+" N",1]]; }
      if(s===4){ const dt=S.gt/100; return [["공의 충격량","3 N·s",0],["손이 받는 힘",num(3/dt)+" N",1]]; }
      if(s===5){ const dt=CDT[S.ct]; return [["충격량","24 N·s",0],["평균 힘",num(24/dt)+" N",1]]; }
      return [["바깥 껍질","힘을 분산",0],["안쪽 폼","시간을 늘림",1]];
    },
    steps:[
      {n:"충격량",k:"직접 해보기",h:"힘과 시간을 곱하면 충격량이에요",
       b:`<p>물체에 준 힘과 그 시간이 길수록 운동량이 크게 바뀌어요. <b>충격량 = 힘 × 시간</b>(단위 N·s)이고, 바뀐 운동량과 같아요.</p>`,
       c:S=>{ const dt=S.it*.5, imp=S.if_*dt; return ctl(range("미는 힘","if_",S.if_,2,10,2,S.if_+" N","2 N","10 N")+range("미는 시간","it",S.it,1,6,1,dt.toFixed(1)+"초","0.5초","3.0초"))+`<p>${S.if_} N × ${dt.toFixed(1)}초 = <b>${f1(imp)} N·s</b>. 멈춰 있던 2 kg 수레가 <b>${f1(imp/2)} m/s</b>로 빨라져요.</p>`; },
       scene:S=>{
         const dt=S.it*.5, imp=S.if_*dt;
         const tr=part("pad","tr",-145,0,{w:220,d:86,h:8});
         const c=part("motion3Cart","ct",-155,0,{z:8,text:"2 kg",m:"acc"});
         const ck=part("clock","ck",40,0,{t:dt/3,w:74,d:74,h:84});
         const br=part("bar","ib",220,0,{w:62,d:56,h:Math.max(10,imp*6),m:"sun",grow:1});
         return {B:[tr,c,ck,br],L:[under(c,`속력 ${f1(imp/2)} m/s`),under(ck,`${dt.toFixed(1)}초`),above(br,`충격량 ${f1(imp)} N·s`,{tone:"sun"})],W:[{p:[[-210-S.if_*6,0,34],[-210,0,34]],tone:"acc",arrow:1,over:1}],V:[[-270,0,0],[255,0,195]]};
       }},
      {n:"시간 늘리기",k:"직접 해보기",h:"오래 멈추면 평균 힘이 줄어요",
       b:`<p>5 kg 수레가 4 m/s로 달리다 멈춰요. 필요한 충격량은 <b>20 N·s</b>로 같아요. 멈추는 시간을 늘리면 평균 힘은 어떻게 될까요?</p>`,
       c:S=>{ const dt=S.st/100, F=20/dt; return ctl(range("멈추는 시간","st",S.st,5,50,5,dt.toFixed(2)+"초","0.05초 (딱딱)","0.50초 (푹신)"))+`<p>평균 힘은 20 ÷ ${dt.toFixed(2)} = <b>${num(F)} N</b>이에요. ${S.st<=10?"아주 짧은 순간에 멈춰 힘이 크게 치솟아요.":S.st>=35?"푹신하게 오래 멈춰 힘이 크게 줄었어요.":"시간을 두 배 늘릴 때마다 힘은 절반으로 줄어요."}</p>`; },
       scene:S=>{
         const dt=S.st/100, F=20/dt, cw=10+S.st*1.4;
         const tr=part("pad","tr",-110,0,{w:270,d:86,h:8});
         const c=part("motion3Cart","ct",-165,0,{z:8,text:"5 kg",m:"acc"});
         const pad=part("pack","pd",25-cw/2,0,{z:8,w:cw,d:62,h:54,m:S.st>=25?"green":"sun"});
         const wl={id:"wl",x:25,y:-34,z:8,w:22,d:68,h:80,tone:"dark"};
         const br=part("bar","fb",210,0,{w:62,d:56,h:Math.max(10,F*.46),m:F>200?"bad":F>90?"sun":"green",grow:1});
         return {B:[tr,c,pad,wl,br],L:[under(c,"20 N·s 멈춤"),under(pad,`완충 ${dt.toFixed(2)}초`),above(br,`평균 힘 ${num(F)} N`,{tone:F>200?"bad":"ok"})],V:[[-240,0,0],[250,0,200]]};
       }},
      {n:"벨트·에어백",k:"개념",h:"몸이 다치지 않게 시간을 벌어요",legend:EX,
       b:`<p>차가 급히 멈출 때도 몸은 관성 때문에 계속 앞으로 가려 해요. <b>안전벨트</b>는 몸이 단단한 곳에 부딪히지 않도록 붙잡아 줘요.</p><p><b>에어백</b>은 푹신한 주머니로 멈추는 시간을 늘리고, 힘을 넓은 면적으로 나눠 몸이 받는 충격을 줄여 줘요.</p>`,
       r:`안전벨트를 매야 몸이 제자리에 고정되어 에어백이 알맞은 위치에서 충격을 받아 줄 수 있어요.`,
       scene:()=>{
         const c1=part("motion3Cart","c1",-225,-40,{w:86,d:50,h:46,m:"bad",text:"딱딱"});
         const w1={id:"w1",x:-175,y:-65,z:0,w:20,d:56,h:76,tone:"dark"};
         const b1=part("bar","b1",-110,105,{w:54,d:48,h:145,m:"bad"});
         const c2=part("motion3Cart","c2",125,-40,{w:98,d:50,h:46,m:"green",cush:1,cm:"sun",text:"완충"});
         const w2={id:"w2",x:185,y:-65,z:0,w:20,d:56,h:76,tone:"dark"};
         const b2=part("bar","b2",215,105,{w:54,d:48,h:42,m:"green"});
         return {B:[c1,w1,b1,c2,w2,b2],L:[above(c1,"짧은 시간 멈춤",{tone:"bad"}),under(b1,"큰 힘",{tone:"bad"}),above(c2,"에어백·벨트",{tone:"ok"}),under(b2,"작은 힘",{tone:"ok"})],V:[[-270,-90,0],[260,150,155]]};
       }},
      {n:"무릎 착지",k:"직접 해보기",h:"무릎을 굽혀 착지하는 까닭",
       b:`<p>50 kg인 사람이 뛰어내려 바닥에 닿는 순간 속력이 4 m/s예요(충격량 200 N·s). 무릎을 굽혀 멈추는 시간을 늘려 보세요.</p>`,
       c:S=>{ const dt=KDT[S.knee], F=200/dt; return ctl(picks("착지 자세","knee",["곧게 펴기 (0.05초)","살짝 굽히기 (0.15초)","깊게 굽히기 (0.25초)"],S.knee))+`<p>속도를 멈추는 평균 알짜힘은 <b>${num(F)} N</b>이에요. ${S.knee===0?"무릎에 아주 큰 힘이 한꺼번에 실려요.":S.knee===1?"힘이 3분의 1로 줄었어요.":"깊게 굽히니 힘이 5분의 1로 크게 줄었어요."}</p>`; },
       r:`체조 매트나 운동화 깔창도 같은 원리로 발이 멈추는 시간을 늘려 관절을 지켜 줘요.`,
       scene:S=>{
         const dt=KDT[S.knee], F=200/dt, ph=[80,66,52][S.knee];
         const mt=part("pad","mt",-140,0,{w:150,d:110,h:12,m:"green"});
         const pr=part("person","pr",-140,0,{z:12,h:ph,m:S.knee===0?"bad":S.knee===1?"sun":"green"});
         const br=part("bar","kb",170,0,{w:66,d:58,h:Math.max(10,F*.046),m:S.knee===0?"bad":S.knee===1?"sun":"green",grow:1});
         return {B:[mt,pr,br],L:[under(mt,`멈춤 ${dt}초`),above(pr,["곧게 착지","살짝 굽힘","깊게 굽힘"][S.knee]),above(br,`알짜힘 ${num(F)} N`,{tone:S.knee===0?"bad":"ok"})],V:[[-220,0,0],[220,0,200]]};
       }},
      {n:"공 받기",k:"직접 해보기",h:"손을 뒤로 빼며 받으면 안 아파요",
       b:`<p>0.15 kg 야구공이 20 m/s로 날아와요(충격량 3 N·s). 손을 딱 버티지 않고 뒤로 빼며 받으면 손이 받는 힘이 줄어요.</p>`,
       c:S=>{ const dt=S.gt/100, F=3/dt; return ctl(range("공을 멈추는 시간","gt",S.gt,1,10,1,dt.toFixed(2)+"초","0.01초 (버팀)","0.10초 (뒤로 뺌)"))+`<p>손이 받는 평균 힘은 <b>${num(F)} N</b>이에요. ${S.gt<=2?"손바닥이 얼얼할 만큼 큰 힘이 순간적으로 와요.":"글러브를 쓰고 손을 뒤로 빼면 아주 부드럽게 받을 수 있어요."}</p>`; },
       scene:S=>{
         const dt=S.gt/100, F=3/dt, gx=-45+S.gt*10;
         const bl=part("motion3Ball","bl",-190,0,{z:24,w:46,d:46,h:46,m:"white"});
         const gl=part("pack","gl",gx,0,{z:14,w:46,d:64,h:58,m:"card",text:"글러브",fs:11});
         const br=part("bar","gb",215,0,{w:62,d:56,h:Math.max(10,F*.6),m:F>120?"bad":F>55?"sun":"green",grow:1});
         return {B:[bl,gl,br],L:[above(bl,"공 20 m/s"),under(gl,`빼는 시간 ${dt.toFixed(2)}초`),above(br,`힘 ${num(F)} N`,{tone:F>120?"bad":"ok"})],W:[{p:[[-160,0,46],[gx-30,0,46]],tone:"acc",arrow:1,over:1}],V:[[-230,0,0],[255,0,200]]};
       }},
      {n:"시간별 비교",k:"직접 해보기",h:"넓이는 같아도 높이가 달라요",
       b:`<p>충격량이 <b>24 N·s</b>로 같을 때, 멈추는 시간에 따라 힘-시간 막대가 어떻게 바뀌는지 비교해 보세요.</p>`,
       c:S=>{ const dt=CDT[S.ct], F=24/dt; return ctl(picks("멈추는 시간","ct",["0.1초","0.2초","0.4초","0.8초"],S.ct))+`<p>${num(F)} N × ${dt}초 = <b>24 N·s</b>. 시간이 길어지면 막대가 옆으로 넓어지고 높이(평균 힘)는 낮아져요.</p>`; },
       r:`충격량은 힘-시간 그래프의 넓이와 같아요. 안전 설계의 목표는 넓이는 그대로 두고 최대 높이를 낮추는 거예요.`,
       scene:S=>{
         const ws=[26,42,68,108], xs=[-220,-105,35,205];
         const B=CDT.map((dt,i)=>part("bar","t"+i,xs[i],0,{w:ws[i],d:54,h:24/dt*.76,m:i===S.ct?(i===0?"bad":"sun"):"steel",grow:1}));
         const dt=CDT[S.ct];
         return {B,L:[...B.map((b,i)=>under(b,`${CDT[i]}초`,{tone:i===S.ct?"sun":"mute"})),above(B[S.ct],`${num(24/dt)} N`,{tone:S.ct===0?"bad":"sun"})],V:[[-250,0,0],[275,0,200]]};
       }},
      {n:"헬멧의 속",k:"개념",h:"푹신한 속이 찌그러지며 지켜 줘요",legend:EX,
       b:`<p>자전거 헬멧은 두 겹으로 머리를 지켜요. 바깥의 단단한 껍질은 뾰족한 충격을 넓게 퍼뜨려 줘요.</p><p>안쪽의 <b>발포 스펀지(폼)</b>는 부딪힐 때 천천히 찌그러지며 머리가 멈추는 시간을 늘려, 뇌에 전해지는 힘을 줄여 줘요.</p>`,
       r:`충격을 받아 한 번 찌그러진 헬멧 폼은 원래대로 돌아오지 않으니, 큰 충격 뒤에는 새 헬멧으로 바꿔야 해요.`,
       scene:()=>{
         const hm=part("motion3Ball","hm",-165,0,{w:140,d:140,h:140,shell:1});
         const b1=part("bar","h1",95,0,{w:60,d:54,h:165,m:"bad"});
         const b2=part("bar","h2",235,0,{w:60,d:54,h:48,m:"green"});
         return {B:[hm,b1,b2],L:[above(hm,"껍질 + 완충 폼",{tone:"sun"}),under(hm,"헬멧 단면"),above(b1,"헬멧 없음 · 큰 힘",{tone:"bad"}),under(b2,"헬멧 착용 · 작은 힘",{tone:"ok"})],V:[[-250,0,0],[275,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 6. 튕김과 달라붙음 (COLLIDE) ═════════ */
const COLLIDE=(()=>{
  const f1=v=>String(Math.round(v*10)/10), sg=v=>(v>0?"+":"")+f1(v), RAD=Math.PI/180;
  const BALLS=[["찰흙",0,"card"],["농구공",.7,"sun"],["테니스공",.8,"green"],["탁구공",.9,"white"]];
  return {
    id:"collision",title:"튕김과 달라붙음",sub:"부딪힌 뒤 튕길지 달라붙을지에 따라 남은 에너지가 달라져요.",
    legend:SIM,key:"탄성 충돌 비탄성 충돌 완전 비탄성 열 소리 반발 계수 당구공",
    init:()=>({step:0,re:6,v0:4,m2:2,bt:1,q1:4,q2:0,ang:30}),
    goals:[["탄성과 비탄성 충돌",1],["달라붙기와 사라진 에너지",3],["반발 계수로 튀는 높이",4],["직선과 두 방향 당구공",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["총 운동량","8 kg·m/s",0],["운동에너지","16 J 유지",1],["열","0 J",0]];
      if(s===1){ const e=S.re/10, kf=8*(1+e*e), q=16-kf; return [["반발 계수",e.toFixed(1),0],["남은 운동",f1(kf)+" J",1],["열·소리",f1(q)+" J",1]]; }
      if(s===2){ const vf=2*S.v0/(2+S.m2), k0=S.v0*S.v0, kf=.5*(2+S.m2)*vf*vf; return [["붙은 속도",f1(vf)+" m/s",1],["남은 운동",f1(kf)+" J",0],["열·소리",f1(k0-kf)+" J",1]]; }
      if(s===3) return [["총 운동량","보존됨",0],["총 에너지","보존됨",1]];
      if(s===4){ const e=BALLS[S.bt][1], h1=4*e*e; return [["반발 계수",e.toFixed(1),0],["첫 튀김 높이",f1(h1)+" m",1]]; }
      if(s===5) return [["충돌 뒤 흰 공",sg(S.q2)+" m/s",1],["충돌 뒤 노란 공",sg(S.q1)+" m/s",1]];
      const r=S.ang*RAD; return [["흰 공",f1(4*Math.sin(r))+" m/s",1],["노란 공",f1(4*Math.cos(r))+" m/s",1],["사이 각","90°",0]];
    },
    steps:[
      {n:"탄성 충돌",k:"개념",h:"운동량도 운동에너지도 그대로예요",
       b:`<p>두 물체가 부딪힌 뒤 운동량 합과 운동에너지 합이 모두 유지되는 것을 <b>탄성 충돌</b>이라고 해요.</p><p>2 kg 수레가 4 m/s로 멈춘 2 kg 수레에 정면으로 맞으면, 운동에너지 16 J이 고스란히 넘어가고 열로 잃는 몫은 0 J이에요.</p>`,
       r:`현실에서는 당구공이나 쇠구슬 충돌이 탄성 충돌에 가깝지만, 아주 작은 소리와 열은 생겨요.`,
       scene:()=>{
         const tr=part("pad","tr",-125,0,{w:250,d:86,h:8});
         const ca=part("motion3Cart","ca",-185,0,{z:8,text:"0 m/s",m:"off"});
         const cb=part("motion3Cart","cb",-60,0,{z:8,text:"4 m/s",m:"acc"});
         const b1=part("bar","b1",115,0,{w:58,d:54,h:150,m:"acc"});
         const b2=part("bar","b2",245,0,{w:58,d:54,h:8,m:"steel"});
         return {B:[tr,ca,cb,b1,b2],L:[under(ca,"A 멈춤"),above(cb,"B가 4 m/s로"),above(b1,"운동 16 J"),under(b2,"열 0 J",{tone:"ok"})],W:[{p:[[-10,0,34],[42,0,34]],tone:"acc",arrow:1,over:1}],V:[[-260,0,0],[280,0,175]]};
       }},
      {n:"비탄성 충돌",k:"직접 해보기",h:"현실의 부딪힘은 에너지가 줄어요",
       b:`<p>실제 물체는 부딪힐 때 찌그러졌다 펴지며 에너지를 잃어요. <b>반발 계수(e)</b>가 1보다 작을수록 덜 튕기는 <b>비탄성 충돌</b>이에요.</p>`,
       c:S=>{ const e=S.re/10, va=2*(1-e), vb=2*(1+e), kf=8*(1+e*e), q=16-kf; return ctl(range("반발 계수 e","re",S.re,0,10,2,e.toFixed(1),"0.0 (달라붙음)","1.0 (완전 탄성)"))+`<p>A는 ${f1(va)} m/s, B는 ${f1(vb)} m/s. 총 운동량은 늘 8 kg·m/s지만, <b>${f1(q)} J</b>이 열과 소리로 바뀌어요.</p>`; },
       scene:S=>{
         const e=S.re/10, va=2*(1-e), vb=2*(1+e), kf=8*(1+e*e), q=16-kf;
         const tr=part("pad","tr",-130,0,{w:270,d:86,h:8});
         const ca=part("motion3Cart","ca",-185+va*14,0,{z:8,text:f1(va),m:"acc"});
         const cb=part("motion3Cart","cb",-75+vb*14,0,{z:8,text:f1(vb),m:"sun"});
         const b1=part("bar","bk",115,0,{w:58,d:54,h:Math.max(8,kf*9.5),m:"acc",grow:1});
         const b2=part("bar","bq",245,0,{w:58,d:54,h:Math.max(8,q*9.5),m:"bad",grow:1});
         return {B:[tr,ca,cb,b1,b2],L:[above(ca,`A ${f1(va)} m/s`),under(cb,`B ${f1(vb)} m/s`,{tone:"sun"}),above(b1,`운동 ${f1(kf)} J`),under(b2,`열·소리 ${f1(q)} J`,{tone:q>0.1?"bad":"ok"})],V:[[-265,0,0],[280,0,180]]};
       }},
      {n:"달라붙기",k:"직접 해보기",h:"붙어 가면 운동에너지가 가장 많이 줄어요",
       b:`<p>두 수레가 부딪혀 한 덩어리로 붙는 것을 <b>완전 비탄성 충돌</b>(e = 0)이라고 해요. 붙은 뒤 속도는 <b>총 운동량 ÷ 총 질량</b>이에요.</p>`,
       c:S=>{ const vf=2*S.v0/(2+S.m2), k0=S.v0*S.v0, kf=.5*(2+S.m2)*vf*vf; return ctl(range("A의 처음 속력 (2 kg)","v0",S.v0,2,6,1,S.v0+" m/s","2 m/s","6 m/s")+range("멈춰 있던 B 질량","m2",S.m2,1,4,1,S.m2+" kg","1 kg","4 kg"))+`<p>붙은 뒤 속력은 <b>${f1(vf)} m/s</b>. 처음 ${k0} J 중 <b>${f1(k0-kf)} J</b>이 열과 변형으로 바뀌어요.</p>`; },
       scene:S=>{
         const vf=2*S.v0/(2+S.m2), k0=S.v0*S.v0, kf=.5*(2+S.m2)*vf*vf, q=k0-kf;
         const tr=part("pad","tr",-145,0,{w:240,d:86,h:8});
         const ca=part("motion3Cart","ca",-192,0,{z:8,w:88,text:"2 kg",m:"acc"});
         const cb=part("motion3Cart","cb",-102,0,{z:8,w:88,text:S.m2+" kg",m:"sun"});
         const b1=part("bar","bk",80,0,{w:54,d:52,h:Math.max(8,kf*4.5),m:"acc",grow:1});
         const b2=part("bar","bq",215,0,{w:54,d:52,h:Math.max(8,q*4.5),m:"bad",grow:1});
         return {B:[tr,ca,cb,b1,b2],L:[under(ca,"붙은 뒤"),above(cb,`${f1(vf)} m/s`,{tone:"sun"}),above(b1,`운동 ${f1(kf)} J`),under(b2,`열 ${f1(q)} J`,{tone:"bad"})],W:[{p:[[-54,0,34],[-54+vf*18,0,34]],tone:"sun",arrow:1,over:1}],V:[[-255,0,0],[260,0,185]]};
       }},
      {n:"에너지의 행방",k:"개념",h:"사라진 게 아니라 모양이 바뀌어요",legend:EX,
       b:`<p>비탄성 충돌에서 운동에너지가 줄어도 에너지가 우주에서 사라진 건 아니에요.</p><p>줄어든 만큼 물체가 찌그러지는 <b>변형 에너지</b>, 따뜻해지는 <b>열에너지</b>, 쾅 울리는 <b>소리 에너지</b>로 나뉘어 전체 합은 그대로예요.</p>`,
       r:`찰흙 두 덩이를 세게 부딪히면 찰흙의 온도가 아주 조금 올라가요.`,
       scene:()=>{
         const ca=part("motion3Cart","ca",-235,0,{w:88,text:"충돌",m:"acc"});
         const cb=part("motion3Cart","cb",-143,0,{w:88,text:"순간",m:"sun"});
         const b1=part("bar","e1",115,-120,{w:54,d:48,h:96,m:"acc"});
         const b2=part("bar","e2",115,0,{w:54,d:48,h:84,m:"bad"});
         const b3=part("bar","e3",115,120,{w:54,d:48,h:34,m:"sun"});
         return {B:[ca,cb,b1,b2,b3],L:[under(ca,"처음 운동에너지"),above(b1,"남은 운동"),above(b2,"열·변형",{tone:"bad"}),under(b3,"소리",{tone:"sun"})],W:[{...link(cb,b1,{at:-10}),flow:go2(1.4,"acc",2)},{...link(cb,b2,{at:-10}),flow:go2(1.4,"bad",2)},{...link(cb,b3,{at:-10}),flow:go2(1.8,"sun",1)}],V:[[-280,-140,0],[175,160,130]]};
       }},
      {n:"튀는 높이",k:"직접 해보기",h:"반발 계수의 제곱만큼 튀어 올라요",legend:"대표적인 공의 반발 계수 어림값이에요. 공기저항은 뺐어요.",
       b:`<p>4 m 높이에서 공을 떨어뜨려요. 튕길 때마다 속력이 e배가 되고, 높이는 속력의 제곱에 비례해 <b>e²배</b>씩 줄어요.</p>`,
       c:S=>{ const [nm,e]=BALLS[S.bt], h1=4*e*e, h2=h1*e*e; return ctl(picks("공 고르기","bt",BALLS.map(x=>`${x[0]} (${x[1].toFixed(1)})`),S.bt))+`<p>${nm}은 첫 번째에 <b>${f1(h1)} m</b>, 두 번째에 <b>${f1(h2)} m</b> 튀어 올라요. ${e===0?"반발 계수가 0이라 바닥에 철썩 붙어요.":"e가 1에 가까울수록 여러 번 높게 튀어요."}</p>`; },
       scene:S=>{
         const [,e,m]=BALLS[S.bt], hs=[4,4*e*e,4*Math.pow(e,4),4*Math.pow(e,6)], xs=[-225,-75,75,225], sc=36;
         const fl=part("pad","fl",0,0,{w:540,d:90,h:8});
         const B=hs.map((h,i)=>part("motion3Ball","b"+i,xs[i],0,{z:8+h*sc,w:42,d:42,h:42,m,flat:e===0&&i>0?.32:0}));
         const W=[];
         for(let i=0;i<3;i++){
           const z1=28+hs[i]*sc, z2=28+hs[i+1]*sc, xm=(xs[i]+xs[i+1])/2;
           W.push({p:[[xs[i],0,z1],[xm,0,12],[xs[i+1],0,z2]],tone:e?"acc":"mute"});
         }
         return {B:[fl,...B],L:[above(B[0],"4.0 m"),under(B[1],`${f1(hs[1])} m`,{tone:e?"sun":"mute"}),above(B[2],`${f1(hs[2])} m`,{tone:"mute"}),under(B[3],`${f1(hs[3])} m`,{tone:"mute"})],W,V:[[-270,0,0],[270,0,210]]};
       }},
      {n:"당구공 직선",k:"직접 해보기",h:"같은 질량이 정면으로 맞으면 속도를 바꿔요",
       b:`<p>질량이 똑같은 두 당구공이 한 줄에서 탄성 충돌해요. 신기하게도 부딪힌 뒤 두 공은 <b>서로의 속도를 맞바꿔요.</b></p>`,
       c:S=>ctl(range("흰 공 처음 속도","q1",S.q1,1,5,1,"+"+S.q1+" m/s","+1 m/s","+5 m/s")+range("노란 공 처음 속도","q2",S.q2,-3,2,1,sg(S.q2)+" m/s","−3 m/s","+2 m/s"))+`<p>충돌 뒤 흰 공은 <b>${sg(S.q2)} m/s</b>, 노란 공은 <b>+${S.q1} m/s</b>로 가요. ${S.q2===0?"멈춰 있던 공을 맞히면 흰 공이 그 자리에 딱 멈춰요.":"둘의 운동량 합과 운동에너지 합이 모두 유지돼요."}</p>`,
       scene:S=>{
         const tb=part("pad","tb",0,0,{w:460,d:130,h:10,m:"green"});
         const x1=-95+S.q2*16, x2=55+S.q1*18;
         const b1=part("motion3Ball","b1",x1,0,{z:10,w:48,d:48,h:48,m:"white",text:"1"});
         const b2=part("motion3Ball","b2",x2,0,{z:10,w:48,d:48,h:48,m:"sun",text:"2"});
         const W=[{p:[[x2,0,66],[x2+S.q1*18,0,66]],tone:"sun",arrow:1,over:1}];
         if(S.q2) W.push({p:[[x1,0,66],[x1+S.q2*20,0,66]],tone:"acc",arrow:1,over:1});
         return {B:[tb,b1,b2],L:[under(b1,S.q2?`흰 공 ${sg(S.q2)} m/s`:"흰 공 멈춤"),above(b2,`노란 공 +${S.q1} m/s`,{tone:"sun"})],W,V:[[-250,-70,0],[250,70,115]]};
       }},
      {n:"두 방향 충돌",k:"직접 해보기",h:"스치듯 맞으면 90°로 갈라져요",
       b:`<p>흰 공(4 m/s)이 멈춘 노란 공을 살짝 비켜 맞혀요. 가로·세로 운동량이 따로 보존되어 두 공은 항상 <b>90° 직각</b>으로 갈라져요.</p>`,
       c:S=>{ const r=S.ang*RAD, v1=4*Math.sin(r), v2=4*Math.cos(r); return ctl(range("어긋난 각도","ang",S.ang,15,75,15,S.ang+"°","정면 가까이","살짝 스치기"))+`<p>흰 공은 <b>${f1(v1)} m/s</b>, 노란 공은 <b>${f1(v2)} m/s</b>로 날아가요. 가로·세로 성분을 나눠 더하면 처음과 같아요.</p>`; },
       r:`마찰과 공의 회전이 없는 이상적인 탄성 충돌일 때 정확히 90°가 돼요.`,
       scene:S=>{
         const r=S.ang*RAD, v1=4*Math.sin(r), v2=4*Math.cos(r), k=44;
         const tb=part("pad","tb",0,0,{w:430,d:250,h:10,m:"green"});
         const hx=-55, hy=0;
         const x1=hx+v1*Math.sin(r)*k, y1=hy-v1*Math.cos(r)*k;
         const x2=hx+v2*Math.cos(r)*k, y2=hy+v2*Math.sin(r)*k;
         const b1=part("motion3Ball","b1",x1,y1,{z:10,w:44,d:44,h:44,m:"white",text:"1"});
         const b2=part("motion3Ball","b2",x2,y2,{z:10,w:44,d:44,h:44,m:"sun",text:"2"});
         const W=[{p:[[-200,0,30],[hx,hy,30]],tone:"mute",arrow:1,over:1},{p:[[hx,hy,30],[x1,y1,30]],tone:"acc",arrow:1,over:1},{p:[[hx,hy,30],[x2,y2,30]],tone:"sun",arrow:1,over:1}];
         return {B:[tb,b1,b2],L:[{id:"hit",x:-170,y:25,z:10,dy:26,text:"사이 각 90°",tone:"ok"},above(b1,`흰 공 ${f1(v1)} m/s`),under(b2,`노란 공 ${f1(v2)} m/s`,{tone:"sun"})],W,V:[[-230,-135,0],[230,135,100]]};
       }}
    ]
  };
})();
