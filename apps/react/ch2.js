"use strict";
/* ═════════ 2장 반응이 빨라지고 느려져요 ═════════
   기존 KEEP["speed"] 뒤에 두 단계를 잇고, RATE, ARRH, CATAL, MECH, HALFL을 새로 써요.
   새 부품 3개: react2Flask(비커), react2Therm(온도계), react2Fridge(냉장고) */

ART.react2Flask=(w,d,h,o)=>{
  const m=MAT[o.m||"steel"], x=w/2, y=d/2, r=w/2-3, lv=Math.max(0,Math.min(1,o.lv??.6)), [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1), top=Math.max(1,(h-12)*lv), dc=o.dc||[MAT.acc[1],MAT.sun[1]];
  let s=disc(x,y,0,r,"rgba(150,185,225,.35)");
  if(lv>0) s+=cyl(x,y,2,r*.94,top,m);
  (o.dots||[]).forEach((n,k)=>{ for(let i=0;i<n;i++){ const g=hash("f"+k+"_"+i), u=((g%97)/97-.5)*r*1.2, v=(((g>>>8)%89)/89-.5)*r*1.2, z=3+(((g>>>16)%83)/83)*Math.max(2,top-4), [ax,ay]=P(x+u,y+v,z); s+=`<circle class="n" cx="${q(ax)}" cy="${q(ay)}" r="3.4" style="fill:${dc[k%dc.length]}"/>`; } });
  return s+`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(150,190,235,.2)"/><ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.16)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-h*.8)}V${q(b-h*.15)}" style="stroke:rgba(255,255,255,.7);stroke-width:4"/>`;
};
SIZE.react2Flask=[80,80,96];
ART.react2Therm=(w,d,h,o)=>{
  const x=w/2, y=d/2, lv=Math.max(0,Math.min(1,o.lv??.5)), br=w*.36;
  return cyl(x,y,0,w*.16,h,MAT.white)+cyl(x,y,0,br,br*1.1,MAT.bad)+cyl(x,y,br*.9,w*.08,Math.max(2,(h-br-10)*lv),MAT.bad);
};
SIZE.react2Therm=[44,44,150];
ART.react2Fridge=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.white)+line([[w*.04,d,h*.62],[w*.96,d,h*.62]],"#93a3b6",2)+cube(w*.8,d,h*.7,5,5,h*.16,MAT.steel)+cube(w*.8,d,h*.36,5,5,h*.16,MAT.steel);
  s+=onF(w*.12,h*.76,w*.56,h*.15,d,"#16203a");
  return s+(o.text?word(o.text,"F",w*.4,d,h*.8,o.fs||13,"#7cc4ff"):"");
};
SIZE.react2Fridge=[86,76,140];

/* 장면을 짤 때 쓰는 도우미. 화면 좌표(u 가로, v 세로)로 놓아요. */
ART.react2Kit=(()=>{
  const Cc=Math.cos(Math.PI/6), Rg=8.314;
  const ws=(u,v)=>{ const a=u/(2*Cc); return [a+v,v-a]; };
  const at=(art,id,u,v,o={})=>part(art,id,...ws(u,v),o);
  const pd=(id,u,v,z,w,h,tone,o={})=>{ const [x,y]=ws(u,v); return {id,x:x-w/2,y:y-w/2,z,w,d:w,h,tone,...CYL,...o}; };
  const bars=(vals,o={})=>{ const {u=0,v=0,sp=62,w=26,unit=1,tone=()=>"acc",id="b",min=4,lag=25}=o; return vals.map((val,i)=>{ const [x,y]=ws(u-(vals.length-1)*sp/2+i*sp,v); return part("bar",id+i,x,y,{w,d:w,h:Math.max(min,val*unit),m:tone(i),grow:1,delay:i*lag}); }); };
  const ln=(a,b,o={})=>{ const {gap=10,z=2,...rest}=o, ac=[a.x+a.w/2,a.y+a.d/2], bc=[b.x+b.w/2,b.y+b.d/2], dx=bc[0]-ac[0], dy=bc[1]-ac[1], L=Math.hypot(dx,dy)||1, ra=(a.w+a.d)/4+gap, rb=(b.w+b.d)/4+gap; return {p:[[ac[0]+dx/L*ra,ac[1]+dy/L*ra,z],[bc[0]-dx/L*rb,bc[1]-dy/L*rb,z]],tone:"road",...rest}; };
  // 에너지 언덕: e0(시작), pk(꼭대기), e1(끝) 높이
  const hill=(id,e0,pk,e1,o={})=>{ const {u=0,v=0,wd=300,t=44,...rest}=o, [cx,cy]=ws(u,v), N=24, top=[], sm=x=>x*x*(3-2*x), mid=(e0+e1)/2;
    for(let i=0;i<=N;i++){ const s=i/N, base=e0+(e1-e0)*sm(Math.min(1,Math.max(0,(s-.35)/.3))), bump=(pk-mid)*Math.exp(-(((s-.5)/.13)**2)); top.push([cx-wd/2+s*wd,Math.max(4,base+Math.max(0,bump))]); }
    return prism(id,[[cx-wd/2,0],...top,[cx+wd/2,0]],{axis:"y",y:cy-t/2,t,...rest}); };
  const SUP=s=>String(s).replace(/-/g,"⁻").replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const sci=(v,d=1)=>{ if(!v) return "0"; let e=Math.floor(Math.log10(Math.abs(v))), m=v/10**e; if(+m.toFixed(d)>=10){ m/=10; e++; } return m.toFixed(d)+"×10"+SUP(e); };
  // 같은 자리에 늘 같은 점이 나오게 흩뿌린 자리(크기 w×d 안)
  const field=memo((max,w,d,seed)=>{ const r=rng(seed), c=Math.ceil(Math.sqrt(max*w/d)), n=Math.ceil(max/c), Q=[]; for(let i=0;i<max;i++) Q.push([((i%c)+.5+(r()-.5)*.5)*w/c-w/2,(Math.floor(i/c)+.5+(r()-.5)*.5)*d/n-d/2]); for(let i=Q.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [Q[i],Q[j]]=[Q[j],Q[i]]; } return Q; });
  return {Cc,Rg,ws,at,pd,bars,ln,hill,SUP,sci,field};
})();

/* ═════════ 기존 레슨 "speed"에 두 단계 잇기 ═════════ */
{
  const {ws,at,pd,ln,sci}=ART.react2Kit;
  const ANG=[0,30,60,90,120,150,180], OK=30, pOK=(1-Math.cos(OK*Math.PI/180))/2;
  const MS=[{what:"색이 옅어지는 정도를 재요",amt:.1,unit:"mol/L",time:25,out:"mol/(L·s)",dec:4},{what:"모은 기체의 부피를 재요",amt:36,unit:"mL",time:60,out:"mL/s",dec:2},{what:"저울로 줄어드는 질량을 재요",amt:.9,unit:"g",time:90,out:"g/s",dec:3}];
  more(KEEP["speed"],{init:{ang:0,ms:0},goals:[["방향이 맞는 충돌",0],["속도를 재는 법",1]],steps:[
    {n:"맞는 방향",k:"직접 해보기",h:"부딪쳐도 방향이 틀리면 실패예요",legend:"30도 안쪽이라는 기준은 설명을 위해 정한 가상의 값이에요.",
     b:`<p>열쇠는 구멍에 맞게 돌려야 열려요. 입자도 <b>마주 보는 방향</b>이 맞아야 새 결합이 생겨요.</p>`,
     c:S=>{ const a=ANG[S.ang], ok=a<=OK; return ctl(range("B의 노란 끝이 돌아선 각도","ang",S.ang,0,6,1,a+"도","0도","180도"))+`<p>${ok?"노란 끝이 A를 마주 봐요. 부딪치면 <b>결합이 생겨요</b>.":"노란 끝이 비껴 있어요. 부딪쳐도 그냥 <b>튕겨 나가요</b>."}</p><p>제멋대로 도는 B 100개 중 방향이 맞는 것은 약 ${Math.round(pOK*100)}개예요.</p>`; },
     r:`실제 분자는 모양이 복잡해서 맞는 방향이 더 까다로울 수 있어요. 반응마다 달라요.`,
     hud:S=>[["돌아선 각도",ANG[S.ang]+"도",1],["결과",ANG[S.ang]<=OK?"반응해요":"튕겨요"],["방향이 맞을 확률","약 "+Math.round(pOK*100)+"%"]],
     scene:S=>{ const th=ANG[S.ang]*Math.PI/180, ok=ANG[S.ang]<=OK, A=pd("ma",-130,0,0,72,30,"acc"), cx=70, ex=cx-Math.cos(th)*48, ey=Math.sin(th)*26, ox=cx+Math.cos(th)*48, oy=-Math.sin(th)*26, hit=ok?-6:0,
         e1=pd("mb",ex+hit,ey,0,44,30,"sun"), e2=pd("mc",ox+hit,oy,0,44,30,"dark"), W=ok?[{p:[...[[-130,0],[ex+hit,ey]].map(q=>[...ws(...q),16])],tone:"solid thick"}]:[{p:[[...ws(-160,-30),36],[...ws(-215,-30),36]],tone:"bad",arrow:1},{p:[[...ws(130,30),36],[...ws(185,30),36]],tone:"bad",arrow:1}];
       return {B:[A,e1,e2],L:[above(A,"A",{tone:"mute"}),above(e1,"노란 끝",{tone:"sun"}),under(e2,ok?"결합!":"튕겨 나가요",{tone:ok?"ok":"bad"})],W,V:[[...ws(-230,0),0],[...ws(230,0),60]]}; }},
    {n:"재는 법",k:"직접 해보기",h:"무엇을 재서 속도를 말할까요?",legend:EX,
     b:`<p>반응이 빠른지 느린지는 <b>변한 양 ÷ 걸린 시간</b>으로 말해요. 무엇을 잴지는 반응이 정해요.</p>`,
     c:S=>{ const m=MS[S.ms], v=m.amt/m.time; return ctl(picks("어떤 반응인가요?","ms",["색이 옅어져요","기체가 나와요","기체가 날아가요"],S.ms))+`<p>${m.what}. ${m.amt} ${m.unit} ÷ ${m.time}초 = <b>${v.toFixed(m.dec)} ${m.out}</b>예요.</p>`; },
     r:`재는 도구가 달라도 속도는 변한 양 ÷ 걸린 시간이에요. 단위만 달라져요.`,
     hud:S=>{ const m=MS[S.ms]; return [["변한 양",m.amt+" "+m.unit],["걸린 시간",m.time+"초"],["속도",(m.amt/m.time).toFixed(m.dec)+" "+m.out,1]]; },
     scene:S=>{ const m=MS[S.ms], B=[], L=[], W=[], k=at("clock","ck",200,0,{t:.4});
       const f=at("react2Flask","fl",-200,0,{m:S.ms===0?"acc":"steel",lv:.7,dots:S.ms===1?[8]:[],z:S.ms===2?12:0});
       if(S.ms===2) B.push(at("pad","sc",-200,0,{w:110,d:90,h:12,m:"steel"}));
       B.push(f,k);
       let t;
       if(S.ms===0){ t=at("monitor","tool",0,0,{icon:"eye",c:"#ffc94d"}); L.push(above(t,"색 진하기 보기",{tone:"sun"})); }
       else if(S.ms===1){ t=at("bucket","tool",0,0,{n:6,max:10}); L.push(above(t,"기체 36 mL",{tone:"sun"})); }
       else { t=at("bar","tool",0,0,{w:34,d:34,h:70,m:"bad"}); L.push(above(t,"줄어든 0.9 g",{tone:"bad"})); }
       B.push(t); W.push(ln(f,t,{flow:go2(1.4,"sun",2)}),ln(t,k,{tone:"mute"}));
       L.push(under(f,S.ms===2?"저울 위의 그릇":"반응 그릇"),under(k,m.time+"초"));
       return {B,L,W}; }}
  ]});
}

/* ═════════ RATE 농도와 속도 ═════════ */
const RATE=(()=>{
  const {ws,at,bars,ln,SUP,sci}=ART.react2Kit;
  const TS=[0,10,20,30,40,50,60], Ct=t=>.8*Math.exp(-.02*t), ab=S=>{ const a=Math.min(S.a,5); return [a,Math.max(S.b,a+1)]; };
  const EXP=[[.10,.10],[.20,.10],[.10,.20],[.20,.20]], rt=(a,b)=>.5*a*a*b, PAIR=[[0,1],[0,2],[1,3]];
  const PRB=[{m:1,k:.3},{m:2,k:2},{m:0,k:.05}], AS=[.1,.2,.4], OR=["0차","1차","2차"];
  const term=(s,m)=>m?`[${s}]${m===2?"²":""}`:"", eq=(m,n)=>"속도 = k"+term("A",m)+term("B",n);
  const TC=[t=>Math.max(0,6-1.2*t),t=>6*Math.exp(-.35*t),t=>1/(1/6+.09*t)];
  const CC=[.1,.2,.3,.4,.5], KT=[.5,1], TN=["20 °C","30 °C"], dots=(a,b)=>[Math.round(a*40),Math.round(b*40)], GT=.01;
  const rate7=S=>.5*CC7[S.pa7]**2*CC7[S.pb7];
  const steps=[
    {n:"속도 재기",k:"직접 해보기",h:"줄어든 양 ÷ 걸린 시간",legend:"가상의 반응 A → 생성물을 계산한 값이에요.",
     b:`<p>달리기 속도는 간 거리를 시간으로 나눠요. 반응 <b>속도</b>도 줄어든 농도를 걸린 시간으로 나눠요.</p>`,
     c:S=>{ const [a,e]=ab(S), d=Ct(TS[a])-Ct(TS[e]); return ctl(range("시작한 때","a",a,0,5,1,TS[a]+"초","0초","50초")+range("끝난 때","b",e,1,6,1,TS[e]+"초","10초","60초"))+`<p>${Ct(TS[a]).toFixed(2)} − ${Ct(TS[e]).toFixed(2)} = ${d.toFixed(2)} mol/L가 ${TS[e]-TS[a]}초 동안 줄었어요. 속도는 <b>${(d/(TS[e]-TS[a])).toFixed(4)} mol/(L·s)</b>예요.</p>`; },
     r:`같은 10초라도 뒤로 갈수록 줄어드는 양이 작아져요. 재료가 줄어서 그래요.`,
     hud:S=>{ const [a,e]=ab(S); return [["평균 속도",((Ct(TS[a])-Ct(TS[e]))/(TS[e]-TS[a])).toFixed(4),1],["남은 A",Ct(TS[e]).toFixed(2)+" mol/L"]]; },
     scene:S=>{ const [a,e]=ab(S), B=bars(TS.map(Ct),{sp:62,w:28,unit:170,tone:i=>i===a||i===e?"sun":"acc",id:"c"}); return {B,L:[above(B[a],TS[a]+"초 "+Ct(TS[a]).toFixed(2),{tone:"sun"}),under(B[e],TS[e]+"초 "+Ct(TS[e]).toFixed(2),{tone:"sun"})]}; }},
    {n:"표 읽기",k:"직접 해보기",h:"하나만 바꾼 실험을 견줘요",legend:"가상의 표예요.",
     b:`<p><b>한 가지만</b> 바꾼 두 실험을 견주면 영향이 보여요.</p>`,
     c:S=>{ const [i,j]=PAIR[S.pr], d=EXP[i][0]!==EXP[j][0]?0:1, f=EXP[j][d]/EXP[i][d], g=rt(...EXP[j])/rt(...EXP[i]); return ctl(picks("견줄 두 실험","pr",PAIR.map(([x,y])=>`실험 ${x+1}과 ${y+1}`),S.pr))+table(["실험","[A]","[B]","속도"],EXP.map(([a,b],k)=>{ const w=x=>k===i||k===j?`<b>${x}</b>`:x; return [w(k+1),w(a.toFixed(2)),w(b.toFixed(2)),w(sci(rt(a,b)))]; }))+`<p>[${"AB"[d]}]만 ${f}배로 했더니 속도가 <b>${+g.toFixed(2)}배</b>예요.</p>`; },
     r:`물질마다 속도에 주는 영향이 달라요.`,
     hud:S=>{ const [i,j]=PAIR[S.pr]; return [["실험 "+(i+1),sci(rt(...EXP[i]))],["실험 "+(j+1),sci(rt(...EXP[j])),1]]; },
     scene:S=>{ const [i,j]=PAIR[S.pr], fl=(id,u,k)=>at("react2Flask",id,u,0,{m:"steel",lv:.7,dots:dots(...EXP[k])}), f1=fl("fa",-250,i), f2=fl("fb",-110,j), r1=rt(...EXP[i]), r2=rt(...EXP[j]), [b1,b2]=bars([r1,r2],{u:150,sp:150,w:34,unit:150/.004,tone:k=>k?"sun":"acc",id:"r"}); return {B:[f1,f2,b1,b2],L:[under(f1,"실험 "+(i+1)),under(f2,"실험 "+(j+1)),under(b1,sci(r1),{tone:"mute"}),above(b2,sci(r2),{tone:"sun"})],V:[[...ws(0,0),200]]}; }},
    {n:"차수 찾기",k:"직접 해보기",h:"2배 진하게 했더니 몇 배?",legend:"가상의 실험 값이에요.",
     b:`<p>A를 2배로 했을 때 속도가 2<sup>m</sup>배면 A의 <b>차수</b>는 m이에요.</p>`,
     c:S=>{ const p=PRB[S.pb], rs=AS.map(a=>p.k*a**p.m), f=rs[1]/rs[0], ok=S.od===p.m; return ctl(picks("문제","pb",["문제 1","문제 2","문제 3"],S.pb)+picks("A의 차수는?","od",OR,S.od))+table(["[A]",...AS.map(a=>a.toFixed(2))],[["속도",...rs.map(x=>x.toFixed(3))]])+`<p>A가 2배면 속도는 <b>${+f.toFixed(2)}배</b>예요. ${ok?`2${SUP(p.m)} = ${2**p.m}이니 <b>${OR[p.m]}</b>이 맞아요.`:`2${SUP(S.od)} = ${2**S.od}이라 맞지 않아요.`}</p>`; },
     r:`0차는 농도가 달라도 속도가 같아요.`,
     hud:S=>{ const p=PRB[S.pb]; return [["A가 2배일 때",+(2**p.m).toFixed(2)+"배",1],["내가 고른 차수",OR[S.od]]]; },
     scene:S=>{ const p=PRB[S.pb], rs=AS.map(a=>p.k*a**p.m), ok=S.od===p.m, B=bars(rs,{sp:92,w:38,unit:150/Math.max(...rs),tone:()=>ok?"green":"acc",id:"q"}); return {B,L:[...B.map((b,i)=>above(b,rs[i].toFixed(3),{tone:ok?"ok":"mute"})),...B.map((b,i)=>under(b,"A "+AS[i].toFixed(2)))]}; }},
    {n:"속도 식",k:"직접 해보기",h:"차수를 모아 식으로 써요",legend:EX,
     b:`<p>차수를 모아 쓴 식이 <b>속도 식</b>이에요. 모든 물질의 차수를 더하면 전체 차수예요.</p>`,
     c:S=>ctl(picks("A의 차수","ma",OR,S.ma)+picks("B의 차수","nb",OR,S.nb))+`<p><b>${eq(S.ma,S.nb)}</b><br>전체 차수는 ${S.ma} + ${S.nb} = ${S.ma+S.nb}이에요. A와 B를 모두 2배로 하면 속도는 <b>${2**(S.ma+S.nb)}배</b>가 돼요.</p>`,
     r:`차수는 식의 계수가 아니라 실험으로 알아내요. 2A → 생성물이어도 1차일 수 있어요.`,
     hud:S=>[["속도 식",eq(S.ma,S.nb),1],["전체 차수",S.ma+S.nb]],
     scene:S=>{ const v=[1,2**S.ma,2**S.nb,2**(S.ma+S.nb)], B=bars(v,{sp:96,w:40,unit:9,tone:i=>i===3?"sun":"acc",id:"e"}), nm=["처음","A ×2","B ×2","둘 다 ×2"]; return {B,L:[...B.map((b,i)=>above(b,v[i]+"배",{tone:i===3?"sun":"mute"})),...B.map((b,i)=>under(b,nm[i]))]}; }},
    {n:"그래프",k:"직접 해보기",h:"그래프 모양이 차수를 알려 줘요",legend:"가상의 값으로 그린 그래프예요.",
     b:`<p>차수가 다르면 그래프 모양도 달라요. 어떤 모양인지 보고 차수를 알아맞힐 수도 있어요.</p>`,
     c:S=>ctl(picks("그래프","gm",["속도와 농도","농도와 시간"],S.gm)+picks("차수","ord",OR,S.ord))+`<p>${S.gm?["일정한 양씩 줄어서 곧은 선이고, 끝까지 가요.","처음엔 많이, 갈수록 조금씩 줄어드는 곡선이에요.","처음에 확 줄고 나중에는 아주 느려져요."][S.ord]:["농도를 바꿔도 속도가 그대로예요.","농도에 비례해요. 2배면 속도도 2배예요.","농도의 제곱이에요. 2배면 속도는 4배예요."][S.ord]}</p>`,
     r:`그래프 점들이 어떤 직선으로 펴지는지 보면 차수를 가려낼 수 있어요.`,
     hud:S=>S.gm?[["처음 농도","6.0"],["5단위 뒤",TC[S.ord](5).toFixed(2),1]]:[["농도 6배일 때",(6**S.ord)+"배",1]],
     scene:S=>{ const m=S.ord, v=S.gm?seq(6,t=>TC[m](t)):seq(6,i=>(i+1)**m), B=bars(v,{sp:70,w:30,unit:150/Math.max(...v),tone:i=>i===5?"sun":"acc",id:"g"}); return {B,L:S.gm?[above(B[0],"처음 6.0",{tone:"mute"}),above(B[5],"5 뒤 "+v[5].toFixed(1),{tone:"sun"})]:[above(B[0],"농도 1",{tone:"mute"}),above(B[5],"농도 6 → 속도 "+v[5],{tone:"sun"})]}; }},
    {n:"속도 상수",k:"직접 해보기",h:"농도는 속도를, 온도는 k를 바꿔요",legend:"k 값은 가상의 값이에요.",
     b:`<p>속도 식 앞의 <b>속도 상수 k</b>는 농도가 바뀌어도 그대로예요.</p>`,
     c:S=>{ const A=CC[S.ka], B=CC[S.kb], k=KT[S.kt], v=k*A*B; return ctl(range("A 농도","ka",S.ka,0,4,1,A.toFixed(1)+" mol/L","0.1","0.5")+range("B 농도","kb",S.kb,0,4,1,B.toFixed(1)+" mol/L","0.1","0.5")+picks("온도","kt",TN,S.kt))+`<p>속도 = k[A][B] = ${v.toFixed(3)}<br>k = ${v.toFixed(3)} ÷ ${(A*B).toFixed(2)} = <b>${(v/(A*B)).toFixed(2)}</b></p>`; },
     r:`k는 온도가 바뀌면 달라져요.`,
     hud:S=>{ const v=KT[S.kt]*CC[S.ka]*CC[S.kb]; return [["속도",v.toFixed(3),1],["속도 상수 k",KT[S.kt].toFixed(2)]]; },
     scene:S=>{ const k=KT[S.kt], v=k*CC[S.ka]*CC[S.kb], f=at("react2Flask","fl",-260,0,{m:"steel",lv:.7,dots:dots(CC[S.ka],CC[S.kb])}), t=at("react2Therm","th",-150,0,{lv:S.kt?.55:.35}), [b1,b2]=bars([v/.25,k],{u:110,sp:130,w:34,unit:150,tone:i=>i?"sun":"acc",id:"k"}); return {B:[f,t,b1,b2],L:[under(f,"용액"),under(t,TN[S.kt]),above(b1,"속도 "+v.toFixed(3),{tone:"mute"}),above(b2,"k "+k.toFixed(2),{tone:"sun"})]}; }},
    {n:"예측하기",k:"직접 해보기",h:"식에 넣어 속도를 맞혀요",legend:"속도 식 속도 = k[A]²[B], k = 0.50은 가상의 값이에요.",
     b:`<p>속도 식과 k를 알면 처음 보는 농도의 속도도 <b>계산</b>해 맞힐 수 있어요. 목표 속도 0.0100에 가깝게 맞춰 보세요.</p>`,
     c:S=>{ const v=rate7(S), near=Math.abs(v-GT)/GT<=.105; return ctl(range("A 농도","pa7",S.pa7,0,9,1,CC7[S.pa7].toFixed(2)+" mol/L","0.05","0.50")+range("B 농도","pb7",S.pb7,0,9,1,CC7[S.pb7].toFixed(2)+" mol/L","0.05","0.50"))+`<p>0.50 × ${CC7[S.pa7].toFixed(2)}² × ${CC7[S.pb7].toFixed(2)} = <b>${v.toFixed(4)}</b><br>${near?"목표와 거의 같아요. 성공!":v>GT?"너무 빨라요. 농도를 낮춰 봐요.":"너무 느려요. 농도를 높여 봐요."}</p>`; },
     r:`A를 반으로 묽히면 속도는 2²분의 1이라 4분의 1이 돼요. 제곱이 크게 영향을 줘요.`,
     hud:S=>[["지금 속도",rate7(S).toFixed(4),1],["목표 속도",GT.toFixed(4)]],
     scene:S=>{ const v=rate7(S), near=Math.abs(v-GT)/GT<=.105, f=at("react2Flask","fl",-230,0,{m:"steel",lv:.7,dots:dots(CC7[S.pa7],CC7[S.pb7])}), unit=100/GT, [g,b]=bars([GT,v],{u:50,sp:150,w:34,unit,tone:i=>i?(near?"green":"acc"):"off",id:"p"}).map(x=>({...x,h:Math.min(x.h,200)})); return {B:[f,g,b],L:[under(f,"A와 B 용액"),above(g,"목표 0.0100",{tone:"mute"}),above(b,"지금 "+v.toFixed(4),{tone:near?"ok":"sun"})]}; }}
  ];
  const CC7=seq(10,i=>(i+1)*.05);
  return {id:"ratelaw",title:"농도와 속도",sub:"진하게 하면 얼마나 빨라지는지, 표와 식으로 알아봐요.",legend:EX,key:"반응 속도 속도 식 차수 속도 상수 농도 초기 속도",
    init:()=>({step:0,a:0,b:2,pr:0,pb:0,od:0,ma:1,nb:1,gm:0,ord:1,ka:2,kb:2,kt:0,pa7:3,pb7:0}),
    goals:[["속도를 숫자로 재기",0],["표에서 차수 찾기",2],["속도 식 쓰기",3],["그래프로 구분하기",4],["속도 상수 k",5],["속도 예측하기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ ARRH 온도가 올려 주는 속도 ═════════ */
const ARRH=(()=>{
  const {ws,at,pd,bars,hill,sci,field,Rg}=ART.react2Kit, kj=Rg/1000;
  const DE=2.5, TH=12.5, NB=16, fE=(E,T)=>Math.sqrt(E)*Math.exp(-E/(kj*T));
  const tot=memo(T=>{ let s=0; for(let E=.25;E<200;E+=.5) s+=fE(E,T)*.5; return s; });
  const binv=memo((i,T)=>{ let s=0; for(let E=i*DE+.125;E<(i+1)*DE;E+=.25) s+=fE(E,T)*.25; return s/tot(T); });
  const tail=memo(T=>{ let s=0; for(let E=TH+.25;E<200;E+=.5) s+=fE(E,T)*.5; return s/tot(T); });
  const pk250=Math.max(...seq(NB,i=>binv(i,250)));
  const fk=(Ea,T1,T2)=>Math.exp(Ea*1000/Rg*(1/T1-1/T2)), ofN=f=>f>=.5?"절반쯤":`약 ${big(1/f)}개 중 1개`;
  const T2K=[300,320], DTS=[10,20,30,40], FR=["냉장 안 한 날","냉장고"];
  const TKS=[280,300,320,340,360], NZ=[.05,-.05,.04,-.03,.05], LN=(Ea,i)=>25-Ea*1000/(Rg*TKS[i])+NZ[i], PR=[[0,1],[1,3],[0,4]];
  const enz=T=>Math.exp(50000/Rg*(1/310.15-1/(T+273.15)))/(1+Math.exp((T-45)/2.5)), ETS=seq(15,i=>i*5), EMAX=Math.max(...ETS.map(enz)), PEAKT=ETS[ETS.map(enz).indexOf(EMAX)];
  const HZ=s=>s*1.3, st4=S=>({dh:S.rx?30:-40});
  const steps=[
    {n:"열 받은 분자",k:"직접 해보기",h:"뜨거워지면 빠른 분자가 늘어요",legend:"문턱 12.5 kJ/mol은 보기 쉽게 낮춘 가상의 값이에요. 실제 반응은 보통 훨씬 높아요.",
     b:`<p>방 안의 사람이 모두 같은 속도로 걷지는 않아요. 분자도 에너지가 제각각이고, 따뜻해지면 높은 쪽이 늘어요.</p>`,
     c:S=>{ const f=tail(S.tk); return ctl(range("온도","tk",S.tk,250,400,10,S.tk+" K","250 K","400 K"))+`<p>노란 막대가 <b>문턱</b>을 넘는 분자예요. 지금은 1만 개 중 <b>${num(f*1e4)}개</b>예요.</p>`; },
     r:`분자의 에너지 분포를 맥스웰-볼츠만 분포라고 해요. 온도가 오르면 오른쪽 꼬리가 길어져요.`,
     hud:S=>[["온도",S.tk+" K"],["문턱을 넘는 분자","1만 개 중 "+num(tail(S.tk)*1e4)+"개",1],["250 K일 때","1만 개 중 "+num(tail(250)*1e4)+"개"]],
     scene:S=>{ const v=seq(NB,i=>binv(i,S.tk)), B=bars(v,{sp:36,w:15,unit:150/pk250,min:3,tone:i=>i*DE>=TH?"sun":"acc",id:"d",lag:12}); return {B,L:[above(B[5],"문턱",{tone:"sun"}),under(B[0],"에너지 낮음"),under(B[15],"에너지 높음")]}; }},
    {n:"문턱의 높이",k:"직접 해보기",h:"조금만 높아져도 확 줄어요",legend:"막대는 10배 줄 때마다 한 칸씩 낮아지는 눈금이에요. 문턱 값은 가상이에요.",
     b:`<p>높은 담을 넘는 사람은 적어요. 문턱 에너지 <b>Ea</b>가 높을수록 넘는 분자의 비율은 e<sup>−Ea/RT</sup> 꼴로 줄어요.</p>`,
     c:S=>{ const T=T2K[S.t2], f=Math.exp(-S.e2*1000/(Rg*T)), up=Math.exp(10000/(Rg*T)); return ctl(range("문턱 Ea","e2",S.e2,10,90,10,S.e2+" kJ/mol","10","90")+picks("온도","t2",["300 K (27 °C)","320 K (47 °C)"],S.t2))+`<p>넘는 분자는 ${ofN(f)}이에요. Ea가 10 kJ/mol 높아질 때마다 약 <b>${Math.round(up)}배</b>씩 줄어요.</p>`; },
     r:`그래서 문턱이 낮은 반응은 실온에서도 빠르고, 높은 반응은 열을 줘야 겨우 일어나요.`,
     hud:S=>{ const f=Math.exp(-S.e2*1000/(Rg*T2K[S.t2])); return [["문턱",S.e2+" kJ/mol"],["넘는 비율",sci(f),1]]; },
     scene:S=>{ const f=Math.exp(-S.e2*1000/(Rg*T2K[S.t2])), h=hill("hl",0,S.e2*1.5,0,{u:-90,wd:300,tone:"acc"}), [b]=bars([Math.max(4,(Math.log10(f)+17)*9)],{u:200,v:0,sp:0,w:40,unit:1,tone:()=>"sun",id:"lg"}); return {B:[h,b],L:[above(h,"문턱 "+S.e2+" kJ/mol",{tone:"sun"}),above(b,sci(f),{tone:"mute"}),under(b,"넘는 비율")],V:[[...ws(-90,0),200]]}; }},
    {n:"10도 두 배",k:"직접 해보기",h:"10도 올리면 두 배쯤 빨라져요",legend:"20 °C에서 올렸다고 보고 계산했어요. Ea 값은 가상이에요.",
     b:`<p>"10도 오르면 2배"는 <b>어림셈</b>이에요. 정확한 값은 아레니우스 식 k ∝ e<sup>−Ea/RT</sup>로 구해요.</p>`,
     c:S=>{ const d=DTS[S.dt], x=fk(S.e3*1,293.15,293.15+d), rule=2**(d/10); return ctl(range("문턱 Ea","e3",S.e3,30,90,10,S.e3+" kJ/mol","30","90")+picks("올리는 온도","dt",DTS.map(v=>v+"도"),S.dt))+`<p>20 °C에서 ${20+d} °C로 올리면 식으로는 <b>${x.toFixed(1)}배</b>, 어림으로는 2<sup>${d/10}</sup> = ${rule}배예요.</p>`; },
     r:`Ea가 50~60 kJ/mol쯤일 때 어림이 잘 맞아요. Ea가 작으면 덜 빨라지고 크면 더 빨라져요.`,
     hud:S=>{ const d=DTS[S.dt]; return [["식으로 구한 값",fk(S.e3,293.15,293.15+d).toFixed(1)+"배",1],["어림 2배씩",2**(d/10)+"배"]]; },
     scene:S=>{ const d=DTS[S.dt], x=fk(S.e3,293.15,293.15+d), rule=2**(d/10), h=v=>24*Math.log2(v)+6, t1=at("react2Therm","t1",-250,0,{lv:20/70}), t2=at("react2Therm","t2",-140,0,{lv:(20+d)/70}), [a,b]=bars([1,1],{u:100,sp:130,w:34,tone:i=>i?"acc":"sun",id:"x"}).map((q,i)=>({...q,h:h(i?rule:x)})); return {B:[t1,t2,a,b],L:[under(t1,"20 °C"),under(t2,(20+d)+" °C"),above(a,"식 "+x.toFixed(1)+"배",{tone:"sun"}),above(b,"어림 "+rule+"배",{tone:"mute"})]}; }},
    {n:"에너지 그림",k:"직접 해보기",h:"올라가는 만큼, 내려오는 만큼",legend:"에너지 값은 설명을 위해 만든 가상의 값이에요.",
     b:`<p>언덕 그림에서 올라가야 하는 높이가 <b>Ea</b>예요. 반응이 열을 내든 먹든, 가려면 언덕을 넘어야 해요.</p>`,
     c:S=>{ const dh=st4(S).dh, ea=S.e4, back=ea-dh; return ctl(picks("반응 종류","rx",["열을 내는 반응","열을 먹는 반응"],S.rx)+range("정반응의 Ea","e4",S.e4,40,100,10,S.e4+" kJ/mol","40","100"))+`<p>역반응의 Ea′ = ${ea} − (${dh>0?"+":"−"}${Math.abs(dh)}) = <b>${back} kJ/mol</b>. ${dh<0?"내려온 길을 되올라가야 해서 역반응이 더 어려워요.":"올라온 길이 짧아 역반응은 더 쉬워요."}</p>`; },
     r:`촉매는 이 언덕을 낮춰요. 앞으로도 뒤로도 같은 양만큼 낮추니 두 방향이 모두 빨라져요.`,
     hud:S=>{ const dh=st4(S).dh; return [["정반응 Ea",S.e4+" kJ/mol",1],["역반응 Ea′",(S.e4-dh)+" kJ/mol"],["반응열 ΔH",(dh>0?"+":"−")+Math.abs(dh)+" kJ/mol"]]; },
     scene:S=>{ const dh=st4(S).dh, e0=HZ(40), e1=HZ(40+dh), pk=HZ(40+S.e4), h=hill("hl",e0,pk,e1,{u:0,wd:320,tone:"acc"}), [cx,cy]=ws(0,0); return {B:[h],L:[above(h,"Ea "+S.e4,{tone:"sun"}),{id:"rev",x:cx+120,y:cy,z:e1,dy:-30,text:"Ea′ "+(S.e4-dh),tone:"mute"},{id:"s0",x:cx-130,y:cy,z:e0,dy:-30,text:"재료",tone:"mute"},{id:"s1",x:cx+120,y:cy,z:e1,dy:30,text:dh<0?"더 낮아요":"더 높아요",tone:"mute"}],W:[{p:[[cx-130,cy,e0],[cx-130,cy,pk]],tone:"sun",arrow:1},{p:[[cx-130,cy,pk],[cx,cy,pk]],tone:"mute"},{p:[[cx-130,cy,e0],[cx+150,cy,e0]],tone:"mute"}],V:[[cx,cy,230]]}; }},
    {n:"냉장고",k:"직접 해보기",h:"차갑게 하면 상하는 속도가 줄어요",legend:"25 °C에서 하루 두고 먹을 수 있는 반찬이 10도 낮아질 때마다 2배 오래간다고 어림했어요.",
     b:`<p>음식이 상하는 것도 반응이에요. 온도를 낮추면 속도가 크게 줄어서 냉장고가 <b>오래 두고 먹게</b> 해 줘요.</p>`,
     c:S=>{ const d=2**((25-S.tc)/10); return ctl(range("보관 온도","tc",S.tc,0,30,5,S.tc+" °C","0 °C","30 °C"))+`<p>${S.tc} °C에서는 약 <b>${d.toFixed(1)}일</b>이에요. 25 °C의 하루보다 ${d.toFixed(1)}배 오래가요.</p>`; },
     r:`차가워도 세균이 완전히 멈추진 않아요. 냉장고에서도 날짜와 냄새를 꼭 살펴요.`,
     hud:S=>[["보관 온도",S.tc+" °C"],["먹을 수 있는 기간",(2**((25-S.tc)/10)).toFixed(1)+"일",1]],
     scene:S=>{ const d=2**((25-S.tc)/10), fr=at("react2Fridge","fr",-200,0,{text:S.tc+" °C"}), [a,b]=bars([1,d],{u:120,sp:140,w:36,unit:26,tone:i=>i?"green":"sun",id:"v"}); return {B:[fr,a,b],L:[under(fr,S.tc>=25?"실온":"냉장 보관"),above(a,"실온 1일",{tone:"mute"}),above(b,"지금 "+d.toFixed(1)+"일",{tone:"ok"})]}; }},
    {n:"직선으로 펴기",k:"직접 해보기",h:"점을 찍으면 기울기가 Ea예요",legend:"가상의 반응에 작은 오차를 섞었어요.",
     b:`<p><b>ln k</b>와 <b>1/T</b>로 점을 찍으면 직선이고, 기울기는 −Ea/R이에요.</p>`,
     c:S=>{ const [i,j]=PR[S.pp], sl=(LN(S.e6,j)-LN(S.e6,i))/(1/TKS[j]-1/TKS[i]), est=-sl*Rg/1000; return ctl(range("진짜 Ea","e6",S.e6,30,90,10,S.e6+" kJ/mol","30","90")+picks("읽을 두 점","pp",PR.map(([x,y])=>`${TKS[x]} K, ${TKS[y]} K`),S.pp))+`<p>두 점의 기울기에서 읽은 Ea는 <b>${est.toFixed(0)} kJ/mol</b>이에요. ${S.pp===2?"먼 두 점이 오차를 덜 받아요.":"가까운 점은 오차에 흔들려요."}</p>`; },
     r:`점이 많을수록 믿을 만해요.`,
     hud:S=>{ const [i,j]=PR[S.pp], est=-(LN(S.e6,j)-LN(S.e6,i))/(1/TKS[j]-1/TKS[i])*Rg/1000; return [["읽은 Ea",est.toFixed(0)+" kJ/mol",1],["진짜 Ea",S.e6+" kJ/mol"]]; },
     scene:S=>{ const [i,j]=PR[S.pp], xs=TKS.map(t=>1000/t), U=k=>-220+(xs[k]-xs[4])/(xs[0]-xs[4])*440, Z=k=>8+(LN(S.e6,k)-LN(S.e6,0))*20, B=[], W=[]; TKS.forEach((t,k)=>{ const p=pd("pt"+k,U(k),0,Z(k),24,12,k===i||k===j?"sun":"acc"); B.push(p); W.push({p:[[...ws(U(k),0),0],[...ws(U(k),0),Z(k)]],tone:"mute"}); }); W.push({p:[i,j].map(k=>[...ws(U(k),0),Z(k)+6]),tone:"sun thick"});
       return {B,L:[under(B[4],"뜨거울 때",{tone:"mute"}),under(B[0],"차가울 때",{tone:"mute"}),above(B[j],TKS[j]+" K",{tone:"sun"}),above(B[i],TKS[i]+" K",{tone:"sun"})],W,V:[[...ws(0,0),Z(4)+20]]}; }},
    {n:"못 올려요",k:"직접 해보기",h:"뜨겁다고 늘 좋지는 않아요",legend:"곡선은 효소가 45 °C 근처에서 풀린다고 가정한 가상의 값이에요.",
     b:`<p>온도를 올려도 안 되는 반응이 있어요. 몸속 <b>효소</b>는 너무 뜨거우면 모양이 풀려서 일을 못 해요.</p>`,
     c:S=>{ const v=enz(S.te)/EMAX; return ctl(range("온도","te",S.te,0,70,5,S.te+" °C","0 °C","70 °C"))+`<p>가장 빠른 때의 <b>${Math.round(v*100)}%</b>예요. ${S.te>PEAKT+5?"효소가 풀리기 시작해서 오히려 느려져요.":S.te<PEAKT-10?"온도를 올릴수록 빨라지는 구간이에요.":"가장 빠른 온도 근처예요."}</p>`; },
     r:`열에 약한 비타민이나 약 성분도 높은 온도에서는 반응으로 변해요. 빨리 하려고 마냥 데우지 않아요.`,
     hud:S=>[["온도",S.te+" °C"],["상대 속도",Math.round(enz(S.te)/EMAX*100)+"%",1],["가장 빠른 온도","약 "+PEAKT+" °C"]],
     scene:S=>{ const v=enz(S.te)/EMAX, t=at("react2Therm","th",-230,0,{lv:S.te/70}), m=at("monitor","mn",0,0,{w:190,data:ETS.map(x=>enz(x)/EMAX),st:S.te>PEAKT+5?"bad":"ok"}), [b]=bars([v],{u:210,sp:0,w:36,unit:150,tone:()=>S.te>PEAKT+5?"bad":"green",id:"ez"}); return {B:[t,m,b],L:[under(t,S.te+" °C"),above(m,"온도에 따른 속도",{tone:"mute"}),above(b,Math.round(v*100)+"%",{tone:"sun"})]}; }}
  ];
  return {id:"arrh",title:"온도가 올려 주는 속도",sub:"뜨거워지면 왜 반응이 빨라지는지, 문턱을 넘는 분자로 알아봐요.",legend:EX,key:"아레니우스 활성화 에너지 온도 속도 상수 냉장 효소",
    init:()=>({step:0,tk:300,e2:50,t2:0,e3:50,dt:0,rx:0,e4:60,tc:5,e6:50,pp:0,te:35}),
    goals:[["온도와 분자 에너지",0],["문턱 에너지의 영향",1],["10도 두 배 어림",2],["에너지 언덕 읽기",3],["냉장고의 원리",4],["직선 그래프로 Ea 읽기",5],["온도를 못 올리는 반응",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ CATAL 촉매 ═════════ */
const CATAL=(()=>{
  const {ws,at,pd,bars,ln,hill,sci,Rg}=ART.react2Kit;
  const EA0=75, STG=["다가가요","붙어요","결합이 바뀌어요","떨어져요"], POI=[3,12,7,18,1,9,15,5,11,19,0,14,8,2,16,6,13,4,10,17];
  const CV=[["일산화탄소",230],["탄화수소",250],["질소 산화물",280]], left=(T,t50)=>1/(1+Math.exp((T-t50)/25));
  const VM=100, KM=2, vOn=s=>VM*s/(KM+s), vOff=s=>.002*s;
  const T7=[280,300,320], EN=80;
  const steps=[
    {n:"낮은 길",k:"직접 해보기",h:"문턱을 낮추면 얼마나 빨라질까요?",legend:"Ea 75 kJ/mol과 300 K는 설명을 위해 정한 가상의 값이에요.",
     b:`<p>산 아래 터널을 뚫으면 산을 넘지 않고 가요. <b>촉매</b>는 반응이 다른 길로 가게 해서 문턱을 낮춰 줘요.</p>`,
     c:S=>{ const f=Math.exp(S.lw*1000/(Rg*300)); return ctl(range("촉매가 낮춘 만큼","lw",S.lw,0,40,5,S.lw+" kJ/mol","0","40"))+`<p>Ea가 ${EA0}에서 <b>${EA0-S.lw} kJ/mol</b>로 낮아져요. 속도는 e<sup>${S.lw}/(RT)</sup> = <b>약 ${f<10?f.toFixed(1):big(f)}배</b>예요.</p>`; },
     r:`촉매가 다른 반응 속도를 바꿔도, 반응에서 얻는 최종 양(평형)은 바꾸지 않아요.`,
     hud:S=>{ const f=Math.exp(S.lw*1000/(Rg*300)); return [["촉매 없이",EA0+" kJ/mol"],["촉매 있을 때",(EA0-S.lw)+" kJ/mol",1],["빨라진 정도",f<10?f.toFixed(1)+"배":big(f)+"배"]]; },
     scene:S=>{ const a=hill("h0",20,EA0*1.4,20,{u:0,v:-85,wd:300,tone:"ghost"}), b=hill("h1",20,(EA0-S.lw)*1.4,20,{u:0,v:85,wd:300,tone:"acc"}); return {B:[a,b],L:[above(a,"촉매 없이 "+EA0,{tone:"mute"}),above(b,"촉매 있어요 "+(EA0-S.lw),{tone:"sun"})],V:[[...ws(0,-85),170],[...ws(0,85),0]]}; }},
    {n:"안 닳아요",k:"직접 해보기",h:"반응이 끝나면 촉매는 그대로예요",legend:EX,
     b:`<p>촉매는 재료를 붙잡아 바꿔 주고 곧 놓아줘요. 그래서 한 개가 계속 <b>반복해서</b> 일해요.</p>`,
     c:S=>ctl(range("촉매가 일한 횟수","tn",S.tn,0,10,1,S.tn+"번","0번","10번"))+`<p>재료 10개 중 <b>${S.tn}개</b>가 바뀌었는데 촉매는 ${S.tn?"여전히 <b>1개</b>예요.":"1개 그대로예요."}</p>`,
     r:`실제 촉매도 아주 오래 쓰면 더러워지거나 열에 상해서 성능이 떨어져 갈아 줘야 해요.`,
     hud:S=>[["남은 재료",10-S.tn+"개"],["생긴 물질",S.tn+"개",1],["촉매","1개 그대로"]],
     scene:S=>{ const pile=(n,u0,pre,tone)=>seq(n,i=>pd(pre+i,u0+(i%5)*32-64,Math.floor(i/5)*32-16,0,24,14,tone)), R=pile(10-S.tn,-240,"r","acc"), Pd=seq(S.tn,i=>pd("p"+i,200+(i%5)*32-64,Math.floor(i/5)*32-16,0,24,14,"sun")), c=pd("cat",0,0,0,64,46,"dark",{top:"촉매"}); return {B:[...R,c,...Pd],L:[under(c,"1개 그대로",{tone:"sun"}),...(R.length?[under(R[0],"재료")]:[]),...(Pd.length?[under(Pd[0],"생긴 물질")]:[])],W:[{p:[[...ws(-130,0),4],[...ws(-50,0),4]],tone:"solid",arrow:1},{p:[[...ws(50,0),4],[...ws(130,0),4]],tone:"solid",arrow:1}],V:[[...ws(-280,0),0],[...ws(280,0),60]]}; }},
    {n:"표면에서",k:"직접 해보기",h:"고체 촉매의 표면에서 일어나는 일",legend:"그림은 단순한 모형이에요.",
     b:`<p>자동차 배기 장치 같은 촉매는 <b>고체 표면</b>에서 일해요. 붙고, 바뀌고, 떨어지는 세 걸음이에요.</p>`,
     c:S=>ctl(picks("보고 싶은 때","sg",STG,S.sg))+`<p>${["A와 B가 표면 가까이 와요.","표면에 붙으면 둘의 결합이 느슨해져요. 이게 문턱을 낮춰요.","가까이 붙어 있는 A와 B가 서로 결합해요.","새 물질 AB가 떨어져 나가고 표면은 비어요."][S.sg]}</p>`,
     r:`표면이 넓을수록 일할 자리가 많아요. 그래서 촉매는 작은 알갱이나 벌집 모양으로 만들어요.`,
     hud:S=>[["단계",(S.sg+1)+" / 4",1],["지금",STG[S.sg]]],
     scene:S=>{ const s=S.sg, pad=at("pad","pd",0,30,{w:250,d:190,h:12,m:"steel"}), pos=[[-110,-30,120,110,-30,120],[-45,30,12,45,30,12],[-24,30,12,24,30,12],[-24,30,120,24,30,120]][s], a=pd("pa",pos[0],pos[1],pos[2],44,26,"acc"), b=pd("pb",pos[3],pos[4],pos[5],44,26,"sun"); return {B:[pad,a,b],L:[above(a,s===3?"AB":"A",{tone:"mute"}),above(b,s===3?"":"B",{tone:"sun"}),under(pad,"촉매 표면")].filter(l=>l.text),W:s===2?[{p:[[...ws(-24,30),30],[...ws(24,30),30]],tone:"solid thick"}]:[]}; }},
    {n:"촉매 독",k:"직접 해보기",h:"자리를 막으면 일을 못 해요",legend:"스무 자리 모형이에요. 독 하나가 자리 하나를 막는다고 봤어요.",
     b:`<p>촉매 표면의 일하는 자리를 다른 물질이 차지하면 일을 못 해요. 이런 물질을 <b>촉매 독</b>이라고 해요.</p>`,
     c:S=>{ const n=Math.round(20*S.po/100); return ctl(range("독이 막은 자리","po",S.po,0,100,10,S.po+"%","0%","100%"))+`<p>스무 자리 중 <b>${n}자리</b>가 막혔어요. 일하는 자리는 ${20-n}개, 속도는 처음의 <b>${Math.round((20-n)/20*100)}%</b>예요.</p>`; },
     r:`납이 든 옛 휘발유는 배기 촉매를 망가뜨려서 쓰지 않게 됐어요. 황 성분도 촉매를 해쳐요.`,
     hud:S=>{ const n=Math.round(20*S.po/100); return [["일하는 자리",20-n+" / 20",1],["속도",Math.round((20-n)/20*100)+"%"]]; },
     scene:S=>{ const n=Math.round(20*S.po/100), pad=at("pad","pd",0,10,{w:240,d:180,h:12,m:"steel"}), B=[pad]; for(let i=0;i<20;i++){ const bad=POI.indexOf(i)<n; B.push(pd("s"+i,((i%5)-2)*48,((Math.floor(i/5))-1.5)*30+10,12,26,8,bad?"dark":"sun")); } return {B,L:[above(pad,"일하는 자리 "+(20-n)+"개",{tone:"sun",dy:-60}),under(pad,"막힌 자리 "+n+"개",{tone:n?"bad":"mute"})]}; }},
    {n:"배기 촉매",k:"직접 해보기",h:"차가울 때는 일을 못 해요",legend:"반응이 시작되는 온도는 설명을 위해 만든 가상의 값이에요.",
     b:`<p>자동차 배기 촉매는 해로운 가스를 덜 해로운 물질로 바꿔요. 다만 <b>어느 정도 뜨거워져야</b> 일을 시작해요.</p>`,
     c:S=>{ const r=CV.map(([,t])=>left(S.eg,t)); return ctl(range("촉매 온도","eg",S.eg,0,400,20,S.eg+" °C","차가움","뜨거움"))+`<p>${r.every(x=>x>.9)?"아직 거의 못 바꿔요. 출발 직후가 가장 나빠요.":r.every(x=>x<.1)?"대부분 바꿔요. 이제 제 일을 해요.":"일부만 바뀌어요. 데워질수록 늘어나요."}</p>`; },
     r:`백금, 팔라듐, 로듐 같은 귀금속이 쓰여요. 그래서 촉매 장치는 값이 비싼 편이에요.`,
     hud:S=>CV.map(([n,t],i)=>[n+" 남음",Math.round(left(S.eg,t)*100)+"%",i===0?1:0]),
     scene:S=>{ const th=at("react2Therm","th",-260,0,{lv:S.eg/400}), v=CV.map(([,t])=>left(S.eg,t)), B=bars(v,{u:45,sp:175,w:34,unit:150,tone:x=>v[x]>.5?"bad":v[x]>.1?"sun":"green",id:"cv"}); return {B:[th,...B],L:[under(th,S.eg+" °C"),...B.map((b,i)=>(i===1?under:above)(b,CV[i][0]+" "+Math.round(v[i]*100)+"%",{tone:"mute"}))]}; }},
    {n:"몸속 효소",k:"직접 해보기",h:"효소는 몸속의 촉매예요",legend:"효소의 속도 값은 설명을 위해 만든 가상의 값이에요.",
     b:`<p>몸속 촉매가 <b>효소</b>예요. 열쇠와 자물쇠처럼 한 가지 재료에만 맞아요. 효소가 바쁘면 재료를 더 넣어도 소용없어요.</p>`,
     c:S=>{ const v=S.en?vOn(S.sb):vOff(S.sb), x=vOn(S.sb)/vOff(S.sb); return ctl(picks("효소","en",["없음","있음"],S.en)+range("재료의 양","sb",S.sb,1,10,1,S.sb+" 단위","1","10"))+`<p>속도는 <b>${v<1?v.toFixed(3):v.toFixed(0)}</b>이에요. ${S.en?`효소 덕에 ${big(x)}배 빨라요. 재료가 많아질수록 최대 100에 가까워져요.`:"효소가 없으면 거의 안 일어나요."}</p>`; },
     r:`촉매와 닮았지만 효소는 훨씬 까다로워요. 온도와 산성도가 달라지면 일을 못 하기도 해요.`,
     hud:S=>[["재료의 양",S.sb+" 단위"],["속도",(S.en?vOn(S.sb):vOff(S.sb)).toFixed(S.en?0:3),1],["최대 속도",S.en?"100":"-"]],
     scene:S=>{ const en=at("safe","enz",-120,0,{w:80,d:70,h:70,m:S.en?"violet":"off",icon:"gear"}), n=S.sb, B=[en]; for(let i=0;i<n;i++){ const a=i/10*2*Math.PI; B.push(pd("sb"+i,-120+Math.cos(a)*118,Math.sin(a)*56,0,22,12,"sun")); } const v=S.en?vOn(S.sb):vOff(S.sb), [b1,b2]=bars([v,VM],{u:150,sp:100,w:30,unit:1.5,tone:i=>i?"off":"green",id:"ev"}); return {B:[...B,b1,b2],L:[under(en,S.en?"효소":"효소 없음",{tone:S.en?"sun":"mute"}),under(b1,"지금 "+(v<1?v.toFixed(3):v.toFixed(0)),{tone:"ok"}),above(b2,"최대 100",{tone:"mute"})],V:[[...ws(-120,-80),0],[...ws(-120,80),0]]}; }},
    {n:"두 길 견주기",k:"직접 해보기",h:"촉매 없이 같은 속도 내려면?",legend:"Ea 80 kJ/mol, 두 길의 충돌 횟수는 같다고 둔 가상의 계산이에요.",
     b:`<p>촉매가 있으면 낮은 온도에서도 빨라요. 촉매 없이 같은 속도를 내려면 <b>몇 도</b>까지 올려야 할지 계산해 봐요.</p>`,
     c:S=>{ const T=T7[S.tk], ec=S.ec, T2=T*EN/ec, f=Math.exp((EN-ec)*1000/(Rg*T)); return ctl(range("촉매 있는 길의 Ea","ec",ec,40,75,5,ec+" kJ/mol","40","75")+picks("지금 온도","tk",T7.map(t=>t+" K"),S.tk))+`<p>촉매 덕에 속도가 <b>${f<10?f.toFixed(1):big(f)}배</b>예요. 촉매 없이 같은 속도는 ${EN}/${ec} × ${T} = <b>${T2.toFixed(0)} K</b> (${(T2-273.15).toFixed(0)} °C)가 필요해요.</p>`; },
     r:`촉매가 있으면 낮은 온도에서도 되니 에너지를 아껴요. 열에 약한 물질도 지킬 수 있어요.`,
     hud:S=>{ const T=T7[S.tk], T2=T*EN/S.ec; return [["촉매 있는 길",T+" K"],["촉매 없는 길",T2.toFixed(0)+" K",1],["차이",(T2-T).toFixed(0)+" K"]]; },
     scene:S=>{ const T=T7[S.tk], T2=T*EN/S.ec, f1=at("react2Flask","f1",-270,0,{m:"steel",lv:.6,dots:[8,8]}), t1=at("react2Therm","t1",-140,0,{lv:(T-273.15)/400}), f2=at("react2Flask","f2",70,0,{m:"steel",lv:.6,dots:[8,8]}), t2=at("react2Therm","t2",200,0,{lv:Math.min(1,(T2-273.15)/400)}); return {B:[f1,t1,f2,t2],L:[under(f1,"촉매 있어요",{tone:"sun"}),above(t1,(T-273.15).toFixed(0)+" °C"),under(f2,"촉매 없어요",{tone:"mute"}),above(t2,(T2-273.15).toFixed(0)+" °C",{tone:"bad"})]}; }}
  ];
  return {id:"catalyst",title:"촉매",sub:"문턱을 낮춰 주는 도우미가 어떻게 일하는지 알아봐요.",legend:EX,key:"촉매 효소 촉매 독 배기 촉매 활성화 에너지 표면",
    init:()=>({step:0,lw:25,tn:0,sg:0,po:0,eg:100,en:1,sb:2,ec:55,tk:1}),
    goals:[["촉매가 낮추는 문턱",0],["촉매는 안 닳아요",1],["표면 촉매의 걸음",2],["촉매 독",3],["자동차 배기 촉매",4],["몸속 효소",5],["두 길 견주기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ MECH 여러 걸음으로 가는 반응 ═════════ */
const MECH=(()=>{
  const {ws,at,pd,bars,ln,SUP}=ART.react2Kit;
  const TONE={"NO₂":"acc","CO":"sun","NO₃":"dark","NO":"acc thin","CO₂":"sun thin","H₂O₂":"acc","I⁻":"sun","IO⁻":"dark","H₂O":"acc thin","O₂":"sun thin"};
  const M1=[{l:["NO₂","NO₂"],r:["NO₃","NO"]},{l:["NO₃","CO"],r:["NO₂","CO₂"]}], M2=[{l:["H₂O₂","I⁻"],r:["H₂O","IO⁻"]},{l:["H₂O₂","IO⁻"],r:["H₂O","O₂","I⁻"]}];
  const SP2=["H₂O₂","I⁻","IO⁻","H₂O","O₂"], K1=.15, K2=.4, KV=[.1,.2,.5,1,2,5,10];
  const role=sp=>{ const ev=[]; M2.forEach(s=>{ if(s.l.includes(sp)) ev.push("L"); if(s.r.includes(sp)) ev.push("R"); }); const hasL=ev.includes("L"), hasR=ev.includes("R"); return !hasL?"생성물":!hasR?"재료":ev[0]==="L"?"촉매":"중간 물질"; };
  const RD={"재료":"처음에 들어가고 쓰이기만 해요.","생성물":"걸음에서 만들어지기만 해요.","촉매":"먼저 쓰이고 나중에 다시 나와요. 전체 식에서 사라져요.","중간 물질":"먼저 만들어지고 나중에 쓰여요. 전체 식에서 사라져요."};
  const IT=t=>({a:Math.exp(-K1*t),i:K1/(K2-K1)*(Math.exp(-K1*t)-Math.exp(-K2*t))}), tmax=Math.log(K2/K1)/(K2-K1);
  const OBS=["속도 = k[A]²","속도 = k[A][B]","속도 = k[A]"], GU=["A + B가 만나요","A 혼자 바뀌어요","A + A가 만나요"], RIGHT=[2,0,1], PE=[.002,.01,.05,.2];
  const sim=memo(p=>{ const r=rng(21), L=seq(300,()=>{ let n=1; while(r()>p&&n<5000) n++; return n; }); return {avg:mean(L),ex:L.slice(0,5)}; });
  const cnt=a=>{ const m={}; a.forEach(x=>m[x]=(m[x]||0)+1); return m; };
  const mol=(id,sp,u,v,hl)=>pd(id,u,v,0,50,24,hl?"sun":TONE[sp]);
  const steps=[
    {n:"걸음 쪼개기",k:"직접 해보기",h:"한 번에 일어나는 것처럼 보여도",legend:"NO₂ + CO → NO + CO₂ 반응의 알려진 두 걸음 모형이에요. 빠르고 느림은 설명용이에요.",
     b:`<p>계단을 한 번에 건너뛰기는 어려워요. 많은 반응이 사실은 <b>여러 걸음</b>으로 나뉘어 일어나요. 각 걸음을 <b>단계 반응</b>이라고 해요.</p>`,
     c:S=>ctl(picks("보고 싶은 것","sg",["전체 반응","걸음 1","걸음 2"],S.sg))+`<p>${["겉으로 보이는 전체 식이에요. NO₂ 하나와 CO 하나가 NO와 CO₂가 돼요.","NO₂ 둘이 만나 NO₃와 NO가 돼요. 이 걸음이 <b>느려요</b>.","NO₃가 CO와 만나 NO₂와 CO₂가 돼요. 이 걸음은 <b>빨라요</b>."][S.sg]}</p>`,
     r:`걸음 1에서 생긴 NO₃는 겉보기 식에 나오지 않아요. 걸음 사이에만 잠깐 있어요.`,
     hud:S=>[["보는 것",["전체 반응","걸음 1 (느림)","걸음 2 (빠름)"][S.sg],1],["걸음 수","2개"]],
     scene:S=>{ const R=[{l:["NO₂","CO"],r:["NO","CO₂"]},M1[0],M1[1]][S.sg], B=[], L=[]; R.l.forEach((s,i)=>{ const m=mol("a"+i,s,-250+i*120,0); B.push(m); L.push(above(m,s,{tone:"mute"})); }); R.r.forEach((s,i)=>{ const m=mol("b"+i,s,130+i*120,0); B.push(m); L.push(above(m,s,{tone:"mute"})); }); L.push({id:"sp",x:ws(-30,0)[0],y:ws(-30,0)[1],z:0,dy:34,text:["전체","느려요","빨라요"][S.sg],tone:S.sg===1?"bad":S.sg===2?"ok":"mute"}); return {B,L,W:[{p:[[...ws(-130,0),4],[...ws(-10,0),4]],tone:"solid thick",arrow:1}]}; }},
    {n:"중간 물질",k:"직접 해보기",h:"만들어졌다가 곧 사라져요",legend:SIM,
     b:`<p>걸음 사이에 잠깐 있는 물질이 <b>중간 물질</b>이에요. 재료 A가 I를 거쳐 생성물 P가 되는 모형이에요.</p>`,
     c:S=>{ const {a,i}=IT(S.tm); return ctl(range("지난 시간","tm",S.tm,0,30,1,S.tm+"초","0초","30초"))+`<p>I는 처음엔 없고, 늘어나다가 줄어요. 가장 많은 때는 약 <b>${tmax.toFixed(1)}초</b>예요.</p>`; },
     r:`중간 물질은 너무 금방 사라져서 직접 잡아내기가 어려워요. 특수한 장치로 짧게 찍어 봐요.`,
     hud:S=>{ const {a,i}=IT(S.tm); return [["재료 A",Math.round(a*100)+"%"],["중간 물질 I",Math.round(i*100)+"%",1],["생성물 P",Math.round((1-a-i)*100)+"%"]]; },
     scene:S=>{ const {a,i}=IT(S.tm), v=[a,i,1-a-i], B=bars(v,{u:0,sp:140,w:36,unit:150,tone:x=>["acc","sun","green"][x],id:"m"}), nm=["재료 A","중간 물질 I","생성물 P"]; return {B,L:[...B.map((b,x)=>above(b,Math.round(v[x]*100)+"%",{tone:x===1?"sun":"mute"})),...B.map((b,x)=>under(b,nm[x]))]}; }},
    {n:"병목",k:"직접 해보기",h:"가장 느린 걸음이 전체를 정해요",legend:"두 걸음이 이어서 일어난다고 보고 1/k의 합으로 계산했어요.",
     b:`<p>좁은 문이 있으면 줄이 느려져요. 여러 걸음 중 <b>가장 느린 걸음</b>이 전체 속도를 거의 정해요.</p>`,
     c:S=>{ const k1=KV[S.q1], k2=KV[S.q2], t1=1/k1, t2=1/k2; return ctl(range("걸음 1의 속도 k₁","q1",S.q1,0,6,1,k1+" /초","느림","빠름")+range("걸음 2의 속도 k₂","q2",S.q2,0,6,1,k2+" /초","느림","빠름"))+`<p>걸리는 시간은 ${+t1.toFixed(2)} + ${+t2.toFixed(2)} = <b>${+(t1+t2).toFixed(2)}초</b>예요. ${t1>=t2*3?"걸음 1이 훨씬 느려서 전체가 거의 걸음 1이에요.":t2>=t1*3?"걸음 2가 훨씬 느려서 전체가 거의 걸음 2예요.":"두 걸음이 비슷해서 둘 다 영향을 줘요."}</p>`; },
     r:`빠른 걸음을 더 빠르게 해도 거의 소용없어요. 느린 걸음을 고쳐야 전체가 빨라져요.`,
     hud:S=>[["걸음 1",+(1/KV[S.q1]).toFixed(2)+"초"],["걸음 2",+(1/KV[S.q2]).toFixed(2)+"초"],["모두",+(1/KV[S.q1]+1/KV[S.q2]).toFixed(2)+"초",1]],
     scene:S=>{ const t1=1/KV[S.q1], t2=1/KV[S.q2], u=7, [x,y]=ws(-20,0), a=part("bar","s1",x,y,{w:60,d:60,h:Math.max(4,t1*u),m:t1>=t2?"sun":"acc",grow:1}), b=part("bar","s2",x,y,{w:60,d:60,h:Math.max(4,t2*u),z:Math.max(4,t1*u),m:t2>t1?"sun":"acc",grow:1}), [rx,ry]=ws(120,0); return {B:[a,b],L:[{id:"l1",x:rx,y:ry,z:Math.max(4,t1*u)/2,dy:0,text:"걸음 1 "+(+t1.toFixed(2))+"초",tone:t1>=t2?"sun":"mute"},{id:"l2",x:rx,y:ry,z:Math.max(4,t1*u)+Math.max(4,t2*u)/2,dy:-34,text:"걸음 2 "+(+t2.toFixed(2))+"초",tone:t2>t1?"sun":"mute"},above(b,"모두 "+(+(t1+t2).toFixed(2))+"초",{tone:"ok"})],V:[[x,y,0]]}; }},
    {n:"걸음 합치기",k:"직접 해보기",h:"양쪽에 있는 같은 물질을 지워요",legend:"알려진 두 걸음 모형이에요.",
     b:`<p>두 걸음을 더하고 같은 물질을 <b>지워요</b>.</p>`,
     c:S=>{ const two=S.mg===1, L=two?[...M1[0].l,...M1[1].l]:M1[0].l, Rr=two?[...M1[0].r,...M1[1].r]:M1[0].r, cl=cnt(L), cr=cnt(Rr), names=[...new Set([...L,...Rr])]; return ctl(picks("더하는 걸음","mg",["걸음 1만","걸음 1 + 걸음 2"],S.mg))+table(["물질","왼쪽","오른쪽","남는 것"],names.map(n=>{ const c=Math.min(cl[n]||0,cr[n]||0), a=(cl[n]||0)-c, b=(cr[n]||0)-c; return [n,cl[n]||0,cr[n]||0,a?`왼쪽 ${a}`:b?`오른쪽 ${b}`:"지워져요"]; }))+`<p>${two?"남은 건 <b>NO₂ + CO → NO + CO₂</b>예요.":"아직 전체 식이 아니에요."}</p>`; },
     r:`지워진 NO₃는 중간 물질이에요.`,
     hud:S=>[["더한 걸음",S.mg?"2개":"1개"],["전체 식",S.mg?"NO₂ + CO → NO + CO₂":"2NO₂ → NO₃ + NO",1]],
     scene:S=>{ const two=S.mg===1, L=two?[...M1[0].l,...M1[1].l]:M1[0].l, Rr=two?[...M1[0].r,...M1[1].r]:M1[0].r, cl=cnt(L), cr=cnt(Rr), used={}, mk=(arr,side,u0)=>arr.map((s,i)=>{ const k=side+s; used[k]=(used[k]||0)+1; const gone=used[k]<=Math.min(cl[s]||0,cr[s]||0); const m=pd(side+i,u0+(i%2)*120,Math.floor(i/2)*100-50,0,50,24,gone&&two?"ghost":TONE[s]); return [m,above(m,s,{tone:gone&&two?"mute":"sun"})]; }), A=mk(L,"l",-230), Bq=mk(Rr,"r",110); return {B:[...A,...Bq].map(x=>x[0]),L:[...A,...Bq].map(x=>x[1]),W:[{p:[[...ws(-70,0),4],[...ws(40,0),4]],tone:"solid thick",arrow:1}]}; }},
    {n:"사라지는 물질",k:"직접 해보기",h:"중간 물질과 촉매는 어디가 다를까요?",legend:"과산화수소가 아이오딘화 이온(I⁻)으로 분해되는 알려진 두 걸음 모형이에요. 묽은 용액 기준이에요.",
     b:`<p>식에서 사라지는 물질이 둘이에요. 만들어진 뒤 쓰이면 <b>중간 물질</b>, 쓰인 뒤 다시 나오면 <b>촉매</b>예요.</p>`,
     c:S=>{ const sp=SP2[S.sq], r=role(sp); return ctl(picks("살펴볼 물질","sq",SP2,S.sq))+`<p><b>${sp}</b>는 ${r}예요. ${RD[r]}</p>`; },
     r:`전체 식은 2H₂O₂ → 2H₂O + O₂예요. I⁻와 IO⁻는 식에 한 번도 나오지 않아요.`,
     hud:S=>[["고른 물질",SP2[S.sq]],["역할",role(SP2[S.sq]),1]],
     scene:S=>{ const sel=SP2[S.sq], B=[], L=[], W=[]; M2.forEach((st,j)=>{ const v=j?70:-80; st.l.forEach((s,i)=>{ const m=mol("l"+j+i,s,-270+i*100,v,s===sel); B.push(m); L.push(above(m,s,{tone:s===sel?"sun":"mute"})); }); st.r.forEach((s,i)=>{ const m=mol("r"+j+i,s,-10+i*100,v,s===sel); B.push(m); L.push(above(m,s,{tone:s===sel?"sun":"mute"})); }); W.push({p:[[...ws(-130,v),4],[...ws(-60,v),4]],tone:"solid thick",arrow:1}); L.push({id:"g"+j,x:ws(-95,v)[0],y:ws(-95,v)[1],z:0,dy:34,text:j?"걸음 2":"걸음 1",tone:j?"ok":"bad"}); }); return {B,L,W}; }},
    {n:"걸음 추리기",k:"직접 해보기",h:"속도 식을 보고 느린 걸음을 맞혀요",legend:"A, B는 가상의 물질이에요.",
     b:`<p>느린 걸음의 속도 식은 <b>만나는 입자</b>와 같아요. 잰 속도 식으로 느린 걸음을 추리해요.</p>`,
     c:S=>{ const ok=S.gs===RIGHT[S.ob]; return ctl(picks("실험으로 잰 속도 식","ob",OBS,S.ob)+picks("느린 걸음은?","gs",GU,S.gs))+`<p>${ok?"맞아요. 느린 걸음의 입자가 속도 식과 같아요.":"속도 식의 물질과 느린 걸음이 달라요. 다시 골라요."}</p>`; },
     r:`여러 모형이 같은 속도 식을 낼 수도 있어요.`,
     hud:S=>[["잰 속도 식",OBS[S.ob]],["내 답",S.gs===RIGHT[S.ob]?"맞아요":"다시",1]],
     scene:S=>{ const ok=S.gs===RIGHT[S.ob], g=at("bar","gate",30,0,{w:28,d:110,h:80,m:ok?"green":"bad"}), ms=[["acc","sun"],["acc"],["acc","acc"]][S.gs], B=[g], L=[above(g,OBS[S.ob],{tone:ok?"ok":"bad"}),under(g,"느린 걸음",{tone:"mute"})]; ms.forEach((t,i)=>{ const m=pd("in"+i,-170-i*80,0,0,40,22,t); B.push(m); }); L.push(under(B[1],GU[S.gs],{tone:"mute"})); return {B,L,W:[{p:[[...ws(-100,0),6],[...ws(10,0),6]],tone:"solid",arrow:1}]}; }},
    {n:"연쇄 반응",k:"직접 해보기",h:"한 번 시작하면 줄줄이 이어져요",legend:"걸음마다 끝날 확률로 모의실험한 값이에요(시드 고정).",
     b:`<p>도미노는 하나만 밀어도 줄줄이 넘어가요. <b>연쇄 반응</b>도 시작 한 번에 같은 걸음이 이어지다가 끝나는 물질을 만나 멈춰요.</p>`,
     c:S=>{ const a=sim(PE[S.pe]); return ctl(picks("걸음마다 끝날 확률","pe",PE.map(p=>+(p*100).toFixed(1)+"%"),S.pe))+`<p>평균으로 <b>${num(a.avg)}번</b> 이어져요. 끝날 확률이 작을수록 길게 이어져요.</p>`; },
     r:`비닐 봉지를 만드는 플라스틱 합성처럼 작은 분자가 줄줄이 붙는 반응에 이 모형을 써요.`,
     hud:S=>[["끝날 확률",+(PE[S.pe]*100).toFixed(1)+"%"],["평균 이어진 수",num(sim(PE[S.pe]).avg)+"번",1]],
     scene:S=>{ const a=sim(PE[S.pe]), B=[], L=[]; a.ex.forEach((n,r)=>{ const v=(r-2)*50, c=Math.min(n,14); for(let i=0;i<c;i++) B.push(pd("c"+r+"_"+i,-250+i*30,v,0,16,10,i===0?"sun":i===13&&n>14?"acc thin":"acc")); L.push({id:"n"+r,x:ws(-250+c*30+30,v)[0],y:ws(-250+c*30+30,v)[1],z:0,dy:0,text:num(n)+"번",tone:"mute"}); }); L.push({id:"st",x:ws(-250,-135)[0],y:ws(-250,-135)[1],z:0,dy:0,text:"시작",tone:"sun"}); return {B,L,V:[[...ws(-280,-140),0],[...ws(240,140),0]]}; }}
  ];
  return {id:"mechanism",title:"여러 걸음으로 가는 반응",sub:"반응이 거쳐 가는 걸음과, 그중 가장 느린 걸음을 알아봐요.",legend:EX,key:"반응 메커니즘 단계 반응 중간 물질 속도 결정 단계 촉매 연쇄 반응",
    init:()=>({step:0,sg:0,tm:4,q1:1,q2:5,mg:0,sq:1,ob:0,gs:0,pe:1}),
    goals:[["걸음으로 쪼개기",0],["중간 물질",1],["가장 느린 걸음",2],["걸음 더해 전체 식 얻기",3],["중간 물질과 촉매 구별",4],["속도 식에서 걸음 추리",5],["연쇄 반응",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ HALFL 반으로 줄기까지 ═════════ */
const HALFL=(()=>{
  const {ws,at,bars,pd,SUP}=ART.react2Kit;
  const T12=10, KS=[.005,.01,.02,.05,.1,.2], HL=[["10분",10],["1시간",60],["6시간",360]], DR=[["2시간",2],["6시간",6],["12시간",12]];
  const FR=[.9,.75,.5,.25,.125,.0625,.03], AGE=f=>-Math.log2(f)*5730;
  const hm=m=>m<60?(+m.toFixed(1))+"분":(+(m/60).toFixed(1))+"시간";
  const fresh=(T,h)=>.5**(h/(12*2**((25-T)/10)));
  const steps=[
    {n:"줄어드는 곡선",k:"직접 해보기",h:"처음엔 빨리, 나중엔 천천히 줄어요",legend:"가상의 반응이에요. 10분마다 절반으로 줄어요.",
     b:`<p>비눗방울이 터질수록 남은 게 적어서 터지는 수도 줄어요. 재료가 줄면 반응도 느려져서 곡선이 휘어요.</p>`,
     c:S=>ctl(range("시간","t1",S.t1,0,60,5,S.t1+"분","0분","60분"))+`<p>${S.t1}분이 지났어요. 남은 양은 처음의 <b>${(100*.5**(S.t1/T12)).toFixed(0)}%</b>예요.</p>`,
     r:`같은 10분이라도 처음 10분에 줄어드는 양이 마지막 10분보다 훨씬 커요.`,
     hud:S=>[["지난 시간",S.t1+"분"],["남은 양",(100*.5**(S.t1/T12)).toFixed(0)+"%",1]],
     scene:S=>{ const f=.5**(S.t1/T12), fl=at("react2Flask","fl",-250,0,{m:"acc",lv:f,dots:[Math.round(f*20)]}), v=seq(7,i=>.5**(i)), B=bars(v,{u:70,sp:62,w:28,unit:150,tone:i=>S.t1>=i*10?"sun":"off",id:"h"}); return {B:[fl,...B],L:[under(fl,"남은 양 "+Math.round(f*100)+"%",{tone:"sun"}),above(B[0],"0분",{tone:"mute"}),above(B[6],"60분",{tone:"mute"})]}; }},
    {n:"반감기",k:"직접 해보기",h:"절반이 되는 데 걸리는 시간",legend:"k의 단위는 1/분이고 1차 반응이라고 보고 계산했어요.",
     b:`<p>양이 반으로 줄어드는 데 걸리는 시간이 <b>반감기</b>예요. 1차 반응에서는 <b>t½ = 0.693 ÷ k</b>예요.</p>`,
     c:S=>{ const k=KS[S.kk], t=Math.LN2/k; return ctl(range("속도 상수 k","kk",S.kk,0,5,1,k+" /분","작음","큼"))+`<p>0.693 ÷ ${k} = <b>${hm(t)}</b>. ${t>60?"천천히 줄어요.":"빠르게 줄어요."}</p>`; },
     r:`k가 크면 반감기가 짧아요. 반감기는 처음 양과 상관없이 늘 같다는 점이 1차 반응의 특징이에요.`,
     hud:S=>[["k",KS[S.kk]+" /분"],["반감기",hm(Math.LN2/KS[S.kk]),1]],
     scene:S=>{ const t=Math.LN2/KS[S.kk], a=at("react2Flask","fa",-230,0,{m:"acc",lv:1,dots:[20]}), b=at("react2Flask","fb",80,0,{m:"acc",lv:.5,dots:[10]}), c=at("clock","ck",-80,0,{t:Math.min(.99,t/150)}); return {B:[a,c,b],L:[under(a,"처음",{tone:"mute"}),under(c,hm(t),{tone:"sun"}),under(b,"절반",{tone:"mute"})],W:[{p:[[...ws(-160,0),4],[...ws(-110,0),4]],tone:"solid",arrow:1},{p:[[...ws(-45,0),4],[...ws(10,0),4]],tone:"solid",arrow:1}]}; }},
    {n:"여러 번",k:"직접 해보기",h:"반감기마다 또 절반씩",legend:EX,
     b:`<p>반감기가 한 번 지나면 절반, 두 번이면 4분의 1이에요. 세 번이면 8분의 1이라서 <b>남은 양 = 처음 × (1/2)<sup>n</sup></b>이에요.</p>`,
     c:S=>{ const n=S.nn, t=HL[S.hh][1]; return ctl(picks("반감기","hh",HL.map(h=>h[0]),S.hh)+range("지난 반감기 수","nn",n,0,8,1,n+"번","0번","8번"))+`<p>${hm(n*t)} 뒤에 처음의 (1/2)<sup>${n}</sup> = <b>${(100*.5**n).toFixed(1)}%</b>가 남아요. 5% 아래로 가려면 5번이 필요해요.</p>`; },
     r:`아무리 줄여도 이론상 0은 안 돼요. 그래도 몇 번 지나면 거의 없다고 봐도 돼요.`,
     hud:S=>[["지난 시간",hm(S.nn*HL[S.hh][1])],["남은 양",(100*.5**S.nn).toFixed(1)+"%",1]],
     scene:S=>{ const v=seq(9,i=>.5**i), B=bars(v,{sp:62,w:28,unit:150,tone:i=>i===S.nn?"sun":i<S.nn?"acc":"off",id:"n"}); return {B,L:[above(B[S.nn],S.nn+"번 · "+(100*.5**S.nn).toFixed(1)+"%",{tone:"sun"}),under(B[0],"처음",{tone:"mute"})]}; }},
    {n:"일정하게",k:"직접 해보기",h:"절반 법칙이 늘 맞는 건 아니에요",legend:"가상의 두 반응이에요. 일정하게 줄어드는 반응은 1분에 4단위씩 줄어요.",
     b:`<p>반응에 따라 줄어드는 방식이 달라요. 어떤 반응은 같은 양씩 <b>일정하게</b> 줄어서 반감기가 처음 양에 따라 달라져요.</p>`,
     c:S=>{ const hl=S.ty?S.c0/8:T12; return ctl(picks("반응","ty",["반감기가 일정","일정하게 줄어요"],S.ty)+range("처음 양","c0",S.c0,20,80,20,S.c0+" 단위","20","80"))+`<p>처음 양 ${S.c0}에서 반감기는 <b>${+hl.toFixed(1)}분</b>이에요. ${S.ty?"처음 양이 적을수록 반감기가 짧아요.":"처음 양이 달라도 늘 10분이에요."}</p>`; },
     r:`일정하게 줄어드는 반응은 재료가 아니라 다른 것(예: 촉매 표면)이 속도를 정할 때 나타나요.`,
     hud:S=>[["반감기",+(S.ty?S.c0/8:T12).toFixed(1)+"분",1],["처음 양",S.c0+" 단위"]],
     scene:S=>{ const v=seq(7,i=>{ const t=i*5; return S.ty?Math.max(0,S.c0-4*t):S.c0*.5**(t/T12); }), B=bars(v,{sp:62,w:28,unit:150/80,tone:i=>S.ty?"sun":"acc",id:"z"}); return {B,L:[above(B[0],"처음 "+S.c0,{tone:"mute"}),above(B[6],"30분 "+v[6].toFixed(0),{tone:"sun"}),under(B[3],"15분",{tone:"mute"})]}; }},
    {n:"약 성분",k:"직접 해보기",h:"약도 몸에서 반으로 줄어요",legend:"반감기 값은 설명을 위해 만든 가상의 값이에요. 실제 약마다 달라요.",
     b:`<p>먹은 약이 몸에서 빠져나가는 것도 반감기로 말해요. 몸속 움직임은 <b>drug 앱</b>에서 더 자세히 이어 가요.</p>`,
     c:S=>{ const t=DR[S.dh][1], f=.5**(S.hr/t); return ctl(picks("반감기","dh",DR.map(d=>d[0]),S.dh)+range("먹고 난 뒤","hr",S.hr,0,48,2,S.hr+"시간","0","48시간"))+`<p>${S.hr}시간 뒤 <b>${(f*100).toFixed(1)}%</b>가 남아요. 10% 아래로 가려면 반감기의 약 3.3배가 걸려요.</p>`; },
     r:`약은 먹는 시간과 양을 약사나 의사의 안내대로 지켜요. 이 계산은 개념을 보여 줄 뿐이에요.`,
     hud:S=>[["남은 양",(.5**(S.hr/DR[S.dh][1])*100).toFixed(1)+"%",1],["10% 이하까지","약 "+(DR[S.dh][1]*3.32).toFixed(0)+"시간"]],
     scene:S=>{ const t=DR[S.dh][1], v=seq(9,i=>.5**(i*6/t)), p=at("person","pr",-260,0,{h:70}), B=bars(v,{u:105,sp:56,w:26,unit:150,tone:i=>Math.abs(i*6-S.hr)<=3?"sun":"acc",id:"d"}); return {B:[p,...B],L:[under(p,"몸속의 약",{tone:"mute"}),above(B[0],"먹은 때",{tone:"mute"}),above(B[8],"48시간",{tone:"mute"}),under(B[Math.min(8,Math.round(S.hr/6))],S.hr+"시간",{tone:"sun"})]}; }},
    {n:"우유",k:"직접 해보기",h:"차가울수록 오래 신선해요",legend:"25 °C에서 신선도가 반이 되는 데 12시간, 10도 낮을 때마다 2배라고 가정한 값이에요.",
     b:`<p>우유가 상하는 것도 시간이 지날수록 줄어드는 신선도로 볼 수 있어요. 차가우면 <b>반감기가 길어져요</b>.</p>`,
     c:S=>{ const h12=12*2**((25-S.fr)/10), f=fresh(S.fr,S.fh); return ctl(range("보관 온도","fr",S.fr,0,30,5,S.fr+" °C","0 °C","30 °C")+range("지난 시간","fh",S.fh,0,96,6,S.fh+"시간","0","96시간"))+`<p>신선도 반감기는 <b>${+h12.toFixed(0)}시간</b>이에요. ${S.fh}시간 뒤 신선도는 <b>${(f*100).toFixed(0)}%</b>예요.</p>`; },
     r:`실제 우유는 날짜와 냄새와 맛을 함께 살펴요. 이 곡선은 개념을 보여 주는 값이에요.`,
     hud:S=>[["반감기",+(12*2**((25-S.fr)/10)).toFixed(0)+"시간"],["남은 신선도",(fresh(S.fr,S.fh)*100).toFixed(0)+"%",1]],
     scene:S=>{ const f=fresh(S.fr,S.fh), fr=at("react2Fridge","fg",-210,0,{text:S.fr+" °C"}), m=at("pack","mk",-60,0,{w:44,d:36,h:60,m:"white"}), [b]=bars([f],{u:120,sp:0,w:36,unit:150,tone:()=>f>.25?"green":"bad",id:"f"}); return {B:[fr,m,b],L:[under(fr,S.fr<=10?"냉장":"실온 쪽",{tone:"mute"}),under(m,"우유",{tone:"mute"}),above(b,"신선도 "+Math.round(f*100)+"%",{tone:f>.25?"ok":"bad"})]}; }},
    {n:"나이 알아내기",k:"직접 해보기",h:"남은 양으로 시간을 거꾸로 구해요",legend:"탄소-14의 반감기는 약 5,730년이에요. 남은 비율은 예시예요.",
     b:`<p>나무가 살아 있을 때 몸속에 있던 <b>탄소-14</b>는 죽은 뒤 반감기대로 줄어요. 남은 비율을 알면 나이를 거꾸로 셀 수 있어요.</p>`,
     c:S=>{ const f=FR[S.fn], a=AGE(f); return ctl(range("남은 탄소-14","fn",S.fn,0,6,1,+(f*100).toFixed(2)+"%","90%","3%"))+`<p>${+(f*100).toFixed(2)}%는 (1/2)<sup>${(-Math.log2(f)).toFixed(2)}</sup>이라서 반감기 ${(-Math.log2(f)).toFixed(2)}번이에요. 약 <b>${num(a)}년</b>이에요.</p>`; },
     r:`오래된 것일수록 남은 양이 아주 적어 오차가 커져요. 5만 년쯤이 한계로 알려져 있어요.`,
     hud:S=>[["남은 비율",+(FR[S.fn]*100).toFixed(2)+"%"],["나이","약 "+num(AGE(FR[S.fn]))+"년",1]],
     scene:S=>{ const f=FR[S.fn], w=at("pack","wd",-150,0,{w:70,d:50,h:46,m:"card"}), [a]=bars([f],{u:120,sp:0,w:36,unit:150,tone:()=>"sun",id:"c14"}); return {B:[w,a],L:[under(w,"오래된 나무 조각",{tone:"mute"}),above(a,"남은 탄소-14 "+(+(f*100).toFixed(1))+"%",{tone:"sun"}),under(a,"약 "+num(AGE(f))+"년",{tone:"mute"})]}; }}
  ];
  return {id:"halflife",title:"반으로 줄기까지",sub:"남은 양이 절반이 되는 시간으로 반응의 빠르기를 말해요.",legend:EX,key:"반감기 1차 반응 지수 감소 탄소 연대 약 우유 반응 시간",
    init:()=>({step:0,t1:20,kk:3,hh:0,nn:3,ty:0,c0:80,tt:0,dh:1,hr:12,fr:5,fh:24,fn:2}),
    goals:[["줄어드는 곡선",0],["반감기 계산",1],["여러 번의 반감기",2],["일정하게 줄어드는 반응",3],["약 성분의 반감기",4],["우유가 상하는 속도",5],["남은 양으로 나이 구하기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();
