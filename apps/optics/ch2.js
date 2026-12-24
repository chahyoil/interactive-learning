"use strict";
/* ═════════ optics 2장 카메라 속 ═════════ */

/* ───── 새 부품 ① 카메라 단면: ap(조리개 0~1), lo·hi(셔터가 열린 틈, 0~1), lit(센서 밝기 0~1) ───── */
ART.optics2Cam=(w,d,h,o)=>{
  const Y=d, zc=h*.47, R=h*.2, ap=o.ap??.6, lo=o.lo??0, hi=o.hi??1, open=hi-lo>.004, lit=o.lit??(open?.7:.08), m=MAT[o.m||"navy"];
  const g=R*(.07+.9*ap), xa=w*.17, x2=w*.27, xs=w*.9, xsh=w*.84, zb=h*.14, Hs=h*.64, top=zc+R*1.1, bot=zc-R*1.1;
  const lensP=x=>{ const b=w*.022, q=[]; for(let i=0;i<=10;i++){ const t=1-i/5; q.push([x+b*(1-t*t),Y,zc+R*.98*t]); } for(let i=0;i<=10;i++){ const t=-1+i/5; q.push([x-b*(1-t*t),Y,zc+R*.98*t]); } return q; };
  let s=cube(0,d*.12,h*.2,w*.36,d*.88,h*.54,MAT.steel)+cube(w*.36,0,0,w*.64,d,h*.86,m)+cube(w*.5,d*.22,h*.86,w*.22,d*.6,h*.12,m)+cyl(w*.85,d*.5,h*.86,w*.03,5,MAT.steel);
  s+=onR(d*.14,h*.18,d*.72,h*.5,w,"#101a30",'class="k"')+onR(d*.2,h*.5,d*.25,h*.12,w,"rgba(255,255,255,.12)");
  s+=onF(w*.36,0,w*.64,h*.86,Y,"#4a5a78")+onF(0,h*.2,w*.36,h*.54,Y,"#9aa8ba");
  s+=onF(w*.4,zb-h*.02,w*.53,Hs+h*.04,Y,"#0e1424")+onF(0,bot,w*.4+2,top-bot,Y,"#0e1424");
  const xe=open?xs:xsh, ge=open?0:g*(xs-xsh)/(xs-x2);
  s+=pg([[0,Y,zc+g],[x2,Y,zc+g],[xe,Y,zc+ge],[xe,Y,zc-ge],[x2,Y,zc-g],[0,Y,zc-g]],"rgba(255,206,84,.62)",NOL);
  s+=pg(lensP(w*.06),"rgba(178,222,255,.92)")+pg(lensP(x2),"rgba(178,222,255,.92)");
  s+=onF(xa,zc+g,w*.025,top-zc-g,Y,"#cfd8e3","")+onF(xa,bot,w*.025,zc-g-bot,Y,"#cfd8e3","");
  const cw=w*.022; if(lo>0) s+=onF(xsh,zb,cw,Hs*Math.min(1,lo),Y,"#e2b04c",""); if(hi<1) s+=onF(xsh,zb+Hs*Math.max(0,hi),cw,Hs*(1-Math.max(0,hi)),Y,"#e2b04c","");
  s+=onF(xs+w*.03,h*.18,w*.014,h*.58,Y,"#2f5f4c")+onF(xs,h*.22,w*.03,h*.5,Y,`hsl(165,${open?62:22}%,${Math.round(16+Math.min(1,lit)*54)}%)`,"");
  return s;
};

/* ───── 새 부품 ② 옆으로 누운 렌즈: hole(앞에서 본 조리개 0~1), ring(초점 링 자리 0~1), coat(코팅), stripe(띠 색) ───── */
ART.optics2Lens=(w,d,h,o)=>{
  const r=Math.min(d,h)/2-2, cy=d/2, cz=h/2, m=MAT[o.m||"navy"], N=32, T=2*Math.PI;
  const pt=(x,t,rr=r)=>[x,cy+rr*Math.cos(t),cz+rr*Math.sin(t)], ring=(x,rr)=>seq(N,i=>pt(x,i/N*T,rr));
  const band=(x0,x1,mm,rr=r)=>{ let s=""; for(let i=0;i<N;i++){ const a=i/N*T, b=(i+1)/N*T, c=(a+b)/2; if(Math.cos(c)+Math.sin(c)<=0) continue; const f=.35*Math.cos(c)+.95*Math.sin(c); s+=pg([pt(x0,a,rr),pt(x1,a,rr),pt(x1,b,rr),pt(x0,b,rr)],f>.5?mm[0]:f>-.2?mm[1]:mm[2],NOL); } return s; };
  let s=pg([...seq(17,i=>pt(0,-Math.PI/4+i/16*Math.PI)),...seq(17,i=>pt(w,3*Math.PI/4+i/16*Math.PI))],m[1])+band(0,w,m)+band(0,w*.07,MAT.steel);
  if(o.ring!=null){ const c=w*Math.max(.12,Math.min(.85,o.ring)); s+=band(c-w*.08,c+w*.08,["#56637e","#2a3348","#1a2132"],r+1.5); }
  if(o.stripe) s+=band(w*.86,w*.89,MAT[o.stripe]||MAT.bad,r+.6);
  s+=pg(ring(w,r),m[0])+pg(ring(w,r*.8),"#1b2944");
  if(o.hole!=null) s+=pg(ring(w,r*.66),"#4b566c",NOL)+pg(ring(w,r*.66*Math.max(.05,Math.min(1,o.hole))),"#05090f",NOL);
  s+=pg([...seq(10,i=>pt(w,Math.PI*.55+i/9*Math.PI*.5,r*.62)),...seq(10,i=>pt(w,Math.PI*1.05-i/9*Math.PI*.5,r*.46))],o.coat?"rgba(176,120,255,.65)":"rgba(255,255,255,.5)",NOL);
  return s;
};

/* ───── 새 부품 ③ 찍힌 사진 액자: kind(장면), ev(밝기 칸), bg·fg(흐림), mv(움직임), ns(잡음), vig, k(왜곡), ca, sa, fl, trail, tilt, sky, pick, flower, af ───── */
ART.optics2Photo=(w,d,h,o)=>{
  const Y=d, X=w*.06, Z=h*.07, W=w*.88, H=h*.86, A=H/W, ev=o.ev||0, kind=o.kind||"port", cl=v=>Math.max(0,Math.min(1,v)), T=2*Math.PI;
  const lit=(c,e=ev)=>`rgb(${c.map(v=>Math.round(255*Math.min(1,(v/255)**2.2*2**e)**(1/2.2))).join(",")})`;
  const at=(u,v)=>[X+cl(u)*W,Y,Z+cl(v)*H];
  const poly=(q,f,a="")=>pg(q.map(([u,v])=>at(u,v)),f,'class="n"'+a);
  const rect=(u,v,du,dv,f,a)=>poly([[u,v],[u+du,v],[u+du,v+dv],[u,v+dv]],f,a);
  const circ=(u,v,r,f,a,n=14)=>poly(seq(n,i=>[u+r*Math.cos(i/n*T),v+r/A*Math.sin(i/n*T)]),f,a);
  const soft=(fn,amt=0,mv=0)=>{ if(mv>.01) return seq(6,i=>fn(i*mv/5-mv/2,0,' opacity=".3"')).join(""); if(amt<.04) return fn(0,0,""); const k=amt*.03; return [[0,0],[-k,0],[k,0],[0,-k/A],[0,k/A]].map(([a,b])=>fn(a,b,' opacity=".3"')).join(""); };
  const guy=(u,v,sc,coat,skin,a="")=>poly([[u-.065*sc,v],[u+.065*sc,v],[u+.05*sc,v+.28*sc],[u-.05*sc,v+.28*sc]],coat,a)+circ(u,v+.28*sc+.05*sc/A,.05*sc,skin,a);
  const tree=(u,v,sc,c,a="")=>rect(u-.012*sc,v,.024*sc,.1*sc,lit([110,80,55]),a)+circ(u,v+.1*sc+.07*sc/A,.08*sc,c,a);
  const skin=lit([238,198,168]), leaf=lit([62,122,72]);
  let s=cube(0,0,0,w,d,h,MAT.white);
  if(kind==="port"||kind==="face"||kind==="group"){
    s+=rect(0,0,1,1,lit([150,198,238]))+rect(0,0,1,.4,lit([118,168,96]));
    if(kind==="port"){ const x=o.dx??.55;
      s+=soft((a,b,t)=>tree(.15+a,.36+b,1,leaf,t)+tree(.38+a,.4+b,.8,leaf,t)+tree(.86+a,.36+b,1.1,leaf,t),o.bg);
      s+=soft((a,b,t)=>guy(x+a,.06+b,1.6,lit([205,85,70]),skin,t),o.fg,o.mv); }
    if(kind==="face"){ const pk=o.pick??0;
      s+=soft((a,b,t)=>tree(.45+a,.38+b,1.3,leaf,t)+tree(.15+a,.4+b,.9,leaf,t),pk===1?0:.8);
      s+=soft((a,b,t)=>guy(.74+a,.08+b,1.3,lit([70,100,170]),skin,t),pk===0?0:.8);
      if(o.flower) s+=soft((a,b,t)=>rect(.345+a,0,.01,.2+b,lit([70,140,70]),t)+[0,1,2,3,4].map(i=>circ(.35+a+.045*Math.cos(i*1.256),.24+b+.045/A*Math.sin(i*1.256),.035,lit([240,120,160]),t)).join("")+circ(.35+a,.24+b,.025,lit([250,210,80]),t),pk===2?0:.8);
      const F=[[.74,.54],[.45,.6],[.35,.24]][pk]; s+=line([[F[0]-.07,F[1]-.07/A],[F[0]+.07,F[1]-.07/A],[F[0]+.07,F[1]+.07/A],[F[0]-.07,F[1]+.07/A],[F[0]-.07,F[1]-.07/A]].map(([u,v])=>at(u,v)),"#38d878",2.6); }
    if(kind==="group"){ const C=[[205,85,70],[70,100,170],[90,150,90],[220,170,60],[150,90,170]];
      s+=soft((a,b,t)=>[.2,.35,.5,.65,.8].map((u,i)=>guy(u+a,.3+b,.7,lit(C[i]),skin,t)).join(""),o.bg);
      s+=[.27,.43,.59,.75].map((u,i)=>guy(u,.17,.85,lit(C[(i+2)%5]),skin)).join("");
      s+=soft((a,b,t)=>[.33,.5,.67].map((u,i)=>guy(u+a,.02+b,1,lit(C[(i+4)%5]),skin,t)).join(""),o.fg); }
  }
  if(kind==="car"){ const tl=o.tilt||0, sk=(u,v)=>[u+tl*(v-.12),v];
    s+=rect(0,0,1,1,lit([160,200,235]))+rect(0,0,1,.36,lit([95,98,105]))+rect(0,.05,1,.015,lit([235,235,235]));
    s+=rect(.08,.36,.03,.5,lit([70,75,85]))+rect(.85,.36,.03,.5,lit([70,75,85]));
    s+=soft((a,b,t)=>{ const S=q=>q.map(([u,v])=>{ const [x,y]=sk(u,v); return [x+a,y]; }); return poly(S([[.3,.12],[.72,.12],[.72,.25],[.62,.25],[.56,.35],[.4,.35],[.35,.25],[.3,.25]]),lit([210,60,55]),t)+poly(S([[.41,.26],[.54,.26],[.53,.33],[.43,.33]]),lit([180,215,240]),t)+[.38,.64].map(u=>{ const [x,y]=sk(u,.12); return circ(x+a,y,.035,lit([35,35,40]),t); }).join(""); },0,o.mv); }
  if(kind==="night"){
    s+=rect(0,0,1,1,lit([22,30,62]));
    [[.04,.18,.55],[.27,.22,.72],[.55,.16,.5],[.76,.2,.64]].forEach(([u,du,hh])=>{ s+=rect(u,.2,du,hh,lit([44,50,72])); for(let r=0;r<4;r++) for(let c=0;c<3;c++) if((r*3+c+Math.round(u*10))%3) s+=rect(u+du*(.12+c*.3),.28+r*hh/5,du*.16,hh/14,lit([250,205,110])); });
    s+=rect(0,0,1,.22,lit([38,38,44]));
    const L=o.trail||0; if(L>0){ s+=rect(.02,.07,L,.03,"rgba(255,70,60,.95)")+rect(.02,.13,L*.97,.026,"rgba(255,240,210,.95)"); if(L<.25) s+=rect(.02+L-.05,.07,.07,.06,lit([150,150,165])); } }
  if(kind==="snow"){
    s+=rect(0,0,1,1,lit([200,210,222]))+rect(0,0,1,.45,lit([246,248,251]));
    s+=[.12,.3,.82].map((u,i)=>tree(u,.42,.9+i*.1,lit([40,70,55]))).join("")+guy(.56,.08,1.4,lit([50,55,80]),skin); }
  if(kind==="back"){ const se=o.sky??ev+3;
    s+=rect(0,0,1,1,lit([235,225,205],se))+circ(.5,.66,.07,lit([255,252,235],se+1))+rect(0,0,1,.3,lit([95,120,80]));
    s+=guy(.5,.04,1.7,lit([60,80,120]),skin); }
  if(kind==="land"){ const ca=o.ca||0;
    s+=rect(0,0,1,1,lit([140,190,240]))+circ(.82,.8,.05,lit([255,250,225],ev+1));
    s+=poly([[0,.32],[.2,.62],[.38,.45],[.6,.72],[.85,.48],[1,.58],[1,.3],[0,.3]],lit([120,140,175]));
    s+=soft((a,b,t)=>poly([[0,0],[0,.38],[.3,.3+b],[.6,.36+b],[1,.28],[1,0]].map(([u,v])=>[u+a,v]),lit([90,135,85]),t),o.fg);
    const br=(a,b,f)=>poly([[0,.9+b],[.36+a,.8+b],[.37+a,.84+b],[0,.96+b]],f)+poly([[.14+a,.87+b],[.24+a,1],[.27+a,1],[.17+a,.87+b]],f);
    if(ca) s+=br(ca*.02,-ca*.012,"rgba(220,40,210,.75)")+br(-ca*.02,ca*.012,"rgba(40,200,120,.7)");
    s+=br(0,0,lit([40,34,30]));
    if(o.fl) [.55,1,1.4,1.8].forEach((t,i)=>{ s+=circ(.82+(.5-.82)*t,.8+(.5-.8)*t,.025+i*.012,`rgba(175,140,255,${(o.fl*.55).toFixed(2)})`); }); }
  if(kind==="grid"){ const k=o.k||0, dist=(u,v)=>{ const x=(u-.5)*2, y=(v-.5)*2*A, f=1+k*(x*x+y*y); return at(.5+x*f/2,.5+y*f/(2*A)); };
    s+=rect(0,0,1,1,lit([246,246,242]));
    for(let i=0;i<=8;i++) s+=line(seq(13,j=>dist(i/8,j/12)),"#30384a",1.6);
    for(let i=0;i<=6;i++) s+=line(seq(13,j=>dist(j/12,i/6)),"#30384a",1.6); }
  if(o.sa) s+=rect(0,0,1,1,`rgba(255,255,255,${(o.sa*.32).toFixed(2)})`);
  if(o.vig) for(let i=1;i<=4;i++){ const t=i*.07, f=`rgba(0,0,0,${(Math.min(1,o.vig)*.16).toFixed(3)})`; s+=rect(0,1-t,1,t,f)+rect(0,0,1,t,f)+rect(0,0,t,1,f)+rect(1-t,0,t,1,f); }
  if(o.ns){ const r=rng(17), n=Math.round(Math.min(1,o.ns)*170); for(let i=0;i<n;i++){ const u=r(), v=r(), b=r()<.5; s+=rect(u,v,.014,.014/A,b?"rgba(255,255,255,.6)":"rgba(0,0,0,.5)"); } }
  return s+onF(X,Z,W,H,Y,"none","");
};
SIZE.optics2Cam=[240,90,150]; SIZE.optics2Lens=[150,90,90]; SIZE.optics2Photo=[220,14,170];

/* ═════════ 조리개 ═════════ */
const APERTURE=(()=>{
  const FN=[1.4,2,2.8,4,5.6,8,11,16,22], F=50, CC=.03, fN=i=>"f/"+FN[i], dia=i=>F/FN[i];
  const HF=N=>F*F/(N*CC)+F, near=(N,s)=>s*(HF(N)-F)/(HF(N)+s-2*F), far=(N,s)=>HF(N)>s?s*(HF(N)-F)/(HF(N)-s):Infinity;
  const mm=v=>v===Infinity?"무한대":(v/1000).toFixed(1)+" m", sg=v=>(v>0?"+":v<0?"−":"")+Math.abs(v)+"칸";
  const airy=i=>2.44*.55*FN[i], PIX=4, DIST=[1500,2000,3000,5000,10000];
  const LENS=[["50mm f/1.8",50,1.8,"작고 가벼운데도 밝아서 많이 써요."],["200mm f/2.8",200,2.8,"긴 렌즈를 밝게 만들려니 앞유리가 아주 커요."],["200mm f/5.6",200,5.6,"두 칸 어두운 대신 훨씬 가늘고 가벼워요."],["폰 6mm f/1.8",6,1.8,"초점 거리가 짧아서 작은 구멍으로도 밝아요."]];
  const SIT=["인물 한 명","산 풍경","세 줄 단체 사진","어두운 카페"];
  const cam=(o={})=>part("optics2Cam","cam",-110,0,o), photo=(o={})=>part("optics2Photo","pic",210,40,o);
  const pin=(b,id,fx,fz,text,dy=-28,t="mute")=>({id,x:b.x+fx*b.w,y:b.y+b.d,z:fz*b.h,dy,text,tone:t});
  const open=i=>Math.max(.05,1.4/FN[i]), bgBlur=i=>Math.min(1,F*F/(FN[i]*(2000-F))*.8/.5);
  const judge=S=>{ const a=S.a, N=FN[a];
    if(S.sit===0) return a<=2?[1,"배경이 부드럽게 녹아 인물이 돋보여요."]:[0,"배경이 또렷해서 인물이 묻혀요. 더 열어 보세요."];
    if(S.sit===1) return a<5?[0,"가까운 언덕이 흐려질 수 있어요. 더 조여 보세요."]:a>6?[0,"회절 때문에 전체가 조금 물러져요. 한두 칸 열어 보세요."]:[1,"가까운 언덕부터 먼 산까지 또렷해요."];
    if(S.sit===2){ const n=near(N,3000), f=far(N,3000); return n>2500||f<3500?[0,`${n>2500?"앞줄":"뒷줄"}이 흐려요. 2.5~3.5 m가 다 들어오게 조여 보세요.`]:a>6?[0,"모두 또렷하지만 빛이 적어 셔터가 느려져요. 한두 칸 열어도 돼요."]:[1,"세 줄이 모두 심도 안에 들어왔어요."]; }
    return a<=1?[1,"빛을 많이 받아서 손으로 들고도 밝게 찍혀요."]:[0,`f/2보다 ${a-1}칸 어두워요. 셔터가 느려지거나 사진이 어두워져요.`];
  };
  const sitPhoto=S=>{ const a=S.a, N=FN[a];
    if(S.sit===0) return {kind:"port",bg:bgBlur(a)};
    if(S.sit===1) return {kind:"land",fg:a<5?(5-a)*.22:0,sa:a>6?(a-6)*.35:0};
    if(S.sit===2){ const n=near(N,3000), f=far(N,3000); return {kind:"group",fg:n>2500?Math.min(1,(n-2500)/300):0,bg:f<3500?Math.min(1,(3500-f)/500):0}; }
    return {kind:"port",bg:bgBlur(a),ev:Math.max(-3,1-a)};
  };
  return {id:"aperture",title:"조리개",sub:"렌즈 속 구멍의 크기가 밝기와 흐림을 함께 바꿔요.",legend:EX,key:"조리개 f값 f number 심도 회절 아웃포커스 밝은 렌즈",
    init:()=>({step:0,a:3,sit:0,lens:0}), enter:S=>{ if(S.step===7) S.a=3; },
    goals:[["구멍과 f 숫자",0],["한 칸에 빛 두 배",2],["심도와 함께 변해요",4],["너무 조이면 흐려져요",5],["상황에 맞게 고르기",7]],
    hud:S=>{ const s=S.step, N=FN[S.a];
      if(s===0) return [["렌즈","50 mm"],["조리개","f/4",1]];
      if(s===1) return [["f 숫자",fN(S.a)],["구멍 지름",dia(S.a).toFixed(1)+" mm",1]];
      if(s===2) return [["f/1.4보다",S.a+"칸"],["들어오는 빛",num1(100/2**S.a)+"%",1]];
      if(s===3) return [["f/4보다",sg(3-S.a)],["빛",2**(3-S.a)>=1?2**(3-S.a)+"배":"1/"+2**(S.a-3),1]];
      if(s===4) return [["가까운 끝",mm(near(N,3000))],["먼 끝",mm(far(N,3000)),1]];
      if(s===5) return [["번진 원판",airy(S.a).toFixed(1)+" μm",1],["화소","4 μm"]];
      if(s===6){ const [,f,n]=LENS[S.lens]; return [["렌즈",LENS[S.lens][0]],["가장 큰 구멍",(f/n).toFixed(1)+" mm",1]]; }
      return [["조리개",fN(S.a)],["판정",judge(S)[0]?"좋아요":"다시",1]]; },
    steps:[
      {n:"구멍",k:"개념",h:"눈동자처럼 구멍을 조여요",
       b:`<p>렌즈 안에는 얇은 날개 여러 장이 둥글게 겹쳐 있어요. 날개가 모이면 구멍이 작아지고 벌어지면 커져요. 이 구멍이 <b>조리개</b>예요.</p><p>밝은 곳에서 눈동자가 작아지는 것과 비슷해요.</p>`,
       r:`구멍 크기는 f/2, f/8처럼 적어요. 다음 단계에서 이 숫자를 읽는 법을 봐요.`,
       scene:()=>{ const l=part("optics2Lens","lens",-200,210,{hole:.4,ring:.45}), c=cam({ap:.4}); return {B:[l,c],L:[under(l,"앞에서 본 조리개"),pin(c,"pa",.17,.74,"조리개 날개"),pin(c,"ps",.92,0,"센서",30)]}; }},
      {n:"f 숫자",k:"직접 해보기",h:"숫자가 클수록 구멍이 작아요",
       b:`<p>f 숫자는 <b>초점 거리 ÷ 구멍 지름</b>이에요. 초점 거리 50 mm 렌즈에서 구멍이 25 mm면 f/2예요. 그래서 숫자가 클수록 구멍은 작아요.</p>`,
       c:S=>ctl(range("조리개","a",S.a,0,8,1,fN(S.a),"크게 열기","조이기"))+`<p>구멍 지름 = 50 ÷ ${FN[S.a]} ≈ <b>${dia(S.a).toFixed(1)} mm</b></p>`,
       r:`f는 초점 거리(focal length)의 머리글자예요. f/2는 ‘초점 거리 나누기 2’로 읽어요.`,
       scene:S=>{ const l=part("optics2Lens","lens",-200,210,{hole:open(S.a),ring:.45}), c=cam({ap:open(S.a)}); return {B:[l,c],L:[under(l,`구멍 ${dia(S.a).toFixed(1)} mm`,{tone:"sun"}),pin(c,"pa",.17,.74,fN(S.a))]}; }},
      {n:"한 칸",k:"직접 해보기",h:"한 칸 조이면 빛이 절반",
       b:`<p>빛은 구멍의 <b>넓이</b>만큼 들어와요. f 숫자가 1.4배 커지면 지름은 1/1.4, 넓이는 절반이 돼요. 그래서 1.4, 2, 2.8, 4…를 한 칸씩 늘어놓아요.</p>`,
       c:S=>ctl(range("조리개","a",S.a,0,8,1,fN(S.a),"f/1.4","f/22"))+`<p>${S.a?`f/1.4보다 ${S.a}칸 조였어요. 빛은 1/${2**S.a}, 곧 <b>${num1(100/2**S.a)}%</b>만 들어와요.`:"가장 크게 열었어요. 이 렌즈에서 빛이 가장 많이 들어와요."}</p>`,
       r:`1.4는 √2를 반올림한 수예요. 카메라에는 한 칸을 셋으로 나눈 f/3.2, f/3.5 같은 숫자도 나와요.`,
       scene:S=>{ const B=chart(seq(9,i=>1/2**i),{sp:58,w:44,d:60,unit:200,id:"st",lag:30,tone:i=>i===S.a?"sun":"acc"}); return {B,L:[above(B[S.a],`${fN(S.a)} · ${num1(100/2**S.a)}%`,{tone:"sun"})]}; }},
      {n:"빛의 양",k:"직접 해보기",h:"조리개만 바꿔 찍어 봐요",
       b:`<p>셔터 1/125초, ISO 100은 그대로 두고 조리개만 바꿔요. f/4일 때 알맞은 밝기라고 해요. 한 칸 열 때마다 빛이 두 배가 돼요.</p>`,
       c:S=>{ const e=3-S.a; return ctl(range("조리개","a",S.a,0,8,1,fN(S.a),"크게 열기","조이기"))+`<p>${e>=2?`${e}칸 밝아서 하늘이 하얗게 날아가요.`:e===1?"한 칸 밝아요. 조금 환한 사진이에요.":e===0?"<b>알맞은 밝기예요.</b>":e>=-2?`${-e}칸 어두워요. 그림자가 까맣게 묻혀요.`:`${-e}칸이나 어두워서 거의 안 보여요.`}</p>`; },
       scene:S=>{ const c=cam({ap:open(S.a),lit:.2+.1*(8-S.a)}), p=photo({kind:"port",ev:3-S.a,bg:bgBlur(S.a)*.5}); return {B:[c,p],L:[pin(c,"pa",.17,.74,fN(S.a)),under(p,"찍힌 사진"),above(p,sg(3-S.a),{tone:S.a===3?"ok":"sun"})]}; }},
      {n:"심도",k:"직접 해보기",h:"조이면 앞뒤가 함께 또렷해요",legend:"초점 거리 50 mm, 풀프레임, 흐림 허용 0.03 mm로 계산했어요.",
       b:`<p>3 m에 선 사람에게 초점을 맞췄어요. 또렷해 보이는 앞뒤 범위가 <b>심도</b>예요. 조리개를 조여서 구멍이 작아질수록 심도가 깊어져요.</p>`,
       c:S=>{ const N=FN[S.a]; return ctl(range("조리개","a",S.a,0,8,1,fN(S.a),"크게 열기","조이기"))+`<p>${mm(near(N,3000))}부터 ${mm(far(N,3000))}까지 또렷해요. ${far(N,3000)===Infinity?"먼 산까지 다 들어와요.":S.a<3?"앞뒤 사람은 흐려져서 주인공만 돋보여요.":"조일수록 범위가 넓어져요."}</p>`; },
       r:`1장 ‘초점과 심도’의 착란원으로 계산했어요. 인물 사진은 심도를 얕게, 단체 사진은 깊게 잡아요.`,
       scene:S=>{ const N=FN[S.a], n=near(N,3000), f=far(N,3000), B=DIST.map((d,i)=>part("person","pp"+i,-260+i*130,0,{h:66,w:40,d:40,m:d>=n-1&&d<=f+1?(i===2?"sun":"acc"):"off"})); return {B,L:B.map((b,i)=>(i%2?above:under)(b,(i===2?"초점 ":"")+DIST[i]/1000+" m",{tone:i===2?"sun":"mute"}))}; }},
      {n:"회절",k:"직접 해보기",h:"너무 조이면 오히려 흐려요",legend:"초록빛(0.55 μm), 화소 4 μm인 예시예요. 흐려지는 기준은 어림이에요.",
       b:`<p>구멍이 아주 작으면 빛이 구멍 가장자리에서 살짝 퍼져요. 이걸 <b>회절</b>이라고 해요. 한 점이 작은 원판으로 번져서 사진이 조금 무르게 나와요.</p>`,
       c:S=>ctl(range("조리개","a",S.a,0,8,1,fN(S.a),"크게 열기","조이기"))+`<p>원판 지름 2.44 × 0.55 μm × ${FN[S.a]} ≈ <b>${airy(S.a).toFixed(1)} μm</b>. ${airy(S.a)>2*PIX?"화소 두 칸을 넘어서 흐려지기 시작해요.":"아직 화소 두 칸 안이라 괜찮아요."}</p>`,
       r:`그래서 많은 렌즈가 가장 크게 연 것보다 두세 칸 조였을 때 가장 선명해요.`,
       scene:S=>{ const D=airy(S.a)*10, B=seq(49,i=>{ const cx=(i%7-3)*40, cy=(Math.floor(i/7)-3)*40, inn=Math.hypot(cx,cy)<D/2+4; return {id:"px"+i,x:cx-18,y:cy-18,z:0,w:36,d:36,h:inn?16:8,tone:inn?"sun":"dark",grow:1}; }); return {B,W:[{p:seq(41,k=>[D/2*Math.cos(k/40*2*Math.PI),D/2*Math.sin(k/40*2*Math.PI),18]),tone:"bad",over:1}],L:[{id:"ad",x:0,y:0,z:20,dy:-70,text:`번진 원판 ${airy(S.a).toFixed(1)} μm`,tone:"sun"},{id:"pxl",x:0,y:150,z:0,dy:34,text:"한 칸 = 화소 4 μm",tone:"mute"}],V:[[-170,-170,0],[170,170,30]]}; }},
      {n:"렌즈 밝기",k:"직접 해보기",h:"가장 크게 열 수 있는 정도",
       b:`<p>렌즈를 가장 크게 열었을 때의 f 숫자를 <b>렌즈 밝기</b>라고 해요. 숫자가 작을수록 어두운 곳에 강해요. 대신 구멍이 커야 해서 렌즈가 굵고 무거워져요.</p>`,
       c:S=>{ const [,f,n,t]=LENS[S.lens]; return ctl(picks("렌즈","lens",LENS.map(l=>l[0]),S.lens))+`<p>${f} ÷ ${n} = 구멍 <b>${(f/n).toFixed(1)} mm</b>. ${t}</p>`; },
       r:`밝은 렌즈도 조여서 쓸 수 있어요. 렌즈 밝기는 고를 수 있는 폭이 얼마나 넓은지를 알려 줘요.`,
       scene:S=>{ const [nm,f,n]=LENS[S.lens], hole=f/n, sz=30+hole*1.2, b=part("optics2Lens","lens",0,0,{w:50+f*.9,d:sz,h:sz,hole:1,ring:.5,stripe:f>100?"bad":0}); return {B:[b],L:[above(b,`구멍 ${hole.toFixed(1)} mm`,{tone:"sun"}),under(b,nm)],V:[[-160,-90,0],[160,90,110]]}; }},
      {n:"고르기",k:"직접 해보기",h:"상황에 맞는 조리개는?",
       b:`<p>이제 직접 골라 봐요. 상황마다 무엇이 중요한지 생각해요. 배경 흐림, 앞뒤가 다 또렷함, 빛의 양 가운데 무엇이 먼저일까요?</p>`,
       c:S=>{ const [ok,t]=judge(S); return ctl(picks("상황","sit",SIT,S.sit)+GAP+range("조리개","a",S.a,0,8,1,fN(S.a),"크게 열기","조이기"))+`<p>${ok?"<b>좋아요!</b> ":""}${t}</p>`; },
       scene:S=>{ const c=cam({ap:open(S.a)}), p=photo(sitPhoto(S)), [ok]=judge(S); return {B:[c,p],L:[pin(c,"pa",.17,.74,fN(S.a)),above(p,ok?"좋아요":"다시 골라요",{tone:ok?"ok":"bad"}),under(p,SIT[S.sit])]}; }}
    ]};
})();

/* ═════════ 셔터 속도 ═════════ */
const SHUTTER=(()=>{
  const SS=["1/1000","1/500","1/250","1/125","1/60","1/30","1/15","1/8","1/4","1/2","1"], SV=[1/1000,1/500,1/250,1/125,1/60,1/30,1/15,1/8,1/4,1/2,1], lab=i=>SS[i]+"초";
  const FN=[1.4,2,2.8,4,5.6,8,11,16,22], cl=v=>Math.max(0,Math.min(1,v));
  // 셔터 막 움직임을 느리게: 막 하나가 지나가는 데 0.6초. 1/250초보다 짧으면 두 막이 틈을 두고 지나가요.
  const TV=.6, disp=t=>t<=1/250?TV*t*250:TV+.45*Math.log2(t*250), cycle=S=>disp(SV[S.sp])+TV+.9;
  const curt=S=>{ const e=disp(SV[S.sp]), e1=cl(S.tt/TV), e2=cl((S.tt-e)/TV); return {lo:1-e1,hi:1-e2}; };
  const SUBJ=[["걷는 사람",1.5],["달리는 사람",6],["자동차",20]], blur=S=>5*SUBJ[S.who][1]*SV[S.fz];
  const needI=S=>{ let k=-1; for(let i=0;i<SV.length;i++) if(5*SUBJ[S.who][1]*SV[i]<=.0300001) k=i; return k; };
  const TS=[1/30,1/4,1,4,15], TL=["1/30초","1/4초","1초","4초","15초"], trail=S=>Math.min(1,15*TS[S.tr]/21.6);
  const FO=[24,50,100,200,400], ratio=S=>SV[S.hs]*FO[S.fo], shake=S=>ratio(S)<=1?0:Math.min(1,Math.log2(ratio(S))/4);
  const RO=[["느린 읽기 1/30초",1/30],["빠른 읽기 1/120초",1/120],["한꺼번에 읽기",0]], skew=S=>200*RO[S.ro][1];
  const HOLD=["손으로","손떨림 보정","삼각대"], hstop=Math.log2(.25*50);
  const cam=(o={})=>part("optics2Cam","cam",-130,0,o), photo=(o={})=>part("optics2Photo","pic",200,40,o);
  const pin=(b,id,fx,fz,text,dy=-28,t="mute")=>({id,x:b.x+fx*b.w,y:b.y+b.d,z:b.z+fz*b.h,dy,text,tone:t});
  const legs=b=>{ const cx=b.x+b.w*.62, cy=b.y+b.d/2; return [[-60,-40],[60,-30],[0,60]].map(([a,c])=>({p:[[cx,cy,b.z],[cx+a,cy+c,0]],tone:"solid"})); };
  return {id:"shutter",title:"셔터 속도",sub:"센서가 빛을 받는 시간이 움직임과 흔들림을 정해요.",legend:EX,key:"셔터 셔터 속도 노출 시간 모션 블러 패닝 롤링 셔터 손떨림 보정 삼각대 장노출",
    init:()=>({step:0,sp:3,tt:.62,who:1,fz:3,tr:2,fo:1,hs:4,ro:0,ex:3,hold:0}), enter:S=>{ S.tt=.62; },
    acts:{snap:(S,dt)=>{ S.tt=(S.tt+dt)%cycle(S); }},
    goals:[["셔터가 열리고 닫히는 모습",0],["움직임 멈추기",1],["일부러 남기는 빛줄기",2],["손 떨림 안전 속도",3],["롤링 셔터 왜곡",4],["한 칸과 맞바꾸기",5],["삼각대와 흔들림 보정",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["셔터 속도",lab(S.sp)],["1/125초보다",SV[S.sp]>=1/125?num1(SV[S.sp]*125)+"배 빛":"1/"+Math.round(1/(SV[S.sp]*125))+" 빛",1]];
      if(s===1) return [["움직인 거리",blur(S).toFixed(3)+" mm"],["사진",blur(S)<=.0300001?"멈춘 듯":"번짐",1]];
      if(s===2) return [["열어 둔 시간",TL[S.tr]],["빛줄기 길이",pct(trail(S)),1]];
      if(s===3) return [["안전 속도",`1/${FO[S.fo]}초`],["지금",lab(S.hs),1]];
      if(s===4) return [["읽는 시간",RO[S.ro][1]?RO[S.ro][0].split(" ")[2]:"0초"],["기운 거리",skew(S).toFixed(1)+" mm",1]];
      if(s===5) return [["셔터",lab(S.ex)],["같은 밝기의 조리개","f/"+FN[5+S.ex-3],1]];
      return [["필요한 셔터","1/4초"],["사진",S.hold?"또렷":"흔들림",1]]; },
    steps:[
      {n:"열린 시간",k:"직접 해보기",h:"막이 열렸다가 닫혀요",auto:["snap",16],legend:"막의 움직임을 아주 느리게 보여 줘요.",
       b:`<p>센서 앞을 막 두 장이 가리고 있어요. 셔터를 누르면 첫째 막이 내려가 빛을 들이고, 정한 시간 뒤 둘째 막이 따라와 가려요. 이 시간이 <b>셔터 속도</b>예요.</p>`,
       c:S=>ctl(range("셔터 속도","sp",S.sp,0,10,1,lab(S.sp),"빠르게","느리게")+GAP+playBtn("snap","셔터 누르기",16))+`<p>${S.sp<2?"아주 짧으면 두 막이 좁은 틈을 두고 함께 지나가요.":"첫째 막이 다 내려간 뒤에 둘째 막이 출발해요."}</p>`,
       r:`막 하나가 센서를 지나는 데 몇 ms쯤 걸려요. 그보다 짧은 셔터는 두 막 사이의 틈이 센서를 훑으며 찍어요.`,
       scene:S=>{ const {lo,hi}=curt(S), c=cam({ap:.6,lo,hi,lit:hi-lo>.004?.35+.6*S.sp/10:.08}), k=part("clock","ck",210,10,{t:Math.max(.02,Math.min(1,SV[S.sp])),w:80,d:80,h:96}); return {B:[c,k],L:[pin(c,"psh",.85,.86,"셔터 막"),pin(c,"ps",.92,0,"센서",30),under(k,"1초 중 "+lab(S.sp))]}; }},
      {n:"얼어붙기",k:"직접 해보기",h:"빠른 셔터로 움직임을 멈춰요",legend:"10 m 앞을 50 mm 렌즈로 찍는 예시예요. 번짐은 잘 보이게 키워 그렸어요.",
       b:`<p>셔터가 열린 동안 피사체가 움직이면 그만큼 번져요. 센서 위에서 0.03 mm 안으로 움직이면 멈춘 듯 보인다고 해요.</p>`,
       c:S=>{ const b=blur(S), k=needI(S); return ctl(picks("찍을 것","who",SUBJ.map(x=>x[0]),S.who)+GAP+range("셔터 속도","fz",S.fz,0,6,1,lab(S.fz),"1/1000초","1/15초"))+`<p>센서 위에서 ${b.toFixed(3)} mm 움직였어요. ${b<=.0300001?"<b>멈춘 듯 또렷해요.</b>":k<0?"1/1000초로도 모자라요. 더 멀리서 찍어 봐요.":`${lab(k)}보다 빠르게 하면 멈춰요.`}</p>`; },
       r:`멈추기 어려우면 셔터를 길게 두고 카메라로 따라가며 찍어요. 배경만 흐르는 ‘패닝’ 사진이 돼요.`,
       scene:S=>{ const b=blur(S), p=part("optics2Photo","pic",40,20,{w:230,h:176,kind:S.who===2?"car":"port",mv:Math.min(.3,b/.03*.012)}), c=part("optics2Cam","cam",-250,-40,{w:160,d:60,h:100,ap:.6}); return {B:[c,p],L:[above(p,b<=.0300001?"멈췄어요":"번졌어요",{tone:b<=.0300001?"ok":"bad"}),under(p,`${SUBJ[S.who][0]} · ${lab(S.fz)}`)]}; }},
      {n:"빛줄기",k:"직접 해보기",h:"일부러 길게 열어 둬요",legend:"초속 15 m인 차를 30 m 떨어져 50 mm로 찍는 예시예요. 화면 폭은 21.6 m예요.",
       b:`<p>번짐을 일부러 쓰기도 해요. 밤에 셔터를 몇 초 열어 두면 지나간 차의 불빛이 <b>빛줄기</b>로 남아요. 카메라는 삼각대에 고정해요.</p>`,
       c:S=>{ const t=TS[S.tr], L=trail(S); return ctl(range("열어 둔 시간","tr",S.tr,0,4,1,TL[S.tr],"1/30초","15초"))+`<p>${TL[S.tr]} 동안 차는 ${num1(15*t)} m를 가요. ${L<1?`화면 폭의 <b>${pct(L)}</b>만큼 줄을 그어요.`:"화면을 끝까지 가로질러요. 여러 대가 지나가면 줄이 겹겹이 쌓여요."}</p>`; },
       r:`폭포를 1초쯤 찍으면 물이 비단처럼 보여요. 낮에는 빛이 넘쳐서 빛을 줄이는 ND 필터를 끼워요.`,
       scene:S=>{ const c=part("optics2Cam","cam",-220,-30,{w:160,d:60,h:100,z:70,ap:.5}), p=photo({kind:"night",trail:trail(S)}); return {B:[c,p],W:legs(c),L:[pin(c,"tp",.5,0,"삼각대",60),above(p,TL[S.tr],{tone:"sun"}),under(p,"밤 도로")]}; }},
      {n:"손 떨림",k:"직접 해보기",h:"손으로 들 때 안전한 속도",
       b:`<p>멀리 당겨 찍을수록 손 떨림이 커 보여요. 셔터 시간은 <b>1 ÷ 초점 거리(mm)</b>초 이내로 잡아 봐요.</p>`,
       c:S=>{ const f=FO[S.fo], r=ratio(S); return ctl(picks("초점 거리","fo",FO.map(v=>v+" mm"),S.fo)+GAP+range("셔터 속도","hs",S.hs,0,8,1,lab(S.hs),"1/1000초","1/4초"))+`<p>${r<=1?`1/${f}초 이내라 또렷해요.`:`1/${f}초의 ${num1(r)}배라 흔들려요.`}</p>`; },
       r:`풀프레임 기준의 어림값이에요. APS-C는 환산 초점 거리를 써요.`,
       scene:S=>{ const f=FO[S.fo], l=part("optics2Lens","lens",-200,0,{w:60+f*.45,ring:.5,stripe:f>=200?"bad":0}), p=photo({kind:"port",fg:shake(S),bg:shake(S)}); return {B:[l,p],L:[above(l,f+" mm"),above(p,shake(S)?"흔들렸어요":"또렷해요",{tone:shake(S)?"bad":"ok"}),under(p,lab(S.hs))]}; }},
      {n:"롤링 셔터",k:"직접 해보기",h:"차가 비스듬히 기울어요",legend:"초속 20 m인 차를 5 m 앞에서 50 mm로 찍는 예시예요. 읽는 시간도 예시이고, 기울기는 키워 그렸어요.",
       b:`<p>폰 같은 전자식 셔터는 센서를 <b>위 줄부터 차례로</b> 읽어요. 그사이 차가 움직이면 아래 줄일수록 더 간 자리가 찍혀서 차가 비스듬해져요.</p>`,
       c:S=>{ const k=skew(S); return ctl(picks("센서를 읽는 방식","ro",RO.map(x=>x[0]),S.ro))+`<p>${k?`맨 위 줄과 맨 아래 줄을 읽는 사이 차의 상이 ${k.toFixed(1)} mm 가요. 화면 폭의 ${pct(k/36)}만큼 기울어요.`:"모든 줄을 한 번에 읽어서 기울지 않아요. 이런 방식을 <b>글로벌 셔터</b>라고 해요."}</p>`; },
       r:`이것을 롤링 셔터 왜곡이라고 해요. 돌아가는 프로펠러가 휘어 보이는 것도 같은 까닭이에요.`,
       scene:S=>{ const k=skew(S), p=part("optics2Photo","pic",60,20,{w:230,h:176,kind:"car",tilt:k/36*2.5}), ch={id:"rows",x:-330,y:-60,z:0,w:120,d:120,h:14,tone:"dark"}, B=seq(6,i=>({id:"row"+i,x:-322+(k?i*k*2.4:0),y:-52+i*18,z:14,w:40,d:12,h:6,tone:"sun",delay:i*40})); return {B:[ch,...B,p],L:[{id:"rl",x:-270,y:0,z:0,dy:66,text:"위 줄부터 읽어요",tone:"mute"},above(p,k?"기울었어요":"반듯해요",{tone:k?"bad":"ok"})]}; }},
      {n:"맞바꾸기",k:"직접 해보기",h:"셔터 한 칸 = 조리개 한 칸",
       b:`<p>셔터 시간을 절반으로 줄이면 빛도 절반이에요. 조리개 한 칸과 크기가 같아요. 그래서 셔터를 한 칸 빠르게 하면 조리개를 한 칸 열어서 밝기를 지켜요.</p>`,
       c:S=>{ const k=S.ex-3; return ctl(range("셔터 속도","ex",S.ex,0,6,1,lab(S.ex),"1/1000초","1/15초"))+`<p>${k?`기준 1/125초, f/8에서 셔터를 ${Math.abs(k)}칸 ${k>0?"느리게":"빠르게"} 했어요. 빛은 ${k>0?2**k+"배":"1/"+2**-k}예요. 조리개를 ${Math.abs(k)}칸 ${k>0?"조여":"열어"} <b>f/${FN[5+k]}</b>에 두면 같은 밝기예요.`:"기준이에요. 1/125초에 조리개 f/8로 찍어요."}</p>`; },
       r:`1/125와 1/60은 딱 두 배가 아니지만 한 칸으로 쳐요. 표준 숫자를 보기 좋게 반올림했기 때문이에요.`,
       scene:S=>{ const k=S.ex-3, c=part("optics2Cam","cam",-210,-60,{w:180,d:68,h:112,ap:Math.max(.05,1.4/FN[5+k])}), B=chart(seq(7,i=>2**i),{x:-20,y:110,sp:52,w:38,d:56,unit:2.6,id:"sh",lag:30,tone:i=>i===S.ex?"sun":"acc"}); return {B:[c,...B],L:[pin(c,"pa",.17,.74,"f/"+FN[5+k]),above(B[S.ex],lab(S.ex),{tone:"sun"})],V:[[160,140,180]]}; }},
      {n:"삼각대",k:"직접 해보기",h:"흔들림을 붙잡는 두 방법",legend:"보정 4칸은 예시예요. 제품마다 달라요.",
       b:`<p>밤거리를 50 mm로 찍는데 1/4초가 필요해요. 안전 속도 1/50초보다 훨씬 길어요. 손떨림 보정은 흔들림을 몇 칸 버텨 주고 <b>삼각대</b>는 카메라를 아예 붙잡아요.</p>`,
       c:S=>ctl(picks("카메라를 어떻게 잡을까요?","hold",HOLD,S.hold))+`<p>${[`1/4초는 안전 속도보다 약 ${hstop.toFixed(1)}칸 길어서 사진 전체가 흔들려요.`,"4칸을 버티면 약 1/3초까지 괜찮아요. 1/4초는 그 안이라 또렷해요.","카메라는 꼼짝 않아요. 그래도 걷는 사람은 조금 번져요."][S.hold]}</p>`,
       r:`보정과 삼각대는 카메라의 흔들림만 막아요. 걷는 사람까지 멈추려면 셔터를 빠르게 하고 ISO를 올려요.`,
       scene:S=>{ const tri=S.hold===2, c=part("optics2Cam","cam",-190,-20,{w:170,d:64,h:106,z:tri?70:40,ap:.8}), B=[c], L=[pin(c,"hd",.5,0,HOLD[S.hold],tri?60:40,"sun")]; if(!tri) B.push(part("person","me",-200,110,{h:70,w:40,d:40,m:"acc"})); const p=photo({kind:"port",ev:-.5,mv:.05,fg:S.hold?0:.9,bg:S.hold?0:.9}); B.push(p); L.push(above(p,S.hold?"또렷해요":"흔들렸어요",{tone:S.hold?"ok":"bad"})); return {B,W:tri?legs(c):[],L}; }}
    ]};
})();

/* ═════════ 노출 세 가지 ═════════ */
const EXPOSURE=(()=>{
  const FN=[1.4,2,2.8,4,5.6,8,11,16,22], SS=["1/1000","1/500","1/250","1/125","1/60","1/30","1/15","1/8","1/4","1/2","1"], ISO=[100,200,400,800,1600,3200,6400];
  const fN=i=>"f/"+FN[i], lab=i=>SS[i]+"초", sg=v=>(v>0?"+":v<0?"−":"")+num1(Math.abs(v))+"칸", diff=S=>(3-S.a)+(S.s-3)+S.i;
  const PZ=[["f/2","a",1],["1/1000초","s",0],["ISO 1600","i",4]];
  const CB=[["f/2 · 1/500 · 100",{bg:.9,mv:0,ns:0},"배경이 녹고 달리는 사람도 멈췄어요. 대신 심도가 얕아요."],["f/8 · 1/30 · 100",{bg:.1,mv:.2,ns:0},"배경까지 또렷하지만 달리는 사람이 번졌어요."],["f/8 · 1/500 · 1600",{bg:.1,mv:0,ns:.75},"모두 또렷하고 멈췄지만 자글자글한 잡음이 늘었어요."]];
  const MS=[["눈밭",.72,"snow"],["공원",.18,"port"],["밤거리",.045,"night"]], err=i=>Math.log2(MS[i][1]/.18);
  const SC=[["맑음",15],["흐림",12],["실내",8],["밤",5]], evSet=S=>(S.ma+1)+(10-S.mss), meter=S=>SC[S.msc][1]-evSet(S);
  const BL=(()=>{ const avg=.3*.18+.7*1.44, k=.18/avg, face=Math.log2(k); return [[face,face+3],[0,3],[0,1]]; })();
  const PIX=memo(()=>{ const r=rng(21), g=()=>{ let u=0; for(let k=0;k<6;k++) u+=r(); return (u-3)/Math.sqrt(.5); }; return seq(3000,()=>{ const q=r(); return q<.4?1+.35*g():q<.85?-.8+.6*g():-2.6+.5*g(); }); });
  const hist=memo(e=>{ const b=Array(16).fill(0); let hi=0, lo=0; for(const st of PIX()){ const v=255*Math.min(1,.18*2**(st+e))**(1/2.2); if(v>=254.5) hi++; if(v<4) lo++; b[Math.min(15,Math.floor(v/16))]++; } return {b,hi:hi/3000,lo:lo/3000}; });
  const cam=(o={})=>part("optics2Cam","cam",-120,0,o), photo=(o={})=>part("optics2Photo","pic",210,40,o);
  const pin=(b,id,fx,fz,text,dy=-28,t="mute")=>({id,x:b.x+fx*b.w,y:b.y+b.d,z:b.z+fz*b.h,dy,text,tone:t});
  const apOf=i=>Math.max(.05,1.4/FN[i]);
  return {id:"exposure",title:"노출 세 가지",sub:"조리개, 셔터, ISO를 맞바꾸며 같은 밝기를 만들어요.",legend:EX,key:"노출 노출 삼각형 ISO 감도 측광 노출 보정 역광 노출계 EV 히스토그램",
    init:()=>({step:0,pz:0,a:1,s:3,i:0,cb:0,msc:0,mc:0,mcp:0,bl:0,ma:3,mss:3,mscx:0,ev:0}),
    changed:(S,k)=>{ if(k==="pz"){ S.a=3; S.s=3; S.i=0; S[PZ[S.pz][1]]=PZ[S.pz][2]; } },
    goals:[["밝기를 정하는 세 가지",0],["같은 밝기로 맞추기",1],["같은 밝기, 다른 사진",2],["측광과 노출 보정",3],["역광 다루기",5],["노출계와 히스토그램 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["조리개","f/4"],["셔터","1/125초"],["ISO","100",1]];
      if(s===1) return [["설정",`${fN(S.a)} · ${lab(S.s)} · ISO ${ISO[S.i]}`],["밝기 차이",sg(diff(S)),1]];
      if(s===2) return [["밝기 차이","0칸"],["설정",CB[S.cb][0],1]];
      if(s===3) return [["장면 평균",pct(MS[S.mc][1])],["카메라의 실수",sg(-err(S.mc)),1]];
      if(s===4){ const need=S.mscx?-2:2; return [["보정",sg(S.mcp)],["알맞은 밝기와 차이",sg(S.mcp-need),1]]; }
      if(s===5){ const [f,k]=BL[S.bl]; return [["얼굴",sg(Math.round(f*10)/10)],["하늘",k>=2.5?"하얗게 날아감":sg(Math.round(k*10)/10),1]]; }
      if(s===6) return [["장면 밝기","EV "+SC[S.msc][1]],["눈금",sg(meter(S)),1]];
      const h=hist(S.ev); return [["하얗게 날아감",pct(h.hi),1],["새까맣게 묻힘",pct(h.lo)]]; },
    steps:[
      {n:"삼각형",k:"개념",h:"밝기를 정하는 세 손잡이",
       b:`<p>사진 밝기는 세 가지로 정해요. <b>조리개</b>와 <b>셔터</b>는 센서에 닿는 빛의 양을, <b>ISO</b>는 받은 신호를 얼마나 키울지를 정해요. 셋 다 한 칸이 두 배예요.</p>`,
       c:()=>table(["","밝게 하려면","대신 생기는 일"],[["조리개","크게 열기","심도가 얕아져요"],["셔터","길게 열기","움직임이 번져요"],["ISO","높이기","잡음이 늘어요"]]),
       r:`이 셋을 묶어 노출 삼각형이라고 불러요. 한쪽을 바꾸면 다른 쪽으로 메워서 밝기를 지켜요.`,
       scene:()=>{ const c=cam({ap:.45}), p=photo({kind:"port",bg:.3}); return {B:[c,p],L:[pin(c,"pa",.17,.74,"조리개"),pin(c,"psh",.85,.86,"셔터",-30),pin(c,"ps",.92,0,"ISO는 센서 신호",30,"sun"),under(p,"찍힌 사진")]}; }},
      {n:"같은 밝기",k:"직접 해보기",h:"하나를 바꾸면 나머지로 메워요",
       b:`<p>기준은 f/4, 1/125초, ISO 100이에요. 하나를 고정하고 나머지 둘로 <b>밝기 차이 0칸</b>을 맞춰요.</p>`,
       c:S=>{ const lk=PZ[S.pz][1], d=diff(S); return ctl(picks("고정할 것","pz",PZ.map(p=>p[0]),S.pz)+(lk!=="a"?range("조리개","a",S.a,0,8,1,fN(S.a),"열기","조이기"):"")+(lk!=="s"?range("셔터","s",S.s,0,10,1,lab(S.s),"빠르게","느리게"):"")+(lk!=="i"?range("ISO","i",S.i,0,6,1,String(ISO[S.i]),"100","6400"):""))+`<p>${d===0?"<b>같은 밝기예요!</b> 다른 둘이 짐을 나눠 졌어요.":d>0?`${d}칸 밝아요. 빛을 줄여 보세요.`:`${-d}칸 어두워요. 빛을 더하거나 ISO를 올려 보세요.`}</p>`; },
       r:`카메라의 A, S 모드는 하나를 정하면 나머지를 카메라가 맞춰요.`,
       scene:S=>{ const d=diff(S), c=cam({ap:apOf(S.a)}), p=photo({kind:"port",ev:Math.max(-3,Math.min(3,d)),ns:S.i>=3?(S.i-2)*.2:0,bg:S.a<2?.6:.15}); return {B:[c,p],L:[pin(c,"pa",.17,.74,fN(S.a)),pin(c,"psh",.85,.86,lab(S.s),-30),pin(c,"ps",.92,0,"ISO "+ISO[S.i],30),above(p,d?sg(d):"같은 밝기",{tone:d?"sun":"ok"})]}; }},
      {n:"다른 사진",k:"직접 해보기",h:"밝기는 같아도 사진은 달라요",
       b:`<p>세 설정은 모두 기준과 밝기가 같아요. 그런데 찍힌 사진은 달라요. 조리개는 <b>배경 흐림</b>, 셔터는 <b>움직임</b>, ISO는 <b>잡음</b>을 바꿔요.</p>`,
       c:S=>ctl(picks("설정 (조리개 · 셔터 · ISO)","cb",CB.map(x=>x[0]),S.cb))+`<p>${CB[S.cb][2]}</p>`,
       r:`어떤 사진을 원하는지 먼저 정하고, 대가는 덜 아픈 쪽에 넘기는 게 노출을 고르는 요령이에요.`,
       scene:S=>{ const p=part("optics2Photo","pic",40,20,{w:240,h:184,kind:"port",dx:.6,...CB[S.cb][1]}), c=part("optics2Cam","cam",-260,-40,{w:160,d:60,h:100,ap:S.cb?.18:.75}); return {B:[c,p],L:[above(p,["배경 흐림","움직임 번짐","잡음"][S.cb],{tone:"sun"}),under(p,"달리는 사람")]}; }},
      {n:"측광",k:"직접 해보기",h:"카메라는 모두 회색으로 봐요",legend:"장면의 평균 밝기는 어림한 예시예요.",
       b:`<p>카메라 속 <b>노출계</b>는 장면 전체를 평균해서 중간 회색(반사율 18%)이 되게 밝기를 정해요. 대부분 잘 맞지만 아주 밝거나 어두운 장면에서 틀려요.</p>`,
       c:S=>ctl(picks("장면","mc",MS.map(x=>x[0]),S.mc))+`<p>${["하얀 눈도 회색으로 만들어서 사진이 2칸 어두워요.","평균이 중간 회색에 가까워서 잘 맞아요.","어두운 밤을 회색으로 끌어올려서 2칸 밝아요."][S.mc]}</p>`,
       r:`카메라는 장면의 뜻을 몰라요. 하얀 눈인지 회색 돌인지 구분하지 못해서 둘 다 회색으로 찍어요.`,
       scene:S=>{ const p=photo({kind:MS[S.mc][2],ev:-err(S.mc)}), g=part("bar","card",-110,0,{w:70,d:70,h:90,m:"steel"}); return {B:[g,p],L:[above(g,"18% 회색"),above(p,S.mc===1?"알맞아요":sg(-err(S.mc)),{tone:S.mc===1?"ok":"bad"}),under(p,MS[S.mc][0])]}; }},
      {n:"노출 보정",k:"직접 해보기",h:"카메라의 실수를 바로잡아요",
       b:`<p>카메라가 틀릴 걸 알면 <b>노출 보정</b>으로 바로잡아요. +1은 카메라가 정한 것보다 한 칸 밝게, −1은 한 칸 어둡게 찍어요.</p>`,
       c:S=>{ const need=S.mscx?-2:2, d=S.mcp-need; return ctl(picks("장면","mscx",["눈밭","밤거리"],S.mscx)+GAP+range("노출 보정","mcp",S.mcp,-3,3,1,sg(S.mcp),"−3","+3"))+`<p>${d===0?(S.mscx?"<b>밤이 밤답게 어두워졌어요.</b>":"<b>눈이 하얗게 돌아왔어요.</b>"):d>0?`아직 ${d}칸 밝아요.`:`아직 ${-d}칸 어두워요.`}</p>`; },
       r:`카메라의 ± 단추나 다이얼이 노출 보정이에요. 1/3칸씩 움직이는 카메라가 많아요.`,
       scene:S=>{ const need=S.mscx?-2:2, d=S.mcp-need, c=cam({ap:.5,lit:.45+S.mcp*.12}), p=photo({kind:S.mscx?"night":"snow",ev:d}); return {B:[c,p],L:[pin(c,"comp",.6,.86,"보정 "+sg(S.mcp),-30,"sun"),above(p,d?sg(d):"알맞아요",{tone:d?"bad":"ok"})]}; }},
      {n:"역광",k:"직접 해보기",h:"해를 등진 얼굴이 까매요",legend:"하늘이 얼굴보다 3칸 밝고, 화면의 70%가 하늘인 예시예요.",
       b:`<p>해를 등진 사람은 얼굴이 어두워요. 무엇을 기준으로 재느냐에 따라 사진이 크게 달라져요. 세 방법을 비교해 봐요.</p>`,
       c:S=>ctl(picks("어떻게 잴까요?","bl",["전체 평균","얼굴만 재기","하늘에 맞추고 플래시"],S.bl))+`<p>${[`밝은 하늘에 끌려가 얼굴이 약 ${Math.abs(BL[0][0]).toFixed(1)}칸 어두워요. 실루엣 사진이 돼요.`,"얼굴은 알맞지만 하늘이 하얗게 날아가요. 한 점만 재는 이 방법을 <b>스폿 측광</b>이라고 해요.","하늘에 맞춰 어둡게 찍고 얼굴만 플래시로 밝혀요. 둘 다 살아나요."][S.bl]}</p>`,
       r:`흰 판으로 얼굴에 빛을 되비춰도 돼요. 여러 장을 합치는 방법은 3장 ‘어둠과 밝음을 함께’에서 봐요.`,
       scene:S=>{ const [f,k]=BL[S.bl], p=part("optics2Photo","pic",40,20,{w:230,h:176,kind:"back",ev:f,sky:k}), c=part("optics2Cam","cam",-250,-40,{w:160,d:60,h:100,ap:.5}); return {B:[c,p],L:[above(p,["얼굴이 까매요","하늘이 날아가요","둘 다 살았어요"][S.bl],{tone:S.bl===2?"ok":"bad"}),under(p,"해를 등진 사람")]}; }},
      {n:"노출계",k:"직접 해보기",h:"눈금을 0에 맞춰 봐요",legend:"장면 밝기(EV)는 어림값이에요. 맑은 날 f/16에 1/125초면 맞아요(맑은 날 16 규칙).",
       b:`<p>뷰파인더 눈금의 0이 카메라가 보기에 알맞은 밝기예요. 조리개와 셔터로 눈금을 0에 맞춰 보세요.</p>`,
       c:S=>{ const m=meter(S); return ctl(picks("장면","msc",SC.map(x=>x[0]),S.msc)+range("조리개","ma",S.ma,0,8,1,fN(S.ma),"열기","조이기")+range("셔터","mss",S.mss,0,10,1,lab(S.mss),"빠르게","느리게"))+`<p>${m===0?"<b>눈금이 0에 왔어요.</b> 알맞은 밝기예요.":m>0?`${m}칸 밝아요. 빛을 줄여요.`:`${-m}칸 어두워요. 빛을 더해요.`}</p>`; },
       scene:S=>{ const m=meter(S), k=Math.max(-3,Math.min(3,m)), c=part("optics2Cam","cam",-60,-150,{w:180,d:68,h:112,ap:apOf(S.ma)}), B=seq(7,i=>part("bar","mt"+i,-180+i*60,110,{w:40,d:40,h:i===k+3?60:i===3?34:20,m:i===k+3?(m===0?"green":"sun"):i===3?"navy":"steel",grow:1})); return {B:[c,...B],L:[above(B[k+3],m===0?"0":Math.abs(m)>3?(m>0?"+3 넘음":"−3 넘음"):sg(m),{tone:m===0?"ok":"sun"}),under(B[0],"−3"),under(B[6],"+3")]}; }},
      {n:"히스토그램",k:"직접 해보기",h:"밝기를 세어 쌓아요",legend:SIM,
       b:`<p>사진의 화소 3,000개를 밝기별로 세어 쌓은 그래프가 <b>히스토그램</b>이에요. 왼쪽은 어두운 화소, 오른쪽은 밝은 화소예요. 오른쪽 끝에 쌓이면 하얗게 날아간 거예요.</p>`,
       c:S=>{ const h=hist(S.ev); return ctl(range("노출","ev",S.ev,-3,3,1,sg(S.ev),"어둡게","밝게"))+`<p>하얗게 날아간 화소 <b>${pct(h.hi)}</b>, 새까만 화소 ${pct(h.lo)}. ${h.hi>.05?"날아간 하양은 나중에 되살릴 수 없어요.":h.lo>.05?"어두운 쪽이 벽에 붙었어요.":"양 끝에 붙지 않아서 고치기 쉬워요."}</p>`; },
       r:`화면으로 보면 밝기를 잘못 보기 쉬워요. 밝은 바깥에서는 히스토그램을 보는 게 더 정확해요.`,
       scene:S=>{ const h=hist(S.ev), mx=Math.max(...h.b), B=chart(h.b.map(v=>v/mx),{sp:30,w:24,d:54,unit:170,id:"hg",lag:12,tone:i=>i===15&&h.hi>.005?"bad":i===0&&h.lo>.005?"violet":"acc"}); return {B,L:[under(B[0],"어두움"),under(B[15],"밝음"),...(h.hi>.005?[above(B[15],"날아감 "+pct(h.hi),{tone:"bad"})]:[])],V:[[0,0,200]]}; }}
    ]};
})();

/* ═════════ 빛을 모으는 센서 (기존 레슨에 이어 붙이기) ═════════ */
{
  const MP=[12,24,48], GR=[3,4,6], pitch=i=>Math.sqrt(864/MP[i]), elec=i=>50*pitch(i)**2;
  const GAIN=[100,400,1600,6400], SIG=g=>3200*100/GAIN[g], snr=g=>SIG(g)/Math.sqrt(SIG(g)+9);
  const Z=(()=>{ const r=rng(5); return seq(9,()=>{ let u=0; for(let k=0;k<6;k++) u+=r(); return (u-3)/Math.sqrt(.5); }); })();
  const SZ=[["폰",9.6,7.2],["1인치",13.2,8.8],["APS-C",23.5,15.6],["풀프레임",36,24]], area=i=>SZ[i][1]*SZ[i][2], crop=i=>Math.hypot(36,24)/Math.hypot(SZ[i][1],SZ[i][2]);
  const chip=()=>({id:"chip",x:-155,y:-155,z:-18,w:310,d:310,h:18,tone:"dark"});
  more(KEEP["sensor"],{init:{mp:1,gain:0,sz:3},goals:[["화소 크기와 모이는 빛",0],["감도를 올릴 때 잡음",1],["센서 크기 비교",2]],steps:[
    {n:"화소 크기",k:"직접 해보기",h:"칸이 작으면 빛도 적어요",legend:"풀프레임(36 × 24 mm)에서 1 μm²마다 전자 50개가 모이는 예시예요. 칸 수는 줄여 그렸어요.",
     b:`<p>센서 넓이가 같으면 화소가 많을수록 한 칸이 작아져요. 작은 칸은 빛을 덜 받아 전자가 적게 모이고, 앞에서 본 <b>상대 잡음</b>이 커져요.</p>`,
     c:S=>ctl(picks("화소 수","mp",["1,200만","2,400만","4,800만"],S.mp))+`<p>한 칸 너비는 약 <b>${pitch(S.mp).toFixed(1)} μm</b>, 모이는 전자는 약 ${num(elec(S.mp))}개예요.</p>`,
     r:`사진을 같은 크기로 줄여 보면 작은 칸 여럿이 합쳐져서 차이가 많이 줄어요. 화소 수만으로 화질이 정해지지는 않아요.`,
     hud:S=>[["한 칸 너비",pitch(S.mp).toFixed(1)+" μm"],["상대 잡음",(100/Math.sqrt(elec(S.mp))).toFixed(1)+"%",1]],
     scene:S=>{ const g=GR[S.mp], c=300/g, hh=10+elec(S.mp)/40; return {B:[chip(),...seq(g*g,i=>({id:"cell"+i,x:-150+(i%g)*c+3,y:-150+Math.floor(i/g)*c+3,z:0,w:c-6,d:c-6,h:hh,top:g===3?num(elec(S.mp)):"",ts:18,tone:"sun",grow:1}))]}; }},
    {n:"감도",k:"직접 해보기",h:"ISO를 올리면 거칠어져요",legend:"ISO 100에서 전자 3,200개, 회로 잡음 3개인 예시예요. 숫자는 출력 밝기예요.",
     b:`<p>ISO를 두 칸 올리면 같은 밝기를 빛 1/4로 찍어요. 모자란 신호를 키우면 빛이 만든 흔들림도 함께 커져요. 회로가 더하는 작은 잡음도 커 보여요.</p>`,
     c:S=>ctl(picks("ISO","gain",GAIN.map(String),S.gain))+`<p>모인 전자 ${num(SIG(S.gain))}개, 신호 대 잡음 <b>${snr(S.gain).toFixed(1)}</b>. ${S.gain===3?"칸마다 숫자가 크게 들쭉날쭉해요.":"ISO를 올려 보세요."}</p>`,
     r:`잡음은 대부분 빛이 적어서 생겨요. 그래서 ISO보다 빛을 더 모으는 쪽이 근본 해결이에요.`,
     hud:S=>[["모인 전자",num(SIG(S.gain))+"개"],["신호 대 잡음",snr(S.gain).toFixed(1),1]],
     scene:S=>{ const k=snr(S.gain); return {B:[chip(),...seq(9,i=>{ const v=1+Z[i]/k; return {id:"cell"+i,x:i%3*96-137,y:Math.floor(i/3)*96-137,z:0,w:82,d:82,h:Math.max(4,70*v),top:String(Math.round(118*v)),ts:20,tone:"sun",grow:1}; })]}; }},
    {n:"센서 크기",k:"직접 해보기",h:"큰 센서는 빛을 넓게 받아요",legend:"센서 크기는 대표적인 예시예요. 같은 이름이라도 회사마다 조금 달라요.",
     b:`<p>같은 화각, 같은 밝기로 찍으면 센서 전체에 모이는 빛은 <b>넓이</b>에 비례해요. 그래서 큰 센서가 어두운 곳에서 잡음이 적어요.</p>`,
     c:S=>ctl(picks("센서","sz",SZ.map(x=>x[0]),S.sz))+`<p>${SZ[S.sz][1]} × ${SZ[S.sz][2]} mm, 풀프레임의 <b>${pct(area(S.sz)/864)}</b> 넓이예요. 같은 화각을 얻으려면 초점 거리를 ${crop(S.sz).toFixed(1)}로 나눠요.</p>`,
     r:`폰은 작은 센서의 약점을 여러 장을 찍어 합치는 계산으로 메워요. 3장 ‘어둠과 밝음을 함께’에서 봐요.`,
     hud:S=>[["넓이",num(area(S.sz))+" mm²"],["풀프레임보다",S.sz===3?"0칸":"−"+Math.log2(864/area(S.sz)).toFixed(1)+"칸",1],["환산 배율",crop(S.sz).toFixed(1)+"배"]],
     scene:S=>{ const B=[3,2,1,0].map((i,k)=>{ const w=SZ[i][1]*5, d=SZ[i][2]*5; return {id:"sz"+i,x:-w/2,y:-d/2,z:k*12,w,d,h:12,tone:i===S.sz?"sun":k%2?"acc thin":"dark"}; }); return {B,L:[{id:"szl",x:B[3-S.sz].x+B[3-S.sz].w,y:B[3-S.sz].y+B[3-S.sz].d,z:B[3-S.sz].z+12,dy:16,text:SZ[S.sz][0],tone:"sun"}],V:[[-90,-60,0],[90,60,60]]}; }}
  ]});
}

/* ═════════ 렌즈의 못난 점 ═════════ */
const ABERR=(()=>{
  const GL=[["보통 유리",64],["플린트 유리",36],["저분산(ED) 유리",81]], HO=[20,45,70], FO=[14,24,35,50,100], KK=[-.15,-.1,-.05,0,.05,.1,.15];
  const beam=(q,tone)=>({p:q.map(([x,z])=>[x,0,z]),tone,over:1});
  const lens=(x=-60)=>prism("lens",circleP().map(([a,z])=>[x+a*40,z*184]),{y:-22,t:22,tone:"ghost"});
  const conc=()=>prism("lens2",[...seq(13,i=>{ const z=92-i*184/12; return [-20+10+16*(z/92)**2,z]; }),...seq(13,i=>{ const z=-92+i*184/12; return [-20-10-16*(z/92)**2,z]; })],{y:-22,t:22,tone:"ghost"});
  const sensor=()=>({id:"sensor",x:130,y:-54,z:-74,w:12,d:108,h:148,tone:"dark"});
  const ray=(h,xf,x0=-60)=>{ const end=240, z=h*(1-(end-x0)/(xf-x0)); return [[-300,h],[x0,h],[xf,0],[end,z]]; };
  const angle=f=>Math.atan(21.63/f), cos4=f=>Math.cos(angle(f))**4;
  const QZ=[{kind:"land",ca:1},{kind:"land",vig:1},{kind:"grid",k:-.15},{kind:"port",sa:.9,bg:.6,fg:.6}], ANS=["색수차","주변부 어두움","왜곡","구면 수차"];
  const HINT=["밝은 하늘과 어두운 가지 사이에 색 테두리가 있어요.","귀퉁이로 갈수록 어두워져요.","곧은 선이 바깥으로 부풀었어요.","전체가 뿌옇고 빛이 번져 보여요."];
  return {id:"aberr",title:"렌즈의 못난 점",sub:"렌즈 한 장은 완벽하지 않아요. 생기는 흠과 고치는 방법을 봐요.",legend:EX,key:"수차 색수차 구면 수차 비네팅 주변부 광량 저하 왜곡 술통형 실패형 코팅 플레어 ED 비구면",
    init:()=>({step:0,gl:0,ho:2,fo2:1,kk:1,dbl:0,coat:0,el:10,qz:0,ans:-1,got:[-1,-1,-1,-1]}),
    changed:(S,k)=>{ if(k==="ans") S.got[S.qz]=S.ans; },
    goals:[["색마다 다른 초점",0],["가장자리 빛의 초점",1],["어두운 귀퉁이와 휜 선",2],["여러 장으로 지우기",4],["코팅과 플레어",5],["사진에서 찾아보기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["아베수",String(GL[S.gl][1])],["초점 차이",(100/GL[S.gl][1]).toFixed(2)+" mm",1]];
      if(s===1) return [["빛이 지나는 높이","±"+HO[S.ho]],["바깥 빛의 초점 차이",(2*(HO[S.ho]/70)**2).toFixed(2)+" mm",1]];
      if(s===2) return [["귀퉁이 각도",(angle(FO[S.fo2])*180/Math.PI).toFixed(0)+"°"],["귀퉁이 밝기",pct(cos4(FO[S.fo2])),1]];
      if(s===3) return [["가장자리",KK[S.kk]?(KK[S.kk]<0?"안으로 ":"밖으로 ")+Math.abs(KK[S.kk]*100).toFixed(0)+"%":"그대로",1]];
      if(s===4) return [["렌즈",S.dbl?"두 장":"한 장"],["색 초점 차이",S.dbl?"약 0.05 mm":"1.56 mm",1]];
      if(s===5){ const R=S.coat?.005:.04, T=(1-R)**(2*S.el); return [["면 하나의 반사",S.coat?"0.5%":"4%"],["남는 빛",pct(T),1]]; }
      return [["맞힌 사진",S.got.filter((g,i)=>g===i).length+" / 4",1]]; },
    steps:[
      {n:"색 번짐",k:"직접 해보기",h:"색마다 초점이 달라요",legend:"초점 거리 100 mm 렌즈, 아베수는 대표값이에요. 초점 차이는 30배로 키워 그렸어요.",
       b:`<p>유리는 파랑을 빨강보다 조금 더 꺾어요. 그래서 렌즈 한 장은 색마다 초점이 달라요. 밝은 경계에 색 테두리가 생기는 걸 <b>색수차</b>라고 해요.</p>`,
       c:S=>{ const V=GL[S.gl][1]; return ctl(picks("렌즈 유리","gl",GL.map(g=>g[0]),S.gl))+`<p>빨강과 파랑의 초점이 <b>${(100/V).toFixed(2)} mm</b> 벌어져요. ${V===81?"벌어짐이 줄어 색 번짐이 덜해요.":V===36?"빛을 많이 꺾는 유리일수록 색도 많이 갈라져요.":"센서를 어디에 두어도 한 색은 조금 번져요."}</p>`; },
       r:`초점 차이는 대략 초점 거리 ÷ 아베수예요. 아베수가 클수록 색이 덜 갈라지는 유리예요.`,
       scene:S=>{ const D=100/GL[S.gl][1]*30, xr=130+D/2, xb=130-D/2; return {B:[lens(),sensor()],W:[beam([[-300,0],[240,0]],""),...[70,-70].flatMap(h=>[beam(ray(h,xr),"bad"),beam(ray(h,xb),"acc")])],L:[{id:"lr",x:xr,y:0,z:-8,dy:40,text:"빨강 초점",tone:"bad"},{id:"lb",x:xb,y:0,z:8,dy:-40,text:"파랑 초점"},{id:"ll",x:-60,y:0,z:-92,dy:30,text:"렌즈",tone:"mute"}]}; }},
      {n:"구면 수차",k:"직접 해보기",h:"가장자리 빛이 먼저 모여요",legend:"가장 바깥 빛이 2 mm 앞에 모이는 예시예요. 차이는 높이의 제곱에 비례해요.",
       b:`<p>둥글게 깎은 렌즈는 가장자리로 들어온 빛을 조금 더 세게 꺾어요. 바깥 빛이 앞쪽에 모여 사진이 뿌옇게 번지는데, 이것이 <b>구면 수차</b>예요.</p>`,
       c:S=>{ const h=HO[S.ho]; return ctl(range("조리개","ho",S.ho,0,2,1,["작게","중간","크게"][S.ho],"조이기","열기"))+`<p>가장 바깥 빛은 가운데 빛보다 <b>${(2*(h/70)**2).toFixed(2)} mm</b> 앞에 모여요. ${S.ho?"조리개를 조여 보세요.":"가장자리 빛이 막혀서 번짐이 확 줄었어요."}</p>`; },
       r:`가장자리를 살짝 다른 곡면으로 깎은 비구면 렌즈로 이 번짐을 줄여요. 폰 카메라는 비구면 렌즈를 많이 써요.`,
       scene:S=>{ const hm=HO[S.ho], W=[beam([[-300,0],[240,0]],"")]; HO.forEach((h,i)=>{ if(h<=hm) for(const sg of [1,-1]) W.push(beam(ray(sg*h,130-40*(h/70)**2),["acc","sun","bad"][i])); }); const B=[lens(),sensor(),...[-1,1].map(i=>({id:"blade"+i,x:-118,y:-12,z:i<0?-98:hm+5,w:12,d:24,h:98-hm-5,tone:"dark"}))]; return {B,W,L:[{id:"ll",x:-60,y:0,z:-92,dy:30,text:"렌즈",tone:"mute"},{id:"lf",x:130-40*(hm/70)**2,y:0,z:0,dy:-46,text:hm>20?"바깥 빛 초점":"초점",tone:hm>20?"bad":""}],V:[[-300,0,110],[240,0,-110]]}; }},
      {n:"어두운 귀퉁이",k:"직접 해보기",h:"귀퉁이가 어두워져요",legend:"풀프레임(귀퉁이까지 21.6 mm)에 얇은 렌즈를 둔 단순 계산이에요.",
       b:`<p>사진 귀퉁이는 가운데보다 어둡기 쉬워요. 비스듬한 빛은 구멍이 납작해 보이고 더 먼 길을 가서 약해져요. 얇은 렌즈라면 밝기가 <b>cos⁴</b>만큼 줄어요.</p>`,
       c:S=>{ const f=FO[S.fo2], k=cos4(f); return ctl(picks("초점 거리","fo2",FO.map(v=>v+" mm"),S.fo2))+`<p>귀퉁이 각도 ${(angle(f)*180/Math.PI).toFixed(0)}°, cos⁴ = ${k.toFixed(2)}. 가운데보다 약 <b>${Math.abs(Math.log2(k)).toFixed(1)}칸</b> 어두워요.</p>`; },
       r:`실제 광각 렌즈는 설계로 이보다 덜 어둡게 만들어요. 조리개를 한두 칸 조이면 귀퉁이 어두움이 줄기도 해요.`,
       scene:S=>{ const f=FO[S.fo2], l=part("optics2Lens","lens",-200,0,{w:50+f*.9,ring:.5}), p=part("optics2Photo","pic",120,20,{w:220,h:170,kind:"land",vig:(1-cos4(f))*1.1}); return {B:[l,p],L:[above(l,f+" mm"),above(p,"귀퉁이 "+pct(cos4(f)),{tone:"sun"})]}; }},
      {n:"왜곡",k:"직접 해보기",h:"곧은 선이 휘어요",
       b:`<p>곧은 선이 휘어 보이는 걸 <b>왜곡</b>이라고 해요. 가운데가 부푼 술통형과 귀퉁이가 늘어난 실패형이 있어요. 광각은 술통형, 망원은 실패형이 흔해요.</p>`,
       c:S=>{ const k=KK[S.kk]; return ctl(range("왜곡","kk",S.kk,0,6,1,k?(k<0?"술통형":"실패형"):"없음","술통형","실패형"))+`<p>${k?`화면 가장자리 가운데가 ${Math.abs(k*100).toFixed(0)}% ${k<0?"안쪽으로 당겨졌어요.":"바깥으로 밀렸어요."}`:"곧은 선이 곧게 찍혀요."}</p>`; },
       r:`많은 카메라와 폰은 렌즈마다 왜곡을 재 두고 사진을 저장할 때 계산으로 펴요. 그래서 귀퉁이가 조금 잘려 나가요.`,
       scene:S=>{ const p=part("optics2Photo","pic",0,0,{w:280,h:214,kind:"grid",k:KK[S.kk]}); return {B:[p],L:[above(p,KK[S.kk]?(KK[S.kk]<0?"술통형":"실패형"):"왜곡 없음",{tone:KK[S.kk]?"sun":"ok"})]}; }},
      {n:"여러 장",k:"직접 해보기",h:"두 렌즈로 색을 지워요",legend:"보통 유리(아베수 64)와 플린트 유리(36)로 만든 초점 거리 100 mm 예시예요. 남는 차이는 어림값이에요.",
       b:`<p>볼록 렌즈와 오목 렌즈는 색을 반대로 갈라요. 색이 덜 갈라지는 볼록 렌즈에 많이 갈라지는 오목 렌즈를 붙이면 <b>색 번짐은 지우고</b> 모으는 힘은 남아요.</p>`,
       c:S=>ctl(picks("렌즈","dbl",["한 장","두 장 붙이기"],S.dbl))+`<p>${S.dbl?"볼록 43.8 mm와 오목 −77.8 mm를 붙였어요. 벌어짐이 약 0.05 mm로 줄어요.":"빨강과 파랑의 초점이 1.56 mm 벌어져요."}</p>`,
       r:`이런 렌즈를 색지움 렌즈라고 해요. 카메라 렌즈에 10장 넘게 들어가기도 하는 건 여러 수차를 서로 지우려는 거예요.`,
       scene:S=>{ const D=S.dbl?2:47, xr=130+D/2, xb=130-D/2, B=[lens(),sensor()]; if(S.dbl) B.push(conc()); return {B,W:[beam([[-300,0],[240,0]],""),...[70,-70].flatMap(h=>[beam(ray(h,xr,S.dbl?-30:-60),"bad"),beam(ray(h,xb,S.dbl?-30:-60),"acc")])],L:[{id:"ll",x:-60,y:0,z:-92,dy:30,text:S.dbl?"볼록 + 오목":"볼록 한 장",tone:"mute"},{id:"lf",x:130,y:0,z:0,dy:-46,text:S.dbl?"한 점에 모여요":"색이 갈라져요",tone:S.dbl?"ok":"bad"}]}; }},
      {n:"코팅",k:"직접 해보기",h:"반사를 줄이는 얇은 막",legend:"코팅한 면의 반사를 0.5%로 둔 예시예요.",
       b:`<p>유리 면 하나는 빛의 약 4%를 되비춰요. 렌즈가 여러 장이면 잃는 빛이 쌓이고, 안에서 튄 빛이 <b>플레어</b>와 유령 같은 점을 만들어요. 얇은 막인 <b>코팅</b>이 이를 줄여요.</p>`,
       c:S=>{ const R=S.coat?.005:.04, T=(1-R)**(2*S.el); return ctl(picks("코팅","coat",["없음","여러 겹 코팅"],S.coat)+GAP+range("렌즈 장수","el",S.el,1,16,1,S.el+"장","1장","16장"))+`<p>면 ${2*S.el}개를 지나면 빛이 <b>${pct(T)}</b> 남아요.</p>`; },
       r:`코팅된 렌즈 앞유리가 보랏빛이나 초록빛으로 보이는 까닭이에요. 막의 두께를 빛의 파장에 맞춰 반사를 지워요.`,
       scene:S=>{ const T=(1-(S.coat?.005:.04))**(2*S.el), l=part("optics2Lens","lens",-200,0,{w:170,d:100,h:100,coat:S.coat,ring:.5}), p=part("optics2Photo","pic",130,20,{w:220,h:170,kind:"land",fl:S.coat?.12:Math.min(1,(1-T)*1.4),sa:S.coat?0:(1-T)*.4}); return {B:[l,p],L:[above(l,S.coat?"코팅":"코팅 없음"),above(p,"남는 빛 "+pct(T),{tone:"sun"})]}; }},
      {n:"찾아보기",k:"직접 해보기",h:"사진 속 흠을 찾아요",
       b:`<p>네 장의 사진에 서로 다른 흠이 하나씩 있어요. 사진을 고른 뒤 어떤 흠인지 맞혀 보세요.</p>`,
       c:S=>{ const g=S.got[S.qz]; return ctl(picks("사진","qz",["1번","2번","3번","4번"],S.qz)+GAP+picks("무엇일까요?","ans",ANS,g))+`<p>${g<0?"사진을 잘 보고 골라 보세요.":g===S.qz?`<b>맞아요!</b> ${HINT[S.qz]}`:`다시 보세요. ${HINT[S.qz]}`}</p>`; },
       scene:S=>{ const g=S.got[S.qz], p=part("optics2Photo","pic",0,0,{w:280,h:214,...QZ[S.qz]}); return {B:[p],L:[above(p,g<0?`${S.qz+1}번 사진`:g===S.qz?"맞아요":"다시",{tone:g<0?"sun":g===S.qz?"ok":"bad"})]}; }}
    ]};
})();

/* ═════════ 스스로 초점 맞추기 ═════════ */
const AUTOFOCUS=(()=>{
  const con=p=>1/(1+((p-13)/3)**2), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const v=d=>50*d*1000/(d*1000-50), D2=[.5,.7,1,1.5,2,3,5,10], PAT=[30,80,45,110,55,90,35];
  const LUX=[["맑은 낮",10000],["밝은 실내",300],["촛불 옆",10],["달빛",.3]], afN=S=>LUX[S.lx][1]*10+(S.lamp?400:0), afS=S=>Math.sqrt(afN(S));
  const ZN=(()=>{ const r=rng(8); return seq(14,()=>{ let u=0; for(let k=0;k<6;k++) u+=r(); return (u-3)/Math.sqrt(.5); }); })();
  const DM=[[.45,"45 cm"],[.7,"70 cm"],[1,"1 m"],[2,"2 m"],[5,"5 m"],[Infinity,"무한대"]], MOT=[["느린 모터",20],["빠른 모터",60]], trav=S=>DM[S.dm][0]===Infinity?0:v(DM[S.dm][0])-50;
  const HF=40000/(2.8*.03)+200, nearT=s=>s*(HF-200)/(HF+s-400), farT=s=>s*(HF-200)/(HF-s);
  const TM=["한 번 맞추기","계속 맞추기","계속 + 예측"], focusT=S=>[20,S.dd+.8,S.dd+.05][S.tm];
  const SIT=["멈춘 인물","달리는 강아지","꽃 가까이"], MD=["한 번 맞추기","계속 맞추기","손으로 맞추기"];
  const RES=[[[1,"반셔터로 한 번 맞추고 구도를 잡아요. 얼굴 찾기와 함께 쓰면 좋아요."],[1,"멈춰 있어도 괜찮아요. 다만 초점이 조금씩 움찔거릴 수 있어요."],[0,"되긴 하지만 느려요. 사람이 살짝 움직이면 놓쳐요."]],
    [[0,"맞춘 뒤 강아지가 달려와서 흐려져요."],[1,"강아지를 따라 계속 다시 맞춰요. 예측까지 하면 더 좋아요."],[0,"손으로는 빠른 움직임을 따라가기 어려워요."]],
    [[0,"심도가 몇 mm뿐이라 엉뚱한 꽃잎에 맞기 쉬워요."],[0,"바람에 흔들리는 꽃을 따라 초점이 계속 바뀌며 헤매요."],[1,"화면을 크게 키워 보며 링을 돌려 꽃술에 딱 맞춰요."]]];
  const rows=(shift,noise=0)=>{ const B=[]; [[-70,shift/2,"acc"],[70,-shift/2,"sun"]].forEach(([y,dx,tn],r)=>PAT.forEach((h,i)=>B.push(part("bar",`r${r}_${i}`,-180+i*60+dx,y,{w:38,d:44,h:Math.max(4,h+noise*ZN[r*7+i]),m:tn,grow:1})))); return B; };
  const xT=d=>-200+d*22;
  return {id:"autofocus",title:"스스로 초점 맞추기",sub:"카메라가 어디에 초점을 맞출지 재고, 찾고, 따라가는 법을 봐요.",legend:EX,key:"자동 초점 AF 대비 검출 위상차 얼굴 인식 눈 인식 AF-S AF-C 수동 초점 MF 초점 모터",
    init:()=>({step:0,pos:2,stp:4,dir:1,tries:0,fin:0,sd:2,fd:5,sc3:0,md:0,lx:1,lamp:0,dm:2,mo:1,tm:0,dd:12,ss:0,mm2:0}),
    enter:S=>{ if(S.step===0) Object.assign(S,{pos:2,stp:4,dir:1,tries:0,fin:0}); },
    changed:(S,k)=>{ if(k==="pos") Object.assign(S,{stp:4,dir:1,tries:0,fin:0}); },
    acts:{climb:S=>{ if(S.fin) return false; const np=cl(S.pos+S.dir*S.stp,0,20), better=con(np)>con(S.pos); S.tries++; S.pos=np; if(!better){ S.dir*=-1; if(S.stp===1){ S.pos=cl(S.pos+S.dir,0,20); S.fin=1; return false; } S.stp=Math.max(1,Math.floor(S.stp/2)); } },
      move:S=>{ S.fd=S.sd; }},
    goals:[["대비로 찾기",0],["위상차로 한 번에 재기",1],["얼굴 찾기",2],["어두울 때 어려운 까닭",3],["렌즈를 움직이는 모터",4],["움직이는 물체 따라가기",5],["상황에 맞게 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["렌즈 자리",String(S.pos)],["대비",pct(con(S.pos)),1],["시도",S.tries+"번"]];
      if(s===1){ const dv=v(D2[S.sd])-v(D2[S.fd]); return [["피사체",D2[S.sd]+" m"],["초점",D2[S.fd]+" m"],["렌즈 이동",(dv>0?"+":"")+dv.toFixed(2)+" mm",1]]; }
      if(s===2){ const pk=S.md?0:S.sc3?2:1; return [["초점이 간 곳",["사람","뒤 배경","꽃"][pk],1]]; }
      if(s===3) return [["밝기",LUX[S.lx][0]],["신호 대 잡음",afS(S).toFixed(1),1]];
      if(s===4) return [["렌즈 이동",trav(S).toFixed(2)+" mm",1],["걸리는 시간",ms(trav(S)/MOT[S.mo][1]*1000)]];
      if(s===5){ const f=focusT(S), ok=S.dd*1000>=nearT(f*1000)&&S.dd*1000<=farT(f*1000); return [["선수",S.dd+" m"],["초점",f.toFixed(2)+" m"],["사진",ok?"또렷":"흐림",1]]; }
      return [["상황",SIT[S.ss]],["판정",RES[S.ss][S.mm2][0]?"좋아요":"다시",1]]; },
    steps:[
      {n:"대비",k:"직접 해보기",h:"가장 또렷한 자리를 찾아요",legend:"렌즈 자리 13이 가장 또렷한 예시예요.",
       b:`<p>또렷할수록 밝고 어두운 차이, 곧 <b>대비</b>가 커져요. 카메라는 렌즈를 조금씩 옮기며 대비가 가장 큰 자리를 찾아요. 산꼭대기를 더듬어 찾는 것과 같아요.</p>`,
       c:S=>ctl(range("렌즈 자리","pos",S.pos,0,20,1,String(S.pos),"0","20")+GAP+playBtn("climb","스스로 찾기",450))+`<p>${S.fin?`<b>${S.tries}번</b> 만에 찾았어요. 꼭대기를 지나쳤다가 되돌아오며 찾았어요.`:S.pos===13?"가장 또렷한 자리예요.":`대비 ${pct(con(S.pos))}. 직접 옮기거나 스스로 찾게 해 보세요.`}</p>`,
       r:`이 방법을 대비 검출이라고 해요. 정확하지만 지나쳐 봐야 꼭대기를 알아서 왔다 갔다 하며 시간이 걸려요.`,
       scene:S=>{ const B=chart(seq(21,con),{y:120,sp:22,w:16,d:40,unit:150,id:"cv",lag:10,tone:i=>i===S.pos?"sun":"acc"}), p=part("optics2Photo","pic",80,-150,{w:200,h:150,kind:"port",fg:Math.min(1,Math.abs(S.pos-13)/7),bg:.3}); return {B:[...B,p],L:[above(B[S.pos],"지금",{tone:"sun"}),above(p,S.pos===13?"또렷해요":"흐려요",{tone:S.pos===13?"ok":"mute"})]}; }},
      {n:"위상차",k:"직접 해보기",h:"어긋난 정도로 한 번에 재요",legend:"초점 거리 50 mm 렌즈의 예시예요. 어긋남은 키워 그렸어요.",
       b:`<p>렌즈의 왼쪽과 오른쪽으로 온 빛을 따로 받아 무늬를 견줘요. 초점이 맞으면 두 무늬가 겹치고, 틀리면 어긋나요. 이 방법이 <b>위상차</b> 검출이에요.</p>`,
       c:S=>{ const dv=v(D2[S.sd])-v(D2[S.fd]); return ctl(range("피사체 거리","sd",S.sd,0,7,1,D2[S.sd]+" m","가까이","멀리")+GAP+act("move","한 번에 옮기기"))+`<p>${Math.abs(dv)<.001?"<b>두 무늬가 겹쳤어요.</b> 초점이 맞았어요.":`어긋난 쪽과 양을 보면 렌즈를 <b>${dv>0?"앞으로":"뒤로"} ${Math.abs(dv).toFixed(2)} mm</b> 옮기면 된다는 걸 바로 알아요.`}</p>`; },
       r:`대비 방식과 달리 지나쳐 볼 필요가 없어서 빨라요. 요즘은 센서 화소 안에 위상차 칸을 섞어 두기도 해요.`,
       scene:S=>{ const dv=v(D2[S.sd])-v(D2[S.fd]), B=rows(cl(dv*25,-130,130)); return {B,L:[above(B[3],"왼쪽으로 온 빛"),above(B[10],"오른쪽으로 온 빛",{tone:"sun"})],V:[[-330,0,0],[330,0,120]]}; }},
      {n:"얼굴 찾기",k:"직접 해보기",h:"사람 얼굴을 먼저 찾아요",
       b:`<p>가운데 한 점에만 맞추면 주인공이 옆에 있을 때 놓쳐요. 요즘 카메라는 화면에서 <b>얼굴</b>을 찾아 그곳에 초점 칸을 옮겨요.</p>`,
       c:S=>{ const pk=S.md?0:S.sc3?2:1; return ctl(picks("장면","sc3",["옆에 선 사람","꽃 뒤의 사람"],S.sc3)+GAP+picks("초점 고르는 법","md",["가운데 한 점","얼굴 찾기"],S.md))+`<p>${pk===0?"<b>얼굴에 맞았어요.</b> 사람이 어디에 있든 따라가요.":pk===1?"가운데 있는 뒤 나무에 맞아서 사람이 흐려요.":"가운데 앞의 꽃에 맞아서 사람이 흐려요."}</p>`; },
       r:`요즘은 눈, 동물, 자동차까지 찾는 카메라도 있어요. 많이 찍어 둔 사진으로 학습한 계산을 써요.`,
       scene:S=>{ const pk=S.md?0:S.sc3?2:1, p=part("optics2Photo","pic",0,0,{w:280,h:214,kind:"face",flower:S.sc3,pick:pk}); return {B:[p],L:[above(p,pk?"놓쳤어요":"얼굴에 맞았어요",{tone:pk?"bad":"ok"})]}; }},
      {n:"어두울 때",k:"직접 해보기",h:"어두우면 무늬가 잡음에 묻혀요",legend:"빛 1 lx마다 전자 10개, 신호 대 잡음 5 이상이면 잴 수 있다고 둔 예시예요.",
       b:`<p>초점을 재려면 무늬가 보여야 해요. 어두우면 모이는 빛이 적어 무늬가 <b>잡음</b>에 묻혀요. 렌즈가 왔다 갔다 헤매는 까닭이에요.</p>`,
       c:S=>{ const ok=afS(S)>=5; return ctl(picks("밝기","lx",LUX.map(x=>x[0]),S.lx)+GAP+picks("보조광","lamp",["끔","켬"],S.lamp))+`<p>${ok?"무늬가 또렷해서 어긋남을 잴 수 있어요.":"잡음에 무늬가 묻혀서 잴 수 없어요."}${S.lamp?" 보조광이 가까운 피사체에 무늬를 비춰 줘요.":""}</p>`; },
       r:`무늬가 없는 흰 벽은 밝아도 초점을 잡기 어려워요. 이럴 땐 무늬가 있는 모서리에 맞춰요.`,
       scene:S=>{ const k=afS(S), B=rows(8,Math.min(90,60*5/k)); return {B:[...B,part("optics2Cam","cam",60,-260,{w:150,d:56,h:94,ap:.7,lit:Math.min(1,k/60)})],L:[above(B[3],k>=5?"잴 수 있어요":"못 재요",{tone:k>=5?"ok":"bad"})],V:[[-330,0,0],[330,0,120]]}; }},
      {n:"모터",k:"직접 해보기",h:"렌즈 속 작은 모터가 밀어요",legend:"초점 거리 50 mm 렌즈의 예시예요. 모터 속도도 예시예요.",
       b:`<p>가까운 곳에 초점을 맞출수록 <b>모터</b>가 렌즈를 센서에서 더 멀리 밀어요.</p>`,
       c:S=>{ const t=trav(S); return ctl(picks("피사체 거리","dm",DM.map(x=>x[1]),S.dm)+GAP+picks("모터","mo",MOT.map(x=>x[0]),S.mo))+`<p>${t?`초속 ${MOT[S.mo][1]} mm로 ${ms(t/MOT[S.mo][1]*1000)} 걸려요.`:"무한대에 맞춘 자리 그대로예요."}</p>`; },
       r:`안쪽의 가벼운 렌즈만 움직여 초점을 빨리 맞추기도 해요.`,
       scene:S=>{ const t=trav(S), l=part("optics2Lens","lens",-110,0,{w:170+t*8,d:100,h:100,ring:.3+t/6.25*.5}), b=part("bar","tv",200,0,{w:50,d:50,h:6+t*24,m:"sun",grow:1}); return {B:[l,b],L:[above(l,DM[S.dm][1]+"에 맞춤"),above(b,t.toFixed(2)+" mm",{tone:"sun"}),under(b,"움직인 거리")],V:[[200,0,170]]}; }},
      {n:"따라가기",k:"직접 해보기",h:"다가오는 선수를 놓치지 않게",legend:"초속 8 m, 재고 옮기는 데 0.1초, 200 mm f/2.8 렌즈인 예시예요.",
       b:`<p>초점을 맞추는 동안에도 선수는 다가와요. 다음 위치를 <b>예측</b>하면 어떨까요?</p>`,
       c:S=>{ const f=focusT(S), n=nearT(f*1000)/1000, fr=farT(f*1000)/1000; return ctl(picks("초점 방식","tm",TM,S.tm)+GAP+range("선수 거리","dd",S.dd,5,20,1,S.dd+" m","가까이","멀리"))+`<p>${["처음 20 m에서 맞춘 그대로라 다가오면 흐려져요.","0.1초 사이 0.8 m 다가와서 좁은 심도를 벗어나요.","다가오는 속도로 다음 자리를 셈해서 거의 딱 맞혀요."][S.tm]} 또렷한 범위는 ${n.toFixed(2)}~${fr.toFixed(2)} m예요.</p>`; },
       r:`이 방식을 계속 초점(AF-C)이라고 해요. 운동 경기나 새를 찍을 때 써요.`,
       scene:S=>{ const f=focusT(S), n=nearT(f*1000)/1000, fr=farT(f*1000)/1000, ok=S.dd>=n&&S.dd<=fr, z=part("pad","zone",(xT(n)+xT(fr))/2,0,{w:Math.max(6,(fr-n)*22),d:150,h:3,m:ok?"green":"sun"}), r=part("person","run",xT(S.dd),0,{h:70,w:40,d:40,z:3,m:ok?"acc":"off"}), c=part("optics2Cam","cam",-300,0,{w:140,d:54,h:88,ap:.9}), t=part("pad","track",50,0,{w:500,d:170,h:2,m:"steel"}); return {B:[t,c,{...z,z:2},r],L:[above(r,ok?"또렷해요":"흐려요",{tone:ok?"ok":"bad"}),under(t,`선수 ${S.dd} m · 초점 ${f.toFixed(2)} m`)]}; }},
      {n:"고르기",k:"직접 해보기",h:"상황에 맞는 초점 방식은?",
       b:`<p>상황마다 알맞은 초점 방식이 달라요. 찍을 것이 움직이는지, 심도가 얼마나 얕은지 생각하며 골라 보세요.</p>`,
       c:S=>{ const [ok,t]=RES[S.ss][S.mm2]; return ctl(picks("상황","ss",SIT,S.ss)+GAP+picks("초점 방식","mm2",MD,S.mm2))+`<p>${ok?"<b>좋아요!</b> ":""}${t}</p>`; },
       scene:S=>{ const [ok]=RES[S.ss][S.mm2], o=S.ss===2?{kind:"face",flower:1,pick:ok?2:1}:{kind:"port",fg:ok?0:.8,mv:S.ss===1&&!ok?.12:0}, p=part("optics2Photo","pic",60,20,{w:240,h:184,...o}), l=part("optics2Lens","lens",-230,0,{ring:S.mm2===2?.6:.3,stripe:S.mm2===2?"sun":0}); return {B:[l,p],L:[above(l,MD[S.mm2]),above(p,ok?"좋아요":"다시 골라요",{tone:ok?"ok":"bad"}),under(p,SIT[S.ss])]}; }}
    ]};
})();
