/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const fix=(v,n=2)=>{ const r=Number(v.toFixed(n)); return (r===0?0:r).toString().replace("-","−"); };
const com=v=>Math.round(v).toLocaleString("en-US");
const says=t=>`<p>${t}</p>`, GAP=`<div style="height:9px"></div>`;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)), TAU=2*Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// 큰 수를 우리말로
function num(v){
  if(v<1) return fix(v,v<.01?4:2); if(v<1e4) return v<10?fix(v,1):com(v);
  for(const [u,t] of [[1e12,"조"],[1e8,"억"],[1e4,"만"]]) if(v>=u*.99995){ const x=v/u; return (x<10?fix(x,1):com(Number(x.toPrecision(2))))+t; }
}
const C_KMS=299792.458, LY=3.2616, H0=70;

/* ───── 화면과 나란한 판 ─────
   (u, v)는 화면의 오른쪽과 위쪽이에요. 엔진의 바닥 좌표로 되돌려 놓아서 원은 원으로, 직각은 직각으로 보여요. */
const at=(u,v,k=0)=>[u/(2*C)-v+k,-u/(2*C)-v+k,0];
const flat=(id,ps,tone="",z=0,t=5)=>prism(id,ps.map(([u,v])=>at(u,v,z).slice(0,2)),{axis:"z",z,t,tone});
const dot=(id,u,v,r,tone="",z=0,t=6)=>flat(id,circleP(r>30?48:24).map(([a,b])=>[u+2*r*a,v+2*r*b]),tone,z,t);
const rect=(id,u,v,w,h,tone="",z=0,t=5)=>flat(id,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],tone,z,t);
const ln=(ps,tone="solid",o={})=>({p:ps.map(([u,v])=>at(u,v)),tone,...o});
const pl=(id,u,v,text,o={})=>{ const [x,y]=at(u,v); return {id,x,y,z:0,dy:0,text,...o}; };
const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>at(...p));
const ringP=(R,r,a=0,b=TAU,n=60)=>[...seq(n+1,i=>[R,a+(b-a)*i/n]),...seq(n+1,i=>[r,b-(b-a)*i/n])].map(([q,t])=>[q*Math.cos(t),q*Math.sin(t)]);
const circle=(u,v,r,tone="mute",o={})=>ln(seq(61,i=>[u+r*Math.cos(i*TAU/60),v+r*Math.sin(i*TAU/60)]),tone,o);
const disc=(id,x,y,r,z=0,h=8,tone="")=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h,tone,...CYL});
const hoop=(r,tone="mute",z=2)=>({p:seq(73,i=>[r*Math.cos(i*TAU/72),r*Math.sin(i*TAU/72),z]),tone});

/* ═════════ 1. 별빛으로 거리 재기 ═════════ */
const L1=(()=>{
  const STAR=[["프록시마",.768],["시리우스",.379],["베가",.130]];
  const mag=P=>-2.43*(Math.log10(P)-1)-4.05, lum=P=>10**(.4*(4.83-mag(P)));
  // 세페이드의 밝기: 빠르게 밝아지고 천천히 어두워져요 (0~1)
  const pulse=t=>{ const f=((t%1)+1)%1; return f<.25?.5-.5*Math.cos(Math.PI*f/.25):.5+.5*Math.cos(Math.PI*(f-.25)/.75); };
  // 별의 크기: 가장 작아진 조금 뒤, 빠르게 부풀 때 가장 밝아요
  const swell=t=>31-5*Math.cos(TAU*(t-.15));
  const RUNG=[["레이더",-6,-3.8,"행성에 전파를 쏴서 돌아오는 시간을 재요. 지구와 태양 사이 거리를 정확히 알게 돼요."],["시차",.6,4,"지구 궤도의 크기를 자로 써서 가까운 별까지 재요."],["세페이드",3,8,"시차로 잰 세페이드를 기준 삼아 이웃 은하까지 재요."],["Ia형 초신성",7.3,10,"세페이드로 거리를 아는 은하의 초신성을 기준 삼아 아주 먼 은하까지 재요."]];
  const ly=e=>{ const v=10**e; return v<.01?`${num(v*63241)} 천문단위`:num(Number(v.toPrecision(2)))+"광년"; };
  const start=()=>({d:2,t:.2,s:1,k:2,P:10,day:2,far:4,e:3.5});
  const starU=d=>-60+(d-1)*20;
  return {id:"distance",title:"별빛으로 거리 재기",sub:"자를 댈 수 없는 별까지의 거리를 빛만 보고 알아내요.",legend:"각도와 크기는 알아보기 쉽게 크게 그렸어요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{year:(S,dt)=>{ S.t=(S.t+dt*.25)%1; },beat:(S,dt)=>{ S.day=(S.day+dt*7)%60; }},
    goals:[["연주 시차로 거리 구하기",1],["거리와 밝기의 관계",2],["세페이드와 표준 촛불",4],["거리 사다리",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["시차","1/"+fix(S.d,1)+" = "+fix(1/S.d,3)+"초각",1],["거리",fix(S.d,1)+" 파섹"]]; if(s===1) return [["시차",STAR[S.s][1]+"초각"],["거리",fix(LY/STAR[S.s][1],1)+"광년",1]]; if(s===2){ const k=Math.round(S.k); return [["거리",k+"배"],["칸 하나의 밝기","1/"+k*k,1]]; }
      if(s===3) return [["주기",fix(S.P,0)+"일"],["실제 밝기","태양의 약 "+num(lum(S.P))+"배",1]]; if(s===4) return [["보이는 밝기","1/"+fix(S.far,0)],["거리",fix(Math.sqrt(S.far),1)+"배",1]]; return [["재려는 거리","약 "+ly(S.e)],["쓸 수 있는 방법",RUNG.filter(r=>S.e>=r[1]&&S.e<=r[2]).map(r=>r[0]).join(", ")||"–",1]]; },
    steps:[
      {n:"시차",k:"직접 해보기",h:"지구가 움직이면 별도 움직여 보여요",
       b:`<p>한쪽 눈씩 번갈아 감으면 손가락이 왔다 갔다 해 보이죠. 지구가 태양 둘레를 돌 때도 가까운 별이 움직여 보여요. 반년 사이에 가장 크게 움직인 각도의 절반이 <b>연주 시차</b>예요.</p>`,
       c:S=>ctl(range("별까지의 거리","d",S.d,1,10,.5,fix(S.d,1)+" 파섹","가까움","멂")+GAP+playBtn("year","1년 보내기",16))+says("거리(파섹) = 1 ÷ 시차(초각). 멀수록 덜 움직여요."),
       scene:S=>{ const a=S.t*TAU, sx=-190, R=46, ex=sx+R*Math.cos(a), ey=R*Math.sin(a), u=starU(S.d), bg=235, hit=(x,y)=>y*(1-(bg-x)/(u-x)), v=hit(ex,ey), top=hit(sx,R);
         return {B:[dot("sun",sx,0,14,"sun"),dot("earth",ex,ey,8,"acc"),dot("star",u,0,11,"sun",8),dot("see",bg,v,8,"acc",8),...[-160,-112,-64,-20,30,78,126,168].map((y,i)=>dot("bg"+i,bg+(i%3)*9-4,y,4,"dark"))],W:[circle(sx,0,R),ln([[ex,ey],[bg,v]],"acc"),ln([[sx,R],[bg,top]],""),ln([[sx,-R],[bg,-top]],"")],
           L:[pl("l1",sx,-74,"지구 궤도",{tone:"mute"}),pl("l2",u,34,"가까운 별"),pl("l3",bg-10,-200,"먼 별들",{tone:"mute"})],V:box(-240,-200,250,180)}; }},
      {n:"1 나누기 시차",k:"직접 해보기",h:"태양 다음으로 가까워도 4광년",
       b:`<p>시차가 1초각인 거리를 <b>1파섹</b>이라고 하고, 약 3.26광년이에요. 1초각은 1도의 3,600분의 1로, 100원 동전을 약 5 km 밖에서 본 크기예요.</p>`,
       c:S=>{ const p=STAR[S.s][1]; return ctl(picks("별 고르기","s",STAR.map(s=>s[0]),S.s))+says(`1 ÷ ${p} = ${fix(1/p)} 파섹<br>${fix(1/p)} × 3.26 = 약 <b>${fix(LY/p,1)}광년</b>`); },
       r:`가이아 우주 망원경은 이보다 수천 배 작은 각도까지 재서 10억 개가 넘는 별의 시차를 구했어요.`,
       legend:"태양에서 세 별까지의 거리는 실제 비율이에요. 방향과 크기는 아니에요.",
       scene:S=>{ const Z=STAR.map(([n,p],i)=>{ const a=[.95,.12,-.22][i]; return [-200+50/p*Math.cos(a),50/p*Math.sin(a)]; }); return {B:[dot("sun",-200,0,16,"sun"),...STAR.map(([n,p],i)=>dot("s"+i,...Z[i],i===S.s?14:10,i===S.s?"sun":"",6))],W:STAR.map(([n,p],i)=>ln([[-200,0],Z[i]],i===S.s?"acc":"mute")),L:[pl("ls",-200,-40,"태양",{tone:"mute"}),...STAR.map(([n,p],i)=>pl("l"+i,Z[i][0],Z[i][1]+34,n,{tone:i===S.s?"sun":"mute"}))],V:box(-230,-120,230,130)}; }},
      {n:"거리 제곱",k:"직접 해보기",h:"2배 멀면 4분의 1로 어두워요",
       b:`<p>같은 빛이 멀리 갈수록 더 넓게 퍼져요. 거리가 2배면 넓이는 4배, 3배면 9배라서 한 칸에 닿는 빛은 <b>거리의 제곱</b>만큼 줄어요.</p>`,
       c:S=>{ const k=Math.round(S.k); return ctl(range("등불에서 판까지","k",S.k,1,4,1,k+"배","1배","4배"))+says(`${k} × ${k} = ${k*k}칸에 나눠 닿으니 한 칸은 <b>1/${k*k}</b>이에요.`); },
       legend:"점선 네 개 안에 든 빛의 양은 늘 같아요.",
       scene:S=>{ const k=Math.round(S.k), g=34, x=190-k*92, z0=75, B=[], o=[190,0,z0]; seq(k,i=>seq(k,j=>B.push({id:`c${i}_${j}`,x:x-8,y:(j-k/2)*g+2,z:z0+(i-k/2)*g+2,w:8,d:g-4,h:g-4,tone:["sun","","acc","dark"][k-1]+" thin"})));
         B.push(disc("lamp",190,0,9,0,z0-10,"dark"),disc("bulb",190,0,15,z0-10,22,"sun")); const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x,a*k*g/2,z0+b*k*g/2]); return {B,W:c.map(p=>({p:[o,p],over:1})),L:[{id:"lb",x,y:0,z:z0+k*g/2,dy:-28,text:`한 칸 1/${k*k}`}],V:[[-190,0,160],[210,0,0],[-180,90,0],[190,20,120]]}; }},
      {n:"깜빡이는 별",k:"직접 해보기",h:"느리게 깜빡일수록 더 밝아요",
       b:`<p><b>세페이드 변광성</b>은 부풀었다 줄었다 하며 밝기가 되풀이해서 변해요. 주기가 길수록 실제로 더 밝아요. 깜빡이는 시간을 재면 진짜 밝기를 어림할 수 있어요.</p>`,
       c:S=>ctl(range("깜빡이는 주기","P",S.P,3,50,1,fix(S.P,0)+"일","3일","50일")+GAP+playBtn("beat","시간 보내기",16))+says(`주기 ${fix(S.P,0)}일이면 태양의 약 <b>${num(lum(S.P))}배</b>로 빛나요.`),
       r:`이 관계는 헨리에타 스완 레빗이 1900년대 초에 소마젤란은하에서 찾았어요. 별이 가장 클 때와 가장 밝을 때는 조금 달라요.`,
       legend:"가로는 60일, 세로는 눈에 보이는 빛의 밝기예요. 고전 세페이드의 관측 식을 썼어요.",
       scene:S=>{ const U=t=>-110+t/60*340, hh=40+Math.log10(lum(S.P)/500)*70; const V=t=>-80+hh*(.45+.55*pulse(t/S.P)); return {B:[dot("star",-185,0,swell(S.day/S.P),"sun"),dot("now",U(S.day),V(S.day),8,"sun",8)],W:[ln([[-110,-90],[240,-90]],"solid",{arrow:1}),ln([[-110,-90],[-110,110]],"solid",{arrow:1}),ln(seq(241,i=>{ const t=i/4; return [U(t),V(t)]; }),"acc")],L:[pl("lx",215,-116,"60일",{tone:"mute"}),pl("ly",-110,132,"밝기",{tone:"mute"}),pl("ls",-185,-58,"세페이드")],V:box(-230,-125,250,140)}; }},
      {n:"표준 촛불",k:"직접 해보기",h:"진짜 밝기를 알면 거리가 나와요",
       b:`<p>종류와 주기가 같은 세페이드 둘은 진짜 밝기도 거의 같아요. 먼지에 가린 몫을 빼고도 하나가 더 어둡다면 그만큼 먼 거예요. 이렇게 밝기를 아는 천체를 <b>표준 촛불</b>이라고 해요.</p>`,
       c:S=>ctl(range("먼 별의 밝기","far",S.far,1,36,1,"1/"+fix(S.far,0),"같음","1/36"))+says(`어둡게 보일수록 멀어요. 밝기가 1/${fix(S.far,0)}이면<br>거리는 √${fix(S.far,0)} = <b>${fix(Math.sqrt(S.far),1)}배</b>예요.`),
       legend:"오른쪽 원의 넓이가 눈에 보이는 밝기예요.",
       scene:S=>{ const k=Math.sqrt(S.far), U=q=>-215+q*52, r=34; return {B:[dot("eye",-215,0,12,"dark"),dot("n",U(1),62,12,"sun"),dot("f",U(k),-62,12,"sun"),dot("an",185,62,r,"sun"),dot("af",185,-62,Math.max(2,r/k),"sun")],W:[ln([[-215,0],[U(1),62]],"solid"),ln([[-215,0],[U(k),-62]],"acc")],L:[pl("le",-215,-34,"나",{tone:"mute"}),pl("l1",U(1),96,"가까운 별 1배"),pl("l2",Math.max(-150,U(k)),-96,`먼 별 ${fix(k,1)}배`),pl("l3",185,118,"보이는 밝기",{tone:"mute"})],V:box(-240,-125,240,135)}; }},
      {n:"거리 사다리",k:"직접 해보기",h:"가까운 자로 먼 자를 맞춰요",
       b:`<p>한 가지 방법으로 우주 전체를 잴 수는 없어요. 겹치는 구간에서 앞 방법으로 다음 방법을 맞추며 올라가요. 이것을 <b>거리 사다리</b>라고 해요.</p>`,
       c:S=>{ const r=RUNG.filter(q=>S.e>=q[1]&&S.e<=q[2]).at(-1); return ctl(range("재려는 거리","e",S.e,-6,10,.5,ly(S.e),"행성","먼 은하"))+says(r?r[3]:"이 사이에는 별이 거의 없어요. 태양 다음으로 가까운 별도 4광년이 넘어요."); },
       legend:"오른쪽으로 한 칸마다 100배 멀어져요. 구간은 대략이에요.",
       scene:S=>{ const U=e=>-120+(e+6)*21, B=[], W=seq(9,i=>ln([[U(-6+i*2),-120],[U(-6+i*2),110]],"mute")), L=[]; RUNG.forEach(([n,a,b],i)=>{ const v=-105+i*55, on=S.e>=a&&S.e<=b; B.push(rect("r"+i,U(a),v,U(b)-U(a),26,on?"sun":"acc",0,8)); L.push(pl("l"+i,-190,v+13,n,{tone:on?"sun":"mute"})); }); W.push(ln([[U(S.e),-128],[U(S.e),118]],"bad",{over:1})); L.push(pl("le",clamp(U(S.e),-80,190),140,"약 "+ly(S.e))); return {B,W,L,V:box(-240,-130,240,150)}; }}
    ]};
})();

/* ═════════ 2. 멀어지는 은하 ═════════ */
const L2=(()=>{
  const LINES=[["수소",656.3],["",486.1],["",434.0]], U=nm=>-230+(nm-380)/(900-380)*460;
  const DATA=[[40,3500],[75,4300],[110,9000],[150,9500],[185,14400],[230,14900],[270,20400],[310,20500],[350,26100],[385,25700]];
  const GRID=seq(15,i=>[(i%5-2)*62,(Math.floor(i/5)-1)*62]), HOME=[7,5,14], HN=["가운데","왼쪽","오른쪽 위"];
  const BAL=[20,62,100,150,205,250,310].map(d=>d*Math.PI/180);
  const start=()=>({z:.1,d:100,a:1.5,h:0,ae:.5,H:70});
  const eok=mpc=>fix(mpc*LY/100,1)+"억 광년";
  return {id:"expand",title:"멀어지는 은하",sub:"은하의 빛이 늘어난 정도에서 우주가 커지고 있다는 걸 읽어 내요.",legend:"허블 상수는 70 km/s/Mpc로 놓고 계산했어요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["적색편이 읽기",0],["허블-르메트르 법칙",1],["중심이 없는 팽창",3],["빛이 늘어나는 이유",4],["우주의 나이 어림하기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["적색편이 z",fix(S.z)],["수소의 빨간 선",fix(656.3*(1+S.z),0)+" nm",1]]; if(s===1) return [["거리",fix(S.d,0)+" Mpc"],["멀어지는 속도",com(H0*S.d)+" km/s",1]]; if(s===2) return [["우리 은하",HN[S.h]],["은하 사이",fix(S.a)+"배",1]]; if(s===3) return [["풍선 크기",fix(S.a)+"배"],["두 은하 사이",fix(100*S.a,0)+" Mpc",1]];
      if(s===4) return [["빛이 떠날 때 크기","지금의 "+fix(S.ae)+"배"],["z",fix(1/S.ae-1),1]]; return [["허블 상수",fix(S.H,0)],["되감은 시간",fix(9778/S.H,0)+"억 년",1]]; },
    steps:[
      {n:"늘어난 빛",k:"직접 해보기",h:"빛의 줄무늬가 붉은 쪽으로 밀려요",
       b:`<p>별빛을 무지개로 펼치면 원소마다 정해진 자리에 검은 줄이 있어요. 먼 은하에서는 이 줄이 모두 긴 파장 쪽으로 밀려 있어요. 이것이 <b>적색편이</b>예요.</p>`,
       c:S=>ctl(range("적색편이 z","z",S.z,0,.3,.01,fix(S.z),"0","0.3"))+says(`656.3 nm × (1 + ${fix(S.z)}) = <b>${fix(656.3*(1+S.z),0)} nm</b><br>세 줄 모두 같은 배율로 늘어나요.`),
       legend:"위는 실험실, 아래는 은하의 수소 줄무늬예요. 눈에 보이는 빛은 약 400~700 nm예요.",
       scene:S=>{ const B=[rect("lab",-236,30,472,44,"",0,6),rect("gal",-236,-74,472,44,"",0,6)], W=[], L=[pl("l1",-190,100,"실험실",{tone:"mute"}),pl("l2",-190,-100,"먼 은하",{tone:"mute"})]; LINES.forEach(([n,w],i)=>{ const a=U(w), b=U(w*(1+S.z)); B.push(rect("a"+i,a-3,30,6,44,"dark thin",8,4),rect("b"+i,b-3,-74,6,44,(i?"dark":"bad")+" thin",8,4)); W.push(ln([[a,28],[b,-26]],i?"mute":"bad")); });
         W.push(ln([[-120,-128],[220,-128]],"solid",{arrow:1})); L.push(pl("l3",60,-150,"파장이 길어지는 쪽",{tone:"mute"}),pl("l4",U(656.3),100,"656 nm"),pl("l5",clamp(U(656.3*(1+S.z)),60,190),-100,fix(656.3*(1+S.z),0)+" nm",{tone:"sun"})); return tidy({B,W,L,V:box(-240,-165,240,120)}); }},
      {n:"거리와 속도",k:"직접 해보기",h:"2배 멀면 2배 빨리 멀어져요",
       b:`<p>은하까지의 거리와 멀어지는 속도를 견주면 점들이 곧은 줄에 놓여요. 1 Mpc(약 326만 광년) 멀어질 때마다 초속 약 70 km씩 빨라져요. <b>허블-르메트르 법칙</b>이에요.</p>`,
       c:S=>ctl(range("거리","d",S.d,10,400,10,fix(S.d,0)+" Mpc","10","400"))+says(`70 × ${fix(S.d,0)} = <b>${com(H0*S.d)} km/s</b><br>약 ${eok(S.d)} 떨어진 은하예요. z는 약 ${fix(H0*S.d/C_KMS,3)}이에요.`),
       legend:"흩어진 점은 만든 예시예요. 아주 먼 곳에서는 식이 더 복잡해져요.",
       scene:S=>{ const X=d=>-190+d, Y=v=>-110+v/28000*220; return {B:[...DATA.map(([d,v],i)=>dot("p"+i,X(d),Y(v),6,"")),dot("me",X(S.d),Y(H0*S.d),11,"sun",8)],W:[ln([[-190,-110],[235,-110]],"solid",{arrow:1}),ln([[-190,-110],[-190,130]],"solid",{arrow:1}),ln([[-190,-110],[X(400),Y(28000)]],"acc"),ln([[X(S.d),-110],[X(S.d),Y(H0*S.d)],[-190,Y(H0*S.d)]],"")],L:[pl("lx",190,-138,"거리",{tone:"mute"}),pl("ly",-190,152,"속도",{tone:"mute"})],V:box(-225,-150,245,160)}; }},
      {n:"모두가 중심",k:"직접 해보기",h:"어느 은하에서 봐도 똑같아요",
       b:`<p>모두가 우리에게서 멀어진다면 우리가 중심일까요? 다른 은하로 옮겨 가 보세요. 거기서도 먼 은하들은 <b>모두 멀어지는</b> 것처럼 보여요. 가까운 은하끼리는 중력으로 다가오기도 해요.</p>`,
       c:S=>ctl(picks("내가 사는 은하","h",HN,S.h)+GAP+range("은하 사이","a",S.a,1,2,.05,fix(S.a)+"배","처음","2배"))+says("먼 은하일수록 화살표가 길어요. 같은 시간에 더 많이 멀어졌다는 뜻이에요."),
       legend:"내가 사는 은하를 한자리에 고정했어요. 흰 점은 처음 자리예요.",
       scene:S=>{ const o=GRID[HOME[S.h]], k=.95, [mu,mv]=[[0,0],[-236,0],[236,118]][S.h], B=[], W=[]; GRID.forEach(([u,v],i)=>{ const d=[(u-o[0])*k,(v-o[1])*k], p=[mu+d[0],mv+d[1]], q=[mu+d[0]*S.a,mv+d[1]*S.a], me=i===HOME[S.h]; B.push(dot("g"+i,q[0],q[1],me?12:8,me?"sun":"acc",6)); if(!me&&S.a>1.02){ B.push(dot("o"+i,p[0],p[1],4,"",0,3)); const l=Math.hypot(q[0]-p[0],q[1]-p[1]), s=Math.max(0,l-10)/l; if(l>14) W.push(ln([p,[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]],"solid",{arrow:1,over:1})); } }); return {B,W,L:[pl("me",mu,mv+(S.h===2?36:-34),"나",{tone:"sun"})],V:box(-260,-140,260,165)}; }},
      {n:"풍선 겉면",k:"직접 해보기",h:"공간이 늘어나서 멀어져요",
       b:`<p>풍선 겉에 붙인 동전들은 기어가지 않아도 서로 멀어져요. 겉면에는 중심도 끝도 없어요. 우주도 은하가 날아가는 게 아니라 <b>사이의 공간</b>이 늘어나요.</p>`,
       c:S=>ctl(range("풍선 크기","a",S.a,1,2,.05,fix(S.a)+"배","1배","2배"))+says(`동전 크기는 그대로예요. 은하도 중력으로 묶여 있어서 함께 커지지 않아요.`),
       r:`비유에는 한계가 있어요. 우주는 겉면만 있는 게 아니라 3차원이고, 풍선 안쪽이나 바깥에 해당하는 곳이 따로 있다는 뜻도 아니에요.`,
       legend:"둥근 선만 우주라고 생각해 주세요.",
       scene:S=>{ const R=68*S.a, B=[flat("bal",ringP(R+3,R-3),"",0,4),...BAL.map((t,i)=>dot("g"+i,R*Math.cos(t),R*Math.sin(t),11,i<2?"sun":"acc",8))], m=(BAL[0]+BAL[1])/2; return {B,W:[circle(0,0,68,""),ln(seq(13,i=>{ const t=BAL[0]+(BAL[1]-BAL[0])*i/12; return [(R+20)*Math.cos(t),(R+20)*Math.sin(t)]; }),"sun")],L:[pl("ld",(R+74)*Math.cos(m),(R+40)*Math.sin(m),fix(100*S.a,0)+" Mpc",{tone:"sun"})],V:box(-240,-160,240,170)}; }},
      {n:"길어진 파도",k:"직접 해보기",h:"빛의 파도도 함께 늘어나요",
       b:`<p>빛이 오는 동안 우주가 2배로 커졌다면 파장도 2배가 돼요. 그래서 적색편이를 재면 빛이 떠날 때 <b>우주가 얼마나 작았는지</b> 알 수 있어요.</p>`,
       c:S=>ctl(range("빛이 떠날 때 우주의 크기","ae",S.ae,.1,1,.05,fix(S.ae)+"배","지금의 0.1배","지금"))+says(`1 + z = 1 ÷ ${fix(S.ae)} = <b>${fix(1/S.ae)}</b><br>파장 120 nm의 빛이 ${fix(120/S.ae,0)} nm로 도착해요.`),
       legend:"위는 떠날 때, 아래는 도착했을 때의 파도예요. 길이의 비율은 실제 계산이에요.",
       scene:S=>{ const w=(v,l)=>ln(seq(301,i=>{ const u=-225+i*1.5; return [u,v+26*Math.sin((u+225)/l*TAU)]; }),v>0?"acc":"bad"), l1=90*S.ae; return {B:[rect("m1",-225,28,Math.max(2,l1),7,"acc"),rect("m2",-225,-112,90,7,"bad")],W:[w(75,l1),w(-65,90)],L:[pl("l1",-150,126,"떠날 때",{tone:"mute"}),pl("l2",-150,-138,"도착할 때",{tone:"mute"})],V:box(-240,-150,240,140)}; }},
      {n:"되감기",k:"직접 해보기",h:"거꾸로 감으면 나이가 나와요",
       b:`<p>지금 속도로 계속 멀어졌다고 치고 되감으면, 모든 은하가 한데 모이는 때가 나와요. 이 시간은 <b>1 ÷ 허블 상수</b>예요. 거리가 달라도 답은 같아요.</p>`,
       c:S=>ctl(range("허블 상수 (km/s/Mpc)","H",S.H,60,80,1,fix(S.H,0),"60","80"))+says(`9,778 ÷ ${fix(S.H,0)} = 약 <b>${fix(9778/S.H,0)}억 년</b><br>속도 변화까지 넣어 계산한 우주의 나이는 약 138억 년이에요.`),
       r:`허블 상수는 재는 방법에 따라 67쯤과 73쯤으로 갈려요. 왜 다른지는 아직 몰라요.`,
       legend:"가로는 지난 시간, 세로는 은하까지의 거리예요.",
       scene:S=>{ const X=t=>210-t*2.4, a=9778/S.H, B=[...[40,85,130].map((h,i)=>dot("g"+i,210,-90+h*1.3,9,"acc",6)),dot("z",X(a),-90,10,"sun",6)]; return {B,W:[ln([[230,-90],[-215,-90]],"solid",{arrow:1}),...[40,85,130].map(h=>ln([[210,-90+h*1.3],[X(a),-90]],"acc")),ln([[X(138),-100],[X(138),70]],"")],L:[pl("l0",205,-118,"지금",{tone:"mute"}),pl("l1",X(a),-120,fix(a,0)+"억 년 전",{tone:"sun"}),pl("l2",X(138),92,"138억 년",{tone:"mute"})],V:box(-225,-135,240,110)}; }}
    ]};
})();

/* ═════════ 3. 아주 뜨거웠던 처음 ═════════ */
const L3=(()=>{
  const T0=2.725;
  // 시간(초)과 온도(K)의 로그 표. 사이는 곧은 줄로 이어요.
  const TT=[[-2,11],[0,10],[2.26,8.996],[12.2,3.967],[13.08,3.47],[17.64,Math.log10(T0)]];
  const END=17.5; // 슬라이더 끝은 지금이에요
  const temp=e=>{ if(e>END) return T0; for(let i=1;i<TT.length;i++) if(e<=TT[i][0]){ const [a,p]=TT[i-1],[b,q]=TT[i]; return 10**(p+(q-p)*(e-a)/(b-a)); } return T0; };
  const when=e=>{ if(e>END) return "138억년"; const s=10**e; return s<60?fix(s,s<1?2:0)+"초":s<3600?fix(s/60,0)+"분":s<86400?fix(s/3600,0)+"시간":s<3.15e7?fix(s/86400,0)+"일":num(s/3.156e7)+"년"; };
  const ERA=[[2.1,"양성자와 중성자가 뜨거운 빛 속에 섞여 있어요."],[3.2,"식으면서 가벼운 원자핵이 만들어져요."],[13.0,"원자핵과 전자가 따로 떠다녀요. 빛이 자꾸 부딪혀요."],[15.2,"전자가 원자핵에 붙어 원자가 됐어요. 빛이 곧게 나아가요."],[18,"중력으로 가스가 모여 별과 은하가 생겼어요."]];
  const era=e=>ERA.findIndex(r=>e<=r[0]);
  // 사하 식: 온도 T에서 전자가 떨어져 있는 비율
  const ion=T=>{ const n=.00941*T**3, s=2.4146e21*T**1.5/n*Math.exp(-157821/T); return s>1e6?1:(2*s)/(s+Math.sqrt(s*s+4*s)); };
  const NEU=[2,4,8], EVT=[["태양과 지구",46e8],["가장 오래된 생명 흔적",35e8],["공룡의 멸종",66e6],["우리 종의 등장",3e5]], AGE=138e8, MD=[31,28,31,30,31,30,31,31,30,31,30,31];
  const date=y=>{ let d=(1-y/AGE)*365, m=0; while(m<11&&d>=MD[m]){ d-=MD[m]; m++; } const h=(d%1)*24, mi=Math.floor((h%1)*60); return {m,d:Math.floor(d)+1,t:`${h>=12?"오후":"오전"} ${Math.floor(h)%12||12}시 ${mi}분`}; };
  const day=y=>{ const q=date(y); return `${q.m+1}월 ${q.d}일`+(y<1e6?" "+q.t:""); };
  const PT=seq(20,i=>[-205+(i%7)*68+(Math.floor(i/7)%2)*26,82-Math.floor(i/7)*78+((i*37)%5)*6-12]);
  const start=()=>({a:.5,e:0,n:0,T:4500,x:.5,v:0});
  const grow=x=>Number((1100**x).toPrecision(3)), times=x=>grow(x)<100?fix(grow(x)):com(grow(x)); // 화면에 적는 배율 그대로 계산해요
  return {id:"bang",title:"아주 뜨거웠던 처음",sub:"우주를 되감아 뜨겁고 빽빽했던 때의 흔적을 찾아요.",legend:"알갱이의 개수와 크기는 줄여 그렸어요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["작을수록 뜨거웠던 우주",0],["처음 몇 분의 헬륨",2],["안개가 걷힌 38만 년",3],["2.7 K의 우주 배경 복사",4],["138억 년을 한 해로",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["우주의 크기","지금의 "+fix(S.a)+"배"],["빛의 온도",fix(T0/S.a,1)+" K",1]]; if(s===1) return [["지난 시간","약 "+when(S.e)],["온도","약 "+num(temp(S.e))+" K",1]]; if(s===2){ const n=NEU[S.n]; return [["중성자",n+" / 16"],["헬륨의 무게 비율",fix(2*n/16*100,0)+"%",1]]; }
      if(s===3) return [["온도",com(S.T)+" K"],["떨어져 있는 전자",fix(ion(S.T)*100,0)+"%",1]]; if(s===4) return [["늘어난 배율",times(S.x)+"배"],["빛의 온도",fix(3000/grow(S.x),1)+" K",1]]; return [["실제로는","약 "+num(EVT[S.v][1])+" 년 전"],["달력에서는",day(EVT[S.v][1]),1]]; },
    steps:[
      {n:"되감기",k:"직접 해보기",h:"작았던 우주는 더 뜨거웠어요",
       b:`<p>옛날 우주는 더 빽빽했고, 빛도 눌려서 파장이 짧았어요. 뜨거운 물체일수록 짧은 파장의 빛을 많이 내요. 그래서 크기가 <b>반이면 온도는 2배</b>예요.</p>`,
       c:S=>ctl(range("우주의 크기","a",S.a,.1,1,.05,"지금의 "+fix(S.a)+"배","0.1배","지금"))+says(`2.725 K ÷ ${fix(S.a)} = <b>${fix(T0/S.a,1)} K</b>`),
       r:`K(켈빈)는 가장 낮은 온도를 0으로 놓은 눈금이에요. 0 K은 섭씨 −273.15도예요.`,
       legend:"같은 은하들이 든 공간 한 조각이에요. 모든 곳이 함께 줄어들어요.",
       scene:S=>{ const q=130*S.a; return {B:PT.map(([u,v],i)=>dot("g"+i,u*S.a*.5,v*S.a*1.05,6,i%4?"acc":"sun",4)),W:[ln([[-q,-q],[q,-q],[q,q],[-q,q],[-q,-q]],"solid"),ln([[-130,-130],[130,-130],[130,130],[-130,130],[-130,-130]],"")],L:[pl("lt",175,0,fix(T0/S.a,1)+" K",{tone:"sun"})],V:box(-200,-140,210,140)}; }},
      {n:"시간과 온도",k:"직접 해보기",h:"1초 만에 100억 도로 식었어요",
       b:`<p>이렇게 뜨겁고 빽빽한 상태에서 팽창을 시작했다는 설명이 <b>빅뱅</b>이에요. 어느 한 점에서 터진 폭발이 아니라, 공간 전체가 함께 커지며 식은 거예요.</p>`,
       c:S=>ctl(range("지난 시간","e",S.e,-2,17.6,.2,"약 "+when(S.e),"0.01초","지금"))+says(ERA[era(S.e)][1]),
       r:`아주 첫 순간에 무슨 일이 있었는지는 아직 몰라요.`,
       legend:"왼쪽 온도 기둥은 한 눈금마다 10배예요. 값은 대략이에요.",
       scene:S=>{ const k=era(S.e), B=[], lt=Math.log10(temp(S.e)), hot=seq(12,i=>ln([[-222,-120+i*20],[-214,-120+i*20]],"solid")); B.push(rect("th",-206,-120,26,Math.max(4,lt*20),lt>8?"bad":lt>3?"sun":"acc",0,8));
         PT.forEach(([u,v],i)=>{ const x=30+u*.82, y=v*1.15; if(k===0) B.push(dot("p"+i,x,y,8,i%8===3?"dark":"acc")); else if(k===1) B.push(dot("p"+i,x,y,i%6===0?12:8,i%6===0?"sun":"acc")); else if(k===2) B.push(dot("p"+i,x,y,8,i%6===0?"sun":"acc"),dot("e"+i,x+20,y+(i%2?13:-13),4,"dark",4,4)); else if(k===3) B.push(dot("p"+i,x,y,13,"",0,4),dot("c"+i,x,y,5,"acc",8,4)); else if(i%3===0){ const r=i===9?24:15; B.push(dot("p"+i,x*.9+6,y*.9,r,"sun"),dot("c"+i,x*.9+6,y*.9,r*.4,"",10,4)); } });
         return {B,W:hot,L:[pl("lt",-193,-120+lt*20+26,num(temp(S.e))+" K",{tone:"sun"})],V:box(-245,-135,240,140)}; }},
      {n:"처음 몇 분",k:"직접 해보기",h:"헬륨은 처음 몇 분에 생겼어요",
       b:`<p>그때 중성자와 양성자는 약 <b>1 대 7</b>이었어요. 중성자는 거의 모두 양성자와 둘씩 뭉쳐 헬륨이 됐어요. 남은 양성자는 수소예요.</p>`,
       c:S=>{ const n=NEU[S.n]; return ctl(picks("알갱이 16개 중 중성자","n",["2개 (실제)","4개","8개"],S.n))+says(`헬륨 하나에 중성자 2개와 양성자 2개가 들어가요.<br>헬륨 ${n/2}개 × 4 ÷ 16 = <b>${fix(2*n/16*100,0)}%</b>`)+says(S.n?"실제 우주와 달라요.":"우주의 오래된 가스를 재도 무게의 약 4분의 1이 헬륨이에요."); },
       legend:"어두운 것이 중성자, 색이 있는 것이 양성자예요.",
       scene:S=>{ const n=NEU[S.n], he=n/2, B=[], L=[]; let p=0, q=0; seq(he,h=>{ const x=-150+(h%4)*105, y=-120; seq(4,i=>{ const neu=i===1||i===2; B.push(disc(neu?"n"+q++:"p"+p++,x+(i%2)*36,y+(i>>1)*36,17,0,24,neu?"dark":"acc")); }); }); const rest=16-2*n; seq(rest,i=>B.push(disc("p"+p++,-162+(i%6)*62,20+Math.floor(i/6)*62,17,0,24,"acc")));
         L.push({id:"lh",x:-132,y:-150,z:24,dy:-34,text:`헬륨 ${he}개`,tone:"sun"}); if(rest) L.push({id:"lp",x:-162+62*Math.min(5,rest-1),y:82+(rest>6?0:-30),z:0,dy:44,text:`수소 ${rest}개`}); return {B,L,V:[[-190,-150,60],[210,110,0],[-190,110,0],[210,-150,0]]}; }},
      {n:"안개 걷힘",k:"직접 해보기",h:"38만 년 뒤, 빛이 풀려났어요",
       b:`<p>뜨거울 때는 떠다니는 전자에 빛이 자꾸 부딪혀 안개 속 같았어요. 약 3,000 K까지 식자 전자가 원자핵에 붙었고, <b>빛이 곧게</b> 나아가기 시작했어요.</p>`,
       c:S=>ctl(range("온도","T",S.T,3000,4500,50,com(S.T)+" K","3,000 K","4,500 K"))+says(ion(S.T)>.5?"빛이 전자에 부딪혀 갈팡질팡해요.":ion(S.T)>.05?"전자가 빠르게 붙으며 안개가 걷히는 중이에요.":"거의 모두 원자가 됐어요. 우주가 투명해졌어요."),
       legend:"열 균형을 가정한 사하 식의 계산이에요. 실제는 조금 더 늦게 걷혀요.",
       scene:S=>{ const x=ion(S.T), free=Math.round(x*20), B=[], path=[[-240,-10]], FE=[]; PT.forEach(([u,v],i)=>{ const f=(i*7)%20<free; if(f) FE.push([u+24,v+(i%2?18:-18)]); B.push(dot("p"+i,u,v,f?8:15,f?"acc":"",0,4),dot("e"+i,f?u+24:u,f?v+(i%2?18:-18):v,f?4:5,f?"dark":"acc",8,4)); });
         // 빛은 가장 가까운 자유 전자를 차례로 만나 꺾여요
         const n=Math.min(FE.length,Math.round(x*9)); let q=path[0]; seq(n,()=>{ let j=0; FE.forEach((e,k)=>{ if(Math.hypot(e[0]-q[0],e[1]-q[1])<Math.hypot(FE[j][0]-q[0],FE[j][1]-q[1])) j=k; }); q=FE.splice(j,1)[0]; path.push(q); });
         if(!n) path.push([240,-10]); else { const l=[0,480,320,200,120,80,60,50,45,40][n]; path.push([Math.min(240,q[0]+l),clamp(q[1]+(q[1]>0?-1:1)*l*.4,-120,110)]); } return {B,W:[ln(path,"sun",{arrow:1,over:1})],L:[pl("ll",-200,-126,"빛",{tone:"sun"})],V:box(-250,-145,250,120)}; }},
      {n:"배경 복사",k:"직접 해보기",h:"그 빛이 지금도 사방에서 와요",
       b:`<p>풀려난 빛은 우주와 함께 약 1,100배 늘어나 지금은 2.7 K의 전파가 됐어요. 하늘 어디서나 거의 똑같이 와요. 이것이 <b>우주 배경 복사</b>예요.</p>`,
       c:S=>{ const T=3000/grow(S.x), l=2898/T; return ctl(range("우주가 커진 배율","x",S.x,0,1,.05,times(S.x)+"배","1배","1,100배"))+says(`3,000 K ÷ ${times(S.x)} = <b>${fix(T,1)} K</b><br>가장 센 파장: ${l<1000?fix(l,l<10?1:0)+" μm":fix(l/1000,1)+" mm"} (${l<300?"적외선":"전파에 속하는 마이크로파"})`); },
       r:`1965년에 펜지어스와 윌슨이 안테나에서 사라지지 않는 잡음으로 찾아냈어요. 방향에 따른 차이는 10만분의 1쯤이에요.`,
       legend:"파도는 배율의 로그에 맞춰 늘려 그렸어요.",
       scene:S=>{ const l=14+150*S.x, T=3000/grow(S.x), h=Math.log10(T)*38; return {B:[rect("th",-220,-110,28,h,T>1000?"bad":T>30?"sun":"acc",0,8),rect("wl",-140,-96,l,8,"sun")],W:[ln(seq(361,i=>[-140+i,20+52*Math.sin(i/l*TAU)]),"acc"),ln([[-228,-110],[-184,-110]],"solid")],L:[pl("lt",-200,-110+h+28,fix(T,1)+" K",{tone:"sun"}),pl("lw",-140+Math.max(50,l/2),-122,"파장 하나",{tone:"mute"})],V:box(-245,-135,235,60)}; }},
      {n:"우주 달력",k:"직접 해보기",h:"138억 년을 한 해로 줄이면",
       b:`<p>빅뱅을 1월 1일 0시, 지금을 12월 31일 자정으로 놓아 봐요. 하루가 약 <b>3,800만 년</b>이에요. 일이 일어난 날짜를 계산해 보세요.</p>`,
       c:S=>{ const y=EVT[S.v][1]; return ctl(picks("무슨 일이 일어났나요?","v",EVT.map(e=>e[0]),S.v))+says(`365 × (1 − ${num(y)} ÷ 138억) 일째<br>= <b>${day(y)}</b>`); },
       legend:"생명 흔적과 우리 종의 시기는 화석에 따라 조금씩 달라져요.",
       scene:S=>{ const q=date(EVT[S.v][1]), B=seq(12,i=>({id:"m"+i,x:-210+(i%4)*104,y:-150+Math.floor(i/4)*104,z:0,w:90,d:90,h:i<q.m?16:i===q.m?22:6,top:`${i+1}월`,ts:26,tone:i<q.m?"acc":i===q.m?"sun":""})), m=B[q.m]; return {B,L:[{id:"ld",x:m.x+45,y:m.y+90,z:0,dy:40,text:`${q.m+1}월 ${q.d}일`,tone:"sun"}],V:[[-210,-150,40],[200,170,0]]}; }}
    ]};
})();

/* ═════════ 4. 보이지 않는 물질 ═════════ */
const L4=(()=>{
  const G=4.30091e-6; // kpc·(km/s)²/태양 질량
  const PLN=[["수성",.387],["금성",.723],["지구",1],["화성",1.524],["목성",5.203],["토성",9.58],["천왕성",19.2],["해왕성",30.07]], vSun=r=>29.78/Math.sqrt(r);
  // 우리은하와 비슷하게 만든 단순한 모형
  const seen=r=>6e10*(1-Math.exp(-r/3)*(1+r/3))+1e10*r*r/(r+.5)**2, vSeen=r=>Math.sqrt(G*seen(r)/r);
  const halo=r=>53300*(1-5/r*Math.atan(r/5)), vReal=r=>Math.sqrt(vSeen(r)**2+halo(r)), need=r=>vReal(r)**2*r/G;
  // 휘어진 빛: 광원 y가 x=(y±√(y²+4))/2에 보여요 (아인슈타인 반지름 1)
  const img=(p,s)=>{ const y=Math.hypot(...p)||1e-6, x=(y+s*Math.sqrt(y*y+4))/2; return [p[0]/y*x,p[1]/y*x]; };
  const OM=.3, OL=.7, HT=139.7; // 1/H0 (억 년, H0=70)
  const age1=2/3/Math.sqrt(OL)*Math.asinh(Math.sqrt(OL/OM))*HT, aL=t=>(OM/OL)**(1/3)*Math.sinh(1.5*Math.sqrt(OL)*t/HT)**(2/3), age0=2/3*HT, aM=t=>(1.5*t/HT)**(2/3);
  const size=(S,t=S.t)=>S.k?(t+age0>0?aM(t+age0):0):(t+age1>0?aL(t+age1):0);
  const PART=[["보통 물질",5,"별과 가스, 행성, 우리 몸까지 원자로 된 것 전부예요."],["암흑 물질",27,"중력으로 은하를 묶는다는 건 알아요. 빛을 내거나 가리지 않아요. <b>무엇으로 되어 있는지는 아직 몰라요.</b>"],["암흑 에너지",68,"팽창을 빨라지게 하는 무언가에 붙인 이름이에요. <b>정체는 아직 몰라요.</b>"]];
  const start=()=>({p:2,r:15,b:.5,t:0,k:0,o:1});
  return {id:"dark",title:"보이지 않는 물질",sub:"보이는 것만으로는 설명이 안 되는 우주의 움직임을 계산해 봐요.",legend:"설명을 위해 단순하게 만든 은하 모형이에요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["멀수록 느려지는 행성",0],["평평한 은하 회전 그래프",1],["모자란 질량 계산하기",2],["중력 렌즈",3],["가속 팽창과 모르는 것",5]],
    hud:S=>{ const s=S.step, r=S.r; if(s===0) return [["행성",PLN[S.p][0]],["도는 속력",fix(vSun(PLN[S.p][1]),1)+" km/s",1]]; if(s===1) return [["보이는 질량이라면",fix(vSeen(r),0)+" km/s"],["실제 관측처럼",fix(vReal(r),0)+" km/s",1]]; if(s===2) return [["보이는 질량","태양 "+com(seen(r)/1e8)+"억 개"],["필요한 질량","태양 "+com(need(r)/1e8)+"억 개",1]];
      if(s===3) return [["어긋난 정도",fix(S.b)],["보이는 모양",S.b<.25?"고리":"두 조각",1]]; if(s===4) return [["시각",S.t?fix(Math.abs(S.t),0)+"억 년 "+(S.t<0?"전":"뒤"):"지금"],["우주의 크기",size(S)?"지금의 "+fix(size(S))+"배":"아직 시작 전",1]]; return [["고른 것",PART[S.o][0]],["차지하는 몫","약 "+PART[S.o][1]+"%",1]]; },
    steps:[
      {n:"태양계",k:"직접 해보기",h:"멀리 있는 행성은 천천히 돌아요",
       b:`<p>태양계의 질량은 거의 다 태양에 모여 있어요. 그래서 멀수록 끌어당기는 힘이 약해요. 궤도를 원으로 보면 도는 속력은 <b>거리의 제곱근</b>에 반비례해요.</p>`,
       c:S=>ctl(picks("행성 고르기","p",PLN.map(p=>p[0]),S.p))+says(`29.8 ÷ √${PLN[S.p][1]} = <b>${fix(vSun(PLN[S.p][1]),1)} km/s</b>`),
       legend:"기둥 높이가 속력이에요. 궤도 간격은 좁혀 그렸어요.",
       scene:S=>{ const B=[disc("sun",0,0,20,0,26,"sun")], W=[]; PLN.forEach(([n,r],i)=>{ const R=42+i*24, a=[2.6,5.6,.9,4.0,2.2,5.2,.45,3.5][i], x=R*Math.cos(a), y=R*Math.sin(a), on=i===S.p; W.push(hoop(R,on?"acc":"mute")); B.push(disc("p"+i,x,y,on?13:9,0,vSun(r)*2.6,on?"acc":"")); }); const i=S.p, R=42+i*24, a=[2.6,5.6,.9,4.0,2.2,5.2,.45,3.5][i]; return {B,W,L:[{id:"lp",x:R*Math.cos(a),y:R*Math.sin(a),z:vSun(PLN[i][1])*2.6,dy:-30,text:PLN[i][0],tone:"sun"}],V:[[-215,-215,0],[215,215,0],[-215,215,0],[215,-215,0]]}; }},
      {n:"은하의 회전",k:"직접 해보기",h:"은하 바깥쪽이 너무 빨라요",
       b:`<p>은하도 바깥으로 갈수록 느려져야 해요. 그런데 재 보면 멀리까지 속력이 거의 <b>평평해요</b>. 보이는 별과 가스만으로는 이 속력을 붙잡을 수 없어요.</p>`,
       c:S=>ctl(range("은하 중심에서의 거리","r",S.r,2,25,1,fix(S.r,0)+" kpc","2","25"))+says(`1 kpc은 약 3,260광년이에요. 두 속력의 차이는 <b>${Math.round(vReal(S.r))-Math.round(vSeen(S.r))} km/s</b>예요.`),
       r:`1970년대에 베라 루빈과 켄트 포드 등이 여러 은하에서 이런 평평한 그래프를 확인했어요.`,
       legend:"노란 선은 관측을 흉내 낸 모형, 짙은 선은 보이는 질량만의 계산이에요.",
       scene:S=>{ const X=r=>-200+r*16, Y=v=>-110+v*.9, cur=f=>seq(47,i=>[X(2+i*.5),Y(f(2+i*.5))]); return {B:[dot("a",X(S.r),Y(vReal(S.r)),10,"sun",6),dot("b",X(S.r),Y(vSeen(S.r)),10,"acc",6)],W:[ln([[-200,-110],[235,-110]],"solid",{arrow:1}),ln([[-200,-110],[-200,125]],"solid",{arrow:1}),ln(cur(vReal),"sun"),ln(cur(vSeen),"acc"),ln([[X(S.r),Y(vSeen(S.r))],[X(S.r),Y(vReal(S.r))]],"bad")],L:[pl("l1",150,Y(225)+28,"관측",{tone:"sun"}),pl("l2",150,Y(128)-34,"보이는 질량만"),pl("lx",190,-138,"거리",{tone:"mute"}),pl("ly",-200,146,"속력",{tone:"mute"})],V:box(-230,-150,245,160)}; }},
      {n:"모자란 질량",k:"직접 해보기",h:"보이는 것보다 몇 배 더 필요해요",
       b:`<p>그 속력으로 돌려면 안쪽에 질량이 얼마나 있어야 하는지 거꾸로 계산할 수 있어요. <b>질량 = 속력² × 거리 ÷ G</b>예요. G는 중력의 세기를 나타내는 수예요.</p>`,
       c:S=>ctl(range("은하 중심에서의 거리","r",S.r,2,25,1,fix(S.r,0)+" kpc","2","25"))+says(`필요한 질량이 보이는 질량의 <b>${fix(need(S.r)/seen(S.r),1)}배</b>예요. 모자란 몫을 채우는 것을 <b>암흑 물질</b>이라고 불러요.`),
       legend:"단순한 모형이에요. 점선 원 안쪽의 질량을 견줬어요.",
       scene:S=>{ const R=8+S.r*5.6, B=[disc("gal",-100,50,118,0,8,"acc"),disc("bul",-100,50,30,8,18,"sun"),...seq(26,i=>{ const t=i*.42, q=34+i*3; const s=i%2?Math.PI:0; return disc("s"+i,-100+q*Math.cos(t+s),50+q*Math.sin(t+s),4,8,6,"thin"); })], u=5.2e-10, a={id:"m1",x:190,y:-165,z:0,w:44,d:44,h:seen(S.r)*u,tone:"sun",grow:1}, b={id:"m2",x:125,y:10,z:0,w:44,d:44,h:need(S.r)*u,tone:"dark",grow:1};
         return {B:[...B,a,b],W:[{p:hoop(R,"",0).p.map(([p,q])=>[p-100,q+50,10]),over:1}],L:[above(a,"보이는 질량",{tone:"sun",dy:-24}),above(b,"필요한 질량",{dy:-24})],V:[[-220,-70,0],[-100,170,0],[125,10,170],[230,-165,50]]}; }},
      {n:"중력 렌즈",k:"직접 해보기",h:"무거운 은하가 돋보기가 돼요",
       b:`<p>질량은 지나가는 빛을 휘게 해요. 뒤 은하가 앞 은하와 조금 어긋나면 두 조각으로 보이고, 한가운데를 덮을 만큼 <b>겹치면 고리</b>로 보여요. 휜 정도로 앞 은하의 질량을 재요.</p>`,
       c:S=>ctl(range("뒤 은하가 어긋난 정도","b",S.b,0,1.5,.05,fix(S.b),"딱 겹침","어긋남"))+says("이렇게 잰 질량도 보이는 별과 가스보다 훨씬 커요. 회전 속력과 다른 방법으로 얻은 같은 답이에요."),
       legend:"점선이 뒤 은하의 진짜 자리예요. 앞 은하를 점 하나로 본 실제 계산이에요.",
       scene:S=>{ const k=82, rs=.22, ed=seq(49,i=>[S.b+rs*Math.cos(i*TAU/48),rs*Math.sin(i*TAU/48)]), o=ed.map(p=>img(p,1)), n=ed.map(p=>img(p,-1)), px=a=>a.map(([x,y])=>[x*k,y*k]), B=[dot("lens",0,0,20,"acc",8)]; // 뒤 은하가 한가운데를 덮으면 두 상이 이어져 고리가 돼요.
         if(S.b<rs) B.push(flat("im1",[...px(o),...px([...n.slice(24,48),...n.slice(0,25)]).reverse()],"sun")); else B.push(flat("im1",px(o),"sun"),flat("im2",px(n),"sun"));
         return {B,W:[circle(0,0,k,"mute"),circle(S.b*k,0,rs*k,"",{over:1})],L:[pl("ll",0,-44,"앞 은하",{tone:"mute"}),pl("li",S.b<.22?0:img([S.b,0],1)[0]*k,S.b<.22?116:72,S.b<.22?"아인슈타인 고리":"보이는 모습",{tone:"sun"})],V:box(-200,-125,215,135)}; }},
      {n:"가속 팽창",k:"직접 해보기",h:"팽창이 점점 빨라지고 있어요",
       b:`<p>물질의 중력만 있다면 팽창은 느려져야 해요. 그런데 먼 초신성이 예상보다 어두웠어요. 팽창이 <b>빨라지고</b> 있다는 뜻이에요. 그 원인을 암흑 에너지라고 불러요.</p>`,
       c:S=>ctl(picks("어떤 우주일까요?","k",["암흑 에너지 있음","물질만 있음"],S.k)+GAP+range("시각","t",S.t,-130,200,5,S.t?fix(Math.abs(S.t),0)+"억 년 "+(S.t<0?"전":"뒤"):"지금","130억 년 전","200억 년 뒤")),
       r:`계산으로는 약 60억 년 전부터 빨라졌어요. 이 발견은 1998년에 나왔어요. 앞으로도 같은 세기일지는 아직 몰라요.`,
       legend:"허블 상수는 둘 다 70이에요. 한쪽은 물질 30%와 암흑 에너지 70%, 다른 쪽은 물질 100%예요.",
       scene:S=>{ const X=t=>-85+t*1.45, Y=a=>-110+a*48, cur=(k,t0)=>seq(81,i=>{ const t=t0+(205-t0)*i/80; return [X(t),Y(size({k},t))]; }), a=size(S); return {B:[dot("now",X(0),Y(1),6,"",6),dot("me",X(S.t),Y(a),11,"sun",12)],W:[ln([[-295,-110],[235,-110]],"solid",{arrow:1}),ln([[-295,-110],[-295,98]],"solid",{arrow:1}),ln(cur(1,-age0+.2),S.k?"acc":"mute"),ln(cur(0,-age1+.2),S.k?"mute":"acc"),ln([[X(0),-110],[X(0),Y(1)]],"")],L:[pl("l0",X(0),-136,"지금",{tone:"mute"}),pl("l1",75,Y(size({k:0},135))+26,"암흑 에너지",{tone:S.k?"mute":""}),pl("l2",180,Y(size({k:1},200))-30,"물질만",{tone:S.k?"":"mute"}),pl("ly",-262,122,"우주의 크기",{tone:"mute"})],V:box(-320,-150,245,150)}; }},
      {n:"모르는 것",k:"정리",h:"95%는 아직 정체를 몰라요",
       b:`<p>여러 관측을 맞춰 보면 우주에서 우리가 아는 물질은 약 5%뿐이에요. 나머지는 효과만 보이고 <b>정체는 몰라요</b>.</p>`,
       c:S=>ctl(picks("하나씩 살펴보기","o",PART.map(p=>p[0]),S.o))+says(PART[S.o][2]),
       r:`여러 실험이 암흑 물질 입자를 찾고 있지만 아직 확실한 발견은 없어요. 중력 법칙을 고쳐 설명하려는 연구도 있어요.`,
       legend:"칸 하나가 1%예요.",
       scene:S=>{ const g=36, B=seq(100,i=>{ const w=i<5?0:i<32?1:2, on=w===S.o; return {id:"q"+i,x:-180+Math.floor(i/10)*g,y:-180+(i%10)*g,z:0,w:31,d:31,h:on?26:8,tone:["sun","dark",""][w]+" thin"}; }); const c=[[0,2],[1,7],[6,5]][S.o]; return {B,L:[{id:"l",x:-180+c[0]*g+16,y:-180+c[1]*g+16,z:26,dy:-30,text:`${PART[S.o][0]} ${PART[S.o][1]}%`,tone:"sun"}],V:[[-180,-180,60]]}; }}
    ]};
})();

/* ═════════ 5. 다른 별의 행성 ═════════ */
const L5=(()=>{
  const RS=109.1; // 태양 반지름 ÷ 지구 반지름
  // 두 원이 겹친 넓이 (별 반지름 1, 행성 반지름 p, 중심 거리 d)
  const cover=(d,p)=>{ if(d>=1+p) return 0; if(d<=1-p) return p*p; const a=Math.acos((d*d+p*p-1)/(2*d*p)), b=Math.acos((d*d+1-p*p)/(2*d)); return (p*p*a+b-.5*Math.sqrt(Math.max(0,(-d+p+1)*(d+p-1)*(d-p+1)*(d+p+1))))/Math.PI; };
  const orbit=P=>(P/365.25)**(2/3), K=m=>28.43*m; // 태양 질량 별, 주기 1년
  const SUN=[["작고 어두운 별",.04],["태양",1],["더 밝은 별",4]], IN=.95, OUT=1.68;
  const zone=(L,d)=>d<IN*Math.sqrt(L)?0:d>OUT*Math.sqrt(L)?2:1, teq=(L,d)=>278.3*(L*.7)**.25/Math.sqrt(d);
  // 이산화탄소가 4.3 μm 빛을 막는 모습을 흉내 낸 값
  const puff=(S,l)=>S.air?.1+.9*Math.exp(-(((l-4.3)/.22)**2)):0;
  const start=()=>({x:-1.5,rp:11.2,P:100,m:3,f:.3,s:1,d:1,l:4.3,air:1});
  return {id:"exo",title:"다른 별의 행성",sub:"너무 멀어 안 보이는 행성을 별빛의 작은 변화로 찾아내요.",legend:"그림의 크기와 간격은 알아보기 쉽게 바꿨어요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{pass:(S,dt)=>{ S.x+=dt*.7; if(S.x>1.5) S.x=-1.5; },spin:(S,dt)=>{ S.f=(S.f+dt*.2)%1; }},
    goals:[["별 앞을 지날 때 어두워지기",0],["어두워진 만큼이 행성의 크기",1],["주기로 거리 구하기",2],["흔들리는 별",3],["물이 있을 수 있는 거리와 대기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["별빛",fix((1-cover(Math.abs(S.x)*1.6,.18))*100,1)+"%",1],["상태",cover(Math.abs(S.x)*1.6,.18)?"가리는 중":"안 가림"]]; if(s===1) return [["행성 반지름","지구의 "+fix(S.rp,1)+"배"],["어두워지는 정도",fix((S.rp/RS)**2*100,3)+"%",1]]; if(s===2) return [["주기",fix(S.P,0)+"일"],["별까지 거리",fix(orbit(S.P))+" 천문단위",1]];
      if(s===3) return [["행성 질량","목성의 "+fix(S.m,0)+"배"],["별의 속력",fix(K(S.m),0)+" m/s",1],["지금 별은",Math.abs(Math.cos(S.f*TAU))<.05?"옆으로 가요":Math.cos(S.f*TAU)>0?"다가와요":"멀어져요"]]; if(s===4) return [["받는 빛","지구의 "+fix(SUN[S.s][1]/S.d**2,SUN[S.s][1]/S.d**2<.1?3:1)+"배"],["어림한 온도",fix(teq(SUN[S.s][1],S.d)-273.15,0)+"°C",1]]; return [["살펴보는 빛",fix(S.l,1)+" μm"],["가려진 정도",fix((.146*(1+.04*puff(S,S.l)))**2*100,2)+"%",1]]; },
    steps:[
      {n:"별 앞을 지날 때",k:"직접 해보기",h:"별빛이 잠깐 어두워져요",
       b:`<p>다른 별의 행성은 대개 별빛에 묻혀 안 보여요. 하지만 행성이 별 앞을 지나면 빛을 조금 가려요. 이렇게 찾는 방법이 <b>통과법</b>이에요.</p>`,
       c:S=>ctl(range("행성의 자리","x",S.x,-1.5,1.5,.05,fix(S.x),"왼쪽","오른쪽")+GAP+playBtn("pass","지나가게 하기",16))+says("별의 크기를 알면 파인 깊이에서 행성의 크기가 나와요. 또 어두워질 때까지의 간격이 주기예요."),
       r:`지금까지 확인된 외계 행성은 6,000개가 넘어요(2025년 기준). 대부분 이 방법으로 찾았어요.`,
       legend:"행성을 실제보다 크게 그렸어요. 밝기는 겹친 넓이로 계산해요.",
       scene:S=>{ const R=72, vy=62, X=x=>x*140, Y=b=>-70-(1-b)*1900; return {B:[dot("star",0,vy,R,"sun"),dot("pl",S.x*R*1.6,vy,.18*R,"dark",8),dot("now",X(S.x),Y(1-cover(Math.abs(S.x)*1.6,.18)),8,"acc",8)],W:[ln([[-220,-150],[230,-150]],"solid",{arrow:1}),ln([[-220,-150],[-220,-50]],"solid",{arrow:1}),ln(seq(121,i=>{ const x=-1.5+i*.025; return [X(x),Y(1-cover(Math.abs(x)*1.6,.18))]; }),"acc")],L:[pl("lb",-190,-30,"별빛",{tone:"mute"}),pl("lt",205,-174,"시간",{tone:"mute"})],V:box(-240,-185,240,140)}; }},
      {n:"행성의 크기",k:"직접 해보기",h:"목성만 하면 1%, 지구만 하면 0.01%",
       b:`<p>가려지는 빛은 두 원의 <b>넓이 비율</b>이에요. 행성 반지름을 별 반지름으로 나눈 뒤 제곱하면 돼요. 거꾸로, 어두워진 정도를 재면 행성의 크기가 나와요.</p>`,
       c:S=>ctl(range("행성의 반지름","rp",S.rp,1,20,.2,"지구의 "+fix(S.rp,1)+"배","지구","20배"))+says(`(${fix(S.rp,1)} ÷ 109.1)² = <b>${fix((S.rp/RS)**2*100,3)}%</b><br>목성은 지구의 약 11배, 해왕성은 약 4배예요.`),
       legend:"별은 태양 크기예요. 별과 행성의 크기 비율은 실제와 같아요.",
       scene:S=>{ const R=105, q=(S.rp/RS)**2*100, Y=v=>70-v*38; return {B:[dot("star",-105,10,R,"sun"),dot("pl",-80,22,S.rp/RS*R,"dark thin",8)],W:[ln([[40,-95],[235,-95]],"solid",{arrow:1}),ln([[40,-95],[40,105]],"solid",{arrow:1}),ln([[45,Y(0)],[95,Y(0)],[108,Y(q)],[165,Y(q)],[178,Y(0)],[225,Y(0)]],"acc"),ln([[45,Y(0)],[225,Y(0)]],"")],L:[pl("lq",137,Y(q)-28,"−"+fix(q,q<.1?3:2)+"%",{tone:"sun"}),pl("lb",62,128,"별빛",{tone:"mute"})],V:box(-225,-125,245,145)}; }},
      {n:"주기와 거리",k:"직접 해보기",h:"한 바퀴가 길수록 먼 행성이에요",
       b:`<p>어두워지는 일이 되풀이되는 간격이 행성의 <b>1년</b>이에요. 질량이 태양과 같은 별이라면 주기(년)를 제곱하고 세제곱근을 구해 궤도의 크기를 알아요. 케플러 법칙이에요.</p>`,
       c:S=>ctl(range("주기","P",S.P,3,400,1,fix(S.P,0)+"일","3일","400일"))+says(`${fix(S.P/365.25,3)}년 → 거리 <b>${fix(orbit(S.P))} 천문단위</b><br>지구와 태양 사이가 1 천문단위예요.`),
       legend:"아래 빨간 금은 별빛이 어두워지는 순간이에요. 아주 작은 궤도는 보이도록 키웠어요.",
       scene:S=>{ const R=Math.max(24,orbit(S.P)*150), B=[disc("sun",0,-40,14,0,18,"sun"),disc("pl",R*Math.cos(.9),-40+R*Math.sin(.9),9,0,14,"acc")], T=S.P<20?40:400, n=Math.floor(T/S.P), W=[{p:hoop(R,"acc").p.map(([x,y,z])=>[x,y-40,z]),tone:"acc"},{p:hoop(150).p.map(([x,y,z])=>[x,y-40,z])}]; const X=d=>-215+d/T*430; W.push(ln([[X(0),-205],[X(T),-205]],"solid")); seq(n+1,i=>{ const d=i*S.P; if(d<=T) W.push(ln([[X(d),-205],[X(d),-228]],"bad")); }); return {B,W,L:[{id:"le",x:150*Math.cos(-.8),y:-40+150*Math.sin(-.8),z:0,dy:-20,text:"지구 궤도",tone:"mute"},pl("lg",-170,-182,"별빛",{tone:"mute"}),pl("lT",190,-182,T+"일 동안",{tone:"mute"})],V:[...box(-225,-240,225,60),[-165,-205,0],[165,125,0]]}; }},
      {n:"흔들리는 별",k:"직접 해보기",h:"행성도 별을 끌어당겨요",
       b:`<p>별과 행성은 둘의 무게 중심을 함께 돌아요. 별이 다가올 때는 빛의 줄이 짧은 파장 쪽으로, 멀어질 때는 긴 쪽으로 살짝 밀려요. <b>도플러 효과</b>예요.</p>`,
       c:S=>ctl(range("행성의 질량","m",S.m,1,10,1,"목성의 "+fix(S.m,0)+"배","1배","10배")+GAP+playBtn("spin","돌려 보기",16))+says(`별이 초속 최대 <b>${fix(K(S.m),0)} m</b>로 흔들려요.`),
       r:`1995년에 이 방법으로 태양과 비슷한 별을 도는 행성이 처음 확인됐어요. 페가수스자리 51 b예요.`,
       legend:"위에서 본 모습이에요. 별의 흔들림은 약 30배 키웠어요. 질량이 태양과 같은 별, 주기 1년이에요.",
       scene:S=>{ const a=S.f*TAU, rs=2.8*S.m, R=96, cy=45, B=[dot("star",-rs*Math.cos(a),cy-rs*Math.sin(a),24,"sun",4),dot("pl",R*Math.cos(a),cy+R*Math.sin(a),9,"acc",4),dot("cm",0,cy,3,"dark",14,3),rect("sp",-170,-132,340,34,"",0,6)], x=-K(S.m)*Math.cos(a)*.5; B.push(rect("line",x-3,-132,6,34,"dark thin",8,4)); return {B,W:[circle(0,cy,R),circle(0,cy,rs),ln([[0,-90],[0,-142]],"",{over:1})],L:[pl("l1",-196,-160,"짧은 파장",{tone:"mute"}),pl("l2",196,-160,"긴 파장",{tone:"mute"}),pl("l3",0,-166,"우리",{})],V:box(-235,-180,235,150)}; }},
      {n:"물이 있을 거리",k:"직접 해보기",h:"너무 덥지도 춥지도 않은 곳",
       b:`<p>행성 겉에 물이 흐를 수 있는 거리를 <b>생명 가능 지대</b>라고 해요. 별이 밝을수록 멀어져요. 빛은 거리의 제곱으로 약해지니 경계는 밝기의 제곱근을 따라가요.</p>`,
       c:S=>{ const L=SUN[S.s][1], z=zone(L,S.d); return ctl(picks("별","s",SUN.map(s=>s[0]),S.s)+GAP+range("별까지의 거리","d",S.d,.1,4,.05,fix(S.d)+" 천문단위","0.1","4"))+says(`이 별은 ${fix(IN*Math.sqrt(L))}~${fix(OUT*Math.sqrt(L))} 천문단위예요. ${["지금은 <b>너무 뜨거워요</b>.","<b>그 안에 있어요.</b> 물이 정말 있는지는 대기에 달렸어요.","지금은 <b>너무 추워요</b>."][z]}`); },
       legend:"온도는 대기가 없고 빛의 30%를 되비춘다고 본 값이에요. 간격은 줄여 그렸어요.",
       scene:S=>{ const L=SUN[S.s][1], r=d=>108*Math.sqrt(d), a=r(IN*Math.sqrt(L)), b=r(OUT*Math.sqrt(L)), R=r(S.d), t=.75, z=zone(L,S.d); return {B:[prism("hz",ringP(b,a,0,TAU-.001),{axis:"z",z:0,t:5,tone:"acc"}),disc("star",0,0,[11,17,24][S.s],6,[14,22,30][S.s],"sun"),disc("pl",R*Math.cos(t),R*Math.sin(t),11,8,16,["bad","","dark"][z])],W:[{...hoop(R,"",8),over:1}],L:[{id:"lp",x:R*Math.cos(t),y:R*Math.sin(t),z:24,dy:z===0&&R<60?44:-26,text:["뜨거움","알맞음","추움"][z],tone:"sun"}],V:[[-216,-216,0],[216,216,0],[-216,216,0],[216,-216,0]]}; }},
      {n:"대기 읽기",k:"직접 해보기",h:"스쳐 온 빛이 대기를 알려 줘요",
       b:`<p>행성이 별 앞을 지날 때 별빛 일부는 대기를 스쳐 와요. 기체마다 막는 빛이 달라서, 그 빛으로 보면 행성이 <b>조금 더 커 보여요</b>.</p>`,
       c:S=>ctl(range("살펴보는 빛의 파장","l",S.l,3,5.5,.1,fix(S.l,1)+" μm","3","5.5")+GAP+picks("행성의 대기","air",["없음","이산화탄소 있음"],S.air))+says(S.air?(Math.abs(S.l-4.3)<.3?"이산화탄소가 이 빛을 막아서 더 많이 가려져요.":"이 빛은 대기를 대부분 지나가요."):"대기가 없으면 어떤 빛으로 봐도 크기가 같아요."),
       r:`2022년 제임스 웹 우주 망원경이 WASP-39 b의 대기에서 이산화탄소를 이렇게 찾아냈어요.`,
       legend:"대기의 두께와 그래프의 높이는 만든 예시예요.",
       scene:S=>{ const X=l=>20+(l-3)*82, Y=l=>-80+puff(S,l)*120, e=puff(S,S.l), B=[dot("star",-125,10,100,"sun"),dot("pl",-125,10,40,"dark",14)]; if(e>.02) B.push(dot("air",-125,10,40+18*e,"acc",6)); B.push(dot("me",X(S.l),Y(S.l),9,"sun",6)); return {B,W:[ln([[14,-100],[238,-100]],"solid",{arrow:1}),ln([[14,-100],[14,90]],"solid",{arrow:1}),ln(seq(101,i=>{ const l=3+i*.025; return [X(l),Y(l)]; }),"acc")],L:[pl("ly",50,112,"가려진 빛",{tone:"mute"}),pl("lx",200,-128,"파장",{tone:"mute"}),...(S.air?[pl("lc",X(4.3),Y(4.3)+32,"4.3 μm")]:[])],V:box(-235,-145,245,130)}; }}
    ]};
})();

// 이름표가 겹치면 위아래로 비켜 줘요.
function tidy(sc){
  const done=[], size=l=>{ const [x,y]=P(l.x,l.y,l.z); return {x,y:y+l.dy,w:(textW(l.text,15,700)+26)*.7,h:21}; }, hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h;
  return {...sc,L:sc.L.map(l=>{ const d=[0,-30,30,-46,46,-64,64].find(q=>!done.some(b=>hit(size({...l,dy:l.dy+q}),b)))||0, m={...l,dy:l.dy+d}; done.push(size(m)); return m; })};
}

startApp("cosmos",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
