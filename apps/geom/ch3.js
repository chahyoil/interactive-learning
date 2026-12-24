"use strict";
/* ═════════ 3장 파동 ═════════
   KEEP["synthesis"]에 단계를 더하고, WAVE, BEAT, SQUAREW, LISSA를 만들어요.
   새 부품: geom3Spring(용수철과 추), geom3Swing(그네), geom3Fork(소리굽쇠) */

ART.geom3Spring=(w,d,h,o)=>{
  const cx=w/2, cy=d/2, top=h-14, mh=34, mz=h*.36+(o.u||0)*h*.13, zb=mz+mh, coil=[[cx,cy,top],[cx,cy,top-10]];
  for(let i=0;i<10;i++) coil.push([cx+(i%2?-1:1)*w*.26,cy,top-10-(top-10-zb-10)*(i+.5)/10]);
  coil.push([cx,cy,zb+10],[cx,cy,zb]);
  return cube(0,0,top,w,d,14,MAT.steel)+line(coil,"var(--outline)",5)+line(coil,"#c4cfdb",2.6)+cube(cx-w*.3,cy-d*.3,mz,w*.6,d*.6,mh,MAT.acc);
};
SIZE.geom3Spring=[70,60,190];
ART.geom3Swing=(w,d,h,o)=>{
  const px=w/2, top=h-12, a=o.a||0, L=h*.78, bx=px+L*Math.sin(a), bz=top-L*Math.cos(a), y1=d*.2, y2=d*.8;
  return cube(px-5,0,0,10,9,top,MAT.steel)+cube(px-5,0,top,10,d,12,MAT.steel)+cube(px-5,d-9,0,10,9,top,MAT.steel)
    +line([[px,y1,top],[bx,y1,bz+8]],"#35445f",2.2)+line([[px,y2,top],[bx,y2,bz+8]],"#35445f",2.2)+cube(bx-11,y1,bz,22,y2-y1,8,MAT.sun);
};
SIZE.geom3Swing=[110,70,190];
ART.geom3Fork=(w,d,h,o)=>{
  const m=MAT[o.m||"steel"], g=(o.v||0)*w*.05, y=d*.3, t=d*.4, pw=w*.17, c=w*.5;
  return cube(c-pw/2,y,0,pw,t,h*.34,m)+cube(c-pw*1.6,y,h*.32,pw*3.2,t,h*.08,m)+cube(c-pw*1.6-g,y,h*.38,pw,t,h*.58,m)+cube(c+pw*.6+g,y,h*.38,pw,t,h*.58,m);
};
SIZE.geom3Fork=[60,40,120];

const [WAVE,BEAT,SQUAREW,LISSA]=(()=>{
  const PI=Math.PI, tau=2*PI, {sin,cos,abs,sqrt}=Math, rad=d=>d*PI/180, fm=(v,n=2)=>String(+v.toFixed(n));
  const ap=v=>abs(v*100-Math.round(v*100))>1e-6?"약 ":"";
  const hands="직접 해보기";
  // 화면과 나란한 평면 위에 그려요. u는 가로, v는 세로예요.
  const xy=(u,v)=>[u/(2*C),-u/(2*C),200+v];
  const ln=(a,tone="solid",over=0)=>({p:a.map(([u,v])=>xy(u,v)),tone,over});
  const ser=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const dotAt=(id,u,v,tone="sun",r=8)=>{ const [x,y,z]=xy(u,v); return {id,...WHEEL,x:x-r,y:y-3,z:z-r,w:2*r,h:2*r,d:6,tone:tone+" thin"}; };
  const tg=(id,u,v,text,tone="mute")=>{ const [x,y,z]=xy(u,v); return {id,x,y,z,dy:0,text,tone}; };
  // 그래프 틀: T초 길이, t0에서 시작, 세로는 sc칸씩
  function mk(o={}){
    const {u0=-290,u1=290,v0=0,sc=60,T=1,t0=0,n=4,hh=2,unit="초",lab=1,id="g",dec=2}=o;
    const X=t=>u0+(u1-u0)*(t-t0)/T, Y=y=>v0+sc*y, W=[], L=[], B=[];
    for(let i=0;i<=n;i++){ const t=t0+T*i/n; W.push(ln([[X(t),Y(-hh)],[X(t),Y(hh)]],"mute")); if(lab&&i%2===0) L.push(tg(id+"t"+i,X(t),Y(-hh)-30,abs(t)<1e-9?"0":fm(t,dec)+unit)); }
    W.push(ln([[u0,Y(0)],[u1,Y(0)]],"solid"));
    const p={X,Y,W,L,B,V:[xy(u0-40,Y(-hh)-60),xy(u1+40,Y(hh)+30)],
      c(f,tone="acc",np=640){ W.push(ln(ser(np,q=>{ const t=t0+T*q; return [X(t),Y(f(t))]; }),tone)); return p; },
      h(y,tone="mute"){ W.push(ln([[u0,Y(y)],[u1,Y(y)]],tone)); return p; },
      vl(t,tone="",a=-hh,b=hh){ W.push(ln([[X(t),Y(a)],[X(t),Y(b)]],tone)); return p; },
      d(i,t,y,tone="sun",r=8){ B.push(dotAt(i,X(t),Y(y),tone,r)); return p; },
      t(i,t,y,text,tone="mute",off=0){ L.push(tg(i,X(t),Y(y)+off,text,tone)); return p; }};
    return p;
  }
  const mg=(...a)=>({B:a.flatMap(p=>p.B||[]),W:a.flatMap(p=>p.W||[]),L:a.flatMap(p=>p.L||[]),V:a.flatMap(p=>p.V||[])});
  const sl=(S,k,label,min,max,unit="",step=1,l,r)=>range(label,k,S[k],min,max,step,fm(S[k])+unit,l??min+unit,r??max+unit);
  const run=(S,dt)=>{ S.t+=dt*.4; return true; };
  const pb=(text="움직여 보기")=>playBtn("run",text,16);

  /* ───────────────── 진폭·주기·위상 ───────────────── */
  const WAVE=(()=>{
    const init=()=>({step:0,A:2,Ti:2,f:2,ph:90,a5:1,f5:1,p5:0,g5:0,f6:2,amp:2,g8:0,ans:-1,t:0});
    const TL=[.25,.5,1,2], T5=[[2,3,90],[1,2,180],[3,1,45]], V0=2, TP=2*PI*sqrt(1/9.8);
    // 보기 목록의 [진폭, 진동수, 위상]. ok번째가 정답이에요.
    const M8=[{t:[2,2,0],ok:1,o:[[1,2,0],[2,2,0],[2,1,0]]},{t:[1,3,90],ok:0,o:[[1,3,90],[1,3,0],[1,2,90]]},{t:[3,1,180],ok:2,o:[[2,1,180],[3,1,0],[3,1,180]]}];
    const val=(A,f,p,t)=>A*sin(tau*f*t+rad(p));
    const fo=(A,f,p)=>`y = ${A>1?A+" ":""}sin(360° × ${f} × t${p?` + ${p}°`:""})`;
    const lam=S=>V0/S.f6;
    const s1=S=>{ const A=S.A, p=mk({T:2,sc:42,hh:3.3,id:"a"}); p.h(A).h(-A).c(t=>A*sin(tau*t)).d("d0",.25,A).d("d1",.75,-A,"acc");
      p.W.push(ln([[p.X(.25),p.Y(0)],[p.X(.25),p.Y(A)]],"sun thick")); p.t("l0",.25,A,"꼭대기 +"+A,"mute",30).t("l1",.5,-A,"골짜기 −"+A,"mute",-30).t("l2",.46,A/2,"진폭 "+A,"sun"); return mg(p); };
    const s2=S=>{ const T=TL[S.Ti], p=mk({T:2,sc:60,hh:1.9,id:"a"}); p.c(t=>sin(tau*t/T)).d("d0",0,0,"sun",7).d("d1",T,0,"sun",7);
      p.W.push(ln([[p.X(0),p.Y(1.5)],[p.X(T),p.Y(1.5)]],"sun thick"),ln([[p.X(0),p.Y(1.35)],[p.X(0),p.Y(1.65)]],"sun"),ln([[p.X(T),p.Y(1.35)],[p.X(T),p.Y(1.65)]],"sun")); p.t("l0",T/2,1.5,"한 주기 "+T+"초","sun",30); return mg(p); };
    const s3=S=>{ const f=S.f, p=mk({T:1,sc:60,hh:1.9,id:"a"}); p.c(t=>sin(tau*f*t)); for(let k=0;k<f;k++) p.d("k"+k,(k+.25)/f,1,"sun",7); p.t("l0",.5,1.6,"1초에 "+f+"번","sun",0); return mg(p); };
    const s4=S=>{ const c=.25-S.ph/360, p=mk({T:2,t0:-.5,sc:60,hh:1.9,lab:0,id:"a"}); p.vl(0,"solid").c(t=>sin(tau*t),"mute").c(t=>sin(tau*t+rad(S.ph)),"acc").d("d0",.25,1,"dark",7);
      p.t("z0",0,-1.9,"0초","mute",-30).t("z1",1,-1.9,"1초","mute",-30).t("l0",.25,1,"기준","mute",30);
      if(S.ph>0){ p.d("d1",c,1,"sun",8); p.W.push(ln([[p.X(c),p.Y(1.6)],[p.X(.25),p.Y(1.6)]],"sun thick")); p.t("l1",(c+.25)/2,1.6,"φ "+S.ph+"°","sun",42); } return mg(p); };
    const s5=S=>{ const [A,f,q]=T5[S.g5], ok=S.a5===A&&S.f5===f&&S.p5===q, p=mk({T:1,sc:32,hh:3.4,id:"a"}); p.c(t=>val(A,f,q,t),"").c(t=>val(S.a5,S.f5,S.p5,t),"acc");
      if(ok) p.t("ok",.5,3.3,"딱 맞았어요!","sun"); else p.t("ok",.5,3.3,"점선이 목표예요","mute"); return mg(p); };
    const s6=S=>{ const L=lam(S), f=S.f6, p=mk({T:4,unit:" m",dec:0,sc:50,hh:1.6,id:"a"}), y=x=>sin(tau*(x/L-f*S.t)), x1=(((L*(.25+f*S.t))%L)+L)%L;
      p.c(y).d("bu",2,y(2),"sun",9); p.W.push(ln([[p.X(x1),p.Y(1.35)],[p.X(x1+L),p.Y(1.35)]],"sun thick"),ln([[p.X(x1),p.Y(1.2)],[p.X(x1),p.Y(1.5)]],"sun"),ln([[p.X(x1+L),p.Y(1.2)],[p.X(x1+L),p.Y(1.5)]],"sun"));
      p.t("l0",x1+L/2,1.35,"파장 "+ap(L)+fm(L)+" m","sun",30); return mg(p); };
    const s7=S=>{ const tt=S.t, A=S.amp, tm=tt%4, sp=part("geom3Spring","sp",-167,167,{u:A/3*cos(tau*tt/2)}), sw=part("geom3Swing","sw",-92,92,{a:rad(5*A)*cos(tau*tt/TP)});
      const pu=mk({u0:-60,u1:320,v0:-50,sc:15,hh:3.3,T:4,lab:0,id:"h"}), pl=mk({u0:-60,u1:320,v0:-150,sc:15,hh:3.3,T:4,id:"i"});
      pu.c(t=>A*cos(tau*t/2)).d("m0",tm,A*cos(tau*tm/2),"acc",7); pl.c(t=>A*cos(tau*t/TP),"sun").d("m1",tm,A*cos(tau*tm/TP),"sun",7);
      const o=mg(pu,pl); o.B.push(sp,sw); o.L.push(under(sp,"용수철"),under(sw,"그네")); return o; };
    const s8=S=>{ const m=M8[S.g8], [A,f,q]=m.t, p=mk({T:1,sc:46,hh:3.3,id:"a"}); for(const k of [1,2,3]) p.h(k).h(-k);
      if(S.ans>=0){ const [a,b,c]=m.o[S.ans]; p.c(t=>val(a,b,c,t),"sun thick"); } p.c(t=>val(A,f,q,t),"acc");
      for(const k of [1,3]) p.t("y"+k,-.07,k,String(k)); return mg(p); };
    return {id:"wave",title:"진폭·주기·위상",sub:"파도의 키와 빠르기, 출발하는 자리를 슬라이더로 바꾸며 식까지 읽어요.",legend:SIM,
      key:"진폭 주기 진동수 위상 파장 헤르츠 사인 용수철 그네 파도 식",
      init,enter:S=>{ S.t=0; S.ans=-1; },acts:{run,tgt:S=>{ S.g5=(S.g5+1)%3; }},
      goals:[["진폭과 주기 읽기",0],["진동수와 주기의 관계",2],["위상으로 옆으로 밀기",3],["식 y = A sin(…) 읽기",4],["파장과 속도",5],["그래프에서 식 찾기",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["진폭",S.A+"칸"],["꼭대기","+"+S.A],["골짜기","−"+S.A]];
        if(s===1) return [["주기",TL[S.Ti]+"초"],["2초 동안",2/TL[S.Ti]+"번",1]];
        if(s===2) return [["진동수",S.f+" Hz"],["주기",ap(1/S.f)+fm(1/S.f)+"초",1]];
        if(s===3) return [["위상",S.ph+"°"],["밀린 시간",fm(S.ph/360)+"초",1]];
        if(s===4){ const [A,f,q]=T5[S.g5]; return [["진폭",S.a5+(S.a5===A?" ✓":"")],["진동수",S.f5+" Hz"+(S.f5===f?" ✓":"")],["위상",S.p5+"°"+(S.p5===q?" ✓":"")]]; }
        if(s===5) return [["진동수",S.f6+" Hz"],["파장",ap(lam(S))+fm(lam(S))+" m",1],["속도","2 m/s"]];
        if(s===6) return [["용수철 주기","2.00초"],["그네 주기",fm(TP)+"초"],["당긴 크기",S.amp]];
        return [["고른 그래프",S.g8+1+"번"],["고른 식",S.ans<0?"아직":"확인했어요",1]]; },
      steps:[
        {n:"진폭",k:hands,h:"파도의 키부터 정해요",b:"<p>잔잔한 연못과 큰 파도는 오르내리는 폭이 달라요. 가운데 선에서 꼭대기까지의 높이를 <b>진폭</b>이라고 해요.</p><p>골짜기도 같은 깊이만큼 내려가요.</p>",
         c:S=>ctl(sl(S,"A","진폭",.5,3,"칸",.5))+`<p>꼭대기는 +${S.A}, 골짜기는 −${S.A}예요. 꼭대기에서 골짜기까지는 ${2*S.A}칸이에요.</p>`,scene:s1},
        {n:"주기",k:hands,h:"한 번 출렁이는 시간",b:"<p>파도가 올라갔다 내려와 처음 모양이 되는 데 걸리는 시간이 <b>주기</b>예요. 단위는 초예요.</p>",
         c:S=>ctl(range("주기","Ti",S.Ti,0,3,1,TL[S.Ti]+"초","짧게","길게"))+`<p>2초 동안 <b>${2/TL[S.Ti]}번</b> 출렁여요. 주기가 짧을수록 촘촘해요.</p>`,scene:s2},
        {n:"진동수",k:hands,h:"1초에 몇 번일까요?",b:"<p>1초 동안 출렁이는 횟수가 <b>진동수</b>예요. 단위는 헤르츠(Hz)예요. 1초에 3번이면 3 Hz예요.</p>",
         c:S=>ctl(sl(S,"f","진동수",1,5," Hz"))+`<p>1초에 ${S.f}번이니 한 번에 1 ÷ ${S.f} = <b>${ap(1/S.f)}${fm(1/S.f)}초</b>예요. 진동수 × 주기 = 1이에요.</p>`,
         r:"심장이 1분에 60번 뛰면 1초에 한 번이라 1 Hz예요. 되풀이되는 일이면 파도가 아니어도 같은 말을 써요.",scene:s3},
        {n:"위상",k:hands,h:"출발하는 자리를 바꿔요",legend:"점선 없이, 검은 점이 기준 파도의 꼭대기예요.",b:"<p>같은 파도도 출발하는 자리가 달라요. 한 주기를 360°로 보고 어디서 시작하는지 각으로 말한 게 <b>위상</b>이에요.</p>",
         c:S=>ctl(sl(S,"ph","위상",0,180,"°",15))+`<p>${S.ph}°는 한 주기의 ${fm(S.ph/360)}만큼이에요. 파도가 왼쪽으로 ${fm(S.ph/360)}초 밀려요.</p>`,
         r:"180°이면 마루와 골이 서로 뒤바뀐 파도가 돼요. 360°는 한 바퀴라서 0°와 같아요.",scene:s4},
        {n:"식 읽기",k:hands,h:"세 숫자로 파도를 정해요",b:"<p>파도는 세 숫자로 정해져요. <b>y = A sin(360° × f × t + φ)</b>에서 A는 진폭, f는 진동수, φ는 위상이에요.</p>",
         c:S=>{ const [A,f,q]=T5[S.g5], ok=S.a5===A&&S.f5===f&&S.p5===q; return ctl(act("tgt","다른 목표 ("+(S.g5+1)+" / 3)",1)+sl(S,"a5","A",1,3)+sl(S,"f5","f",1,4," Hz")+sl(S,"p5","φ",0,315,"°",45))+`<p>${fo(S.a5,S.f5,S.p5)}${ok?" <b>맞았어요!</b>":""}</p>`; },scene:s5},
        {n:"파장",k:hands,h:"파도는 얼마나 멀리 갈까요?",legend:"속도 2 m/s는 설명을 위해 정한 값이에요.",b:"<p>사진처럼 멈춰 보면 마루에서 다음 마루까지의 거리가 <b>파장</b>이에요. 줄을 따라 1초에 2 m 가는 파도라고 해 봐요.</p>",
         c:S=>ctl(sl(S,"f6","진동수",1,4," Hz")+pb())+`<p>파장 = 속도 ÷ 진동수 = 2 ÷ ${S.f6} = <b>${ap(lam(S))}${fm(lam(S))} m</b></p><p>파장 × 진동수 = 2 m/s로 늘 같아요.</p>`,
         r:"소리는 공기 속에서 1초에 약 340 m를 가요. 440 Hz 소리의 파장은 약 0.77 m예요.",scene:s6},
        {n:"용수철·그네",k:hands,h:"둘 다 사인으로 흔들려요",legend:"용수철의 단단함은 주기가 2초가 되게 정했어요. 그네는 줄 1 m로 계산했어요.",b:"<p>용수철에 매단 추와 그네는 오가는 모습이 닮았어요. 둘 다 높이의 변화가 <b>사인 모양</b>이에요.</p>",
         c:S=>ctl(sl(S,"amp","당긴 크기",1,3,"",1)+pb("흔들기"))+`<p>크게 당겨도 작게 당겨도 주기는 약 2초 그대로예요. 바뀌는 건 진폭뿐이에요.</p>`,
         r:"그네를 아주 크게 당기면 주기가 조금 길어져요. 줄이 4배 길면 주기는 2배가 돼요.",scene:s7},
        {n:"식 찾기",k:hands,h:"그래프를 보고 식을 골라요",legend:"눈금은 가로 0.25초, 세로 1칸이에요.",b:"<p>그래프에서 키, 한 주기, 시작 자리를 읽으면 식이 나와요. 그래프를 고르고 맞는 식을 찾아보세요.</p>",
         c:S=>{ const m=M8[S.g8]; return ctl(picks("그래프","g8",["1번","2번","3번"],S.g8)+picks("식","ans",m.o.map(o=>fo(...o)),S.ans))+(S.ans<0?"<p>노란 선이 고른 식의 그래프예요.</p>":`<p>${S.ans===m.ok?"<b>맞아요!</b> 두 선이 딱 겹쳐요.":"<b>아쉬워요.</b> 노란 선이 어긋나요. 진폭, 횟수, 위상을 다시 읽어 봐요."}</p>`); },
         r:"실제 신호도 이렇게 몇 개의 숫자로 요약해요. 소리와 신호는 signal 앱에서 이어져요.",scene:s8}
      ],changed:(S,k)=>{ if(k==="g8") S.ans=-1; }};
  })();

  /* ───────────────── 비슷한 두 소리의 울렁임 ───────────────── */
  const BEAT=(()=>{
    const F1=440, BASE=20, PAIRS=[[330,331],[440,442],[523,526],[262,266]];
    const init=()=>({step:0,f2:442,dl:2,t:0,pr:1,my:437,n6:1,gs:-1});
    const sum=(d,t)=>sin(tau*BASE*t)+sin(tau*(BASE+d)*t), env=(d,t)=>2*abs(cos(PI*d*t));
    const sum3=(n,t)=>seq(n,k=>sin(tau*(BASE+2*k)*t)).reduce((a,b)=>a+b,0)/n;
    const env3=(n,t)=>{ const s=abs(sin(PI*2*t)); return s<1e-6?1:abs(sin(n*PI*2*t)/(n*s)); };
    const forks=(S,d)=>{ const a=part("geom3Fork","fa",-173,173,{v:cos(tau*BASE*S.t),m:"acc"}), b=part("geom3Fork","fb",-121,121,{v:cos(tau*(BASE+d)*S.t),m:"sun"}); return [a,b]; };
    const ctlPlay=(inner,txt)=>ctl(inner+playBtn("run",txt,16));
    const s1=S=>{ const d=S.f2-F1, p=mk({u0:-110,u1:320,v0:10,sc:34,hh:1.1,lab:0,id:"a"}), q=mk({u0:-110,u1:320,v0:-95,sc:34,hh:2.1,lab:1,id:"b"});
      p.c(t=>sin(tau*BASE*t),"solid").c(t=>sin(tau*(BASE+d)*t),"sun"); q.c(t=>sum(d,t),"acc");
      const [a,b]=forks(S,d), o=mg(p,q); o.B.push(a,b); o.L.push(under(a,"A "+F1+" Hz"),above(b,"B "+S.f2+" Hz")); o.V.push(xy(-340,-20)); return o; };
    const s2=S=>{ const d=S.dl, p=mk({u0:-170,u1:320,v0:-60,sc:34,hh:2.3,id:"a"}), m=env(d,S.t%1);
      p.c(t=>env(d,t),"sun").c(t=>-env(d,t),"sun").c(t=>sum(d,t),"acc").vl(S.t%1,"").d("d0",S.t%1,sum(d,S.t%1),"acc",8).t("l0",.88,2.1,"겉모양","sun",28);
      const bar=part("bar","vol",-167,167,{h:6+m*45,m:"sun",w:56,d:50}), o=mg(p); o.B.push(bar); o.L.push(under(bar,"소리 크기")); return o; };
    const s3=S=>{ const [a,b]=PAIRS[S.pr], d=b-a, p=mk({u0:-290,u1:290,v0:-60,sc:34,hh:2.3,id:"a"});
      p.c(t=>env(d,t),"sun").c(t=>-env(d,t),"sun").c(t=>sum(d,t),"acc");
      for(let k=0;k<d;k++){ p.d("q"+k,(k+.5)/d,0,"dark",7); p.t("n"+k,(k+.5)/d,0,String(k+1),"sun",-30); }
      p.t("pair",.5,2.3,a+" Hz + "+b+" Hz","mute",30); return mg(p); };
    const s4=S=>{ const d=S.my-F1, p=mk({u0:-110,u1:320,v0:-60,sc:34,hh:2.3,id:"a"}), s=part("geom3Fork","fa",-173,173,{v:cos(tau*BASE*S.t),m:"acc"}), q=part("geom3Fork","fb",-121,121,{v:cos(tau*(BASE+d)*S.t),m:"sun"});
      p.c(t=>env(d,t),"sun").c(t=>-env(d,t),"sun").c(t=>sum(d,t),"acc").t("st",.5,2.3,d?"울림 "+abs(d)+"번":"울림이 사라졌어요",d?"mute":"sun",30);
      const o=mg(p); o.B.push(s,q); o.L.push(under(s,"기준 "+F1+" Hz"),above(q,"내 소리 "+S.my+" Hz")); o.V.push(xy(-340,-20)); return o; };
    const s5=S=>{ const d=3, t=S.t%1, a=mk({u0:-290,u1:290,v0:70,sc:30,hh:1.2,lab:0,id:"a"}), b=mk({u0:-290,u1:290,v0:-30,sc:30,hh:2.2,lab:0,id:"b"});
      a.c(x=>sin(tau*BASE*x),"solid").c(x=>sin(tau*(BASE+d)*x),"sun").d("d0",t,sin(tau*BASE*t),"dark",6).d("d1",t,sin(tau*(BASE+d)*t),"sun",6);
      b.c(x=>sum(d,x),"acc").d("d2",t,sum(d,t),"acc",8).t("ph",.5,-2.2,fm(t)+"초 · 위상 차 "+(Math.round(360*d*t)%360)+"°","sun",-30);
      b.W.push(ln([[b.X(t),a.Y(-1.2)],[b.X(t),b.Y(2.2)]],"")); return mg(a,b); };
    const s6=S=>{ const n=S.n6+2, p=mk({u0:-290,u1:290,v0:-50,sc:60,hh:1.3,id:"a"});
      p.c(t=>env3(n,t),"sun").c(t=>-env3(n,t),"sun").c(t=>sum3(n,t),"acc").t("l0",.5,1.3,n+"개를 더했어요","mute",28); return mg(p); };
    const s7=S=>{ const X=f=>(f-F1)*36, o={B:[],W:[],L:[],V:[xy(-330,-80),xy(330,80)]}, sel=S.gs, hi=i=>sel<0?"dark":sel===i?"sun":"ghost";
      for(let f=434;f<=446;f++) o.W.push(ln([[X(f),-10],[X(f),10]],"mute")); o.W.push(ln([[X(434),0],[X(446),0]],"solid"));
      o.B.push(dotAt("r",X(F1),0,"acc",11),dotAt("c0",X(437),0,hi(0),9),dotAt("c1",X(443),0,hi(1),9));
      o.L.push(tg("lr",X(F1),-36,"기준 "+F1+" Hz","sun"),tg("l0",X(437),36,sel===0?"437 Hz":"437 Hz?",sel===0?"sun":"mute"),tg("l1",X(443),36,sel===1?"443 Hz":"443 Hz?",sel===1?"sun":"mute"));
      if(sel>=0){ const c=sel?443:437; o.B.push(dotAt("af",X(c+1),0,"sun",7)); o.W.push({...ln([[X(c)+14,0],[X(c+1)-12,0]],"sun"),arrow:1}); o.L.push(tg("lb",X(c+1),82,"조인 뒤 "+(sel?4:2)+"번","sun")); }
      return o; };
    return {id:"beat",title:"비슷한 두 소리의 울렁임",sub:"진동수가 조금 다른 두 파도가 만나 커졌다 작아졌다 하는 모습을 따라가요.",legend:"그림의 물결은 보기 쉽게 천천히 그렸어요. 진동수의 차이는 그대로예요.",
      key:"맥놀이 울림 진동수 차이 조율 소리굽쇠 겉모양",
      init,enter:S=>{ S.t=0; S.gs=-1; },acts:{run:(S,dt)=>{ S.t+=dt*.25; return true; }},
      goals:[["두 소리를 더하기",0],["울림 횟수는 진동수의 차",2],["울림으로 소리 맞추기",3],["커지고 작아지는 순간",4],["여러 소리를 더하기",5],["높은지 낮은지 알아내기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["첫째 소리",F1+" Hz"],["둘째 소리",S.f2+" Hz"],["차이",S.f2-F1+" Hz",1]];
        if(s===1) return [["울림",S.dl+"번 / 초",1],["지금 크기",fm(env(S.dl,S.t%1))]];
        if(s===2){ const [a,b]=PAIRS[S.pr]; return [["두 소리",a+" · "+b],["울림",b-a+"번 / 초",1]]; }
        if(s===3) return [["울림",abs(S.my-F1)+"번 / 초",1],["내 소리",S.my+" Hz"],["상태",S.my<F1?"낮아요":S.my>F1?"높아요":"맞아요"]];
        if(s===4){ const t=S.t%1, g=Math.round(360*3*t)%360; return [["시각",fm(t)+"초"],["위상 차",g+"°"],["합친 높이",fm(sum(3,t))]]; }
        if(s===5) return [["더한 소리",S.n6+2+"개"],["큰 소리","1초에 2번",1]];
        return [["울림","3번 / 초"],["조인 뒤",S.gs<0?"아직":S.gs?"4번":"2번",1]]; },
      steps:[
        {n:"두 소리",k:hands,h:"두 소리굽쇠를 함께 울려요",legend:"검은 선은 A, 노란 선은 B, 붉은 선은 합친 소리예요.",b:"<p>소리굽쇠 두 개가 있어요. A는 440 Hz이고 B는 조금 달라요. 함께 울리면 두 파도가 포개져요.</p>",
         c:S=>ctlPlay(sl(S,"f2","B의 진동수",441,448," Hz"),"울려 보기")+`<p>차이는 ${S.f2-F1} Hz예요. 붉은 선이 어떻게 생겼는지 보세요.</p>`,scene:s1},
        {n:"겉모양",k:hands,h:"소리가 커졌다 작아졌다 해요",legend:"노란 선이 합친 파도의 겉모양이에요.",b:"<p>합친 파도를 멀리서 보면 큰 물결 같은 <b>겉모양</b>이 보여요. 소리의 크기는 이 겉모양을 따라 변해요.</p>",
         c:S=>ctlPlay(sl(S,"dl","진동수 차이",1,6," Hz"),"재생")+`<p>커졌다 작아지기를 1초에 <b>${S.dl}번</b> 되풀이해요. 이 울렁임이 <b>맥놀이</b>예요.</p>`,scene:s2},
        {n:"횟수",k:hands,h:"울림 횟수는 차이와 같아요",legend:"숫자는 소리의 예시예요. 그림의 물결은 천천히 그렸어요.",b:"<p>맥놀이는 1초에 몇 번일까요? 두 진동수를 빼 보면 알 수 있어요.</p>",
         c:S=>{ const [a,b]=PAIRS[S.pr]; return ctl(picks("두 소리","pr",PAIRS.map(p=>p[0]+" · "+p[1]+" Hz"),S.pr))+`<p>${b} − ${a} = <b>${b-a}</b>이니 조용해지는 순간이 1초에 ${b-a}번 와요.</p>`; },
         r:"실제 소리는 440 Hz처럼 아주 빨리 떨려서 눈에는 안 보여요. 대신 귀로 크기가 천천히 변하는 걸 들어요.",scene:s3},
        {n:"조율",k:hands,h:"울림이 사라질 때까지 맞춰요",b:"<p>악기를 조율할 때 이 울림을 써요. 기준 소리와 내 소리를 함께 내고, 울림이 느려지는 쪽으로 줄을 돌려요.</p>",
         c:S=>{ const d=S.my-F1; return ctlPlay(range("내 소리","my",S.my,436,444,1,S.my+" Hz","436","444"),"울려 보기")+`<p>${d?`울림이 1초에 <b>${abs(d)}번</b>이에요. 기준보다 ${d<0?"낮아서 줄을 더 조여야":"높아서 줄을 풀어야"} 해요.`:"울림이 <b>사라졌어요</b>. 두 소리가 같아졌어요."}</p>`; },
         r:"조율기는 마이크로 진동수를 직접 재서 몇 Hz 차이인지 바로 보여 줘요.",scene:s4},
        {n:"만나는 때",k:hands,h:"마루끼리 만나면 커져요",legend:"위쪽은 두 파도, 아래쪽은 합이에요. 두 소리의 차이는 3 Hz예요.",b:"<p>소리가 커질 때와 작아질 때는 두 파도가 만나는 모습이 달라요. 시각을 움직여 보세요.</p>",
         c:S=>{ const t=S.t%1, g=Math.round(360*3*t)%360, near=g<=30||g>=330?0:abs(g-180)<=30?1:2; return ctlPlay(range("시각","t",+t.toFixed(2),0,1,.01,fm(t)+"초","0초","1초"),"재생")+`<p>위상 차 ${g}°: ${["마루와 마루가 만나요. 합이 <b>커져요</b>.","마루와 골이 만나요. 합이 <b>거의 0</b>이에요.","가운데쯤이라 합이 보통이에요."][near]}</p>`; },scene:s5},
        {n:"세 개",k:hands,h:"소리를 더 많이 더하면요?",legend:"이웃한 소리는 2 Hz씩 달라요. 높이는 개수로 나눠 맞췄어요.",b:"<p>비슷한 소리를 더 많이 더하면 어떨까요? 이웃한 소리의 차이는 2 Hz로 같게 둬요.</p>",
         c:S=>ctl(picks("더하는 소리","n6",["2개","3개","4개","5개"],S.n6))+`<p>${S.n6+2}개를 더했어요. 큰 소리는 1초에 2번이고, 개수가 늘수록 <b>짧고 또렷해요</b>.</p>`,
         r:"진동수를 같은 간격으로 늘어놓고 더하면 짧은 펄스를 만들 수 있어요. 음의 높낮이와 음계는 music 앱에서 이어져요.",scene:s6},
        {n:"어느 쪽",k:hands,h:"높은지 낮은지 알아내요",b:"<p>울림이 1초에 3번인데 기준은 440 Hz예요. 내 소리는 437 Hz일까요, 443 Hz일까요?</p><p>줄을 살짝 조여 소리를 높여 보면 알 수 있어요.</p>",
         c:S=>ctl(picks("줄을 조였더니","gs",["울림이 느려졌어요","울림이 빨라졌어요"],S.gs))+`<p>${S.gs<0?"어느 쪽인지 골라 보세요.":S.gs?"소리가 높아졌는데 울림이 늘었으니 처음부터 <b>높았어요</b>. 443 Hz예요.":"소리가 높아졌는데 울림이 줄었으니 처음에는 <b>낮았어요</b>. 437 Hz예요."}</p>`,
         r:"소리만 듣고는 높은지 낮은지 몰라요. 하나를 바꿔 보고 울림이 어떻게 변하는지가 단서예요.",scene:s7}
      ]};
  })();

  /* ───────────────── 사인으로 사각 파 만들기 ───────────────── */
  const SQUAREW=(()=>{
    const init=()=>({step:0,t:0,a1:1,n3:3,rule:1,c2:0,n6:5,sh7:0,n7:3,sh8:0});
    const sqW=t=>(((t%1)+1)%1)<.5?1:-1, sawW=t=>2*((((t+.5)%1)+1)%1-.5), triW=t=>2/PI*Math.asin(sin(tau*t));
    const odd=n=>seq(n,i=>2*i+1);
    const SH=[{name:"사각 파",tg:sqW,ks:n=>odd(n).map(k=>[k,4/(PI*k)])},
      {name:"톱니 파",tg:sawW,ks:n=>seq(n,i=>i+1).map(k=>[k,2/PI*(k%2?1:-1)/k])},
      {name:"삼각 파",tg:triW,ks:n=>odd(n).map((k,i)=>[k,8/(PI*PI)*(i%2?-1:1)/(k*k)])}];
    const RULES=[["모두 같은 크기",k=>.5],["1 ÷ 홀수",k=>4/(PI*k)],["1 ÷ 홀수²",k=>4/(PI*k*k)]];
    const ps=(ks,t)=>ks.reduce((a,[k,c])=>a+c*sin(tau*k*t),0);
    const err=(f,g)=>{ let s=0; for(let i=0;i<400;i++){ const t=(i+.5)/400; s+=(f(t)-g(t))**2; } return s/400; };
    const peak=memo(n=>{ const ks=SH[0].ks(n); let m=0; for(let i=1;i<=2000;i++) m=Math.max(m,ps(ks,.25*i/2000)); return m; });
    const sqLine=p=>ln([[p.X(0),p.Y(1)],[p.X(.5),p.Y(1)],[p.X(.5),p.Y(-1)],[p.X(1),p.Y(-1)],[p.X(1),p.Y(1)],[p.X(1.5),p.Y(1)],[p.X(1.5),p.Y(-1)],[p.X(2),p.Y(-1)]],"");
    const base=(o={})=>mk({T:2,unit:"주기",sc:48,hh:1.8,id:"a",...o});
    const s1=S=>{ const t=S.t%2, v=sqW(t), p=base({u0:-170,u1:320,v0:-100,lab:1}), br=part("breaker","sw",-167,167,v>0?{}:{open:1});
      p.W.push(sqLine(p)); p.d("d0",t,v,"sun",8).vl(t,""); const o=mg(p); o.B.push(br); o.L.push(above(br,v>0?"켜짐 +1":"꺼짐 −1",{tone:v>0?"sun":"bad"})); return o; };
    const s2=S=>{ const p=base(); p.W.push(sqLine(p)); p.h(1).h(-1).c(t=>S.a1*sin(tau*t),"acc"); return mg(p); };
    const s3=S=>{ const ks=SH[0].ks(S.n3), p=base(); p.W.push(sqLine(p)); const [k,c]=ks.at(-1); p.c(t=>c*sin(tau*k*t),"sun"); p.c(t=>ps(ks,t),"acc"); return mg(p); };
    const s4=S=>{ const ks=odd(5).map(k=>[k,RULES[S.rule][1](k)]), p=base({hh:2.2,sc:44}); p.W.push(sqLine(p)); p.c(t=>ps(ks,t),"acc"); return mg(p); };
    const s5=S=>{ const ks=SH[0].ks(5), f=t=>ps(ks,t)+S.c2*sin(tau*2*t), p=base({hh:2.2,sc:44}); p.W.push(sqLine(p)); p.c(t=>-f(t+.5),"sun thick"); p.c(f,"acc"); return mg(p); };
    const s6=S=>{ const ks=SH[0].ks(S.n6), m=peak(S.n6), p=mk({T:.7,t0:-.1,lab:0,sc:80,hh:1.5,id:"a"});
      p.W.push(ln([[p.X(-.1),p.Y(-1)],[p.X(0),p.Y(-1)],[p.X(0),p.Y(1)],[p.X(.5),p.Y(1)],[p.X(.5),p.Y(-1)],[p.X(.6),p.Y(-1)]],"")); p.h(1).c(t=>ps(ks,t),"acc"); p.t("l0",.25,1,"높이 1","mute",-30); p.t("l1",.45,m,"가장 높은 곳 "+fm(m,2),"sun",32); return mg(p); };
    const s7=S=>{ const h=SH[S.sh7], ks=h.ks(S.n7), p=base(); p.c(h.tg,"").c(t=>ps(ks,t),"acc"); return mg(p); };
    const s8=S=>{ const ks=SH[S.sh8].ks(8), amp=seq(8,i=>{ const e=ks.find(q=>q[0]===i+1); return e?abs(e[1]):0; }), B=[], L=[];
      amp.forEach((a,i)=>{ const x=-245+i*70, b=part("bar","m"+i,x*.577+0,-x*.577,{w:36,d:36,h:Math.max(4,a*110),m:a?(S.sh8===1?"sun":"acc"):"off",grow:1}); B.push(b); L.push(under(b,i+1+"배")); if(i===0) L.push(above(b,fm(a),{tone:"sun",dy:-24})); });
      return {B,L,V:[[0,0,170],[-170,170,0],[170,-170,0]]}; };
    return {id:"squarew",title:"사인으로 사각 파 만들기",sub:"부드러운 사인파를 여러 개 더해서 모서리가 뾰족한 사각 파를 만들어요.",legend:SIM,
      key:"사각 파 톱니 파 삼각 파 홀수 배 푸리에 합성 깁스 사인파 더하기",
      init,enter:S=>{ S.t=0; },acts:{run:(S,dt)=>{ S.t+=dt*.5; return true; }},
      goals:[["사각 파의 모양",0],["사인 하나로 흉내 내기",1],["홀수 배를 더하기",2],["크기는 1 ÷ 홀수",3],["왜 홀수만 더할까",4],["모서리 옆에서 튀는 부분",5],["톱니와 삼각 파",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["지금 값",sqW(S.t%2)>0?"+1":"−1"],["모양","켜짐 / 꺼짐"]];
        if(s===1) return [["사인파의 키",S.a1],["틀린 정도",fm(err(t=>S.a1*sin(tau*t),sqW)),1]];
        if(s===2){ const ks=SH[0].ks(S.n3); return [["더한 파도",S.n3+"개"],["마지막",ks.at(-1)[0]+"배"],["틀린 정도",fm(err(t=>ps(ks,t),sqW)),1]]; }
        if(s===3){ const ks=odd(5).map(k=>[k,RULES[S.rule][1](k)]); return [["규칙",RULES[S.rule][0]],["틀린 정도",fm(err(t=>ps(ks,t),sqW)),1]]; }
        if(s===4){ const ks=SH[0].ks(5), f=t=>ps(ks,t)+S.c2*sin(tau*2*t); let m=0; for(let i=0;i<200;i++){ const t=(i+.5)/200; m=Math.max(m,abs(f(t)+f(t+.5))); } return [["2배 파도",fm(S.c2)],["어긋난 정도",fm(m),1]]; }
        if(s===5) return [["더한 파도",S.n6+"개"],["가장 높은 곳",fm(peak(S.n6),3),1],["넘은 정도",fm((peak(S.n6)-1)/2*100,1)+"%"]];
        if(s===6) return [["모양",SH[S.sh7].name],["더한 파도",S.n7+"개"],["틀린 정도",fm(err(t=>ps(SH[S.sh7].ks(S.n7),t),SH[S.sh7].tg)),1]];
        return [["모양",SH[S.sh8].name],["재료",SH[S.sh8].ks(8).filter(q=>q[0]<=8).length+"가지",1]]; },
      steps:[
        {n:"사각 파",k:"개념",h:"켜짐과 꺼짐만 오가요",b:"<p>전등 스위치를 켰다 껐다 하면 +1과 −1만 오가는 <b>사각 파</b>가 돼요. 오르내림이 순식간이라 모서리가 뾰족해요.</p>",
         c:S=>ctl(playBtn("run","스위치 눌러 보기",16))+`<p>사인파와 달리 중간 높이가 없어요. 이걸 사인파만으로 만들 수 있을까요?</p>`,scene:s1},
        {n:"첫 사인",k:hands,h:"사인 하나로 흉내 내요",legend:"점선이 사각 파, 붉은 선이 사인파예요.",b:"<p>사각 파를 사인파 하나로 흉내 내 봐요. 키를 바꾸며 사각 파와 가장 닮은 때를 찾아보세요.</p>",
         c:S=>{ const e=err(t=>S.a1*sin(tau*t),sqW); return ctl(range("사인파의 키","a1",S.a1,.8,1.6,.01,fm(S.a1),"낮게","높게"))+`<p>틀린 정도(작을수록 닮았어요): <b>${fm(e)}</b></p>${abs(S.a1-4/PI)<.02?"<p>딱 맞아요! 키는 4 ÷ π ≈ 1.27이에요.</p>":""}`; },
         r:"사각 파의 높이가 1일 때 가장 닮은 사인파는 키가 1.27쯤이라, 사각 파보다 살짝 높게 솟아요.",scene:s2},
        {n:"홀수 배",k:hands,h:"빠른 사인을 하나씩 보태요",legend:"노란 선은 방금 더한 파도예요.",b:"<p>진동수가 3배, 5배, 7배…인 사인파를 하나씩 보태면 모서리가 서요. 개수를 늘려 보세요.</p>",
         c:S=>{ const ks=SH[0].ks(S.n3); return ctl(sl(S,"n3","더한 파도",1,12,"개"))+`<p>방금 더한 파도는 진동수가 ${ks.at(-1)[0]}배예요. 틀린 정도는 <b>${fm(err(t=>ps(ks,t),sqW))}</b>예요.</p>`; },scene:s3},
        {n:"크기",k:hands,h:"빠를수록 작게 보태요",legend:"파도 5개를 더한 결과예요. 점선이 사각 파예요.",b:"<p>빠른 파도를 얼마나 크게 보태야 할까요? 세 가지 규칙을 견줘 보세요.</p>",
         c:S=>{ const f=RULES[S.rule][1], ks=odd(5).map(k=>[k,f(k)]); return ctl(picks("크기 규칙","rule",RULES.map(r=>r[0]),S.rule))+`<p>3배 파도의 크기는 <b>${fm(f(3))}</b>이에요${S.rule===1?" (1.27 ÷ 3)":""}. 틀린 정도는 ${fm(err(t=>ps(ks,t),sqW))}예요.</p>`; },
         r:"홀수 배 진동수의 파도를 1 ÷ (홀수)의 크기로 더하면 사각 파가 돼요.",scene:s4},
        {n:"짝수 배",k:hands,h:"2배 파도를 섞어 보면요?",legend:"노란 선은 반 주기 뒤의 모양을 위아래로 뒤집어 옮긴 거예요.",b:"<p>왜 홀수 배만 더할까요? 사각 파는 반 주기가 지나면 위아래가 뒤집혀요. 2배 파도를 섞고 확인해요.</p>",
         c:S=>ctl(sl(S,"c2","2배 파도의 크기",0,.6,"",.05))+`<p>${S.c2?"붉은 선과 노란 선이 어긋나요. 2배 파도는 반 주기 뒤에도 안 뒤집혀서 사각 파가 깨져요.":"붉은 선과 노란 선이 딱 겹쳐요. 홀수 배 파도는 반 주기 뒤에 뒤집혀요."}</p>`,scene:s5},
        {n:"튀는 곳",k:hands,h:"모서리 옆이 살짝 튀어요",legend:"한 주기의 앞쪽만 크게 봤어요. 점선이 사각 파예요.",b:"<p>모서리 바로 옆을 크게 보세요. 파도를 아무리 많이 더해도 모서리 옆에서 높이가 1을 넘어 튀어요.</p>",
         c:S=>ctl(sl(S,"n6","더한 파도",1,40,"개"))+`<p>가장 높은 곳은 <b>${fm(peak(S.n6),3)}</b>이에요. ${S.n6>=8?"개수를 늘려도 이 높이는 거의 그대로고 튀는 폭만 좁아져요.":"개수를 많이 늘려 보세요."}</p>`,
         r:"이걸 깁스 현상이라고 해요. 신호를 필터로 거를 때 모서리 옆이 출렁이는 것도 같은 까닭이에요.",scene:s6},
        {n:"다른 모양",k:hands,h:"톱니와 삼각도 만들어요",legend:"점선이 목표 모양, 붉은 선이 더한 결과예요.",b:"<p>재료를 바꾸면 다른 모양이 나와요. 모양을 고르고 개수를 늘려 보세요.</p>",
         c:S=>ctl(picks("만들 모양","sh7",SH.map(h=>h.name),S.sh7)+sl(S,"n7","더한 파도",1,10,"개"))+`<p>${["홀수 배만 더하고 크기는 1, ⅓, ⅕…이에요.","모든 정수 배를 더하고 크기는 1, ½, ⅓…이에요. 하나씩 건너 뒤집어서 더해요.","홀수 배만 더하고 크기는 1, ⅑, 1/25…이에요. 하나씩 건너 뒤집어서 더해요."][S.sh7]}</p>`,
         r:"전자 악기에서 쓰는 사각 파, 톱니 파, 삼각 파가 바로 이 모양들이에요.",scene:s7},
        {n:"재료표",k:hands,h:"재료를 막대로 보면요?",legend:"막대 높이는 사인파의 크기예요. 회색 막대는 쓰지 않는 재료예요.",b:"<p>모양을 만들 때 쓴 사인파의 크기를 막대로 세웠어요. 이 그림이 그 파도의 <b>재료표</b>예요.</p>",
         c:S=>ctl(picks("모양","sh8",SH.map(h=>h.name),S.sh8))+`<p>${["사각 파는 홀수 배만 있고 점점 작아져요.","톱니 파는 모든 배가 있고 점점 작아져요.","삼각 파는 홀수 배만 있고 아주 빨리 작아져요."][S.sh8]}</p>`,
         r:"거꾸로 소리를 재료로 나누어 보는 일은 signal 앱의 ‘주파수로 나누기’에서 이어져요.",scene:s8}
      ]};
  })();

  /* ───────────────── 두 방향 흔들림의 그림 ───────────────── */
  const LISSA=(()=>{
    const R=115, init=()=>({step:0,q:.2,t:0,dd:90,sz:0,rt:2,rt4:0,d4:45,m5:0,a5:-1,pd:1,fa:1,fb:1,fd:0,g7:0});
    const RT=[[1,2],[2,3],[3,2],[3,4]], RT4=[[1,2],[3,2]], M5=[{a:2,b:3,d:50,ok:0,o:[[2,3],[3,2],[3,4],[4,3]]},{a:3,b:4,d:35,ok:1,o:[[4,3],[3,4],[3,2],[2,3]]},{a:5,b:2,d:40,ok:1,o:[[2,5],[5,2],[5,3],[3,2]]}];
    const PD=[[1,1],[1,4],[4,9],[9,16]], T7=[[1,2,60],[3,2,30],[2,3,45]];
    const cv=(a,b,d,r=1,r0=R)=>ser(480,q=>[r0*sin(a*tau*q),r0*r*sin(b*tau*q+rad(d))]);
    const frame=(r0=R)=>ln([[-r0,-r0],[r0,-r0],[r0,r0],[-r0,r0],[-r0,-r0]],"mute");
    const shape=(d,r)=>{ const m=((d%180)+180)%180; return m===0?"선":m===90&&r===1?"원":"타원"; };
    const s1=S=>{ const q=S.q, x=R*sin(tau*q), y=R*sin(2*tau*q), W=[frame(),ln(cv(1,2,0),"mute"),ln(ser(Math.max(2,Math.round(240*q)),k=>[R*sin(tau*q*k),R*sin(2*tau*q*k)]),"acc"),ln([[x,-R-24],[x,y]],""),ln([[-R-24,y],[x,y]],"")];
      return {B:[dotAt("pt",x,y,"sun",9),dotAt("px",x,-R-24,"acc",7),dotAt("py",-R-24,y,"acc",7)],W,L:[tg("lx",0,-R-62,"가로 흔들림"),tg("ly",-R-100,0,"세로 흔들림")],V:[xy(-R-190,-R-90),xy(R+80,R+50)]}; };
    const s2=S=>{ const r=S.sz?.5:1, o={B:[],W:[frame(),ln(cv(1,1,S.dd,r),"acc")],L:[tg("nm",0,R+36,shape(S.dd,r),"sun")],V:[xy(-R-90,-R-70),xy(R+90,R+60)]}; o.B.push(dotAt("pt",0,R*r*sin(rad(S.dd)),"sun",9)); return o; };
    const s3=S=>{ const [a,b]=RT[S.rt]; return {B:[],W:[frame(),ln(cv(a,b,45),"acc")],L:[tg("nm",0,R+36,`가로 ${a}번 : 세로 ${b}번`,"sun")],V:[xy(-R-90,-R-70),xy(R+90,R+60)]}; };
    const s4=S=>{ const [a,b]=RT4[S.rt4]; return {B:[],W:[frame(),ln(cv(a,b,S.d4),"acc")],L:[tg("nm",0,R+36,`위상 차 ${S.d4}°`,"sun")],V:[xy(-R-90,-R-70),xy(R+90,R+60)]}; };
    const s5=S=>{ const {a,b,d}=M5[S.m5], B=[], th=rad(d); for(let m=0;m<a;m++){ const t=(PI/2+tau*m)/a; B.push(dotAt("r"+m,R,R*sin(b*t+th),"acc",7)); } for(let m=0;m<b;m++){ const t=(PI/2-th+tau*m)/b; B.push(dotAt("u"+m,R*sin(a*t),R,"sun",7)); }
      return {B,W:[frame(),ln(cv(a,b,d),"acc")],L:[tg("lr",R+82,0,"오른쪽 변","acc"),tg("lu",0,R+34,"위쪽 변","sun")],V:[xy(-R-60,-R-60),xy(R+160,R+70)]}; };
    const s6=S=>{ const [lx,ly]=PD[S.pd], n=Math.round(sqrt(ly)), m=Math.round(sqrt(lx)), q=(S.t/12)%1, pos=r=>[95*sin(n*tau*r),95*sin(m*tau*r+.9)], H=205;
      const path=ser(480,r=>pos(r)), done=ser(Math.max(2,Math.round(480*q)),r=>pos(r*q)), [bx,by]=pos(q);
      const tray=part("pad","tray",0,0,{w:250,d:250,h:6}), post=(id,x)=>({id,x:x-5,y:-5,z:0,w:10,d:10,h:H,tone:"dark"}), beam={id:"beam",x:-150,y:-5,z:H,w:300,d:10,h:10,tone:"dark"};
      return {B:[tray,post("p1",-145),post("p2",145),beam,{id:"bob",...CYL,x:bx-11,y:by-11,z:22,w:22,d:22,h:18,tone:"sun"}],
        W:[{p:path.map(([x,y])=>[x,y,8]),tone:"mute"},{p:done.map(([x,y])=>[x,y,8]),tone:"acc"},{p:[[0,0,H],[bx,by,40]],tone:"solid",over:1}],
        L:[{id:"nm",x:0,y:150,z:0,dy:34,text:`가로 줄 ${lx} · 세로 줄 ${ly}`,tone:"mute"},{id:"ra",x:0,y:-150,z:0,dy:-8,text:`진동수 ${n} : ${m}`,tone:"sun"}],V:[[-150,-150,H+20],[150,150,0]]}; };
    const s7=S=>{ const [a,b,d]=T7[S.g7], ok=S.fa===a&&S.fb===b&&S.fd===d;
      return {B:[],W:[frame(),ln(cv(a,b,d),""),ln(cv(S.fa,S.fb,S.fd),"acc")],L:[tg("nm",0,R+36,ok?"딱 맞았어요!":"점선이 목표예요",ok?"sun":"mute")],V:[xy(-R-90,-R-70),xy(R+90,R+60)]}; };
    return {id:"lissa",title:"두 방향 흔들림의 그림",sub:"가로와 세로로 따로 흔들리는 점이 그리는 그림을 따라가요.",legend:SIM,
      key:"리사주 곡선 진동수 비 위상 차이 진자 오실로스코프 타원 원",
      init,enter:S=>{ S.t=0; S.a5=-1; },acts:{run:(S,dt)=>{ S.t+=dt; return true; },q:(S,dt)=>{ S.q=(S.q+dt*.12)%1; return true; },spin:(S,dt)=>{ S.d4=(S.d4+dt*40)%360; return true; },tgt:S=>{ S.g7=(S.g7+1)%3; }},
      goals:[["가로와 세로를 따로 보기",0],["같은 진동수의 모양",1],["진동수 비와 모양",2],["위상으로 돌아가는 모양",3],["그림에서 비 읽기",4],["진자로 그림 그리기",5],["목표 모양 만들기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["가로 값",fm(sin(tau*S.q))],["세로 값",fm(sin(2*tau*S.q))],["진동수 비","1 : 2",1]];
        if(s===1) return [["위상 차",S.dd+"°"],["모양",shape(S.dd,S.sz?.5:1),1]];
        if(s===2) return [["가로",RT[S.rt][0]+"번"],["세로",RT[S.rt][1]+"번"],["비",RT[S.rt].join(" : "),1]];
        if(s===3) return [["비",RT4[S.rt4].join(" : ")],["위상 차",Math.round(S.d4)+"°",1]];
        if(s===4) return [["오른쪽 변",M5[S.m5].a+"번"],["위쪽 변",M5[S.m5].b+"번"],["고른 비",S.a5<0?"아직":M5[S.m5].o[S.a5].join(" : "),1]];
        if(s===5){ const [lx,ly]=PD[S.pd]; return [["가로 줄 길이",lx],["세로 줄 길이",ly],["진동수 비",Math.round(sqrt(ly))+" : "+Math.round(sqrt(lx)),1]]; }
        const [a,b,d]=T7[S.g7]; return [["가로",S.fa+(S.fa===a?" ✓":"")],["세로",S.fb+(S.fb===b?" ✓":"")],["위상 차",S.fd+"°"+(S.fd===d?" ✓":"")]]; },
      steps:[
        {n:"두 방향",k:hands,h:"가로와 세로가 따로 흔들려요",legend:"가로는 1번, 세로는 2번 오가는 점이에요.",b:"<p>점 하나가 가로로도 사인처럼 오가고, 세로로도 사인처럼 오가요. 두 움직임을 합친 점이 그리는 자취를 봐요.</p>",
         c:S=>ctl(range("시각","q",+S.q.toFixed(2),0,1,.01,fm(S.q)+"바퀴","처음","한 바퀴")+playBtn("q","따라가기",16))+`<p>가로 ${fm(sin(tau*S.q))}, 세로 ${fm(sin(2*tau*S.q))}가 만나 점 하나의 자리가 돼요.</p>`,scene:s1},
        {n:"같은 속도",k:hands,h:"위상만 바꿔도 모양이 변해요",b:"<p>가로와 세로가 같은 진동수로 흔들리면 그림은 선, 원, 타원 중 하나예요. 위상 차이에 따라 정해져요.</p>",
         c:S=>ctl(sl(S,"dd","위상 차이",0,360,"°",15)+picks("세로 크기","sz",["가로와 같게","절반으로"],S.sz))+`<p>모양은 <b>${shape(S.dd,S.sz?.5:1)}</b>이에요. 0°나 180°면 선, 90°나 270°에서 크기가 같으면 원이에요.</p>`,scene:s2},
        {n:"진동수 비",k:hands,h:"가로 3번, 세로 2번이면요?",legend:"위상 차는 45°로 두었어요.",b:"<p>가로가 3번 오가는 동안 세로가 2번 오가면 진동수 비는 3 : 2예요. 비를 바꾸며 모양을 보세요.</p>",
         c:S=>ctl(picks("가로 : 세로","rt",RT.map(r=>r.join(" : ")),S.rt))+`<p>가로 ${RT[S.rt][0]}번, 세로 ${RT[S.rt][1]}번이에요. 한 바퀴를 다 그리면 처음 자리로 돌아와요.</p>`,scene:s3},
        {n:"위상 차",k:hands,h:"위상을 바꾸면 모양이 돌아가요",b:"<p>비는 그대로 두고 위상 차이만 바꿔요. 입체 철사를 돌려 보는 것처럼 모양이 바뀌어요.</p>",
         c:S=>ctl(picks("비","rt4",RT4.map(r=>r.join(" : ")),S.rt4)+range("위상 차이","d4",Math.round(S.d4),0,360,5,Math.round(S.d4)+"°","0°","360°")+playBtn("spin","저절로 돌리기",16))+`<p>위상 차이만 바뀌었는데 같은 비의 그림이 이렇게 달라져요.</p>`,scene:s4},
        {n:"읽는 법",k:hands,h:"닿는 횟수를 세어 봐요",legend:"붉은 점은 오른쪽 변, 노란 점은 위쪽 변에 닿는 자리예요.",b:"<p>그림만 봐도 진동수 비를 알 수 있어요. 오른쪽 변에 닿는 횟수와 위쪽 변에 닿는 횟수를 세어 보세요.</p><p>이 비가 가로 : 세로예요.</p>",
         c:S=>{ const m=M5[S.m5]; return ctl(picks("그림","m5",["1번","2번","3번"],S.m5)+picks("진동수 비","a5",m.o.map(o=>o.join(" : ")),S.a5))+`<p>${S.a5<0?"점을 세어 가로 : 세로를 골라 보세요.":S.a5===m.ok?`<b>맞아요!</b> 오른쪽 ${m.a}번, 위쪽 ${m.b}번이라 ${m.a} : ${m.b}예요.`:"<b>아쉬워요.</b> 오른쪽 변이 가로, 위쪽 변이 세로예요."}</p>`; },
         r:"오실로스코프의 X-Y 모드로 두 신호를 겹쳐 그리면 이런 그림이 나와서 진동수 비를 눈으로 견줄 수 있어요.",scene:s5},
        {n:"진자",k:hands,h:"줄 길이로 그림을 바꿔요",legend:"줄 길이는 설명을 위해 고른 값이에요.",b:"<p>모래를 흘리는 진자를 방향마다 줄 길이를 다르게 매달면 바닥에 이런 그림이 그려져요. 줄이 4배 길면 진동수는 절반이에요.</p>",
         c:S=>{ const [lx,ly]=PD[S.pd]; return ctl(picks("가로 : 세로 줄 길이","pd",PD.map(p=>p.join(" : ")),S.pd)+playBtn("run","진자 흔들기",16))+`<p>진동수는 줄 길이의 제곱근에 반비례해서 가로 : 세로 = <b>${Math.round(sqrt(ly))} : ${Math.round(sqrt(lx))}</b>이에요.</p>`; },
         r:"줄을 Y자로 매단 ‘블랙번 진자’가 이런 그림을 그려요.",scene:s6},
        {n:"목표",k:hands,h:"그림을 똑같이 만들어요",b:"<p>점선 그림과 똑같은 모양을 만들어 보세요. 진동수 두 개와 위상 차이를 맞추면 돼요.</p>",
         c:S=>{ const [a,b,d]=T7[S.g7], ok=S.fa===a&&S.fb===b&&S.fd===d; return ctl(act("tgt","다른 목표 ("+(S.g7+1)+" / 3)",1)+sl(S,"fa","가로",1,4,"번")+sl(S,"fb","세로",1,4,"번")+sl(S,"fd","위상 차이",0,345,"°",15))+`<p>${ok?"<b>딱 맞았어요!</b> 비와 위상이 모두 같아요.":"세 값을 바꾸며 점선에 겹쳐 보세요."}</p>`; },scene:s7}
      ]};
  })();

  /* ───────────────── 기존 레슨 "파도를 더하면" 에 한 단계 더 ───────────────── */
  { const K=[[1,1],[3,.5],[5,.3]], comp=(k,t)=>K[k][1]*sin(tau*K[k][0]*t), rest=(n,t)=>K.reduce((a,_,k)=>a+(k>=n?comp(k,t):0),0);
    more(KEEP["synthesis"],{init:{peel:0},goals:[["합친 파도를 다시 나누기",0]],steps:[
      {n:"다시 나누기",k:hands,h:"느린 파도부터 떼어 내요",legend:"1 Hz, 3 Hz, 5 Hz 파도를 더한 모양이에요.",
       b:"<p>더해서 만든 파도는 거꾸로 나눌 수도 있어요. 가장 느린 파도부터 하나씩 떼어 내 보세요.</p><p>이 파도는 사인파 세 개를 더한 거예요.</p>",
       c:S=>ctl(picks("떼어 낸 파도","peel",["없음","1개","2개","3개"],S.peel))+`<p>${["세 파도가 섞여 있어요. 점선이 처음 합이에요.","1 Hz 파도를 빼니 3 Hz와 5 Hz만 남아 더 빠르게 출렁여요.","5 Hz 파도만 남았어요. 가장 작고 빨라요.","모두 떼어 내서 평평한 선이 됐어요. 더하면 다시 처음 모양이 돼요."][S.peel]}</p>`,
       r:"소리를 진동수별로 나누어 보는 일은 signal 앱의 ‘주파수로 나누기’에서 이어져요.",
       hud:S=>[["떼어 낸 파도",S.peel+"개"],["남은 파도",3-S.peel+"개",1]],
       scene:S=>{ const p=mk({u0:-280,u1:280,sc:68,hh:2.13,id:"sy"}); p.c(t=>rest(0,t),"").c(t=>rest(S.peel,t),"acc");
         if(S.peel>0) p.c(t=>comp(S.peel-1,t),"sun"); return mg(p); }}
    ]}); }

  return [WAVE,BEAT,SQUAREW,LISSA];
})();
