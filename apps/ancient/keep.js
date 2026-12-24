/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const EXAMPLE="설명을 위해 단순하게 계산한 예시예요.";
const G=9.8;

// 실제 피치 반지름으로 맞물리는 톱니바퀴와 회전 바늘 도우미
const gear=(id,cx,cy,cz,N,m,td,t,rot,tone="")=>{
  const D=N*m+td;
  return {id,x:cx-D/2,y:cy,z:cz-D/2,w:D,d:t,h:D,axis:"y",p:gearP(N,td/D),rot,tone};
};
const hand=(id,cx,cy,cz,len,wid,t,rot,tone="")=>{
  const S=len*2, hw=wid/2/S;
  return {id,x:cx-len,y:cy,z:cz-len,w:S,d:t,h:S,axis:"y",p:[[-hw,-.12],[hw,-.12],[hw*.68,.5],[-hw*.68,.5]],rot,tone};
};
const meshR=(rotA,nA,nB)=>-rotA*(nA/nB)+Math.PI-(.16/nB)*2*Math.PI;
const meshL=(rotB,nB,nC)=>-rotB*(nB/nC)+Math.PI*(nB/nC)-(.16/nC)*2*Math.PI;

/* ═════════ 1. 피라미드 쌓기 ═════════ */
const L1=(()=>{
  const MASS=2500, W_KN=MASS*G/1000, PERSON_N=250, H_RAMP=10, MU_RAMP=.30, BEAM_L=4;
  const SURF=[{n:"마른 모래",mu:.60},{n:"젖은 모래",mu:.30},{n:"통나무",mu:.12}];
  const HYPS=[
    {n:"직선 경사로",desc:"5°로 147m를 오르려면 길이가 약 1.7km나 돼요. 끌기는 쉽지만 흙이 엄청나게 들어요."},
    {n:"둘레 경사로",desc:"옆면을 감아 오르면 흙은 크게 줄어요. 대신 모서리마다 무거운 썰매를 돌리기 어려워요."},
    {n:"내부·지렛대",desc:"안쪽 경사로와 꼭대기 지렛대를 함께 썼다는 설이에요. 직접 증거는 아직 찾는 중이에요."}
  ];
  const ppl=kn=>Math.ceil(kn*1000/PERSON_N);
  const rampCalc=deg=>{
    const r=deg*Math.PI/180, fg=W_KN*Math.sin(r), ff=W_KN*MU_RAMP*Math.cos(r);
    return {r,fg,ff,f:fg+ff,len:H_RAMP/Math.sin(r)};
  };
  const leverCalc=dOut=>{
    const dIn=BEAM_L-dOut, ma=dIn/dOut;
    return {dOut,dIn,ma,f:W_KN/ma};
  };
  const pyrBlocks=n=>n*(n+1)*(2*n+1)/6;
  const pyrBottomShare=n=>{
    if(n<2) return 100;
    const bot=Math.ceil(n/2);
    let s=0; for(let k=n;k>n-bot;k--) s+=k*k;
    return Math.round(s/pyrBlocks(n)*100);
  };
  const ground=(w=420,d=160)=>({id:"grd",x:-w/2,y:-d/2,z:0,w,d,h:10,tone:"thin"});

  return {id:"pyramid",title:"피라미드 쌓기",sub:"무거운 돌을 마찰·경사로·지렛대의 힘 계산으로 옮겨 봐요.",legend:EXAMPLE,real:"실제로는",
    init:()=>({step:0,surf:1,ang:10,dOut:1.0,lv:4,hyp:0}),
    enter:()=>{},
    acts:{},
    goals:[["마찰을 줄이는 썰매와 바닥",1],["경사로의 힘과 길이 맞바꾸기",2],["지렛대로 힘 줄이기",3],["돌 수 계산과 여러 건축 가설",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["돌 무게",`${W_KN.toFixed(1)} kN`,1],["들 때 인원",`${ppl(W_KN)}명`,0]];
      if(s===1){ const f=W_KN*SURF[S.surf].mu; return [["마찰 계수",SURF[S.surf].mu.toFixed(2),1],["끄는 힘",`${f.toFixed(1)} kN`,1],["인원",`${ppl(f)}명`,0]]; }
      if(s===2){ const c=rampCalc(S.ang); return [["끄는 힘",`${c.f.toFixed(1)} kN`,1],["경사로 길이",`${c.len.toFixed(0)} m`,1],["인원",`${ppl(c.f)}명`,0]]; }
      if(s===3){ const c=leverCalc(S.dOut); return [["힘 이득",`${c.ma.toFixed(1)}배`,1],["누를 힘",`${c.f.toFixed(1)} kN`,1],["인원",`${ppl(c.f)}명`,0]]; }
      if(s===4) return [["높이",`${S.lv}층`,1],["필요한 돌",`${pyrBlocks(S.lv)}개`,1],[`아래 ${Math.ceil(S.lv/2)}층`,`${pyrBottomShare(S.lv)}%`,0]];
      return [["선택 가설",HYPS[S.hyp].n,1],["건축 기록","남아 있지 않음",0]];
    },
    steps:[
      {n:"큰 돌 하나",k:"개념",h:"2.5톤 돌은 바로 들기 어려워요",
       b:`<p>보통 석회암 돌 하나는 약 <b>2.5톤(24.5 kN)</b>이에요. 한 사람이 250 N씩 낸다면 바로 드는 데만 98명이 필요해요.</p><p>그래서 돌을 드는 대신 끌고, 기울이고, 받쳐서 힘을 나눴어요.</p>`,
       r:`쿠푸왕 대피라미드는 약 230만 개의 돌로 세워졌다고 추정돼요.`,
       scene:()=>{
         const st={id:"stone",x:-125,y:-38,z:10,w:92,d:76,h:72,face:"2.5톤",fs:20};
         const fb={id:"fbar",x:108,y:-28,z:10,w:56,d:56,h:136,tone:"bad",grow:1};
         return {B:[ground(420,160),st,fb],W:[{p:[[-79,0,86],[-79,0,152]],tone:"bad",arrow:1,over:1}],
           L:[above(st,"석회암 1개",{dy:-22}),above(fb,"들기 24.5kN",{tone:"sun",dy:-22})]};
       }},
      {n:"썰매와 마찰",k:"직접 해보기",h:"바닥을 바꾸면 끄는 힘이 줄어요",
       b:`<p>끄는 힘은 <b>무게 × 마찰 계수</b>예요. 바닥을 바꿔 필요한 힘과 사람 수를 비교해 보세요.</p>`,
       c:S=>{ const sf=SURF[S.surf], f=W_KN*sf.mu;
         return ctl(picks("바닥 조건","surf",SURF.map(x=>x.n),S.surf))+`<p><b>${f.toFixed(1)} kN(${ppl(f)}명)</b>이 들어요. ${S.surf===0?"마른 모래가 썰매 앞에 쌓여 저항이 커요.":S.surf===1?"벽화에도 나오듯 물을 뿌리면 마찰이 절반쯤 줄어요.":"통나무가 구르면 미끄럼 마찰보다 힘이 훨씬 덜 들어요."}</p>`; },
       scene:S=>{
         const f=W_KN*SURF[S.surf].mu, zB=S.surf===2?28:10;
         const B=[{id:"grd",x:-210,y:-72,z:0,w:420,d:144,h:10,tone:S.surf===1?"acc thin":S.surf===2?"thin":"sun thin"}];
         if(S.surf===2) for(let i=0;i<4;i++) B.push({id:"rol"+i,x:-144+i*30,y:-44,z:10,w:18,d:88,h:18,...WHEEL,tone:"dark"});
         const sled={id:"sled",x:-152,y:-42,z:zB,w:116,d:84,h:10,tone:"sun"};
         const nose=prism("nose",[[-36,zB],[-16,zB+14],[-26,zB+14],[-36,zB+10]],{axis:"y",y:-42,t:84,tone:"sun"});
         const st={id:"stone",x:-144,y:-36,z:zB+10,w:88,d:72,h:66,face:"2.5톤",fs:19};
         const fb={id:"fbar",x:88,y:-4,z:10,w:54,d:54,h:10+f/W_KN*136,tone:S.surf===0?"bad":"acc",grow:1};
         const fr={id:"fref",x:152,y:-64,z:10,w:46,d:46,h:146,tone:"ghost"};
         B.push(sled,nose,st,fb,fr);
         return {B,W:[{p:[[-14,0,zB+16],[72,0,zB+16]],tone:"acc",arrow:1,over:1}],
           L:[above(fb,`끄기 ${f.toFixed(1)}kN`,{tone:"sun",dy:-20}),above(fr,"들기 24.5kN",{tone:"mute",dy:-20})],
           V:[[-210,-72,0],[210,72,175]]};
       }},
      {n:"경사로의 힘",k:"직접 해보기",h:"완만할수록 힘은 줄고 길이는 길어져요",
       b:`<p>필요한 힘은 <b>무게 × (sinθ + 0.3 × cosθ)</b>예요. 10m를 올릴 때 각도를 바꿔 보세요.</p>`,
       c:S=>{ const c=rampCalc(S.ang);
         return ctl(range("경사각 θ","ang",S.ang,5,30,1,`${S.ang}°`,"완만함 5°","가파름 30°"))+`<p>힘 <b>${c.f.toFixed(1)} kN</b>(중력 ${c.fg.toFixed(1)}+마찰 ${c.ff.toFixed(1)}), 경사로 길이 <b>${c.len.toFixed(0)} m</b>예요.</p>`; },
       scene:S=>{
         const c=rampCalc(S.ang), hz=Math.round(210*Math.tan(c.r));
         const ramp=prism("ramp",[[-170,10],[40,10],[40,10+hz]],{axis:"y",y:-42,t:84,tone:"dark"});
         const plat={id:"plat",x:40,y:-42,z:10,w:62,d:84,h:Math.max(12,hz)};
         const mx=-65, mz=10+hz/2, sw=56, sh=42;
         const cx=mx-sh/2*Math.sin(c.r), cz=mz+sh/2*Math.cos(c.r);
         const st={id:"stone",x:cx-sw/2,y:-28,z:cz-sh/2,w:sw,d:56,h:sh,axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:c.r,tone:"sun"};
         const fb={id:"fbar",x:144,y:-27,z:10,w:54,d:54,h:10+c.f/W_KN*136,tone:S.ang>20?"bad":"acc",grow:1};
         const ax1=cx+sw/2*Math.cos(c.r), az1=cz+sw/2*Math.sin(c.r);
         return {B:[ground(420,150),ramp,plat,st,fb],
           W:[{p:[[ax1,0,az1],[ax1+44*Math.cos(c.r),0,az1+44*Math.sin(c.r)]],tone:"sun",arrow:1,over:1}],
           L:[{id:"pang",x:-75,y:52,z:10,dy:24,text:`경사 ${S.ang}° · ${c.len.toFixed(0)}m`},above(fb,`${c.f.toFixed(1)}kN`,{tone:"sun",dy:-20})],
           V:[[-210,-75,0],[210,75,185]]};
       }},
      {n:"지렛대의 원리",k:"직접 해보기",h:"받침점이 돌에 가까울수록 힘이 줄어요",
       b:`<p>4m 지렛대는 <b>힘 × 손 팔 = 무게 × 돌 팔</b>로 균형을 이뤄요. 받침점을 옮겨 보세요.</p>`,
       c:S=>{ const c=leverCalc(S.dOut);
         return ctl(range("받침점~돌 거리","dOut",S.dOut,.4,2.0,.2,`${S.dOut.toFixed(1)} m`,"0.4 m","2.0 m"))+`<p>손 팔 <b>${c.dIn.toFixed(1)} m</b>로 힘이 <b>${c.ma.toFixed(1)}배</b> 줄어 <b>${c.f.toFixed(1)} kN</b>으로 누르면 돼요.</p>`; },
       scene:S=>{
         const c=leverCalc(S.dOut), fx=-130+S.dOut*65;
         const fulc=prism("fulc",[[fx-18,10],[fx+18,10],[fx,42]],{axis:"y",y:-16,t:32,tone:"dark"});
         const beam={id:"beam",x:-162,y:-14,z:42,w:294,d:28,h:12,tone:"sun"};
         const st={id:"stone",x:-162,y:-26,z:54,w:64,d:52,h:54,face:"2.5톤",fs:16};
         const fb={id:"fbar",x:152,y:-25,z:10,w:50,d:50,h:10+c.f/W_KN*130,tone:"acc",grow:1};
         return {B:[ground(420,150),fulc,beam,st,fb],
           W:[{p:[[124,0,122],[124,0,58]],tone:"acc",arrow:1,over:1}],
           L:[above(st,"돌 24.5kN",{tone:"mute",dy:-20}),above(fb,`힘 ${c.f.toFixed(1)}kN`,{tone:"sun",dy:-20})],
           V:[[-210,-75,0],[210,75,170]]};
       }},
      {n:"돌 수와 높이",k:"직접 해보기",h:"높이가 2배면 돌은 몇 배가 될까요?",
       b:`<p>위에서부터 1², 2², 3²… 개씩 쌓아요. 3층은 14개, 6층은 91개로 6.5배예요. 층이 많아질수록 8배에 가까워져요.</p>`,
       c:S=>{ const tot=pyrBlocks(S.lv), sh=pyrBottomShare(S.lv);
         return ctl(range("쌓는 높이","lv",S.lv,1,6,1,`${S.lv}층`,"1층","6층"))+`<p>총 <b>${tot}개</b>. ${S.lv>=2?`아래 ${Math.ceil(S.lv/2)}층에 전체 돌의 <b>${sh}%</b>가 들어가요.`:"한 층만 올릴 때는 돌 1개면 돼요."}</p>`; },
       scene:S=>{
         const B=[ground(320,320)];
         for(let i=0;i<S.lv;i++){
           const side=(S.lv-i)*40;
           B.push({id:"pyr"+i,x:-side/2,y:-side/2,z:10+i*22,w:side,d:side,h:22,tone:i===S.lv-1?"sun":"",delay:i*40});
         }
         return {B,L:[{id:"pcnt",x:0,y:0,z:10+S.lv*22,dy:-26,text:`총 ${pyrBlocks(S.lv)}개`,tone:"sun"},{id:"pbase",x:0,y:135,z:10,dy:24,text:`바닥 ${S.lv}×${S.lv}칸`,tone:"mute"}],
           V:[[-160,-160,0],[160,160,175]]};
       }},
      {n:"남은 수수께끼",k:"직접 해보기",h:"실제 방법은 여러 설이 있어요",
       b:`<p>정확히 어떻게 쌓았는지 기록이 없어 지금도 <b>여러 가설</b>이 있어요.</p>`,
       c:S=>ctl(picks("대표 가설","hyp",["직선","둘레","내부·지렛대"],S.hyp))+`<p>${HYPS[S.hyp].desc}</p>`,
       scene:S=>{
         const B=[ground(420,260)], ox=-30, oy=-20;
         for(let i=0;i<5;i++){
           const side=(5-i)*38;
           B.push({id:"pyr"+i,x:ox-side/2,y:oy-side/2,z:10+i*22,w:side,d:side,h:22,tone:S.hyp===2&&i===4?"ghost":""});
         }
         const W=[];
         if(S.hyp===0){
           B.push(prism("hramp",[[ox+96,10],[206,10],[ox+96,98]],{axis:"y",y:oy-20,t:40,tone:"acc"}));
           W.push({p:[[196,oy,24],[ox+104,oy,104]],tone:"sun",arrow:1,over:1});
         }else if(S.hyp===1){
           B.push(prism("wr1",[[ox-95,10],[ox+95,10],[ox+95,54],[ox-95,24]],{axis:"y",y:oy+96,t:18,tone:"acc"}));
           B.push(prism("wr2",[[ox+96,54],[ox+114,54],[ox+114,98],[ox+96,98]],{axis:"y",y:oy-75,t:170,tone:"acc"}));
           W.push({p:[[ox-85,oy+105,28],[ox+105,oy+105,60],[ox+105,oy-60,104]],tone:"sun",arrow:1,over:1});
         }else{
           B.push({id:"hblk",x:ox-36,y:oy-12,z:102,w:24,d:24,h:22,tone:"acc"});
           B.push(rod("hlev",[ox-20,120],[ox+56,144],{y:oy+14,t:12,width:10,tone:"sun"}));
           W.push({p:[[ox-65,oy+65,24],[ox+65,oy+65,48],[ox+65,oy-65,72],[ox-45,oy-65,96]],tone:"sun",arrow:1,over:1});
         }
         return {B,W,L:[{id:"phyp",x:ox,y:oy,z:134,dy:-24,text:HYPS[S.hyp].n,tone:"sun"}],V:[[-210,-130,0],[210,130,165]]};
       }}
    ]};
})();

/* ═════════ 2. 성 짓기 ═════════ */
const L2=(()=>{
  const SITES=[
    {n:"평지",exp:"4면 모두",adv:"방어할 면 많음",desc:"사방에서 적이 올 수 있어 벽과 해자를 더 튼튼히 둘러야 해요."},
    {n:"언덕 위",exp:"오르막 4면",adv:"경사·시야 유리",desc:"적이 비탈을 올라야 해서 공성 무기를 대기가 어렵고 시야가 넓어요."},
    {n:"강 굽이",exp:"입구 1곳",adv:"3면 자연 해자",desc:"세 면이 강으로 막혀 좁은 입구 한쪽만 집중해 지키면 돼요."}
  ];
  const GATES=[
    {n:"다리 열림",lv:0,desc:"평소에는 도개교를 내려 사람과 수레가 해자를 건너 드나들어요."},
    {n:"다리 올림",lv:2,desc:"적이 오면 사슬로 다리를 세워 해자와 문 앞을 한꺼번에 막아요."},
    {n:"쇠창살 닫힘",lv:3,desc:"안쪽의 무거운 쇠창살까지 내리면 문 돌파가 훨씬 어려워져요."}
  ];
  const WALL_H=12, T_WALL_X=130, T_WALL_H=18, LAUNCH_Z=6;
  const blindDist=deg=>WALL_H/Math.tan(deg*Math.PI/180);
  const traj=(ang,v0)=>{
    const r=ang*Math.PI/180, vx=v0*Math.cos(r), vz=v0*Math.sin(r);
    const tLand=(vz+Math.sqrt(vz*vz+2*G*LAUNCH_Z))/G;
    const range=vx*tLand, tPeak=vz/G, hMax=LAUNCH_Z+vz*vz/(2*G), xPeak=vx*tPeak;
    const tw=T_WALL_X/vx, zw=LAUNCH_Z+vz*tw-.5*G*tw*tw;
    const hitWall=tw<=tLand&&zw>=0&&zw<=T_WALL_H;
    const overWall=tw<=tLand&&zw>T_WALL_H;
    const tEnd=hitWall?tw:tLand;
    const status=hitWall?"성벽 명중!":overWall?"성벽 넘김!":"성벽 앞 낙하";
    return {vx,vz,tLand,range,hMax,xPeak,tw,zw,hitWall,overWall,tEnd,status};
  };
  const ptAt=(tr,t)=>[-176+tr.vx*t*2.12,12,10+Math.max(0,LAUNCH_Z+tr.vz*t-.5*G*t*t)*2.12];

  return {id:"castle",title:"성 짓기",sub:"지형과 성벽, 사각지대, 투석기 포물선으로 성의 구조를 봐요.",legend:"공기 저항을 뺀 단순 계산 예시예요.",real:"실제로는",
    init:()=>({step:0,site:1,gate:1,tower:1,aim:45,ang:45,vel:36,ft:0}),
    enter:S=>{ S.ft=0; },
    changed:(S,k)=>{ if(k==="ang"||k==="vel") S.ft=0; },
    acts:{fire:S=>{ const tr=traj(S.ang,S.vel); if(S.ft>=tr.tEnd) S.ft=0; S.ft=Math.min(tr.tEnd,S.ft+.09); return S.ft<tr.tEnd; }},
    goals:[["지형을 이용한 성의 자리",0],["성벽·돌출 탑·해자와 문",2],["활 각도와 사각지대 계산",3],["투석기 포물선 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["성터",SITES[S.site].n,1],["공격받는 쪽",SITES[S.site].exp,1]];
      if(s===1) return [["방어 구조","성벽 + 돌출 탑 4개",0],["핵심","벽 옆면 감시",0]];
      if(s===2) return [["성문 상태",GATES[S.gate].n,1],["방어 장벽",`${GATES[S.gate].lv}겹`,1]];
      if(s===3){ const d=blindDist(S.aim); return [["탑 모양",S.tower?"둥근 탑":"네모 탑",1],["사각지대",`${d.toFixed(1)} m`,1]]; }
      if(s===4) return [["에너지원","무거운 추의 낙하",0],["원리","짧은 팔↓ → 긴 팔↗",0]];
      const tr=traj(S.ang,S.vel);
      return [["거리",`${(tr.hitWall?T_WALL_X:tr.range).toFixed(0)} m`,1],["최고 높이",`${tr.hMax.toFixed(0)} m`,0],["결과",tr.status,1]];
    },
    steps:[
      {n:"성의 자리",k:"직접 해보기",h:"좋은 자리가 성벽 절반을 대신해요",
       b:`<p>언덕이나 강을 끼고 성을 세우면 적은 돌을 쓰고도 방어력이 크게 올라가요.</p>`,
       c:S=>ctl(picks("성터 고르기","site",SITES.map(x=>x.n),S.site))+`<p>${SITES[S.site].desc}</p>`,
       scene:S=>{
         const B=[], W=[]; let kz=12;
         if(S.site===0){
           B.push({id:"g0",x:-190,y:-150,z:0,w:380,d:300,h:12,tone:"thin"});
           W.push({p:[[-175,0,22],[-70,0,22]],tone:"bad",arrow:1,over:1},{p:[[175,0,22],[70,0,22]],tone:"bad",arrow:1,over:1},
                  {p:[[0,-135,22],[0,-66,22]],tone:"bad",arrow:1,over:1},{p:[[0,135,22],[0,66,22]],tone:"bad",arrow:1,over:1});
         }else if(S.site===1){
           B.push({id:"g0",x:-190,y:-150,z:0,w:380,d:300,h:18,tone:"thin"},
                  {id:"g1",x:-138,y:-110,z:18,w:276,d:220,h:22},{id:"g2",x:-90,y:-76,z:40,w:180,d:152,h:24,tone:"sun thin"});
           kz=64;
           W.push({p:[[-175,0,22],[-75,0,68]],tone:"bad",arrow:1,over:1},{p:[[175,0,22],[75,0,68]],tone:"bad",arrow:1,over:1},
                  {p:[[0,135,22],[0,64,68]],tone:"bad",arrow:1,over:1});
         }else{
           B.push({id:"rN",x:-190,y:-150,z:0,w:380,d:58,h:8,tone:"acc thin"},
                  {id:"rW",x:-190,y:-92,z:0,w:72,d:242,h:8,tone:"acc thin"},
                  {id:"rE",x:118,y:-92,z:0,w:72,d:242,h:8,tone:"acc thin"},
                  {id:"g0",x:-116,y:-90,z:0,w:232,d:240,h:12,tone:"thin"});
           W.push({p:[[0,140,22],[0,66,22]],tone:"bad",arrow:1,over:1});
         }
         const keep={id:"keep",x:-44,y:-44,z:kz,w:88,d:88,h:72,tone:"dark",face:"본성",fs:20};
         B.push(keep);
         return {B,W,L:[above(keep,SITES[S.site].adv,{tone:"sun",dy:-22})],V:[[-190,-150,0],[190,150,155]]};
       }},
      {n:"성벽과 탑",k:"개념",h:"탑을 벽 밖으로 빼서 옆면을 지켜요",
       b:`<p>두꺼운 성벽만으로는 벽 밑에 붙은 적을 막기 어려워요. 모서리에 <b>돌출 탑</b>을 세우면 벽 옆면을 따라 화살을 쏠 수 있어요.</p>`,
       r:`둥근 탑은 모서리가 없어 투석기 돌이 튕겨 나가고, 땅굴로 무너뜨리기도 어려웠어요.`,
       scene:()=>{
         const B=[
           {id:"g0",x:-186,y:-164,z:0,w:372,d:328,h:10,tone:"thin"},
           {id:"keep",x:-40,y:-58,z:10,w:80,d:68,h:84,tone:"dark",face:"본성",fs:19},
           {id:"wN",x:-110,y:-118,z:10,w:220,d:18,h:44},
           {id:"wW",x:-128,y:-100,z:10,w:18,d:200,h:44},
           {id:"wE",x:110,y:-100,z:10,w:18,d:200,h:44},
           {id:"wSL",x:-110,y:100,z:10,w:84,d:18,h:44},
           {id:"wSR",x:26,y:100,z:10,w:84,d:18,h:44},
           {id:"tNW",x:-154,y:-144,z:10,w:44,d:44,h:68,...CYL,tone:"sun"},
           {id:"tNE",x:110,y:-144,z:10,w:44,d:44,h:68,...CYL,tone:"sun"},
           {id:"tSW",x:-154,y:100,z:10,w:44,d:44,h:68,...CYL,tone:"sun"},
           {id:"tSE",x:110,y:100,z:10,w:44,d:44,h:68,...CYL,tone:"sun"}
         ];
         return {B,W:[{p:[[132,-95,62],[132,95,62]],tone:"acc",arrow:1,over:1},{p:[[-105,122,62],[105,122,62]],tone:"acc",arrow:1,over:1}],
           L:[above(B[7],"돌출 탑",{tone:"sun",dy:-20}),above(B[1],"본성",{tone:"mute",dy:-20})]};
       }},
      {n:"해자와 성문",k:"직접 해보기",h:"가장 약한 성문을 겹겹이 지켜요",
       b:`<p>성문 앞에 <b>해자(물길)</b>를 파고 <b>도개교</b>와 <b>쇠창살</b>로 겹쳐 막아요.</p>`,
       c:S=>ctl(picks("성문 상태","gate",GATES.map(g=>g.n),S.gate))+`<p>${GATES[S.gate].desc}</p>`,
       scene:S=>{
         const B=[
           {id:"g0",x:-186,y:-90,z:0,w:372,d:106,h:10,tone:"thin"},
           {id:"moat",x:-186,y:18,z:0,w:372,d:80,h:8,tone:"acc thin"},
           {id:"road",x:-56,y:100,z:0,w:112,d:62,h:10,tone:"thin"},
           {id:"wSL",x:-156,y:-44,z:10,w:124,d:42,h:64},
           {id:"wSR",x:32,y:-44,z:10,w:124,d:42,h:64},
           {id:"arch",x:-32,y:-44,z:58,w:64,d:42,h:16,tone:"dark"}
         ];
         if(S.gate===2) B.push({id:"port",x:-28,y:-24,z:10,w:56,d:10,h:46,tone:"bad"});
         else B.push({id:"port",x:-28,y:-24,z:76,w:56,d:10,h:8,tone:"dark"});
         if(S.gate===0) B.push({id:"brg",x:-28,y:18,z:10,w:56,d:82,h:8,tone:"sun"});
         else B.push({id:"brg",x:-28,y:2,z:10,w:56,d:12,h:62,tone:"sun"});
         const W=S.gate===0?[{p:[[-24,-2,72],[-24,84,18]],tone:"mute",over:1},{p:[[24,-2,72],[24,84,18]],tone:"mute",over:1}]:[];
         return {B,W,L:[{id:"pmt",x:-120,y:62,z:10,dy:24,text:"해자(물길)"},{id:"pgt",x:96,y:-22,z:78,dy:-22,text:GATES[S.gate].n,tone:"sun"}],
           V:[[-190,-90,0],[190,165,110]]};
       }},
      {n:"활의 사각지대",k:"직접 해보기",h:"내려쏘는 각도가 좁으면 사각지대가 커요",
       b:`<p>12m 벽에서 각도 θ로 쏘면 <b>12÷tanθ</b>만큼 화살이 안 닿아요.</p>`,
       c:S=>{ const d=blindDist(S.aim);
         return ctl(picks("탑 모양","tower",["네모 탑","둥근 탑"],S.tower)+range("내려쏘는 각도 θ","aim",S.aim,30,75,5,`${S.aim}°`,"30°","75°"))+`<p>사각지대 <b>${d.toFixed(1)} m</b>. ${S.tower?"둥근 탑은 모서리 빈틈도 줄여요.":"네모 탑은 모서리에도 빈틈이 생겨요."}</p>`; },
       scene:S=>{
         const d=blindDist(S.aim), bPx=Math.min(186,d*8.4);
         const tow={id:"tow",x:-150,y:-34,z:10,w:68,d:68,h:96,tone:S.tower?"acc":"",...(S.tower?CYL:{})};
         const bl={id:"blind",x:-80,y:-36,z:10,w:bPx,d:72,h:7,tone:"bad thin"};
         const okW=Math.max(12,188-(-80+bPx+2));
         const ok={id:"safe",x:-80+bPx+2,y:-36,z:10,w:okW,d:72,h:7,tone:"sun thin"};
         const W=[{p:[[-82,0,102],[-80+bPx,0,17]],tone:"acc",arrow:1,over:1}];
         if(S.tower===0) W.push({p:[[-82,34,14],[-36,80,14]],tone:"bad",arrow:1,over:1});
         return {B:[{id:"g0",x:-190,y:-80,z:0,w:390,d:168,h:10,tone:"thin"},tow,bl,ok],W,
           L:[above(tow,S.tower?"둥근 탑":"네모 탑",{dy:-20}),{id:"pbl",x:-80+bPx/2,y:58,z:14,dy:24,text:`사각지대 ${d.toFixed(1)}m`,tone:"bad"}],
           V:[[-190,-80,0],[200,90,130]]};
       }},
      {n:"투석기 원리",k:"원리",h:"무거운 추의 힘으로 돌을 빠르게 던져요",
       b:`<p>평형추 투석기(트레뷰셋)는 짧은 팔의 <b>무거운 추</b>가 떨어지며 반대쪽 긴 팔을 빠르게 휘둘러 돌을 날려요.</p>`,
       r:`중세 대형 트레뷰셋은 수 톤 추를 떨어뜨려 수십 kg 돌을 200m 넘게 날렸어요.`,
       scene:()=>{
         const base={id:"tbase",x:-130,y:-38,z:0,w:200,d:76,h:12,tone:"dark"};
         const legB=prism("legB",[[-74,12],[14,12],[-30,96]],{axis:"y",y:-36,t:14,tone:""});
         const legF=prism("legF",[[-74,12],[14,12],[-30,96]],{axis:"y",y:22,t:14,tone:""});
         const arm=rod("arm",[-88,64],[92,144],{y:-8,t:16,width:12,tone:"sun"});
         const piv={id:"piv",x:-40,y:10,z:84,w:20,d:10,h:20,...WHEEL,tone:"dark"};
         const cw={id:"cw",x:-116,y:-20,z:18,w:52,d:40,h:40,tone:"dark",face:"추",fs:18};
         const rock={id:"rock",x:84,y:-12,z:152,w:24,d:24,h:22,...CYL,tone:"acc"};
         return {B:[base,legB,legF,arm,piv,cw,rock],
           W:[{p:[[-90,26,56],[-90,26,18]],tone:"bad",arrow:1,over:1},{p:[[94,0,184],[66,0,212],[14,0,232]],tone:"acc",arrow:1,over:1}],
           L:[{id:"pcw",x:-90,y:34,z:18,dy:28,text:"무거운 추 ↓"},{id:"prk",x:108,y:0,z:152,dy:34,text:"긴 팔 발사",tone:"sun"}]};
       }},
      {n:"투석기 포물선",k:"직접 해보기",h:"각도와 속도로 맞혀 봐요",
       b:`<p>중력 9.8 m/s² 때문에 <b>포물선</b>을 그려요.</p>`,
       c:S=>{ const tr=traj(S.ang,S.vel);
         return ctl(range("발사 각도","ang",S.ang,20,70,5,`${S.ang}°`,"20°","70°")+range("발사 속도","vel",S.vel,25,45,1,`${S.vel} m/s`,"25","45")+playBtn("fire","돌 날리기",16))+`<p>${tr.hitWall?"벽까지":"사거리"} <b>${(tr.hitWall?T_WALL_X:tr.range).toFixed(0)}m</b> · 최고 <b>${tr.hMax.toFixed(0)}m</b> — <b>${tr.status}</b></p>`; },
       scene:S=>{
         const tr=traj(S.ang,S.vel), pts=[];
         for(let i=0;i<=24;i++) pts.push(ptAt(tr,tr.tEnd*i/24));
         const cur=ptAt(tr,Math.min(S.ft,tr.tEnd)), wx=-176+T_WALL_X*2.12;
         const B=[
           {id:"g0",x:-216,y:-54,z:0,w:436,d:108,h:10,tone:"thin"},
           {id:"treb",x:-202,y:-34,z:10,w:36,d:22,h:28,tone:"dark"},
           rod("tarm",[-192,24],[-170,42+Math.min(1,S.ft*3)*14],{y:-10,t:10,width:8,tone:"sun"}),
           {id:"wall",x:wx,y:-42,z:10,w:20,d:84,h:T_WALL_H*2.12,tone:tr.hitWall?"bad":""},
           {id:"keep2",x:wx+42,y:-34,z:10,w:50,d:68,h:62,tone:tr.overWall?"sun":"dark"},
           {id:"rock",x:cur[0]-9,y:3,z:cur[2],w:18,d:18,h:18,...CYL,tone:"acc"}
         ];
         return {B,W:[{p:pts,tone:tr.hitWall?"bad":"sun",over:1}],
           L:[{id:"ppk",x:-176+tr.xPeak*2.12,y:12,z:10+tr.hMax*2.12,dy:-20,text:`최고 ${tr.hMax.toFixed(0)}m`,tone:"mute"},
              {id:"pst",x:wx+10,y:52,z:10,dy:24,text:tr.status,tone:tr.hitWall?"bad":"sun"}],
           V:[[-216,-54,0],[220,54,185]]};
       }}
    ]};
})();

/* ═════════ 3. 물레방아 ═════════ */
const L3=(()=>{
  const RHO=1000, EFF=[.30,.70], TYPES=["아래(하사식)","위(상사식)"];
  const G2=[8,12,16];
  const pWater=(qL,h)=>RHO*G*(qL/1000)*h;
  // 방아: 물레 12개와 캠 8개가 맞물려 캠은 1.5배로 시계 방향으로 돌아요. 돌기가 오른쪽을 지나 내려가며 방앗대 꼬리를 눌러요.
  const camAt=ang=>meshR(ang,12,8)+Math.PI/2, camTurns=ang=>Math.floor(-(camAt(ang)+1.27)/(2*Math.PI));
  const liftAt=ang=>{
    const past=(((-1.27-camAt(ang))%(2*Math.PI))+2*Math.PI)%(2*Math.PI); // 꼬리에서 돌기가 빠진 뒤 돈 각도
    if(past<.35) return 1-Math.pow(past/.35,2);
    return Math.min(1,Math.max(0,(-34*Math.sin(camAt(ang))-12)/20.5))*(Math.cos(camAt(ang))>.2?1:0);
  };

  return {id:"watermill",title:"물레방아",sub:"물의 높이와 양에서 나오는 힘을 톱니와 방앗공이로 옮겨 봐요.",legend:"효율과 흐름은 설명용 단순 계산이에요.",real:"실제로는",
    init:()=>({step:0,ang:0,H:3,Q:100,type:1,g2:0,flow:2,pounds:0}),
    enter:S=>{ S.pounds=0; },
    acts:{spin:(S,dt)=>{
      const s=S.step;
      const spd=s===1?(.6+pWater(S.Q,S.H)/6500):s===2?(S.type?1.6:.8):s===4?(S.flow*.42):1.2;
      const prev=camTurns(S.ang);
      S.ang+=3*dt*spd;
      if(s===4&&camTurns(S.ang)>prev) S.pounds++;
    }},
    goals:[["높이와 물의 양으로 힘 계산",1],["하사식·상사식 물레 효율 차이",2],["톱니바퀴의 속도와 힘 비율",3],["물레·톱니·방앗공이 연결",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["동력원","떨어지는 물",0],["움직임","회전 운동",0]];
      if(s===1){ const pw=pWater(S.Q,S.H); return [["높이 H",`${S.H.toFixed(1)} m`,1],["유량 Q",`${S.Q} L/s`,1],["출력",`${(pw/1000).toFixed(2)} kW`,1]]; }
      if(s===2){ const out=pWater(100,3)*EFF[S.type]; return [["방식",TYPES[S.type],1],["효율",`${Math.round(EFF[S.type]*100)}%`,1],["출력",`${Math.round(out)} W`,1]]; }
      if(s===3){ const n2=G2[S.g2]; return [["기어비",`16 : ${n2}`,1],["속도",`${(16/n2).toFixed(2)}배`,1],["힘",`${(n2/16).toFixed(2)}배`,0]]; }
      if(s===4) return [["흐름",`${S.flow}단계`,1],["분당 찧기",`${S.flow*18}회`,1],["찧은 수",`${S.pounds}번`,0]];
      return [["사람 1명","약 80 W",0],["상사식 물레","2,058 W (26명 몫)",1]];
    },
    steps:[
      {n:"물의 힘",k:"개념",h:"떨어지는 물이 바퀴를 돌려요",
       b:`<p>물레방아는 전기 없이 <b>높은 곳에서 떨어지는 물의 힘</b>으로 바퀴를 돌려 곡식을 찧거나 가루를 냈어요.</p>`,
       c:()=>ctl(playBtn("spin","물레 돌리기",16))+`<p>버튼을 눌러 물레바퀴가 도는 모습을 보세요.</p>`,
       scene:S=>({
         B:[
           {id:"grd",x:-200,y:-68,z:0,w:400,d:136,h:10,tone:"thin"},
           {id:"cpost",x:-186,y:-16,z:10,w:24,d:32,h:134,tone:"dark"},
           {id:"post",x:6,y:-52,z:10,w:26,d:30,h:84,tone:"dark"},
           {id:"chute",x:-195,y:-20,z:144,w:140,d:40,h:14,tone:"acc"},
           {id:"fall",x:-72,y:-12,z:10,w:18,d:24,h:134,tone:"acc thin"},
           gear("wheel",18,-16,84,12,10,20,32,S.ang,"sun"),
           {id:"hub",x:-2,y:18,z:64,w:40,d:12,h:40,...WHEEL,tone:"dark"}
         ],
         L:[{id:"pw",x:-125,y:24,z:160,dy:-20,text:"수로의 물"},{id:"pm",x:92,y:20,z:128,dy:-18,text:"물레바퀴",tone:"sun"}],
         V:[[-200,-68,0],[200,68,185]]
       })},
      {n:"높이와 물의 양",k:"직접 해보기",h:"높이 × 유량이 출력을 정해요",
       b:`<p>출력 = <b>1000 × 9.8 × 유량 × 높이</b>.</p>`,
       c:S=>{ const pw=pWater(S.Q,S.H);
         return ctl(range("높이 H","H",S.H,1,6,.5,`${S.H.toFixed(1)} m`,"1 m","6 m")+range("물의 양 Q","Q",S.Q,50,250,25,`${S.Q} L/s`,"50","250")+playBtn("spin","물레 돌리기",16))+`<p>물의 출력: <b>${Math.round(pw).toLocaleString("ko-KR")} W (${(pw/1000).toFixed(2)} kW)</b></p>`; },
       scene:S=>{
         const pw=pWater(S.Q,S.H), cz=46+S.H*20, fw=8+S.Q*.08;
         const pb={id:"pbar",x:134,y:-27,z:10,w:54,d:54,h:10+pw/14700*140,tone:"acc",grow:1};
         return {
           B:[
             {id:"grd",x:-200,y:-68,z:0,w:400,d:136,h:10,tone:"thin"},
             {id:"cpost",x:-186,y:-16,z:10,w:24,d:32,h:cz-10,tone:"dark"},
             {id:"post",x:10,y:-52,z:10,w:26,d:30,h:84,tone:"dark"},
             {id:"chute",x:-195,y:-20,z:cz,w:140,d:40,h:14,tone:"acc"},
             {id:"fall",x:-56-fw,y:-12,z:10,w:fw,d:24,h:cz-10,tone:"acc thin"},
             gear("wheel",22,-16,84,12,10,20,32,S.ang,"sun"),
             {id:"hub",x:2,y:18,z:64,w:40,d:12,h:40,...WHEEL,tone:"dark"},
             pb
           ],
           L:[{id:"ph",x:-125,y:24,z:cz+16,dy:-20,text:`높이 ${S.H.toFixed(1)}m`},above(pb,`${(pw/1000).toFixed(2)} kW`,{tone:"sun",dy:-20})],
           V:[[-200,-68,0],[200,68,200]]
         };
       }},
      {n:"위와 아래 물레",k:"직접 해보기",h:"위에서 받으면 두 배 넘게 세요",
       b:`<p>같은 물도 <b>아래(30%)</b>와 <b>위(70%)</b>는 출력이 달라요.</p>`,
       c:S=>{ const out=Math.round(pWater(100,3)*EFF[S.type]);
         return ctl(picks("물 받는 방식","type",TYPES,S.type)+`<div style="height:6px"></div>`+playBtn("spin","물레 돌리기",16))+`<p>출력 <b>${out.toLocaleString("ko-KR")} W</b>. ${S.type?"떨어지는 무게까지 끝까지 써요.":"물살이 아래 날개만 치고 지나가요."}</p>`; },
       scene:S=>{
         const out=pWater(100,3)*EFF[S.type], rot=S.type?-S.ang:S.ang;
         const pb={id:"pbar",x:134,y:-27,z:10,w:54,d:54,h:10+out/2940*140,tone:S.type?"acc":"sun",grow:1};
         const B=[
           {id:"grd",x:-200,y:-68,z:0,w:400,d:136,h:10,tone:"thin"},
           {id:"post",x:-12,y:-52,z:10,w:26,d:30,h:84,tone:"dark"},
           gear("wheel",2,-16,84,12,10,20,32,rot,"sun"),
           {id:"hub",x:-18,y:18,z:64,w:40,d:12,h:40,...WHEEL,tone:"dark"},
           pb
         ];
         const W=[];
         if(S.type){
           B.push({id:"cpost",x:-186,y:-16,z:10,w:24,d:32,h:146,tone:"dark"},
                  {id:"chute",x:-195,y:-20,z:156,w:270,d:40,h:14,tone:"acc"},
                  {id:"fall",x:74,y:-12,z:10,w:18,d:24,h:146,tone:"acc thin"});
           W.push({p:[[56,22,134],[78,22,90],[56,22,46]],tone:"sun",arrow:1,over:1});
         }else{
           B.push({id:"chute",x:-195,y:-20,z:10,w:124,d:40,h:6,tone:"acc"},
                  {id:"strm",x:-71,y:-20,z:10,w:156,d:40,h:4,tone:"acc thin"});
           W.push({p:[[-120,24,24],[48,24,24]],tone:"acc",arrow:1,over:1});
         }
         return {B,W,L:[{id:"pty",x:-115,y:28,z:S.type?172:26,dy:-20,text:TYPES[S.type]},above(pb,`${Math.round(out)} W`,{tone:"sun",dy:-20})],
           V:[[-200,-68,0],[200,68,200]]};
       }},
      {n:"톱니로 옮기기",k:"직접 해보기",h:"톱니 수 비율로 속도와 힘을 바꿔요",
       b:`<p>물레 축의 <b>큰 톱니(16개)</b>가 옆 톱니를 돌려요. 작을수록 빠르고, 클수록 힘이 세져요.</p>`,
       c:S=>{ const n2=G2[S.g2];
         return ctl(picks("맞물린 톱니 수","g2",["8개","12개","16개"],S.g2)+`<div style="height:6px"></div>`+playBtn("spin","톱니 돌리기",16))+`<p>큰 톱니 1바퀴에 옆 톱니는 <b>${(16/n2).toFixed(2)}바퀴</b> 반대로 돌아요.</p>`; },
       scene:S=>{
         const n2=G2[S.g2], m=7, td=14, cx1=-66, cx2=cx1+(16+n2)*m/2, cz=86;
         const r1=-S.ang, r2=meshR(r1,16,n2);
         return {
           B:[
             {id:"grd",x:-190,y:-60,z:0,w:380,d:120,h:10,tone:"thin"},
             {id:"p1",x:cx1-12,y:-44,z:10,w:24,d:26,h:84,tone:"dark"},
             {id:"p2",x:cx2-10,y:-44,z:10,w:20,d:26,h:84,tone:"dark"},
             gear("g1",cx1,-12,cz,16,m,td,20,r1,"sun"),
             gear("g2",cx2,-12,cz,n2,m,td,20,r2,"acc"),
             {id:"h1",x:cx1-14,y:10,z:cz-14,w:28,d:10,h:28,...WHEEL,tone:"dark"},
             {id:"h2",x:cx2-12,y:10,z:cz-12,w:24,d:10,h:24,...WHEEL,tone:"dark"}
           ],
           L:[{id:"lg1",x:cx1-24,y:16,z:158,dy:-18,text:"큰 톱니 16개"},{id:"lg2",x:cx2+28,y:20,z:10,dy:24,text:`맞물린 ${n2}개`,tone:"sun"}],
           V:[[-190,-60,0],[190,60,180]]
         };
       }},
      {n:"방앗공이 찧기",k:"직접 해보기",h:"돌기가 공이를 들어 올렸다 떨어뜨려요",
       b:`<p>톱니의 <b>돌기(캠)</b>가 방앗대를 눌러 공이를 올리고, 빠지는 순간 쿵 떨어뜨려요.</p>`,
       c:S=>ctl(range("물 흐름 세기","flow",S.flow,1,4,1,`${S.flow}단계`,"느리게","빠르게")+`<div style="height:5px"></div>`+playBtn("spin","방아 찧기",16))+`<p>분당 <b>${S.flow*18}번</b> 찧어요. 회전이 위아래 왕복으로 바뀌어요.</p>`,
       scene:S=>{
         const m=7.2, td=14, wx=-138, cx=wx+(12+8)*m/2, cz=74;
         const rW=S.ang, rC=meshR(rW,12,8), lift=liftAt(S.ang);
         const tailZ=62-lift*22, headZ=62+lift*19;
         return {
           B:[
             {id:"grd",x:-205,y:-50,z:0,w:405,d:120,h:10,tone:"thin"},
             {id:"cpost",x:-204,y:-46,z:10,w:14,d:22,h:126,tone:"dark"},
             {id:"p1",x:wx-10,y:-40,z:10,w:20,d:22,h:74,tone:"dark"},
             {id:"p2",x:cx-8,y:-40,z:10,w:16,d:22,h:74,tone:"dark"},
             {id:"chute",x:-204,y:-46,z:136,w:24,d:54,h:12,tone:"acc"},
             {id:"fall",x:-204,y:-14,z:10,w:13,d:16,h:126,tone:"acc thin"},
             gear("wheel",wx,-16,cz,12,m,td,20,rW,"acc"),
             gear("camg",cx,-16,cz,8,m,td,20,rC,"sun"),
             hand("camlug",cx,6,cz,34,12,10,rC,"dark"),
             {id:"fulc",x:36,y:4,z:10,w:18,d:12,h:54,tone:"dark"},
             rod("beam",[-56,tailZ],[132,headZ],{y:18,t:12,width:12,tone:"sun"}),
             {id:"head",x:122,y:32,z:25+lift*19,w:20,d:20,h:38,...CYL,tone:"dark"},
             {id:"mortar",x:104,y:16,z:10,w:56,d:52,h:14,...CYL}
           ],
           L:[{id:"lwh",x:wx,y:10,z:152,dy:-18,text:"물레→톱니"},{id:"lmt",x:132,y:68,z:10,dy:24,text:lift<.08?"쿵! 찧음":"공이 올림",tone:lift<.08?"sun":"mute"}],
           V:[[-205,-50,0],[200,72,175]]
         };
       }},
      {n:"물이 바꾼 일",k:"개념",h:"물레방아 하나가 수십 명 몫을 해냈어요",
       b:`<p>사람이 쉬지 않고 낼 수 있는 출력은 약 <b>80 W</b>예요. 상사식 물레방아(2,058 W)는 혼자 <b>약 26명 몫</b>의 일을 해냈어요.</p>`,
       r:`옛날에는 방아뿐 아니라 제재소 톱질, 대장간 풀무질에도 물레방아를 썼어요.`,
       scene:()=>{
         const vals=[["상사식",2058,"acc"],["하사식",882,"sun"],["사람 1명",80,""]];
         const B=[{id:"grd",x:-205,y:-65,z:0,w:410,d:130,h:10,tone:"thin"}], L=[];
         vals.forEach(([t,w,tone],i)=>{
           const b={id:"cmp"+i,x:-164+i*130,y:-30,z:10,w:68,d:60,h:10+w/2100*145,tone,grow:1,delay:i*90};
           B.push(b); L.push(above(b,`${t} ${w}W`,{tone:i===0?"sun":"mute",dy:-20}));
         });
         return {B,L};
       }}
    ]};
})();

/* ═════════ 4. 기계식 시계 ═════════ */
const L4=(()=>{
  const period=L=>2*Math.PI*Math.sqrt(L/G);
  const fmtTime=mins=>{
    const m=Math.floor(mins%60), h=Math.floor(mins/60)%12||12;
    return `${h}시 ${String(m).padStart(2,"0")}분`;
  };

  return {id:"clock",title:"기계식 시계",sub:"태엽·진자·탈진기와 12:1 톱니열이 맞물려 시간을 재는 원리예요.",legend:EXAMPLE,real:"실제로는",
    init:()=>({step:0,turns:3,curTurns:3,len:1.0,mass:0,t:0,esc:1,ewAng:0,ticks:0,stage:2,minAng:0,mins:90}),
    enter:S=>{ S.curTurns=S.turns; S.t=0; S.ewAng=0; S.ticks=0; S.minAng=0; },
    changed:(S,k)=>{ if(k==="turns") S.curTurns=S.turns; if(k==="esc"){ S.ewAng=0; S.ticks=0; S.t=0; } },
    acts:{
      unwind:S=>{ if(S.curTurns<=.02) S.curTurns=S.turns; S.curTurns=Math.max(0,S.curTurns-.05*(.6+S.curTurns*.9)); return S.curTurns>0; },
      swing:(S,dt)=>{ S.t+=dt; },
      escape:(S,dt)=>{
        S.t+=dt;
        if(S.esc===0){ S.ewAng+=20*dt; }
        else{
          const b=Math.floor(S.t/1.0);
          if(b>S.ticks) S.ticks=b;
          const frac=Math.min(1,(S.t-b)/.18);
          S.ewAng=(b+frac)*(Math.PI/12); // 한쪽으로 흔들릴 때마다 반 칸
        }
      },
      train:S=>{ S.minAng+=.07; },
      clock:S=>{ S.mins=(S.mins+2)%720; }
    },
    goals:[["태엽·탈진기·진자·톱니열의 역할",0],["진자 길이와 주기 공식",2],["탈진기가 박자를 나누는 법",3],["12:1 기어비로 시침·분침 맞추기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["핵심 부품","4가지",0],["동력원","태엽(또는 추)",0]];
      if(s===1) return [["남은 감김",`${S.curTurns.toFixed(1)}바퀴`,1],["에너지",`${(S.curTurns*S.curTurns).toFixed(1)}단위`,1]];
      if(s===2){ const T=period(S.len); return [["길이 L",`${S.len.toFixed(2)} m`,1],["주기 T",`${T.toFixed(2)}초`,1],["똑딱",`${(T/2).toFixed(2)}초`,0]]; }
      if(s===3) return [["탈진기",S.esc?"있음":"없음",1],["지나간 칸",S.esc?`${S.ticks/2}칸`:"폭주 중",1]];
      if(s===4) return [["1단","10→30 (3배)",S.stage===0],["2단","8→32 (4배)",S.stage===1],["전체","12 : 1",S.stage===2]];
      return [["시각",fmtTime(S.mins),1],["분침",`${(S.mins/60).toFixed(2)}바퀴`,0],["시침",`${(S.mins/720).toFixed(2)}바퀴`,0]];
    },
    steps:[
      {n:"네 가지 부품",k:"개념",h:"시계는 힘과 박자와 톱니로 움직여요",
       b:`<p><b>태엽</b>이 힘을 주고, <b>진자</b>가 일정한 박자를 만들며, <b>탈진기</b>가 한 칸씩 풀어 <b>톱니열</b>로 바늘을 돌려요.</p>`,
       r:`손목시계는 진자 대신 스프링이 달린 둥근 바퀴(밸런스 휠)로 박자를 만들어요.`,
       scene:()=>{
         const B=[
           {id:"grd",x:-225,y:-52,z:0,w:450,d:104,h:10,tone:"thin"},
           {id:"sp",x:-208,y:-12,z:42,w:62,d:22,h:62,...WHEEL,tone:"sun"},
           {id:"sp2",x:-193,y:12,z:57,w:32,d:10,h:32,...WHEEL,tone:"dark"},
           gear("gr",-60,-10,73,10,5.6,10,20,.2,"acc"),
           gear("es",58,-10,73,12,4.8,10,20,0,""),
           prism("anc",[[34,104],[58,124],[82,104],[72,100],[58,112],[44,100]],{axis:"y",y:12,t:10,tone:"sun"}),
           rod("pd",[174,124],[186,44],{y:-6,t:10,width:7,tone:"dark"}),
           {id:"pb",x:172,y:6,z:22,w:28,d:14,h:28,...WHEEL,tone:"sun"}
         ];
         return {B,
           W:[{p:[[-140,0,73],[-98,0,73]],tone:"solid",arrow:1,over:1},{p:[[-22,0,73],[20,0,73]],tone:"solid",arrow:1,over:1},{p:[[96,0,73],[160,0,73]],tone:"solid",arrow:1,over:1}],
           L:[{id:"l0",x:-177,y:16,z:116,dy:-18,text:"1 태엽"},{id:"l1",x:-60,y:16,z:12,dy:24,text:"2 톱니열"},{id:"l2",x:58,y:16,z:134,dy:-18,text:"3 탈진기"},{id:"l3",x:182,y:16,z:12,dy:24,text:"4 진자",tone:"sun"}]};
       }},
      {n:"태엽과 힘",k:"직접 해보기",h:"태엽만 두면 순식간에 풀려 버려요",
       b:`<p>에너지는 <b>감김 수의 제곱</b>으로 쌓여요. 하지만 멈춤 장치가 없으면 풀자마자 끝나 버려요.</p>`,
       c:S=>ctl(range("태엽 감기","turns",S.turns,1,5,1,`${S.turns}바퀴`,"1바퀴","5바퀴")+`<div style="height:5px"></div>`+playBtn("unwind","태엽 풀어 보기",16))+`<p>${S.curTurns<.05?"금방 다 풀렸어요! 힘을 조금씩 나눠 써야 해요.":"버튼을 눌러 얼마나 빨리 풀리는지 보세요."}</p>`,
       scene:S=>{
         const eb={id:"ebar",x:86,y:-27,z:10,w:56,d:54,h:10+(S.curTurns*S.curTurns/25)*140,tone:"acc",grow:1};
         return {
           B:[
             {id:"grd",x:-175,y:-60,z:0,w:350,d:120,h:10,tone:"thin"},
             {id:"bar",x:-122,y:-16,z:36,w:112,d:24,h:112,...WHEEL,tone:"dark"},
             gear("arb",-66,10,92,8,9,14,14,-S.curTurns*2*Math.PI,"sun"),
             eb
           ],
           L:[{id:"lsp",x:-66,y:24,z:152,dy:-18,text:`${S.curTurns.toFixed(1)}바퀴`},above(eb,`에너지 ${(S.curTurns*S.curTurns).toFixed(1)}`,{tone:"sun",dy:-20})],
           V:[[-175,-60,0],[175,60,180]]
         };
       }},
      {n:"진자의 주기",k:"직접 해보기",h:"빠르기는 길이만 정해요",
       b:`<p><b>T = 2π√(L÷9.8)</b>. 1m면 똑딱 1초예요.</p>`,
       c:S=>{ const T=period(S.len);
         return ctl(range("진자 길이 L","len",S.len,.25,1.5,.05,`${S.len.toFixed(2)} m`,"0.25 m","1.50 m")+picks("추 무게","mass",["100g","500g"],S.mass)+`<div style="height:6px"></div>`+playBtn("swing","진자 흔들기",16))+`<p>주기 <b>${T.toFixed(2)}초</b>. 무게를 바꿔도 같아요.</p>`; },
       scene:S=>{
         const T=period(S.len), th=.34*Math.sin(2*Math.PI*S.t/T);
         const pixL=42+S.len*68, pivZ=188, bx=pixL*Math.sin(th), bz=pivZ-pixL*Math.cos(th), bd=S.mass?42:26;
         const tb={id:"tbar",x:126,y:-24,z:10,w:48,d:48,h:10+T/2.6*132,tone:"acc",grow:1};
         return {
           B:[
             {id:"grd",x:-155,y:-55,z:0,w:345,d:110,h:10,tone:"thin"},
             {id:"legL",x:-86,y:-30,z:10,w:14,d:22,h:pivZ-10,tone:"dark"},
             {id:"legR",x:72,y:-30,z:10,w:14,d:22,h:pivZ-10,tone:"dark"},
             {id:"frm",x:-86,y:-30,z:pivZ,w:172,d:22,h:14,tone:"dark"},
             rod("prod",[0,pivZ],[bx,bz],{y:-6,t:8,width:7,tone:"dark"}),
             {id:"piv",x:-7,y:4,z:pivZ-7,w:14,d:6,h:14,...WHEEL,tone:"acc"},
             {id:"pbob",x:bx-bd/2,y:4,z:bz-bd/2,w:bd,d:16,h:bd,...WHEEL,tone:"sun"},
             tb
           ],
           L:[{id:"plen",x:-56,y:24,z:12,dy:22,text:`길이 ${S.len.toFixed(2)}m`},above(tb,`주기 ${T.toFixed(2)}초`,{tone:"sun",dy:-20})],
           V:[[-155,-55,0],[190,55,215]]
         };
       }},
      {n:"탈진기",k:"직접 해보기",h:"탈진기가 톱니를 한 칸씩 놓아줘요",
       b:`<p><b>탈진기</b>는 진자가 한 번 왕복할 때 톱니를 한 칸만 풀어 줘요. ‘똑’에 반 칸, ‘딱’에 반 칸이에요.</p>`,
       c:S=>ctl(picks("탈진기","esc",["없음","있음"],S.esc)+`<div style="height:6px"></div>`+playBtn("escape","시계 돌리기",16))+`<p>${S.esc?"진자 박자에 맞춰 2초에 한 칸씩 돌아요.":"탈진기가 없으면 태엽 힘대로 폭주해요."}</p>`,
       scene:S=>{
         const sw=.22*Math.sin(Math.PI*S.t);
         const B=[
           {id:"grd",x:-145,y:-55,z:0,w:290,d:110,h:10,tone:"thin"},
           {id:"epost",x:-10,y:-46,z:10,w:20,d:14,h:186,tone:"dark"},
           gear("ew",0,-12,136,12,6.5,14,18,-S.ewAng,"acc"),
           {id:"ehub",x:-11,y:8,z:125,w:22,d:8,h:22,...WHEEL,tone:"dark"}
         ];
         if(S.esc){
           const bx=152*Math.sin(sw), bz=192-152*Math.cos(sw);
           B.push(rod("epd",[0,192],[bx,bz],{y:-30,t:6,width:7,tone:"dark"}),
                  {id:"epb",x:bx-16,y:-24,z:bz-16,w:32,d:10,h:32,...WHEEL,tone:"sun"},
                  {id:"anc",x:-44,y:8,z:148,w:88,d:10,h:88,axis:"y",p:[[0,.14],[.46,-.26],[.42,-.38],[.32,-.24],[0,-.02],[-.32,-.24],[-.42,-.38],[-.46,-.26]],rot:sw,tone:"sun"},
                  {id:"apiv",x:-7,y:19,z:185,w:14,d:6,h:14,...WHEEL,tone:"dark"});
         }
         return {B,L:[{id:"lesc",x:0,y:12,z:214,dy:-22,text:S.esc?`똑딱 ${Math.floor(S.ticks/2)}번`:"폭주 중",tone:S.esc?"sun":"bad"}],
           V:[[-145,-55,0],[145,55,235]]};
       }},
      {n:"톱니열 12:1",k:"직접 해보기",h:"톱니 두 쌍으로 12배 줄여요",
       b:`<p><b>10→30(3배)</b>과 <b>8→32(4배)</b>로 <b>12배</b> 감속해요.</p>`,
       c:S=>ctl(picks("단계 보기","stage",["1단(3×)","2단(4×)","전체(12×)"],S.stage)+`<div style="height:6px"></div>`+playBtn("train","톱니 돌리기",16))+`<p>${["10개 3바퀴에 30개가 1바퀴 돌아요.","같은 축의 8개 4바퀴에 32개가 1바퀴 돌아요.","3×4 = 12배! 시침과 분침 방향도 같아요."][S.stage]}</p>`,
       scene:S=>{
         const m=4.2, td=9, cz=84, x1=-107, x2=x1+(10+30)*m/2, x3=x2+(8+32)*m/2;
         const r1=-S.minAng, r2=meshR(r1,10,30), r4=meshR(r2,8,32);
         const s1=S.stage!==1, s2=S.stage!==0;
         return {
           B:[
             {id:"grd",x:-175,y:-55,z:0,w:350,d:100,h:10,tone:"thin"},
             gear("g3",x2,-36,cz,8,m,td,16,r2,s2?"sun":"ghost"),
             gear("g4",x3,-36,cz,32,m,td,16,r4,s2?"acc":"ghost"),
             gear("g1",x1,-12,cz,10,m,td,16,r1,s1?"sun":"ghost"),
             gear("g2",x2,-12,cz,30,m,td,16,r2,s1?"acc":"ghost")
           ],
           L:[{id:"lp1",x:x1-14,y:10,z:124,dy:-18,text:"10개 (분침)"},
              {id:"lp2",x:x2,y:14,z:10,dy:24,text:"중간 30·8개",tone:"mute"},
              {id:"lp3",x:x3+14,y:-18,z:160,dy:-18,text:"32개 (시침)",tone:"sun"}],
           V:[[-175,-55,0],[175,45,180]]
         };
       }},
      {n:"시침과 분침",k:"직접 해보기",h:"12:1 톱니열 위에서 바늘이 함께 돌아요",
       b:`<p>10+30과 8+32는 <b>합이 40</b>으로 같아 시침·분침 축이 한 중심에 겹쳐요.</p>`,
       c:S=>ctl(range("흐른 시간","mins",S.mins,0,720,5,fmtTime(S.mins),"12:00","12시간 후")+`<div style="height:5px"></div>`+playBtn("clock","시계 돌리기",16))+`<p>분침 <b>${(S.mins/60).toFixed(2)}바퀴</b>에 시침은 <b>${(S.mins/720).toFixed(2)}바퀴</b>(1/12) 돌아요.</p>`,
       scene:S=>{
         const m=4.2, td=8, cx0=-44, cx1=cx0+(10+30)*m/2, cz=96;
         const minAng=S.mins/60*2*Math.PI, r1=-minAng, rMid=meshR(r1,10,30), r4=meshL(rMid,8,32);
         const B=[
           {id:"grd",x:-165,y:-66,z:0,w:340,d:118,h:10,tone:"thin"},
           gear("g3",cx1,-58,cz,8,m,td,14,rMid,"sun"),
           gear("g4",cx0,-58,cz,32,m,td,14,r4,"acc"),
           {id:"midsh",x:cx1-6,y:-44,z:cz-6,w:12,d:10,h:12,...WHEEL,tone:"dark"},
           gear("g1",cx0,-34,cz,10,m,td,14,r1,"sun"),
           gear("g2",cx1,-34,cz,30,m,td,14,rMid,"acc"),
           {id:"axsh",x:cx0-8,y:-20,z:cz-8,w:16,d:30,h:16,...WHEEL,tone:"dark"},
           {id:"dial",x:cx0-74,y:10,z:cz-74,w:148,d:8,h:148,...WHEEL,tone:""},
           {id:"tk12",x:cx0-3,y:18,z:cz+56,w:6,d:3,h:12,tone:"dark"},
           {id:"tk6",x:cx0-3,y:18,z:cz-68,w:6,d:3,h:12,tone:"dark"},
           {id:"tk3",x:cx0+56,y:18,z:cz-3,w:12,d:3,h:6,tone:"dark"},
           {id:"tk9",x:cx0-68,y:18,z:cz-3,w:12,d:3,h:6,tone:"dark"},
           hand("hhand",cx0,22,cz,42,10,5,-minAng/12,"dark"),
           hand("mhand",cx0,28,cz,60,7,5,-minAng,"sun"),
           {id:"pin",x:cx0-6,y:34,z:cz-6,w:12,d:6,h:12,...WHEEL,tone:"acc"}
         ];
         return {B,
           L:[{id:"ltime",x:cx0,y:18,z:cz+76,dy:-22,text:fmtTime(S.mins),tone:"sun"},
              {id:"lrat",x:cx1+30,y:-20,z:10,dy:24,text:"12:1 톱니열",tone:"mute"}],
           V:[[-165,-66,0],[175,52,200]]};
       }}
    ]};
})();

startApp("ancient",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
