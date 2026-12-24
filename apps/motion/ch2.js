"use strict";
/* ═════════ 2장 힘과 가속 ═════════ */
{ // 새 부품 세 개: 수레, 공, 낙하산
  const q=v=>v.toFixed(1);
  const wheel=(x,Y,z,r,a)=>{ const c=P(x,Y,z); let s=`<g transform="matrix(${C.toFixed(4)} .5 0 1 ${q(c[0])} ${q(c[1])})"><circle r="${q(r)}" style="fill:#2b3550"/><circle class="n" r="${q(r*.42)}" style="fill:#b7c3d1"/>`;
    for(let i=0;i<3;i++){ const t=a+i*Math.PI/3, u=Math.cos(t)*r*.85, v=Math.sin(t)*r*.85; s+=`<path class="i" d="M${q(-u)} ${q(-v)}L${q(u)} ${q(v)}" style="fill:none;stroke:#dfe6ee;stroke-width:1.4"/>`; }
    return s+"</g>"; };
  // 수레: 몸통, 바퀴 두 개, 앞면 글자, 끝의 고리(hook)
  ART.motion2Cart=(w,d,h,o)=>{ const m=mat(o,"acc"), r=Math.min(13,h*.3), z0=r*1.3, t=h-z0, Y=d*.94, ink=m===MAT.sun||m===MAT.white||m===MAT.steel?"#1c2940":"#fff";
    let s=cube(0,d*.06,z0,w,d*.88,t,m)+onT(w*.1,d*.2,w*.8,d*.6,h,"rgba(255,255,255,.22)");
    if(o.hook) s+=cube(w,d*.4,z0+t*.35,10,d*.2,t*.3,MAT.steel);
    if(o.text) s+=word(o.text,"F",w/2,Y,z0+t*.5,o.fs||Math.min(18,t*.56),ink);
    for(const x of [w*.22,w*.78]) s+=wheel(x,Y,r,r,o.spin||0);
    return s; };
  // 공: 둥근 공, seam이면 줄무늬, crumple이면 구긴 종이 무늬
  ART.motion2Ball=(w,d,h,o)=>{ const m=mat(o,"sun"), r=Math.min(w,d,h)/2, R=r*RX, [a,b]=P(w/2,d/2,r);
    let s=disc(w/2,d/2,0,r*.85,"rgba(20,30,50,.18)",NOL)+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-R*.28)}" cy="${q(b-R*.3)}" r="${q(R*.55)}" style="fill:${m[0]};opacity:.75"/>`;
    if(o.seam) s+=`<path class="i" d="M${q(a-R)} ${q(b)}Q${q(a)} ${q(b+R*.55)} ${q(a+R)} ${q(b)}M${q(a)} ${q(b-R)}V${q(b+R)}" style="fill:none;stroke:#23211d;stroke-width:1.4"/>`;
    if(o.crumple) s+=`<path class="i" d="M${q(a-R*.6)} ${q(b-R*.2)}L${q(a-R*.1)} ${q(b+R*.1)}L${q(a+R*.2)} ${q(b-R*.4)}M${q(a-R*.2)} ${q(b+R*.5)}L${q(a+R*.3)} ${q(b+R*.2)}L${q(a+R*.6)} ${q(b+R*.5)}" style="fill:none;stroke:#9fb1c6;stroke-width:1.3"/>`;
    return s; };
  // 낙하산: k(0~1)만큼 갓이 펼쳐지고 아래에 짐이 매달려요
  ART.motion2Chute=(w,d,h,o)=>{ const m=mat(o,"bad"), k=o.k??1, R=w*(.14+.36*k), Hc=R*.7, c=P(w/2,d/2,h*.66), L=Math.min(w,d)*.3, top=P(w/2,d/2,L);
    let s=cube(w/2-L/2,d/2-L/2,0,L,L,L,MAT.card);
    if(o.text) s+=word(o.text,"F",w/2,d/2+L/2,L*.45,o.fs||12,"#23211d");
    for(const x of [-R,-R/2,0,R/2,R]) s+=`<path class="i" d="M${q(c[0]+x*.96)} ${q(c[1])}L${q(top[0])} ${q(top[1])}" style="fill:none;stroke:#23211d;stroke-width:1.2"/>`;
    s+=`<path d="M${q(c[0]-R)} ${q(c[1])}A${q(R)} ${q(Hc)} 0 0 1 ${q(c[0]+R)} ${q(c[1])}Q${q(c[0])} ${q(c[1]+Hc*.3)} ${q(c[0]-R)} ${q(c[1])}Z" style="fill:${m[1]}"/>`;
    for(const x of [-R*.5,0,R*.5]) s+=`<path class="i" d="M${q(c[0]+x)} ${q(c[1]+Hc*.06)}Q${q(c[0]+x*1.1)} ${q(c[1]-Hc*.85)} ${q(c[0])} ${q(c[1]-Hc)}" style="fill:none;stroke:rgba(255,255,255,.65);stroke-width:1.6"/>`;
    return s; };
}
SIZE.motion2Cart=[90,52,44]; SIZE.motion2Ball=[40,40,40]; SIZE.motion2Chute=[120,60,150];

/* ───────── 1. 힘 합치기 ───────── */
const VECT_=(()=>{
  const f1=(v,n=1)=>String(+v.toFixed(n)), Z=6, K=26, rad=d=>d*Math.PI/180;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  const DIR=[["동",1,0],["서",-1,0],["남",0,1],["북",0,-1]];
  const floor=(w,d)=>part("pad","fl",0,0,{w,d,h:Z});
  const cart=(x,y,o={})=>part("motion2Cart","car",x,y,{z:Z,text:"2 kg",...o});
  const dash=(a,b)=>({p:[a,b]});
  const steps=[
    {n:"화살",k:"직접 해보기",h:"힘은 화살로 그려요",
     b:`<p>힘에는 <b>크기</b>와 <b>방향</b>이 있어요. 그래서 화살로 그려요. 길이가 크기, 뾰족한 끝이 방향이에요.</p>`,
     c:S=>ctl(sl("미는 힘","f",S.f,1,6,1," N","약하게","세게")+picks("미는 방향","dir",DIR.map(d=>d[0]+"쪽"),S.dir))+`<p>${S.f} N은 눈금 ${S.f}칸이고, <b>${DIR[S.dir][0]}쪽</b>을 가리켜요.</p>`,
     r:`1 N은 사과 한 개의 무게쯤이에요.`,
     hud:S=>[["힘의 크기",S.f+" N",1],["방향",DIR[S.dir][0]+"쪽",0]],
     scene:S=>{ const [,dx,dy]=DIR[S.dir], F=S.f, z=Z+34, W=[arr([0,0,z],[dx*F*K,dy*F*K,z])];
       for(let i=1;i<=F;i++){ const px=dx*i*K, py=dy*i*K; W.push({p:[[px+dy*7,py-dx*7,z],[px-dy*7,py+dx*7,z]],tone:"solid",over:1}); }
       const nm=[[215,0],[-215,0],[0,165],[0,-165]];
       return {B:[floor(380,280),cart(0,0)],W,L:[tag("f",dx*F*K,dy*F*K,z,F+" N","sun",-30),...DIR.map((d,i)=>tag("c"+i,nm[i][0],nm[i][1],0,d[0],i===S.dir?"sun":"mute",0))],V:[[-250,-180,0],[250,180,0]]}; }},
    {n:"더하기",k:"직접 해보기",h:"같으면 더하고 반대면 빼요",
     b:`<p>한 줄 위의 힘은 같은 쪽이면 <b>더하고</b>, 반대쪽이면 <b>빼요</b>. 합친 힘이 <b>알짜힘</b>이에요.</p>`,
     c:S=>{ const a=S.a, b=S.b, net=S.mode?a-b:a+b;
       return ctl(sl("A의 힘","a",a,0,6,1," N","0 N","6 N")+sl("B의 힘","b",b,0,6,1," N","0 N","6 N")+picks("B는 어디서 밀까요?","mode",["같은 쪽","반대쪽"],S.mode))+`<p>${!S.mode?`${a} + ${b} = <b>${a+b} N</b>, 동쪽으로 가요.`:net>0?`${a} − ${b} = <b>${net} N</b>, A가 이겨서 동쪽으로 가요.`:net<0?`${b} − ${a} = <b>${-net} N</b>, B가 이겨서 서쪽으로 가요.`:`${a} − ${b} = <b>0 N</b>, 비겨서 가만히 있어요.`}</p>`; },
     hud:S=>{ const net=S.mode?S.a-S.b:S.a+S.b; return [["A의 힘",S.a+" N",0],["B의 힘",S.b+" N",0],["알짜힘",Math.abs(net)+" N"+(net?(net>0?" 동":" 서"):""),1]]; },
     scene:S=>{ const a=S.a, b=S.b, opp=S.mode, net=opp?a-b:a+b, k=18, cx=net*6, z=Z+36, ya=opp?0:-46, yb=opp?0:46, pa=part("person","pa",-200,ya,{z:Z,m:"acc"}), pb=opp?part("person","pb",200,0,{z:Z,m:"sun"}):part("person","pb",-200,46,{z:Z,m:"sun"});
       const W=[]; if(a) W.push(arr([-172,ya,z],[-172+a*k,ya,z],"acc")); if(b) W.push(opp?arr([172,yb,z],[172-b*k,yb,z],"sun"):arr([-172,yb,z],[-172+b*k,yb,z],"sun"));
       if(net) W.push({...arr([cx,0,Z+110],[cx+net*k,0,Z+110],"solid"),tone:"solid thick"});
       return {B:[floor(480,200),cart(cx,0),pa,pb],W,L:[above(pa,"A "+a+" N",{tone:"sun"}),above(pb,"B "+b+" N",{tone:"sun"}),tag("net",cx+net*k,0,Z+110,"합 "+Math.abs(net)+" N",net?"ok":"mute",-28)],V:[[-250,-100,0],[250,100,0]]}; }},
    {n:"직각",k:"직접 해보기",h:"직각이면 피타고라스",
     b:`<p>동쪽과 남쪽처럼 <b>직각</b>인 두 힘은 더하면 안 돼요. 직각삼각형의 빗변이 합친 힘이에요.</p>`,
     c:S=>{ const q2=S.ea*S.ea+S.so*S.so, R=Math.sqrt(q2); return ctl(sl("동쪽 힘","ea",S.ea,2,5,1," N","2 N","5 N")+sl("남쪽 힘","so",S.so,2,5,1," N","2 N","5 N"))+`<p>${S.ea}<sup>2</sup> + ${S.so}<sup>2</sup> = ${q2}, √${q2} = <b>${Number.isInteger(R)?R:f1(R,2)} N</b>${Number.isInteger(R)?"이에요. 딱 떨어져요.":"이에요."}</p>`; },
     r:`3, 4, 5는 목수가 직각을 맞출 때도 써요.`,
     hud:S=>{ const R=Math.hypot(S.ea,S.so); return [["동쪽",S.ea+" N",0],["남쪽",S.so+" N",0],["합친 힘",num1(R)+" N",1]]; },
     scene:S=>{ const K3=30, x=S.ea*K3, y=S.so*K3, z=Z+30, R=Math.hypot(S.ea,S.so);
       return {B:[floor(380,300),cart(0,0,{w:60,d:40,h:36})],W:[arr([0,0,z],[x,0,z],"sun"),arr([0,0,z],[0,y,z],"sun"),{...arr([0,0,z],[x,y,z],"solid"),tone:"solid thick"},dash([x,0,z],[x,y,z]),dash([0,y,z],[x,y,z])],
         L:[tag("te",x,0,z,"동 "+S.ea+" N","sun",-30),tag("ts",0,y,z,"남 "+S.so+" N","sun",-30),tag("tr",x,y,z,"합 "+num1(R)+" N","ok",30)],V:[[-200,-170,0],[200,170,0]]}; }},
    {n:"나누기",k:"직접 해보기",h:"힘을 둘로 쪼개요",
     b:`<p>줄을 비스듬히 당기면 <b>가로 성분</b>은 앞으로 밀고, <b>세로 성분</b>은 위로 들어 올려요.</p>`,
     c:S=>{ const t=rad(S.ang); return ctl(sl("줄의 각도","ang",S.ang,0,80,5,"°","나란히","거의 위로"))+`<p>10 N으로 당기면 가로 <b>${f1(10*Math.cos(t))} N</b>, 세로 <b>${f1(10*Math.sin(t))} N</b>이에요.</p>`; },
     r:`각이 클수록 앞으로 가는 힘은 줄어요.`,
     legend:"상자는 3 kg이고, 줄은 10 N으로 당겨요. 화살은 같은 눈금이에요.",
     hud:S=>[["가로 성분",f1(10*Math.cos(rad(S.ang)))+" N",1],["세로 성분",f1(10*Math.sin(rad(S.ang)))+" N",1]],
     scene:S=>{ const t=rad(S.ang), k=14, fx=10*Math.cos(t), fz=10*Math.sin(t), ox=-85, oz=26, tx=ox+fx*k, tz=oz+fz*k, cr=part("pack","bx",-120,0,{z:4,w:70,d:60,h:44,text:"3 kg",fs:18});
       const W=[arr([ox,0,oz],[tx,0,tz],"acc")]; if(fx>.3) W.push(arr([ox,0,oz],[tx,0,oz],"sun")); if(fz>.3) W.push(arr([ox,0,oz],[ox,0,tz],"sun")); W.push(dash([tx,0,oz],[tx,0,tz]),dash([ox,0,tz],[tx,0,tz]));
       return {B:[part("pad","fl",-20,0,{w:320,d:120,h:4}),cr,{id:"grip",x:tx-11,y:-11,z:tz-11,w:22,d:22,h:22,tone:"acc"}],W,L:[fx>.3?tag("lx",tx,0,oz,"가로 "+f1(fx)+" N","sun",30):null,fz>.3?tag("lz",ox,0,tz,"세로 "+f1(fz)+" N","sun",-28):null].filter(Boolean),V:[[-260,-60,0],[100,60,170]]}; }},
    {n:"줄다리기",k:"직접 해보기",h:"팀의 힘 합치기",
     b:`<p>한 사람이 100 N으로 당겨요. 팀의 힘은 <b>사람 수 × 100 N</b>이에요.</p>`,
     c:S=>{ const d=(S.nr-S.nl)*100; return ctl(sl("왼쪽 팀","nl",S.nl,1,6,1,"명","1명","6명")+sl("오른쪽 팀","nr",S.nr,1,6,1,"명","1명","6명"))+`<p>${S.nl*100} N 대 ${S.nr*100} N, 알짜힘은 <b>${Math.abs(d)} N</b>${d?`이고 ${d>0?"오른쪽":"왼쪽"}으로 가요.`:"이라 제자리예요."}</p>`; },
     r:`실제로는 발바닥 마찰이 승부를 크게 좌우해요.`,
     legend:"한 사람이 같은 100 N으로 당긴다고 놓은 예시예요.",
     hud:S=>[["왼쪽 팀",S.nl*100+" N",0],["오른쪽 팀",S.nr*100+" N",0],["알짜힘",Math.abs(S.nr-S.nl)*100+" N",1]],
     scene:S=>{ const d=S.nr-S.nl, k=24, z=Z+34, mx=d*20, P1=seq(S.nl,i=>part("person","l"+i,-210+i*40,0,{z:Z,m:"acc"})), P2=seq(S.nr,i=>part("person","r"+i,210-i*40,0,{z:Z,m:"sun"}));
       const W=[{p:[[-250,0,z],[250,0,z]],tone:"solid thick",over:1},arr([mx-14,0,Z+70],[mx-14-S.nl*k,0,Z+70],"acc"),arr([mx+14,0,Z+70],[mx+14+S.nr*k,0,Z+70],"sun")]; if(d) W.push({...arr([mx,0,Z+110],[mx+d*k,0,Z+110],"solid"),tone:"solid thick"});
       return {B:[part("pad","fl",0,0,{w:520,d:110,h:Z}),...P1,...P2,{id:"flag",x:mx-7,y:-7,z:Z+34,w:14,d:14,h:30,tone:"bad"}],W,L:[tag("tl",mx-14-S.nl*k,0,Z+70,"왼쪽 "+S.nl*100+" N","",60),tag("tr",mx+14+S.nr*k,0,Z+70,"오른쪽 "+S.nr*100+" N","sun",70),tag("tn",mx+d*k,0,Z+110,d?"알짜힘 "+Math.abs(d)*100+" N":"알짜힘 0 N",d?"ok":"mute",-28)],V:[[-280,-60,0],[280,60,150]]}; }},
    {n:"균형",k:"직접 해보기",h:"알짜힘 0 만들기",
     b:`<p>상자가 서쪽으로 3 N, 북쪽으로 4 N 당겨져요. 동쪽과 남쪽 줄을 얼마로 당기면 <b>가만히</b> 있을까요?</p>`,
     c:S=>{ const dx=S.e-3, dy=S.s-4, ok=!dx&&!dy; return ctl(sl("동쪽 줄","e",S.e,0,6,1," N","0 N","6 N")+sl("남쪽 줄","s",S.s,0,6,1," N","0 N","6 N"))+`<p>${ok?"<b>균형!</b> 알짜힘이 0이에요.":`동서로 ${dx?Math.abs(dx)+" N이 "+(dx>0?"동쪽":"서쪽")+"으로 남고":"는 맞고"}, 남북으로 ${dy?Math.abs(dy)+" N이 "+(dy>0?"남쪽":"북쪽")+"으로 남아요.":"는 맞았어요."}`}</p>`; },
     r:`가만히 있거나 일정한 속도면 알짜힘은 0이에요.`,
     hud:S=>{ const R=Math.hypot(S.e-3,S.s-4); return [["동서 남는 힘",(S.e-3>0?"동 ":S.e-3<0?"서 ":"")+Math.abs(S.e-3)+" N",0],["남북 남는 힘",(S.s-4>0?"남 ":S.s-4<0?"북 ":"")+Math.abs(S.s-4)+" N",0],["알짜힘",num1(R)+" N",1]]; },
     scene:S=>{ const k=24, dx=S.e-3, dy=S.s-4, ok=!dx&&!dy, z=Z+30, sx=Math.max(-70,Math.min(70,dx*12)), sy=Math.max(-70,Math.min(70,dy*12)), knot=(id,x,y,t)=>({id,x:x-9,y:y-9,z:z-9,w:18,d:18,h:18,tone:t});
       const W=[arr([sx,sy,z],[-3*k,0,z],"acc"),arr([sx,sy,z],[0,-4*k,z],"acc")]; if(S.e) W.push(arr([sx,sy,z],[S.e*k,0,z],"sun")); if(S.s) W.push(arr([sx,sy,z],[0,S.s*k,z],"sun"));
       return {B:[floor(380,300),cart(sx,sy,{w:60,d:50,h:40,m:ok?"green":"acc"}),knot("kw",-3*k,0,"acc"),knot("kn",0,-4*k,"acc"),knot("ke",S.e*k,0,"sun"),knot("ks",0,S.s*k,"sun")],W,
         L:[tag("lw",-3*k,0,z,"서 3 N","",-26),tag("ln",0,-4*k,z,"북 4 N","",-26),...(S.e?[tag("le",S.e*k,0,z,"동 "+S.e+" N","sun",-26)]:[]),...(S.s?[tag("ls",0,S.s*k,z,"남 "+S.s+" N","sun",-26)]:[]),tag("ct",0,0,150,ok?"균형!":"알짜힘 "+num1(Math.hypot(dx,dy))+" N",ok?"ok":"bad",-26)],V:[[-200,-170,0],[200,170,0]]}; }},
    {n:"세 줄",k:"직접 해보기",h:"매듭에 모인 세 줄",
     b:`<p>매듭이 가만히 있으니 세 힘의 합은 0이에요. 비스듬한 두 줄이 위로 올리는 힘이 무게와 같아요.</p>`,
     c:S=>{ const W=S.ms*9.8, T=W/(2*Math.cos(rad(S.al))); return ctl(sl("전등의 질량","ms",S.ms,1,5,1," kg","1 kg","5 kg")+sl("줄과 세로선 사이 각","al",S.al,10,70,5,"°","좁게","넓게"))+`<p>줄 하나 = ${f1(W)} ÷ (2 × cos ${S.al}°) = <b>${f1(T)} N</b>이에요. ${S.al>=60?"각이 크면 줄이 더 힘들어요.":"각이 좁으면 줄이 편해요."}</p>`; },
     hud:S=>{ const W=S.ms*9.8; return [["전등의 무게",f1(W)+" N",0],["줄 하나의 힘",f1(W/(2*Math.cos(rad(S.al))))+" N",1]]; },
     scene:S=>{ const W=S.ms*9.8, a=rad(S.al), T=W/(2*Math.cos(a)), Lr=170, X=Lr*Math.sin(a), zt=330, zk=zt-Lr*Math.cos(a), k=1.4, lamp=part("pack","lamp",0,0,{z:zk-50-44,w:56,d:44,h:44,text:S.ms+" kg",fs:17,m:"sun"});
       return {B:[{id:"beam",x:-190,y:-20,z:zt,w:380,d:40,h:18,tone:"dark"},lamp],
         W:[{p:[[-X,0,zt],[0,0,zk]],tone:"solid thick"},{p:[[X,0,zt],[0,0,zk]],tone:"solid thick"},{p:[[0,0,zk],[0,0,zk-50]],tone:"solid thick"},
           arr([0,0,zk],[-T*k*Math.sin(a),0,zk+T*k*Math.cos(a)],"acc"),arr([0,0,zk],[T*k*Math.sin(a),0,zk+T*k*Math.cos(a)],"acc"),arr([0,0,zk],[0,0,zk-W*k],"sun")],
         L:[tag("tt",0,0,zt+18,"줄 하나 "+f1(T)+" N","",-26),tag("tw",0,0,zk-W*k,"무게 "+f1(W)+" N","sun",28)],V:[[-200,0,350],[200,0,0]]}; }}
  ];
  return {id:"vector",title:"힘 합치기",sub:"힘은 화살이에요. 화살 둘을 어떻게 합칠까요?",legend:EX,key:"힘 벡터 화살 합력 알짜힘 성분 피타고라스 평형 장력 줄다리기",
    init:()=>({step:0,f:3,dir:0,a:3,b:2,mode:0,ea:3,so:4,ang:30,nl:3,nr:4,e:0,s:0,al:30,ms:2}),
    goals:[["힘을 화살로 그리기",0],["한 줄 위의 힘 더하기",1],["직각인 두 힘 합치기",2],["힘을 가로·세로로 나누기",3],["줄다리기와 알짜힘",4],["힘의 평형",5],["세 줄에 매달린 물건",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ───────── 2. 밀면 왜 빨라질까 (기존 레슨에 단계 잇기) ───────── */
{
  const f1=(v,n=1)=>String(+v.toFixed(n)), G=9.8, GM=1.62;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  const wh=(id,x,y,z,r,tone,d,rot)=>({id,x:x-r,y:y-d/2,z:z-r,w:2*r,d,h:2*r,tone,rot,...WHEEL});
  const rail=()=>[{id:"rail",x:-260,y:-36,z:-14,w:520,d:72,h:14,tone:"dark"},...seq(11,i=>({id:"tick"+i,x:-251+50*i,y:36,z:-12,w:3,d:2,h:10,tone:"sun thin"}))];
  const cartB=(id,x,m,tone="acc")=>{ const B=[{id,x:x-40,y:-24,z:28,w:80,d:48,h:32,face:m+" kg",fs:16,tone}]; for(const j of [-1,1]){ const a=x+j*23; B.push(wh(id+"wheel"+j,a,25,14,14,"dark",12,-x/14),{...wh(id+"hub"+j,a,33,14,8,"sun thin",4,-x/14),p:gearP(6,.25)}); } return B; };
  const coil=(x,zt,zb)=>({p:seq(120,i=>{ const q=i/119, a=q*14*Math.PI; return [x+16*Math.sin(a),-9*Math.cos(a),zt-(zt-zb)*q]; }),tone:"solid thick"});
  const mv=(a,t)=>{ if(a>=0) return [2*t+a*t*t/2,2+a*t]; const ts=2/-a, u=Math.min(t,ts); return [2*u+a*u*u/2,Math.max(0,2+a*u)]; };
  const beam=(id,x)=>({id,x:x-65,y:-16,z:300,w:130,d:32,h:18,tone:"dark"});
  more(KEEP["force"],{init:{wm:2,fr:2},
    acts:{run2:(S,dt)=>{ if(S.t>=3) S.t=0; S.t=Math.min(3,S.t+dt); return S.t<3; }},
    goals:[["무게와 질량의 차이",0],["달에서 무엇이 변할까",1],["일정한 속도와 알짜힘",2]],
    steps:[
      {n:"무게",k:"직접 해보기",h:"질량과 무게는 달라요",legend:"지구의 중력 가속도는 9.8 m/s²로 잡았어요. 용수철은 힘에 비례해 늘렸어요.",
       b:`<p><b>질량</b>은 물건의 양(kg), <b>무게</b>는 지구가 당기는 힘(N)이에요. 무게 = 질량 × 9.8이에요.</p>`,
       c:S=>ctl(sl("추의 질량","wm",S.wm,1,5,1," kg","1 kg","5 kg"))+`<p>${S.wm} kg × 9.8 = <b>${f1(S.wm*G)} N</b>이에요. 저울이 이만큼 늘어나요.</p>`,
       r:`저울의 ‘kg’ 눈금은 무게를 질량으로 바꿔 보여 줘요.`,
       hud:S=>[["질량",S.wm+" kg",0],["무게",f1(S.wm*G)+" N",1]],
       scene:S=>{ const W=S.wm*G, zt=300-(50+2*W), bob={id:"bob",x:-185,y:-27,z:zt-46,w:70,d:54,h:46,face:S.wm+" kg",fs:17,tone:"sun"}, B=chart(seq(5,i=>(i+1)*G),{x:50,sp:46,w:36,d:50,unit:4,id:"nb",lag:30,tone:i=>i+1===S.wm?"sun":"acc"});
         return {B:[beam("beam",-150),bob,...B],W:[coil(-150,300,zt)],L:[under(bob,"질량 "+S.wm+" kg"),above(B[S.wm-1],f1(W)+" N",{tone:"sun"}),under(B[0],"1 kg"),under(B[4],"5 kg")],V:[[-260,0,320],[300,60,0]]}; }},
      {n:"달에서",k:"직접 해보기",h:"달에 가져가면?",legend:"달의 중력 가속도는 1.62 m/s²예요. 수평으로 미는 계산은 마찰이 없다고 놓았어요.",
       b:`<p>달의 중력은 지구의 약 6분의 1이에요. 같은 추는 <b>무게만 줄고 질량은 그대로</b>예요.</p>`,
       c:S=>ctl(sl("추의 질량","wm",S.wm,1,5,1," kg","1 kg","5 kg"))+`<p>지구 ${f1(S.wm*G)} N, 달 ${f1(S.wm*GM)} N이에요. 마찰 없는 바닥을 4 N으로 밀면 지구와 달에서 가속도가 같아서 <b>${f1(4/S.wm,2)} m/s²</b>예요.</p>`,
       r:`달에서도 움직이는 물건을 멈추기는 똑같이 힘들어요.`,
       hud:S=>[["지구에서",f1(S.wm*G)+" N",0],["달에서",f1(S.wm*GM)+" N",1],["질량",S.wm+" kg",0]],
       scene:S=>{ const we=S.wm*G, wm=S.wm*GM, ze=300-(50+2*we), zm=300-(50+2*wm), be={id:"bob",x:-205,y:-27,z:ze-46,w:70,d:54,h:46,face:S.wm+" kg",fs:17,tone:"sun"}, bm={id:"bobm",x:95,y:-27,z:zm-46,w:70,d:54,h:46,face:S.wm+" kg",fs:17,tone:"sun"}, pe=part("pad","pe",-170,0,{w:150,d:110,h:8,m:"green"}), pm=part("pad","pm",130,0,{w:150,d:110,h:8,m:"steel"});
         return {B:[beam("beam",-170),beam("beamm",130),pe,pm,be,bm],W:[coil(-170,300,ze),coil(130,300,zm)],L:[above(be,"지구 "+f1(we)+" N",{tone:"sun"}),above(bm,"달 "+f1(wm)+" N",{tone:"sun"}),under(pe,"지구"),under(pm,"달")],V:[[-260,0,330],[260,60,0]]}; }},
      {n:"일정한 속도",k:"직접 해보기",h:"힘이 있어도 일정해요",legend:"수레는 2 kg이고 처음 속도는 2 m/s예요. 미는 힘은 4 N으로 놓았어요.",
       b:`<p>속도가 변하지 않으려면 <b>알짜힘이 0</b>이면 돼요. 미는 힘 4 N이 있어도 마찰이 4 N이면 합은 0이에요.</p>`,
       c:S=>{ const net=4-S.fr; return ctl(sl("마찰력","fr",S.fr,0,6,1," N","0 N","6 N")+playBtn("run2","굴려 보기",16))+`<p>알짜힘 4 − ${S.fr} = <b>${net} N</b>, ${net===0?"속도가 <b>그대로</b>예요.":net>0?"점점 빨라져요.":"점점 느려져요."}</p>`; },
       r:`엔진을 끈 우주선이 계속 나아가는 것도 같은 까닭이에요.`,
       hud:S=>{ const a=(4-S.fr)/2; return [["알짜힘",f1(4-S.fr)+" N",0],["가속도",f1(a)+" m/s²",0],["속도",f1(mv(a,S.t)[1])+" m/s",1]]; },
       scene:S=>{ const a=(4-S.fr)/2, [x,v]=mv(a,S.t), X=-210+x*22, W=[arr([X,0,100],[X+56,0,100],"acc")]; if(S.fr) W.push(arr([X,0,70],[X-S.fr*14,0,70],"sun")); if(v>.05) W.push(arr([X,0,170],[X+v*15,0,170],"solid"));
         return {B:[...rail(),...cartB("A",X,2)],W,L:[tag("pp",X+56,0,100,"미는 힘 4 N","sun",-26),...(S.fr?[tag("pf",X-S.fr*14,60,0,"마찰 "+S.fr+" N","",20)]:[]),...(v>.05?[tag("pv",X+v*15,0,170,f1(v)+" m/s","ok",-40)]:[])],V:[[-260,-36,185],[260,36,-24],[335,0,0],[-310,0,140]]}; }}
    ]});
}

/* ───────── 3. 미는 만큼 밀려요 ───────── */
const ACTION=(()=>{
  const f1=(v,n=1)=>String(+v.toFixed(n)), Z=6, G=9.8;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  const pad=(w,d,o={})=>part("pad","fl",0,0,{w,d,h:Z,...o});
  const board=(id,x,o={})=>part("motion2Cart",id,x,0,{z:Z,w:70,d:36,h:20,m:"navy",...o});
  const TMAX=[0,3,0,3,3,1.5,0];
  const pushX=(m,t)=>{ const a=200/m, u=Math.min(t,.4); return a*u*u/2+(t>.4?a*.4*(t-.4):0); };
  const horse=(x,z)=>[{id:"hBody",x:x-45,y:-16,z:z+34,w:90,d:32,h:34,tone:"sun"},...[[34,-10],[34,10],[-39,-10],[-39,10]].map(([dx,dy],i)=>({id:"hLeg"+i,x:x+dx-5,y:dy-5,z,w:10,d:10,h:34,tone:"dark"})),
    {id:"hNeck",x:x+30,y:-8,z:z+58,w:16,d:16,h:34,tone:"sun"},{id:"hHead",x:x+38,y:-8,z:z+84,w:32,d:16,h:16,tone:"sun"},{id:"hTail",x:x-52,y:-4,z:z+44,w:10,d:8,h:28,tone:"dark"}];
  const SURF=[["얼음",.1,"teal"],["매끈한 바닥",.3,"white"],["고무 바닥",.6,"navy"]];
  const SC=[
    {t:"벽 밀기",q:"손이 벽을 미는 힘의 짝은?",o:["땅이 발을 미는 힘","벽이 손을 미는 힘","손에 걸리는 중력"],ok:1,no:"짝은 손과 벽이 서로에게 주는 힘이에요."},
    {t:"공 차기",q:"발이 공을 차는 힘의 짝은?",o:["공이 발을 미는 힘","공에 걸리는 중력","공기가 공을 미는 힘"],ok:0,no:"짝은 발과 공이 서로에게 주는 힘이에요."},
    {t:"책과 책상",q:"지구가 책을 당기는 중력의 짝은?",o:["책상이 책을 받치는 힘","책이 책상을 누르는 힘","책이 지구를 당기는 힘"],ok:2,no:"짝은 책이 지구를 당기는 힘이에요. 책상이 받치는 힘은 같은 책에 걸려요."}];
  const steps=[
    {n:"쌍",k:"직접 해보기",h:"내가 밀면 상자도 밀어요",
     b:`<p>상자를 밀면 상자도 나를 되밀어요. 내가 미는 힘이 <b>작용</b>, 되미는 힘이 <b>반작용</b>이에요.</p>`,
     c:S=>ctl(sl("미는 힘","fo",S.fo,10,60,10," N","약하게","세게"))+`<p>${S.fo} N으로 밀면 상자도 <b>${S.fo} N</b>으로 되밀어요. 방향은 반대예요.</p>`,
     r:`스케이트를 신고 벽을 밀면 내가 밀려나는 까닭이에요.`,
     hud:S=>[["사람이 상자를",S.fo+" N",0],["상자가 사람을",S.fo+" N",1]],
     scene:S=>{ const F=S.fo, k=2.4; return {B:[pad(380,200),part("person","pp",-110,0,{z:Z,w:40,d:40,h:62,m:"acc"}),part("pack","bx",0,0,{z:Z,w:60,d:60,h:60,text:"상자",fs:18})],
       W:[arr([-60,14,Z+44],[-60+F*k,14,Z+44],"acc"),arr([-60,-14,Z+30],[-60-F*k,-14,Z+30],"sun")],L:[tag("a1",Math.max(-60+F*k,60),14,Z+90,"상자에 "+F+" N","",-28),tag("a2",Math.min(-60-F*k,-175),-14,Z+30,"사람에 "+F+" N","sun",30)],V:[[-250,-100,0],[250,100,0]]}; }},
    {n:"스케이트보드",k:"직접 해보기",h:"둘이 밀면 누가 빠를까",
     b:`<p>스케이트보드를 탄 두 사람이 서로 200 N으로 0.4초 밀어요. 속력은 <b>80 ÷ 질량</b>이에요.</p>`,
     c:S=>{ const vb=80/S.mb; return ctl(sl("B의 질량","mb",S.mb,20,80,10," kg","20 kg","80 kg")+playBtn("run","밀기",16))+`<p>A <b>2 m/s</b>, B <b>${num1(vb)} m/s</b>예요. 더 가벼운 쪽이 더 빨라요.</p>`; },
     legend:"A는 40 kg이에요. 서로 미는 힘은 200 N으로 일정하고 바닥 마찰은 뺀 예시예요.",
     hud:S=>[["A의 속력","2 m/s",0],["B의 속력",num1(80/S.mb)+" m/s",1]],
     scene:S=>{ const t=S.t, xa=-60-20*pushX(40,t), xb=60+20*pushX(S.mb,t), ba=board("bA",xa), bb=board("bB",xb), W=[], L=[];
       const pa=part("person","pA",xa,0,{z:Z+20,m:"acc",h:56}), pb=part("person","pB",xb,0,{z:Z+20,m:"sun",h:44+S.mb*.3,w:30+S.mb*.12,d:30+S.mb*.12});
       if(t<.4){ W.push(arr([0,0,Z+60],[-60,0,Z+60],"sun"),arr([0,0,Z+60],[60,0,Z+60],"acc")); L.push(tag("fa",-60,0,Z+60,"200 N","sun",-26),tag("fb",60,0,Z+60,"200 N","",30)); }
       else { const va=80/40, vb=80/S.mb; W.push(arr([xa,0,Z+94],[xa-va*16,0,Z+94],"solid"),arr([xb,0,Z+94],[xb+vb*16,0,Z+94],"solid")); L.push(tag("va",xa-va*16,0,Z+94,f1(va)+" m/s","ok",-26),tag("vb",xb+vb*16,0,Z+94,num1(vb)+" m/s","ok",-26)); }
       return {B:[pad(740,110),ba,bb,pa,pb],W,L:[...L,under(ba,"A 40 kg"),under(bb,"B "+S.mb+" kg")],V:[[-340,-60,0],[360,60,110]]}; }},
    {n:"다른 물체",k:"직접 해보기",h:"왜 지워지지 않을까요?",
     b:`<p>작용과 반작용은 <b>서로 다른 물체</b>에 걸려요. 한 물체만 보면 힘은 하나뿐이에요.</p>`,
     c:S=>ctl(picks("무엇을 볼까요?","view",["사람","상자","둘을 합쳐서"],S.view))+`<p>${["사람은 되미는 60 N만 받아 <b>뒤로</b> 밀려요.","상자는 미는 60 N만 받아 <b>앞으로</b> 가요.","안쪽의 두 힘이 지워져서 알짜힘은 <b>0 N</b>이에요."][S.view]}</p>`,
     r:`‘지워진다’는 말은 한 물체에 걸린 힘끼리만 써요.`,
     legend:"스케이트보드 위라서 바닥 마찰은 없다고 놓은 예시예요. 미는 힘은 60 N이에요.",
     hud:S=>[["사람이 받는 힘",S.view===1?"보지 않아요":"60 N 뒤쪽",0],["상자가 받는 힘",S.view===0?"보지 않아요":"60 N 앞쪽",0],["보는 물체의 알짜힘",["60 N","60 N","0 N"][S.view],1]],
     scene:S=>{ const v=S.view, xa=-70-(v===0?40:0), xb=70+(v===1?40:0), W=[], L=[], mute=v===2?"mute":null, ba=board("bA",xa), bb=board("bB",xb);
       if(v!==1) W.push(arr([-8,0,Z+56],[-62,0,Z+56],mute||"sun")); if(v!==0) W.push(arr([8,0,Z+36],[62,0,Z+36],mute||"acc"));
       if(v===0) L.push(tag("l0",-62,0,Z+56,"사람이 받는 힘 60 N","sun",-26)); if(v===1) L.push(tag("l1",62,0,Z+36,"상자가 받는 힘 60 N","",-26)); if(v===2) L.push(tag("l2",0,0,Z+80,"합치면 0 N","ok",-26));
       return {B:[pad(520,110),ba,bb,part("person","pA",xa,0,{z:Z+20,m:"acc",h:56}),part("pack","bx",xb,0,{z:Z+20,w:44,d:40,h:40,text:"상자",fs:15})],W,L:[...L,under(ba,"사람"),under(bb,"상자")],V:[[-290,-60,0],[290,60,100]]}; }},
    {n:"노 젓는 배",k:"직접 해보기",h:"노는 무엇을 밀까요",
     b:`<p>노로 물을 뒤로 밀면 <b>물이 노를 앞으로</b> 밀어요. 공중에서 저으면 밀 것이 없어요.</p>`,
     c:S=>{ const F=S.rw, a=F/100; return ctl(sl("물을 미는 힘","rw",F,20,100,20," N","약하게","세게")+picks("노의 끝","boat",["물속","공중"],S.boat)+playBtn("run","저어 보기",16))+`<p>${S.boat?"물에 닿지 않아 되미는 힘이 <b>0 N</b>이에요. 배는 그대로예요.":`되미는 ${F} N으로 가속도 <b>${f1(a)} m/s²</b>, 3초 뒤 ${f1(a*3)} m/s예요.`}</p>`; },
     legend:"사람과 배를 합쳐 100 kg으로 놓고, 물의 저항은 뺀 예시예요.",
     hud:S=>[["물이 노를 미는 힘",S.boat?"0 N":S.rw+" N",1],["가속도",S.boat?"0 m/s²":f1(S.rw/100)+" m/s²",0]],
     scene:S=>{ const a=S.boat?0:S.rw/100, bx=-120+30*a*S.t*S.t/2, inw=!S.boat, k=1.4, hull=prism("hull",[[bx-100,26],[bx-80,2],[bx+80,2],[bx+110,26]],{y:-30,t:60,tone:"sun"}), bladeX=bx-70, W=[], L=[];
       if(inw){ W.push(arr([bladeX,40,16],[bladeX-S.rw*k,40,16],"acc"),arr([bladeX,40,16],[bladeX+S.rw*k,40,16],"sun")); L.push(tag("w1",bladeX-S.rw*k,40,16,"물을 "+S.rw+" N","",30),tag("w2",bladeX+S.rw*k,40,16,"물이 "+S.rw+" N","sun",-28)); }
       return {B:[part("pad","wt",0,0,{w:640,d:200,h:8,m:"teal"}),hull,part("person","pp",bx-10,0,{z:26,m:"acc"}),rod("oar",[bx+5,52],[bladeX,inw?4:30],{width:6,y:34,t:6,tone:"dark"})],W,L:[...L,tag("bt",bx,0,60,"사람과 배 100 kg","mute",-26)],V:[[-310,-90,0],[310,90,70]]}; }},
    {n:"말과 수레",k:"직접 해보기",h:"말은 어떻게 끌까요",
     b:`<p>말이 끌면 수레도 같은 힘으로 말을 당겨요. 그래도 가는 까닭은 힘이 <b>서로 다른 물체</b>에 걸려서예요.</p>`,
     c:S=>{ const g=S.hg, a=g>100?(g-100)/600:0, T=g>100?100+200*a:g; return ctl(sl("말이 땅에서 받는 힘","hg",g,0,400,50," N","0 N","400 N")+playBtn("run","출발!",16))+`<p>수레는 끄는 힘 ${f1(T,0)} N 대 저항 ${f1(Math.min(g,100),0)} N이에요. ${g>100?`남는 힘으로 가속도 <b>${f1(a,2)} m/s²</b>예요.`:"<b>움직이지 않아요</b>."}</p>`; },
     r:`열쇠는 말의 발이 땅에서 받는 힘이에요.`,
     legend:"말 400 kg, 수레 200 kg이고, 길의 저항은 100 N으로 놓은 예시예요. 말은 상자 모양으로 그렸어요.",
     hud:S=>{ const g=S.hg, a=g>100?(g-100)/600:0, T=g>100?100+200*a:g; return [["땅이 말을 밀어요",g+" N",0],["말이 수레를 끌어요",f1(T,0)+" N",1],["길이 수레를 막아요",f1(Math.min(g,100),0)+" N",0],["가속도",f1(a,2)+" m/s²",1]]; },
     scene:S=>{ const g=S.hg, a=g>100?(g-100)/600:0, T=g>100?100+200*a:g, R=Math.min(g,100), sh=30*a*S.t*S.t/2, xc=-170+sh, xh=90+sh, k=.28;
       const W=[{p:[[xc+58,0,Z+22],[xh-45,0,Z+22]],tone:"solid thick"}]; if(T>0) W.push(arr([xc+58,0,Z+44],[xc+58+T*k,0,Z+44],"sun"),arr([xh-45,0,Z+44],[xh-45-T*k,0,Z+44],"acc")); if(g>0) W.push(arr([xh+20,0,Z+4],[xh+20+g*k,0,Z+4],"acc")); if(R>0) W.push(arr([xc,0,Z+4],[xc-R*k,0,Z+4],"sun"));
       return {B:[pad(660,120),part("motion2Cart","car",xc,0,{z:Z,w:96,d:56,h:46,m:"acc",text:"200 kg",hook:1}),...horse(xh,Z)],W,L:[tag("nh",xh,0,Z+100,"말의 알짜힘 "+f1(g-T,0)+" N","",-26),tag("nc",xc,0,Z+50,"수레의 알짜힘 "+f1(T-R,0)+" N","sun",-30)],V:[[-340,-60,0],[340,60,130]]}; }},
    {n:"걸을 때",k:"직접 해보기",h:"바닥도 나를 밀어요",
     b:`<p>발로 땅을 뒤로 밀면 땅이 나를 <b>앞으로</b> 밀어요. 바닥이 미끄러우면 받을 수 있는 힘이 작아요.</p>`,
     c:S=>{ const m=50, need=m*S.ac, max=SURF[S.fl][1]*m*G; return ctl(picks("바닥","fl",SURF.map(s=>s[0]),S.fl)+sl("원하는 가속도","ac",S.ac,1,5,1," m/s²","느긋이","출발")+playBtn("run","걸어 보기",16))+`<p>50 kg이 ${S.ac} m/s²로 가려면 <b>${num(need)} N</b>이 필요해요. 이 바닥은 최대 <b>${num(max)} N</b>이라 ${need<=max?"잘 걸어요.":"<b>미끄러져요</b>."}</p>`; },
     legend:"사람은 50 kg이에요. 마찰 계수는 얼음 0.1, 매끈한 바닥 0.3, 고무 바닥 0.6으로 놓은 예시예요. 마찰은 다음 레슨에서 배워요.",
     hud:S=>{ const m=50, need=m*S.ac, max=SURF[S.fl][1]*m*G; return [["필요한 힘",num(need)+" N",0],["받을 수 있는 최대",num(max)+" N",1],["결과",need<=max?"걸어요":"미끄러져요",0]]; },
     scene:S=>{ const m=50, need=m*S.ac, max=SURF[S.fl][1]*m*G, got=Math.min(need,max), a=got/m, px=-200+30*a*S.t*S.t/2, k=.4, bars=chart([need,max],{x:120,sp:100,w:44,d:60,unit:.5,id:"fb",lag:40,tone:i=>i?"sun":need>max?"bad":"acc"});
       return {B:[part("pad","fl",-20,0,{w:420,d:130,h:Z,m:SURF[S.fl][2]}),part("person","pp",px,0,{z:Z,w:40,d:40,h:62,m:"acc"}),...bars],W:[arr([px,-10,Z+4],[px-got*k,-10,Z+4],"acc"),arr([px,12,Z+4],[px+got*k,12,Z+4],"sun")],
         L:[tag("fa",px-Math.max(got*k,100),-10,Z+4,"발이 바닥을 밀어요","",30),tag("fb2",px+Math.max(got*k,100),12,Z+4,"바닥이 발을 밀어요","sun",-30),under(bars[0],"필요"),under(bars[1],"최대")],V:[[-250,-80,0],[220,80,150]]}; }},
    {n:"짝 찾기",k:"직접 해보기",h:"반작용을 골라요",
     b:`<p>힘의 짝은 두 물체가 <b>서로에게</b> 주는 같은 종류의 힘이에요.</p>`,
     c:S=>{ const q=SC[S.sc]; return ctl(picks("상황","sc",SC.map(s=>s.t),S.sc)+picks(q.q,"an",q.o,S.an))+`<p>${S.an<0?"짝을 골라 보세요.":S.an===q.ok?"<b>맞아요!</b> 서로에게 주는 힘이에요.":q.no}</p>`; },
     legend:"그림의 화살은 힘을 받는 물체에 그렸어요.",
     hud:S=>[["고른 상황",SC[S.sc].t,0],["내 답",S.an<0?"고르는 중":S.an===SC[S.sc].ok?"맞아요":"다시 생각해요",S.an===SC[S.sc].ok?1:0]],
     scene:S=>{ const ok=S.an===SC[S.sc].ok, B=[], W=[], L=[];
       if(S.sc===0){ B.push(pad(380,180),part("person","pp",-100,0,{z:Z,w:40,d:40,h:62,m:"acc"}),{id:"wall",x:10,y:-80,z:Z,w:24,d:160,h:100,tone:"dark"}); W.push(arr([-50,0,Z+40],[0,0,Z+40],"acc")); L.push(tag("g1",-25,0,Z+40,"손이 벽을","",-28)); if(ok){ W.push(arr([-4,0,Z+22],[-54,0,Z+22],"sun")); L.push(tag("g2",-29,0,Z+22,"벽이 손을","sun",30)); } }
       else if(S.sc===1){ B.push(pad(380,180),part("person","pp",-130,0,{z:Z,w:40,d:40,h:62,m:"acc"}),part("motion2Ball","bl",20,0,{z:Z,w:44,d:44,h:44,m:"sun",seam:1})); W.push(arr([-90,0,Z+18],[-4,0,Z+18],"acc")); L.push(tag("g1",-47,0,Z+18,"발이 공을","",-28)); if(ok){ W.push(arr([-4,0,Z+34],[-90,0,Z+34],"sun")); L.push(tag("g2",-47,0,Z+34,"공이 발을","sun",-60)); } }
       else { B.push(part("pad","fl",0,0,{w:380,d:220,h:Z,m:"green"}),part("pack","dk",0,0,{z:Z,w:130,d:90,h:60,m:"card"}),part("pack","bk",0,0,{z:Z+60,w:60,d:44,h:12,m:"acc"})); W.push(arr([0,0,Z+120],[0,0,Z+74],"acc")); L.push(tag("g1",0,0,Z+120,"지구가 책을","",-28),tag("ge",-130,60,Z,"지구","mute",0)); if(ok){ W.push(arr([-130,60,Z+4],[-130,60,Z+60],"sun")); L.push(tag("g2",-130,60,Z+60,"책이 지구를","sun",-28)); } }
       return {B,W,L,V:[[-250,-120,0],[250,120,140]]}; }}
  ];
  return {id:"action",title:"미는 만큼 밀려요",sub:"내가 밀면 상대도 나를 밀어요. 힘은 짝으로 와요.",legend:EX,key:"작용 반작용 뉴턴 제3법칙 노 젓기 말과 수레 스케이트보드",
    init:()=>({step:0,t:0,fo:30,mb:40,view:0,rw:60,boat:0,hg:300,fl:2,ac:2,sc:0,an:-1}),
    enter:S=>{ S.t=0; }, changed:(S,k)=>{ S.t=0; if(k==="sc") S.an=-1; },
    acts:{run:(S,dt)=>{ const end=TMAX[S.step]||3; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt); return S.t<end; }},
    goals:[["작용과 반작용 한 쌍",0],["가벼운 쪽이 더 빨라요",1],["힘이 서로 다른 물체에 걸려요",2],["노 젓는 배",3],["말과 수레의 함정",4],["걸을 때 바닥이 미는 힘",5],["짝 가려내기",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ───────── 4. 마찰 ───────── */
const FRICT=(()=>{
  const f1=(v,n=1)=>String(+v.toFixed(n)), Z=6, G=9.8, N2=2*G;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v,2)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  const SURF=[["매끈한 바닥",.3,.2,"white",3,16],["나무 바닥",.5,.35,"card",5,24],["거친 바닥",.6,.5,"navy",8,34]];
  const mv=(a,t,v0)=>{ if(a>=0) return [v0*t+a*t*t/2,v0+a*t]; const ts=v0/-a, u=Math.min(t,ts); return [v0*u+a*u*u/2,Math.max(0,v0+a*u)]; };
  const TMAX=[0,0,2,0,0,0,3];
  const surf=S=>picks("바닥","sf",SURF.map(s=>s[0]),S.sf);
  const steps=[
    {n:"거칠기",k:"직접 해보기",h:"확대하면 울퉁불퉁해요",
     b:`<p>두 면의 올록볼록이 맞물려 움직임을 막아요. 이 힘이 <b>마찰력</b>이고, 움직이려는 쪽의 반대예요.</p>`,
     c:S=>ctl(surf(S))+`<p>${SURF[S.sf][0]}의 마찰 계수 <b>μ</b>(뮤)는 ${SURF[S.sf][2]}이에요. 클수록 거칠어요.</p>`,
     r:`마찰 계수는 단위가 없는 숫자예요.`,
     hud:S=>[["바닥",SURF[S.sf][0],0],["마찰 계수 μ",f1(SURF[S.sf][2],2),1]],
     scene:S=>{ const [nm,,,col,n,th]=SURF[S.sf], x0=-10, wd=220, pt=wd/n, zb=22+th*1.2, B=[part("pad","fl",-230,0,{w:170,d:130,h:Z,m:col}),part("pack","bx",-230,0,{z:Z,w:56,d:50,h:34,text:"2 kg",fs:15}),{id:"low",x:x0,y:-35,z:0,w:wd,d:70,h:22,tone:"dark"},{id:"up",x:x0,y:-35,z:zb,w:wd,d:70,h:22,tone:"sun"}];
       for(let i=0;i<n;i++) B.push(prism("lt"+i,[[x0+i*pt,22],[x0+(i+1)*pt,22],[x0+(i+.5)*pt,22+th]],{y:-35,t:70,tone:"dark"}));
       for(let i=1;i<n;i++) B.push(prism("ut"+i,[[x0+(i-.5)*pt,zb],[x0+(i+.5)*pt,zb],[x0+i*pt,zb-th]],{y:-35,t:70,tone:"sun"}));
       return {B,W:[{p:[[-200,0,Z+17],[x0,0,24]]},arr([x0+wd*.5,48,zb+11],[x0+wd*.5+60,48,zb+11],"acc"),arr([x0+wd*.5,48,22+th/2],[x0+wd*.5-60,48,22+th/2],"sun")],
         L:[tag("zm",x0+wd/2,0,zb+22,"확대한 모습","mute",-26),tag("lm",x0+wd*.5-60,48,22+th/2,"마찰","sun",30),tag("lp",x0+wd*.5+60,48,zb+11,"미는 쪽","",-26),tag("sn",-230,0,Z,nm,"mute",50)],V:[[-330,-70,0],[230,70,120]]}; }},
    {n:"정지 마찰",k:"직접 해보기",h:"끌리기 직전이 가장 세요",
     b:`<p>점점 세게 당겨요. 한계(<b>최대 정지 마찰</b>)를 넘으면 끌려가고, 그 뒤 <b>운동 마찰</b>은 더 작아요.</p>`,
     c:S=>{ const [,us,uk]=SURF[S.sf], fs=us*N2, fk=uk*N2, F=S.pu, sd=F>fs; return ctl(sl("당기는 힘","pu",F,1,15,1," N","1 N","15 N")+surf(S))+`<p>한계는 ${f1(fs)} N이에요. ${sd?`${F} N은 한계를 넘어 <b>끌려가고</b> 마찰은 ${f1(fk)} N으로 줄어요.`:`${F} N은 한계 안이라 <b>가만히</b> 있고 마찰도 ${F} N이에요.`}</p>`; },
     legend:"2 kg 상자예요. 정지 μ는 0.3, 0.5, 0.6이고 운동 μ는 0.2, 0.35, 0.5로 놓은 예시예요.",
     hud:S=>{ const [,us,uk]=SURF[S.sf], fs=us*N2, sd=S.pu>fs; return [["당기는 힘",S.pu+" N",0],["마찰력",f1(sd?uk*N2:S.pu)+" N",1],["상태",sd?"미끄러져요":"멈춰 있어요",0]]; },
     scene:S=>{ const [,us,uk,col]=SURF[S.sf], fs=us*N2, fk=uk*N2, F=S.pu, sd=F>fs, f=sd?fk:F, cx=-210+(sd?60:0), k=8, B=chart(seq(15,i=>{ const x=i+1; return x>fs?fk:x; }),{x:40,sp:20,w:15,d:50,unit:k,id:"fr",lag:12,tone:i=>i+1===F?"sun":i+1>fs?"bad":"acc"});
       return {B:[part("pad","fl",-190,0,{w:230,d:110,h:Z,m:col}),part("pack","bx",cx,0,{z:Z,w:56,d:50,h:34,text:"2 kg",fs:15}),...B],W:[arr([cx,0,Z+17],[cx+F*k,0,Z+17],"acc"),arr([cx,0,Z+8],[cx-f*k,0,Z+8],"sun"),{p:[[30,0,fs*k],[330,0,fs*k]],tone:"mute",over:1}],
         L:[above(B[F-1],f1(f)+" N",{tone:"sun"}),tag("lm",30,0,fs*k,"한계 "+f1(fs)+" N","",-26),tag("pf",cx+F*k,0,Z+17,"당김 "+F+" N","",60)],V:[[-310,-60,0],[340,60,130]]}; }},
    {n:"운동 마찰",k:"직접 해보기",h:"f = μ × N",
     b:`<p>미끄러질 때 마찰력은 <b>f = μ × N</b>이에요. N은 바닥이 수직으로 받치는 힘이고, 평평하면 무게와 같아요.</p>`,
     c:S=>{ const uk=SURF[S.sf][2], f=uk*N2, F=S.pf, a=(F-f)/2; return ctl(surf(S)+sl("당기는 힘","pf",F,2,14,1," N","2 N","14 N")+playBtn("run","당겨 보기",16))+`<p>${f1(uk,2)} × ${f1(N2)} = <b>${f1(f)} N</b>. 알짜힘 ${f1(F-f)} N이라 ${a>.05?"빨라져요.":a<-.05?"느려져요.":"일정해요."}</p>`; },
     legend:"2 kg 상자가 처음에 1 m/s로 미끄러지고 있다고 놓았어요.",
     hud:S=>{ const f=SURF[S.sf][2]*N2, a=(S.pf-f)/2; return [["수직 항력",f1(N2)+" N",0],["마찰력 f",f1(f)+" N",1],["가속도",f1(a)+" m/s²",0]]; },
     scene:S=>{ const [,,uk,col]=SURF[S.sf], f=uk*N2, F=S.pf, a=(F-f)/2, [x]=mv(a,S.t,1), X=-230+15*x, k=8;
       return {B:[part("pad","fl",-10,0,{w:620,d:110,h:Z,m:col}),part("pack","bx",X,0,{z:Z,w:56,d:50,h:34,text:"2 kg",fs:15})],W:[arr([X,0,Z+40],[X+F*k,0,Z+40],"acc"),arr([X,0,Z+8],[X-f*k,0,Z+8],"sun")],
         L:[tag("pf",X+F*k,0,Z+40,"당김 "+F+" N","",-50),tag("pm",X-f*k,0,Z+8,"마찰 "+f1(f)+" N","sun",72)],V:[[-310,-60,0],[300,60,100]]}; }},
    {n:"무게와 마찰",k:"직접 해보기",h:"무거울수록 마찰도 커요",
     b:`<p>추를 올리면 바닥이 더 세게 받쳐서 수직 항력 N이 커져요. 마찰력도 <b>커져요</b>.</p>`,
     c:S=>{ const uk=SURF[S.sf][2], N=S.mm*G, f=uk*N; return ctl(sl("전체 질량","mm",S.mm,1,5,1," kg","1 kg","5 kg")+surf(S))+`<p>${S.mm} kg이면 N = ${f1(N)} N, f = ${f1(uk,2)} × ${f1(N)} = <b>${f1(f)} N</b>이에요.</p>`; },
     hud:S=>{ const N=S.mm*G; return [["수직 항력",f1(N)+" N",0],["필요한 힘",f1(SURF[S.sf][2]*N)+" N",1]]; },
     scene:S=>{ const uk=SURF[S.sf][2], col=SURF[S.sf][3], f=uk*S.mm*G, B=chart(seq(5,i=>uk*(i+1)*G),{x:20,sp:50,w:40,d:56,unit:7,id:"nf",lag:30,tone:i=>i+1===S.mm?"sun":"acc"});
       return {B:[part("pad","fl",-210,0,{w:150,d:120,h:Z,m:col}),...seq(S.mm,k=>part("pack","k"+k,-210,0,{z:Z+k*26,w:60,d:50,h:26,m:["card","acc","sun"][k%3]})),...B],L:[tag("tk",-210,0,Z+S.mm*26,S.mm+" kg","sun",-26),above(B[S.mm-1],f1(f)+" N",{tone:"sun"}),under(B[0],"1 kg"),under(B[4],"5 kg")],V:[[-300,-60,0],[260,60,200]]}; }},
    {n:"넓이",k:"직접 해보기",h:"닿는 면이 넓으면?",
     b:`<p>벽돌을 눕히거나 세워도 무게는 같아요. 바닥이 받치는 힘 N이 같아서 마찰력도 <b>같아요</b>.</p>`,
     c:S=>{ const O=[["눕히기",200],["옆으로",100],["세우기",50]][S.fa]; return ctl(picks("놓는 방법","fa",["눕히기","옆으로","세우기"],S.fa))+`<p>${O[0]}: 닿는 면적 ${O[1]} cm²여도 마찰력은 <b>6.9 N</b>으로 같아요.</p>`; },
     r:`아주 부드러운 고무는 면이 눌려 달라질 수 있어요.`,
     legend:"2 kg 벽돌(20×10×5 cm)을 나무 바닥에서 끌어요. 운동 마찰 계수는 0.35로 놓은 예시예요.",
     hud:S=>[["닿는 면적",[200,100,50][S.fa]+" cm²",0],["마찰력","6.9 N",1]],
     scene:S=>{ const [w,d,h]=[[100,50,26],[100,26,50],[50,26,100]][S.fa], area=[200,100,50][S.fa], k=8, ar=part("bar","ar",100,0,{h:area*.6,m:"violet",grow:1,w:50,d:50}), fr=part("bar","fb",300,0,{h:6.9*12,m:"sun",grow:1,w:50,d:50});
       return {B:[part("pad","fl",-100,0,{w:300,d:160,h:Z,m:"card"}),part("pad","fp",-100,0,{z:Z,w,d,h:1,m:"sun"}),part("pack","br",-100,0,{z:Z+1,w,d,h,text:"2 kg",fs:15}),ar,fr],W:[arr([-100,0,Z+1+h/2],[-100+6.9*k,0,Z+1+h/2],"acc"),arr([-100,0,Z+4],[-100-6.9*k,0,Z+4],"sun")],
         L:[above(ar,"면적 "+area+" cm²",{tone:"mute"}),above(fr,"마찰 6.9 N",{tone:"sun"}),tag("mf",-100-6.9*k,0,Z+4,"마찰력","sun",30)],V:[[-260,-80,0],[300,80,140]]}; }},
    {n:"바퀴",k:"직접 해보기",h:"바퀴를 달면 쉬워요",
     b:`<p>바퀴는 닿는 점이 미끄러지지 않고 <b>구르기</b> 때문에, 끌 때보다 마찰이 아주 작아요.</p>`,
     c:S=>{ const fs=.35*S.mm*G, fr=.02*S.mm*G; return ctl(sl("짐의 질량","mm",S.mm,1,5,1," kg","1 kg","5 kg"))+`<p>끌면 <b>${f1(fs)} N</b>, 굴리면 약 <b>${f1(fr,1)} N</b>이에요. ${Math.round(.35/.02)}분의 1쯤이에요.</p>`; },
     r:`기차 바퀴와 레일은 rail 앱에서 더 자세히 봐요.`,
     legend:"끌 때 μ는 0.35, 굴릴 때 μ는 어림값 0.02로 놓은 예시예요. 화살은 같은 눈금이에요.",
     hud:S=>[["끌 때",f1(.35*S.mm*G)+" N",0],["굴릴 때",f1(.02*S.mm*G)+" N",1]],
     scene:S=>{ const fs=.35*S.mm*G, fr=.02*S.mm*G, k=9;
       return {B:[part("pad","fl",-10,0,{w:560,d:260,h:Z,m:"card"}),part("pack","sd",-90,-70,{z:Z,w:60,d:50,h:34,text:S.mm+" kg",fs:15}),part("motion2Cart","ct",-90,70,{z:Z,w:96,d:60,h:34}),part("pack","ld",-90,70,{z:Z+34,w:56,d:46,h:34,text:S.mm+" kg",fs:15})],
         W:[arr([-90,-70,Z+17],[-90+fs*k,-70,Z+17],"acc"),arr([-90,70,Z+17],[-90+Math.max(7,fr*k),70,Z+17],"acc")],L:[tag("l1",-90+fs*k,-70,Z+17,"끌기 "+f1(fs)+" N","sun",-26),tag("l2",-90+Math.max(7,fr*k),70,Z+17,"굴리기 "+f1(fr)+" N","ok",-26),tag("n1",-90,-70,Z+34,"바닥에서 끌기","mute",-40),tag("n2",-90,70,Z,"바퀴에 얹기","mute",50)],V:[[-280,-130,0],[260,130,100]]}; }},
    {n:"마찰 없다면",k:"직접 해보기",h:"마찰이 없으면?",
     b:`<p>마찰이 없으면 한 번 민 상자는 계속 가요. 걷기와 못 박기도 마찰 덕분이에요.</p>`,
     c:S=>{ const d=9/(2*S.mu*G); return ctl(sl("마찰 계수 μ","mu",S.mu,0,.6,.05,"","0 (없음)","0.6")+playBtn("run","밀어 보기",16))+`<p>${S.mu===0?"마찰이 0이면 <b>멈추지 않아요</b>.":`3 m/s로 미끄러진 상자는 <b>${f1(d)} m</b> 가서 멈춰요.`}</p>`; },
     r:`마찰이 있어서 걷고 멈출 수 있어요.`,
     legend:"상자가 3 m/s로 미끄러지기 시작해요. 멈출 때까지의 거리는 속력² ÷ (2 × μ × 9.8)이에요.",
     hud:S=>[["마찰 계수 μ",f1(S.mu,2),0],["멈출 때까지",S.mu?f1(9/(2*S.mu*G))+" m":"끝없이",1]],
     scene:S=>{ const a=S.mu*G, [x]=mv(-a,S.t,3), X=-260+25*x, d=S.mu?9/(2*S.mu*G):0, ds=[.1,.2,.3,.4,.5,.6], B=chart(ds.map(m=>9/(2*m*G)),{x:80,sp:44,w:32,d:50,unit:30,id:"ds",lag:30,tone:i=>Math.abs(ds[i]-S.mu)<.025?"sun":"acc"}), hi=ds.findIndex(m=>Math.abs(m-S.mu)<.025);
       return {B:[part("pad","fl",-130,0,{w:340,d:90,h:Z,m:"card"}),part("pack","bx",X,0,{z:Z,w:56,d:50,h:34,text:"2 kg",fs:15}),...B],W:[],L:[tag("st",X,0,Z+34,S.mu?(x>=d-.01?"멈췄어요":"미끄러져요"):"멈추지 않아요",S.mu?"mute":"bad",-26),...(hi>=0?[above(B[hi],f1(d)+" m",{tone:"sun"})]:[]),under(B[0],"μ 0.1"),under(B[5],"μ 0.6")],V:[[-300,-50,0],[300,50,140]]}; }}
  ];
  return {id:"friction",title:"마찰",sub:"바닥이 움직임을 막아요. 얼마나 세게, 왜 그럴까요?",legend:EX,key:"마찰력 마찰 계수 정지 마찰 운동 마찰 수직항력 바퀴 구름",
    init:()=>({step:0,t:0,sf:1,pu:6,pf:8,mm:2,fa:0,mu:.35}),
    enter:S=>{ S.t=0; }, changed:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ const end=TMAX[S.step]||3; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt); return S.t<end; }},
    goals:[["마찰은 울퉁불퉁에서 와요",0],["정지 마찰과 운동 마찰",1],["마찰력 계산 f = μN",2],["무게가 늘면 마찰도 늘어요",3],["닿는 면적과 마찰",4],["바퀴가 마찰을 줄여요",5],["마찰이 없다면",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ───────── 5. 비탈 위의 물체 ───────── */
const INCL=(()=>{
  const f1=(v,n=1)=>String(+v.toFixed(n)), SL=380, XB=190, G=9.8, rad=d=>d*Math.PI/180;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[[a[0],0,a[1]],[b[0],0,b[1]]],tone,arrow:1,over:1});
  const dash=(a,b)=>({p:[[a[0],0,a[1]],[b[0],0,b[1]]]});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  const SURF=[["매끈한 바닥",.3,.2],["나무 바닥",.5,.35],["거친 바닥",.6,.5]];
  const geo=(th,H,xb=XB)=>{ const a=rad(th), c=Math.cos(a), s=Math.sin(a), L=H?H/s:SL; return {a,c,s,L,rise:L*s,xb,xt:xb-L*c}; };
  const cen=(g,s,hc)=>[g.xt+s*g.c+g.s*hc/2, g.rise-s*g.s+g.c*hc/2];
  const crate=(g,id,s,o={})=>{ const wc=o.w||60, hc=o.h||42, dd=o.d||40, [cx,cz]=cen(g,s,hc); return {id,x:cx-wc/2,y:(o.y||0)-dd/2,z:cz-hc/2,w:wc,d:dd,h:hc,axis:"y",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:-g.a,tone:o.tone||"sun",face:o.face||"",fs:o.fs}; };
  const ramp=g=>prism("ramp",[[g.xt,0],[g.xb,0],[g.xt,g.rise]],{y:-45,t:90,tone:"dark"});
  const mv=(a,t)=>a*t*t/2;
  const TMAX=[0,0,0,1.6,1.5,2,0];
  const steps=[
    {n:"나누기",k:"직접 해보기",h:"중력을 둘로 나눠요",
     b:`<p>중력을 <b>비탈과 나란한 방향</b>과 <b>비탈에 수직인 방향</b>으로 나눠 봐요.</p>`,
     c:S=>{ const g=geo(S.th), W=19.6; return ctl(sl("비탈의 각도","th",S.th,10,40,5,"°","완만하게","가파르게"))+`<p>${S.th}°에서 19.6 N은 나란히 <b>${f1(W*g.s)} N</b>, 수직으로 <b>${f1(W*g.c)} N</b>이에요.</p>`; },
     r:`나란한 힘은 미끄러뜨리고, 수직인 힘은 비탈을 눌러요.`,
     legend:"2 kg 상자예요. 무게는 2 × 9.8 = 19.6 N으로 놓았고 화살은 같은 눈금이에요.",
     hud:S=>{ const g=geo(S.th); return [["무게","19.6 N",0],["비탈 방향",f1(19.6*g.s)+" N",1],["수직 방향",f1(19.6*g.c)+" N",1]]; },
     scene:S=>{ const g=geo(S.th), [cx,cz]=cen(g,190,42), W=19.6, k=3.2, gx=[cx,cz-W*k], px=[cx+g.c*W*g.s*k,cz-g.s*W*g.s*k], nx=[cx-g.s*W*g.c*k,cz-g.c*W*g.c*k];
       return {B:[ramp(g),crate(g,"c1",190,{face:"2 kg",fs:16})],W:[arr([cx,cz],gx,"solid"),arr([cx,cz],px,"acc"),arr([cx,cz],nx,"sun"),dash(px,gx),dash(nx,gx)],
         L:[tag("lg",gx[0],75,gx[1],"중력","",28),tag("lp",px[0],0,px[1],"비탈 방향","",30),tag("ln",nx[0],-75,nx[1],"수직 방향","sun",-26)],V:[[-240,0,0],[240,0,280]]}; }},
    {n:"미끄러지는 힘",k:"직접 해보기",h:"가파를수록 세게 끌려요",
     b:`<p>비탈과 나란한 힘은 <b>m × g × sin θ</b>예요. 이만큼 줄로 붙잡아야 상자가 안 내려가요.</p>`,
     c:S=>{ const g=geo(S.th), F=S.mm*G*g.s; return ctl(sl("질량","mm",S.mm,1,5,1," kg","1 kg","5 kg")+sl("비탈의 각도","th",S.th,10,40,5,"°","완만하게","가파르게"))+`<p>${S.mm} × 9.8 × sin ${S.th}° = <b>${f1(F)} N</b>이에요.</p>`; },
     hud:S=>{ const g=geo(S.th); return [["무게",f1(S.mm*G)+" N",0],["sin θ",f1(g.s,2),0],["미끄러지는 힘",f1(S.mm*G*g.s)+" N",1]]; },
     scene:S=>{ const g=geo(S.th), F=S.mm*G*g.s, [cx,cz]=cen(g,190,42), px=g.xt+g.s*21, pz=g.rise+g.c*21, k=4, ax=[cx-g.c*F*k,cz+g.s*F*k], hk=[cx-g.c*30,cz+g.s*30];
       return {B:[ramp(g),crate(g,"c1",190,{face:S.mm+" kg",fs:16}),{id:"peg",x:px-8,y:-10,z:pz-8,w:16,d:20,h:16,tone:"acc"}],W:[{p:[[hk[0],0,hk[1]],[px,0,pz]],tone:"solid thick"},arr([cx,cz],ax,"acc")],
         L:[tag("lf",ax[0],0,ax[1],"붙잡는 힘 "+f1(F)+" N","sun",-28)],V:[[-240,0,0],[240,0,280]]}; }},
    {n:"수직 항력",k:"직접 해보기",h:"비탈은 수직으로 받쳐요",
     b:`<p>비탈이 상자를 수직으로 받치는 힘이 <b>수직 항력</b> N이에요. N = m × g × cos θ라서 가파를수록 줄어요.</p>`,
     c:S=>{ const g=geo(S.th), N=19.6*g.c; return ctl(sl("비탈의 각도","th",S.th,10,40,5,"°","완만하게","가파르게"))+`<p>N = 19.6 × cos ${S.th}° = <b>${f1(N)} N</b>이에요. 평평한 바닥보다 ${f1(19.6-N)} N 작아요.</p>`; },
     r:`N이 줄면 마찰력(μ × N)도 줄어요.`,
     legend:"2 kg 상자예요. 파란 화살은 비탈이 상자를 떠받치는 힘이에요.",
     hud:S=>{ const g=geo(S.th); return [["무게","19.6 N",0],["수직 항력",f1(19.6*g.c)+" N",1],["평평한 바닥","19.6 N",0]]; },
     scene:S=>{ const g=geo(S.th), N=19.6*g.c, [cx,cz]=cen(g,190,42), k=3.2, nt=[cx+g.s*N*k,cz+g.c*N*k], fz=48;
       return {B:[ramp(g),crate(g,"c1",190,{face:"2 kg",fs:16}),part("pad","fp",285,0,{w:110,d:100,h:6}),{id:"fc",x:255,y:-20,z:6,w:60,d:40,h:42,tone:"sun",face:"2 kg",fs:16}],
         W:[arr([cx,cz],nt,"acc"),arr([cx,cz],[cx,cz-19.6*k],"mute"),arr([285,fz],[285,fz+19.6*k],"acc"),arr([285,fz],[285,fz-19.6*k],"mute")],
         L:[tag("ln",nt[0],40,nt[1],"수직 항력 "+f1(N)+" N","",-28),tag("lf",285,0,fz+19.6*k,"19.6 N","",-28),tag("fl",285,60,6,"평평한 바닥","mute",30)],V:[[-240,0,0],[345,0,300]]}; }},
    {n:"멈추는 각도",k:"직접 해보기",h:"멈추는 각도 찾기",
     b:`<p><b>tan θ</b>가 정지 마찰 계수보다 크면 미끄러져요. 각도를 키우며 마지막으로 멈추는 각도를 찾아봐요.</p>`,
     c:S=>{ const g=geo(S.th), [,us,uk]=SURF[S.sf], tn=Math.tan(g.a), sd=tn>us; return ctl(picks("비탈의 바닥","sf",SURF.map(s=>s[0]),S.sf)+sl("비탈의 각도","th",S.th,10,40,1,"°","10°","40°")+playBtn("run","놓아 보기",16))+`<p>tan ${S.th}° = ${f1(tn,2)}, μ = ${us}. ${sd?"<b>미끄러져요</b>.":"<b>멈춰 있어요</b>."}</p>`; },
     legend:"2 kg 상자예요. 정지 μ는 0.3, 0.5, 0.6이고 운동 μ는 0.2, 0.35, 0.5로 놓았어요.",
     hud:S=>{ const g=geo(S.th), us=SURF[S.sf][1], at=Math.atan(us)*180/Math.PI; return [["tan θ",f1(Math.tan(g.a),2),0],["정지 마찰 계수",f1(us,2),0],["멈추는 한계 각도","약 "+f1(at,0)+"°",1]]; },
     scene:S=>{ const g=geo(S.th), [,us,uk]=SURF[S.sf], sd=Math.tan(g.a)>us, a=sd?G*(g.s-uk*g.c):0, s=Math.min(335,70+45*mv(a,S.t)), [cx,cz]=cen(g,s,42), k=3.2, par=19.6*g.s*k, fr=(sd?uk*19.6*g.c:19.6*g.s)*k;
       return {B:[ramp(g),crate(g,"c1",s,{face:"2 kg",fs:16,tone:sd?"bad":"sun"})],W:[arr([cx,cz],[cx+g.c*par,cz-g.s*par],"acc"),arr([cx,cz],[cx-g.c*fr,cz+g.s*fr],"sun")],
         L:[tag("st",cx,0,cz+50,sd?"미끄러져요":"멈춰 있어요",sd?"bad":"ok",-26)],V:[[-240,0,0],[240,0,290]]}; }},
    {n:"g·sin θ",k:"직접 해보기",h:"질량과 상관없어요",
     b:`<p>마찰 없는 비탈에서 끌어내리는 힘 m·g·sin θ를 m으로 나누면 <b>가속도는 g·sin θ</b>예요.</p>`,
     c:S=>{ const g=geo(S.th), a=G*g.s; return ctl(sl("비탈의 각도","th",S.th,10,40,5,"°","완만하게","가파르게")+playBtn("run","놓아 보기",16))+`<p>9.8 × ${f1(g.s,2)} = <b>${f1(a)} m/s²</b>. 1 kg과 5 kg이 나란히 내려와요.</p>`; },
     r:`갈릴레오도 낙하를 느리게 하려고 비탈을 썼어요.`,
     legend:"마찰과 공기저항은 뺐어요. 움직임은 어림해서 그렸어요.",
     hud:S=>{ const a=G*geo(S.th).s; return [["가속도 g·sin θ",f1(a)+" m/s²",1],["1초 뒤 속력",f1(a)+" m/s",0],["1 kg과 5 kg","같은 가속도",0]]; },
     scene:S=>{ const g=geo(S.th), a=G*g.s, d0=45*mv(a,S.t), s1=Math.min(335,105+d0), s2=Math.min(275,45+d0);
       return {B:[ramp(g),crate(g,"c1",s1,{y:-30,d:30,w:50,h:36,face:"1 kg",fs:14,tone:"acc"}),crate(g,"c2",s2,{y:30,d:30,w:50,h:36,face:"5 kg",fs:14})],W:[],L:[tag("sa",g.xt+25,0,g.rise+30,"가속도 "+f1(a)+" m/s²","ok",-26)],V:[[-240,0,0],[240,0,290]]}; }},
    {n:"도르래",k:"직접 해보기",h:"비탈 위 상자와 추",
     b:`<p>비탈 위 4 kg 상자를 줄과 도르래로 추와 이었어요. <b>어느 쪽이 이길까요?</b></p>`,
     c:S=>{ const m2=S.m2, a=(4*G*.5-m2*G)/(4+m2); return ctl(sl("추의 질량","m2",m2,1,5,1," kg","1 kg","5 kg")+playBtn("run","놓아 보기",16))+`<p>끌어내리는 힘 19.6 N, 추의 무게 ${f1(m2*G)} N이에요. ${m2===2?"<b>균형</b>이에요.":m2<2?"상자가 <b>내려가요</b>.":"상자가 <b>끌려 올라가요</b>."}</p>`; },
     legend:"30° 비탈이고 마찰은 없어요. 도르래와 줄의 무게는 뺐어요.",
     hud:S=>{ const a=(4*G*.5-S.m2*G)/(4+S.m2); return [["가속도",f1(Math.abs(a))+" m/s²",1],["줄의 힘",f1(S.m2*(G+a))+" N",0],["상태",Math.abs(a)<.01?"균형":a>0?"상자가 내려가요":"추가 내려가요",0]]; },
     scene:S=>{ const g=geo(30), m2=S.m2, a=(4*G*.5-m2*G)/(4+m2), ds=Math.max(-70,Math.min(50,45*mv(a,S.t))), s=160+ds, R=14, hc=44, wc=64, n=[g.s,g.c], P0=[g.xt+n[0]*(hc/2-R),g.rise+n[1]*(hc/2-R)], [cx,cz]=cen(g,s,hc);
       const hk=[cx-g.c*wc/2,cz+g.s*wc/2], pt=[P0[0]+n[0]*R,P0[1]+n[1]*R], ph0=Math.atan2(n[1],n[0]), arc=seq(9,i=>{ const ph=ph0+(Math.PI-ph0)*i/8; return [P0[0]+R*Math.cos(ph),0,P0[1]+R*Math.sin(ph)]; }), hx=P0[0]-R, zt=P0[1]-70+ds;
       const wheel={id:"pul",x:P0[0]-R,y:-8,z:P0[1]-R,w:2*R,d:16,h:2*R,tone:"sun",rot:ds/40,...WHEEL};
       return {B:[ramp(g),crate(g,"c1",s,{w:wc,h:hc,face:"4 kg",fs:16}),wheel,{id:"post",x:P0[0]-4,y:-6,z:g.rise-20,w:8,d:12,h:P0[1]-g.rise+20,tone:"dark"},{id:"hm",x:hx-26,y:-20,z:zt-44,w:52,d:40,h:44,tone:"acc",face:m2+" kg",fs:16}],
         W:[{p:[[hk[0],0,hk[1]],[pt[0],0,pt[1]],...arc,[hx,0,zt]],tone:"solid thick"}],L:[tag("lt",hx-40,0,zt-44,"줄의 힘 "+f1(m2*(G+a))+" N","sun",60)],V:[[-290,0,0],[240,0,290]]}; }},
    {n:"비탈과 일",k:"직접 해보기",h:"힘은 줄고 거리는 늘어요",
     b:`<p>0.5 m 높이로 올릴 때 비탈로 밀면 힘이 <b>줄어요</b>. 대신 더 먼 길을 가요.</p>`,
     c:S=>{ const g=geo(S.th), F=19.6*g.s, d=.5/g.s; return ctl(sl("비탈의 각도","th",S.th,10,40,5,"°","완만하게","가파르게"))+`<p>비탈 ${f1(F)} N × ${f1(d,2)} m, 곧장 19.6 N × 0.5 m예요. 곱이 <b>9.8</b>로 같아요.</p>`; },
     r:`힘 × 거리를 ‘일’이라고 해요. 다음 장에서 배워요.`,
     legend:"2 kg 상자를 0.5 m 높이로 올려요. 마찰은 뺐어요.",
     hud:S=>{ const g=geo(S.th); return [["비탈로 올리는 힘",f1(19.6*g.s)+" N",1],["옮기는 거리",f1(.5/g.s,2)+" m",1],["힘 × 거리","9.8",0]]; },
     scene:S=>{ const g=geo(S.th,56,0), F=19.6*g.s, d=.5/g.s, s=g.L-30, [cx,cz]=cen(g,s,32), k=3.2;
       return {B:[ramp(g),crate(g,"c1",s,{w:44,h:32,d:36,face:"2 kg",fs:14}),part("pad","fp",150,0,{w:90,d:90,h:6}),{id:"fc",x:128,y:-18,z:6,w:44,d:36,h:32,tone:"sun",face:"2 kg",fs:14},{id:"gh",x:128,y:-18,z:62,w:44,d:36,h:32,tone:"ghost"}],
         W:[arr([cx,cz],[cx-g.c*F*k,cz+g.s*F*k],"acc"),arr([150,22],[150,22+19.6*k],"acc"),dash([100,6],[100,62])],L:[tag("ls",cx-g.c*F*k,0,cz+g.s*F*k,"비탈 "+f1(F)+" N × "+f1(d,2)+" m","",-58),tag("lu",150,0,22+19.6*k,"곧장 19.6 N × 0.5 m","sun",-28)],V:[[-330,0,0],[220,0,150]]}; }}
  ];
  return {id:"incline",title:"비탈 위의 물체",sub:"중력을 둘로 나누면 비탈이 쉬워져요.",legend:EX,key:"비탈 빗면 사면 sin cos 수직항력 마찰각 도르래 가속도",
    init:()=>({step:0,t:0,th:30,mm:2,sf:1,m2:2}),
    enter:S=>{ S.t=0; }, changed:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ const end=TMAX[S.step]||2; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt); return S.t<end; }},
    goals:[["중력을 비탈 방향으로 나누기",0],["각도와 미끄러지는 힘",1],["수직 항력",2],["멈추는 각도",3],["가속도 g·sin θ",4],["도르래로 이은 두 물체",5],["비탈과 일",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ───────── 6. 공기저항과 끝속도 ───────── */
const DRAGF=(()=>{
  const f1=(v,n=1)=>String(+v.toFixed(n)), Z=6, G=9.8;
  const sl=(t,k,v,a,b,s,u,l,r)=>range(t,k,v,a,b,s,f1(v)+u,l,r);
  const arr=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(id,x,y,z,text,tone="",dy=-28)=>({id,x,y,z,dy,text,tone});
  // 저항이 k × 속력일 때 t초 뒤 속력 v, 떨어진 거리 y, 끝속도 vt
  const fall=(m,k,t)=>{ const tau=m/k, e=1-Math.exp(-t/tau), vt=m*G/k; return {v:vt*e,y:vt*(t-tau*e),vt}; };
  const free=t=>({v:G*t,y:G*t*t/2});
  const TMAX=[0,0,4,4,3,0,0];
  const PAPER=[["종이 한 장",.005,.049],["구긴 종이",.005,.0082],["농구공",.6,.294]];
  const cartSail=v=>{ const cx=-100, z=Z+70, c=part("motion2Cart","car",cx,0,{z:Z,m:"acc",w:100,d:60,h:34,text:"2 kg"}), sail={id:"sail",x:cx+32,y:-45,z:Z+34,w:8,d:90,h:70,tone:"sun"};
    return {cx,c,sail,W:[-30,0,30].map(y=>({p:[[cx+250,y,z],[cx+44,y,z]],tone:"mute",flow:v?{n:3,dur:6/(1+v*.6),tone:"acc"}:null}))}; };
  const teardrop=(cx,cy)=>{ const up=seq(17,i=>{ const u=i/16, x=cx+45-90*u, h=38*Math.sin(Math.PI*Math.pow(u,.55)); return [x,Z+40+h]; }), lo=up.slice(1,-1).reverse().map(([x,z])=>[x,Z+40-(z-Z-40)]); return prism("o3",[...up,...lo],{y:cy-20,t:40,tone:"acc"}); };
  const steps=[
    {n:"비례",k:"직접 해보기",h:"빠를수록 세게 밀어요",
     b:`<p>달리는 수레의 판이 공기저항을 받아요. 이 레슨에서는 저항이 속력에 <b>비례</b>한다고 해요.</p>`,
     c:S=>ctl(sl("수레의 속력","v1",S.v1,0,10,1," m/s","멈춤","빠르게"))+`<p>저항 = 2.5 × ${S.v1} = <b>${f1(2.5*S.v1)} N</b>. 속력이 두 배면 저항도 두 배예요.</p>`,
     r:`아주 빠를 땐 속력의 제곱에 가깝게 커져요.`,
     legend:"저항 계수를 2.5 kg/s로 놓은 간단한 모형이에요. 공기는 오른쪽에서 왼쪽으로 지나가요.",
     hud:S=>[["속력",S.v1+" m/s",0],["공기저항",f1(2.5*S.v1)+" N",1]],
     scene:S=>{ const v=S.v1, F=2.5*v, {cx,c,sail,W}=cartSail(v); if(F) W.push(arr([cx+32,0,Z+90],[cx+32-F*2.4,0,Z+90],"sun"));
       return {B:[part("pad","fl",-30,0,{w:480,d:150,h:Z}),c,sail],W,L:[above(c,v?v+" m/s":"멈춤",{tone:"ok"}),...(F?[tag("td",cx+32-F*2.4,0,Z+90,"공기저항 "+f1(F)+" N","sun",-30)]:[])],V:[[-290,-80,0],[170,80,130]]}; }},
    {n:"모양",k:"직접 해보기",h:"모양이 달라지면?",
     b:`<p>공기를 맞받는 <b>단면</b>이 넓고 뭉툭할수록 저항이 커요. 세 모양을 견줘 봐요.</p>`,
     c:S=>ctl(sl("바람의 속력","v2",S.v2,2,10,1," m/s","느리게","빠르게"))+`<p>정면 판 <b>${f1(3*S.v2)} N</b>, 옆 판 ${f1(.6*S.v2)} N, 물방울 ${f1(.3*S.v2)} N이에요.</p>`,
     r:`자동차와 헬멧이 매끈한 까닭이에요.`,
     legend:"저항 계수는 정면 판 3, 옆 판 0.6, 물방울 0.3(kg/s)으로 놓은 예시예요.",
     hud:S=>[["정면 판",f1(3*S.v2)+" N",0],["옆으로 세운 판",f1(.6*S.v2)+" N",0],["물방울 모양",f1(.3*S.v2)+" N",1]],
     scene:S=>{ const v=S.v2, F=[3*v,.6*v,.3*v], ys=[-110,0,110], B=[part("pad","fl",-20,0,{w:420,d:360,h:Z}),{id:"o1",x:-5,y:-155,z:Z,w:10,d:90,h:80,tone:"sun"},{id:"o2",x:-45,y:-5,z:Z,w:90,d:10,h:80,tone:"sun"},teardrop(0,110)], W=[], L=[];
       ys.forEach((y,i)=>{ W.push({p:[[210,y,Z+40],[50,y,Z+40]],tone:"mute",flow:{n:3,dur:6/(1+v*.6),tone:"acc"}},arr([0,y,Z+90],[-Math.max(8,F[i]*3),y,Z+90],"sun")); L.push(tag("t"+i,-Math.max(8,F[i]*3),y,Z+90,["정면 판","옆 판","물방울"][i]+" "+f1(F[i])+" N","sun",-26)); });
       return {B,W,L,V:[[-250,-190,0],[250,190,120]]}; }},
    {n:"끝속도",k:"직접 해보기",h:"일정해지는 속도",
     b:`<p>속력이 붙으면 저항도 커져요. 무게와 같아지면 더 빨라지지 않아요. 이 속력이 <b>끝속도</b>예요.</p>`,
     c:S=>{ const m=S.dm, {v,vt}=fall(m,4,S.t); return ctl(sl("공의 질량","dm",m,1,5,1," kg","1 kg","5 kg")+playBtn("run","떨어뜨리기",16))+`<p>끝속도 = ${f1(m*G)} ÷ 4 = <b>${f1(vt)} m/s</b>${S.t>0?`. 지금 ${f1(v)} m/s예요.`:". 무거울수록 커요."}</p>`; },
     r:`공기가 없으면 속력이 계속 늘어요.`,
     legend:"저항을 4 × 속력(N)으로 놓은 간단한 모형이에요. 막대 하나는 0.4초예요.",
     hud:S=>{ const {v,vt}=fall(S.dm,4,S.t); return [["시간",f1(S.t)+"초",0],["속력",f1(v)+" m/s",1],["끝속도",f1(vt)+" m/s",0]]; },
     scene:S=>{ const m=S.dm, {v,y,vt}=fall(m,4,S.t), u=11, cur=Math.min(9,Math.max(0,Math.ceil(S.t/.4-1e-9)-1)), B=chart(seq(10,i=>fall(m,4,.4*(i+1)).v),{x:-20,sp:30,w:24,d:50,unit:u,id:"sp",lag:20,tone:i=>S.t>0&&i===cur?"sun":"acc"});
       return {B:[part("pad","fl",-150,0,{w:110,d:110,h:Z}),part("motion2Ball","bl",-150,0,{z:Z+300-6*y,w:44,d:44,h:44,m:"sun",seam:1}),...B],W:[{p:[[-35,0,vt*u],[285,0,vt*u]],tone:"mute",over:1}],L:[tag("vt",-35,0,vt*u,"끝속도 "+f1(vt)+" m/s","",-26),...(S.t>0?[above(B[cur],f1(v)+" m/s",{tone:"sun"})]:[]),tag("bm",-150,0,Z+300-6*y+44,m+" kg","mute",-26),under(B[0],"0.4초"),under(B[9],"4초")],V:[[-230,-60,0],[300,60,360]]}; }},
    {n:"낙하산",k:"직접 해보기",h:"낙하산이 펴지면",
     b:`<p>낙하산은 공기를 맞받는 <b>면적</b>을 넓혀 저항을 키워요. 면적이 넓을수록 끝속도가 느려요.</p>`,
     c:S=>{ const m=S.cm, A=S.ca, k=4*A, {vt}=fall(m,k,S.t); return ctl(sl("짐의 질량","cm",m,1,5,1," kg","1 kg","5 kg")+sl("낙하산의 면적","ca",A,.4,1.6,.2," m²","작게","크게")+playBtn("run","뛰어내리기",16))+`<p>끝속도 = ${f1(m*G)} ÷ (4 × ${A}) = <b>${f1(vt)} m/s</b>이에요.</p>`; },
     legend:"저항 계수를 면적(m²)의 4배(kg/s)로 놓은 간단한 모형이에요. 낙하산은 처음부터 펴져 있다고 봐요.",
     hud:S=>{ const k=4*S.ca; return [["끝속도",f1(S.cm*G/k)+" m/s",1],["저항 계수",f1(k)+" kg/s",0],["짐의 무게",f1(S.cm*G)+" N",0]]; },
     scene:S=>{ const m=S.cm, A=S.ca, k=4*A, {y,vt}=fall(m,k,S.t), ds=seq(7,i=>+(.4+.2*i).toFixed(1)), B=chart(ds.map(a=>m*G/(4*a)),{x:40,sp:44,w:28,d:50,unit:5,id:"vc",lag:30,tone:i=>Math.abs(ds[i]-A)<.01?"sun":"acc"}), hi=Math.max(0,ds.findIndex(a=>Math.abs(a-A)<.01));
       return {B:[part("pad","fl",-130,0,{w:120,d:110,h:Z}),part("motion2Chute","ch",-130,0,{z:Z+330-4*y,k:.2+.8*(A-.4)/1.2,text:m+" kg"}),...B],W:[],L:[above(B[hi],f1(vt)+" m/s",{tone:"sun"}),under(B[0],"0.4 m²",{dy:70}),under(B[6],"1.6 m²",{dy:70})],V:[[-220,-60,0],[310,60,350]]}; }},
    {n:"종이와 공",k:"직접 해보기",h:"종이 한 장과 공 한 개",
     b:`<p>공기가 있으면 종이는 금방 끝속도에 닿아 천천히 떨어져요. 종이를 <b>구기면</b> 훨씬 빨라져요.</p>`,
     c:S=>ctl(picks("놓는 곳","vac",["공기가 있어요","공기가 없어요"],S.vac)+playBtn("run","놓기",16))+`<p>${S.vac?"공기가 없으면 <b>셋이 똑같이</b> 떨어져요.":"끝속도는 종이 약 1, 구긴 종이 약 6, 공 약 20 m/s예요."}</p>`,
     r:`달에서 망치와 깃털이 함께 떨어진 것도 공기가 없어서예요.`,
     legend:"끝속도를 종이 1 m/s, 구긴 종이 6 m/s, 농구공 20 m/s로 놓은 어림값이에요.",
     hud:S=>{ const r=PAPER.map(([,m,k])=>S.vac?free(S.t).v:fall(m,k,S.t).v); return [["종이 한 장",f1(r[0])+" m/s",0],["구긴 종이",f1(r[1])+" m/s",0],["공",f1(r[2])+" m/s",1]]; },
     scene:S=>{ const d=PAPER.map(([,m,k])=>S.vac?free(S.t).y:fall(m,k,S.t).y), z=i=>Z+370-7.5*d[i], xs=[-120,0,120];
       return {B:[part("pad","fl",0,0,{w:380,d:100,h:Z}),part("pad","p0",xs[0],0,{z:z(0),w:44,d:34,h:2,m:"white"}),part("motion2Ball","p1",xs[1],0,{z:z(1),w:24,d:24,h:24,m:"white",crumple:1}),part("motion2Ball","p2",xs[2],0,{z:z(2),w:44,d:44,h:44,m:"sun",seam:1})],W:[],L:PAPER.map((p,i)=>tag("n"+i,xs[i],0,Z,p[0],"mute",30)),V:[[-210,-60,0],[210,60,390]]}; }},
    {n:"균형",k:"직접 해보기",h:"두 힘이 같아질 때",
     b:`<p>무게 = 저항일 때가 끝속도예요. m × g = k × v이므로 <b>끝속도 = m × g ÷ k</b>예요.</p>`,
     c:S=>{ const k=S.fo?4:1, W=19.6, net=W-k*S.vv, vt=W/k; return ctl(picks("낙하산","fo",["접힘 (k=1)","펼침 (k=4)"],S.fo)+sl("떨어지는 속력","vv",S.vv,0,12,1," m/s","0","12 m/s"))+`<p>알짜힘 = ${f1(W)} − ${k} × ${S.vv} = <b>${f1(net)} N</b>. ${net>.05?"아직 빨라져요.":net<-.05?"<b>느려져요</b>.":"<b>균형</b>이에요."} 끝속도는 ${f1(vt)} m/s예요.</p>`; },
     legend:"짐은 2 kg이에요. 저항은 k × 속력이고, 접은 낙하산 k는 1, 편 낙하산 k는 4(kg/s)로 놓은 예시예요.",
     hud:S=>{ const k=S.fo?4:1, net=19.6-k*S.vv; return [["무게","19.6 N",0],["공기저항",f1(k*S.vv)+" N",0],["알짜힘",f1(net)+" N",1]]; },
     scene:S=>{ const k=S.fo?4:1, W=19.6, D=k*S.vv, net=W-D, zc=Z+160, s=3, cp=part("motion2Chute","ch",0,0,{z:Z+100,k:S.fo?1:.2,text:"2 kg"});
       return {B:[cp],W:[arr([-30,0,zc],[-30,0,zc-W*s],"sun"),...(D>.2?[arr([30,0,zc],[30,0,zc+D*s],"acc")]:[])],L:[tag("tw",-30,0,zc-W*s,"무게 "+f1(W)+" N","sun",30),...(D>.2?[tag("td",30,0,zc+D*s,"저항 "+f1(D)+" N","",-28)]:[]),tag("tn",0,0,Z+30,Math.abs(net)<.05?"균형!":"알짜힘 "+f1(Math.abs(net))+" N "+(net>0?"아래":"위"),Math.abs(net)<.05?"ok":"bad",60)],V:[[-200,0,0],[200,0,330]]}; }},
    {n:"제곱?",k:"직접 해보기",h:"비례냐 제곱이냐",
     b:`<p>이 레슨은 저항이 속력에 <b>비례</b>한다고 놓았어요. 실제로 빠른 큰 물체는 <b>제곱</b>에 가까워요.</p>`,
     c:S=>{ const v=S.v7; return ctl(picks("모형","md",["비례 모형","제곱 모형"],S.md)+sl("속력","v7",v,1,10,1," m/s","1 m/s","10 m/s"))+`<p>${v} m/s에서 비례 <b>${f1(4*v)} N</b>, 제곱 <b>${f1(.8*v*v)} N</b>이에요. ${v<5?"느리면 제곱이 더 작아요.":v===5?"여기서는 같아요.":"빠르면 제곱이 훨씬 커요."}</p>`; },
     r:`공기가 흐르는 모습은 flow 앱에서 자세히 봐요.`,
     legend:"두 모형이 5 m/s에서 같도록 4 × v 와 0.8 × v²로 놓은 예시예요.",
     hud:S=>[["속력",S.v7+" m/s",0],["비례 모형",f1(4*S.v7)+" N",S.md?0:1],["제곱 모형",f1(.8*S.v7*S.v7)+" N",S.md?1:0]],
     scene:S=>{ const v=S.v7, F=S.md?.8*v*v:4*v, {cx,c,sail,W}=cartSail(v), B=chart(seq(10,i=>S.md?.8*(i+1)**2:4*(i+1)),{x:30,sp:30,w:24,d:50,unit:1.6,id:"md",lag:20,tone:i=>i+1===v?"sun":S.md?"violet":"acc"}); W.push(arr([cx+32,0,Z+90],[cx+32-Math.max(8,F*.8),0,Z+90],"sun"));
       return {B:[part("pad","fl",-70,0,{w:460,d:150,h:Z}),c,sail,...B],W,L:[tag("td",cx+32-Math.max(8,F*.8),0,Z+90,f1(F)+" N","sun",-26),above(B[v-1],f1(S.md?.8*v*v:4*v)+" N",{tone:"sun"}),under(B[0],"1"),under(B[9],"10 m/s")],V:[[-290,-80,0],[340,80,200]]}; }}
  ];
  return {id:"drag",title:"공기저항과 끝속도",sub:"빠를수록 공기가 더 세게 밀어요. 그래서 속도가 일정해져요.",legend:EX,key:"공기저항 끝속도 종단속도 낙하산 항력 단면적",
    init:()=>({step:0,t:0,v1:5,v2:6,dm:2,cm:2,ca:1,vac:0,fo:1,vv:2,md:0,v7:5}),
    enter:S=>{ S.t=0; }, changed:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ const end=TMAX[S.step]||3; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt); return S.t<end; }},
    goals:[["공기저항은 속력에 따라 커져요",0],["모양과 단면의 영향",1],["끝속도",2],["낙하산과 면적",3],["종이와 공 비교",4],["힘이 균형이 되는 때",5],["비례와 제곱",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();
