"use strict";
/* ═════════ 4장 흐름 맞추고 안전하게 ═════════ */
{ // 새 부품: 탱크, 밸브, 압력계
  const q=v=>v.toFixed(1), cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  // 탱크: lv(0~1)만큼 액체가 차 있어요. m은 액체 색
  ART.chemplant4Tank=(w,d,h,o)=>{ const r=Math.min(w,d)/2-4, x=w/2, y=d/2, body=h-16, lh=body*cl(o.lv??.5), st=o.st||"ok", shell=st==="off"?MAT.off:MAT.steel; let s=cyl(x,y,0,r+3,6,MAT.navy);
    if(lh>1) s+=cyl(x,y,6,r,lh,MAT[o.m||"acc"]);
    s+=cyl(x,y,6+lh,r,Math.max(2,body-lh),shell,'opacity=".5"')+cyl(x,y,body+6,r*1.02,4,MAT.navy)+cyl(x,y,body+10,r*.16,8,MAT.steel);
    if(st==="bad") s+=ico("x","S",x,y,body+10,40,"#ff6b57",4.500);
    if(o.text) s+=word(o.text,"F",x,y+r,h*.4,o.fs||20,"#1c2940");
    return s; };
  // 밸브: op(0~1)만큼 열려요. kind:"relief"면 스프링이 달린 안전 밸브
  ART.chemplant4Valve=(w,d,h,o)=>{ const x=w/2, y=d/2, op=cl(o.op??1), rl=o.kind==="relief", top=24+h*.34;
    let s=cube(0,y-7,2,w*.34,14,14,MAT.steel)+cube(w*.66,y-7,2,w*.34,14,14,MAT.steel)+cube(w*.3,y-13,0,w*.4,26,24,rl?MAT.bad:o.st==="off"?MAT.off:MAT.navy)+cube(x-3,y-3,24,6,6,h*.34,MAT.steel);
    if(rl){ const z=[]; for(let i=0;i<=12;i++) z.push([x+(i%2?6:-6),y,top+i*h*.026]); s+=line(z,"#35445f",2.600)+cube(x-12,y-12,top+h*.32,24,24,6,MAT.steel);
      if(op>.05) for(let i=0;i<3;i++) s+=line([[x+16,y,top+h*.3+i*7],[x+34+i*5,y,top+h*.3+14+i*9]],LED.busy,3); }
    else { s+=cyl(x,y,top,13,h*.16,MAT[op>.05?"green":"bad"])+cyl(x,y,top+h*.16,5,5,MAT.steel);
      s+=onF(w*.3,4,w*.4,5,y+13,"#16203a",'class="k"')+(op>.02?onF(w*.3,4,w*.4*op,5,y+13,LED.ok):""); }
    return s; };
  // 압력계: v(0~1)만큼 바늘이 돌아요. red부터 빨간 구간
  ART.chemplant4Gauge=(w,d,h,o)=>{ const v=cl(o.v??0), red=cl(o.red??.8), r=h*.34, [a,b]=P(w/2,d/2,h*.64), a0=-Math.PI*.75, th=a0+v*Math.PI*1.5, t1=a0+red*Math.PI*1.5, t2=a0+Math.PI*1.5, pt=(t,k)=>[a+Math.sin(t)*r*k,b-Math.cos(t)*r*k], p1=pt(t1,.84), p2=pt(t2,.84), nd=pt(th,.74);
    let s=cyl(w/2,d/2,0,w*.22,6,MAT.steel)+cyl(w/2,d/2,6,4,h*.22,MAT.steel)+`<circle cx="${q(a+3)}" cy="${q(b+2)}" r="${q(r)}" style="fill:#24304a"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#fff"/>`;
    s+=`<path class="n" d="M${q(p1[0])} ${q(p1[1])}A${q(r*.84)} ${q(r*.84)} 0 ${t2-t1>Math.PI?1:0} 1 ${q(p2[0])} ${q(p2[1])}" style="fill:none;stroke:#e5533d;stroke-width:4"/>`;
    for(let i=0;i<=10;i++){ const t=a0+i*Math.PI*1.5/10, u=pt(t,.62), e=pt(t,.7); s+=`<path class="i" d="M${q(u[0])} ${q(u[1])}L${q(e[0])} ${q(e[1])}" style="stroke:#35445f;stroke-width:1.600"/>`; }
    return s+`<path class="i" d="M${q(a)} ${q(b)}L${q(nd[0])} ${q(nd[1])}" style="stroke:#24304a;stroke-width:3.200"/><circle cx="${q(a)}" cy="${q(b)}" r="3.500" style="fill:#24304a"/>`; };
  SIZE.chemplant4Tank=[96,96,150]; SIZE.chemplant4Valve=[90,50,70]; SIZE.chemplant4Gauge=[64,64,100];
}

const TUNE=(()=>{
  // 증기로 데우는 탱크: 30도를 올려야 해요. 밸브 100%면 80도까지 갈 수 있는 장치예요. 밸브는 th초 늦게 듣고, 장치는 tau초에 걸쳐 따라가요.
  const N=80, R=30, K=.8, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), IDX=seq(14,i=>i*6);
  const PL=[["둔한 장치",20,2],["빠른 장치",3,1],["반응이 늦은 장치",8,6]];
  const run=memo((kp,ki,kd,tau,th)=>{ const x=[0], u=[]; let I=0; for(let k=0;k<N;k++){ const e=R-x[k], d=k?x[k-1]-x[k]:0; let v=kp*e+ki*(I+e)+kd*d; if(v<0||v>100) v=cl(v,0,100); else I+=e; u.push(v); x.push(x[k]+(K*(k>=th?u[k-th]:0)-x[k])/tau); } return x; });
  const sum=x=>{ let k=N; while(k>=0&&Math.abs(x[k]-R)<=1.5) k--; return {over:Math.max(0,(Math.max(...x)-R)/R*100),off:R-x[N],settle:k===N?null:k+1}; };
  const ring=x=>{ const a=[]; let s=0, m=0; for(let k=1;k<=N;k++){ const e=x[k]-R, g=Math.sign(e); if(!g) continue; if(s&&g!==s){ a.push(m); m=0; } s=g; m=Math.max(m,Math.abs(e)); } a.push(m);
    if(a.length<2) return "넘치지 않고 다가가요"; if(a.length<3) return "한 번 넘치고 자리를 잡아요"; const r=a[2]/a[1]; return r<.85?`흔들림이 점점 줄어요 (${r.toFixed(2)}배씩)`:r<1.15?"같은 크기로 계속 흔들려요":"흔들림이 점점 커져요"; };
  const best=memo((tau,th)=>{ let b=1,bs=1e9; for(let i=1;i<=20;i++){ const s=sum(run(i/2,i/2*.06,0,tau,th)), sc=(s.settle===null?200:s.settle)+s.over*.5; if(sc<bs){ bs=sc; b=i/2; } } return b; });
  const st=s=>s===null?"끝까지 못 잡아요":s+"초";
  const STG=[[1,0,0,"Kp 1만 둬요"],[4,0,0,"Kp를 4로 올려요"],[4,.08,0,"Ki를 더해요"],[4,.08,4,"Kd를 더해요"]], MO=[2,5,9];
  const view=(S,x,o={})=>{ const sh=o.upto??N, vals=IDX.map(k=>k<=sh?x[k]:0), v=part("chemplant4Valve","vl",-300,0,{op:cl(1-x[Math.min(N,sh)]/R*.6,.15,1)}), t=part("chemplant4Tank","tk",-170,0,{lv:.6,m:Math.abs(x[N]-R)<=1.5?"green":x[N]>R?"bad":"acc",...(o.big||{})}),
      B=chart(vals,{x:-10,sp:22,w:18,d:60,unit:4.2,id:"a",min:1,lag:14,tone:i=>IDX[i]>sh?"off":Math.abs(vals[i]-R)<=1.5?"green":vals[i]>R?"sun":"acc"});
    return {B:[v,t,...B,...(o.B||[])],L:[under(v,"증기 밸브"),under(t,"탱크"),{id:"tg",x:-34,y:-44,z:R*4.2,dy:-4,text:"목표 30",tone:"sun"},...(o.L||[])],W:[{...link(v,t),flow:go2(1.8,"sun",2)},{p:[[-26,-44,R*4.2],[270,-44,R*4.2]],tone:"sun",over:1},...(o.W||[])],V:[[-10,0,150]]}; };
  return {id:"tuning",title:"얼마나 세게 열고 닫을까",sub:"비례, 적분, 미분. 세 값을 맞추면 빠르고 얌전해져요.",legend:SIM,key:"PID 비례 적분 미분 Kp Ki Kd 튜닝 오버슈트 정상 상태 오차",
    init:()=>({step:0,kp:2,ki:.1,kd:0,pl:0,t:0,stg:0,mo:1}),
    enter:S=>{ S.t=0; S.stg=0; S.kp=S.step===3?4:S.step===5?3:2; S.ki=S.step===3?.08:S.step===1?.1:.1; S.kd=S.step===3?3:0; },
    acts:{run:(S,dt)=>{ S.t=Math.min(N,S.t+dt*14); return S.t<N; },again:S=>{ S.t=0; },next:S=>{ S.stg=(S.stg+1)%4; }},
    goals:[["비례만 쓰면 남는 차이",0],["쌓인 차이 더하기",1],["변화 미리 보기",2],["세 값 함께 맞추기",3],["흔들림의 모양",4],["장치에 따라 달라요",5],["맞추는 순서",6]],
    hud:S=>{ const s=S.step;
      if(s===4){ const m=sum(run(MO[S.mo],.1,0,8,2)); return [["지금",Math.round(S.t)+"초",0],["넘친 폭",num1(m.over)+"%",1]]; }
      if(s===5){ const [,tau,th]=PL[S.pl], m=sum(run(S.kp,S.kp*.06,0,tau,th)); return [["장치",PL[S.pl][0],0],["자리 잡는 시간",st(m.settle),1]]; }
      if(s===6){ const g=STG[S.stg], m=sum(run(g[0],g[1],g[2],8,2)); return [["손질",S.stg+1+" / 4",0],["넘친 폭",num1(m.over)+"%",1]]; }
      const p=[[S.kp,0,0],[2,S.ki,0],[5,.15,S.kd],[S.kp,S.ki,S.kd]][s], m=sum(run(p[0],p[1],p[2],8,2)); return [["남는 차이",num1(m.off)+"도",s===0?1:0],["넘친 폭",num1(m.over)+"%",s>0?1:0],["자리 잡는 시간",st(m.settle),s===3?1:0]]; },
    steps:[
      {n:"비례",k:"직접 해보기",h:"차이가 클수록 많이 열어요",
       b:`<p>탱크 물을 30도 올려야 해요. 차이에 <b>Kp</b>를 곱한 만큼 증기 밸브를 여는 방법이 <b>비례 제어</b>예요.</p>`,
       c:S=>{ const m=sum(run(S.kp,0,0,8,2)); return ctl(range("Kp","kp",S.kp,.5,10,.5,S.kp,"약하게","세게"))+`<p>80초 뒤에도 <b>${num1(m.off)}도</b>가 모자라요. ${m.over>8?"세게 걸면 목표를 넘어 흔들려요.":"차이가 0이 되면 밸브도 닫히니 조금은 남아요."}</p>`; },
       r:`Kp를 올리면 남는 차이는 줄지만, 비례만으로는 0이 되지 않아요.`,
       scene:S=>view(S,run(S.kp,0,0,8,2))},
      {n:"적분",k:"직접 해보기",h:"쌓인 차이를 더해요",
       b:`<p>남는 차이가 오래 가면 그 차이를 <b>계속 더해서</b> 밸브를 더 열어요. 이게 <b>적분</b>이고 세기는 <b>Ki</b>예요. Kp는 2예요.</p>`,
       c:S=>{ const m=sum(run(2,S.ki,0,8,2)); return ctl(range("Ki","ki",S.ki,0,.4,.02,S.ki.toFixed(2),"없음","크게"))+`<p>남는 차이 <b>${num1(m.off)}도</b>, 넘친 폭 <b>${num1(m.over)}%</b>예요. ${S.ki===0?"적분이 없으면 차이가 남아요.":m.over>25?"너무 크면 한꺼번에 쌓여서 크게 넘쳐요.":"차이를 서서히 지워 줘요."}</p>`; },
       r:`밸브가 끝까지 열려 더 못 열 때는 쌓기를 멈춰요. 이 보호를 와인드업 방지라고 해요.`,
       scene:S=>view(S,run(2,S.ki,0,8,2))},
      {n:"미분",k:"직접 해보기",h:"변하는 빠르기를 미리 봐요",
       b:`<p>빠르게 오르는 중이면 곧 목표에 닿아요. 변하는 빠르기를 보고 미리 줄이는 게 <b>미분</b>이고 세기는 <b>Kd</b>예요. Kp 5, Ki 0.15예요.</p>`,
       c:S=>{ const m=sum(run(5,.15,S.kd,8,2)), m0=sum(run(5,.15,0,8,2)); return ctl(range("Kd","kd",S.kd,0,10,.5,S.kd,"없음","크게"))+`<p>넘친 폭은 Kd 0에서 ${num1(m0.over)}%, 지금은 <b>${num1(m.over)}%</b>예요. ${m.over<m0.over-1?"미리 밸브를 줄여서 넘침이 줄었어요.":"Kd를 올려 보세요."}</p>`; },
       r:`센서에 잡음이 있으면 미분이 떨림을 키워요. 그래서 Kd는 작게 쓰거나 안 쓰는 경우가 많아요.`,
       scene:S=>{ const c=part("chip","d",-235,-130,{text:"D",fs:30}); return view(S,run(5,.15,S.kd,8,2),{B:[c],L:[above(c,"미리 줄여요",{tone:"mute"})]}); }},
      {n:"세 값",k:"직접 해보기",h:"세 값을 함께 맞춰요",
       b:`<p>세 값을 바꿔 <b>넘침 10% 이하, 50초 안</b>을 노려 보세요.</p>`,
       c:S=>{ const m=sum(run(S.kp,S.ki,S.kd,8,2)), ok=m.settle!==null&&m.settle<=50&&m.over<=10; return ctl(range("Kp","kp",S.kp,.5,10,.5,S.kp,"약하게","세게")+range("Ki","ki",S.ki,0,.4,.02,S.ki.toFixed(2),"없음","크게")+range("Kd","kd",S.kd,0,10,.5,S.kd,"없음","크게"))+`<p>${ok?"<b>좋아요!</b> ":""}자리 잡기 <b>${st(m.settle)}</b>, 넘침 <b>${num1(m.over)}%</b>예요.</p>`; },
       scene:S=>{ const c=part("chip","pid",-235,-130,{text:"PID",fs:22}); return view(S,run(S.kp,S.ki,S.kd,8,2),{B:[c],L:[above(c,"세 값",{tone:"mute"})],W:[{p:[[-235,-130,2],[-235,-60,2],[-300,-60,2],[-300,-30,2]]}]}); }},
      {n:"모의실험",k:"직접 해보기",h:"흔들리다 멈추는 모양",auto:["run",16],
       b:`<p>세기에 따라 응답의 <b>모양</b>이 달라져요. 재생해서 막대가 자라는 걸 보세요. Ki는 0.1이에요.</p>`,
       c:S=>{ const x=run(MO[S.mo],.1,0,8,2); return ctl(picks("Kp","mo",["2 (느긋)","5 (보통)","9 (세게)"],S.mo)+GAP+playBtn("run","재생",16)+act("again","처음",1))+`<p>${S.t<N?`${Math.round(S.t)}초 지났어요.`:`<b>${ring(x)}.</b>`}</p>`; },
       r:`세게 걸수록 빨리 가지만, 어느 선을 넘으면 흔들림이 사라지지 않아요. 이 선을 안정 한계라고 해요.`,
       scene:S=>{ const c=part("clock","ck",-235,-135,{t:S.t/N}); return view(S,run(MO[S.mo],.1,0,8,2),{upto:Math.round(S.t),B:[c],L:[under(c,"시간")]}); }},
      {n:"장치 따라",k:"직접 해보기",h:"같은 값이 안 맞을 때도 있어요",
       b:`<p>장치마다 달라요. 세 장치에 같은 Kp를 써 보고, 장치마다 <b>가장 빨리 자리 잡는 Kp</b>도 찾아요. Ki는 Kp의 6%예요.</p>`,
       c:S=>{ const [,tau,th]=PL[S.pl], m=sum(run(S.kp,S.kp*.06,0,tau,th)); return ctl(picks("장치","pl",PL.map(p=>p[0]),S.pl)+range("Kp","kp",S.kp,.5,10,.5,S.kp,"약하게","세게"))+`<p>자리 잡는 시간 <b>${st(m.settle)}</b>. 이 장치는 Kp <b>${best(tau,th)}</b> 근처가 가장 빨라요.</p>`; },
       r:`반응이 늦은 장치에 세게 걸면 먼저 흔들려요. 그래서 느린 장치는 약하게 시작해요.`,
       scene:S=>{ const [nm,tau,th]=PL[S.pl]; return view(S,run(S.kp,S.kp*.06,0,tau,th),{big:[{w:120,d:120,h:190},{w:70,d:70,h:100},{}][S.pl],L:[{id:"pn",x:-300,y:-130,z:0,dy:0,text:nm,tone:"sun"}]}); }},
      {n:"순서",k:"직접 해보기",h:"비례, 적분, 미분 순서로 맞춰요",
       b:`<p>세 값을 한꺼번에 바꾸면 길을 잃어요. 한 번에 하나씩 <b>비례 → 적분 → 미분</b> 순서로 손봐요.</p>`,
       c:S=>{ const g=STG[S.stg], m=sum(run(g[0],g[1],g[2],8,2)), p=S.stg?sum(run(...STG[S.stg-1].slice(0,3),8,2)):null; return ctl(act("next",S.stg===3?"처음부터":"다음 손질"))+`<p><b>${S.stg+1}. ${g[3]}.</b> 남는 차이 ${num1(m.off)}도, 넘친 폭 ${num1(m.over)}%${p?` (앞 단계 ${num1(p.over)}%)`:""}예요.</p>`; },
       r:`먼저 Kp로 빠르게, Ki로 남는 차이를 지우고, 넘침이 크면 Kd를 조금 더해요.`,
       scene:S=>{ const g=STG[S.stg]; return view(S,run(g[0],g[1],g[2],8,2),{L:[{id:"sg",x:-235,y:-130,z:0,dy:70,text:`${S.stg+1} / 4단계`,tone:"sun"}]}); }}
    ]};
})();

const FEEDFWD=(()=>{
  // 찬 물이 들어오는 가열 탱크. 목표 30도, 증기 밸브 37.5%면 딱 맞아요. 찬 물 흐름이 1 늘면 온도가 0.5도 식어요(c).
  const N=56, R=30, K=.8, T0=8, C=.5, IDX=seq(14,i=>i*4), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const run=o=>{ const {ff=0,fb=1,d=6,unm=0,lag=0,mm=0,casc=0,sag=0,kp=2.2,ki=.1}=o, x=[R], s=[37.5], m=[]; let I=0, Ii=0, ms=R;
    for(let k=0;k<N;k++){ const dk=k>=T0?d:0, ak=unm&&k>=30?-3:0, ksd=sag&&k>=T0?.8:1;
      ms=lag>0?ms+(x[k]-ms)/lag:x[k]; m.push(ms);
      const e=R-ms; let v=37.5+(fb?kp*e+ki*(I+e):0)+ff*(C/K)*dk;
      if(v<0||v>100) v=cl(v,0,100); else if(fb) I+=e;
      let p=v; if(casc){ const es=v-s[k]; Ii+=es*.3; p=cl(v+3*es+Ii,0,100); }
      s.push(s[k]+(ksd*p-s[k])/2);
      x.push(x[k]+(K*s[Math.max(0,k-2)]-x[k]-C*(1+mm)*dk+ak)/8); }
    return {x:x.map(v=>v-R),m:m.map(v=>v-R)}; };
  const cache={}, sim=o=>cache[JSON.stringify(o)]??=run(o);
  const ev=o=>{ const x=sim(o).x, a=x.slice(T0), ex=a.reduce((p,c)=>Math.abs(c)>Math.abs(p)?c:p,0); let k=N; while(k>=T0&&Math.abs(x[k])<=.5) k--; return {ex,pk:Math.abs(ex),rec:k===N?null:k+1-T0,end:x[N]}; };
  const sec=v=>v===null?"끝까지 못 돌아와요":v+"초", deg=v=>v.toFixed(1)+"도";
  // 그림: 찬 물 유량계(FT) → 탱크 ← 증기 밸브, 오른쪽에 온도 막대
  const view=(S,o,x,ex={})=>{ const ft=part("chip","ft",-310,0,{text:"FT",fs:24,m:ex.noft?"off":"sun"}), tk=part("chemplant4Tank","tk",-170,0,{lv:.6,m:Math.abs(x[N])<=.5?"green":"acc"}), vl=part("chemplant4Valve","vl",-170,-150,{op:cl(.6+x[Math.min(N,ex.upto??N)]*-.12,.2,1)}), tc=part("chip","tc",-310,-150,{text:"TC",fs:24,m:"acc"}),
      vals=IDX.map(k=>cl((x[k]+5)*12,2,190)), B=chart(vals,{x:-10,sp:22,w:18,d:60,unit:1,id:"a",min:1,lag:14,tone:i=>Math.abs(x[IDX[i]])<=.5?"green":x[IDX[i]]>0?"sun":"acc"});
    return {B:[ft,tk,vl,tc,...B,...(ex.B||[])],L:[above(ft,"흐름 재기",{tone:"mute"}),under(tk,"탱크"),above(vl,"증기 밸브",{tone:"mute"}),{id:"tg",x:-34,y:-44,z:60,dy:-4,text:"목표선",tone:"sun"},...(ex.L||[])],
      W:[{...link(ft,tk),flow:go2(1.6,"acc",2)},{...link(vl,tk),flow:go2(2,"sun",1),tone:"road"},link(tc,vl,{tone:o.fb===0?"cut":""}),...(o.ff?[{...link(ft,tc),tone:"sun",arrow:1}]:[]),{p:[[-26,-44,60],[270,-44,60]],tone:"sun",over:1},...(ex.W||[])],V:[[-10,0,200],[-310,-190,0]]}; };
  const MD=[["되먹임만",{fb:1,ff:0}],["미리 알기까지",{fb:1,ff:1}]];
  return {id:"feedforward",title:"미리 알고 움직이기",sub:"일이 터지기 전에 알고 밸브를 먼저 움직여요.",legend:SIM,key:"앞먹임 되먹임 피드포워드 두 단계 제어 캐스케이드 센서 지연 유량계",
    init:()=>({step:0,md:0,sn:0,g:10,df:6,m3:2,dist:0,cs:0,lg:0,m6:0,sp:80,m7:0}),
    enter:S=>{ S.g=10; S.df=6; S.lg=S.step===5?8:0; },
    goals:[["뒤에 고치기와 먼저 고치기",0],["어디서 재면 빠를까",1],["얼마나 열어 둘까",2],["둘을 함께 쓰기",3],["큰 고리 속 작은 고리",4],["센서가 느릴 때",5],["목표 온도 정하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const e=ev(MD[S.md][1]); return [["가장 식은 때",deg(e.pk),1],["제자리로",sec(e.rec),0]]; }
      if(s===1) return [["찬 물이 늘어난 때","8초",0],["온도계가 알아챔",num(S.sn===1?det():S.sn?6:0)+"초 뒤",1]];
      if(s===2){ const e=ev({ff:S.g/10,d:S.df}); return [["늘어난 흐름","+"+S.df,0],["가장 벗어난 값",deg(e.pk),1]]; }
      if(s===3){ const e=ev(c3(S)); return [["가장 벗어난 값",deg(e.pk),1],["마지막 차이",deg(Math.abs(e.end)),0]]; }
      if(s===4){ const e=ev({casc:S.cs,sag:1,d:0}); return [["증기 압력","20% 떨어짐",0],["가장 식은 때",deg(e.pk),1]]; }
      if(s===5){ const e=ev(c6(S)); return [["센서 늦음",S.lg+"초",0],["가장 벗어난 값",deg(e.pk),1]]; }
      const e=ev(c7(S)); return [["목표",S.sp+"도",0],["흔들린 뒤 가장 높이",num1(S.sp+e.pk)+"도",1]]; },
    steps:[
      {n:"뒤와 앞",k:"직접 해보기",h:"당하고 고칠까, 먼저 고칠까",
       b:`<p>찬 물이 갑자기 늘면 탱크가 식어요. <b>되먹임</b>은 식은 걸 본 뒤에 고쳐요. <b>앞먹임</b>은 늘어난 흐름을 재서 밸브를 먼저 열어요.</p>`,
       c:S=>{ const e=ev(MD[S.md][1]); return ctl(picks("어떻게 고칠까요?","md",MD.map(m=>m[0]),S.md))+`<p>흐름이 10에서 16으로 늘 때 가장 식은 값은 <b>${deg(e.pk)}</b>, 제자리까지 <b>${sec(e.rec)}</b>예요.</p>`; },
       r:`되먹임은 어떤 방해든 고치지만 한 박자 늦어요. 앞먹임은 아는 방해만 막아요.`,
       scene:S=>{ const o=MD[S.md][1]; return view(S,o,sim(o).x); }},
      {n:"재는 곳",k:"직접 해보기",h:"방해를 가장 먼저 알아채는 곳",
       b:`<p>앞먹임은 <b>방해가 탱크에 닿기 전</b>에 알아야 해요. 세 곳 가운데 어디가 빠를까요? 온도계는 둔해서 5초 늦게 알려요.</p>`,
       c:S=>{ const t=[0,det(),6][S.sn]; return ctl(picks("어디서 재요?","sn",["들어오는 유량계","탱크 온도계","나가는 유량계"],S.sn))+`<p>${["들어오는 유량계","탱크 온도계","나가는 유량계"][S.sn]}는 방해가 오고 <b>${t}초</b> 뒤에 알아요. ${S.sn===0?"탱크가 식기 전에 먼저 열 수 있어요.":S.sn===1?"이미 식기 시작한 뒤라 되먹임과 같아요.":"탱크 부피 60을 흐름 10으로 나눈 6초 뒤예요. 이미 늦어요."}</p>`; },
       r:`재는 곳이 방해 쪽에 가까울수록 미리 움직일 시간이 늘어요.`,
       scene:S=>{ const o={fb:1,ff:0}, ts=[0,det(),6], ft=part("chip","ft",-310,0,{text:"FT",fs:24,m:S.sn===0?"sun":"off"}), tk=part("chemplant4Tank","tk",-170,0,{lv:.6}), tt=part("chip","tt",-170,-150,{text:"TT",fs:24,m:S.sn===1?"sun":"off"}), ot=part("chip","ot",-30,0,{text:"FT",fs:24,m:S.sn===2?"sun":"off"}),
         B=chart(ts,{x:120,sp:70,w:50,d:60,unit:18,id:"s",min:4,lag:60,tone:i=>i===S.sn?"sun":"navy"});
         return {B:[ft,tk,tt,ot,...B],L:[above(ft,"들어오는 곳",{tone:"mute"}),under(tk,"탱크"),above(tt,"탱크 안",{tone:"mute"}),above(ot,"나가는 곳",{tone:"mute"}),...B.map((b,i)=>above(b,ts[i]+"초",{tone:i===S.sn?"":"mute",...(i===1?{dy:-100}:{})}))],W:[{...link(ft,tk),flow:go2(1.6,"acc",2)},{...link(tk,ot),flow:go2(1.6,"acc",2)},{...link(tt,tk),tone:"sun"}],V:[[120,0,150]]}; }},
      {n:"열어 두기",k:"직접 해보기",h:"늘어난 만큼 밸브를 열어요",
       b:`<p>흐름이 1 늘면 온도가 0.5도 식고, 밸브 1%는 0.8도를 올려요. 그러니 늘어난 흐름 × 0.5 ÷ 0.8만큼 <b>미리 열면</b> 딱 맞아요.</p>`,
       c:S=>{ const e=ev({ff:S.g/10,d:S.df}), ideal=C/K*S.df; return ctl(range("늘어난 흐름","df",S.df,2,10,1,"+"+S.df,"조금","많이")+range("미리 여는 정도","g",S.g,0,16,1,S.g===10?"딱 맞게":Math.round(S.g*10)+"%","안 열어요","더 많이"))+`<p>딱 맞는 값은 ${S.df} × 0.5 ÷ 0.8 = <b>${ideal.toFixed(1)}%</b>예요. ${S.g===0?"미리 열지 않으면":S.g<10?"덜 열면":S.g===10?"딱 맞게 열면":"더 열면"} 가장 벗어난 값은 <b>${deg(e.pk)}</b>이에요.</p>`; },
       r:`현실에서는 장치의 성질을 정확히 몰라서 딱 맞추기 어려워요. 그래서 되먹임이 뒤를 받쳐요.`,
       scene:S=>{ const o={ff:S.g/10,d:S.df}; return view(S,o,sim(o).x,{L:[{id:"df",x:-310,y:60,z:0,dy:30,text:`흐름 10 → ${10+S.df}`,tone:"sun"}]}); }},
      {n:"함께",k:"직접 해보기",h:"앞먹임과 되먹임은 짝이에요",
       b:`<p>앞먹임만 쓰면 장치의 성질이 조금만 달라도 차이가 남아요(여기서는 20% 달라요). 재지 않는 방해는 아예 못 막아요.</p>`,
       c:S=>{ const e=ev(c3(S)); return ctl(picks("쓰는 방법","m3",["미리만","되먹임만","둘 다"],S.m3)+GAP+picks("방해","dist",["재고 있는 방해","재지 못하는 방해"],S.dist))+`<p>가장 벗어난 값 <b>${deg(e.pk)}</b>, 마지막에 남은 차이 <b>${deg(Math.abs(e.end))}</b>예요. ${S.m3===0?(S.dist?"재지 않는 방해는 앞먹임이 몰라요.":"빠르지만 조금 어긋난 채로 남아요."):S.m3===1?"느리지만 무엇이든 고쳐요.":"빠르게 막고 남은 건 되먹임이 지워요."}</p>`; },
       r:`둘 다 쓰는 것이 흔한 모습이에요. 앞먹임이 큰 몫을 하고 되먹임이 마무리를 해요.`,
       scene:S=>{ const o=c3(S); return view(S,o,sim(o).x,{L:[{id:"dd",x:-310,y:60,z:0,dy:30,text:S.dist?"바깥 공기가 식어요":"찬 물이 늘어요",tone:"sun"}]}); }},
      {n:"두 겹",k:"직접 해보기",h:"큰 고리 속에 작은 고리",
       b:`<p>증기관 압력이 떨어지면 같은 열림에도 증기가 덜 와요. 안쪽 <b>증기 흐름 제어기</b>를 따로 두면 온도가 변하기 전에 먼저 바로잡아요. 이걸 <b>두 단계(캐스케이드) 제어</b>라고 해요.</p>`,
       c:S=>{ const e=ev({casc:S.cs,sag:1,d:0}); return ctl(picks("제어기","cs",["한 겹 (온도만)","두 겹 (온도 + 증기 흐름)"],S.cs))+`<p>증기 압력이 20% 떨어졌을 때 가장 식은 값은 <b>${deg(e.pk)}</b>이에요. ${S.cs?"안쪽 고리가 바로 밸브를 더 열어서 거의 안 식어요.":"온도가 식은 걸 본 뒤에야 밸브를 열어요."}</p>`; },
       r:`안쪽 고리는 빨라야 하고 바깥 고리는 느려도 돼요. 안쪽을 먼저 맞추고 바깥을 맞춰요.`,
       scene:S=>{ const o={casc:S.cs,sag:1,d:0}, fc=part("chip","fc",-30,-150,{text:"FC",fs:24,m:S.cs?"sun":"off"}); return view(S,o,sim(o).x,{B:[fc],L:[above(fc,S.cs?"안쪽 고리":"없음",{tone:S.cs?"":"mute"})],W:S.cs?[link(fc,part("chemplant4Valve","vl",-170,-150),{tone:"sun",arrow:1})]:[]}); }},
      {n:"느린 센서",k:"직접 해보기",h:"센서가 늦으면 되먹임이 흔들려요",
       b:`<p>온도계가 늦게 알려 주면 되먹임이 <b>옛날 온도</b>를 보고 움직여요. 늦을수록 크게 흔들려요. 앞먹임은 온도계를 기다리지 않아요.</p>`,
       c:S=>{ const e=ev(c6(S)); return ctl(range("온도계가 늦는 시간","lg",S.lg,0,12,1,S.lg+"초","바로","12초")+picks("쓰는 방법","m6",["되먹임만","미리 알기까지"],S.m6))+`<p>가장 벗어난 값 <b>${deg(e.pk)}</b>, 제자리까지 <b>${sec(e.rec)}</b>이에요. ${S.lg>=6&&S.m6===0?"옛날 값을 보고 움직여서 크게 흔들려요.":S.m6?"큰 방해는 앞먹임이 먼저 막아 줘요.":"느린 센서를 쓸 때는 되먹임을 약하게 걸어야 해요."}</p>`; },
       r:`온도계는 보호관에 들어 있어서 몇 초씩 늦어요. 이 늦음을 고려해서 제어를 정해요.`,
       scene:S=>{ const o=c6(S); return view(S,o,sim(o).x,{L:[{id:"lg",x:-310,y:60,z:0,dy:30,text:S.lg?`온도계 ${S.lg}초 늦음`:"온도계가 바로 알려요",tone:S.lg>5?"bad":"mute"}]}); }},
      {n:"온도 정하기",k:"직접 해보기",h:"더 잘 막으면 더 높이 잡아요",legend:EX,
       b:`<p>온도가 높을수록 많이 만들지만 90도를 넘으면 위험해요. 흔들림이 작으면 <b>한계 가까이</b> 잡아요.</p>`,
       c:S=>{ const e=ev(c7(S)), top=S.sp+e.pk, y=70+.8*(S.sp-60), safe=Math.floor(90-e.pk); return ctl(range("목표 온도","sp",S.sp,60,90,1,S.sp+"도","낮게","한계까지")+picks("제어","m7",["되먹임만","미리 알기까지"],S.m7))+`<p>흐름이 줄면 최고 <b>${num1(top)}도</b>까지 올라요. ${top>90?"<b>한계 90도를 넘어요.</b>":`한계까지 ${num1(90-top)}도 남아요.`} 만드는 양은 ${num(y)}%(예시 식), 이 제어는 <b>${safe}도</b>까지 잡아요.</p>`; },
       r:`제어가 좋을수록 목표를 더 높게 잡을 수 있어요.`,
       scene:S=>{ const e=ev(c7(S)), top=S.sp+e.pk, B=chart([S.sp-50,Math.max(0,top-50)],{x:-60,sp:110,w:70,d:60,unit:5,id:"y",min:4,lag:80,tone:i=>i?top>90?"bad":"sun":"acc"}), tk=part("chemplant4Tank","tk",-250,0,{lv:.6,m:top>90?"bad":"acc"}), g=part("chemplant4Gauge","gg",250,0,{v:(top-50)/50,red:.8});
         return {B:[tk,...B,g],L:[under(tk,"탱크"),above(B[0],"목표 "+S.sp+"도",{tone:"mute"}),above(B[1],"최고 "+num1(top)+"도",{tone:top>90?"bad":"ok"}),under(g,"한계 90도")],W:[{p:[[-110,-40,200],[110,-40,200]],tone:"bad",over:1}],V:[[0,0,230]]}; }}
    ]};
  function c3(S){ const m=[{fb:0,ff:1},{fb:1,ff:0},{fb:1,ff:1}][S.m3]; return {...m,mm:.2,...(S.dist?{unm:1,d:0}:{d:6})}; }
  function c6(S){ return {...MD[S.m6][1],lag:S.lg}; }
  function c7(S){ return {...MD[S.m7][1],d:-6}; }
  function det(){ const m=sim({fb:1,ff:0,lag:5}).m; let k=T0; while(k<N&&Math.abs(m[k])<=.3) k++; return k-T0; }
})();

const RELIEF=(()=>{
  const VOL=2, RG=8.314, DES=6, LIM=DES*1.1, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const press=(n,T)=>n*RG*(T+273.15)/VOL/1e5;                      // 닫힌 통 속 기체의 압력(bar)
  const SETS=[4.5,5.5,6.5], CAP=[["밸브 없음",0],["작은 밸브",.05],["알맞은 밸브",.5],["큰 밸브",1.5]], NEED=[4,8,16];
  const flow=(dmm,set)=>.65*Math.PI*(dmm/2000)**2*Math.sqrt(2*(set*1.1-1)*1e5/1000)*1000;   // 물이 나가는 양(L/초)
  const rise=memo(c=>{ const P=[1]; let p=1; for(let t=0;t<42;t++){ for(let j=0;j<4;j++) p+=(.3-c*Math.max(0,p-5.5))*.25; P.push(p); } return P; });
  const LY=[["제어 장치","gear",.1],["경보와 사람 조치","bell",.1],["독립 차단 장치","lock",.01],["안전 밸브","shield",.01]];
  const freq=S=>LY.reduce((f,l,i)=>f*(S.ly[i]?l[2]:1),1);
  const yrs=f=>f>=1?"1년에 "+num1(f)+"번":"약 "+big(Math.round(1/f))+"년에 한 번";
  const LAM=.02, pavg=T=>LAM*T/2;
  const DEST=[["물이나 수증기","바깥의 안전한 곳으로 방향을 잡아 내보내요. 사람이 없는 높은 곳이나 배수로로 보내요."],["불이 붙는 기체","모으는 통에서 액체를 걸러낸 뒤, 태우는 장치로 안전하게 보내요."],["몸에 해로운 증기","모으는 통을 거쳐 씻는 장치에서 걸러낸 뒤에야 내보내요. 그냥 내보내지 않아요."]];
  const hy=S=>{ const set=SETS[S.set]; if(S.pp>=set) S.on=1; else if(S.pp<.9*set) S.on=0; };
  return {id:"relief",title:"압력이 너무 오르면",sub:"안전 밸브는 마지막에 믿을 수 있는 장치예요. 어떻게 일하는지 봐요.",legend:EX,key:"안전 밸브 릴리프 설정 압력 설계 압력 방호 계층 시험 주기 압력계",
    init:()=>({step:0,n:80,T:20,set:1,pp:3,on:0,di:30,rq:1,cp:2,mt:0,ly:[1,0,0,0],ti:1}),
    enter:S=>{ S.n=80; S.T=20; S.pp=S.step===1?3:S.pp; S.on=0; hy(S); },
    changed:(S,k)=>{ if(k==="pp"||k==="set") hy(S); },
    acts:{t0:S=>{ S.ly[0]^=1; },t1:S=>{ S.ly[1]^=1; },t2:S=>{ S.ly[2]^=1; },t3:S=>{ S.ly[3]^=1; }},
    goals:[["압력이 오르는 까닭",0],["정해 둔 압력에서 열려요",1],["나가는 양 계산",2],["먼저 열려서 막아요",3],["나간 것의 처리",4],["겹겹이 지키기",5],["점검과 시험",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["압력",num1(press(S.n,S.T))+" bar",1],["설계 한도",DES+" bar",0]];
      if(s===1) return [["탱크 압력",S.pp+" bar",0],["열리는 압력",SETS[S.set]+" bar",1],["밸브",S.on?"열림":"닫힘",S.on?1:0]];
      if(s===2){ const q=flow(S.di,5.5); return [["나가는 양",num1(q)+" L/초",1],["들어오는 양",NEED[S.rq]+" L/초",0]]; }
      if(s===3){ const P=rise(CAP[S.cp][1]), mx=Math.max(...P); return [["최고 압력",num1(mx)+" bar",1],["허용 한도",num1(LIM)+" bar",0]]; }
      if(s===4) return [["나가는 것",DEST[S.mt][0],1]];
      if(s===5){ const f=freq(S); return [["켜 둔 보호",S.ly.filter(Boolean).length+" / 4",0],["일이 커질 가능성",yrs(f),1]]; }
      return [["시험 주기",S.ti+"년",0],["못 열 확률(평균)",(pavg(S.ti)*100).toFixed(1)+"%",1]]; },
    steps:[
      {n:"오르는 까닭",k:"직접 해보기",h:"닫힌 통을 데우면 압력이 올라요",
       b:`<p>기체를 닫힌 통에 가두고 데우면 기체가 사방으로 세게 밀어요. <b>압력</b>은 기체의 양과 온도가 정해요. 통 부피는 2㎥예요.</p>`,
       c:S=>{ const p=press(S.n,S.T); return ctl(range("가둔 기체","n",S.n,40,400,20,S.n+"몰","적게","많이")+range("온도","T",S.T,20,200,10,S.T+"도","차갑게","뜨겁게"))+`<p>압력 = 몰 × 8.314 × 온도(K) ÷ 부피 = <b>${num1(p)} bar</b>예요. ${p>DES?"<b>설계 한도 6 bar를 넘었어요.</b>":"한도 6 bar 안이에요."}</p>`; },
       r:`기체의 성질은 chem 앱에서 더 배워요. 액체가 끓어서 증기가 생기는 경우에도 압력이 가파르게 올라요.`,
       scene:S=>{ const p=press(S.n,S.T), tk=part("chemplant4Tank","tk",-250,0,{lv:.25,m:p>DES?"bad":"acc"}), g=part("chemplant4Gauge","gg",-90,0,{v:p/10,red:DES/10}), B=chart([S.n/400*150,S.T/200*150],{x:90,sp:80,w:50,d:60,unit:1,id:"r",min:4,lag:60,tone:i=>i?"sun":"navy"});
         return {B:[tk,g,...B],L:[under(tk,"닫힌 통"),above(g,num1(p)+" bar",{tone:p>DES?"bad":"sun"}),under(g,"압력계"),above(B[0],"기체 양",{tone:"mute"}),above(B[1],"온도",{tone:"mute"})],V:[[90,0,160]]}; }},
      {n:"설정 압력",k:"직접 해보기",h:"정해 둔 압력에서 스스로 열려요",
       b:`<p><b>안전 밸브</b>는 스프링이 누르고 있다가, 압력이 <b>설정 압력</b>에 이르면 밀려 열려요. 전기도 사람도 필요 없어요. 설계 한도는 6 bar예요.</p>`,
       c:S=>{ const set=SETS[S.set]; return ctl(picks("설정 압력","set",SETS.map(v=>v+" bar"),S.set)+range("탱크 압력","pp",S.pp,1,8,.5,S.pp+" bar","낮게","높게"))+`<p>${S.on?"<b>열렸어요.</b> 설정의 90% 밑이면 닫혀요.":"설정 압력 아래라 닫혀 있어요."} ${set>DES?"한도 위라 안 열려요. <b>이렇게 정하면 안 돼요.</b>":""}</p>`; },
       r:`조금 낮아져야 닫혀서 덜컹거리지 않아요.`,
       scene:S=>{ const set=SETS[S.set], tk=part("chemplant4Tank","tk",-250,0,{lv:.4,m:S.pp>DES&&!S.on?"bad":"acc"}), g=part("chemplant4Gauge","gg",-250,-150,{v:S.pp/10,red:DES/10}), v=part("chemplant4Valve","rv",-90,0,{kind:"relief",op:S.on?1:0});
         return {B:[tk,g,v],L:[under(tk,"탱크"),above(g,S.pp+" bar",{tone:S.pp>DES?"bad":"sun"}),above(v,S.on?"열렸어요":"닫혔어요",{tone:S.on?"ok":"mute"}),under(v,"설정 "+set+" bar",{tone:set>DES?"bad":"mute"})],W:[{...link(tk,v),flow:S.on?go2(1.2,"sun",3):null},{p:[[-20,0,40],[110,0,40]],tone:S.on?"sun":"mute",arrow:S.on}],V:[[110,0,40]]}; }},
      {n:"나가는 양",k:"직접 해보기",h:"밸브 구멍은 얼마나 커야 할까",
       b:`<p>나가는 양은 구멍 넓이와 압력 차가 정해요. 설정 5.5 bar에서 10% 더 오른 압력으로 <b>물</b>이 나간다고 봐요.</p>`,
       c:S=>{ const q=flow(S.di,5.5), need=NEED[S.rq]; return ctl(range("구멍 지름","di",S.di,10,60,5,S.di+"mm","작게","크게")+picks("들어오는 양","rq",NEED.map(v=>v+" L/초"),S.rq))+`<p>나가는 양은 <b>${num1(q)} L/초</b>예요. ${q>=need?"들어오는 양을 감당해서 압력이 더 안 올라요.":"<b>모자라요.</b> 압력이 계속 올라가요."}</p>`; },
       r:`실제 크기는 규격 계산으로 정해요. 기체는 식이 달라요.`,
       scene:S=>{ const q=flow(S.di,5.5), need=NEED[S.rq], tk=part("chemplant4Tank","tk",-260,0,{lv:.5,m:q>=need?"acc":"bad"}), v=part("chemplant4Valve","rv",-120,0,{kind:"relief",op:1,w:60+S.di,d:50}), B=chart([need*3,q*3],{x:60,sp:90,w:60,d:60,unit:1,id:"q",min:4,lag:60,tone:i=>i?(q>=need?"green":"bad"):"sun"});
         return {B:[tk,v,...B],L:[under(tk,"탱크"),above(v,"지름 "+S.di+"mm",{tone:"mute"}),above(B[0],need+" 들어와요",{tone:"mute"}),under(B[1],num1(q)+" 나가요",{tone:q>=need?"ok":"bad"})],W:[{...link(tk,v),flow:go2(1.2,"sun",3)}],V:[[60,0,200]]}; }},
      {n:"먼저 열려요",k:"직접 해보기",h:"한도를 넘기 전에 막아 줘요",legend:SIM,
       b:`<p>탱크가 계속 데워져서 초당 0.3 bar씩 오르려 해요. 설정은 5.5 bar, 허용 한도는 6.6 bar예요. 밸브 크기를 바꿔 보세요.</p>`,
       c:S=>{ const P=rise(CAP[S.cp][1]), mx=Math.max(...P); return ctl(picks("안전 밸브","cp",CAP.map(c=>c[0]),S.cp))+`<p>40초 동안 가장 높았던 압력은 <b>${num1(mx)} bar</b>예요. ${mx>LIM?"<b>허용 한도를 넘었어요.</b>":mx>5.6?"한도 안에서 멈췄어요. 설정보다 조금 올라서 버텨요.":"설정 근처에서 곧바로 눌러 줘요."}</p>`; },
       r:`열린 구멍이 작으면 들어오는 양을 못 따라가서 압력이 설정을 넘어 계속 올라요.`,
       scene:S=>{ const P=rise(CAP[S.cp][1]), idx=seq(14,i=>i*3), tk=part("chemplant4Tank","tk",-290,0,{lv:.4,m:Math.max(...P)>LIM?"bad":"acc"}), v=part("chemplant4Valve","rv",-290,-150,{kind:"relief",op:S.cp?1:0,st:S.cp?"ok":"off"}), B=chart(idx.map(k=>P[k]*14),{x:-130,sp:22,w:18,d:60,unit:1,id:"p",min:2,lag:14,tone:i=>P[idx[i]]>LIM?"bad":P[idx[i]]>=5.5?"sun":"acc"});
         return {B:[tk,v,...B],L:[under(tk,"탱크"),above(v,CAP[S.cp][0],{tone:"mute"}),{id:"lm",x:-150,y:-44,z:LIM*14,dy:-30,text:"허용 한도 "+num1(LIM),tone:"bad"},{id:"st",x:-150,y:-44,z:5.5*14,dy:30,text:"설정 5.5",tone:"mute"}],W:[{...link(v,tk),tone:S.cp?"road":"cut",flow:S.cp?go2(1.2,"sun",2):null},{p:[[-140,-44,LIM*14],[170,-44,LIM*14]],tone:"bad",over:1},{p:[[-140,-44,5.5*14],[170,-44,5.5*14]],tone:"sun",over:1}],V:[[-130,0,190]]}; }},
      {n:"나간 것",k:"직접 해보기",h:"밖으로 나간 것은 어디로 갈까요",
       b:`<p>밸브가 열리면 통 속 물질이 나와요. 그 물질이 무엇이냐에 따라 <b>받아 줄 장치</b>가 달라요. 아무 데나 내보내지 않아요.</p>`,
       c:S=>ctl(picks("나오는 것","mt",DEST.map(d=>d[0]),S.mt))+`<p>${DEST[S.mt][1]}</p>`,
       r:`모으는 통은 액체 방울을 받아서 기체만 다음으로 보내요. 처리 방법은 물질마다 법과 규격이 정해요.`,
       scene:S=>{ const tk=part("chemplant4Tank","tk",-300,0,{lv:.4}), v=part("chemplant4Valve","rv",-170,0,{kind:"relief",op:1}), B=[tk,v], L=[under(tk,"탱크"),above(v,"안전 밸브",{tone:"mute"})], W=[{...link(tk,v),flow:go2(1.2,"sun",2)}];
         if(S.mt===0){ const d=part("pad","d1",0,0,{w:120,d:90,h:8,text:"안전한 바깥",fs:17}); B.push(d); L.push(under(d,"방향 잡아 방출",{tone:"ok"})); W.push({...link(v,d),flow:go2(1.2,"sun",2)}); }
         else { const k=part("chemplant4Tank","kd",-10,0,{lv:.2,m:"steel",w:80,d:80,h:110}), e=part("chip","ed",150,0,{icon:S.mt===1?"bolt":"shield",m:S.mt===1?"sun":"green"}); B.push(k,e); L.push(under(k,"모으는 통"),under(e,S.mt===1?"태우는 장치":"씻는 장치",{tone:"ok"})); W.push({...link(v,k),flow:go2(1.2,"sun",2)},{...link(k,e),flow:go2(1.2,"sun",2)});
           if(S.mt===2){ const o=part("pad","d1",300,0,{w:100,d:80,h:8,text:"바깥",fs:17}); B.push(o); W.push({...link(e,o),flow:go2(1.2,"sun",1)}); } }
         return {B,L,W,V:[[300,0,0],[-300,0,0]]}; }},
      {n:"겹겹이",k:"직접 해보기",h:"한 겹이 실패해도 다음이 있어요",
       b:`<p>겹마다 <b>실패할 확률</b>을 곱해요. 일이 터지는 건 한 해 1번이라고 해요.</p>`,
       c:S=>{ const f=freq(S); return ctl(LY.map((l,i)=>act("t"+i,`${["제어","경보","차단","밸브"][i]} ${l[2]} ${S.ly[i]?"켜짐":"꺼짐"}`,!S.ly[i])).join(""))+`<p><b>${yrs(f)}</b> 일이 커져요. ${f<=.001?"천 년에 한 번 목표를 지켜요.":"겹을 더 켜 보세요."}</p>`; },
       r:`겹이 서로 영향을 주지 않을 때만 곱해요.`,
       scene:S=>{ const f=freq(S), X=[-310,-180,-50,80], B=LY.map((l,i)=>part("safe","ly"+i,X[i],0,{icon:l[1],m:S.ly[i]?"green":"off",w:70,d:60,h:70})), tk=part("chemplant4Tank","tk",260,0,{lv:.5,m:f<=.001?"green":f<=.01?"acc":"bad"});
         return {B:[...B,tk],L:[...B.map((b,i)=>(i%2?under:above)(b,LY[i][0],{tone:S.ly[i]?"ok":"mute"})),under(tk,"탱크")],W:[...B.slice(1).map((b,i)=>({...link(B[i],b),flow:S.ly[i]&&S.ly[i+1]?go2(1.4,"sun",1):null})),link(B[3],tk)],V:[[-340,0,0],[300,0,0]]}; }},
      {n:"시험 주기",k:"직접 해보기",h:"안 쓰는 밸브도 확인해요",
       b:`<p>안전 밸브는 평소에 쉬어서 굳거나 막혀도 모르게 돼요. 가끔 <b>시험</b>해야 해요. 못 열 사정이 1년에 2% 생긴다고 해 봐요.</p>`,
       c:S=>{ const p=pavg(S.ti); return ctl(range("시험 주기","ti",S.ti,.25,5,.25,S.ti+"년","자주","가끔"))+`<p>평균 못 열 확률 = 0.02 × ${S.ti} ÷ 2 = <b>${(p*100).toFixed(1)}%</b>예요. ${p<=.01?"1% 안이라 목표를 지켜요.":"목표 1%를 넘어요. 더 자주 시험해요."} 시험을 아예 안 하면 10년 뒤 <b>${Math.round((1-Math.exp(-LAM*10))*100)}%</b>예요.</p>`; },
       r:`시험에서 고장 난 걸 찾으면 바로 고쳐서 확률이 처음으로 돌아가요. 숫자는 설명을 위한 예시예요.`,
       scene:S=>{ const qt=Math.round(S.ti*4), P=seq(20,q=>1-Math.exp(-LAM*(q%qt)*.25)), p=pavg(S.ti), v=part("chemplant4Valve","rv",-310,0,{kind:"relief",op:0}), c=part("clock","ck",-310,-150,{t:S.ti/5}), B=chart(P.map(x=>x*1500),{x:-150,sp:19,w:15,d:60,unit:1,id:"t",min:2,lag:12,tone:i=>i%qt===0&&i?"green":"acc"});
         return {B:[v,c,...B],L:[under(v,"안전 밸브"),above(c,"시험 주기",{tone:"mute"}),{id:"av",x:-150,y:-44,z:p*1500,dy:-10,text:"평균 "+(p*100).toFixed(1)+"%",tone:"sun"}],W:[{p:[[-160,-44,p*1500],[250,-44,p*1500]],tone:"sun",over:1}],V:[[-150,0,170]]}; }}
    ]};
})();

const HAZOPQ=(()=>{
  const PM=["흐름","압력","온도","높이"], WD=["없음","너무 많음","너무 적음","반대"];
  // [질문, 처음 떠올릴 결과]
  const QA=[
    [["흐름이 끊기면","반응기에 원료가 안 와서 비어 가요"],["흐름이 너무 많으면","탱크가 넘치고 아래 장치가 힘들어요"],["흐름이 너무 적으면","섞는 비율이 틀어져 제품이 흔들려요"],["흐름이 거꾸로 가면","다른 줄의 물질이 섞여 들어와요"]],
    [["압력이 거의 없어지면","통이 안쪽으로 눌릴 수 있어요"],["압력이 너무 높으면","통과 이음매에 무리가 가요"],["압력이 너무 낮으면","펌프가 헛돌고 액체가 안 와요"],["압력이 거꾸로 걸리면","바깥 공기가 안으로 들어와요"]],
    [["열이 안 들어오면","반응이 멈추고 식어 버려요"],["온도가 너무 높으면","엉뚱한 반응이 늘고 압력도 올라요"],["온도가 너무 낮으면","액체가 굳거나 반응이 느려져요"],["식힐 곳이 데워지면","식히는 대신 열이 더해져요"]],
    [["탱크가 비면","펌프가 헛돌아 고장 날 수 있어요"],["탱크가 넘치면","바닥에 흘러 미끄럽고 위험해요"],["높이가 너무 낮으면","펌프가 불안하게 돌아요"],["액체가 거꾸로 올라가면","위 탱크로 되돌아가 섞여요"]]];
  const ND=[["원료 줄",0,"이 줄은 무엇을 나르는 길이에요? 얼마나 오느냐가 중요해요."],["저장 탱크",3,"이 통은 액체를 모아 둬요. 얼마나 찼느냐가 중요해요."],["가열 통",2,"이 통은 열을 줘요. 얼마나 뜨거운지가 중요해요."],["윗 배기 줄",1,"이 줄은 통 안의 기체를 밖으로 빼요. 얼마나 눌렸는지가 중요해요."]];
  const DV=[
    ["탱크가 넘쳐요","높이","센서가 고장 났어요","출구 밸브가 닫힌 채예요","바닥에 흘러 미끄러워요","아래 장치로 액체가 넘어가요","넘치기 전에 누가 알 수 있을까요?",1,"acc"],
    ["입구 흐름이 끊겨요","흐름","펌프가 멈췄어요","앞 탱크가 비었어요","반응기가 비어 가요","열이 남아 온도가 올라요","끊기면 가열도 같이 멈추나요?",.1,"off"],
    ["가열이 너무 세요","온도","온도 센서가 낮게 읽어요","밸브가 열린 채 굳었어요","압력이 올라요","제품이 변해요","센서가 틀려도 따로 지키는 게 있나요?",.5,"bad"],
    ["배기가 막혔어요","압력","배기 줄에 찌꺼기가 쌓였어요","밸브가 잘못 닫혔어요","통 속 압력이 올라요","안전 밸브에 일이 몰려요","막힌 줄에 안전 밸브가 따로 있나요?",.5,"bad"]];
  const SG=[["높이 경보","bell","알려요","사람이 보고 움직여야 해요. 놓치거나 늦으면 소용없어서 막는 힘은 약해요."],["독립 차단 밸브","lock","막아요","따로 센서를 두고 사람 없이 입구를 닫아요. 가장 믿을 만해요."],["받이(둑)","shield","줄여요","넘쳐도 퍼지지 않게 해요. 일이 난 뒤에 피해만 줄여요."],["조심하라는 글","doc","거의 못 막아요","도움은 되지만 기계처럼 믿을 수는 없어요."]];
  const grade=s=>s>=15?"높음":s>=8?"중간":"낮음", gm=s=>s>=15?"bad":s>=8?"sun":"green";
  const RN=["탱크가 넘쳐요","입구 흐름이 끊겨요","가열이 너무 세요"];
  const FX=[["그대로",0,0,"고치지 않았어요."],["높이 경보 달기",1,0,"새 질문: 소리가 날 때 사람이 없으면요?"],["독립 차단 달기",3,0,"새 질문: 차단하면 펌프 출구가 막히는데 펌프는 괜찮나요?"],["받이 만들기",0,1,"새 질문: 받이에 고인 물은 어디로 빼나요?"],["차단 + 받이",3,1,"새 질문: 둘 다 시험하는 주기는 어떻게 하나요?"]];
  const FIX=[["그대로",1],["체크리스트",.5],["순서 잠금",.1]];
  const perr=(n,p,f)=>1-Math.pow(1-p*f,n);
  const ok2=S=>S.mt.filter((m,i)=>m===ND[i][1]).length;
  return {id:"whatif",title:"틀어지면 어떻게 될까",sub:"일이 터지기 전에 질문으로 위험을 찾아내요.",legend:EX,key:"HAZOP 위험 질문 이탈 원인 결과 위험 등급 사람의 실수 방호 장치 점검표",
    init:()=>({step:0,pm:0,wd:0,nd:0,pq:-1,mt:[-1,-1,-1,-1],dv:0,sg:1,row:0,sev:4,lik:3,sv:[4,2,5],lk:[3,4,2],fx:0,tn:5,pe:2,fi:0}),
    enter:S=>{ if(S.step===1){ S.pq=S.mt[S.nd]; } if(S.step===4){ S.sev=S.sv[S.row]; S.lik=S.lk[S.row]; } },
    changed:(S,k)=>{ if(k==="pq") S.mt[S.nd]=S.pq; if(k==="nd") S.pq=S.mt[S.nd]; if(k==="row"){ S.sev=S.sv[S.row]; S.lik=S.lk[S.row]; } if(k==="sev") S.sv[S.row]=S.sev; if(k==="lik") S.lk[S.row]=S.lik; },
    goals:[["질문 낱말",0],["줄마다 질문하기",1],["원인과 결과",2],["막는 장치 찾기",3],["위험의 크기",4],["고친 뒤 다시 보기",5],["사람의 실수",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["질문",PM[S.pm]+" · "+WD[S.wd],1]];
      if(s===1) return [["맞힌 곳",ok2(S)+" / 4",1],["고른 곳",S.mt.filter(m=>m>=0).length+" / 4",0]];
      if(s===2) return [["일탈",DV[S.dv][0],1]];
      if(s===3) return [["장치",SG[S.sg][0],0],["하는 일",SG[S.sg][2],1]];
      if(s===4){ const sc=S.sev*S.lik; return [["점수",S.sev+" × "+S.lik+" = "+sc,1],["등급",grade(sc),0]]; }
      if(s===5){ const f=FX[S.fx], a=Math.max(1,4-f[1])*Math.max(1,4-f[2]); return [["처음 점수","16 (높음)",0],["지금 점수",a+" ("+grade(a)+")",1]]; }
      const p=perr(S.tn,S.pe/100,FIX[S.fi][1]); return [["일 단계",S.tn+"개",0],["한 번이라도 실수",(p*100).toFixed(1)+"%",1]]; },
    steps:[
      {n:"질문 낱말",k:"직접 해보기",h:"네 가지 낱말로 질문을 만들어요",
       b:`<p><b>틀어지면 어떻게 될까?</b>를 묻는 게 위험을 찾는 방법이에요. 네 낱말에 흐름, 압력, 온도, 높이를 붙여요.</p>`,
       c:S=>{ const q=QA[S.pm][S.wd]; return ctl(picks("무엇이","pm",PM,S.pm)+picks("어떻게","wd",WD,S.wd))+`<p><b>${q[0]}</b> ${q[1]}.</p>`; },
       r:`이 방법을 HAZOP이라고 해요.`,
       scene:S=>{ const w=S.wd, a=part("chemplant4Tank","ta",-260,0,{lv:S.pm===3?[0,1,.15,.5][w]:.7}), v=part("chemplant4Valve","vl",-100,0,{op:S.pm===0?[0,1,.3,.6][w]:1}), b=part("chemplant4Tank","tb",60,0,{lv:S.pm===0?[.2,.9,.4,.5][w]:.5,m:S.pm===2?["off","bad","acc","sun"][w]:"acc"}), g=part("chemplant4Gauge","gg",230,0,{v:S.pm===1?[.02,.95,.12,.5][w]:.35,red:.8});
         return {B:[a,v,b,g],L:[above(v,QA[S.pm][w][0]+"?",{tone:"sun"}),under(a,"탱크 A"),under(b,"탱크 B"),under(g,"압력계")],W:[{...link(a,v,{back:S.pm===0&&w===3}),flow:S.pm===0&&w!==0?go2(w===1?.8:1.6,"sun",w===1?4:2):null},{...link(v,b,{back:S.pm===0&&w===3}),flow:S.pm===0&&w!==0?go2(w===1?.8:1.6,"sun",w===1?4:2):null}],V:[[230,0,160]]}; }},
      {n:"줄마다",k:"직접 해보기",h:"어느 곳에 무엇을 물을까요",
       b:`<p>그림을 <b>노드</b>(작은 구간)로 나누고 구간마다 가장 중요한 것부터 물어요. 네 곳에 알맞은 물음을 짝지어 보세요.</p>`,
       c:S=>{ const m=S.mt[S.nd]; return ctl(picks("어느 곳이에요?","nd",ND.map(n=>n[0]),S.nd)+picks("먼저 물을 것","pq",PM,S.pq))+`<p>${m<0?ND[S.nd][2]:m===ND[S.nd][1]?`<b>맞아요.</b> 이곳은 ${PM[m]}부터 물어요.`:"<b>다시 생각해 봐요.</b> "+ND[S.nd][2]}</p>`; },
       r:`물론 한 곳에 물을 것은 여러 개예요. 가장 먼저 틀어질 것부터 시작한다는 뜻이에요.`,
       scene:S=>{ const P=[part("chemplant4Valve","n0",-300,0,{op:1}),part("chemplant4Tank","n1",-170,0,{lv:.6}),part("chemplant4Tank","n2",-30,0,{lv:.6,m:"sun"}),part("chemplant4Valve","n3",110,0,{kind:"relief",op:0})];
         P.forEach((p,i)=>{ const m=S.mt[i]; if(m>=0&&p.art==="chemplant4Tank") p.m=m===ND[i][1]?"green":"bad"; });
         return {B:P,L:P.map((p,i)=>{ const m=S.mt[i]; return (i%2?under:above)(p,m<0?`${ND[i][0]} ?`:`${ND[i][0]} · ${PM[m]} ${m===ND[i][1]?"✓":"✗"}`,{tone:i===S.nd?"sun":m<0?"mute":m===ND[i][1]?"ok":"bad"}); }),W:[link(P[0],P[1],{flow:go2(1.6,"sun",2)}),link(P[1],P[2],{flow:go2(1.6,"sun",2)}),link(P[2],P[3],{flow:go2(2.4,"sun",1)})]}; }},
      {n:"원인 결과",k:"직접 해보기",h:"왜 틀어지고 무슨 일이 생길까요",
       b:`<p>틀어짐(<b>일탈</b>)마다 왜 그랬는지 <b>원인</b>과 무슨 일이 생기는지 <b>결과</b>를 적어요.</p>`,
       c:S=>{ const d=DV[S.dv]; return ctl(picks("틀어짐","dv",DV.map(v=>v[0]),S.dv))+table(["원인","결과"],[[d[2],d[4]],[d[3],d[5]]])+`<p>더 물을 것: ${d[6]}</p>`; },
       scene:S=>{ const d=DV[S.dv], c=[part("pack","c0",-300,-70,{m:"sun",text:"원인",fs:16}),part("pack","c1",-300,70,{m:"sun",text:"원인",fs:16})], t=part("chemplant4Tank","tk",-60,0,{lv:d[7],m:d[8],st:S.dv===0?"bad":"ok"}), e=[part("pack","e0",180,-70,{m:"bad",text:"결과",fs:16}),part("pack","e1",180,70,{m:"bad",text:"결과",fs:16})];
         return {B:[...c,t,...e],L:[above(t,d[0],{tone:"bad"}),under(c[1],"왜?",{tone:"mute"}),under(e[1],"그래서?",{tone:"mute"})],W:[...c.map(x=>({...link(x,t,{at:-170}),flow:go2(1.6,"sun",1)})),...e.map(x=>({...link(t,x,{at:70}),flow:go2(1.6,"bad",1)}))]}; }},
      {n:"막는 장치",k:"직접 해보기",h:"알리는 것과 막는 것은 달라요",
       b:`<p>탱크가 넘치는 일을 막는 방법이 여럿이에요. 어떤 건 <b>알려 주고</b>, 어떤 건 <b>막아 주고</b>, 어떤 건 <b>피해만 줄여요</b>. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("장치","sg",SG.map(g=>g[0]),S.sg))+`<p><b>${SG[S.sg][2]}.</b> ${SG[S.sg][3]}</p>`,
       r:`좋은 방호 장치는 평소 제어와 센서를 따로 쓰고 사람 손을 덜 타요. 이런 걸 독립이라고 해요.`,
       scene:S=>{ const t=part("chemplant4Tank","tk",-310,0,{lv:1,m:"bad"}), X=[-170,-40,90,220], D=SG.map((g,i)=>part("safe","sg"+i,X[i],0,{icon:g[1],m:i===S.sg?"sun":"off",w:70,d:60,h:70}));
         return {B:[t,...D],L:[under(t,"넘치는 탱크",{tone:"bad"}),...D.map((d,i)=>above(d,SG[i][0],{tone:i===S.sg?"":"mute"})),under(D[S.sg],SG[S.sg][2],{tone:S.sg===1?"ok":"sun"})],W:[link(t,D[0],{flow:go2(1.6,"sun",1)}),...D.slice(1).map((d,i)=>link(D[i],d,{tone:i<S.sg?"road":"mute"}))],V:[[250,0,0],[-340,0,0]]}; }},
      {n:"위험 크기",k:"직접 해보기",h:"크기와 가능성을 곱해요",
       b:`<p>위험은 <b>크기 × 가능성</b>(1~5)이에요. 15점 이상 높음, 8점 이상 중간이에요.</p>`,
       c:S=>{ const R=S.sv.map((s,i)=>({i,s,l:S.lk[i],sc:s*S.lk[i]})).sort((a,b)=>b.sc-a.sc); return ctl(picks("고를 일탈","row",["넘침","끊김","과열"],S.row)+range("결과의 크기","sev",S.sev,1,5,1,S.sev,"작아요","커요")+range("일어날 가능성","lik",S.lik,1,5,1,S.lik,"드물어요","잦아요"))+`<p>${R.map((r,k)=>{ const t=`${k+1}. ${RN[r.i]} ${r.sc}점`; return r.i===S.row?`<b>${t}</b>`:t; }).join(" · ")}</p>`; },
       scene:S=>{ const B=[], L=[]; for(let s=1;s<=5;s++) for(let l=1;l<=5;l++){ const sc=s*l; B.push(part("bar",`m${s}${l}`,-92+(l-1)*46,-92+(s-1)*46,{w:38,d:38,h:sc*5,m:gm(sc)})); }
         S.sv.forEach((s,i)=>B.push(part("pack","mk"+i,-92+(S.lk[i]-1)*46,-92+(s-1)*46,{z:S.lk[i]*s*5,w:26,d:26,h:20,m:i===S.row?"sun":"white",text:String(i+1),fs:14})));
         return {B,L:[{id:"lx",x:0,y:140,z:0,dy:40,text:"가능성 →",tone:"mute"},{id:"ly",x:-150,y:0,z:0,dy:40,text:"크기 →",tone:"mute"},{id:"pt",x:92,y:-92,z:S.sev*S.lik*5+20,dy:-30,text:`${S.row+1}번 ${S.sev*S.lik}점`,tone:"sun"}],V:[[0,0,150]]}; }},
      {n:"다시 보기",k:"직접 해보기",h:"고친 뒤에 점수를 다시 매겨요",
       b:`<p>‘탱크가 넘쳐요’는 크기 4, 가능성 4로 16점이에요. 고치는 방법을 골라 점수를 다시 매겨요. 고치다 <b>새 질문</b>이 생기기도 해요.</p>`,
       c:S=>{ const f=FX[S.fx], l=Math.max(1,4-f[1]), z=Math.max(1,4-f[2]); return ctl(picks("어떻게 고칠까요?","fx",FX.map(x=>x[0]),S.fx))+`<p>크기 ${z} × 가능성 ${l} = <b>${l*z}점</b>(${grade(l*z)})이에요. ${f[3]}</p>`; },
       r:`고친 뒤에 다시 질문하는 일이 HAZOP의 마지막이자 다시 시작이에요.`,
       scene:S=>{ const f=FX[S.fx], l=Math.max(1,4-f[1]), z=Math.max(1,4-f[2]), a=l*z, on=[S.fx===1,S.fx===2||S.fx===4,S.fx===3||S.fx===4], t=part("chemplant4Tank","tk",-300,0,{lv:.9,m:gm(a)==="bad"?"bad":gm(a)==="sun"?"sun":"green"}), al=part("safe","al",-170,-110,{icon:"bell",m:on[0]?"green":"off",w:70,d:60,h:70}), sh=part("safe","sh",-170,110,{icon:"lock",m:on[1]?"green":"off",w:70,d:60,h:70}), dk=part("pad","dk",-300,150,{w:110,d:70,h:8,text:on[2]?"받이":"",fs:16,m:on[2]?"green":"pad"}), B=chart([80,a*5],{x:60,sp:90,w:60,d:60,unit:1,id:"f",min:4,lag:60,tone:i=>i?gm(a):"bad"});
         return {B:[t,al,sh,dk,...B],L:[under(t,"탱크"),above(al,"경보",{tone:on[0]?"ok":"mute"}),above(sh,"차단",{tone:on[1]?"ok":"mute"}),above(B[0],"16점",{tone:"bad"}),above(B[1],a+"점 "+grade(a),{tone:a>=15?"bad":a>=8?"":"ok"})],W:[link(t,al,{tone:"mute"}),link(t,sh,{tone:"mute"})],V:[[60,0,120]]}; }},
      {n:"사람 실수",k:"직접 해보기",h:"사람도 한 칸의 질문이에요",
       b:`<p>단계가 많을수록 한 번이라도 틀릴 확률이 커져요. 확률 = 1 − (1 − p)<sup>단계 수</sup></p>`,
       c:S=>{ const f=FIX[S.fi][1], p=perr(S.tn,S.pe/100,f); return ctl(range("일 단계 수","tn",S.tn,1,15,1,S.tn+"개","적게","많이")+range("한 번에 실수할 확률","pe",S.pe,.5,5,.5,S.pe+"%","낮게","높게")+picks("실수를 줄이는 방법","fi",FIX.map(x=>x[0]),S.fi))+`<p>실수할 확률 <b>${(p*100).toFixed(1)}%</b>예요. ${S.fi===0?"방법을 쓰면 줄어요.":S.fi===1?"확인하면 절반이에요(예시).":"순서 잠금은 10분의 1이에요(예시)."}</p>`; },
       r:`사람 탓이 아니라 설계로 막는 거예요.`,
       scene:S=>{ const f=FIX[S.fi][1], p=perr(S.tn,S.pe/100,f), me=part("person","me",-330,0,{h:70,m:"acc"}), B=seq(S.tn,i=>part("pack","st"+i,-250+(i%8)*46,-30+Math.floor(i/8)*60,{w:34,d:30,h:24,m:"card",text:String(i+1),fs:14,delay:i*20})), bar=part("bar","pr",250,0,{h:Math.max(4,p*300),w:70,d:60,m:p>.2?"bad":p>.05?"sun":"green",grow:1});
         return {B:[me,...B,bar],L:[under(me,"하는 사람"),above(bar,(p*100).toFixed(1)+"%",{tone:p>.2?"bad":"sun"}),{id:"hq",x:-130,y:-60,z:0,dy:-20,text:FIX[S.fi][0]+(S.fi?" 적용":""),tone:S.fi?"ok":"mute"}],V:[[250,0,100],[-330,0,0]]}; }}
    ]};
})();

const PFD=(()=>{
  // 공정 하나: 원료 탱크 → 펌프 → 열교환기 → 반응기 → 분리탑 → 제품 탱크와 남은 것 탱크. 숫자는 설명을 위한 예시예요.
  const ST=[["1","원료",1000,25,1.2],["2","펌프 뒤",1000,25,5],["3","가열 뒤",1000,80,4.8],["4","반응기 뒤",1000,85,4.5],["5","제품",600,80,4],["6","남은 원료",400,85,4]];
  const BAD=ST.map(r=>r[0]==="6"?[...r.slice(0,2),300,...r.slice(3)]:r);
  const UN=["원료 탱크","펌프","열교환기","반응기","분리탑"], U={tk:[-335,0],pm:[-210,0],hx:[-85,0],rx:[40,0],sp:[165,0],pd:[290,-95],ws:[290,95]};
  const SP=[[-272,0],[-147,0],[-22,0],[102,0],[226,-47],[226,47]];
  const SY=[["탱크","원료나 제품을 모아 둬요. 위아래가 둥근 통으로 그려요."],["펌프","액체를 밀어서 압력을 올려요. 동그라미에 삼각형이 들어가요."],["열교환기","열을 주고받는 장치예요. 동그라미 속에 꺾인 선이 있어요."],["밸브","흐름을 조절하거나 막아요. 삼각형 두 개를 마주 붙여 그려요."],["반응기","물질이 다른 물질로 바뀌는 통이에요. 안에 젓개를 그려요."],["분리탑","섞인 것을 나누는 키 큰 통이에요. 안의 가로선은 접시예요."]];
  const circ=(r,n=24)=>seq(n+1,i=>[r*Math.cos(i/n*2*Math.PI),r*Math.sin(i/n*2*Math.PI)]);
  const vs=(w,h,c)=>[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h]];
  const SYM=[[vs(30,34,8)],[circ(26),[[-14,-12],[14,0],[-14,12],[-14,-12]],[[0,26],[34,26]]],[circ(26),[[-26,0],[-13,12],[0,-12],[13,12],[26,0]],[[-46,0],[-26,0]],[[26,0],[46,0]]],[[[-24,-16],[24,16],[24,-16],[-24,16],[-24,-16]],[[0,0],[0,28]],[[-9,28],[9,28]],[[-46,0],[-24,0]],[[24,0],[46,0]]],[vs(34,40,8),[[0,46],[0,-14]],[[-16,-14],[16,-14]]],[[[-18,-50],[18,-50],[18,50],[-18,50],[-18,-50]],[[-18,-26],[18,-26]],[[-18,-6],[18,-6]],[[-18,14],[18,14]],[[-18,34],[18,34]]]];
  const sy=(cx,cy,z0,line)=>line.map(([a,b])=>[cx+a*.5774,cy-a*.5774,z0+b]);
  const plant=(o={})=>{ const tk=part("chemplant4Tank","tk",...U.tk,{lv:.7,...o.tk}), pm={id:"pm",x:-240,y:-17,z:0,w:60,d:34,h:60,...WHEEL,tone:"acc",...o.pm}, hx={id:"hx",x:-130,y:-22,z:0,w:90,d:44,h:44,axis:"x",p:circleP(),tone:"acc",...o.hx},
      rx=part("chemplant4Tank","rx",...U.rx,{w:80,d:80,h:170,m:"violet",lv:.6,...o.rx}), sp=part("chemplant4Tank","sp",...U.sp,{w:64,d:64,h:210,m:"steel",lv:.3,...o.sp}), pd=part("chemplant4Tank","pd",...U.pd,{w:70,d:70,h:100,m:"green",lv:.5,...o.pd}), ws=part("chemplant4Tank","ws",...U.ws,{w:70,d:70,h:100,m:"navy",lv:.3,...o.ws});
    const un=[tk,pm,hx,rx,sp], W=[link(tk,pm),link(pm,hx),link(hx,rx),link(rx,sp),link(sp,pd),link(sp,ws)];
    (o.hit||[]).forEach(i=>{ un[i].hit=["k",i]; });
    return {un,B:[tk,pm,hx,rx,sp,pd,ws],pd,ws,W:W.map((w,i)=>({...w,tone:o.hi?.includes(i)?"sun":w.tone,flow:o.flow===undefined||o.flow.includes(i)?go2(1.8,o.hi?.includes(i)?"sun":"acc",2):null,...(o.back?.includes(i)?{p:[...w.p].reverse()}:{})})),L:[under(tk,"원료 탱크"),under(pm,"펌프"),under(hx,"열교환기"),under(rx,"반응기"),under(sp,"분리탑",{dy:84}),under(pd,"제품"),under(ws,"남은 것")]}; };
  const tags=(rows,idx,o={})=>idx.map(i=>({id:"s"+i,x:SP[i][0],y:SP[i][1],z:14,dy:-26,text:o.full?`${rows[i][0]}번 ${num(rows[i][2])}`:rows[i][0],tone:o.tone||"sun"}));
  // 제어 고리: [이름, 재는 것, 설명, 탱크, 밸브, 센서, 제어기]
  const LP=[["유량 FC","F","FT가 흐름을 재고, FC가 목표와 비교해 입구 밸브를 열고 닫아요.",[100,0],[-80,0],[-250,0],[-80,-130],"flow"],["높이 LC","L","LT가 높이를 재고, LC가 출구 밸브를 움직여 높이를 지켜요.",[-120,0],[100,0],[-120,-130],[100,-130],"out"],["온도 TC","T","TT가 온도를 재고, TC가 증기 밸브를 움직여 온도를 지켜요.",[-120,0],[100,0],[-120,-130],[100,-130],"in"],["압력 PC","P","PT가 압력을 재고, PC가 배기 밸브를 움직여 압력을 지켜요.",[-120,0],[100,0],[-120,-130],[100,-130],"out"]];
  const LET=[["F","흐름"],["L","높이"],["T","온도"],["P","압력"]];
  const CD=[["펌프 앞뒤 압력","괜찮아요. 펌프가 압력을 1.2에서 5 bar로 올려요.",0],["분리탑 앞뒤 양","<b>안 맞는 곳이에요.</b> 4번 줄은 1,000인데 5번과 6번을 더하면 900이에요. 100이 사라졌어요.",1],["가열 뒤 온도 변화","괜찮아요. 반응이 열을 내서 80도에서 85도가 될 수 있어요.",0],["제품 줄 화살표","<b>안 맞는 곳이에요.</b> 5번 줄 화살표가 분리탑 쪽으로 거꾸로 그려져 있어요.",1]];
  const OR=[["이름과 목적","무엇을 만드는 공장인지, 이름과 목적부터 읽어요."],["들어오고 나가는 줄","원료가 어디로 들어와 제품이 어디로 나가는지 찾아요."],["큰 장치","반응기, 분리탑처럼 큰 장치가 일을 해요. 어떤 일을 하는지 한 줄로 말해 봐요."],["제어 고리","센서, 제어기, 밸브가 어디에 있는지 보며 무엇을 지키는지 읽어요."],["안전 장치","안전 밸브나 차단 장치가 어디에 있는지 확인해요."],["숫자 표","줄마다 양, 온도, 압력을 읽고 합이 맞는지 확인해요."]];
  const LT=[["공정 줄","원료와 제품이 지나는 길이에요. 굵은 실선이고 화살표는 흐르는 방향이에요. 줄마다 번호를 붙여요."],["공용 줄","증기나 냉각수처럼 공정을 돕는 줄이에요. 물질은 섞이지 않고 열만 건네요."],["신호 줄","센서와 제어기와 밸브를 잇는 점선이에요. 물질은 안 가고 신호만 가요."]];
  const sumOf=(a,ids)=>ids.reduce((s,i)=>s+a[i][2],0), ND=[["반응기",[2],[3]],["분리탑",[3],[4,5]],["공장 전체",[0],[4,5]]];
  return {id:"pfd",title:"공정 그림 읽기",sub:"공장 그림은 약속된 기호와 줄로 이뤄져 있어요. 읽는 순서를 익혀요.",legend:EX,key:"PFD 공정 흐름도 P&ID 기호 줄 번호 제어 고리 물질 수지 표",
    init:()=>({step:0,sy:0,lt:0,k:0,lp:0,nd:0,cd:-1,fd:[0,0,0,0],oi:0,rd:[1,0,0,0,0,0]}),
    enter:S=>{ S.k=0; },
    changed:(S,k)=>{ if(k==="cd") S.fd[S.cd]=1; if(k==="oi") S.rd[S.oi]=1; },
    acts:{next:S=>{ S.k=(S.k+1)%5; }},
    goals:[["장치 기호",0],["줄의 종류",1],["한 줄씩 따라가기",2],["제어 고리 읽기",3],["숫자 표 읽기",4],["안 맞는 곳 찾기",5],["처음 보는 공장 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["기호",SY[S.sy][0],1]];
      if(s===1) return [["줄",LT[S.lt][0],1]];
      if(s===2) return [["지금 장치",UN[S.k],1],["나오는 줄",S.k===4?"5, 6번":S.k+1+"번",0]];
      if(s===3) return [["고리",LP[S.lp][0],1],["재는 것",LET[S.lp][1],0]];
      if(s===4){ const n=ND[S.nd]; return [["들어간 양",num(sumOf(ST,n[1]))+" kg/h",0],["나온 양",num(sumOf(ST,n[2]))+" kg/h",1]]; }
      if(s===5){ const f=S.fd.filter((v,i)=>v&&CD[i][2]).length; return [["찾은 오류",f+" / 2",1],["살핀 곳",S.fd.filter(Boolean).length+" / 4",0]]; }
      return [["읽은 순서",S.rd.filter(Boolean).length+" / 6",1]]; },
    steps:[
      {n:"기호",k:"직접 해보기",h:"장치마다 약속된 그림이 있어요",
       b:`<p>공장 그림(<b>공정 흐름도</b>)은 장치를 간단한 기호로 그려요. 실물과 기호를 나란히 놓고 하나씩 익혀 봐요.</p>`,
       c:S=>ctl(picks("장치","sy",SY.map(x=>x[0]),S.sy))+`<p><b>${SY[S.sy][0]}:</b> ${SY[S.sy][1]}</p>`,
       r:`기호는 나라와 회사마다 조금 달라서, 그림 옆의 범례를 먼저 확인해요.`,
       scene:S=>{ const k=S.sy, c=[-120,0]; let B, W=[], o;
         if(k===0) B=[part("chemplant4Tank","o0",...c,{lv:.6})]; else if(k===1) B=[{id:"o1",x:-150,y:-17,z:0,w:60,d:34,h:60,...WHEEL,tone:"acc"},rod("o1o",[-120,50],[-60,50],{y:-8,t:16,width:16,tone:"dark"})]; else if(k===2) B=[{id:"o2",x:-165,y:-22,z:0,w:90,d:44,h:44,axis:"x",p:circleP(),tone:"acc"}];
         else if(k===3) B=[part("chemplant4Valve","o3",...c,{op:1})]; else if(k===4) B=[part("chemplant4Tank","o4",...c,{w:80,d:80,h:170,m:"violet"})]; else B=[part("chemplant4Tank","o5",...c,{w:64,d:64,h:210,m:"steel",lv:.3})];
         o=B[0]; SYM[k].forEach(l=>W.push({p:sy(130,0,70,l),tone:"solid",over:1}));
         return {B,L:[under(o,SY[k][0]+" 실물"),{id:"sy",x:130,y:0,z:0,dy:50,text:"기호",tone:"sun"}],W,V:[[130,0,130],[-120,0,0],[130,0,0]]}; }},
      {n:"줄의 종류",k:"직접 해보기",h:"선마다 뜻이 달라요",
       b:`<p>그림에는 세 가지 줄이 있어요. 종류를 하나씩 눌러서 어느 줄이 그것인지 찾아봐요.</p>`,
       c:S=>ctl(picks("줄 종류","lt",LT.map(x=>x[0]),S.lt))+`<p>${LT[S.lt][1]}</p>`,
       r:`줄 번호는 표와 이어져요. 번호만 알면 그 줄의 양과 온도를 표에서 찾을 수 있어요.`,
       scene:S=>{ const p=plant({hi:S.lt===0?[0,1,2,3,4,5]:[],flow:S.lt===0?[0,1,2,3,4,5]:[]}), st=part("pad","st",-205,-130,{w:100,d:70,h:8,text:"증기",fs:17}), sv=part("chemplant4Valve","sv",-85,-130,{op:.6}), tc=part("chip","tc",40,-130,{text:"TC",fs:24,m:"acc"});
         return {B:[...p.B,st,sv,tc],L:[...p.L.slice(0,5),above(tc,"제어기",{tone:"mute"}),above(sv,"증기 밸브",{tone:"mute"})],W:[...p.W,{...link(st,sv),tone:S.lt===1?"sun":"road",flow:S.lt===1?go2(1.6,"sun",2):null},{...link(sv,p.un[2]),tone:S.lt===1?"sun":"road",flow:S.lt===1?go2(1.6,"sun",2):null},link(tc,sv,{tone:S.lt===2?"acc":""})],V:[[-205,-130,0]]}; }},
      {n:"따라가기",k:"직접 해보기",h:"원료가 지나는 길을 따라가요",
       b:`<p>원료가 들어오는 왼쪽에서 시작해 장치와 줄을 <b>하나씩 따라가며</b> 말로 설명해 봐요. 장치를 눌러도 돼요.</p>`,
       c:S=>{ const k=S.k, T=[`원료 탱크에서 <b>1번 줄</b>로 ${ST[0][3]}도, ${num(ST[0][2])}kg/h가 나와요.`,`펌프가 압력을 ${ST[0][4]}에서 ${ST[1][4]} bar로 올려 <b>2번 줄</b>로 밀어요.`,`열교환기가 ${ST[1][3]}도를 ${ST[2][3]}도로 데워 <b>3번 줄</b>로 보내요.`,`반응기에서 60%가 바뀌어 제품 ${num(ST[4][2])}kg/h가 생겨요. 합은 ${num(ST[3][2])}이에요(<b>4번 줄</b>).`,`분리탑이 둘로 나눠요. 위로 제품 ${num(ST[4][2])}(<b>5번</b>), 아래로 남은 ${num(ST[5][2])}(<b>6번</b>)이에요.`]; return ctl(act("next",k===4?"처음부터":"다음 장치"))+`<p>${T[k]}</p>`; },
       r:`막히면 번호를 보고 앞 줄로 거슬러 가요. 거꾸로 읽으면 어디서 달라졌는지 찾기 쉬워요.`,
       scene:S=>{ const k=S.k, hi=[k], flow=seq(k+1,i=>i).concat(k===4?[5]:[]), p=plant({hi:k===4?[4,5]:hi,flow:k===4?[4,5]:[k],hit:[0,1,2,3,4]});
         return {B:p.B,L:[...p.L.slice(0,5),...p.L.slice(5),...tags(ST,seq(k===4?6:k+1,i=>i)),],W:p.W,V:[[-335,0,0],[290,95,0]]}; }},
      {n:"제어 고리",k:"직접 해보기",h:"센서와 제어기와 밸브를 이어 읽어요",
       b:`<p>제어 고리는 <b>센서 → 제어기 → 밸브</b>로 이어져요. 글자 두 개로 불러요. 첫 글자가 재는 것(F 흐름, L 높이, T 온도, P 압력)이고, 둘째가 T(보냄) 또는 C(제어기)예요.</p>`,
       c:S=>ctl(picks("고리","lp",LP.map(x=>x[0]),S.lp))+`<p>${LP[S.lp][2]}</p>`,
       r:`한 장치에 고리가 여러 개일 수 있어요. 어느 밸브가 어느 센서의 말을 듣는지 따라가요.`,
       scene:S=>{ const [nm,ch,,tp,vp,sp,cp,kind]=LP[S.lp], tk=part("chemplant4Tank","tk",...tp,{lv:.6,m:S.lp===2?"sun":"acc"}), v=part("chemplant4Valve","vv",...vp,{op:.6}), s=S.lp===3?part("chemplant4Gauge","sn",...sp,{v:.45,red:.8}):part("chip","sn",...sp,{text:ch+"T",fs:24,m:"sun"}), c=part("chip","cn",...cp,{text:ch+"C",fs:24,m:"acc"});
         return {B:[tk,v,s,c],L:[under(tk,"탱크"),under(v,nm.startsWith("온도")?"증기 밸브":"밸브"),above(s,"재요",{tone:"mute"}),above(c,"계산해요",{tone:"mute"})],W:[kind==="flow"?{...link(v,tk),flow:go2(1.4,"acc",2)}:kind==="in"?{...link(v,tk),flow:go2(1.4,"sun",2)}:{...link(tk,v),flow:go2(1.4,"acc",2)},link(s,c,{tone:""}),link(c,v,{tone:""})],V:[[-300,0,0],[250,0,0]]}; }},
      {n:"숫자 표",k:"직접 해보기",h:"장치에 들어간 양과 나온 양",
       b:`<p>줄마다 양, 온도, 압력이 <b>줄 표</b>에 있어요. 장치에 들어간 양과 나온 양은 같아야 해요.</p>`,
       c:S=>{ const [nm,i,o]=ND[S.nd], a=sumOf(ST,i), b=sumOf(ST,o), hl=r=>i.includes(+r[0]-1)||o.includes(+r[0]-1); return ctl(picks("어느 장치?","nd",ND.map(x=>x[0]),S.nd))+table(["줄","이름","kg/h","도","bar"],ST.map(r=>{ const t=x=>hl(r)?`<b>${x}</b>`:x; return [t(r[0]),t(r[1]),t(num(r[2])),t(r[3]),t(r[4])]; }))+`<p>들어간 ${num(a)} ${a===b?"=":"≠"} 나온 ${num(b)} kg/h이에요.</p>`; },
       scene:S=>{ const [nm,i,o]=ND[S.nd], p=plant({hi:[...i,...o].map(x=>x),flow:[]}); const ids=[0,1,2,3,4,5], on=[...i,...o];
         return {B:p.B,L:[...p.L,...tags(ST,ids,{full:1}).map((t,k)=>({...t,tone:on.includes(k)?"sun":"mute"}))],W:p.W,V:[[-335,0,0],[290,95,0]]}; }},
      {n:"찾아내기",k:"직접 해보기",h:"그림에서 안 맞는 곳을 찾아요",
       b:`<p>그림 속에 안 맞는 곳이 <b>두 군데</b> 숨어 있어요. 의심 가는 곳을 눌러 보고 맞는지 틀린지 확인해요.</p>`,
       c:S=>ctl(picks("살펴볼 곳","cd",CD.map((x,i)=>`${i+1} ${x[0]}`),S.cd))+`<p>${S.cd<0?"번호를 눌러 보세요.":CD[S.cd][1]}</p>`,
       r:`그림과 표를 오가며 보면 놓친 곳이 잘 보여요. 안 맞는 곳을 찾으면 표시하고 설계한 사람에게 물어요.`,
       scene:S=>{ const p=plant({back:[4],hi:[]}), pos=[[-210,-80],[165,-110],[-22,-80],[215,-150]], M=pos.map((q,i)=>part("pack","mk"+i,...q,{w:30,d:30,h:24,m:S.fd[i]?(CD[i][2]?"bad":"green"):i===S.cd?"sun":"white",text:String(i+1),fs:15,hit:["cd",i]}));
         return {B:[...p.B,...M],L:[...p.L,...tags(BAD,[3,4,5],{full:1})],W:p.W,V:[[-335,0,0],[290,95,0]]}; }},
      {n:"처음 보는 공장",k:"직접 해보기",h:"낯선 그림은 순서대로 읽어요",
       b:`<p>처음 보는 공정도라도 <b>정해진 순서</b>로 읽으면 길을 잃지 않아요. 여섯 순서를 눌러 가며 그림에서 어디를 보는지 확인해요.</p>`,
       c:S=>ctl(picks("읽는 순서","oi",OR.map((x,i)=>`${i+1} ${x[0]}`),S.oi))+`<p><b>${OR[S.oi][0]}.</b> ${OR[S.oi][1]}</p>`,
       r:`전체를 먼저 보고 세부로 들어가요. 처음부터 숫자에 빠지면 큰 그림을 놓쳐요.`,
       scene:S=>{ const p=plant({flow:[0,1,2,3,4,5]}), tc=part("chip","tc",-210,-130,{text:"TC",fs:24,m:"acc"}), rv=part("chemplant4Valve","rv",165,-130,{kind:"relief",op:0}), P=[{id:"o0",x:-210,y:110,z:0,dy:30,text:"1 이름과 목적"},above(p.un[0],"2 들어오는 줄"),above(p.un[3],"3 큰 장치"),above(tc,"4 제어 고리"),above(rv,"5 안전 장치"),{id:"o5",x:-80,y:170,z:0,dy:30,text:"6 숫자 표"}].map((l,i)=>({...l,id:"o"+i,tone:i===S.oi?"sun":S.rd[i]?"ok":"mute"}));
         return {B:[...p.B,tc,rv],L:[...p.L,...P],W:[...p.W,link(tc,p.un[2],{tone:""}),link(rv,p.un[4],{tone:"road"})],V:[[-335,0,0],[290,170,0]]}; }}
    ]};
})();

{ // ───── 흐름을 맞추는 밸브: 기존 6단계에 이어 붙이는 단계
  const NS=25, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dr=(id,x,y,z,d,h,tone)=>({id,...CYL,x:x-d/2,y:y-d/2,z,w:d,d,h,tone}), pt=(i,v)=>[i*6,-i*6,12+2*v];
  // 높이 50이 목표예요. 한 칸마다 6이 들어오고, 밸브는 6 + 이득 × (잰 높이 − 50)만큼 열어요(0~16). 잰 값에는 잡음 nz가 섞이고 최근 k칸을 평균 내요.
  const sim=memo((g,k,nz)=>{ const r=rng(11), h=[30], o=[], m=[]; for(let i=0;i<NS-1;i++){ m.push(h[i]+(nz?(r()-.5)*2*nz:0)); const w=m.slice(-k), a=w.reduce((s,x)=>s+x,0)/w.length, out=Math.min(cl(6+g*(a-50),0,16),h[i]+6); o.push(out); h.push(cl(h[i]+6-out,0,100)); } return {h,o}; });
  const jit=o=>o.reduce((s,x,i)=>i?s+Math.abs(x-o[i-1]):0,0), dev=h=>Math.max(...h.slice(10).map(x=>Math.abs(x-50)));
  const view=(sm,t,txt)=>{ const h=sm.h[t], out=sm.o[Math.min(t,sm.o.length-1)], B=[dr("foot",-110,110,0,134,12,"dark"),...(h>0?[dr("fill",-110,110,12,112,2*h,"acc")]:[]),dr("cap",-110,110,215,132,9,"dark"),rod("feed",[-210,250],[-110,250],{y:102,t:16,tone:"acc"}),dr("neck",-110,110,224,16,18,"dark"),rod("exit",[-54,20],[79,20],{y:102,t:16,tone:"dark"}),dr("valve",18,110,28,32,16,"dark"),dr("stem",18,110,44,10,30,"dark"),{...dr("wheel",18,110,74,64,9,"sun"),p:gearP(10,.08),rot:out*.15},rod("handle",[-9,110],[45,110],{axis:"z",z:83,t:5,width:7,rot:out*.15,tone:"dark"})], W=[{p:[pt(0,100),pt(0,0),pt(24,0)],tone:"solid"},{p:[pt(0,50),pt(24,50)],tone:""},{p:sm.h.map((v,i)=>pt(i,v)),tone:"acc thick"}];
    for(const x of [-170,-50]) B.push(dr("post"+x,x,110,12,6,203,"thin"));
    sm.h.forEach((v,i)=>{ const [x,y,z]=pt(i,v); B.push(dr("sample"+i,x,y,z-3,i===t?10:7,i===t?9:6,i===t?"sun":"acc")); });
    return {B,W,L:[{id:"in",x:-155,y:110,z:280,dy:-35,text:"유입 6",tone:""},{id:"out",x:18,y:110,z:0,dy:57,text:"배출 "+num(out),tone:"sun"},{id:"plot",x:72,y:-72,z:212,dy:-38,text:txt,tone:""}],V:[[-210,110,320],[145,-145,0]]}; };
  more(KEEP["control"],{init:{cg:.6,ct:24,ck:1},goals:[["너무 센 이득의 흔들림",0],["떨림을 거르는 평균",1]],steps:[
    {n:"너무 세게",k:"직접 해보기",h:"세게 틀면 목표를 넘나들어요",
     b:`<p>높이 차이 1마다 밸브를 얼마나 더 열지가 <b>이득</b>이에요. 이득이 너무 크면 목표를 훌쩍 지나쳤다가 되돌아오기를 되풀이해요.</p>`,
     c:S=>{ const sm=sim(S.cg,1,0), mx=Math.max(...sm.h), late=dev(sm.h); return ctl(range("이득","cg",S.cg,.2,2.6,.2,S.cg.toFixed(1),"약하게","세게")+range("시각","ct",S.ct,0,24,1,S.ct+"칸","처음","끝"))+`<p>가장 높이 올라간 값은 <b>${num1(mx)}</b>이에요. ${late<=2?"10칸쯤부터 목표 근처에서 조용해요.":late<8?"흔들림이 줄어들지만 아직 남아요.":"끝까지 크게 흔들려요."}</p>`; },
     r:`이득이 2를 넘으면 밸브가 끝까지 열리고 닫히기를 되풀이해요. 그래서 작게 시작해서 키워요.`,
     hud:S=>{ const sm=sim(S.cg,1,0); return [["이득",S.cg.toFixed(1),0],["시간",S.ct,0],["높이",num(sm.h[S.ct]),1]]; },
     scene:S=>{ const sm=sim(S.cg,1,0); return view(sm,S.ct,`목표 50 · 최고 ${num(Math.max(...sm.h))}`); }},
    {n:"떨림 거르기",k:"직접 해보기",h:"최근 몇 칸을 평균 내요",
     b:`<p>측정값에 떨림(잡음)이 섞이면 밸브가 쉴 새 없이 움직여요. 최근 몇 칸을 <b>평균</b> 내면 떨림이 줄지만 그만큼 소식이 늦어요. 이득은 0.6이에요.</p>`,
     c:S=>{ const a=sim(.6,1,4), b=sim(.6,S.ck,4), j0=jit(a.o), j1=jit(b.o); return ctl(range("평균 낼 칸 수","ck",S.ck,1,6,1,S.ck+"칸","그대로","길게"))+`<p>밸브가 움직인 합은 평균 없이 ${num1(j0)}, 지금 <b>${num1(j1)}</b>이에요. 높이는 목표에서 최대 <b>${num1(dev(b.h))}</b> 벗어나요. ${S.ck>=5&&dev(b.h)>dev(a.h)?"너무 길게 평균 내면 늦게 알아채서 오히려 출렁여요.":S.ck>1?"밸브가 한결 얌전해졌어요.":"평균을 내 보세요."}</p>`; },
     r:`이 평균을 필터라고 해요. 4단계에서 본 지연처럼, 너무 길게 하면 흔들림이 커져요.`,
     hud:S=>{ const b=sim(.6,S.ck,4); return [["평균",S.ck+"칸",0],["밸브 움직임",num1(jit(b.o)),1],["최대 벗어남",num1(dev(b.h)),0]]; },
     scene:S=>{ const b=sim(.6,S.ck,4); return view(b,24,`밸브 움직임 ${num1(jit(b.o))}`); }}
  ]});
}
