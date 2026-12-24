/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 소리: 단추를 눌러 재생 중일 때(playing)만 나고, 멈추거나 단계를 옮기면 스스로 꺼져요. 소리 장치가 없어도 그림은 그대로 움직여요. */
const A=(()=>{
  let ac=null, bus=null, vs=[], me=null, timer=0, last=0, noise=null;
  const hush=()=>{ if(timer) clearInterval(timer); timer=0; me=null; if(!bus) return; const t=ac.currentTime, b=bus, v=vs; bus=null; vs=[]; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0,t,.015); for(const o of v) o.osc.stop(t+.12); setTimeout(()=>b.disconnect(),160); };
  // 새로 재생을 시작한 첫 순간이면 true
  const open=()=>{ if(!playing||me===playing) return false; hush(); me=playing;
    if(typeof AudioContext!=="undefined"){ try{ ac=ac||new AudioContext(); if(ac.state==="suspended") ac.resume(); bus=ac.createGain(); bus.gain.value=1; bus.connect(ac.destination); last=ac.currentTime; timer=setInterval(()=>{ if(playing!==me||document.hidden) hush(); },40); }catch(e){ bus=null; } }
    return true; };
  const clock=dt=>{ if(!bus||ac.state!=="running") return dt; const t=ac.currentTime, d=t-last; last=t; return d; };
  // [진동수, 크기] 목록을 계속 울려요. 값이 바뀌면 부드럽게 따라가요.
  const hold=list=>{ open(); if(!bus) return; const t=ac.currentTime;
    while(vs.length<list.length){ const osc=ac.createOscillator(), g=ac.createGain(); osc.frequency.value=list[vs.length][0]; g.gain.value=0; osc.connect(g); g.connect(bus); osc.start(); vs.push({osc,g}); }
    vs.forEach((v,i)=>{ const [f,a]=list[i]||[0,0]; if(f) v.osc.frequency.setTargetAtTime(f,t,.015); v.g.gain.setTargetAtTime(a,t,.02); }); };
  const shot=(buf,when,vol,hp)=>{ const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf; g.gain.value=vol; if(hp){ const f=ac.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp; s.connect(f); f.connect(g); } else s.connect(g); g.connect(bus); s.start(ac.currentTime+Math.max(0,when)); return g; };
  // 튕긴 줄: 잡음을 한 바퀴씩 돌리며 조금씩 부드럽게 깎아요.
  const pluck=(f,vol=.12)=>{ if(!bus) return; const sr=ac.sampleRate, n=Math.max(2,Math.round(sr/f-.5)), len=Math.round(sr*1.6), b=ac.createBuffer(1,len,sr), d=b.getChannelData(0); let p=0; for(let i=0;i<n;i++){ p=.5*p+.5*(Math.random()*2-1); d[i]=p; } for(let i=n;i<len;i++) d[i]=.498*(d[i-n]+(i>n?d[i-n-1]:0)); for(let i=0;i<len;i++) d[i]*=Math.min(1,(len-i)/(sr*.2)); shot(b,0,vol); };
  const ping=(f,when=0,vol=.1,len=.06,to=f)=>{ if(!bus) return; const t=ac.currentTime+Math.max(0,when), o=ac.createOscillator(), g=ac.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(to,t+len*.6); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+len); o.connect(g); g.connect(bus); o.start(t); o.stop(t+len+.02); };
  const hiss=(when,vol,len,hp)=>{ if(!bus) return; if(!noise){ noise=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } const g=shot(noise,when,vol,hp), t=ac.currentTime+Math.max(0,when); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+len); };
  const drum=(k,when)=>{ if(k===0) ping(150,when,.17,.22,48); else if(k===1){ hiss(when,.07,.14,900); ping(190,when,.05,.08,150); } else hiss(when,.035,.05,6500); };
  // 한 마디(T초)를 되풀이하며 p(0~1) 자리의 소리를 미리 조금씩 예약해요.
  const loop=(S,dt,T,ev)=>{ if(open()){ S.ph=0; S.sch=-1e-6; } S.ph+=clock(dt)/T; const to=S.ph+.1/T; if(to<=S.sch) return; for(const [p,f] of ev) for(let k=Math.max(0,Math.floor(S.sch-p));p+k<=to;k++) if(p+k>S.sch) f((p+k-S.ph)*T); S.sch=to; };
  return {open,hush,hold,pluck,ping,drum,loop};
})();
const M=(()=>{
  const TAU=2*Math.PI, NAME=["도","도#","레","레#","미","파","파#","솔","솔#","라","라#","시"], DO=261.6256;
  const flat=(a,b,[x,y,z])=>[x+a/C,y,z+b+a/(2*C)];
  const ball=(id,x,y,z,r,o={})=>prism(id,Array.from({length:24},(_,i)=>{ const q=flat(r*Math.cos(i/24*TAU),r*Math.sin(i/24*TAU),[x,y,z]); return [q[0],q[2]]; }),{y,t:2,...o});
  const strip=(path,th)=>[...path.map(([x,z])=>[x,z+th/2]),...path.map(([x,z])=>[x,z-th/2]).reverse()];
  // 뒤쪽 칠판과 그 위의 곡선: f(0~1) → -1~1
  const board=(h=170,z=0,y=-70)=>({id:"pn",x:-230,y,z,w:460,d:10,h});
  const line=(f,{z=85,amp=62,y=-59,n=240,tone="acc",x0=-222,x1=222}={})=>({p:Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y,z+amp*f(i/n)]),tone,over:1});
  const onTap=(S,f)=>Object.defineProperty(S,"tap",{configurable:true,enumerable:true,get:()=>-1,set:i=>{ if(i>=0) f(i); }});
  return {TAU,NAME,DO,onTap,ball,strip,board,line,num:n=>Math.round(n).toLocaleString("ko-KR"),SIMPLE:"원리를 배우려고 단순하게 만든 그림과 소리예요."};
})();
const GAP=`<div style="height:10px"></div>`;

/* ═════════ 1. 소리의 모양 ═════════ */
const L1=(()=>{
  const {TAU}=M;
  const VO=[["맑은 소리",[1],"떨림이 하나뿐이에요. 소리굽쇠가 이와 비슷해요."],["피리 같은",[1,.35,.12,.05],"높은 떨림이 조금만 섞여 부드러워요."],["클라리넷 같은",[1,.04,.6,.03,.35,.02,.2],"홀수 배 떨림이 많아 속이 빈 듯한 소리예요."],["현악기 같은",[1,.5,.33,.25,.2,.17,.14,.12],"높은 떨림이 고루 많아 밝고 날카로워요."]];
  const MED=[["공기",343,""],["물",1480,"acc"],["쇠",5900,"dark"]], SQ=[1,0,1/3,0,1/5,0], SAW=[1,1/2,1/3,1/4,1/5,1/6];
  const sum=(am,u)=>am.reduce((s,a,i)=>s+a*Math.sin(TAU*(i+1)*u),0), peak=am=>{ let m=1e-6; for(let i=0;i<200;i++) m=Math.max(m,Math.abs(sum(am,i/200))); return m; };
  const voices=(am,f,v)=>{ const p=peak(am); return am.map((a,i)=>[f*(i+1),a/p*v]); };
  const harm=(am,hit)=>am.flatMap((a,i)=>{ const x=-214+i*(hit?73:54), w=hit?58:46; return [{id:"hb"+i,x,y:62,z:0,w,d:44,h:12,tone:hit||a>0?"":"ghost",top:(i+1)+"배",ts:18,...(hit?{hit:["tap",i]}:{})},{id:"hc"+i,x:x+6,y:24,z:0,w:w-12,d:30,h:4+a*72,tone:i?"acc":"sun",grow:1,...(hit?{hit:["tap",i]}:{})}]; });
  const tones={0:S=>0,1:S=>[[S.f,.09]],2:S=>[[330,.016*S.a]],3:S=>voices(VO[S.vo][1],220,.09),4:S=>voices(S.am,220,.09)};
  return {id:"wave",title:"소리의 모양",sub:"공기의 떨림을 그림으로 보고, 떨림을 더해 새 소리를 만들어요.",legend:M.SIMPLE,real:"실제로는",
    init:()=>({step:0,t:0,f:440,a:5,vo:1,am:[1,0,0,0,0,0],tap:-1,w:0,rt:0}), enter:S=>{ A.hush(); S.t=0; S.rt=0; M.onTap(S,n=>{ const v=S.am[n]; S.am=S.am.map((a,i)=>i===n?(v<.1?1/3:v<.5?2/3:v<.9?1:0):a); }); },
    acts:{shake:(S,dt)=>{ S.t+=dt; }, sound:(S,dt)=>{ A.hold(tones[S.step](S)); S.t+=dt; }, race:(S,dt)=>{ if(S.rt>=3) S.rt=0; S.rt=Math.min(3,S.rt+dt); return S.rt<3; }, square:S=>{ S.am=[...SQ]; }, saw:S=>{ S.am=[...SAW]; }, clear:S=>{ S.am=[1,0,0,0,0,0]; }},
    goals:[["소리는 공기의 떨림",0],["높은 소리와 낮은 소리",1],["큰 소리와 작은 소리",2],["악기마다 소리가 다른 까닭",4],["소리가 가는 빠르기",5]],
    hud:S=>[[["가는 것","떨림",1],["제자리에 있는 것","공기 알갱이",0]],[["진동수","1초에 "+S.f+"번",1],["한 번 떠는 시간",(1000/S.f).toFixed(2)+"ms",0],["한 물결의 길이",Math.round(34300/S.f)+"cm",0]],[["떨림의 폭",S.a+"칸",1],["1칸과 견주면","+"+Math.round(20*Math.log10(S.a))+"dB",0]],[["소리",VO[S.vo][0],1],["섞인 떨림",VO[S.vo][1].length+"가지",0]],[["섞은 떨림",S.am.filter(a=>a>0).length+"가지",1],["1배 떨림","220Hz",0]],[["지난 시간",S.rt.toFixed(2)+"초",1],["1km 가는 시간",MED.map(m=>m[0]+" "+(1000/m[1]).toFixed(2)).join(" · "),0]]][S.step],
    steps:[
      {n:"공기의 떨림",k:"직접 해보기",h:"소리는 밀고 당기는 물결이에요",auto:["shake",16],legend:"실제보다 아주 느리게, 크게 그렸어요.",
       b:`<p>스피커가 앞뒤로 떨면 옆의 공기를 밀고 당겨요. 그 떨림이 옆으로 전해져요. 노란 알갱이는 <b>제자리에서 떨기만</b> 해요.</p>`,
       c:S=>ctl(range("떨림의 폭","a",S.a,1,10,1,S.a+"칸","작게","크게")+playBtn("shake","떨게 하기",16)),
       scene:S=>{ const u=x=>S.a*1.5*Math.sin(TAU*(x/150-S.t*.8)), B=[{id:"sp",x:-240,y:-60,z:0,w:40,d:120,h:130,tone:"dark"},{id:"cn",x:-199+u(0),y:-44,z:21,w:14,d:88,h:88,axis:"x",p:circleP(),tone:"acc"}]; for(let i=0;i<15;i++) for(let k=0;k<3;k++) B.push(M.ball(`a${i}_${k}`,-152+i*27+u(i*27+30),-10+k*8,30+k*34,7,{tone:i===7&&k===1?"sun":"thin"})); return {B,V:[[-240,60,0],[250,-60,140]]}; }},
      {n:"소리의 높이",k:"직접 해보기",h:"빨리 떨수록 높은 소리",legend:"100분의 1초 동안의 떨림을 그렸어요.",
       b:`<p>1초에 떠는 횟수가 <b>진동수</b>예요. 단위는 Hz(헤르츠)예요. 두 배가 되면 한 옥타브 높은 같은 음으로 들려요.</p>`,
       c:S=>ctl(range("진동수","f",S.f,110,880,10,S.f+"Hz","낮게","높게")+playBtn("sound","소리 듣기",16)),
       r:`젊은 사람의 귀는 약 20Hz부터 20,000Hz까지 들어요.`,
       scene:S=>({B:[M.board(),{id:"ft",x:-230,y:-40,z:0,w:460,d:70,h:10}],W:[M.line(u=>Math.sin(TAU*S.f*.01*u))],V:[[-230,30,0],[230,-70,180]]})},
      {n:"소리의 크기",k:"직접 해보기",h:"크게 떨수록 큰 소리",
       b:`<p>물결의 높이가 커지면 소리가 커져요. 높낮이는 그대로예요. 폭이 두 배가 될 때마다 약 <b>6dB(데시벨)</b>씩 커져요.</p>`,
       c:S=>ctl(range("떨림의 폭","a",S.a,1,10,1,S.a+"칸","작게","크게")+playBtn("sound","소리 듣기",16))+`<p>아주 큰 소리를 오래 들으면 귀가 다쳐요. 작게 들어요.</p>`,
       scene:S=>({B:[M.board(),{id:"ft",x:-230,y:-40,z:0,w:460,d:70,h:10}],W:[M.line(u=>Math.sin(TAU*3.3*u),{amp:7*S.a})],V:[[-230,30,0],[230,-70,180]]})},
      {n:"음색",k:"직접 해보기",h:"같은 음인데 왜 다르게 들릴까요",legend:"섞인 양은 특징만 흉내 낸 예시예요. 뒤는 파형, 앞은 섞인 떨림의 양이에요.",
       b:`<p>악기 소리에는 기본 떨림과 함께 <b>2배, 3배 빠른 떨림</b>이 섞여 있어요. 섞인 양이 달라서 소리의 빛깔이 달라요.</p>`,
       c:S=>ctl(picks("소리를 골라 보세요","vo",VO.map(v=>v[0]),S.vo)+GAP+playBtn("sound","소리 듣기",16))+`<p>${VO[S.vo][2]}</p>`,
       scene:S=>{ const am=VO[S.vo][1], p=peak(am), B=[M.board(130,45),...harm(Array.from({length:8},(_,i)=>am[i]||0))]; return {B,W:[M.line(u=>sum(am,u*3)/p,{z:110,amp:52})],V:[[-230,106,0],[230,-70,185]]}; }},
      {n:"소리 만들기",k:"직접 해보기",h:"떨림을 더해 내 소리를 만들어요",
       b:`<p>막대를 누르면 그 떨림이 더 섞여요. 뒤의 곡선은 모두 더한 모양이에요. 홀수 배를 높을수록 작게 섞으면 <b>네모</b>에 가까워져요.</p>`,
       c:S=>ctl(picks("섞을 떨림","tap",S.am.map((a,i)=>(i+1)+"배"),-1)+`<div class="picks" style="margin-top:8px">${[["square","네모"],["saw","톱니"],["clear","처음"]].map(([n,t])=>`<button type="button" data-act="${n}">${t}</button>`).join("")}</div>`+GAP+playBtn("sound","소리 듣기",16)),
       scene:S=>{ const p=peak(S.am); return {B:[M.board(130,45),...harm(S.am,1)],W:[M.line(u=>sum(S.am,u*3)/p,{z:110,amp:52})],V:[[-230,106,0],[230,-70,185]]}; }},
      {n:"소리의 빠르기",k:"직접 해보기",h:"물속에서는 네 배쯤 빨라요",legend:"1km를 달리는 경주예요. 걸린 시간은 실제 빠르기로 계산했어요.",
       b:`<p>떨림은 눌러도 잘 찌그러지지 않는 물질에서 대체로 빨리 전해져요. 공기에서는 1초에 약 <b>343m</b>를 가요.</p>`,
       c:S=>ctl(playBtn("race","출발",16))+table(["지나는 곳","1초에"],MED.map(m=>[m[0],M.num(m[1])+"m"])),
       r:`번개가 친 뒤 천둥까지 3초가 걸렸다면 약 1km 떨어진 곳이에요.`,
       scene:S=>({B:MED.flatMap(([n,v,t],i)=>{ const y=-110+i*80, q=Math.min(1,v*S.rt/1000); return [{id:"ln"+i,x:-230,y,z:0,w:460,d:58,h:16,tone:t},{id:"nm"+i,x:-226,y:y+6,z:17,w:70,d:46,h:12,tone:t,top:n,ts:20},{id:"go"+i,x:-146+q*326,y:y+14,z:17,w:30,d:30,h:30,tone:q>=1?"sun":"bad"}]; }),V:[[-230,110,0],[230,-110,50]]})}
    ]};
})();

/* ═════════ 2. 화음이 어울리는 이유 ═════════ */
const L2=(()=>{
  const {TAU,NAME,DO}=M;
  const IV=[["한 옥타브",2,1],["완전5도",3,2],["완전4도",4,3],["장3도",5,4],["반음",16,15]];
  const CH=[["밝은 화음",[0,4,7],"4 : 5 : 6","장3화음이에요. 밝고 안정된 느낌이에요."],["어두운 화음",[0,3,7],"10 : 12 : 15","단3화음이에요. 가운데 음 하나만 반음 낮아요."],["풀고 싶은 화음",[0,4,7,10],"4 : 5 : 6 : 7","딸림7화음이에요. 다음 화음으로 가고 싶게 들려요."],["부딪히는 음",[0,1,2],"단순하지 않아요","이웃한 음 셋이라 맥놀이가 많아 거칠어요."]], ROOT=[["도",0],["파",5],["솔",7]], FLAT={"레#":"미♭","솔#":"라♭","라#":"시♭"};   // 화음에서는 세 음씩 건너뛴 이름으로 불러요
  const SC=[["도",1,1,0],["레",9,8,2],["미",5,4,4],["파",4,3,5],["솔",3,2,7],["라",5,3,9],["시",15,8,11],["도",2,1,12]], cents=r=>1200*Math.log2(r), dev=([,p,q,n])=>cents(p/q)-100*n;
  // 두 떨림이 가까울 때 생기는 거친 느낌을 어림하는 식 (배음 6개씩)
  const rough=r=>{ const P6=f=>Array.from({length:6},(_,k)=>[f*(k+1),.88**k]), a=[...P6(DO),...P6(DO*r)]; let d=0; for(let i=0;i<a.length;i++) for(let j=0;j<i;j++){ const lo=Math.min(a[i][0],a[j][0]), x=.24/(.021*lo+19)*Math.abs(a[i][0]-a[j][0]); d+=a[i][1]*a[j][1]*(Math.exp(-3.5*x)-Math.exp(-5.75*x)); } return d; };
  const CURVE=Array.from({length:241},(_,i)=>rough(2**(i/240))), LO=Math.min(...CURVE), HI=Math.max(...CURVE), bump=n=>(rough(2**(n/12))-LO)/(HI-LO);
  const FIFTH=["도","솔","레","라","미","시","파#","도#","솔#","레#","라#","파","도"], stack=n=>{ let r=1.5**n, k=0; while(r>=2-1e-9&&k<n){ r/=2; k++; } return [r,k]; };   // 12번 쌓으면 2보다 조금 커서 한 번 더 접혀요
  const rich=(f,v)=>[1,2,3,4,5,6].map(k=>[f*k,v*.5/k]);
  const second=S=>{ const [,p,q,n]=SC[S.no]; return DO*(S.tu?2**(n/12):p/q); };
  const voices={0:S=>[[220,.06],[220*IV[S.iv][1]/IV[S.iv][2],.06]],1:S=>[[220,.06],[220+S.df,.06]],2:S=>[...rich(DO,.06),...rich(DO*2**(S.sm/12),.06)],3:S=>{ const n=CH[S.ch][1]; return n.flatMap(k=>rich(DO*2**((k+ROOT[S.rt][1])/12),.12/n.length)); },4:S=>[...rich(DO,.06),...rich(second(S),.06)],5:S=>rich(DO*stack(S.up)[0],.09)};
  return {id:"harmony",title:"화음이 어울리는 이유",sub:"두 떨림이 만나는 모양을 보고, 편한 소리와 거친 소리를 찾아요.",legend:M.SIMPLE,real:"실제로는",
    init:()=>({step:0,t:0,iv:1,df:4,sm:7,ch:0,rt:0,no:2,tu:1,up:5}), enter:S=>{ A.hush(); S.t=0; }, acts:{sound:(S,dt)=>{ A.hold(voices[S.step](S)); S.t+=dt; }},
    goals:[["단순한 비율",0],["맥놀이가 생기는 까닭",1],["어울림과 거칠기",2],["화음 쌓기",3],["평균율과 순정률",4]],
    hud:S=>{ const [n,p,q]=IV[S.iv], r=2**(S.sm/12), k=SC[S.no], f=second(S), [u]=stack(S.up), off=cents(u)-100*(S.up*7%12); return [[["두 음",n,1],["비율",`${p} : ${q}`,1],["진동수",`220 · ${Math.round(220*p/q)}Hz`,0]],[["두 소리",`220 · ${220+S.df}Hz`,0],["맥놀이",S.df?`1초에 ${S.df}번`:"없어요",1]],[["두 음 사이","반음 "+S.sm.toFixed(1)+"개",1],["비율","1 : "+r.toFixed(3),0],["거친 정도",Math.round(bump(S.sm)*100)+"%",1]],[["음",CH[S.ch][1].map(x=>{ const n=NAME[(x+ROOT[S.rt][1])%12]; return S.ch===1||S.ch===2?FLAT[n]||n:n; }).join(" · "),1],["가까운 비율",CH[S.ch][2],0]],[["음",k[0],1],["차이",Math.abs(dev(k))<.05?"없어요":`${Math.abs(dev(k)).toFixed(1)}센트`,1],["맥놀이",k[1]<=6&&k[2]<=6?`1초에 ${Math.abs(k[2]*f-k[1]*DO).toFixed(1)}번`:"뚜렷하지 않아요",0]],[["쌓은 5도",S.up+"번",1],["닿은 음",FIFTH[S.up],0],["어긋남",`${off.toFixed(1)}센트`,1]]][S.step]; },
    steps:[
      {n:"단순한 비율",k:"직접 해보기",h:"자주 만나는 두 소리",legend:"노란 기둥은 두 떨림이 동시에 시작점으로 돌아오는 곳이에요.",
       b:`<p>어울리는 두 음은 진동수 비율이 단순해요. 3:2라면 위가 세 번 떨 때 아래가 두 번 떨고 <b>다시 딱 만나요</b>.</p>`,
       c:S=>ctl(picks("두 음의 사이","iv",IV.map(v=>v[0]),S.iv)+GAP+playBtn("sound","함께 듣기",16))+`<p>${S.iv===4?"두 진동수가 가까워서 빠르게 웅웅거리고 거칠게 들려요.":"만나는 곳이 자주 있어요."}</p>`,
       scene:S=>{ const [,p,q]=IV[S.iv], cyc=12, B=[M.board(170,0)], x=u=>-222+444*u; for(let k=0;k*q<=cyc;k++) B.push({id:"mt"+k,x:x(k*q/cyc)-4,y:-50,z:0,w:8,d:8,h:178,tone:"sun thin"}); return {B,W:[M.line(u=>Math.sin(TAU*cyc*p/q*u),{z:126,amp:30,n:480,y:-41}),M.line(u=>Math.sin(TAU*cyc*u),{z:46,amp:30,n:400,y:-41,tone:"solid"})],V:[[-230,10,0],[230,-70,180]]}; }},
      {n:"맥놀이",k:"직접 해보기",h:"거의 같은 두 소리는 웅웅거려요",legend:"1초 동안의 모습이에요. 빠른 떨림은 줄여 그렸어요.",
       b:`<p>진동수가 조금 다르면 두 떨림이 힘을 합쳤다가 서로 지우기를 되풀이해요. 커졌다 작아지는 횟수는 <b>두 진동수의 차이</b>와 같아요.</p>`,
       c:S=>ctl(range("두 소리의 차이","df",S.df,0,20,1,S.df+"Hz","같음","20Hz")+playBtn("sound","함께 듣기",16)),
       r:`악기를 맞출 때 음이 낮으면 줄을 조이고 높으면 풀어서, 웅웅거림이 사라지게 해요.`,
       scene:S=>({B:[M.board(),{id:"ft",x:-230,y:-40,z:0,w:460,d:70,h:10}],W:[M.line(u=>(Math.sin(TAU*44*u)+Math.sin(TAU*(44+S.df)*u))/2,{n:700,amp:70}),...[1,-1].map(s=>M.line(u=>s*Math.abs(Math.cos(Math.PI*S.df*u)),{n:300,amp:74,tone:"sun"}))],V:[[-230,30,0],[230,-70,180]]})},
      {n:"거친 정도",k:"직접 해보기",h:"골짜기마다 어울리는 음이 있어요",legend:"떨림이 가까울 때의 거친 느낌을 어림하는 식으로 계산했어요.",
       b:`<p>악기 소리에는 여러 배 떨림이 섞여 있어요. 그 떨림끼리 얼마나 부딪히는지 모두 더하면 이런 곡선이 나와요. <b>낮은 곳이 편한 소리</b>예요.</p>`,
       c:S=>ctl(range("두 음 사이","sm",S.sm,0,12,.1,`반음 ${S.sm.toFixed(1)}개`,"같은 음","한 옥타브")+playBtn("sound","함께 듣기",16))+`<p>${Math.abs(S.sm-7)<.05?"깊은 골짜기, 완전5도예요.":Math.abs(S.sm-12)<.05||S.sm<.05?"가장 편한 곳이에요.":Math.abs(S.sm-5)<.05?"완전4도예요. 여기도 골짜기예요.":"7, 5, 12 근처를 찾아보세요."}</p>`,
       scene:S=>{ const x=-222+444*S.sm/12, z=24+bump(S.sm)*125; return {B:[M.board(),{id:"ft",x:-230,y:-40,z:0,w:460,d:60,h:8},{id:"st",x:x-3,y:-56,z:9,w:6,d:6,h:Math.max(2,z-9),tone:"sun thin"},M.ball("pt",x,-46,z,9,{tone:"bad"})],W:[{p:CURVE.map((v,i)=>[-222+444*i/240,-59,24+(v-LO)/(HI-LO)*125]),tone:"acc",over:1}],V:[[-230,20,0],[230,-70,185]]}; }},
      {n:"화음 쌓기",k:"직접 해보기",h:"건반에서 세 음을 함께 눌러요",
       b:`<p>세 음 이상을 함께 울리면 <b>화음</b>이에요. 시작하는 음을 바꿔도 사이 간격이 같으면 같은 느낌이 나요.</p>`,
       c:S=>ctl(picks("화음","ch",CH.map(c=>c[0]),S.ch)+GAP+picks("시작하는 음","rt",ROOT.map(r=>r[0]),S.rt)+GAP+playBtn("sound","화음 듣기",16))+`<p>${CH[S.ch][3]}</p>`,
       scene:S=>{ const on=new Set(CH[S.ch][1].map(k=>k+ROOT[S.rt][1])), B=[{id:"bk",x:-232,y:-104,z:0,w:464,d:22,h:64,tone:"dark"}]; let w=0; for(let k=0;k<24;k++){ const bl=NAME[k%12].includes("#"), p=on.has(k); if(bl) B.push({id:"k"+k,x:-230+w*33-10,y:-80,z:28,w:20,d:92,h:p?8:18,tone:p?"sun":"dark"}); else { B.push({id:"k"+k,x:-230+w*33,y:-80,z:0,w:31,d:160,h:p?18:26,tone:p?"acc":"",face:NAME[k%12],fs:15}); w++; } } return {B,V:[[-232,80,0],[232,-104,70]]}; }},
      {n:"조율의 비밀",k:"직접 해보기",h:"피아노의 미는 조금 높아요",legend:"1센트는 반음의 100분의 1이에요. 높낮이 차이는 크게 키워 그렸어요.",
       b:`<p>단순한 비율로 맞추면 <b>순정률</b>, 옥타브를 똑같이 12로 나누면 <b>평균율</b>이에요. 노란 줄이 평균율, 막대가 순정률의 높이예요.</p>`,
       c:S=>ctl(picks("도와 함께 울릴 음","no",SC.map((s,i)=>i===7?"높은 도":s[0]),S.no)+GAP+picks("맞추는 방법","tu",["순정률","평균율"],S.tu)+GAP+playBtn("sound","함께 듣기",16)),
       scene:S=>({B:SC.map((s,i)=>({id:"nt"+i,x:-228+i*58,y:-30,z:0,w:48,d:60,h:84+dev(s)*3,tone:i===S.no?"acc":"",face:s[0],fs:21,hit:["no",i]})),W:[{p:[[-236,31,84],[236,31,84]],tone:"sun",over:1}],V:[[-236,40,0],[236,-40,120]]})},
      {n:"5도로 한 바퀴",k:"직접 해보기",h:"12번 쌓으면 거의 제자리예요",legend:"한 바퀴가 한 옥타브예요. 음의 자리는 실제 계산이에요.",
       b:`<p>3:2 간격으로 계속 올라가면 12개의 음을 지나 도 가까이로 돌아와요. 하지만 <b>약 23.5센트</b>가 남아요. 평균율은 이 틈을 12로 나눠 감춰요.</p>`,
       c:S=>ctl(range("5도 쌓기","up",S.up,0,12,1,S.up+"번","도","12번")+playBtn("sound","이 음 듣기",16)),
       scene:S=>{ const R=168, at=(c,r=R)=>{ const a=c/1200*TAU-TAU*3/8; return [r*Math.cos(a),r*Math.sin(a)]; }, B=NAME.map((n,i)=>{ const [x,y]=at(i*100); return {id:"pd"+i,x:x-29,y:y-29,z:0,w:58,d:58,h:14,...CYL,tone:i===0?"acc":"",top:n,ts:19}; }), p=Array.from({length:S.up+1},(_,k)=>at(cents(stack(k)[0]),R-46)), e=p.at(-1); B.push({id:"mk",x:e[0]-8,y:e[1]-8,z:0,w:16,d:16,h:34,...CYL,tone:"bad"}); return {B,W:p.length>1?[{p:p.map(([x,y])=>[x,y,4]),tone:"sun"}]:[],V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,0]]}; }}
    ]};
})();

/* ═════════ 3. 악기 속 구조 ═════════ */
const L3=(()=>{
  const {TAU,NAME}=M, V=343, LEN=65;
  const note=f=>{ const n=Math.round(12*Math.log2(f/M.DO)); return NAME[(n%12+12)%12]; };
  const fret=S=>110*2**(S.fr/12), tens=S=>110*Math.sqrt(S.ten)/S.thk, pipe=S=>S.cl?(2*S.n-1)*V/(4*S.len/100):S.n*V/(2*S.len/100);
  const bes=(m,x)=>{ let s=0, t=1; for(let i=1;i<=m;i++) t*=x/2/i; for(let k=0;k<24;k++){ s+=t; t*=-(x*x/4)/((k+1)*(k+1+m)); } return s; };
  const MD=[["전체가 함께",0,2.4048,1,"가장 낮은 소리예요."],["반으로 나뉘어",1,3.8317,.5819,"한쪽이 오르면 다른 쪽이 내려가요."],["넷으로 나뉘어",2,5.1356,.4865,"네 조각이 번갈아 오르내려요."],["가운데와 둘레",0,5.5201,1,"둥근 선을 사이에 두고 반대로 움직여요."]];
  const PART=[["줄","손가락이 튕긴 힘이 여기서 떨림이 돼요. 줄만으로는 소리가 작아요."],["줄받침","줄의 떨림을 얇은 나무판에 전해 줘요."],["앞판","넓은 판이 떨면서 많은 공기를 한꺼번에 밀어요."],["속 공기","통 안의 공기도 함께 떨며 낮은 소리를 키워요."]];
  const ring=(S,f,v)=>{ if(A.open()){ S.pt=0; A.pluck(f,v); } else if(S.pt>=1.5) S.pt=0; },
    vib=S=>S.pt>0&&S.pt<1.5?Math.exp(-S.pt*2.6)*Math.cos(S.pt*38):0;
  return {id:"instrument",title:"악기 속 구조",sub:"줄과 관과 막이 어떤 모양으로 떨며 소리를 내는지 들여다봐요.",legend:M.SIMPLE,real:"실제로는",
    init:()=>({step:0,t:0,pt:0,n:2,fr:5,ten:1,thk:1,cl:0,len:60,md:0,pa:2,box:1}), enter:S=>{ A.hush(); S.t=0; S.pt=0; if(S.step===3) S.n=Math.min(3,S.n); },
    acts:{hum:(S,dt)=>{ S.t+=dt; A.hold(S.step===0?[[110*S.n,.09]]:[[pipe(S),.08]]); }, wave:(S,dt)=>{ S.t+=dt; },
      pluck:(S,dt)=>{ ring(S,S.step===1?fret(S):S.step===2?tens(S):110,S.step===5&&!S.box?.025:.13); S.pt=Math.min(1.5,S.pt+dt); return S.pt<1.5; },
      beat:(S,dt)=>{ if(A.open()){ S.pt=0; A.ping(120*MD[S.md][2]/2.4048,0,.16,.5); } else if(S.pt>=1.5) S.pt=0; S.pt=Math.min(1.5,S.pt+dt); return S.pt<1.5; }},
    goals:[["줄이 떠는 모양",0],["짧을수록 높은 소리",1],["팽팽함과 굵기",2],["관 속 공기의 떨림",3],["소리를 키우는 울림통",5]],
    hud:S=>[[["모양",S.n===1?"통째로 떨기":S.n+"토막",1],["진동수",110*S.n+"Hz",1],["양 끝 빼고 멈춘 점",S.n-1+"곳",0]],[["떠는 길이",(LEN/2**(S.fr/12)).toFixed(1)+"cm",1],["진동수",Math.round(fret(S))+"Hz",1],["음",note(fret(S)),0]],[["진동수",Math.round(tens(S))+"Hz",1],["당기는 힘",S.ten.toFixed(2)+"배",0],["굵기",S.thk.toFixed(1)+"배",0]],[["진동수",Math.round(pipe(S))+"Hz",1],["가까운 음",note(pipe(S)),0],["관",S.cl?"한쪽이 막혔어요":"양쪽이 열렸어요",0]],[["떠는 모양",MD[S.md][0],1],["가장 낮은 떨림의",(MD[S.md][2]/2.4048).toFixed(2)+"배",1]],[["보는 곳",PART[S.pa][0],1],["울림통",S.box?"있어요":"없어요",0]]][S.step],
    steps:[
      {n:"줄의 떨림",k:"직접 해보기",h:"줄은 몇 토막으로도 떨어요",auto:["wave",16],legend:"떨리는 폭은 크게, 빠르기는 느리게 그렸어요.",
       b:`<p>양 끝이 묶인 줄은 통째로도, 둘이나 셋으로 나뉘어서도 떨어요. 나뉜 수만큼 진동수가 <b>2배, 3배</b>가 돼요.</p>`,
       c:S=>ctl(range("나뉜 토막","n",S.n,1,6,1,S.n+"토막","하나","여섯")+playBtn("hum","소리 듣기",16))+`<p>노란 점은 움직이지 않는 곳이에요. 실제 줄은 여러 모양이 한꺼번에 섞여 떨어요.</p>`,
       scene:S=>{ const L=400, f=u=>Math.sin(S.n*Math.PI*u), B=[{id:"bd",x:-236,y:-40,z:0,w:472,d:80,h:24,tone:"sun"},{id:"b1",x:-214,y:-30,z:25,w:14,d:60,h:64,tone:"dark"},{id:"b2",x:200,y:-30,z:25,w:14,d:60,h:64,tone:"dark"}]; for(let k=1;k<S.n;k++) B.push(M.ball("nd"+k,-200+L*k/S.n,6,90,6,{tone:"sun"})); const ln=(a,tone,n=120)=>({p:Array.from({length:n+1},(_,i)=>[-200+L*i/n,0,90+a*f(i/n)]),tone,over:1}); return {B,W:[ln(44,"mute"),ln(-44,"mute"),ln(44*Math.cos(S.t*5),"acc thick")],V:[[-236,40,0],[236,-40,140]]}; }},
      {n:"줄의 길이",k:"직접 해보기",h:"누르는 곳이 음을 정해요",legend:"기타의 다섯째 줄(65cm, 110Hz)로 계산했어요.",
       b:`<p>줄을 누르면 떠는 길이가 짧아져요. 길이가 <b>절반</b>이면 진동수는 두 배, 한 옥타브 위예요. 칸이 뒤로 갈수록 좁아지는 까닭이기도 해요.</p>`,
       c:S=>ctl(range("누르는 칸","fr",S.fr,0,12,1,S.fr?S.fr+"번째 칸":"안 누름","안 누름","12번째")+playBtn("pluck","튕기기",16)),
       scene:S=>{ const X=k=>-230+460*(1-2**(-k/12)), B=[{id:"nk",x:-236,y:-46,z:0,w:280,d:92,h:22,tone:"dark"},{id:"bd",x:46,y:-84,z:0,w:194,d:168,h:22,tone:"sun"},{id:"br",x:224,y:-40,z:23,w:12,d:80,h:9,tone:"dark"},{id:"f0",x:-234,y:-44,z:23,w:6,d:88,h:8}]; for(let k=1;k<=12;k++) B.push({id:"f"+k,x:X(k)-2,y:-44,z:23,w:3,d:88,h:4,tone:k===S.fr?"acc thin":"thin"}); const x=X(S.fr), y=-19, a=vib(S)*9; if(S.fr) B.push({id:"fg",x:(X(S.fr-1)+x)/2-9,y:y-9,z:28,w:18,d:18,h:34,...CYL,tone:"bad"}); const st=(y,tone)=>({p:[[-230,y,32],[230,y,32]],tone,over:1}); return {B,W:[...[-32,-6,8,21,34].map(v=>st(v,"mute")),...(S.fr?[{p:[[-230,y,32],[x,y,32]],tone:"mute",over:1}]:[]),{p:Array.from({length:41},(_,i)=>[x+(230-x)*i/40,y+a*Math.sin(Math.PI*i/40),32]),tone:"acc thick",over:1}],V:[[-236,84,0],[240,-84,60]]}; }},
      {n:"팽팽함과 굵기",k:"직접 해보기",h:"팽팽하고 가늘수록 높아요",legend:"줄 길이는 그대로 두고, 줄의 공식으로 계산했어요.",
       b:`<p>당기는 힘이 <b>4배</b>가 되어야 진동수가 2배가 돼요. 굵기가 2배면 무거워져 진동수는 절반이 돼요.</p>`,
       c:S=>ctl(range("당기는 힘","ten",S.ten,.5,4,.25,S.ten.toFixed(2)+"배","느슨","팽팽")+range("줄의 굵기","thk",S.thk,.5,2,.1,S.thk.toFixed(1)+"배","가늘게","굵게")+playBtn("pluck","튕기기",16)),
       scene:S=>{ const a=vib(S)*13, r=15*Math.cbrt(S.ten)+8, x0=-196, x1=150, z=118, path=Array.from({length:31},(_,i)=>[x0+(x1-x0)*i/30,z+a*Math.sin(Math.PI*i/30)]); return {B:[{id:"tb",x:-236,y:-50,z:0,w:400,d:100,h:74},{id:"p1",x:-206,y:-24,z:75,w:16,d:48,h:46,tone:"dark"},{id:"wh",x:138,y:-8,z:80,w:38,d:16,h:38,...WHEEL,tone:"dark"},prism("st",M.strip(path,2+S.thk*4),{y:9,t:4,tone:"acc"}),{id:"hg",x:175,y:9,z:74-r*2,w:3,d:3,h:28+r*2,tone:"acc thin"},{id:"wt",x:176-r,y:11-r,z:44-r*2,w:r*2,d:r*2,h:r*2,tone:"bad"}],L:[{id:"wl",x:176,y:11+r,z:44-r*2,dy:24,text:"당기는 추"}],V:[[-236,50,0],[222,60,-30],[222,-50,130]]}; }},
      {n:"관 속 공기",k:"직접 해보기",h:"피리 속에서는 공기가 떨어요",auto:["wave",16],legend:"끝에서 생기는 작은 차이는 빼고 계산했어요. 움직임은 크게 그렸어요.",
       b:`<p>관이 길수록 물결이 길어 낮은 소리가 나요. 막힌 끝의 공기는 못 움직이고, <b>열린 끝</b>에서 가장 크게 움직여요.</p>`,
       c:S=>ctl(picks("왼쪽 끝","cl",["열림","막힘"],S.cl)+GAP+range("관의 길이","len",S.len,20,100,5,S.len+"cm","짧게","길게")+range("떠는 모양","n",S.n,1,3,1,S.n+"번째","낮은","높은")+playBtn("hum","소리 듣기",16)),
       scene:S=>{ const L=S.len*4.4, x0=-220, u=q=>S.cl?Math.sin((2*S.n-1)*Math.PI/2*q):Math.cos(S.n*Math.PI*q), B=[{id:"bt",x:x0,y:-40,z:0,w:L,d:70,h:12,tone:"acc"},{id:"bw",x:x0,y:-40,z:13,w:L,d:10,h:74,tone:""},{id:"tp",x:x0,y:-40,z:88,w:L,d:34,h:12,tone:"acc"}]; if(S.cl) B.push({id:"cp",x:x0-14,y:-40,z:0,w:12,d:70,h:100,tone:"dark"}); const n=12, amp=Math.min(14,L/n*.55); for(let i=0;i<n;i++) for(let k=0;k<2;k++){ const q=(i+.5)/n; B.push(M.ball(`a${i}_${k}`,x0+L*q+amp*u(q)*Math.sin(S.t*5),0,34+k*30,Math.min(7,L/n*.3),{tone:Math.abs(u(q))<.3?"sun":"bad"})); } const mx=x0+L/2; return {B,L:[{id:"ln",x:mx,y:30,z:0,dy:26,text:S.len+"cm"}],V:[[-236,40,0],[222,-40,110]]}; }},
      {n:"북의 막",k:"직접 해보기",h:"둥근 막은 줄과 다르게 떨어요",auto:["wave",16],legend:"둥근 막의 떨림을 실제로 계산했어요. 폭은 크게 그렸어요.",
       b:`<p>막의 떨림은 1.59배, 2.14배처럼 <b>딱 떨어지지 않는</b> 배수예요. 그래서 많은 북은 피아노처럼 또렷한 음높이가 잘 안 들려요.</p>`,
       c:S=>ctl(picks("떠는 모양","md",MD.map(m=>m[0]),S.md)+GAP+playBtn("wave","천천히 보기",16)+" "+playBtn("beat","치기",16,1))+`<p>${MD[S.md][4]}</p>`,
       scene:S=>{ const [,m,k,pk]=MD[S.md], n=11, w=34, B=[{id:"dr",x:-198,y:-198,z:0,w:396,d:396,h:30,...CYL,tone:"dark"}], ph=playing?.name==="beat"?Math.exp(-S.pt*2.5)*Math.cos(S.pt*30):Math.sin(S.t*3.4+.9); for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=(i-5)*w, y=(j-5)*w, r=Math.hypot(x,y)/190; if(r>.97) continue; const v=bes(m,k*r)/pk*Math.cos(m*(Math.atan2(y,x)+Math.PI/4))*ph; B.push({id:`m${i}_${j}`,x:x-16,y:y-16,z:31,w:32,d:32,h:40+v*34,tone:(v>.12?"acc":v<-.12?"bad":"")+" thin"}); } return {B,V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,60],[-120,-120,110]]}; }},
      {n:"기타 속",k:"직접 해보기",h:"작은 떨림을 크게 만드는 통",legend:"통을 옆에서 자른 모습이에요. 크기 차이는 예시예요.",
       b:`<p>줄의 떨림은 <b>줄 → 줄받침 → 앞판 → 공기</b> 차례로 전해져요. 통을 빼고 튕겨서 소리를 견주어 보세요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","pa",PART.map(p=>p[0]),S.pa)+GAP+picks("울림통","box",["빼기","넣기"],S.box)+GAP+playBtn("pluck","튕기기",16))+`<p>${PART[S.pa][1]}</p>`,
       scene:S=>{ const a=vib(S), t=(i,o)=>S.pa===i?"acc":o, u=S.box?a*5:0, zt=104, B=[]; if(S.box){ B.push({id:"bt",x:-120,y:-70,z:0,w:350,d:130,h:10,tone:"sun"},{id:"bk",x:-120,y:-70,z:11,w:350,d:8,h:zt-12,tone:"sun"},{id:"s1",x:-120,y:-61,z:11,w:10,d:121,h:zt-12,tone:"sun"},{id:"s2",x:220,y:-61,z:11,w:10,d:121,h:zt-12,tone:"sun"}); for(let i=0;i<14;i++) B.push(M.ball("ar"+i,-88+(i%7)*47,10+(i%2)*14,34+Math.floor(i/7)*34+a*9*(i%2?1:-1),7,{tone:t(3,"")+" thin"})); }
         const pl=(id,x,w)=>({id,x,y:-70,z:zt+u,w,d:130,h:8,tone:t(2,S.box?"sun":"ghost")}); B.push(pl("t1",-120,96),pl("t2",40,190),{id:"nk",x:-240,y:-28,z:zt-6,w:118,d:50,h:24,tone:"dark"},{id:"br",x:150,y:-24,z:zt+9+u,w:16,d:48,h:18,tone:t(1,"dark")},{id:"hd",x:-236,y:-24,z:zt+19,w:8,d:42,h:9,tone:"dark"}); const z=zt+29, p=Array.from({length:41},(_,i)=>[-232+390*i/40,0,z+(i/40)*u+a*12*Math.sin(Math.PI*i/40)]); return {B,W:[{p,tone:S.pa===0?"acc thick":"solid",over:1}],L:S.box?[{id:"ho",x:8,y:-5,z:zt,dy:-64,text:"소리 구멍",tone:"mute"}]:[],V:[[-240,62,0],[232,-70,160]]}; }}
    ]};
})();

/* ═════════ 4. 비트 만들기 ═════════ */
const L4=(()=>{
  const {TAU}=M, ROW=[["심벌",2],["작은북",1],["큰북",0]], ON=s=>[...s.replace(/ /g,"")].map(c=>c==="x"?1:0);
  const SET=[["기본",["xxxx xxxx","..x. ..x.","x... x..."]],["쿵쿵",["..x. ..x.","..x. ..x.","x.x. x.x."]],["엇박 많은",["x.xx .xx.","..x. .x..","x..x ..x."]]], mk=i=>SET[i][1].flatMap(ON);
  const gcd=(a,b)=>b?gcd(b,a%b):a, fr=S=>(S.ph%1+1)%1;
  const bar=S=>240/S.bpm;   // 4박자 한 마디는 몇 초?
  const evs=g=>g.flatMap((v,i)=>v?[[(i%8)/8,w=>A.drum(ROW[Math.floor(i/8)][1],w)]]:[]);
  const swung=S=>Array.from({length:8},(_,i)=>(Math.floor(i/2)+(i%2?S.sw/100:0))/4);
  const now=S=>playing?Math.floor(fr(S)*8):-1;
  const grid=(S,hit=1)=>{ const c=now(S), B=[]; ROW.forEach(([n],r)=>{ const y=-100+r*70; B.push({id:"rn"+r,x:-244,y,z:0,w:84,d:58,h:14,top:n,ts:19,tone:"dark"}); for(let i=0;i<8;i++){ const on=S.g[r*8+i], lit=on&&i===c; B.push({id:`c${r}_${i}`,x:-152+i*50,y,z:0,w:44,d:58,h:lit?34:on?24:10,tone:on?(lit?"sun":"acc"):i%2?"ghost":"",...(hit?{hit:["tap",r*8+i]}:{})}); } }); for(let i=0;i<4;i++) B.push({id:"bt"+i,x:-152+i*100,y:112,z:0,w:94,d:34,h:8,top:(i+1)+"박",ts:18,tone:c>=0&&c>>1===i?"sun":""}); return {B,V:[[-244,150,0],[250,-100,40]]}; };
  const acts={tick:(S,dt)=>A.loop(S,dt,bar(S),[0,1,2,3].map(i=>[i/4,w=>A.ping(i?880:1320,w,.1,.05)])),
    beat:(S,dt)=>A.loop(S,dt,bar(S),evs(S.g)),
    off:(S,dt)=>A.loop(S,dt,bar(S),[...[0,1,2,3].map(i=>[i/4,w=>A.drum(0,w)]),...[0,1,2,3].map(i=>[(i+(S.of?.5:0))/4,w=>A.drum(1,w)])]),
    swing:(S,dt)=>A.loop(S,dt,bar(S),[...swung(S).map(p=>[p,w=>A.drum(2,w)]),[0,w=>A.drum(0,w)],[.25,w=>A.drum(1,w)],[.5,w=>A.drum(0,w)],[.75,w=>A.drum(1,w)]]),
    poly:(S,dt)=>A.loop(S,dt,bar(S),[...Array.from({length:S.pa},(_,i)=>[i/S.pa,w=>A.ping(880,w,.09,.09)]),...Array.from({length:S.pb},(_,i)=>[i/S.pb,w=>A.ping(440,w,.11,.12)])]),
    clear:S=>{ S.g=S.g.map(()=>0); }};
  const play=n=>(S,dt)=>{ acts[n](S,dt); };
  const tempo=S=>range("빠르기","bpm",S.bpm,50,180,5,"1분에 "+S.bpm+"박","느리게","빠르게");
  return {id:"beat",title:"비트 만들기",sub:"고른 박자 위에 소리를 놓고, 어긋나게 겹쳐 리듬을 만들어요.",legend:M.SIMPLE,real:"실제로는",
    init:()=>({step:0,ph:0,sch:-1e-6,bpm:90,g:mk(0),tap:-1,pre:0,of:1,sw:50,pa:3,pb:2}), enter:S=>{ A.hush(); S.ph=0; S.sch=-1e-6; M.onTap(S,n=>{ S.g=S.g.map((v,i)=>i===n?1-v:v); S.pre=-1; }); },
    changed:(S,k)=>{ if(k==="pre") S.g=mk(S.pre); },
    acts:{tick:play("tick"),beat:play("beat"),off:play("off"),swing:play("swing"),poly:play("poly"),clear:S=>{ acts.clear(S); S.pre=-1; }},
    goals:[["고른 박자",0],["칸을 눌러 비트 만들기",1],["템포 바꾸기",2],["박 사이를 치는 엇박",3],["서로 다른 리듬 겹치기",5]],
    hud:S=>{ const k=S.g.filter(Boolean).length, g=gcd(S.pa,S.pb); return [[["빠르기","1분에 "+S.bpm+"박",1],["한 박",(60/S.bpm).toFixed(2)+"초",0],["지금",playing?Math.floor(fr(S)*4)+1+"박":"멈춤",1]],[["놓은 소리",k+"개",1],["한 마디",bar(S).toFixed(1)+"초",0]],[["빠르기","1분에 "+S.bpm+"박",1],["한 마디",bar(S).toFixed(2)+"초",1],["1분 동안",(S.bpm/4).toFixed(1)+"마디",0]],[["큰북","1 · 2 · 3 · 4",0],["작은북",S.of?"박과 박 사이":"박과 똑같이",1]],[["앞 : 뒤",`${S.sw} : ${100-S.sw}`,1],["앞 간격",Math.round(60/S.bpm*S.sw*10)+"ms",0],["뒤 간격",Math.round(60/S.bpm*(100-S.sw)*10)+"ms",0]],[["겹친 리듬",`${S.pa} : ${S.pb}`,1],["함께 치는 때",`한 마디에 ${g}번`,1],["나뉜 칸",S.pa*S.pb/g+"칸",0]]][S.step]; },
    steps:[
      {n:"고른 박자",k:"직접 해보기",h:"똑같은 간격이 리듬의 바닥이에요",
       b:`<p>메트로놈은 같은 간격으로 딱딱 소리를 내요. 여기서는 네 박을 <b>한 마디</b>로 묶고, 첫 박을 조금 높은 소리로 알려 줘요.</p>`,
       c:S=>ctl(tempo(S)+playBtn("tick","켜기",16))+`<p>느린 심장 박동은 1분에 60번쯤이에요.</p>`,
       scene:S=>{ const q=fr(S)*4, a=playing?.52*Math.sin(q*Math.PI):0, L=150, wt=46+(180-S.bpm)*.5, p=d=>[-0+d*Math.sin(a),34+d*Math.cos(a)], n=playing?Math.floor(q):-1, B=[prism("bd",[[-62,0],[-30,190],[30,190],[62,0]],{y:-110,t:70,tone:"dark"}),rod("rd",p(0),p(L),{width:6,y:-38,t:4,tone:"sun"}),rod("wt",p(wt),p(wt+22),{width:26,y:-33,t:5,tone:"bad"}),...[0,1,2,3].map(i=>({id:"bt"+i,x:-216+i*110,y:30,z:0,w:102,d:80,h:n===i?38:26,tone:n===i?(i?"acc":"sun"):"",top:String(i+1),ts:26}))]; return {B,V:[[-216,110,0],[216,-110,195]]}; }},
      {n:"비트 놓기",k:"직접 해보기",h:"칸을 눌러 소리를 놓아요",
       b:`<p>한 줄이 악기 하나, 왼쪽에서 오른쪽이 시간이에요. 칸을 누르면 소리가 켜지고, 다시 누르면 꺼져요. 한 박은 <b>두 칸</b>이에요.</p>`,
       c:S=>ctl(playBtn("beat","재생",16)+" "+act("clear","모두 비우기",1)+GAP+picks("보기에서 시작하기","pre",SET.map(s=>s[0]),S.pre)),scene:S=>grid(S)},
      {n:"템포",k:"직접 해보기",h:"같은 비트도 빠르기로 달라져요",
       b:`<p>비트는 그대로 두고 빠르기만 바꿔 보세요. 느리면 무겁게, 빠르면 신나게 들려요. 이 빠르기를 <b>템포</b>, 1분의 박 수를 <b>BPM</b>이라고 해요.</p>`,
       c:S=>ctl(tempo(S)+playBtn("beat","재생",16))+`<p>앞에서 만든 비트예요. 여기서도 칸을 바꿀 수 있어요.</p>`,scene:S=>grid(S)},
      {n:"엇박",k:"직접 해보기",h:"박과 박 사이를 치면 튀어 올라요",
       b:`<p>큰북은 1, 2, 3, 4를 똑바로 쳐요. 작은북을 그 <b>사이</b>로 옮기면 몸이 들썩이는 엇박이 돼요.</p>`,
       c:S=>ctl(picks("작은북의 자리","of",["박에 맞춰","박 사이에"],S.of)+GAP+tempo(S)+playBtn("off","재생",16)),
       scene:S=>{ const c=now(S), B=[]; for(let i=0;i<8;i++){ const a=i%2===0, b=S.of?!a:a; B.push({id:"lo"+i,x:-232+i*58,y:24,z:0,w:50,d:74,h:a?(c===i?44:30):6,tone:a?(c===i?"sun":"acc"):"ghost",face:a?String(i/2+1):"",fs:20},{id:"hi"+i,x:-232+i*58,y:-96,z:0,w:50,d:74,h:b?(c===i?64:48):6,tone:b?(c===i?"sun":"bad"):"ghost"}); } return {B,L:[{id:"l1",x:-232,y:-60,z:60,dy:-30,text:"작은북",tone:"bad"},{id:"l2",x:-232,y:98,z:0,dy:26,text:"큰북"}],V:[[-236,100,0],[236,-96,70]]}; }},
      {n:"스윙",k:"직접 해보기",h:"뒤 소리를 살짝 늦춰요",legend:"첫 줄의 칸은 소리가 나는 실제 때에 맞춰 놓았어요.",
       b:`<p>한 박을 반으로 똑같이 나누지 않고 앞 간격을 길게, 뒤 간격을 짧게 두면 출렁이는 <b>스윙</b>이 돼요. 2:1에 가까우면 재즈에서 자주 듣는 느낌이에요.</p>`,
       c:S=>ctl(range("앞 간격","sw",S.sw,50,75,1,S.sw+"%","똑같이","많이 늦게")+tempo(S)+playBtn("swing","재생",16)),
       scene:S=>{ const X=p=>-232+p*464, f=fr(S), sp=swung(S), c=playing?sp.findLastIndex(p=>p<=f):-1, B=sp.map((p,i)=>({id:"s"+i,x:X(p),y:-50,z:0,w:(i<7?X(sp[i+1]):232)-X(p)-5,d:64,h:c===i?46:i%2?24:34,tone:c===i?"sun":i%2?"bad":"acc"})); for(let i=0;i<4;i++) B.push({id:"bt"+i,x:-232+i*116,y:34,z:0,w:110,d:50,h:14,top:(i+1)+"박",ts:20}); if(playing) B.push({id:"hd",x:X(f)-3,y:20,z:0,w:5,d:8,h:66,tone:"dark thin"}); return {B,V:[[-232,90,0],[232,-50,60]]}; }},
      {n:"겹치는 리듬",k:"직접 해보기",h:"3과 2를 한 마디에 함께",legend:"한 바퀴가 한 마디예요. 바깥은 높은 소리, 안쪽은 낮은 소리예요.",
       b:`<p>한쪽은 세 번, 한쪽은 두 번 고르게 치면 첫 박에서만 만나요. 서로 다른 나눔이 겹친 이런 리듬을 <b>폴리리듬</b>이라고 해요.</p>`,
       c:S=>ctl(range("바깥 바퀴","pa",S.pa,2,7,1,S.pa+"번","2번","7번")+range("안쪽 바퀴","pb",S.pb,2,7,1,S.pb+"번","2번","7번")+playBtn("poly","재생",16)),
       scene:S=>{ const f=fr(S), at=(p,r)=>{ const a=p*TAU-TAU*3/8; return [r*Math.cos(a),r*Math.sin(a)]; }, hot=p=>playing&&(f-p+1)%1<.07, ring=(r,z=2)=>Array.from({length:73},(_,i)=>[...at(i/72,r),z]), B=[{id:"md",x:-18,y:-18,z:0,w:36,d:36,h:22,...CYL,tone:"dark"}]; const set=(id,n,r,w,tone)=>{ for(let i=0;i<n;i++){ const [x,y]=at(i/n,r), h=hot(i/n); B.push({id:id+i,x:x-w/2,y:y-w/2,z:0,w,d:w,h:h?44:22,...CYL,tone:h?"sun":tone}); } }; set("o",S.pa,178,54,"acc"); set("i",S.pb,96,44,"bad"); return {B,W:[{p:ring(178),tone:"acc"},{p:ring(96),tone:"bad"},{p:[[0,0,24],[...at(f,150),24]],tone:"sun thick",over:1}],V:[[-208,0,0],[208,0,0],[0,208,0],[0,-208,0]]}; }}
    ]};
})();

startApp("music",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
