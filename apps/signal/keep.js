/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 신호와 통신. 표본화, 주파수 나누기, 변조, 오류 고치기, 기지국을 화면에서 계산해요. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f0=v=>String(Math.round(v)+0), f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f2=v=>(Math.abs(v)<.005?0:v).toFixed(2), TAU=2*Math.PI;
const tag=(id,x,y,z,text,tone="",dy=0)=>({id,x,y,z,dy,text,tone}), gap=n=>`<div style="height:${n}px"></div>`;
const memo=fn=>{ const m=new Map(); return (...a)=>{ const k=a.join("|"); if(!m.has(k)){ if(m.size>300) m.clear(); m.set(k,fn(...a)); } return m.get(k); }; };
const uni=seed=>{ let a=seed; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
// 늘 같은 잡음 (정규 분포)
const noise=(seed,n)=>{ const r=uni(seed); return Array.from({length:n},()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(TAU*r())); };
const board=(id,{x=-230,y=-150,z=0,w=460,h=190}={})=>({box:{id,x,y,z,w,d:10,h},at:(u,v)=>[x+12+clamp(u,0,1)*(w-24),y+11,z+10+clamp(v,0,1)*(h-20)],
  line(p,tone="acc"){ return {p:p.map(q=>this.at(...q)),tone,over:1}; },
  fn(f,tone,n=160){ return this.line(Array.from({length:n+1},(_,i)=>[i/n,f(i/n)]),tone); }});
const col=(id,x,name,h,val,tone="acc",{y=0,w=84,fs=17}={})=>({B:[{id:id+"c",x:x+8,y,z:0,w:w-16,d:44,h:Math.max(.5,h),tone,grow:1},{id:id+"n",x,y:y+54,z:0,w,d:34,h:28,face:name,fs,tone:"dark"}],L:[tag(id+"v",x+w/2,y+22,Math.max(3,h),val,"",-24)]});
const mix=(...a)=>({B:a.flatMap(s=>s.B||[]),L:a.flatMap(s=>s.L||[]),W:a.flatMap(s=>s.W||[]),V:a.flatMap(s=>s.V||[])});
/* 소리: 단추를 눌렀을 때만 작게, 잠깐 나요. 재생이 멈추거나 단계를 옮기면 바로 꺼져요. */
let audio=null, sound=null;
function hush(){ if(!sound) return; const s=sound; sound=null; clearInterval(s.watch); try{ s.gain.gain.setTargetAtTime(0,audio.currentTime,.01); s.src.stop(audio.currentTime+.06); }catch(e){} }
function sing(f,dur=1.4,vol=.07){
  if(sound) return performance.now()<sound.end;
  try{ audio=audio||new AudioContext(); audio.resume?.(); const r=audio.sampleRate, n=Math.round(r*dur), buf=audio.createBuffer(1,n,r), d=buf.getChannelData(0); for(let i=0;i<n;i++) d[i]=f(i/r)*Math.min(1,i/r/.02,(n-i)/r/.05);
    const src=audio.createBufferSource(), gain=audio.createGain(); src.buffer=buf; gain.gain.value=vol; src.connect(gain).connect(audio.destination); src.start(); const me=playing;
    sound={src,gain,end:performance.now()+dur*1000,watch:setInterval(()=>{ if(playing!==me) hush(); },40)}; return true;
  }catch(e){ sound=null; return false; }
}
const quiet=(more)=>{ if(!more) hush(); return more; };

/* ═════════ 1. 소리를 숫자로 ═════════ */
const L1=(()=>{
  const F=200, wave=t=>.62*Math.sin(TAU*F*t)+.3*Math.sin(TAU*F*2*t+.8), WIN=.01; // 10ms
  const samples=n=>Array.from({length:n},(_,i)=>({u:(i+.5)/n,v:wave((i+.5)/n*WIN)}));
  const quant=(v,b)=>{ const L=2**b, k=clamp(Math.floor((v+1)/2*L),0,L-1); return {k,v:(k+.5)/L*2-1}; };
  const N=20, qerr=b=>Math.sqrt(samples(N).reduce((s,p)=>s+(p.v-quant(p.v,b).v)**2,0)/N);
  const KIND=[["전화",8000,8,1],["음악 CD",44100,16,2],["녹음실",96000,24,2]], rate=k=>KIND[k][1]*KIND[k][2]*KIND[k][3];
  const FS=2000, W5=.005, alias=f=>Math.abs(f-FS*Math.round(f/FS)), aliasSign=f=>f>FS/2?-1:1;
  // 판 위에 세운 표본 막대 (가운데 줄에서 위아래로)
  const stems=(b,list,tone)=>list.map((p,i)=>{ const a=b.at(p.u,.5+p.v/2), m=b.at(p.u,.5), lo=Math.min(a[2],m[2]), w=Math.min(12,300/list.length); return {id:"s"+i,x:a[0]-w/2,y:a[1],z:lo,w,d:8,h:Math.max(2,Math.abs(a[2]-m[2])),tone:tone+" thin"}; });
  const steps_=(b,list)=>b.line(list.flatMap(p=>[[p.u-.5/list.length,.5+p.v/2],[p.u+.5/list.length,.5+p.v/2]]),"acc");
  return {id:"pcm",title:"소리를 숫자로",sub:"떨리는 소리를 재어 숫자로 적고, 다시 소리로 되돌려요.",legend:"짧은 소리 한 토막을 실제로 재고 계산한 값이에요.",real:"실제로는",
    init:()=>({step:0,f:400,n:12,b:3,k:1,a:500}), enter:()=>hush(),
    acts:{hear:S=>quiet(sing(t=>Math.sin(TAU*S.f*t))),orig:S=>quiet(sing(t=>Math.sin(TAU*S.a*t))),fake:S=>quiet(sing(t=>Math.sin(TAU*alias(S.a)*t)))},
    goals:[["소리는 공기의 떨림",0],["표본화: 일정한 간격으로 재기",1],["양자화: 눈금에 맞추기",2],["소리 파일의 크기 계산",3],["표본이 모자랄 때 생기는 일",4]],
    hud:S=>[
      ()=>[["1초에 떨린 횟수",S.f+"Hz",1],["한 번 떨리는 시간",f2(1000/S.f)+"ms",0]],
      ()=>[["잰 횟수",S.n+"번",1],["1초로 치면",(S.n*100).toLocaleString()+"번",1]],
      ()=>[["비트",S.b+"개",1],["눈금",2**S.b+"칸",1],["평균 틀림",f1(qerr(S.b)*100)+"%",0]],
      ()=>[["1초",(rate(S.k)/1000).toLocaleString()+"kbit",1],["1분",f1(rate(S.k)*60/8/1e6)+"MB",1]],
      ()=>[["진짜 소리",S.a+"Hz",0],["표본이 말하는 소리",alias(S.a)+"Hz",1]]][S.step](),
    steps:[
      {n:"소리의 떨림",k:"직접 해보기",h:"소리는 공기의 떨림이에요",b:`<p>스피커가 앞뒤로 떨면 공기가 밀렸다 당겨져요. <b>빨리 떨수록 높은 소리</b>가 나요. 1초에 떤 횟수를 헤르츠(Hz)로 세요.</p>`,
       c:S=>ctl(range("떨리는 횟수","f",S.f,200,1000,50,S.f+"Hz","낮은 소리","높은 소리")+gap(8)+playBtn("hear","작게 들어 보기",100))+`<p>그림은 1초의 100분의 1이에요. 이 사이에 <b>${f1(S.f/100)}번</b> 떨려요.</p>`,
       scene:S=>{ const b=board("bd"); return {B:[b.box],W:[b.fn(()=>.5,"",2),b.fn(u=>.5+.42*Math.sin(TAU*S.f*u*WIN),"acc",240)],L:[tag("t1",-218,-139,0,"0초","mute",28),tag("t2",205,-139,0,"0.01초","mute",28)]}; }},
      {n:"표본화",k:"직접 해보기",h:"일정한 간격으로 높이를 재요",b:`<p>컴퓨터는 이어진 선을 그대로 담지 못해요. 그래서 <b>일정한 간격마다</b> 높이를 재서 숫자로 적어요. 이걸 표본화라고 해요.</p>`,
       c:S=>ctl(range("0.01초 동안 재는 횟수","n",S.n,3,40,1,S.n+"번","드물게","촘촘히"))+`<p>${S.n<5?"너무 드물어서 원래 모양을 알 수 없어요.":S.n<15?"대강의 모양이 보여요.":"원래 선과 거의 같아졌어요."}</p>`,
       scene:S=>{ const b=board("bd"), p=samples(S.n); return {B:[b.box,...stems(b,p,"sun")],W:[b.fn(u=>.5+wave(u*WIN)/2,"mute"),steps_(b,p)],L:[tag("t1",-120,-139,0,"회색: 진짜 소리","mute",28),tag("t2",90,-139,0,"굵은 선: 적은 값","",28)]}; }},
      {n:"양자화",k:"직접 해보기",h:"잰 높이를 눈금에 맞춰요",b:`<p>잰 높이를 가장 가까운 <b>눈금</b>으로 바꿔 적어요. 비트가 하나 늘 때마다 눈금이 두 배로 촘촘해져요.</p>`,
       c:S=>{ const p=samples(N).slice(2,5).map(q=>[f2(q.v),quant(q.v,S.b)]); return ctl(range("한 번에 쓰는 비트","b",S.b,1,6,1,S.b+"비트","거칠게","곱게"))+table(["잰 높이","눈금","적은 비트"],p.map(([v,q])=>[v,q.k+"번",`<b>${q.k.toString(2).padStart(S.b,"0")}</b>`])); },
       scene:S=>{ const b=board("bd"), p=samples(N).map(q=>({u:q.u,v:quant(q.v,S.b).v})), L=2**S.b; return {B:[b.box,...stems(b,p,"sun")],W:[...(L<=16?Array.from({length:L},(_,i)=>b.line([[0,(i+.5)/L],[1,(i+.5)/L]],"")):[]),b.fn(u=>.5+wave(u*WIN)/2,"mute"),steps_(b,p)],L:[]}; }},
      {n:"파일 크기",k:"직접 해보기",h:"곱하면 파일 크기가 나와요",b:`<p>압축하지 않은 소리는 <b>1초에 잰 횟수 × 비트 × 소리 줄 수</b>가 1초의 크기예요. 왼쪽과 오른쪽 소리를 따로 담으면 두 줄이에요.</p>`,
       c:S=>{ const k=KIND[S.k]; return ctl(picks("어디에 쓸까요","k",KIND.map(a=>a[0]),S.k))+`<p>${k[1].toLocaleString()} × ${k[2]} × ${k[3]}<br>= 1초에 <b>${rate(S.k).toLocaleString()}비트</b></p><p>1분이면 <b>${f1(rate(S.k)*60/8/1e6)}MB</b>예요.</p>`; },
       scene:S=>mix(...KIND.map((k,i)=>col("k"+i,-200+i*150,k[0],rate(i)/4608000*150,f1(rate(i)*60/8/1e6)+"MB",i===S.k?"acc":"",{w:104})),{V:[[60,0,170]]})},
      {n:"다른 소리",k:"직접 해보기",h:"드물게 재면 다른 소리가 돼요",b:`<p>1초에 2,000번 재요. 1,000Hz를 넘는 소리는 표본만 보면 <b>더 낮은 소리</b>와 똑같아서 구별할 수 없어요.</p>`,
       c:S=>ctl(range("진짜 소리","a",S.a,200,1800,100,S.a+"Hz","낮게","높게")+gap(8)+playBtn("orig","진짜",100)+playBtn("fake","표본대로",100,1))+`<p>${S.a>1000?`2000 − ${S.a} = <b>${alias(S.a)}Hz</b>로 들려요.`:S.a===1000?"딱 반이면 다른 파동과 헷갈려요.":"반인 1,000Hz보다 낮아서 그대로 되살아나요."}</p>`,r:`사람은 20,000Hz쯤까지 들어서, CD는 44,100번 재요.`,
       scene:S=>{ const b=board("bd",{h:200}), n=FS*W5, ph=.6, y=(f,u,s=1)=>.5+.42*Math.sin(TAU*f*u*W5+ph)*s, al=alias(S.a), ok=S.a<1000, dots=Array.from({length:n},(_,i)=>{ const u=i/n, q=b.at(u,y(S.a,u)); return {id:"d"+i,x:q[0]-7,y:q[1],z:q[2]-7,w:14,d:8,h:14,...WHEEL,tone:"sun thin"}; });
         return {B:[b.box,...dots],W:[b.fn(u=>y(S.a,u),ok?"acc":"mute",300),...(ok?[]:[b.fn(u=>.5+.42*Math.sin(-TAU*al*u*W5+ph),"bad",200)])],L:ok?[tag("t1",0,-139,0,"표본과 진짜가 같아요","",28)]:[tag("t1",-120,-139,0,"회색: 진짜","mute",28),tag("t2",90,-139,0,S.a===1000?"붉은 선: 표본이 같은 파동":"붉은 선: 되살린 소리","bad",28)]}; }}
    ]};
})();

/* ═════════ 2. 주파수로 나누기 ═════════ */
const L2=(()=>{
  const N=64;
  // 이산 푸리에 변환을 정의 그대로 계산해요. re, im은 파동 하나의 크기에 맞춘 값이에요.
  const dft=x=>{ const n=x.length; return Array.from({length:n/2+1},(_,k)=>{ let re=0,im=0; x.forEach((v,i)=>{ re+=v*Math.cos(TAU*k*i/n); im-=v*Math.sin(TAU*k*i/n); }); const s=(k===0||k===n/2?1:2)/n; return {k,re:re*s,im:im*s,a:Math.hypot(re,im)*s}; }); };
  const build=(F,u)=>F.reduce((s,f)=>s+f.re*Math.cos(TAU*f.k*u)-f.im*Math.sin(TAU*f.k*u),0);
  const of=f=>Array.from({length:N},(_,i)=>f(i/N)), NZ=noise(11,N);
  const sq=u=>(u%1)<.5?1:-1;
  const SRC=[["한 가지 음",of(u=>Math.sin(TAU*4*u))],["두 음",of(u=>.8*Math.sin(TAU*4*u)+.5*Math.sin(TAU*11*u))],["네모 파동",of(u=>sq(2*u+.25/16))],["잡음",NZ.map(v=>v*.4)]], SP=SRC.map(s=>dft(s[1]));
  const MIXX=of(u=>.9*Math.sin(TAU*3*u)+.6*Math.sin(TAU*7*u+1)), MF=dft(MIXX);
  const SQ=dft(of(u=>sq(u+.5/N))), sqTerms=n=>SQ.filter(f=>f.k%2===1).slice(0,n);
  const VOICE=of((u)=>.7*Math.sin(TAU*2*u)+.45*Math.sin(TAU*5*u+1)+.3*Math.sin(TAU*8*u+2)+.15*Math.sin(TAU*13*u)).map((v,i)=>v+.06*NZ[i]), VF=dft(VOICE);
  const keep=memo(n=>[...VF].sort((a,b)=>b.a-a.a).slice(0,n)), count=n=>keep(n).reduce((s,f)=>s+(f.k===0||f.k===N/2?1:2),0), pw=F=>F.reduce((s,f)=>s+f.a*f.a*(f.k===0||f.k===N/2?2:1),0), kept=n=>pw(keep(n))/pw(VF);
  // 주파수 막대 줄
  const specRow=(F,from,to,{x=-230,y=20,w=460,unit=90,tone=()=>"acc"}={})=>{ const n=to-from+1, s=w/n; return F.slice(from,to+1).map((f,i)=>({id:"f"+f.k,x:x+i*s+1,y,z:0,w:s-3,d:40,h:3+f.a*unit,tone:tone(f)+" thin",grow:1})); };
  // 막대 앞에 놓는 번호 칸
  const nums=(ks,n)=>ks.map(k=>({id:"n"+k,x:-230+(k-.5)*460/n-17,y:66,z:0,w:34,d:30,h:6,top:String(k),ts:15,tone:"dark"}));
  // 시간에 따라 달라지는 소리 세 가지: t는 0~1
  const SONG=[["올라가는 소리",t=>300+900*t],["두 음 번갈아",t=>Math.floor(t*4)%2?1000:500],["내려가는 소리",t=>1200-900*t]], FR=12, BN=8, SR=3200;
  const song=memo(i=>{ const L=SR*1.2, out=new Float32Array(L); let p=0; for(let k=0;k<L;k++){ p+=SONG[i][1](k/L)/SR; out[k]=Math.sin(TAU*p); } return out; });
  // 토막마다 64개씩 떼어 주파수로 나누고, 네 칸씩 묶어요 (한 묶음 200Hz)
  const gram=memo(i=>{ const x=song(i); return Array.from({length:FR},(_,t)=>{ const at=Math.floor((t+.5)*x.length/FR)-32, F=dft(Array.from({length:64},(_,k)=>x[at+k]*(.5-.5*Math.cos(TAU*k/63)))); return Array.from({length:BN},(_,b)=>Math.sqrt([0,1,2,3].reduce((s,j)=>s+F[b*4+j].a**2,0))); }); });
  const sum3=S=>u=>S.a1*Math.sin(TAU*2*u)+S.a2*Math.sin(TAU*5*u)+S.a3*Math.sin(TAU*11*u);
  return {id:"fourier",title:"주파수로 나누기",sub:"복잡한 소리를 단순한 파동으로 쪼개고, 꼭 필요한 것만 남겨요.",legend:"숫자 64개짜리 신호를 실제로 변환한 결과예요.",real:"실제로는",
    init:()=>({step:0,a1:.6,a2:.3,a3:.1,k:3,src:1,n:2,keep:6,song:0}), enter:()=>hush(),
    acts:{hear:S=>quiet(sing(t=>(S.a1*Math.sin(TAU*200*t)+S.a2*Math.sin(TAU*500*t)+S.a3*Math.sin(TAU*1100*t))/1.5)),
      tune:S=>{ if(sound) return quiet(performance.now()<sound.end); const f=SONG[S.song][1]; let p=0,last=0; return quiet(sing(t=>{ p+=f(Math.min(.999,t/1.4))*(t-last); last=t; return Math.sin(TAU*p); })); }},
    goals:[["복잡한 소리는 파동의 합",0],["곱하고 더해서 찾아내기",1],["주파수 그림 읽기",2],["파동을 더해 되살리기",3],["필요한 것만 남기는 압축",4]],
    hud:S=>[
      ()=>[["섞은 파동",[S.a1,S.a2,S.a3].filter(v=>v>0).length+"개",1]],
      ()=>[["찾는 파동",S.k+"번 떨림",1],["들어 있는 양",f2(MF[Math.round(S.k)].a),1]],
      ()=>[["신호",SRC[S.src][0],1],["가장 센 곳",argmax(SP[S.src].map(f=>f.a))+"번 떨림",1]],
      ()=>[["더한 파동",S.n+"개",1],["평균 틀림",f0(Math.sqrt(of(u=>(build(sqTerms(S.n),u)-sq(u+.5/N))**2).reduce((a,b)=>a+b)/N)*100)+"%",1]],
      ()=>[["남긴 파동",S.keep+" / 33개",1],["남은 힘",f1(kept(S.keep)*100)+"%",1]],
      ()=>[["소리",SONG[S.song][0],1],["나눈 토막",FR+"개",0]]][S.step](),
    steps:[
      {n:"파동 섞기",k:"직접 해보기",h:"파동 셋을 섞으면 복잡해져요",b:`<p>아무리 복잡한 소리도 <b>단순한 파동 여러 개의 합</b>으로 볼 수 있어요. 세 파동의 크기를 바꿔 섞어 보세요.</p>`,
       c:S=>ctl(range("느린 파동","a1",S.a1,0,1,.05,f2(S.a1),"","")+range("중간 파동","a2",S.a2,0,1,.05,f2(S.a2),"","")+range("빠른 파동","a3",S.a3,0,1,.05,f2(S.a3),"","")+gap(4)+playBtn("hear","작게 들어 보기",100)),
       scene:S=>{ const b=board("bd",{h:130,z:0}), f=sum3(S), m=[[S.a1,2],[S.a2,5],[S.a3,11]]; const rows=m.map(([a,k],i)=>({id:"w"+i,x:-230+i*158,y:-20,z:0,w:144,d:10,h:80,a,k})); return {B:[{...b.box,z:0,h:170},...rows.map(({a,k,...o})=>o)],W:[{p:Array.from({length:201},(_,i)=>[-218+436*i/200,-139,85+f(i/200)*27]),tone:"acc",over:1},...rows.map(o=>({p:Array.from({length:81},(_,i)=>[o.x+8+128*i/80,-9,40+o.a*32*Math.sin(TAU*o.k*i/80)]),tone:["sun","solid","bad"][o.k===2?0:o.k===5?1:2],over:1}))],L:[]}; }},
      {n:"찾아내기",k:"직접 해보기",h:"곱해서 더하면 들어 있는지 보여요",b:`<p>신호에 찾고 싶은 파동을 곱해 모두 더해요. 그 파동이 <b>들어 있으면 값이 쌓이고</b>, 없으면 더하기와 빼기가 지워져요. 파동이 어디서 시작했든 찾도록 사인과 코사인으로 두 번 재서 합쳐요.</p>`,
       c:S=>ctl(range("찾는 파동","k",S.k,1,12,1,S.k+"번 떨림","느리게","빠르게"))+`<p>${MF[Math.round(S.k)].a>.05?`찾았어요! 크기는 <b>${f2(MF[Math.round(S.k)].a)}</b>이에요.`:"이 파동은 들어 있지 않아요."}</p><p>이 신호에는 파동 두 개가 숨어 있어요.</p>`,
       scene:S=>{ const b=board("bd",{h:150}), f=MF[Math.round(S.k)], ph=f.a>.05?Math.atan2(-f.im,f.re):-Math.PI/2; return {B:[b.box,...specRow(MF,1,12,{y:20,unit:80,tone:q=>q.k===S.k?"sun":""}),...nums([1,2,3,4,5,6,7,8,9,10,11,12],12)],W:[b.line(MIXX.map((v,i)=>[i/N,.5+v/3.4]),"acc"),b.fn(u=>.5+.22*Math.cos(TAU*S.k*u-ph),"sun",240)],L:[]}; }},
      {n:"주파수 그림",k:"직접 해보기",h:"파동마다 얼마나 들었나 봐요",b:`<p>모든 파동을 차례로 찾아 막대로 세우면 <b>주파수 그림</b>이 돼요. 이 계산을 푸리에 변환이라고 불러요.</p>`,
       c:S=>ctl(picks("신호","src",SRC.map(s=>s[0]),S.src))+`<p>${["4번 떨리는 자리에만 막대가 솟아요.","4번과 11번 자리에 막대가 솟아요.","홀수 배의 막대가 점점 작아지며 이어져요.","어디에나 조금씩 퍼져 있어요."][S.src]}</p>`,
       scene:S=>{ const b=board("bd",{h:150}), x=SRC[S.src][1]; return {B:[b.box,...specRow(SP[S.src],1,24,{unit:80}),...nums([4,8,12,16,20,24],24)],W:[b.line(x.map((v,i)=>[i/(N-1),.5+v/3.1]),"acc")],L:[]}; }},
      {n:"다시 더하기",k:"직접 해보기",h:"둥근 파동으로 네모를 만들어요",b:`<p>나눈 파동을 다시 더하면 원래 신호로 돌아가요. 둥근 파동만 더해도 <b>많이 더할수록 네모</b>에 가까워져요.</p>`,
       c:S=>ctl(range("더하는 파동","n",S.n,1,16,1,S.n+"개","하나","모두"))+`<p>${S.n===1?"아직 둥글둥글해요.":S.n<16?"모서리 옆에 작은 출렁임이 남아요.":"잰 자리 64곳에서는 원래와 똑같아요."}</p>`,
       scene:S=>{ const b=board("bd",{h:170}), T=sqTerms(S.n); return {B:[b.box,...specRow(SQ,1,32,{unit:50,tone:f=>T.includes(f)?"acc":""})],W:[b.line([[0,.83],[.5,.83],[.5,.17],[1,.17]],"mute"),b.fn(u=>.5+build(T,u-.5/N)*.33,"acc",320)],L:[]}; }},
      {n:"압축하기",k:"직접 해보기",h:"작은 파동은 버려도 비슷해요",b:`<p>파동 33개 중 <b>큰 것만 남기고</b> 나머지를 버려요. 몇 개만 있어도 원래와 거의 같은 모양이 되니 적게 담을 수 있어요.</p>`,
       c:S=>ctl(range("남길 파동","keep",S.keep,1,33,1,S.keep+"개","조금","모두"))+`<p>${S.keep===33?"하나도 버리지 않아 숫자 64개 그대로예요.":`숫자 64개를 <b>${count(S.keep)}개</b>로 줄였어요. 어느 파동을 남겼는지도 함께 적어 둬야 해요.`}</p>`,r:`음악 압축은 귀가 잘 못 듣는 부분을 골라 더 거칠게 적어요.`,
       scene:S=>{ const b=board("bd",{h:170}), T=keep(S.keep); return {B:[b.box,...specRow(VF,0,32,{unit:80,tone:f=>T.includes(f)?"acc":""})],W:[b.line(VOICE.map((v,i)=>[i/(N-1),.5+v/3.6]),"mute"),b.line(Array.from({length:253},(_,i)=>[i/252,.5+build(T,i/4/N)/3.6]),"acc")],L:[]}; }},
      {n:"시간까지 보기",k:"직접 해보기",h:"토막 내면 바뀌는 소리도 보여요",b:`<p>말이나 노래는 계속 바뀌어요. 짧은 <b>토막마다</b> 주파수를 나눠 늘어놓으면, 소리가 시간에 따라 움직이는 모습이 보여요.</p>`,
       c:S=>ctl(picks("소리","song",SONG.map(s=>s[0]),S.song)+gap(8)+playBtn("tune","작게 들어 보기",100))+`<p>앞쪽으로 올수록 높은 소리예요.</p>`,
       scene:S=>{ const G=gram(S.song); return {B:G.flatMap((g,t)=>g.map((v,b)=>({id:`g${t}_${b}`,x:-216+t*36,y:-110+b*26,z:0,w:33,d:23,h:4+v*70,tone:v>.35?"acc thin":v>.12?"sun thin":"thin"}))),L:[tag("tm",0,110,0,"시간 →","mute",24),tag("hz",232,0,0,"높은 소리 ↙","mute",10)],V:[[-216,110,0],[216,-110,70]]}; }}
    ]};
})();

/* ═════════ 3. 전파에 싣기 ═════════ */
const L3=(()=>{
  const ANT=[[1e3,"목소리"],[1e6,"AM 라디오"],[1e8,"FM 라디오"],[8e8,"휴대폰"],[2.4e9,"와이파이"],[2.8e10,"아주 빠른 5G"]], quarter=f=>3e8/f/4, len=v=>v>=1000?f0(v/1000)+"km":v>=1?f0(v)+"m":v>=.01?f1(v*100)+"cm":f1(v*1000)+"mm", hz=f=>f>=1e9?f1(f/1e9)+"GHz":f>=1e6?f0(f/1e6)+"MHz":f0(f/1e3)+"kHz";
  const msg=u=>Math.sin(TAU*2*u), FC=24;
  const am=(u,m)=>(1+m*msg(u))*Math.sin(TAU*FC*u), fmPh=(u,d)=>TAU*FC*u+d*(1-Math.cos(TAU*2*u))/2;
  const KIND=["세기","주파수","위상"];
  const key=(S,u)=>{ const i=Math.min(7,Math.floor(u*8)), b=S.bits[i], v=u*8-i; return S.kind===0?(b?1:.25)*Math.sin(TAU*3*v):S.kind===1?.9*Math.sin(TAU*(b?5:2)*v):.9*Math.sin(TAU*3*v+(b?0:Math.PI)); };
  const PTS=[2,4,16,64], cons=memo(i=>{ const n=PTS[i]; if(n===2) return [[-1,0],[1,0]]; const q=Math.sqrt(n), s=Math.sqrt((2*(q*q-1))/3); return Array.from({length:n},(_,k)=>[(2*(k%q)-q+1)/s,(2*Math.floor(k/q)-q+1)/s]); });
  const NX=noise(21,600), NY=noise(22,600);
  const got=memo((i,sd)=>{ const P=cons(i); return Array.from({length:600},(_,k)=>{ const t=k%P.length, x=P[t][0]+NX[k]*sd, y=P[t][1]+NY[k]*sd; let best=0,bd=9e9; P.forEach((p,j)=>{ const d=(p[0]-x)**2+(p[1]-y)**2; if(d<bd){bd=d;best=j;} }); return {x,y,bad:best!==t}; }); });
  const errs=S=>got(S.q,S.nz).filter(g=>g.bad).length/600;
  const ratio=S=>{ const r=10**(S.snr/10); return r<100?f2(r):f1(r); };
  const cap=S=>S.bw*Math.log2(1+10**(S.snr/10)), amt=v=>v>=1000?f1(v/1000)+"Gbps":f0(v)+"Mbps";
  return {id:"radio",title:"전파에 싣기",sub:"소리와 비트를 전파에 실어 보내는 세 가지 방법을 만져 봐요.",legend:"반송파는 알아보기 쉽게 실제보다 훨씬 느리게 그렸어요.",real:"실제로는",
    init:()=>({step:0,w:2,m:.6,d:16,kind:2,bits:[1,0,1,1,0,0,1,0],q:1,nz:.1,bw:20,snr:20,set tap(i){ this.bits=this.bits.map((v,k)=>k===i?1-v:v); },get tap(){ return -1; }}), enter:()=>hush(),
    goals:[["왜 높은 주파수에 싣나",0],["세기와 주파수에 싣기",2],["비트를 싣는 세 가지 방법",3],["한 번에 여러 비트 보내기",4],["대역폭과 속도의 한계",5]],
    hud:S=>[
      ()=>[["주파수",hz(ANT[Math.round(S.w)][0]),1],["안테나 길이",len(quarter(ANT[Math.round(S.w)][0])),1]],
      ()=>[["싣는 깊이",f0(S.m*100)+"%",1],["상태",S.m>1?"찌그러져요":S.m===0?"소리 없음":"깨끗해요",1]],
      ()=>[["가장 느릴 때",f0(FC-S.d)+"번",1],["가장 빠를 때",f0(FC+S.d)+"번",1]],
      ()=>[["싣는 곳",KIND[S.kind],1],["보낸 비트",S.bits.join(""),0]],
      ()=>[["한 번에",Math.log2(PTS[S.q])+"비트",1],["틀린 비율",f1(errs(S)*100)+"%",1]],
      ()=>[["대역폭",S.bw+"MHz",0],["신호 ÷ 잡음",ratio(S)+"배",0],["최고 속도",amt(cap(S)),1]]][S.step](),
    steps:[
      {n:"반송파",k:"직접 해보기",h:"높은 주파수라야 안테나가 짧아요",b:`<p>막대 안테나는 흔히 파장의 4분의 1쯤으로 만들어요. 목소리만큼 느린 1,000Hz 전파라면 안테나가 <b>75km</b>나 돼요.</p>`,
       c:S=>ctl(range("전파","w",S.w,0,5,1,ANT[Math.round(S.w)][1],"느림","빠름"))+`<p>3억 m/s ÷ ${hz(ANT[Math.round(S.w)][0])} ÷ 4 = <b>${len(quarter(ANT[Math.round(S.w)][0]))}</b></p><p>그래서 느린 신호를 빠른 전파에 실어 보내요. 이 전파가 반송파예요.</p>`,
       scene:S=>{ const i=Math.round(S.w), h=[200,150,96,66,44,26][i]; return {B:[{id:"base",x:-50,y:-40,z:0,w:100,d:80,h:16,tone:"dark"},{id:"ant",x:-7,y:-7,z:16,w:14,d:14,h,...CYL,tone:"acc"},{id:"tip",x:-11,y:-11,z:16+h,w:22,d:22,h:10,...CYL,tone:"sun"}],W:[1,2,3].map(k=>({p:Array.from({length:25},(_,j)=>{ const a=-Math.PI*.22+Math.PI*.44*j/24, r=30+k*(46-i*5); return [Math.cos(a)*r*.75,-Math.cos(a)*r*.75,16+h*.8+Math.sin(a)*r]; }),tone:"acc",over:1})),L:[tag("ln",0,40,0,len(quarter(ANT[i][0])),"sun",30)],V:[[-120,60,0],[120,-60,236]]}; }},
      {n:"세기에 싣기",k:"직접 해보기",h:"전파의 크기를 소리대로 바꿔요",b:`<p>빠른 반송파의 <b>세기</b>를 소리 모양대로 키우고 줄여요. 받는 쪽은 바깥 테두리만 따라가면 소리를 되찾아요. AM 라디오의 방법이에요.</p>`,
       c:S=>ctl(range("싣는 깊이","m",S.m,0,1.5,.05,f0(S.m*100)+"%","얕게","깊게"))+`<p>${S.m>1?"100%를 넘으면 테두리가 가운데에서 접혀 소리가 찌그러져요.":S.m===0?"반송파만 있고 소리는 실리지 않았어요.":S.m<.2?"거의 안 실려서 작게 들려요.":"노란 선이 실어 보낸 소리예요."}</p>`,
       scene:S=>{ const b=board("bd",{h:200}); return {B:[b.box],W:[b.fn(u=>.5+am(u,S.m)*.19,"acc",700),b.fn(u=>.5+Math.abs(1+S.m*msg(u))*.19,"sun",320)],L:[]}; }},
      {n:"주파수에 싣기",k:"직접 해보기",h:"떨리는 빠르기를 바꿔요",b:`<p>세기는 그대로 두고 <b>주파수</b>를 소리대로 바꿔요. 잡음이 흔든 세기는 받는 쪽에서 걷어 낼 수 있어서, 신호가 넉넉하면 더 깨끗해요. FM 라디오의 방법이에요.</p>`,
       c:S=>ctl(range("빠르기를 바꾸는 폭","d",S.d,0,20,1,S.d+"번","좁게","넓게"))+`<p>${S.d===0?"폭이 0이면 빠르기가 그대로라 소리가 실리지 않아요.":"노란 선이 높은 곳에서 촘촘하고, 낮은 곳에서 성겨요. 폭을 넓히면 <b>전파 자리도 더 많이</b> 써요."}</p>`,
       scene:S=>{ const b=board("bd",{h:200}); return {B:[b.box],W:[b.fn(u=>.36+Math.sin(fmPh(u,S.d))*.3,"acc",900),b.fn(u=>.86+msg(u)*.1,"sun",160)],L:[]}; }},
      {n:"비트 싣기",k:"직접 해보기",h:"0과 1도 세 곳에 실어요",b:`<p>비트를 실을 때도 <b>세기, 주파수, 위상</b> 중 하나를 바꿔요. 위상은 파동이 시작하는 자리예요. 앞의 비트를 눌러 바꿔 보세요.</p>`,
       c:S=>ctl(picks("싣는 곳","kind",KIND,S.kind))+`<p>${["1은 크게, 0은 작게 떨려요.","1은 빨리, 0은 천천히 떨려요.","1과 0은 위아래가 뒤집힌 모양이에요."][S.kind]}</p>`,
       scene:S=>{ const b=board("bd",{h:170}); return {B:[b.box,...S.bits.map((v,i)=>({id:"b"+i,x:-216+i*54.5,y:0,z:0,w:48,d:48,h:44,face:String(v),fs:24,tone:v?"acc":"",hit:["tap",i]}))],W:[b.fn(u=>.5+key(S,Math.min(.99999,u))*.42,"acc",640),...[1,2,3,4,5,6,7].map(i=>b.line([[i/8,0],[i/8,1]],""))],L:[]}; }},
      {n:"여러 비트",k:"직접 해보기",h:"점이 많을수록 많이 실어요",b:`<p>세기와 위상을 함께 바꾸면 <b>점 하나가 여러 비트</b>를 뜻해요. 점이 많으면 빠르지만, 잡음에 흔들려 옆 점과 헷갈려요.</p>`,
       c:S=>ctl(picks("점의 수","q",PTS.map(p=>p+"개"),S.q)+gap(6)+range("잡음","nz",S.nz,0,.4,.02,f2(S.nz),"조용함","시끄러움"))+`<p>받은 600번 중 <b>${Math.round(errs(S)*600)}번</b> 다른 점으로 잘못 읽었어요. 그림은 처음 64번만 보여 줘요.</p>`,r:`와이파이는 잡음이 적으면 점을 늘리고, 많으면 줄여요.`,
       scene:S=>{ const K=95, P=cons(S.q), g=got(S.q,S.nz).slice(0,64), at=(x,y,r,z,h,o)=>({x:clamp(x*K,-133,133)-r,y:clamp(y*K,-133,133)-r,z,w:r*2,d:r*2,h,...CYL,...o}); return {B:[{id:"pl",x:-140,y:-140,z:0,w:280,d:280,h:10},...P.map((p,i)=>({id:"p"+i,...at(p[0],p[1],S.q===3?5:8,11,3,{tone:"dark thin"})})),...(S.nz>0?g.map((p,i)=>({id:"g"+i,...at(p.x,p.y,4,15+i*.02,4,{tone:(p.bad?"bad":"sun")+" thin"})})):[])],W:[[[-136,0,10.5],[136,0,10.5]],[[0,-136,10.5],[0,136,10.5]]].map(p=>({p,tone:"mute",over:0})),L:[],V:[[-140,-140,20],[140,140,0]]}; }},
      {n:"대역폭",k:"직접 해보기",h:"길이 넓을수록 빨리 보내요",b:`<p>전파가 차지하는 주파수의 폭을 <b>대역폭</b>이라고 해요. 폭이 넓고 잡음이 적을수록 빨라요. 그 한계도 계산할 수 있어요.</p>`,
       c:S=>ctl(range("대역폭","bw",S.bw,5,100,5,S.bw+"MHz","좁게","넓게")+range("신호의 세기","snr",S.snr,0,30,1,S.snr+"dB","약함","강함"))+`<p>${S.bw} × log₂(1 + ${ratio(S)}) ≈ <b>${amt(cap(S))}</b></p>`,r:`섀넌이 1948년에 밝힌 한계예요. 고르게 퍼진 잡음 속에서 틀림없이 보내려면 이보다 빠를 수 없어요.`,
       scene:S=>{ const w=S.bw*3.6, h=Math.log2(1+10**(S.snr/10))*15; return {B:[{id:"road",x:-185,y:-40,z:0,w:370,d:110,h:8,tone:"dark"},{id:"bx",x:-180,y:-25,z:9,w,d:60,h,tone:"acc"}],L:[tag("bw",-180+w/2,70,0,"대역폭 "+S.bw+"MHz","sun",30),tag("rt",-180+w/2,5,9+h,amt(cap(S)),"",-26)],V:[[-185,70,0],[185,70,0],[0,0,165]]}; }}
    ]};
})();

/* ═════════ 4. 잡음과 오류 고치기 ═════════ */
const L4=(()=>{
  const SENT=[1,0,1,1,0,0,1,0,1,1], NZ=noise(5,10);
  // 해밍(7,4): 자리 1,2,4가 검사 비트, 3,5,6,7이 자료
  const enc=d=>{ const [a,b,c,e]=d; return [a^b^e,a^c^e,a,b^c^e,b,c,e]; }, synd=r=>(r[0]^r[2]^r[4]^r[6])+2*(r[1]^r[2]^r[5]^r[6])+4*(r[3]^r[4]^r[5]^r[6]);
  const fix=r=>{ const s=synd(r); return r.map((v,i)=>i===s-1?1-v:v); }, dat=r=>[r[2],r[4],r[5],r[6]];
  const erfc=x=>{ const t=1/(1+.3275911*x); return t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*Math.exp(-x*x); }, Q=x=>erfc(x/Math.SQRT2)/2;
  const ok=[p=>(1-p)**4,p=>((1-p)**3+3*p*(1-p)**2)**4,p=>(1-p)**7+7*p*(1-p)**6], WAY=["그대로","세 번씩","해밍"], SIZE=[4,12,7];
  const bitRow=(id,bits,x0,y,{tones=()=>"",hit,w=48,g=54,z=0,h=46}={})=>bits.map((v,i)=>({id:id+i,x:x0+i*g,y,z,w,d:48,h,face:String(v),fs:24,tone:tones(i,v),hit:hit?[hit,i]:null}));
  const flip=(f,i)=>f.map((v,k)=>k===i?1-v:v), rx=(s,f)=>s.map((v,i)=>v^f[i]), cnt=a=>a.reduce((x,y)=>x+y,0);
  const WORD=[1,0,1,1,0,0,1], PAR=[...WORD,cnt(WORD)%2], TRI=[1,0,1].flatMap(v=>[v,v,v]);
  const name=(id,x,y,t,w=92)=>({id,x,y,z:0,w,d:34,h:28,face:t,fs:17,tone:"dark"});
  const P_=S=>10**S.lp;
  return {id:"code",title:"잡음과 오류 고치기",sub:"잡음에 뒤집힌 비트를 찾아내고, 다시 묻지 않고 고쳐요.",legend:"비트 몇 개로 줄였지만, 찾고 고치는 계산은 실제예요.",real:"실제로는",
    init:()=>({step:0,sd:.2,fp:Array(8).fill(0),ft:Array(9).fill(0),d:[1,0,1,1],fh:Array(7).fill(0),lp:-1.5,
      set tapP(i){ this.fp=flip(this.fp,i); },get tapP(){ return -1; },set tapT(i){ this.ft=flip(this.ft,i); },get tapT(){ return -1; },set tapD(i){ this.d=flip(this.d,i); },get tapD(){ return -1; },set tapH(i){ this.fh=flip(this.fh,i); },get tapH(){ return -1; }}),
    enter:S=>{ hush(); S.fp=Array(8).fill(0); S.ft=Array(9).fill(0); S.fh=Array(7).fill(0); if(S.step===4) S.fh[4]=1; if(S.step===1) S.fp[2]=1; if(S.step===2) S.ft[4]=1; },
    acts:{clearP:S=>{ S.fp=Array(8).fill(0); },clearT:S=>{ S.ft=Array(9).fill(0); },clearH:S=>{ S.fh=Array(7).fill(0); }},
    goals:[["잡음이 비트를 뒤집어요",0],["패리티로 틀림 알아채기",1],["되풀이해서 고치기",2],["검사 비트 세 개로 고치기",4],["방법마다 치르는 값",5]],
    hud:S=>[
      ()=>[["받은 비트","10개",0],["뒤집힌 비트",SENT.filter((b,i)=>(b+NZ[i]*S.sd>.5?1:0)!==b).length+"개",1],["뒤집힐 확률",(p=>p<.0001?"거의 0%":p<.01?f2(p*100)+"%":f1(p*100)+"%")(S.sd?Q(.5/S.sd):0),1]],
      ()=>(n=>[["1의 개수",n+"개",1],["판정",n%2?"틀렸어요":"이상 없음",1]])(cnt(rx(PAR,S.fp))),
      ()=>[["뒤집은 비트",cnt(S.ft)+"개",0],["되살린 값",[0,1,2].map(i=>cnt(rx(TRI,S.ft).slice(i*3,i*3+3))>1?1:0).join(" "),1]],
      ()=>[["자료",S.d.join(""),0],["보내는 비트",enc(S.d).join(""),1]],
      ()=>(s=>[["검사 결과",s?s+"번을 고침":"모두 짝수",1],["되살린 자료",dat(fix(rx(enc(S.d),S.fh))).join(""),1]])(synd(rx(enc(S.d),S.fh))),
      ()=>[["비트가 뒤집힐 확률",f2(P_(S)*100)+"%",1]]][S.step](),
    steps:[
      {n:"잡음",k:"직접 해보기",h:"잡음이 비트를 뒤집어요",b:`<p>1은 높은 신호, 0은 낮은 신호로 보내요. 가는 길에 잡음이 섞이면 높이가 흔들려요. <b>가운데 선</b>을 넘어가면 잘못 읽어요.</p>`,
       c:S=>ctl(range("잡음의 크기","sd",S.sd,0,.8,.05,f2(S.sd),"조용함","시끄러움"))+`<p>붉은 막대가 잘못 읽은 비트예요. 앞줄은 보낸 비트예요.</p>`,
       scene:S=>{ const v=SENT.map((b,i)=>clamp(b+NZ[i]*S.sd,-.35,1.5)), x=i=>-230+i*46; return {B:[{id:"flr",x:-234,y:-34,z:0,w:468,d:58,h:6,tone:"dark"},...v.map((q,i)=>({id:"r"+i,x:x(i),y:-28,z:6,w:38,d:46,h:26+q*62,tone:(q>.5?1:0)!==SENT[i]?"bad":SENT[i]?"acc":"",grow:1})),...SENT.map((b,i)=>({id:"b"+i,x:x(i),y:50,z:0,w:40,d:34,h:34,face:String(b),fs:20,tone:b?"acc":""}))],W:[{p:[[-240,20,63],[240,20,63]],tone:"sun",over:1}],L:[],V:[[0,0,135]]}; }},
      {n:"패리티",k:"직접 해보기",h:"1의 개수를 짝수로 맞춰요",b:`<p>끝에 비트 하나를 더해 <b>1의 개수를 늘 짝수</b>로 만들어요. 받은 쪽에서 홀수면 어딘가 틀린 거예요. 비트를 눌러 뒤집어 보세요.</p>`,
       c:S=>{ const n=cnt(S.fp), odd=n%2; return ctl(act("clearP","처음으로",1))+`<p>${n===0?"1의 개수가 짝수라 이상이 없어요.":odd?"홀수예요! 틀린 건 알지만 <b>어디인지는 몰라요.</b>":`${n}개가 뒤집히니 다시 짝수라 <b>눈치채지 못해요.</b>`}</p>`; },
       scene:S=>({B:bitRow("p",rx(PAR,S.fp),-214,-30,{hit:"tapP",tones:i=>S.fp[i]?"bad":i===7?"sun":"acc"}).concat(name("nd",-214,50,"자료"),name("np",142,50,"패리티")),L:[],V:[[0,0,110]]})},
      {n:"세 번씩",k:"직접 해보기",h:"세 번 보내고 많은 쪽을 믿어요",b:`<p>같은 비트를 세 번씩 보내면 <b>많은 쪽</b>을 골라 고칠 수 있어요. 대신 보낼 양이 세 배가 돼요. 비트를 눌러 뒤집어 보세요.</p>`,
       c:S=>{ const bad=[0,1,2].some(i=>cnt(S.ft.slice(i*3,i*3+3))>1); return ctl(act("clearT","처음으로",1))+`<p>${bad?"한 묶음에서 두 개 이상 틀리면 <b>잘못 고쳐요.</b>":cnt(S.ft)?"묶음마다 하나씩은 틀려도 고쳐요.":"세 묶음이 모두 깨끗해요."}</p>`; },
       scene:S=>{ const r=rx(TRI,S.ft), x=i=>-236+i*50+Math.floor(i/3)*18; return {B:[...r.map((v,i)=>({id:"t"+i,x:x(i),y:-60,z:0,w:46,d:44,h:44,face:String(v),fs:23,tone:S.ft[i]?"bad":"acc",hit:["tapT",i]})),...[0,1,2].map(i=>{ const v=cnt(r.slice(i*3,i*3+3))>1?1:0, good=v===TRI[i*3]; return {id:"o"+i,x:x(i*3+1)-6,y:50,z:0,w:58,d:50,h:42,face:String(v),fs:24,tone:good?"sun":"bad"}; })],W:[0,1,2].flatMap(i=>[0,1,2].map(k=>({from:"t"+(i*3+k),to:"o"+i}))),L:[],V:[[0,0,90]]}; }},
      {n:"해밍 부호",k:"직접 해보기",h:"자료 4개에 검사 3개를 붙여요",b:`<p>검사 비트마다 <b>맡은 자료가 달라요.</b> 1의 개수가 짝수가 되게 정해요. 앞줄의 자료를 눌러 바꿔 보세요.</p>`,
       c:S=>{ const c=enc(S.d); return table(["검사","맡은 자리","값"],[["1번","3, 5, 7",`<b>${c[0]}</b>`],["2번","3, 6, 7",`<b>${c[1]}</b>`],["4번","5, 6, 7",`<b>${c[3]}</b>`]])+`<p>7개를 보내지만 진짜 자료는 4개예요.</p>`; },
       scene:S=>{ const c=enc(S.d), x=i=>-210+i*62; return {B:[...c.map((v,i)=>({id:"h"+i,x:x(i),y:-60,z:0,w:54,d:48,h:46,face:String(v),fs:24,tone:[0,1,3].includes(i)?"sun":"acc"})),...c.map((_,i)=>({id:"hn"+i,x:x(i),y:-6,z:0,w:54,d:34,h:6,top:i+1+"번",ts:15,tone:"dark"})),...S.d.map((v,i)=>({id:"d"+i,x:x([2,4,5,6][i]),y:80,z:0,w:54,d:50,h:46,face:String(v),fs:24,tone:v?"acc":"",hit:["tapD",i]}))],L:[],V:[[0,0,80]]}; }},
      {n:"고치기",k:"직접 해보기",h:"검사 결과가 자리를 알려 줘요",b:`<p>받은 쪽이 세 묶음을 다시 세요. 하나만 틀렸다면, 홀수인 검사의 번호를 더해 <b>틀린 자리</b>를 알 수 있어요. 비트를 눌러 뒤집어 보세요.</p>`,
       c:S=>{ const r=rx(enc(S.d),S.fh), s=synd(r), g=[s&1,s&2,s&4], n=cnt(S.fh); return ctl(act("clearH","처음으로",1))+table(["1번 검사","2번 검사","4번 검사"],[g.map(v=>v?"<b>홀수</b>":"짝수")])+`<p>${s?`${[1,2,4].filter(v=>s&v).join(" + ")}${[1,2,4].filter(v=>s&v).length>1?" = "+s:""} → <b>${s}번</b>을 뒤집어 고쳐요.${n>1?` 하지만 ${n}개가 틀려서 엉뚱하게 고쳤어요.`:""}`:n?`모두 짝수지만 실은 ${n}개가 틀렸어요. 눈치채지 못해요.`:"모두 짝수라 고칠 것이 없어요."}</p>`; },
       scene:S=>{ const r=rx(enc(S.d),S.fh), s=synd(r), o=fix(r), good=enc(S.d), x=i=>-210+i*62; return {B:[...r.map((v,i)=>({id:"h"+i,x:x(i),y:-60,z:0,w:54,d:48,h:46,face:String(v),fs:24,tone:S.fh[i]?"bad":[0,1,3].includes(i)?"sun":"acc",hit:["tapH",i]})),...r.map((_,i)=>({id:"hn"+i,x:x(i),y:-6,z:0,w:54,d:34,h:6,top:i+1+"번",ts:15,tone:"dark"})),...o.map((v,i)=>({id:"e"+i,x:x(i),y:80,z:0,w:54,d:50,h:i===s-1?58:44,face:String(v),fs:24,tone:v!==good[i]?"bad":i===s-1?"sun":""}))],L:[],V:[[0,0,80]]}; }},
      {n:"견주기",k:"직접 해보기",h:"적게 더 보내고 잘 고쳐요",b:`<p>자료 4비트가 <b>무사히 도착할 확률</b>이에요. 세 번씩 보내기는 12비트, 해밍은 7비트가 들어요.</p>`,
       c:S=>ctl(range("비트가 뒤집힐 확률","lp",S.lp,-3,-.7,.05,f2(P_(S)*100)+"%","드물게","자주"))+table(["방법","보낸 비트","실패"],WAY.map((w,i)=>[w,SIZE[i],`<b>${(v=>v<.0001?"0.01% 미만":f2(v*100)+"%")(1-ok[i](P_(S)))}</b>`])),r:`휴대폰은 더 긴 묶음으로 훨씬 잘 고치는 부호를 써요.`,
       scene:S=>mix(...WAY.map((w,i)=>col("w"+i,-200+i*140,w,ok[i](P_(S))*130,(v=>v>.9995?"거의 100%":f1(v*100)+"%")(ok[i](P_(S))),["","sun","acc"][i],{w:100})),{V:[[70,0,170]]})}
    ]};
})();

/* ═════════ 5. 휴대폰과 기지국 ═════════ */
const L5=(()=>{
  const S3=Math.sqrt(3), hexAt=(q,r,R)=>[1.5*R*q,S3*R*(r+q/2)], hex=(cx,cy,R)=>Array.from({length:6},(_,i)=>[cx+R*Math.cos(i*Math.PI/3),cy+R*Math.sin(i*Math.PI/3)]);
  const cells=n=>{ const a=[]; for(let q=-n;q<=n;q++) for(let r=-n;r<=n;r++) if(Math.abs(q+r)<=n) a.push([q,r]); return a; };
  const cell=(q,r,R,o)=>{ const [x,y]=hexAt(q,r,R); return prism(`c${q}_${r}`,hex(x,y,R-1.5),{axis:"z",z:0,t:8,...o}); };
  const mast=(id,x,y,h=64,tone="dark",z=8)=>[{id:id+"m",x:x-5,y:y-5,z,w:10,d:10,h,...CYL,tone},{id:id+"a",x:x-11,y:y-11,z:z+h,w:22,d:22,h:9,...CYL,tone:"sun"}];
  const phone=(x,y,z=8)=>({id:"ph",x:x-9,y:y-6,z,w:18,d:12,h:30,tone:"bad"});
  // 빈 공간에서 줄어드는 크기(dB): 거리 km, 주파수 MHz
  const FQ=[800,3500,28000], loss=(d,f)=>20*Math.log10(d)+20*Math.log10(f)+32.44, rxp=(d,f)=>46-loss(d,f);
  // 두 기지국(4km 간격) 사이를 걷는 동안의 세기. 건물 때문에 조금씩 출렁여요
  const M=200, wob=[noise(31,60),noise(32,60)].map(n=>Array.from({length:M+1},(_,i)=>{ const p=i/M*40,k=Math.floor(p),u=p-k,s=u*u*(3-2*u); return 3*(n[k]*(1-s)+n[k+1]*s); }));
  const lev=(k,i)=>{ const x=.3+3.4*i/M, d=k?4-x:x; return -60-35*Math.log10(Math.hypot(d,.15))+wob[k][i]; };
  const ride=memo(h=>{ let on=0,n=0; const out=[]; for(let i=0;i<=M;i++){ if(lev(1-on,i)>lev(on,i)+h){ on=1-on; n++; } out.push({on,n}); } return out; });
  const color=(N,q,r)=>N===1?0:N===3?((q-r)%3+3)%3:((q+5*r)%7+7)%7, sir=N=>10*Math.log10((3*N)**2/6), RE=[1,3,7];
  const SHARE=["시간으로","주파수로","칸칸이"], UT=["acc","sun","bad","dark"], NU=4, TS=8, FB=6, NEED=[4,1,2,1];
  const owner=(m,t,f)=>m===0?Math.floor(t/2):m===1?[0,0,1,1,2,3][f]:(k=>{ let s=0; for(let i=0;i<NU;i++){ s+=NEED[i]; if(k<s) return i; } return 0; })((t*5+f*3)%8);
  const slots=m=>Array.from({length:NU},(_,u)=>{ let n=0; for(let t=0;t<TS;t++) for(let f=0;f<FB;f++) if(owner(m,t,f)===u) n++; return n; });
  const each=S=>1000*S.grid*S.grid/S.ppl;
  return {id:"cell",title:"휴대폰과 기지국",sub:"전파를 나눠 쓰고, 걸어가며 기지국을 옮겨 타요.",legend:"거리와 세기는 단순한 식으로 계산한 예시예요.",real:"실제로는",
    init:()=>({step:0,at:0,d:1,fq:0,mg:3,w:0,re:1,m:2,ppl:400,grid:2}), enter:S=>{ hush(); S.w=1; },
    acts:{walk:(S,dt)=>{ if(S.w>=1) S.w=0; S.w=Math.min(1,S.w+dt/6); return S.w<1; }},
    goals:[["땅을 육각형으로 나누는 까닭",0],["멀어지면 약해지는 신호",1],["끊기지 않게 옮겨 타기",2],["같은 주파수 다시 쓰기",3],["여럿이 나눠 쓰는 법",5]],
    hud:S=>[
      ()=>[["모양",["육각형","네모","동그라미"][S.at],1],["빈틈없이 덮으려면",["1.21배","1.57배","겹치거나 비어요"][S.at],1]],
      ()=>[["거리",f1(S.d)+"km",0],["줄어든 크기",f0(loss(S.d,FQ[S.fq]))+"dB",0],["받은 세기",f0(rxp(S.d,FQ[S.fq]))+"dBm",1]],
      ()=>(r=>[["연결",r.on?"오른쪽 기지국":"왼쪽 기지국",1],["옮겨 탄 횟수",r.n+"번",1]])(ride(S.mg)[Math.round(S.w*M)]),
      ()=>[["나누는 묶음",RE[S.re]+"칸",1],["한 칸이 쓰는 몫",RE[S.re]===1?"전부":"1/"+RE[S.re],1],["신호 ÷ 방해",f0(sir(RE[S.re]))+"dB",1]],
      ()=>slots(S.m).map((n,i)=>["사람 "+(i+1),n+"칸",1]),
      ()=>[["기지국",S.grid*S.grid+"개",1],["한 사람 몫",f1(each(S))+"Mbps",1]]][S.step](),
    steps:[
      {n:"육각형 나누기",k:"직접 해보기",h:"땅을 벌집처럼 나눠요",b:`<p>기지국 하나는 정해진 거리까지만 닿아요. 동그라미로는 빈틈이 생겨서, 빈틈없이 덮으면서 동그라미에 가장 가까운 <b>육각형</b>으로 나눠 생각해요.</p>`,
       c:S=>ctl(picks("한 칸의 모양","at",["육각형","네모","동그라미"],S.at))+`<p>${["닿는 동그라미의 83%를 써서 낭비가 가장 적어요.","닿는 동그라미의 64%만 쓰게 돼요.","붙여 놓으면 사이사이에 빈틈이 남아요."][S.at]}</p>`,r:`땅의 모양과 건물 때문에 진짜 경계는 삐뚤빼뚤해요.`,
       scene:S=>{ const R=70; const list=S.at===1?[-1,0,1].flatMap(a=>[-1,0,1].map(b=>[a*R*1.4142,b*R*1.4142])):cells(1).map(([q,r])=>hexAt(q,r,S.at===2?R*2/S3:R)); return {B:list.flatMap(([x,y],i)=>[S.at===1?{id:"k"+i,x:x-R*.7071+1,y:y-R*.7071+1,z:0,w:R*1.4142-2,d:R*1.4142-2,h:8,tone:i%2?"":"acc"}:S.at===2?{id:"k"+i,x:x-R+1,y:y-R+1,z:0,w:R*2-2,d:R*2-2,h:8,...CYL,tone:"acc"}:prism("k"+i,hex(x,y,R-1.5),{axis:"z",z:0,t:8,tone:["acc","","acc","","acc","",""][i]}),...mast("m"+i,x,y,36)]),L:[],V:[[-200,0,0],[200,0,0],[0,0,80]]}; }},
      {n:"멀어지면",k:"직접 해보기",h:"거리가 두 배면 힘은 4분의 1",b:`<p>전파는 퍼지면서 약해져요. 빈 공간에서도 <b>거리가 두 배면 4분의 1</b>, 6dB이 줄어요. 높은 주파수는 작은 안테나로 받아서 더 약해요.</p>`,
       c:S=>ctl(range("기지국까지","d",S.d,.1,10,.1,f1(S.d)+"km","가까이","멀리")+gap(6)+picks("주파수","fq",["800MHz","3.5GHz","28GHz"],S.fq))+`<p>46dBm을 보내 <b>${f0(rxp(S.d,FQ[S.fq]))}dBm</b>을 받아요. 10이 줄 때마다 힘은 10분의 1이에요.</p>`,
       scene:S=>{ const x=-170+30+S.d*31, h=clamp((rxp(S.d,FQ[S.fq])+100)*1.5,4,160); return {B:[{id:"gr",x:-225,y:-40,z:0,w:450,d:80,h:8,tone:""},...mast("m",-195,0,100),phone(x,0),{id:"bar",x:x-18,y:-38,z:8,w:36,d:22,h,tone:"acc"}],W:[[[-195,40,1],[x,40,1]],...[1,2,3].map(k=>({p:Array.from({length:17},(_,j)=>{ const a=-.7+1.4*j/16, r=14+k*13; return [-195+Math.cos(a)*r,0,112+Math.sin(a)*r]; }),tone:"acc",over:1}))],L:[tag("dk",(x-195)/2,40,0,f1(S.d)+"km","sun",28)],V:[[225,40,0],[-225,40,0],[-195,0,160],[130,0,130]]}; }},
      {n:"옮겨 타기",k:"직접 해보기",h:"걸어가며 기지국을 바꿔 타요",b:`<p>걸으면 한쪽은 약해지고 다른 쪽은 세져요. 새 기지국이 <b>정한 만큼 더 셀 때</b> 옮겨 타요. 여유가 없으면 왔다 갔다 해요.</p>`,
       c:S=>ctl(range("옮겨 탈 때의 여유","mg",S.mg,0,10,1,S.mg+"dB","바로","신중히")+gap(8)+playBtn("walk","걸어가기",16))+`<p>끝까지 가면 모두 <b>${ride(S.mg).at(-1).n}번</b> 옮겨 타요. ${S.mg<2?"너무 잦아요.":S.mg>7?"늦게 바꿔서 한동안 신호가 약해요.":"알맞은 편이에요."}</p>`,
       scene:S=>{ const b=board("bd",{y:-170,h:150}), i=Math.round(S.w*M), n=Math.max(1,i), y=v=>(v+92)/58, ln=k=>b.line(Array.from({length:n+1},(_,j)=>[j/M,y(lev(k,j))]),k?"sun":"acc"), x=-190+ (.3+3.4*S.w)*95, on=ride(S.mg)[i].on; return {B:[b.box,{id:"gr",x:-225,y:-10,z:0,w:450,d:90,h:8},...mast("a",-190,15,70),...mast("z",190,15,70),phone(x,52)],W:[ln(0),ln(1),{p:[[x,52,30],[on?190:-190,15,78]],tone:on?"sun":"acc",over:1}],L:[],V:[[-225,80,0],[225,80,0]]}; }},
      {n:"다시 쓰기",k:"직접 해보기",h:"멀리 떨어지면 다시 써도 돼요",b:`<p>옆 칸이 같은 주파수를 쓰면 서로 방해해요. 그래서 주파수를 <b>몇 칸씩 묶어 나누고</b>, 멀리 떨어진 칸에서 다시 써요.</p>`,
       c:S=>ctl(picks("몇 칸씩 묶을까요","re",["1칸","3칸","7칸"],S.re))+`<p>${["모두 다 쓰지만 옆 칸의 방해가 심해요.","셋 중 하나만 쓰고, 방해가 많이 줄어요.","방해는 아주 적지만 쓸 몫이 7분의 1이에요."][S.re]}</p>`,r:`요즘 기지국은 1칸으로 묶고, 방해를 다른 방법으로 줄여요.`,
       scene:S=>{ const R=38,N=RE[S.re]; return {B:[...cells(3).map(([q,r])=>{ const c=color(N,q,r); return cell(q,r,R,{tone:c===0?"acc":"",t:c===0?16:8}); }),...mast("m",0,0,40,"dark",16)],L:[],V:[[0,0,80]]}; }},
      {n:"나눠 쓰기",k:"직접 해보기",h:"시간과 주파수를 칸으로 나눠요",b:`<p>한 기지국을 여럿이 써요. <b>차례로</b> 쓰거나, <b>주파수를 갈라</b> 쓰거나, 작은 칸으로 쪼개 필요한 만큼 나눠 줄 수 있어요.</p>`,
       c:S=>ctl(picks("나누는 법","m",SHARE,S.m))+`<p>${["한 사람씩 돌아가며 전체 주파수를 써요.","저마다 자기 주파수만 계속 써요. 줄이 둘인 사람도 있어요.","많이 쓰는 1번 사람에게 절반을 줬어요. 4세대와 5세대의 방법이에요."][S.m]}</p>`,
       scene:S=>({B:Array.from({length:TS*FB},(_,k)=>{ const t=k%TS,f=Math.floor(k/TS),u=owner(S.m,t,f); return {id:"g"+k,x:-184+t*46,y:-120+f*38,z:0,w:42,d:34,h:14,top:String(u+1),ts:17,tone:UT[u]}; }),L:[tag("tm",0,112,0,"시간 →","mute",24),tag("fq",196,-10,0,"주파수 ↙","mute",10)],V:[[-184,112,0],[184,-120,30]]})},
      {n:"촘촘히 세우기",k:"직접 해보기",h:"붐비는 곳엔 더 촘촘히 세워요",b:`<p>기지국 하나의 속도를 모인 사람이 나눠 써요. 칸을 작게 쪼개 기지국을 더 세우면 <b>같은 주파수를 여러 번</b> 쓸 수 있어요.</p>`,
       c:S=>ctl(range("모인 사람","ppl",S.ppl,50,2000,50,S.ppl.toLocaleString()+"명","한산","북적")+range("한 변의 기지국","grid",S.grid,1,4,1,S.grid+"개","듬성","촘촘"))+`<p>1000Mbps × ${S.grid*S.grid}개 ÷ ${S.ppl.toLocaleString()}명 = <b>${f1(each(S))}Mbps</b></p>`,
       scene:S=>{ const n=Math.round(S.grid), s=260/n; return {B:Array.from({length:n*n},(_,k)=>{ const x=-130+(k%n)*s,y=-130+Math.floor(k/n)*s; return [{id:"z"+k,x:x+1,y:y+1,z:0,w:s-3,d:s-3,h:8,tone:(k%n+Math.floor(k/n))%2?"":"acc"},...mast("m"+k,x+s/2,y+s/2,84-n*13)]; }).flat(),L:[],V:[[-130,-130,90],[130,130,0]]}; }}
    ]};
})();

startApp("signal",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
