"use strict";
/* ═════════ 3장 악기와 목소리 ═════════
   맨 위: 소리 도우미(ART.music3Kit)와 새 부품 3개(music3Drum, music3Head, music3Key). */
ART.music3Kit=(()=>{
  const TAU=2*Math.PI, NAME=["도","도#","레","레#","미","파","파#","솔","솔#","라","라#","시"], R=rng(303);
  let ac=null, bus=null, vs=[], me=null, timer=0, noise=null;
  const hush=()=>{ if(timer) clearInterval(timer); timer=0; me=null; if(!bus) return; const t=ac.currentTime, b=bus, v=vs; bus=null; vs=[]; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0,t,.015); for(const o of v) o.osc.stop(t+.12); setTimeout(()=>b.disconnect(),160); };
  const open=()=>{ if(!playing||me===playing) return false; hush(); me=playing;
    if(typeof AudioContext!=="undefined"){ try{ ac=ac||new AudioContext(); if(ac.state==="suspended") ac.resume(); bus=ac.createGain(); bus.gain.value=1; bus.connect(ac.destination); timer=setInterval(()=>{ if(playing!==me||document.hidden) hush(); },40); }catch(e){ bus=null; } }
    return true; };
  const hold=list=>{ open(); if(!bus) return; const t=ac.currentTime;
    while(vs.length<list.length){ const osc=ac.createOscillator(), g=ac.createGain(); osc.frequency.value=list[vs.length][0]||100; g.gain.value=0; osc.connect(g); g.connect(bus); osc.start(); vs.push({osc,g}); }
    vs.forEach((v,i)=>{ const [f,a]=list[i]||[0,0]; if(f&&f<18000) v.osc.frequency.setTargetAtTime(f,t,.015); v.g.gain.setTargetAtTime(f&&f<18000?a:0,t,.02); }); };
  const shot=(buf,when,vol,hp)=>{ const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf; g.gain.value=vol; if(hp){ const f=ac.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp; s.connect(f); f.connect(g); } else s.connect(g); g.connect(bus); s.start(ac.currentTime+Math.max(0,when)); return g; };
  const pluck=(f,vol=.1)=>{ if(!bus) return; const sr=ac.sampleRate, n=Math.max(2,Math.round(sr/f-.5)), len=Math.round(sr*1.6), b=ac.createBuffer(1,len,sr), d=b.getChannelData(0); let p=0; for(let i=0;i<n;i++){ p=.5*p+.5*(R()*2-1); d[i]=p; } for(let i=n;i<len;i++) d[i]=.498*(d[i-n]+(i>n?d[i-n-1]:0)); for(let i=0;i<len;i++) d[i]*=Math.min(1,(len-i)/(sr*.2)); shot(b,0,vol); };
  const ping=(f,when=0,vol=.1,len=.06,to=f)=>{ if(!bus) return; const t=ac.currentTime+Math.max(0,when), o=ac.createOscillator(), g=ac.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(to,t+len*.6); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+len); o.connect(g); g.connect(bus); o.start(t); o.stop(t+len+.02); };
  const hiss=(when,vol,len,hp)=>{ if(!bus) return; if(!noise){ noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=R()*2-1; } const g=shot(noise,when,vol,hp), t=ac.currentTime+Math.max(0,when); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+len); };
  const drum=(f,vol=.14,len=.4)=>{ ping(f,0,vol,len,f*.7); hiss(0,vol*.25,.06,1200); };
  const midi=f=>12*Math.log2(f/440)+69, hz=m=>440*2**((m-69)/12);
  const note=f=>{ const m=Math.round(midi(f)); return NAME[(m%12+12)%12]+(Math.floor(m/12)-1); };
  const once=(S,dt,start)=>{ if(open()){ S.pt=0; start(); } S.pt=Math.min(1.6,S.pt+dt); return S.pt<1.6; };
  const board=(h=170,z=0,y=-70)=>({id:"pn",x:-230,y,z,w:460,d:10,h});
  const curve=(fn,{z=85,amp=62,y=-59,n=240,tone="acc",x0=-222,x1=222}={})=>({p:Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y,z+amp*fn(i/n)]),tone,over:1});
  const dot=(id,x,y,z,r,o={})=>prism(id,Array.from({length:20},(_,i)=>[x+r*Math.cos(i/20*TAU),z+r*Math.sin(i/20*TAU)]),{y,t:2,...o});
  return {TAU,NAME,open,hush,hold,pluck,ping,hiss,drum,midi,hz,note,once,board,curve,dot,R};
})();

// 북: 속이 비치는 통과 막. dome(막이 부푼 높이), snare(1이면 아래 줄), hx·hy(친 자리, -1~1)
ART.music3Drum=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, x=w/2, y=d/2, dm=o.dome||0, hh=h-9, T=["rgba(150,190,235,.16)","rgba(150,190,235,.24)","rgba(110,150,205,.3)"];
  let s=disc(x,y,0,r,"rgba(150,185,225,.4)");
  if(o.snare) for(let i=-3;i<=3;i++) s+=line([[x-r*.7,y+i*r*.2,2],[x+r*.7,y+i*r*.2,2]],"#7d8aa0",1.5);
  s+=cyl(x,y,0,r,hh,T)+cyl(x,y,hh-1,r+2,8,MAT.steel)+disc(x,y,hh+7,r-1,"#fbfdff");
  if(dm>.6) s+=cyl(x,y,hh+7,r*.84,dm,MAT.white); else if(dm<-.6) s+=disc(x,y,hh+7+dm,r*.84,"#aebdd0");
  if(o.hx!==undefined){ const [a,b]=P(x+o.hx*r*.8,y+o.hy*r*.8,hh+7+Math.max(0,dm)); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="7" style="fill:var(--sun)"/>`; }
  return s;
};
SIZE.music3Drum=[150,150,90];

// 머리 옆모습 단면: th 혀 높이, tf 혀 앞뒤, jw 입 벌림(0~1), cv 성대 벌어짐, ph 숨 흐름(0~1), air 숨 켜기, ns 코 쪽 열림, lp 입술 닫힘, nz 소음 자리
ART.music3Head=(w,d,h,o)=>{
  const k=h/120, cx=(w-d)/2*C, cy=(w+d)/4, at=(u,v)=>[cx+(u-50)*k,cy-(120-v)*k], q=a=>a.map(([u,v])=>at(u,v).map(n=>n.toFixed(1)).join(",")).join(" "), f1=n=>n.toFixed(1);
  const th=o.th??.3, tf=o.tf??.5, jw=o.jw??.4, cv=o.cv||0, tr=jw*12+6, yc=64+tr/2;
  const band=(a,wd,c,cap="round")=>`<polyline points="${q(a)}" style="fill:none;stroke:${c};stroke-width:${f1(wd*k)};stroke-linecap:${cap};stroke-linejoin:round"/>`;
  const el=(u,v,rx,ry,c)=>{ const [a,b]=at(u,v); return `<ellipse class="n" cx="${f1(a)}" cy="${f1(b)}" rx="${f1(rx*k)}" ry="${f1(ry*k)}" style="fill:${c}"/>`; };
  const rc=(u,v,ww,hh,c)=>{ const [a,b]=at(u,v); return `<rect class="n" x="${f1(a)}" y="${f1(b)}" width="${f1(ww*k)}" height="${f1(hh*k)}" style="fill:${c}"/>`; };
  let s=`<polygon points="${q([[22,120],[22,80],[14,62],[16,30],[34,8],[60,6],[76,22],[77,38],[90,56],[80,62],[82,67],[79,70],[82,74],[78,90],[66,94],[60,106],[60,120]])}" style="fill:#f3d2b3;stroke:var(--outline);stroke-width:1.6"/>`;
  s+=band([[46,108],[46,yc]],9,"#fff6ee","butt")+band([[44,yc],[78,yc]],tr,"#fff6ee","butt")+(o.ns?band([[47,66],[66,50],[84,55]],5,"#ffd9d0","butt"):"");
  s+=el(50+tf*22,64+tr-3-th*(tr-6>0?tr-6:2),13,5.5,"#ef8f8f")+rc(72,62,5,4,"#fff")+rc(72,64+tr,5,4,"#fff");
  s+=el(79,64,3.4,3,"#d96b6b")+el(79,64+tr,3.4,3,"#d96b6b")+(o.lp?el(79,yc,3.4,tr/2+3,"#d96b6b"):"");
  const gap=cv*3+.4; s+=rc(37,106,9-gap,4,"#d96b6b")+rc(46+gap,106,9-gap,4,"#d96b6b");
  if(o.air){ const pth=[[46,118],[46,108],[46,yc],[78,yc],[102,yc]], len=pth.slice(1).map((p,i)=>Math.hypot(p[0]-pth[i][0],p[1]-pth[i][1])), tot=len.reduce((a,b)=>a+b);
    for(let i=0;i<4;i++){ let t=(((o.ph||0)+i/4)%1)*tot, j=0; while(j<len.length-1&&t>len[j]){ t-=len[j]; j++; } const a=pth[j], b=pth[j+1], m=t/len[j]; s+=el(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,2.4,2.4,"var(--sun)"); } }
  if(o.nz) for(const [dx,dy] of [[0,0],[3,-3],[5,2],[-3,3],[7,-1],[2,5]]) s+=el(o.nz[0]+dx,o.nz[1]+dy,1.6,1.6,"var(--bad)");
  return s;
};
SIZE.music3Head=[70,70,150];

// 피아노 건반 단면: kp 건반 누름(0~1), ham 해머(0~1), dmp 댐퍼 들림(0~1), vb 줄 떨림, sb 울림판 떨림, pdl 페달 눌림
ART.music3Key=(w,d,h,o)=>{
  const cx=(w-d)/2*C, cy=(w+d)/4, at=(u,v)=>[cx+(u-150),cy-(120-v)], q=a=>a.map(([u,v])=>at(u,v).map(n=>n.toFixed(1)).join(",")).join(" "), f1=n=>n.toFixed(1);
  const kp=o.kp||0, ham=o.ham||0, dmp=o.dmp||0, vb=o.vb||0, sb=o.sb||0, th=-kp*.16, ct=Math.cos(th), st=Math.sin(th), rot=([u,v])=>[120+(u-120)*ct-(v-80)*st,80+(u-120)*st+(v-80)*ct];
  const rc=(u,v,ww,hh,c)=>{ const [a,b]=at(u,v); return `<rect class="n" x="${f1(a)}" y="${f1(b)}" width="${ww}" height="${hh}" style="fill:${c}"/>`; };
  const tx=(t,u,v)=>{ const [a,b]=at(u,v); return `<text class="w" x="${f1(a)}" y="${f1(b)}" font-size="12" style="fill:#35445f">${t}</text>`; };
  const hx=160, hy=60-34*ham, px=228, py=64, sy=hy+(py-hy)*(px-200)/(px-hx), kb=rot([200,74]);
  let s=rc(8,96,240,5,"#cbd5e1");
  s+=`<polygon points="${q([[10,74],[236,74],[236,86],[10,86]].map(rot))}" style="fill:#fbfdff"/><polyline points="${q([kb,[200,sy]])}" style="fill:none;stroke:#9aa7b8;stroke-width:3"/>`;
  s+=`<polyline points="${q([[px,py],[hx,hy]])}" style="fill:none;stroke:#8a6e4e;stroke-width:4;stroke-linecap:round"/><circle cx="${f1(at(px,py)[0])}" cy="${f1(at(px,py)[1])}" r="4" style="fill:#93a3b6"/><circle cx="${f1(at(hx,hy)[0])}" cy="${f1(at(hx,hy)[1])}" r="9" style="fill:#e8d6b5"/>`;
  s+=rc(90,4-dmp*16,22,12,"#8a6e4e")+(dmp>.05?`<polyline points="${q([[101,4-dmp*16],[101,-20]])}" style="fill:none;stroke:#8a6e4e;stroke-width:1.5;stroke-dasharray:3 3"/>`:"");
  s+=`<polyline points="${q(Array.from({length:25},(_,i)=>[40+i*10,18+vb*Math.sin(Math.PI*i/24)*(i%2?1:-1)]))}" style="fill:none;stroke:var(--bad);stroke-width:2.4;stroke-linecap:round"/>`;
  s+=rc(276,14,10,14,"#b8925b")+`<polygon points="${q([...Array.from({length:9},(_,i)=>[250+i*5.75,31+sb*Math.sin(Math.PI*i/8)]),[296,38],[250,38]])}" style="fill:#d6b27b"/>`;
  return s+tx("건반",58,112)+tx("해머",hx,Math.min(96,hy+24))+tx("줄",70,6)+tx("울림판",274,56)+(o.pdl?tx("댐퍼 들림",101,-26):"");
};
SIZE.music3Key=[300,40,120];

{ // ───── 기존 "악기 속 구조"에 이어 붙이기: 관의 구멍과 금관악기
  const K=ART.music3Kit, V=343, HR=[1,9/8,5/4,4/3,3/2,5/3,15/8,2], L0=58.4, BASE=1.48, VS=[0,1,2,3], PRESS=[[],[1],[0],[0,1]];
  const hole=S=>L0/HR[S.ho], hf=S=>V/(2*hole(S)/100), len=S=>BASE*2**(VS[S.vv]/12), bf=S=>S.hn*V/(2*len(S));
  KEEP["instrument"].key="줄 관 북 막 구멍 피리 플루트 금관 트럼펫 밸브 배음 울림통 기타";
  more(KEEP["instrument"],{init:{ho:0,vv:0,hn:2},
    acts:{blow:(S,dt)=>{ S.t+=dt; const f=hf(S); K.hold([[f,.08],[f*2,.02]]); }, buzz:(S,dt)=>{ S.t+=dt; const f=bf(S); K.hold([1,2,3,4].map(k=>[f*k,.07/k**.7])); }},
    goals:[["구멍으로 음 바꾸기",0],["금관의 배음",1]],
    steps:[
      {n:"관의 구멍",k:"직접 해보기",h:"구멍은 관을 짧게 자르는 문이에요",legend:"20도쯤 공기(343m/s)로 계산했어요. 구멍 자리는 음계에 맞춘 예시예요.",auto:["wave",16],
       b:`<p>구멍이 열리면 공기가 거기서 빠져나가요. 그래서 <b>첫 번째로 열린 구멍</b>까지만 떨어서, 관이 짧아진 것과 같아요.</p>`,
       c:S=>{ const f=hf(S); return ctl(range("열린 구멍","ho",S.ho,0,7,1,S.ho+"개","모두 막음","모두 열림")+playBtn("blow","소리 듣기",16))+`<p>${hole(S).toFixed(1)}cm → 343 ÷ (2 × ${(hole(S)/100).toFixed(3)}m) = <b>${Math.round(f)}Hz</b> (${K.note(f)}). ${S.ho===7?"관이 반이라 한 옥타브 높아요.":"구멍을 더 열어 보세요."}</p>`; },
       r:`실제 피리는 구멍 크기와 관 끝 바깥 공기까지 떨어서, 구멍 자리가 계산과 조금 달라요.`,
       hud:S=>[["열린 구멍",S.ho+"개",1],["떠는 관",hole(S).toFixed(1)+"cm",1],["진동수",Math.round(hf(S))+"Hz",0]],
       scene:S=>{ const x0=-230, sc=7, Lf=hole(S), B=[{id:"bt",x:x0,y:-40,z:0,w:L0*sc,d:70,h:12,tone:"acc"},{id:"bw",x:x0,y:-40,z:13,w:L0*sc,d:10,h:74},{id:"tp",x:x0,y:-40,z:88,w:L0*sc,d:34,h:12,tone:"acc"},{id:"end",x:x0+Lf*sc-2,y:-42,z:13,w:4,d:38,h:76,tone:"bad thin"}];
         for(let j=1;j<=7;j++) B.push({id:"h"+j,x:x0+L0/HR[j]*sc-8,y:-31,z:100,w:16,d:16,h:4,...CYL,tone:j<=S.ho?"sun":"dark"});
         const amp=11*Math.sin(S.t*5); for(let i=0;i<10;i++) for(let k=0;k<2;k++){ const q=(i+.5)/10; B.push(K.dot(`a${i}_${k}`,x0+Lf*sc*q+amp*Math.cos(Math.PI*q),-20,34+k*30,6,{tone:Math.abs(Math.cos(Math.PI*q))<.3?"sun":"bad"})); }
         return {B,L:[{id:"ln",x:x0+Lf*sc/2,y:-23,z:0,dy:28,text:`떠는 관 ${Lf.toFixed(1)}cm`,tone:"sun"}],V:[[-236,40,0],[x0+L0*sc+10,-40,120]]}; }},
      {n:"금관악기",k:"직접 해보기",h:"입술이 떨고, 관이 소리를 골라요",legend:"트럼펫의 관 길이를 약 1.48m로 놓고 계산했어요.",auto:["wave",16],
       b:`<p>트럼펫은 입술이 마우스피스 안에서 떨어요. 입술을 조일수록 2배, 3배 빠른 <b>배음</b>이 울려요. 밸브는 관을 더 길게 이어 줘요.</p>`,
       c:S=>{ const f=bf(S); return ctl(range("입술을 조이는 정도","hn",S.hn,2,8,1,S.hn+"번째 배음","느슨하게","팽팽하게")+picks("누른 밸브","vv",["안 눌러요","2번","1번","1+2번"],S.vv)+playBtn("buzz","소리 듣기",16))+`<p>${S.hn} × 343 ÷ (2 × ${len(S).toFixed(2)}m) = <b>${Math.round(f)}Hz</b> (${K.note(f)}).</p>`; },
       r:`밸브 세 개를 섞으면 관 길이가 일곱 가지예요. 높은 배음은 서로 가까워서 입술이 더 정확해야 해요.`,
       hud:S=>[["배음",S.hn+"번째",1],["관 길이",len(S).toFixed(2)+"m",1],["진동수",Math.round(bf(S))+"Hz",0]],
       scene:S=>{ const x0=-220, sc=150, T=BASE*sc, a=3*Math.sin(S.t*14), B=[{id:"mp",x:x0-22,y:-20,z:28,w:24,d:24,h:24,axis:"x",p:circleP(),tone:"dark"},{id:"tb",x:x0,y:-20,z:28,w:T,d:24,h:24,axis:"x",p:circleP(),tone:"sun"},prism("bell",[[x0+T,48],[x0+T+64,82],[x0+T+64,-2],[x0+T,32]],{y:-26,t:36,tone:"sun"}),{id:"ul",x:x0-32,y:-14,z:52+a,w:8,d:12,h:6,tone:"bad"},{id:"ll",x:x0-32,y:-14,z:22-a,w:8,d:12,h:6,tone:"bad"},{id:"len",x:x0,y:44,z:0,w:len(S)*sc,d:18,h:10,tone:"sun"}];
         [0,1,2].forEach(i=>B.push({id:"v"+i,x:-128+i*34,y:-16,z:PRESS[S.vv].includes(i)?52:62,w:16,d:16,h:18,...CYL,tone:PRESS[S.vv].includes(i)?"bad":"dark"}));
         const wave={p:Array.from({length:61},(_,i)=>[x0+T*i/60,-8,90+16*Math.sin(S.hn*Math.PI*i/60)*Math.cos(S.t*8)]),tone:"acc thick",over:1};
         return {B,W:[wave],L:[{id:"lnl",x:x0+len(S)*sc/2,y:53,z:0,dy:30,text:`관 길이 ${len(S).toFixed(2)}m`,tone:"sun"}],V:[[x0-40,50,0],[x0+T+70,-40,110]]}; }}
    ]});
}

/* ═════════ 기타와 프렛 ═════════ */
const FRET=(()=>{
  const K=ART.music3Kit, SL=650, pos=n=>SL*(1-2**(-n/12)), X=n=>-230+.7*pos(n), gap=n=>pos(n)-pos(n-1);
  const STR=[["1번",329.63,.010],["2번",246.94,.013],["3번",196,.017],["4번",146.83,.026],["5번",110,.036],["6번",82.41,.046]], BASE=[24,19,15,10,5,0], yS=i=>-48+i*19.2, pitch=(s,n)=>82.41*2**((BASE[s]+n)/12);
  const PAIR=[[[4,5],[3,0]],[[3,5],[2,0]],[[2,4],[1,0]]], HM=[["안 건드림",1,0],["12번째 칸",2,12],["7번째 칸",3,7],["5번째 칸",4,5]];
  const fr=n=>n?n+"번째 칸":"안 누름";
  const neck=(S,hit)=>{ const B=[{id:"nk",x:-236,y:-58,z:0,w:464,d:116,h:14,tone:"dark"},{id:"nt",x:-240,y:-60,z:14,w:6,d:120,h:6,tone:"sun"},{id:"br",x:222,y:-60,z:14,w:8,d:120,h:8,tone:"sun"}];
    for(let n=1;n<=12;n++){ B.push({id:"f"+n,x:X(n)-1.5,y:-58,z:14,w:3,d:116,h:3,tone:"thin"}); if(hit) B.push({id:"z"+n,x:X(n-1)+3,y:-58,z:14,w:X(n)-X(n-1)-6,d:116,h:2,tone:n===S.fr?"acc":"",hit:["fr",n]}); }
    return B; };
  const strings=z=>Array.from({length:6},(_,i)=>({p:[[-236,yS(i),z],[222,yS(i),z]],tone:"mute",over:1}));
  const o={id:"fret",title:"기타와 프렛",sub:"줄의 길이, 굵기, 누르는 자리가 음높이를 어떻게 바꾸는지 계산해 봐요.",legend:SIM,real:"실제로는",key:"기타 프렛 줄 옥타브 하모닉스 굵기 개방현 12평균율",
    init:()=>({step:0,t:0,pt:0,fr:5,pc:100,sx:5,st:5,hm:1,pr:0,dt:0}), enter:S=>{ K.hush(); S.t=0; S.pt=0; },
    acts:{wave:(S,dt)=>{ S.t+=dt; },
      pluck:(S,dt)=>K.once(S,dt,()=>{ const f=S.step===1?110*100/S.pc:S.step===2?110*2**(S.fr/12):S.step===3?STR[S.sx][1]:pitch(S.st,S.fr); K.pluck(f,.13); }),
      hum:(S,dt)=>{ S.t+=dt; K.hold([[110*HM[S.hm][1],.09]]); },
      pair:(S,dt)=>{ S.t+=dt; const [[s,n]]=PAIR[S.pr], f=pitch(s,n), g=f*2**(S.dt/1200); K.hold([[f,.06],[g,.06]]); }},
    goals:[["프렛 위치 계산",0],["길이와 진동수의 관계",1],["12칸이 한 옥타브",2],["줄 굵기와 음높이",3],["하모닉스",5],["같은 음을 내는 두 줄",6]],
    steps:[
      {n:"프렛 위치",k:"직접 해보기",h:"칸은 왜 점점 좁아질까요?",legend:SIM,
       b:`<p>기타 목의 쇠 띠가 <b>프렛</b>이에요. 줄 길이가 650mm이면 n번째 칸은 머리에서 <b>650 × (1 − 2<sup>−n/12</sup>)</b>mm 자리에 있어요.</p>`,
       c:S=>ctl(range("누르는 칸","fr",S.fr,0,12,1,fr(S.fr),"안 누름","12번째"))+`<p>${S.fr?`머리에서 <b>${pos(S.fr).toFixed(1)}mm</b>, 떠는 줄은 ${(SL-pos(S.fr)).toFixed(1)}mm예요. 이 칸의 폭은 ${gap(S.fr).toFixed(1)}mm예요.`:"줄 650mm 전체가 떨어요. 칸을 눌러 보세요."}</p>`,
       r:`줄을 누르면 줄이 조금 늘어나 음이 높아져서, 실제 기타는 줄 받침을 조금 뒤로 잡아요.`,
       hud:S=>[["누른 칸",fr(S.fr),1],["머리에서",pos(S.fr).toFixed(1)+"mm",0],["칸의 폭",S.fr?gap(S.fr).toFixed(1)+"mm":"–",1]],
       scene:S=>{ const B=[...neck(S),...seq(12,i=>{ const n=i+1; return {id:"sp"+n,x:X(n-1)+2,y:-150,z:0,w:X(n)-X(n-1)-4,d:40,h:gap(n)*2.2,tone:n===S.fr?"acc":"",grow:1}; })];
         const L=[]; if(S.fr){ L.push({id:"pos",x:X(S.fr),y:-60,z:20,dy:-30,text:`머리에서 ${pos(S.fr).toFixed(0)}mm`,tone:"sun"},{id:"sg",x:X(S.fr)-8,y:-130,z:gap(S.fr)*2.2,dy:-28,text:`칸 폭 ${gap(S.fr).toFixed(1)}mm`,tone:"mute"}); }
         return {B,W:strings(17),L,V:[[-260,70,0],[236,-170,130]]}; }},
      {n:"길이와 높이",k:"직접 해보기",h:"절반이면 한 옥타브 위예요",legend:SIM,
       b:`<p>줄을 누르면 떠는 길이가 줄어요. 진동수는 길이에 <b>거꾸로</b> 따라가요. 길이가 3분의 2이면 1.5배, 절반이면 <b>2배</b>예요.</p>`,
       c:S=>{ const f=110*100/S.pc, m=S.pc===50?"딱 절반이라 한 옥타브 위예요.":S.pc===100?"누르지 않은 줄이에요.":S.pc>=66&&S.pc<=67?"3분의 2 가까이라 1.5배예요.":S.pc===75?"4분의 3이라 약 1.33배예요.":"50%에 맞춰 보세요."; return ctl(range("누른 줄의 남은 길이","pc",S.pc,25,100,1,S.pc+"%","짧게","전체")+playBtn("pluck","튕기기",16))+`<p>110Hz ÷ ${(S.pc/100).toFixed(2)} = <b>${f.toFixed(0)}Hz</b> (${K.note(f)}). ${m}</p>`; },
       r:`길이를 반씩 줄이면 계속 한 옥타브씩 올라가요. 그래서 높은 음 악기는 줄이나 관이 짧아요.`,
       hud:S=>[["남은 길이",S.pc+"%",1],["진동수",Math.round(11000/S.pc)+"Hz",1],["처음의",(100/S.pc).toFixed(2)+"배",0]],
       scene:S=>{ const w=440*S.pc/100, f=11000/S.pc, bars=[["빈 줄",110,-90],["누른 줄",f,100]].map(([t,v,x],i)=>({id:"fb"+i,x,y:135,z:0,w:90,d:60,h:v*.3,tone:i?"acc":"",grow:1}));
         return {B:[{id:"bd",x:-236,y:-130,z:0,w:464,d:130,h:4,tone:"dark"},{id:"s0",x:-230,y:-110,z:4,w:440,d:8,h:8},{id:"s1",x:210-w,y:-50,z:4,w:w,d:8,h:8,tone:"acc"},{id:"fg",x:210-w-8,y:-56,z:4,w:16,d:16,h:26,...CYL,tone:S.pc===100?"ghost":"bad"},...bars],
           L:[{id:"l0",x:-230,y:-106,z:8,dy:-26,text:"빈 줄 650mm",tone:"mute"},{id:"l1",x:210-w/2,y:-46,z:8,dy:-26,text:`누른 줄 ${Math.round(650*S.pc/100)}mm`,tone:"sun"},above(bars[0],"110Hz",{tone:"mute"}),above(bars[1],Math.round(f)+"Hz",{tone:"sun"})],V:[[-240,-140,0],[220,200,0]]}; }},
      {n:"12개의 칸",k:"직접 해보기",h:"12칸을 오르면 정확히 2배예요",legend:SIM,
       b:`<p>칸을 하나 오를 때마다 진동수는 <b>2<sup>1/12</sup> ≈ 1.0595배</b>가 돼요. 열두 번 곱하면 딱 2배, 한 옥타브예요.</p>`,
       c:S=>{ const f=110*2**(S.fr/12); return ctl(range("누르는 칸","fr",S.fr,0,12,1,fr(S.fr),"안 누름","12번째")+playBtn("pluck","튕기기",16))+`<p>110 × 1.0595<sup>${S.fr}</sup> = <b>${f.toFixed(1)}Hz</b> (${K.note(f)}). ${S.fr===12?"처음의 정확히 2배예요.":`처음의 ${(f/110).toFixed(3)}배예요.`}</p>`; },
       r:`한 칸은 반음이에요. 열두 칸에 열두 음이 나와서, 한 줄에서도 도레미를 다 낼 수 있어요.`,
       hud:S=>[["누른 칸",fr(S.fr),1],["진동수",(110*2**(S.fr/12)).toFixed(1)+"Hz",1],["음",K.note(110*2**(S.fr/12)),0]],
       scene:S=>{ const B=seq(13,i=>({id:"nb"+i,x:-240+i*37,y:-20,z:0,w:30,d:40,h:110*2**(i/12)*.55,tone:i===S.fr?"acc":"",top:K.NAME[(9+i)%12],ts:15,grow:1,hit:["fr",i]}));
         return {B,L:[above(B[S.fr],`${(110*2**(S.fr/12)).toFixed(1)}Hz`,{tone:"sun",dy:-58})],V:[[-240,-40,0],[240,30,140]]}; }},
      {n:"줄의 굵기",k:"직접 해보기",h:"굵은 줄일수록 낮은 소리가 나요",legend:"굵기는 흔히 쓰는 줄 한 세트(10~46)의 값이에요. 무게 비교는 팽팽함이 같다고 보고 계산했어요.",
       b:`<p>기타 줄 여섯 개는 길이가 같은데 소리가 달라요. 굵고 무거운 줄은 느리게 떨어서 <b>낮은 소리</b>가 나요.</p>`,
       c:S=>{ const [n,f,d]=STR[S.sx], r=(329.63/f)**2; return ctl(picks("줄 번호","sx",STR.map(s=>s[0]),S.sx)+GAP+playBtn("pluck","튕기기",16))+`<p>${n} 줄: <b>${f.toFixed(1)}Hz</b> (${K.note(f)}), 굵기 약 ${(d*25.4).toFixed(2)}mm. ${S.sx?`1번 줄보다 길이당 무게가 <b>${r.toFixed(1)}배</b>여야 해요.`:"무게 비교의 기준이에요."}</p>`; },
       r:`낮은 줄은 심지에 가는 줄을 감아서, 너무 뻣뻣해지지 않으면서 무게를 늘려요.`,
       hud:S=>[["줄",STR[S.sx][0],1],["진동수",STR[S.sx][1].toFixed(1)+"Hz",1],["굵기",(STR[S.sx][2]*25.4).toFixed(2)+"mm",0]],
       scene:S=>{ const B=[{id:"bd",x:-236,y:-122,z:0,w:464,d:244,h:4,tone:"dark"}]; STR.forEach(([n,f,d],i)=>{ const t=2+d*25.4*5, y=-100+i*40, on=i===S.sx; B.push({id:"s"+i,x:-230,y:y-t/2,z:4,w:410,d:t,h:t,tone:on?"acc":""},{id:"fq"+i,x:200,y:y-15,z:0,w:36,d:30,h:f*.3,tone:on?"sun":"",grow:1}); });
         return {B,L:[{id:"mu",x:-230,y:-100+S.sx*40,z:10,dy:-26,text:`${STR[S.sx][0]} 줄 · 무게 ${((329.63/STR[S.sx][1])**2).toFixed(1)}배`,tone:"sun"},{id:"hz",x:218,y:-100+S.sx*40,z:STR[S.sx][1]*.3,dy:-26,text:Math.round(STR[S.sx][1])+"Hz",tone:"sun"}],V:[[-240,-130,0],[240,130,100]]}; }},
      {n:"프렛 누르기",k:"직접 해보기",h:"어디를 눌러도 하나의 음이에요",legend:SIM,
       b:`<p>같은 높이를 내는 자리가 여러 곳이에요. 칸 판을 눌러도 돼요.</p>`,
       c:S=>{ const f=pitch(S.st,S.fr), same=seq(6,s=>{ const n=Math.round(Math.log2(f/82.41)*12)-BASE[s]; return n>=0&&n<=12&&s!==S.st?s:-1; }).filter(s=>s>=0); return ctl(picks("줄","st",STR.map(s=>s[0]),S.st)+range("칸","fr",S.fr,0,12,1,fr(S.fr),"","")+playBtn("pluck","튕기기",16))+`<p><b>${f.toFixed(1)}Hz</b> (${K.note(f)}). ${same.length?`같은 높이 ${same.length+1}곳(노란 점)`:"이 자리뿐이에요."}</p>`; },
       r:`연주자는 손이 편한 자리를 골라요.`,
       hud:S=>[["누른 곳",`${STR[S.st][0]} 줄 · ${fr(S.fr)}`,1],["진동수",pitch(S.st,S.fr).toFixed(1)+"Hz",1],["음",K.note(pitch(S.st,S.fr)),0]],
       scene:S=>{ const f=pitch(S.st,S.fr), tot=Math.round(Math.log2(f/82.41)*12), cx=n=>n?(X(n-1)+X(n))/2:-250, B=[...neck(S,1),{id:"z0",x:-264,y:-58,z:0,w:22,d:116,h:14,tone:S.fr===0?"acc":"",hit:["fr",0]},{id:"fg",x:cx(S.fr)-8,y:yS(S.st)-8,z:17,w:16,d:16,h:20,...CYL,tone:"bad"}];
         for(let s=0;s<6;s++){ const n=tot-BASE[s]; if(s!==S.st&&n>=0&&n<=12) B.push({id:"mk"+s,x:cx(n)-6,y:yS(s)-6,z:17,w:12,d:12,h:8,...CYL,tone:"sun"}); }
         return {B,W:strings(17),L:[{id:"nm",x:cx(S.fr),y:yS(S.st),z:40,dy:-30,text:`${K.note(f)} · ${Math.round(f)}Hz`,tone:"sun"}],V:[[-270,70,0],[236,-70,90]]}; }},
      {n:"하모닉스",k:"직접 해보기",h:"줄을 살짝만 건드려요",auto:["wave",16],legend:"떨리는 폭은 크게, 빠르기는 느리게 그렸어요.",
       b:`<p>12번째 칸 위를 <b>살짝만</b> 건드리고 튕기면 맑은 높은 소리가 나요. 건드린 자리가 가만히 있는 모양으로 줄이 떨기 때문이에요.</p>`,
       c:S=>{ const [,h,n]=HM[S.hm]; return ctl(picks("건드리는 곳","hm",HM.map(m=>m[0]),S.hm)+GAP+playBtn("hum","소리 듣기",16))+`<p>${S.hm?`${h}토막으로 떨어요: 110 × ${h} = <b>${110*h}Hz</b> (${K.note(110*h)}). ${n}번째 칸은 ${pos(n).toFixed(1)}mm, ${h}등분 자리는 ${(SL/h).toFixed(1)}mm예요.`:"줄 전체가 한 토막으로 떨어요. 110Hz예요."}</p>`; },
       r:`하모닉스는 줄을 눌러 길이를 줄이는 것과 달라요. 줄은 그대로 길고 떠는 모양만 바뀌어요.`,
       hud:S=>[["떠는 토막",HM[S.hm][1]+"개",1],["진동수",110*HM[S.hm][1]+"Hz",1],["음",K.note(110*HM[S.hm][1]),0]],
       scene:S=>{ const L=400, x0=-200, [,h,n]=HM[S.hm], B=[{id:"bd",x:-236,y:-40,z:0,w:472,d:80,h:24,tone:"dark"},{id:"b1",x:x0-14,y:-30,z:25,w:14,d:60,h:64,tone:"dark"},{id:"b2",x:x0+L,y:-30,z:25,w:14,d:60,h:64,tone:"dark"}];
         for(let k=1;k<h;k++) B.push(K.dot("nd"+k,x0+L*k/h,6,90,6,{tone:"sun"})); if(S.hm) B.push({id:"fg",x:x0+L*pos(n)/SL-7,y:-8,z:94,w:14,d:14,h:26,...CYL,tone:"bad"});
         const ln=(a,tone)=>({p:Array.from({length:121},(_,i)=>[x0+L*i/120,0,90+a*Math.sin(h*Math.PI*i/120)]),tone,over:1});
         return {B,W:[ln(40,"mute"),ln(-40,"mute"),ln(40*Math.cos(S.t*5),"acc thick")],L:[{id:"lb",x:x0+L/2,y:30,z:0,dy:26,text:S.hm?`${h}토막 · 노란 점은 가만히 있어요`:"한 토막",tone:"mute"}],V:[[-236,40,0],[236,-40,140]]}; }},
      {n:"같은 음 두 줄",k:"직접 해보기",h:"같은 높이인데 줄이 서로 달라요",legend:"빠른 떨림은 줄여 그렸어요. 아래 그림은 1초 동안의 모습이에요.",
       b:`<p>5번 줄 5번째 칸은 4번 줄 빈 줄과 <b>같은 음</b>이에요. 굵기가 달라도 같은 높이예요.</p>`,
       c:S=>{ const [[s1,n1],[s2,n2]]=PAIR[S.pr], f=pitch(s1,n1), g=f*2**(S.dt/1200), bt=g-f; return ctl(picks("짝","pr",["첫째","둘째","셋째"],S.pr)+range("아래 줄 높이기","dt",S.dt,0,40,1,S.dt+"센트","","")+playBtn("pair","함께 듣기",16))+`<p>둘 다 <b>${f.toFixed(1)}Hz</b>예요.${S.dt?` 맥놀이가 1초에 <b>${bt.toFixed(1)}번</b> 나요.`:""}</p>`; },
       r:`100센트가 반음이에요. 어긋나면 웅웅거려요.`,
       hud:S=>{ const [[s1,n1]]=PAIR[S.pr], f=pitch(s1,n1), g=f*2**(S.dt/1200); return [["위 줄",f.toFixed(1)+"Hz",0],["아래 줄",g.toFixed(1)+"Hz",1],["맥놀이",(g-f).toFixed(1)+"번/초",1]]; },
       scene:S=>{ const [[s1,n1],[s2,n2]]=PAIR[S.pr], f=pitch(s1,n1), b=f*(2**(S.dt/1200)-1), sg=u=>Math.sin(2*Math.PI*40*u), s2g=u=>Math.sin(2*Math.PI*(40+b)*u), th=s=>2+STR[s][2]*25.4*5;
         const mk=(id,s,n,y)=>({id,x:210-(SL-pos(n))*.7,y:y-th(s)/2,z:4,w:(SL-pos(n))*.7,d:th(s),h:th(s),tone:"acc"});
         return {B:[K.board(130,0,-150),{id:"bd",x:-236,y:-70,z:0,w:464,d:130,h:4,tone:"dark"},mk("p0",s1,n1,-40),mk("p1",s2,n2,20)],
           W:[K.curve(u=>(sg(u)+s2g(u))/2,{z:65,amp:50,y:-139,n:600}),...(b>.05?[1,-1].map(k=>K.curve(u=>k*Math.abs(Math.cos(Math.PI*b*u)),{z:65,amp:50,y:-139,n:200,tone:"sun"})):[])],
           L:[{id:"l0",x:-215,y:-40,z:8,dy:-24,text:`위 ${STR[s1][0]} 줄 ${n1}칸`,tone:"mute"},{id:"l1",x:-215,y:20,z:8,dy:24,text:`아래 ${STR[s2][0]} 줄 ${n2?n2+"칸":"개방"}`,tone:"mute"}],V:[[-240,-160,0],[236,80,0]]}; }}
    ]};
  o.hud=S=>o.steps[S.step].hud(S); return o;
})();

/* ═════════ 북과 막 ═════════ */
const DRUMHEAD=(()=>{
  const K=ART.music3Kit, F0=180, DS=[8,10,12,14,16,22];
  const bes=(m,x)=>{ let s=0, t=1; for(let i=1;i<=m;i++) t*=x/2/i; for(let k=0;k<24;k++){ s+=t; t*=-(x*x/4)/((k+1)*(k+1+m)); } return s; };
  const MD=[[0,2.4048],[1,3.8317],[2,5.1356],[0,5.5201],[3,6.3802]], RT=MD.map(m=>m[1]/2.4048);
  const fq=S=>S.step===2?F0*14/DS[S.dia]:F0*Math.sqrt(S.ten), amps=r=>MD.map(([m,k],i)=>Math.abs(bes(m,k*r))/RT[i]);
  const CY=[["하이햇",14,7000,.3,[450,1,1.47,2.09,2.51]],["크래시",16,3500,1.4,[300,1,1.47,2.09,2.51]],["라이드",20,2800,1.6,[260,1,1.47,2.09,2.51]]], TXT=["두 장을 맞부딪혀 짧고 가볍게 울려요.","한 번에 터지듯 번지며 길게 이어져요.","굵게 울려서 오래 이어지고 박자를 짚기 좋아요."];
  const tau=S=>.25/(1+S.dm/25), SLEN=1.2;
  const dr=(id,o={})=>part("music3Drum",id,0,0,o);
  const o={id:"drumhead",title:"북과 막",sub:"둥근 막이 떠는 모습을 보고, 팽팽함과 크기가 소리를 어떻게 바꾸는지 계산해요.",legend:EX,real:"실제로는",key:"북 막 스네어 심벌 팽팽함 지름 진동 소리 짧은",
    init:()=>({step:0,t:0,pt:0,pw:5,ten:1,dia:3,hr:0,sn:1,sw:3,cy:1,dm:0}), enter:S=>{ K.hush(); S.t=0; S.pt=0; },
    acts:{wave:(S,dt)=>{ S.t+=dt; },
      hit:(S,dt)=>{ S.t+=dt; return K.once(S,dt,()=>K.drum(S.step===1||S.step===2?fq(S):F0,.14,S.step===6?tau(S)*3:.4)); },
      modes:(S,dt)=>K.once(S,dt,()=>{ const a=amps(S.hr/100), sum=a.reduce((x,y)=>x+y); a.forEach((v,i)=>K.ping(F0*RT[i],0,.16*v/sum,.6,F0*RT[i]*.98)); }),
      snare:(S,dt)=>K.once(S,dt,()=>{ K.drum(F0,.14,.35); if(S.sn) K.hiss(0,.06,.45-.07*S.sw,3500); }),
      cym:(S,dt)=>{ S.t+=dt; return K.once(S,dt,()=>{ const [,,hp,len,pt]=CY[S.cy]; K.hiss(0,.05,len,hp); pt.slice(1).forEach(r=>K.ping(pt[0]*r,0,.02,len,pt[0]*r)); }); }},
    goals:[["막이 떠는 모양",0],["팽팽함과 높이",1],["크기와 높이",2],["때리는 곳과 소리",3],["스네어의 줄",4],["심벌의 소리",5],["소리가 짧은 까닭",6]],
    steps:[
      {n:"막의 떨림",k:"직접 해보기",h:"북 막은 통째로 오르내려요",auto:["wave",16],legend:"북의 크기와 팽팽함은 예시예요(14인치, 180Hz). 떨리는 폭은 크게, 빠르기는 느리게 그렸어요.",
       b:`<p>북 막은 가장자리가 틀에 <b>꽉 묶인</b> 얇은 판이에요. 두드리면 가운데가 가장 크게 오르내리고 가장자리는 가만히 있어요.</p>`,
       c:S=>ctl(range("치는 세기","pw",S.pw,1,10,1,S.pw+"칸","약하게","세게")+playBtn("hit","치기",16))+`<p>막이 1초에 <b>${F0}번</b> 오르내려요. 세게 칠수록 폭만 커져요.</p>`,
       r:`막 아래 통 속 공기도 함께 눌렸다 펴져서, 막 한 장과 공기가 같이 떨어요.`,
       hud:S=>[["진동수",F0+"Hz",1],["가장자리","고정",0],["가운데 폭",S.pw+"칸",1]],
       scene:S=>{ const d=dr("dr",{dome:S.pw*1.2*Math.cos(S.t*4.5)}); return {B:[K.board(100,0,-190),d],W:[K.curve(u=>Math.sin(2*Math.PI*3*u),{z:50,amp:S.pw*4.5,y:-179,tone:"acc"})],L:[above(d,"가운데가 가장 크게 움직여요",{tone:"sun",dy:-44}),under(d,"가장자리는 고정",{tone:"mute"}),{id:"gl",x:-120,y:-185,z:100,dy:-26,text:"가운데 높이의 변화",tone:"mute"}],V:[[-240,-200,0],[240,120,0]]}; }},
      {n:"팽팽함",k:"직접 해보기",h:"조이면 소리가 높아져요",
       b:`<p>북 둘레의 나사를 조이면 막이 팽팽해져요. 줄처럼 당기는 힘이 <b>4배</b>가 되어야 진동수가 <b>2배</b>가 돼요.</p>`,
       c:S=>ctl(range("막의 팽팽함","ten",S.ten,1,4,.25,S.ten.toFixed(2)+"배","느슨","팽팽")+playBtn("hit","치기",16))+`<p>${F0} × √${S.ten.toFixed(2)} = <b>${Math.round(fq(S))}Hz</b> (${K.note(fq(S))}).</p>`,
       r:`실제 북은 나사 여러 개를 번갈아 조금씩 조여요. 한쪽만 조이면 막이 고르게 떨지 않아요.`,
       hud:S=>[["팽팽함",S.ten.toFixed(2)+"배",1],["진동수",Math.round(fq(S))+"Hz",1],["음",K.note(fq(S)),0]],
       scene:S=>{ const d=part("music3Drum","dr",-100,0,{dome:0}), b=part("bar","fb",190,0,{w:70,d:70,h:fq(S)*.32,m:"acc",grow:1});
         return {B:[d,b],W:[0,1,2,3].map(i=>{ const a=i*Math.PI/2+.8; return {p:[[-100+Math.cos(a)*70,Math.sin(a)*70,92],[-100+Math.cos(a)*(70+S.ten*10),Math.sin(a)*(70+S.ten*10),92]],tone:"sun",arrow:1,over:1}; }),L:[under(d,`팽팽함 ${S.ten.toFixed(2)}배`,{tone:"mute"}),above(b,Math.round(fq(S))+"Hz",{tone:"sun"})],V:[[-190,-90,0],[240,90,100]]}; }},
      {n:"크기",k:"직접 해보기",h:"큰 북일수록 낮은 소리예요",legend:"같은 막과 같은 팽팽함이라고 보고 계산했어요. 14인치에서 180Hz는 예시예요.",
       b:`<p>막이 넓을수록 한 번 오르내리는 데 시간이 길어요. 진동수는 <b>지름에 거꾸로</b> 따라가요. 지름이 2배이면 소리는 절반이에요.</p>`,
       c:S=>ctl(picks("북의 지름","dia",DS.map(d=>d+"인치"),S.dia)+GAP+playBtn("hit","치기",16))+`<p>${F0} × 14 ÷ ${DS[S.dia]} = <b>${Math.round(fq(S))}Hz</b> (${K.note(fq(S))}). ${DS[S.dia]>14?"14인치보다 커서 더 낮아요.":DS[S.dia]<14?"14인치보다 작아서 더 높아요.":"기준이 되는 14인치예요."}</p>`,
       r:`실제 북은 통 깊이와 팽팽함도 달라요. 크기는 높이를 정하는 큰 몫이지만 전부는 아니에요.`,
       hud:S=>[["지름",DS[S.dia]+"인치",1],["진동수",Math.round(fq(S))+"Hz",1],["음",K.note(fq(S)),0]],
       scene:S=>{ const ws=DS.map(d=>d*6), tot=ws.reduce((a,b)=>a+b)+30*5; let at=-tot/2; const ds=DS.map((d,i)=>{ const w=ws[i], c=at+w/2; at+=w+30; return part("music3Drum","dr"+i,c,0,{w,d:w,h:44+d*3,...(i===S.dia?{hx:0,hy:0}:{})}); });
         return {B:ds,L:ds.map((b,i)=>(i%2?under:above)(b,`${DS[i]}인치 · ${Math.round(F0*14/DS[i])}Hz`,{tone:i===S.dia?"sun":"mute"})),V:[[-tot/2,-90,0],[tot/2,90,100]]}; }},
      {n:"치는 곳",k:"직접 해보기",h:"어디를 치느냐로 소리가 바뀌어요",legend:"이상적인 둥근 막의 떨림 모양을 이론으로 계산한 값이에요.",
       b:`<p>막은 여러 모양으로 한꺼번에 떨어요. 가운데를 치면 <b>낮은 울림</b>이, 가장자리 가까이를 치면 높고 얇은 울림이 많이 섞여요.</p>`,
       c:S=>{ const a=amps(S.hr/100), sum=a.reduce((x,y)=>x+y), lo=Math.round(a[0]/sum*100); return ctl(range("치는 곳","hr",S.hr,0,95,5,S.hr?`가운데에서 ${S.hr}%`:"가운데","가운데","가장자리")+playBtn("modes","치기",16))+`<p>낮은 울림 <b>${lo}%</b>, 높은 울림 ${100-lo}%예요. ${S.hr<25?"둥둥, 깊고 낮게 울려요.":S.hr<65?"중간 소리예요.":"탁, 얇고 높은 소리가 많아져요."}</p>`; },
       r:`드럼 연주자는 가운데로 깊은 소리를, 가장자리 가까이로 또렷한 소리를 골라 써요.`,
       hud:S=>{ const a=amps(S.hr/100), sum=a.reduce((x,y)=>x+y), lo=Math.round(a[0]/sum*100); return [["친 자리",S.hr?`가운데에서 ${S.hr}%`:"가운데",1],["낮은 울림",lo+"%",1],["높은 울림",100-lo+"%",0]]; },
       scene:S=>{ const a=amps(S.hr/100), d=part("music3Drum","dr",0,-40,{w:160,d:160,h:84,hx:S.hr/100,hy:0}), B=a.map((v,i)=>({id:"md"+i,x:-190+i*86,y:90,z:0,w:60,d:46,h:Math.max(3,v*120),tone:i?"sun":"acc",top:"×"+RT[i].toFixed(2),ts:15,grow:1}));
         return {B:[d,...B],L:[above(d,"노란 점이 친 자리",{tone:"mute"}),{id:"ml",x:-190,y:90,z:0,dy:100,text:"떨림 모양별 세기",tone:"mute"}],V:[[-240,-130,0],[240,150,100]]}; }},
      {n:"스네어의 줄",k:"직접 해보기",h:"밑에 걸린 줄이 치직 소리를 더해요",legend:"치직 소리의 길이는 설명을 위한 예시예요.",
       b:`<p>스네어 북은 아래 막에 <b>가는 쇠줄</b>이 닿아 있어요. 위를 치면 아래 막이 함께 떨고, 줄이 부딪히며 지글거리는 소리를 더해요.</p>`,
       c:S=>ctl(picks("아래 줄","sn",["풀기","걸기"],S.sn)+range("줄을 조이는 정도","sw",S.sw,1,5,1,S.sw+"단계","느슨","팽팽")+playBtn("snare","치기",16))+`<p>${S.sn?`<b>치직</b> 소리가 섞여요. 팽팽할수록 짧고 또렷해요.`:"줄을 풀었어요. 낮고 둥근 소리만 나요."}</p>`,
       r:`조용한 부분에서는 줄이 저절로 떨지 않게 풀어 두기도 해요.`,
       hud:S=>[["아래 줄",S.sn?"걸림":"풀림",1],["치직 소리",S.sn?"약 "+(.45-.07*S.sw).toFixed(2)+"초":"없음",1]],
       scene:S=>{ const d=part("music3Drum","dr",-90,0,{w:150,d:150,h:70,snare:S.sn,dome:0}), B=[{id:"lo",x:100,y:-60,z:0,w:60,d:50,h:70,tone:"acc",grow:1},{id:"hs",x:100,y:30,z:0,w:60,d:50,h:S.sn?Math.max(6,(.45-.07*S.sw)*200):4,tone:"sun",grow:1}];
         return {B:[d,...B],L:[under(d,"아래 막에 줄이 닿아요",{tone:"mute"}),above(B[0],"낮은 울림",{tone:"mute"}),above(B[1],S.sn?"치직 소리":"없음",{tone:S.sn?"sun":"mute"})],V:[[-190,-90,0],[170,60,100]]}; }},
      {n:"심벌",k:"직접 해보기",h:"금속판은 소리가 끝없이 섞여요",auto:["wave",16],legend:"이어지는 시간은 짧게, 길게, 오래로만 견줘요. 접시 크기는 흔히 쓰는 값이에요.",
       b:`<p>심벌은 가장자리가 <b>묶이지 않은</b> 금속 접시예요. 막보다 훨씬 많은 모양으로 한꺼번에 떨어서 한 음높이로 들리지 않아요.</p>`,
       c:S=>ctl(picks("심벌","cy",CY.map(c=>c[0]),S.cy)+GAP+playBtn("cym","치기",16))+`<p>${CY[S.cy][0]}: 지름 약 ${CY[S.cy][1]}인치. ${TXT[S.cy]}</p>`,
       r:`얇고 큰 접시일수록 낮고 오래 울리는 경향이 있어요. 두께와 재료도 소리를 크게 바꿔요.`,
       hud:S=>[["심벌",CY[S.cy][0],1],["지름","약 "+CY[S.cy][1]+"인치",0],["이어지는 시간",["짧게","길게","오래"][S.cy],1]],
       scene:S=>{ const r=CY[S.cy][1]*3.6, w=Math.sin(S.t*9), ring=(f,z)=>({p:Array.from({length:49},(_,i)=>{ const a=i/48*2*Math.PI; return [-80+Math.cos(a)*r*f,Math.sin(a)*r*f,z+3*w*Math.sin(5*a+S.t*3)*f]; }),tone:"acc",over:1});
         const B=[{id:"po",x:-83,y:-3,z:0,w:6,d:6,h:70,tone:"dark"},{id:"cm",x:-80-r,y:-r,z:70,w:r*2,d:r*2,h:3,...CYL,tone:"sun"},...[0,1,2].map(i=>({id:"rb"+i,x:60+i*90,y:-30,z:0,w:50,d:60,h:[28,90,120][i],tone:i===S.cy?"acc":"",grow:1}))];
         return {B,W:[ring(.8,76),ring(.5,76)],L:[{id:"nm",x:-80,y:0,z:80,dy:-70,text:`${CY[S.cy][0]} · ${CY[S.cy][1]}인치`,tone:"sun"},...[0,1,2].map(i=>({id:"rn"+i,x:85+i*90,y:i%2?30:0,z:i%2?0:[28,90,120][i],dy:i%2?24:-28,text:CY[i][0],tone:i===S.cy?"sun":"mute"}))],V:[[-80-r,-r,0],[300,40,150]]}; }},
      {n:"짧은 소리",k:"직접 해보기",h:"북은 소리가 금방 사라져요",legend:"소리가 줄어드는 빠르기는 설명을 위한 예시값이에요.",
       b:`<p>막은 가볍고 넓어서 떨림의 힘을 공기에게 빨리 넘겨줘요. 그래서 줄 악기보다 소리가 <b>빨리 줄어요</b>.</p>`,
       c:S=>ctl(range("막을 눌러 두기","dm",S.dm,0,100,10,S.dm+"%","그냥 두기","꼭 누르기")+playBtn("hit","치기",16))+`<p>소리가 반으로 줄기까지 북은 약 <b>${(tau(S)*Math.LN2).toFixed(2)}초</b>, 기타 줄은 약 ${(SLEN*Math.LN2).toFixed(2)}초예요.</p>`,
       r:`연주자는 소리가 너무 길면 막에 천이나 젤을 올려 일부러 줄이기도 해요.`,
       hud:S=>[["막 누르기",S.dm+"%",1],["북 소리 절반까지",(tau(S)*Math.LN2).toFixed(2)+"초",1],["기타 줄",(SLEN*Math.LN2).toFixed(2)+"초",0]],
       scene:S=>{ const v=t=>Math.exp(-t*.1/tau(S)), w=t=>Math.exp(-t*.1/SLEN), A=chart(seq(10,i=>v(i)),{y:-80,sp:46,w:36,d:44,unit:90,id:"dr",tone:()=>"acc",lag:15}), B=chart(seq(10,i=>w(i)),{y:30,sp:46,w:36,d:44,unit:90,id:"gt",tone:()=>"sun",lag:15});
         return {B:[...A,...B],L:[{id:"l1",x:-290,y:-80,z:0,dy:0,text:"북 막",tone:"ok"},{id:"l2",x:-290,y:30,z:0,dy:0,text:"기타 줄",tone:"sun"},{id:"tt",x:230,y:80,z:0,dy:30,text:"오른쪽으로 갈수록 시간(0.1초씩)",tone:"mute"}],V:[[-300,-110,0],[240,100,110]]}; }}
    ]};
  o.hud=S=>o.steps[S.step].hud(S); return o;
})();

/* ═════════ 목소리의 원리 ═════════ */
const VOICE=(()=>{
  const K=ART.music3Kit, TAU=2*Math.PI, F0=130, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const VW=[["이",270,2290],["에",530,1840],["아",730,1090],["오",570,840],["우",300,870]];
  const env=(f,fm)=>fm.reduce((s,[F,B,G])=>s+G/(1+((f-F)/B)**2),.02);
  const harm=(f0,fm,max)=>Array.from({length:Math.floor(max/f0)},(_,i)=>env(f0*(i+1),fm)/(i+1));
  const vfm=S=>[[S.f1,90,1],[S.f2,140,.8],[2600,200,.45]];
  const near=S=>{ let b=0, d=1e9; VW.forEach(([,a,c],i)=>{ const q=((S.f1-a)/200)**2+((S.f2-c)/500)**2; if(q<d){ d=q; b=i; } }); return [b,d]; };
  const pf=S=>100*2**(S.st/50);
  const cords=(S,{A=22,len=110,w=80,th=24,tone="bad",sp=1.5}={})=>{ const g=A*(1+Math.cos(TAU*S.t*sp))/2; return [{id:"ring",x:-150,y:-len/2-24,z:0,w:300,d:len+48,h:6,tone:"dark"},{id:"cl",x:-g/2-w,y:-len/2,z:6,w,d:len,h:th,tone},{id:"cr",x:g/2,y:-len/2,z:6,w,d:len,h:th,tone}]; };
  const CS=[["ㅏ 모음",1,"맑은 소리","입을 크게 열어 숨이 막힘 없이 나가요."],["ㅅ",0,"숨이 스치는 소음","혀끝과 윗잇몸 사이 좁은 틈을 숨이 스쳐요."],["ㅍ",0,"터지는 소리","입술을 닫아 숨을 모았다가 확 터뜨려요."],["ㅁ",1,"코로 울리는 소리","입술을 닫아서 소리가 코로 나가요."],["속삭임",0,"숨이 스치는 소음","성대를 좁게 모은 틈으로 숨이 스쳐요."]];
  const HEAD=[{th:.2,tf:.3,jw:.9},{th:.85,tf:1,jw:.1,nz:[72,67]},{th:.3,tf:.4,jw:0,lp:1,nz:[84,70]},{th:.3,tf:.4,jw:0,lp:1,ns:1},{th:.2,tf:.3,jw:.8,nz:[46,106]}];
  const VT=[["소프라노",60,84],["메조소프라노",57,81],["알토",53,77],["테너",48,72],["바리톤",45,69],["베이스",40,64]], XM=m=>-200+(m-36)/52*440;
  const ST=["말하듯","곧게 노래","떨며 노래"], cents=(S,t)=>S.sty===0?120*Math.sin(TAU*1.3*t)+60*Math.sin(TAU*2.9*t+1):S.sty===1?0:50*Math.sin(TAU*5.5*t);
  const HB=[["소리 지르기",9,"성대가 세게 부딪혀요. 자주 하면 붓고 쉬어요."],["헛기침 자주",7,"성대를 세게 닫았다 떼서 상처가 날 수 있어요. 물을 한 모금 마셔요."],["물 자주 마시기",1,"성대는 촉촉할 때 부드럽게 떨어요. 미지근한 물이 좋아요."],["충분히 쉬기",0,"쉬는 동안 성대가 가라앉아요. 목이 쉬었을 땐 말을 줄여요."],["작게 풀고 시작",1,"낮고 작게 시작해 점점 넓히면 몸이 풀려서 덜 다쳐요."]];
  const sing=(f,tr)=>harm(f,[[730,90,1],[1090,140,.8],[2600,200,.45],...(tr?[[3000,350,1.2]]:[])],5000);
  const o={id:"voice",title:"목소리의 원리",sub:"성대가 떨어 소리를 만들고, 입 모양이 그 소리를 모음과 자음으로 빚는 과정을 봐요.",legend:EX,real:"실제로는",key:"목소리 성대 포먼트 모음 자음 음역 소프라노 베이스 비브라토 목 관리",
    init:()=>({step:0,t:0,pt:0,air:5,st:40,f1:730,f2:1090,cs:0,pm:60,sty:0,tr:0,hb:0}), enter:S=>{ K.hush(); S.t=0; S.pt=0; },
    acts:{wave:(S,dt)=>{ S.t+=dt; },
      voice:(S,dt)=>{ S.t+=dt; const f=S.step===0?F0:S.step===1?pf(S):K.hz(S.pm), a=harm(f,vfm({f1:730,f2:1090}),3500), s=a.reduce((x,y)=>x+y); K.hold(a.map((v,i)=>[f*(i+1),.12*v/s*(S.step===0?.4+S.air*.12:1)])); },
      vowel:(S,dt)=>{ S.t+=dt; const a=harm(F0,vfm(S),3500), s=a.reduce((x,y)=>x+y); K.hold(a.map((v,i)=>[F0*(i+1),.12*v/s])); },
      cons:(S,dt)=>{ S.t+=dt; const c=S.cs; if(c===0){ const a=harm(F0,vfm({f1:730,f2:1090}),3500), s=a.reduce((x,y)=>x+y); K.hold(a.map((v,i)=>[F0*(i+1),.12*v/s])); } else if(c===3) K.hold([[F0,.07],[2*F0,.035],[3*F0,.015]]);
        else return K.once(S,dt,()=>{ if(c===1) K.hiss(0,.05,.9,5000); else if(c===2){ K.hiss(0,.07,.06,1500); K.ping(160,0,.06,.15,100); } else K.hiss(0,.04,.9,1800); }); },
      sing:(S,dt)=>{ S.t+=dt; const f=220*2**(cents(S,S.t)/1200), a=sing(f,S.tr), s=a.reduce((x,y)=>x+y); K.hold(a.map((v,i)=>[f*(i+1),.12*v/s])); },
      a0:S=>{ [S.f1,S.f2]=[270,2290]; }, a1:S=>{ [S.f1,S.f2]=[530,1840]; }, a2:S=>{ [S.f1,S.f2]=[730,1090]; }, a3:S=>{ [S.f1,S.f2]=[570,840]; }, a4:S=>{ [S.f1,S.f2]=[300,870]; }},
    goals:[["성대가 떠는 모습",0],["높이를 바꾸는 법",1],["입 모양과 모음",2],["자음과 숨소리",3],["남자·여자·아이의 음역",4],["노래할 때 다른 점",5],["목을 아끼는 법",6]],
    steps:[
      {n:"성대의 떨림",k:"직접 해보기",h:"성대는 목 안의 두 주름이에요",auto:["wave",16],legend:"성대가 열렸다 닫히는 모습을 아주 느리게 그렸어요. 120Hz는 예시예요.",
       b:`<p>폐에서 올라온 공기가 두 <b>성대</b>를 밀어 열면 한 모금이 새고, 주름은 탄력으로 닫혀요. 이 열고 닫기가 1초에 몇 번인지가 소리의 높이예요.</p>`,
       c:S=>ctl(range("공기의 힘","air",S.air,1,10,1,S.air+"칸","약하게","세게")+playBtn("voice","소리 듣기",16))+`<p>성대는 1초에 <b>${F0}번</b> 열렸다 닫혀요. 공기를 세게 내면 소리는 커지고 높이는 거의 그대로예요.</p>`,
       r:`공기가 짧게 끊겨 나오는 그 끊김이 모여서 소리가 돼요.`,
       hud:S=>[["성대",`1초에 ${F0}번`,1],["공기의 힘",S.air+"칸",1],["한 번 걸리는 시간",(1000/F0).toFixed(1)+"ms",0]],
       scene:S=>{ const A=4+S.air*3, g=A*(1+Math.cos(TAU*S.t*1.5))/2; return {B:[...cords(S,{A}),K.board(90,0,-170)],W:[K.curve(u=>Math.max(0,Math.cos(TAU*4*u))**1.5,{z:10,amp:10+S.air*6,y:-159,n:200,tone:"sun"}),...(g>2?[{p:[[0,0,32],[0,0,32+g*4]],tone:"sun",arrow:1,over:1}]:[])],L:[{id:"c1",x:-100,y:-40,z:30,dy:-36,text:"성대",tone:"bad"},{id:"c2",x:-100,y:-165,z:90,dy:-26,text:"새어 나가는 공기의 흐름",tone:"mute"}],V:[[-240,-190,0],[240,120,90]]}; }},
      {n:"높이 바꾸기",k:"직접 해보기",h:"늘이면 길어지고 얇아져요",auto:["wave",16],legend:"높이는 설명을 위한 예시예요(100~400Hz).",
       b:`<p>성대를 <b>늘이면</b> 길어지고 얇아지고 팽팽해져서 소리가 높아져요. 길이만 보면 낮아져야 하지만, 팽팽함과 얇음의 효과가 더 커요.</p>`,
       c:S=>ctl(range("성대를 늘이는 정도","st",S.st,0,100,1,S.st+"%","편안히","한껏")+playBtn("voice","소리 듣기",16))+`<p>진동수는 <b>${Math.round(pf(S))}Hz</b> (${K.note(pf(S))})예요. 이렇게 두 옥타브쯤을 오르내려요.</p>`,
       r:`성대를 당기는 근육은 목 앞쪽 작은 연골을 기울여요. 높은 소리를 낼 때 목 앞이 당기는 까닭이에요.`,
       hud:S=>[["늘이기",S.st+"%",1],["진동수",Math.round(pf(S))+"Hz",1],["음",K.note(pf(S)),0]],
       scene:S=>{ const b=part("bar","fb",215,0,{w:50,d:50,h:pf(S)*.3,m:"acc",grow:1}); return {B:[...cords(S,{A:20,len:100+S.st*.7,w:60-S.st*.25,th:24-S.st*.12,sp:1.5+(pf(S)-100)/150}),b],L:[above(b,Math.round(pf(S))+"Hz",{tone:"sun"}),{id:"c1",x:-100,y:-40,z:30,dy:-36,text:S.st>60?"길고 얇고 팽팽해요":S.st<20?"짧고 두꺼워요":"성대",tone:"bad"}],V:[[-240,-140,0],[260,140,90]]}; }},
      {n:"입 모양",k:"직접 해보기",h:"입 안이 울림통을 바꿔요",legend:"성인 남자의 모음 평균을 어림한 값이에요(소리 130Hz). 여자와 아이는 봉우리가 더 높아요.",
       b:`<p>입 안은 모양이 바뀌는 <b>울림통</b>이에요. 크게 울리는 높이의 봉우리를 <b>포먼트</b>라고 해요.</p>`,
       c:S=>{ const [i,d]=near(S); return ctl(range("첫째 봉우리 F1","f1",S.f1,200,900,10,S.f1+"Hz","","")+range("둘째 봉우리 F2","f2",S.f2,700,2400,50,S.f2+"Hz","","")+`<div class="picks">${VW.map((v,k)=>`<button type="button" data-act="a${k}" aria-pressed="${d<1.2&&i===k}">${v[0]}</button>`).join("")}</div>`+GAP+playBtn("vowel","소리 듣기",16))+`<p>${d<1.2?`<b>‘${VW[i][0]}’</b>에 가까워요.`:"어느 모음과도 달라요."} 혀가 높으면 F1이 낮고, 앞쪽이면 F2가 높아요.</p>`; },
       hud:S=>{ const [i,d]=near(S); return [["F1",S.f1+"Hz",1],["F2",S.f2+"Hz",1],["가까운 모음",d<1.2?VW[i][0]:"없음",0]]; },
       scene:S=>{ const a=harm(F0,vfm(S),3000), mx=Math.max(...a), hd=part("music3Head","hd",-290,10,{th:clamp(1-(S.f1-250)/500,0,1),tf:clamp((S.f2-800)/1500,0,1),jw:clamp((S.f1-250)/500,0,1),cv:.6}), B=a.map((v,i)=>({id:"sb"+i,x:-170+i*18,y:-20,z:6,w:14,d:40,h:Math.max(2,v/mx*125),tone:"acc",grow:1})), ix=f=>clamp(Math.round(f/F0)-1,0,a.length-1);
         return {B:[hd,{id:"pl",x:-180,y:-32,z:0,w:430,d:64,h:6,tone:"dark"},...B],L:[{id:"p1",x:B[ix(S.f1)].x+7,y:-20,z:6+B[ix(S.f1)].h,dy:-24,text:"F1 "+S.f1,tone:"sun"},{id:"p2",x:B[ix(S.f2)].x+7,y:20,z:0,dy:30,text:"F2 "+S.f2,tone:"mute"},under(hd,"입 안의 단면",{tone:"mute"})],V:[[-330,-60,0],[260,60,160]]}; }},
      {n:"자음과 숨",k:"직접 해보기",h:"성대가 안 떠는 소리도 있어요",auto:["wave",16],legend:"소리 성분의 크기는 설명을 위한 예시예요.",
       b:`<p>모든 소리가 성대에서 나지는 않아요. <b>모음</b>은 성대가 떨고, ‘ㅅ’은 좁은 틈을 스치는 숨소리예요. 속삭일 때는 성대가 떨지 않아요.</p>`,
       c:S=>ctl(picks("소리","cs",CS.map(c=>c[0]),S.cs)+GAP+playBtn("cons","소리 듣기",16))+`<p>성대는 <b>${CS[S.cs][1]?"떨어요":"떨지 않아요"}</b>. ${CS[S.cs][3]}</p>`,
       r:`한글 말소리의 자세한 원리는 hangul 앱에서 살펴봐요.`,
       hud:S=>[["소리",CS[S.cs][0],1],["성대",CS[S.cs][1]?"떨림":"안 떨림",1],["소리의 바탕",CS[S.cs][2],0]],
       scene:S=>{ const h=HEAD[S.cs], v=CS[S.cs][1], hd=part("music3Head","hd",-200,10,{...h,cv:v?.5+.5*Math.sin(S.t*14):S.cs===4?.15:1,air:1,ph:(S.t*.5)%1}), tn=[v?100:0,S.cs===1||S.cs===4?90:S.cs===2?60:0], B=["떨림","숨소리"].map((t,i)=>({id:"cb"+i,x:90+i*90,y:-30,z:0,w:60,d:60,h:Math.max(3,tn[i]),tone:i?"sun":"acc",grow:1}));
         return {B:[hd,...B],L:[...["떨림 성분","숨소리 성분"].map((t,i)=>({id:"cl"+i,x:120+i*90,y:i?30:0,z:i?0:Math.max(3,tn[i]),dy:i?26:-26,text:t,tone:i?"sun":"ok"})),under(hd,"입 안의 단면",{tone:"mute"})],V:[[-290,-40,0],[260,40,150]]}; }},
      {n:"음역",k:"직접 해보기",h:"사람마다 편한 높이가 달라요",legend:"교과서에 흔히 나오는 음역이에요. 사람마다 조금씩 달라요.",
       b:`<p>성대가 길고 두꺼운 사람은 낮은 소리를, 짧고 얇은 사람은 높은 소리를 내요. 노래에서는 소리의 범위인 <b>음역</b>으로 목소리를 여섯 가지로 나눠요.</p>`,
       c:S=>{ const f=K.hz(S.pm), ok=VT.filter(v=>S.pm>=v[1]&&S.pm<=v[2]).map(v=>v[0]); return ctl(range("소리 높이","pm",S.pm,36,88,1,`${K.note(f)} · ${Math.round(f)}Hz`,"낮게","높게")+playBtn("voice","소리 듣기",16))+`<p>${ok.length?`이 높이를 낼 수 있는 목소리는 <b>${ok.length}가지</b>예요. ${ok.length<3?ok.join(", ")+" 쪽이에요.":""}`:"여섯 목소리의 보통 범위 밖이에요."}</p>`; },
       r:`말할 때 높이는 어른 남자가 100~150Hz쯤, 어른 여자가 200Hz쯤, 아이가 300Hz쯤이에요.`,
       hud:S=>{ const f=K.hz(S.pm); return [["높이",`${K.note(f)} · ${Math.round(f)}Hz`,1],["낼 수 있는 목소리",VT.filter(v=>S.pm>=v[1]&&S.pm<=v[2]).length+"가지",1]]; },
       scene:S=>{ const B=[...VT.map(([n,lo,hi],i)=>({id:"vt"+i,x:XM(lo),y:-115+i*46,z:0,w:XM(hi)-XM(lo),d:36,h:S.pm>=lo&&S.pm<=hi?24:12,tone:S.pm>=lo&&S.pm<=hi?"acc":"",grow:1})),{id:"cu",x:XM(S.pm)-2,y:-130,z:0,w:4,d:290,h:44,tone:"sun thin"}];
         return {B,L:[...VT.map(([n,,hi],i)=>({id:"vn"+i,x:i%2?XM(hi)+30:-215,y:-97+i*46,z:0,dy:0,text:n,tone:"mute"})),{id:"cn",x:XM(S.pm),y:-130,z:44,dy:-26,text:K.note(K.hz(S.pm)),tone:"sun"}],V:[[-300,-150,0],[250,150,60]]}; }},
      {n:"노래하기",k:"직접 해보기",h:"말할 때와 노래할 때는 달라요",legend:"음높이의 흔들림과 소리의 세기는 설명을 위한 예시예요.",
       b:`<p>말할 때는 높이가 계속 변해요. 노래는 한 음을 곧게 끌고 잔잔히 떨기도 해요(<b>비브라토</b>).</p>`,
       c:S=>ctl(picks("방식","sty",ST,S.sty)+picks("성악 훈련","tr",["안 함","함"],S.tr)+playBtn("sing","소리 듣기",16))+`<p>${["높이가 계속 달라져요.","한 높이에 머물러 안정돼요.","1초에 5~6번쯤 오르내려요."][S.sty]}${S.tr?" 3kHz 근처가 커져 또렷해요.":""}</p>`,
       r:`성악가는 몸 전체로 소리를 만들어요.`,
       hud:S=>[["방식",ST[S.sty],1],["음높이",["계속 변해요","일정해요","잔잔히 떨려요"][S.sty],0],["3kHz 근처",S.tr?"봉우리 있음":"없음",1]],
       scene:S=>{ const a=sing(220,S.tr).slice(0,20), mx=Math.max(...a), B=a.map((v,i)=>({id:"sp"+i,x:-215+i*21,y:-10,z:0,w:16,d:40,h:Math.max(2,v/mx*100),tone:Math.abs(220*(i+1)-3000)<250&&S.tr?"sun":"acc",grow:1}));
         return {B:[K.board(110,0,-170),...B],W:[K.curve(u=>cents(S,u*1.5)/150,{z:55,amp:40,y:-159,n:300,tone:"acc"})],L:[{id:"g1",x:-100,y:-165,z:112,dy:-26,text:"음높이의 변화(1.5초)",tone:"mute"},{id:"g2",x:-100,y:30,z:0,dy:30,text:"소리의 성분(막대 하나가 배음 하나)",tone:"mute"}],V:[[-240,-180,0],[240,40,120]]}; }},
      {n:"목 아끼기",k:"직접 해보기",h:"성대를 다치지 않게 써요",legend:"성대의 부담 점수는 설명을 위한 예시예요.",
       b:`<p>성대는 하루에 수만 번 부딪히며 떠는 작은 근육이에요. 어떤 습관은 성대를 <b>붓게</b> 하고, 어떤 습관은 쉬게 해 줘요.</p>`,
       c:S=>ctl(picks("습관","hb",HB.map(h=>h[0]),S.hb))+`<p>${HB[S.hb][2]} 쉰 목소리가 오래 가면 어른과 병원에 가요.</p>`,
       r:`크게 외친 날은 목이 쉬기 쉬워요. 조용히 쉬는 날을 두면 대개 가라앉아요.`,
       hud:S=>[["습관",HB[S.hb][0],1],["성대 부담",HB[S.hb][1]+" / 10",1]],
       scene:S=>{ const s=HB[S.hb][1], B=[...cords({t:0},{A:s>5?4:14,len:110,w:70+s*2.5,th:20+s*2,tone:s>5?"bad":s>2?"sun":"acc"}),part("bar","bs",200,0,{w:50,d:50,h:Math.max(4,s*12),m:s>5?"bad":s>2?"sun":"green",grow:1})];
         return {B,L:[{id:"c1",x:-100,y:-40,z:30,dy:-36,text:s>5?"붓고 거칠어요":s>2?"조금 부담돼요":"촉촉하고 편안해요",tone:s>5?"bad":s>2?"sun":"ok"},above(B[3],`부담 ${s}`,{tone:s>5?"bad":"mute"})],V:[[-240,-140,0],[240,140,90]]}; }}
    ]};
  o.hud=S=>o.steps[S.step].hud(S); return o;
})();

/* ═════════ 피아노 속 구조 ═════════ */
const PIANO_=(()=>{
  const K=ART.music3Kit, TAU=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fk=n=>27.5*2**((n-1)/12), LA4=33, ilen=n=>LA4*440/fk(n), lenTxt=v=>v>=100?(v/100).toFixed(1)+"m":v.toFixed(1)+"cm", hgt=v=>22*Math.log2(v/3)+10;
  const tone=(f,v=.13,len=1.5)=>{ for(let k=1;k<=4;k++) K.ping(f*k*(1+.0004*k*k),0,v/k**1.3,Math.max(.3,len-k*.2),f*k); };
  const A0=528, mu=L=>(A0/L)**2;
  const PD=["안 밟음","오른쪽","왼쪽"], PT=["손을 떼면 댐퍼가 줄을 눌러 소리가 끊겨요.","오른쪽 페달은 모든 댐퍼를 들어요. 손을 떼도 줄이 울려요.","왼쪽 페달은 해머를 줄에 가깝게 해서 작고 부드러워요."];
  const dec=S=>seq(10,i=>{ const t=i*.5; return (S.pd===2?.6:1)*(t<=1||S.pd===1?Math.exp(-t/3):Math.exp(-1/3)*Math.exp(-(t-1)/.12)); });
  const key=(S,o)=>part("music3Key","k",0,0,{w:300,d:40,h:120,...o});
  const strings3=n=>Array.from({length:3},(_,i)=>({id:"s"+i,x:-220,y:-50+i*40,z:0,w:420,d:8,h:8,tone:i<n?"acc":"ghost"}));
  const o={id:"piano",title:"피아노 속 구조",sub:"건반에서 해머, 줄, 울림판까지 한 음이 소리가 되는 길을 따라가요.",legend:EX,real:"실제로는",key:"피아노 건반 해머 줄 페달 울림판 댐퍼 조율 습도",
    init:()=>({step:0,t:0,pt:0,kp:0,nk:49,ln:200,ns:2,cn:0,pd:0,rl:0,sbd:1,hu:50}), enter:S=>{ K.hush(); S.t=0; S.pt=0; },
    acts:{wave:(S,dt)=>{ S.t+=dt; },
      tone:(S,dt)=>K.once(S,dt,()=>tone(S.step===1?clamp(fk(S.nk),27.5,2000):261.6)),
      hum:(S,dt)=>{ S.t+=dt; const f=261.6, d=S.cn/1200, a=[[f,.07],[f*2**d,.07],[f*2**-d,.07]].slice(0,S.ns+1); K.hold(a); },
      ped:(S,dt)=>K.once(S,dt,()=>tone(261.6,.12*(S.pd===2?.6:1),S.pd===1?1.5:.6)),
      board:(S,dt)=>{ S.t+=dt; return K.once(S,dt,()=>tone(261.6,S.sbd?.13:.02,1.4)); },
      tune:(S,dt)=>{ S.t+=dt; K.hold([[440,.06],[440*2**(((S.hu-50)*.6)/1200),.06]]); }},
    goals:[["건반에서 해머까지",0],["줄 길이와 음높이",1],["굵은 줄과 가는 줄",2],["한 음에 세 줄",3],["페달이 하는 일",4],["울림판의 역할",5],["조율이 틀어지는 까닭",6]],
    steps:[
      {n:"건반과 해머",k:"직접 해보기",h:"건반은 해머를 던지는 지렛대예요",legend:"건반 단면은 원리를 보여 주는 단순한 그림이에요.",
       b:`<p>건반을 누르면 지렛대가 해머를 들어 올려요. 해머는 줄을 <b>한 번 때리고 바로 튕겨 나와서</b> 줄이 마음껏 울리게 해 줘요.</p>`,
       c:S=>ctl(range("건반 누르기","kp",S.kp,0,100,1,S.kp+"%","올라와 있음","끝까지")+playBtn("tone","소리 듣기",16))+`<p>${S.kp<5?"건반이 올라와 있어요. 해머는 줄에서 멀어요.":S.kp<80?"해머가 올라가고, 댐퍼도 줄에서 떨어져요.":"해머가 줄을 치고 튕겨 돌아와, 줄이 자유롭게 떨어요."}</p>`,
       r:`실제 건반 하나에는 부품이 수십 개 달려 있어요. 같은 건반을 빠르게 거듭 칠 수 있게 해머를 되돌리는 장치도 있어요.`,
       hud:S=>{ const k=S.kp/100; return [["건반",S.kp+"%",1],["해머",k>=.8?"줄을 침":"올라가는 중",1],["댐퍼",k<.1?"줄을 눌러요":"들렸어요",0]]; },
       scene:S=>{ const k=S.kp/100, ham=k<=.8?k/.8:1-(k-.8)/.2*.25; return {B:[key(S,{kp:k,ham,dmp:clamp(k*1.6,0,1),vb:k>=.8?4:0})],L:[{id:"t",x:0,y:0,z:130,dy:-10,text:`건반 ${S.kp}% 눌림`,tone:"sun"}],V:[[-150,0,0],[150,0,130]]}; }},
      {n:"줄 길이",k:"직접 해보기",h:"높은 음일수록 짧은 줄이에요",legend:"A4의 줄을 33cm로 놓고 같은 굵기, 같은 팽팽함이라고 보고 계산한 예시예요. 막대 높이는 길이가 두 배 커질 때마다 일정하게 커져요.",
       b:`<p>굵기와 팽팽함이 같다면 진동수는 길이에 거꾸로예요. 한 옥타브 올라가면 줄은 <b>반으로</b> 짧아져요.</p>`,
       c:S=>{ const f=fk(S.nk); return ctl(range("건반 번호","nk",S.nk,1,88,1,`${S.nk}번 · ${K.note(f)}`,"가장 낮은 음","가장 높은 음")+playBtn("tone","소리 듣기",16))+`<p>${f.toFixed(1)}Hz는 440Hz의 ${(f/440).toFixed(2)}배라, 줄은 33cm의 ${(440/f).toFixed(2)}배인 <b>${lenTxt(ilen(S.nk))}</b>예요.</p>`; },
       r:`큰 그랜드 피아노도 전체 길이가 3m 안팎이라, 낮은 줄은 길이 대신 무게를 늘려 맞춰요.`,
       hud:S=>[["건반",S.nk+"번",1],["진동수",fk(S.nk).toFixed(1)+"Hz",1],["줄 길이(예시)",lenTxt(ilen(S.nk)),0]],
       scene:S=>{ const B=seq(8,i=>{ const n=1+i*12; return {id:"ab"+i,x:-215+i*48,y:-20,z:0,w:36,d:40,h:hgt(ilen(n)),tone:"",top:K.note(fk(n)),ts:13,grow:1}; }), s={id:"sel",x:215,y:-20,z:0,w:44,d:40,h:hgt(ilen(S.nk)),tone:"acc",grow:1};
         return {B:[...B,s],L:[above(s,lenTxt(ilen(S.nk)),{tone:"sun"})],V:[[-240,-60,0],[240,20,190]]}; }},
      {n:"굵은 줄",k:"직접 해보기",h:"짧아진 만큼 줄을 무겁게 해요",legend:"가장 낮은 라(A0)의 이상적인 길이 5.3m를 기준으로, 팽팽함이 같다고 보고 계산했어요.",
       b:`<p>진동수는 길이에 거꾸로, 줄 무게의 제곱근에 거꾸로예요. 줄을 짧게 하고 같은 음을 내려면 <b>제곱만큼 무겁게</b> 해야 해요.</p>`,
       c:S=>ctl(range("낮은 라의 줄 길이","ln",S.ln,100,500,10,lenTxt(S.ln),"짧게","길게"))+`<p>5.3m보다 ${(A0/S.ln).toFixed(1)}배 짧으니 길이당 무게가 <b>${mu(S.ln).toFixed(1)}배</b>여야 해요. 그래서 구리선을 감아요.</p>`,
       r:`구리선을 감으면 굵어지는 것보다 무게가 더 늘고, 너무 뻣뻣해지지도 않아요.`,
       hud:S=>[["줄 길이",lenTxt(S.ln),1],["필요한 무게",mu(S.ln).toFixed(1)+"배",1],["이상적 길이","5.3m",0]],
       scene:S=>{ const th=6+Math.sqrt(mu(S.ln))*3.5, w=S.ln/A0*430, B=[{id:"i0",x:-220,y:-90,z:0,w:430,d:8,h:8,tone:"ghost"},{id:"r0",x:-220,y:-10,z:0,w,d:th,h:th,tone:"sun"}];
         for(let i=0;i<Math.min(40,w/8);i++) B.push({id:"cw"+i,x:-216+i*8,y:-11,z:-1,w:3,d:th+2,h:th+2,tone:"bad thin"});
         return {B,L:[{id:"l0",x:-220,y:-86,z:8,dy:-26,text:"이상적인 길이 5.3m",tone:"mute"},{id:"l1",x:-220+w/2,y:-10+th/2,z:th,dy:-30,text:`실제 ${lenTxt(S.ln)} · 무게 ${mu(S.ln).toFixed(1)}배`,tone:"sun"}],V:[[-240,-110,0],[220,40,30]]}; }},
      {n:"세 줄",k:"직접 해보기",h:"한 음에 줄이 세 개예요",legend:"소리의 세기는 줄이 서로 겹치지 않는다고 보고 어림한 값이에요.",
       b:`<p>가운데부터 높은 쪽 건반은 줄을 <b>셋씩</b> 때려요. 줄이 많을수록 소리가 커요.</p>`,
       c:S=>{ const f=261.6, bt=f*(2**(S.cn/1200)-1), n=S.ns+1; return ctl(picks("함께 울리는 줄","ns",["1개","2개","3개"],S.ns)+range("어긋남","cn",S.cn,0,8,1,S.cn+"센트","","")+playBtn("hum","소리 듣기",16))+`<p>세기는 한 줄의 <b>${n}배</b>예요.${n>1&&S.cn?` 맥놀이가 1초에 ${bt.toFixed(1)}번 나요.`:""}</p>`; },
       r:`조금 어긋나면 소리가 두 단계로 사라져요.`,
       hud:S=>[["줄",S.ns+1+"개",1],["세기",S.ns+1+"배",1],["어긋남",S.cn+"센트",0]],
       scene:S=>{ const bt=261.6*(2**(S.cn/1200)-1), d=[0,bt,-bt].slice(0,S.ns+1), sg=u=>d.reduce((s,b)=>s+Math.sin(TAU*(40+b)*u),0)/(S.ns+1);
         return {B:[K.board(110,0,-130),...strings3(S.ns+1)],W:[K.curve(sg,{z:55,amp:45,y:-119,n:600})],L:[{id:"sl",x:-210,y:-50,z:8,dy:-26,text:"해머가 세 줄을 함께 쳐요",tone:"mute"}],V:[[-240,-140,0],[220,70,0]]}; }},
      {n:"페달",k:"직접 해보기",h:"오른쪽 페달은 소리를 이어 줘요",legend:"소리가 줄어드는 모습은 설명을 위한 예시예요. 한 칸이 0.5초예요.",
       b:`<p>줄을 누르던 <b>댐퍼</b>를 페달이 들어 올려요. 가장 많이 쓰는 건 오른쪽 페달이에요.</p>`,
       c:S=>ctl(picks("페달","pd",PD,S.pd)+picks("건반","rl",["누름","손 뗌"],S.rl)+playBtn("ped","소리 듣기",16))+`<p>${PT[S.pd]}</p>`,
       r:`가운데 페달은 피아노마다 달라요.`,
       hud:S=>[["페달",PD[S.pd],1],["댐퍼",S.rl&&S.pd!==1?"줄을 눌러요":"들려 있어요",1]],
       scene:S=>{ const up=!S.rl||S.pd===1, B=chart(dec(S),{y:70,sp:44,w:32,d:40,unit:80,id:"dc",tone:i=>i<2?"sun":"acc",lag:12}); return {B:[key(S,{kp:S.rl?0:.9,ham:S.rl?0:.9,dmp:up?1:0,vb:up?3:0,pdl:S.pd===1?1:0}),...B.map(b=>({...b,x:b.x+40,y:90}))],L:[{id:"dl",x:40,y:90,z:0,dy:34,text:"소리가 줄어드는 모습 (처음 1초는 건반을 눌러요)",tone:"mute"}],V:[[-150,-30,0],[260,120,130]]}; }},
      {n:"울림판",k:"직접 해보기",h:"줄 소리를 크게 키우는 나무판",legend:"소리 크기는 설명을 위한 예시예요.",auto:["wave",16],
       b:`<p>줄은 너무 가늘어서 공기를 거의 못 밀어요. 떨림이 <b>다리</b>를 거쳐 넓은 <b>울림판</b>에 전해지면, 큰 판이 많은 공기를 밀어 소리가 커져요.</p>`,
       c:S=>ctl(picks("소리 내는 부분","sbd",["줄만","줄 + 울림판"],S.sbd)+GAP+playBtn("board","소리 듣기",16))+`<p>${S.sbd?"울림판이 줄과 함께 떨며 소리를 크게 키워요.":"줄만 울리면 소리가 아주 작아요."}</p>`,
       r:`울림판 뒷면의 갈비뼈 같은 받침 살이, 얇은 판이 줄의 힘을 견디게 해 줘요.`,
       hud:S=>[["울림판",S.sbd?"있음":"없음",1],["소리 크기",S.sbd?"큼":"아주 작음",1]],
       scene:S=>{ const b=[0,1].map(i=>({id:"lb"+i,x:-60+i*120,y:70,z:0,w:70,d:50,h:i?120:10,tone:i===S.sbd?"acc":"",grow:1})); return {B:[key(S,{kp:.9,ham:.85,dmp:1,vb:4,sb:S.sbd?5*Math.sin(S.t*9):0}),...b],L:[above(b[0],"줄만",{tone:"mute"}),above(b[1],"줄 + 울림판",{tone:"sun"})],V:[[-150,-20,0],[150,110,130]]}; }},
      {n:"조율이 틀어짐",k:"직접 해보기",h:"습한 날과 마른 날은 음이 달라요",legend:"습도에 따른 음의 변화는 설명을 위한 예시값이에요.",
       b:`<p>큰 그랜드 피아노는 줄이 틀을 당기는 힘이 20톤 안팎이라고 해요. 나무판은 습도에 따라 부풀고 줄어서 음이 조금씩 변해요.</p>`,
       c:S=>{ const c=(S.hu-50)*.6, bt=440*(2**(c/1200)-1); return ctl(range("방 안의 습도","hu",S.hu,30,80,1,S.hu+"%","건조","습함")+playBtn("tune","기준음과 함께",16))+`<p>${Math.abs(c)<.5?"기준과 거의 같아요.":`음이 ${Math.abs(c).toFixed(0)}센트 ${c>0?"올라갔어요":"내려갔어요"}.`} 맥놀이가 1초에 <b>${Math.abs(bt).toFixed(1)}번</b> 나요.</p>`; },
       r:`그래서 피아노는 습도가 일정한 곳에 두고, 한 해에 한두 번쯤 조율사가 줄을 다시 맞춰요.`,
       hud:S=>{ const c=(S.hu-50)*.6; return [["습도",S.hu+"%",1],["음의 변화",(c>0?"+":"")+c.toFixed(0)+"센트",1],["맥놀이",Math.abs(440*(2**(c/1200)-1)).toFixed(1)+"번/초",0]]; },
       scene:S=>{ const c=(S.hu-50)*.6; return {B:[key(S,{kp:0,sb:(S.hu-50)/6,vb:0}),{id:"gb",x:-160,y:70,z:0,w:320,d:30,h:8,tone:"dark"},{id:"gm",x:c*5-8,y:70,z:8,w:16,d:30,h:24,tone:Math.abs(c)>9?"bad":"acc"}],L:[{id:"g0",x:0,y:70,z:0,dy:36,text:"기준",tone:"mute"},{id:"g1",x:c*5,y:70,z:32,dy:-24,text:`${c>0?"+":""}${c.toFixed(0)}센트`,tone:"sun"}],V:[[-170,-30,0],[170,120,130]]}; }}
    ]};
  o.hud=S=>o.steps[S.step].hud(S); return o;
})();

/* ═════════ 소리를 만드는 기계 ═════════ */
const SYNTH=(()=>{
  const K=ART.music3Kit, TAU=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), F=220;
  const WN=["사인파","삼각파","네모파","톱니파"], WT=["배음이 없는 맑은 소리예요.","홀수 배음이 아주 약해요. 부드러운 피리 같아요.","홀수 배음이 1/k로 줄어요. 속이 빈 듯해요.","모든 배음이 1/k로 줄어요. 밝고 지글거려요."];
  const amp=(w,k)=>w===0?(k===1?1:0):w===1?(k%2?(((k-1)/2)%2?-1:1)/(k*k):0):w===2?(k%2?1/k:0):1/k;
  const gain=(f,fc)=>1/Math.sqrt(1+(f/fc)**4);
  const wave=(w,u,fc=1e9,nh=40)=>{ let s=0; for(let k=1;k<=nh;k++){ const a=amp(w,k); if(a) s+=a*gain(k*F,fc)*Math.sin(TAU*k*u); } return s; };
  const peak=(w,fc,nh=40)=>{ let m=1e-6; for(let i=0;i<120;i++) m=Math.max(m,Math.abs(wave(w,i/120,fc,nh))); return m; };
  const hold=.5, tA=S=>S.A/1000, T=S=>(S.A+S.D+S.R)/1000+hold;
  const env=(S,t)=>{ const a=tA(S), d=S.D/1000, s=S.Su/100, r=S.R/1000; if(t<a) return t/a; if(t<a+d) return 1-(1-s)*(t-a)/d; if(t<a+d+hold) return s; return Math.max(0,s*(1-(t-a-d-hold)/r)); };
  const cents=(S,t)=>S.ld*Math.sin(TAU*S.lr*t);
  const FL=[{},{env:1},{filt:1},{mix:1},{vib:1},{env:1},{env:1,filt:1,mix:1,vib:1}];
  const PR=[["맑은 종",[0,0,7,8000,5,800,0,600,0,0]],["부드러운 패드",[3,3,12,1200,600,300,80,900,4.5,15]],["톡 튀는 베이스",[2,3,0,500,5,150,40,120,0,0]],["빛나는 리드",[3,2,8,5000,20,200,70,300,5.5,30]]], PN=["맑은 종","패드","베이스","리드"], KEYS=[["도",60],["레",62],["미",64],["파",65],["솔",67],["라",69],["시",71],["높은 도",72]];
  const render=(S,t)=>{ const fl=FL[S.step], f0=(S.step===5?K.hz(KEYS[S.kn][1]):F)*(fl.vib?2**(cents(S,t)/1200):1), fc=fl.filt?S.cu:1e9, e=fl.env?env(S,t):1, out=[];
    const osc=(w,f,v)=>{ const L=[]; for(let k=1;k<=16;k++){ const a=amp(w,k)*gain(k*f,fc); if(a) L.push([k*f,a]); } const s=L.reduce((x,y)=>x+Math.abs(y[1]),0)||1; L.forEach(([q,a])=>out.push([q,.11*v*e*a/s])); };
    osc(S.wv,f0,fl.mix?.5:1); if(fl.mix) osc(S.w2,f0*2**(S.dt/1200),.5); return out; };
  const spec=(S,n,fc)=>Array.from({length:n},(_,i)=>Math.abs(amp(S.wv,i+1))*gain(F*(i+1),fc));
  const bars=a=>a.map((v,i)=>({id:"hb"+i,x:-215+i*38,y:-10,z:0,w:30,d:20,h:Math.max(2,v*110),tone:i?"acc":"sun",top:String(i+1),ts:14,grow:1}));
  const setP=i=>S=>{ [S.wv,S.w2,S.dt,S.cu,S.A,S.D,S.Su,S.R,S.lr,S.ld]=PR[i][1]; S.pr=i; };
  const EP=[["올라가기 A","A",5,1000,5,"ms"],["내려오기 D","D",5,1000,5,"ms"],["머무는 크기 S","Su",0,100,5,"%"],["사라지기 R","R",10,2000,10,"ms"]], EL=["A","D","S","R"];
  const o={id:"synth",title:"소리를 만드는 기계",sub:"기본 파형에서 출발해, 소리의 크기·거르개·섞기·떨림을 하나씩 더하며 내 소리를 만들어요.",legend:SIM,real:"실제로는",key:"신디사이저 파형 ADSR 거르개 필터 LFO 비브라토 발진기 건반 MIDI 사인파 톱니파",
    init:()=>({step:0,t:0,nt:0,wv:3,w2:2,dt:7,cu:1500,A:60,D:300,Su:60,R:400,ep:0,lr:5,ld:40,kn:0,pr:-1}), enter:S=>{ K.hush(); S.t=0; S.nt=0; S._p=null; },
    acts:{wave:(S,dt)=>{ S.t+=dt; },
      syn:(S,dt)=>{ S.t+=dt; if(S._p!==playing){ S._p=playing; S.nt=0; } S.nt+=dt; const L=render(S,S.nt); K.hold(L.length?L:[[F,0]]); if(FL[S.step].env&&S.nt>T(S)){ K.hold([[F,0]]); return false; } },
      p0:setP(0), p1:setP(1), p2:setP(2), p3:setP(3)},
    goals:[["기본 파형 네 가지",0],["소리가 변하는 모양 ADSR",1],["거르개로 깎기",2],["두 소리 섞기",3],["떨림 주기 LFO",4],["건반이 소리가 되기까지",5],["나만의 소리 만들기",6]],
    steps:[
      {n:"기본 파형",k:"직접 해보기",h:"파형 네 가지가 소리의 재료예요",legend:SIM,
       b:`<p>신디사이저는 가장 단순한 파형 네 가지에서 출발해요. 파형마다 섞인 <b>배음</b>이 달라서 소리 빛깔이 달라요.</p>`,
       c:S=>ctl(picks("파형","wv",WN,S.wv)+GAP+playBtn("syn","소리 듣기",16))+`<p><b>${WN[S.wv]}</b>: ${WT[S.wv]} 세기 10% 넘는 배음은 <b>${spec(S,40,1e9).filter(v=>v>=.1).length}개</b>예요.</p>`,
       r:`네모파와 톱니파는 배음이 많아서, 거르개로 깎아 내기 좋은 ‘재료’로 많이 써요.`,
       hud:S=>[["파형",WN[S.wv],1],["또렷한 배음",spec(S,40,1e9).filter(v=>v>=.1).length+"개",1],["진동수",F+"Hz",0]],
       scene:S=>{ const pk=peak(S.wv,1e9); return {B:[K.board(130,0,-150),...bars(spec(S,12,1e9))],W:[K.curve(u=>wave(S.wv,u*2)/pk,{z:65,amp:50,y:-139,n:600})],L:[{id:"g1",x:-100,y:-145,z:132,dy:-26,text:"파형 (두 번 떨기)",tone:"mute"},{id:"g2",x:200,y:40,z:0,dy:35,text:"숫자 = 몇 배 떨림",tone:"mute"}],V:[[-240,-160,0],[240,50,140]]}; }},
      {n:"크기의 모양",k:"직접 해보기",h:"소리가 커지고 사라지는 모양이에요",legend:SIM,
       b:`<p>소리가 커지고 사라지는 변화를 <b>ADSR</b> 네 부분으로 나눠요. 피아노는 A가 짧아요.</p>`,
       c:S=>{ const [nm,key,lo,hi,st,u]=EP[S.ep]; return ctl(picks("고칠 부분","ep",EL,S.ep)+range(nm,key,S[key],lo,hi,st,S[key]+u,"","")+playBtn("syn","건반 누르기",16))+`<p>손을 떼면 R이 시작돼요. 전체 <b>${T(S).toFixed(2)}초</b>예요.</p>`; },
       r:`북은 S가 0에 가까워요.`,
       hud:S=>[["올라가기",S.A+"ms",S.ep===0?1:0],["내려오기",S.D+"ms",S.ep===1?1:0],["머무는 크기",S.Su+"%",S.ep===2?1:0],["사라지기",S.R+"ms",S.ep===3?1:0]],
       scene:S=>{ const t=T(S), X=q=>-222+444*q/t, a=tA(S), d=S.D/1000, B=[K.board(130,0,-150),{id:"cu",x:X(Math.min(S.nt,t))-2,y:-148,z:0,w:4,d:6,h:130,tone:"sun thin"}];
         return {B,W:[K.curve(u=>env(S,u*t),{z:15,amp:100,y:-139,n:300})],L:[a/2,a+d/2,a+d+hold/2,a+d+hold+S.R/2000].reduce((r,q)=>{ r.push(Math.max(X(q),r.length?r[r.length-1]+92:-222)); return r; },[]).map((x,i)=>({n:"ADSR"[i],x})).map(({n,x})=>({id:"ad"+n,x,y:-145,z:132,dy:"AS".includes(n)?-24:-80,text:n,tone:["A","D","S","R"][S.ep]===n?"sun":"mute"})),V:[[-240,-160,0],[240,-100,150]]}; }},
      {n:"거르개",k:"직접 해보기",h:"높은 배음을 깎으면 어두워져요",legend:SIM,
       b:`<p>배음이 많은 소리에서 <b>높은 쪽을 깎으면</b> 어두워져요. 이 장치가 <b>거르개</b>, 깎기 시작하는 높이가 <b>컷오프</b>예요.</p>`,
       c:S=>ctl(picks("파형","wv",WN,S.wv)+range("컷오프","cu",S.cu,200,8000,100,S.cu+"Hz","어둡게","밝게")+playBtn("syn","소리 듣기",16))+`<p>${S.cu}Hz 위는 한 옥타브마다 4분의 1로 줄어요.</p>`,
       r:`옛 신디사이저는 이 거르개를 돌려 소리를 열고 닫았어요.`,
       hud:S=>[["컷오프",S.cu+"Hz",1],["남은 배음",spec(S,40,S.cu).filter(v=>v>=.1).length+"개",1],["파형",WN[S.wv],0]],
       scene:S=>{ const a=spec(S,24,S.cu), o=spec(S,24,1e9), pk=peak(S.wv,S.cu), xc=clamp(-215+(S.cu/F-1)*19,-215,245), B=[K.board(110,0,-150),...a.map((v,i)=>({id:"fb"+i,x:-215+i*19,y:-10,z:0,w:15,d:44,h:Math.max(2,v*100),tone:"acc",grow:1})),...o.map((v,i)=>({id:"ob"+i,x:-215+i*19,y:-10,z:0,w:15,d:44,h:Math.max(2,v*100),tone:"ghost"})),{id:"cl",x:xc,y:-14,z:0,w:3,d:52,h:120,tone:"bad thin"}];
         return {B,W:[K.curve(u=>wave(S.wv,u*2,S.cu)/pk,{z:55,amp:42,y:-139,n:400})],L:[{id:"cf",x:xc,y:12,z:120,dy:-24,text:"컷오프 "+S.cu+"Hz",tone:"bad"},{id:"g2",x:-20,y:34,z:0,dy:30,text:"점선은 깎기 전, 막대는 깎은 뒤의 배음",tone:"mute"}],V:[[-240,-160,0],[260,50,130]]}; }},
      {n:"섞기",k:"직접 해보기",h:"두 소리를 겹치면 두꺼워져요",legend:"어긋남을 눈에 보이도록 크게 키워서 그렸어요. 소리의 계산은 실제 값이에요.",
       b:`<p>발진기 두 개를 겹치면 소리가 두꺼워져요. 하나를 아주 조금 어긋나게 맞추면 <b>맥놀이</b>가 생겨 소리가 살아 움직여요.</p>`,
       c:S=>{ const bt=F*(2**(S.dt/1200)-1); return ctl(picks("두 번째 파형","w2",WN,S.w2)+range("두 번째를 높이기","dt",S.dt,0,30,1,S.dt+"센트","같음","30센트")+playBtn("syn","소리 듣기",16))+`<p>${S.dt?`맥놀이가 1초에 <b>${bt.toFixed(1)}번</b> 나요.`:"진동수가 같아서 맥놀이가 없어요."}</p>`; },
       r:`두 발진기를 일부러 어긋나게 맞추는 건 신디사이저 소리를 풍성하게 하는 흔한 방법이에요.`,
       hud:S=>[["첫째",WN[S.wv],0],["둘째",WN[S.w2],1],["맥놀이",(F*(2**(S.dt/1200)-1)).toFixed(1)+"번/초",1]],
       scene:S=>{ const p1=peak(S.wv,1e9,10), p2=peak(S.w2,1e9,10), f1=u=>wave(S.wv,u*8,1e9,10)/p1, f2=u=>wave(S.w2,u*8+u*S.dt/15,1e9,10)/p2;
         return {B:[K.board(190,0,-150)],W:[K.curve(f1,{z:155,amp:22,y:-139,n:480}),K.curve(f2,{z:105,amp:22,y:-139,n:480,tone:"sun"}),K.curve(u=>(f1(u)+f2(u))/2,{z:42,amp:30,y:-139,n:480,tone:"solid"})],L:[{id:"o1",x:-215,y:-140,z:175,dy:-20,text:"첫째",tone:"mute"},{id:"o2",x:-215,y:-140,z:125,dy:-20,text:"둘째",tone:"sun"},{id:"o3",x:-215,y:-140,z:70,dy:-20,text:"합친 소리",tone:"ok"}],V:[[-240,-160,0],[240,0,200]]}; }},
      {n:"떨림 주기",k:"직접 해보기",h:"음높이를 흔들면 비브라토예요",legend:SIM,auto:["wave",16],
       b:`<p>음높이를 일정하게 흔드는 장치가 <b>LFO</b>예요. 목소리의 비브라토와 닮았어요.</p>`,
       c:S=>ctl(range("빠르기","lr",S.lr,0,10,.5,S.lr+"번/초","멈춤","빠르게")+range("폭","ld",S.ld,0,100,5,"±"+S.ld+"센트","없음","반음")+playBtn("syn","소리 듣기",16))+`<p>${S.lr&&S.ld?`1초에 <b>${S.lr}번</b>, 위아래로 ${S.ld}센트예요.`:"빠르기나 폭이 0이라 음높이가 그대로예요."}</p>`,
       r:`너무 빠르면 떨림이 아니라 다른 소리처럼 들려요.`,
       hud:S=>[["빠르기",S.lr+"번/초",1],["폭","±"+S.ld+"센트",1],["진동수",`${Math.round(F*2**(-S.ld/1200))}~${Math.round(F*2**(S.ld/1200))}Hz`,0]],
       scene:S=>{ const ph=S.t%1; return {B:[K.board(110,0,-150),{id:"pt",x:-222+444*ph-4,y:-148,z:0,w:8,d:6,h:110,tone:"sun thin"}],W:[K.curve(u=>S.ld*Math.sin(TAU*S.lr*u)/100,{z:55,amp:46,y:-139,n:300})],L:[{id:"g1",x:-100,y:-145,z:112,dy:-24,text:"음높이의 변화 (1초)",tone:"mute"}],V:[[-240,-160,0],[240,-100,130]]}; }},
      {n:"건반과 소리",k:"직접 해보기",h:"건반을 누르면 번호가 소리가 돼요",legend:SIM,
       b:`<p>건반을 누르면 <b>음 번호</b>가 만들어지고 진동수로 바뀌어요. 발진기가 소리를 만들면 거르개, 크기 조절을 거쳐 스피커로 가요.</p>`,
       c:S=>{ const n=KEYS[S.kn][1], f=K.hz(n); return ctl(picks("누를 건반","kn",KEYS.map(k=>k[0]),S.kn)+GAP+playBtn("syn","건반 누르기",16))+`<p>번호 ${n} → 440 × 2<sup>(${n}−69)/12</sup> = <b>${f.toFixed(1)}Hz</b>예요. 번호가 1 커지면 반음이 올라가요.</p>`; },
       r:`음 번호를 주고받는 규칙이 MIDI예요. 건반, 컴퓨터, 소리 기계가 같은 번호로 이야기해요.`,
       hud:S=>[["음 번호",KEYS[S.kn][1],1],["진동수",K.hz(KEYS[S.kn][1]).toFixed(1)+"Hz",1],["음",K.note(K.hz(KEYS[S.kn][1])),0]],
       scene:S=>{ const n=KEYS[S.kn][1], f=K.hz(n), kb={id:"kb",x:-373,y:-30,z:0,w:96,d:60,h:14}, keys=KEYS.map((k,i)=>({id:"kk"+i,x:-373+i*12,y:-30,z:0,w:11,d:60,h:i===S.kn?8:14,tone:i===S.kn?"acc":"",hit:["kn",i]})),
           nb=part("pack","nb",-195,0,{w:66,d:50,h:40,m:"sun",text:String(n),fs:22}), os=part("chip","os",-65,0,{icon:"loop",w:80,d:80,h:30}), fl=part("hub","fl",65,0,{icon:"split",w:84,d:76,h:30}), ev=part("chip","ev",195,0,{icon:"bolt",w:80,d:80,h:30}), sp=part("monitor","sp",330,0,{icon:"play",w:110,d:50,h:90});
         return {B:[...keys,nb,os,fl,ev,sp],L:[under(nb,"음 번호",{tone:"sun"}),above(os,Math.round(f)+"Hz 만들기",{tone:"mute"}),under(fl,"거르개",{tone:"mute"}),above(ev,"크기 조절",{tone:"mute"}),under(sp,"스피커",{tone:"mute"}),{id:"kl",x:-325,y:0,z:14,dy:-32,text:"건반",tone:"sun"}],W:[{...link(kb,nb),flow:go2(1.2,"sun",2)},...[[nb,os],[os,fl],[fl,ev],[ev,sp]].map(([a,b])=>({...link(a,b),flow:go2(1.2,"sun",2)}))],V:[[-380,-40,0],[390,40,100]]}; }},
      {n:"나만의 소리",k:"직접 해보기",h:"모두 합쳐 내 소리를 만들어요",legend:SIM,
       b:`<p>배운 재료를 합친 소리를 <b>패치</b>라고 해요. 파형, 섞기, 거르개, 크기, 떨림을 함께 써요.</p>`,
       c:S=>ctl(`<div class="lb">추천 소리</div><div class="picks">${PR.map((p,i)=>`<button type="button" data-act="p${i}" aria-pressed="${S.pr===i}">${PN[i]}</button>`).join("")}</div>`+range("컷오프","cu",S.cu,200,8000,100,S.cu+"Hz","","")+playBtn("syn","건반 누르기",16))+`<p>${S.pr>=0?`${WN[S.wv]}과 ${WN[S.w2]}을 섞고 ${S.cu}Hz 위를 깎아요.`:"추천 소리를 골라 보세요."}</p>`,
       r:`정답은 없어요. 귀로 확인하며 만들어요.`,
       hud:S=>[["파형",WN[S.wv]+" + "+WN[S.w2],1],["컷오프",S.cu+"Hz",1],["비브라토",S.lr&&S.ld?`${S.lr}번/초`:"없음",0]],
       scene:S=>{ const a=spec(S,24,S.cu), B=[K.board(110,0,-150),...a.map((v,i)=>({id:"pb"+i,x:-215+i*19,y:-10,z:0,w:15,d:44,h:Math.max(2,v*100),tone:"acc",grow:1}))];
         return {B,W:[K.curve(u=>env(S,u*T(S)),{z:15,amp:90,y:-139,n:300})],L:[{id:"g1",x:-100,y:-145,z:112,dy:-24,text:"크기의 모양",tone:"mute"},{id:"g2",x:-20,y:34,z:0,dy:30,text:"깎은 뒤의 배음",tone:"mute"}],V:[[-240,-160,0],[260,50,130]]}; }}
    ]};
  o.hud=S=>o.steps[S.step].hud(S); return o;
})();
